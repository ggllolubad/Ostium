"""Water hits, second pass (2026-12-30). Cole: less of a strong punch, more water; the splash should be heard and the
target should sound coated. Some force is fine.

The first pass let each splash die away within about 0.15 s, which kept the thump and cut the water. Here the splash
itself is the hit: a soft front, the low thump held back, the spray left to spread, and water running off after it.

python3 water_hit.py SRC_DIR(new recordings) COURSES_SRC_DIR OUT_DIR   (sel_water_hit.json maps keys to files)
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
LEN, LUFS = 0.95, -16.0
_c = {}


def raw(k):
    if k not in _c:
        x, _ = sf.read(os.path.join(SRC if k[0] == "x" else SRC1, k + ".flac"))
        _c[k] = x.T.astype(np.float64)
    return _c[k]


def S(k, at, tau=0.28, hold=0.12, front=0.012, lo=140, hi=9000, r=1.0, pre=0.03, n=1.2, swell=0.0):
    """A splash from `at` seconds in: up over `front`, held while the water spreads, then falling away.
    swell brings a slow wave up to its height sooner, so it lands with the hit."""
    x = raw(k)
    y = x[:, max(0, int((at - pre) * SR)):int((at + n * r) * SR)]
    y = LC.band(LC.speed(y, r), lo, hi)
    t = np.arange(y.shape[1]) / SR
    e = np.clip(t / front, 0, 1) ** 0.7 * np.where(t < hold, 1, np.exp(-(t - hold) / tau))
    y = y * e[None]
    if swell:
        y = y * (1 + swell * np.exp(-t / 0.08))[None]
    return y / (np.abs(y).max() + 1e-9)


def runoff(k, at, tau=0.3, lo=700, hi=8000, r=1.0):
    """Water dripping off them: comes in after the splash."""
    return S(k, at, tau, 0.25, 0.08, lo, hi, r, 0)


def low(k, at, tau=0.07, hi=260):
    """A little weight under the splash, soft at the front so it pushes rather than punches."""
    return S(k, at, tau, 0.03, 0.02, 60, hi)


TAKES = [
 ("Drenched: a tub of water thrown over them", [(S("x_tub", 0.59, 0.26), 0, 0), (S("x_lake", 0.05, 0.2), 0, -8), (runoff("x_pour", 1.55), 0.22, -9)]),
 ("Wave over: a wave folding onto them and washing off", [(S("x_lws", 1.10, 0.30, swell=0.6), 0, 0), (S("w_spl", 1.08, 0.3), 0.02, -4), (low("w_dd", 0.07), 0, -11)]),
 ("Big splash: thrown up high, then raining back down", [(S("x_glac", 8.34, 0.2, 0.08), 0, 0), (S("x_fish", 0.10, 0.35), 0.01, -2), (runoff("x_pud", 3.86), 0.26, -8)]),
 ("Soaked through: wet, close and heavy, clinging to them", [(S("x_tub", 9.13, 0.24, r=0.88), 0, 0), (S("x_gore", 4.86, 0.14, lo=300), 0, -7), (runoff("w_sm", 0.42, lo=250), 0.2, -6)]),
 ("Spray: the lightest, mostly fine water", [(S("x_lake", 0.05, 0.28, r=0.8, hi=8000), 0, -2), (S("w_wave", 0.47, 0.25), 0, 0), (S("x_fish", 0.10, 0.2), 0, -5)]),
 ("Surge: the splash with a push of weight behind it", [(S("x_lw1", 1.40, 0.28, swell=0.8), 0, 0), (S("w_sm", 0.10, 0.2, 0.06, lo=200), 0, -4), (low("w_i5", 0.62, 0.09), 0, -6), (runoff("x_fish", 0.34, 0.35), 0.24, -8)]),
]


def main():
    meta = []
    for i, (text, layers) in enumerate(TAKES):
        p = os.path.join(OUT, "take_%d.wav" % (i + 1))
        LC.dsp.save(p, LC.build(LEN, layers, LUFS, fade=0.2, top=9500))
        meta.append({"take": i + 1, "text": text, "path": p})
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
