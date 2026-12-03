"""Resistance balance pass (Cole, 2026-12-02): every damage type (physical and each of the six courses) should be
resisted by about as many creatures as the others, and be a weakness about as often, so each has its moments to shine
and its places where it struggles.

Before this pass (285 creatures): resisted physical 45, fire 77, frost 86, lightning 65, water 83, toxin 80, void 41;
weak physical 25, fire 86, frost 56, lightning 28, water 38, toxin 9, void 27.

How it evens them, keeping each world's identity (a world's creatures resist the two courses of its pair):
- Rulers are left alone: their resistances and weaknesses are their obstacles and answers (ruler_pass.py).
- Over-resisted courses: common foes that resist both of their world's courses drop one of them (they still resist the
  other), spread across the worlds that share the course.
- Under-resisted: void-world creatures that do not resist void gain it; constructs, armoured, spectral and swarming
  creatures gain physical resistance; lightning-world creatures that lack it gain lightning.
- Weaknesses: fire (and some frost) weaknesses move to toxin, physical, lightning and void, chosen by what the creature
  is (living flesh to toxin, brittle or small to physical, metal and wet to lightning, holy or bright to void).
A creature never resists and is weak to the same type. The pass is computed once and its result saved to
resist_changes.json, which it then applies; rerunning applies the same saved changes (idempotent).

  python3 tools/content/resist_pass.py           apply (computing resist_changes.json the first time)
  python3 tools/content/resist_pass.py --plan    recompute the plan from the current data and print it, no writes"""
import json, os, sys, collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
EP = os.path.join(ROOT, "data", "enemies.json")
PLAN = os.path.join(os.path.dirname(__file__), "resist_changes.json")
TYPES = ["physical", "fire", "frost", "lightning", "water", "toxin", "void"]
E = json.load(open(EP))
W = json.load(open(os.path.join(ROOT, "data", "worlds.json")))

KW_PHYS_RES = ["crab", "tortoise", "colossus", "halberdier", "warden", "sentry", "beetles", "automaton", "bronze", "iron", "golem", "sentinel", "talos", "shade", "wraith", "ghost", "spirit", "swarm",
               "armour", "armor", "knight", "plated", "shell", "mail", "statue", "stone", "mason", "beetle", "termite", "wisp",
               "ember", "flame", "smoke", "mist", "spectre", "specter", "shroud", "candle", "glass", "clockwork", "engine"]
KW_TOXIN = ["wolf", "hound", "rat", "worm", "eel", "hawk", "bird", "leech", "crab", "boar", "bear", "dog", "toad", "fish",
            "beast", "maiden", "thrall", "slave", "miner", "deckhand", "sailor", "monk", "nun", "brother", "sister", "pilgrim",
            "leper", "digger", "bather", "attendant", "hunter", "fool", "catcher", "gunner", "crew", "bosun", "lion", "ox",
            "horse", "drone", "moth", "wasp", "larva", "spider"]
KW_PHYS_WEAK = ["imp", "glass", "ice", "puppet", "bone", "skeleton", "moth", "putto", "doll", "shard", "porcelain", "husk",
                "corpse", "body", "dead", "draugr", "wight", "mould", "mold", "spore", "fungus", "bloom", "flower"]
KW_LIGHT_WEAK = ["knight", "automaton", "bronze", "iron", "armour", "armor", "crab", "eel", "selkie", "siren", "kraken",
                 "diver", "shell", "plate", "anvil", "smith", "chain", "bell", "nail", "hook", "wet", "sea", "tide", "brine"]
KW_VOID_WEAK = ["saint", "angel", "seraph", "priest", "star", "choir", "candle", "nun", "abbess", "deacon", "chaplain",
                "herald", "putto", "light", "halo", "aurora", "lantern", "censer", "inquisitor", "confessor", "recanter"]


# a creature named for a course keeps resisting it (the Drowned Choirboy stays wet, the Ice Eel cold)
THEME = {"fire": ["fire", "flame", "ember", "burn", "ash", "cinder", "pyre", "magma", "lava", "molten", "salamander", "smoke", "brimstone", "kiln", "furnace", "char"],
         "frost": ["frost", "ice", "rime", "snow", "winter", "frozen", "cold", "glacier", "hoar"],
         "water": ["water", "sea", "tide", "brine", "drown", "eel", "fish", "wave", "wet", "bath", "steam", "kettle"],
         "toxin": ["toxin", "plague", "rot", "venom", "poison", "spore", "blight", "sulphur", "gas", "fen", "bog", "mould", "fung"],
         "lightning": ["storm", "thunder", "spark", "shock", "lightning", "arc"],
         "void": ["void", "hollow", "black", "star", "rift", "dark"]}


def named_for(e, t):
    return any(w in e["name"].lower() for w in THEME.get(t, []))


def world_answer(w):
    """The weakness most of a world's rulers share: the world's answer, which its creatures keep."""
    c = collections.Counter((E[k].get("resist") or {}) and next((t for t, v in E[k]["resist"].items() if v == "weak"), None)
                            for k in W[w]["bosses"])
    t, n = c.most_common(1)[0] if c else (None, 0)
    return t if n >= 2 else None


def _has(name, kws):
    import re
    toks = re.findall(r"[a-z]+", name.lower())
    return any(kw in toks or kw + "s" in toks for kw in kws)


def words(e):
    return (e["name"] + " " + e.get("lore", "")).lower()


def counts(E):
    r, w = collections.Counter(), collections.Counter()
    for e in E.values():
        for t, v in (e.get("resist") or {}).items():
            if v in ("resist", "immune"):
                r[t] += 1
            elif v == "weak":
                w[t] += 1
    return r, w


def plan():
    import copy
    D = copy.deepcopy(E)
    res, weak = counts(D)
    tr = round(sum(res[t] for t in TYPES) / len(TYPES))
    tw = round(sum(weak[t] for t in TYPES) / len(TYPES))
    changes = []   # [key, type, old, new, why]

    def setr(k, t, v, why):
        r = D[k].setdefault("resist", {})
        old = r.get(t)
        if v is None:
            r.pop(t, None)
        else:
            r[t] = v
        changes.append([k, t, old, v, why])

    cand = [k for k, e in D.items() if e["tier"] != "boss"]
    cand.sort(key=lambda k: (["foe", "elite"].index(D[k]["tier"]), D[k].get("world", ""), k))

    # 1. over-resisted courses: drop one of two pair resistances from common foes, round-robin over the worlds
    for t in sorted(TYPES, key=lambda t: -res[t]):
        if t == "physical":
            continue
        need = res[t] - tr
        if need <= 0:
            continue
        by_world = collections.defaultdict(list)
        for k in cand:
            e = D[k]
            pair = W.get(e.get("world"), {}).get("pair", [])
            r = e.get("resist") or {}
            if t in pair and r.get(t) == "resist" and all(r.get(p) in ("resist", "immune") for p in pair) and not named_for(e, t):
                by_world[e["world"]].append(k)
        ws = sorted(by_world)
        i = 0
        while need > 0 and any(by_world[w] for w in ws):
            w = ws[i % len(ws)]
            i += 1
            if by_world[w]:
                k = by_world[w].pop(0)
                # skip if dropping this one would leave the creature's other pair course dropped too
                setr(k, t, None, "over-resisted %s: keeps its other course" % t)
                need -= 1
        res, weak = counts(D)

    # 2. under-resisted: void in void worlds, lightning in lightning worlds
    for t in ["void", "lightning"]:
        need = tr - res[t]
        by_world = collections.defaultdict(list)
        for k in cand:
            e = D[k]
            if t in W.get(e.get("world"), {}).get("pair", []) and (e.get("resist") or {}).get(t) is None:
                by_world[e["world"]].append(k)
        ws = sorted(by_world)
        i = 0
        while need > 0 and any(by_world[w] for w in ws):
            w = ws[i % len(ws)]
            i += 1
            if by_world[w]:
                k = by_world[w].pop(0)
                setr(k, t, "resist", "under-resisted %s: its world's course" % t)
                need -= 1
        res, weak = counts(D)

    # 3. physical resistance for constructs, the armoured, spirits and swarms, at most 2 new per world
    need = tr - res["physical"]
    per_world = collections.Counter()
    for k in [c for c in cand if _has(D[c]["name"], KW_PHYS_RES) or "swarm" in D[c].get("flags", [])]:
        if need <= 0:
            break
        e = D[k]
        r = e.get("resist") or {}
        if r.get("physical") is not None or per_world[e["world"]] >= 3:
            continue
        if _has(e["name"], KW_PHYS_RES) or "swarm" in e.get("flags", []):
            setr(k, "physical", "resist", "under-resisted physical: armoured, construct, spectral or swarming")
            per_world[e["world"]] += 1
            need -= 1
    res, weak = counts(D)

    # 4. weaknesses: move fire, then frost, weaknesses to the short types by what the creature is
    def pick_new(e):
        r = e.get("resist") or {}
        txt = words(e)
        prefs = []
        for t, kws in (("toxin", KW_TOXIN), ("physical", KW_PHYS_WEAK), ("lightning", KW_LIGHT_WEAK), ("void", KW_VOID_WEAK)):
            if any(kw in txt for kw in kws):
                prefs.append(t)
        short = sorted([t for t in TYPES if weak[t] < tw], key=lambda t: weak[t])
        for t in prefs + short:
            if t in short and r.get(t) is None:
                return t, ("by what it is" if t in prefs else "the shortest weakness")
        return None, ""

    for t in ["fire", "frost"]:
        over = weak[t] - tw
        for k in cand:
            if over <= 0:
                break
            e = D[k]
            if (e.get("resist") or {}).get(t) != "weak" or world_answer(e.get("world", "")) == t:
                continue   # a world whose rulers share this weakness keeps it on its creatures too
            nt, why = pick_new(e)
            if nt is None:
                continue
            setr(k, t, None, "over-weak %s" % t)
            setr(k, nt, "weak", "under-weak %s, %s" % (nt, why))
            over -= 1
            res, weak = counts(D)
    return D, changes


if "--plan" in sys.argv or not os.path.exists(PLAN):
    D, ch = plan()
    r0, w0 = counts(E)
    r1, w1 = counts(D)
    for t in TYPES:
        print(f"{t:<10} resisted {r0[t]:>3} -> {r1[t]:>3}   weak {w0[t]:>3} -> {w1[t]:>3}")
    print(len(ch), "changes")
    if "--plan" in sys.argv:
        for c in ch:
            print(f"  {E[c[0]]['name']:<26} {c[1]:<9} {str(c[2]):>7} -> {str(c[3]):<7} {c[4]}")
        sys.exit(0)
    json.dump(ch, open(PLAN, "w"), indent=0)

for k, t, old, new, why in json.load(open(PLAN)):
    r = E[k].setdefault("resist", {})
    if new is None:
        r.pop(t, None)
    else:
        r[t] = new
json.dump(E, open(EP, "w"), indent=0)
r1, w1 = counts(E)
print("resist pass applied:", {t: (r1[t], w1[t]) for t in TYPES})
