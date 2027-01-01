#!/usr/bin/env python3
"""The stately ones, each move its own (2026-12-31). Stately: it is done as it has always been done; nobody hurries, nobody stops halfway, and what is raised is held before it comes down. Words as in revamp_common.py.
  python3 tools/anim/revamp_stately.py [foe ...]"""
import sys
import revamp_common as rc
from revamp_common import Foe, B, K, M, cue, send, thud, bits, blood, at_, NO

ZERO = dict(upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
END = lambda REST, t=0.96: K(t, "io", b=REST, pel=[0, 0], lean=0)


def at(t, q):      # a thing sent, at its moment
    return dict(q, t=t)


def barrow_chaplain():
    """He buried them, and then he went in after them to finish the service. Rules: the cross is twice his height and he leans on it; the bucket is frozen to the brim; he talks to the floor. Fault to expect: a
    knight with a lance."""
    s = Foe("barrow_chaplain", ("pole",), floor_lift=False, dyn={"bucket": "plumb", "book": {"g": 0.3, "max": 8.0}, "alb": {"g": 0.15, "max": 4.0}})
    F = lambda t, h, a, way=-90, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", a, "pole", way))
    REST = dict(B(), **ZERO)
    PAIL, TOP = (236, 640), (200, 60)
    drops = lambda t, n=8, k=0.8, way=(1, -0.8): cue("chips", t, "bucket", PAIL, n=n, hard=k, way=list(way))
    s.move("Asperges", "asperges", 2.0, [K(0.18, "io", b=F(4, 7, (225, 470), -90, (262, 590)), pel=[0, 8]), K(0.34, "io", b=F(-3, -4, (225, 452), -90, (286, 560)), pel=[-3, 1]), K(0.43, "out", b=F(4, -6, (225, 462), -90, (150, 520)), pel=[4, 5]), K(0.54, "io", b=F(2, -4, (225, 458), -90, (210, 550)), pel=[2, 4]), K(0.62, "out", b=F(4, -8, (225, 460), -90, (146, 500)), pel=[4, 5]), K(0.78, "lin", b=F(3, -6, (225, 460), -90, (154, 510)), pel=[3, 5]), END(REST)],
        [cue("splash", 0.41, "bucket", PAIL, size=150, way=[0.7, -1]), drops(0.42), cue("splash", 0.60, "bucket", PAIL, size=150, way=[0.6, -1]), drops(0.61), cue("cold", 0.62, "floor", (20, -60), size=170)], impact=0.44, fx="ward", top=0.16)
    # it does not splash any more. It arrives
    s.move("Frozen Holy Water", "holy", 1.9, [K(0.16, "io", b=F(4, 5, (225, 470), -90, (250, 590)), pel=[0, 8]), K(0.34, "io", b=F(-6, 4, (232, 460), -87, (318, 604)), pel=[-9, 5], lean=-1), K(0.43, "lin", b=F(-7, 4, (232, 460), -87, (322, 602)), pel=[-10, 5], lean=-1), K(0.51, "in", b=F(9, -6, (214, 470), -94, (124, 470)), pel=[10, 11], lean=2), K(0.56, "out", b=F(11, -7, (212, 472), -95, (112, 450)), pel=[12, 13], lean=2), K(0.73, "lin", b=F(9, -5, (214, 470), -94, (124, 468)), pel=[10, 11], lean=2), END(REST, 0.95)],
        [cue("splash", 0.50, "bucket", PAIL, size=260, way=[1, -0.7]), drops(0.50, 18, 1.4, (1, -0.5)), at(0.505, send("frost", "bucket", PAIL, 0.24, hard=0.9)), cue("cold", 0.64, "foe", (0, -60), size=160), cue("chips", 0.64, "foe", (0, -80), n=10)], impact=0.635, fx="hex_all", top=0.16)
    s.move("Processional Cross", "cross_", 1.9, [K(0.16, "io", b=F(4, 5, (222, 480), -88), pel=[0, 8]), K(0.35, "io", b=F(-7, 3, (250, 420), -106), pel=[-10, 3], lean=-2), K(0.45, "lin", b=F(-8, 3, (252, 416), -109), pel=[-11, 3], lean=-2), K(0.55, "heave", b=F(10, 5, (186, 470), -38), pel=[12, 10], lean=3), K(0.60, "out", b=F(13, 7, (180, 492), -24), pel=[14, 14], lean=3), K(0.73, "lin", b=F(11, 6, (182, 490), -26), pel=[12, 13], lean=3), END(REST, 0.95)],
        [cue("chips", 0.36, "pole", TOP, n=6, hard=0.4), *thud(0.555, 290, 10, 9), cue("chips", 0.555, "foe", (0, -110), n=16, hard=1.2), cue("cold", 0.56, "foe", (0, -50), size=150)], impact=0.55, fx="crush", big=True, **at_("pole", *TOP))
    # he says them over you. You are not dead; he has the book open at the place
    knock = [k for t in (0.30, 0.43, 0.56) for k in (K(t - 0.06, "io", b=F(8, 11, (218, 438), -90), pel=[2, 12]), K(t, "in", b=F(10, 15, (218, 478), -90), pel=[2, 15]))]
    s.move("The Last Rites Again", "rites", 2.3, [K(0.16, "io", b=F(8, 12, (220, 470), -90), pel=[1, 12])] + knock + [K(0.66, "io", b=F(3, -9, (222, 466), -90), pel=[1, 6]), K(0.79, "lin", b=F(3, -10, (222, 466), -90), pel=[1, 6]), END(REST)],
        [q for i, t in enumerate((0.30, 0.43, 0.56)) for q in (cue("stamp", t, "floor", (150, 0), size=110 + 20 * i, n=4), cue("shake", t, size=2 + i), cue("breath", t, "head", (226, 330), size=60, way=[1, 0.2], go=70))] + [cue("cold", 0.60, "foe", (0, -20), till=0.74, every=0.05, size=120, way=[0, -1], go=50)], impact=0.62, fx="hex", top=0.14)
    s.move("Warding Rite", "ward_", 2.1, [K(0.18, "io", b=F(-3, -4, (225, 424), -90), pel=[0, 1]), K(0.30, "io", b=F(-3, -4, (232, 424), -101), pel=[-3, 1]), K(0.44, "io", b=F(1, 0, (214, 424), -77), pel=[4, 3]), K(0.52, "io", b=F(-1, -2, (224, 420), -90), pel=[0, 1]), K(0.58, "in", b=F(3, 5, (224, 474), -90), pel=[0, 8]), K(0.78, "lin", b=F(3, 4, (224, 472), -90), pel=[0, 8]), END(REST)],
        [cue("cold", 0.24, "pole", TOP, till=0.52, every=0.04, size=50), cue("light", 0.52, "pole", TOP, size=420, e="frost", hard=1.8, **{"for": 0.7}), cue("stamp", 0.58, "floor", (150, 0), size=150, n=5), cue("spikes", 0.59, "foe", size=80, n=4)], impact=0.58, fx="ward", top=0.16)
    return s.d


def physic_of_the_waters():
    """He has not washed his hands since the waters turned. He recommends them. Rules: he looks at the flask first and at you through it; the flask stays level until he means it. Fault to expect: a bomb thrower."""
    s = Foe("physic_of_the_waters", dyn={"flask": "upright", "gown": {"g": 0.3, "max": 7.0}, "kit": {"g": 0.3, "max": 7.0}})
    P = lambda t, h, f=None, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", f) if f else B(t, h, **k))
    REST = dict(B(), **ZERO)
    NECK, BELLY = (62, 58), (62, 122)
    boil = lambda t, till, z=40: cue("steam", t, "flask", NECK, till=till, every=0.05, size=z, go=60)
    s.move("Boiling Flask", "flask_", 1.8, [K(0.18, "io", b=P(3, 4, (84, 130)), pel=[0, 6]), K(0.35, "io", b=P(-9, -4, (120, 62)), pel=[-8, 3], lean=-2), K(0.44, "lin", b=P(-10, -4, (122, 60)), pel=[-9, 3], lean=-2), K(0.51, "in", b=P(9, -3, (44, 96)), pel=[9, 7], lean=3), K(0.56, "out", b=P(13, 1, (52, 156)), pel=[11, 11], lean=3), K(0.73, "lin", b=P(11, 0, (54, 152)), pel=[9, 10], lean=3), END(REST, 0.95)],
        [boil(0.20, 0.48, 60), at(0.51, send("fire", "hand_f", (70, 84), 0.26, hard=0.6)), cue("shards", 0.655, "foe", (0, -80), n=10, col="9db7b0", hard=1.1), cue("splash", 0.655, "foe", (0, -80), size=170, wet="honey"), cue("steam", 0.67, "foe", (0, -60), till=0.80, every=0.04, size=120, go=80), cue("shake", 0.655, size=4)], impact=0.655, fx="crush", stand=True, hide=[[0.51, 0.91, ["@flask"]]], **NO)
    # through the flask, which makes you larger
    s.move("Examine", "examine", 2.1, [K(0.18, "io", b=P(5, 4, (74, 134)), pel=[2, 6]), K(0.34, "io", b=P(13, -4, (64, 172), (150, 262)), pel=[9, 11], lean=2), K(0.46, "io", b=P(14, -8, (60, 166), (150, 262)), pel=[10, 11], lean=2), K(0.58, "io", b=P(14, -2, (68, 178), (150, 262)), pel=[10, 12], lean=2), K(0.68, "snap", b=P(3, -8, (76, 120)), pel=[2, 4], lean=0), K(0.80, "lin", b=P(3, -7, (76, 120)), pel=[2, 4], lean=0), END(REST, 0.97)],
        [boil(0.22, 0.66, 34), cue("light", 0.46, "flask", BELLY, size=260, e="fire", hard=1.4, **{"for": 0.5}), cue("steam", 0.52, "foe", (0, -50), till=0.66, every=0.04, size=80, go=50)], impact=0.60, fx="hex", top=0.16)
    swirl = [K(round(0.28 + 0.055 * i, 3), "io", b=P(-2, -6, (78 + [0, 12, 0, -12][i % 4], 92 + [-10, 0, 10, 0][i % 4])), pel=[0, 1]) for i in range(6)]
    s.move("Prescribe a Soak", "soak", 2.1, [K(0.20, "io", b=P(-2, -5, (80, 84)), pel=[0, 0])] + swirl + [K(0.64, "io", b=P(6, 7, (58, 128), (160, 272)), pel=[4, 7], lean=1), K(0.78, "lin", b=P(6, 8, (58, 130), (160, 272)), pel=[4, 7], lean=1), END(REST)],
        [boil(0.28, 0.60), cue("light", 0.60, "flask", BELLY, size=320, e="fire", hard=1.5, **{"for": 0.6}), cue("steam", 0.63, "foe", (0, -40), till=0.76, every=0.04, size=110, go=60)], impact=0.64, fx="aid", top=0.16)
    s.move("Take the Waters", "waters", 2.0, [K(0.20, "io", b=P(2, 5, (86, 150)), pel=[0, 5]), K(0.34, "io", b=P(-4, -10, (96, 176)), pel=[-3, 2]), K(0.44, "io", b=P(-8, -20, (102, 160)), pel=[-5, 0], lean=-1), K(0.60, "lin", b=P(-9, -23, (104, 156)), pel=[-6, 0], lean=-1), K(0.68, "io", b=P(6, 12, (78, 150)), pel=[3, 9], lean=0), K(0.80, "lin", b=P(5, 10, (78, 148)), pel=[3, 8], lean=0), END(REST)],
        [cue("drip", 0.46, "head", (126, 176), till=0.62, every=0.05, n=1, size=12, wet="honey"), cue("steam", 0.50, "head", (128, 150), till=0.66, every=0.04, size=50, go=60), cue("fume", 0.69, "head", (120, 165), size=90, way=[1, 0], go=90)], impact=0.56, fx="aid", top=0.16)
    s.move("Warding Rite", "ward_", 2.0, [K(0.20, "io", b=P(2, 3, (92, 116), (190, 268)), pel=[0, 4]), K(0.36, "io", b=P(-3, -5, (96, 66)), pel=[-2, 0]), K(0.50, "io", b=P(5, -2, (36, 104), (172, 262)), pel=[5, 5], lean=1), K(0.60, "io", b=P(6, 3, (40, 150), (172, 262)), pel=[5, 7], lean=1), K(0.78, "lin", b=P(6, 3, (42, 150), (172, 262)), pel=[5, 7], lean=1), END(REST)],
        [cue("steam", 0.34, "flask", NECK, till=0.58, every=0.022, size=46, go=24, **{"for": 1.4}), cue("light", 0.58, "flask", BELLY, size=360, e="fire", hard=1.5, **{"for": 0.6}), cue("steam", 0.59, "foe", (0, -60), size=130)], impact=0.59, fx="ward", top=0.16)
    return s.d


def lustral_priest():
    """It was scalding when they made him hold his arm in it, and he has blessed with that arm ever since. Rules: the red arm does everything, the bucket hangs; what he throws is a few drops, and each of them counts.
    Fault to expect: a mace fighter."""
    s = Foe("lustral_priest", dyn={"bucket": "plumb", "stole": {"g": 0.4, "max": 10.0}, "tablet": {"g": 0.3, "max": 8.0}})
    N = lambda t, h, a, way=-35, f=None, **k: (lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", a, "aspergillum", way))
    REST = dict(B(), **ZERO)
    HEAD, PAIL = (30, 114), (236, 340)
    hot = lambda t, z=130, way=(1, -0.3): cue("splash", t, "aspergillum", HEAD, size=z, way=list(way))
    s.move("Boiling Sprinkle", "sprinkle", 1.8, [K(0.16, "io", b=N(4, 5, (74, 196), -10), pel=[0, 7]), K(0.34, "io", b=N(-7, -3, (100, 108), -92), pel=[-7, 1], lean=-2), K(0.43, "lin", b=N(-8, -3, (102, 104), -96), pel=[-8, 1], lean=-2), K(0.50, "in", b=N(8, -3, (44, 172), 4), pel=[7, 6], lean=2), K(0.55, "out", b=N(10, 0, (50, 206), 26), pel=[8, 9], lean=2), K(0.72, "lin", b=N(9, 0, (52, 204), 22), pel=[7, 8], lean=2), END(REST, 0.95)],
        [cue("steam", 0.30, "aspergillum", HEAD, till=0.48, every=0.05, size=50, go=50), hot(0.49, 190), at(0.495, send("water", "aspergillum", HEAD, 0.24, hard=0.55, high=46.0)), cue("steam", 0.63, "foe", (0, -80), till=0.76, every=0.04, size=130, go=80), cue("crown", 0.63, "foe", (0, 6), size=80)], impact=0.63, fx="crush", stand=True, top=0.16, **NO)
    s.move("Aspergillum", "asper", 1.7, [K(0.16, "io", b=N(5, 5, (80, 190), -20), pel=[0, 9]), K(0.35, "io", b=N(-10, 0, (112, 76), -112, (236, 262)), pel=[-11, 4], lean=-3), K(0.44, "lin", b=N(-11, 0, (114, 72), -116, (238, 260)), pel=[-12, 4], lean=-3), K(0.53, "in", b=N(13, 2, (46, 196), 2, (232, 284)), pel=[14, 11], lean=4), K(0.58, "out", b=N(16, 4, (54, 224), 24, (230, 288)), pel=[16, 14], lean=4), K(0.72, "lin", b=N(14, 3, (54, 222), 22, (230, 286)), pel=[14, 13], lean=4), END(REST, 0.95)],
        [*thud(0.535, 200, 7, 7), blood(0.535, -110, 120, (0.5, -0.8)), cue("splash", 0.535, "foe", (0, -100), size=150), cue("steam", 0.55, "foe", (0, -90), size=120)], impact=0.53, fx="crush")
    fl = [k for i, (x, y) in enumerate(((50, 150), (76, 120), (44, 168))) for k in (K(0.26 + 0.14 * i, "io", b=N(-3, -5, (96, 112), -92), pel=[-2, 1]), K(0.32 + 0.14 * i, "snap", b=N(3, -2, (x, y), -20 + 8 * i), pel=[3, 3]))]
    s.move("Bless the Bathers", "bless", 2.2, [K(0.16, "io", b=N(5, 9, (150, 262), 64, (226, 274)), pel=[0, 9])] + fl + [K(0.78, "lin", b=N(3, -4, (48, 162), -8), pel=[3, 3]), END(REST)],
        [cue("steam", 0.18, "aspergillum", HEAD, size=60)] + [hot(0.32 + 0.14 * i, 110, (0.8, -0.8)) for i in range(3)] + [cue("steam", 0.62, "foe", (0, -40), till=0.76, every=0.05, size=110, go=50)], impact=0.60, fx="ward", top=0.14)
    s.move("Warding Rite", "ward_", 2.1, [K(0.18, "io", b=N(6, 12, (76, 186), -30), pel=[0, 9]), K(0.30, "io", b=N(-3, -6, (84, 92), -74), pel=[-1, 0]), K(0.40, "io", b=N(3, 2, (74, 208), -6), pel=[1, 5]), K(0.49, "io", b=N(0, 0, (100, 150), -60), pel=[-3, 3]), K(0.57, "io", b=N(3, 0, (42, 148), -34), pel=[5, 4], lean=1), K(0.78, "lin", b=N(3, 2, (44, 150), -34), pel=[5, 4], lean=1), END(REST)],
        [cue("steam", 0.28, "aspergillum", HEAD, till=0.58, every=0.022, size=40, go=14, **{"for": 1.5}), cue("light", 0.57, "aspergillum", HEAD, size=380, e="fire", hard=1.5, **{"for": 0.6}), hot(0.58, 110)], impact=0.58, fx="ward", top=0.16)
    return s.d


def bath_mistress():
    """Nobody leaves until they are clean. Rules: two hands on a ladle as long as she is; she looks at you, never at the ladle; it is heavier full. Fault to expect: a spear."""
    s = Foe("bath_mistress", grips=[{"prop": "ladle", "side": "f", "slide": True}], dyn={"keys": {"g": 0.5, "max": 16.0}, "brush": {"g": 0.4, "max": 12.0}, "apron": {"g": 0.15, "max": 5.0}})
    N = lambda t, h, a, way, **k: s.to(B(t, h, **k), "n", a, "ladle", way)
    REST = dict(B(), **ZERO)
    BOWL = (112, 140)
    s.move("Ladleful", "ladle_", 1.9, [K(0.18, "io", b=N(5, 5, (286, 452), -42), pel=[0, 8]), K(0.35, "io", b=N(-8, 3, (330, 432), -76), pel=[-10, 3], lean=-2), K(0.45, "lin", b=N(-9, 3, (334, 430), -80), pel=[-11, 3], lean=-2), K(0.53, "in", b=N(8, -5, (262, 430), -22), pel=[10, 8], lean=3), K(0.58, "out", b=N(11, -6, (256, 444), -8), pel=[12, 11], lean=3), K(0.73, "lin", b=N(9, -5, (260, 442), -10), pel=[10, 10], lean=3), END(REST, 0.95)],
        [cue("steam", 0.20, "ladle", BOWL, till=0.50, every=0.05, size=90, go=70), cue("splash", 0.52, "ladle", BOWL, size=230, way=[1, -0.2]), at(0.525, send("water", "ladle", BOWL, 0.20, hard=0.9, high=30.0)), cue("steam", 0.645, "foe", (0, -80), till=0.78, every=0.03, size=160, go=90), cue("crown", 0.65, "foe", (0, 6), size=130), cue("shake", 0.64, size=4)], impact=0.64, fx="crush", stand=True, **NO)
    wag = [K(round(0.28 + 0.06 * i, 3), "snap", b=N(8, (2 if i % 2 else 9), (280, 440 - (8 if i % 2 else 0)), (-42 if i % 2 else -60)), pel=[6, (7 if i % 2 else 9)], lean=1) for i in range(6)]
    s.move("Scold", "scold_", 2.0, [K(0.18, "io", b=N(-3, -8, (300, 420), -66), pel=[-4, 0])] + wag + [K(0.66, "io", b=N(-3, -10, (300, 424), -66), pel=[-3, 0], lean=0), K(0.79, "lin", b=N(-3, -10, (300, 424), -66), pel=[-3, 0], lean=0), END(REST)],
        [cue("drip", 0.28 + 0.12 * i, "ladle", BOWL, n=3, size=60) for i in range(3)] + [cue("breath", 0.34, "head", (318, 190), till=0.56, every=0.06, size=50, way=[1, 0], go=90), cue("sparks", 0.46, "keys", n=3, hard=0.3)], impact=0.58, fx="hex", top=0.16)
    s.move("Attend", "attend", 2.1, [K(0.20, "io", b=N(4, 9, (290, 450), -50), pel=[0, 7]), K(0.38, "io", b=N(7, 11, (268, 446), -32), pel=[6, 9], lean=1), K(0.52, "io", b=N(8, 13, (264, 450), -25), pel=[7, 10], lean=1), K(0.70, "lin", b=N(8, 13, (264, 450), -24), pel=[7, 10], lean=1), END(REST)],
        [cue("steam", 0.24, "ladle", BOWL, till=0.68, every=0.06, size=80, go=50), cue("drip", 0.46, "ladle", BOWL, till=0.68, every=0.03, n=2, size=70), cue("steam", 0.56, "foe", (0, -40), till=0.72, every=0.05, size=110, go=50)], impact=0.56, fx="aid", top=0.16)
    # you have missed a place
    s.move("Scrubbing Brush", "scrub", 1.8, [K(0.16, "io", b=N(5, 5, (300, 456), -60), pel=[0, 9]), K(0.35, "io", b=N(-8, 4, (352, 398), -112), pel=[-12, 5], lean=-2), K(0.44, "lin", b=N(-9, 4, (356, 396), -116), pel=[-13, 5], lean=-2), K(0.53, "in", b=N(10, 3, (250, 452), -30), pel=[13, 11], lean=3), K(0.58, "out", b=N(13, 6, (246, 476), -12), pel=[15, 15], lean=3), K(0.63, "snap", b=N(8, 3, (276, 466), -20), pel=[8, 12], lean=2), K(0.69, "snap", b=N(13, 6, (246, 478), -12), pel=[15, 15], lean=3), K(0.76, "lin", b=N(11, 5, (250, 474), -14), pel=[13, 13], lean=3), END(REST)],
        [*thud(0.535, 230, 8, 7), cue("splash", 0.535, "foe", (0, -100), size=170), bits(0.69, "foe", (0, -80), "b9a98c", 8, 0.8), cue("shake", 0.69, size=3), cue("steam", 0.55, "foe", (0, -90), size=130)], impact=0.53, fx="crush", **at_("ladle", *BOWL))
    return s.d


def abbess():
    """She has not spoken since they bricked the door, and nothing in her house has been allowed to rot. Rules: the crook is upright unless she means it; her head turns, her robes do not; salt falls off her. Fault to
    expect: a wizard."""
    s = Foe("abbess", ("crosier",), floor_lift=False, grips=[{"prop": "crosier", "side": "f", "slide": True}], dyn={"veil": {"g": 0.3, "max": 8.0}, "cope": {"g": 0.1, "max": 4.0}})
    N = lambda t, h, a, way=-90, **k: s.to(B(t, h, **k), "n", a, "crosier", way)
    REST = dict(B(), **ZERO)
    CROOK, FOOT = (190, 110), (185, 0)
    salt = lambda t, on="foe", at_=(0, -80), n=10, k=0.8, way=(0, 1): cue("shards", t, on, at_, n=n, col="e6e2d8", hard=k, way=list(way), big=4.0)
    s.move("Silent Sermon", "sermon", 2.4, [K(0.20, "io", b=N(3, 10, (245, 404)), pel=[0, 6]), K(0.38, "io", b=N(-4, -7, (240, 340)), pel=[-2, -2]), K(0.58, "lin", b=N(-5, -8, (240, 336)), pel=[-2, -2]), K(0.64, "in", b=N(2, 3, (243, 396)), pel=[0, 5]), K(0.80, "lin", b=N(2, 5, (243, 396)), pel=[0, 5]), END(REST, 0.97)],
        [cue("drawn", 0.34, "crosier", CROOK, size=90, n=10, hard=0.6), cue("light", 0.52, "crosier", CROOK, size=520, e="frost", hard=1.6, **{"for": 0.7}), cue("stamp", 0.64, "floor", FOOT, size=170, n=5), salt(0.64, "floor", FOOT, 12, 0.8, (0, -1)), cue("shake", 0.64, size=4), at(0.64, send("along", "floor", FOOT, 0.30, of="water", hard=0.9))], impact=0.74, fx="hex_all", top=0.16)
    s.move("Salt the Wound", "salt", 1.8, [K(0.16, "io", b=N(4, 4, (246, 410), -84), pel=[0, 8]), K(0.35, "io", b=N(-7, 2, (304, 420), -74), pel=[-10, 3], lean=-2), K(0.44, "lin", b=N(-8, 2, (308, 420), -72), pel=[-11, 3], lean=-2), K(0.53, "in", b=N(9, -4, (208, 400), -44), pel=[12, 8], lean=3), K(0.58, "out", b=N(12, -4, (202, 418), -28), pel=[14, 11], lean=3), K(0.68, "snap", b=N(5, 2, (246, 412), -40), pel=[4, 9], lean=1), K(0.76, "lin", b=N(4, 2, (248, 410), -44), pel=[3, 8], lean=1), END(REST)],
        [blood(0.535, -110, 130, (0.6, -0.7)), *thud(0.535, 200, 6, 6), salt(0.55, n=18, k=1.0, way=(0.4, -0.7)), blood(0.67, -100, 90, (-1, -0.2))], impact=0.53, fx="crush", **at_("crosier", *CROOK))
    s.move("Last Rites", "rites", 2.2, [K(0.20, "io", b=N(5, 12, (240, 404), -84), pel=[0, 8]), K(0.38, "io", b=N(8, 15, (222, 400), -66), pel=[5, 10], lean=1), K(0.50, "io", b=N(9, 18, (218, 406), -60), pel=[6, 12], lean=1), K(0.76, "lin", b=N(9, 18, (218, 406), -60), pel=[6, 12], lean=1), END(REST)],
        [cue("light", 0.44, "crosier", CROOK, size=420, e="frost", hard=1.5, **{"for": 0.8}), salt(0.42, "crosier", CROOK, 5, 0.3), salt(0.50, "crosier", CROOK, 5, 0.3), cue("cold", 0.54, "foe", (0, -50), till=0.70, every=0.05, size=100, way=[0, -1], go=40)], impact=0.56, fx="aid", top=0.16)
    # up one side, across, down the other. There is no door there now
    s.move("Seal the Door", "seal", 2.3, [K(0.16, "io", b=N(3, 4, (220, 420), -76), pel=[3, 6]), K(0.28, "io", b=N(-2, -5, (216, 352), -74), pel=[3, 0]), K(0.41, "io", b=N(-3, -6, (262, 372), -94), pel=[-4, 0]), K(0.52, "in", b=N(3, 2, (262, 412), -93), pel=[-4, 7]), K(0.60, "io", b=N(-4, -4, (236, 356), -90), pel=[0, 0]), K(0.66, "in", b=N(5, 5, (236, 412), -88), pel=[4, 9], lean=1), K(0.79, "lin", b=N(4, 4, (236, 410), -88), pel=[4, 8], lean=1), END(REST, 0.97)],
        [cue("ash", 0.20, "crosier", CROOK, till=0.52, every=0.022, size=34, go=8, col="e6e2d8", **{"for": 1.6}), cue("stamp", 0.66, "floor", FOOT, size=230, n=7, col="cfcabd"), cue("shake", 0.66, size=6), cue("fall", 0.66, "foe", (0, -40), col="cfcabd", n=6, **{"for": 0.14}), salt(0.72, n=14, k=1.0, way=(0, -1))], impact=0.72, fx="hex", top=0.14)
    s.move("Warding Rite", "ward_", 2.0, [K(0.20, "io", b=N(-3, -5, (247, 372)), pel=[-1, 0]), K(0.36, "io", b=N(4, -2, (216, 366), -80), pel=[6, 3], lean=1), K(0.50, "io", b=N(5, 1, (212, 372), -78), pel=[7, 4], lean=1), K(0.58, "snap", b=N(5, 5, (208, 380), -70), pel=[7, 6], lean=1), K(0.78, "lin", b=N(5, 5, (210, 380), -72), pel=[7, 6], lean=1), END(REST)],
        [cue("light", 0.57, "crosier", CROOK, size=460, e="frost", hard=1.9, **{"for": 0.7}), salt(0.58, "crosier", CROOK, 9, 0.7, (0.6, -0.6)), cue("spikes", 0.60, "foe", size=80, n=4)], impact=0.59, fx="ward", top=0.18)
    return s.d


def guild_warden():
    """He measures what you are and finds you under size. Rules: the rod stands beside him unless it is being used; he looks at the mark, then at you; nothing he does is angry. Fault to expect: a spearman."""
    s = Foe("guild_warden", ("rod",), lift_in=["mark_", "measure"], planted={"rod": [103, 474]}, grips=[{"prop": "rod", "side": "n", "at": [103, 285], "slide": True}], dyn={"ledger": {"g": 0.4, "max": 12.0}, "skirt": {"g": 0.3, "max": 7.0}})
    F = lambda t, h, a, way=-90, **k: s.to(B(t, h, **k), "f", a, "rod", way)
    REST = dict(B(), **ZERO)
    STAMP = (104, 86)
    s.move("Guild Mark", "mark_", 1.8, [K(0.16, "io", b=F(4, 5, (104, 216), -84), pel=[0, 7]), K(0.35, "io", b=F(-6, 5, (138, 246), -58), pel=[-9, 7], lean=-2), K(0.44, "lin", b=F(-7, 5, (141, 248), -56), pel=[-10, 7], lean=-2), K(0.52, "in", b=F(10, -4, (66, 234), -16), pel=[12, 9], lean=3), K(0.56, "snap", b=F(12, -5, (58, 236), -12), pel=[14, 10], lean=3), K(0.69, "lin", b=F(10, -4, (62, 236), -14), pel=[12, 9], lean=3), K(0.80, "io", b=F(-1, 3, (108, 230), -60), pel=[0, 4], lean=0), END(REST)],
        [cue("embers", 0.34, "rod", STAMP, till=0.50, every=0.04, n=2, hard=0.4), cue("sparks", 0.525, "foe", (0, -110), n=12), cue("steam", 0.53, "foe", (0, -110), till=0.68, every=0.03, size=60, way=[0, -1], go=60), cue("light", 0.525, "foe", (0, -110), size=380, e="fire", hard=2.2, **{"for": 0.5}), cue("shake", 0.525, size=5)], impact=0.52, fx="pierce", **at_("rod", *STAMP))
    rap = [k for t in (0.34, 0.45) for k in (K(t - 0.05, "io", b=F(6, 11, (100, 190)), pel=[1, 6]), K(t, "in", b=F(7, 13, (100, 212)), pel=[1, 8]))]
    s.move("Fine", "fine_", 2.0, [K(0.20, "io", b=F(6, 13, (100, 208)), pel=[1, 7])] + rap + [K(0.55, "io", b=F(-4, -9, (100, 192)), pel=[-1, 0]), K(0.60, "in", b=F(-2, -7, (100, 214)), pel=[0, 3]), K(0.79, "lin", b=F(-3, -8, (100, 210)), pel=[0, 2]), END(REST)],
        [q for i, t in enumerate((0.34, 0.45, 0.60)) for q in (cue("stamp", t, "floor", (30, 0), size=80 + 25 * i, n=3), cue("shake", t, size=1.5 + i))] + [cue("sparks", 0.60, "floor", (30, -4), n=6), cue("dust", 0.62, "foe", (0, -60), size=90)], impact=0.61, fx="hex", top=0.16)
    # along the rod with one eye shut; and it is the length it should be
    s.move("True Measure", "measure", 2.1, [K(0.20, "io", b=F(2, 2, (104, 200), -74), pel=[1, 4]), K(0.36, "io", b=F(5, 7, (86, 230), -30), pel=[5, 8], lean=1), K(0.52, "io", b=F(5, 9, (82, 232), -22), pel=[6, 9], lean=1), K(0.60, "snap", b=F(4, 1, (82, 230), -26), pel=[6, 7], lean=1), K(0.78, "lin", b=F(4, 1, (83, 230), -28), pel=[6, 7], lean=1), END(REST)],
        [cue("sparks", 0.60, "rod", STAMP, n=6, hard=0.5), cue("light", 0.60, "rod", STAMP, size=320, e="fire", hard=1.5, **{"for": 0.6}), cue("sparks", 0.62, "foe", (0, -90), n=12), cue("light", 0.62, "foe", (0, -90), size=420, e="fire", hard=1.6, **{"for": 0.7})], impact=0.62, fx="protect", top=0.16)
    return s.d


def thorn_knight():
    """There is nobody in it. The briar found a shape it liked. Rules: it moves as growing things do, slowly and then it has happened; the rose leads; nothing rattles. Fault to expect: a man in armour."""
    s = Foe("thorn_knight", dyn={"rose": {"g": 0.2, "max": 7.0}, "skirt": {"g": 0.3, "max": 7.0}})
    N = lambda t, h, a, way=-51, f=None, **k: (lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", a, "sword", way))
    REST = dict(B(), rose=0, **ZERO)
    bri = lambda t, on, a, n=8, k=0.7, way=(0, -1): bits(t, on, a, "3f4f24", n, k, way)
    s.move("Briar Guard", "briar", 2.0, [K(0.20, "io", b=N(4, 6, (252, 372), -62, (176, 330), rose=3), pel=[0, 9]), K(0.36, "io", b=N(-3, -3, (236, 330), -84, (188, 268), rose=-3), pel=[-2, 1]), K(0.44, "in", b=N(5, 7, (232, 352), -82, (196, 276), rose=4), pel=[2, 20]), K(0.50, "out", b=N(4, 6, (232, 348), -82, (196, 272), rose=1), pel=[2, 17]), K(0.79, "lin", b=N(4, 6, (232, 348), -82, (196, 272)), pel=[2, 17]), END(REST)],
        [bri(0.36, "torso", (350, 250), 7, 0.5), cue("stamp", 0.44, "floor", (0, 0), size=190, n=6, col="3f4f24"), bri(0.45, "floor", (40, -10), 12, 1.0), bri(0.48, "floor", (-60, -10), 12, 1.0), cue("shake", 0.44, size=4)], impact=0.45, fx="ward", top=0.16)
    s.move("Thorn Blade", "blade", 1.8, [K(0.16, "io", b=N(4, 5, (262, 376), -40, rose=2), pel=[0, 9]), K(0.35, "io", b=N(-9, 2, (356, 300), -128, (170, 320), rose=-5), pel=[-12, 6], lean=-3), K(0.45, "lin", b=N(-10, 2, (360, 296), -132, (170, 318), rose=-5), pel=[-13, 6], lean=-3), K(0.54, "heave", b=N(12, -3, (190, 352), -4, (196, 340), rose=6), pel=[15, 12], lean=4), K(0.59, "out", b=N(15, -3, (188, 384), 24, (204, 348), rose=3), pel=[17, 15], lean=4), K(0.73, "lin", b=N(13, -3, (192, 382), 22, (204, 346)), pel=[15, 14], lean=4), END(REST, 0.95)],
        [*thud(0.545, 210, 6, 7), blood(0.545, -100, 200, (0.6, -0.7)), bri(0.545, "foe", (0, -100), 9, 0.9, (0.5, -0.8)), blood(0.60, -80, 110, (0.3, -0.9))], impact=0.54, fx="melee", big=True)
    # it puts the sword in the ground, and the ground answers
    s.move("Hedge Wall", "hedge", 2.3, [K(0.18, "io", b=N(-2, -3, (252, 320), -66, rose=-2), pel=[0, 2]), K(0.32, "io", b=N(-4, -6, (238, 268), -150, (196, 300), rose=-4), pel=[-2, 0]), K(0.40, "io", b=N(-4, -6, (222, 262), 96, (206, 290), rose=-4), pel=[-2, -1]), K(0.48, "in", b=N(8, 9, (216, 388), 94, (208, 372), rose=6), pel=[3, 24]), K(0.54, "out", b=N(7, 8, (216, 384), 94, (208, 368), rose=2), pel=[3, 21]), K(0.79, "lin", b=N(7, 8, (216, 384), 94, (208, 368)), pel=[3, 21]), END(REST, 0.97)],
        [cue("stamp", 0.48, "floor", (54, 0), size=260, n=8, col="3f4f24"), cue("shake", 0.48, size=7)] + [bri(0.50 + 0.035 * i, "floor", (80 - 90 * i, -6), 12, 1.3) for i in range(4)] + [bri(0.58, "foe", (0, -6), 12, 1.2), cue("dust", 0.56, "foe", size=150, col="5b4c33")], impact=0.56, fx="ward", top=0.16)
    return s.d


def stilt_fowler():
    """He has not been down since the floods. Rules: three points on the ground at all times, or he is in the water; his arms are long and his legs are wood. Fault to expect: knees."""
    s = Foe("stilt_fowler", ("netpole",), planted={"netpole": [35, 642]}, lift_in=["clap"], grips=[{"prop": "netpole", "side": "f", "slide": True}], dyn={"ducks": {"g": 0.5, "max": 14.0}, "decoy": {"g": 0.4, "max": 12.0}, "pouch": {"g": 0.4, "max": 10.0}})
    N = lambda t, h, a, way=-97, f=None, **k: (lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", a, "netpole", way))
    REST = dict(B(), **ZERO)
    NET = (112, 60)
    s.move("Clap-Net", "clap", 1.9, [K(0.18, "io", b=N(4, 5, (108, 208), -92), pel=[0, 3]), K(0.36, "io", b=N(-7, -3, (128, 176), -108), pel=[-5, 0], lean=-1), K(0.45, "lin", b=N(-8, -3, (130, 174), -110), pel=[-6, 0], lean=-1), K(0.54, "heave", b=N(12, 4, (84, 238), -28), pel=[6, 4], lean=2), K(0.59, "out", b=N(15, 7, (82, 256), -12), pel=[7, 5], lean=2), K(0.74, "lin", b=N(13, 6, (84, 254), -14), pel=[6, 4], lean=2), END(REST, 0.95)],
        [cue("dust", 0.55, "foe", size=200), cue("stamp", 0.55, "foe", (0, 0), size=170, n=5), bits(0.55, "foe", (0, -140), "6b5b3c", 9, 0.8), cue("shake", 0.55, size=6)], impact=0.545, fx="crush", stand=False, big=True, **at_("netpole", *NET))
    s.move("Sling Stone", "sling", 1.8, [K(0.18, "io", b=s.to(B(6, 8), "f", (168, 246)), pel=[0, 3]), K(0.35, "io", b=s.to(B(-8, -2), "f", (176, 236)), pel=[-5, 1], lean=-1), K(0.43, "lin", b=s.to(B(-9, -2), "f", (178, 236)), pel=[-6, 1], lean=-1), K(0.50, "snap", b=s.to(B(7, -5), "f", (74, 112)), pel=[4, 1], lean=1), K(0.58, "out", b=s.to(B(10, -4), "f", (70, 146)), pel=[5, 2], lean=1), K(0.73, "lin", b=s.to(B(8, -4), "f", (74, 146)), pel=[4, 2], lean=1), END(REST, 0.95)],
        [at(0.50, send("hurl", "hand_f", (112, 134), 0.24, col="6d6a62", n=1, high=50.0, big=1.6, last=True)), cue("dust", 0.635, "foe", (0, -110), size=80), blood(0.635, -115, 110, (0.8, -0.5)), cue("shake", 0.635, size=4)], impact=0.635, fx="crush", stand=True, let_go=[0.04, 0.90], **NO)
    # he gives one of the ducks a shake, and while you look at that he is somewhere else
    s.move("Decoy", "decoy_", 1.9, [K(0.16, "io", b=dict(B(6, 9), ducks=6, decoy=4), pel=[2, 3])] + [K(round(0.24 + 0.05 * i, 3), "snap", b=dict(B(6 + (1 if i % 2 else -1), 9), decoy=(16 if i % 2 else -14), ducks=(8 if i % 2 else -6)), pel=[2, 3]) for i in range(5)] + [K(0.55, "io", b=dict(B(-10, -6), decoy=0, ducks=-8), pel=[-16, 1], lean=-2), K(0.78, "lin", b=dict(B(-9, -7), ducks=0), pel=[-15, 1], lean=-2), END(REST)],
        [bits(0.24 + 0.10 * i, "decoy", (240, 262), "b9a06a", 4, 0.5) for i in range(3)] + [cue("dust", 0.52, "floor", (0, 0), size=150), bits(0.54, "ducks", (290, 200), "8a7a55", 8, 0.6)], impact=0.52, fx="ward", top=0.16)
    return s.d


def coven_mother():
    """She was a midwife. She is still looking after somebody. Rules: bent double; the staff is a third leg; it is her hand with the cord that works, and her mouth. Fault to expect: a wizard."""
    CORD = {"g": 1.0, "z": 0.9, "max": 180.0, "i": 0.06, "f": 14.0, "free": True}
    s = Foe("coven_mother", ("staff",), planted={"staff": [126, 822]}, lift_in=["ward_"], dyn={"cord": CORD, "charms": {"g": 0.5, "max": 12.0}, "shawl": {"g": 0.15, "max": 4.0}, "skirt": {"g": 0.1, "max": 3.0}})
    F = lambda t, h, f, **k: s.to(B(t, h, **k), "f", f)
    REST = dict(B(), **ZERO)
    LIPS, FINGERS = (176, 330), (164, 340)
    stir = [K(round(0.22 + 0.075 * i, 3), "io", b=F(6 + [0, 2, 0, -2][i % 4], 10, (150 + [0, -26, 0, 26][i % 4], 520 + [-14, 0, 14, 0][i % 4])), pel=[[0, 4, 0, -4][i % 4], 9]) for i in range(6)]
    s.move("Brew the Pool", "brew", 2.2, [K(0.15, "io", b=F(5, 9, (160, 480)), pel=[0, 8])] + stir + [K(0.68, "snap", b=F(-3, -6, (150, 400)), pel=[0, 0]), K(0.79, "lin", b=F(-3, -6, (152, 404)), pel=[0, 0]), END(REST)],
        [cue("fume", 0.24, "hand_f", FINGERS, till=0.64, every=0.05, size=70, way=[1, 0.2], go=60), cue("crown", 0.34, "foe", (0, 6), till=0.62, every=0.07, size=70, wet="venom"), cue("splash", 0.68, "foe", (0, -20), size=200, wet="venom", way=[0.2, -1]), cue("fume", 0.69, "foe", (0, -60), size=150)], impact=0.68, fx="hex", top=0.14)
    pull = [k for i, t in enumerate((0.32, 0.45, 0.58)) for k in (K(t - 0.06, "io", b=F(5, 12, (140, 372 + 6 * i)), pel=[1, 7]), K(t, "snap", b=F(1 - i, 6, (196 + 6 * i, 400)), pel=[-2 - i, 4]))]
    s.move("Knot the Cord", "knot", 2.1, [K(0.18, "io", b=F(5, 12, (142, 372)), pel=[1, 7])] + pull + [K(0.78, "lin", b=F(-2, 4, (210, 402)), pel=[-4, 3]), END(REST)],
        [q for i, t in enumerate((0.32, 0.45, 0.58)) for q in (cue("dust", t, "hand_f", FINGERS, size=34), cue("shake", t, size=1.5 + i))] + [cue("send", 0.56, "hand_f", FINGERS, what="tether", of="thread", high=40.0, hold=0.30, home=0.2, hard=2.2, **{"for": 0.10}), cue("dust", 0.62, "foe", (0, -60), size=110)], impact=0.61, fx="hex", top=0.16)
    s.move("Tend the Coven", "tend", 2.3, [K(0.20, "io", b=F(-3, -3, (178, 352)), pel=[0, 1]), K(0.38, "io", b=F(7, 8, (128, 448)), pel=[4, 9], lean=1), K(0.54, "io", b=F(8, 10, (120, 462)), pel=[5, 10], lean=1), K(0.76, "lin", b=F(8, 9, (122, 460)), pel=[5, 10], lean=1), END(REST, 0.97)],
        [cue("breath", 0.36, "hand_f", FINGERS, till=0.66, every=0.04, size=80, way=[0.5, 0.4], go=70, col="9fb36a"), cue("light", 0.52, "hand_f", FINGERS, size=420, e="fire", hard=1.1, **{"for": 0.8}), cue("breath", 0.56, "foe", (0, -40), till=0.72, every=0.05, size=110, way=[0, -1], go=50, col="9fb36a")], impact=0.56, fx="aid", top=0.16)
    s.move("Spit a Curse", "spit", 1.8, [K(0.18, "io", b=F(4, 8, (190, 384)), pel=[0, 7]), K(0.36, "io", b=F(-6, -8, (206, 396)), pel=[-7, 0], lean=-1), K(0.45, "lin", b=F(-7, -9, (208, 396)), pel=[-8, 0], lean=-1), K(0.51, "snap", b=F(8, 2, (196, 440)), pel=[8, 9], lean=2), K(0.70, "lin", b=F(7, 2, (196, 438)), pel=[7, 8], lean=2), END(REST, 0.95)],
        [cue("drawn", 0.28, "head", LIPS, size=50, n=6, hard=0.4), cue("splash", 0.505, "head", LIPS, size=110, wet="venom", way=[1, -0.2]), at(0.51, send("molten", "head", LIPS, 0.20, of="wine", size=46, high=44.0, last=True)), cue("splash", 0.62, "foe", (0, -110), size=170, wet="venom"), cue("fume", 0.63, "foe", (0, -110), size=130), cue("shake", 0.62, size=3)], impact=0.62, fx="hex", stand=True)
    W = lambda t, h, a, f, **k: s.to(F(t, h, f, **k), "n", a, "staff", -90)
    s.move("Warding Rite", "ward_", 2.0, [K(0.20, "io", b=W(3, 5, (128, 426), (186, 372)), pel=[0, 6]), K(0.38, "io", b=W(-4, -6, (126, 366), (192, 350)), pel=[-2, 0]), K(0.46, "lin", b=W(-4, -6, (126, 364), (192, 350)), pel=[-2, 0]), K(0.52, "in", b=W(5, 7, (128, 414), (176, 384)), pel=[1, 9]), K(0.78, "lin", b=W(4, 6, (128, 412), (176, 382)), pel=[1, 8]), END(REST)],
        [cue("stamp", 0.52, "floor", (230, 0), size=200, n=6), cue("shake", 0.52, size=5), bits(0.52, "charms", (330, 560), "b9a98c", 6, 0.5), cue("fume", 0.54, "staff", (126, 170), size=90), cue("light", 0.53, "staff", (126, 190), size=420, e="void", hard=1.7, **{"for": 0.6}), cue("breath", 0.56, "foe", (0, -60), size=130, col="9fb36a")], impact=0.54, fx="ward", top=0.18)
    return s.d


def tithe_reeve():
    """One in ten, and he has never been wrong, because he is the one who counts. Rules: fat, and light on his feet with it; the pole is in the way of everything behind him; the eels go on after he has stopped. Fault
    to expect: a hungry ogre."""
    EEL = {"g": 1.0, "z": 0.9, "max": 180.0, "i": 0.06, "f": 14.0, "free": True}
    s = Foe("tithe_reeve", dyn=dict({f"eel_{i}": dict(EEL) for i in range(1, 13)}, hat={"g": 0.2, "max": 6.0}, keys={"g": 0.5, "max": 14.0}, goitre={"g": 0.2, "max": 5.0}))
    N = lambda t, h, n, **k: s.to(B(t, h, **k), "n", n)
    F = lambda t, h, f, way=-169, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", f, "pole", way))
    REST = dict(B(), goitre=0, hat=0, **ZERO)
    NOTCH, BUTT, EELS = (150, 370), (118, 254), (520, 176)
    tick = lambda t: [cue("sparks", t, "tally", NOTCH, n=2, hard=0.2), cue("shake", t, size=1.2)]
    s.move("Tap the Tally", "tally_", 2.0, [K(0.18, "io", b=N(4, 9, (188, 400)), pel=[0, 7])] + [k for t in (0.30, 0.41, 0.52) for k in (K(t - 0.045, "io", b=N(4, 11, (194, 394)), pel=[0, 7]), K(t, "snap", b=N(5, 7, (170, 408)), pel=[2, 8]))] + [K(0.62, "io", b=N(7, -6, (124, 404)), pel=[7, 7], lean=1), K(0.79, "lin", b=N(7, -6, (126, 406)), pel=[7, 7], lean=1), END(REST)],
        tick(0.30) + tick(0.41) + tick(0.52) + [cue("light", 0.62, "tally", NOTCH, size=260, e="fire", hard=1.3, **{"for": 0.5}), bits(0.64, "foe", (0, -90), "c9a23a", 9, 0.9, (-0.8, -0.6)), cue("dust", 0.64, "foe", (0, -60), size=110)], impact=0.63, fx="hex", top=0.16)
    # over the top, eels and all
    s.move("Eel Pole", "eels", 1.9, [K(0.16, "io", b=F(4, 5, (156, 262), -172), pel=[0, 9]), K(0.35, "io", b=F(-8, 2, (176, 214), -152), pel=[-11, 5], lean=-2), K(0.45, "lin", b=F(-9, 2, (178, 210), -148), pel=[-12, 5], lean=-2), K(0.55, "heave", b=F(11, 4, (128, 322), 0), pel=[13, 12], lean=3), K(0.60, "out", b=F(15, 7, (130, 362), 16), pel=[15, 17], lean=3), K(0.74, "lin", b=F(13, 6, (132, 360), 14), pel=[13, 15], lean=3), END(REST, 0.95)],
        [*thud(0.555, 260, 8, 8), cue("splash", 0.555, "foe", (0, -90), size=190, wet="venom"), cue("crown", 0.56, "foe", (20, 6), size=110), cue("drip", 0.56, "pole", EELS, n=8, size=160)], impact=0.55, fx="crush", big=True, **at_("pole", *EELS))
    s.move("Pole Sweep", "butt", 1.7, [K(0.16, "io", b=F(4, 5, (160, 268), -170), pel=[0, 9]), K(0.35, "io", b=F(-9, 4, (212, 262), -164), pel=[-15, 9], lean=-3), K(0.44, "lin", b=F(-10, 4, (216, 262), -163), pel=[-16, 9], lean=-3), K(0.52, "in", b=F(9, -5, (104, 280), -174), pel=[18, 11], lean=4), K(0.57, "snap", b=F(11, -6, (92, 284), -176), pel=[21, 12], lean=4), K(0.71, "lin", b=F(9, -5, (102, 282), -175), pel=[18, 11], lean=4), END(REST, 0.95)],
        [*thud(0.525, 240, 7, 7), cue("sparks", 0.525, "foe", (0, -110), n=6), cue("drip", 0.53, "pole", EELS, n=8, size=160)], impact=0.52, fx="crush", **at_("pole", *BUTT))
    s.move("Count the Notches", "count", 2.2, [K(0.18, "io", b=N(3, 11, (202, 392)), pel=[0, 6])] + [K(round(0.27 + 0.065 * i, 3), "io", b=N(3, 13 - (2 if i % 2 else 0), (200 - 3 * i, 392 + (5 if i % 2 else 0))), pel=[0, 6]) for i in range(5)] + [K(0.62, "io", b=N(-5, -8, (214, 410), goitre=-3), pel=[-4, 1], lean=-1), K(0.79, "lin", b=N(-5, -9, (214, 410)), pel=[-4, 1], lean=-1), END(REST, 0.97)],
        tick(0.335) + tick(0.465) + [cue("sparks", 0.60, "keys", n=5, hard=0.4), bits(0.60, "floor", (40, -20), "c9a23a", 7, 0.6), cue("light", 0.61, "tally", NOTCH, size=360, e="fire", hard=1.5, **{"for": 0.7})], impact=0.60, fx="ward", top=0.16)
    return s.d


NEW = {f.__name__: f for f in (barrow_chaplain, physic_of_the_waters, lustral_priest, bath_mistress, abbess, guild_warden, thorn_knight, stilt_fowler, coven_mother, tithe_reeve)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
