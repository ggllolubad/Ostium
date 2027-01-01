#!/usr/bin/env python3
"""The drifting ones and the rest of the flying ones, each move its own (2026-12-31). Drifting: nothing carries it, so nothing stops it either; it starts late, goes past where it meant to and comes back; cloth and
trails arrive after the body. The hem sinks or lifts, never lands. Words as in revamp_common.py.   python3 tools/anim/revamp_drifting.py [foe ...]"""
import math, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import B, ZERO, at
from revamp_flying import wings

AIR = lambda REST, t=0.97, **k: K(t, "io", b=REST, off=[0, 0], **k)


def steam_nymph():
    """She is only there while it is hot. Rules: the breath comes first and she follows it; her hands open, they never close; the long end of her is always somewhere else. Fault to expect: a lady standing in the air."""
    s = Foe("steam_nymph", runs=False, dyn={"veil": {"g": 0.25, "max": 12.0}, "trail_1": {"g": 0.1, "max": 9.0}, "trail_2": {"g": 0.1, "max": 12.0}})
    def P(t, h, f=None, n=None, tr=0, **k):
        q = dict(B(t, h), trail_1=tr, trail_2=tr * 0.8, pelvis=0); q = s.to(q, "f", f) if f else q
        return dict(s.to(q, "n", n) if n else q, **k)
    REST, MOUTH = dict(P(0, 0), **ZERO), (128, 122)
    fog = lambda t, till, on, a, z=90, way=(1, 0), go=120: cue("steam", t, on, a, till=till, every=0.03, size=z, way=list(way), go=go)
    # it is drawn over them like a sheet: both hands up, and down to the sides
    s.move("Veil of Steam", "veil_", 2.3, [K(0.16, "io", b=P(14, 14, (120, 262), (150, 262), -10), off=[6, 14]), K(0.40, "io", b=P(-14, -14, (96, 96), (262, 104), 14), off=[-6, -34]), K(0.48, "lin", b=P(-14, -14, (94, 92), (266, 100), 15), off=[-6, -38]), K(0.62, "io", b=P(4, 8, (72, 226), (264, 232), -6), off=[0, 2]), K(0.80, "lin", b=P(4, 9, (70, 230), (266, 236), -8), off=[0, 4]), AIR(REST)],
        [fog(0.22, 0.48, "hand_f", (65, 191), 70, (0, -1), 60), fog(0.24, 0.48, "hand_n", (180, 202), 70, (0, -1), 60), fog(0.48, 0.72, "floor", (-60, -40), 170, (-1, -0.2), 190), fog(0.50, 0.72, "floor", (60, -40), 170, (1, -0.2), 190)], impact=0.52, fx="ward", top=0.14)
    # one long breath, and there is less of her after it
    s.move("Sigh", "sigh", 2.3, [K(0.20, "io", b=P(-15, -14, (84, 236), (190, 178), 10), off=[-14, -24]), K(0.36, "lin", b=P(-16, -14, (84, 238), (192, 176), 12), off=[-16, -28]), K(0.58, "io", b=P(20, 10, (94, 290), (134, 268), -22), off=[14, 16]), K(0.80, "lin", b=P(21, 12, (94, 294), (132, 272), -24), off=[14, 20]), AIR(REST)],
        [cue("drawn", 0.22, "head", MOUTH, size=70, n=6, hard=0.4), *[cue("breath", round(0.38 + 0.03 * i, 3), "head", MOUTH, size=70 + 13 * i, way=[1, 0.15], go=240, **{"for": 0.8}) for i in range(9)], at(0.44, send("gust", "head", MOUTH, 0.20, of="steam", hard=0.9))], impact=0.60, fx="hex", top=0.16, **NO)
    # a kettle does this
    s.move("Scalding Breath", "scald", 1.9, [K(0.18, "io", b=P(-10, -8, (86, 206), (214, 220), 8), off=[-22, -8]), K(0.40, "io", b=P(-17, -14, (92, 222), (226, 236), 18), off=[-46, -18]), K(0.47, "lin", b=P(-17, -14, (92, 224), (226, 238), 19), off=[-48, -18]), K(0.53, "snap", b=P(17, -12, (116, 234), (252, 234), -28), off=[24, 4]), K(0.74, "lin", b=P(16, -12, (116, 236), (252, 236), -26), off=[22, 4]), AIR(REST)],
        [cue("drawn", 0.24, "head", MOUTH, size=110, n=12, hard=0.8), cue("embers", 0.40, "head", MOUTH, till=0.50, every=0.03, n=3), *[cue("steam", round(0.51 + 0.02 * i, 3), "head", MOUTH, size=90 + 16 * i, way=[1, 0.05], go=330) for i in range(8)], at(0.51, send("fire", "head", MOUTH, 0.10, hard=1.0, last=True)), cue("steam", 0.60, "foe", (0, -110), till=0.72, every=0.03, size=170, go=90), cue("light", 0.60, "foe", (0, -110), size=340, e="fire", hard=1.5, **{"for": 0.3}), cue("shake", 0.60, size=5)], impact=0.60, fx="fire", stand=True, **NO)
    # she was there
    s.move("Drift", "drift_", 2.0, [K(0.12, "io", b=P(8, 10, (88, 232), (180, 236), 6), off=[10, 6]), K(0.30, "io", b=P(-16, 8, (84, 220), (178, 246), 30), off=[-90, -30]), K(0.46, "io", b=P(-15, -14, (98, 236), (252, 220), 34), off=[-140, -44]), K(0.78, "lin", b=P(-14, -12, (98, 238), (252, 224), 26), off=[-132, -34]), AIR(REST, 0.98)],
        [fog(0.14, 0.40, "pelvis", (190, 300), 120, (-0.4, -0.5), 60), fog(0.20, 0.36, "trail_2", (210, 400), 100, (-1, 0), 60), cue("breath", 0.16, "torso", (180, 200), till=0.44, every=0.03, size=100, way=[-1, 0], go=30)], impact=0.36, fx="ward", top=0.12)
    return s.d


def steam_wraith():
    """It comes up through a crack and the crack is as far as it goes. Rules: the foot of it stays on the vent (the crack and the column are one drawing, so the column never turns; the hips do); it leans, and it is longer than you thought; its hands shake. Fault to expect: a ghost that flies."""
    s = Foe("steam_wraith", runs=False, dyn={"wisp_1": {"g": 0.0, "max": 9.0}, "wisp_2": {"g": 0.0, "max": 9.0}, "wisp_3": {"g": 0.0, "max": 9.0}})
    def P(c, t, h, f=None, n=None, w=0, **k):
        q = dict(B(t, h), pelvis=c * 0.8, wisp_1=w, wisp_2=w * 0.8, wisp_3=w * 0.6); q = s.to(q, "f", f) if f else q
        return dict(s.to(q, "n", n) if n else q, **k)
    REST, MOUTH, O = dict(P(0, 0, 0), **ZERO), (142, 172), [0, 0]
    vent = lambda t, till, z=120, go=150: cue("steam", t, "floor", (0, -10), till=till, every=0.03, size=z, way=[0, -1], go=go)
    END_ = K(0.97, "io", b=REST, s={"pelvis": O})
    s.move("Scalding Embrace", "embrace", 2.1, [K(0.18, "io", b=P(-4, -8, 4, (112, 196), (128, 262), 10)), K(0.38, "io", b=P(-9, -17, -6, (96, 112), (262, 130), 26)), K(0.45, "lin", b=P(-9, -18, -6, (94, 110), (266, 128), 28)), K(0.53, "in", b=P(22, 24, -8, (-20, 226), (10, 262), -24)), K(0.58, "io", b=P(25, 27, 4, (4, 300), (26, 322), -28)), K(0.76, "lin", b=P(25, 27, 5, (6, 304), (28, 326), -26)), END_],
        [vent(0.20, 0.46), vent(0.50, 0.60, 180, 200), cue("steam", 0.53, "foe", (0, -120), till=0.74, every=0.025, size=180, way=[0, -1], go=70), cue("flame", 0.55, "foe", (0, -60), till=0.68, every=0.04, size=70), cue("light", 0.54, "foe", (0, -110), size=480, e="fire", hard=2.0, **{"for": 0.5}), cue("shake", 0.54, size=6)], impact=0.54, fx="fire", stand=True, over=[0.46, 0.76], **NO)
    # from further down than the crack
    s.move("Breath of the Deep Ice", "deep", 2.3, [K(0.20, "io", b=P(3, 20, 14, (120, 300), (134, 322), -12), s={"pelvis": [0, 30]}), K(0.40, "io", b=P(-6, -18, -16, (150, 250), (196, 272), 20), s={"pelvis": O}), K(0.47, "lin", b=P(-6, -19, -16, (152, 250), (198, 272), 22)), K(0.53, "snap", b=P(9, 12, -14, (64, 262), (248, 300), -18)), K(0.78, "lin", b=P(10, 13, -14, (62, 264), (250, 302), -20)), END_],
        [cue("cold", 0.16, "floor", (0, -10), size=180), cue("drawn", 0.28, "head", MOUTH, size=120, n=12, hard=0.8), *[cue("cold", round(0.51 + 0.025 * i, 3), "head", MOUTH, size=90 + 14 * i, way=[1, 0.1], go=330) for i in range(9)], at(0.51, send("gust", "head", MOUTH, 0.12, of="cold", hard=1.8, last=True)), cue("chips", 0.62, "foe", (0, -100), n=12, hard=0.8), cue("light", 0.56, "foe", (0, -100), size=520, e="frost", hard=1.8, **{"for": 0.5}), cue("shake", 0.62, size=3)], impact=0.62, fx="hex", top=0.18, **NO)
    # down into its own steam
    s.move("Dissipate", "gone", 2.1, [K(0.14, "io", b=P(0, -8, -12, (104, 92), (160, 110), 10)), K(0.36, "in", b=P(-3, 16, 14, (112, 232), (146, 262), -16), s={"pelvis": [0, 84]}), K(0.50, "io", b=P(3, 17, 14, (108, 228), (142, 258), -10), s={"pelvis": [0, 96]}), K(0.76, "lin", b=P(-3, 16, 14, (110, 230), (144, 260), -14), s={"pelvis": [0, 95]}), K(0.97, "io", b=REST, s={"pelvis": O})],
        [vent(0.14, 0.60, 190, 190), vent(0.70, 0.86, 120, 140), cue("steam", 0.22, "floor", (-70, -20), till=0.5, every=0.05, size=130, way=[1, -0.2], go=120), cue("steam", 0.22, "floor", (70, -20), till=0.5, every=0.05, size=130, way=[-1, -0.2], go=120)], impact=0.38, fx="ward", top=0.12)
    return s.d


def weeping_nun():
    """She has been crying since the sea came in, and it has not helped. Rules: she gives the tears away one at a time; she never lifts her face further than she must; the hem stays where it is and she bends over it.
    Fault to expect: a caster who points."""
    s = Foe("weeping_nun", dyn={"veil": {"g": 0.3, "max": 7.0}, "rosary": "plumb", "tears": {"g": 0.3, "max": 6.0}}, gait={"glide": 1.0}, burrows=["skirt", "pelvis"])
    def P(t, h, f=None, n=None, **k):
        q = B(t, h, **k); q = s.to(q, "f", f) if f else q
        return s.to(q, "n", n) if n else q
    REST, EYE, CUP = dict(P(0, 0), **ZERO), (152, 200), (150, 262)
    END_ = K(0.97, "io", b=REST, pel=[0, 0], lean=0)
    drop = lambda t, on="tears", a=EYE, n=1, z=34: cue("drip", t, on, a, n=n, size=z, wet="water")
    s.move("Salt Tears", "salt_", 2.3, [K(0.20, "io", b=P(13, 14, (140, 242), (150, 248)), pel=[0, 6]), K(0.40, "lin", b=P(14, 14, (140, 240), (150, 246)), pel=[0, 6]), K(0.54, "io", b=P(-4, -4, (92, 218), (172, 268)), pel=[10, 0]), K(0.58, "snap", b=P(12, 4, (64, 272), (172, 270)), pel=[14, 4]), K(0.79, "lin", b=P(12, 4, (64, 276), (172, 270)), pel=[14, 4]), END_],
        [drop(0.20), drop(0.28), drop(0.36), cue("light", 0.40, "hand_f", CUP, size=220, e="water", hard=1.2, **{"for": 0.5}), cue("splash", 0.58, "hand_f", CUP, size=90, way=[0.6, -0.6]), cue("crown", 0.62, "foe", (0, 6), size=130), cue("light", 0.62, "foe", (0, -90), size=340, e="water", hard=1.2, **{"for": 0.5})], impact=0.60, fx="heal", top=0.16)
    # both hands from her face, and the floor comes up with it
    s.move("Tide of Tears", "tide", 2.5, [K(0.18, "io", b=P(14, 12, (128, 262), (136, 270)), pel=[0, 6]), K(0.38, "lin", b=P(17, 12, (124, 268), (132, 276)), pel=[0, 7]), K(0.54, "io", b=P(-15, -14, (84, 268), (122, 300)), pel=[0, -2]), K(0.79, "lin", b=P(-15, -14, (82, 266), (120, 298)), pel=[0, -2]), END_],
        [*[drop(round(0.18 + 0.04 * i, 3), n=2) for i in range(6)], cue("crown", 0.50, "floor", (0, 4), size=200), cue("splash", 0.52, "floor", (-60, -6), size=170, way=[0.7, -1]), cue("splash", 0.54, "floor", (60, -6), size=170, way=[-0.7, -1]), cue("crown", 0.62, "floor", (0, 4), size=330), cue("light", 0.54, "floor", (0, -60), size=700, e="water", hard=1.3, **{"for": 0.7})], impact=0.56, fx="heal", top=0.14)
    # on the forehead, as one does
    s.move("Brine Kiss", "kiss", 2.0, [K(0.16, "io", b=P(8, 10, (132, 258), (160, 262)), pel=[-3, 5]), K(0.34, "io", b=P(-10, -8, (120, 244), (152, 268)), pel=[-5, 0], lean=-2), K(0.43, "lin", b=P(-11, -8, (118, 242), (150, 266)), pel=[-6, 0], lean=-2), K(0.53, "in", b=P(23, -8, (64, 262), (104, 284)), pel=[3, 3]), K(0.72, "lin", b=P(24, -7, (64, 266), (104, 288)), pel=[3, 3]), END_],
        [cue("splash", 0.53, "head", (146, 214), size=190, way=[1, 0.3]), cue("crown", 0.55, "foe", (0, 6), size=150), *[cue("drip", round(0.56 + 0.03 * i, 3), "foe", (-10 + 9 * i, -130), n=3, size=36, wet="water") for i in range(5)], blood(0.54, -130, 50, (0.3, 0.9)), cue("shake", 0.535, size=3)], hide=[[0.47, 0.88, ["@foot_f", "@shin_f", "@foot_n", "@shin_n"]]], impact=0.53, fx="crush", over=[0.46, 0.72], **NO)
    s.move("Bowed Head", "bowed", 2.1, [K(0.20, "io", b=P(-8, -8, (132, 262), (156, 268)), pel=[0, -2]), K(0.44, "io", b=P(36, 16, (150, 320), (158, 326)), pel=[0, 9], lean=1), K(0.79, "lin", b=P(37, 17, (150, 322), (158, 328)), pel=[0, 9], lean=1), END_],
        [drop(0.46), drop(0.58), drop(0.70), cue("crown", 0.50, "floor", (40, 4), size=70), cue("crown", 0.62, "floor", (40, 4), size=70)], impact=0.44, fx="ward", top=0.14)
    # the beads, once round, for one of them
    s.move("Warding Rite", "ward_", 2.2, [K(0.18, "io", b=P(6, 10, (140, 266), (128, 240)), pel=[0, 4]), K(0.34, "io", b=P(-4, 2, (146, 272), (112, 262)), pel=[-2, 0]), K(0.48, "io", b=P(4, 6, (150, 280), (92, 250)), pel=[4, 2]), K(0.60, "io", b=P(17, 2, (150, 296), (70, 286)), pel=[11, 5]), K(0.78, "lin", b=P(17, 2, (150, 296), (70, 282)), pel=[11, 5]), END_],
        [cue("light", 0.48, "hand_n", (155, 277), size=300, e="water", hard=1.4, **{"for": 0.6}), cue("drip", 0.36, "rosary", (160, 350), till=0.7, every=0.04, n=1, size=26, wet="water"), cue("crown", 0.60, "floor", (0, 4), size=180)], impact=0.58, fx="ward", top=0.16)
    return s.d


def weigher_of_souls():
    """It does not judge; it reads what the beam says. Rules: the beam is its arms and its arms are the beam; a pan falls and the other rises, always together, and the needle is late; it turns its face to the lighter one.
    Fault to expect: a man with a yoke."""
    s = Foe("weigher_of_souls", runs=False)
    def P(t, h, bar, w=0, nd=0):      # the beam's angle is to the floor, not to the back: the pans hang a hand's breadth over it
        q = B(t, h); return dict(q, bar=round(max(-12.5, min(9.5, bar)) - q['torso'], 1), needle=nd, wing_n=w, wing_f=-w)
    REST, N_, F_ = P(0, 0, 0), (979, 1000), (106, 940)
    END_ = K(0.97, "io", b=REST, s={"pan_n": [0, 0], "pan_f": [0, 0]})
    lit = lambda t, on, a, e="void", z=420, h=1.6, d=0.6: cue("light", t, on, a, size=z, e=e, hard=h, **{"for": d})
    # yours goes in the far pan. It goes down
    s.move("Weigh the Soul", "weigh", 2.4, [K(0.16, "io", b=P(0, 6, -7, 6, 4)), K(0.34, "io", b=P(-6, -6, -11, 14, -10)), K(0.44, "lin", b=P(-6, -6, -12, 15, -14)), K(0.53, "in", b=P(8, 14, 9.5, -8, 22)), K(0.60, "out", b=P(6, 13, 6, -4, -8)), K(0.79, "lin", b=P(6, 14, 8, -4, 5)), END_],
        [cue("drawn", 0.30, "foe", (0, -110), size=130, n=12, hard=0.9), cue("light", 0.34, "foe", (0, -110), size=300, e="void", hard=1.5, **{"for": 0.5}), lit(0.46, "pan_f", F_, "lightning"), cue("arc", 0.53, "pan_f", F_, till=0.62, every=0.03, to=[0, -110], to_on="foe", w=2.0), at(0.53, send("lightning", "pan_f", F_, 0.04, hard=1.3, last=True)), cue("shake", 0.55, size=7), cue("dust", 0.55, "floor", (430, -10), size=180)], impact=0.56, fx="hex", stand=True, **NO)
    # round it goes, and there is a pan at the end of each arm
    s.move("The Pans Swing", "pans", 2.2, [K(0.18, "io", b=dict(P(-6, 4, -8, 10, -6), chain_f=18, chain_n=14)), K(0.36, "io", b=dict(P(-11, 4, -13, 18, -12), chain_f=34, chain_n=26)), K(0.44, "lin", b=dict(P(-12, 4, -14, 18, -14), chain_f=37, chain_n=28)), K(0.53, "in", b=dict(P(14, -6, 9, -10, 16), chain_f=-58, chain_n=-40)), K(0.60, "out", b=dict(P(16, -4, 11, -8, 8), chain_f=-66, chain_n=-46)), K(0.74, "io", b=dict(P(6, 2, 4, -2, -6), chain_f=18, chain_n=14)), K(0.86, "io", b=dict(P(2, 0, 1, 0, 2), chain_f=-10, chain_n=-8)), K(0.97, "io", b=dict(REST, chain_f=0, chain_n=0))],
        [cue("gust", 0.50, "pan_f", F_, size=300, n=9), *thud(0.535, 260, 9, 9), cue("sparks", 0.535, "foe", (0, -90), n=14, way=[1, -0.3]), blood(0.54, -110, 130, (0.8, -0.3)), cue("dust", 0.55, "pan_n", N_, size=160)], impact=0.535, fx="crush", big=True, stand=True, over=[0.47, 0.66], **NO)
    # what was in the near pan. There is a great deal of it
    s.move("Ash of Souls", "ash_", 2.4, [K(0.18, "io", b=P(4, 8, 9, -6, 6)), K(0.36, "io", b=P(-4, -4, -13, 16, -14)), K(0.44, "in", b=P(4, 8, 13, -6, 18), s={"pan_n": [0, 0]}), K(0.50, "snap", b=dict(P(-15, -14, 4, 32, -10), chain_n=-20)), K(0.79, "lin", b=dict(P(-14, -14, 3, 28, -4), chain_n=-16)), K(0.97, "io", b=dict(REST, chain_n=0))],
        [*[cue("breath", round(0.44 + 0.022 * i, 3), "pan_n", (979, 950), size=150 + 24 * i, way=[1, -0.8 + 0.06 * i], go=420, col="8a8690", **{"for": 1.1}) for i in range(10)], cue("dust", 0.44, "pan_n", N_, size=260, col="8a8690"), at(0.50, send("gust", "pan_n", (900, 800), 0.14, of="void", hard=1.5, last=True)), lit(0.50, "torso", (540, 360), "void", 800, 1.8), cue("shake", 0.46, size=5)], impact=0.64, fx="hex", top=0.16, **NO)
    # it is the only time it is quite still
    s.move("Even the Scales", "even", 2.6, [K(0.14, "io", b=P(4, 8, -13, 4, -16)), K(0.26, "io", b=P(2, 4, 9, 6, 14)), K(0.37, "io", b=P(0, 0, -6, 10, -8)), K(0.46, "io", b=P(-4, -6, 5, 20, 4)), K(0.56, "io", b=P(-8, -14, -3, 34, 0)), K(0.80, "lin", b=P(-8, -14, -3, 36, 0)), K(0.97, "io", b=REST)],
        [lit(0.52, "pan_f", F_, "lightning", 460, 1.5, 0.9), lit(0.52, "pan_n", N_, "lightning", 460, 1.5, 0.9), cue("sparks", 0.54, "pan_f", (106, 960), till=0.76, every=0.04, n=2, hard=0.5, way=[0, -1]), cue("sparks", 0.55, "pan_n", (979, 990), till=0.76, every=0.04, n=2, hard=0.5, way=[0, -1]), lit(0.58, "needle", (531, 100), "lightning", 520, 1.9, 0.8)], impact=0.58, fx="heal", top=0.14)
    return s.d


def pyre_seraph():
    """It was made to carry fire to people and it does. Rules: six wings: two cover the face, two carry it, two cover the feet, and they open in that order; the ewer hangs plumb; it does not look down. Fault to expect: a man
    with a cape."""
    s = Foe("pyre_seraph", runs=False, dyn={"ewer": "plumb", "robe": {"g": 0.3, "max": 7.0}, "halo": {"g": 0.0, "max": 5.0}})
    def P(t, h, w, f=None, n=None, **k):      # w: the top pair, the middle pair, the low pair (up from as drawn)
        q = B(t, h)
        for i, a in enumerate(w, 1):
            for j, m in ((("", 1.0), ("_2", 0.16), ("_3", 0.12))):
                q[f"wing_n{i}{j}"], q[f"wing_f{i}{j}"] = round(a * m, 1), round(-a * m, 1)
        q = s.to(q, "f", f) if f else q
        return dict(s.to(q, "n", n) if n else q, **k)
    REST, EWER = dict(P(0, 0, (0, 0, 0)), **ZERO), (350, 600)
    ash = lambda t, n=8, a=(320, 300): bits(t, "torso", a, "2c2628", n, 0.9, (-0.3, -0.5))
    s.move("Dive of Black Fire", "dive", 2.3, [K(0.14, "io", b=P(6, 10, (-20, -16, -6), (150, 400), (350, 520)), off=[0, 20]), K(0.30, "out", b=P(-10, -6, (16, 30, 26), (120, 250), (420, 470)), off=[-10, -96]), K(0.42, "lin", b=P(-12, -6, (18, 34, 30), (116, 240), (424, 462)), off=[-14, -118]), K(0.51, "in", b=P(30, -12, (-44, -30, 46), (60, 330), (150, 470)), off=[130, 20]), K(0.57, "snap", b=P(24, -6, (-30, 20, 40), (70, 380), (170, 500)), off=[120, 0]), K(0.72, "io", b=P(6, 2, (-8, -22, 10), (130, 380), (340, 515)), off=[40, -30]), AIR(REST)],
        [cue("gust", 0.22, "floor", (0, -60), size=300, n=9), ash(0.24, 10), cue("embers", 0.30, "ewer", EWER, till=0.50, every=0.02, n=3), cue("flame", 0.46, "ewer", EWER, till=0.58, every=0.02, size=90), at(0.49, send("fire", "ewer", EWER, 0.03, hard=1.4, last=True)), cue("flame", 0.52, "foe", (0, -40), till=0.74, every=0.025, size=120), cue("light", 0.52, "foe", (0, -100), size=700, e="fire", hard=2.6, **{"for": 0.5}), cue("light", 0.56, "foe", (0, -100), size=420, e="void", hard=1.6, **{"for": 0.5}), *thud(0.52, 250, 8, 8)], impact=0.52, fx="fire", big=True, stand=True, over=[0.46, 0.66], **NO)
    # shut, all six, and then open
    s.move("Ash Wings", "ash_", 2.3, [K(0.18, "io", b=P(6, 12, (-26, -22, -8), (200, 420), (330, 500)), off=[0, 12]), K(0.38, "io", b=P(14, 14, (-58, -50, -16), (236, 330), (300, 350)), off=[-6, 20]), K(0.46, "lin", b=P(15, 14, (-62, -52, -17), (238, 326), (298, 346)), off=[-6, 21]), K(0.52, "snap", b=P(-14, -14, (10, 26, 52), (84, 236), (480, 300)), off=[6, -36]), K(0.79, "lin", b=P(-14, -14, (8, 24, 50), (84, 240), (480, 304)), off=[6, -34]), AIR(REST)],
        [cue("embers", 0.30, "torso", (320, 380), till=0.50, every=0.025, n=3), *[cue("breath", round(0.51 + 0.02 * i, 3), "torso", (200, 300 + 40 * (i % 4)), size=130 + 22 * i, way=[1, -0.1 + 0.08 * (i % 4)], go=440, col="3a3436", **{"for": 0.9}) for i in range(9)], ash(0.52, 16), at(0.51, send("gust", "torso", (150, 380), 0.12, of="void", hard=1.8, last=True)), at(0.53, send("fire", "torso", (170, 430), 0.11, hard=0.8)), cue("light", 0.52, "torso", (320, 320), size=900, e="fire", hard=2.0, **{"for": 0.5}), cue("shake", 0.52, size=5)], impact=0.63, fx="fire", stand=True, **NO)
    # one pair, the next pair, the last pair
    s.move("Six Wings Beat", "six", 2.3, [K(0.16, "io", b=P(-6, -6, (16, 8, 4), (120, 300), (370, 520)), off=[-6, 8]), K(0.26, "snap", b=P(8, 2, (-50, 24, 10), (96, 320), (374, 520)), off=[8, -26]), K(0.38, "snap", b=P(-5, -4, (-6, -50, 34), (112, 300), (380, 510)), off=[2, -52]), K(0.44, "io", b=P(-9, -8, (18, 20, 46), (118, 282), (392, 500)), off=[-8, -60]), K(0.51, "snap", b=P(17, -2, (-46, -44, -14), (60, 330), (380, 510)), off=[24, -84]), K(0.60, "out", b=P(13, 0, (-36, -36, -10), (64, 340), (378, 512)), off=[22, -74]), K(0.74, "io", b=P(4, 2, (12, 14, 10), (110, 350), (366, 520)), off=[8, -30]), AIR(REST)],
        [q for t, z, e in ((0.26, 190, 0.18), (0.38, 230, 0.16), (0.51, 330, 0.10)) for q in (cue("gust", t, "torso", (220, 380), size=z, n=8, way=[1, 0.2], hard=1.4), at(t, send("gust", "torso", (150, 400), e, of="cold" if False else "void", hard=z / 190.0, **({"last": True} if t > 0.5 else {}))), ash(t, 7))] + [cue("dust", 0.40, "floor", size=200), cue("shake", 0.61, size=7), cue("gust", 0.61, "foe", (0, -110), size=300, n=10)], impact=0.61, fx="crush", stand=True, **NO)
    s.move("Rise Out of Reach", "rise", 2.3, [K(0.16, "io", b=P(8, 14, (20, 24, 20), (170, 420), (350, 510)), off=[0, 24]), K(0.28, "snap", b=P(-8, -14, (-40, -46, -12), (140, 440), (372, 540)), off=[-20, -110]), K(0.38, "io", b=P(-4, 6, (14, 20, 16), (150, 430), (366, 530)), off=[-30, -150]), K(0.48, "snap", b=P(-6, 12, (-34, -40, -10), (210, 420), (340, 500)), off=[-36, -206]), K(0.62, "io", b=P(-3, 14, (12, 16, 12), (214, 410), (336, 496)), off=[-36, -212]), K(0.74, "io", b=P(-4, 14, (-24, -28, -8), (212, 412), (338, 498)), off=[-34, -218]), AIR(REST, 0.98)],
        [cue("gust", 0.28, "floor", (0, -60), size=330, n=10), cue("dust", 0.28, "floor", size=230), ash(0.28, 9), cue("gust", 0.48, "floor", (0, -200), size=300, n=8), ash(0.50, 7)], impact=0.46, fx="ward", top=0.12)
    return s.d


def storm_harpy():
    """One of hers, and hungry. Rules: nothing under her: every move is a beat first; the claws do the work and the face watches; she is quicker than the matron and lands worse. Fault to expect: the same bird as the matron."""
    s = Foe("storm_harpy", runs=False, dyn={"hair": {"g": 0.1, "max": 11.0}, "tail": {"g": 0.1, "max": 7.0}})
    P = lambda b, h, w, lag=0, l=0, t=0, **k: dict(dict(body=b, head=h, tail=t, thigh_n=l, thigh_f=l * 0.9, leg_n=-l * 0.5, leg_f=-l * 0.4), **wings(w, lag), **k)
    REST, MOUTH, CLAW = P(0, 0, 0), (100, 240), (75, 360)
    plume = lambda t, n=6, a=(200, 260): bits(t, "body", a, "2f3a45", n, 0.7, (-0.4, -0.6))
    # past them, and the claws are dragged through
    s.move("Rake", "rake", 1.8, [K(0.14, "io", b=P(8, 8, -30, 6, 10), off=[-4, 10]), K(0.28, "out", b=P(-12, 6, 18, -6, 24), off=[-40, -60]), K(0.38, "lin", b=P(-14, 8, 22, -8, 30), off=[-52, -72]), K(0.49, "in", b=P(-22, 20, -46, 10, -40), off=[150, -6]), K(0.56, "io", b=P(-34, 26, -14, 8, 34), off=[190, -46]), K(0.68, "io", b=P(-6, 6, -40, 4, 10), off=[90, -60]), AIR(REST)],
        [cue("gust", 0.26, "body", (200, 380), size=170, n=6), plume(0.28), blood(0.49, -130, 120, (0.9, 0.1)), blood(0.505, -110, 130, (0.9, 0.4)), blood(0.52, -90, 110, (0.7, 0.7)), plume(0.51, 8), cue("gust", 0.49, "foe", (10, -110), size=200, n=7), cue("shake", 0.495, size=5)], impact=0.495, fx="melee", stand=True, over=[0.44, 0.62], **NO)
    s.move("Storm Shriek", "shriek", 2.2, [K(0.16, "io", b=P(6, 12, -34, 8, 8), off=[0, 8]), K(0.34, "io", b=P(-20, 14, 14, -6, 16), off=[-18, -34]), K(0.43, "lin", b=P(-22, 16, 16, -6, 18), off=[-20, -38]), K(0.48, "snap", b=P(20, -18, -62, -10, 30), off=[16, -16])] + [K(round(0.51 + 0.035 * i, 3), "lin", b=P(21 + (1.5 if i % 2 else -1.5), -16 + (4 if i % 2 else -4), -56 + (6 if i % 2 else -6), -10, 30), off=[16, -16]) for i in range(7)] + [AIR(REST)],
        [cue("drawn", 0.28, "head", MOUTH, size=90, n=8, hard=0.6), *[cue("breath", round(0.48 + 0.03 * i, 3), "head", MOUTH, size=70 + 12 * i, way=[1, 0.1], go=260, **{"for": 0.6}) for i in range(8)], at(0.48, send("gust", "head", MOUTH, 0.14, of="cold", hard=1.6, last=True)), cue("arc", 0.50, "wing_n_3", (290, 60), till=0.70, every=0.05, to=[95, 60], to_on="wing_f_3", w=1.3), cue("shake", 0.49, size=6, **{"for": 0.5})], impact=0.62, fx="hex", stand=True, **NO)
    # from the top of the room with everything shut
    s.move("Dive", "dive", 2.0, [K(0.12, "io", b=P(6, 6, -36, 8, 8), off=[0, 16]), K(0.24, "snap", b=P(-10, -10, -30, 8, 18), off=[-16, -90]), K(0.34, "io", b=P(-6, -4, 10, -6, 24), off=[-30, -126]), K(0.41, "lin", b=P(18, -10, 20, 4, 40), off=[-24, -140]), K(0.50, "in", b=P(48, -34, 24, 8, 62, -14), off=[176, 26]), K(0.56, "snap", b=P(-16, 8, -44, 10, -20), off=[150, -6]), K(0.70, "io", b=P(-8, 4, -10, 2, 10), off=[60, -46]), AIR(REST)],
        [cue("gust", 0.22, "floor", (0, -60), size=200, n=7), plume(0.24, 8), cue("arc", 0.36, "body", (120, 200), till=0.49, every=0.03, to=[230, 330], to_on="body", w=1.4), at(0.48, send("lightning", "body", MOUTH, 0.025, hard=1.1, last=True)), blood(0.505, -120, 140, (0.9, 0)), cue("light", 0.505, "foe", (0, -110), size=520, e="lightning", hard=2.4, **{"for": 0.3}), *thud(0.505, 170, 6, 7), plume(0.52, 10)], impact=0.505, fx="melee", stand=True, big=True, over=[0.44, 0.64], **NO)
    return s.d


def rime_gulls():
    """Four of them, and they have been following the boat. Rules: they come one after another and never the same way; the wing beats carry each; no two beat together; they always want the eyes. Fault to expect: a mobile over
    a cot."""
    s = Foe("rime_gulls", runs=False)
    HOME = {1: (109, 337), 2: (268, 211), 3: (96, 135), 4: (277, 390)}
    BEAK = {1: (50, 366), 2: (205, 210), 3: (42, 120), 4: (228, 382)}
    G, HZ = (1, 2, 3, 4), {1: 2.3, 2: 2.7, 3: 2.5, 4: 2.9}
    def frame(t, dur, go, turn, hard=None):      # go: where each is now, from home; the wings beat on, harder when it climbs, held when it falls
        b, sh = {}, {}
        for g in G:
            a = math.sin(2 * math.pi * (HZ[g] * t * dur + 0.27 * g)); k = (hard or {}).get(g, 1.0)
            w = (30 if g in (1, 3) else 20) * a * k - (10 if g in (1, 3) else 0) * k
            b[f"gull_{g}"] = round(turn.get(g, 0) + 2 * a * k, 1); b[f"gull_{g}_wing_n"] = round(w, 1); b[f"gull_{g}_wing_f"] = round(-w * 0.9, 1)
            x, y = go.get(g, (0, 0)); sh[f"gull_{g}"] = [round(x, 1), round(y - 7 * a * k, 1)]
        return K(round(t, 3), "lin", b=b, s=sh)
    ease = lambda v: v * v * (3 - 2 * v)
    REST = dict({f"gull_{g}{p}": 0 for g in G for p in ("", "_wing_n", "_wing_f")})
    END_ = K(0.985, "io", b=REST, s={f"gull_{g}": [0, 0] for g in G})
    EYES, N_ = (-215, 262), 64      # where the face is, in the picture's own px
    hit = {1: 0.34, 3: 0.44, 2: 0.54, 4: 0.64}; dur = 2.7; keys = []
    for i in range(1, N_):
        t = 0.96 * i / N_; go, turn, hard = {}, {}, {}
        for g in G:
            h, (hx, hy), (bx, by) = hit[g], HOME[g], BEAK[g]; tx, ty = bx - EYES[0], EYES[1] - by + (10 if g % 2 else -14)
            u0, u1 = h - 0.15, h - 0.055
            if t < u0: v = ease(max(0.0, (t - u0 + 0.14) / 0.14)) if t > u0 - 0.14 else 0.0; go[g] = (-26 * v, -46 * v); turn[g] = -14 * v
            elif t < u1: go[g] = (-26 - 8 * (t - u0) / (u1 - u0), -46 - 14 * (t - u0) / (u1 - u0)); turn[g] = -14 + 30 * (t - u0) / (u1 - u0)
            elif t < h: v = ((t - u1) / (h - u1)) ** 1.6; go[g] = (-34 + (tx + 34) * v, -60 + (ty + 60) * v); turn[g] = 16 + 10 * v; hard[g] = 0.25
            else:
                v = min(1.0, (t - h) / 0.27); e = ease(v); go[g] = (tx * (1 - e), ty * (1 - e) - 120 * math.sin(math.pi * min(1.0, v * 1.02)) ** 1.0); turn[g] = (26 * max(0.0, 1 - v * 7) - 26 * math.sin(math.pi * v)); hard[g] = 1.3
        keys.append(frame(t, dur, go, turn, hard))
    s.move("Peck the Eyes", "peck", dur, keys + [END_],
        [q for g in G for q in (blood(hit[g], -140, 60 + 10 * g, (0.8 if g % 2 else -0.5, -0.4)), cue("chips", hit[g], "foe", (0, -140), n=4, hard=0.5), bits(hit[g] + 0.01, "foe", (0, -140), "dfe6ea", 3, 0.5, (-0.3, -0.6)), cue("shake", hit[g], size=2.5))], impact=0.34, hits=[0.34, 0.44, 0.54, 0.64], fx="pierce", stand=True, over=[0.28, 0.72], **NO)
    # round and round the head, and all of them at once, screaming
    dur, keys = 2.8, []
    for i in range(1, 70):
        t = 0.96 * i / 70; go, turn = {}, {}
        a_ = ease(min(1.0, max(0.0, (t - 0.06) / 0.28))) * (1 - ease(min(1.0, max(0.0, (t - 0.74) / 0.22))))
        for g in G:
            th = 2 * math.pi * (1.9 * t + {1: 0.0, 3: 0.27, 2: 0.52, 4: 0.76}[g]); cx, cy = -190, 215
            X, Y = cx + 128 * math.cos(th), cy + 62 * math.sin(th) + 16 * math.cos(2 * th)
            go[g] = ((HOME[g][0] - X) * a_, (Y - HOME[g][1]) * a_); turn[g] = (14 * math.sin(th) - 6) * a_
        keys.append(frame(t, dur, go, turn))
    s.move("Mob", "mob", dur, keys + [END_],
        [*[cue("breath", round(0.30 + 0.05 * i, 3), f"gull_{(1, 3, 2, 4)[i % 4]}", BEAK[(1, 3, 2, 4)[i % 4]], size=44, way=[1, 0.2], go=90, **{"for": 0.4}) for i in range(8)], *[bits(round(0.34 + 0.08 * i, 3), "foe", (0, -150), "dfe6ea", 3, 0.6, (0.2, -0.3)) for i in range(5)], cue("cold", 0.40, "foe", (0, -130), size=190), cue("cold", 0.56, "foe", (0, -120), size=170), cue("gust", 0.44, "foe", (0, -130), till=0.66, every=0.07, size=170, n=4)], impact=0.44, fx="hex", stand=True, over=[0.22, 0.84], **NO)
    return s.d


NEW = {f.__name__: f for f in (steam_nymph, steam_wraith, weeping_nun, weigher_of_souls, pyre_seraph, storm_harpy, rime_gulls)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
