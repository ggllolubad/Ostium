"""The seven saints' secret (Cole, 2026-12-20): synthesised stone sounds, no library sources.

  hub.saint.press   a stone head pressed in like a button: a short grit slide, then a solid seated clack
  hub.saint.wrong   the wrong head: the same stone, duller and dead, no seat
  hub.saint.reset   every head grinds back out to the start: a falling scrape that settles with a soft thud
  hub.saint.answer  the order complete: the heads turn with a grind, and a great bell answers far off

Stone is a dense, quickly damped body: its clack is a handful of inharmonic modes (bandpassed noise strikes) over a low
body thump. The bell is additive with the usual church-bell partials (hum, prime, tierce, quint, nominal) at their own
decays. Levels follow render.py (UI -20 LUFS, SFX -18 for the answer), true peak under -1 dBFS.
Usage: python3 tools/audio/saints.py   (writes assets/audio/hub/saint/*.wav)
"""
import os
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, HighpassFilter

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
OUT = os.path.join(ROOT, "assets", "audio", "hub", "saint")


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def env(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def place(buf, x, at):
    i = int(at * SR)
    buf[i:i + len(x)] += x[:max(0, len(buf) - i)]


def stone_clack(rng, pitch=1.0, dull=0.0, dur=0.32):
    """A stone strike: inharmonic modes plus a body thump. dull 0..1 damps the top and the ring."""
    n = int(dur * SR)
    out = np.zeros(n)
    modes = [(820, 0.55), (1290, 0.45), (1910, 0.35), (2640, 0.25), (3480, 0.16)]
    for f, g in modes:
        f = f * pitch * rng.uniform(0.97, 1.03)
        if dull > 0 and f > 1400:
            g *= (1.0 - dull) * 0.6
        dec = rng.uniform(0.018, 0.032) * (1.0 - 0.45 * dull)
        noise = rng.standard_normal(n)
        out += bp(noise, f * 0.94, f * 1.06) * env(n, 0.0008, dec) * g * 14
    body_f = 170 * pitch * (0.8 if dull else 1.0)
    t = np.arange(n) / SR
    out += np.sin(2 * np.pi * body_f * t) * env(n, 0.002, 0.03 + 0.03 * dull) * (0.25 if not dull else 0.35)
    out += bp(rng.standard_normal(n), 300 * pitch, 650 * pitch) * env(n, 0.001, 0.03 + 0.03 * dull) * 1.6   # the knock's wood-dull middle
    grit = bp(rng.standard_normal(n), 2500, 7000) * env(n, 0.0005, 0.006) * 0.35 * (1 - dull)
    out += grit
    if dull:
        out = lp(out, 2600 - 1400 * dull)
    return out


def scrape(rng, dur, lo, hi, falling=True, rough=28.0):
    """Stone sliding on stone: band noise whose band glides, chopped into grains."""
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    steps = 12
    for k in range(steps):
        a, b = k * n // steps, (k + 1) * n // steps
        frac = k / (steps - 1)
        c = (hi + (lo - hi) * frac) if falling else (lo + (hi - lo) * frac)
        seg = bp(noise, c * 0.6, c * 1.5)[a:b]
        out[a:b] = seg
    t = np.arange(n) / SR
    grains = np.clip(np.sin(2 * np.pi * rough * t + rng.uniform(0, 6) + 2.0 * np.sin(2 * np.pi * 7 * t)), 0, 1) ** 2
    grains = 0.35 + 0.65 * grains * rng.uniform(0.6, 1.0, n // 400 + 1).repeat(400)[:n]
    shape = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6
    return out * grains * shape


def bell(f_prime=98.0, dur=6.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    partials = [(0.5, 0.35, 3.2), (1.0, 0.7, 2.4), (1.19, 0.55, 1.8), (1.5, 0.4, 1.3), (2.0, 0.8, 1.6),
                (2.51, 0.45, 0.9), (2.67, 0.35, 0.8), (3.01, 0.3, 0.6), (4.07, 0.22, 0.4), (5.2, 0.12, 0.25),
                (6.6, 0.08, 0.18), (8.3, 0.05, 0.12), (10.4, 0.03, 0.08)]   # the bright shimmer of the strike
    out = np.zeros(n)
    for r, g, d in partials:
        f = f_prime * r
        beat = 1.0 + 0.04 * np.sin(2 * np.pi * (0.6 + r * 0.13) * t)   # the slow warble of a cast bell
        out += np.sin(2 * np.pi * f * t + 0.3 * r) * g * np.exp(-t / d) * beat
    strike = bp(np.random.default_rng(3).standard_normal(n), 900, 4000) * env(n, 0.0005, 0.012) * 0.6
    return out + strike


def finish(x, lufs, stereo_room=0.0, tail=0.0):
    x = np.concatenate([x, np.zeros(int(tail * SR))])
    st = np.stack([x, x], axis=1).astype(np.float32)
    if stereo_room > 0:
        board = Pedalboard([HighpassFilter(70), Reverb(room_size=0.82, damping=0.55, wet_level=stereo_room, dry_level=1.0, width=0.9)])
        st = board(st.T, SR).T
    else:
        st = Pedalboard([HighpassFilter(70)])(st.T, SR).T
    meter = pyln.Meter(SR, block_size=0.1 if len(st) < 0.4 * SR else 0.4)   # as dsp.lufs
    loud = meter.integrated_loudness(st)
    st = pyln.normalize.loudness(st, loud, lufs)
    peak = np.max(np.abs(st))
    if peak > 0.89:   # about -1 dBFS
        st *= 0.89 / peak
    # fade the very end
    f = min(len(st), int(0.02 * SR))
    st[-f:] *= np.linspace(1, 0, f)[:, None]
    return st


def write(name, st):
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, name)
    sf.write(p, st, SR, subtype="PCM_16")
    print("wrote", os.path.relpath(p, ROOT), "%.2fs" % (len(st) / SR))


def main():
    for v in range(3):
        rng = np.random.default_rng(100 + v)
        n = int(0.36 * SR)
        buf = np.zeros(n)
        place(buf, scrape(rng, 0.05, 900, 2600, falling=False, rough=60) * 0.35, 0.0)   # the head gives
        place(buf, stone_clack(rng, pitch=rng.uniform(0.95, 1.05)), 0.045)               # and seats
        place(buf, stone_clack(rng, pitch=1.6, dur=0.05) * 0.18, 0.09)                    # a small settle tick
        write("press_%02d.wav" % (v + 1), finish(buf, -20, stereo_room=0.08))
    for v in range(2):
        rng = np.random.default_rng(200 + v)
        n = int(0.38 * SR)
        buf = np.zeros(n)
        place(buf, stone_clack(rng, pitch=rng.uniform(0.62, 0.68), dull=0.85, dur=0.36), 0.0)
        write("wrong_%02d.wav" % (v + 1), finish(buf, -22, stereo_room=0.05))
    rng = np.random.default_rng(300)
    n = int(1.15 * SR)
    buf = np.zeros(n)
    place(buf, scrape(rng, 0.85, 380, 1500, falling=True, rough=22) * 0.9, 0.0)        # the heads grind back
    place(buf, stone_clack(rng, pitch=0.55, dull=0.6, dur=0.3) * 0.9, 0.82)              # and settle
    write("reset_01.wav", finish(buf, -21, stereo_room=0.1))
    rng = np.random.default_rng(400)
    n = int(6.4 * SR)
    buf = np.zeros(n)
    place(buf, scrape(rng, 0.7, 300, 1100, falling=False, rough=18) * 0.7, 0.0)        # seven heads turn
    place(buf, stone_clack(rng, pitch=0.7, dull=0.3, dur=0.3) * 0.7, 0.66)
    b = bell(147.0, 5.6)
    place(buf, lp(b, 5000) * 0.55, 0.8)                                                  # the great bell, far off
    write("answer_01.wav", finish(buf, -18, stereo_room=0.35, tail=0.6))


if __name__ == "__main__":
    main()
