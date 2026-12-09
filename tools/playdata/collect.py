"""Tally the play data players' games upload (scripts/telemetry.gd): per-card numbers, and where players spend
their time, quit and give up.

The game sends finished records through the relay (tools/playdata/relay/) into the private repo
ggllolubad/ostium-playdata: descents/<yyyy-mm>/... (one per descent) and sessions/<yyyy-mm>/... (one per launch).
This pulls that repo into build/playdata/repo (or reads --dir), writes build/playdata/card_stats.csv and
build/playdata/places.csv, and prints a summary.

Sessions: visits (launches) per day, players, session length, active time by place (idle time after 2 minutes
without input is kept apart), where sessions end, and lessons left early.
Weak spots: descents abandoned or lost and where, the foes in fights that killed heroes or ended descents, places
with long idle time, quits mid-fight or mid-descent, first sessions that never reach a descent.

Cards, for every card, by calling,

  offered / picked / pick%     reward screens (card and legendary choices)
  shop / bought                the merchant
  drawn / played / play%       in fights; play% = played / drawn
  unplayed / retained / sly    left in hand at round end, kept by Retain, played by Sly
  decks / win% / vs calling    descents that ended with it in the deck, their win rate, and that minus the calling's
  upgraded / removed           removed counts every strike (merchant, cull, reward "Strike one instead", camp)
The "(struck instead)" row per calling is how often a reward was traded for striking a card.

Usage (from the repo root):
  python3 tools/playdata/collect.py                    # pull, tally everything
  python3 tools/playdata/collect.py --since 2026-12-08 --build <commit>   # only newer descents / one build
  python3 tools/playdata/collect.py --dir some/folder  # tally local files instead (tests)
  python3 tools/playdata/collect.py --min 20           # list only cards drawn or offered at least 20 times
Bot-blind cards (rank movement, multi-round setup) are why this exists: weigh these numbers over the sims for them.
"""
import argparse
import csv
import glob
import json
import os
import subprocess
import sys
from collections import defaultdict
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REPO = "https://github.com/ggllolubad/ostium-playdata"
OUT = os.path.join(ROOT, "build", "playdata")


def pull(dest):
    if os.path.isdir(os.path.join(dest, ".git")):
        subprocess.run(["git", "-C", dest, "pull", "-q", "--ff-only"], check=True)
    else:
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        subprocess.run(["git", "clone", "-q", "--depth", "1", REPO, dest], check=True)


def load(folder, since=None, build=None, include_dev=False, kind="descent"):
    recs = []
    for f in sorted(glob.glob(os.path.join(folder, "**", "*.json"), recursive=True)):
        try:
            r = json.load(open(f, encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(r, dict) or r.get("kind", "descent") != kind:
            continue
        if kind == "descent" and "end" not in r:
            continue
        if since and r.get("started", 0) < since:
            continue
        if build and not str(r.get("build", "")).startswith(build):
            continue
        if not include_dev and r.get("build") == "dev":
            continue
        recs.append(r)
    return recs


def base(cid):
    return str(cid).rstrip("+")


def tally(recs, cards):
    row = defaultdict(lambda: defaultdict(int))   # (calling, card) -> counters
    calling_runs = defaultdict(lambda: [0, 0])     # calling -> [runs, wins]
    for r in recs:
        won = r["end"].get("outcome") == "victory"
        for o in r.get("offers", []):
            for c in o.get("cards", []):
                k = (o["h"], base(c))
                row[k]["shop" if o["kind"] == "shop" else "offered"] += 1
            if o.get("pick"):
                k = (o["h"], base(o["pick"]))
                row[k]["bought" if o["kind"] == "shop" else "picked"] += 1
        for f in r.get("fights", []):
            for key, n in f.get("cards", {}).items():
                h, _, c = key.partition(":")
                k = (h, base(c))
                for i, name in enumerate(["drawn", "played", "unplayed", "retained", "sly"]):
                    row[k][name] += int(n[i]) if i < len(n) else 0
        for u in r.get("upgrades", []):
            row[(u["h"], base(u["card"]))]["upgraded"] += 1
        for u in r.get("removed", []):
            row[(u["h"], base(u["card"]))]["removed"] += 1
        seen_callings = set()
        for d in r["end"].get("decks", []):
            if d["key"] not in seen_callings:
                seen_callings.add(d["key"])
                calling_runs[d["key"]][0] += 1
                calling_runs[d["key"]][1] += won
            for c in set(base(x) for x in d.get("deck", [])):
                row[(d["key"], c)]["decks"] += 1
                row[(d["key"], c)]["deck_wins"] += won
    out = []
    for (h, c), v in row.items():
        cd = cards.get(c, {})
        runs, wins = calling_runs.get(h, [0, 0])
        cw = wins / runs if runs else 0.0
        pct = lambda a, b: round(100.0 * a / b, 1) if b else ""
        out.append({
            "calling": h, "card": c, "name": "(struck instead)" if c == "!strike" else cd.get("name", c), "rarity": cd.get("rarity", "?"), "cost": cd.get("cost", ""),
            "offered": v["offered"], "picked": v["picked"], "pick%": pct(v["picked"], v["offered"]),
            "shop": v["shop"], "bought": v["bought"],
            "drawn": v["drawn"], "played": v["played"], "play%": pct(v["played"], v["drawn"]),
            "unplayed": v["unplayed"], "retained": v["retained"], "sly": v["sly"],
            "decks": v["decks"], "win%": pct(v["deck_wins"], v["decks"]),
            "vs calling": round(100.0 * (v["deck_wins"] / v["decks"] - cw), 1) if v["decks"] and runs else "",
            "upgraded": v["upgraded"], "removed": v["removed"],
        })
    out.sort(key=lambda x: (x["calling"], x["card"]))
    return out, calling_runs


def sessions_report(sess, recs):
    """Visits, time and places from session records; weak spots from both kinds."""
    from collections import Counter
    from statistics import median
    lines = []
    if sess:
        players = {x.get("player") for x in sess}
        days = Counter(datetime.fromtimestamp(x["started"], timezone.utc).strftime("%Y-%m-%d") for x in sess if x.get("started"))
        lengths = [int(x.get("length", 0)) for x in sess]
        active = [int(x.get("active", 0)) for x in sess]
        lines.append(f"{len(sess)} sessions from {len(players)} players; {sum(1 for x in sess if x.get('first_launch'))} first launches")
        lines.append(f"session length median {median(lengths) / 60:.1f} min (active {median(active) / 60:.1f}), "
                     f"total {sum(lengths) / 3600:.1f} h (active {sum(active) / 3600:.1f} h)")
        lines.append("visits by day: " + ", ".join(f"{d} {n}" for d, n in sorted(days.items())[-14:]))
        lines.append("by OS: " + ", ".join(f"{k} {v}" for k, v in Counter(("web" if x.get("web") else x.get("os", "?")) for x in sess).most_common()))
        places = defaultdict(lambda: [0, 0, 0])   # place -> [active s, idle s, sessions]
        for x in sess:
            for p, (a, i) in x.get("places", {}).items():
                places[p][0] += int(a)
                places[p][1] += int(i)
                places[p][2] += 1
        lines.append(f"\n{'place':28} {'active h':>9} {'idle h':>7} {'idle%':>6} {'sessions':>9}")
        for p, (a, i, n) in sorted(places.items(), key=lambda kv: -kv[1][0]):
            lines.append(f"{p[:28]:28} {a / 3600:9.2f} {i / 3600:7.2f} {100.0 * i / max(1, a + i):6.1f} {n:9}")
        with open(os.path.join(OUT, "places.csv"), "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(["place", "active_s", "idle_s", "sessions"])
            for p, v in sorted(places.items()):
                w.writerow([p, *v])
        ends = Counter((x.get("last") or "?", x.get("quit") or "?") for x in sess)
        lines.append("\nwhere sessions end (place, how):")
        for (p, q), n in ends.most_common(12):
            lines.append(f"  {n:4}  {p}  ({q})")
        mid = sum(1 for x in sess if x.get("in_descent"))
        lines.append(f"sessions that ended with a descent unfinished: {mid}; "
                     f"ended in a fight: {sum(1 for x in sess if str(x.get('last', '')).startswith('fight'))}")
        firsts = [x for x in sess if x.get("first_launch")]
        if firsts:
            no_descent = sum(1 for x in firsts if not any(str(p[1]).startswith(("descent", "fight")) for p in x.get("path", [])))
            lines.append(f"first sessions that never went below: {no_descent} of {len(firsts)}")
        lessons = Counter((e[1], e[2]) for x in sess for e in x.get("events", []) if e[1] in ("lesson_ended", "lesson_done"))
        if lessons:
            lines.append("\nlessons (how they ended, lesson@step):")
            for (k, d), n in lessons.most_common(15):
                lines.append(f"  {n:4}  {k:13} {d}")
    if recs:
        outcomes = Counter(r["end"].get("outcome") for r in recs)
        lines.append("\ndescent outcomes: " + ", ".join(f"{k} {v}" for k, v in outcomes.most_common()))
        lost_at = Counter((r.get("world"), r["end"].get("layer")) for r in recs if r["end"].get("outcome") == "defeat")
        if lost_at:
            lines.append("descents lost (world, layer): " + ", ".join(f"{w} L{l} x{n}" for (w, l), n in lost_at.most_common(10)))
        aband = Counter(r.get("world") for r in recs if r["end"].get("outcome") == "abandoned")
        if aband:
            lines.append("descents abandoned by world: " + ", ".join(f"{w} {n}" for w, n in aband.most_common()))
        deadly = Counter()
        fights = Counter()
        for r in recs:
            for f in r.get("fights", []):
                key = " + ".join(sorted(f.get("foes", [])))
                fights[key] += 1
                if not f.get("won") or f.get("fell"):
                    deadly[key] += 1
        if deadly:
            lines.append("\nfights that killed a hero or ended the descent (foes: times / fought):")
            for k, n in deadly.most_common(12):
                lines.append(f"  {n:3} / {fights[k]:3}  {k}")
    return lines


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", help="read these files instead of pulling the play-data repo")
    ap.add_argument("--since", help="only descents started on or after this date (YYYY-MM-DD)")
    ap.add_argument("--build", help="only this build (commit prefix)")
    ap.add_argument("--dev", action="store_true", help="include records from unstamped (local) builds")
    ap.add_argument("--min", type=int, default=0, help="print only cards drawn or offered at least this often")
    a = ap.parse_args()
    folder = a.dir
    if not folder:
        folder = os.path.join(OUT, "repo")
        pull(folder)
    since = int(datetime.strptime(a.since, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp()) if a.since else None
    recs = load(folder, since, a.build, a.dev)
    sess = load(folder, since, a.build, a.dev, kind="session")
    cards = json.load(open(os.path.join(ROOT, "data", "cards.json"), encoding="utf-8"))
    rows, callings = tally(recs, cards)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, "card_stats.csv")
    with open(path, "w", newline="", encoding="utf-8") as f:
        if rows:
            w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
            w.writeheader()
            w.writerows(rows)
    players = len({r.get("player") for r in recs})
    wins = sum(r["end"].get("outcome") == "victory" for r in recs)
    print(f"{len(recs)} descents from {players} players, {wins} won; {sum(len(r.get('fights', [])) for r in recs)} fights")
    for h, (n, w) in sorted(callings.items()):
        print(f"  {h:13} in {n:4} descents, won {100.0 * w / n:5.1f}%")
    shown = [r for r in rows if max(r["drawn"], r["offered"] + r["shop"]) >= a.min]
    print(f"\n{'calling':12} {'card':26} {'pick%':>6} {'play%':>6} {'win%':>6} {'vs':>6}  offered drawn decks")
    for r in shown:
        print(f"{r['calling']:12} {r['name'][:26]:26} {str(r['pick%']):>6} {str(r['play%']):>6} {str(r['win%']):>6} "
              f"{str(r['vs calling']):>6}  {r['offered']:7} {r['drawn']:5} {r['decks']:5}")
    print()
    for line in sessions_report(sess, recs):
        print(line)
    print(f"\nwrote {os.path.relpath(path, ROOT)}")


if __name__ == "__main__":
    sys.exit(main())
