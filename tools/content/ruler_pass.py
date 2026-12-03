"""Ruler pass (Cole, 2026-12-02; claude/ostium/ruler-review.md): every ruler gets one obstacle and one answer.

Rulers that stacked two or three obstacles are trimmed back to one; rulers whose obstacle never bit gain one; answers
that were hidden get a clear window. An answer makes a ruler clearer and easier, never trivial: a strong company can
still brute-force a ruler without it (Cole: "it's all about complexity").

Cole's rule on resistances (same day): physical stays resisted about as often as any course, so no ruler loses its
physical resistance here; the stacked rulers lose something else.

Run after any rebuild of data/enemies.json (after ward_pass.py):   python3 tools/content/ruler_pass.py
Idempotent: each change sets the value outright."""
import json, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
EP = os.path.join(ROOT, "data", "enemies.json")
RP = os.path.join(ROOT, "data", "encounters.json")
E = json.load(open(EP))
ENC = json.load(open(RP))


def trait(k, name):
    return next((t for t in E[k].get("traits", []) if t["name"] == name), None)


def drop_trait(k, name):
    E[k]["traits"] = [t for t in E[k].get("traits", []) if t["name"] != name]


def set_trait(k, t):
    drop_trait(k, t["name"])
    E[k].setdefault("traits", []).append(t)


def intent(k, i, **kw):
    E[k]["intents"][i].update(kw)


def ai_first(lst, entry):
    """Puts an AI entry first, once."""
    lst[:] = [a for a in lst if a.get("use") != entry["use"]]
    lst.insert(0, entry)


def idea(k, text):
    for r in ENC["rooms"]:
        if r["tier"] == "boss" and k in r["enemies"]:
            r["idea"] = text


# ---------------------------------------------------------------- trimmed: one obstacle each
# The Riven Jarl (0/20): three resistances, a Ward every round, Might. The per-round Ward goes once he has cracked
# (below two thirds), and never forms while he is Soaked: water is his weakness and now his window too.
set_trait("riven_jarl", {"on": "round_start", "name": "Two Halves",
    "text": "At round start, while his frozen half holds (above two thirds of his HP), if he has no Ward and is not Soaked, the leading half gains 1 Ward.",
    "fx": [{"t": "ward", "n": 1, "to": "self", "if": "ward<1&hp_pct>=66&!water"}]})
idea("riven_jarl", "Fire, frost and steel all glance off him, and his frozen half wards the first course each round. Soak him: water finds the crack, and no Ward forms while he is wet.")

# The Iron Bull (6/22): Might from the hearth every round and from stoking. Only the hearth heats it now, and Soak puts
# the hearth out.
intent("iron_bull", "stoke", fx=[{"t": "block", "n": 12}], text="gains 12 Block")
idea("iron_bull", "The hearth heats it every round, and its Might climbs. Soak it: the heat goes out and the Might with it. The Familiar disrupts the ranks.")

# The Anvil Titan (4/15): the count-of-three blow through Block, plus Block it kept. The anvil's Block no longer carries.
intent("anvil_titan", "anvil", fx=[{"t": "block", "n": 22}], text="gains 22 Block")
idea("anvil_titan", "It taps, Marks, and on the third beat strikes the Marked hero through Block. Taunt or Guard turns the blow; water (its weakness) cools it.")

# The Powder Mill (10/28): the crush on the count, plus sparks thrown at every striker. The sparks go.
drop_trait("powder_mill", "Iron Tyre")
idea("powder_mill", "A countdown: every fourth round it rolls forward and crushes the front hero. Soak slows the turn; keep the front hero's HP high for the crush.")

# The Thunder Whale (4/12): Static laid on it loads its blows, and the storm ran back into every striker. The second goes.
drop_trait("thunder_whale", "Storm in the Ropes")
idea("thunder_whale", "Static laid on it loads its next blow: keep lightning off it. Toxin is its weakness. Ward and cleanse before the Song, and use rank 4.")

# The Hive Queen (6/18): guard Block, eggs, a heal, and lightning for toxin-carrying strikers. The Rod trait goes (the
# last phase's lock keeps the idea); the jelly was already once.
drop_trait("hive_queen", "The Rod")
idea("hive_queen", "Her wasps shield her (8 Block a round while any stand) and hatch again: kill the swarm, and she is bare. Frost is her weakness; cleanse Toxin before the last phase.")

# The Antlered Mother (7/26): regrowth every round unless Blighted or Burning, and a Renewal for every foe. Renewal now
# heals the others only, so burning her settles her own regrowth.
intent("antlered_mother", "renew", fx=[{"t": "heal", "n": 10, "to": "allies_other"}], text="Every other foe: heals 10")
for lst in [E["antlered_mother"]["ai"]] + [p.get("ai", []) for p in E["antlered_mother"].get("phases", [])]:
    for a in lst:
        if a.get("use") == "renew":
            a["if"] = "hp_pct<80&allies>1"
idea("antlered_mother", "She regrows every round unless she is Blighted or Burning; keep her burning. Her Renewal heals the roots, not her: rank 2 refills with them.")

# The Unspoken Bear (6/19): every strike costs stress, more with Momentum. Lighter per strike, and the Momentum rule is
# the point: strike plainly.
set_trait("unspoken_bear", {"on": "hit", "name": "The Hunters' Rule",
    "text": "Each time a hero strikes her, they gain 1 stress, 3 if they struck with 2 or more Momentum (up to 5 times a round).",
    "fx": [{"t": "stress", "n": 1}, {"t": "stress", "n": 2, "if": "t.momentum>=2"}]})
idea("unspoken_bear", "Every strike on her costs stress, and far more with Momentum: hit her hard, plainly and seldom. Fire is her weakness; clear the drift with area damage.")

# ---------------------------------------------------------------- trimmed and sharpened
# The Confessor (1/27): the Grille took Block and Momentum on every hit, Absolution healed every foe, Recanters came
# every third round. The Grille takes Block only; Absolution heals the others only, and only while one stands.
set_trait("confessor", {"on": "hit", "name": "The Grille",
    "text": "A hero who strikes it confesses: they lose all their Block.",
    "fx": [{"t": "consume", "s": "block"}]})
intent("confessor", "absolve", fx=[{"t": "heal", "n": 8, "to": "allies_other"}], text="Every other foe: heals 8")
for a in E["confessor"]["ai"]:
    if a.get("use") == "absolve":
        a["if"] = "ally_hurt75&allies>1"
idea("confessor", "Striking him strips your Block, and his Recanters are absolved while they stand. Kill the Recanters, then strike him with your heaviest blows; water is his weakness.")

# The Broadside (3/27): a broadside on a load, 14 Block every reload, boarders twice, armour 4. Reloading gives no Block
# now, and fire in her magazine sets the charge off in her; boarders come once.
intent("the_broadside", "reload", fx=[{"t": "status", "n": 1, "s": "charge", "to": "self", "if": "!fire"}, {"t": "self_dmg", "n": 12, "if": "fire>0"}],
       text="builds 1 Load; if she is Burning, the charge goes off in her instead: she loses 12 HP")
set_trait("the_broadside", {"on": "round_start", "name": "Boarders on the Ladder",
    "text": "At round start, a frozen boarder drops from the entry ladder into an empty rank (once a fight).",
    "fx": [{"t": "summon", "e": "deck_hand", "max": 1}]})
idea("the_broadside", "Her broadside fires on a load. Keep her Burning when she reloads: the charge goes off in her magazine instead of at you. Fire is her weakness.")

# ---------------------------------------------------------------- sharpened: a clear window for the answer
# The Simmering Matron: Frost on her stops that round's heat, as Weaken does on the Great Copper.
set_trait("simmering_matron", {"on": "round_start", "name": "Simmering",
    "text": "Round start: the pool heats by 1 unless she carries Weaken. At 4 it boils over.",
    "fx": [{"t": "status", "n": 1, "s": "charge", "to": "self", "if": "!frost"}]})
idea("simmering_matron", "The pool heats every round and boils over at 4; Weaken on her stops the heat. Land Conjunctions in one round once she sloughs.")

# The Cicada Under the Road: Frost or Stun on it silences the hum for that round.
set_trait("cicada_under_the_road", {"on": "round_start", "name": "The Hum",
    "text": "Round start: unless it carries Weaken or is Stunned, the hum rises 1; every hero gains 2 stress per step of the hum (max 6). The shell's creak and the Song reset it.",
    "fx": [{"t": "status", "n": 1, "s": "charge", "to": "self", "if": "!frost&!stun"},
           {"t": "stress", "n": 0, "per": "charge", "k": 2, "max": 6, "to": "all_enemies"}]})
idea("cicada_under_the_road", "The hum rises every round and the stress with it; Weaken or a Stun silences it for the round. Frost is its weakness.")

# The Old Heron: its spear was the only threat, and a guarded rear shrugged it off. The beak falls harder and pins.
intent("old_heron", "spear", fx=[{"t": "dmg", "n": 26}, {"t": "status", "n": 2, "s": "anchor"}, {"t": "clear", "s": "charge"}],
       text="26 and Anchored to the rearmost hero; spends its Stillness")
idea("old_heron", "Its Stillness counts to three, then the beak falls on the rearmost hero and pins them. Guard or Ward the rear on the third round; lightning is its weakness.")

# ---------------------------------------------------------------- added: an obstacle that bites
# The Mire Mother (24/24): two hags whose deaths gave her 12 Regen in all. She calls a third, and the Regen burns off
# while she Burns: the hags feed her, fire starves her.
E["mire_mother"]["intents"]["call"] = {"name": "Call a Daughter", "kind": "summon", "target": "self",
    "fx": [{"t": "summon", "e": "fen_hag", "max": 1}], "text": "calls Fen Hag"}
ai_first(E["mire_mother"]["ai"], {"use": "call", "if": "allies<3", "once": True})
set_trait("mire_mother", {"on": "round_start", "name": "Steam off the Fen",
    "text": "Round start: if she is Burning, her Regen boils away.",
    "fx": [{"t": "clear", "s": "regen", "to": "self", "if": "fire>0"}]})
idea("mire_mother", "Each fallen hag feeds her Regen, and she calls another. Keep her Burning and the Regen boils away; or leave the hags standing until she is low.")

# The Rat King (17/18): it ate its escorts as they fell, but only two ever stood with it. Now it calls the carrion.
E["rat_king"]["intents"]["carrion"] = {"name": "Call the Carrion", "kind": "summon", "target": "self",
    "fx": [{"t": "summon", "e": "sexton_beetles", "max": 2}], "text": "calls Sexton Beetles"}
ai_first(E["rat_king"]["ai"], {"use": "carrion", "every": 3, "offset": 1, "if": "allies<3"})
idea("rat_king", "Every foe that falls feeds it, and it keeps calling carrion to eat. Leave the escorts standing and hit the King; fire is its weakness.")

# The Fourfold Beast (22/22): 3 stress per strike, and its faces only scratched. Each face now watches (Marks) the rank
# it looks at, and a watched hero who strikes it pays double, with Static.
for i, who in (("man", "the hero in rank 2"), ("ox", "the hero in rank 3"), ("eagle", "the rearmost hero")):
    it = E["fourfold_beast"]["intents"][i]
    if not any(f.get("s") == "mark" for f in it["fx"]):
        it["fx"].append({"t": "status", "n": 1, "s": "mark"})
    it["text"] = "2 Erode, 2 Volatile Static and Mark to " + who
set_trait("fourfold_beast", {"on": "hit", "name": "It Watches",
    "text": "A hero who strikes it gains 3 stress; a watched (Marked) hero gains 3 more and 1 Volatile Static.",
    "fx": [{"t": "stress", "n": 3}, {"t": "stress", "n": 3, "if": "t.mark>0"}, {"t": "apply", "n": 1, "e": "lightning", "attr": "volatile", "if": "t.mark>0"}]})
idea("fourfold_beast", "Each face watches one rank and Marks it; strike it from the ranks it is not watching. Void is its weakness; Ward before the void faces.")

# ---------------------------------------------------------------- numbers, after the mechanics (step 5)
# From the first sweep after the changes above (Door I, 8 companies): rulers still under about 30% lose HP, rulers over
# about 85% gain it, toward a 45-75% band. The Drowned King stays easy as the first door (Cole). Values: was -> now.
NUMBERS = {
    "riven_jarl": {"hp": 245, "armor": 2},      # 280, armour 3: still 1/13 with the Ward trimmed
    "confessor": {"hp": 240},                   # 270: 12/46
    "antlered_mother": {"hp": 270},             # 300: 3/14
    "mire_mother": {"hp": 330},                 # 290: 14/14
    "cold_star": {"hp": 330},                   # 290: 14/14
    "shattered_god": {"hp": 350},               # 310: 13/14; the last ruler, no weakness, should be among the hardest
    "fourfold_beast": {"hp": 320},              # 290: 41/46
    "last_hour": {"hp": 330},                   # 300: 14/16
    "barrow_king": {"hp": 320},                 # 290: 13/15
    "dead_cart": {"hp": 300},                   # 270: 53/61
    "burning_lung": {"hp": 330},                # 300: 12/14
    "saint_unending": {"hp": 315},              # 285: 11/13
    "cicada_under_the_road": {"hp": 310},       # 280: 49/58
    "old_heron": {"hp": 290},                   # 260: 44/53
    "green_lion": {"hp": 310},                  # 290: 43/48
}
for k, v in NUMBERS.items():
    E[k].update(v)
# the Antlered Mother's regrowth 8 -> 6; the Green Lion's 10 -> 14 (both answered by fire)
for t in E["antlered_mother"]["traits"]:
    if t["name"] == "The Garden's Heart":
        t["fx"][0]["n"] = 6
        t["text"] = "Round start: above a fifth of her HP she regrows 6, unless she is Blighted or Burning."
for t in E["green_lion"]["traits"]:
    if t["name"] == "Grown Back":
        t["fx"][0]["n"] = 14
        t["text"] = t["text"].replace("10", "14")

# ---------------------------------------------------------------- numbers, second sweep (every ruler met, Door I)
# Still under the band: the Jarl wipes the company in a few rounds (both halves of Thermal Shock land on it), the
# Broadside, Confessor, Iron Bull, Powder Mill, Procession and Great Refractor. Over it: the Bell Below, Mire Mother,
# Stilled College, Hearth Grandmother, Fourfold Beast, Dead-Cart, Old Heron.


def hit(k, i, n, text, idx=0):
    """Sets the n of the idx-th damage effect of intent i, with its new text."""
    d = [f for f in E[k]["intents"][i]["fx"] if f["t"] == "dmg"]
    d[idx]["n"] = n
    E[k]["intents"][i]["text"] = text


E["riven_jarl"]["intents"]["cleave"]["fx"] = [{"t": "dmg", "n": 7}, {"t": "apply", "n": 1, "e": "fire", "attr": "stable"}]
E["riven_jarl"]["intents"]["cleave"]["text"] = "7 and 1 Burn to the two front heroes"       # 9, Burn and Weaken
E["riven_jarl"]["intents"]["fissure"]["fx"] = [{"t": "dmg", "n": 5}, {"t": "apply", "n": 1, "e": "fire", "attr": "stable"}]
E["riven_jarl"]["intents"]["fissure"]["text"] = "5 and 1 Burn to every hero"                # 6 and 2 Burn
E["riven_jarl"]["intents"]["hoar"]["fx"] = [{"t": "apply", "n": 1, "e": "frost", "attr": "stable"}, {"t": "stress", "n": 6}]
E["riven_jarl"]["intents"]["hoar"]["text"] = "1 Weaken and 6 stress to every hero"          # 2 Weaken
hit("the_broadside", "full", 5, "5 and 2 Volatile Weaken to every hero; 3 to the two front heroes; spends its Load")  # 6
E["the_broadside"]["armor"] = 3                                                              # 4
E["confessor"]["intents"]["whisper"]["fx"] = [{"t": "stress", "n": 7}]
E["confessor"]["intents"]["whisper"]["text"] = "7 stress to every hero"                      # 10
E["confessor"]["intents"]["call"]["fx"][0]["max"] = 2                                         # 3 Recanters a fight
# the Iron Bull's hearth heats it to 4 Might at most
for t in E["iron_bull"]["traits"]:
    if t["name"] == "The Hearth":
        t["fx"][1]["if"] = "!water&might<4"
        t["text"] = "Round start: the hearth heats it (+1 Might, up to 4). If it is Soaked, the heat goes out instead and it loses all its Might."
hit("powder_mill", "crush", 22, "22 and 1 Volatile Burn to the front hero; spends its Quarter Turns")   # 26
hit("procession", "tip", 13, "13 and Stun to the front hero")                                           # 16
hit("procession", "topple", 9, "9 to every hero")                                                       # 12
E["great_refractor"]["armor"] = 3                                                                       # 4
# over the band
E["bell_below"]["hp"] = 340                                                                             # 300
hit("bell_below", "swing", 18, "18 to the front hero")                                                  # 15
E["mire_mother"]["hp"] = 360                                                                            # 330 (290 at first)
hit("mire_mother", "flood", 5, "5, 1 Toxin and 1 Volatile Soak to every hero")                          # 3
hit("mire_mother", "gulp", 21, "21 to the front hero")                                                  # 17
E["stilled_college"]["hp"] = 330                                                                        # 290
hit("stilled_college", "arms", 11, "11 to the two front heroes")                                        # 9
E["hearth_grandmother"]["hp"] = 320                                                                     # 280
hit("fourfold_beast", "roar", 17, "17 to the front hero")                                               # 14
E["dead_cart"]["hp"] = 320                                                                              # 300 (270 at first)
hit("dead_cart", "hook", 14, "14 to the front hero")                                                    # 12
hit("old_heron", "twin", 11, "11 twice to a random hero")                                               # 9
# below the rulers: the Foundry's gate guardian and the Garden's gardener lose the most runs before a ruler is met
E["talos_sentinel"]["hp"] = 100                                                                         # 112
E["the_gardener"]["intents"]["tend"]["fx"][0]["n"] = 6
E["the_gardener"]["intents"]["tend"]["text"] = "Every foe: heals 6; gains 3 Ward"                       # 8

# ---------------------------------------------------------------- numbers, third sweep
# The Jarl's and the Confessor's rooms carry the heaviest escorts of any ruler (84 and 80 HP of escort, with armour):
# a lighter second escort each. The rest still under the band lose HP; the rest still over it hit harder.


def escort(ruler, old, new):
    for r in ENC["rooms"]:
        if r["tier"] == "boss" and ruler in r["enemies"]:
            r["enemies"] = [new if x == old else x for x in r["enemies"]]


escort("riven_jarl", "fissure_worm", "rime_thrall")       # the worm's burst from the ice was half the wipe
escort("confessor", "pyre_knight", "scold")
E["powder_mill"]["hp"] = 270                               # 300: 7/23
E["iron_bull"]["hp"] = 275                                 # 300: 6/18
E["great_refractor"]["hp"] = 255                           # 280: 7/20
E["procession"]["hp"] = 280                                # 300: 9/23
hit("mire_mother", "gulp", 24, "24 to the front hero")     # 21: still 19/19
hit("mire_mother", "weed", 10, "10 and Anchored to the rearmost hero; drags them forward 3")   # 7
E["mire_mother"]["intents"]["lullaby"]["fx"] = [{"t": "stress", "n": 8}]
E["mire_mother"]["intents"]["lullaby"]["text"] = "8 stress to every hero"                    # 6
hit("bell_below", "clapper", 10, "10 twice to the two front heroes")                          # 8 twice: 21/22
hit("dead_cart", "hook", 16, "16 to the front hero")                                          # 14: 20/22
hit("dead_cart", "seize", 8, "8, Anchored and 2 Toxin to the rearmost hero; drags them forward 3")   # 6

json.dump(E, open(EP, "w"), indent=0)
json.dump(ENC, open(RP, "w"), indent=0)
print("ruler pass applied")
