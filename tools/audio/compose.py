"""Renders a score (tools/audio/scores/<event>.py) through the SFZ sampler into looping music variants and registers
them like render.py does.

A score module defines:
  EVENT, TEMPO (bpm), BEATS (loop length in beats), SEED
  VARIANTS: list of {"note": str, "parts": {name: part}}      part = sampler part + "gain_db", "pan" (-1..1)
  CHAIN: effects on the mix (dsp.chain), e.g. a large hall reverb
Notes that ring past the loop point wrap into the start (dsp.loopify), so the loop is seamless.

python3 tools/audio/compose.py scores/mus.abbey.py [--audition]
"""
import argparse
import importlib.util
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402
import dsp  # noqa: E402
import render  # noqa: E402
import sampler  # noqa: E402


def _pan(a: np.ndarray, p: float) -> np.ndarray:
    th = (p + 1) * np.pi / 4
    return np.vstack([a[0] * np.cos(th), a[1] * np.sin(th)]) * np.sqrt(2)


def compose(score_path: str, audition: bool = False, force: bool = False) -> list:
    spec = importlib.util.spec_from_file_location("score", score_path)
    S = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(S)
    if getattr(S, "LOCKED", None) and not force:
        print("%s: locked (final take %s); --force to re-render" % (S.EVENT, S.LOCKED))
        return []
    length = S.BEATS * 60.0 / S.TEMPO
    files, used = [], set()
    for vi, V in enumerate(S.VARIANTS):
        stems = sampler.render(V["parts"], length, S.TEMPO, seed=S.SEED * 31 + vi)
        layers = []
        for name, a in stems.items():
            p = V["parts"][name]
            a = dsp.chain(a, p.get("chain", []))
            layers.append((_pan(a, p.get("pan", 0.0)), 0.0, p.get("gain_db", 0.0)))
            used.add("VSCO-2-CE/" + p["inst"])
        mix = sum(a * (10 ** (g / 20)) for a, _, g in layers)
        mix = dsp.chain(mix.astype(np.float32), V.get("chain", getattr(S, "CHAIN", [])), tail=6.0)
        # wrap: whatever rings past the loop point (releases, reverb) is added onto the start, as the next pass hears it
        n = int(length * dsp.SR)
        mix = np.concatenate([mix, np.zeros((2, max(0, 2 * n - mix.shape[1])), np.float32)], axis=1)
        tail = mix[:, n:2 * n].copy()
        mix = mix[:, :n] + tail
        mix = dsp.normalize(mix, getattr(S, "LUFS", config.TARGET_LUFS["music"]))
        ev = S.EVENT
        rel = "%s/%s_%02d.ogg" % (ev.replace(".", "/"), ev.split(".")[-1], vi + 1)
        dest = os.path.join(config.WORK_DIR, "audition", rel) if audition else os.path.join(config.GAME_AUDIO_DIR, rel)
        dsp.save(dest, mix)
        files.append(rel)
        print("  %s: %s" % (rel, V.get("note", "")))
    if not audition:
        R = {"event": S.EVENT, "bus": "music", "score": os.path.basename(score_path),
             "variants": [V.get("note", "") for V in S.VARIANTS], "layers": []}
        render._register(S.EVENT, files, R, sorted(used))
    return files


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("scores", nargs="+")
    ap.add_argument("--audition", action="store_true")
    ap.add_argument("--force", action="store_true", help="re-render locked scores too")
    a = ap.parse_args()
    for s in a.scores:
        compose(s, a.audition, a.force)
