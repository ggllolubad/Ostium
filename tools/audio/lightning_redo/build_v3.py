"""Round 3 lightning sounds: built on the lightning SFX video Cole sent (2026-12-16) as the baseline, fitted to
the other spells: the same lengths and loudness as the fire, frost, water, toxin and void sounds (cast -19 LUFS
over ~0.9 s, hit -16 LUFS over 0.5 s, Conjunctions -14 LUFS), a light shelf over the top octave only, and the
Conjunctions carrying the other element's own sound from the game, as the existing ones do.

python3 build_v3.py  -> v3/<id>_<n>.wav
"""
import os
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import dsp  # noqa: E402
from build_v2 import A, SR, expenv, filt, place, shelf_down, slow  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "v3")
os.makedirs(OUT, exist_ok=True)
VID, _ = sf.read(os.path.join(HERE, "src3/video.wav"), always_2d=True)
VID = VID.T
SEGS = np.load(os.path.join(HERE, "src3/segs.npy"))

# chosen from the video by shape (sharp onset for hits, a rise for casts) and by how little hiss they carry
CASTS = [29, 37, 52, 73]
HITS = [54, 57, 3, 10]
PLASMA = [64, 70, 65, 76]
ELECTRO = [61, 67, 66, 75]
NEURO = [49, 7, 14, 2]


def clip(k, pre=0.01, length=1.5):
    a = int(SEGS[k][0] - pre * SR)
    return VID[:, a:a + int(length * SR)].copy()


def peak_at(x):
    w = int(0.02 * SR)
    e = np.convolve((x ** 2).mean(0), np.ones(w) / w, "same")
    return int(np.argmax(e))


def shape(n, attack=0.0, hold=0.0, tau=None):
    """An amplitude contour: rise over `attack` (curved), hold, then an exponential fall with time constant tau."""
    t = np.arange(n) / SR
    e = np.clip(t / attack, 0, 1) ** 1.6 if attack > 0 else np.ones(n)
    if tau:
        e = e * np.exp(-np.clip(t - attack - hold, 0, None) / tau)
    return e


def tidy(x, length, fade=0.1, lufs=-16.0, top=-3.0, env=None):
    """Cut to length, shape, fade out, shelve only the top octave a little, and match the other spells' loudness."""
    n = int(length * SR)
    if x.shape[1] < n:
        x = np.pad(x, ((0, 0), (0, n - x.shape[1])))
    x = x[:, :n]
    if env is not None:
        x = x * env(n)[None]
    x = shelf_down(x, 6000, top)
    x = filt(x, "highpass", 35, 2)
    f = int(fade * SR)
    x[:, n - f:] *= np.linspace(1, 0, f) ** 1.5
    x[:, :48] *= np.linspace(0, 1, 48)
    return dsp.normalize(x.astype(np.float32), lufs)


def game(p):
    return dsp.load(A + p).astype(np.float64)


def cast(v):
    """The video's charge-ups, placed so their crest lands just before the hit (the hit fires at 0.62 s)."""
    x = clip(CASTS[v], 0.01, 2.0)
    pk = peak_at(x[:, : int(1.4 * SR)])
    target = int(0.56 * SR)
    if pk > target:
        x = x[:, pk - target:]
        x[:, :int(0.04 * SR)] *= np.linspace(0, 1, int(0.04 * SR))
    else:
        x = np.pad(x, ((0, 0), (target - pk, 0)))
    # a charge: swell to the crest, hold a moment, then let go fast
    return tidy(x, 0.9, fade=0.15, lufs=-19.0, env=lambda n: shape(n, 0.5, 0.08, 0.1))


def hit(v):
    # the video's strikes ring on; a hit has to land, so it falls away after the first instant
    return tidy(clip(HITS[v], 0.005, 0.6), 0.5, fade=0.1, lufs=-16.0, env=lambda n: shape(n, 0.003, 0.02, 0.13))


def plasma(v, rng):
    """Video strike + the game's fire hit and fire roar."""
    b = np.zeros((2, int(1.15 * SR)))
    place(b, clip(PLASMA[v], 0.005, 1.15) * shape(int(1.15 * SR), 0.003, 0.03, 0.3)[None], 0.0, 1.0)
    fire = filt(slow(game("hit/fire/fire_04.wav"), rng.uniform(1.1, 1.25)), "lowpass", 6000, 2)
    place(b, fire, 0.03, 0.9)
    roar = game("cast/fire/fire_0%d.wav" % (1 + v % 2))[:, int(0.25 * SR):]
    roar = filt(roar, "lowpass", 4000, 2) * expenv(roar.shape[1], 0.3)[None]
    place(b, roar, 0.05, 0.7)
    return tidy(b, 1.15, fade=0.25, lufs=-14.0)


def electrocute(v, rng):
    """Video strike, the game's water splash and bubbles, then the strike's tail heard under water, pulsing."""
    n = int(1.1 * SR)
    b = np.zeros((2, n))
    s = clip(ELECTRO[v], 0.005, 1.1)
    place(b, s[:, :int(0.12 * SR)] * np.linspace(1, 0, int(0.12 * SR))[None] ** 2, 0.0, 1.0)
    t = np.arange(s.shape[1]) / SR
    pulse = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rng.uniform(11, 14) * t))
    pulse = filt(pulse, "lowpass", 70, 1) * np.clip((t - 0.06) / 0.05, 0, 1) * np.exp(-np.clip(t - 0.35, 0, None) / 0.2)
    place(b, filt(s, "lowpass", 1400, 2) * pulse[None], 0.0, 1.3)
    place(b, filt(game("hit/water/water_01.wav"), "lowpass", 6500, 2), 0.02, 0.9)
    bub = filt(slow(game("cast/water/water_0%d.wav" % (1 + v % 2)), 1.3), "lowpass", 2000, 2)[:, :int(0.7 * SR)]
    place(b, bub * expenv(bub.shape[1], 0.3, 0.05)[None], 0.12, 0.45)
    return tidy(b, 1.1, fade=0.25, lufs=-14.0)


def neurotoxin(v, rng):
    """The game's toxin splat under a video strike, then the nerves jolt: slices of the strike's crack, dying off."""
    n = int(1.05 * SR)
    b = np.zeros((2, n))
    s = clip(NEURO[v], 0.005, 0.6)
    place(b, s * expenv(s.shape[1], 0.2)[None], 0.0, 0.9)
    place(b, filt(slow(game("hit/toxin/toxin_03.wav"), rng.uniform(1.15, 1.3)), "lowpass", 3500, 2), 0.01, 0.7)
    jolt = s[:, :int(0.05 * SR)] * expenv(int(0.05 * SR), 0.012)[None]
    t, k = rng.uniform(0.2, 0.25), 0
    while t < 0.85 and k < 5:
        place(b, filt(jolt, "lowpass", 3500 - 400 * k, 2), t, 0.75 * 0.75 ** k)
        t += rng.uniform(0.08, 0.13) * (1 + 0.2 * k)
        k += 1
    return tidy(b, 1.05, fade=0.2, lufs=-14.0)


if __name__ == "__main__":
    for v in range(4):
        rng = np.random.default_rng(300 + v)
        dsp.save(os.path.join(OUT, "cast_%d.wav" % (v + 1)), cast(v))
        dsp.save(os.path.join(OUT, "hit_%d.wav" % (v + 1)), hit(v))
        dsp.save(os.path.join(OUT, "plasma_%d.wav" % (v + 1)), plasma(v, rng))
        dsp.save(os.path.join(OUT, "electrocute_%d.wav" % (v + 1)), electrocute(v, rng))
        dsp.save(os.path.join(OUT, "neurotoxin_%d.wav" % (v + 1)), neurotoxin(v, rng))
    print("ok")
