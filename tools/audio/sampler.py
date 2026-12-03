"""A small SFZ sampler: plays real recorded instruments (the VS Chamber Orchestra Community Edition, CC0) from note
lists, so Ostium's music is performed by sampled players rather than synthesised.

Supports what that library uses: <control>/<global>/<group>/<region> inheritance, default_path, key ranges and
pitch_keycenter, velocity layers, round robins (seq_length/seq_position and lorand), volume, tune, ampeg attack and
release. Keyswitch instruments (-KS) are not needed: use the single-articulation files instead.

    inst = Instrument("CelloEnsSusVib")
    audio = inst.note(midi=50, vel=80, dur=2.0)          # (2, n) float32 at config.SR
"""
import os
import re
from functools import lru_cache

import numpy as np
import soundfile as sf

import config

SR = config.SR
LIB = os.environ.get("OSTIUM_ORCH", "/home/claude/sgossner/vsco-2-ce")
_NOTE = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}


def _key(v: str) -> int:
    v = v.strip().lower()
    if re.fullmatch(r"-?\d+", v):
        return int(v)
    m = re.fullmatch(r"([a-g])([#b]?)(-?\d+)", v)
    if not m:
        raise ValueError("bad key %r" % v)
    n = _NOTE[m.group(1)] + (1 if m.group(2) == "#" else -1 if m.group(2) == "b" else 0)
    return n + (int(m.group(3)) + 1) * 12


def parse_sfz(path: str) -> list:
    text = open(path, encoding="utf-8", errors="replace").read()
    text = re.sub(r"//[^\n]*", "", text)
    tokens = re.findall(r"<(\w+)>|(\w+)=([^\n<]*?)(?=\s+\w+=|\s*<|\s*$)", text, flags=re.M)
    # each region inherits its group's opcodes, which inherit the global ones
    control, glob, cur_group, region, out, cur = {}, {}, {}, None, [], None
    for hdr, k, v in tokens:
        if hdr:
            if region is not None:
                out.append({**glob, **cur_group, **region})
                region = None
            cur = hdr
            if hdr == "group":
                cur_group = {}
            elif hdr == "region":
                region = {}
            continue
        v = v.strip()
        if cur == "control":
            control[k] = v
        elif cur == "global":
            glob[k] = v
        elif cur == "group":
            cur_group[k] = v
        elif cur == "region" and region is not None:
            region[k] = v
    if region is not None:
        out.append({**glob, **cur_group, **region})
    base = os.path.dirname(path)
    dp = control.get("default_path", "").replace("\\", "/")
    for r in out:
        r["_path"] = os.path.join(base, dp, r["sample"].replace("\\", "/"))
    return out


@lru_cache(maxsize=700)   # about 1.5 GB at most; the whole library would not fit in memory
def _sample(path: str) -> np.ndarray:
    data, fsr = sf.read(path, dtype="float32", always_2d=True)
    a = data.T
    if a.shape[0] == 1:
        a = np.vstack([a, a])
    if fsr != SR:
        import librosa
        a = librosa.resample(a, orig_sr=fsr, target_sr=SR, res_type="soxr_hq")
    return np.ascontiguousarray(a[:2], dtype=np.float32)


def _extend(a: np.ndarray, length: float) -> np.ndarray:
    """Hold a sustained sample longer than it was recorded: overlap copies of its steady middle with equal-power
    crossfades (the library has no loop points). Vibrato strings and organ hide the joins well."""
    n_need = int(length * SR) + 1
    tot = a.shape[1]
    s0 = int(min(0.5 * SR, tot * 0.25))            # past the attack
    e0 = tot - int(min(0.6 * SR, tot * 0.25))       # before the recorded release
    body = a[:, s0:e0]
    x = int(min(0.35 * SR, body.shape[1] * 0.3))
    if body.shape[1] < 3 * x or x < 64:
        return a
    out = a[:, :e0].copy()
    k = np.linspace(0, np.pi / 2, x, dtype=np.float32)
    rng = np.random.default_rng(tot)
    while out.shape[1] < n_need:
        off = int(rng.integers(0, max(1, body.shape[1] // 4)))   # vary the copy so the joins don't repeat
        seg = body[:, off:]
        tail = out[:, -x:] * np.cos(k) + seg[:, :x] * np.sin(k)
        out = np.concatenate([out[:, :-x], tail, seg[:, x:]], axis=1)
    return np.ascontiguousarray(out, dtype=np.float32)


class Instrument:
    def __init__(self, name: str):
        path = name if name.endswith(".sfz") else os.path.join(LIB, name + ".sfz")
        self.name = os.path.basename(path)[:-4]
        self.regions = parse_sfz(path)
        self._seq = 0

    def _pick(self, midi: int, vel: int) -> dict:
        cands = [r for r in self.regions
                 if _key(r.get("lokey", r.get("key", "0"))) <= midi <= _key(r.get("hikey", r.get("key", "127")))
                 and int(r.get("lovel", 0)) <= vel <= int(r.get("hivel", 127))]
        if not cands:   # outside the recorded range: take the nearest region and stretch it
            cands = sorted(self.regions, key=lambda r: abs(_key(r.get("pitch_keycenter", r.get("key", "60"))) - midi))[:1]
        seq = [r for r in cands if "seq_length" in r]
        if seq:
            n = int(seq[0]["seq_length"])
            pos = self._seq % n + 1
            hit = [r for r in seq if int(r.get("seq_position", 1)) == pos]
            if hit:
                cands = hit
        if any("lorand" in r for r in cands):
            x = np.random.random()
            hit = [r for r in cands if float(r.get("lorand", 0)) <= x < float(r.get("hirand", 1))]
            if hit:
                cands = hit
        self._seq += 1
        return cands[0]

    def note(self, midi: int, vel: int = 90, dur: float = 1.0, release: float = None, attack: float = None,
             sustain: bool = True) -> np.ndarray:
        """One note: the sample pitched to `midi`, held `dur` seconds, then released."""
        r = self._pick(int(round(midi)), int(vel))   # a float midi is a detuned note
        a = _sample(r["_path"])
        center = _key(r.get("pitch_keycenter", r.get("key", str(midi))))
        semis = (midi - center) + float(r.get("tune", 0)) / 100.0
        if abs(semis) > 1e-3:
            import librosa
            ratio = 2 ** (semis / 12.0)
            a = librosa.resample(a, orig_sr=SR * ratio, target_sr=SR, res_type="soxr_hq")
        rel = float(release if release is not None else r.get("ampeg_release", 0.3))
        att = float(attack if attack is not None else r.get("ampeg_attack", 0.002))
        if sustain and a.shape[1] < int((dur + rel) * SR):
            a = _extend(a, dur + rel)
        n = min(a.shape[1], int((dur + rel) * SR))
        out = a[:, :n].copy()
        ai = min(n, max(1, int(att * SR)))
        out[:, :ai] *= np.linspace(0, 1, ai, dtype=np.float32)
        off = int(dur * SR)
        if off < n:
            k = n - off
            out[:, off:] *= np.exp(-np.linspace(0, 6, k, dtype=np.float32))
        gain_db = float(r.get("volume", 0))
        out *= (10 ** (gain_db / 20)) * (vel / 127.0) ** 1.6
        return out


def render(parts: dict, length: float, tempo: float = 60.0, seed: int = 1) -> dict:
    """parts: {name: {"inst": sfz name, "notes": [(beat, beats, midi, vel), ...], "attack"?: s, "release"?: s,
    "sustain"?: bool (False for plucked/struck), "human"?: (timing s, velocity)}}
    Returns {name: (2, n) array} of length seconds (plus tails), timed at `tempo` beats per minute."""
    spb = 60.0 / tempo
    out = {}
    rng = np.random.default_rng(seed)
    np.random.seed(seed)
    for name, p in parts.items():
        inst = Instrument(p["inst"])
        buf = np.zeros((2, int((length + 8) * SR)), dtype=np.float32)
        ht, hv = p.get("human", (0.015, 6))
        for beat, beats, midi, vel in p["notes"]:
            v = int(np.clip(vel + rng.integers(-hv, hv + 1), 1, 127))
            a = inst.note(midi, v, beats * spb, p.get("release"), p.get("attack"), p.get("sustain", True))
            s0 = max(0, int((beat * spb + rng.uniform(0, ht)) * SR))
            e = min(buf.shape[1], s0 + a.shape[1])
            buf[:, s0:e] += a[:, :e - s0]
        out[name] = buf
    return out
