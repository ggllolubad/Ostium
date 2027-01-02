#!/usr/bin/env python3
"""The frail ones and the strange ones, each move its own (2026-12-31). Frail: it costs them something; they get ready longer than they do it, and the weight they carry is the last to stop. Words as in
revamp_common.py.   python3 tools/anim/revamp_frail.py [foe ...]"""
import math, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import B, ZERO, at

END = lambda REST, t=0.96, **k: K(t, "io", b=REST, pel=[0, 0], lean=0, **k)


def votive_pilgrim():
    """The leg got no better and the shrine is further every year. Rules: the crutch is his third leg and it is on the floor unless he is using it on you; the swollen foot is never leaned on; what hangs on the crutch
    hangs plumb. Fault to expect: a man who walks well."""
    s = Foe("votive_pilgrim", lift_in=["crutch", "strike", "heavy", "sweep"])
    def P(t, h, f=None, **k): return s.to(B(t, h, **k), "f", f) if f else B(t, h, **k)
    REST, CUP = dict(P(0, 0), crutch=0, upperarm_f=0, forearm_f=0, hand_f=0), (122, 205)
    hop = lambda x, y: dict(pel=[x, y])
    s.move("Crutch Swing", "crutch", 1.8, [K(0.16, "io", b=P(6, 8, crutch=0), **hop(-4, 3)), K(0.34, "io", b=P(-13, 2, (104, 240), crutch=44), lean=-3, **hop(-12, 3)), K(0.44, "lin", b=P(-14, 2, (102, 240), crutch=49), lean=-3, **hop(-13, 3)), K(0.53, "in", b=P(12, -6, (176, 262), crutch=-78), lean=4, **hop(14, 6)), K(0.58, "out", b=P(16, -2, (180, 262), crutch=-98), lean=4, **hop(17, 9)), K(0.72, "lin", b=P(14, 0, (178, 262), crutch=-84), lean=3, **hop(14, 8)), END(REST)],
        [*thud(0.535, 170, 6, 6), cue("shards", 0.535, "foe", (0, -70), n=7, col="7a5636"), blood(0.54, -70, 100, (0.7, -0.4)), cue("dust", 0.84, "floor", (60, 0), size=110)], impact=0.53, fx="crush", edge={"bone": "crutch", "at": [110, 460]})
    # a little in the palm of the hand, and not for him
    s.move("Temple Water", "water", 2.1, [K(0.18, "io", b=P(14, 14, (118, 318)), **hop(2, 9)), K(0.32, "lin", b=P(15, 14, (118, 322)), **hop(2, 9)), K(0.48, "io", b=P(-3, -4, (80, 190)), **hop(0, 0)), K(0.56, "io", b=P(6, 4, (44, 226)), **hop(7, 5)), K(0.78, "lin", b=P(6, 4, (44, 230)), **hop(7, 5)), END(REST)],
        [cue("drip", 0.34, "hand_f", CUP, till=0.54, every=0.04, n=1, size=26, wet="water"), cue("splash", 0.57, "hand_f", CUP, size=90, way=[0.8, -0.4]), cue("crown", 0.60, "foe", (0, 6), size=130), cue("light", 0.60, "foe", (0, -90), size=320, e="water", hard=1.1, **{"for": 0.5})], impact=0.58, fx="heal", top=0.16)
    # everything they hung on it, shaken for everybody
    shake_ = [K(round(0.42 + 0.045 * i, 3), "lin", b=P(-11, -14, (70, 128 + (8 if i % 2 else -8)), crutch=(5 if i % 2 else -5)), **hop(-3, -2)) for i in range(8)]
    s.move("Votive Blessing", "votive", 2.3, [K(0.18, "io", b=P(10, 12, (112, 250), crutch=4), **hop(0, 8)), K(0.36, "io", b=P(-10, -12, (72, 126), crutch=-5), **hop(-3, -2))] + shake_ + [K(0.80, "io", b=P(-9, -10, (74, 136), crutch=0), **hop(-3, -2)), END(REST)],
        [cue("sparks", 0.42, "votives", (139, 400), till=0.74, every=0.05, n=2, hard=0.5, way=[0, -1]), cue("light", 0.44, "votives", (139, 410), size=420, e="fire", hard=1.5, **{"for": 0.9}), cue("light", 0.60, "floor", (0, -80), size=560, e="fire", hard=1.0, **{"for": 0.5})], impact=0.56, fx="heal", top=0.14)
    s.move("Hop Aside", "hop", 1.7, [K(0.16, "io", b=P(11, 8, crutch=0), **hop(2, 9)), K(0.27, "out", b=P(-8, -6, (84, 208), crutch=10), off=[-60, -44], **hop(0, -6)), K(0.38, "in", b=P(6, 12, (92, 236), crutch=0), off=[-96, 0], **hop(-2, 9)), K(0.46, "io", b=P(-9, 4, (96, 226), crutch=12), off=[-96, 0], **hop(-9, 3)), K(0.70, "lin", b=P(-8, 6, (98, 228), crutch=10), off=[-92, 0], **hop(-8, 4)), END(dict(REST), off=[0, 0])],
        [cue("dust", 0.20, "floor", size=110), cue("dust", 0.385, "floor", size=150), cue("shake", 0.385, size=2)], impact=0.40, fx="ward", top=0.12)
    s.move("Warding Rite", "ward_", 2.1, [K(0.18, "io", b=P(5, 8, (116, 232)), **hop(0, 6)), K(0.32, "io", b=P(-2, -2, (104, 120)), **hop(-1, 0)), K(0.44, "io", b=P(3, 6, (106, 262)), **hop(1, 4)), K(0.54, "io", b=P(2, 2, (64, 214)), **hop(2, 2)), K(0.64, "io", b=P(20, 14, (102, 300)), **hop(5, 12)), K(0.79, "lin", b=P(21, 14, (102, 304)), **hop(5, 12)), END(REST)],
        [cue("light", 0.34, "hand_f", CUP, size=200, e="water", hard=1.0, **{"for": 0.9}), cue("crown", 0.62, "floor", (30, 4), size=170), cue("light", 0.62, "foe", (0, -90), size=380, e="water", hard=1.1, **{"for": 0.6})], impact=0.60, fx="ward", top=0.16)
    return s.d


def choirboy():
    """He drowned on the third verse and has been on it since. Rules: he reads every note; the book does not leave his hands; his mouth is where the harm is and his body hardly knows. Fault to expect: a boy who
    conducts."""
    s = Foe("choirboy")
    def P(t, h, n=(167, 380), f=(156, 353), **k): return s.to(s.to(B(t, h, **k), "n", n), "f", f)
    REST, LIPS = dict(P(0, 0), upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), (168, 284)
    notes = lambda t, till, z=54, go=130, way=(1, -0.2): cue("breath", t, "head", LIPS, till=till, every=0.03, size=z, way=list(way), go=go, col="23202a")
    s.move("Silent Hymn", "hymn", 2.3, [K(0.20, "io", b=P(8, 12, (160, 388), (148, 362)), pel=[0, 3]), K(0.40, "io", b=P(-9, -14, (132, 356), (120, 334)), pel=[-2, 0]), K(0.52, "io", b=P(-11, -15, (128, 352), (116, 330)), pel=[-2, 0]), K(0.64, "io", b=P(-9, -14, (132, 358), (120, 336)), pel=[-2, 0]), K(0.79, "lin", b=P(-11, -15, (128, 354), (116, 332)), pel=[-2, 0]), END(REST)],
        [notes(0.40, 0.72, 50, 90, (0.3, -1)), cue("light", 0.44, "hymnal", (135, 350), size=300, e="void", hard=1.3, **{"for": 0.9}), cue("crown", 0.54, "floor", (0, 4), size=200)], impact=0.54, fx="ward", top=0.14)
    wail = [K(round(0.48 + 0.035 * i, 3), "lin", b=P(18 + (1.2 if i % 2 else -1.2), -14 + (4 if i % 2 else -4), (196, 404), (190, 378)), pel=[5, 2]) for i in range(8)]
    s.move("Endless Wail", "wail", 2.3, [K(0.20, "io", b=P(-9, 8, (168, 372), (158, 346)), pel=[-4, 0]), K(0.36, "io", b=P(-14, 10, (172, 366), (162, 340)), pel=[-6, 0]), K(0.42, "lin", b=P(-15, 10, (172, 366), (162, 340)), pel=[-6, 0]), K(0.46, "snap", b=P(18, -14, (196, 402), (190, 376)), pel=[5, 2])] + wail + [K(0.80, "io", b=P(14, -8, (192, 400), (186, 374)), pel=[4, 2]), END(REST)],
        [cue("drawn", 0.26, "head", LIPS, size=70, n=7, hard=0.6), *[cue("breath", round(0.46 + 0.03 * i, 3), "head", LIPS, size=60 + 13 * i, way=[1, 0.02], go=260, col="2b2733", **{"for": 0.7}) for i in range(9)], at(0.47, send("gust", "head", LIPS, 0.15, of="void", hard=1.3, last=True)), cue("shake", 0.47, size=4, **{"for": 0.7})], impact=0.62, fx="hex", top=0.16, **NO)
    # one note, and he holds the page for it
    s.move("Void Note", "note", 1.9, [K(0.18, "io", b=P(6, 10, (164, 384), (153, 357)), pel=[0, 3]), K(0.36, "io", b=P(-10, 2, (176, 352), (165, 325)), pel=[-4, 0]), K(0.44, "lin", b=P(-11, 2, (177, 350), (166, 323)), pel=[-4, 0]), K(0.50, "snap", b=P(8, -6, (122, 372), (111, 345)), pel=[5, 2]), K(0.72, "lin", b=P(8, -6, (122, 374), (111, 347)), pel=[5, 2]), END(REST, 0.95)],
        [notes(0.34, 0.48, 36, 40), cue("light", 0.44, "hymnal", (135, 350), size=240, e="void", hard=1.6, **{"for": 0.4}), at(0.50, send("hurl", "head", LIPS, 0.12, col="1c1a24", n=1, high=12.0, big=1.5, last=True)), cue("light", 0.62, "foe", (0, -110), size=480, e="void", hard=2.2, **{"for": 0.4}), cue("embers", 0.62, "foe", (0, -110), n=10), cue("shake", 0.62, size=4)], impact=0.62, fx="hex", top=0.16, **NO)
    s.move("Pray", "pray", 2.2, [K(0.20, "io", b=P(-5, -8), pel=[0, 0]), K(0.44, "io", b=P(30, 16, (160, 420), (150, 396)), pel=[3, 6]), K(0.79, "lin", b=P(31, 17, (160, 422), (150, 398)), pel=[3, 6]), END(REST)],
        [cue("crown", 0.40, "floor", (10, 4), size=130), cue("crown", 0.54, "floor", (10, 4), size=190), cue("light", 0.50, "torso", (170, 340), size=340, e="water", hard=1.3, **{"for": 0.8}), cue("drip", 0.30, "surplice", (180, 420), till=0.70, every=0.06, n=1, size=30, wet="water")], impact=0.52, fx="heal", top=0.16)
    s.move("Warding Rite", "ward_", 2.1, [K(0.18, "io", b=P(5, 10, (168, 388), (157, 361)), pel=[0, 3]), K(0.32, "io", b=P(-4, -6, (150, 346), (139, 319)), pel=[-1, 0]), K(0.44, "io", b=P(1, 2, (160, 400), (149, 373)), pel=[1, 1]), K(0.54, "io", b=P(13, 4, (132, 412), (121, 385)), pel=[5, 5]), K(0.79, "lin", b=P(13, 4, (132, 414), (121, 387)), pel=[5, 5]), END(REST)],
        [cue("light", 0.46, "hymnal", (135, 350), size=260, e="water", hard=1.2, **{"for": 0.7}), cue("crown", 0.58, "floor", (0, 4), size=170), notes(0.52, 0.66, 34, 50, (0.4, -1))], impact=0.58, fx="ward", top=0.16)
    return s.d


def fen_hag():
    """She has lived in it so long it does what she says. Rules: the staff stands where it stands and she goes round it; the far hand is always wet; she looks up at you from under the hood. Fault to expect: a wizard with
    a staff."""
    s = Foe("fen_hag", dyn={"lantern": "plumb", "bag": {"g": 0.3, "max": 7.0}})
    def P(t, h, f=(62, 340), n=None, **k):      # the fist goes down the staff as she bows: it stood before her mouth
        n = n or (72, 292 + max(0, min(30, t * 2.4))); return s.to(s.to(B(t, h, **k), "n", n), "f", f)
    LEVEL = lambda p: dict(p, hand_f=round(((-(p["torso"] + p["upperarm_f"] + p["forearm_f"]) + 180) % 360) - 180, 1))      # the muck runs down off her palm, not sideways
    REST, MUD, EYE = dict(P(0, 0), upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), (36, 340), (104, 250)
    drop = lambda t, till, n=1: cue("drip", t, "hand_f", MUD, till=till, every=0.04, n=n, size=34, wet="venom")
    # from the floor, overarm, like a child
    s.move("Foul Mud", "mud", 1.9, [K(0.18, "io", b=P(15, 2, (60, 436)), pel=[2, 14]), K(0.26, "lin", b=P(16, 2, (56, 440)), pel=[2, 15]), K(0.40, "io", b=LEVEL(P(-9, -20, (30, 196))), pel=[-6, 2], lean=-2), K(0.45, "lin", b=LEVEL(P(-10, -21, (28, 190))), pel=[-7, 2], lean=-2), K(0.485, "in", b=LEVEL(P(-6, -22, (0, 268))), pel=[-2, 4], lean=-1), K(0.52, "lin", b=LEVEL(P(8, -18, (2, 312))), pel=[8, 7], lean=2), K(0.57, "out", b=LEVEL(P(18, -6, (14, 384))), pel=[11, 13], lean=3), K(0.72, "lin", b=LEVEL(P(17, -4, (16, 388))), pel=[10, 13], lean=3), END(REST)],
        [cue("splash", 0.25, "floor", (150, -6), size=120, way=[0, -1], wet="venom"), drop(0.28, 0.46), at(0.515, send("venom", "hand_f", MUD, 0.16, hard=1.1, high=90.0, last=True)), cue("splash", 0.675, "foe", (0, -120), size=230, way=[0.4, -0.8], wet="venom"), cue("crown", 0.69, "foe", (0, 6), size=130, wet="venom"), cue("shake", 0.675, size=4)], impact=0.675, fx="crush", stand=True, **NO)
    # two fingers, and she says your name wrong on purpose
    s.move("Fen Curse", "curse", 2.1, [K(0.20, "io", b=P(6, 12, (118, 372)), pel=[0, 6]), K(0.38, "io", b=P(9, 12, (100, 372)), pel=[4, 7]), K(0.46, "snap", b=LEVEL(P(18, -19, (-14, 340))), pel=[10, 14], lean=3), K(0.79, "lin", b=LEVEL(P(19, -18, (-16, 338))), pel=[10, 15], lean=3), END(REST)],
        [cue("light", 0.44, "head", EYE, size=260, e="venom", hard=1.8, **{"for": 0.8}), cue("fume", 0.46, "hand_f", MUD, till=0.70, every=0.03, size=60, way=[1, -0.1], go=220), at(0.47, send("gust", "hand_f", MUD, 0.18, of="spores", hard=1.0, last=True)), cue("fume", 0.64, "foe", (0, -60), till=0.76, every=0.03, size=110, go=60), cue("light", 0.64, "foe", (0, -110), size=300, e="venom", hard=1.5, **{"for": 0.4})], impact=0.64, fx="hex", top=0.16, **NO)
    s.move("Poison the Water", "poison", 2.2, [K(0.20, "io", b=P(-7, 4, (126, 366)), pel=[-3, 2]), K(0.42, "io", b=LEVEL(P(12, 6, (38, 412))), pel=[7, 20]), K(0.50, "io", b=LEVEL(P(13, 6, (76, 418))), pel=[7, 21]), K(0.58, "io", b=LEVEL(P(13, 6, (26, 416))), pel=[7, 21]), K(0.66, "io", b=LEVEL(P(13, 6, (72, 420))), pel=[7, 21]), K(0.79, "lin", b=LEVEL(P(12, 6, (40, 418))), pel=[7, 20]), END(REST)],
        [cue("crown", 0.42, "floor", (160, 4), till=0.68, every=0.08, size=150, wet="venom"), drop(0.24, 0.42, 2), at(0.48, send("along", "floor", (170, 0), 0.20, of="water", hard=0.7)), cue("crown", 0.68, "foe", (0, 6), size=230, wet="venom"), cue("splash", 0.68, "foe", (0, -10), size=180, way=[0, -1], wet="venom"), cue("fume", 0.70, "foe", (0, -30), size=130)], impact=0.68, fx="hex", top=0.16, **NO)
    # out of the bag, stirred with a finger, tasted, and passed on
    s.move("Bog Brew", "brew", 2.4, [K(0.18, "io", b=P(4, 12, (168, 356)), pel=[0, 5]), K(0.30, "lin", b=P(4, 12, (170, 358)), pel=[0, 5]), K(0.42, "io", b=LEVEL(P(1, 10, (98, 276))), pel=[0, 3]), K(0.47, "io", b=LEVEL(P(-2, -6, (100, 266))), pel=[-1, 1]), K(0.56, "lin", b=LEVEL(P(-4, -10, (100, 252))), pel=[-2, 1]), K(0.62, "io", b=LEVEL(P(-4, 4, (12, 330))), pel=[3, 2]), K(0.80, "lin", b=LEVEL(P(-4, 4, (10, 332))), pel=[3, 2]), END(REST)],
        [cue("fume", 0.34, "hand_f", MUD, till=0.62, every=0.04, size=44, way=[0, -1], go=50), cue("light", 0.50, "hand_f", MUD, size=240, e="venom", hard=1.3, **{"for": 0.6}), cue("light", 0.64, "foe", (0, -90), size=320, e="venom", hard=1.1, **{"for": 0.5}), cue("fume", 0.66, "foe", (0, -40), size=90)], impact=0.64, fx="heal", top=0.14)
    return s.d


def pit_boy():
    """He is nine and the sack is not. Rules: the sack is on his back and his back is level; he moves under it; whatever he does the sack does it half a beat later. Fault to expect: a boy with a light sack."""
    s = Foe("pit_boy")
    def P(t, h, n=(149, 420), **k): return s.to(B(0, h, torso=t, **k), "n", n)
    REST, LUMP = dict(B(), sack=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), (146, 436)
    ore = lambda t, n=5, a=(120, 300): bits(t, "sack", a, "c9862c", n, 0.6, (0.6, -0.4))
    # blown on till it glows
    s.move("Burning Ore", "ore", 2.0, [K(0.16, "io", b=P(-7, 6, (132, 440), sack=-2), pel=[0, 6]), K(0.32, "io", b=P(3, 14, (84, 414), sack=2), pel=[0, 4]), K(0.44, "lin", b=P(3, 15, (84, 412), sack=2), pel=[0, 4]), K(0.45, "io", b=P(12, -6, (176, 448), sack=3), pel=[-8, 2]), K(0.62, "io", b=P(-20, -14, (34, 424), sack=-2), pel=[10, 4]), K(0.72, "lin", b=P(-18, -12, (36, 426), sack=-9), pel=[8, 4]), END(REST)],
        [cue("breath", 0.33, "head", (100, 372), till=0.44, every=0.03, size=30, way=[0.7, 0.8], go=40), cue("embers", 0.33, "hand_n", LUMP, till=0.54, every=0.02, n=2, hard=0.6), cue("light", 0.36, "hand_n", LUMP, size=260, e="fire", hard=1.9, **{"for": 0.6}), at(0.545, send("hurl", "hand_n", LUMP, 0.12, col="e07a24", n=1, high=46.0, big=1.5, last=True)), cue("flame", 0.665, "foe", (0, -40), till=0.76, every=0.03, size=90), cue("light", 0.665, "foe", (0, -90), size=420, e="fire", hard=2.0, **{"for": 0.4}), cue("embers", 0.665, "foe", (0, -90), n=14), cue("shake", 0.665, size=4)], impact=0.665, fx="fire", stand=True, **NO)
    # no time to blow on this one: out from between his legs with both feet behind it
    s.move("Hurl a Lump", "hurl", 1.7, [K(0.18, "io", b=P(6, 12, (186, 452), sack=3), pel=[-10, 7]), K(0.36, "io", b=P(10, 14, (232, 430), sack=5), pel=[-17, 9]), K(0.44, "lin", b=P(10, 14, (236, 426), sack=5), pel=[-18, 9]), K(0.52, "in", b=P(8, -16, (82, 436), sack=8), pel=[24, 12]), K(0.57, "out", b=P(11, -16, (62, 420), sack=14), pel=[30, 14]), K(0.72, "lin", b=P(10, -14, (64, 424), sack=12), pel=[28, 14]), END(REST)],
        [ore(0.53), cue("dust", 0.52, "floor", size=110), at(0.52, send("hurl", "hand_n", LUMP, 0.05, col="6b5a47", n=1, high=8.0, big=1.9, last=True)), *thud(0.57, 130, 5, 6), cue("shards", 0.57, "foe", (0, -60), n=9, col="6b5a47"), blood(0.575, -60, 70, (0.4, -0.7))], impact=0.57, fx="crush", stand=True, **NO)
    s.move("Hitch the Sack", "hoist", 1.8, [K(0.15, "io", b=P(8, 10, (150, 446), sack=4), pel=[0, 12]), K(0.30, "io", b=P(-15, -10, (206, 404), sack=0), pel=[0, -12]), K(0.42, "in", b=P(4, 10, (202, 418), sack=-4), pel=[0, 13]), K(0.49, "out", b=P(5, 12, (170, 436), sack=6), pel=[-6, 22]), K(0.78, "lin", b=P(5, 12, (170, 436), sack=5), pel=[-6, 22]), END(REST)],
        [ore(0.29, 6), ore(0.36, 4), cue("dust", 0.355, "floor", size=130), cue("shake", 0.355, size=2.5)], impact=0.42, fx="ward", top=0.14)
    return s.d


def miasma_matriarch():
    """A head full of bad air with a doll hung under it. Rules: the head leads, the doll is dragged; she swells before anything and is smaller after; the two young ones copy her late and badly. Fault to expect: a
    balloon on a string."""
    s = Foe("miasma_matriarch", runs=False)
    def P(h, t, fl=0, arms=(0, 0), y1=0, y2=0, sk=None):
        a, e = arms; return dict(float=fl, head=h, torso=t, skirt=(-t * 0.5 if sk is None else sk), upperarm_n=-a, forearm_n=-e, hand_n=0, upperarm_f=a * 0.9, forearm_f=e * 0.9, hand_f=0, young_1=y1, young_2=y2)
    REST, MOUTH, Y0 = P(0, 0), (190, 372), {"young_1": [0, 0], "young_2": [0, 0]}
    Y = lambda a, b: {"young_1": list(a), "young_2": list(b)}
    END_ = K(0.97, "io", b=REST, off=[0, 0], s=Y0)
    gas = lambda t, till, z=150, go=420, way=(1, 0.15): cue("fume", t, "head", MOUTH, till=till, every=0.016, size=z, way=list(way), go=go, **{"for": 1.5})
    s.move("Choking Breath", "choke_", 2.4, [K(0.20, "io", b=P(-9, 14, -5, (20, 26), -8, 6), off=[-26, -22], s=Y((6, 8), (-4, -8))), K(0.40, "io", b=P(-15, 24, -9, (40, 44), -14, 10), off=[-48, -42], s=Y((12, 12), (-8, -14))), K(0.47, "lin", b=P(-16, 25, -9, (42, 46), -15, 11), off=[-50, -44], s=Y((12, 12), (-8, -14))), K(0.53, "snap", b=P(13, -28, 7, (-8, 4), -6, 4), off=[36, 10]), K(0.64, "io", b=P(11, -14, 6, (4, 10), 16, 18), off=[30, 14], s=Y((-26, 0), (-24, 6))), K(0.78, "lin", b=P(11, -10, 6, (6, 10), 14, 16), off=[26, 16], s=Y((-24, 0), (-22, 6))), END_],
        [cue("drawn", 0.24, "head", MOUTH, size=170, n=14, hard=0.9), gas(0.52, 0.68, 150, 520), at(0.52, send("gust", "head", MOUTH, 0.12, of="spores", hard=1.9, last=True)), cue("fume", 0.60, "young_1", (520, 630), till=0.70, every=0.03, size=50, way=[1, 0], go=150), cue("fume", 0.64, "foe", (0, -50), till=0.76, every=0.03, size=170, go=60), cue("shake", 0.53, size=5)], impact=0.64, fx="hex_all", top=0.16, **NO)
    # she only looks. There is so much of it
    s.move("Swollen Gaze", "gaze", 2.2, [K(0.20, "io", b=P(6, -8, 2, (4, 6), 8, 10), off=[10, 20]), K(0.44, "io", b=P(-7, 12, -3, (70, 20), 6, 12), off=[60, -56], s=Y((-40, -20), (-46, 10))), K(0.79, "lin", b=P(-8, 13, -3, (74, 22), 6, 12), off=[64, -60], s=Y((-42, -22), (-48, 10))), END_],
        [cue("light", 0.44, "head", (150, 280), size=420, e="venom", hard=1.9, **{"for": 0.9}), cue("light", 0.44, "head", (255, 285), size=420, e="venom", hard=1.9, **{"for": 0.9}), at(0.46, send("gust", "head", (160, 300), 0.18, of="void", hard=0.9, last=True)), cue("fume", 0.58, "foe", (0, -40), till=0.72, every=0.04, size=120, go=70), cue("light", 0.60, "foe", (0, -110), size=360, e="venom", hard=1.6, **{"for": 0.5})], impact=0.60, fx="hex", top=0.16, **NO)
    # down on top of them, and she breathes out
    s.move("Choke", "smother", 2.3, [K(0.18, "io", b=P(-6, 10, -3, (10, 20), -6, 6), off=[-20, 16]), K(0.34, "io", b=P(-10, 20, -6, (30, 30), -10, 8), off=[40, -120], s=Y((8, 20), (-8, 20))), K(0.43, "lin", b=P(-10, 20, -6, (30, 30), -10, 8), off=[80, -140], s=Y((8, 20), (-8, 20))), K(0.53, "in", b=P(20, -34, 12, (-10, 0), 4, 4), off=[250, 34], s=Y((40, 10), (40, 10))), K(0.60, "lin", b=P(22, -30, 13, (-8, 4), 10, 12), off=[258, 38], s=Y((10, 10), (10, 10))), K(0.72, "lin", b=P(21, -28, 13, (-8, 4), 12, 14), off=[254, 36], s=Y((4, 8), (4, 8))), END_],
        [cue("gust", 0.50, "foe", (30, -140), size=320, n=8), gas(0.53, 0.72, 130, 120, (0.6, 1)), cue("fume", 0.54, "foe", (0, -90), till=0.74, every=0.016, size=170, go=40), at(0.52, send("gust", "head", MOUTH, 0.02, of="spores", hard=1.4, last=True)), cue("shake", 0.54, size=7), cue("drip", 0.56, "foe", (0, -130), till=0.7, every=0.03, n=2, size=40, wet="venom")], impact=0.54, fx="crush", big=True, stand=True, over=[0.47, 0.72], **NO)
    s.move("Gas Veil", "veil_", 2.3, [K(0.18, "io", b=P(5, -6, 2, (10, 10)), off=[0, 16]), K(0.34, "io", b=P(-12, 20, 16, (50, 30), -18, 14), off=[-10, -20], s=Y((-20, 20), (-20, 0))), K(0.48, "io", b=P(12, -20, -16, (50, 30), 18, -14), off=[10, -26], s=Y((-40, 10), (-40, 20))), K(0.62, "io", b=P(-10, 16, 12, (50, 30), -14, 10), off=[-6, -20], s=Y((-40, 10), (-40, 20))), K(0.79, "io", b=P(0, 0, 0, (44, 28), 0, 0), off=[0, -12], s=Y((-34, 6), (-34, 10))), END_],
        [gas(0.34, 0.66, 170, 260, (1, 0.9)), cue("fume", 0.36, "floor", (-80, -60), till=0.68, every=0.02, size=190, way=[-1, -0.2], go=150, **{"for": 1.4}), cue("fume", 0.36, "floor", (80, -60), till=0.68, every=0.02, size=190, way=[1, -0.2], go=150, **{"for": 1.4})], impact=0.50, fx="ward", top=0.14)
    return s.d


def recanter():
    """He has taken it back and it has not helped: they lit the candle anyway. Rules: bare feet, small steps; both hands on the candle, and it burns black; the hat is heavier than he is. Fault to expect: a man with a
    torch."""
    s = Foe("recanter")
    def P(t, h, n=(114, 353), way=-86, **k): return s.to(B(t, h, **k), "n", n, "candle", way)
    REST, WICK = dict(B(), hat=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), (98, 240)
    wax = lambda t, n=3: cue("drip", t, "candle", (95, 290), n=n, size=34, wet="ink")
    s.move("Tip the Candle", "tip", 2.0, [K(0.18, "io", b=P(7, 10, (122, 372), -84, hat=-3), pel=[0, 9]), K(0.36, "io", b=P(-11, -4, (122, 306), -88, hat=4), pel=[-7, 0], lean=-2), K(0.44, "lin", b=P(-12, -4, (122, 302), -88, hat=4), pel=[-8, 0], lean=-2), K(0.52, "io", b=P(11, 2, (68, 330), -8, hat=-5), pel=[10, 7], lean=2), K(0.58, "lin", b=P(14, 4, (64, 346), 10, hat=-6), pel=[12, 9], lean=3), K(0.74, "lin", b=P(14, 5, (64, 348), 12, hat=-6), pel=[12, 9], lean=3), END(REST)],
        [cue("embers", 0.30, "candle", WICK, till=0.50, every=0.03, n=2, hard=0.5), at(0.53, send("fire", "candle", WICK, 0.10, hard=1.0, last=True)), wax(0.54, 5), wax(0.60, 5), cue("flame", 0.63, "foe", (0, -30), till=0.76, every=0.03, size=110, black=True), cue("light", 0.63, "foe", (0, -90), size=460, e="void", hard=2.0, **{"for": 0.5}), cue("shake", 0.63, size=4)], impact=0.63, fx="fire", stand=True, **NO)
    # let it run. It runs a long way
    s.move("Black Wax", "wax", 2.2, [K(0.18, "io", b=P(-6, -4, (118, 330), -90, hat=2), pel=[-3, 0]), K(0.40, "io", b=P(20, 14, (100, 420), 62, hat=-7), pel=[6, 15]), K(0.79, "lin", b=P(22, 15, (98, 428), 66, hat=-8), pel=[6, 16]), END(REST)],
        [*[wax(round(0.38 + 0.03 * i, 3), 4) for i in range(10)], at(0.46, send("flood", "floor", (110, 0), 0.20, of="ink", size=40)), cue("flame", 0.66, "foe", (0, 4), till=0.76, every=0.03, size=80, black=True), cue("light", 0.66, "foe", (0, -30), size=420, e="void", hard=1.8, **{"for": 0.5}), cue("embers", 0.66, "foe", (0, -10), n=12)], impact=0.66, fx="hex", top=0.16, **NO)
    # he takes it back. Down, further, with his face to it
    s.move("Recant", "recant", 2.2, [K(0.18, "io", b=P(-7, -12, (130, 346), -90, hat=3), pel=[-3, 0]), K(0.34, "io", b=P(14, 15, (96, 400), -84, hat=-6), pel=[3, 34]), K(0.48, "io", b=P(26, 20, (74, 418), -80, hat=-9), pel=[4, 62]), K(0.79, "lin", b=P(27, 21, (74, 420), -80, hat=-9), pel=[4, 63]), END(REST)],
        [cue("dust", 0.46, "floor", (20, 0), size=130), cue("light", 0.52, "candle", WICK, size=360, e="void", hard=1.4, **{"for": 0.8}), cue("shake", 0.47, size=2)], impact=0.47, fx="ward", top=0.16)
    return s.d


def ash_pardoner():
    """It was a saint, or it was a grate. He sells it by the pinch. Rules: the pole with the wares is set down and stays; the near hand gives and the near hand takes; he bends to you, never you to him. Fault to expect: a
    mage with a staff."""
    AM = [f"amulet_{i}" for i in range(1, 9)]
    s = Foe("ash_pardoner", dyn=dict({a: "plumb" for a in AM}), planted={"pole": [56, 578]})
    def P(t, h, n=(139, 388), f=(84, 290), **k): return s.to(s.to(B(t, h, **k), "n", n), "f", f)
    REST, PALM = dict(P(0, 0), hat=0, tray=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), (100, 384)
    ash = lambda t, on="hand_n", a=PALM, z=70, way=(1, -0.3), go=120: cue("dust", t, on, a, size=z, way=list(way), go=go, col="8a868e")
    jingle = lambda t: cue("sparks", t, "pole", (110, 130), n=3, hard=0.3, way=[0, 1])
    # take it, it is yours; and the other way with the hand, for the money
    s.move("Sell a Pardon", "sell", 2.3, [K(0.18, "io", b=P(6, 12, (178, 372)), pel=[0, 6]), K(0.30, "lin", b=P(6, 13, (180, 374)), pel=[0, 6]), K(0.46, "io", b=P(15, -8, (46, 384)), pel=[9, 12], lean=2), K(0.60, "lin", b=P(15, -8, (44, 384)), pel=[9, 12], lean=2), K(0.68, "io", b=P(10, 4, (104, 424)), pel=[6, 9], lean=1), K(0.80, "lin", b=P(10, 6, (106, 424)), pel=[6, 9], lean=1), END(REST)],
        [ash(0.46), cue("light", 0.48, "hand_n", PALM, size=260, e="fire", hard=1.2, **{"for": 0.6}), cue("light", 0.54, "foe", (0, -90), size=380, e="fire", hard=1.1, **{"for": 0.5}), cue("embers", 0.54, "foe", (0, -60), n=8, hard=0.5)], impact=0.54, fx="heal", top=0.14)
    s.move("A Pinch of Saint's Ash", "pinch", 1.9, [K(0.16, "io", b=P(8, 13, (170, 366)), pel=[0, 7]), K(0.26, "lin", b=P(8, 13, (172, 368)), pel=[0, 7]), K(0.40, "io", b=P(-9, -3, (206, 300)), pel=[-7, 2], lean=-2), K(0.46, "lin", b=P(-10, -3, (210, 296)), pel=[-8, 2], lean=-2), K(0.53, "in", b=P(9, -8, (62, 314)), pel=[10, 8], lean=2), K(0.58, "out", b=P(12, -6, (56, 372)), pel=[12, 10], lean=3), K(0.74, "lin", b=P(11, -6, (58, 376)), pel=[11, 10], lean=3), END(REST, 0.95)],
        [ash(0.52, z=140, go=300), at(0.525, send("gust", "hand_n", PALM, 0.12, of="ash" if False else "void", hard=1.1, last=True)), ash(0.56, z=100, go=260), cue("flame", 0.645, "foe", (0, -70), till=0.74, every=0.03, size=90, black=True), cue("light", 0.645, "foe", (0, -100), size=440, e="void", hard=1.9, **{"for": 0.45}), cue("embers", 0.645, "foe", (0, -90), n=14), cue("shake", 0.645, size=4)], impact=0.645, fx="fire", stand=True, **NO)
    # a paper, a stamp, and he blows on the ink
    s.move("Indulgence", "indulge", 2.2, [K(0.18, "io", b=P(-5, 4, (190, 396)), pel=[-2, 2]), K(0.32, "io", b=P(-7, 10, (150, 322)), pel=[-3, 1]), K(0.42, "in", b=P(5, 13, (150, 372)), pel=[0, 8]), K(0.50, "io", b=P(-3, 12, (116, 336)), pel=[-1, 3]), K(0.64, "io", b=P(-9, -6, (72, 326)), pel=[2, 0]), K(0.79, "lin", b=P(-9, -6, (70, 324)), pel=[2, 0]), END(REST)],
        [cue("dust", 0.42, "tray", (140, 345), size=60, col="8a868e"), cue("shake", 0.42, size=1.5), cue("breath", 0.50, "head", (128, 272), till=0.58, every=0.03, size=30, way=[1, 0.4], go=60), cue("light", 0.62, "foe", (0, -90), size=360, e="fire", hard=1.2, **{"for": 0.6})], impact=0.62, fx="heal", top=0.14)
    # all of them, on the pole, and shaken so that they shine
    rattle = [K(round(0.42 + 0.04 * i, 3), "lin", b=P(-10, -12, (196, 306), (84, 268 + (6 if i % 2 else -6))), pel=[-4, -3]) for i in range(9)]
    s.move("Forged Relic", "relic", 2.3, [K(0.18, "io", b=P(8, 10, (176, 400), (84, 296)), pel=[0, 9]), K(0.36, "io", b=P(-10, -12, (196, 306), (84, 268)), pel=[-4, -3])] + rattle + [K(0.80, "io", b=P(-9, -10, (196, 308), (84, 272)), pel=[-4, -2]), END(REST)],
        [*[jingle(round(0.42 + 0.05 * i, 3)) for i in range(7)], cue("light", 0.44, "pole", (110, 140), size=560, e="fire", hard=1.7, **{"for": 1.0}), cue("light", 0.58, "floor", (0, -100), size=560, e="fire", hard=1.0, **{"for": 0.5})], impact=0.56, fx="might", top=0.14)
    s.move("Warding Rite", "ward_", 2.1, [K(0.18, "io", b=P(6, 12, (168, 384)), pel=[0, 6]), K(0.32, "io", b=P(-5, -4, (120, 280)), pel=[-2, 0]), K(0.43, "io", b=P(5, 6, (116, 430)), pel=[2, 7]), K(0.54, "io", b=P(17, 10, (70, 462)), pel=[7, 20], lean=1), K(0.79, "lin", b=P(18, 10, (68, 466)), pel=[7, 21], lean=1), END(REST)],
        [ash(0.34, z=50), ash(0.44, z=60), ash(0.56, z=120, way=(1, 0.3)), cue("light", 0.56, "floor", (90, -10), size=360, e="fire", hard=1.3, **{"for": 0.7}), cue("embers", 0.58, "foe", (0, 0), n=8, hard=0.5)], impact=0.58, fx="ward", top=0.16)
    return s.d


def moth_witch():
    """The wings are not hers, they have only agreed. Rules: the wings move first and she comes after; the dust is on everything; she whispers and does not look. Fault to expect: a fairy."""
    s = Foe("moth_witch", runs=False)
    def P(t, h, wn=0, wf=None, n=None, f=None, **k):
        q = dict(B(t, h), wing_n=wn, wing_f=(-wn if wf is None else wf), antennae=-h * 0.5, **k); q = s.to(q, "n", n) if n else q
        return s.to(q, "f", f) if f else q
    REST, PALM = dict(P(0, 0), hair=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), (240, 190)
    EYE_N, EYE_F = (430, 282), (155, 275)
    dust = lambda t, till, on="wing_n", a=(400, 200), z=70, way=(0.3, 1), go=70: cue("breath", t, on, a, till=till, every=0.03, size=z, way=list(way), go=go, col="7a6aa6")
    END_ = K(0.97, "io", b=REST, pel=[0, 0], off=[0, 0])
    s.move("The Eyes Blink", "blink", 2.2, [K(0.18, "io", b=P(6, 10, 14, None, (258, 214), (236, 292)), pel=[0, 5]), K(0.34, "io", b=P(10, 14, 27, None, (262, 226), (238, 300)), pel=[0, 7]), K(0.40, "lin", b=P(10, 14, 28, None, (262, 226), (238, 300)), pel=[0, 7]), K(0.46, "snap", b=P(-10, -14, -22, None, (330, 292), (186, 290)), pel=[-2, -2]), K(0.79, "lin", b=P(-10, -14, -20, None, (332, 296), (184, 294)), pel=[-2, -2]), END_],
        [dust(0.42, 0.56), dust(0.42, 0.56, "wing_f", (150, 200)), cue("light", 0.47, "wing_n", EYE_N, size=520, e="void", hard=2.6, **{"for": 0.25}), cue("light", 0.47, "wing_f", EYE_F, size=520, e="void", hard=2.6, **{"for": 0.25}), cue("light", 0.57, "wing_n", EYE_N, size=480, e="void", hard=2.4, **{"for": 0.3}), cue("light", 0.57, "wing_f", EYE_F, size=480, e="void", hard=2.4, **{"for": 0.3}), at(0.48, send("gust", "wing_f", EYE_F, 0.12, of="void", hard=1.0, last=True)), cue("light", 0.60, "foe", (0, -120), size=420, e="void", hard=2.0, **{"for": 0.4})], impact=0.60, fx="hex", top=0.16, **NO)
    fan = [k for i, t in enumerate((0.50, 0.59, 0.68)) for k in (K(t - 0.045, "io", b=P(9, -4, 18, None, (206, 212), (240, 300)), pel=[5, 4]), K(t, "snap", b=P(12, -5, -16, None, (204, 214), (240, 300)), pel=[6, 5]))]
    s.move("Void Dust", "dust_", 2.3, [K(0.18, "io", b=P(-4, 4, -8, None, (268, 250), (240, 290)), pel=[-2, 2]), K(0.36, "io", b=P(-9, 10, 12, None, (232, 198), (240, 290)), pel=[-4, 0])] + fan + [K(0.79, "lin", b=P(11, -4, 0, None, (206, 216), (240, 300)), pel=[6, 5]), END_],
        [cue("breath", 0.42, "hand_n", PALM, till=0.70, every=0.018, size=70, way=[1, 0.05], go=330, col="6a5a9a", **{"for": 1.0}), *[cue("gust", t, "torso", (220, 220), size=170, n=5, way=[1, 0]) for t in (0.50, 0.59, 0.68)], dust(0.46, 0.70), at(0.50, send("gust", "hand_n", PALM, 0.16, of="void", hard=1.5)), cue("light", 0.66, "foe", (0, -90), size=420, e="void", hard=1.5, **{"for": 0.5})], impact=0.66, fx="hex_all", top=0.14, **NO)
    s.move("Flit", "flit", 2.0, [K(0.14, "io", b=P(9, 12, 20, None, (262, 226), (238, 296)), pel=[0, 12]), K(0.24, "snap", b=P(-8, -8, -30, None, (270, 214), (232, 300)), pel=[0, -8], off=[-44, -50]), K(0.33, "io", b=P(-5, 2, 18, None, (262, 220), (236, 298)), pel=[0, -4], off=[-80, -66]), K(0.41, "snap", b=P(-10, 4, -28, None, (268, 214), (232, 300)), pel=[0, -6], off=[-116, -84]), K(0.56, "io", b=P(-4, 8, 12, None, (262, 220), (236, 298)), pel=[0, -2], off=[-120, -60]), K(0.66, "io", b=P(-6, 8, -18, None, (264, 218), (236, 298)), pel=[0, -2], off=[-112, -58]), K(0.84, "io", b=P(2, 4, 12), pel=[0, 2], off=[-30, -16]), END_],
        [cue("gust", 0.22, "floor", (0, -40), size=190, n=6), dust(0.24, 0.60, z=60), dust(0.24, 0.60, "wing_f", (150, 200), 60), cue("gust", 0.41, "floor", (0, -120), size=170, n=5)], impact=0.36, fx="ward", top=0.10)
    return s.d


def rime_shade():
    """It lay down in the snow and the snow kept the shape. Rules: it is flat till it wants you; the hands are longer than the arms; there is snow on its back and it falls off when it gets up. Fault to expect: a man in
    a black cloak."""
    s = Foe("rime_shade", runs=False)
    P = lambda s2, h, f1=0, f2=0, n1=0, n2=0, s1=0: dict(shade_1=round(s2 * (0.35 if s2 > 0 else 0.15) + s1, 1), shade_2=round(s2 * (0.5 if s2 > 0 else 0.6), 1),      # it leans from the foot, both halves together
                                                                     head=h, arm_f_1=f1, arm_f_2=f2, arm_n_1=n1, arm_n_2=n2)
    REST, O = P(0, 0), {"shade_1": [0, 0]}
    BACK, CLAW_F, CLAW_N = (290, 380), (100, 140), (40, 290)
    END_ = K(0.97, "io", b=REST, s=O, off=[0, 0])
    snow = lambda t, n=10, k=0.7, way=(-0.4, -0.5): bits(t, "shade_2", BACK, "e4ecf2", n, k, way)
    # both arms open, and it is as wide as the room, and then it is round you
    LIES = lambda a, c: dict(shade_1=a, shade_2=c, head=6, arm_f_1=-66, arm_f_2=-8, arm_n_1=-58, arm_n_2=-6)      # laid along the floor, its hands before it, most of it already in the stones: a low ridge that crosses, not a lift that goes down (graded so, 2027-01-01)
    s.move("Envelop", "envelop", 2.1, [K(0.18, "io", b=P(6, 10, 10, 8, -8, -6), s={"shade_1": [0, 8]}), K(0.36, "io", b=P(-14, -14, -4, 2, 27, 13), s={"shade_1": [-8, 0]}), K(0.44, "lin", b=P(-15, -15, -5, 3, 29, 14), s={"shade_1": [-9, 0]}), K(0.53, "in", b=P(20, 12, 42, 26, -14, -20), s={"shade_1": [26, 4]}, off=[90, 0]), K(0.58, "out", b=P(23, 16, 52, 34, -20, -28), s={"shade_1": [30, 6]}, off=[104, 0]), K(0.73, "lin", b=P(23, 16, 52, 34, -20, -28), s={"shade_1": [30, 6]}, off=[100, 0]), END_],
        [snow(0.34, 12), cue("gust", 0.50, "foe", (30, -130), size=280, n=8), cue("cold", 0.53, "foe", (0, -90), till=0.72, every=0.03, size=150, go=40), cue("spikes", 0.56, "foe", size=110, n=6), cue("light", 0.54, "foe", (0, -100), size=420, e="frost", hard=1.8, **{"for": 0.5}), cue("shake", 0.54, size=6)], impact=0.54, fx="crush", stand=True, over=[0.47, 0.74], **NO)
    # down the face of it with the nails, near hand and far
    s.move("Peel Off the Snow", "peel", 1.8, [K(0.16, "io", b=P(4, 8, 12, 14, 6, 10), s={"shade_1": [0, 6]}), K(0.32, "io", b=P(-9, -6, -3, -4, 20, 30), s={"shade_1": [-6, 0]}), K(0.38, "lin", b=P(-10, -6, -4, -5, 22, 32), s={"shade_1": [-6, 0]}), K(0.45, "io", b=P(11, 4, 46, 30, 26, 34), s={"shade_1": [14, 2]}, off=[60, 0]), K(0.53, "io", b=P(3, 0, 30, 20, -18, -12), s={"shade_1": [10, 0]}, off=[70, 0]), K(0.61, "io", b=P(16, 8, 44, 28, 34, 30), s={"shade_1": [18, 6]}, off=[88, 0]), K(0.74, "lin", b=P(15, 8, 44, 28, 33, 29), s={"shade_1": [17, 6]}, off=[84, 0]), END_],
        [snow(0.33, 8), snow(0.45, 8, 0.9), snow(0.60, 8, 0.9), blood(0.45, -120, 130, (0.5, 0.9)), blood(0.46, -100, 110, (0.4, 0.9)), bits(0.46, "foe", (0, -110), "e4ecf2", 8, 0.7, (0.2, -0.5)), blood(0.605, -110, 150, (0.6, 0.8)), blood(0.61, -80, 110, (0.5, 0.8)), bits(0.61, "foe", (0, -90), "e4ecf2", 10, 0.8, (0.2, -0.5)), cue("shake", 0.45, size=4), cue("shake", 0.605, size=6)], impact=0.45, hits=[0.45, 0.605], fx="melee", stand=True, **NO)
    # it lies down; and at the far end of the room it gets up
    s.move("Long Shadow", "long", 2.9, [K(0.13, "io", b=P(-6, -4, -10, -6, 6, 4)), K(0.27, "in", b=LIES(38, 46), s={"shade_1": [10, 34]}), K(0.32, "lin", b=LIES(40, 50), s={"shade_1": [14, 50]}), K(0.50, "io", b=LIES(40, 52), s={"shade_1": [14, 54]}, off=[250, 0]), K(0.60, "io", b=P(10, -6, -14, -22, -24, -20), s={"shade_1": [0, 0]}, off=[250, 0]), K(0.74, "lin", b=P(11, -6, -12, -20, -22, -18), s={"shade_1": [0, 2]}, off=[250, 0]),
        K(0.80, "io", b=LIES(38, 48), s={"shade_1": [10, 44]}, off=[250, 0]), K(0.82, "lin", b=LIES(40, 52), s={"shade_1": [14, 54]}, off=[245, 0]), K(0.92, "io", b=LIES(38, 48), s={"shade_1": [10, 44]}, off=[0, 0]), K(0.985, "io", b=REST, s=O, off=[0, 0])],
        [snow(0.34, 12, 0.6, (0, -0.4)), cue("cold", 0.36, "floor", (90, -6), till=0.54, every=0.03, size=110, way=[1, 0], go=150), at(0.44, send("along", "floor", (200, 0), 0.16, of="void", hard=1.2)), cue("spikes", 0.60, "foe", size=150, n=8), blood(0.61, -80, 160, (0, -1)), cue("light", 0.60, "foe", (0, -80), size=460, e="frost", hard=2.0, **{"for": 0.4}), cue("chips", 0.60, "foe", (0, -40), n=14), cue("shake", 0.60, size=6)], impact=0.60, fx="pierce", stand=True, **NO)
    s.d["burrows"] = ["shade_1", "shade_2", "head", "arm_f_1", "arm_f_2", "arm_n_1", "arm_n_2"]
    return s.d


def old_sexton():
    """He has buried everybody he knew, twice, some of them. Rules: the spade is for leaning on; when it is lifted it is lifted once; the lantern hangs plumb and the rat watches the lantern. Fault to expect: a soldier with a
    halberd."""
    s = Foe("old_sexton", dyn={"lantern": "plumb", "keys": "plumb", "cage": "plumb"})
    def N(t, h, a=(91, 254), way=92, f=None, **k): return (lambda q: s.to(q, "f", f) if f else q)(s.to(B(t, h, **k), "n", a, "spade", way))
    REST, BLADE = dict(B(), rat=0, hood=0, **ZERO), (72, 440)
    s.move("Spade Swing", "spade_", 1.9, [K(0.16, "io", b=N(6, 6, (100, 276), 84), pel=[0, 9]), K(0.36, "io", b=N(-12, 3, (196, 262), 166), pel=[-6, 5], lean=-2), K(0.45, "lin", b=N(-13, 3, (200, 258), 170), pel=[-7, 5], lean=-2), K(0.53, "heave", b=N(11, -4, (66, 262), 18), pel=[6, 8], lean=2), K(0.58, "out", b=N(15, 0, (60, 250), -4), pel=[8, 9], lean=2), K(0.73, "lin", b=N(14, 0, (62, 256), 2), pel=[7, 9], lean=2), END(REST)],
        [cue("gust", 0.51, "foe", (40, -80), size=200, n=6), *thud(0.535, 200, 7, 8), cue("shards", 0.535, "foe", (0, -90), n=8, col="4a3b2c"), blood(0.54, -90, 110, (0.6, -0.5)), bits(0.44, "spade", BLADE, "4a3b2c", 6, 0.5, (0, 1))], stand=True, impact=0.53, fx="crush", big=True, edge={"bone": "spade", "at": [72, 450]})
    # three on the stone, the way you would for a dog; and the cage
    knock = [k for t in (0.26, 0.36, 0.46) for k in (K(t - 0.05, "io", b=N(2, 6, (92, 232), 91), pel=[0, 1], s={"spade": [0, 0]}), K(t, "in", b=N(5, 9, (91, 256), 92), pel=[1, 5]))]
    s.move("Call the Rats", "rats", 2.4, [K(0.14, "io", b=N(-3, -4), pel=[0, 0])] + knock + [K(0.60, "io", b=N(-8, -4, (92, 250), 92, (322, 262), rat=-7), pel=[-3, 0]), K(0.79, "lin", b=N(-8, -4, (92, 250), 92, (324, 258), rat=-8), pel=[-3, 0]), END(REST)],
        [q for t in (0.26, 0.36, 0.46) for q in (cue("dust", t, "floor", (110, 0), size=90), cue("sparks", t, "floor", (110, -4), n=4, hard=0.5), cue("shake", t, size=2.5))] + [cue("light", 0.58, "lantern", (270, 360), size=460, e="fire", hard=1.8, **{"for": 0.8}), cue("dust", 0.62, "floor", (-60, 0), size=200)], impact=0.62, fx="summon", top=0.12)
    return s.d


def courier():
    """(three of four he had.) Whoever it was for, he opens it."""
    s = Foe("courier")
    Q = lambda t, h, n, f=None, **k: (lambda q: s.to(q, "f", f) if f else q)(s.to(dict(torso=t, head_r=h, **k), "n", n))
    REST = dict(torso=0, head_r=0, neck=0, head=0, tail=0, cloak=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0)
    SEAL = (452, 170)
    s.move("The Broken Seal", "seal_", 2.2, [K(0.18, "io", b=Q(6, 12, (470, 300), neck=4, head=6), s={"rider": [0, 4]}), K(0.34, "io", b=Q(-6, -6, (520, 130), neck=-4, head=-4), s={"rider": [0, -4]}), K(0.41, "lin", b=Q(-7, -6, (524, 124), neck=-4, head=-4), s={"rider": [0, -4]}), K(0.47, "in", b=Q(13, 14, (500, 372), neck=5, head=10), s={"rider": [0, 6]}), K(0.58, "io", b=Q(9, -6, (432, 290), neck=-11, head=-14, tail=16), s={"rider": [0, -6]}), K(0.79, "lin", b=Q(9, -6, (430, 288), neck=-12, head=-15, tail=10), s={"rider": [0, -6]}), K(0.97, "io", b=REST, s={"rider": [0, 0]})],
        [cue("shards", 0.47, "tube", SEAL, n=12, col="9a2a2a", hard=0.9), cue("shake", 0.47, size=3), cue("fume", 0.49, "tube", SEAL, till=0.74, every=0.02, size=90, way=[0.2, -1], go=170), bits(0.58, "tube", SEAL, "1d1a16", 14, 0.9, (0, -1)), bits(0.62, "tube", SEAL, "1d1a16", 10, 0.9, (-0.5, -1)), cue("breath", 0.60, "head", (270, 300), size=110, way=[1, 0], go=130), cue("light", 0.58, "tube", SEAL, size=480, e="lightning", hard=1.6, **{"for": 0.6})], impact=0.60, fx="summon", top=0.14)
    return s.d


def candle_wraith():
    """Somebody put candles on him so that they could read. Rules: no body: the skull is thrown by its own flames; the jaw is late; the wax drips where he has been. Fault to expect: a lamp that bobs."""
    s = Foe("candle_wraith", runs=False)
    P = lambda sk, j=0, c=0, fb=0, ff=0: dict(skull=sk, jaw=j, crown=c, flame_back=fb, flame_front=ff)
    REST, O = P(0), {"flame_back": [0, 0], "jaw": [0, 0]}
    MAW, TOP = (150, 300), (205, 130)
    END_ = K(0.97, "io", b=REST, off=[0, 0], s=O)
    fire = lambda t, till, z=70: cue("flame", t, "flame_back", TOP, till=till, every=0.03, size=z, black=True)
    wax = lambda t, n=3: cue("drip", t, "jaw", (170, 400), n=n, size=30, wet="ink")
    s.move("Flare", "flare", 2.0, [K(0.16, "io", b=P(8, -4, 0, -8, -6), off=[0, 12]), K(0.38, "io", b=P(-18, -14, 0, 12, 10), off=[-40, -30], s={"flame_back": [-4, -18]}), K(0.46, "lin", b=P(-20, -16, 0, 14, 12), off=[-44, -32], s={"flame_back": [-4, -22]}), K(0.52, "snap", b=P(20, 26, 0, -24, -18), off=[40, 6], s={"flame_back": [10, 0]}), K(0.72, "lin", b=P(17, 22, 0, -18, -14), off=[34, 6], s=O), END_],
        [cue("drawn", 0.26, "skull", (150, 230), size=140, n=12, hard=0.8), fire(0.30, 0.52, 90), at(0.515, send("fire", "skull", MAW, 0.10, hard=1.4, last=True)), *[cue("flame", round(0.52 + 0.015 * i, 3), "skull", MAW, size=60 + 8 * i, black=True) for i in range(5)], cue("flame", 0.615, "foe", (0, -40), till=0.74, every=0.03, size=120, black=True), cue("light", 0.615, "foe", (0, -100), size=560, e="void", hard=2.4, **{"for": 0.45}), cue("shake", 0.615, size=6)], impact=0.615, fx="fire", stand=True, **NO)
    # the candles go down, and the eyes come up
    s.move("Hollow Glow", "glow", 2.3, [K(0.20, "io", b=P(14, -3, 0, -10, -8), off=[8, 26]), K(0.42, "io", b=P(-10, 20, 0, 6, 4), off=[10, -46], s={"jaw": [0, 8], "flame_back": [0, 10]}), K(0.60, "io", b=P(-7, 26, 0, -4, -3), off=[12, -52], s={"jaw": [0, 10], "flame_back": [0, 12]}), K(0.79, "io", b=P(-11, 22, 0, 4, 4), off=[10, -48], s={"jaw": [0, 8], "flame_back": [0, 10]}), END_],
        [cue("light", 0.40, "skull", (140, 222), size=620, e="void", hard=2.6, **{"for": 1.1}), cue("light", 0.42, "skull", (176, 226), size=520, e="void", hard=2.2, **{"for": 1.0}), at(0.44, send("gust", "skull", (140, 230), 0.20, of="void", hard=1.5)), wax(0.44), wax(0.56), cue("light", 0.64, "foe", (0, -100), size=420, e="void", hard=1.5, **{"for": 0.5})], impact=0.64, fx="hex_all", top=0.16, **NO)
    # out, nearly; and he falls on somebody in the dark
    s.move("Gutter", "gutter", 1.8, [K(0.14, "snap", b=P(-6, -4, 0, 10, 8), off=[-8, -10]), K(0.20, "snap", b=P(8, 2, 0, -12, -8), off=[-4, 6]), K(0.27, "snap", b=P(-10, -6, 0, 10, 8), off=[-16, -40]), K(0.40, "io", b=P(-26, 28, 0, 20, 14), off=[40, -96], s={"flame_back": [-6, 10]}), K(0.50, "in", b=P(36, 30, 0, 26, 18), off=[230, 40], s={"flame_back": [-8, 4]}), K(0.535, "snap", b=P(30, -12, 0, 10, 6), off=[236, 44]), K(0.68, "io", b=P(-8, 2, 0, -10, -6), off=[100, -30], s=O), END_],
        [wax(0.16), wax(0.28), fire(0.28, 0.40, 50), cue("gust", 0.48, "foe", (20, -140), size=220, n=7), cue("chips", 0.535, "foe", (0, -100), n=9, hard=0.6), blood(0.535, -110, 150, (0.5, 0.6)), cue("sparks", 0.535, "foe", (0, -110), n=8), fire(0.54, 0.66, 90), cue("shake", 0.535, size=6)], impact=0.535, fx="melee", stand=True, over=[0.44, 0.66], **NO)
    return s.d


NEW = {f.__name__: f for f in (votive_pilgrim, choirboy, fen_hag, pit_boy, miasma_matriarch, recanter, ash_pardoner, moth_witch, rime_shade, old_sexton, courier, candle_wraith)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
