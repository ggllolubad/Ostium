#!/usr/bin/env python3
"""The last of the steady ones, each move its own (2026-12-31). Steady: they have done it a thousand times; nothing is wasted and nothing is quick until it lands. Words as in revamp_common.py.
  python3 tools/anim/revamp_steady.py [foe ...]"""
import sys
import revamp_common as rc
from revamp_common import Foe, B, K, M, cue, send, thud, bits, blood, at_, NO

ZERO = dict(upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)


def road_warden():
    """A small old man and a very long pike. He has stood at this gate so long that standing is the whole drill. Rules: the pike moves, he hardly does; it is heavy at the far end. Fault to expect: a lancer."""
    s = Foe("road_warden", dyn={"lantern": "hang"}, grips=[{"prop": "pike", "side": "f", "at": [122, 668], "slide": True, "in": ["thrust_"]}])
    N = lambda t, h, at, way, **k: s.to(B(t, h, **k), "n", at, "pike", way)
    REST = dict(B(), **ZERO)
    s.move("Stand to Attention", "attention", 1.6, [K(0.18, "io", b=N(5, 8, (132, 590), -87), pel=[2, 9]), K(0.30, "out", b=N(-5, -6, (126, 536), -90), pel=[-2, -3]), K(0.36, "lin", b=N(-5, -6, (126, 534), -90), pel=[-2, -3]), K(0.42, "in", b=N(-4, -5, (125, 578), -90), pel=[-1, 0]), K(0.47, "out", b=N(-3, -4, (125, 574), -90), pel=[-1, 2]), K(0.78, "lin", b=N(-4, -5, (125, 577), -90), pel=[-1, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.42, "floor", (112, 0), size=230, n=8), cue("sparks", 0.42, "floor", (112, -4), n=8), cue("shake", 0.42, size=4), cue("light", 0.44, "lantern", size=380, e="fire", hard=1.5, **{"for": 0.7})], impact=0.42, fx="ward")
    # it takes its time coming down; then there is a point at the end of it
    s.move("Pike Thrust", "thrust_", 1.9, [K(0.16, "io", b=N(-3, -2, (140, 566), -74), pel=[-4, 3]), K(0.33, "io", b=N(-7, 4, (186, 604), -5), pel=[-13, 10], lean=-2), K(0.44, "lin", b=N(-8, 4, (194, 606), -3), pel=[-15, 11], lean=-2), K(0.52, "in", b=N(13, -6, (84, 590), -3), pel=[16, 12], lean=5), K(0.56, "snap", b=N(15, -7, (72, 588), -2), pel=[19, 13], lean=5), K(0.69, "lin", b=N(13, -6, (80, 590), -3), pel=[16, 12], lean=4), K(0.82, "io", b=N(-1, 2, (150, 592), -48), pel=[0, 5], lean=0), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.33, "floor", (120, 0), size=130), blood(0.525, -110, 170, (0.9, -0.3)), cue("sparks", 0.52, "foe", (0, -110), n=8), cue("shake", 0.52, size=6), cue("drip", 0.58, "pike", (106, 60), till=0.70, every=0.04, n=1, size=30, wet="blood")], impact=0.52, fx="pierce")
    # he keeps hold of the pike. It is the other hand that has the irons
    s.move("Shackles", "shackle", 1.8, [K(0.18, "io", b=s.to(B(6, 10), "f", (196, 668)), pel=[0, 10]), K(0.34, "io", b=s.to(B(-8, 2), "f", (226, 620)), pel=[-9, 5], lean=-2), K(0.40, "lin", b=s.to(B(-9, 2), "f", (230, 616)), pel=[-10, 5], lean=-2), K(0.47, "snap", b=s.to(B(11, -3), "f", (40, 556)), pel=[9, 8], lean=3), K(0.60, "lin", b=s.to(B(10, -2), "f", (42, 560)), pel=[8, 8], lean=3), K(0.69, "snap", b=s.to(B(-7, 5), "f", (186, 622)), pel=[-8, 10], lean=-2), K(0.78, "lin", b=s.to(B(-6, 5), "f", (184, 622)), pel=[-7, 9], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.24, "hand_f", n=5, hard=0.6), cue("send", 0.465, "hand_f", what="tether", of="chain", last=True, high=70.0, hold=0.42, home=0.24, hard=0.9, **{"for": 0.18}), cue("sparks", 0.57, "foe", (0, -60), n=10), cue("dust", 0.69, "foe", size=190), cue("shake", 0.69, size=4)], impact=0.57, fx="crush", stand=True, **NO)
    return s.d


def turf_wife():
    """She has carried the bog home on her back every day of her life, and it has begun to grow there. Rules: two hands on the stick, always; the stack goes where her back goes, a moment late. Fault to expect: a
    witch with a staff."""
    s = Foe("turf_wife", lift_in=["spade_"], planted={"stick": [20, 474]}, grips=[{"prop": "stick", "side": "f", "slide": True}])
    N = lambda t, h, at, way, **k: s.to(B(t, h, **k), "n", at, "stick", way)
    REST = dict(B(), stack=0, **ZERO)
    TOP = (232, 90)
    peat = lambda t, on="foe", at=(0, -60), n=10, k=1.0, way=(0.4, -0.8): bits(t, on, at, "3d2c1f", n, k, way)
    # in, under, and up with it: she has cut ten thousand
    s.move("Turf Spade", "spade_", 1.7, [K(0.14, "io", b=N(-3, -3, (92, 322), 58, stack=-1), pel=[-4, 2]), K(0.24, "in", b=N(9, 6, (74, 372), 64, stack=1), pel=[4, 13]), K(0.36, "io", b=N(11, 8, (100, 372), 34, stack=2), pel=[-4, 17]), K(0.43, "lin", b=N(11, 8, (102, 372), 32, stack=2), pel=[-5, 17]), K(0.52, "in", b=N(-2, -7, (56, 322), -2, stack=-4), pel=[15, 4], lean=2), K(0.57, "out", b=N(-4, -9, (52, 300), -16, stack=-5), pel=[17, 2], lean=2), K(0.70, "lin", b=N(-3, -8, (54, 304), -14, stack=-2), pel=[15, 3], lean=2), K(0.94, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("stamp", 0.24, "floor", (70, 0), size=130, n=6, col="3d2c1f"), peat(0.47, "stick", (22, 468), 12, 1.3, (0.7, -1)), *thud(0.522, 200, 7, 5), peat(0.525, n=14, k=1.3), cue("splash", 0.53, "foe", (0, -60), size=130, wet="venom", way=[0.5, -1])], impact=0.52, fx="crush")
    # a shrug to get it up, and it comes down where it has always sat
    s.move("Settle the Load", "settle", 1.7, [K(0.18, "io", b=dict(B(3, 2), stack=2), pel=[-8, 18]), K(0.30, "out", b=dict(B(-9, -8), stack=-8), pel=[-4, -14]), K(0.40, "in", b=dict(B(2, 0), stack=4), pel=[-10, 20]), K(0.46, "out", b=dict(B(-8, -8), stack=-6), pel=[-12, -2]), K(0.78, "lin", b=dict(B(-10, -10), stack=-7), pel=[-14, -6]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [peat(0.40, "stack", TOP, 9, 0.6, (0, -1)), cue("dust", 0.41, "floor", (-30, 0), size=260, col="6b5a44"), cue("stamp", 0.41, "floor", (-20, 0), size=210, n=5, col="3d2c1f"), cue("shake", 0.41, size=5), cue("fume", 0.44, "stack", TOP, till=0.7, every=0.06, size=90, way=[0, -1], go=40)], impact=0.42, fx="ward")
    # she only has to bow
    s.move("Topple the Stack", "topple", 2.0, [K(0.18, "io", b=dict(B(-5, 4), stack=-3), pel=[-6, 4]), K(0.34, "io", b=dict(B(-8, 6), stack=-6), pel=[-10, 7]), K(0.42, "lin", b=dict(B(-9, 6), stack=-7), pel=[-11, 7]), K(0.52, "heave", b=dict(B(20, 12), stack=15), pel=[10, 20]), K(0.57, "out", b=dict(B(23, 14), stack=24), pel=[12, 24]), K(0.74, "lin", b=dict(B(21, 12), stack=19), pel=[11, 22]), K(0.96, "io", b=REST, pel=[0, 0])],
        [peat(0.34, "stack", TOP, 5, 0.5, (0, -1)), send("hurl", "stack", TOP, 0.17, t=0.50, col="3d2c1f", n=8, high=40.0, big=1.9), peat(0.60, n=16, k=1.2), *thud(0.61, 280, 10, 9), cue("fume", 0.63, "foe", (0, -60), till=0.76, every=0.05, size=150, way=[0, -1], go=40), cue("dust", 0.61, "foe", size=260, col="6b5a44")], impact=0.61, fx="crush", stand=True, **NO)
    return s.d


def gas_miner():
    """One lung is outside him and has gone yellow. He swings as he did for thirty years, and has to stop after each for air. Rules: the breath comes first and costs something; the other hand never leaves the
    lung. Fault to expect: a strong man."""
    s = Foe("gas_miner")
    N = lambda t, h, at, way, **k: s.to(B(t, h, **k), "n", at, "pick", way)
    REST = dict(B(), **ZERO)
    LUNG, LIPS = (120, 250), (116, 172)
    wheeze = lambda t, z=70: cue("fume", t, "head", LIPS, size=z, way=[1, 0.1], go=70)
    s.move("Pick Swing", "pick_", 1.8, [K(0.14, "io", b=N(5, 5, (176, 330), 40), pel=[2, 8]), K(0.35, "io", b=N(-12, -3, (256, 268), -122), pel=[-11, 4], lean=-3), K(0.44, "lin", b=N(-13, -3, (258, 266), -126), pel=[-12, 4], lean=-3), K(0.54, "heave", b=N(15, 5, (100, 300), 8), pel=[16, 15], lean=5), K(0.59, "out", b=N(18, 7, (106, 328), 32), pel=[17, 19], lean=5), K(0.70, "lin", b=N(17, 7, (108, 328), 30), pel=[16, 18], lean=5), K(0.80, "io", b=N(10, 14, (160, 340), 34), pel=[6, 12], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [wheeze(0.30, 50), *thud(0.545, 230, 8, 8), blood(0.545, -90, 190, (0.5, -0.9)), cue("sparks", 0.545, "foe", (0, -60), n=10), wheeze(0.76), wheeze(0.84, 50)], impact=0.54, fx="crush", big=True, back=(0.18, 0.50, "n"))
    # it starts low down and he cannot stop it
    hack = [k for i, t in enumerate((0.34, 0.43, 0.52)) for k in (K(t - 0.035, "io", b=B(1 + i, -4), pel=[-2, 4 + 2 * i]), K(t, "snap", b=B(11 + 3 * i, 14 + 2 * i), pel=[5 + i, 9 + 3 * i]))]
    s.move("Wet Cough", "cough", 2.0, [K(0.20, "io", b=B(-8, -9), pel=[-5, -2])] + hack + [K(0.60, "io", b=B(16, 20), pel=[6, 17]), K(0.74, "lin", b=B(15, 22), pel=[6, 16]), K(0.97, "io", b=REST, pel=[0, 0])],
        [cue("drawn", 0.12, "head", LIPS, size=70, n=8, hard=0.5)] + [q for i, t in enumerate((0.34, 0.43, 0.52)) for q in (cue("fume", t, "head", LIPS, size=90 + 25 * i, way=[1, 0.2], go=150), cue("drip", t, "head", LIPS, n=3, size=30, wet="venom"), cue("shake", t, size=1.5 + i))] + [send("gust", "head", LIPS, 0.34, t=0.52, of="fume", hard=1.3)], impact=0.62, fx="hex_all", top=0.20)
    # the same swing with nothing behind it: he goes round after the pick
    s.move("Wheezing Swing", "wheeze", 2.0, [K(0.16, "io", b=N(8, 12, (210, 340), 60), pel=[-4, 14]), K(0.34, "io", b=N(-4, 8, (282, 324), 118), pel=[-14, 14], lean=-3), K(0.44, "lin", b=N(-5, 8, (286, 320), 122), pel=[-15, 14], lean=-3), K(0.54, "in", b=N(9, -4, (112, 318), 14), pel=[14, 10], lean=4), K(0.59, "out", b=N(5, -8, (78, 262), -16), pel=[18, 7], lean=4), K(0.68, "lin", b=N(7, -4, (82, 268), -10), pel=[17, 8], lean=4), K(0.80, "io", b=N(15, 20, (140, 360), 46), pel=[9, 20], lean=3), K(0.97, "io", b=REST, pel=[0, 0], lean=0)],
        [wheeze(0.18), wheeze(0.30), cue("dust", 0.50, "floor", (90, 0), size=120), blood(0.545, -70, 130, (0.6, -0.8)), cue("fume", 0.55, "foe", (0, -80), size=150), cue("shake", 0.54, size=4), wheeze(0.74, 90), wheeze(0.82)], impact=0.54, fx="melee")
    return s.d


def timberman():
    """He holds the roof up for a living. The beam has been on that shoulder so long that they turn together. Rules: the beam is longer than the room, and its far end arrives last; the maul does the short work. Fault to
    expect: a man waving a stick."""
    s = Foe("timberman", grips=[{"prop": "prop", "side": "n"}], level={"prop": 0.65})
    F = lambda t, h, at, way, **k: s.to(B(t, h, **k), "f", at, "maul", way)
    REST = dict(B(), prop=0, **ZERO)
    END = (160, 440)
    s.move("Sweep of the Beam", "beam", 1.9, [K(0.16, "io", b=dict(B(5, 3), prop=3), pel=[2, 8]), K(0.35, "io", b=dict(B(-12, 4), prop=-9), pel=[-18, 8], lean=-3), K(0.44, "lin", b=dict(B(-13, 4), prop=-10), pel=[-20, 8], lean=-3), K(0.53, "in", b=dict(B(11, -5), prop=7), pel=[24, 16], lean=4), K(0.59, "out", b=dict(B(15, -6), prop=12), pel=[28, 20], lean=5), K(0.73, "lin", b=dict(B(13, -5), prop=8), pel=[25, 18], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.36, "floor", (-60, 0), size=200), bits(0.53, "prop", END, "6b4a2c", 9, 1.0, (1, -0.4)), *thud(0.54, 300, 9, 8), cue("sparks", 0.535, "foe", (0, -110), n=8)], impact=0.53, fx="crush", big=True, **at_("prop", 150, 440))
    # foot of it down, and two knocks to seat it
    s.move("Set a Prop", "prop_", 2.0, [K(0.18, "io", b=dict(F(6, -4, (452, 480), 20), prop=5), pel=[6, 14]), K(0.27, "in", b=dict(F(10, -6, (440, 500), 30), prop=9), pel=[10, 26])] + [k for t in (0.42, 0.55) for k in (K(t - 0.06, "io", b=dict(F(8, -6, (440, 430), -58), prop=9), pel=[8, 24]), K(t, "in", b=dict(F(11, -5, (410, 476), -6), prop=(10 if t < 0.5 else 11)), pel=[11, 28]))] + [K(0.76, "lin", b=dict(F(9, -5, (430, 500), 30), prop=10), pel=[9, 25]), K(0.97, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.27, "floor", (330, 0), size=230, n=7), cue("shake", 0.27, size=4)] + [q for t in (0.42, 0.55) for q in (bits(t, "prop", (290, 410), "6b4a2c", 5, 0.7), cue("dust", t, "prop", (290, 410), size=90), cue("shake", t, size=3))], impact=0.44, fx="protect")
    s.move("Timber Maul", "maul_", 1.8, [K(0.14, "io", b=F(5, 5, (452, 540), 66), pel=[2, 10]), K(0.35, "io", b=F(-9, -2, (388, 430), -102), pel=[-14, 6], lean=-3), K(0.44, "lin", b=F(-10, -2, (390, 424), -106), pel=[-15, 6], lean=-3), K(0.54, "heave", b=F(12, 6, (372, 520), 2), pel=[20, 16], lean=5), K(0.59, "out", b=F(15, 8, (382, 560), 26), pel=[22, 21], lean=5), K(0.73, "lin", b=F(14, 7, (384, 558), 24), pel=[20, 20], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.545, 290, 10, 10), bits(0.545, "foe", (0, -70), "6b4a2c", 8, 1.0), blood(0.55, -80, 130, (0.4, -0.9))], impact=0.54, fx="crush", big=True)
    return s.d


def weighman():
    """He finds it short. He has always found it short; he looks at you over his glasses while he does. Rules: the yard stays level in his hand whatever he does; pan and weight go on swinging; the ledger is shut with a
    clap. Fault to expect: a mage with a wand."""
    s = Foe("weighman", dyn={"steelyard": "upright", "pan": "plumb", "weight": "plumb", "ledger": {"g": 0.6, "z": 0.8, "max": 60, "i": 0.1, "f": 6}})
    N = lambda p, at: s.to(p, "n", at)
    F = lambda p, at: s.to(p, "f", at)
    REST = dict(B(), **ZERO)
    PAN, WT = (126, 340), (38, 270)
    gold = lambda t, on, at, n=6, k=0.7, way=(0, -1): bits(t, on, at, "c9a23a", n, k, way)
    # up; he bends to it; a finger's breadth; and it is less than you said
    s.move("Found It Short", "short", 2.0, [K(0.18, "io", b=N(B(-3, -5), (98, 176)), pel=[0, 0]), K(0.34, "io", b=N(B(9, 13), (106, 196)), pel=[4, 7]), K(0.44, "lin", b=N(B(10, 15), (106, 198)), pel=[5, 8]), K(0.50, "snap", b=N(B(-2, -6), (86, 232)), pel=[0, 2]), K(0.58, "io", b=N(B(-3, 4), (92, 224)), pel=[0, 2]), K(0.64, "io", b=N(B(-3, -5), (92, 224)), pel=[0, 2]), K(0.78, "lin", b=N(B(-2, -3), (94, 222)), pel=[0, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("chips", 0.50, "pan", PAN, n=3, hard=0.4), gold(0.51, "pan", PAN), gold(0.56, "foe", (0, -90), 9, 1.0, (-0.8, -0.6)), cue("dust", 0.56, "foe", (0, -60), size=120), cue("shake", 0.51, size=2)], impact=0.55, fx="hex")
    # he strikes out a line, and another, and shuts the book on all of you
    s.move("Dock the Pay", "dock", 2.2, [K(0.18, "io", b=F(B(6, 14), (146, 268)), pel=[0, 5]), K(0.27, "io", b=F(B(7, 17), (152, 262)), pel=[0, 6]), K(0.33, "snap", b=F(B(8, 13), (138, 266)), pel=[0, 6]), K(0.40, "io", b=F(B(7, 18), (152, 260)), pel=[0, 6]), K(0.46, "snap", b=F(B(8, 13), (138, 264)), pel=[0, 6]), K(0.53, "io", b=F(B(-3, 4), (148, 236)), pel=[0, 1]), K(0.58, "in", b=F(B(3, -6), (164, 286)), pel=[0, 5]), K(0.78, "lin", b=F(B(-2, -7), (170, 290)), pel=[0, 1]), K(0.97, "io", b=REST, pel=[0, 0])],
        [cue("ash", 0.33, "ledger", (150, 250), size=40), cue("ash", 0.46, "ledger", (150, 250), size=40), cue("dust", 0.58, "ledger", (150, 260), size=130), cue("shake", 0.58, size=3), send("gust", "ledger", (140, 260), 0.3, t=0.58, of="dust", hard=0.9)], impact=0.66, fx="hex_all", top=0.16)
    # it is a yard of iron with a stone on the end
    s.move("Steelyard Swing", "swing", 1.7, [K(0.16, "io", b=N(B(4, 4), (136, 262)), pel=[0, 6]), K(0.35, "io", b=N(B(-9, 5), (186, 292)), pel=[-10, 6], lean=-3), K(0.44, "lin", b=N(B(-10, 5), (190, 292)), pel=[-11, 6], lean=-3), K(0.50, "in", b=N(B(12, -5), (62, 214)), pel=[11, 9], lean=4), K(0.55, "snap", b=N(B(14, -6), (52, 208)), pel=[13, 10], lean=4), K(0.68, "lin", b=N(B(12, -5), (60, 212)), pel=[11, 9], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.495, "weight", WT, what="tether", of="chain", last=True, high=60.0, hold=0.10, home=0.18, hard=0.8, **{"for": 0.12}), *thud(0.575, 190, 6, 5), blood(0.575, -110, 130, (0.7, -0.6)), gold(0.50, "pan", PAN, 7, 0.8, (0.6, -1))], impact=0.575, fx="crush", stand=True, **NO)
    # a little more; a little less; there
    s.move("Weigh the Load", "weigh", 2.1, [K(0.18, "io", b=N(B(5, 9), (100, 220)), pel=[0, 5]), K(0.30, "io", b=N(B(-5, -4), (100, 160)), pel=[1, 0]), K(0.42, "io", b=N(B(3, 6), (102, 196)), pel=[0, 3]), K(0.56, "io", b=N(B(-10, -13), (112, 112)), pel=[-3, -3]), K(0.79, "lin", b=N(B(-10, -14), (112, 110)), pel=[-3, -3]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [gold(0.30, "pan", PAN, 4, 0.4), gold(0.52, "pan", PAN, 4, 0.4), cue("light", 0.57, "pan", PAN, size=360, e="fire", hard=1.5, **{"for": 0.7})], impact=0.60, fx="rouse", top=0.16)
    return s.d


def lamp_room_girl():
    """Twelve lamps and a yoke, and she counts them down and counts them up again. Rules: nothing may spill, so everything starts from the knees; the lamps go on swinging after her. Fault to expect: a dancer."""
    HANG = {"g": 1.0, "z": 0.9, "max": 180.0, "i": 0.06, "f": 14.0, "free": True}
    s = Foe("lamp_room_girl", dyn={f"lamp_{i}": dict(HANG) for i in range(1, 13)})
    N = lambda t, h, at, **k: s.to(B(t, h, **k), "n", at)
    REST = dict(B(), yoke=0, **ZERO)
    FLAME = (100, 250)
    glow = lambda t, on="lamp", at=FLAME, z=320, h=1.8, f=0.6: cue("light", t, on, at, size=z, e="fire", hard=h, **{"for": f})
    # as she does a hundred times a morning: takes one down, looks at the wick, holds it out
    s.move("Lamp for the Shift", "shift_", 1.9, [K(0.18, "io", b=N(5, 12, (122, 262), yoke=1), pel=[0, 9]), K(0.32, "io", b=N(6, 15, (126, 236), yoke=1), pel=[0, 10]), K(0.44, "io", b=N(-3, -5, (96, 214), yoke=-1), pel=[1, 0]), K(0.52, "io", b=N(4, 3, (80, 236), yoke=1), pel=[6, 6], lean=1), K(0.76, "lin", b=N(3, 4, (82, 238), yoke=1), pel=[6, 6], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [glow(0.36, z=200, h=1.3), glow(0.50), glow(0.54, "foe", (0, -90), 460, 1.9, 0.8), cue("embers", 0.54, "foe", (0, -80), n=7, hard=0.5)], impact=0.53, fx="rouse", top=0.16)
    # it is your turn. She does not take it back
    s.move("Everyone Takes One", "takes", 2.0, [K(0.16, "io", b=N(-2, -4, (118, 232)), pel=[-3, 1]), K(0.34, "io", b=N(9, 6, (62, 252), yoke=2), pel=[11, 11], lean=3), K(0.46, "lin", b=N(9, 12, (62, 254), yoke=2), pel=[11, 11], lean=3), K(0.53, "snap", b=N(11, 1, (52, 240), yoke=2), pel=[14, 9], lean=4), K(0.74, "lin", b=N(10, -3, (54, 242), yoke=1), pel=[13, 9], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [glow(0.34, z=260), glow(0.53, h=2.4), cue("smoke", 0.54, "lamp", (100, 236), till=0.72, every=0.05, size=46, go=50), glow(0.55, "foe", (0, -90), 420, 2.0, 0.8), cue("smoke", 0.57, "foe", (0, -120), size=100)], impact=0.55, fx="hex", top=0.16)
    s.move("Thrown Lamp", "throw_", 1.6, [K(0.16, "io", b=N(4, 5, (130, 276), yoke=1), pel=[0, 9]), K(0.35, "io", b=N(-9, 2, (222, 304), yoke=-3), pel=[-9, 7], lean=-3), K(0.43, "lin", b=N(-10, 2, (226, 304), yoke=-3), pel=[-10, 7], lean=-3), K(0.50, "in", b=N(8, -5, (78, 196), yoke=3), pel=[9, 7], lean=3), K(0.55, "out", b=N(12, -4, (66, 226), yoke=4), pel=[11, 10], lean=4), K(0.72, "lin", b=N(10, -2, (76, 250), yoke=1), pel=[9, 9], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("embers", 0.40, "lamp", FLAME, n=6, hard=0.6), dict(send("fire", "hand_n", (100, 236), 0.26, last=True, hard=0.7), t=0.50), cue("shards", 0.665, "foe", (0, -80), n=8, col="8a6a3a", hard=1.1), cue("flame", 0.67, "foe", (0, -8), till=0.84, every=0.05, size=70), cue("shake", 0.665, size=4)], impact=0.665, fx="crush", stand=True, hide=[[0.50, 0.90, ["@lamp"]]], **NO)
    return s.d


def bellows_sister():
    """It is her breath now; she has none of her own left over. Rules: the whole back goes into the handle; the fire answers a moment after she has shut it; she never lets go. Fault to expect: a pump with no weight."""
    s = Foe("bellows_sister", grips=[{"prop": "bellows_top", "side": "n"}, {"prop": "bellows", "side": "f"}], dyn={"rosary": "plumb"})
    P = lambda t, h, top=0, all_=0, **k: dict(B(t, h, **k), bellows_top=top, bellows=all_)
    REST = dict(P(0, 0), sack=0, apron=0)
    NOZ = (84, 524)
    tongue_ = lambda t, till, z, e=0.025: cue("flame", t, "bellows", NOZ, till=till, every=e, size=z, way=[0, 0], lie=0.95, black=True, **{"for": 0.30})
    s.move("Hard Pump", "pump", 1.9, [K(0.16, "io", b=P(4, 5, 3), pel=[2, 8]), K(0.36, "io", b=P(-9, -4, 5), pel=[-12, -2], lean=-2), K(0.45, "lin", b=P(-10, -4, 5.5), pel=[-13, -2], lean=-2), K(0.53, "in", b=P(13, 8, -9, -1), pel=[10, 20], lean=3), K(0.58, "out", b=P(15, 10, -11, -1), pel=[11, 23], lean=3), K(0.72, "lin", b=P(13, 8, -9), pel=[10, 21], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drawn", 0.28, "bellows", NOZ, size=90, n=8, hard=0.6), tongue_(0.53, 0.70, 250), cue("light", 0.53, "bellows", NOZ, size=900, e="void", hard=2.8, **{"for": 0.5}), send("gust", "bellows", NOZ, 0.14, t=0.53, of="smoke", hard=1.3), cue("burst", 0.60, "foe", (0, -70), size=170, black=True), cue("flame", 0.62, "foe", (0, -8), till=0.76, every=0.05, size=80, black=True), cue("shake", 0.54, size=7)], impact=0.60, fx="crush", stand=True, big=True, top=0.24, **NO)
    puffs = [k for i, t in enumerate((0.24, 0.40, 0.54)) for k in (K(t - 0.07, "io", b=P(-8 - i, -5, 4 + 0.6 * i), pel=[-8, -2]), K(t, "in", b=P(13 + i, 9, -8 - i), pel=[8, 18 + 3 * i]))]
    s.move("Feed the Fire", "feed_", 2.2, puffs + [K(0.66, "io", b=P(-15, -14, 5.5), pel=[-12, -4], lean=-2), K(0.79, "lin", b=P(-15, -14, 5.5), pel=[-12, -4], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for i, t in enumerate((0.24, 0.40, 0.54)) for q in (tongue_(t, t + 0.05, 120 + 40 * i), cue("light", t, "bellows", NOZ, size=420 + 120 * i, e="void", hard=1.8, **{"for": 0.3}))] + [dict(send("along", "floor", (420, 0), 0.34, of="black", hard=1.3), t=0.57)], impact=0.68, fx="hex_all", top=0.14)
    # what has been in the fire all day comes out of the nozzle: three short shoves with her chest on the handle, and then the lump
    shove = [k for i, t in enumerate((0.26, 0.36, 0.46)) for k in (K(t - 0.045, "io", b=P(6 + 3 * i, -4, 2.5), pel=[4 + 3 * i, 14 + 4 * i], lean=1), K(t, "in", b=P(10 + 3 * i, -8, -3 - 2 * i), pel=[8 + 4 * i, 20 + 5 * i], lean=2))]
    s.move("Fire-Iron", "iron_", 1.7, shove + [K(0.50, "lin", b=P(15, -8, -2), pel=[16, 30], lean=2), K(0.56, "snap", b=P(22, -14, -12), pel=[24, 38], lean=5), K(0.74, "lin", b=P(21, -13, -11), pel=[23, 37], lean=5), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for t in (0.26, 0.36, 0.46) for q in (cue("embers", t, "bellows", NOZ, n=7, hard=0.7, way=[1, -0.3]), cue("shake", t, size=2))] + [tongue_(0.55, 0.60, 170), dict(send("hurl", "bellows", NOZ, 0.12, col="3b2f45", n=1, high=12.0, big=2.6, last=True), t=0.555), cue("light", 0.555, "bellows", NOZ, size=620, e="void", hard=2.4, **{"for": 0.3}), cue("sparks", 0.625, "foe", (0, -90), n=18), cue("burst", 0.625, "foe", (0, -90), size=90, black=True), cue("steam", 0.63, "foe", (0, -90), till=0.74, every=0.03, size=90, way=[0, -1], go=70), cue("shake", 0.625, size=6)], impact=0.625, fx="crush", stand=True, top=0.20, **NO)
    s.move("Tinder and Charcoal", "tinder", 2.1, [K(0.20, "io", b=dict(P(-14, -14, 5), sack=-4), pel=[-14, 2], lean=-2), K(0.32, "lin", b=dict(P(-15, -15, 5), sack=-7), pel=[-15, 2], lean=-2), K(0.42, "in", b=dict(P(18, 16, 1), sack=5), pel=[6, 26], lean=2), K(0.52, "io", b=dict(P(12, 12, 4.5), sack=0), pel=[2, 20], lean=1), K(0.59, "in", b=P(19, 18, -6), pel=[7, 30], lean=2), K(0.78, "lin", b=P(18, 17, -5), pel=[7, 29], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [bits(0.34, "sack", (880, 330), "241d1a", 7, 0.5), bits(0.42, "bellows", (300, 470), "241d1a", 10, 0.6, (0.4, -1)), cue("ash", 0.43, "bellows", (300, 460), size=110), tongue_(0.58, 0.68, 170), cue("embers", 0.58, "bellows", NOZ, n=18, hard=1.0, way=[0.7, -1]), cue("light", 0.60, "bellows", NOZ, size=700, e="void", hard=2.2, **{"for": 0.7})], impact=0.60, fx="rouse", top=0.16)
    return s.d


def scold():
    """They fastened it on her so that she would be quiet. Her hands are in it, and her neck. Rules: head, hands and board are one piece and she has to move all of it to move any; the bell tells on her. Fault to
    expect: a musician."""
    s = Foe("scold", grips=[{"prop": "fiddle", "side": "n"}, {"prop": "fiddle", "side": "f"}], dyn={"bell": {"g": 0.4, "max": 14.0}, "chain": "plumb"})
    REST = dict(B(), **ZERO)
    GAG, END = (152, 158), (92, 212)
    s.move("Choked Cry", "cry", 1.9, [K(0.16, "io", b=B(4, 5), pel=[2, 8]), K(0.34, "io", b=B(-9, -7), pel=[-8, -1], lean=-2), K(0.43, "lin", b=B(-10, -8), pel=[-9, -2], lean=-2), K(0.50, "snap", b=B(11, 5), pel=[9, 9], lean=3)] + [K(round(0.535 + 0.025 * i, 3), "lin", b=B(11 + (1.6 if i % 2 else -1.2), 5 + (2.4 if i % 2 else -2)), pel=[9, 9], lean=3) for i in range(7)] + [K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drawn", 0.24, "head", GAG, size=60, n=7, hard=0.5), cue("flame", 0.50, "head", GAG, till=0.68, every=0.025, size=120, way=[0, 0], lie=0.9, black=True, **{"for": 0.28}), cue("light", 0.50, "head", GAG, size=560, e="void", hard=2.3, **{"for": 0.5}), dict(send("void", "head", GAG, 0.20, hard=1.0), t=0.51), cue("shake", 0.50, size=3), cue("smoke", 0.63, "foe", (0, -120), size=120)], impact=0.62, fx="hex", top=0.24)
    strain = [K(round(0.24 + 0.022 * i, 3), "lin", b=B(-6 - 0.9 * i + (1.5 if i % 2 else -1.5), -6 - 0.8 * i + (2.2 if i % 2 else -2.2)), pel=[-3 - 0.4 * i, 3 - 0.7 * i]) for i in range(14)]
    s.move("Strain at the Gag", "strain", 2.1, [K(0.16, "io", b=B(6, 8), pel=[2, 10])] + strain + [K(0.66, "io", b=B(-19, -18), pel=[-9, -7], lean=-1), K(0.76, "lin", b=B(-18, -17), pel=[-9, -6], lean=-1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("shake", t, size=1.5 + i) for i, t in enumerate((0.28, 0.38, 0.48))] + [cue("sparks", 0.42, "fiddle", (180, 220), n=5, hard=0.5), cue("sparks", 0.56, "fiddle", (180, 220), n=8, hard=0.7), cue("smoke", 0.50, "head", GAG, till=0.66, every=0.04, size=60, go=50), dict(send("gust", "head", GAG, 0.3, of="void", hard=1.0), t=0.57)], impact=0.66, fx="hex_all", top=0.16)
    # an oak board with iron at the end, and all of her behind it
    s.move("Neck-Fiddle", "fiddle_", 1.7, [K(0.16, "io", b=B(5, 4), pel=[1, 9]), K(0.35, "io", b=B(-13, -4), pel=[-13, 5], lean=-3), K(0.44, "lin", b=B(-14, -4), pel=[-14, 5], lean=-3), K(0.53, "in", b=B(17, 8), pel=[17, 13], lean=5), K(0.58, "out", b=B(21, 11), pel=[19, 17], lean=5), K(0.72, "lin", b=B(19, 9), pel=[17, 15], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("smoke", 0.40, "fiddle", (110, 170), size=60), *thud(0.535, 210, 7, 6), bits(0.535, "foe", (0, -110), "5a4632", 7, 0.9), cue("flame", 0.545, "foe", (0, -60), size=70, black=True)], impact=0.53, fx="crush", **at_("fiddle", *END))
    return s.d


def obsidian_maiden():
    """Nothing on her has an edge that was ground; it was all broken to it. Rules: the shield is always between; the spear comes past it once, short; her feet do the work. Fault to expect: a fencer."""
    s = Foe("obsidian_maiden", dyn={"braids": {"g": 0.5, "max": 20.0}, "skirt": {"g": 0.3, "max": 7.0}})
    P = lambda t, h, f=None, n=None, way=0, **k: (lambda q: s.to(q, "n", n, "spear", way) if n else q)(s.to(B(t, h, **k), "f", f) if f else B(t, h, **k))
    REST = dict(B(), **ZERO)
    BOSS = (90, 200)
    glass = lambda t, on, at, n=8, k=0.8, way=(1, -0.5): cue("shards", t, on, at, n=n, col="3c4a63", hard=k, way=way)
    s.move("Shield Wall", "wall", 1.8, [K(0.18, "io", b=P(-4, -3, (112, 176), (212, 284), 0), pel=[-4, -2]), K(0.30, "lin", b=P(-5, -3, (112, 172), (212, 284), 0), pel=[-5, -3]), K(0.38, "in", b=P(7, 5, (76, 214), (238, 296), -6), pel=[10, 17], lean=1), K(0.43, "out", b=P(6, 5, (78, 210), (238, 296), -6), pel=[9, 15], lean=1), K(0.78, "lin", b=P(6, 4, (78, 211), (238, 296), -6), pel=[9, 15], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("stamp", 0.38, "floor", (60, 0), size=220, n=7), cue("sparks", 0.38, "shield", BOSS, n=10, way=[1, -0.4]), cue("light", 0.39, "shield", BOSS, size=420, e="fire", hard=1.4, **{"for": 0.6}), cue("shake", 0.38, size=4)], impact=0.40, fx="ward")
    s.move("Glass Edge", "edge_", 1.6, [K(0.16, "io", b=P(4, 4, (96, 210), (224, 282), 2), pel=[0, 9]), K(0.35, "io", b=P(-7, 5, (112, 206), (276, 272), 3), pel=[-14, 11], lean=-2), K(0.44, "lin", b=P(-8, 5, (112, 206), (280, 272), 3), pel=[-15, 11], lean=-2), K(0.51, "in", b=P(12, -6, (122, 262), (142, 262), 1), pel=[18, 13], lean=4), K(0.55, "snap", b=P(14, -7, (126, 266), (132, 260), 0), pel=[21, 14], lean=5), K(0.67, "lin", b=P(12, -6, (122, 262), (140, 262), 1), pel=[18, 13], lean=4), K(0.76, "snap", b=P(1, 2, (100, 206), (210, 276), 1), pel=[2, 7], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.515, -100, 170, (1, -0.25)), glass(0.515, "foe", (0, -100), 6, 0.8), cue("shake", 0.515, size=5), blood(0.75, -95, 120, (-1, -0.1))], impact=0.51, fx="pierce")
    s.move("Shield Bash", "bash", 1.6, [K(0.16, "io", b=P(5, 5, (100, 214), (214, 284), 0), pel=[0, 11]), K(0.35, "io", b=P(-9, 4, (142, 208), (226, 290), -4), pel=[-16, 11], lean=-3), K(0.44, "lin", b=P(-10, 4, (146, 208), (228, 290), -4), pel=[-17, 11], lean=-3), K(0.52, "in", b=P(11, -4, (54, 196), (240, 296), -4), pel=[21, 13], lean=5), K(0.56, "snap", b=P(13, -5, (44, 192), (244, 298), -4), pel=[24, 13], lean=5), K(0.70, "lin", b=P(11, -4, (50, 196), (240, 296), -4), pel=[21, 12], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.525, 240, 8, 8), glass(0.525, "shield", BOSS, 12, 1.1), cue("sparks", 0.525, "shield", BOSS, n=12, way=[1, -0.3])], impact=0.52, fx="crush", **at_("shield", 46, 205))
    return s.d


def mead_bearer():
    """She has filled the same horns for a thousand years, and they have never once thanked her. Rules: the horn is full, so it is carried level and given slowly; warmth goes ahead of her. Fault to expect: a toast."""
    s = Foe("mead_bearer", grips=[{"prop": "horn", "side": "f", "slide": True}], dyn={"steam": "upright", "skirt": {"g": 0.2, "max": 6.0}})
    N = lambda t, h, at, turn=0, **k: s.to(B(t, h, **k), "n", at, turn=turn)
    REST = dict(B(), **ZERO)
    RIM = (68, 244)
    warm = lambda t, on="horn", at=RIM, z=300, h=1.7: cue("light", t, on, at, size=z, e="fire", hard=h, **{"for": 0.8})
    s.move("The Horn", "horn_", 2.0, [K(0.18, "io", b=N(3, 8, (178, 300)), pel=[-2, 8]), K(0.34, "io", b=N(-4, -4, (182, 268)), pel=[-4, 0]), K(0.52, "io", b=N(15, 4, (112, 290), 6), pel=[18, 16], lean=3), K(0.76, "lin", b=N(15, 5, (112, 291), 6), pel=[18, 16], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("steam", 0.30, "horn", RIM, till=0.7, every=0.05, size=60, go=70), warm(0.50), warm(0.58, "foe", (0, -90), 460, 1.9), cue("steam", 0.58, "foe", (0, -100), till=0.72, every=0.05, size=70, go=60)], impact=0.56, fx="aid", top=0.16)
    # one after another, without looking
    s.move("Fill the Horns", "fill", 2.2, [K(0.16, "io", b=N(4, 6, (170, 300)), pel=[0, 7])] + [k for i, t in enumerate((0.30, 0.43, 0.56)) for k in (K(t, "io", b=N(-5, -6, (146 + 10 * i, 196 - 4 * i), 46), pel=[3 - 2 * i, -3]), K(t + 0.06, "io", b=N(-4, -4, (154, 206), 14), pel=[1, -2]))] + [K(0.78, "lin", b=N(-6, -9, (158, 188), 10), pel=[-1, -3]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for t in (0.30, 0.43, 0.56) for q in (cue("splash", t, "horn", RIM, size=90, way=[0.5, 0.6], wet="honey"), cue("drip", t, "horn", RIM, n=4, size=30, wet="honey"), warm(t, z=260, h=1.3))] + [warm(0.60, "foe", (0, -90), 420, 1.6), cue("steam", 0.60, "foe", (0, -100), size=80)], impact=0.60, fx="aid", top=0.14)
    # she knows which door, and that it will hold
    s.move("Storeroom Keys", "keys_", 1.9, [K(0.18, "io", b=N(6, 9, (190, 302)), pel=[-6, 8])] + [K(round(0.25 + 0.04 * i, 3), "snap", b=N(8 + (4 if i % 2 else -3), 12, (194, 304)), pel=[(-12 if i % 2 else -2), 9]) for i in range(4)] + [K(0.48, "in", b=N(17, -6, (206, 312)), pel=[22, 24], lean=3), K(0.53, "out", b=N(16, -6, (206, 310)), pel=[20, 21], lean=3), K(0.78, "lin", b=N(16, -7, (206, 310)), pel=[20, 21], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.25 + 0.04 * i, "pelvis", (262, 292), n=3, hard=0.4) for i in range(4)] + [cue("stamp", 0.48, "floor", (40, 0), size=180, n=5), cue("shake", 0.48, size=4), cue("sparks", 0.48, "pelvis", (262, 292), n=8, hard=0.6)], impact=0.48, fx="protect", top=0.16)
    s.move("Step Back", "step_", 1.7, [K(0.16, "io", b=N(8, 6, (158, 300)), pel=[6, 12]), K(0.30, "out", b=N(4, -4, (160, 262)), pel=[-26, 6], lean=-2), K(0.38, "io", b=N(6, -6, (158, 250)), pel=[-30, 24], lean=-2), K(0.76, "lin", b=N(6, -6, (158, 251)), pel=[-30, 23], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.24, "floor", (-10, 0), size=150), cue("steam", 0.26, "horn", RIM, till=0.6, every=0.04, size=100, way=[0.6, -0.5], go=60), cue("drip", 0.30, "horn", RIM, n=3, size=30, wet="honey")], impact=0.34, fx="ward")
    return s.d


def drum_seer():
    """It was her husband's skin and it still answers. Rules: the drum is held still and the beater comes to it; after each beat there is as long a silence; the fringes dance, she does not. Fault to expect: a
    drummer."""
    s = Foe("drum_seer", dyn={"mittens": "plumb", "hem": {"g": 0.3, "max": 8.0}, "necklace": {"g": 0.3, "max": 8.0}})
    P = lambda t, h, n, f, way=20, **k: s.to(s.to(B(t, h, **k), "n", n), "f", f, "beater", way)
    REST = dict(B(), **ZERO)
    SKIN, MOUTH = (446, 290), (206, 420)
    ring = lambda t, z=300, h=1.0: [cue("dust", t, "floor", (0, 0), size=z), cue("cold", t, "drum", SKIN, size=z * 0.35, way=[1, -0.2], go=120), cue("shake", t, size=4 * h)]
    HOLD = (300, 566)      # the drum down before her, clear of the beard, so that the beater is seen to come onto the skin
    s.move("One Hard Beat", "beat", 1.9, [K(0.18, "io", b=P(6, 8, HOLD, (120, 470), 150), pel=[0, 12]), K(0.35, "io", b=P(-9, -6, (316, 540), (74, 340), -70), pel=[-8, 1], lean=-2), K(0.44, "lin", b=P(-10, -6, (317, 538), (72, 336), -74), pel=[-9, 1], lean=-2), K(0.52, "in", b=P(14, 8, HOLD, (128, 512), 176), pel=[8, 24], lean=2), K(0.58, "out", b=P(-4, -6, (304, 556), (84, 372), -40), pel=[0, 6], lean=0), K(0.76, "lin", b=P(-6, -9, (306, 554), (82, 362), -46), pel=[0, 3], lean=0), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [*ring(0.52, 420, 2.0), dict(send("gust", "drum", SKIN, 0.16, of="cold", hard=1.5), t=0.52), cue("chips", 0.60, "foe", (0, -80), n=14), cue("cold", 0.60, "foe", (0, -70), size=170), cue("stamp", 0.60, "foe", (0, 0), size=170, n=5)], impact=0.60, fx="crush", stand=True, **NO)
    s.move("Call the Herd", "call_", 2.4, [K(0.16, "io", b=P(5, 9, (404, 420), (150, 380), 0), pel=[0, 10]), K(0.32, "io", b=P(-9, -14, (438, 262), (104, 226), -50), pel=[-4, -3], lean=-2), K(0.40, "out", b=P(-11, -18, (442, 250), (96, 212), -56), pel=[-5, -4], lean=-2), K(0.74, "lin", b=P(-10, -17, (442, 252), (98, 214), -54), pel=[-5, -4], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drawn", 0.14, "head", MOUTH, size=80, n=8, hard=0.5), cue("breath", 0.36, "head", MOUTH, till=0.70, every=0.04, size=110, way=[1, -0.5], go=150, **{"for": 1.5}), cue("cold", 0.50, "floor", (-60, -20), till=0.72, every=0.05, size=170, way=[0.3, -0.3]), cue("shake", 0.48, size=2.5, **{"for": 0.6})], impact=0.60, fx="rouse", top=0.16)
    hop = [k for i in range(4) for k in (K(round(0.22 + 0.12 * i, 3), "io", b=P((12 if i % 2 else -12), (8 if i % 2 else -8), (330, 500), (96, 430), 40), pel=[(16 if i % 2 else -16), -12]), K(round(0.27 + 0.12 * i, 3), "in", b=P((6 if i % 2 else -6), 9, (314, 530), (134, 480), 176), pel=[(12 if i % 2 else -12), 20]))]
    s.move("Spirit Dance", "dance", 2.3, [K(0.14, "io", b=P(3, 7, (314, 530), (120, 470), 150), pel=[0, 12])] + hop + [K(0.72, "io", b=P(-12, -14, (420, 430), (70, 420), -10), pel=[-4, -5]), K(0.79, "lin", b=P(-12, -14, (420, 430), (70, 420), -10), pel=[-4, -5]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for i in range(4) for q in ring(round(0.27 + 0.12 * i, 3), 200 + 30 * i, 0.5)] + [cue("light", 0.64, "drum", SKIN, size=520, e="frost", hard=1.6, **{"for": 0.7})], impact=0.63, fx="rouse", top=0.14)
    s.move("The Beater", "beater_", 1.7, [K(0.16, "io", b=P(5, 5, (420, 340), (140, 400), 20), pel=[0, 9]), K(0.35, "io", b=P(-10, 2, (440, 360), (150, 230), -96), pel=[-10, 4], lean=-3), K(0.44, "lin", b=P(-11, 2, (442, 360), (152, 224), -100), pel=[-11, 4], lean=-3), K(0.53, "in", b=P(13, -4, (430, 372), (84, 420), 2), pel=[14, 12], lean=4), K(0.58, "out", b=P(16, -2, (430, 380), (92, 456), 24), pel=[16, 15], lean=5), K(0.72, "lin", b=P(14, -2, (430, 376), (92, 454), 22), pel=[14, 14], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.535, 240, 8, 7), blood(0.535, -110, 130, (0.5, -0.8)), cue("chips", 0.535, "foe", (0, -100), n=10)], impact=0.53, fx="crush")
    soft = [k for i, t in enumerate((0.28, 0.42, 0.56)) for k in (K(t - 0.07, "io", b=P(13, 13, (306, 600), (100, 520), 160), pel=[0, 44]), K(t, "in", b=P(15, 16, (306, 602), (132, 548), 176), pel=[0, 48]))]
    s.move("Beat for the Dead", "dead", 2.4, [K(0.16, "io", b=P(11, 11, (304, 596), (104, 520), 160), pel=[0, 36])] + soft + [K(0.66, "io", b=P(17, 20, (306, 604), (142, 560), 176), pel=[0, 54]), K(0.78, "lin", b=P(17, 20, (306, 604), (142, 560), 176), pel=[0, 54]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for i, t in enumerate((0.28, 0.42, 0.56)) for q in (cue("cold", t, "drum", SKIN, size=90 + 20 * i, way=[0, -1], go=50), cue("shake", t, size=1.5))] + [cue("light", 0.60, "drum", SKIN, size=560, e="frost", hard=1.7, **{"for": 0.9}), cue("cold", 0.62, "floor", (0, -60), till=0.74, every=0.04, size=130, way=[0, -1], go=90)], impact=0.62, fx="aid", top=0.14)
    s.move("Warding Rite", "ward_", 2.1, [K(0.18, "io", b=P(3, 6, (400, 400), (130, 420), 20), pel=[0, 7]), K(0.34, "io", b=P(-6, -6, (442, 262), (104, 300), -20), pel=[-3, 0]), K(0.48, "io", b=P(4, -4, (390, 300), (80, 360), 0), pel=[5, 4], lean=1), K(0.56, "in", b=P(6, 5, (376, 430), (86, 470), 30), pel=[6, 12], lean=1), K(0.78, "lin", b=P(5, 4, (378, 428), (88, 468), 30), pel=[5, 11], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("cold", 0.34, "drum", SKIN, till=0.56, every=0.035, size=70), cue("light", 0.56, "drum", SKIN, size=480, e="frost", hard=1.7, **{"for": 0.7}), cue("spikes", 0.57, "foe", size=90, n=5), cue("shake", 0.56, size=3)], impact=0.57, fx="ward", top=0.16)
    return s.d


def mounted_overseer():
    """The pony has carried him for so long that it does not mind him any more. He is all arm and no legs. Rules: the whip goes back before it goes anywhere; the pony only ever does one thing at a time; the lantern
    hangs. Fault to expect: a knight."""
    s = Foe("mounted_overseer", dyn={"lantern": "plumb", "tail": {"g": 0.3, "max": 12.0}, "tally": {"g": 0.3, "max": 6.0}})
    F = lambda t, h, at, w1=0, w2=0, w3=0, **k: dict(s.to(B(t, h, **k), "f", at), whip_1=w1, whip_2=w2, whip_3=w3)
    REST = dict(B(), spine_1=0, spine_2=0, neck=0, whip_1=0, whip_2=0, whip_3=0, **ZERO)
    END, GRIT = (186, 250), (60, 0)
    # it comes off his shoulder, and the last of it is the part you hear
    s.move("Whip Lash", "lash", 1.7, [K(0.16, "io", b=F(4, 5, (276, 436), -6, -6, -6, neck=2)), K(0.36, "io", b=F(-9, -3, (322, 424), -26, -22, -18, neck=-3)), K(0.44, "lin", b=F(-10, -3, (326, 424), -30, -28, -24, neck=-3)), K(0.50, "in", b=F(10, -4, (222, 440), 44, -4, -40, neck=2)), K(0.54, "out", b=F(14, -5, (198, 462), 70, -14, -74, neck=3)), K(0.62, "io", b=F(13, -4, (200, 468), 68, 2, -40, neck=2)), K(0.74, "lin", b=F(10, -2, (210, 462), 52, 10, -10, neck=1)), K(0.95, "io", b=REST)],
        [cue("send", 0.505, "whip_3", END, what="tether", of="gut", last=True, high=70.0, hold=0.07, home=0.16, hard=0.7, **{"for": 0.10}), cue("sparks", 0.57, "foe", (0, -120), n=8), blood(0.57, -115, 140, (0.7, -0.7)), cue("shake", 0.57, size=6)], impact=0.57, fx="melee", stand=True, **NO)
    s.move("Pony Barges", "barge_", 1.8, [K(0.16, "io", b=dict(F(-4, 2, (292, 420), -5, -4, -4), spine_2=1, neck=5), pel=[-8, 3]), K(0.34, "io", b=dict(F(-8, 3, (300, 420), -10, -8, -8), spine_1=1, spine_2=3, neck=9), pel=[-24, 8]), K(0.42, "lin", b=dict(F(-9, 3, (302, 420), -11, -9, -9), spine_1=1, spine_2=3, neck=10), pel=[-26, 8]), K(0.53, "in", b=dict(F(8, -5, (270, 424), 12, 10, 10), spine_2=-1, neck=-3), pel=[28, 2]), K(0.57, "snap", b=dict(F(13, -7, (262, 430), 22, 16, 14), spine_2=-2, neck=-7), pel=[30, 0]), K(0.72, "lin", b=dict(F(5, -3, (276, 420), 8, 6, 5), spine_2=-1, neck=-4), pel=[26, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.42, "floor", (-40, 0), size=180), *thud(0.535, 260, 9, 8), cue("breath", 0.54, "neck", (110, 760), size=90, way=[1, 0.1], go=70)], impact=0.53, fx="crush", **at_("neck", 105, 740))
    crack = lambda t: [K(t - 0.06, "io", b=F(-7, -6, (306, 404), -22, -20, -18)), K(t, "snap", b=F(5, -3, (270, 410), 26, 30, 44)), K(t + 0.05, "io", b=F(1, -2, (280, 414), 8, 8, 8))]
    s.move("Drive the Shift", "drive", 2.0, [K(0.14, "io", b=F(3, 6, (286, 430), 0, 0, 0))] + crack(0.30) + crack(0.48) + [K(0.62, "io", b=F(-9, -8, (236, 196), -14, -12, -10, neck=-12, spine_1=6)), K(0.77, "lin", b=F(-9, -9, (234, 192), -10, -8, -6, neck=-13, spine_1=6)), K(0.96, "io", b=REST)],
        [q for t in (0.30, 0.48) for q in (cue("sparks", t, "whip_3", END, n=7, hard=0.8), cue("shake", t, size=3), cue("dust", t, "whip_3", END, size=40))] + [cue("breath", 0.60, "head", (236, 470), size=70, way=[1, -0.1], go=80), cue("light", 0.60, "lantern", size=380, e="fire", hard=1.5, **{"for": 0.7})], impact=0.60, fx="rouse", top=0.16)
    # with the butt of it, leaning out of the saddle
    s.move("Cudgel", "cudgel", 1.7, [K(0.16, "io", b=F(4, 4, (288, 436), 0, 0, 0)), K(0.35, "io", b=F(-10, -3, (316, 404), 4, 4, 4, neck=-2), pel=[-10, 0]), K(0.44, "lin", b=F(-11, -3, (318, 402), 4, 4, 4, neck=-2), pel=[-11, 0]), K(0.53, "heave", b=F(20, 4, (168, 560), -24, -16, -12, neck=3), pel=[16, 3]), K(0.58, "out", b=F(24, 7, (158, 590), -32, -24, -20, neck=5), pel=[18, 4]), K(0.72, "lin", b=F(22, 6, (162, 586), -24, -14, -10, neck=4), pel=[17, 4]), K(0.95, "io", b=REST, pel=[0, 0])],
        [*thud(0.535, 230, 8, 8), blood(0.535, -110, 150, (0.5, -0.8))], impact=0.53, fx="crush", big=True, **at_("hand_f", 262, 420))
    return s.d


NEW = {f.__name__: f for f in (road_warden, turf_wife, gas_miner, timberman, weighman, lamp_room_girl, bellows_sister, scold, obsidian_maiden, mead_bearer, drum_seer, mounted_overseer)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
