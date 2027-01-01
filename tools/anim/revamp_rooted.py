#!/usr/bin/env python3
"""The rooted ones, each move its own (2026-12-31). Rooted: it does not travel, so all of it goes into the turn and the reach, and something crosses the room. Each move is a pose of its own (apart.py). Words as in
revamp_common.py.   python3 tools/anim/revamp_rooted.py [foe ...]"""
import math, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import B, ZERO, END, at


def grave_worm():
    """It was small when they buried the others. Rules: it moves from the tail up, a wave, and the head arrives last and fast; it has no eyes and turns its mouth to whoever breathes. Fault to expect: a snake."""
    SEG = ["seg_%d" % i for i in range(1, 9)] + ["head"]
    s = Foe("grave_worm", floor_lift=False, burrows=SEG)
    W = lambda *a: dict(zip(SEG, a))
    REST = W(*[0] * 9)
    MOUTH, NAPE = (95, 240), (260, 170)
    soil = lambda t, on="floor", at=(40, -6), n=12, k=1.1, way=(0, -1): bits(t, on, at, "3a2c20", n, k, way)
    # it goes down in front of itself, and comes up under somebody else
    s.move("Burrow Up", "burrow", 2.1, [K(0.16, "io", b=W(-2, -3, -4, -6, -6, -6, -6, -4, -4)), K(0.32, "io", b=W(-4, -6, -8, -10, -9, -8, -8, -4, 2)), K(0.39, "lin", b=W(-4, -6, -8, -10, -9, -8, -8, -4, 2)), K(0.47, "heave", b=W(5, 9, 11, 11, 8, 4, 2, 2, 8), s={"seg_1": [30, 60]}), K(0.53, "io", b=W(6, 11, 13, 12, 8, 4, 2, 2, 6), s={"seg_1": [60, 190]}), K(0.74, "lin", b=W(6, 11, 13, 12, 8, 4, 2, 2, 6), s={"seg_1": [60, 200]}), K(0.97, "io", b=REST, s={"seg_1": [0, 0]})],
        [cue("stamp", 0.47, "floor", (250, 0), size=260, n=8, col="3a2c20"), soil(0.47, at=(250, -6), n=18, k=1.3), cue("dust", 0.48, "floor", (230, 0), till=0.58, every=0.05, size=190, col="6b5a44"), cue("shake", 0.47, size=5), at(0.50, send("along", "floor", (230, 0), 0.20, of="dust", hard=1.4)), cue("shake", 0.52, size=3, **{"for": 0.5}),
         cue("stamp", 0.63, "foe", (0, 0), size=300, n=10, col="3a2c20"), bits(0.63, "foe", (0, -10), "3a2c20", 24, 1.7), cue("dust", 0.64, "foe", size=230, col="6b5a44"), cue("shake", 0.63, size=9), blood(0.635, -90, 150, (0.1, -1))], impact=0.63, fx="crush", stand=True, big=True, **NO)
    gulp = [K(round(0.50 + 0.045 * i, 3), "lin", b=W(2, 3, 4, 4, (4 if i % 2 else -2), (0 if i % 2 else 5), (5 if i % 2 else -1), (-2 if i % 2 else 4), (-10 if i % 2 else -4))) for i in range(6)]
    s.move("Feed", "feed_", 2.2, [K(0.16, "io", b=W(1, 2, 3, 5, 6, 6, 4, 2, 6)), K(0.32, "io", b=W(-4, -6, -8, -10, -10, -12, -14, -14, -16)), K(0.39, "lin", b=W(-4, -6, -8, -11, -11, -13, -15, -15, -18)), K(0.45, "in", b=W(3, 4, 5, 4, 2, 0, -2, -4, -12))] + gulp + [K(0.80, "io", b=W(-2, -3, -5, -6, -6, -5, -2, 4, 10)), K(0.97, "io", b=REST)],
        [cue("drawn", 0.30, "head", MOUTH, size=100, n=8, hard=0.6), at(0.43, send("tether", "head", MOUTH, 0.10, of="gut", hold=0.34, home=0.14, high=40.0, hard=1.6, last=True)), blood(0.52, -110, 130, (0.7, -0.4)), cue("splash", 0.53, "foe", (0, -100), size=120, wet="venom"), *[q for t in (0.58, 0.66) for q in (blood(t, -105, 70, (0.9, -0.1)), cue("shake", t, size=2))], cue("drip", 0.52, "head", MOUTH, till=0.84, every=0.03, n=2, size=40, wet="venom")], impact=0.52, fx="pierce", stand=True, **NO)
    s.move("Sink into the Grave", "sink", 2.0, [K(0.16, "io", b=W(-3, -4, -5, -6, -6, -5, -3, 2, 6)), K(0.30, "in", b=W(0, 1, 2, 2, 2, 2, 2, 4, 8), s={"seg_1": [-6, 150]}), K(0.38, "io", b=W(0, 1, 2, 1, 1, 1, 2, 2, 4), s={"seg_1": [-8, 170]}), K(0.50, "in", b=W(0, 2, 3, 2, 2, 2, 4, 6, 10), s={"seg_1": [-20, 392]}), K(0.79, "lin", b=W(0, 2, 3, 2, 2, 2, 4, 6, 12), s={"seg_1": [-20, 398]}), K(0.97, "io", b=REST, s={"seg_1": [0, 0]})],
        [soil(0.28, at=(-20, -6), n=12, k=0.9), cue("stamp", 0.29, "floor", (-20, 0), size=200, n=6, col="3a2c20"), soil(0.48, at=(20, -6), n=18, k=1.2), cue("stamp", 0.48, "floor", (20, 0), size=300, n=8, col="3a2c20"), cue("dust", 0.49, "floor", (60, 0), till=0.60, every=0.04, size=170, col="6b5a44"), cue("shake", 0.48, size=5)], impact=0.49, fx="ward", top=0.16)
    return s.d


def invalid_countess():
    """She has not stood since the war and sees no reason to. Rules: two men carry her and she does not look at them; what goes wrong is rung for; the litter tips and she does not. Fault to expect: a cart."""
    s = Foe("invalid_countess")
    L = lambda l=0, c=0, h=0, **k: dict(dict(litter=l, countess=c - l * 0.6, c_head=h), **k)
    A = lambda u=0, f=0, d=0: dict(c_upperarm=u, c_forearm=f, c_hand=d)
    MEN = lambda t, a: {q: v for m, g in (("fb", 1), ("bb", 1)) for q, v in ((f"{m}_torso", t), (f"{m}_head", -t * 0.5), (f"{m}_thigh_n", a), (f"{m}_shin_n", max(-a, 0) * 0.4), (f"{m}_thigh_f", -a), (f"{m}_shin_f", max(a, 0) * 0.4))}
    REST = dict(L(), **A(), **MEN(0, 0))
    BELL, POLE, LIPS = (470, 470), (30, 612), (560, 300)
    # a rap on the pole, and the two of them run her at you
    s.move("Ram the Pole", "ram", 2.0, [K(0.14, "io", b=dict(L(1, 5, 6), **A(0, 14, 10), **MEN(4, 0))), K(0.22, "io", b=dict(L(0, -3, -4), **A(0, -16, -10), **MEN(2, 0))), K(0.36, "io", b=dict(L(-2, -6, -2), **A(0, -10, 0), **MEN(-10, -8)), off=[-46, 0]), K(0.44, "lin", b=dict(L(-2, -7, -2), **A(0, -10, 0), **MEN(-11, -8)), off=[-52, 0]), K(0.50, "lin", b=dict(L(1, 2, 0), **A(0, 0, 0), **MEN(10, 9)), off=[40, 0]), K(0.55, "in", b=dict(L(3, 10, 8), **A(0, 10, 10), **MEN(18, -9)), off=[120, 0]), K(0.60, "out", b=dict(L(2, 12, 10), **A(0, 12, 10), **MEN(16, -9)), off=[112, 0]), K(0.72, "lin", b=dict(L(1, 4, 2), **A(0, 4, 0), **MEN(10, -7)), off=[104, 0]), K(0.84, "io", b=dict(L(0, 0, 0), **A(), **MEN(-4, 6)), off=[46, 0]), K(0.97, "io", b=REST, off=[0, 0])],
        [cue("sparks", 0.22, "c_hand", BELL, n=3, hard=0.3), cue("dust", 0.46, "floor", (40, 0), size=180), *thud(0.555, 300, 10, 10), cue("gust", 0.55, "foe", (0, -90), size=260, n=10), blood(0.56, -110, 120, (0.7, -0.5)), bits(0.555, "litter", (600, 180), "e9ecef", 9, 0.7, (0, 1)), cue("dust", 0.60, "floor", (40, 0), size=150)], impact=0.55, fx="crush", big=True, free=True, strike={"bone": "litter", "at": list(POLE)}, edge={"bone": "none"})
    s.move("Bottle of Boiling Water", "bottle", 1.9, [K(0.16, "io", b=dict(L(1, 8, 10), **A(20, 24, 0), **MEN(6, 0))), K(0.34, "io", b=dict(L(-2, -12, -6), **A(44, 40, 20), **MEN(-12, 0))), K(0.44, "lin", b=dict(L(-2, -13, -6), **A(46, 42, 24), **MEN(-12, 0))), K(0.50, "snap", b=dict(L(2, 10, 2), **A(-12, -6, -30), **MEN(18, 0))), K(0.56, "out", b=dict(L(2, 14, 4), **A(-22, 4, -24), **MEN(22, 0))), K(0.73, "lin", b=dict(L(1, 12, 4), **A(-20, 6, -20), **MEN(20, 0))), K(0.96, "io", b=REST)],
        [cue("steam", 0.18, "c_hand", BELL, till=0.48, every=0.05, size=60, go=60), at(0.495, send("hurl", "c_hand", BELL, 0.24, col="5a8a70", n=1, high=120.0, big=2.6, last=True)), cue("shards", 0.625, "foe", (0, -90), n=12, col="7fb39a", hard=1.2), cue("splash", 0.625, "foe", (0, -90), size=230, way=[0, -1]), cue("steam", 0.635, "foe", (0, -60), till=0.78, every=0.03, size=150, go=90), cue("crown", 0.63, "foe", (0, 6), size=130), cue("shake", 0.625, size=5)], impact=0.625, fx="crush", stand=True, **NO)
    ring = [K(round(0.26 + 0.035 * i, 3), "snap", b=dict(L(-1, 4, -8), **A(-20 + (7 if i % 2 else -5), 12 + (8 if i % 2 else -8), (34 if i % 2 else -30)), **MEN(24, 0))) for i in range(9)]
    s.move("Ring for the Dog", "ring", 2.2, [K(0.20, "io", b=dict(L(-1, 2, -6), **A(-18, 12, 0), **MEN(14, 0)))] + ring + [K(0.66, "io", b=dict(L(1, -10, -14), **A(26, 50, 30), **MEN(-12, 0))), K(0.79, "lin", b=dict(L(1, -10, -15), **A(26, 50, 30), **MEN(-12, 0))), K(0.97, "io", b=REST)],
        [cue("sparks", round(0.26 + 0.07 * i, 3), "c_hand", BELL, n=3, hard=0.35) for i in range(5)] + [cue("breath", 0.60, "floor", (200, -30), size=150, go=60), cue("dust", 0.62, "floor", (230, 0), size=170), bits(0.62, "floor", (230, -4), "5b4c33", 7, 0.6)], impact=0.62, fx="rouse", top=0.16)
    s.move("Medicine", "medicine", 2.2, [K(0.20, "io", b=dict(L(0, 6, 8), **A(2, 8, 0), **MEN(0, 0))), K(0.36, "io", b=dict(L(0, -2, -6), **A(10, -96, -40), **MEN(-10, 0))), K(0.46, "io", b=dict(L(-1, -12, -20), **A(8, -104, -62), **MEN(-14, 0))), K(0.60, "lin", b=dict(L(-1, -13, -22), **A(8, -106, -66), **MEN(-14, 0))), K(0.68, "snap", b=dict(L(1, 8, 10), **A(0, -10, 0), **MEN(3, 0))), K(0.79, "lin", b=dict(L(1, 6, 6), **A(0, -6, 0), **MEN(2, 0))), K(0.97, "io", b=REST)],
        [cue("drip", 0.48, "c_head", LIPS, till=0.62, every=0.05, n=1, size=16, wet="honey"), cue("light", 0.60, "countess", (600, 420), size=420, e="fire", hard=1.3, **{"for": 0.8}), cue("breath", 0.68, "c_head", LIPS, size=70, way=[1, 0], go=80)], impact=0.60, fx="aid", top=0.16, covers=True)
    return s.d


def cragsman():
    """He has lived off the cliff for so long that he has stopped coming down. Rules: one hand on the rope, always; he hangs, and everything he does swings him; the basket is a moment late. Fault to expect: a man standing in the air."""
    s = Foe("cragsman", runs=False, grips=[{"prop": "rope", "side": "n"}], dyn={"rope": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}, "basket": "plumb", "sack": {"g": 0.3, "max": 10.0}})
    TOP, FIST = (401, 50), (324, 220)
    def H(a, t, h, at_f=None, way=-45, **k):      # the whole man hangs: a degrees about the knot on the crag; the trunk a little behind
        r = math.radians(a); x, y = FIST[0] - TOP[0], FIST[1] - TOP[1]
        nx, ny = x * math.cos(r) - y * math.sin(r), x * math.sin(r) + y * math.cos(r)
        q = B(t - a * 0.35, h, **k)
        q = s.to(q, "f", at_f, "pole", way) if at_f else q
        q = dict(q, rope=-a, thigh_n=a * 0.35, thigh_f=a * 0.5, shin_n=a * 0.3, shin_f=a * 0.4)
        return dict(b=q, pel=[round(x - nx, 1), round(ny - y, 1)])
    REST = dict(B(), rope=0, thigh_n=0, thigh_f=0, shin_n=0, shin_f=0, **ZERO)
    HOOK = (22, 138)
    end = K(0.97, "io", b=REST, pel=[0, 0])
    s.move("Fowling Pole", "pole_", 2.0, [K(0.18, "io", **H(-6, 3, 6, (140, 246), -58)), K(0.36, "io", **H(-9, -8, 2, (206, 240), -14)), K(0.45, "lin", **H(-10, -8, 2, (208, 240), -12)), K(0.52, "in", **H(16, 6, -6, (60, 236), -4)), K(0.57, "out", **H(20, 7, -7, (52, 236), -3)), K(0.72, "lin", **H(12, 6, -6, (64, 236), -6)), end],
        [cue("gust", 0.50, "pole", HOOK, size=180, n=6), at(0.515, send("tether", "pole", HOOK, 0.06, of="cane", hold=0.05, home=0.10, hard=1.2)), blood(0.56, -115, 130, (-0.4, -0.5)), cue("shake", 0.56, size=5), bits(0.45, "crag", (380, 90), "6f747a", 5, 0.5, (0, 1))], impact=0.555, fx="pierce", stand=True, **NO)
    s.move("Swing Across", "swing_", 2.1, [K(0.18, "io", **H(8, 0, 6)), K(0.32, "io", **H(-12, -10, 10, (180, 262), -84)), K(0.40, "lin", **H(-13, -10, 10, (182, 262), -86)), K(0.52, "in", **H(24, 10, -8, (96, 150), -60)), K(0.58, "out", **H(31, 12, -10, (92, 140), -50)), K(0.70, "io", **H(16, 0, 0)), K(0.80, "io", **H(-10, 0, 4)), K(0.89, "io", **H(6, 0, 0)), end],
        [bits(0.40, "crag", (370, 130), "6f747a", 7, 0.6, (0.3, 1)), cue("gust", 0.50, "pelvis", (240, 300), size=260, n=12, hard=1.3), at(0.53, send("gust", "pelvis", (200, 380), 0.10, of="dust", hard=1.5)), *thud(0.585, 200, 6, 8), cue("dust", 0.585, "foe", (0, -80), size=170)], impact=0.585, fx="crush", stand=True, big=True, **NO)
    s.move("Horsehair Noose", "noose", 2.2, [K(0.16, "io", **H(-4, 2, 6, (150, 220), -70))] + [K(round(0.24 + 0.05 * i, 3), "lin", **H(-6, 0, 2, (134 + [0, 14, 0, -14][i % 4], 160 + [-12, 0, 12, 0][i % 4]), -72 + [0, 12, 0, -12][i % 4])) for i in range(5)] + [K(0.50, "snap", **H(12, 5, -4, (62, 220), -10)), K(0.58, "lin", **H(10, 5, -4, (66, 222), -8)), K(0.68, "heave", **H(-12, -12, 6, (196, 250), -40)), K(0.79, "lin", **H(-10, -11, 6, (192, 250), -42)), end],
        [at(0.49, send("tether", "pole", HOOK, 0.11, of="rope", hold=0.10, home=0.16, high=70.0, hard=0.8, last=True)), cue("dust", 0.60, "foe", (0, -130), size=70), cue("dust", 0.68, "foe", size=190), cue("shake", 0.68, size=5), bits(0.68, "crag", (370, 130), "6f747a", 6, 0.5, (0.3, 1))], impact=0.60, fx="pierce", stand=True, **NO)
    return s.d


def kraken_arm():
    """It is a hand, and the rest of it is under the ship. Rules: the fingers move one after another, the thumb last; the wrist leads; it feels before it takes. Fault to expect: a tentacle."""
    s = Foe("kraken_arm", dyn={"chain": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}, "kelp": {"g": 0.4, "max": 14.0}})
    FING = ("index", "middle", "ring", "little")
    def A(a1, a2, h, curl=0, fan=0, thumb=0, lag=0):
        q = dict(arm_1=a1, arm_2=a2, hand=h, thumb_1=thumb, thumb_2=thumb * 0.8)
        for i, f in enumerate(FING):
            c = curl + lag * i; q.update({f"{f}_1": c * 0.7 + fan * (1.5 - i), f"{f}_2": c, f"{f}_3": c * 0.8})
        return q
    REST = A(0, 0, 0)
    PALM = (250, 400)
    wet = lambda t, z=200, on="hand", a=PALM: cue("splash", t, on, a, size=z, way=[0.4, -0.8])
    s.move("Slam", "slam", 2.0, [K(0.16, "io", b=A(4, 4, 4, 8)), K(0.36, "io", b=A(-12, -14, -12, -6, 5, -10)), K(0.46, "lin", b=A(-13, -15, -13, -7, 6, -12)), K(0.54, "heave", b=A(24, 28, 14, -8, 5, 0)), K(0.59, "out", b=A(22, 27, 13, -2, 3, 0)), K(0.74, "lin", b=A(23, 27, 13, 2, 2, 4)), K(0.97, "io", b=REST)],
        [cue("drip", 0.24, "hand", PALM, till=0.50, every=0.03, n=3, size=140), cue("stamp", 0.545, "floor", (330, 0), size=380, n=10), wet(0.55, 340, "floor", (330, -10)), cue("crown", 0.55, "floor", (330, 4), size=260), cue("shake", 0.545, size=12), at(0.55, send("along", "floor", (330, 0), 0.10, of="water", hard=1.6)), *thud(0.60, 240, 6, 5), cue("splash", 0.60, "foe", (0, -60), size=230)], impact=0.60, fx="crush", stand=True, big=True, **NO)
    s.move("Grab", "grab", 2.2, [K(0.16, "io", b=A(2, 2, -6, -4, 5, -8)), K(0.34, "io", b=A(-6, -6, -14, -12, 7, -16)), K(0.42, "lin", b=A(-6, -6, -15, -13, 8, -18)), K(0.50, "in", b=A(16, 18, 6, -10, 6, -14)), K(0.57, "snap", b=A(17, 19, 14, 40, 0, 30, 4)), K(0.68, "heave", b=A(-10, -8, 4, 52, 0, 40, 5)), K(0.79, "lin", b=A(-9, -7, 4, 52, 0, 40, 5)), K(0.97, "io", b=REST)],
        [cue("drip", 0.30, "hand", PALM, till=0.48, every=0.04, n=3, size=120), at(0.47, send("tether", "hand", PALM, 0.10, of="weed", hold=0.14, home=0.18, high=50.0, hard=2.2, last=True)), wet(0.50, 200), cue("splash", 0.57, "foe", (0, -90), size=190), cue("crown", 0.67, "foe", (0, 6), size=170), cue("shake", 0.57, size=5), cue("shake", 0.68, size=6), cue("drip", 0.66, "hand", PALM, till=0.80, every=0.03, n=3, size=150)], impact=0.57, fx="crush", stand=True, **NO)
    # it opens, and there is a hole in the palm
    s.move("Into the Breach", "breach", 2.2, [K(0.18, "io", b=A(6, 8, 10, 46, 0, 36, 3)), K(0.34, "io", b=A(5, 8, 9, 54, 0, 42, 3)), K(0.42, "lin", b=A(5, 8, 9, 56, 0, 44, 3)), K(0.52, "snap", b=A(-4, -6, 4, -16, 9, -20)), K(0.74, "lin", b=A(-4, -6, 5, -15, 9, -18)), K(0.97, "io", b=REST)],
        [cue("drawn", 0.36, "hand", PALM, size=160, n=12, hard=0.8), cue("light", 0.52, "hand", PALM, size=700, e="void", hard=2.6, **{"for": 0.6}), cue("breath", 0.50, "hand", PALM, till=0.66, every=0.03, size=110, way=[1, 0], go=120, col="4a3f66"), at(0.53, send("void", "hand", PALM, 0.20, hard=1.8)), cue("burst", 0.63, "foe", (0, -90), size=150, black=True), cue("shake", 0.63, size=7)], impact=0.63, fx="crush", stand=True, **NO)
    fist = [K(0.28 + 0.05 * i, "io", b=A(-8 - i, 12 + 3 * i, 14 + 4 * i, 20 + 16 * i, 0, 10 + 12 * i, 3)) for i in range(4)]
    s.move("Recoil", "recoil", 2.0, [K(0.16, "snap", b=A(-6, -6, -8, -10, 6, -10))] + fist + [K(0.79, "lin", b=A(-11, 22, 28, 70, 0, 48, 2)), K(0.97, "io", b=REST)],
        [wet(0.17, 180), cue("drip", 0.20, "hand", PALM, till=0.50, every=0.03, n=3, size=140), cue("crown", 0.44, "floor", (0, 4), size=260), cue("splash", 0.44, "floor", (0, -10), size=220, way=[0, -1]), cue("shake", 0.44, size=4)], impact=0.45, fx="ward", top=0.14)
    return s.d


def rock_octopus():
    """It has collected everything copper that ever sank here, and it wears it. Rules: two arms do the work and five hold the rock; the skin answers before the arms; clever. Fault to expect: eight waving noodles."""
    s = Foe("rock_octopus", tether={"rock": {"to": "floor"}})
    R = lambda a=(0, 0, 0), c=(0, 0, 0), b=0, m=0, w=0, **k: dict(dict(arm_r1_1=a[0], arm_r1_2=a[1], arm_r1_3=a[2], arm_r2_1=c[0], arm_r2_2=c[1], arm_r2_3=c[2], body=b, mantle=m, **{f"arm_w{i}": w * (1 if i % 2 else -1) for i in range(1, 6)}), **k)
    REST, O = R(), {"body": [0, 0]}
    TIP, EYE, BEAK = (58, 178), (205, 338), (190, 420)
    s.move("Copper Arm", "copper", 1.9, [K(0.16, "io", b=R((6, 6, 6), (4, 4, 4), 3, 2), s={"body": [0, 4]}), K(0.34, "io", b=R((-22, -26, -24), (-10, -14, -14), -6, -4, 4), s={"body": [-10, 0]}), K(0.44, "lin", b=R((-24, -28, -26), (-11, -15, -15), -7, -5, 4), s={"body": [-11, 0]}), K(0.51, "in", b=R((26, 20, 8), (10, 8, 4), 7, 5, -4), s={"body": [12, 3]}), K(0.56, "snap", b=R((36, 30, 24), (14, 12, 8), 8, 6, -4), s={"body": [14, 4]}), K(0.72, "lin", b=R((33, 28, 22), (12, 10, 8), 7, 5, -3), s={"body": [12, 4]}), K(0.96, "io", b=REST, s=O)],
        [cue("arc", 0.26, "arm_r1_3", TIP, till=0.52, every=0.035, to=[86, 250], to_on="arm_r1_3", w=1.4), cue("light", 0.44, "arm_r1_3", TIP, size=420, e="lightning", hard=1.8, **{"for": 0.3}), at(0.515, send("lightning", "arm_r1_3", TIP, 0.05, hard=1.3)), cue("sparks", 0.54, "foe", (0, -90), n=14), cue("shake", 0.54, size=7), bits(0.54, "foe", (0, -90), "b87333", 7, 0.9)], impact=0.54, fx="melee", stand=True, **NO)
    # the arms bring it, and the middle of the animal is waiting
    s.move("Beak", "beak", 2.1, [K(0.16, "io", b=R((-6, -8, -8), (6, 8, 8), -3, -2), s={"body": [-6, 2]}), K(0.30, "io", b=R((-16, -14, -10), (-18, -14, -10), -5, -4, 5), s={"body": [-10, 0]}), K(0.38, "snap", b=R((24, 14, 2), (28, 16, 4), 5, 3, -3), s={"body": [8, 2]}), K(0.46, "lin", b=R((24, 15, 6), (28, 18, 8), 5, 3, -3), s={"body": [8, 2]}), K(0.56, "in", b=R((26, 30, 28), (30, 30, 28), 9, 10, 3), s={"body": [10, 2]}), K(0.60, "snap", b=R((30, 34, 32), (34, 34, 32), 12, 15, 3), s={"body": [12, 4]}), K(0.75, "lin", b=R((29, 33, 31), (33, 33, 31), 11, 14, 3), s={"body": [11, 4]}), K(0.97, "io", b=REST, s=O)],
        [at(0.37, send("tether", "arm_r2_3", (100, 130), 0.07, of="tongue", hold=0.10, home=0.12, high=20.0, hard=2.2, last=True, brings=True)), cue("dust", 0.50, "foe", size=130), cue("splash", 0.56, "body", BEAK, size=120), blood(0.60, -80, 180, (0.8, -0.5)), cue("shake", 0.60, size=7), blood(0.66, -80, 100, (0.5, -0.8))], impact=0.60, fx="pierce", stand=True, **NO)
    s.move("Swell", "swell", 2.0, [K(0.18, "io", b=R((8, 10, 8), (8, 10, 8), 4, 6), s={"body": [0, 8]}), K(0.38, "io", b=R((30, -24, -30), (-34, -26, -24), -3, -16, 2), s={"body": [-2, -4]}), K(0.46, "out", b=R((34, -28, -34), (-40, -30, -28), -4, -20, 2), s={"body": [-3, -5]}), K(0.79, "lin", b=R((34, -28, -35), (-40, -30, -29), -4, -20, 2), s={"body": [-3, -5]}), K(0.97, "io", b=REST, s=O)],
        [cue("drawn", 0.20, "body", BEAK, size=110, n=8, hard=0.5), cue("splash", 0.44, "body", BEAK, size=160, way=[0.2, -1]), cue("crown", 0.45, "floor", (0, -40), size=180), cue("drip", 0.40, "mantle", (280, 300), till=0.66, every=0.04, n=3, size=120), cue("arc", 0.46, "arm_r1_3", TIP, till=0.58, every=0.05, to=[126, 250], to_on="arm_r2_3", w=1.0)], impact=0.46, fx="ward", top=0.16)
    return s.d


def antlion():
    """It has dug one hole in its life and it was the right one. Rules: it does not come out; the sand does the walking; the two sickles never move together. Fault to expect: a beetle that runs."""
    PARTS = ["body", "head", "jaw_n", "jaw_f", "leg_f1", "leg_f2", "leg_n1", "leg_n2"]
    s = Foe("antlion", floor_lift=False, burrows=PARTS)
    P = lambda b=0, h=0, jn=0, jf=0, l=0: dict(body=b, head=h, jaw_n=jn, jaw_f=jf, leg_f1=l, leg_f2=l * 0.7, leg_n1=-l * 0.8, leg_n2=-l)
    REST, O = P(), {"body": [0, 0]}
    at_b = lambda x, y: {"body": [x, y]}
    JAW, RIM = (80, 250), (200, 0)
    sand = lambda t, n=10, k=1.0, way=(1, -1): bits(t, "floor", (120, -20), "b9a173", n, k, way)
    glass = lambda t, on="foe", a=(0, -60), n=9: cue("shards", t, on, a, n=n, col="9fc0b4", hard=1.0, way=(0, -1))
    s.move("Into the Glass Pit", "pit", 2.3, [K(0.14, "io", b=P(-4, -6, -6, 6, 4), s=at_b(-10, -14)), K(0.26, "in", b=P(6, 16, 10, -10, -8), s=at_b(20, 44)), K(0.34, "snap", b=P(-14, -26, -14, 16, 12), s=at_b(-20, -40)), K(0.46, "io", b=P(4, 6, 26, -30, -4), s=at_b(10, 20)), K(0.58, "lin", b=P(6, 10, 30, -34, -6), s=at_b(14, 34)), K(0.66, "snap", b=P(10, 20, -26, 34, -8), s=at_b(26, 40)), K(0.79, "lin", b=P(9, 18, -24, 32, -8), s=at_b(24, 40)), K(0.97, "io", b=REST, s=O)],
        [sand(0.33, 22, 1.7), cue("dust", 0.33, "floor", (120, -30), size=260, col="b9a173"), at(0.34, send("gust", "head", (120, 300), 0.20, of="dust", hard=1.6)), cue("crown", 0.54, "foe", (0, 6), till=0.64, every=0.05, size=130), cue("dust", 0.55, "foe", size=190, col="b9a173"), glass(0.56), cue("shake", 0.56, size=5), cue("sparks", 0.66, "jaw_n", JAW, n=12), cue("arc", 0.60, "jaw_n", JAW, to=[262, 170], to_on="jaw_f", w=2.0, **{"for": 0.2}), cue("light", 0.66, "head", (150, 300), size=520, e="lightning", hard=2.2, **{"for": 0.3}), cue("shake", 0.66, size=6)], impact=0.56, fx="crush", stand=True, **NO)
    s.move("Sickle Jaws", "sickle", 1.8, [K(0.16, "io", b=P(4, 8, 4, -6, -4), s=at_b(0, 16)), K(0.34, "io", b=P(-10, -16, 22, -34, 10), s=at_b(-36, -6)), K(0.43, "lin", b=P(-11, -17, 25, -38, 11), s=at_b(-40, -8)), K(0.51, "in", b=P(12, 24, 20, 10, -12), s=at_b(86, -26)), K(0.55, "snap", b=P(14, 28, 2, 46, -14), s=at_b(96, -22)), K(0.71, "lin", b=P(13, 26, 4, 44, -13), s=at_b(88, -20)), K(0.95, "io", b=REST, s=O)],
        [sand(0.44, 10, 1.0, (-0.4, -1)), cue("gust", 0.50, "foe", (40, -100), size=260, n=9, hard=1.3), at(0.50, send("gust", "jaw_n", JAW, 0.04, of="dust", hard=0.8)), blood(0.545, -120, 170, (0.6, -0.7)), blood(0.55, -90, 130, (0.9, 0.2)), cue("sparks", 0.55, "jaw_n", JAW, n=14), cue("shake", 0.545, size=8)], impact=0.54, fx="melee", stand=True, big=True, **NO)
    s.move("Glass Rim", "rim", 2.0, [K(0.16, "io", b=P(-4, -6, 6, -8, 6), s=at_b(-6, -12)), K(0.36, "in", b=P(-2, 8, -26, 30, -14), s=at_b(20, 74)), K(0.44, "out", b=P(-3, 6, -30, 36, -12), s=at_b(20, 66)), K(0.79, "lin", b=P(-3, 7, -30, 36, -12), s=at_b(20, 70)), K(0.97, "io", b=REST, s=O)],
        [sand(0.36, 20, 1.3, (0, -1)), cue("dust", 0.36, "floor", (60, -20), size=280, col="b9a173"), cue("shards", 0.42, "floor", (180, -20), n=9, col="9fc0b4", hard=0.9, way=(0, -1)), cue("shards", 0.44, "floor", (-120, -20), n=9, col="9fc0b4", hard=0.9, way=(0, -1)), cue("light", 0.44, "floor", (40, -40), size=420, e="frost", hard=1.4, **{"for": 0.6}), cue("shake", 0.37, size=5)], impact=0.44, fx="ward", top=0.16)
    return s.d


def fen_lurker():
    """You have been standing next to it for some time. Rules: a log until it is not; the eye goes first; nothing between still and shut. Fault to expect: a crocodile out for a walk."""
    PARTS = ["body", "tail_1", "tail_2", "neck", "head", "jaw", "eye", "leg_fn_1", "leg_fn_2"]
    s = Foe("fen_lurker", floor_lift=False, burrows=PARTS)
    P = lambda b=0, n=0, h=0, j=0, t=0, e=0: dict(body=b, neck=n, head=h, jaw=j, tail_1=t, tail_2=t * 0.8, eye=e)
    REST, O = P(), {"body": [0, 0]}
    at_b = lambda x, y: {"body": [x, y]}
    TEETH = (60, 600)
    wet = lambda t, on="floor", a=(150, -10), z=220, way=(0.5, -1): cue("splash", t, on, a, size=z, way=list(way), wet="venom")
    s.move("Ambush", "ambush", 2.2, [K(0.10, "snap", b=P(0, 0, 0, 0, 0, 20)), K(0.18, "lin", b=P(0, 0, 0, 0, 0, 20)), K(0.34, "io", b=P(1, 2, 3, 0, 4), s=at_b(30, 118)), K(0.46, "lin", b=P(1, 2, 3, 0, 4), s=at_b(60, 122)), K(0.54, "snap", b=P(-13, -18, -16, 42, 16), s=at_b(120, -36)), K(0.575, "snap", b=P(-10, -12, -2, 0, 10), s=at_b(128, -30)), K(0.72, "lin", b=P(-8, -9, 0, 0, 7), s=at_b(116, -14)), K(0.84, "io", b=P(1, 2, 3, 0, 2), s=at_b(50, 60)), K(0.97, "io", b=REST, s=O)],
        [cue("crown", 0.30, "floor", (60, 4), size=200, wet="venom"), at(0.40, send("along", "floor", (150, 0), 0.15, of="water", hard=0.7)), wet(0.53, "foe", (0, -20), 320, (0.1, -1)), wet(0.54, z=300), cue("crown", 0.54, "foe", (0, 6), size=220, wet="venom"), blood(0.57, -90, 190, (0.5, -0.8)), cue("shake", 0.57, size=9), cue("crown", 0.84, "floor", (40, 4), size=170, wet="venom")], impact=0.57, fx="crush", stand=True, big=True, **NO)
    roll = [K(round(0.50 + 0.04 * i, 3), "lin", b=P((9 if i % 2 else -9), (10 if i % 2 else -12), (14 if i % 2 else -12), 3, (-26 if i % 2 else 26)), s=at_b(96 + (6 if i % 2 else -6), (16 if i % 2 else -22))) for i in range(6)]
    s.move("Death Roll", "roll", 2.1, [K(0.16, "io", b=P(1, 3, 4, 0, -6), s=at_b(-14, 10)), K(0.32, "io", b=P(-3, -6, -10, 24, 10), s=at_b(-34, 0)), K(0.39, "lin", b=P(-3, -7, -11, 28, 11), s=at_b(-38, 0)), K(0.45, "snap", b=P(-4, -4, 2, 0, -12), s=at_b(104, -14))] + roll + [K(0.80, "io", b=P(1, 2, 0, 0, 0), s=at_b(40, 8)), K(0.97, "io", b=REST, s=O)],
        [wet(0.44, z=200), at(0.43, send("along", "floor", (190, 0), 0.03, of="water", hard=0.8)), blood(0.46, -70, 150, (0.8, -0.4))] + [q for i in range(3) for q in (cue("crown", round(0.52 + 0.07 * i, 3), "foe", (-20 + 20 * i, 6), size=160, wet="venom"), blood(round(0.53 + 0.07 * i, 3), -50, 110, ((-0.8 if i % 2 else 0.8), -0.5)), cue("shake", round(0.53 + 0.07 * i, 3), size=5))], impact=0.455, fx="melee", stand=True, **NO)
    s.move("Sink", "sink", 2.0, [K(0.16, "io", b=P(0, 0, 0, 0, 0, -14)), K(0.40, "io", b=P(3, 2, 2, 0, -4), s=at_b(-10, 84)), K(0.52, "io", b=P(2, 1, -2, 0, -3), s=at_b(-16, 104)), K(0.79, "lin", b=P(2, 1, -2, 0, -3), s=at_b(-20, 106)), K(0.97, "io", b=REST, s=O)],
        [cue("crown", 0.24, "floor", (110, 4), size=150, wet="venom"), cue("crown", 0.36, "floor", (-20, 4), size=210, wet="venom"), cue("crown", 0.46, "floor", (-110, 4), size=150, wet="venom"), *[cue("drip", round(0.50 + 0.05 * i, 3), "floor", (120 - 30 * i, -10), n=2, size=40, wet="venom") for i in range(4)]], impact=0.46, fx="ward", top=0.14)
    return s.d


def frozen_saint():
    """He knelt down to pray for the thaw. He is very patient about it. Rules: he does not get up; the beads hang true; ice comes off whatever moves. Fault to expect: a wizard on his knees."""
    s = Foe("frozen_saint", kneels=True, runs=False, dyn={"beads": "plumb", "halo": {"g": 0.05, "max": 2.0}})
    P = lambda t, h, n=(102, 289), f=(96, 288), **k: s.to(s.to(B(t, h, **k), "n", n), "f", f)
    REST = dict(B(), halo=0, **ZERO)
    PALM = (96, 280)
    ice = lambda t, n=6, on="torso", a=(200, 320): cue("chips", t, on, a, n=n, hard=0.5, way=[0, 1])
    s.move("Silent Prayer", "prayer", 2.4, [K(0.22, "io", b=P(6, 9, (104, 306), (98, 306)), pel=[0, 1]), K(0.44, "io", b=P(26, 15, (112, 356), (104, 356)), pel=[4, 2]), K(0.79, "lin", b=P(27, 16, (112, 358), (104, 358)), pel=[4, 2]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(0.30), ice(0.44, 9), cue("cold", 0.46, "floor", (90, -10), till=0.66, every=0.05, size=130, way=[0.6, -0.1], go=60), cue("light", 0.54, "halo", (173, 217), size=420, e="frost", hard=1.4, **{"for": 0.9}), cue("cold", 0.56, "foe", (0, -40), till=0.70, every=0.05, size=100, way=[0, -1], go=40)], impact=0.56, fx="aid", top=0.18)
    s.move("Cold Absolution", "absolve", 2.3, [K(0.18, "io", b=P(8, 10, (108, 312), (100, 312)), pel=[0, 1]), K(0.40, "io", b=P(-9, -12, (96, 168), (60, 180)), pel=[-3, 0]), K(0.50, "out", b=P(-12, -16, (84, 142), (40, 158)), pel=[-4, 0]), K(0.79, "lin", b=P(-12, -16, (84, 143), (41, 159)), pel=[-4, 0]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(0.34, 9), cue("chips", 0.48, "hand_f", PALM, n=6, hard=0.5), cue("light", 0.52, "halo", (173, 217), size=620, e="frost", hard=2.0, **{"for": 0.8}), cue("cold", 0.50, "torso", (190, 220), till=0.66, every=0.04, size=120, way=[0.2, -1], go=70), cue("cold", 0.58, "foe", (0, -60), size=150)], impact=0.56, fx="ward", top=0.16)
    s.move("Cold Blessing", "bless", 2.0, [K(0.18, "io", b=P(6, 8, (112, 306), (104, 300)), pel=[0, 1]), K(0.34, "io", b=P(-5, -4, (150, 322), (136, 216)), pel=[-3, 0]), K(0.44, "io", b=P(3, 0, (160, 334), (70, 196)), pel=[2, 1]), K(0.52, "io", b=P(5, 2, (160, 336), (54, 276)), pel=[3, 1]), K(0.79, "lin", b=P(5, 2, (160, 336), (54, 270)), pel=[3, 1]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(0.30), cue("cold", 0.38, "hand_f", PALM, till=0.54, every=0.02, size=34, go=10, **{"for": 1.4}), at(0.50, send("gust", "hand_f", PALM, 0.16, of="cold", hard=1.4)), cue("spikes", 0.63, "foe", size=80, n=4), cue("chips", 0.63, "foe", (0, -80), n=8)], impact=0.63, fx="hex", stand=True, top=0.16)
    # he only wants to touch your hand
    s.move("Frozen Touch", "touch", 2.1, [K(0.16, "io", b=P(-4, -6, (126, 300), (104, 300)), pel=[-3, 0]), K(0.34, "io", b=P(-9, -3, (170, 256), (112, 322)), pel=[-6, 0]), K(0.43, "lin", b=P(-10, -3, (172, 254), (112, 322)), pel=[-7, 0]), K(0.52, "io", b=P(22, -14, (34, 330), (118, 334)), pel=[12, 2]), K(0.72, "lin", b=P(24, -14, (28, 334), (118, 336)), pel=[14, 2]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(0.36, 8), ice(0.50, 9), at(0.50, send("frost", "hand_n", PALM, 0.08, hard=1.1, last=True)), cue("spikes", 0.575, "foe", size=130, n=7), cue("chips", 0.575, "foe", (0, -90), n=16, hard=1.0), cue("cold", 0.58, "foe", (0, -60), size=170), cue("shake", 0.575, size=6)], impact=0.575, fx="crush", stand=True, **NO)
    return s.d


def ice_eel():
    """There is forty feet of it and you have seen nine. Rules: it goes down as fast as it comes up; the jaw opens on the way and not before; the tail in the other hole answers. Fault to expect: a snake on a floor."""
    SEG = ["seg_%d" % i for i in range(1, 6)] + ["head"]
    s = Foe("ice_eel", floor_lift=False, burrows=SEG + ["jaw", "tail_1", "tail_2", "tail_3"])
    W = lambda *a, j=0, t=0: dict(dict(zip(SEG, a)), jaw=j, tail_1=t, tail_2=t * 0.9, tail_3=t * 0.8)
    REST, O = W(0, 0, 0, 0, 0, 0), {"seg_1": [0, 0], "tail_1": [0, 0]}
    at_b = lambda x, y, ty=0: {"seg_1": [x, y], "tail_1": [0, ty]}
    MAW, HOLE = (90, 210), (-70, -4)
    floe = lambda t, n=12, x=-70: cue("chips", t, "floor", (x, -10), n=n, hard=1.0, way=[0, -1])
    s.move("Strike from the Hole", "strike_", 1.9, [K(0.16, "io", b=W(-2, -3, -4, -4, -3, 4, t=8), s=at_b(0, 20)), K(0.34, "io", b=W(-5, -8, -10, -10, -8, 6, j=-8, t=-14), s=at_b(-10, 50)), K(0.43, "lin", b=W(-5, -9, -11, -11, -9, 6, j=-8, t=-16), s=at_b(-10, 54)), K(0.50, "in", b=W(9, 11, 12, 9, 2, -12, j=22, t=20), s=at_b(40, -10)), K(0.535, "snap", b=W(11, 13, 13, 9, 2, -8, j=-16, t=26), s=at_b(50, -6)), K(0.71, "lin", b=W(10, 12, 12, 8, 2, -8, j=-15, t=20), s=at_b(44, -4)), K(0.95, "io", b=REST, s=O)],
        [floe(0.36), floe(0.49, 16), cue("crown", 0.49, "floor", HOLE, size=170), cue("gust", 0.50, "foe", (60, -110), size=260, n=9, hard=1.3), at(0.49, send("gust", "head", MAW, 0.04, of="cold", hard=1.2)), blood(0.53, -120, 180, (0.7, -0.5)), cue("chips", 0.53, "foe", (0, -110), n=12), cue("cold", 0.54, "foe", (0, -80), size=150), cue("shake", 0.53, size=9)], impact=0.525, fx="pierce", stand=True, big=True, **NO)
    s.move("Wrap", "wrap", 2.2, [K(0.16, "io", b=W(-2, -4, -5, -5, -4, -6, t=-8)), K(0.32, "io", b=W(-4, -4, 2, 8, 12, 14, t=14), s=at_b(-10, 60, 40)), K(0.44, "io", b=W(6, 10, 15, 17, 18, 24, j=-10, t=-26), s=at_b(20, 120, -30)), K(0.54, "io", b=W(8, 12, 18, 20, 21, 28, j=-14, t=-34), s=at_b(30, 150, -50)), K(0.64, "snap", b=W(7, 11, 16, 18, 19, 26, j=-15, t=-20), s=at_b(20, 170, -40)), K(0.79, "lin", b=W(7, 11, 16, 18, 19, 26, j=-15, t=-22), s=at_b(20, 170, -40)), K(0.97, "io", b=REST, s=O)],
        [floe(0.30), at(0.40, send("along", "floor", (200, 0), 0.14, of="water", hard=0.9)), cue("crown", 0.54, "foe", (0, 6), till=0.66, every=0.05, size=190), cue("splash", 0.54, "foe", (0, -40), size=240, way=[0, -1]), cue("spikes", 0.64, "foe", size=110, n=6), *thud(0.64, 190, 5, 7), blood(0.645, -90, 110, (-0.6, -0.5))], impact=0.55, hits=[0.55, 0.64], fx="crush", stand=True, **NO)
    s.move("Dive Under the Ice", "dive", 2.1, [K(0.14, "io", b=W(-3, -4, -5, -6, -6, -8, t=-8), s=at_b(0, -14)), K(0.34, "in", b=W(-4, -2, 2, 6, 10, 20, j=-12, t=10), s=at_b(-4, 300, 60)), K(0.44, "in", b=W(-4, -2, 2, 4, 6, 16, j=-14, t=4), s=at_b(-4, 560, 190)), K(0.72, "lin", b=W(-4, -2, 2, 4, 6, 16, j=-14, t=0), s=at_b(-4, 572, 196)), K(0.80, "out", b=W(-3, -2, 0, 0, 0, 2, t=-6), s=at_b(0, 220, 40)), K(0.97, "io", b=REST, s=O)],
        [floe(0.34, 18), cue("crown", 0.36, "floor", HOLE, size=260), cue("splash", 0.40, "floor", HOLE, size=260, way=[0, -1]), cue("cold", 0.42, "floor", HOLE, till=0.60, every=0.05, size=150), cue("shake", 0.40, size=5), floe(0.48, 9, 70), cue("crown", 0.78, "floor", HOLE, size=190), floe(0.78, 9)], impact=0.44, fx="ward", top=0.14)
    return s.d


def icewed_captain():
    """He married the ice and she took the helm. Rules: one hand on the wheel, always, and it is frozen there; the sabre is the other's; his bride's hair moves before he does. Fault to expect: a fencer with footwork."""
    s = Foe("icewed_captain", runs=False, no_lean=True, dyn={"veil": {"g": 0.3, "max": 10.0}, "coat_tails": {"g": 0.3, "max": 8.0}, "scabbard": {"g": 0.3, "max": 8.0}}, grips=[{"prop": "wheel", "side": "f"}])
    N = lambda t, h, a, way=29, **k: s.to(B(t, h, **k), "n", a, "sabre", way)
    REST = dict(B(), wheel_rim=0, **ZERO)
    TIP, HUB = (24, 590), (132, 384)
    rime = lambda t, n=6, on="torso", a=(330, 320): cue("chips", t, on, a, n=n, hard=0.5, way=[0, 1])
    s.move("Icicle Sabre", "sabre_", 1.9, [K(0.16, "io", b=N(5, 5, (300, 452), 20), pel=[0, 9]), K(0.34, "io", b=N(-9, -2, (420, 276), -150), pel=[-12, 4]), K(0.44, "lin", b=N(-10, -2, (424, 270), -153), pel=[-13, 4]), K(0.52, "heave", b=N(10, -3, (232, 330), -4), pel=[14, 9]), K(0.57, "out", b=N(15, 4, (252, 452), 58), pel=[16, 14]), K(0.73, "lin", b=N(14, 4, (254, 452), 57), pel=[14, 13]), K(0.95, "io", b=REST, pel=[0, 0])],
        [rime(0.36), cue("cold", 0.50, "sabre", TIP, till=0.56, every=0.015, size=60, go=20), at(0.515, send("frost", "sabre", TIP, 0.06, hard=1.2, last=True)), blood(0.575, -120, 150, (-0.5, -0.6)), cue("spikes", 0.575, "foe", size=90, n=5), cue("chips", 0.575, "foe", (0, -110), n=14), cue("shake", 0.575, size=6)], impact=0.575, fx="melee", stand=True, **NO)
    s.move("All Hands", "hands", 2.2, [K(0.18, "io", b=N(6, 8, (290, 450), 30), pel=[0, 8]), K(0.38, "io", b=dict(N(-8, -9, (246, 166), -76), wheel_rim=-40), pel=[-3, -2]), K(0.48, "out", b=dict(N(-9, -11, (244, 148), -84), wheel_rim=-70), pel=[-3, -3]), K(0.79, "lin", b=dict(N(-9, -11, (244, 150), -84), wheel_rim=-76), pel=[-3, -3]), K(0.97, "io", b=REST, pel=[0, 0])],
        [rime(0.34, 9), cue("breath", 0.44, "head", (262, 180), size=100, way=[1, -0.3], go=140), cue("light", 0.48, "sabre", TIP, size=460, e="frost", hard=1.9, **{"for": 0.7}), cue("shake", 0.48, size=3), cue("cold", 0.56, "foe", (0, -60), size=150)], impact=0.56, fx="might", top=0.16)
    # hard over, and somebody is on the other end of the rope
    spin = [K(round(0.50 + 0.05 * i, 3), "lin", b=dict(N(-8 - i, 4, (340, 440), 60), wheel_rim=-50 * (i + 1)), pel=[-14 - 3 * i, 12 + 2 * i]) for i in range(5)]
    s.move("Keelhaul", "keel", 2.3, [K(0.16, "io", b=dict(N(6, 4, (296, 440), 26), wheel_rim=10), pel=[6, 8]), K(0.32, "io", b=dict(N(9, 2, (236, 410), 10), wheel_rim=44), pel=[14, 12]), K(0.42, "lin", b=dict(N(9, 2, (236, 410), 10), wheel_rim=50), pel=[14, 12])] + spin + [K(0.80, "lin", b=dict(N(-12, 4, (340, 440), 60), wheel_rim=-262), pel=[-24, 18]), K(0.97, "io", b=dict(REST, wheel_rim=-360), pel=[0, 0])],
        [at(0.38, send("tether", "wheel", HUB, 0.10, of="rope", hold=0.12, home=0.16, high=-20.0, hard=1.3, last=True, brings=True)), cue("crown", 0.50, "foe", (0, 6), till=0.66, every=0.05, size=170), cue("splash", 0.50, "foe", (0, -50), size=210), *[cue("sparks", round(0.52 + 0.06 * i, 3), "wheel", HUB, n=3, hard=0.3) for i in range(4)], rime(0.52, 9), cue("dust", 0.64, "foe", size=170), cue("shake", 0.50, size=6, **{"for": 0.4})], impact=0.50, fx="crush", stand=True, **NO)
    s.move("Belay That", "belay", 1.7, [K(0.16, "io", b=N(4, 3, (306, 440), 22), pel=[0, 8]), K(0.32, "io", b=N(-7, 2, (412, 424), 6), pel=[-12, 8]), K(0.42, "lin", b=N(-8, 2, (416, 424), 5), pel=[-13, 8]), K(0.49, "in", b=N(12, -6, (196, 400), 3), pel=[20, 13]), K(0.53, "snap", b=N(14, -7, (186, 398), 2), pel=[23, 14]), K(0.66, "lin", b=N(12, -6, (194, 400), 3), pel=[20, 13]), K(0.95, "io", b=REST, pel=[0, 0])],
        [rime(0.30), at(0.48, send("gust", "sabre", TIP, 0.05, of="cold", hard=1.1)), blood(0.525, -115, 130, (-0.6, -0.3)), cue("sparks", 0.525, "foe", (0, -115), n=14), cue("chips", 0.525, "foe", (0, -115), n=8), cue("shake", 0.525, size=5)], impact=0.525, fx="pierce", stand=True, **NO)
    return s.d


def mould_sitter():
    """They poured it round him while he stood still, as he had been told to. Rules: bronze does not bend: each joint turns and stops dead; what is in the funnel is still hot; the base says LABOR. Fault to expect: a man."""
    s = Foe("mould_sitter", runs=False, dyn={})
    P = lambda t, h, n=(191, 271), f=(106, 266), **k: s.to(s.to(B(t, h, **k), "n", n), "f", f)
    REST = dict(B(), **ZERO)
    LIP, VENT = (112, 60), (160, 170)
    creak = lambda t, n=4: cue("sparks", t, "torso", (150, 200), n=n, hard=0.3)
    hot = lambda t, till: cue("embers", t, "vents", VENT, till=till, every=0.03, n=2, hard=0.6, way=[0, -1])
    s.move("Stiff-Armed Blow", "blow", 1.9, [K(0.10, "snap", b=P(-3, 0, (220, 250)), pel=[0, 0]), K(0.18, "lin", b=P(-3, 0, (220, 250)), pel=[0, 0]), K(0.28, "snap", b=P(-10, 4, (276, 136)), pel=[-3, 0]), K(0.43, "lin", b=P(-11, 4, (280, 130)), pel=[-3, 0]), K(0.52, "heave", b=P(15, -4, (40, 196)), pel=[6, 0]), K(0.55, "snap", b=P(17, -4, (40, 216)), pel=[7, 0]), K(0.73, "lin", b=P(16, -4, (40, 214)), pel=[6, 0]), K(0.95, "io", b=REST, pel=[0, 0])],
        [creak(0.10), creak(0.28, 6), hot(0.30, 0.56), cue("gust", 0.50, "foe", (60, -110), size=240, n=8, hard=1.3), at(0.50, send("fire", "hand_n", (191, 271), 0.04, hard=0.9, last=True)), *thud(0.545, 200, 6, 8), cue("sparks", 0.545, "foe", (0, -110), n=16), cue("light", 0.545, "foe", (0, -110), size=420, e="fire", hard=2.1, **{"for": 0.35})], impact=0.54, fx="crush", stand=True, big=True, **NO)
    s.move("Silent Scream", "scream", 2.2, [K(0.14, "snap", b=P(5, 9), pel=[0, 0]), K(0.24, "lin", b=P(5, 9), pel=[0, 0]), K(0.34, "snap", b=P(-9, -14, (262, 226), (36, 214)), pel=[-2, 0]), K(0.42, "snap", b=P(-12, -20, (282, 190), (16, 178)), pel=[-3, 0]), K(0.79, "lin", b=P(-12, -20, (282, 190), (16, 178)), pel=[-3, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [creak(0.14), creak(0.34), creak(0.42, 7), hot(0.38, 0.72), cue("drawn", 0.36, "head", (108, 130), size=90, n=8, hard=0.6), at(0.44, send("gust", "head", (108, 130), 0.20, of="void", hard=1.5)), cue("shake", 0.44, size=4, **{"for": 0.7})], impact=0.58, fx="hex_all", top=0.14)
    # he bows, and it runs out of his head
    s.move("Bronze Drips", "drips", 2.1, [K(0.14, "snap", b=P(-5, -6), pel=[0, 0]), K(0.24, "lin", b=P(-5, -6), pel=[0, 0]), K(0.36, "io", b=P(12, 12, (150, 320), (70, 320)), pel=[3, 0]), K(0.46, "io", b=P(20, 20, (140, 330), (60, 330)), pel=[5, 0]), K(0.74, "lin", b=P(21, 20, (140, 330), (60, 330)), pel=[5, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [creak(0.14), creak(0.36), cue("light", 0.42, "funnel", LIP, size=420, e="fire", hard=2.0, **{"for": 1.0}), cue("pour", 0.42, "funnel", LIP, size=16, way=[1, 0.2], **{"for": 0.7}), cue("embers", 0.44, "funnel", LIP, till=0.68, every=0.03, n=2, hard=0.6), at(0.46, send("flood", "floor", (60, 0), 0.20, of="bronze", size=46)), cue("light", 0.60, "foe", (0, -30), size=460, e="fire", hard=2.2, **{"for": 0.5}), cue("embers", 0.60, "foe", (0, -20), till=0.72, every=0.03, n=4, hard=0.9), cue("steam", 0.61, "foe", (0, -20), size=130), cue("shake", 0.60, size=4)], impact=0.60, fx="burst", stand=True, **NO)
    return s.d


def scarecrow():
    """It was put up to keep them off and it has. Rules: the pole goes through both sleeves, so the arms are one stick; the legs only hang; the crow does not leave. Fault to expect: a man with arms."""
    s = Foe("scarecrow", runs=False, planted={"pole": [384, 507]}, dyn={"crow": "plumb", "hat": {"g": 0.2, "max": 6.0}})
    P = lambda t, h, bar=0, up=0, leg=0, **k: dict(dict(torso=t, head=h, arm_f=bar - up, arm_n=bar + up, thigh_n=leg, thigh_f=leg * 0.8, shin_n=-leg * 0.5, shin_f=-leg * 0.4), **k)
    REST = P(0, 0)
    FIST, FACE = (60, 262), (232, 150)
    straw = lambda t, on="torso", a=(260, 260), n=8, way=(0, 1), k=0.5: bits(t, on, a, "c9a94e", n, k, way)
    s.move("Crossbar Club", "club", 1.9, [K(0.16, "io", b=P(4, 6, 8, 0, -4), pel=[2, 4]), K(0.34, "io", b=P(-10, 6, -42, 0, 14), pel=[-22, -2]), K(0.44, "lin", b=P(-11, 6, -46, 0, 16), pel=[-24, -2]), K(0.52, "heave", b=P(14, -6, 26, 0, -22), pel=[46, 10]), K(0.57, "out", b=P(18, -4, 44, 0, -26), pel=[54, 16]), K(0.73, "lin", b=P(16, -4, 40, 0, -20), pel=[48, 14]), K(0.95, "io", b=REST, pel=[0, 0])],
        [straw(0.36), cue("gust", 0.50, "foe", (60, -110), size=260, n=9, hard=1.3), at(0.50, send("gust", "arm_f", FIST, 0.05, of="dust", hard=0.9)), *thud(0.545, 220, 7, 8), straw(0.545, "foe", (0, -110), 12, (0.6, -0.6), 1.1)], impact=0.54, fx="crush", stand=True, big=True, **NO)
    shake_ = [K(round(0.40 + 0.03 * i, 3), "lin", b=P(-12 + (1 if i % 2 else -1), -14 + (4 if i % 2 else -4), (3 if i % 2 else -3), 52, (18 if i % 2 else 4)), pel=[-6, -12]) for i in range(7)]
    s.move("Put Up to Frighten", "fright", 2.1, [K(0.16, "io", b=P(10, 18, 0, -16, -6), pel=[6, 10]), K(0.24, "lin", b=P(10, 18, 0, -17, -6), pel=[6, 10]), K(0.34, "snap", b=P(-13, -14, 0, 54, 12), pel=[-6, -12])] + shake_ + [K(0.79, "lin", b=P(-11, -12, 0, 48, 8), pel=[-6, -10]), K(0.96, "io", b=REST, pel=[0, 0])],
        [straw(0.34, n=12, way=(0, -1), k=0.8), bits(0.34, "crow", (120, 320), "1d1b1e", 9, 0.9, (-0.3, -1)), cue("breath", 0.36, "head", FACE, size=90, way=[1, 0], go=160), at(0.36, send("gust", "head", FACE, 0.14, of="void", hard=1.0, last=True)), cue("shake", 0.34, size=4)], impact=0.50, fx="hex", top=0.14)
    s.move("Lurch on the Pole", "lurch", 2.0, [K(0.16, "io", b=P(-4, 2, -6, 4, 6), pel=[-10, 2]), K(0.34, "io", b=P(-14, 8, -8, 10, 18), pel=[-44, 12]), K(0.43, "lin", b=P(-15, 8, -8, 10, 20), pel=[-48, 13]), K(0.53, "in", b=P(24, 16, -4, 22, -40), pel=[92, 34]), K(0.58, "snap", b=P(26, 2, -6, 26, -30), pel=[100, 40]), K(0.68, "io", b=P(8, 10, 0, 4, 20), pel=[40, 14]), K(0.78, "io", b=P(-7, 2, 0, 0, -12), pel=[-16, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [straw(0.34), bits(0.44, "floor", (-110, -4), "4a3626", 7, 0.7), cue("gust", 0.52, "foe", (80, -100), size=320, n=12, hard=1.4), at(0.51, send("gust", "torso", (230, 260), 0.05, of="dust", hard=1.3)), *thud(0.56, 260, 7, 9), straw(0.56, "foe", (0, -90), 16, (0.5, -0.7), 1.2)], impact=0.555, fx="crush", stand=True, big=True, **NO)
    return s.d


NEW = {f.__name__: f for f in (grave_worm, invalid_countess, cragsman, kraken_arm, rock_octopus,
                               antlion, fen_lurker, frozen_saint, ice_eel, icewed_captain, mould_sitter, scarecrow)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
