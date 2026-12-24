"""Money changing hands, in three sets for Cole to choose from by ear (2026-12-23). The first sound was one recorded coin three times over, the
same at every purchase; the second was modelled too low and too dull and no longer sounded like coins.

  A  a handful       two to five coins landing on wood at uneven times, every one its own size
  B  one ting        a single struck coin, another note each time, now and then a tiny second touch
  C  ting and settle one ting, then the rest of the purse settling, low and quiet
  shop.gold_a.few / .some / .many, shop.gold_b, shop.gold_c      gold
  shop.ostia_a.few / .some / .many, shop.ostia_b, shop.ostia_c   the order's wafers: the same three in fired clay

What a coin is, measured from the recording: a clean pair of partials at 1 : 1.7 (8.3 and 14 kHz there), as a free disc has it (1 : 1.73 : 2.33),
each split a hair so that it shimmers, ringing 60 to 200 ms, over a contact of a few ms. So: the CONTACT is cut from the real recording
(grains/coins2_*.wav, Varazuvi - California Foley, from finished game sounds) and turned to the coin's size; the RING is that disc's, longer
than the old cut let it be. Hammered gold and silver, 3 to 5.5 kHz: a size larger than the modern coin that was recorded.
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
DISC = [(1.0, 1.0, 1.0), (1.73, .62, .72), (2.33, .40, .50), (3.05, .12, .30)]        # ratio, strength, length of ring
PILE = [(1.0, .80, .9), (1.73, .62, .8), (2.33, .40, .60), (3.05, .15, .40)]        # a coin falling flat on others: its upper partials speak
CLAY = [(1.0, 1.0, 1.0), (1.59, .55, .7), (2.14, .42, .5), (2.80, .22, .35)]
NOTES = [3136, 3520, 3951, 4186, 4699, 5274, 3729, 4435]                              # G7 A7 B7 C8 D8 E8 and two between
CLAY_NOTES = [1976, 2217, 2489, 2637, 2960, 3322, 2349, 2794]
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


def ring(rng, f0, tau, modes=DISC, n=None):
    n = n or int(min(.62, tau * 7) * SR); t = np.arange(n) / SR; x = np.zeros(n)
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


def coin(rng, f0, tau, hard=1.0, clay=False, touch=None, modes=None):
    """struck once, then the small hops it comes to rest in, each shorter and damped by the table"""
    out = np.zeros(int(.85 * SR)); at, force, gap = 0., 1., rng.uniform(.030, .058)
    hops = rng.integers(1, 4) if touch is None else (2 if touch else 1)
    for b in range(hops):
        damp = 1.0 if b == 0 else .55
        r = ring(rng, f0 * rng.uniform(.998, 1.002), tau * damp, CLAY if clay else (modes or DISC)); place(out, r * force * hard, at)
        c = contact(rng, (.62 if clay else .74) * f0 / (2600. if clay else 4200.), 9. if clay else (13. if modes is None else 26.))
        place(out, c * force * (.55 if clay else (.42 if modes is None else 1.15)), at)
        place(out, wood(rng, .10 if touch is not None else .17), at) if b == 0 else None
        at += gap if touch is None else rng.uniform(.075, .12); gap *= rng.uniform(.5, .72); force *= rng.uniform(.22, .40) if touch is None else rng.uniform(.16, .26)
    return out


def rattle(rng, n, clay=False):
    """what is left in the purse shifting down: many small coins, damped by each other and by the leather"""
    out = np.zeros(int(.75 * SR)); at = 0.
    for i in range(n):
        f = rng.uniform(2300, 3900) * (.72 if clay else 1.0); k = (.9 ** i) * rng.uniform(.45, 1.0)
        place(out, contact(rng, .62, 12.) * .8 * k, at)
        place(out, ring(rng, f, rng.uniform(.007, .016), CLAY if clay else DISC, int(.07 * SR)) * .7 * k, at)
        at += rng.uniform(.018, .062)
    m = int(.3 * SR); place(out, bp(rng.standard_normal(m), 260, 1300) * np.sin(np.pi * np.arange(m) / m) ** 1.5 * .10, 0)
    return lp(out, 4300, 2)


def stereo(parts, dur):
    L, R = np.zeros(int(dur * SR)), np.zeros(int(dur * SR))
    for x, at, pan in parts:
        place(L, x * (1 - pan), at); place(R, x * (1 + pan), at + abs(pan) * .0004)
    y = np.stack([hp(L, 140), hp(R, 140)]); y /= np.abs(y).max() + 1e-9
    return np.tanh(y * 1.15) / np.tanh(1.15)


def handful(rng, n, clay=False):
    """no two of the same size, the first the surest, the gaps never even"""
    lo, hi = (1900, 3400) if clay else (3200, 6000)
    f = np.geomspace(lo, hi, n) * rng.uniform(.93, 1.07, n); rng.shuffle(f)
    g = rng.uniform(.045, .150, n) if n < 4 else rng.uniform(.030, .120, n); at = np.concatenate([[0], np.cumsum(g)[:-1]])
    tau = (lambda: rng.uniform(.010, .022)) if clay else (lambda: rng.uniform(.022, .056))
    return stereo([(coin(rng, f[i], tau(), 1.0, clay, None, PILE) * (1.0 if i == 0 else rng.uniform(.5, .95)), at[i], rng.uniform(-.28, .28)) for i in range(n)], at[-1] + .8)


def ting(rng, v, clay=False):
    f = (CLAY_NOTES if clay else NOTES)[v]
    return stereo([(coin(rng, f, rng.uniform(.030, .040) if clay else rng.uniform(.066, .092), 1.1, clay, touch=v % 4 == 2), 0., 0.)], .85)


def settle(rng, v, clay=False):
    f = (CLAY_NOTES if clay else NOTES)[(v * 3 + 1) % 8]
    a = coin(rng, f, rng.uniform(.026, .034) if clay else rng.uniform(.052, .072), 1.1, clay, touch=False)
    return stereo([(a, 0., -.08), (rattle(rng, int(rng.integers(5, 10)), clay) * .34, rng.uniform(.085, .125), .14)], .95)


def main():
    ev = json.load(open(config.EVENTS_JSON, encoding="utf-8")); src = os.path.join(config.GAME_AUDIO_DIR, "sources.json"); log = json.load(open(src, encoding="utf-8"))
    for k in [k for k in ev["events"] if k.startswith(("shop.buy.", "shop.ostia.", "shop.gold_", "shop.ostia_"))]:
        ev["events"].pop(k); log.pop(k, None)
    def put(e, takes, loud, say):
        files = []
        for v, x in enumerate(takes):
            x = dsp.normalize(dsp.fade(dsp.trim(x, -50), .0003, .06), loud); rel = "%s/%s_%02d.wav" % (e.replace(".", "/"), e.split(".")[-1], v + 1); dsp.save(os.path.join(config.GAME_AUDIO_DIR, rel), x); files.append(rel)
            m = measure.metrics(x); b = m["bands_pct"]; print("%-32s %.2fs %5.1f LUFS peak %5.1f centre %5d Hz | under 2.5k %4.1f  2.5-6k %4.1f  over 6k %4.1f" % (rel, m["dur_s"], m["lufs"], m["true_peak_db"], m["centroid_hz"], b["sub"] + b["low"] + b["lowmid"] + b["mid"], b["presence"], b["air"]))
        ev["events"][e] = {"bus": "UI", "desc": say, "tier": 1, "files": files, "vol_db": 0.0, "pitch": [.97, 1.03], "vol_jitter_db": 1.0, "max_poly": 3, "cooldown": .05, "status": "final"}
        log[e] = {"sources": ["2015/Varazuvi - California Foley/coins2.wav"], "synth": ["tools/audio/coins.py"]}
    for clay, name, what, lu in ((False, "gold", "gold", -20.0), (True, "ostia", "ostia, fired clay", -21.0)):
        s = 40000 if clay else 0
        for t, (size, counts) in enumerate((("few", [2] * 6), ("some", [3] * 6), ("many", [4, 5, 4, 5, 5, 4]))):
            put("shop.%s_a.%s" % (name, size), [handful(np.random.default_rng(s + 100 * t + v), counts[v], clay) for v in range(6)], lu + .4 * t - .4, "%s, a handful (%s)" % (what, size))
        put("shop.%s_b" % name, [ting(np.random.default_rng(s + 500 + v), v, clay) for v in range(8)], lu - 1.0, "%s, one ting" % what)
        put("shop.%s_c" % name, [settle(np.random.default_rng(s + 600 + v), v, clay) for v in range(8)], lu - .6, "%s, a ting and the purse settling" % what)
    for e, a in (("shop.buy", "shop.gold_a.some"), ("shop.sell", "shop.ostia_a.some")):    # the plain names: the set in the game now
        ev["events"][e].update({q: ev["events"][a][q] for q in ("files", "pitch", "vol_jitter_db", "max_poly")}); log[e] = dict(log[a])
    json.dump(ev, open(config.EVENTS_JSON, "w", encoding="utf-8"), indent=1, ensure_ascii=False); json.dump(log, open(src, "w", encoding="utf-8"), indent=1, sort_keys=True)


if __name__ == "__main__":
    main()
