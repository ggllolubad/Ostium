"""Builds every place's ambience from a short spec, as composer.py does for music: beds (long recordings cut,
pitched, filtered, swaying in level), scattered events (drips, creaks, distant bells, thunder) placed at random
around the loop, held tones from the orchestra sampler, shaped noise, and the room's acoustics. The loop is seamless:
beds crossfade over the seam and events near the end wrap round to the start.

A spec (scores/amb_catalog.py builds them all from AMBIENCE_VIBES in MUSIC_VIBES.md):
  event, len (s, default 60), lufs (default -26), seed
  beds:   [{src, start | slice [lo, hi], gain_db, pitch (semitones), chain, sway: [period s, depth dB]}]
  events: [{src, cuts [[s0, s1], ...] | "onsets", every [min, max] s, gain_db, jit_db, pitch [lo, hi],
            pan [lo, hi], chain, reverse}]
  tones:  [{inst, note, vel, gain_db, chain, every [min, max] | hold}]   (SFZ sampler; GM-StylePerc for bowed cymbal)
  noise:  [{color, gain_db, chain, sway}]
  chain:  effects on the whole (the room)
src: a library path relative to the staged library root, or "asset:<path under assets/audio>" for a rendered file.

python3 tools/audio/ambient.py amb.baths [more ids]  (or --all, --audition, --jobs N)
"""
import argparse
import json
import hashlib
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402
import dsp  # noqa: E402

SR = config.SR
LIB = "/mnt/user-data/uploads/C:--Ostium Audios/Sonniss GDC 2026/"
_cache = {}


def src(path):
    if path not in _cache:
        if path.startswith("asset:"):
            p = os.path.join(config.GAME_AUDIO_DIR, path[6:])
        elif path.startswith("2015/"):   # the 2015 Sonniss bundle sits beside the GDC 2026 one
            p = os.path.join(os.path.dirname(LIB.rstrip("/")), path)
        else:
            p = LIB + path
        _cache[path] = dsp.load(p)
        if len(_cache) > 40:   # the long recordings are large: keep only the most recent
            _cache.pop(next(iter(_cache)))
    return _cache[path]


def _seed(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)


def sway(a, period, depth_db, rng):
    """A slow level swell (wind gusting, a fire breathing): a sum of two sines, depth in dB."""
    n = a.shape[1]
    t = np.arange(n) / SR
    ph = rng.uniform(0, 2 * np.pi, 2)
    m = 0.6 * np.sin(2 * np.pi * t / period + ph[0]) + 0.4 * np.sin(2 * np.pi * t / (period * 0.37) + ph[1])
    return a * (10 ** (depth_db * m / 20)).astype(np.float32)


def bed(B, length, rng):
    a = src(B["src"])
    need = length + 3.0
    dur = a.shape[1] / SR
    if "slice" in B:
        lo, hi = B["slice"]
        hi = min(hi, dur)
        s0 = rng.uniform(lo, max(lo, hi - need))
    else:
        s0 = B.get("start", rng.uniform(0, max(0.0, dur - need)))
    seg = a[:, int(s0 * SR):int((s0 + need) * SR)]
    if seg.shape[1] < int(need * SR):
        seg = dsp.tile(a[:, int(min(s0, dur * 0.5) * SR):], need, xfade=min(2.0, dur / 4))
    if B.get("pitch"):
        seg = dsp.chain(seg, [{"fx": "pitch", "st": B["pitch"]}])
    seg = dsp.chain(seg, B.get("chain", []))
    if B.get("sway"):
        seg = sway(seg, B["sway"][0], B["sway"][1], rng)
    seg = dsp.loopify(seg, length, 2.5)
    return seg * _level(seg, B.get("gain_db", 0.0))


def _level(a, gain_db):
    """Each layer is levelled by its own loudness first, so gain_db is relative to the others."""
    r = float(np.sqrt((a ** 2).mean()) + 1e-9)
    return (10 ** (gain_db / 20)) * (0.1 / r)


def scatter(E, length, rng, out):
    a = src(E["src"])
    cuts = E.get("cuts")
    if cuts == "onsets" or cuts is None:
        on = dsp.onsets(a)
        if len(on) == 0:
            on = np.array([0])
        cuts = [[o / SR, min(a.shape[1] / SR, o / SR + E.get("len", 1.5))] for o in on]
    lo, hi = E.get("every", [6, 14])
    t = rng.uniform(0, hi)
    n = out.shape[1]
    while t < length:
        c = cuts[rng.integers(0, len(cuts))]
        x = a[:, int(c[0] * SR):int(c[1] * SR)]
        if x.shape[1] < 64:
            t += rng.uniform(lo, hi)
            continue
        pr = E.get("pitch", [0, 0])
        st = rng.uniform(pr[0], pr[1])
        if abs(st) > 0.05:
            x = dsp.chain(x, [{"fx": "pitch", "st": st}])
        x = dsp.chain(x, E.get("chain", []), tail=E.get("tail", 0.5))
        if E.get("reverse"):
            x = np.ascontiguousarray(x[:, ::-1])
        x = dsp.fade(x, 0.01, min(0.3, x.shape[1] / SR / 3))
        pk = float(np.abs(x).max()) + 1e-9
        g = 10 ** ((E.get("gain_db", 0.0) + rng.uniform(-E.get("jit_db", 3), E.get("jit_db", 3))) / 20) * 0.15 / pk
        pan = rng.uniform(*E.get("pan", [-0.7, 0.7]))
        th = (pan + 1) * np.pi / 4
        x = np.vstack([x[0] * np.cos(th), x[1] * np.sin(th)]) * np.sqrt(2) * g
        s0 = int(t * SR)
        e = min(n, s0 + x.shape[1])
        out[:, s0:e] += x[:, :e - s0]
        rest = x[:, e - s0:]
        while rest.shape[1]:   # whatever runs past the loop point continues from the start
            m = min(n, rest.shape[1])
            out[:, :m] += rest[:, :m]
            rest = rest[:, m:]
        t += rng.uniform(lo, hi)


def tone(T, length, rng):
    import sampler
    I = sampler.Instrument(T["inst"])
    n = int(length * SR)
    out = np.zeros((2, n + 20 * SR), np.float32)
    notes = T["note"] if isinstance(T["note"], list) else [T["note"]]
    if T.get("hold"):
        for m in notes:
            x = I.note(m, T.get("vel", 50), length + 4, release=3.0, attack=T.get("attack", 3.0))
            out[:, :x.shape[1]] += x[:, :out.shape[1]]
    else:
        lo, hi = T.get("every", [15, 30])
        t = rng.uniform(0, hi)
        while t < length:
            m = notes[rng.integers(0, len(notes))]
            x = I.note(m, T.get("vel", 50), T.get("dur", 4.0), release=T.get("release", 3.0),
                       attack=T.get("attack"), sustain=T.get("sustain", True))
            s0 = int(t * SR)
            out[:, s0:s0 + x.shape[1]] += x[:, :out.shape[1] - s0]
            t += rng.uniform(lo, hi)
    out = dsp.chain(out, T.get("chain", []))
    wrapped = out[:, :n].copy()
    tail = out[:, n:]
    wrapped[:, :min(n, tail.shape[1])] += tail[:, :min(n, tail.shape[1])]
    return wrapped * _level(wrapped, T.get("gain_db", 0.0)) if np.abs(wrapped).max() > 0 else wrapped


def render(S, out_path=None):
    rng = np.random.default_rng(_seed(S["event"]) ^ S.get("seed", 0))
    length = float(S.get("len", 60.0))
    n = int(length * SR)
    mix = np.zeros((2, n), np.float32)
    for B in S.get("beds", []):
        mix += bed(B, length, rng)[:, :n]
    for N in S.get("noise", []):
        x = dsp.noise(length + 3, N.get("color", "pink"), seed=int(rng.integers(1 << 30)))
        x = dsp.chain(x, N.get("chain", []))
        if N.get("sway"):
            x = sway(x, N["sway"][0], N["sway"][1], rng)
        x = dsp.loopify(x, length, 2.5)
        mix += x[:, :n] * _level(x, N.get("gain_db", 0.0))
    for T in S.get("tones", []):
        mix += tone(T, length, rng)
    ev = np.zeros_like(mix)
    for E in S.get("events", []):
        part = np.zeros_like(mix)
        scatter(E, length, rng, part)
        ev += part
    mix += ev
    if not S.get("bright"):
        # the approved ambiences are dark (the rime sits near 170 Hz): roll the top off unless a place asks otherwise
        mix = dsp.chain(mix, [{"fx": "highshelf", "hz": 2500, "db": -5}, {"fx": "lpf", "hz": 9500}])
    # and no rumble below what speakers play: sub-heavy beds read as boomy (Cole, round 4) and vanish on laptops
    mix = dsp.chain(mix, [{"fx": "hpf", "hz": S.get("hpf", 45)}])
    if S.get("chain"):
        # the room: rendered with a tail, which is folded back onto the start so the loop stays seamless
        wet = dsp.chain(mix, S["chain"], tail=4.0)
        mix = wet[:, :n].copy()
        t = wet[:, n:]
        mix[:, :t.shape[1]] += t[:, :n]
    mix = dsp.normalize(mix, S.get("lufs", config.TARGET_LUFS["ambience"]))
    if out_path:
        dsp.save(out_path, mix, compression=0.6)
    return mix


def _job(args):
    ev, S, dest = args
    try:
        render(S, dest)
        return ev, None
    except Exception:
        import traceback
        return ev, traceback.format_exc()


def main():
    sys.path.insert(0, os.path.join(HERE, "scores"))
    import amb_catalog
    import render as render_mod
    ap = argparse.ArgumentParser()
    ap.add_argument("events", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--audition", action="store_true")
    ap.add_argument("--jobs", type=int, default=1)
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--force", action="store_true", help="re-render pieces Cole has signed off (status final) too")
    a = ap.parse_args()
    specs = amb_catalog.specs()
    if a.list:
        print("\n".join(sorted(specs)))
        return
    ids = sorted(specs) if a.all else a.events
    # pieces Cole has signed off (status "final" in the inventory) are left alone unless --force
    with open(config.EVENTS_JSON, encoding="utf-8") as f:
        _inv = json.load(f)["events"]
    kept = [ev for ev in ids if _inv.get(ev, {}).get("status") == "final"]
    if kept and not a.force:
        print("final, left alone (--force to re-render): " + ", ".join(kept))
        ids = [ev for ev in ids if ev not in kept]
    jobs = []
    for ev in ids:
        rel = "%s/%s_01.ogg" % (ev.replace(".", "/"), ev.split(".")[-1])
        dest = os.path.join(config.WORK_DIR, "audition", rel) if a.audition else os.path.join(config.GAME_AUDIO_DIR, rel)
        jobs.append((ev, dict(specs[ev], event=ev), dest))
    if a.jobs > 1:
        import multiprocessing as mp
        with mp.get_context("fork").Pool(a.jobs, maxtasksperchild=6) as pool:
            results = []
            for r in pool.imap_unordered(_job, jobs):
                print("%s: %s" % (r[0], "FAILED\n" + r[1] if r[1] else "ok"), flush=True)
                results.append(r)
    else:
        results = []
        for j in jobs:
            r = _job(j)
            print("%s: %s" % (r[0], "FAILED\n" + r[1] if r[1] else "ok"), flush=True)
            results.append(r)
    if not a.audition:
        for ev, err in results:
            if err:
                continue
            rel = "%s/%s_01.ogg" % (ev.replace(".", "/"), ev.split(".")[-1])
            S = specs[ev]
            used = sorted({x["src"] for k in ("beds", "events") for x in S.get(k, [])})
            render_mod._register(ev, [rel], {"event": ev, "bus": "ambience", "spec": S, "layers": []}, used)


if __name__ == "__main__":
    main()
