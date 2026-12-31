#!/usr/bin/env python3
"""Second-generation motions for foes, one creature at a time (Cole, 2026-12-30: "everyone to feel unique"). Each function returns what is laid over the
set that creature plays now; every move it has in data/enemies.json gets a clip of its own ("intents"). Run after foe_motions.py; writes
data/motions/foe_<key>.json. Directions as in fk.foe_arm: 0 toward the heroes, 90 down, 180 back."""
import json, os, sys
from fk import foe_arm
from revamp import K, clip, M, short, stand

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "motions")


def thrall():
    """Drowned, and full of water: he is slow to start because all of it has to come with him, and slow to stop for the same reason. Both hands stay on the
    pole, always, except when he lets go with one to take hold of you."""
    n = lambda u, f, p: foe_arm("thrall", "n", u, f, "boat_hook", p)
    f = lambda u, fo: foe_arm("thrall", "f", u, fo)
    d = {"mass": 1.6, "grips": [{"prop": "boat_hook", "side": "f", "at": [108.7, 237.4], "slide": True}], "sway": 0.0}
    # he stands as he hung: it takes him over to one side, and he catches it; and back
    d["idle"] = stand(7.0,
        (0.0, 0.26, [-7, 6], M(n(117, 66, -29), torso=-2, head=0)),
        (0.4, 0.5, [8, 11], M(n(113, 62, -26), torso=4, head=8), "in"),
        (0.56, 0.78, [6, 8], M(n(114, 63, -27), torso=3, head=6), "out"),
        (0.9, 0.96, [-5, 8], M(n(117, 66, -29), torso=-1, head=2)))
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
    d["stance_attack"] = stand(4.0, (0.0, 0.42, [-3, 13], M(n(120, 48, -14), torso=7, head=0)), (0.54, 0.9, [1, 16], M(n(119, 47, -13), torso=9, head=-1)))
    d["life"] = {"breath": {"rate": 7, "deep": 1.0}, "gap": [6.0, 12.0], "acts": {"act_retch": 2, "act_jerk": 3}, "stance": {"attack": "stance_attack"}}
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
    # he stands. the sword's weight goes from one shoulder to the other, twice a minute
    d["idle"] = stand(10.0,
        (0.0, 0.38, [0, 3], M(n(107, -18, -112), torso=0, upperarm_f=0)),
        (0.5, 0.88, [3, 6], M(n(105, -20, -106), torso=1.5, upperarm_f=-1.5)))
    # the salute he gave when there was someone to give it to
    d["act_vigil"] = short(clip(3.6, [
        K(0.22, "io", pel=[-1, 1], b=M(n(66, -62, -92), torso=-1, head=1)),
        K(0.34, "io", b=M(n(66, -62, -92), torso=-1, head=7)),
        K(0.64, "lin", pel=[-1, 1], b=M(n(66, -62, -92), torso=-1, head=7)),
        K(0.84, "io", pel=[0, 3], b=M(n(102, -20, -108), torso=0, head=0)),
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
        K(0.9, "io", pel=[2, 10], lean=0, b=M(n(96, -8, -84), f(83, 32, 84), torso=1, head=0)),
    ], impact=0.56, plant=True, still=1.0, fx="melee", dash=[0.2, 0.56, 0.74, 0.97], aim=0.14, big=True, stride=112, step=16))
    # the shield goes first and he goes behind it, and stops when they do
    d["bash"] = short(clip(1.75, [
        K(0.2, "io", pel=[-12, 20], lean=-3, b=M(n(126, 34, -46), f(98, 50, 90), torso=-6, head=5)),
        K(0.28, "lin", pel=[-12, 20], lean=-3, b=M(n(126, 34, -46), f(98, 50, 90), torso=-6, head=5)),
        K(0.5, "in", pel=[20, 24], lean=7, b=M(n(132, 66, -10), f(30, -10, 70), torso=10, head=-7)),
        K(0.68, "lin", pel=[22, 25], lean=7, b=M(n(132, 66, -10), f(28, -12, 68), torso=11, head=-8)),
        K(0.86, "io", pel=[2, 12], lean=0, b=M(n(108, -6, -96), f(83, 32, 84), torso=1, head=0)),
    ], impact=0.5, plant=True, still=1.0, fx="crush", dash=[0.22, 0.5, 0.69, 0.96], edge={"bone": "none"}, strike={"bone": "shield", "at": [122, 372]}, depth=5, stride=112, step=16))
    # down on one knee behind it, sword point on the stones: nothing passes
    d["encrust"] = short(clip(1.8, [
        K(0.18, "io", pel=[-2, 1], b=M(n(66, -62, -92), torso=-2, head=1)),
        K(0.38, "in", pel=[-6, 110], b=M(n(38, -26, 74), f(36, 8, 84), torso=5, head=5)),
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
    return d


def siren():
    """All one muscle from the pool to the neck, like a conger: she moves slowly and all together, and when she strikes it is over. The arms do nothing by accident."""
    n = lambda u, f: foe_arm("siren", "n", u, f)
    f = lambda u, fo: foe_arm("siren", "f", u, fo)
    d = {"mass": 1.0, "sway": 0.0}
    A = M(f(24, -46), n(143, 134))
    # she leans in to look at them, holds it; draws back, holds it. only the tail's end is never still
    d["idle"] = clip(7.6, [
        K(0.0, "io", b=M(A, tail_1=-1, tail_2=-2, torso=-2, head=3, tail_end=-8)),
        K(0.14, "io", b={"tail_end": 6}),
        K(0.3, "lin", b=M(A, tail_1=-1, tail_2=-2, torso=-2, head=3)),
        K(0.32, "io", b={"tail_end": -8}),
        K(0.46, "io", b=M(f(16, -30), n(136, 122), tail_1=2, tail_2=3, torso=4, head=-7)),
        K(0.5, "io", b={"tail_end": 6}),
        K(0.68, "io", b={"tail_end": -8}),
        K(0.8, "lin", b=M(f(16, -30), n(136, 122), tail_1=2, tail_2=3, torso=4, head=-7)),
        K(0.86, "io", b={"tail_end": 6}),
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
    d["life"] = {"breath": {}, "gap": [5.0, 10.0], "acts": {"act_beckon": 3, "act_laugh": 2}, "stance": {"attack": "stance_attack", "cast": "stance_cast"}}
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
    return d


SETS = {"thrall": thrall, "barnacle_knight": barnacle_knight, "siren": siren}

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
