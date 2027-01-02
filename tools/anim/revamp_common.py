#!/usr/bin/env python3
"""The common foes' own blows, by temper (2026-12-31): every move a foe names in data/enemies.json is a clip no one else has, laid over the set of its grip (foe_motions.py) or over the set it had.
Written like the rulers' (revamp_rulers.py: places in the picture as drawn, 0 toward the heroes, 90 down), but these walk up to whoever they strike, so the body does more and the room less.
Run after foe_motions.py; writes data/motions/foe_<key>.json.  python3 tools/anim/revamp_common.py [key ...]"""
import json, math, os, sys
from revamp import K, M
from strand import line
from revamp_rulers import Ruler, cue, send, CH, MASS, OUT

FOES = json.load(open(os.path.join(OUT, "foes.json")))["rigs"]


class Foe(Ruler):
    def __init__(s, key, turned=(), **extra):
        s.key, s.d, s.turned = key, dict(extra), turned
        way = CH["tempers"].get(CH["rigs"].get(key, {}).get("temper"), {})
        s.r = min(1.16, max(0.80, MASS.get(key, 1.0) ** -0.10 * way.get("pace", 1.0)))
        s.d["intents"] = {}

    def move(s, name, clip_name, dur, keys, cues=(), **kw):
        k0 = min(keys, key=lambda k: k["t"])
        for b, v in k0.get("b", {}).items():
            if b.startswith("hand") and abs(v) > 115: print(f"   {s.key} {clip_name}: {b} turns {v:.0f} at once; is its prop held the other way up (turned)?")
        return super().move(name, clip_name, dur, keys, cues, **dict({"plant": True}, **kw))


def B(t=0, h=0, **k): return dict(dict(torso=t, head=h), **k)


# ================================================================== lumbering: they are late, and then they are there
def the_swollen():
    """A laundress. The sores are full and she is careful of them; the beetle she is not careful with. Rules: the hand on her hip stays there unless it is needed. Fault to expect: a brawler."""
    s = Foe("the_swollen", dyn={"cloth": {"g": 0.4, "max": 12.0}})
    F = lambda t, h, at, way, **k: s.to(B(t, h, **k), "f", at, "beetle", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, sheet=0, bubo=0)
    # as she did the washing: up past her ear, and flat
    s.move("Laundry Beetle", "beetle", 1.5, [K(0.16, "io", b=F(4, 3, (100, 330), 60), pel=[-3, 8]), K(0.36, "io", b=F(-10, -5, (80, 168), -100), pel=[-10, 6], lean=-3), K(0.45, "lin", b=F(-11, -6, (82, 162), -104), pel=[-11, 6], lean=-3), K(0.54, "in", b=F(13, 6, (62, 262), 8), pel=[14, 14], lean=5), K(0.60, "out", b=F(16, 8, (64, 286), 34), pel=[14, 17], lean=5), K(0.72, "lin", b=F(15, 7, (66, 284), 32), pel=[13, 16], lean=4), K(0.94, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("splash", 0.545, "foe", (0, -90), size=150, way=[1, -0.4]), cue("chips", 0.54, "beetle", n=10, hard=0.9), cue("shake", 0.54, size=4)], impact=0.54, fx="crush")
    # it is a wet sheet and it has been out all winter
    s.move("Frozen Sheet", "sheet", 1.5, [K(0.16, "io", b=dict(s.to(B(5, 8), "n", (176, 290)), sheet=0)), K(0.34, "io", b=dict(s.to(B(-9, 4), "n", (272, 300)), sheet=34), pel=[-8, 5]), K(0.43, "lin", b=dict(s.to(B(-10, 4), "n", (276, 300)), sheet=38), pel=[-9, 5]), K(0.52, "in", b=dict(s.to(B(12, 0), "n", (98, 262)), sheet=-84), pel=[12, 10], lean=4), K(0.58, "out", b=dict(s.to(B(14, 2), "n", (88, 282)), sheet=-58), pel=[12, 11], lean=4), K(0.72, "lin", b=dict(s.to(B(12, 2), "n", (92, 286)), sheet=-30), pel=[10, 10], lean=3), K(0.94, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("chips", 0.50, "sheet", (120, 260), n=20, hard=1.2, way=[1, 0]), cue("cold", 0.51, "sheet", (110, 250), size=150, way=[1, 0], go=170), cue("cold", 0.53, "foe", (0, -90), size=190), cue("shards", 0.53, "foe", (0, -90), n=8, col="cfdde4", hard=1.1), cue("shake", 0.52, size=3)], impact=0.525, fx="melee", edge={"bone": "none"})
    # she turns that shoulder to you. She really would rather not
    s.move("The Bubo Creaks", "bubo", 1.8, [K(0.18, "io", b=B(6, 9), pel=[0, 6])] + [K(round(0.26 + 0.03 * i, 3), "lin", b=B(7 + (1.5 if i % 2 else -1), 10, bubo=(3 if i % 2 else -3))) for i in range(6)] + [K(0.46, "lin", b=dict(s.to(B(-6, 12), "n", (236, 262)), bubo=0), pel=[-4, 9]), K(0.53, "snap", b=dict(s.to(B(11, -5), "n", (244, 250)), bubo=8), pel=[8, 8], lean=3), K(0.72, "lin", b=dict(s.to(B(9, -3), "n", (244, 252)), bubo=5), pel=[7, 8], lean=2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.24, "bubo", (236, 226), till=0.5, every=0.05, n=1, size=30, wet="venom"), cue("splash", 0.525, "bubo", (236, 222), size=150, way=[1, -0.3], wet="venom"), send("venom", "bubo", (236, 222), 0.22, hard=0.9, high=40.0), cue("fume", 0.54, "bubo", (236, 222), size=100)], impact=0.64, fx="hex_all", top=0.26)
    return s.d


def barrow_mason():
    """He laid the last stone from the inside. Tap, look, tap: he works, and you are in the wall. Rules: a stone is heavy and a mallet is not. Fault to expect: a warrior with a hammer."""
    s = Foe("barrow_mason", dyn={"apron": {"g": 0.3, "max": 7.0}})
    F = lambda t, h, at, way, **k: s.to(B(t, h, **k), "f", at, "mallet", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, hod=0, cap=0)
    stone = lambda t, on, at, n=8, k=1.0: cue("shards", t, on, at, n=n, col="8d867a", hard=k)
    s.move("Mallet", "mallet", 1.6, [K(0.14, "io", b=F(4, 5, (112, 430), -60), pel=[-2, 9]), K(0.24, "io", b=F(-3, 1, (54, 340), -84), pel=[-5, 7], lean=-1), K(0.34, "io", b=F(-10, -3, (34, 262), -112), pel=[-9, 5], lean=-3), K(0.44, "lin", b=F(-11, -4, (36, 256), -116), pel=[-10, 5], lean=-3), K(0.54, "in", b=F(12, 5, (78, 374), -4, hod=-3), pel=[14, 15], lean=5), K(0.60, "out", b=F(14, 7, (80, 402), 18, hod=-5), pel=[14, 18], lean=5), K(0.74, "lin", b=F(13, 6, (82, 400), 16, hod=-2), pel=[13, 17], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [stone(0.545, "hod", (360, 130), 4, 0.5), cue("dust", 0.545, "foe", size=200), cue("shake", 0.54, size=6)], impact=0.54, fx="crush", big=True)
    # one off the hod; one from the hod again; and round you, and tap
    s.move("Wall Them In", "wall", 2.2, [K(0.16, "io", b=s.to(B(-3, -4, hod=3), "n", (330, 190))), K(0.26, "io", b=s.to(B(12, 8), "n", (150, 440)), pel=[8, 14], lean=3), K(0.36, "io", b=s.to(B(-3, -4, hod=4), "n", (330, 190)), pel=[0, 6], lean=0), K(0.47, "in", b=s.to(B(15, 9), "n", (132, 430)), pel=[12, 18], lean=4), K(0.53, "lin", b=M(F(-2, 6, (92, 410), -40), dict(upperarm_n=0, forearm_n=0, hand_n=0)), pel=[8, 12], lean=2), K(0.58, "in", b=F(10, 8, (92, 392), -10), pel=[12, 15], lean=4), K(0.65, "io", b=F(4, 6, (100, 404), -36), pel=[10, 13], lean=3), K(0.70, "in", b=F(11, 9, (92, 396), -8), pel=[12, 15], lean=4), K(0.94, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("stamp", 0.26, "foe", (-70, 0), size=170, n=6, col="8d867a"), cue("stamp", 0.47, "foe", (70, 0), size=190, n=7, col="8d867a"), stone(0.47, "foe", (0, -30), 8), stone(0.58, "foe", (0, -110), 6), stone(0.70, "foe", (0, -110), 9, 1.2), cue("dust", 0.58, "foe", size=230, col="8d867a"), cue("shake", 0.58, size=5), cue("shake", 0.70, size=3)], back=(0.04, 0.46, "n"), impact=0.58, fx="crush", edge={"bone": "none"}, top=0.16)
    # and that goes there
    s.move("Lay a Stone", "lay", 2.0, [K(0.18, "io", b=s.to(B(-3, -5, hod=4), "n", (330, 190))), K(0.36, "in", b=s.to(B(14, 2), "n", (140, 490)), pel=[4, 48]), K(0.44, "io", b=M(F(9, 2, (90, 520), -28), dict(upperarm_n=0, forearm_n=0, hand_n=0)), pel=[4, 46]), K(0.50, "in", b=F(12, 3, (82, 540), 4), pel=[4, 48]), K(0.57, "io", b=F(9, 2, (90, 522), -26), pel=[4, 46]), K(0.62, "in", b=F(12, 3, (82, 542), 6), pel=[4, 48]), K(0.76, "lin", b=F(8, -6, (98, 520), -20), pel=[3, 40]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.36, "foe", (60, 0), size=230, n=9, col="8d867a"), stone(0.50, "floor", (170, -30), 6), stone(0.62, "floor", (170, -30), 8), cue("dust", 0.50, "foe", (60, 0), size=170, col="8d867a")], back=(0.04, 0.34, "n"), impact=0.42, fx="ward")
    return s.d


def pest_house_watchman():
    """He nailed the sick in, and then he was nailed in: he wears the box. It knocks against the back of his legs. What he does, he does with the bar of a door, two-handed, like a door. Rules: the box arrives after
    him and pushes. Fault to expect: a swordsman."""
    s = Foe("pest_house_watchman", dyn={"apron": {"g": 0.3, "max": 6.0}}, grips=[{"prop": "bar", "side": "n", "slide": True}])
    F = lambda t, h, at, way, **k: s.to(B(t, h, **k), "f", at, "bar", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, box=0, hat=0)
    wood = lambda t, on="box", at=(520, 460), n=8, k=0.8: cue("shards", t, on, at, n=n, col="54483c", hard=k)
    # both hands, from beside his hip, flat: as it goes into its brackets
    s.move("Door-Bar", "bar", 1.7, [K(0.14, "io", b=F(3, 4, (214, 566), -68), pel=[-2, 9]), K(0.34, "io", b=F(-11, 6, (306, 500), -132, box=-3), pel=[-14, 10], lean=-3), K(0.44, "lin", b=F(-12, 6, (312, 494), -138, box=-3), pel=[-15, 10], lean=-3), K(0.53, "in", b=F(10, -4, (138, 566), -6, box=3), pel=[18, 16], lean=4), K(0.59, "out", b=F(14, -5, (132, 596), 14, box=6), pel=[20, 18], lean=5), K(0.72, "lin", b=F(13, -4, (134, 596), 13, box=2), pel=[18, 17], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [wood(0.57, n=9), cue("chips", 0.57, "box", (520, 110), n=14, hard=0.7, way=[0, 1]), cue("shake", 0.53, size=8), cue("dust", 0.54, "foe", size=240)], impact=0.535, fx="crush", big=True)
    # the bar across them; his weight behind it; and with the heel of the hand, one, two, three
    HOLD = F(12, 3, (112, 548), -46)
    s.move("Nail Them In", "nail", 2.2, [K(0.16, "io", b=F(-5, 4, (170, 470), -76), pel=[-8, 8]), K(0.30, "in", b=HOLD, pel=[18, 16], lean=5)] + [k for t in (0.42, 0.53, 0.64) for k in (K(t - 0.06, "io", b=F(-3, 2, (150, 500), -80), pel=[-3, 12], lean=0), K(t, "in", b=F(14, 4, (96, 546), -12, box=4), pel=[23, 17], lean=6))] + [K(0.76, "lin", b=F(13, 5, (112, 548), -46), pel=[18, 16], lean=5), K(0.86, "io", b=F(4, 3, (190, 520), -70), pel=[8, 9], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("shake", 0.30, size=4), wood(0.30, "foe", (0, -90), 6)] + [q for i, t in enumerate((0.42, 0.53, 0.64)) for q in (cue("sparks", t, "foe", (0, -70 - 25 * i), n=7, way=[-1, -0.6]), cue("shake", t, size=3 + i), wood(t, "foe", (0, -80), 5))] + [cue("fume", 0.60, "foe", (0, -60), size=120)], impact=0.42, fx="crush", edge={"bone": "none"})
    # for those who ran. He does not run
    s.move("Padlock and Chain", "chain", 2.0, [K(0.18, "io", b=s.to(F(-3, 5, (214, 560), -64), "n", (420, 640))), K(0.36, "io", b=s.to(F(-11, 4, (206, 570), -72, box=-3), "n", (520, 420)), pel=[-10, 8], lean=-2), K(0.43, "lin", b=s.to(F(-12, 4, (206, 570), -72, box=-3), "n", (526, 410)), pel=[-11, 8], lean=-2), K(0.50, "snap", b=s.to(F(12, -4, (194, 566), -70, box=4), "n", (196, 580)), pel=[12, 14], lean=3), K(0.62, "lin", b=s.to(F(11, -4, (194, 566), -70, box=1), "n", (200, 582)), pel=[12, 14], lean=3), K(0.71, "snap", b=s.to(F(-12, 3, (206, 570), -72, box=-5), "n", (450, 520)), pel=[-14, 12], lean=-3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.49, "hand_n", what="tether", of="chain", last=True, high=90.0, hold=0.45, home=0.30, hard=1.1, **{"for": 0.20}), cue("sparks", 0.60, "foe", (0, -80), n=12), cue("dust", 0.71, "foe", size=220), cue("shake", 0.71, size=5), wood(0.71, n=6)], impact=0.60, fx="crush", edge={"bone": "none"}, stand=True, let_go=[0.05, 0.92])
    # somebody is still in there. He stands and lets you listen
    s.move("The Plea on the Box", "plea", 2.4, [K(0.16, "io", b=dict(REST, torso=20, head=14), pel=[0, 6]), K(0.24, "lin", b=dict(REST, torso=20, head=14), pel=[0, 6])] + [k for t in (0.28, 0.36, 0.48, 0.55, 0.62) for k in (K(t, "snap", b=dict(box=8, torso=24)), K(round(t + 0.035, 3), "io", b=dict(box=-2, torso=15)))] + [K(0.76, "lin", b=dict(REST, torso=-24, head=-14, box=10), pel=[-20, 3]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for t in (0.28, 0.36, 0.48, 0.55, 0.62) for q in (wood(t, n=4, k=0.5), cue("chips", t, "box", (560, 130), n=5, hard=0.4, way=[0, 1]), cue("shake", t, size=2.2))] + [cue("breath", 0.50, "box", (480, 420), till=0.66, every=0.04, size=110, way=[1, 0], go=120), send("gust", "box", (440, 440), 0.36, of="cold", hard=1.1)], impact=0.62, fx="hex_all", top=0.24)
    return s.d


def boiled_brute():
    """He stood in the hot pool until he was done. There are no edges left on him; he sways like something on a hook. Rules: the belly comes last and stops last; the club is a statue's leg and he handles it like a
    stick. Fault to expect: a boxer."""
    s = Foe("boiled_brute", dyn={"belly": {"g": 0.0, "max": 5.0}, "skirt": {"g": 0.3, "max": 8.0}})
    N = lambda t, h, at, way, **k: s.to(B(t, h, **k), "n", at, "club", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, belly=0)
    s.move("Marble Club", "club", 1.7, [K(0.12, "io", b=N(6, 4, (344, 430), 130), pel=[4, 10]), K(0.34, "io", b=N(-12, -4, (456, 300), -98, belly=-3), pel=[-14, 6], lean=-4), K(0.44, "lin", b=N(-13, -5, (460, 294), -104, belly=-3), pel=[-15, 6], lean=-4), K(0.54, "heave", b=N(17, 8, (176, 340), 18, belly=5), pel=[20, 18], lean=6), K(0.59, "out", b=N(20, 11, (186, 372), 42, belly=7), pel=[22, 23], lean=6), K(0.66, "lin", b=N(19, 10, (186, 370), 40, belly=-4), pel=[21, 22], lean=5), K(0.74, "lin", b=N(18, 9, (186, 370), 40, belly=2), pel=[20, 21], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("steam", 0.30, "torso", (330, 160), size=110), cue("stamp", 0.545, "foe", (0, 0), size=330, n=12), cue("shards", 0.545, "foe", (0, -80), n=9, col="d9d4cb", hard=1.1), cue("shake", 0.545, size=10)], impact=0.54, fx="crush", big=True, back=(0.20, 0.52, "n"))
    # by the back of the neck. There is always a pool
    s.move("Dunk", "dunk", 2.0, [K(0.16, "io", b=s.to(B(-5, 4), "f", (120, 300))), K(0.32, "in", b=s.to(B(8, 0, belly=3), "f", (6, 268)), pel=[14, 8], lean=4), K(0.38, "io", b=s.to(B(2, 3), "f", (22, 190)), pel=[10, 4], lean=1), K(0.42, "lin", b=s.to(B(0, 3), "f", (26, 180)), pel=[9, 3], lean=0), K(0.50, "in", b=s.to(B(27, 14, belly=6), "f", (18, 470)), pel=[16, 46], lean=6), K(0.60, "lin", b=s.to(B(28, 15), "f", (16, 480)), pel=[16, 50], lean=6), K(0.64, "io", b=s.to(B(24, 12), "f", (20, 440)), pel=[16, 42], lean=5), K(0.69, "in", b=s.to(B(28, 15), "f", (16, 482)), pel=[16, 50], lean=6), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("crown", 0.505, "foe", (0, 6), size=230), cue("splash", 0.505, "foe", (0, -10), size=260, way=[0.4, -1]), cue("steam", 0.52, "foe", (0, -30), till=0.76, every=0.04, size=150, way=[0, -1], go=80), cue("crown", 0.69, "foe", (0, 6), size=170), cue("splash", 0.69, "foe", (0, -10), size=170, way=[-0.4, -1]), cue("shake", 0.50, size=5)], impact=0.50, fx="crush", edge={"bone": "none"})
    return s.d


def cauldron_bearer():
    """He carries it and has forgotten setting it down. The yoke is across his shoulders for good. Everything he does he does with a full pot at each end. Rules: the pots hang plumb and go on after he has stopped;
    he never lets go. Fault to expect: a man with free hands."""
    s = Foe("cauldron_bearer", grips=[{"prop": "yoke", "side": "n"}, {"prop": "yoke", "side": "f"}], dyn={"pot_n": "plumb", "pot_f": "plumb"})
    REST = dict(B(), yoke=0)
    POT_F, POT_N = (85, 520), (571, 530)
    slop = lambda t, on, at, w=(0.4, 1), z=110: cue("splash", t, on, at, size=z, way=w)
    # down on that side till it pours
    s.move("Empty a Cauldron", "empty", 2.0, [K(0.18, "io", b=B(-7, -4, yoke=-5), pel=[-8, 6], lean=-2), K(0.34, "lin", b=B(-9, -6, yoke=-8), pel=[-10, 7], lean=-3), K(0.46, "in", b=B(9, 12, yoke=22), pel=[4, 34], lean=0), K(0.52, "out", b=B(11, 14, yoke=29), pel=[4, 40], lean=0), K(0.74, "lin", b=B(10, 13, yoke=27), pel=[4, 38], lean=0), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [slop(0.24, "pot_f", POT_F), cue("splash", 0.47, "pot_f", POT_F, size=300, way=[1, 0.4]), cue("splash", 0.51, "pot_f", POT_F, size=260, way=[1, 0.5]), cue("steam", 0.47, "pot_f", POT_F, till=0.72, every=0.02, size=180, way=[0.8, -0.5], go=150), send("along", "floor", (300, 0), 0.20, of="water", hard=1.4), cue("steam", 0.60, "foe", (0, -40), till=0.76, every=0.04, size=170, way=[0, -1], go=90), cue("crown", 0.60, "foe", (0, 6), size=150)], impact=0.60, fx="quake")
    s.move("Yoke Swing", "swing", 1.8, [K(0.14, "io", b=B(5, 4, yoke=4), pel=[2, 8]), K(0.34, "io", b=B(13, 6, yoke=15), pel=[-16, 18], lean=-2), K(0.43, "lin", b=B(14, 6, yoke=17), pel=[-17, 19], lean=-2), K(0.53, "in", b=B(-5, -6, yoke=-15), pel=[20, 6], lean=5), K(0.59, "out", b=B(-9, -8, yoke=-24), pel=[22, 2], lean=5), K(0.72, "lin", b=B(-7, -7, yoke=-19), pel=[20, 4], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [slop(0.36, "pot_n", POT_N, (-0.5, 1)), slop(0.50, "pot_f", POT_F, (1, 0.2), 170), cue("splash", 0.535, "foe", (0, -80), size=230, way=[1, -0.4]), cue("steam", 0.54, "foe", (0, -70), size=190), cue("sparks", 0.535, "foe", (0, -90), n=10), cue("shake", 0.535, size=8)], impact=0.53, fx="crush", big=True, strike={"bone": "yoke", "at": [90, 280]}, edge={"bone": "none"})
    # he turns his back on you to see how the fire is
    s.move("Back to the Furnace", "furnace", 2.0, [K(0.22, "io", b=B(-6, -10, yoke=2), pel=[-16, 12], lean=-3), K(0.36, "io", b=B(9, 12, yoke=-3), pel=[-14, 34], lean=2), K(0.44, "out", b=B(7, 10, yoke=-2), pel=[-14, 30], lean=1), K(0.76, "lin", b=B(7, 9, yoke=-2), pel=[-14, 31], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("steam", 0.34, "pot_f", (85, 470), till=0.74, every=0.03, size=170, way=[0.1, -1], go=120), cue("steam", 0.35, "pot_n", (571, 480), till=0.74, every=0.03, size=170, way=[0, -1], go=120), cue("stamp", 0.36, "floor", (0, 0), size=230, n=6), cue("light", 0.40, "floor", (0, -40), size=520, e="fire", hard=1.6, **{"for": 0.9})], impact=0.40, fx="ward")
    s.move("Shoulder Barge", "barge", 1.6, [K(0.18, "io", b=B(9, 12, yoke=-6), pel=[-10, 14], lean=2), K(0.32, "lin", b=B(11, 14, yoke=-8), pel=[-14, 18], lean=3), K(0.48, "in", b=B(24, 15, yoke=-12), pel=[28, 22], lean=9), K(0.53, "snap", b=B(20, 8, yoke=-18), pel=[30, 16], lean=8), K(0.68, "lin", b=B(17, 6, yoke=-10), pel=[26, 15], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [slop(0.50, "pot_f", POT_F, (1, 0), 190), slop(0.50, "pot_n", POT_N, (1, 0), 170), cue("dust", 0.49, "foe", size=260), cue("shake", 0.485, size=8)], impact=0.485, fx="crush", strike={"bone": "torso", "at": [200, 330]}, edge={"bone": "none"})
    return s.d


def pump_mule():
    """It went round for eleven years. It has a very good idea of how long the beam behind it is. Rules: ears first; hindquarters are the heavy end; the beam comes after on its rope. Fault to expect: a horse."""
    s = Foe("pump_mule", dyn={"tail": {"g": 0.3, "max": 14.0}})
    P = lambda s1=0, s2=0, n=0, h=0, j=0, e=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, jaw=j, ears=e), **k)
    L = [f"leg_{a}_{i}" for a in ("hf", "ff", "hn", "fn") for i in (1, 2, 3)]
    REST = dict(P(), beam=0, collar=0, **{l: 0 for l in L})
    UP = dict(leg_fn_1=-52, leg_fn_2=70, leg_fn_3=20, leg_ff_1=-30, leg_ff_2=56, leg_ff_3=16)
    OUT_ = dict(leg_fn_1=-84, leg_fn_2=20, leg_fn_3=-6, leg_ff_1=-74, leg_ff_2=14, leg_ff_3=-4)
    OUT2 = dict(OUT_)
    # it does not turn round for you. It goes up, and it has two of them at that end as well
    s.move("Double Kick", "kick", 1.8, [K(0.14, "io", b=P(2, 3, 8, 6, 0, -26)), K(0.32, "io", b=dict(P(-13, -6, -8, -4, 6, -34), beam=14, **UP), pel=[-10, 0]), K(0.40, "lin", b=dict(P(-14, -6, -9, -4, 6, -36), beam=15, **UP), pel=[-12, 0]), K(0.46, "snap", b=dict(P(-11, -6, -4, -10, 14, -36), beam=13, **OUT_), pel=[14, 0]), K(0.52, "lin", b=dict(P(-12, -6, -5, -8, 12, -36), beam=14, **UP), pel=[8, 0]), K(0.59, "snap", b=dict(P(-10, -5, -4, -10, 14, -36), beam=12, **OUT2), pel=[18, 0]), K(0.72, "in", b=dict(P(3, 4, 10, 4, 4, -20), **{l: 0 for l in UP}), pel=[8, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.30, "floor", (-60, 0), size=170), cue("stamp", 0.465, "foe", (0, 0), size=190, n=6), cue("stamp", 0.595, "foe", (0, 0), size=240, n=9), cue("spurt", 0.595, "foe", (0, -90), size=130, way=[1, -0.4]), cue("shake", 0.465, size=6), cue("shake", 0.595, size=8), cue("stamp", 0.72, "floor", (120, 0), size=230, n=7)], impact=0.595, hits=[0.465, 0.595], fx="crush", strike={"bone": "leg_fn_3", "at": [420, 600]}, edge={"bone": "none"}, top=0.32)
    # it knows to a foot how far that goes round
    s.move("Sweep-Beam", "beam", 1.9, [K(0.16, "io", b=dict(P(-2, -2, -8, -6, 0, -20), beam=3)), K(0.32, "io", b=dict(P(4, 4, 10, 8, 0, -26), beam=-16), pel=[-8, 6]), K(0.40, "lin", b=dict(P(4, 4, 11, 8, 0, -28), beam=-18), pel=[-9, 6]), K(0.49, "in", b=dict(P(-6, -4, -10, -6, 6, -10), beam=-30), pel=[20, 0]), K(0.58, "in", b=dict(P(2, 3, 6, 4, 6, -8), beam=0), pel=[26, 6]), K(0.63, "snap", b=dict(P(1, 2, 4, 3, 4, -8), beam=-5), pel=[26, 4]), K(0.68, "in", b=dict(P(1, 2, 4, 3, 4, -8), beam=0), pel=[25, 4]), K(0.96, "io", b=dict(REST), pel=[0, 0])],
        [cue("dust", 0.44, "floor", (-200, 0), size=240), cue("dust", 0.50, "floor", (40, 0), size=300), cue("shards", 0.52, "beam", (1040, 560), n=10, col="6a4e36"), send("along", "floor", (240, 0), 0.10, of="dust", hard=1.6), send("hurl", "floor", (200, -20), 0.10, col="8d867a", n=6, high=16.0), cue("shake", 0.55, size=7), cue("stamp", 0.59, "foe", (0, 0), size=230, n=8)], impact=0.585, fx="crush", stand=True, edge={"bone": "none"})
    return s.d


def lantern_cow():
    """Ships took her for a harbour. She is hobbled at the front and carries the light on her horns as she was taught, slowly. Rules: the lamp hangs plumb whatever she does; the forefeet go together. Fault to
    expect: a bull."""
    s = Foe("lantern_cow", dyn={"halter": {"g": 1.0, "z": 0.6, "max": 180.0, "i": 0.35, "f": 9.0, "free": True}, "lantern": "plumb", "bell": "plumb"})
    P = lambda s1=0, s2=0, n=0, h=0, e=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, ear=e), **k)
    FORE = lambda a, b, c: dict(leg_fn_1=a, leg_fn_2=b, leg_fn_3=c, leg_ff_1=a, leg_ff_2=b, leg_ff_3=c)
    REST = dict(P(), tail=0, **FORE(0, 0, 0))
    LAMP = (186, 240)
    s.move("Riding Light", "light", 2.1, [K(0.20, "io", b=P(0, 1, 6, 8)), K(0.40, "io", b=P(-1, -3, -16, -12, 14)), K(0.54, "io", b=P(-1, -3, -14, -8, 10)), K(0.66, "io", b=P(-1, -3, -16, -12, 14)), K(0.78, "lin", b=P(-1, -3, -15, -10, 12)), K(0.97, "io", b=REST)],
        [cue("light", t, "lantern", LAMP, size=z, e="fire", hard=2.0, **{"for": 0.7}) for t, z in ((0.34, 460), (0.44, 640), (0.56, 560), (0.68, 640))] + [cue("light", 0.46, "foe", (0, -90), size=420, e="fire", hard=1.6, **{"for": 0.9})], impact=0.42, fx="ward")
    s.move("Lumbering Butt", "butt", 1.7, [K(0.18, "io", b=P(1, 3, 9, 8, -8), pel=[-8, 0]), K(0.34, "io", b=P(1, 4, 11, 12, -12), pel=[-18, 4]), K(0.42, "lin", b=P(1, 4, 12, 13, -12), pel=[-20, 4]), K(0.53, "in", b=P(-1, 3, 5, 20, 6), pel=[22, 0]), K(0.58, "snap", b=P(-2, -2, -8, 14, 10), pel=[26, 0]), K(0.72, "lin", b=P(-1, -1, -5, 12, 6), pel=[30, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.42, "floor", (-60, 0), size=190), cue("arc", 0.53, "lantern", LAMP, to=[60, 420], to_on="head"), cue("light", 0.53, "lantern", LAMP, size=800, e="lightning", hard=2.6, **{"for": 0.25}), cue("sparks", 0.535, "foe", (0, -90), n=16), cue("arc", 0.54, "foe", (-30, -150), to=[20, -20], to_on="foe"), cue("shake", 0.535, size=7)], impact=0.53, fx="crush", strike={"bone": "head", "at": [140, 380]}, edge={"bone": "none"})
    # both together, since they are tied together
    s.move("Hobbled Step", "hobble", 1.9, [K(0.16, "io", b=P(1, 4, 8, 6), pel=[-4, 4]), K(0.36, "io", b=dict(P(-7, -6, -9, 4, 10), **FORE(-30, 46, 10)), pel=[-6, 0]), K(0.40, "lin", b=dict(P(-8, -7, -10, 4, 10), **FORE(-31, 48, 10)), pel=[-6, 0]), K(0.48, "in", b=dict(P(2, 6, 14, 6, -8), **FORE(0, 0, 0)), pel=[10, 2]), K(0.54, "out", b=P(2, 5, 16, 8, -6), pel=[12, 4]), K(0.74, "lin", b=P(1, 3, 10, 6), pel=[10, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.485, "floor", (150, 0), size=400, n=14), cue("shake", 0.485, size=9, **{"for": 0.4}), send("along", "floor", (190, 0), 0.14, of="dust", hard=1.5), cue("stamp", 0.575, "foe", (0, 0), size=230, n=8)], impact=0.57, fx="quake")
    return s.d


def warden():
    """Something has moved into the hole in its chest and it goes on standing guard round it. It is a good soldier: every move is out of the book, and slow. Rules: the halberd is held by both hands to strike; it
    comes to rest on its butt. Fault to expect: a duellist."""
    IN = ["sweep_", "cut"]
    s = Foe("warden", ("halberd",), dyn={"weed": "hang", "tabard": {"g": 0.3, "max": 7.0}, "skirt_back": {"g": 0.3, "max": 6.0}, "sword": {"g": 0.3, "max": 7.0}}, grips=[{"prop": "halberd", "side": "n", "at": [168, 300], "slide": True, "in": IN}])
    F = lambda t, h, at, way, **k: s.to(B(t, h, **k), "f", at, "halberd", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, feelers=0)
    drip = lambda t: cue("drip", t, "halberd", (120, 230), till=t + 0.12, every=0.03, n=2, size=60)
    s.move("Halberd Sweep", "sweep_", 1.8, [K(0.16, "io", b=F(4, 3, (190, 430), -58), pel=[-4, 10]), K(0.34, "io", b=F(-8, 5, (262, 470), 16), pel=[-14, 14], lean=-3), K(0.44, "lin", b=F(-9, 5, (268, 470), 20), pel=[-15, 14], lean=-3), K(0.53, "in", b=F(11, -4, (122, 400), -4), pel=[16, 16], lean=4), K(0.59, "out", b=F(15, -6, (104, 372), -24), pel=[18, 16], lean=5), K(0.72, "lin", b=F(14, -5, (106, 374), -22), pel=[17, 16], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [drip(0.30), cue("splash", 0.50, "halberd", (110, 140), size=200, way=[1, 0]), cue("splash", 0.54, "foe", (0, -80), size=210, way=[1, -0.3]), cue("shake", 0.535, size=6)], impact=0.535, fx="melee")
    s.move("Halberd Cut", "cut", 1.8, [K(0.14, "io", b=F(5, 4, (160, 410), -80), pel=[0, 10]), K(0.25, "io", b=F(-2, -1, (150, 296), -94), pel=[-5, 7], lean=-1), K(0.36, "io", b=F(-10, -6, (216, 176), -112), pel=[-10, 4], lean=-3), K(0.46, "lin", b=F(-11, -7, (218, 170), -118), pel=[-11, 4], lean=-3), K(0.555, "heave", b=F(14, 6, (104, 380), 12), pel=[18, 18], lean=5), K(0.60, "out", b=F(17, 9, (110, 420), 36), pel=[19, 23], lean=6), K(0.74, "lin", b=F(16, 8, (112, 418), 34), pel=[18, 22], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [drip(0.34), cue("stamp", 0.56, "foe", (0, 0), size=280, n=10), cue("sparks", 0.56, "foe", (0, -60), n=16), cue("spurt", 0.558, "foe", (0, -90), size=170, way=[0.4, -0.9]), cue("shake", 0.557, size=9)], impact=0.555, fx="crush", big=True)
    s.move("Hold the Door", "door", 1.9, [K(0.20, "io", b=F(-3, -4, (160, 300), -89), pel=[-2, 0]), K(0.28, "lin", b=F(-3, -4, (160, 296), -89), pel=[-2, 0]), K(0.36, "in", b=F(4, 6, (156, 384), -90), pel=[2, 16]), K(0.44, "io", b=s.to(F(2, 2, (150, 376), -90), "n", (330, 330)), pel=[4, 14]), K(0.76, "lin", b=s.to(F(2, 2, (150, 376), -90), "n", (330, 330)), pel=[4, 14]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.36, "floor", (170, 0), size=260, n=8), cue("sparks", 0.36, "floor", (170, -6), n=10), cue("shake", 0.36, size=5), cue("crown", 0.37, "floor", (120, 4), size=120)], impact=0.38, fx="ward")
    # and then there is only the thing in the chest looking out
    s.move("Shut the Visor", "visor", 1.7, [K(0.22, "io", b=s.to(B(-2, -5), "n", (360, 92))), K(0.32, "lin", b=s.to(B(-2, -6), "n", (362, 86))), K(0.38, "in", b=s.to(B(3, 11, feelers=9), "n", (358, 138)), pel=[0, 6]), K(0.46, "io", b=s.to(B(2, 9, feelers=-7), "n", (374, 190)), pel=[0, 6]), K(0.56, "io", b=dict(REST, torso=2, head=9, feelers=8), pel=[0, 6]), K(0.76, "lin", b=dict(REST, torso=2, head=9, feelers=-4), pel=[0, 6]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("sparks", 0.38, "head", (290, 130), n=8, hard=0.7), cue("shake", 0.38, size=2.5), cue("drip", 0.42, "torso", (300, 280), till=0.7, every=0.05, n=1, size=50)], impact=0.40, fx="ward", covers=True)
    return s.d


def limbs(**k):
    """fore=(a, b, c) and so on for a beast's legs: which=(hip, knee, foot)."""
    # a thigh turned far shows what was never drawn behind it, and a paw turned far goes under the floor (graded so on nine beasts, 2026-12-31): the feet are planted by the engine anyway
    return {f"leg_{w}_{i + 1}": round(v * (0.55, 0.6, 0.4)[i], 1) for w, t in k.items() for i, v in enumerate(t)}


def as_one(d, spine=0.4, legs=0.2, only=None):
    """A beast whose legs and back were drawn in pieces that show what is not behind them when they turn (magma hound, wolverine, rift hound, mastiff; failed three times with smaller and smaller
    turns, 2026-12-31): the legs stay as drawn, the head and neck do the acting, and it goes forward in a leap, the whole drawing off the ground, and comes back in another."""
    for n, c in d.items():
        if not isinstance(c, dict) or not isinstance(c.get("keys"), list) or (only and n not in only): continue
        was, t0, extra = 0.0, 0.0, []
        for k in c["keys"]:
            for b in k.get("b", {}):
                if b.startswith("leg"): k["b"][b] = round(k["b"][b] * legs, 1)
                elif b.startswith("spine") or b == "pelvis": k["b"][b] = round(k["b"][b] * spine, 1)
            if "pel" not in k: continue
            x, y = k["pel"]
            go = float(x) if x > 12 else 0.0
            k["pel"] = [0 if go else round(x * 0.35, 1), round(max(0, min(6, y * 0.3)), 1)]
            k["off"] = [go, 0]
            if abs(go - was) > 12: extra.append(K(round((t0 + k["t"]) / 2, 3), "lin", off=[round((was + go) / 2, 1), -26 if go > was else -12]))
            was, t0 = go, k["t"]
        c["keys"] = sorted(c["keys"] + extra, key=lambda k: k["t"])
        c["stride"], c["step"] = 40, 20.0      # and it runs in short steps
    return d


NO = {"edge": {"bone": "none"}}
def at_(bone, x, y): return {"strike": {"bone": bone, "at": [x, y]}, "edge": {"bone": "none"}}
def blood(t, y=-90, z=150, way=(0.8, -0.4)): return cue("spurt", t, "foe", (0, y), size=z, way=way)
def thud(t, z=240, n=8, k=6): return [cue("stamp", t, "foe", (0, 0), size=z, n=n), cue("shake", t, size=k)]
def bits(t, on, at, col, n=8, k=0.9, way=(0, -1)): return cue("shards", t, on, at, n=n, col=col, hard=k, way=way)


def anchor_brute():
    """The chain goes through his arm. He pulls, and it comes; he lets go, and it goes. He is bent to it and will not straighten. Rules: his back does it, the anchor comes a beat after his hand. Fault to expect: an
    anchor with no weight."""
    s = Foe("anchor_brute", dyn={"chain": {"g": 1.0, "z": 0.6, "max": 180.0, "i": 0.35, "f": 9.0, "free": True}, "chain_back": {"g": 0.3, "max": 6.0}, "chain_tail": "hang"})
    F = lambda t, h, at, **k: s.to(B(t, h, **k), "f", at)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    s.move("Anchor Swing", "swing", 1.9, [K(0.14, "io", b=F(4, 4, (200, 520)), pel=[-4, 8]), K(0.34, "io", b=F(10, 8, (286, 560)), pel=[-16, 16], lean=-2), K(0.42, "lin", b=F(11, 8, (294, 560)), pel=[-18, 17], lean=-2), K(0.555, "heave", b=F(-2, -6, (52, 400)), pel=[20, 12], lean=3), K(0.61, "out", b=F(-9, -10, (34, 270)), pel=[22, 4], lean=2), K(0.74, "lin", b=F(-7, -8, (40, 290)), pel=[20, 6], lean=2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.20, "floor", (60, -4), n=8, way=[-1, -0.4]), cue("dust", 0.24, "floor", (0, 0), size=170), *thud(0.555, 320, 12, 10), cue("sparks", 0.555, "foe", (0, -70), n=14), blood(0.555)], impact=0.555, fx="crush", big=True, **at_("hand_f", 120, 520))
    # it goes out over their heads and lands behind the last of them; and then he turns his back and walks
    s.move("Drag to the Front", "drag", 2.4, [K(0.16, "io", b=F(6, 6, (230, 540)), pel=[-8, 12], lean=-1), K(0.30, "lin", b=F(10, 8, (290, 560)), pel=[-14, 16], lean=-2), K(0.38, "snap", b=F(-4, -8, (40, 300)), pel=[14, 8], lean=4), K(0.52, "lin", b=F(-3, -6, (46, 320)), pel=[12, 8], lean=3)] + [k for i, t in enumerate((0.60, 0.70, 0.80)) for k in (K(t, "in", b=s.to(F(-15 - i, 8, (260, 470)), "n", (300 + 20 * i, 500)), pel=[-18 - 3 * i, 18], lean=-7), K(t + 0.045, "io", b=s.to(F(-4, 4, (130, 420)), "n", (200, 470)), pel=[-6, 14], lean=-3))] + [K(0.97, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.37, "hand_f", what="tether", of="chain", last=True, high=190.0, hold=0.55, home=0.70, hard=1.3, **{"for": 0.30}), cue("stamp", 0.52, "foe", (30, 0), size=260, n=9), cue("sparks", 0.52, "foe", (30, -10), n=14), cue("shake", 0.52, size=6)] + [q for t in (0.60, 0.70, 0.80) for q in (cue("dust", t, "foe", size=190), cue("shake", t, size=3))], impact=0.52, fx="crush", stand=True, **NO)
    return s.d


def white_bear():
    """She came up through the ice with the sea still in her coat. There is a harpoon in her that she no longer feels and a sleeve in her teeth. Rules: water flies off with every stop; a shoulder, then a paw. Fault
    to expect: a dog of that size."""
    s = Foe("white_bear", dyn={"net": {"g": 0.3, "max": 6.0}, "sleeve": "hang", "line": {"g": 0.3, "max": 10.0}, "tail": {"g": 0.2, "max": 8.0}})
    P = lambda s1=0, s2=0, n=0, h=0, j=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, jaw=j), **k)
    REST = dict(P(), **limbs(fn=(0, 0, 0), ff=(0, 0, 0)))
    sea = lambda t, n=14: cue("chips", t, "spine_2", (640, 420), n=n, hard=0.9, spread=1.6)
    s.move("Lunge", "lunge", 1.7, [K(0.16, "io", b=P(2, 4, 6, 4), pel=[-14, 12]), K(0.36, "io", b=P(3, 7, 10, -2, 6), pel=[-40, 30]), K(0.43, "lin", b=P(3, 7, 11, -3, 6), pel=[-44, 32]), K(0.53, "in", b=dict(P(-3, -4, -9, -14, 26), **limbs(fn=(-26, 20, 0), ff=(-20, 18, 0))), pel=[60, -10]), K(0.56, "snap", b=dict(P(1, 4, 8, 10, -5), **limbs(fn=(-16, 10, 0), ff=(-12, 10, 0))), pel=[64, 8]), K(0.63, "snap", b=P(1, 4, 3, -8, -5), pel=[56, 8]), K(0.69, "snap", b=P(1, 4, 8, 9, -5), pel=[56, 8]), K(0.96, "io", b=REST, pel=[0, 0])],
        [sea(0.53, 20), blood(0.56, -90, 190, (-0.5, -0.9)), blood(0.63, -90, 130, (0.7, -0.7)), *thud(0.555, 260, 8, 9), cue("steam", 0.40, "jaw", (240, 500), size=110, way=[1, 0], go=60)], impact=0.555, fx="crush", **at_("jaw", 180, 520))
    # it goes up; you have time to see all five of them; and it is put down on you, and left there
    s.move("Forepaw", "paw", 1.9, [K(0.16, "io", b=P(1, 2, 4, 4), pel=[-10, 8]), K(0.36, "io", b=dict(P(-5, -9, -8, 6, 4), **limbs(fn=(-30, 12, -8))), pel=[-10, 0]), K(0.46, "lin", b=dict(P(-5, -10, -9, 7, 4), **limbs(fn=(-32, 12, -9))), pel=[-12, 0]), K(0.545, "in", b=dict(P(3, 6, 5, 8, 8), **limbs(fn=(-26, -12, 6))), pel=[16, 10]), K(0.60, "out", b=dict(P(4, 8, 7, 10, 6), **limbs(fn=(-24, -12, 10))), pel=[18, 13]), K(0.76, "lin", b=dict(P(4, 8, 8, 12, 10), **limbs(fn=(-24, -12, 10))), pel=[17, 13]), K(0.96, "io", b=REST, pel=[0, 0])],
        [sea(0.34), sea(0.55, 22), *thud(0.55, 380, 14, 13), blood(0.55, -60, 170), cue("spikes", 0.57, "foe", (0, 4), size=90, n=5), cue("steam", 0.68, "jaw", (240, 500), size=130, way=[1, 0.3], go=70)], impact=0.55, fx="crush", big=True, **at_("leg_fn_3", 400, 790))
    s.move("Swipe at the Rear", "swipe", 1.7, [K(0.18, "io", b=P(2, 3, -4, 4), pel=[-10, 6]), K(0.36, "io", b=dict(P(-3, -7, 6, 4, 4), **limbs(ff=(10, 6, 0), fn=(6, 12, 6))), pel=[-14, 4]), K(0.44, "lin", b=dict(P(-3, -8, 7, 4, 4), **limbs(ff=(10, 6, 0), fn=(7, 13, 6))), pel=[-16, 4]), K(0.52, "in", b=dict(P(1, 1, -6, -4, 10), **limbs(fn=(-58, 10, -22))), pel=[24, 4]), K(0.58, "out", b=dict(P(2, 4, -9, -6, 8), **limbs(fn=(-44, 26, -10))), pel=[28, 10]), K(0.72, "lin", b=dict(P(2, 4, -7, -4, 4), **limbs(fn=(-30, 26, -6))), pel=[24, 10]), K(0.96, "io", b=REST, pel=[0, 0])],
        [sea(0.50, 20), blood(0.525, -90, 200, (1, -0.2)), blood(0.54, -50, 140, (1, 0.1)), cue("shake", 0.525, size=8), cue("dust", 0.53, "foe", size=220)], impact=0.525, fx="melee", big=True, **at_("leg_fn_3", 380, 740))
    s.move("Shake Off the Sea", "shake", 2.1, [K(0.16, "io", b=P(2, 3, 6, 6), pel=[0, 12])] + [K(round(0.22 + 0.024 * i, 3), "lin", b=P((2.4 if i % 2 else -2.4), (4 if i % 2 else -4), (9 if i % 2 else -9), (14 if i % 2 else -14), 2, tail=(10 if i % 2 else -10)), pel=[0, 10]) for i in range(16)] + [K(0.66, "io", b=P(-1, -2, -8, -4, 4), pel=[0, 4]), K(0.78, "lin", b=P(-1, -2, -8, -4, 6), pel=[0, 4]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("splash", 0.24 + 0.05 * i, on, at, size=240, way=[(1 if i % 2 else -1), -0.8]) for i, (on, at) in enumerate((("spine_2", (640, 240)), ("spine_1", (1000, 240)), ("neck", (480, 380)), ("spine_1", (1150, 300)), ("spine_2", (760, 220)), ("neck", (440, 400)), ("spine_1", (980, 240))))] + [cue("drip", 0.22, "spine_1", (900, 560), till=0.7, every=0.012, n=3, size=900), cue("shake", 0.24, size=3, **{"for": 0.9}), cue("steam", 0.70, "jaw", (240, 500), size=150, way=[1, 0], go=80)], impact=0.42, fx="ward")
    return s.d


def coke_heaver():
    """He has fed furnaces since he was nine, and will feed one now if it is the last thing he does; anything will burn. Rules: knees, not back; the basket is alight and he does not know. Fault to expect: a man with
    a spear."""
    s = Foe("coke_heaver", ("shovel",), grips=[{"prop": "shovel", "side": "n", "slide": True}])
    F = lambda t, h, at, way, **k: s.to(B(t, h, **k), "f", at, "shovel", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, basket=0)
    PAN, BASK = (60, 350), (390, 110)
    # dug in, lifted, let fly; the pan turns over at the end of it as it does at the furnace door
    s.move("Shovel of Coke", "coke", 1.8, [K(0.16, "io", b=F(12, 8, (150, 450), 40), pel=[4, 22], lean=2), K(0.24, "snap", b=F(14, 8, (124, 462), 44), pel=[10, 24], lean=3), K(0.40, "io", b=F(-9, -2, (236, 400), -12, basket=-2), pel=[-14, 12], lean=-3), K(0.45, "lin", b=F(-10, -2, (240, 396), -14, basket=-2), pel=[-15, 12], lean=-3), K(0.53, "in", b=F(10, -5, (110, 340), -20, basket=4), pel=[16, 10], lean=4), K(0.58, "snap", b=F(12, -6, (104, 326), 16, basket=6), pel=[17, 10], lean=4), K(0.74, "lin", b=F(10, -5, (110, 332), 14), pel=[15, 10], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("embers", 0.24, "shovel", PAN, n=10, hard=0.7), cue("embers", 0.40, "basket", BASK, n=8, hard=0.5), cue("embers", 0.535, "shovel", PAN, n=34, hard=1.7, way=[1, -0.4], spread=20), send("hurl", "shovel", PAN, 0.22, col="c8521a", n=9, high=70.0, big=1.3), send("hurl", "shovel", PAN, 0.24, col="2a2522", n=9, high=90.0, big=1.5), cue("smoke", 0.54, "shovel", PAN, size=130, way=[1, -0.4], go=120), cue("embers", 0.66, "foe", (0, -60), n=22, hard=1.2), cue("flame", 0.665, "foe", (0, -10), size=90), cue("shake", 0.66, size=4)], impact=0.655, fx="quake", stand=True)
    s.move("Shovel Swing", "swing", 1.6, [K(0.14, "io", b=F(4, 3, (150, 396), -10), pel=[0, 10]), K(0.34, "io", b=F(-10, 3, (104, 340), -62, basket=-3), pel=[-12, 8], lean=-3), K(0.43, "lin", b=F(-11, 3, (106, 336), -66, basket=-3), pel=[-13, 8], lean=-3), K(0.52, "in", b=F(10, -5, (100, 392), 2, basket=4), pel=[13, 13], lean=3), K(0.58, "out", b=F(13, -6, (104, 420), 20, basket=7), pel=[14, 15], lean=3), K(0.72, "lin", b=F(12, -5, (106, 420), 18, basket=2), pel=[13, 14], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("embers", 0.50, "shovel", PAN, n=14, hard=1.2, way=[1, 0]), cue("sparks", 0.525, "foe", (0, -100), n=18, way=[1, -0.4]), blood(0.525, -100, 130), cue("shake", 0.525, size=7), cue("embers", 0.55, "basket", BASK, n=12, hard=0.8)], impact=0.525, fx="crush", big=True)
    return s.d


def cyclops_smith():
    """He lost his eyes to it and works by the ring. The tongs are in one hand and will not be put down; whatever he is about to hit he first touches with the hammer to hear where it is. Rules: the head turns its ear,
    never its face; the bar is always hot. Fault to expect: a swordsman with a torch."""
    s = Foe("cyclops_smith", dyn={"apron": {"g": 0.25, "max": 5.0}})
    H = lambda pose, at, way: s.to(pose, "n", at, "hammer", way)
    T = lambda pose, at, way: s.to(pose, "f", at, "tongs", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, tongs=0, bar=0)
    HOT = (45, 150)
    s.move("Brand", "brand", 1.8, [K(0.16, "io", b=T(B(-3, 8), (120, 390), -66)), K(0.34, "io", b=T(B(-10, 10), (250, 350), -20), pel=[-14, 8], lean=-3), K(0.44, "lin", b=T(B(-11, 10), (258, 350), -16), pel=[-16, 8], lean=-3), K(0.51, "snap", b=T(B(13, -4), (86, 360), -8), pel=[20, 14], lean=6), K(0.70, "lin", b=T(B(14, -6), (80, 362), -7), pel=[22, 15], lean=6), K(0.78, "snap", b=T(B(0, 6), (150, 330), -70), pel=[4, 8], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("light", 0.34, "bar", HOT, size=300, e="fire", hard=1.6, **{"for": 0.5}), cue("sparks", 0.515, "bar", HOT, till=0.68, every=0.025, n=6, way=[-1, -0.8]), cue("steam", 0.52, "foe", (0, -110), till=0.72, every=0.03, size=110, way=[0, -1], go=90), cue("smoke", 0.54, "foe", (0, -110), size=130), cue("light", 0.515, "foe", (0, -110), size=460, e="fire", hard=2.4, **{"for": 0.5}), cue("shake", 0.515, size=4)], impact=0.515, fx="pierce", strike={"bone": "bar", "at": [45, 140]}, edge={"bone": "none"})
    # turned to the light he cannot see; three blows, and he listens to the last
    TAP = lambda up: H(T(B(4, 11 if up else 15), (150, 470), -20), (250, 452) if up else (222, 430), -6 if up else 14)
    s.move("Turn the Bar", "turn", 2.3, [K(0.18, "io", b=TAP(True), pel=[0, 8])] + [k for t in (0.28, 0.40, 0.52) for k in (K(t - 0.04, "io", b=TAP(True), pel=[0, 8]), K(t, "in", b=TAP(False), pel=[2, 11]))] + [K(0.60, "io", b=T(B(-3, -9), (140, 320), -96), pel=[0, 4]), K(0.78, "lin", b=T(B(-3, -10), (138, 312), -98), pel=[0, 4]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.28, 0.40, 0.52)) for q in (cue("sparks", t, "bar", HOT, n=14 + 6 * i, hard=1.0 + 0.2 * i), cue("light", t, "bar", HOT, size=420 + 120 * i, e="fire", hard=2.0, **{"for": 0.2}), cue("shake", t, size=2 + i))] + [cue("light", 0.62, "bar", HOT, size=600, e="fire", hard=2.2, **{"for": 0.8})], impact=0.52, fx="buff", top=0.18)
    s.move("Bellow", "bellow", 2.0, [K(0.20, "io", b=B(6, 10), pel=[0, 8]), K(0.38, "io", b=H(T(B(-11, -10), (104, 380), -84), (420, 520), 100), pel=[-8, 2], lean=-2), K(0.45, "lin", b=H(T(B(-12, -11), (106, 378), -84), (424, 516), 100), pel=[-9, 2], lean=-2), K(0.52, "snap", b=H(T(B(13, -7), (120, 350), -60), (330, 590), 110), pel=[10, 12], lean=4), K(0.76, "lin", b=H(T(B(11, -6), (124, 348), -62), (330, 588), 110), pel=[8, 11], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)] + [K(round(0.54 + 0.022 * i, 3), "lin", b=dict(head=(-9 if i % 2 else -5))) for i in range(9)],
        [cue("steam", 0.52, "head", (150, 260), till=0.72, every=0.02, size=130, way=[1, 0], go=260), send("gust", "head", (150, 260), 0.22, of="dust", hard=1.6), cue("sparks", 0.52, "bar", HOT, n=18), cue("shake", 0.52, size=6, **{"for": 0.7})], impact=0.62, fx="hex_all")
    s.move("Hammer Blow", "hammer_", 2.0, [K(0.12, "io", b=H(B(5, 12), (300, 560), 60), pel=[2, 10]), K(0.18, "snap", b=H(B(9, 13), (240, 520), 30), pel=[8, 12], lean=2), K(0.27, "lin", b=H(B(6, 16), (260, 520), 34), pel=[4, 10], lean=1), K(0.40, "io", b=H(B(-12, 4), (430, 190), -130), pel=[-14, 4], lean=-4), K(0.48, "lin", b=H(B(-13, 4), (434, 182), -136), pel=[-15, 4], lean=-4), K(0.57, "heave", b=H(B(16, 8), (196, 420), 12), pel=[20, 18], lean=6), K(0.62, "out", b=H(B(20, 10), (206, 464), 36), pel=[22, 25], lean=7), K(0.76, "lin", b=H(B(19, 9), (206, 462), 34), pel=[21, 24], lean=6), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.18, "foe", (0, -60), n=5, hard=0.6), *thud(0.572, 380, 14, 13), cue("sparks", 0.572, "foe", (0, -60), n=34, hard=1.6), cue("light", 0.572, "foe", (0, -60), size=600, e="fire", hard=2.4, **{"for": 0.2})], impact=0.572, fx="crush", big=True, top=0.40)
    s.move("Quench", "quench", 2.1, [K(0.20, "io", b=T(B(-2, 5), (160, 300), -80), pel=[0, 4]), K(0.36, "in", b=T(B(17, 14), (150, 560), 74), pel=[4, 30], lean=2), K(0.40, "out", b=T(B(18, 14), (150, 580), 78), pel=[4, 34], lean=2), K(0.72, "lin", b=T(B(15, 8), (152, 576), 77), pel=[4, 31], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("crown", 0.37, "floor", (190, 4), size=170), cue("splash", 0.37, "floor", (190, -20), size=170, way=[0.2, -1]), cue("steam", 0.37, "floor", (190, -40), till=0.76, every=0.016, size=210, way=[-0.2, -1], go=170, **{"for": 1.7}), cue("shake", 0.37, size=2.5)], impact=0.42, fx="ward")
    return s.d


def dray_horse():
    """It was struck between the shafts and it has been up on its hind legs ever since. There is lightning in the shoes. Rules: it comes down once and goes straight back up; the shaft hangs. Fault to expect: a
    rocking horse."""
    s = Foe("dray_horse", dyn={"shaft": {"g": 0.3, "max": 8.0}, "tail": {"g": 0.3, "max": 14.0}, "traces": {"g": 0.3, "max": 8.0}, "mane": {"g": 0.2, "max": 6.0}})
    P = lambda s1=0, s2=0, n=0, h=0, j=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, jaw=j), **k)
    REST = dict(P(shaft=0), **limbs(fn=(0, 0, 0), ff=(0, 0, 0), hn=(0, 0, 0), hf=(0, 0, 0)))
    SHOE = (90, 520)
    DOWN_N, DOWN_F = (105, -156, 22), (91, -145, 25)      # the body has come down by a third of a turn: the forelegs swing under it and stand
    DOWN, DOWN2 = limbs(fn=DOWN_N, ff=DOWN_F), limbs(fn=(113, -153, 18), ff=(98, -142, 22))
    paw = lambda a, b=0, c=0: limbs(fn=(a, b, c))
    s.move("Rear and Crash", "crash", 1.9, [K(0.16, "io", b=P(3, 3, 6, 6)), K(0.36, "io", b=dict(P(-7, -6, -10, 8, 6), **limbs(fn=(-10, 10, 6), ff=(-8, 8, 4)))), K(0.45, "lin", b=dict(P(-8, -6, -11, 8, 6), **limbs(fn=(-12, 12, 6), ff=(-10, 10, 4)))), K(0.55, "in", b=dict(P(22, 14, 14, -8, 14, shaft=22), **DOWN), pel=[14, 1]), K(0.60, "out", b=dict(P(22, 14, 18, -6, 10, shaft=22), **DOWN), pel=[15, 2]), K(0.70, "lin", b=dict(P(22, 14, 14, -8, 6, shaft=22), **DOWN), pel=[14, 1]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("steam", 0.40, "head", (100, 250), size=110, way=[1, 0], go=70), *thud(0.555, 420, 15, 13), cue("arc", 0.555, "foe", (-60, -4), to=[40, -90], to_on="foe"), cue("sparks", 0.555, "foe", (0, -20), n=30, hard=1.5), cue("light", 0.555, "foe", (0, -30), size=700, e="lightning", hard=2.6, **{"for": 0.25})], impact=0.555, fx="crush", big=True, **at_("leg_fn_3", 86, 520))
    s.move("Sparks Across the Rank", "sparks_", 1.9, [K(0.16, "io", b=P(-4, -3, -6, 4), pel=[-4, 0]), K(0.30, "lin", b=dict(P(-6, -4, -8, 4), **limbs(fn=(-10, 8, 4), ff=(8, 6, 0))), pel=[-6, 0])] + [k for i, t in enumerate((0.38, 0.48, 0.58)) for k in (K(t, "snap", b=dict(P(9 + 2 * i, 6, 8, 2, 6), **(limbs(fn=(-14, 34, 10), ff=(-30, 4, 0)) if i % 2 else limbs(fn=(-34, 6, 0), ff=(-8, 30, 8)))), pel=[8, 12]), K(t + 0.045, "io", b=dict(P(1, 1, -2, 4, 2), **limbs(fn=(-6, 8, 4), ff=(-4, 6, 2))), pel=[2, 4]))] + [K(0.96, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.38, 0.48, 0.58)) for q in (cue("sparks", t, "floor", (190, -6), n=18 + 8 * i, way=[1, -0.7], hard=1.4), cue("stamp", t, "floor", (190, 0), size=170, n=5), cue("shake", t, size=3 + i))] + [send("along", "floor", (230, 0), 0.10, of="fire", hard=1.1), send("lightning", "floor", (190, -20), 0.04, hard=1.0), cue("embers", 0.64, "foe", (0, -40), n=16), cue("arc", 0.64, "foe", (-20, -140), to=[20, -10], to_on="foe")], impact=0.635, fx="quake", stand=True, top=0.30)
    s.move("Trample", "trample", 2.0, [K(0.16, "io", b=P(-5, -4, -6, 6)), K(0.28, "lin", b=dict(P(-7, -5, -8, 7), **limbs(fn=(-12, 12, 6), ff=(-6, 6, 2)))), K(0.38, "in", b=dict(P(22, 14, 10, -4, 6, shaft=14), **limbs(fn=DOWN_N, ff=(-10, -20, 6))), pel=[10, 0]), K(0.47, "in", b=dict(P(21, 13, 6, -2, 4, shaft=14), **limbs(fn=(-10, -20, 6), ff=DOWN_F)), pel=[13, 0]), K(0.56, "in", b=dict(P(22, 14, 12, -4, 8, shaft=14), **limbs(fn=DOWN_N, ff=(-10, -20, 6))), pel=[16, 0]), K(0.66, "in", b=dict(P(21, 13, 8, -2, 4, shaft=14), **limbs(fn=(-10, -20, 6), ff=DOWN_F)), pel=[16, 0]), K(0.95, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.38, 0.47, 0.56, 0.66)) for q in (cue("stamp", t, "foe", (-20 + 14 * i, 0), size=190 + 30 * (i == 2), n=7), cue("shake", t, size=4 + 3 * (i == 2)), cue("sparks", t, "foe", (0, -6), n=10))] + [blood(0.56, -40, 130, (0.4, -1))], impact=0.56, fx="crush", top=0.30, **at_("leg_fn_3", 86, 520))
    s.move("Wild Eye", "wild", 2.0, [K(0.16, "io", b=P(2, 2, 10, 10), pel=[0, 6]), K(0.28, "snap", b=P(-6, -4, -16, -14, 14), pel=[-4, 0]), K(0.36, "snap", b=P(-4, -3, 4, 18, 4), pel=[-2, 0]), K(0.44, "snap", b=P(-7, -5, -18, -18, 18), pel=[-6, 0]), K(0.52, "snap", b=P(-5, -3, 2, 16, 6), pel=[-4, 0]), K(0.60, "snap", b=P(-8, -6, -20, -22, 24), pel=[-8, 0]), K(0.78, "lin", b=P(-8, -6, -20, -20, 20), pel=[-8, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("steam", t, "head", (90, 250), size=120, way=[1, 0.2], go=140) for t in (0.28, 0.44, 0.60)] + [cue("light", 0.60, "head", (130, 170), size=480, e="lightning", hard=2.4, **{"for": 0.5}), cue("arc", 0.58, "spine_2", (220, 240), till=0.72, every=0.04, to=[300, 440], to_on="spine_2"), send("gust", "head", (90, 250), 0.24, of="steam", hard=1.2), cue("shake", 0.60, size=4)], impact=0.63, fx="hex_all")
    for c in s.d.values():      # it stands on its hind legs, which are turned back by as much as the loins turn; "plant" would hold the forefeet up where they are drawn
        if isinstance(c, dict) and c.get("plant"):
            c["plant"], c["free"] = False, True
            for k in c["keys"]:
                if "spine_1" in k.get("b", {}):
                    k["b"]["leg_hn_1"] = k["b"]["leg_hf_1"] = -k["b"]["spine_1"]
    return s.d


def truffle_boar():
    """It ate everything it was sent to find and now it is the thing that grows. Half a ton with a nose at the end. Rules: the nose leads and the rest is obliged to come; puffs of spore off the caps at every stop.
    Fault to expect: a dog that charges."""
    s = Foe("truffle_boar", dyn={"tail": {"g": 0.2, "max": 14.0}, "crest_1": {"g": 0.15, "max": 4.0}, "crest_2": {"g": 0.15, "max": 4.0}, "crest_3": {"g": 0.15, "max": 4.0}, "ear": {"g": 0.3, "max": 12.0}})
    P = lambda s1=0, s2=0, n=0, h=0, j=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, jaw=j), **k)
    REST = dict(P(), **limbs(fn=(0, 0, 0), ff=(0, 0, 0)))
    puff = lambda t: [cue("fume", t, "crest_2", (640, 120), size=170, way=[-0.4, -1], go=60), cue("breath", t, "crest_1", (930, 230), size=150, way=[-0.4, -1], go=50, col="b3a86a")]
    earth = lambda t, on="floor", at=(420, -10), n=14, k=1.2, way=(1, -0.8): bits(t, on, at, "4a3a30", n, k, way)
    s.move("Tusking Charge", "charge", 1.8, [K(0.14, "io", b=dict(P(1, 2, 3, 4), **limbs(fn=(-22, 30, 8))), pel=[-8, 4]), K(0.20, "in", b=dict(P(1, 3, 5, 6), **limbs(fn=(14, -4, 0))), pel=[-12, 8]), K(0.34, "io", b=dict(P(1, 4, 7, 9), **limbs(fn=(0, 0, 0))), pel=[-34, 14]), K(0.42, "lin", b=P(1, 4, 8, 10), pel=[-38, 14]), K(0.53, "in", b=P(1, 5, 8, 14, 4), pel=[56, 10]), K(0.58, "snap", b=P(0, -1, 0, -6, 0), pel=[66, 0]), K(0.72, "lin", b=P(0, -1, 0, -4, 0), pel=[60, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [earth(0.20, "floor", (200, -8), 8, 0.8, (-1, -0.6)), cue("dust", 0.48, "floor", size=340), *thud(0.533, 320, 11, 12), blood(0.545, -70, 210, (0.2, -1)), *puff(0.535), blood(0.58, -120, 150, (-0.3, -1))], impact=0.533, fx="crush", big=True, **at_("head", 200, 620))
    # under your guard, under your feet, under the stone you were standing on
    s.move("Snout Plough", "plough", 1.9, [K(0.18, "io", b=P(1, 3, 6, 8), pel=[-14, 10]), K(0.32, "io", b=P(1, 6, 11, 14, -4), pel=[-26, 26]), K(0.38, "lin", b=P(1, 6, 11, 15, -4), pel=[-28, 28])] + [K(0.54, "in", b=P(1, 6, 10, 12, -4), pel=[60, 26]), K(0.60, "snap", b=P(-3, -8, -12, -26, 6), pel=[62, 6]), K(0.74, "lin", b=P(-3, -7, -10, -22, 3), pel=[54, 6]), K(0.96, "io", b=REST, pel=[0, 0])],
        [earth(round(0.42 + 0.03 * i, 3), "head", (150, 790), 8, 1.2, (0.6, -1)) for i in range(5)] + [cue("dust", 0.42, "floor", (420, 0), till=0.56, every=0.04, size=230, col="6b5846"), earth(0.565, "foe", (0, -4), 24, 1.8, (0.3, -1)), *thud(0.565, 340, 12, 11), blood(0.57, -40, 140, (0.2, -1)), *puff(0.60)], impact=0.565, fx="crush", **at_("head", 130, 760))
    s.move("Trample", "trample", 1.9, [K(0.18, "io", b=P(1, 3, 6, 8), pel=[-14, 8]), K(0.34, "io", b=dict(P(-5, -8, -8, 6, 6), **limbs(fn=(-34, 44, 10), ff=(-18, 30, 6))), pel=[-10, 0]), K(0.42, "lin", b=dict(P(-6, -9, -9, 6, 6), **limbs(fn=(-37, 47, 10), ff=(-20, 32, 6))), pel=[-12, 0]), K(0.51, "in", b=dict(P(0, 0, -6, -8), **limbs(fn=(-8, 4, 0), ff=(-20, 30, 6))), pel=[36, 14]), K(0.59, "in", b=dict(P(0, 0, -6, -8), **limbs(fn=(-6, 4, 0), ff=(-6, 4, 0))), pel=[42, 18]), K(0.74, "lin", b=P(0, 0, -5, -7), pel=[36, 8]), K(0.96, "io", b=REST, pel=[0, 0])],
        [*thud(0.515, 300, 10, 9), *thud(0.59, 340, 12, 10), earth(0.515, "foe", (0, -6), 12), earth(0.59, "foe", (20, -6), 12), *puff(0.60)], impact=0.515, fx="crush", **at_("leg_fn_3", 600, 860))
    s.move("Root for Truffles", "root", 2.3, [K(0.20, "io", b=P(1, 6, 10, 12, -2), pel=[4, 20])] + [K(round(0.28 + 0.055 * i, 3), "io", b=P(1, 6 + (1.5 if i % 2 else -1.5), 10, (20 if i % 2 else 6), (8 if i % 2 else -3)), pel=[4 + (8 if i % 2 else -4), 20]) for i in range(7)] + [K(0.72, "snap", b=P(-2, -4, -8, -10, 14), pel=[0, 0])] + [K(round(0.75 + 0.03 * i, 3), "lin", b=dict(jaw=(12 if i % 2 else 2))) for i in range(4)] + [K(0.97, "io", b=REST, pel=[0, 0])],
        [earth(round(0.30 + 0.11 * i, 3), "head", (150, 800), 9, 0.9, (-0.6, -1)) for i in range(4)] + [*puff(0.72), cue("light", 0.62, "head", (170, 740), size=360, e="fire", hard=1.3, **{"for": 0.7})], impact=0.60, fx="buff", top=0.24)
    for c in s.d.values():      # the snout goes along the floor, not under it
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            q = k.get("b", {})      # it stands with its nose in the earth already: nothing may go lower than that
            if q.get("neck", 0) > 0: q["neck"] = 0
            if q.get("head", 0) > 0: q["head"] = round((q["head"] - 13) * 0.25, 1)
            if q.get("spine_2", 0) > 0: q["spine_2"] = round(q["spine_2"] * 0.2, 1)
            if q.get("jaw", 0) > 0 and q.get("neck", 0) >= 0: q["jaw"] = 0
            if k.get("pel", [0, 0])[1] > 0: k["pel"] = [k["pel"][0], min(0, k["pel"][1])]
    return s.d


def galvanic_beetle():
    """A thing that has been wound up by the sky. It walks as if every foot had to be paid for; the horn comes up like a lever. Rules: the shell never bends; blue comes out of the seams before anything happens. Fault
    to expect: a mouse."""
    s = Foe("galvanic_beetle")
    P = lambda b=0, h=0, **k: dict(dict(body=b, head=h), **k)
    LG = ("leg_n1", "leg_n2", "leg_n3", "leg_f1", "leg_f2", "leg_f3")
    from feet_up import feet_up
    UP = feet_up("galvanic_beetle"); A_, B_ = ("leg_n1", "leg_n3", "leg_f2"), ("leg_n2", "leg_f1", "leg_f3")      # its feet go by threes
    T = lambda d: {l: UP[l](d) for l in LG}                                   # the body d px lower and every foot where it was
    G = lambda a, d=0: {l: UP[l](d + (abs(a) * 2.5 if l in (A_ if a > 0 else B_) else 0)) for l in LG}
    REST = dict(P(), **{l: 0 for l in LG})
    HORN, SEAMS = (70, 400), [((210, 520), (300, 450)), ((260, 470), (420, 520)), ((330, 440), (440, 500)), ((200, 560), (330, 480))]
    arcs = lambda t0, t1, n: [cue("arc", round(t0 + (t1 - t0) * i / n, 3), "body", SEAMS[i % 4][0], to=list(SEAMS[i % 4][1]), to_on="body") for i in range(n)]
    s.move("Carapace", "shell", 1.7, [K(0.14, "io", b=dict(P(-3, -8), **T(0)), s={"body": [0, -4]}), K(0.32, "in", b=dict(P(0, -4), **T(36)), s={"body": [0, 36]}), K(0.37, "out", b=dict(P(0, -6), **T(33)), s={"body": [0, 33]}), K(0.76, "lin", b=dict(P(0, -6), **T(34)), s={"body": [0, 34]}), K(0.96, "io", b=REST, s={"body": [0, 0]})],
        [cue("stamp", 0.32, "floor", (0, 0), size=300, n=8), cue("shake", 0.32, size=4)] + arcs(0.34, 0.66, 6), impact=0.36, fx="ward")
    s.move("Charged Horn", "horn", 1.5, [K(0.16, "io", b=dict(P(2, 12), **G(1.5, 6)), s={"body": [-8, 6]}), K(0.34, "io", b=dict(P(1, 16), **G(-2, 12)), s={"body": [-26, 12]}), K(0.42, "lin", b=dict(P(1, 17), **G(-2, 13)), s={"body": [-28, 13]}), K(0.51, "in", b=dict(P(2, 12), **G(3, 6)), s={"body": [30, 6]}), K(0.56, "snap", b=dict(P(-5, -30), **G(3, 2)), s={"body": [34, 2]}), K(0.70, "lin", b=dict(P(-4, -26), **G(3, 2)), s={"body": [28, 2]}), K(0.84, "io", b=dict(P(-2, -8), **T(0)), s={"body": [10, 0]}), K(0.97, "io", b=REST, s={"body": [0, 0]})],
        arcs(0.18, 0.44, 5) + [cue("arc", 0.52, "head", HORN, to=[110, 540], to_on="head"), cue("light", 0.525, "head", HORN, size=560, e="lightning", hard=2.6, **{"for": 0.25}), blood(0.53, -80, 140, (0.1, -1)), cue("sparks", 0.53, "foe", (0, -80), n=16), cue("arc", 0.54, "foe", (-20, -140), to=[20, -10], to_on="foe"), cue("shake", 0.53, size=6), cue("dust", 0.53, "foe", size=170)], impact=0.528, fx="pierce", **at_("head", 60, 420))
    # it opens. You had thought it was a shell
    s.move("Release the Charge", "release_", 2.2, [K(0.14, "io", b=dict(P(1, 10), **G(6)))] + [K(round(0.20 + 0.022 * i, 3), "lin", b=dict(P((0.8 if i % 2 else -0.8), 16 + (2 if i % 2 else -2)), **G(3 if i % 2 else -3, 4)), s={"body": [-10, (6 if i % 2 else 2)]}) for i in range(13)] + [K(0.55, "snap", b=dict(P(2, -42), **T(4)), s={"body": [20, 0]}), K(0.74, "lin", b=dict(P(2, -40), **T(4)), s={"body": [20, 0]}), K(0.96, "io", b=REST, s={"body": [0, 0]})],
        arcs(0.16, 0.54, 13) + [cue("light", 0.545, "body", (320, 480), size=1300, e="lightning", hard=4.0, **{"for": 0.35}), send("lightning", "head", HORN, 0.04, hard=1.6), cue("send", 0.575, "body", (300, 440), what="lightning", hard=1.3, **{"for": 0.04}), cue("burst", 0.59, "foe", (0, -60), size=140), cue("sparks", 0.59, "foe", (0, -80), n=30, hard=1.5), cue("smoke", 0.60, "foe", (0, -80), size=150), cue("shake", 0.55, size=9, **{"for": 0.4})], impact=0.59, fx="crush", stand=True, big=True, top=0.20, **NO)
    return s.d


def crab():
    """It has got a wreck on its back and thinks nothing of it. It works from the side: one eye on you, one claw open, one claw shut. Rules: sideways; the mast sways after; the near claw crushes, the far one snips.
    Fault to expect: a spider."""
    s = Foe("crab", dyn={"mast": {"g": 0.2, "max": 6.0}, "eyes": {"g": 0.2, "max": 8.0}})
    N = lambda a, b, c, d: dict(claw_n_1=a, claw_n_2=b, claw_n_3=c, claw_n_4=d)
    F = lambda a, b, c, d: dict(claw_f_1=a, claw_f_2=b, claw_f_3=c, claw_f_4=d)
    P = lambda b=0, n=(0, 0, 0, 0), f=(0, 0, 0, 0): dict(dict(body=b), **N(*n), **F(*f))
    REST = P()
    PINCH = (60, 480)
    wet = lambda t, z=150: cue("splash", t, "floor", (60, -20), size=z, way=[0.5, -1])
    s.move("Claw Crush", "crush_", 1.6, [K(0.16, "io", b=P(-2, (-10, -6, 0, -12)), s={"body": [-10, 0]}), K(0.34, "io", b=P(-5, (-26, -20, -14, -24), (8, 4, 0, 0)), s={"body": [-24, -4]}), K(0.42, "lin", b=P(-5, (-27, -21, -15, -26), (8, 4, 0, 0)), s={"body": [-26, -4]}), K(0.51, "in", b=P(4, (8, 10, 6, -20), (4, 0, 0, 0)), s={"body": [30, 4]}), K(0.54, "snap", b=P(5, (10, 12, 8, 14)), s={"body": [32, 6]}), K(0.61, "snap", b=P(3, (6, 8, 4, 4)), s={"body": [28, 4]}), K(0.66, "snap", b=P(4, (7, 9, 6, 10)), s={"body": [30, 6]}), K(0.95, "io", b=REST, s={"body": [0, 0]})],
        [wet(0.45), blood(0.54, -80, 160, (-0.5, -0.8)), bits(0.54, "foe", (0, -80), "8b8f92", 9, 1.1), cue("sparks", 0.54, "foe", (0, -80), n=10), cue("shake", 0.54, size=7), bits(0.66, "foe", (0, -80), "8b8f92", 6, 0.8), cue("shake", 0.66, size=4)], impact=0.538, fx="crush", **at_("claw_n_4", 50, 480))
    s.move("Hull Shell", "hull", 1.8, [K(0.16, "io", b=P(-2, (-8, -4, 0, 0), (-6, 0, 0, 0)), s={"body": [0, -12]}), K(0.34, "in", b=P(1, (7, 9, 8, 6), (5, 5, 4, 3)), s={"body": [0, 12]}), K(0.39, "out", b=P(0, (6, 8, 7, 5), (4, 4, 3, 2)), s={"body": [0, 9]}), K(0.76, "lin", b=P(0, (6, 8, 7, 5), (4, 4, 3, 2)), s={"body": [0, 9]}), K(0.96, "io", b=REST, s={"body": [0, 0]})],
        [cue("stamp", 0.34, "floor", (0, 0), size=360, n=10), cue("shake", 0.34, size=5), bits(0.345, "mast", (380, 330), "7a6a55", 9, 0.7), wet(0.345, 200), cue("crown", 0.35, "floor", (0, 4), size=230)], impact=0.38, fx="ward")
    s.move("Sidelong Snip", "snip", 1.5, [K(0.14, "io", b=P(1, (6, 4, 0, 0), (-6, -4, 0, -8)), s={"body": [-8, 2]}), K(0.32, "io", b=P(3, (12, 8, 4, 0), (-20, -12, -8, -24)), s={"body": [-22, 4]}), K(0.41, "lin", b=P(3, (12, 8, 4, 0), (-21, -13, -8, -26)), s={"body": [-24, 4]}), K(0.48, "snap", b=P(-3, (16, 12, 6, 0), (-8, 6, 6, -26)), s={"body": [40, 0]}), K(0.505, "snap", b=P(-3, (16, 12, 6, 0), (-6, 8, 8, 14)), s={"body": [42, 0]}), K(0.60, "io", b=P(1, (8, 6, 2, 0), (-10, -2, 0, 6)), s={"body": [6, 2]}), K(0.95, "io", b=REST, s={"body": [0, 0]})],
        [wet(0.44, 110), blood(0.505, -50, 140, (0.6, -0.6)), cue("sparks", 0.505, "foe", (0, -50), n=6), cue("shake", 0.505, size=4)], impact=0.503, fx="pierce", **at_("claw_f_4", 60, 590))
    return s.d


def toad(key, extra=()):
    """What both toads share: they are a stomach with a face. P: body, head, jaw, throat; the hind legs."""
    s = Foe(key)
    P = lambda b=0, h=0, j=0, th=0, **k: dict(dict(body=b, head=h, jaw=j, throat=th), **k)
    REST = dict(P(), **limbs(ff=(0, 0, 0), fn=(0, 0, 0)))
    MAW = (40, 372)
    def tongue(name="Tongue", clip_="tongue", wet="venom"):
        # nothing in its face changes at all until it is back
        s.move(name, clip_, 1.6, [K(0.20, "io", b=P(1, 4, 0, 3), s={"body": [0, 4]}), K(0.40, "lin", b=P(1, 5, 0, 5), s={"body": [-4, 6]}), K(0.44, "snap", b=P(-3, -7, 18, 0), s={"body": [8, -2]}), K(0.58, "lin", b=P(-3, -6, 16, 0), s={"body": [6, -2]}), K(0.64, "snap", b=P(3, 9, -4, 8), s={"body": [-8, 6]}), K(0.72, "io", b=P(1, 3, 0, -6), s={"body": [-2, 2]}), K(0.80, "io", b=P(1, 6, 0, 9)), K(0.96, "io", b=REST, s={"body": [0, 0]})],
            [cue("send", 0.435, "head", MAW, what="tether", of="tongue", last=True, high=12.0, hold=0.18, home=0.10, hard=1.0, **{"for": 0.09}), cue("splash", 0.50, "foe", (0, -80), size=130, wet=wet, way=[-0.6, -0.6]), cue("dust", 0.58, "foe", size=150), cue("splash", 0.64, "head", MAW, size=70, wet=wet)], impact=0.50, fx="crush", stand=True, top=0.2, **NO)
    return s, P, REST, MAW, tongue


def mire_toad():
    """Fat on the fen's poison, and its skin full of other things' eggs. Rules: it does nothing, and it has done it; the throat goes on afterwards. Fault to expect: a frog."""
    s, P, REST, MAW, tongue = toad("mire_toad")
    tongue()
    s.move("Poison Spit", "spit", 1.7, [K(0.16, "io", b=P(1, 6, 0, 8))] + [K(t, "snap", b=P(1 + i, 7 + i, 0, 10 + 5 * i)) for i, t in enumerate((0.24, 0.31, 0.38))] + [K(0.44, "lin", b=P(3, 9, 0, 21), s={"body": [-8, 4]}), K(0.49, "snap", b=P(-2, -5, 13, 0), s={"body": [30, -6]}), K(0.66, "lin", b=P(-1, -4, 9, 0), s={"body": [24, 0]}), K(0.95, "io", b=REST, s={"body": [0, 0]})],
        [cue("splash", 0.485, "head", MAW, size=130, way=[1, -0.3], wet="venom"), send("venom", "head", MAW, 0.20, hard=0.9, high=40.0), cue("splash", 0.615, "foe", (0, -80), size=150, wet="venom"), cue("fume", 0.63, "foe", (0, -60), size=130), cue("drip", 0.50, "head", MAW, till=0.7, every=0.04, n=1, size=30, wet="venom")], impact=0.61, fx="hex", top=0.24, **NO)
    s.move("Puff Up", "puff", 1.8, [K(0.14, "io", b=P(1, 4, 0, -4), s={"body": [0, 6]})] + [K(0.24 + 0.08 * i, "snap", b=dict(P(-1 - 2 * i, -3 - 3 * i, 0, 8 + 8 * i), **limbs(ff=(2 * i, -3 * i, 0), fn=(2 * i, -3 * i, 0))), s={"body": [0, -8 - 9 * i]}) for i in range(3)] + [K(0.76, "lin", b=P(-6, -10, 0, 25), s={"body": [0, -26]}), K(0.86, "io", b=P(1, 3, 6, -8), s={"body": [0, 6]}), K(0.96, "io", b=REST, s={"body": [0, 0]})],
        [cue("shards", 0.24 + 0.08 * i, "body", (240, 260), n=5, col="7a8a3c", hard=0.7) for i in range(3)] + [cue("fume", 0.42, "body", (220, 280), till=0.7, every=0.05, size=120, way=[0, -1], go=40), cue("breath", 0.84, "head", MAW, size=90, way=[1, 0], go=60)], impact=0.40, fx="ward")
    return s.d


def brimstone_toad():
    """It has lived in the vents until it sweats them. The crust on its back cracks when it breathes. Rules: heat first, movement after; it never hurries, it is what comes off it that hurries. Fault to expect: the
    other toad in yellow."""
    s, P, REST, MAW, tongue = toad("brimstone_toad")
    BACK = (210, 270)
    crust = lambda t, n=7, k=0.9: cue("shards", t, "body", BACK, n=n, col="c9a43a", hard=k)
    tongue()
    s.move("Burning Slime", "slime", 1.8, [K(0.18, "io", b=P(2, 8, 0, 8), s={"body": [0, 1]}), K(0.34, "io", b=P(3, 11, 0, 16), s={"body": [-6, 2]}), K(0.42, "lin", b=P(3, 12, 0, 18), s={"body": [-7, 2]}), K(0.48, "snap", b=P(2, 4, 13, 0), s={"body": [16, 0]}), K(0.70, "lin", b=P(2, 3, 10, 0), s={"body": [13, 0]}), K(0.95, "io", b=REST, s={"body": [0, 0]})],
        [cue("light", 0.30, "throat", (80, 400), size=260, e="fire", hard=1.6, **{"for": 0.5}), cue("splash", 0.475, "head", MAW, size=150, way=[1, -0.4], wet="honey"), cue("send", 0.48, "head", MAW, what="venom", last=True, hard=1.0, high=130.0, **{"for": 0.28}), cue("send", 0.48, "head", MAW, what="fire", last=True, hard=0.7, **{"for": 0.28}), cue("flame", 0.64, "foe", (0, -10), size=100), cue("splash", 0.64, "foe", (0, -60), size=130, wet="honey"), cue("smoke", 0.66, "foe", (0, -60), size=120, col="8a7a30")], impact=0.635, fx="hex", stand=True, **NO)
    s.move("Brimstone Sweat", "sweat", 2.0, [K(round(0.12 + 0.03 * i, 3), "lin", b=P((1.2 if i % 2 else -1.2) * (0.5 + 0.08 * i), 4, 0, 6 + i), s={"body": [0, 0.15 * i]}) for i in range(12)] + [K(0.52, "snap", b=P(-4, -8, 8, 2), s={"body": [0, -12]}), K(0.72, "lin", b=P(-3, -7, 6, 2), s={"body": [0, -9]}), K(0.95, "io", b=REST, s={"body": [0, 0]})],
        [crust(0.24, 4), crust(0.36, 5), crust(0.515, 18, 1.6), cue("fume", 0.20, "body", BACK, till=0.70, every=0.02, size=170, way=[0.4, -0.7], go=90), cue("embers", 0.515, "body", BACK, n=22, hard=1.0), cue("send", 0.52, "body", BACK, what="gust", of="fume", last=True, hard=1.4, **{"for": 0.24}), cue("send", 0.52, "body", BACK, what="hurl", col="d98a2a", n=7, last=True, high=170.0, **{"for": 0.24}), cue("flame", 0.655, "foe", (0, -10), size=80), cue("fume", 0.65, "foe", (0, -50), size=170)], impact=0.645, fx="hex", stand=True, top=0.2, **NO)
    return s.d


def bog_troll():
    """There is a spade in its back from somebody's attempt. It is made of what it stands in and mends with it. It walks on its knuckles, and when it stops doing that you should go. Rules: the fists are the weight;
    turf falls off and does not matter. Fault to expect: an ape."""
    s = Foe("bog_troll", dyn={"spade": {"g": 0.0, "max": 3.0}})
    A = lambda t, h, f=None, n=None, **k: (lambda p: s.to(s.to(p, "f", f), "n", n) if f and n else s.to(p, "f", f) if f else s.to(p, "n", n) if n else p)(B(t, h, **k))
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    turf = lambda t, on="torso", at=(300, 260), n=9, k=0.8: bits(t, on, at, "54602e", n, k, (0, 1))
    mud = lambda t, x=0, z=200: cue("splash", t, "floor", (x, -14), size=z, way=[0.4, -1], wet="venom")
    s.move("Overhead Smash", "smash", 2.0, [K(0.16, "io", b=A(6, 4, (92, 690), (232, 690)), pel=[2, 10]), K(0.36, "io", b=A(-17, -4, (170, 20), (310, 10)), pel=[-14, -4], lean=-4), K(0.47, "lin", b=A(-19, -5, (180, 14), (320, 4)), pel=[-16, -5], lean=-4), K(0.56, "heave", b=A(18, 6, (-40, 560), (40, 600)), pel=[24, 24], lean=6), K(0.60, "out", b=A(21, 9, (-30, 640), (50, 680)), pel=[26, 34], lean=6), K(0.76, "lin", b=A(20, 8, (-28, 640), (52, 680)), pel=[25, 33], lean=5), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [turf(0.30), turf(0.47, n=6), *thud(0.565, 480, 18, 16), turf(0.565, n=18, k=1.4), mud(0.565, 240, 330), cue("splash", 0.565, "foe", (0, -10), size=280, wet="venom", way=[0.3, -1]), blood(0.565, -70, 170, (0.3, -1))], impact=0.562, fx="crush", big=True, **at_("hand_n", 180, 800), back=(0.18, 0.54, "n"))
    s.move("Wading Sweep", "sweep_", 1.9, [K(0.16, "io", b=A(4, 4, None, (240, 700)), pel=[0, 10]), K(0.35, "io", b=A(-8, 6, (90, 690), (470, 560)), pel=[-14, 14], lean=-3), K(0.44, "lin", b=A(-9, 6, (90, 690), (480, 550)), pel=[-16, 14], lean=-3), K(0.53, "in", b=A(10, -16, (120, 680), (30, 640)), pel=[20, 20], lean=5), K(0.59, "out", b=A(11, -20, (140, 680), (-50, 700)), pel=[24, 20], lean=6), K(0.74, "lin", b=A(10, -18, (138, 680), (-40, 704)), pel=[22, 19], lean=5), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [mud(0.47, -60, 230), mud(0.51, 140, 340), cue("splash", 0.535, "foe", (0, -40), size=300, wet="venom", way=[1, -0.6]), send("along", "floor", (240, 0), 0.10, of="water", wet="venom", hard=1.4), cue("shake", 0.535, size=8), turf(0.53, n=8)], impact=0.535, fx="crush", **at_("hand_n", 180, 800))
    s.move("Peat Slabs", "peat", 2.0, [K(0.20, "io", b=A(20, 10, (60, 770), (200, 780)), pel=[8, 26]), K(0.30, "lin", b=A(21, 10, (60, 780), (200, 786)), pel=[8, 28]), K(0.42, "io", b=A(-7, -2, (60, 520), (210, 530)), pel=[-4, 4]), K(0.50, "in", b=A(2, 6, (70, 560), (220, 560)), pel=[0, 12]), K(0.76, "lin", b=A(2, 6, (70, 562), (220, 562)), pel=[0, 12]), K(0.96, "io", b=REST, pel=[0, 0])],
        [mud(0.22, 160, 220), turf(0.30, "floor", (160, -20), 16, 1.3), turf(0.42, "floor", (120, -200), 10), cue("stamp", 0.50, "torso", (260, 420), size=200, n=8, col="54602e"), turf(0.50, "torso", (240, 420), 16, 1.1), cue("shake", 0.50, size=4)], impact=0.50, fx="ward", top=0.2)
    s.move("Shrug Off", "shrug", 1.7, [K(0.18, "io", b=B(5, 8), pel=[0, 14])] + [K(round(0.26 + 0.028 * i, 3), "lin", b=B((5 if i % 2 else -5), (9 if i % 2 else -9), spade=(3 if i % 2 else -3)), pel=[0, 8]) for i in range(9)] + [K(0.60, "io", b=B(-5, -8), pel=[0, -2]), K(0.76, "lin", b=B(-5, -8), pel=[0, -2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [turf(0.28 + 0.06 * i, n=10, k=1.1) for i in range(4)] + [cue("drip", 0.28, "torso", (280, 420), till=0.56, every=0.02, n=2, size=300, wet="venom"), cue("breath", 0.62, "head", (100, 380), size=120, way=[1, 0], go=80)], impact=0.42, fx="ward")
    return s.d


def midden_sow():
    """Everything the house let fall went through her. She drags a length of chain by the nose and has a piece of her pen still on. Rules: belly low, snout lower; teats and chain swing. Fault to expect: the boar
    again; she shoves, he tears."""
    s = Foe("midden_sow", dyn={"chain": "hang", "tail": {"g": 0.2, "max": 16.0}, "ear_n": {"g": 0.3, "max": 14.0}, "ear_f": {"g": 0.3, "max": 14.0}, "pen": {"g": 0.0, "max": 3.0}})
    P = lambda s1=0, s2=0, n=0, h=0, j=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, jaw=j), **k)
    REST = dict(P(), **limbs(fn=(0, 0, 0), ff=(0, 0, 0)))
    muck = lambda t, on="floor", at=(330, -10), n=10, k=1.0, way=(1, -0.7): bits(t, on, at, "4c4126", n, k, way)
    s.move("Charge", "charge", 1.8, [K(0.18, "io", b=P(1, 3, 4, 5), pel=[-16, 8]), K(0.34, "io", b=P(2, 6, 7, 6, 6), pel=[-40, 8]), K(0.42, "lin", b=P(2, 6, 8, 6, 6), pel=[-44, 8]), K(0.53, "in", b=P(1, 4, 5, 2, 4), pel=[64, 5]), K(0.57, "snap", b=P(-1, 1, -3, -8, 12), pel=[72, 3]), K(0.72, "lin", b=P(-1, 1, -2, -6, 6), pel=[58, 6]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.46, "floor", size=360, col="6b5f3a"), muck(0.48), *thud(0.532, 380, 13, 13), cue("splash", 0.535, "foe", (0, -60), size=230, wet="venom", way=[1, -0.4]), cue("fume", 0.54, "foe", (0, -50), size=200), muck(0.535, "foe", (0, -20), 14, 1.4)], impact=0.532, fx="crush", big=True, **at_("head", 60, 600))
    s.move("Trample", "trample", 2.0, [K(0.18, "io", b=P(1, 4, 4, 4), pel=[-10, 10]), K(0.34, "io", b=dict(P(-6, -8, -6, 4, 8), **limbs(fn=(-30, 40, 10), ff=(-26, 38, 8))), pel=[-8, 0]), K(0.43, "lin", b=dict(P(-6, -9, -7, 4, 8), **limbs(fn=(-33, 43, 10), ff=(-28, 40, 8))), pel=[-10, 0]), K(0.52, "in", b=dict(P(2, 4, 0, -2), **limbs(fn=(-6, 4, 0), ff=(-4, 4, 0))), pel=[34, 10]), K(0.57, "out", b=P(2, 5, 1, 0), pel=[36, 12]), K(0.66, "io", b=dict(P(1, 4, 3, 2), **limbs(fn=(-16, 24, 6))), pel=[36, 14]), K(0.71, "in", b=dict(P(2, 4, 0, -2), **limbs(fn=(0, 0, 0))), pel=[38, 10]), K(0.96, "io", b=REST, pel=[0, 0])],
        [*thud(0.525, 440, 16, 14), cue("splash", 0.53, "foe", (0, -20), size=260, wet="venom", way=[0.2, -1]), muck(0.525, "foe", (0, -8), 18, 1.6), *thud(0.71, 230, 8, 6), cue("fume", 0.54, "foe", (0, -40), size=190)], impact=0.525, fx="crush", **at_("leg_fn_3", 390, 800))
    s.move("Gore", "gore", 1.7, [K(0.18, "io", b=P(1, 4, 6, 12), pel=[-10, 10]), K(0.34, "io", b=P(1, 5, 9, 20, 10), pel=[-20, 7]), K(0.43, "lin", b=P(1, 5, 9, 22, 12), pel=[-22, 7]), K(0.52, "in", b=P(0, 1, -2, -4, 18), pel=[34, 8]), K(0.55, "snap", b=P(-1, -2, -7, -16, -6), pel=[38, 2]), K(0.62, "snap", b=P(0, 1, -2, -4, -6), pel=[34, 4]), K(0.67, "snap", b=P(-1, -2, -7, -18, -6), pel=[34, 2]), K(0.95, "io", b=REST, pel=[0, 0])],
        [blood(0.53, -60, 200, (0.1, -1)), blood(0.63, -80, 150, (-0.6, -0.7)), cue("drip", 0.56, "jaw", (140, 640), till=0.8, every=0.03, n=2, size=90, wet="blood"), cue("shake", 0.53, size=8), cue("dust", 0.53, "foe", size=200)], impact=0.527, fx="pierce", **at_("jaw", 120, 620))
    s.move("Wallow", "wallow", 2.2, [K(0.18, "io", b=dict(P(2, 6, 4, 4), **limbs(fn=(-20, 40, 14), ff=(-20, 40, 14))), pel=[0, 40]), K(0.30, "io", b=dict(P(-5, 3, 6, 10, 6), **limbs(fn=(-26, 50, 16), ff=(-26, 50, 16))), pel=[0, 70])] + [K(0.40 + 0.09 * i, "io", b=P((4 if i % 2 else -5), (-3 if i % 2 else 4), (8 if i % 2 else -4), (12 if i % 2 else -10), (10 if i % 2 else 2)), pel=[(18 if i % 2 else -18), 72]) for i in range(4)] + [K(0.78, "lin", b=P(0, 2, 2, 4, 4), pel=[0, 66]), K(0.97, "io", b=REST, pel=[0, 0])],
        [cue("splash", 0.28 + 0.09 * i, "floor", ((200 if i % 2 else -200), -10), size=290, wet="venom", way=[(0.7 if i % 2 else -0.7), -1]) for i in range(5)] + [muck(0.30 + 0.12 * i, "floor", (-100 + 100 * i, -8), 12, 1.2, (0, -1)) for i in range(4)] + [cue("fume", 0.34, "floor", (0, -40), till=0.70, every=0.05, size=210, go=40), cue("shake", 0.30, size=3)], impact=0.42, fx="ward")
    for c in s.d.values():      # the snout goes along the floor, not under it
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            for b in ("neck", "head"):
                if k.get("b", {}).get(b, 0) > 0: k["b"][b] = round(k["b"][b] * 0.6, 1)
            for b, most in (("spine_1", 1.0), ("spine_2", 1.5)):      # a few degrees at the loins are a hand's breadth at the shoulder: her belly lay on the floor and her forelegs were gone
                if k.get("b", {}).get(b, 0) > most and k.get("pel", [0, 0])[1] < 30: k["b"][b] = most
    return s.d


def powder_ogre():
    """It eats powder. There is a slow match in the one hand, that it uses on its teeth, and a keg under the other arm. It has been lucky for a long time. Rules: the belly is lit from inside and arrives last; the match
    is always alight. Fault to expect: a giant who punches."""
    s = Foe("powder_ogre", dyn={"belly": {"g": 0.0, "max": 5.0}, "fuse": "hang"})
    F = lambda p, at: s.to(p, "f", at)
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, belly=0, keg=0)
    MOUTH, KEG, GUT = (215, 205), (300, 430), (200, 500)
    glow = lambda t, z=360, h=1.8, f=0.4: cue("light", t, "belly", GUT, size=z, e="fire", hard=h, **{"for": f})
    grains = lambda t, n=8: cue("shards", t, "keg", (215, 470), n=n, col="26221f", hard=0.5, way=(0, 1))
    s.move("Smash", "smash", 1.9, [K(0.16, "io", b=F(B(5, 5), (120, 320)), pel=[0, 10]), K(0.36, "io", b=F(B(-13, -4, belly=-3), (270, 40)), pel=[-14, 4], lean=-4), K(0.46, "lin", b=F(B(-14, -5, belly=-3), (276, 32)), pel=[-15, 4], lean=-4), K(0.555, "heave", b=F(B(17, 8, belly=5), (20, 470)), pel=[22, 20], lean=6), K(0.60, "out", b=F(B(21, 11, belly=7), (40, 520)), pel=[24, 28], lean=6), K(0.67, "lin", b=F(B(20, 10, belly=-4), (42, 520)), pel=[23, 27], lean=5), K(0.76, "lin", b=F(B(19, 9), (44, 520)), pel=[22, 26], lean=5), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [grains(0.36), *thud(0.558, 420, 16, 14), cue("embers", 0.558, "hand_f", n=20, hard=1.3), blood(0.56, -70, 150, (0.3, -1)), grains(0.56, 12)], impact=0.557, fx="crush", big=True, **at_("hand_f", 150, 250))
    s.move("Fiery Belch", "belch", 2.1, [K(0.14, "io", b=B(3, 8, belly=2), pel=[0, 8]), K(0.24, "snap", b=B(-2, 4, belly=-4), pel=[0, 4]), K(0.30, "snap", b=B(0, 8, belly=4), pel=[0, 6]), K(0.40, "io", b=F(B(-11, -12, belly=-3), (130, 330)), pel=[-10, 0], lean=-3), K(0.46, "lin", b=F(B(-12, -13, belly=-3), (130, 330)), pel=[-10, 0], lean=-3), K(0.52, "snap", b=F(B(14, -8, belly=6), (110, 340)), pel=[14, 14], lean=4), K(0.72, "lin", b=F(B(12, -7, belly=3), (112, 340)), pel=[12, 12], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [glow(0.22), glow(0.30, 460), glow(0.40, 620, 2.4), cue("smoke", 0.42, "head", MOUTH, size=70, way=[0.4, -1])] + [cue("flame", round(0.515 + 0.02 * i, 3), "head", (205 - 12 * i, 215), size=130 + 16 * i, way=[1, 0]) for i in range(8)] + [cue("light", 0.52, "head", MOUTH, size=1000, e="fire", hard=3.0, **{"for": 0.5}), send("fire", "head", MOUTH, 0.16, hard=1.5), cue("send", 0.56, "head", MOUTH, what="fire", hard=1.2, **{"for": 0.14}), cue("smoke", 0.56, "head", MOUTH, till=0.72, every=0.03, size=150, way=[1, -0.4], go=170), cue("embers", 0.62, "foe", (0, -60), n=20), cue("flame", 0.625, "foe", (0, -8), size=110), cue("shake", 0.52, size=6, **{"for": 0.5})], impact=0.615, fx="quake", stand=True)
    s.move("Eat Powder", "eat", 2.3, [K(0.20, "io", b=N(B(-2, 6), (250, 440), 14)), K(0.34, "io", b=N(B(-15, -20), (236, 296), 74), pel=[-12, -2]), K(0.70, "lin", b=N(B(-17, -22, belly=2), (234, 288), 82), pel=[-14, -2]), K(0.80, "io", b=N(B(3, 8, belly=5), (250, 470), 8), pel=[0, 8])] + [K(round(0.82 + 0.022 * i, 3), "lin", b=dict(belly=(4 if i % 2 else -2))) for i in range(5)] + [K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("shards", 0.36, "keg", (225, 420), till=0.58, every=0.02, n=4, col="26221f", hard=0.3, way=(0.2, 1)), glow(0.52), glow(0.62, 500, 2.2), glow(0.72, 640, 2.6, 0.6), cue("smoke", 0.70, "head", MOUTH, size=90, way=[0.5, -1], go=70)], impact=0.60, fx="buff", covers=True)
    s.move("Keg Bash", "keg_", 1.9, [K(0.16, "io", b=N(B(-3, 3), (280, 500), 0), pel=[-2, 8]), K(0.36, "io", b=N(B(-12, 5, belly=-3), (440, 400), -10), pel=[-14, 10], lean=-3), K(0.45, "lin", b=N(B(-13, 5, belly=-3), (446, 396), -12), pel=[-15, 10], lean=-3), K(0.545, "in", b=N(B(15, -2, belly=5), (110, 420), 14), pel=[22, 16], lean=6), K(0.60, "out", b=N(B(18, -3, belly=6), (100, 440), 20), pel=[24, 18], lean=6), K(0.74, "lin", b=N(B(17, -3), (102, 440), 18), pel=[22, 17], lean=5), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [grains(0.40), *thud(0.545, 300, 11, 11), bits(0.545, "foe", (0, -90), "5a4330", 14, 1.4), cue("smoke", 0.55, "foe", (0, -90), size=170, col="4a4440"), grains(0.55, 20), cue("sparks", 0.545, "foe", (0, -90), n=12)], impact=0.545, fx="crush", big=True, **at_("keg", 230, 460))
    # it looks at the match, and at the keg. It has never put the two together before
    s.move("The Keg Goes Off", "goes_off", 2.5, [K(0.16, "io", b=F(B(3, 10), (150, 300)), pel=[0, 6]), K(0.30, "io", b=F(N(B(5, 13), (262, 460), 0), (190, 430)), pel=[0, 10]), K(0.40, "lin", b=F(N(B(5, 14), (262, 460), 0), (192, 432)), pel=[0, 10]), K(0.47, "io", b=F(N(B(-6, -8), (180, 480), 0), (110, 300)), pel=[-10, 6], lean=-3), K(0.50, "lin", b=F(N(B(-7, -9), (176, 480), 0), (108, 298)), pel=[-11, 6], lean=-3), K(0.535, "snap", b=F(N(B(-20, -20, belly=-6), (330, 560), 0), (270, 60)), pel=[-40, 14], lean=-8), K(0.70, "lin", b=F(N(B(-15, -8, belly=3), (320, 560), 0), (240, 120)), pel=[-34, 16], lean=-6), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.30, "keg", (215, 460), till=0.50, every=0.02, n=4, hard=0.7), cue("smoke", 0.36, "keg", (215, 440), till=0.50, every=0.04, size=70, way=[0.2, -1]), cue("powder", 0.53, "keg", (200, 480), hard=1.3), cue("light", 0.53, "keg", (200, 480), size=2000, e="fire", hard=5.0, **{"for": 0.4}), cue("shake", 0.53, size=22, **{"for": 0.8}), send("fire", "keg", (180, 470), 0.12, hard=1.8), send("hurl", "keg", (180, 470), 0.13, col="5a4330", n=12, high=60.0, big=1.8, long=2.2), send("along", "floor", (240, 0), 0.13, of="dust", hard=2.0), cue("embers", 0.60, "foe", (0, -60), n=24, hard=1.4), cue("smoke", 0.56, "keg", (230, 420), till=0.78, every=0.02, size=260, way=[0, -1], go=150)], impact=0.598, fx="quake", big=True, stand=True)
    return s.d


def shrine_bearer():
    """A chapel, with a man under it. He is as polite as the weight lets him be. Whatever he means to do, the roof does a moment later. Rules: small steps, bent knees; the bell in the tower speaks when he stops; the
    staff is held by two hands. Fault to expect: a man who could straighten up."""
    s = Foe("shrine_bearer", dyn={"bell": "hang", "rosary": "hang", "skirt": {"g": 0.3, "max": 7.0}}, grips=[{"prop": "staff", "side": "f", "slide": True}])
    N = lambda t, h, at, way=-89, **k: s.to(B(t, h, **k), "n", at, "staff", way)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, shrine=0)
    LAMP, NICHE = (215, 440), (385, 540)
    flick = lambda t, z=420, h=1.8, f=0.5: cue("light", t, "shrine", NICHE, size=z, e="fire", hard=h, **{"for": f})
    tiles = lambda t, n=6: bits(t, "shrine", (440, 330), "6a4e36", n, 0.6, (0, 1))
    # the gas has been waiting for somebody to bring it a light
    s.move("Bless the Gas", "gas", 2.2, [K(0.18, "io", b=N(-3, 6, (222, 660)), pel=[0, 4]), K(0.34, "io", b=N(-6, -4, (216, 610), -96, shrine=-1), pel=[-4, 0]), K(0.42, "lin", b=N(-6, -5, (216, 604), -97, shrine=-1), pel=[-4, 0]), K(0.51, "in", b=N(13, 6, (118, 650), -30, shrine=3), pel=[20, 14], lean=3), K(0.55, "snap", b=N(-9, -9, (196, 640), -76, shrine=-4), pel=[-16, 6], lean=-3), K(0.72, "lin", b=N(-6, -6, (196, 644), -76, shrine=1), pel=[-13, 6], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("smoke", 0.20, "floor", (150, -40), till=0.50, every=0.04, size=150, way=[1, 0], go=80, col="7e8468"), flick(0.36), cue("light", 0.42, "staff", LAMP, size=420, e="fire", hard=2.0, **{"for": 0.4}), cue("flame", 0.51, "staff", LAMP, size=80), send("along", "floor", (250, 0), 0.10, of="fire", hard=1.7), cue("powder", 0.575, "foe", (0, -30), hard=0.6), cue("light", 0.57, "foe", (0, -60), size=1100, e="fire", hard=3.4, **{"for": 0.35}), cue("shake", 0.57, size=13, **{"for": 0.5}), tiles(0.58, 10)], impact=0.572, fx="quake", stand=True)
    s.move("Bless the Powder", "powder_", 2.0, [K(0.20, "io", b=N(-4, -6, (216, 620)), pel=[0, 0]), K(0.34, "lin", b=N(-5, -7, (216, 616)), pel=[0, 0]), K(0.42, "in", b=N(15, 14, (208, 720)), pel=[4, 40]), K(0.76, "lin", b=N(14, 15, (208, 718)), pel=[4, 38]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.42, "floor", (120, 0), size=170, n=5), flick(0.42, 700, 2.2, 1.0), cue("light", 0.43, "staff", LAMP, size=460, e="fire", hard=2.0, **{"for": 0.8}), cue("light", 0.48, "foe", (0, -80), size=420, e="fire", hard=1.6, **{"for": 0.8}), cue("shake", 0.42, size=2.5)], impact=0.46, fx="ward")
    s.move("Holy Smoke", "smoke", 2.1, [K(0.20, "io", b=N(5, 8, (200, 680), shrine=2), pel=[2, 8])] + [K(0.32 + 0.11 * i, "io", b=N((-13 if i % 2 == 0 else 13), 3, (206, 670), -89, shrine=(-6 if i % 2 == 0 else 6)), pel=[(-6 if i % 2 == 0 else 6), 6]) for i in range(4)] + [K(0.76, "lin", b=N(-13, 5, (210, 660), shrine=-6), pel=[-6, 5]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("smoke", 0.28, "shrine", (380, 470), till=0.70, every=0.025, size=150, way=[-0.6, -0.5], go=120, col="cfcabb"), flick(0.32, 460), flick(0.54, 460), cue("smoke", 0.52, "foe", (0, -80), till=0.72, every=0.05, size=130, way=[0, -1], go=50, col="cfcabb")], impact=0.54, fx="heal")
    s.move("Cross-Lamp Staff", "staff_", 1.7, [K(0.16, "io", b=N(-2, 4, (224, 670), -96), pel=[-2, 5]), K(0.36, "io", b=N(-8, 3, (236, 690), -97, shrine=-2), pel=[-12, 6], lean=-2), K(0.44, "lin", b=N(-9, 3, (238, 688), -98, shrine=-2), pel=[-13, 6], lean=-2), K(0.53, "in", b=N(11, 2, (146, 748), -30, shrine=3), pel=[16, 12], lean=3), K(0.58, "out", b=N(13, 3, (140, 762), -14, shrine=4), pel=[17, 14], lean=3), K(0.72, "lin", b=N(12, 2, (142, 762), -15, shrine=1), pel=[16, 13], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("embers", 0.51, "staff", LAMP, n=14, way=[1, 0.4]), cue("embers", 0.532, "foe", (0, -100), n=20), cue("sparks", 0.532, "foe", (0, -100), n=10), cue("light", 0.53, "foe", (0, -100), size=460, e="fire", hard=2.2, **{"for": 0.2}), cue("shake", 0.532, size=5), tiles(0.55)], impact=0.532, fx="melee")
    s.move("Mumbled Blessing", "mumble", 2.2, [K(0.20, "io", b=N(3, 10, (176, 730), -72), pel=[2, 8])] + [K(round(0.28 + 0.045 * i, 3), "io", b=N(4 + (2 if i % 2 else -2), (20 if i % 2 else 11), (150, 748 + (10 if i % 2 else 0)), -62), pel=[8, (24 if i % 2 else 18)]) for i in range(9)] + [K(0.76, "lin", b=N(4, 16, (150, 750), -62), pel=[8, 21]), K(0.97, "io", b=REST, pel=[0, 0])],
        [cue("breath", 0.30, "head", (225, 640), till=0.66, every=0.05, size=80, way=[1, 0], go=110), send("gust", "shrine", NICHE, 0.40, of="smoke", hard=0.9), flick(0.36, 360, 1.4), flick(0.50, 300, 1.0), flick(0.62, 200, 0.8)], impact=0.62, fx="hex_all")
    s.move("Warding Rite", "rite", 2.1, [K(0.18, "io", b=N(-3, -5, (214, 630)), pel=[0, 2]), K(0.30, "io", b=N(-3, 4, (150, 656), -66), pel=[0, 3]), K(0.40, "io", b=N(-4, 4, (190, 640), -46), pel=[-2, 3]), K(0.50, "io", b=N(-9, 4, (176, 700), -22, shrine=-7), pel=[-8, 10]), K(0.76, "lin", b=N(-9, 4, (176, 700), -22, shrine=-7), pel=[-8, 9]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("light", 0.22, "staff", LAMP, size=360, e="fire", hard=1.8, **{"for": 0.5}), cue("light", 0.32, "staff", LAMP, size=360, e="fire", hard=1.8, **{"for": 0.5}), cue("light", 0.50, "foe", (0, -90), size=480, e="fire", hard=2.0, **{"for": 0.8}), flick(0.50, 520), cue("stamp", 0.50, "floor", (120, 0), size=130, n=3)], impact=0.51, fx="buff")
    return s.d


def pyre_knight():
    """He stands beside his shield the way another man stands beside a door. The torch on it burns the wrong colour. Rules: the shield is planted and he moves round it; when it moves, that is the blow. Fault to expect:
    a man who fences behind a buckler."""
    s = Foe("pyre_knight", dyn={"surcoat": {"g": 0.35, "max": 9.0}})
    N = lambda p, at, way: s.to(p, "n", at, "mace", way)
    F = lambda p, at, turn=0: s.to(p, "f", at, turn=turn)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    BRAND, HEAD = (138, 200), (400, 80)
    black = lambda t, on="shield", at=BRAND, till=None, z=90: cue("flame", t, on, at, black=True, till=till, every=0.04, size=z) if till else cue("flame", t, on, at, black=True, size=z)
    s.move("Guard the Pyre", "guard_", 1.9, [K(0.18, "io", b=F(B(-4, -3), (190, 310)), pel=[-2, 2]), K(0.28, "lin", b=F(B(-4, -3), (190, 306)), pel=[-2, 2]), K(0.36, "in", b=F(N(B(6, 2), (404, 350), -104), (186, 330)), pel=[10, 44]), K(0.42, "out", b=F(N(B(5, 1), (406, 346), -106), (188, 326)), pel=[10, 40]), K(0.76, "lin", b=F(N(B(5, 1), (406, 346), -106), (188, 326)), pel=[10, 40]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.36, "floor", (150, 0), size=340, n=11), cue("shake", 0.36, size=6), black(0.36, till=0.62, z=120), cue("light", 0.37, "shield", BRAND, size=620, e="void", hard=2.2, **{"for": 0.7}), cue("embers", 0.36, "shield", BRAND, n=16)], impact=0.39, fx="ward")
    s.move("Black Mace", "mace_", 1.8, [K(0.14, "io", b=F(N(B(4, 4), (330, 200), -80), (172, 338)), pel=[0, 6]), K(0.35, "io", b=F(N(B(-11, -3), (392, 130), -130), (178, 334)), pel=[-10, 4], lean=-3), K(0.44, "lin", b=F(N(B(-12, -3), (394, 126), -136), (178, 334)), pel=[-11, 4], lean=-3), K(0.54, "in", b=F(N(B(6, 2), (126, 216), -8), (148, 322)), pel=[9, 2], lean=2), K(0.59, "out", b=F(N(B(8, 3), (116, 238), 8), (148, 322)), pel=[10, 3], lean=2), K(0.73, "lin", b=F(N(B(8, 3), (118, 238), 7), (148, 322)), pel=[9, 3], lean=2), K(0.84, "io", b=F(N(B(3, 1), (280, 170), -60), (170, 336)), pel=[3, 1], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [black(0.34, "mace", HEAD, 0.56, 70), cue("smoke", 0.50, "mace", HEAD, size=90, col="1a1422"), *thud(0.54, 280, 10, 10), cue("burst", 0.542, "foe", (0, -80), size=150, black=True), blood(0.543, -90, 140, (0.5, -0.8)), black(0.56, "foe", (0, -10), 0.70, 80)], impact=0.54, fx="crush", big=True)
    # it comes up off the ground, and he comes with it
    s.move("Shield Torch", "torch_", 1.8, [K(0.16, "io", b=F(B(3, 5), (186, 326)), pel=[-2, 6]), K(0.34, "io", b=F(B(-7, 4), (206, 316), -4), pel=[-16, 8], lean=-3), K(0.43, "lin", b=F(B(-8, 4), (208, 314), -5), pel=[-18, 8], lean=-3), K(0.52, "in", b=F(B(13, 3), (66, 300), 22), pel=[24, 12], lean=6), K(0.56, "snap", b=F(B(15, 3), (56, 300), 30), pel=[28, 13], lean=7), K(0.70, "lin", b=F(B(13, 2), (62, 312), 24), pel=[24, 12], lean=5), K(0.84, "in", b=F(B(2, 3), (172, 332), 0), pel=[2, 0], lean=0), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.34, "floor", (130, 0), size=190), black(0.50, z=150), *thud(0.523, 260, 9, 9), cue("burst", 0.525, "foe", (0, -110), size=210, black=True), bits(0.523, "foe", (0, -80), "3a332d", 8, 1.1), black(0.54, "foe", (0, -20), 0.70, 110), cue("light", 0.525, "foe", (0, -110), size=640, e="void", hard=2.4, **{"for": 0.3}), cue("stamp", 0.84, "floor", (150, 0), size=200, n=5)], impact=0.523, fx="crush", **at_("shield", 90, 330))
    for c in s.d.values():      # the shield goes with him, a hand above the floor: no long steps
        if isinstance(c, dict) and "keys" in c: c["short"] = 0.4
    return s.d


def faggot_bearer():
    """Nine hundred years of wood on his back and all of it alight. It does not burn him any more. He bends and it goes over his head; that is all he has ever had to do. Rules: the load is higher than he is and goes
    where he leans. Fault to expect: a woodcutter."""
    s = Foe("faggot_bearer", floor_lift=False, dyn={"skirt": {"g": 0.35, "max": 9.0}, "cord_2": {"g": 0.0, "max": 6.0}})
    N = lambda p, at, **k: s.to(p, "n", at, **k)
    F = lambda p, at, **k: s.to(p, "f", at, **k)
    REST = dict(B(), frame=0, load_top=0, upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    TOP, WOOD = (300, 60), (290, 150)
    def black(t, till=None, z=130, on="load_top", at=TOP): return cue("flame", t, on, at, black=True, till=till, every=0.05, size=z) if till else cue("flame", t, on, at, black=True, size=z)
    logs = lambda t, n=8, k=0.9, way=(0.4, 1): bits(t, "load_top", WOOD, "4e3b2a", n, k, way)
    s.move("Tip the Bundles", "tip", 2.1, [K(0.16, "io", b=B(-4, 5, frame=-2, load_top=-2), pel=[-6, 6]), K(0.34, "io", b=B(-10, 6, frame=-4, load_top=-5), pel=[-12, 8], lean=-3), K(0.43, "lin", b=B(-11, 6, frame=-4, load_top=-6), pel=[-13, 8], lean=-3), K(0.53, "in", b=B(33, 14, frame=9, load_top=12), pel=[18, 26], lean=8), K(0.58, "snap", b=B(37, 16, frame=11, load_top=20), pel=[20, 32], lean=9), K(0.74, "lin", b=B(35, 14, frame=10, load_top=14), pel=[18, 30], lean=8), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [black(0.30), black(0.50, 0.70, 170), logs(0.40, 4, 0.5), logs(0.545, 20, 1.6, (1, 0.3)), send("hurl", "load_top", TOP, 0.12, col="4e3b2a", n=9, high=30.0, big=1.8, long=3.0), cue("embers", 0.55, "load_top", TOP, n=30, hard=1.5, way=[1, 0.4]), *thud(0.61, 300, 10, 9), cue("burst", 0.612, "foe", (0, -50), size=170, black=True), black(0.62, 0.74, 110, "foe", (0, -8))], impact=0.61, fx="crush", stand=True, **NO)
    s.move("Shoulder the Load", "load", 1.9, [K(0.20, "io", b=B(12, 10, frame=2), pel=[2, 28]), K(0.32, "lin", b=B(13, 11, frame=2), pel=[2, 32]), K(0.42, "in", b=B(-4, -3, frame=-3, load_top=-4), pel=[-2, -4]), K(0.48, "out", b=B(1, 3, frame=1, load_top=2), pel=[0, 6]), K(0.76, "lin", b=B(1, 3), pel=[0, 5]), K(0.96, "io", b=REST, pel=[0, 0])],
        [logs(0.42, 8, 0.6), cue("embers", 0.42, "load_top", TOP, n=20), black(0.42, 0.66, 150), cue("stamp", 0.48, "floor", (0, 0), size=230, n=6), cue("light", 0.44, "load_top", TOP, size=760, e="void", hard=2.0, **{"for": 0.8}), cue("shake", 0.48, size=3)], impact=0.47, fx="ward")
    # from somewhere in the bundle
    s.move("Hatchet", "hatchet", 1.8, [K(0.18, "io", b=N(B(-2, 6), (330, 380))), K(0.28, "lin", b=N(B(-2, 6), (336, 376))), K(0.40, "io", b=N(B(-10, -2), (320, 260)), pel=[-10, 4], lean=-3), K(0.46, "lin", b=N(B(-11, -2), (324, 254)), pel=[-11, 4], lean=-3), K(0.54, "in", b=N(B(15, 6), (80, 430)), pel=[9, 12], lean=3), K(0.59, "out", b=N(B(18, 8), (84, 470)), pel=[10, 15], lean=3), K(0.73, "lin", b=N(B(17, 7), (86, 468)), pel=[10, 14], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [logs(0.28, 4, 0.5), blood(0.542, -80, 170, (0.5, -0.9)), bits(0.542, "foe", (0, -80), "4e3b2a", 8, 1.0), cue("shake", 0.542, size=6), cue("embers", 0.55, "load_top", TOP, n=12)], impact=0.541, fx="melee", **at_("hand_n", 170, 470))
    return s.d


def ore_hauler():
    """In the harness on his hands and knees, and the load behind him is on fire. He has been told to pull. Rules: everything starts with his feet and ends at the sledge; the chain is tight or it is not. Fault to
    expect: a man who stands up."""
    s = Foe("ore_hauler")
    A = lambda t, h, f=None, n=None, **k: (lambda p: s.to(s.to(p, "f", f), "n", n) if f and n else s.to(p, "f", f) if f else s.to(p, "n", n) if n else p)(B(t, h, **k))
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, sledge=0)
    LOAD = (700, 480)
    coal = lambda t, n=10, k=0.9: [cue("embers", t, "sledge", LOAD, n=n, hard=k), bits(t, "sledge", LOAD, "3a2620", n // 2, k)]
    s.move("Lean into the Harness", "lean", 2.0, [K(0.18, "io", b=A(-4, 6, (220, 520), (190, 604)), pel=[-8, -4], s={"sledge": [0, 0]})] + [k for i, t in enumerate((0.32, 0.46, 0.60)) for k in (K(t - 0.05, "io", b=A(4, -4, (190 - 10 * i, 526), (150, 604)), pel=[6 * i, 8], s={"sledge": [6 * i, 0]}), K(t, "in", b=A(3, -10, (170 - 14 * i, 530), (170, 606)), pel=[14 + 8 * i, 14], s={"sledge": [14 + 10 * i, 0]}))] + [K(0.78, "lin", b=A(3, -9, (146, 530), (170, 606)), pel=[28, 13], s={"sledge": [32, 0]}), K(0.97, "io", b=REST, pel=[0, 0], s={"sledge": [0, 0]})],
        [q for t in (0.32, 0.46, 0.60) for q in (*coal(t, 6, 0.6), cue("dust", t, "floor", (-300, 0), size=170), cue("shake", t, size=2.5))] + [cue("breath", 0.38, "head", (80, 460), size=80, way=[1, 0], go=60), cue("breath", 0.62, "head", (80, 460), size=100, way=[1, 0], go=80)], impact=0.46, fx="buff", top=0.27)
    # the whole of it goes round him on the chain like a stone in a sling
    s.move("Heave the Sledge Round", "heave_", 2.3, [K(0.18, "io", b=A(3, -6, (180, 526), (160, 604), sledge=0), pel=[8, 12], s={"sledge": [14, 0]}), K(0.34, "io", b=A(-12, -2, (240, 500), (210, 590), sledge=-4), pel=[-14, 0], s={"sledge": [-30, 0]}), K(0.42, "lin", b=A(-13, -2, (244, 498), (214, 588), sledge=-5), pel=[-16, 0], s={"sledge": [-34, 0]}), K(0.55, "in", b=A(7, -12, (150, 540), (120, 600), sledge=3), pel=[20, 16], s={"sledge": [70, 0]}), K(0.60, "snap", b=A(8, -13, (146, 542), (116, 602), sledge=6), pel=[22, 18], s={"sledge": [84, 0]}), K(0.74, "lin", b=A(7, -12, (148, 540), (118, 602), sledge=3), pel=[20, 17], s={"sledge": [78, 0]}), K(0.97, "io", b=REST, pel=[0, 0], s={"sledge": [0, 0]})],
        [cue("sparks", 0.45, "sledge", (640, 640), till=0.58, every=0.015, n=6, way=[-1, -0.4]), *coal(0.555, 40, 1.8), cue("dust", 0.55, "floor", (120, 0), size=420), cue("shake", 0.56, size=12, **{"for": 0.5}), send("hurl", "sledge", LOAD, 0.12, col="c8521a", n=9, high=40.0, big=1.5), send("along", "floor", (200, 0), 0.10, of="fire", hard=1.0), *thud(0.625, 270, 9, 6), cue("embers", 0.625, "foe", (0, -50), n=20), cue("flame", 0.63, "foe", (0, -8), size=90)], impact=0.62, fx="quake", stand=True)
    s.move("Shoulder Barge", "barge", 1.6, [K(0.18, "io", b=A(3, -6, (190, 540), (200, 604)), pel=[-8, 14]), K(0.34, "io", b=A(3, -7, (220, 540), (240, 604)), pel=[-18, 22]), K(0.41, "lin", b=A(3, -7, (222, 540), (244, 604)), pel=[-20, 22]), K(0.51, "in", b=A(-10, 6, (110, 470), (90, 590)), pel=[34, -8], s={"sledge": [20, 0]}), K(0.55, "snap", b=A(-4, -8, (120, 480), (96, 596)), pel=[36, -2], s={"sledge": [28, 0]}), K(0.70, "lin", b=A(-3, -5, (130, 490), (110, 600)), pel=[28, 0], s={"sledge": [22, 0]}), K(0.96, "io", b=REST, pel=[0, 0], s={"sledge": [0, 0]})],
        [*thud(0.513, 250, 8, 9), *coal(0.54, 14, 0.9), blood(0.515, -60, 110, (0.9, -0.2))], impact=0.512, fx="crush", **at_("torso", 150, 420))
    return s.d


def jotun_thane():
    """A piece of the old ice that has caught fire inside. It hurts, and he has nobody to blame for it but you. Rules: the hip starts it and the club is still coming when he has finished; ice falls off him and steams.
    Fault to expect: a man in a costume."""
    s = Foe("jotun_thane", dyn={"beard": {"g": 0.35, "max": 12.0}, "kilt": {"g": 0.3, "max": 7.0}, "chain": "hang"})
    N = lambda p, at, way: s.to(p, "n", at, "club", way)
    F = lambda p, at: s.to(p, "f", at)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    HEAD, MAW = (90, 740), (160, 240)
    ice = lambda t, on="torso", at=(400, 200), n=10, k=0.9: [cue("chips", t, on, at, n=n, hard=k, way=[0, 1], spread=1.4), cue("steam", t, on, at, size=110)]
    s.move("Glacier Club", "club", 2.0, [K(0.14, "io", b=N(B(5, 4), (296, 440), 118), pel=[2, 0]), K(0.36, "io", b=N(B(-13, -3), (450, 150), -128), pel=[-16, 4], lean=-4), K(0.46, "lin", b=N(B(-14, -4), (454, 142), -134), pel=[-18, 4], lean=-4), K(0.56, "heave", b=N(B(17, 7), (170, 420), 14), pel=[24, 20], lean=6), K(0.61, "out", b=N(B(21, 9), (186, 470), 36), pel=[26, 28], lean=7), K(0.75, "lin", b=N(B(20, 8), (188, 470), 35), pel=[25, 27], lean=6), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [*ice(0.34), *thud(0.562, 460, 17, 15), cue("chips", 0.562, "foe", (0, -40), n=34, hard=1.8), cue("spikes", 0.565, "foe", (0, 4), size=150, n=7), cue("cold", 0.565, "foe", (0, -40), size=260), cue("embers", 0.56, "torso", (420, 420), n=10)], back=(0.20, 0.52, "n"), impact=0.561, fx="crush", big=True)
    # butt of it on the floor. The floor thinks about it
    s.move("Quake", "quake_", 2.2, [K(0.18, "io", b=N(B(3, 3), (290, 420), 110), pel=[0, 6]), K(0.36, "io", b=N(F(B(-9, -8), (150, 480)), (318, 330), 96), pel=[-4, -6], lean=-2), K(0.46, "lin", b=N(F(B(-10, -9), (150, 478)), (318, 324), 96), pel=[-4, -7], lean=-2), K(0.54, "in", b=N(F(B(13, 11), (130, 460)), (210, 440), 84), pel=[8, 34], lean=3), K(0.58, "out", b=N(F(B(14, 12), (130, 466)), (210, 446), 84), pel=[8, 38], lean=3), K(0.75, "lin", b=N(F(B(13, 10), (130, 464)), (210, 446), 84), pel=[8, 36], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("stamp", 0.542, "floor", (170, 0), size=900, n=34, hard=1.6), cue("shake", 0.542, size=19, **{"for": 0.8}), *ice(0.545, n=24, k=1.3), send("along", "floor", (240, 0), 0.20, of="ice", hard=1.4), send("along", "floor", (240, 0), 0.22, of="dust", hard=1.6), cue("spikes", 0.635, "foe", (0, 4), size=130, n=6), cue("light", 0.55, "torso", (380, 420), size=700, e="fire", hard=2.0, **{"for": 0.5})], impact=0.63, fx="quake", big=True, stand=True)
    s.move("Roar of the Thane", "roar", 2.3, [K(0.18, "io", b=N(B(6, 9), (330, 440), 116), pel=[0, 4]), K(0.38, "io", b=F(N(B(-12, -14), (420, 430), 120), (190, 500)), pel=[-10, 0], lean=-3), K(0.45, "lin", b=F(N(B(-13, -15), (424, 426), 120), (192, 498)), pel=[-11, 0], lean=-3), K(0.52, "snap", b=F(N(B(13, -6), (320, 470), 110), (60, 430)), pel=[14, 6], lean=4), K(0.76, "lin", b=F(N(B(11, -5), (320, 470), 110), (64, 432)), pel=[12, 13], lean=3), K(0.96, "io", b=dict(REST), pel=[0, 0], lean=0)] + [K(round(0.54 + 0.022 * i, 3), "lin", b=dict(head=(-9 if i % 2 else -4))) for i in range(10)],
        [cue("steam", 0.515, "head", MAW, till=0.74, every=0.01, size=190, way=[1, 0.05], go=420), cue("cold", 0.52, "head", MAW, till=0.70, every=0.03, size=170, way=[1, 0.1], go=300), send("gust", "head", MAW, 0.24, of="cold", hard=2.0), *ice(0.52, n=26, k=1.4), cue("shake", 0.52, size=9, **{"for": 0.9}), cue("light", 0.52, "torso", (380, 420), size=800, e="fire", hard=2.2, **{"for": 0.8})], impact=0.63, fx="hex_all", big=True)
    s.move("Brace", "brace", 2.0, [K(0.20, "io", b=N(B(-3, -3), (280, 420), 110), pel=[0, -2]), K(0.36, "in", b=F(N(B(9, 9), (236, 404), 6), (120, 520)), pel=[4, 34]), K(0.41, "out", b=F(N(B(8, 8), (238, 398), 4), (122, 516)), pel=[4, 30]), K(0.76, "lin", b=F(N(B(8, 7), (238, 400), 4), (122, 518)), pel=[4, 30]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.36, "floor", (0, 0), size=460, n=12), cue("shake", 0.36, size=6)] + [cue("spikes", 0.37 + 0.03 * i, "floor", (190 - 95 * i, 4), size=130, n=6) for i in range(5)] + [cue("cold", 0.38, "floor", (0, -60), till=0.60, every=0.04, size=190, go=40), cue("light", 0.42, "torso", (380, 420), size=560, e="fire", hard=2.0, **{"for": 0.9})], impact=0.42, fx="ward")
    return s.d


def ox(key, extra, dyn):
    s = Foe(key, dyn=dyn)
    P = lambda s1=0, s2=0, n=0, h=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h), **k)
    REST = dict(P(), **limbs(fn=(0, 0, 0), ff=(0, 0, 0), hn=(0, 0, 0), hf=(0, 0, 0)), **{b: 0 for b in extra})
    return s, P, REST


def musk_ox():
    """The herd burned under him and he has been standing over where they were. He gives you his forehead, which is a wall. Rules: the hair moves with the ground, not with him; steam at the nose before he goes. Fault
    to expect: a bull at a fair."""
    s, P, REST = ox("musk_ox", (), {"chain": "hang", "trace": {"g": 0.3, "max": 10.0}, "tail": {"g": 0.2, "max": 10.0}, "yoke": {"g": 0.0, "max": 3.0}})
    NOSE, BOSS = (70, 560), (180, 380)
    ice = lambda t, n=12, on="spine_2", at=(480, 420): cue("chips", t, on, at, n=n, hard=0.8, way=[0, 1], spread=1.5)
    snort = lambda t: cue("steam", t, "head", NOSE, size=110, way=[1, 0.3], go=110)
    s.move("Horn-Boss Charge", "charge", 1.8, [K(0.14, "io", b=dict(P(0, 2, 6, 8), **limbs(fn=(-20, 34, 8))), pel=[-8, 4]), K(0.20, "in", b=dict(P(0, 3, 8, 10), **limbs(fn=(14, -4, 0))), pel=[-14, 8]), K(0.34, "io", b=dict(P(1, 4, 11, 17), **limbs(fn=(0, 0, 0))), pel=[-40, 14]), K(0.42, "lin", b=P(1, 4, 12, 18), pel=[-44, 14]), K(0.53, "in", b=P(1, 5, 12, 16), pel=[62, 12]), K(0.56, "snap", b=P(-2, 0, 2, 2), pel=[70, 4]), K(0.72, "lin", b=P(-1, 0, 2, 2), pel=[58, 4]), K(0.96, "io", b=REST, pel=[0, 0])],
        [snort(0.16), snort(0.34), cue("dust", 0.20, "floor", (100, 0), size=170), cue("dust", 0.48, "floor", size=380), *thud(0.532, 420, 14, 15), ice(0.535, 30), cue("sparks", 0.532, "foe", (0, -90), n=16), cue("embers", 0.535, "spine_2", (480, 580), n=14)], impact=0.532, fx="crush", big=True, **at_("head", 130, 440))
    # he was never alone in it
    s.move("Stampede", "stampede", 2.0, [K(0.16, "io", b=P(0, 3, 6, 8), pel=[-14, 6]), K(0.30, "lin", b=P(1, 4, 8, 10), pel=[-26, 10])] + [k for i, t in enumerate((0.38, 0.45, 0.52, 0.59)) for k in (K(t, "in", b=dict(P(*((3, 5, 9, 12) if i % 2 else (-7, -4, -6, -2))), **(limbs(fn=(-4, 2, 0), ff=(-14, 20, 6)) if i % 2 else limbs(fn=(-22, 26, 8), ff=(-4, 2, 0)))), pel=[-6 + 22 * i, 10 if i % 2 else 0]),)] + [K(0.74, "lin", b=P(0, 3, 6, 8), pel=[56, 8]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.38, 0.45, 0.52, 0.59)) for q in (cue("stamp", t, "foe", (-40 + 30 * i, 0), size=210 + 30 * i, n=8), cue("shake", t, size=5 + 2 * i))] + [cue("dust", 0.40, "floor", (0, 0), till=0.62, every=0.03, size=380), snort(0.30), snort(0.62), ice(0.52, 24), cue("smoke", 0.46, "floor", (-80, -90), till=0.62, every=0.04, size=220, col="8a8078", way=[1, 0], go=260)], impact=0.52, fx="crush", **at_("leg_fn_3", 384, 800))
    s.move("Close the Herd", "herd", 2.0, [K(0.20, "io", b=P(0, -2, -5, -4), pel=[0, 0]), K(0.38, "io", b=P(1, 3, 7, 12), pel=[26, 8]), K(0.44, "in", b=dict(P(1, 4, 9, 15), **limbs(fn=(4, 0, 0))), pel=[30, 14]), K(0.78, "lin", b=P(1, 4, 9, 15), pel=[30, 13]), K(0.97, "io", b=REST, pel=[0, 0])],
        [snort(0.28), snort(0.60), cue("stamp", 0.44, "floor", (110, 0), size=300, n=9), cue("shake", 0.44, size=4), ice(0.44, 14), cue("cold", 0.46, "floor", (0, -60), till=0.66, every=0.05, size=240, go=30)], impact=0.45, fx="ward")
    s.move("Shake the Ice", "shake", 2.2, [K(0.16, "io", b=P(1, 3, 8, 8), pel=[0, 12])] + [K(round(0.22 + 0.026 * i, 3), "lin", b=P((2 if i % 2 else -2), (3 if i % 2 else -3), (7 if i % 2 else -7), (12 if i % 2 else -12)), pel=[0, 8]) for i in range(12)] + [K(0.56, "snap", b=P(-1, -3, -10, -12), pel=[0, -2]), K(0.76, "lin", b=P(-1, -3, -9, -10), pel=[0, -2]), K(0.97, "io", b=REST, pel=[0, 0])],
        [ice(round(0.24 + 0.05 * i, 3), 22, on, at) for i, (on, at) in enumerate((("spine_2", (420, 300)), ("spine_1", (760, 300)), ("neck", (240, 460)), ("spine_1", (900, 380)), ("spine_2", (520, 380)), ("neck", (220, 420))))] + [cue("cold", 0.28, "spine_2", (420, 400), till=0.60, every=0.02, size=220, way=[1, 0], go=240), send("gust", "spine_2", (330, 420), 0.32, of="cold", hard=1.8), send("hurl", "spine_2", (330, 320), 0.30, col="d5e6ef", n=12, high=70.0, big=0.9), snort(0.56), cue("shake", 0.24, size=3, **{"for": 0.8})], impact=0.62, fx="hex_all")
    return s.d


def gin_ox():
    """Forty years in a circle, blind, with a beam on his neck. He does not know the dome has stopped. If you are on the circle you are in the way. Rules: one foot, and one foot; the bell gives the time. Fault to
    expect: rage. He has none."""
    s, P, REST = ox("gin_ox", ("beam",), {"bell": "plumb", "tail": {"g": 0.2, "max": 8.0}, "blanket": {"g": 0.0, "max": 3.0}, "yoke": {"g": 0.0, "max": 2.0}})
    BELL = (300, 580)
    ding = lambda t, k=1.0: [cue("light", t, "bell", BELL, size=220, e="fire", hard=1.0 * k, **{"for": 0.25}), cue("shake", t, size=1.5 * k)]
    s.move("Head-Down Shove", "shove", 2.0, [K(0.16, "io", b=P(0, 3, 8, 12), pel=[-10, 6]), K(0.32, "io", b=P(1, 5, 12, 20), pel=[-28, 12]), K(0.42, "lin", b=P(1, 5, 12, 21), pel=[-32, 12]), K(0.50, "in", b=P(1, 4, 8, 12), pel=[40, 8]), K(0.60, "out", b=P(-1, 0, -4, -4), pel=[62, 2]), K(0.76, "lin", b=P(-1, 0, -4, -3), pel=[66, 2]), K(0.97, "io", b=REST, pel=[0, 0])],
        [*ding(0.32), *thud(0.492, 330, 11, 9), cue("dust", 0.52, "foe", till=0.72, every=0.05, size=240), cue("dust", 0.58, "floor", (100, 0), size=200), cue("dust", 0.68, "floor", (100, 0), size=200)], impact=0.491, fx="crush", big=True, **at_("head", 140, 400))
    s.move("Trudge the Circle", "trudge", 2.2, [K(0.14, "io", b=P(0, 2, 5, 6), pel=[-6, 4])] + [K(t, "io", b=dict(P((1 if i % 2 else -1), 3, (8 if i % 2 else 5), 9, beam=(3 if i % 2 else -3)), **(limbs(fn=(-20, 32, 8), ff=(6, 0, 0)) if i % 2 == 0 else limbs(fn=(4, 0, 0), ff=(-20, 32, 8)))), pel=[-10 + 16 * i, (2 if i % 2 else 9)]) for i, t in enumerate((0.24, 0.34, 0.44))] + [K(0.54, "in", b=dict(P(1, 5, 10, 10, beam=9), **limbs(fn=(0, 0, 0), ff=(0, 0, 0))), pel=[52, 16]), K(0.60, "io", b=P(0, 4, 8, 8, beam=5), pel=[54, 12]), K(0.76, "lin", b=P(0, 3, 6, 7), pel=[50, 10]), K(0.97, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.24, 0.34, 0.44)) for q in (*ding(t, 0.8), cue("dust", t, "floor", (100, 0), size=150))] + [*ding(0.54, 2.0), *thud(0.542, 400, 14, 12), bits(0.542, "beam", (700, 700), "6a5138", 9, 1.0)], impact=0.54, fx="crush", **at_("leg_fn_3", 350, 810))
    s.move("Horn Hook", "hook", 1.8, [K(0.18, "io", b=P(0, 3, 7, 14), pel=[-8, 8]), K(0.34, "io", b=P(1, 5, 11, 26), pel=[-18, 14]), K(0.43, "lin", b=P(1, 5, 11, 28), pel=[-20, 14]), K(0.53, "in", b=P(0, 1, 2, 10), pel=[36, 6]), K(0.565, "snap", b=P(-2, -3, -10, -18), pel=[40, -2]), K(0.72, "lin", b=P(-2, -3, -8, -14), pel=[34, -1]), K(0.96, "io", b=REST, pel=[0, 0])],
        [*ding(0.34), blood(0.545, -90, 220, (0.1, -1)), blood(0.57, -140, 150, (-0.3, -1)), *ding(0.56, 2.0), cue("shake", 0.545, size=9), cue("dust", 0.545, "foe", size=200)], impact=0.543, fx="pierce", big=True, **at_("head", 110, 180))
    s.move("Keep Walking", "walk", 2.4, [K(0.10, "io", b=P(0, 1, 3, 4), pel=[0, 3])] + [K(round(0.18 + 0.10 * i, 3), "io", b=P((1 if i % 2 else -1), (2 if i % 2 else 0), (9 if i % 2 else 1), (9 if i % 2 else 2), beam=(3 if i % 2 else -3)), pel=[0, (1 if i % 2 else 10)], off=[13 * (i + 1), 0]) for i in range(6)] + [K(0.76, "lin", b=P(0, 2, 4, 5), pel=[0, 4], off=[80, 0]), K(0.97, "io", b=REST, pel=[0, 0], off=[0, 0])],
        [q for i in range(6) for q in (*ding(round(0.18 + 0.10 * i, 3), 0.7), cue("dust", round(0.25 + 0.10 * i, 3), "floor", (90, 0), size=130))], impact=0.52, fx="heal", top=0.22, feet={"leg_fn_1": [[0.14 + 0.20 * i, 0.24 + 0.20 * i, 30, -46] for i in range(3)], "leg_hf_1": [[0.14 + 0.20 * i, 0.24 + 0.20 * i, 30, -40] for i in range(3)], "leg_ff_1": [[0.24 + 0.20 * i, 0.34 + 0.20 * i, 30, -46] for i in range(3)], "leg_hn_1": [[0.24 + 0.20 * i, 0.34 + 0.20 * i, 30, -40] for i in range(3)]})
    return s.d


def skywreck_knight():
    """The armour ran in the fall and set. He is inside it, or some of him is. Every movement he makes breaks something that had healed. Rules: joints crack before they turn; gold and violet at the seams. Fault to
    expect: a knight."""
    IN = ["lance_"]
    s = Foe("skywreck_knight", dyn={"tassets": {"g": 0.2, "max": 5.0}}, grips=[{"prop": "lance", "side": "f", "at": [170, 350], "slide": True, "in": IN}])
    N = lambda p, at, way: s.to(p, "n", at, "lance", way)
    F = lambda p, at: s.to(p, "f", at)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    SEAMS = [((150, 170), (250, 250)), ((210, 300), (330, 200)), ((330, 120), (420, 330)), ((120, 280), (240, 330))]
    seam = lambda t0, t1, n: [cue("arc", round(t0 + (t1 - t0) * i / n, 3), "torso", SEAMS[i % 4][0], to=list(SEAMS[i % 4][1]), to_on="torso") for i in range(n)]
    gold = lambda t, n=7, k=0.8, on="torso", at=(260, 260): bits(t, on, at, "b98a34", n, k)
    s.move("Aegis", "aegis", 2.0, [K(0.18, "io", b=B(3, 6), pel=[0, 8]), K(0.26, "snap", b=B(-2, 2), pel=[0, 4]), K(0.36, "io", b=F(B(-6, -7), (134, 300)), pel=[-4, 0]), K(0.44, "in", b=F(B(2, 2), (112, 290)), pel=[2, 10]), K(0.76, "lin", b=F(B(2, 2), (112, 291)), pel=[2, 10]), K(0.96, "io", b=REST, pel=[0, 0])],
        [gold(0.26, 5, 0.5), gold(0.36, 6, 0.6), *seam(0.28, 0.62, 7), cue("light", 0.44, "hand_f", size=720, e="lightning", hard=2.4, **{"for": 0.8}), cue("light", 0.46, "foe", (0, -90), size=420, e="lightning", hard=1.6, **{"for": 0.7}), cue("stamp", 0.44, "floor", (0, 0), size=240, n=6)], impact=0.45, fx="ward")
    s.move("Lance Charge", "lance_", 1.8, [K(0.16, "io", b=N(B(3, 4), (236, 350), -4), pel=[-4, 10]), K(0.34, "io", b=N(B(-9, 5), (330, 340), 1), pel=[-18, 12], lean=-3), K(0.43, "lin", b=N(B(-10, 5), (336, 340), 1), pel=[-20, 12], lean=-3), K(0.52, "in", b=N(B(12, -5), (170, 330), 2), pel=[26, 14], lean=6), K(0.56, "snap", b=N(B(14, -6), (156, 332), 2), pel=[30, 15], lean=7), K(0.72, "lin", b=N(B(12, -5), (164, 334), 3), pel=[26, 14], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [gold(0.30, 5, 0.5), *seam(0.24, 0.44, 4), cue("dust", 0.46, "floor", size=250), cue("arc", 0.52, "lance", (30, 350), to=[150, 340], to_on="lance"), cue("sparks", 0.523, "foe", (0, -80), n=24, hard=1.4), cue("light", 0.523, "foe", (0, -80), size=760, e="lightning", hard=3.0, **{"for": 0.25}), *thud(0.523, 230, 7, 9), gold(0.53, 8, 1.1, "foe", (0, -80))], impact=0.522, fx="pierce", big=True)
    # he falls on you. It is how he got here
    s.move("Fused Shell", "fused", 1.8, [K(0.16, "io", b=B(5, 6), pel=[-6, 12]), K(0.32, "io", b=F(N(B(-8, -4), (290, 330), -8), (180, 330)), pel=[-14, -6], lean=-4), K(0.40, "lin", b=F(N(B(-9, -4), (292, 328), -8), (182, 328)), pel=[-15, -7], lean=-4), K(0.52, "in", b=F(N(B(26, 12), (240, 370), 20), (120, 380)), pel=[32, 26], lean=12), K(0.56, "out", b=F(N(B(28, 13), (242, 372), 22), (122, 384)), pel=[34, 34], lean=13), K(0.70, "lin", b=F(N(B(26, 12), (242, 372), 22), (122, 384)), pel=[32, 32], lean=12), K(0.80, "io", b=B(8, 5), pel=[10, 14], lean=4), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [gold(0.28, 6, 0.6), *seam(0.20, 0.52, 6), *thud(0.523, 360, 13, 13), gold(0.525, 26, 1.7), cue("sparks", 0.523, "foe", (0, -80), n=22), cue("light", 0.523, "torso", (240, 240), size=900, e="lightning", hard=3.0, **{"for": 0.25}), gold(0.80, 5, 0.5)], impact=0.522, fx="crush", big=True, **at_("torso", 170, 280))
    return s.d


def college_tortoise():
    """It was here before the college. It is in no hurry; you are the one who will not be here. Rules: nothing at speed except the last inch of the bite. Fault to expect: a comic."""
    s = Foe("college_tortoise")
    LG = ("fn", "ff", "hn", "hf")
    P = lambda sh=0, n=0, h=0, t=0, legs=(0, 0), **k: dict(dict(shell=sh, neck=n, head=h, tail=t), **{f"leg_{w}_{i + 1}": legs[i] for w in LG for i in (0, 1)}, **k)
    REST, O = P(), {"neck": [0, 0], "shell": [0, 0], "head": [0, 0]}
    S = lambda n=0, y=0, h=0: {"neck": [n, 0], "shell": [0, y], "head": [h, 0]}
    s.move("Slow Crushing Bite", "bite", 2.3, [K(0.20, "io", b=P(0, -4, -3), s=S(6, -4)), K(0.38, "io", b=P(-1, -10, -8), s=S(14, -6)), K(0.50, "lin", b=P(-1, -12, -10), s=S(18, -6)), K(0.545, "snap", b=P(1, 6, 9), s=S(34, 0, 8)), K(0.70, "lin", b=P(1, 5, 8), s=S(32, 0, 8)), K(0.76, "snap", b=P(0, 1, 12), s=S(24, 0, 6)), K(0.96, "io", b=REST, s=O)],
        [cue("shards", 0.547, "foe", (0, -40), n=10, col="8b8f92", hard=1.1), blood(0.547, -40, 150, (-0.6, -0.7)), cue("shake", 0.547, size=9), cue("dust", 0.55, "foe", size=170), blood(0.76, -40, 90, (-0.8, -0.3)), cue("breath", 0.42, "head", (24, 390), size=50, way=[1, 0], go=30)], impact=0.546, fx="crush", big=True, **at_("head", 20, 395))
    s.move("Into the Shell", "in_", 1.7, [K(0.12, "io", b=P(0, -3, -2), s=S(4, -2)), K(0.24, "in", b=P(0, 4, 3, 10, (0, 0)), s=S(-84, 1, -10)), K(0.29, "out", b=P(0, 4, 3, 10, (0, 0)), s=S(-84, 2, -10)), K(0.76, "lin", b=P(0, 4, 3, 10, (0, 0)), s=S(-84, 2, -10)), K(0.96, "io", b=REST, s=O)],
        [cue("stamp", 0.25, "floor", (0, 0), size=260, n=8), cue("shake", 0.25, size=4), cue("chips", 0.25, "shell", (220, 290), n=9, hard=0.6)], impact=0.30, fx="ward", z=[[0.17, 0.90, {"12_head": 6.5}]])
    # it looks at you. After a time you understand that it is still looking
    s.move("The Long Pause", "pause", 3.0, [K(0.24, "io", b=P(0, -7, -4), s=S(10, -2)), K(0.70, "lin", b=P(0, -7, -4), s=S(10, -2)), K(0.76, "io", b=P(0, -6, 4), s=S(10, -2)), K(0.84, "lin", b=P(0, -6, 4), s=S(10, -2)), K(0.98, "io", b=REST, s=O)], [cue("light", 0.44, "head", (40, 380), size=130, e="lightning", hard=1.0, **{"for": 0.8}), cue("breath", 0.76, "head", (24, 390), size=60, way=[1, 0], go=30)], impact=0.50, fx="ward")
    return s.d


def speculum_bearer():
    """He carries a mirror three men across and cannot see past it. He turns it and the light goes where he turns. Rules: the glass has all the weight and he is a bracket under it; the light finds you before he does.
    Fault to expect: a man with a hat."""
    s = Foe("speculum_bearer", dyn={"cloth": "plumb", "bag": "plumb"})
    P = lambda t, h, sp=0, **k: B(t, h, speculum=sp, **k)
    REST = dict(B(), speculum=0, upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    GLASS, RIM = (430, 200), (215, 110)
    ice = lambda t, n=8: cue("chips", t, "speculum", (440, 330), n=n, hard=0.7, way=[0, 1], spread=1.5)
    s.move("Mirror Wall", "wall", 2.1, [K(0.16, "io", b=P(-4, 5, 6), pel=[-4, 12]), K(0.40, "in", b=P(8, 4, 84), pel=[-6, 20], s={"speculum": [262, 92]}), K(0.45, "out", b=P(8, 4, 80), pel=[-6, 20], s={"speculum": [264, 92]}), K(0.77, "lin", b=P(9, 6, 80), pel=[-6, 22], s={"speculum": [264, 92]}), K(0.97, "io", b=REST, pel=[0, 0], s={"speculum": [0, 0]})],
        [ice(0.40, 16), cue("stamp", 0.41, "floor", (130, 0), size=330, n=9), cue("shake", 0.41, size=5), cue("light", 0.46, "speculum", GLASS, size=900, e="frost", hard=2.2, **{"for": 0.8})], z=[[0.24, 0.90, {"@speculum": 90, "@cloth": 90.5, "@bag": 89.5}]], impact=0.45, fx="ward")
    s.move("Edge-First", "edge_first", 1.8, [K(0.18, "io", b=P(-3, 5, 4), pel=[-6, 10]), K(0.34, "io", b=P(-8, 6, 9), pel=[-18, 14], lean=-2), K(0.38, "lin", b=P(-9, 6, 10), pel=[-20, 14], lean=-2), K(0.53, "io", b=P(15, 4, 17), pel=[28, 16], lean=6, s={"speculum": [30, 10]}), K(0.57, "snap", b=P(17, 4, 21), pel=[30, 20], lean=7, s={"speculum": [36, 20]}), K(0.72, "lin", b=P(15, 4, 17), pel=[27, 18], lean=6, s={"speculum": [32, 14]}), K(0.96, "io", b=REST, pel=[0, 0], lean=0, s={"speculum": [0, 0]})],
        [ice(0.30, 6), *thud(0.532, 260, 9, 10), ice(0.535, 24), cue("sparks", 0.532, "foe", (0, -110), n=14), blood(0.533, -110, 150, (0.8, -0.4))], impact=0.531, fx="crush", big=True, **at_("speculum", 215, 130))
    # it takes him some time to find you with it
    s.move("The Mirror Flashes", "flash", 2.1, [K(0.18, "io", b=P(3, 4, -6), pel=[0, 8]), K(0.30, "io", b=P(-2, -2, 7), pel=[-2, 5]), K(0.40, "io", b=P(5, 5, 1), pel=[2, 9]), K(0.48, "lin", b=P(5, 5, 2), pel=[2, 9]), K(0.52, "snap", b=P(-13, -8, -16), pel=[-10, -6]), K(0.72, "lin", b=P(-13, -8, -16), pel=[-10, -6]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("light", 0.22, "floor", (200, -20), size=300, e="frost", hard=1.4, **{"for": 0.3}), cue("light", 0.32, "floor", (330, -40), size=300, e="frost", hard=1.4, **{"for": 0.3}), cue("light", 0.42, "foe", (0, -100), size=300, e="frost", hard=1.6, **{"for": 0.3}), cue("light", 0.52, "speculum", GLASS, size=1500, e="lightning", hard=4.0, **{"for": 0.35}), send("lightning", "speculum", GLASS, 0.04, hard=1.1), cue("light", 0.55, "foe", (0, -120), size=800, e="frost", hard=3.0, **{"for": 0.5}), cue("smoke", 0.58, "foe", (0, -120), size=100, col="cfd8dc"), ice(0.52, 12), cue("shake", 0.55, size=4)], impact=0.55, fx="hex", stand=True, **NO)
    return s.d


# ================================================================== swift: gone before the sound of it
def hound(key, **extra):
    """A four-legged runner: spine, neck, head, jaw and legs."""
    s = Foe(key, **extra)
    P = lambda s1=0, s2=0, n=0, h=0, j=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, jaw=j), **k)
    REST = dict(P(), **limbs(fn=(0, 0, 0), ff=(0, 0, 0), hn=(0, 0, 0), hf=(0, 0, 0)))
    CROUCH = limbs(fn=(-24, 38, 14), ff=(-24, 38, 14), hn=(-12, 20, -8), hf=(-12, 20, -8))
    FLY = limbs(fn=(-58, 20, -10), ff=(-46, 14, -6), hn=(34, -14, 10), hf=(26, -10, 8))
    return s, P, REST, CROUCH, FLY


def lapdog():
    """It weighs less than its collar and is under the impression that it is a wolf. Rules: all four feet leave the ground to bark; it never lets go of its own accord. Fault to expect: a dignified dog."""
    s = Foe("lapdog", dyn={"lead": "cloth"})
    P = lambda b=0, n=0, h=0, j=0, t=0, e=0, **k: dict(dict(body=b, neck=n, head=h, jaw=j, tail=t, ear_n=e, ear_f=e), **k)
    REST, O = P(), {"body": [0, 0]}
    MAW = (84, 400)
    hop = lambda y, x=0: {"body": [x, -y]}
    s.move("Ankle Bite", "ankle", 1.3, [K(0.16, "io", b=P(0, 8, 6, 0, -10, 10), s=hop(4, -8)), K(0.36, "lin", b=P(0, 11, 6, 0, -14, 14), s=hop(5, -12)), K(0.46, "snap", b=P(-4, 4, 6, 26, 14, -20), s=hop(12, 5)), K(0.49, "snap", b=P(0, 8, 8, -4, 14, -16), s=hop(0, 6))] + [K(round(0.53 + 0.035 * i, 3), "lin", b=P((3 if i % 2 else -3), (14 if i % 2 else -8), (10 if i % 2 else -10), -4, (18 if i % 2 else -18), (12 if i % 2 else -12)), s=hop(0, 5)) for i in range(7)] + [K(0.95, "io", b=REST, s=O)],
        [blood(0.49, -16, 90, (0.6, -0.6)), blood(0.60, -16, 60, (-0.6, -0.6)), blood(0.70, -16, 60, (0.6, -0.6)), cue("dust", 0.50, "foe", size=90)], impact=0.485, fx="pierce", **at_("jaw", 78, 404))
    BARK = [k for i, t in enumerate((0.20, 0.30, 0.40, 0.52, 0.60)) for k in (K(t - 0.035, "io", b=P(2, 4, 6, 0, 8, 6), s=hop(7)), K(t, "snap", b=P(-5, -10, -14, 28, -12, -18), s=hop(16 + 3 * i, 8)), K(t + 0.035, "io", b=P(1, 2, 2, 4, 6, 4), s=hop(0, 2)))]
    s.move("Barking Fit", "bark", 1.7, BARK + [K(0.76, "lin", b=P(1, 4, 6, 6, 8, 6), s=hop(7)), K(0.95, "io", b=REST, s=O)],
        [q for t in (0.20, 0.30, 0.40, 0.52, 0.60) for q in (cue("breath", t, "head", MAW, size=46, way=[1, -0.2], go=90, **{"for": 0.5}), cue("chips", t, "head", MAW, n=3, hard=0.5, way=[1, -0.3]))] + [cue("dust", 0.56, "floor", size=90)], impact=0.52, fx="hex", stand=True, top=0.13)
    s.move("Her Dog", "hers", 1.7, [K(0.14, "io", b=P(2, 2, 0, 0, 10), s=hop(7)), K(0.24, "snap", b=P(-4, -14, -10, 8, 26, -14), s=hop(10, 6)), K(0.30, "io", b=P(1, -12, -8, 6, 26, -12), s=hop(0, 6))] + [K(round(0.34 + 0.04 * i, 3), "lin", b=P(1, -12, -8, (12 if i % 2 else 4), (24 if i % 2 else 30), -12), s=hop(0, 6)) for i in range(11)] + [K(0.95, "io", b=REST, s=O)], [cue("breath", 0.34, "head", MAW, till=0.7, every=0.09, size=36, way=[1, 0], go=40, **{"for": 0.5}), cue("dust", 0.30, "floor", size=80)], impact=0.34, fx="ward")
    return s.d


def eelkin():
    """An eel that got hold of a man and wore him in. Rules: it goes flat first; the wave starts at the hips and is at the teeth when they arrive; then it hangs on and turns. Fault to expect: a lizard."""
    s = Foe("eelkin")
    P = lambda p=0, sp=0, n=0, h=0, j=0, **k: dict(dict(pelvis=p, spine_1=sp, neck=n, head=h, jaw=j), **k)
    REST, O = dict(P(), **limbs(fn=(0, 0, 0), ff=(0, 0, 0), hn=(0, 0, 0), hf=(0, 0, 0))), {"pelvis": [0, 0]}
    MAW = (40, 410)
    S = lambda x, y: {"pelvis": [x, y]}
    wet = lambda t, z=90, on="floor", at=(40, -6): cue("splash", t, on, at, size=z, way=[1, -0.6])
    ROLL = [K(round(0.545 + 0.045 * i, 3), "lin", b=P((6 if i % 2 else -6), (-9 if i % 2 else 9), (14 if i % 2 else -14), (22 if i % 2 else -22), -6), s=S(40, (-6 if i % 2 else 2))) for i in range(6)]
    s.move("Latching Bite", "latch", 1.6, [K(0.18, "io", b=P(2, -4, 4, 4), s=S(-12, 6)), K(0.36, "io", b=P(5, -10, 10, 6, 6), s=S(-26, 9)), K(0.42, "lin", b=P(5, -11, 11, 6, 6), s=S(-28, 10)), K(0.47, "in", b=dict(P(-6, 4, -8, -10, 34), **limbs(fn=(-40, 20, 0), ff=(-34, 16, 0))), s=S(28, -26)), K(0.50, "snap", b=P(-4, 6, 2, 6, -6), s=S(40, -10))] + ROLL + [K(0.95, "io", b=REST, s=O)],
        [wet(0.44), blood(0.503, -80, 120, (0.4, -0.8)), blood(0.60, -80, 90, (-0.7, -0.5)), blood(0.69, -80, 90, (0.7, -0.5)), blood(0.77, -80, 80, (-0.6, -0.8)), cue("shake", 0.503, size=3)], impact=0.50, fx="pierce", **at_("jaw", 40, 412))
    # the end you were not watching
    s.move("Tail Lash", "tail", 1.4, [K(0.20, "io", b=P(-4, 6, -8, -8), s=S(-6, 6)), K(0.36, "io", b=P(-10, 14, -14, -10), s=S(-14, 5)), K(0.42, "lin", b=P(-11, 15, -15, -10), s=S(-15, 5)), K(0.49, "in", b=dict(P(11, -24, 10, 14), **limbs(hn=(-26, 10, 0), hf=(-24, 10, 0))), s=S(16, -26)), K(0.55, "out", b=dict(P(14, -30, 14, 18), **limbs(hn=(-30, 14, 0), hf=(-28, 14, 0))), s=S(22, -30)), K(0.70, "io", b=P(6, -8, 2, 4), s=S(6, 2)), K(0.95, "io", b=REST, s=O)],
        [wet(0.47, 150, "floor", (20, -8)), cue("send", 0.49, "pelvis", (300, 420), what="water", last=True, hard=0.8, high=50.0, **{"for": 0.08}), cue("send", 0.49, "pelvis", (330, 430), what="tether", of="tongue", last=True, high=60.0, hold=0.05, home=0.10, **{"for": 0.07}), cue("splash", 0.545, "foe", (0, -70), size=170, way=[1, -0.4]), cue("shake", 0.545, size=3)], impact=0.543, fx="melee", stand=True, **NO)
    s.move("Slither", "slither", 1.5, [K(round(0.10 + 0.08 * i, 3), "io", b=dict(P((4 if i % 2 else -4), (-9 if i % 2 else 9), (12 if i % 2 else -12), (-10 if i % 2 else 10)), **limbs(fn=(-14, 24, 4), ff=(-14, 24, 4), hn=(-8, 12, 0), hf=(-8, 12, 0))), s=S((18 if i % 2 else -18), 9)) for i in range(8)] + [K(0.95, "io", b=REST, s=O)], [wet(0.14, 100), cue("splash", 0.30, "floor", (-30, -6), size=100, way=[-1, -0.5]), wet(0.46, 100), cue("crown", 0.36, "floor", (0, 4), size=130)], impact=0.34, fx="ward")
    return as_one(s.d, 0.35)


def powder_monkey():
    """Nine years old and quick, and he has been bringing the same cartridge since the sea froze. Rules: both arms round the thing; bare feet on a cold deck, never still; he looks behind him. Fault to expect: a small
    soldier."""
    s = Foe("powder_monkey", dyn={"hair": "hair", "whistle": "hang"}, grips=[{"prop": "case", "side": "f"}])
    N = lambda t, h, at, turn=0, **k: s.to(B(t, h, **k), "n", at, turn=turn)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    CASE = (130, 330)
    grain = lambda t, n=5: cue("shards", t, "case", CASE, n=n, col="26221f", hard=0.5, way=(0.2, 1))
    s.move("Run a Cartridge", "run_", 1.5, [K(0.14, "io", b=N(6, -10, (176, 384)), pel=[-4, 12]), K(0.24, "lin", b=N(7, -12, (180, 388)), pel=[-6, 13]), K(0.38, "io", b=N(16, 0, (140, 366)), pel=[14, 12], lean=6), K(0.48, "snap", b=N(3, -12, (60, 318), 12), pel=[16, 6], lean=4), K(0.62, "lin", b=N(3, -12, (60, 318), 12), pel=[16, 6], lean=4), K(0.76, "io", b=N(-2, 12, (134, 348)), pel=[0, 8], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.30, "floor", size=80), grain(0.40), grain(0.48, 9), cue("light", 0.52, "foe", (0, -90), size=300, e="fire", hard=1.6, **{"for": 0.6}), cue("shards", 0.52, "foe", (0, -70), n=8, col="26221f", hard=0.6)], impact=0.50, fx="buff")
    s.move("Hand Up the Shot", "shot", 1.6, [k for i, t in enumerate((0.24, 0.42, 0.60)) for k in (K(t - 0.09, "io", b=N(16, 10, (134, 380)), pel=[0, 22]), K(t, "snap", b=N(-6, -14, (64, 306), 10), pel=[2, -4]))] + [K(0.76, "lin", b=N(-5, -12, (66, 310), 8), pel=[2, -2]), K(0.95, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.24, 0.42, 0.60)) for q in (grain(t), cue("stamp", t + 0.03, "foe", (0, 0), size=110, n=4), cue("sparks", t + 0.03, "foe", (0, -30), n=5, hard=0.5))], impact=0.42, fx="ward", top=0.15)
    s.move("A Spare Cartridge", "spare", 1.6, [K(0.16, "io", b=N(8, 14, (140, 362)), pel=[0, 12]), K(0.30, "io", b=N(10, 18, (140, 366)), pel=[0, 14]), K(0.38, "io", b=N(-6, 4, (172, 352), -14), pel=[-8, 6], lean=-2), K(0.47, "in", b=N(26, 6, (92, 388), 24), pel=[10, 26], lean=5), K(0.53, "snap", b=N(20, -18, (104, 380), 10), pel=[8, 20], lean=3), K(0.70, "lin", b=N(19, -18, (104, 380), 10), pel=[8, 20], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [grain(0.30, 3), grain(0.48, 8), cue("light", 0.52, "foe", (0, -80), size=300, e="fire", hard=1.6, **{"for": 0.6})], impact=0.51, fx="buff")
    s.move("Duck Behind the Guns", "duck", 1.5, [K(0.10, "snap", b=N(-4, -12, (136, 344)), pel=[-2, -4]), K(0.24, "in", b=N(30, 20, (150, 372)), pel=[-10, 36]), K(0.56, "lin", b=N(31, 20, (150, 372)), pel=[-10, 37]), K(0.64, "snap", b=N(18, -16, (146, 362)), pel=[-8, 22]), K(0.76, "lin", b=N(18, -16, (146, 362)), pel=[-8, 22]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.24, "floor", size=130), cue("shake", 0.24, size=1.5), grain(0.24, 6)], impact=0.27, fx="ward")
    return s.d


def flower_strewer():
    """She walks before the lady. The lady is not coming. There is always more in the basket. Rules: one foot is off the ground; the petals fall slower than she moves. Fault to expect: a sad child; she is delighted."""
    s = Foe("flower_strewer", dyn={"basket": "plumb", "hair": "hair", "ribbon": "cloth", "skirt": {"g": 0.3, "max": 10.0}, "petals": {"g": 0.0, "max": 4.0}})
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    HAND, BASK = (100, 285), (106, 372)
    petal = lambda t, on="hand_n", at=HAND, n=9, k=0.8, way=(1, -0.5), col="c9889a": cue("shards", t, on, at, n=n, col=col, hard=k, way=way, big=6)
    DIP = N(B(9, 14), (124, 352))
    s.move("Strew Petals", "strew", 1.6, [K(0.20, "io", b=DIP, pel=[0, 8]), K(0.34, "io", b=N(B(-5, -8), (216, 322)), pel=[-3, -4]), K(0.40, "lin", b=N(B(-6, -9), (220, 324)), pel=[-3, -5]), K(0.48, "snap", b=N(B(8, 2), (98, 272), 10), pel=[6, 0], lean=2), K(0.70, "lin", b=N(B(7, 0), (100, 278), 6), pel=[5, 0], lean=2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [petal(0.46, n=14, k=1.2), petal(0.48, col="d9c07a", n=8), petal(0.54, "foe", (0, -150), 12, 0.4, (0, 1)), petal(0.62, "foe", (0, -150), 10, 0.4, (0, 1), "d9c07a"), cue("light", 0.56, "foe", (0, -80), size=320, e="fire", hard=1.3, **{"for": 0.7})], impact=0.54, fx="buff")
    s.move("Strew the Path", "path", 2.0, [k for i, t in enumerate((0.26, 0.44, 0.62)) for k in (K(t - 0.10, "io", b=N(B(8, 12), (126, 346)), pel=[(4 if i % 2 else -4), 7]), K(t, "snap", b=N(B(-3, -8), ((84, 300) if i % 2 else (116, 322)), 12), pel=[(-4 if i % 2 else 6), -8]))] + [K(0.76, "lin", b=N(B(-3, -10), (104, 316), 10), pel=[2, -6]), K(0.95, "io", b=REST, pel=[0, 0])],
        [petal(t, n=12, k=1.2, way=(1 - i, -1), col=c) for i, (t, c) in enumerate(((0.25, "c9889a"), (0.43, "d9c07a"), (0.61, "b9a2d0")))] + [petal(round(0.30 + 0.05 * i, 3), "floor", (-150 + 60 * i, -150), 6, 0.3, (0, 1)) for i in range(7)] + [petal(0.54, "foe", (0, -140), 9, 0.4, (0, 1))], impact=0.52, fx="buff", top=0.16)
    # this one she has been saving
    s.move("A Flung Handful", "fling", 1.4, [K(0.18, "io", b=N(B(12, 18), (122, 358)), pel=[0, 12]), K(0.36, "io", b=N(B(-13, -4), (224, 326)), pel=[-8, 2], lean=-3), K(0.43, "lin", b=N(B(-14, -4), (228, 328)), pel=[-9, 2], lean=-3), K(0.50, "snap", b=N(B(15, 6), (90, 296), 16), pel=[12, 6], lean=5), K(0.68, "lin", b=N(B(14, 5), (92, 304), 12), pel=[11, 6], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [petal(0.485, n=16, k=1.8, way=(1, -0.1), col="7a5a78"), send("hurl", "hand_n", HAND, 0.15, col="7a5a78", n=12, high=24.0, big=0.8), send("gust", "hand_n", HAND, 0.16, of="spores", hard=0.9), petal(0.61, "foe", (0, -90), 10, 0.9, (0.6, -0.4), "7a5a78"), cue("fume", 0.62, "foe", (0, -70), size=120)], impact=0.605, fx="hex", stand=True)
    s.move("Skip Away", "skip", 1.5, [k for i, t in enumerate((0.16, 0.36, 0.56)) for k in (K(t, "io", b=B(6, 8), pel=[-4 - 14 * i, 10]), K(t + 0.09, "out", b=B(-5, -10), pel=[-14 - 16 * i, -26]))] + [K(0.76, "io", b=B(4, 4), pel=[-40, 6]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.16, 0.36, 0.56)) for q in (cue("dust", t, "floor", (0, 0), size=70), petal(t + 0.06, "basket", BASK, 7, 0.7, (0, -1)))], impact=0.30, fx="ward")
    return s.d


def ladys_fool():
    """He was kept to make her laugh, and he is still working. One leg up as if somebody had stopped the music. The caps on his cap ring late. Rules: every pose is held a beat too long, for the audience; he looks at
    you after, to see. Fault to expect: a fighter in motley."""
    s = Foe("ladys_fool", dyn={"cap_1": {"g": 0.35, "max": 16.0}, "cap_2": {"g": 0.35, "max": 16.0}, "cap_3": {"g": 0.35, "max": 16.0}, "skirt": {"g": 0.3, "max": 9.0}})
    F = lambda p, at, way: s.to(p, "f", at, "bauble", way)
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, slapstick=0)
    BAUB, CAP = (205, 10), (330, 150)
    puff = lambda t, on="cap", at=CAP, z=90, way=(0, -1): cue("breath", t, on, at, size=z, way=way, go=70, col="b9b06a")
    s.move("Bauble Slap", "bauble_", 1.5, [K(0.16, "io", b=F(B(-4, 8), (270, 110), -70), pel=[0, 6]), K(0.32, "io", b=F(B(-11, -10), (330, 90), -140), pel=[-10, -4], lean=-3), K(0.42, "lin", b=F(B(-12, -10), (334, 88), -146), pel=[-11, -4], lean=-3), K(0.49, "snap", b=F(B(14, 6), (140, 280), 4), pel=[16, 10], lean=5), K(0.54, "snap", b=F(B(10, -2), (150, 240), -30), pel=[14, 8], lean=4), K(0.72, "lin", b=F(B(8, -14), (160, 230), -40), pel=[12, 6], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [puff(0.33), puff(0.49, "bauble", BAUB, 80, (1, 0)), cue("breath", 0.495, "foe", (0, -140), size=170, col="b9b06a", go=40), cue("chips", 0.495, "foe", (0, -140), n=9, hard=0.8), cue("shake", 0.495, size=2.5)], impact=0.49, fx="melee")
    # left, right, left, and on every beat a puff out of him somewhere
    JIG = [k for i, t in enumerate((0.16, 0.28, 0.40, 0.52)) for k in (K(t, "in", b=N(F(B((9 if i % 2 else -9), (-12 if i % 2 else 12)), ((210, 190) if i % 2 else (300, 110)), (-60 if i % 2 else -120)), ((430, 330) if i % 2 else (380, 440))), pel=[(10 if i % 2 else -10), 12]), K(t + 0.06, "out", b=B((4 if i % 2 else -4), 0), pel=[0, -20]))]
    s.move("Puffball Jig", "jig", 2.2, JIG + [K(0.66, "in", b=N(F(B(-5, -8), (180, 190), -30), (470, 300)), pel=[0, 10]), K(0.78, "lin", b=N(F(B(-5, -10), (180, 190), -30), (470, 300)), pel=[0, 10]), K(0.95, "io", b=REST, pel=[0, 0])],
        [q for i, t in enumerate((0.16, 0.28, 0.40, 0.52, 0.66)) for q in (puff(t, "cap", CAP, 90 + 10 * i), cue("breath", t, "floor", ((60 if i % 2 else -60), -30), size=130, col="b9b06a", way=[(1 if i % 2 else -1), -0.3], go=90), cue("dust", t, "floor", size=110))] + [send("gust", "torso", (300, 400), 0.28, of="spores", hard=1.5)], impact=0.64, fx="hex_all", top=0.13)
    s.move("Cartwheel Away", "away", 1.6, [K(0.14, "io", b=B(8, 8), pel=[2, 20]), K(0.20, "io", b=dict(N(F(B(-10, -6), (300, 90), -110), (440, 230)), pelvis=-20, thigh_n=0, thigh_f=0, shin_n=0, shin_f=0), pel=[-14, 0]), K(0.32, "lin", b=dict(N(F(B(0, 0), (236, 30), -90), (350, 40)), pelvis=-180, thigh_n=58, thigh_f=-52, shin_n=-20, shin_f=14), pel=[-44, -104]), K(0.43, "lin", b=dict(N(F(B(0, 0), (200, 180), -10), (420, 200)), pelvis=-330, thigh_n=18, thigh_f=-14, shin_n=0, shin_f=0), pel=[-76, -20]), K(0.48, "in", b=dict(B(10, 8), pelvis=-360, thigh_n=0, thigh_f=0), pel=[-86, 24]), K(0.55, "out", b=dict(N(F(B(6, -14), (170, 160), -40), (440, 300)), pelvis=-360), pel=[-88, 4]), K(0.77, "lin", b=dict(N(F(B(6, -16), (168, 160), -40), (440, 300)), pelvis=-360), pel=[-88, 4]), K(0.97, "io", b=dict(REST, pelvis=-360), pel=[0, 0])],
        [puff(0.16), puff(0.32), cue("dust", 0.48, "floor", size=150), puff(0.56)], impact=0.32, fx="ward", plant=False, free=True)
    s.move("Slapstick", "slap", 1.7, [K(0.16, "io", b=N(B(3, 8), (380, 466)), pel=[0, 6]), K(0.26, "lin", b=N(B(3, 10), (380, 466)), pel=[0, 6]), K(0.38, "io", b=dict(N(B(-13, -8), (476, 300)), slapstick=-20), pel=[-12, -4], lean=-4), K(0.46, "lin", b=dict(N(B(-14, -9), (480, 298)), slapstick=-22), pel=[-13, -4], lean=-4), K(0.53, "snap", b=N(B(19, 9), (210, 330)), pel=[20, 16], lean=7), K(0.57, "snap", b=N(B(13, 0), (226, 300)), pel=[18, 12], lean=5), K(0.74, "lin", b=N(B(10, -14), (232, 300)), pel=[14, 8], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [puff(0.39), *thud(0.532, 230, 8, 9), cue("chips", 0.532, "foe", (0, -110), n=22, hard=1.6), puff(0.534), bits(0.532, "foe", (0, -110), "b59a62", 7, 1.1)], impact=0.531, fx="crush", big=True, **at_("hand_n", 370, 470))
    return s.d


def pond_swan():
    """It belonged to the lady and still does. It has got teeth now. Rules: the neck is a rope with a hammer on it; the wings are for hitting. Fault to expect: grace."""
    s = Foe("pond_swan", dyn={"tail": {"g": 0.2, "max": 8.0}})
    P = lambda b=0, n1=0, n2=0, h=0, j=0, **k: dict(dict(body=b, neck_1=n1, neck_2=n2, head=h, jaw=j), **k)
    W = lambda a, b=0, c=0: dict(wing_n_1=a, wing_n_2=b, wing_n_3=c, wing_f_1=a * 0.8, wing_f_2=b * 0.8, wing_f_3=c * 0.8)
    REST, O = dict(P(), **W(0)), {"body": [0, 0]}
    S = lambda x, y: {"body": [x, y]}
    MAW = (90, 210)
    down = lambda t, n=8, on="wing_n_2", at=(400, 220): cue("shards", t, on, at, n=n, col="cfcbc0", hard=0.8, big=6)
    s.move("Lunge and Beat", "lunge", 1.7, [K(0.18, "io", b=dict(P(-3, -8, -10, 8), **W(-6, -4, -4)), s=S(-10, 4)), K(0.34, "io", b=dict(P(-6, -16, -22, 16, 4), **W(-14, -10, -8)), s=S(-22, 4)), K(0.41, "lin", b=dict(P(-6, -17, -23, 17, 4), **W(-15, -11, -8)), s=S(-24, 4)), K(0.47, "snap", b=dict(P(8, 24, 26, 10, 26), **W(20, 12, 10)), s=S(34, 4)), K(0.50, "snap", b=dict(P(9, 26, 28, 12, -6), **W(30, 18, 16)), s=S(38, 4)), K(0.59, "io", b=dict(P(5, 16, 16, 6, -6), **W(-12, -14, -16)), s=S(34, -6)), K(0.65, "snap", b=dict(P(9, 20, 20, 8, -6), **W(38, 26, 24)), s=S(38, 6)), K(0.95, "io", b=REST, s=O)],
        [down(0.36), blood(0.50, -110, 120, (0.6, -0.7)), cue("dust", 0.51, "floor", (120, 0), size=260), *thud(0.655, 260, 8, 8), cue("dust", 0.66, "foe", size=300), down(0.655, 18), down(0.655, 12, "foe", (0, -90))], impact=0.50, fx="pierce", big=True, **at_("head", 70, 205))
    s.move("Hiss", "hiss", 1.7, [K(0.18, "io", b=dict(P(-2, -10, -12, 10), **W(-6, -4, -3)), s=S(-6, 0)), K(0.34, "io", b=dict(P(2, 14, 20, 2, 20), **W(-16, -12, -8)), s=S(6, 6))] + [K(round(0.38 + 0.035 * i, 3), "lin", b=P(2, (16 if i % 2 else 12), (22 if i % 2 else 17), (4 if i % 2 else 0), 24), s=S(6, 6)) for i in range(11)] + [K(0.95, "io", b=REST, s=O)],
        [cue("steam", 0.34, "head", MAW, till=0.70, every=0.022, size=80, way=[1, 0.05], go=170, **{"for": 0.8}), down(0.34, 8)], impact=0.38, fx="ward")
    s.move("Wing Buffet", "buffet", 1.8, [K(0.18, "io", b=dict(P(-4, -6, -4, 4), **W(-10, -6, -4)), s=S(-6, 2)), K(0.32, "io", b=dict(P(-9, -12, -8, 8), **W(-26, -18, -14)), s=S(-14, -8)), K(0.40, "lin", b=dict(P(-9, -12, -8, 8), **W(-28, -20, -16)), s=S(-15, -9)), K(0.47, "in", b=dict(P(5, -10, -10, 4, 12), **W(12, 8, 10)), s=S(14, 6)), K(0.55, "io", b=dict(P(-3, -4, -4, 4), **W(-14, -14, -18)), s=S(4, -6)), K(0.63, "in", b=dict(P(7, -10, -12, 4, 16), **W(14, 8, 10)), s=S(20, 6)), K(0.95, "io", b=REST, s=O)],
        [q for i, t in enumerate((0.475, 0.635)) for q in (cue("dust", t, "floor", (160, 0), size=360 + 60 * i), down(t, 16), send("gust", "wing_n_2", (300, 340), 0.07, of="dust", hard=1.4, **{"with": t + 0.055}), cue("dust", t + 0.05, "foe", size=240), cue("chips", t + 0.05, "foe", (0, -80), n=9, hard=1.1, way=[1, 0]), cue("shake", t, size=4 + 2 * i))], impact=0.53, fx="melee", stand=True, big=True, **NO)
    return s.d


def cinder_hound():
    """It follows the pyres and knows who is next. There is nothing in its ribs but heat. Rules: nose first, low; it does not bark. The bite is quick and it is gone from it. Fault to expect: the wolf in black."""
    s, P, REST, CROUCH, FLY = hound("cinder_hound", dyn={"tail_1": {"g": 0.2, "max": 12.0}, "tail_2": {"g": 0.3, "max": 16.0}})
    MAW, RIBS = (50, 560), (270, 420)
    ash = lambda t, on="spine_2", at=RIBS, n=9: cue("embers", t, on, at, n=n, hard=0.8)
    black = lambda t, on="head", at=MAW, z=70: cue("flame", t, on, at, black=True, size=z)
    s.move("Smell the Dying", "smell", 1.9, [K(0.14, "io", b=P(0, 2, 4, 2), pel=[0, 6])] + [K(round(0.22 + 0.06 * i, 3), "io", b=P(0, 2, 4, (8 if i % 2 else -2), (3 if i % 2 else 0)), pel=[4 * i, 8]) for i in range(3)] + [K(0.42, "snap", b=P(-2, -6, -14, -10), pel=[-8, 2]), K(0.47, "lin", b=dict(P(2, 4, 4, 4, 4), **CROUCH), pel=[-22, 22]), K(0.55, "in", b=dict(P(-5, -4, -8, -6, 32), **FLY), pel=[44, -26]), K(0.58, "snap", b=P(1, 3, 0, 0, -6), pel=[52, 6]), K(0.65, "snap", b=P(1, 2, -2, -12, -6), pel=[46, 6]), K(0.71, "snap", b=P(3, 7, 2, 0, -6), pel=[46, 6]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("smoke", 0.22, "foe", (0, -60), till=0.40, every=0.05, size=70, way=[-1, 0.1], go=180, col="3a3238"), ash(0.42), blood(0.58, -70, 150, (0.5, -0.8)), blood(0.66, -70, 100, (-0.6, -0.6)), black(0.58), cue("embers", 0.58, "foe", (0, -70), n=16), cue("shake", 0.58, size=5)], impact=0.578, fx="pierce", big=True, **at_("jaw", 50, 560))
    s.move("Ember Bite", "ember", 1.4, [K(0.18, "io", b=P(1, 3, 6, 6, 4), pel=[-10, 8]), K(0.36, "lin", b=dict(P(2, 5, 9, 4, 12), **CROUCH), pel=[-20, 18]), K(0.45, "in", b=P(-1, 2, -2, -4, 28), pel=[30, 0]), K(0.48, "snap", b=P(1, 4, 5, 8, -6), pel=[36, 4]), K(0.56, "snap", b=P(-2, -4, -10, -8, 6), pel=[-6, 0]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("embers", 0.30, "jaw", MAW, till=0.44, every=0.04, n=4, hard=0.5), blood(0.48, -60, 100, (0.6, -0.6)), cue("embers", 0.48, "foe", (0, -60), n=20, hard=1.1), cue("flame", 0.49, "foe", (0, -10), size=70), cue("shake", 0.48, size=3)], impact=0.478, fx="pierce", **at_("jaw", 50, 560))
    s.move("Cinder Maul", "maul", 1.7, [K(0.18, "io", b=dict(P(2, 4, 4, 4), **CROUCH), pel=[-14, 16]), K(0.32, "lin", b=dict(P(2, 5, 5, 4), **CROUCH), pel=[-20, 20]), K(0.40, "out", b=dict(P(-16, -12, 2, 14, 14), **limbs(fn=(-64, 24, -10), ff=(-54, 20, -10), hn=(14, 0, 0), hf=(12, 0, 0))), pel=[22, -10]), K(0.47, "in", b=dict(P(-4, -2, 10, 14, 24), **limbs(fn=(-28, 10, 0), ff=(-20, 8, 0))), pel=[38, 6]), K(0.54, "io", b=dict(P(-13, -10, 2, 6, 12), **limbs(fn=(-60, 24, -8), ff=(-30, 10, 0))), pel=[36, -6]), K(0.61, "in", b=dict(P(-2, 0, 10, 14, 26), **limbs(fn=(-24, 8, 0), ff=(-22, 8, 0))), pel=[42, 8]), K(0.95, "io", b=REST, pel=[0, 0])],
        [ash(0.40, n=16), blood(0.475, -90, 130, (0.8, -0.3)), blood(0.615, -60, 160, (0.8, 0)), cue("shake", 0.475, size=4), cue("shake", 0.615, size=6), cue("embers", 0.615, "foe", (0, -60), n=14), cue("dust", 0.615, "foe", size=190)], impact=0.47, fx="melee", **at_("leg_fn_3", 180, 600))
    return as_one(s.d)


def magma_hound():
    """The snow does not melt on its back and its belly runs. It has a crust, and when it moves the crust gives. Rules: slow to bend and then it breaks; drips where it stands. Fault to expect: the cinder hound."""
    s, P, REST, CROUCH, FLY = hound("magma_hound", dyn={"tail": {"g": 0.2, "max": 10.0}})
    MAW, BACK, GUT = (70, 520), (290, 410), (260, 500)
    crust = lambda t, n=8, k=0.9: [cue("shards", t, "spine_2", BACK, n=n, col="4a423e", hard=k), cue("embers", t, "spine_2", GUT, n=n, hard=k * 0.8)]
    drip = cue("embers", 0.2, "jaw", MAW, till=0.7, every=0.07, n=2, hard=0.2, way=[0, 1])
    s.move("Burning Bite", "bite", 1.6, [K(0.18, "io", b=P(1, 4, 6, 8), pel=[-10, 10]), K(0.36, "io", b=dict(P(3, 6, -6, -10, 26), **CROUCH), pel=[-22, 18]), K(0.43, "lin", b=dict(P(3, 6, -6, -11, 28), **CROUCH), pel=[-24, 18]), K(0.51, "in", b=P(-1, 4, 8, 6, 30), pel=[38, 4]), K(0.535, "snap", b=P(0, 6, 12, 12, -5), pel=[42, 8]), K(0.72, "lin", b=P(0, 6, 12, 12, -5), pel=[40, 8]), K(0.95, "io", b=REST, pel=[0, 0])],
        [drip, *crust(0.45), cue("light", 0.36, "jaw", MAW, size=360, e="fire", hard=2.0, **{"for": 0.5}), blood(0.537, -60, 110, (0.5, -0.8)), cue("flame", 0.54, "foe", (0, -40), till=0.70, every=0.05, size=80), cue("steam", 0.55, "foe", (0, -80), till=0.72, every=0.04, size=100, way=[0, -1], go=80), cue("shake", 0.536, size=5)], impact=0.534, fx="pierce", big=True, **at_("jaw", 60, 520))
    s.move("Lunge", "lunge", 1.5, [K(0.18, "io", b=dict(P(2, 4, 4, 4), **CROUCH), pel=[-14, 16]), K(0.35, "lin", b=dict(P(3, 6, 6, 4, 6), **CROUCH), pel=[-30, 26]), K(0.47, "in", b=dict(P(-7, -5, -8, -4, 26), **FLY), pel=[40, -16]), K(0.52, "in", b=dict(P(3, 6, 9, 9, -4), **limbs(fn=(-18, 8, 0), ff=(-14, 6, 0))), pel=[44, 6]), K(0.70, "lin", b=P(2, 5, 7, 7, 4), pel=[56, 10]), K(0.95, "io", b=REST, pel=[0, 0])],
        [*crust(0.36, 12, 1.2), cue("dust", 0.38, "floor", size=190), *thud(0.523, 260, 9, 9), *crust(0.523, 14, 1.4), blood(0.523, -60, 130, (0.7, -0.5)), cue("embers", 0.523, "foe", (0, -40), n=18)], impact=0.521, fx="crush", big=True, **at_("leg_fn_3", 190, 620))
    s.move("Steam Howl", "howl", 2.1, [K(0.18, "io", b=P(1, 4, 8, 10), pel=[0, 8]), K(0.36, "io", b=P(-4, -10, -26, -26, 8), pel=[-6, 4]), K(0.42, "lin", b=P(-4, -11, -27, -27, 10), pel=[-6, 4]), K(0.48, "snap", b=P(-5, -12, -30, -30, 30), pel=[-6, 2])] + [K(round(0.51 + 0.025 * i, 3), "lin", b=P(-5, -12, -30, (-33 if i % 2 else -28), (32 if i % 2 else 26)), pel=[-6, 2]) for i in range(10)] + [K(0.96, "io", b=REST, pel=[0, 0])],
        [*crust(0.36, 6), cue("steam", 0.47, "jaw", MAW, till=0.74, every=0.012, size=130, way=[0.7, -0.8], go=300), cue("steam", 0.50, "spine_2", GUT, till=0.70, every=0.04, size=110, way=[0, -1], go=80), send("gust", "jaw", MAW, 0.30, of="steam", hard=1.6), *crust(0.48, 14, 1.2), cue("light", 0.48, "spine_2", GUT, size=620, e="fire", hard=2.2, **{"for": 0.8}), cue("shake", 0.48, size=3, **{"for": 0.8})], impact=0.63, fx="hex_all")
    return as_one(s.d)


def lead_dog():
    """It pulls. Everything it does is done against a weight that is not there any more. Rules: the shoulders go before the head; it leans and then it moves. Fault to expect: a wolf with a strap."""
    s, P, REST, CROUCH, FLY = hound("lead_dog", dyn={"line": {"g": 0.3, "max": 14.0}, "tail": {"g": 0.15, "max": 10.0}, "ear": {"g": 0.3, "max": 12.0}})
    MAW = (60, 520)
    PULL = limbs(fn=(-16, 26, 10), ff=(-10, 22, 8), hn=(22, -10, 6), hf=(20, -8, 6))
    s.move("Lunge and Bite", "bite", 1.5, [K(0.20, "io", b=dict(P(2, 5, 4, 2), **CROUCH), pel=[-16, 16]), K(0.36, "lin", b=dict(P(2, 4, 0, -4, 6), **CROUCH), pel=[-26, 22]), K(0.48, "in", b=dict(P(-5, -3, -8, -6, 30), **FLY), pel=[36, -8]), K(0.51, "snap", b=P(1, 5, 8, 10, -6), pel=[52, 6]), K(0.57, "snap", b=P(1, 3, -4, -12, -6), pel=[44, 4]), K(0.63, "snap", b=P(1, 5, 8, 10, -6), pel=[40, 4]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("breath", 0.24, "jaw", MAW, size=70, way=[1, -0.2], go=70), cue("dust", 0.38, "floor", size=170), blood(0.508, -80, 120, (0.6, -0.6)), blood(0.60, -80, 90, (-0.6, -0.6)), cue("chips", 0.508, "foe", (0, -80), n=6), cue("shake", 0.508, size=5)], impact=0.505, fx="pierce", big=True, **at_("jaw", 40, 520))
    # it takes hold low, sets its feet, and leans; and whoever it is comes with it
    s.move("Drag", "drag", 1.9, [K(0.18, "io", b=P(-3, -5, -4, -2), pel=[-14, 2]), K(0.32, "in", b=P(2, 4, 2, -4, 28), pel=[24, 8]), K(0.35, "snap", b=P(2, 5, 3, 2, -6), pel=[28, 9]), K(0.44, "lin", b=P(1, 4, 1, 0, -6), pel=[26, 8])] + [k for i in range(3) for k in (K(round(0.50 + 0.10 * i, 3), "io", b=dict(P(-4, 2, -4 - 3 * i, -8, -6), **PULL), pel=[10 - 20 * i, 20]), K(round(0.545 + 0.10 * i, 3), "lin", b=P(-2, 4, 2, -2, -6), pel=[8 - 20 * i, 14]))] + [K(0.80, "snap", b=P(-3, -3, -10, -10, 14), pel=[-34, 6]), K(0.96, "io", b=REST, pel=[0, 0])],
        [blood(0.352, -40, 80, (0.5, -0.6))] + [cue("dust", 0.50 + 0.10 * i, "floor", size=150) for i in range(3)] + [cue("breath", 0.50 + 0.10 * i, "jaw", MAW, size=60, way=[1, -0.3], go=60) for i in range(3)] + [cue("shake", 0.50, size=3)], impact=0.35, fx="pierce", **at_("jaw", 40, 520))
    s.move("Lean into the Harness", "lean", 1.9, [K(0.20, "io", b=P(-2, -4, -6, -6), pel=[-10, 2]), K(0.36, "io", b=P(6, 8, 1, 0, -8), pel=[12, 6]), K(0.50, "io", b=P(9, 11, 3, 1, -8), pel=[12, 6]), K(0.64, "io", b=P(6, 8, 1, -1, -8), pel=[12, 6]), K(0.76, "io", b=P(9, 11, 3, 1, -8), pel=[12, 6]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.34, "floor", size=190), cue("chips", 0.36, "spine_2", (280, 410), n=8, hard=0.5), cue("breath", 0.42, "jaw", MAW, till=0.78, every=0.11, size=70, way=[1, -0.1], go=60), cue("dust", 0.52, "floor", size=120)], impact=0.38, fx="ward")
    d = as_one(s.d)
    for n in ("bite", "drag"): d[n]["stride"] = 28      # a hind leg stretched far back shows the top of its shin (two ways round: this, and the piece's outline rubbed out)
    return d


def berserker():
    """One side of him burned and the other side froze and he kept both. An axe to each. Rules: never the two arms at the same thing; the swing takes the whole of him and he does not wait for it to come back.
    Fault to expect: a fencer with two axes."""
    s = Foe("berserker", grips=[], dyn={"pelt": {"g": 0.25, "max": 12.0}})
    F = lambda p, at, way, **k: s.to(p, "f", at, "axe_f", way, **k)
    N = lambda p, at, way, **k: s.to(p, "n", at, "axe_n", way, **k)
    REST = dict(B(), hood=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0)
    FIRE, COLD, MUZ = (70, 620), (500, 620), (80, 250)
    emb = lambda t, till, e=0.03: cue("embers", t, "axe_f", FIRE, till=till, every=e, n=3, hard=0.5)
    rime = lambda t, till, e=0.03: cue("chips", t, "axe_n", COLD, till=till, every=e, n=2, hard=0.4)
    s.move("Spinning Sweep", "sweep_", 1.6, [K(0.16, "io", b=N(F(B(-4, 6), (260, 500), 60), (430, 480), 165), pel=[-4, 10]), K(0.33, "io", b=N(F(B(-16, 10), (330, 470), 130), (510, 380), -165), pel=[-16, 16], lean=-4), K(0.41, "lin", b=N(F(B(-17, 10), (334, 466), 134), (514, 372), -162), pel=[-17, 16], lean=-4), K(0.50, "in", b=N(F(B(12, -6), (70, 430), -6), (300, 540), 60), pel=[16, 18], lean=5), K(0.56, "out", b=N(F(B(19, -10), (60, 330), -64), (150, 500), 4), pel=[22, 18], lean=6), K(0.70, "lin", b=N(F(B(16, -9), (62, 326), -66), (152, 500), 0), pel=[20, 18], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [emb(0.30, 0.56), rime(0.34, 0.60), blood(0.50, -110, 150, (1, -0.2)), cue("flame", 0.505, "foe", (0, -60), size=90), blood(0.56, -90, 130, (1, -0.4)), cue("chips", 0.56, "foe", (0, -90), n=12), cue("dust", 0.50, "floor", size=200), cue("shake", 0.50, size=6)], impact=0.495, fx="melee", big=True, edge={"bone": "axe_f"})
    s.move("Charge", "charge_", 1.7, [K(0.16, "io", b=N(F(B(6, 12), (230, 520), 60), (440, 500), 170), pel=[-10, 22], lean=-2), K(0.32, "lin", b=N(F(B(9, 16), (250, 500), 90), (460, 470), -170), pel=[-20, 30], lean=-2), K(0.44, "io", b=N(F(B(-10, 4), (150, 230), -100), (420, 200), -120), pel=[14, 4], lean=2), K(0.49, "lin", b=N(F(B(-12, 4), (150, 224), -104), (424, 196), -124), pel=[16, 2], lean=2), K(0.57, "in", b=N(F(B(24, 6), (40, 510), 24), (200, 490), 6), pel=[30, 32], lean=9), K(0.61, "out", b=N(F(B(27, 7), (50, 530), 28), (206, 506), 12), pel=[32, 36], lean=9), K(0.74, "lin", b=N(F(B(25, 4), (50, 528), 28), (206, 504), 12), pel=[30, 34], lean=8), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("steam", 0.20, "hood", MUZ, till=0.34, every=0.05, size=80, way=[1, -0.1], go=90), emb(0.36, 0.60), rime(0.36, 0.60), *thud(0.57, 280, 12, 11), blood(0.57, -110, 190, (0.5, -0.9)), cue("flame", 0.575, "foe", (-20, -60), size=110), cue("chips", 0.575, "foe", (20, -90), n=14, hard=1.3)], impact=0.567, fx="crush", big=True, edge={"bone": "axe_f"}, back=(0.38, 0.55, "n"))
    # the burning blade laid flat on his own breast, and held there
    BRAND = lambda t, h: N(F(B(t, h), (150, 470), 158), (470, 540), 165)
    s.move("Into the Fire", "brand", 2.2, [K(0.18, "io", b=F(B(-3, 10), (90, 500), -40), pel=[0, 6]), K(0.30, "io", b=BRAND(-4, 12), pel=[-4, 8]), K(0.36, "in", b=BRAND(2, 16), pel=[-2, 14]), K(0.50, "lin", b=BRAND(4, 18), pel=[-2, 18]), K(0.60, "snap", b=N(F(B(-10, -20), (100, 300), -96), (470, 540), 150), pel=[-4, -6], lean=-3)] + [K(round(0.63 + 0.03 * i, 3), "lin", b=B(-15, (-27 if i % 2 else -22))) for i in range(6)] + [K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [emb(0.16, 0.36), cue("flame", 0.37, "torso", (270, 450), till=0.60, every=0.03, size=84, smoke=0.25), cue("steam", 0.38, "torso", (330, 440), till=0.60, every=0.04, size=130, way=[-0.3, -1], go=110), cue("light", 0.37, "torso", (260, 450), size=620, e="fire", hard=2.2, **{"for": 0.9}), cue("burst", 0.60, "torso", (270, 470), size=170), cue("embers", 0.60, "torso", (270, 440), n=26, hard=1.3), cue("shake", 0.60, size=6, **{"for": 0.5})], impact=0.60, fx="buff")
    WIDE = lambda t, h: N(F(B(t, h), (60, 400), -40), (540, 440), -150)
    s.move("Bear's Howl", "howl_", 2.1, [K(0.18, "io", b=N(F(B(8, 14), (200, 540), 40), (400, 560), 140), pel=[0, 20]), K(0.36, "io", b=WIDE(-12, -16), pel=[-6, 0], lean=-3), K(0.42, "snap", b=WIDE(-15, -28), pel=[-6, -4], lean=-3)] + [K(round(0.45 + 0.028 * i, 3), "lin", b=WIDE(-15, (-31 if i % 2 else -26))) for i in range(10)] + [K(0.84, "io", b=B(6, 10), pel=[0, 12], lean=0), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("steam", 0.42, "hood", MUZ, till=0.72, every=0.025, size=130, way=[1, -0.3], go=260), send("gust", "hood", MUZ, 0.24, of="cold", hard=1.6), emb(0.40, 0.72, 0.05), cue("shake", 0.42, size=4, **{"for": 0.9}), cue("dust", 0.42, "floor", size=220)], impact=0.56, fx="hex_all", stand=True, top=0.16)
    # fire, ice, and he is already swinging the first again
    s.move("Berserkergang", "gang", 1.9, [K(0.14, "io", b=F(B(-10, 8), (190, 240), -130), pel=[-10, 6], lean=-2), K(0.22, "lin", b=F(B(-11, 8), (192, 236), -134), pel=[-11, 6], lean=-2), K(0.30, "in", b=N(F(B(17, 0), (30, 520), 30), (486, 380), 180), pel=[18, 22], lean=6), K(0.36, "io", b=N(F(B(10, 4), (60, 520), 40), (470, 330), -160), pel=[16, 14], lean=4), K(0.45, "in", b=N(F(B(25, -4), (110, 500), 30), (170, 490), 4), pel=[28, 30], lean=8), K(0.49, "out", b=N(F(B(27, -3), (110, 504), 34), (176, 500), 10), pel=[29, 33], lean=8), K(0.66, "lin", b=N(F(B(24, -16), (110, 504), 34), (180, 498), 10), pel=[26, 30], lean=7), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [emb(0.18, 0.34), rime(0.34, 0.50), blood(0.30, -110, 140, (0.8, -0.6)), cue("flame", 0.305, "foe", (0, -60), size=90), cue("shake", 0.30, size=5), blood(0.45, -100, 170, (0.5, -0.9)), cue("chips", 0.45, "foe", (0, -90), n=14, hard=1.2), cue("shake", 0.45, size=8), cue("dust", 0.46, "floor", size=190)], impact=0.45, hits=[0.295, 0.45], fx="melee", big=True, edge={"bone": "axe_f"}, top=0.18)
    return s.d


def glacier_wolverine():
    """Half of it is cooked and it is the front half. Low, thick, and it does not open its mouth to let go. Rules: nothing lifts off the ground but the head; every bite is finished with a shake. Fault to expect: a dog."""
    s, P, REST, CROUCH, FLY = hound("glacier_wolverine", dyn={"tail": {"g": 0.3, "max": 14.0}})
    MAW, HOT = (60, 390), (170, 320)
    heat = lambda t, n=7: cue("embers", t, "spine_2", HOT, n=n, hard=0.6)
    SHAKE = lambda t0, n=6, x=40: [K(round(t0 + 0.035 * i, 3), "lin", b=P((2 if i % 2 else -2), (3 if i % 2 else -2), (5 if i % 2 else -6), (4 if i % 2 else -12), -5), pel=[x - 2 * i, 6]) for i in range(n)]
    s.move("Tearing Bite", "tear", 1.6, [K(0.18, "io", b=dict(P(2, 4, 4, 2), **CROUCH), pel=[-10, 12]), K(0.34, "lin", b=dict(P(2, 3, -6, -12, 20), **CROUCH), pel=[-18, 16]), K(0.44, "in", b=P(-2, 2, 2, -4, 30), pel=[36, 2]), K(0.465, "snap", b=P(0, 3, 4, 2, -6), pel=[42, 6])] + SHAKE(0.50, 7) + [K(0.78, "snap", b=P(-3, -5, -14, -14, 4), pel=[10, 2]), K(0.95, "io", b=REST, pel=[0, 0])],
        [heat(0.30), blood(0.466, -60, 120, (0.6, -0.6)), blood(0.56, -60, 90, (-0.7, -0.5)), blood(0.64, -60, 90, (0.7, -0.5)), blood(0.775, -60, 130, (-1, -0.5)), cue("shake", 0.466, size=5), cue("steam", 0.50, "jaw", MAW, till=0.7, every=0.06, size=60, way=[0.3, -1], go=50)], impact=0.462, fx="pierce", big=True, **at_("jaw", 50, 392))
    s.move("Lunge", "lunge", 1.5, [K(0.20, "io", b=dict(P(2, 3, -2, -4), **CROUCH), pel=[-18, 16]), K(0.36, "lin", b=dict(P(2, 3, -4, -6), **CROUCH), pel=[-30, 20]), K(0.48, "in", b=dict(P(-6, -5, -6, -4, 28), **FLY), pel=[40, -4]), K(0.52, "in", b=dict(P(1, 3, 0, -4, -4), **limbs(fn=(-20, 10, 0), ff=(-16, 8, 0))), pel=[46, 6]), K(0.68, "lin", b=P(1, 3, 0, -2, 2), pel=[56, 6]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.38, "floor", size=170), heat(0.48, 12), *thud(0.522, 210, 8, 8), blood(0.522, -60, 120, (0.7, -0.5)), cue("chips", 0.522, "foe", (0, -40), n=8)], impact=0.52, fx="crush", big=True, **at_("leg_fn_3", 190, 460))
    # it goes down; it is dead; and the crack in it gets brighter, and it is not
    s.move("Back Again", "again", 2.4, [K(0.14, "in", b=dict(P(-2, 2, 2, 2), **limbs(fn=(-30, 52, 20), ff=(-30, 52, 20), hn=(-24, 40, -12), hf=(-24, 40, -12))), pel=[0, 30]), K(0.40, "lin", b=dict(P(-2, 2, 3, 4), **limbs(fn=(-32, 56, 20), ff=(-32, 56, 20), hn=(-26, 42, -12), hf=(-26, 42, -12))), pel=[0, 33]), K(0.48, "snap", b=P(-2, 1, 0, 0), pel=[0, 30]), K(0.52, "lin", b=P(-2, 2, 2, 3), pel=[0, 34]), K(0.62, "io", b=P(-4, -7, -14, -12, 22), pel=[-4, -4]), K(0.76, "lin", b=P(-4, -7, -15, -14, 26), pel=[-4, -4]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.14, "floor", size=170), cue("light", 0.34, "spine_2", HOT, size=420, e="fire", hard=1.4, **{"for": 0.6}), heat(0.42, 8), heat(0.48, 12), cue("light", 0.54, "spine_2", HOT, size=620, e="fire", hard=2.4, **{"for": 0.8}), cue("flame", 0.56, "spine_2", HOT, till=0.76, every=0.05, size=70, smoke=0.3), cue("steam", 0.58, "spine_1", (330, 300), till=0.78, every=0.05, size=110, way=[-0.2, -1], go=80), cue("shake", 0.62, size=3)], impact=0.60, fx="buff")
    return as_one(s.d)


def charred_destrier():
    """It was trained not to stop. The reins hang. It rears because that is what you do when you get there. Rules: the head leads the rear and the haunches take it; every hoof comes down to stay. Fault to expect: a wooden horse."""
    s, P, REST, CROUCH, FLY = hound("charred_destrier", tether={"reins": {"to": "floor"}}, strands={"23_reins": {"line": line("charred_destrier", "23_reins", (125, 266)), "a": {"bone": "head", "at": [125, 266]}, "b": {"bone": "reins", "at": line("charred_destrier", "23_reins", (125, 266))[-1]}, "more": 1.03, "wide": 8}}, dyn={"reins": {"g": 1.0, "z": 0.6, "max": 180.0, "i": 0.35, "f": 9.0, "free": True}, "scabbard": "hang"})
    NOSE, HOOF = (90, 210), (190, 650)
    black = lambda t, on, at, z=80: cue("flame", t, on, at, black=True, size=z)
    REAR = dict(P(-27, -6, 12, 20), **limbs(fn=(-27, 52, 20), ff=(-30, 50, 16), hn=(10, 2, 0), hf=(10, 2, 0)))
    BOTH = dict(leg_fn_1=-16, leg_fn_2=50, leg_fn_3=-40, leg_ff_1=-6, leg_ff_2=0, leg_ff_3=6)      # the near foreleg, drawn lifted, set straight down beside the far one (worked out on the drawing)
    s.move("Both Forehooves", "hooves", 1.9, [K(0.14, "io", b=P(3, 4, 8, 6), pel=[-6, 12], s={"spine_1": [0, 0]}), K(0.29, "io", b=REAR, pel=[-4, 34], s={"spine_1": [0, 13]}), K(0.40, "lin", b=dict(REAR, neck=14, head=22), pel=[-4, 34], s={"spine_1": [0, 13]}), K(0.455, "in", b=dict(P(-22, -5, 10, 8), **limbs(fn=(-34, -58, -14), ff=(-38, -12, -4), hn=(10, 2, 0), hf=(10, 2, 0))), pel=[20, 30], s={"spine_1": [0, 13]}), K(0.49, "io", b=dict(P(-20, -5, 10, 8), **limbs(fn=(-34, -60, -14), ff=(-40, -14, -4), hn=(12, 2, 0), hf=(12, 2, 0))), pel=[22, 28], s={"spine_1": [0, 12]}), K(0.56, "in", b=dict(P(2, 3, 15, 8), **BOTH), pel=[30, 0], s={"spine_1": [0, 0], "leg_fn_1": [-22, -6]}), K(0.65, "lin", b=dict(P(2, 3, 13, 8), **BOTH), pel=[29, 0], s={"leg_fn_1": [-22, -6]}), K(0.70, "io", b=dict(P(0, 0, 10, 6), leg_fn_1=0, leg_fn_2=0, leg_fn_3=0, leg_ff_1=0, leg_ff_2=0, leg_ff_3=0), pel=[20, 0], s={"leg_fn_1": [0, 0]}), K(0.95, "io", b=REST, pel=[0, 0])],
        [black(0.30, "head", NOSE, 70), cue("dust", 0.30, "floor", size=220), blood(0.452, -130, 120, (1, -0.2)), cue("shake", 0.45, size=5), *thud(0.562, 300, 12, 10), blood(0.562, -80, 150, (0.8, -0.6)), cue("embers", 0.562, "foe", (0, -30), n=12)], lift=["leg_fn_1"], impact=0.56, hits=[0.45, 0.56], fx="crush", big=True, top=0.34, **at_("leg_fn_3", 190, 640))
    # it does not look at the others. It goes to the one that is burning
    s.move("It Knows the Way", "way", 1.9, [K(0.18, "io", b=P(1, 2, 14, 14), pel=[-8, 8]), K(0.28, "snap", b=P(-1, -2, -8, -6), pel=[-10, 2]), K(0.40, "io", b=dict(P(4, 6, 20, 16), **CROUCH), pel=[-18, 20]), K(0.52, "in", b=dict(P(-3, 2, 26, 14), **limbs(fn=(-34, 10, 0), ff=(-20, 6, 0), hn=(20, -6, 0), hf=(18, -6, 0))), pel=[46, 4]), K(0.56, "snap", b=P(0, 3, 30, 20), pel=[50, 8]), K(0.72, "lin", b=P(0, 3, 27, 18), pel=[44, 8]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("fume", 0.20, "foe", (0, -80), till=0.38, every=0.05, size=90, way=[-1, 0], go=200), black(0.28, "head", NOSE, 90), cue("dust", 0.42, "floor", size=220), *thud(0.545, 280, 10, 10), black(0.546, "foe", (0, -60), 130), blood(0.546, -110, 150, (0.9, -0.4)), cue("embers", 0.546, "foe", (0, -60), n=20, hard=1.2)], impact=0.543, fx="crush", big=True, **at_("head", 100, 200))
    s.move("Head Toss", "toss", 1.5, [K(0.18, "io", b=P(1, 3, 22, 10), pel=[-4, 10]), K(0.34, "lin", b=P(1, 4, 25, 12), pel=[-6, 12]), K(0.44, "snap", b=P(0, -1, -22, -12), pel=[12, 4]), K(0.49, "out", b=P(0, -1, -26, -14), pel=[13, 4]), K(0.60, "io", b=P(-1, 0, 10, 4), pel=[12, 2]), K(0.68, "snap", b=P(0, -1, -12, -8), pel=[10, 3]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("fume", 0.22, "head", NOSE, till=0.40, every=0.06, size=80, way=[0.7, 0.6], go=90), blood(0.44, -130, 120, (0.4, -1)), cue("spurt", 0.445, "foe", (0, -100), size=90, way=[0.9, -0.6]), black(0.44, "head", NOSE, 90), cue("shake", 0.44, size=4)], stand=True, impact=0.435, fx="melee", **at_("head", 90, 120))
    return s.d


def snow_hare():
    """It is the only one here that is afraid, and it is right. Rules: dead still, then all at once, then dead still. Ears before anything. Fault to expect: a rabbit in a children's book."""
    s = Foe("snow_hare")
    P = lambda b=0, h=0, en=0, ef=0, fn=0, ff=0: dict(body=b, head=h, ear_n=en, ear_f=ef, fore_n=fn, fore_f=ff)
    REST, O = P(), {"body": [0, 0]}
    hop = lambda y, x=0: {"body": [x, -y]}
    s.move("Listen", "listen", 2.0, [K(0.08, "snap", b=P(-4, -6, -16, -8, -20, -20), s=hop(0)), K(0.30, "lin", b=P(-4, -6, -16, -8, -20, -20), s=hop(0)), K(0.34, "snap", b=P(-4, -4, 22, -8, -20, -20)), K(0.50, "lin", b=P(-4, -4, 22, -8, -20, -20)), K(0.54, "snap", b=P(-6, -12, -10, 20, -24, -24)), K(0.80, "lin", b=P(-6, -12, -10, 20, -24, -24)), K(0.95, "io", b=REST, s=O)],
        [cue("breath", 0.36, "head", (170, 350), size=30, way=[1, 0], go=30), cue("breath", 0.58, "head", (170, 350), size=30, way=[1, 0], go=30), cue("light", 0.54, "head", (194, 300), size=260, e="frost", hard=1.2, **{"for": 0.7})], impact=0.54, fx="ward", stand=True)
    # a hind foot, as fast as you can count, and something a long way down takes it up
    DR = [k for i in range(7) for k in (K(round(0.20 + 0.055 * i, 3), "snap", b=P((5 if i % 2 else 3), 6, 10, 10, -10, -10), s=hop(-4)), K(round(0.225 + 0.055 * i, 3), "snap", b=P(-3, 2, -8, -8, -14, -14), s=hop(7)))]
    s.move("Drum the Ice", "drum", 1.8, [K(0.14, "io", b=P(-6, -6, -14, -14, -20, -20), s=hop(0))] + DR + [K(0.64, "snap", b=P(-4, -10, 18, -16, -26, -26), s=hop(0)), K(0.82, "lin", b=P(-4, -10, 18, -16, -26, -26), s=hop(0)), K(0.95, "io", b=REST, s=O)],
        [q for i in range(7) for q in (cue("chips", 0.20 + 0.055 * i, "floor", (20, -6), n=3 + i, hard=0.5), cue("crown", 0.20 + 0.055 * i, "floor", (10, 2), size=60 + 12 * i))] + [send("along", "floor", (60, 0), 0.20, of="ice", hard=0.9), cue("shake", 0.45, size=3, **{"for": 0.5}), cue("steam", 0.64, "foe", (0, -10), size=150, way=[0, -1], go=90), cue("flame", 0.64, "foe", (0, 2), size=80), cue("chips", 0.64, "foe", (0, -6), n=10)], impact=0.635, fx="hex", stand=True, top=0.14)
    s.move("Hind Kick", "kick", 1.3, [K(0.18, "io", b=P(4, 6, 20, 20), s=hop(-8, -6)), K(0.34, "lin", b=P(6, 8, 26, 26), s=hop(-12, -10)), K(0.44, "out", b=P(-34, 14, 34, 34, -40, -40), s=hop(70, 30)), K(0.50, "snap", b=P(-62, 20, 20, 20, -50, -50), s=hop(78, 50)), K(0.56, "lin", b=P(-58, 20, 10, 10, -50, -50), s=hop(70, 34)), K(0.70, "in", b=P(4, 6, -16, -16), s=hop(-6, 0)), K(0.95, "io", b=REST, s=O)],
        [cue("dust", 0.36, "floor", size=90), cue("chips", 0.36, "floor", (0, -4), n=6), cue("dust", 0.50, "foe", (0, -120), size=130), cue("chips", 0.50, "foe", (0, -120), n=8), cue("shake", 0.50, size=3), cue("dust", 0.70, "floor", size=80)], impact=0.495, fx="melee", edge={"bone": "none"}, strike={"bone": "body", "at": [180, 460]})
    return s.d


def rift_hound():
    """It is never quite where it is standing. Rules: it goes down into the floor of the world and out of it, head first; what it has bitten stays a little open. Fault to expect: the wolf again, in violet."""
    s, P, REST, CROUCH, FLY = hound("rift_hound", dyn={"tail_1": {"g": 0.15, "max": 10.0}, "tail_2": {"g": 0.2, "max": 16.0}})
    MAW = (50, 430)
    void = lambda t, on="foe", at=(0, -60), z=120: cue("flame", t, on, at, black=True, size=z)
    s.move("Lunge From a Rift", "rift", 1.7, [K(0.16, "io", b=dict(P(2, 4, 4, 2), **CROUCH), pel=[-14, 16]), K(0.34, "io", b=dict(P(3, 6, 5, 2), **CROUCH), pel=[10, 20]), K(0.46, "in", b=dict(P(-8, -6, -10, -8, 30), **FLY), pel=[50, -30]), K(0.50, "snap", b=P(0, 5, 8, 8, -6), pel=[58, 2]), K(0.58, "snap", b=P(0, 4, -4, -12, -6), pel=[50, 2]), K(0.64, "snap", b=P(0, 5, 8, 8, -6), pel=[48, 2]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("fume", 0.18, "floor", (0, -10), till=0.40, every=0.03, size=170, way=[0, -1], go=30, col="2a1838"), void(0.30, "floor", (60, 0), 110), void(0.36, "floor", (-60, 0), 110), void(0.47, "foe", (-60, -20), 150), blood(0.50, -90, 120, (0.7, -0.6)), void(0.502, "foe", (0, -70), 130), cue("shake", 0.50, size=6)], impact=0.497, fx="pierce", big=True, **at_("jaw", 50, 430))
    s.move("Maul", "maul", 1.7, [K(0.18, "io", b=dict(P(2, 4, 4, 2), **CROUCH), pel=[-14, 16]), K(0.32, "lin", b=dict(P(3, 6, 5, 2), **CROUCH), pel=[-20, 20]), K(0.41, "out", b=dict(P(-17, -10, 4, 12, 16), **limbs(fn=(-30, -20, -10), ff=(-60, 10, 0), hn=(14, 0, 0), hf=(14, 0, 0))), pel=[22, -10]), K(0.48, "in", b=dict(P(-3, 0, 10, 12, 26), **limbs(fn=(4, -40, 0), ff=(-24, 8, 0))), pel=[38, 6]), K(0.52, "snap", b=P(0, 5, 14, 14, -6), pel=[40, 8]), K(0.60, "snap", b=P(-2, -2, -4, -10, -6), pel=[36, 4]), K(0.66, "snap", b=P(0, 5, 14, 14, -6), pel=[34, 6]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.34, "floor", size=180), blood(0.48, -100, 150, (0.9, -0.2)), void(0.482, "foe", (0, -80), 100), blood(0.60, -90, 120, (-0.7, -0.6)), blood(0.66, -80, 120, (0.7, -0.6)), cue("shake", 0.48, size=7)], impact=0.475, fx="melee", big=True, **at_("leg_ff_3", 240, 620))
    s.move("Blink", "blink", 1.7, [K(0.14, "io", b=dict(P(2, 5, 8, 8), **CROUCH), pel=[0, 18]), K(0.26, "snap", b=dict(P(5, 10, 14, 10), **CROUCH), pel=[-30, 46]), K(0.34, "lin", b=dict(P(5, 10, 14, 10), **CROUCH), pel=[-46, 50]), K(0.44, "snap", b=P(-5, -8, -16, -14, 12), pel=[20, -8]), K(0.52, "lin", b=P(-3, -4, -10, -14, 8), pel=[24, 0]), K(0.76, "lin", b=P(-2, -2, -6, -10, 4), pel=[22, 0]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("fume", 0.22, "floor", (0, -60), till=0.46, every=0.018, size=230, way=[0, -1], go=40, col="2a1838"), void(0.26, "floor", (0, 0), 150), void(0.30, "floor", (-90, 0), 120), void(0.33, "floor", (90, 0), 120), void(0.44, "spine_2", (300, 420), 130), cue("light", 0.44, "spine_2", (300, 420), size=420, e="void", hard=1.6, **{"for": 0.5})], impact=0.44, fx="ward")
    return as_one(s.d)


def storm_shade():
    """There is nobody in it. It goes from one shape to the next as lightning does: a wait, and it is somewhere else. Rules: no easing; held, then gone. The feet do not press the floor. Fault to expect: a dancer."""
    s = Foe("storm_shade", auto_dyn=False)
    A = lambda t, h, f, n: s.to(s.to(B(t, h), "f", f), "n", n)
    REST = dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    HF, HN, HEART = (270, 20), (60, 232), (210, 200)
    jump = lambda t, hold, **k: [K(t, "snap", **k), K(hold, "lin", **k)]
    jit = lambda a, b, on="torso": [cue("arc", a + 0.045 * i, on, HEART, to=[150 + 37 * ((i * 5) % 4), 60 + 90 * (i % 5)], to_on=on, **{"for": 0.10}) for i in range(int((b - a) / 0.045))]
    s.move("Static Shroud", "shroud", 1.9, jump(0.10, 0.20, b=A(6, 12, (200, 250), (150, 290)), pel=[0, 14]) + jump(0.24, 0.32, b=A(8, 16, (240, 270), (170, 250)), pel=[0, 18]) + jump(0.38, 0.48, b=A(-8, -14, (300, 60), (80, 110)), pel=[0, -10]) + jump(0.51, 0.72, b=A(-10, -18, (330, 110), (60, 150)), pel=[0, -14]) + [K(0.92, "snap", b=REST, pel=[0, 0])],
        jit(0.10, 0.72) + [cue("light", 0.38, "torso", HEART, size=700, e="lightning", hard=2.4, **{"for": 0.5}), cue("arc", 0.39, "hand_n", HN, to=HEART, to_on="torso"), cue("arc", 0.40, "hand_f", HF, to=HEART, to_on="torso"), send("lightning", "torso", HEART, 0.06, hard=0.6), cue("shake", 0.38, size=4)], impact=0.44, fx="hex_all", stand=True, top=0.28)
    s.move("Arc", "arc_", 1.3, jump(0.12, 0.26, b=A(-10, 6, (250, 60), (250, 250)), pel=[-8, 4]) + jump(0.30, 0.38, b=A(-12, 6, (290, 110), (270, 230)), pel=[-10, 6]) + jump(0.42, 0.66, b=A(12, -6, (260, 60), (48, 170)), pel=[14, 4]) + [K(0.90, "snap", b=REST, pel=[0, 0])],
        jit(0.14, 0.40) + [cue("arc", 0.34, "hand_f", HF, to=HN, to_on="hand_n"), send("lightning", "hand_n", HN, 0.05, hard=1.1, last=True), cue("sparks", 0.47, "foe", (0, -90), n=14), cue("light", 0.43, "hand_n", HN, size=500, e="lightning", hard=2.2, **{"for": 0.2})], impact=0.47, fx="pierce", stand=True, edge={"bone": "none"})
    s.move("Forked Strike", "forked", 1.4, jump(0.12, 0.24, b=A(-6, -8, (220, 20), (110, 60)), pel=[0, -6]) + jump(0.28, 0.40, b=A(-12, -14, (250, 10), (150, 30)), pel=[-6, -12]) + jump(0.44, 0.68, b=A(20, 4, (70, 200), (70, 300)), pel=[18, 16]) + [K(0.90, "snap", b=REST, pel=[0, 0])],
        jit(0.14, 0.42) + [cue("arc", 0.30, "hand_f", HF, to=HN, to_on="hand_n"), cue("arc", 0.35, "hand_f", HF, to=HN, to_on="hand_n"), send("lightning", "hand_f", HF, 0.05, hard=1.1), send("lightning", "hand_n", HN, 0.04, hard=0.9), cue("sparks", 0.49, "foe", (0, -90), n=18), cue("shake", 0.47, size=6)], impact=0.49, fx="melee", stand=True, big=True, edge={"bone": "none"})
    return s.d


def patroness_monkey():
    """It has a glass it does not understand and will not give it back. Rules: the glass is kept behind it or hugged; it is on you and off you before you have looked down. Fault to expect: an ape."""
    s = Foe("patroness_monkey", dyn={"tail_1": {"g": 0.1, "max": 10.0}, "tail_2": {"g": 0.15, "max": 14.0}, "tail_3": {"g": 0.2, "max": 20.0}})
    REST = dict(B(), astrolabe=0, upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    MAW, GLASS = (130, 320), (110, 370)
    s.move("Leap and Bite", "leap", 1.4, [K(0.18, "io", b=B(10, 8), pel=[-6, 14], lean=-2), K(0.34, "lin", b=B(14, 6), pel=[-12, 20], lean=-4), K(0.45, "out", b=B(-10, -14), pel=[40, -96], off=[10, 0], lean=8), K(0.50, "in", b=B(12, 14), pel=[56, -84], off=[16, 0], lean=14), K(0.56, "snap", b=B(8, -6), pel=[52, -86], off=[16, 0], lean=10), K(0.62, "snap", b=B(14, 14), pel=[52, -84], off=[16, 0], lean=14), K(0.74, "in", b=B(12, 4), pel=[-4, 16], off=[0, 0], lean=0), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.36, "floor", size=100), blood(0.50, -150, 80, (0.6, -0.6)), blood(0.62, -150, 80, (-0.6, -0.6)), bits(0.50, "foe", (0, -130), "8a7a5a", 5), cue("shake", 0.50, size=3), cue("dust", 0.74, "floor", size=90)], impact=0.498, fx="pierce", plant=False, free=True, **at_("head", 130, 320))
    CH_ = [K(round(0.20 + 0.045 * i, 3), "snap", b=B((-3 if i % 2 else 3), (-14 if i % 2 else 2), astrolabe=(6 if i % 2 else -6)), pel=[0, (-8 if i % 2 else 2)]) for i in range(11)]
    s.move("Chatter", "chatter", 1.8, [K(0.14, "io", b=B(8, 12), pel=[0, 8])] + CH_ + [K(0.80, "lin", b=B(-4, -14), pel=[0, 0]), K(0.95, "io", b=dict(REST), pel=[0, 0])],
        [cue("breath", round(0.245 + 0.09 * i, 3), "head", MAW, size=46, way=[1, -0.1], go=110, **{"for": 0.5}) for i in range(5)] + [cue("light", 0.44, "astrolabe", GLASS, size=420, e="frost", hard=1.8, **{"for": 0.6}), send("gust", "astrolabe", GLASS, 0.24, of="cold", hard=0.7, last=True)], impact=0.58, fx="hex", stand=True, top=0.14)
    s.move("Scamper", "scamper", 1.6, [K(0.12, "snap", b=B(8, 10), pel=[0, 12]), K(0.22, "out", b=B(14, -16), pel=[-26, -26], lean=-4), K(0.30, "in", b=B(16, 0), pel=[-50, 12]), K(0.38, "out", b=B(14, -14), pel=[-70, -20], lean=-4), K(0.46, "in", b=B(16, 2), pel=[-88, 14], lean=0), K(0.52, "snap", b=B(2, -20), pel=[-88, 4]), K(0.76, "lin", b=B(2, -22), pel=[-88, 4]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.13, "floor", size=90), cue("dust", 0.30, "floor", size=80), cue("dust", 0.46, "floor", size=90), cue("light", 0.52, "astrolabe", GLASS, size=300, e="frost", hard=1.2, **{"for": 0.5})], impact=0.30, fx="ward")
    return s.d


def gate_mastiff():
    """Everything it does ends at the end of the chain. Rules: it goes for you, the collar stops it, and the teeth shut where you were or where you are. The head comes round last. Fault to expect: a free dog."""
    s, P, REST, CROUCH, FLY = hound("gate_mastiff", tether={"chain": {"to": "floor", "end": [690, 640]}})
    MAW = (100, 420)
    taut = lambda t: [cue("sparks", t, "neck", (259, 502), n=9, hard=0.8), cue("chips", t, "neck", (259, 480), n=6, hard=0.7), cue("shake", t, size=4)]
    s.move("Chain-Length Bite", "chain_", 1.7, [K(0.20, "io", b=dict(P(2, 5, 3, 0), **CROUCH), pel=[-18, 18]), K(0.36, "lin", b=dict(P(3, 7, 4, -2, 10), **CROUCH), pel=[-28, 24]), K(0.47, "in", b=dict(P(-4, -2, -6, -6, 30), **limbs(fn=(-34, 12, -4), ff=(-28, 10, -4), hn=(22, -8, 4), hf=(18, -6, 4))), pel=[34, -6]), K(0.50, "snap", b=P(0, 4, 6, 10, -6), pel=[38, 6]), K(0.58, "lin", b=P(0, 4, 8, 10, -6), pel=[36, 8]), K(0.63, "snap", b=P(-3, -3, -24, 8, -6), pel=[6, 2]), K(0.74, "io", b=P(1, 4, 4, 4, -4), pel=[18, 8]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.38, "floor", size=200), blood(0.50, -80, 130, (0.6, -0.6)), cue("chips", 0.50, "foe", (0, -80), n=12), cue("shake", 0.50, size=6), *taut(0.63), blood(0.64, -80, 100, (-0.9, -0.4))], impact=0.497, fx="pierce", big=True, **at_("jaw", 80, 430))
    s.move("Lunge", "lunge", 1.6, [K(0.20, "io", b=dict(P(3, 5, 4, 2), **CROUCH), pel=[-20, 18]), K(0.36, "lin", b=dict(P(4, 7, 6, 2), **CROUCH), pel=[-32, 24]), K(0.45, "out", b=dict(P(-8, -3, -6, 2, 20), **limbs(fn=(-54, 20, -6), ff=(-40, 16, -6), hn=(16, 0, 0), hf=(16, 0, 0))), pel=[28, -14]), K(0.53, "in", b=dict(P(4, 5, 8, 8, -4), **limbs(fn=(-18, 6, 0), ff=(-12, 6, 0))), pel=[44, 14]), K(0.70, "lin", b=P(3, 4, 7, 6, 4), pel=[40, 12]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.38, "floor", size=210), *taut(0.47), *thud(0.532, 290, 11, 11), blood(0.532, -70, 140, (0.8, -0.4)), cue("chips", 0.532, "foe", (0, -40), n=12)], impact=0.53, fx="crush", big=True, **at_("leg_fn_3", 300, 620))
    s.move("Snap", "snap_", 1.1, [K(0.24, "io", b=P(-2, -3, -10, -14, 4), pel=[-14, 4]), K(0.38, "lin", b=P(-2, -3, -11, -16, 8), pel=[-16, 4]), K(0.48, "in", b=P(1, 4, 6, 4, 32), pel=[28, 4]), K(0.505, "snap", b=P(1, 4, 8, 10, -6), pel=[32, 6]), K(0.58, "lin", b=P(1, 4, 8, 9, -6), pel=[30, 6]), K(0.95, "io", b=REST, pel=[0, 0])],
        [blood(0.505, -90, 100, (0.5, -0.8)), cue("breath", 0.52, "jaw", MAW, size=90, way=[1, -0.3], go=60), cue("chips", 0.505, "foe", (0, -90), n=6), cue("shake", 0.505, size=4)], impact=0.502, fx="pierce", **at_("jaw", 80, 430))
    for c in as_one(s.d).values():      # a step back would put its heel in the block
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            if "pel" in k: k["pel"][0] = max(0, k["pel"][0])
    return s.d


# ================================================================== shambling
def HUM(*props):
    """A walker of two arms at rest, its props still."""
    return dict(B(), upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0, **{p: 0 for p in props})


def barrow_draugr():
    """Dead, and under orders. The axe has been up since they closed the lid. Rules: nothing hurries till the axe falls, and then the fall takes him with it; his head arrives after. Fault to expect: a lively skeleton."""
    s = Foe("barrow_draugr", dyn={"cape": {"g": 0.3, "max": 12.0}, "hair": {"g": 0.3, "max": 14.0}})
    F = lambda p, at, way: s.to(p, "f", at, "axe", way)
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = HUM("axe"); CHEST = (150, 260)
    mould = lambda t, n=5: bits(t, "torso", CHEST, "5a4e3e", n, 0.5, (0, 1))
    s.move("Grave Axe", "grave", 1.7, [K(0.20, "io", b=F(B(-6, 6), (146, 92), -166), pel=[-6, 6], lean=-2), K(0.40, "io", b=F(B(-14, 12), (176, 96), 168), pel=[-14, 10], lean=-4), K(0.47, "lin", b=F(B(-15, 13), (180, 98), 164), pel=[-15, 10], lean=-4), K(0.55, "in", b=F(B(14, -10), (26, 250), 20), pel=[16, 18], lean=5), K(0.60, "out", b=F(B(24, 10), (40, 262), 30), pel=[20, 30], lean=7), K(0.76, "lin", b=F(B(25, 16), (42, 264), 31), pel=[20, 32], lean=7), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [mould(0.24), mould(0.56, 9), *thud(0.555, 210, 8, 8), blood(0.555, -110, 150, (0.5, -0.9)), cue("chips", 0.555, "foe", (0, -100), n=12)], impact=0.55, fx="melee", big=True, edge={"bone": "axe"})
    # the empty hand. It takes hold, and that is all it does
    s.move("Cold Grip", "grip", 1.9, [K(0.22, "io", b=N(B(-3, 4), (150, 330), 10), pel=[-4, 6]), K(0.38, "io", b=N(B(8, 4), (60, 290), -8), pel=[10, 8], lean=3), K(0.46, "in", b=N(B(9, -8), (14, 292), -8), pel=[20, 12], lean=6), K(0.49, "snap", b=N(B(9, -8), (16, 294), 16), pel=[20, 12], lean=6)] + [K(round(0.52 + 0.03 * i, 3), "lin", b=N(B(9, (-5 if i % 2 else -9)), (14 + 6 * (i % 2), 294), 16), pel=[19, 13], lean=6) for i in range(8)] + [K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [mould(0.24), cue("cold", 0.47, "hand_n", (60, 300), till=0.74, every=0.03, size=90, way=[0.6, -0.3], go=50), cue("spikes", 0.49, "foe", (0, 4), size=70, n=6), cue("chips", 0.49, "foe", (0, -130), n=14), cue("chips", 0.60, "foe", (0, -120), n=8, hard=0.6), cue("shake", 0.49, size=3)], impact=0.485, fx="pierce", strike={"bone": "hand_n", "at": [62, 300]}, edge={"bone": "none"})
    s.move("Stand Its Ground", "stand_", 1.9, [K(0.20, "io", b=F(B(-4, 4), (110, 120), -150), pel=[-2, -4]), K(0.34, "in", b=F(B(10, 8), (58, 290), 72), pel=[0, 26]), K(0.38, "out", b=F(B(8, 4), (60, 286), 74), pel=[0, 23]), K(0.56, "io", b=F(B(6, -8), (60, 288), 74), pel=[0, 20]), K(0.78, "lin", b=F(B(6, -9), (60, 288), 74), pel=[0, 21]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.345, "floor", (60, 0), size=230, n=9), mould(0.35, 9), cue("shake", 0.345, size=6), cue("spikes", 0.37, "floor", (70, 4), size=80, n=6), cue("spikes", 0.40, "floor", (-40, 4), size=64, n=5), cue("cold", 0.38, "floor", (20, -20), till=0.6, every=0.05, size=170, way=[0, -0.4], go=40)], impact=0.36, fx="ward")
    return s.d


def mold_wight():
    """There is no one under it. What moves is the mould, and it moves as a thing does that is learning to. Rules: one arm, then the body, then the other arm; something comes off it at every stop. Fault to expect: a man in
    a suit."""
    s = Foe("mold_wight", dyn={"shroud": {"g": 0.3, "max": 14.0}})
    A = lambda t, h, f=None, n=None, j=0: (lambda p: s.to(p, "n", n) if n else p)(s.to(B(t, h, jaw=j), "f", f) if f else B(t, h, jaw=j))
    REST = dict(HUM(), jaw=0); CHEST = (165, 260)
    spore = lambda t, z=110, on="torso", at=CHEST, way=(0, -1), **k: cue("breath", t, on, at, size=z, way=way, go=60, col="9a9650", **k)
    s.move("Spore Shroud", "shroud_", 2.1, [K(0.20, "io", b=A(12, 16, (110, 300), (150, 330)), pel=[0, 20]), K(0.40, "io", b=A(-8, -14, (60, 70), (60, 220), 14), pel=[0, -4])] + [K(round(0.46 + 0.045 * i, 3), "snap", b=A((-10 if i % 2 else -5), -14, ((54, 76) if i % 2 else (70, 64)), ((52, 210) if i % 2 else (68, 232)), 16), pel=[(5 if i % 2 else -5), -4]) for i in range(6)] + [K(0.78, "lin", b=A(-6, -8, (64, 80), (64, 226), 6), pel=[0, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [spore(0.44 + 0.04 * i, 150, way=((-1) ** i * 0.7, -0.5)) for i in range(7)] + [cue("fume", 0.46, "floor", (0, -60), till=0.72, every=0.05, size=170, way=[-1, -0.1], go=150, col="8a8648"), cue("dust", 0.22, "floor", size=130)], impact=0.50, fx="buff")
    s.move("Grave Chill", "chill", 1.8, [K(0.20, "io", b=A(-4, 8, (110, 240), None), pel=[-4, 6]), K(0.36, "io", b=A(-8, -4, (80, 120), None, 8), pel=[-8, 4], lean=-2), K(0.46, "in", b=A(10, -8, (10, 190), None, 26), pel=[8, 8], lean=3)] + [K(round(0.50 + 0.04 * i, 3), "lin", b=A(10, (-10 if i % 2 else -6), (8 + 6 * (i % 2), 190), None, (28 if i % 2 else 22)), pel=[8, 8], lean=3) for i in range(6)] + [K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("cold", 0.44, "head", (105, 205), till=0.70, every=0.02, size=120, way=[1, 0], go=300), send("gust", "head", (105, 205), 0.20, of="cold", hard=0.9), cue("spikes", 0.60, "foe", (0, 4), size=64, n=5)], impact=0.58, fx="hex", stand=True)
    # the hand comes down over the face and does not come off
    s.move("Smothering Claw", "smother", 1.8, [K(0.20, "io", b=A(-5, 6, (90, 110), (170, 330)), pel=[-6, 8]), K(0.36, "io", b=A(-12, 6, (100, 60), (180, 330), 10), pel=[-12, 6], lean=-3), K(0.47, "in", b=A(12, -4, (6, 170), (90, 300), 20), pel=[18, 12], lean=6), K(0.56, "io", b=A(18, 2, (16, 210), (50, 240), 24), pel=[22, 22], lean=8), K(0.76, "lin", b=A(19, 4, (18, 216), (50, 246), 20), pel=[22, 26], lean=8), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [spore(0.20, 80, "hand_f", (40, 150))] + [cue("breath", 0.48 + 0.045 * i, "foe", (0, -150), size=110, way=[(-1) ** i * 0.6, -0.5], go=50, col="9a9650") for i in range(6)] + [bits(0.475, "foe", (0, -150), "5c6a3a", 9, 0.8), cue("shake", 0.475, size=4)], impact=0.47, fx="crush", big=True, strike={"bone": "hand_f", "at": [20, 150]}, edge={"bone": "none"})
    s.move("Fur Over", "fur", 2.0, [K(0.22, "io", b=A(10, 14, (140, 300), (150, 310)), pel=[0, 22]), K(0.36, "io", b=A(18, 22, (160, 340), (172, 326)), pel=[0, 42]), K(0.52, "io", b=A(16, 20, (160, 338), (172, 324)), pel=[0, 38]), K(0.66, "io", b=A(19, 23, (160, 342), (172, 328)), pel=[0, 43]), K(0.80, "io", b=A(6, 4, (104, 262), (104, 268), 4), pel=[0, 10]), K(0.96, "io", b=REST, pel=[0, 0])],
        [spore(0.36 + 0.05 * i, 130, way=((-1) ** i * 0.5, -0.7)) for i in range(7)] + [bits(0.37, "torso", CHEST, "6d7a44", 10, 0.5, (0, 1)), cue("dust", 0.36, "floor", size=150)], impact=0.40, fx="ward")
    return s.d


def rot_witch():
    """She salts the dead. She has done it for so long that she cannot straighten, and sees no reason to. Rules: the bowl stays level whatever she does; everything comes out of the bowl; she looks at the bowl and only then at
    them. Fault to expect: a witch with both arms in the air."""
    s = Foe("rot_witch", dyn={"bowl": "upright", "herbs": {"g": 0.35, "max": 14.0}, "apron": {"g": 0.2, "max": 7.0}})
    A = lambda t, h, n=None, f=None, turn=0, hood=0: (lambda p: s.to(p, "n", n, turn=turn) if n else p)(s.to(B(t, h, hood=hood), "f", f) if f else B(t, h, hood=hood))
    REST = dict(HUM("bowl"), hood=0)
    BOWL, TIPS = (95, 530), (95, 505)
    salt = lambda t, on="hand_n", at=TIPS, n=8, way=(1, -0.2), hard=0.9: cue("shards", t, on, at, n=n, col="dfe6e4", hard=hard, way=way, big=4.0)
    green = lambda t, z=110, **k: cue("fume", t, "bowl", BOWL, size=z, way=[0.1, -1], go=70, col="7c8a3c", **k)
    s.move("Plague Salts", "salts", 1.9, [K(0.18, "io", b=A(4, 8, (130, 500)), pel=[0, 8]), K(0.28, "io", b=A(5, 10, (126, 510), turn=14), pel=[0, 10]), K(0.42, "io", b=A(-5, -6, (236, 520), turn=30), pel=[-6, 2], lean=-2), K(0.50, "snap", b=A(7, -12, (22, 540), turn=-12), pel=[8, 8], lean=3), K(0.72, "lin", b=A(7, -12, (24, 542), turn=-10), pel=[8, 8], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [green(0.20, till=0.46, every=0.06), salt(0.29, n=5, hard=0.3, way=(0, 1)), salt(0.485, n=18, hard=1.7), send("gust", "hand_n", TIPS, 0.20, of="spores", hard=0.8, last=True), cue("fume", 0.60, "foe", (0, -70), till=0.76, every=0.04, size=130, way=[0, -1], go=40, col="7c8a3c"), cue("shards", 0.60, "foe", (0, -110), n=10, col="dfe6e4", hard=0.7, big=4.0)], impact=0.595, fx="hex", stand=True, top=0.40)
    # she lifts her hand off the bowl, and what is under the floor comes with it
    s.move("Raise the Dead", "raise", 2.4, [K(0.18, "io", b=A(6, 10, (150, 620), turn=20), pel=[0, 16]), K(0.28, "lin", b=A(7, 11, (150, 626), turn=20), pel=[0, 18]), K(0.56, "io", b=A(-6, -10, (20, 440), turn=-34), pel=[0, -4]), K(0.74, "lin", b=A(-7, -12, (14, 424), turn=-36), pel=[0, -5]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.30, "floor", (-60, 0), size=170, n=6), cue("fume", 0.30, "floor", (-60, -10), till=0.70, every=0.03, size=170, way=[-0.5, -1], go=110, col="6f7f4a"), green(0.36, till=0.7, every=0.07), cue("crown", 0.44, "floor", (-130, 4), size=100), cue("stamp", 0.46, "floor", (-200, 0), size=190, n=7), cue("shake", 0.32, size=3, **{"for": 0.9})], impact=0.54, fx="heal")
    # she lifts the bowl to her mouth and blows across it
    s.move("Wasting Curse", "curse", 2.2, [K(0.20, "io", b=A(-4, 4, (200, 480), (140, 590)), pel=[-2, 4]), K(0.36, "io", b=A(-8, -2, (210, 540), (112, 556)), pel=[-6, 0], lean=-2), K(0.44, "lin", b=A(-10, -4, (210, 540), (112, 552)), pel=[-7, -2], lean=-2), K(0.50, "snap", b=A(6, 14, (200, 560), (84, 580)), pel=[6, 8], lean=3), K(0.74, "lin", b=A(9, 17, (200, 566), (80, 584)), pel=[8, 10], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drawn", 0.30, "head", (90, 450), size=60, n=6, hard=0.5), cue("breath", 0.49, "bowl", BOWL, till=0.72, every=0.012, size=150, way=[1, -0.15], go=360, col="a8ab7a", **{"for": 1.1}), salt(0.50, "bowl", BOWL, 16, (1, -0.3), 1.6), salt(0.58, "bowl", BOWL, 16, (1, -0.2), 1.6), send("gust", "bowl", BOWL, 0.30, of="spores", hard=1.5)], impact=0.66, fx="hex_all", top=0.40)
    s.move("Frost Nail", "nail", 1.8, [K(0.18, "io", b=A(3, 6, (140, 470)), pel=[0, 6]), K(0.36, "io", b=A(-9, -8, (16, 452), turn=-20), pel=[-6, -4], lean=-2), K(0.43, "lin", b=A(-10, -9, (16, 446), turn=-22), pel=[-7, -5], lean=-2), K(0.50, "in", b=A(14, 8, (96, 566), turn=26), pel=[8, 18], lean=4), K(0.72, "lin", b=A(14, 9, (98, 568), turn=26), pel=[8, 18], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("cold", 0.22, "hand_n", TIPS, till=0.48, every=0.03, size=70, way=[0, -1], go=30), cue("chips", 0.34, "hand_n", TIPS, n=6, hard=0.3), send("frost", "hand_n", TIPS, 0.14, hard=1.1, n=2, high=10.0), cue("spikes", 0.565, "foe", (0, 4), size=90, n=6), cue("chips", 0.565, "foe", (0, -110), n=16, hard=1.1), cue("cold", 0.57, "foe", (0, -90), size=170), cue("shake", 0.565, size=4)], impact=0.56, fx="pierce", stand=True, edge={"bone": "none"})
    s.move("Embalm", "embalm", 2.1, [K(0.18, "io", b=A(10, 8, (120, 530), turn=12), pel=[0, 18]), K(0.34, "io", b=A(20, -12, (30, 650), turn=-10), pel=[4, 34])] + [K(round(0.40 + 0.05 * i, 3), "io", b=A(21, -11, (20 + 40 * (i % 2), 656 - 10 * (i % 2)), turn=(-24 if i % 2 else 10)), pel=[4, 36]) for i in range(7)] + [K(0.95, "io", b=REST, pel=[0, 0])],
        [green(0.20, 90, till=0.7, every=0.1)] + [salt(0.40 + 0.05 * i, n=7, way=(0.4, 1), hard=0.5) for i in range(7)], impact=0.46, fx="heal")
    return s.d


def scalded_attendant():
    """He has been told to keep them clean. His own skin goes on the towel. Rules: small quick steps of a servant and the flinch of the burnt; he bows before and after. Fault to expect: a fighter."""
    s = Foe("scalded_attendant", grips=[{"prop": "towel", "side": "f"}], dyn={"towel": {"g": 1.0, "z": 0.9, "max": 180, "i": 0.03, "f": 12, "free": True}, "towel_end": "plumb"})
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = HUM("towel"); WET = (96, 300)
    drip = lambda a, b, n=1: cue("drip", a, "towel", WET, till=b, every=0.05, n=n, size=50)
    s.move("Wet Towel", "wet", 1.5, [K(0.14, "io", b=N(B(12, 14), (112, 300)), pel=[0, 8]), K(0.34, "io", b=N(B(-10, 4), (142, 236), 8), pel=[-10, 4], lean=-3), K(0.42, "lin", b=N(B(-11, 4), (139, 232), 10), pel=[-11, 4], lean=-3), K(0.495, "snap", b=N(B(14, -4), (64, 214), -20), pel=[16, 8], lean=5), K(0.54, "snap", b=N(B(10, -2), (80, 232), -6), pel=[14, 8], lean=4), K(0.78, "io", b=N(B(14, 16), (104, 290)), pel=[2, 8], lean=1), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [drip(0.14, 0.44), cue("splash", 0.50, "towel", WET, size=190, way=[1, -0.3]), cue("splash", 0.51, "foe", (0, -130), size=230, way=[1, -0.3]), cue("steam", 0.52, "foe", (0, -120), till=0.66, every=0.05, size=110, way=[0, -1], go=60), cue("crown", 0.60, "foe", (0, 6), size=80), cue("shake", 0.505, size=3)], impact=0.50, fx="melee", strike={"bone": "hand_n", "at": [72, 284]}, edge={"bone": "none"})
    s.move("Towel Hook", "hook", 1.9, [K(0.16, "io", b=N(B(-8, 4), (142, 240), 6), pel=[-8, 4], lean=-2), K(0.24, "lin", b=N(B(-9, 4), (139, 236), 8), pel=[-9, 4], lean=-2), K(0.31, "snap", b=N(B(12, -6), (56, 210), -18), pel=[12, 8], lean=4), K(0.44, "lin", b=N(B(12, -6), (56, 212), -18), pel=[12, 8], lean=4), K(0.52, "heave", b=N(B(-16, 6), (164, 322), 14), pel=[-22, 20], lean=-7), K(0.60, "io", b=N(B(6, -2), (84, 262)), pel=[4, 8], lean=2), K(0.70, "heave", b=N(B(-20, 8), (168, 328), 15), pel=[-28, 24], lean=-8), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.295, "hand_n", (72, 284), what="tether", of="linen", last=True, high=90.0, hold=0.55, home=0.3, hard=0.9, **{"for": 0.18}), cue("splash", 0.395, "foe", (0, -100), size=150, way=[-0.6, -0.4]), drip(0.44, 0.72), cue("dust", 0.54, "foe", size=110)], impact=0.395, fx="melee", stand=True, edge={"bone": "none"})
    # he scrubs. It is what it is for. He leans on it
    s.move("Scrub", "scrub", 1.8, [K(0.18, "io", b=N(B(-5, 8), (150, 270)), pel=[-6, 6]), K(0.30, "in", b=N(B(14, 8), (62, 230)), pel=[16, 10], lean=5)] + [K(round(0.36 + 0.055 * i, 3), "io", b=N(B((20 if i % 2 else 8), (10 if i % 2 else 4)), ((40, 268) if i % 2 else (136, 282)), (-14 if i % 2 else 14)), pel=[(26 if i % 2 else 4), 16], lean=(7 if i % 2 else 2)) for i in range(7)] + [K(0.82, "io", b=N(B(16, 20), (112, 300)), pel=[2, 10], lean=1), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [q for i in range(4) for q in (cue("splash", 0.305 + 0.11 * i, "foe", (0, -140 + 25 * i), size=130, way=[(-1) ** i * 0.7, -0.5]), cue("steam", 0.33 + 0.11 * i, "foe", (0, -110), size=120, way=[0, -1], go=70), blood(0.36 + 0.11 * i, -120 + 20 * i, 70, ((-1) ** i * 0.5, 0.6)))], impact=0.30, fx="crush", strike={"bone": "hand_n", "at": [72, 284]}, edge={"bone": "none"})
    return s.d


def drowned_bosun():
    """He still has a ship to run. The whistle is never far from his mouth. Rules: orders first: he blows, he points, and only then does he do anything himself; water runs out of his sleeves. Fault to expect: a pirate."""
    s = Foe("drowned_bosun", dyn={"call_chain": "plumb", "coat_skirt": {"g": 0.2, "max": 9.0}})
    F = lambda p, at, way: s.to(p, "f", at, "axe", way)
    REST = HUM("axe", "whistle"); PIPE = (143, 184)
    note = lambda t, n=0: [cue("breath", t, "whistle", PIPE, size=40, way=[1, -0.2], go=90, **{"for": 0.5}), cue("drip", t, "whistle", PIPE, n=3, size=24)]
    WET = (70, 300)
    s.move("Silver Whistle", "whistle_", 2.0, [K(0.14, "io", b=B(-5, -4), pel=[-2, 0]), K(0.20, "snap", b=F(B(-8, -12), (110, 320), -30), pel=[-2, -4])] + [K(round(0.26 + 0.06 * i, 3), "lin", b=B((-10 if i % 2 else -7), (-16 if i % 2 else -11)), pel=[-2, -4 - 2 * (i % 2)]) for i in range(5)] + [K(0.62, "snap", b=F(B(8, -4), (60, 200), -24), pel=[6, 6], lean=2), K(0.80, "lin", b=F(B(8, -5), (60, 200), -24), pel=[6, 6], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for t in (0.21, 0.27, 0.33, 0.45) for q in note(t)] + [cue("light", 0.45, "whistle", PIPE, size=260, e="frost", hard=1.4, **{"for": 0.5}), cue("drip", 0.62, "axe", WET, n=6, size=60)], impact=0.45, fx="buff")
    s.move("Boarding Axe", "board", 1.7, [K(0.18, "io", b=F(B(-4, 4), (150, 230), -80), pel=[-6, 6], lean=-1), K(0.36, "io", b=F(B(-15, 8), (112, 84), -112), pel=[-14, 8], lean=-4), K(0.44, "lin", b=F(B(-16, 8), (114, 78), -116), pel=[-15, 8], lean=-4), K(0.53, "in", b=F(B(16, -6), (84, 250), 16), pel=[20, 20], lean=7), K(0.57, "out", b=F(B(21, 2), (88, 290), 44), pel=[22, 28], lean=8), K(0.74, "lin", b=F(B(20, 0), (88, 288), 44), pel=[21, 26], lean=7), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.34, "axe", WET, till=0.5, every=0.04, n=2, size=60), *thud(0.532, 250, 9, 8), blood(0.532, -120, 160, (0.6, -0.9)), cue("splash", 0.535, "foe", (0, -110), size=130, way=[1, -0.5])], impact=0.528, fx="melee", big=True, edge={"bone": "axe"})
    s.move("Haul Away", "haul", 2.1, [K(0.12, "io", b=F(B(-6, 2), (160, 260), -40), pel=[-6, 2], lean=-2), K(0.24, "snap", b=F(B(12, -6), (64, 220), -20), pel=[12, 8], lean=4), K(0.36, "lin", b=F(B(12, -6), (64, 222), -20), pel=[12, 8], lean=4)] + [k for i in range(3) for k in (K(round(0.45 + 0.13 * i, 3), "heave", b=F(B(-24, 8), (196, 330), -30), pel=[-30, 26], lean=-9), K(round(0.51 + 0.13 * i, 3), "io", b=F(B(8, -4), (76, 240), -22), pel=[10, 8], lean=3))] + [K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.225, "axe", (36, 270), what="tether", of="rope", last=True, high=110.0, hold=0.85, home=0.3, **{"for": 0.22}), cue("splash", 0.34, "foe", (0, -90), size=130, way=[-0.5, -0.5])] + [q for i in range(3) for q in (*note(0.43 + 0.13 * i), cue("dust", 0.45 + 0.13 * i, "foe", size=110), cue("shake", 0.45 + 0.13 * i, size=2.5))], impact=0.335, fx="melee", stand=True, edge={"bone": "none"})
    s.move("Belay", "belay", 1.8, [K(0.16, "io", b=F(B(-4, -4), (110, 230), -60), pel=[0, -2]), K(0.30, "in", b=F(B(10, 6), (96, 330), 74), pel=[4, 22]), K(0.34, "out", b=F(B(8, 2), (98, 322), 76), pel=[4, 18]), K(0.44, "snap", b=B(-4, -12), pel=[2, 12]), K(0.76, "lin", b=B(-4, -13), pel=[2, 12]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.305, "floor", (110, 0), size=170, n=6), cue("shake", 0.305, size=4), *note(0.45), *note(0.53), cue("crown", 0.31, "floor", (100, 4), size=130), cue("splash", 0.31, "floor", (110, -10), size=130, way=[0.4, -1])], impact=0.45, fx="ward")
    return s.d


def bloated():
    """It is mostly gas. What is left of him is somewhere behind it, carrying it about. Rules: the belly goes first and arrives last; the arms have nothing to do with it; each move costs it something. Fault to expect: a fat man."""
    s = Foe("bloated", auto_dyn=False)
    b = lambda t, h, p=(0, 0), **k: dict(B(t, h), **k)
    REST = dict(HUM(), belly=0); O = {"belly": [0, 0]}
    NAVEL, MOUTH, SPLIT = (80, 290), (120, 140), (110, 350)
    gas = lambda t, on="belly", at=NAVEL, z=110, way=(0.6, -0.4), **k: cue("fume", t, on, at, size=z, way=way, go=70, col="8f9a5a", **k)
    s.move("Ooze", "ooze", 2.0, [K(0.18, "io", b=dict(B(-6, -6), belly=3, upperarm_f=10, upperarm_n=-8), pel=[-4, 0], s={"belly": [-4, -4]}), K(0.32, "io", b=dict(B(10, 16), belly=-3, upperarm_f=-12, forearm_f=-14, upperarm_n=12), pel=[4, 22], s={"belly": [3, 10]})] + [K(round(0.38 + 0.05 * i, 3), "snap", b=dict(B((13 if i % 2 else 9), (19 if i % 2 else 12)), belly=(3 if i % 2 else -3)), pel=[4, 22 + 4 * (i % 2)], s={"belly": [(5 if i % 2 else 1), (13 if i % 2 else 8)]}) for i in range(6)] + [K(0.80, "io", b=dict(B(-3, -8), belly=0), pel=[0, 4], s=O), K(0.96, "io", b=REST, pel=[0, 0], s=O)],
        [cue("drip", 0.34, "belly", SPLIT, till=0.72, every=0.015, n=2, size=90, wet="venom"), cue("splash", 0.40, "belly", SPLIT, size=150, way=[0.5, 1], wet="venom"), cue("splash", 0.50, "belly", SPLIT, size=170, way=[0.6, 1], wet="venom"), send("along", "floor", (80, 0), 0.26, of="water", hard=0.9), gas(0.36, z=90, till=0.7, every=0.09), cue("crown", 0.60, "foe", (0, 6), size=110, wet="venom")], impact=0.58, fx="hex", stand=True, top=0.16)
    s.move("Heave", "heave", 1.8, [K(0.20, "io", b=dict(B(8, 10), belly=-4, upperarm_f=-16, upperarm_n=14), pel=[-10, 14], lean=2, s={"belly": [-5, 6]}), K(0.38, "io", b=dict(B(12, 14), belly=-7, upperarm_f=-24, upperarm_n=20), pel=[-20, 22], lean=3, s={"belly": [-9, 10]}), K(0.50, "in", b=dict(B(-16, 6), belly=9, upperarm_f=34, upperarm_n=-26), pel=[28, 4], lean=-6, s={"belly": [13, -6]}), K(0.54, "snap", b=dict(B(-12, 12), belly=-6, upperarm_f=24, upperarm_n=-14), pel=[24, 8], lean=-4, s={"belly": [-8, 4]}), K(0.59, "io", b=dict(B(-12, -6), belly=5), pel=[24, 8], lean=-4, s={"belly": [6, 2]}), K(0.66, "io", b=dict(B(-8, 2), belly=-3), pel=[20, 8], lean=-3, s={"belly": [-3, 1]}), K(0.95, "io", b=REST, pel=[0, 0], lean=0, s=O)],
        [cue("dust", 0.38, "floor", size=130), *thud(0.502, 260, 8, 9), cue("splash", 0.505, "foe", (0, -90), size=180, way=[1, -0.2], wet="venom"), gas(0.52, "belly", SPLIT, 130), cue("breath", 0.505, "head", MOUTH, size=90, way=[1, -0.4], go=80, col="a7a56a")], impact=0.50, fx="crush", big=True, strike={"bone": "belly", "at": [44, 290]}, edge={"bone": "none"})
    # it does not fit any more. He looks down at it
    s.move("Burst", "burst_", 2.0, [K(0.16, "io", b=dict(B(4, 22), belly=-2, upperarm_f=14, upperarm_n=-10), pel=[0, 6], s={"belly": [2, 2]})] + [K(round(0.24 + 0.032 * i, 3), "lin", b=dict(B(-3 - i, (20 - 3 * i) + (4 if i % 2 else -4)), belly=(4 if i % 2 else -4), upperarm_f=14 + 5 * i, upperarm_n=-10 - 5 * i), pel=[0, 6 - 2 * i], s={"belly": [(3 + i if i % 2 else 1), -i]}) for i in range(9)] + [K(0.56, "snap", b=dict(B(-26, -34), belly=10, upperarm_f=74, forearm_f=-20, upperarm_n=-70, forearm_n=20), pel=[-10, 0], lean=-6, s={"belly": [14, -12]}), K(0.74, "io", b=dict(B(20, 24), belly=-6, upperarm_f=10, upperarm_n=-6), pel=[-6, 46], lean=2, s={"belly": [-4, 12]}), K(0.96, "lin", b=dict(B(24, 28), belly=-6, upperarm_f=6, upperarm_n=-2), pel=[-6, 52], lean=2, s={"belly": [-4, 14]})],
        [gas(0.24, "belly", SPLIT, 80, (0.4, 1), till=0.54, every=0.05), cue("shake", 0.30, size=2, **{"for": 0.6}), cue("splash", 0.555, "belly", NAVEL, size=480, way=[1, -0.5], wet="venom"), cue("splash", 0.56, "belly", NAVEL, size=360, way=[-0.6, -0.8], wet="venom"), blood(0.56, -60, 10), cue("spurt", 0.56, "belly", NAVEL, size=300, way=[1, -0.3]), bits(0.558, "belly", NAVEL, "8c9a78", 26, 2.0, (0.6, -0.7)), bits(0.558, "belly", NAVEL, "a14a3c", 16, 1.8, (1, -0.3)), cue("fume", 0.56, "belly", NAVEL, till=0.70, every=0.012, size=260, way=[1, -0.3], go=300, col="8f9a5a", **{"for": 1.6}), cue("shake", 0.555, size=13, **{"for": 0.5}), send("gust", "belly", NAVEL, 0.20, of="fume", hard=1.5), send("venom", "belly", NAVEL, 0.20, hard=0.9), cue("crown", 0.66, "foe", (0, 6), size=130, wet="venom")], impact=0.645, fx="hex_all", stand=True, big=True, top=0.22)
    return s.d


def deck_hand():
    """He went down singing and nobody has told him to stop. Rules: everything on the beat, a beat late; the cutlass keeps time; he grins at the one he cuts. Fault to expect: a swordsman."""
    s = Foe("deck_hand", dyn={"pistol": {"g": 0.2, "max": 8.0}})
    N = lambda p, at, way: s.to(p, "n", at, "cutlass", way)
    G = lambda p, at: s.to(p, "f", at)
    REST = HUM("cutlass"); MOUTH = (135, 150)
    sing = lambda t, z=60: cue("breath", t, "head", MOUTH, size=z, way=[1, -0.3], go=90, **{"for": 0.7})
    s.move("Cutlass", "cut", 1.5, [K(0.18, "io", b=N(B(-6, 6), (262, 110), -140), pel=[-6, 4], lean=-1), K(0.34, "io", b=N(B(-14, 10), (300, 130), 176), pel=[-14, 8], lean=-4), K(0.42, "lin", b=N(B(-15, 10), (302, 134), 172), pel=[-15, 8], lean=-4), K(0.50, "in", b=N(B(14, -4), (110, 190), -10), pel=[18, 14], lean=6), K(0.55, "out", b=N(B(20, 0), (100, 262), 40), pel=[20, 20], lean=7), K(0.72, "lin", b=N(B(17, -12), (104, 262), 40), pel=[19, 18], lean=6), K(0.80, "io", b=N(B(8, -4), (210, 330), 92), pel=[10, 12], lean=3), K(0.88, "io", b=N(B(-2, 0), (300, 220), 176), pel=[0, 4], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.30, "cutlass", (320, 40), till=0.46, every=0.05, n=1, size=50), blood(0.50, -110, 160, (0.9, -0.5)), blood(0.52, -90, 110, (0.7, 0.4)), cue("shake", 0.50, size=5)], impact=0.495, fx="melee", edge={"bone": "cutlass"}, back=(0.0, 0.475, "n"))
    BEAT = [k for i in range(5) for k in (K(round(0.14 + 0.13 * i, 3), "io", b=G(N(B((-9 if i % 2 else 9), (10 if i % 2 else -10)), ((262, 120) if i % 2 else (222, 76)), (-120 if i % 2 else -150)), ((66, 250) if i % 2 else (60, 130))), pel=[(-12 if i % 2 else 12), 4]), K(round(0.14 + 0.13 * i + 0.055, 3), "in", b=B(0, 4), pel=[0, 16]))]
    s.move("Shanty", "shanty", 2.4, BEAT + [K(0.96, "io", b=REST, pel=[0, 0])],
        [q for i in range(5) for q in (sing(0.14 + 0.13 * i), cue("stamp", 0.195 + 0.13 * i, "floor", ((40 if i % 2 else -30), 0), size=90, n=3), cue("crown", 0.195 + 0.13 * i, "floor", ((40 if i % 2 else -30), 4), size=70))], impact=0.45, fx="buff")
    s.move("Sing Louder", "louder", 2.2, [K(0.18, "io", b=G(N(B(8, 12), (230, 130), -120), (100, 260)), pel=[0, 12]), K(0.34, "io", b=G(N(B(-8, -12), (244, 90), -140), (56, 140)), pel=[-4, -2], lean=-2), K(0.42, "snap", b=G(N(B(-14, -26), (262, 74), -150), (50, 110)), pel=[-6, -6], lean=-3)] + [K(round(0.45 + 0.03 * i, 3), "lin", b=B((-14 if i % 2 else -12), (-28 if i % 2 else -23)), pel=[-6, -6], lean=-3) for i in range(9)] + [K(0.80, "io", b=B(6, 8), pel=[2, 10], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [sing(0.22, 50), cue("breath", 0.42, "head", MOUTH, till=0.70, every=0.02, size=100, way=[1, -0.25], go=260, **{"for": 0.9}), cue("drip", 0.43, "head", MOUTH, till=0.66, every=0.03, n=2, size=40), send("gust", "head", MOUTH, 0.24, of="cold", hard=1.1), cue("shake", 0.42, size=2.5, **{"for": 0.9})], impact=0.60, fx="hex_all", stand=True, top=0.30)
    return s.d


def slag_slave():
    """He is fastened to a ball of slag and they have given him a back full of it to carry. Rules: the ball does not leave the floor, he goes round it and hauls on it; what he swings is the loose end with the hook. He
    never lets go because he cannot. Fault to expect: a flail fighter."""
    s = Foe("slag_slave", auto_dyn=False, tether={"chain": {"to": "root", "end": [300, 452]}}, dyn={"chain_up": {"g": 1.0, "z": 0.45, "max": 180.0, "i": 0.5, "f": 9.0, "free": True}})
    N = lambda p, at: s.to(p, "n", at)
    F = lambda p, at: s.to(p, "f", at)
    REST = HUM("chain_up"); BALL, LOAD, HOOK = (310, 452), (250, 230), (84, 320)
    # the loose end goes round once over his cage and comes down hook first
    s.move("Chain Swing", "swing", 1.8, [K(0.16, "io", b=dict(F(B(4, 8), (70, 250)), chain_up=0), pel=[2, 8]), K(0.26, "io", b=dict(F(B(-8, 4), (60, 150)), chain_up=90), pel=[-8, 4], lean=-2), K(0.36, "lin", b=dict(F(B(-12, 0), (96, 110)), chain_up=230), pel=[-12, 2], lean=-3), K(0.46, "lin", b=dict(F(B(-10, 0), (110, 104)), chain_up=400), pel=[-12, 2], lean=-3), K(0.54, "in", b=dict(F(B(18, 2), (20, 210)), chain_up=450), pel=[18, 14], lean=7), K(0.59, "out", b=dict(F(B(23, 6), (30, 270)), chain_up=400), pel=[20, 22], lean=8), K(0.76, "lin", b=dict(F(B(20, 8), (40, 274)), chain_up=360), pel=[19, 22], lean=7), K(0.95, "io", b=dict(REST, chain_up=360), pel=[0, 0], lean=0)],
        [cue("sparks", 0.34, "chain_up", HOOK, n=4, hard=0.4), *thud(0.542, 220, 8, 8), blood(0.542, -120, 130, (0.7, -0.7)), cue("sparks", 0.542, "foe", (0, -110), n=18), cue("embers", 0.542, "foe", (0, -90), n=14, hard=1.0), cue("dust", 0.56, "floor", size=130)], impact=0.538, fx="crush", big=True, strike={"bone": "hand_f", "at": [84, 300]}, edge={"bone": "chain_up"})
    # a hand back over the shoulder into the load
    s.move("Throw Slag", "throw", 1.7, [K(0.18, "io", b=F(B(4, 8), (120, 200)), pel=[0, 8]), K(0.34, "io", b=F(B(-10, 4), (196, 168)), pel=[-10, 10], lean=-3), K(0.42, "lin", b=F(B(-12, 4), (200, 172)), pel=[-12, 12], lean=-3), K(0.50, "snap", b=F(B(16, -8), (24, 220)), pel=[16, 12], lean=6), K(0.70, "lin", b=F(B(15, -8), (34, 250)), pel=[15, 13], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("embers", 0.34, "hand_f", (70, 250), till=0.50, every=0.02, n=3, hard=0.5), cue("light", 0.34, "hand_f", (70, 250), size=380, e="fire", hard=1.8, **{"for": 0.4}), cue("dust", 0.35, "torso", LOAD, size=80), send("hurl", "hand_f", (64, 250), 0.20, col="c8602c", n=5, high=90.0, big=1.5, last=True), cue("flame", 0.69, "foe", (0, 4), size=100), cue("sparks", 0.685, "foe", (0, -100), n=14), cue("embers", 0.685, "foe", (0, -90), n=18), cue("shake", 0.685, size=3)], impact=0.68, fx="pierce", stand=True, edge={"bone": "none"})
    # both heels in, and the whole chain with the ball on it is torn along the floor at them
    s.move("Drag the Chain", "drag_", 2.0, [K(0.18, "io", b=N(B(8, 8), (180, 330)), pel=[-6, 14], lean=-1), K(0.30, "io", b=N(B(16, 12), (190, 340)), pel=[-16, 24], lean=-2), K(0.42, "heave", b=N(B(26, 10), (120, 330)), pel=[22, 24], lean=8), K(0.50, "io", b=N(B(20, 6), (130, 330)), pel=[14, 20], lean=5), K(0.60, "heave", b=N(B(30, 12), (110, 334)), pel=[28, 30], lean=10), K(0.76, "lin", b=N(B(28, 10), (114, 334)), pel=[26, 30], lean=9), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.40, "floor", (-130, -18), till=0.64, every=0.03, n=5, way=[1, -0.4]), cue("embers", 0.40, "floor", (-130, -18), till=0.64, every=0.04, n=4, hard=0.6), cue("dust", 0.42, "floor", (-120, 0), size=170), cue("dust", 0.60, "floor", (-110, 0), size=190), cue("shake", 0.42, size=4), cue("shake", 0.60, size=6), send("along", "floor", (80, 0), 0.20, of="fire", hard=0.9), cue("stamp", 0.66, "foe", (0, 0), size=170, n=7), cue("sparks", 0.66, "foe", (0, -20), n=12)], impact=0.655, fx="quake", stand=True, edge={"bone": "none"})
    return s.d


def fungal_husk():
    """The gardener is the pot. The caps on his head lean toward whoever is warm and he goes after them. Rules: the crown moves first and the man is pulled along by it; his arms hang. Fault to expect: a man with a trowel."""
    s = Foe("fungal_husk", dyn={"skirt": {"g": 0.2, "max": 7.0}})
    N = lambda p, at, way: s.to(p, "n", at, "trowel", way)
    REST = dict(HUM("trowel"), crown=0); CAPS, MOUTH = (120, 50), (150, 145)
    C = lambda t, h, c, **k: dict(B(t, h, crown=c), **k)
    puff = lambda t, on="crown", at=CAPS, z=110, way=(0, -1), **k: cue("breath", t, on, at, size=z, way=way, go=70, col="b3a568", **k)
    s.move("Lurch", "lurch", 1.7, [K(0.18, "io", b=C(-6, -4, -10, upperarm_f=8, upperarm_n=-8), pel=[-8, 4], lean=-2), K(0.32, "io", b=N(C(-8, 4, 12), (262, 250), 130), pel=[-12, 8], lean=-3), K(0.46, "io", b=N(C(10, 6, 16), (150, 250), 20), pel=[14, 12], lean=5), K(0.52, "in", b=N(C(22, 8, 6), (100, 240), 8), pel=[24, 20], lean=9), K(0.57, "snap", b=N(C(24, -4, -14), (104, 262), 22), pel=[26, 24], lean=9), K(0.74, "lin", b=N(C(22, 2, -4), (106, 262), 22), pel=[24, 23], lean=8), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [puff(0.33), blood(0.52, -90, 120, (0.6, -0.6)), puff(0.53, z=150, way=(0.5, -0.5)), cue("shake", 0.52, size=5), cue("dust", 0.52, "foe", size=130)], impact=0.515, fx="pierce", big=True, edge={"bone": "trowel"})
    # he holds quite still, and the caps open
    s.move("Spore Burst", "burst_", 2.0, [K(0.18, "io", b=C(8, 14, 6), pel=[0, 14])] + [K(round(0.24 + 0.03 * i, 3), "lin", b=C((15 if i % 2 else 11), 19, (12 if i % 2 else 2)), pel=[(3 if i % 2 else -3), 22]) for i in range(7)] + [K(0.50, "snap", b=C(-17, -18, -20, upperarm_f=-24, upperarm_n=-38), pel=[-6, -10]), K(0.60, "io", b=C(-20, -20, -14, upperarm_f=-34, upperarm_n=-62), pel=[-10, -12]), K(0.76, "lin", b=C(-18, -18, -10, upperarm_f=-30, upperarm_n=-57), pel=[-9, -10]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("shards", 0.50, "crown", CAPS, n=10, col="d8c98a", hard=0.8, big=4.0)] + [puff(0.495 + 0.012 * i, "crown", (90 + 24 * (i % 4), 40 + 20 * (i % 3)), 190, ((-1) ** i * 0.8, -0.3)) for i in range(8)] + [cue("breath", 0.51, "torso", (210, 220), size=150, way=[-0.8, -0.3], go=70, col="b3a568"), send("gust", "crown", CAPS, 0.26, of="spores", hard=1.5), cue("shake", 0.50, size=3)], impact=0.63, fx="hex_all", stand=True, top=0.18)
    COUGH = [k for i, t in enumerate((0.34, 0.43, 0.52)) for k in (K(t - 0.045, "io", b=C(-5, -8, -6), pel=[-5, 2]), K(t, "snap", b=C(12 + 3 * i, 12 + 3 * i, 12), pel=[9, 10 + 3 * i]))]
    s.move("Spore Cough", "cough", 1.8, [K(0.16, "io", b=s.to(C(2, 6, 4), "f", (92, 262)), pel=[0, 4])] + COUGH + [K(0.72, "lin", b=C(16, 16, 4), pel=[8, 14]), K(0.95, "io", b=REST, pel=[0, 0])],
        [puff(t, "head", MOUTH, 110 + 20 * i, (1, -0.1), **{"for": 0.9}) for i, t in enumerate((0.34, 0.43, 0.52))] + [send("gust", "head", MOUTH, 0.16, of="spores", hard=0.9), cue("shards", 0.60, "foe", (0, -110), n=8, col="d8c98a", hard=0.6, big=4.0), cue("drip", 0.52, "head", MOUTH, n=4, size=20, wet="venom")], impact=0.60, fx="pierce", stand=True, edge={"bone": "none"})
    return s.d


def spore_deer():
    """What was a deer is the part below the neck. The antlers decide. Rules: the head is dragged about by what grows on it, the legs follow a step behind; it is still shy. Fault to expect: a healthy stag."""
    s, P, REST, CROUCH, FLY = hound("spore_deer", dyn={"ear": {"g": 0.2, "max": 12.0}, "antler_n": {"g": 0.05, "max": 3.0}, "antler_f": {"g": 0.05, "max": 3.0}})
    TREE, MOUTH = (100, 190), (100, 450)
    spore = lambda t, z=150, on="antler_n", at=TREE, way=(0, -1), **k: cue("breath", t, on, at, size=z, way=way, go=70, col="c9a2a8", **k)
    s.move("Antler Rake", "rake", 1.7, [K(0.18, "io", b=P(2, 3, 12, 10), pel=[-8, 8]), K(0.34, "io", b=dict(P(3, 5, 24, 26), **CROUCH), pel=[-20, 16]), K(0.42, "lin", b=dict(P(3, 5, 25, 28), **CROUCH), pel=[-22, 16]), K(0.51, "in", b=P(-3, -2, 12, 8), pel=[28, 2]), K(0.56, "snap", b=P(-6, -6, -18, -22), pel=[28, -6]), K(0.66, "io", b=P(0, 2, 10, 14), pel=[20, 4]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("dust", 0.36, "floor", size=170), spore(0.42, 120), blood(0.515, -80, 130, (0.4, -1)), blood(0.55, -130, 130, (0.2, -1)), cue("shards", 0.52, "foe", (0, -110), n=8, col="a8697a", hard=0.9), cue("shake", 0.515, size=6), spore(0.56, 160, way=(0.6, -0.6))], impact=0.51, fx="melee", big=True, **at_("antler_n", 60, 200))
    SH = [K(round(0.24 + 0.045 * i, 3), "lin", b=P((1 if i % 2 else -1), (3 if i % 2 else -3), (11 if i % 2 else -9), (17 if i % 2 else -15)), pel=[(3 if i % 2 else -3), 2]) for i in range(10)]
    s.move("Shake the Spores", "shake", 2.0, [K(0.16, "io", b=P(1, 3, 14, 16), pel=[0, 8])] + SH + [K(0.80, "io", b=P(-1, -2, -6, -8, 10), pel=[0, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [spore(0.25 + 0.045 * i, 170, at=(80 + 30 * (i % 4), 130 + 40 * (i % 3)), way=((-1) ** i * 0.9, -0.4)) for i in range(10)] + [cue("shards", 0.30, "antler_n", TREE, n=8, col="d9b7bf", hard=0.7, big=4.0), cue("shards", 0.48, "antler_n", TREE, n=8, col="d9b7bf", hard=0.7, big=4.0), send("gust", "antler_n", TREE, 0.30, of="spores", hard=1.5), cue("dust", 0.40, "floor", size=130)], impact=0.60, fx="hex_all", stand=True, top=0.16)
    # an ear, and every leg at once
    s.move("Bolt", "bolt_", 1.7, [K(0.10, "snap", b=dict(P(-1, -2, -14, -12), ear=-20), pel=[0, -2]), K(0.24, "lin", b=dict(P(-1, -2, -14, -12), ear=-20), pel=[0, -2]), K(0.32, "io", b=dict(P(3, 4, 2, 2), **CROUCH), pel=[8, 16]), K(0.42, "out", b=dict(P(-6, -4, -12, -10), **FLY), pel=[-24, -26], off=[-20, -18]), K(0.52, "in", b=dict(P(3, 4, 4, 2), **CROUCH), pel=[-28, 14], off=[-44, 0]), K(0.60, "io", b=dict(P(-1, -2, -12, -10), ear=-16), pel=[-20, 0], off=[-44, 0]), K(0.76, "lin", b=dict(P(-1, -2, -12, -10), ear=12), pel=[-20, 0], off=[-44, 0]), K(0.96, "io", b=dict(REST, ear=0), pel=[0, 0], off=[0, 0])],
        [cue("breath", 0.12, "head", MOUTH, size=70, way=[1, -0.2], go=50), cue("dust", 0.34, "floor", size=200), spore(0.42, 130), cue("dust", 0.52, "floor", (-60, 0), size=190), bits(0.34, "floor", (0, -6), "4a3b28", 8, 0.8)], impact=0.40, fx="ward", plant=True)
    return s.d


def bog_body():
    """Leather over sticks. He was held under, and he is very patient with others. Rules: the joints give in the wrong order, hand, elbow, shoulder; the noose swings last. Fault to expect: a lively zombie."""
    s = Foe("bog_body", dyn={"noose": {"g": 0.5, "max": 20.0}, "loin": {"g": 0.3, "max": 10.0}})
    A = lambda t, h, f=None, n=None: (lambda p: s.to(p, "n", n) if n else p)(s.to(B(t, h), "f", f) if f else B(t, h))
    REST = HUM()
    peat = lambda t, n=6, way=(0, 1): bits(t, "hand_f", (30, 200), "2e2318", n, 0.5, way)
    s.move("Peat Claw", "claw", 1.6, [K(0.18, "io", b=A(-4, 6, (90, 140), (250, 330)), pel=[-6, 6]), K(0.34, "io", b=A(-12, 8, (120, 90), (262, 320)), pel=[-12, 8], lean=-3), K(0.42, "lin", b=A(-13, 8, (122, 88), (264, 318)), pel=[-13, 8], lean=-3), K(0.50, "in", b=A(14, -4, (26, 190), (210, 340)), pel=[18, 16], lean=6), K(0.55, "out", b=A(21, 2, (50, 280), (190, 350)), pel=[20, 24], lean=7), K(0.72, "lin", b=A(20, 4, (52, 284), (190, 350)), pel=[20, 24], lean=7), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [peat(0.20), peat(0.50, 9, (1, 0.2)), blood(0.50, -120, 110, (0.8, 0.3)), blood(0.515, -105, 100, (0.8, 0.5)), blood(0.53, -90, 90, (0.7, 0.7)), cue("shake", 0.50, size=4)], impact=0.495, fx="melee", edge={"bone": "hand_f"}, strike={"bone": "hand_f", "at": [26, 200]})
    # both hands on them, and his whole weight, which is nothing, going down
    s.move("Drag Under", "under", 2.0, [K(0.20, "io", b=A(4, 4, (60, 220), (110, 250)), pel=[2, 8], lean=1), K(0.34, "in", b=A(14, -4, (34, 180), (66, 210)), pel=[20, 12], lean=6), K(0.42, "lin", b=A(15, -4, (34, 182), (66, 212)), pel=[20, 13], lean=6), K(0.58, "heave", b=A(30, 14, (60, 320), (90, 340)), pel=[14, 62], lean=6), K(0.64, "io", b=A(28, 10, (62, 312), (92, 334)), pel=[14, 54], lean=6), K(0.72, "heave", b=A(32, 16, (62, 326), (92, 346)), pel=[14, 66], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("crown", 0.44, "foe", (0, 6), size=90), cue("crown", 0.56, "foe", (-10, 6), size=150), cue("splash", 0.57, "foe", (0, -20), size=200, way=[0.3, -1]), cue("crown", 0.71, "foe", (20, 6), size=130), cue("stamp", 0.58, "foe", (0, 0), size=150, n=7, col="3a2d1e"), cue("shake", 0.58, size=5)], impact=0.575, fx="crush", strike={"bone": "hand_f", "at": [40, 210]}, edge={"bone": "none"})
    # no knees in it. He tips forward and has arrived
    s.move("Stiff Lunge", "lunge", 1.5, [K(0.18, "snap", b=A(-4, -8, (70, 190), (150, 230)), pel=[-6, 0], lean=-3), K(0.38, "lin", b=A(-5, -9, (60, 180), (120, 200)), pel=[-9, 0], lean=-5), K(0.50, "in", b=A(6, -12, (14, 190), (44, 200)), pel=[26, 8], lean=17), K(0.54, "snap", b=A(9, 8, (20, 206), (50, 214)), pel=[28, 12], lean=16), K(0.72, "lin", b=A(8, 6, (20, 206), (50, 214)), pel=[28, 12], lean=15), K(0.84, "snap", b=A(-2, 4), pel=[4, 4], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [peat(0.19, 5), blood(0.50, -110, 120, (1, -0.2)), peat(0.505, 9, (1, 0)), cue("shake", 0.50, size=4), cue("dust", 0.50, "foe", size=100)], impact=0.495, fx="pierce", strike={"bone": "hand_f", "at": [14, 205]}, edge={"bone": "none"})
    return s.d


def sin_eater():
    """He eats what they did so that they need not answer for it, and he is never full. Rules: eating is work, small quick bites with the shoulders round it; he looks up between, as a dog does. Fault to expect: a monk with bread."""
    s = Foe("sin_eater", grips=[{"prop": "loaf", "side": "f"}], dyn={"cloak": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}, "bowl": {"g": 0.3, "max": 10.0}, "coins": {"g": 0.3, "max": 10.0}})
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = HUM("loaf"); MOUTH, TABLE = (128, 200), (124, 320)
    crumb = lambda t, n=4: cue("shards", t, "head", MOUTH, n=n, col="c9a66a", hard=0.35, way=[0.2, 1], big=4.0)
    sin = lambda t, on="head", at=MOUTH, z=70, way=(1, 0), **k: cue("fume", t, on, at, size=z, way=way, go=60, col="3c3348", **k)
    BITE = lambda ts: [k for t in ts for k in (K(t - 0.035, "io", b=N(B(6, 4), (92, 268))), K(t, "snap", b=N(B(12, 18), (96, 262))))]
    # it comes off the other one as a dark thread, into the bread, and the bread into him
    s.move("Eat the Sin", "sin", 2.1, [K(0.18, "io", b=N(B(-3, -8), (84, 236)), pel=[2, 2]), K(0.36, "lin", b=N(B(-3, -8), (82, 234)), pel=[2, 2])] + BITE((0.46, 0.54, 0.62)) + [K(0.72, "io", b=N(B(-10, -18), (128, 272)), pel=[-4, 0], lean=-2), K(0.82, "lin", b=N(B(-10, -18), (128, 272)), pel=[-4, 0], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drawn", 0.20, "loaf", (80, 220), till=0.36, every=0.06, size=90, n=8, hard=0.6), sin(0.22, "loaf", (80, 220), 90, (0, -0.3), till=0.42, every=0.04)] + [crumb(t) for t in (0.46, 0.54, 0.62)] + [sin(0.74, z=90, way=(0.6, -0.5))], impact=0.46, fx="heal")
    s.move("Funeral Feast", "feast", 2.2, [K(0.18, "io", b=N(B(8, 12), TABLE), pel=[0, 12]), K(0.34, "io", b=N(B(-8, -14), (84, 170)), pel=[0, -6]), K(0.52, "lin", b=N(B(-9, -15), (82, 164)), pel=[0, -7]), K(0.57, "snap", b=N(B(-14, -19), (62, 132)), pel=[-4, -10]), K(0.68, "lin", b=N(B(-14, -19), (62, 134)), pel=[-4, -10])] + BITE((0.77, 0.84)) + [K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("light", 0.34, "loaf", (80, 220), size=420, e="fire", hard=1.2, **{"for": 0.8})] + [sin(0.36 + 0.05 * i, "floor", ((-1) ** i * 70, -60), 120, ((-1) ** i * 0.4, -0.8)) for i in range(5)] + [cue("shards", 0.57, "loaf", (80, 230), n=12, col="c9a66a", hard=0.8, way=[-0.3, -0.5], big=5.0), crumb(0.66), crumb(0.74)], back=(0.26, 0.70, "n"), impact=0.57, fx="heal")
    # he has forgotten it is not bread
    s.move("Lurching Bite", "bite", 1.6, [K(0.18, "io", b=N(B(-5, -6), (140, 290)), pel=[-8, 4], lean=-2), K(0.34, "lin", b=N(B(-7, -8), (150, 300)), pel=[-12, 4], lean=-3), K(0.46, "in", b=N(B(24, -26), (196, 344)), pel=[24, 18], lean=10), K(0.49, "snap", b=N(B(28, -8), (198, 348)), pel=[28, 20], lean=11), K(0.55, "snap", b=N(B(24, -24), (196, 346)), pel=[26, 20], lean=10), K(0.60, "snap", b=N(B(28, -6), (198, 348)), pel=[27, 20], lean=11), K(0.68, "snap", b=N(B(8, -16), (134, 312)), pel=[10, 8], lean=3), K(0.80, "io", b=N(B(6, 10), (126, 290)), pel=[2, 6], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.49, -130, 110, (0.6, -0.5)), blood(0.60, -125, 90, (-0.5, -0.5)), blood(0.68, -130, 110, (-1, -0.2)), cue("drip", 0.68, "head", MOUTH, till=0.84, every=0.04, n=1, size=20, wet="blood"), cue("shake", 0.49, size=4)], impact=0.485, fx="pierce", big=True, strike={"bone": "head", "at": [110, 210]}, edge={"bone": "none"})
    s.move("Funeral Ale", "ale", 2.0, [K(0.20, "io", b=N(B(-4, -6), (110, 270)), pel=[0, 2]), K(0.34, "io", b=N(B(-14, -24), (112, 206), -44), pel=[-4, 0], lean=-3)] + [K(round(0.40 + 0.055 * i, 3), "io", b=N(B(-15, (-36 if i % 2 else -30)), (112, (200 if i % 2 else 210)), -46), pel=[-4, (1 if i % 2 else -1)], lean=-3) for i in range(5)] + [K(0.70, "snap", b=N(B(6, 10), (124, 300)), pel=[2, 12], lean=1), K(0.76, "snap", b=N(B(-2, -6), (124, 292)), pel=[0, 4]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.36, "head", MOUTH, till=0.66, every=0.03, n=1, size=26, wet="honey"), cue("breath", 0.76, "head", MOUTH, size=90, way=[1, -0.4], go=80, **{"for": 0.8}), cue("stamp", 0.70, "floor", size=110, n=4)], impact=0.50, fx="heal")
    return s.d


def ash_penitent():
    """One for him, one for you. Rules: the chain always passes over his own back on its way; he nods at each. Nothing he does is angry. Fault to expect: a slave-driver."""
    s = Foe("ash_penitent", dyn={"tails": {"g": 1.0, "z": 0.5, "max": 180.0, "i": 0.45, "f": 9.0, "free": True}, "skirt": {"g": 0.25, "max": 9.0}})
    N = lambda p, at, way: s.to(p, "n", at, "flagellum", way)
    REST = HUM("flagellum"); BACK, TAIL = (190, 200), (210, 200)
    OWN = lambda t, h: N(B(t, h), (214, 120), 150)      # down across his own shoulders
    YOU = lambda t, h: N(B(t, h), (40, 190), 10)
    own = lambda t: [cue("spurt", t, "torso", BACK, size=70, way=[-0.6, -0.8]), cue("embers", t, "torso", BACK, n=5, hard=0.4), cue("shake", t, size=2)]
    s.move("Chain Flail", "flail", 2.0, [K(0.13, "io", b=N(B(-6, 2), (170, 92), -110), pel=[-4, 2], lean=-1), K(0.19, "snap", b=OWN(6, 12), pel=[0, 10]), K(0.27, "io", b=N(B(-6, 0), (140, 84), -100), pel=[-4, 2], lean=-2), K(0.345, "in", b=YOU(18, 2), pel=[18, 14], lean=6), K(0.39, "io", b=N(B(6, 4), (130, 100), -80), pel=[6, 6], lean=1), K(0.45, "snap", b=OWN(8, 14), pel=[4, 12], lean=1), K(0.53, "io", b=N(B(-8, 0), (140, 82), -104), pel=[0, 2], lean=-2), K(0.605, "in", b=YOU(22, 4), pel=[22, 18], lean=7), K(0.64, "out", b=N(B(24, 8), (50, 250), 40), pel=[22, 22], lean=7), K(0.78, "lin", b=N(B(22, 12), (56, 252), 42), pel=[20, 20], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*own(0.195), *own(0.455), blood(0.345, -120, 110, (0.9, -0.4)), cue("sparks", 0.345, "foe", (0, -110), n=8), cue("shake", 0.345, size=4), blood(0.605, -110, 130, (0.8, 0.2)), cue("sparks", 0.605, "foe", (0, -100), n=10), cue("shake", 0.605, size=5)], impact=0.60, hits=[0.34, 0.60], fx="melee", strike={"bone": "flagellum", "at": [188, 65]}, edge={"bone": "tails"})
    # three, all for him; and they feel them
    PEN = [k for t in (0.24, 0.38, 0.52) for k in (K(t - 0.06, "io", b=N(B(-4, 0), (160, 90), -106), pel=[0, 20]), K(t, "snap", b=OWN(10, 18), pel=[0, 32]))]
    s.move("Penance", "penance", 2.2, [K(0.12, "io", b=N(B(2, 6), (150, 100), -120), pel=[0, 18])] + PEN + [K(0.64, "io", b=N(B(-4, -18), (150, 140), -100), pel=[0, 26]), K(0.80, "lin", b=N(B(-4, -20), (150, 142), -100), pel=[0, 26]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for t in (0.245, 0.385, 0.525) for q in own(t)] + [cue("fume", 0.54, "torso", BACK, till=0.68, every=0.03, size=90, way=[0.3, -1], go=70, col="4a4040"), send("gust", "torso", (150, 220), 0.24, of="smoke", hard=0.8, last=True), cue("spurt", 0.64, "foe", (0, -110), size=80, way=[-0.6, -0.7])], impact=0.64, fx="hex", stand=True, top=0.18)
    s.move("Scourge", "scourge", 1.7, [K(0.14, "io", b=N(B(-6, 2), (180, 100), -130), pel=[-6, 6], lean=-1), K(0.34, "io", b=N(B(-14, 4), (230, 150), 176), pel=[-14, 10], lean=-4), K(0.42, "lin", b=N(B(-15, 4), (232, 154), 172), pel=[-15, 10], lean=-4), K(0.50, "in", b=N(B(10, -2), (60, 180), -10), pel=[14, 14], lean=5), K(0.56, "out", b=N(B(20, 2), (40, 250), 24), pel=[20, 20], lean=7), K(0.74, "lin", b=N(B(18, 4), (44, 252), 26), pel=[19, 19], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.50, -115, 130, (1, 0)), blood(0.55, -100, 110, (1, 0.2)), cue("sparks", 0.50, "foe", (0, -105), n=10), cue("embers", 0.45, "tails", TAIL, till=0.58, every=0.02, n=3, hard=0.4), cue("shake", 0.50, size=5)], impact=0.495, fx="melee", big=True, strike={"bone": "flagellum", "at": [188, 65]}, edge={"bone": "tails"})
    return s.d


def rime_thrall():
    """Half of him froze at the same blow that burnt the other half. He is still on shift. Rules: a miner's swing, from the boots; ice off the joints each time they bend. Fault to expect: a soldier with a pick."""
    s = Foe("rime_thrall", dyn={"rope": {"g": 0.3, "max": 10.0}})
    N = lambda p, at, way: s.to(p, "n", at, "pick", way)
    G = lambda p, at: s.to(p, "f", at)
    REST = HUM("pick"); CHEST = (190, 230)
    ice = lambda t, n=4: cue("chips", t, "torso", CHEST, n=n, hard=0.4, way=[0, 1])
    s.move("Ice Pick", "pick_", 1.6, [K(0.18, "io", b=N(B(-4, 6), (180, 220), -140), pel=[-4, 8]), K(0.34, "io", b=G(N(B(-14, 8), (232, 212), -150), (200, 170)), pel=[-12, 4], lean=-3), K(0.43, "lin", b=G(N(B(-15, 8), (234, 211), -152), (200, 168)), pel=[-13, 4], lean=-3), K(0.525, "in", b=G(N(B(20, -4), (100, 230), 4), (120, 270)), pel=[18, 18], lean=7), K(0.565, "out", b=G(N(B(25, 2), (104, 270), 30), (124, 300)), pel=[20, 26], lean=8), K(0.72, "lin", b=G(N(B(24, 2), (106, 270), 30), (126, 300)), pel=[20, 25], lean=8), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [ice(0.20), ice(0.36, 6), *thud(0.527, 190, 7, 7), blood(0.527, -115, 140, (0.5, -0.9)), cue("chips", 0.527, "foe", (0, -110), n=14, hard=1.1)], impact=0.522, fx="pierce", big=True, edge={"bone": "pick"}, back=(0.24, 0.49, "n"))
    # short ones, in the same place
    CH = [k for i, t in enumerate((0.30, 0.42, 0.54)) for k in (K(t - 0.05, "io", b=N(B(6, 2), (150, 190), -120), pel=[10, 8], lean=3), K(t, "in", b=N(B(16, 4), (92, 226), -24), pel=[15, 13], lean=5))]
    s.move("Chip Away", "chip", 1.8, [K(0.16, "io", b=N(B(2, 6), (150, 220), -130), pel=[2, 8])] + CH + [K(0.66, "io", b=N(B(18, 14), (104, 236), -30), pel=[14, 14], lean=5), K(0.76, "lin", b=N(B(18, 16), (104, 236), -30), pel=[14, 14], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [q for t in (0.30, 0.42, 0.54) for q in (cue("sparks", t, "foe", (-10, -100), n=7), cue("chips", t, "foe", (-10, -100), n=9, hard=0.9), cue("shake", t, size=3))] + [blood(0.54, -100, 90, (0.5, -0.6))], impact=0.535, fx="pierce", edge={"bone": "pick"})
    SHV = [K(round(0.26 + 0.028 * i, 3), "lin", b=dict(G(B(12, (18 if i % 2 else 13)), (150, 230)), upperarm_n=(3 if i % 2 else -2)), pel=[(2.2 if i % 2 else -2.2), 15]) for i in range(13)]
    s.move("Shiver", "shiver", 2.0, [K(0.18, "io", b=G(B(11, 15), (150, 232)), pel=[0, 14])] + SHV + [K(0.68, "snap", b=B(-6, -14), pel=[0, 0]), K(0.80, "lin", b=B(-5, -13), pel=[0, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("chips", 0.28, "torso", CHEST, till=0.62, every=0.04, n=3, hard=0.4, way=[0.3, 1]), cue("cold", 0.28, "torso", CHEST, till=0.66, every=0.04, size=130, way=[0.6, -0.1], go=90), cue("breath", 0.68, "head", (140, 160), size=110, way=[1, -0.1], go=160), send("gust", "head", (140, 160), 0.20, of="cold", hard=0.8, last=True), cue("spikes", 0.66, "foe", (0, 4), size=60, n=5)], impact=0.655, fx="hex", stand=True, top=0.18)
    return s.d


def hollow_wanderer():
    """There is a hood and there is nobody looking out of it. Rules: slow, upright, weather-beaten; the crook is walked with first and only then swung; the hood turns to you and stays. Fault to expect: a shepherd."""
    s = Foe("hollow_wanderer", dyn={"lasso": {"g": 0.3, "max": 14.0}, "skirt": {"g": 0.2, "max": 7.0}})
    N = lambda p, at, way: s.to(p, "n", at, "crook", way)
    REST = HUM("crook"); VOID = (100, 155)
    s.move("Crook Blow", "blow", 1.7, [K(0.18, "io", b=N(B(-4, 4), (120, 220), -110), pel=[-6, 6], lean=-1), K(0.36, "io", b=N(B(-13, 6), (180, 140), -142), pel=[-14, 6], lean=-3), K(0.44, "lin", b=N(B(-14, 6), (184, 136), -146), pel=[-15, 6], lean=-3), K(0.525, "in", b=N(B(14, -4), (80, 200), -14), pel=[18, 14], lean=6), K(0.565, "out", b=N(B(20, 0), (80, 250), 12), pel=[20, 20], lean=7), K(0.74, "lin", b=N(B(18, -2), (82, 250), 12), pel=[19, 19], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("cold", 0.40, "crook", (80, 40), till=0.56, every=0.02, size=60, way=[0, 0], go=10), cue("dust", 0.526, "foe", (0, -130), size=150), cue("chips", 0.526, "foe", (0, -140), n=12), cue("shake", 0.526, size=5)], impact=0.52, fx="crush", big=True, edge={"bone": "crook"}, back=(0.24, 0.49, "n"))
    # it only looks. It has come a long way to
    s.move("Emptiness", "empty", 2.2, [K(0.20, "io", b=B(2, 10), pel=[2, 4]), K(0.34, "io", b=N(B(6, -6), (70, 240), -90), pel=[8, 4], lean=2), K(0.50, "io", b=N(B(12, -2), (64, 244), -92), pel=[14, 8], lean=4), K(0.78, "lin", b=N(B(13, 0), (64, 244), -92), pel=[15, 9], lean=4), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drawn", 0.34, "ruff", VOID, till=0.74, every=0.05, size=110, n=12, hard=0.9), cue("fume", 0.36, "ruff", VOID, till=0.76, every=0.03, size=80, way=[0.5, 0.2], go=40, col="120c18"), cue("cold", 0.44, "foe", (0, -130), till=0.72, every=0.04, size=110, way=[-1, -0.1], go=260), cue("light", 0.44, "ruff", VOID, size=380, e="void", hard=1.4, **{"for": 0.9})], impact=0.56, fx="hex", stand=True, top=0.30)
    s.move("Crook Sweep", "sweep_", 1.8, [K(0.16, "io", b=N(B(6, 6), (110, 260), -100), pel=[0, 10]), K(0.34, "io", b=N(B(-10, 6), (190, 250), 168), pel=[-12, 12], lean=-3), K(0.43, "lin", b=N(B(-12, 6), (194, 250), 164), pel=[-13, 12], lean=-3), K(0.49, "in", b=N(B(6, 0), (120, 214), 70), pel=[4, 16], lean=2), K(0.545, "lin", b=N(B(18, -2), (76, 270), 30), pel=[18, 18], lean=6), K(0.59, "out", b=N(B(18, -6), (62, 220), -10), pel=[20, 16], lean=6), K(0.76, "lin", b=N(B(16, -6), (64, 222), -12), pel=[19, 15], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.49, "floor", (20, 0), size=190, col="cfdbe0"), cue("chips", 0.50, "floor", (40, -6), n=14, hard=0.9, way=[1, -0.5]), cue("chips", 0.545, "foe", (0, -50), n=12), cue("dust", 0.545, "foe", size=170, col="cfdbe0"), cue("shake", 0.545, size=5)], impact=0.54, fx="melee", edge={"bone": "crook"})
    return s.d


# ================================================================== skulking
def rat_catcher():
    """Paid by the tail. He shows you them as a grocer does. Rules: bent at the hips, one shoulder first; the pole is a shop sign till it comes over; the dog sits. Fault to expect: a pikeman."""
    s = Foe("rat_catcher", dyn={"trap": "plumb", "trap_cage": {"g": 0.3, "max": 14.0}, **{f"rope_rat_{i}": {"g": 0.9, "z": 0.5, "max": 150.0, "i": 0.4, "f": 6.0} for i in (1, 2, 3, 4)}})
    N = lambda p, at, way: s.to(p, "n", at, "pole", way)
    F = lambda p, at, turn=0: s.to(p, "f", at, turn=turn)
    REST = dict(HUM("pole"), hood=0); TAILS, CAGE = (300, 190), (86, 400)
    s.move("Rat Pole", "pole_", 1.7, [K(0.18, "io", b=N(B(6, 10), (110, 290), -140), pel=[2, 14]), K(0.36, "io", b=N(B(-10, 4), (160, 268), -128), pel=[-12, 8], lean=-3, s={"dog": [0, 0]}), K(0.44, "lin", b=N(B(-11, 4), (162, 266), -126), pel=[-13, 8], lean=-3, s={"dog": [0, 0]}), K(0.525, "in", b=N(B(16, -4), (76, 250), -24), pel=[18, 16], lean=6, s={"dog": [18, 0]}), K(0.57, "out", b=N(B(21, 2), (80, 290), 4), pel=[20, 24], lean=7, s={"dog": [24, 0]}), K(0.74, "lin", b=N(B(19, -2), (82, 288), 2), pel=[19, 22], lean=6, s={"dog": [22, 0]}), K(0.95, "io", b=REST, pel=[0, 0], lean=0, s={"dog": [0, 0]})],
        [bits(0.53, "foe", (0, -130), "5a4c40", 9, 0.9), cue("fume", 0.53, "foe", (0, -110), till=0.68, every=0.05, size=110, way=[0, -0.5], go=40, col="7c8a3c"), blood(0.526, -125, 70, (0.6, -0.6)), cue("dust", 0.526, "foe", (0, -120), size=130), cue("shake", 0.526, size=4)], impact=0.522, fx="melee", big=True, edge={"bone": "pole"})
    # the lid off it, a look in, and the whole of what is in it
    s.move("Poison Pot", "pot", 1.7, [K(0.18, "io", b=F(B(8, 14), (110, 290)), pel=[0, 12]), K(0.30, "io", b=F(B(9, 18), (114, 280)), pel=[0, 14]), K(0.42, "io", b=F(B(-10, 0), (196, 330)), pel=[-10, 8], lean=-3), K(0.51, "snap", b=F(B(14, -8), (36, 260), 40), pel=[14, 10], lean=5), K(0.72, "lin", b=F(B(13, -8), (40, 264), 36), pel=[13, 10], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("fume", 0.20, "trap", CAGE, till=0.50, every=0.05, size=60, way=[0, -1], go=50, col="7c8a3c"), send("venom", "trap", CAGE, 0.24, hard=0.9, high=120.0, last=True), cue("splash", 0.655, "foe", (0, -110), size=150, way=[0.6, -0.5], wet="venom"), cue("fume", 0.66, "foe", (0, -60), till=0.78, every=0.04, size=130, way=[0, -1], go=40, col="7c8a3c")], impact=0.65, fx="hex", stand=True, top=0.42)
    s.move("Cage-Trap", "cage", 1.6, [K(0.18, "io", b=F(B(10, 8), (120, 330)), pel=[-4, 18], lean=1, s={"dog": [0, 0]}), K(0.34, "lin", b=F(B(12, 8), (150, 330)), pel=[-10, 24], lean=1, s={"dog": [0, 0]}), K(0.46, "in", b=F(B(18, -4), (30, 320)), pel=[18, 22], lean=6, s={"dog": [18, 0]}), K(0.52, "in", b=F(B(25, 4), (36, 350)), pel=[22, 36], lean=7, s={"dog": [26, 0]}), K(0.55, "snap", b=F(B(22, 2), (44, 340)), pel=[20, 30], lean=6, s={"dog": [24, 0]}), K(0.70, "lin", b=F(B(21, 0), (46, 338)), pel=[19, 28], lean=6, s={"dog": [22, 0]}), K(0.95, "io", b=REST, pel=[0, 0], lean=0, s={"dog": [0, 0]})],
        [cue("sparks", 0.525, "foe", (0, -30), n=16), cue("chips", 0.525, "foe", (0, -20), n=5), blood(0.53, -40, 110, (-0.4, -0.9)), cue("dust", 0.525, "foe", size=130), cue("shake", 0.525, size=6), cue("sparks", 0.55, "foe", (0, -40), n=8)], impact=0.522, fx="crush", strike={"bone": "hand_f", "at": [86, 400]}, edge={"bone": "none"})
    return s.d


def hypocaust_stoker():
    """Flat as a lizard and as hot as the floor. He has not stood up in a hundred years. Rules: the spine stays down; the hook does the reaching; he draws everything toward himself. Fault to expect: a man who stands."""
    s = Foe("hypocaust_stoker", turned=("hook",), grips=[{"prop": "hook", "side": "f", "slide": True}], dyn={"flap": {"g": 0.3, "max": 12.0}})
    N = lambda p, at, way: s.to(p, "n", at, "hook", way)
    REST = dict(HUM("hook"), flap=0); IRON, PAN = (30, 455), (400, 430)
    s.move("Fire-Hook", "hook_", 2.0, [K(0.16, "io", b=N(B(6, 4), (132, 432), 14), pel=[-10, 4]), K(0.26, "lin", b=N(B(7, 4), (136, 432), 14), pel=[-12, 4]), K(0.33, "snap", b=N(B(-6, -8), (100, 418), 6), pel=[16, 0]), K(0.44, "lin", b=N(B(-6, -8), (102, 420), 6), pel=[16, 0])] + [k for i in range(2) for k in (K(round(0.53 + 0.14 * i, 3), "heave", b=N(B(8, 6), (142, 432), 12), pel=[-16, 6]), K(round(0.60 + 0.14 * i, 3), "io", b=N(B(2, 0), (118, 428), 10), pel=[-4, 2]))] + [K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("embers", 0.16, "hook", IRON, till=0.33, every=0.03, n=2, hard=0.3), cue("send", 0.315, "hook", IRON, what="tether", of="chain", last=True, high=40.0, hold=0.72, home=0.3, hard=0.8, **{"for": 0.18}), cue("sparks", 0.405, "foe", (0, -60), n=12), cue("flame", 0.41, "foe", (0, -20), size=90), blood(0.405, -70, 70, (-0.6, -0.6)), cue("dust", 0.53, "foe", size=120), cue("dust", 0.67, "foe", size=120)], impact=0.40, fx="pierce", stand=True, edge={"bone": "none"})
    # he draws the coals out from under the floor, toward you, and then over you
    s.move("Rake", "rake", 1.8, [K(0.13, "io", b=N(B(2, 0), (88, 430), 16), pel=[10, 4]), K(0.20, "in", b=N(B(7, 3), (150, 434), 10), pel=[-4, 6]), K(0.27, "io", b=N(B(2, 0), (90, 430), 16), pel=[10, 4]), K(0.34, "in", b=N(B(7, 3), (152, 434), 10), pel=[-4, 6]), K(0.41, "io", b=N(B(2, 0), (88, 430), 16), pel=[10, 4]), K(0.47, "in", b=N(B(9, 4), (168, 436), 8), pel=[-10, 6]), K(0.54, "heave", b=N(B(12, 4), (196, 438), 6), pel=[-22, 8]), K(0.72, "lin", b=N(B(11, 3), (194, 438), 6), pel=[-20, 8]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("sparks", 0.245, "hook", IRON, n=10, way=[-0.6, -0.5]), cue("embers", 0.26, "hook", IRON, till=0.42, every=0.02, n=4, hard=0.4), cue("flame", 0.30, "hook", IRON, till=0.42, every=0.04, size=50), cue("embers", 0.53, "hook", IRON, n=24, hard=1.3, way=[1, -0.5]), send("along", "floor", (200, 0), 0.10, of="fire", hard=0.9), blood(0.60, -60, 90, (0.7, -0.5)), cue("flame", 0.60, "foe", (0, 2), size=120), cue("embers", 0.60, "foe", (0, -30), n=16), cue("shake", 0.60, size=4)], impact=0.595, fx="melee", stand=True, edge={"bone": "none"})
    s.move("Bank the Fire", "bank", 2.1, [K(0.18, "io", b=N(B(-8, -14), (150, 400), 30), pel=[-8, 0]), K(0.32, "io", b=B(-12, -20, ashpan=-8), pel=[-14, -2])] + [K(round(0.38 + 0.06 * i, 3), "io", b=B((-9 if i % 2 else -13), (-14 if i % 2 else -22), ashpan=(6 if i % 2 else -8)), pel=[-14, (4 if i % 2 else -2)]) for i in range(6)] + [K(0.78, "io", b=B(2, 4, ashpan=0), pel=[0, 4]), K(0.96, "io", b=dict(REST, ashpan=0), pel=[0, 0])],
        [cue("flame", 0.36, "ashpan", PAN, till=0.76, every=0.035, size=100, smoke=0.3), cue("embers", 0.38, "ashpan", PAN, till=0.74, every=0.05, n=6, hard=0.9), cue("light", 0.40, "ashpan", PAN, size=700, e="fire", hard=2.0, **{"for": 1.0}), cue("breath", 0.38, "head", (150, 380), till=0.7, every=0.12, size=80, way=[-1, 0.1], go=160)], impact=0.44, fx="buff")
    return s.d


def wrecker():
    """He shows a light where there is no harbour. Patient, and kind to look at until you are near. Rules: the lamp is the last thing to move and never goes out; the cudgel stays out of its light. Fault to expect: a brawler."""
    s = Foe("wrecker", dyn={"lantern": "plumb"})
    C = lambda p, at, way: s.to(p, "f", at, "cudgel", way)
    N = lambda p, at: s.to(p, "n", at)
    REST = HUM("cudgel"); LAMP = (136, 300)
    s.move("Wave the False Lamp", "lamp", 2.4, [K(0.14, "io", b=N(B(-6, -8), (92, 268)), pel=[0, -6]), K(0.28, "io", b=N(B(2, -4), (70, 262)), pel=[6, -4]), K(0.42, "io", b=N(B(-4, -6), (116, 284)), pel=[-4, -6]), K(0.56, "io", b=N(B(2, -4), (70, 260)), pel=[6, -4]), K(0.70, "io", b=N(B(-6, 8), (140, 296)), pel=[-8, 2]), K(0.80, "lin", b=N(B(-7, 9), (142, 300)), pel=[-9, 3]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("light", t, "lantern", LAMP, size=760, e="fire", hard=2.2, **{"for": 0.5}) for t in (0.14, 0.28, 0.42, 0.56)] + [cue("cold", 0.30, "floor", (120, -30), till=0.60, every=0.06, size=170, way=[0.6, -0.1], go=70), cue("light", 0.58, "foe", (0, -130), size=420, e="fire", hard=1.6, **{"for": 0.6})], impact=0.58, fx="hex", stand=True, top=0.14)
    s.move("Cosh", "cosh", 1.5, [K(0.18, "io", b=C(B(6, 8), (270, 200), -160), pel=[-4, 10]), K(0.34, "io", b=C(B(-12, 2), (290, 150), -130), pel=[-12, 6], lean=-3), K(0.41, "lin", b=C(B(-13, 2), (292, 146), -128), pel=[-13, 6], lean=-3), K(0.50, "in", b=C(B(16, -4), (98, 322), -2), pel=[18, 14], lean=6), K(0.545, "out", b=C(B(22, 2), (94, 352), 18), pel=[20, 22], lean=7), K(0.72, "lin", b=C(B(20, 4), (98, 354), 18), pel=[19, 21], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.502, 220, 7, 8), blood(0.502, -140, 130, (0.4, -0.9)), bits(0.502, "foe", (0, -140), "6a4a34", 5), cue("dust", 0.502, "foe", (0, -130), size=110)], impact=0.50, fx="crush", big=True, edge={"bone": "cudgel"})
    s.move("Wrecking Hook", "hook", 1.9, [K(0.16, "io", b=C(B(-10, 4), (280, 190), -140), pel=[-8, 4], lean=-2), K(0.25, "lin", b=C(B(-11, 4), (282, 186), -138), pel=[-9, 4], lean=-2), K(0.32, "snap", b=C(B(14, -6), (100, 222), -12), pel=[14, 10], lean=5), K(0.44, "lin", b=C(B(14, -6), (102, 224), -12), pel=[14, 10], lean=5), K(0.55, "heave", b=C(B(-12, 6), (290, 196), -124), pel=[-16, 14], lean=-5), K(0.60, "lin", b=C(B(-12, 7), (292, 198), -124), pel=[-16, 14], lean=-5), K(0.68, "in", b=C(B(14, 8), (100, 318), 16), pel=[6, 16], lean=3), K(0.80, "lin", b=C(B(13, 8), (102, 320), 18), pel=[6, 16], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.305, "cudgel", (395, 125), what="tether", of="rope", high=80.0, hold=0.50, home=0.3, **{"for": 0.18}), cue("sparks", 0.40, "foe", (0, -80), n=6), blood(0.40, -80, 90, (-0.5, -0.6)), cue("splash", 0.55, "foe", (0, -60), size=170, way=[-0.8, -0.5]), cue("crown", 0.57, "foe", (0, 6), size=100), cue("dust", 0.55, "foe", size=100), cue("shake", 0.55, size=4)], impact=0.40, fx="pierce", stand=True, edge={"bone": "none"})
    return s.d


def pearl_diver():
    """He held his breath so long that he stopped needing it. Rules: everything starts from the squat and comes back to it; no sound, no haste until the knife; the stone hangs straight down always. Fault to expect: a frog."""
    s = Foe("pearl_diver", dyn={"weight": "plumb", "loincloth": {"g": 0.3, "max": 10.0}})
    N = lambda p, at, way: s.to(p, "n", at, "knife", way)
    F = lambda p, at, turn=0: s.to(p, "f", at, turn=turn)
    REST = HUM("knife"); POINT, STONE, MOUTH = (190, 645), (75, 720), (150, 500)
    bub = lambda t, n=3: cue("drip", t, "head", MOUTH, n=n, size=40)
    JAB = lambda ts: [k for i, t in enumerate(ts) for k in (K(t - 0.05, "io", b=N(B(-2, 2), (330, 600), 0), pel=[6, -10]), K(t, "snap", b=N(B(12, -6), (110, 560 + 16 * i), -6), pel=[40, 10], lean=5))]
    s.move("Shucking Knife", "shuck", 1.9, [K(0.16, "io", b=N(B(6, 4), (380, 640), 10), pel=[-14, 20]), K(0.26, "lin", b=N(B(7, 4), (386, 640), 10), pel=[-18, 24])] + JAB((0.36, 0.47, 0.58)) + [K(0.64, "io", b=N(B(10, 2), (150, 560), -60), pel=[34, 8], lean=4), K(0.74, "lin", b=N(B(9, 4), (160, 566), -64), pel=[30, 8], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.362, -110, 90, (0.8, -0.3)), blood(0.472, -100, 90, (0.8, 0)), blood(0.582, -90, 130, (0.4, -0.8)), cue("shards", 0.60, "foe", (0, -90), n=5, col="e6e2d6", hard=0.5, big=4.0), cue("shake", 0.582, size=4), bub(0.20)], impact=0.577, hits=[0.357, 0.467, 0.577], fx="pierce", edge={"bone": "none"}, top=0.22, strike={"bone": "knife", "at": [190, 600]})
    # over all their heads, and down with both heels and the knife
    s.move("Leap the Line", "leap", 1.9, [K(0.16, "io", b=N(B(10, 8), (380, 660), 20), pel=[-10, 50]), K(0.32, "lin", b=N(B(13, 8), (390, 668), 24), pel=[-16, 66]), K(0.42, "out", b=N(F(B(-16, -10), (100, 380)), (380, 420), -60), pel=[30, -130], lean=-4), K(0.49, "lin", b=N(F(B(-6, 0), (110, 400)), (360, 420), -50), pel=[50, -120], lean=4), K(0.56, "in", b=N(F(B(22, 6), (130, 560)), (170, 600), 40), pel=[60, 22], lean=8), K(0.60, "out", b=N(F(B(26, 10), (130, 580)), (176, 610), 44), pel=[60, 30], lean=8), K(0.74, "lin", b=N(F(B(22, 6), (134, 570)), (180, 606), 42), pel=[54, 26], lean=7), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("splash", 0.38, "floor", (-60, -10), size=260, way=[-0.4, -1]), cue("drip", 0.42, "torso", (380, 560), till=0.58, every=0.025, n=2, size=200), *thud(0.562, 300, 11, 10), blood(0.562, -120, 170, (0.4, -1)), cue("splash", 0.565, "foe", (0, -30), size=220, way=[0.4, -1])], impact=0.558, fx="pierce", big=True, plant=False, strike={"bone": "knife", "at": [190, 600]}, edge={"bone": "knife"})
    s.move("Stone Weight", "stone", 2.0, [K(0.16, "io", b=F(B(-10, 4), (190, 430)), pel=[-14, 10], lean=-3), K(0.26, "lin", b=F(B(-11, 4), (196, 424)), pel=[-15, 10], lean=-3), K(0.34, "snap", b=F(B(10, -8), (62, 440), -30), pel=[18, 6], lean=5), K(0.44, "lin", b=F(B(10, -8), (62, 444), -30), pel=[18, 6], lean=5), K(0.56, "heave", b=F(B(-12, 6), (190, 560)), pel=[-20, 30], lean=-5), K(0.72, "lin", b=F(B(-12, 7), (194, 564)), pel=[-20, 32], lean=-5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.325, "hand_f", (74, 523), what="tether", of="rope", last=True, high=130.0, hold=0.55, home=0.3, hard=1.1, **{"for": 0.20}), cue("splash", 0.43, "foe", (0, -80), size=190, way=[0.5, -0.7]), cue("dust", 0.43, "foe", (0, -60), size=100), cue("crown", 0.57, "foe", (0, 6), size=120), cue("dust", 0.56, "foe", size=110), cue("shake", 0.43, size=4)], impact=0.425, fx="crush", stand=True, edge={"bone": "none"})
    s.move("Sink from Sight", "sink", 2.1, [K(0.18, "io", b=F(B(-4, -10), (110, 480)), pel=[0, -10]), K(0.40, "io", b=N(F(B(20, 16), (150, 620)), (300, 700), 10), pel=[0, 70]), K(0.74, "lin", b=N(F(B(22, 18), (150, 626)), (300, 704), 10), pel=[0, 76]), K(0.96, "io", b=REST, pel=[0, 0])],
        [bub(0.20, 5)] + [cue("crown", 0.26 + 0.05 * i, "floor", ((-1) ** i * (40 + 22 * i), 4), size=150 - 8 * i) for i in range(7)] + [cue("cold", 0.34, "floor", (0, -40), till=0.72, every=0.05, size=260, way=[0.3, -0.1], go=40), cue("drip", 0.80, "torso", (380, 560), till=0.94, every=0.03, n=2, size=200)], impact=0.38, fx="ward")
    return s.d


def frost_selkie():
    """It is his coat now and she does not like it. Rules: the skin goes where she goes, a moment after; she sings with the head back and looks at them out of the side of her eyes; the long hand is always out first. Fault to
    expect: a mermaid."""
    s = Foe("frost_selkie", dyn={"hair": {"g": 0.15, "max": 8.0}, "cloak_train": {"g": 0.1, "max": 5.0}})
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = dict(HUM(), jaw=0, cloak=0); J = lambda t, h, j=0, c=0: B(t, h, jaw=j, cloak=c)
    MOUTH, NAILS = (200, 410), (40, 500)
    air = lambda t, till, z=130, e=0.025: cue("cold", t, "head", MOUTH, till=till, every=e, size=z, way=[1, -0.1], go=240, **{"for": 1.2})
    s.move("Sealskin Song", "song", 2.5, [K(0.16, "io", b=N(J(4, 8), (190, 560)), pel=[0, 8]), K(0.32, "io", b=N(J(-8, -12, 12, -3), (120, 430), -20), pel=[-4, -2])] + [K(round(0.40 + 0.09 * i, 3), "io", b=N(J((-11 if i % 2 else -6), (-17 if i % 2 else -11), (20 if i % 2 else 13), (-5 if i % 2 else 2)), (116 + 20 * (i % 2), 420 - 16 * (i % 2)), -24), pel=[(-6 if i % 2 else 3), -3]) for i in range(5)] + [K(0.96, "io", b=REST, pel=[0, 0])],
        [air(0.34, 0.76), send("gust", "head", MOUTH, 0.34, of="cold", hard=1.4), cue("light", 0.36, "head", MOUTH, size=520, e="frost", hard=1.6, **{"for": 1.0})] + [cue("chips", 0.40 + 0.09 * i, "cloak", (430, 600), n=4, hard=0.4, way=[0, 1]) for i in range(4)], impact=0.62, fx="hex_all", stand=True, top=0.32)
    s.move("Lunge and Bite", "bite", 1.7, [K(0.18, "io", b=N(J(6, 2, 0, 3), (230, 560)), pel=[-14, 20], lean=-1), K(0.34, "lin", b=N(J(8, 0, 6, 4), (240, 566)), pel=[-20, 30], lean=-1), K(0.45, "in", b=N(J(20, -16, 26, -6), (70, 520)), pel=[44, 24], lean=9), K(0.49, "snap", b=N(J(25, 4, -4, -8), (80, 540)), pel=[50, 28], lean=10), K(0.57, "snap", b=N(J(20, -10, -4, -4), (84, 536)), pel=[46, 26], lean=9), K(0.63, "snap", b=N(J(25, 6, -4, -6), (84, 542)), pel=[46, 28], lean=9), K(0.70, "snap", b=N(J(8, -16, 10, 4), (110, 500)), pel=[20, 12], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("chips", 0.36, "floor", (40, -6), n=10, hard=0.7), blood(0.49, -150, 140, (0.5, -0.7)), blood(0.62, -145, 110, (-0.6, -0.6)), blood(0.70, -150, 130, (-1, -0.3)), cue("drip", 0.70, "head", MOUTH, till=0.86, every=0.03, n=1, size=40, wet="blood"), cue("shake", 0.49, size=5)], impact=0.487, fx="pierce", big=True, strike={"bone": "jaw", "at": [190, 420]}, edge={"bone": "none"})
    # the skin round her and the face of it up; whoever it is now is not hurt
    s.move("Slip the Skin", "slip", 2.2, [K(0.18, "io", b=N(J(-4, -6, 0, -4), (150, 470)), pel=[-4, -2]), K(0.34, "io", b=N(J(18, 20, 0, 16), (250, 560)), pel=[0, 50]), K(0.52, "lin", b=N(J(20, 23, 0, 18), (254, 566)), pel=[0, 56]), K(0.62, "snap", b=N(J(-10, -14, 8, -8), (96, 440), -10), pel=[0, -6]), K(0.78, "lin", b=N(J(-9, -12, 4, -6), (100, 446), -10), pel=[0, -4]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("cold", 0.30, "cloak", (400, 560), till=0.60, every=0.03, size=220, way=[0, -0.5], go=60), cue("chips", 0.35, "cloak", (400, 560), n=14, hard=0.6, way=[0, 1]), cue("splash", 0.61, "cloak", (400, 560), size=260, way=[-0.6, -0.7]), cue("chips", 0.62, "cloak", (400, 560), n=20, hard=1.3, way=[0, -1], spread=1.5), cue("light", 0.62, "torso", (320, 500), size=520, e="frost", hard=1.8, **{"for": 0.5})], impact=0.62, fx="heal")
    s.move("Sing Louder", "louder", 2.2, [K(0.18, "io", b=N(J(10, 12, 0, 4), (200, 560)), pel=[0, 14]), K(0.32, "io", b=N(J(-4, -4, 10, 0), (80, 480), -10), pel=[6, 4], lean=1), K(0.40, "snap", b=N(J(10, -14, 28, -8), (40, 470), -14), pel=[18, 6], lean=5)] + [K(round(0.43 + 0.03 * i, 3), "lin", b=N(J(10, (-17 if i % 2 else -12), (31 if i % 2 else 24), (-9 if i % 2 else -5)), (40, 470), -14), pel=[18, 6], lean=5) for i in range(9)] + [K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("cold", 0.40, "head", MOUTH, till=0.70, every=0.01, size=160, way=[1, 0], go=460, **{"for": 1.1}), send("gust", "head", MOUTH, 0.18, of="cold", hard=1.3), send("frost", "head", MOUTH, 0.16, hard=0.7, n=3), cue("chips", 0.56, "foe", (0, -140), n=12), cue("spurt", 0.57, "foe", (0, -150), size=60, way=[-0.4, -0.5]), cue("shake", 0.42, size=3, **{"for": 0.8})], impact=0.56, fx="hex", stand=True, top=0.32)
    return s.d


def mole_catcher():
    """He listens to the ground, and it has begun to answer. Rules: one knee stays down; the spade goes in straight and comes out with something on it; the moles on his back are not still. Fault to expect: a digger."""
    s = Foe("mole_catcher", stays=True, burrows=["spade"], grips=[{"prop": "spade", "side": "f", "slide": True}], dyn={"hat": {"g": 0.1, "max": 5.0}})
    N = lambda p, at, way: s.to(p, "n", at, "spade", way)
    REST = dict(HUM("spade"), moles=0); BLADE, STRING = (105, 440), (300, 350)
    soil = lambda t, on="spade", at=BLADE, n=10, way=(1, -0.8), hard=1.0: bits(t, on, at, "4a3626", n, hard, way)
    s.move("Spade Stab", "stab", 1.6, [K(0.18, "io", b=N(B(-4, 4), (130, 290), 70), pel=[-6, 2], lean=-1), K(0.34, "io", b=N(B(-9, 4), (126, 296), 62), pel=[-16, 4], lean=-3), K(0.42, "lin", b=N(B(-10, 4), (130, 296), 60), pel=[-18, 4], lean=-3), K(0.495, "in", b=N(B(14, -6), (104, 286), 10), pel=[18, 0], lean=2), K(0.56, "io", b=N(B(18, -2), (96, 282), 4), pel=[22, 0], lean=2), K(0.72, "lin", b=N(B(16, -2), (100, 284), 4), pel=[20, 0], lean=2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [soil(0.20, n=6, way=(0, 1), hard=0.5), blood(0.497, -90, 130, (1, -0.2)), soil(0.50, "foe", (0, -80), 8), cue("dust", 0.56, "foe", size=130), cue("shake", 0.497, size=5)], impact=0.493, fx="pierce", big=True, edge={"bone": "spade"}, short=0.5)
    # he presses his ear to the handle; a click, a long way over there
    s.move("Mole Trap", "trap", 2.0, [K(0.16, "io", b=N(B(4, 6), (104, 270), 90), pel=[0, 2]), K(0.24, "in", b=N(B(12, 8), (102, 340), 90), pel=[2, 22]), K(0.36, "io", b=N(B(14, 20), (102, 342), 90), pel=[2, 24]), K(0.48, "lin", b=N(B(14, 21), (102, 342), 90), pel=[2, 24]), K(0.54, "snap", b=N(B(27, 6), (94, 356), 90), pel=[8, 34]), K(0.76, "lin", b=N(B(27, 6), (94, 356), 90), pel=[8, 34]), K(0.95, "io", b=REST, pel=[0, 0])],
        [soil(0.245, n=12), cue("stamp", 0.245, "floor", (90, 0), size=130, n=5), send("along", "floor", (110, 0), 0.34, of="dust", hard=0.7), cue("sparks", 0.57, "foe", (0, -16), n=14), cue("stamp", 0.57, "foe", (0, 0), size=150, n=8, col="4a3626"), blood(0.575, -24, 100, (0.2, -1)), cue("shake", 0.57, size=4)], impact=0.565, fx="pierce", stand=True, edge={"bone": "none"})
    s.move("String of Moles", "string", 1.9, [K(0.16, "io", b=dict(B(-6, 2), moles=12), pel=[-8, 2], lean=-2), K(0.24, "snap", b=dict(B(4, 4), moles=-14), pel=[2, 8]), K(0.30, "snap", b=dict(B(-2, 4), moles=16), pel=[-2, 6]), K(0.36, "snap", b=dict(B(4, 4), moles=-18), pel=[2, 8]), K(0.46, "in", b=dict(B(13, 2), moles=-34), pel=[14, 6], lean=5), K(0.52, "out", b=dict(B(15, 6), moles=-20), pel=[16, 8], lean=5), K(0.70, "lin", b=dict(B(13, 4), moles=-8), pel=[14, 7], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [bits(0.25, "moles", STRING, "3a3238", 5, 0.5, (0, 1)), bits(0.36, "moles", STRING, "3a3238", 6, 0.6, (0, 1)), send("hurl", "moles", STRING, 0.20, col="3a3238", n=7, high=110.0, big=2.0), blood(0.575, -130, 70, (0.6, -0.5)), blood(0.61, -80, 70, (-0.6, -0.4)), blood(0.65, -50, 70, (0.5, -0.5)), cue("dust", 0.57, "foe", (0, -80), size=130), cue("shake", 0.572, size=4)], impact=0.57, fx="melee", stand=True, edge={"bone": "none"})
    return s.d


def highwayman():
    """Something behind his eyes pulls the trigger. Rules: dead still at the stock, and then the twitch: a shoulder, the head, the finger; he looks surprised. Fault to expect: a marksman."""
    s = Foe("highwayman", grips=[{"prop": "crossbow", "side": "f"}], dyn={"quiver": {"g": 0.3, "max": 10.0}}, carries_bow=True)
    N = lambda p, at, way: s.to(p, "n", at, "crossbow", way)
    REST = dict(HUM("crossbow"), cape=0)
    AIM = lambda t, h, y=0, w=-2: N(B(t, h), (158, 284 + y), w)
    TW = lambda t: [K(t, "snap", b=B(3, -16)), K(t + 0.03, "snap", b=B(-1, 6)), K(t + 0.06, "snap", b=B(0, 0))]
    s.move("Crossbow Bolt", "bolt", 1.6, [K(0.16, "io", b=AIM(3, 8), pel=[0, 4])] + TW(0.24) + [K(0.34, "io", b=AIM(3, 9), pel=[0, 4]), K(0.47, "lin", b=AIM(3, 9), pel=[0, 4]), K(0.50, "snap", b=N(B(-9, -4), (176, 264), -14), pel=[-10, 2], lean=-3), K(0.58, "io", b=N(B(-4, -8), (166, 276), -6), pel=[-5, 2], lean=-1), K(0.78, "lin", b=N(B(-3, -8), (164, 280), -4), pel=[-4, 2], lean=-1), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.50, "crossbow", (60, 268), size=50), cue("shake", 0.50, size=2)], impact=0.56, release=0.495, fx="bolt_big", stand=True, edge={"bone": "none"}, top=0.34)
    s.move("Twitching Trigger", "twitch", 1.9, [K(0.14, "io", b=AIM(3, 8), pel=[0, 4])] + TW(0.22) + TW(0.32) + [K(0.43, "io", b=AIM(3, 8), pel=[0, 4]), K(0.46, "snap", b=N(B(-10, -18), (180, 258), -18), pel=[-10, 0], lean=-3), K(0.54, "snap", b=N(B(6, 12), (150, 292), 6), pel=[2, 6]), K(0.60, "snap", b=N(B(-10, -16), (180, 262), -16), pel=[-10, 0], lean=-3), K(0.70, "snap", b=N(B(-2, -12), (162, 282), -4), pel=[-2, 2]), K(0.82, "lin", b=N(B(-2, -12), (162, 282), -4), pel=[-2, 2]), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.46, "crossbow", (60, 268), size=50), send("hurl", "crossbow", (70, 270), 0.13, col="5a4630", n=1, high=6.0, big=1.0), cue("dust", 0.60, "crossbow", (60, 268), size=50), blood(0.655, -110, 90, (1, -0.2)), blood(0.52, -130, 90, (1, -0.2))], impact=0.52, release=0.455, hits=[0.52, 0.655], fx="bolt", stand=True, edge={"bone": "none"}, top=0.14)
    s.move("Span the Bow", "span", 2.0, [K(0.16, "io", b=N(B(8, 12), (150, 320), 50), pel=[0, 14]), K(0.28, "in", b=N(B(16, 16), (136, 360), 84), pel=[2, 26]), K(0.40, "heave", b=N(B(-6, 6), (146, 340), 84), pel=[-4, 8], lean=-2), K(0.46, "lin", b=N(B(-7, 6), (146, 338), 84), pel=[-4, 8], lean=-2), K(0.49, "snap", b=N(B(-2, 8), (146, 344), 82), pel=[-2, 10])] + TW(0.58) + [K(0.76, "io", b=AIM(2, 4), pel=[0, 3]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.29, "floor", (70, 0), size=90), cue("sparks", 0.49, "crossbow", (110, 268), n=6), cue("shake", 0.49, size=1.5)], impact=0.49, fx="buff")
    return s.d


def eel_catcher():
    """Arms to the elbow in the mire for forty years. He stabs at what he cannot see and waits to feel it move. Rules: down and forward, never up; when it is in he leans on it and turns it. Fault to expect: a soldier's thrust."""
    s = Foe("eel_catcher", grips=[{"prop": "glaive", "side": "f", "slide": True}], dyn={"trap": {"g": 0.15, "max": 6.0}})
    N = lambda p, at, way: s.to(p, "n", at, "glaive", way)
    REST = HUM("glaive"); TINES = (15, 440)
    mud = lambda t, n=8, hard=0.9: bits(t, "foe", (-10, -10), "3a3020", n, hard, (0.3, -1))
    # through the foot and into the floor, and a quarter turn
    s.move("Pin the Foot", "pin", 1.8, [K(0.18, "io", b=N(B(-5, 4), (180, 250), 34), pel=[-6, 2], lean=-1), K(0.34, "io", b=N(B(-10, 6), (188, 262), 38), pel=[-12, 2], lean=-3), K(0.42, "lin", b=N(B(-11, 6), (190, 260), 40), pel=[-13, 2], lean=-3), K(0.495, "in", b=N(B(12, 2), (160, 296), 36), pel=[20, 14], lean=5), K(0.55, "snap", b=N(B(14, 4), (164, 302), 38), pel=[21, 17], lean=5), K(0.61, "snap", b=N(B(12, 0), (156, 296), 33), pel=[19, 15], lean=5), K(0.67, "snap", b=N(B(14, 4), (164, 303), 38), pel=[21, 17], lean=5), K(0.80, "io", b=N(B(6, 0), (170, 290), 44), pel=[4, 8], lean=1), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.497, -14, 90, (0.3, -1)), mud(0.497), cue("stamp", 0.497, "foe", (0, 0), size=130, n=5, col="3a3020"), blood(0.61, -14, 70, (-0.3, -1)), blood(0.67, -14, 70, (0.3, -1)), cue("shake", 0.497, size=5)], impact=0.493, fx="pierce", edge={"bone": "glaive"})
    s.move("Glaive Stab", "stab", 1.5, [K(0.18, "io", b=N(B(4, 6), (170, 290), 20), pel=[-4, 12]), K(0.34, "io", b=N(B(-8, 4), (196, 280), 8), pel=[-16, 12], lean=-3), K(0.42, "lin", b=N(B(-9, 4), (198, 280), 6), pel=[-18, 12], lean=-3), K(0.50, "in", b=N(B(13, -6), (116, 304), 6), pel=[24, 14], lean=7), K(0.54, "out", b=N(B(15, -4), (110, 304), 5), pel=[28, 16], lean=8), K(0.68, "lin", b=N(B(14, -4), (112, 304), 5), pel=[27, 16], lean=8), K(0.76, "snap", b=N(B(0, 2), (170, 286), 12), pel=[4, 10], lean=1), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.502, -100, 130, (1, -0.2)), cue("shake", 0.502, size=5), blood(0.75, -95, 90, (-1, 0))], impact=0.498, fx="pierce", big=True, bites=0.72, edge={"bone": "glaive"})
    s.move("Low Jab", "jab", 1.4, [K(0.18, "io", b=N(B(12, 4), (176, 330), 22), pel=[-4, 30]), K(0.36, "lin", b=N(B(13, 4), (190, 334), 20), pel=[-10, 36]), K(0.45, "snap", b=N(B(22, -8), (112, 334), 16), pel=[24, 38], lean=5), K(0.52, "snap", b=N(B(14, 2), (160, 330), 20), pel=[10, 34], lean=2), K(0.60, "snap", b=N(B(23, -8), (108, 336), 17), pel=[26, 40], lean=5), K(0.74, "lin", b=N(B(22, -6), (112, 336), 18), pel=[24, 38], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.452, -34, 80, (0.8, -0.5)), blood(0.602, -30, 90, (0.8, -0.5)), mud(0.602, 6), cue("shake", 0.452, size=3), cue("shake", 0.602, size=4)], impact=0.447, fx="pierce", edge={"bone": "glaive"})
    return s.d


def frog_catcher():
    """Small, damp, and always a little hungry. Rules: he squats, and everything is done from the squat; he goes still when it does; the throat works before the mouth. Fault to expect: a goblin spearman."""
    s = Foe("frog_catcher", floor_rotate=False, dyn={"cage": {"g": 0.1, "max": 3.0}})
    F = lambda p, at, way: s.to(p, "f", at, "spear", way)
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = dict(HUM("spear"), sack=0, pouch=0); SACK, MOUTH = (260, 380), (140, 270)
    TH = lambda a, b, n: [K(round(a + (b - a) * i / n, 3), "lin", b=dict(pouch=(14 if i % 2 else -6)), s={"pouch": [(5 if i % 2 else 0), (3 if i % 2 else 0)]}) for i in range(n + 1)]
    croak = lambda t, z=100: [cue("breath", t, "head", MOUTH, size=z, way=[1, -0.1], go=130, col="a9b184"), cue("crown", t, "floor", (30, 6), size=z * 0.8)]
    s.move("Croak", "croak", 2.1, [K(0.16, "io", b=B(6, 8), pel=[0, 14])] + TH(0.18, 0.34, 6) + [K(0.38, "snap", b=dict(B(-8, -22), pouch=18), pel=[0, -8], s={"pouch": [8, 4]}), K(0.46, "io", b=dict(B(2, 2), pouch=-4), pel=[0, 8], s={"pouch": [0, 0]}), K(0.52, "snap", b=dict(B(-10, -26), pouch=20), pel=[0, -10], s={"pouch": [9, 5]}), K(0.72, "lin", b=dict(B(-9, -24), pouch=14), pel=[0, -9], s={"pouch": [7, 4]}), K(0.96, "io", b=REST, pel=[0, 0], s={"pouch": [0, 0]})],
        [*croak(0.38, 110), *croak(0.52, 150), send("gust", "head", MOUTH, 0.24, of="steam", hard=1.0), cue("shake", 0.52, size=3)], impact=0.63, fx="hex_all", stand=True, top=0.16)
    s.move("Reed Spear", "reed", 1.5, [K(0.16, "io", b=N(F(B(4, 4), (130, 340), -60), (196, 306)), pel=[-4, 12]), K(0.34, "io", b=N(F(B(-12, 4), (196, 290), -8), (206, 300)), pel=[-14, 12], lean=-3), K(0.42, "lin", b=N(F(B(-13, 4), (200, 290), -6), (206, 300)), pel=[-16, 12], lean=-3), K(0.50, "snap", b=N(F(B(16, -8), (86, 296), 4), (210, 304)), pel=[24, 2], lean=7), K(0.68, "lin", b=N(F(B(15, -8), (90, 298), 4), (210, 304)), pel=[23, 3], lean=7), K(0.78, "snap", b=N(F(B(-2, 2), (150, 320), -20), (196, 306)), pel=[0, 10], lean=-1), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.502, -90, 110, (1, -0.3)), cue("shake", 0.502, size=3), cue("drip", 0.34, "spear", (110, 180), n=3, size=20)], impact=0.498, fx="pierce", edge={"bone": "spear"}, short=0.5)
    # off his shoulder and upside down. Out you come
    s.move("Empty the Sack", "empty", 2.2, [K(0.18, "io", b=dict(B(4, 8), sack=1), pel=[2, 8]), K(0.34, "io", b=dict(B(6, 12), sack=2), pel=[8, 10], lean=2)] + [K(round(0.42 + 0.045 * i, 3), "snap", b=dict(B((7 if i % 2 else 4), 14), sack=(-9 if i % 2 else -3)), pel=[8, (12 if i % 2 else 7)], lean=2) for i in range(6)] + [K(0.78, "io", b=dict(B(4, 22), sack=-4), pel=[4, 16], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("splash", 0.42 + 0.09 * i, "sack", SACK, size=110, way=[0.3, 1]) for i in range(3)] + [bits(0.43 + 0.09 * i, "sack", SACK, "4f5a34", 6, 0.6, (0.3, 1)) for i in range(3)] + [cue("crown", 0.50, "floor", (40, 6), size=140), cue("stamp", 0.52, "floor", (50, 0), size=120, n=4)], impact=0.52, fx="buff", covers=True)
    GULP = [k for t in (0.56, 0.66) for k in (K(t, "snap", b=dict(B(-6, -24), pouch=18), s={"pouch": [6, 6]}), K(t + 0.05, "io", b=dict(B(-2, -10), pouch=-4), s={"pouch": [0, 0]}))]
    s.move("Eat a Frog", "eat", 2.0, [K(0.16, "io", b=N(B(10, 14), (168, 330)), pel=[0, 14]), K(0.28, "io", b=N(B(12, 30), (160, 326)), pel=[0, 14]), K(0.34, "snap", b=N(B(10, 24), (162, 326)), pel=[0, 12]), K(0.38, "snap", b=N(B(13, 32), (160, 328)), pel=[0, 14]), K(0.47, "snap", b=N(B(0, -12), (172, 322)), pel=[0, 2])] + GULP + [K(0.80, "lin", b=N(B(0, 4), (174, 322)), pel=[0, 4]), K(0.96, "io", b=REST, pel=[0, 0], s={"pouch": [0, 0]})],
        [cue("drip", 0.47, "head", MOUTH, n=6, size=30, wet="venom"), cue("breath", 0.74, "head", MOUTH, size=70, way=[1, -0.3], go=60, col="a9b184")], impact=0.56, fx="heal")
    return s.d


def leech_barber():
    """He still has the manner. Rules: fingers first, and dainty; he tilts his head at you as at a tooth; the leeches on his sleeves stir when somebody bleeds. Fault to expect: a butcher."""
    s = Foe("leech_barber", dyn={"jar": {"g": 0.4, "max": 14.0}, "bowl": {"g": 0.3, "max": 10.0}, "apron": {"g": 0.2, "max": 7.0}})
    A = lambda p, f=None, n=None, tf=0, tn=0: (lambda q: s.to(q, "n", n, turn=tn) if n else q)(s.to(p, "f", f, turn=tf) if f else p)
    REST = HUM(); JAR = (250, 320)
    s.move("Leech Cure", "cure", 1.9, [K(0.18, "io", b=A(B(4, 12), (80, 250), (220, 300)), pel=[0, 6]), K(0.28, "io", b=A(B(5, 14), (80, 252), (226, 306)), pel=[0, 8]), K(0.40, "io", b=A(B(-4, -6), (70, 200), (120, 200), 0, -10), pel=[-4, 2], lean=-1), K(0.50, "snap", b=A(B(12, 6), (34, 190), (48, 212), 0, 20), pel=[16, 10], lean=5)] + [K(round(0.55 + 0.05 * i, 3), "snap", b=A(B(12, (10 if i % 2 else 4)), (34, 190), ((56 if i % 2 else 48), (236 if i % 2 else 206)), 0, (26 if i % 2 else 8)), pel=[16, 10], lean=5) for i in range(4)] + [K(0.78, "io", b=A(B(2, -12), (70, 210), (90, 240)), pel=[2, 2]), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.30, "jar", JAR, till=0.42, every=0.04, n=1, size=30)] + [q for i in range(3) for q in (bits(0.50 + 0.10 * i, "foe", (0, -130 + 24 * i), "1e1a1a", 3, 0.3, (0, 1)), blood(0.51 + 0.10 * i, -130 + 24 * i, 60, (0.3, 1)))] + [cue("drip", 0.56, "foe", (0, -100), till=0.78, every=0.03, n=1, size=60, wet="blood"), cue("shake", 0.50, size=2)], impact=0.498, fx="pierce", strike={"bone": "hand_n", "at": [60, 240]}, edge={"bone": "none"})
    s.move("Let Blood", "let", 2.0, [K(0.18, "io", b=A(B(6, 14), (70, 230), (130, 260)), pel=[2, 8]), K(0.34, "io", b=A(B(8, 18), (60, 236), (70, 250), 10, 10), pel=[4, 10]), K(0.42, "snap", b=A(B(6, 12), (58, 232), (40, 250), 10, 26), pel=[4, 9]), K(0.66, "lin", b=A(B(8, 20), (58, 234), (60, 262), 10, 10), pel=[4, 11]), K(0.78, "io", b=A(B(-2, -6), (64, 220), (96, 246)), pel=[0, 2]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("drip", 0.43, "hand_n", (60, 260), till=0.70, every=0.02, n=1, size=24, wet="blood"), cue("spurt", 0.425, "hand_n", (60, 260), size=50, way=[0.3, 1]), cue("crown", 0.52, "floor", (110, 4), size=70, wet="blood"), cue("crown", 0.62, "floor", (110, 4), size=60, wet="blood")], impact=0.44, fx="heal")
    s.move("Razor", "razor", 1.4, [K(0.18, "io", b=A(B(-2, -10), (70, 220), (120, 220), 0, -20), pel=[-4, 2]), K(0.34, "io", b=A(B(-10, 4), (90, 230), (168, 262), 0, -20), pel=[-10, 6], lean=-3), K(0.42, "lin", b=A(B(-11, 4), (90, 230), (172, 264), 0, -22), pel=[-11, 6], lean=-3), K(0.49, "snap", b=A(B(14, -4), (110, 240), (34, 250), 0, 10), pel=[16, 10], lean=5), K(0.55, "out", b=A(B(18, -8), (116, 246), (40, 232), 0, 24), pel=[18, 10], lean=6), K(0.72, "lin", b=A(B(16, -14), (114, 246), (44, 234), 0, 22), pel=[17, 9], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.42, "hand_n", (70, 244), n=3, hard=0.3), blood(0.492, -140, 140, (1, -0.3)), cue("drip", 0.56, "hand_n", (60, 250), till=0.74, every=0.04, n=1, size=20, wet="blood"), cue("shake", 0.492, size=3)], impact=0.488, fx="melee", edge={"bone": "hand_n"}, strike={"bone": "hand_n", "at": [56, 244]})
    s.move("Feed the Leeches", "feed", 2.0, [K(0.18, "io", b=A(B(-2, -8), (50, 180), (70, 210), -14, -14), pel=[0, -4]), K(0.30, "lin", b=A(B(-3, -10), (48, 176), (68, 206), -16, -16), pel=[0, -5])] + [K(round(0.36 + 0.055 * i, 3), "snap", b=A(B((6 if i % 2 else 3), (12 if i % 2 else 6)), ((54 if i % 2 else 48), 204), ((90 if i % 2 else 80), 236), (10 if i % 2 else -8), (-10 if i % 2 else 10)), pel=[0, (9 if i % 2 else 5)]) for i in range(7)] + [K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("drip", 0.36, "forearm_f", (70, 260), till=0.74, every=0.03, n=1, size=70, wet="blood")] + [bits(0.40 + 0.11 * i, "forearm_f", (90, 270), "1e1a1a", 4, 0.4, (0.2, 1)) for i in range(3)] + [cue("fume", 0.40, "floor", (60, -20), till=0.70, every=0.07, size=120, way=[-0.6, -0.3], go=50, col="5a2f30")], impact=0.46, fx="buff")
    return s.d


def gas_burner():
    """Low, slow, with a flame held as far from himself as it will go. He does not look at it. He listens. Rules: the flame goes first into everything; he flinches before it goes off, not after. Fault to expect: a pikeman."""
    s = Foe("gas_burner", turned=("pole",), grips=[{"prop": "pole", "side": "f", "slide": True}], dyn={"flame": {"g": 1.0, "z": 0.9, "max": 180.0, "i": 0.35, "f": 5.0, "free": True}})
    N = lambda p, at, way: s.to(p, "n", at, "pole", way)
    REST = HUM("pole"); WICK = (37, 150)
    s.move("Lift the Flame", "lift", 1.9, [K(0.18, "io", b=N(B(8, 10), (126, 300), -20), pel=[4, 8]), K(0.34, "io", b=N(B(12, 6), (110, 290), -30), pel=[14, 6], lean=3), K(0.44, "io", b=N(B(4, 14), (92, 300), -58), pel=[10, 0], lean=1), K(0.49, "snap", b=N(B(14, 24), (108, 330), -52), pel=[-4, 16], lean=-3), K(0.66, "lin", b=N(B(16, 26), (110, 334), -50), pel=[-6, 20], lean=-3), K(0.80, "io", b=N(B(0, -6), (104, 306), -56), pel=[0, 4], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("fume", 0.20, "foe", (0, -130), till=0.46, every=0.05, size=130, way=[0.2, -0.6], go=30, col="8f9a5a"), cue("light", 0.44, "pole", WICK, size=320, e="fire", hard=1.6, **{"for": 0.3}), cue("burst", 0.505, "foe", (0, -130), size=230), cue("light", 0.505, "foe", (0, -130), size=900, e="fire", hard=3.0, **{"for": 0.25}), cue("embers", 0.51, "foe", (0, -120), n=20, hard=1.2), cue("smoke", 0.54, "foe", (0, -160), size=150), cue("shake", 0.505, size=9)], impact=0.50, fx="quake", stand=True, edge={"bone": "none"})
    # one knee, the other knee, and the flame before him
    s.move("Shuffle Forward", "shuffle", 2.0, [k for i in range(3) for k in (K(round(0.12 + 0.22 * i, 3), "io", b=N(B(8, 6), (106, 290), -36), pel=[10 + 4 * i, 12], lean=2), K(round(0.21 + 0.22 * i, 3), "in", b=N(B(2, 14), (118, 276), -48), pel=[2 + 6 * i, 4], lean=0))] + [K(0.74, "snap", b=N(B(-4, -8), (104, 306), -56), pel=[10, 0]), K(0.84, "lin", b=N(B(-4, -8), (104, 306), -56), pel=[10, 0]), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for i in range(3) for q in (cue("dust", 0.13 + 0.22 * i, "floor", (20, 0), size=110), cue("stamp", 0.21 + 0.22 * i, "floor", (-10, 0), size=80, n=3))] + [cue("light", 0.44, "pole", WICK, size=420, e="fire", hard=1.3, **{"for": 0.8})], impact=0.34, fx="ward")
    s.move("Pole Jab", "jab", 1.4, [K(0.18, "io", b=N(B(-4, 4), (140, 280), -24), pel=[-8, 4], lean=-1), K(0.36, "lin", b=N(B(-8, 4), (160, 284), -14), pel=[-14, 6], lean=-3), K(0.45, "snap", b=N(B(14, -8), (66, 306), -6), pel=[22, 6], lean=6), K(0.53, "snap", b=N(B(4, 2), (120, 272), -16), pel=[8, 6], lean=2), K(0.60, "snap", b=N(B(15, -8), (62, 308), -4), pel=[24, 8], lean=6), K(0.74, "lin", b=N(B(14, -6), (66, 308), -4), pel=[22, 8], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("embers", 0.45, "pole", WICK, n=8, way=[1, -0.3], hard=0.7), blood(0.452, -130, 80, (1, -0.2)), cue("flame", 0.60, "foe", (0, -100), size=80), blood(0.602, -125, 90, (1, -0.2)), cue("embers", 0.60, "foe", (0, -120), n=12), cue("shake", 0.60, size=4)], impact=0.447, fx="pierce", edge={"bone": "none"}, strike={"bone": "pole", "at": [37, 172]})
    return s.d


def familiar():
    """It was found guilty. It was there before the trial. It stands because it was made to, on two legs, before the court, and has gone on. Rules: goat and no goat; on its hind legs it does not sway; the rope still holds it.
    Fault to expect: a farm animal."""
    s = Foe("familiar", stiff_legs=["leg_fn_1", "leg_ff_1"], burrows=["leg_fn_1", "leg_fn_2", "leg_fn_3", "leg_ff_1", "leg_ff_2", "leg_ff_3"], gait={"stride": 0.5}, tether={"tether": {"to": "floor"}}, strands={"01_tether": {"line": line("familiar", "01_tether", (123, 236)), "a": {"bone": "neck", "at": [124, 238]}, "b": {"bone": "tether", "at": [268, 463]}, "more": 1.04, "wide": 6}}, dyn={"placard": {"g": 0.7, "max": 30.0}})
    P = lambda s1=0, s2=0, n=0, h=0, j=0, **k: dict(dict(spine_1=s1, spine_2=s2, neck=n, head=h, jaw=j), **k)
    REST = dict(P(), **limbs(fn=(0, 0, 0), ff=(0, 0, 0))); HORN, HOOF, EYE = (110, 100), (80, 320), (104, 180)
    black = lambda t, on="foe", at=(0, -70), z=90: cue("flame", t, on, at, black=True, size=z)
    s.move("Rearing Butt", "butt", 1.7, [K(0.18, "io", b=dict(P(-3, -4, -8, -8), **limbs(fn=(-14, 20, 0), ff=(-20, 16, 0))), pel=[-4, -4]), K(0.34, "io", b=dict(P(-6, -8, -12, -14), **limbs(fn=(-26, 30, 0), ff=(-34, 26, 0))), pel=[-10, -10], lean=-2), K(0.42, "lin", b=dict(P(-6, -9, -12, -15), **limbs(fn=(-27, 31, 0), ff=(-35, 27, 0))), pel=[-11, -10], lean=-2), K(0.505, "heave", b=dict(P(7, 8, 30, 34), **limbs(fn=(10, 20, 0), ff=(4, 20, 0))), pel=[24, 14], lean=4), K(0.55, "out", b=P(6, 7, 28, 38), pel=[22, 16], lean=4), K(0.72, "lin", b=P(6, 6, 26, 34), pel=[21, 15], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [black(0.36, "head", HORN, 60), *thud(0.507, 220, 8, 8), black(0.507, z=120), blood(0.507, -110, 100, (1, -0.3)), cue("embers", 0.507, "foe", (0, -90), n=14), cue("dust", 0.52, "foe", size=150)], impact=0.503, fx="crush", big=True, **at_("head", 90, 120))
    DOWN_ = dict(leg_fn_1=-60, leg_fn_2=117, leg_fn_3=-111, leg_ff_1=-70, leg_ff_2=144, leg_ff_3=-131)      # the forelegs straight under it: worked out on the drawing (hooves on the floor with the trunk at 44 degrees)
    s.move("Stamp", "stamp_", 1.5, [K(0.20, "io", b=dict(P(-7, -7, -6, -4), **limbs(fn=(-30, 34, 0), ff=(-24, 28, 0))), pel=[-8, -8], lean=-3), K(0.34, "lin", b=dict(P(-9, -9, -4, -4), **limbs(fn=(-36, 40, 0), ff=(-28, 32, 0))), pel=[-9, -10], lean=-4),
        K(0.38, "in", b=dict(P(10, 2, -8, -6), **limbs(fn=(-50, 74, -60), ff=(-52, 80, -66))), pel=[6, 4], lean=0, s={"spine_1": [0, 0]}), K(0.45, "lin", b=dict(P(33, 14, -18, -12), **DOWN_), pel=[20, 4], lean=4, s={"spine_1": [0, 12]}), K(0.50, "io", b=dict(P(33, 15, -8, 2), **DOWN_), pel=[20, 4], lean=4, s={"spine_1": [0, 6]}), K(0.58, "io", b=dict(P(30, 14, -14, -12), **DOWN_), pel=[20, 4], lean=4, s={"spine_1": [0, -2]}), K(0.74, "lin", b=dict(P(30, 14, -16, -14), **DOWN_), pel=[20, 4], lean=4, s={"spine_1": [0, -8]}), K(0.84, "io", b=dict(P(8, 2, -6, -4), **limbs(fn=(-40, 60, -50), ff=(-40, 64, -52))), pel=[6, 4], lean=0, s={"spine_1": [0, 0]}), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.452, 200, 7, 6), blood(0.452, -60, 80, (0.5, -0.9)), *thud(0.602, 220, 8, 8), black(0.602, "foe", (0, -10), 90), blood(0.602, -50, 110, (-0.4, -0.9))], impact=0.447, fx="crush", floor_free=True, **at_("spine_2", 100, 250))
    s.move("Lowered Horns", "horns", 1.6, [K(0.16, "snap", b=P(0, 2, 10, 20), pel=[0, 2]), K(0.36, "lin", b=dict(P(4, 8, 22, 34), **limbs(fn=(-16, 20, 0), ff=(-20, 18, 0))), pel=[-10, 10], lean=-1), K(0.49, "in", b=dict(P(14, 14, 24, 24), **limbs(fn=(20, 10, 0), ff=(14, 10, 0))), pel=[26, 10], lean=5), K(0.54, "snap", b=P(4, 0, -14, -20), pel=[24, -6], lean=2), K(0.70, "lin", b=P(4, 1, -12, -18), pel=[22, -4], lean=2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("light", 0.18, "head", EYE, size=220, e="void", hard=1.6, **{"for": 0.5}), cue("dust", 0.38, "floor", size=120), blood(0.493, -60, 110, (0.8, -0.5)), blood(0.54, -110, 120, (0.2, -1)), black(0.54, z=90), cue("shake", 0.493, size=6)], impact=0.488, fx="pierce", big=True, **at_("head", 96, 90))
    return s.d


def pale_hunter():
    """There is no face in the hood, and it knows where you are by the warmth. Rules: it kneels to you as to a deer; nothing hurries; between the draw and the loose there is time to understand. Fault to expect: an archer."""
    s = Foe("pale_hunter", dyn={"flap": {"g": 0.2, "max": 7.0}}, carries_bow=True)
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = HUM(); NOCK, TIP, HOOD = (340, 400), (45, 405), (300, 330)
    BOTH = lambda t, h, y=0, x=0: s.to(s.to(B(t, h), "f", (143, 405 + y)), "n", (352 + x, 396 + y))
    breath = lambda t: cue("breath", t, "head", HOOD, size=110, way=[1, 0.1], go=60, **{"for": 1.1})
    s.move("Arrow at the Warm", "warm", 2.1, [K(0.20, "io", b=BOTH(4, 6, 20), pel=[0, 8]), K(0.34, "io", b=BOTH(-3, -3, -14, 20), pel=[-4, 0], lean=-1), K(0.50, "lin", b=BOTH(-4, -3, -16, 28), pel=[-5, 0], lean=-1), K(0.53, "snap", b=M(BOTH(-7, -6, -20), s.to(B(-7, -6), "n", (460, 380), turn=-20)), pel=[-10, 0], lean=-2), K(0.62, "io", b=M(BOTH(-5, -6, -14), s.to(B(-5, -6), "n", (450, 390), turn=-20)), pel=[-8, 0], lean=-2), K(0.74, "io", b=BOTH(0, 0), pel=[0, 2], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [breath(0.10), breath(0.34), cue("cold", 0.30, "bow", TIP, till=0.52, every=0.04, size=60, way=[0, -1], go=20), cue("chips", 0.53, "bow", (160, 400), n=8, hard=0.6), cue("chips", 0.60, "foe", (0, -130), n=10), cue("cold", 0.60, "foe", (0, -120), size=140)], impact=0.595, release=0.525, fx="bolt_big", stand=True, edge={"bone": "none"}, top=0.48, hide=[[0.525, 0.90, ["@arrow"]], [0.525, 0.73, ["@string"]]])
    # the same bow, and a thing on it that was made for bears
    s.move("Hunting Spear", "spear", 2.3, [K(0.16, "io", b=BOTH(10, 8, 24, 20), pel=[0, 14]), K(0.30, "io", b=BOTH(6, 8, 30), pel=[2, 14]), K(0.44, "io", b=BOTH(-9, -5, -30, 40), pel=[-10, 0], lean=-3), K(0.58, "lin", b=BOTH(-11, -5, -34, 50), pel=[-12, 0], lean=-4), K(0.61, "snap", b=M(BOTH(4, -8, -10), s.to(B(4, -8), "n", (404, 404))), pel=[10, 4], lean=2), K(0.72, "lin", b=M(BOTH(5, -8, -6), s.to(B(5, -8), "n", (402, 408))), pel=[10, 5], lean=2), K(0.84, "io", b=BOTH(0, 0), pel=[0, 2], lean=0), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [breath(0.20), cue("cold", 0.34, "bow", TIP, till=0.60, every=0.025, size=90, way=[0, -1], go=30), cue("light", 0.44, "bow", TIP, size=360, e="frost", hard=1.8, **{"for": 0.4}), cue("chips", 0.61, "bow", (160, 400), n=18, hard=1.1), cue("shake", 0.61, size=4), send("frost", "bow", TIP, 0.12, hard=1.6, n=1, high=0.0, last=True), cue("spikes", 0.68, "foe", (0, 4), size=120, n=7), blood(0.675, -120, 150, (1, -0.2)), cue("shake", 0.675, size=7)], impact=0.67, release=0.605, fx="bolt_big", stand=True, big=True, edge={"bone": "none"}, top=0.54, hide=[[0.605, 0.92, ["@arrow"]], [0.605, 0.83, ["@string"]]])
    # a hand comes off the string and a finger comes up. You
    s.move("Mark the Prey", "mark", 2.0, [K(0.20, "io", b=N(B(2, -10), (330, 470)), pel=[0, 4]), K(0.38, "io", b=N(B(6, -4), (214, 540), -14), pel=[6, 4], lean=1), K(0.44, "snap", b=N(B(10, -2), (184, 520), -6), pel=[10, 6], lean=2), K(0.74, "lin", b=N(B(11, 0), (184, 522), -6), pel=[11, 7], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [breath(0.14), breath(0.46), cue("light", 0.44, "head", HOOD, size=420, e="frost", hard=1.8, **{"for": 0.8}), cue("cold", 0.46, "foe", (0, -130), till=0.72, every=0.05, size=110, way=[-0.8, -0.2], go=120), cue("chips", 0.50, "foe", (0, -170), n=8, hard=0.5)], impact=0.50, fx="hex", stand=True, top=0.30, hide=[[0.10, 0.93, ["@arrow"]]])
    s.move("Close In", "close", 2.0, [K(0.20, "io", b=BOTH(10, 4, 24), pel=[10, 20], lean=2), K(0.34, "io", b=BOTH(14, 0, 20), pel=[30, 16], lean=4), K(0.44, "in", b=BOTH(10, 6, 30), pel=[34, 30], lean=3), K(0.74, "lin", b=BOTH(9, 2, 26), pel=[34, 28], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [breath(0.22), cue("dust", 0.34, "floor", (40, 0), size=170, col="dfe8ec"), cue("stamp", 0.445, "floor", (90, 0), size=200, n=7, col="dfe8ec"), cue("chips", 0.45, "floor", (100, -6), n=10), breath(0.50), cue("shake", 0.445, size=3)], impact=0.45, fx="buff")
    s.move("Go to Ground", "ground", 2.1, [K(0.20, "io", b=N(B(6, 10), (336, 470)), pel=[-2, 14]), K(0.40, "io", b=s.to(N(B(26, 16), (330, 560)), "f", (160, 540)), pel=[-4, 92], lean=2), K(0.76, "lin", b=s.to(N(B(27, 18), (332, 564)), "f", (160, 546)), pel=[-4, 98], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.38, "floor", size=300, col="dfe8ec"), cue("cold", 0.36, "floor", (0, -60), till=0.74, every=0.03, size=260, way=[0.2, -0.1], go=50), cue("chips", 0.39, "floor", (0, -20), n=14, hard=0.8, spread=1.5)], impact=0.40, fx="ward", hide=[[0.16, 0.92, ["@arrow"]]])
    return s.d


# ================================================================== steady
def gravedigger():
    """He measures you first. Rules: a working man's economy, the spade does it; the foot goes on the blade; he looks at the hole, not at you. Fault to expect: a halberdier."""
    s = Foe("gravedigger", runs=False, grips=[{"prop": "spade", "side": "n", "slide": True}], dyn={"sack": {"g": 0.3, "max": 10.0}, "skirt": {"g": 0.2, "max": 7.0}})
    F = lambda p, at, way: s.to(p, "f", at, "spade", way)
    REST = HUM("spade"); BLADE = (88, 440)
    clod = lambda t, on="spade", at=BLADE, n=9, way=(1, -0.8), hard=0.9: bits(t, on, at, "4a4038", n, hard, way)
    # in, a foot on it, out; in, out; and there is a place for you
    DIG = [k for i, t in enumerate((0.20, 0.40, 0.60)) for k in (K(t - 0.06, "io", b=F(B(-2, 6), (84, 204), 88), pel=[-2, 2]), K(t, "in", b=F(B(14, 12), (84, 262), 84), pel=[4, 20]), K(t + 0.07, "io", b=F(B(4, 8), (96, 236), 58), pel=[-4, 12]))]
    s.move("Dig a Grave", "dig", 2.2, DIG + [K(0.74, "snap", b=F(B(4, -14), (84, 230), 90), pel=[2, 8]), K(0.84, "lin", b=F(B(4, -14), (84, 230), 90), pel=[2, 8]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for t in (0.20, 0.40, 0.60) for q in (cue("stamp", t, "floor", (90, 0), size=110, n=4, col="4a4038"), clod(t + 0.06, n=8, way=(-0.5, -1)), cue("shake", t, size=2))] + [cue("stamp", 0.62, "foe", (0, 0), size=170, n=8, col="4a4038"), cue("crown", 0.62, "foe", (0, 4), size=10), cue("dust", 0.63, "foe", size=150)], impact=0.62, fx="hex", stand=True, top=0.14)
    s.move("Spade's Edge", "edge_", 1.6, [K(0.18, "io", b=F(B(-4, 4), (110, 220), 130), pel=[-6, 6]), K(0.36, "io", b=F(B(-13, 6), (190, 300), -172), pel=[-5, 8]), K(0.43, "lin", b=F(B(-14, 6), (194, 300), -168), pel=[-5, 8]), K(0.515, "in", b=F(B(8, -6), (54, 300), -24), pel=[5, 9]), K(0.56, "out", b=F(B(15, -6), (40, 316), 8), pel=[6, 12]), K(0.72, "lin", b=F(B(11, -6), (44, 318), 8), pel=[6, 12]), K(0.95, "io", b=REST, pel=[0, 0])],
        [clod(0.43, n=5, hard=0.4), cue("gust", 0.50, "spade", BLADE, size=170, n=6), dict(send("hurl", "spade", BLADE, 0.09, col="4a4038", n=5, high=16.0, big=1.5, long=1.6, last=True), t=0.515), *thud(0.57, 190, 6, 6), blood(0.57, -100, 140, (-0.6, -0.5)), bits(0.57, "foe", (0, -90), "4a4038", 10, 1.1)], impact=0.57, fx="crush", stand=True, **NO)
    s.move("Frozen Clods", "clods", 1.7, [K(0.18, "in", b=F(B(12, 10), (86, 262), 84), pel=[4, 18]), K(0.28, "io", b=F(B(8, 8), (110, 250), 40), pel=[-4, 14]), K(0.40, "lin", b=F(B(4, 4), (130, 250), 36), pel=[-4, 12]), K(0.49, "snap", b=F(B(-6, -10), (58, 312), 2), pel=[5, 2]), K(0.70, "lin", b=F(B(-5, -10), (62, 314), 4), pel=[5, 3]), K(0.95, "io", b=REST, pel=[0, 0])],
        [cue("stamp", 0.18, "floor", (90, 0), size=120, n=4, col="4a4038"), cue("chips", 0.19, "floor", (90, -6), n=8), clod(0.30, n=5, way=(0, 1), hard=0.3), send("hurl", "spade", BLADE, 0.24, col="5a5048", n=6, high=130.0, big=1.9, last=True), cue("chips", 0.665, "foe", (0, -120), n=14, hard=0.9), cue("dust", 0.665, "foe", (0, -110), size=130), cue("shake", 0.665, size=4)], impact=0.66, fx="pierce", stand=True, edge={"bone": "none"})
    return s.d


def lighthouse_keeper():
    """The light is what he is for. He turns it on you as he was taught to turn it on the rocks. Rules: the lantern leads and hangs plumb; he himself hardly stirs; he never looks into it. Fault to expect: a man with a staff."""
    s = Foe("lighthouse_keeper", turned=("pole",), grips=[{"prop": "pole", "side": "f", "slide": True}], dyn={"lantern": "plumb", "cape": {"g": 0.2, "max": 7.0}, "coat_skirt": {"g": 0.15, "max": 5.0}})
    N = lambda p, at, way: s.to(p, "n", at, "pole", way)
    REST = HUM("pole"); LENS = (155, 180)
    beam = lambda t, z=900, k=2.6, d=0.5, e="fire": cue("light", t, "lantern", LENS, size=z, e=e, hard=k, **{"for": d})
    s.move("False Beam", "beam", 2.1, [K(0.18, "io", b=N(B(-4, 4), (290, 300), -84), pel=[-8, 0], lean=-1), K(0.32, "lin", b=N(B(-5, 4), (296, 300), -82), pel=[-10, 0], lean=-1), K(0.44, "io", b=N(B(8, -6), (164, 350), -38), pel=[18, 8], lean=2), K(0.74, "lin", b=N(B(9, -6), (160, 352), -36), pel=[19, 9], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [beam(0.10, 500, 1.2), beam(0.44, 1100, 3.0, 1.0), cue("light", 0.50, "foe", (0, -130), size=520, e="fire", hard=2.2, **{"for": 0.9}), cue("cold", 0.30, "floor", (160, -60), till=0.70, every=0.06, size=200, way=[0.8, 0], go=120), cue("sparks", 0.52, "foe", (0, -150), n=10, hard=0.5)], impact=0.52, fx="hex", stand=True, top=0.28)
    s.move("The Lens Flashes", "lens", 1.9, [K(0.20, "io", b=N(B(4, 12), (250, 320), -96), pel=[0, 10]), K(0.38, "io", b=N(B(-6, -4), (262, 190), -98), pel=[-4, -8], lean=-1), K(0.46, "lin", b=N(B(-7, 8), (262, 184), -98), pel=[-5, -8], lean=-1), K(0.51, "snap", b=N(B(-10, 16), (276, 200), -104), pel=[-12, 2], lean=-3), K(0.72, "lin", b=N(B(-8, 14), (272, 206), -103), pel=[-10, 3], lean=-2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("arc", 0.24, "lantern", (120, 130), till=0.48, every=0.04, to=[190, 230], to_on="lantern", **{"for": 0.10}), beam(0.30, 500, 1.4, 0.4, "lightning"), beam(0.49, 1500, 4.0, 0.35, "lightning"), send("lightning", "lantern", LENS, 0.05, hard=1.5), cue("sparks", 0.545, "foe", (0, -130), n=22), cue("shake", 0.51, size=7)], impact=0.54, fx="pierce", stand=True, big=True, edge={"bone": "none"})
    s.move("Sea Fog", "fog", 2.3, [K(0.18, "io", b=N(B(3, 6), (256, 316), -90), pel=[0, 6]), K(0.36, "io", b=N(B(-6, -10), (276, 390), -66), pel=[-10, 4], lean=-1), K(0.52, "io", b=N(B(6, 2), (176, 400), -44), pel=[16, 16], lean=2), K(0.66, "io", b=N(B(-2, -4), (256, 396), -64), pel=[-4, 6]), K(0.80, "io", b=N(B(4, 2), (196, 396), -52), pel=[8, 10], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [beam(0.20, 620, 1.0, 1.4), cue("cold", 0.22, "floor", (40, -50), till=0.74, every=0.022, size=280, way=[1, -0.03], go=340, **{"for": 1.9}), send("gust", "floor", (60, -90), 0.46, of="steam", hard=1.9), cue("drip", 0.66, "foe", (0, -130), n=8, size=90)], impact=0.64, fx="hex_all", stand=True)
    # long; short; short. They know it, out there
    s.move("Signal the Wreckers", "signal", 2.2, [K(0.16, "io", b=N(B(-3, -6), (262, 196), -96), pel=[0, -4]), K(0.30, "lin", b=N(B(-3, -6), (262, 188), -96), pel=[0, -5]), K(0.36, "snap", b=N(B(2, 0), (250, 330), -88), pel=[0, 3])] + [k for t in (0.46, 0.58) for k in (K(t, "snap", b=N(B(-3, -6), (262, 188), -96), pel=[0, -5]), K(t + 0.05, "snap", b=N(B(2, 0), (250, 330), -88), pel=[0, 3]))] + [K(0.78, "io", b=N(B(-2, -10), (250, 280), -88), pel=[0, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [beam(0.16, 1000, 2.6, 0.45), beam(0.46, 1000, 2.8, 0.18), beam(0.58, 1000, 2.8, 0.18), cue("light", 0.70, "floor", (-300, -200), size=420, e="fire", hard=1.4, **{"for": 0.5})], impact=0.46, fx="buff")
    return s.d


def hookline():
    """He has all the patience there is. He watches the line, not the fish. Rules: the wrist does it; the rod tip is the fastest thing on him; he leans back to haul and forward to let it run. Fault to expect: a whip."""
    s = Foe("hookline", grips=[], dyn={"creel": {"g": 0.3, "max": 10.0}, "coat_tail": {"g": 0.2, "max": 8.0}, "line": {"g": 1.0, "z": 0.5, "max": 120.0, "i": 0.5, "f": 5.0}})
    N = lambda p, at, way: s.to(p, "n", at, "rod", way)
    REST = HUM("rod"); TIP, BARB = (20, 106), (30, 300)
    s.move("Reel In", "reel", 2.2, [K(0.14, "io", b=N(B(-8, 4), (230, 250), -110), pel=[-6, 2], lean=-2), K(0.22, "lin", b=N(B(-9, 4), (232, 248), -116), pel=[-7, 2], lean=-2), K(0.29, "snap", b=N(B(10, -6), (170, 250), -12), pel=[10, 6], lean=3), K(0.42, "lin", b=N(B(10, -4), (172, 252), -12), pel=[10, 6], lean=3)] + [k for i in range(3) for k in (K(round(0.50 + 0.12 * i, 3), "heave", b=N(B(-12, 6), (240, 320), -24), pel=[-14, 10], lean=-5), K(round(0.56 + 0.12 * i, 3), "io", b=N(B(4, -2), (184, 304), -8), pel=[2, 8], lean=1))] + [K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.275, "rod", TIP, what="tether", of="thread", last=True, high=150.0, hold=0.95, home=0.3, **{"for": 0.26}), blood(0.40, -130, 60, (-0.8, -0.3))] + [q for i in range(3) for q in (cue("dust", 0.50 + 0.12 * i, "foe", size=110), blood(0.50 + 0.12 * i, -130, 40, (-1, -0.2)), cue("shake", 0.50 + 0.12 * i, size=2))], impact=0.395, fx="pierce", stand=True, edge={"bone": "none"}, hide=[[0.275, 0.84, ["@line"]]])
    # short, upward, under the ribs: as he would land a cod
    s.move("Gaff", "gaff", 1.5, [K(0.18, "io", b=N(B(6, 8), (200, 290), 10), pel=[-4, 14]), K(0.34, "io", b=N(B(-4, 6), (236, 300), 40), pel=[-12, 14], lean=-2), K(0.42, "lin", b=N(B(-5, 6), (238, 302), 42), pel=[-13, 14], lean=-2), K(0.50, "in", b=N(B(14, -2), (130, 290), 4), pel=[20, 14], lean=5), K(0.56, "snap", b=N(B(-4, -12), (136, 300), -20), pel=[18, -4], lean=2), K(0.72, "lin", b=N(B(-3, -12), (138, 302), -18), pel=[17, -3], lean=2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.502, -70, 90, (0.6, -0.5)), blood(0.56, -120, 130, (0.1, -1)), cue("shake", 0.56, size=5)], impact=0.498, fx="pierce", big=True, edge={"bone": "rod"})
    s.move("Cast Net", "net", 2.1, [K(0.18, "io", b=s.to(N(B(8, 8), (200, 300), -30), "f", (140, 300)), pel=[2, 12]), K(0.36, "io", b=s.to(N(B(-14, 4), (256, 320), -36), "f", (210, 250)), pel=[-12, 6], lean=-3), K(0.44, "lin", b=s.to(N(B(-15, 4), (258, 320), -36), "f", (216, 248)), pel=[-13, 6], lean=-3), K(0.52, "snap", b=s.to(N(B(14, -8), (190, 300), -24), "f", (44, 170), turn=-30), pel=[16, 8], lean=5), K(0.74, "lin", b=s.to(N(B(12, -6), (192, 302), -24), "f", (52, 180), turn=-24), pel=[14, 8], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.36, "hand_f", till=0.50, every=0.03, n=2, size=60), send("tether", "hand_f", None, 0.22, of="thread", hold=0.5, home=0.25, high=150.0, hard=1.4), dict(send("tether", "hand_f", None, 0.24, of="thread", hold=0.5, home=0.25, high=190.0, hard=1.2)), cue("splash", 0.635, "foe", (0, -90), size=130, way=[0.3, 0.8]), cue("dust", 0.64, "foe", size=110)], impact=0.63, fx="hex_all", stand=True, top=0.40)
    return s.d


def frozen_whaler():
    """He is waiting for it to come up. Rules: the long throw, from the heel, with all of him after it; then nothing; then the line. His balance is a seaman's: wide and low. Fault to expect: a javelin thrower."""
    s = Foe("frozen_whaler", dyn={"line": {"g": 1.0, "z": 0.9, "max": 180.0, "i": 0.06, "f": 14.0, "free": True}, "coil": {"g": 0.3, "max": 10.0}, "hat_flap": {"g": 0.3, "max": 10.0}, "coat_skirt": {"g": 0.2, "max": 7.0}})
    N = lambda p, at, way: s.to(p, "n", at, "harpoon", way)
    F = lambda p, at: s.to(p, "f", at)
    REST = HUM("harpoon"); IRON = (12, 46)
    rime = lambda t: cue("chips", t, "upperarm_n", (240, 160), n=6, hard=0.4, way=[0, 1])
    s.move("Harpoon on a Line", "harpoon_", 2.3, [K(0.14, "io", b=F(N(B(-6, -4), (264, 74), -12), (40, 180)), pel=[-8, 4], lean=-2), K(0.28, "io", b=F(N(B(-14, -2), (290, 90), -14), (36, 170)), pel=[-16, 10], lean=-4), K(0.35, "lin", b=F(N(B(-15, -2), (292, 92), -14), (36, 170)), pel=[-17, 10], lean=-4), K(0.415, "snap", b=F(N(B(18, -4), (100, 100), 2), (150, 290)), pel=[22, 14], lean=8), K(0.52, "lin", b=F(N(B(17, -4), (104, 110), 4), (150, 290)), pel=[21, 14], lean=7)] + [k for i in range(2) for k in (K(round(0.60 + 0.13 * i, 3), "heave", b=F(N(B(-10, 6), (200, 220), -10), (96, 250)), pel=[-14, 14], lean=-5), K(round(0.665 + 0.13 * i, 3), "io", b=F(N(B(4, 0), (150, 230), -6), (70, 230)), pel=[0, 10], lean=0))] + [K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [rime(0.15), rime(0.28), cue("send", 0.41, "harpoon", IRON, what="tether", of="rope", last=True, high=70.0, hold=0.85, home=0.3, **{"for": 0.14}), send("hurl", "harpoon", IRON, 0.14, col="8b8f96", n=1, high=35.0, big=1.9, last=True), blood(0.475, -110, 150, (1, -0.1)), cue("shake", 0.475, size=6), cue("dust", 0.60, "foe", size=120), cue("dust", 0.73, "foe", size=120), blood(0.60, -100, 60, (-1, -0.2))], impact=0.47, fx="pierce", stand=True, big=True, edge={"bone": "none"}, hide=[[0.415, 0.90, ["@harpoon", "@line"]]], back=(0.37, 0.88, "n"))
    s.move("Flensing Knife", "flense", 1.6, [K(0.18, "io", b=F(B(4, 6), (90, 260)), pel=[-2, 10]), K(0.34, "io", b=F(B(-8, 4), (150, 300)), pel=[-12, 12], lean=-3), K(0.42, "lin", b=F(B(-9, 4), (152, 302)), pel=[-13, 12], lean=-3), K(0.50, "in", b=F(B(16, -4), (38, 240)), pel=[20, 12], lean=6), K(0.58, "io", b=F(B(20, 4), (70, 310)), pel=[22, 20], lean=6), K(0.66, "io", b=F(B(12, -4), (120, 300)), pel=[14, 14], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.42, "hand_f", n=3, hard=0.3), blood(0.502, -120, 130, (0.8, -0.2)), blood(0.54, -95, 110, (0.7, 0.3)), blood(0.58, -70, 100, (0.5, 0.7)), cue("shake", 0.502, size=4)], impact=0.497, fx="melee", edge={"bone": "hand_f"}, strike={"bone": "hand_f", "at": [50, 190]})
    WIND = [K(round(0.26 + 0.055 * i, 3), "io", b=F(B((4 if i % 2 else -2), 8), ((150 if i % 2 else 76), (250 if i % 2 else 228))), pel=[0, (8 if i % 2 else 3)]) for i in range(8)]
    s.move("Coil the Line", "coil_", 2.1, [K(0.16, "io", b=F(B(2, 8), (100, 250)), pel=[0, 6])] + WIND + [K(0.78, "snap", b=F(B(-6, -8), (60, 200)), pel=[-2, 10], lean=-1), K(0.86, "lin", b=F(B(-6, -8), (60, 200)), pel=[-2, 10], lean=-1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("chips", 0.28 + 0.11 * i, "coil", (150, 300), n=4, hard=0.4, way=[0, 1]) for i in range(4)] + [rime(0.78), cue("stamp", 0.78, "floor", size=130, n=4)], impact=0.40, fx="ward")
    return s.d


def sailmaker():
    """The neatest hand on the ship. He has someone on his shoulder whom he has not finished with. Rules: small exact stitches, the needle drawn out long each time; the bundle weighs; he bites the thread. Fault to expect: a
    fencer with a needle."""
    s = Foe("sailmaker", dyn={"apron": {"g": 0.2, "max": 7.0}})
    F = lambda p, at, way: s.to(p, "f", at, "needle", way)
    REST = dict(HUM("needle"), bundle=0); EYE = (5, 252)
    pull = lambda t: cue("send", t, "needle", EYE, what="tether", of="thread", high=10.0, hold=0.18, home=0.14, hard=1.0, **{"for": 0.05})
    ST = lambda ts, y=0: [k for i, t in enumerate(ts) for k in (K(t - 0.05, "io", b=F(B(4, 6), (120, 250 + y), -20), pel=[8, 6], lean=2), K(t, "snap", b=F(B(13, 4), (54, 230 + y + 10 * i), 6), pel=[17, 11], lean=5), K(t + 0.06, "io", b=F(B(-2, 2), (104, 170 + y), -60), pel=[10, 3], lean=1))]
    s.move("Stitch in Place", "stitch", 2.0, [K(0.16, "io", b=F(B(2, 8), (116, 270), -10), pel=[2, 6])] + ST((0.28, 0.42, 0.56)) + [K(0.72, "snap", b=F(B(-4, -14), (130, 220), -80), pel=[2, 0]), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [q for t in (0.28, 0.42, 0.56) for q in (pull(t), blood(t + 0.01, -110, 50, (-0.7, -0.5)))] + [cue("shake", 0.56, size=3)], impact=0.555, fx="pierce", edge={"bone": "needle"})
    # he puts one down. It moves
    s.move("Drop the Hammock", "drop", 2.2, [K(0.18, "io", b=dict(B(8, 6), bundle=-3), pel=[0, 14], s={"bundle": [0, 0]}), K(0.34, "io", b=dict(B(-10, -6), bundle=8), pel=[-6, 0], lean=-2, s={"bundle": [-10, -14]}), K(0.46, "in", b=dict(B(24, 14), bundle=-12), pel=[14, 30], lean=5, s={"bundle": [40, 30]}), K(0.50, "out", b=dict(B(26, 16), bundle=-15), pel=[14, 34], lean=5, s={"bundle": [44, 38]}), K(0.58, "snap", b=dict(B(24, 14), bundle=-9), s={"bundle": [42, 34]}), K(0.64, "snap", b=dict(B(25, 14), bundle=-16), s={"bundle": [44, 38]}), K(0.80, "io", b=dict(B(4, 4), bundle=2), pel=[2, 8], lean=1, s={"bundle": [0, 4]}), K(0.96, "io", b=REST, pel=[0, 0], lean=0, s={"bundle": [0, 0]})],
        [cue("chips", 0.35, "bundle", (260, 170), n=10, hard=0.6, way=[0, 1]), cue("stamp", 0.47, "floor", (130, 0), size=220, n=8), cue("shake", 0.47, size=5), cue("splash", 0.48, "floor", (140, -10), size=190, way=[0.5, -0.8]), bits(0.59, "bundle", (100, 180), "3a4a48", 8, 0.6, (0.4, 0.6)), bits(0.65, "bundle", (100, 180), "3a4a48", 8, 0.6, (0.4, 0.6))], impact=0.49, fx="buff")
    s.move("Sew Them Shut", "sew", 2.0, [K(0.16, "io", b=F(B(-6, 6), (150, 260), -30), pel=[-6, 4], lean=-1), K(0.28, "snap", b=F(B(10, -6), (40, 220), -8), pel=[12, 6], lean=4)] + [K(round(0.36 + 0.055 * i, 3), "io", b=F(B((8 if i % 2 else 3), (4 if i % 2 else -2)), ((56 if i % 2 else 92), (262 if i % 2 else 196)), (14 if i % 2 else -34)), pel=[8, 6], lean=2) for i in range(6)] + [K(0.74, "heave", b=F(B(-12, 6), (166, 230), -50), pel=[-12, 8], lean=-4), K(0.82, "lin", b=F(B(-12, 7), (168, 230), -50), pel=[-12, 8], lean=-4), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.265, "needle", EYE, what="tether", of="thread", last=True, high=90.0, hold=1.0, home=0.25, hard=1.2, **{"for": 0.18})] + [blood(0.38 + 0.11 * i, -140 + 30 * i, 36, ((-1) ** i, -0.3)) for i in range(4)] + [cue("dust", 0.74, "foe", (0, -90), size=110), cue("shake", 0.74, size=3)], impact=0.36, fx="hex", stand=True, top=0.16)
    s.move("Palm and Needle", "palm", 1.5, [K(0.18, "io", b=F(B(-4, 6), (140, 260), -14), pel=[-6, 6], lean=-1), K(0.36, "io", b=F(B(-10, 6), (172, 270), -4), pel=[-14, 10], lean=-3), K(0.43, "lin", b=F(B(-11, 6), (176, 270), -2), pel=[-15, 10], lean=-3), K(0.505, "in", b=F(B(17, -6), (40, 236), 2), pel=[22, 12], lean=7), K(0.55, "out", b=F(B(21, -6), (34, 240), 4), pel=[25, 16], lean=8), K(0.70, "lin", b=F(B(20, -4), (36, 240), 4), pel=[24, 16], lean=7), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.507, -130, 120, (1, -0.2)), blood(0.55, -130, 60, (1, 0.1)), cue("shake", 0.507, size=5)], impact=0.503, fx="pierce", big=True, edge={"bone": "needle"})
    return s.d


def fleet_marine():
    """Drill. He does it by numbers because numbers were the last thing he heard. Rules: each position is reached square and held for a beat; the boots stamp; nothing extra. Fault to expect: a brawler with a gun."""
    s = Foe("fleet_marine", grips=[{"prop": "musket", "side": "f", "slide": True}], dyn={"canteen": {"g": 0.3, "max": 12.0}, "scabbard": {"g": 0.2, "max": 8.0}})
    N = lambda p, at, way: s.to(p, "n", at, "musket", way)
    REST = HUM("musket"); STEEL = (15, 290)
    boot = lambda t, x=60, k=3: [cue("stamp", t, "floor", (x, 0), size=130, n=5), cue("shake", t, size=k), cue("chips", t, "floor", (x, -4), n=5)]
    s.move("Close Order", "order", 2.0, [K(0.12, "snap", b=N(B(-7, -15), (412, 330), -17), pel=[-6, -6]), K(0.26, "lin", b=N(B(-7, -15), (412, 330), -17), pel=[-6, -6]), K(0.34, "snap", b=N(B(-9, -15), (418, 336), -21), pel=[-16, -8], lean=-1), K(0.48, "lin", b=N(B(-9, -15), (418, 336), -21), pel=[-16, -8], lean=-1), K(0.56, "snap", b=N(B(0, -12), (300, 476), -74), pel=[12, 8], lean=1), K(0.78, "lin", b=N(B(0, -12), (300, 476), -74), pel=[12, 8], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        boot(0.13) + boot(0.35, -70) + boot(0.57, 80, 4), impact=0.57, fx="ward", let_go=[0.04, 0.50])
    s.move("Bayonet Ready", "ready", 1.8, [K(0.14, "snap", b=N(B(-8, -4), (420, 372), -30), pel=[-6, -6]), K(0.28, "lin", b=N(B(-8, -4), (420, 372), -30), pel=[-6, -6]), K(0.35, "snap", b=N(B(8, -6), (430, 338), -12), pel=[4, 26], lean=1), K(0.40, "out", b=N(B(6, -6), (428, 332), -14), pel=[4, 22], lean=1), K(0.76, "lin", b=N(B(6, -7), (428, 333), -14), pel=[4, 23], lean=1), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        boot(0.15) + boot(0.36, 90, 5) + [cue("sparks", 0.36, "musket", STEEL, n=4, hard=0.3), cue("light", 0.36, "musket", STEEL, size=200, e="frost", hard=1.4, **{"for": 0.3})], impact=0.36, fx="ward")
    s.move("Bayonet Lunge", "lunge", 1.6, [K(0.16, "snap", b=N(B(-4, 2), (430, 310), -10), pel=[-10, 6], lean=-1), K(0.34, "io", b=N(B(-10, 4), (462, 318), -4), pel=[-20, 12], lean=-3), K(0.42, "lin", b=N(B(-10, 4), (464, 318), -3), pel=[-21, 12], lean=-3), K(0.495, "in", b=N(B(8, -8), (370, 300), 0), pel=[26, 20], lean=6), K(0.53, "out", b=N(B(10, -8), (362, 298), 0), pel=[30, 24], lean=7), K(0.66, "lin", b=N(B(9, -8), (364, 298), 0), pel=[29, 24], lean=7), K(0.73, "snap", b=N(B(-4, 0), (440, 312), -6), pel=[2, 12], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        boot(0.17, -60) + [blood(0.497, -110, 140, (1, -0.2)), cue("shake", 0.497, size=6), cue("stamp", 0.50, "foe", (-90, 0), size=120, n=4), blood(0.72, -105, 90, (-1, -0.1))], impact=0.492, fx="pierce", big=True, bites=0.70, edge={"bone": "musket"})
    return s.d


def galley_cook():
    """He feeds people. He will not say what. Rules: the kettle hangs level and slops; he tastes first; the cleaver is only another ladle. Fault to expect: a butcher."""
    s = Foe("galley_cook", dyn={"kettle": "plumb", "keys": {"g": 0.4, "max": 14.0}, "apron": {"g": 0.2, "max": 7.0}})
    N = lambda p, at, way: s.to(p, "n", at, "cleaver", way)
    F = lambda p, at: s.to(p, "f", at)
    REST = HUM("cleaver"); POT = (108, 320)
    steam = lambda t, till, e=0.05, z=90: cue("steam", t, "kettle", POT, till=till, every=e, size=z, way=[0, -1], go=60)
    slop = lambda t, z=130, way=(1, -0.3): cue("splash", t, "kettle", POT, size=z, way=way, wet="venom")
    s.move("From the Frozen Pot", "pot", 2.1, [K(0.18, "io", b=F(N(B(8, 12), (176, 262), 20), (116, 260)), pel=[0, 8])] + [K(round(0.26 + 0.07 * i, 3), "io", b=F(N(B(9, 13), ((160 if i % 2 else 184), 268), (40 if i % 2 else 64)), (116, 258)), pel=[0, 9]) for i in range(4)] + [K(0.60, "io", b=F(N(B(-4, -12), (184, 236), -30), (80, 226)), pel=[2, 0]), K(0.78, "lin", b=F(N(B(-4, -12), (184, 236), -30), (78, 224)), pel=[2, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [steam(0.20, 0.80), cue("drip", 0.30, "kettle", POT, till=0.52, every=0.07, n=1, size=50, wet="venom"), cue("chips", 0.30, "kettle", POT, n=6, hard=0.4)], impact=0.60, fx="heal")
    s.move("What Is in the Broth", "broth", 2.2, [K(0.18, "io", b=F(B(4, 10), (130, 260)), pel=[0, 6]), K(0.32, "io", b=F(B(-6, 4), (150, 220)), pel=[-6, 0], lean=-1), K(0.42, "io", b=F(B(10, -8), (66, 236)), pel=[10, 6], lean=3), K(0.52, "io", b=F(B(12, 8), (60, 250)), pel=[12, 8], lean=3), K(0.62, "io", b=F(B(12, -10), (58, 248)), pel=[12, 8], lean=3), K(0.78, "lin", b=F(B(12, -12), (58, 248)), pel=[12, 8], lean=3), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [steam(0.20, 0.80, 0.035, 110), cue("fume", 0.42, "kettle", POT, till=0.74, every=0.03, size=130, way=[1, -0.4], go=190, col="7c8a5c"), send("gust", "kettle", POT, 0.32, of="fume", hard=1.1), cue("drip", 0.44, "kettle", POT, n=4, size=50, wet="venom")], impact=0.62, fx="hex_all", stand=True, top=0.30)
    s.move("Ladle Out", "ladle", 1.8, [K(0.18, "io", b=F(N(B(8, 10), (168, 266), 50), (118, 256)), pel=[0, 8]), K(0.30, "io", b=F(N(B(-8, 4), (214, 250), -60), (160, 250)), pel=[-10, 4], lean=-2), K(0.40, "lin", b=F(N(B(-9, 4), (216, 250), -60), (164, 250)), pel=[-11, 4], lean=-2), K(0.49, "snap", b=F(N(B(14, -6), (190, 250), -40), (36, 214)), pel=[16, 8], lean=5), K(0.70, "lin", b=F(N(B(13, -6), (190, 250), -40), (42, 220)), pel=[15, 8], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [steam(0.18, 0.50), slop(0.48, 170), send("venom", "kettle", POT, 0.22, hard=0.9, high=90.0), cue("splash", 0.62, "foe", (0, -120), size=170, way=[0.4, -0.6], wet="venom"), cue("steam", 0.63, "foe", (0, -110), size=130, way=[0, -1], go=60)], impact=0.615, fx="hex", stand=True, top=0.34)
    s.move("Cleaver", "cleave", 1.5, [K(0.18, "io", b=N(B(-4, 6), (210, 220), -80), pel=[-6, 4], lean=-1), K(0.34, "io", b=N(B(-13, 8), (176, 120), -104), pel=[-12, 6], lean=-3), K(0.42, "lin", b=N(B(-14, 8), (178, 116), -108), pel=[-13, 6], lean=-3), K(0.50, "in", b=N(B(12, -4), (134, 210), -6), pel=[10, -2], lean=2), K(0.54, "out", b=N(B(13, 2), (132, 250), 26), pel=[11, -2], lean=2), K(0.68, "lin", b=N(B(12, 2), (134, 252), 26), pel=[10, -2], lean=2), K(0.75, "snap", b=N(B(6, 0), (160, 236), -10), pel=[6, 0], lean=1), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [slop(0.20, 60, (0.3, 0.6)), *thud(0.502, 200, 6, 7), blood(0.502, -130, 150, (0.5, -0.9)), slop(0.505, 90)], impact=0.498, fx="melee", big=True, bites=0.66, edge={"bone": "cleaver"}, back=(0.08, 0.48, "n"), short=0.35)
    return s.d


def ships_surgeon():
    """He is good at it. That is the horror of him: a steady hand, and he talks to you. Rules: he feels for the place before he cuts; long even strokes; he wipes the blade. Fault to expect: a madman."""
    s = Foe("ships_surgeon", dyn={"rosary": {"g": 0.5, "max": 16.0}, "tools": {"g": 0.1, "max": 4.0}, "apron": {"g": 0.1, "max": 5.0}})
    N = lambda p, at, way: s.to(p, "n", at, "saw", way)
    F = lambda p, at, turn=0: s.to(p, "f", at, turn=turn)
    REST = HUM("saw"); TEETH = (260, 80)
    CUT = lambda ts, y0, dy=14: [k for i, t in enumerate(ts) for k in (K(t, "io", b=F(N(B(16 + i, 2), (230, y0 + dy * i), 8), (90, 440)), pel=[30, 20 + 3 * i], lean=5), K(t + 0.05, "io", b=F(N(B(10 + i, 4), (330, y0 + 10 + dy * i), 6), (92, 440)), pel=[18, 20 + 3 * i], lean=4))]
    s.move("Bow Saw", "saw_", 2.1, [K(0.14, "io", b=F(N(B(4, 8), (470, 300), -20), (110, 360)), pel=[2, 8]), K(0.26, "io", b=F(N(B(10, 6), (350, 470), 4), (80, 400)), pel=[14, 14], lean=3)] + CUT((0.34, 0.45, 0.56), 486) + [K(0.70, "snap", b=F(N(B(-4, -8), (470, 430), 6), (130, 390)), pel=[2, 8], lean=0), K(0.82, "io", b=F(N(B(-5, 2), (506, 320), -40), (120, 390)), pel=[0, 2], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [q for i, t in enumerate((0.34, 0.45, 0.56)) for q in (blood(t, -130 + 10 * i, 110, (0.8, 0.3)), blood(t + 0.05, -125 + 10 * i, 90, (-0.8, 0.3)), cue("shake", t, size=3 + i))] + [cue("drip", 0.58, "saw", TEETH, till=0.80, every=0.03, n=1, size=160, wet="blood")], impact=0.335, hits=None, fx="melee", edge={"bone": "saw"}, back=(0.0, 0.16, "n"))
    s.d["saw_"].pop("hits", None)
    s.move("Screw Tourniquet", "screw", 2.1, [K(0.18, "io", b=F(B(8, 14), (130, 430), 10), pel=[2, 14]), K(0.30, "io", b=F(B(20, 22), (104, 504), -20), pel=[6, 32])] + [k for i in range(4) for k in (K(round(0.38 + 0.10 * i, 3), "snap", b=F(B(24, 26), (96, 500), 34), pel=[6, 36]), K(round(0.43 + 0.10 * i, 3), "io", b=F(B(21, 20), (106, 512), -24), pel=[6, 33]))] + [K(0.84, "io", b=F(B(0, -8), (150, 400)), pel=[0, 4]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("spurt", 0.38 + 0.10 * i, "hand_f", (100, 400), size=90 - 22 * i, way=[0.2, -1]) for i in range(3)] + [cue("sparks", 0.68, "hand_f", (100, 400), n=3, hard=0.3)], impact=0.50, fx="heal")
    # a mouthful for himself, and the rest over it
    s.move("Spirit on the Wound", "spirit", 2.0, [K(0.18, "io", b=F(B(4, 6), (260, 470)), pel=[0, 6]), K(0.32, "io", b=F(B(-6, -14), (200, 340), -20), pel=[-4, 0], lean=-1), K(0.42, "lin", b=F(B(-7, -18), (202, 334), -24), pel=[-5, 0], lean=-1), K(0.52, "snap", b=F(B(-4, 8), (84, 268), 64), pel=[8, 2], lean=0), K(0.74, "lin", b=F(B(-4, 9), (86, 268), 70), pel=[8, 2], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.34, "hand_f", (100, 400), till=0.42, every=0.03, n=1, size=20), send("water", "hand_f", (100, 400), 0.20, hard=0.9, high=80.0), cue("splash", 0.635, "foe", (0, -120), size=190, way=[0.4, -0.5]), cue("steam", 0.64, "foe", (0, -110), till=0.76, every=0.04, size=130, way=[0, -1], go=70), cue("shake", 0.635, size=2)], impact=0.63, fx="hex", stand=True, top=0.40)
    # the free hand takes the wrist. Then from above, and through
    s.move("Take the Arm", "arm_", 2.2, [K(0.18, "io", b=F(N(B(8, 6), (440, 160), -20), (70, 400)), pel=[10, 10], lean=2), K(0.28, "snap", b=F(N(B(12, 2), (446, 170), -24), (54, 410), 20), pel=[18, 14], lean=4), K(0.42, "io", b=F(N(B(-4, 8), (470, 90), -50), (70, 420), 20), pel=[10, 6], lean=1), K(0.50, "lin", b=F(N(B(-5, 8), (472, 86), -54), (70, 420), 20), pel=[10, 5], lean=1), K(0.575, "in", b=F(N(B(20, 2), (290, 480), 10), (70, 440), 20), pel=[30, 24], lean=6), K(0.62, "out", b=F(N(B(27, 6), (280, 530), 20), (76, 470), 20), pel=[32, 38], lean=7), K(0.76, "lin", b=F(N(B(26, 6), (284, 532), 20), (78, 472), 20), pel=[31, 37], lean=7), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("dust", 0.28, "foe", (0, -110), size=70), *thud(0.577, 260, 9, 10), blood(0.577, -120, 220, (0.3, -1)), blood(0.60, -110, 180, (1, -0.2)), blood(0.66, -100, 120, (0.6, 0.2)), cue("drip", 0.62, "saw", TEETH, till=0.90, every=0.03, n=1, size=160, wet="blood")], impact=0.572, fx="melee", big=True, edge={"bone": "saw"}, back=(0.0, 0.54, "n"))
    return s.d


def arc_smith():
    """The hammer has the storm in it and he has the hammer. Rules: he lets it fill before he strikes, arm straight up, and looks away from it; each blow is one blow. Fault to expect: a smith at a fair."""
    s = Foe("arc_smith", dyn={"rod": {"g": 0.2, "max": 8.0}, "apron": {"g": 0.2, "max": 7.0}})
    N = lambda p, at, way: s.to(p, "n", at, "hammer", way)
    F = lambda p, at: s.to(p, "f", at)
    REST = dict(HUM("hammer"), mask=0); HEAD = (240, 30)
    fill = lambda a, b: cue("arc", a, "hammer", (210, 60), till=b, every=0.04, to=[250, 10], to_on="hammer", **{"for": 0.09})
    s.move("Charged Strike", "charged", 1.9, [K(0.16, "io", b=F(N(B(-4, 8), (206, 64), -104), (60, 210)), pel=[-4, -4]), K(0.40, "lin", b=F(N(B(-6, 12), (206, 54), -98), (60, 214)), pel=[-6, -8]), K(0.47, "io", b=F(N(B(-12, 8), (236, 92), -140), (66, 210)), pel=[-12, -2], lean=-3), K(0.54, "in", b=F(N(B(17, -4), (78, 216), -4), (130, 320)), pel=[20, 16], lean=6), K(0.58, "out", b=F(N(B(22, 2), (78, 270), 30), (136, 330)), pel=[22, 24], lean=7), K(0.74, "lin", b=F(N(B(20, 4), (82, 272), 30), (136, 330)), pel=[21, 22], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [fill(0.14, 0.52), cue("light", 0.18, "hammer", HEAD, size=420, e="lightning", hard=1.6, **{"for": 0.8}), cue("light", 0.542, "foe", (0, -120), size=900, e="lightning", hard=3.0, **{"for": 0.25}), cue("sparks", 0.542, "foe", (0, -130), n=26, hard=1.3), *thud(0.542, 200, 6, 8), cue("arc", 0.545, "foe", (-20, -150), till=0.62, every=0.03, to=[30, -20], to_on="foe"), blood(0.542, -130, 90, (0.5, -0.8))], impact=0.537, fx="crush", big=True, edge={"bone": "hammer"}, back=(0.0, 0.50, "n"))
    # he touches it to you and does not take it away
    s.move("Arc Weld", "weld", 1.9, [K(0.16, "io", b=F(N(B(4, 14), (232, 108), -76), (80, 290)), pel=[2, 6]), K(0.32, "io", b=F(N(B(14, 16), (62, 262), -8), (84, 336)), pel=[16, 12], lean=5)] + [K(round(0.38 + 0.035 * i, 3), "lin", b=F(N(B(15, (22 if i % 2 else 18)), ((58 if i % 2 else 62), (272 if i % 2 else 266)), -8), (82, 338)), pel=[17, 13], lean=5) for i in range(10)] + [K(0.78, "snap", b=F(N(B(0, -6), (216, 116), -74), (76, 262)), pel=[4, 2], lean=0), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.36, "foe", (-14, -130), till=0.72, every=0.03, n=7, way=[-0.6, -0.7], hard=0.9), cue("light", 0.36, "foe", (-14, -130), till=0.72, every=0.05, size=560, e="lightning", hard=2.2, **{"for": 0.1}), cue("flame", 0.50, "foe", (-10, -110), till=0.74, every=0.06, size=70), cue("smoke", 0.46, "foe", (-10, -150), till=0.72, every=0.08, size=70), fill(0.16, 0.36)], impact=0.36, fx="pierce", edge={"bone": "none"}, strike={"bone": "hammer", "at": [240, 30]}, covers=True)
    s.move("Hammer", "hammer_", 1.4, [K(0.18, "io", b=F(N(B(6, 6), (190, 110), -110), (80, 230)), pel=[0, 8]), K(0.34, "io", b=F(N(B(-13, 4), (262, 150), -176), (50, 200)), pel=[-14, 8], lean=-4), K(0.42, "lin", b=F(N(B(-14, 4), (264, 154), 180), (50, 200)), pel=[-15, 8], lean=-4), K(0.50, "in", b=F(N(B(13, -4), (54, 266), -6), (130, 300)), pel=[18, 12], lean=6), K(0.55, "out", b=F(N(B(17, -6), (58, 306), 14), (134, 306)), pel=[20, 10], lean=6), K(0.70, "lin", b=F(N(B(15, -6), (62, 306), 14), (134, 306)), pel=[18, 10], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.502, 190, 5, 7), cue("sparks", 0.502, "foe", (0, -140), n=10), blood(0.502, -140, 130, (0.9, -0.5))], impact=0.498, fx="crush", edge={"bone": "hammer"}, back=(0.0, 0.46, "n"))
    return s.d


def nail_wife():
    """They hurt her when she bends the arm, so she does not bend it. Rules: the hammer hand is quick and good, the other is a board with nails in it, swung from the shoulder; she is brisk. Fault to expect: two arms alike."""
    s = Foe("nail_wife", dyn={"apron": {"g": 0.2, "max": 7.0}, "skirt": {"g": 0.2, "max": 6.0}})
    F = lambda p, at, way: s.to(p, "f", at, "hammer", way)
    REST = HUM("hammer"); ARM = (250, 300)
    SW = lambda t, h, u, f=0, **k: dict(B(t, h), upperarm_n=u, forearm_n=f, hand_n=0, **k)
    nails = lambda t, n=6, way=(0, 1), h=0.5: cue("shards", t, "forearm_n", ARM, n=n, col="8d8a88", hard=h, way=way, big=4.0)
    s.move("Bristling Arm", "arm_", 1.6, [K(0.18, "io", b=dict(F(SW(6, 6, 14), (110, 230), -70)), pel=[2, 10]), K(0.34, "io", b=dict(F(SW(-14, 4, 44, 6), (80, 230), -50)), pel=[-14, 8], lean=-4), K(0.42, "lin", b=dict(F(SW(-15, 4, 46, 6), (80, 230), -50)), pel=[-15, 8], lean=-4), K(0.50, "in", b=dict(F(SW(14, -4, -76, -10), (150, 260), -80)), pel=[9, 7], lean=3), K(0.55, "out", b=dict(F(SW(19, -2, -98, -14), (152, 264), -80)), pel=[10, 8], lean=3), K(0.72, "lin", b=dict(F(SW(17, 0, -94, -12), (152, 264), -80)), pel=[10, 8], lean=3), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [nails(0.36), blood(0.502, -130, 100, (0.9, -0.2)), blood(0.51, -110, 100, (0.9, 0.1)), blood(0.52, -90, 90, (0.8, 0.3)), cue("sparks", 0.502, "foe", (0, -110), n=8), nails(0.51, 6, (1, -0.3), 0.8), cue("shake", 0.502, size=5)], impact=0.497, fx="melee", big=True, strike={"bone": "forearm_n", "at": [250, 330]}, edge={"bone": "none"})
    s.move("Nails Break Off", "nails", 1.7, [K(0.18, "io", b=dict(F(SW(-4, 8, 10), (120, 250), -90)), pel=[-4, 6]), K(0.30, "snap", b=dict(F(SW(10, 10, -40), (150, 250), -20)), pel=[6, 10], lean=2), K(0.40, "io", b=dict(F(SW(-10, 4, 30), (90, 220), -60)), pel=[-10, 6], lean=-3), K(0.48, "snap", b=dict(F(SW(14, -8, -84, -8), (150, 250), -70)), pel=[16, 8], lean=5), K(0.70, "lin", b=dict(F(SW(13, -8, -80, -8), (150, 250), -70)), pel=[15, 8], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("sparks", 0.305, "forearm_n", ARM, n=10), nails(0.31, 8, (0.3, -1), 0.7), send("hurl", "forearm_n", (250, 320), 0.14, col="a09c98", n=12, high=24.0, big=0.8), blood(0.575, -140, 60, (0.8, -0.3)), blood(0.585, -100, 60, (0.8, 0)), blood(0.595, -60, 60, (0.8, 0.2)), cue("drip", 0.60, "foe", (0, -90), till=0.82, every=0.04, n=1, size=50, wet="blood")], impact=0.57, fx="pierce", stand=True, edge={"bone": "none"})
    TAP = [k for t in (0.34, 0.46, 0.58) for k in (K(t - 0.05, "io", b=dict(F(SW(8, 12, -66, -34), (110, 190), -90))), K(t, "snap", b=dict(F(SW(11, 15, -64, -34), (108, 246), 80))))]
    s.move("Hammer a Nail", "tap", 2.0, [K(0.18, "io", b=dict(F(SW(8, 12, -66, -34), (110, 190), -90)), pel=[0, 8])] + TAP + [K(0.70, "snap", b=dict(F(SW(-5, -10, -20, -6), (90, 200), -70)), pel=[0, 0]), K(0.82, "lin", b=dict(F(SW(-5, -10, -20, -6), (90, 200), -70)), pel=[0, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for t in (0.34, 0.46, 0.58) for q in (cue("sparks", t, "forearm_n", (226, 300), n=8, hard=0.8), cue("shake", t, size=2), cue("spurt", t, "forearm_n", (226, 300), size=34, way=[-0.3, -1]))], impact=0.35, fx="ward")
    for c in s.d.values():      # her boots end where the skirt hides them
        if isinstance(c, dict) and "keys" in c: c["short"] = 0.5
    return s.d


def automaton_tender():
    """She talks to them as one does to cows. Rules: the key goes in, half a turn at a time with the whole wrist; the can is tipped as if it cost money; she wipes her hands. Fault to expect: a fighter with a mace."""
    s = Foe("automaton_tender", dyn={"can": "plumb", "keys": {"g": 0.4, "max": 12.0}, "skirt": {"g": 0.2, "max": 5.0}, "apron": {"g": 0.2, "max": 6.0}})
    N = lambda p, at, way: s.to(p, "n", at, "key", way)
    F = lambda p, at, turn=0: s.to(p, "f", at, turn=turn)
    REST = HUM("key"); WARD, SPOUT = (290, 105), (40, 350)
    HEAD, LONG = (-82, 262), 172.7      # where the head sits, and how far the fist is from it: the fist goes round that spot on an arc, in small steps, so that the head stands still between the keys too
    def at_lever(t, way, e="lin"):
        px, py = 9 - way * 0.25, 7 - way * 0.3
        a = math.radians(way + 3.5); return K(round(t, 4), e, b=N(B(10 - way * 0.35, 10), (HEAD[0] + LONG * math.cos(a) + px, HEAD[1] - LONG * math.sin(a) - py), way), pel=[px, py])
    def stroke(t0, t1, w0, w1, heavy): return [at_lever(t0 + (t1 - t0) * q, w0 + (w1 - w0) * (q ** 1.7 if heavy else q * q * (3 - 2 * q))) for q in (0.25, 0.5, 0.75, 1.0)]
    PULL = [k for t in (0.24, 0.40, 0.56) for k in [at_lever(t, 13)] + stroke(t, t + 0.055, 13, -13, True) + [at_lever(t + 0.105, -13)] + (stroke(t + 0.105, t + 0.16, -13, 13, False)[:-1] if t < 0.5 else [])]
    s.move("Wind the Machine", "wind", 2.5, [at_lever(0.19, 13, "io")] + PULL + [K(0.76, "io", b=N(B(4, 4), (112, 262), -40), pel=[6, 8]), K(0.85, "io", b=N(B(-3, -8), (146, 246), -112), pel=[0, 2]), K(0.97, "io", b=REST, pel=[0, 0])],
        [q for t in (0.30, 0.42, 0.54, 0.66) for q in (cue("sparks", t, "key", WARD, n=4, hard=0.5), cue("shake", t, size=1.5))] + [cue("light", 0.66, "key", WARD, size=320, e="lightning", hard=1.6, **{"for": 0.4})], impact=0.54, fx="buff")
    s.move("Wind It Back Up", "wind_up", 2.4, [K(0.16, "io", b=N(B(14, 16), (100, 300), 40), pel=[10, 20], lean=3)] + [k for i, t in enumerate((0.28, 0.38, 0.48, 0.58)) for k in (K(t, "snap", b=N(B(18, 20), (98, 296), 26), pel=[10, 26], lean=4), K(t + 0.045, "io", b=N(B(15, 16), (98, 300), 54), pel=[10, 23], lean=3))] + [K(0.70, "snap", b=N(B(-8, -12), (130, 220), -96), pel=[-8, -4], lean=-2), K(0.84, "lin", b=N(B(-7, -12), (130, 222), -96), pel=[-8, -4], lean=-2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for t in (0.28, 0.38, 0.48, 0.58) for q in (cue("sparks", t, "floor", (110, -60), n=6), cue("shake", t, size=2))] + [cue("steam", 0.64, "floor", (120, -20), till=0.78, every=0.03, size=150, way=[0, -1], go=90), cue("stamp", 0.66, "floor", (120, 0), size=190, n=6), cue("light", 0.66, "floor", (120, -80), size=520, e="lightning", hard=2.0, **{"for": 0.4})], impact=0.66, fx="buff")
    s.move("Oil the Joints", "oil", 2.0, [K(0.20, "io", b=F(B(4, 10), (78, 292), 6), pel=[4, 4]), K(0.34, "io", b=dict(F(B(19, 12), (36, 298), 6), can=0), pel=[12, 12], lean=3), K(0.40, "lin", b=dict(F(B(19, 13), (36, 298), 6), can=0), pel=[12, 12], lean=3), K(0.50, "io", b=dict(F(B(20, 14), (34, 292), 8), can=32), pel=[13, 12], lean=3), K(0.68, "lin", b=dict(F(B(20, 15), (34, 293), 8), can=34), pel=[13, 12], lean=3), K(0.75, "io", b=dict(F(B(17, 8), (42, 300), 6), can=0), pel=[10, 10], lean=2), K(0.80, "snap", b=F(B(0, -8), (84, 296)), pel=[0, 2], lean=0), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("drip", 0.36, "can", SPOUT, till=0.72, every=0.04, n=1, size=16, wet="honey"), cue("light", 0.40, "can", SPOUT, size=240, e="fire", hard=1.0, **{"for": 0.6})], impact=0.50, fx="heal")
    s.move("Crank Key", "crank", 1.5, [K(0.14, "io", b=N(B(4, 6), (150, 238), -118), pel=[0, 8]), K(0.27, "io", b=N(B(-11, 4), (176, 232), -146), pel=[-12, 6], lean=-3), K(0.34, "lin", b=N(B(-12, 4), (180, 230), -150), pel=[-13, 6], lean=-3), K(0.44, "in", b=N(B(4, -2), (140, 214), -84), pel=[6, 8], lean=2), K(0.50, "lin", b=N(B(14, -6), (94, 210), -10), pel=[18, 12], lean=6), K(0.56, "snap", b=N(B(16, 4), (96, 226), 24), pel=[19, 14], lean=6), K(0.62, "io", b=N(B(14, 4), (96, 224), -6), pel=[18, 13], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.502, 180, 5, 5), blood(0.502, -120, 90, (0.9, -0.4)), cue("sparks", 0.56, "foe", (0, -110), n=8), blood(0.56, -110, 80, (0.3, 0.8)), cue("shake", 0.56, size=4)], impact=0.498, fx="crush", edge={"bone": "key"})
    return s.d


def wire_drawer():
    """Wire is drawn by a man walking backward. Rules: one foot back, the whole weight, never a jerk; the length of it is the only thing that changes; hands over hands. Fault to expect: a lasso."""
    s = Foe("wire_drawer", floor_lift=False, dyn={"coil_n": {"g": 0.1, "max": 4.0}, "coil_f": {"g": 0.1, "max": 4.0}, "apron": {"g": 0.15, "max": 5.0}})
    F = lambda p, at, way=None: s.to(p, "f", at, "tongs", way) if way is not None else s.to(p, "f", at)
    N = lambda p, at: s.to(p, "n", at)
    REST = HUM("tongs", "wire"); JAW = (254, 529)
    live = lambda t: [cue("sparks", t, "foe", (0, -100), n=12), cue("light", t, "foe", (0, -100), size=420, e="lightning", hard=2.0, **{"for": 0.15}), cue("arc", t, "foe", (-30, -140), till=t + 0.05, every=0.02, to=[30, -30], to_on="foe")]
    def haul(name, clip_name, dur, high, secs, pulls, last, back, out, lean_):      # back: where the hand winds up; out: where it lets go (low along the floor, flat, over the shoulder)
        t0 = 0.30; w = (0.94 - 0.50) / pulls
        s.move(name, clip_name, dur, [K(0.14, "io", b=N(F(B(-lean_, 4), back), (400, 440)), pel=[-10, 6], lean=-2), K(0.24, "lin", b=N(F(B(-lean_ - 1, 4), (back[0] + 4, back[1] - 4)), (404, 440)), pel=[-12, 6], lean=-2), K(t0, "snap", b=N(F(B(lean_ + 6, -8), out), (360, 470)), pel=[22, 10], lean=5), K(0.44, "lin", b=N(F(B(lean_ + 6, -6), (out[0] + 2, out[1] + 4)), (360, 470)), pel=[22, 10], lean=5)] + [k for i in range(pulls) for k in (K(round(0.44 + w * (i + 0.55), 3), "heave", b=N(F(B(-13 - 2 * i, 8), (340, 470)), (300, 430)), pel=[-24 - 5 * i, 20], lean=-6), K(round(0.44 + w * (i + 0.95), 3), "io", b=N(F(B(0, 2), (250, 440)), (360, 440)), pel=[-6 - 4 * i, 12], lean=-1))] + [K(0.97, "io", b=REST, pel=[0, 0], lean=0)],
            [cue("send", t0 - 0.015, "hand_f", (290, 480), what="tether", of="cable", high=high, hold=round(0.52 * dur, 2), home=0.25, hard=0.9, **dict({"for": secs}, **({"last": True} if last else {}))), *live(t0 + secs / dur)] + [q for i in range(pulls) for q in (*live(round(0.44 + w * (i + 0.55), 3)), cue("dust", round(0.44 + w * (i + 0.5), 3), "foe", size=120), cue("shake", round(0.44 + w * (i + 0.5), 3), size=3))], impact=round(t0 + secs / dur, 3), fx="pierce", stand=True, edge={"bone": "none"}, hide=[[t0, 0.93, ["@wire"]]])
    haul("Live Wire", "live", 1.9, 40.0, 0.16, 1, False, (380, 520), (140, 500), 12)
    haul("Longer Wire", "longer", 2.1, 110.0, 0.22, 2, False, (360, 430), (150, 380), 8)
    haul("Wire to the Back", "longest", 2.5, 190.0, 0.30, 3, True, (330, 540), (176, 290), 9)
    # he does not let out any. He walks up with it between his fists, and then he walks back
    s.move("Haul Tight", "tight", 1.9, [K(0.16, "io", b=N(F(B(4, 6), (270, 440)), (410, 430)), pel=[2, 10]), K(0.32, "io", b=N(F(B(-8, 4), (290, 400)), (420, 400)), pel=[-14, 8], lean=-3), K(0.44, "in", b=N(F(B(16, -6), (190, 380)), (290, 400)), pel=[28, 14], lean=6), K(0.50, "snap", b=N(F(B(8, 6), (160, 420)), (400, 380)), pel=[24, 18], lean=3), K(0.66, "lin", b=N(F(B(6, 10), (154, 424)), (410, 376)), pel=[22, 20], lean=2), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.43, "hand_n", (330, 400), what="tether", of="cable", high=4.0, hold=0.45, home=0.1, **{"for": 0.04}), *live(0.50), *live(0.58), blood(0.505, -130, 130, (0.7, -0.6)), blood(0.58, -120, 90, (-0.7, -0.4)), cue("shake", 0.50, size=7)], impact=0.497, fx="crush", big=True, strike={"bone": "hand_f", "at": [270, 480]}, edge={"bone": "none"}, hide=[[0.36, 0.90, ["@wire"]]])
    s.move("Coil the Wire", "coil_", 2.2, [K(0.14, "io", b=N(F(B(2, 6), (250, 440)), (360, 440)), pel=[0, 6])] + [K(round(0.22 + 0.06 * i, 3), "io", b=N(F(B((3 if i % 2 else -3), 6), ((300, 520) if i % 2 else (250, 380))), ((430, 360) if i % 2 else (350, 450))), pel=[(3 if i % 2 else -3), 7]) for i in range(9)] + [K(0.80, "snap", b=N(F(B(-6, -8), (290, 440)), (420, 380)), pel=[-4, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("arc", 0.24, "coil_n", (480, 330), till=0.74, every=0.06, to=[560, 540], to_on="coil_n", **{"for": 0.12}), cue("light", 0.40, "torso", (420, 420), size=620, e="lightning", hard=1.6, **{"for": 0.8})], impact=0.42, fx="ward")
    return s.d


def the_gardener():
    """He loves it all so much. Rules: shears are opened slowly and shut at once; he leans his head to look at what he has done; nothing in a hurry, nothing missed. Fault to expect: a murderer."""
    s = Foe("the_gardener", grips=[{"prop": "shear_b", "side": "f"}], dyn={"hat": {"g": 0.1, "max": 4.0}, "apron": {"g": 0.15, "max": 5.0}, "cloak": {"g": 0.05, "max": 3.0}})
    def N(p, at, way, gape=0):
        q = s.to(p, "n", at, "shear_a", way); q["shear_b"] = gape
        return q
    REST = dict(HUM("shear_a"), shear_b=0, hat=0); STEEL = (20, 380)
    SHUT = 48
    snip = lambda t: [cue("sparks", t, "shear_a", STEEL, n=4, hard=0.4), cue("breath", t, "shear_a", STEEL, size=10)]
    spore = lambda t, on="cloak", at=(480, 420), z=130, way=(-0.4, -0.7): cue("breath", t, on, at, size=z, way=way, go=60, col="b7a98a")
    s.move("Pruning Shears", "prune", 1.8, [K(0.18, "io", b=N(B(-3, 8), (310, 430), 10, -8), pel=[-6, 4]), K(0.34, "io", b=N(B(-9, 6), (344, 430), 6, -16), pel=[-14, 6], lean=-3), K(0.42, "lin", b=N(B(-9, 8), (346, 430), 6, -16), pel=[-15, 6], lean=-3), K(0.49, "in", b=N(B(12, -4), (236, 410), 0, -12), pel=[24, 10], lean=6), K(0.525, "snap", b=N(B(14, 2), (232, 410), 20, SHUT), pel=[26, 12], lean=6), K(0.70, "lin", b=N(B(12, 10), (236, 412), 20, SHUT), pel=[24, 11], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.527, -130, 170, (0.3, -1)), *snip(0.527), bits(0.53, "foe", (0, -120), "6d5a42", 7, 0.8), cue("shake", 0.527, size=6)], impact=0.522, fx="melee", big=True, edge={"bone": "none"}, strike={"bone": "shear_a", "at": [30, 400]})
    s.move("Tend the Garden", "tend", 2.3, [K(0.18, "io", b=N(B(6, 14), (270, 460), 24, 20), pel=[2, 10])] + [k for i in range(4) for k in (K(round(0.28 + 0.12 * i, 3), "io", b=N(B(7, (10 if i % 2 else 18)), (262 + 10 * (i % 2), 456), (30 if i % 2 else 6), -4), pel=[2, 11]), K(round(0.315 + 0.12 * i, 3), "snap", b=N(B(7, (11 if i % 2 else 19)), (262 + 10 * (i % 2), 456), (44 if i % 2 else 20), 34), pel=[2, 11]))] + [K(0.82, "io", b=N(B(-4, -6), (290, 440), 12, 0), pel=[0, 0]), K(0.96, "io", b=REST, pel=[0, 0])],
        [q for i in range(4) for q in (*snip(0.32 + 0.12 * i), bits(0.32 + 0.12 * i, "shear_a", STEEL, "5f7040", 4, 0.4, (0, 1)))] + [spore(0.30 + 0.08 * i, at=(470 + 20 * (i % 3), 330 + 90 * (i % 4))) for i in range(6)], impact=0.44, fx="heal")
    s.move("Sow Blight", "sow", 2.2, [K(0.18, "io", b=dict(N(B(8, 16), (290, 470), 16, 10), hat=4), pel=[0, 10]), K(0.34, "io", b=dict(N(B(-6, -8), (290, 440), 10, 6), hat=-6), pel=[-4, 0], lean=-1)] + [K(round(0.42 + 0.05 * i, 3), "snap", b=dict(N(B((6 if i % 2 else 2), (14 if i % 2 else 6)), (288, 452), 12, 8), hat=(9 if i % 2 else -7)), pel=[(3 if i % 2 else -3), 6]) for i in range(6)] + [K(0.78, "lin", b=dict(N(B(2, -4), (286, 446), 10, 4), hat=0), pel=[0, 2], lean=0), K(0.96, "io", b=REST, pel=[0, 0])],
        [spore(0.42 + 0.03 * i, "hat", (280 + 24 * (i % 4), 110 + 16 * (i % 3)), 170, ((-1) ** i * 0.8, -0.2)) for i in range(10)] + [send("gust", "hat", (310, 130), 0.34, of="spores", hard=1.6), bits(0.44, "hat", (310, 120), "c9b98a", 10, 0.7, (0.6, -0.5)), cue("fume", 0.64, "foe", (0, -40), till=0.76, every=0.05, size=120, way=[0, -1], go=30, col="7c8a3c")], impact=0.63, fx="hex_all", stand=True, top=0.28)
    # a dead one spoils the bed. He reaches over all the others for it
    s.move("Deadhead", "deadhead", 2.0, [K(0.20, "io", b=N(B(4, -8), (280, 430), -10, -6), pel=[2, 4]), K(0.36, "io", b=N(B(-8, -4), (320, 380), -24, -14), pel=[-10, -2], lean=-2), K(0.44, "lin", b=N(B(-8, -2), (322, 378), -24, -14), pel=[-11, -2], lean=-2), K(0.52, "in", b=N(B(14, -12), (226, 350), -26, -12), pel=[30, 0], lean=6), K(0.56, "snap", b=N(B(15, -6), (224, 350), -6, SHUT), pel=[31, 0], lean=6), K(0.70, "lin", b=N(B(12, 6), (230, 360), -4, SHUT), pel=[27, 2], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*snip(0.562), blood(0.562, -170, 170, (0.1, -1)), bits(0.565, "foe", (0, -170), "8a3a34", 8, 0.8, (0.2, -1)), cue("shake", 0.562, size=5)], impact=0.557, fx="pierce", edge={"bone": "none"}, strike={"bone": "shear_a", "at": [30, 400]})
    return s.d


def orchard_picker():
    """It is the last basket of the day and has been for years. Rules: under a ladder a man turns with his whole body; the fruit is soft and he is careful of it until he throws it. Fault to expect: a lancer."""
    s = Foe("orchard_picker", dyn={"fruit": {"g": 0.3, "max": 10.0}, "basket": {"g": 0.15, "max": 6.0}, "skirt": {"g": 0.2, "max": 6.0}})
    F = lambda p, at, way: s.to(p, "f", at, "ladder", way)
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    REST = HUM("ladder"); BAG, TOP = (240, 380), (5, 95)
    rot = lambda t, y=-100: [cue("splash", t, "foe", (0, y), size=140, way=[0.5, -0.5], wet="venom"), bits(t, "foe", (0, y), "8a4a2a", 6, 0.7), cue("fume", t, "foe", (0, y), size=110, way=[0, -0.6], go=30, col="7c6a3c")]
    s.move("Rotten Fruit", "fruit_", 1.8, [K(0.18, "io", b=N(B(8, 14), (250, 372), 20), pel=[0, 12]), K(0.28, "io", b=N(B(7, 12), (252, 376), 20), pel=[0, 11]), K(0.40, "io", b=N(B(-12, 2), (350, 250)), pel=[-12, 6], lean=-3), K(0.46, "lin", b=N(B(-13, 2), (352, 246)), pel=[-13, 6], lean=-3), K(0.53, "snap", b=N(B(15, -8), (170, 260), -20), pel=[16, 10], lean=5), K(0.72, "lin", b=N(B(14, -6), (180, 280), -10), pel=[15, 10], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("drip", 0.28, "hand_n", till=0.46, every=0.04, n=1, size=20, wet="venom"), send("hurl", "hand_n", None, 0.24, col="8a4a2a", n=4, high=90.0, big=2.2), *rot(0.685), cue("shake", 0.685, size=3)], impact=0.68, fx="pierce", stand=True, edge={"bone": "none"})
    s.move("Picking Hook", "hook", 2.0, [K(0.18, "io", b=F(B(-6, 4), (210, 180), 140), pel=[-8, 4], lean=-2), K(0.28, "lin", b=F(B(-7, 4), (214, 178), 138), pel=[-9, 4], lean=-2), K(0.36, "in", b=F(B(12, -10), (120, 170), 160), pel=[20, 4], lean=5), K(0.46, "lin", b=F(B(12, -10), (122, 172), 160), pel=[20, 4], lean=5), K(0.58, "heave", b=F(B(-12, 6), (226, 210), 134), pel=[-18, 14], lean=-5), K(0.72, "lin", b=F(B(-12, 6), (228, 212), 134), pel=[-18, 14], lean=-5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [cue("send", 0.35, "ladder", TOP, what="tether", of="cane", last=True, high=30.0, hold=0.55, home=0.25, **{"for": 0.14}), blood(0.425, -140, 80, (-0.8, -0.3)), cue("dust", 0.56, "foe", size=130), cue("shake", 0.56, size=3)], impact=0.42, fx="pierce", stand=True, edge={"bone": "none"})
    s.move("Ladder Swing", "ladder_", 1.8, [K(0.16, "io", b=F(N(B(6, 6), (236, 330)), (190, 210), 150), pel=[0, 10]), K(0.34, "io", b=F(N(B(-14, 4), (250, 320)), (214, 190), 128), pel=[-14, 8], lean=-4), K(0.43, "lin", b=F(N(B(-15, 4), (250, 318)), (216, 188), 124), pel=[-15, 8], lean=-4), K(0.53, "in", b=F(N(B(18, -2), (230, 350)), (150, 240), 178), pel=[20, 22], lean=6), K(0.58, "out", b=F(N(B(22, 2), (226, 356)), (146, 262), 184), pel=[22, 28], lean=7), K(0.74, "lin", b=F(N(B(20, 2), (228, 354)), (148, 260), 183), pel=[21, 26], lean=6), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.532, 260, 9, 9), bits(0.532, "foe", (0, -120), "7a5a3a", 9, 1.0), blood(0.532, -120, 100, (0.5, -0.8)), cue("dust", 0.54, "foe", size=150)], impact=0.527, fx="crush", big=True, edge={"bone": "none"}, strike={"bone": "ladder", "at": [30, 110]})
    return s.d


def beekeeper():
    """Slow, as one must be. There is nothing in there to be slow for. Rules: no quick movement but the knife; the skep is held like a child; the smoke goes before him. Fault to expect: a torch-bearer."""
    s = Foe("beekeeper", dyn={"smoke": "upright", "skirt": {"g": 0.15, "max": 5.0}})
    N = lambda p, at, turn=0: s.to(p, "n", at, turn=turn)
    F = lambda p, at, way: s.to(p, "f", at, "torch", way)
    REST = HUM("torch"); SKEP, EMBER = (150, 320), (119, 100)
    bees = lambda t, on="skep", at=SKEP, n=7, way=(1, -0.2): cue("shards", t, on, at, n=n, col="2c241a", hard=1.0, way=way, big=3.0)
    THUMP = [k for i, t in enumerate((0.26, 0.37, 0.48)) for k in (K(t - 0.05, "io", b=F(N(B(-2, 6), (160, 320)), (110, 230), -80), pel=[0, 4]), K(t, "snap", b=F(N(B(7, 14), (160, 336)), (130, 276), -60), pel=[0, 9]))]
    s.move("Thump the Skep", "thump", 2.1, [K(0.16, "io", b=F(N(B(2, 10), (160, 326)), (110, 230), -80), pel=[0, 5])] + THUMP + [K(0.58, "io", b=F(N(B(10, -6), (110, 300), -14), (110, 210), -90), pel=[10, 6], lean=2), K(0.76, "lin", b=F(N(B(10, -6), (108, 300), -14), (110, 210), -90), pel=[10, 6], lean=2), K(0.96, "io", b=REST, pel=[0, 0], lean=0)],
        [q for t in (0.26, 0.37, 0.48) for q in (cue("dust", t, "skep", SKEP, size=70), cue("shake", t, size=1.5))] + [bees(0.40), bees(0.50, n=12), cue("drip", 0.50, "skep", SKEP, till=0.74, every=0.05, n=1, size=60, wet="honey"), send("hurl", "skep", SKEP, 0.28, col="2c241a", n=14, high=70.0, big=0.6), cue("fume", 0.69, "foe", (0, -110), till=0.80, every=0.04, size=130, way=[0, -0.4], go=30, col="6a5a2c")], impact=0.68, fx="hex", stand=True, top=0.14)
    s.move("Smoking Torch", "smoke_", 2.0, [K(0.20, "io", b=F(B(-3, -4), (130, 170), -110), pel=[-4, 0]), K(0.36, "io", b=F(B(4, 4), (80, 190), -74), pel=[6, 4], lean=1), K(0.50, "io", b=F(B(-3, -2), (140, 176), -112), pel=[-4, 0], lean=0), K(0.64, "io", b=F(B(4, 4), (80, 190), -74), pel=[6, 4], lean=1), K(0.78, "io", b=F(B(0, 0), (110, 190), -92), pel=[0, 2], lean=0), K(0.96, "io", b=REST, pel=[0, 0])],
        [cue("smoke", 0.18, "torch", EMBER, till=0.78, every=0.022, size=130, way=[-0.5, -0.5], go=130, col="8a8680", thick=0.6, **{"for": 1.9}), cue("embers", 0.22, "torch", EMBER, till=0.74, every=0.08, n=3, hard=0.4)], impact=0.46, fx="buff")
    s.move("Honey Knife", "knife", 1.5, [K(0.20, "io", b=N(B(2, 8), (180, 330)), pel=[-4, 6]), K(0.36, "io", b=N(B(-10, 4), (230, 330), 10), pel=[-12, 8], lean=-3), K(0.43, "lin", b=N(B(-11, 4), (232, 332), 10), pel=[-13, 8], lean=-3), K(0.50, "snap", b=N(B(12, 3), (100, 280), -20), pel=[20, 12], lean=6), K(0.56, "io", b=N(B(14, 4), (130, 340), 10), pel=[21, 16], lean=6), K(0.72, "lin", b=N(B(13, 4), (134, 342), 10), pel=[20, 15], lean=5), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [blood(0.502, -120, 130, (1, -0.2)), cue("drip", 0.51, "hand_n", (120, 340), till=0.70, every=0.04, n=1, size=40, wet="honey"), cue("shake", 0.502, size=4)], impact=0.497, fx="melee", edge={"bone": "hand_n"}, strike={"bone": "hand_n", "at": [120, 340]})
    return s.d


def tinker():
    """The pots go where they like and he goes under them. Rules: the load starts late and finishes late and rings; his own hands are small and clever; he is used to being laughed at. Fault to expect: a strong man."""
    s = Foe("tinker", grips=[], dyn={"lantern": "hang", "apron": {"g": 0.2, "max": 6.0}})
    N = lambda p, at, way: s.to(p, "n", at, "hammer", way)
    REST = dict(HUM("hammer"), load=0); POTS, TOPPOT = (280, 260), (260, 70)
    ring = lambda t, n=8, k=2.5: [cue("sparks", t, "load", POTS, n=n, hard=0.7), cue("shake", t, size=k)]
    arc = lambda a, b: cue("arc", a, "load", (240, 90), till=b, every=0.06, to=[300, 340], to_on="load", **{"for": 0.10})
    s.move("Swing the Load", "load_", 1.9, [K(0.16, "io", b=dict(B(6, 6), load=-3), pel=[2, 12]), K(0.34, "io", b=dict(B(-12, 4), load=7), pel=[-14, 8], lean=-3), K(0.42, "lin", b=dict(B(-13, 4), load=9), pel=[-15, 8], lean=-3), K(0.50, "in", b=dict(B(22, 6), load=-4), pel=[14, 20], lean=6), K(0.555, "in", b=dict(B(34, 14), load=-34), pel=[20, 32], lean=9), K(0.60, "snap", b=dict(B(31, 10), load=-26), pel=[19, 28], lean=8), K(0.66, "snap", b=dict(B(33, 12), load=-32), pel=[20, 31], lean=8), K(0.80, "io", b=dict(B(8, 4), load=8), pel=[6, 12], lean=2), K(0.88, "io", b=dict(B(0, 0), load=-4), pel=[0, 4], lean=0), K(0.96, "io", b=REST, pel=[0, 0])],
        [*ring(0.18, 5), *ring(0.36), arc(0.30, 0.56), *thud(0.557, 270, 9, 11), cue("sparks", 0.557, "foe", (0, -140), n=24, hard=1.3), bits(0.557, "foe", (0, -140), "8a6a4a", 8, 1.0), *ring(0.60, 6), *ring(0.66, 6), *ring(0.82, 6), *ring(0.89, 4, 1.5)], impact=0.552, fx="crush", big=True, strike={"bone": "load", "at": [230, 110]}, edge={"bone": "none"})
    s.move("Under the Pots", "under", 2.0, [K(0.18, "io", b=dict(B(-6, -6), load=4), pel=[-2, -2]), K(0.32, "in", b=dict(B(30, 18), load=-10), pel=[0, 74]), K(0.36, "snap", b=dict(B(27, 16), load=-4), pel=[0, 68]), K(0.41, "snap", b=dict(B(29, 18), load=-9), pel=[0, 72]), K(0.46, "io", b=dict(B(28, 18), load=-7), pel=[0, 71]), K(0.76, "lin", b=dict(B(28, 12), load=-7), pel=[0, 71]), K(0.96, "io", b=REST, pel=[0, 0])],
        [*ring(0.325, 14, 5), cue("dust", 0.325, "floor", size=190), *ring(0.37, 7), *ring(0.415, 7), arc(0.34, 0.70)], impact=0.34, fx="ward")
    s.move("Tinker's Hammer", "tap", 1.5, [K(0.18, "io", b=dict(N(B(4, 8), (140, 370), -30), load=-2), pel=[0, 8]), K(0.34, "io", b=dict(N(B(-10, 6), (200, 300), -110), load=5), pel=[-12, 6], lean=-3), K(0.40, "lin", b=dict(N(B(-10, 6), (202, 298), -112), load=5), pel=[-13, 6], lean=-3), K(0.47, "snap", b=dict(N(B(14, -4), (70, 372), 4), load=-6), pel=[18, 12], lean=5), K(0.52, "io", b=dict(N(B(8, -2), (96, 336), -40), load=2), pel=[14, 9], lean=3), K(0.58, "snap", b=dict(N(B(16, -2), (68, 378), 10), load=-6), pel=[19, 14], lean=5), K(0.72, "lin", b=dict(N(B(14, -2), (70, 376), 10), load=-2), pel=[18, 13], lean=4), K(0.95, "io", b=REST, pel=[0, 0], lean=0)],
        [*thud(0.472, 140, 4, 4), cue("sparks", 0.472, "foe", (0, -90), n=8), blood(0.582, -90, 100, (0.7, -0.6)), *thud(0.582, 150, 4, 5), *ring(0.60, 5)], impact=0.467, fx="crush", edge={"bone": "hammer"})
    return s.d


SETS = {f.__name__: f for f in (the_swollen, barrow_mason, pest_house_watchman, boiled_brute, cauldron_bearer, pump_mule, lantern_cow, warden, anchor_brute, white_bear, coke_heaver, cyclops_smith, dray_horse, truffle_boar, galvanic_beetle, crab, mire_toad, brimstone_toad, bog_troll, midden_sow, powder_ogre, shrine_bearer, pyre_knight, faggot_bearer, ore_hauler, jotun_thane, musk_ox, skywreck_knight, college_tortoise, speculum_bearer, gin_ox, lapdog, eelkin, powder_monkey, flower_strewer, ladys_fool, pond_swan, cinder_hound, magma_hound, lead_dog, berserker, glacier_wolverine, charred_destrier, snow_hare, rift_hound, storm_shade, patroness_monkey, gate_mastiff, barrow_draugr, mold_wight, rot_witch, scalded_attendant, drowned_bosun, bloated, deck_hand, slag_slave, fungal_husk, spore_deer, bog_body, sin_eater, ash_penitent, rime_thrall, hollow_wanderer, rat_catcher, hypocaust_stoker, wrecker, pearl_diver, frost_selkie, mole_catcher, highwayman, eel_catcher, frog_catcher, leech_barber, gas_burner, familiar, pale_hunter, gravedigger, lighthouse_keeper, hookline, frozen_whaler, sailmaker, fleet_marine, galley_cook, ships_surgeon, arc_smith, nail_wife, automaton_tender, wire_drawer, the_gardener, orchard_picker, beekeeper, tinker)}


def write(key):
    p = os.path.join(OUT, f"foe_{key}.json")
    j = json.load(open(p)) if os.path.exists(p) else {}
    base = FOES.get(key)
    if "base" not in j and base:
        j["base"] = base
    d = SETS[key]()
    B_ = json.load(open(os.path.join(OUT, "..", "rigs_li", key + ".json")))
    LOW = {"mole_catcher": 8, "boiled_brute": 14, "tinker": 14, "brimstone_toad": 8, "mire_toad": 10, "bog_body": 26, "slag_slave": 18, "barrow_draugr": 22}      # knees that are on the floor already, or nearly: how far down the body may go
    if key in LOW:
        for c in d.values():
            for q in c.get("keys", []) if isinstance(c, dict) else []:
                if "pel" in q: q["pel"] = [q["pel"][0], min(LOW[key], q["pel"][1])]
    if "pelvis" not in B_["bones"] and any(b.startswith("leg") for b in B_["bones"]):      # on four planted legs the body can only go so far before a paw is pulled through the floor
        m = B_["ground"] / 640.0
        for c in d.values():
            for q in c.get("keys", []) if isinstance(c, dict) else []:
                if "pel" in q: q["pel"] = [round(max(-30 * m, min(30 * m, q["pel"][0])), 1), round(max(-26 * m, min(10 * m, q["pel"][1])), 1)]
    import short_way; short_way.mend(d, B_["bones"], key)
    import soft; soft.mend(d, key)
    was = j.get("intents", {})
    for g in set(was.values()) - set(d["intents"].values()):      # the clip a move had before, if nothing else plays it
        if g not in ("strike", "heavy", "sweep", "hex", "guard", "protect", "rouse", "aid") and not any(g in v for v in j.get("slots", {}).values()):
            j.pop(g, None)
    j.update(d); j["intents"] = {**{a: b for a, b in was.items() if a not in d["intents"] and b in j}, **d["intents"]}
    json.dump(j, open(p, "w"), indent=1)
    have = {q["name"] for q in json.load(open(os.path.join(OUT, "..", "enemies.json")))[key]["intents"].values()}
    left = have - set(d["intents"]); odd = set(d["intents"]) - have
    print("wrote", key, len(d["intents"]), "moves", ("| none for: " + ", ".join(left)) if left else "", ("| no such move: " + ", ".join(odd)) if odd else "")


if __name__ == "__main__":
    for k in sys.argv[1:] or SETS: write(k)
