"""Round 5 (Cole, 2026-12-16, on round 4): cast version 4 picked; Electrocute and Neurotoxin lose the stutters and
pulses and become one even sound each: the sizzle runs unbroken and fades smoothly.

The sizzle is taken from the video's steadiest stretches of static (the least sputter), and two slices are laid
together so neither one's gaps show.

python3 build_v5.py  -> v5/<id>_<n>.wav
"""
import os

import numpy as np

from build_v2 import SR, expenv, filt, place, slow
import dsp  # noqa: E402  (build_v2 puts tools/audio on the path)
from build_v3 import HERE, VID, SEGS, clip, game, shape, tidy
from build_v4 import BOOMS

OUT = os.path.join(HERE, "v5")
os.makedirs(OUT, exist_ok=True)

EVEN = [45, 46, 45, 17]   # the steadiest static in the video (45 and 46 run long enough for a full second)


def even_sizzle(rng, length, k):
    """Two slices of steady static, overlaid and level-smoothed, so it hums along without breaking up."""
    n = int(length * SR)
    out = np.zeros((2, n))
    for _ in range(2):
        a, b = SEGS[k]
        span = max(1, b - a - n)
        s = a + int(rng.integers(0, span))
        x = VID[:, s:s + n].copy()
        if x.shape[1] < n:
            x = np.pad(x, ((0, 0), (0, n - x.shape[1])))
        x = filt(filt(x, "highpass", 1200, 2), "lowpass", 9000, 2)
        # even out the level: divide by a slow envelope so dips and spikes flatten
        env = np.sqrt(filt((x ** 2).mean(0), "lowpass", 12, 1).clip(1e-8))
        x = x / (env[None] + 0.15 * env.max())
        out += x
    return out / (np.abs(out).max() + 1e-9)


def electrocute(v, rng):
    """The strike and the splash, then the current sizzling through the water in one steady wash that fades."""
    n = int(1.1 * SR)
    b = np.zeros((2, n))
    s = clip([61, 67, 66, 75][v], 0.005, 1.1)
    place(b, s * shape(s.shape[1], 0.003, 0.04, 0.12)[None], 0.0, 0.9)
    place(b, filt(s, "lowpass", 1300, 2) * shape(s.shape[1], 0.02, 0.1, 0.3)[None], 0.0, 0.6)
    place(b, even_sizzle(rng, 1.1, EVEN[v]) * shape(n, 0.03, 0.15, 0.3)[None], 0.0, 0.75)
    place(b, filt(game("hit/water/water_01.wav"), "lowpass", 6500, 2), 0.02, 0.85)
    bub = filt(slow(game("cast/water/water_0%d.wav" % (1 + v % 2)), 1.3), "lowpass", 2000, 2)[:, :int(0.75 * SR)]
    place(b, bub * shape(bub.shape[1], 0.05, 0.1, 0.3)[None], 0.08, 0.45)
    return tidy(b, 1.1, fade=0.25, lufs=-14.0, top=-1.0)


def neurotoxin(v, rng):
    """A deep boom and the toxin splat, with one steady sizzle riding over the boom and fading with it."""
    n = int(1.1 * SR)
    b = np.zeros((2, n))
    boom = clip(BOOMS[v], 0.005, 1.1)
    boom = filt(boom, "lowpass", 900, 2) * shape(boom.shape[1], 0.004, 0.06, 0.38)[None]
    place(b, boom, 0.0, 1.0)
    place(b, filt(slow(game("hit/toxin/toxin_03.wav"), rng.uniform(1.15, 1.3)), "lowpass", 3500, 2), 0.01, 0.55)
    place(b, even_sizzle(rng, 1.1, EVEN[(v + 1) % 4]) * shape(n, 0.02, 0.12, 0.33)[None], 0.0, 1.0)
    return tidy(b, 1.1, fade=0.25, lufs=-14.0, top=-1.0)


if __name__ == "__main__":
    for v in range(4):
        rng = np.random.default_rng(500 + v)
        dsp.save(os.path.join(OUT, "electrocute_%d.wav" % (v + 1)), electrocute(v, rng))
        dsp.save(os.path.join(OUT, "neurotoxin_%d.wav" % (v + 1)), neurotoxin(v, rng))
    print("ok")
