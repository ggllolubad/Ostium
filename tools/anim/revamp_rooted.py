#!/usr/bin/env python3
"""The rooted ones, each move its own (2026-12-31). Rooted: it does not travel, so all of it goes into the turn and the reach, and something crosses the room. Each move is a pose of its own (apart.py). Words as in
revamp_common.py.   python3 tools/anim/revamp_rooted.py [foe ...]"""
import json, math, os, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import B, ZERO, END, at
from strand import line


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
    L = lambda l=0, c=0, h=0, **k: dict(dict(litter=l * 0.5, countess=c * 0.5 - l * 0.3, c_head=h * 0.6), **k)      # half of it: the curtain hangs in front of her
    A = lambda u=0, f=0, d=0: dict(c_upperarm=u, c_forearm=f, c_hand=d)
    MEN = lambda t, a: {q: v for a in (a * 0.4,) for m, g in (("fb", 1), ("bb", 1)) for q, v in ((f"{m}_torso", t), (f"{m}_head", -t * 0.5), (f"{m}_thigh_n", a), (f"{m}_shin_n", 0.0), (f"{m}_thigh_f", -a), (f"{m}_shin_f", 0.0))}
    REST = dict(L(), **A(), **MEN(0, 0))
    BELL, POLE, LIPS = (470, 470), (30, 612), (560, 300)
    # a rap on the pole, and the two of them run her at you
    s.move("Ram the Pole", "ram", 2.0, [K(0.14, "io", b=dict(L(1, 5, 6), **A(0, 14, 10), **MEN(4, 0))), K(0.22, "io", b=dict(L(0, -3, -4), **A(0, -16, -10), **MEN(2, 0))), K(0.36, "io", b=dict(L(-2, -6, -2), **A(0, -10, 0), **MEN(-10, -5)), off=[-46, 0]), K(0.44, "lin", b=dict(L(-2, -7, -2), **A(0, -10, 0), **MEN(-11, -5)), off=[-52, 0]), K(0.50, "lin", b=dict(L(1, 2, 0), **A(0, 0, 0), **MEN(10, 5)), off=[40, 0]), K(0.55, "in", b=dict(L(3, 10, 8), **A(0, 10, 10), **MEN(18, -5)), off=[120, 0]), K(0.60, "out", b=dict(L(2, 12, 10), **A(0, 12, 10), **MEN(16, -5)), off=[112, 0]), K(0.72, "lin", b=dict(L(1, 4, 2), **A(0, 4, 0), **MEN(10, -4)), off=[104, 0]), K(0.84, "io", b=dict(L(0, 0, 0), **A(), **MEN(-4, 6)), off=[46, 0]), K(0.97, "io", b=REST, off=[0, 0])],
        [cue("sparks", 0.22, "c_hand", BELL, n=3, hard=0.3), cue("dust", 0.46, "floor", (40, 0), size=180), *thud(0.555, 300, 10, 10), cue("gust", 0.55, "foe", (0, -90), size=260, n=10), blood(0.56, -110, 120, (0.7, -0.5)), bits(0.555, "litter", (600, 180), "e9ecef", 9, 0.7, (0, 1)), cue("dust", 0.60, "floor", (40, 0), size=150)], impact=0.55, fx="crush", big=True, free=True, strike={"bone": "litter", "at": list(POLE)}, edge={"bone": "none"})
    s.move("Bottle of Boiling Water", "bottle", 1.9, [K(0.16, "io", b=dict(L(1, 8, 10), **A(20, 24, 0), **MEN(6, 0))), K(0.34, "io", b=dict(L(-2, 2, 4), **A(50, 46, 24), **MEN(-16, 0))), K(0.44, "lin", b=dict(L(-2, 2, 4), **A(52, 48, 28), **MEN(-17, 0))), K(0.50, "snap", b=dict(L(2, 10, 2), **A(-12, -6, -30), **MEN(-10, 0))), K(0.56, "out", b=dict(L(2, 14, 4), **A(-22, 4, -24), **MEN(-14, 0))), K(0.73, "lin", b=dict(L(1, 12, 4), **A(-20, 6, -20), **MEN(-14, 0))), K(0.96, "io", b=REST)],
        [cue("steam", 0.18, "c_hand", BELL, till=0.48, every=0.05, size=60, go=60), at(0.495, send("hurl", "c_hand", BELL, 0.24, col="5a8a70", n=1, high=120.0, big=2.6, last=True)), cue("shards", 0.625, "foe", (0, -90), n=12, col="7fb39a", hard=1.2), cue("splash", 0.625, "foe", (0, -90), size=230, way=[0, -1]), cue("steam", 0.635, "foe", (0, -60), till=0.78, every=0.03, size=150, go=90), cue("crown", 0.63, "foe", (0, 6), size=130), cue("shake", 0.625, size=5)], impact=0.625, fx="crush", stand=True, **NO)
    ring = [K(round(0.26 + 0.035 * i, 3), "snap", b=dict(L(-1, 4, -8), **A(-20 + (7 if i % 2 else -5), 12 + (8 if i % 2 else -8), (34 if i % 2 else -30)), **MEN(24, 0))) for i in range(9)]
    s.move("Ring for the Dog", "ring", 2.2, [K(0.20, "io", b=dict(L(-1, 2, -6), **A(-18, 12, 0), **MEN(14, 0)))] + ring + [K(0.66, "io", b=dict(L(1, 12, 14), **A(26, 50, 30), **MEN(26, 0))), K(0.79, "lin", b=dict(L(1, 12, 15), **A(26, 50, 30), **MEN(26, 0))), K(0.97, "io", b=REST)],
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
    s.move("Horsehair Noose", "noose", 2.2, [K(0.16, "io", **H(-4, 2, 6, (150, 220), -70))] + [K(round(0.24 + 0.05 * i, 3), "lin", **H(-6, 0, 2, (134 + [0, 14, 0, -14][i % 4], 160 + [-12, 0, 12, 0][i % 4]), -72 + [0, 12, 0, -12][i % 4])) for i in range(5)] + [K(0.50, "snap", **H(8, -4, -10, (110, 150), -62)), K(0.58, "lin", **H(8, -4, -10, (110, 150), -60)), K(0.68, "heave", **H(-12, -12, 6, (196, 250), -40)), K(0.79, "lin", **H(-10, -11, 6, (192, 250), -42)), end],
        [at(0.49, send("tether", "pole", HOOK, 0.11, of="rope", hold=0.10, home=0.16, high=190.0, hard=0.8, last=True)), cue("dust", 0.60, "foe", (0, -130), size=70), cue("dust", 0.68, "foe", size=190), cue("shake", 0.68, size=5), bits(0.68, "crag", (370, 130), "6f747a", 6, 0.5, (0.3, 1))], impact=0.60, fx="pierce", stand=True, **NO)
    return s.d


def kraken_arm():
    """It is a hand, and the rest of it is under the ship. Rules: the fingers move one after another, the thumb last; the wrist leads; it feels before it takes. Fault to expect: a tentacle."""
    s = Foe("kraken_arm", burrows=["arm_1"], dyn={"chain": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}, "kelp": {"g": 0.4, "max": 14.0}})
    FING = ("index", "middle", "ring", "little")
    def A(a1, a2, h, curl=0, fan=0, thumb=0, lag=0):
        q = dict(arm_1=a1, arm_2=a2, hand=h, thumb_1=thumb, thumb_2=thumb * 0.8)
        for i, f in enumerate(FING):
            c = curl + lag * i; q.update({f"{f}_1": c * 0.7 + fan * (1.5 - i), f"{f}_2": c, f"{f}_3": c * 0.8})
        return q
    REST = A(0, 0, 0)
    PALM = (250, 400)
    wet = lambda t, z=200, on="hand", a=PALM: cue("splash", t, on, a, size=z, way=[0.4, -0.8])
    s.move("Slam", "slam", 2.0, [K(0.16, "io", b=A(4, 4, 4, 8)), K(0.36, "io", b=A(-12, -14, -12, -6, 5, -10)), K(0.46, "lin", b=A(-13, -15, -13, -7, 6, -12)), K(0.54, "heave", b=A(24, 28, 14, -8, 5, -12)), K(0.59, "out", b=A(22, 27, 13, -2, 3, -12)), K(0.74, "lin", b=A(23, 27, 13, 2, 2, -10)), K(0.97, "io", b=REST)],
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
    P = lambda b=0, h=0, jn=0, jf=0, l=0: dict(body=b, head=h, jaw_n=jn, jaw_f=jf, leg_f1=l, leg_f2=l * 0.7, leg_n1=-b * 0.5 - l * 0.5, leg_n2=-b * 0.5 - l * 0.5)
    REST, O = P(), {"body": [0, 0]}
    at_b = lambda x, y: {"body": [x, y]}
    JAW, RIM = (80, 250), (200, 0)
    sand = lambda t, n=10, k=1.0, way=(1, -1): bits(t, "floor", (120, -20), "b9a173", n, k, way)
    glass = lambda t, on="foe", a=(0, -60), n=9: cue("shards", t, on, a, n=n, col="9fc0b4", hard=1.0, way=(0, -1))
    s.move("Into the Glass Pit", "pit", 2.3, [K(0.14, "io", b=P(-4, -6, -6, 6, 4), s=at_b(-10, -14)), K(0.26, "in", b=P(6, 16, 10, -10, -8), s=at_b(20, 22)), K(0.34, "snap", b=P(-14, -26, -14, 16, 12), s=at_b(-20, -40)), K(0.46, "io", b=P(4, 6, 26, -30, -4), s=at_b(10, 12)), K(0.58, "lin", b=P(6, 10, 30, -34, -6), s=at_b(14, 18)), K(0.66, "snap", b=P(10, 20, -26, 34, -8), s=at_b(26, 20)), K(0.79, "lin", b=P(9, 18, -24, 32, -8), s=at_b(24, 20)), K(0.97, "io", b=REST, s=O)],
        [sand(0.33, 22, 1.7), cue("dust", 0.33, "floor", (120, -30), size=260, col="b9a173"), at(0.34, send("gust", "head", (120, 300), 0.20, of="dust", hard=1.6)), cue("crown", 0.54, "foe", (0, 6), till=0.64, every=0.05, size=130), cue("dust", 0.55, "foe", size=190, col="b9a173"), glass(0.56), cue("shake", 0.56, size=5), cue("sparks", 0.66, "jaw_n", JAW, n=12), cue("arc", 0.60, "jaw_n", JAW, to=[262, 170], to_on="jaw_f", w=2.0, **{"for": 0.2}), cue("light", 0.66, "head", (150, 300), size=520, e="lightning", hard=2.2, **{"for": 0.3}), cue("shake", 0.66, size=6)], hide=[[0.22, 0.88, ["@leg_n1", "@leg_n2"]]], impact=0.56, fx="crush", stand=True, **NO)
    s.move("Sickle Jaws", "sickle", 1.8, [K(0.16, "io", b=P(4, 8, 4, -6, -4), s=at_b(0, 16)), K(0.34, "io", b=P(-10, -16, 22, -34, 10), s=at_b(-36, -6)), K(0.43, "lin", b=P(-11, -17, 25, -38, 11), s=at_b(-40, -8)), K(0.51, "in", b=P(12, 24, 20, 10, -12), s=at_b(86, -26)), K(0.55, "snap", b=P(14, 28, 2, 46, -14), s=at_b(96, -22)), K(0.71, "lin", b=P(13, 26, 4, 44, -13), s=at_b(88, -20)), K(0.95, "io", b=REST, s=O)],
        [sand(0.44, 10, 1.0, (-0.4, -1)), cue("gust", 0.50, "foe", (40, -100), size=260, n=9, hard=1.3), at(0.50, send("gust", "jaw_n", JAW, 0.04, of="dust", hard=0.8)), blood(0.545, -120, 170, (0.6, -0.7)), blood(0.55, -90, 130, (0.9, 0.2)), cue("sparks", 0.55, "jaw_n", JAW, n=14), cue("shake", 0.545, size=8)], impact=0.54, fx="melee", stand=True, big=True, **NO)
    s.move("Glass Rim", "rim", 2.0, [K(0.16, "io", b=P(-4, -6, 6, -8, 6), s=at_b(-6, -12)), K(0.36, "in", b=P(-2, 8, -26, 30, -14), s=at_b(10, 28)), K(0.44, "out", b=P(-3, 6, -30, 36, -12), s=at_b(10, 24)), K(0.79, "lin", b=P(-3, 7, -30, 36, -12), s=at_b(10, 26)), K(0.97, "io", b=REST, s=O)],
        [sand(0.36, 20, 1.3, (0, -1)), cue("dust", 0.36, "floor", (60, -20), size=280, col="b9a173"), cue("shards", 0.42, "floor", (180, -20), n=9, col="9fc0b4", hard=0.9, way=(0, -1)), cue("shards", 0.44, "floor", (-120, -20), n=9, col="9fc0b4", hard=0.9, way=(0, -1)), cue("light", 0.44, "floor", (40, -40), size=420, e="frost", hard=1.4, **{"for": 0.6}), cue("shake", 0.37, size=5)], hide=[[0.22, 0.88, ["@leg_n1", "@leg_n2"]]], impact=0.44, fx="ward", top=0.16)
    for c in ("pit", "rim"): s.d[c]["z"] = [[0.20, 0.90, {"@leg_n1": 6.5, "@leg_n2": 6.4}]]      # down in the pit the sand is in front of the near legs too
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
    s.move("Ambush", "ambush", 2.2, [K(0.10, "snap", b=P(0, 0, 0, 0, 0, 20)), K(0.18, "lin", b=P(0, 0, 0, 0, 0, 20)), K(0.34, "io", b=P(0, 2, 3, 0, -6), s=at_b(30, 140)), K(0.46, "lin", b=P(0, 2, 3, 0, -6), s=at_b(60, 144)), K(0.54, "snap", b=P(-9, -20, -18, 42, 30), s=at_b(120, -8)), K(0.575, "snap", b=P(-7, -14, -2, 0, 30), s=at_b(128, -6)), K(0.72, "lin", b=P(-4, -7, 0, 0, 24), s=at_b(116, 4)), K(0.80, "io", b=P(-1, 2, 3, 0, 10), s=at_b(70, 44)), K(0.89, "io", b=P(-1, 1, 1, 0, -5), s=at_b(22, 14)), K(0.97, "io", b=REST, s=O)],
        [cue("crown", 0.30, "floor", (60, 4), size=200, wet="venom"), at(0.40, send("along", "floor", (150, 0), 0.15, of="water", hard=0.7)), wet(0.53, "foe", (0, -20), 320, (0.1, -1)), wet(0.54, z=300), cue("crown", 0.54, "foe", (0, 6), size=220, wet="venom"), blood(0.57, -90, 190, (0.5, -0.8)), cue("shake", 0.57, size=9), cue("crown", 0.84, "floor", (40, 4), size=170, wet="venom")], impact=0.57, fx="crush", stand=True, big=True, **NO)
    WA, WB = (P(-14, -18, -16, 3, 54), at_b(92, -36)), (P(12, 15, 19, 3, -12), at_b(104, 26))
    roll = [K(0.51, "io", b=WA[0], s=WA[1]), K(0.58, "lin", b=WA[0], s=WA[1]), K(0.65, "io", b=WB[0], s=WB[1]), K(0.73, "lin", b=WB[0], s=WB[1])]
    s.move("Death Roll", "roll", 2.1, [K(0.16, "io", b=P(1, 3, 4, 0, -6), s=at_b(-14, 10)), K(0.32, "io", b=P(-3, -6, -10, 24, 10), s=at_b(-34, 0)), K(0.39, "lin", b=P(-3, -7, -11, 28, 11), s=at_b(-38, 0)), K(0.45, "snap", b=P(-4, -4, 2, 0, -12), s=at_b(104, -14))] + roll + [K(0.85, "io", b=P(1, 2, 0, 0, 0), s=at_b(40, 8)), K(0.97, "io", b=REST, s=O)],
        [wet(0.44, z=200), at(0.43, send("along", "floor", (190, 0), 0.03, of="water", hard=0.8)), blood(0.46, -70, 150, (0.8, -0.4))] + [q for i in range(3) for q in (cue("crown", round(0.52 + 0.07 * i, 3), "foe", (-20 + 20 * i, 6), size=160, wet="venom"), blood(round(0.53 + 0.07 * i, 3), -50, 110, ((-0.8 if i % 2 else 0.8), -0.5)), cue("shake", round(0.53 + 0.07 * i, 3), size=5))], impact=0.455, fx="melee", stand=True, **NO)
    s.move("Sink", "sink", 2.0, [K(0.16, "io", b=P(0, 0, 0, 0, 0, -14)), K(0.40, "io", b=P(-1, 2, 2, 0, -6), s=at_b(-10, 100)), K(0.52, "io", b=P(-1, 1, -2, 0, -6), s=at_b(-16, 128)), K(0.79, "lin", b=P(-1, 1, -2, 0, -6), s=at_b(-20, 130)), K(0.97, "io", b=REST, s=O)],
        [cue("crown", 0.24, "floor", (110, 4), size=150, wet="venom"), cue("crown", 0.36, "floor", (-20, 4), size=210, wet="venom"), cue("crown", 0.46, "floor", (-110, 4), size=150, wet="venom"), *[cue("drip", round(0.50 + 0.05 * i, 3), "floor", (120 - 30 * i, -10), n=2, size=40, wet="venom") for i in range(4)]], impact=0.46, fx="ward", top=0.14)
    return s.d


def frozen_saint():
    """He knelt down to pray for the thaw. He is very patient about it. Rules: he does not get up; the beads hang true; ice comes off whatever moves. Fault to expect: a wizard on his knees."""
    s = Foe("frozen_saint", kneels=True, runs=False, dyn={"beads": "plumb", "halo": {"g": 0.05, "max": 2.0}})
    def P(t, h, n=(102, 289), f=(96, 288), **k):
        q = s.to(B(t, h, **k), "n", n); return s.to(q, "f", f) if f else dict(q, upperarm_f=0, forearm_f=0, hand_f=0)      # None: that arm stays in its prayer, folded to him
    REST = dict(B(), halo=0, **ZERO)
    PALM = (96, 280)
    ice = lambda t, n=6, on="torso", a=(200, 320): cue("chips", t, on, a, n=n, hard=0.5, way=[0, 1])
    s.move("Silent Prayer", "prayer", 2.4, [K(0.22, "io", b=P(6, 9, (104, 306), (98, 306)), pel=[0, 1]), K(0.44, "io", b=P(26, 15, (112, 356), (104, 356)), pel=[4, 2]), K(0.79, "lin", b=P(27, 16, (112, 358), (104, 358)), pel=[4, 2]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(0.30), ice(0.44, 9), cue("cold", 0.46, "floor", (90, -10), till=0.66, every=0.05, size=130, way=[0.6, -0.1], go=60), cue("light", 0.54, "halo", (173, 217), size=420, e="frost", hard=1.4, **{"for": 0.9}), cue("cold", 0.56, "foe", (0, -40), till=0.70, every=0.05, size=100, way=[0, -1], go=40)], impact=0.56, fx="aid", top=0.18)
    s.move("Cold Absolution", "absolve", 2.3, [K(0.18, "io", b=P(-2, -6, (70, 300), (58, 304)), pel=[0, 1]), K(0.29, "io", b=P(2, -2, (30, 268), (16, 276)), pel=[-1, 0]), K(0.40, "io", b=P(-4, -12, (56, 236), (42, 242)), pel=[-3, 0]), K(0.50, "out", b=P(-5, -17, (56, 218), (40, 226)), pel=[-4, 0]), K(0.79, "lin", b=P(-5, -17, (56, 219), (40, 227)), pel=[-4, 0]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(0.34, 9), cue("chips", 0.48, "hand_f", PALM, n=6, hard=0.5), cue("light", 0.52, "halo", (173, 217), size=620, e="frost", hard=2.0, **{"for": 0.8}), cue("cold", 0.50, "torso", (190, 220), till=0.66, every=0.04, size=120, way=[0.2, -1], go=70), cue("cold", 0.58, "foe", (0, -60), size=150)], back=(0.18, 0.90, "n"), impact=0.56, fx="ward", top=0.16)
    s.move("Cold Blessing", "bless", 2.0, [K(0.18, "io", b=P(-2, -6, (74, 304), (60, 312)), pel=[0, 1]), K(0.25, "io", b=P(2, -2, (40, 276), (26, 286)), pel=[-1, 0]), K(0.34, "io", b=P(-4, -9, (66, 216), (52, 226)), pel=[-3, 0]), K(0.44, "io", b=P(-6, -8, (40, 190), (26, 200)), pel=[2, 1]), K(0.52, "io", b=P(-5, -8, (22, 236), (8, 246)), pel=[3, 1]), K(0.79, "lin", b=P(-5, -8, (22, 232), (8, 242)), pel=[3, 1]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(0.30), cue("cold", 0.38, "hand_n", PALM, till=0.54, every=0.02, size=34, go=10, **{"for": 1.4}), at(0.50, send("gust", "hand_n", PALM, 0.16, of="cold", hard=1.4)), cue("spikes", 0.63, "foe", size=80, n=4), cue("chips", 0.63, "foe", (0, -80), n=8)], back=(0.18, 0.90, "n"), impact=0.63, fx="hex", stand=True, top=0.16)
    # he only wants to touch your hand
    s.move("Frozen Touch", "touch", 2.1, [K(0.16, "io", b=P(-4, -6, (116, 310), (102, 320)), pel=[-3, 0]), K(0.34, "io", b=P(-4, -3, (146, 348), (132, 358)), pel=[-6, 0]), K(0.43, "lin", b=P(-5, -3, (148, 350), (134, 360)), pel=[-7, 0]), K(0.52, "io", b=P(22, -14, (34, 340), (20, 350)), pel=[12, 2]), K(0.72, "lin", b=P(24, -14, (28, 346), (14, 356)), pel=[14, 2]), K(0.97, "io", b=REST, pel=[0, 0])],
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
    s.move("Wrap", "wrap", 2.2, [K(0.16, "io", b=W(-2, -4, -5, -5, -4, -6, t=-8)), K(0.32, "io", b=W(-4, -4, 2, 8, 12, 14, t=14), s=at_b(-10, 60, 40)), K(0.44, "io", b=W(8, 10, 12, 13, 14, 18, j=-10, t=-26), s=at_b(20, 120, -30)), K(0.54, "io", b=W(10, 12, 13, 13, 14, 19, j=-14, t=-34), s=at_b(30, 150, -50)), K(0.64, "snap", b=W(9, 11, 12, 12, 13, 18, j=-15, t=-20), s=at_b(20, 170, -40)), K(0.79, "lin", b=W(9, 11, 12, 12, 13, 18, j=-15, t=-22), s=at_b(20, 170, -40)), K(0.97, "io", b=REST, s=O)],
        [floe(0.30), at(0.40, send("along", "floor", (200, 0), 0.14, of="water", hard=0.9)), cue("crown", 0.54, "foe", (0, 6), till=0.66, every=0.05, size=190), cue("splash", 0.54, "foe", (0, -40), size=240, way=[0, -1]), cue("spikes", 0.64, "foe", size=110, n=6), *thud(0.64, 190, 5, 7), blood(0.645, -90, 110, (-0.6, -0.5))], impact=0.55, hits=[0.55, 0.64], fx="crush", stand=True, **NO)
    s.move("Dive Under the Ice", "dive", 2.1, [K(0.14, "io", b=W(-3, -4, -5, -6, -6, -8, t=-8), s=at_b(0, -14)), K(0.34, "in", b=W(0, 0, 0, 0, 0, 0, j=-4, t=10), s=at_b(-190, 250, 60)), K(0.44, "in", b=W(0, 0, 0, 0, 0, 0, j=-4, t=4), s=at_b(-230, 560, 190)), K(0.72, "lin", b=W(0, 0, 0, 0, 0, 0, j=-4, t=0), s=at_b(-230, 572, 196)), K(0.80, "out", b=W(0, 0, 0, 0, 0, 0, t=-6), s=at_b(-170, 230, 40)), K(0.97, "io", b=REST, s=O)],
        [floe(0.34, 18), cue("crown", 0.36, "floor", HOLE, size=260), cue("splash", 0.40, "floor", HOLE, size=260, way=[0, -1]), cue("cold", 0.42, "floor", HOLE, till=0.60, every=0.05, size=150), cue("shake", 0.40, size=5), floe(0.48, 9, 70), cue("crown", 0.78, "floor", HOLE, size=190), floe(0.78, 9)], impact=0.44, fx="ward", top=0.14)
    return s.d


def icewed_captain():
    """He married the ice and she took the helm. Rules: one hand on the wheel, always, and it is frozen there; the sabre is the other's; his bride's hair moves before he does. Fault to expect: a fencer with footwork."""
    s = Foe("icewed_captain", runs=False, no_lean=True, dyn={"veil": {"g": 0.3, "max": 10.0}, "coat_tails": {"g": 0.3, "max": 8.0}, "scabbard": {"g": 0.3, "max": 8.0}}, grips=[{"prop": "wheel_rim", "side": "f"}])
    N = lambda t, h, a, way=29, **k: s.to(B(t, h, **k), "n", a, "sabre", way)
    REST = dict(B(), wheel_rim=0, **ZERO)
    TIP, HUB = (24, 590), (132, 384)
    rime = lambda t, n=6, on="torso", a=(330, 320): cue("chips", t, on, a, n=n, hard=0.5, way=[0, 1])
    s.move("Icicle Sabre", "sabre_", 1.9, [K(0.16, "io", b=N(5, 5, (300, 452), 20), pel=[0, 9]), K(0.34, "io", b=N(-9, -2, (420, 276), -150), pel=[-12, 4]), K(0.44, "lin", b=N(-10, -2, (424, 270), -153), pel=[-13, 4]), K(0.52, "heave", b=N(10, -3, (232, 330), -4), pel=[14, 9]), K(0.57, "out", b=N(15, 4, (252, 452), 58), pel=[16, 14]), K(0.73, "lin", b=N(14, 4, (254, 452), 57), pel=[14, 13]), K(0.95, "io", b=REST, pel=[0, 0])],
        [rime(0.36), cue("cold", 0.50, "sabre", TIP, till=0.56, every=0.015, size=60, go=20), at(0.515, send("frost", "sabre", TIP, 0.06, hard=1.2, last=True)), blood(0.575, -120, 150, (-0.5, -0.6)), cue("spikes", 0.575, "foe", size=90, n=5), cue("chips", 0.575, "foe", (0, -110), n=14), cue("shake", 0.575, size=6)], impact=0.575, fx="melee", stand=True, **NO)
    s.move("All Hands", "hands", 2.2, [K(0.18, "io", b=N(6, 8, (290, 450), 30), pel=[0, 8]), K(0.38, "io", b=dict(N(-8, -9, (246, 166), -76), wheel_rim=-9), pel=[-3, -2]), K(0.48, "out", b=dict(N(-9, -11, (244, 148), -84), wheel_rim=-14), pel=[-3, -3]), K(0.79, "lin", b=dict(N(-9, -11, (244, 150), -84), wheel_rim=-13), pel=[-3, -3]), K(0.97, "io", b=REST, pel=[0, 0])],
        [rime(0.34, 9), cue("breath", 0.44, "head", (262, 180), size=100, way=[1, -0.3], go=140), cue("light", 0.48, "sabre", TIP, size=460, e="frost", hard=1.9, **{"for": 0.7}), cue("shake", 0.48, size=3), cue("cold", 0.56, "foe", (0, -60), size=150)], impact=0.56, fx="might", top=0.16)
    # hard over, and somebody is on the other end of the rope
    spin = [K(round(0.50 + 0.05 * i, 3), "lin", b=dict(N((-13 if i % 2 == 0 else -5), 4, (340, 440), 60), wheel_rim=(-14 if i % 2 == 0 else -2)), pel=[-14 - 3 * i, 12 + 2 * i]) for i in range(5)]
    s.move("Keelhaul", "keel", 2.3, [K(0.16, "io", b=dict(N(6, 4, (296, 440), 26), wheel_rim=4), pel=[6, 8]), K(0.32, "io", b=dict(N(9, 2, (236, 410), 10), wheel_rim=12), pel=[14, 12]), K(0.42, "lin", b=dict(N(9, 2, (236, 410), 10), wheel_rim=14), pel=[14, 12])] + spin + [K(0.80, "lin", b=dict(N(-12, 4, (340, 440), 60), wheel_rim=-13), pel=[-24, 18]), K(0.97, "io", b=dict(REST, wheel_rim=0), pel=[0, 0])],
        [at(0.38, send("tether", "wheel", HUB, 0.10, of="rope", hold=0.12, home=0.16, high=-20.0, hard=1.3, last=True, brings=True)), cue("crown", 0.50, "foe", (0, 6), till=0.66, every=0.05, size=170), cue("splash", 0.50, "foe", (0, -50), size=210), *[cue("sparks", round(0.52 + 0.06 * i, 3), "wheel", HUB, n=3, hard=0.3) for i in range(4)], rime(0.52, 9), cue("dust", 0.64, "foe", size=170), cue("shake", 0.50, size=6, **{"for": 0.4})], impact=0.50, fx="crush", stand=True, **NO)
    s.move("Belay That", "belay", 1.7, [K(0.16, "io", b=N(4, 3, (306, 440), 22), pel=[0, 8]), K(0.32, "io", b=N(-7, 2, (412, 424), 6), pel=[-12, 8]), K(0.42, "lin", b=N(-8, 2, (416, 424), 5), pel=[-13, 8]), K(0.49, "in", b=N(15, -6, (160, 396), 2), pel=[32, 17]), K(0.53, "snap", b=N(17, -7, (150, 394), 1), pel=[35, 18]), K(0.66, "lin", b=N(12, -6, (194, 400), 3), pel=[20, 13]), K(0.95, "io", b=REST, pel=[0, 0])],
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
    s.move("Stiff-Armed Blow", "blow", 1.9, [K(0.10, "snap", b=P(-3, 0, (191, 271), (70, 290)), pel=[0, 0]), K(0.18, "lin", b=P(-3, 0, (191, 271), (70, 290)), pel=[0, 0]), K(0.28, "snap", b=P(-10, 4, (191, 271), (50, 64)), pel=[-3, 0]), K(0.43, "lin", b=P(-12, 4, (191, 271), (56, 54)), pel=[-3, 0]), K(0.52, "heave", b=P(15, -4, (191, 271), (-20, 196)), pel=[6, 0]), K(0.55, "snap", b=P(17, -4, (191, 271), (-16, 226)), pel=[7, 0]), K(0.73, "lin", b=P(16, -4, (191, 271), (-16, 222)), pel=[6, 0]), K(0.95, "io", b=REST, pel=[0, 0])],
        [creak(0.10), creak(0.28, 6), hot(0.30, 0.56), cue("gust", 0.50, "foe", (60, -110), size=240, n=8, hard=1.3), at(0.50, send("fire", "hand_f", (106, 266), 0.04, hard=0.9, last=True)), *thud(0.545, 200, 6, 8), cue("sparks", 0.545, "foe", (0, -110), n=16), cue("light", 0.545, "foe", (0, -110), size=420, e="fire", hard=2.1, **{"for": 0.35})], impact=0.54, fx="crush", stand=True, big=True, **NO)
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
    s.move("Crossbar Club", "club", 1.9, [K(0.16, "io", b=P(4, 6, 8, 0, -4), pel=[2, 4]), K(0.34, "io", b=P(-2, 2, -42, 0, 14), pel=[-22, -2]), K(0.44, "lin", b=P(-2, 2, -46, 0, 16), pel=[-24, -2]), K(0.52, "heave", b=P(14, -6, 26, 0, -22), pel=[46, 10]), K(0.57, "out", b=P(18, -4, 44, 0, -26), pel=[54, 16]), K(0.73, "lin", b=P(16, -4, 40, 0, -20), pel=[48, 14]), K(0.95, "io", b=REST, pel=[0, 0])],
        [straw(0.36), cue("gust", 0.50, "foe", (60, -110), size=260, n=9, hard=1.3), at(0.50, send("gust", "arm_f", FIST, 0.05, of="dust", hard=0.9)), *thud(0.545, 220, 7, 8), straw(0.545, "foe", (0, -110), 12, (0.6, -0.6), 1.1)], impact=0.54, fx="crush", stand=True, big=True, **NO)
    shake_ = [K(round(0.40 + 0.03 * i, 3), "lin", b=P(2 + (1 if i % 2 else -1), -14 + (4 if i % 2 else -4), (-24 if i % 2 else -33), 0, (2 if i % 2 else -2)), pel=[-3, 2]) for i in range(7)]
    s.move("Put Up to Frighten", "fright", 2.1, [K(0.16, "io", b=P(14, 18, 15, 0, -6), pel=[6, 10]), K(0.24, "lin", b=P(14, 18, 16, 0, -6), pel=[6, 10]), K(0.34, "snap", b=P(2, -16, -34, 0, 0), pel=[-3, 2])] + shake_ + [K(0.79, "lin", b=P(2, -14, -32, 0, 0), pel=[-3, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [straw(0.34, n=12, way=(0, -1), k=0.8), bits(0.34, "crow", (120, 320), "1d1b1e", 9, 0.9, (-0.3, -1)), cue("breath", 0.36, "head", FACE, size=90, way=[1, 0], go=160), at(0.36, send("gust", "head", FACE, 0.14, of="void", hard=1.0, last=True)), cue("shake", 0.34, size=4)], impact=0.50, fx="hex", top=0.14)
    s.move("Lurch on the Pole", "lurch", 2.0, [K(0.16, "io", b=P(0, 2, -6, 0, 6), pel=[-10, 2]), K(0.34, "io", b=P(-1, 6, -10, 0, 18), pel=[-34, 5]), K(0.43, "lin", b=P(-1, 6, -11, 0, 20), pel=[-36, 6]), K(0.53, "in", b=P(11, 16, 10, 0, -30), pel=[56, 12]), K(0.58, "snap", b=P(12, 2, 13, 0, -26), pel=[62, 14]), K(0.68, "io", b=P(6, 10, 2, 0, 14), pel=[40, 14]), K(0.78, "io", b=P(-1, 2, 0, 0, -12), pel=[-16, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [straw(0.34), bits(0.44, "floor", (-110, -4), "4a3626", 7, 0.7), cue("gust", 0.52, "foe", (80, -100), size=320, n=12, hard=1.4), at(0.51, send("gust", "torso", (230, 260), 0.05, of="dust", hard=1.3)), *thud(0.56, 260, 7, 9), straw(0.56, "foe", (0, -90), 16, (0.5, -0.7), 1.2)], impact=0.555, fx="crush", stand=True, big=True, **NO)
    return s.d


def blight_dryad():
    """She is hollow and it is not empty. Rules: below the waist she is a tree; wood creaks before it goes; the two arms are two different trees. Fault to expect: a dancing girl."""
    s = Foe("blight_dryad", runs=False)
    P = lambda t, h, n=(469, 106), f=(128, 312), **k: s.to(s.to(B(t, h, **k), "n", n), "f", f)
    REST = dict(B(), **ZERO)
    HEART, TWIG = (330, 330), (60, 330)
    leaf = lambda t, n=8, a=(470, 90), on="forearm_n": bits(t, on, a, "6b5a2c", n, 0.5, (-0.2, 1))
    s.move("Roots Burst", "roots_", 2.2, [K(0.18, "io", b=P(-6, -8, (500, 90), (96, 240))), K(0.34, "io", b=P(-10, -12, (530, 90), (90, 180))), K(0.42, "lin", b=P(-10, -12, (530, 90), (90, 178))), K(0.46, "in", b=P(6, 4, (560, 340), (120, 330))), K(0.52, "out", b=P(17, 12, (330, 520), (70, 470))), K(0.76, "lin", b=P(18, 12, (330, 524), (70, 474))), K(0.86, "io", b=P(4, 2, (560, 300), (110, 360))), K(0.97, "io", b=REST)],
        [leaf(0.36), leaf(0.50, 14), cue("stamp", 0.50, "floor", (120, 0), size=300, n=9, col="3d2c1f"), at(0.51, send("along", "floor", (160, 0), 0.14, of="dust", hard=1.2)), cue("shake", 0.50, size=5), bits(0.65, "foe", (0, -10), "4a3626", 20, 1.5), cue("spikes", 0.65, "foe", size=10, n=1), cue("stamp", 0.65, "foe", (0, 0), size=260, n=9, col="3d2c1f"), cue("fume", 0.66, "foe", (0, -40), size=170), cue("shake", 0.65, size=7), blood(0.655, -70, 120, (0.1, -1))], impact=0.65, fx="crush", stand=True, big=True, **NO)
    s.move("Bark Claws", "claws", 1.9, [K(0.16, "io", b=P(4, 4, (456, 130), (150, 330))), K(0.34, "io", b=P(-12, 4, (540, 130), (210, 250))), K(0.43, "lin", b=P(-13, 4, (544, 128), (214, 248))), K(0.47, "in", b=P(0, 0, (560, 380), (90, 260))), K(0.53, "out", b=P(17, -4, (230, 470), (30, 340))), K(0.57, "out", b=P(20, -2, (170, 440), (40, 390))), K(0.72, "lin", b=P(18, -2, (176, 440), (42, 388))), K(0.84, "io", b=P(4, 0, (540, 360), (100, 340))), K(0.96, "io", b=REST)],
        [leaf(0.44, 10), cue("gust", 0.50, "foe", (60, -120), size=260, n=9, hard=1.3), at(0.49, send("gust", "hand_f", TWIG, 0.05, of="dust", hard=0.9)), blood(0.535, -140, 150, (0.9, 0.2)), blood(0.545, -115, 140, (0.9, 0.35)), blood(0.555, -90, 120, (0.8, 0.5)), bits(0.54, "foe", (0, -110), "6b5a2c", 10, 1.0), cue("shake", 0.54, size=7)], impact=0.535, fx="melee", stand=True, big=True, **NO)
    # she opens, and it looks out
    s.move("Hollow Heartwood", "hollow", 2.1, [K(0.18, "io", b=P(8, 10, (430, 190), (176, 360))), K(0.38, "io", b=P(-10, -13, (556, 240), (118, 440))), K(0.48, "out", b=P(-14, -14, (556, 290), (124, 470))), K(0.79, "lin", b=P(-14, -14, (556, 292), (124, 470))), K(0.97, "io", b=REST)],
        [cue("drawn", 0.30, "torso", HEART, size=130, n=9, hard=0.6), cue("light", 0.48, "torso", HEART, size=620, e="void", hard=2.4, **{"for": 0.7}), cue("breath", 0.46, "torso", HEART, till=0.64, every=0.03, size=90, way=[1, 0], go=120, col="4a3f66"), at(0.50, send("void", "torso", HEART, 0.16, hard=1.4, last=True)), cue("fume", 0.63, "foe", (0, -90), size=160), cue("shake", 0.63, size=5)], impact=0.63, fx="burst", stand=True, **NO)
    s.move("Take Root", "root_", 2.3, [K(0.20, "io", b=P(6, 10, (430, 200), (170, 380))), K(0.44, "io", b=P(-3, -12, (480, 60), (130, 150))), K(0.56, "out", b=P(-4, -14, (470, 40), (150, 120))), K(0.79, "lin", b=P(-4, -14, (470, 41), (150, 121))), K(0.97, "io", b=REST)],
        [cue("stamp", 0.44, "floor", (0, 0), size=260, n=8, col="3d2c1f"), bits(0.44, "floor", (160, -4), "4a3626", 8, 0.7), bits(0.46, "floor", (-150, -4), "4a3626", 8, 0.7), cue("breath", 0.50, "torso", HEART, till=0.68, every=0.05, size=120, way=[0, -1], go=60, col="8fa35a"), cue("light", 0.56, "torso", (340, 120), size=480, e="fire", hard=1.1, **{"for": 0.8})], impact=0.56, fx="ward", top=0.16)
    return s.d


def clock_jack():
    """He strikes the hours. It is always some hour. Rules: he goes by notches: turn, stop, turn, stop; the weight drops when he lifts; the bell swings on after he has gone back to attention. Fault to expect: a smith."""
    s = Foe("clock_jack", runs=False, dyn={"bell": {"g": 0.0, "max": 1.0}})
    N = lambda t, h, a=(352, 148), way=-135, bell=0, cw=0, f=None, **k: dict(s.to(s.to(B(t, h, **k), "n", a, "hammer", way), "f", f) if f else s.to(B(t, h, **k), "n", a, "hammer", way), bell=bell, drive=cw)
    REST = dict(B(), bell=0, drive=0, **ZERO)
    O = {"counterweight": [0, 0]}; W = lambda y: {"counterweight": [0, y]}
    HEAD, LIP = (415, 85), (150, 320)
    tick = lambda t: [cue("sparks", t, "drive", (332, 470), n=2, hard=0.2), cue("shake", t, size=1)]
    notch = [k for i, (t, a, w) in enumerate(((0.12, (366, 140), -142), (0.20, (378, 130), -150), (0.28, (388, 122), -158), (0.36, (396, 116), -166))) for k in (K(t - 0.03, "lin", b=N(-2 * i, 0, *( [(352, 148), (366, 140), (378, 130), (388, 122)][i], [-135, -142, -150, -158][i]))), K(t, "snap", b=N(-2 * (i + 1), 0, a, w), s=W(6 * (i + 1))))]
    ring = [K(round(0.53 + 0.05 * i, 3), "io", b=N(9, -6, (262, 292), -40, bell=0), s=W(10)) for i in range(5)]
    s.move("Strike the Bell", "bell_", 2.3, notch + [K(0.44, "lin", b=N(-8, 0, (396, 116), -166), s=W(24)), K(0.50, "heave", b=N(13, -4, (232, 306), -14, bell=0), s=W(-4))] + ring + [K(0.80, "snap", b=N(-4, 2, (384, 236), 150), s=W(6)), K(0.97, "io", b=REST, s=O)],
        [q for t in (0.12, 0.20, 0.28, 0.36) for q in tick(t)] + [cue("sparks", 0.50, "bell", LIP, n=16), cue("light", 0.50, "bell", LIP, size=560, e="fire", hard=2.2, **{"for": 0.4}), *[cue("breath", round(0.50 + 0.03 * i, 3), "bell", LIP, size=90 + 20 * i, way=[1, 0], go=220, **{"for": 0.6}) for i in range(4)], at(0.51, send("gust", "bell", LIP, 0.06, of="cold", hard=1.6)), *thud(0.57, 200, 5, 9), cue("chips", 0.57, "foe", (0, -120), n=10)], impact=0.57, fx="quake", stand=True, big=True, **NO)
    # past the bell, for once
    s.move("Hammer Jerk", "jerk", 1.7, [K(0.10, "snap", b=N(-4, 0, (372, 134), -146), s=W(8)), K(0.18, "lin", b=N(-4, 0, (372, 134), -146), s=W(8)), K(0.26, "snap", b=N(-9, 2, (384, 200), 170), s=W(18)), K(0.40, "lin", b=N(-10, 2, (386, 202), 170), s=W(18)), K(0.48, "snap", b=N(18, -4, (200, 318), -8), s=W(-4)), K(0.52, "snap", b=N(25, -4, (188, 346), 10), s=W(-6)), K(0.70, "lin", b=N(24, -4, (190, 344), 9), s=W(-6)), K(0.79, "snap", b=N(-4, 2, (384, 236), 150), s=W(4)), K(0.95, "io", b=REST, s=O)],
        [*tick(0.10), *tick(0.26), cue("gust", 0.47, "foe", (70, -130), size=240, n=8, hard=1.2), at(0.47, send("gust", "hammer", HEAD, 0.04, of="dust", hard=1.0)), *thud(0.51, 190, 6, 7), cue("sparks", 0.51, "foe", (0, -130), n=12)], impact=0.51, fx="crush", stand=True, **NO)
    s.move("Hold the Hammer", "hold", 1.9, [K(0.10, "snap", b=N(2, 0, (344, 200), -120), s=W(-4)), K(0.18, "lin", b=N(2, 0, (344, 200), -120), s=W(-4)), K(0.28, "snap", b=N(3, 3, (312, 290), -96, f=(252, 330)), s=W(-10)), K(0.36, "lin", b=N(3, 3, (312, 290), -96, f=(252, 330)), s=W(-10)), K(0.44, "snap", b=N(7, 8, (256, 336), -90, f=(244, 390)), s=W(-18)), K(0.79, "lin", b=N(7, 8, (256, 336), -90, f=(244, 390)), s=W(-18)), K(0.96, "io", b=REST, s=O)],
        [*tick(0.10), *tick(0.28), *tick(0.44), cue("stamp", 0.44, "floor", (60, 0), size=170, n=5), cue("sparks", 0.44, "hammer", HEAD, n=8), cue("shake", 0.44, size=4)], impact=0.45, fx="ward", top=0.14)
    return s.d


def _pour(s, parts, piv, t0, t1, far, lead=0.035, arc=40, frames=13, out=0.45, ang=0):
    """A heap that goes over as a stream: each by the same way, one behind the other, out and home again."""
    order = sorted(parts, key=lambda b: piv[b][0]); keys = []
    for i in range(frames):
        u = i / (frames - 1); S, R_ = {}, {}
        for n, b in enumerate(order):
            v = min(max((u - lead * n) / (1 - lead * (len(order) - 1)), 0.0), 1.0)
            go = math.sin(min(v / out, 1.0) * math.pi / 2) if v < out else math.cos((v - out) / (1 - out) * math.pi / 2)
            S[b] = [round(go * far, 1), round(-arc * abs(math.sin(v * math.pi * 3)) * (1 if go > 0.02 else 0), 1)]
            R_[b] = round(ang * math.sin(v * math.pi * 6), 1)
        keys.append(K(round(t0 + (t1 - t0) * u, 3), "lin", b=R_, s=S))
    return keys


def _piv(key):
    import json, os
    return {b: v["pivot"] for b, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/rigs_li", key + ".json")))["bones"].items()}


def gallery_rats():
    """It is as many as it needs to be. Rules: a heap has no front; the ones underneath move first and the ones on top are carried; no two are ever in step. Fault to expect: a picture of a heap sliding."""
    s = Foe("gallery_rats", runs=False)
    V = _piv("gallery_rats"); ALL = [b for b in V if b.startswith("rat_")]; LOW = ["rat_2", "rat_13", "rat_5", "rat_14", "rat_4", "rat_7", "rat_1", "rat_3"]; HIGH = [b for b in ALL if b not in LOW]
    st = lambda t, k, parts=ALL: {b: round(k * math.sin(t * 50 + 2.1 * ALL.index(b)), 1) for b in parts}
    hv = lambda t, k, x=0, y=0: {b: [round(x + k * math.sin(t * 46 + 1.7 * ALL.index(b)), 1), round(y * (1.0 if b in HIGH else 0.25) - abs(k * math.cos(t * 50 + 2.3 * ALL.index(b))), 1)] for b in ALL}
    REST, O = {b: 0 for b in ALL}, {b: [0, 0] for b in ALL}
    boil = lambda a, z, n, k0, k1, x=0, y=0: [K(round(a + (z - a) * i / n, 3), "lin", b=st(a + 0.03 * i, k0 + (k1 - k0) * i / n), s=hv(a + 0.03 * i, (k0 + (k1 - k0) * i / n) * 0.5, x * i / n, y * i / n)) for i in range(n + 1)]
    fur = lambda t, n=8, on="heap", a=(150, 400): bits(t, on, a, "2c211b", n, 0.7, (0.4, -0.8))
    s.move("Pour Over", "pour_", 2.2, boil(0.05, 0.36, 7, 2, 12, -10, -34) + _pour(s, ALL, V, 0.40, 0.90, 300, 0.030, 26, 15, 0.42, 9) + [K(0.97, "io", b=REST, s=O)],
        [cue("dust", 0.30, "floor", size=170), fur(0.42), at(0.44, send("along", "floor", (130, 0), 0.10, of="dust", hard=0.8)), cue("embers", 0.44, "rat_2", tuple(V["rat_2"]), till=0.66, every=0.04, n=2, hard=0.4), *[q for i in range(5) for q in (blood(round(0.55 + 0.03 * i, 3), -30 - 24 * i, 70, ((-0.8 if i % 2 else 0.8), -0.4)), cue("shake", round(0.55 + 0.03 * i, 3), size=3))], fur(0.58, 10, "foe", (0, -60)), cue("dust", 0.56, "foe", size=170)], impact=0.55, hits=[0.55, 0.61, 0.67], fx="melee", stand=True, over=[0.44, 0.84], **NO)
    TOP = "rat_10" if "rat_10" in ALL else ALL[0]
    fly = lambda u: {TOP: [round(310 * u, 1), round(-170 * math.sin(u * math.pi) - 10, 1)]}
    s.move("Swollen Rat Bursts", "burst_", 2.1, boil(0.05, 0.30, 6, 2, 9, 6, -26) + [K(0.38, "io", b=st(0.38, 6), s=dict(hv(0.38, 3, 16, 24), **{TOP: [-10, 12]}))] + [K(round(0.42 + 0.032 * i, 3), "lin", b=dict(st(0.42 + 0.03 * i, 5), **{TOP: 60.0 * i}), s=dict(hv(0.42 + 0.03 * i, 3, -6, 4), **fly(i / 5.0))) for i in range(6)] + [K(0.70, "io", b=st(0.7, 8), s=hv(0.7, 6, -14, 10)), K(0.90, "io", b=dict(st(0.9, 2), **{TOP: 0}), s=dict(hv(0.9, 1), **{TOP: [0, 0]})), K(0.97, "io", b=REST, s=O)],
        [cue("embers", 0.24, TOP, tuple(V[TOP]), till=0.56, every=0.03, n=2, hard=0.6), cue("light", 0.34, TOP, tuple(V[TOP]), size=260, e="fire", hard=1.8, **{"for": 0.6}), cue("burst", 0.585, "foe", (0, -80), size=190), blood(0.585, -80, 200, (0.3, -1)), fur(0.585, 14, "foe", (0, -80)), cue("light", 0.585, "foe", (0, -80), size=620, e="fire", hard=2.8, **{"for": 0.4}), cue("shake", 0.585, size=9), cue("smoke", 0.60, "foe", (0, -90), size=170)], impact=0.585, fx="burst", stand=True, big=True, over=[0.40, 0.62], hide=[[0.58, 0.90, ["@" + TOP]]], **NO)
    return s.d


def hush_child():
    """Somebody set it down for a moment. Rules: it is strapped in: the whole board moves or nothing does; one fist is free; the charms give it away. Fault to expect: a monster. It is a baby."""
    s = Foe("hush_child", runs=False, dyn={"charms": {"g": 0.6, "max": 18.0}})
    P = lambda b=0, h=0, f=0, o=0, st=0: dict(board=b, head=h, fist=f, hoop=0, strap=st)      # the hoop is bent into the board
    REST, O = P(), {"board": [0, 0]}
    MOUTH = (172, 358)
    wail = [K(round(0.36 + 0.03 * i, 3), "lin", b=P(-11 + (2 if i % 2 else -2), -9 + (4 if i % 2 else -4), (26 if i % 2 else -18), 0, 4), s={"board": [-4, -3 if i % 2 else 0]}) for i in range(11)]
    s.move("The Long Cry", "cry", 2.5, [K(0.14, "io", b=P(5, 7, -10)), K(0.26, "io", b=P(-4, -3, 20), s={"board": [0, 0]})] + wail + [K(0.78, "io", b=P(-5, -3, 6)), K(0.97, "io", b=REST, s=O)],
        [cue("drawn", 0.16, "head", MOUTH, size=60, n=6, hard=0.5), *[cue("breath", round(0.36 + 0.03 * i, 3), "head", MOUTH, size=44 + 9 * i, way=[1, -0.2], go=190, **{"for": 0.7}) for i in range(10)], at(0.42, send("gust", "head", MOUTH, 0.28, of="cold", hard=1.4)), cue("shake", 0.38, size=3, **{"for": 0.8})], impact=0.60, fx="hex_all", top=0.14)
    # the mouth is open and there is nothing in it
    s.move("Silent Wail", "wail", 2.4, [K(0.18, "io", b=P(-6, -5, 14)), K(0.40, "io", b=P(17, 10, -34, 6, -6), s={"board": [16, 0]}), K(0.60, "lin", b=P(20, 12, -38, 8, -8), s={"board": [20, 0]}), K(0.79, "lin", b=P(20, 12, -38, 8, -8), s={"board": [20, 0]}), K(0.97, "io", b=REST, s=O)],
        [cue("drawn", 0.34, "head", MOUTH, size=150, n=12, hard=0.9), cue("light", 0.50, "head", MOUTH, size=380, e="void", hard=2.0, **{"for": 0.9}), at(0.50, send("gust", "head", MOUTH, 0.14, of="void", hard=1.1, last=True)), cue("breath", 0.60, "foe", (0, -120), size=120, col="4a3f66")], impact=0.60, fx="hex", top=0.18)
    s.move("Cradleboard", "cradle", 2.0, [K(0.16, "io", b=P(4, 5, -12)), K(0.34, "io", b=P(-15, 12, 30, 26, 8), s={"board": [-8, 0]}), K(0.42, "in", b=P(-20, 16, 40, 44, 12), s={"board": [-12, 0]}), K(0.79, "lin", b=P(-19, 16, 40, 44, 12), s={"board": [-12, 0]}), K(0.97, "io", b=REST, s=O)],
        [cue("stamp", 0.42, "floor", (-20, 0), size=120, n=4), cue("chips", 0.42, "hoop", (200, 290), n=7, hard=0.4), cue("sparks", 0.42, "charms", (190, 290), n=4, hard=0.3), cue("cold", 0.44, "floor", (20, -20), size=130), cue("shake", 0.42, size=3)], impact=0.43, fx="ward", top=0.14)
    for c in s.d.values():      # it tips over the corner that stands on the floor
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            a = k.get("b", {}).get("board", 0)
            if a or "board" in k.get("s", {}): k.setdefault("s", {})["board"] = [k.get("s", {}).get("board", [0, 0])[0], round(-58 * math.sin(math.radians(abs(a))), 1)]
    return s.d


def hypocaust_roaches():
    """They live under the floor and the floor is warm. Rules: the grate is shoved, not opened; they run in lines and never on top of each other for long; each stops when you look. Fault to expect: a red heap."""
    s = Foe("hypocaust_roaches", runs=False, burrows=["spill_1", "spill_2", "runner_1", "runner_2", "runner_3"])
    V = _piv("hypocaust_roaches"); RUN = ["spill_1", "spill_2", "runner_1", "runner_3", "runner_2"]
    P = lambda g=0, c=0, **k: dict(dict(grate=g, crest=c, spill_1=0, spill_2=0, runner_1=0, runner_2=0, runner_3=0), **k)
    REST, O = P(), dict({b: [0, 0] for b in RUN}, grate=[0, 0], crest=[0, 0])
    SLOT = (190, 390)
    bug = lambda t, n=10, on="heap", a=(120, 440), k=0.9, way=(0.8, -0.5): bits(t, on, a, "6a1f14", n, k, way)
    knock = [k for i, t in enumerate((0.14, 0.22, 0.30)) for k in (K(t, "snap", b=P(-7 - 3 * i, 5), s={"grate": [-3, -4 - 3 * i], "crest": [0, -5]}), K(t + 0.04, "io", b=P(2, -1), s={"grate": [0, 0], "crest": [0, 0]}))]
    F = lambda u, x: {"spill_1": [round(x * u * 0.55), 0], "spill_2": [round(x * u), 0], "runner_1": [round(x * u * 1.05), 0], "runner_3": [round(x * u * 0.9), 0]}
    legs_ = lambda i: {b: (7 if (i + n) % 2 else -7) for n, b in enumerate(RUN)}
    s.move("Up the Legs", "legs", 2.1, knock + [K(0.40, "snap", b=P(-26, 10), s={"grate": [-14, -22], "crest": [10, -8]})] + [K(round(0.42 + 0.03 * i, 3), "lin", b=dict(P(-24, 8), **legs_(i)), s=dict(F(min(i / 5.0, 1), 300), grate=[-12, -18], crest=[8, -6])) for i in range(10)] + [K(round(0.74 + 0.03 * i, 3), "lin", b=dict(P(-8, 2), **legs_(i)), s=dict(F(1 - i / 6.0, 300), grate=[-4, -4], crest=[2, 0])) for i in range(7)] + [K(0.97, "io", b=REST, s=O)],
        [q for t in (0.14, 0.22, 0.30) for q in (cue("sparks", t, "grate", SLOT, n=4, hard=0.4), cue("shake", t, size=1.5))] + [bug(0.40, 14), cue("dust", 0.40, "floor", (60, 0), size=130), at(0.42, send("hurl", "heap", (100, 440), 0.14, col="6a1f14", n=9, high=6.0, big=0.5, last=True)), bug(0.56, 12, "foe", (0, -10), 0.8, (0.2, -1)), bug(0.61, 12, "foe", (0, -60), 0.8, (-0.3, -1)), bug(0.66, 12, "foe", (0, -110), 0.7, (0.3, -1)), cue("embers", 0.57, "foe", (0, -60), till=0.70, every=0.03, n=3, hard=0.6), cue("light", 0.58, "foe", (0, -60), size=380, e="fire", hard=1.8, **{"for": 0.5}), cue("shake", 0.57, size=4)], impact=0.57, hits=[0.57, 0.63], fx="melee", stand=True, over=[0.44, 0.84], **NO)
    G = lambda u: {"spill_1": [round(70 * u), 0], "spill_2": [round(190 * u), 0], "runner_1": [round(260 * u), 0], "runner_2": [round(-150 * u), 0], "runner_3": [round(-60 * u), 0]}
    s.move("Scatter", "scatter", 1.9, [K(0.16, "io", b=P(6, -4), s={"grate": [2, 0], "crest": [0, 5]}), K(0.28, "lin", b=P(7, -4), s={"grate": [2, 0], "crest": [0, 6]}), K(0.36, "snap", b=P(34, 14), s={"grate": [22, 6], "crest": [-6, -14]})] + [K(round(0.38 + 0.035 * i, 3), "lin", b=dict(P(33, 8), **legs_(i)), s=dict(G(min(i / 5.0, 1)), grate=[22, 6], crest=[-4, -6])) for i in range(11)] + [K(0.97, "io", b=REST, s=O)],
        [cue("stamp", 0.36, "floor", (30, 0), size=170, n=5), cue("sparks", 0.36, "grate", SLOT, n=10), cue("shake", 0.36, size=5), bug(0.36, 20, k=1.5, way=(0.5, -1)), at(0.40, send("hurl", "heap", (100, 430), 0.12, col="6a1f14", n=7, high=60.0, big=0.5, last=True)), bug(0.53, 14, "foe", (0, -60), 1.1, (0.1, -1)), blood(0.535, -70, 90, (0.6, -0.5)), cue("steam", 0.38, "heap", (190, 420), till=0.54, every=0.04, size=70, way=[0, -1], go=60)], impact=0.53, fx="melee", stand=True, **NO)
    return s.d


def lamprey():
    """It is wearing somebody. Rules: seven mouths and no head; each looks somewhere else until one finds you; what it wears hangs still. Fault to expect: seven arms waving together."""
    s = Foe("lamprey", runs=False)
    L = [1, 2, 8, 3, 4, 5, 6]
    P = lambda *a: {f"lamprey_{n}": v for n, v in zip(L, a)}
    REST = P(*[0] * 7)
    M1, M3 = (112, 168), (58, 245)
    slime = lambda t, on="lamprey_3", a=M3, n=3: cue("drip", t, on, a, n=n, size=30, wet="venom")
    s.move("Latch", "latch", 2.0, [K(0.14, "io", b=P(6, -5, 4, 8, -6, 4, 3)), K(0.26, "io", b=P(-18, -12, -10, -14, -12, 6, -4)), K(0.40, "lin", b=P(-22, -16, -14, -18, -15, 8, -5)), K(0.47, "in", b=P(26, 16, 30, 14, 20, -6, 6)), K(0.51, "snap", b=P(34, 24, 42, 20, 26, -8, 8))] + [K(round(0.55 + 0.04 * i, 3), "lin", b=P(33 + (3 if i % 2 else -3), 23 + (-3 if i % 2 else 3), 41, 19 + (4 if i % 2 else -4), 26, -8, 8)) for i in range(5)] + [K(0.80, "io", b=P(-8, -6, 4, -6, -4, 2, 0)), K(0.97, "io", b=REST)],
        [slime(0.30), slime(0.36, "lamprey_1", M1), at(0.45, send("tether", "lamprey_3", M3, 0.06, of="gut", hold=0.22, home=0.10, hard=1.1, last=True)), at(0.46, send("tether", "lamprey_1", M1, 0.06, of="gut", hold=0.20, home=0.10, high=60.0, hard=1.0, last=True)), blood(0.515, -120, 130, (0.7, -0.4)), blood(0.525, -70, 100, (0.8, 0.1)), *[q for t in (0.59, 0.67) for q in (blood(t, -95, 70, (0.9, -0.1)), cue("shake", t, size=2))], cue("shake", 0.515, size=5)], impact=0.515, fx="pierce", stand=True, **NO)
    s.move("Feeding Knot", "knot", 2.2, [K(0.16, "io", b=P(-6, 5, -4, -5, 4, -3, 2)), K(0.34, "io", b=P(-30, 20, 30, 24, -24, 10, 0)), K(0.44, "lin", b=P(-34, 24, 36, 28, -28, 12, 0)), K(0.52, "snap", b=P(76, -42, -64, 62, -40, -10, 4))] + [K(round(0.55 + 0.03 * i, 3), "lin", b=P(76 + 7 * math.sin(i * 2.0), -42 + 8 * math.sin(i * 2.3 + 1), -64 + 8 * math.sin(i * 1.8 + 2), 62 + 8 * math.sin(i * 2.6 + 3), -40 + 7 * math.sin(i * 2.1 + 4), -10, 4)) for i in range(7)] + [K(0.97, "io", b=REST)],
        [slime(0.34), slime(0.40, "lamprey_1", M1, 5), at(0.50, send("gust", "lamprey_1", M1, 0.05, of="fume", hard=1.1)), *[q for i, t in enumerate((0.55, 0.60, 0.65, 0.70)) for q in (blood(t, -50 - 28 * i, 110, ((-0.8 if i % 2 else 0.8), -0.4)), cue("shake", t, size=4))], cue("splash", 0.56, "foe", (0, -80), size=150, wet="venom")], impact=0.55, hits=[0.55, 0.60, 0.65, 0.70], fx="melee", stand=True, big=True, **NO)
    return s.d


def ossuary_grub():
    """It eats what was put here to be remembered. Rules: fat, so nothing in it is quick but the last of it; the bones move before it does; the mandibles never stop. Fault to expect: a worm like the other one."""
    SEG = [f"seg_{i}" for i in range(1, 7)] + ["head"]
    s = Foe("ossuary_grub", floor_lift=False, burrows=SEG + ["jaw_f", "jaw_n"], burrow_at=-26.0)
    W = lambda *a, j=0: dict(dict(zip(SEG, a)), jaw_f=-j, jaw_n=j)
    REST, O = W(*[0] * 7), {"seg_1": [0, 0]}
    at_b = lambda x, y: {"seg_1": [x, y]}
    bone = lambda t, n=10, x=-20, k=1.0, on="floor", y=-20: cue("shards", t, on, (x, y), n=n, col="d3c8ab", hard=k, way=(0, -1), spread=1.4)
    chew = lambda a, n, base, x, y: [K(round(a + 0.035 * i, 3), "lin", b=W(*base, j=(14 if i % 2 else -4)), s=at_b(x, y)) for i in range(n)]
    s.move("Burrow Under", "burrow", 2.3, [K(0.16, "io", b=W(-3, -4, -5, -6, -6, -6, 4, j=12)), K(0.30, "io", b=W(-4, -6, -8, -9, -8, -4, 10, j=-4), s=at_b(-4, 6)), K(0.42, "in", b=W(8, 12, 14, 14, 12, 10, 14, j=14), s=at_b(20, 60)), K(0.50, "io", b=W(8, 13, 15, 15, 12, 10, 12), s=at_b(24, 200)), K(0.74, "lin", b=W(8, 13, 15, 15, 12, 10, 12), s=at_b(24, 214)), K(0.97, "io", b=REST, s=O)],
        [bone(0.20, 5, k=0.5), bone(0.42, 14, 60), cue("stamp", 0.42, "floor", (60, 0), size=200, n=7), cue("dust", 0.44, "floor", (40, 0), till=0.54, every=0.05, size=140), cue("shake", 0.42, size=4), at(0.47, send("along", "floor", (80, 0), 0.18, of="dust", hard=1.0)), cue("shake", 0.50, size=2.5, **{"for": 0.5}), bone(0.65, 18, 0, 1.6, "foe", -10), cue("stamp", 0.65, "foe", (0, 0), size=260, n=9), cue("dust", 0.66, "foe", size=200), blood(0.655, -80, 140, (0.1, -1)), cue("shake", 0.65, size=8)], impact=0.65, fx="crush", stand=True, big=True, **NO)
    s.move("Sink into the Bones", "sink", 2.1, chew(0.06, 5, (-2, -2, -3, -3, -3, -2, 2), 0, 0) + [K(0.34, "io", b=W(2, 3, 2, 1, 0, 0, 4), s=at_b(-4, 90)), K(0.48, "in", b=W(3, 4, 3, 2, 2, 4, 10), s=at_b(-10, 176)), K(0.56, "out", b=W(3, 4, 3, 2, 2, 4, 10), s=at_b(-10, 170)), K(0.79, "lin", b=W(3, 4, 3, 2, 2, 4, 10, j=6), s=at_b(-10, 172)), K(0.97, "io", b=REST, s=O)],
        [bone(0.30, 7, 20, 0.6), bone(0.48, 16, 0, 1.0), bone(0.52, 8, -90, 0.7), cue("stamp", 0.48, "floor", (0, 0), size=230, n=7), cue("dust", 0.49, "floor", (0, 0), size=190), cue("shake", 0.48, size=5)], impact=0.49, fx="ward", top=0.14)
    return s.d


def root_horror():
    """It was the oldest tree in the wood and something looked into it. Rules: the ring of the mouth turns to whatever breathes; the branches grow towards you, they do not reach; the basket hangs still. Fault to expect: a
    windy tree."""
    s = Foe("root_horror", runs=False, burrows=["arm_2", "arm_3", "trunk_1", "trunk_2"])
    P = lambda t1=0, t2=0, h=0, l=0, a=(0, 0, 0, 0): dict(trunk_1=0, trunk_2=round(t2 + t1 * 0.35, 1), head=h - l * 0.15, lips=0,      # the teeth are set in the ring: they turn with it
                                                          arm_1=min(a[0], 12) - 8, arm_2=a[1], arm_3=a[2], arm_4=a[3])
    REST = P()
    MAW = (130, 205)
    bark = lambda t, n=9, on="trunk_1", a=(280, 520), way=(0, 1), k=0.6: bits(t, on, a, "3a2b22", n, k, way)
    s.move("Root Grasp", "grasp", 2.2, [K(0.18, "io", b=P(-3, -5, -6, 8, (-10, -8, 8, -6))), K(0.36, "io", b=P(-5, -8, -8, 14, (-26, -18, 20, -14))), K(0.40, "lin", b=P(-5, -8, -8, 16, (-28, -20, 22, -14))), K(0.57, "io", b=P(2, 3, -12, 10, (-16, -26, -60, 26))), K(0.70, "lin", b=P(3, 4, -13, 12, (-18, -28, -66, 28))), K(0.78, "snap", b=P(-2, -4, 2, 6, (4, 10, -4, 2))), K(0.84, "lin", b=P(-2, -4, 2, 6, (4, 10, -4, 2))), K(0.97, "io", b=REST)],
        [bark(0.36), bark(0.52, 12), cue("stamp", 0.52, "floor", (200, 0), size=240, n=8, col="3a2b22"), at(0.52, send("along", "floor", (200, 0), 0.10, of="dust", hard=1.0)), at(0.56, send("tether", "floor", (220, -6), 0.06, of="root", hold=0.14, home=0.14, high=10.0, hard=1.6, last=True)), bits(0.63, "foe", (0, -10), "3a2b22", 16, 1.2), blood(0.635, -50, 110, (0.4, -0.9)), cue("dust", 0.74, "foe", size=190), cue("shake", 0.63, size=6), cue("shake", 0.74, size=5)], impact=0.63, fx="crush", stand=True, **NO)
    s.move("Ring Mouth", "mouth", 1.9, [K(0.16, "io", b=P(2, 3, 5, -10, (4, 3, -3, 4))), K(0.34, "io", b=P(-6, -10, -10, 30, (-14, -10, 10, -12))), K(0.40, "lin", b=P(-6, -11, -11, 36, (-15, -11, 11, -13))), K(0.51, "in", b=P(10, 16, 4, -30, (10, -36, -12, 16))), K(0.55, "snap", b=P(12, 18, 8, -60, (12, -42, -14, 18))), K(0.72, "lin", b=P(11, 17, 7, -66, (12, -41, -13, 17))), K(0.95, "io", b=REST)],
        [cue("drawn", 0.30, "head", MAW, size=150, n=10, hard=0.7), bark(0.50, 10), cue("gust", 0.50, "foe", (60, -120), size=280, n=9, hard=1.3), at(0.49, send("gust", "head", MAW, 0.05, of="void", hard=0.9)), blood(0.545, -120, 200, (0.7, -0.5)), blood(0.56, -80, 130, (0.8, 0.3)), *thud(0.545, 180, 5, 8)], impact=0.54, fx="pierce", stand=True, big=True, **NO)
    s.move("Thorn Ring", "thorn", 2.0, [K(0.16, "io", b=P(1, 2, 2, 6, (8, 8, -8, 8))), K(0.34, "io", b=P(-3, -4, 4, 20, (34, 26, -30, 34))), K(0.43, "lin", b=P(-3, -4, 4, 24, (37, 28, -33, 37))), K(0.51, "snap", b=P(4, 4, -8, -16, (-38, -34, 32, -46))), K(0.72, "lin", b=P(4, 4, -8, -18, (-35, -31, 30, -43))), K(0.96, "io", b=REST)],
        [bark(0.40, 8), cue("gust", 0.50, "trunk_2", (240, 360), size=320, n=12, hard=1.5), at(0.50, send("hurl", "trunk_2", (150, 360), 0.07, col="2f231d", n=9, high=14.0, big=0.7, long=3.4)), blood(0.575, -130, 100, (-0.5, -0.5)), blood(0.585, -70, 100, (-0.5, -0.2)), bits(0.575, "foe", (0, -100), "2f231d", 10, 0.9), cue("shake", 0.575, size=6)], impact=0.575, fx="pierce", stand=True, **NO)
    return s.d


def shock_eel():
    """The light goes up it before it does anything. Watch the light. Rules: it stands in water and the water knows; still, still, and then it has happened; the tail is the other pole. Fault to expect: another eel."""
    SEG = [f"seg_{i}" for i in range(1, 9)] + ["head"]
    s = Foe("shock_eel", floor_lift=False, burrows=SEG + ["jaw", "fin", "tail_1", "tail_2", "tail_3"])
    W = lambda *a, j=0, t=0, f=0: dict({q: round(v * (0.38 if v > 0 and q != "head" else 1.0), 1) for q, v in zip(SEG, a)}, jaw=j, tail_1=t, tail_2=t * 0.8, tail_3=t * 0.7, fin=f)
    REST, O = W(*[0] * 9), {"seg_1": [0, 0]}
    at_b = lambda x, y: {"seg_1": [x, y]}
    MAW, TAIL = (130, 190), (40, 560)
    SPOTS = [("seg_2", (340, 560)), ("seg_3", (300, 480)), ("seg_4", (272, 420)), ("seg_5", (290, 350)), ("seg_6", (325, 290)), ("seg_7", (340, 220)), ("seg_8", (300, 160))]
    climb = lambda t0, dt, z=260: [q for i, (b, p) in enumerate(SPOTS) for q in (cue("light", round(t0 + dt * i, 3), b, p, size=z, e="lightning", hard=1.9, **{"for": 0.22}), cue("arc", round(t0 + dt * i, 3), b, p, to=list(SPOTS[min(i + 1, 6)][1]), to_on=SPOTS[min(i + 1, 6)][0], w=1.1, **{"for": 0.12}))]
    wet = lambda t, z=220: [cue("crown", t, "floor", (-100, 4), size=z), cue("splash", t, "floor", (-90, -10), size=z, way=[0, -1])]
    s.move("Organs Glow", "glow", 2.3, [K(0.18, "io", b=W(2, 3, 3, 3, 2, 2, 2, 3, 6, j=-8, t=-6), s=at_b(0, 20)), K(0.44, "io", b=W(-4, -6, -7, -6, -5, -5, -5, -6, 8, j=-10, t=16, f=-16), s=at_b(-4, -10)), K(0.56, "io", b=W(-5, -7, -8, -7, -6, -6, -6, -8, 10, j=-10, t=20, f=-20), s=at_b(-4, -14)), K(0.79, "lin", b=W(-5, -7, -8, -7, -6, -6, -6, -8, 10, j=-10, t=20, f=-20), s=at_b(-4, -14)), K(0.97, "io", b=REST, s=O)],
        climb(0.22, 0.045) + climb(0.56, 0.02, 340) + [cue("arc", 0.56, "head", MAW, till=0.76, every=0.05, to=list(TAIL), to_on="tail_3", w=1.6), cue("crown", 0.44, "floor", (-100, 4), size=170), cue("shake", 0.56, size=2.5, **{"for": 0.5})], impact=0.56, fx="ward", top=0.16)
    s.move("Discharge", "discharge", 2.1, [K(0.16, "io", b=W(-2, -3, -4, -4, -3, -3, -3, -3, 4, j=-8, t=10)), K(0.36, "io", b=W(-4, -6, -8, -8, -7, -6, -6, -4, 4, j=-10, t=22, f=-14), s=at_b(-6, 20)), K(0.46, "lin", b=W(-4, -6, -8, -8, -7, -6, -6, -4, 4, j=-10, t=24, f=-16), s=at_b(-6, 22)), K(0.51, "snap", b=W(5, 7, 8, 8, 6, 4, 0, -6, -14, j=26, t=-20, f=12), s=at_b(16, -4)), K(0.74, "lin", b=W(5, 7, 8, 8, 6, 4, 0, -6, -13, j=24, t=-18, f=10), s=at_b(16, -4)), K(0.97, "io", b=REST, s=O)],
        climb(0.20, 0.036) + [cue("light", 0.505, "head", MAW, size=1000, e="lightning", hard=3.6, **{"for": 0.4}), at(0.505, send("lightning", "head", MAW, 0.05, hard=1.9, last=True)), at(0.54, send("lightning", "head", MAW, 0.05, hard=1.3, last=True)), cue("arc", 0.52, "foe", (-60, -200), till=0.66, every=0.03, to=[60, -40], to_on="foe", w=1.8), cue("light", 0.55, "foe", (0, -100), size=760, e="lightning", hard=3.0, **{"for": 0.4}), cue("shake", 0.55, size=9), *wet(0.51)], impact=0.55, fx="burst", stand=True, big=True, **NO)
    s.move("Bite", "bite_", 1.8, [K(0.16, "io", b=W(-2, -2, -3, -3, -3, -3, -2, 0, 4, j=8), s=at_b(0, 16)), K(0.34, "io", b=W(-5, -7, -8, -8, -6, -4, 0, 6, 10, j=-8, t=-10), s=at_b(-10, 46)), K(0.43, "lin", b=W(-5, -7, -9, -9, -7, -4, 0, 6, 10, j=-8, t=-12), s=at_b(-12, 50)), K(0.50, "in", b=W(9, 10, 10, 9, 8, 5, 1, -4, -6, j=24, t=16), s=at_b(44, -8)), K(0.535, "snap", b=W(11, 11, 11, 10, 8, 5, 1, -4, -2, j=-14, t=20), s=at_b(54, -4)), K(0.71, "lin", b=W(10, 11, 11, 10, 8, 5, 1, -4, -2, j=-13, t=16), s=at_b(48, -2)), K(0.95, "io", b=REST, s=O)],
        [*wet(0.36, 170), *wet(0.49, 230), cue("gust", 0.49, "foe", (60, -110), size=240, n=8, hard=1.2), at(0.49, send("gust", "head", MAW, 0.04, of="cold", hard=0.8)), blood(0.53, -115, 190, (0.7, -0.4)), cue("arc", 0.535, "foe", (-40, -150), to=[40, -70], to_on="foe", w=1.4, **{"for": 0.2}), cue("shake", 0.53, size=8)], impact=0.525, fx="pierce", stand=True, **NO)
    return s.d


def spire_termites():
    """There was a knight here. The sword is his. Rules: the spire does not move: what lives in it does; the soldiers come out of the wall, the builders go round; it is never finished. Fault to expect: a shaking hill."""
    s = Foe("spire_termites", runs=False, burrows=["swarm", "column"])
    V = _piv("spire_termites"); SOL = ["soldier_1", "soldier_2", "soldier_3"]
    P = lambda a=0, b=0, c=0, sw=0, al=0, col=0, h=0: dict(soldier_1=a, soldier_2=b, soldier_3=c, swarm=sw, alate=al, column=col, hilt=h)
    REST, O = P(), {b: [0, 0] for b in SOL + ["swarm", "alate", "column"]}
    X = lambda x1=0, y1=0, x2=0, y2=0, x3=0, y3=0, sw=(0, 0), al=(0, 0), col=(0, 0): {"soldier_1": [x1, y1], "soldier_2": [x2, y2], "soldier_3": [x3, y3], "swarm": list(sw), "alate": list(al), "column": list(col)}
    SPOUT = (160, 330)
    ant = lambda t, n=8, on="cone", a=(150, 400), k=0.6, way=(0.5, -0.8): bits(t, on, a, "b08a4a", n, k, way)
    jig = lambda i, k: (k if i % 2 else -k)
    s.move("Venom Spray", "spray", 2.0, [K(round(0.08 + 0.05 * i, 3), "lin", b=P(jig(i, 8), jig(i + 1, 8), jig(i, 10), jig(i, 4), jig(i, 10)), s=X(0, -2 * i, 0, -2 * i, 0, -3 * i, (0, -i), (0, -3 * i))) for i in range(6)] + [K(0.42, "snap", b=P(-34, -30, -38, 9, -30, 0, -6), s=X(4, -6, 4, -6, 6, -10, (0, -16), (60, -120))), K(0.72, "lin", b=P(-32, -28, -36, 8, -26, 0, -6), s=X(4, -6, 4, -6, 6, -10, (0, -16), (64, -128))), K(0.96, "io", b=REST, s=O)],
        [ant(0.20), ant(0.42, 12), *[cue("fume", round(0.42 + 0.02 * i, 3), SOL[i % 3], tuple(V[SOL[i % 3]]), size=50 + 6 * i, way=[1, -0.25], go=180) for i in range(9)], cue("splash", 0.43, "soldier_3", SPOUT, size=150, way=[1, -0.3], wet="venom"), at(0.43, send("venom", "soldier_3", SPOUT, 0.14, hard=0.9, last=True)), cue("splash", 0.575, "foe", (0, -90), size=190, wet="venom"), cue("fume", 0.58, "foe", (0, -80), till=0.70, every=0.04, size=130), cue("shake", 0.575, size=4)], impact=0.575, fx="burst", stand=True, **NO)
    # round your boots first
    s.move("Build Round the Still", "build", 2.4, [K(0.16, "io", b=P(6, 6, 6, -10, 0, 6), s=X(sw=(-10, 4), col=(-10, 0)))] + [K(round(0.24 + 0.05 * i, 3), "lin", b=P(jig(i, 6), jig(i + 1, 6), jig(i, 6), jig(i, 9), jig(i, 14), jig(i, 5)), s=X(0, 0, 0, 0, 0, 0, (-10 + 18 * i, 4 + 5 * min(i, 9)), (30 * math.sin(i), -40 - 9 * i), (-10 + 34 * i, 0))) for i in range(11)] + [K(0.97, "io", b=REST, s=O)],
        [ant(0.24, 10), at(0.36, send("along", "floor", (100, 0), 0.22, of="dust", hard=0.6, last=True)), *[q for i in range(6) for q in (bits(round(0.58 + 0.03 * i, 3), "foe", (-24 + 10 * i, -8 - 12 * i), "8a7048", 7, 0.4, (0, -0.4)), cue("dust", round(0.58 + 0.03 * i, 3), "foe", (-20 + 8 * i, -10 * i), size=70, col="8a7048"))], cue("shake", 0.72, size=2)], impact=0.66, fx="hex", stand=True, top=0.14)
    s.move("Soldier Bite", "bite_", 1.9, [K(0.14, "io", b=P(10, 8, 10), s=X(-8, 4, -6, 4, -6, 4)), K(0.30, "io", b=P(-14, -10, -12, 4), s=X(20, -12, -10, 6, 10, -20)), K(0.38, "lin", b=P(-16, -12, -14, 4), s=X(24, -14, -12, 6, 12, -22)), K(0.42, "in", b=P(26, 30, 30, 0), s=X(50, 36, 30, 70, 50, 108)), K(0.50, "lin", b=P(6, 4, 8, 0), s=X(244, 40, 190, 76, 226, 116)), K(0.53, "snap", b=P(-14, -16, -10, 0), s=X(262, 24, 216, 60, 246, 96)), K(0.60, "snap", b=P(16, 14, 18, 0), s=X(264, 38, 218, 74, 248, 112)), K(0.67, "snap", b=P(-12, -12, -10, 0), s=X(262, 28, 216, 64, 246, 100)), K(0.84, "io", b=P(0, 0, 0), s=X(60, 40, 50, 72, 60, 110)), K(0.97, "io", b=REST, s=O)],
        [ant(0.38, 12), cue("dust", 0.40, "floor", (60, 0), size=110), at(0.42, send("along", "floor", (110, 0), 0.06, of="dust", hard=0.5)), blood(0.505, -50, 110, (0.8, -0.4)), blood(0.56, -80, 90, (-0.6, -0.5)), blood(0.64, -40, 90, (0.6, -0.6)), cue("shake", 0.505, size=4), cue("shake", 0.60, size=3)], impact=0.505, hits=[0.505, 0.60], fx="melee", stand=True, over=[0.42, 0.80], **NO)
    return s.d


def throne_lion():
    """HAUT MOTI, it says. It has been broken in two and has not been told. Rules: gold is heavy; the front half acts and the back half hears of it later; between them there is nothing and the light in it. Fault to expect: a lion."""
    s = Foe("throne_lion", runs=False)
    LEG = lambda a=(0, 0, 0), b=(0, 0, 0): dict({f"leg_fn_{i + 1}": a[i] for i in range(3)}, **{f"leg_ff_{i + 1}": b[i] for i in range(3)})
    P = lambda s1=0, n=0, h=0, j=0, hq=0, t=0, legs=None: dict(dict(spine_1=s1, neck=n, head=h, jaw=j, haunch=hq - s1, tail=t), **(legs or LEG()))
    def at_b(x, y, hx=0, hy=0, s1=0):      # the front goes; the haunches stay where they are, or follow late
        hx, hy = hx * 0.4, hy * 0.4      # not further: the hind knees came apart to a thread
        r = math.radians(-s1); dx, dy = 540 - 336, 360 - 372
        nx, ny = dx * math.cos(r) - dy * math.sin(r), dx * math.sin(r) + dy * math.cos(r); back = math.radians(s1)
        wx, wy = (x - hx) + 0.0 - (nx - dx), (y - hy) + (ny - dy)      # what it has to be given back, in the room
        ex, ey = -wx, wy      # room, y down, x right
        lx, ly = ex * 1.0, -ey
        return {"spine_1": [x, y], "haunch": [round(-(x - hx) + (nx - dx), 1), round(-(y - hy) - (ny - dy), 1)]}
    REST, O = P(), {"spine_1": [0, 0], "haunch": [0, 0]}
    FANG, GAP = (80, 400), (500, 370)
    gold = lambda t, n=8, on="spine_1", a=(480, 380), k=0.8, way=(0.2, 1): bits(t, on, a, "c99a2e", n, k, way)
    spark = lambda t, till: cue("arc", t, "spine_1", (450, 360), till=till, every=0.04, to=[548, 380], to_on="haunch", w=1.5)
    s.move("Pounce", "pounce", 2.0, [K(0.16, "io", b=P(-2, 4, 6, 0, 0, -6), s=at_b(-8, 8, 0, 0, -2)), K(0.34, "io", b=P(-7, -6, -4, 16, 3, -20, LEG((-20, 24, 10), (-8, 8, 0))), s=at_b(-34, 6, -6, 6, -7)), K(0.43, "lin", b=P(-8, -7, -5, 20, 3, -22, LEG((-22, 26, 10), (-9, 9, 0))), s=at_b(-36, 6, -6, 6, -8)), K(0.50, "in", b=P(6, 6, 2, 24, 0, 16, LEG((-46, 14, 10), (-34, 8, 6))), s=at_b(140, -40, 0, 0, 6)), K(0.535, "snap", b=P(9, 12, 10, -8, 0, 22, LEG((-36, 30, 14), (-26, 18, 10))), s=at_b(150, -22, 0, 0, 9)), K(0.68, "lin", b=P(8, 11, 9, -6, 0, 12, LEG((-34, 28, 14), (-25, 17, 10))), s=at_b(146, -20, 0, 0, 8)), K(0.82, "io", b=P(-2, 0, 0, 4, 0, -4, LEG((-6, 6, 2), (-4, 4, 0))), s=at_b(18, -6, 0, 0, -2)), K(0.95, "io", b=REST, s=O)],
        [cue("breath", 0.34, "head", (110, 400), size=110, way=[1, 0], go=130), spark(0.44, 0.84), cue("light", 0.50, "spine_1", GAP, size=560, e="void", hard=2.2, **{"for": 0.6}), gold(0.48, 10), cue("gust", 0.50, "foe", (60, -100), size=280, n=9, hard=1.4), at(0.49, send("gust", "head", FANG, 0.04, of="dust", hard=1.0)), blood(0.53, -110, 190, (0.7, -0.5)), *thud(0.53, 260, 7, 10), cue("stamp", 0.90, "floor", (100, 0), size=200, n=6), cue("shake", 0.90, size=4)], impact=0.525, fx="melee", stand=True, big=True, over=[0.46, 0.76], **NO)
    s.move("The Haunches Resettle", "settle", 2.1, [K(0.18, "io", b=P(2, 6, 6, 0, -5, 14), s=dict(at_b(4, 4, -20, -22, 2))), K(0.32, "io", b=P(3, 12, 14, 0, -9, 24), s=dict(at_b(8, 6, -34, -40, 3))), K(0.40, "in", b=P(7, 13, 20, 0, 5, -30), s=dict(at_b(-30, 24, 30, 22, 7))), K(0.46, "out", b=P(6, 12, 18, 0, 3, -24), s=dict(at_b(-26, 20, 26, 18, 6))), K(0.79, "lin", b=P(6, 13, 19, 0, 3, -22), s=dict(at_b(-26, 20, 26, 18, 6))), K(0.97, "io", b=REST, s=O)],
        [spark(0.16, 0.42), cue("stamp", 0.40, "floor", (-170, -60), size=230, n=7), gold(0.40, 14, way=(0, -1)), cue("light", 0.40, "spine_1", GAP, size=620, e="void", hard=2.4, **{"for": 0.4}), cue("shake", 0.40, size=7), cue("dust", 0.42, "floor", (-60, -60), size=200)], impact=0.41, fx="ward", top=0.16)
    return s.d


def tub_hurrier():
    """It is his shift. Rules: the tub weighs four times what he does, so he leans before it comes and it arrives after he has stopped; the chain is round his waist; he does not look back. Fault to expect: a man with a toy
    cart."""
    s = Foe("tub_hurrier", stays=True, runs=False, strands={"10_chain": {"line": line("tub_hurrier", "10_chain", (150, 351), pitch=15), "a": {"bone": "pelvis", "at": [150, 352]}, "b": {"bone": "tub", "at": [224.4, 422.4]}, "more": 1.5, "wide": 6}})
    P = lambda t, h, n=(108, 390), f=(83, 380), c=0, tb=0, **k: dict(s.to(s.to(B(t, h, **k), "n", n), "f", f), chain=c, tub=tb)
    REST, O = dict(P(0, 0), **ZERO), {"tub": [0, 0]}
    COAL = (300, 300)
    ember = lambda t, n=8, way=(0.6, -1): cue("embers", t, "tub", COAL, n=n, hard=1.0, way=list(way))
    strain = lambda t0, n, x0, x1, y: [K(round(t0 + 0.045 * i, 3), "lin", b=P(17 + (1.5 if i % 2 else -1.5), (8 if i % 2 else 3), (104, 436), (78, 428), 2), pel=[6, y + (4 if i % 2 else 0)], off=[round(x0 + (x1 - x0) * i / n - 6, 1), 0], s={"tub": [round(-4 - 7 * i + 9 * max(0, i - 2) ** 1.5, 1), 0]}) for i in range(n + 1)]
    s.move("Drag the Burning Tub", "drag", 2.3, [K(0.14, "io", b=P(-5, -6), pel=[-12, 0], s={"tub": [0, 0]}), K(0.24, "io", b=P(17, 6, (104, 436), (78, 428), 2), pel=[6, 5], s={"tub": [-4, 0]})] + strain(0.28, 5, 18, 40, 5) + [K(0.58, "in", b=P(9, -4, (50, 400), (26, 392), 0, 3), pel=[6, 8], off=[56, 0], s={"tub": [-2, 0]}), K(0.63, "out", b=P(-9, -8, (96, 360), (70, 350), 0, 14), pel=[2, 8], off=[58, 0], s={"tub": [4, -6]}), K(0.69, "in", b=P(-3, 0, (100, 380), (76, 372), 0, 0), pel=[0, 6], off=[56, 0], s={"tub": [5, 0]}), K(0.73, "lin", b=P(0, 6), pel=[0, 6], off=[55, 0], s={"tub": [5, 0]}), K(0.80, "in", b=P(-3, 4), pel=[0, 5], off=[44, 0], s={"tub": [5, 0]}), K(0.92, "lin", b=P(-3, 2), pel=[0, 3], off=[11, 0], s={"tub": [3, 0]}), K(0.985, "out", b=REST, pel=[0, 0], off=[0, 0], s=O)],
        [cue("sparks", 0.30, "chain", (190, 380), n=4, hard=0.3), cue("dust", 0.44, "floor", (-120, 0), till=0.60, every=0.04, size=120), cue("sparks", 0.46, "floor", (-130, -6), till=0.62, every=0.04, n=4, way=[1, -0.3]), ember(0.62, 24, (1, -0.9)), at(0.62, send("hurl", "tub", COAL, 0.10, col="e07a2a", n=8, high=60.0, big=0.9)), at(0.64, send("along", "floor", (60, 0), 0.08, of="fire", hard=0.8)), *thud(0.72, 200, 6, 8), cue("burst", 0.72, "foe", (0, -50), size=170), cue("embers", 0.72, "foe", (0, -40), till=0.84, every=0.03, n=4, hard=0.9), cue("light", 0.72, "foe", (0, -50), size=560, e="fire", hard=2.4, **{"for": 0.5})], z=[[0.16, 0.90, {"@tub": 24.0}]], impact=0.72, fx="burst", stand=True, big=True, **NO)
    s.move("Heave", "heave", 1.9, [K(0.16, "io", b=P(6, 8, (120, 380), (96, 372)), pel=[-6, 10]), K(0.34, "io", b=P(-17, -12, (190, 300), (140, 300), 0, -4), pel=[-26, 6], s={"tub": [-16, 0]}), K(0.43, "lin", b=P(-17, -13, (194, 296), (144, 296), 0, -5), pel=[-28, 6], s={"tub": [-18, 0]}), K(0.52, "heave", b=P(17, 10, (92, 440), (66, 430), 0, 12), pel=[24, 10], s={"tub": [-2, -12]}), K(0.57, "out", b=P(17, 13, (92, 446), (66, 436), 0, 4), pel=[28, 13], s={"tub": [2, 0]}), K(0.73, "lin", b=P(16, 12, (94, 444), (68, 434), 0, 0), pel=[26, 12], s={"tub": [2, 0]}), K(0.96, "io", b=REST, pel=[0, 0], s=O)],
        [cue("sparks", 0.40, "chain", (190, 380), n=5, hard=0.4), ember(0.52, 12), at(0.51, send("tether", "chain", (60, 400), 0.05, of="chain", hold=0.06, home=0.14, high=60.0, hard=1.3, last=True)), *thud(0.565, 190, 6, 7), cue("sparks", 0.565, "foe", (0, -110), n=12), blood(0.57, -110, 110, (-0.5, -0.5)), cue("stamp", 0.57, "floor", (-110, 0), size=160, n=5)], impact=0.56, fx="crush", stand=True, **NO)
    s.move("Rest on the Chain", "rest", 2.1, [K(0.18, "io", b=P(4, 8), pel=[4, 8]), K(0.38, "io", b=P(-15, -8, (150, 356), (122, 350)), pel=[-30, 26], s={"tub": [-6, 0]}), K(0.46, "in", b=P(-17, 4, (152, 372), (124, 366)), pel=[-40, 42], s={"tub": [-12, 0]}), K(0.79, "lin", b=P(-17, 7, (152, 374), (124, 368)), pel=[-40, 43], s={"tub": [-12, 0]}), K(0.97, "io", b=REST, pel=[0, 0], s=O)],
        [cue("dust", 0.46, "floor", (-20, 0), size=130), cue("sparks", 0.46, "chain", (190, 380), n=5, hard=0.3), cue("breath", 0.56, "head", (60, 310), size=70, way=[1, -0.1], go=70), ember(0.47, 7, (0, -1)), cue("shake", 0.46, size=3)], impact=0.47, fx="ward", top=0.16)
    for c in s.d.values():      # the tub's shadow goes with it over the floor
        for k in (c.get("keys", []) if isinstance(c, dict) else []):
            if "tub" in k.get("s", {}): k["s"]["shade_tub"] = [k["s"]["tub"][0], 0]
    return s.d


def capstan_gang():
    """Four men, one drum, and a fiddler who is not going to stop. Rules: everybody on the beat, everybody against the bar; the fiddler's foot gives it; the cable answers last. Fault to expect: four men leaning."""
    s = Foe("capstan_gang", runs=False, dyn={}, burrows=["cable"])
    MEN = ("g1", "g2", "g3", "g4"); AWAY = {"g1": 1, "g2": -1, "g3": 1, "g4": -1}      # which way each of them pushes: round
    V_ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/rigs_li/capstan_gang.json")))["bones"]
    def hold(m, v, side):      # the two turns of an arm that keep its hand where it is while the trunk turns by v
        T, A, E, H = [V_[f"{m}_{b}"]["pivot"] for b in ("torso", f"upperarm_{side}", f"forearm_{side}", f"hand_{side}")]; r = math.radians(-v)
        ax, ay = A[0] - T[0], A[1] - T[1]; S_ = (T[0] + ax * math.cos(r) - ay * math.sin(r), T[1] + ax * math.sin(r) + ay * math.cos(r))
        l1, l2, d = math.dist(A, E), math.dist(E, H), math.dist(S_, H)
        if d > (l1 + l2) * 0.999 or d < abs(l1 - l2) * 1.001: return None
        base, k = math.atan2(H[1] - S_[1], H[0] - S_[0]), math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))
        was = math.atan2(E[1] - A[1], E[0] - A[0]); best = min((base + k, base - k), key=lambda q: abs(math.remainder(q - was, math.tau)))
        ex, ey = S_[0] + l1 * math.cos(best), S_[1] + l1 * math.sin(best)
        up = -math.degrees(math.remainder(best - was, math.tau)); fo = -math.degrees(math.remainder(math.atan2(H[1] - ey, H[0] - ex) - math.atan2(H[1] - E[1], H[0] - E[0]), math.tau))
        return {f"{m}_upperarm_{side}": round(up - v, 1), f"{m}_forearm_{side}": round(fo - up, 1), f"{m}_hand_{side}": round(-fo, 1)}
    def P(push=0, head=0, bar=0, fid=0, bow=0, cab=0, drum=0, late=0.0):
        bar = 0
        q = dict(drum=drum, cable=cab, fiddle=0, fd_torso=fid, fd_head=-fid * 0.6, fd_forearm_n=bow, bar_1=bar, bar_2=bar, bar_3=-bar, bar_4=-bar)
        for i, m in enumerate(MEN):      # he turns at the hips and both hands stay on the bar
            v = push * (1 - late * i) * AWAY[m]
            for _ in range(12):
                n, f = hold(m, v, "n"), hold(m, v, "f")
                if n and f: break
                v *= 0.85
            q.update({f"{m}_torso": round(v, 1), f"{m}_head": round(head * AWAY[m] - v * 0.5, 1)}); q.update(n or {}); q.update(f or {})
        return q
    REST = P()
    HUB, CAB = (510, 600), (860, 620)
    creak = lambda t, n=6: [cue("sparks", t, "drum", (510, 400), n=n, hard=0.3), cue("chips", t, "drum", (510, 440), n=n, hard=0.4, way=[0, 1])]
    beat = lambda ts, a, b: [k for i, t in enumerate(ts) for k in (K(t - 0.05, "io", b=P(-5, -4, 0, -5, -20, 2)), K(t, "in", b=P(a + (b - a) * i / max(len(ts) - 1, 1), 8, 2 + i, 6, 22, -4 - 2 * i, 0, 0.08)))]
    s.move("Heave Round", "heave", 2.3, beat((0.20, 0.31, 0.42), 12, 20) + [K(0.50, "snap", b=P(25, 14, 6, 10, 26, -18, 1.0, 0.06)), K(0.56, "out", b=P(26, 12, 6, 8, -10, 14, 0.6)), K(0.74, "lin", b=P(23, 12, 5, 4, 16, 8, 0.4)), K(0.97, "io", b=REST)],
        [q for t in (0.20, 0.31, 0.42) for q in (*creak(t, 4), cue("stamp", t, "floor", (160, 0), size=120, n=4), cue("shake", t, size=2.5))] + [*creak(0.50, 12), at(0.51, send("tether", "drum", (360, 470), 0.07, of="rope", hold=0.05, home=0.16, high=20.0, hard=2.6)), cue("gust", 0.56, "foe", (60, -80), size=260, n=9, hard=1.4), *thud(0.585, 240, 6, 9), blood(0.585, -90, 110, (-0.6, -0.4)), cue("dust", 0.585, "foe", size=190)], impact=0.58, fx="crush", stand=True, big=True, **NO)
    s.move("Walk the Drum Forward", "walk_", 2.4, [K(0.12, "io", b=P(-6, -4, 0, -5, -16)), K(0.24, "io", b=P(20, 10, 2, 6, 18, -4, 0.8), off=[6, 0]), K(0.34, "io", b=P(14, 6, 1, -4, -18, 4, -0.8), off=[14, -5]), K(0.44, "in", b=P(24, 12, 3, 7, 20, -6, 1.2), off=[32, 0]), K(0.51, "in", b=P(27, 14, 4, 9, 24, -8, 2.0), off=[48, 0]), K(0.57, "out", b=P(12, 2, 0, -8, -10, 10, -1.2), off=[45, 0]), K(0.74, "lin", b=P(10, 6, 0, 0, 10, 2), off=[42, 0]), K(0.97, "io", b=REST, off=[0, 0])],
        [*creak(0.24), *creak(0.44), cue("dust", 0.26, "floor", (100, 0), till=0.52, every=0.05, size=170), cue("sparks", 0.30, "floor", (80, -6), till=0.50, every=0.05, n=4, way=[1, -0.3]), cue("shake", 0.26, size=3, **{"for": 0.5}), at(0.49, send("along", "floor", (330, 0), 0.04, of="ice", hard=0.8)), *thud(0.525, 340, 11, 12), cue("chips", 0.525, "foe", (0, -70), n=14)], impact=0.52, fx="crush", stand=True, big=True, **NO)
    s.move("Brace the Bars", "brace", 2.1, [K(0.16, "io", b=P(10, 6, 1, 5, 14)), K(0.32, "io", b=P(-14, -10, -2, -8, -24, 6), s={}), K(0.40, "in", b=P(-24, -16, -5, -10, -30, 10, -1.0, 0.05)), K(0.46, "out", b=P(-22, -15, -4, -6, -10, 7, -0.6)), K(0.79, "lin", b=P(-23, -15, -4, -2, 20, 7, -0.6)), K(0.97, "io", b=REST)],
        [*creak(0.40, 10), cue("stamp", 0.40, "floor", (200, 0), size=160, n=5), cue("stamp", 0.40, "floor", (-280, 0), size=160, n=5), cue("shake", 0.40, size=6), cue("cold", 0.44, "floor", (0, -40), size=260)], impact=0.41, fx="ward", top=0.16)
    return s.d


NEW = {f.__name__: f for f in (grave_worm, invalid_countess, cragsman, kraken_arm, rock_octopus,
                               antlion, fen_lurker, frozen_saint, ice_eel, icewed_captain, mould_sitter, scarecrow,
                               blight_dryad, clock_jack, gallery_rats, hush_child, hypocaust_roaches, lamprey, ossuary_grub, root_horror, shock_eel, spire_termites, throne_lion, tub_hurrier, capstan_gang)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
