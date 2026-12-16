"""Round 4 (Cole, 2026-12-16, on round 3): keep hit 2 and Plasma 1; the cast wants more flair and static like the
reference video; Electrocute more electric sizzle; Neurotoxin a mix of electric sizzles and a deep boom.

The sizzle comes from the video's own crackling, sputtering stretches, band-limited to where it reads as static
(1.2 to 9 kHz) rather than the shrill top end, so it matches the reference without the round 1 problem.

python3 build_v4.py  -> v4/<id>_<n>.wav
"""
import os

import numpy as np

from build_v2 import SR, expenv, filt, place, slow
import dsp  # noqa: E402  (build_v2 puts tools/audio on the path)
from build_v3 import HERE, VID, SEGS, clip, game, shape, tidy, cast as cast3, CASTS, peak_at

OUT = os.path.join(HERE, "v4")
os.makedirs(OUT, exist_ok=True)

SIZZ = [23, 45, 46, 48, 58, 33]          # the video's crackling, sputtering stretches
BOOMS = [1, 5, 26, 60]                    # the video's darkest, heaviest strikes


def sizzle(rng, length, k=None):
    """A slice of the video's static, kept between 1.2 and 9 kHz."""
    k = SIZZ[rng.integers(len(SIZZ))] if k is None else k
    a, b = SEGS[k]
    span = max(1, b - a - int(length * SR))
    s = a + int(rng.integers(0, span))
    x = VID[:, s:s + int(length * SR)].copy()
    x = filt(filt(x, "highpass", 1200, 2), "lowpass", 9000, 2)
    return x / (np.abs(x).max() + 1e-9)


def spits(rng, n, t0, t1, count, length=(0.03, 0.08), gain=0.6):
    """Short bursts of static scattered between t0 and t1, louder toward t1."""
    b = np.zeros((2, n))
    for _ in range(count):
        t = rng.uniform(t0, t1)
        ln = rng.uniform(*length)
        s = sizzle(rng, ln) * expenv(int(ln * SR), ln / 3, 0.002)[None]
        place(b, s, t, gain * (0.4 + 0.6 * (t - t0) / max(t1 - t0, 1e-3)))
    return b


def cast(v, rng):
    """Round 3's charge, with a bed of static rising to the crest and stray sparks spitting off it."""
    n = int(0.9 * SR)
    x = clip(CASTS[v], 0.01, 2.0)
    pk = peak_at(x[:, : int(1.4 * SR)])
    target = int(0.56 * SR)
    if pk > target:
        x = x[:, pk - target:]
        x[:, :int(0.04 * SR)] *= np.linspace(0, 1, int(0.04 * SR))
    else:
        x = np.pad(x, ((0, 0), (target - pk, 0)))
    x = x[:, :n] * shape(n, 0.5, 0.08, 0.1)[None]
    bed = sizzle(rng, 0.9) * shape(n, 0.45, 0.1, 0.08)[None]
    b = x / (np.abs(x).max() + 1e-9)
    b = b + 0.9 * bed + spits(rng, n, 0.1, 0.6, 14, gain=1.0)
    return tidy(b, 0.9, fade=0.15, lufs=-19.0, top=-1.0)


def electrocute(v, rng):
    """A strike and the splash, then the current sizzling through the water in pulses: static over a muffled body."""
    n = int(1.1 * SR)
    b = np.zeros((2, n))
    ELECTRO = [61, 67, 66, 75]
    s = clip(ELECTRO[v], 0.005, 1.1)
    place(b, s[:, :int(0.15 * SR)] * np.linspace(1, 0, int(0.15 * SR))[None] ** 2, 0.0, 1.0)
    t = np.arange(n) / SR
    pulse = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rng.uniform(11, 14) * t))
    pulse = filt(pulse, "lowpass", 90, 1) * np.clip((t - 0.05) / 0.04, 0, 1) * np.exp(-np.clip(t - 0.4, 0, None) / 0.22)
    place(b, filt(s, "lowpass", 1400, 2) * pulse[None], 0.0, 0.8)
    place(b, sizzle(rng, 1.1) * pulse[None], 0.0, 1.2)
    place(b, filt(game("hit/water/water_01.wav"), "lowpass", 6500, 2), 0.02, 0.85)
    bub = filt(slow(game("cast/water/water_0%d.wav" % (1 + v % 2)), 1.3), "lowpass", 2000, 2)[:, :int(0.7 * SR)]
    place(b, bub * expenv(bub.shape[1], 0.3, 0.05)[None], 0.12, 0.4)
    return tidy(b, 1.1, fade=0.25, lufs=-14.0, top=-1.0)


def neurotoxin(v, rng):
    """A deep boom and the toxin splat, then sizzling jolts, each with a low knock under it, dying off."""
    n = int(1.1 * SR)
    b = np.zeros((2, n))
    boom = clip(BOOMS[v], 0.005, 1.1)
    boom = filt(boom, "lowpass", 900, 2) * shape(boom.shape[1], 0.004, 0.05, 0.35)[None]
    place(b, boom, 0.0, 1.0)
    place(b, filt(slow(game("hit/toxin/toxin_03.wav"), rng.uniform(1.15, 1.3)), "lowpass", 3500, 2), 0.01, 0.55)
    place(b, sizzle(rng, 0.2) * expenv(int(0.2 * SR), 0.07, 0.003)[None], 0.0, 1.5)
    knock = filt(boom[:, :int(0.12 * SR)], "lowpass", 400, 2) * expenv(int(0.12 * SR), 0.04)[None]
    t, k = rng.uniform(0.18, 0.24), 0
    while t < 0.9 and k < 5:
        g = 0.8 ** k
        ln = rng.uniform(0.06, 0.1)
        place(b, sizzle(rng, ln) * expenv(int(ln * SR), ln / 3, 0.002)[None], t, 1.9 * g)
        place(b, knock, t, 0.7 * g)
        t += rng.uniform(0.09, 0.14) * (1 + 0.2 * k)
        k += 1
    return tidy(b, 1.1, fade=0.22, lufs=-14.0, top=-1.0)


if __name__ == "__main__":
    for v in range(4):
        rng = np.random.default_rng(400 + v)
        dsp.save(os.path.join(OUT, "cast_%d.wav" % (v + 1)), cast(v, rng))
        dsp.save(os.path.join(OUT, "electrocute_%d.wav" % (v + 1)), electrocute(v, rng))
        dsp.save(os.path.join(OUT, "neurotoxin_%d.wav" % (v + 1)), neurotoxin(v, rng))
    print("ok")
