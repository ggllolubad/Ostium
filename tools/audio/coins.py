"""Money changing hands (Cole, 2026-12-23: one bright take of shop.buy, heard at every purchase, was irritating). Modelled, no library sources.

  shop.buy.few / .some / .many      gold: one or two, three or four, or a small pour of coins, six takes of each
  shop.ostia.few / .some / .many    the order's lead wafers, the same: drier and lighter, a clack and no ring
  shop.sell                         wafers into the pewter dish, six takes

A struck coin is a small thick disc of soft metal: the plate's first modes, each split in two
because no hammered coin is round (one clean mode beeps), quickly damped, the upper ones weak. Under it
lies the counter: a few low wood modes and a knock. It comes to rest in two or three shrinking bounces. Before the first one the purse gives: a
short breath of leather. No two coins of a take share size, force or gap, and no two takes share a rhythm.
Round on purpose: nothing rings above about 6 kHz, and most of the energy lies between 300 Hz and 4 kHz.
Usage: python3 tools/audio/coins.py      writes assets/audio/shop/..., registers the events, prints what measure.py finds
"""
import json
import os
import sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import config, dsp, measure   # noqa: E402
from saints import bp, lp, hp, env, place, SR   # noqa: E402

PLATE = [(1.0, .62, 1.0), (1.42, .40, .8), (1.73, .46, .75), (2.33, .34, .55), (2.96, .16, .4), (3.91, .06, .3)]   # ratio, strength, length of ring
TAKES = 6


def knock(rng, force, light=1.0):
    """the counter under it: old oak, struck through a coin"""
    n = int(0.16 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for f, g, d in [(236, .9, .030), (415, .8, .024), (690, .5, .016), (1120, .28, .010)]:
        f *= rng.uniform(.93, 1.07) * light
        out += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / d) * g
    out += bp(rng.standard_normal(n), 300, 1500) * env(n, .0006, .011) * 1.5
    return out * np.clip(t / .0009, 0, 1) * force


def coin(rng, lead=False, dish=False):
    """one coin set down: strike, then the shrinking bounces it settles in"""
    n = int(0.30 * SR); out = np.zeros(n); t = np.arange(n) / SR
    f0 = rng.uniform(1500, 2150) if lead else rng.uniform(2050, 3050)
    ring = rng.uniform(.006, .011) if lead else rng.uniform(.016, .030)
    at, force, gap = 0.0, 1.0, rng.uniform(.024, .040)
    for b in range(rng.integers(2, 4) if lead else rng.integers(2, 5)):
        body = np.zeros(n)
        for r, g, d in PLATE:
            for q in (-1, 1):
                body += np.sin(2 * np.pi * f0 * r * (1 + q * rng.uniform(.006, .028)) * t + rng.uniform(0, 6)) * np.exp(-t / (ring * d * rng.uniform(.8, 1.2))) * g * rng.uniform(.4, .75)
        body *= np.clip(t / .0007, 0, 1)
        tick = bp(rng.standard_normal(n), 1200, 4800) * env(n, .0005, .005) * (2.0 if lead else 2.4)
        hit = body * (.62 if lead else .85) + tick
        if dish:   # pewter under it: a low, dull bowl
            for f, g, d in [(612, .30, .030), (655, .24, .026), (1043, .24, .022), (1118, .2, .02), (1710, .14, .014)]:
                hit += np.sin(2 * np.pi * f * rng.uniform(.97, 1.03) * t + rng.uniform(0, 6)) * np.exp(-t / d) * g * .5
        k = knock(rng, .12 if dish else (.20 if lead else .24), 1.25 if lead else 1.0)
        hit[:len(k)] += k
        place(out, hit * force, at)
        at += gap; gap *= rng.uniform(.58, .74); force *= rng.uniform(.26, .42)
    return lp(out, 5600 if lead else 6800, 3)


def purse(rng, dur, k=1.0):
    """leather giving as a hand goes in and out: slow, low, in small creases"""
    n = int(dur * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 240, 1500) * 1.2 + bp(rng.standard_normal(n), 1500, 3200) * .25
    g = np.zeros(n)
    for c in rng.uniform(.012, dur * .8, 7):
        g += np.exp(-((t - c) / rng.uniform(.005, .014)) ** 2) * rng.uniform(.3, 1)
    return x * (.25 + g) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** .8 * k


def take(rng, coins, lead=False, dish=False):
    lead_in = rng.uniform(.040, .058)
    gaps = rng.uniform(.040, .098, coins) * (1.0 if coins < 5 else np.linspace(1.05, .62, coins))
    at = lead_in + np.concatenate([[0], np.cumsum(gaps)[:-1]])
    n = int((at[-1] + .32) * SR); L, R = np.zeros(n), np.zeros(n)
    p = purse(rng, lead_in + .09, .16 if lead else .24)
    place(L, p, 0); place(R, np.roll(p, 9), 0)
    for i, a in enumerate(at):
        c = coin(rng, lead, dish) * rng.uniform(.62, 1.0) * (1.0 if i == 0 else rng.uniform(.6, .92)) * (.9 ** max(0, i - 3))
        pan = rng.uniform(-.22, .22)
        place(L, c * (1 - pan), a); place(R, c * (1 + pan), a + rng.uniform(0, .00025))
    x = np.stack([L, R]); x = np.stack([hp(c, 110) for c in x])
    # the hand of the engineer: the hardest strikes rounded off, nothing squared
    x /= np.abs(x).max() + 1e-9
    return np.tanh(x * 1.5) / np.tanh(1.5)


SETS = {   # event: (coins in each of the six takes, lead, dish, loudness)
    "shop.buy.few": ([1, 2, 2, 1, 2, 2], False, False, -23.0), "shop.buy.some": ([3, 4, 3, 4, 3, 4], False, False, -22.0),
    "shop.buy.many": ([7, 6, 8, 7, 9, 6], False, False, -21.5),
    "shop.ostia.few": ([1, 2, 2, 1, 2, 2], True, False, -24.0), "shop.ostia.some": ([3, 4, 3, 4, 3, 4], True, False, -23.0),
    "shop.ostia.many": ([7, 6, 8, 7, 9, 6], True, False, -22.5),
    "shop.sell": ([2, 3, 3, 2, 4, 3], True, True, -22.5)}
SAY = {"shop.buy": "gold counted out of a leather purse onto wood", "shop.ostia": "lead wafers laid on wood", "shop.sell": "wafers into the pewter dish"}


def main():
    ev = json.load(open(config.EVENTS_JSON, encoding="utf-8")); log = json.load(open(os.path.join(config.GAME_AUDIO_DIR, "sources.json"), encoding="utf-8"))
    for k, (e, (counts, lead, dish, loud)) in enumerate(SETS.items()):
        files = []
        for v in range(TAKES):
            x = dsp.normalize(dsp.fade(dsp.trim(take(np.random.default_rng(9000 + k * 100 + v), counts[v], lead, dish), -52), .001, .05), loud)
            rel = "%s/%s_%02d.wav" % (e.replace(".", "/"), e.split(".")[-1], v + 1); dsp.save(os.path.join(config.GAME_AUDIO_DIR, rel), x); files.append(rel)
            m = measure.metrics(x); print("%-28s %.2fs %5.1f LUFS peak %5.1f centre %5d Hz 85%% under %5d Hz air %4.1f%%" % (rel, m["dur_s"], m["lufs"], m["true_peak_db"], m["centroid_hz"], m["rolloff85_hz"], m["bands_pct"]["air"]))
        o = ev["events"].setdefault(e, {}); o.update({"bus": "UI", "desc": next(d for p, d in SAY.items() if e.startswith(p)) + " (%s)" % e.split(".")[-1], "tier": 1, "files": files, "vol_db": 0.0,
            "pitch": [.955, 1.045], "vol_jitter_db": 1.2, "max_poly": 2, "cooldown": .05, "status": "final"}); o.pop("recipe_hash", None); o.pop("fallback", None); log[e] = {"sources": [], "synth": ["tools/audio/coins.py"]}
    # anything still asking for the plain name gets the middle handful
    o = ev["events"]["shop.buy"]; o["files"] = list(ev["events"]["shop.buy.some"]["files"]); o.update({"pitch": [.955, 1.045], "vol_jitter_db": 1.2, "max_poly": 2}); o.pop("recipe_hash", None); log["shop.buy"] = {"sources": [], "synth": ["tools/audio/coins.py"]}
    json.dump(ev, open(config.EVENTS_JSON, "w", encoding="utf-8"), indent=1, ensure_ascii=False); json.dump(log, open(os.path.join(config.GAME_AUDIO_DIR, "sources.json"), "w", encoding="utf-8"), indent=1, sort_keys=True)


if __name__ == "__main__":
    main()
