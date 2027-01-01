#!/usr/bin/env python3
"""The flying ones, each move its own (2026-12-31). Flying: the wings carry it, so the body answers each beat and no blow comes without one; it is never quite still; it comes down and is up again. Each move is a pose
of its own (apart.py). Words as in revamp_common.py.   python3 tools/anim/revamp_flying.py [foe ...]"""
import math, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import B, ZERO, at


def wings(up, lag=0.0, parts=3, outer=0.30):
    """Both wings: up in degrees from as drawn (less than nothing: the down beat). It opens from the shoulder out: the outer parts a little later, and never more than a few degrees past the inner one, or the long
    feathers leave the wing (graded so, 2026-12-31: a hawk with six wings)."""
    q = {}
    for i, k in zip(range(1, parts + 1), (1.0, outer, outer * 0.8)):
        v = round(up * k - lag * 0.5 * (i - 1), 1)
        v = v if i == 1 else max(-14.0, min(14.0, v)); q[f"wing_n_{i}"] = v; q[f"wing_f_{i}"] = -v
    return q


def harpy_matron():
    """The storm is hers and so is the rock. Rules: she leaves the rock only to take something, and is back on it before the wings have shut; the hair goes where the wind goes; she opens her mouth last. Fault to
    expect: a woman in a feather coat."""
    s = Foe("harpy_matron", runs=False, dyn={"hair": {"g": 0.1, "max": 10.0}, "tail": {"g": 0.1, "max": 6.0}})
    P = lambda b, h, w, lag=0, t=0, **k: dict(dict(body=b, head=h, tail=t), **wings(w, lag), **k)
    L = lambda a=0, s_=0: dict(thigh_n=a, thigh_f=a * 0.8, shin_n=s_, shin_f=s_ * 0.9)
    REST, O = dict(P(0, 0, 0), **L()), {"body": [0, 0]}
    def on(b, h, w, lag=0, y=0):      # standing on the rock: the body turns about its hips and the claws stay where they grip
        r = math.radians(-b); x0, y0 = 328 - 396, 512 - 462
        nx, ny = x0 * math.cos(r) - y0 * math.sin(r), x0 * math.sin(r) + y0 * math.cos(r)
        return dict(b=dict(P(b, h, w, lag), **L(-b)), s={"body": [round(nx - x0, 1), round(y0 - ny + y, 1)]})
    MOUTH, CLAW = (262, 282), (300, 590)
    plume = lambda t, n=8, a=(430, 300): bits(t, "body", a, "3f4a57", n, 0.8, (-0.4, -0.6))
    s.move("Call the Brood", "call_", 2.3, [K(0.18, "io", **on(5, 10, -14, 4)), K(0.36, "io", **on(-9, -22, 34, -8)), K(0.44, "out", **on(-12, -28, 42, -10)), K(0.79, "lin", **on(-11, -27, 40, -9)), K(0.97, "io", b=REST, s=O)],
        [*[cue("breath", round(0.42 + 0.06 * i, 3), "head", MOUTH, size=90 + 14 * i, way=[0.8, -0.8], go=170) for i in range(5)], cue("gust", 0.42, "body", (400, 300), size=320, n=10), plume(0.42), cue("light", 0.56, "body", (380, 120), size=700, e="lightning", hard=1.8, **{"for": 0.4}), cue("shake", 0.44, size=3)], impact=0.56, fx="rouse", top=0.16)
    # up, folded, and she is the thing that falls
    s.move("Dive from the Storm", "dive", 2.2, [K(0.14, "io", b=dict(P(6, 8, -18, 6), **L(0, 10)), s={"body": [-6, 22]}), K(0.28, "out", b=dict(P(-14, -4, 36, -10), **L(20, -30)), s={"body": [-10, -130]}), K(0.38, "lin", b=dict(P(-12, 2, 44, -8), **L(24, -40)), s={"body": [-4, -160]}), K(0.50, "in", b=dict(P(26, -14, -40, -14), **L(-46, 30)), s={"body": [300, -20]}), K(0.55, "out", b=dict(P(12, -8, 30, 10), **L(-40, 20)), s={"body": [310, 0]}), K(0.68, "io", b=dict(P(-10, 4, -30, 6), **L(10, -20)), s={"body": [170, -120]}), K(0.80, "io", b=dict(P(-6, 2, 30, -6), **L(0, 0)), s={"body": [20, -50]}), K(0.90, "in", b=dict(P(4, 4, -10, 0), **L()), s={"body": [0, 8]}), K(0.97, "io", b=REST, s=O)],
        [plume(0.20, 10), cue("gust", 0.16, "rock", (380, 620), size=260, n=9), cue("arc", 0.30, "body", (250, 160), till=0.50, every=0.04, to=[500, 180], to_on="body", w=1.4), cue("gust", 0.48, "foe", (40, -120), size=340, n=16, hard=1.8, way=[1, 0.5]), at(0.49, send("lightning", "body", CLAW, 0.03, hard=1.4, last=True)), blood(0.515, -110, 190, (0.8, -0.5)), cue("light", 0.515, "foe", (0, -110), size=760, e="lightning", hard=3.0, **{"for": 0.35}), *thud(0.515, 220, 6, 9), bits(0.52, "foe", (0, -120), "3f4a57", 12, 1.1), cue("dust", 0.90, "rock", (380, 600), size=150)], impact=0.515, fx="burst", stand=True, big=True, over=[0.44, 0.66], **NO)
    scr = [K(round(0.46 + 0.03 * i, 3), "lin", **on(13 + (1 if i % 2 else -1), -16 + (3 if i % 2 else -3), -24 + (4 if i % 2 else -4), -8)) for i in range(8)]
    s.move("Screech", "screech", 2.1, [K(0.18, "io", **on(-5, 6, 16, -4)), K(0.34, "io", **on(-10, 10, 30, -8)), K(0.42, "snap", **on(13, -18, -24, -10))] + scr + [K(0.78, "io", **on(12, -14, -20, -6)), K(0.96, "io", b=REST, s=O)],
        [cue("drawn", 0.24, "head", MOUTH, size=90, n=8, hard=0.6), *[cue("breath", round(0.42 + 0.03 * i, 3), "head", MOUTH, size=80 + 12 * i, way=[1, 0.05], go=260, **{"for": 0.7}) for i in range(8)], at(0.43, send("gust", "head", MOUTH, 0.22, of="cold", hard=1.6)), cue("shake", 0.43, size=7, **{"for": 0.6})], impact=0.56, fx="hex_all", top=0.16)
    s.move("Talons", "talons", 1.7, [K(0.16, "io", b=dict(P(5, 6, -14, 4), **L(0, 6)), s={"body": [-4, 16]}), K(0.32, "io", b=dict(P(-16, 6, 34, -8), **L(10, -20)), s={"body": [-20, -70]}), K(0.40, "lin", b=dict(P(-18, 6, 38, -8), **L(12, -24)), s={"body": [-22, -78]}), K(0.50, "in", b=dict(P(-26, 16, 20, 16), **L(-58, 40)), s={"body": [200, -60]}), K(0.55, "snap", b=dict(P(-20, 12, -12, 10), **L(-50, 62)), s={"body": [206, -44]}), K(0.66, "io", b=dict(P(-10, 6, 32, -10), **L(-10, 10)), s={"body": [110, -90]}), K(0.82, "io", b=dict(P(2, 2, -12, 2), **L()), s={"body": [6, -10]}), K(0.96, "io", b=REST, s=O)],
        [cue("gust", 0.30, "body", (400, 400), size=260, n=9), plume(0.50, 9), cue("gust", 0.49, "foe", (20, -110), size=230, n=8, hard=1.2), blood(0.505, -130, 140, (0.9, 0.1)), blood(0.515, -110, 130, (0.9, 0.3)), blood(0.525, -90, 120, (0.8, 0.5)), cue("shake", 0.505, size=6)], impact=0.505, fx="melee", stand=True, over=[0.44, 0.64], **NO)
    return s.d


def kings_hawk():
    """It is hooded, belled and tied, and it has never lost a hunt. Rules: blind: it turns its head to hear; it goes to the end of the leash and the leash brings it back; the block never moves. Fault to expect: a hawk that
    is free."""
    s = Foe("kings_hawk", runs=False)
    P = lambda b, h, w, lag=0, t=0, l=0, **k: dict(dict(body=b, head=h, tail=t, leg_n=l, leg_f=l * 0.8), **wings(w * 0.62, lag * 0.4, outer=0.10), **k)
    REST, O = P(0, 0, 0), {"body": [0, 0]}
    BEAK, TALON = (140, 290), (178, 400)
    down = lambda t, n=7: bits(t, "body", (200, 330), "8d8f86", n, 0.6, (-0.3, -0.7))
    bell = lambda t: cue("sparks", t, "leg_n", TALON, n=2, hard=0.2)
    s.move("Bate to the Leash", "bate", 1.9, [K(0.12, "snap", b=P(2, 16, 4)), K(0.20, "lin", b=P(2, 16, 4)), K(0.32, "io", b=P(-10, 8, 46, -10), s={"body": [-8, 10]}), K(0.40, "lin", b=P(-11, 8, 52, -12), s={"body": [-9, 11]}), K(0.49, "in", b=P(34, -18, -20, -14, -10, -30), s={"body": [190, -54]}), K(0.54, "snap", b=P(20, -8, 46, 16, 0, -24), s={"body": [196, -44]}), K(0.62, "io", b=P(-16, 8, 30, 6, 6, 10), s={"body": [104, -58]}), K(0.72, "io", b=P(-18, 10, 56, -6, 0, 14), s={"body": [22, -34]}), K(0.79, "in", b=P(6, 8, -6, 0), s={"body": [0, 9]}), K(0.86, "out", b=P(-2, 0, 6), s={"body": [0, 0]}), K(0.96, "io", b=REST, s=O)],
        [bell(0.14), down(0.34), at(0.45, send("tether", "block", (182, 410), 0.06, of="thread", hold=0.08, home=0.14, hard=1.6)), cue("gust", 0.49, "foe", (20, -110), size=230, n=9), blood(0.505, -125, 150, (0.9, -0.1)), cue("splash", 0.51, "foe", (0, -110), size=90, wet="venom"), cue("shake", 0.505, size=5), down(0.55, 9), bell(0.56), bell(0.74), cue("dust", 0.72, "floor", size=90)], impact=0.505, fx="pierce", stand=True, over=[0.42, 0.62], **NO)
    s.move("Swollen Talons", "talons", 1.8, [K(0.14, "io", b=P(4, 6, 10), s={"body": [0, 8]}), K(0.30, "out", b=P(-22, 14, 56, -14, 0, -20), s={"body": [10, -70]}), K(0.40, "lin", b=P(-26, 16, 62, -14, 0, -34), s={"body": [24, -86]}), K(0.50, "in", b=P(-34, 22, 30, 20, 0, -56), s={"body": [176, -30]}), K(0.55, "snap", b=P(-26, 16, -10, 10, 0, -40), s={"body": [180, -14]}), K(0.66, "io", b=P(-8, 6, 50, -12), s={"body": [96, -74]}), K(0.77, "io", b=P(-14, 6, 58, -6, 0, 14), s={"body": [20, -36]}), K(0.84, "in", b=P(6, 8, -6), s={"body": [0, 9]}), K(0.90, "out", b=P(-1, 0, 4), s={"body": [0, 0]}), K(0.96, "io", b=REST, s=O)],
        [bell(0.16), down(0.26), cue("gust", 0.28, "body", (180, 400), size=150, n=6), blood(0.505, -120, 130, (0.9, 0.2)), blood(0.52, -100, 130, (0.8, 0.5)), *thud(0.505, 130, 4, 5), down(0.53, 8), bell(0.55)], impact=0.505, fx="melee", stand=True, over=[0.44, 0.64], **NO)
    # wings out over what is its own, head down, and a hiss
    s.move("Mantle", "mantle", 1.9, [K(0.16, "io", b=P(-4, -6, 10), s={"body": [0, -4]}), K(0.34, "io", b=P(8, 16, 54, -24), s={"body": [0, 4]}), K(0.42, "in", b=P(12, 28, 62, -44), s={"body": [2, 12]}), K(0.50, "out", b=P(11, 26, 60, -42), s={"body": [2, 10]}), K(0.79, "lin", b=P(11, 27, 60, -42), s={"body": [2, 11]}), K(0.96, "io", b=REST, s=O)],
        [cue("gust", 0.40, "floor", (0, -60), size=200, n=8), down(0.42), cue("breath", 0.50, "head", BEAK, till=0.66, every=0.05, size=40, way=[1, 0.2], go=70), cue("dust", 0.42, "floor", size=140), bell(0.42)], impact=0.43, fx="ward", top=0.16)
    return s.d


def putto():
    """It is a child in gold and it does not miss, because it does not look. Rules: it bobs; each arrow pushes it back; it enjoys it. Fault to expect: an archer with feet."""
    s = Foe("putto", dyn={"drape": {"g": 0.3, "max": 10.0}, "quiver": {"g": 0.2, "max": 5.0}})
    W = lambda a: dict(wing_n_1=a, wing_f_1=a, wing_n_2=a * 0.6, wing_f_2=a * 0.6)
    LEGS = lambda a, b: dict(thigh_n=a, thigh_f=a * 0.7, shin_n=b, shin_f=b * 0.8)
    def P(t, h, f=None, n=None, w=0, l=(0, 0), **k):
        q = dict(B(t, h), **W(w), **LEGS(*l))
        q = s.to(q, "f", f) if f else q
        q = s.to(q, "n", n) if n else q
        for side in "fn": q[f"hand_{side}"] = round(-0.8 * (q.get("torso", 0) + q.get(f"upperarm_{side}", 0) + q.get(f"forearm_{side}", 0)), 1)
        return dict(q, **k)
    REST = dict(P(0, 0), **ZERO)
    s.d["idle"] = {"dur": 1.3, "loop": True, "keys": [      # down with the wings and up goes he; up with them and he sinks a little (it was the other way about)
        K(0.0, "io", off=[0, 2], b=dict(W(18), **LEGS(0, 0), torso=0, head=0)), K(0.42, "in", off=[0, -13], b=dict(W(-16), **LEGS(-5, 7), torso=1.5, head=-2)), K(0.60, "io", off=[0, -15], b=dict(W(-10), **LEGS(-4, 6), torso=1, head=-1))]}
    DX, DY = 78, -5
    TIP = (72, 182); ON = lambda f, pull=0: (f, (f[0] + DX + pull, f[1] + DY))      # both hands as drawn, the arrow lies between them
    dart = lambda t, secs, big=0.9: at(t, send("hurl", "hand_f", TIP, secs, col="c9a23a", n=1, high=8.0, big=big, long=4.5, last=True))
    s.move("Loosed Arrow", "loose", 2.0, [K(0.16, "io", b=P(4, 8, *ON((112, 206)), -14), off=[0, 8]), K(0.34, "io", b=P(-7, -6, *ON((96, 188), 8), 22, (14, -20)), off=[-10, -22]), K(0.47, "lin", b=P(-8, -6, *ON((94, 188), 12), 26, (16, -24)), off=[-12, -28]), K(0.505, "snap", b=P(-4, -8, (88, 166), (252, 196), -20, (-20, 20)), off=[-30, -24]), K(0.62, "out", b=P(-13, -12, (94, 176), (254, 214), 14, (-30, 30)), off=[-46, -14]), K(0.79, "lin", b=P(-10, -10, (96, 178), (250, 214), -10, (-24, 24)), off=[-40, -4]), K(0.96, "io", b=REST, off=[0, 0])],
        [cue("embers", 0.34, "hand_f", TIP, till=0.49, every=0.03, n=2, hard=0.4), cue("light", 0.46, "hand_f", TIP, size=300, e="void", hard=1.9, **{"for": 0.4}), dart(0.505, 0.11, 1.1), cue("light", 0.565, "foe", (0, -120), size=600, e="lightning", hard=2.8, **{"for": 0.35}), cue("arc", 0.565, "foe", (-50, -200), to=[50, -70], to_on="foe", w=2.2, **{"for": 0.25}), blood(0.565, -120, 130, (-0.5, -0.4)), cue("shake", 0.565, size=6)], impact=0.565, fx="pierce", stand=True, hide=[[0.505, 0.90, ["55_arrow", "52_string"]]], **NO)
    # three little ones, hardly drawn, and a hop back for each
    shots = [k for i, t in enumerate((0.26, 0.40, 0.54)) for k in (K(t - 0.06, "io", b=P(2, 4, *ON((100, 196 - 10 * i), 4), 16, (6, -8)), off=[-8 * i, -12]), K(t, "snap", b=P(-3, -4, (98, 190 - 10 * i), (216, 204), -18, (-10, 12)), off=[-8 * i - 10, 2]))]
    s.move("Little Bow", "little", 1.9, shots + [K(0.66, "io", b=P(8, 14, (118, 226), (176, 222), 12, (-20, 30)), off=[-22, -6]), K(0.79, "lin", b=P(8, 13, (118, 226), (176, 222), -10, (-20, 30)), off=[-20, 2]), K(0.96, "io", b=REST, off=[0, 0])],
        [q for t in (0.26, 0.40, 0.54) for q in (dart(t, 0.09, 0.6), blood(t + 0.05, -110, 60, (-0.4, -0.5)), cue("sparks", t + 0.05, "foe", (0, -110), n=4))] + [cue("shake", 0.59, size=3)], impact=0.31, hits=[0.31, 0.45, 0.59], fx="pierce", stand=True, hide=[[0.26, 0.335, ["55_arrow", "52_string"]], [0.40, 0.475, ["55_arrow", "52_string"]], [0.54, 0.90, ["55_arrow", "52_string"]]], **NO)
    s.move("Bob Away", "bob", 1.8, [K(0.14, "io", b=P(6, 8, (116, 214), (176, 214), -18, (10, -10)), off=[0, 16]), K(0.26, "out", b=P(-14, -12, (128, 228), (206, 236), 30, (40, -50)), off=[-50, -50]), K(0.38, "io", b=P(-10, 4, (126, 228), (204, 236), -20, (34, -40)), off=[-84, -34]), K(0.50, "io", b=P(-15, -14, (130, 236), (212, 240), 26, (46, -60)), off=[-96, -62]), K(0.64, "io", b=P(-13, 2, (128, 234), (210, 240), -18, (40, -50)), off=[-94, -44]), K(0.79, "io", b=P(-14, -10, (130, 236), (212, 240), 24, (44, -56)), off=[-92, -58]), K(0.97, "io", b=REST, off=[0, 0])],
        [cue("gust", 0.20, "torso", (210, 200), size=150, n=7), bits(0.24, "torso", (230, 150), "d9b23a", 6, 0.5, (0.6, -0.3)), cue("dust", 0.24, "floor", size=90)], impact=0.34, fx="ward", top=0.12, hide=[[0.06, 0.90, ["55_arrow", "52_string"]]])
    return s.d


def aurora_moth():
    """It has come to the only light in the room. Rules: four wings, never together: the hind ones are a beat late; it does not fly straight; it weighs nothing and the dust does the harm. Fault to expect: a butterfly."""
    s = Foe("aurora_moth")
    P = lambda b, fn, hn=None, h=0, l=0, **k: dict(dict(body=b, head=h, abdomen=-b * 0.5 + l, legs=-b * 0.4, wing_fn=fn, wing_ff=-fn * 0.9, wing_hn=(fn * 0.7 if hn is None else hn), wing_hf=-(fn * 0.7 if hn is None else hn)), **k)
    REST = P(0, 0)
    FACE, WING = (140, 250), (270, 170)
    dust = lambda t, till, a=WING, on="wing_fn", z=90, way=(1, 0.3): cue("breath", t, on, a, till=till, every=0.03, size=z, way=list(way), go=90, col="a9e6cf")
    beat = lambda ts, b, x=0: [k for i, t in enumerate(ts) for k in (K(t - 0.05, "io", b=P(b - 3, 26, 10, -4), off=[x * i, 4]), K(t, "snap", b=P(b + 4, -34, -14, 5), off=[x * i + 4, -18]))]
    s.move("Aurora Dust", "dust_", 2.3, [K(0.14, "io", b=P(-6, 14, 20), off=[0, 10])] + beat((0.26, 0.38, 0.50), 16) + [K(0.66, "io", b=P(22, 30, 34, 10), off=[10, -30]), K(0.79, "lin", b=P(22, 26, 30, 10), off=[10, -26]), K(0.97, "io", b=REST, off=[0, 0])],
        [dust(0.22, 0.66), dust(0.24, 0.66, (280, 340), "wing_hn", 80), *[cue("gust", t, "body", (150, 260), size=190, n=6, way=[1, 0.3]) for t in (0.26, 0.38, 0.50)], at(0.40, send("gust", "body", (130, 260), 0.30, of="spores", hard=1.3)), cue("light", 0.50, "body", (170, 250), size=560, e="frost", hard=1.7, **{"for": 0.6})], impact=0.64, fx="hex_all", top=0.14)
    s.move("Dazzling Beat", "dazzle", 2.0, [K(0.16, "io", b=P(6, -20, -24, 6), off=[0, 8]), K(0.34, "io", b=P(10, -58, -26, 10), off=[-8, -18]), K(0.46, "lin", b=P(10, -62, -28, 10), off=[-8, -20]), K(0.52, "snap", b=P(-22, 22, 40, -14), off=[10, -44]), K(0.79, "lin", b=P(-22, 24, 42, -14), off=[10, -46]), K(0.97, "io", b=REST, off=[0, 0])],
        [cue("light", 0.52, "body", (180, 240), size=1100, e="frost", hard=3.6, **{"for": 0.5}), dust(0.52, 0.64, z=130), at(0.52, send("gust", "body", (150, 240), 0.10, of="void", hard=0.7, last=True)), cue("light", 0.56, "foe", (0, -130), size=420, e="frost", hard=2.6, **{"for": 0.4}), cue("shake", 0.52, size=3)], impact=0.56, fx="hex", top=0.16)
    import random
    rnd = random.Random(7); path = [(-30, -40), (14, -66), (-54, -30), (-20, -78), (-60, -58), (-44, -46)]
    s.move("Flutter", "flutter", 1.9, [K(0.10, "io", b=P(4, -12), off=[0, 8])] + [k for i, (x, y) in enumerate(path) for k in (K(round(0.17 + 0.10 * i, 3), "io", b=P(rnd.uniform(-14, 14), 30, 6), off=[x * 0.7, y * 0.8 + 10]), K(round(0.22 + 0.10 * i, 3), "snap", b=P(rnd.uniform(-20, 20), -30, -8), off=[x, y]))] + [K(0.97, "io", b=REST, off=[0, 0])],
        [dust(0.18, 0.66, z=60, way=(0, 1)), cue("gust", 0.22, "floor", (0, -60), size=130, n=5)], impact=0.40, fx="ward", top=0.10)
    return s.d


def belfry_bats():
    """Somebody rang the bell. Rules: it is one animal made of twelve, and there is a hole in the middle of it; no two turn at the same moment; where it goes it goes as a rope. Fault to expect: a picture of bats sliding about."""
    s = Foe("belfry_bats", runs=False)
    import json, os
    J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/rigs_li/belfry_bats.json")))["bones"]
    BAT = [f"bat_{i}" for i in range(1, 12)]; C = (180, 250)
    at0 = {b: J[b]["pivot"] for b in BAT}
    turn = {b: math.atan2(at0[b][1] - C[1], at0[b][0] - C[0]) for b in BAT}
    flap = lambda b, t, k=16: round(k * math.sin(t * 60 + 1.9 * BAT.index(b)), 1)
    REST, O = {b: 0 for b in BAT}, {b: [0, 0] for b in BAT}
    def ring(t, a, squash=1.0, dx=0, dy=0, tilt=1.0):      # all of it turned about the middle by a degrees
        r = math.radians(a); S = {}
        for b in BAT:
            x, y = at0[b][0] - C[0], at0[b][1] - C[1]
            nx, ny = (x * math.cos(r) + y * math.sin(r)) * squash, (-x * math.sin(r) + y * math.cos(r)) * squash
            S[b] = [round(-(nx - x) + dx, 1), round(ny - y + dy, 1)]
        return S
    tips = [cue("dust", 0.1, "floor", size=100)]
    spin = [K(round(0.10 + 0.03 * i, 3), "lin", b={b: flap(b, 0.03 * i, 12) for b in BAT}, s=ring(0, 22 * i, 1.0 - 0.02 * min(i, 10), 0, -2 * i)) for i in range(1, 10)]
    # the rope: each goes by the same way, one behind the other, over the line, and the hole in the middle closes on somebody
    order = sorted(BAT, key=lambda b: at0[b][0]); keys = []
    for i in range(15):
        u = i / 14.0; t = round(0.40 + 0.46 * u, 3); S, R_ = {}, {}
        for n, b in enumerate(order):
            v = min(max((u - 0.030 * n) / 0.64, 0.0), 1.0); go = math.sin(v * math.pi)      # out and back
            x0, y0 = ring(0, 198, 0.82, 0, -18)[b]; f = 1 - min(v * 4, 1) if v < 0.5 else min(max((v - 0.75) * 4, 0), 1)
            if v >= 0.5:      # home by the ring: each comes in at the top and goes round to its own place
                w = (v - 0.5) * 2; X, Y = ring(0, 198 + 162 * w, 0.95, 0, -14 * (1 - w))[b]; go = math.cos(w * math.pi / 2) ** 1.4
                S[b] = [round(X * (1 - go) + go * 330, 1), round(Y * (1 - go) - go * (at0[b][1] - 300) * 0.75, 1)]; R_[b] = flap(b, t, 14); continue
            S[b] = [round(x0 * f * (1 if v < 0.5 else 0) + go * (330 - 0.55 * (C[0] - at0[b][0]) * -1), 1), round(y0 * f * (1 if v < 0.5 else 0) - go * (at0[b][1] - 300) * 0.75 + 70 * math.sin(v * 2 * math.pi), 1)]
            R_[b] = round(flap(b, t, 14) - 20 * math.cos(v * math.pi) * go, 1)
        keys.append(K(t, "lin", b=R_, s=S))
    s.move("The Swirl Dives", "dive", 2.4, [K(0.06, "io", b={b: flap(b, 0.0, 8) for b in BAT}, s=ring(0, 8))] + spin + keys + [K(0.97, "io", b=REST, s=O)],
        [cue("gust", 0.30, "floor", (0, -180), size=260, n=10), cue("embers", 0.40, "bat_4", tuple(at0["bat_4"]), till=0.60, every=0.03, n=2, hard=0.4)] + [blood(round(0.53 + 0.025 * i, 3), -70 - 22 * (i % 4), 70, (0.9 if i % 2 else -0.6, -0.3)) for i in range(5)] + [cue("flame", 0.56, "foe", (0, -40), till=0.68, every=0.04, size=70, black=True), cue("gust", 0.55, "foe", (0, -110), size=230, n=9), cue("shake", 0.55, size=5)], impact=0.55, hits=[0.55, 0.60, 0.65], fx="melee", stand=True, over=[0.44, 0.80], **NO)
    wide = [K(round(0.12 + 0.05 * i, 3), "lin", b={b: flap(b, 0.05 * i) for b in BAT}, s=ring(0, 34 * i, 1.0 + 0.03 * min(i, 6), 4 * min(i, 6), -5 * min(i, 6))) for i in range(1, 11)]
    s.move("Shrieking Swirl", "swirl", 2.4, [K(0.08, "io", b={b: flap(b, 0.0, 8) for b in BAT}, s=ring(0, 12))] + wide + [K(0.72, "lin", b={b: flap(b, 0.7) for b in BAT}, s=ring(0, 360, 1.06, 6, -12)), K(0.97, "io", b=REST, s={b: [0, 0] for b in BAT})],
        [*[cue("breath", round(0.24 + 0.05 * i, 3), "bat_1", tuple(at0["bat_1"]), size=70, way=[1, 0], go=200, **{"for": 0.6}) for i in range(8)], cue("gust", 0.40, "floor", (0, -200), till=0.62, every=0.05, size=300, n=5), at(0.42, send("gust", "floor", (40, -220), 0.24, of="void", hard=1.3)), at(0.50, send("fire", "floor", (60, -200), 0.16, hard=0.9, black=True)), cue("shake", 0.40, size=4, **{"for": 0.7})], impact=0.60, fx="burst", stand=True, big=True, **NO)
    return s.d


NEW = {f.__name__: f for f in (harpy_matron, kings_hawk, putto, aurora_moth, belfry_bats)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
