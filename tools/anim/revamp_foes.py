#!/usr/bin/env python3
"""Second-generation motions for foes, one creature at a time (Cole, 2026-12-30: "everyone to feel unique"). Each function returns what is laid over the
set that creature plays now; every move it has in data/enemies.json gets a clip of its own ("intents"). Run after foe_motions.py; writes
data/motions/foe_<key>.json. Directions as in fk.foe_arm: 0 toward the heroes, 90 down, 180 back."""
import json, os, sys
from fk import foe_arm
from revamp import K, clip, M, short

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "motions")


def _shaft(key, side, prop, along):
    """A point on a held shaft, `along` px from the hand toward its working end (rig px, as drawn)."""
    import math
    from fk import Rig, _far
    p, t = Rig(key).B[prop]["pivot"], _far(key, prop)
    L = math.dist(p, t)
    return [round(p[0] + (t[0] - p[0]) * along / L, 1), round(p[1] + (t[1] - p[1]) * along / L, 1)]


def thrall():
    """Drowned: he hangs in the air as he hung in the water, and it moves him. Nothing starts in the arm, it starts in the weight; the head comes last."""
    n = lambda u, f, p: foe_arm("thrall", "n", u, f, "boat_hook", p)
    f = lambda u, fo: foe_arm("thrall", "f", u, fo)
    at = _shaft("thrall", "n", "boat_hook", 58)
    d = {"grips": [{"prop": "boat_hook", "side": "f", "at": at, "in": ["soak"], "slide": True}], "sway": 0.6}
    d["idle"] = clip(5.6, [
        K(0.0, "flow", pel=[-10, 5], lean=-2, b=M(n(118, 70, -26), torso=-5)),
        K(0.12, "flow", b={"head": -7}),
        K(0.25, "flow", pel=[-2, 10], lean=0, b=M(n(112, 60, -20), torso=3, upperarm_f=-6)),
        K(0.37, "flow", b={"head": 4}),
        K(0.5, "flow", pel=[11, 7], lean=2.5, b=M(n(104, 54, -30), torso=9, upperarm_f=-12)),
        K(0.64, "flow", b={"head": 17}),
        K(0.75, "flow", pel=[3, 11], lean=0.5, b=M(n(112, 66, -38), torso=4, upperarm_f=-4)),
        K(0.9, "flow", b={"head": 5}),
    ], loop=True, plant=True)
    d["act_retch"] = clip(2.4, [
        K(0.2, "io", pel=[-6, 4], b={"torso": -8, "head": -10, "upperarm_f": 10}),
        K(0.34, "in", pel=[7, 17], b={"torso": 21, "head": 24, "upperarm_f": -8}),
        K(0.44, "out", pel=[5, 12], b={"torso": 14, "head": 14}),
        K(0.54, "in", pel=[8, 19], b={"torso": 24, "head": 28, "upperarm_f": -10}),
        K(0.76, "io", pel=[2, 9], b={"torso": 8, "head": 10, "upperarm_f": 0}),
    ], plant=True)
    d["act_jerk"] = clip(1.5, [
        K(0.12, "snap", b={"head": -16, "torso": -3}),
        K(0.24, "lin", b={"head": -15, "torso": -3}),
        K(0.32, "snap", b={"head": 13, "torso": 2, "upperarm_f": 9}),
        K(0.48, "snap", b={"head": -9, "upperarm_f": -6}),
        K(0.8, "io", b={"head": 6, "torso": 2, "upperarm_f": 0}),
    ], plant=True)
    d["stance_attack"] = clip(2.6, [
        K(0.0, "flow", pel=[-4, 12], lean=2, b=M(n(128, 40, -8), torso=11, head=-8, upperarm_f=-16)),
        K(0.5, "flow", pel=[3, 16], lean=3, b=M(n(122, 34, -12), torso=15, head=-10, upperarm_f=-22)),
    ], loop=True, plant=True)
    d["life"] = {"breath": {"rate": 7, "deep": 1.0}, "gap": [5.0, 11.0], "acts": {"act_retch": 2, "act_jerk": 3}, "stance": {"attack": "stance_attack"}}
    # he falls at you and the hand shuts on whatever it meets
    d["grasp"] = short(clip(1.35, [
        K(0.2, "io", pel=[-10, 4], lean=-5, b=M(n(126, 80, -10), f(96, 30), torso=-10, head=-6)),
        K(0.36, "io", pel=[2, 18], lean=6, b=M(n(128, 90, 0), f(40, -24), torso=14, head=8)),
        K(0.5, "snap", pel=[18, 26], lean=13, b=M(n(140, 100, 10), f(-30, -40), torso=22, head=-20)),
        K(0.56, "snap", pel=[16, 28], lean=12, b=M(n(140, 100, 10), f(-6, -92), torso=16, head=-14)),
        K(0.68, "io", pel=[6, 22], lean=3, b=M(n(134, 92, 0), f(40, -70), torso=8, head=-2)),
    ], impact=0.52, plant=True, still=1.0, fx="melee", dash=[0.26, 0.5, 0.66, 0.95], stay=178, hop=5, edge={"bone": "none"}))
    # the hook goes out over all their heads and comes back with someone on it
    d["hook"] = short(clip(1.5, [
        K(0.24, "out", pel=[-14, 14], lean=-6, b=M(n(150, 60, -14), torso=-15, head=6)),
        K(0.32, "lin", pel=[-15, 15], lean=-6, b=M(n(152, 62, -14), torso=-16, head=6)),
        K(0.44, "snap", pel=[20, 20], lean=9, b=M(n(2, -6, -8), torso=18, head=-14)),
        K(0.52, "lin", pel=[21, 21], lean=9, b=M(n(6, -2, 6), torso=18, head=-14)),
        K(0.66, "in", pel=[-16, 22], off=[-16, 0], lean=-9, b=M(n(128, 20, 2), f(120, 40), torso=-18, head=10)),
        K(0.78, "out", pel=[-14, 20], off=[-16, 0], lean=-8, b=M(n(130, 24, -4), torso=-15, head=8)),
    ], impact=0.44, plant=True, still=1.0, fx="pierce", dash=[0.26, 0.42, 0.54, 0.72], stay=330, most=130, hop=4))
    # all the water in him, brought down with both arms
    d["soak"] = short(clip(1.5, [
        K(0.2, "io", pel=[0, 20], b=M(n(120, 80, -10), torso=12, head=14)),
        K(0.42, "out", pel=[-8, -4], lean=-7, sq=1.03, b=M(n(-62, -100, -122), torso=-15, head=-16)),
        K(0.5, "lin", pel=[-9, -5], lean=-8, sq=1.035, b=M(n(-66, -104, -130), torso=-16, head=-18)),
        K(0.58, "in", pel=[16, 34], lean=11, sq=0.94, b=M(n(8, -8, 6), torso=24, head=2)),
        K(0.7, "out", pel=[14, 30], lean=9, sq=0.97, b=M(n(14, -2, 8), torso=21, head=6)),
        K(0.86, "io", pel=[2, 12], lean=2, sq=1.0, b=M(n(104, 46, -6), torso=6, head=6)),
    ], impact=0.58, plant=True, still=1.0, fx="crush", dash=[0.34, 0.56, 0.72, 0.96], stay=226, hop=6))
    d["intents"] = {"Grasp": "grasp", "Boat Hook": "hook", "Waterlogged": "soak"}
    # a blow goes into him as into a full sack: he folds round it, swings, and hangs again
    d["hit"] = clip(0.85, [
        K(0.09, "snap", pel=[-8, 6], off=[-16, 0], lean=-5, b={"torso": 14, "head": 24, "upperarm_n": -10, "upperarm_f": -22}),
        K(0.36, "io", pel=[-5, 9], off=[-14, 0], lean=-7, b={"torso": -9, "head": -16, "upperarm_n": 6, "upperarm_f": 12}),
        K(0.66, "io", off=[-5, 0], lean=2, b={"torso": 4, "head": 9, "upperarm_f": -4}),
    ], plant=True, still=0.9)
    d["hit_heavy"] = clip(1.15, [
        K(0.07, "snap", pel=[-12, 14], off=[-34, 0], lean=-9, b={"torso": 24, "head": 34, "upperarm_n": -18, "upperarm_f": -38}),
        K(0.32, "io", pel=[-6, 18], off=[-34, 0], lean=-13, b={"torso": -14, "head": -26, "upperarm_n": 10, "upperarm_f": 22}),
        K(0.58, "io", pel=[2, 14], off=[-20, 0], lean=5, b={"torso": 12, "head": 18, "upperarm_f": -8}),
        K(0.8, "io", off=[-6, 0], lean=-1, b={"torso": -2, "head": -4}),
    ], plant=True, still=1.0)
    return d


def barnacle_knight():
    """An oath kept long after the reason for it: ceremony and stone. He moves like a statue that has decided to; each move is finished before the next begins."""
    n = lambda u, f, p: foe_arm("barnacle_knight", "n", u, f, "sword", p)
    f = lambda u, fo, p: foe_arm("barnacle_knight", "f", u, fo, "shield", p)
    d = {"sway": 0.0}
    d["idle"] = clip(7.4, [
        K(0.0, "flow", pel=[0, 2], b=M(n(107, -18, -112), torso=0, head=0, upperarm_f=0)),
        K(0.2, "flow", b={"head": -4}),
        K(0.34, "flow", pel=[6, 6], b=M(n(102, -24, -102), torso=2.5, upperarm_f=-3)),
        K(0.5, "flow", b={"head": 5}),
        K(0.68, "flow", pel=[-5, 5], b=M(n(112, -14, -122), torso=-2, upperarm_f=3)),
        K(0.84, "flow", b={"head": 1}),
    ], loop=True, plant=True)
    # the salute he gave when there was someone to give it to
    d["act_vigil"] = short(clip(3.0, [
        K(0.24, "io", pel=[-2, -1], b=M(n(66, -62, -92), torso=-3, head=2)),
        K(0.6, "lin", pel=[-2, -1], b=M(n(65, -63, -91), torso=-3, head=9)),
        K(0.72, "out", pel=[2, 4], b=M(n(70, 20, 30), torso=2, head=2)),
        K(0.8, "lin", b=M(n(71, 21, 32), torso=2, head=2)),
    ], plant=True))
    d["act_rim"] = short(clip(1.9, [
        K(0.2, "io", pel=[-3, 4], b=M(n(60, -50, -84), torso=-4, head=1)),
        K(0.3, "snap", pel=[2, 8], b=M(n(62, -6, -30), torso=3, head=4, upperarm_f=3)),
        K(0.44, "out", pel=[-3, 4], b=M(n(60, -50, -84), torso=-4, head=1, upperarm_f=0)),
        K(0.54, "snap", pel=[3, 9], b=M(n(62, -6, -30), torso=4, head=5, upperarm_f=4)),
        K(0.7, "lin", b=M(n(62, -8, -34), torso=3, head=4)),
    ], plant=True))
    d["stance_attack"] = clip(3.2, [
        K(0.0, "flow", pel=[-8, 16], b=M(n(138, 30, -118), f(40, 10, 82), torso=-8, head=7)),
        K(0.5, "flow", pel=[-6, 19], b=M(n(140, 34, -126), f(42, 12, 84), torso=-6, head=6)),
    ], loop=True, plant=True)
    d["stance_guard"] = clip(3.4, [
        K(0.0, "flow", pel=[4, 24], b=M(n(100, 0, -80), f(20, -20, 80), torso=6, head=6)),
        K(0.5, "flow", pel=[5, 27], b=M(n(100, 2, -76), f(22, -18, 82), torso=7, head=7)),
    ], loop=True, plant=True)
    d["life"] = {"breath": {"rate": 8, "deep": 0.7}, "gap": [6.0, 12.0], "acts": {"act_vigil": 2, "act_rim": 2}, "stance": {"attack": "stance_attack", "guard": "stance_guard"}}
    d["crush"] = short(clip(1.7, [
        K(0.2, "io", pel=[-6, 10], b=M(n(80, -50, -90), torso=-5, head=3)),
        K(0.4, "io", pel=[-14, 2], lean=-5, b=M(n(-116, -160, -176), f(60, 20, 84), torso=-13, head=8)),
        K(0.5, "lin", pel=[-15, 2], lean=-6, b=M(n(-118, -164, -182), torso=-14, head=8)),
        K(0.57, "snap", pel=[24, 40], lean=9, sq=0.96, b=M(n(0, -14, 10), f(120, 90, 100), torso=20, head=-6)),
        K(0.72, "lin", pel=[25, 42], lean=9, sq=0.96, b=M(n(2, -12, 12), torso=21, head=-6)),
        K(0.88, "io", pel=[4, 12], lean=1, b=M(n(84, -4, -60), f(84, 34, 84), torso=4, head=2)),
    ], impact=0.57, plant=True, still=1.0, fx="melee", dash=[0.3, 0.54, 0.74, 0.97], stay=262, hop=9, big=True))
    # the shield goes first and he goes behind it
    d["bash"] = short(clip(1.3, [
        K(0.24, "out", pel=[-16, 22], lean=-5, b=M(n(130, 40, -40), f(110, 60, 92), torso=-10, head=6)),
        K(0.34, "lin", pel=[-17, 23], lean=-5, b=M(n(131, 41, -40), f(112, 62, 92), torso=-11, head=6)),
        K(0.48, "snap", pel=[26, 28], lean=11, b=M(n(140, 80, 0), f(-10, -30, 58), torso=16, head=-4)),
        K(0.58, "out", pel=[28, 28], off=[10, 0], lean=12, b=M(n(140, 80, 4), f(-14, -36, 50), torso=18, head=-4)),
        K(0.8, "io", pel=[4, 12], lean=1, b=M(n(110, 0, -90), f(83, 32, 84), torso=4, head=2)),
    ], impact=0.48, plant=True, still=1.0, fx="crush", dash=[0.3, 0.47, 0.64, 0.94], stay=236, hop=8, edge={"bone": "none"}))
    # down on one knee behind it, sword point on the stones: nothing passes
    d["encrust"] = short(clip(1.6, [
        K(0.2, "io", pel=[-2, -2], b=M(n(66, -62, -92), torso=-4, head=-3)),
        K(0.36, "in", pel=[-6, 112], b=M(n(38, -26, 74), f(30, 4, 84), torso=8, head=10)),
        K(0.46, "out", pel=[-6, 108], b=M(n(38, -24, 76), f(32, 6, 84), torso=7, head=12)),
        K(0.78, "lin", pel=[-6, 110], b=M(n(38, -24, 76), torso=7, head=13)),
    ], impact=0.36, plant=True, still=1.0, fx="ward"))
    d["intents"] = {"Encrust": "encrust", "Crushing Blow": "crush", "Shield Bash": "bash"}
    # stone does not flinch: the shell takes it, he gives a hand's breadth, and the helm comes slowly back to you
    d["hit"] = clip(0.8, [
        K(0.07, "snap", off=[-7, 0], lean=-1.5, b={"torso": -4, "head": -9, "upperarm_f": 5}),
        K(0.3, "lin", off=[-6, 0], lean=-1.5, b={"torso": -4, "head": -9}),
        K(0.85, "io", off=[-1, 0], b={"torso": 0, "head": 2}),
    ], plant=True, still=0.8)
    d["hit_heavy"] = clip(1.2, [
        K(0.07, "snap", pel=[-6, 14], off=[-24, 0], lean=-5, b={"torso": -9, "head": -16, "upperarm_n": 12, "upperarm_f": 14}),
        K(0.3, "in", pel=[2, 32], off=[-24, 0], lean=2, b={"torso": 11, "head": 15, "upperarm_n": 0, "upperarm_f": 0}),
        K(0.6, "lin", pel=[2, 30], off=[-22, 0], lean=2, b={"torso": 10, "head": 12}),
        K(0.86, "io", pel=[0, 8], off=[-6, 0], b={"torso": 2, "head": -3}),
    ], plant=True, still=1.0)
    return d


def siren():
    """She never stops arriving. A wave runs up her from the pool to the fingers, over and over, and every move is that wave let go."""
    n = lambda u, f: foe_arm("siren", "n", u, f)
    f = lambda u, fo: foe_arm("siren", "f", u, fo)
    d = {"sway": 0.0}

    def wave(T, amp, base=None, extra=None, turns=1):
        """The wave as keys: each bone up the body peaks a little after the one below it."""
        import math
        order = [("tail_1", 3.2, 0.0), ("tail_2", 5.0, 0.1), ("torso", 6.0, 0.22), ("head", 7.0, 0.38), ("upperarm_f", 9.0, 0.34), ("forearm_f", 14.0, 0.46), ("hand_f", 18.0, 0.56),
                 ("upperarm_n", 6.0, 0.4), ("forearm_n", 9.0, 0.5), ("hand_n", 12.0, 0.6), ("tail_end", 16.0, 0.3)]
        ks = []
        N = 8 * turns
        for i in range(N):
            t = i / N
            b = {}
            for bone, a, lag in order:
                b[bone] = round((base or {}).get(bone, 0) + amp * a * math.sin(2 * math.pi * (t * turns - lag)), 1)
            ks.append(K(round(t, 4), "flow", b=b))
        return clip(T, ks, loop=True)
    d["idle"] = wave(3.9, 1.0)
    # one finger at a time: come
    d["act_beckon"] = clip(2.4, [
        K(0.2, "io", b=M(f(8, -16), torso=6, head=-9)),
        K(0.36, "io", b=M(f(22, -84), hand_f=-26, torso=2, head=-13)),
        K(0.48, "io", b=M(f(10, -22), hand_f=16, torso=6, head=-8)),
        K(0.64, "io", b=M(f(24, -92), hand_f=-30, torso=0, head=-14)),
        K(0.82, "io", b=M(f(24, -46), hand_f=0, torso=0, head=0)),
    ])
    d["act_laugh"] = clip(1.9, [
        K(0.16, "out", b={"torso": -9, "head": -20, "jaw": 14, "tail_2": -5}),
        K(0.26, "flow", b={"torso": -6, "head": -15, "jaw": 4}),
        K(0.36, "flow", b={"torso": -10, "head": -21, "jaw": 15}),
        K(0.46, "flow", b={"torso": -6, "head": -15, "jaw": 4}),
        K(0.56, "flow", b={"torso": -10, "head": -20, "jaw": 13}),
        K(0.74, "io", b={"torso": 3, "head": 4, "jaw": 0, "tail_2": 0}),
    ])
    d["stance_attack"] = wave(1.9, 0.6, {"torso": -9, "head": 8, "tail_2": -6, "upperarm_f": 8, "upperarm_n": 12})
    d["stance_cast"] = wave(1.6, 0.5, {"torso": -12, "head": -8, "tail_1": -5, "upperarm_f": -14, "upperarm_n": 20})
    d["life"] = {"breath": {}, "gap": [3.5, 8.0], "acts": {"act_beckon": 3, "act_laugh": 2}, "stance": {"attack": "stance_attack", "cast": "stance_cast"}}
    # she rises out of the pool to the full length of her and opens her mouth
    d["song"] = short(clip(2.0, [
        K(0.14, "io", sq=0.96, b=M(f(50, 0), n(120, 80), torso=16, head=18, tail_1=5, tail_2=6)),
        K(0.34, "out", sq=1.07, b=M(f(-34, -64), n(200, 236), torso=-19, head=-26, tail_1=-7, tail_2=-9, jaw=6)),
        K(0.42, "snap", sq=1.075, b=M(f(-40, -72), n(206, 244), torso=-22, head=-31, jaw=26)),
        K(0.52, "flow", b={"head": -26, "jaw": 20, "torso": -20}),
        K(0.62, "flow", b={"head": -32, "jaw": 27, "torso": -23}),
        K(0.72, "flow", sq=1.07, b={"head": -26, "jaw": 21, "torso": -20}),
        K(0.8, "io", b=M(f(-20, -60), n(170, 180), torso=-10, head=-14, jaw=8)),
    ], impact=0.46, still=1.0, fx="hex_all"))
    # the hand goes out as if to be kissed, and then it closes
    d["lure"] = short(clip(1.45, [
        K(0.24, "io", b=M(f(20, -20), hand_f=10, torso=8, head=-14, tail_2=4)),
        K(0.4, "flow", b=M(f(0, -8), hand_f=22, torso=15, head=-20, tail_2=8, tail_1=4)),
        K(0.5, "snap", b=M(f(40, -88), hand_f=-34, torso=-13, head=9, jaw=16, tail_2=-8, tail_1=-4)),
        K(0.64, "lin", b=M(f(42, -92), hand_f=-36, torso=-14, head=10, jaw=17)),
        K(0.8, "io", b=M(f(28, -56), hand_f=0, torso=-3, head=2, jaw=0)),
    ], impact=0.5, still=1.0, fx="hex"))
    # drawn down like a snake, and the whole pool thrown with her
    d["spray"] = short(clip(1.35, [
        K(0.3, "out", sq=0.94, b=M(f(104, 40), n(176, 196), torso=-20, head=14, tail_1=-9, tail_2=-14)),
        K(0.38, "lin", sq=0.935, b=M(f(106, 42), n(178, 200), torso=-21, head=15, tail_1=-9, tail_2=-15)),
        K(0.5, "snap", sq=1.03, b=M(f(2, -14), n(16, -6), torso=24, head=-22, jaw=20, tail_1=9, tail_2=13)),
        K(0.64, "out", b=M(f(-8, -30), n(4, -22), torso=26, head=-22, jaw=14, tail_1=9, tail_2=13)),
        K(0.82, "io", sq=1.0, b=M(f(20, -36), n(110, 90), torso=7, head=-3, jaw=0, tail_1=2, tail_2=3)),
    ], impact=0.5, release=0.48, still=1.0, fx="wave"))
    d["intents"] = {"Drowning Song": "song", "Lure": "lure", "Brine Spray": "spray"}
    d["hit"] = clip(0.75, [
        K(0.1, "snap", b={"tail_1": -5, "tail_2": -9, "torso": -14, "head": -20, "jaw": 20, "upperarm_f": -20, "upperarm_n": 20}),
        K(0.4, "flow", b={"tail_1": 3, "tail_2": 7, "torso": 10, "head": 6, "jaw": 8, "upperarm_f": 12, "upperarm_n": -8}),
        K(0.7, "flow", b={"tail_1": -1, "tail_2": -3, "torso": -4, "head": -7, "jaw": 0, "upperarm_f": -4, "upperarm_n": 3}),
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
