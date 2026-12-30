"""Lightning, rebuilt from licensed recordings only (2026-12-30). Replaces the five sounds in lightning_redo that were
cut from a video. Nothing here reads those files.

Rules carried over from Cole's December rounds: no shrill top (roll off above about 9 kHz), some static flair on the cast,
a hit that lands and falls away in about half a second, Electrocute and Neurotoxin as one even sound with no stutter.
Each event gets five takes that differ in character, so several can rotate in the game.

OSTIUM_LIB=<folder holding the bundles> python3 build.py OUTDIR
"""
import glob
import json
import os
import sys

import numpy as np
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import config  # noqa: E402
import dsp  # noqa: E402
import pyloudnorm  # noqa: E402

SR = dsp.SR
LIB = os.environ.get("OSTIUM_LIB", "/mnt/user-data/uploads/Ostium Audio Files")
SRC = {
    "spell": "MagicPack2_ElectricitySpells_Spell2-002", "arc": "ELECArc_ArcDesign15", "power": "ELECArc_ArcPowerUpDesign04",
    "buzz": "ELECBuzz_Buzz27", "zap": "ELECZap_Bug zapper", "imp": "ELECMisc_Impact Electric Tonal", "cur": "Electrical_Current_Texture",
    "whoosh": "ELECEmf_Electric Whooshes", "grid": "ELECArc_ElectricPower_Sanoj", "close": "THUN_InsJ_Thunder_Extremely-Close",
    "crack": "Thunder_Crack_Fienup", "big": "ThunderPowerful", "blast": "Heavy Magical Explosion", "fire": "FIREWhsh_Whoosh Fire Deep",
    "splash": "WATRImpt_Impact Water Deep", "burst": "MagicPack2_WaterExplosions", "spray": "MAGElem_Water Spell Splash",
    "deep": "Underwater_Bubbles_Deep", "gurgle": "Bubbles in Glass Bottle",
}
_paths = {os.path.basename(p): p for p in glob.glob(LIB + "/**/*.wav", recursive=True)}
_cache = {}
USED = {}


def src(k, a, b, ev=None):
    if k not in _cache:
        p = next(p for n, p in _paths.items() if n.startswith(SRC[k]))
        _cache[k] = (dsp.load(p).astype(np.float64), os.path.relpath(p, LIB))
    x, rel = _cache[k]
    USED.setdefault(CUR[0], set()).add(rel)
    y = x[:, int(a * SR):int(b * SR)].copy()
    if k == "power":   # a thin whine near 11.7 kHz
        y = f(y, "lowpass", 8500, 6)
    return y / (np.abs(y).max() + 1e-9)


def game(rel):
    USED.setdefault(CUR[0], set()).add("game: " + rel)
    y = dsp.load(os.path.join(config.GAME_AUDIO_DIR, rel)).astype(np.float64)
    return y / (np.abs(y).max() + 1e-9)


CUR = [""]


def f(x, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output="sos"), x, axis=1)


def band(x, lo, hi):
    return f(f(x, "highpass", lo), "lowpass", hi)


def speed(x, r):
    """Play faster (r > 1) or slower and deeper (r < 1)."""
    n = int(x.shape[1] / r)
    t = np.arange(n) * r
    return np.stack([np.interp(t, np.arange(x.shape[1]), c) for c in x])


def decay(x, tau, attack=0.002, hold=0.0):
    t = np.arange(x.shape[1]) / SR
    return x * (np.clip(t / attack, 0, 1) * np.exp(-np.clip(t - hold, 0, None) / tau))[None]


def swell(x, crest, fall, power=2.0):
    t = np.arange(x.shape[1]) / SR
    e = np.where(t < crest, np.clip(t / crest, 0, 1) ** power, np.exp(-(t - crest) / fall))
    return x * e[None]


def even(x, win=0.05):
    """Hold a crackling texture at one level, so it reads as one unbroken sizzle."""
    m = np.sqrt(np.convolve((x ** 2).mean(0), np.ones(int(win * SR)) / int(win * SR), "same") + 1e-6)
    y = x / m[None]
    y = np.tanh(y / 3.5)
    return y / (np.abs(y).max() + 1e-9)


def build(n_s, layers, lufs, fade=0.12, top=9000, low=55):
    n = int(n_s * SR)
    b = np.zeros((2, n))
    for x, at, db in layers:
        i = int(at * SR)
        x = x[:, :max(0, n - i)]
        b[:, i:i + x.shape[1]] += x * 10 ** (db / 20)
    b = f(b, "highpass", low)
    b = f(b, "lowpass", top, 1)
    b = f(b, "lowpass", 14000, 2)
    k = int(fade * SR)
    b[:, -k:] *= np.linspace(1, 0, k)[None] ** 1.5
    k = int(0.002 * SR)
    b[:, :k] *= np.linspace(0, 1, k)[None]
    meter = pyloudnorm.Meter(SR, block_size=min(0.4, n_s * 0.9))
    for _ in range(4):   # settle loudness against a soft ceiling
        b *= 10 ** ((lufs - meter.integrated_loudness(b.T)) / 20)
        pk = 10 ** (-1.2 / 20)
        b = np.where(np.abs(b) > pk * 0.7, np.sign(b) * (pk * 0.7 + pk * 0.3 * np.tanh((np.abs(b) - pk * 0.7) / (pk * 0.3))), b)
    return b.astype(np.float32)


# --- the charge before the bolt: 0.9 s, cresting near 0.56 s, where the hit follows -------------------------------
def casts():
    sp = lambda r=1.0: speed(src("spell", 0.62, 1.95), r)
    arc = lambda: band(src("arc", 0.0, 0.95), 900, 9000)
    return [
        ("A gathering bolt: the full electric spell swelling, sparks thickening to the crest",
         [(swell(sp(1.05), 0.56, 0.10), 0, 0), (swell(arc(), 0.55, 0.08), 0, -9)]),
        ("Deep draw: a low electric rush of air with crackle riding on it",
         [(swell(speed(src("whoosh", 6.4, 7.6), 1.1), 0.55, 0.09, 1.5), 0, 0), (swell(sp(0.85), 0.56, 0.09), 0, -4)]),
        ("Hard arc: tight, dry arcing that climbs and snaps off",
         [(swell(arc(), 0.55, 0.05, 1.6), 0, 0), (swell(speed(src("spell", 0.6, 1.8), 1.25), 0.55, 0.06), 0, -5),
          (decay(band(src("close", 1.27, 1.5), 500, 9000), 0.03), 0.54, -7)]),
        ("Storm in the hand: hum and thunder rolling up under the static",
         [(swell(speed(src("big", 0.2, 1.4), 1.15), 0.55, 0.12, 1.4), 0, -3), (swell(sp(1.0), 0.56, 0.10), 0, -1),
          (swell(band(src("grid", 2.2, 3.2), 300, 8000), 0.56, 0.08), 0, -10)]),
        ("Quick charge: short and bright, sparks spitting all the way up",
         [(swell(sp(1.4), 0.50, 0.08, 1.2), 0.04, 0), (swell(band(src("power", 0.1, 1.0), 800, 8000), 0.54, 0.07, 1.2), 0, -6)]),
    ]


# --- the bolt landing: 0.55 s, fast attack ------------------------------------------------------------------------
def hits():
    crk = lambda a=1.30: src("close", a, a + 0.6)
    imp = lambda r=1.0: speed(src("imp", 0.03, 0.8), r)
    siz = lambda: band(src("arc", 0.05, 0.6), 1200, 8500)
    return [
        ("Close strike: a thunder crack with electric body and a quick sizzle",
         [(decay(crk(), 0.10), 0, 0), (decay(imp(), 0.10), 0, -3), (decay(siz(), 0.10), 0.02, -10)]),
        ("Heavy bolt: darker, more weight, less static",
         [(decay(src("crack", 7.02, 7.6), 0.13), 0, 0), (decay(imp(0.8), 0.12), 0, -2), (decay(siz(), 0.06), 0.01, -13)]),
        ("Snap: dry, fast and electric",
         [(decay(imp(1.3), 0.06), 0, 0), (decay(band(crk(), 400, 9000), 0.05), 0, -3), (decay(src("spell", 1.2, 1.75), 0.07), 0, 0), (decay(siz(), 0.09), 0.0, -2)]),
        ("Searing bolt: the strike, then current burning off the target",
         [(decay(crk(1.42), 0.08), 0, 0), (decay(src("spell", 1.18, 1.75), 0.14), 0, -1), (decay(siz(), 0.14), 0.03, -8)]),
        ("Thunderclap: the storm itself, short and close",
         [(decay(src("big", 1.68, 2.3), 0.13), 0, 0), (decay(band(crk(), 600, 9000), 0.06), 0, 0), (decay(src("spell", 1.18, 1.75), 0.12), 0, -1), (decay(siz(), 0.12), 0.02, -6)]),
    ]


# --- Plasma: fire meets lightning -----------------------------------------------------------------------------------
def plasma():
    fh = lambda: game("hit/fire/fire_04.wav")
    roar = lambda r=1.0: speed(src("fire", 0.45, 1.7), r)
    crk = lambda: src("close", 1.30, 2.3)
    siz = lambda: band(src("arc", 0.0, 0.9), 1000, 8000)
    return [
        ("Ignition: the strike lights a roaring burst",
         [(decay(crk(), 0.16), 0, 0), (fh(), 0, -2), (decay(roar(), 0.30, 0.02), 0.02, -3), (decay(src("spell", 1.15, 2.2), 0.28), 0.02, -1), (decay(siz(), 0.25), 0.04, -6)]),
        ("White heat: electricity leads, fire underneath",
         [(decay(src("imp", 0.03, 1.1), 0.22), 0, 0), (decay(src("spell", 1.15, 2.2), 0.25), 0, -2), (fh(), 0.01, -2), (decay(roar(1.2), 0.25, 0.02), 0, -5)]),
        ("Magma blast: the heaviest, a deep magical explosion",
         [(decay(src("blast", 0.30, 1.4), 0.32), 0, 0), (decay(crk(), 0.10), 0, -2), (decay(src("spell", 1.15, 2.2), 0.25), 0.02, -2), (decay(siz(), 0.25), 0.02, -6), (decay(roar(0.9), 0.3, 0.02), 0, -6)]),
        ("Burning arc: fire that keeps crackling as it fades",
         [(fh(), 0, 0), (decay(crk(), 0.09), 0, -2), (decay(roar(1.1), 0.35, 0.02), 0.02, -3), (decay(even(siz()), 0.35), 0.03, -14)]),
        ("Flash fire: short and fierce",
         [(decay(src("crack", 7.02, 7.9), 0.12), 0, 0), (fh(), 0, -1), (decay(src("spell", 1.2, 1.9), 0.13), 0, -3)]),
    ]


# --- Electrocute: lightning through water, one even sizzle ------------------------------------------------------------
def sizzle(n_s, tau, lo=900, hi=7500, k="arc"):
    x = src("arc", 0.03, 0.78) if k == "arc" else src("power", 0.1, 2.1) if k == "power" else src("spell", 0.9, 1.7)
    L = int(n_s * SR)
    if x.shape[1] < L:   # extend with a crossfade so there is no seam
        c = int(0.12 * SR)
        r = np.linspace(0, 1, c)[None]
        while x.shape[1] < L:
            y = x[:, ::-1] if k == "arc" else x
            x = np.concatenate([x[:, :-c], x[:, -c:] * np.sqrt(1 - r) + y[:, :c] * np.sqrt(r), y[:, c:]], axis=1)
    return decay(even(band(x[:, :L], lo, hi)), tau, 0.015, 0.25)


def electrocute():
    crk = lambda: src("close", 1.30, 1.9)
    wh = lambda: game("hit/water/water_01.wav")
    return [
        ("Current through water: strike, splash, one even sizzle washing out",
         [(decay(crk(), 0.08), 0, 0), (wh(), 0.01, -1), (sizzle(1.1, 0.28), 0.03, -10)]),
        ("Drowned current: muffled and heavy, the sizzle heard under the surface",
         [(decay(src("splash", 0.03, 1.1), 0.30), 0, 0), (decay(crk(), 0.07), 0, -4), (sizzle(1.1, 0.32, 400, 3200), 0.02, -6), (decay(src("deep", 1.0, 2.1), 0.35, 0.03), 0.05, -9)]),
        ("Surge: the brightest, electricity first and spray around it",
         [(decay(src("imp", 0.03, 0.9), 0.15), 0, 0), (decay(src("burst", 0.03, 1.1), 0.25), 0, -2), (sizzle(1.1, 0.25, 1200, 8500, "power"), 0.02, -9)]),
        ("Seizing: the electric spell holds on through the water",
         [(decay(src("spell", 1.15, 2.25), 0.35), 0, 0), (wh(), 0, -1), (decay(src("splash", 0.03, 1.1), 0.2), 0.02, -6), (sizzle(1.1, 0.3), 0.02, -13)]),
        ("Storm surf: thunder over a wave",
         [(decay(src("big", 1.68, 2.7), 0.2), 0, -1), (decay(src("burst", 0.03, 1.1), 0.3), 0, 0), (sizzle(1.1, 0.3), 0.03, -10)]),
    ]


# --- Neurotoxin: lightning meets poison, a deep boom under one even sizzle ----------------------------------------------
def neurotoxin():
    th = lambda: game("hit/toxin/toxin_03.wav")
    boom = lambda k="big", a=1.68, r=0.7: f(f(speed(src(k, a, a + 1.0), r), "lowpass", 300), "highpass", 45) * 2.2
    gur = lambda r=0.7: band(speed(src("gurgle", 2.0, 3.0), r), 150, 3000)
    return [
        ("Poisoned nerve: deep boom, wet splat, one sizzle over it",
         [(decay(boom(), 0.30), 0, 0), (th(), 0, -1), (sizzle(1.1, 0.3), 0.02, -10)]),
        ("Acid current: wetter and sicker, bubbling under the static",
         [(th(), 0, 0), (decay(gur(), 0.35, 0.02), 0.03, -5), (decay(boom("close", 1.30), 0.2), 0, -2), (sizzle(1.1, 0.3, 700, 5500), 0.02, -9)]),
        ("Shock to the spine: harder strike, less boom",
         [(decay(src("close", 1.30, 1.9), 0.07), 0, -1), (th(), 0, 0), (sizzle(1.0, 0.25, 1000, 8000, "power"), 0.02, -8), (decay(boom(), 0.2), 0, -5)]),
        ("Slow burn: low and thick, the sizzle dark",
         [(decay(boom("blast", 0.30, 0.65), 0.35), 0, 0), (speed(th(), 0.8), 0, -1), (sizzle(1.1, 0.35, 400, 3500), 0.02, -7)]),
        ("Venom arc: the electric spell curdled an octave down",
         [(decay(speed(src("spell", 1.0, 2.2), 0.6), 0.35), 0, 0), (th(), 0, 0), (decay(boom(), 0.25), 0, -3), (sizzle(1.1, 0.3), 0.02, -15)]),
    ]


EVENTS = [("cast.lightning", casts, 0.9, -19.0), ("hit.lightning", hits, 0.55, -16.0), ("conj.fire+lightning", plasma, 1.1, -14.0),
          ("conj.lightning+water", electrocute, 1.15, -14.0), ("conj.lightning+toxin", neurotoxin, 1.15, -14.0)]


def main(out):
    meta = {}
    for ev, fn, n_s, lufs in EVENTS:
        CUR[0] = ev
        meta[ev] = []
        for i, (text, layers) in enumerate(fn()):
            name = "take_%s" % "ABCDE"[i]
            p = os.path.join(out, ev.replace("+", "_").replace(".", "_"), name + ".wav")
            dsp.save(p, build(n_s, layers, lufs))
            meta[ev].append({"name": name, "text": text, "path": p})
    json.dump({"takes": meta, "sources": {k: sorted(v) for k, v in USED.items()}}, open(os.path.join(out, "meta.json"), "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1])
