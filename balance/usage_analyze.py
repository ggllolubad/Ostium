"""Usage study analysis (2026-12-02). Reads balance/runs_usage/*.jsonl and prints per-calling sit-out rates by bot.

Round row: [layer, tier, vigour_available, vigour_spent, [[key, hand_cards, vigour, kit_uses, hand_size, best_first_pick], ...]]
"""
import glob
import json
import os
import statistics as st
import sys
from collections import defaultdict

D = sys.argv[1] if len(sys.argv) > 1 else "balance/runs_usage"
BOTS = [("casual", "simple"), ("look", "simple"), ("look", "plan")]
BOT_NAME = {("casual", "simple"): "casual", ("look", "simple"): "tactical", ("look", "plan"): "expert"}
CALLINGS = ["bulwark", "duelist", "elementalist", "alchemist", "oracle", "hexweaver", "vessel"]


def load():
    rows = []
    for f in sorted(glob.glob(os.path.join(D, "*.jsonl"))):
        for line in open(f):
            if line.strip():
                rows.append(json.loads(line))
    return rows


def pct(a, b):
    return 100.0 * a / b if b else float("nan")


def main():
    runs = load()
    print(f"descents: {len(runs)}  rounds: {sum(len(r['rounds']) for r in runs)}")
    # descent outcomes per bot (3-hero only)
    print("\n== Descent win rate (3-hero companies) ==")
    for b in BOTS:
        rs = [r for r in runs if (r["bot"], r["draft"]) == b and len(r["party"]) == 3]
        for door in (1, 7):
            x = [r for r in rs if r["door"] == door]
            w = sum(r["outcome"] == "victory" for r in x)
            print(f"  {BOT_NAME[b]:9s} door {door}: {w}/{len(x)} = {pct(w, len(x)):.0f}%")

    # per-calling sit-out rate (zero hand cards in a round), vigour share, by bot, 3-hero only
    print("\n== Sit-out rate: % of rounds a hero plays 0 hand cards (3-hero companies) ==")
    print(f"  {'calling':13s}" + "".join(f"{BOT_NAME[b]:>11s}" for b in BOTS) + "   casual-expert gap")
    agg = defaultdict(lambda: defaultdict(lambda: [0, 0, 0.0, 0.0]))  # bot -> key -> [rounds, zero, vig, vig_total]
    for r in runs:
        if len(r["party"]) != 3:
            continue
        b = (r["bot"], r["draft"])
        for lay, tier, e0, spent, per in r["rounds"]:
            for key, hc, vig, kit, hs, bv in per:
                a = agg[b][key]
                a[0] += 1
                a[1] += hc == 0
                a[2] += vig
                a[3] += spent
    for k in CALLINGS:
        vals = [pct(agg[b][k][1], agg[b][k][0]) for b in BOTS]
        print(f"  {k:13s}" + "".join(f"{v:10.1f}%" for v in vals) + f"   {vals[0] - vals[2]:+.1f} pts   (n={agg[BOTS[2]][k][0]} expert rounds)")

    print("\n== Share of the company's spent vigour going to each calling (3-hero; fair share = 33%) ==")
    for k in CALLINGS:
        vals = [pct(agg[b][k][2], agg[b][k][3]) for b in BOTS]
        print(f"  {k:13s}" + "".join(f"{v:10.1f}%" for v in vals))

    # early vs late in the descent (layer split at the midpoint guardian, layer 7)
    print("\n== Sit-out rate by descent half, expert bot (layers 1-6 vs 7+) ==")
    half = defaultdict(lambda: [[0, 0], [0, 0]])
    for r in runs:
        if (r["bot"], r["draft"]) != ("look", "plan") or len(r["party"]) != 3:
            continue
        for lay, tier, e0, spent, per in r["rounds"]:
            i = 0 if lay < 7 else 1
            for key, hc, vig, kit, hs, bv in per:
                half[key][i][0] += 1
                half[key][i][1] += hc == 0
    for k in CALLINGS:
        h = half[k]
        print(f"  {k:13s} early {pct(h[0][1], h[0][0]):5.1f}% (n={h[0][0]})   late {pct(h[1][1], h[1][0]):5.1f}% (n={h[1][0]})")

    # dead hands vs out-competed: for expert rounds where a hero sat out, was its best hand play worth little?
    print("\n== Why heroes sit out (expert bot, 3-hero): best hand play value when skipped ==")
    print("   'dead' = best play worth < 25% of the round's top hero's best play; 'outcompeted' = otherwise")
    for b in [("look", "simple"), ("look", "plan")]:
        print(f"  -- {BOT_NAME[b]}")
        dd = defaultdict(lambda: [0, 0, 0, []])  # key -> [skipped, dead, outcompeted, best values all rounds]
        for r in runs:
            if (r["bot"], r["draft"]) != b or len(r["party"]) != 3:
                continue
            for lay, tier, e0, spent, per in r["rounds"]:
                bests = [max(0.0, x[5]) for x in per if x[5] is not None]
                top = max(bests) if bests else 0.0
                for key, hc, vig, kit, hs, bv in per:
                    v = max(0.0, bv) if bv is not None else 0.0
                    dd[key][3].append(v)
                    if hc == 0:
                        dd[key][0] += 1
                        if top <= 0 or v < 0.25 * top:
                            dd[key][1] += 1
                        else:
                            dd[key][2] += 1
        for k in CALLINGS:
            s, dead, oc, vals = dd[k]
            med = st.median(vals) if vals else float("nan")
            cv = (st.pstdev(vals) / st.mean(vals)) if vals and st.mean(vals) > 0 else float("nan")
            print(f"  {k:13s} skipped {s:5d}: dead {pct(dead, s):5.1f}%  outcompeted {pct(oc, s):5.1f}%   "
                  f"best-play median {med:6.2f}  variability (CV) {cv:4.2f}")

    # mental load: how many heroes have a competitive play each round, and how many get used
    print("\n== Per round: heroes with a competitive play (>= 50% of top) and heroes that played a hand card ==")
    for size in (3, 4):
        comp, used, n, ign = 0, 0, 0, 0
        for r in runs:
            if (r["bot"], r["draft"]) != ("look", "plan") or len(r["party"]) != size:
                continue
            for lay, tier, e0, spent, per in r["rounds"]:
                if len(per) != size:
                    continue   # a hero has died; keep full companies only
                bests = [max(0.0, x[5]) if x[5] is not None else 0.0 for x in per]
                top = max(bests)
                n += 1
                comp += sum(1 for v in bests if top > 0 and v >= 0.5 * top)
                u = sum(1 for x in per if x[1] > 0)
                used += u
                ign += u < size
        if n:
            print(f"  {size}-hero expert: rounds {n}, competitive heroes/round {comp / n:.2f}, heroes used/round {used / n:.2f}, "
                  f"rounds with >=1 hero unused {pct(ign, n):.0f}%")

    # 4-hero sit-out per calling
    print("\n== Sit-out rate in 4-hero companies (expert) vs same callings in 3-hero (expert) ==")
    a4 = defaultdict(lambda: [0, 0])
    for r in runs:
        if (r["bot"], r["draft"]) != ("look", "plan") or len(r["party"]) != 4:
            continue
        for lay, tier, e0, spent, per in r["rounds"]:
            for key, hc, vig, kit, hs, bv in per:
                a4[key][0] += 1
                a4[key][1] += hc == 0
    for k in CALLINGS:
        if a4[k][0]:
            e3 = agg[("look", "plan")][k]
            print(f"  {k:13s} 4-hero {pct(a4[k][1], a4[k][0]):5.1f}% (n={a4[k][0]})   3-hero {pct(e3[1], e3[0]):5.1f}%")


if __name__ == "__main__":
    main()
