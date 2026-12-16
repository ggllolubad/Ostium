"""Second set of lightning sounds (Cole, 2026-12-16: the first set's high static hurt on repeat).

Direction from the research: a short crack over a heavy, low body (thunder: crack then rumble); crackle from an
organic source slowed down and darkened (the BG3 approach: slowed tearing/crackling instead of recorded arcs);
electricity itself slowed an octave so it growls instead of hisses; the 1-4 kHz band and the hiss above it kept
out of every tail (only the first few milliseconds of a crack carry treble); four variants per sound.

Sources inside the repo: the campfire crackle (camp/rest), the old lightning cast's electric texture (slowed),
the fire, water and toxin hits for the Conjunctions. Thunder and the low bodies are built in code.

python3 build_v2.py  -> v2/<id>_<n>.wav
"""
import os
import sys

import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import dsp  # noqa: E402

SR = 48000
A = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../assets/audio")) + "/"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "v2")
os.makedirs(OUT, exist_ok=True)


def mono(p):
    return dsp.load(A + p).mean(0).astype(np.float64)


def filt(x, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output="sos"), x, axis=-1)


def shelf_down(x, hz, db):
    """A high cut by blending in a low-passed copy: -db above hz, untouched below."""
    g = 10 ** (db / 20)
    lo = filt(x, "lowpass", hz, 2)
    return lo + g * (x - lo)


def slow(x, factor):
    """Play back slower: pitch and time both drop (tape-speed slowdown)."""
    up, down = int(round(factor * 20)), 20
    return resample_poly(x, up, down, axis=-1)


def place(buf, x, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= buf.shape[1]:
        return
    n = min(x.shape[-1], buf.shape[1] - i)
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        buf[0, i:i + n] += gain * l * x[:n] * 1.414
        buf[1, i:i + n] += gain * r * x[:n] * 1.414
    else:
        buf[:, i:i + n] += gain * x[:, :n]


def expenv(n, tau, attack=0.0):
    t = np.arange(n) / SR
    e = np.exp(-t / tau)
    if attack > 0:
        e *= np.clip(t / attack, 0, 1)
    return e


def brown(n, rng):
    w = rng.standard_normal(n)
    b = np.cumsum(w)
    b = b - filt(b, "lowpass", 15, 1)
    return b / (np.abs(b).max() + 1e-9)


def lumpy(n, rng, rate=18.0, depth=0.7):
    """Slow random amplitude lumps, as a thunder roll has."""
    k = max(2, int(n / SR * rate))
    pts = rng.uniform(1 - depth, 1, k + 2)
    return np.interp(np.arange(n), np.linspace(0, n, k + 2), pts)


# --- the campfire pops, cut into grains ---------------------------------------------------------------------------
FIRE = mono("camp/rest/rest_04.wav")
_env = np.abs(filt(FIRE, "highpass", 1500))
_pk = []
i = 0
thr = np.percentile(_env, 99.3)
while i < len(_env):
    if _env[i] > thr:
        j = i + int(0.004 * SR)
        _pk.append(i + int(np.argmax(_env[i:j])))
        i += int(0.03 * SR)
    else:
        i += 1
GRAINS = []
for p in _pk:
    a, b = max(0, p - int(0.002 * SR)), p + int(0.035 * SR)
    g = filt(FIRE[max(0, a - 2400):b], "highpass", 450, 2)[a - max(0, a - 2400):]   # the pop, not the fire's rumble
    g = g * np.concatenate([np.linspace(0, 1, p - a), expenv(b - p, 0.008)])
    GRAINS.append(g / (np.abs(g).max() + 1e-9))


def crackle(dur, rng, rate_fn, slow_by=(1.9, 2.6), lp=3200, gain_fn=lambda t: 1.0):
    """Organic crackle: campfire pops slowed down (deeper, longer) and darkened, placed at rate_fn(t) per second."""
    buf = np.zeros((2, int(dur * SR) + SR))
    t = 0.0
    while t < dur:
        r = max(rate_fn(t), 0.5)
        t += rng.exponential(1 / r)
        if t >= dur:
            break
        g = slow(GRAINS[rng.integers(len(GRAINS))], rng.uniform(*slow_by))
        g = filt(g, "lowpass", lp * rng.uniform(0.75, 1.15), 2)
        place(buf, g, t, gain_fn(t) * rng.uniform(0.35, 1.0), rng.uniform(-0.6, 0.6))
    return buf[:, :int(dur * SR)]


# --- thunder: a crack and a roll, built in code --------------------------------------------------------------------
def snap(rng, bright=4500):
    """The crack's front: a few ms of broadband pressure, the only place treble is allowed."""
    n = int(0.03 * SR)
    x = rng.standard_normal(n) * expenv(n, 0.0035)
    x = filt(x, "highpass", 180, 2)
    x = filt(x, "lowpass", bright, 2)
    return x / (np.abs(x).max() + 1e-9)


def crack(rng, length=0.14, count=(7, 12), lp=(900, 2000)):
    """The channel's kinks: a quick volley of short noise slaps, each duller than the last."""
    n = int((length + 0.06) * SR)
    x = np.zeros(n)
    k = rng.integers(*count)
    ts = np.sort(rng.exponential(length / 3, k))
    ts = ts[ts < length]
    for m, t in enumerate(ts):
        bn = int(rng.uniform(0.008, 0.03) * SR)
        b = rng.standard_normal(bn) * expenv(bn, rng.uniform(0.003, 0.01))
        b = filt(b, "lowpass", rng.uniform(*lp) * (1 - 0.5 * m / max(k, 1)), 2)
        i = int(t * SR)
        x[i:i + bn] += b[: n - i] * rng.uniform(0.4, 1.0) * (1 - 0.6 * t / length)
    return x / (np.abs(x).max() + 1e-9)


def roll(dur, rng, tau=0.28, lp=200, attack=0.006):
    """The roll: low brown noise in lumps, decaying."""
    n = int(dur * SR)
    out = np.zeros((2, n))
    for c in range(2):
        x = brown(n, rng)
        x = filt(x, "lowpass", lp, 2)
        x = filt(x, "highpass", 45, 2)
        x *= lumpy(n, rng) * expenv(n, tau, attack)
        out[c] = x
    return out / (np.abs(out).max() + 1e-9)


def thump(rng, f0=58, f1=36, tau=0.09, dur=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * expenv(n, tau, 0.002)


# --- the old electric texture, slowed an octave so it growls -------------------------------------------------------
ELEC = dsp.load(A + "cast/lightning/lightning_02.wav").astype(np.float64)


def growl(dur, rng, slow_by=2.0, lp=1400):
    x = slow(ELEC, slow_by * rng.uniform(0.95, 1.08))
    s = int(rng.uniform(0, max(1, x.shape[1] - dur * SR - 1)))
    x = x[:, s:s + int(dur * SR)]
    if x.shape[1] < int(dur * SR):
        x = np.pad(x, ((0, 0), (0, int(dur * SR) - x.shape[1])))
    x = filt(filt(x, "lowpass", lp, 2), "highpass", 90, 2)
    return x / (np.abs(x).max() + 1e-9)


def stereo(x):
    return np.vstack([x, x])


def finish(buf, front=None, lufs=-16.0, keep_ms=0):
    """Tame the band that hurts: shelve everything above 2.5 kHz down and roll off past 6 kHz.
    `front` (a stereo layer: the snap) is added after the tame so the crack keeps its edge for a few ms."""
    x = shelf_down(buf, 3500, -4)
    x = filt(x, "lowpass", 10000, 1)
    x = filt(x, "highpass", 32, 2)
    if front is not None:
        x[:, :front.shape[1]] += front[:, :x.shape[1]]
    n = x.shape[1]
    fo = int(0.06 * SR)
    x[:, n - fo:] *= np.linspace(1, 0, fo)
    x[:, :48] *= np.linspace(0, 1, 48)
    return dsp.normalize(x.astype(np.float32), lufs)


def snap_layer(rng, n, t=0.0, gain=0.6, bright=4500):
    s = np.zeros((2, n))
    place(s, snap(rng, bright), t, gain, rng.uniform(-0.2, 0.2))
    return s


# --- the sounds -----------------------------------------------------------------------------------------------------
def cast(rng):
    """The charge: air drawn in before a storm, a low growl and a crackle thickening, then the release at ~0.58 s."""
    dur = 0.9
    n = int(dur * SR)
    rel = rng.uniform(0.55, 0.6)
    b = np.zeros((2, n))
    t = np.arange(n) / SR
    rise = np.clip(t / rel, 0, 1) ** 2.2
    after = np.where(t > rel, np.exp(-(t - rel) / 0.08), 1.0)
    # pressure: reversed roll, swelling into the release
    r = roll(rel + 0.05, rng, tau=0.22, lp=260)[:, ::-1]
    place(b, r, rel + 0.05 - r.shape[1] / SR, 0.4)
    # a low air draw: brown noise whose filter opens as it rises
    air = np.zeros((2, n))
    for c in range(2):
        w = brown(n, rng)
        lo, hi = filt(w, "lowpass", 140, 2), filt(w, "lowpass", 650, 2)
        air[c] = (lo * (1 - rise) + hi * rise)
    b += 0.3 * air / (np.abs(air).max() + 1e-9) * rise * after
    # slowed electricity, a growl under it all
    b += 0.55 * growl(dur, rng, 1.8, 2200) * rise * after
    # the crackle thickens toward the release
    b += 1.0 * crackle(dur, rng, lambda s: 8 + 80 * min(s / rel, 1) ** 2 if s < rel else 70 * np.exp(-(s - rel) / 0.05),
                        slow_by=(1.6, 2.3), lp=6000, gain_fn=lambda s: 0.3 + 0.7 * min(s / rel, 1) if s < rel else np.exp(-(s - rel) / 0.07))
    # the release: a dull crack and a small thump
    c = crack(rng, 0.08, (4, 7), (1100, 2400))
    place(b, c, rel, 0.9)
    place(b, thump(rng, 62, 40, 0.07), rel, 0.35)
    return finish(b, snap_layer(rng, n, rel, 0.35, 2400), lufs=-17.0)


def hit(rng):
    """The bolt lands: a crack, a short thunder roll and a thump, with a burst of deep crackle."""
    dur = 0.6
    n = int(dur * SR)
    b = np.zeros((2, n))
    place(b, stereo(crack(rng, rng.uniform(0.09, 0.15), lp=(1300, 2800))), 0.0, 1.0)
    place(b, roll(dur, rng, tau=rng.uniform(0.16, 0.24), lp=rng.uniform(220, 300)), 0.004, 0.4)
    place(b, thump(rng, rng.uniform(55, 66), 36, 0.08), 0.0, 0.4)
    b += 1.1 * crackle(dur, rng, lambda s: 170 * np.exp(-s / 0.08) + 2, slow_by=(1.5, 2.1), lp=6500,
                        gain_fn=lambda s: 0.12 + 0.88 * np.exp(-s / 0.12))
    b += 0.55 * growl(dur, rng, 1.8, 2200) * expenv(n, 0.09)[None]
    return finish(b, snap_layer(rng, n, 0.0, 0.8))


def plasma(rng):
    """Fire and lightning: the bolt ignites a roaring burst; slowed crackle and a long low boom."""
    dur = 1.0
    n = int(dur * SR)
    b = np.zeros((2, n))
    fire = dsp.load(A + "hit/fire/fire_04.wav").astype(np.float64)
    fire = filt(slow(fire, rng.uniform(1.15, 1.3)), "lowpass", 5000, 2)
    place(b, fire, 0.02, 0.9)
    whoosh = dsp.load(A + "cast/fire/fire_0%d.wav" % rng.integers(1, 3)).astype(np.float64)
    whoosh = filt(whoosh[:, int(0.25 * SR):], "lowpass", 2200, 2) * expenv(whoosh.shape[1] - int(0.25 * SR), 0.25)[None]
    place(b, whoosh, 0.03, 0.6)
    place(b, stereo(crack(rng, 0.1, lp=(1300, 2800))), 0.0, 1.0)
    place(b, roll(dur, rng, tau=0.4, lp=220), 0.01, 0.4)
    place(b, thump(rng, 52, 32, 0.16, 0.6), 0.0, 0.45)
    b += 1.0 * crackle(dur, rng, lambda s: 120 * np.exp(-s / 0.2) + 4, slow_by=(1.5, 2.1), lp=6000,
                        gain_fn=lambda s: 0.15 + 0.85 * np.exp(-s / 0.3))
    return finish(b, snap_layer(rng, n, 0.0, 0.7))


def electrocute(rng):
    """Lightning and water: a crack, the splash, then the current seizing under the surface in pulses."""
    dur = 0.95
    n = int(dur * SR)
    b = np.zeros((2, n))
    place(b, stereo(crack(rng, 0.07, (4, 8), (1300, 2800))), 0.0, 0.95)
    place(b, thump(rng, 60, 38, 0.08), 0.0, 0.45)
    sp = dsp.load(A + "hit/water/water_01.wav").astype(np.float64)
    sp = filt(slow(sp, rng.uniform(1.05, 1.2)), "lowpass", 5500, 2)
    place(b, sp, 0.025, 0.95)
    bub = dsp.load(A + "cast/water/water_0%d.wav" % rng.integers(1, 3)).astype(np.float64)
    bub = filt(slow(bub, 1.4), "lowpass", 1600, 2)
    place(b, bub[:, :int(0.7 * SR)] * expenv(int(0.7 * SR), 0.3, 0.05)[None], 0.12, 0.5)
    # the seizure: muffled crackle pulsing ~13 times a second, as heard through water
    uw = crackle(dur, rng, lambda s: 150 if 0.08 < s < 0.7 else 0.5, slow_by=(2.0, 2.8), lp=1500)
    t = np.arange(n) / SR
    pulse = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rng.uniform(11, 15) * t))) * np.clip((t - 0.08) / 0.05, 0, 1) * np.exp(-np.clip(t - 0.3, 0, None) / 0.18)
    b += 2.4 * uw * filt(pulse, "lowpass", 60, 1)[None]
    b += 0.7 * growl(dur, rng, 2.4, 900) * filt(pulse, "lowpass", 60, 1)[None]
    place(b, roll(dur, rng, tau=0.3, lp=220), 0.01, 0.35)
    return finish(b, snap_layer(rng, n, 0.0, 0.6, 2400))


def neurotoxin(rng):
    """Lightning and toxin: a wet splat, then the nerves jolt: a few dull twitches, each a crack and a thump."""
    dur = 0.95
    n = int(dur * SR)
    b = np.zeros((2, n))
    place(b, stereo(crack(rng, 0.06, (3, 6), (1300, 2800))), 0.0, 0.9)
    tx = dsp.load(A + "hit/toxin/toxin_03.wav").astype(np.float64)
    tx = filt(slow(tx, rng.uniform(1.2, 1.4)), "lowpass", 4500, 2)
    place(b, tx, 0.01, 0.95)
    place(b, thump(rng, 58, 36, 0.07), 0.0, 0.4)
    t = rng.uniform(0.16, 0.2)
    k = 0
    while t < 0.8 and k < 6:
        g = 0.85 * (0.78 ** k)
        place(b, stereo(crack(rng, 0.035, (2, 4), (900, 1900))), t, 0.75 * g)
        place(b, thump(rng, rng.uniform(70, 85), 50, 0.035, 0.15), t, 0.5 * g)
        cb = crackle(0.06, rng, lambda s: 200, slow_by=(1.8, 2.5), lp=3500)
        place(b, cb, t, 1.0 * g)
        t += rng.uniform(0.07, 0.12) * (1 + 0.15 * k)
        k += 1
    place(b, roll(dur, rng, tau=0.25, lp=220), 0.01, 0.3)
    return finish(b, snap_layer(rng, n, 0.0, 0.6, 2400))


SOUNDS = {"cast": cast, "hit": hit, "plasma": plasma, "electrocute": electrocute, "neurotoxin": neurotoxin}

if __name__ == "__main__":
    for name, fn in SOUNDS.items():
        for v in range(4):
            x = fn(np.random.default_rng(1000 * (list(SOUNDS).index(name) + 1) + v))
            dsp.save(os.path.join(OUT, "%s_%d.wav" % (name, v + 1)), x)
        print(name, "ok")
