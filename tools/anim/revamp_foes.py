#!/usr/bin/env python3
"""Second-generation motions for foes, one creature at a time (Cole, 2026-12-30: "everyone to feel unique"). Each function returns what is laid over the
set that creature plays now; every move it has in data/enemies.json gets a clip of its own ("intents"). Run after foe_motions.py; writes
data/motions/foe_<key>.json. Directions as in fk.foe_arm: 0 toward the heroes, 90 down, 180 back."""
import json, os, sys
from fk import foe_arm
from revamp import K, clip, M, short, stand

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "motions")


def over(d, base):
    """For one whose waiting is far from how it was drawn. What a clip asks for is laid over the waiting that is still there under it (all of it under a small act, less
    and less of it toward the middle of a blow), so what is there already is taken off: the poses above can be written as they are meant to look."""
    import math
    for name, c in d.items():
        if not isinstance(c, dict) or "keys" not in c or c.get("loop") or name.startswith("hit"):
            continue
        for k in c["keys"]:
            if k["t"] >= 1.0:
                continue      # by then it has gone (a whole turn is none: short())
            left = 1.0 if name.startswith("act_") else 1.0 - c.get("still", 0.6) * math.sin(math.pi * k["t"])
            for b, v in base.items():
                if b in k.get("b", {}):
                    k["b"][b] = round(k["b"][b] - v * left, 1)
        if c["keys"][-1]["t"] < 1.0:
            c["keys"].append(K(1.0, "io", b={b: 0 for b in base}))
    return d


def thrall():
    """Drowned, and full of water: he is slow to start because all of it has to come with him, and slow to stop for the same reason. Both hands stay on the
    pole, always, except when he lets go with one to take hold of you."""
    n = lambda u, f, p: foe_arm("thrall", "n", u, f, "boat_hook", p)
    f = lambda u, fo: foe_arm("thrall", "f", u, fo)
    d = {"mass": 1.6, "grips": [{"prop": "boat_hook", "side": "f", "at": [108.7, 237.4], "slide": True}], "sway": 0.0}
    # he stands as he hung: it takes him over to one side, and he catches it; and back
    d["idle"] = stand(6.4,
        (0.0, 0.10, [-12, 5], M(n(119, 68, -31), torso=-6, head=-7)),
        (0.20, 0.26, [2, 14], M(n(112, 60, -25), torso=7, head=13)),
        (0.36, 0.44, [13, 7], M(n(114, 63, -26), torso=8, head=4), "out"),
        (0.56, 0.62, [10, 15], M(n(112, 61, -24), torso=11, head=19)),      # his head hangs, and he finds it
        (0.70, 0.74, [4, 5], M(n(116, 65, -28), torso=0, head=-6), "out"),
        (0.88, 0.96, [-9, 11], M(n(118, 67, -30), torso=-2, head=5)))
    # water comes up
    d["act_retch"] = clip(2.4, [
        K(0.2, "io", pel=[-4, 5], b={"torso": -4, "head": -3}),
        K(0.3, "in", pel=[5, 16], b={"torso": 12, "head": 14}),
        K(0.42, "lin", pel=[5, 15], b={"torso": 11, "head": 12}),
        K(0.5, "in", pel=[6, 18], b={"torso": 14, "head": 17}),
        K(0.66, "lin", pel=[6, 17], b={"torso": 13, "head": 15}),
        K(0.86, "io", pel=[1, 8], b={"torso": 2, "head": 3}),
    ], plant=True)
    # something in the neck lets go, and he sets it straight
    d["act_jerk"] = clip(1.7, [
        K(0.1, "snap", b={"head": 15, "torso": 1}),
        K(0.42, "lin", b={"head": 15, "torso": 1}),
        K(0.52, "snap", b={"head": -6, "torso": -1}),
        K(0.78, "lin", b={"head": -6, "torso": -1}),
    ], plant=True)
    d["habits"] = {"drip": {"bones": ["hand_f", "hand_n", "head", "boat_hook"], "every": 0.55}}
    d["stance_attack"] = stand(4.0, (0.0, 0.42, [-3, 13], M(n(120, 48, -14), torso=7, head=0)), (0.54, 0.9, [1, 16], M(n(119, 47, -13), torso=9, head=-1)))
    d["life"] = {"breath": {"rate": 7, "deep": 1.0}, "gap": [2.5, 5.5], "acts": {"act_retch": 3, "act_jerk": 3}, "stance": {"attack": "stance_attack"}}
    # one hand comes off the pole, he walks onto you, and it shuts
    REACH = f(-14, -20)
    d["grasp"] = short(clip(1.6, [
        K(0.2, "io", pel=[-7, 8], lean=-2, b=M(n(122, 80, -10), f(96, 20), torso=-4, head=3)),
        K(0.36, "io", pel=[0, 14], lean=1, b=M(n(124, 86, -4), f(30, -30), torso=3, head=0)),
        K(0.5, "in", pel=[14, 22], lean=6, b=M(n(128, 94, 2), REACH, torso=12, head=-9)),
        K(0.58, "out", pel=[14, 26], lean=6, b=M(n(128, 94, 2), f(4, -40), torso=12, head=-9)),
        K(0.7, "lin", pel=[14, 26], lean=6, b=M(n(128, 94, 2), f(4, -40), torso=12, head=-9)),
        K(0.88, "io", pel=[0, 10], lean=0, b=M(n(118, 68, -28), f(70, -18), torso=1, head=0)),
    ], impact=0.5, plant=True, still=1.0, fx="melee", dash=[0.2, 0.5, 0.7, 0.96], edge={"bone": "none"}, strike={"bone": "hand_f", "at": [96, 238]}, aim=0.24, depth=8, let_go=[0.06, 0.92], stride=84, step=14))
    # the pole goes out level with both arms behind it; it bites; he leans back and hauls
    d["hook"] = short(clip(1.7, [
        K(0.24, "io", pel=[-11, 15], lean=-3, b=M(n(142, 74, -10), torso=-8, head=7)),
        K(0.32, "lin", pel=[-11, 15], lean=-3, b=M(n(142, 74, -10), torso=-8, head=7)),
        K(0.45, "in", pel=[16, 19], lean=5, b=M(n(40, 14, -2), torso=11, head=-8)),
        K(0.53, "lin", pel=[16, 20], lean=5, b=M(n(40, 14, 4), torso=11, head=-8)),
        K(0.7, "io", pel=[-14, 21], off=[-12, 0], lean=-5, b=M(n(126, 40, -4), torso=-9, head=8)),
        K(0.8, "lin", pel=[-14, 21], off=[-12, 0], lean=-5, b=M(n(126, 40, -4), torso=-9, head=8)),
    ], impact=0.45, plant=True, still=1.0, fx="pierce", dash=[0.26, 0.45, 0.56, 0.86], aim=0.32, depth=14, stride=84, step=14))
    # up it goes in both hands with all the water in him behind it; there is no stopping it, not even for him
    d["soak"] = short(clip(1.8, [
        K(0.16, "io", pel=[0, 18], b=M(n(118, 74, -20), torso=6, head=4)),
        K(0.4, "io", pel=[-6, 3], lean=-4, b=M(n(84, -28, -112), torso=-9, head=5)),
        K(0.44, "lin", pel=[-7, 3], lean=-4, b=M(n(84, -30, -117), torso=-10, head=6)),
        K(0.51, "io", pel=[4, 14], lean=1, b=dict(torso=1, head=0)),
        K(0.57, "heave", b=n(68, -14, -12)),
        K(0.57, "lin", pel=[14, 26], lean=7, b=dict(torso=12, head=-8)),
        K(0.64, "out", pel=[16, 34], lean=8, b=M(n(74, 0, 4), torso=15, head=-8)),
        K(0.74, "lin", pel=[16, 34], lean=8, b=M(n(74, 0, 4), torso=15, head=-8)),
        K(0.9, "io", pel=[1, 12], lean=1, b=M(n(112, 60, -20), torso=3, head=2)),
    ], impact=0.57, plant=True, still=1.0, fx="crush", dash=[0.28, 0.57, 0.74, 0.97], aim=0.14, stride=84, step=14))
    d["intents"] = {"Grasp": "grasp", "Boat Hook": "hook", "Waterlogged": "soak"}
    # a blow goes into him as into a full sack: he folds round it once, and straightens
    d["hit"] = clip(0.85, [
        K(0.1, "snap", pel=[-6, 8], off=[-13, 0], lean=-2, b={"torso": 9, "head": 12, "upperarm_n": -5}),
        K(0.3, "lin", pel=[-6, 9], off=[-13, 0], lean=-2, b={"torso": 9, "head": 12, "upperarm_n": -5}),
        K(0.72, "io", pel=[0, 3], off=[-3, 0], b={"torso": 0, "head": 1, "upperarm_n": 0}),
    ], plant=True, still=0.9)
    d["hit_heavy"] = clip(1.25, [
        K(0.08, "snap", pel=[-9, 14], off=[-28, 0], lean=-5, b={"torso": 15, "head": 17, "upperarm_n": -8}),
        K(0.26, "lin", pel=[-9, 17], off=[-30, 0], lean=-5, b={"torso": 15, "head": 17, "upperarm_n": -8}),
        K(0.5, "io", pel=[3, 16], off=[-22, 0], lean=2, b={"torso": 6, "head": 6, "upperarm_n": 0}),
        K(0.82, "io", pel=[0, 4], off=[-4, 0], lean=0, b={"torso": 0, "head": 0}),
    ], plant=True, still=1.0)
    return d


def barnacle_knight():
    """Stone over iron over bone, half as heavy again as the Bulwark. He does one thing at a time and each is finished before the next begins; the floor knows
    where he is."""
    n = lambda u, f, p: foe_arm("barnacle_knight", "n", u, f, "sword", p)
    f = lambda u, fo, p: foe_arm("barnacle_knight", "f", u, fo, "shield", p)
    d = {"mass": 2.8, "sway": 0.0}
    # The sword hangs from his arm, down before him and clear of it, because holding it up is work and he has stood here two hundred years. All of him rises with a
    # breath that has nothing to do with air, and settles; the weight goes over to the other leg, and the point of the sword swings after it and stops
    LOWS = lambda u, fo, p: n(u, fo, p)
    d["idle"] = stand(9.0,
        (0.0, 0.10, [0, 4], M(LOWS(108, 78, 50), torso=1, upperarm_f=0, head=1)),
        (0.22, 0.30, [-1, -1], M(LOWS(104, 74, 46), torso=-3, upperarm_f=-3, head=-2)),
        (0.40, 0.50, [0, 5], M(LOWS(109, 80, 53), torso=2, upperarm_f=1, head=3)),
        (0.60, 0.68, [6, 8], M(LOWS(104, 72, 40), torso=3, upperarm_f=-2, head=2)),
        (0.76, 0.86, [6, 4], M(LOWS(106, 76, 52), torso=1, upperarm_f=-3, head=-5)))
    d["habits"] = {"mist": {"bone": "head", "at": [236, 176], "every": 3.6, "wide": 70}, "drip": {"bones": ["shield", "forearm_n", "sword"], "every": 1.7}}
    # the salute he gave when there was someone to give it to
    d["try_a"] = stand(4.0, (0.0, 0.4, [0, 3], M(n(84, -40, -86), torso=0)), (0.5, 0.9, [3, 6], M(n(82, -42, -84), torso=1.5)))
    d["try_b"] = stand(4.0, (0.0, 0.4, [0, 3], M(n(108, 74, 48), torso=0)), (0.5, 0.9, [3, 6], M(n(106, 72, 52), torso=1.5)))
    d["act_vigil"] = short(clip(3.6, [
        K(0.22, "io", pel=[-1, 1], b=M(n(66, -62, -92), torso=-1, head=1)),
        K(0.34, "io", b=M(n(66, -62, -92), torso=-1, head=7)),
        K(0.64, "lin", pel=[-1, 1], b=M(n(66, -62, -92), torso=-1, head=7)),
        K(0.86, "io", pel=[0, 3], b=M(n(108, 78, 50), torso=0, head=0)),
    ], plant=True))
    # the flat of it on the shield's rim, twice
    d["act_rim"] = short(clip(2.3, [
        K(0.2, "io", pel=[-2, 4], b=M(n(60, -46, -80), torso=-2, head=2)),
        K(0.28, "in", pel=[1, 7], b=M(n(62, -8, -32), torso=2, head=-1, upperarm_f=2)),
        K(0.36, "lin", pel=[1, 7], b=M(n(62, -8, -32), torso=2, head=-1, upperarm_f=1)),
        K(0.48, "io", pel=[-2, 4], b=M(n(60, -46, -80), torso=-2, head=2, upperarm_f=0)),
        K(0.56, "in", pel=[2, 8], b=M(n(62, -8, -32), torso=2, head=-1, upperarm_f=3)),
        K(0.74, "lin", pel=[2, 8], b=M(n(62, -8, -32), torso=2, head=-1, upperarm_f=1)),
    ], plant=True))
    d["stance_attack"] = stand(5.0, (0.0, 0.42, [-6, 15], M(n(138, 30, -118), f(56, 20, 84), torso=-4)), (0.54, 0.9, [-5, 18], M(n(139, 32, -122), f(57, 21, 84), torso=-3)))
    d["stance_guard"] = stand(5.4, (0.0, 0.42, [3, 24], M(n(100, 0, -80), f(36, -6, 82), torso=3)), (0.54, 0.9, [4, 27], M(n(100, 1, -78), f(37, -5, 82), torso=4)))
    d["life"] = {"breath": {"rate": 7, "deep": 0.6}, "gap": [8.0, 15.0], "acts": {"act_vigil": 2, "act_rim": 2}, "stance": {"attack": "stance_attack", "guard": "stance_guard"}}
    # the sword is raised all the way before he takes a step; two steps; it falls
    UPRIGHT = M(n(-86, -134, -160), f(70, 26, 84), torso=-8, head=7)
    d["crush"] = short(clip(2.25, [
        K(0.14, "io", pel=[-4, 9], b=M(n(84, -46, -92), torso=-2, head=1)),
        K(0.36, "io", pel=[-10, 5], lean=-3, b=UPRIGHT),
        K(0.45, "lin", pel=[-11, 5], lean=-3, b=UPRIGHT),
        K(0.51, "io", pel=[6, 12], lean=1, b=dict(torso=2, head=-1)),
        K(0.56, "heave", b=n(-18, -22, -8)),
        K(0.56, "lin", pel=[18, 24], lean=5, b=M(f(104, 66, 92), torso=12, head=-9)),
        K(0.61, "out", pel=[20, 34], lean=6, b=M(n(-6, -10, 8), f(106, 68, 92), torso=14, head=-9)),
        K(0.69, "lin", pel=[20, 34], lean=6, b=M(n(-6, -10, 8), f(106, 68, 92), torso=14, head=-9)),
        K(0.79, "io", pel=[10, 22], lean=2, b=M(n(66, 0, 4), torso=6, head=-3)),
        K(0.92, "io", pel=[2, 8], lean=0, b=M(n(98, 44, 22), f(83, 32, 84), torso=1, head=0)),
    ], impact=0.56, plant=True, still=1.0, fx="melee", dash=[0.2, 0.56, 0.74, 0.97], aim=0.14, big=True, stride=112, step=16))
    # the shield goes first and he goes behind it, and stops when they do
    d["bash"] = short(clip(1.75, [
        K(0.2, "io", pel=[-12, 20], lean=-3, b=M(n(126, 34, -46), f(98, 50, 90), torso=-6, head=5)),
        K(0.28, "lin", pel=[-12, 20], lean=-3, b=M(n(126, 34, -46), f(98, 50, 90), torso=-6, head=5)),
        K(0.5, "in", pel=[20, 24], lean=7, b=M(n(132, 66, -10), f(30, -10, 70), torso=10, head=-7)),
        K(0.68, "lin", pel=[22, 25], lean=7, b=M(n(132, 66, -10), f(28, -12, 68), torso=11, head=-8)),
        K(0.86, "io", pel=[2, 12], lean=0, b=M(n(100, 50, 26), f(83, 32, 84), torso=1, head=0)),
    ], impact=0.5, plant=True, still=1.0, fx="crush", dash=[0.22, 0.5, 0.69, 0.96], edge={"bone": "none"}, strike={"bone": "shield", "at": [122, 372]}, depth=5, stride=112, step=16))
    # down on one knee behind it, sword point on the stones: nothing passes
    d["encrust"] = short(clip(1.8, [
        K(0.13, "io", pel=[-2, 1], b=M(n(66, -62, -92), torso=-2, head=1)),
        K(0.38, "io", pel=[-6, 110], b=M(n(38, -26, 74), f(36, 8, 84), torso=5, head=5)),
        K(0.82, "lin", pel=[-6, 110], b=M(n(38, -26, 74), f(36, 8, 84), torso=5, head=6)),
    ], impact=0.38, plant=True, still=1.0, fx="ward"))
    d["intents"] = {"Encrust": "encrust", "Crushing Blow": "crush", "Shield Bash": "bash"}
    # stone does not flinch: the shell takes it, and the helm comes slowly back to you
    d["hit"] = clip(0.9, [
        K(0.07, "snap", off=[-7, 0], lean=-1, b={"torso": -3, "head": -6, "upperarm_f": 3}),
        K(0.4, "lin", off=[-6, 0], lean=-1, b={"torso": -3, "head": -6, "upperarm_f": 3}),
        K(0.86, "io", off=[-1, 0], b={"torso": 0, "head": 0, "upperarm_f": 0}),
    ], plant=True, still=0.8)
    d["hit_heavy"] = clip(1.4, [
        K(0.07, "snap", pel=[-5, 10], off=[-22, 0], lean=-3, b={"torso": -6, "head": -10, "upperarm_n": 8, "upperarm_f": 8}),
        K(0.26, "in", pel=[1, 28], off=[-23, 0], lean=1, b={"torso": 6, "head": 6, "upperarm_n": 0, "upperarm_f": 0}),
        K(0.6, "lin", pel=[1, 28], off=[-23, 0], lean=1, b={"torso": 6, "head": 6}),
        K(0.88, "io", pel=[0, 5], off=[-4, 0], lean=0, b={"torso": 0, "head": 0}),
    ], plant=True, still=1.0)
    return over(d, n(107, 77, 50))


def siren():
    """All one muscle from the pool to the neck, like a conger: she moves slowly and all together, and when she strikes it is over. The arms do nothing by accident."""
    n = lambda u, f: foe_arm("siren", "n", u, f)
    f = lambda u, fo: foe_arm("siren", "f", u, fo)
    # her hair is in the sea still, whatever the rest of her is in; the pool rocks with her
    d = {"mass": 1.0, "sway": 0.0,
         "flow": {"hair": {"amp": 0.115, "waves": 1.05, "rate": 0.27, "split": 1.25, "drag": 0.075}, "pool": {"kind": "pool", "amp": 0.016, "waves": 2.4, "rate": 0.4}},
         "habits": {"mist": {"bone": "jaw", "at": [98, 226], "when": "jaw", "over": 9.0}, "drip": {"bones": ["hair", "hand_f", "hand_n"], "every": 1.3}}}
    A = M(f(24, -46), n(143, 134))
    # She sings under her breath, always: three notes that climb, a long one held with her head thrown back and her throat open, and then she shuts her mouth on it
    # and leans down to see who has come nearer. All of her goes with it, from the pool up, as weed goes with a wave.
    sing = lambda t, open_, **b: K(t, "io", b=dict(b, jaw=open_))
    d["idle"] = clip(9.0, [
        K(0.0, "io", b=M(f(20, -40), n(140, 128), tail_1=2, tail_2=3, torso=5, head=-4, jaw=-13, tail_end=-10)),
        sing(0.045, 11, head=-7, tail_1=0, tail_2=1, torso=2),
        sing(0.09, -10, head=-5, tail_end=9),
        sing(0.135, 15, head=-11, tail_1=-2, tail_2=-1, torso=-1),
        sing(0.18, -11, head=-9, tail_end=-9),
        K(0.24, "io", b=M(f(4, -52), n(150, 150), hand_f=-14, tail_1=-4, tail_2=-5, torso=-6, head=-16, jaw=23)),      # the high one, and her hand goes up with it
        K(0.29, "io", b=dict(jaw=17, head=-18, tail_end=11)),
        K(0.34, "io", b=dict(jaw=24, head=-17, hand_f=10)),
        K(0.39, "io", b=dict(jaw=16, head=-19, tail_end=-8)),
        K(0.44, "lin", b=M(f(6, -50), n(152, 154), tail_1=-4, tail_2=-6, torso=-7, head=-18, jaw=21)),
        K(0.52, "io", b=M(f(16, -38), n(142, 132), hand_f=0, tail_1=0, tail_2=0, torso=0, head=-4, jaw=-13, tail_end=10)),
        K(0.62, "io", b=M(f(10, -22), n(132, 112), tail_1=4, tail_2=6, torso=9, head=-13, jaw=-13, tail_end=-6)),      # she comes down to look
        K(0.68, "io", b=dict(head=-6, jaw=-13)),
        K(0.73, "io", b=dict(head=-17, jaw=-13, tail_end=9)),      # from one of them to the next
        K(0.80, "lin", b=M(f(10, -22), n(132, 112), tail_1=4, tail_2=6, torso=9, head=-15, jaw=-13)),
        K(0.85, "snap", b=dict(jaw=6, tail_end=-12)),      # her teeth, shown and put away
        K(0.90, "io", b=dict(jaw=-13, head=-10)),
    ], loop=True)
    # one finger: come
    d["act_beckon"] = clip(2.6, [
        K(0.18, "io", b=M(f(10, -20), torso=3, head=-6)),
        K(0.32, "io", b=M(f(18, -72), hand_f=-22, torso=2, head=-8)),
        K(0.44, "io", b=M(f(10, -24), hand_f=12, torso=3, head=-6)),
        K(0.58, "io", b=M(f(18, -76), hand_f=-24, torso=1, head=-9)),
        K(0.76, "lin", b=M(f(18, -76), hand_f=-24, torso=1, head=-9)),
    ])
    # she laughs, and stops
    d["act_laugh"] = clip(1.9, [
        K(0.16, "out", b={"torso": -5, "head": -11, "jaw": 14}),
        K(0.24, "io", b={"head": -8, "jaw": 5}),
        K(0.32, "io", b={"head": -11, "jaw": 14}),
        K(0.4, "io", b={"head": -8, "jaw": 5}),
        K(0.48, "io", b={"torso": -5, "head": -11, "jaw": 12}),
        K(0.58, "out", b={"torso": 1, "head": 3, "jaw": 0}),
        K(0.84, "lin", b={"torso": 1, "head": 3, "jaw": 0}),
    ])
    d["stance_attack"] = clip(3.2, [
        K(0.0, "io", b=M(f(34, -40), n(152, 146), tail_1=-2, tail_2=-4, torso=-6, head=6)), K(0.44, "lin", b=M(f(34, -40), n(152, 146), tail_1=-2, tail_2=-4, torso=-6, head=6)),
        K(0.56, "io", b=M(f(35, -42), n(153, 148), tail_1=-2, tail_2=-5, torso=-7, head=7)), K(0.9, "lin", b=M(f(35, -42), n(153, 148), tail_1=-2, tail_2=-5, torso=-7, head=7))], loop=True)
    d["stance_cast"] = clip(3.2, [
        K(0.0, "io", b=M(f(6, -44), n(164, 166), tail_1=-2, tail_2=-3, torso=-6, head=-3)), K(0.44, "lin", b=M(f(6, -44), n(164, 166), tail_1=-2, tail_2=-3, torso=-6, head=-3)),
        K(0.56, "io", b=M(f(4, -46), n(166, 168), tail_1=-2, tail_2=-4, torso=-7, head=-4)), K(0.9, "lin", b=M(f(4, -46), n(166, 168), tail_1=-2, tail_2=-4, torso=-7, head=-4))], loop=True)
    d["life"] = {"breath": {"rate": 9, "deep": 1.0}, "gap": [6.0, 11.0], "acts": {"act_beckon": 3, "act_laugh": 2}, "stance": {"attack": "stance_attack", "cast": "stance_cast"}}
    # she gathers down, rises to the full length of her, opens her mouth, and does not move while it lasts
    TALL = M(f(-34, -62), n(200, 232), torso=-12, head=-16, tail_1=-4, tail_2=-6)
    d["song"] = short(clip(2.0, [
        K(0.16, "io", b=M(f(48, 4), n(126, 92), torso=8, head=8, tail_1=3, tail_2=4)),
        K(0.36, "io", b=M(TALL, jaw=4)),
        K(0.42, "snap", b=M(TALL, head=-19, jaw=26)),
        K(0.74, "lin", b=M(TALL, head=-19, jaw=24)),
        K(0.82, "io", b=M(TALL, head=-10, jaw=6)),
    ], impact=0.46, still=1.0, fx="hex_all"))
    # the hand goes out as if to be kissed; it waits; then it closes
    d["lure"] = short(clip(1.5, [
        K(0.26, "io", b=M(f(4, -10), hand_f=16, torso=8, head=-12, tail_2=5, tail_1=2)),
        K(0.42, "lin", b=M(f(4, -10), hand_f=16, torso=8, head=-12, tail_2=5, tail_1=2)),
        K(0.5, "snap", b=M(f(36, -80), hand_f=-28, torso=-7, head=5, jaw=14, tail_2=-4, tail_1=-2)),
        K(0.7, "lin", b=M(f(36, -80), hand_f=-28, torso=-7, head=5, jaw=14, tail_2=-4, tail_1=-2)),
        K(0.86, "io", b=M(A, hand_f=0, torso=-1, head=1, jaw=0, tail_2=0, tail_1=0)),
    ], impact=0.5, still=1.0, fx="hex"))
    # drawn down like a snake, and the whole pool thrown with her
    d["spray"] = short(clip(1.4, [
        K(0.3, "io", b=M(f(100, 40), n(174, 192), torso=-12, head=10, tail_1=-5, tail_2=-8)),
        K(0.4, "lin", b=M(f(100, 40), n(174, 192), torso=-12, head=10, tail_1=-5, tail_2=-8)),
        K(0.5, "snap", b=M(f(-2, -18), n(12, -10), torso=15, head=-13, jaw=18, tail_1=6, tail_2=8)),
        K(0.7, "lin", b=M(f(-2, -18), n(12, -10), torso=15, head=-13, jaw=14, tail_1=6, tail_2=8)),
        K(0.86, "io", b=M(A, torso=2, head=0, jaw=0, tail_1=0, tail_2=1)),
    ], impact=0.5, release=0.48, still=1.0, fx="wave"))
    d["intents"] = {"Drowning Song": "song", "Lure": "lure", "Brine Spray": "spray"}
    d["hit"] = clip(0.75, [
        K(0.1, "snap", b={"tail_1": -3, "tail_2": -5, "torso": -9, "head": -12, "jaw": 18, "upperarm_f": -12, "upperarm_n": 12}),
        K(0.34, "lin", b={"tail_1": -3, "tail_2": -5, "torso": -9, "head": -12, "jaw": 14, "upperarm_f": -12, "upperarm_n": 12}),
        K(0.74, "io", b={"tail_1": 0, "tail_2": 1, "torso": 1, "head": 1, "jaw": 0, "upperarm_f": 0, "upperarm_n": 0}),
    ], still=0.9)
    return over(d, M(f(14, -36), n(140, 130)))


def clock_sentry():
    """A clock that was given a post. Everything he does he does on the beat: nothing between the ticks moves at all, and then it has moved. He winds a blow up a
    tooth at a time, both hands on the halberd, holds it at the top of the wheel, and lets the spring go. "Tick, then tock. Always in that order." """
    n = lambda u, f: foe_arm("clock_sentry", "n", u, f)
    f = lambda u, fo, p: foe_arm("clock_sentry", "f", u, fo, "halberd", p)
    MIN, HR = "hand_min", "hand_hour"
    d = {"mass": 1.95, "sway": 0.0, "dyn": {"keys": "plumb", "tasset": {"g": 0.5, "z": 0.30, "max": 5.0, "i": 1.0, "f": 3.2}}, "planted": {"halberd": [156, 642]}, "lift_in": ["tick", "tock", "hit_heavy"],
         "grips": [{"prop": "halberd", "side": "n", "at": [158, 512], "slide": True, "in": ["tick", "tock"], "palm": [-1, 30], "turn": 90, "posed": True, "curl": [445, 0.42]}],
         "habits": {"frost": {"every": 5.0}}}
    # twelve ticks to the round. With each the long hand jumps, and he with it, by a hair, first to one side and then to the other
    ks = []
    for i in range(12):
        t, s = i / 12.0, 1 if i % 2 else -1
        at = lambda q, big: {"head": 2.6 * q * big, "torso": 1.3 * q * big, "upperarm_n": 1.6 * q * big, "forearm_n": 2.4 * q * big, "hand_n": -4.0 * q * big, "upperarm_f": 0.6 * q * big}
        ks.append(K(round(t, 4), "lin", pel=[0, 0], b=dict(at(-s, 1), **{MIN: -30 * i, HR: round(-2.5 * i, 1)})))
        ks.append(K(round(t + 0.012, 4), "out", pel=[0, 2.4], b=dict(at(s, 1.7), **{MIN: -30 * i - 37})))      # it goes a little too far, and settles back: what hangs on him jumps
        ks.append(K(round(t + 0.024, 4), "io", pel=[0, 0], b=dict(at(s, 1), **{MIN: -30 * (i + 1), HR: round(-2.5 * (i + 1), 1)})))
    ks.append(K(1.0, "lin", pel=[0, 0], b=dict(at(1, 1), **{MIN: -360, HR: -30})))
    d["idle"] = clip(12.0, ks, loop=True, plant=True)
    # the hour: three strokes on the bell inside him
    bell = []
    for i in range(3):
        t = 0.08 + 0.26 * i
        bell += [K(round(t, 3), "lin", pel=[0, 0], b={"torso": 0, "head": 0}), K(round(t + 0.025, 3), "snap", pel=[0, 7], b={"torso": 4, "head": -9, "forearm_n": 12}),
                 K(round(t + 0.09, 3), "out", pel=[0, -1], b={"torso": -1.5, "head": 4, "forearm_n": -5}), K(round(t + 0.16, 3), "io", pel=[0, 0], b={"torso": 0, "head": 0, "forearm_n": 0})]
    d["act_hour"] = clip(3.0, bell, plant=True)
    # he looks along the wall, a tooth at a time, and it runs back all at once
    d["act_watch"] = clip(3.2, [
        K(0.08, "snap", b={"head": -7}), K(0.2, "lin", b={"head": -7}), K(0.23, "snap", b={"head": -14, "torso": -2}), K(0.36, "lin", b={"head": -14, "torso": -2}),
        K(0.39, "snap", b={"head": -20, "torso": -4}), K(0.7, "lin", b={"head": -20, "torso": -4}), K(0.76, "in", b={"head": 6, "torso": 1}), K(0.82, "out", b={"head": -2, "torso": 0}),
        K(0.9, "io", b={"head": 0, "torso": 0})], plant=True)
    d["stance_attack"] = stand(4.0, (0.0, 0.47, [-4, 9], M(f(58, 40, -76), n(118, 62), torso=-5)), (0.5, 0.97, [-4, 9], M(f(58, 40, -80), n(118, 58), torso=-6)))
    d["stance_guard"] = stand(4.0, (0.0, 0.47, [3, 12], M(f(28, 0, -90), n(104, 40), torso=3)), (0.5, 0.97, [3, 12], M(f(28, 0, -90), n(104, 36), torso=4)))
    d["life"] = {"breath": {}, "gap": [6.0, 12.0], "acts": {"act_hour": 2, "act_watch": 3}, "stance": {"attack": "stance_attack", "guard": "stance_guard"}}
    OVER = {"04_halberd": 24.4, "20_hand_f": 24.6}
    # Tock. The near hand comes across and takes the haft; up it goes over his shoulder, tooth, tooth, tooth; it stops at the top; the spring lets go
    UP1, UP2, UP3 = M(f(74, 34, -62), torso=3, head=-2), M(f(-20, -108, -116), torso=-6, head=4), M(f(-62, -148, -142), torso=-11, head=8)
    # the haft still stands at a slant as it lands, so the edge comes down on them and the spike goes by over their head. There it stops dead, as a wheel does on its tooth: the
    # blade stays in the wound at the same slant, his weight comes down behind it, and then it is wrenched out the way it went in, up and back, never drawn down across them
    STRIKE = M(f(13, -9, -64), torso=15, head=-10)
    LOWEST = M(f(18, -4, -60), torso=17, head=-12)
    d["tock"] = short(clip(2.15, [
        K(0.11, "io", pel=[2, 9], b=dict(UP1, **{MIN: -60})), K(0.20, "lin", pel=[2, 9], b=UP1),      # across his body, and the other hand is on it before anything goes up
        K(0.29, "io", pel=[-8, 9], lean=-2, b=dict(UP2, **{MIN: -120})), K(0.33, "lin", pel=[-8, 9], lean=-2, b=UP2),
        K(0.39, "out", pel=[-13, 11], lean=-4, b=dict(UP3, **{MIN: -180})), K(0.47, "lin", pel=[-14, 12], lean=-4, b=dict(UP3, **{MIN: -180})),
        K(0.51, "in", pel=[2, 14], lean=1, b=M(f(-34, -78, -96), torso=2, head=-2)),      # the hips go first, and the blade is still behind him
        K(0.555, "lin", pel=[20, 28], lean=6, b=dict(STRIKE, **{MIN: -540})),
        K(0.60, "out", pel=[21, 34], lean=6, b=dict(LOWEST, **{MIN: -720})),
        K(0.69, "lin", pel=[21, 34], lean=6, b=LOWEST), K(0.72, "io", pel=[13, 33], lean=4, b=M(f(17, -8, -60), torso=13, head=-8)),      # he gets his weight behind it: it does not come at once
        K(0.80, "heave", pel=[0, 20], lean=-1, b=M(f(20, -26, -70), torso=2, head=-1)), K(0.82, "lin", pel=[0, 20], lean=-1, b=M(f(20, -26, -70), torso=2, head=-1)),
        K(0.87, "io", pel=[2, 10], lean=0, b=M(f(58, 20, -66), torso=2, head=-1)), K(0.89, "lin", pel=[2, 10], lean=0, b=M(f(58, 20, -66), torso=2, head=-1)),
        K(0.95, "out", pel=[0, 0], lean=0, b=M(f(63, 54, -90), torso=0, head=0, **{MIN: -720})),
    ], impact=0.555, plant=True, still=1.0, fx="melee", dash=[0.24, 0.55, 0.78, 0.98], aim=0.19, big=True, bites=0.735, z=[[0.1, 0.9, OVER]], edge={"bone": "halberd", "from": 0.55, "ink": 0.32}, strike={"bone": "halberd", "at": [96, 190]}, depth=-16))
    # Tick. Down to the hip, level, and one short thrust with all of him behind it: out and back on two beats
    LOW = M(f(112, -14, -4), torso=-6, head=5)
    OUT = M(f(14, 2, 0), torso=12, head=-9)
    d["tick"] = short(clip(1.35, [
        K(0.16, "io", pel=[-2, 9], b=M(f(84, 6, -48), torso=-2, head=1)),
        K(0.24, "snap", pel=[-10, 17], lean=-2, b=dict(LOW, **{MIN: -90})), K(0.38, "lin", pel=[-10, 17], lean=-2, b=LOW),
        K(0.5, "io", pel=[20, 20], lean=5, b=dict(OUT, **{MIN: -180})), K(0.64, "lin", pel=[20, 20], lean=5, b=OUT),
        K(0.73, "io", pel=[2, 13], lean=0, b=M(f(98, 0, -10), torso=0, head=0)), K(0.78, "lin", pel=[2, 13], lean=0, b=M(f(98, 0, -10), torso=0, head=0)),
        K(0.88, "io", pel=[0, 0], b=M(f(64, 45, -90), torso=0, head=0, **{MIN: -180})),
    ], impact=0.5, plant=True, still=1.0, fx="pierce", dash=[0.2, 0.49, 0.65, 0.96], aim=0.3, z=[[0.1, 0.9, OVER]], edge={"bone": "halberd"}))
    # Wind Down: he takes the key at his own hip and winds; every turn of it shakes him, and the hands fly round
    ks = [K(0.12, "io", pel=[0, 4], b=M(n(128, 66), torso=2, head=6))]
    for i in range(4):
        t = 0.17 + 0.165 * i
        ks += [K(round(t, 3), "in", b=M(n(136, 44), hand_n=-34, torso=3.5, head=8, **{MIN: -220 * i})), K(round(t + 0.05, 3), "lin", b=M(n(136, 44), hand_n=-34, torso=3.5, head=8, **{MIN: -220 * i - 60})),
               K(round(t + 0.10, 3), "snap", pel=[0, 7], b=M(n(124, 78), hand_n=30, torso=-0.5, head=4, **{MIN: -220 * i - 160})), K(round(t + 0.13, 3), "out", pel=[0, 3], b=M(n(124, 78), hand_n=30, torso=0.5, head=5, **{MIN: -220 * (i + 1)}))]
    ks += [K(0.86, "snap", pel=[0, -2], b=dict(torso=-3, head=-6)), K(0.93, "io", pel=[0, 0], b=dict(torso=0, head=0, upperarm_n=0, forearm_n=0, hand_n=0, **{MIN: -1080}))]
    d["wind"] = short(clip(2.2, ks, impact=0.34, plant=True, still=1.0, fx="ward"))
    d["intents"] = {"Tick": "tick", "Tock": "tock", "Wind Down": "wind"}
    d["slots"] = {"strike": ["tick"], "heavy": ["tock"], "guard": ["wind"]}
    # struck, he rings, and the hands jump
    d["hit"] = clip(0.8, [
        K(0.07, "snap", off=[-9, 0], lean=-2, b={"torso": -5, "head": -9, MIN: -140, "forearm_n": 12}), K(0.2, "io", off=[-7, 0], lean=1, b={"torso": 2, "head": 5, MIN: 60, "forearm_n": -6}),
        K(0.34, "io", off=[-6, 0], lean=-1, b={"torso": -2, "head": -3, MIN: -30, "forearm_n": 3}), K(0.6, "io", off=[-3, 0], lean=0, b={"torso": 0, "head": 0, MIN: 0, "forearm_n": 0}),
    ], plant=True, still=0.9)
    d["hit_heavy"] = clip(1.3, [
        K(0.06, "snap", pel=[-6, 10], off=[-26, 0], lean=-5, b={"torso": -11, "head": -16, MIN: -500, HR: -120, "upperarm_n": -14, "forearm_n": 26}),
        K(0.2, "io", pel=[2, 22], off=[-28, 0], lean=2, b={"torso": 9, "head": 12, MIN: -300, "upperarm_n": 4, "forearm_n": -4}), K(0.42, "lin", pel=[2, 22], off=[-28, 0], lean=2, b={"torso": 9, "head": 12}),
        K(0.46, "snap", pel=[1, 14], off=[-20, 0], b={"torso": 5, "head": 6}), K(0.6, "lin", pel=[1, 14], off=[-20, 0], b={"torso": 5, "head": 6}),
        K(0.64, "snap", pel=[0, 5], off=[-9, 0], lean=0, b={"torso": 2, "head": 2, MIN: -360, HR: 0}), K(0.8, "lin", pel=[0, 5], off=[-9, 0], b={"torso": 2, "head": 2}),
        K(0.86, "snap", pel=[0, 0], off=[0, 0], b={"torso": 0, "head": 0, "upperarm_n": 0, "forearm_n": 0, MIN: -360}),
    ], plant=True, still=1.0)
    return d


SETS = {"thrall": thrall, "barnacle_knight": barnacle_knight, "siren": siren, "clock_sentry": clock_sentry}

if __name__ == "__main__":
    rigs = json.load(open(os.path.join(OUT, "foes.json")))["rigs"]
    for key in sys.argv[1:] or SETS:
        p = os.path.join(OUT, f"foe_{key}.json")
        old = json.load(open(p)) if os.path.exists(p) else {}
        base = old.get("base") or rigs.get(key) or "foe_humanoid"
        d = {"base": base}
        d.update(SETS[key]())
        with open(p, "w") as fh:
            json.dump(d, fh, indent=1)
        print("wrote", key, "on", base, len([c for c in d.values() if isinstance(c, dict) and "keys" in c]), "clips")
