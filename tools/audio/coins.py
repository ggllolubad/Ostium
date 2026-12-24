"""Single coins, one hit to a file; the game puts a sum together from them as it is paid (Cole, 2026-12-23: "coin A", and "vary the length based
on size of purchase").

  shop.gold     fourteen gold coins of different sizes, each landing once on wood and coming to rest
  shop.ostia    the same for the order's wafers, in fired clay

How many are heard and when is UiFeel.pieces() and UiFeel.rhythm() (scripts/ui_feel.gd): one or two for 10 gold, ten or more for 160, the first ones
quick, the last ones slower. The coins that are SEEN to leave the purse follow the same beat.

What a coin is, measured from the recording: a clean pair of partials at 1 : 1.7 (8.3 and 14 kHz there), as a free disc has it (1 : 1.73 : 2.33),
each split a hair so that it shimmers, over a contact of a few ms. So: the CONTACT is cut from the real recording (grains/coins2_*.wav,
Varazuvi - California Foley, from finished game sounds) and turned to the coin's size; the RING is that disc's. Hammered gold and silver, 3 to 6 kHz.
Usage: python3 tools/audio/coins.py      writes assets/audio/shop/..., registers the events, prints what measure.py finds
"""
import json
import os
import sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import config, dsp, measure   # noqa: E402
from saints import bp, lp, hp, env, place, SR   # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
CUTS = [("coins2_a", .000, .122), ("coins2_a", .128, .244), ("coins2_a", .246, .395), ("coins2_b", .000, .086), ("coins2_b", .137, .26)]
COIN = [(1.0, .80, .9), (1.73, .62, .8), (2.33, .40, .60), (3.05, .15, .40)]        # ratio, strength, length of ring
CLAY = [(1.0, 1.0, 1.0), (1.59, .55, .7), (2.14, .42, .5), (2.80, .22, .35)]
_g = {}


def contact(rng, size, ms=16.0):
    """the first instant of a real coin on a table, played slower for a larger one"""
    n, a, b = CUTS[rng.integers(len(CUTS))]
    if n not in _g:
        _g[n] = dsp.load(os.path.join(HERE, "grains", n + ".wav")).mean(0)
    x = _g[n][int(a * SR):int(b * SR)]
    k = size * rng.uniform(.93, 1.07)
    x = np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
    t = np.arange(len(x)) / SR
    x = hp(x, 650) * np.exp(-t / (ms / 1000.0)) * np.clip(t / .0003, 0, 1)
    return x / (np.abs(x).max() + 1e-9)


def ring(rng, f0, tau, modes):
    n = int(min(.62, tau * 7) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for r, g, d in modes:
        if f0 * r > 15500:
            continue
        s = rng.uniform(.0012, .0050)                       # the split: a slow shimmer in the ring
        for q, w in ((-1, 1.0), (1, rng.uniform(.35, .8))):
            x += np.sin(2 * np.pi * f0 * r * rng.uniform(.997, 1.003) * (1 + q * s) * t + rng.uniform(0, 6.28)) * np.exp(-t / (tau * d)) * g * w * rng.uniform(.8, 1.2)
    return x * np.clip(t / .0004, 0, 1) / 2.4


def wood(rng, k):
    n = int(.09 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * rng.uniform(.93, 1.07) * t + rng.uniform(0, 6)) * np.exp(-t / d) * g for f, g, d in [(255, .8, .018), (430, .7, .013), (760, .45, .009)])
    return (x + bp(rng.standard_normal(n), 350, 1800) * env(n, .0005, .006)) * np.clip(t / .0007, 0, 1) * k


def coin(rng, f0, tau, clay=False):
    """struck once, then the small hops it comes to rest in, each shorter and damped by the table"""
    out = np.zeros(int(.85 * SR)); at, force, gap = 0., 1., rng.uniform(.030, .058)
    for b in range(rng.integers(1, 4)):
        place(out, ring(rng, f0 * rng.uniform(.998, 1.002), tau * (.55 if b else 1.0), CLAY if clay else COIN) * force, at)
        place(out, contact(rng, .62 * f0 / 2600., 9.) * force * .55 if clay else contact(rng, .74 * f0 / 4200., 26.) * force * 1.15, at)
        if b == 0:
            place(out, wood(rng, .17), at)
        at += gap; gap *= rng.uniform(.5, .72); force *= rng.uniform(.22, .40)
    return out


def stereo(parts, dur):
    L, R = np.zeros(int(dur * SR)), np.zeros(int(dur * SR))
    for x, at, pan in parts:
        place(L, x * (1 - pan), at); place(R, x * (1 + pan), at + abs(pan) * .0004)
    y = np.stack([hp(L, 140), hp(R, 140)]); y /= np.abs(y).max() + 1e-9
    return np.tanh(y * 1.15) / np.tanh(1.15)


TAKES = 14


def main():
    ev = json.load(open(config.EVENTS_JSON, encoding="utf-8")); src = os.path.join(config.GAME_AUDIO_DIR, "sources.json"); log = json.load(open(src, encoding="utf-8"))
    for k in [k for k in ev["events"] if k.startswith(("shop.buy", "shop.sell", "shop.ostia", "shop.gold"))]:
        ev["events"].pop(k); log.pop(k, None)
    for clay, name, say, loud in ((False, "gold", "a gold coin landing on wood", -20.0), (True, "ostia", "an ostia wafer of fired clay landing on wood", -21.0)):
        e = "shop." + name; files = []; rng = np.random.default_rng(41 if clay else 40); lo, hi = (1900, 3400) if clay else (3200, 6000)
        sizes = np.geomspace(lo, hi, TAKES) * rng.uniform(.98, 1.02, TAKES); pans = np.linspace(-.24, .24, TAKES); rng.shuffle(sizes); rng.shuffle(pans)
        for v in range(TAKES):
            tau = rng.uniform(.011, .022) if clay else rng.uniform(.026, .056)
            x = stereo([(coin(rng, sizes[v], tau, clay), 0., pans[v])], .85)
            x = dsp.normalize(dsp.fade(dsp.trim(x, -46, .0008), .0002, .05), loud); rel = "shop/%s/%s_%02d.wav" % (name, name, v + 1); dsp.save(os.path.join(config.GAME_AUDIO_DIR, rel), x); files.append(rel)
            m = measure.metrics(x); b = m["bands_pct"]; print("%-26s %.2fs %5.1f LUFS peak %5.1f centre %5d Hz | under 2.5k %4.1f  2.5-6k %4.1f  over 6k %4.1f" % (rel, m["dur_s"], m["lufs"], m["true_peak_db"], m["centroid_hz"], b["sub"] + b["low"] + b["lowmid"] + b["mid"], b["presence"], b["air"]))
        ev["events"][e] = {"bus": "UI", "desc": say, "tier": 1, "files": files, "vol_db": 0.0, "pitch": [.97, 1.03], "vol_jitter_db": .8, "max_poly": 12, "cooldown": .004, "status": "final"}
        log[e] = {"sources": ["2015/Varazuvi - California Foley/coins2.wav"], "synth": ["tools/audio/coins.py"]}
    json.dump(ev, open(config.EVENTS_JSON, "w", encoding="utf-8"), indent=1, ensure_ascii=False); json.dump(log, open(src, "w", encoding="utf-8"), indent=1, sort_keys=True)


if __name__ == "__main__":
    main()
