#!/usr/bin/env python3
"""Motion sets of the garden's, the pyre's and the sky's redrawn foes whose archetype did not suit them (blind review of
2026-12-23): blows that never reached forward, hands that let go, hanging things that swung upside down, deaths that did not
fall. It writes data/motions/foe_<key>.json whole, so it runs last: foe_motions.py, ruler_motions.py and sky_motions.py call
it when they are done.
Every action keeps the length and the contact moment of the clip it replaces (effects, numbers and sound fire on them).

P(t, ease, pel, off, lean, w=, o=, b=, s=, g=): one key. w and o are directions of the weapon arm and the other one: [upper
arm, forearm, held thing], 0 toward the heroes, 90 down, -90 up, 180 back (scripts/motion_player.gd _resolve_aims). b are
turns: positive tips an upright thing toward the heroes. s are shifts: positive x is toward the heroes."""
import json, os
from PIL import Image
import ruler_motions, sky_motions

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "motions")
SETS = {}
BASE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pose_fixes_base.json")))   # what was right in three sets made by hand


def P(t, e="io", pel=None, off=None, lean=None, sq=None, w=None, o=None, b=None, s=None, g=None, drop=None):
    k = {"t": t, "e": e}
    for n, v in (("pel", pel), ("off", off), ("lean", lean), ("sq", sq), ("b", b), ("s", s), ("g", g), ("drop", drop)):
        if v is not None:
            k[n] = v
    if w or o:
        k["aim"] = {n: v for n, v in (("w", w), ("o", o)) if v}
    return k


def C(dur, impact, fx, *keys, **kw):
    c = {"dur": dur, "keys": list(keys), "plant": True, "still": 0.88}
    if impact is not None:
        c["impact"] = impact
    if fx:
        c["fx"] = fx
    if fx in ("hex", "bolt", "bolt_big"):
        c["release"] = impact
    c.update(kw)
    return c


strike = lambda *k, **kw: C(0.62, 0.46, "melee", *k, **kw)
heavy = lambda *k, **kw: C(0.95, 0.6, "melee", *k, **kw)
sweep = lambda *k, **kw: C(0.95, 0.6, "melee", *k, **kw)
hexed = lambda *k, **kw: C(0.8, 0.55, "hex", *k, **kw)
guard = lambda *k, **kw: C(0.7, 0.3, "ward", *k, **kw)
protect = lambda *k, **kw: C(0.75, 0.35, "ward", *k, **kw)
rouse = lambda *k, **kw: C(0.85, 0.45, "buff", *k, **kw)
death = lambda dur, *k, **kw: C(dur, None, None, *k, **{"hold": True, "still": 1.0, **kw})


def swing(bone, *tv):
    """what hangs on a chain, turned on purpose: its own keys, two frames ahead of the arm's, because it answers late"""
    return [P(t, "io", b={bone: v}) for t, v in tv]


CHAIN = {"g": 1.0, "z": 0.6, "max": 180.0, "i": 0.35, "f": 9.0, "free": True}   # hangs plumb, but answers a throw at once

STILL = {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}   # not a loose thing after all


def put(key, base, clips, **extra):
    SETS[key] = {"base": base, **extra, **clips}


# ------------------------------------------------------------------ the Blighted Garden
# The Gardener: both hands on one pair of shears. The far handle and blade turn about the bolt (shear_b: + opens, -72 shuts);
# they gape as he winds up and shut on the blow.
put("the_gardener", "foe_grip_polearm", {
    "strike": strike(P(0.34, "out", [-10, 6], [-6, 0], -2, b={"torso": -6, "head": 3, "shear_b": 14}, w=[106, 14, -33]),
                     P(0.46, "lin", [14, 12], [32, 0], 3, b={"torso": 7, "head": 2, "shear_b": -66}, w=[38, 4, -4]),
                     P(0.7, "out", [11, 10], [27, 0], 2, b={"torso": 6, "head": 2, "shear_b": -70}, w=[46, 10, -2])),
    "heavy": heavy(P(0.3, "out", [-12, 6], None, -4, b={"torso": -10, "head": -4, "shear_b": 18}, w=[70, -30, -70]),
                   P(0.46, "io", [-13, 6], None, -5, b={"torso": -11, "head": -5, "shear_b": 22}, w=[68, -34, -74]),
                   P(0.6, "lin", [18, 16], [36, 0], 5, b={"torso": 13, "head": 3, "shear_b": -62}, w=[44, 14, 10]),
                   P(0.8, "out", [13, 13], [30, 0], 3, b={"torso": 10, "head": 3, "shear_b": -72}, w=[56, 26, 18])),
    "sweep": sweep(P(0.4, "out", [-12, 10], None, -4, b={"torso": -8, "head": 0, "shear_b": 10}, w=[98, 12, -40]),
                   P(0.48, "lin", [-12, 10], None, -4, b={"torso": -9, "head": 0, "shear_b": 14}, w=[99, 12, -42]),
                   P(0.6, "lin", [15, 13], [18, 0], 4, b={"torso": 13, "head": 3, "shear_b": -40}, w=[34, 0, 6]),
                   P(0.8, "out", [11, 10], [14, 0], 2, b={"torso": 9, "head": 2, "shear_b": -72}, w=[52, 18, 20])),
    "hex": hexed(P(0.4, "out", [-2, 0], [0, -4], sq=1.01, b={"torso": -4, "head": -6, "shear_b": 16}, w=[58, -40, -52]),
                 P(0.55, "snap", [4, 5], [6, 0], 1, b={"torso": 3, "head": 0, "shear_b": -70}, w=[56, -38, -50]),
                 P(0.66, "out", [3, 4], [5, 0], b={"torso": 2, "shear_b": 6}, w=[57, -36, -50]),
                 P(0.78, "snap", [3, 4], [4, 0], b={"torso": 3, "shear_b": -70}, w=[58, -35, -49])),
    "guard": guard(P(0.3, "io", [-5, 10], [-12, 0], -2, sq=0.985, b={"torso": 6, "head": 6, "shear_b": 4}, w=[88, 6, -44]),
                   P(0.7, "io", [-4, 8], [-10, 0], -2, b={"torso": 5, "head": 5, "shear_b": 4}, w=[89, 7, -43])),
    "protect": protect(P(0.35, "out", [-8, 8], [-20, -3], -2, b={"torso": -3, "head": -3, "shear_b": 8}, w=[86, 4, -46]),
                       P(0.7, "io", [-6, 6], [-12, 0], -1, b={"torso": -2, "head": -2, "shear_b": 8}, w=[87, 5, -45])),
    "rouse": rouse(P(0.4, "out", [0, -2], [0, -5], -2, b={"torso": -6, "head": -8, "shear_b": 20}, w=[52, -56, -72]),
                   P(0.5, "snap", [0, -1], None, -2, b={"torso": -5, "head": -8, "shear_b": -70}, w=[52, -56, -72]),
                   P(0.62, "out", [0, -2], None, -2, b={"torso": -6, "head": -9, "shear_b": 20}, w=[51, -57, -73]),
                   P(0.74, "snap", [0, -1], None, -2, b={"torso": -5, "head": -7, "shear_b": -70}, w=[53, -55, -71])),
}, grips=[{"prop": "shear_b", "side": "f"}])

REST = ["rest", "rest"]   # an arm that keeps to its drawn pose whatever the body does

# The Beekeeper: the skep stays in the crook of the near arm, mouth down; the torch does the hitting, the smoke always rises.
put("beekeeper", "foe_grip_onehand", {
    "strike": strike(P(0.34, "out", [-6, 6], None, -2, b={"torso": -6, "head": 2}, w=[-62, -128, -128], o=REST),
                     P(0.46, "lin", [10, 11], [26, 0], 3, b={"torso": 7, "head": 4}, w=[-2, -16, 12], o=REST),
                     P(0.7, "out", [8, 9], [22, 0], 2, b={"torso": 5, "head": 3}, w=[14, 0, 26], o=REST)),
    "heavy": heavy(P(0.3, "out", [-9, 6], None, -4, sq=1.01, b={"torso": -9, "head": -6}, w=[-82, -142, -148], o=REST),
                   P(0.46, "io", [-10, 6], None, -5, sq=1.01, b={"torso": -10, "head": -7}, w=[-84, -146, -152], o=REST),
                   P(0.6, "lin", [16, 14], [38, 0], 5, b={"torso": 12, "head": 5}, w=[14, -6, 24], o=REST),
                   P(0.8, "out", [12, 12], [31, 0], 3, b={"torso": 9, "head": 4}, w=[34, 18, 44], o=REST)),
    "sweep": sweep(P(0.4, "out", [-10, 9], None, -5, b={"torso": -13, "head": -2}, w=[-120, -160, -150], o=REST),
                   P(0.48, "lin", [-10, 9], None, -5, b={"torso": -14, "head": -2}, w=[-122, -163, -153], o=REST),
                   P(0.6, "lin", [13, 12], [18, 0], 5, b={"torso": 15, "head": 5}, w=[2, -14, 0], o=REST),
                   P(0.8, "out", [10, 10], [14, 0], 3, b={"torso": 11, "head": 4}, w=[30, 14, 30], o=REST)),
    "hex": hexed(P(0.36, "out", [-4, 4], None, -1, b={"torso": -5, "head": -3}, w=[20, -70, -84], o=[74, 10]),
                 P(0.55, "snap", [8, 7], [10, 0], 2, b={"torso": 8, "head": 6}, w=[26, -62, -78], o=[48, 30]),
                 P(0.66, "io", [6, 6], [8, 0], 1, b={"torso": 5, "head": 4}, w=[25, -64, -80], o=[52, 14]),
                 P(0.78, "io", [6, 6], [6, 0], 1, b={"torso": 7, "head": 5}, w=[26, -62, -78], o=[50, 28])),
    "guard": guard(P(0.3, "io", [-4, 10], [-12, 0], -2, sq=0.98, b={"torso": 7, "head": 8}, w=[44, -44, -58], o=REST),
                   P(0.7, "io", [-3, 8], [-10, 0], -2, b={"torso": 6, "head": 7}, w=[45, -43, -57], o=REST)),
    "protect": protect(P(0.35, "out", [-8, 8], [-20, -4], -3, b={"torso": -4, "head": -4}, w=[0, -46, -66], o=REST),
                       P(0.7, "io", [-6, 6], [-12, 0], -2, b={"torso": -3, "head": -3}, w=[1, -45, -65], o=REST)),
    "rouse": rouse(P(0.4, "out", [0, -2], [0, -4], -2, b={"torso": -5, "head": -10}, w=[-52, -84, -90], o=[80, 26]),
                   P(0.65, "io", [0, -2], None, -2, b={"torso": -5, "head": -10}, w=[-54, -87, -92], o=[80, 24])),
}, dyn={"smoke": "upright"})

# The Flower-Strewer: the near hand dips behind her, then throws; the basket hangs from the other and never tips. The petals
# are in the air only from the throw on.
THROW = lambda a, b: [[a, b, ["*petals"]]]
B = [92, 66]
put("flower_strewer", "foe_grip_caster", {
    "strike": C(0.62, 0.46, "bolt", P(0.32, "out", [-5, 3], None, -2, b={"torso": -6, "head": 3}, w=[132, 74], o=B),
                P(0.46, "lin", [8, 4], [10, 0], 3, b={"torso": 7, "head": 1}, w=[-4, -14], o=[104, 84]),
                P(0.7, "out", [5, 3], [7, 0], 2, b={"torso": 5, "head": 0}, w=[-14, -34], o=[100, 78]), hide=THROW(0.06, 0.42)),
    "heavy": C(0.95, 0.6, "bolt_big", P(0.3, "out", [-8, 4], None, -4, b={"torso": -10, "head": 4}, w=[150, 108], o=B),
               P(0.46, "io", [-9, 4], None, -5, b={"torso": -11, "head": 4}, w=[156, 116], o=B),
               P(0.6, "lin", [10, 6], [14, 0], 4, b={"torso": 11, "head": -2}, w=[2, -16], o=[112, 96]),
               P(0.8, "out", [7, 4], [11, 0], 3, b={"torso": 8, "head": -2}, w=[-22, -42], o=[106, 86]), hide=THROW(0.08, 0.54)),
    "sweep": C(0.95, 0.6, "bolt_big", P(0.4, "out", [-7, 4], None, -4, b={"torso": -9, "head": 4}, w=[140, 60], o=B),
               P(0.48, "lin", [-8, 4], None, -4, b={"torso": -10, "head": 4}, w=[144, 62], o=B),
               P(0.6, "lin", [9, 6], [12, 0], 3, b={"torso": 9, "head": 0}, w=[22, 6], o=[114, 100]),
               P(0.8, "out", [6, 5], [9, 0], 2, b={"torso": 6, "head": -1}, w=[-12, -26], o=[108, 88]), hide=THROW(0.08, 0.54)),
    "hex": hexed(P(0.4, "out", [-3, 1], [0, -5], b={"torso": -5, "head": -4}, w=[110, 40], o=B),
                 P(0.55, "snap", [5, 3], [6, -2], 2, b={"torso": 4, "head": -3}, w=[2, -46], o=[100, 78]),
                 P(0.78, "out", [4, 2], [4, 0], 1, b={"torso": 3, "head": -3}, w=[-4, -54], o=[98, 76]), hide=THROW(0.1, 0.5)),
    "guard": guard(P(0.3, "io", [-6, 8], [-12, 0], -3, sq=0.98, b={"torso": -5, "head": 8}, w=[64, -34], o=[84, 44]),
                   P(0.7, "io", [-5, 6], [-10, 0], -3, b={"torso": -4, "head": 7}, w=[66, -32], o=[85, 46])),
    "protect": protect(P(0.35, "out", [-8, 4], [-20, -4], -3, b={"torso": -5, "head": -4}, w=[14, -30], o=[88, 54]),
                       P(0.7, "io", [-6, 3], [-12, 0], -2, b={"torso": -4, "head": -3}, w=[16, -28], o=[89, 56])),
    "rouse": rouse(P(0.4, "out", [0, -3], [0, -6], -3, b={"torso": -7, "head": -8}, w=[6, -58], o=[86, 48]),
                   P(0.65, "io", [0, -3], None, -3, b={"torso": -7, "head": -8}, w=[3, -62], o=[86, 46])),
}, weapon="n", dyn={"basket": "plumb"})

# The Mole-Catcher: on one knee, both hands on the long spade, blade down. He levers it off the ground and stabs with it.
UPRIGHT = ["rest", "rest", "rest"]
put("mole_catcher", "foe_grip_polearm_rooted", {
    "strike": strike(P(0.34, "out", [-6, 0], b={"torso": -7, "head": 4}, w=[64, -4, 48]),
                     P(0.46, "lin", [10, 0], b={"torso": 9, "head": 2}, w=[26, -6, 10]),
                     P(0.7, "out", [8, 0], b={"torso": 7, "head": 2}, w=[32, 0, 14])),
    "heavy": heavy(P(0.3, "out", [-8, 0], b={"torso": -9, "head": 2}, w=[22, -46, 74]),
                   P(0.46, "io", [-9, 0], b={"torso": -10, "head": 2}, w=[19, -50, 70]),
                   P(0.6, "lin", [14, 0], b={"torso": 14, "head": 4}, w=[36, 6, 40]),
                   P(0.8, "out", [11, 0], b={"torso": 11, "head": 4}, w=[42, 12, 45])),
    "sweep": sweep(P(0.4, "out", [-8, 0], b={"torso": -10, "head": 4}, w=[58, -26, 97]),
                   P(0.48, "lin", [-8, 0], b={"torso": -11, "head": 4}, w=[58, -28, 99]),
                   P(0.6, "lin", [12, 0], b={"torso": 11, "head": 3}, w=[34, -4, 24]),
                   P(0.8, "out", [9, 0], b={"torso": 8, "head": 2}, w=[22, -22, 0])),
    "hex": hexed(P(0.4, "out", [-2, 0], b={"torso": -5, "head": -5}, w=[34, -38, 90]),
                 P(0.55, "snap", [3, 0], b={"torso": 4, "head": 4}, w=UPRIGHT),
                 P(0.78, "out", [2, 0], b={"torso": 2, "head": 2}, w=UPRIGHT)),
    "guard": guard(P(0.3, "io", [-4, 0], b={"torso": 5, "head": 7}, w=[58, -16, 89]),
                   P(0.7, "io", [-3, 0], b={"torso": 4, "head": 6}, w=[57, -16, 89])),
    "protect": protect(P(0.35, "out", [-5, 0], b={"torso": 2, "head": 4}, w=[38, -24, 86]),
                       P(0.7, "io", [-4, 0], b={"torso": 1, "head": 3}, w=[40, -22, 87])),
    "rouse": rouse(P(0.4, "out", b={"torso": -5, "head": -9}, w=[20, -44, 82]),
                   P(0.65, "io", b={"torso": -5, "head": -9}, w=[18, -47, 81])),
    "hit": C(0.42, None, None, P(0.14, "snap", b={"torso": -5, "head": -8}, w=UPRIGHT), P(0.45, "out", b={"torso": -2, "head": -3}, w=UPRIGHT), still=0.7),
    "hit_heavy": C(0.75, None, None, P(0.1, "snap", b={"torso": -8, "head": -13}, w=[52, -12, 86]), P(0.45, "io", b={"torso": 5, "head": 8}, w=[50, -14, 88]), P(0.72, "out", b={"torso": 2}, w=UPRIGHT)),
    "death": death(1.2, P(0.0, "lin", b={"torso": 0}), P(0.2, "snap", b={"torso": -7, "head": -12}, w=UPRIGHT),
                   P(0.55, "io", b={"torso": 14, "head": 18}, w=[56, 6, 66]),
                   P(1.0, "in", b={"torso": 28, "head": 26}, w=[62, 34, 28])),
}, grips=[{"prop": "spade", "side": "f", "slide": True}], floor_free=["spade"])

# The Scarecrow hangs on its stake, and the stake stays in the earth: it bends about its foot and the arms come down.
put("scarecrow", "foe_coil_rooted", {
    "strike": C(0.75, 0.52, "melee", P(0.4, "out", [-8, 0], b={"torso": -5, "head": -8, "arm_f": -58, "arm_n": -8}),
                P(0.52, "snap", [18, 6], b={"torso": 8, "head": 10, "arm_f": 26, "arm_n": 24}),
                P(0.76, "out", [12, 4], b={"torso": 5, "head": 6, "arm_f": 18, "arm_n": 14}), still=0.85),
    "heavy": C(0.95, 0.6, "melee", P(0.45, "out", [-12, 0], b={"torso": -8, "head": -12, "arm_f": -72, "arm_n": 60}),
               P(0.6, "snap", [28, 10], b={"torso": 13, "head": 14, "arm_f": 36, "arm_n": 92}),
               P(0.82, "out", [20, 7], b={"torso": 9, "head": 8, "arm_f": 25, "arm_n": 70}), still=0.88),
    "sweep": C(0.95, 0.55, "melee", P(0.35, "out", [-10, 0], b={"torso": -7, "head": -8, "arm_f": -48, "arm_n": -14}),
               P(0.55, "snap", [22, 8], b={"torso": 10, "head": 10, "arm_f": 30, "arm_n": 40}),
               P(0.78, "out", [12, 4], b={"torso": 5, "head": 5, "arm_f": 4, "arm_n": 16}), still=0.85),
}, planted={"pole": [384, 507]}, lift_in=[], dyn={"crow": "plumb"})

# ------------------------------------------------------------------ the Black Pyre
# The Censer Deacon: the censer flies out on its chain and hangs plumb again (its key: - swings it toward the heroes); the
# incense boat is kept level.
BOAT = [74, 78]
put("censer_deacon", "foe_grip_caster", {
    "strike": C(0.62, 0.46, "bolt", P(0.32, "out", [-5, 3], None, -2, b={"torso": -5, "head": -2}, w=[100, 14], o=BOAT),
                P(0.46, "lin", [7, 4], [9, 0], 2, b={"torso": 5, "head": 2}, w=[38, -14], o=[84, 74]),
                P(0.58, "out", [6, 4], [8, 0], 2, b={"torso": 5, "head": 2}, w=[40, -12], o=[82, 74]),
                P(0.8, "io", [3, 2], [4, 0], 1, b={"torso": 2, "head": 1}, w=[62, -20], o=BOAT), *swing("censer", (0.26, 30), (0.38, -60), (0.5, -78), (0.62, -40), (0.8, 6), (1, 0))),
    "heavy": C(0.95, 0.6, "bolt_big", P(0.3, "out", [-7, 4], None, -3, b={"torso": -8, "head": -5}, w=[112, 8], o=BOAT),
               P(0.46, "io", [-8, 4], None, -4, b={"torso": -9, "head": -5}, w=[118, 14], o=BOAT),
               P(0.6, "lin", [9, 6], [13, 0], 3, b={"torso": 8, "head": 3}, w=[26, -22], o=[90, 72]),
               P(0.72, "out", [8, 5], [12, 0], 3, b={"torso": 8, "head": 3}, w=[24, -26], o=[88, 72]),
               P(0.88, "io", [4, 3], [6, 0], 1, b={"torso": 3, "head": 1}, w=[56, -22], o=BOAT), *swing("censer", (0.36, 50), (0.44, 54), (0.54, -72), (0.62, -100), (0.72, -60), (0.86, 8), (1, 0))),
    "sweep": C(0.95, 0.6, "bolt_big", P(0.4, "out", [-7, 5], None, -3, b={"torso": -8, "head": -3}, w=[124, 40], o=BOAT),
               P(0.48, "lin", [-7, 5], None, -3, b={"torso": -9, "head": -3}, w=[126, 44], o=BOAT),
               P(0.6, "lin", [8, 6], [11, 0], 3, b={"torso": 8, "head": 3}, w=[44, 6], o=[88, 74]),
               P(0.74, "out", [6, 5], [9, 0], 2, b={"torso": 6, "head": 2}, w=[20, -30], o=[86, 74]),
               P(0.9, "io", [3, 3], [5, 0], 1, b={"torso": 2, "head": 1}, w=[56, -24], o=BOAT), *swing("censer", (0.36, 50), (0.44, 56), (0.54, -60), (0.64, -90), (0.74, -60), (0.88, 8), (1, 0))),
    "hex": hexed(P(0.4, "out", [-2, 1], [0, -4], b={"torso": -4, "head": -6}, w=[84, -32], o=[52, -10]),
                 P(0.55, "snap", [4, 4], [6, -2], 2, b={"torso": 3, "head": 0}, w=[72, -30], o=[28, -22]),
                 P(0.78, "out", [3, 3], [4, 0], b={"torso": 2, "head": 0}, w=[76, -30], o=[34, -16]), *swing("censer", (0.3, 14), (0.5, -26), (0.74, 8), (1, 0))),
    "guard": guard(P(0.3, "io", [-5, 7], [-12, 0], -2, sq=0.985, b={"torso": 4, "head": 8}, w=[66, -40], o=[80, 60]),
                   P(0.7, "io", [-4, 5], [-10, 0], -2, b={"torso": 3, "head": 7}, w=[68, -39], o=[80, 62]), *swing("censer", (0.3, -8), (0.6, 4))),
    "protect": protect(P(0.35, "out", [-7, 4], [-20, -3], -2, b={"torso": -3, "head": -2}, w=[46, -34], o=BOAT),
                       P(0.7, "io", [-5, 3], [-12, 0], -1, b={"torso": -2, "head": -2}, w=[49, -33], o=BOAT), *swing("censer", (0.35, -10), (0.7, 4))),
    "rouse": rouse(P(0.4, "out", [0, -2], [0, -4], -2, b={"torso": -4, "head": -9}, w=[30, -56], o=[66, 40]),
                   P(0.65, "io", [0, -2], None, -2, b={"torso": -4, "head": -9}, w=[28, -58], o=[66, 38]), *swing("censer", (0.4, -12), (0.65, 6))),
}, weapon="n", dyn={"censer": CHAIN, "boat": "upright"})

# The Ash Penitent: the scourge comes over his own back and its chains fly out ahead of it. They never hang lower than the floor.
put("ash_penitent", "foe_grip_onehand", {
    "strike": strike(P(0.34, "out", [-6, 5], None, -2, b={"torso": -5, "head": -4}, w=[-128, -62, -150], o=REST),
                     P(0.46, "lin", [9, 6], [26, 0], 3, b={"torso": 4, "head": 4}, w=[-34, -14, -8], o=[84, 100]),
                     P(0.6, "out", [8, 6], [24, 0], 3, b={"torso": 4, "head": 4}, w=[-26, -6, 0], o=[82, 98]),
                     P(0.8, "io", [4, 3], [14, 0], 1, b={"torso": 2, "head": 2}, w=[-60, -30, -50], o=REST), *swing("tails", (0.26, 24), (0.38, -50), (0.48, -84), (0.6, -40), (0.8, 6), (1, 0))),
    "heavy": heavy(P(0.3, "out", [-9, 5], None, -4, sq=1.01, b={"torso": -8, "head": -8}, w=[-126, -84, -176], o=REST),
                   P(0.46, "io", [-10, 5], None, -5, sq=1.01, b={"torso": -9, "head": -8}, w=[-128, -90, -182], o=REST),
                   P(0.6, "lin", [13, 6], [38, 0], 4, b={"torso": 6, "head": 4}, w=[-24, -4, 4], o=[88, 108]),
                   P(0.74, "out", [11, 6], [34, 0], 3, b={"torso": 6, "head": 5}, w=[-16, 2, 10], o=[86, 106]),
                   P(0.88, "io", [6, 4], [20, 0], 2, b={"torso": 3, "head": 2}, w=[-56, -26, -40], o=REST), *swing("tails", (0.36, 38), (0.44, 44), (0.54, -70), (0.62, -96), (0.74, -44), (0.88, 6), (1, 0))),
    "sweep": sweep(P(0.4, "out", [-9, 6], None, -4, b={"torso": -8, "head": -4}, w=[-134, -100, -190], o=REST),
                   P(0.48, "lin", [-9, 6], None, -4, b={"torso": -9, "head": -4}, w=[-136, -104, -194], o=REST),
                   P(0.6, "lin", [11, 6], [18, 0], 4, b={"torso": 5, "head": 4}, w=[-44, -20, -14], o=[88, 106]),
                   P(0.74, "out", [9, 6], [16, 0], 3, b={"torso": 4, "head": 4}, w=[-18, 4, 12], o=[86, 104]),
                   P(0.9, "io", [5, 3], [9, 0], 1, b={"torso": 2, "head": 2}, w=[-58, -28, -44], o=REST), *swing("tails", (0.36, 42), (0.44, 48), (0.54, -60), (0.64, -92), (0.76, -50), (0.9, 6), (1, 0))),
    "hex": hexed(P(0.4, "out", [-2, 2], [0, -3], b={"torso": -5, "head": -10}, w=UPRIGHT, o=[30, -20]),
                 P(0.55, "snap", [5, 4], [8, -2], 2, b={"torso": 3, "head": -3}, w=UPRIGHT, o=[6, -14]),
                 P(0.78, "out", [4, 3], [4, 0], b={"torso": 2, "head": -3}, w=UPRIGHT, o=[12, -8])),
    "guard": guard(P(0.3, "io", [-4, 9], [-12, 0], -1, sq=0.985, b={"torso": 6, "head": 8}, w=[-118, -36, -132], o=[62, 40]),
                   P(0.7, "io", [-3, 7], [-10, 0], -1, b={"torso": 5, "head": 7}, w=[-118, -37, -133], o=[63, 42])),
    "protect": protect(P(0.35, "out", [-8, 7], [-20, -4], -2, b={"torso": -3, "head": -5}, w=[-112, -40, -130], o=[34, 18]),
                       P(0.7, "io", [-6, 5], [-12, 0], -1, b={"torso": -2, "head": -4}, w=[-114, -40, -131], o=[36, 20])),
    "rouse": rouse(P(0.4, "out", [0, -2], [0, -4], -2, b={"torso": -7, "head": -12}, w=[-108, -70, -110], o=[74, 84]),
                   P(0.65, "io", [0, -2], None, -2, b={"torso": -7, "head": -12}, w=[-106, -72, -108], o=[74, 82])),
    "death": death(1.2, P(0.0, "lin"), P(0.2, "snap", [-4, 10], [-8, 0], -3, b={"torso": -5, "head": -12}, w=[-120, -50, -140]),
                   P(0.55, "io", [4, 28], None, 1, b={"torso": 14, "head": 14}, w=[-50, 0, -20], o=[80, 70]),
                   P(1.0, "in", [8, 46], None, 3, sq=0.94, b={"torso": 24, "head": 22}, w=[34, 44, 26], o=[70, 50]), *swing("tails", (0.2, 16), (0.5, -30), (0.8, -50), (1, -46))),
}, dyn={"tails": CHAIN})

# The Pyre-Bearer: the load is the blow. He crouches under it, then bows and the whole burning stack goes over his head at them;
# the frame turns about its foot on his loins (frame: + tips it forward).
put("faggot_bearer", "foe_grip_load", {
    "strike": strike(P(0.34, "out", [-8, 12], [-6, 0], -2, b={"torso": -7, "head": 8, "frame": -3, "load_top": -2}),
                     P(0.46, "lin", [14, 10], [26, 0], 3, b={"torso": 11, "head": -6, "frame": 33, "load_top": 4}),
                     P(0.6, "out", [12, 10], [24, 0], 2, b={"torso": 10, "head": -5, "frame": 28, "load_top": -3}),
                     P(0.8, "io", [6, 6], [14, 0], 1, b={"torso": 4, "head": -2, "frame": 6, "load_top": 1})),
    "heavy": heavy(P(0.3, "out", [-12, 20], [-8, 0], -3, sq=0.985, b={"torso": -10, "head": 10, "frame": -4, "load_top": -2}),
                   P(0.46, "io", [-13, 22], [-8, 0], -3, sq=0.985, b={"torso": -11, "head": 11, "frame": -5, "load_top": -3}),
                   P(0.6, "lin", [20, 20], [36, 0], 4, b={"torso": 17, "head": -8, "frame": 52, "load_top": 7}),
                   P(0.7, "out", [17, 20], [32, 0], 3, b={"torso": 16, "head": -8, "frame": 45, "load_top": -4}),
                   P(0.86, "io", [8, 10], [18, 0], 1, b={"torso": 6, "head": -3, "frame": 10, "load_top": 1})),
    "sweep": sweep(P(0.4, "out", [-12, 14], None, -4, b={"torso": -13, "head": 8, "frame": -4, "load_top": -3}),
                   P(0.48, "lin", [-12, 14], None, -4, b={"torso": -14, "head": 8, "frame": -5, "load_top": -3}),
                   P(0.6, "lin", [16, 14], [18, 0], 4, b={"torso": 14, "head": -7, "frame": 42, "load_top": 6}),
                   P(0.72, "out", [13, 13], [16, 0], 3, b={"torso": 12, "head": -6, "frame": 46, "load_top": -3}),
                   P(0.88, "io", [6, 7], [8, 0], 1, b={"torso": 5, "head": -2, "frame": 8, "load_top": 1})),
    "guard": guard(P(0.3, "io", [-4, 18], [-6, 0], 1, sq=0.98, b={"torso": 8, "head": 8, "frame": -2}), P(0.7, "io", [-3, 16], [-6, 0], 1, b={"torso": 7, "head": 7, "frame": -2})),
    # the knees go and the load comes down over him
    "death": death(1.2, P(0.0, "lin"), P(0.18, "snap", [-6, 10], [-8, 0], -2, b={"torso": -6, "head": -10, "frame": -4}),
                   P(0.5, "io", [2, 46], None, 0, b={"torso": 10, "head": 12, "frame": 6, "cord_1": 12, "cord_2": -12}),
                   P(0.78, "in", [4, 96], None, 1, b={"torso": 20, "head": 26, "frame": 47, "load_top": 6, "cord_1": 28, "cord_2": -28}),
                   P(0.86, "out", [4, 91], None, 1, b={"torso": 19, "head": 24, "frame": 42, "load_top": -4, "cord_1": 27, "cord_2": -27}),
                   P(1.0, "in", [4, 96], None, 1, b={"torso": 21, "head": 27, "frame": 50, "load_top": 2, "cord_1": 28, "cord_2": -28})),
}, floor_free=["frame", "load_top", "cord_1", "cord_2"])

# The Pyre Knight: his shield is a door of the pyre and stands where he set it. The mace comes round in front of it.
OVER = lambda a, b: [[a, b, {"*mace": 60, "*upperarm_n": 61, "*forearm_n": 62.05, "*hand_n": 63}]]
put("pyre_knight", "foe_grip_shield", {
    "strike": strike(P(0.34, "out", [-7, 3], None, -1, b={"torso": -5, "head": 2}, w=[-150, -108, -100]),
                     P(0.46, "lin", [16, 4], [6, 0], 2, b={"torso": 9, "head": 2}, w=[6, -8, 12]),
                     P(0.7, "out", [13, 4], [5, 0], 1, b={"torso": 7, "head": 2}, w=[22, 8, 34]), z=OVER(0.38, 0.9)),
    "heavy": heavy(P(0.3, "out", [-11, 3], None, -2, sq=1.01, b={"torso": -9, "head": -4}, w=[-138, -120, -150]),
                   P(0.46, "io", [-12, 3], None, -2, sq=1.01, b={"torso": -10, "head": -5}, w=[-136, -124, -156]),
                   P(0.6, "lin", [24, 8], [8, 0], 2, b={"torso": 14, "head": 2}, w=[14, 2, 30]),
                   P(0.8, "out", [19, 7], [6, 0], 1, b={"torso": 11, "head": 2}, w=[34, 24, 56]), z=OVER(0.5, 0.93)),
    "sweep": sweep(P(0.4, "out", [-10, 3], None, -2, b={"torso": -13, "head": -2}, w=[172, 160, -160]),
                   P(0.48, "lin", [-10, 3], None, -2, b={"torso": -14, "head": -2}, w=[174, 162, -158]),
                   P(0.6, "lin", [19, 5], [7, 0], 2, b={"torso": 14, "head": 2}, w=[12, -2, 0]),
                   P(0.8, "out", [14, 4], [5, 0], 1, b={"torso": 10, "head": 2}, w=[30, 14, 20]), z=OVER(0.54, 0.93)),
    "guard": guard(P(0.3, "io", [8, 10], [3, 0], 1, sq=0.985, b={"torso": 5, "head": 8}, w=[176, -96, -70]),
                   P(0.7, "io", [7, 8], [3, 0], 1, b={"torso": 4, "head": 7}, w=[176, -96, -70])),
    "death": death(1.2, P(0.0, "lin"), P(0.18, "snap", [-6, 8], None, -1, b={"torso": -8, "head": -10}, w=[-170, -100, -90]),
                   P(0.5, "io", [-8, 40], None, 0, b={"torso": 10, "head": 14}, w=[120, 40, 40]),
                   P(0.8, "in", [-12, 84], None, 0, b={"torso": 17, "head": 26}, w=[96, 70, 62]),
                   P(0.88, "out", [-12, 80], None, 0, b={"torso": 16, "head": 24}, w=[97, 72, 64]),
                   P(1.0, "in", [-12, 84], None, 0, b={"torso": 18, "head": 28}, w=[96, 70, 62])),
}, planted={"shield": [126, 642]}, lift_in=["protect", "rouse"])

# The Recanter: the brand is gripped in both fists and driven at them flame first.
put("recanter", "foe_grip_load", {
    "strike": strike(P(0.34, "out", [-8, 5], [-4, 0], -2, b={"torso": -7, "head": 4}, w=[104, -8, -92]),
                     P(0.46, "lin", [12, 8], [28, 0], 3, b={"torso": 8, "head": 3}, w=[40, -4, -22]),
                     P(0.7, "out", [10, 7], [24, 0], 2, b={"torso": 6, "head": 2}, w=[46, 0, -28])),
    "heavy": heavy(P(0.3, "out", [-10, 4], [-4, 0], -3, sq=1.01, b={"torso": -10, "head": 0}, w=[60, -58, -112]),
                   P(0.46, "io", [-11, 4], [-4, 0], -4, sq=1.01, b={"torso": -11, "head": 0}, w=[57, -62, -118]),
                   P(0.6, "lin", [17, 13], [36, 0], 4, b={"torso": 13, "head": 3}, w=[46, 8, -4]),
                   P(0.8, "out", [13, 11], [30, 0], 3, b={"torso": 10, "head": 3}, w=[54, 14, 0])),
    "sweep": sweep(P(0.4, "out", [-9, 7], None, -3, b={"torso": -12, "head": 4}, w=[116, 6, -116]),
                   P(0.48, "lin", [-9, 7], None, -3, b={"torso": -13, "head": 4}, w=[118, 6, -118]),
                   P(0.6, "lin", [13, 9], [18, 0], 3, b={"torso": 11, "head": 3}, w=[40, -6, -16]),
                   P(0.8, "out", [10, 8], [14, 0], 2, b={"torso": 8, "head": 2}, w=[36, -20, -46])),
}, grips=[{"prop": "candle", "side": "f", "slide": True}], dyn={"rosary": "plumb"})

# The Scold: neck and wrists are in one board, so the board is the weapon: heaved up with the head and brought down on them.
put("scold", "foe_grip_load", {
    "strike": strike(P(0.34, "out", [-9, 6], [-6, 0], -3, b={"torso": -11, "head": -14}),
                     P(0.46, "lin", [15, 10], [30, 0], 4, b={"torso": 12, "head": 13}),
                     P(0.7, "out", [12, 9], [25, 0], 3, b={"torso": 9, "head": 9})),
    "heavy": heavy(P(0.3, "out", [-12, 8], [-8, 0], -4, sq=0.99, b={"torso": -15, "head": -20}),
                   P(0.46, "io", [-13, 8], [-8, 0], -5, sq=0.99, b={"torso": -16, "head": -23}),
                   P(0.6, "lin", [20, 16], [38, 0], 5, b={"torso": 18, "head": 20}),
                   P(0.8, "out", [15, 13], [31, 0], 3, b={"torso": 13, "head": 14})),
    "sweep": sweep(P(0.4, "out", [-12, 10], None, -4, b={"torso": -16, "head": 2}),
                   P(0.48, "lin", [-12, 10], None, -4, b={"torso": -17, "head": 2}),
                   P(0.6, "lin", [18, 10], [22, 0], 5, b={"torso": 16, "head": -4}),
                   P(0.8, "out", [13, 8], [17, 0], 3, b={"torso": 11, "head": -2})),
}, grips=[{"prop": "fiddle", "side": "n"}, {"prop": "fiddle", "side": "f"}], dyn={"bell": "plumb", "chain": "plumb"})

# The Unburnt Inquisitor: the brand strikes, the book stays at his breast (once it lay on his own mitre), the cope keeps to the floor.
put("unburnt_inquisitor", "foe_grip_caster", {
    "strike": C(0.62, 0.46, "bolt", P(0.34, "out", [-4, 3], None, -1, b={"torso": -4, "head": -2}, w=[74, -84, -98], o=REST),
                P(0.46, "lin", [6, 4], [9, 0], 2, b={"torso": 4, "head": 2}, w=[4, -8, -14], o=REST),
                P(0.7, "out", [4, 3], [7, 0], 1, b={"torso": 3, "head": 1}, w=[12, -2, -6], o=REST)),
    "heavy": C(0.95, 0.6, "bolt_big", P(0.3, "out", [-5, 2], [0, -3], -2, sq=1.01, b={"torso": -5, "head": -6}, w=[-20, -84, -112], o=REST),
               P(0.46, "io", [-6, 2], [0, -3], -3, sq=1.01, b={"torso": -6, "head": -7}, w=[-22, -88, -118], o=REST),
               P(0.6, "lin", [8, 6], [12, 0], 3, b={"torso": 6, "head": 2}, w=[8, -4, -6], o=[84, -20]),
               P(0.8, "out", [6, 4], [10, 0], 2, b={"torso": 4, "head": 2}, w=[22, 8, 0], o=[86, -24])),
    "sweep": C(0.95, 0.6, "bolt_big", P(0.4, "out", [-6, 4], None, -3, b={"torso": -7, "head": -4}, w=[96, -100, -130], o=REST),
               P(0.48, "lin", [-6, 4], None, -3, b={"torso": -8, "head": -4}, w=[98, -102, -134], o=REST),
               P(0.6, "lin", [8, 6], [10, 0], 3, b={"torso": 6, "head": 3}, w=[16, 0, -10], o=REST),
               P(0.8, "out", [6, 5], [8, 0], 2, b={"torso": 4, "head": 2}, w=[-4, -30, -40], o=REST)),
    "hex": hexed(P(0.4, "out", [-2, 0], [0, -5], b={"torso": -4, "head": -7}, w=[24, -72, -96], o=[96, -36]),
                 P(0.55, "snap", [4, 3], [6, -2], 2, b={"torso": 3, "head": -1}, w=[20, -70, -92], o=[54, -22]),
                 P(0.78, "out", [3, 2], [4, 0], 1, b={"torso": 2, "head": -1}, w=[22, -70, -93], o=[60, -22])),
    "protect": protect(P(0.35, "out", [-7, 4], [-20, -3], -2, b={"torso": -3, "head": -3}, w=[8, -52, -84], o=REST),
                       P(0.7, "io", [-5, 3], [-12, 0], -1, b={"torso": -2, "head": -2}, w=[10, -51, -83], o=REST)),
    "rouse": rouse(P(0.4, "out", [0, -2], [0, -5], -2, b={"torso": -5, "head": -8}, w=[-24, -76, -92], o=[84, -38]),
                   P(0.65, "io", [0, -2], None, -2, b={"torso": -5, "head": -8}, w=[-26, -79, -92], o=[84, -39])),
    # he does not crumple: he goes over whole, like a statue off its plinth, and lies on his face
    "death": death(1.2, P(0.0, "lin"), P(0.18, "snap", None, [-8, 0], -5, b={"head": -8}, w=[10, -76, -96], o=REST),
                   P(0.45, "in", None, [0, 0], 10, b={"head": 4}, w=[2, -40, -60], o=[84, -10]),
                   P(0.82, "in", None, [6, 0], 78, b={"head": -6}, w=[12, 2, -6], o=[30, 10]),
                   P(0.89, "out", None, [6, 0], 74, b={"head": -3}, w=[10, 0, -8], o=[30, 10]),
                   P(1.0, "in", None, [6, 0], 79, b={"head": -7}, w=[12, 2, -4], o=[30, 10]), off_floor=True, plant=False),
}, floor=[], floor_free=["skirt", "cope", "pelvis", "torso"], dyn={"skirt": STILL, "cope": STILL})

# ------------------------------------------------------------------ beasts that die: down on the belly, their legs folding under them
def spread_death(key, belly, fore, hind, head, tail=1.0, dur=1.5, lean=0.0, jaw=12, extra=None):
    """The body sinks by `belly` (rig px) and the legs fold: the elbows go down and the forelegs slide out ahead, the haunch
    closes with hock and foot on the floor. fore and hind are the directions of the three bones of a leg in the end, on screen
    (180 toward the heroes, 90 down, 0 behind). How far they have turned is worked out here from the rig at each step, so that
    knee, hock or hoof, whichever is lowest, keeps to the floor and never goes through it. head: {bone: turn}."""
    from math import cos, sin, radians, degrees, atan2
    rig = json.load(open(os.path.join(OUT, "..", "rigs_li", key + ".json")))
    B, G = rig["bones"], rig["ground"]
    legs = {}
    for l in ("leg_fn", "leg_ff", "leg_hn", "leg_hf"):
        P0 = [B[f"{l}_{i}"]["pivot"] for i in (1, 2, 3)]
        hull = []                                                        # the outline of the last bone, hoof and all, from its joint
        for x in rig["layers"]:
            if x["bone"] == l + "_3" and "_rim" not in x["name"]:
                al = Image.open(os.path.join(OUT, "..", "..", "assets", "art", "rigs_li", key, x["name"] + ".webp")).getchannel("A").resize((max(1, round(x["size"][0] / 2)), max(1, round(x["size"][1] / 2))))
                hull += [(x["pos"][0] + 2 * i - P0[2][0], x["pos"][1] + 2 * j - P0[2][1]) for j in range(al.height) for i in range(al.width) if al.getpixel((i, j)) > 128 and (i % 3 == 0 or j == al.height - 1)]
        toe = max(hull, key=lambda p: p[1])
        seg = [(P0[i + 1][0] - P0[i][0], P0[i + 1][1] - P0[i][1]) for i in range(2)] + [toe]
        legs[l] = {"y": P0[0][1], "len": [(a * a + b * b) ** 0.5 for a, b in seg[:2]], "dir": [degrees(atan2(b, a)) for a, b in seg], "hull": hull}
    T = [(0.0, 0.0), (0.12, -0.02), (0.22, 0.1), (0.3, 0.26), (0.38, 0.5), (0.46, 0.76), (0.54, 0.95), (0.6, 1.0), (0.68, 0.965), (0.78, 1.0), (1.0, 1.0)]
    keys = []
    for t, d in T:
        b = {}
        for l, L in legs.items():
            f = l[4] == "f"
            goal = [g + (5 if l[5] == "f" else 0) for g in (fore if f else hind)]
            y = L["y"] + belly * max(d, 0.0)
            u = lambda s: [a + (g - a) * s for a, g in zip(L["dir"], goal)]
            def foot(s):
                q = u(s)
                r = radians(q[2] - L["dir"][2])
                knee = y + L["len"][0] * sin(radians(q[0]))
                hock = knee + L["len"][1] * sin(radians(q[1]))
                return max(knee + 14, hock + 10, hock + max(px * sin(r) + py * cos(r) for px, py in L["hull"]))
            lo, hi = 0.0, 1.3
            for _ in range(30):                                          # the least spread at which the hoof is not below the floor
                m = (lo + hi) / 2
                lo, hi = (m, hi) if foot(m) > G + 3 else (lo, m)
            v = u(hi)
            turn = [v[i] - L["dir"][i] for i in range(3)]
            for i in range(3):
                b[f"{l}_{i + 1}"] = round(-(turn[i] - (turn[i - 1] if i else 0)), 1)
        keys.append(P(t, "lin", b=b, drop=round(max(d, 0.0), 3)))
    H = lambda k: {n: round(v * k, 1) for n, v in head.items()}
    keys += [P(0.12, "snap", None, [-10, 0], g={"jaw": 16, "tail": 12}, b=H(-0.35)), P(0.36, "io", None, [0, 0], lean * 1.6, g={"jaw": 6, "tail": 4, "tail_fall": 0.3 * tail}, b=H(-0.1)),
             P(0.62, "in", None, [3, 0], lean, g={"jaw": jaw, "tail": 0, "tail_fall": 0.8 * tail}, b=H(0.45)), P(0.7, "out", None, [3, 0], lean, g={"jaw": jaw * 0.7, "tail_fall": 0.9 * tail}, b=H(0.38)),
             P(1.0, "in", None, [3, 0], lean, g={"jaw": jaw, "tail_fall": tail}, b=H(1.0))]
    if extra:
        keys += extra
    keys.sort(key=lambda k: k["t"])
    return death(dur, *keys, plant=False, free=True)


put("spore_deer", "foe_beast", {"death": spread_death("spore_deer", 158, (58, 160, 176), (122, 20, 168), {"neck": 26, "head": -4})}, belly=158, floor_free=["spine_1", "spine_2"])
MOTHER = json.loads(json.dumps(ruler_motions.R["antlered_mother"]))
MOTHER.pop("base", None)
MOTHER["death"] = spread_death("antlered_mother", 236, (58, 160, 176), (122, 20, 168), {"neck": 20, "head": 2})
# the neck gives a little and the head does the rest: bent further, the mane at its root stood up off the withers
MOTHER["gore"] = C(1.2, 0.64, "melee", P(0.4, "out", None, [-20, 0], 1, b={"neck": 11, "head": 22}, g={"tail": 10}), P(0.5, "lin", None, [-22, 0], 1, b={"neck": 12, "head": 24}),
                   P(0.64, "in", None, [70, 0], 2, b={"neck": 15, "head": 38}, g={"tail": -14}), P(0.84, "out", None, [48, 0], 1, b={"neck": 9, "head": 22}), still=0.9)
put("antlered_mother", "foe_beast", MOTHER, belly=236, floor_free=["spine_1", "spine_2"])
put("charred_destrier", "foe_beast", {"death": spread_death("charred_destrier", 206, (70, 164, 176), (124, 20, 168), {"neck": 64, "head": -14}, tail=0.8, extra=swing("reins", (0.1, 0), (0.24, -20), (0.4, -44), (0.6, -54), (1.0, -70)))}, belly=206, floor_free=["spine_1", "spine_2", "reins"], dyn={"reins": CHAIN})
put("cinder_hound", "foe_beast", {"death": spread_death("cinder_hound", 152, (150, 176, 180), (138, 22, 168), {"neck": -35, "head": 3}, tail=0.8, jaw=2)}, belly=152, floor_free=["spine_1", "spine_2"])
put("rift_hound", "foe_beast", {"death": spread_death("rift_hound", 166, (152, 176, 180), (140, 24, 168), {"neck": 14, "head": 2}, tail=0.8)}, belly=166, floor_free=["spine_1", "spine_2"])

# ------------------------------------------------------------------ the Torn Sky
# The Porter of Heaven: the key rests on his shoulder and comes down from there. The arm keeps below his chin, so his face is never behind it.
put("porter_of_heaven", "foe_grip_shield", {
    "strike": strike(P(0.34, "out", [-6, 3], None, -2, b={"torso": -5, "head": 2}, w=[104, -34, -146]),
                     P(0.46, "lin", [10, 3], [24, 0], 3, b={"torso": 6, "head": 3}, w=[34, 8, 2]),
                     P(0.7, "out", [8, 3], [20, 0], 2, b={"torso": 5, "head": 2}, w=[44, 18, 24])),
    "heavy": heavy(P(0.3, "out", [-10, 3], None, -4, sq=1.01, b={"torso": -9, "head": -4}, w=[110, -46, -168]),
                   P(0.46, "io", [-11, 3], None, -4, sq=1.01, b={"torso": -10, "head": -5}, w=[112, -48, -174]),
                   P(0.6, "lin", [16, 5], [34, 0], 5, b={"torso": 11, "head": 4}, w=[42, 18, 26]),
                   P(0.8, "out", [12, 4], [28, 0], 3, b={"torso": 8, "head": 3}, w=[58, 34, 46])),
    "sweep": sweep(P(0.4, "out", [-10, 3], None, -4, b={"torso": -12, "head": -2}, w=[124, 20, -168]),
                   P(0.48, "lin", [-10, 3], None, -4, b={"torso": -13, "head": -2}, w=[126, 22, -172]),
                   P(0.6, "lin", [14, 4], [16, 0], 4, b={"torso": 12, "head": 4}, w=[38, 14, 8]),
                   P(0.8, "out", [10, 3], [12, 0], 2, b={"torso": 9, "head": 3}, w=[34, 4, -8])),
    "hex": hexed(P(0.4, "out", [-2, 2], [0, -4], sq=1.01, b={"torso": -4, "head": -5}, w=[52, -40, -94]),
                 P(0.55, "snap", [4, 3], [6, -2], 2, b={"torso": 3, "head": -1}, w=[46, -30, -74]),
                 P(0.78, "out", [3, 3], [3, 0], b={"torso": 2, "head": -1}, w=[48, -30, -78])),
    "guard": guard(P(0.3, "io", [-2, 3], [-4, 0], 1, sq=0.98, b={"torso": 6, "head": 8}, w=[82, -32, -136], g={"oreach": 8}),
                   P(0.7, "io", [-2, 3], [-4, 0], 1, b={"torso": 5, "head": 7}, w=[82, -32, -136], g={"oreach": 7})),
    "rouse": rouse(P(0.4, "out", [0, -2], [0, -4], -2, b={"torso": -4, "head": -8}, w=[44, -42, -88]),
                   P(0.65, "io", [0, -2], None, -2, b={"torso": -4, "head": -8}, w=[42, -44, -86])),
    "death": BASE["porter_of_heaven"]["death"],
})

# The Skywreck Knight: the sword is melted to his hand; raised, it stands before his visor and the elbow keeps its bend.
put("skywreck_knight", "foe_grip_polearm", {
    "guard": guard(P(0.3, "io", [-4, 8], [-12, 0], -2, sq=0.985, b={"torso": 6, "head": 6}, w=[74, -14, -62]),
                   P(0.7, "io", [-3, 6], [-10, 0], -2, b={"torso": 5, "head": 5}, w=[75, -13, -60])),
    "protect": protect(P(0.35, "out", [-8, 7], [-20, -4], -3, b={"torso": -4, "head": -4}, w=[64, -14, -50]),
                       P(0.7, "io", [-6, 5], [-12, 0], -2, b={"torso": -3, "head": -3}, w=[66, -13, -48])),
    "hex": hexed(P(0.4, "out", [-2, 1], [0, -4], sq=1.01, b={"torso": -5, "head": -7}, w=[62, -34, -76]),
                 P(0.55, "snap", [4, 5], [6, 0], 2, b={"torso": 4, "head": 1}, w=[58, -16, -34]),
                 P(0.78, "out", [3, 4], [4, 0], b={"torso": 2}, w=[60, -14, -30])),
    # wound up beside the visor, not over the crest: the shoulder and elbow plates open when the arm goes higher
    "heavy": heavy(P(0.3, "out", [-8, 6], None, -4, sq=1.01, b={"torso": -9, "head": -4}, w=[52, -52, -116]),
                   P(0.46, "io", [-9, 6], None, -5, sq=1.01, b={"torso": -10, "head": -5}, w=[50, -56, -124]),
                   P(0.6, "lin", [16, 14], [34, 0], 5, b={"torso": 11, "head": 5}, w=[34, 4, 24]),
                   P(0.8, "out", [12, 12], [28, 0], 3, b={"torso": 8, "head": 4}, w=[48, 20, 40])),
    "sweep": sweep(P(0.4, "out", [-10, 9], None, -4, b={"torso": -13, "head": -3}, w=[128, 96, 172]),
                   P(0.48, "lin", [-10, 9], None, -4, b={"torso": -14, "head": -3}, w=[130, 98, 174]),
                   P(0.6, "lin", [14, 12], [16, 0], 4, b={"torso": 12, "head": 4}, w=[34, -2, 4]),
                   P(0.8, "out", [10, 10], [12, 0], 2, b={"torso": 9, "head": 3}, w=[32, -16, -14])),
    "rouse": rouse(P(0.4, "out", [0, -2], [0, -4], -2, b={"torso": -4, "head": -7}, w=[46, -34, -72]),
                   P(0.65, "io", [0, -2], None, -2, b={"torso": -4, "head": -7}, w=[44, -36, -74])),
})

# The Putto looses: the arrow leaves the string and is gone; the drawn string (its own bone's layer) goes with it.
PUTTO = dict(BASE["putto"])
PUTTO.pop("base", None)
for _c in ("shoot", "strike", "heavy", "sweep"):
    _sh = PUTTO[_c]
    for _k in _sh["keys"]:
        _k.pop("s", None)
    _sh["keys"] += [P(0.5, "lin", s={"arrow": [0, 0]}), P(0.6, "lin", s={"arrow": [330, 0]}), P(0.99, "hold", s={"arrow": [330, 0]}), P(1.0, "hold", s={"arrow": [0, 0]})]
    _sh["keys"].sort(key=lambda k: k["t"])
    _sh["hide"] = [[0.6, 0.93, ["*arrow"]], [0.5, 0.93, ["*string"]]]
put("putto", "foe_grip_polearm", PUTTO)

# The Rift Leviathan: the neck draws back into its loop and runs out of it, jaws first.
def lunge(k, h, j, c=0.0):
    return {"seg_4": 3 * k, "seg_5": 12 * k, "seg_6": 15 * k, "seg_7": 7 * k, "seg_8": -5 * k, "head": h, "jaw": j, "coil_1": -3 * k, "coil_2": -15 * k + c}


LEV = {"death": sky_motions.leviathan["death"]}
LEV["strike"] = C(0.75, 0.52, "melee", P(0.4, "out", b=lunge(-0.5, -4, 2)), P(0.52, "snap", b=lunge(1.15, -30, 22)), P(0.64, "out", b=lunge(1.1, -26, 2)), P(0.8, "io", b=lunge(0.6, -14, 4)), plant=False, still=0.85)
LEV["heavy"] = C(0.95, 0.6, "melee", P(0.42, "out", b=lunge(-0.7, -8, 6)), P(0.5, "io", b=lunge(-0.75, -10, 12)), P(0.6, "snap", b=lunge(1.6, -34, 30)), P(0.7, "out", b=lunge(1.55, -30, 0)), P(0.84, "io", b=lunge(0.8, -16, 6)), plant=False, still=0.88)
LEV["sweep"] = C(0.95, 0.55, "melee", P(0.35, "out", b=lunge(-0.6, 4, 4)), P(0.55, "snap", b=lunge(1.4, -22, 16)), P(0.7, "out", b=lunge(1.1, -34, 12)), P(0.84, "io", b=lunge(0.5, -14, 4)), plant=False, still=0.85)
put("rift_leviathan", "foe_coil", LEV)


# The Thunder Seraph props the tear up with its spear. To strike it tears the spear down out of the sky, drives it at them and sets it back.
def beat(a, b=0, c=0):
    return {"wing_n1_1": a, "wing_f1_1": -a, "wing_n2_1": a * 0.8 + b, "wing_f2_1": -a * 0.8 - b, "wing_n3_1": c or a * 0.5, "wing_f3_1": -(c or a * 0.5)}


SERAPH = {k: v for k, v in sky_motions.seraph.items() if k not in ("base", "grips", "strike", "heavy", "sweep")}
SERAPH["strike"] = C(0.9, 0.52, "melee", P(0.32, "out", [-10, 12], None, -1, b={"torso": -5, "head": -4, **beat(-10)}, w=[-104, -34, -58]),
                     P(0.42, "io", [-12, 13], None, -1, b={"torso": -6, "head": -3, **beat(-11)}, w=[-112, -20, -20]),
                     P(0.52, "lin", [18, 14], [24, 0], 2, b={"torso": 7, "head": 4, **beat(12)}, w=[-4, 4, 6]),
                     P(0.66, "out", [15, 12], [20, 0], 1, b={"torso": 6, "head": 3, **beat(7)}, w=[0, 6, 8]), still=0.9)
SERAPH["heavy"] = C(1.2, 0.52, "melee", P(0.26, "out", [-8, 6], None, -2, b={"torso": -6, "head": -6, **beat(-14)}, w=[-98, -44, -84]),
                    P(0.4, "io", [-14, 14], None, -2, b={"torso": -10, "head": -4, **beat(-17)}, w=[-118, -52, -118]),
                    P(0.52, "lin", [22, 20], [34, 0], 3, b={"torso": 12, "head": 5, **beat(18)}, w=[2, 14, 22]),
                    P(0.68, "out", [18, 18], [28, 0], 2, b={"torso": 9, "head": 4, **beat(10)}, w=[8, 18, 27]), still=0.9)
SERAPH["sweep"] = C(1.1, 0.52, "melee", P(0.3, "out", [-10, 10], None, -2, b={"torso": -10, "head": -4, **beat(-18)}, w=[-112, -50, -106]),
                    P(0.42, "io", [-12, 11], None, -2, b={"torso": -12, "head": -4, **beat(-20)}, w=[-122, -70, -150]),
                    P(0.52, "lin", [15, 14], [18, 0], 2, b={"torso": 8, "head": 4, **beat(22)}, w=[-14, -4, -8]),
                    P(0.68, "out", [13, 14], [15, 0], 1, b={"torso": 9, "head": 4, **beat(12)}, w=[12, 24, 30]), still=0.9)
put("thunder_seraph", "foe_grip_polearm", SERAPH, grips=[{"prop": "spear", "side": "f", "slide": True}])

# The Wheel of Thrones rolls: it rocks back on its rim, runs at them and rolls home. Dying, it wobbles like a dropped coin and goes over flat.
WHEEL = {k: v for k, v in BASE["wheel_of_thrones"].items() if k != "base"}
R_ = 738.0


def roll(x, extra=0.0, **kw):
    """the wheel x px nearer the heroes, turned as far as its rim has run"""
    from math import degrees
    return dict(s={"wheel": [x, 0]}, b={"wheel": round(degrees(x / R_) + extra, 2), **kw})


WHEEL["strike"] = C(0.7, 0.52, "melee", P(0.38, "out", **roll(-46, inner=1.5)), P(0.52, "snap", **roll(104, inner=-3)), P(0.62, "out", **roll(88, -1, inner=-1)), P(1.0, "io", **roll(0, inner=0)), plant=False, still=0.9)
WHEEL["heavy"] = C(0.9, 0.64, "melee", P(0.42, "out", **roll(-76, inner=2)), P(0.5, "io", **roll(-80, inner=2)), P(0.64, "in", **roll(150, inner=-5)), P(0.74, "out", **roll(124, -2, inner=-2)), P(1.0, "io", **roll(0, inner=0)), plant=False, still=0.9)
WHEEL["sweep"] = C(0.9, 0.5, "melee", P(0.3, "out", **roll(-54, inner=1.5)), P(0.5, "snap", **roll(110, inner=-3)), P(0.64, "io", **roll(40, inner=2)), P(0.8, "snap", **roll(96, inner=-3)), P(1.0, "io", **roll(0, inner=0)), plant=False, still=0.9, hits=[0.5, 0.8])
WHEEL["grind"] = C(1.3, 0.66, "melee", P(0.35, "out", **roll(-70, inner=2)), P(0.5, "lin", **roll(-76, inner=2)), P(0.66, "in", **roll(160, inner=-5)), P(0.78, "out", **roll(130, -2, inner=-1)), P(1.0, "io", **roll(0, inner=0)), plant=False, still=0.9)
WHEEL["death"] = C(2.0, None, None, P(0.0, "lin"), P(0.14, "io", sq=0.985, **roll(-20, inner=-3, traces=2)), P(0.3, "io", sq=0.96, **roll(34, 1, inner=4, traces=-3)), P(0.44, "io", sq=0.9, **roll(-8, -2, inner=-3, traces=3)),
                   P(0.58, "io", sq=0.8, **roll(30, 2, inner=3, traces=-2)), P(0.78, "in", sq=0.24, **roll(16, 1, inner=1, traces=0)), P(0.84, "out", sq=0.29, **roll(16, 2, inner=1, traces=0)),
                   P(0.9, "in", sq=0.235, **roll(17, 0.5, inner=1, traces=0)), P(1.0, "out", sq=0.24, **roll(17, 0.7, inner=1, traces=0)), hold=True, still=1.0, plant=False)
put("wheel_of_thrones", "foe_mass_rooted", WHEEL)


def layers(key, d):
    """In "hide" and "z" a layer may be written "*bone": every layer of that bone. (Layer names carry numbers that change when a figure is redrawn.)"""
    L = [(x["name"], x["bone"]) for x in json.load(open(os.path.join(OUT, "..", "rigs_li", key + ".json")))["layers"]]
    of = lambda n: [a for a, b in L if b == n[1:]] if n[0] == "*" else [n]
    for c in d.values():
        if isinstance(c, dict) and "hide" in c:
            c["hide"] = [[a, b, [m for n in v for m in of(n)]] for a, b, v in c["hide"]]
        if isinstance(c, dict) and "z" in c:   # "*bone": 60 lifts the bone's layers there, in their own order
            c["z"] = [[a, b, {m: v + i * 0.1 for n, v in z.items() for i, m in enumerate(of(n))}] for a, b, z in c["z"]]
    return d


def write(keys=None):
    for k, d in SETS.items():
        d = layers(k, d)
        if keys and k not in keys:
            continue
        with open(os.path.join(OUT, f"foe_{k}.json"), "w") as f:
            json.dump(d, f, indent=1)
        print("wrote foe_" + k)


if __name__ == "__main__":
    import sys
    write(sys.argv[1:])
