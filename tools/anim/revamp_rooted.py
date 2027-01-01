#!/usr/bin/env python3
"""The rooted ones, each move its own (2026-12-31). Rooted: it does not travel, so all of it goes into the turn and the reach, and something crosses the room. Each move is a pose of its own (apart.py). Words as in
revamp_common.py.   python3 tools/anim/revamp_rooted.py [foe ...]"""
import math, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import B, ZERO, END, at


def grave_worm():
    """It was small when they buried the others. Rules: it moves from the tail up, a wave, and the head arrives last and fast; it has no eyes and turns its mouth to whoever breathes. Fault to expect: a snake."""
    s = Foe("grave_worm")
    SEG = ["seg_%d" % i for i in range(1, 9)] + ["head"]
    W = lambda *a: dict(zip(SEG, a))
    REST = W(*[0] * 9)
    MOUTH, NAPE = (95, 240), (260, 170)
    soil = lambda t, on="floor", at=(40, -6), n=12, k=1.1, way=(0, -1): bits(t, on, at, "3a2c20", n, k, way)
    # it goes down in front of itself, and comes up under somebody else
    s.move("Burrow Up", "burrow", 2.1, [K(0.16, "io", b=W(-2, -3, -4, -6, -6, -6, -6, -4, -4)), K(0.30, "io", b=W(-3, -5, -7, -10, -9, -8, -6, 0, 10)), K(0.37, "lin", b=W(-3, -5, -7, -10, -9, -8, -6, 2, 12)), K(0.46, "heave", b=W(0, 2, 6, 16, 18, 18, 16, 10, 20)), K(0.76, "lin", b=W(0, 2, 6, 17, 19, 18, 16, 10, 18)), K(0.97, "io", b=REST)],
        [cue("stamp", 0.46, "floor", (230, 0), size=260, n=8, col="3a2c20"), soil(0.46, at=(230, -6), n=18, k=1.3), cue("dust", 0.47, "floor", (230, 0), size=200, col="6b5a44"), cue("shake", 0.46, size=5), at(0.48, send("along", "floor", (230, 0), 0.20, of="dust", hard=1.4)), cue("shake", 0.52, size=3, **{"for": 0.5}),
         cue("stamp", 0.63, "foe", (0, 0), size=300, n=10, col="3a2c20"), bits(0.63, "foe", (0, -10), "3a2c20", 24, 1.7), cue("dust", 0.64, "foe", size=230, col="6b5a44"), cue("shake", 0.63, size=9), blood(0.635, -90, 150, (0.1, -1))], impact=0.63, fx="crush", stand=True, big=True, **NO)
    gulp = [K(round(0.50 + 0.045 * i, 3), "lin", b=W(2, 3, 4, 4, (4 if i % 2 else -2), (0 if i % 2 else 5), (5 if i % 2 else -1), (-2 if i % 2 else 4), (-10 if i % 2 else -4))) for i in range(6)]
    s.move("Feed", "feed_", 2.2, [K(0.16, "io", b=W(1, 2, 3, 5, 6, 6, 4, 2, 6)), K(0.32, "io", b=W(-4, -6, -8, -10, -10, -12, -14, -14, -16)), K(0.39, "lin", b=W(-4, -6, -8, -11, -11, -13, -15, -15, -18)), K(0.45, "in", b=W(3, 4, 5, 4, 2, 0, -2, -4, -12))] + gulp + [K(0.80, "io", b=W(-2, -3, -5, -6, -6, -5, -2, 4, 10)), K(0.97, "io", b=REST)],
        [cue("drawn", 0.30, "head", MOUTH, size=100, n=8, hard=0.6), at(0.43, send("tether", "head", MOUTH, 0.10, of="gut", hold=0.34, home=0.14, high=40.0, hard=1.6, last=True)), blood(0.52, -110, 130, (0.7, -0.4)), cue("splash", 0.53, "foe", (0, -100), size=120, wet="venom"), *[q for t in (0.58, 0.66) for q in (blood(t, -105, 70, (0.9, -0.1)), cue("shake", t, size=2))], cue("drip", 0.52, "head", MOUTH, till=0.84, every=0.03, n=2, size=40, wet="venom")], impact=0.52, fx="pierce", stand=True, **NO)
    s.move("Sink into the Grave", "sink", 2.0, [K(0.18, "io", b=W(-2, -3, -4, -4, -4, -4, -2, 2, 4)), K(0.40, "io", b=W(8, 16, 20, 10, 0, -6, -10, -8, 0)), K(0.48, "in", b=W(12, 24, 26, 10, -6, -16, -24, -20, -6)), K(0.79, "lin", b=W(12, 25, 26, 10, -6, -16, -24, -21, -7)), K(0.97, "io", b=REST)],
        [soil(0.30, at=(60, -6), n=6, k=0.6), soil(0.48, at=(120, -6), n=18, k=1.2), cue("stamp", 0.48, "floor", (120, 0), size=300, n=8, col="3a2c20"), cue("dust", 0.49, "floor", (60, 0), till=0.60, every=0.04, size=170, col="6b5a44"), cue("shake", 0.48, size=5)], impact=0.49, fx="ward", top=0.16)
    return s.d


def invalid_countess():
    """She has not stood since the war and sees no reason to. Rules: two men carry her and she does not look at them; what goes wrong is rung for; the litter tips and she does not. Fault to expect: a cart."""
    s = Foe("invalid_countess")
    L = lambda l=0, c=0, h=0, **k: dict(dict(litter=l, countess=c - l * 0.6, c_head=h), **k)
    A = lambda u=0, f=0, d=0: dict(c_upperarm=u, c_forearm=f, c_hand=d)
    MEN = lambda t, a: {q: v for m, g in (("fb", 1), ("bb", 1)) for q, v in ((f"{m}_torso", t), (f"{m}_head", -t * 0.5), (f"{m}_thigh_n", a), (f"{m}_shin_n", abs(a) * 0.5), (f"{m}_thigh_f", -a), (f"{m}_shin_f", abs(a) * 0.5))}
    REST = dict(L(), **A(), **MEN(0, 0))
    BELL, POLE, LIPS = (470, 470), (30, 612), (560, 300)
    # a rap on the pole, and the two of them run her at you
    s.move("Ram the Pole", "ram", 2.0, [K(0.14, "io", b=dict(L(1, 5, 6), **A(0, 14, 10), **MEN(4, 0))), K(0.22, "io", b=dict(L(0, -3, -4), **A(0, -16, -10), **MEN(2, 0))), K(0.36, "io", b=dict(L(-2, -6, -2), **A(0, -10, 0), **MEN(-10, -14)), off=[-46, 0]), K(0.44, "lin", b=dict(L(-2, -7, -2), **A(0, -10, 0), **MEN(-11, -15)), off=[-52, 0]), K(0.50, "lin", b=dict(L(1, 2, 0), **A(0, 0, 0), **MEN(10, 16)), off=[40, -4]), K(0.55, "in", b=dict(L(3, 10, 8), **A(0, 10, 10), **MEN(18, -18)), off=[120, 0]), K(0.60, "out", b=dict(L(2, 12, 10), **A(0, 12, 10), **MEN(16, -18)), off=[112, 0]), K(0.72, "lin", b=dict(L(1, 4, 2), **A(0, 4, 0), **MEN(10, -12)), off=[104, 0]), K(0.84, "io", b=dict(L(0, 0, 0), **A(), **MEN(-4, 10)), off=[46, -3]), K(0.97, "io", b=REST, off=[0, 0])],
        [cue("sparks", 0.22, "c_hand", BELL, n=3, hard=0.3), cue("dust", 0.46, "floor", (40, 0), size=180), *thud(0.555, 300, 10, 10), cue("gust", 0.55, "foe", (0, -90), size=260, n=10), blood(0.56, -110, 120, (0.7, -0.5)), bits(0.555, "litter", (600, 180), "e9ecef", 9, 0.7, (0, 1)), cue("dust", 0.60, "floor", (40, 0), size=150)], impact=0.55, fx="crush", big=True, free=True, strike={"bone": "litter", "at": list(POLE)}, edge={"bone": "none"})
    s.move("Bottle of Boiling Water", "bottle", 1.9, [K(0.16, "io", b=dict(L(1, 8, 10), **A(6, 20, 0), **MEN(3, 0))), K(0.34, "io", b=dict(L(-2, -12, -6), **A(-44, -74, -30), **MEN(-10, 0))), K(0.44, "lin", b=dict(L(-2, -13, -6), **A(-46, -78, -34), **MEN(-10, 0))), K(0.50, "snap", b=dict(L(2, 12, 4), **A(-34, 6, 24), **MEN(18, 0))), K(0.56, "out", b=dict(L(2, 15, 8), **A(-16, 26, 30), **MEN(22, 0))), K(0.73, "lin", b=dict(L(1, 13, 7), **A(-14, 26, 26), **MEN(20, 0))), K(0.96, "io", b=REST)],
        [cue("steam", 0.18, "c_hand", BELL, till=0.48, every=0.05, size=60, go=60), at(0.495, send("hurl", "c_hand", BELL, 0.24, col="5a8a70", n=1, high=120.0, big=2.6, last=True)), cue("shards", 0.625, "foe", (0, -90), n=12, col="7fb39a", hard=1.2), cue("splash", 0.625, "foe", (0, -90), size=230, way=[0, -1]), cue("steam", 0.635, "foe", (0, -60), till=0.78, every=0.03, size=150, go=90), cue("crown", 0.63, "foe", (0, 6), size=130), cue("shake", 0.625, size=5)], impact=0.625, fx="crush", stand=True, **NO)
    ring = [K(round(0.26 + 0.035 * i, 3), "snap", b=dict(L(-1, -6, -10), **A(-52, -44 + (10 if i % 2 else -10), (26 if i % 2 else -26)), **MEN(20, 0))) for i in range(9)]
    s.move("Ring for the Dog", "ring", 2.2, [K(0.20, "io", b=dict(L(-1, -6, -9), **A(-50, -44, 0), **MEN(16, 0)))] + ring + [K(0.66, "io", b=dict(L(1, 9, 12), **A(12, 34, 20), **MEN(24, 0))), K(0.79, "lin", b=dict(L(1, 9, 13), **A(12, 34, 20), **MEN(24, 0))), K(0.97, "io", b=REST)],
        [cue("sparks", round(0.26 + 0.07 * i, 3), "c_hand", BELL, n=3, hard=0.35) for i in range(5)] + [cue("breath", 0.60, "floor", (200, -30), size=150, go=60), cue("dust", 0.62, "floor", (230, 0), size=170), bits(0.62, "floor", (230, -4), "5b4c33", 7, 0.6)], impact=0.62, fx="rouse", top=0.16)
    s.move("Medicine", "medicine", 2.2, [K(0.20, "io", b=dict(L(0, 6, 8), **A(2, 8, 0), **MEN(0, 0))), K(0.36, "io", b=dict(L(0, -2, -6), **A(10, -96, -40), **MEN(-10, 0))), K(0.46, "io", b=dict(L(-1, -12, -20), **A(8, -104, -62), **MEN(-14, 0))), K(0.60, "lin", b=dict(L(-1, -13, -22), **A(8, -106, -66), **MEN(-14, 0))), K(0.68, "snap", b=dict(L(1, 8, 10), **A(0, -10, 0), **MEN(3, 0))), K(0.79, "lin", b=dict(L(1, 6, 6), **A(0, -6, 0), **MEN(2, 0))), K(0.97, "io", b=REST)],
        [cue("drip", 0.48, "c_head", LIPS, till=0.62, every=0.05, n=1, size=16, wet="honey"), cue("light", 0.60, "countess", (600, 420), size=420, e="fire", hard=1.3, **{"for": 0.8}), cue("breath", 0.68, "c_head", LIPS, size=70, way=[1, 0], go=80)], impact=0.60, fx="aid", top=0.16)
    return s.d


def cragsman():
    """He has lived off the cliff for so long that he has stopped coming down. Rules: one hand on the rope, always; he hangs, and everything he does swings him; the basket is a moment late. Fault to expect: a man standing in the air."""
    s = Foe("cragsman", ("pole",), runs=False, grips=[{"prop": "rope", "side": "n"}], dyn={"rope": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}, "basket": "plumb", "sack": {"g": 0.3, "max": 10.0}})
    TOP, FIST = (401, 50), (324, 220)
    def H(a, t, h, at_f=None, way=-123, **k):      # the whole man hangs: a degrees about the knot on the crag; the trunk a little behind
        r = math.radians(a); x, y = FIST[0] - TOP[0], FIST[1] - TOP[1]
        nx, ny = x * math.cos(r) - y * math.sin(r), x * math.sin(r) + y * math.cos(r)
        q = B(t - a * 0.35, h, **k)
        q = s.to(q, "f", at_f, "pole", way) if at_f else q
        q = dict(q, rope=-a, thigh_n=a * 0.35, thigh_f=a * 0.5, shin_n=a * 0.3, shin_f=a * 0.4)
        return dict(b=q, pel=[round(x - nx, 1), round(ny - y, 1)])
    REST = dict(B(), rope=0, thigh_n=0, thigh_f=0, shin_n=0, shin_f=0, **ZERO)
    HOOK = (22, 138)
    end = K(0.97, "io", b=REST, pel=[0, 0])
    s.move("Fowling Pole", "pole_", 2.0, [K(0.18, "io", **H(-6, 3, 6, (150, 250), -120)), K(0.36, "io", **H(-9, -8, 2, (206, 240), -14)), K(0.45, "lin", **H(-10, -8, 2, (208, 240), -12)), K(0.52, "in", **H(16, 6, -6, (60, 236), -4)), K(0.57, "out", **H(20, 7, -7, (52, 236), -3)), K(0.72, "lin", **H(12, 6, -6, (64, 236), -6)), end],
        [cue("gust", 0.50, "pole", HOOK, size=180, n=6), at(0.515, send("tether", "pole", HOOK, 0.06, of="cane", hold=0.05, home=0.10, hard=1.2)), blood(0.56, -115, 130, (-0.4, -0.5)), cue("shake", 0.56, size=5), bits(0.45, "crag", (380, 90), "6f747a", 5, 0.5, (0, 1))], impact=0.555, fx="pierce", stand=True, **NO)
    s.move("Swing Across", "swing_", 2.1, [K(0.18, "io", **H(8, 0, 6)), K(0.32, "io", **H(-12, -10, 10, (190, 260), -150)), K(0.40, "lin", **H(-13, -10, 10, (192, 260), -152)), K(0.52, "in", **H(24, 10, -8, (96, 150), -60)), K(0.58, "out", **H(31, 12, -10, (92, 140), -50)), K(0.70, "io", **H(16, 0, 0)), K(0.80, "io", **H(-10, 0, 4)), K(0.89, "io", **H(6, 0, 0)), end],
        [bits(0.40, "crag", (370, 130), "6f747a", 7, 0.6, (0.3, 1)), cue("gust", 0.50, "pelvis", (240, 300), size=260, n=12, hard=1.3), at(0.53, send("gust", "pelvis", (200, 380), 0.10, of="dust", hard=1.5)), *thud(0.585, 200, 6, 8), cue("dust", 0.585, "foe", (0, -80), size=170)], impact=0.585, fx="crush", stand=True, big=True, **NO)
    s.move("Horsehair Noose", "noose", 2.2, [K(0.16, "io", **H(-4, 2, 6, (150, 220), -90))] + [K(round(0.24 + 0.05 * i, 3), "lin", **H(-6, 0, 2, (134 + [0, 14, 0, -14][i % 4], 160 + [-12, 0, 12, 0][i % 4]), -96 + [0, 12, 0, -12][i % 4])) for i in range(5)] + [K(0.50, "snap", **H(12, 5, -4, (62, 220), -10)), K(0.58, "lin", **H(10, 5, -4, (66, 222), -8)), K(0.68, "heave", **H(-12, -12, 6, (196, 250), -40)), K(0.79, "lin", **H(-10, -11, 6, (192, 250), -42)), end],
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
    s.move("Beak", "beak", 2.1, [K(0.16, "io", b=R((-6, -8, -8), (6, 8, 8), -3, -2), s={"body": [-6, 2]}), K(0.30, "io", b=R((-16, -14, -10), (-18, -14, -10), -5, -4, 5), s={"body": [-10, 0]}), K(0.38, "snap", b=R((34, 10, -6), (40, 14, 0), 5, 3, -3), s={"body": [8, 2]}), K(0.46, "lin", b=R((34, 12, 0), (40, 16, 4), 5, 3, -3), s={"body": [8, 2]}), K(0.56, "in", b=R((10, 46, 60), (14, 50, 62), 14, 9, 5), s={"body": [18, -18]}), K(0.60, "snap", b=R((12, 50, 64), (16, 54, 66), 20, 13, 6), s={"body": [20, -8]}), K(0.75, "lin", b=R((12, 49, 62), (16, 52, 64), 18, 11, 5), s={"body": [18, -8]}), K(0.97, "io", b=REST, s=O)],
        [at(0.37, send("tether", "arm_r2_3", (100, 130), 0.07, of="tongue", hold=0.10, home=0.12, high=20.0, hard=2.2, last=True, brings=True)), cue("dust", 0.50, "foe", size=130), cue("splash", 0.56, "body", BEAK, size=120), blood(0.60, -80, 180, (0.8, -0.5)), cue("shake", 0.60, size=7), blood(0.66, -80, 100, (0.5, -0.8))], impact=0.60, fx="pierce", stand=True, **NO)
    s.move("Swell", "swell", 2.0, [K(0.18, "io", b=R((8, 10, 8), (8, 10, 8), 4, 6), s={"body": [0, 8]}), K(0.38, "io", b=R((-10, 30, 70), (-26, -30, -50), -9, -12, 8), s={"body": [-6, -26]}), K(0.46, "out", b=R((-12, 34, 80), (-30, -34, -56), -10, -14, 9), s={"body": [-7, -32]}), K(0.79, "lin", b=R((-12, 34, 82), (-30, -34, -58), -10, -14, 9), s={"body": [-7, -31]}), K(0.97, "io", b=REST, s=O)],
        [cue("drawn", 0.20, "body", BEAK, size=110, n=8, hard=0.5), cue("splash", 0.44, "body", BEAK, size=160, way=[0.2, -1]), cue("crown", 0.45, "floor", (0, -40), size=180), cue("drip", 0.40, "mantle", (280, 300), till=0.66, every=0.04, n=3, size=120), cue("arc", 0.46, "arm_r1_3", TIP, till=0.58, every=0.05, to=[126, 250], to_on="arm_r2_3", w=1.0)], impact=0.46, fx="ward", top=0.16)
    return s.d


NEW = {f.__name__: f for f in (grave_worm, invalid_countess, cragsman, kraken_arm, rock_octopus)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
