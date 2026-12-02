"""Card unlocks (playtest 2026-11-30): about a third of each calling's cards start locked and are earned by tasks, in
the manner of Slay the Spire 2 and Risk of Rain. Writes data/card_unlocks.json:  python3 tools/content/card_unlocks.py

Per calling (20 locked): 8 uncommons, 6 rares, 4 path cards (one per path plus one), 2 legendaries; commons never lock.
The most involved cards (most effects and conditions) are the ones locked. Each gets a task tied to what the card does:
  tally     a lifetime count across every descent (Apply 80 Bleed, gain 500 Block as the Bulwark)
  feat      something done once in a single fight or descent (win a fight in its first round)
  progress  how far the order has come (clear a world, hold 300 Ostia, raise a hero to level 6)
The game reads the counts from the save (Unlocks in scripts/unlocks.gd); this file only decides which card needs what."""
import json, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
C = json.load(open(os.path.join(ROOT, "data", "cards.json")))
H = json.load(open(os.path.join(ROOT, "data", "heroes.json")))
W = json.load(open(os.path.join(ROOT, "data", "worlds.json")))
S = json.load(open(os.path.join(ROOT, "data", "story.json")))
CALLINGS = ["bulwark", "duelist", "elementalist", "alchemist", "oracle", "hexweaver", "vessel"]
STATUS = {"fire": "Burn", "frost": "Weaken", "lightning": "Static", "water": "Soak", "toxin": "Toxin", "void": "Erode"}

# lifetime need for an uncommon; rares need twice as much
NEED = {"status_bleed": 60, "status_mark": 25, "status_vulnerable": 25, "status_stun": 10, "status_hex": 60,
        "status_doom": 80, "status_taunt": 15, "status_lockdown": 12, "status_blight": 15, "status": 30,
        "buff_momentum": 40, "buff_riposte": 40, "buff_focus": 40, "buff_thorns": 40, "buff_regen": 30, "buff_might": 15,
        "buff": 30, "apply": 80, "apply_any": 150, "ward": 50, "heal": 150, "block": 500, "dmg": 1500, "cards": 200,
        "conj": 30}


def complexity(c):
    fx = c.get("fx", [])
    return len(fx) + sum(1 for f in fx if "if" in f or "per" in f) + (1 if c.get("kw") else 0) + len(c.get("text", "")) / 80.0


def mechanic(cls, c):
    """(stat key, need for an uncommon, task text template) for the card's leading mechanic."""
    name = H[cls]["name"]
    fx = c.get("fx", [])
    for f in fx:   # foe statuses first: they read as the card's identity
        if f.get("t") == "status" and f.get("to", "target") not in ("self", "all_allies") and c.get("target") in ("enemy", "all_enemies"):
            k = "status_" + f["s"]
            return k, NEED.get(k, NEED["status"]), "Apply %%d %s to foes" % f["s"].capitalize()
    for f in fx:
        if f.get("t") == "apply" and f.get("e") in STATUS:
            return "apply_" + f["e"], NEED["apply"], "Apply %%d %s (%s) to foes" % (f["e"].capitalize(), STATUS[f["e"]])
    for f in fx:
        if f.get("t") in ("react", "apply_next", "apply_attuned", "apply_missing", "spread", "convert"):
            if f.get("attr") == "volatile" or f.get("t") == "react":
                return "conj", NEED["conj"], "Form %d Conjunctions"
            return "apply_any", NEED["apply_any"], "Apply %d course stacks to foes"
    for f in fx:
        if f.get("t") in ("status", "self_status") and f.get("s"):
            k = "buff_" + f["s"]
            return k, NEED.get(k, NEED["buff"]), "Gain %%d %s across the company" % f["s"].capitalize()
    for f in fx:
        if f.get("t") == "ward":
            return "ward", NEED["ward"], "Give heroes %d Ward"
        if f.get("t") == "heal":
            return "heal", NEED["heal"], "Heal heroes for %d"
    for f in fx:
        if f.get("t") in ("block", "self_block", "block_target", "guard"):
            return "block_" + cls, NEED["block"], "Gain %%d Block with the %s" % name
    for f in fx:
        if f.get("t") in ("dmg", "execute", "self_dmg"):
            return "dmg_" + cls, NEED["dmg"], "Deal %%d damage with the %s" % name
    return "cards_" + cls, NEED["cards"], "Play %%d cards with the %s" % name


FEATS = [  # fight and descent feats; the game checks these after each fight and at the end of a descent
    ("one_round", "Win a fight in its first round"),
    ("flawless", "Win a fight without any hero losing health"),
    ("deaths_door", "Win a fight with a hero on Death's Door"),
    ("last_stand", "Win a fight with only one hero standing"),
    ("conj5", "Form 5 Conjunctions in a single fight"),
    ("elite_quick", "Win an elite fight within 3 rounds"),
    ("no_camp", "Win a descent without making camp"),
    ("full_company", "Win a descent without losing a hero"),
]


HINTS = {
    "one_round": "Some fights are over before they begin.",
    "flawless": "Leave the field as whole as you came onto it.",
    "deaths_door": "Win with one foot already through the door.",
    "last_stand": "The last one standing tells the tale.",
    "conj5": "Let the courses meet, and meet, and meet again.",
    "elite_quick": "The strong fall fastest before the prepared.",
    "no_camp": "Walk the whole road without rest.",
    "full_company": "Bring every one of them home.",
}


def main():
    order = S["order"]
    out = {}
    fi = 0
    for ci, cls in enumerate(CALLINGS):
        name = H[cls]["name"]
        own = {k: v for k, v in C.items() if v.get("cls") == cls and not k.endswith("+")}
        def top(rar, n, sub=None):
            ids = [k for k, v in own.items() if v.get("rarity") == rar and (sub is None or v.get("sub") == sub)]
            return sorted(ids, key=lambda k: (-complexity(own[k]), k))[:n]
        unc, rare, leg = top("U", 8), top("R", 6), top("L", 2)
        subs = list(H[cls].get("subclasses", {}))
        path = [x for sub in subs for x in top("X", 1, sub)]
        if subs:
            path += [x for x in top("X", 2, subs[0]) if x not in path][:1]
        # uncommons: 6 tallies, 1 level milestone, 1 feat
        for i, k in enumerate(unc):
            if i == 6:
                out[k] = {"kind": "progress", "key": "level:" + cls, "need": 5, "text": "Raise a %s to level 5" % name}
            elif i == 7:
                f = FEATS[fi % len(FEATS)]; fi += 1
                out[k] = {"kind": "feat", "key": f[0], "need": 1, "text": f[1]}
            else:
                key, need, txt = mechanic(cls, own[k])
                out[k] = {"kind": "tally", "key": key, "need": need, "text": txt % need}
        # rares: 3 tallies (twice the need), a one-hit feat, a feat, a world to clear
        for i, k in enumerate(rare):
            if i == 3:
                out[k] = {"kind": "tally", "key": "hit_" + cls, "need": 30, "max": True,
                          "text": "Deal 30 or more damage in one hit with the %s" % name}
            elif i == 4:
                f = FEATS[fi % len(FEATS)]; fi += 1
                out[k] = {"kind": "feat", "key": f[0], "need": 1, "text": f[1]}
            elif i == 5:
                wk = order[min(len(order) - 1, 1 + ci)]
                out[k] = {"kind": "progress", "key": "cleared:" + wk, "need": 1, "text": "Clear %s" % W[wk]["name"]}
            else:
                key, need, txt = mechanic(cls, own[k])
                out[k] = {"kind": "tally", "key": key, "need": need * 2, "text": txt % (need * 2)}
        # path cards: grow a hero on that path, or win with one
        for i, k in enumerate(path):
            sub = own[k].get("sub", "")
            sname = H[cls]["subclasses"].get(sub, sub)
            if i % 2 == 0:
                out[k] = {"kind": "progress", "key": "pathlevel:" + sub, "need": 6,
                          "text": "Raise a %s %s to level 6" % (sname, name)}
            else:
                out[k] = {"kind": "tally", "key": "pathwins_" + sub, "need": 10,
                          "text": "Win 10 fights with a %s %s in the company" % (sname, name)}
        # legendaries: a descent won with the calling, and rulers slain with it
        if leg:
            out[leg[0]] = {"kind": "tally", "key": "wins_" + cls, "need": 1,
                           "text": "Win a descent with a %s in the company" % name}
        if len(leg) > 1:
            out[leg[1]] = {"kind": "tally", "key": "rulers_" + cls, "need": 3,
                           "text": "Slay 3 rulers with a %s in the company" % name}
    # a few order-wide milestones in place of tallies, so progress shows up everywhere
    extra = [("ostia_peak", 300, "Hold 300 Ostia at once"), ("cleared_n", 3, "Clear 3 worlds"),
             ("ostia_peak", 600, "Hold 600 Ostia at once"), ("cleared_n", 6, "Clear 6 worlds")]
    tallies = sorted(k for k, v in out.items() if v["kind"] == "tally" and v["key"].startswith(("cards_", "apply_any")))
    for (key, need, txt), k in zip(extra, tallies):
        out[k] = {"kind": "progress", "key": key, "need": need, "text": txt}
    # vows (playtest 2026-12-01): one rare per calling is earned only by clearing a world with enough vows sworn,
    # taking the place of a plain damage tally where the calling has one
    VOW_TIER = {"bulwark": 2, "duelist": 2, "elementalist": 3, "alchemist": 3, "oracle": 4, "hexweaver": 4, "vessel": 5}
    for cls, n in VOW_TIER.items():
        rares = sorted(k for k, v in out.items() if C[k]["cls"] == cls and C[k]["rarity"] == "R")
        plain = [k for k in rares if out[k]["kind"] == "tally" and out[k]["key"].startswith("dmg_")]
        pick = (plain or rares)[0] if rares else None
        if pick:
            out[pick] = {"kind": "progress", "key": "vows:%d" % n, "need": 1,
                         "text": "Win a descent with %d or more vows sworn" % n}
    # descent shapes (Cole, 2026-12-02): two cards per calling are earned by winning a descent of a shape other than
    # the Hunt, taking the place of plain tallies, so every shape has cards only it can unseal
    SHAPES = [("road", "Win a Long Road"), ("purge", "Win a Purge"), ("delve", "Win a Delve"), ("escort", "Win an Escort")]
    for ci, cls in enumerate(CALLINGS):
        plain = sorted(k for k, v in out.items() if C[k]["cls"] == cls and C[k]["rarity"] in ("U", "R")
                       and v["kind"] == "tally" and not v["key"].startswith(("hit_", "wins_", "rulers_", "pathwins_")))
        for j, k in enumerate(plain[:2]):
            key, txt = SHAPES[(ci + j) % len(SHAPES)]
            out[k] = {"kind": "feat", "key": "shape_" + key, "need": 1, "text": txt}
    # mysteries: the Ledger shows only a hint until the card is earned
    # just a handful: the first card for each of six feats
    mysteries = ["one_round", "flawless", "deaths_door", "last_stand", "no_camp", "full_company"]
    for k in sorted(out):
        v = out[k]
        if v["kind"] == "feat" and v["key"] in mysteries:
            mysteries.remove(v["key"])
            v["mystery"] = True
            v["hint"] = HINTS[v["key"]]
    for k in out:
        out[k]["cls"] = C[k]["cls"]
        for v in "AEIOU":   # "a Alchemist" -> "an Alchemist"
            out[k]["text"] = out[k]["text"].replace(" a " + v, " an " + v)
    json.dump(out, open(os.path.join(ROOT, "data", "card_unlocks.json"), "w"), indent=1, sort_keys=True)
    by = {}
    for v in out.values():
        by[v["kind"]] = by.get(v["kind"], 0) + 1
    print("locked %d cards: %s" % (len(out), by))


if __name__ == "__main__":
    main()
