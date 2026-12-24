#!/usr/bin/env python3
"""The second lot of single figures' corrections (blind review of 2026-12-23, art/process/grades/round6_foes_b.tsv): foes of the barrow, baths, coast,
fleet, foundry and rime whose gear left the hand, the floor or the blow. Same language as pose_fixes_a.py.
mend(key, clips, **options) replaces only the clips and options it names in data/motions/foe_<key>.json and leaves the rest as it is there (from
hand/ or a generator); put(key, base, clips) writes a set whole. late.py runs this last, and hand/dsl.py runs it again for a set it has just written.
Timings are those of the clips replaced."""
import json, os, sys
from pose_fixes_a import P, C, OUT, death, guard, heavy, hexed, layers, protect, rouse, spread_death, strike, sweep, swing, CHAIN, REST, UPRIGHT, STILL

SETS = {}


def put(key, base, clips, **extra):
    SETS[key] = lambda: {"base": base, **extra, **clips}


def mend(key, clips, base=None, drop=(), **extra):
    def make():
        p = os.path.join(OUT, f"foe_{key}.json")
        d = json.load(open(p)) if os.path.exists(p) else {"base": base}
        return {**{k: v for k, v in d.items() if k not in drop}, **extra, **clips}
    SETS[key] = make


# ------------------------------------------------------------------ the foundry
# The Anvil Titan: the hammer goes up behind him and comes over in front, head first. Dying he goes down across his own anvil and the hammer with him.
mend("anvil_titan", {
    "strike": C(0.62, 0.46, "melee", P(0.32, "out", b={"torso": -3, "head": -4}, w=[-150, -74, -172]), P(0.46, "lin", b={"torso": 7, "head": 6}, w=[30, 38, 34]),
                P(0.7, "out", b={"torso": 6, "head": 5}, w=[36, 46, 48]), still=0.9),
    "heavy": C(0.95, 0.6, "melee", P(0.32, "out", b={"torso": -7, "head": -8}, w=[-142, -88, -196]), P(0.46, "io", b={"torso": -8, "head": -9}, w=[-140, -92, -200]),
               P(0.6, "lin", b={"torso": 13, "head": 8}, w=[36, 50, 58]), P(0.8, "out", b={"torso": 10, "head": 6}, w=[42, 56, 66]), still=0.9),
    "sweep": C(0.95, 0.6, "melee", P(0.36, "out", b={"torso": -8, "head": -2}, w=[-162, -110, -190]), P(0.48, "io", b={"torso": -9, "head": -2}, w=[-164, -112, -192]),
               P(0.6, "lin", b={"torso": 9, "head": 5}, w=[24, 28, 6]), P(0.8, "out", b={"torso": 8, "head": 4}, w=[32, 40, 30]), still=0.9),
    "death": death(1.2, P(0.0, "lin"), P(0.16, "snap", b={"torso": -5, "head": -10}, w=[-150, -80, -180]), P(0.5, "in", b={"torso": 14, "head": 10}, w=[30, 44, 40]),
                   P(0.78, "in", b={"torso": 33, "head": 22}, w=[60, 63, 33]), P(0.86, "out", b={"torso": 31, "head": 19}, w=[57, 60, 28]), P(1.0, "in", b={"torso": 34, "head": 24}, w=[60, 63, 33]), plant=False),
}, base="foe_humanoid")

# The Guild Warden: the rod of his office stands where he set it and slides through both hands; to strike he takes it up and lays it about him, anvil first.
mend("guild_warden", {
    "strike": strike(P(0.34, "out", [-8, 5], [-4, 0], -2, b={"torso": -6, "head": 3}, w=[118, 6, -30]), P(0.46, "lin", [12, 8], [28, 0], 3, b={"torso": 7, "head": 2}, w=[44, 6, -2]),
                     P(0.7, "out", [10, 7], [24, 0], 2, b={"torso": 6, "head": 2}, w=[52, 12, 2])),
    "heavy": heavy(P(0.3, "out", [-8, 5], None, -3, b={"torso": -8, "head": -3}, w=[60, -40, -104]), P(0.46, "io", [-9, 5], None, -4, b={"torso": -9, "head": -4}, w=[57, -44, -108]),
                   P(0.6, "lin", [15, 12], [34, 0], 4, b={"torso": 10, "head": 3}, w=[60, 26, 14]), P(0.8, "out", [12, 10], [28, 0], 3, b={"torso": 8, "head": 3}, w=[66, 34, 20])),
    "sweep": sweep(P(0.4, "out", [-9, 8], None, -3, b={"torso": -11, "head": 3}, w=[116, 10, -66]), P(0.48, "lin", [-9, 8], None, -3, b={"torso": -12, "head": 3}, w=[117, 10, -68]),
                   P(0.6, "lin", [12, 9], [18, 0], 3, b={"torso": 10, "head": 3}, w=[50, 8, -8]), P(0.8, "out", [9, 8], [14, 0], 2, b={"torso": 7, "head": 2}, w=[56, 14, 6])),
}, drop=("grips",), base="foe_grip_polearm", grips=[{"prop": "rod", "side": "n", "at": [103, 285], "slide": True}], planted={"rod": [103, 474]}, lift_in=["strike", "heavy", "sweep"], floor_free=["rod"], weapon="f")

# The Slag-Raker: the wrist chain lies on the floor where it is fast; it slides through his fist. The hook on the other chain is what he throws.
put("slag_slave", "foe_grip_onehand", {
    "strike": strike(P(0.32, "out", [-7, 5], [-4, 0], -2, b={"torso": -5, "head": 3}, w=[150, 66], o=REST), P(0.46, "lin", [10, 6], [26, 0], 3, b={"torso": 7, "head": 1}, w=[22, -8], o=REST),
                     P(0.58, "out", [9, 6], [24, 0], 2, b={"torso": 6, "head": 1}, w=[28, 0], o=REST), P(0.8, "io", [5, 3], [14, 0], 1, b={"torso": 3}, w=[80, -10], o=REST), *swing("chain_up", (0.28, 24), (0.38, -50), (0.48, -84), (0.6, -50), (0.8, 4), (1, 0))),
    "heavy": heavy(P(0.3, "out", [-10, 5], [-4, 0], -3, b={"torso": -8, "head": 2}, w=[-150, -92], o=REST), P(0.46, "io", [-11, 5], [-4, 0], -4, b={"torso": -9, "head": 2}, w=[-146, -96], o=REST),
                   P(0.6, "lin", [15, 9], [36, 0], 4, b={"torso": 10, "head": 0}, w=[24, 4], o=REST), P(0.74, "out", [12, 8], [32, 0], 3, b={"torso": 8, "head": 0}, w=[34, 14], o=REST),
                   P(0.88, "io", [6, 4], [16, 0], 1, b={"torso": 4}, w=[84, -6], o=REST), *swing("chain_up", (0.36, 40), (0.44, 44), (0.54, -70), (0.62, -98), (0.74, -44), (0.88, 6), (1, 0))),
    "sweep": sweep(P(0.4, "out", [-9, 7], [-4, 0], -3, b={"torso": -9, "head": 3}, w=[166, 92], o=REST), P(0.48, "lin", [-9, 7], [-4, 0], -3, b={"torso": -10, "head": 3}, w=[168, 96], o=REST),
                   P(0.6, "lin", [12, 8], [20, 0], 3, b={"torso": 8, "head": 1}, w=[26, 2], o=REST), P(0.74, "out", [10, 7], [17, 0], 2, b={"torso": 7, "head": 1}, w=[4, -24], o=REST),
                   P(0.9, "io", [5, 3], [8, 0], 1, b={"torso": 3}, w=[84, -8], o=REST), *swing("chain_up", (0.38, 40), (0.46, 46), (0.54, -60), (0.64, -92), (0.76, -54), (0.9, 6), (1, 0))),
}, weapon="f", planted={"chain": [141, 470]}, lift_in=[], floor_free=["chain"], dyn={"chain": STILL, "chain_up": CHAIN})

# ------------------------------------------------------------------ the drowned, the coast
# The Anchor Brute: the anchor swings out on its chain and is never driven into the floor; dying he keeps hold of it and it lies beside him.
put("anchor_brute", "foe_grip_onehand", {
    "strike": strike(P(0.32, "out", [-8, 4], [-4, 0], -2, b={"torso": -7, "head": 4}, w=[128, 104], o=REST), P(0.46, "lin", [12, 4], [28, 0], 3, b={"torso": 5, "head": 2}, w=[24, -4], o=REST),
                     P(0.6, "out", [10, 4], [25, 0], 2, b={"torso": 4, "head": 2}, w=[34, 8], o=REST), P(0.8, "io", [5, 2], [14, 0], 1, b={"torso": 2}, w=[66, 62], o=REST), *swing("chain", (0.28, 22), (0.38, -40), (0.48, -64), (0.6, -36), (0.8, 4), (1, 0))),
    "heavy": heavy(P(0.3, "out", [-12, 2], [-6, 0], -4, b={"torso": -12, "head": 2}, w=[-170, -118], o=REST), P(0.46, "io", [-13, 2], [-6, 0], -5, b={"torso": -13, "head": 2}, w=[-164, -122], o=REST),
                   P(0.6, "lin", [16, 3], [38, 0], 4, b={"torso": 6, "head": 2}, w=[14, -2], o=[112, 52]), P(0.74, "out", [13, 3], [33, 0], 3, b={"torso": 5, "head": 2}, w=[30, 14], o=[110, 56]),
                   P(0.88, "io", [7, 2], [18, 0], 1, b={"torso": 2}, w=[70, 56], o=REST), *swing("chain", (0.36, 30), (0.44, 34), (0.54, -50), (0.62, -82), (0.74, -34), (0.88, 4), (1, 0))),
    "sweep": sweep(P(0.4, "out", [-11, 4], [-5, 0], -3, b={"torso": -11, "head": 4}, w=[150, 128], o=REST), P(0.48, "lin", [-11, 4], [-5, 0], -3, b={"torso": -12, "head": 4}, w=[152, 132], o=REST),
                   P(0.6, "lin", [13, 3], [20, 0], 3, b={"torso": 5, "head": 2}, w=[22, 4], o=REST), P(0.74, "out", [10, 3], [17, 0], 2, b={"torso": 4, "head": 2}, w=[-2, -22], o=REST),
                   P(0.9, "io", [5, 2], [8, 0], 1, b={"torso": 2}, w=[66, 50], o=REST), *swing("chain", (0.38, 34), (0.46, 40), (0.54, -46), (0.64, -76), (0.76, -40), (0.9, 4), (1, 0))),
    "death": death(1.2, P(0.0, "lin"), P(0.18, "snap", [-6, 6], [-8, 0], -2, b={"torso": -6, "head": -10}, w=[60, 44], o=REST), P(0.52, "io", [4, 34], None, 0, b={"torso": 6, "head": 14}, w=[48, 32], o=[122, 60]),
                   P(1.0, "in", [8, 62], None, 0, b={"torso": 12, "head": 24}, w=[48, 34], o=[136, 57])),
}, weapon="f", dyn={"chain": CHAIN})

# The Cragsman hangs in his rope with one foot against the crag. The crag stands; he kicks off and swings out at them on the rope, his near hand on it to the last.
SWING = lambda **a: a
put("cragsman", "foe_grip_polearm", {
    "strike": strike(P(0.34, "out", b={"rope": 4, "torso": -6, "head": 4}, w=[40, -34, -70]), P(0.46, "lin", b={"rope": -7, "torso": 5, "head": 2}, w=[6, -4, 0]), P(0.7, "out", b={"rope": -5, "torso": 4, "head": 2}, w=[12, 2, 4])),
    "heavy": heavy(P(0.3, "out", b={"rope": 5, "torso": -9, "head": 0}, w=[-24, -76, -116]), P(0.46, "io", b={"rope": 6, "torso": -10, "head": 0}, w=[-27, -80, -122]),
                   P(0.6, "lin", b={"rope": -9, "torso": 9, "head": 2}, w=[14, 4, 22]), P(0.8, "out", b={"rope": -6, "torso": 7, "head": 2}, w=[24, 14, 32])),
    "sweep": sweep(P(0.4, "out", b={"rope": 5, "torso": -11, "head": 4}, w=[60, -20, -104]), P(0.48, "lin", b={"rope": 6, "torso": -12, "head": 4}, w=[62, -20, -108]),
                   P(0.6, "lin", b={"rope": -8, "torso": 8, "head": 2}, w=[8, -6, -8]), P(0.8, "out", b={"rope": -5, "torso": 6, "head": 2}, w=[20, 8, 12])),
    "hex": hexed(P(0.4, "out", b={"rope": 2, "torso": -5, "head": -8}, w=[4, -50, -84]), P(0.55, "snap", b={"rope": -3, "torso": 3, "head": -2}, w=[10, -30, -58]), P(0.78, "out", b={"rope": -2, "torso": 2}, w=[12, -28, -58])),
    "guard": guard(P(0.3, "io", b={"rope": 4, "torso": 4, "head": 8}, w=[30, -26, -72]), P(0.7, "io", b={"rope": 3, "torso": 3, "head": 7}, w=[30, -25, -71])),
    "protect": protect(P(0.35, "out", b={"rope": 3, "torso": -3, "head": -3}, w=[16, -34, -80]), P(0.7, "io", b={"rope": 2, "torso": -2, "head": -2}, w=[17, -33, -79])),
    "rouse": rouse(P(0.4, "out", b={"rope": -2, "torso": -6, "head": -10}, w=[-22, -58, -84]), P(0.65, "io", b={"rope": -2, "torso": -6, "head": -10}, w=[-24, -61, -84])),
    "hit": C(0.42, None, None, P(0.14, "snap", b={"rope": 3, "torso": -5, "head": -8}), P(0.45, "out", b={"rope": 1, "torso": -2, "head": -3}), still=0.7),
    "hit_heavy": C(0.75, None, None, P(0.12, "snap", b={"rope": 6, "torso": -8, "head": -14}), P(0.45, "io", b={"rope": -2, "torso": 4, "head": 6}), P(0.72, "out", b={"rope": 1}), still=0.9),
    # he dies in the rope and hangs in it
    "death": death(1.2, P(0.0, "lin"), P(0.16, "snap", b={"rope": 5, "torso": -8, "head": -14}, w=[30, -30, -50]), P(0.4, "io", b={"rope": -4, "torso": 8, "head": 14}, w=[60, 50, 56]),
                   P(0.66, "io", b={"rope": 2, "torso": 18, "head": 30}, w=[96, 88, 84]), P(0.84, "io", b={"rope": -1, "torso": 21, "head": 34}, w=[90, 84, 86]), P(1.0, "io", b={"rope": 0, "torso": 22, "head": 36}, w=[92, 87, 86])),
}, weapon="f", still_base=True, stiff_legs=["thigh_f"], grips=[{"prop": "rope", "side": "n"}], dyn={"rope": STILL, "basket": "plumb"}, floor_props=False, idle=C(3.0, None, None, P(0.0, b={"rope": -0.6, "torso": 0, "head": 0}), P(0.5, b={"rope": 0.8, "torso": 1.2, "head": -2}), loop=True))

# ------------------------------------------------------------------ the fleet
# The Walrus: rears its whole front and brings the tusks down. The neck bends a little in each part; bent in one place it tore open behind the head.
W = lambda q, h=1.0, x=0, y=0, f=1.0: dict(b={"body": 2 * q, "chest": 9 * q, "neck": 7 * q, "head": 7 * q * h, "flipper_fn": -11 * q * f, "flipper_ff": -11 * q * f}, s={"chest": [x, y], "flipper_fn": [0, -y - 20 * max(q, 0)], "flipper_ff": [0, -y - 20 * max(q, 0)]})
SAG = lambda q, h=9: dict(b={"body": 3 * q, "chest": 21 * q, "neck": 12 * q, "head": h * q, "flipper_fn": -30 * q, "flipper_ff": -34 * q, "flipper_fn_2": 6 * q, "tail": -8 * q},
                          s={"chest": [10 * q, 30 * q], "flipper_ff": [8 * q, -20 * q - 50 * q * max(1 - q, 0)], "flipper_fn": [8 * q, -24 * q - 80 * q * max(1 - q, 0)]})
mend("walrus_brute", {
    "strike": C(0.72, 0.5, "melee", P(0.34, "out", None, [-12, 0], **W(-1.0, 1.3, -8)), P(0.5, "snap", None, [34, 0], **W(1.0, 1.0, 14, 4)), P(0.76, "out", None, [22, 0], **W(0.6, 1.0, 8, 2)), plant=True),
    "heavy": C(0.98, 0.6, "melee", P(0.34, "out", None, [-16, 0], **W(-1.5, 1.2, -12)), P(0.46, "io", None, [-16, 0], **W(-1.7, 1.2, -14)), P(0.6, "snap", None, [46, 0], **W(1.35, 0.9, 20, 8)), P(0.8, "out", None, [32, 0], **W(0.8, 1.0, 12, 4)), plant=True),
    "sweep": C(0.98, 0.56, "melee", P(0.36, "out", None, [-12, 0], **W(-1.1, 1.6, -10)), P(0.56, "snap", None, [38, 0], **W(1.0, 1.3, 16, 4)), P(0.8, "out", None, [24, 0], **W(0.5, 0.6, 8, 2)), plant=True),
    "death": death(1.6, P(0.13, "snap", None, [-8, 0], **W(-0.6, 1.8)), P(0.3, "io", None, [0, 0], **SAG(0.25)), P(0.62, "in", None, [4, 0], sq=0.96, **SAG(1.0)), P(0.69, "out", None, [4, 0], sq=0.98, **SAG(0.93)),
                   P(0.77, "in", None, [4, 0], sq=0.96, **SAG(1.0)), P(1.0, "io", None, [4, 0], sq=0.95, **SAG(1.02, 13)), plant=False),
}, base="foe_coil", floor_free=["flipper_fn", "flipper_fn_2", "flipper_ff"])

# The Powder Monkey: the keg is rammed at them at the full length of both arms, or swung up over his head and brought down.
put("powder_monkey", "foe_grip_load", {
    "strike": strike(P(0.34, "out", [-6, 4], [-4, 0], -2, b={"torso": -6, "head": -2}, w=[108, -6, "rest"]), P(0.46, "lin", [8, 4], [26, 0], 3, b={"torso": 5, "head": -8}, w=[24, -6, "rest"]),
                     P(0.7, "out", [6, 3], [22, 0], 2, b={"torso": 4, "head": -6}, w=[34, 2, "rest"])),
    "heavy": heavy(P(0.3, "out", [-8, 3], [-4, 0], -3, b={"torso": -12, "head": 0}, w=[-40, -78, "rest"]), P(0.46, "io", [-9, 3], [-4, 0], -4, b={"torso": -14, "head": 0}, w=[-46, -84, "rest"]),
                   P(0.6, "lin", [10, 5], [34, 0], 4, b={"torso": 6, "head": -8}, w=[18, 8, "rest"]), P(0.8, "out", [8, 4], [28, 0], 3, b={"torso": 5, "head": -6}, w=[36, 22, "rest"])),
    "sweep": sweep(P(0.4, "out", [-8, 5], [-4, 0], -3, b={"torso": -8, "head": 0}, w=[128, 30, "rest"]), P(0.48, "lin", [-8, 5], [-4, 0], -3, b={"torso": -9, "head": 0}, w=[130, 32, "rest"]),
                   P(0.6, "lin", [9, 4], [20, 0], 3, b={"torso": 6, "head": -8}, w=[26, 4, "rest"]), P(0.8, "out", [7, 3], [16, 0], 2, b={"torso": 4, "head": -6}, w=[6, -22, "rest"])),
}, weapon="n", grips=[{"prop": "case", "side": "f"}])

# ------------------------------------------------------------------ the rime
# The Riven Jarl: his named moves have their own clips; these three are for whatever else he is given. The axe's head leads.
mend("riven_jarl", {
    "strike": C(0.62, 0.46, "melee", P(0.34, "out", b={"torso": -4, "head": -3}, o=REST, w=[52, -50, -112]), P(0.46, "lin", b={"torso": 7, "head": 4}, o=REST, w=[14, -6, 16]), P(0.7, "out", b={"torso": 6, "head": 3}, o=REST, w=[22, 4, 26]), still=0.9),
    "heavy": C(0.95, 0.6, "melee", P(0.3, "out", b={"torso": -8, "head": -6}, o=REST, w=[-40, -104, -140]), P(0.46, "io", b={"torso": -9, "head": -7}, o=REST, w=[-43, -108, -146]), P(0.6, "lin", b={"torso": 11, "head": 6}, o=REST, w=[14, 2, 34]),
               P(0.8, "out", b={"torso": 9, "head": 5}, o=REST, w=[24, 12, 44]), still=0.9),
    "sweep": C(0.95, 0.6, "melee", P(0.4, "out", b={"torso": -8, "head": -2}, o=REST, w=[30, -70, -150]), P(0.48, "lin", b={"torso": -9, "head": -2}, o=REST, w=[28, -73, -154]), P(0.6, "lin", b={"torso": 9, "head": 4}, o=REST, w=[8, -8, 0]),
               P(0.8, "out", b={"torso": 8, "head": 3}, o=REST, w=[22, 6, 18]), still=0.9),
}, tips={"axe": [70, 110]}, floor_free=["axe"], weapon="f")

# The Mead-Bearer: the horn is thrown forward in both hands, mouth to them; what is in it goes (fx bolt).
MOUTH = lambda t, e, a, *p, **k: P(t, e, *p, w=a, **k)
mend("mead_bearer", {
    "strike": C(0.7, 0.47, "bolt", MOUTH(0.32, "out", [112, 24, -52], [-7, 4], [-4, 0], -2, b={"torso": -6, "head": -2}), MOUTH(0.47, "lin", [50, -10, 24], [9, 6], [16, 0], 3, b={"torso": 6, "head": 0}),
                MOUTH(0.62, "out", [54, -6, 30], [8, 6], [14, 0], 2, b={"torso": 5, "head": 0}), MOUTH(0.82, "io", [82, 6, -20], [4, 3], [6, 0], 1, b={"torso": 2}), still=0.9),
    "heavy": C(1.0, 0.6, "bolt_big", MOUTH(0.32, "out", [122, 34, -64], [-10, 6], [-6, 0], -3, b={"torso": -10, "head": 0}), MOUTH(0.47, "io", [124, 36, -68], [-10, 7], [-6, 0], -4, b={"torso": -11, "head": 0}),
               MOUTH(0.6, "lin", [36, -18, 22], [12, 8], [24, 0], 4, b={"torso": 9, "head": 0}), MOUTH(0.74, "out", [40, -14, 34], [10, 7], [20, 0], 3, b={"torso": 8, "head": 0}), MOUTH(0.88, "io", [80, 4, -20], [5, 4], [8, 0], 1, b={"torso": 3}), still=0.9),
    "sweep": C(1.0, 0.6, "bolt_big", MOUTH(0.4, "out", [120, 30, -50], [-8, 8], [-5, 0], -3, b={"torso": -11, "head": 2}), MOUTH(0.48, "io", [121, 30, -52], [-8, 8], [-5, 0], -3, b={"torso": -12, "head": 2}),
               MOUTH(0.6, "lin", [48, -8, 20], [10, 8], [16, 0], 3, b={"torso": 9, "head": 0}), MOUTH(0.76, "out", [58, 2, 28], [8, 7], [12, 0], 2, b={"torso": 7, "head": 0}), MOUTH(0.9, "io", [84, 8, -18], [4, 3], [5, 0], 1, b={"torso": 2}), still=0.9),
}, weapon="n", grips=[{"prop": "horn", "side": "f", "slide": True}], dyn={"steam": "upright"})

# The Swollen: the wash paddle is held up before her, in the hand, not behind her head.
mend("the_swollen", {
    "guard": guard(P(0.3, "io", [-6, 12], [-10, 0], -2, b={"torso": 5, "head": 7}, w=[34, -14, -80]), P(0.7, "io", [-5, 10], [-8, 0], -2, b={"torso": 4, "head": 6}, w=[34, -14, -80])),
    "protect": protect(P(0.35, "out", [-5, 8], [-9, 0], -2, b={"torso": -3, "head": -3}, w=[24, -8, -76]), P(0.7, "io", [-4, 7], [-7, 0], -2, b={"torso": -2, "head": -2}, w=[24, -8, -76])),
}, base="foe_grip_onehand")

# The Jotun Thane: the blow comes from the shoulder, the whole arm goes out, not the forearm alone.
mend("jotun_thane", {
    "strike": strike(P(0.32, "out", [-11, 8], [-6, 0], -2, b={"torso": -6, "head": 3}, w=[84, -30, -52]), P(0.47, "lin", [19, 16], [26, 0], 4, b={"torso": 9, "head": -3}, w=[48, 16, 18]),
                     P(0.72, "out", [14, 14], [20, 0], 3, b={"torso": 7, "head": -2}, w=[56, 28, 38])),
    "heavy": heavy(P(0.32, "out", [-14, 6], [-8, 0], -4, b={"torso": -10, "head": -2}, w=[40, -70, -92]), P(0.47, "io", [-16, 6], [-8, 0], -4, b={"torso": -11, "head": -2}, w=[40, -70, -92]),
                   P(0.6, "lin", [24, 26], [36, 0], 6, b={"torso": 15, "head": -4}, w=[42, 16, 26]), P(0.8, "out", [18, 21], [28, 0], 4, b={"torso": 12, "head": -3}, w=[52, 32, 46])),
    "sweep": sweep(P(0.4, "out", [-13, 13], [-6, 0], -3, b={"torso": -12, "head": 2}, w=[122, 66, 84]), P(0.48, "io", [-13, 13], [-6, 0], -3, b={"torso": -13, "head": 2}, w=[122, 66, 84]),
                   P(0.6, "lin", [19, 18], [20, 0], 4, b={"torso": 12, "head": -3}, w=[46, 6, 2]), P(0.8, "out", [14, 14], [15, 0], 3, b={"torso": 9, "head": -2}, w=[40, -14, -18])),
}, base="foe_grip_onehand")
J = SETS["jotun_thane"]
SETS["jotun_thane"] = lambda: (lambda d: ([d[c].update(dur=t, impact=i) for c, t, i in (("strike", 0.7, 0.47), ("heavy", 1.0, 0.6), ("sweep", 1.0, 0.6))], d)[1])(J())   # its own timings

# ------------------------------------------------------------------ beasts that died standing
def lie(key, belly, fore, hind, head, **kw):
    ex = {k: kw.pop(k) for k in ("free_", "dyn", "swings") if k in kw}
    clip = spread_death(key, belly, fore, hind, head, extra=ex.get("swings"), **kw)
    mend(key, {"death": clip}, base="foe_beast", belly=belly, floor_free=["spine_1", "spine_2"] + ex.get("free_", []), **({"dyn": ex["dyn"]} if "dyn" in ex else {}))


HOOF, PAW = ((70, 162, 176), (124, 20, 168)), ((150, 176, 180), (138, 22, 168))
lie("lantern_cow", 160, (150, 176, 180), (24, 10, 16), {"neck": 8, "head": -14}, free_=["halter", "blanket"], dyn={"halter": CHAIN, "lantern": "plumb", "bell": "plumb"}, swings=swing("halter", (0.08, -10), (0.2, -62), (0.3, -84), (0.6, -82), (1.0, -80)), tail=0.8, dur=1.2)
lie("white_bear", 205, PAW[0], (120, 24, 168), {"neck": -4, "head": -20}, tail=1.0)
lie("glacier_wolverine", 44, (140, 150, 110), (156, 8, 120), {"neck": 3, "head": -6}, free_=["head", "neck", "jaw"], tail=0.8, jaw=4)
lie("musk_ox", 112, *HOOF, {"neck": 4, "head": 4}, free_=["trace", "chain", "yoke"], tail=0.8, swings=swing("trace", (0.1, 0), (0.3, 20), (0.6, 40), (1.0, 40)))


def write(keys=None):
    for k, make in SETS.items():
        if keys and k not in keys:
            continue
        text = json.dumps(layers(k, make()), indent=1)   # read and made before the file is opened for writing
        with open(os.path.join(OUT, f"foe_{k}.json"), "w") as f:
            f.write(text)
        print("wrote foe_" + k)


if __name__ == "__main__":
    write(sys.argv[1:])
