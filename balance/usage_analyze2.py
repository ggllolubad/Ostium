"""Usage study rounds 2-3 (2026-12-02): compares run sets (draw 4, draw 3, corrected evaluator).

Round row: [layer, tier, vigour, spent, [[key, hand_cards, vigour, kit_uses, hand_size, best_first_pick, targeted], ...]]
Usage: python3 usage_analyze2.py label=glob [label=glob ...]
"""
import glob
import json
import sys
from collections import Counter, defaultdict

CALLINGS = ["bulwark", "duelist", "elementalist", "alchemist", "oracle", "hexweaver", "vessel"]
CARDS = json.load(open("data/cards.json"))


def load(pattern):
    out = []
    for f in sorted(glob.glob(pattern)):
        for line in open(f):
            if line.strip():
                out.append(json.loads(line))
    return out


def pct(a, b):
    return 100.0 * a / b if b else float("nan")


def summary(runs):
    res = {"win": {}, "sit": {}, "vig": {}, "unused": None, "used": None, "bw": None, "cards": None}
    for door in (1, 7):
        x = [r for r in runs if r["door"] == door]
        res["win"][door] = (sum(r["outcome"] == "victory" for r in x), len(x))
    agg = defaultdict(lambda: [0, 0, 0, 0])
    unused = used = n = 0
    bw = [[0, 0], [0, 0]]   # bulwark [not targeted, targeted] -> [rounds, sat out]
    for r in runs:
        for lay, tier, e0, spent, per in r["rounds"]:
            for row in per:
                key, hc, vig = row[0], row[1], row[2]
                a = agg[key]
                a[0] += 1
                a[1] += hc == 0
                a[2] += vig
                a[3] += spent
                if key == "bulwark" and len(row) > 6:
                    t = row[6]
                    bw[t][0] += 1
                    bw[t][1] += hc == 0
            if len(per) == 3:
                n += 1
                u = sum(1 for x in per if x[1] > 0)
                used += u
                unused += u < 3
    for k in CALLINGS:
        res["sit"][k] = pct(agg[k][1], agg[k][0])
        res["vig"][k] = pct(agg[k][2], agg[k][3])
    res["unused"] = pct(unused, n)
    res["used"] = used / n if n else float("nan")
    res["bw"] = bw
    seen, played = Counter(), Counter()
    for r in runs:
        for c, v in r.get("seen", {}).items():
            seen[c.rstrip("+")] += v
        for c, v in r.get("played", {}).items():
            played[c.rstrip("+")] += v
    res["cards"] = (seen, played)
    return res


def main():
    sets = []
    for a in sys.argv[1:]:
        lab, pat = a.split("=", 1)
        sets.append((lab, summary(load(pat))))
    labs = [l for l, _ in sets]
    print("== Win rate ==")
    for door in (1, 7):
        print(f"  door {door}: " + "   ".join(f"{l} {s['win'][door][0]}/{s['win'][door][1]} ({pct(*s['win'][door]):.0f}%)" for l, s in sets))
    print("\n== Sit-out % (vigour share %) ==")
    print("  " + " " * 13 + "".join(f"{l:>20s}" for l in labs))
    for k in CALLINGS:
        print(f"  {k:13s}" + "".join(f"{s['sit'][k]:11.1f}% ({s['vig'][k]:4.1f}%)" for _, s in sets))
    print("\n== Full 3-hero rounds: heroes used per round, rounds with a hero unused ==")
    for l, s in sets:
        print(f"  {l:10s} used/round {s['used']:.2f}   rounds with >=1 unused {s['unused']:.0f}%")
    print("\n== Bulwark sit-out: rounds he is not targeted vs targeted ==")
    for l, s in sets:
        b = s["bw"]
        print(f"  {l:10s} not targeted {pct(b[0][1], b[0][0]):5.1f}% (n={b[0][0]})   targeted {pct(b[1][1], b[1][0]):5.1f}% (n={b[1][0]})")
    print("\n== Play rate (plays per time in hand) of starting-deck cards, first set ==")
    seen, played = sets[0][1]["cards"]
    H = json.load(open("data/heroes.json"))
    for k in CALLINGS:
        ids = sorted(set(H[k]["deck"]))
        rows = []
        for c in ids:
            if seen[c]:
                rows.append(f"{CARDS[c]['name']} {pct(played[c], seen[c]):.0f}%")
        print(f"  {k:13s} " + ", ".join(rows))


if __name__ == "__main__":
    main()
