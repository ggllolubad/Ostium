"""Void, second pass (2026-12-30). Cole: it looks like a black hole made on somebody, so it should burst outward and then
be sucked back in on itself: an expansion, then a quick contraction.

Timed to the new effect (branch motion-revamp, scripts/elements.gd, Elements.hit "void" and hole()): the hole is open by
0.12 s, dust falls in until about 0.6 s, it starts to shut at 0.56 s and is gone at 0.72 s. The hand holds the same hole,
and it crosses the room as one (0.28 to 0.46 s). Nothing electric.

python3 void_hole.py SRC_DIR(new recordings) COURSES_SRC_DIR OUT_DIR   (sel_void.json maps keys to files)
"""
import json
import os
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HERE), os.path.join(os.path.dirname(HERE), "lightning_clean")]
import build as LC  # noqa: E402

SR = 48000
SRC, SRC1, OUT = sys.argv[1:4]
SHUT = 0.70
_c = {}


def raw(k):
    if k not in _c:
        x, _ = sf.read(os.path.join(SRC if k[0] == "y" else SRC1, k + ".flac"))
        _c[k] = x.T.astype(np.float64)
    return _c[k]


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def out(k, at=0.0, tau=0.10, lo=70, hi=7000, r=1.0, front=0.006, hold=0.03):
    """The burst: thrown outward, gone quickly."""
    x = raw(k)[:, int(at * SR):int((at + 1.0 * r) * SR)]
    y = LC.band(LC.speed(x, r), lo, hi)
    return norm(LC.decay(y, tau, front, hold))


def pull(k, at, shut=SHUT, start=0.06, p=2.6, r0=0.8, r1=1.7, rev=False, lo=120, hi=6000, orbit=0.0, floor=0.10, cut=0.0):
    """Everything dragged in: it runs faster and faster toward the shut, swells, and is cut off dead there.
    rev: a blast played backwards so that its height falls on the shut. orbit: it goes round as it falls, quicker nearer in."""
    n = int(shut * SR)
    t = np.arange(n) / SR
    u = np.clip((t - start) / (shut - start), 0, 1)
    pos = np.cumsum(r0 * (r1 / r0) ** (u ** 1.6))            # where we are in the recording, speeding up
    x = raw(k)
    if rev:
        x = x[:, int(cut * SR):int(at * SR) if at else None][:, ::-1]   # cut: drop the silence before the blast
        pos = pos - pos[-1] + x.shape[1] - 1
    else:
        pos = pos + at * SR
    y = np.stack([np.interp(pos, np.arange(x.shape[1]), c, left=0, right=0) for c in x])
    y = LC.band(y, lo, hi)
    m = np.sqrt(np.convolve((y ** 2).mean(0), np.ones(3840) / 3840, "same") + 1e-7)   # evened, so only the shape below is heard
    y = np.tanh(y / m[None] / 3)
    e = (floor * np.clip(t / start, 0, 1) + (1 - floor) * u ** p) * np.clip((shut - t) / 0.012, 0, 1)
    if orbit:
        ph = np.cumsum(4.0 + 16.0 * u ** 1.5) / SR * 2 * np.pi
        w = orbit * (0.5 + 0.5 * np.sin(ph))
        y = y * (1 - w)[None] * np.stack([1 + 0.35 * np.cos(ph), 1 - 0.35 * np.cos(ph)])
    return norm(y * e[None])


def deep(k, at, depth=1.0, hi=None, bed=0.6, **o):
    """The same drag, lower (Cole, 2026-12-30: "a deep pull rather than a bright suck"). The recording runs slower and
    speeds up less, its top is taken off, and a blast played backwards swells underneath it. depth: 1 a little, 2 a lot."""
    q = 2 ** (-0.7 * depth)
    o["r0"] = o.get("r0", 0.8) * q
    o["r1"] = o["r0"] + (o.get("r1", 1.7) * q - o["r0"]) * 0.6
    top = hi or 1700 * 2 ** (-0.6 * depth)
    o["lo"] = 50
    y = pull(k, at, hi=top, **o)
    y = LC.f(y, "lowpass", top * 1.3)
    w = {a: o[a] for a in ("shut", "start", "p") if a in o}
    b = pull("y_deep", 1.0, rev=True, lo=45, hi=320, r0=0.8, r1=1.1, **w)
    return norm(norm(y) + norm(b) * bed * depth ** 0.5)


def shut(k, at, tau=0.045, lo=60, hi=900, r=1.0):
    """The snap as it closes: short, dull and dead."""
    return out(k, at, tau, lo, hi, r, 0.003, 0.015)


def puff(k="a_soft", tau=0.12):
    """What it bent springs back: a breath of dark air."""
    x = raw(k)
    a = int(np.argmax(np.convolve(np.abs(x).mean(0), np.ones(2400) / 2400, "same"))) - 2000
    return norm(LC.decay(LC.band(x[:, max(0, a):a + 24000], 120, 2500), tau, 0.02, 0.03))


def swell(k, at, crest=0.56, **o):
    """The hole held in his hand, feeding; it eases off at the crest instead of snapping shut."""
    y = pull(k, at, shut=0.86, start=0.05, floor=0.12, **{"p": 1.2, "r0": 0.8, "r1": 1.2, **o})
    t = np.arange(y.shape[1]) / SR
    return norm(y * np.where(t < crest, np.clip(t / crest, 0, 1) ** 1.1, np.exp(-(t - crest) / 0.09))[None])


def passing(k, at, r0=1.35, r1=0.85, orbit=0.0, lo=120, hi=4000, mid=0.17):
    """The hole going by: its pitch bends down as it passes."""
    y = pull(k, at, shut=0.5, start=0.02, p=0.0, r0=r0, r1=r1, orbit=orbit, lo=lo, hi=hi, floor=1.0)
    t = np.arange(y.shape[1]) / SR - mid
    return norm(y * np.where(t < 0, np.exp(-(t / 0.10) ** 2), np.exp(-(t / 0.13) ** 2))[None])


S = SHUT - 0.008
TAKES = {
 "hit.void": [
  ("Collapse: a blast bursts out, turns round, and is sucked back to nothing", [(out("y_warp", 0.12), 0, 0), (pull("y_warp", 0, rev=True, cut=0.11), 0, 0), (shut("v_dark", 0.08), S, -4), (puff(), S, -15)]),
  ("Black hole: the heaviest, a deep push and then the whole room dragged in", [(out("y_deep", 0.0, 0.13, 60, 4000), 0, 0), (pull("v_vac", 0.35, p=2.2, r1=1.5), 0, -1), (pull("y_deep", 1.0, rev=True, lo=70, hi=1500), 0, -4), (shut("y_low", 0.03, 0.06, 55), S, -2), (puff(), S, -14)]),
  ("Swallowed: air torn away and gulped down", [(out("y_db17", 0.0, 0.10, 70), 0, 0), (pull("v_port", 1.8, p=3.0, r0=0.7, r1=2.2), 0, -4), (pull("y_inh", 3.42, p=2.0, r0=0.9, r1=1.3, lo=300), 0, -10), (shut("v_dark", 0.08, 0.05), S, -3)]),
  ("Ruin: stone and dust thrown out, then falling into it", [(out("y_mexp", 0.0, 0.11), 0, 0), (pull("y_dirt", 2.6, rev=True, cut=0.44, p=2.4, lo=200, hi=7000), 0, -1), (pull("v_vac", 0.35, p=3.0, r1=1.8), 0, -3), (shut("y_uexp", 0.12), S, -4), (puff(), S, -15)]),
  ("Whirl: going round and round as it closes", [(out("y_db5", 0.03, 0.11), 0, 0), (out("y_vin", 0.2, 0.12), 0, -5), (pull("y_hollow", 1.7, p=2.0, r0=1.0, r1=2.6, orbit=0.75, hi=5000), 0, -4), (pull("v_port", 2.6, p=2.4, r0=0.9, r1=2.0, orbit=0.8), 0, -7), (shut("v_dark", 0.08), S, -4)]),
  ("Snap: the quickest, out and back in half a second", [(out("y_uexp", 0.05, 0.08, 70), 0, 0), (out("y_mexp", 0.0, 0.06, 300), 0, -6), (pull("y_warp", 0, shut=0.50, rev=True, p=3.0, cut=0.11), 0, 0), (pull("v_vac", 0.45, shut=0.50, p=2.6, r1=2.0), 0, -4), (shut("v_dark", 0.08, 0.05), 0.492, -3), (puff(), 0.492, -14)]),
  ("Deep 1: New 1 with the pull a little deeper", [(out("y_warp", 0.12), 0, 0), (deep("y_warp", 0, 0.6, bed=0.45, rev=True, cut=0.11), 0, 0), (shut("v_dark", 0.08, lo=50, hi=600), S, -4), (puff(), S, -17)]),
  ("Deep 2: lower still, more felt than heard", [(out("y_warp", 0.12, hi=4000), 0, 0), (deep("y_warp", 0, 2.0, rev=True, cut=0.11), 0, 0), (shut("y_low", 0.03, 0.06, 50, 500), S, -2), (puff(), S, -19)])],
 "cast.void": [
  ("Hole in the hand: air spiralling down into his palm", [(swell("v_vac", 0.25, orbit=0.5), 0, 0), (swell("y_hollow", 1.4, orbit=0.6, r0=1.2, r1=1.8, hi=3000), 0, -4)]),
  ("Weight: a deep pull, the room leaning toward him", [(swell("y_deep", 1.1, rev=True, lo=60, hi=2500), 0, 0), (swell("v_port", 1.6, hi=2500), 0, -4)]),
  ("Falling in: dust and breath drawn into the dark", [(swell("v_port", 2.0, orbit=0.45, r1=1.5), 0, 0), (swell("y_dirt", 2.6, rev=True, cut=0.44, lo=500, hi=6000), 0, -6), (swell("y_inh", 3.42, r0=0.7, r1=0.9, lo=300), 0, -8)])],
 "travel.void": [
  ("Hole going by: hollow air bending down as it passes", [(passing("v_vac", 0.45), 0, 0), (passing("y_hollow", 1.9, 1.8, 1.1), 0, -4)]),
  ("Swallowing wind: darker, turning as it comes", [(passing("v_port", 2.3, 1.5, 0.9, 0.55), 0, 0), (passing("y_hollow", 1.7, 1.6, 0.9, 0.4), 0, -3)]),
  ("Drag: low and heavy, pulling the air after it", [(passing("y_shud", 2.25, 1.3, 0.8, lo=80, hi=2500), 0, 0), (passing("v_vac", 0.5, 1.0, 0.7, hi=2500), 0, -4)])],
}
SPEC = {"hit": (1.05, -16.0, 0.2), "cast": (0.9, -19.0, 0.12), "travel": (0.5, -23.0, 0.12)}


def main():
    meta = []
    for ev, takes in TAKES.items():
        n, lufs, fade = SPEC[ev.split(".")[0]]
        for i, (text, layers) in enumerate(takes):
            p = os.path.join(OUT, "%s_%d.wav" % (ev.replace(".", "_"), i + 1))
            LC.dsp.save(p, LC.build(n, layers, lufs, fade=fade, top=8000))
            name, text = ("New %d" % (i + 1), text) if not text.startswith("Deep") else text.split(": ", 1)
            meta.append({"event": ev, "take": i + 1, "name": name, "text": text[0].upper() + text[1:], "path": p})
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
