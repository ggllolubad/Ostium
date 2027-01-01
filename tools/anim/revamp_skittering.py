#!/usr/bin/env python3
"""The skittering ones, each move its own (2026-12-31). Skittering: still, then somewhere else, then still; many feet and none of them together; the body hangs between them and arrives first. Flocks and swarms:
every one goes its own way to the same place, and no two at once. Words as in revamp_common.py.   python3 tools/anim/revamp_skittering.py [foe ...]"""
import json, math, os, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import at

ease = lambda v: max(0.0, min(1.0, v)) ** 2 * (3 - 2 * max(0.0, min(1.0, v)))


def bones(key):
    return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/rigs_li", key + ".json")))["bones"]


def swoop(names, hits, goal, dur, flap, n=64, out=0.10, wind=0.14, back=0.27, over=120.0, pull=(-26, -46), lean=(-14, 20), rest=None):
    """One after another they draw back, go (in `out` of the clip), are at goal(name) at hits[name], and come home over the top in `back`. goal: the move from home, x toward the heroes. flap(name, t) is what it turns by
    while it does nothing else."""
    keys = []
    for i in range(1, n):
        t = 0.96 * i / n; b, sh = {}, {}
        for g in names:
            h = hits[g]; tx, ty = goal(g); u1 = h - out; u0 = u1 - wind * 0.4
            if t < u0: v = ease((t - u0 + wind) / wind); p, a = (pull[0] * v, pull[1] * v), lean[0] * v
            elif t < u1: v = (t - u0) / (u1 - u0); p, a = (pull[0] * (1 + .3 * v), pull[1] * (1 + .3 * v)), lean[0] + (lean[1] - lean[0]) * v
            elif t < h: v = ((t - u1) / (h - u1)) ** 1.6; p, a = (pull[0] * 1.3 * (1 - v) + tx * v, pull[1] * 1.3 * (1 - v) + ty * v), lean[1] * (1 + .4 * v)
            else: v = min(1.0, (t - h) / back); e = ease(v); p, a = (tx * (1 - e), ty * (1 - e) - over * math.sin(math.pi * v)), lean[1] * 1.4 * max(0.0, 1 - v * 6) - lean[1] * math.sin(math.pi * v)
            f = flap(g, t); sh[g] = [round(p[0], 1), round(p[1] - 0.35 * f, 1)]; b[g] = round(a + f, 1)
        keys.append(K(round(t, 3), "lin", b=b, s=sh))
    return keys + [K(0.985, "io", b={g: 0 for g in names}, s={g: [0, 0] for g in names})]


def crab(key, N, F, tip, pel_max, air):
    s = Foe(key)
    claws = lambda n=(0, 0, 0), f=(0, 0, 0): dict({f"claw_n_{i + 1}": n[i] for i in range(3)}, **{f"claw_f_{i + 1}": f[i] for i in range(3)})
    return s, claws


def kettle_crab():
    """It has been boiled and it did not take. Rules: the feet go sideways in little runs and the shell hardly knows; the big claw is the one it shows you and the low one is the one it uses; steam before everything. Fault to
    expect: a toy on wheels."""
    s, C = crab("kettle_crab", 0, 0, 0, 0, 0)
    P = lambda b=0, e=0, n=(0, 0, 0), f=(0, 0, 0): dict(dict(body=b, eyes=e), **C(n, f))
    REST, LOW, HIGH = P(), (30, 440), (80, 290)
    steam = lambda t, till, z=90, go=150: cue("steam", t, "body", (200, 330), till=till, every=0.03, size=z, way=[0.1, -1], go=go)
    END_ = K(0.96, "io", b=REST, pel=[0, 0], off=[0, 0])
    s.move("Boiled Pinch", "pinch", 1.7, [K(0.14, "io", b=P(2, 4, (4, 4, 4), (-6, -4, 0)), pel=[-6, 5]), K(0.34, "io", b=P(-7, -4, (-16, -22, -12), (-20, -12, -10)), pel=[-16, -6], off=[-24, 0]), K(0.43, "lin", b=P(-8, -4, (-18, -24, -14), (-22, -14, -12)), pel=[-18, -7], off=[-28, 0]), K(0.51, "in", b=P(9, 6, (-14, -4, 14), (26, 26, 14)), pel=[18, 4], off=[40, 0]), K(0.55, "snap", b=P(10, 6, (-6, 2, -16), (32, 30, 2)), pel=[20, 5], off=[46, 0]), K(0.70, "lin", b=P(9, 6, (-7, 1, -14), (31, 29, 3)), pel=[18, 5], off=[42, 0]), END_],
        [steam(0.20, 0.44, 60, 90), cue("steam", 0.53, "foe", (0, -60), till=0.64, every=0.03, size=90, go=60), blood(0.545, -60, 120, (0.3, -0.8)), cue("sparks", 0.545, "foe", (0, -60), n=10), cue("shake", 0.545, size=5), cue("dust", 0.52, "floor", (60, 0), size=110)], impact=0.54, fx="melee", stand=False, **NO)
    shiver = [K(round(0.22 + 0.025 * i, 3), "lin", b=P((1.5 if i % 2 else -1.5), 0, (-10, -6, (8 if i % 2 else -4)), (-8, -4, (8 if i % 2 else -6))), pel=[(3 if i % 2 else -3), 7]) for i in range(10)]
    s.move("Vent Steam", "vent", 2.1, [K(0.16, "io", b=P(0, 6, (6, 6, 2), (-4, 0, 0)), pel=[0, 7])] + shiver + [K(0.53, "snap", b=P(-12, -10, (-34, -30, 14), (-26, -16, 16)), pel=[-6, -18]), K(0.74, "lin", b=P(-11, -10, (-32, -28, 12), (-24, -14, 14)), pel=[-6, -16]), END_],
        [steam(0.24, 0.50, 60, 80), cue("embers", 0.34, "body", (200, 340), till=0.50, every=0.04, n=2), steam(0.52, 0.74, 170, 330), cue("steam", 0.53, "floor", (100, -60), till=0.72, every=0.025, size=170, way=[1, -0.1], go=330), at(0.53, send("gust", "body", (150, 360), 0.11, of="steam", hard=1.5, last=True)), cue("light", 0.53, "body", (200, 380), size=560, e="fire", hard=1.9, **{"for": 0.5}), cue("shake", 0.53, size=5)], impact=0.64, fx="hex_all", top=0.16, stand=True, **NO)
    # shut: both claws across the front of it and the belly on the stones
    s.move("Hard Shell", "shell", 1.8, [K(0.16, "io", b=P(-5, -4, (-14, -10, 0), (-12, -8, 0)), pel=[0, -10]), K(0.30, "in", b=P(3, 14, (-30, -46, -30), (34, 34, 8)), pel=[0, 8]), K(0.36, "out", b=P(1, 12, (-28, -42, -28), (32, 32, 7)), pel=[0, 7]), K(0.78, "lin", b=P(1, 12, (-28, -42, -28), (32, 32, 7)), pel=[0, 7]), END_],
        [cue("dust", 0.30, "floor", size=230), cue("stamp", 0.30, "floor", (0, 0), size=180, n=5), cue("sparks", 0.30, "body", (120, 400), n=8), cue("shake", 0.30, size=4), steam(0.34, 0.60, 50, 70)], impact=0.32, fx="ward", top=0.14)
    return s.d


def tide_crab():
    """It lives in a lantern now; somebody else did. Rules: the lantern is heavy and late; the dead arm on the far claw waves when the claw does; it goes sideways. Fault to expect: the other crab in blue."""
    s, C = crab("tide_crab", 0, 0, 0, 0, 0)
    P = lambda b=0, sh=0, e=0, n=(0, 0, 0, 0), f=(0, 0, 0, 0): dict(dict(body=b, shell=sh, eye_n=e, eye_f=-e), **{f"claw_n_{i + 1}": n[i] for i in range(4)}, **{f"claw_f_{i + 1}": f[i] for i in range(4)})
    REST, MAW, LAMP = P(), (60, 410), (244, 290)
    wet = lambda t, on="floor", a=(120, -10), z=150, way=(1, -0.6): cue("splash", t, on, a, size=z, way=list(way))
    END_ = K(0.96, "io", b=REST, pel=[0, 0], off=[0, 0])
    s.move("Pinch", "pinch", 1.7, [K(0.14, "io", b=P(-2, 4, 8), pel=[6, 5], off=[10, 0]), K(0.34, "io", b=P(5, -8, -8, (-5, -5, -14, 10), (-6, -10, -12, -8)), pel=[-14, 3], off=[-44, 0]), K(0.43, "lin", b=P(6, -9, -8, (-5, -7, -16, 12), (-6, -12, -14, -8)), pel=[-16, 3], off=[-50, 0]), K(0.51, "in", b=P(-5, 9, 6, (3, 1, 18, 20), (14, 16, 14, 10)), pel=[18, -4], off=[56, 0]), K(0.545, "snap", b=P(-3, 12, 6, (2, 6, 20, -24), (16, 20, 16, 16)), pel=[20, -2], off=[62, 0]), K(0.69, "lin", b=P(-3, 6, 4, (2, 4, 18, -20), (14, 18, 14, 12)), pel=[18, -2], off=[58, 0]), END_],
        [wet(0.45, z=90), cue("crown", 0.52, "foe", (0, 6), size=110), blood(0.54, -50, 130, (0.3, -0.9)), cue("chips", 0.54, "foe", (0, -50), n=8, hard=0.6), *thud(0.54, 110, 4, 5)], impact=0.535, fx="melee", stand=False, **NO)
    # the arm points, the claw opens, and it all comes out of the lantern
    s.move("Brine Spray", "brine", 2.1, [K(0.18, "io", b=P(6, -6, 6, (0, 10, 0, 0), (-4, 6, 8, 10)), pel=[-8, 0]), K(0.38, "io", b=P(-10, 12, -8, (8, -22, -6, 10), (-10, -16, -8, -24)), pel=[-12, -12]), K(0.46, "lin", b=P(-11, 13, -8, (9, -23, -6, 12), (-10, -18, -9, -26)), pel=[-13, -13]), K(0.53, "snap", b=P(10, -18, 8, (-20, -62, -28, 0), (20, 26, 18, 14)), pel=[14, -8]), K(0.74, "lin", b=P(9, -16, 8, (-19, -60, -27, 0), (19, 25, 17, 13)), pel=[13, -8]), END_],
        [cue("drip", 0.30, "shell", LAMP, till=0.50, every=0.03, n=2, size=34, wet="water"), *[cue("splash", round(0.53 + 0.02 * i, 3), "shell", (180, 300), size=170 + 14 * i, way=[1, -0.3]) for i in range(6)], at(0.53, send("water", "shell", (180, 300), 0.11, hard=1.5, high=70.0, last=True)), cue("crown", 0.64, "foe", (0, 6), size=240), cue("splash", 0.64, "foe", (0, -40), size=260, way=[0.3, -1]), cue("shake", 0.64, size=4)], impact=0.64, fx="hex_all", top=0.16, stand=True, **NO)
    s.move("Shell Up", "up", 1.9, [K(0.16, "io", b=P(-4, 6, 4, (-6, -8, 0, 0), (-4, -6, -6, 0)), pel=[0, -12]), K(0.28, "in", b=P(1, -10, 30, (-20, -70, -30, 0), (16, 28, 20, 10)), pel=[6, 7]), K(0.34, "out", b=P(0, 7, 30, (-18, -66, -28, 0), (15, 26, 18, 9)), pel=[6, 6]), K(0.44, "io", b=P(0, -2, 30, (-18, -66, -28, 0), (15, 26, 18, 9)), pel=[6, 6]), K(0.78, "lin", b=P(0, 0, 30, (-18, -66, -28, 0), (15, 26, 18, 9)), pel=[6, 6]), END_],
        [cue("dust", 0.28, "floor", size=200), cue("stamp", 0.28, "floor", (0, 0), size=170, n=5), cue("crown", 0.30, "floor", (0, 4), size=170), cue("shake", 0.285, size=4), cue("light", 0.34, "shell", LAMP, size=300, e="water", hard=1.2, **{"for": 0.8})], impact=0.30, fx="ward", top=0.14)
    return s.d


def pit_crawler():
    """It came up the shaft with the coal. Rules: the front half is a neck and the back half is a road; feelers first; the legs never stop, they only go slower. Fault to expect: a snake."""
    s = Foe("pit_crawler", runs=False, floor_lift=False, burrows=["antenna_n", "antenna_f", "head", "fang_n", "fang_f"] + [f"leg_{i}" for i in range(1, 21)])
    LEG = [f"leg_{i}" for i in range(1, 21)]
    ripple = lambda t, a=9: {l: round(a * math.sin(t * 34 - i * 0.9), 1) * (1 if i < 10 else 0.9) for i, l in enumerate(LG)}
    LG = LEG
    def P(f=(0, 0, 0), h=0, fang=0, ant=0, b=(0, 0, 0), t=0.0, a=0):
        q = dict(seg_f1=f[0], seg_f2=f[1], seg_f3=f[2], head=h, fang_n=fang, fang_f=-fang, antenna_n=ant, antenna_f=ant * 0.7, seg_b1=b[0], seg_b2=b[1], seg_b3=b[2])
        return dict(q, **(ripple(t, a) if a else {l: 0 for l in LG}))
    REST, FANG, O = P(), (100, 390), {"body": [0, 0]}
    END_ = K(0.97, "io", b=REST, s=O, off=[0, 0])
    s.move("Venom Mandibles", "fangs", 1.8, [K(0.14, "io", b=P((2, 3, 4), 6, -8, 10, t=.14, a=6)), K(0.34, "io", b=P((-8, -12, -14), 14, -24, -16, t=.34, a=9)), K(0.43, "lin", b=P((-9, -13, -15), 15, -28, -18, t=.43, a=9)), K(0.515, "in", b=P((20, 22, 18), -22, -26, -24, t=.515, a=4), off=[70, 0]), K(0.55, "snap", b=P((24, 25, 20), -14, 14, -10, t=.55, a=3), off=[80, 0]), K(0.70, "lin", b=P((22, 23, 18), -12, 12, -6, t=.7, a=3), off=[72, 0]), END_],
        [cue("drip", 0.28, "head", FANG, till=0.48, every=0.04, n=1, size=28, wet="venom"), cue("gust", 0.50, "foe", (40, -100), size=180, n=5), blood(0.545, -95, 130, (0.5, -0.6)), cue("splash", 0.55, "foe", (0, -95), size=130, wet="venom"), cue("sparks", 0.545, "head", FANG, n=6), cue("shake", 0.545, size=5)], impact=0.54, fx="melee", stand=True, **NO)
    # over the top of them, and the rest of it follows
    s.move("Coil", "coil", 2.2, [K(0.18, "io", b=P((-6, -8, -8), -6, -6, -14, (4, 5, 6), .18, 9)), K(0.34, "io", b=P((-12, -14, -16), -8, -14, -20, (8, 10, 12), .34, 12)), K(0.46, "io", b=P((16, 26, 34), 24, -10, -30, (4, 6, 8), .46, 12), off=[130, 0], s={"body": [0, -10]}), K(0.56, "in", b=P((24, 40, 46), 34, 8, -44, (-2, -2, -2), .56, 12), off=[176, 0], s={"body": [0, -4]}), K(0.64, "snap", b=P((28, 46, 52), 40, 16, -50, (0, 0, 0), .64, 6), off=[184, 0]), K(0.78, "lin", b=P((28, 45, 51), 39, 15, -48, (0, 0, 0), .78, 6), off=[182, 0]), END_],
        [cue("dust", 0.36, "floor", size=150), cue("dust", 0.50, "foe", till=0.64, every=0.04, size=150), *thud(0.64, 150, 5, 6), blood(0.645, -70, 110, (-0.5, -0.6)), cue("shards", 0.645, "foe", (0, -60), n=6, col="8a6a2c")], impact=0.635, fx="crush", stand=True, over=[0.44, 0.84], **NO)
    picks = [K(round(0.42 + 0.03 * i, 3), "lin", b=dict(P((10, 14, 10), -24, -8, -20), **{l: (26 if (i + j) % 3 == 0 else -14) * (1 if j > 9 else 0.4) for j, l in enumerate(LG)}), off=[60 + 7 * i, 0]) for i in range(9)]
    s.move("Legs Like Picks", "picks", 2.1, [K(0.18, "io", b=P((-4, -6, -6), -4, 0, -8, t=.18, a=12)), K(0.34, "io", b=P((-12, -16, -14), -10, -8, -22, (6, 8, 10), .34, 18))] + picks + [K(0.72, "io", b=P((6, 8, 6), -10, 0, -8, t=.72, a=8), off=[90, 0]), END_],
        [q for i in range(6) for q in (cue("sparks", round(0.44 + 0.045 * i, 3), "foe", (-24 + 16 * (i % 4), -20 - 26 * (i % 3)), n=5, hard=0.7), blood(round(0.445 + 0.045 * i, 3), -40 - 24 * (i % 3), 60, ((0.6 if i % 2 else -0.5), -0.5)), cue("shake", round(0.44 + 0.045 * i, 3), size=2.5))] + [cue("dust", 0.42, "foe", till=0.66, every=0.06, size=110)], impact=0.44, hits=[0.44, 0.53, 0.62], fx="pierce", stand=True, over=[0.38, 0.74], **NO)
    return s.d


def rift_crawler():
    """There are eyes down both sides of it and the mouth is at the end. Rules: it rears from the middle and the hind feet hold; four great legs and it pays for each; what it bites is gone. Fault to expect: a caterpillar."""
    from feet_up import feet_up
    UP = feet_up("rift_crawler"); s = Foe("rift_crawler", runs=False, floor_lift=False, stays=True)
    def P(f=(0, 0), h=0, m=0, b=(0, 0), legs=(0, 0, 0, 0)):      # legs: how far each foot is off the floor; the front one goes with the segment it is on
        return dict(seg_f1=f[0], seg_f2=f[1], head=h, mandible_n=m, mandible_f=-m, seg_b1=b[0], seg_b2=b[1], **{f"leg_{i + 1}": (UP[f"leg_{i + 1}"](px) if px else 0) - (f[0] if i == 3 else 0) for i, px in enumerate(legs)})
    REST, MAW = P(), (110, 270)
    END_ = K(0.97, "io", b=REST, off=[0, 0], s={"body": [0, 0]})
    s.move("Rearing Lunge", "rear", 2.0, [K(0.16, "io", b=P((4, 8), 6, 4)), K(0.34, "io", b=P((-16, -24), 10, -18, (3, 4), (0, 0, 0, 40)), s={"body": [-8, 0]}), K(0.44, "lin", b=P((-18, -26), 12, -26, (3, 4), (0, 0, 0, 46)), s={"body": [-10, 0]}), K(0.52, "in", b=P((12, 30), -14, -26, (2, 2)), s={"body": [44, 2]}, off=[22, 0]), K(0.56, "snap", b=P((15, 34), -4, 20, (2, 2)), s={"body": [50, 3]}, off=[26, 0]), K(0.71, "lin", b=P((14, 32), -4, 18, (2, 2)), s={"body": [46, 3]}, off=[24, 0]), END_],
        [cue("drip", 0.30, "head", MAW, till=0.48, every=0.04, n=1, size=34, wet="ink"), cue("gust", 0.50, "foe", (60, -120), size=300, n=9, hard=1.2), *thud(0.55, 240, 8, 9), blood(0.55, -90, 180, (0.5, -0.7)), cue("light", 0.55, "foe", (0, -100), size=380, e="void", hard=1.6, **{"for": 0.3})], impact=0.545, fx="crush", big=True, stand=True, **NO)
    gulp = [k for i, t in enumerate((0.44, 0.56)) for k in (K(t - 0.05, "io", b=P((14, 36), -10, -30)), K(t, "snap", b=P((20, 46), 8, 18)))]
    s.move("Eat the Floor", "eat", 2.2, [K(0.18, "io", b=P((-6, -10), -8, 0, (2, 2))), K(0.34, "io", b=P((15, 40), 4, -34), off=[16, 0])] + gulp + [K(0.68, "io", b=P((-8, -14), -14, 4, (2, 2)), off=[16, 0]), K(0.79, "lin", b=P((-9, -14), -16, 2, (2, 2)), off=[16, 0]), END_],
        [q for t in (0.44, 0.56) for q in (cue("shards", t, "foe", (40, -10), n=12, col="5a5366", hard=1.1, way=[-0.4, -1]), cue("dust", t, "foe", (30, 0), size=190), cue("stamp", t, "foe", (20, 0), size=210, n=7), cue("shake", t, size=7), blood(t + 0.01, -50, 90, (0.4, -0.8)))] + [cue("light", 0.70, "body", (440, 440), size=420, e="void", hard=1.5, **{"for": 0.5})], impact=0.44, hits=[0.44, 0.56], fx="crush", stand=True, **NO)
    chew = [K(round(0.30 + 0.05 * i, 3), "io", b=P((6, 12), 14 + (4 if i % 2 else -4), (22 if i % 2 else -20), (3, 5))) for i in range(8)]
    s.move("Gnaw", "gnaw", 2.3, [K(0.18, "io", b=P((8, 16), 18, -12, (2, 3)))] + chew + [K(0.74, "io", b=P((-8, -12), -14, 8, (4, 6))), K(0.80, "lin", b=P((-8, -12), -14, 6, (4, 6))), END_],
        [cue("shards", round(0.32 + 0.10 * i, 3), "head", MAW, n=4, col="5a5366", hard=0.4, way=[0, 1]) for i in range(4)] + [cue("light", round(0.44 + 0.12 * i, 3), "body" if i else "seg_f2", ((260, 370), (400, 460), (540, 500))[i], size=340, e="void", hard=1.6, **{"for": 0.5}) for i in range(3)], impact=0.60, fx="heal", top=0.16)
    return s.d


def road_centipede():
    """The road moved. Rules: what stands up is a third of it; the legs go in a wave from the tail to the head; it strikes from above because it can. Fault to expect: the pit crawler, larger."""
    s = Foe("road_centipede", runs=False, floor_lift=False, burrows=[f"leg_{i}" for i in range(1, 30)] + ["antenna_n", "antenna_f"])
    LG = [f"leg_{i}" for i in range(1, 30)]
    def P(r=(0, 0, 0), h=0, c=0, ant=0, b=(0, 0, 0), t=0.0, a=0):
        q = dict(rear_1=r[0], rear_2=r[1], rear_3=r[2], head=h, claw_n=c, claw_f=-c * 0.8, antenna_n=ant, antenna_f=ant * 0.7, seg_b1=b[0], seg_b2=b[1], seg_b3=b[2])
        return dict(q, **{l: (round(a * math.sin(t * 30 - i * 0.55), 1) if a else 0) for i, l in enumerate(LG)})
    REST, CLAW, EYE = P(), (110, 290), (140, 225)
    END_ = K(0.97, "io", b=REST, s={"body": [0, 0]}, off=[0, 0])
    s.move("Venom Claws", "claws", 1.9, [K(0.14, "io", b=P((2, 4, 6), 8, -6, 8, t=.14, a=5)), K(0.34, "io", b=P((-6, -12, -16), 18, -30, -14, t=.34, a=8)), K(0.43, "lin", b=P((-6, -13, -17), 20, -36, -16, t=.43, a=8)), K(0.515, "in", b=P((14, 22, 16), -26, -34, -20, t=.5, a=4), s={"body": [20, 0]}, off=[40, 0]), K(0.55, "snap", b=P((16, 25, 18), -20, 22, -8, t=.55, a=3), s={"body": [24, 0]}, off=[46, 0]), K(0.71, "lin", b=P((15, 23, 17), -18, 18, -6, t=.7, a=3), s={"body": [22, 0]}, off=[42, 0]), END_],
        [cue("drip", 0.28, "head", CLAW, till=0.48, every=0.035, n=2, size=36, wet="venom"), cue("gust", 0.50, "foe", (60, -130), size=260, n=8), blood(0.55, -120, 160, (0.6, -0.6)), cue("splash", 0.555, "foe", (0, -110), size=200, wet="venom"), cue("shake", 0.55, size=7)], impact=0.545, fx="melee", stand=True, **NO)
    # up to the roof, and from there
    s.move("Downward Strike", "down", 2.2, [K(0.18, "io", b=P((8, 12, 8), 4, 0, 10, t=.18, a=8)), K(0.36, "io", b=P((-16, -14, 8), 34, -18, -20, (3, 2, 2), .36, 12), s={"body": [0, -16]}), K(0.45, "lin", b=P((-18, -15, 8), 38, -26, -24, (3, 2, 2), .45, 12), s={"body": [0, -18]}), K(0.53, "in", b=P((34, 30, 14), -6, -26, 10, t=.53, a=4), s={"body": [30, 0]}, off=[70, 0]), K(0.57, "snap", b=P((38, 34, 16), 2, 12, 16, t=.57, a=3), s={"body": [34, 0]}, off=[78, 0]), K(0.73, "lin", b=P((36, 32, 15), 2, 12, 12, t=.7, a=3), s={"body": [32, 0]}, off=[74, 0]), END_],
        [cue("gust", 0.51, "foe", (20, -200), size=360, n=12, hard=1.5, way=[0.3, 1]), *thud(0.56, 340, 11, 13), cue("shards", 0.56, "foe", (0, -20), n=18, col="5c5548", hard=1.4, way=[0, -1]), blood(0.565, -100, 190, (0.3, -0.9)), bits(0.44, "rear_2", (290, 360), "3c3a2a", 7, 0.6, (0, 1))], impact=0.56, fx="crush", big=True, stand=True, **NO)
    wave = [K(round(0.34 + 0.02 * i, 3), "lin", b=dict(P((2 - 0.6 * i, 3 - 0.4 * i, 2), -10, -8, -10, (2, 1, 1)), **{l: round(30 * math.exp(-((j - (i * 2.1)) / 3.2) ** 2), 1) * (1 if j % 2 else -1) for j, l in enumerate(LG)}), s={"body": [2 * i, 0]}, off=[4 * i, 0]) for i in range(17)]
    s.move("Leg Ripple", "ripple", 2.3, [K(0.18, "io", b=P((6, 8, 6), 10, 0, 8, (1, 1, 1), .18, 10)), K(0.32, "io", b=P((2, 3, 2), -10, -8, -10, (2, 1, 1)))] + wave + [K(0.74, "lin", b=P((-6, -3, 2), -8, -4, -6, (1, 0, 0), .74, 6), s={"body": [30, 0]}, off=[58, 0]), END_],
        [cue("dust", round(0.34 + 0.04 * i, 3), "floor", (-420 + 110 * i, 0), size=150) for i in range(6)] + [at(0.46, send("along", "floor", (240, 0), 0.14, of="dust", hard=1.2))] + [q for i, t in enumerate((0.60, 0.65, 0.70)) for q in (blood(t, -60 - 20 * i, 110, ((0.7 if i % 2 else -0.5), -0.6)), cue("shake", t, size=5), cue("sparks", t, "foe", (0, -60), n=7))], impact=0.60, hits=[0.60, 0.65, 0.70], fx="pierce", stand=True, **NO)
    s.move("Coil", "coil", 2.2, [K(0.18, "io", b=P((-4, -6, -4), -6, 0, -8, t=.18, a=12)), K(0.42, "io", b=P((24, 29, 27), 34, 6, 10, (4, 2, -2), .42, 16)), K(0.52, "lin", b=P((26, 31, 29), 38, 8, 12, (5, 3, -2), .52, 8)), K(0.79, "lin", b=P((26, 31, 29), 38, 8, 12, (5, 3, -2), .79, 4)), END_],
        [cue("dust", 0.24, "floor", (100, 0), till=0.50, every=0.05, size=190), cue("stamp", 0.50, "floor", (200, 0), size=220, n=6), cue("shake", 0.50, size=4)], impact=0.50, fx="ward", top=0.14)
    return s.d


def salamander():
    """It sleeps in the grate. Rules: it is a wet thing in a dry place: it is flat, and it bends side to side as it goes; the tail says what the head will do; still, and then done. Fault to expect: a lizard that gallops."""
    s = Foe("salamander", runs=False, floor_lift=False, stays=True)
    P = lambda s1=0, s2=0, h=0, j=0, t=(0, 0, 0), l=(0, 0, 0, 0): dict(spine_1=s1, spine_2=s2, head=h, jaw=j, tail_1=t[0], tail_2=t[1], tail_3=round(-t[2] * 0.5, 1), leg_fn_1=l[0], leg_ff_1=l[1], leg_hn_1=l[2], leg_hf_1=l[3])
    REST, MAW = P(), (60, 385)
    END_ = K(0.97, "io", b=REST, off=[0, 0], s={"spine_1": [0, 0]})
    s.move("Darting Bite", "bite", 1.5, [K(0.16, "io", b=P(1, 4, 6, 0, (4, 8, 10)), s={"spine_1": [0, 5]}), K(0.34, "io", b=P(-3, -8, -4, 10, (-10, -16, -20), (10, -8, -8, 8)), off=[-26, 0]), K(0.44, "lin", b=P(-3, -9, -4, 12, (-12, -18, -22), (10, -8, -8, 8)), off=[-30, 0]), K(0.51, "in", b=P(4, -8, -10, 30, (16, 20, 18), (-30, -26, 26, 24)), off=[210, -12]), K(0.545, "snap", b=P(3, -4, 2, -4, (12, 16, 12), (-20, -18, 18, 16)), off=[222, -14]), K(0.62, "io", b=P(-4, -6, 0, 0, (6, 10, 10), (12, 10, -14, -12)), off=[150, -10]), K(0.74, "in", b=P(1, 3, 6, 0, (-8, -10, -8)), off=[40, 0]), END_],
        [cue("embers", 0.38, "jaw", MAW, till=0.54, every=0.03, n=2), cue("dust", 0.46, "floor", size=90), blood(0.535, -60, 110, (0.5, -0.6)), cue("flame", 0.54, "foe", (0, -40), till=0.64, every=0.03, size=70), cue("light", 0.54, "foe", (0, -60), size=300, e="fire", hard=1.9, **{"for": 0.3}), cue("shake", 0.54, size=4), cue("dust", 0.745, "floor", size=90)], impact=0.535, fx="melee", stand=True, over=[0.46, 0.66], **NO)
    breathe = [K(round(0.28 + 0.06 * i, 3), "io", b=P((-2 if i % 2 else 2), (-8 if i % 2 else -2), (-10 if i % 2 else -2), 4, ((8 if i % 2 else -6), (12 if i % 2 else -10), (14 if i % 2 else -12))), s={"spine_1": [0, (-8 if i % 2 else 3)]}) for i in range(4)]
    s.move("Blotches Flare", "flare", 2.0, [K(0.18, "io", b=P(1, 6, 10, 0, (-4, -6, -8)), s={"spine_1": [0, 6]})] + breathe + [K(0.55, "snap", b=P(-10, -18, -18, 26, (20, 30, 34), (14, 12, 0, 0)), s={"spine_1": [6, -4]}), K(0.74, "lin", b=P(-9, -17, -17, 22, (18, 28, 30), (12, 10, 0, 0)), s={"spine_1": [6, -4]}), END_],
        [cue("light", round(0.28 + 0.06 * i, 3), "spine_1", (210, 410), size=220 + 60 * i, e="fire", hard=1.2 + 0.2 * i, **{"for": 0.3}) for i in range(4)] + [cue("embers", 0.34, "spine_1", (220, 400), till=0.56, every=0.02, n=3, way=[0, -1]), cue("flame", 0.54, "spine_1", (180, 390), till=0.70, every=0.025, size=80), cue("flame", 0.55, "tail_1", (270, 410), till=0.70, every=0.03, size=70), at(0.54, send("fire", "jaw", MAW, 0.08, hard=1.3, last=True)), cue("flame", 0.625, "foe", (0, -20), till=0.76, every=0.025, size=120), cue("light", 0.625, "foe", (0, -60), size=480, e="fire", hard=2.2, **{"for": 0.4}), cue("shake", 0.625, size=4)], impact=0.625, fx="fire", stand=True, **NO)
    s.move("Dart Aside", "aside", 1.7, [K(0.14, "io", b=P(2, 6, 8, 0, (-8, -12, -14)), s={"spine_1": [0, 6]}), K(0.22, "snap", b=P(-5, -12, -8, 6, (18, 24, 24), (22, 18, -20, -18)), off=[-70, -10]), K(0.30, "in", b=P(3, 8, 10, 0, (-12, -18, -18)), off=[-120, 0]), K(0.36, "snap", b=P(-3, -8, -18, 0, (10, 20, 26), (14, 10, -12, -10)), off=[-150, -3]), K(0.44, "io", b=P(-4, -14, -16, 0, (16, 24, 20), (14, 8, -12, -8)), off=[-160, 0]), K(0.76, "lin", b=P(-4, -14, -18, 0, (14, 22, 18), (14, 8, -12, -8)), off=[-156, 0]), END_],
        [cue("dust", 0.18, "floor", size=100), cue("dust", 0.305, "floor", size=110), cue("embers", 0.20, "spine_1", (220, 400), till=0.46, every=0.02, n=3, way=[0.6, -0.5])], impact=0.34, fx="ward", top=0.12)
    return s.d


def fuse_imp():
    """He has read one page of a book about powder. Rules: he cannot stand still and the torch is twice his weight; the fuse is his tail; he is pleased. Fault to expect: a goblin with a club."""
    s = Foe("fuse_imp")
    def P(t, h, n=(157, 391), way=-112, tl=(0, 0, 0), e=0, **k): return s.to(dict(dict(torso=t, head=h, tail_1=tl[0], tail_2=tl[1], tail_3=tl[2], ear_n=e, ear_f=-e), **k), "n", n, "torch", way)
    REST, FIRE, FUSE = dict(torso=0, head=0, tail_1=0, tail_2=0, tail_3=0, ear_n=0, ear_f=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), (80, 200), (268, 322)
    END_ = K(0.96, "io", b=REST, pel=[0, 0], lean=0, off=[0, 0])
    s.move("Throw the Torch", "throw", 1.9, [K(0.14, "io", b=P(8, 6, (164, 408), -100, (6, 8, 10)), pel=[2, 8]), K(0.32, "io", b=P(-18, 4, (236, 350), -52, (-16, -18, -14), 10), pel=[-12, 2], lean=-3), K(0.42, "lin", b=P(-20, 4, (242, 346), -46, (-18, -20, -16), 12), pel=[-13, 2], lean=-3), K(0.49, "in", b=P(16, -14, (112, 352), -172, (20, 24, 20), -14), pel=[14, 4], lean=4, off=[0, -18]), K(0.56, "out", b=P(24, -10, (108, 420), 160, (26, 30, 24), -10), pel=[18, 10], lean=5), K(0.64, "io", b=P(-4, -18, (150, 366), -110, (-20, -26, -24), 14), pel=[0, -8], off=[0, -20]), K(0.70, "in", b=P(6, -10, (152, 380), -110, (10, 14, 14), -8), pel=[0, 7]), K(0.76, "io", b=P(-4, -18, (150, 366), -110, (-18, -22, -20), 14), pel=[0, -8], off=[0, -16]), K(0.82, "in", b=P(5, -8, (152, 382), -110, (6, 10, 10), -6), pel=[0, 7]), K(0.87, "io", b=REST, pel=[0, 3]), END_],
        [cue("embers", 0.20, "torch", FIRE, till=0.48, every=0.025, n=3), at(0.49, send("hurl", "torch", FIRE, 0.15, col="ff9a2c", n=1, high=110.0, big=3.0, last=True)), at(0.495, send("fire", "torch", FIRE, 0.145, hard=0.9, high=110.0)), cue("flame", 0.645, "foe", (0, -20), till=0.78, every=0.025, size=120), cue("light", 0.645, "foe", (0, -90), size=560, e="fire", hard=2.4, **{"for": 0.5}), cue("embers", 0.645, "foe", (0, -60), n=20, hard=1.1), cue("shake", 0.645, size=5)], impact=0.645, fx="fire", stand=True, hide=[[0.492, 0.88, ["@torch", "@flame"]]], **NO)
    # it is his own tail. He has time to look at it
    hopk = [K(round(0.34 + 0.025 * i, 3), "lin", b=P((3 if i % 2 else -3), (16 if i % 2 else 10), (168, 404), -104, (-30, -34, (-30 if i % 2 else -14)), (16 if i % 2 else -8)), pel=[(3 if i % 2 else -3), (-2 if i % 2 else 7)], off=[0, (-20 if i % 2 else 0)]) for i in range(7)]
    s.move("Blow Up", "boom", 2.2, [K(0.14, "io", b=P(-8, -14, (164, 384), -106, (-14, -16, -10)), pel=[-3, 0]), K(0.26, "io", b=P(-4, -26, (172, 396), -100, (-34, -40, -34), 12), pel=[-4, 4]), K(0.32, "snap", b=P(-10, -32, (172, 392), -100, (-36, -42, -36), 20), pel=[-5, -4])] + hopk + [K(0.52, "in", b=P(28, 8, (186, 426), -84, (8, 10, 6), -20), pel=[2, 22]), K(0.575, "snap", b=P(-26, -28, (100, 330), -150, (-44, -40, -30), 26), pel=[0, -10], off=[10, -40]), K(0.60, "lin", b=P(-24, -26, (104, 332), -148, (-40, -38, -28), 24), off=[8, -42]), K(0.67, "in", b=P(14, 14, (168, 416), -96, (10, 12, 10), -12), pel=[0, 16], off=[0, 0]), K(0.82, "lin", b=P(10, 12, (166, 410), -98, (6, 8, 6), -10), pel=[0, 13], off=[0, 0]), END_],
        [cue("sparks", 0.16, "tail_3", FUSE, till=0.54, every=0.018, n=3, hard=0.7), cue("smoke", 0.30, "tail_3", FUSE, till=0.52, every=0.05, size=40), cue("light", 0.30, "tail_3", FUSE, size=300, e="fire", hard=1.6, **{"for": 0.7}), cue("powder", 0.56, "floor", (0, -60), hard=1.1), cue("burst", 0.56, "floor", (0, -70), size=300), cue("stamp", 0.56, "floor", (0, 0), size=420, n=14), at(0.56, send("fire", "torso", (200, 390), 0.06, hard=1.7, last=True)), at(0.56, send("along", "floor", (80, 0), 0.06, of="fire", hard=1.3)), cue("flame", 0.625, "foe", (0, -40), till=0.76, every=0.025, size=130), cue("light", 0.56, "floor", (0, -120), size=1100, e="fire", hard=3.4, **{"for": 0.4}), cue("shake", 0.56, size=13, **{"for": 0.5})], impact=0.62, fx="fire", stand=True, big=True, top=0.20, **NO)
    run_ = [K(round(0.20 + 0.055 * i, 3), "io", b=P(14, -14, (176, 388), -88, ((16 if i % 2 else -10), (18 if i % 2 else -14), (16 if i % 2 else -14)), (10 if i % 2 else -6)), pel=[0, (7 if i % 2 else -3)], off=[-26 * (i + 1), (0 if i % 2 else -10)]) for i in range(6)]
    s.move("Scamper", "scamper", 1.9, [K(0.14, "io", b=P(-12, -16, (160, 380), -108, (-10, -10, -8), 16), pel=[0, -6], off=[0, -8])] + run_ + [K(0.58, "snap", b=P(-10, -24, (166, 380), -104, (-14, -18, -16), 18), pel=[0, 0], off=[-150, 0]), K(0.78, "lin", b=P(-10, -26, (166, 380), -104, (-10, -14, -12), 18), pel=[0, 1], off=[-148, 0]), END_],
        [cue("dust", round(0.24 + 0.11 * i, 3), "floor", size=80) for i in range(3)] + [cue("embers", 0.20, "torch", FIRE, till=0.56, every=0.03, n=2)], impact=0.36, fx="ward", top=0.12)
    return s.d


def bellows_imp():
    """A bellows that somebody fed. Rules: the lid is the lungs: up, and it fills; down, and something comes out of the nozzle; the wings work the lid, not the air; it flies badly. Fault to expect: a bat."""
    s = Foe("bellows_imp", runs=False, dyn={"tail": {"g": 0.3, "max": 10.0}})
    def P(b, lid, w=0, arm=0, leg=0, t=0): return dict(body=b, lid=lid, wing_n=w, wing_f=w * 0.8, arm_n=arm, arm_f=arm * 0.8, leg_n=leg, leg_f=leg * 0.8, tail=t)
    REST, NOZ = P(0, 0), (18, 372)
    END_ = K(0.97, "io", b=REST, off=[0, 0])
    puff = lambda t, z=90, h=0.6: (at(t, send("fire", "body", NOZ, 0.10, hard=h)), cue("steam", t, "body", NOZ, size=z, way=[1, 0], go=170), cue("embers", t, "body", NOZ, n=10, hard=1.0, way=[1, 0]))
    fan = [k for i, t in enumerate((0.34, 0.48, 0.62)) for k in (K(t - 0.07, "io", b=P(-9, 20, 26, -10, 8, 8), off=[-14, -20]), K(t, "snap", b=P(8, -8, -30, 14, -10, -8), off=[10, 4]))]
    s.move("Fan the Flames", "fan", 2.2, [K(0.14, "io", b=P(4, 2, -10, 4, -4), off=[0, 10])] + fan + [K(0.78, "lin", b=P(6, -5, -20, 10, -8, -4), off=[8, 4]), END_],
        [q for t, z, h in ((0.34, 90, 0.5), (0.48, 120, 0.7), (0.62, 170, 1.2)) for q in puff(t, z, h)] + [cue("flame", 0.58, "foe", (0, -10), till=0.78, every=0.03, size=100), cue("light", 0.72, "foe", (0, -60), size=460, e="fire", hard=1.8, **{"for": 0.4}), cue("drawn", 0.27, "body", NOZ, size=70, n=6, hard=0.5), cue("drawn", 0.41, "body", NOZ, size=70, n=6, hard=0.5), cue("drawn", 0.55, "body", NOZ, size=90, n=8, hard=0.6)], impact=0.70, fx="hex_all", top=0.14, **NO)
    s.move("Peck", "peck", 1.6, [K(0.16, "io", b=P(-4, 6, 20, -6, 6), off=[-6, 8]), K(0.34, "io", b=P(-22, 10, 34, -18, 20, 12), off=[-34, -48]), K(0.43, "lin", b=P(-24, 11, 38, -20, 22, 14), off=[-38, -54]), K(0.51, "in", b=P(20, -4, -26, 26, -22, -14), off=[226, 10]), K(0.545, "snap", b=P(12, 8, -8, 10, -10, -6), off=[206, 2]), K(0.66, "io", b=P(-8, 10, 24, -6, 10, 8), off=[90, -40]), END_],
        [cue("gust", 0.46, "body", (200, 300), size=120, n=4), blood(0.51, -110, 100, (0.5, -0.5)), cue("sparks", 0.51, "foe", (0, -110), n=12), cue("embers", 0.515, "foe", (0, -110), n=8), cue("shake", 0.51, size=4)], impact=0.51, fx="pierce", stand=True, over=[0.44, 0.60], **NO)
    s.move("Flit", "flit", 1.8, [K(0.14, "io", b=P(6, 16, 30, 6, -6), off=[6, 16]), K(0.23, "snap", b=P(-14, -8, -34, -14, 16, 12), off=[-50, -66]), K(0.33, "io", b=P(4, 14, 28, 4, 0, -6), off=[-92, -50]), K(0.41, "snap", b=P(-10, -8, -32, -10, 12, 10), off=[-122, -104]), K(0.54, "io", b=P(6, 12, 24, 8, -4, -6), off=[-130, -70]), K(0.64, "io", b=P(2, -4, -18, 0, 4, 4), off=[-124, -84]), K(0.78, "io", b=P(4, 8, 16), off=[-86, -48]), END_],
        [cue("gust", 0.22, "floor", (0, -40), size=130, n=5), cue("steam", 0.23, "body", NOZ, size=50, way=[1, 0.3], go=90), cue("gust", 0.41, "floor", (0, -120), size=120, n=4), cue("steam", 0.41, "body", NOZ, size=50, way=[1, 0.3], go=90)], impact=0.36, fx="ward", top=0.10)
    # at the back of the friend in front, until they glow
    pump = [k for i, t in enumerate((0.32, 0.42, 0.52, 0.62)) for k in (K(t - 0.05, "io", b=P(18, 14, 20, 6, -6, 4), off=[26, 18]), K(t, "snap", b=P(21, -7, -18, 12, -10, -4), off=[32, 24]))]
    s.move("Stoke", "stoke", 2.2, [K(0.18, "io", b=P(14, 6, 10, 8, -8), off=[20, 10])] + pump + [K(0.79, "lin", b=P(18, 2, 0, 8, -8), off=[28, 20]), END_],
        [q for t in (0.32, 0.42, 0.52, 0.62) for q in (cue("embers", t, "body", NOZ, n=8, way=[1, 0.4]), cue("steam", t, "body", NOZ, size=60, way=[1, 0.4], go=110))] + [cue("light", 0.52, "foe", (0, -80), size=420, e="fire", hard=1.6, **{"for": 0.8}), cue("embers", 0.52, "foe", (0, -40), till=0.74, every=0.03, n=3, way=[0, -1])], impact=0.54, fx="might", top=0.14)
    return s.d


def gear_spider():
    """It was made to mend clocks and there was always another clock. Rules: each leg is a hand with one tool on it; it ticks: a move, a stop, a move; the works in its back go round whatever it does. Fault to expect: a real
    spider."""
    from feet_up import feet_up
    s = Foe("gear_spider", runs=False)
    NL = {f"leg_{d}{i}_{j}": 0 for d in "nf" for i in (1, 2, 3, 4) for j in (1, 2)}
    P = lambda b=0, h=0, m=0, **l: dict(dict(body=b, head=h, mandibles=m), **NL, **{}) | l
    REST, FOOT, MOUTH = P(), (56, 450), (80, 425)
    END_ = K(0.97, "io", b=REST, s={"body": [0, 0]}, off=[0, 0])
    tick = lambda t, n=3: cue("sparks", t, "body", (250, 400), n=n, hard=0.35)
    work = [K(round(0.28 + 0.06 * i, 3), "snap", b=P(-6, 8, (10 if i % 2 else -6), leg_n1_1=(-34 if i % 2 else -18), leg_n1_2=(40 if i % 2 else 16), leg_f1_1=(-16 if i % 2 else -32), leg_f1_2=(14 if i % 2 else 36)), s={"body": [-8, -6]}) for i in range(7)]
    s.move("Rebuild", "rebuild", 2.5, [K(0.18, "io", b=P(-4, 4, 0, leg_n1_1=-20, leg_n1_2=20, leg_f1_1=-20, leg_f1_2=20), s={"body": [-6, -4]})] + work + [K(0.72, "snap", b=P(-13, -12, 6, leg_n1_1=-52, leg_n1_2=-8, leg_f1_1=-50, leg_f1_2=-10), s={"body": [-10, -14]}), K(0.80, "lin", b=P(-13, -12, 6, leg_n1_1=-52, leg_n1_2=-8, leg_f1_1=-50, leg_f1_2=-10), s={"body": [-10, -14]}), END_],
        [cue("sparks", round(0.28 + 0.06 * i, 3), "head", MOUTH, n=6, hard=0.6, way=[0.5, -1]) for i in range(7)] + [tick(0.20), cue("light", 0.60, "head", MOUTH, size=420, e="lightning", hard=1.8, **{"for": 0.6}), cue("dust", 0.66, "floor", (100, 0), size=150)], impact=0.66, fx="summon", top=0.12)
    s.move("Mend", "mend", 2.1, [K(0.16, "snap", b=P(2, 4, 0, leg_n1_1=-10), s={"body": [0, 4]}), K(0.26, "lin", b=P(2, 4, 0, leg_n1_1=-10), s={"body": [0, 4]}), K(0.36, "io", b=P(6, -6, 4, leg_f1_1=-46, leg_f1_2=-34), s={"body": [14, -2]}), K(0.46, "snap", b=P(6, -4, -6, leg_f1_1=-40, leg_f1_2=-52), s={"body": [16, -2]}), K(0.53, "snap", b=P(6, -6, 6, leg_f1_1=-44, leg_f1_2=-40), s={"body": [16, -2]}), K(0.60, "snap", b=P(6, -4, -6, leg_f1_1=-40, leg_f1_2=-52), s={"body": [16, -2]}), K(0.78, "lin", b=P(6, -4, 0, leg_f1_1=-40, leg_f1_2=-50), s={"body": [16, -2]}), END_],
        [tick(0.16), *[cue("sparks", t, "foe", (0, -70), n=7, hard=0.6) for t in (0.46, 0.53, 0.60)], cue("light", 0.54, "foe", (0, -80), size=320, e="lightning", hard=1.3, **{"for": 0.5})], impact=0.56, fx="heal", top=0.14)
    # a hoop, a second hoop, and pull
    s.move("Copper Web", "web", 2.1, [K(0.16, "snap", b=P(-6, -4, 4, leg_n4_1=14, leg_f4_1=12), s={"body": [-10, -4]}), K(0.32, "io", b=P(-16, -10, 10, leg_n1_1=-40, leg_n1_2=-14, leg_n2_1=-20, leg_f1_1=-36, leg_f1_2=-10), s={"body": [-22, -10]}), K(0.41, "lin", b=P(-17, -10, 12, leg_n1_1=-44, leg_n1_2=-16, leg_n2_1=-22, leg_f1_1=-40, leg_f1_2=-12), s={"body": [-24, -11]}), K(0.49, "snap", b=P(8, 10, -8, leg_n1_1=-16, leg_n1_2=-46, leg_f1_1=-14, leg_f1_2=-44), s={"body": [16, 2]}), K(0.60, "io", b=P(-7, 6, 0, leg_n1_1=-8, leg_n1_2=8, leg_f1_1=-6, leg_f1_2=6), s={"body": [-16, 2]}), K(0.77, "lin", b=P(-8, 6, 0, leg_n1_1=-8, leg_n1_2=10, leg_f1_1=-6, leg_f1_2=8), s={"body": [-18, 2]}), END_],
        [tick(0.17, 5), cue("send", 0.49, "leg_n1_2", FOOT, what="tether", of="wire", high=50.0, hold=0.45, home=0.28, hard=1.2, last=True, **{"for": 0.09}), cue("send", 0.50, "leg_f1_2", (40, 420), what="tether", of="wire", high=20.0, hold=0.44, home=0.28, hard=1.0, **{"for": 0.09}), cue("sparks", 0.58, "foe", (0, -80), n=12), cue("arc", 0.59, "foe", (-30, -130), to=[30, -20], to_on="foe", w=1.6, **{"for": 0.3}), blood(0.585, -70, 60, (0.4, -0.5)), cue("shake", 0.58, size=4)], impact=0.58, fx="pierce", stand=True, **NO)
    s.move("Needle Leg", "needle", 1.7, [K(0.16, "snap", b=P(3, 6, 0), s={"body": [0, 6]}), K(0.25, "lin", b=P(3, 6, 0), s={"body": [0, 6]}), K(0.34, "snap", b=P(-12, 2, 4, leg_n1_1=-62, leg_n1_2=24), s={"body": [-16, -6]}), K(0.43, "lin", b=P(-13, 2, 4, leg_n1_1=-66, leg_n1_2=26), s={"body": [-18, -6]}), K(0.505, "in", b=P(9, 0, 0, leg_n1_1=-16, leg_n1_2=-66), s={"body": [26, 2]}, off=[30, 0]), K(0.54, "snap", b=P(10, 0, 0, leg_n1_1=-12, leg_n1_2=-62), s={"body": [28, 2]}, off=[34, 0]), K(0.69, "lin", b=P(9, 0, 0, leg_n1_1=-14, leg_n1_2=-60), s={"body": [24, 2]}, off=[30, 0]), END_],
        [tick(0.17, 4), tick(0.35, 5), cue("light", 0.42, "leg_n1_2", FOOT, size=220, e="lightning", hard=1.9, **{"for": 0.3}), at(0.49, send("lightning", "leg_n1_2", FOOT, 0.04, hard=1.0, last=True)), blood(0.53, -110, 110, (0.8, -0.1)), cue("arc", 0.53, "foe", (-20, -150), to=[20, -30], to_on="foe", w=1.6, **{"for": 0.25}), cue("sparks", 0.53, "foe", (0, -110), n=12), cue("shake", 0.53, size=4)], impact=0.53, fx="pierce", stand=True, **NO)
    return s.d


def hive_drone():
    """It is full and it is going home. Rules: the wings never stop; the nectar hangs under it and swings; it nods before it goes anywhere; the sting comes round underneath. Fault to expect: a bumblebee."""
    s = Foe("hive_drone", runs=False, dyn={"nectar": {"g": 0.4, "max": 14.0}})
    def P(t, b, h=0, a=0, l=0, buzz=16):
        w = buzz * (1 if int(round(t * 60)) % 2 else -1); return dict(body=b, head=h, abdomen=a, wing_n=w, wing_f=w, leg_n1=l, leg_n2=l * 0.7, leg_n3=l * 0.5, leg_f1=l, leg_f2=l * 0.7, leg_f3=l * 0.5)
    REST, ORB, TAIL = dict(body=0, head=0, abdomen=0, wing_n=0, wing_f=0, leg_n1=0, leg_n2=0, leg_n3=0, leg_f1=0, leg_f2=0, leg_f3=0), (180, 320), (300, 290)
    def fly(marks, dur):      # marks: (t, curve, body, head, abdomen, legs, (x, y)); in between the wings go on
        keys, n = [], 54
        M_ = [(0.0, "io", 0, 0, 0, 0, (0, 0))] + marks + [(0.97, "io", 0, 0, 0, 0, (0, 0))]
        for i in range(1, n):
            t = 0.96 * i / n; j = max(q for q in range(len(M_) - 1) if M_[q][0] <= t); A, Z = M_[j], M_[j + 1]; u = (t - A[0]) / max(1e-6, Z[0] - A[0])
            u = {"io": ease(u), "in": u ** 2.2, "snap": 1 - (1 - u) ** 3, "lin": u}[Z[1]]; mix = lambda p, q: p + (q - p) * u
            w = 15 * math.sin(i * 2.4); k = P(t, *[mix(A[c], Z[c]) for c in (2, 3, 4, 5)]); k.update(wing_n=round(w, 1), wing_f=round(w, 1))
            keys.append(K(round(t, 3), "lin", b={q: round(v, 1) for q, v in k.items()}, off=[round(mix(A[6][0], Z[6][0]), 1), round(mix(A[6][1], Z[6][1]) + 2.5 * math.sin(i * 0.9), 1)]))
        return keys + [K(0.985, "io", b=REST, off=[0, 0])]
    s.move("Nectar", "nectar", 2.2, fly([(0.16, "io", -6, 6, 4, 6, (-6, -12)), (0.36, "io", 10, 14, -10, -14, (26, 10)), (0.48, "io", 16, 16, -14, -26, (44, 26)), (0.58, "snap", 10, 8, -6, 10, (40, 16)), (0.78, "lin", 10, 8, -6, 8, (40, 14))], 2.2),
        [cue("light", 0.44, "nectar", ORB, size=320, e="venom", hard=1.5, **{"for": 0.8}), cue("drip", 0.42, "nectar", (180, 350), till=0.60, every=0.025, n=2, size=34, wet="honey"), cue("light", 0.58, "foe", (0, -80), size=360, e="venom", hard=1.2, **{"for": 0.5}), cue("drip", 0.58, "foe", (0, -120), till=0.70, every=0.03, n=2, size=30, wet="honey")], impact=0.56, fx="heal", top=0.14)
    s.move("Feed the Hive", "feed", 2.4, fly([(0.16, "io", 6, 8, -4, -4, (0, 12)), (0.34, "io", -12, -12, 10, 16, (-10, -60)), (0.46, "io", -5, -14, 16, 26, (40, -74)), (0.58, "io", -14, -12, 14, 24, (-50, -66)), (0.70, "io", -6, -12, 14, 26, (30, -70)), (0.80, "io", -6, -4, 6, 10, (0, -40))], 2.4),
        [cue("drip", round(0.38 + 0.03 * i, 3), "nectar", (180, 350), n=3, size=38, wet="honey") for i in range(11)] + [cue("light", 0.44, "nectar", ORB, size=520, e="venom", hard=1.7, **{"for": 1.0}), cue("light", 0.60, "floor", (0, -40), size=560, e="venom", hard=1.0, **{"for": 0.6})], impact=0.58, fx="heal", top=0.14)
    s.move("Venom Dust", "dust_", 2.0, fly([(0.16, "io", 8, 6, -4, -6, (0, 14)), (0.36, "io", -16, 10, 22, 14, (-30, -36)), (0.44, "lin", -18, 10, 26, 16, (-34, -40)), (0.49, "snap", -40, 26, -34, 30, (14, -30)), (0.54, "lin", -30, 20, -18, 20, (18, -26)), (0.59, "lin", -42, 26, -36, 30, (12, -32)), (0.64, "lin", -32, 20, -20, 20, (18, -26)), (0.69, "lin", -42, 26, -36, 30, (12, -32)), (0.77, "lin", -38, 24, -30, 26, (14, -30))], 2.0),
        [cue("breath", round(0.49 + 0.02 * i, 3), "body", (120, 300), size=90 + 9 * i, way=[1, 0.25], go=320, col="a8b84a", **{"for": 0.8}) for i in range(8)] + [cue("gust", 0.50, "body", (170, 220), size=160, n=5, way=[1, 0.2]), cue("gust", 0.62, "body", (170, 220), size=160, n=5, way=[1, 0.2]), at(0.50, send("gust", "body", (110, 300), 0.13, of="spores", hard=1.2, last=True)), cue("fume", 0.63, "foe", (0, -80), till=0.74, every=0.025, size=130, go=50), blood(0.635, -100, 50, (0.4, -0.4)), cue("shake", 0.63, size=3)], impact=0.63, fx="hex", stand=True, **NO)
    s.move("Drone Sting", "sting", 1.7, fly([(0.14, "io", 8, 12, -6, 0, (0, 12)), (0.34, "io", -14, -4, 10, 10, (-40, -70)), (0.42, "lin", -16, -4, 12, 12, (-46, -78)), (0.51, "in", -42, 20, -60, -20, (196, -6)), (0.55, "snap", -36, 14, -48, -14, (186, -20)), (0.68, "io", -8, 4, 10, 8, (90, -66))], 1.7),
        [cue("gust", 0.46, "body", (200, 260), size=130, n=4), blood(0.515, -90, 130, (0.7, 0.2)), cue("splash", 0.52, "foe", (0, -90), size=110, wet="venom"), cue("sparks", 0.515, "foe", (0, -90), n=6, hard=0.5), cue("shake", 0.515, size=5)], impact=0.512, fx="pierce", stand=True, over=[0.44, 0.62], **NO)
    return s.d


def blight_snails():
    """There are a dozen and they are in no hurry, and the jar was sealed once. Rules: a snail goes as far as its own length and stops; they do not all go; the jar rocks when they leave it. Fault to expect: a jar that
    slides."""
    s = Foe("blight_snails", runs=False, floor_lift=False)
    SN = [f"snail_{i}" for i in range(1, 13)]; B_ = bones("blight_snails"); at0 = {b: B_[b]["pivot"] for b in SN}
    REST, O = dict(urn=0, **{b: 0 for b in SN}), {b: [0, 0] for b in SN}
    slime = lambda t, x, z=90: cue("crown", t, "floor", (x, 4), size=z, wet="venom")
    FLOOR_, UP_ = ["snail_3", "snail_4", "snail_11", "snail_12", "snail_7"], ["snail_1", "snail_2", "snail_8", "snail_6", "snail_5", "snail_9", "snail_10"]
    crawl = lambda i, v: 0.5 * v + 0.5 * (v + 0.04 * math.sin(v * 40 + i))
    def go(t, t0, t1, far, back=0.64):      # the five on the floor go out one behind the other, in little pulls
        S, R = dict(O), {b: 0 for b in SN}
        for i, b in enumerate(FLOOR_):
            v = ease((t - t0 - 0.02 * i) / (t1 - t0)); w = 1 - ease((t - back) / (0.97 - back)); X = (far - 26 * i + (at0[b][0] - 60) * 0.9) * v * w
            S[b] = [round(X, 1), round(3 * math.sin(X * 0.09 + i), 1)]; R[b] = round(5 * math.sin(X * 0.09 + i + 1.4), 1)
        for i, b in enumerate(UP_): R[b] = round(7 * math.sin(t * 24 + i * 1.3), 1)
        return S, R
    def level(S, R, u):      # the jar rocks; those on the floor do not rock with it
        r, P0 = math.radians(u), B_["urn"]["pivot"]
        for b in FLOOR_:
            wx, wy = at0[b][0] - S[b][0] - P0[0], at0[b][1] + S[b][1] - P0[1]
            lx, ly = wx * math.cos(r) - wy * math.sin(r), wx * math.sin(r) + wy * math.cos(r)
            S[b] = [round(at0[b][0] - P0[0] - lx, 1), round(ly + P0[1] - at0[b][1], 1)]; R[b] = round(R[b] - u, 1)
    def path(t0, t1, far, rock, n=44):
        ks = []
        for i in range(1, n):
            t = 0.96 * i / n; S, R = go(t, t0, t1, far); level(S, R, rock(t)); ks.append(K(round(t, 3), "lin", b=dict(R, urn=round(rock(t), 1)), s=S))
        return ks + [K(0.985, "io", b=REST, s=O)]
    # the jar tips, and they are on you before you have understood that they can be
    s.move("Slide Over", "over", 2.6, path(0.22, 0.52, 360, lambda t: 0.9 * ease((t - 0.08) / 0.14) * (1 - ease((t - 0.62) / 0.2)) + 0.3 * math.sin(t * 50) * ease((t - 0.2) / 0.1) * (1 - ease((t - 0.6) / 0.1))),
        [slime(round(0.26 + 0.05 * i, 3), 40 + 50 * i) for i in range(6)] + [cue("dust", 0.20, "floor", (120, 0), size=120), cue("crown", 0.54, "foe", (0, 6), size=170, wet="venom"), cue("splash", 0.55, "foe", (0, -30), size=170, way=[0, -1], wet="venom"), blood(0.555, -50, 60, (0.3, -0.7)), cue("light", 0.55, "foe", (0, -40), size=320, e="void", hard=1.6, **{"for": 0.5}), cue("shake", 0.55, size=4)], impact=0.55, fx="crush", stand=True, **NO)
    s.move("Slime Trail", "trail", 2.3, [K(0.20, "io", b=dict(REST, urn=0, **{b: 8 for b in UP_})), K(0.42, "io", b=dict(REST, urn=1, **{b: -9 for b in UP_}), s=dict(O, snail_1=[14, 8], snail_2=[12, 10], snail_8=[16, 12], snail_6=[10, 4])), K(0.50, "lin", b=dict(REST, urn=1, **{b: -10 for b in UP_}), s=dict(O, snail_1=[16, 10], snail_2=[14, 12], snail_8=[18, 14], snail_6=[12, 4])), K(0.78, "lin", b=dict(REST, urn=1, **{b: -8 for b in UP_}), s=dict(O, snail_1=[16, 10], snail_2=[14, 12], snail_8=[18, 14], snail_6=[12, 4])), K(0.97, "io", b=REST, s=O)],
        [cue("pour", 0.38, "urn", (100, 420), size=22, way=[1, 0.4], **{"for": 0.8}) if False else cue("drip", 0.38, "urn", (96, 440), till=0.62, every=0.02, n=3, size=44, wet="venom"), at(0.44, send("flood", "floor", (110, 0), 0.20, of="venom", size=50)), slime(0.44, 110, 130), slime(0.52, 150, 160), cue("crown", 0.64, "foe", (0, 6), size=210, wet="venom"), cue("fume", 0.64, "foe", (0, -20), till=0.76, every=0.03, size=110, go=60), cue("light", 0.64, "foe", (0, -40), size=300, e="void", hard=1.4, **{"for": 0.5})], impact=0.64, fx="hex", top=0.16, **NO)
    MOUTH_ = (64, 392)
    def into(v, only=None):
        S = dict(O)
        for q in UP_:
            w = v if only is None or q in only else 0.0
            par = B_[q]["parent"]; ps = S[par] if par in S else [0, 0]
            S[q] = [round(-(MOUTH_[0] - at0[q][0]) * w - ps[0], 1), round((MOUTH_[1] - at0[q][1]) * w - ps[1], 1)]
        return S
    def one_by_one(t):      # each has its turn: over the rim, turned a little, and hidden by the lip before the next
        ws = {q: max(ease((t - 0.10 - 0.032 * i) / 0.09) - ease((t - 0.72 - 0.022 * i) / 0.09), 0.0) for i, q in enumerate(UP_)}; S = dict(O)
        for q in UP_:
            par = B_[q]["parent"]; ps = S[par] if par in S else [0, 0]
            S[q] = [round(-(MOUTH_[0] - at0[q][0]) * ws[q] - ps[0], 1), round((MOUTH_[1] - at0[q][1]) * ws[q] - ps[1], 1)]
        return S, {q: round(16 * ws[q], 1) for q in UP_}
    IN_ = [K(round(0.02 * n, 3), "lin", b=dict(REST, **one_by_one(0.02 * n)[1]), s=one_by_one(0.02 * n)[0]) for n in range(3, 49)]
    s.move("Into the Shell", "shut", 1.9, IN_ + [K(0.985, "io", b=REST, s=O)],
        [cue("sparks", round(0.24 + 0.006 * i, 3), b, tuple(at0[b]), n=2, hard=0.25) for i, b in enumerate(SN)] + [cue("dust", 0.50, "floor", size=170), cue("shake", 0.50, size=3)], impact=0.44, fx="ward", top=0.10, hide=[[round(0.10 + 0.032 * i + 0.082, 3), round(0.72 + 0.022 * i + 0.012, 3), ["@" + b]] for i, b in enumerate(UP_)])
    for c in ("trail", "shut"):
        for k in s.d[c]["keys"]:
            if "urn" in k.get("b", {}) and k["b"]["urn"]:
                S = {b: list(k.get("s", {}).get(b, [0, 0])) for b in FLOOR_}; R = {b: k["b"].get(b, 0) for b in FLOOR_}; level(S, R, k["b"]["urn"]); k.setdefault("s", {}).update(S); k["b"].update(R)
    return s.d


def lantern_gnats():
    """They have never cared for anything but the light, and then you came in. Rules: the cloud is soft: it goes out like smoke and comes back in a string; the lantern swings when they leave it; the stake never moves. Fault
    to expect: a cloud picture pushed about."""
    s = Foe("lantern_gnats", runs=False, dyn={"lantern": "plumb"})
    G_ = ["gnat_1", "gnat_2", "gnat_3", "gnat_4"]
    def frame(t, sw, turn, tails=(0, 0), apart=1.0, lamp=0, fill=0.0):      # fill: those below the lantern come up into the hole where it hung
        b = dict(swarm=round(turn + 2 * math.sin(t * 30), 1), tail_1=round(tails[0] + 4 * math.sin(t * 26 + 1), 1), tail_2=round(tails[1] + 6 * math.sin(t * 26 + 2.2), 1), lantern=lamp)
        S = {"swarm": [round(sw[0] + 3 * math.sin(t * 41), 1), round(sw[1] + 3 * math.cos(t * 37), 1)]}
        S["tail_1"], S["tail_2"] = [round(4 * fill, 1), round(-112 * fill, 1)], [round(44 * fill - 4 * fill, 1), round(-30 * fill, 1)]
        for i, g in enumerate(G_):
            r = 14 * apart; S[g] = [round(r * math.sin(t * 38 + i * 1.7), 1), round(r * math.cos(t * 44 + i * 2.3), 1)]; b[g] = round(14 * math.sin(t * 60 + i), 1)
        return K(round(t, 3), "lin", b=b, s=S)
    REST, O = {b: 0 for b in ["swarm", "tail_1", "tail_2", "lantern"] + G_}, {b: [0, 0] for b in ["swarm", "tail_1", "tail_2"] + G_}
    END_ = K(0.985, "io", b=REST, s=O)
    def run(path, n=56): return [frame(0.96 * i / n, *path(0.96 * i / n)) for i in range(1, n)] + [END_]
    def pour(t):
        if t < 0.30: v = ease(t / 0.30); return (-10 * v, -18 * v), -10 * v, (-16 * v, -20 * v), 1 + v, 0
        if t < 0.50: v = ((t - 0.30) / 0.20) ** 1.6; return (-10 + 300 * v, -18 + 30 * v - 40 * math.sin(math.pi * v)), -10 + 34 * v, (-16 + 56 * v, -20 + 70 * v), 2, -12 * math.sin(math.pi * v), ease(v / 0.6)
        if t < 0.68: v = (t - 0.50) / 0.18; return (290 + 12 * math.sin(v * 12), 12 + 14 * math.cos(v * 14)), 24 - 14 * v, (40 - 70 * v, 50 - 90 * v), 3, 8 * math.sin(v * 9) * (1 - v), 1.0
        v = ease((t - 0.68) / 0.27); return (290 * (1 - v), 12 * (1 - v) - 50 * math.sin(math.pi * v)), 10 - 26 * math.sin(math.pi * v) - 10 * v, (-30 * (1 - v), -40 * (1 - v)), 3 - 2 * v, 0, 1 - ease(v)
    s.move("Pour off the Lantern", "pour", 2.6, run(pour),
        [cue("light", 0.34, "lantern", (118, 270), size=420, e="fire", hard=1.8, **{"for": 1.2}), *[cue("embers", round(0.34 + 0.03 * i, 3), "swarm", (100, 270), n=3, hard=0.5, col="2a2a1c") for i in range(5)], *[blood(round(0.51 + 0.035 * i, 3), -60 - 24 * (i % 3), 50, ((0.6 if i % 2 else -0.5), -0.4)) for i in range(5)], cue("fume", 0.52, "foe", (0, -80), till=0.66, every=0.03, size=90, go=40), cue("shake", 0.51, size=4, **{"for": 0.4})], impact=0.51, fx="melee", stand=True, over=[0.38, 0.84], **NO)
    def swell(t):
        v = ease((t - 0.10) / 0.28) * (1 - ease((t - 0.72) / 0.22)); p = ease((t - 0.42) / 0.06) * (1 - ease((t - 0.50) / 0.2)); return (34 * v + 40 * p, -30 * v + 10 * p), 18 * v - 30 * p, (26 * v - 20 * p, 34 * v - 30 * p), 1 + 2.2 * v, 6 * p
    s.move("Blisters", "blisters", 2.3, run(swell),
        [cue("drawn", 0.24, "swarm", (118, 264), size=150, n=10, hard=0.6), at(0.47, send("hurl", "swarm", (60, 260), 0.15, col="2a2a1c", n=7, high=26.0, big=0.5, last=True)), at(0.47, send("gust", "swarm", (60, 260), 0.15, of="spores", hard=0.8)), cue("fume", 0.62, "foe", (0, -90), till=0.74, every=0.03, size=100, go=40), blood(0.625, -110, 50, (0.4, -0.5)), cue("splash", 0.64, "foe", (0, -90), size=80, wet="venom"), cue("splash", 0.68, "foe", (-10, -60), size=70, wet="venom")], impact=0.62, fx="hex", top=0.16, **NO)
    return s.d


def storm_petrels():
    """Where they walk on the water somebody is under it. Rules: they come over in a line and there is no end to the line; the ones on the surf patter and do not fly; the dead one is not one of them. Fault to expect: a sheet
    of birds. (Each bird is one drawing: no wing of it beats by itself. Waits for its wings to be cut.)"""
    s = Foe("storm_petrels", runs=False, floor_lift=False)
    BIRD = [f"bird_{i}" for i in range(1, 12)]; B_ = bones("storm_petrels"); at0 = {b: B_[b]["pivot"] for b in BIRD}
    flap = lambda b, t, k=11: k * math.sin(t * 70 + 1.9 * BIRD.index(b))
    order = sorted(BIRD, key=lambda b: at0[b][1]); hits = {b: 0.34 + 0.032 * i for i, b in enumerate(order)}
    s.move("The Flock Pours Over", "flock", 2.9, swoop(BIRD, hits, lambda b: (at0[b][0] + 215, 250 + 34 * (BIRD.index(b) % 4) - at0[b][1]), 2.9, flap, back=0.30, over=90.0),
        [q for i, b in enumerate(order) for q in ((blood(hits[b], -60 - 26 * (i % 4), 46, ((0.7 if i % 2 else -0.5), -0.4)), cue("splash", hits[b], "foe", (0, -60), size=60)) if i % 2 == 0 else (cue("arc", hits[b], "foe", (-26, -150), to=[24, -40], to_on="foe", w=1.3, **{"for": 0.14}),))] + [cue("gust", 0.36, "foe", (20, -110), till=0.64, every=0.06, size=170, n=4), cue("light", 0.48, "foe", (0, -110), size=420, e="lightning", hard=2.0, **{"for": 0.3}), cue("shake", 0.36, size=5, **{"for": 0.7})], impact=0.40, hits=[0.34, 0.44, 0.54, 0.64], fx="melee", stand=True, over=[0.26, 0.80], **NO)
    low = ["bird_8", "bird_9", "bird_10", "bird_11", "bird_7"]; keys = []; n = 60
    for i in range(1, n):
        t = 0.96 * i / n; b, S = {}, {}
        for q in BIRD:
            j = low.index(q) if q in low else -1
            if j < 0: b[q] = round(flap(q, t, 9), 1); S[q] = [round(8 * math.sin(t * 9 + BIRD.index(q)), 1), round(-3 * abs(math.sin(t * 20 + BIRD.index(q))), 1)]; continue
            v = ease((t - 0.14 - 0.02 * j) / 0.34) - ease((t - 0.66 - 0.01 * j) / 0.28); X = v * (34 + 16 * j); hop = abs(math.sin(X * 0.06 + j))
            b[q] = round(10 * math.sin(X * 0.12 + j) + (8 if 0.05 < v < 0.95 else 0), 1); S[q] = [round(X, 1), round(-22 * hop * (1 if v > 0.02 else 0), 1)]
        keys.append(K(round(t, 3), "lin", b=b, s=S))
    s.move("Patter on the Surf", "patter", 2.7, keys + [K(0.985, "io", b={q: 0 for q in BIRD}, s={q: [0, 0] for q in BIRD})],
        [cue("splash", round(0.20 + 0.035 * i, 3), "floor", (30 + 34 * i, -6), size=70, way=[0.3, -1]) for i in range(8)] + [cue("crown", 0.50, "foe", (0, 6), size=190), cue("arc", 0.52, "foe", (-40, -160), to=[30, -10], to_on="foe", w=2.0, **{"for": 0.25}), at(0.49, send("lightning", "floor", (230, -20), 0.03, hard=1.0, last=True)), cue("light", 0.52, "foe", (0, -60), size=460, e="lightning", hard=2.2, **{"for": 0.3}), blood(0.525, -60, 60, (0.4, -0.6)), cue("shake", 0.52, size=5)], impact=0.52, fx="pierce", stand=True, over=[0.36, 0.80], **NO)
    return s.d


def brood_mother():
    """(the last of four.) They have been waiting on her back. Rules: the eight feet stay; the belly goes up, and what was on it comes off."""
    from feet_up import feet_up
    s = Foe("brood_mother", runs=False, floor_lift=False); UP = feet_up("brood_mother"); LG = [f"leg_{d}{i}" for d in "nf" for i in (1, 2, 3, 4)]
    def P(b=0, a=0, ch=0, pa=0, d=0, br=0): return dict(body=b, abdomen=a, brood=br, eggs=-a * 0.3, chelicera_n=ch, chelicera_f=ch * 0.9, palp_n=pa, palp_f=-pa, **{l: (UP[l](d) if d else 0) for l in LG})
    REST, O = P(), {"body": [0, 0], "abdomen": [0, 0]}
    shake_ = [K(round(0.40 + 0.03 * i, 3), "lin", b=P(1, 30 + (4 if i % 2 else -4), -20, 8, 14, (6 if i % 2 else -6)), s={"body": [0, 14], "abdomen": [0, -10]}) for i in range(8)]
    s.move("Spiderlings", "spawn_", 2.3, [K(0.16, "io", b=P(0, -1, -8, 4, 4), s={"body": [0, 4], "abdomen": [0, -2]}), K(0.36, "io", b=P(1, 30, -20, 8, 14), s={"body": [0, 14], "abdomen": [0, -10]})] + shake_ + [K(0.68, "in", b=P(0, 2, 6, -4, 22, 0), s={"body": [0, 22], "abdomen": [0, -22]}), K(0.79, "lin", b=P(0, 2, 4, -4, 18, 0), s={"body": [0, 18], "abdomen": [0, -18]}), K(0.97, "io", b=REST, s=O)],
        [bits(round(0.42 + 0.03 * i, 3), "brood", (460, 560), "1a1622", 7, 0.8, ((-0.6 if i % 2 else 0.7), -0.7)) for i in range(7)] + [cue("dust", round(0.48 + 0.05 * i, 3), "floor", (-60 + 70 * i, 0), size=90) for i in range(4)] + [cue("splash", 0.50, "eggs", (500, 740), size=120, wet="venom"), cue("dust", 0.68, "floor", (-100, 0), size=260), cue("shake", 0.68, size=5)], impact=0.60, fx="summon", top=0.14)
    # they are due: she gets up on her toes, the belly comes up and bears down three times, and the eggs give
    push = [q for i, t in enumerate((0.30, 0.43, 0.56)) for q in (K(t, "io", b=dict(P(0, 20 + 3 * i, 10, -8, -10, 5), eggs=-4), s={"body": [0, -10], "abdomen": [0, -4]}), K(t + 0.05, "in", b=dict(P(0, 8, -14, 10, 10, -6), eggs=9), s={"body": [0, 10], "abdomen": [0, -6]}))]
    s.move("Hatch", "hatch", 2.3, [K(0.16, "io", b=P(0, 3, 6, -4, 8), s={"body": [0, 8], "abdomen": [0, -2]})] + push + [K(0.74, "io", b=dict(P(0, 16, 0, 0, -8), eggs=0), s={"body": [0, -8], "abdomen": [0, -4]}), K(0.97, "io", b=REST, s=O)],
        [cue("splash", t + 0.05, "eggs", (500, 740), size=70 + 20 * i, wet="venom") for i, t in enumerate((0.30, 0.43, 0.56))] + [cue("shake", 0.61, size=3)], impact=0.61, fx="buff", top=0.16)
    return s.d


def void_mammoth():
    """(the last of five.) There are things on it that it has carried since before the ice. Rules: the shake starts at the head and ends at the tail, and the ground gets what comes off."""
    s = Foe("void_mammoth", runs=False)
    P = lambda s1=0, s2=0, n=0, h=0, e=0, t=(0, 0, 0), tl=0, tu=0: dict(spine_1=s1, spine_2=s2, neck=n, head=h, ear=e, trunk_1=t[0], trunk_2=t[1], trunk_3=t[2], tail=tl, tusk_n=0, tusk_f=0)
    REST, END_T = P(), 0.97
    sh = []
    for i in range(14):
        q = lambda lag, k: round(k * math.sin(i * 1.9 - lag) * (1 - 0.045 * i), 1)
        sh.append(K(round(0.28 + 0.032 * i, 3), "lin", b=P(q(2.4, 2.2), q(1.6, 3.4), q(0.8, 10), q(0, 16), q(-0.6, 34), (q(1.0, 18), q(1.8, 26), q(2.6, 34)), q(3.2, 30)), pel=[0, 6]))
    s.move("Shake It Off", "shake_", 2.5, [K(0.18, "io", b=P(0, 1, 6, 9, -12, (10, 16, 20), -6), pel=[0, 8])] + sh + [K(0.76, "io", b=P(-1, -2, -8, -10, 14, (-16, -26, -30), 10), pel=[0, -4]), K(0.82, "lin", b=P(-1, -2, -8, -10, 12, (-16, -26, -30), 8), pel=[0, -4]), K(END_T, "io", b=REST, pel=[0, 0])],
        [bits(round(0.32 + 0.05 * i, 3), ("neck", "spine_2", "spine_1")[min(2, i // 3)], ((430, 330), (620, 300), (900, 330))[min(2, i // 3)], "241c33", 9, 1.0, ((-0.6 if i % 2 else 0.6), -0.3)) for i in range(8)] + [cue("dust", round(0.40 + 0.07 * i, 3), "floor", (-240 + 130 * i, 0), size=220) for i in range(5)] + [cue("shake", 0.34, size=4, **{"for": 0.9}), cue("light", 0.74, "spine_2", (600, 380), size=700, e="void", hard=1.5, **{"for": 0.6}), cue("breath", 0.76, "trunk_3", (230, 900), size=150, way=[1, 0.1], go=170)], impact=0.56, fx="ward", top=0.12)
    return s.d


NEW = {f.__name__: f for f in (kettle_crab, tide_crab, pit_crawler, rift_crawler, road_centipede, salamander, fuse_imp, bellows_imp, gear_spider, hive_drone, blight_snails, lantern_gnats, storm_petrels, brood_mother, void_mammoth)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
