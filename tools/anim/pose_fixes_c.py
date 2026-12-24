#!/usr/bin/env python3
"""The third lot of single figures' corrections (blind review of 2026-12-23, art/process/grades/round6_foes_c.tsv). Run last by late.py, after pose_fixes_a and _b.
tune(key, {clip: {i: {...}}}) changes the i-th key of a clip and leaves the rest of it (length, impact, eases, sound) as it is, the figure's own clip or the one its base
set lends it: "w" and "o" are the aims of the two arms, "b" and "s" are merged bone by bone, "g" is replaced (None drops it), "+" adds options to the clip.
Values are set, never added to, so running it twice changes nothing."""
import copy, json, os, sys
from pose_fixes_a import OUT, REST, STILL, layers, spread_death, swing

SETS = {}
FOES = json.load(open(os.path.join(OUT, "foes.json")))["rigs"]
LOOSE = {"g": 1.0, "z": 0.9, "max": 180.0, "i": 0.06, "f": 14.0, "free": True}   # hangs straight down whatever turns above it, and is there at the blow (a plumb line still swings then)
HOLD = ["rest", "rest", "rest"]


def resolved(name):
    d = json.load(open(os.path.join(OUT, name + ".json")))
    return {**resolved(d["base"]), **d} if d.get("base") else d


def tune(key, clips, base=None, **extra):
    def make():
        p = os.path.join(OUT, f"foe_{key}.json")
        d = json.load(open(p)) if os.path.exists(p) else {"base": base or FOES[key]}
        full = resolved(d["base"])
        full.update(d)
        d.update({k: ({**d.get(k, {}), **v} if k == "dyn" else v) for k, v in extra.items()})
        for c, ch in clips.items():
            q = copy.deepcopy(full[c])
            for i, v in ch.items():
                if i == "+":
                    q.update(v)
                    continue
                k = q["keys"][i]
                for n, x in v.items():
                    if n in ("w", "o"):
                        k.setdefault("aim", {})[n] = x
                        if "g" in k:
                            k["g"] = {a: b for a, b in k["g"].items() if a != ("reach" if n == "w" else "oreach")}
                    elif n in ("b", "s"):
                        k.setdefault(n, {}).update(x)
                    elif x is None:
                        k.pop(n, None)
                    else:
                        k[n] = x
            d[c] = q
        return d
    SETS[key] = make


def allkeys(n, **v):
    return {i: copy.deepcopy(v) for i in range(n)}


# ------------------------------------------------------------------ the worst eight
# the Unburnt Inquisitor falls like a board and lies along the front of his robe, not on one corner of its hem
tune("unburnt_inquisitor", {"death": {3: dict(lean=95, off=[6, 14], b={"head": 0}), 4: dict(lean=92, off=[6, 12], b={"head": 0}), 5: dict(lean=97, off=[6, 16], b={"head": 0})}})
tune("gravedigger", {c: {"+": {"foot_to": {"thigh_n": [0, 30]}}} for c in ("strike", "heavy", "sweep")})
# the Silent Singers go down on their knees against each other
KN = lambda q: {"a_thigh_n": -29 * q, "a_shin_n": 115 * q, "a_foot_n": -12 * q, "a_thigh_f": 22 * q, "a_shin_f": 79 * q, "a_foot_f": -22 * q, "b_thigh_n": 24 * q, "b_shin_n": -120 * q, "b_foot_n": 18 * q, "b_thigh_f": -14 * q, "b_shin_f": -92 * q, "b_foot_f": 27 * q, "a_tail": 12 * q, "b_tail": -12 * q}   # knees down, toes tucked under
SK = lambda q: {"a_pelvis": [0, 22 * q ** 2.2], "b_pelvis": [0, 24.5 * q ** 2.2]}   # a crew hangs its shifts on more than one group: this comes to about three times as much
tune("silent_singers", {"death": {0: dict(b=KN(0), s=SK(0)), 1: dict(pel=[0, 0], b=KN(0.45), s={**SK(0.45), "void": [0, 10]}), 2: dict(pel=[0, 0], b={**KN(1.0), "a_torso": 12, "b_torso": -12, "a_head": 20, "b_head": -20}, s={**SK(1.0), "void": [0, 26]}),
                                  3: dict(pel=[0, 0], b={**KN(0.98), "a_torso": 11, "b_torso": -11, "a_head": 24, "b_head": -24}, s={**SK(0.98), "void": [0, 26]}), "+": {"plant": False, "free": True}}})
# the Sledge-Hauler throws himself into the strap: the sledge leaps after him to his heels, no further
SL = {0: dict(s={"sledge": [-14, 0]}), 1: dict(s={"sledge": [-18, 0]}), 2: dict(pel=[16, 10], off=[30, 0], b={"sledge": 7, "torso": 12, "head": -6}, s={"sledge": [44, -4]}), 3: dict(pel=[16, 10], off=[30, 0], b={"sledge": 0, "torso": 13, "head": -6}, s={"sledge": [56, 0]}), 4: dict(pel=[12, 9], off=[24, 0], b={"sledge": 0, "torso": 8, "head": -4}, s={"sledge": [48, 0]})}
tune("sledge_hauler", {c: SL for c in ("swing", "heavy", "sweep")})
tune("tithe_reeve", {}, dyn={f"eel_{i}": LOOSE for i in range(1, 13)})
# the Walrus rears and strikes from the hips: chest and body part no further than the hide covers
WB = lambda q, h=1.0, x=0, y=0: dict(b={"body": 6 * q, "chest": 4.5 * q, "neck": 8 * q, "head": 8 * q * h, "flipper_fn": -10 * q, "flipper_ff": -10 * q}, s={"chest": [x, y], "flipper_fn": [0, -y - 34 * max(q, 0)], "flipper_ff": [0, -y - 34 * max(q, 0)]})
tune("walrus_brute", {"strike": {0: dict(off=[-18, 0], **WB(-1.0, 1.3, -4)), 1: dict(off=[54, 0], **WB(1.0, 1.0, 6, 2)), 2: dict(off=[38, 0], **WB(0.6, 1.0, 4, 1))},
                      "heavy": {0: dict(off=[-24, 0], **WB(-1.5, 1.2, -5)), 1: dict(off=[-26, 0], **WB(-1.7, 1.2, -6)), 2: dict(off=[70, 0], **WB(1.3, 0.9, 8, 3)), 3: dict(off=[50, 0], **WB(0.8, 1.0, 5, 2))},
                      "sweep": {0: dict(off=[-18, 0], **WB(-1.1, 1.6, -5)), 1: dict(off=[58, 0], **WB(1.0, 1.3, 6, 2)), 2: dict(off=[38, 0], **WB(0.5, 0.6, 3, 1))}})
tune("rat_king", {"heavy": {4: dict(s={"front_3": [100, -120]}), 5: dict(s={"front_1": [104, -150]}), 6: dict(s={"front_3": [112, 0]}), 7: dict(s={"front_1": [84, 0]}), 9: dict(s={"front_3": [104, 2]}), 10: dict(s={"front_1": [78, 2]})}})

# the Mead-Bearer keeps the horn in both fists: it goes out as she holds it, not turned over
tune("mead_bearer", {"strike": {1: dict(w=[50, -10, -14]), 2: dict(w=[54, -6, -10])}, "heavy": {2: dict(w=[38, -16, -12]), 3: dict(w=[42, -12, -8])}, "sweep": {2: dict(w=[50, -8, -14]), 3: dict(w=[60, 2, -10])}})

# ------------------------------------------------------------------ people: what they hold and where it goes
tune("struck_shepherd", {**{c: {0: dict(w=[72, -10, -34]), 1: dict(w=[74, -8, -32])} for c in ("guard", "protect")},
                         "strike": {2: dict(pel=[17, 11], off=[42, 0], w=[34, -14, -6]), 3: dict(pel=[17, 11], off=[42, 0], w=[38, -8, 10])}})
tune("dead_cart", {"strike": {0: dict(b={"carter_torso": -12}, s={"carter": [-10, 0]}), 1: dict(b={"carter_torso": 20, "carter_head": -8}, s={"carter": [56, 0]}), 2: dict(b={"carter_torso": 15, "carter_head": -6}, s={"carter": [46, 0]})},
                   "death": {0: dict(b={"neck": -5, "head": -8, "carter_torso": -8}, off=[0, 0], sq=1.0), 1: dict(g=None, off=[0, 0], sq=1.0, b={"neck": 30, "head": 22, "tail": -6, "heap": -4, "arm_1": 30, "arm_2": 34, "arm_3": 28, "carter_torso": 46, "carter_head": 24, "upperarm_cn": 26}, s={"heap": [0, 26], "carter_torso": [0, 30]})}})
tune("frozen_halberdier", {}, grips=[{"prop": "halberd", "side": "f", "slide": True}])
tune("frozen_whaler", {"guard": {0: dict(w=[62, 6, -26]), 1: dict(w=[64, 8, -24])}, "protect": {0: dict(w=[52, 2, -30]), 1: dict(w=[54, 4, -28])},
                       "hex": {0: dict(w=[-30, -70, -40]), 1: dict(w=[40, -10, -30]), 2: dict(w=[44, -8, -28])}, "rouse": {0: dict(w=[-75, -92, -50]), 1: dict(w=[-77, -94, -52])}}, dyn={"line": LOOSE})
tune("ships_surgeon", {"strike": {1: dict(w=[52, -8, 2]), 2: dict(w=[60, 2, 12])}, "heavy": {2: dict(w=[40, -4, 4]), 3: dict(w=[50, 8, 16])}})
tune("arc_smith", {"guard": {0: dict(w=[24, -56, -78]), 1: dict(w=[26, -54, -76])}, "protect": {0: dict(w=[14, -58, -84]), 1: dict(w=[16, -56, -82])}})
tune("automaton_tender", {"strike": {1: dict(w=[22, -12, -6], o=[126, 112]), 2: dict(w=[28, 0, 6], o=[124, 110])}, "heavy": {2: dict(w=[8, -14, -6], o=[130, 116]), 3: dict(w=[20, 2, 10], o=[126, 112])},
                          "sweep": {2: dict(o=[134, 120]), 3: dict(o=[130, 116])}, "protect": {0: dict(w=[52, -40, -74], o=[98, 84]), 1: dict(w=[54, -38, -72], o=[98, 84])}, "hex": {0: dict(o=[50, 20]), 1: dict(o=[40, 0]), 2: dict(o=[46, 6])}}, weapon="n")
tune("bog_troll", {"protect": {0: dict(w=[82, 22], o=[98, 88]), 1: dict(w=[84, 26], o=[98, 88])}})
tune("boiled_brute", {"strike": {1: dict(w=[46, 2, 12]), 2: dict(w=[56, 18, 34])}, "sweep": {2: dict(w=[50, 4, 2]), 3: dict(w=[42, -16, -26])}})
tune("canary_priest", {c: {**{i: dict(b={"torso": -1, "skirt": -1}) for i in range(n)}, n: dict(b={"torso": 1.5, "skirt": 1.5}, lean=8), n + 1: dict(b={"torso": 1, "skirt": 1}, lean=5)} for c, n in (("heavy", 2), ("sweep", 2), ("strike", 1))})
tune("coke_heaver", {}, grips=[{"prop": "shovel", "side": "n", "slide": True}])
tune("courier", {c: {2: dict(w=[-26, -36, -16]), 3: dict(w=[-20, -26, 4]), 4: dict(w=[-22, -30, -4])} for c in ("strike", "heavy", "sweep")})
tune("drowned_drummer", {"protect": {1: dict(w=[40.3, -45.5, 138])}, "rouse": {1: dict(w=[40.3, -45.5, 138]), 3: dict(w=[40.3, -45.5, 138])}})
tune("drowned_merchant", {c: {0: dict(w=[104, 26]), 1: dict(w=[106, 28]), 2: dict(w=[46, 4]), 3: dict(w=[54, 8])} for c in ("strike", "heavy", "sweep")}, weapon="n")
tune("drum_seer", {"strike": {0: dict(o=HOLD), 1: dict(o=HOLD), 2: dict(o=HOLD)}})
tune("ephemeris_clerk", {c: {0: dict(w=[-104, -86, -64]), 1: dict(w=[-106, -90, -70]), 2: dict(w=[12, -14, -6]), 3: dict(w=[18, -6, 6]), 4: dict(w=[16, -10, 0])} for c in ("strike", "heavy")})
tune("lustral_priest", {c: {i: dict(o=HOLD) for i in range(n)} for c, n in (("strike", 3), ("heavy", 4), ("sweep", 4), ("hex", 3))})
tune("lamp_room_girl", {"heavy": {2: dict(pel=[20, 6], off=[38, 0]), 3: dict(off=[30, 0])}}, dyn={f"lamp_{i}": LOOSE for i in range(1, 13)})
tune("ore_hauler", {c: {0: dict(off=[-14, 0], pel=[-8, 6], b={"torso": 3, "head": -8}), 1: dict(off=[44, 0], pel=[16, 8], b={"torso": -4, "head": 10}), 2: dict(off=[34, 0], pel=[12, 7], b={"torso": -3, "head": 6})} for c in ("strike", "heavy", "sweep")})
tune("owner", {"heavy": {0: dict(w=[150, 128, 104], o=REST), 1: dict(w=[154, 132, 108], o=REST), 2: dict(w=[20, 2, 56], o=REST), 3: dict(w=[34, 20, 74], o=REST)}, "sweep": {0: dict(w=[158, 140, 110], o=REST), 1: dict(w=[160, 142, 112], o=REST), 2: dict(w=[14, -6, 50], o=REST), 3: dict(w=[4, -22, 60], o=REST)}}, dyn={"lamp": "plumb"})
tune("pale_hunter", {c: {"+": {"hide": [[0.46, 0.92, ["*arrow"]]]}} for c in ("strike", "heavy", "sweep")})
tune("powder_ogre", {c: {0: dict(w=[112, 40, "rest"]), n - 2: dict(w=[40, 2, "rest"]), n - 1: dict(w=[52, 14, "rest"]), **({1: dict(w=[114, 42, "rest"])} if n == 4 else {})} for c, n in (("strike", 3), ("heavy", 4), ("sweep", 4))} | {"death": {2: dict(pel=[6, 64]), 3: dict(pel=[14, 112], b={"torso": 26})}}, weapon="n")
tune("pit_boy", {c: {0: dict(b={"sack": -16}), n - 2: dict(b={"sack": 15}, s={"sack": [8, 0]}), n - 1: dict(b={"sack": 12}, s={"sack": [6, 0]})} for c, n in (("strike", 3), ("heavy", 4), ("sweep", 4))})
tune("pyre_knight", {"protect": {0: dict(off=[-16, 0], g={"oreach": 6}), 1: dict(off=[-10, 0], g={"oreach": 5})}})
tune("scold", {c: {0: dict(b={"torso": -16, "head": -18}), n - 2: dict(off=[48, 0], pel=[20, 12], b={"torso": 24, "head": 20}), n - 1: dict(off=[38, 0], pel=[16, 11], b={"torso": 17, "head": 13})} for c, n in (("strike", 3), ("heavy", 4), ("sweep", 4))})
tune("sin_eater", {"death": {2: dict(b={"cloak": -10}), 3: dict(b={"cloak": -16})}}, dyn={"cloak": STILL})
tune("slag_slave", {"rouse": {0: dict(w=[-40, -78], o=REST), 1: dict(w=[-42, -80], o=REST)}, "protect": {0: dict(w=[52, -46], o=REST), 1: dict(w=[54, -44], o=REST)}, "guard": {0: dict(w=[60, -40], o=REST), 1: dict(w=[62, -38], o=REST)}})
tune("steam_nymph", {c: {i: dict(w=HOLD) for i in range(n)} for c, n in (("protect", 2), ("hex", 3))})
tune("turf_wife", {c: {n - 2: dict(o=REST), n - 1: dict(o=REST), 0: dict(o=REST), 1: dict(o=REST)} for c, n in (("heavy", 4), ("sweep", 4))})
tune("unspoken_bear", {c: {0: dict(g={"reach": -10, "oreach": -20}), 1: dict(g={"reach": -11, "oreach": -20}), 2: dict(g={"reach": 60, "oreach": 14}), 3: dict(g={"reach": 48, "oreach": 10})} for c in ("heavy", "sweep")})
tune("galley_cook", {"heavy": {2: dict(pel=[15, 7], o=[52, -16]), 3: dict(pel=[11, 6], o=[52, -14])}, "death": {1: dict(o=[30, -40]), 2: dict(w=[84, 52, 40], o=[20, -58]), 3: dict(w=[84, 52, 40], o=[20, -58])}})

# ------------------------------------------------------------------ beasts, great things, and how they go
tune("cold_star", {"death": {0: dict(off=[0, 0]), 1: dict(sq=0.96, off=[0, 26], g={"spread": -10}), "+": {"hide": [[0.34, 1, ["*corona"]], [0.5, 1, ["*ring_3"]], [0.64, 1, ["*ring_2", "*tooth"]], [0.76, 1, ["*ring_1"]], [0.88, 1, ["*disc", "*eye", "*lid_u", "*lid_l"]]]}}})
HOP = {**{c: {0: dict(off=[-11, 0], g={"head": -10, "jaw": -6}), 1: dict(off=[37, 0], sq=1.0, g={"head": 8, "jaw": 26}), 2: dict(off=[28, 0], g={"head": 5, "jaw": 6}), "+": {"plant": False, "free": True}} for c in ("strike", "sweep")},
       "heavy": {0: dict(off=[-18, 0], g={"head": -13, "jaw": -8}), 1: dict(off=[50, 0], sq=1.0, g={"head": 10, "jaw": 32}), 2: dict(g={"head": 7, "jaw": 12}), 3: dict(g={"head": 4}), "+": {"plant": False, "free": True}},
       **{c: {0: dict(off=[-8, 0]), 1: dict(off=[-6, 0]), "+": {"plant": False, "free": True}} for c in ("guard", "protect")},
       **{c: {**{i: dict(sq=1.0, off=[0, 0]) for i in range(4)}, "+": {"plant": False, "free": True}} for c in ("rouse", "hex")}}   # it shoves itself along the floor, its hind legs folded
tune("brimstone_toad", HOP)
tune("mire_toad", HOP)
tune("college_tortoise", {"sweep": {1: dict(g={"head": 4, "jaw": 20, "reach": 14}), 3: dict(g={"head": 3, "jaw": 16, "reach": 10})}})
tune("fen_lurker", {"death": {1: dict(pel=[0, 0], b={"torso": 0}), 2: dict(pel=[0, 0], b={"torso": 0}, g={"head": 2, "jaw": 5}, s={"body": [0, 8]}), 3: dict(pel=[0, 0], sq=1.0, b={"torso": 0}, g={"head": 3, "jaw": 7}, s={"body": [0, 16]}), "+": {"hide": [[0.55, 1, ["*eye"]]]}}}, floor_free=["head", "jaw", "neck", "body"])   # it settles and its eye goes out
tune("gallery_rats", {"heavy": {0: dict(g={"reach": -30}), 1: dict(off=[0, 0], sq=1.03, g={"reach": 40})}, "death": {1: dict(sq=0.88, g={"reach": 20, "spread": 0}, b={"rat_11": 52}, s={"rat_11": [16, 26]})}})
tune("great_copper", {"strike": {0: dict(off=[0, 0], b={"boiler": -2}), 1: dict(off=[0, 0], sq=1.03, b={"boiler": 4, "valve": 30}, s={"steam_1": [90, 10]}), 2: dict(b={"boiler": 2, "valve": 22}, s={"steam_1": [130, 0]})},
                      "death": {0: dict(off=[0, 0], sq=1.02), 1: dict(off=[0, 0], sq=0.94, g={"spread": 0}, b={"boiler": 9, "valve": 40, "door": -20, "attendant": 20, "stoker_1": 24, "stoker_2": 24, "stoker_3": 20, "stoker_4": 24}, s={"boiler": [0, 20]}), "+": {"hide": [[0.5, 1, ["*steam_1", "*steam_2", "*steam_3"]]]}}})
tune("great_refractor", {**{c: {0: dict(b={"tube": -7}), **({1: dict(b={"tube": -8})} if n == 4 else {}), n - 2: dict(b={"tube": q}), n - 1: dict(b={"tube": q * 0.8})} for c, n, q in (("strike", 3, 13), ("heavy", 4, 18), ("sweep", 4, 16))},
                         "death": {1: dict(b={"tube": 7}), 2: dict(b={"tube": 27}), 3: dict(b={"tube": 24}), 4: dict(b={"tube": 27})}})
tune("harpy_matron", {"death": {0: dict(off=[0, 0], lean=0), 1: dict(off=[0, 0], lean=0, sq=1.0, b={"body": 64}, s={"body": [96, 118]})}})
tune("hive_queen", {"heavy": {2: dict(b={"abdomen_1": 9, "abdomen_2": 14, "abdomen_3": -40}), 3: dict(b={"abdomen_1": 9.5, "abdomen_2": 15, "abdomen_3": -44})}, "sweep": {1: dict(b={"abdomen_1": 8, "abdomen_2": 11}), 3: dict(b={"abdomen_1": 9, "abdomen_2": 13})}})
tune("hypocaust_stoker", {"death": {2: dict(pel=[4, 28], b={"torso": 14}), 3: dict(pel=[10, 46], b={"torso": 24, "head": 10})}})
tune("ice_fisher", {}, dyn={"line": LOOSE})
tune("leviathan_ice", {"death": {1: dict(s={"skull": [2, 30], "back": [0, 24]}), 2: dict(s={"skull": [6, 92], "back": [0, 78]}), 3: dict(s={"skull": [6, 90], "back": [0, 76]})}})
tune("mire_mother", {"death": {2: dict(pel=[0, 0], sq=1.0, s={"head": [0, 34]}), 3: dict(pel=[0, 0], sq=1.0, b={"head": 4}, s={"head": [0, 80]})}})
tune("mounted_overseer", {"death": {0: dict(), 1: dict(pel=[0, 0], g={"head": -12}), 2: dict(pel=[0, 0], sq=1.0, drop=0.55, b={"torso": 14}, g={"head": 14}), 3: dict(pel=[0, 0], sq=1.0, drop=1.0, b={"torso": 34}, g={"head": 22, "reach": 20})}})
tune("old_heron", {"death": {1: dict(lean=-4), 2: dict(lean=24), 3: dict(lean=84, off=[0, 215], sq=1.0, b={"neck_1": -16, "neck_2": -8, "head": 2, "wing": -10}), "+": {"off_floor": True, "plant": False}}}, floor_free=["body", "wing"])
LUNGE = lambda q: {"neck_1": 26 * q, "neck_2": 16 * q, "neck_3": -6 * q, "head": -26 * q}
tune("pit_adder", {"strike": {0: dict(g={"jaw": -6}, b=LUNGE(-0.45)), 1: dict(g={"jaw": 30}, b=LUNGE(1.0)), 2: dict(g={"jaw": 10}, b=LUNGE(0.7))}, "heavy": {0: dict(g={"jaw": -8}, b=LUNGE(-0.6)), 1: dict(g={"jaw": 34}, b=LUNGE(1.35)), 2: dict(g={"jaw": 12}, b=LUNGE(0.9))}})
tune("talos_sentinel", {"death": {2: dict(pel=[8, 60]), 3: dict(pel=[14, 120], b={"torso": 34})}})
tune("the_broadside", {"death": {7: dict(b={"hull": 5}, s={"hull": [0, 11]}), 8: dict(b={"hull": 4.6}, s={"hull": [0, 12]}), 9: dict(b={"hull": 6}, s={"hull": [0, 16]})}})


tune("coven_mother", {}, dyn={"cord": LOOSE})
MAM = spread_death("void_mammoth", 150, (72, 160, 176), (120, 24, 168), {"neck": 4, "head": 4}, tail=0.8, dur=resolved("foe_void_mammoth")["death"]["dur"])
SETS["void_mammoth"] = lambda: {**json.load(open(os.path.join(OUT, "foe_void_mammoth.json"))), "death": MAM, "belly": 150, "floor_free": ["spine_1", "spine_2", "trunk_1", "trunk_2", "trunk_3"]}


def write(keys=None):
    for k, make in SETS.items():
        if keys and k not in keys:
            continue
        text = json.dumps(layers(k, make()), indent=1)
        with open(os.path.join(OUT, f"foe_{k}.json"), "w") as f:
            f.write(text)
        print("wrote foe_" + k)


if __name__ == "__main__":
    write(sys.argv[1:])
