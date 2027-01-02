#!/usr/bin/env python3
"""The stately ones, each move its own (2026-12-31). Stately: it is done as it has always been done; nobody hurries, nobody stops halfway, and what is raised is held before it comes down. Words as in revamp_common.py.
  python3 tools/anim/revamp_stately.py [foe ...]"""
import json, math, os, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO

ZERO = dict(upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
END = lambda REST, t=0.96: K(t, "io", b=REST, pel=[0, 0], lean=0)



# What they hold has to be a pose, not the waiting moved by a few degrees: an outside grader failed five out of five (2026-12-31; tools/anim/apart.py asks it). They stand on one spot, so the trunk does what the
# feet do for others: small turns are doubled, large ones kept; and the hips go by the figure's own size (`grand`), not by so many pixels whether he is 470 or 1060 high.
def B(t=0, h=0, **k):
    big = lambda v, top: v if abs(v) >= top else math.copysign(min(abs(v) * 2.1, top), v)
    return dict(dict(torso=round(big(t, 17), 1), head=round(big(h, 14), 1)), **k)


ROBED = {"barrow_chaplain", "bath_mistress", "abbess", "coven_mother", "unburnt_inquisitor", "censer_deacon", "recording_angel", "patroness"}      # a closed hem: they glide, and sink no further than the hem allows


def grand(key, d):
    g = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/rigs_li", key + ".json")))["ground"]; f = g / 474.0
    for n, c in d.items():
        if not isinstance(c, dict) or not isinstance(c.get("keys"), list): continue
        for k in c["keys"]:
            if "pel" not in k: continue
            x, y = k["pel"]
            y = y * f * (1.0 if y < 0 else 1.7)
            k["pel"] = [round(x * f * 1.3, 1), round(min(y, 0.016 * g) if key in ROBED else min(y, 0.075 * g), 1)]
    if key in ROBED:
        d["gait"] = {"glide": 1.0}
        rig = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/rigs_li", key + ".json")))["bones"]      # a long hem that the back turns into the floor lies on it, and the floor is in front
        d["burrows"] = [b for b in rig if b in ("cope", "skirt", "train", "hem", "robe", "gown", "alb", "stole", "veil", "pelvis", "shawl", "stole_end")]
    return d


def at(t, q):      # a thing sent, at its moment
    return dict(q, t=t)


def barrow_chaplain():
    """He buried them, and then he went in after them to finish the service. Rules: the cross is twice his height and he leans on it; the bucket is frozen to the brim; he talks to the floor. Fault to expect: a
    knight with a lance."""
    s = Foe("barrow_chaplain", ("pole",), floor_lift=False, dyn={"bucket": "plumb", "book": {"g": 0.3, "max": 8.0}, "alb": {"g": 0.15, "max": 4.0}})
    F = lambda t, h, a, way=-90, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", (a[0] - (66 if t > 5 else 0), a[1]), "pole", way))
    REST = dict(B(), **ZERO)
    PAIL, TOP = (236, 640), (200, 60)
    drops = lambda t, n=8, k=0.8, way=(1, -0.8): cue("chips", t, "bucket", PAIL, n=n, hard=k, way=list(way))
    s.move("Asperges", "asperges", 2.0, [K(0.20, "io", b=F(17, 14, (252, 492), -80, (214, 640)), pel=[4, 12]), K(0.34, "lin", b=F(17, 14, (252, 492), -80, (216, 642)), pel=[4, 12]), K(0.43, "out", b=F(-10, -12, (226, 436), -90, (96, 404)), pel=[-4, -2]), K(0.53, "io", b=F(-4, -5, (225, 450), -90, (150, 470)), pel=[-2, 0]), K(0.60, "out", b=F(-11, -13, (226, 434), -90, (84, 388)), pel=[-4, -2]), K(0.79, "lin", b=F(-11, -13, (226, 434), -90, (88, 392)), pel=[-4, -2]), END(REST)],
        [cue("splash", 0.41, "bucket", PAIL, size=150, way=[0.7, -1]), drops(0.42), cue("splash", 0.60, "bucket", PAIL, size=150, way=[0.6, -1]), drops(0.61), cue("cold", 0.62, "floor", (20, -60), size=170)], impact=0.44, fx="ward", top=0.16)
    # it does not splash any more. It arrives
    s.move("Frozen Holy Water", "holy", 1.9, [K(0.16, "io", b=F(4, 5, (225, 470), -90, (250, 590)), pel=[0, 8]), K(0.34, "io", b=F(-6, 4, (232, 460), -87, (318, 604)), pel=[-9, 5], lean=-1), K(0.43, "lin", b=F(-7, 4, (232, 460), -87, (322, 602)), pel=[-10, 5], lean=-1), K(0.51, "in", b=F(9, -6, (214, 470), -94, (124, 470)), pel=[10, 11], lean=2), K(0.56, "out", b=F(11, -7, (212, 472), -95, (112, 450)), pel=[12, 13], lean=2), K(0.58, "io", b=F(18, 2, (270, 470), -70, (46, 610)), pel=[16, 15], lean=3), K(0.76, "lin", b=F(18, 3, (270, 470), -70, (48, 616)), pel=[16, 15], lean=3), END(REST, 0.95)],
        [cue("splash", 0.50, "bucket", PAIL, size=260, way=[1, -0.7]), drops(0.50, 18, 1.4, (1, -0.5)), at(0.505, send("frost", "bucket", PAIL, 0.24, hard=0.9)), cue("cold", 0.64, "foe", (0, -60), size=160), cue("chips", 0.64, "foe", (0, -80), n=10)], impact=0.635, fx="hex_all", top=0.16)
    s.move("Processional Cross", "cross_", 1.9, [K(0.16, "io", b=F(4, 5, (222, 480), -88), pel=[0, 8]), K(0.35, "io", b=F(-7, 3, (250, 420), -106), pel=[-10, 3], lean=-2), K(0.45, "lin", b=F(-8, 3, (252, 416), -109), pel=[-11, 3], lean=-2), K(0.55, "heave", b=F(10, 5, (186, 470), -38), pel=[12, 10], lean=3), K(0.60, "out", b=F(13, 7, (180, 492), -24), pel=[14, 14], lean=3), K(0.73, "lin", b=F(11, 6, (182, 490), -26), pel=[12, 13], lean=3), END(REST, 0.95)],
        [cue("chips", 0.36, "pole", TOP, n=6, hard=0.4), *thud(0.555, 290, 10, 9), cue("chips", 0.555, "foe", (0, -110), n=16, hard=1.2), cue("cold", 0.56, "foe", (0, -50), size=150)], impact=0.55, fx="crush", big=True, **at_("pole", *TOP))
    # he says them over you. You are not dead; he has the book open at the place
    knock = [k for t in (0.30, 0.43, 0.56) for k in (K(t - 0.06, "io", b=F(8, 11, (218, 438), -90), pel=[2, 12]), K(t, "in", b=F(10, 15, (218, 478), -90), pel=[2, 15]))]
    s.move("The Last Rites Again", "rites", 2.3, [K(0.16, "io", b=F(8, 12, (220, 470), -90), pel=[1, 12])] + knock + [K(0.66, "io", b=F(17, 14, (214, 500), -94, (216, 560)), pel=[12, 14], lean=2), K(0.80, "lin", b=F(17, 14, (214, 500), -94, (216, 560)), pel=[12, 14], lean=2), END(REST)],
        [q for i, t in enumerate((0.30, 0.43, 0.56)) for q in (cue("stamp", t, "floor", (150, 0), size=110 + 20 * i, n=4), cue("shake", t, size=2 + i), cue("breath", t, "head", (226, 330), size=60, way=[1, 0.2], go=70))] + [cue("cold", 0.60, "foe", (0, -20), till=0.74, every=0.05, size=120, way=[0, -1], go=50)], impact=0.62, fx="hex", top=0.14)
    s.move("Warding Rite", "ward_", 2.1, [K(0.20, "io", b=F(6, 8, (222, 480), -90), pel=[0, 8]), K(0.40, "io", b=F(-9, -12, (226, 352), -98), pel=[-4, -2]), K(0.50, "lin", b=F(-9, -12, (226, 350), -98), pel=[-4, -2]), K(0.58, "in", b=F(12, 2, (150, 440), -72), pel=[14, 10], lean=1), K(0.79, "lin", b=F(12, 2, (152, 440), -73), pel=[14, 10], lean=1), END(REST)],
        [cue("cold", 0.24, "pole", TOP, till=0.52, every=0.04, size=50), cue("light", 0.52, "pole", TOP, size=420, e="frost", hard=1.8, **{"for": 0.7}), cue("stamp", 0.58, "floor", (150, 0), size=150, n=5), cue("spikes", 0.59, "foe", size=80, n=4)], impact=0.58, fx="ward", top=0.16)
    return s.d


def physic_of_the_waters():
    """He has not washed his hands since the waters turned. He recommends them. Rules: he looks at the flask first and at you through it; the flask stays level until he means it. Fault to expect: a bomb thrower."""
    s = Foe("physic_of_the_waters", dyn={"gown": {"g": 0.3, "max": 7.0}, "kit": {"g": 0.3, "max": 7.0}})
    P = lambda t, h, f=(78, 84), n=None, way=90, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", f, "flask", way))
    REST = dict(B(), **ZERO)
    NECK, BELLY = (62, 58), (62, 122)
    boil = lambda t, till, z=40: cue("steam", t, "flask", NECK, till=till, every=0.05, size=z, go=60)
    s.move("Boiling Flask", "flask_", 1.8, [K(0.18, "io", b=P(3, 4, (84, 130)), pel=[0, 6]), K(0.35, "io", b=P(-9, -4, (120, 62)), pel=[-8, 3], lean=-2), K(0.44, "lin", b=P(-10, -4, (122, 60)), pel=[-9, 3], lean=-2), K(0.51, "in", b=P(9, -3, (44, 96)), pel=[9, 7], lean=3), K(0.56, "out", b=P(13, 1, (52, 156)), pel=[11, 11], lean=3), K(0.73, "lin", b=P(11, 0, (54, 152)), pel=[9, 10], lean=3), END(REST, 0.95)],
        [boil(0.20, 0.48, 60), at(0.51, send("fire", "hand_f", (70, 84), 0.26, hard=0.6)), cue("shards", 0.655, "foe", (0, -80), n=10, col="9db7b0", hard=1.1), cue("splash", 0.655, "foe", (0, -80), size=170, wet="honey"), cue("steam", 0.67, "foe", (0, -60), till=0.80, every=0.04, size=120, go=80), cue("shake", 0.655, size=4)], impact=0.655, fx="crush", stand=True, hide=[[0.51, 0.91, ["@flask"]]], **NO)
    # through the flask, which makes you larger
    s.move("Examine", "examine", 2.1, [K(0.18, "io", b=P(5, 4, (74, 134)), pel=[2, 6]), K(0.34, "io", b=P(13, -4, (64, 172), (150, 262)), pel=[9, 11], lean=2), K(0.46, "io", b=P(14, -8, (60, 166), (150, 262)), pel=[10, 11], lean=2), K(0.58, "io", b=P(14, -2, (68, 178), (150, 262)), pel=[10, 12], lean=2), K(0.68, "snap", b=P(3, -8, (76, 120)), pel=[2, 4], lean=0), K(0.80, "lin", b=P(3, -7, (76, 120)), pel=[2, 4], lean=0), END(REST, 0.97)],
        [boil(0.22, 0.66, 34), cue("light", 0.46, "flask", BELLY, size=260, e="fire", hard=1.4, **{"for": 0.5}), cue("steam", 0.52, "foe", (0, -50), till=0.66, every=0.04, size=80, go=50)], impact=0.60, fx="hex", top=0.16)
    swirl = [K(round(0.28 + 0.055 * i, 3), "io", b=P(-2, -6, (78 + [0, 12, 0, -12][i % 4], 92 + [-10, 0, 10, 0][i % 4])), pel=[0, 1]) for i in range(6)]
    s.move("Prescribe a Soak", "soak", 2.1, [K(0.20, "io", b=P(-4, -6, (80, 76)), pel=[0, 0])] + swirl + [K(0.64, "io", b=P(17, 12, (52, 236), (130, 300)), pel=[6, 16], lean=1), K(0.78, "lin", b=P(17, 13, (52, 238), (130, 300)), pel=[6, 16], lean=1), END(REST)],
        [boil(0.28, 0.60), cue("light", 0.60, "flask", BELLY, size=320, e="fire", hard=1.5, **{"for": 0.6}), cue("steam", 0.63, "foe", (0, -40), till=0.76, every=0.04, size=110, go=60)], impact=0.64, fx="aid", top=0.16)
    s.move("Take the Waters", "waters", 2.0, [K(0.20, "io", b=P(6, 8, (82, 158)), pel=[0, 9]), K(0.33, "io", b=P(-4, -10, (100, 176), way=40), pel=[-3, 2]), K(0.43, "io", b=P(-12, -20, (128, 152), (236, 256), way=-28), pel=[-7, 0], lean=-2), K(0.62, "lin", b=P(-13, -22, (130, 148), (236, 254), way=-34), pel=[-8, 0], lean=-2), K(0.70, "io", b=P(14, 14, (62, 196), (150, 272)), pel=[4, 12], lean=0), K(0.80, "lin", b=P(13, 12, (62, 194), (150, 272)), pel=[4, 12], lean=0), END(REST)],
        [cue("drip", 0.46, "head", (126, 176), till=0.62, every=0.05, n=1, size=12, wet="honey"), cue("steam", 0.50, "head", (128, 150), till=0.66, every=0.04, size=50, go=60), cue("fume", 0.69, "head", (120, 165), size=90, way=[1, 0], go=90)], impact=0.56, fx="aid", top=0.16)
    s.move("Warding Rite", "ward_", 2.0, [K(0.20, "io", b=P(6, 8, (82, 136), (150, 262)), pel=[0, 9]), K(0.38, "io", b=P(-9, -14, (112, 30), (150, 236)), pel=[-3, -3]), K(0.59, "lin", b=P(-10, -16, (114, 26), (150, 234)), pel=[-3, -4]), K(0.78, "lin", b=P(-10, -16, (114, 27), (150, 234)), pel=[-3, -4]), END(REST)],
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
    s.move("Aspergillum", "asper", 1.7, [K(0.16, "io", b=N(5, 5, (80, 190), -20), pel=[0, 9]), K(0.35, "io", b=N(-8, -4, (92, 84), -94, (236, 262)), pel=[-11, 4], lean=-3), K(0.44, "lin", b=N(-9, -4, (92, 80), -96, (238, 260)), pel=[-12, 4], lean=-3), K(0.53, "in", b=N(13, 2, (46, 196), 2, (232, 284)), pel=[14, 11], lean=4), K(0.58, "out", b=N(16, 4, (54, 224), 24, (230, 288)), pel=[16, 14], lean=4), K(0.72, "lin", b=N(14, 3, (54, 222), 22, (230, 286)), pel=[14, 13], lean=4), END(REST, 0.95)],
        [*thud(0.535, 200, 7, 7), blood(0.535, -110, 120, (0.5, -0.8)), cue("splash", 0.535, "foe", (0, -100), size=150), cue("steam", 0.55, "foe", (0, -90), size=120)], impact=0.53, fx="crush")
    fl = [k for i, (x, y) in enumerate(((50, 150), (76, 120), (44, 168))) for k in (K(0.26 + 0.14 * i, "io", b=N(-3, -5, (96, 112), -92), pel=[-2, 1]), K(0.32 + 0.14 * i, "snap", b=N(3, -2, (x, y), -20 + 8 * i), pel=[3, 3]))]
    s.move("Bless the Bathers", "bless", 2.2, [K(0.16, "io", b=N(12, 10, (150, 262), 64, (226, 274)), pel=[0, 12])] + fl + [K(0.66, "io", b=N(-8, -12, (74, 92), -78), pel=[-3, -3]), K(0.79, "lin", b=N(-8, -12, (74, 92), -78), pel=[-3, -3]), END(REST)],
        [cue("steam", 0.18, "aspergillum", HEAD, size=60)] + [hot(0.32 + 0.14 * i, 110, (0.8, -0.8)) for i in range(3)] + [cue("steam", 0.62, "foe", (0, -40), till=0.76, every=0.05, size=110, go=50)], impact=0.60, fx="ward", top=0.14)
    s.move("Warding Rite", "ward_", 2.1, [K(0.18, "io", b=N(6, 12, (76, 186), -30), pel=[0, 9]), K(0.30, "io", b=N(-6, -6, (84, 86), -74), pel=[-1, 0]), K(0.42, "io", b=N(8, 4, (74, 214), -6), pel=[1, 7]), K(0.58, "io", b=N(15, 6, (48, 244), 30, (214, 292)), pel=[9, 20], lean=2), K(0.78, "lin", b=N(15, 7, (48, 244), 30, (214, 292)), pel=[9, 20], lean=2), END(REST)],
        [cue("steam", 0.28, "aspergillum", HEAD, till=0.58, every=0.022, size=40, go=14, **{"for": 1.5}), cue("light", 0.57, "aspergillum", HEAD, size=380, e="fire", hard=1.5, **{"for": 0.6}), hot(0.58, 110)], impact=0.58, fx="ward", top=0.16)
    return s.d


def bath_mistress():
    """Nobody leaves until they are clean. Rules: two hands on a ladle as long as she is; she looks at you, never at the ladle; it is heavier full. Fault to expect: a spear."""
    s = Foe("bath_mistress", grips=[{"prop": "ladle", "side": "f", "slide": True}], dyn={"keys": {"g": 0.5, "max": 16.0}, "brush": {"g": 0.4, "max": 12.0}, "apron": {"g": 0.15, "max": 5.0}})
    N = lambda t, h, a, way, **k: s.to(B(t, h, **k), "n", a, "ladle", way)
    REST = dict(B(), **ZERO)
    BOWL = (112, 140)
    s.move("Ladleful", "ladle_", 1.9, [K(0.18, "io", b=N(8, 6, (300, 470), -30), pel=[2, 8]), K(0.35, "io", b=N(14, 8, (352, 478), 14), pel=[-8, 10], lean=-1), K(0.45, "lin", b=N(14, 8, (356, 478), 16), pel=[-9, 10], lean=-1), K(0.53, "in", b=N(-4, -8, (262, 392), -16), pel=[8, 2], lean=1), K(0.58, "out", b=N(-8, -11, (254, 372), 2), pel=[10, 0], lean=1), K(0.74, "lin", b=N(-8, -11, (256, 376), 14), pel=[9, 0], lean=1), END(REST, 0.95)],
        [cue("steam", 0.20, "ladle", BOWL, till=0.50, every=0.05, size=90, go=70), cue("splash", 0.52, "ladle", BOWL, size=230, way=[1, -0.2]), at(0.525, send("water", "ladle", BOWL, 0.20, hard=0.9, high=30.0)), cue("steam", 0.645, "foe", (0, -80), till=0.78, every=0.03, size=160, go=90), cue("crown", 0.65, "foe", (0, 6), size=130), cue("shake", 0.64, size=4)], impact=0.64, fx="crush", stand=True, **NO)
    wag = [K(round(0.28 + 0.06 * i, 3), "snap", b=N(8, (2 if i % 2 else 9), (280, 440 - (8 if i % 2 else 0)), (-42 if i % 2 else -60)), pel=[6, (7 if i % 2 else 9)], lean=1) for i in range(6)]
    s.move("Scold", "scold_", 2.0, [K(0.18, "io", b=N(-3, -8, (300, 420), -66), pel=[-4, 0])] + wag + [K(0.66, "io", b=N(-3, -10, (300, 424), -66), pel=[-3, 0], lean=0), K(0.79, "lin", b=N(-3, -10, (300, 424), -66), pel=[-3, 0], lean=0), END(REST)],
        [cue("drip", 0.28 + 0.12 * i, "ladle", BOWL, n=3, size=60) for i in range(3)] + [cue("breath", 0.34, "head", (318, 190), till=0.56, every=0.06, size=50, way=[1, 0], go=90), cue("sparks", 0.46, "keys", n=3, hard=0.3)], impact=0.58, fx="hex", top=0.16)
    s.move("Attend", "attend", 2.1, [K(0.20, "io", b=N(-4, -4, (300, 430), -66), pel=[-3, 0]), K(0.40, "io", b=N(15, 12, (276, 440), -26), pel=[8, 10], lean=2), K(0.52, "io", b=N(17, 14, (276, 444), -14), pel=[9, 12], lean=2), K(0.70, "lin", b=N(17, 14, (276, 444), -12), pel=[9, 12], lean=2), END(REST)],
        [cue("steam", 0.24, "ladle", BOWL, till=0.68, every=0.06, size=80, go=50), cue("drip", 0.46, "ladle", BOWL, till=0.68, every=0.03, n=2, size=70), cue("steam", 0.56, "foe", (0, -40), till=0.72, every=0.05, size=110, go=50)], impact=0.56, fx="aid", top=0.16)
    # you have missed a place
    s.move("Scrubbing Brush", "scrub", 1.8, [K(0.16, "io", b=N(6, 5, (300, 456), -46), pel=[0, 9]), K(0.35, "io", b=N(-9, 4, (322, 424), -52), pel=[-4, 5]), K(0.44, "lin", b=N(-10, 4, (326, 422), -54), pel=[-4, 5]), K(0.53, "in", b=N(16, 12, (262, 446), -15), pel=[16, 13], lean=2)] + [K(t, "io", b=q, pel=p, lean=l) for t, q, p, l in (
        (0.595, N(5, 7, (290, 438), -17), [-12, 8], 0), (0.66, N(16, 12, (262, 446), -15), [18, 13], 2), (0.725, N(5, 7, (290, 438), -17), [-12, 8], 0), (0.79, N(16, 12, (262, 446), -15), [18, 13], 2))] + [END(REST)],
        [*thud(0.535, 230, 8, 7), cue("splash", 0.535, "foe", (0, -100), size=170), bits(0.69, "foe", (0, -80), "b9a98c", 8, 0.8), cue("shake", 0.69, size=3), cue("steam", 0.55, "foe", (0, -90), size=130)], stand=True, impact=0.53, fx="crush", **at_("ladle", *BOWL))
    return s.d


def abbess():
    """She has not spoken since they bricked the door, and nothing in her house has been allowed to rot. Rules: the crook is upright unless she means it; her head turns, her robes do not; salt falls off her. Fault to
    expect: a wizard."""
    s = Foe("abbess", ("crosier",), floor_lift=False, grips=[{"prop": "crosier", "side": "f", "slide": True}], dyn={"veil": {"g": 0.3, "max": 8.0}, "cope": {"g": 0.1, "max": 4.0}})
    N = lambda t, h, a, way=-90, **k: s.to(B(t, h, **k), "n", a, "crosier", way)
    REST = dict(B(), **ZERO)
    CROOK, FOOT = (190, 110), (185, 0)
    salt = lambda t, on="foe", at_=(0, -80), n=10, k=0.8, way=(0, 1): cue("shards", t, on, at_, n=n, col="e6e2d8", hard=k, way=list(way), big=4.0)
    s.move("Silent Sermon", "sermon", 2.4, [K(0.20, "io", b=N(3, 2, (244, 412)), pel=[0, 8]), K(0.40, "io", b=N(-9, -13, (244, 286), -92), pel=[-3, -3]), K(0.58, "lin", b=N(-10, -14, (244, 282), -92), pel=[-3, -3]), K(0.64, "in", b=N(12, -2, (100, 424), -106), pel=[9, 14]), K(0.80, "lin", b=N(12, -1, (100, 424), -106), pel=[9, 14]), END(REST, 0.97)],
        [cue("drawn", 0.34, "crosier", CROOK, size=90, n=10, hard=0.6), cue("light", 0.52, "crosier", CROOK, size=520, e="frost", hard=1.6, **{"for": 0.7}), cue("stamp", 0.64, "floor", FOOT, size=170, n=5), salt(0.64, "floor", FOOT, 12, 0.8, (0, -1)), cue("shake", 0.64, size=4), at(0.64, send("along", "floor", FOOT, 0.30, of="water", hard=0.9))], impact=0.74, fx="hex_all", top=0.16)
    s.move("Salt the Wound", "salt", 1.8, [K(0.16, "io", b=N(4, 4, (246, 410), -84), pel=[0, 8]), K(0.35, "io", b=N(-7, 2, (304, 420), -74), pel=[-10, 3], lean=-2), K(0.44, "lin", b=N(-8, 2, (308, 420), -72), pel=[-11, 3], lean=-2), K(0.53, "in", b=N(9, -4, (208, 400), -44), pel=[12, 2], lean=1), K(0.58, "out", b=N(9, -4, (202, 418), -28), pel=[14, 2], lean=1), K(0.68, "snap", b=N(5, 2, (246, 412), -40), pel=[4, 2], lean=0), K(0.76, "lin", b=N(4, 2, (248, 410), -44), pel=[3, 2], lean=0), END(REST)],
        [blood(0.535, -110, 130, (0.6, -0.7)), *thud(0.535, 200, 6, 6), salt(0.55, n=18, k=1.0, way=(0.4, -0.7)), blood(0.67, -100, 90, (-1, -0.2))], impact=0.53, fx="crush", **at_("crosier", *CROOK))
    s.move("Last Rites", "rites", 2.2, [K(0.20, "io", b=N(5, 12, (240, 404), -84), pel=[0, 8]), K(0.38, "io", b=N(8, 15, (222, 400), -66), pel=[5, 10], lean=1), K(0.50, "io", b=N(9, 18, (218, 406), -60), pel=[6, 12], lean=1), K(0.76, "lin", b=N(9, 18, (218, 406), -60), pel=[6, 12], lean=1), END(REST)],
        [cue("light", 0.44, "crosier", CROOK, size=420, e="frost", hard=1.5, **{"for": 0.8}), salt(0.42, "crosier", CROOK, 5, 0.3), salt(0.50, "crosier", CROOK, 5, 0.3), cue("cold", 0.54, "foe", (0, -50), till=0.70, every=0.05, size=100, way=[0, -1], go=40)], impact=0.56, fx="aid", top=0.16)
    # up one side, across, down the other. There is no door there now
    s.move("Seal the Door", "seal", 2.3, [K(0.16, "io", b=N(5, 4, (226, 420), -80), pel=[3, 6]), K(0.28, "io", b=N(-5, -6, (226, 330), -80), pel=[2, -1]), K(0.44, "io", b=N(-4, -6, (262, 340), -100), pel=[-5, 0]), K(0.60, "io", b=N(6, 2, (232, 400), -24), pel=[6, 5], lean=1), K(0.66, "in", b=N(13, 6, (214, 428), 2), pel=[10, 10], lean=2), K(0.79, "lin", b=N(13, 6, (214, 428), 2), pel=[10, 10], lean=2), END(REST, 0.97)],
        [cue("ash", 0.20, "crosier", CROOK, till=0.52, every=0.022, size=34, go=8, col="e6e2d8", **{"for": 1.6}), cue("stamp", 0.66, "floor", FOOT, size=230, n=7, col="cfcabd"), cue("shake", 0.66, size=6), cue("fall", 0.66, "foe", (0, -40), col="cfcabd", n=6, **{"for": 0.14}), salt(0.72, n=14, k=1.0, way=(0, -1))], impact=0.72, fx="hex", top=0.14)
    s.move("Warding Rite", "ward_", 2.0, [K(0.20, "io", b=N(4, 4, (226, 404), -94), pel=[-1, 6]), K(0.36, "io", b=N(-3, 4, (170, 372), -98), pel=[-3, 3], lean=-1), K(0.48, "lin", b=N(-3, 4, (168, 368), -98), pel=[-3, 3], lean=-1), K(0.58, "io", b=N(5, 4, (110, 334), -96), pel=[-4, 2], lean=-1), K(0.78, "lin", b=N(5, 4, (110, 334), -96), pel=[-4, 2], lean=-1), END(REST)],
        [cue("light", 0.57, "crosier", CROOK, size=460, e="frost", hard=1.9, **{"for": 0.7}), salt(0.58, "crosier", CROOK, 9, 0.7, (0.6, -0.6)), cue("spikes", 0.60, "foe", size=80, n=4)], impact=0.59, fx="ward", top=0.18)
    return s.d


def guild_warden():
    """He measures what you are and finds you under size. Rules: the rod stands beside him unless it is being used; he looks at the mark, then at you; nothing he does is angry. Fault to expect: a spearman."""
    s = Foe("guild_warden", ("rod",), lift_in=["mark_", "measure"], planted={"rod": [103, 474]}, grips=[], dyn={"ledger": {"g": 0.4, "max": 12.0}, "skirt": {"g": 0.3, "max": 7.0}})
    F = lambda t, h, a, way=-90, **k: s.to(s.to(B(t, h, **k), "f", a, "rod", way), "n", (196, 300))      # the near fist was drawn shut beside the rod and never round it (graded three times): it rests at the belt
    REST = dict(B(), **ZERO)
    STAMP = (104, 86)
    s.move("Guild Mark", "mark_", 1.8, [K(0.16, "io", b=F(4, 5, (104, 216), -84), pel=[0, 7]), K(0.35, "io", b=F(-6, 5, (138, 246), -58), pel=[-9, 7], lean=-2), K(0.44, "lin", b=F(-7, 5, (141, 248), -56), pel=[-10, 7], lean=-2), K(0.52, "in", b=F(10, -4, (66, 234), -16), pel=[12, 9], lean=3), K(0.56, "snap", b=F(12, -5, (58, 236), -12), pel=[14, 10], lean=3), K(0.69, "lin", b=F(10, -4, (62, 236), -14), pel=[12, 9], lean=3), K(0.80, "io", b=F(-1, 3, (108, 230), -60), pel=[0, 4], lean=0), END(REST)],
        [cue("embers", 0.34, "rod", STAMP, till=0.50, every=0.04, n=2, hard=0.4), cue("sparks", 0.525, "foe", (0, -110), n=12), cue("steam", 0.53, "foe", (0, -110), till=0.68, every=0.03, size=60, way=[0, -1], go=60), cue("light", 0.525, "foe", (0, -110), size=380, e="fire", hard=2.2, **{"for": 0.5}), cue("shake", 0.525, size=5)], impact=0.52, fx="pierce", **at_("rod", *STAMP))
    rap = [k for t in (0.34, 0.45) for k in (K(t - 0.05, "io", b=F(6, 11, (104, 216)), pel=[1, 6]), K(t, "in", b=F(7, 13, (104, 232)), pel=[1, 8]))]
    s.move("Fine", "fine_", 2.0, [K(0.20, "io", b=F(6, 13, (104, 228)), pel=[1, 7])] + rap + [K(0.55, "io", b=F(-4, -9, (104, 214)), pel=[-1, 0]), K(0.60, "in", b=F(-2, -7, (104, 232)), pel=[0, 3]), K(0.79, "lin", b=F(-3, -8, (104, 228)), pel=[0, 2]), END(REST)],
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
    s.move("Briar Guard", "briar", 2.0, [K(0.20, "io", b=N(4, 6, (252, 372), -62, (176, 330), rose=3), pel=[0, 9]), K(0.36, "io", b=N(-3, -3, (236, 330), -84, (188, 268), rose=-3), pel=[-2, 1]), K(0.44, "in", b=N(5, 7, (190, 356), -72, (196, 276), rose=4), pel=[2, 20]), K(0.50, "out", b=N(4, 6, (190, 352), -72, (196, 272), rose=1), pel=[2, 17]), K(0.79, "lin", b=N(4, 6, (190, 352), -72, (196, 272)), pel=[2, 17]), END(REST)],
        [bri(0.36, "torso", (350, 250), 7, 0.5), cue("stamp", 0.44, "floor", (0, 0), size=190, n=6, col="3f4f24"), bri(0.45, "floor", (40, -10), 12, 1.0), bri(0.48, "floor", (-60, -10), 12, 1.0), cue("shake", 0.44, size=4)], impact=0.45, fx="ward", top=0.16)
    s.move("Thorn Blade", "blade", 1.8, [K(0.16, "io", b=N(4, 5, (262, 376), -40, rose=2), pel=[0, 9]), K(0.35, "io", b=N(-9, 2, (356, 300), -128, (170, 320), rose=-5), pel=[-12, 6], lean=-3), K(0.45, "lin", b=N(-10, 2, (360, 296), -132, (170, 318), rose=-5), pel=[-13, 6], lean=-3), K(0.54, "heave", b=N(12, -3, (190, 352), -4, (196, 340), rose=6), pel=[15, 12], lean=4), K(0.59, "out", b=N(15, -3, (188, 384), 24, (204, 348), rose=3), pel=[17, 15], lean=4), K(0.73, "lin", b=N(13, -3, (192, 382), 22, (204, 346)), pel=[15, 14], lean=4), END(REST, 0.95)],
        [*thud(0.545, 210, 6, 7), blood(0.545, -100, 200, (0.6, -0.7)), bri(0.545, "foe", (0, -100), 9, 0.9, (0.5, -0.8)), blood(0.60, -80, 110, (0.3, -0.9))], impact=0.54, fx="melee", big=True)
    # it puts the sword in the ground, and the ground answers
    s.move("Hedge Wall", "hedge", 2.3, [K(0.18, "io", b=N(-2, -3, (252, 320), -66, rose=-2), pel=[0, 2]), K(0.32, "io", b=N(-4, -6, (214, 270), -18, (196, 300), rose=-4), pel=[-2, 0]), K(0.40, "io", b=N(-4, -6, (212, 268), 64, (206, 290), rose=-4), pel=[-2, -1]), K(0.48, "in", b=N(8, 9, (216, 388), 94, (208, 372), rose=6), pel=[3, 24]), K(0.54, "out", b=N(7, 8, (216, 384), 94, (208, 368), rose=2), pel=[3, 21]), K(0.79, "lin", b=N(7, 8, (216, 384), 94, (208, 368)), pel=[3, 21]), END(REST, 0.97)],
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
    s.move("Sling Stone", "sling", 1.8, [K(0.18, "io", b=s.to(N(0, 2, (92, 214), -90), "f", (168, 246)), pel=[0, 3]), K(0.35, "io", b=s.to(N(-2, 2, (84, 218), -88), "f", (190, 250)), pel=[2, 3]), K(0.43, "lin", b=s.to(N(-2, 2, (84, 218), -88), "f", (192, 250)), pel=[2, 3]), K(0.50, "snap", b=s.to(B(7, -5), "f", (74, 112)), pel=[4, 1], lean=1), K(0.58, "out", b=s.to(B(10, -4), "f", (70, 146)), pel=[5, 2], lean=1), K(0.73, "lin", b=s.to(B(8, -4), "f", (74, 146)), pel=[4, 2], lean=1), END(REST, 0.95)],
        [at(0.50, send("hurl", "hand_f", (112, 134), 0.24, col="6d6a62", n=1, high=50.0, big=1.6, last=True)), cue("dust", 0.635, "foe", (0, -110), size=80), blood(0.635, -115, 110, (0.8, -0.5)), cue("shake", 0.635, size=4)], impact=0.635, fx="crush", stand=True, let_go=[0.04, 0.90], **NO)
    # he gives one of the ducks a shake, and while you look at that he is somewhere else
    s.move("Decoy", "decoy_", 1.9, [K(0.16, "io", b=dict(B(1, 2), ducks=6, decoy=4), pel=[2, 3])] + [K(round(0.24 + 0.05 * i, 3), "snap", b=dict(B(1 + (1 if i % 2 else -1), 2), decoy=(16 if i % 2 else -14), ducks=(8 if i % 2 else -6)), pel=[2, 3]) for i in range(5)] + [K(0.55, "io", b=dict(N(-9, -3, (108, 222), -103, (98, 164)), decoy=0, ducks=-8), pel=[-16, 1], lean=-2), K(0.78, "lin", b=dict(N(-8, -3, (108, 222), -103, (98, 164)), ducks=0), pel=[-15, 1], lean=-2), END(REST)],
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
    s.move("Brew the Pool", "brew", 2.2, [K(0.15, "io", b=F(5, 9, (160, 480)), pel=[0, 8])] + stir + [K(0.68, "snap", b=F(-7, -9, (102, 300)), pel=[2, -2]), K(0.79, "lin", b=F(-7, -9, (104, 302)), pel=[2, -2]), END(REST)],
        [cue("fume", 0.24, "hand_f", FINGERS, till=0.64, every=0.05, size=70, way=[1, 0.2], go=60), cue("crown", 0.34, "foe", (0, 6), till=0.62, every=0.07, size=70, wet="venom"), cue("splash", 0.68, "foe", (0, -20), size=200, wet="venom", way=[0.2, -1]), cue("fume", 0.69, "foe", (0, -60), size=150)], impact=0.68, fx="hex", top=0.14)
    pull = [k for i, t in enumerate((0.32, 0.45, 0.58)) for k in (K(t - 0.06, "io", b=F(-5, -6, (116, 320 + 6 * i)), pel=[-2, -1]), K(t, "snap", b=F(9 + 2 * i, 11, (206 + 6 * i, 470)), pel=[2, 9]))]
    s.move("Knot the Cord", "knot", 2.1, [K(0.18, "io", b=F(5, 12, (142, 372)), pel=[1, 7])] + pull + [K(0.78, "lin", b=F(2, 12, (262, 440)), pel=[-6, 6]), END(REST)],
        [q for i, t in enumerate((0.32, 0.45, 0.58)) for q in (cue("dust", t, "hand_f", FINGERS, size=34), cue("shake", t, size=1.5 + i))] + [cue("send", 0.56, "hand_f", FINGERS, what="tether", of="thread", high=40.0, hold=0.30, home=0.2, hard=2.2, **{"for": 0.10}), cue("dust", 0.62, "foe", (0, -60), size=110)], impact=0.61, fx="hex", top=0.16)
    s.move("Tend the Coven", "tend", 2.3, [K(0.20, "io", b=F(-3, -3, (178, 352)), pel=[0, 1]), K(0.38, "io", b=F(7, 8, (128, 448)), pel=[4, 9], lean=1), K(0.54, "io", b=F(8, 10, (120, 462)), pel=[5, 10], lean=1), K(0.76, "lin", b=F(8, 9, (122, 460)), pel=[5, 10], lean=1), END(REST, 0.97)],
        [cue("breath", 0.36, "hand_f", FINGERS, till=0.66, every=0.04, size=80, way=[0.5, 0.4], go=70, col="9fb36a"), cue("light", 0.52, "hand_f", FINGERS, size=420, e="fire", hard=1.1, **{"for": 0.8}), cue("breath", 0.56, "foe", (0, -40), till=0.72, every=0.05, size=110, way=[0, -1], go=50, col="9fb36a")], impact=0.56, fx="aid", top=0.16)
    s.move("Spit a Curse", "spit", 1.8, [K(0.18, "io", b=F(4, 8, (190, 384)), pel=[0, 7]), K(0.36, "io", b=F(-6, -8, (206, 396)), pel=[-7, 0], lean=-1), K(0.45, "lin", b=F(-7, -9, (208, 396)), pel=[-8, 0], lean=-1), K(0.51, "snap", b=F(-3, -10, (236, 404)), pel=[16, 2], lean=2), K(0.70, "lin", b=F(-3, -10, (236, 404)), pel=[16, 2], lean=2), END(REST, 0.95)],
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
    s.move("Tap the Tally", "tally_", 2.0, [K(0.18, "io", b=N(4, 9, (188, 400)), pel=[0, 7])] + [k for t in (0.30, 0.41, 0.52) for k in (K(t - 0.045, "io", b=N(4, 11, (194, 394)), pel=[0, 7]), K(t, "snap", b=N(5, 7, (170, 408)), pel=[2, 8]))] + [K(0.62, "io", b=N(15, -10, (88, 372)), pel=[14, 12], lean=2), K(0.79, "lin", b=N(15, -10, (90, 374)), pel=[14, 12], lean=2), END(REST)],
        tick(0.30) + tick(0.41) + tick(0.52) + [cue("light", 0.62, "tally", NOTCH, size=260, e="fire", hard=1.3, **{"for": 0.5}), bits(0.64, "foe", (0, -90), "c9a23a", 9, 0.9, (-0.8, -0.6)), cue("dust", 0.64, "foe", (0, -60), size=110)], impact=0.63, fx="hex", top=0.16)
    # over the top, eels and all
    s.move("Eel Pole", "eels", 1.9, [K(0.16, "io", b=F(4, 5, (156, 262), -172), pel=[0, 6]), K(0.35, "io", b=F(-8, 2, (176, 214), -152), pel=[-3, 5]), K(0.45, "lin", b=F(-9, 2, (178, 210), -148), pel=[-3, 5]), K(0.55, "heave", b=F(7, 2, (122, 262), -26), pel=[3, 6]), K(0.60, "out", b=F(9, 3, (120, 276), -18), pel=[3, 6]), K(0.74, "lin", b=F(8, 3, (122, 274), -19), pel=[3, 6]), END(REST, 0.95)],
        [*thud(0.555, 260, 8, 8), cue("splash", 0.555, "foe", (0, -90), size=190, wet="venom"), cue("crown", 0.56, "foe", (20, 6), size=110), cue("drip", 0.56, "pole", EELS, n=8, size=160)], stand=True, impact=0.55, fx="crush", big=True, **at_("pole", *EELS), short=0.5)
    s.move("Pole Sweep", "butt", 1.7, [K(0.16, "io", b=F(4, 5, (160, 268), -170), pel=[0, 6]), K(0.35, "io", b=F(-9, 4, (212, 262), -164), pel=[-3, 6]), K(0.44, "lin", b=F(-10, 4, (216, 262), -163), pel=[-3, 6]), K(0.52, "in", b=F(13, 4, (108, 350), 20), pel=[3, 6]), K(0.57, "snap", b=F(17, 8, (120, 404), 46), pel=[3, 6]), K(0.71, "lin", b=F(16, 7, (122, 402), 45), pel=[3, 6]), END(REST, 0.95)],
        [*thud(0.525, 240, 7, 7), cue("sparks", 0.525, "foe", (0, -110), n=6), cue("drip", 0.53, "pole", EELS, n=8, size=160)], stand=True, impact=0.52, fx="crush", **at_("pole", *EELS), short=0.5)
    s.move("Count the Notches", "count", 2.2, [K(0.18, "io", b=N(3, 11, (202, 392)), pel=[0, 6])] + [K(round(0.27 + 0.065 * i, 3), "io", b=N(3, 13 - (2 if i % 2 else 0), (200 - 3 * i, 392 + (5 if i % 2 else 0))), pel=[0, 6]) for i in range(5)] + [K(0.62, "io", b=N(27, 18, (134, 500), goitre=4), pel=[4, 30]), K(0.79, "lin", b=N(28, 19, (134, 504)), pel=[4, 31]), END(REST, 0.97)],
        tick(0.335) + tick(0.465) + [cue("sparks", 0.60, "keys", n=5, hard=0.4), bits(0.60, "floor", (40, -20), "c9a23a", 7, 0.6), cue("light", 0.61, "tally", NOTCH, size=360, e="fire", hard=1.5, **{"for": 0.7})], impact=0.60, fx="ward", top=0.16)
    return s.d


SWING = {"g": 1.0, "z": 0.45, "max": 150.0, "i": 0.35, "f": 9.0, "free": True}


def canary_priest():
    """The bird died first, as it was meant to, and he took that for a sign. Rules: the cage is held higher than his own head; he sings at it, not at you; the gas comes out of the cage. Fault to expect: a lamp bearer."""
    s = Foe("canary_priest", dyn={"cage": dict(SWING), "book": "upright", "stole": {"g": 0.3, "max": 8.0}, "skirt": {"g": 0.2, "max": 5.0}})
    P = lambda t, h, f=None, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", f) if f else B(t, h, **k))
    REST = dict(B(), **ZERO)
    BIRD, MOUTH = (72, 205), (146, 168)
    gas = lambda t, till, z=90, way=(1, 0.5), go=80: cue("fume", t, "cage", BIRD, till=till, every=0.045, size=z, way=list(way), go=go)
    sing = [k for i, t in enumerate((0.32, 0.45, 0.58)) for k in (K(t - 0.05, "io", b=P(2, 2, (74, 164), (176, 268)), pel=[-1, 4]), K(t, "io", b=P(-7 - i, -12 - 2 * i, (54 - 4 * i, 176), (216, 240)), pel=[-3, -1]))]
    s.move("Hymn to the Gas", "hymn", 2.3, [K(0.18, "io", b=P(3, 9, (92, 110), (150, 262)), pel=[1, 5])] + sing + [K(0.79, "lin", b=P(-9, -16, (46, 176), (218, 238)), pel=[-2, -1]), END(REST)],
        [q for i, t in enumerate((0.32, 0.45, 0.58)) for q in (cue("breath", t, "head", MOUTH, size=50 + 12 * i, way=[1, -0.3], go=90), cue("light", t, "cage", BIRD, size=180 + 60 * i, e="fire", hard=1.0, **{"for": 0.35}))] + [gas(0.30, 0.66, 80, (0.8, 1)), at(0.44, send("gust", "cage", BIRD, 0.30, of="fume", hard=1.5))], impact=0.62, fx="hex_all", top=0.16)
    s.move("Yellow Censer", "censer", 2.1, [K(0.16, "io", b=P(3, 4, (104, 128)), pel=[-2, 5])] + [K(round(0.28 + 0.12 * i, 3), "io", b=P((-4 if i % 2 else 7), (-4 if i % 2 else 4), ((94, 92) if i % 2 else (54, 138))), pel=[(-5 if i % 2 else 7), 4]) for i in range(4)] + [K(0.78, "io", b=P(2, 2, (76, 118)), pel=[1, 4]), END(REST)],
        [gas(0.24, 0.70, 110), at(0.42, send("gust", "cage", BIRD, 0.24, of="fume", hard=1.7))], impact=0.56, fx="hex_all", top=0.14)
    s.move("Swing the Cage", "swing", 1.7, [K(0.16, "io", b=P(4, 6, (96, 140)), pel=[1, 6]), K(0.34, "io", b=P(-11, 2, (208, 100), (190, 270)), pel=[-11, 4], lean=-3), K(0.44, "lin", b=P(-12, 2, (212, 98), (190, 270)), pel=[-12, 4], lean=-3), K(0.53, "heave", b=P(14, -4, (44, 138), (180, 286)), pel=[14, 9], lean=5), K(0.59, "out", b=P(18, 0, (52, 176), (172, 290)), pel=[16, 12], lean=5), K(0.74, "lin", b=P(16, 0, (54, 172), (172, 288)), pel=[14, 11], lean=5), END(REST, 0.95)],
        [*thud(0.535, 170, 5, 6), cue("sparks", 0.535, "foe", (0, -100), n=8), cue("shards", 0.535, "foe", (0, -110), n=8, col="d9b23a", hard=0.9), cue("fume", 0.54, "foe", (0, -90), size=130)], impact=0.53, fx="crush", big=True, **at_("cage", *BIRD), back=(0.18, 0.50, "f"))
    # he lowers it to look at the bird. The bird is lying down. He is satisfied, and shows it to the others
    s.move("Bless the Flock", "bless", 2.3, [K(0.20, "io", b=P(6, 12, (84, 168), (156, 272)), pel=[2, 7]), K(0.36, "lin", b=P(7, 14, (86, 172), (156, 274)), pel=[2, 8]), K(0.52, "io", b=P(-4, -10, (82, 76)), pel=[-1, 0]), K(0.64, "io", b=P(-5, -11, (104, 72)), pel=[-3, 0]), K(0.79, "lin", b=P(-5, -11, (100, 73)), pel=[-3, 0]), END(REST)],
        [cue("light", 0.34, "cage", BIRD, size=200, e="fire", hard=1.1, **{"for": 0.5}), cue("light", 0.54, "cage", BIRD, size=420, e="fire", hard=1.5, **{"for": 0.8}), cue("breath", 0.56, "foe", (0, -40), till=0.72, every=0.05, size=110, way=[0, -1], go=50, col="d8c46a")], impact=0.57, fx="aid", top=0.16)
    s.move("Warding Rite", "ward_", 2.0, [K(0.20, "io", b=P(-4, -6, (92, 74), (170, 246)), pel=[-2, -1]), K(0.44, "io", b=P(-9, -12, (96, 52), (178, 238)), pel=[-3, -3]), K(0.56, "in", b=P(16, 12, (64, 196), (150, 286)), pel=[6, 22], lean=1), K(0.79, "lin", b=P(16, 12, (64, 196), (150, 286)), pel=[6, 22], lean=1), END(REST)],
        [cue("light", 0.55, "cage", BIRD, size=420, e="fire", hard=1.7, **{"for": 0.6}), cue("stamp", 0.56, "floor", (0, 0), size=130, n=4), cue("fume", 0.57, "foe", (0, -60), size=130), cue("shake", 0.56, size=3)], impact=0.57, fx="ward", top=0.18)
    return s.d


def unburnt_inquisitor():
    """They burned him twice and he thanked them for the trouble. Rules: he does not raise his voice or hurry his arm; the book stays open at the page; the torch points, and where it points is guilty. Fault to
    expect: a wizard with a fireball."""
    s = Foe("unburnt_inquisitor", floor_lift=False, dyn={"skirt": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}, "cope": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}, "keys": {"g": 0.5, "max": 12.0}, "lappets": {"g": 0.3, "max": 8.0}})
    F = lambda t, h, a, way=-83, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", a, "torch", way))
    REST = dict(B(), **ZERO)
    FLAME = (190, 130)
    flare = lambda t, z=420, h=1.8, d=0.6: cue("light", t, "torch", FLAME, size=z, e="void", hard=h, **{"for": d})
    s.move("Accuse", "accuse", 2.0, [K(0.18, "io", b=F(2, 9, (216, 262), -88, (300, 356)), pel=[0, 3]), K(0.34, "io", b=F(-3, -2, (232, 216), -102), pel=[-5, 0]), K(0.46, "io", b=F(3, 1, (118, 268), -24), pel=[6, 4], lean=1), K(0.52, "out", b=F(4, 2, (108, 272), -16), pel=[7, 4], lean=1), K(0.79, "lin", b=F(4, 2, (110, 272), -18), pel=[7, 4], lean=1), END(REST)],
        [cue("embers", 0.44, "torch", FLAME, till=0.60, every=0.04, n=2, hard=0.5), flare(0.51), cue("light", 0.54, "foe", (0, -110), size=300, e="void", hard=1.6, **{"for": 0.6}), cue("breath", 0.50, "head", (290, 240), size=70, way=[1, 0], go=60)], impact=0.53, fx="hex", top=0.16)
    # as it is done: the page, then the torch turned over and put out on the floor; and it is not the torch that goes out
    s.move("The Sentence", "sentence", 2.2, [K(0.18, "io", b=F(2, 11, (214, 262), -86, (296, 352)), pel=[0, 3]), K(0.33, "io", b=F(-4, -3, (222, 200), -96), pel=[-4, 0]), K(0.41, "lin", b=F(-4, -3, (222, 198), -96), pel=[-4, 0]), K(0.47, "io", b=F(1, 2, (140, 290), 20), pel=[3, 4]), K(0.53, "in", b=F(9, 8, (168, 410), 78), pel=[9, 12], lean=1), K(0.73, "lin", b=F(9, 9, (168, 412), 78), pel=[9, 12], lean=1), END(REST)],
        [cue("sparks", 0.53, "torch", FLAME, n=14), cue("embers", 0.53, "torch", FLAME, till=0.66, every=0.03, n=3, hard=0.7), flare(0.53, 460, 2.0), cue("shake", 0.53, size=4), at(0.535, send("along", "torch", FLAME, 0.22, of="fire", hard=1.4)), cue("light", 0.66, "foe", (0, -90), size=480, e="fire", hard=2.4, **{"for": 0.6}), cue("embers", 0.66, "foe", (0, -80), till=0.76, every=0.03, n=4, hard=0.9), cue("shake", 0.66, size=6)], impact=0.655, fx="burst", stand=True, big=True)
    s.move("Verdict", "verdict", 1.8, [K(0.17, "io", b=F(4, 5, (214, 284), -88, (310, 372)), pel=[0, 8]), K(0.35, "io", b=F(-7, 2, (252, 202), -128, (330, 364)), pel=[-9, 4], lean=-2), K(0.45, "lin", b=F(-8, 2, (254, 198), -131, (330, 364)), pel=[-10, 4], lean=-2), K(0.54, "heave", b=F(10, -2, (124, 300), -4, (330, 380)), pel=[12, 9], lean=4), K(0.59, "out", b=F(13, 0, (126, 334), 16, (328, 384)), pel=[14, 12], lean=4), K(0.73, "lin", b=F(12, 0, (128, 332), 14, (328, 384)), pel=[13, 11], lean=4), END(REST, 0.95)],
        [*thud(0.545, 210, 6, 7), cue("sparks", 0.545, "foe", (0, -110), n=16), cue("embers", 0.55, "foe", (0, -90), till=0.64, every=0.03, n=3, hard=0.8), cue("light", 0.545, "foe", (0, -100), size=420, e="fire", hard=2.2, **{"for": 0.4})], impact=0.54, fx="crush", big=True, **at_("torch", *FLAME))
    # a cross in the air, slowly, in fire
    s.move("Absolve", "absolve", 2.4, [K(0.18, "io", b=F(6, 10, (210, 276)), pel=[0, 6]), K(0.30, "io", b=F(-7, -9, (206, 160), -86), pel=[-2, -2]), K(0.42, "io", b=F(8, 8, (176, 346), -80), pel=[3, 8]), K(0.49, "io", b=F(-3, 0, (262, 250), -104), pel=[-5, 1]), K(0.60, "io", b=F(3, 0, (130, 240), -60), pel=[8, 3], lean=1), K(0.70, "io", b=F(-7, -10, (214, 158), -88), pel=[-1, -2], lean=0), K(0.80, "lin", b=F(-7, -10, (214, 158), -88), pel=[-1, -2], lean=0), END(REST, 0.97)],
        [cue("embers", 0.28, "torch", FLAME, till=0.60, every=0.02, n=1, hard=0.15), flare(0.59, 480, 1.6, 0.8), cue("breath", 0.60, "foe", (0, -40), till=0.74, every=0.05, size=120, way=[0, -1], go=50, col="b9a4e8")], impact=0.60, fx="aid", top=0.14)
    return s.d


def questioner():
    """He asks once. Then he asks with the iron, and he is patient, for he has others in the fire. Rules: never a swing where a push will do; the iron goes in slowly and stays; he looks at the iron, not at you. Fault to
    expect: a smith."""
    s = Foe("questioner", runs=False, dyn={"hood": {"g": 0.2, "max": 6.0}, "tools": {"g": 0.5, "max": 12.0}, "apron": {"g": 0.2, "max": 5.0}})
    N = lambda t, h, a, way=-57, f=None, **k: (lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", a, "tongs", way))
    REST = dict(B(), **ZERO)
    HOT, COALS = (92, 62), (165, 330)
    hiss = lambda t, till, on="foe", a=(0, -120): cue("steam", t, on, a, till=till, every=0.03, size=70, way=[0, -1], go=70)
    s.move("Put to the Question", "question", 2.1, [K(0.16, "io", b=N(4, 5, (250, 244), -62), pel=[0, 7]), K(0.34, "io", b=N(-5, 6, (296, 246), -34), pel=[-9, 6], lean=-2), K(0.42, "lin", b=N(-5, 7, (298, 246), -32), pel=[-10, 6], lean=-2), K(0.50, "io", b=N(2, -4, (190, 196), -30), pel=[6, 2]), K(0.68, "io", b=N(4, -6, (176, 188), -28), pel=[10, 2]), K(0.74, "snap", b=N(3, -5, (184, 190), -30), pel=[8, 2]), END(REST, 0.96)],
        [cue("embers", 0.30, "iron", HOT, till=0.48, every=0.05, n=1, hard=0.3), at(0.44, send("tether", "iron", HOT, 0.06, of="cane", hold=0.24, home=0.08, hard=1.2)), blood(0.505, -115, 70, (0.5, -0.5)), hiss(0.51, 0.72), cue("light", 0.505, "foe", (0, -115), size=340, e="void", hard=2.2, **{"for": 1.0}), cue("sparks", 0.60, "foe", (0, -115), n=8, hard=0.5), cue("shake", 0.505, size=3), cue("shake", 0.66, size=4)], impact=0.505, fx="pierce", stand=True, **NO)
    s.move("Every Iron in the Fire", "irons", 2.3, [K(0.16, "io", b=N(6, 9, (232, 290), -40), pel=[3, 9]), K(0.28, "io", b=N(-6, 4, (300, 214), -84), pel=[-10, 4], lean=-2), K(0.34, "lin", b=N(-7, 4, (302, 210), -88), pel=[-11, 4], lean=-2), K(0.41, "in", b=N(10, -3, (182, 268), -4), pel=[14, 9], lean=4), K(0.46, "out", b=N(13, -1, (190, 306), 16), pel=[15, 12], lean=4), K(0.55, "io", b=N(-4, 3, (286, 226), -74), pel=[-4, 5], lean=0), K(0.63, "in", b=N(14, 2, (176, 290), 6), pel=[14, 26], lean=1), K(0.68, "out", b=N(17, 10, (196, 330), 26), pel=[14, 40], lean=1), K(0.78, "lin", b=N(17, 10, (198, 328), 25), pel=[14, 38], lean=1), END(REST, 0.97)],
        [at(0.40, send("fire", "iron", HOT, 0.10, hard=1.2, black=True)), at(0.62, send("hurl", "iron", HOT, 0.10, col="4b3d63", n=4, high=10.0, big=1.2, long=3.0, last=True)), cue("embers", 0.20, "iron", HOT, till=0.70, every=0.03, n=2, hard=0.6), cue("light", 0.30, "iron", HOT, size=480, e="void", hard=2.0, **{"for": 0.8})] + [q for t, k in ((0.465, 6), (0.685, 9)) for q in (cue("shake", t, size=k), cue("sparks", t, "foe", (0, -110), n=14), cue("light", t, "foe", (0, -110), size=460, e="fire", hard=2.4, **{"for": 0.45}), hiss(t, t + 0.09), blood(t, -110, 120, (0.8, -0.3)))], impact=0.46, hits=[0.46, 0.68], fx="melee", big=True, stand=True, **NO)
    s.move("The Tongs", "tongs_", 1.9, [K(0.16, "io", b=N(4, 6, (254, 246), -58), pel=[0, 7]), K(0.33, "io", b=N(-7, 4, (304, 262), -22), pel=[-13, 8], lean=-3), K(0.41, "lin", b=N(-7, 4, (306, 262), -20), pel=[-14, 8], lean=-3), K(0.48, "in", b=N(17, 8, (150, 292), 12), pel=[14, 18], lean=2), K(0.52, "lin", b=N(17, 8, (150, 296), 14), pel=[14, 18], lean=2), K(0.58, "heave", b=N(-8, 6, (300, 282), -18), pel=[-16, 12], lean=-4), K(0.76, "lin", b=N(-7, 6, (298, 280), -20), pel=[-14, 11], lean=-4), END(REST, 0.96)],
        [at(0.45, send("tether", "iron", HOT, 0.05, of="chain", hold=0.10, home=0.14, high=20.0, hard=1.2, last=True)), blood(0.50, -110, 110, (0.4, -0.6)), cue("sparks", 0.50, "foe", (0, -115), n=6), cue("shake", 0.485, size=5), cue("dust", 0.62, "foe", size=130), cue("shake", 0.64, size=4), cue("dust", 0.64, "floor", (60, 0), size=110)], impact=0.50, fx="pierce", stand=True, **NO)
    # into the coals, turned, and out again whiter
    s.move("Turn the Irons", "turn_", 2.2, [K(0.20, "io", b=N(6, 10, (262, 262), -14), pel=[2, 8], lean=1), K(0.32, "io", b=N(8, 12, (262, 276), 6), pel=[3, 10], lean=1)] + [K(round(0.38 + 0.05 * i, 3), "io", b=N(8, 12, (262 + (4 if i % 2 else -4), 276), (12 if i % 2 else 2)), pel=[3, 10], lean=1) for i in range(4)] + [K(0.62, "out", b=N(-10, -12, (236, 176), -86), pel=[-4, -2]), K(0.79, "lin", b=N(-10, -12, (236, 177), -85), pel=[-4, -2]), END(REST, 0.97)],
        [cue("embers", 0.34, "iron", HOT, till=0.56, every=0.03, n=2, hard=0.5), cue("sparks", 0.43, "iron", HOT, n=7), cue("sparks", 0.53, "iron", HOT, n=7), cue("light", 0.62, "iron", HOT, size=480, e="void", hard=2.2, **{"for": 0.8}), cue("sparks", 0.62, "iron", HOT, n=12)], impact=0.62, fx="ward", top=0.18)
    return s.d


def censer_deacon():
    """He serves at the altar and has not noticed which. Rules: he looks at his own feet; the censer keeps its own time and he follows it; what it leaves in the air does not rise. Fault to expect: a flail."""
    s = Foe("censer_deacon", dyn={"censer": {"g": 1.0, "z": 0.5, "max": 180.0, "i": 0.5, "f": 9.0, "free": True}, "boat": "upright", "skirt": {"g": 0.2, "max": 5.0}, "stole_end": {"g": 0.4, "max": 10.0}})
    P = lambda t, h, n=None, f=None, **k: (lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", n) if n else B(t, h, **k))
    REST = dict(B(), **ZERO)
    POT = (58, 330)
    smoke = lambda t, till, z=80, way=(0.6, 0.6), go=60: cue("breath", t, "censer", POT, till=till, every=0.03, size=z, way=list(way), go=go, col="4a3f66")
    def swings(t0, step, n, wide): return [K(round(t0 + step * i, 3), "io", b=P((4 if i % 2 == 0 else -4), 5, ((119 - wide, 232) if i % 2 == 0 else (119 + wide * 0.7, 222))), pel=[(5 if i % 2 == 0 else -4), 4]) for i in range(n)]
    s.move("Black Incense", "incense", 2.2, [K(0.16, "io", b=P(6, 8, (124, 226)), pel=[0, 6])] + [K(round(0.28 + 0.11 * i, 3), "io", b=P((9 if i % 2 == 0 else -7), (6 if i % 2 == 0 else -6), ((62, 226) if i % 2 == 0 else (146, 206))), pel=[(12 if i % 2 == 0 else -8), (8 if i % 2 == 0 else 2)], lean=(2 if i % 2 == 0 else -1)) for i in range(5)] + [K(0.79, "io", b=P(11, 6, (62, 228)), pel=[13, 8], lean=2), END(REST)],
        [smoke(0.24, 0.72, 100), at(0.44, send("gust", "censer", POT, 0.26, of="void", hard=1.5)), cue("light", 0.50, "censer", POT, size=320, e="void", hard=1.6, **{"for": 0.7})], impact=0.60, fx="hex_all", top=0.14)
    s.move("Last Rite", "rite", 2.3, [K(0.20, "io", b=P(6, 10, (122, 236), (112, 300)), pel=[1, 7]), K(0.36, "io", b=P(10, 13, (126, 244), (84, 312)), pel=[5, 11], lean=1), K(0.54, "io", b=P(12, 15, (128, 246), (70, 318)), pel=[6, 13], lean=1), K(0.78, "lin", b=P(11, 15, (128, 246), (72, 317)), pel=[6, 12], lean=1), END(REST, 0.97)],
        [cue("light", 0.52, "boat", (100, 306), size=320, e="void", hard=1.3, **{"for": 0.8}), cue("breath", 0.55, "foe", (0, -40), till=0.72, every=0.05, size=100, way=[0, -1], go=50, col="8d7bb5")], impact=0.56, fx="aid", top=0.16)
    s.move("Censer Swing", "swing", 1.8, [K(0.15, "io", b=P(4, 6, (110, 244)), pel=[2, 6]), K(0.33, "io", b=P(-9, 3, (160, 176), (136, 312)), pel=[-11, 4], lean=-2), K(0.42, "lin", b=P(-10, 3, (164, 164), (138, 312)), pel=[-12, 4], lean=-2), K(0.52, "heave", b=P(12, -2, (82, 196), (136, 322)), pel=[14, 8], lean=4), K(0.58, "out", b=P(15, 0, (78, 226), (134, 324)), pel=[16, 10], lean=4), K(0.73, "lin", b=P(13, 0, (80, 224), (134, 322)), pel=[14, 9], lean=4), END(REST, 0.95)],
        [smoke(0.30, 0.66, 60), *thud(0.535, 180, 5, 6), cue("sparks", 0.535, "foe", (0, -100), n=14), cue("embers", 0.54, "foe", (0, -90), till=0.62, every=0.03, n=3, hard=0.7), cue("light", 0.535, "foe", (0, -100), size=380, e="fire", hard=2.1, **{"for": 0.4}), cue("breath", 0.54, "foe", (0, -90), size=130, col="4a3f66")], impact=0.53, fx="crush", big=True, **at_("censer", *POT))
    s.move("Cense the Faithful", "cense", 2.2, [K(0.20, "io", b=P(-2, 4, (110, 190), (112, 284)), pel=[-2, -1])] + [K(round(0.32 + 0.12 * i, 3), "io", b=P(-3, 9, (98 + (16 if i % 2 else -10), 182), (84, 300)), pel=[-3, -2]) for i in range(4)] + [K(0.79, "io", b=P(-3, 11, (98, 182), (82, 300)), pel=[-3, -2]), END(REST)],
        [smoke(0.24, 0.74, 90, (-0.3, 0.3), 40), cue("breath", 0.52, "foe", (0, -20), till=0.72, every=0.04, size=130, way=[0.4, -0.2], go=40, col="4a3f66")], impact=0.56, fx="ward", top=0.14)
    s.move("Warding Rite", "ward_", 2.0, [K(0.20, "io", b=P(-3, -4, (114, 190), (104, 292)), pel=[-2, 0]), K(0.42, "io", b=P(-3, -5, (114, 184), (104, 288)), pel=[-3, -2]), K(0.56, "in", b=P(17, 14, (96, 262), (98, 318)), pel=[6, 12], lean=1), K(0.79, "lin", b=P(17, 14, (96, 262), (98, 318)), pel=[6, 12], lean=1), END(REST)],
        [smoke(0.30, 0.66, 70), cue("light", 0.56, "censer", POT, size=420, e="void", hard=1.7, **{"for": 0.6}), cue("stamp", 0.57, "floor", (0, 0), size=120, n=4), cue("breath", 0.58, "foe", (0, -60), size=130, col="8d7bb5")], impact=0.58, fx="ward", top=0.18)
    return s.d


def silence_stag():
    """Where it walks nothing is heard, and that includes you. Rules: the head is carried like a lamp; no dust, no cry; the sound comes back after the blow, all at once. Fault to expect: a charging bull."""
    s = Foe("silence_stag", dyn={"ear": {"g": 0.2, "max": 12.0}, "antler_n": {"g": 0.03, "max": 2.0}, "antler_f": {"g": 0.03, "max": 2.0}, "tail": {"g": 0.3, "max": 10.0}})
    P = lambda s1=0, s2=0, n=0, h=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h), **k)
    REST = dict(P(), **rc.limbs(fn=(0, 0, 0), ff=(0, 0, 0), hn=(0, 0, 0), hf=(0, 0, 0)))
    TINES, NOSE, HOOF = (60, 120), (48, 440), (150, 640)
    cold = lambda t, on="foe", a=(0, -60), z=130, **k: cue("cold", t, on, a, size=z, **k)
    s.move("Silent Charge", "charge", 1.8, [K(0.18, "io", b=P(1, 2, 8, 8), pel=[-6, 6]), K(0.36, "io", b=P(2, 3, 12, 20), pel=[-16, 11]), K(0.44, "lin", b=P(2, 3, 13, 21), pel=[-18, 11]), K(0.52, "in", b=P(-1, 1, 14, 20), pel=[26, 5]), K(0.57, "out", b=P(-3, -3, 2, 2), pel=[28, 0]), K(0.72, "lin", b=P(-2, -2, 4, 4), pel=[24, 1]), END(REST, 0.95)],
        [cue("gust", 0.40, "foe", (0, -60), size=170, n=6, hard=0.5), cue("gust", 0.525, "foe", (0, -90), size=300, n=14, hard=1.5), blood(0.525, -100, 130, (0.6, -0.8)), cold(0.53), cue("shake", 0.525, size=8)], impact=0.52, fx="melee", big=True, **at_("antler_n", *TINES))
    # one foreleg. You see it come down; you hear it a moment after
    s.move("Stamp", "stamp_", 1.8, [K(0.18, "io", b=P(0, 0, -6, -6)), K(0.34, "io", b=P(0, -1, -18, -14)), K(0.44, "lin", b=P(0, -1, -19, -15)), K(0.50, "in", b=P(0, 0, 14, 16)), K(0.72, "lin", b=P(0, 0, 15, 17)), END(REST, 0.95)],
        [cold(0.50, "floor", (60, 0), 150), cue("stamp", 0.56, "foe", (0, 0), size=330, n=9), cue("gust", 0.56, "foe", (0, -70), size=300, n=14, hard=1.4), cue("shake", 0.56, size=10), cue("chips", 0.56, "foe", (0, -10), n=12)], impact=0.56, fx="crush", feet={"leg_fn_1": [[0.14, 0.50, 26, -62]]}, **at_("leg_fn_3", *HOOF))
    s.move("Antler Sweep", "sweep", 1.9, [K(0.18, "io", b=P(1, 3, 10, 12), pel=[-4, 7]), K(0.35, "io", b=P(2, 4, 16, 26), pel=[-14, 12]), K(0.44, "lin", b=P(2, 4, 17, 27), pel=[-15, 12]), K(0.52, "in", b=P(-1, 0, 8, 6), pel=[18, 4]), K(0.58, "snap", b=P(-4, -5, -12, -18), pel=[22, -2]), K(0.70, "lin", b=P(-3, -4, -10, -15), pel=[18, 0]), END(REST, 0.95)],
        [cue("gust", 0.53, "foe", (0, -70), size=320, n=16, hard=1.6, way=[0.7, -0.7]), blood(0.525, -70, 110, (0.3, -1)), blood(0.56, -140, 110, (0.1, -1)), cold(0.55, z=160), cue("shake", 0.525, size=7)], impact=0.52, fx="melee", big=True, **at_("antler_n", *TINES))
    return s.d


def voiceless_chief():
    """He led the ceremony until they took his name, and he still gives the time. Rules: he never opens his mouth; the baton does the talking; a small movement, and everybody obeys it. Fault to expect: a man with a club."""
    s = Foe("voiceless_chief", dyn={"tallies": "plumb", "hood": {"g": 0.1, "max": 3.0}, "skirt": {"g": 0.1, "max": 3.0}})
    F = lambda t, h, a, way=-6, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", a, "baton", way))
    REST = dict(B(), **ZERO)
    TIP = (10, 188)
    beat = lambda t, z=110: [cue("stamp", t, "floor", (0, 0), size=z, n=3), cue("shake", t, size=2)]
    s.move("The Baton Points", "points", 2.0, [K(0.18, "io", b=F(6, 4, (160, 260), -40), pel=[0, 8]), K(0.34, "io", b=F(-8, -6, (206, 190), -96), pel=[-10, 1], lean=-1), K(0.46, "lin", b=F(-8, -6, (208, 188), -98), pel=[-11, 1], lean=-1), K(0.53, "in", b=F(13, -6, (104, 232), 2), pel=[20, 9], lean=3), K(0.79, "lin", b=F(13, -5, (106, 232), 2), pel=[20, 9], lean=3), END(REST)],
        [cue("chips", 0.53, "baton", TIP, n=5, hard=0.5), cue("light", 0.54, "foe", (0, -110), size=300, e="frost", hard=1.5, **{"for": 0.6}), cue("cold", 0.55, "foe", (0, -60), size=110)], impact=0.54, fx="hex", top=0.16)
    # he gives the time: one, two, three, and on the fourth they are all a little larger
    time = [k for i, t in enumerate((0.28, 0.40, 0.52)) for k in (K(t - 0.06, "io", b=F(-4, -5, (158, 150), -56), pel=[-2, 0]), K(t, "in", b=F(6, 6, (138, 280), 18), pel=[3, 10]))]
    s.move("An Order", "order", 2.1, [K(0.14, "io", b=F(1, 2, (140, 236), -8), pel=[0, 3])] + time + [K(0.62, "io", b=F(-10, -12, (216, 116), -92, (452, 380)), pel=[-4, -4]), K(0.79, "lin", b=F(-10, -12, (216, 114), -93, (452, 380)), pel=[-4, -4]), END(REST)],
        beat(0.28) + beat(0.40) + beat(0.52, 140) + [cue("light", 0.62, "baton", TIP, size=320, e="frost", hard=1.4, **{"for": 0.6}), cue("cold", 0.63, "foe", (0, -60), size=130)], impact=0.63, fx="might", top=0.14)
    s.move("Hold the Line", "line", 2.0, [K(0.18, "io", b=F(-4, -3, (176, 200), -60), pel=[-2, 0]), K(0.40, "io", b=F(-7, -6, (196, 170), -88), pel=[-5, 0]), K(0.46, "lin", b=F(-7, -6, (196, 168), -88), pel=[-5, 0]), K(0.52, "in", b=F(10, 8, (168, 380), 58, (400, 470)), pel=[3, 34]), K(0.79, "lin", b=F(10, 8, (168, 380), 58, (400, 470)), pel=[3, 33]), END(REST)],
        beat(0.52, 260) + [cue("spikes", 0.53, "floor", (120, 0), size=170, n=7), cue("light", 0.54, "floor", (0, -60), size=420, e="frost", hard=1.3, **{"for": 0.6}), cue("cold", 0.54, "floor", (0, -40), size=200)], impact=0.53, fx="ward", top=0.14)
    # he does not hit hard. He hits where he has pointed
    s.move("Baton Strike", "strike_", 1.8, [K(0.16, "io", b=F(5, 4, (170, 262), -30), pel=[0, 8]), K(0.35, "io", b=F(-10, -3, (262, 150), -140), pel=[-12, 3], lean=-2), K(0.45, "lin", b=F(-11, -3, (266, 146), -144), pel=[-13, 3], lean=-2), K(0.53, "in", b=F(15, -4, (92, 228), 6), pel=[24, 12], lean=4), K(0.58, "out", b=F(18, 0, (98, 268), 26), pel=[26, 15], lean=4), K(0.73, "lin", b=F(16, 0, (100, 266), 25), pel=[24, 14], lean=4), END(REST, 0.95)],
        [*thud(0.535, 200, 6, 7), cue("chips", 0.535, "foe", (0, -120), n=14, hard=1.1), blood(0.54, -120, 110, (0.5, -0.6))], impact=0.53, fx="crush", big=True, **at_("baton", *TIP))
    # the near hand, which has been doing nothing, opens
    s.move("Bind the Wounds", "bind", 2.3, [K(0.20, "io", b=F(3, 8, (146, 262), 4, (400, 440)), pel=[0, 6]), K(0.38, "io", b=F(6, 10, (168, 300), 16, (300, 380)), pel=[3, 9], lean=1), K(0.54, "io", b=F(7, 11, (172, 304), 16, (262, 350)), pel=[4, 10], lean=1), K(0.78, "lin", b=F(7, 11, (172, 304), 16, (264, 350)), pel=[4, 10], lean=1), END(REST, 0.97)],
        [cue("light", 0.52, "hand_n", (400, 470), size=360, e="frost", hard=1.2, **{"for": 0.8}), cue("breath", 0.55, "foe", (0, -40), till=0.72, every=0.05, size=110, way=[0, -1], go=50)], impact=0.56, fx="aid", top=0.16)
    return s.d


def thunder_seraph():
    """It was sent to hold the sky up at this one place, and it has not been told to stop. Rules: the spear is nailed into the tear above and the light runs down it; two hands or none; the wings work, the face does not.
    Fault to expect: a soldier with a javelin."""
    s = Foe("thunder_seraph", dyn={"skirt": {"g": 0.2, "max": 5.0}, "tear": {"g": 0.0, "max": 0.5}}, grips=[{"prop": "spear", "side": "f", "slide": True}])
    W = lambda a, b=None: {f"wing_{q}{i}_1": ((a if q == "n" else -a) * (1.0, 0.8, 0.6)[i - 1]) for q in "nf" for i in (1, 2, 3)}
    N = lambda t, h, a, way=90, w=0, **k: dict(s.to(B(t, h, **k), "n", a, "spear", way), **W(w))
    REST = dict(B(), **dict(ZERO, **W(0)))
    HEAD, TEAR = (262, 590), (257, 12)
    run = lambda t, till: cue("arc", t, "root", TEAR, till=till, every=0.05, to=list(HEAD), to_on="spear")
    s.move("Hold the Sky", "hold", 2.3, [K(0.20, "io", b=N(3, 5, (284, 246), w=-8), pel=[0, 10]), K(0.42, "io", b=N(-3, -8, (296, 226), w=28), pel=[0, -5]), K(0.56, "lin", b=N(-8, -12, (300, 228), w=34), pel=[0, -6]), K(0.79, "lin", b=N(-8, -12, (300, 228), w=32), pel=[0, -6]), END(REST)],
        [run(0.24, 0.72), cue("light", 0.54, "root", TEAR, size=620, e="lightning", hard=1.8, **{"for": 0.9}), cue("gust", 0.44, "floor", (0, -120), size=300, n=10), cue("shake", 0.55, size=4, **{"for": 0.5})], impact=0.57, fx="ward", top=0.18)
    s.move("Strike Down the Spear", "down", 2.1, [K(0.18, "io", b=N(4, 6, (286, 250), w=-8), pel=[0, 9]), K(0.36, "io", b=N(-6, -6, (306, 226), 92, w=16), pel=[-8, -2], lean=-1), K(0.45, "lin", b=N(-6, -6, (307, 226), 92, w=18), pel=[-9, -2], lean=-1), K(0.53, "in", b=N(8, 6, (286, 300), 84, w=-16), pel=[8, 16], lean=2), K(0.74, "lin", b=N(7, 6, (286, 298), 84, w=-14), pel=[7, 15], lean=2), END(REST, 0.96)],
        [run(0.20, 0.50), cue("light", 0.53, "floor", (60, 0), size=900, e="lightning", hard=3.0, **{"for": 0.4}), cue("stamp", 0.53, "floor", (70, 0), size=360, n=9), cue("shake", 0.53, size=9), at(0.535, send("lightning", "spear", HEAD, 0.06, hard=1.5, last=True)), cue("stamp", 0.57, "foe", (0, 0), size=200, n=6)], impact=0.56, fx="pierce", stand=True, big=True, edge={"bone": "none"})
    s.move("Judgement", "judge", 1.9, [K(0.17, "io", b=N(4, 5, (300, 290), 108, w=-8), pel=[0, 10]), K(0.35, "io", b=N(-7, 3, (330, 330), 164, w=16), pel=[-14, 8], lean=-3), K(0.45, "lin", b=N(-8, 3, (332, 330), 167, w=18), pel=[-15, 8], lean=-3), K(0.53, "in", b=N(12, -4, (238, 346), 174, w=-18), pel=[22, 14], lean=5), K(0.58, "out", b=N(13, -5, (230, 348), 174, w=-20), pel=[24, 15], lean=5), K(0.72, "lin", b=N(12, -4, (236, 346), 173, w=-16), pel=[21, 14], lean=5), END(REST, 0.95)],
        [cue("arc", 0.30, "spear", (256, 260), till=0.52, every=0.04, to=list(HEAD), to_on="spear"), cue("light", 0.535, "foe", (0, -120), size=620, e="lightning", hard=2.8, **{"for": 0.4}), blood(0.535, -120, 140, (-0.5, -0.5)), cue("sparks", 0.535, "foe", (0, -120), n=16), cue("shake", 0.535, size=8)], impact=0.53, fx="pierce", big=True, **at_("spear", 292, 20))
    # all six, and there is not one whole among them
    s.move("Broken Wings", "wings", 1.9, [K(0.18, "io", b=N(4, 8, (288, 262), w=-14), pel=[0, 12]), K(0.35, "io", b=N(-6, -6, (302, 230), w=26), pel=[-10, 0], lean=-2), K(0.44, "lin", b=N(-6, -7, (303, 231), w=30), pel=[-10, 0], lean=-2), K(0.52, "in", b=N(8, 6, (290, 262), 86, w=-26), pel=[16, 13], lean=3), K(0.57, "out", b=N(10, 8, (290, 268), 86, w=-32), pel=[17, 15], lean=3), K(0.73, "lin", b=N(8, 7, (290, 266), 86, w=-26), pel=[15, 14], lean=3), END(REST, 0.95)],
        [cue("gust", 0.50, "torso", (300, 480), size=380, n=18, hard=1.8), bits(0.52, "foe", (0, -110), "d8d4cc", 16, 1.3, (0.7, -0.5)), bits(0.50, "torso", (420, 420), "b98d2c", 8, 0.9), blood(0.525, -110, 120, (0.8, -0.3)), cue("shake", 0.525, size=8)], impact=0.52, fx="melee", big=True, edge={"bone": "none"})
    return s.d


def recording_angel():
    """It writes down what you did. Lately it has begun to write first. Rules: bent over the book; the eye does not leave the page; the quill is small and is the most dangerous thing in the room. Fault to expect: a mage
    with a spell book."""
    s = Foe("recording_angel", ("quill",), dyn={"halo": {"g": 0.1, "max": 3.0}, "skirt": {"g": 0.1, "max": 3.0}, "pages": {"g": 0.0, "max": 1.0}, "wing_n": {"g": 0.05, "max": 2.0}, "wing_f": {"g": 0.05, "max": 2.0}})
    P = lambda t, h, n=None, f=None, turn=26, **k: (lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", n, turn=turn) if n else B(t, h, **k))
    REST = dict(B(), wing_n=0, wing_f=0, **ZERO)
    NIB, PAGE = (262, 400), (210, 400)
    line = lambda t0, n, dt=0.045: [K(round(t0 + dt * i, 3), "lin", b=P(3, 8 - 0.4 * i, (270 - 9 * i, 372 + (7 if i % 2 else -7)), (160, 470)), pel=[1, 5]) for i in range(n)]
    s.move("Strike the Name", "name", 2.2, [K(0.16, "io", b=P(3, 8, (268, 364), (160, 470)), pel=[1, 5])] + line(0.22, 4) + [K(0.48, "io", b=P(-3, -3, (330, 376), (162, 466)), pel=[-3, 1]), K(0.55, "in", b=P(6, 10, (196, 412)), pel=[4, 9], lean=1), K(0.61, "io", b=P(-9, -12, (330, 372)), pel=[-6, 0]), K(0.79, "lin", b=P(-9, -12, (330, 372)), pel=[-6, 0]), END(REST, 0.96)],
        [cue("drip", t, "quill", NIB, n=2, size=14) for t in (0.24, 0.32, 0.38)] + [cue("splash", 0.55, "quill", NIB, size=90, wet="void", way=[1, -0.6]), cue("shake", 0.55, size=3), at(0.555, send("void", "quill", NIB, 0.10, hard=1.1, last=True)), cue("arc", 0.60, "foe", (-90, -190), to=[90, -60], to_on="foe", w=2.4, **{"for": 0.3}), cue("light", 0.61, "foe", (0, -110), size=520, e="lightning", hard=2.4, **{"for": 0.4}), cue("shake", 0.61, size=6)], impact=0.61, fx="pierce", stand=True, edge={"bone": "none"})
    s.move("The Quill", "quill_", 1.7, [K(0.17, "io", b=P(4, 6, (276, 386)), pel=[0, 7]), K(0.34, "io", b=P(-7, -2, (346, 384)), pel=[-10, 4], lean=-2), K(0.44, "lin", b=P(-8, -2, (350, 382)), pel=[-11, 4], lean=-2), K(0.51, "snap", b=P(12, -6, (172, 372)), pel=[20, 9], lean=4), K(0.56, "lin", b=P(13, -6, (166, 378)), pel=[21, 10], lean=4), K(0.70, "lin", b=P(11, -5, (174, 376)), pel=[18, 9], lean=4), END(REST, 0.95)],
        [blood(0.515, -125, 90, (0.4, -0.8)), blood(0.53, -125, 70, (0.9, -0.2)), cue("splash", 0.515, "foe", (0, -125), size=80, wet="void"), cue("shake", 0.515, size=4)], impact=0.51, fx="pierce", **at_("quill", 200, 250))
    # it tips the book, and it turns out to be full to the edges
    s.move("Black Ink", "ink", 2.3, [K(0.20, "io", b=P(2, 6, (280, 392), (166, 440)), pel=[0, 4]), K(0.34, "io", b=P(-4, -3, (304, 400), (186, 430)), pel=[-5, 1]), K(0.46, "io", b=dict(P(7, 9, (300, 420), (132, 476), turn=44), book=-22), pel=[7, 8], lean=2), K(0.74, "lin", b=dict(P(7, 10, (300, 420), (134, 478), turn=44), book=-25), pel=[7, 8], lean=2), K(0.97, "io", b=dict(REST, book=0), pel=[0, 0], lean=0)],
        [cue("drip", 0.36, "book", (60, 500), till=0.70, every=0.025, n=4, size=60), cue("splash", 0.46, "floor", (230, -10), size=200, wet="void", way=[1, -0.5]), at(0.47, send("flood", "floor", (200, 0), 0.30, of="wine", size=60)), cue("fume", 0.50, "floor", (230, -20), till=0.66, every=0.05, size=70), cue("crown", 0.62, "foe", (0, 6), size=130, wet="void")], impact=0.62, fx="hex_all", top=0.16)
    s.move("Close the Book", "close", 1.9, [K(0.18, "io", b=dict(P(6, 7, (284, 396)), wing_n=-4, wing_f=3), pel=[0, 8]), K(0.36, "io", b=dict(P(-8, -8, (290, 392)), wing_n=10, wing_f=-8), pel=[-5, -2]), K(0.44, "in", b=dict(P(17, 14, (256, 424)), wing_n=-22, wing_f=-14), pel=[4, 12]), K(0.78, "lin", b=dict(P(17, 13, (256, 424)), wing_n=-20, wing_f=-13), pel=[4, 12]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.44, "book", PAGE, size=170), bits(0.45, "book", (110, 300), "d8c9a4", 9, 0.9, (0.5, -0.8)), cue("shake", 0.44, size=4), cue("gust", 0.40, "floor", (60, -100), size=220, n=8), cue("light", 0.45, "book", PAGE, size=420, e="void", hard=1.5, **{"for": 0.6})], impact=0.45, fx="ward", top=0.16)
    return s.d


def fallen_angel():
    """It fell a long time ago and has not stopped. Rules: one wing is gone at the second joint; each blow pulls it off its feet to the same side; it does not know how to guard, it was never needed. Fault to expect: a
    young knight in good order."""
    s = Foe("fallen_angel", dyn={"halo": {"g": 0.15, "max": 5.0}, "skirt": {"g": 0.3, "max": 7.0}})
    N = lambda t, h, a, way, w=0, f=None, **k: dict((lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", a, "sword", way)), wing_n_1=w, wing_f_1=-w * 0.8, wing_n_2=w * 0.4, wing_f_2=-w * 0.3)
    REST = dict(B(), wing_n_1=0, wing_f_1=0, wing_n_2=0, wing_f_2=0, **ZERO)
    UP = -58
    TIP = (102, 46)
    feather = lambda t, n=6: bits(t, "torso", (270, 150), "d9d5cf", n, 0.6, (-0.3, -0.7))
    s.move("Desperate Strike", "strike_", 1.6, [K(0.15, "io", b=N(0, 2, (196, 232), -40, -6), pel=[0, 9]), K(0.34, "io", b=N(-10, 4, (252, 142), -122, 16, (150, 236)), pel=[-12, 5], lean=-4), K(0.43, "lin", b=N(-11, 4, (254, 138), -126, 18, (150, 236)), pel=[-13, 5], lean=-4), K(0.52, "heave", b=N(15, -4, (142, 206), -2, -16, (196, 240)), pel=[20, 11], lean=7), K(0.57, "out", b=N(21, 4, (146, 242), 30, -18, (200, 244)), pel=[23, 17], lean=9), K(0.72, "lin", b=N(20, 7, (150, 242), 30, -12, (200, 244)), pel=[21, 18], lean=8), END(REST, 0.96)],
        [feather(0.44), *thud(0.525, 170, 5, 6), blood(0.525, -110, 190, (0.5, -0.7)), feather(0.55, 8)], back=(0.17, 0.50, "n"), impact=0.52, fx="melee", big=True)
    s.move("Smite", "smite", 1.9, [K(0.16, "io", b=N(0, 2, (196, 232), -44, -8), pel=[0, 9]), K(0.34, "io", b=N(-8, -12, (292, 128), -116, 24, (160, 232)), pel=[-6, -3], lean=-2), K(0.45, "lin", b=N(-8, -13, (296, 122), -120, 28, (160, 232)), pel=[-6, -4], lean=-2), K(0.53, "in", b=N(7, -6, (136, 196), -18, -20, (196, 240)), pel=[18, 6], lean=3), K(0.58, "out", b=N(8, -8, (126, 196), -14, -26, (198, 242)), pel=[20, 7], lean=3), K(0.73, "lin", b=N(8, -8, (128, 196), -14, -24, (198, 242)), pel=[19, 7], lean=3), END(REST, 0.96)],
        [cue("arc", 0.34, "sword", TIP, till=0.50, every=0.03, to=[130, 90], to_on="sword", w=1.6), cue("light", 0.44, "sword", TIP, size=460, e="lightning", hard=2.0, **{"for": 0.4}), cue("arc", 0.535, "foe", (-40, -420), to=[0, -60], to_on="foe", w=3.2, **{"for": 0.3}), cue("light", 0.535, "foe", (0, -100), size=640, e="lightning", hard=3.0, **{"for": 0.4}), *thud(0.535, 210, 6, 8), blood(0.54, -100, 120, (0.3, -0.9)), feather(0.53, 8)], back=(0.17, 0.52, "n"), impact=0.53, fx="burst", big=True)
    s.move("Broken Guard", "guard_", 1.9, [K(0.18, "io", b=N(4, 8, (196, 240), -34, -6), pel=[0, 9]), K(0.36, "io", b=N(-4, -2, (134, 240), -24, 14, (156, 232)), pel=[-8, 7], lean=-2), K(0.44, "snap", b=N(6, 12, (146, 262), -30, -20, (170, 250)), pel=[-6, 24], lean=-1), K(0.52, "out", b=N(5, 10, (146, 258), -30, -17, (170, 248)), pel=[-6, 21], lean=-1), K(0.79, "lin", b=N(6, 13, (146, 260), -30, -18, (170, 249)), pel=[-6, 23], lean=-1), END(REST)],
        [cue("dust", 0.44, "floor", (-10, 0), size=130), feather(0.44, 7), cue("shake", 0.44, size=3)], impact=0.45, fx="ward", top=0.16)
    return s.d


def porter_of_heaven():
    """He keeps the gate. There is no gate; he carries what is left of it. Rules: heavy gold; the grille goes first and the man after it; the key is for doors and for heads. Fault to expect: a knight with shield and mace."""
    s = Foe("porter_of_heaven", dyn={"halo": {"g": 0.1, "max": 3.0}, "skirt": {"g": 0.2, "max": 5.0}})
    wg = lambda w: dict(wing_f_1=w, wing_f_2=w * 0.4)
    N = lambda t, h, a=None, f=None, w=0, way=None, **k: dict((lambda q: s.to(q, "f", f) if f else q)((s.to(B(t, h, **k), "n", a, "key", way) if way is not None else s.to(B(t, h, **k), "n", a)) if a else B(t, h, **k)), **wg(w))
    REST = dict(B(), wing_f_1=0, wing_f_2=0, **ZERO)
    clink = lambda t, n=4: cue("sparks", t, "key", (292, 110), n=n, hard=0.3)
    s.move("Swing the Key", "key_", 1.9, [K(0.16, "io", b=N(4, 6, (188, 256), (96, 246), -4, -130), pel=[0, 9]), K(0.35, "io", b=N(-9, 2, (250, 196), (108, 256), 10, -142), pel=[-13, 6], lean=-3), K(0.45, "lin", b=N(-10, 2, (254, 192), (108, 256), 12, -145), pel=[-14, 6], lean=-3), K(0.54, "heave", b=N(12, -4, (126, 236), (122, 270), -10, 2), pel=[17, 11], lean=4), K(0.59, "out", b=N(16, -1, (130, 268), (124, 272), -12, 26), pel=[19, 15], lean=4), K(0.74, "lin", b=N(14, -1, (132, 266), (124, 271), -9, 24), pel=[17, 14], lean=4), END(REST, 0.95)],
        [clink(0.35), *thud(0.545, 240, 7, 9), cue("sparks", 0.545, "foe", (0, -120), n=12), bits(0.545, "foe", (0, -110), "c99a2e", 7, 0.9)], impact=0.54, fx="crush", big=True, **at_("key", 300, 100))
    s.move("The Gate Grille", "grille", 2.0, [K(0.20, "io", b=N(3, 5, (186, 250), (96, 226), 0, -133), pel=[0, 7]), K(0.36, "io", b=N(-4, -4, (190, 232), (98, 196), 6, -133), pel=[-3, 1]), K(0.44, "in", b=N(6, 8, (184, 258), (84, 264), -8, -133), pel=[6, 15], lean=1), K(0.50, "out", b=N(5, 7, (184, 256), (84, 260), -6, -133), pel=[6, 13], lean=1), K(0.79, "lin", b=N(5, 7, (184, 256), (84, 260), -6, -133), pel=[6, 13], lean=1), END(REST)],
        [cue("stamp", 0.44, "floor", (110, 0), size=230, n=7), cue("sparks", 0.44, "floor", (110, -6), n=12), cue("shake", 0.44, size=7), cue("dust", 0.46, "floor", (110, 0), size=150)], impact=0.45, fx="ward", top=0.18)
    # round him, the whole bunch of them
    s.move("Ring of Keys", "ring", 1.9, [K(0.16, "io", b=N(4, 6, (192, 256), (96, 246), -4, -128), pel=[0, 9]), K(0.34, "io", b=N(-8, 4, (262, 216), (108, 252), 12, -146), pel=[-13, 7], lean=-3), K(0.43, "lin", b=N(-9, 4, (264, 214), (108, 252), 14, -148), pel=[-14, 7], lean=-3), K(0.52, "in", b=N(9, -5, (126, 258), (126, 268), -12, 14), pel=[16, 10], lean=4), K(0.58, "out", b=N(11, -6, (118, 216), (128, 268), -14, -56), pel=[18, 10], lean=4), K(0.73, "lin", b=N(9, -5, (122, 210), (126, 266), -10, -62), pel=[16, 10], lean=4), END(REST, 0.95)],
        [clink(0.36, 5), clink(0.44, 5), cue("gust", 0.50, "foe", (60, -80), size=200, n=8), *thud(0.525, 200, 6, 7), cue("sparks", 0.525, "foe", (0, -100), n=14)], impact=0.52, fx="crush", big=True, **at_("key", 300, 100))
    return s.d


def herald_of_heaven():
    """He was to blow once, at the end. It was some time ago, and he is still blowing. Rules: the trumpet does not leave his mouth while there is breath in him; the chest works; the scroll is read by nobody. Fault to
    expect: a toy soldier with a bugle."""
    s = Foe("herald_of_heaven", ("trumpet",), dyn={"banner": "panel", "satchel": {"g": 0.3, "max": 7.0}, "skirt": {"g": 0.2, "max": 5.0}, "halo": {"g": 0.1, "max": 3.0}})
    def H(t, h, w=0, f=None, up=0, **k):      # the whole upper man turns, so the mouthpiece stays at the mouth
        q = dict(B(t, h, **k), upperarm_n=h * 0.9 - up, wing_n_1=w, wing_f_1=-w * 0.7, wing_n_2=w * 0.4, wing_f_2=-w * 0.3)
        return s.to(q, "f", f) if f else q
    REST = dict(B(), wing_n_1=0, wing_f_1=0, wing_n_2=0, wing_f_2=0, **ZERO)
    BELL = (22, 112)
    note = lambda t, z=90, go=170: cue("breath", t, "trumpet", BELL, size=z, way=[1, 0], go=go, **{"for": 0.7})
    s.move("Sound the End", "end", 2.1, [K(0.18, "io", b=H(4, 5, -6, (240, 282)), pel=[0, 7]), K(0.36, "io", b=H(-8, -6, 18, (252, 262)), pel=[-8, 0], lean=-2), K(0.45, "lin", b=H(-9, -7, 20, (252, 260)), pel=[-9, 0], lean=-2), K(0.52, "in", b=H(6, 3, -14, (230, 290)), pel=[8, 7], lean=2), K(0.72, "lin", b=H(5, 2, -12, (230, 290)), pel=[7, 7], lean=2), END(REST, 0.96)],
        [cue("drawn", 0.36, "trumpet", BELL, size=70, n=6, hard=0.5), *[note(0.52 + 0.03 * i, 120, 260) for i in range(6)], cue("gust", 0.52, "trumpet", BELL, size=300, n=14, hard=1.6, way=[1, 0]), cue("light", 0.52, "trumpet", BELL, size=620, e="lightning", hard=2.4, **{"for": 0.6}), at(0.53, send("lightning", "trumpet", BELL, 0.08, hard=1.2)), cue("shake", 0.53, size=9, **{"for": 0.5})], impact=0.575, fx="quake", stand=True, big=True, edge={"bone": "none"})
    long = [K(round(0.34 + 0.055 * i, 3), "lin", b=H(-4 - 0.5 * i, -4 - 0.5 * i, 8 + (1.5 if i % 2 else -1.5)), pel=[-2, -0.5 * i]) for i in range(8)]
    s.move("The Long Note", "long", 2.6, [K(0.16, "io", b=H(4, 4, -6), pel=[0, 7]), K(0.28, "io", b=H(-3, -3, 8), pel=[-2, 0])] + long + [K(0.82, "io", b=H(5, 6, -8), pel=[1, 8]), END(REST, 0.97)],
        [note(round(0.30 + 0.04 * i, 3), 70, 200) for i in range(11)] + [at(0.42, send("gust", "trumpet", BELL, 0.34, of="void", hard=1.2)), cue("shake", 0.40, size=2, **{"for": 0.9})], impact=0.60, fx="hex_all", top=0.16)
    # the scroll, held up in front of you. There is nothing on it. That was what it said
    s.move("Proclamation", "proclaim", 2.1, [K(0.20, "io", b=H(3, 5, -4, (238, 288)), pel=[0, 6]), K(0.36, "io", b=H(-2, -2, 8, (236, 214)), pel=[-3, 1]), K(0.50, "io", b=H(4, 1, -6, (204, 206)), pel=[5, 4], lean=1), K(0.79, "lin", b=H(4, 1, -5, (206, 207)), pel=[5, 4], lean=1), END(REST)],
        [note(0.24, 60, 120), cue("light", 0.52, "hand_f", (232, 290), size=420, e="void", hard=1.7, **{"for": 0.7}), cue("fume", 0.52, "hand_f", (232, 290), till=0.66, every=0.05, size=50), at(0.53, send("gust", "hand_f", (232, 290), 0.22, of="void", hard=1.5))], impact=0.60, fx="hex_all", top=0.16)
    return s.d


def star_lighter():
    """He goes round and lights them. Most do not take any more. Rules: old, barefoot, in no hurry; the pole stands beside him and goes up, not out; he is careful of the cage. Fault to expect: a pole fighter."""
    s = Foe("star_lighter", planted={"pole": [97, 578]}, lift_in=["dead", "relight", "tinder"], dyn={"cage": "plumb", "apron": {"g": 0.3, "max": 6.0}, "skirt": {"g": 0.2, "max": 5.0}, "wings": {"g": 0.1, "max": 3.0}, "halo": {"g": 0.1, "max": 3.0}}, grips=[{"prop": "pole", "side": "f", "slide": True}])
    N = lambda t, h, a, way=-90, **k: s.to(B(t, h, **k), "n", a, "pole", way)
    REST = dict(B(), **ZERO)
    STAR = (64, 125)
    s.move("Relight a Star", "relight", 2.3, [K(0.20, "io", b=N(2, 2, (110, 380)), pel=[0, 8]), K(0.40, "io", b=N(-5, -14, (108, 322)), pel=[0, -3]), K(0.54, "lin", b=N(-5, -15, (108, 318)), pel=[0, -4]), K(0.79, "lin", b=N(-5, -15, (108, 320)), pel=[0, -4]), END(REST)],
        [cue("sparks", 0.44, "cage", STAR, n=3, hard=0.2), cue("sparks", 0.50, "cage", STAR, n=4, hard=0.3), cue("light", 0.56, "cage", STAR, size=620, e="lightning", hard=2.2, **{"for": 0.9}), cue("sparks", 0.56, "cage", STAR, n=10, hard=0.6), cue("light", 0.57, "foe", (0, -100), size=360, e="fire", hard=1.5, **{"for": 0.7})], impact=0.57, fx="might", top=0.18)
    s.move("The Dead Star", "dead", 2.0, [K(0.18, "io", b=N(0, 2, (104, 380), -86), pel=[0, 8]), K(0.36, "io", b=N(-3, -6, (102, 310), -88), pel=[-2, -3]), K(0.45, "lin", b=N(-3, -6, (102, 308), -88), pel=[-2, -3]), K(0.53, "in", b=N(7, 3, (106, 366), -58), pel=[7, 8], lean=2), K(0.72, "lin", b=N(6, 3, (107, 366), -60), pel=[6, 8], lean=2), END(REST, 0.96)],
        [cue("fume", 0.30, "cage", STAR, till=0.50, every=0.04, size=40), cue("light", 0.53, "cage", STAR, size=420, e="void", hard=2.0, **{"for": 0.5}), at(0.535, send("void", "cage", STAR, 0.22, hard=1.2, last=True)), cue("light", 0.655, "foe", (0, -110), size=560, e="lightning", hard=2.4, **{"for": 0.4}), cue("arc", 0.655, "foe", (-70, -180), to=[70, -60], to_on="foe", w=2.0, **{"for": 0.3}), cue("shake", 0.655, size=5)], impact=0.655, fx="burst", stand=True, edge={"bone": "none"})
    s.move("Trim the Wick", "trim", 2.1, [K(0.20, "io", b=N(1, 4, (106, 390)), pel=[-4, 12]), K(0.34, "io", b=N(2, -10, (100, 400)), pel=[-44, 26])] + [K(round(0.40 + 0.05 * i, 3), "io", b=N(2, -11, (100 + (3 if i % 2 else -3), 400)), pel=[-44, 27]) for i in range(3)] + [K(0.58, "in", b=N(3, -12, (96, 420), -80), pel=[-50, 34]), K(0.79, "lin", b=N(3, -12, (96, 420), -80), pel=[-50, 34]), END(REST)],
        [cue("embers", 0.40, "cage", STAR, till=0.54, every=0.05, n=1, hard=0.2), cue("light", 0.58, "cage", STAR, size=480, e="fire", hard=1.7, **{"for": 0.8}), cue("stamp", 0.58, "floor", (80, 0), size=110, n=4)], impact=0.58, fx="ward", top=0.18)
    s.move("Tinderbox", "tinder", 1.8, [K(0.17, "io", b=N(0, 2, (104, 380), -86), pel=[0, 9]), K(0.35, "io", b=N(-6, -6, (108, 296), -92), pel=[-6, -2], lean=-1), K(0.45, "lin", b=N(-6, -6, (108, 292), -92), pel=[-6, -3], lean=-1), K(0.54, "heave", b=N(12, -2, (98, 362), -30), pel=[14, 12], lean=4), K(0.59, "out", b=N(15, 0, (98, 376), -16), pel=[16, 15], lean=4), K(0.74, "lin", b=N(13, 0, (100, 374), -18), pel=[14, 14], lean=4), END(REST, 0.95)],
        [*thud(0.545, 150, 5, 5), cue("sparks", 0.545, "foe", (0, -110), n=18, hard=1.1), cue("light", 0.545, "foe", (0, -110), size=560, e="lightning", hard=2.6, **{"for": 0.35}), cue("arc", 0.55, "foe", (-60, -170), to=[60, -70], to_on="foe", w=1.8, **{"for": 0.25})], impact=0.54, fx="crush", big=True, **at_("cage", *STAR))
    return s.d


def frozen_halberdier():
    """He was on sentry when it came. Nobody has relieved him. Rules: the drill, all of it, with the joints frozen: each part of it stops dead before the next; ice falls off him. Fault to expect: a fluent swordsman."""
    s = Foe("frozen_halberdier", dyn={"lantern": "plumb", "skirt": {"g": 0.1, "max": 3.0}}, grips=[{"prop": "halberd", "side": "f", "slide": True}])
    N = lambda t, h, a, way, **k: s.to(B(t, h, **k), "n", a, "halberd", way)
    REST = dict(B(), **ZERO)
    HEAD = (262, 78)
    chip = lambda t, n=4, on="torso", a=(180, 200): cue("chips", t, on, a, n=n, hard=0.4, way=[0, 0.4])
    # present, lower, thrust: three stops
    s.move("Halberd Reach", "reach", 1.8, [K(0.12, "snap", b=N(-2, 0, (158, 244), -96), pel=[0, 1]), K(0.20, "lin", b=N(-2, 0, (158, 244), -96), pel=[0, 1]), K(0.28, "snap", b=N(-5, 3, (200, 236), -12), pel=[-10, 6], lean=-2), K(0.43, "lin", b=N(-6, 3, (204, 236), -10), pel=[-11, 6], lean=-2), K(0.51, "in", b=N(10, -3, (128, 214), -24), pel=[18, 9], lean=2), K(0.55, "snap", b=N(11, -3, (120, 210), -26), pel=[20, 9], lean=2), K(0.72, "lin", b=N(10, -3, (128, 213), -25), pel=[18, 9], lean=2), END(REST, 0.95)],
        [chip(0.12), chip(0.28, 6), blood(0.515, -110, 130, (-0.5, -0.5)), cue("chips", 0.515, "foe", (0, -110), n=8), cue("shake", 0.515, size=5)], impact=0.51, fx="pierce", **at_("halberd", 290, 32))
    s.move("Hook and Haul", "hook", 2.0, [K(0.12, "snap", b=N(-2, 0, (158, 244), -96), pel=[0, 1]), K(0.20, "lin", b=N(-2, 0, (158, 244), -96), pel=[0, 1]), K(0.30, "snap", b=N(-5, 2, (190, 210), -46), pel=[-10, 5], lean=-2), K(0.41, "lin", b=N(-5, 2, (192, 208), -48), pel=[-11, 5], lean=-2), K(0.49, "in", b=N(12, -2, (126, 232), 12), pel=[22, 16], lean=2), K(0.56, "lin", b=N(12, -2, (126, 236), 15), pel=[22, 17], lean=2), K(0.66, "heave", b=N(-8, 6, (206, 244), -4), pel=[-16, 12], lean=-4), K(0.76, "lin", b=N(-7, 6, (204, 244), -5), pel=[-14, 11], lean=-4), END(REST, 0.96)],
        [chip(0.12), chip(0.30, 6), blood(0.495, -130, 110, (-0.7, -0.3)), cue("shake", 0.495, size=5), cue("dust", 0.62, "foe", size=130), cue("shake", 0.64, size=4), chip(0.64, 8), cue("dust", 0.64, "floor", (30, 0), size=100)], impact=0.49, fx="pierce", **at_("halberd", *HEAD))
    s.move("Pole Sweep", "sweep", 1.9, [K(0.12, "snap", b=N(3, 4, (164, 264), -60), pel=[0, 9]), K(0.20, "lin", b=N(3, 4, (164, 264), -60), pel=[0, 9]), K(0.30, "snap", b=N(-8, 4, (212, 214), -124), pel=[-12, 7], lean=-3), K(0.43, "lin", b=N(-9, 4, (214, 212), -127), pel=[-13, 7], lean=-3), K(0.52, "heave", b=N(12, -2, (128, 250), 0), pel=[16, 16], lean=2), K(0.57, "out", b=N(17, 4, (134, 290), 38), pel=[18, 26], lean=2), K(0.73, "lin", b=N(17, 4, (136, 290), 37), pel=[17, 26], lean=2), END(REST, 0.95)],
        [chip(0.30, 7), cue("gust", 0.51, "foe", (50, -70), size=200, n=7), *thud(0.525, 200, 6, 7), cue("chips", 0.525, "foe", (0, -90), n=18, hard=1.2), cue("cold", 0.53, "foe", (0, -60), size=150)], impact=0.52, fx="crush", big=True, **at_("halberd", *HEAD))
    return s.d


def patroness():
    """She paid for the expedition and has come to see what she got. Rules: she does not touch anything; the spyglass does; her chin is where her feelings are. Fault to expect: an ice queen casting."""
    s = Foe("patroness", gait={"glide": 1}, dyn={"sleeve_n": "plumb", "sleeve_f": "plumb", "chatelaine": "plumb", "skirt": {"g": 0.0, "max": 1.0}, "train": {"g": 0.0, "max": 1.0}})
    F = lambda t, h, a=None, way=-4, n=None, **k: (lambda q: s.to(q, "n", n) if n else q)(s.to(B(t, h, **k), "f", a, "spyglass", way) if a else B(t, h, **k))
    REST = dict(B(), **ZERO)
    LENS = (126, 118)
    # from the shoes up
    s.move("Through the Spyglass", "glass", 2.2, [K(0.18, "io", b=F(3, 3), pel=[1, 3]), K(0.32, "io", b=dict(F(-8, -4), upperarm_f=-6), pel=[-9, 2], lean=-1), K(0.50, "io", b=dict(F(14, 8), upperarm_f=3), pel=[9, 7], lean=1), K(0.79, "lin", b=dict(F(14, 8), upperarm_f=3), pel=[9, 7], lean=1), END(REST)],
        [cue("light", 0.50, "spyglass", LENS, size=240, e="frost", hard=1.6, **{"for": 0.5}), cue("light", 0.53, "foe", (0, -100), size=320, e="frost", hard=1.5, **{"for": 0.7}), cue("cold", 0.54, "foe", (0, -60), size=100)], impact=0.53, fx="hex", top=0.16)
    s.move("Her Household", "house", 2.1, [K(0.20, "io", b=F(2, 3, (250, 178), -10), pel=[0, 3]), K(0.34, "io", b=F(4, 4, (256, 190), 0), pel=[2, 4]), K(0.48, "io", b=F(-7, -8, (276, 92), -64), pel=[-3, -2]), K(0.79, "lin", b=F(-7, -8, (276, 91), -66), pel=[-3, -2]), END(REST)],
        [cue("gust", 0.46, "hand_f", size=150, n=5, hard=0.5), cue("cold", 0.52, "foe", (0, -40), till=0.66, every=0.06, size=110), cue("spikes", 0.52, "foe", size=60, n=3)], impact=0.52, fx="ward", top=0.16)
    s.move("A Sniff", "sniff", 1.9, [K(0.20, "io", b=F(1, 3, (256, 196), 6), pel=[0, 2]), K(0.40, "io", b=F(-4, -13, (262, 208), 14), pel=[-3, -1]), K(0.48, "snap", b=F(-5, -17, (262, 206), 14), pel=[-3, -2]), K(0.60, "lin", b=F(-5, -17, (262, 206), 14), pel=[-3, -2]), K(0.79, "io", b=F(-3, -12, (262, 208), 14), pel=[-2, 0]), END(REST)],
        [cue("breath", 0.48, "head", (308, 130), size=34, way=[1, 0.4], go=50), cue("light", 0.52, "foe", (0, -90), size=280, e="frost", hard=1.2, **{"for": 0.6})], impact=0.52, fx="might", top=0.16)
    s.move("Silver Cane", "cane", 1.7, [K(0.15, "io", b=F(2, 3, (262, 150), -30), pel=[0, 5]), K(0.24, "io", b=F(-4, -2, (306, 84), -92), pel=[-6, 4], lean=0, s={"spyglass": [30, 0]}), K(0.36, "io", b=F(-8, -4, (344, 96), -142), pel=[-10, 3], lean=0, s={"spyglass": [62, 0]}), K(0.45, "lin", b=F(-9, -4, (346, 94), -146), pel=[-11, 3], lean=0, s={"spyglass": [64, 0]}),
        K(0.49, "in", b=F(0, -4, (288, 90), -64), pel=[2, 5], lean=0, s={"spyglass": [64, 0]}), K(0.53, "lin", b=F(14, -6, (238, 176), 16), pel=[14, 8], lean=0, s={"spyglass": [64, 0]}), K(0.58, "out", b=F(18, -4, (244, 226), 58), pel=[17, 11], lean=0, s={"spyglass": [64, 0]}), K(0.73, "lin", b=F(17, -4, (246, 224), 56), pel=[16, 10], lean=0, s={"spyglass": [62, 0]}), K(0.86, "io", b=F(3, 2, (246, 180), 4), pel=[3, 4], lean=0, s={"spyglass": [20, 0]}), K(0.96, "io", b=REST, pel=[0, 0], lean=0, s={"spyglass": [0, 0]})],
        [*thud(0.535, 130, 4, 4), cue("chips", 0.535, "foe", (0, -130), n=12, hard=1.0), cue("shake", 0.535, size=5)], hide=[[0.10, 0.99, ["@" + b + w for b in ("thigh_", "shin_", "foot_") for w in "nf"]]], back=(0.27, 0.475, "f"), impact=0.53, fx="crush", **at_("spyglass", *LENS))
    return s.d


NEW = {f.__name__: f for f in (barrow_chaplain, physic_of_the_waters, lustral_priest, bath_mistress, abbess, guild_warden, thorn_knight, stilt_fowler, coven_mother, tithe_reeve,
                               canary_priest, unburnt_inquisitor, questioner, censer_deacon, silence_stag,
                               voiceless_chief, thunder_seraph, recording_angel, fallen_angel, porter_of_heaven, herald_of_heaven, star_lighter, frozen_halberdier, patroness)}
rc.SETS.update({k: (lambda k=k, f=f: grand(k, f())) for k, f in NEW.items()})
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
