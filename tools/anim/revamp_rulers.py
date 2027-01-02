#!/usr/bin/env python3
"""The rulers' own blows (2026-12-31): every move a ruler names in data/enemies.json has a clip that no one else has, laid over the set it had (ruler_motions.py). How they wait is in foe_waits.py.
Most rulers sit, hang or grow where they are and the hero they strike stands across the room, so a blow of theirs has three parts, each of which must be seen: the body does the work, something
goes over to them ("cues", scripts/motion_cues.gd), and it arrives with the blow ("impact"). Run after ruler_motions.py; writes data/motions/foe_<key>.json.
Places are given in the picture as it is drawn (rig px, tools/anim/whole.py shows the grid); directions as in fk.foe_arm: 0 toward the heroes, 90 down, -90 up, 180 back.
  python3 tools/anim/revamp_rulers.py [key ...]"""
import json, math, os, sys
from fk import foe_arm, reach
from revamp import K, clip, M, short

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "motions")
CH = json.load(open(os.path.join(OUT, "character.json")))
MASS = json.load(open(os.path.join(OUT, "mass.json")))["rigs"]


def rate(key):
    """Clip seconds in a second for this ruler (MotionPlayer._weigh, 0.82 for a ruler)."""
    way = CH["tempers"][CH["rigs"][key]["temper"]]
    return 0.82 * min(1.16, max(0.80, MASS[key] ** -0.10 * way.get("pace", 1.0)))


def foe_elbow(key, side):
    """Which way its elbow is drawn bent, as fk.reach counts it."""
    B = json.load(open(os.path.join(OUT, "..", "rigs_li", key + ".json")))["bones"]
    a, b, c = (B[n + side]["pivot"] for n in ("upperarm_", "forearm_", "hand_"))
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])


class Ruler:
    def __init__(s, key, turned=(), **extra):
        s.key, s.d, s.r = key, dict(extra), rate(key)
        s.turned = turned      # what is held nearer its head than its butt: directions are its head's all the same
        s.d["intents"] = {}

    def way(s, prop, way): return (way + 180 + 180) % 360 - 180 if prop in s.turned and way is not None else way

    def arm(s, side, up, fore, prop=None, way=None): return foe_arm(s.key, side, up, fore, prop, s.way(prop, way))

    def z(s, bone): return max(l["z"] for l in json.load(open(os.path.join(OUT, "..", "rigs_li", s.key + ".json")))["layers"] if l["bone"] == bone)

    def to(s, pose, side, goal, prop=None, way=None, **kw):
        """`pose` with that hand at `goal`."""
        return M(pose, reach(s.key, pose, side, goal, prop, s.way(prop, way), **kw))

    def move(s, name, clip_name, dur, keys, cues=(), **kw):
        assert clip_name not in ("hand", "dyn", "grips", "mass", "edge", "life", "slots", "intents", "base", "idle", "tether", "habits", "death"), clip_name + ": the set uses that name for something else"
        back = kw.pop("back", None)      # (from, to, side): while it is raised, that arm and what it holds are behind its head, not before its face
        if back:
            L = json.load(open(os.path.join(OUT, "..", "rigs_li", s.key + ".json")))
            z0 = min(l["z"] for l in L["layers"] if l["bone"] in ("head", "neck"))
            own = [b for b in L["bones"] if b.endswith("_" + back[2]) and b.split("_")[0] in ("upperarm", "forearm", "hand")]
            own += [b for b, v in L["bones"].items() if v["parent"] in own and b not in own]
            order = sorted(own, key=lambda b: min([l["z"] for l in L["layers"] if l["bone"] == b] or [0]))
            kw["z"] = kw.get("z", []) + [[back[0], back[1], {"@" + b: round(z0 - 0.5 + 0.03 * i, 2) for i, b in enumerate(order)}]]
        c = short(clip(dur, sorted(keys, key=lambda k: k["t"]), **dict({"still": 1.0}, **kw)))
        held = [k["t"] for k in c["keys"] if k["e"] == "lin" and k["t"] < kw["impact"] - 0.03]
        if held and "top" not in c:
            c["top"] = held[0]      # the end of the gathering: how it stands when this is what it means to do (MotionPlayer.ready_for)
        cues = [dict(q) for q in cues]
        for q in cues:
            if q["do"] == "send" and "t" not in q:      # it leaves so that it arrives with the blow (or with the one of a flurry it says: "with")
                q["t"] = round(q.pop("with", kw["impact"]) - q.get("for", 0.3) * s.r / dur, 4)
        if cues:
            c["cues"] = sorted(cues, key=lambda q: q["t"])
        s.d[clip_name] = c
        for n in [name] if isinstance(name, str) else name:
            s.d["intents"][n] = clip_name
        return c


def cue(do, t=None, on="floor", at=None, till=None, every=None, **kw):
    q = {"do": do, "on": on}
    if t is not None: q["t"] = t
    if at: q["at"] = list(at)
    if till is not None: q["till"], q["every"] = till, every or 0.06
    return dict(q, **kw)


def send(what, on, at=None, secs=0.3, **kw):
    return cue("send", kw.pop("t", None), on, at, what=what, **dict({"for": secs}, **kw))


# ================================================================== the Drowned Kingdom
def drowned_king():
    """He has not stood up since the water closed over him, and has not needed to: when he moves the sea moves. Everything comes from the hips up and arrives late; the crown is so heavy that his head
    follows it. Rules here: weight, the sceptre leaves the floor and is set down on it again. Fault to expect: the sceptre through his own antlers."""
    s = Ruler("drowned_king", ("sceptre",), burrows=["captive"])      # (one of his court lies under the floor till he is fetched: tools/anim/court_piece.py)
    STAND = lambda p: s.to(p, "f", (105, 528), "sceptre", -92)      # the staff stays where it stands, whatever his back does
    A = lambda t, h, *a: M(s.arm("f", *a), torso=t, head=h)
    HOLD, KNEE = s.arm("f", 45, 0, "sceptre", -92), dict(upperarm_n=0, forearm_n=0, hand_n=0)
    # the back of the hand: the staff comes in to his breast, he looks at them over it, and it is flung out from the elbow, his chest opening behind it; what the head of it carries goes on
    IN = s.to(dict(torso=-7, head=5), "f", (54, 520), "sceptre", -84)      # out in front of his shoulder, upright: tilted back it lay across his own mouth
    s.move("Sceptre Backhand", "backhand", 1.5, [
        K(0.12, "io", b=A(2, 3, 62, -6, "sceptre", -96)), K(0.33, "io", b=IN), K(0.42, "lin", b=M(IN, torso=-8, head=3)),
        K(0.50, "in", b=A(-2, -4, 32, -12, "sceptre", -62)), K(0.56, "out", b=A(-6, -4, 28, -20, "sceptre", -57)), K(0.68, "lin", b=A(-6, -4, 28, -20, "sceptre", -59)),
        K(0.86, "io", b=A(1, 1, 44, -4, "sceptre", -80)), K(0.92, "in", b=M(HOLD, torso=1, head=2)),
    ], [cue("drip", 0.12, "sceptre", (120, 300), till=0.40, every=0.09, n=2, size=60, wet="clear"), send("water", "sceptre", (118, 250), 0.27, hard=1.35, high=80.0),
        cue("splash", 0.485, "sceptre", (118, 270), size=110, way=[0.3, -1]), cue("stamp", 0.925, "sceptre", (80, 925), size=130, n=3), cue("shake", 0.925, size=2.5)],
        impact=0.62, fx="melee", edge={"bone": "sceptre", "from": 0.6})
    # the long one: the head of it goes down into the water at their feet and is hauled up again through all of them, his whole back behind it
    DIP = A(13, -4, 58, 40, "sceptre", 44)
    s.move("Long Backhand", "long_backhand", 1.85, [
        K(0.14, "io", b=A(-4, 5, 64, -10, "sceptre", -88)), K(0.34, "in", b=DIP), K(0.44, "lin", b=M(DIP, torso=15, head=-5)),
        K(0.56, "in", b=A(-7, -4, 34, -8, "sceptre", -40)), K(0.62, "out", b=A(-13, -5, 30, -18, "sceptre", -62)), K(0.74, "lin", b=A(-13, -4, 30, -18, "sceptre", -64)),
        K(0.90, "io", b=A(0, 2, 44, -2, "sceptre", -92)), K(0.95, "in", b=M(HOLD, torso=1, head=2)),
    ], [cue("splash", 0.335, "sceptre", (118, 235), size=170, way=[1, -0.2]), cue("splash", 0.50, "sceptre", (118, 240), size=130, way=[0.3, -1]), send("water", "sceptre", (118, 240), 0.32, hard=1.45, high=90.0),
        cue("crown", 0.66, "foe", (40, -12), size=84), cue("stamp", 0.95, "sceptre", (80, 925), size=130, n=3)],
        impact=0.66, fx="melee", edge={"bone": "sceptre", "from": 0.6})
    # the crown: he raises it, an inch at a time, till it is over all of them, and lets it go forward; what stood in it pours out
    LIFT = dict(torso=-13, head=-15)
    s.move("Crown of Tides", "crown", 2.1, [
        K(0.10, "io", b=M(KNEE, STAND(dict(torso=3, head=5)))), K(0.40, "io", b=STAND(dict(LIFT, collar=5))), K(0.50, "lin", b=STAND(dict(LIFT, torso=-14, head=-16, collar=5))),
        K(0.59, "heave", b=STAND(dict(torso=11, head=19, collar=-6))), K(0.64, "out", b=STAND(dict(torso=12, head=21, collar=-3))), K(0.80, "lin", b=STAND(dict(torso=12, head=20))), K(0.96, "io", b=M(HOLD, torso=0, head=0, collar=0)),
    ], [cue("drip", 0.12, "head", (300, 260), till=0.5, every=0.035, n=2, size=300), cue("splash", 0.565, "head", (40, 30), size=150, way=[0.5, -1]),
        send("deluge", "head", (240, 60), 0.34, size=290), cue("crown", 0.68, "foe", (0, -12), size=104), cue("crown", 0.70, "foe", (50, -12), size=70), cue("shake", 0.60, size=4)],
        impact=0.68, fx="hex_all")
    # the decree: the staff straight up from the floor, held, and down on its butt. Once. The floor answers, and the black water comes up through it under each of them
    UP = s.to(dict(torso=-7, head=-9), "f", (112, 306), "sceptre", -91)
    DOWN = s.to(dict(torso=7, head=6), "f", (104, 536), "sceptre", -91)
    s.move("Drown the Court", "decree", 1.9, [
        K(0.16, "io", b=M(HOLD, torso=2, head=4)), K(0.34, "io", b=UP), K(0.50, "lin", b=M(UP, torso=-8, head=-11)), K(0.555, "in", b=DOWN), K(0.60, "io", b=s.to(dict(torso=6, head=4), "f", (105, 528), "sceptre", -92)),
        K(0.80, "lin", b=s.to(dict(torso=6, head=2), "f", (105, 528), "sceptre", -92)), K(0.96, "io", b=M(HOLD, torso=0, head=0)),
    ], [cue("stamp", 0.555, "sceptre", (80, 930), size=300, n=12), cue("shake", 0.555, size=8, **{"for": 0.3}), send("along", "sceptre", (80, 930), 0.34, of="water", hard=1.0),
        cue("crown", 0.70, "foe", (-20, -12), size=104, wet="clear"), cue("crown", 0.73, "foe", (44, -12), size=76)],
        impact=0.71, fx="hex_all")
    # he breathes in, and it goes on, and the robe fills; he holds it; it is not air that comes out
    s.move("Royal Breath", "royal_breath", 1.9, [
        K(0.36, "io", b=STAND(dict(torso=-10, head=-9, collar=6))), K(0.52, "lin", b=STAND(dict(torso=-11, head=-10, collar=7))), K(0.66, "io", b=STAND(dict(torso=5, head=9, collar=-3))), K(0.84, "lin", b=STAND(dict(torso=5, head=8))), K(0.98, "io", b=dict(torso=0, head=0, collar=0)),
    ], [cue("steam", 0.56, "head", (228, 430), till=0.80, every=0.022, size=150, way=[1, 0.62], go=330, thick=0.5, col="b9cbc9", **{"for": 1.6}), cue("drip", 0.20, "robe", (400, 780), till=0.6, every=0.08, n=2, size=420)], impact=0.52, fx="ward")
    # a hand goes down among his own people and comes up with one of them in it, and he eats, as he once did at that table: head down, two bites, and up to swallow
    MOUTH = (290, 522)
    EAT = lambda t, h, x=0: s.to(dict(torso=t, head=h), "n", (MOUTH[0] + x, MOUTH[1]))
    def has(t, e, p, lean=0.0, low=0.0, knuckles=0.0):      # a key with the man in his fist: `lean` how he hangs, whatever the hand does; `low` how far under it he still is
        p = STAND(dict(p)); p["hand_n"] = p.get("hand_n", 0.0) + knuckles
        turn = p["torso"] + p["upperarm_n"] + p["forearm_n"] + p["hand_n"]; a = math.radians(turn)
        p["captive"] = round((lean - turn + 180) % 360 - 180, 1)
        return K(t, e, b=p, s={"captive": [round(-low * math.sin(a), 1), round(-900 + low * math.cos(a), 1)]})
    DIP = s.to(dict(torso=15, head=3), "n", (276, 734))
    s.move("Gorge on the Court", "gorge", 2.6, [
        K(0.13, "io", b=STAND(s.to(dict(torso=9, head=6), "n", (330, 640)))), K(0.215, "io", b=STAND(DIP)), has(0.22, "hold", DIP, 8, 420), has(0.27, "out", DIP, 8, 0),
        has(0.32, "lin", s.to(dict(torso=14, head=3), "n", (272, 716)), 4), has(0.43, "io", EAT(1, -8), -9), has(0.47, "lin", EAT(0, -9), -7), has(0.51, "in", EAT(9, 22, 4), -4), has(0.545, "lin", EAT(9, 23, 4), -4), has(0.575, "snap", EAT(1, -5, -6), 12),
        has(0.62, "lin", EAT(0, -7, -6), 6), has(0.66, "in", EAT(10, 24, 6), 0), has(0.695, "lin", EAT(10, 25, 6), 0), has(0.73, "snap", EAT(0, -6), 8),
        K(0.80, "io", b=STAND(s.to(dict(torso=-8, head=-10), "n", (372, 560)))), K(0.87, "lin", b=STAND(s.to(dict(torso=-8, head=-12), "n", (372, 560)))), K(0.975, "io", b=dict(HOLD, torso=0, head=0, upperarm_n=0, forearm_n=0, hand_n=0)),
        K(0.98, "lin", s={"captive": [0, -900]}), K(0.99, "lin", s={"captive": [0, 0]}),
    ], [cue("splash", 0.205, "floor", (200, -60), size=190, way=[1, -0.6]), cue("crown", 0.215, "floor", (190, -14), size=120), cue("drip", 0.27, "captive", till=0.48, every=0.02, n=3, size=110), cue("spurt", 0.535, "head", (268, 420), size=90, way=[0.15, 1]), cue("spurt", 0.685, "head", (268, 420), size=100, way=[0.1, 1]),
        cue("drip", 0.53, "head", (275, 440), n=5, size=50, wet="blood"), cue("drip", 0.68, "head", (275, 440), n=6, size=60, wet="blood"), cue("drip", 0.56, "head", (275, 440), till=0.86, every=0.035, n=1, size=40, wet="blood"), cue("shake", 0.535, size=3), cue("shake", 0.685, size=3)],
        impact=0.685, fx="heal", covers=True, hide=[[0.53, 1.0, ["captive_top"]], [0.68, 1.0, ["captive_low"]]])
    return s.d


def bell_below():
    """Four tons of green bronze on a chain that goes up into the dark, and someone is still pulling it. Nothing in it is quick but the thing inside. A bell is hauled first, rung second, and
    goes on after. Rules here: hang, weight, one hum long after the stroke. Fault to expect: the bell slides instead of swinging from its chain."""
    s = Ruler("bell_below", floor_rotate=False, auto_dyn=False, dyn={"chain_loose": "hang"})
    C = lambda deg, up=0, cl=0, **kw: dict(b=dict(dict(chain=deg, clapper=cl), **kw), s={"chain": [0, -up]})
    LIP = (250, 900)
    # hauled up and back, a pull at a time, by whoever is up there; and let go. The rim comes through at the height of a man and a wall of water comes with it; it swings itself out
    s.move("Swing", "swing", 2.5, [
        K(0.07, "io", **C(1.5, 16)), K(0.10, "lin", **C(1.5, 15)), K(0.17, "io", **C(4, 44, -3)), K(0.20, "lin", **C(4, 42, -4)), K(0.28, "io", **C(7.5, 80, -7)), K(0.36, "lin", **C(7.8, 84, -9)),
        K(0.445, "in", **C(-4, 26, 9)), K(0.50, "out", **C(-13.5, 44, -11)), K(0.55, "lin", **C(-14, 46, -8)), K(0.66, "io", **C(4.2, 22, 8)), K(0.74, "io", **C(-2.6, 14, -5)), K(0.85, "io", **C(1.2, 6, 3)), K(0.95, "io", **C(0, 0, 0)),
    ], [cue("drip", 0.05, "bell", (420, 900), till=0.40, every=0.03, n=2, size=520), cue("splash", 0.44, "bell", LIP, size=340, way=[1, -0.2]), cue("splash", 0.46, "bell", (180, 860), size=260, way=[1, -0.4]), cue("shake", 0.45, size=9, **{"for": 0.35}),
        cue("stamp", 0.45, "floor", (190, 0), size=320, n=8), send("along", "floor", (230, 0), 0.30, of="water", hard=1.4), send("water", "bell", LIP, 0.28, hard=1.2)], impact=0.54, fx="crush")
    # one stroke. The bound man is thrown against the bronze from inside, all of it jumps, and then for a long time there is nothing but the sound going out over the water
    RING = [cue("crown", 0.36 + 0.055 * i, "floor", (120 + 95 * i, -16 + (i % 2) * 8), size=78 - 8 * i) for i in range(5)] + [cue("crown", 0.38 + 0.055 * i, "floor", (-140 - 80 * i, -16 + (i % 2) * 8), size=70 - 8 * i) for i in range(3)]
    hum = [K(round(0.40 + 0.03 * i, 3), "io", b=dict(bell=round((0.9 if i % 2 else -0.9) * (1 - i / 15.0), 2))) for i in range(15)]
    s.move("Toll", "toll", 2.2, [
        K(0.10, "io", b=dict(chain=0.6, clapper=6)), K(0.24, "io", b=dict(chain=3.0, clapper=13), s={"chain": [0, -20]}), K(0.29, "lin", b=dict(chain=3.1, clapper=14), s={"chain": [0, -20]}), K(0.35, "in", b=dict(chain=0.2, clapper=-10), s={"chain": [0, -12]}),
        K(0.385, "out", b=dict(chain=-6.6, clapper=-4), s={"chain": [0, -26]}), K(0.42, "lin", b=dict(chain=-6.8, clapper=3), s={"chain": [0, -26]}), K(0.56, "io", b=dict(chain=3.6, clapper=6), s={"chain": [0, -8]}), K(0.70, "io", b=dict(chain=-2.0, clapper=-4), s={"chain": [0, -4]}), K(0.82, "io", b=dict(chain=0.8, clapper=2), s={"chain": [0, 0]}), K(0.92, "io", b=dict(chain=0, clapper=0, bell=0)),
    ] + hum, RING + [cue("shake", 0.355, size=7, **{"for": 0.5}), cue("dust", 0.36, "floor", size=520, col="7c8a84"), cue("drip", 0.355, "bell", (470, 300), n=9, size=520), send("clang", "bell", (420, 600), 0.42, of="water", hard=0.9)],
        impact=0.52, fx="hex_all")
    # for the dead: three, with a silence between, and each time it is pulled higher and comes down lower, until the rim is on the stones
    ks, cs = [], []
    for i, (a, b) in enumerate(((0.10, 0.17), (0.32, 0.39), (0.55, 0.62))):
        up = (46, 92, 140)[i]
        ks += [K(a, "io", **C(0.8, up, 7 + i)), K(a + 0.03, "lin", **C(0.8, up, 7 + i)), K(b, "in", **C(-0.6 * i, -4 * i, -9 - i)), K(b + 0.05, "io", **C(0.4, 6, -4)), K(b + 0.10, "io", **C(0, 0, 2))]
        cs += [cue("stamp", b, "floor", (0, 0), size=300 + 90 * i, n=5 + 3 * i, col="5b6f68"), cue("shake", b, size=4 + 2.5 * i), cue("crown", b + 0.01, "floor", (230, -14), size=80 + 10 * i), cue("crown", b + 0.015, "floor", (-230, -14), size=74 + 8 * i)] + ([cue("clang", b + 0.01, "bell", (480, 700), size=420 + 200 * i, of="water", hard=0.7 + 0.2 * i, **{"for": 0.42})] if i < 2 else [])
    s.move("Knell", "knell", 2.7, ks + [K(0.95, "io", **C(0, 0, 0))], cs + [send("clang", "bell", (420, 700), 0.30, of="water", hard=1.2)], impact=0.72, fx="hex_all")
    # the one in the bronze who has an arm out: she leans the whole bell after it, finds a sleeve, and does not let go of it going back
    s.move("Reaching Dead", "reach", 2.0, [
        K(0.16, "io", b=dict(chain=3.4, reacher=30), s={"chain": [0, -44], "reacher": [-62, 8]}), K(0.27, "lin", b=dict(chain=3.6, reacher=32), s={"chain": [0, -46], "reacher": [-66, 8]}), K(0.385, "out", b=dict(chain=-8.6, reacher=-15), s={"chain": [0, -70], "reacher": [24, -4]}), K(0.45, "lin", b=dict(chain=-8.8, reacher=-12), s={"chain": [0, -72], "reacher": [26, -4]}), K(0.49, "snap", b=dict(reacher=-26), s={"reacher": [24, -5]}),
        K(0.66, "heave", b=dict(chain=3.0, reacher=18, clapper=4), s={"chain": [0, -44], "reacher": [-10, 2]}), K(0.76, "lin", b=dict(chain=2.6, reacher=19, clapper=-2), s={"chain": [0, -36], "reacher": [-10, 2]}), K(0.94, "io", b=dict(chain=0, reacher=0, clapper=0), s={"chain": [0, 0], "reacher": [0, 0]}),
    ], [cue("drip", 0.14, "reacher", (95, 500), till=0.5, every=0.05, n=1, size=30), cue("send", 0.385, "reacher", (118, 512), what="tether", of="chain", last=True, high=150.0, hold=0.80, home=0.30, hard=0.95, **{"for": 0.26}), cue("splash", 0.485, "foe", (24, -60), size=170, way=[-1, -0.5]), cue("crown", 0.54, "foe", (-60, -10), size=70), cue("crown", 0.60, "foe", (-110, -10), size=56)],
        impact=0.49, fx="melee", edge={"bone": "none"})
    # let down till it stands on its rim, shut, and it hums to itself; the water round it shivers
    shiver = [K(round(0.32 + 0.022 * i, 3), "io", b=dict(bell=2.1 if i % 2 else -2.1, chain=0.5 if i % 2 else -0.5, clapper=6 if i % 2 else -6)) for i in range(26)]
    s.move("Low Hum", "hum", 2.1, [K(0.12, "io", b=dict(reacher=10), s={"chain": [0, -88], "reacher": [-20, 2]}), K(0.15, "lin", b=dict(reacher=14), s={"chain": [0, -88], "reacher": [-44, 4]}), K(0.22, "in", b=dict(reacher=22), s={"chain": [0, 14], "reacher": [-66, 6]}), K(0.27, "out", s={"chain": [0, 6]}), K(0.86, "lin", b=dict(reacher=22), s={"chain": [0, 6], "reacher": [-66, 6]}), K(0.98, "io", b=dict(bell=0, chain=0, clapper=0, reacher=0), s={"chain": [0, 0], "reacher": [0, 0]})] + shiver,
        [cue("stamp", 0.22, "floor", size=420, n=6, col="5b6f68")] + [cue("crown", 0.34 + 0.07 * i, "floor", ((-1) ** i * (300 - 16 * i), 4), size=110 - 4 * i) for i in range(8)], impact=0.34, fx="ward")
    # he wakes, and wants to be let out: twice against the front of it, with his head
    s.move("The Clapper Wakes", "clapper", 2.2, [
        K(0.06, "snap", b=dict(clapper=-4)), K(0.11, "snap", b=dict(clapper=4)), K(0.16, "snap", b=dict(clapper=-5)), K(0.27, "io", b=dict(clapper=12, chain=1.2)), K(0.345, "in", b=dict(clapper=-11.5, chain=0)), K(0.365, "lin", b=dict(clapper=-11.5, chain=-1.2)), K(0.40, "out", b=dict(clapper=-7, chain=-4.0), s={"chain": [0, -12]}),
        K(0.52, "io", b=dict(clapper=18, chain=4.6), s={"chain": [0, -24]}), K(0.60, "in", b=dict(clapper=-12.5, chain=0.4)), K(0.62, "lin", b=dict(clapper=-12.5, chain=-2.4)), K(0.66, "out", b=dict(clapper=-6, chain=-9.5), s={"chain": [0, -44]}), K(0.78, "io", b=dict(clapper=3, chain=2.0), s={"chain": [0, 0]}), K(0.94, "io", b=dict(clapper=0, chain=0)),
    ], [cue("sparks", 0.345, "bell", (360, 520), n=20, way=[1, -0.3], hard=1.2), cue("shards", 0.345, "bell", (400, 500), n=5, col="3d4f47", way=[0.5, -0.6], big=5.0), cue("shake", 0.345, size=6), dict(send("clang", "bell", (330, 520), 0.16, hard=0.8), **{"with": 0.415}),
        cue("sparks", 0.60, "bell", (360, 520), n=30, way=[1, -0.3], hard=1.5), cue("shards", 0.60, "bell", (400, 500), n=8, col="3d4f47", way=[0.5, -0.6], big=5.0), cue("shake", 0.60, size=10), send("clang", "bell", (330, 520), 0.18, hard=1.2)],
        impact=0.67, hits=[0.415, 0.67], fx="crush")
    return s.d


def mother_of_brine():
    """Vast, soft and kind, and that is what is wrong with her. She rocks: every move begins with it. Her hands are the size of doors and gentle; she closes them slowly. Rules here: hair in water trails
    and comes to rest last; the eyes stay on whoever she wants. Fault to expect: arms like planks."""
    s = Ruler("mother_of_brine")
    H = lambda a: dict(hair_1=a, hair_2=round(a * 1.2, 1), hair_3=round(a * 1.35, 1))
    B = lambda t, h, hair=0: M(H(hair), torso=t, head=h)
    OVERF = {"@forearm_f": s.z("head") + 0.2, "@hand_f": s.z("head") + 0.3}      # a hand that comes to her mouth comes before it
    # come here, then. The arms open as wide as the room, she leans, and they shut; the sea shuts with them on both sides of whoever it is; and she rocks them
    OPEN = s.to(s.to(B(-9, -4, 8), "f", (92, 452)), "n", (842, 520))
    SHUT = s.to(s.to(B(20, 3, -14), "f", (200, 690), turn=44), "n", (262, 752))      # out in front of the one in her lap
    s.move("Embrace", "embrace", 2.3, [
        K(0.14, "io", b=B(4, 3, -4)), K(0.34, "io", b=OPEN), K(0.42, "lin", b=M(OPEN, B(-10, -6, 9))), K(0.42, "lin", s={"pelvis": [-16, 0]}), K(0.48, "in", b=s.to(s.to(B(4, -1, -4), "f", (80, 560)), "n", (640, 812)), s={"pelvis": [20, 0]}), K(0.545, "lin", b=SHUT, s={"pelvis": [72, 0]}), K(0.60, "out", b=M(SHUT, B(22, 7, -5)), s={"pelvis": [78, 0]}),
        K(0.70, "io", b=s.to(s.to(B(13, 13, 6), "f", (190, 690), turn=44), "n", (258, 742))), K(0.80, "io", b=s.to(s.to(B(18, 9, -4), "f", (196, 690), turn=44), "n", (236, 742))), K(0.96, "io", b=M(B(0, 0, 0), upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0), s={"pelvis": [0, 0]}),
    ], [cue("drip", 0.30, "forearm_f", (150, 560), till=0.52, every=0.04, n=1, size=120), send("along", "floor", (330, 0), 0.30, of="water", hard=1.7), cue("splash", 0.525, "foe", (-86, -64), size=270, way=[1, -0.4]), cue("splash", 0.535, "foe", (86, -64), size=270, way=[-1, -0.4]), cue("crown", 0.56, "foe", (0, 8), size=170), cue("splash", 0.545, "torso", (300, 760), size=220, way=[1, -0.2]), cue("shake", 0.55, size=5)],
        impact=0.555, fx="melee", edge={"bone": "none"})
    # Devour the weak: she looks along them for the smallest. The hand goes out low over the water, slowly, and is suddenly shut; up to her mouth; her head goes back
    S = B(6, 6, -4)
    s.move("Devour the Weak", "devour", 2.6, [
        K(0.10, "io", b=B(3, -6, 3)), K(0.18, "io", b=B(4, 7, -3)), K(0.34, "io", b=s.to(B(18, 0, -8), "f", (8, 720))), K(0.34, "io", s={"pelvis": [36, 0]}), K(0.58, "io", s={"pelvis": [0, 0]}), K(0.40, "lin", b=s.to(B(19, -1, -8), "f", (4, 722))), K(0.44, "snap", b=s.to(B(23, -4, -12), "f", (-20, 706), turn=40), s={"pelvis": [50, 0]}),
        K(0.58, "io", b=s.to(B(4, 12, 6), "f", (280, 640), turn=-66)), K(0.63, "snap", b=s.to(B(7, 20, 3), "f", (290, 636), turn=-78)), K(0.70, "io", b=s.to(B(-4, -10, 6), "f", (236, 640), turn=-40)),
        K(0.80, "lin", b=s.to(B(-7, -15, 9), "f", (206, 624), turn=-14)), K(0.96, "io", b=M(B(0, 0, 0), upperarm_f=0, forearm_f=0, hand_f=0)),
    ], [cue("crown", 0.30, "floor", (430, 0), size=90), cue("splash", 0.435, "foe", (10, -40), size=300, way=[-1, -0.7]), cue("crown", 0.44, "foe", (0, 8), size=150), cue("splash", 0.44, "hand_f", size=200, way=[1, -0.5]), cue("drip", 0.46, "hand_f", till=0.72, every=0.03, n=2, size=80), cue("send", 0.425, "hand_f", (82, 515), what="tether", of="weed", high=20.0, hold=0.34, home=0.34, hard=0.9, brings=True, **{"for": 0.08}), cue("drip", 0.62, "head", (360, 540), n=6, size=60, wet="blood"),
        cue("drip", 0.64, "head", (345, 510), till=0.86, every=0.03, n=1, size=50, wet="blood")], impact=0.465, fx="crush", big=True, edge={"bone": "none"}, covers=True, z=[[0.50, 0.90, OVERF]])
    # she sings to them all, and rocks, and everyone in the water rocks with her; it comes over the floor to you, at her pace
    L = lambda k: M(s.to(s.to(B(6 * k, 5 + 4 * k, -9 * k), "f", (170 - 14 * k, 640)), "n", (560, 760)), child_1=4 * k, child_2=4 * k, siren=-3 * k)
    s.move("Lullaby", "lullaby", 2.9, [K(0.16, "io", b=L(1)), K(0.32, "io", b=L(-1)), K(0.48, "io", b=L(1.1)), K(0.64, "io", b=L(-1)), K(0.80, "io", b=L(0.7)), K(0.97, "io", b=M(B(0, 0, 0), upperarm_n=0, forearm_n=0, upperarm_f=0, forearm_f=0, child_1=0, child_2=0, siren=0))],
        [cue("breath", 0.18, "head", (335, 520), till=0.66, every=0.05, size=130, way=[1, 0.25], go=170, **{"for": 1.8})] + [cue("crown", 0.24 + 0.11 * i, "floor", (180 + 70 * i, 6), size=74) for i in range(4)] + [cue("crown", 0.60, "foe", (20, 6), size=110), cue("crown", 0.66, "foe", (-30, 0), size=80)],
        impact=0.60, fx="hex_all")
    # the one for the cradle: no rocking now. One hand comes down over the nearest head, a finger goes to her lips; and it is quiet, and the water rises
    HUSH = M(s.to(B(3, 9, 4), "n", (372, 592)), hand_n=-44, upperarm_f=0, forearm_f=0, hand_f=0)      # the near hand: the far arm folded back on itself, its elbow beside her face
    s.move("Cradle Song", "cradle", 2.7, [
        K(0.18, "io", b=s.to(B(1, 12, 3), "n", (700, 740))), K(0.26, "io", b=M(s.to(B(2, 13, 3), "n", (520, 720)), hand_n=-20, child_2=-5)), K(0.36, "io", b=HUSH), K(0.52, "lin", b=M(HUSH, B(4, 6, 5))), K(0.60, "io", b=M(HUSH, B(9, -4, -3))), K(0.80, "lin", b=M(HUSH, B(9, -5, -4))),
        K(0.97, "io", b=M(B(0, 0, 0), upperarm_n=0, forearm_n=0, upperarm_f=0, forearm_f=0, hand_f=0, hand_n=0, child_2=0)),
    ], [cue("crown", 0.40 + 0.05 * i, "floor", (-330 + 150 * i, 4), size=66) for i in range(5)] + [send("along", "floor", (260, 0), 0.5, of="water", hard=0.8), cue("crown", 0.67, "foe", (-10, 6), size=150), cue("crown", 0.69, "foe", (50, 2), size=100), cue("crown", 0.71, "foe", (-60, 2), size=90)], impact=0.67, fx="hex_all", z=[[0.22, 0.88, OVERF]])
    # one of them is ready. She holds her side and bows over it, and again, lower, and leans back out of it, and it is there
    GRIP = lambda t, h, a: s.to(s.to(B(t, h, a), "f", (318, 742)), "n", (610, 770))
    s.move("Bear a Daughter", "bear", 2.8, [
        K(0.14, "io", b=GRIP(4, 6, -3)), K(0.24, "io", b=GRIP(15, 20, -14)), K(0.34, "io", b=GRIP(4, 4, 8)), K(0.46, "in", b=GRIP(19, 25, -18), s={"siren": [0, 20]}), K(0.52, "lin", b=GRIP(20, 26, -18), s={"siren": [0, 22]}),
        K(0.61, "snap", b=M(GRIP(-13, -14, 20), siren=-9), s={"siren": [0, -30]}), K(0.76, "io", b=M(s.to(B(-6, -4, 6), "f", (196, 640)), siren=4), s={"siren": [0, -6]}), K(0.97, "io", b=M(B(0, 0, 0), upperarm_n=0, forearm_n=0, upperarm_f=0, forearm_f=0, siren=0), s={"siren": [0, 0]}),
    ], [cue("crown", 0.24, "floor", (190, 4), size=90), cue("crown", 0.46, "floor", (210, 4), size=120), cue("splash", 0.595, "siren", (264, 850), size=380, way=[1, -1]), cue("crown", 0.60, "floor", (230, 4), size=190), cue("crown", 0.63, "floor", (310, 4), size=110), cue("shake", 0.60, size=4), cue("drip", 0.62, "siren", (230, 760), till=0.9, every=0.04, n=1, size=160)],
        impact=0.61, fx="buff")
    # what she gives she can have back: the water goes down a hand's breadth and all their heads go with it, and she lifts what is in her palm and drinks
    SCOOP, SIP = s.to(B(13, 15, -8), "n", (560, 850)), s.to(B(-3, 9, 4), "n", (384, 566))
    s.move("Eat Her Own", "drink", 2.6, [
        K(0.18, "io", b=SCOOP, s={"child_1": [0, 0], "child_2": [0, 0], "siren": [0, 0]}), K(0.28, "io", b=M(SCOOP, hand_n=-20), s={"child_1": [0, 16], "child_2": [0, 18], "siren": [0, 14]}), K(0.44, "io", b=M(SIP, hand_n=-34)), K(0.58, "io", b=M(s.to(B(-9, -9, 9), "n", (372, 548)), hand_n=-58)), K(0.72, "lin", b=M(s.to(B(-10, -11, 10), "n", (372, 548)), hand_n=-62), s={"child_1": [0, 16], "child_2": [0, 18], "siren": [0, 14]}),
        K(0.96, "io", b=M(B(0, 0, 0), upperarm_n=0, forearm_n=0, hand_n=0), s={"child_1": [0, 0], "child_2": [0, 0], "siren": [0, 0]}),
    ], [cue("crown", 0.25, "floor", (-60, 4), size=110), cue("crown", 0.27, "floor", (-330, 4), size=70), cue("crown", 0.28, "floor", (40, 4), size=70), cue("drip", 0.30, "hand_n", till=0.74, every=0.022, n=2, size=110)], impact=0.60, fx="heal", covers=True)
    return s.d


# ================================================================== the Rime
def riven_jarl():
    """Half of him is ice and half of him burns, and he keeps the two from each other by sitting very still. Each move is one half's: the axe is the fire's, the fist is the frost's; when both move at
    once it hurts him. Rules here: weight, the axe set down on its butt again, the halves never alike. Fault to expect: the axe through the high seat."""
    s = Ruler("riven_jarl")
    F = lambda t, h, at, way, **k: s.to(dict(torso=t, head=h), "f", at, "axe", way, **k)
    HOME = dict(torso=0, head=0, upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    HOT = [cue("embers", 0.16, "axe", (120, 150), till=0.42, every=0.05, n=3, hard=0.4)]
    # up in one hand, which no man should be able to do, over his shoulder; it falls of its own weight and he goes with it; the fire goes on where the iron stops
    s.move("Riven Cleave", "cleave", 1.75, [
        K(0.12, "io", b=F(4, 3, (152, 520), -84)), K(0.34, "io", b=F(-9, 5, (170, 320), -128)), K(0.43, "lin", b=F(-10, 5, (172, 314), -134)), K(0.525, "heave", b=F(9, -5, (74, 452), 8)), K(0.57, "out", b=F(13, -5, (84, 520), 34)),
        K(0.69, "lin", b=F(13, -4, (84, 520), 34)), K(0.86, "io", b=F(2, 2, (128, 530), -80)), K(0.93, "in", b=HOME),
    ], HOT + [cue("sparks", 0.53, "axe", (60, 150), n=26, way=[1, -0.4], hard=1.3), cue("flame", 0.45, "axe", (60, 150), till=0.58, every=0.025, size=80, **{"for": 0.5}), dict(send("fire", "axe", (60, 150), 0.12, hard=1.0), **{"with": 0.60}), cue("shake", 0.535, size=6), cue("stamp", 0.935, "axe", (45, 900), size=140, n=4)],
        impact=0.535, fx="melee", edge={"bone": "axe", "from": 0.72}, big=True)
    # the fist opens and goes up to his brow, breaks off what has grown there overnight, and closes on it; what is left of it he breathes at them
    ST = lambda p: s.to(p, "f", (132, 558), "axe", -80)      # the axe stays where it stands, whatever the rest of him does
    BROW = lambda t, h: s.to(ST(dict(torso=t, head=h)), "n", (584, 190))
    s.move("Hoarfrost Crown", "crown", 2.2, [
        K(0.12, "io", b=dict(torso=3, head=7)), K(0.32, "io", b=BROW(-3, -6)), K(0.38, "lin", b=BROW(-3, -7)), K(0.42, "snap", b=M(BROW(1, 9), hand_n=24)), K(0.54, "io", b=s.to(ST(dict(torso=-4, head=3)), "n", (590, 470))), K(0.62, "snap", b=s.to(ST(dict(torso=8, head=-7)), "n", (372, 640))),
        K(0.80, "lin", b=s.to(ST(dict(torso=8, head=-6)), "n", (376, 640))), K(0.96, "io", b=HOME),
    ], [cue("chips", 0.42, "head", (545, 130), n=14, hard=1.0, way=[0.3, -1], spread=1.4), cue("cold", 0.42, "head", (550, 140), size=130, way=[-0.4, 0.4], go=60), cue("chips", 0.55, "hand_n", till=0.66, every=0.02, n=3, hard=0.4, way=[0, 1]), cue("cold", 0.55, "hand_n", till=0.70, every=0.02, size=84, way=[0.25, 1], go=260, **{"for": 1.0}), send("along", "floor", (150, 0), 0.34, of="ice", hard=0.75), send("gust", "floor", (190, -50), 0.34, of="cold", hard=1.0),
        cue("spikes", 0.73, "foe", (0, -6), size=88, n=5)], impact=0.73, fx="hex_all", back=(0.14, 0.52, "n"))
    # the axe as a wedge: the frozen fist on his knee to push from, and it goes into the floor before his own feet; the floor opens from there to the far wall
    S = lambda t, h, a, w, b: s.to(F(t, h, a, w), "n", b)
    s.move("Open the Fissure", "fissure", 2.1, [
        K(0.14, "io", b=S(6, 5, (150, 545), -84, (560, 610))), K(0.36, "io", b=S(-13, -5, (172, 330), -118, (560, 640))), K(0.45, "lin", b=S(-14, -6, (174, 324), -122, (560, 640))), K(0.50, "in", b=S(4, 2, (262, 430), -74, (530, 645))), K(0.53, "lin", b=S(15, 8, (200, 548), 50, (500, 650))), K(0.565, "out", b=S(17, 11, (200, 556), 53, (470, 650))),
        K(0.74, "lin", b=S(17, 9, (200, 556), 53, (470, 650))), K(0.80, "io", b=S(11, 4, (250, 500), 30, (480, 640))), K(0.86, "io", b=S(4, 2, (236, 500), -60, (540, 620))), K(0.93, "io", b=F(1, 1, (131, 556), -84)), K(0.97, "io", b=HOME),
    ], HOT + [cue("stamp", 0.53, "axe", (70, 150), size=420, n=18), cue("sparks", 0.53, "axe", (60, 150), n=40, way=[0.6, -1], hard=1.6), cue("shards", 0.53, "axe", (60, 150), n=14, col="4a4440", hard=1.4), cue("shake", 0.53, size=11, **{"for": 0.45}), send("fissure", "axe", (60, 150), 0.40, hard=1.15),
        cue("flame", 0.73, "foe", (0, -4), size=120), cue("flame", 0.74, "foe", (36, -4), size=84), cue("embers", 0.73, "foe", (0, -10), n=16)], impact=0.72, fx="quake", edge={"bone": "axe", "from": 0.72})
    # the arm of his own seat, broken off in the frozen fist and sent over all their heads to whoever hoped to be safe at the back
    s.move("Shatter", "shatter", 1.7, [
        K(0.24, "io", b=s.to(ST(dict(torso=-6, head=2)), "n", (806, 268))), K(0.31, "lin", b=s.to(ST(dict(torso=-6, head=3)), "n", (810, 258))), K(0.38, "in", b=s.to(ST(dict(torso=5, head=5)), "n", (706, 668))), K(0.43, "lin", b=s.to(ST(dict(torso=5, head=4)), "n", (720, 690))),
        K(0.49, "in", b=s.to(ST(dict(torso=10, head=-2)), "n", (470, 700))), K(0.535, "out", b=s.to(ST(dict(torso=17, head=-9)), "n", (262, 560))), K(0.72, "lin", b=s.to(ST(dict(torso=17, head=-8)), "n", (268, 566))), K(0.95, "io", b=HOME),
    ], [cue("chips", 0.38, "hand_n", n=22, hard=1.5, way=[0, -1], spread=1.5), cue("cold", 0.38, "hand_n", size=230, way=[0, -0.4]), cue("shake", 0.38, size=6), cue("chips", 0.385, "hand_n", n=12, hard=1.2, way=[0.3, -1]), cue("chips", 0.40, "hand_n", till=0.53, every=0.018, n=4, hard=0.5), cue("cold", 0.40, "hand_n", till=0.54, every=0.03, size=110, way=[0, -0.2], go=20), send("frost", "hand_n", None, 0.20, hard=1.3, n=5, high=-190.0, last=True),
        cue("chips", 0.66, "foe", (0, -80), n=16, hard=1.2, body=False)], impact=0.655, fx="pierce", big=True, edge={"bone": "none"})
    # the blade laid across his knees; the cold hand goes along it from the heel to the point, and it screams
    LAY = lambda t, h, x, y: s.to(F(t, h, (150, 604), 176), "n", (x, y))
    def DOWN(t0, t1, back=False):      # the axe comes down before him, its head first, past his knee, and never behind his own
        q = [F(3, 5, (160, 470), -36), F(5, 7, (196, 430), 24), F(6, 8, (214, 436), 84), F(6, 8, (196, 500), 136)]
        return [K(round(t0 + (t1 - t0) * i / 3, 3), "lin", b=p) for i, p in enumerate(q[::-1] if back else q)]
    AXE = lambda a, b: [[a, a + (b - a) * 0.6, {"@axe": 9.5}]]
    s.move("Temper the Edge", "temper", 2.4, [
        *DOWN(0.05, 0.17), K(0.24, "io", b=LAY(6, 9, 470, 520)), K(0.29, "io", b=LAY(7, 10, 462, 560)), K(0.44, "io", b=LAY(9, 13, 640, 566)), K(0.49, "io", b=LAY(7, 10, 470, 556)), K(0.66, "io", b=LAY(10, 14, 644, 566)), K(0.72, "lin", b=LAY(6, 9, 650, 540)), *DOWN(0.76, 0.88, True), K(0.94, "io", b=F(0, 0, (131, 556), -84)), K(0.97, "io", b=HOME),
    ], [cue("steam", 0.28, "hand_n", till=0.62, every=0.035, size=70, way=[-0.15, -1], go=130, **{"for": 1.3}), cue("sparks", 0.30, "hand_n", till=0.60, every=0.05, n=4, way=[-0.6, -0.6], hard=0.6), cue("drip", 0.34, "hand_n", till=0.62, every=0.05, n=1, size=40)], impact=0.34, fx="ward", z=[[0.03, 0.13, {"@axe": 9.5}], [0.13, 0.80, {"@axe": 19.5}], [0.80, 0.92, {"@axe": 9.5}]])
    # he lets go of himself. The two halves pull away from each other, he roars with both mouths, fire goes out of one side and winter out of the other, and he drags them shut
    WIDE = s.to(F(-10, -14, (62, 372), -64), "n", (884, 318))
    s.move("The Split Runs Through", "split", 2.5, [
        K(0.08, "snap", b=dict(torso=5, head=8)), K(0.12, "snap", b=dict(torso=2, head=-3)), K(0.17, "snap", b=dict(torso=7, head=10)), K(0.28, "io", b=S(12, 15, (150, 580), -78, (520, 640))), K(0.38, "lin", b=S(13, 16, (150, 582), -78, (516, 642))), K(0.46, "snap", b=WIDE),
        K(0.50, "snap", b=dict(torso=-12, head=-17)), K(0.54, "snap", b=dict(torso=-9, head=-13)), K(0.58, "snap", b=dict(torso=-12, head=-17)), K(0.70, "lin", b=M(WIDE, torso=-10, head=-14)), K(0.84, "io", b=S(9, 14, (146, 560), -82, (560, 630))), K(0.97, "io", b=HOME),
    ], [cue("embers", 0.10, "torso", (395, 480), till=0.44, every=0.04, n=4, hard=0.6), cue("cold", 0.14, "torso", (470, 470), till=0.44, every=0.05, size=110), *[cue("flame", 0.452 + 0.014 * i, "forearm_f", p, size=q, smoke=0.0, **{"for": 0.42}) for i, (p, q) in enumerate((((205, 455), 44), ((180, 490), 56), ((155, 520), 66), ((130, 545), 60)))], cue("embers", 0.46, "forearm_f", (150, 500), till=0.62, every=0.03, n=4, hard=0.7), cue("cold", 0.455, "upperarm_n", (690, 420), till=0.66, every=0.025, size=170, way=[-0.8, -0.5], go=160), cue("chips", 0.455, "upperarm_n", (660, 420), n=20, hard=1.5, way=[-0.3, -1], spread=1.5),
        cue("shake", 0.46, size=9, **{"for": 0.6}), send("along", "floor", (170, 0), 0.36, of="fire", hard=1.0), dict(send("along", "floor", (150, 14), 0.42, of="ice", hard=0.9)), cue("spikes", 0.625, "foe", (-26, 4), size=80, n=4), cue("flame", 0.625, "foe", (24, 4), size=96)], impact=0.62, fx="quake")
    # fire and frost, hammered together: the axe laid back over his knees, and his own cold fist brought down on the red blade. It bursts. It is worse for you
    LAID = lambda t, h, n: s.to(F(t, h, (150, 590), 174), "n", n)
    s.move("Burns and Freezes", "burst", 2.0, [
        *DOWN(0.05, 0.16), K(0.21, "io", b=LAID(3, 8, (650, 470))), K(0.33, "io", b=LAID(-7, 6, (760, 280))), K(0.40, "lin", b=LAID(-8, 6, (764, 270))), K(0.47, "in", b=LAID(9, 13, (650, 590))), K(0.51, "snap", b=LAID(-9, -10, (700, 440))), K(0.64, "io", b=LAID(-6, -4, (690, 520))), K(0.72, "lin", b=LAID(-4, 3, (680, 540))), *DOWN(0.77, 0.90, True), K(0.95, "io", b=HOME),
    ], [cue("embers", 0.22, "axe", (100, 150), till=0.44, every=0.05, n=4, hard=0.5), cue("burst", 0.47, "axe", (90, 150), size=84), cue("steam", 0.475, "axe", (90, 150), till=0.58, every=0.035, size=76, way=[1.0, -1], go=170), cue("chips", 0.47, "axe", (90, 150), n=22, hard=1.7, way=[0.6, -1], spread=1.3), cue("shake", 0.47, size=9),
        send("gust", "axe", (90, 150), 0.26, of="steam", hard=1.1), send("frost", "axe", (90, 150), 0.26, hard=0.9, n=3), send("hurl", "axe", (90, 150), 0.26, hot=True, col="ff8a30", n=4, big=0.7, high=70.0), cue("steam", 0.60, "foe", (0, -110), size=200, way=[0.5, -1])], impact=0.585, fx="crush", big=True, edge={"bone": "none"}, z=[[0.03, 0.13, {"@axe": 9.5}], [0.13, 0.82, {"@axe": 19.5}], [0.82, 0.94, {"@axe": 9.5}]])
    return s.d


def sleeper_under_the_hold():
    """They built on her because they took her for the hill. She has not woken; this is how she sleeps: a hand let fall, a breath, a turning over. Rules here: the slowest thing in the game, and the largest;
    snow and timber come off her with every stir. Fault to expect: a toy arm. What is on her moves with her: the bucket hangs plumb."""
    N = ("upperarm", "forearm", "hand")
    s = Ruler("sleeper_under_the_hold", dyn={"bucket": "hang"})
    HAND = lambda at, h=0, b=0, **k: s.to(dict(head=h, body=b), "", at, names=N, **k)
    ZERO = dict(upperarm=0, forearm=0, hand=0, head=0, body=0.0)
    snow = lambda t, till, every=0.05, n=3: [cue("chips", t, "upperarm", (520, 130), till=till, every=every, n=n, hard=0.35, way=[0, 1], big=0.7), cue("cold", t, "forearm", (420, 170), till=till, every=every * 2, size=150, way=[0.2, 1], go=60, **{"for": 1.6})]
    UP = -1.0      # the elbow stays up as the arm comes down: her brow, eyes and nose stay free
    MOUTH = (200, 512)      # (the dark of it, under the nose; 232, 640 was her cheek)
    # one breath: the ribs rise, and rise; and it comes out along the floor, half cold and half furnace
    s.move("Slow Breath", "breath", 2.8, [
        K(0.34, "io", b=dict(body=1.2, head=3, upperarm=-5, forearm=4), s={"body": [0, -34], "head": [0, 8]}), K(0.47, "lin", b=dict(body=1.3, head=3.4, upperarm=-6, forearm=5), s={"body": [0, -37], "head": [0, 8]}), K(0.66, "io", b=dict(body=-0.5, head=0, upperarm=3, forearm=-2), s={"body": [0, 4], "head": [0, 0]}), K(0.84, "lin", b=dict(body=-0.3, head=0), s={"body": [0, 4], "head": [0, 0]}), K(0.98, "io", b=ZERO, s={"body": [0, 0], "head": [0, 0]}),
    ], snow(0.12, 0.34, 0.06, 2) + [cue("cold", 0.50, "head", MOUTH, till=0.74, every=0.02, size=110, way=[1, -0.35], go=260, **{"for": 1.6}), cue("smoke", 0.50, "body", (620, 640), till=0.72, every=0.05, size=80, way=[0.3, -1], go=190), cue("embers", 0.52, "body", (620, 700), till=0.72, every=0.05, n=3, hard=0.5),
        send("gust", "head", MOUTH, 0.42, of="cold", hard=1.4, high=150.0), cue("embers", 0.66, "foe", (0, -60), till=0.80, every=0.04, n=3, hard=0.4), cue("spikes", 0.71, "foe", (-22, -6), size=60, n=3)], impact=0.70, fx="hex_all", lands="none")
    # the winch runs, the bucket goes up and down twice, the gallery lights up from inside, and one of them comes out of it
    s.move("The Adit Opens", "adit", 2.6, [
        K(0.12, "io", b=HAND((330, 210), 0, 0.5), s={"bucket": [0, -46], "body": [0, -6]}), K(0.22, "in", b=HAND((318, 318), 0, -0.3), s={"bucket": [0, 34], "body": [0, 2]}), K(0.34, "io", b=HAND((334, 200), 0, 0.6), s={"bucket": [0, -54], "body": [0, -8]}), K(0.44, "in", b=HAND((318, 326), 0, -0.6), s={"bucket": [0, 44], "body": [0, 2]}), K(0.52, "io", s={"bucket": [0, 0]}), K(0.60, "io", b=dict(ZERO, body=0.8), s={"body": [0, -6]}), K(0.80, "lin", b=dict(ZERO, body=0.7), s={"body": [0, -5]}), K(0.97, "io", b=ZERO, s={"body": [0, 0]}),
    ], [cue("light", 0.42, "body", (620, 690), size=520, e="fire", hard=2.4, **{"for": 1.3}), cue("shards", 0.44, "body", (600, 720), n=12, col="5a4430", way=[0.8, -0.5]), cue("smoke", 0.44, "body", (610, 640), till=0.74, every=0.04, size=100, way=[0.25, -1], go=230, **{"for": 1.7}), cue("embers", 0.44, "body", (600, 700), till=0.72, every=0.03, n=5, way=[0.8, -0.6]),
        cue("stamp", 0.46, "floor", (100, 0), size=260, n=8), cue("shake", 0.44, size=5, **{"for": 0.6})], impact=0.50, fx="buff")
    # she turns over in her sleep an inch; it comes down off her in sheets; the ice closes over the place
    s.move("Settle in the Ice", "settle", 2.5, [
        K(0.24, "io", b=dict(ZERO, body=1.7, head=-3), s={"body": [0, -14]}), K(0.32, "lin", b=dict(body=1.7, head=-7), s={"body": [0, -14]}), K(0.46, "in", b=M(HAND((316, 336), 3, -0.8)), s={"body": [0, 3]}), K(0.52, "out", b=M(HAND((316, 330), 2, -0.6)), s={"body": [0, 2]}), K(0.82, "lin", b=M(HAND((316, 330), 4, -0.6)), s={"body": [0, 2]}), K(0.98, "io", b=ZERO, s={"body": [0, 0]}),
    ], snow(0.10, 0.50, 0.03, 5) + [cue("stamp", 0.46, "floor", (0, 0), size=700, n=16, col="b8c8d4"), cue("shake", 0.46, size=9, **{"for": 0.5})] + [cue("spikes", 0.48 + 0.02 * i, "floor", (x, 4), size=z, n=n, behind=i != 1) for i, (x, z, n) in enumerate(((350, 84, 3), (210, 40, 2), (30, 120, 5), (-170, 60, 3), (-360, 100, 4)))], impact=0.50, fx="ward")
    # the hand that hangs there was always going to fall. It lifts first, as a sleeper's does; then all of it lets go at once, down onto the front of them
    s.move("The Hanging Hand", "grasp", 2.4, [
        K(0.12, "io", b=HAND((320, 260), 1)), K(0.34, "io", b=HAND((330, 20), -2, 0.5, turn=-14)), K(0.44, "lin", b=HAND((332, 14), -2.5, 0.6, turn=-18)), K(0.535, "heave", b=HAND((-40, 560), 0, -0.8, bend=UP, turn=40)), K(0.565, "out", b=HAND((-40, 640), 0, -0.9, bend=UP, turn=10)), K(0.60, "snap", b=HAND((-40, 628), 0, -0.8, bend=UP, turn=6)),
        K(0.74, "lin", b=HAND((-40, 632), 0, -0.7, bend=UP, turn=6)), K(0.82, "io", b=HAND((70, 340), 0, -0.4, bend=UP, turn=26)), K(0.97, "io", b=ZERO),
    ], snow(0.14, 0.44, 0.03, 4) + [cue("stamp", 0.55, "floor", (800, 0), size=560, n=18, col="b8c8d4"), cue("shake", 0.55, size=14, **{"for": 0.5}), cue("chips", 0.55, "hand", n=26, hard=1.6, way=[1, -0.8], spread=1.3), cue("cold", 0.555, "hand", size=300, way=[1, -0.2], go=120), send("along", "floor", (880, 0), 0.12, of="ice", hard=1.5), cue("spikes", 0.635, "foe", (0, -6), size=110, n=6)],
        impact=0.63, fx="crush", big=True, edge={"bone": "none"}, over=[0.46, 0.86])
    # there is a fire at the bottom of every one of those holes. She coughs
    s.move("Burning Gust", "gust", 2.2, [
        K(0.18, "io", b=dict(body=1.4, head=3, upperarm=-5), s={"body": [0, -30], "head": [0, 4]}), K(0.30, "lin", b=dict(body=1.5, head=3.5, upperarm=-6), s={"body": [0, -34], "head": [0, 4]}), K(0.36, "in", b=dict(body=-1.7, head=6.5, upperarm=9, forearm=-10), s={"body": [0, 6], "head": [0, -26]}), K(0.45, "io", b=dict(body=0.8, head=2, upperarm=-3, forearm=5), s={"body": [0, -24], "head": [0, 0]}), K(0.51, "in", b=dict(body=-1.4, head=6.5, upperarm=7, forearm=-8), s={"body": [0, 5], "head": [0, -24]}),
        K(0.72, "io", b=dict(body=0.2, head=0, upperarm=0, forearm=0), s={"body": [0, 0], "head": [0, 0]}), K(0.96, "io", b=ZERO, s={"body": [0, 0], "head": [0, 0]}),
    ], snow(0.08, 0.5, 0.05, 3) + [cue("flame", 0.375, "body", (600, 700), till=0.60, every=0.016, size=92, way=[1.4, 0.0], lie=0.8, smoke=0.0), cue("light", 0.39, "body", (880, 700), size=380, e="fire", hard=2.0, **{"for": 0.5}), cue("light", 0.41, "body", (1170, 670), size=340, e="fire", hard=1.8, **{"for": 0.5}), cue("embers", 0.40, "body", (880, 700), till=0.54, every=0.04, n=3, way=[1, -0.3]), cue("embers", 0.38, "body", (600, 690), till=0.58, every=0.02, n=4, way=[1, -0.3]), cue("light", 0.38, "body", (600, 690), size=800, e="fire", hard=2.2, **{"for": 0.5}), cue("smoke", 0.46, "body", (600, 620), till=0.56, every=0.05, size=60, way=[1.2, -1], go=260, **{"for": 0.9}), cue("shake", 0.38, size=9, **{"for": 0.5}),
        cue("chips", 0.37, "body", (1380, 260), n=12, hard=0.6, way=[0, 1]), cue("chips", 0.52, "body", (1380, 260), n=10, hard=0.6, way=[0, 1]), send("jet", "body", (600, 700), 0.36, hard=1.35), cue("flame", 0.605, "foe", (0, -4), size=110)], impact=0.60, fx="quake")
    # a breath from before there was a hold, or a hill. Her head comes up off the floor for it. Everything between goes white
    s.move("Breath of the Old Ice", "old_ice", 3.0, [
        K(0.16, "io", b=dict(body=0.7, head=2)), K(0.40, "io", b=M(HAND((344, 214), 6.5, 1.0)), s={"body": [0, -20], "head": [0, -20]}), K(0.50, "lin", b=M(HAND((346, 210), 6.5, 1.0)), s={"body": [0, -22], "head": [0, -22]}), K(0.60, "io", b=M(HAND((322, 300), 3, 0.0)), s={"body": [0, 0], "head": [0, -8]}), K(0.82, "lin", b=M(HAND((320, 300), 0, -0.2)), s={"body": [0, 3], "head": [0, 0]}), K(0.98, "io", b=ZERO, s={"body": [0, 0], "head": [0, 0]}),
    ], snow(0.18, 0.46, 0.04, 4) + [cue("cold", 0.52, "head", MOUTH, till=0.80, every=0.016, size=130, way=[1, -0.25], go=380, **{"for": 1.7}), send("gust", "head", MOUTH, 0.5, of="cold", hard=1.9, high=150.0), send("along", "floor", (430, 0), 0.5, of="ice", hard=1.0), cue("spikes", 0.715, "foe", (0, -6), size=104, n=6), cue("spikes", 0.73, "foe", (36, -6), size=66, n=4)], impact=0.71, fx="hex_all")
    for c in s.d.values():      # her neck is not drawn: turned more than a hair, the cut edge of it shows (graded so twice, 2026-12-31). What moves her head is the whole of her
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            if "head" in k.get("b", {}): k["b"]["head"] = max(0, min(6.5, k["b"]["head"])) if "head" in k.get("s", {}) else 0      # a little, and only as it is lifted: then nothing shows behind it (tried on the drawing, 2027-01-01)
            if k.get("b", {}).get("body", 0) > 0: k["b"]["body"] = round(k["b"]["body"] * 0.3, 2)      # and turned this way her chin goes into the ice
    return s.d


def firstbreaker():
    """The first miner, grown huge on what he let out. He is in the shaft to the waist and everything he does is getting out of it: hands on the rim, weight on the hands. The pick is a man's tool in
    a giant's fist, held short. Rules here: weight, both hands lean on something before he strikes. Fault to expect: he bobs in the shaft like a cork."""
    s = Ruler("firstbreaker", ("pick",))
    N = lambda t, h, at, way=100, **k: s.to(dict(torso=t, head=h), "n", at, "pick", way, **k)
    HOME = dict(torso=0, head=0, upperarm_f=0, forearm_f=0, hand_f=0, upperarm_n=0, forearm_n=0, hand_n=0)
    Z = {"torso": [0, 0]}
    heat = lambda t, till, e=0.04: [cue("embers", t, "shaft", (430, 770), till=till, every=e, n=4, hard=0.6), cue("smoke", t, "shaft", (400, 740), till=till, every=e * 2, size=150, way=[0.1, -1], go=80)]
    # he bends down into his own shaft and beats on the timbers with an open hand till they come
    s.move("Send Them Down", "call", 2.3, [
        K(0.14, "io", b=s.to(dict(torso=8, head=9), "f", (176, 560))), K(0.20, "in", b=s.to(dict(torso=11, head=14), "f", (160, 716))), K(0.28, "io", b=s.to(dict(torso=9, head=9), "f", (180, 540))), K(0.34, "in", b=s.to(dict(torso=12, head=16), "f", (160, 718))),
        K(0.48, "io", b=s.to(dict(torso=12, head=17), "f", (164, 706)), s={"thralls": [0, 0]}), K(0.60, "io", b=dict(torso=-3, head=-6, upperarm_f=0, forearm_f=0, hand_f=0), s={"thralls": [-20, -64]}), K(0.78, "lin", b=dict(torso=-3, head=-5), s={"thralls": [-22, -66]}), K(0.96, "io", b=HOME, s={"thralls": [0, 0]}),
    ], heat(0.30, 0.66) + [cue("stamp", 0.20, "shaft", (170, 790), size=120, n=5), cue("shards", 0.20, "shaft", (170, 780), n=6, col="6a4e36"), cue("shards", 0.34, "shaft", (170, 780), n=9, col="6a4e36"), cue("chips", 0.34, "shaft", (180, 760), n=6), cue("shake", 0.34, size=4), *[cue("flame", 0.44 + 0.01 * i, "shaft", (300 + 90 * i, 800), till=0.60, every=0.04, size=[120, 170, 130][i], way=[0.1, -1]) for i in range(3)]], impact=0.50, fx="buff")
    # up over his own head in one fist, and down over the edge; the point goes into the stones and what it breaks off goes on
    s.move("Pick Over the Rim", "pick", 1.75, [
        K(0.12, "io", b=N(5, 4, (560, 650), 96)), K(0.23, "lin", b=N(-3, 5, (790, 480), 176)), K(0.34, "io", b=N(-9, 5, (740, 330), -140)), K(0.43, "lin", b=N(-10, 5, (744, 322), -146)), K(0.525, "heave", b=N(17, -3, (252, 640), 62)), K(0.56, "out", b=N(19, -2, (250, 690), 84)),
        K(0.70, "lin", b=N(19, -1, (250, 690), 84)), K(0.76, "snap", b=N(13, 2, (300, 640), 60)), K(0.95, "io", b=HOME),
    ], [cue("chips", 0.16, "forearm_n", (700, 600), till=0.44, every=0.05, n=2, hard=0.3, way=[0, 1]), cue("stamp", 0.545, "floor", (290, 0), size=330, n=14), cue("sparks", 0.545, "pick", (330, 730), n=26, way=[1, -0.8], hard=1.4), cue("shake", 0.545, size=8), send("hurl", "pick", (320, 740), 0.24, col="8b8f96", n=8, high=46.0, big=1.3), send("along", "floor", (300, 0), 0.24, of="dust", hard=1.2)],
        impact=0.625, fx="pierce", edge={"bone": "pick", "from": 0.0}, big=True, back=(0.20, 0.505, "n"))
    # he leans off the hole to let it out. It has been waiting under him: it comes up brown and then red, and goes over the edge toward you
    s.move("Heat Rolls Up", "heat", 2.3, [
        K(0.22, "io", b=N(-11, 8, (566, 640), 100), s={"torso": [-16, -10]}), K(0.34, "lin", b=N(-12, 10, (568, 636), 100), s={"torso": [-18, -12]}), K(0.44, "snap", b=N(-14, -8, (572, 628), 100), s={"torso": [-22, -14]}), K(0.72, "lin", b=N(-14, -6, (572, 628), 100), s={"torso": [-22, -14]}), K(0.95, "io", b=HOME, s=Z),
    ], heat(0.16, 0.42, 0.03) + [*[cue("flame", 0.40 + 0.012 * abs(i - 2), "shaft", (250 + 78 * i, 800), till=0.68, every=0.03, size=[90, 130, 170, 140, 100][i], way=[0.15, -1]) for i in range(5)], cue("smoke", 0.45, "shaft", (330, 730), till=0.70, every=0.022, size=230, way=[1, -0.35], go=180, **{"for": 1.7}), cue("shake", 0.43, size=5, **{"for": 0.5}),
        send("gust", "shaft", (300, 740), 0.40, of="smoke", hard=1.4), send("along", "shaft", (180, 800), 0.40, of="fire", hard=0.8)], impact=0.64, fx="hex_all")
    # a chain with a hook on it goes over all their heads; it finds the one at the back; and he hauls, hand over hand, as he hauled ore
    s.move("Hoist Chain", "hoist", 2.3, [
        K(0.16, "io", b=s.to(dict(torso=-8, head=4), "f", (330, 330))), K(0.22, "lin", b=s.to(dict(torso=-9, head=4), "f", (336, 322))), K(0.30, "snap", b=s.to(dict(torso=11, head=-5), "f", (66, 430))), K(0.42, "lin", b=s.to(dict(torso=11, head=-5), "f", (66, 432))),
        K(0.50, "heave", b=s.to(dict(torso=-10, head=6), "f", (270, 560))), K(0.55, "io", b=s.to(dict(torso=8, head=0), "f", (80, 450))), K(0.63, "heave", b=s.to(dict(torso=-12, head=7), "f", (276, 572))), K(0.68, "io", b=s.to(dict(torso=7, head=0), "f", (84, 456))), K(0.77, "heave", b=s.to(dict(torso=-15, head=8), "f", (284, 584))), K(0.84, "lin", b=s.to(dict(torso=-15, head=8), "f", (284, 584))), K(0.96, "io", b=HOME),
    ], [cue("send", 0.285, "hand_f", (160, 730), what="tether", of="chain", last=True, high=130.0, hold=1.05, home=0.4, **{"for": 0.36}), cue("sparks", 0.42, "foe", (0, -90), n=10), cue("shake", 0.46, size=3)], impact=0.42, fx="melee", edge={"bone": "none"})
    # both hands on the rim, and up: an inch, and an inch, and he holds it
    PUSH = lambda t, h: s.to(dict(torso=t, head=h), "n", (560, 690), "pick", 100)
    s.move("Haul Higher", "haul", 2.2, [
        K(0.14, "io", b=M(PUSH(8, 9), hand_f=0), s={"torso": [0, 14]}), K(0.30, "io", b=PUSH(3, 4), s={"torso": [0, -28]}), K(0.38, "io", b=PUSH(6, 7), s={"torso": [0, -20]}), K(0.52, "io", b=PUSH(-3, -7), s={"torso": [0, -58]}), K(0.80, "lin", b=PUSH(-3, -6), s={"torso": [0, -58]}), K(0.97, "io", b=HOME, s=Z),
    ], heat(0.24, 0.6, 0.05) + [cue("shards", 0.28, "shaft", (180, 780), n=5, col="6a4e36"), cue("chips", 0.30, "torso", (560, 500), till=0.55, every=0.05, n=3, hard=0.4, way=[0, 1]), cue("shake", 0.50, size=4), cue("stamp", 0.52, "floor", (120, 0), size=300, n=8)], impact=0.52, fx="ward")
    # the pick hooked under the ice on the rim and wrenched up; it leaves as splinters, and the hole goes off under them as they fly
    s.move("Frost from the Rim, Fire from Below", "both", 2.0, [
        K(0.18, "io", b=N(6, 5, (540, 650), 46)), K(0.30, "in", b=N(15, 7, (470, 730), 26)), K(0.40, "lin", b=N(15, 7, (474, 726), 24)), K(0.47, "snap", b=N(-10, -12, (372, 560), -12)), K(0.68, "lin", b=N(-9, -11, (372, 562), -12)), K(0.95, "io", b=HOME),
    ], [cue("chips", 0.42, "shaft", (290, 740), n=26, hard=1.6, way=[0.8, -1], spread=0.9), cue("cold", 0.42, "shaft", (290, 740), size=260, way=[0.6, -1]), send("frost", "shaft", (280, 730), 0.28, hard=1.2, n=7, high=-70.0), *[cue("flame", 0.49 + 0.01 * abs(i - 1), "shaft", (280 + 100 * i, 800), till=0.62, every=0.03, size=[110, 160, 120][i], way=[0.3, -1]) for i in range(3)], cue("shake", 0.46, size=7), cue("flame", 0.64, "foe", (0, 4), size=140), cue("flame", 0.655, "foe", (-30, 3), size=90), cue("embers", 0.64, "foe", (0, -10), n=18)],
        impact=0.62, fx="pierce", big=True, edge={"bone": "none"})
    # all of him. For one moment he is out to the hips and as tall as the headframe; and both fists come down on the rim, and he goes back
    UP = s.to(N(-10, -9, (700, 250), -130), "f", (120, 300))
    DOWN = s.to(N(20, 6, (400, 716), 70), "f", (118, 706))
    s.move("Out of the Shaft", "rise", 2.5, [
        K(0.14, "io", b=s.to(N(9, 10, (560, 690), 100), "f", (166, 700)), s={"torso": [0, 34]}), K(0.20, "lin", b=s.to(N(9, 10, (560, 690), 100), "f", (166, 700)), s={"torso": [0, 38]}), K(0.37, "io", b=UP, s={"torso": [0, -62]}), K(0.46, "lin", b=UP, s={"torso": [0, -66]}), K(0.545, "heave", b=DOWN, s={"torso": [16, -4]}), K(0.57, "out", b=M(DOWN, torso=22, head=8), s={"torso": [18, 10]}),
        K(0.74, "lin", b=M(DOWN, torso=22, head=5), s={"torso": [18, 10]}), K(0.96, "io", b=HOME, s=Z),
    ], heat(0.10, 0.50, 0.025) + [*[cue("flame", 0.28 + 0.01 * abs(i - 2), "shaft", (250 + 90 * i, 810), till=0.50, every=0.03, size=[90, 120, 150, 125, 95][i], way=[0.1, -1]) for i in range(5)], cue("shards", 0.32, "shaft", (300, 780), n=12, col="6a4e36", hard=1.4), cue("chips", 0.36, "torso", (560, 480), n=16, hard=1.0), cue("stamp", 0.55, "floor", (240, 0), size=520, n=20), cue("shards", 0.55, "shaft", (200, 780), n=16, col="6a4e36", hard=1.6), cue("shake", 0.55, size=14, **{"for": 0.55}),
        send("along", "floor", (300, 0), 0.34, of="fire", hard=1.2), cue("flame", 0.70, "foe", (0, 4), size=120), cue("embers", 0.70, "foe", (0, -10), n=14)], impact=0.69, fx="quake", back=(0.24, 0.49, "n"))
    for c in s.d.values():      # his fire is in the shaft: the near timbers hide the foot of it
        for q in c.get("cues", []) if isinstance(c, dict) else []:
            if q.get("on") == "shaft" and q["do"] == "flame": q["behind"] = True; q["at"] = [q["at"][0], 700]; q["size"] = round(q["size"] * 2.3)
            if q.get("on") == "shaft" and q["do"] == "embers": q["at"] = [q["at"][0], 690]
            if q.get("on") == "shaft" and q["do"] == "flame": q["smoke"] = 0.2
    return s.d


# ================================================================== the Foundry
def anvil_titan():
    """A machine for one blow. It lifts, it stops, it drops, at the pace it was built to; when it is angry it does the same thing, faster. Iron does not bend: everything turns at a joint, starts late and
    stops dead. The left hand leaves the anvil only so as not to be struck. Rules here: weight, the hammer's face lands on the anvil. Fault to expect: the hammer through the anvil or beside it."""
    s = Ruler("anvil_titan", runs=False, free_elbows=["forearm_n"])
    T = lambda t, h, at, way, **k: s.to(dict(torso=t, head=h), "n", at, "hammer", way + 22.7, **k)      # (its far end is a corner of the head: the haft lies 22.7 degrees off it)
    HOME = dict(torso=0, head=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0, spike=0)
    HIT = lambda n, t, hard=1.2, big=0: [cue("sparks", t, "floor", (276, -436), n=n, way=[0.8, -1], hard=hard), cue("sparks", t, "floor", (290, -436), n=n // 2, way=[-0.3, -1], hard=hard), cue("light", t, "floor", (276, -440), size=700, e="fire", hard=hard * 1.6, **{"for": 0.25}), cue("shake", t, size=3 + 4 * hard)]
    OUTW = 1.0 if foe_elbow("anvil_titan", "n") < 0 else -1.0      # brought down in front, the elbow is behind and below, not across its face
    FREE = dict(upperarm_f=-26, forearm_f=-30, hand_f=0)      # the other hand is out of the way
    LAID = lambda t, h, up=0, way=0: M(T(t, h, (424, 712 - up), way, bend=OUTW), FREE)      # the haft level, its face flat on the iron
    TOP = lambda t, h, x=560, y=16, way=-150: T(t, h, (x, y), way)      # straight up
    OVER = lambda t, h: M(T(t, h, (90, 330), -60, bend=OUTW), FREE)      # on its way over
    INFRONT = lambda a, b: [[a, b, {"@hammer": 12.5, "@hand_n": 12.7, "@forearm_n": 12.6}]]
    # tap. tap. It is finding the place
    s.move("Tap the Anvil", "tap", 1.8, [
        K(0.14, "io", b=M(TOP(2, 5, 480, 40, -100), FREE)), K(0.22, "io", b=OVER(4, 7)), K(0.29, "in", b=LAID(9, 9)), K(0.33, "out", b=LAID(8, 8, 60, -14)), K(0.43, "io", b=M(T(3, 7, (152, 436), -62, bend=OUTW), FREE)), K(0.48, "lin", b=M(T(3, 7, (150, 430), -64, bend=OUTW), FREE)), K(0.555, "in", b=LAID(11, 8)), K(0.66, "lin", b=LAID(11, -4)), K(0.76, "io", b=OVER(4, 0)), K(0.86, "io", b=TOP(0, 2, 520, 30, -130)), K(0.96, "io", b=HOME),
    ], HIT(10, 0.29, 0.8) + HIT(20, 0.555, 1.1) + [cue("arc", 0.56, "floor", (276, -436), to=[440, -300], to_on="floor"), send("lightning", "floor", (276, -436), 0.06, hard=0.8)], impact=0.61, fx="crush", edge={"bone": "none"}, z=INFRONT(0.17, 0.82), top=0.43)
    # everything it has. The arm goes up past where it was made to go, stays, and all of it comes down after the hammer
    s.move("The Full Blow", "full_blow", 2.2, [
        K(0.10, "io", b=T(5, 6, (610, 250), 176)), K(0.30, "io", b=M(T(-13, 6, (690, 70), -160), FREE)), K(0.36, "lin", b=M(T(-13, 6, (690, 70), -162), FREE)), K(0.42, "io", b=M(T(-17, 8, (710, 52), 176), FREE)), K(0.485, "lin", b=M(T(-17, 8, (710, 52), 174), FREE)), K(0.515, "in", b=M(TOP(-6, 4, 430, 0, -110), FREE)), K(0.54, "lin", b=OVER(9, 0)), K(0.565, "lin", b=LAID(17, -2)), K(0.585, "out", b=LAID(19, 3)),
        K(0.605, "snap", b=LAID(14, -2, 20, -5)), K(0.71, "lin", b=LAID(16, -3, 8, -2)), K(0.80, "io", b=OVER(5, 0)), K(0.88, "io", b=TOP(0, 2, 520, 30, -130)), K(0.97, "io", b=HOME),
    ], [cue("arc", 0.30, "spike", (490, -30), till=0.50, every=0.045, to=[560, 200], to_on="spike", **{"for": 0.08})] + HIT(60, 0.565, 1.9) + [cue("stamp", 0.565, "floor", (260, 0), size=560, n=18), cue("shake", 0.56, size=14, **{"for": 0.5}), send("lightning", "floor", (276, -436), 0.05, hard=1.5), send("fire", "floor", (276, -436), 0.20, hard=1.2)],
        impact=0.65, fx="crush", big=True, edge={"bone": "hammer", "from": 0.6}, z=INFRONT(0.515, 0.84))
    # head down, the hammer stood on its face before it, the other arm folded over: now it is the anvil
    s.move("Become the Anvil", "anvil", 2.0, [
        K(0.12, "io", b=s.to(TOP(0, 4, 470, 30, -110), "f", (190, 640))), K(0.23, "io", b=s.to(T(4, 6, (120, 420), -40, bend=OUTW), "f", (200, 620))), K(0.36, "in", b=s.to(T(5, 15, (176, 530), 90, bend=OUTW), "f", (206, 486))), K(0.40, "snap", b=s.to(T(4, 14, (176, 526), 90, bend=OUTW), "f", (206, 482))), K(0.74, "lin", b=s.to(T(5, 15, (176, 529), 90, bend=OUTW), "f", (206, 485))),
        K(0.82, "io", b=T(4, 4, (110, 400), -50, bend=OUTW)), K(0.89, "io", b=TOP(0, 2, 510, 30, -130)), K(0.97, "io", b=HOME),
    ], [cue("sparks", 0.36, "torso", (330, 560), n=18, way=[1, -0.6]), cue("shake", 0.36, size=6), cue("steam", 0.37, "torso", (560, 640), size=210, way=[-1, -0.3], go=140), cue("steam", 0.37, "torso", (270, 640), size=190, way=[1, -0.2], go=140), cue("dust", 0.37, "floor", size=460), cue("steam", 0.52, "torso", (500, 470), size=110, way=[0, -1])], impact=0.37, fx="ward", z=[INFRONT(0.17, 0.85)[0], [0.16, 0.80, {"@forearm_f": 12.3, "@hand_f": 12.4}]])
    # the fist on its own breast, twice, the door in its belly drops, and the fire that drives it is let out
    CH = lambda t, h, x, y: s.to(dict(torso=t, head=h), "f", (x, y))
    s.move("Plasma Furnace", "furnace", 2.4, [
        K(0.12, "io", b=CH(-3, 2, 210, 600)), K(0.17, "in", b=CH(0, 4, 296, 610)), K(0.22, "io", b=CH(-4, 2, 206, 596)), K(0.27, "in", b=CH(1, 5, 298, 612)), K(0.40, "io", b=CH(-11, -5, 96, 560)), K(0.48, "lin", b=CH(-12, -6, 92, 556)), K(0.53, "snap", b=CH(-7, 4, 76, 540)), K(0.76, "lin", b=CH(-8, 3, 78, 544)), K(0.95, "io", b=HOME),
    ], [cue("sparks", 0.17, "torso", (330, 640), n=8, way=[1, 0]), cue("sparks", 0.27, "torso", (330, 640), n=12, way=[1, 0]), cue("shake", 0.17, size=2.5), cue("shake", 0.27, size=4), *[cue("flame", t0 + 0.006 * i, "torso", (372 - 8 * i, 742 + 17 * i), till=t1, every=0.026, size=z, lie=0.85, way=[1.0, 0.0], smoke=0.0) for t0, t1, z in ((0.28, 0.37, 24), (0.37, 0.45, 38), (0.45, 0.52, 54), (0.52, 0.72, 84), (0.72, 0.80, 40)) for i in range(3)], cue("light", 0.34, "torso", (360, 750), till=0.52, every=0.05, size=420, e="fire", hard=1.2), cue("light", 0.52, "torso", (320, 750), size=700, e="fire", hard=2.4, **{"for": 0.4}), cue("embers", 0.52, "torso", (330, 755), n=26, hard=1.3, way=[1, -0.2]), cue("arc", 0.34, "spike", (490, -30), till=0.7, every=0.05, to=[390, 700], to_on="torso"),
        cue("shake", 0.52, size=8, **{"for": 0.6}), send("jet", "torso", (340, 756), 0.32, hard=1.15), send("lightning", "torso", (350, 750), 0.10, hard=1.0)], impact=0.66, fx="quake", z=[[0.06, 0.34, {"@forearm_f": 12.3, "@hand_f": 12.4}]])
    # a rivet, held on the iron between two fingers; one blow from the side; it is across the room before the sound is
    s.move("Rivet", "rivet", 1.8, [
        K(0.12, "io", b=s.to(TOP(1, 6, 480, 30, -110), "f", (122, 786))), K(0.22, "io", b=s.to(T(4, 9, (130, 420), -40, bend=OUTW), "f", (122, 786))), K(0.36, "io", b=s.to(T(-5, 9, (150, 250), -66, bend=OUTW), "f", (122, 780))), K(0.43, "lin", b=s.to(T(-6, 9, (154, 242), -68, bend=OUTW), "f", (122, 780))), K(0.50, "in", b=s.to(T(9, -4, (424, 712), 0, bend=OUTW), "f", (70, 740))), K(0.54, "out", b=s.to(T(13, -6, (424, 700), -3, bend=OUTW), "f", (50, 690))),
        K(0.66, "lin", b=s.to(T(13, -6, (424, 702), -3, bend=OUTW), "f", (50, 690))), K(0.76, "io", b=T(4, 0, (110, 400), -50, bend=OUTW)), K(0.86, "io", b=TOP(0, 2, 510, 30, -130)), K(0.97, "io", b=HOME),
    ], HIT(24, 0.50, 1.3) + [send("hurl", "floor", (284, -446), 0.12, col="ff8a30", hot=True, n=1, high=90.0, big=1.3, last=True), cue("sparks", 0.57, "foe", (0, -100), n=20), cue("embers", 0.51, "floor", (330, -440), n=14, way=[1, -0.2], hard=1.2)], impact=0.575, fx="pierce", big=True, edge={"bone": "none"}, z=INFRONT(0.17, 0.82))
    # the beat it was made for, too fast for it. Three; it does not lift as high, it does not stop, and each of them goes into you
    ks, cs = [], []
    for i, (a, b) in enumerate(((0.16, 0.23), (0.34, 0.40), (0.49, 0.56))):
        ks += [K(a, "io", b=M(T(-3 - 4 * i, 4, (110 + 14 * i, 310 - 34 * i), -62 - 3 * i, bend=OUTW), FREE)), K(b, "in", b=LAID(8 + 4 * i, 2)), K(b + 0.02, "snap", b=LAID(7 + 3 * i, 1, 50, -12))]
        cs += HIT(18 + 12 * i, b, 1.1 + 0.25 * i) + [cue("arc", b, "floor", (276, -436), to=[420, -700], to_on="floor"), dict(send("lightning", "floor", (276, -436), 0.05, hard=0.9 + 0.3 * i), **{"with": b + 0.045})]
    s.move("Every Blow Is Plasma", "plasma", 2.3, [K(0.08, "io", b=M(TOP(0, 4, 470, 16, -110), FREE))] + ks + [K(0.72, "lin", b=LAID(14, 0, 12, -3)), K(0.80, "io", b=OVER(5, 0)), K(0.88, "io", b=TOP(0, 2, 510, 30, -130)), K(0.97, "io", b=HOME)], cs + [cue("stamp", 0.565, "floor", (250, 0), size=420, n=12)], impact=0.605, hits=[0.275, 0.445, 0.605], fx="crush", big=True, edge={"bone": "none"}, top=0.16, z=INFRONT(0.11, 0.84))
    return s.d


def crucible():
    """It hangs, and it is full. Nothing about it is quick: it is tipped by three dead men on a bar and it comes back by itself. All its harm is what it spills. Rules here: hang from the chains, what is
    molten falls. Fault to expect: the pot turns like a wheel instead of swinging on its chains. The men go with the bar and their legs swing late."""
    s = Ruler("crucible", auto_dyn=False)
    P = lambda sw, pot, bar=0, legs=0, **k: dict(swing=sw, pot=pot, pour=round(-0.9 * (sw + pot), 1), bar=bar, legs_1=legs, legs_2=round(legs * 1.15, 1), legs_3=round(legs * 0.9, 1), **k)
    Z = P(0, 0, 0, 0, pourer_1=0, pourer_2=0, pourer_3=0)
    SPOUT = (570, 850)
    HUNG = lambda a, b, c: dict(pourer_1=a, pourer_2=b, pourer_3=c)      # the men hang from their hands: as the bar goes up they turn back under it, a beat after each other
    def stream(t0, t1, dur, stands): return cue("pour", t0, "pot", (606, 866), size=56, way=[0, 0], into=[640, 1096], stands=stands, **{"for": round((t1 - t0) * dur / s.r, 3)})      # in place of the drawn stream while that is hidden: the same metal, and it thins and falls away, it is not switched off
    lips = lambda t, till, every=0.04, n=3: cue("embers", t, "pot", SPOUT, till=till, every=every, n=n, hard=0.5, way=[0.2, -0.3])
    # the three of them let go of the ground together and hang on the bar: it tips, it goes over, and a wave of bronze is on the floor
    s.move("Wave of Bronze", "pour", 2.4, [
        K(0.16, "io", b=P(4.5, -8, 2, -9)), K(0.23, "lin", b=P(4.8, -9, 2, -10)), K(0.37, "in", b=P(-6, 27, -3, 8, **HUNG(6, 9, 4))), K(0.42, "out", b=P(-7, 36, -4, 2, **HUNG(-16, -11, -20))), K(0.48, "io", b=P(-7, 36, -4, -8, **HUNG(-28, -25, -30))), K(0.56, "lin", b=P(-6, 34, -4, 2, **HUNG(-22, -25, -21))), K(0.72, "io", b=P(4, -2, 1, -8, **HUNG(5, 2, 7))), K(0.86, "io", b=P(-1.6, 1, 0, 4, **HUNG(0, 0, 0))), K(0.98, "io", b=Z),
    ], [lips(0.05, 0.3), stream(0.24, 0.30, 2.4, "start"), stream(0.74, 0.84, 2.4, "end"), cue("pour", 0.33, "pot", (372, 800), size=150, way=[0.7, 0], **{"for": 0.62}), cue("light", 0.37, "pot", (400, 860), size=900, e="fire", hard=2.2, **{"for": 0.9}), send("flood", "floor", (210, 0), 0.44, size=250), cue("embers", 0.36, "pot", (440, 850), till=0.60, every=0.02, n=7, hard=1.0, way=[1, -0.2]), cue("stamp", 0.41, "floor", (260, 0), size=420, n=6), cue("embers", 0.41, "floor", (280, -20), n=50, hard=1.5, way=[0.8, -1]),
        cue("shake", 0.41, size=7, **{"for": 0.5}), cue("smoke", 0.44, "floor", (330, -40), till=0.62, every=0.06, size=130, go=90), cue("embers", 0.59, "foe", (0, -20), n=16), cue("flame", 0.60, "foe", (0, -6), size=80)], impact=0.59, fx="crush", big=True, edge={"bone": "none"}, hide=[[0.24, 0.84, ["05_pour"]]])
    # the ladle that hangs from its lip is dipped, comes up full, and is flung the length of the room
    s.move("Skimming Rod", "rod", 1.9, [
        K(0.18, "io", b=P(2.4, -9, 2, -8, bucket=-12, ladle=30)), K(0.27, "io", b=P(4.2, -10, 5, -9, bucket=-14, ladle=45)), K(0.32, "lin", b=P(4.4, -11, 5, -9, bucket=-16, ladle=45)), K(0.42, "in", b=P(-6, 17, -5, 13, bucket=24, ladle=-82)), K(0.47, "out", b=P(-7.0, 13, -5, 10, bucket=34, ladle=-108)), K(0.62, "io", b=P(2.4, -4, 1, -8, bucket=-14, ladle=24)), K(0.78, "io", b=P(-1.2, 2, 0, 4, bucket=8, ladle=-12)), K(0.97, "io", b=dict(Z, bucket=0, ladle=0)),
    ], [lips(0.18, 0.5), cue("embers", 0.27, "ladle", (24, 740), till=0.34, every=0.02, n=6, hard=0.7, way=[0, -1]), cue("light", 0.28, "ladle", (24, 740), size=420, e="fire", hard=1.6), cue("cup", 0.25, "ladle", (24, 716), size=84, **{"for": 0.50}), stream(0.10, 0.16, 1.9, "start"), stream(0.80, 0.92, 1.9, "end"), cue("beads", 0.33, "ladle", (24, 764), size=9, n=8, **{"for": 0.34}), cue("embers", 0.42, "ladle", (24, 740), n=24, hard=1.2, way=[1, -0.8]), cue("light", 0.42, "ladle", (24, 740), size=600, e="fire", hard=2.0), send("molten", "ladle", (24, 730), 0.38, size=66, high=150.0, last=True), cue("dust", 0.625, "foe", (0, 0), size=150), cue("embers", 0.63, "foe", (0, -80), n=20)], impact=0.625, fx="crush", edge={"bone": "none"}, hide=[[0.10, 0.92, ["05_pour"]]])
    # it swings. That is all; but it is as big as a house, and you may not come near it
    s.move("Swing on the Chains", "rock", 2.6, [K(0.14, "io", b=P(5.0, -5, 0, -10)), K(0.32, "io", b=P(-7.4, 7, 0, 14)), K(0.50, "io", b=P(6.2, -6, 0, -12)), K(0.68, "io", b=P(-3.8, 4, 0, 8)), K(0.84, "io", b=P(1.6, -2, 0, -4)), K(0.98, "io", b=Z)],
        [cue("sparks", 0.30, "chains", (500, 20), n=12, way=[0, 1]), cue("sparks", 0.48, "chains", (500, 20), n=12, way=[0, 1]), cue("embers", 0.30, "pot", SPOUT, n=16, way=[1, -0.4]), cue("embers", 0.48, "pot", SPOUT, n=16, way=[-1, -0.4]), cue("shake", 0.32, size=3), cue("shake", 0.50, size=3), stream(0.06, 0.96, 2.6, "both")], impact=0.34, fx="ward", hide=[[0.06, 0.96, ["05_pour"]]])
    # the pot jumps on its hooks, three times, and what runs down the stream is not only bronze
    s.move("Sparks Down the Stream", "sparks", 2.0, [k for i in range(3) for k in (K(0.12 + 0.13 * i, "io", b=P(0.8, -5 - 2 * i, 1, -6 - 4 * i), s={"swing": [0, -34 - 14 * i]}), K(0.16 + 0.13 * i, "in", b=P(-0.9, 7 + 3 * i, -1, 16 + 6 * i), s={"swing": [0, 24 + 12 * i]}), K(0.20 + 0.13 * i, "out", b=P(0.2, 1, 0, 4), s={"swing": [0, 0]}))] + [K(0.62, "io", b=P(-0.3, 2, 0, 3)), K(0.95, "io", b=Z)],
        [cue("arc", 0.17, "pour", (620, 900), till=0.56, every=0.035, to=[640, 1090], to_on="pour"), cue("sparks", 0.17, "pour", (640, 1090), till=0.58, every=0.045, n=12, way=[0.6, -1], hard=1.3), cue("embers", 0.30, "pour", (640, 1090), till=0.58, every=0.03, n=6, hard=1.2, way=[0.7, -1]), cue("shake", 0.43, size=5), send("lightning", "pour", (630, 1090), 0.08, hard=0.9)],
        impact=0.56, fx="crush", edge={"bone": "none"}, top=0.12)
    # the storm that fused its chains is still in them. It wakes at the top and comes down link by link
    s.move("The Fused Chains Spark", "chains", 2.2, [K(round(0.10 + 0.035 * i, 3), "lin", b=P((0.55 if i % 2 else -0.55) * (1 + i / 8), (1.7 if i % 2 else -1.7) * (1 + i / 8), 0, (14 if i % 2 else 9) * min(1, i / 4)), s={"swing": [0, (5 if i % 2 else -5) * (1 + i / 12)]}) for i in range(13)] + [K(0.60, "snap", b=P(-2.0, 12, -4, 18), s={"swing": [0, 26]}), K(0.76, "io", b=P(0.6, -2, 0, -5), s={"swing": [0, 0]}), K(0.96, "io", b=Z)],
        [cue("arc", 0.08, "chains", (500, -520), till=0.60, every=0.03, to=[530, 300], to_on="chains"), cue("arc", 0.30, "pot", (530, 300), till=0.64, every=0.035, to=[300, 640], to_on="pot"), cue("arc", 0.36, "pot", (540, 400), till=0.64, every=0.05, to=[1000, 380], to_on="pot"), cue("sparks", 0.40, "pot", (520, 420), till=0.6, every=0.06, n=10), cue("shake", 0.58, size=6), send("lightning", "pot", (250, 640), 0.08, hard=1.3)], impact=0.62, fx="hex_all", top=0.135)
    # under it stands the bell it is casting, and it is let down on that, once. It is not finished; it does not sound right
    s.move("The Bell Rings", "bell", 2.4, [
        K(0.18, "io", b=P(0.5, -3, 0, -5), s={"swing": [0, -120]}), K(0.30, "lin", b=P(0.5, -3, 0, -5), s={"swing": [0, -128]}), K(0.37, "in", b=P(-0.2, 3, -1, 6), s={"swing": [0, 150]}), K(0.41, "out", b=P(0, -1, 0, 8), s={"swing": [0, 122]}), K(0.54, "io", b=P(-0.3, 2, 0, -6), s={"swing": [0, 0]}), K(0.70, "io", b=P(0.2, -1, 0, 4)), K(0.96, "io", b=Z, s={"swing": [0, 0]}),
    ], [cue("stamp", 0.37, "floor", (40, 0), size=620, n=16), cue("sparks", 0.37, "pour", (640, 1080), n=50, way=[0, -1], hard=1.7), cue("embers", 0.37, "floor", (30, -200), n=40, hard=1.5, way=[0, -1]), cue("shake", 0.37, size=12, **{"for": 0.8}), cue("dust", 0.46, "floor", (0, 0), size=820), cue("dust", 0.56, "floor", (0, 0), size=1000), stream(0.10, 0.16, 2.4, "start"), stream(0.54, 0.62, 2.4, "end"), send("clang", "floor", (60, -330), 0.34, hard=1.3)], impact=0.56, fx="hex_all", hide=[[0.10, 0.62, ["05_pour"]]])
    return s.d


def storm_catcher():
    """He caught it. He has had hold of it since, and it has had hold of him: his arms are up because the cables go up, and he cannot let go and will not. All of it passes through his back. Rules here:
    the hands stay on the cables in all moves but one; the head is thrown about by what comes through. Fault to expect: cables that float off their hooks."""
    s = Ruler("storm_catcher", runs=False)
    HN, HF, TOPN, TOPF = (935, 203), (125, 218), (795, -131), (270, -130)
    import math
    s.d["tether"] = {"cable_f": {"to": "root", "end": [270, -130]}, "cable_n": {"to": "root", "end": [795, -131]}}
    def held(b, dn=0, df=0):
        """Both hands on the cables, pulled down by so many px along them; the cables themselves stay where they hang."""
        o = dict(b)
        for side, at, top, d in (("n", HN, TOPN, dn), ("f", HF, TOPF, df)):
            L = math.dist(at, top); g = (at[0] + (at[0] - top[0]) / L * d, at[1] + (at[1] - top[1]) / L * d)
            o = s.to(o, side, g, turn=0)
        return o
    Z = dict(torso=0, head=0, jaw=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0, coat=0, tube=0)
    B = lambda t, h, j=0, dn=0, df=0, **k: dict(held(dict(torso=t, head=h, jaw=j), dn, df), **k)
    def run(t, side="f", secs=0.10, n=6):
        """One spark that comes down the cable from the hook to the fist: a short thin piece of lightning, each a step lower than the last."""
        at, top = (HF, TOPF) if side == "f" else (HN, TOPN); P = lambda u: [round(top[0] + (at[0] - top[0]) * u), round(top[1] + (at[1] - top[1]) * u)]
        return [cue("arc", round(t + secs * i / n, 3), "root", tuple(P(i / n)), to=P((i + 1.2) / n), to_on="root", w=0.9, **{"for": 0.07}) for i in range(n)]
    down = lambda t, till, e=0.03: [q for i in range(int((till - t) / 0.11)) for q in run(t + 0.11 * i, "f" if i % 2 == 0 else "n")]
    through = lambda t, till, e=0.04: [cue("arc", t, "hand_f", (125, 218), till=till, every=e, to=[480, 590], to_on="torso"), cue("arc", t, "hand_n", (935, 203), till=till, every=e, to=[500, 590], to_on="torso")]
    # it draws itself on him, from the breast outward, like frost on a window; and what is drawn on him is drawn on one of you
    s.move("Fern the Skin", "fern", 1.9, [
        K(0.10, "snap", b=B(-3, -7, 12)), K(0.16, "snap", b=B(2, 6, 4)), K(0.22, "snap", b=B(-3, -8, 14)), K(0.34, "io", b=B(6, 15, 2, 1, 1)), K(0.44, "lin", b=B(6, 16, 2, 1, 1)), K(0.50, "snap", b=B(-5, -12, 20, -1, -1)), K(0.66, "lin", b=B(-5, -11, 18, -1, -1)), K(0.94, "io", b=Z),
    ], [*[cue("arc", round(0.08 + 0.045 * i, 3), "torso", (490, 600), to=[490 + round((60 + 22 * i) * math.cos(1.9 * i)), 640 + round((70 + 24 * i) * math.sin(1.9 * i))], to_on="torso", w=0.8, **{"for": 0.5}) for i in range(9)], send("lightning", "torso", (480, 590), 0.06, hard=0.9), cue("shake", 0.50, size=3)], impact=0.54, fx="hex")
    # feet against the spire, and he hauls: his whole back, his knees, his teeth; and it comes, all of it at once, down both arms and out of him
    s.move("Heave on the Cables", "heave", 2.4, [
        K(0.14, "io", pel=[4, -10], b=B(-5, -8, 6, -1, -1)), K(0.36, "io", pel=[-6, 12], b=B(7, 17, 2, 2, 2)), K(0.46, "lin", pel=[-7, 14], b=B(8, 19, 1, 2, 2)), K(0.50, "snap", pel=[0, -6], b=B(-8, -20, 26, -1, -1)), K(0.53, "snap", b=B(-3, -10, 18, -1, -1)), K(0.56, "snap", b=B(-9, -20, 28, -1, -1)), K(0.70, "lin", pel=[0, -6], b=B(-8, -18, 26, -1, -1)), K(0.94, "io", pel=[0, 0], b=Z),
    ], down(0.22, 0.60) + through(0.44, 0.64) + [cue("shake", 0.50, size=11, **{"for": 0.5}), cue("light", 0.49, "torso", (500, 400), size=1100, e="lightning", hard=3.2, **{"for": 0.4}), send("lightning", "torso", (480, 590), 0.06, hard=1.4), cue("stamp", 0.50, "floor", (0, 0), size=420, n=8), cue("smoke", 0.54, "torso", (560, 640), till=0.64, every=0.05, size=70, go=60)], impact=0.56, fx="quake", plant=True)
    # one cable shaken like a rein. You can see it come down
    s.move("Spark Down the Cable", "spark", 1.7, [
        K(0.18, "io", b=B(-4, 5, 0, 0, -4)), K(0.28, "lin", b=B(-4, 5, 0, 0, -4)), K(0.35, "snap", b=B(6, 9, 4, 0, 10)), K(0.46, "io", b=B(3, 2, 0, 0, 8)), K(0.53, "snap", b=B(7, -9, 18, 0, 8)), K(0.68, "lin", b=B(6, -8, 15, 0, 7)), K(0.94, "io", b=Z),
    ], run(0.30, "f", 0.18, 8) + run(0.34, "f", 0.15, 8) + [cue("light", 0.50, "hand_f", size=700, e="lightning", hard=2.4), send("lightning", "hand_f", (125, 218), 0.06, hard=1.5, last=True), cue("shake", 0.55, size=5)],
        impact=0.57, fx="pierce", big=True, edge={"bone": "none"})
    # he lets his weight go into the straps, and it goes to ground down him: heels, iron, floor
    s.move("Lean Back", "lean", 2.1, [
        K(0.24, "io", pel=[-10, 3], lean=-1, b=B(-8, -13, 5, 1, 1)), K(0.34, "lin", pel=[-12, 4], lean=-1, b=B(-9, -15, 6, 1, 1)), K(0.42, "io", pel=[-12, 4], b=B(-8, -8, 0, 1, 1)), K(0.78, "lin", pel=[-12, 4], b=B(-8, -7, 0, 1, 1)), K(0.96, "io", pel=[0, 0], lean=0, b=Z),
    ], down(0.16, 0.5, 0.05) + [cue("arc", 0.30, "torso", (520, 700), till=0.72, every=0.04, to=[300, 1420], to_on="root"), cue("arc", 0.33, "torso", (540, 720), till=0.72, every=0.05, to=[640, 1430], to_on="root"), cue("sparks", 0.36, "floor", (190, -30), till=0.7, every=0.09, n=5, hard=0.5), cue("sparks", 0.38, "floor", (-140, -30), till=0.7, every=0.09, n=5, hard=0.5)], impact=0.38, fx="ward", plant=True)
    # the note they give when the storm is directly over it: his mouth opens and it comes out of there too
    s.move("The Cables Sing", "sing", 2.3, [K(0.16, "io", b=B(-6, -16, 10))] + [K(round(0.20 + 0.022 * i, 3), "lin", b=B(-7 + (0.7 if i % 2 else -0.7), -19 + (1.6 if i % 2 else -1.6), 26 + (3 if i % 2 else -3), 3 if i % 2 else -3, -3 if i % 2 else 3)) for i in range(21)] + [K(0.76, "io", b=B(2, 6, 4)), K(0.95, "io", b=Z)],
        [cue("arc", 0.18, "hand_f", (125, 218), till=0.64, every=0.035, to=[935, 203], to_on="hand_n"), cue("arc", 0.26, "head", (480, 390), till=0.64, every=0.05, to=[560, 120], to_on="root"), cue("shake", 0.30, size=3, **{"for": 0.9})] + down(0.2, 0.62, 0.05) + [send("lightning", "head", (470, 390), 0.08, hard=1.1)], impact=0.58, fx="hex_all", top=0.16)
    # his hands open. The cables come off their hooks with him, and for as long as he can stand it he has the storm by two tails
    WH = s.to(s.to(dict(torso=17, head=-10, jaw=26), "f", (16, 690)), "n", (92, 470))
    s.move("He Lets Go", "let_go", 3.0, [
        K(0.12, "snap", b=B(-6, -12, 14)), K(0.17, "snap", b=B(4, 8, 4)), K(0.22, "snap", b=B(-7, -14, 18)), K(0.36, "io", pel=[-8, -4], b=B(-13, -18, 26, -26, -26)), K(0.45, "lin", pel=[-8, -4], b=B(-14, -20, 28, -28, -28)), K(0.54, "in", pel=[14, 26], lean=3, b=dict(WH, cable_f=96, cable_n=-50)), K(0.58, "out", pel=[16, 32], lean=3, b=dict(WH, cable_f=168, cable_n=14)),
        K(0.70, "lin", pel=[16, 32], lean=3, b=dict(WH, cable_f=150, cable_n=0)), K(0.86, "io", pel=[0, 4], lean=0, b=dict(B(-4, 4, 6), cable_f=12, cable_n=5)), K(0.97, "io", pel=[0, 0], b=dict(Z, cable_f=0, cable_n=0)),
    ], down(0.10, 0.40, 0.03) + [cue("light", 0.44, "torso", (500, 300), size=1400, e="lightning", hard=4.0, **{"for": 0.5}), cue("arc", 0.53, "hand_f", till=0.72, every=0.07, to=[60, -30], to_on="floor", w=1.2), cue("arc", 0.56, "hand_n", till=0.72, every=0.07, to=[240, -20], to_on="floor", w=1.2), cue("stamp", 0.565, "floor", (200, 0), size=480, n=14), cue("shake", 0.56, size=14, **{"for": 0.6}), send("lightning", "hand_f", None, 0.06, hard=1.7), send("along", "floor", (240, 0), 0.22, of="fire", hard=0.8)],
        impact=0.62, fx="quake", plant=True, loose=[0.46, 0.96])
    return s.d


# ================================================================== the Bathhouse
def simmering_matron():
    """She is hot, comfortable and not to be hurried. All her weight is in the water and she uses the water as other women use their hands. A sigh before everything. Rules here: weight, water that is hot
    steams wherever it goes, flesh comes to rest late. Fault to expect: arms that lift off the rim like wood."""
    s = Ruler("simmering_matron")
    Z = dict(torso=0, head=0, veil=0, pendant=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0)
    b = lambda t, h, v=0: dict(torso=t, head=h, veil=v)
    BACK = {"body": [0, 0], "steam_front": [0, 0], "steam_back": [0, 0]}
    steam = lambda t, till, e=0.05, size=170, at=(470, 690): cue("steam", t, "pool", at, till=till, every=e, size=size, way=[0.1, -1], go=90, behind=True, **{"for": 1.6})
    # an arm goes back along the rim till the water has followed it to that side; then she brings the whole bath forward with the flat of it
    s.move("Scalding Wave", "wave", 2.0, [
        K(0.18, "io", b=s.to(b(-6, -3, 3), "n", (846, 660))), K(0.32, "io", b=s.to(b(-10, -4, 5), "n", (884, 560))), K(0.40, "lin", b=s.to(b(-10, -4, 5), "n", (886, 552))), K(0.49, "in", b=s.to(b(9, 2, -6), "n", (500, 640))), K(0.54, "out", b=s.to(b(14, 0, -9), "n", (430, 590))), K(0.68, "lin", b=s.to(b(13, 0, -5), "n", (436, 596))), K(0.94, "io", b=Z),
    ], [steam(0.1, 0.5), cue("splash", 0.32, "pool", (820, 720), size=170, way=[-0.4, -1]), cue("splash", 0.475, "pool", (420, 720), size=420, way=[1, -0.7]), cue("splash", 0.50, "pool", (240, 730), size=340, way=[1, -0.4]), send("water", "pool", (180, 720), 0.34, hard=1.3, high=90.0), send("along", "floor", (300, 0), 0.34, of="water", hard=1.2), cue("steam", 0.52, "pool", (200, 720), till=0.72, every=0.02, size=190, way=[1, -0.4], go=230), cue("steam", 0.68, "foe", (0, -80), size=230), cue("shake", 0.50, size=5)],
        impact=0.665, fx="quake")
    # she crooks one finger, and the bath has a hand too. It comes up out of the floor around them and shuts
    s.move("Hand of the Pool", "grasp", 2.2, [
        K(0.16, "io", b=s.to(b(3, -4, 2), "f", (110, 560))), K(0.30, "io", b=M(s.to(b(4, -5, 2), "f", (92, 470)), hand_f=18)), K(0.42, "lin", b=M(s.to(b(4, -5, 2), "f", (92, 462)), hand_f=22)), K(0.48, "snap", b=M(s.to(b(9, 3, -4), "f", (104, 520)), hand_f=-44)), K(0.54, "io", b=M(s.to(b(9, 4, -4), "f", (104, 524)), hand_f=-40)), K(0.62, "in", b=s.to(b(13, 7, -7), "f", (78, 690))), K(0.74, "lin", b=s.to(b(13, 5, -4), "f", (78, 690))), K(0.95, "io", b=Z),
    ], [steam(0.1, 0.6), cue("drip", 0.12, "hand_f", till=0.5, every=0.03, n=1, size=90), cue("crown", 0.32, "foe", (0, 6), size=120), cue("crown", 0.38, "foe", (-50, 4), size=100), cue("grasp", 0.44, "foe", size=330, **{"for": 0.62}), cue("splash", 0.67, "foe", (0, -90), size=300, way=[0.3, -1]), cue("steam", 0.50, "foe", (0, -150), size=150), cue("splash", 0.615, "pool", (90, 730), size=230, way=[1, -0.6]), cue("crown", 0.63, "foe", (0, 8), size=210), cue("steam", 0.66, "foe", (0, -40), size=190), cue("shake", 0.62, size=7)],
        impact=0.625, fx="crush", big=True, edge={"bone": "none"})
    # she goes under to the chin and it is quiet, but for the bubbles. Then she comes up, and there is not room in the bath for both of them
    s.move("Boil Over", "boil", 2.6, [
        K(0.22, "io", b=b(4, 9, 3), s={"body": [0, 96], "steam_front": [0, 10], "steam_back": [0, 0]}), K(0.36, "lin", b=b(4, 10, 3), s={"body": [0, 104], "steam_front": [0, 10], "steam_back": [0, 0]}), K(0.45, "snap", b=b(-7, -11, -7), s={"body": [0, -34], "steam_front": [0, -46], "steam_back": [0, -60]}), K(0.55, "io", b=b(-3, -6, 4), s={"body": [0, -8]}), K(0.72, "lin", b=b(-3, -6, 2), s={"body": [0, -8], "steam_front": [0, -40], "steam_back": [0, -50]}), K(0.96, "io", b=Z, s=BACK),
    ], [cue("crown", 0.16 + 0.03 * i, "pool", (260 + 70 * ((i * 3) % 7), 715), size=64) for i in range(8)] + [cue("splash", 0.43, "pool", (180, 740), size=420, way=[1, -0.8]), cue("splash", 0.43, "pool", (800, 740), size=400, way=[-1, -0.8]), cue("splash", 0.44, "pool", (480, 720), size=360, way=[0.2, -1]), *[cue("steam", 0.43 + 0.01 * i, "pool", (x, 640), till=0.72, every=0.055, size=230, way=[0.25, -1], go=190, behind=True, **{"for": 1.7}) for i, x in enumerate((170, 420, 700))],
        cue("shake", 0.44, size=9, **{"for": 0.6}), send("along", "floor", (300, 0), 0.38, of="water", hard=1.5), send("gust", "pool", (200, 690), 0.38, of="steam", hard=1.6), cue("crown", 0.625, "foe", (0, 8), size=170), cue("steam", 0.63, "foe", (0, -60), size=280)], impact=0.62, fx="quake")
    # a finger in; to her lips; it wants something
    s.move("Taste the Broth", "taste", 2.3, [
        K(0.16, "io", b=s.to(b(5, 6, -2), "n", (560, 700))), K(0.24, "lin", b=s.to(b(5, 7, -2), "n", (556, 706))), K(0.42, "io", b=s.to(b(3, 13, 2), "n", (536, 522), turn=-116)), K(0.54, "lin", b=s.to(b(3, 16, 2), "n", (534, 524), turn=-118)), K(0.62, "io", b=s.to(b(-5, -9, 3), "n", (584, 566), turn=-80)), K(0.70, "io", b=s.to(b(-4, 1, 0), "n", (586, 570), turn=-80)), K(0.78, "io", b=s.to(b(-5, -7, 2), "n", (586, 572), turn=-76)), K(0.96, "io", b=Z),
    ], [steam(0.1, 0.8, 0.07), cue("crown", 0.18, "pool", (520, 716), size=60), cue("drip", 0.26, "hand_n", till=0.5, every=0.05, n=1, size=30), cue("steam", 0.60, "pool", (700, 690), till=0.76, every=0.04, size=130, behind=True)], impact=0.56, fx="heal")
    # there is always something left standing on the rim. Both forearms, both ways, and she does not look
    s.move("Sweep the Rim", "sweep", 1.9, [
        K(0.18, "io", b=s.to(s.to(b(5, 8, -3), "f", (238, 640)), "n", (600, 690))), K(0.30, "lin", b=s.to(s.to(b(5, 9, -3), "f", (244, 640)), "n", (590, 690))), K(0.39, "in", b=s.to(s.to(b(8, -6, 5), "f", (54, 606)), "n", (800, 640))), K(0.43, "out", b=s.to(s.to(b(8, -8, 7), "f", (36, 560)), "n", (850, 600))), K(0.62, "lin", b=s.to(s.to(b(7, -8, 3), "f", (40, 566)), "n", (848, 606))), K(0.94, "io", b=Z),
    ], [steam(0.1, 0.6), cue("splash", 0.38, "pool", (170, 725), size=320, way=[1, -0.4]), cue("splash", 0.385, "pool", (850, 725), size=240, way=[-1, -0.4]), send("water", "pool", (130, 720), 0.28, hard=1.0), cue("steam", 0.56, "foe", (0, -80), size=200), cue("shake", 0.39, size=4)], impact=0.55, fx="melee", edge={"bone": "none"})
    # she says nothing. The water begins to shake, the veil lifts at its edges, and the lion on the bath opens its throat
    s.move("Seethe", "seethe", 2.4, [K(0.18, "io", b=b(2, 12, 0))] + [K(round(0.22 + 0.025 * i, 3), "lin", b=b(2 + (0.5 if i % 2 else -0.5), 13 + (0.8 if i % 2 else -0.8), 6 if i % 2 else 1), s={"body": [0, 2 if i % 2 else -2]}) for i in range(12)] + [K(0.56, "snap", b=b(7, -8, -8), s={"body": [0, -6]}), K(0.72, "lin", b=b(6, -7, -3), s={"body": [0, -4]}), K(0.95, "io", b=Z, s=BACK)],
        [cue("steam", 0.20, "pool", (460, 680), till=0.54, every=0.03, size=110, way=[0, -1], go=150)] + [cue("crown", 0.24 + 0.035 * i, "pool", (240 + 80 * ((i * 4) % 7), 716), size=48) for i in range(8)] + [cue("steam", 0.54, "pool", (440, 850), till=0.78, every=0.010, size=170, way=[1, -0.12], go=420, **{"for": 1.3}), send("gust", "pool", (440, 850), 0.34, of="steam", hard=1.7), cue("drip", 0.56, "pool", (460, 870), n=8, size=60), cue("steam", 0.70, "foe", (0, -80), size=260), cue("shake", 0.55, size=5, **{"for": 0.5})],
        impact=0.695, fx="quake", top=0.18)
    return s.d


def best_families():
    """One heap, many opinions. Whatever it does, one of them begins it and the others come after, a little late and complaining: nothing in it ever moves together. Flesh first forward, then back, then
    still. Rules here: waves through the heap; the cup is never spilt except on purpose. Fault to expect: all the arms on one clock."""
    s = Ruler("best_families")
    WHO = ("front", "matron", "patriarch", "dowager")
    ARMS = ("arm_1", "arm_2", "arm_9", "arm_3", "arm_4", "arm_8", "arm_6", "arm_7")
    Z = dict({w: 0 for w in WHO + ARMS}, p_head=0, towel=0, heap=0)
    O = {w: [0, 0] for w in WHO}
    def rolls(t0, step, amt, dur=0.08, who=WHO, e="io"):
        """The same thing through them one after another."""
        return [K(round(t0 + step * i, 3), e, b={w: amt * (1 - 0.12 * i)}) for i, w in enumerate(who)]
    # it is the front one who sees them; then all the arms there are; a wet towel goes over their heads, someone is in it, and they all pull, not all the same way
    reach_ = [k for i, a in enumerate(ARMS) for k in (K(round(0.12 + 0.012 * i, 3), "io", b={a: 13 - (i % 3) * 3}), K(round(0.27 + 0.014 * i, 3), "snap", b={a: -20 + (i % 4) * 4}), K(round(0.42 + 0.01 * i, 3), "lin", b={a: -20 + (i % 4) * 4}), K(round(0.56 + 0.016 * i, 3), "heave", b={a: 14 - (i % 3) * 4}), K(round(0.74 + 0.01 * i, 3), "lin", b={a: 12 - (i % 3) * 4}))]
    s.move("A Dozen Arms", "arms", 2.4, reach_ + rolls(0.12, 0.015, 3) + rolls(0.27, 0.02, -5, e="out") + rolls(0.57, 0.025, 6) + [K(round(0.60 + 0.025 * i, 3), "io", s={w: [-20 + 2 * i, 2]}) for i, w in enumerate(WHO)] + [K(0.80, "lin", s={w: [-16, 2] for w in WHO}), K(0.94, "io", s={w: [0, 0] for w in WHO})] + [K(0.58, "io", b=dict(p_head=9)), K(0.96, "io", b=Z)],
        [cue("send", 0.26, "arm_1", (44, 896), what="tether", of="linen", brings=True, last=True, high=120.0, hold=0.95, home=0.35, **{"for": 0.36}), cue("splash", 0.40, "foe", (0, -90), size=170, way=[1, -0.5]), cue("crown", 0.42, "foe", (0, 6), size=100), cue("shake", 0.58, size=4), cue("drip", 0.30, "front", (240, 780), till=0.7, every=0.05, n=2, size=300)], impact=0.415, fx="melee", edge={"bone": "none"}, top=0.13)
    # it leans, and there is a moment when it might not; and then all of it is on you
    s.move("The Heap Surges", "surge", 2.2, rolls(0.13, 0.02, 9) + rolls(0.27, 0.02, 12, e="lin") + rolls(0.38, 0.028, -20, e="in") + rolls(0.50, 0.03, -12) + rolls(0.62, 0.02, 4) + [
        K(0.13, "io", off=[-14, 0], b=dict(heap=2, p_head=-5)), K(0.29, "lin", off=[-16, 0], b=dict(heap=2.4, p_head=-6)), K(0.41, "in", off=[130, 0], b=dict(heap=-8, p_head=12)), K(0.45, "out", off=[146, 0], b=dict(heap=-7)), K(0.62, "lin", off=[138, 0], b=dict(heap=-5, p_head=-4)), K(0.90, "io", off=[4, 0], b=dict(heap=0.6)), K(0.98, "io", off=[0, 0], b=Z)],
        [cue("stamp", 0.42, "floor", (230, 0), size=560, n=12, col="cfc4ae"), cue("shake", 0.42, size=12, **{"for": 0.55}), cue("splash", 0.415, "floor", (250, -60), size=400, way=[1, -0.4]), cue("splash", 0.43, "floor", (120, -40), size=280, way=[1, -0.6]), send("along", "floor", (300, 0), 0.26, of="water", hard=1.4), send("hurl", "floor", (300, -60), 0.26, col="cfc4ae", n=4, high=50.0)],
        impact=0.515, fx="crush", big=True, edge={"bone": "none"}, top=0.27)
    # the old man has the floor. He has it for some time. The cup says the rest, in your direction
    jab = [k for i, t in enumerate((0.22, 0.32, 0.41)) for k in (K(t, "snap", b=dict(p_head=8 - 2 * i, arm_8=-9 - 4 * i)), K(t + 0.05, "io", b=dict(p_head=-5, arm_8=2)))]
    s.move("Complaint", "complaint", 2.1, [K(0.12, "io", b=dict(patriarch=-4, p_head=-8, arm_8=6))] + jab + [K(0.51, "io", b=dict(patriarch=3, arm_8=-18, p_head=-6)), K(0.57, "snap", b=dict(patriarch=-5, arm_8=52, p_head=10)), K(0.74, "lin", b=dict(patriarch=-5, arm_8=47, p_head=9)),
        K(0.30, "io", b=dict(matron=3)), K(0.45, "io", b=dict(matron=-2, arm_9=-10)), K(0.52, "io", b=dict(arm_9=8)), K(0.60, "io", b=dict(arm_9=-8)), K(0.38, "io", b=dict(dowager=3)), K(0.50, "io", b=dict(dowager=-3, arm_7=7)), K(0.56, "io", b=dict(arm_7=-7)), K(0.62, "io", b=dict(arm_7=7)), K(0.96, "io", b=Z)],
        [cue("send", 0.555, "arm_8", (290, 95), what="molten", of="wine", size=58, high=70.0, last=True, **{"for": 0.26}), cue("splash", 0.655, "foe", (0, -100), size=130, wet="blood"), cue("breath", 0.22, "p_head", (470, 165), till=0.5, every=0.06, size=80, way=[1, 0.2], go=120)], impact=0.655, fx="hex", top=0.12)
    # there are more of them in there than there is room for. It strains; it is embarrassed; one of them is on the floor
    s.move("A Bather Falls Out", "falls", 2.3, rolls(0.12, 0.015, 4) + rolls(0.22, 0.012, -4) + rolls(0.32, 0.012, 6) + [K(0.32, "io", s={"front": [-14, -16], "patriarch": [0, 10]}), K(0.37, "lin", s={"front": [-16, -18], "patriarch": [0, 12], "arm_6": [0, 0]}), K(0.50, "in", b=dict(front=-7, matron=-5, p_head=14, arm_6=7), s={"arm_6": [-128, -12], "front": [128, 12], "patriarch": [0, -10]}), K(0.62, "io", b=dict(front=-5, matron=2, p_head=16, arm_6=5), s={"arm_6": [-136, -12], "front": [136, 12], "patriarch": [0, 0]}), K(0.80, "io", b=dict(p_head=-6)), K(0.97, "io", b=Z, s=dict(O, arm_6=[0, 0]))],
        [cue("splash", 0.49, "floor", (280, -50), size=360, way=[1, -0.8]), cue("stamp", 0.50, "floor", (330, 0), size=260, n=6, col="cfc4ae"), cue("steam", 0.49, "heap", (560, 640), till=0.64, every=0.04, size=140, way=[0.2, -1], behind=True), cue("shake", 0.50, size=5), cue("crown", 0.52, "floor", (380, 6), size=120)], impact=0.51, fx="buff")
    # they make room for it. They lean away on both sides, holding their noses; it comes up from under them all, it has been there since the last century
    s.move("Steam of the Seventh Pool", "steam", 2.4, [K(0.18, "io", b=dict(front=-4, matron=-5, dowager=5, patriarch=3, p_head=-7)), K(0.34, "io", b=dict(front=-6, matron=-9, dowager=8, patriarch=5, p_head=-12, arm_4=-8, arm_7=9)), K(0.72, "lin", b=dict(front=-6, matron=-9, dowager=8, patriarch=5, p_head=-10, arm_4=-8, arm_7=9)), K(0.97, "io", b=Z)],
        [cue("steam", 0.24, "heap", (520, 690), till=0.74, every=0.012, size=230, way=[0.5, -1], go=200, **{"for": 1.9}), cue("steam", 0.34, "heap", (240, 850), till=0.70, every=0.02, size=230, way=[1, -0.25], go=260, **{"for": 1.6}), send("gust", "heap", (200, 830), 0.42, of="steam", hard=1.8), send("along", "floor", (300, 0), 0.42, of="water", hard=0.8), cue("shake", 0.32, size=3, **{"for": 0.7}), cue("steam", 0.60, "foe", (0, -70), size=280)], impact=0.60, fx="quake")
    # down again, one after the other, each on somebody; and somebody is still arguing
    s.move("Settle", "settle", 2.3, [k for i, w in enumerate(("patriarch", "dowager", "matron", "front")) for k in (K(round(0.12 + 0.05 * i, 3), "io", b={w: -2}, s={w: [0, -10]}), K(round(0.22 + 0.07 * i, 3), "in", b={w: 2.5}, s={w: [0, 16]}), K(round(0.27 + 0.07 * i, 3), "out", b={w: -1.2}, s={w: [0, 7]}), K(round(0.36 + 0.07 * i, 3), "io", b={w: 0}, s={w: [0, 10]}))] + [K(0.72, "io", b=dict(p_head=9)), K(0.80, "io", b=dict(p_head=-4)), K(0.98, "io", b=Z, s=O)],
        [cue("dust", 0.23 + 0.07 * i, "floor", (80 * i - 100, 0), size=300, col="cfc8bc") for i in range(4)] + [cue("shake", 0.23 + 0.07 * i, size=2 + i) for i in range(4)] + [cue("splash", 0.44, "floor", (260, -30), size=190, way=[1, -0.6])], impact=0.46, fx="ward", top=0.12)
    return s.d


def great_copper():
    """A boiler does two things: it holds, and it does not. It is the men in the wall who move; the copper only trembles, more each time, until something gives. Rules here: the men work at a working pace, the
    metal shivers fast and small and is then dead still. Fault to expect: a boiler that wobbles like a jelly."""
    s = Ruler("great_copper")
    Z = dict(boiler=0, valve=0, door=0, attendant=0, stoker_1=0, stoker_2=0, stoker_3=0, stoker_4=0)
    O = {b: [0, 0] for b in ("boiler", "stoker_1", "stoker_2", "stoker_3", "door", "valve")}
    def shake_(t0, t1, a0, a1, n=20, lift=0):
        return [K(round(t0 + (t1 - t0) * i / n, 3), "lin", b=dict(boiler=round((1 if i % 2 else -1) * (a0 + (a1 - a0) * i / n), 2), valve=round((1 if i % 2 else -1) * 3 * (a0 + (a1 - a0) * i / n), 1)), s={"boiler": [0, round(-lift * i / n - (2 if i % 2 else 0), 1)]}) for i in range(n + 1)]
    SEAM, PIPE, FIRE = (110, 424), (36, 440), (250, 830)
    jet = lambda t, till, on, at, way, size=130, go=260, e=0.012: cue("steam", t, on, at, till=till, every=e, size=size, way=way, go=go, **{"for": 1.2})
    # it hums; the weight on the valve begins to dance; and it goes up, all of it, and has to come down somewhere
    s.move("The Valve Lifts", "valve", 2.4, shake_(0.08, 0.36, 0.1, 0.75, 22, 8) + [K(0.39, "snap", b=dict(boiler=0, valve=-34, attendant=5), s={"boiler": [0, 6]}), K(0.44, "io", b=dict(valve=-28)), K(0.50, "io", b=dict(valve=-35)), K(0.58, "lin", b=dict(valve=-31, attendant=6), s={"boiler": [0, 4]}), K(0.72, "in", b=dict(valve=4)), K(0.75, "io", b=dict(valve=-5)), K(0.97, "io", b=Z, s=O)],
        [jet(0.10, 0.38, "valve", (300, 100), [0.1, -1], 60, 120, 0.05), jet(0.38, 0.70, "valve", (300, 100), [0.25, -1], 240, 420, 0.009), cue("shake", 0.38, size=8, **{"for": 0.6}), send("gust", "valve", (290, 60), 0.44, of="steam", hard=1.9), cue("splash", 0.59, "foe", (0, -110), size=230, way=[0.5, 0.6]), cue("crown", 0.60, "foe", (0, 6), size=130), cue("crown", 0.61, "foe", (50, 2), size=80), cue("steam", 0.59, "foe", (0, -60), size=260)], impact=0.59, fx="quake", top=0.36)
    # it was riveted by the lowest bidder. A line opens from one end of it to the other
    s.move("The Seams Split", "split", 2.5, shake_(0.06, 0.40, 0.2, 1.3, 26, 14) + [K(0.405, "io", b=dict(stoker_1=0), s={"stoker_1": [0, 0]}), K(0.445, "out", b=dict(stoker_1=17), s={"stoker_1": [-4, 11]}), K(0.71, "lin", b=dict(stoker_1=15.3), s={"stoker_1": [-4, 9]}), K(0.435, "io", b=dict(stoker_3=0), s={"stoker_3": [0, 0]}), K(0.475, "out", b=dict(stoker_3=4), s={"stoker_3": [-3, 10]}), K(0.73, "lin", b=dict(stoker_3=3.6), s={"stoker_3": [-3, 8]}), K(0.46, "io", b=dict(stoker_2=0), s={"stoker_2": [0, 0]}), K(0.5, "out", b=dict(stoker_2=-15), s={"stoker_2": [8, 6]}), K(0.72, "lin", b=dict(stoker_2=-13.5), s={"stoker_2": [7, 5]}), K(0.485, "io", b=dict(stoker_4=0), s={"stoker_4": [0, 0]}), K(0.525, "out", b=dict(stoker_4=13), s={"stoker_4": [-4, 11]}), K(0.74, "lin", b=dict(stoker_4=11.7), s={"stoker_4": [-4, 9]}), K(0.43, "snap", b=dict(boiler=-3.4, attendant=15, valve=-12), s={"boiler": [16, 10]}), K(0.47, "out", b=dict(boiler=-1.6)), K(0.52, "snap", b=dict(boiler=-3.8), s={"boiler": [20, 12]}), K(0.66, "lin", b=dict(boiler=-3.2, attendant=13), s={"boiler": [18, 12]}), K(0.86, "io", b=dict(boiler=0.6, valve=0), s={"boiler": [0, 2]}), K(0.98, "io", b=Z, s=dict(O, stoker_4=[0, 0]))],
        [jet(0.20, 0.42, "boiler", SEAM, [1, -0.3], 70, 160, 0.03), jet(0.425, 0.72, "boiler", SEAM, [1, -0.05], 230, 460, 0.008), jet(0.44, 0.70, "boiler", (150, 330), [1, -0.5], 170, 380, 0.014), jet(0.44, 0.70, "boiler", (250, 560), [1, 0.1], 170, 380, 0.014), cue("seam", 0.42, "boiler", (112, 452), to=[640, 470], w=13, **{"for": 1.0}), cue("seam", 0.44, "boiler", (150, 338), to=[470, 322], w=8, **{"for": 0.8}), cue("light", 0.42, "boiler", (300, 450), size=900, e="fire", hard=2.2, **{"for": 0.8}), cue("shards", 0.43, "boiler", SEAM, n=22, col="b5602f", hard=1.8, way=[1, -0.3]), cue("sparks", 0.43, "boiler", SEAM, n=20, way=[1, 0]), cue("shake", 0.43, size=13, **{"for": 0.7}),
        send("hurl", "boiler", SEAM, 0.26, col="b5602f", n=6, high=30.0), send("gust", "boiler", (110, 450), 0.34, of="steam", hard=1.9), cue("crown", 0.56, "foe", (0, 6), size=150), cue("steam", 0.58, "foe", (0, -70), size=300)], impact=0.575, fx="quake", big=True, top=0.40)
    # the one at the fire door drags out what is burning best and lets you have it
    s.move("Rake the Coals", "rake", 1.8, [K(0.18, "io", b=dict(stoker_1=9), s={"stoker_1": [-16, -4]}), K(0.30, "in", b=dict(stoker_1=-7), s={"stoker_1": [26, 8]}), K(0.36, "lin", b=dict(stoker_1=-7), s={"stoker_1": [26, 8]}), K(0.46, "io", b=dict(stoker_1=8), s={"stoker_1": [-12, -2]}), K(0.52, "snap", b=dict(stoker_1=-13, door=-8), s={"stoker_1": [34, 2]}), K(0.68, "lin", b=dict(stoker_1=-12), s={"stoker_1": [32, 2]}), K(0.95, "io", b=Z, s=O)],
        [cue("embers", 0.28, "firebox", FIRE, till=0.66, every=0.03, n=5, hard=0.8, way=[1, -0.6]), cue("flame", 0.30, "firebox", FIRE, till=0.62, every=0.04, size=58, way=[1, -0.4]), cue("light", 0.50, "firebox", FIRE, size=620, e="fire", hard=2.4), cue("stamp", 0.52, "firebox", FIRE, size=170, n=8, col="3a322c"), send("hurl", "firebox", FIRE, 0.26, col="ff8a30", n=9, high=54.0, big=0.8), send("fire", "firebox", FIRE, 0.28, hard=0.8), cue("embers", 0.645, "foe", (0, -40), n=20)], impact=0.64, fx="crush", edge={"bone": "none"})
    # a shovelful, and while you are looking at that one, another
    sh = lambda a, b: [K(a, "io", b=dict(stoker_2=13), s={"stoker_2": [-14, 12]}), K(a + 0.05, "lin", b=dict(stoker_2=14), s={"stoker_2": [-15, 14]}), K(b, "snap", b=dict(stoker_2=-17), s={"stoker_2": [20, -16]}), K(b + 0.08, "io", b=dict(stoker_2=-10), s={"stoker_2": [12, -8]})]
    COAL = (30, 880)
    s.move("Shovel", "shovel", 2.0, sh(0.14, 0.26) + sh(0.43, 0.54) + [K(0.95, "io", b=Z, s=O)], [cue("stamp", 0.17, "stoker_2", COAL, size=90, n=5, col="3a322c"), cue("embers", 0.24, "stoker_2", COAL, n=14, way=[1, -0.8]), dict(send("hurl", "stoker_2", COAL, 0.26, col="ff8a30", n=6, high=80.0, big=0.8), **{"with": 0.36}), cue("stamp", 0.46, "stoker_2", COAL, size=90, n=5, col="3a322c"), cue("embers", 0.52, "stoker_2", COAL, n=20, way=[1, -0.8]), send("hurl", "stoker_2", COAL, 0.26, col="ff8a30", n=9, high=90.0, big=0.8), cue("embers", 0.36, "foe", (0, -60), n=10), cue("flame", 0.64, "foe", (0, 0), size=80)],
        impact=0.64, hits=[0.36, 0.64], fx="crush", edge={"bone": "none"}, top=0.14)
    # the door is shut with a foot, ash is heaped behind it, and it goes down to a glow, and hums
    s.move("Bank the Firebox", "bank", 2.2, [K(0.16, "io", b=dict(stoker_3=6, stoker_1=5)), K(0.28, "in", b=dict(stoker_3=-7, stoker_1=-6, door=9), s={"door": [10, 0]}), K(0.32, "out", b=dict(door=7), s={"door": [8, 0]}), K(0.44, "io", b=dict(stoker_4=9, stoker_1=0, stoker_3=0)), K(0.54, "in", b=dict(stoker_4=-8)), K(0.80, "lin", b=dict(door=7), s={"door": [8, 0]}), K(0.97, "io", b=Z, s=O)] + shake_(0.56, 0.82, 0.35, 0.1, 16),
        [cue("shake", 0.28, size=4), cue("sparks", 0.28, "door", n=10, way=[1, -0.4]), cue("ash", 0.30, "firebox", FIRE, till=0.52, every=0.03, size=150, way=[0.7, -0.6], go=100), cue("smoke", 0.33, "firebox", (252, 800), till=0.84, every=0.04, size=120, col="17110e", go=12, thick=0.85, **{"for": 0.9}), cue("stamp", 0.54, "firebox", (330, 880), size=150, n=6, col="3a322c"), jet(0.56, 0.74, "valve", (300, 100), [0.1, -1], 60, 110, 0.04)], impact=0.34, fx="ward")
    # nothing breaks. It sweats, all down its front, and what it sweats runs over to where you are
    s.move("Weeping Seams", "weep", 2.2, [K(0.24, "io", b=dict(boiler=0.7), s={"boiler": [0, -6]}), K(0.36, "lin", b=dict(boiler=0.7), s={"boiler": [0, -7]}), K(0.46, "io", b=dict(boiler=-1.2), s={"boiler": [4, 8]}), K(0.70, "lin", b=dict(boiler=-1.0), s={"boiler": [4, 7]}), K(0.96, "io", b=Z, s=O)],
        [cue("streaks", 0.10, "boiler", (340, 232), size=420, long=190, n=9, **{"for": 1.5}), cue("streaks", 0.18, "boiler", (330, 345), size=480, long=230, n=11, **{"for": 1.4}), cue("streaks", 0.27, "boiler", (340, 456), size=480, long=140, n=10, **{"for": 1.1}), cue("crown", 0.40, "floor", (200, 4), till=0.5, every=0.05, size=90), jet(0.40, 0.66, "boiler", PIPE, [0.8, 0.4], 100, 170, 0.03), cue("splash", 0.42, "boiler", PIPE, size=230, way=[1, 0.3]), send("along", "floor", (330, 0), 0.40, of="water", hard=0.5), cue("steam", 0.585, "foe", (0, -40), size=240), cue("crown", 0.58, "foe", (0, 6), size=140)], impact=0.575, fx="quake")
    for k in s.d["split"]["keys"]:      # the stokers' heads are painted on the wall: their bodies slid under them (grader). They stand, and the one on the ladder flinches
        for part in ("b", "s"):
            for n in ("stoker_1", "stoker_2", "stoker_3", "stoker_4"): k.get(part, {}).pop(n, None)
    return s.d


# ================================================================== the Pits
def burning_lung():
    """It does one thing and has done it since before there were lungs: in, and out. The whole of it is the bellows for one fire. In is slow and lifts it off its elbows; out is all at once. Rules here: the
    throat fills before anything leaves it; weight. Fault to expect: the sac moves by itself, not with the breath."""
    s = Ruler("burning_lung")
    A = lambda h, j, sac=0, a=0, **k: dict(dict(head=h, jaw=j, sac=sac, arm_n_1=a, arm_n_2=round(-a * 1.1, 1), haunch=0, body=0, eye=0), **k)
    Z = dict(A(0, 0), arm_n_3=0, arm_f=0)
    O = {"sac": [0, 0], "head": [0, 0], "body": [0, 0]}
    LIPS, THROAT = (60, 480), (220, 740)
    glow = lambda t, till, e=0.05, n=3: cue("embers", t, "jaw", (150, 500), till=till, every=e, n=n, hard=0.4, way=[0.6, -1])
    # in. The room comes with it
    s.move("Inhale", "inhale", 2.3, [K(0.12, "io", b=A(3, -2)), K(0.24, "io", b=A(-5, 7, -2, -3), s={"sac": [-4, -6]}), K(0.62, "io", b=A(-10, 4, 4, -6, body=-1), s={"sac": [6, 14], "head": [-6, -10]}), K(0.80, "lin", b=A(-10, 0, 5, -6, body=-1), s={"sac": [8, 16], "head": [-6, -10]}), K(0.98, "io", b=Z, s=O)],
        [cue("drawn", 0.24, "jaw", LIPS, till=0.62, every=0.06, size=150, n=14), glow(0.40, 0.84), cue("light", 0.60, "sac", THROAT, size=700, e="fire", hard=2.0, **{"for": 1.0})], impact=0.50, fx="buff")
    # out
    s.move("Exhale", "exhale", 2.4, [K(0.14, "io", b=A(-8, 2, 3, -5), s={"sac": [6, 12]}), K(0.26, "lin", b=A(-9, 2, 4, -5), s={"sac": [6, 14]}), K(0.34, "in", b=A(7, 15, -6, 7, body=1.2), s={"sac": [-6, -14], "head": [14, 8]}), K(0.40, "out", b=A(9, 17, -8, 8, body=1.4), s={"sac": [-8, -18], "head": [18, 10]}), K(0.62, "lin", b=A(8, 14, -7, 7, body=1.2), s={"sac": [-8, -16], "head": [16, 9]}), K(0.72, "io", b=A(3, 2, -2, 2), s={"sac": [0, 0], "head": [4, 4]}), K(0.96, "io", b=Z, s=O)],
        [glow(0.06, 0.30, 0.03, 5), cue("light", 0.32, "sac", THROAT, size=1100, e="fire", hard=3.6, **{"for": 0.9}), cue("flame", 0.33, "jaw", (78, 494), till=0.60, every=0.016, size=330, way=[0, 0], lie=0.97, **{"for": 0.34}), cue("embers", 0.33, "jaw", LIPS, till=0.60, every=0.03, n=7, hard=1.4, way=[1, -0.05]), cue("fume", 0.38, "jaw", (-150, 440), till=0.64, every=0.02, size=230, way=[1, -0.15], go=330, **{"for": 1.6}), cue("shake", 0.34, size=10, **{"for": 0.8}),
        send("fire", "jaw", (-330, 440), 0.32, hard=1.3), send("gust", "jaw", (-230, 440), 0.38, of="fume", hard=1.7), send("along", "floor", (330, 0), 0.38, of="fire", hard=1.2), cue("burst", 0.535, "foe", (0, -70), size=210)], impact=0.53, fx="quake", big=True)
    # it has not moved in a hundred years and it is only one hop
    s.move("Crushing Bulk", "bulk", 2.1, [K(0.18, "io", b=A(5, 0, 2, 5, haunch=-3)), K(0.30, "lin", b=A(6, 0, 3, 6, haunch=-4)), K(0.38, "out", lean=-4, b=A(-8, 6, -4, -9, haunch=6)), K(0.44, "io", lean=-1, b=A(-5, 6, -3, -8, haunch=7)), K(0.505, "in", lean=3, b=A(6, 2, 6, 6, haunch=-4)), K(0.54, "out", lean=1, b=A(3, 8, 3, 4)), K(0.66, "lin", lean=0, b=A(2, 3, 0, 2)), K(0.92, "io", b=A(0, 0)), K(0.98, "io", b=Z)],
        [cue("dust", 0.34, "floor", size=500), cue("stamp", 0.505, "floor", (60, 0), size=900, n=26, hard=1.4), cue("shake", 0.505, size=18, **{"for": 0.7}), cue("embers", 0.51, "jaw", LIPS, n=30, hard=1.3, way=[1, -0.4]), cue("shards", 0.505, "body", (620, 200), n=14, col="c9a63a", way=[0, -1], hard=0.8), send("along", "floor", (400, 0), 0.20, of="dust", hard=1.6)], impact=0.505, fx="crush", big=True, edge={"bone": "none"}, strike={"bone": "sac", "at": [34, 760]}, dash=[0.33, 0.50, 0.68, 0.92], hop=120, hop_back=40, depth=10)
    # you only see it come back
    s.move("The Tongue", "tongue", 2.0, [K(0.20, "io", b=A(-5, -2, 2, -2)), K(0.30, "io", b=A(-5, 11, 3, -2)), K(0.34, "lin", b=A(-6, 13, 3, -2, eye=0), s={"head": [-8, -4]}), K(0.36, "snap", b=A(6, 14, -3, 3), s={"head": [22, 6]}), K(0.48, "lin", b=A(6, 13, -3, 3), s={"head": [20, 6]}), K(0.62, "in", b=A(-9, 10, 3, -4), s={"head": [-10, -8]}), K(0.66, "snap", b=A(2, -2, 5, 0), s={"head": [0, 2], "sac": [2, 8]}), K(0.76, "io", b=A(4, 0, 6, 1), s={"head": [0, 4], "sac": [2, 12]}), K(0.97, "io", b=Z, s=O)],
        [cue("send", 0.355, "jaw", (52, 486), what="tether", of="tongue", last=True, high=170.0, hold=0.42, home=0.30, hard=1.5, **{"for": 0.14}), cue("splash", 0.43, "foe", (0, -90), size=190, way=[-1, -0.3], wet="venom"), cue("crown", 0.55, "foe", (-90, 6), size=80, wet="venom"), cue("drip", 0.40, "jaw", (90, 500), till=0.74, every=0.04, n=2, size=120, wet="venom"), cue("shake", 0.43, size=4)], impact=0.425, fx="melee", edge={"bone": "none"})
    # it coughs. Three times, and each time a little of what is down there comes out
    cough = lambda a, k: [K(a, "io", b=A(-4 * k, 0, 2, -3), s={"sac": [3, 6]}), K(a + 0.055, "snap", b=A(5 * k, 11, -4, 4), s={"sac": [-4, -9]}), K(a + 0.11, "io", b=A(0, 2, 0, 0), s={"sac": [0, 0]})]
    puff = lambda t, k: [cue("burst", t, "jaw", (-70, 462), size=150 * k), cue("fume", t, "jaw", (-110, 440), size=190 * k, way=[1, -0.2], go=260), cue("embers", t, "jaw", LIPS, n=int(16 * k), hard=1.1, way=[1, -0.2]), cue("shake", t, size=3 * k)]
    s.move("Burning Breath", "cough", 2.1, cough(0.12, 0.8) + cough(0.29, 1.0) + cough(0.46, 1.3) + [K(0.96, "io", b=Z, s=O)], puff(0.165, 0.8) + puff(0.335, 1.0) + puff(0.505, 1.4) + [send("fire", "jaw", (-330, 440), 0.30, hard=0.9), send("gust", "jaw", (-150, 440), 0.30, of="fume", hard=1.2)], impact=0.63, fx="quake", top=0.46)
    # it is going to keep this one. It gets up on its arms for it, and the light comes through its hide
    s.move("The Last Inhale", "last_in", 2.9, [K(0.10, "io", b=A(5, 0, 0, 4)), K(0.24, "io", b=A(-7, 9, -2, -6, haunch=3), s={"sac": [-4, -8], "body": [0, -6]}), K(0.66, "io", b=A(-10, 6, 7, -11, body=-1.6, haunch=5), s={"sac": [10, 24], "head": [-8, -6], "body": [0, -18]}), K(0.84, "lin", b=A(-10, 0, 9, -11, body=-1.7, haunch=5), s={"sac": [12, 28], "head": [-8, -6], "body": [0, -20]}), K(0.98, "io", b=Z, s=O)],
        [cue("drawn", 0.20, "jaw", LIPS, till=0.70, every=0.035, size=190, n=24, hard=1.3), glow(0.30, 0.9, 0.025, 5), cue("light", 0.45, "sac", THROAT, size=900, e="fire", hard=2.4, **{"for": 1.2}), cue("light", 0.66, "sac", THROAT, size=1200, e="fire", hard=3.4, **{"for": 1.4}), cue("flame", 0.50, "body", (500, 440), till=0.86, every=0.04, size=80), cue("flame", 0.52, "body", (640, 330), till=0.86, every=0.04, size=70), cue("shake", 0.40, size=4, **{"for": 1.6})], impact=0.55, fx="buff")
    # and this is it. All of it, until there is none; and it goes down on its chin
    s.move("The Last Breath", "last_out", 3.2, [K(0.08, "io", b=A(-9, 0, 8, -10, haunch=4), s={"sac": [10, 24], "head": [-7, -6]}), K(0.16, "lin", b=A(-9, 0, 9, -11, haunch=4), s={"sac": [12, 26], "head": [-7, -6]}), K(0.22, "in", b=A(9, 18, -8, 8, body=1.6), s={"sac": [-8, -18], "head": [20, 12]}), K(0.28, "io", b=A(4, 15, -5, 6), s={"sac": [-6, -14], "head": [14, 6]}), K(0.34, "io", b=A(11, 19, -9, 9, body=1.8), s={"sac": [-10, -22], "head": [24, 16]}), K(0.62, "lin", b=A(10, 16, -10, 9, body=1.8), s={"sac": [-12, -26], "head": [24, 18]}), K(0.74, "io", b=A(12, 3, -10, 10, body=2), s={"sac": [-12, -28], "head": [20, 30]}), K(0.86, "lin", b=A(12, 1, -9, 10, body=2), s={"sac": [-10, -24], "head": [18, 30]}), K(0.98, "io", b=Z, s=O)],
        [cue("light", 0.20, "sac", THROAT, size=1500, e="fire", hard=4.5, **{"for": 1.8}), cue("flame", 0.21, "jaw", (78, 494), till=0.64, every=0.011, size=430, way=[0, 0], lie=0.97, **{"for": 0.36}), cue("embers", 0.21, "jaw", LIPS, till=0.64, every=0.02, n=8, hard=1.6, way=[1, -0.05]), cue("smoke", 0.30, "jaw", (-190, 420), till=0.72, every=0.02, size=280, way=[1, -0.4], go=280, **{"for": 2.0}), cue("fume", 0.24, "jaw", (-170, 440), till=0.7, every=0.03, size=260, way=[1, -0.1], go=340), cue("shake", 0.22, size=15, **{"for": 1.6}),
        send("fire", "jaw", (-360, 440), 0.32, hard=1.7), send("gust", "jaw", (-260, 430), 0.40, of="smoke", hard=1.8), send("along", "floor", (330, 0), 0.40, of="fire", hard=1.8), cue("powder", 0.385, "foe", (0, -60), hard=0.75), cue("stamp", 0.74, "floor", (200, 0), size=500, n=8)], impact=0.38, fx="quake", big=True)
    import math
    for c in s.d.values():      # the throat hangs from the jaw: as the jaw drops and the head nods it went through the floor. It is turned back and drawn up by as much
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            q = k.get("b", {})
            w = q.get("head", 0) + q.get("jaw", 0)
            if "jaw" in q and w > 0:
                q["sac"] = round(q.get("sac", 0) - 0.85 * w, 1)
                x, y = k.get("s", {}).get("sac", [0, 0])
                k.setdefault("s", {})["sac"] = [x, round(min(y, 0) - 132 * math.sin(math.radians(w)), 1)]
            elif "jaw" in q:      # and as the head goes up the throat goes up with it: the room showed between them
                x, y = k.get("s", {}).get("sac", [0, 0]); hy = k.get("s", {}).get("head", [0, 0])[1]
                k.setdefault("s", {})["sac"] = [x, round(132 * math.sin(math.radians(w)) * 0.8 + min(hy, 0), 1)]
    return s.d


def owner():
    """He is hung in his own shaft by the belly and he runs the pit from there, head down, purple, perfectly polite. All of him swings from one place at the top: he starts slowly and stops slowly, and his
    arms arrive after him. Rules here: a pendulum; blood in the head; the lamp hangs plumb. Fault to expect: he moves as if he stood."""
    s = Ruler("owner", dyn={"lamp": "hang", "chain": "hang", "watch": "hang"})
    Z = dict(torso=0, head=0, coat=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0)
    b = lambda t, h, c=0: dict(torso=t, head=h, coat=c)
    creak = lambda t: [cue("shards", t, "hips", (300, 90), n=4, col="6a4e36", way=[0, 1], hard=0.4), cue("dust", t + 0.02, "floor", size=200)]
    # he leans down as a man leans to a child, takes hold, and holds them where he burns
    s.move("Lift to the Chest", "lift", 2.4, [K(0.16, "io", b=s.to(b(6, 5, -3), "n", (690, 800))), K(0.32, "io", b=s.to(b(-9, -6, 4), "n", (330, 860))), K(0.38, "lin", b=s.to(b(-10, -6, 4), "n", (318, 864))), K(0.42, "snap", b=M(s.to(b(-10, -8, 4), "n", (316, 850)), hand_n=-34)), K(0.58, "io", b=M(s.to(b(-8, -8, 3), "n", (330, 850)), hand_n=-30)), K(0.74, "lin", b=M(s.to(b(-8, -8, 3), "n", (332, 846)), hand_n=-30)), K(0.95, "io", b=Z)],
        creak(0.18) + [cue("send", 0.355, "hand_n", (520, 925), what="tether", of="chain", high=230.0, hold=0.55, home=0.30, hard=1.0, **{"for": 0.10}), cue("dust", 0.36, "foe", size=200), cue("sparks", 0.42, "foe", (0, -90), n=14), cue("flame", 0.44, "foe", (0, -20), till=0.66, every=0.03, size=110), cue("light", 0.46, "torso", (330, 300), size=420, e="fire", hard=1.6, **{"for": 1.0}), cue("embers", 0.48, "torso", (380, 400), till=0.74, every=0.05, n=2, way=[0.4, 1]), cue("embers", 0.46, "foe", (0, -40), till=0.64, every=0.04, n=5), cue("light", 0.56, "torso", (440, 380), size=600, e="fire", hard=2.0, **{"for": 0.8})], impact=0.425, fx="crush", edge={"bone": "none"}, back=(0.24, 0.46, "n"))
    # the whole of him goes back like a bell, and what comes round on the way down is the back of a hand with rings on it
    s.move("Backhand", "backhand", 2.1, [K(0.18, "io", b=s.to(b(8, 4, -4), "n", (780, 730))), K(0.34, "io", b=s.to(b(13, 7, -5), "n", (852, 640))), K(0.40, "lin", b=s.to(s.to(b(13, 7, -5), "n", (856, 632)), "f", (300, 800))), K(0.50, "in", b=s.to(b(-9, -8, 6), "n", (420, 890))), K(0.60, "out", b=s.to(s.to(b(-37, -13, 12), "n", (-160, 640)), "f", (330, 760))), K(0.64, "out", b=s.to(s.to(b(-38, -12, 12), "n", (-170, 620)), "f", (330, 750))), K(0.72, "io", b=s.to(b(-14, -6, 3), "n", (240, 860))), K(0.80, "io", b=s.to(b(6, 4, -3), "n", (600, 830))), K(0.97, "io", b=Z)],
        creak(0.36) + [cue("shake", 0.53, size=6), cue("dust", 0.51, "floor", (120, 0), size=420), send("along", "floor", (220, 0), 0.18, of="dust", hard=1.4), send("gust", "hand_n", None, 0.18, of="dust", hard=1.0)], impact=0.605, fx="crush", big=True, edge={"bone": "hand_n"})
    # the lamp, three times across. They know it
    s.move("Call the Shift", "shift", 2.3, [K(0.16, "io", b=s.to(b(-3, -3), "f", (110, 700))), K(0.28, "io", b=s.to(b(1, 2), "f", (268, 720))), K(0.40, "io", b=s.to(b(-4, -3), "f", (96, 680))), K(0.52, "io", b=s.to(b(1, 2), "f", (274, 712))), K(0.64, "io", b=s.to(b(-5, -5), "f", (78, 650))), K(0.78, "lin", b=s.to(b(-5, -5), "f", (78, 648))), K(0.97, "io", b=Z)],
        [cue("light", t, "lamp", size=520, e="fire", hard=2.2, **{"for": 0.3}) for t in (0.16, 0.28, 0.40, 0.52, 0.64)] + [cue("stamp", 0.50, "floor", (260, 0), size=220, n=8), cue("fume", 0.50, "floor", (260, -40), till=0.70, every=0.03, size=170, go=60)], impact=0.52, fx="buff", top=0.16)
    # his watch, on its chain. He looks at it, he looks at you; and he turns up his palm
    s.move("The Owner's Due", "due", 2.5, [K(0.18, "io", b=s.to(b(2, 6), "n", (440, 850))), K(0.26, "lin", b=s.to(b(2, 7), "n", (436, 846))), K(0.32, "snap", b=s.to(b(1, 14), "n", (428, 812))), K(0.42, "lin", b=s.to(b(1, 14), "n", (428, 812))), K(0.56, "io", b=M(s.to(b(-7, -10, 3), "n", (330, 850)), hand_n=-50)), K(0.62, "snap", b=M(s.to(b(-8, -11, 3), "n", (312, 836)), hand_n=-62)), K(0.78, "lin", b=M(s.to(b(-8, -10, 3), "n", (312, 836)), hand_n=-62)), K(0.97, "io", b=Z)],
        [cue("fume", 0.56, "hand_n", (530, 930), till=0.76, every=0.022, size=130, way=[1, 0.15], go=300, **{"for": 1.4}), cue("embers", 0.58, "hand_n", (530, 930), till=0.74, every=0.04, n=4, way=[1, 0.1]), send("gust", "hand_n", (530, 930), 0.42, of="fume", hard=1.6), cue("fume", 0.72, "foe", (0, -40), size=240)], back=(0.08, 0.88, "n"), impact=0.715, fx="hex_all")
    # both arms go out as far as the shaft allows, and the ceiling groans, and both come down
    WIDE = s.to(s.to(b(6, 8, -4), "n", (880, 560)), "f", (10, 560))
    DOWN = s.to(s.to(b(-7, -3, 5), "n", (420, 880)), "f", (120, 850))
    s.move("Both Hands Down", "both_hands", 2.2, [K(0.16, "io", b=s.to(s.to(b(-3, -4), "n", (560, 760)), "f", (240, 760))), K(0.35, "io", b=WIDE), K(0.43, "lin", b=M(WIDE, b(7, 9, -4))), K(0.52, "heave", b=DOWN), K(0.55, "out", b=M(DOWN, head=2)), K(0.70, "lin", b=M(DOWN, head=3)), K(0.96, "io", b=Z)],
        creak(0.34) + creak(0.42) + [cue("stamp", 0.52, "floor", (200, 0), size=620, n=20), cue("shake", 0.52, size=12, **{"for": 0.5}), cue("flame", 0.525, "floor", (110, 0), size=120), cue("flame", 0.53, "floor", (330, 0), size=130), cue("embers", 0.525, "floor", (230, -10), n=30, hard=1.4), send("along", "floor", (330, 0), 0.22, of="fire", hard=1.4)], impact=0.605, fx="crush", big=True, edge={"bone": "none"})
    # he opens his fingers. He does it quite slowly, so that you can watch it fall
    s.move("The Lamp Drops", "lamp", 2.4, [K(0.18, "io", b=s.to(b(-6, -4), "f", (74, 700))), K(0.32, "lin", b=s.to(b(-6, -5), "f", (66, 690)), s={"lamp": [0, 0]}), K(0.37, "snap", b=M(s.to(b(-6, -6), "f", (66, 684)), hand_f=22), s={"lamp": [0, 0]}), K(0.46, "in", s={"lamp": [4, 196]}), K(0.60, "io", b=M(s.to(b(4, 7), "f", (150, 740)), hand_f=10)), K(0.74, "lin", b=s.to(b(4, 8), "f", (160, 750)), s={"lamp": [4, 196]}), K(0.80, "lin", s={"lamp": [0, 0]}), K(0.97, "io", b=Z)],
        [cue("powder", 0.462, "floor", (400, -30), hard=0.8), cue("shake", 0.462, size=11, **{"for": 0.5}), cue("shards", 0.462, "floor", (400, -20), n=14, col="c9a63a", hard=1.4), send("along", "floor", (420, 0), 0.34, of="fire", hard=1.5), cue("fume", 0.74, "hand_f", (195, 850), till=0.84, every=0.012, size=150, go=30, **{"for": 0.8}), cue("flame", 0.60, "foe", (0, 4), size=140), cue("embers", 0.60, "foe", (0, -10), n=16)], impact=0.595, fx="quake", hide=[[0.462, 0.80, ["@lamp"]]])
    return s.d


def powder_mill():
    """A blind horse goes round, and a stone goes round after it. The horse is dead tired and the stone is not; the harm is in the stone and the dust. Each move begins in the horse's shoulders and the mill answers
    late, with a groan. Rules here: hooves stay down till he means it; weight. Fault to expect: legs that slide. The wheel is drawn at a slant: it rocks on its edge, it cannot be turned flat."""
    s = Ruler("powder_mill")
    H = lambda sp, ne, he, **k: dict(dict(spine_1=sp, spine_2=0, neck=ne, head=he, tail=0), **k)
    Z = dict(H(0, 0, 0), leg_fn_1=0, leg_fn_2=0, leg_fn_3=0, leg_ff_1=0, leg_ff_2=0, leg_ff_3=0, leg_hn_1=0, leg_hn_2=0, leg_hf_1=0, leg_hf_2=0, stone=0, beam=0)
    O = {"spine_1": [0, 0], "stone": [0, 0], "beam": [0, 0]}
    TYRE, TROUGH, RIM = (470, 800), (520, 870), (410, 320)      # under the horse; in front; and where the edge of it is seen
    grind = lambda t0, t1, a=0.8, n=16: [K(round(t0 + (t1 - t0) * i / n, 3), "lin", b=dict(stone=(a if i % 2 else -a), beam=(0.4 * a if i % 2 else -0.4 * a)), s={"stone": [0, -3 if i % 2 else 0], "beam": [0, -3 if i % 2 else 0]}) for i in range(n + 1)] + [K(round(t1 + 0.03, 3), "io", b=dict(stone=0, beam=0), s={"stone": [0, 0], "beam": [0, 0]})]
    snort = lambda t: cue("breath", t, "head", (40, 730), size=110, way=[1, 0.4], go=110)
    # up on his hind legs in all that harness, and down with both front feet
    UP = H(-27, -12, 8, leg_fn_1=-40, leg_fn_2=44, leg_ff_1=-52, leg_ff_2=54, leg_hn_1=20, leg_hf_1=21, tail=16)
    s.move("The Horse Kicks", "kick", 1.9, [K(0.16, "io", b=H(3, 9, 9, leg_hn_1=-3, leg_hf_1=-3), s={"spine_1": [-10, 10]}), K(0.32, "out", b=UP, s={"spine_1": [6, -12]}), K(0.40, "lin", b=dict(UP, leg_fn_1=-60, leg_ff_1=-50), s={"spine_1": [8, -14]}), K(0.49, "in", b=H(3, 12, -6, leg_fn_1=-16, leg_fn_2=6, leg_ff_1=-20, leg_ff_2=8), s={"spine_1": [14, 6]}), K(0.53, "out", b=H(4, 14, -4, leg_fn_1=-12, leg_ff_1=-14), s={"spine_1": [14, 10]}), K(0.68, "lin", b=H(3, 10, -2, leg_fn_1=-12, leg_ff_1=-14), s={"spine_1": [12, 8]}), K(0.95, "io", b=Z, s=O)],
        [snort(0.10), snort(0.34), cue("stamp", 0.49, "floor", (250, 0), size=420, n=18, hard=1.3), cue("sparks", 0.49, "floor", (230, -10), n=16, way=[1, -0.6]), cue("shake", 0.49, size=8), send("along", "floor", (280, 0), 0.22, of="dust", hard=1.2), send("hurl", "floor", (270, -20), 0.22, col="6b5a47", n=6, high=36.0)], impact=0.595, fx="crush", big=True, edge={"bone": "none"})
    # he shakes himself like any horse. It has settled on him for forty years
    sh = [K(round(0.20 + 0.035 * i, 3), "io", b=dict(neck=(9 if i % 2 else -9), head=(-12 if i % 2 else 12), spine_2=(1.5 if i % 2 else -1.5), tail=(12 if i % 2 else -12))) for i in range(10)]
    s.move("Powder in the Air", "powder", 2.2, [K(0.12, "io", b=H(0, 12, 8))] + sh + [K(0.62, "io", b=H(-2, -9, -6)), K(0.76, "lin", b=H(-2, -8, -5)), K(0.96, "io", b=Z)] + grind(0.2, 0.6, 0.6), [cue("fume", 0.38, "spine_1", (400, 600), till=0.62, every=0.016, behind=True, size=180, way=[0.8, -0.8], go=170, **{"for": 1.9}), cue("fume", 0.48, "neck", (80, 560), till=0.62, every=0.02, size=140, way=[1, -0.4], go=260, **{"for": 1.4}), cue("dust", 0.24, "neck", (230, 560), till=0.5, every=0.06, size=70), cue("fume", 0.30, "stone", (560, 780), till=0.60, every=0.03, behind=True, size=180, way=[0.6, -0.6], go=140), send("gust", "neck", (120, 600), 0.44, of="fume", hard=1.8), cue("fume", 0.66, "foe", (0, -50), size=260)], impact=0.65, fx="hex_all", top=0.12)
    # iron on stone, and he will not stop when it begins to spit
    pull = lambda t, d: K(t, "io", b=H(2 * d, 8 * d, 2, leg_fn_1=-14 * d, leg_ff_1=12 * d, leg_hn_1=12 * d, leg_hf_1=-12 * d), s={"spine_1": [12, 4 if d > 0 else 0]})
    s.move("Sparks off the Tyre", "tyre", 2.2, [pull(0.14, 1), pull(0.27, -1), pull(0.39, 1), pull(0.50, -1), pull(0.60, 1), K(0.95, "io", b=Z, s=O)] + grind(0.12, 0.62, 1.2, 24), [cue("embers", 0.18, "stone", RIM, till=0.62, every=0.014, n=5, way=[1, -0.5], hard=1.5), cue("embers", 0.22, "stone", (372, 480), till=0.62, every=0.02, n=4, way=[1, -0.2], hard=1.3), cue("light", 0.30, "stone", RIM, size=700, e="fire", hard=2.0, **{"for": 0.9}), send("along", "floor", (330, 0), 0.32, of="fire", hard=0.8), cue("sparks", 0.60, "foe", (0, -60), n=16), cue("shake", 0.30, size=4, **{"for": 0.8})], impact=0.60, fx="quake", top=0.14)
    # head down, all four feet set, and nothing in the world will move him
    s.move("Lean into the Collar", "lean", 2.1, [K(0.16, "io", b=H(-2, -7, 0)), K(0.32, "io", b=H(5, 17, 6, leg_fn_1=-15, leg_ff_1=-7, leg_hn_1=13, leg_hf_1=17), s={"spine_1": [18, -10]}), K(0.40, "snap", b=H(6, 19, 7, leg_fn_1=-16, leg_ff_1=-8, leg_hn_1=14, leg_hf_1=18), s={"spine_1": [22, -11]}), K(0.80, "lin", b=H(6, 18, 6, leg_fn_1=-16, leg_ff_1=-8, leg_hn_1=14, leg_hf_1=18), s={"spine_1": [22, -11]}), K(0.97, "io", b=Z, s=O)], [cue("stamp", 0.32, "floor", (200, 0), size=240, n=8), cue("stamp", 0.36, "floor", (-80, 0), size=240, n=8), snort(0.44), snort(0.60), cue("shards", 0.40, "beam", (560, 700), n=6, col="6a4e36"), cue("shake", 0.40, size=3)], impact=0.40, fx="ward")
    # once round. You see him go into it, step after step, faster than he can; and you have forgotten what is behind him
    s.move("The Full Turn", "turn", 2.7, [pull(0.10, 1), pull(0.20, -1), pull(0.29, 1), pull(0.37, -1), pull(0.44, 1), K(0.50, "io", b=H(-5, -13, -7), s={"spine_1": [-6, 0], "stone": [-10, -12], "beam": [-10, -12]}), K(0.57, "in", b=dict(H(6, 16, 6, leg_fn_1=-10, leg_hn_1=10), stone=-7, beam=-4), s={"spine_1": [26, 10], "stone": [64, 8], "beam": [64, 8]}), K(0.60, "out", b=dict(stone=-5, beam=-2), s={"stone": [70, 12], "beam": [70, 12]}), K(0.72, "lin", b=dict(H(5, 13, 4, leg_fn_1=-10, leg_hn_1=10), stone=-5, beam=-2), s={"spine_1": [24, 10], "stone": [68, 10], "beam": [68, 10]}), K(0.95, "io", b=Z, s=dict(O))] + grind(0.06, 0.46, 1.0, 20)[:-1],
        [cue("embers", 0.20, "stone", RIM, till=0.58, every=0.02, n=4, way=[1, -0.4], hard=1.2), snort(0.2), snort(0.37), cue("stamp", 0.57, "floor", (100, 0), size=520, n=20, hard=1.2), cue("shards", 0.57, "stone", (480, 860), n=20, col="6a4e36", hard=1.8, way=[1, -0.8]), cue("shake", 0.57, size=18, **{"for": 0.7}), send("along", "floor", (300, 0), 0.24, of="dust", hard=1.9), send("hurl", "stone", (470, 780), 0.24, col="7a6a55", n=10, high=60.0, big=1.5), cue("dust", 0.645, "foe", size=260)], impact=0.645, fx="crush", big=True, edge={"bone": "none"}, top=0.44)
    # one spark goes where they had all been careful not to let one go
    s.move("The Trough Flashes", "flash", 2.1, grind(0.06, 0.28, 0.9, 10) + [K(0.10, "io", b=H(0, 6, 2)), K(0.30, "snap", b=H(-2, -8, -9)), K(0.34, "lin", b=H(-2, -8, -9)), K(0.40, "snap", b=H(-9, -15, -12, leg_fn_1=-20, leg_ff_1=-26, leg_fn_2=22, leg_ff_2=26, tail=20), s={"spine_1": [14, -6], "stone": [0, -10]}), K(0.52, "io", b=H(3, 10, 5), s={"spine_1": [4, 6], "stone": [0, 0]}), K(0.70, "lin", b=H(3, 9, 4)), K(0.96, "io", b=Z, s=O)],
        [cue("sparks", 0.10, "stone", TYRE, till=0.29, every=0.04, n=6, way=[0.6, -0.6]), cue("sparks", 0.30, "mill", TROUGH, n=4, hard=0.5), cue("flame", 0.33, "mill", (470, 870), size=60), cue("flame", 0.35, "mill", (540, 870), size=80), cue("powder", 0.385, "mill", TROUGH, hard=0.55), cue("shake", 0.385, size=14, **{"for": 0.6}), send("along", "mill", (400, 880), 0.24, of="fire", hard=1.8), send("fire", "mill", (420, 850), 0.22, hard=1.5), cue("powder", 0.465, "foe", (0, -50), hard=0.5)], impact=0.46, fx="crush", big=True, edge={"bone": "none"}, top=0.30)
    for c in s.d.values():      # his hooves are on the floor already
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            q = k.get("s", {}).get("spine_1")
            if q and q[1] > 0: k["s"]["spine_1"] = [q[0], 0]
    return s.d


# ================================================================== the Pyre
def saint_unending():
    """Nine hundred years on the same fire. She does not fight you; she prays, and things happen. Bound to the stake at waist and knee: only the breast, the arms from the elbow, the head and what burns are hers
    to move, and she moves them as if they hurt. Rules here: the black fire answers her, never the other way about. Fault to expect: a doll nodding."""
    s = Ruler("saint_unending", auto_dyn=False)
    b = lambda bo, h, j=0, a=0, **k: dict(dict(body=bo, head=h, jaw=j, arms=a), **k)
    Z = dict(b(0, 0), halo=0, hair_smoke=0)
    F = lambda back, front, r=0: {"flames_back": [0, round(-back * (0.3 if back > 0 else 1))], "flames_front": [0, round(-front * (0.3 if front > 0 else 1))],      # (raised far they leave the wood)
                                   "flame_reach": [r, -r * 0.4]}
    HOT = lambda t, till, e, size, at=(330, 760), on="flames_front": cue("flame", t, on, at=at, black=True, till=till, every=e, size=size, way=[0.7, -1], **{"for": 0.8})
    # she draws breath and it stoops with her; she lifts her face and it stands up, and goes out along the floor to all who came to watch
    s.move("Pyre of the Faithful", "pyre", 2.2, [K(0.20, "io", b=b(3, 12, 0, 5), s=F(-26, -20, -8)), K(0.32, "lin", b=b(3, 13, 0, 5), s=F(-30, -24, -10)), K(0.44, "snap", b=b(-4, -19, 20, -10, hair_smoke=-9), s=F(64, 46, 34)), K(0.52, "io", b=b(-3, -16, 14, -9), s=F(44, 32, 24)), K(0.60, "io", s=F(58, 42, 34)), K(0.72, "lin", b=b(-3, -16, 12, -9, hair_smoke=-5), s=F(50, 36, 30)), K(0.96, "io", b=Z, s=F(0, 0))],
        [HOT(0.42, 0.66, 0.018, 190), HOT(0.42, 0.66, 0.03, 160, (620, 770)), cue("embers", 0.43, "flames_front", (440, 740), till=0.68, every=0.03, n=8, hard=1.3), cue("light", 0.43, "flames_front", (450, 700), size=1000, e="fire", hard=3.0, **{"for": 0.9}), cue("shake", 0.44, size=5, **{"for": 0.5}), send("along", "floor", (200, 0), 0.34, of="black", hard=1.5), cue("flame", 0.60, "foe", at=(0, 4), black=True, size=140)], impact=0.595, fx="quake")
    # she opens her eyes and looks. It takes her a long time to come round to you
    s.move("Martyr's Gaze", "gaze", 2.7, [K(0.16, "io", b=b(-2, -12, 0, -4)), K(0.30, "lin", b=b(-2, -13, 0, -4)), K(0.50, "io", b=b(7, 18, 0, 8, halo=22), s=dict(F(-16, -12), head=[12, 6])), K(0.78, "lin", b=b(7, 19, 3, 9, halo=48), s=dict(F(-18, -14), head=[13, 7])), K(0.97, "io", b=dict(Z, halo=60), s=dict(F(0, 0), head=[0, 0])), K(1.0, "lin", b=dict(halo=60))],
        [cue("light", 0.42, "halo", (449, 160), size=1300, e="fire", hard=3.2, **{"for": 1.8}), cue("ash", 0.48, "foe", (0, -190), till=0.72, every=0.05, size=90, way=[0, 1], go=60), cue("shake", 0.52, size=2, **{"for": 0.8})], impact=0.56, fx="hex_all")
    # nothing comes out of her mouth for a while. Then what does is not hot
    s.move("Hollow Flame", "hollow", 2.0, [K(0.22, "io", b=b(-3, -8, 4, -14)), K(0.34, "lin", b=b(-3, -9, 5, -15)), K(0.44, "snap", b=b(5, 5, 27, 9, hair_smoke=12), s=F(10, 8, 30)), K(0.62, "lin", b=b(5, 4, 24, 8), s=F(8, 6, 30)), K(0.95, "io", b=Z, s=F(0, 0))],
        [cue("drawn", 0.20, "jaw", (400, 210), till=0.40, every=0.06, size=80, n=10), send("void", "jaw", (400, 210), 0.36, hard=1.3), send("fire", "flames_front", (330, 740), 0.32, hard=0.9, black=True), cue("flame", 0.60, "foe", at=(0, 0), black=True, size=120)], impact=0.595, fx="crush", big=True, edge={"bone": "none"})
    # they thought they had tied her with it. It comes off her like a rosary off a wrist, and the last of you is on the other end
    s.move("Chains of Devotion", "chains", 2.3, [K(0.16, "io", b=b(4, 8, 0, 8)), K(0.27, "snap", b=b(-4, -10, 9, -16)), K(0.40, "lin", b=b(-4, -9, 6, -15)), K(0.52, "io", b=b(3, 10, 0, 10)), K(0.58, "io", b=b(-1, 2, 0, -6)), K(0.70, "io", b=b(4, 14, 0, 12)), K(0.80, "lin", b=b(4, 14, 0, 12)), K(0.97, "io", b=Z)],
        [cue("sparks", 0.25, "arms", (365, 345), n=14, way=[1, -0.2]), cue("send", 0.26, "arms", (365, 345), what="tether", of="chain", last=True, high=90.0, hold=1.05, home=0.35, **{"for": 0.34}), cue("sparks", 0.405, "foe", (0, -80), n=12), cue("flame", 0.42, "foe", at=(0, -10), black=True, till=0.66, every=0.05, size=90)], impact=0.405, fx="melee", edge={"bone": "none"})
    # the same words. Down, and up, and down. The fire kneels too
    pr = [k for i in range(3) for k in (K(0.12 + 0.24 * i, "io", b=b(4, 15 + 2 * i, 3, 7), s=F(-22, -16)), K(0.20 + 0.24 * i, "lin", b=b(4, 16 + 2 * i, 7, 7), s=F(-22, -16)), K(0.28 + 0.24 * i, "io", b=b(0, 2, 2, -2), s=F(8, 6)))]
    s.move("Unending Prayer", "prayer", 2.8, pr + [K(0.96, "io", b=Z, s=F(0, 0))], [cue("light", 0.12 + 0.24 * i, "halo", (449, 160), size=620 + 160 * i, e="fire", hard=1.4 + 0.5 * i, **{"for": 0.6}) for i in range(3)] + [cue("ash", 0.10, "flames_back", (600, 620), till=0.66, every=0.07, size=60, way=[-0.3, -1], go=70)], impact=0.44, fx="ward")
    # the one they were afraid of. Everything goes out. It is a moment before you see that it is still burning
    s.move("The Black Pyre", "black", 2.8, [K(0.18, "io", b=b(4, 16, 0, 9), s=F(-60, -46, -20)), K(0.36, "lin", b=b(4, 17, 0, 9), s=F(-66, -50, -20)), K(0.46, "snap", b=b(-7, -27, 27, -26, halo=40, hair_smoke=-16), s=F(96, 70, 54)), K(0.55, "io", b=b(-5, -22, 20, -22, halo=90), s=F(70, 52, 44)), K(0.63, "io", s=F(92, 66, 54)), K(0.76, "lin", b=b(-5, -22, 18, -22, halo=170, hair_smoke=-10), s=F(80, 58, 50)), K(0.96, "io", b=dict(Z, halo=180), s=F(0, 0)), K(1.0, "lin", b=dict(halo=180))],
        [cue("drawn", 0.20, "body", (470, 400), till=0.42, every=0.05, size=170, n=20, hard=1.4), cue("smoke", 0.44, "flames_front", (450, 700), till=0.74, every=0.012, size=260, way=[0.3, -1], go=230, col="15101c", behind=True, **{"for": 1.8}), dict(HOT(0.45, 0.72, 0.016, 210), behind=True), dict(HOT(0.45, 0.72, 0.016, 210, (620, 770)), behind=True), send("void", "flames_front", (330, 660), 0.40, hard=1.0), send("along", "floor", (200, 0), 0.40, of="black", hard=1.5), cue("shake", 0.46, size=10, **{"for": 0.8}), cue("light", 0.45, "body", (470, 300), size=1200, e="lightning", hard=1.8, **{"for": 0.4})], impact=0.635, fx="quake")
    return s.d


def iron_bull():
    """An oven in the shape of a bull. It is bolted to its hearth and weighs what a church weighs, so only the neck and the rock of the body are left to it; everything rings when it stops. The voices are
    not its own. Rules here: weight, iron stops dead and trembles after. Fault to expect: it slides on its hooves."""
    s = Ruler("iron_bull", runs=False, auto_dyn=False, dyn={"nose_ring": "hang"}, tether={"nose_chain": {"to": "heap", "end": [176, 1338]}}, burrows=["nose_chain"])
    b = lambda bo, h, j=0: dict(body=bo, head=h, jaw=j)
    S = lambda bx, by, hx=0, hy=0: {"body": [bx, by], "head": [hx, hy]}
    Z, O = b(0, 0), S(0, 0)
    ring = lambda t, a=1.0: [K(round(t + 0.02 * i, 3), "lin", b=dict(body=round((-1) ** i * a * (1 - i / 7.0), 2))) for i in range(7)]
    NOSE, MOUTH = (60, 730), (260, 760)
    snort = lambda t, till=None: cue("smoke", t, "pipe_smoke", (50, 690), size=92, way=[1, 0.75], go=170) if till is None else cue("smoke", t, "pipe_smoke", (50, 690), till=till, every=0.03, size=92, way=[1, 0.7], go=200)
    # chin to its breast, back on its bolts, and the whole forge of it goes forward the length of its neck
    s.move("Ram", "ram", 2.0, [K(0.18, "io", b=b(1.6, 17), s=S(-26, -4, -14, 8)), K(0.34, "lin", b=b(1.9, 20), s=S(-32, -5, -18, 10)), K(0.44, "in", b=b(-2.2, 24), s=S(62, 8, 168, 44)), K(0.62, "lin", b=dict(head=22), s=S(56, 7, 156, 42)), K(0.95, "io", b=Z, s=O)] + ring(0.46, 0.9),
        [snort(0.10), snort(0.24), cue("sparks", 0.36, "body", (560, 1130), n=14, way=[-0.6, -0.6]), cue("stamp", 0.44, "floor", (420, 0), size=520, n=14), cue("shake", 0.44, size=11, **{"for": 0.5}), cue("sparks", 0.44, "head", (40, 300), n=24, way=[1, 0], hard=1.4), send("along", "floor", (440, 0), 0.14, of="dust", hard=2.0), send("clang", "head", (40, 420), 0.13, hard=1.3)], impact=0.51, fx="crush", big=True, edge={"bone": "none"})
    # low, and up; and across, and up again: the stump first and then the horn that is left
    s.move("Snapped Horn", "horn", 2.1, [K(0.16, "io", b=b(-1.5, 22), s=S(26, 10, 108, 62)), K(0.25, "lin", b=b(-1.6, 24), s=S(28, 11, 118, 68)), K(0.33, "snap", b=b(1.2, -10), s=S(22, -4, 136, -18)), K(0.46, "io", b=b(-1.6, 23), s=S(30, 11, 112, 70)), K(0.56, "snap", b=b(1.6, -18), s=S(24, -6, 146, -30)), K(0.70, "lin", b=b(1.4, -16), s=S(22, -5, 136, -28)), K(0.95, "io", b=Z, s=O)],
        [snort(0.20), cue("dust", 0.25, "floor", (620, 0), size=260), cue("sparks", 0.28, "floor", (660, -20), n=10, way=[1, -0.6]), dict(send("along", "floor", (640, 0), 0.14, of="dust", hard=1.1), **{"with": 0.395}), cue("sparks", 0.52, "floor", (680, -20), n=14, way=[1, -0.6], hard=1.3), send("along", "floor", (640, 0), 0.14, of="dust", hard=1.6), cue("shake", 0.56, size=6)], impact=0.62, hits=[0.395, 0.62], fx="crush", edge={"bone": "none"}, top=0.16)
    # a pipe was let into its throat so that what was said inside should sound like a bull. It does not
    s.move("The Bellow", "bellow", 2.5, [K(0.18, "io", b=b(0.8, 11), s=S(-8, 4)), K(0.28, "lin", b=b(0.9, 12), s=S(-8, 5)), K(0.40, "io", b=b(1.6, -22, 19), s=S(-4, -10, 0, -12))] + [K(round(0.43 + 0.022 * i, 3), "lin", b=dict(jaw=19 + (4 if i % 2 else -3), body=1.6 + (0.25 if i % 2 else -0.25))) for i in range(13)] + [K(0.72, "lin", b=dict(head=-21)), K(0.80, "io", b=b(-0.4, 6, 0), s=S(0, 2)), K(0.96, "io", b=Z, s=O)],
        [cue("smoke", 0.39, "jaw", MOUTH, till=0.72, every=0.02, size=150, way=[1, 0.1], go=420, **{"for": 1.5}), cue("flame", 0.40, "jaw", at=(200, 790), black=True, till=0.70, every=0.03, size=120, way=[1.5, 0], lie=1.0), cue("smoke", 0.42, "body", (590, 520), till=0.70, every=0.05, size=90), cue("smoke", 0.42, "body", (950, 640), till=0.70, every=0.05, size=100), cue("shake", 0.40, size=5, **{"for": 1.0}), send("gust", "jaw", MOUTH, 0.36, of="smoke", hard=1.9), send("jet", "jaw", (200, 790), 0.32, hard=1.1, black=True)], impact=0.59, fx="quake", lands="black")
    # the hearth is fed from below. It goes dark blue, and then it goes white at the seams, and it is quite still
    s.move("Stoke the Hearth", "stoke", 2.4, [K(0.20, "io", b=b(-0.6, 8), s=S(0, 8)), K(0.42, "io", b=b(0.8, -6, 4), s=S(0, -12)), K(0.78, "lin", b=b(0.8, -5, 3), s=S(0, -11)), K(0.97, "io", b=Z, s=O)],
        [cue("flame", 0.16, "root", at=(700, 1130), black=True, till=0.72, every=0.015, size=170, behind=True), cue("flame", 0.20, "root", at=(900, 1130), black=True, till=0.72, every=0.018, size=200, behind=True), cue("flame", 0.24, "root", at=(1120, 1130), black=True, till=0.72, every=0.02, size=180, behind=True), cue("embers", 0.30, "body", (900, 1000), till=0.72, every=0.03, n=7), cue("light", 0.34, "body", (860, 1000), size=1200, e="fire", hard=2.6, **{"for": 1.4}), snort(0.44, 0.60)], impact=0.44, fx="ward")
    # they have found a rivet that gives
    s.move("The Seams Split", "seams", 2.4, [K(round(0.08 + 0.022 * i, 3), "lin", b=b(round((-1) ** i * (0.2 + 0.07 * i), 2), round((-1) ** i * 0.12 * i, 2), 1.5 if i % 2 else 0)) for i in range(16)] + [K(0.45, "snap", b=b(-2.4, -18, 21), s=S(10, -10, 10, -8)), K(0.53, "snap", b=b(1.4, -10, 9)), K(0.60, "snap", b=b(-1.8, -18, 20)), K(0.72, "lin", b=b(-1.2, -14, 12), s=S(6, -6, 6, -4)), K(0.96, "io", b=Z, s=O)],
        [cue("seam", 0.45 + 0.02 * i, "body", p, to=q, of="black", w=w, **{"for": 0.95}) for i, (p, q, w) in enumerate((((664, 236), (648, 486), 11), ((1030, 420), (1196, 436), 8), ((900, 330), (880, 560), 9), ((560, 596), (770, 640), 8), ((1250, 400), (1336, 520), 7)))] + [cue("flame", 0.47 + 0.013 * i, "body", at=p, black=True, size=z, way=[0.5, -1], smoke=0.0, **{"for": 0.5 + 0.04 * (i % 3)}) for i, (p, z) in enumerate((((660, 300), 46), ((652, 420), 30), ((1090, 426), 34), ((1180, 434), 52), ((896, 400), 40), ((884, 520), 26), ((640, 614), 30), ((740, 634), 44), ((1290, 450), 36)))] + [cue("smoke", 0.20, "body", (680, 200), till=0.72, every=0.06, size=90), cue("shake", 0.12, size=3, **{"for": 1.2}), cue("shake", 0.45, size=13, **{"for": 0.7}), send("jet", "jaw", (230, 780), 0.30, hard=1.2, black=True)], impact=0.59, fx="quake", lands="black", big=True, top=0.36)
    # its head goes up as far as the neck lets it, and the whole weight of it comes down on the forelegs (they are drawn in one with the hearth: lifting them waits for the 3D figure). You hear them inside all go to the back; and then all come forward again
    s.move("Iron Weight", "weight", 2.3, [K(0.14, "io", b=b(-1, 7), s=S(6, 8)), K(0.36, "io", b=b(2.0, -26, 8), s=S(-14, -5, 6, -44)), K(0.46, "lin", b=b(2.2, -28, 9), s=S(-16, -5, 6, -50)), K(0.545, "heave", b=b(-2.6, 24, 0), s=S(16, 16, 20, 44)), K(0.68, "lin", b=dict(head=22), s=S(12, 12, 16, 40)), K(0.95, "io", b=Z, s=O)] + ring(0.56, 1.2),
        [snort(0.30), cue("dust", 0.22, "root", (560, 1130), size=300), cue("stamp", 0.545, "floor", (380, 0), size=1000, n=30, hard=1.6), cue("shards", 0.545, "root", (520, 1150), n=20, col="6b3f34", hard=1.7), cue("shake", 0.545, size=20, **{"for": 0.8}), send("along", "floor", (420, 0), 0.16, of="dust", hard=2.0)], impact=0.61, fx="crush", big=True, edge={"bone": "none"})
    return s.d


def confessor():
    """You see one hand of his and part of a face. The rest is furniture. He is patient, he listens with his head on one side, and the hand does whatever is necessary. Rules here: small, exact, clerical; the
    violence is over before the manner changes. Fault to expect: the arm waved like a flag from its shoulder."""
    s = Ruler("confessor", auto_dyn=False, dyn={"rosary": "hang", "lamp": "hang"})
    Z = dict(head=0, jaw=0, arm=0, hand=0, curtain=0, penitent_l=0, penitent_r=0, penitent_l_head=0, penitent_r_head=0, bell_pull=0)
    O = {k: [0, 0] for k in ("head", "arm", "bell_pull", "penitent_l", "penitent_r")}
    A = lambda arm, hand, h=0, j=0, **k: dict(arm=arm, hand=hand, head=h, jaw=j, **k)
    # nearer. The finger crooks, and it need not be the hand that fetches you
    s.move("To the Grille", "grille", 2.4, [K(0.16, "io", b=A(-18, -16, 5), s={"head": [8, 6]}), K(0.24, "io", b=A(-20, 14, 6), s={"head": [10, 6]}), K(0.32, "io", b=A(-22, -20, 6, 4), s={"head": [12, 8]}), K(0.42, "lin", b=A(-22, -22, 6, 3), s={"arm": [26, -8]}), K(0.54, "heave", b=A(9, 18, -3, 0), s={"arm": [-12, 6], "head": [14, 10]}), K(0.72, "lin", b=A(8, 16, -4, 5), s={"arm": [-12, 6], "head": [16, 10]}), K(0.96, "io", b=Z, s=O)],
        [cue("send", 0.27, "hand", (330, 780), what="tether", of="rope", last=True, high=70.0, hold=0.85, home=0.35, hard=0.8, **{"for": 0.34}), cue("flame", 0.43, "foe", at=(0, -10), black=True, till=0.64, every=0.05, size=90), cue("smoke", 0.42, "foe", (0, -90), size=150, col="1a1420"), cue("smoke", 0.60, "head", (600, 420), till=0.76, every=0.04, size=70, way=[1, 0], go=60, col="2a2038")], impact=0.42, fx="hex")
    # the bell is for the next one
    s.move("Call a Penitent", "call", 2.4, [K(0.08, "io", b=dict(head=-12), s={"head": [-10, 4]}), K(0.30, "lin", b=dict(head=-14), s={"head": [-12, 5]}), K(0.12, "in", b=dict(bell_pull=0), s={"bell_pull": [0, 96]}), K(0.18, "out", b=dict(bell_pull=-5), s={"bell_pull": [0, -12]}), K(0.26, "in", s={"bell_pull": [0, 104]}), K(0.32, "out", b=dict(bell_pull=5), s={"bell_pull": [0, 0]}), K(0.36, "io", b=A(0, 0, -7, 0, curtain=0)), K(0.42, "snap", b=dict(curtain=-3, penitent_r_head=-14)), K(0.54, "io", b=dict(penitent_r=-5, penitent_r_head=9, curtain=1.5, bell_pull=-2), s={"penitent_r": [16, -26]}), K(0.72, "lin", b=dict(penitent_r=-5, penitent_r_head=10, head=-6), s={"penitent_r": [18, -28]}), K(0.96, "io", b=Z, s=O)],
        [cue("dust", 0.12, "root", (867, 219), size=90), cue("ash", 0.28, "bell_pull", (867, 230), n=1, size=90, way=[0, 1]), cue("flame", 0.46, "root", at=(250, 900), black=True, till=0.70, every=0.04, size=90, behind=True), cue("embers", 0.48, "root", (250, 900), till=0.66, every=0.05, n=4), cue("stamp", 0.50, "floor", (400, 0), size=200, n=6)], impact=0.50, fx="buff")
    # it comes through the wood. Very fast, for a hand that was folded
    s.move("The Charred Hand", "beckon", 1.9, [K(0.18, "io", b=A(12, 10, 6), s={"arm": [-20, 8]}), K(0.34, "lin", b=A(14, 12, 7), s={"arm": [-26, 10]}), K(0.41, "snap", b=A(-34, -24, -6, 9), s={"arm": [78, -6], "head": [10, 4]}), K(0.45, "out", b=A(-30, 14, -6, 8), s={"arm": [84, 4]}), K(0.58, "lin", b=A(-29, 16, -6, 5), s={"arm": [80, 6]}), K(0.78, "io", b=A(2, 4, 3, 0), s={"arm": [0, 2]}), K(0.95, "io", b=Z, s=O)],
        [cue("shards", 0.40, "arm", (420, 660), n=12, col="3a2a2c", hard=1.5, way=[1, -0.3]), cue("shake", 0.41, size=6), send("fire", "hand", (330, 760), 0.18, hard=1.0, black=True), cue("burst", 0.49, "foe", at=(0, -80), black=True, size=210), cue("smoke", 0.42, "hand", (330, 760), till=0.70, every=0.03, size=110, col="2a2038"), cue("flame", 0.50, "foe", at=(0, -20), black=True, till=0.62, every=0.03, size=100)], impact=0.49, fx="crush", big=True, edge={"bone": "none"})
    # three Our Fathers. He counts them for you, with the beads
    lash = lambda i, a: [K(a, "io", b=A(-26 - 3 * i, -22, 5), s={"arm": [10, -10]}), K(a + 0.055, "snap", b=A(10 + 2 * i, 18, -4, 7), s={"arm": [18, 12]}), K(a + 0.10, "io", b=A(6, 10, 0, 0), s={"arm": [10, 6]})]
    s.move("Penance", "penance", 2.4, lash(0, 0.13) + lash(1, 0.32) + lash(2, 0.51) + [K(0.76, "lin", b=A(5, 8, 5)), K(0.96, "io", b=Z, s=O)],
        [x for i, a in enumerate((0.185, 0.375, 0.565)) for x in (cue("sparks", a, "rosary", (380, 880), n=8 + 4 * i, way=[1, -0.3]), cue("flame", a, "rosary", at=(370, 880), black=True, size=38 + 10 * i, behind=True), cue("shake", a, size=2 + 1.5 * i), dict(send("along", "floor", (330, 0), 0.14, of="black", hard=0.6 + 0.15 * i), **{"with": a + 0.045}))], impact=0.61, hits=[0.23, 0.42, 0.61], fx="crush", edge={"bone": "none"}, top=0.13)
    # down, and across. It costs him nothing
    s.move("Absolution", "absolve", 2.6, [K(0.16, "io", b=A(-30, -34, -3), s={"arm": [10, -30]}), K(0.32, "io", b=A(-12, -18, 6), s={"arm": [10, 10]}), K(0.42, "io", b=A(-26, -20, 2), s={"arm": [34, -16]}), K(0.52, "io", b=A(-12, -34, -3), s={"arm": [-14, -14]}), K(0.64, "io", b=A(-20, -26, 9, 4), s={"arm": [10, -10]}), K(0.80, "lin", b=A(-20, -24, 10, 0), s={"arm": [10, -10]}), K(0.96, "io", b=Z, s=O)],
        [cue("embers", 0.18, "hand", (330, 760), till=0.56, every=0.03, n=2, hard=0.2, way=[0, 1]), cue("light", 0.52, "hand", (330, 760), size=800, e="fire", hard=1.8, **{"for": 0.9}), cue("smoke", 0.56, "lamp", (537, 230), till=0.76, every=0.05, size=70, col="5a4a70")], impact=0.56, fx="heal")
    # the hand closes, as on a snuffer. It is the opposite of a snuffer
    s.move("Then Burn", "burn", 2.6, [K(0.18, "io", b=A(-24, -30, 8), s={"arm": [14, -24]}), K(0.34, "lin", b=A(-25, -32, 9), s={"arm": [14, -26]}), K(0.40, "snap", b=A(-8, 40, -9, 16), s={"arm": [14, 8], "head": [6, -2]}), K(0.46, "snap", b=dict(jaw=4)), K(0.51, "snap", b=dict(jaw=17, head=-11, curtain=-3)), K(0.56, "snap", b=dict(jaw=5)), K(0.61, "snap", b=dict(jaw=16, curtain=3)), K(0.72, "lin", b=dict(jaw=12, head=-9, arm=-7, hand=38)), K(0.96, "io", b=Z, s=O)],
        [cue("flame", 0.40, "root", at=(450, 420), black=True, till=0.74, every=0.018, size=170, behind=True), cue("flame", 0.41, "root", at=(860, 420), black=True, till=0.74, every=0.02, size=170, behind=True), cue("flame", 0.42, "root", at=(640, 170), black=True, till=0.74, every=0.02, size=200, behind=True), cue("flame", 0.43, "root", at=(300, 560), black=True, till=0.74, every=0.03, size=140, behind=True), cue("flame", 0.43, "root", at=(960, 540), black=True, till=0.74, every=0.03, size=140, behind=True), cue("smoke", 0.44, "root", (640, 120), till=0.76, every=0.02, size=260, behind=True, way=[0.3, -1], go=140, col="1a1420"),
         cue("light", 0.40, "root", (640, 400), size=1500, e="fire", hard=3.6, **{"for": 1.4}), cue("shake", 0.40, size=9, **{"for": 0.7}), send("along", "floor", (360, 0), 0.40, of="black", hard=1.7), send("void", "hand", (330, 760), 0.38, hard=0.8), cue("flame", 0.60, "foe", at=(0, 4), black=True, size=150)], impact=0.595, fx="quake")
    # they tell him about you. Both at once, one in each ear, and he nods
    wh = [k for i in range(9) for k in (K(round(0.18 + 0.055 * i, 3), "io", b=dict(penitent_l_head=(9 if i % 2 else 1), penitent_r_head=(-1 if i % 2 else -10))),)]
    s.move("The Penitents Whisper", "whisper", 2.6, [K(0.14, "io", b=dict(penitent_l=4, penitent_r=-4), s={"penitent_l": [16, 0], "penitent_r": [-16, 0], "head": [-8, 4]})] + wh + [K(0.24, "io", b=dict(head=9)), K(0.40, "io", b=dict(head=-8), s={"head": [8, 4]}), K(0.56, "io", b=dict(head=8, jaw=3), s={"head": [-6, 4]}), K(0.66, "io", b=dict(head=-5, jaw=10, penitent_l=4, penitent_r=-4), s={"head": [12, 6], "penitent_l": [16, 0], "penitent_r": [-16, 0]}), K(0.80, "lin", b=dict(head=-5, jaw=2)), K(0.97, "io", b=Z, s=O)],
        [cue("smoke", 0.20, "penitent_r_head", (300, 700), till=0.62, every=0.05, size=70, way=[-0.6, -0.8], go=100, col="4a3a66"), cue("smoke", 0.22, "penitent_l_head", (890, 700), till=0.62, every=0.05, size=70, way=[0.6, -0.8], go=100, col="4a3a66"), send("along", "floor", (330, 0), 0.40, of="black", hard=0.6), send("along", "floor", (250, 0), 0.34, of="black", hard=0.45)], impact=0.665, fx="hex_all", top=0.24)
    return s.d


# ================================================================== the Spire
def last_hour():
    """It is a machine and it is frightened of twelve. Tick, always; the big things in it move only on a tick, all of them on the same one. The man in the works does the rest by hand. Rules here: clockwork,
    everything has a stop it runs against; the ice breaks off where it turns. Fault to expect: hands that swim round the dial."""
    s = Ruler("last_hour", auto_dyn=False, dyn={"astrolabe": "hang", "chain_l": "hang", "chain_r": "hang"})
    G = lambda a: dict(gear_1=0, gear_2=round(-a * 1.35, 1), gear_3=round(-a * 1.6, 1), gear_2b=round(a * 2.24, 1), gear_3b=round(a * 2.59, 1))      # (the man sits in the great wheel: that one only shudders)
    Z = dict(G(0), hammer=0, bell=0, pendulum=0, hand_min=0, hand_hour=0, hand_sec=0, sunmoon=0, astronomer=0, astro_head=0, upperarm_na=0, forearm_na=0, hand_na=0, upperarm_fa=0, forearm_fa=0, case=0)
    def ticks(t0, t1, n, step=9.0, **k):
        """n teeth between t0 and t1: a jump, and dead still till the next."""
        out = []
        for i in range(n):
            t = t0 + (t1 - t0) * i / n
            now = lambda q: dict(G(step * q), hand_sec=-24 * q, **{a: b * q for a, b in k.items()})
            out += [K(round(t, 4), "lin", b=now(i)), K(round(t + 0.016, 4), "snap", b=dict(now(i + 1), gear_1=3.5)), K(round(t + 0.034, 4), "out", b=dict(gear_1=0))]
        return out + [K(round(t1, 4), "lin", b=now(n))]
    turns = lambda d: {b: 360.0 * round(v / 360.0) for b, v in d.items()}
    ice = lambda t, n=10: cue("chips", t, "case", (400, 700), n=n, hard=0.8, way=[0, 1], spread=1.4)
    STRIKE = lambda t, a=1.0: [K(t - 0.07, "io", b=dict(hammer=46 * a)), K(t - 0.035, "lin", b=dict(hammer=50 * a)), K(t, "in", b=dict(hammer=-46, bell=0)), K(t + 0.02, "out", b=dict(hammer=-3, bell=11 * a, case=-0.5 * a)), K(t + 0.07, "io", b=dict(bell=-8 * a, case=0.3 * a)), K(t + 0.12, "io", b=dict(bell=5 * a, case=0)), K(t + 0.17, "io", b=dict(bell=-2 * a)), K(t + 0.22, "io", b=dict(bell=0, hammer=0))]
    toll = lambda t, k=1.0: [cue("sparks", t, "bell", (850, 60), n=int(16 * k), way=[-0.4, -1], hard=k), cue("chips", t, "bell", (889, 200), n=int(12 * k), hard=0.8, way=[0, 1], spread=1.2), cue("shake", t, size=4 * k + 2, **{"for": 0.4}), cue("light", t, "bell", (889, 100), size=500 * k, e="lightning", hard=1.2 * k)]
    # it takes hold of the hammer a tooth at a time. One. It is meant for you
    s.move("Strike the Hour", "strike", 2.2, ticks(0.08, 0.34, 5) + STRIKE(0.46, 1.2) + [K(0.60, "lin", b=dict(G(45), hand_sec=-120)), K(0.95, "io", b=Z)], [ice(0.10, 5)] + toll(0.46, 1.6) + [cue("stamp", 0.47, "floor", (0, 0), size=500, n=8), send("along", "floor", (520, 0), 0.24, of="ice", hard=1.5), cue("spikes", 0.56, "foe", (0, 4), size=110, n=6)], impact=0.555, fx="crush", big=True, edge={"bone": "none"}, top=0.10)
    # it has been kept back for a hundred years, and it is let go, once each way; it is heavier than it looks, and there is lightning in the bob
    s.move("Pendulum", "pendulum", 2.4, [K(0.16, "io", b=dict(pendulum=26)), K(0.30, "io", b=dict(pendulum=-38)), K(0.44, "io", b=dict(pendulum=58)), K(0.50, "lin", b=dict(pendulum=61)), K(0.585, "in", b=dict(pendulum=-24)), K(0.63, "out", b=dict(pendulum=-66)), K(0.76, "io", b=dict(pendulum=34)), K(0.87, "io", b=dict(pendulum=-14)), K(0.96, "io", b=Z)] + ticks(0.06, 0.5, 4, 5)[:-1],
        [cue("arc", 0.20, "pendulum", (480, 900), till=0.62, every=0.05, to=[480, 938], to_on="case", w=1.4), cue("sparks", 0.60, "pendulum", (480, 880), n=20, way=[1, -0.4]), cue("shake", 0.60, size=5), send("lightning", "pendulum", (480, 870), 0.06, hard=1.3), cue("spikes", 0.67, "foe", (0, 0), size=84, n=5)], impact=0.665, fx="crush", edge={"bone": "none"}, top=0.44)
    # the quarters: three small ones, and one of you has stopped
    s.move("The Chime", "chime", 2.5, ticks(0.06, 0.5, 6, 4) + STRIKE(0.20, 0.55)[:5] + [K(0.25, "snap", b=dict(hand_min=-90, astro_head=-10, astronomer=-4)), K(0.30, "lin", b=dict(sunmoon=0))] + STRIKE(0.33, 0.75)[:5] + [K(0.345, "in", b=dict(pendulum=-34)), K(0.385, "snap", b=dict(hand_min=-180, sunmoon=-180, astro_head=8, astronomer=5)), K(0.42, "io", b=dict(pendulum=30))] + STRIKE(0.46, 1.0)[:5] + [
        K(0.43, "io", b=dict(upperarm_fa=0, forearm_fa=0)), K(0.49, "snap", b=dict(hand_min=-270, pendulum=0, astro_head=-20, astronomer=-9, upperarm_fa=-34, forearm_fa=-20)), K(0.70, "lin", b=dict(hand_min=-270, sunmoon=-180, astro_head=-18, astronomer=-8, upperarm_fa=-32, forearm_fa=-18)),
        K(0.64, "io", b=dict(hammer=0, bell=0, case=0)), K(0.96, "io", b=dict(Z, hand_min=-360, sunmoon=-360)), K(1.0, "lin", b=dict(hand_min=-360, sunmoon=-360))], [x for i, t in enumerate((0.20, 0.33, 0.46)) for x in toll(t, (0.45, 0.7, 1.0)[i])] + [cue("cold", 0.47, "case", (150, 300), size=200, way=[1, 0.2], go=260), send("lightning", "case", (150, 300), 0.08, hard=0.8), cue("spikes", 0.565, "foe", (0, 4), size=96, n=6), cue("cold", 0.56, "foe", (0, -70), size=230)], impact=0.56, fx="hex", top=0.13)
    # faster than it has ever gone, everything in it at once; and he puts up his hand; and nothing
    fast = [K(round(0.10 + 0.05 * i, 3), "lin", b=dict(G(34 * i), hand_min=-110 * i, hand_sec=-150 * i, hand_hour=-24 * i, sunmoon=-40 * i, pendulum=(26 if i % 2 else -26))) for i in range(8)]
    s.move("Stop All Clocks", "stop", 2.8, fast + [K(0.40, "io", b=dict(upperarm_fa=0, forearm_fa=0)), K(0.465, "snap", b=dict(upperarm_fa=-26, forearm_fa=-22, astro_head=-9, astronomer=-3, pendulum=0)), K(0.48, "lin", b=dict(G(34 * 7 + 8), hand_min=-780, hand_sec=-1064, hand_hour=-170, sunmoon=-284, case=0)), K(0.484, "lin", b=dict(case=-0.9)), K(0.51, "out", b=dict(case=0)), K(0.80, "lin", b=dict(G(246), hand_min=-780, hand_sec=-1064, hand_hour=-170, sunmoon=-284, upperarm_fa=-26, forearm_fa=-22, astro_head=-9, astronomer=-3, pendulum=0)), K(0.99, "io", b=dict(Z, hand_min=-720, hand_sec=-1080, sunmoon=-360, gear_1=0, gear_2=-360, gear_3=-360, gear_2b=720, gear_3b=720)), K(1.0, "lin", b=dict(hand_min=-720, hand_sec=-1080, sunmoon=-360, gear_1=0, gear_2=-360, gear_3=-360, gear_2b=720, gear_3b=720))],
        [ice(0.14, 8), ice(0.26, 10), ice(0.38, 14), cue("sparks", 0.20, "gear_1", (464, 700), till=0.46, every=0.04, n=5), cue("cold", 0.47, "case", (120, 330), till=0.58, every=0.02, size=100, way=[1, 0.35], go=380, **{"for": 1.6}), cue("shake", 0.475, size=8), cue("sparks", 0.47, "hand_min", (478, 130), till=0.56, every=0.03, n=4, hard=0.5), cue("sparks", 0.47, "hand_hour", (484, 190), till=0.56, every=0.04, n=3, hard=0.4), send("lightning", "case", (150, 290), 0.06, hard=1.0), send("gust", "case", (110, 400), 0.24, of="cold", hard=1.7), cue("spikes", 0.565, "foe", (0, 4), size=120, n=7)], impact=0.56, fx="hex_all", top=0.10)
    # the man in the works puts down what he was measuring and turns the key; the weights go up; it feels better
    # he takes the free end of the chain and hauls it down hand under hand, three times, and both weights go up by as much; between two pulls the wheel holds (the pieces: cut_pieces.py)
    AT, ONE = (176, 556), 42.0
    def pull(t, down, n, e="io", lean=0.0):      # his fist, `down` px below the top of its stroke; the chain run out by `n` pulls
        p = s.to(dict(astronomer=lean, astro_head=-lean * 0.8 + 4), "na", (AT[0], AT[1] + down), turn=-14)
        out = ONE * n; return K(round(t, 3), e, b=p, s={"astronomer": [24, 0], "weight_l": [0, -out], "weight_r": [0, -out], "pull_l": [0, out], "pull_r": [0, out], "pull2_l": [0, out / 2], "pull2_r": [0, out / 2]})
    HAUL = [pull(0.14, 0, 0, lean=-3)]
    for i in range(3):
        t = 0.18 + 0.19 * i
        HAUL += [pull(t, 0, i, "lin", -3), pull(t + 0.065, ONE, i + 1, "heave", 8), pull(t + 0.105, ONE, i + 1, "lin", 8)] + ([pull(t + 0.165, 0, i + 1, "io", -3)] if i < 2 else [])
    s.move("Wind the Spring", "wind", 3.0, HAUL + ticks(0.18, 0.70, 7, 14) + [pull(0.76, ONE - 6, 3, "io", 3), K(0.99, "io", b=Z, s=dict({q + d: [0, 0] for q in ("weight_", "pull_", "pull2_") for d in "lr"}, astronomer=[0, 0]))],
        [x for i in range(3) for x in (cue("chips", 0.20 + 0.19 * i, "weight_l", (85, 760), n=7, hard=0.7, way=[0, 1], spread=1.0), cue("chips", 0.21 + 0.19 * i, "weight_r", (887, 860), n=7, hard=0.7, way=[0, 1], spread=1.0), cue("sparks", 0.235 + 0.19 * i, "case", (107, 463), n=7, hard=0.5), cue("shake", 0.245 + 0.19 * i, size=2.5))]
        + [cue("light", 0.66, "case", (480, 384), size=800, e="lightning", hard=1.2, **{"for": 0.6})], impact=0.625, fx="ward", top=0.16, z=[[0.06, 0.92, {"@forearm_na": 22.45, "@hand_na": 22.5}]])
    # one more minute was all there was. The hand goes over it. After that it is only a matter of counting
    run = [K(round(0.10 + 0.04 * i, 3), "lin", b=dict(hand_min=-90 * i, hand_hour=-44 * i, sunmoon=-30 * i, **G(20 * i))) for i in range(9)]
    s.move("Midnight", "midnight", 3.4, run + [K(0.44, "lin", b=dict(hand_min=-714, hand_hour=-360, astronomer=0)), K(0.47, "snap", b=dict(hand_min=-720, astronomer=5, astro_head=10)), K(0.80, "lin", b=dict(hand_min=-720, hand_hour=-360, sunmoon=-240, astronomer=5, astro_head=10, **G(160))), K(0.99, "io", b=dict(Z, hand_min=-720, hand_hour=-360, sunmoon=-360, gear_1=0, gear_2=-360, gear_3=-360, gear_2b=720, gear_3b=720)), K(1.0, "lin", b=dict(hand_min=-720, hand_hour=-360, sunmoon=-360, gear_2=-360, gear_3=-360, gear_2b=720, gear_3b=720))] + [k for t, a in ((0.55, 1.0), (0.66, 1.4)) for k in STRIKE(t, a)[:5 if t < 0.6 else 8]],
        [ice(0.14, 10), ice(0.28, 14), cue("sparks", 0.12, "gear_1", (464, 700), till=0.44, every=0.03, n=6)] + toll(0.55, 1.3) + toll(0.66, 2.0) + [cue("dust", 0.66, "floor", (0, 0), size=900), cue("chips", 0.66, "case", (160, 200), n=18, hard=1.8, way=[0.6, -0.4], spread=1.6), cue("sparks", 0.56, "hand_min", (478, 130), till=0.74, every=0.03, n=5, hard=0.7), cue("sparks", 0.56, "hand_hour", (484, 190), till=0.74, every=0.04, n=3, hard=0.5), cue("cold", 0.66, "case", (110, 330), till=0.78, every=0.02, size=110, way=[1, 0.3], go=480, **{"for": 1.7}), cue("shake", 0.66, size=16, **{"for": 0.9}), send("lightning", "case", (150, 290), 0.05, hard=1.6), send("along", "floor", (520, 0), 0.24, of="ice", hard=1.8), send("gust", "case", (110, 420), 0.24, of="cold", hard=2.0), cue("spikes", 0.725, "foe", (0, 4), size=150, n=8)], impact=0.72, fx="quake", big=True, top=0.10)
    return s.d


def stilled_college():
    """Forty of them, and they have never agreed on anything but this. No one of them does anything: it goes through them, from the front bench to the back or from the back to the front, and those who are late
    look round to see what the others did. Rules here: a crowd is a wave with stragglers; frozen joints crack. Fault to expect: all the arms on one clock."""
    s = Ruler("stilled_college")
    B = json.load(open(os.path.join(OUT, "..", "rigs_li", "stilled_college.json")))["bones"]
    B0 = B
    N = sorted({int(b[1:].split("_")[0]) for b in B if b[0] == "s" and b[1:2].isdigit()})
    X = {i: B[f"s{i}_torso"]["pivot"] for i in N}
    SH, TO, GRIP = B["s14_arm_n"]["pivot"], B["s14_torso"]["pivot"], (412, 190)
    B = {b: q for b, q in B.items() if b not in ("s14_torso", "s14_arm_n", "mace")}      # the mace-bearer does not vote: the thing is in his hand
    def H(t, e, tor=0, arm=0, up=0):
        """His back, his arm, how far he lifts it; and the mace goes where his fist goes."""
        import math
        def turn(p, q, a): r = math.radians(a); x, y = p[0] - q[0], p[1] - q[1]; return q[0] + x * math.cos(r) + y * math.sin(r), q[1] - x * math.sin(r) + y * math.cos(r)
        g = turn(turn((GRIP[0], GRIP[1] - up), (SH[0], SH[1] - up), arm), TO, tor); m = B0["mace"]["pivot"]; k = turn(m, GRIP, tor + arm)      # the mace turns about its own pivot: give back the difference
        return K(round(t, 4), e, b=dict(s14_torso=tor, s14_arm_n=arm, mace=tor + arm), s={"s14_arm_n": [0, -up], "mace": [round(-(g[0] + (k[0] - GRIP[0]) - m[0]), 1), round(g[1] + (k[1] - GRIP[1]) - m[1], 1)]})
    lo, hi = min(p[0] for p in X.values()), max(p[0] for p in X.values())
    late = {i: ((X[i][0] - lo) / (hi - lo)) * 0.8 + 0.2 * ((i * 7) % 5) / 4.0 for i in N}      # 0 the front bench, 1 the back; none of them quite on time
    arms_b = [b for b in B if b.endswith("_arm") and b[0] == "b"]
    others = [b for b in ("mace", "lectern", "chart_arms") if b in B]
    ZERO = dict({f"s{i}_{q}": 0 for i in N for q in ("torso", "head", "arm_n", "arm_f")}, **{b: 0 for b in arms_b + others})
    ZERO = {b: v for b, v in ZERO.items() if b in B}
    def wave(t0, span, make, e="snap", back=False):
        """Through all of them: make(i) is what each does, when it gets to him."""
        out = []
        for i in N:
            b = {q: v for q, v in make(i).items() if q in B}
            out.append(K(round(t0 + span * ((1 - late[i]) if back else late[i]), 3), e, b=b))
        return out
    v = lambda i, n: ((i * 13 + n * 5) % 7 - 3) / 3.0      # a little of his own
    UP = lambda i: {f"s{i}_arm_n": -38 + 9 * v(i, 1), f"s{i}_arm_f": 0, f"s{i}_torso": -3 + 2 * v(i, 2), f"s{i}_head": -6 + 4 * v(i, 3)}
    HAND4 = (477, 162)
    crack = lambda t, till: cue("chips", t, "mass", (560, 480), till=till, every=0.03, n=3, hard=0.5, way=[0, 1], spread=1.3, big=0.6)
    MACE = lambda t: [H(t - 0.045, "io", up=46), H(t, "in", up=-8), H(t + 0.03, "out", up=0)]
    # those in favour. They go up from the front; there is one who looks round first. All of them come down, on you
    s.move("The Vote", "vote", 2.6, wave(0.10, 0.26, UP, "back") + [K(round(0.40 + 0.01 * (i % 5), 3), "lin", b={q: v2 for q, v2 in UP(i).items() if q in B}) for i in N] + [K(round(0.49 + 0.03 * late[i], 3), "snap", b={q: v2 for q, v2 in {f"s{i}_arm_n": 24 + 8 * v(i, 1), f"s{i}_arm_f": 10, f"s{i}_torso": 7 + 2 * v(i, 2), f"s{i}_head": 5 * v(i, 3)}.items() if q in B}) for i in N] + [K(0.76, "lin", b={q: v2 for i in N for q, v2 in {f"s{i}_arm_n": 24 + 8 * v(i, 1), f"s{i}_torso": 7 + 2 * v(i, 2)}.items() if q in B}), K(0.97, "io", b=ZERO)],
        [crack(0.12, 0.40), cue("chips", 0.50, "mass", (300, 450), n=26, hard=1.2, way=[1, -0.3], spread=1.2), send("lightning", "mass", (240, 420), 0.05, hard=1.2), cue("cold", 0.50, "floor", (330, -40), till=0.60, every=0.03, size=120, way=[1, 0], go=260), cue("spikes", 0.555, "foe", (0, 4), size=110, n=6), cue("shake", 0.50, size=4)], impact=0.55, fx="hex", top=0.40)
    # the mace, three times. Somebody at the back, whom nobody has recognised, has something to say, and points
    s.move("Point of Order", "order", 2.4, MACE(0.16) + MACE(0.28) + MACE(0.40) + wave(0.16, 0.10, lambda i: {f"s{i}_head": 9 * (1 if i % 2 else -1)}) + wave(0.40, 0.08, lambda i: {f"s{i}_head": -5, f"s{i}_torso": -2}) + [K(0.44, "io", b=dict(s4_torso=0), s={"s4_torso": [0, 0]}), K(0.52, "snap", b=dict(s4_torso=4, s4_arm_f=42, s4_arm_n=0, s4_head=4), s={"s4_torso": [-34, -116]}), K(0.76, "lin", b=dict(s4_torso=4, s4_arm_f=42, s4_arm_n=0), s={"s4_torso": [-34, -116]}), K(0.97, "io", b=ZERO, s={"s4_torso": [0, 0]})],
        [x for t in (0.16, 0.28, 0.40) for x in (cue("sparks", t, "mace", n=8, way=[0, -1]), cue("shake", t, size=2.5), cue("chips", t, "mass", (420, 300), n=6, hard=0.6))] + [send("frost", "s4_arm_f", HAND4, 0.28, hard=0.9, n=4, last=True), cue("cold", 0.53, "s4_arm_f", HAND4, size=60, way=[1, 0], go=200)], impact=0.63, fx="hex", top=0.11)
    # you are not a member. All the hands that are free
    s.move("Forest of Arms", "arms", 2.2, wave(0.10, 0.10, lambda i: {f"s{i}_arm_n": -20 + 8 * v(i, 1), f"s{i}_arm_f": -16, f"s{i}_torso": -5}, "io", True) + [K(round(0.12 + 0.02 * n, 3), "io", b={b: -30}) for n, b in enumerate(arms_b)] + [K(0.30, "lin", b={b: -32 for b in arms_b})] + wave(0.32, 0.12, lambda i: {f"s{i}_arm_n": 34 + 9 * v(i, 1), f"s{i}_arm_f": 26 + 9 * v(i, 2), f"s{i}_torso": 11, f"s{i}_head": -6}, "snap", True) + [K(round(0.36 + 0.018 * n, 3), "snap", b={b: 36 - 5 * (n % 3)}) for n, b in enumerate(arms_b)]
        + wave(0.50, 0.06, lambda i: {f"s{i}_arm_n": 14, f"s{i}_arm_f": 8, f"s{i}_torso": 2}, "snap") + [K(round(0.53 + 0.01 * n, 3), "snap", b={b: 10}) for n, b in enumerate(arms_b)] + [K(0.20, "io", off=[-12, 0]), K(0.43, "in", off=[40, 0]), K(0.60, "io", off=[18, 0]), K(0.74, "lin", off=[16, 0]), K(0.97, "io", off=[0, 0], b=ZERO)],
        [crack(0.12, 0.5), cue("stamp", 0.43, "floor", (300, 0), size=420, n=12, col="8fa4b4"), cue("chips", 0.45, "mass", (240, 560), n=24, hard=1.3, way=[1, -0.2]), cue("shards", 0.485, "foe", (20, -90), n=8, col="8fa4b4", way=[-1, -0.6]), cue("cold", 0.48, "foe", (0, -70), size=200), cue("shake", 0.45, size=6), send("along", "floor", (300, 0), 0.10, of="ice", hard=1.0)], impact=0.485, fx="crush", edge={"bone": "none"}, top=0.30)
    # all the heads go down together, near enough. It is so quiet that you can hear the pens
    pens = [K(round(0.32 + 0.032 * n + 0.01 * (i % 3), 3), "lin", b={q: v2 for q, v2 in {f"s{i}_arm_n": 12 + (4 if n % 2 else -4), f"s{i}_head": 14 + (1.5 if n % 2 else -1.5)}.items() if q in B}) for i in N for n in range(12)]
    s.move("Enter It in the Minutes", "minutes", 2.6, wave(0.10, 0.18, lambda i: {f"s{i}_head": 13, f"s{i}_torso": 4, f"s{i}_arm_n": 12}, "io") + pens + wave(0.76, 0.06, lambda i: {f"s{i}_head": -5, f"s{i}_torso": 0, f"s{i}_arm_n": 4}, "snap", True) + [K(0.97, "io", b=ZERO)], [cue("breath", 0.34 + 0.026 * n, f"s{i}_head", (B0[f"s{i}_head"]["pivot"][0] - 44, B0[f"s{i}_head"]["pivot"][1] - 24), size=46, way=[1, -0.2], go=60) for n, i in enumerate((N * 2)[:14])] + [cue("spikes", 0.38 + 0.03 * i, "floor", (330 - 130 * i, 6), size=110 - 8 * (i % 3), n=6) for i in range(5)], impact=0.42, fx="ward", top=0.31)
    # it begins at the back and by the time it gets to the front bench nobody can stop it
    s.move("The Wave Breaks", "wave", 2.6, wave(0.10, 0.10, lambda i: {f"s{i}_torso": -11 + 2 * v(i, 1), f"s{i}_head": -7, f"s{i}_arm_n": -14, f"s{i}_arm_f": -10}, "io") + wave(0.28, 0.02, lambda i: {f"s{i}_torso": -12 + 2 * v(i, 1)}, "lin") + wave(0.32, 0.20, lambda i: {f"s{i}_torso": 21 + 4 * v(i, 1), f"s{i}_head": 9, f"s{i}_arm_n": 30, f"s{i}_arm_f": 26}, "in", True) + [H(0.16, "io", -6), H(0.30, "lin", -8), H(0.47, "in", 12), H(0.74, "lin", 9), H(0.97, "io"), K(0.24, "io", off=[-18, 0]), K(0.34, "lin", off=[-20, 0]), K(0.535, "in", off=[54, 0]), K(0.58, "out", off=[60, 0]), K(0.74, "lin", off=[56, 0], b={q: v2 for i in N for q, v2 in {f"s{i}_torso": 15, f"s{i}_arm_n": 22}.items() if q in B}), K(0.97, "io", off=[0, 0], b=ZERO)],
        [crack(0.12, 0.54), cue("stamp", 0.535, "floor", (330, 0), size=760, n=26, col="8fa4b4", hard=1.4), cue("shake", 0.535, size=14, **{"for": 0.6}), cue("chips", 0.535, "mass", (230, 700), n=44, hard=1.9, way=[1, -0.5], spread=1.2), cue("cold", 0.54, "floor", (340, -30), till=0.64, every=0.018, size=170, way=[1, -0.1], go=380), send("along", "floor", (360, 0), 0.18, of="ice", hard=1.9), cue("spikes", 0.605, "foe", (0, 4), size=130, n=7)], impact=0.60, fx="quake", big=True, top=0.28)
    # carried. Feet on the benches, mace in the air. It has been getting colder the whole time
    st = [k for n, t in enumerate((0.36, 0.45, 0.54)) for k in (K(t - 0.045, "io", s={"mass": [0, -9 - 3 * n]}), K(t, "in", s={"mass": [0, 5]}))]
    s.move("The Motion Carried", "carried", 2.8, wave(0.08, 0.20, UP, "back", True) + st + [q for n, c in enumerate((0.36, 0.45, 0.54)) for q in (H(c - 0.045, "io", up=40 + 8 * n), H(c, "in", up=6))] + [H(0.60, "io", up=34), H(0.76, "lin", up=34), H(0.97, "io")] + [K(round(t + 0.012 * late[i], 3), "lin", b={q: v2 for q, v2 in {f"s{i}_head": h, f"s{i}_arm_n": -38 + 9 * v(i, 1) + 4 * (1 if h > 0 else -1)}.items() if q in B}) for i in N for t, h in ((0.31, -6), (0.36, 9), (0.41, -7), (0.45, 9), (0.50, -8), (0.54, 10))] + [K(0.76, "lin", b={q: v2 for i in N for q, v2 in UP(i).items() if q in B}, s={"mass": [0, 0]}), K(0.97, "io", b=ZERO, s={"mass": [0, 0]})],
        [crack(0.10, 0.30)] + [x for n, t in enumerate((0.36, 0.45, 0.54)) for x in (cue("stamp", t, "floor", (0, 0), size=420 + 150 * n, n=8 + 5 * n, col="8fa4b4"), cue("shake", t, size=4 + 3 * n))] + [cue("sparks", 0.44, "mace", (402, 60), till=0.64, every=0.035, n=4, hard=0.6, way=[0, -1]), cue("light", 0.54, "mass", (420, 90), size=1100, e="lightning", hard=2.4, **{"for": 0.5}), send("lightning", "mace", (402, 70), 0.05, hard=1.1), send("gust", "floor", (340, -50), 0.20, of="cold", hard=1.3), cue("spikes", 0.605, "foe", (0, 4), size=120, n=6)], impact=0.60, fx="hex_all", top=0.30)
    return s.d


def great_refractor():
    """Four tons of brass that turns on a bearing a child could move, and a man on a ladder who has been told where to look. Slow to start, silent, and it goes past the place and comes back to it. Rules
    here: one bearing; the man's eye never leaves the glass, so he bends as it moves; the weight hangs plumb. Fault to expect: the four sightings all alike."""
    s = Ruler("great_refractor", auto_dyn=False, dyn={"scarf": "hang", "board": "hang", "chains": "hang"})
    MAN = dict(torso=0, head=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0)
    Z = dict(MAN, tube=0, finder=0, dewcap=0, counterweight=0, drive=0)
    LENS = (120, 470)
    def eye(deg, **k):
        """The tube so many degrees down at the glass; he goes with the eyepiece at the other end of it, and the weight still hangs."""
        import math
        return dict(dict(tube=deg, torso=0, head=0, counterweight=0), **k)
    LEGS = json.load(open(os.path.join(OUT, "..", "rigs_li", "great_refractor.json")))["bones"]
    def knees(d):
        """His hips d px lower and both boots where they were."""
        import math
        out = {}
        for x in "nf":
            h, k, f = (LEGS[b + x]["pivot"] for b in ("thigh_", "shin_", "foot_"))
            a, b_ = math.dist(h, k), math.dist(k, f); fx, fy = f[0] - h[0], f[1] - h[1] - d; c = min(math.hypot(fx, fy), a + b_ - 0.1)
            way = math.atan2(fy, fx); inner = math.acos(max(-1, min(1, (a * a + c * c - b_ * b_) / (2 * a * c)))); t = way + inner      # the knee goes toward the glass
            kx, ky = a * math.cos(t), a * math.sin(t); s_ = math.atan2(fy - ky, fx - kx)
            th = -math.degrees(t - math.atan2(k[1] - h[1], k[0] - h[0])); sh = -math.degrees(s_ - math.atan2(f[1] - k[1], f[0] - k[0])) - th
            out.update({"thigh_" + x: round(th, 1), "shin_" + x: round(sh, 1), "foot_" + x: round(-th - sh, 1)})
        return out
    def S(key):      # where the eyepiece goes his eye goes: down with his knees, up on his toes and then with his neck
        import math
        if "tube" in key.get("b", {}):
            up = 254 * math.sin(math.radians(key["b"]["tube"])); toes = min(up, 9.0)
            key["pel"] = [0, round(-toes, 1)]; key.setdefault("s", {})["head"] = [0, round(toes - up, 1)]; key["b"].update(knees(-toes))
        return key
    crank = lambda t0, n, gap=0.035: [K(round(t0 + gap * i, 3), "snap" if i % 2 else "lin", b=dict(drive=(0.5 if i % 2 else -0.3))) for i in range(n)]
    click = lambda ts: [cue("sparks", t, "drive", (690, 840), n=4, way=[-0.5, -1], hard=0.6) for t in ts]
    def sight(rank, deg, over):
        """It travels, clicks, goes too far, comes back. And then the light comes down it the wrong way."""
        T = 0.10 + 0.05 * rank
        s.move(f"Sighted: Rank {rank}", f"sight_{rank}", 2.3 + 0.1 * rank, crank(0.05, 8) + [K(0.05, "io", b=eye(0)), K(round(T + 0.12, 3), "io", b=eye(over, finder=-3)), K(round(T + 0.22, 3), "io", b=eye(deg + (deg - over) * 0.35, finder=2)), K(round(T + 0.29, 3), "io", b=eye(deg, finder=0)), K(0.55, "lin", b=eye(deg, upperarm_n=-30, forearm_n=-46)), K(0.64, "lin", b=eye(deg)), K(0.66, "snap", b=eye(deg - 2.6, dewcap=1.5, upperarm_n=8, forearm_n=4)), K(0.74, "io", b=eye(deg + 0.5, dewcap=0)), K(0.82, "lin", b=eye(deg)), K(0.97, "io", b=Z)],
            click((0.08, 0.15, 0.22)) + [cue("light", round(T + 0.24, 3), "dewcap", LENS, size=420, e="frost", hard=1.6, **{"for": 0.9}), cue("light", 0.52, "foe", (0, -110), size=330, e="lightning", hard=1.4, **{"for": 0.5}), cue("chips", 0.60, "dewcap", LENS, n=8, hard=0.7, way=[1, 0.4]), send("lightning", "dewcap", LENS, 0.05, hard=1.1 + 0.1 * rank), cue("arc", 0.655, "dewcap", LENS, to=[60, 540], to_on="dewcap"), cue("cold", 0.655, "foe", (0, -80), size=200), cue("spikes", 0.66, "foe", (0, 4), size=84, n=5)], impact=0.65, fx="hex", top=round(T + 0.29, 3))
    sight(1, 5.5, 7.0); sight(2, 1.0, 5.0); sight(3, -4.5, 1.0); sight(4, -10.5, -13.0)
    # a pin has been working loose since the reign before last. The weight comes round on its arm, and the glass goes up like the other end of a plank
    s.move("Counterweight", "counterweight", 2.2, [K(0.16, "io", b=eye(-3, counterweight=9)), K(0.30, "io", b=eye(3, counterweight=-10)), K(0.42, "io", b=eye(-6, counterweight=18)), K(0.47, "lin", b=eye(-6.5, counterweight=19)), K(0.56, "in", b=eye(2, counterweight=-34)), K(0.61, "out", b=eye(4, counterweight=-38)), K(0.74, "io", b=eye(-3, counterweight=14)), K(0.86, "io", b=eye(1, counterweight=-6)), K(0.97, "io", b=Z)],
        [cue("sparks", 0.16, "pier", (936, 258), n=6), cue("sparks", 0.42, "pier", (936, 258), n=12, way=[0, 1]), cue("shake", 0.57, size=11, **{"for": 0.5}), cue("stamp", 0.57, "floor", (120, 0), size=460, n=16, col="8d9096"), cue("chips", 0.57, "counterweight", (700, 640), n=26, hard=1.7, way=[1, -0.3], spread=1.0), send("along", "floor", (260, 0), 0.24, of="dust", hard=1.6), cue("sparks", 0.57, "counterweight", (700, 640), n=24, way=[1, -0.4])], impact=0.665, fx="crush", big=True, edge={"bone": "none"}, top=0.42)
    # the glass is starred from side to side, so what comes out of it goes everywhere it can
    def cracked(name, clip_, deg, last):
        s.move(name, clip_, 2.3, crank(0.05, 6) + [K(0.20, "io", b=eye(deg * 1.2)), K(0.32, "io", b=eye(deg)), K(0.40, "lin", b=eye(deg, dewcap=0))] + [K(round(0.42 + 0.018 * i, 3), "lin", b=dict(dewcap=(1.6 if i % 2 else -1.6), tube=deg + (0.4 if i % 2 else -0.4))) for i in range(7)] + [K(0.56, "snap", b=eye(deg - 3, dewcap=-3)), K(0.72, "lin", b=eye(deg - 2.5, dewcap=-2)), K(0.97, "io", b=Z)],
            click((0.08, 0.16)) + [cue("arc", 0.36, "dewcap", (120, 400), till=0.56, every=0.05, to=[115, 560], to_on="dewcap", w=1.2), cue("light", 0.55, "dewcap", LENS, size=1100, e="lightning", hard=3.2, **{"for": 0.4}), cue("chips", 0.555, "dewcap", LENS, n=30, hard=1.8, way=[1, 0.1], spread=1.1), cue("cold", 0.56, "dewcap", LENS, till=0.66, every=0.02, size=230, way=[1, 0.1], go=330), cue("shake", 0.555, size=7), send("lightning", "dewcap", (110, 420), 0.05, hard=1.2), send("frost", "dewcap", LENS, 0.16, hard=0.9, n=4)], impact=0.60, fx="crush", big=True, edge={"bone": "none"}, top=0.32)
    cracked("Cracked Lens: Front", "lens_front", 3.8, False)
    cracked("Cracked Lens: Rear", "lens_rear", -6.0, True)
    for c in s.d.values():
        if isinstance(c, dict) and "keys" in c: c["keys"] = [S(k) for k in c["keys"]]
    return s.d


# ================================================================== the Frozen Fleet
def leviathan_ice():
    """There is a head, and a mile of the rest under the ice. The head is a door: two rows of teeth on one hinge. It has all the time there is, it hangs its little light out, and when it shuts it shuts once.
    Rules here: weight of water, the ice breaks wherever it moves, the light bobs plumb. Fault to expect: jaws that chatter."""
    s = Ruler("leviathan_ice", auto_dyn=False, burrows=["back", "skull", "jaw", "eye", "lure", "plates"])
    b = lambda j, l=0, e=0, **k: dict(dict(jaw=j, lure=l, eye=e), **k)
    P = lambda sx, sy, bx=0, by=0, px=0, py=0: {"skull": [sx, sy], "back": [bx, by], "plates": [px, py]}
    Z, O = dict(b(0), skull=0, back=0), P(0, 0)
    THROAT, TIP = (420, 600), (60, 720)
    crack = lambda t, n=10, x=0, k=1.0: [cue("chips", t, "floor", (x, -20), n=n, hard=1.0 * k, way=[0, -1], spread=1.2), cue("cold", t, "floor", (x, -20), size=240 * k, go=40)]
    # the jaw goes down as far as it goes, and what comes up out of it is older than the ice
    s.move("White Breath", "breath", 2.8, [K(0.18, "io", b=b(-9, 4), s=P(-10, 0)), K(0.36, "io", b=dict(b(11, -9), skull=-4), s=P(-6, -14, 0, -6)), K(0.46, "lin", b=dict(b(12, -10), skull=-4), s=P(-6, -16, 0, -8)), K(0.53, "in", b=dict(b(14, -4), skull=5), s=P(46, 34, 6, 6)), K(0.74, "lin", b=dict(b(13, -6), skull=6), s=P(52, 38, 6, 6)), K(0.84, "io", b=dict(b(-6, 5), skull=1), s=P(2, 4)), K(0.97, "io", b=Z, s=O)],
        [cue("breath", 0.50, "skull", (330, 610), till=0.74, every=0.012, size=150, way=[1, 0.05], go=760, col="dfeaf0", thick=0.5, **{"for": 1.25}), cue("chips", 0.44, "jaw", TIP, till=0.72, every=0.03, n=4, hard=1.0, way=[1, 0]), cue("shake", 0.42, size=3, **{"for": 1.2}), send("gust", "skull", (330, 610), 0.44, of="cold", hard=1.9), cue("spikes", 0.625, "foe", (0, -6), size=90, n=5)], impact=0.62, fx="hex_all")
    # it goes under. You look at where it was
    s.move("The Jaw Breaks Through", "jaw", 2.5, [K(0.14, "io", b=b(6, 4), s=P(-10, 10)), K(0.34, "io", b=b(-10, 12), s=P(-20, 170, 0, 60, 0, 6)), K(0.44, "lin", b=b(-10, 14), s=P(-10, 186, 0, 64, 0, 6)), K(0.53, "snap", b=dict(b(13, -16), skull=-9), s=P(70, -36, 10, -10, 0, -8)), K(0.58, "in", b=dict(b(-17, 8), skull=3), s=P(96, -4, 10, 0, 0, 0)), K(0.74, "lin", b=dict(b(-16, 4), skull=3), s=P(90, 0, 8, 0)), K(0.96, "io", b=Z, s=O)],
        crack(0.20, 10, 100) + crack(0.34, 14, 140) + [cue("chips", 0.42, "foe", (0, 0), n=10, hard=0.7, way=[0, -1]), cue("spikes", 0.50, "floor", (330, 6), size=170, n=8), cue("splash", 0.51, "floor", (280, -30), size=264, way=[1, -1]), cue("stamp", 0.52, "floor", (260, 0), size=560, n=20, col="b8c8d4"), cue("spikes", 0.565, "foe", (-54, -6), size=96, n=5), cue("spikes", 0.57, "foe", (54, -6), size=90, n=4), cue("splash", 0.565, "foe", (0, -20), size=190, way=[0.1, -1]), cue("shake", 0.565, size=14, **{"for": 0.5}), cue("shards", 0.58, "foe", (0, -120), n=12, col="b8c8d4", hard=1.4), send("along", "floor", (330, 6), 0.10, of="ice", hard=1.6)], impact=0.58, fx="crush", big=True, edge={"bone": "none"}, top=0.34)
    # down, all of it, till there is nothing on the ice but the light; and a long way below something turns over
    s.move("Sound the Depths", "sound", 2.9, [K(0.14, "io", b=b(-8, 6), s=P(-6, -12)), K(0.40, "io", b=b(-36, -6), s=P(-10, 420, 0, 210, 0, 8)), K(0.54, "io", b=b(-36, 8), s=P(-10, 430, 0, 220, 0, 8)), K(0.68, "io", b=b(-36, -7), s=P(-10, 424, 0, 216, 0, 8)), K(0.88, "io", b=b(-3, 5), s=P(0, -8, 0, -4)), K(0.98, "io", b=Z, s=O)],
        crack(0.22, 12, 0) + [cue("crown", 0.30 + 0.07 * i, "floor", (120 + 60 * i, 4), size=120 - 10 * i) for i in range(4)] + [cue("light", t, "lure", (110, 240), size=420, e="frost", hard=2.0, **{"for": 0.4}) for t in (0.44, 0.58)] + [cue("spikes", 0.40 + 0.03 * i, "floor", (330 - 160 * i, 6), size=130, n=7) for i in range(5)] + crack(0.86, 16, 60), impact=0.44, fx="ward")
    # up; more than you thought there was; and it lets itself fall
    s.move("Breach", "breach", 2.7, [K(0.16, "io", b=b(-9, 5), s=P(-6, 176, 0, 96)), K(0.24, "lin", b=b(-10, 6), s=P(-8, 190, 0, 104)), K(0.38, "out", b=dict(b(11, -16), skull=-15, back=-3), s=P(30, -82, 10, -40, 0, -26)), K(0.47, "lin", b=dict(b(12, -10), skull=-11, back=-2), s=P(40, -86, 14, -44, 0, -26)), K(0.545, "in", b=dict(b(-10, 18), skull=5, back=2), s=P(60, 16, 16, 12, 0, 12)), K(0.60, "out", b=dict(b(-6, 8), skull=3), s=P(56, 4, 12, 4, 0, -4)), K(0.74, "lin", b=dict(b(-5, 2), skull=2), s=P(50, 2, 10, 2, 0, 0)), K(0.96, "io", b=Z, s=O)],
        crack(0.27, 30, 60, 1.6) + [cue("splash", 0.30, "floor", (120, -96), size=308, way=[0.3, -1], rim=928), cue("splash", 0.32, "floor", (-140, -84), size=253, way=[-0.4, -1], rim=928), cue("shake", 0.30, size=7), cue("drip", 0.36, "skull", (300, 560), till=0.54, every=0.012, n=3, size=520), cue("stamp", 0.545, "floor", (180, 0), size=1000, n=34, col="b8c8d4", hard=1.7), cue("splash", 0.545, "floor", (300, -100), size=341, way=[1, -0.7], rim=930), cue("splash", 0.55, "floor", (120, -86), size=264, way=[0.6, -1], rim=930), cue("shake", 0.545, size=20, **{"for": 0.8}), send("breaker", "floor", (400, 0), 0.24, size=230), send("along", "floor", (380, 0), 0.26, of="ice", hard=1.0)], impact=0.635, fx="quake", big=True, top=0.16)
    # pretty. It brings the light nearer, and turns it a little. It has done this to better sailors
    s.move("Swallow Whole", "swallow", 3.0, [K(0.10, "io", b=b(6, 9)), K(0.20, "io", b=b(8, -8), s=P(-8, 0)), K(0.30, "io", b=b(9, 7), s=P(-14, 4)), K(0.40, "lin", b=b(10, 0), s=P(-22, 6)), K(0.455, "snap", b=dict(b(14, -26), skull=-5), s=P(110, -24, 14, 0)), K(0.49, "in", b=dict(b(-39, 18), skull=20), s=P(150, 30, 16, 0)), K(0.52, "lin", b=dict(b(-40, 12), skull=20), s=P(150, 32, 16, 0)), K(0.56, "io", b=dict(b(-40, 8), skull=6), s=P(92, 0, 6, -2)), K(0.62, "snap", b=dict(b(-26, -4), skull=2), s=P(66, -6, 0, -4)), K(0.66, "snap", b=dict(b(-40, 5), skull=6), s=P(56, 0, 0, -2)), K(0.76, "snap", b=dict(b(-15, 0), skull=-5), s=P(26, -4, 0, 4)), K(0.97, "io", b=Z, s=O)],
        [cue("light", t, "lure", (110, 240), size=460, e="frost", hard=1.8 + i * 0.4, **{"for": 0.45}) for i, t in enumerate((0.10, 0.20, 0.30))] + [cue("splash", 0.45, "floor", (300, -80), size=231, way=[1, -0.6], rim=930), cue("splash", 0.485, "foe", (0, -70), size=180, way=[-1, -0.6]), cue("spurt", 0.49, "foe", (0, -90), size=170, way=[-1, -0.4]), cue("crown", 0.49, "foe", (0, -14), size=120), cue("shake", 0.49, size=13, **{"for": 0.4}), cue("spurt", 0.50, "jaw", (120, 660), size=190, way=[0.4, 0.6]), cue("drip", 0.52, "jaw", (200, 700), till=0.8, every=0.02, n=2, size=260, wet="blood"), cue("shake", 0.62, size=4), cue("shake", 0.76, size=5), send("along", "floor", (340, 0), 0.10, of="water", hard=1.0)] + crack(0.45, 20, 200, 1.4), impact=0.49, fx="crush", big=True, edge={"bone": "none"})
    # the wind on the ice changes direction. It is going in there
    s.move("Draw Breath", "draw", 2.7, [K(0.14, "io", b=b(-7, 3)), K(0.36, "io", b=dict(b(9, -9), skull=-4), s=P(-12, -12, 0, -10)), K(0.62, "io", b=dict(b(12, -14), skull=-7), s=P(-20, -26, 0, -26)), K(0.80, "lin", b=dict(b(12, -14), skull=-7), s=P(-22, -28, 0, -30)), K(0.86, "in", b=dict(b(-14, 4), skull=-4), s=P(-14, -14, 0, -28)), K(0.98, "io", b=Z, s=O)], [cue("drawn", 0.24, "skull", THROAT, till=0.52, every=0.07, size=86, n=10, hard=1.1, col="dbe6ec"), cue("drawn", 0.52, "skull", THROAT, till=0.80, every=0.035, size=104, n=14, hard=1.5, col="e6eff4"), cue("shake", 0.36, size=2.5, **{"for": 1.4})] + crack(0.62, 8, -200), impact=0.50, fx="buff")
    # it lets it go along the ground. The sea stops where it is, wave after wave, till it gets to you
    s.move("The Sea Freezes", "freeze", 3.0, [K(0.12, "io", b=dict(b(-10, 5), skull=-6), s=P(-14, -20, 0, -20)), K(0.22, "lin", b=dict(b(-10, 6), skull=-6), s=P(-16, -22, 0, -22)), K(0.32, "io", b=dict(b(-16, -12), skull=7), s=P(34, 74, 0, 10)), K(0.66, "lin", b=dict(b(-16, -8), skull=8), s=P(30, 82, 0, 14)), K(0.78, "io", b=b(-8, 6), s=P(6, 6)), K(0.97, "io", b=Z, s=O)] + [K(round(0.34 + 0.02 * i, 3), "lin", s={"plates": [0, -7 if i % 2 else 2]}) for i in range(14)] + [K(0.64, "io", s={"plates": [0, 0]})],
        [cue("cold", 0.29, "jaw", TIP, till=0.66, every=0.006, size=280, way=[1, 0.22], go=520, **{"for": 1.6})] + [cue("spikes", 0.32 + 0.025 * i, "floor", (260 + 66 * i, 8), size=130 + 9 * i, n=7) for i in range(6)] + [send("along", "floor", (420, 0), 0.60, of="ice", hard=1.5), cue("spikes", 0.565, "foe", (0, -6), size=96, n=6), cue("spikes", 0.58, "foe", (46, -6), size=80, n=4), cue("cold", 0.565, "foe", (0, -40), size=230), cue("shake", 0.34, size=6, **{"for": 1.4})], impact=0.56, fx="quake")
    return s.d


def the_broadside():
    """A ship with her teeth out. The crew are dead and drilled: load, ram, prime, stand clear. When she fires, each gun leaps back on its tackle, and she leans away from it, all of her, and comes back slowly.
    Rules here: recoil before smoke, smoke before the sound of it is gone, a heel that rolls. Fault to expect: all the guns going off in the same frame when they ought to ripple."""
    s = Ruler("the_broadside", auto_dyn=False, dyn={"anchor": "hang", "net": {"g": 0.3, "max": 5.0}, "fender": "hang"})
    MUZ = {1: (252, 872), 2: (418, 862), 3: (668, 878), 4: (298, 672), 5: (520, 678)}
    CREW = [f"g{i}_{q}" for i in (1, 2, 3, 4) for q in ("torso", "head", "upperarm_n", "forearm_n", "upperarm_f", "forearm_f")]
    Z = dict({c: 0 for c in CREW}, hull=0, b_torso=0, b_head=0, b_upperarm_n=0, b_forearm_n=0, b_upperarm_f=0, b_forearm_f=0, spar=0, rammer=0, linstock=0, **{f"lid_{i}": 0 for i in range(1, 7)})
    O = dict({f"gun_{i}": [0, 0] for i in MUZ}, hull=[0, 0], g1_pelvis=[0, 0], g2_pelvis=[0, 0], g3_pelvis=[0, 0], g4_pelvis=[0, 0], rammer=[0, 0])
    def bang(i, t, k=1.0):
        """One gun: the leap back, the run out again, and whoever serves it thrown off his feet by it every time."""
        ks = [K(t - 0.02, "lin", s={f"gun_{i}": [0, 0]}), K(t + 0.02, "out", s={f"gun_{i}": [-96 * k, -9]}), K(t + 0.07, "io", s={f"gun_{i}": [-88 * k, 0]}), K(t + 0.14, "lin", s={f"gun_{i}": [-84 * k, 0]}), K(t + 0.34, "io", s={f"gun_{i}": [0, 0]})]
        if i < 5:
            ks += [K(t - 0.03, "io", b={f"g{i}_torso": -4, f"g{i}_head": 7}), K(t + 0.03, "snap", b={f"g{i}_torso": -15, f"g{i}_head": -12}), K(t + 0.14, "io", b={f"g{i}_torso": 5, f"g{i}_head": 6}), K(t + 0.24, "io", b={f"g{i}_torso": 0, f"g{i}_head": 0})]
        return ks + [K(t + 0.02, "snap", b={f"lid_{i}": 9}), K(t + 0.10, "io", b={f"lid_{i}": -4}), K(t + 0.18, "io", b={f"lid_{i}": 0})]
    def roar(i, t, k=1.0):
        g, m = "hull", MUZ[i]      # (at the port, not on the gun: that leaps back, and its fire went back with it over the crew)
        o = (m[0] - 34, m[1]); return [cue("flame", t, g, o, size=92 * k, lie=1.0, smoke=0.0, **{"for": 0.22}), cue("flame", t + 0.006, g, o, size=58 * k, lie=0.8, smoke=0.0, **{"for": 0.18}), cue("light", t, g, m, size=800 * k, e="fire", hard=3.2, **{"for": 0.18}), cue("embers", t, g, m, n=int(16 * k), hard=1.6, way=[1, 0], spread=18), cue("smoke", t + 0.004, g, m, size=230 * k, way=[1, -0.05], go=250, col="8b8881", **{"for": 2.0}), cue("smoke", t + 0.02, g, m, size=280 * k, way=[0.7, -0.35], go=150, col="a5a29a", behind=True, **{"for": 2.4}), cue("shake", t, size=5 * k)]
    ball = lambda i, t, **k: dict(send("hurl", f"gun_{i}", MUZ[i], 0.13, col="2c2e33", n=1, high=5.0, big=0.85, ball=True, **k), **{"with": t})
    heel = lambda *q: [K(t, e, b=dict(hull=a), s={"hull": [x, 0]}) for t, e, a, x in q]
    load = lambda i, t0: [K(t0, "io", b={f"g{i}_torso": 7, f"g{i}_head": 5}), K(t0 + 0.07, "io", b={f"g{i}_torso": -6, f"g{i}_head": -3, f"g{i}_forearm_n": 12}), K(t0 + 0.13, "io", b={f"g{i}_torso": 0, f"g{i}_head": 0, f"g{i}_forearm_n": 0})]
    # from the bow aft, one after the other. She goes over on her other side with it
    s.move("Full Broadside", "broadside", 2.8, load(1, 0.05) + load(2, 0.08) + load(3, 0.11) + bang(1, 0.34) + bang(4, 0.39) + bang(2, 0.435) + bang(5, 0.48) + bang(3, 0.525, 1.15) + heel((0.28, "io", 0.8, 0), (0.33, "lin", 0.9, 0), (0.54, "io", -4.6, -26), (0.70, "io", 2.0, 8), (0.84, "io", -0.8, 0), (0.98, "io", 0, 0)) + [K(0.98, "io", b=Z, s=O)],
        roar(1, 0.34) + roar(4, 0.39) + roar(2, 0.435) + roar(5, 0.48) + roar(3, 0.525, 1.3) + [ball(1, 0.40), ball(4, 0.45), ball(2, 0.495), ball(5, 0.54), ball(3, 0.58), cue("shards", 0.45, "foe", (0, -70), n=8, hard=1.2), cue("dust", 0.585, "foe", size=200), cue("stamp", 0.585, "foe", (0, 0), size=420, n=14), cue("chips", 0.40, "hull", (600, 420), till=0.48, every=0.04, n=2, hard=0.9, way=[0, 1], spread=1.4), cue("shake", 0.525, size=12, **{"for": 0.6})], impact=0.58, fx="quake", big=True, top=0.28)
    # sponge, cartridge, ball, wad; and the long rammer, three strokes
    ram = [k for i in range(3) for k in (K(0.28 + 0.15 * i, "io", b=dict(g1_torso=-14, g1_head=5), s={"g1_pelvis": [-34, 0], "rammer": [-22, 0]}), K(0.36 + 0.15 * i, "in", b=dict(g1_torso=17, g1_head=-4), s={"g1_pelvis": [30, 3], "rammer": [30, 0]}))]
    s.move("Reload", "reload", 3.0, [*[k for n, i in enumerate((1, 4, 2)) for k in (K(0.07 + 0.03 * n, "io", s={f"gun_{i}": [-92, 0]}), K(0.72 + 0.05 * n, "lin", s={f"gun_{i}": [-92, 0]}), K(0.80 + 0.05 * n, "in", s={f"gun_{i}": [8, 0]}))], K(0.98, "io", b=Z, s=O)] + ram + load(2, 0.14) + load(2, 0.40) + load(3, 0.20) + load(3, 0.50) + load(4, 0.10) + load(4, 0.32) + load(4, 0.56), [cue("stamp", 0.36 + 0.15 * i, "gun_1", (330, 880), size=70, n=2) for i in range(3)] + [cue("smoke", 0.10, "gun_1", MUZ[1], size=80, col="8b8881"), cue("sparks", 0.64, "linstock", (500, 730), till=0.80, every=0.04, n=3, hard=0.5), cue("shake", 0.86, size=4)], impact=0.56, fx="buff", top=0.36)
    # the two that bear
    s.move("Port Battery", "port", 2.2, load(1, 0.06) + load(2, 0.10) + bang(1, 0.40, 1.1) + bang(2, 0.47, 1.1) + heel((0.34, "io", 0.6, 0), (0.39, "lin", 0.6, 0), (0.50, "io", -2.6, -14), (0.66, "io", 1.2, 4), (0.82, "io", -0.4, 0)) + [K(0.97, "io", b=Z, s=O)], roar(1, 0.40, 1.15) + roar(2, 0.47, 1.15) + [ball(1, 0.475), ball(2, 0.54), cue("splash", 0.55, "foe", (0, -60), size=200, way=[1, -0.8]), cue("stamp", 0.545, "foe", (0, 0), size=320, n=10)], impact=0.54, hits=[0.475, 0.54], fx="crush", edge={"bone": "none"}, top=0.30)
    # the man on the ladder has a small one, and sights it, and he does not hurry
    SW = (170, 330)
    s.move("Swivel Gun", "swivel", 2.0, [K(0.18, "io", b=dict(b_torso=22, b_head=4, spar=-2)), K(0.38, "lin", b=dict(b_torso=36, b_head=-4, spar=-3)), K(0.46, "snap", b=dict(b_torso=-30, b_head=-22, spar=7, hull=-0.9)), K(0.56, "io", b=dict(b_torso=-12, b_head=-6, spar=-3, hull=0.4)), K(0.70, "io", b=dict(b_torso=6, b_head=8, spar=0, hull=0)), K(0.95, "io", b=Z, s=O)],
        [cue("sparks", 0.30, "spar", SW, till=0.44, every=0.03, n=2, hard=0.4), cue("flame", 0.45, "spar", (140, 330), size=52, lie=1.0, smoke=0.0, **{"for": 0.16}), cue("light", 0.45, "spar", SW, size=600, e="fire", hard=2.6, **{"for": 0.15}), cue("smoke", 0.455, "spar", SW, size=96, way=[1, -0.1], go=150, col="a5a29a", **{"for": 1.9}), cue("chips", 0.46, "spar", (300, 300), n=16, hard=0.7, way=[0, 1]), send("hurl", "spar", SW, 0.11, col="2c2e33", n=1, high=8.0, big=0.6, ball=True, last=True), cue("shake", 0.45, size=4), cue("sparks", 0.525, "foe", (0, -90), n=16)], impact=0.52, fx="pierce", big=True, edge={"bone": "none"})
    # somebody dropped the match. She is not built for it
    s.move("Every Gun at Once", "all", 2.9, load(1, 0.05) + load(3, 0.08) + [k for i, t in ((1, 0.415), (2, 0.42), (3, 0.43), (4, 0.412), (5, 0.425)) for k in bang(i, t, 1.5)] + heel((0.36, "io", 1.2, 0), (0.405, "lin", 1.3, 0), (0.47, "out", -8.5, -56), (0.60, "io", 3.6, 16), (0.74, "io", -2.0, -6), (0.87, "io", 0.8, 0)) + [K(0.45, "snap", b=dict(spar=-6, b_torso=14, b_head=-14)), K(0.60, "io", b=dict(spar=4, b_torso=-5)), K(0.98, "io", b=Z, s=O)],
        [x for i, t in ((4, 0.412), (1, 0.415), (2, 0.42), (5, 0.425), (3, 0.43)) for x in roar(i, t, 1.5)] + [cue("shards", 0.43, "hull", (600, 560), n=30, col="4a3a30", hard=2.0), cue("chips", 0.43, "hull", (600, 400), n=16, hard=1.6, way=[0, 1], spread=1.5), cue("shake", 0.415, size=20, **{"for": 0.9}), ball(1, 0.475), ball(4, 0.48), ball(2, 0.485), ball(5, 0.49), ball(3, 0.495)], impact=0.48, fx="quake", big=True, top=0.36)
    # oakum, lead and a mallet. The lids come down
    knock = [k for j, t in enumerate((0.22, 0.32, 0.42, 0.52)) for i in (1, 2, 3, 4) for k in (K(round(t + 0.02 * i - 0.045, 3), "io", b={f"g{i}_upperarm_n": -46, f"g{i}_forearm_n": -34, f"g{i}_torso": -11, f"g{i}_head": 4}), K(round(t + 0.02 * i, 3), "in", b={f"g{i}_upperarm_n": 16, f"g{i}_forearm_n": 20, f"g{i}_torso": 10, f"g{i}_head": -4}))]
    s.move("Plug the Shot-Holes", "plug", 2.5, knock + [k for n, i in enumerate((1, 4, 2, 5, 3, 6)) for k in (K(0.10 + 0.055 * n, "lin", s={f"lid_{i}": [0, 0]}), K(0.15 + 0.055 * n, "in", b={f"lid_{i}": 3}, s={f"lid_{i}": [0, 36]}), K(0.18 + 0.055 * n, "out", b={f"lid_{i}": 0}, s={f"lid_{i}": [0, 32]}), K(0.78, "lin", s={f"lid_{i}": [0, 32]}))] + [K(0.97, "io", b=Z, s=dict(O, **{f"lid_{i}": [0, 0] for i in range(1, 7)}))], [x for n, at_ in enumerate(((380, 800), (422, 610), (570, 820), (648, 620), (799, 820), (894, 640))) for x in (cue("shards", 0.15 + 0.055 * n, "hull", at_, n=4, col="6a4e36", hard=0.6), cue("shake", 0.15 + 0.055 * n, size=2.5))] + [cue("shards", t + 0.03, "hull", (430 + 90 * j, 760), n=5, col="6a4e36", hard=0.8) for j, t in enumerate((0.22, 0.32, 0.42, 0.52))], impact=0.44, fx="ward", top=0.22)
    return s.d


def the_shrouds():
    """Seven men in a net, frozen where the order found them. The rigging does not know it is not at sea: it works, creaks and is hauled on. If one man moves, all of them feel it a moment later in the
    ropes. Rules here: rope is either taut or it is not; the yard turns about the mast and what hangs from it goes with it. Fault to expect: men floating off the rope they hold."""
    import math
    s = Ruler("the_shrouds", auto_dyn=False, dyn={"bucket": "hang", "chair": "hang"})
    MEN = ("m1", "m2", "m3", "m4", "m5", "m6", "m7")
    B = json.load(open(os.path.join(OUT, "..", "rigs_li", "the_shrouds.json")))["bones"]
    Z = {b: 0 for b in B if b.split("_", 1)[-1] in ("pelvis", "torso", "head", "upperarm_n", "forearm_n", "hand_n", "upperarm_f", "forearm_f", "hand_f", "thigh_n", "shin_n", "thigh_f", "shin_f") or b in ("web", "yard", "spyglass", "marlinspike")}
    O = dict({f"{m}_pelvis": [0, 0] for m in MEN if f"{m}_pelvis" in B}, yard=[0, 0], web=[0, 0])
    def yard(deg, up=0.0, **k):
        """The yard turned about the mast; the two who are on it go with it."""
        px, py = B["yard"]["pivot"]
        a = math.radians(-deg)
        sh = {"yard": [0, -up]}
        for m, at in (("m1", (290, 316)), ("m2", (995, 300))):
            x, y = at[0] - px, at[1] - py
            sh[f"{m}_pelvis"] = [round(-(x * math.cos(a) - y * math.sin(a) - x), 1), round(x * math.sin(a) + y * math.cos(a) - y - up, 1)]
        return dict(b=dict(dict(yard=deg, m2_pelvis=deg), **k), s=sh)
    def men(t0, step, make, e="io", who=MEN):
        return [K(round(t0 + step * i, 3), e, b={f"{m}_{q}": v for q, v in make(i).items() if f"{m}_{q}" in B}) for i, m in enumerate(who)]
    w = lambda i: 1 if i % 2 else -1
    ice = lambda t, n=8, at=(500, 330): cue("chips", t, "web", at, n=n, hard=0.5, way=[0, 1], spread=1.4, big=0.7)
    # he looks down. He opens one hand, and the other
    s.move("A Topman Drops", "drop", 2.5, [K(0.14, "io", b=dict(m1_head=14, m1_torso=3)), K(0.24, "io", b=dict(m1_upperarm_f=70, m1_forearm_f=30, m1_torso=7, m1_head=16)), K(0.32, "lin", b=dict(m1_upperarm_f=72, m1_forearm_f=30, m1_torso=8, web=0.4)), K(0.36, "snap", b=dict(m1_upperarm_n=60, m1_forearm_n=26), s={"m1_pelvis": [6, 10]}), K(0.49, "in", b=dict(m1_torso=-22, m1_thigh_n=-40, m1_thigh_f=-52, m1_shin_n=46, m1_shin_f=50, m1_head=-8, m1_upperarm_n=-20, m1_upperarm_f=-26, web=-1.2), s={"m1_pelvis": [250, 380]}), K(0.52, "out", b=dict(m1_torso=30, m1_head=10, m1_thigh_n=-66, m1_thigh_f=-70, m1_shin_n=80, m1_shin_f=84), s={"m1_pelvis": [272, 388]}), K(0.70, "lin", b=dict(m1_torso=26, m1_head=14, m1_thigh_n=-64, m1_thigh_f=-68, m1_shin_n=78, m1_shin_f=82), s={"m1_pelvis": [272, 386]}), K(0.76, "io", b=dict(m1_torso=0, m1_head=-6, m1_thigh_n=-10, m1_thigh_f=-14, m1_shin_n=16, m1_shin_f=18, m1_upperarm_n=0, m1_forearm_n=0, m1_upperarm_f=0, m1_forearm_f=0), s={"m1_pelvis": [96, 330]}), K(0.79, "io", b=dict(m1_upperarm_n=16, m1_forearm_n=24, m1_thigh_n=-44, m1_shin_n=60), s={"m1_pelvis": [70, 226]}), K(0.82, "lin", b=dict(m1_upperarm_n=0, m1_forearm_n=0, m1_thigh_n=-6, m1_shin_n=8), s={"m1_pelvis": [56, 210]}), K(0.86, "io", b=dict(m1_upperarm_f=16, m1_forearm_f=24, m1_thigh_f=-44, m1_shin_f=60), s={"m1_pelvis": [30, 104]}), K(0.89, "lin", b=dict(m1_upperarm_f=0, m1_forearm_f=0, m1_thigh_f=-6, m1_shin_f=8), s={"m1_pelvis": [22, 90]}), K(0.97, "io", b=Z, s=O)] + men(0.38, 0.012, lambda i: dict(torso=3 * w(i), head=8), who=MEN[2:]) + men(0.56, 0.012, lambda i: dict(torso=0, head=4), who=MEN[2:]),
        [ice(0.24, 6, (290, 320)), ice(0.36, 14, (290, 320)), cue("stamp", 0.495, "floor", (560, 0), size=420, n=16, col="b8c8d4"), cue("shake", 0.495, size=8), cue("chips", 0.495, "floor", (560, -20), n=20, hard=1.4), send("along", "floor", (590, 0), 0.12, of="ice", hard=1.0), cue("shards", 0.545, "foe", (0, -90), n=8, col="b8c8d4", hard=1.2)], impact=0.54, fx="crush", big=True, edge={"bone": "none"}, top=0.24)
    # they shake the yard, all of them who can reach it, and what the winter hung on it comes down three at a time
    sh = [K(round(0.12 + 0.04 * i, 3), "io", **yard(1.6 * w(i), 0, web=0.5 * w(i))) for i in range(12)]
    s.move("Icicles Fall", "icicles", 2.4, sh + men(0.12, 0.02, lambda i: dict(torso=5, upperarm_n=-8)) + men(0.34, 0.02, lambda i: dict(torso=-5, upperarm_n=8)) + men(0.56, 0.01, lambda i: dict(torso=0, upperarm_n=0, head=9)) + [K(0.66, "io", **yard(0)), K(0.97, "io", b=Z, s=O)],
        [ice(0.14, 10), ice(0.22, 10, (900, 320)), ice(0.30, 14, (300, 300)), ice(0.40, 14)] + [dict(cue("fall", None, "foe", (0, -60), of="ice", n=3, size=70, hard=1.1, **{"for": 0.22}), t=round(t - 0.22 * s.r / 2.4, 4)) for t in (0.42, 0.52, 0.62)] + [cue("chips", t, "foe", (0, -70), n=12, hard=1.0) for t in (0.42, 0.52, 0.62)], impact=0.62, hits=[0.42, 0.52, 0.62], fx="pierce", edge={"bone": "none"}, top=0.16)
    # the glass comes up, goes along you, and stops. All the heads come round to where it points
    s.move("Sail Ho", "sail_ho", 2.5, [K(0.18, "io", b=dict(spyglass=-9)), K(0.28, "io", b=dict(spyglass=5)), K(0.38, "io", b=dict(spyglass=-3)), K(0.56, "lin", b=dict(spyglass=-3))] + men(0.40, 0.015, lambda i: dict(head=-14 if i % 3 else -9, torso=-2), "snap") + men(0.48, 0.015, lambda i: dict(upperarm_f=(26 if i in (4, 5) else 0), forearm_f=(14 if i in (4, 5) else 0)), "snap") + [K(0.76, "lin", b=dict(spyglass=-3)), K(0.97, "io", b=Z, s=O)], [cue("light", 0.37, "spyglass", (556, 400), size=380, e="fire", hard=2.2, **{"for": 0.6}), ice(0.41, 10), cue("light", 0.50, "foe", (0, -120), size=360, e="fire", hard=1.6, **{"for": 0.7}), cue("shake", 0.42, size=2)], impact=0.52, fx="hex", top=0.38)
    # heave. heave. and belay
    hv = [k for i, t in enumerate((0.16, 0.32, 0.48)) for k in (K(t, "io", **yard(0.4, 4 - 9 * i, web=-0.4)), K(t + 0.07, "io", **yard(-0.4, -9 * (i + 1), web=0.6)))]
    s.move("Haul Taut", "haul", 2.5, hv + [k for t in (0.16, 0.32, 0.48) for k in men(t, 0.006, lambda i: dict(torso=-4, upperarm_n=-12, upperarm_f=-10)) + men(t + 0.07, 0.006, lambda i: dict(torso=8, upperarm_n=9, upperarm_f=8, head=5))] + [K(0.76, "lin", **yard(0, -28, web=0.4)), K(0.97, "io", b=Z, s=O)], [x for t in (0.23, 0.39, 0.55) for x in (cue("shake", t, size=3), ice(t, 8), cue("dust", t, "floor", size=220, col="cfd8de"))] + [cue("spikes", 0.40 + 0.03 * i, "floor", (330 - 150 * i, 6), size=120, n=6) for i in range(5)], impact=0.40, fx="ward", top=0.16)
    # he saws at it with the spike, patiently; it goes with a crack; one of them is on the ice, getting up
    saw = [K(round(0.10 + 0.045 * i, 3), "io", b=dict(marlinspike=9 * w(i), m7_forearm_n=7 * w(i), m7_torso=3, m7_head=8)) for i in range(7)]
    s.move("Cut Loose", "cut", 2.4, saw + [K(0.42, "snap", b=dict(web=-1.6, m7_torso=-9, m7_head=-10, marlinspike=0)), K(0.52, "io", b=dict(web=1.0)), K(0.62, "io", b=dict(web=-0.4)), K(0.42, "lin", b=dict(m5_torso=0), s={"m5_pelvis": [0, 0]}), K(0.52, "in", b=dict(m5_torso=14, m5_head=10, m5_thigh_n=-30, m5_thigh_f=-34, m5_shin_n=44, m5_shin_f=46), s={"m5_pelvis": [70, 32]}), K(0.70, "io", b=dict(m5_torso=2, m5_thigh_n=-8, m5_shin_n=10, m5_thigh_f=-8, m5_shin_f=10), s={"m5_pelvis": [80, 30]}), K(0.97, "io", b=Z, s=O)] + men(0.44, 0.01, lambda i: dict(head=6 * w(i)), who=("m1", "m2", "m3", "m4", "m6")), [cue("shards", 0.41, "marlinspike", (770, 790), n=8, col="8a7350", hard=1.0), ice(0.42, 24), cue("shake", 0.42, size=4), cue("stamp", 0.525, "floor", (270, 0), size=300, n=12, col="b8c8d4")], impact=0.53, fx="buff", top=0.12)
    # let go forward. It comes round with a man on each end of it, low
    s.move("The Lower Yard Swings", "yard", 2.4, [K(0.14, "io", **yard(-3, 0, web=0.5)), K(0.32, "io", **yard(-9, 0, web=1.0)), K(0.41, "lin", **yard(-10, 0, web=1.1)), K(0.52, "in", **yard(12, 0, web=-1.4)), K(0.57, "out", **yard(19, 0, web=-1.8)), K(0.70, "io", **yard(6, 0, web=0.8)), K(0.83, "io", **yard(-3, 0, web=-0.3)), K(0.97, "io", b=Z, s=O)] + men(0.34, 0.01, lambda i: dict(torso=6, head=-6), who=MEN[2:]) + men(0.52, 0.01, lambda i: dict(torso=-9, head=8), "snap", MEN[2:]) + men(0.70, 0.01, lambda i: dict(torso=0, head=0), who=MEN[2:]) + [K(0.41, "io", b=dict(m1_thigh_n=14, m1_thigh_f=16)), K(0.55, "in", b=dict(m1_thigh_n=-34, m1_thigh_f=-38, m1_shin_n=-10)), K(0.72, "io", b=dict(m1_thigh_n=12, m1_thigh_f=12, m1_shin_n=0))],
        [ice(0.36, 12, (900, 320)), cue("chips", 0.53, "yard", (120, 290), n=30, hard=1.5, way=[1, 0.6], spread=1.0), cue("shake", 0.54, size=8), cue("dust", 0.545, "floor", (430, 0), size=420, col="cfd8de"), send("along", "floor", (560, 0), 0.18, of="dust", hard=1.2, col="b8c8d4"), send("hurl", "yard", (90, 290), 0.18, col="b8c8d4", n=6, high=20.0, long=1.7)], impact=0.605, fx="crush", big=True, edge={"bone": "none"}, top=0.32)
    # one stay, then two, then the lot. It comes down off the mast over all of you, with them in it
    s.move("The Web Parts", "part", 2.7, [K(0.10, "snap", b=dict(web=-1.2)), K(0.20, "io", b=dict(web=0.6)), K(0.25, "snap", b=dict(web=1.8)), K(0.35, "io", b=dict(web=-0.6)), K(0.40, "snap", b=dict(web=-2.6), s={"web": [14, -12]}), K(0.52, "io", b=dict(web=2.4), s={"web": [6, -4]}), K(0.66, "io", b=dict(web=-1.4), s={"web": [8, -4]}), K(0.80, "io", b=dict(web=0.5), s={"web": [2, 0]}), K(0.97, "io", b=Z, s=O)] + men(0.11, 0.01, lambda i: dict(torso=6 * w(i), head=9)) + men(0.26, 0.01, lambda i: dict(torso=-7 * w(i), head=-8)) + men(0.41, 0.008, lambda i: dict(torso=16 * w(i), head=12 * w(i), thigh_n=-24, thigh_f=20, shin_n=24), "snap") + men(0.55, 0.02, lambda i: dict(torso=-9 * w(i), thigh_n=10, thigh_f=-8, shin_n=0)) + men(0.72, 0.02, lambda i: dict(torso=3 * w(i), thigh_n=0, thigh_f=0)),
        [x for t, at in ((0.10, (300, 700)), (0.25, (850, 600)), (0.40, (560, 420))) for x in (cue("shards", t, "web", at, n=7, col="8a7350", hard=1.2), ice(t, 16, at), cue("shake", t, size=4))] + [cue("send", 0.40, "web", (420, 420), what="tether", of="rope", high=150.0, hold=0.8, home=0.4, hard=1.1, **{"for": 0.34}), cue("send", 0.42, "web", (260, 660), what="tether", of="rope", high=90.0, hold=0.75, home=0.4, **{"for": 0.30}), cue("fall", 0.45, "foe", (0, -70), of="ice", n=3, size=90, hard=1.0, **{"for": 0.24}), cue("shake", 0.42, size=11, **{"for": 0.6}), cue("stamp", 0.52, "foe", (0, 0), size=300, n=8, col="b8c8d4")], impact=0.515, fx="quake", top=0.25)
    return s.d


# ================================================================== the Barrow
def barrow_king():
    """He sat down with his court to die decently, and it went wrong. He moves like a man under earth: every joint has to be broken loose first, and dust falls from it. The sword lies across his knees and goes
    back there. Rules here: weight, both hands know where the sword is. Fault to expect: the blade through his own knees."""
    s = Ruler("barrow_king", auto_dyn=False)
    N = lambda t, h, at, way, **k: s.to(dict(torso=t, head=h), "n", at, "sword", way, **k)
    Z = dict(torso=0, head=0, mask=0, breath=0, cloak=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0)
    soil = lambda t, till=None, n=3: cue("shards", t, "torso", (460, 420), n=8, col="6d6a58", way=[0, 1], hard=0.4) if till is None else cue("shards", t, "torso", (460, 420), till=till, every=0.05, n=n, col="6d6a58", way=[0, 1], hard=0.35)
    LIPS = (400, 285)
    # he has kept one breath since the door was sealed
    s.move("The Long Winter", "winter", 2.7, [K(0.20, "io", b=dict(torso=-3, head=5)), K(0.38, "io", b=dict(torso=-6, head=-7, mask=5)), K(0.46, "lin", b=dict(torso=-6, head=-8, mask=5)), K(0.56, "io", b=dict(torso=6, head=6, mask=-3, breath=-8)), K(0.78, "lin", b=dict(torso=5, head=5, breath=-6)), K(0.97, "io", b=Z)],
        [soil(0.22, 0.44), cue("cold", 0.50, "head", LIPS, till=0.76, every=0.009, size=200, way=[1, 0.35], go=340, **{"for": 1.8}), send("gust", "head", LIPS, 0.46, of="cold", hard=1.7), send("along", "floor", (240, 0), 0.46, of="ice", hard=0.8), cue("spikes", 0.665, "foe", (0, 4), size=90, n=5)], impact=0.66, fx="hex_all")
    # off his knees with a sound like a lid; back past his shoulder; and level across the front of them. It drips
    s.move("Rotting Sweep", "sweep", 2.1, [K(0.14, "io", b=s.to(N(-2, 4, (560, 640), -12), "f", (250, 700))), K(0.24, "io", b=N(-5, 5, (670, 480), -76)), K(0.34, "io", b=N(-7, 6, (730, 440), -140)), K(0.42, "lin", b=N(-8, 6, (738, 432), -146)), K(0.47, "in", b=N(1, 1, (570, 380), -62)), K(0.52, "lin", b=N(9, -4, (400, 560), 4)), K(0.57, "out", b=N(13, -5, (330, 590), 20)), K(0.70, "lin", b=N(12, -4, (334, 594), 20)), K(0.86, "io", b=N(2, 1, (540, 670), 0)), K(0.95, "io", b=Z)],
        [soil(0.14), soil(0.30), cue("drip", 0.30, "sword", (260, 770), till=0.6, every=0.03, n=2, size=260, wet="venom"), cue("fume", 0.46, "sword", (140, 775), till=0.62, every=0.02, size=130, way=[1, 0], go=170), cue("splash", 0.51, "sword", (120, 775), size=280, way=[1, 0], wet="venom"), send("venom", "sword", (100, 775), 0.26, hard=1.0, high=30.0), cue("shake", 0.53, size=5)], impact=0.63, fx="melee", edge={"bone": "sword", "from": 0.6}, big=True)
    # the sword stood up before his face in both hands; the stones of the seat come up round him
    UPR = lambda t, h: s.to(N(t, h, (430, 560), -88), "f", (400, 640))
    s.move("Barrow Shield", "shield", 2.3, [K(0.26, "io", b=UPR(-3, 4)), K(0.38, "in", b=s.to(N(5, 9, (430, 620), -88), "f", (402, 690))), K(0.42, "out", b=s.to(N(4, 8, (430, 612), -88), "f", (402, 684))), K(0.76, "lin", b=s.to(N(4, 8, (430, 612), -88), "f", (402, 684))), K(0.96, "io", b=Z)], [soil(0.10, 0.36), cue("stamp", 0.38, "floor", (0, 0), size=520, n=14), cue("shake", 0.38, size=6)] + [cue("spikes", 0.39 + 0.025 * i, "floor", (260 - 130 * i, 6), size=150 - 14 * abs(2 - i), n=6) for i in range(5)], impact=0.40, fx="ward", covers=True)
    # the flat of his hand on the arm of the seat, three times. There used to be music
    dr = [k for i, t in enumerate((0.18, 0.31, 0.44)) for k in (K(t - 0.06, "io", b=s.to(dict(torso=-2, head=3), "f", (240, 600 - 16 * i))), K(t, "in", b=s.to(dict(torso=2 + i, head=5), "f", (226, 706))))]
    s.move("Summon the Court", "summon", 2.4, dr + [K(0.56, "io", b=s.to(dict(torso=-4, head=-9), "f", (110, 560))), K(0.76, "lin", b=s.to(dict(torso=-4, head=-9), "f", (106, 556))), K(0.96, "io", b=Z)], [x for i, t in enumerate((0.18, 0.31, 0.44)) for x in (cue("stamp", t, "floor", (140, 0), size=180 + 60 * i, n=4 + 3 * i), cue("shake", t, size=2.5 + 1.5 * i), soil(t))] + [cue("shards", 0.52, "floor", (400, -6), n=16, col="6d6a58", hard=1.3), cue("cold", 0.52, "floor", (400, -30), till=0.70, every=0.03, size=190, go=60)], impact=0.54, fx="buff", top=0.12)
    # there is a second face. It was made for the burying, so that nobody need see. It turns aside
    s.move("Plague of Kings", "plague", 2.6, [K(0.16, "io", b=dict(torso=-2, head=6)), K(0.32, "io", b=dict(torso=-4, head=-5, mask=26)), K(0.42, "lin", b=dict(torso=-5, head=-6, mask=30)), K(0.50, "snap", b=dict(torso=9, head=7, mask=38, breath=-14)), K(0.72, "lin", b=dict(torso=8, head=6, mask=36, breath=-10)), K(0.88, "io", b=dict(torso=0, head=2, mask=4)), K(0.97, "io", b=Z)],
        [soil(0.20, 0.44), cue("fume", 0.47, "head", LIPS, till=0.72, every=0.008, size=230, way=[1, 0.25], go=360, **{"for": 1.9}), send("gust", "head", LIPS, 0.42, of="fume", hard=1.9), send("gust", "head", LIPS, 0.46, of="cold", hard=1.0), cue("fume", 0.62, "foe", (0, -50), size=280), cue("shake", 0.50, size=3, **{"for": 0.7})], impact=0.615, fx="quake")
    # it is not only his breath. It comes from under the mail, and over his knees, and down the step
    s.move("The Plague Pours Out", "pours", 2.6, [K(0.16, "io", b=s.to(dict(torso=6, head=11), "f", (330, 620))), K(0.26, "io", b=s.to(dict(torso=2, head=5), "f", (324, 610))), K(0.35, "io", b=s.to(dict(torso=8, head=14), "f", (336, 624))), K(0.46, "snap", b=s.to(dict(torso=-8, head=-11), "f", (170, 600))), K(0.74, "lin", b=s.to(dict(torso=-7, head=-9), "f", (172, 604))), K(0.97, "io", b=Z)],
        [cue("drip", 0.16, "torso", (440, 640), till=0.7, every=0.02, n=2, size=230, wet="venom"), cue("splash", 0.45, "torso", (380, 620), size=360, way=[1, 0.2], wet="venom"), cue("spurt", 0.45, "torso", (400, 600), size=240, way=[1, 0.1], wet="venom"), cue("fume", 0.46, "floor", (170, -50), till=0.74, every=0.014, size=240, way=[1, -0.05], go=260, **{"for": 1.8}), send("along", "floor", (240, 0), 0.44, of="water", wet="venom", hard=1.3), cue("crown", 0.625, "foe", (0, 6), size=130, wet="venom"), cue("fume", 0.63, "foe", (0, -30), size=250)], impact=0.62, fx="hex_all")
    # as a king kills: both hands, from as high as the roof allows, once
    UP2 = lambda t, h: s.to(N(t, h, (640, 190), -118), "f", (560, 300))
    DN2 = lambda t, h: s.to(N(t, h, (330, 700), 34), "f", (246, 690))
    s.move("Royal Axe", "axe", 2.3, [K(0.14, "io", b=s.to(N(5, 6, (560, 690), 4), "f", (290, 700))), K(0.36, "io", b=UP2(-9, 5)), K(0.46, "lin", b=UP2(-10, 5)), K(0.555, "heave", b=DN2(15, 1)), K(0.58, "out", b=DN2(18, 5)), K(0.72, "lin", b=DN2(18, 4)), K(0.86, "io", b=N(3, 3, (560, 690), 6)), K(0.96, "io", b=Z)],
        [soil(0.16, 0.44, 4), cue("stamp", 0.558, "floor", (330, 0), size=620, n=24, hard=1.4), cue("sparks", 0.558, "sword", (80, 775), n=36, way=[1, -0.9], hard=1.6), cue("shake", 0.558, size=14, **{"for": 0.5}), send("along", "floor", (380, 0), 0.20, of="dust", hard=1.7), send("hurl", "sword", (90, 775), 0.20, col="6d6a58", n=8, high=34.0, big=1.3), cue("cold", 0.56, "floor", (330, -30), size=300)], impact=0.63, fx="crush", big=True, edge={"bone": "sword", "from": 0.6}, z=[[0.24, 0.29, {"@sword": s.z("hand_n") - 0.3}], [0.29, 0.515, {"@sword": 10.6, "@hand_n": 10.75, "@hand_f": 10.7, "@forearm_n": 10.5, "@forearm_f": 10.4}], [0.515, 0.93, {"@sword": s.z("hand_n") - 0.3}]])
    return s.d


def rat_king():
    """There are four hundred of them and one appetite. It has no arms: what it does it does by leaning, and whatever is on that side goes over. Never still, never together: each part of it a beat after the
    last. Rules here: a wave runs through it from the far side; the knot in the middle turns before anything else does. Fault to expect: a heap that slides about like one stone."""
    s = Ruler("rat_king", auto_dyn=False, burrows=["mound", "crest", "mass_front", "core", "front_1", "front_2", "front_3", "front_4"])
    F = ("front_1", "front_2", "front_3", "front_4")
    def P(m, c=0, k=0, f=0, **q):
        # the knot turns a little way, the top leans a little: further and the dark behind them shows. The near ones never leave the floor
        lim = lambda v, a: round(a * v / (a + abs(v)) * 1.0, 1)
        return dict(dict(mound=round(m * 0.75, 1), crest=lim(c, 16), core=lim(k, 34), mass_front=0), **q)
    Z, O = P(0, 0, 0, 0, **{x: 0 for x in F}), {x: [0, 0] for x in ("mass_front",) + F}
    def seethe(t0, t1, k=1.0, n=9):
        """The near ones, each on its own count."""
        ks = []
        for j, x in enumerate(F):
            for i in range(n):
                t = t0 + (t1 - t0) * (i + 0.22 * j) / n
                if t < t1: ks.append(K(round(t, 3), "io", b={x: round((3.2 if i % 2 else -2.6) * k, 1)}, s={x: [round((9 if i % 2 else -7) * k), round((-9 if (i + j) % 2 else 1) * k)]}))
        return ks
    KNOT, CREST = (666, 780), (420, 300)
    rats = lambda t, n=5, **k: dict(send("hurl", "crest", CREST, 0.30, col="4c4238", n=n, high=70.0, big=1.5, long=1.9, **k), **{"with": t})
    dust = lambda t, x=0, z=300: cue("dust", t, "floor", (x, 0), size=z)
    # it draws itself up at the back, and the top of it comes over like a breaker
    s.move("Bury the Front", "bury", 2.0, seethe(0.05, 0.36, 0.8, 5) + [K(0.10, "io", b=dict(core=-8)), K(0.32, "io", b=P(-7, -13, -16, -3)), K(0.42, "lin", b=P(-8, -15, -18, -3)), K(0.54, "in", b=P(8, 22, 10, 5), s={"mass_front": [46, 0], "front_3": [44, -4], "front_1": [22, 0]}), K(0.59, "out", b=P(10, 27, 14, 6), s={"mass_front": [54, 0], "front_3": [50, 0], "front_1": [26, 0]}), K(0.72, "io", b=P(7, 18, 8, 4), s={"mass_front": [40, 0]}), K(0.96, "io", b=Z, s=O)],
        [dust(0.20, -260), dust(0.50, 300, 420), rats(0.62, 7), send("along", "floor", (330, 0), 0.24, of="dust", col="4c4238", hard=1.4), cue("shake", 0.555, size=8, **{"for": 0.5}), cue("spurt", 0.62, "foe", (0, -60), size=170, way=[-0.4, -0.6]), cue("stamp", 0.63, "foe", (0, 0), size=300, n=8, col="4c4238")], impact=0.62, fx="crush", big=True, edge={"bone": "none"})
    # all of it moves and none of it goes anywhere; what comes off it is the smell
    s.move("The Seethe", "seethe", 2.4, seethe(0.04, 0.84, 1.4, 13) + [K(0.14, "io", b=P(2, -4, 12)), K(0.28, "io", b=P(-2, 5, -10)), K(0.42, "io", b=P(3, -6, 16)), K(0.56, "io", b=P(-2, 6, -12)), K(0.70, "io", b=P(2, -4, 10)), K(0.97, "io", b=Z, s=O)],
        [cue("fume", 0.22, "core", KNOT, till=0.74, every=0.018, size=230, way=[1, -0.3], go=170, **{"for": 1.7}), send("gust", "core", KNOT, 0.44, of="fume", hard=1.6), cue("fume", 0.60, "foe", (0, -40), size=230), cue("shake", 0.20, size=2, **{"for": 1.5})], impact=0.59, fx="hex_all")
    # every mouth on it opens at the same time. That is the only thing it does together
    s.move("Cold Plague", "plague", 2.4, seethe(0.04, 0.34, 0.7, 5) + [K(0.24, "io", b=P(-5, -12, -14)), K(0.42, "lin", b=P(-6, -14, -16)), K(0.50, "snap", b=P(6, 12, 10, 3, front_1=-9, front_2=8, front_3=-10, front_4=7), s={x: [6, -12] for x in F}), K(0.72, "lin", b=P(5, 10, 14, 3, front_1=-8, front_2=7, front_3=-9, front_4=6), s={x: [6, -10] for x in F}), K(0.97, "io", b=Z, s=O)],
        [cue("cold", 0.49, "crest", (260, 460), till=0.72, every=0.012, size=230, way=[1, 0.1], go=330, **{"for": 1.7}), cue("fume", 0.50, "mound", (180, 700), till=0.72, every=0.014, size=230, way=[1, 0], go=300, **{"for": 1.7}), send("gust", "crest", (220, 460), 0.40, of="cold", hard=1.5), send("gust", "mound", (150, 720), 0.44, of="fume", hard=1.7), cue("shake", 0.50, size=4, **{"for": 0.8})], impact=0.64, fx="hex_all")
    # it shuts like a fist: the outside goes in and the backs come out
    s.move("Roll Forward", "roll", 2.1, [K(0.14, "io", b=P(-4, -6, 10)), K(0.34, "io", b=P(6, 12, -34, 3), s={"mass_front": [30, 0]}), K(0.46, "io", b=P(-3, -6, -70, -2), s={"mass_front": [6, -4]}), K(0.58, "io", b=P(4, 8, -96, 2), s={"mass_front": [24, 0]}), K(0.74, "lin", b=P(3, 7, -100, 2), s={"mass_front": [22, 0]}), K(0.97, "io", b=Z, s=O)] + seethe(0.10, 0.60, 1.2, 9),
        [dust(0.30, 200, 420), dust(0.42, -200, 360), dust(0.54, 160, 420), cue("shake", 0.30, size=5, **{"for": 0.9}), cue("chips", 0.34, "crest", CREST, n=16, hard=0.7, way=[0, 1], spread=1.3)], impact=0.42, fx="ward")
    # three times over them, and the third is not the last of it, only the last you count
    WAVE = [k for i, t in enumerate((0.27, 0.43, 0.59)) for k in (K(round(t - 0.075, 3), "io", b=P(-3 - i, -7 - i, -8 * (-1) ** i), s={"mass_front": [-8, 0], F[(2 - i) % 3]: [-10, 0]}), K(t, "in", b=P(7 + i, 15 + 3 * i, 9 * (-1) ** i, 4), s={"mass_front": [40 + 12 * i, 0], F[(2 - i) % 3]: [56 + 14 * i, -10]}))]
    s.move("The Living Pour Over", "pour", 2.6, WAVE + [K(0.76, "io", b=P(4, 9, 0, 2), s={"mass_front": [24, 0]}), K(0.97, "io", b=Z, s=O)],
        [q for i, t in enumerate((0.27, 0.43, 0.59)) for q in (dict(send("along", "floor", (330, 0), 0.30, of="dust", col="4c4238", hard=1.2 + 0.2 * i), **{"with": t + 0.085}), rats(t + 0.085, 4 + i), dust(t, 280, 340), cue("shake", t, size=4 + 2 * i), cue("spurt", t + 0.085, "foe", (0, -50 - 20 * i), size=130 + 20 * i, way=[-0.6, -0.5]))], impact=0.675, hits=[0.355, 0.515, 0.675], fx="quake", top=0.195)
    # what ties them together is longer than it looks. The knot turns, tightens; two of its tails come loose
    s.move("The Knot", "knot", 2.0, seethe(0.05, 0.32, 0.6, 4) + [K(0.18, "io", b=P(-2, 3, 40)), K(0.30, "io", b=P(-4, -5, 74)), K(0.37, "lin", b=P(-4, -5, 78)), K(0.43, "snap", b=P(4, 6, 16)), K(0.52, "io", b=P(-2, -3, 44)), K(0.60, "snap", b=P(6, 8, -34)), K(0.74, "lin", b=P(5, 6, -30)), K(0.96, "io", b=Z, s=O)],
        [cue("send", 0.41, "core", (600, 720), what="tether", of="gut", high=110.0, hold=0.18, home=0.24, hard=1.0, **{"for": 0.11}), cue("send", 0.58, "core", (610, 820), what="tether", of="gut", high=60.0, hold=0.30, home=0.30, hard=1.2, **{"for": 0.11}), cue("shards", 0.47, "foe", (0, -90), n=5, col="8a5a52"), cue("spurt", 0.64, "foe", (0, -70), size=170, way=[0.5, -0.7]), cue("shake", 0.64, size=6), cue("chips", 0.43, "core", (666, 700), n=14, hard=0.9)], impact=0.64, hits=[0.47, 0.64], fx="crush", edge={"bone": "none"}, top=0.30)
    # they go up on each other's backs, and all of the top row scream
    s.move("Call the Carrion", "call", 2.3, seethe(0.05, 0.40, 1.0, 6) + [K(0.30, "io", b=P(-3, -11, 10)), K(0.42, "lin", b=P(-3, -12, 12))] + [K(round(0.44 + 0.025 * i, 3), "lin", b=dict(crest=(-7 if i % 2 else -11), mound=-2)) for i in range(11)] + [K(0.97, "io", b=Z, s=O)],
        [cue("steam", 0.45, "crest", (560, 170), till=0.68, every=0.035, size=90, way=[0.2, -1], go=60), cue("steam", 0.46, "crest", (840, 200), till=0.68, every=0.035, size=90, way=[-0.2, -1], go=60), cue("shake", 0.45, size=3, **{"for": 0.8})] + [cue("shards", 0.50 + 0.05 * i, "floor", (420 - 40 * i, -6), n=9, col="3c352e", hard=1.2) for i in range(4)] + [dust(0.52, 400, 280)], impact=0.52, fx="buff")
    return s.d


def dead_cart():
    """A carter, a horse and a load, and only the load is in charge. He has the crook; the horse has done this road so often it leans before it is told. The bodies move the way a sack moves, until they do not.
    Rules here: the cart rocks on its wheels, all that hangs from it swings after; the crook has a hook at the end and he works with that. Fault to expect: the heap sliding on the cart like a lid."""
    s = Ruler("dead_cart", auto_dyn=False)
    H = ("upperarm_cn", "forearm_cn", "hand_cn")
    C = lambda t, h, at, way, **k: s.to(dict(carter_torso=t, carter_head=h), "cn", at, "carter_hook", way, names=H, **k)
    ARMS = lambda a, b, c: dict(arm_1=a, arm_2=b, arm_3=c)
    Z = dict({k: 0 for k in H + ("carter_torso", "carter_head", "carter_hook", "neck", "head", "heap", "cart", "tail", "withers")}, **ARMS(0, 0, 0))
    O = {k: [0, 0] for k in ("heap", "arm_1", "arm_2", "arm_3", "cart")}
    HOOK, LOAD = (130, 575), (1090, 420)
    nod = lambda t, k=1.0: [K(t, "io", b=dict(neck=round(-7 * k, 1), head=round(5 * k, 1))), K(round(t + 0.09, 3), "io", b=dict(neck=round(4 * k, 1), head=round(-3 * k, 1)))]
    rot = lambda t, n=8: cue("shards", t, "heap", LOAD, n=n, col="8b8374", hard=0.7, way=[0, 1])
    # butt on the stones, three; and everything on the cart answers it
    KN = [k for t in (0.20, 0.34, 0.48) for k in (K(round(t - 0.06, 3), "io", b=C(-3, -3, (166, 806), -90)), K(t, "in", b=C(3, 5, (168, 856), -90)), K(t, "io", b=dict(heap=0, cart=0)), K(round(t + 0.02, 3), "snap", b=dict(heap=1.6, cart=-0.5, **ARMS(9, -8, 10))), K(round(t + 0.06, 3), "io", b=dict(heap=-1.2, cart=0.3, **ARMS(-8, 7, -9))))]
    s.move("The Carter's Rattle", "rattle", 2.3, KN + nod(0.36) + [K(0.66, "io", b=dict(heap=0, cart=0, carter_head=-6, **ARMS(0, 0, 0))), K(0.96, "io", b=Z, s=O)],
        [q for i, t in enumerate((0.20, 0.34, 0.48)) for q in (cue("stamp", t, "floor", (560, 0), size=110 + 40 * i, n=4), cue("shake", t, size=2.5 + i), rot(t + 0.02), cue("chips", t + 0.02, "heap", LOAD, n=8, hard=0.5, way=[0, 1], spread=1.4))] + [cue("cold", 0.50, "heap", LOAD, till=0.66, every=0.02, size=220, way=[1, 0.2], go=160), send("gust", "heap", (960, 520), 0.40, of="cold", hard=1.2)], impact=0.60, fx="hex_all", top=0.14)
    # out of the load an arm, and out of the arm what it was wound in. It knows how far back you are
    OVER = [[0.2, 0.86, {"@arm_1": 60.1, "@arm_2": 60.2, "@arm_3": 60.3}]]
    s.move("The Heap Reaches", "reach", 2.1, nod(0.10) + [K(0.24, "io", b=dict(heap=-2, cart=0.4, **ARMS(24, 22, 26))), K(0.36, "lin", b=dict(heap=-2.4, cart=0.4, **ARMS(28, 26, 30))), K(0.45, "snap", b=dict(heap=3, cart=-0.8, **ARMS(-104, -96, -92)), s={"arm_1": [16, -4], "arm_2": [20, -4], "arm_3": [26, -4]}), K(0.60, "lin", b=dict(heap=3, cart=-0.8, **ARMS(-98, -92, -88)), s={"arm_1": [16, -4], "arm_2": [20, -4], "arm_3": [26, -4]}), K(0.70, "snap", b=dict(heap=-2.6, cart=0.8, **ARMS(-46, -40, -30))), K(0.82, "io", b=dict(heap=1, cart=0, **ARMS(10, 8, 12))), K(0.96, "io", b=Z, s=O)],
        [rot(0.26), rot(0.44, 14), cue("send", 0.44, "arm_3", (945, 880), what="tether", of="linen", last=True, high=150.0, hold=0.42, home=0.34, hard=1.2, **{"for": 0.26}), cue("send", 0.46, "arm_2", (1160, 880), what="tether", of="linen", last=True, high=70.0, hold=0.36, home=0.34, **{"for": 0.26}), cue("splash", 0.575, "foe", (0, -80), size=170, wet="venom"), cue("dust", 0.70, "foe", size=200)], impact=0.565, fx="crush", edge={"bone": "none"}, z=OVER, top=0.24)
    # he lets the rope go slack, takes the crook in the air by its end, and hooks: over, down, and a pull
    s.move("Carter's Hook", "hook", 1.8, [K(0.12, "io", b=C(3, 5, (168, 846), -96)), K(0.34, "io", b=C(-10, -5, (216, 740), -128)), K(0.43, "lin", b=C(-12, -6, (218, 734), -134)), K(0.52, "in", b=C(9, 4, (118, 800), -8)), K(0.565, "out", b=C(14, 7, (104, 842), 16)), K(0.64, "lin", b=C(14, 7, (106, 844), 16)), K(0.71, "snap", b=C(-7, -4, (208, 838), -10)), K(0.86, "io", b=C(1, 1, (176, 846), -80)), K(0.96, "io", b=Z, s=O)] + nod(0.50, 1.6),
        [cue("send", 0.505, "carter_hook", HOOK, what="tether", of="chain", high=30.0, hold=0.3, home=0.24, hard=1.0, **{"for": 0.10}), cue("sparks", 0.565, "foe", (0, -70), n=14, way=[-1, -0.6]), cue("spurt", 0.71, "foe", (0, -60), size=170, way=[-1, -0.3]), cue("shake", 0.565, size=6), cue("dust", 0.72, "foe", size=170)], impact=0.565, fx="crush", edge={"bone": "carter_hook", "from": 0.6}, big=True)
    # one that was put on yesterday finds that it can get down
    s.move("Raise from the Heap", "raise", 2.5, nod(0.16, 0.8) + [K(round(0.10 + 0.05 * i, 3), "io", b=dict(heap=(1.2 if i % 2 else -1.4) * (0.6 + 0.12 * i), cart=(0.3 if i % 2 else -0.3)), s={"heap": [0, -3 * i]}) for i in range(8)] + [K(0.50, "snap", b=dict(heap=-4, cart=0.9, **ARMS(-60, 34, -76)), s={"heap": [0, -30]}), K(0.60, "in", b=dict(heap=1.6, cart=-0.8, **ARMS(-24, 12, -30)), s={"heap": [0, 6]}), K(0.70, "io", b=dict(heap=0, cart=0.2, **ARMS(8, -4, 9)), s={"heap": [0, 0]}), K(0.96, "io", b=Z, s=O)] + [K(0.30, "io", b=dict(carter_head=-10, carter_torso=-3)), K(0.72, "lin", b=dict(carter_head=-12, carter_torso=-3))],
        [rot(0.24), rot(0.38, 10), rot(0.50, 22), cue("smoke", 0.50, "heap", LOAD, size=170, col="8b8374"), cue("stamp", 0.60, "floor", (300, 0), size=300, n=12), cue("shake", 0.60, size=5), cue("cold", 0.60, "floor", (300, -40), size=230)], impact=0.56, fx="buff")
    # he has left off the word he used to call at each door. The rope goes out instead, with a noose at the end; the horse walks backwards
    s.move("It No Longer Waits", "noose", 2.2, [K(0.16, "io", b=C(-2, 8, (166, 820), -90)), K(0.30, "io", b=C(-9, -8, (210, 742), -118)), K(0.40, "lin", b=C(-10, -9, (212, 738), -122)), K(0.47, "snap", b=C(12, 6, (110, 800), -34)), K(0.60, "lin", b=C(12, 6, (110, 802), -32)), K(0.70, "snap", b=C(-10, -5, (206, 830), -70)), K(0.84, "io", b=C(0, 0, (172, 848), -92)), K(0.96, "io", b=Z, s=O), K(0.58, "io", b=dict(neck=0, head=0)), K(0.68, "snap", b=dict(neck=12, head=-12, cart=0.8)), K(0.82, "io", b=dict(neck=-4, head=4, cart=-0.3))],
        [cue("send", 0.455, "carter_hook", HOOK, what="tether", of="rope", high=130.0, hold=0.40, home=0.30, hard=1.2, **{"for": 0.22}), cue("send", 0.455, "heap", (1000, 560), what="tether", of="linen", high=190.0, hold=0.40, home=0.30, **{"for": 0.24}), cue("splash", 0.575, "foe", (0, -80), size=180, wet="venom"), cue("dust", 0.69, "foe", size=230), rot(0.46, 12), cue("shake", 0.69, size=5)], impact=0.565, fx="crush", edge={"bone": "none"})
    # it goes over the front board
    s.move("The Heap Spills", "spill", 2.4, nod(0.12) + [K(0.22, "io", b=dict(heap=-3, cart=1.0, **ARMS(12, 14, 12))), K(0.38, "io", b=dict(heap=-5, cart=1.6, **ARMS(18, 20, 18))), K(0.45, "lin", b=dict(heap=-5.4, cart=1.6)), K(0.54, "in", b=dict(heap=9, cart=-2.6, **ARMS(-50, -44, -56)), s={"heap": [36, 4]}), K(0.58, "out", b=dict(heap=11, cart=-3.0, **ARMS(-66, -60, -70)), s={"heap": [44, 8]}), K(0.72, "lin", b=dict(heap=10, cart=-2.6, **ARMS(-30, -26, -30)), s={"heap": [42, 8]}), K(0.86, "io", b=dict(heap=2, cart=0.4), s={"heap": [8, 0]}), K(0.97, "io", b=Z, s=O), K(0.52, "snap", b=dict(neck=10, head=8, carter_torso=9, carter_head=12)), K(0.76, "lin", b=dict(neck=8, head=6, carter_torso=9, carter_head=12))],
        [rot(0.24), rot(0.40, 12), send("hurl", "heap", (900, 480), 0.34, col="8b8374", n=6, high=120.0, big=2.0, long=2.4), send("along", "floor", (460, 0), 0.36, of="dust", col="8b8374", hard=1.4), send("gust", "heap", (900, 560), 0.36, of="fume", hard=1.3), cue("splash", 0.65, "foe", (0, -40), size=200, wet="venom"), cue("stamp", 0.555, "floor", (300, 0), size=420, n=14), cue("shake", 0.555, size=9, **{"for": 0.5}), cue("shards", 0.55, "heap", (900, 480), n=26, col="8b8374", hard=1.5)], impact=0.645, fx="quake", big=True)
    return s.d


def cold_star():
    """It came down to see what was making the noise. It has no body to throw about: it looks, and what it looks at goes cold. Everything round it turns, at different speeds, and stops when it attends. The two in
    the tent are being pulled up into it a thread at a time. Rules here: stillness is the blow; the rings stop dead before anything happens. Fault to expect: a disc that bobs like a balloon."""
    s = Ruler("cold_star", auto_dyn=False)
    L = lambda u, l, e=(0, 0): {"lid_u": [0, -u], "lid_l": [0, l], "eye": list(e)}
    R = lambda a, b, c, t=0: dict(ring_1=a, ring_2=b, ring_3=c, tooth=t)
    Z, O, EYE = dict(R(0, 0, 0), corona=0), dict(L(0, 0), disc=[0, 0]), (478, 280)
    cor = lambda t0, t1, a, n=6: [K(round(t0 + (t1 - t0) * i / n, 3), "io", b=dict(corona=(a if i % 2 else -a))) for i in range(n)]
    halo = lambda t, z=700, h=1.6, f=0.6: cue("light", t, "eye", EYE, size=z, e="void", hard=h, **{"for": f})
    # it finds each of them in turn, and then it does not blink
    s.move("Black Gaze", "gaze", 2.6, cor(0.05, 0.4, 2) + [K(0.14, "io", s=L(-6, -4)), K(0.24, "snap", s=L(18, 14, (0, 0)), b=R(24, -16, 10, 8)), K(0.34, "snap", s=L(18, 14, (16, 4))), K(0.44, "snap", s=L(16, 13, (24, 8))), K(0.52, "snap", s=L(30, 22, (22, 6)), b=R(25, -17, 11, 8)), K(0.76, "lin", s=L(31, 23, (22, 6)), b=R(25, -17, 11, 8)), K(0.84, "in", s=L(-6, -4)), K(0.97, "io", b=Z, s=O)],
        [halo(0.52, 900, 2.0, 0.9), send("gust", "eye", EYE, 0.36, of="void", hard=1.5), cue("drawn", 0.56, "foe", (0, -100), till=0.74, every=0.04, size=110, n=8, hard=0.8), cue("shake", 0.52, size=2, **{"for": 0.9})], impact=0.62, fx="hex_all", top=0.24)
    # the rings slow, one, two, three. When the last one stands there is no fire anywhere
    s.move("Stop the Warmth", "warmth", 2.7, [K(0.16, "io", b=R(34, -26, 18, 12), s=L(8, 6)), K(0.28, "out", b=R(46, -34, 26, 16)), K(0.38, "out", b=R(47, -42, 33, 18)), K(0.48, "out", b=R(47, -43, 40, 18), s=L(12, 9)), K(0.54, "snap", b=R(46, -42, 39, 17), s=L(26, 20)), K(0.76, "lin", b=R(46, -42, 39, 17), s=L(26, 20)), K(0.97, "io", b=Z, s=O)],
        [cue("cold", 0.30, "disc", (300, 560), till=0.70, every=0.012, size=230, way=[1, 0.5], go=300, **{"for": 1.7}), send("gust", "disc", (260, 480), 0.42, of="cold", hard=1.8), send("along", "floor", (130, 0), 0.42, of="ice", hard=0.8), cue("spikes", 0.625, "foe", (0, 4), size=90, n=6), cue("light", 0.54, "disc", EYE, size=1100, e="frost", hard=1.6, **{"for": 0.8})], impact=0.62, fx="hex_all")
    # all the way. There is another sky behind it
    s.move("The Eye Opens", "eye", 2.3, cor(0.05, 0.36, 3) + [K(0.20, "io", s=L(-8, -6)), K(0.36, "lin", s=L(-8, -6), b=R(-20, 14, -8, -6)), K(0.47, "snap", s=L(44, 32, (10, 2)), b=R(40, -26, 20, 10)), K(0.72, "lin", s=L(46, 34, (12, 3)), b=R(46, -30, 24, 12)), K(0.80, "in", s=L(-4, -3)), K(0.96, "io", b=Z, s=O)],
        [halo(0.46, 1200, 3.0, 0.8), cue("shards", 0.47, "eye", EYE, n=16, col="1b1826", hard=1.4), send("void", "eye", EYE, 0.26, hard=1.2), cue("shake", 0.47, size=6), cue("burst", 0.60, "foe", (0, -80), size=200, black=True)], impact=0.60, fx="crush", edge={"bone": "none"}, big=True, top=0.30)
    # narrow, narrower; and out of the slit of it one straight line
    s.move("Star Lance", "lance", 1.9, cor(0.06, 0.44, 4, 8) + [K(0.22, "io", s=L(-8, -7), b=R(-30, 22, -14)), K(0.42, "lin", s=L(-10, -9, (6, 0)), b=R(-36, 26, -18)), K(0.47, "snap", s=L(12, 9, (18, 0)), b=R(26, -20, 14, 14)), K(0.62, "lin", s=L(6, 5, (16, 0)), b=R(30, -22, 16, 12)), K(0.95, "io", b=Z, s=O)],
        [cue("drawn", 0.12, "eye", EYE, till=0.44, every=0.035, size=260, n=12, hard=1.0), halo(0.46, 1000, 3.4, 0.35), cue("send", 0.47, "eye", EYE, what="lightning", last=True, hard=1.6, **{"for": 0.05}), cue("send", 0.475, "eye", EYE, what="frost", last=True, hard=1.4, **{"for": 0.14}), cue("send", 0.50, "eye", EYE, what="lightning", last=True, hard=1.3, **{"for": 0.05}), cue("spikes", 0.555, "foe", (0, 4), size=130, n=6), cue("shake", 0.47, size=7)], impact=0.55, fx="pierce", edge={"bone": "none"}, big=True)
    # wider than it was a moment ago, and you were standing further off
    s.move("It Opens Wider", "wider", 2.7, [K(0.12, "io", s=L(10, 8)), K(0.20, "snap", s=L(20, 15), b=R(18, -12, 8, 6)), K(0.32, "lin", s=L(21, 16)), K(0.36, "snap", s=L(34, 25), b=R(40, -28, 18, 12)), K(0.48, "lin", s=L(35, 26)), K(0.53, "snap", s=L(54, 40), b=R(74, -52, 36, 20)), K(0.74, "lin", s=L(56, 42), b=R(84, -60, 42, 24)), K(0.86, "io", s=L(4, 3), b=R(40, -30, 20, 10)), K(0.98, "io", b=Z, s=O)] + cor(0.5, 0.8, 4),
        [halo(0.20, 600, 1.4), halo(0.36, 900, 2.2), halo(0.53, 1500, 3.4, 0.9)] + [cue("shake", t, size=z) for t, z in ((0.20, 2), (0.36, 4), (0.53, 8))] + [cue("drawn", 0.40, "foe", (0, -90), till=0.60, every=0.03, size=150, n=10, hard=1.0), send("void", "eye", EYE, 0.24, hard=1.0), send("gust", "eye", EYE, 0.30, of="void", hard=1.8), cue("chips", 0.53, "disc", (480, 500), n=30, hard=1.4, spread=2.0)], impact=0.63, fx="quake", big=True, top=0.20)
    # it falls in on itself. Everything goes with it, for a moment; and then it lets go
    s.move("Collapse", "collapse", 2.5, [K(0.22, "io", s=dict(L(-6, -5), disc=[0, -16]), b=R(60, -44, 30, 40)), K(0.38, "in", s=dict(L(-10, -9), disc=[0, -26]), b=R(200, -150, 110, 130)), K(0.47, "lin", s=dict(L(-10, -9), disc=[4, -28]), b=R(240, -186, 140, 160)), K(0.55, "snap", s=dict(L(50, 36, (14, 6)), disc=[36, 26]), b=R(220, -170, 128, 150)), K(0.72, "lin", s=dict(L(44, 32, (12, 4)), disc=[26, 16]), b=R(200, -156, 118, 138)), K(0.97, "io", b=Z, s=O)] + cor(0.10, 0.5, 5, 10),
        [cue("drawn", 0.10, "disc", EYE, till=0.50, every=0.02, size=460, n=26, hard=2.0), cue("drawn", 0.20, "foe", (0, -70), till=0.50, every=0.04, size=150, n=8, hard=1.0), cue("shake", 0.20, size=3, **{"for": 1.0}), halo(0.53, 1600, 4.0, 0.5), cue("burst", 0.55, "disc", EYE, size=240, black=True), cue("shake", 0.55, size=16, **{"for": 0.6}), cue("chips", 0.55, "disc", EYE, n=40, hard=2.2, spread=3.0), send("void", "disc", (330, 420), 0.16, hard=1.6), send("gust", "disc", (330, 420), 0.18, of="void", hard=2.4), cue("spikes", 0.635, "foe", (0, 4), size=190, n=8), cue("burst", 0.63, "foe", (0, -60), size=260, black=True)], impact=0.63, fx="crush", edge={"bone": "none"}, big=True)
    return s.d


def unspoken_bear():
    """Nobody said her name, and she has taken the rest of the words as well. She is up on her hind legs with a hole through her that the wind does not blow through. Slow to come down, and then all of her comes
    down. Rules here: weight in the hips, both feet; every sound she ought to make is missing, and snow falls off her instead. Fault to expect: arms that slap like a man's."""
    s = Ruler("unspoken_bear", auto_dyn=False, dyn={"line": "plumb", "strap": {"g": 0.25, "max": 9.0}})
    def P(t, h, un, fn, uf, ff, j=0, **k): return dict(dict(torso=t, head=h, upperarm_n=un, forearm_n=fn, upperarm_f=uf, forearm_f=ff, jaw=j), **k)
    Z = dict(P(0, 0, 0, 0, 0, 0, 0), hand_n=0, hand_f=0, pelvis=0)
    snow = lambda t, n=12, at=(620, 420): cue("chips", t, "torso", at, n=n, hard=0.5, way=[0, 1], spread=1.4)
    PAW, MAW = (180, 120), (470, 230)
    ST = dict(still=0.9)
    # one after the other from right and left, and the second has her hips in it
    s.move("Two-Pawed Blow", "two_paws", 1.7, [K(0.16, "io", b=P(-4, -3, -14, 8, 10, -8)), K(0.32, "io", b=P(-9, -7, -12, -14, 40, 6), off=(-14, 0)), K(0.40, "lin", b=P(-10, -8, -13, -16, 44, 8), off=(-16, 0)), K(0.50, "in", b=P(11, 5, 52, 44, 60, 6, 14), off=(20, 0)), K(0.56, "in", b=P(17, 8, 64, 50, 142, 16, 22), off=(30, 0)), K(0.61, "out", b=P(20, 10, 70, 52, 164, 22, 18), off=(30, 0)), K(0.74, "lin", b=P(18, 8, 68, 50, 160, 22, 10), off=(28, 0)), K(0.95, "io", b=Z, off=(0, 0))],
        [snow(0.20), snow(0.44, 22), cue("stamp", 0.55, "floor", (330, 0), size=520, n=18, col="cfd8de"), cue("shake", 0.55, size=12, **{"for": 0.5}), cue("chips", 0.55, "floor", (330, -30), n=26, hard=1.5), send("along", "floor", (340, 0), 0.13, of="dust", hard=1.5, col="cfd8de")], impact=0.56, fx="crush", big=True, edge={"bone": "none"}, plant=True, **ST)
    # the near paw only, across, claws first; it is almost gentle
    s.move("Swipe", "swipe", 1.45, [K(0.16, "io", b=P(3, 4, -8, 6, 4, -4)), K(0.34, "io", b=P(-11, 6, -11, -28, 14, -10), off=(-12, 0)), K(0.42, "lin", b=P(-12, 7, -13, -32, 15, -10), off=(-14, 0)), K(0.52, "in", b=P(9, -5, 40, 30, 6, -14, 10), off=(18, 0)), K(0.58, "out", b=P(16, -8, 78, 56, 2, -18, 14), off=(24, 0)), K(0.70, "lin", b=P(15, -7, 80, 58, 2, -18, 6), off=(22, 0)), K(0.95, "io", b=Z, off=(0, 0))],
        [snow(0.36, 10), snow(0.50, 18), cue("chips", 0.51, "hand_n", PAW, n=14, hard=1.3, way=[1, 0.4]), cue("spurt", 0.535, "foe", (0, -90), size=210, way=[0.9, -0.3]), cue("spurt", 0.55, "foe", (0, -60), size=160, way=[1, 0]), cue("shake", 0.53, size=7)], impact=0.53, fx="melee", edge={"bone": "hand_n", "from": 0.6}, plant=True, **ST)
    # her mouth goes on opening. Snow stops in the air. You find out afterwards how loud it was
    def roar(name, clip_, dur, take):
        T = [K(0.14, "io", b=P(4, 9, 6, 4, -6, 4)), K(0.34, "io", b=P(-10, -13, -7, -12, 20, 10, 8)), K(0.42, "lin", b=P(-11, -14, -8, -13, 22, 10, 8)), K(0.50, "snap", b=P(10, 7, 16, 14, -18, -12, 34), off=(12, 0)), K(0.78, "lin", b=P(8, 5, 14, 12, -16, -10, 36), off=(10, 0)), K(0.97, "io", b=Z, off=(0, 0))]
        T += [K(round(0.52 + 0.022 * i, 3), "lin", b=dict(head=(7.5 if i % 2 else 5.0))) for i in range(11)]
        cs = [snow(0.16, 10), snow(0.50, 40), cue("shake", 0.50, size=5 if take else 7, **{"for": 0.9}), cue("light", 0.50, "head", MAW, size=900, e="void", hard=1.8, **{"for": 0.8})]
        if take:      # and this time it goes the other way: what they were about to say comes out of them and into it
            cs += [cue("drawn", 0.44, "head", MAW, till=0.78, every=0.02, size=300, n=20, hard=1.5), cue("smoke", 0.46, "foe", (0, -130), till=0.72, every=0.035, size=80, way=[-1, -0.05], go=420, col="1a1822"), cue("shards", 0.60, "foe", (0, -120), n=7, col="d8dde0")]
        else:
            cs += [cue("cold", 0.49, "head", MAW, till=0.76, every=0.012, size=220, way=[1, 0.25], go=380, **{"for": 1.5}), send("gust", "head", MAW, 0.24, of="cold", hard=2.2), send("gust", "head", MAW, 0.28, of="void", hard=1.4), send("along", "floor", (300, 0), 0.24, of="dust", hard=1.2, col="cfd8de")]
        s.move(name, clip_, dur, T, cs, impact=0.62, fx="hex_all", **ST)
    roar("The Soundless Roar", "roar", 2.3, False)
    roar("The Roar Takes", "roar_takes", 2.5, True)
    # down on all fours for once, and the snow closes over her; it is a drift, and it has eyes
    s.move("A Drift That Stood Up", "stand", 2.2, [K(0.24, "io", b=P(14, 12, 66, 34, -96, -30)), K(0.36, "in", b=P(20, 16, 80, 40, -130, -30), off=(8, 0)), K(0.42, "out", b=P(18, 15, 78, 40, -126, -30), off=(8, 0)), K(0.74, "lin", b=P(18, 12, 78, 40, -126, -30), off=(8, 0)), K(0.84, "io", b=P(4, -3, 24, 10, -30, -8)), K(0.97, "io", b=Z, off=(0, 0))],
        [cue("stamp", 0.36, "floor", (0, 0), size=760, n=22, col="cfd8de"), cue("shake", 0.36, size=8)] + [cue("spikes", 0.37 + 0.025 * i, "floor", (330 - 150 * i, 6), size=150 - 14 * abs(2 - i), n=7) for i in range(5)] + [cue("cold", 0.36, "floor", (0, -90), till=0.66, every=0.02, size=300, go=80), snow(0.84, 36)], impact=0.40, fx="ward", **ST)
    # she takes hold with both, quite slowly, and brings the hole in her face down over them
    s.move("The Black Mouth", "mouth", 1.9, [K(0.14, "io", b=P(-3, 4, -8, 6, 8, -6)), K(0.32, "io", b=P(-7, -10, 20, 10, 66, 10, 12), off=(-8, 0)), K(0.42, "lin", b=P(-8, -12, 21, 10, 72, 12, 18), off=(-8, 0)), K(0.53, "in", b=P(21, 14, 62, 54, 150, 26, 38), off=(40, 0)), K(0.57, "snap", b=P(24, 17, 64, 56, 156, 30, 4), off=(44, 0)), K(0.72, "lin", b=P(23, 15, 64, 56, 156, 30, 6), off=(42, 0)), K(0.95, "io", b=Z, off=(0, 0))],
        [snow(0.34, 12), cue("drawn", 0.36, "head", MAW, till=0.54, every=0.02, size=170, n=12, hard=1.0), cue("smoke", 0.50, "head", MAW, till=0.74, every=0.03, size=140, col="141219"), cue("burst", 0.57, "foe", (0, -100), size=190, black=True), cue("spurt", 0.575, "foe", (0, -110), size=170, way=[-0.6, -0.5]), cue("shake", 0.57, size=9)], impact=0.57, fx="crush", big=True, edge={"bone": "none"}, plant=True, **ST)
    return s.d


def hearth_grandmother():
    """She has a needle as long as a sword and all the time in the world. She would be ashamed to do a thing badly. Her eyes never leave the seam; the arm does what it has done ten thousand times: in, through,
    and draw. Rules here: the thread is always fast at both ends; small exact stops. Fault to expect: a sewing woman who fences."""
    s = Ruler("hearth_grandmother", auto_dyn=False, tether={"thread": {"to": "mask", "end": [348.8, 750.5]}}, dyn={"braid_n": "hair", "braid_f": "hair", "masks": {"g": 0.3, "max": 7.0}})
    P = lambda t, h, at, way, **k: s.to(dict(torso=t, head=h), "n", at, "needle", way, **k)
    F = lambda pose, at, **k: s.to(pose, "f", at, **k)
    Z = dict(torso=0, head=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0, needle=0, mask=0, masks=0, braid_n=0, braid_f=0)
    TIP, EYE_ = (312, 34), (208, 415)
    thread = lambda t, secs=0.18, hold=0.5, home=0.3, high=40.0, **k: cue("send", t, "needle", EYE_, what="tether", of="thread", high=high, hold=hold, home=home, **dict({"for": secs}, **k))
    rattle = lambda t0, t1, a=6: [K(round(t0 + 0.03 * i, 3), "io", b=dict(masks=(a if i % 2 else -a))) for i in range(int((t1 - t0) / 0.03))]
    # come in, come in; you have not got your face on
    s.move("Come to Be Fitted", "fitted", 2.6, [K(0.18, "io", b=P(-3, -7, (250, 430), -80)), K(0.32, "io", b=F(P(-4, -9, (256, 440), -84), (236, 640), bend=1)), K(0.42, "io", b=F(P(-2, -6, (256, 440), -84), (280, 690))), K(0.52, "io", b=F(P(-4, -10, (256, 440), -84), (230, 630))), K(0.76, "lin", b=F(P(-4, -9, (256, 440), -84), (232, 634))), K(0.96, "io", b=Z)] + rattle(0.34, 0.74), [cue("cold", 0.36, "masks", (880, 420), till=0.66, every=0.04, size=140, go=50), cue("light", 0.52, "masks", (880, 420), size=420, e="frost", hard=1.5, **{"for": 0.8}), cue("shards", 0.54, "floor", (330, -4), n=10, col="cfd8de"), cue("cold", 0.54, "floor", (330, -40), size=210)], impact=0.54, fx="buff")
    # in; through; and draw. You are fast to the floor
    def stitch(name, clip_, dur, ts, hits):
        ks, cs = [], []
        for i, t in enumerate(ts):
            ks += [K(round(t - 0.16, 3), "io", b=P(-4, 5, (300, 330), -40)), K(round(t - 0.07, 3), "lin", b=P(-6, 4, (322, 322), -34)), K(t, "snap", b=P(8, 8, (176, 470), 14)), K(round(t + 0.05, 3), "lin", b=P(8, 8, (176, 472), 14)), K(round(t + 0.13, 3), "io", b=P(-7, 1, (300, 236), -96))]
            cs += [thread(round(t - 0.01, 3), 0.14, 0.7 if i == len(ts) - 1 else 0.4, 0.3, 26.0 + 20 * i, last=(len(ts) == 1)), cue("sparks", t, "needle", TIP, n=5, hard=0.6), cue("spurt", hits[i], "foe", (0, -60), size=80, way=[-0.6, -0.8]), cue("spikes", round(hits[i] + 0.05, 3), "foe", (0, 4), size=70, n=4)]
        s.move(name, clip_, dur, ks + [K(0.84, "io", b=P(-4, 2, (280, 270), -88)), K(0.97, "io", b=Z)], cs, impact=hits[-1], fx="hex", **(dict(hits=hits) if len(hits) > 1 else {}))
    stitch("The Stitch", "stitch", 2.0, [0.42], [0.505])
    stitch("Two Stitches", "stitch_two", 2.7, [0.27, 0.53], [0.335, 0.595])
    # the whole length of it, along the floor of the room to the last of them: her arm out straight and the shoulder after it
    s.move("Long Needle", "needle", 1.9, [K(0.14, "io", b=P(2, 6, (232, 392), -60)), K(0.34, "io", b=P(-9, 3, (380, 360), 6)), K(0.44, "lin", b=P(-10, 3, (392, 356), 6)), K(0.50, "snap", b=P(13, -4, (128, 450), 7)), K(0.60, "lin", b=P(13, -4, (128, 450), 7)), K(0.70, "snap", b=P(-4, 2, (290, 340), -14)), K(0.84, "io", b=P(1, 3, (236, 376), -64)), K(0.96, "io", b=Z)],
        [cue("light", 0.44, "needle", TIP, size=260, e="frost", hard=2.0, **{"for": 0.3}), cue("send", 0.49, "needle", TIP, what="hurl", col="d9cfae", n=1, last=True, high=6.0, big=1.3, long=5.0, **{"for": 0.13}), thread(0.49, 0.13, 0.35, 0.25, 10.0, last=True), cue("spurt", 0.565, "foe", (0, -90), size=180, way=[1, -0.2]), cue("shake", 0.56, size=5)], impact=0.56, fx="pierce", edge={"bone": "needle", "from": 0.6}, big=True)
    # she lifts the one on her lap, looks at it, looks at them; close enough
    s.move("Fit the Mask", "mask", 2.5, [K(0.16, "io", b=F(P(4, 9, (240, 400), -70), (322, 742))), K(0.34, "io", b=F(P(-3, -2, (270, 420), -84), (250, 610))), K(0.46, "lin", b=F(P(-4, -8, (270, 420), -84), (244, 600))), K(0.54, "io", b=F(P(5, 4, (262, 420), -80), (212, 640))), K(0.72, "lin", b=F(P(5, 4, (262, 420), -80), (212, 640))), K(0.97, "io", b=Z)], [cue("light", 0.40, "mask", (420, 780), size=360, e="fire", hard=1.6, **{"for": 0.9}), cue("light", 0.56, "foe", (0, -110), size=420, e="fire", hard=2.0, **{"for": 0.8}), cue("shards", 0.57, "foe", (0, -130), n=6, col="d9cfae", hard=0.6)], impact=0.56, fx="heal")
    # she leans over the pot, and there is nothing in it, and she stirs it
    STIR = [K(round(0.20 + 0.06 * i, 3), "io", b=P(11, 11, (120 + (26 if i % 2 else -10), 470 + (12 if i % 4 > 1 else -8)), 96 + (9 if i % 2 else -9))) for i in range(6)]
    s.move("The Cold Hearth", "hearth", 2.7, [K(0.14, "io", b=P(5, 7, (196, 410), 60))] + STIR + [K(0.62, "snap", b=P(-5, -6, (240, 330), -70)), K(0.78, "lin", b=P(-5, -6, (240, 330), -72)), K(0.97, "io", b=Z)],
        [cue("cold", 0.22, "floor", (478, -190), till=0.74, every=0.012, size=190, way=[1, -0.1], go=200, **{"for": 1.7}), cue("chips", 0.30, "floor", (478, -200), till=0.56, every=0.05, n=4, hard=0.7), cue("smoke", 0.40, "floor", (478, -190), till=0.60, every=0.05, size=110, col="1a1822"), cue("light", 0.55, "floor", (478, -190), size=800, e="frost", hard=2.6, **{"for": 0.7}), send("gust", "floor", (470, -190), 0.34, of="cold", hard=1.8), send("along", "floor", (480, 0), 0.34, of="ice", hard=1.1), cue("spikes", 0.665, "foe", (0, 4), size=110, n=6), cue("shake", 0.62, size=4)], impact=0.66, fx="quake", top=0.20)
    return s.d


# ================================================================== the Drowned Coast's great things
def thunder_whale():
    """The storm is its song. It is as big as the bay and it does nothing quickly except come up. Eleven harpoons in its back, and every one of them has drawn lightning. Rules here: it goes under before it does
    anything, and the water it moves arrives after it; ropes and barrels last. Fault to expect: a whale that hops."""
    s = Ruler("thunder_whale", auto_dyn=False, burrows=["body", "jaw", "fin"], dyn={"ropes": {"g": 0.35, "max": 9.0}})
    P = lambda b, j=0, f=0, **k: dict(dict(body=b, jaw=j, fin=f), **k)
    S = lambda x, y, **k: dict(dict(body=[x, round(y * 0.52) if y > 0 else y]), **k)      # no deeper than the near water hides
    Z, O = P(0, 0, 0, arcs=0), S(0, 0)
    SPOUT, MAW, IRONS = (205, 170), (150, 600), [(120, 180), (410, 90), (700, 300), (800, 430), (935, 635)]
    wash = lambda t, x=150, z=380, way=(0.8, -0.8): cue("splash", t, "floor", (x, -150), size=z, way=way)
    def song(t0, t1, every=0.05):
        """The irons talk to each other."""
        return [cue("arc", round(t0 + i * every, 3), "body", IRONS[i % 5], to=list(IRONS[(i * 2 + 1) % 5]), to_on="body") for i in range(int((t1 - t0) / every))]
    # nothing; the water shuts over it; and then half of it is in the air
    s.move("Breach", "breach", 2.9, [K(0.12, "io", b=P(-4, -3, 6), s=S(0, -14)), K(0.28, "io", b=P(9, -5, -8), s=S(-10, 170)), K(0.36, "lin", b=P(9, -5, -8), s=S(-10, 184)), K(0.48, "out", b=P(-13, 8, 24), s=S(40, -34)), K(0.545, "io", b=P(-11, 9, 26), s=S(56, -40)), K(0.62, "in", b=P(9, -3, -12), s=S(74, 40)), K(0.66, "out", b=P(8, -2, -6), s=S(70, 30)), K(0.78, "lin", b=P(6, -1, 0), s=S(60, 26)), K(0.97, "io", b=Z, s=O)],
        [wash(0.24, 100, 300), cue("crown", 0.30, "floor", (120, -130), size=260), cue("splash", 0.40, "floor", (60, -150), size=620, way=[0.3, -1]), cue("splash", 0.41, "floor", (-160, -150), size=480, way=[-0.4, -1]), cue("shake", 0.40, size=6), cue("drip", 0.44, "body", (420, 520), till=0.62, every=0.012, n=3, size=620), cue("splash", 0.62, "floor", (240, -140), size=700, way=[1, -0.8]), cue("splash", 0.625, "floor", (40, -140), size=540, way=[0.4, -1]), cue("shake", 0.62, size=18, **{"for": 0.8}),
         send("along", "floor", (420, 0), 0.24, of="water", hard=2.2), cue("crown", 0.70, "foe", (0, 6), size=190), cue("splash", 0.70, "foe", (0, -30), size=260, way=[-0.6, -1])], impact=0.70, fx="quake", big=True, top=0.28)
    # a breath it took before you were born
    s.move("Spout", "spout", 2.1, [K(0.22, "io", b=P(6, -6, -5), s=S(-6, 40)), K(0.34, "lin", b=P(7, -7, -6), s=S(-6, 46)), K(0.42, "snap", b=P(-5, 3, 8), s=S(6, -12)), K(0.62, "lin", b=P(-4, 2, 6), s=S(6, -8)), K(0.96, "io", b=Z, s=O)],
        [cue("steam", 0.40, "body", SPOUT, till=0.58, every=0.016, size=190, way=[0.25, -1], go=360, **{"for": 1.6}), cue("splash", 0.41, "body", SPOUT, size=360, way=[0.2, -1]), cue("splash", 0.44, "body", SPOUT, size=420, way=[0.3, -1]), send("water", "body", SPOUT, 0.36, hard=1.4, high=330.0), cue("crown", 0.625, "foe", (0, 6), size=170), cue("splash", 0.625, "foe", (0, -20), size=260, way=[-0.8, -0.8]), cue("shake", 0.62, size=5)], impact=0.62, fx="hex")
    # it backs off from you the way a man backs off from a door
    s.move("Ram the Cliff", "ram", 2.2, [K(0.14, "io", b=P(-3, 2, 6), s=S(-24, 0)), K(0.34, "io", b=P(-6, -3, 12), s=S(-86, 12)), K(0.42, "lin", b=P(-6, -4, 12), s=S(-94, 14)), K(0.52, "in", b=P(7, -5, -16), s=S(120, 6)), K(0.545, "snap", b=P(9, -7, -18), s=S(112, 10)), K(0.68, "io", b=P(5, -4, -8), s=S(84, 8)), K(0.96, "io", b=Z, s=O)],
        [wash(0.30, -60, 260, (-0.6, -0.8)), cue("splash", 0.47, "floor", (260, -140), size=460, way=[1, -0.7]), cue("splash", 0.51, "floor", (420, -120), size=660, way=[1, -0.6]), cue("shake", 0.525, size=16, **{"for": 0.6}), cue("shards", 0.525, "floor", (440, -60), n=22, col="59646a", hard=1.8), send("hurl", "body", (60, 440), 0.17, col="59646a", n=7, high=30.0, big=1.6), send("along", "floor", (440, 0), 0.15, of="water", hard=2.0), cue("crown", 0.60, "foe", (0, 6), size=190), cue("stamp", 0.60, "foe", (0, 0), size=360, n=12)], impact=0.60, fx="crush", big=True, edge={"bone": "none"})
    # you do not hear it so much as stand in it
    HUM = [K(round(0.40 + 0.022 * i, 3), "lin", b=dict(jaw=(12 if i % 2 else 9.5), arcs=(1.5 if i % 2 else -1.5)), s={"arcs": [0, -4 if i % 2 else 3]}) for i in range(16)]
    s.move("Thunder Song", "song", 2.8, [K(0.20, "io", b=P(5, -6, 0), s=S(-6, 20)), K(0.36, "io", b=P(-8, 9, 10), s=S(6, -10)), K(0.74, "lin", b=dict(body=-9, fin=12), s=S(8, -12)), K(0.97, "io", b=Z, s=dict(O, arcs=[0, 0]))] + HUM,
        song(0.22, 0.60) + [cue("steam", 0.38, "jaw", MAW, till=0.70, every=0.03, size=170, way=[1, 0.1], go=260), cue("shake", 0.38, size=4, **{"for": 1.6})] + [cue("crown", t, "floor", (300 + 60 * i, -40), size=130 + 40 * i) for i, t in enumerate((0.40, 0.46, 0.52, 0.58))] + [cue("light", 0.59, "body", (560, 260), size=1500, e="lightning", hard=3.4, **{"for": 0.35}), send("lightning", "body", IRONS[1], 0.06, hard=1.4), cue("arc", 0.625, "foe", (0, -640), to=[0, -60], to_on="foe", hard=1.4)], impact=0.62, fx="quake", big=True, top=0.20)
    # down. All that is left is the ropes going after it, and the water, turning
    s.move("Sound", "sound", 2.8, [K(0.12, "io", b=P(-5, 3, 8), s=S(0, -16)), K(0.36, "io", b=P(11, -8, -14), s=S(16, 200)), K(0.48, "io", b=P(12, -8, -14), s=S(18, 222)), K(0.66, "lin", b=P(11, -8, -14), s=S(16, 214)), K(0.88, "io", b=P(-3, 1, 5), s=S(0, -8)), K(0.98, "io", b=Z, s=O)],
        [cue("steam", 0.10, "body", SPOUT, till=0.20, every=0.02, size=150, way=[0.2, -1], go=220), wash(0.28, 160, 460), wash(0.31, -120, 400, (-0.6, -0.9))] + [cue("crown", 0.40 + 0.06 * i, "floor", (110 - 30 * i, -90 + 14 * i), size=320 - 40 * i) for i in range(5)] + [cue("splash", 0.80, "floor", (60, -150), size=420, way=[0.2, -1]), cue("shake", 0.30, size=4)], impact=0.42, fx="ward")
    # it turns on its side to look at something behind you. The last of you hears the water open
    s.move("Blind Fluke", "fluke", 2.5, [K(0.18, "io", b=P(-4, 2, 20), s=S(-10, 10)), K(0.34, "io", b=P(7, -4, 46), s=S(-24, 60)), K(0.43, "lin", b=P(7, -4, 50), s=S(-24, 66)), K(0.51, "in", b=P(-9, 3, -22), s=S(30, 30)), K(0.60, "out", b=P(-10, 4, -26), s=S(34, 24)), K(0.72, "lin", b=P(-8, 3, -20), s=S(30, 20)), K(0.96, "io", b=Z, s=O)],
        [cue("drip", 0.26, "fin", (420, 760), till=0.44, every=0.02, n=2, size=200), cue("splash", 0.505, "floor", (180, -150), size=620, way=[1, -0.9]), cue("shake", 0.505, size=8), cue("send", 0.52, "floor", (330, 0), what="along", of="water", last=True, hard=1.7, **{"for": 0.19}), cue("crown", 0.585, "foe", (30, 6), size=150), cue("splash", 0.615, "foe", (40, 0), size=520, way=[-0.2, -1]), cue("splash", 0.63, "foe", (-10, -40), size=420, way=[-0.9, -0.5]), cue("crown", 0.62, "foe", (0, 6), size=260), cue("shake", 0.62, size=12, **{"for": 0.5})], impact=0.62, fx="crush", big=True, edge={"bone": "none"})
    return s.d


def last_prize():
    """She has been going down for a hundred years. Her back is broken and the two halves of her work against each other like a jaw; the crew are still at their stations because nobody told them. Rules here:
    the halves never move together; everything loose swings. Fault to expect: a ship that nods."""
    s = Ruler("last_prize", auto_dyn=False, dyn={"boat": "hang", "anchor": "hang", "sail": {"g": 0.4, "max": 8.0}, "lantern": "hang"})
    P = lambda f, a, **k: dict(dict(hull_fore=f, hull_aft=a), **k)
    G = ("gun_1", "gun_2", "gun_3", "gun_4"); MUZ = {1: (690, 480), 2: (536, 494), 3: (270, 496), 4: (134, 480)}
    CREW = ("sailor_1", "sailor_2", "sailor_3", "sailor_1_arm", "sailor_2_arm", "sailor_3_arm")
    Z = dict(P(0, 0, bell=0), **{c: 0 for c in CREW}); O = dict({g: [0, 0] for g in G}, hull_fore=[0, 0], hull_aft=[0, 0], **{c: [0, 0] for c in CREW[:3]})
    BELL, HOOK = (241, 300), (106, 545)
    surf = lambda t, x=0, z=300, w=(0.4, -1): cue("splash", t, "floor", (x, -70), size=z, way=w)
    wood = lambda t, on, at, n=10: cue("shards", t, on, at, n=n, col="6a5f52", hard=1.0)
    def bang(i, t, k=1.0): return [K(t - 0.02, "lin", s={f"gun_{i}": [0, 0]}), K(t + 0.02, "out", s={f"gun_{i}": [-34 * k, -6]}), K(t + 0.08, "io", s={f"gun_{i}": [-28 * k, 0]}), K(t + 0.26, "io", s={f"gun_{i}": [0, 0]})]
    def roar(i, t, k=1.0):
        g, m = f"gun_{i}", MUZ[i]
        return [cue("burst", t, g, m, size=170 * k), cue("light", t, g, m, size=700 * k, e="lightning", hard=2.6, **{"for": 0.2}), cue("arc", t + 0.01, g, m, to=[m[0] - 130, m[1] + 60], to_on=g), cue("smoke", t + 0.004, g, m, size=200 * k, way=[1, -0.05], go=220, col="7f867f", **{"for": 1.9}), cue("splash", t, g, m, size=110, way=[1, 0.2]), cue("shake", t, size=5 * k), dict(send("hurl", g, m, 0.13, col="33413a", n=1, high=8.0, big=1.3), **{"with": t + 0.06})]
    # wet powder and green brass. They ought not to fire
    s.move("Broadside", "broadside", 2.6, bang(4, 0.36) + bang(2, 0.42) + bang(3, 0.48) + bang(1, 0.545) + [K(0.20, "io", b=P(1.2, -0.8, sailor_2=4, sailor_3=5)), K(0.34, "lin", b=P(1.4, -1, sailor_2=5, sailor_3=6)), K(0.41, "snap", b=P(-2.6, 0)), K(0.46, "snap", b=P(-1.4, -2.4, sailor_2=-7, sailor_3=-8)), K(0.52, "snap", b=P(-3.4, -1.2)), K(0.59, "snap", b=P(-1.6, -3.4, sailor_1=-8)), K(0.74, "io", b=P(1.4, 1.2, sailor_1=2)), K(0.97, "io", b=Z, s=O)],
        [cue("sparks", 0.20, "gun_4", (190, 455), till=0.34, every=0.03, n=2), cue("sparks", 0.24, "gun_2", (600, 465), till=0.40, every=0.03, n=2)] + roar(4, 0.36) + roar(2, 0.42) + roar(3, 0.48) + roar(1, 0.545) + [surf(0.44, -120), surf(0.56, 160), cue("arc", 0.61, "foe", (-40, -160), to=[30, -20], to_on="foe"), cue("shake", 0.55, size=9, **{"for": 0.5})], impact=0.605, fx="quake", big=True, top=0.20)
    # one of them has a boat-hook, and has picked you out
    s.move("Drag Aboard", "drag", 2.3, [K(0.16, "io", b=P(-1, 0.6, sailor_3=-7, sailor_3_arm=-14)), K(0.32, "io", b=P(-2, 1, sailor_3=-12, sailor_3_arm=-26)), K(0.40, "lin", b=P(-2, 1, sailor_3=-13, sailor_3_arm=-28)), K(0.47, "snap", b=P(3, -1, sailor_3=12, sailor_3_arm=16)), K(0.60, "lin", b=P(3, -1, sailor_3=12, sailor_3_arm=14)), K(0.70, "snap", b=P(-4, 2, sailor_3=-14, sailor_3_arm=-16)), K(0.84, "io", b=P(1, 0, sailor_3=2, sailor_3_arm=3)), K(0.97, "io", b=Z, s=O)],
        [cue("send", 0.455, "sailor_3_arm", HOOK, what="tether", of="chain", last=True, high=170.0, hold=0.42, home=0.32, hard=1.2, **{"for": 0.26}), cue("splash", 0.58, "foe", (0, -60), size=170), cue("sparks", 0.575, "foe", (0, -80), n=10), cue("splash", 0.70, "foe", (0, -20), size=260, way=[1, -0.6]), surf(0.47, -200), surf(0.71, 200, 360), cue("shake", 0.70, size=6), wood(0.70, "hull_fore", (300, 380))], impact=0.575, fx="crush", edge={"bone": "none"})
    ring = lambda t, a=26, n=5, gap=0.05: [K(round(t + gap * i, 3), "io", b=dict(bell=round((a if i % 2 == 0 else -a) * 0.86 ** i, 1))) for i in range(n)]
    # the bell, and they come up from wherever they were lying
    s.move("Crew to the Rail", "crew", 2.5, ring(0.14, 28, 8) + [K(0.24, "io", b=P(1, -1, sailor_1=9, sailor_2=10, sailor_3=8, sailor_2_arm=6), s={c: [0, 14] for c in CREW[:3]}), K(0.42, "snap", b=P(1.4, -1, sailor_1=-8, sailor_1_arm=20), s={"sailor_1": [0, -14]}), K(0.47, "snap", b=dict(sailor_2=-9, sailor_2_arm=-12), s={"sailor_2": [0, -16]}), K(0.52, "snap", b=dict(sailor_3=-9, sailor_3_arm=-14), s={"sailor_3": [0, -14]}), K(0.76, "lin", b=dict(sailor_1=-7, sailor_2=-8, sailor_3=-8)), K(0.97, "io", b=Z, s=O)],
        [cue("light", t, "bell", BELL, size=260, e="fire", hard=1.0, **{"for": 0.3}) for t in (0.14, 0.24, 0.34)] + [cue("shake", t, size=1.5) for t in (0.14, 0.24, 0.34)] + [surf(0.48, 420, 380, (0.3, -1)), cue("crown", 0.50, "floor", (420, 4), size=220), cue("drip", 0.40, "hull_fore", (300, 420), till=0.62, every=0.03, n=2, size=300)], impact=0.52, fx="buff", top=0.24)
    # she rolls, and the sea that was in her comes out
    s.move("Surf Over the Rail", "surf", 2.4, [K(0.20, "io", b=P(-2.5, 1)), K(0.36, "io", b=P(-4.5, 1.6), s={"hull_fore": [0, -12]}), K(0.44, "lin", b=P(-4.8, 1.6), s={"hull_fore": [0, -14]}), K(0.55, "in", b=P(6.5, -1, sailor_3=6), s={"hull_fore": [22, 14]}), K(0.60, "out", b=P(7.5, -1.4, sailor_3=8), s={"hull_fore": [26, 16]}), K(0.74, "io", b=P(3, 0.6, sailor_3=2), s={"hull_fore": [12, 6]}), K(0.97, "io", b=Z, s=O)],
        [surf(0.34, 0, 300, (-0.4, -1)), cue("splash", 0.53, "hull_fore", (90, 380), size=460, way=[1, 0.1]), cue("splash", 0.55, "hull_fore", (180, 360), size=520, way=[1, -0.2]), surf(0.56, 420, 520, (1, -0.8)), cue("drip", 0.52, "hull_fore", (200, 420), till=0.74, every=0.012, n=3, size=420), send("along", "floor", (400, 0), 0.22, of="water", hard=1.9), send("water", "hull_fore", (90, 380), 0.24, hard=1.3, high=70.0), cue("crown", 0.645, "foe", (0, 6), size=180), cue("shake", 0.56, size=7, **{"for": 0.5})], impact=0.64, fx="quake", top=0.36)
    # it was cast for a church and it is split to the lip. Four strokes; nobody has hold of the rope
    s.move("The Cracked Bell", "bell", 2.6, ring(0.12, 36, 12, 0.055) + [K(0.30, "io", b=P(1, 0.6)), K(0.50, "io", b=P(-1, -0.6)), K(0.70, "io", b=P(1, 0.5)), K(0.97, "io", b=Z, s=O)] + [K(round(0.17 + 0.11 * i, 3), "snap", b=dict(sailor_1=-4 - i, sailor_2=5 + i, sailor_3=-4 - i)) for i in range(4)],
        [q for i, t in enumerate((0.12, 0.23, 0.34, 0.45)) for q in (cue("shake", t, size=3 + i), cue("light", t, "bell", BELL, size=340 + 90 * i, e="fire", hard=1.4, **{"for": 0.3}), cue("chips", t, "bell", BELL, n=5, hard=0.8), cue("crown", t + 0.02, "floor", (240, 2), size=110 + 50 * i), wood(t, "hull_fore", (300, 400), 3))] + [send("gust", "bell", BELL, 0.34, of="cold", hard=1.5), send("gust", "bell", BELL, 0.40, of="cold", hard=1.0), cue("shards", 0.60, "foe", (0, -140), n=4, col="9a8b52", hard=0.6)], impact=0.59, fx="hex_all", top=0.12)
    # the front half of her has been trying to leave for years
    s.move("Aboard at Last", "aboard", 2.6, [K(0.16, "io", b=P(-2, 1.5), s={"hull_fore": [-10, 0]}), K(0.32, "io", b=P(-5, 2.4, sailor_3=-8), s={"hull_fore": [-26, -10], "hull_aft": [-6, 0]}), K(0.42, "lin", b=P(-5.4, 2.5, sailor_3=-9), s={"hull_fore": [-28, -12], "hull_aft": [-6, 0]}), K(0.52, "in", b=P(8, -2, sailor_3=12, sailor_2=9), s={"hull_fore": [96, 6], "hull_aft": [24, 0]}), K(0.55, "snap", b=P(10, -3, sailor_3=16, sailor_2=12), s={"hull_fore": [104, 16], "hull_aft": [28, 0]}), K(0.70, "lin", b=P(9, -2, sailor_3=12, sailor_2=8), s={"hull_fore": [100, 16], "hull_aft": [26, 0]}), K(0.96, "io", b=Z, s=O)],
        [wood(0.20, "hull_fore", (430, 520), 6), wood(0.34, "hull_fore", (430, 600), 9), surf(0.47, 300, 420, (1, -0.8)), surf(0.525, 480, 680, (1, -0.7)), cue("shards", 0.53, "hull_fore", (80, 480), n=34, col="6a5f52", hard=2.0), cue("smoke", 0.53, "hull_fore", (80, 560), size=280, col="8a857b"), cue("shake", 0.53, size=18, **{"for": 0.7}), send("hurl", "hull_fore", (60, 420), 0.17, col="6a5f52", n=9, high=50.0, big=1.6, long=2.6), send("along", "floor", (480, 0), 0.16, of="water", hard=1.8), cue("stamp", 0.61, "foe", (0, 0), size=420, n=14), cue("spurt", 0.61, "foe", (0, -60), size=160, way=[0.6, -0.8])], impact=0.605, fx="crush", big=True, edge={"bone": "none"})
    return s.d


def wind_seller():
    """Three knots in a cord: a breeze, a wind, and the one you do not untie. She has the hands of someone who has handled rope all her life, and she enjoys her work. The wind is the blow; she only lets it out.
    Rules here: a knot is worked, picked, and jerked; her hair and skirt go with the wind before anything else does. Fault to expect: the rope swinging about like a stick."""
    s = Ruler("wind_seller", auto_dyn=False, grips=[{"prop": "cord", "side": "f"}], dyn={"shawl_skirt": {"g": 0.4, "max": 14.0}})
    H = lambda t, h, at, turn=0, **k: M(s.to(dict(torso=t, head=h), "n", at, turn=turn), **k)
    Z = dict(torso=0, head=0, hair=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0, shawl_skirt=0, pelvis=0)
    KNOT, LIPS, TOP = (268, 420), (262, 250), (110, -380)
    def pick(t0, n, gap=0.045):
        """The fingers at the knot."""
        return [K(round(t0 + gap * i, 3), "io", b=H(-2 + (i % 2) * 1.5, 6 + (i % 2) * 3, (338 + (9 if i % 2 else -7), 456 + (8 if i % 2 else -6)), (7 if i % 2 else -5))) for i in range(n)]
    fibre = lambda t, n=5: cue("shards", t, "cord", KNOT, n=n, col="b59a62", hard=0.7)
    # the first knot blows away from the land
    s.move("Offshore Gust", "offshore", 2.0, pick(0.08, 6) + [K(0.38, "lin", b=H(-5, 8, (352, 440), -6, hair=-6)), K(0.46, "snap", b=H(8, -5, (300, 486), 14, hair=34)), K(0.72, "lin", b=H(7, -4, (302, 484), 12, hair=30)), K(0.96, "io", b=Z)] + [K(round(0.48 + 0.03 * i, 3), "lin", b=dict(hair=(38 if i % 2 else 29), shawl_skirt=(12 if i % 2 else 7))) for i in range(9)],
        [fibre(0.20, 3), fibre(0.45, 9), cue("dust", 0.46, "floor", (200, 0), size=420, col="aebcc0"), cue("steam", 0.455, "cord", KNOT, till=0.68, every=0.012, size=190, way=[1, 0.05], go=520, **{"for": 0.9}), send("gust", "cord", KNOT, 0.20, of="dust", hard=2.2, col="b9c6ca"), send("gust", "cord", KNOT, 0.24, of="steam", hard=2.0), cue("splash", 0.565, "foe", (0, -80), size=280, way=[1, -0.2]), cue("dust", 0.565, "foe", (40, 0), size=320, col="aebcc0"), cue("chips", 0.57, "foe", (0, -60), n=16, hard=1.4, way=[1, -0.3]), cue("shake", 0.56, size=4)], impact=0.56, fx="crush", edge={"bone": "none"})
    # and the same knot tied the other way
    s.move("Onshore Gust", "onshore", 2.1, pick(0.08, 6) + [K(0.38, "lin", b=H(7, 6, (296, 470), 8, hair=10)), K(0.46, "snap", b=H(-11, -6, (398, 440), -16, hair=-13)), K(0.72, "lin", b=H(-10, -5, (396, 440), -15, hair=-12)), K(0.96, "io", b=Z)] + [K(round(0.48 + 0.03 * i, 3), "lin", b=dict(hair=(-15 if i % 2 else -8), shawl_skirt=(-10 if i % 2 else -5))) for i in range(9)],
        [fibre(0.20, 3), fibre(0.45, 9), cue("steam", 0.47, "foe", (-120, -90), till=0.70, every=0.016, size=190, way=[-1, -0.03], go=620, **{"for": 0.9}), cue("dust", 0.50, "foe", (-60, 0), till=0.68, every=0.05, size=260, col="aebcc0"), cue("splash", 0.555, "foe", (0, -80), size=280, way=[-1, -0.2]), cue("chips", 0.56, "foe", (0, -60), n=16, hard=1.4, way=[-1, -0.3]), cue("send", 0.50, "cord", KNOT, what="gust", of="steam", last=True, hard=0.7, **{"for": 0.10}), cue("shake", 0.555, size=4)], impact=0.555, fx="crush", edge={"bone": "none"})
    # a gull's wing-bone, three notes
    s.move("Bird-Bone Whistle", "whistle", 2.3, [K(0.16, "io", b=H(2, 7, (300, 400), 0)), K(0.28, "io", b=H(-6, -8, (292, 330), 6)), K(0.36, "snap", b=H(-9, -13, (290, 318), 8, hair=6)), K(0.42, "io", b=H(-7, -9, (292, 326), 6)), K(0.47, "snap", b=H(-10, -15, (288, 312), 9, hair=8)), K(0.53, "io", b=H(-8, -10, (292, 324), 6)), K(0.58, "snap", b=H(-11, -17, (286, 306), 10, hair=10)), K(0.74, "lin", b=H(-11, -17, (286, 306), 10, hair=9)), K(0.96, "io", b=Z)],
        [cue("steam", t, "head", LIPS, till=t + 0.05, every=0.015, size=60, way=[1, -0.9], go=170) for t in (0.36, 0.47, 0.58)] + [cue("shards", 0.60 + 0.02 * i, "floor", (430, -330 - 40 * i), n=3, col="2e3338", hard=0.7) for i in range(4)] + [cue("dust", 0.60, "floor", (430, -40), size=260, col="aebcc0")], impact=0.60, fx="buff", top=0.28)
    # there is a good length of rope in it besides the wind
    s.move("Knotted Cord", "cord", 1.7, [K(0.14, "io", b=H(4, 4, (330, 470), 6)), K(0.34, "io", b=H(-12, 4, (430, 350), -34, hair=-5)), K(0.43, "lin", b=H(-13, 4, (438, 344), -38, hair=-6)), K(0.50, "snap", b=H(11, -5, (286, 460), 34, hair=16)), K(0.60, "lin", b=H(12, -5, (284, 470), 30, hair=10)), K(0.70, "io", b=H(-3, 2, (350, 456), -6)), K(0.95, "io", b=Z)],
        [cue("send", 0.49, "cord", (292, 940), what="tether", of="rope", high=90.0, hold=0.10, home=0.22, hard=1.3, **{"for": 0.09}), cue("sparks", 0.548, "foe", (0, -90), n=8), cue("spurt", 0.55, "foe", (0, -80), size=150, way=[0.9, -0.4]), cue("chips", 0.50, "cord", (292, 900), n=12, hard=1.0, way=[1, 0]), cue("shake", 0.55, size=6), fibre(0.548, 4)], impact=0.548, fx="melee", edge={"bone": "none"})
    # she points it out with the end of the rope, as you would to a buyer
    s.move("A Bolt on the Rank", "bolt", 2.1, pick(0.08, 4) + [K(0.34, "io", b=H(-8, -14, (330, 372), -10, hair=14)), K(0.46, "lin", b=H(-9, -16, (328, 366), -12, hair=22)), K(0.54, "snap", b=H(9, 3, (292, 490), 18, hair=30)), K(0.74, "lin", b=H(8, 3, (294, 488), 16, hair=18)), K(0.96, "io", b=Z)],
        [fibre(0.24, 5), cue("arc", 0.28, "cord", TOP, till=0.52, every=0.045, to=[120, 60], to_on="cord"), cue("light", 0.40, "foe", (0, -500), size=500, e="lightning", hard=1.0, **{"for": 0.3}), cue("arc", 0.565, "foe", (40, -760), to=[-10, -300], to_on="foe", hard=1.6), cue("arc", 0.57, "foe", (-10, -300), to=[0, -40], to_on="foe", hard=1.6), cue("arc", 0.585, "foe", (-30, -760), to=[0, -40], to_on="foe", hard=1.4), cue("light", 0.565, "foe", (0, -120), size=1300, e="lightning", hard=4.0, **{"for": 0.3}), cue("burst", 0.57, "foe", (0, -10), size=170), cue("stamp", 0.57, "foe", (0, 0), size=260, n=9), cue("smoke", 0.58, "foe", (0, -40), size=170), cue("shake", 0.57, size=11, **{"for": 0.4})], impact=0.57, fx="pierce", edge={"bone": "none"}, big=True)
    # not that one. She uses her teeth
    s.move("The Third Knot", "third", 2.9, [K(0.12, "io", b=H(2, 9, (312, 390), 0))] + [K(round(0.18 + 0.05 * i, 3), "snap" if i % 2 else "io", b=H(-5 if i % 2 else 2, -6 if i % 2 else 10, (300 + (22 if i % 2 else 0), 330 + (14 if i % 2 else 0)), (-10 if i % 2 else 4), hair=(-6 if i % 2 else 2))) for i in range(6)] + [K(0.48, "lin", b=H(-6, -8, (326, 346), -10, hair=0)), K(0.54, "snap", b=H(-14, -20, (404, 300), -22, hair=44)), K(0.76, "lin", b=H(-13, -18, (400, 304), -20, hair=38)), K(0.97, "io", b=Z)] + [K(round(0.56 + 0.022 * i, 3), "lin", b=dict(hair=(48 if i % 2 else 34), shawl_skirt=(14 if i % 2 else 5))) for i in range(9)],
        [fibre(t, 4) for t in (0.23, 0.33, 0.43)] + [fibre(0.535, 14), cue("light", 0.535, "cord", KNOT, size=1300, e="lightning", hard=3.4, **{"for": 0.4}), cue("arc", 0.53, "cord", KNOT, till=0.70, every=0.03, to=[150, 60], to_on="cord"), cue("steam", 0.535, "cord", KNOT, till=0.74, every=0.007, size=240, way=[1, 0], go=640, **{"for": 0.9}), send("gust", "cord", KNOT, 0.22, of="dust", hard=2.6, col="b9c6ca"), send("along", "floor", (330, 0), 0.24, of="water", hard=1.4), cue("splash", 0.63, "foe", (0, -70), size=300, way=[1, -0.3])] + [cue("arc", t, "foe", (30 * x, -760), to=[8 * x, -30], to_on="foe", hard=1.4) for t, x in ((0.62, 1), (0.645, -1), (0.67, 0))] + [cue("shake", 0.54, size=9, **{"for": 1.1})], impact=0.625, fx="quake", big=True, top=0.18)
    return s.d


def hive_queen():
    """She hangs in the mouth of the spire with her head down and her sting over it. She does not fight; she lays, and is fed, and what is near her dies. The tail does the work, joint after joint like a rope with
    a stone at the end. Rules here: root of the tail first, tip last; six legs never all move. Fault to expect: wings that flap like a bird's."""
    s = Ruler("hive_queen", auto_dyn=False)
    T = lambda a, b, c, d, **k: dict(dict(abdomen_1=a, abdomen_2=b, abdomen_3=c, sting=d), **k)
    LEGS = ("leg_n1", "leg_n2", "leg_n3", "leg_f1", "leg_f2", "leg_f3")
    Z = dict(T(0, 0, 0, 0), body=0, head=0, wing_n=0, wing_f=0, mandible_n=0, mandible_f=0, antenna_n=0, antenna_f=0, **{l: 0 for l in LEGS})
    TIP, COMB = (62, 488), (806, 620)
    def whirr(t0, t1, a=9, gap=0.0125):
        return [K(round(t0 + gap * i, 4), "lin", b=dict(wing_n=(a if i % 2 else -a), wing_f=(-a if i % 2 else a))) for i in range(int((t1 - t0) / gap))] + [K(round(t1 + 0.03, 3), "io", b=dict(wing_n=0, wing_f=0))]
    legs = lambda t, a, e="io": [K(round(t + 0.012 * i, 3), e, b={l: (a if i % 2 else -a)}) for i, l in enumerate(LEGS)]
    jaws = lambda ts: [K(t, "snap", b=dict(mandible_n=(10 if i % 2 else -9), mandible_f=(-8 if i % 2 else 9))) for i, t in enumerate(ts)]
    wasps = lambda t, n=8, on="spire", at=(700, 500), **k: dict(send("hurl", on, at, 0.30, col="2a2433", n=n, high=60.0, big=0.8, **k), **{"with": t})
    # one note. The comb behind her takes it up
    s.move("Drone of the Hive", "drone", 2.6, whirr(0.10, 0.78) + legs(0.12, 5) + legs(0.70, 0) + [K(0.20, "io", b=T(-3, -4, 4, 5, head=-5, antenna_n=-10, antenna_f=8)), K(0.40, "io", b=T(2, 3, -4, -5, head=4, antenna_n=8, antenna_f=-9)), K(0.60, "io", b=T(-2, -3, 5, 5, head=-3, antenna_n=-7, antenna_f=7)), K(0.97, "io", b=Z)],
        [cue("shake", 0.14, size=2.5, **{"for": 2.0}), cue("dust", 0.24, "body", (760, 260), till=0.70, every=0.05, size=170, col="cfc8dc"), send("gust", "body", (700, 260), 0.46, of="spores", hard=1.6), send("gust", "body", (600, 420), 0.40, of="spores", hard=1.2), cue("chips", 0.30, "spire", (560, 300), till=0.66, every=0.05, n=4, hard=0.5, way=[0, 1])], impact=0.60, fx="hex_all")
    # the tail goes up and back out of the way of her own face; and it is over them, and in, and out
    s.move("Royal Sting", "royal", 1.9, whirr(0.34, 0.46) + legs(0.20, 6) + legs(0.52, -5, "snap") + legs(0.80, 0) + [K(0.16, "io", b=T(-5, -3, 5, 6, head=-3)), K(0.34, "io", b=T(-12, -8, 14, 14, head=-8, body=-3)), K(0.44, "lin", b=T(-13, -9, 16, 16, head=-8, body=-3)), K(0.48, "in", b=T(6, -4, 10, 14, head=2)), K(0.52, "snap", b=T(16, 12, -46, -30, head=6, body=4)), K(0.62, "lin", b=T(17, 13, -48, -32, head=6, body=4)), K(0.71, "io", b=T(-4, -4, 8, 10, head=-3)), K(0.96, "io", b=Z)],
        [cue("drip", 0.30, "sting", TIP, till=0.46, every=0.03, n=1, size=40, wet="venom"), cue("splash", 0.51, "sting", TIP, size=170, way=[1, 0], wet="venom"), cue("send", 0.505, "sting", TIP, what="venom", hard=1.4, high=10.0, **{"for": 0.09}), cue("send", 0.505, "sting", TIP, what="hurl", col="d8b56a", n=1, high=4.0, long=5.0, big=1.2, **{"for": 0.09}), cue("spurt", 0.565, "foe", (0, -90), size=200, way=[1, -0.2]), cue("splash", 0.565, "foe", (0, -80), size=210, wet="venom"), cue("fume", 0.58, "foe", (0, -60), size=170), cue("shake", 0.56, size=8)], impact=0.56, fx="pierce", edge={"bone": "none"}, big=True)
    # out of every hole at once
    s.move("The Colony Stings", "colony", 2.5, whirr(0.16, 0.70) + legs(0.14, 8) + legs(0.44, -9, "snap") + legs(0.80, 0) + [K(0.22, "io", b=T(-4, -4, 6, 6, head=-6)), K(0.38, "lin", b=T(-6, -5, 8, 8, head=-8)), K(0.46, "snap", b=T(5, 6, -16, -14, head=8, body=3)), K(0.72, "lin", b=T(5, 6, -14, -12, head=7, body=3)), K(0.97, "io", b=Z)] + jaws((0.46, 0.50, 0.54, 0.58)),
        [cue("smoke", 0.40, "spire", (700, 460), till=0.60, every=0.02, size=170, way=[1, -0.1], go=240, col="2a2433"), wasps(0.60, 14, long=1.6), wasps(0.63, 12, "spire", (560, 860), long=1.6), wasps(0.66, 10, "spire", (740, 240), long=1.6), cue("arc", 0.30, "body", (600, 240), till=0.60, every=0.05, to=[720, 520], to_on="body"), send("lightning", "body", (560, 470), 0.05, hard=0.9), cue("sparks", 0.62, "foe", (0, -90), n=12), cue("fume", 0.63, "foe", (0, -70), size=180), cue("shake", 0.60, size=5, **{"for": 0.4})], impact=0.60, fx="quake", top=0.22)
    # it goes down the tail, one, two, three; there is a small wet sound from the comb
    s.move("Eggs Hatch", "hatch", 2.6, [K(0.14, "io", b=T(5, 0, 0, 0, head=-4)), K(0.22, "io", b=T(-4, 7, 0, 0)), K(0.30, "io", b=T(2, -5, 9, 0)), K(0.38, "io", b=T(0, 2, -7, 12)), K(0.46, "io", b=T(0, 0, 3, -9)), K(0.54, "io", b=T(0, 0, 0, 3, head=9, body=3)), K(0.76, "lin", b=T(0, 0, 0, 0, head=9, body=3)), K(0.97, "io", b=Z)] + legs(0.40, 5) + legs(0.80, 0) + jaws((0.56, 0.61, 0.66, 0.71)),
        [cue("light", 0.36, "spire", COMB, size=420, e="fire", hard=1.6, **{"for": 1.0}), cue("shards", 0.46, "spire", COMB, n=8, col="d6cfae", hard=0.8), cue("splash", 0.50, "spire", COMB, size=150, wet="venom"), cue("shards", 0.52, "spire", COMB, n=12, col="d6cfae", hard=1.1), cue("smoke", 0.53, "spire", COMB, size=130, col="2a2433", way=[1, -0.3], go=170)], impact=0.53, fx="buff", top=0.22)
    # she nods at the one who thought they were out of it. Twice
    s.move("Swarm the Rear", "swarm", 2.3, whirr(0.14, 0.34) + whirr(0.44, 0.62) + [K(0.16, "io", b=T(-4, -4, 5, 5, head=-9, antenna_n=-12, antenna_f=-10)), K(0.29, "snap", b=T(4, 3, -8, -8, head=10, antenna_n=16, antenna_f=14, body=3)), K(0.42, "io", b=T(-3, -3, 4, 4, head=-7, antenna_n=-8, antenna_f=-8)), K(0.55, "snap", b=T(5, 4, -10, -10, head=12, antenna_n=18, antenna_f=16, body=4)), K(0.74, "lin", b=T(4, 3, -8, -8, head=10, antenna_n=15, antenna_f=13)), K(0.97, "io", b=Z)],
        [q for i, t in enumerate((0.42, 0.68)) for q in (wasps(t, 10 + 4 * i, last=True, long=1.6), wasps(t + 0.02, 8, "spire", (560, 860), last=True, long=1.6), cue("smoke", t - 0.14, "spire", (700, 460), size=170, way=[1, -0.2], go=240, col="2a2433"), cue("spurt", t, "foe", (0, -90), size=120 + 40 * i, way=[0.6, -0.6]), cue("smoke", t, "foe", (0, -80), size=150, col="2a2433"), cue("shake", t, size=4 + 2 * i))], impact=0.68, hits=[0.42, 0.68], fx="pierce", edge={"bone": "none"}, top=0.16)
    # they bring it to her and she takes it, bowing
    s.move("Royal Jelly", "jelly", 2.7, [K(0.16, "io", b=T(2, 2, -3, -4, head=-6, body=-2)), K(0.30, "io", b=T(3, 3, -5, -5, head=12, body=4, antenna_n=10, antenna_f=8)), K(0.72, "lin", b=T(4, 4, -6, -6, head=11, body=4)), K(0.84, "io", b=T(-3, -3, 4, 5, head=-8, body=-2)), K(0.97, "io", b=Z)] + jaws((0.34, 0.39, 0.44, 0.49, 0.54, 0.59, 0.64, 0.69)) + [K(t, "io", b=dict(abdomen_1=a)) for t, a in ((0.46, 6), (0.56, 1), (0.66, 7))],
        [cue("drip", 0.32, "head", (400, 750), till=0.70, every=0.04, n=1, size=60, wet="honey"), cue("light", 0.42, "head", (420, 740), size=460, e="fire", hard=1.6, **{"for": 0.8}), cue("light", 0.52, "abdomen_1", (540, 240), size=520, e="fire", hard=1.6, **{"for": 0.8}), cue("light", 0.60, "abdomen_2", (330, 60), size=520, e="fire", hard=1.6, **{"for": 0.8})], impact=0.54, fx="heal")
    # she holds it up as high as it will go, and waits, and the sky does what it does to anything that stands up out here
    s.move("The Rod Draws the Strike", "rod", 2.6, [K(0.16, "io", b=T(3, 3, -4, -4, head=4)), K(0.38, "io", b=T(-9, -16, -60, -50, head=8, body=-2)), K(0.50, "lin", b=T(-10, -17, -66, -56, head=9, body=-2)), K(0.54, "snap", b=T(-4, -10, -58, -48, head=-10, body=4)), K(0.60, "snap", b=T(-7, -14, -64, -54, head=-4, body=0)), K(0.72, "io", b=T(4, 4, -30, -24, head=4)), K(0.97, "io", b=Z)] + legs(0.53, 14, "snap") + legs(0.58, -10, "snap") + legs(0.78, 0) + whirr(0.53, 0.68, 14),
        [cue("arc", 0.34, "sting", TIP, till=0.52, every=0.04, to=[150, 330], to_on="sting"), cue("arc", 0.53, "sting", (62, -200), to=list(TIP), to_on="sting", hard=1.8), cue("arc", 0.54, "sting", (180, -200), to=list(TIP), to_on="sting", hard=1.6), cue("light", 0.53, "sting", TIP, size=1700, e="lightning", hard=4.0, **{"for": 0.35}), cue("arc", 0.55, "abdomen_3", (110, 250), till=0.68, every=0.02, to=[560, 260], to_on="abdomen_1"), cue("arc", 0.56, "body", (560, 280), till=0.70, every=0.025, to=[500, 640], to_on="body"), cue("shake", 0.53, size=13, **{"for": 0.5}), cue("send", 0.575, "body", (500, 520), what="lightning", hard=1.5, **{"for": 0.05}), cue("arc", 0.615, "foe", (40, -150), to=[-20, -10], to_on="foe"), cue("burst", 0.61, "foe", (0, -20), size=120)], impact=0.61, fx="quake", big=True)
    return s.d


def procession():
    """Twelve men, a float, a saint, and a hive that has moved into all three. They still keep step. The saint is wood and very heavy and only stands up because they are careful; when they are not, it goes. Rules
    here: feet first, then the float, then the saint, then the head and banner; the bearers stagger one after another. Fault to expect: a statue that bows like a person."""
    s = Ruler("procession", auto_dyn=False, dyn={"banner": {"g": 0.15, "max": 7.0}})
    N = [f"bearer_{i}" for i in range(1, 13)]
    ORDER = [6, 12, 5, 11, 4, 10, 3, 9, 2, 8, 1, 7]      # from the front of it to the back
    P = lambda f, sa, h=0, **k: dict(dict(float=f, saint=sa, saint_head=h), **k)
    Z, O = dict(P(0, 0, 0), banner=0, votives=0, **{b: 0 for b in N}), dict({b: [0, 0] for b in N}, float=[0, 0])
    def men(t, a, dy=0, step=0.006, e="io", alt=False):
        return [K(round(t + step * i, 3), e, b={f"bearer_{n}": (a if not alt or i % 2 else -a)}, s={f"bearer_{n}": [0, dy]}) for i, n in enumerate(ORDER)]
    HEAD, SPLIT, FOOT = (640, 230), (720, 560), (900, 1150)
    wax = lambda t, n=8: cue("shards", t, "float", (700, 1080), n=n, col="d8cba2", hard=0.8)
    comb = lambda t, n=10, at=SPLIT: cue("shards", t, "saint", at, n=n, col="b5aa8c", hard=1.0)
    buzz = lambda t, till, at=SPLIT, z=110: cue("smoke", t, "saint", at, till=till, every=0.04, size=z, way=[1, -0.2], go=130, col="2a2433", behind=True)
    # the front rank lets its knees go
    s.move("The Saint Tips", "tips", 2.3, men(0.10, 2) + [K(0.18, "io", b=P(-1.2, -3, -2))] + [K(0.34, "io", b=P(-2, -6, -5)), K(0.43, "lin", b=P(-2.2, -6.6, -5))] + [K(0.46 + 0.01 * i, "snap", b={f"bearer_{n}": 7}, s={f"bearer_{n}": [0, 16]}) for i, n in enumerate((6, 12, 5, 11))] + [K(0.545, "in", b=P(3.6, 19, 9, banner=8), s={"float": [10, 8]}), K(0.58, "out", b=P(4, 21, 14, banner=12), s={"float": [12, 10]}), K(0.68, "lin", b=P(3.8, 20, 10, banner=6), s={"float": [12, 9]}), K(0.86, "io", b=P(-0.8, -2, -3), s={"float": [0, 0]})] + men(0.80, 0) + [K(0.97, "io", b=Z, s=O)],
        [wax(0.36), wax(0.55, 14), comb(0.55, 16), cue("shards", 0.55, "saint", (540, 420), n=16, col="6d7f95", hard=1.2), send("hurl", "saint_head", (560, 180), 0.16, col="c9a24a", n=6, high=30.0, big=1.5), send("hurl", "saint", (560, 480), 0.16, col="b5aa8c", n=5, high=20.0, big=1.7), cue("stamp", 0.555, "floor", (400, 0), size=460, n=16), send("along", "floor", (440, 0), 0.16, of="dust", hard=1.5), cue("stamp", 0.625, "foe", (0, 0), size=360, n=12), cue("shake", 0.55, size=9), cue("shake", 0.625, size=12, **{"for": 0.4}), buzz(0.55, 0.72)], impact=0.625, fx="crush", big=True, edge={"bone": "none"}, top=0.34)
    # it is hollow. It opens a little further each time
    s.move("Through the Split", "split", 2.4, [K(round(0.10 + 0.045 * i, 3), "io", b=P(0, 1.4 * (1 if i % 2 else -1), 5 * (1 if i % 2 else -1))) for i in range(7)] + [K(0.46, "lin", b=P(0, -2, -9)), K(0.52, "snap", b=P(-0.6, -5, -20)), K(0.76, "lin", b=P(-0.6, -5, -19)), K(0.97, "io", b=Z, s=O)] + men(0.50, -3) + men(0.80, 0), [comb(0.24, 5), comb(0.36, 7), comb(0.52, 20), buzz(0.30, 0.50, SPLIT, 70), cue("smoke", 0.52, "saint", SPLIT, till=0.72, every=0.012, size=170, way=[1, -0.4], go=260, col="2a2433"), cue("splash", 0.52, "saint", SPLIT, size=170, wet="honey"), cue("light", 0.52, "saint", SPLIT, size=520, e="lightning", hard=1.4, **{"for": 0.6}), cue("shake", 0.52, size=4)], impact=0.54, fx="buff")
    # they were all touching when it struck, and they still are
    s.move("The Shared Burn", "burn", 2.6, men(0.14, 3, 6) + [K(0.30, "io", b=P(1, 2, 7))] + [K(round(0.34 + 0.02 * i, 3), "lin", b={f"bearer_{n}": (5 if (i + n) % 2 else -5) for n in ORDER}) for i in range(14)] + [K(0.44, "snap", b=P(-1, -3, -12)), K(0.52, "lin", b=P(-1.2, -3.4, -14)), K(0.58, "snap", b=P(1.6, 4, 6)), K(0.74, "lin", b=P(1.2, 3, 4)), K(0.97, "io", b=Z, s=O)] + men(0.66, 0),
        [cue("arc", round(0.20 + 0.022 * i, 3), "float", (1210 - 80 * i, 1190), to=[1130 - 80 * i, 1230], to_on="float") for i in range(12)] + [cue("arc", 0.46, "float", (340, 1180), to=[640, 900], to_on="float"), cue("arc", 0.49, "saint", (640, 900), to=[690, 520], to_on="saint"), cue("arc", 0.52, "saint", (690, 520), till=0.62, every=0.03, to=[680, 130], to_on="saint"), cue("light", 0.55, "saint", (700, 170), size=1300, e="lightning", hard=3.6, **{"for": 0.4}), cue("sparks", 0.55, "saint", (700, 170), n=30, hard=1.4), send("lightning", "saint", (680, 130), 0.06, hard=1.5), cue("burst", 0.605, "foe", (0, -40), size=120), cue("smoke", 0.60, "float", (700, 1180), till=0.76, every=0.03, size=140), cue("shake", 0.55, size=7, **{"for": 0.5})], impact=0.605, fx="quake", big=True, top=0.14)
    # left, right, and the third time he goes with it
    s.move("The Saint Swings", "swings", 2.6, men(0.12, -3) + men(0.28, 3) + men(0.42, -5) + men(0.545, 7, 8, 0.004, "snap") + men(0.76, 0) + [K(0.18, "io", b=P(1.2, 4, 3, banner=4)), K(0.32, "io", b=P(-1.8, -7, -5, banner=-6)), K(0.43, "io", b=P(-2.6, -11, -8, banner=-9)), K(0.47, "lin", b=P(-2.7, -11.4, -8, banner=-9)), K(0.565, "in", b=P(3, 16, 6, banner=14)), K(0.62, "out", b=P(3.8, 22, 14, banner=20)), K(0.74, "io", b=P(-1.6, -6, -6, banner=-6)), K(0.86, "io", b=P(0.6, 2, 2, banner=3)), K(0.97, "io", b=Z, s=O)],
        [wax(0.30, 5), wax(0.44, 6), wax(0.57, 14), comb(0.57, 18), send("hurl", "saint", (560, 330), 0.18, col="b5aa8c", n=9, high=26.0, big=1.6), send("gust", "saint", (560, 400), 0.18, of="dust", hard=1.7), cue("dust", 0.56, "floor", (380, 0), size=440), buzz(0.56, 0.74), cue("shake", 0.57, size=7), cue("stamp", 0.65, "foe", (0, 0), size=300, n=9)], impact=0.645, fx="crush", big=True, edge={"bone": "none"}, top=0.18)
    # sweet, and black, and full of legs
    def honey(name, clip_, dur, all_):
        k = 1.5 if all_ else 1.0
        s.move(name, clip_, dur, men(0.14, 2, 3) + men(0.44, 5 * k, 8, 0.004) + men(0.78, 0) + [K(0.20, "io", b=P(-0.8, -3, -4)), K(0.38, "lin", b=P(-1.4 * k, -5 * k, -6 * k)), K(0.50, "io", b=P(2.4 * k, 7 * k, 8 * k)), K(0.74, "lin", b=P(2.2 * k, 6.4 * k, 7 * k)), K(0.97, "io", b=Z, s=O)],
            [cue("drip", 0.22, "saint", (780, 640), till=0.72, every=0.03 / k, n=2, size=170, wet="honey"), cue("splash", 0.47, "saint", (760, 640), size=230 * k, way=[1, 0.5], wet="honey"), comb(0.47, 12), buzz(0.40, 0.72), cue("splash", 0.50, "float", FOOT, size=260 * k, way=[1, 0.3], wet="honey"), send("venom", "saint", (720, 600), 0.32, hard=1.2 * k, high=120.0)] + ([send("along", "floor", (430, 0), 0.44, of="water", wet="venom", hard=1.6), cue("drip", 0.42, "float", (640, 1150), till=0.74, every=0.012, n=3, size=900, wet="honey")] if all_ else []) + [cue("splash", 0.63, "foe", (0, -80), size=230, wet="venom"), cue("fume", 0.64, "foe", (0, -40), size=190), cue("smoke", 0.64, "foe", (0, -90), size=120, col="2a2433")], impact=0.625, fx="hex_all")
    honey("The Comb Spills", "spills", 2.2, False)
    honey("The Comb Pours", "pours", 2.8, True)
    # he has been going to since the storm. Nobody is holding him now
    s.move("The Saint Falls", "falls", 3.0, men(0.08, 4, 6) + men(0.22, -5, 0, 0.006, "io", True) + men(0.40, 6, 10, 0.006, "io", True) + [K(0.14, "io", b=P(1, 4, 3)), K(0.26, "io", b=P(-2, -7, -5)), K(0.38, "io", b=P(1, -2, -8)), K(0.46, "lin", b=P(1.2, -1, -10))] + [K(round(0.50 + 0.004 * i, 3), "snap", b={f"bearer_{n}": 12 - i}, s={f"bearer_{n}": [0, 34 - 2 * i]}) for i, n in enumerate(ORDER)] + [K(0.575, "in", b=P(6, 32, 8, banner=18), s={"float": [16, 26]}), K(0.60, "snap", b=P(7, 37, 22, banner=30), s={"float": [20, 32]}), K(0.64, "io", b=P(6.4, 35, 14, banner=22), s={"float": [18, 28]}), K(0.80, "lin", b=P(6.2, 34, 14, banner=20), s={"float": [18, 28]}), K(0.98, "io", b=Z, s=O)],
        [wax(0.28), wax(0.42), comb(0.40, 6), comb(0.59, 40), wax(0.59, 24), cue("shards", 0.59, "saint", (560, 520), n=34, col="6d7f95", hard=2.0), cue("shards", 0.59, "saint_head", HEAD, n=18, col="c9a24a", hard=1.8), cue("stamp", 0.59, "floor", (420, 0), size=1000, n=34, hard=1.7), cue("shake", 0.59, size=20, **{"for": 0.9}), cue("smoke", 0.59, "saint", SPLIT, till=0.78, every=0.012, size=230, way=[1, -0.5], go=300, col="2a2433"), send("along", "floor", (520, 0), 0.19, of="dust", hard=2.2), send("hurl", "saint", (560, 360), 0.19, col="b5aa8c", n=14, high=90.0, big=1.8), cue("splash", 0.59, "saint", SPLIT, size=420, wet="honey", way=[1, -0.3]), cue("stamp", 0.655, "foe", (0, 0), size=420, n=12)], impact=0.65, fx="quake", big=True, top=0.26)
    return s.d


# ================================================================== the Shattered Plain and what is under the throne
def cicada_under_the_road():
    """It went down soft and it has come up hard. The husk is still in the road, with the paving on its back; what came out of it stands on top and has not finished unfolding. Two animals: the old one digs, the
    new one sings. Rules here: the husk moves like stone, the new one like something still wet; its song is the wings, shivering, not flapping. Fault to expect: both of them nodding together."""
    s = Ruler("cicada_under_the_road", auto_dyn=False, burrows=["foreleg_n", "foreleg_f", "shell"])
    P = lambda sh=0, ad=0, h=0, wn=0, wf=0, an=0, af=0, fn=0, ff=0, **k: dict(dict(shell=sh, adult=ad, adult_head=h, wing_n=wn, wing_f=wf, aleg_n=an, aleg_f=af, foreleg_n=fn, foreleg_f=ff), **k)
    Z, O = P(shell_lip=0), {b: [0, 0] for b in ("shell", "adult", "stones")}
    BEAK, WING, CLAW = (262, 590), (640, 620), (110, 1420)
    slab = lambda t, x=200, n=12, k=1.0: cue("shards", t, "floor", (x, -10), n=n, col="8d867a", hard=1.2 * k)
    def hum(t0, t1, a=5.0, gap=0.0125):
        return [K(round(t0 + gap * i, 4), "lin", b=dict(wing_n=(a if i % 2 else -a), wing_f=(-a * 0.8 if i % 2 else a * 0.8))) for i in range(int((t1 - t0) / gap))]
    # the old one still knows what the forelegs were for
    s.move("Spade Forelegs", "spade", 2.1, [K(0.16, "io", b=P(sh=-1, fn=-10, ff=-6, ad=2)), K(0.34, "io", b=P(sh=-3.4, fn=-38, ff=-30, ad=-3, h=-4)), K(0.43, "lin", b=P(sh=-3.6, fn=-41, ff=-33, ad=-3, h=-5)), K(0.53, "in", b=P(sh=2.6, fn=15, ff=10, ad=5, h=9)), K(0.57, "out", b=P(sh=3, fn=19, ff=14, ad=7, h=12)), K(0.68, "lin", b=P(sh=2.8, fn=18, ff=13, ad=5, h=8)), K(0.80, "snap", b=P(sh=-1, fn=-7, ff=-4, ad=-2, h=-2)), K(0.96, "io", b=Z, s=O)],
        [slab(0.20, 240, 6, 0.6), cue("stamp", 0.535, "floor", (470, 0), size=560, n=20), slab(0.535, 470, 26, 1.4), cue("shake", 0.535, size=11, **{"for": 0.5}), cue("sparks", 0.535, "foreleg_n", CLAW, n=20, way=[1, -0.7]), send("along", "floor", (520, 0), 0.15, of="dust", col="8d867a", hard=1.8), send("hurl", "foreleg_n", CLAW, 0.16, col="8d867a", n=7, high=44.0, big=1.7), cue("shards", 0.605, "foe", (0, -20), n=18, col="8d867a", hard=1.5), cue("spurt", 0.605, "foe", (0, -60), size=150, way=[0.5, -0.8])], impact=0.60, fx="crush", big=True, edge={"bone": "none"})
    # it puts its back into the road, and the road goes up, a slab at a time, away from it
    s.move("The Paving Heaves", "heaves", 2.4, [K(0.20, "io", b=P(sh=1.6, fn=8, ff=6), s={"shell": [0, 16], "stones": [0, 0]}), K(0.34, "lin", b=P(sh=1.8, fn=9, ff=7), s={"shell": [0, 20]}), K(0.46, "snap", b=P(sh=-3, fn=-12, ff=-9, ad=6, h=-6), s={"shell": [-6, -34], "stones": [10, -22]}), K(0.52, "io", b=P(sh=-2, fn=-10, ff=-8, ad=-4, h=4), s={"shell": [-4, -26], "stones": [6, -8]}), K(0.60, "in", b=P(sh=-1, fn=-4, ff=-2, ad=3), s={"shell": [0, -6], "stones": [2, 4]}), K(0.96, "io", b=Z, s=O)],
        [q for i in range(6) for q in (cue("stamp", 0.45 + 0.028 * i, "floor", (330 + 90 * i, 0), size=230 + 30 * i, n=8), slab(0.45 + 0.028 * i, 330 + 90 * i, 9, 1.1))] + [cue("arc", 0.40, "shell", (330, 1080), till=0.60, every=0.03, to=[560, 1330], to_on="shell"), cue("shake", 0.45, size=10, **{"for": 0.9}), send("along", "floor", (480, 0), 0.20, of="dust", col="8d867a", hard=1.8), cue("stamp", 0.615, "foe", (0, 0), size=420, n=16), cue("shards", 0.615, "foe", (0, -10), n=24, col="8d867a", hard=1.9), cue("arc", 0.62, "foe", (-50, -4), to=[20, -170], to_on="foe"), cue("arc", 0.64, "foe", (40, -4), to=[-10, -140], to_on="foe")], impact=0.615, fx="quake", big=True, top=0.20)
    # she draws down into it as far as she still fits
    s.move("The Shell Creaks", "creaks", 2.2, [K(0.12, "io", b=P(ad=-2, h=-5)), K(0.32, "io", b=P(sh=1, ad=6, h=16, wn=-14, wf=-10, an=20, af=16, fn=8, ff=7, shell_lip=-5), s={"adult": [0, 66]}), K(0.42, "io", b=P(sh=-1, ad=7, h=20, wn=-20, wf=-16, an=26, af=22, fn=11, ff=9, shell_lip=-8), s={"adult": [0, 84]}), K(0.75, "lin", b=P(sh=-0.6, ad=7, h=20, wn=-20, wf=-16, an=26, af=22, fn=11, ff=9, shell_lip=-8), s={"adult": [0, 84]}), K(0.97, "io", b=Z, s=O)],
        [cue("shards", t, "shell", (430, 1090), n=6, col="4a372c", hard=0.7) for t in (0.24, 0.31, 0.38)] + [cue("shake", 0.30, size=2.5, **{"for": 0.4}), slab(0.42, 0, 14, 0.7), cue("stamp", 0.42, "floor", (0, 0), size=520, n=10)], impact=0.42, fx="ward")
    # it starts so low that you look for a cart on the road
    s.move("The Song", "song", 2.9, hum(0.14, 0.40, 2.5) + hum(0.40, 0.76, 6.0) + [K(0.80, "io", b=dict(wing_n=0, wing_f=0)), K(0.16, "io", b=dict(adult=3, adult_head=8)), K(0.40, "io", b=dict(adult=-5, adult_head=-11, aleg_n=-12, aleg_f=-9)), K(0.76, "lin", b=dict(adult=-6, adult_head=-13, aleg_n=-15, aleg_f=-11)), K(0.97, "io", b=dict(adult=0, adult_head=0, aleg_n=0, aleg_f=0))] + [K(round(0.42 + 0.02 * i, 3), "lin", s={"adult": [0, -3 if i % 2 else 1]}) for i in range(17)] + [K(0.80, "io", s=O)],
        [cue("shake", 0.20, size=1.5, **{"for": 0.9}), cue("shake", 0.42, size=4.5, **{"for": 1.4}), cue("arc", 0.34, "adult", (560, 700), till=0.70, every=0.045, to=[620, 1000], to_on="adult"), send("gust", "wing_n", WING, 0.42, of="spores", hard=1.8), send("gust", "wing_n", (640, 820), 0.36, of="fume", hard=1.2), cue("shards", 0.44, "floor", (200, -8), till=0.72, every=0.04, n=4, col="8d867a", hard=0.6), cue("chips", 0.60, "foe", (0, -120), n=8, hard=0.7), cue("arc", 0.63, "foe", (-20, -150), to=[10, -20], to_on="foe")], impact=0.62, fx="hex_all", top=0.16)
    # it folds in the middle, all the way; there is a needle in the face and you had not noticed
    s.move("Venom Beak", "beak", 1.9, [K(0.16, "io", b=P(ad=-4, h=-5, an=-8, af=-6)), K(0.35, "io", b=P(ad=-11, h=-14, wn=10, wf=8, an=-18, af=-15)), K(0.43, "lin", b=P(ad=-12, h=-15, wn=11, wf=9, an=-20, af=-17)), K(0.51, "in", b=P(sh=1.4, ad=24, h=4, wn=-16, wf=-12, an=22, af=18, fn=4)), K(0.545, "snap", b=P(sh=1.6, ad=28, h=-6, wn=-20, wf=-15, an=26, af=22, fn=5)), K(0.64, "lin", b=P(sh=1.4, ad=27, h=-5, wn=-18, wf=-14, an=25, af=21, fn=5)), K(0.76, "io", b=P(ad=-3, h=4)), K(0.96, "io", b=Z, s=O)],
        [cue("drip", 0.26, "adult_head", BEAK, till=0.44, every=0.03, n=1, size=40, wet="venom"), cue("send", 0.51, "adult_head", BEAK, what="venom", hard=1.5, high=8.0, **{"for": 0.08}), cue("send", 0.51, "adult_head", BEAK, what="hurl", col="cfd6a0", n=1, long=6.0, high=3.0, big=1.0, **{"for": 0.08}), cue("splash", 0.555, "foe", (0, -90), size=210, wet="venom"), cue("spurt", 0.555, "foe", (0, -90), size=150, way=[1, -0.2]), cue("fume", 0.57, "foe", (0, -60), size=160), cue("shake", 0.55, size=7)], impact=0.55, fx="pierce", big=True, edge={"bone": "none"})
    # one note, for one of you
    s.move("The Shrill", "shrill", 1.9, [K(0.16, "io", b=P(ad=4, h=10, wn=-10, wf=-8)), K(0.36, "io", b=P(ad=-7, h=-15, wn=20, wf=16, an=-14, af=-10)), K(0.44, "lin", b=P(ad=-8, h=-16, wn=22, wf=18, an=-15, af=-11)), K(0.49, "snap", b=P(ad=8, h=9, wn=-6, wf=-5, an=8, af=6)), K(0.76, "io", b=P(ad=3, h=4)), K(0.96, "io", b=Z, s=O)] + hum(0.495, 0.68, 11.0, 0.01),
        [cue("light", 0.49, "wing_n", WING, size=900, e="lightning", hard=2.6, **{"for": 0.3})] + [cue("send", 0.485 + 0.02 * i, "wing_n", WING, what="gust", of="steam", hard=0.9, **{"for": 0.08}) for i in range(4)] + [cue("shake", 0.49, size=8, **{"for": 0.5}), cue("chips", 0.55, "foe", (0, -150), n=22, hard=1.7, spread=2.4), cue("sparks", 0.55, "foe", (0, -150), n=16), cue("dust", 0.55, "foe", size=300), cue("shards", 0.50, "shell", (560, 1080), n=10, col="4a372c", hard=0.9)], impact=0.55, fx="hex", edge={"bone": "none"}, big=True)
    return s.d


def shattered_god():
    """She held all six courses, once. The pieces still know where they go; they hang there, each a little late, and only being looked at holds them together. She has no weight and enormous gravity. Rules here:
    no piece moves with another, the head last; between the pieces it is dark, and the dark comes out. Fault to expect: a puppet on one string."""
    s = Ruler("shattered_god", auto_dyn=False, burrows=["mantle", "chips", "arm_n"])
    B = ("head", "chest", "nimbus", "arm_n", "hand_f", "mantle", "chips", "tooth", "lap")
    Z, O = {b: 0 for b in B}, {b: [0, 0] for b in B}
    S = lambda **k: {b: list(v) for b, v in k.items()}
    MOUTH, HEART, NECK = (452, 270), (450, 480), (500, 385)
    dark = lambda t, on, at, till=None, z=130, way=(0.2, 1), go=70: cue("smoke", t, on, at, till=till, every=0.03, size=z, way=way, go=go, col="17121f", behind=True) if till else cue("smoke", t, on, at, size=z, way=way, go=go, col="17121f")
    gold = lambda t, on, at, n=8, k=1.0: cue("shards", t, on, at, n=n, col="b98a34", hard=k)
    crack = lambda t, on, a, b, till=None: cue("arc", t, on, a, till=till, every=0.03, to=list(b), to_on=on) if till else cue("arc", t, on, a, to=list(b), to_on=on)
    # it has been filling up. She only leans her head and it runs over
    s.move("Void Seeps", "seeps", 2.4, [K(0.20, "io", b=dict(head=-3, nimbus=-3), s=S(head=(-4, -10), nimbus=(0, -8))), K(0.44, "io", b=dict(head=12, nimbus=5, chest=3), s=S(head=(20, 14), nimbus=(6, 4), chest=(4, 4))), K(0.74, "lin", b=dict(head=14, nimbus=6, chest=3), s=S(head=(24, 18), nimbus=(8, 6), chest=(4, 5))), K(0.97, "io", b=Z, s=O)],
        [dark(0.30, "head", MOUTH, 0.74, 150, (0.3, 1), 190), dark(0.34, "head", (420, 210), 0.72, 80, (0.1, 1), 150), dark(0.40, "chest", HEART, 0.74, 130, (0.3, 1), 160), cue("dust", 0.50, "floor", (180, 0), till=0.66, every=0.05, size=220, col="1c1626"), send("gust", "chest", HEART, 0.40, of="void", hard=1.6), cue("burst", 0.62, "foe", (0, -30), size=130, black=True), dark(0.63, "foe", (0, -20), None, 200, (0, -1), 60)], impact=0.62, fx="hex")
    # there was lightning in the hand that struck her, and it never went out
    s.move("The Burns", "burns", 2.1, [K(0.18, "io", b=dict(chest=-3, head=-4), s=S(chest=(-6, -6), head=(-6, -12))), K(0.36, "io", b=dict(chest=-5, head=-9, arm_n=-3), s=S(chest=(-12, -14), head=(-10, -26), hand_f=(0, -30), chips=(0, -14))), K(0.44, "lin", b=dict(chest=-5, head=-9, arm_n=-3), s=S(chest=(-12, -15), head=(-10, -28), hand_f=(0, -34), chips=(0, -16))), K(0.50, "snap", b=dict(chest=6, head=6, arm_n=2), s=S(chest=(18, -4), head=(16, -10), hand_f=(26, -10), chips=(14, 0))), K(0.70, "lin", b=dict(chest=5, head=5), s=S(chest=(15, -3), head=(14, -8), hand_f=(22, -8))), K(0.96, "io", b=Z, s=O)],
        [crack(0.14, "arm_n", (620, 700), (360, 720), 0.48), crack(0.20, "chest", (400, 560), (520, 420), 0.50), crack(0.26, "head", (560, 120), (460, 230), 0.50), cue("light", 0.49, "chest", HEART, size=1200, e="lightning", hard=3.4, **{"for": 0.35}), gold(0.49, "chest", HEART, 14, 1.4), send("lightning", "chest", HEART, 0.05, hard=1.6), cue("send", 0.545, "chest", HEART, what="lightning", hard=1.2, **{"for": 0.05}), cue("burst", 0.555, "foe", (0, -60), size=140), cue("smoke", 0.56, "foe", (0, -80), size=150), cue("shake", 0.55, size=9)], impact=0.55, fx="pierce", edge={"bone": "none"}, big=True)
    # she turns, the way you turn when somebody comes in, and for as long as that takes there is nothing holding the front of her on
    s.move("The Veil Slips", "veil", 2.4, [K(0.18, "io", s=S(mantle=(-10, 0), head=(0, -6))), K(0.40, "io", b=dict(mantle=-7, head=7, nimbus=-8), s=S(mantle=(-44, 26), head=(10, -10), chest=(8, 0), arm_n=(-10, 6))), K(0.50, "snap", b=dict(mantle=-10, head=10, nimbus=-14), s=S(mantle=(-60, 44), head=(18, -14), chest=(16, 2), arm_n=(-18, 12), nimbus=(-8, -10))), K(0.74, "lin", b=dict(mantle=-10, head=11, nimbus=-15), s=S(mantle=(-60, 46), head=(20, -14), chest=(16, 2), arm_n=(-18, 12), nimbus=(-8, -10))), K(0.97, "io", b=Z, s=O)],
        [gold(0.30, "mantle", (680, 560), 6, 0.6), dark(0.36, "mantle", (640, 620), 0.74, 200, (0.5, -0.3), 160), cue("light", 0.50, "mantle", (620, 560), size=1300, e="void", hard=2.6, **{"for": 0.9}), cue("send", 0.44, "chest", HEART, what="gust", of="void", last=True, hard=2.0, **{"for": 0.36}), cue("drawn", 0.52, "foe", (0, -110), till=0.72, every=0.03, size=140, n=10, hard=0.9), cue("shake", 0.50, size=3, **{"for": 0.8})], impact=0.62, fx="hex")
    # the hand goes up of its own accord, and over, quite slowly, open, palm down, as you would reach to touch a child's hair. It weighs what it always did
    s.move("An Open Hand Falls", "open_hand", 2.6, [K(0.14, "io", b=dict(hand_f=-14), s=S(hand_f=(0, -50), head=(-4, -6))), K(0.34, "io", b=dict(hand_f=-26, head=6), s=S(hand_f=(0, -330), head=(8, 4))), K(0.44, "lin", b=dict(hand_f=-28, head=8), s=S(hand_f=(0, -350), head=(10, 6))), K(0.535, "in", b=dict(hand_f=2, head=13), s=S(hand_f=(0, 0), head=(16, 14), chest=(6, 8))), K(0.555, "snap", b=dict(hand_f=6, head=14), s=S(hand_f=(0, 8), head=(16, 16), chest=(6, 9))), K(0.68, "lin", b=dict(hand_f=5, head=13), s=S(hand_f=(0, 6), head=(15, 14))), K(0.78, "io", b=dict(hand_f=-10), s=S(hand_f=(0, -170))), K(0.97, "io", b=Z, s=O)],
        [cue("carry", 0.12, "hand_f", (10, -96), there=0.36, stay=0.70, home=0.95), dark(0.10, "hand_f", (226, 610), 0.92, 60, (0, 1), 60), cue("light", 0.36, "foe", (0, -300), size=520, e="void", hard=1.6, **{"for": 0.4}), cue("dust", 0.46, "foe", size=240, col="1c1626"), cue("stamp", 0.545, "foe", (0, 0), size=640, n=24, hard=1.6), cue("shards", 0.545, "foe", (0, -110), n=20, col="b98a34", hard=1.6), cue("shake", 0.545, size=16, **{"for": 0.5})], impact=0.54, fx="crush", big=True, edge={"bone": "none"})
    # all the cracks at once, and she is mostly cracks
    s.move("The Burns Flare", "flare", 2.5, [K(0.20, "io", s=S(chest=(0, -6), head=(0, -14), nimbus=(0, -10))), K(0.42, "lin", b=dict(head=-6), s=S(chest=(0, -10), head=(0, -24), nimbus=(0, -16), hand_f=(0, -16), chips=(0, -10)))] + [K(round(0.44 + 0.02 * i, 3), "lin", s=S(chest=(3 if i % 2 else -3, -12), head=(-4 if i % 2 else 4, -26), arm_n=(3 if i % 2 else -3, 0), chips=(-6 if i % 2 else 6, -12))) for i in range(6)] + [K(0.57, "snap", b=dict(head=6, nimbus=16), s=S(chest=(8, -18), head=(8, -40), nimbus=(0, -46), hand_f=(20, -40), arm_n=(12, -6), mantle=(16, -6), chips=(0, -36))), K(0.74, "lin", b=dict(head=5, nimbus=18), s=S(chest=(7, -14), head=(7, -34), nimbus=(0, -40), hand_f=(16, -34), chips=(0, -30))), K(0.97, "io", b=Z, s=O)],
        [crack(0.12, "lap", (200, 760), (420, 900), 0.60), crack(0.18, "arm_n", (640, 620), (340, 720), 0.60), crack(0.24, "chest", (380, 600), (520, 430), 0.60), crack(0.30, "head", (590, 100), (450, 300), 0.60), crack(0.34, "nimbus", (240, 60), (720, 60), 0.60), cue("light", 0.565, "chest", HEART, size=1700, e="lightning", hard=4.0, **{"for": 0.4}), send("lightning", "chest", HEART, 0.05, hard=1.3), send("gust", "chest", HEART, 0.20, of="void", hard=1.6), cue("arc", 0.625, "foe", (-40, -170), to=[20, -10], to_on="foe"), cue("shake", 0.565, size=9, **{"for": 0.5})], impact=0.62, fx="quake", big=True, top=0.20)
    # she lets go
    OUT_ = S(chest=(-16, -34), head=(-20, -110), nimbus=(0, -150), arm_n=(90, 30), hand_f=(-90, -60), mantle=(110, -30), chips=(0, -110), tooth=(-60, -40), lap=(0, 14))
    s.move("Shattered", "shatter", 2.9, [K(0.18, "io", b=dict(head=7), s=S(head=(6, 10), chest=(3, 6), nimbus=(0, 8), hand_f=(20, 10), arm_n=(-8, 0), mantle=(-10, 0), chips=(0, 12))), K(0.42, "lin", b=dict(head=10), s=S(head=(10, 22), chest=(5, 12), nimbus=(0, 18), hand_f=(46, 22), arm_n=(-16, 0), mantle=(-22, 4), chips=(0, 26))), K(0.49, "snap", b=dict(head=-24, nimbus=34, chest=-9, arm_n=16, hand_f=-40, mantle=12, chips=22, tooth=50), s=OUT_), K(0.70, "lin", b=dict(head=-28, nimbus=42, chest=-10, arm_n=18, hand_f=-46, mantle=13, chips=27, tooth=70), s={b: [round(v[0] * 1.12), round(v[1] * 1.10)] for b, v in OUT_.items()}), K(0.82, "in", b={b: 0 for b in B}, s=S(chest=(2, 4), head=(3, 10), nimbus=(0, 8), arm_n=(-6, 0), hand_f=(8, 6), mantle=(-8, 2), chips=(0, 8), tooth=(0, 0), lap=(0, 0))), K(0.97, "io", b=Z, s=O)],
        [dark(0.20, "chest", HEART, 0.46, 150, (0, -0.2), 40), cue("drawn", 0.18, "chest", HEART, till=0.46, every=0.03, size=420, n=18, hard=1.4), cue("light", 0.48, "chest", HEART, size=1900, e="void", hard=4.2, **{"for": 0.7}), cue("burst", 0.485, "chest", HEART, size=190, black=True), gold(0.485, "chest", HEART, 44, 2.4), gold(0.49, "head", (540, 180), 24, 2.0), cue("shake", 0.485, size=18, **{"for": 0.8}), send("void", "chest", HEART, 0.14, hard=1.4), send("gust", "chest", HEART, 0.16, of="void", hard=2.4), send("hurl", "chest", HEART, 0.14, col="b98a34", n=9, high=40.0, big=1.7, long=1.8), crack(0.49, "chest", (400, 560), (560, 300), 0.70), cue("arc", 0.565, "foe", (-40, -160), to=[20, -10], to_on="foe"), cue("shake", 0.82, size=6), gold(0.82, "chest", HEART, 10, 0.7)], impact=0.56, fx="quake", big=True)
    return s.d


def wheel_of_thrones():
    """It carried the god's seat. It has eyes all round and they are all still looking for it. A thing this heavy starts badly and stops worse: it rocks back before it rolls, and it runs over the place and
    returns. Rules here: one mass; the inner wheel turns against the outer; the reins swing last. Fault to expect: a coin spinning."""
    s = Ruler("wheel_of_thrones", auto_dyn=False, burrows=["outer", "inner"], dyn={"traces": {"g": 0.4, "max": 9.0}})
    W = lambda a, i=0, o=0, **k: dict(dict(wheel=a, inner=i, outer=o), **k)
    P = lambda x, y=0, **k: dict({"wheel": [x, y]}, **k)
    Z, O = dict(W(0), hub_eye=0), dict(P(0), hub_eye=[0, 0])
    FOOT, HUB, TYRE = (330, 1385), (580, 650), (40, 1190)
    EYES = [(20, 380), (210, 100), (700, 170), (1130, 660), (1020, 1110), (660, 1350), (370, 1290)]
    grit = lambda t, x=100, n=12, k=1.0: cue("sparks", t, "floor", (x, -10), n=n, way=[-1, -0.6], hard=k)
    def look(ts, z=300): return [cue("light", t, "outer", EYES[i % 7], size=z, e="void", hard=1.8, **{"for": 0.4}) for i, t in enumerate(ts)]
    # back, and it comes on, and it does not stop at you; it stops on you
    s.move("The Rim Grinds", "grind", 2.1, [K(0.12, "io", b=W(1.2, -1), s=P(10)), K(0.32, "io", b=W(-5.4, 3), s=P(-74)), K(0.42, "lin", b=W(-5.9, 3), s=P(-80)), K(0.53, "in", b=W(11, -7), s=P(150))] + [K(round(0.55 + 0.02 * i, 3), "lin", b=W(11.6 + (0.8 if i % 2 else -0.6), -8 + (1.5 if i % 2 else 0)), s=P(152 + (5 if i % 2 else -3), -3 if i % 2 else 0)) for i in range(7)] + [K(0.84, "io", b=W(-1.6, 1), s=P(-14)), K(0.97, "io", b=Z, s=O)],
        [grit(0.26, 200, 8, 0.7), cue("dust", 0.46, "floor", (200, 0), size=420), cue("sparks", 0.535, "floor", (430, -14), till=0.68, every=0.012, n=9, way=[-1, -0.9], hard=1.5), cue("stamp", 0.535, "floor", (430, 0), size=460, n=16), cue("shake", 0.535, size=9, **{"for": 0.8}), send("along", "floor", (480, 0), 0.12, of="dust", hard=1.7), send("hurl", "floor", (450, -30), 0.12, col="8d867a", n=7, high=24.0, big=1.5), cue("sparks", 0.585, "foe", (0, -40), till=0.67, every=0.02, n=8, way=[1, -0.8], hard=1.2)], impact=0.58, fx="crush", big=True, edge={"bone": "none"})
    # one after another as they come round. It is only a glance, but there are nineteen of them
    s.move("The Eyes Roll Past", "eyes", 2.4, [K(0.14, "io", b=W(-2, 2), s=P(-24)), K(0.32, "io", b=W(5, -4), s=P(70)), K(0.50, "io", b=W(-4, 5), s=P(-50)), K(0.66, "io", b=W(3, -3), s=P(36)), K(0.82, "io", b=W(-1, 1), s=P(-10)), K(0.97, "io", b=Z, s=O)], look([0.14 + 0.055 * i for i in range(9)], 360) + [cue("arc", round(0.20 + 0.055 * i, 3), "outer", EYES[i % 7], to=list(EYES[(i + 1) % 7]), to_on="outer") for i in range(7)] + [send("lightning", "outer", EYES[0], 0.05, hard=0.9), cue("send", 0.52, "outer", EYES[1], what="lightning", hard=0.8, **{"for": 0.05}), cue("light", 0.60, "foe", (0, -120), size=360, e="void", hard=1.8, **{"for": 0.6}), grit(0.30, 260, 6, 0.6), grit(0.48, -160, 6, 0.6)], impact=0.60, fx="hex_all", top=0.14)
    # it takes up speed standing still, which it ought not to be able to do
    SP = [K(round(0.12 + 0.026 * i, 3), "lin", b=W((1.0 + 0.05 * i) * (1 if i % 2 else -1), (1.5 + 0.35 * i) * (-1 if i % 2 else 1), (0.5 + 0.06 * i) * (1 if i % 2 else -1)), s=P(0, -0.25 * i if i % 2 else 0)) for i in range(24)]
    s.move("Spinning Up", "spin", 2.4, SP + [K(0.97, "io", b=Z, s=O)], [cue("sparks", 0.20, "floor", (0, -10), till=0.76, every=0.022, n=5, way=[-1, -0.7], hard=0.9), cue("dust", 0.24, "floor", (-60, 0), till=0.74, every=0.07, size=300), cue("shake", 0.24, size=3, **{"for": 0.8}), cue("shake", 0.48, size=5.5, **{"for": 0.9}), cue("steam", 0.40, "wheel", (594, 60), till=0.74, every=0.04, size=160, way=[-0.9, -0.2], go=170)] + look([0.44, 0.52, 0.60, 0.68], 300), impact=0.56, fx="ward", top=0.14)
    # the lid in the middle of it is as wide as a door. What is behind it was not made to be looked at by you
    s.move("The Hub Eye Opens", "hub", 2.7, [K(0.18, "io", b=W(-2, 6), s=P(-20)), K(0.34, "io", b=W(-3.2, -4), s=P(-34)), K(0.42, "lin", b=W(-3.2, -4), s=dict(P(-34), hub_eye=[0, 2])), K(0.50, "snap", b=W(2, 3), s=dict(P(20), hub_eye=[0, -26])), K(0.74, "lin", b=W(2.2, 4), s=dict(P(22), hub_eye=[0, -28])), K(0.82, "in", s={"hub_eye": [0, 2]}), K(0.97, "io", b=Z, s=O)],
        look([0.14, 0.18, 0.22, 0.26, 0.30, 0.34, 0.38], 260) + [cue("drawn", 0.24, "hub_eye", HUB, till=0.47, every=0.03, size=460, n=18, hard=1.4), cue("light", 0.49, "hub_eye", HUB, size=1900, e="void", hard=4.0, **{"for": 0.8}), cue("burst", 0.495, "hub_eye", HUB, size=150, black=True), cue("smoke", 0.50, "hub_eye", HUB, till=0.74, every=0.02, size=170, way=[1, 0], go=300, col="17121f"), send("gust", "hub_eye", HUB, 0.22, of="void", hard=2.2), send("void", "hub_eye", HUB, 0.20, hard=1.2), cue("arc", 0.50, "hub_eye", HUB, till=0.72, every=0.03, to=[120, 760], to_on="wheel"), cue("shake", 0.495, size=9, **{"for": 0.7}), cue("arc", 0.63, "foe", (30, -170), to=[-10, -20], to_on="foe")], impact=0.62, fx="quake", big=True, top=0.34)
    # the iron came off the rim a long time ago and it has been wanting to straighten ever since
    s.move("Sprung Tyre", "tyre", 1.9, [K(0.18, "io", b=W(-3, 2), s=P(-30)), K(0.34, "io", b=W(-7, 4), s=P(-52)), K(0.44, "lin", b=W(-7.6, 4), s=P(-56))] + [K(round(0.36 + 0.013 * i, 4), "lin", b=dict(outer=(0.5 if i % 2 else -0.5))) for i in range(6)] + [K(0.50, "snap", b=W(8, -5), s=P(60)), K(0.60, "io", b=W(5, 2), s=P(44)), K(0.74, "io", b=W(-2, -1), s=P(-10)), K(0.96, "io", b=Z, s=O)],
        [cue("sparks", 0.34, "outer", TYRE, till=0.46, every=0.03, n=3), cue("send", 0.485, "outer", TYRE, what="tether", of="cane", high=60.0, hold=0.06, home=0.16, hard=1.5, **{"for": 0.09}), cue("sparks", 0.49, "outer", TYRE, n=26, way=[1, -0.4], hard=1.6), cue("sparks", 0.545, "foe", (0, -90), n=24, way=[1, -0.3], hard=1.4), cue("spurt", 0.55, "foe", (0, -90), size=170, way=[1, -0.2]), cue("shake", 0.545, size=9)], impact=0.545, fx="pierce", big=True, edge={"bone": "none"})
    # here. It was here all the time
    s.move("The Weight Is Found", "weight", 2.5, [K(0.16, "io", b=W(3, -2), s=P(20)), K(0.36, "io", b=W(-10, 6), s=P(-96, -70)), K(0.45, "lin", b=W(-11, 7), s=P(-104, -84)), K(0.545, "in", b=W(12, -8), s=P(170, 4)), K(0.565, "snap", b=W(14, -10), s=P(176, 10)), K(0.60, "io", b=W(13, -8), s=P(172, -10)), K(0.63, "in", b=W(13, -8), s=P(172, 4)), K(0.74, "lin", b=W(12, -7), s=P(166, 2)), K(0.88, "io", b=W(-2, 1), s=P(-12)), K(0.97, "io", b=Z, s=O)],
        look([0.10, 0.14, 0.18, 0.22, 0.26, 0.30, 0.34], 340) + [grit(0.34, -200, 14, 1.0), cue("stamp", 0.55, "floor", (430, 0), size=1000, n=36, hard=1.8), cue("sparks", 0.55, "floor", (430, -10), n=50, way=[0.6, -1], hard=2.0), cue("shake", 0.55, size=21, **{"for": 0.8}), send("along", "floor", (520, 0), 0.10, of="dust", hard=2.4), send("hurl", "floor", (470, -30), 0.10, col="8d867a", n=12, high=60.0, big=1.9), cue("stamp", 0.595, "foe", (0, 0), size=520, n=18), cue("spurt", 0.595, "foe", (0, -40), size=190, way=[0.4, -1])], impact=0.59, fx="crush", big=True, edge={"bone": "none"})
    return s.d


def fourfold_beast():
    """Four faces, one for each wind; the void has had three of them, and the lion does the talking for all. Bronze over nothing, chained to its slab. It does not get up. Rules here: the head is the whole of it and
    swings like a bell; a wing opens from the shoulder, then the elbow, then the tip; the lost faces do not move, things come out of them. Fault to expect: a dog."""
    s = Ruler("fourfold_beast", auto_dyn=False, dyn={"chain": {"g": 0.4, "max": 8.0}})
    P = lambda n=0, h=0, j=0, k=0, b=0, **q: dict(dict(neck=n, head=h, jaw=j, beak=k, body=b), **q)
    WG = lambda a, b, c, d=None, e=None, f=None: dict(wing_n_1=a, wing_n_2=b, wing_n_3=c, wing_f_1=a if d is None else d, wing_f_2=b if e is None else e, wing_f_3=c if f is None else f)
    Z = dict(P(), halo=0, tail=0, leg_ff_1=0, leg_ff_2=0, leg_ff_3=0, leg_fn_1=0, leg_fn_2=0, leg_fn_3=0, **WG(0, 0, 0)); O = {"halo": [0, 0], "head": [0, 0], "body": [0, 0]}
    LION, MAN, OX, EAGLE = (190, 450), (400, 370), (560, 330), (225, 590)
    bronze = lambda t, on, at, n=10, k=1.0: cue("shards", t, on, at, n=n, col="a67c2c", hard=k)
    dark = lambda t, at, till, z=130, w=(1, 0): cue("smoke", t, "head", at, till=till, every=0.02, size=z, way=w, go=280, col="17121f")
    def nod(ts, a=2.0): return [K(t, "lin", b=dict(head=(a if i % 2 else -a))) for i, t in enumerate(ts)]
    # in through the nose; the chest goes up; and the chain comes tight
    s.move("The Lion Roars", "lion", 2.2, [K(0.16, "io", b=P(3, 6, -4)), K(0.36, "io", b=P(-9, -12, -5, tail=8, **WG(-5, -4, -4)))] + [K(0.44, "lin", b=P(-10, -13, -5, tail=9, **WG(-6, -5, -5))), K(0.51, "snap", b=P(12, 5, 24, 8, 1, tail=-10, leg_ff_1=6, **WG(8, 6, 7)), s={"head": [22, 0]}), K(0.70, "lin", b=P(10, 4, 22, 6, 1, tail=-8, leg_ff_1=6, **WG(6, 5, 5)), s={"head": [18, 0]}), K(0.96, "io", b=Z, s=O)] + [K(round(0.53 + 0.02 * i, 3), "lin", b=dict(jaw=(26 if i % 2 else 20), halo=(3 if i % 2 else -3))) for i in range(8)],
        [cue("dust", 0.51, "floor", (300, 0), size=460), cue("steam", 0.50, "jaw", LION, till=0.70, every=0.01, size=190, way=[1, 0.05], go=480, **{"for": 0.9}), send("gust", "jaw", LION, 0.13, of="dust", hard=2.8), send("hurl", "head", LION, 0.12, col="a67c2c", n=6, high=16.0, big=1.5), cue("shake", 0.505, size=13, **{"for": 0.8}), bronze(0.51, "head", (330, 300), 14, 1.3), cue("shards", 0.51, "slab", (300, 900), n=14, col="8d867a", hard=1.0), cue("stamp", 0.57, "foe", (0, 0), size=380, n=14), cue("chips", 0.57, "foe", (0, -90), n=20, hard=1.7, way=[1, -0.2])], impact=0.57, fx="crush", big=True, edge={"bone": "none"})
    # it offers you the side where the man was. He used to do the forgiving
    s.move("Where the Man Was", "man", 2.2, [K(0.24, "io", b=P(-4, -9, 4)), K(0.44, "io", b=P(-7, -19, 8, halo=-6), s={"head": [-10, 0]}), K(0.74, "lin", b=P(-7, -20, 6, halo=-6), s={"head": [-10, 0]}), K(0.96, "io", b=Z, s=O)],
        [dark(0.34, MAN, 0.72, 90, (1, 0.05)), cue("light", 0.44, "head", MAN, size=700, e="void", hard=2.2, **{"for": 0.8}), cue("arc", 0.40, "head", (420, 290), till=0.66, every=0.04, to=[470, 470], to_on="head"), send("void", "head", MAN, 0.22, hard=1.0), send("lightning", "head", MAN, 0.05, hard=0.8), cue("burst", 0.60, "foe", (0, -90), size=130, black=True), cue("light", 0.60, "foe", (0, -140), size=340, e="void", hard=1.8, **{"for": 0.7})], impact=0.60, fx="hex")
    # head down, as it did to plough
    s.move("Where the Ox Was", "ox", 2.2, [K(0.18, "io", b=P(-4, -6, 0)), K(0.36, "io", b=P(13, 20, 4, b=1, leg_fn_1=-6)), K(0.45, "lin", b=P(14, 21, 4, b=1, leg_fn_1=-7)), K(0.52, "snap", b=P(3, -11, 6, b=-1, leg_fn_1=3)), K(0.70, "lin", b=P(2, -10, 5)), K(0.96, "io", b=Z, s=O)],
        [cue("steam", 0.32, "head", (170, 340), size=70, way=[1, 0.5], go=90), cue("steam", 0.42, "head", (170, 340), size=80, way=[1, 0.5], go=90), dark(0.46, OX, 0.72, 120, (1, -0.1)), cue("light", 0.52, "head", OX, size=800, e="void", hard=2.4, **{"for": 0.7}), send("gust", "head", OX, 0.20, of="void", hard=1.9), send("lightning", "head", OX, 0.05, hard=0.8), cue("shards", 0.44, "slab", (300, 900), n=8, col="8d867a", hard=0.8), cue("stamp", 0.60, "foe", (0, 0), size=250, n=8), cue("burst", 0.60, "foe", (0, -50), size=130, black=True)], impact=0.60, fx="hex", top=0.36)
    # the beak is still there. It opens; it was always the last one to speak
    s.move("Where the Eagle Was", "eagle", 2.2, [K(0.20, "io", b=P(-5, -7, 0, 0, **WG(-6, -5, -6)))] + [K(0.38, "lin", b=P(-7, -10, 0, 4, **WG(-9, -7, -8))), K(0.45, "snap", b=P(6, 2, 2, 26, **WG(10, 8, 9))), K(0.70, "lin", b=P(5, 2, 2, 24, **WG(8, 6, 7))), K(0.96, "io", b=Z, s=O)] + [K(round(0.47 + 0.018 * i, 3), "lin", b=dict(beak=(28 if i % 2 else 19))) for i in range(10)],
        [dark(0.44, EAGLE, 0.70, 80, (1, -0.05)), cue("light", 0.45, "beak", EAGLE, size=600, e="void", hard=2.4, **{"for": 0.6})] + [cue("send", 0.46 + 0.03 * i, "beak", EAGLE, what="gust", of="void", last=True, hard=0.8, **{"for": 0.22}) for i in range(3)] + [cue("send", 0.45, "wing_n_2", (820, 280), what="hurl", col="c08f35", n=7, last=True, high=140.0, long=2.6, big=1.2, **{"for": 0.26}), cue("send", 0.575, "beak", EAGLE, what="lightning", last=True, hard=0.8, **{"for": 0.05}), cue("burst", 0.60, "foe", (0, -110), size=130, black=True), cue("shake", 0.46, size=3.5, **{"for": 0.6})], impact=0.60, fx="hex", top=0.20)
    # what is left of the ring round its head goes out like a hoop on water
    s.move("Three Voids", "voids", 2.6, [K(0.22, "io", b=P(4, 8, 0, 0)), K(0.42, "lin", b=P(5, 10, 0, 0, halo=-10), s={"halo": [0, 10]}), K(0.50, "snap", b=P(-6, -12, 18, 22, halo=24, **WG(7, 5, 6)), s={"halo": [0, -26], "head": [0, -8]}), K(0.74, "lin", b=P(-6, -12, 16, 20, halo=34, **WG(6, 4, 5)), s={"halo": [0, -30], "head": [0, -8]}), K(0.97, "io", b=Z, s=O)],
        [cue("drawn", 0.20, "head", at, till=0.46, every=0.05, size=220, n=8, hard=1.0) for at in (MAN, OX, EAGLE)] + [dark(0.49, MAN, 0.72, 120), dark(0.50, OX, 0.72, 130, (1, -0.15)), dark(0.51, EAGLE, 0.72, 100, (1, 0.05)), cue("light", 0.49, "head", MAN, size=1700, e="void", hard=3.8, **{"for": 0.7}), send("void", "head", MAN, 0.26, hard=1.1), send("gust", "head", OX, 0.24, of="void", hard=1.8), send("gust", "head", EAGLE, 0.22, of="void", hard=1.4), cue("arc", 0.50, "halo", (120, 200), till=0.70, every=0.03, to=[680, 200], to_on="halo"), bronze(0.50, "halo", (400, 90), 12, 1.0), cue("shake", 0.50, size=8, **{"for": 0.6}), cue("arc", 0.625, "foe", (30, -170), to=[-10, -20], to_on="foe")], impact=0.62, fx="hex_all", big=True, top=0.22)
    # shoulder, elbow, tip; and every feather has an eye in it; and then it shuts them, hard, on the air
    s.move("Wings Full of Eyes", "wings", 2.6, [K(0.18, "io", b=P(2, 4, **WG(8, 5, 4)))] + [K(0.30, "io", b=dict(wing_n_1=-16, wing_f_1=-12)), K(0.35, "io", b=dict(wing_n_2=-18, wing_f_2=-14)), K(0.40, "io", b=P(-5, -8, 6, wing_n_3=-20, wing_f_3=-16)), K(0.47, "lin", b=P(-5, -8, 6, wing_n_3=-22, wing_f_3=-18)), K(0.54, "in", b=dict(P(8, 6, 14), wing_n_1=22, wing_f_1=16)), K(0.565, "in", b=dict(wing_n_2=20, wing_f_2=16)), K(0.59, "out", b=dict(wing_n_3=22, wing_f_3=18)), K(0.72, "io", b=dict(P(4, 3, 6), **WG(10, 8, 8))), K(0.97, "io", b=Z, s=O)],
        [cue("light", t, on, at, size=330, e="void", hard=2.0, **{"for": 0.5}) for t, on, at in ((0.32, "wing_n_1", (680, 560)), (0.36, "wing_n_2", (780, 420)), (0.39, "wing_n_2", (830, 270)), (0.42, "wing_n_3", (900, 110)), (0.44, "wing_f_2", (380, 160)))] + [cue("dust", 0.55, "floor", (240, 0), size=560), send("gust", "wing_n_2", (780, 380), 0.22, of="dust", hard=2.2), send("hurl", "wing_n_2", (820, 300), 0.24, col="c08f35", n=12, high=70.0, long=2.8, big=1.2), send("hurl", "wing_f_2", (420, 160), 0.22, col="c08f35", n=8, high=50.0, long=2.8, big=1.2), bronze(0.55, "wing_n_3", (900, 60), 14, 1.4), cue("shake", 0.55, size=8, **{"for": 0.5}), cue("chips", 0.645, "foe", (0, -90), n=14, hard=1.4, way=[1, 0])], impact=0.64, fx="quake", big=True, top=0.18)
    return s.d


def mire_mother():
    """The oldest of the drowned, and still growing. Only the head shows; nobody has asked after the rest. She has the manners of a grandmother and the appetite of a bog. Everything about her takes a long time
    except the mouth. Rules here: water first, then she; the lids are a beat behind whatever she feels; the lanterns swing plumb. Fault to expect: a head on a spring."""
    s = Ruler("mire_mother", auto_dyn=False, burrows=["head", "jaw"], dyn={"lantern_1": "hang", "lantern_2": "hang", "lantern_3": "hang", "noose_end": "hang"})
    R = lambda a: dict(reed_1=a * 0.8, reed_2=a, reed_3=a * 1.2, reed_4=a)
    P = lambda h=0, j=0, ln=0, reeds=0, **k: dict(dict(head=h, jaw=j), **dict(R(reeds), **k))
    Q = lambda x, y, lid=0: {"head": [x, max(y, -8)], "lid_n": [0, lid], "lid_f": [0, lid]}
    Z, O = dict(P(), hair=0), Q(0, 0)
    MOUTH, LAMPS = (230, 700), [("lantern_1", (85, 130)), ("lantern_2", (828, 220)), ("lantern_3", (239, -60))]
    ripple = lambda t, x=0, z=260: cue("crown", t, "floor", (x, -40), size=z)
    lamp = lambda t, z=340, h=1.4, f=0.8: [cue("light", t + 0.03 * i, on, at, size=z, e="fire", hard=h, **{"for": f}) for i, (on, at) in enumerate(LAMPS)]
    swamp = lambda t, x=0, z=300, w=(0.4, -1): cue("splash", t, "floor", (x, -60), size=z, way=w, wet="venom")
    # her cheeks fill. She was always sick after the wet years
    s.move("Poison Flood", "flood", 2.6, [K(0.16, "io", b=P(-2, -3, reeds=-3), s=Q(-6, -8)), K(0.30, "io", b=P(3, -5, reeds=3), s=Q(6, 8, 5)), K(0.42, "io", b=P(-4, -6, reeds=-6), s=Q(-10, -22, 9)), K(0.47, "lin", b=P(-4, -6, reeds=-6), s=Q(-10, -24, 9)), K(0.54, "snap", b=P(7, 26, reeds=9), s=Q(16, 4, -5)), K(0.74, "lin", b=P(5, 24, reeds=5), s=Q(12, 2, -5)), K(0.86, "io", b=P(-1, -2), s=Q(0, -4)), K(0.97, "io", b=Z, s=O)],
        [ripple(0.30, 200), swamp(0.44, -200, 220), cue("splash", 0.53, "jaw", MOUTH, size=420, way=[1, 0.4], wet="venom"), cue("splash", 0.56, "jaw", MOUTH, size=360, way=[1, 0.5], wet="venom"), cue("splash", 0.60, "jaw", MOUTH, size=320, way=[1, 0.6], wet="venom"), cue("drip", 0.53, "jaw", MOUTH, till=0.76, every=0.01, n=3, size=220, wet="venom"), cue("fume", 0.54, "jaw", MOUTH, till=0.74, every=0.03, size=170, way=[1, 0], go=200), send("along", "floor", (330, 0), 0.28, of="water", wet="venom", hard=2.0), cue("crown", 0.675, "foe", (0, 6), size=190, wet="venom"), cue("fume", 0.68, "foe", (0, -30), size=230), cue("shake", 0.54, size=6, **{"for": 0.6})], impact=0.67, fx="quake", big=True, top=0.30)
    # hush. The lamps go to and fro. You have been walking such a long time
    s.move("Bog Lullaby", "lullaby", 3.0, [K(0.16, "io", b=P(-4, 3, reeds=-7), s=Q(-8, 0, 6)), K(0.32, "io", b=P(4, 6, reeds=8), s=Q(8, 2, 14)), K(0.48, "io", b=P(-4, 3, reeds=-8), s=Q(-8, 3, 20)), K(0.64, "io", b=P(4, 6, reeds=8), s=Q(8, 4, 26)), K(0.80, "io", b=P(-2, 2, reeds=-4), s=Q(-3, 2, 24)), K(0.97, "io", b=Z, s=O)],
        lamp(0.14) + lamp(0.32, 420, 1.7) + lamp(0.50, 520, 2.0) + [cue("breath", 0.24, "jaw", MOUTH, till=0.70, every=0.04, size=140, way=[1, -0.1], go=120, **{"for": 1.8}), send("gust", "head", (240, 640), 0.60, of="spores", hard=1.5), send("gust", "jaw", MOUTH, 0.54, of="spores", hard=1.0), ripple(0.32, 100, 180), ripple(0.50, -60, 200)], impact=0.62, fx="hex_all")
    # she goes down till only the moss shows. A lantern bobs. She comes up under you with it open
    s.move("Gulp", "gulp", 2.4, [K(0.10, "io", b=P(-2, 2), s=Q(0, -8)), K(0.32, "io", b=P(3, -5, reeds=5), s=Q(-20, 62, 14)), K(0.42, "lin", b=P(3, -6, reeds=5), s=Q(-24, 66, 14)), K(0.50, "snap", b=P(-5, 30, reeds=-14), s=Q(70, -8, -8)), K(0.55, "in", b=P(6, -4, reeds=12), s=Q(110, 0, 12)), K(0.64, "snap", b=P(4, 6, reeds=5), s=Q(80, 0, 12)), K(0.70, "snap", b=P(5, -4), s=Q(66, 2, 12)), K(0.76, "snap", b=P(3, 5), s=Q(44, 2, 12)), K(0.82, "snap", b=P(3, -3), s=Q(24, 2, 10)), K(0.97, "io", b=Z, s=O)],
        [ripple(0.24, 100, 320), ripple(0.32, 160, 260), ripple(0.40, 300, 200), swamp(0.475, 260, 520, (1, -1)), swamp(0.48, -100, 380, (-0.3, -1)), cue("send", 0.475, "jaw", MOUTH, what="tether", of="tongue", high=20.0, hold=0.10, home=0.12, hard=1.5, **{"for": 0.08}), cue("splash", 0.55, "foe", (0, -60), size=380, way=[-1, -0.6], wet="venom"), cue("crown", 0.55, "foe", (0, 6), size=230), cue("spurt", 0.555, "foe", (0, -90), size=170, way=[-1, -0.3]), cue("shake", 0.55, size=15, **{"for": 0.5}), cue("drip", 0.56, "jaw", (240, 780), till=0.80, every=0.02, n=2, size=200, wet="blood"), swamp(0.56, 420, 420, (1, -0.7))], impact=0.55, fx="crush", big=True, edge={"bone": "none"})
    # there is hair of hers all through the fen
    s.move("Drowning Weed", "weed", 2.3, [K(0.20, "io", b=P(-3, 2, reeds=-4, hair=5), s=Q(-8, -4, -4)), K(0.38, "lin", b=P(-5, 3, reeds=-6, hair=7), s=Q(-12, -6, -5)), K(0.46, "snap", b=P(6, -3, reeds=8, hair=-9), s=Q(12, 4, 6)), K(0.60, "lin", b=P(6, -3, reeds=6, hair=-8), s=Q(12, 4, 8)), K(0.70, "snap", b=P(-7, 4, reeds=-9, hair=9), s=Q(-22, 0, 2)), K(0.84, "io", b=P(1, 0, reeds=2), s=Q(0, 0)), K(0.97, "io", b=Z, s=O)],
        [ripple(0.36, 300, 180), ripple(0.40, 420, 160), swamp(0.45, 260, 260), cue("send", 0.44, "floor", (300, -30), what="tether", of="weed", last=True, high=110.0, hold=0.42, home=0.34, hard=1.3, **{"for": 0.26}), cue("send", 0.46, "floor", (200, -20), what="tether", of="weed", last=True, high=50.0, hold=0.40, home=0.34, **{"for": 0.25}), cue("crown", 0.565, "foe", (0, 6), size=210, wet="venom"), cue("splash", 0.57, "foe", (0, -40), size=230, wet="venom"), cue("splash", 0.70, "foe", (0, -10), size=280, way=[1, -0.5], wet="venom"), cue("shake", 0.70, size=6)], impact=0.565, fx="crush", edge={"bone": "none"})
    # rings, pins, a child's shoe. She has no use for them; you might
    s.move("Spit the Offerings", "spit", 2.3, [K(0.14, "io", b=P(2, 5), s=Q(4, 2))] + [K(round(0.20 + 0.05 * i, 3), "snap", b=dict(jaw=(5 if i % 2 else -4)), s=Q(6 if i % 2 else 2, 2, 5)) for i in range(4)] + [K(0.42, "lin", b=P(-7, -6, reeds=-5), s=Q(-14, -14, 8)), K(0.49, "snap", b=P(9, 17, reeds=9), s=Q(18, 4, -4)), K(0.70, "lin", b=P(7, 12, reeds=5), s=Q(14, 3, -3)), K(0.97, "io", b=Z, s=O)],
        [cue("splash", 0.485, "jaw", MOUTH, size=260, way=[1, -0.1], wet="venom"), send("hurl", "jaw", MOUTH, 0.26, col="b59a4a", n=5, high=90.0, big=1.2), send("hurl", "jaw", MOUTH, 0.27, col="8a8f92", n=5, high=120.0, big=1.0), send("hurl", "jaw", MOUTH, 0.25, col="6b4a35", n=4, high=70.0, big=1.5), cue("shake", 0.485, size=4), cue("sparks", 0.625, "foe", (0, -70), n=8), cue("splash", 0.625, "foe", (0, -60), size=130, wet="venom")], impact=0.62, fx="hex_all", top=0.42)
    # as far as the lip. She watches you over the water, as she watches everyone
    s.move("Sink to the Chin", "sink", 2.4, [K(0.12, "io", b=P(-2, 2), s=Q(0, -8)), K(0.36, "io", b=P(2, -6, reeds=4), s=Q(0, 58, 6)), K(0.46, "io", b=P(1, -6, reeds=-3), s=Q(0, 64, 12)), K(0.76, "lin", b=P(1, -6, reeds=2), s=Q(0, 62, 10)), K(0.97, "io", b=Z, s=O)], [ripple(0.24 + 0.07 * i, 80 - 60 * i, 340 - 40 * i) for i in range(5)] + [swamp(0.28, 200, 200), swamp(0.30, -260, 200, (-0.4, -1)), cue("smoke", 0.36, "floor", (0, -60), till=0.70, every=0.04, size=200, col="8b9a86", go=30), cue("drip", 0.80, "head", (400, 500), till=0.92, every=0.02, n=2, size=420, wet="venom")], impact=0.40, fx="ward")
    # she says a name; there is a good deal of water in it. Something that had been a stump gets up
    s.move("Call a Daughter", "call", 2.5, [K(0.16, "io", b=P(-4, 3, reeds=-4), s=Q(-8, -6, -5)), K(0.28, "io", b=P(-5, 12, reeds=-5), s=Q(-10, -8, -6)), K(0.36, "io", b=P(-4, 2), s=Q(-8, -6, -3)), K(0.46, "io", b=P(-6, 16, reeds=-6), s=Q(-12, -10, -6)), K(0.76, "lin", b=P(-6, 13, reeds=-5), s=Q(-12, -10, -6)), K(0.97, "io", b=Z, s=O)], lamp(0.28, 300) + lamp(0.46, 460, 1.8) + [cue("breath", 0.28, "jaw", MOUTH, size=150, way=[1, 0], go=110), cue("breath", 0.46, "jaw", MOUTH, till=0.60, every=0.04, size=170, way=[1, 0], go=140), ripple(0.44, 420, 200), ripple(0.50, 420, 280), swamp(0.53, 420, 340, (0.2, -1)), cue("drip", 0.54, "floor", (420, -200), till=0.72, every=0.03, n=2, size=120, wet="venom")], impact=0.53, fx="buff", top=0.16)
    return s.d


# ================================================================== the Fen and the Garden
def stilt_hall():
    """The village went up into the moot-hall to wait, and the hall walked off with them. Eight legs that were driven to stand still; it goes like a cow in mud: one leg pulled, thought about, and put down. The
    people inside lean out and are still being neighbourly. Rules here: every foot not lifted stays where it is; the thatch and the lamp come after. Fault to expect: a house that hops."""
    import math
    s = Ruler("stilt_hall", auto_dyn=False, dyn={"lantern": "hang", "ladder": {"g": 0.3, "max": 8.0}, "traps": {"g": 0.4, "max": 8.0}, "punt": {"g": 0.0, "max": 3.0}})
    J = json.load(open(os.path.join(OUT, "..", "rigs_li", "stilt_hall.json"))); B = J["bones"]
    FEET = {}
    for i in range(1, 9):
        L = [l for l in J["layers"] if l["bone"] == f"pile_{i}_b"]
        x = sum(l["pos"][0] + l["size"][0] / 2 for l in L) / len(L)
        FEET[i] = (x, max(l["pos"][1] + l["size"][1] for l in L))
    def H(deg, x=0, y=0, lift=None, **k):
        """The hall leaned so far and moved so far (x toward them, y down), all its feet where they stood but those in `lift` {pile: (forward, up)}."""
        lift, hp = lift or {}, B["hall"]["pivot"]
        a = math.radians(-deg)
        def at(p): return (hp[0] - x + (p[0] - hp[0]) * math.cos(a) - (p[1] - hp[1]) * math.sin(a), hp[1] + y + (p[0] - hp[0]) * math.sin(a) + (p[1] - hp[1]) * math.cos(a))
        out = dict(hall=deg)
        for i in range(1, 9):
            h0, k0, f0 = B[f"pile_{i}_a"]["pivot"], B[f"pile_{i}_b"]["pivot"], FEET[i]
            fx, up = lift.get(i, (0, 0))
            h, f = at(h0), (f0[0] - fx, f0[1] - up)
            l1, l2 = math.dist(h0, k0), math.dist(k0, f0)
            d = min(max(math.dist(h, f), abs(l1 - l2) + 1), l1 + l2 - 0.5)
            side = math.copysign(1, (k0[0] - h0[0]) * (f0[1] - k0[1]) - (k0[1] - h0[1]) * (f0[0] - k0[0]))
            w = math.atan2(f[1] - h[1], f[0] - h[0])
            u = w - side * math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
            kn = (h[0] + l1 * math.cos(u), h[1] + l1 * math.sin(u))
            lo = math.atan2(f[1] - kn[1], f[0] - kn[0])
            wrap = lambda q: (q + math.pi) % (2 * math.pi) - math.pi
            du = wrap(u - math.atan2(k0[1] - h0[1], k0[0] - h0[0]) - a)
            dl = wrap(lo - math.atan2(f0[1] - k0[1], f0[0] - k0[0]) - a - du)
            out[f"pile_{i}_a"], out[f"pile_{i}_b"] = round(-math.degrees(du), 1), round(-math.degrees(dl), 1)
        return dict(b=dict(out, **k), s={"hall": [x, y]})
    Z = H(0)
    REST = dict(b=dict(Z["b"], folk=0, thatch=0), s={"hall": [0, 0], "folk": [0, 0]})
    DOOR = (60, 400)
    mere = lambda t, x=0, z=260, k="clear": [cue("crown", t, "floor", (x, -60), size=z, wet=k), cue("splash", t, "floor", (x, -60), size=z * 0.9, way=[0.5, -1])]
    straw = lambda t, n=8: cue("shards", t, "thatch", (420, 180), n=n, col="a08a4c", hard=0.5, way=[0, 1])
    # one leg comes up out of the mud with a noise, and hangs, dripping, over whoever it is
    s.move("Stamp the Pile", "stamp", 2.3, [K(0.14, "io", **H(1.5, 6, 14)), K(0.34, "io", **H(-3, -22, 10, {1: (70, 150)}, thatch=1)), K(0.44, "lin", **H(-3.4, -26, 10, {1: (84, 168)}, thatch=1)), K(0.535, "in", **H(4, 26, 24, {1: (120, -8)}, thatch=-1.5)), K(0.57, "out", **H(4.6, 30, 30, {1: (120, -10)}, thatch=-2)), K(0.70, "lin", **H(4, 26, 26, {1: (118, -8)}, thatch=0)), K(0.84, "io", **H(-1, -6, 6, {1: (50, 40)})), K(0.97, "io", **REST)],
        mere(0.22, 270, 160) + [cue("drip", 0.26, "pile_1_b", (200, 840), till=0.50, every=0.02, n=2, size=90), straw(0.36, 6), cue("stamp", 0.54, "floor", (390, -10), size=560, n=16)] + mere(0.54, 390, 420) + [send("along", "floor", (430, 0), 0.14, of="water", wet="venom", hard=1.6), cue("crown", 0.605, "foe", (0, 6), size=260, wet="venom"), cue("splash", 0.605, "foe", (0, -20), size=300, wet="venom", way=[0.6, -1]), cue("shake", 0.54, size=11, **{"for": 0.5}), straw(0.55, 14)], impact=0.60, fx="crush", big=True, edge={"bone": "none"})
    # come up, come up out of the wet
    s.move("The Household Reaches", "reach", 2.3, [K(0.18, "io", b=dict(H(-1, -10, 4)["b"], folk=4), s={"hall": [-10, 4], "folk": [-16, 4]}), K(0.36, "lin", b=dict(H(-2, -18, 4)["b"], folk=6), s={"hall": [-18, 4], "folk": [-22, 6]}), K(0.45, "snap", b=dict(H(4.5, 26, 20)["b"], folk=-6, thatch=-1), s={"hall": [26, 20], "folk": [58, -6]}), K(0.60, "lin", b=dict(H(4.5, 28, 22)["b"], folk=-6, thatch=-1), s={"hall": [28, 22], "folk": [60, -6]}), K(0.70, "snap", b=dict(H(-3, -22, 6)["b"], folk=9, thatch=1), s={"hall": [-22, 6], "folk": [-10, 4]}), K(0.84, "io", b=dict(H(0.6, 4, 2)["b"], folk=0, thatch=0), s={"hall": [4, 2], "folk": [4, 0]}), K(0.97, "io", **REST)],
        [cue("send", 0.44, "folk", DOOR, what="tether", of="rope", last=True, high=130.0, hold=0.42, home=0.32, hard=1.1, **{"for": 0.26}), cue("send", 0.46, "folk", (90, 470), what="tether", of="linen", last=True, high=60.0, hold=0.38, home=0.32, **{"for": 0.25}), straw(0.45, 8), straw(0.70, 8), cue("dust", 0.70, "foe", size=220), cue("splash", 0.70, "foe", (0, -10), size=170, way=[1, -0.5]), cue("shake", 0.70, size=4)] + mere(0.71, 260, 160), impact=0.565, fx="crush", edge={"bone": "none"})
    # a joint at a time it lets itself down till the sill is on the water
    s.move("Shift Weight", "shift", 2.4, [K(0.16, "io", **H(-2.4, -24, 12)), K(0.30, "io", **H(1.8, 14, 34)), K(0.42, "in", **H(-0.6, 0, 74, thatch=-1.5)), K(0.46, "out", **H(-0.4, 0, 66, thatch=1)), K(0.76, "lin", **H(-0.4, 0, 68)), K(0.88, "io", **H(0.8, 0, 14)), K(0.98, "io", **REST)],
        [straw(0.18, 5), straw(0.31, 6), straw(0.42, 16), cue("shards", 0.30, "hall", (480, 500), n=6, col="4d3a2c"), cue("shake", 0.42, size=7)] + mere(0.42, 200, 320) + mere(0.43, -200, 320) + [cue("smoke", 0.44, "floor", (0, -60), till=0.68, every=0.05, size=220, col="8b9a86", go=30)], impact=0.42, fx="ward")
    # the ladder is let down. Somebody is on the bottom rung before it has stopped
    s.move("Open the Doors", "open", 2.3, [K(0.20, "io", **H(1.5, 8, 14)), K(0.30, "io", b=dict(H(2.4, 14, 22)["b"], ladder=14, folk=3), s={"hall": [14, 22], "folk": [-8, 2], "ladder": [0, -40]}), K(0.38, "in", b=dict(H(3, 18, 28)["b"], ladder=-4, folk=-3), s={"hall": [18, 28], "folk": [36, -4], "ladder": [0, 12]}), K(0.46, "out", b=dict(H(3, 18, 26)["b"], ladder=0, folk=-3), s={"hall": [18, 26], "folk": [42, -4], "ladder": [0, 6]}), K(0.76, "lin", b=dict(H(2.6, 16, 24)["b"], ladder=0, folk=-2), s={"hall": [16, 24], "folk": [40, -4], "ladder": [0, 6]}), K(0.97, "io", b=dict(REST["b"], ladder=0), s=dict(REST["s"], ladder=[0, 0]))],
        [cue("light", 0.32, "lantern", (246, 356), size=520, e="fire", hard=1.8, **{"for": 1.4})] + mere(0.38, 310, 200) + mere(0.52, 330, 300) + [cue("drip", 0.54, "floor", (330, -160), till=0.70, every=0.03, n=2, size=100), cue("shake", 0.38, size=3), straw(0.38, 6)], impact=0.52, fx="buff", top=0.20)
    # all of them get hold of the one, by the clothes, by the hair. They mean it kindly
    s.move("Pulled Inside", "inside", 2.5, [K(0.16, "io", b=dict(H(-1, -8, 6)["b"], folk=5), s={"hall": [-8, 6], "folk": [-14, 4]}), K(0.34, "io", b=dict(H(6, 40, 48)["b"], folk=-4, thatch=-2), s={"hall": [40, 48], "folk": [40, 0]}), K(0.42, "lin", b=dict(H(6.4, 42, 50)["b"], folk=-5, thatch=-2), s={"hall": [42, 50], "folk": [46, 0]}), K(0.48, "snap", b=dict(H(7.5, 52, 56)["b"], folk=-9, thatch=-3), s={"hall": [52, 56], "folk": [74, -8]}), K(0.60, "lin", b=dict(H(7.5, 52, 56)["b"], folk=-9, thatch=-3), s={"hall": [52, 56], "folk": [74, -8]}), K(0.69, "snap", b=dict(H(-3, -14, 12)["b"], folk=8, thatch=2), s={"hall": [-14, 12], "folk": [-18, 6]}), K(0.76, "snap", b=dict(H(1.4, 4, 18)["b"], folk=-3, thatch=-1), s={"hall": [4, 18], "folk": [4, 0]}), K(0.97, "io", **REST)],
        [cue("send", 0.475 + 0.012 * i, "folk", at, what="tether", of=of, high=hi, hold=0.36, home=0.26, hard=1.0, **{"for": 0.15}) for i, (at, of, hi) in enumerate(((DOOR, "linen", 60.0), ((20, 390), "rope", 20.0), ((110, 470), "linen", 34.0)))] + [cue("spurt", 0.56, "foe", (0, -80), size=130, way=[-0.8, -0.4]), cue("spurt", 0.68, "foe", (0, -80), size=170, way=[-1, -0.3]), cue("shake", 0.69, size=6), straw(0.48, 10), straw(0.70, 14)] + mere(0.35, 300, 200) + mere(0.69, 280, 220), impact=0.56, fx="crush", big=True, edge={"bone": "none"}, top=0.34)
    # near, far, near; and with every foot the whole mere gets up and goes to look
    s.move("Wade the Mere", "wade", 2.9, [K(0.10, "io", **H(-2, -12, 8, {3: (30, 90), 5: (30, 80)})), K(0.18, "in", **H(2, 10, 18, {3: (60, 0), 5: (60, 0)}, thatch=-1)), K(0.28, "io", **H(-1.6, 14, 8, {1: (60, 100), 7: (50, 80), 3: (60, 0), 5: (60, 0)}, thatch=1)), K(0.36, "in", **H(2.4, 34, 20, {1: (80, 0), 7: (70, 0), 3: (60, 0), 5: (60, 0)}, thatch=-1)), K(0.46, "io", **H(-2, 40, 8, {2: (80, 120), 6: (60, 90), 8: (50, 60), 1: (80, 0), 7: (70, 0), 3: (60, 0), 5: (60, 0)}, thatch=1)), K(0.55, "in", **H(3.6, 70, 28, {2: (110, -6), 6: (90, 0), 8: (70, 0), 1: (80, 0), 7: (70, 0), 3: (60, 0), 5: (60, 0)}, thatch=-2)), K(0.72, "lin", **H(2.6, 64, 22, {2: (110, -6), 6: (90, 0), 8: (70, 0), 1: (80, 0), 7: (70, 0), 3: (60, 0), 5: (60, 0)})), K(0.86, "io", **H(-1, 20, 8, {2: (40, 40), 6: (40, 20), 8: (30, 0), 1: (30, 0), 7: (30, 0), 3: (20, 0), 5: (20, 0)})), K(0.98, "io", **REST)],
        mere(0.18, -120, 240) + mere(0.36, 240, 320) + mere(0.55, 170, 460) + mere(0.555, 400, 380) + [cue("shake", 0.18, size=4), cue("shake", 0.36, size=6), cue("shake", 0.55, size=11, **{"for": 0.6}), straw(0.37, 8), straw(0.56, 16), send("along", "floor", (440, 0), 0.22, of="water", wet="venom", hard=2.0), cue("crown", 0.65, "foe", (0, 6), size=210, wet="venom"), cue("splash", 0.65, "foe", (0, -30), size=230, wet="venom", way=[0.4, -1])], impact=0.645, fx="quake", big=True, top=0.10)
    return s.d


def old_heron():
    """It stands on one leg and is a reed. Then it is not a reed. Between the two there is nothing to see: that is the whole of it. What it has eaten can be seen from outside, moving. Rules here: stillness longer
    than you like, one blow with no beginning, and back to stillness; the crop swings after with somebody in it. Fault to expect: a heron that wags its head."""
    s = Ruler("old_heron", auto_dyn=False, dyn={"plumes": {"g": 0.3, "max": 9.0}, "net": {"g": 0.4, "max": 10.0}, "crest": {"g": 0.3, "max": 10.0}, "crop": {"g": 0.35, "max": 7.0}})
    N = lambda a, b, c, h, j=0, **k: dict(dict(neck_1=a, neck_2=b, neck_3=c, head=h, jaw=j), **k)
    Z = dict(N(0, 0, 0, 0), body=0, crop=0, wing=0)
    BILL, CROP = (40, 30), (320, 440)
    BACK, DRAWN = N(-15, 40, -30, -5), N(-19, 48, -36, -7)
    DOWN = N(38, -27, -6, 34)
    ring = lambda t, x=0, z=120: cue("crown", t, "floor", (x, 4), size=z)
    ST = dict(still=0.95, plant=True)
    # it does nothing. It does it extremely well
    s.move("Stand Still", "still", 2.4, [K(0.20, "io", b=N(-5, 10, -4, -4)), K(0.34, "io", b=N(-9, 19, -12, -3)), K(0.80, "lin", b=N(-9, 19, -12, -3)), K(0.98, "io", b=Z)], [ring(0.34, 40, 90), ring(0.46, 30, 130), ring(0.60, 20, 170), cue("smoke", 0.30, "floor", (0, -30), till=0.70, every=0.06, size=210, col="8b9a86", go=16), cue("light", 0.58, "head", (300, -10), size=240, e="fire", hard=1.2, **{"for": 0.5})], impact=0.40, fx="buff", **ST)
    # you see it standing there; and you see it standing there with your friend
    s.move("The Beak Falls", "falls", 2.0, [K(0.18, "io", b=dict(BACK, body=-2)), K(0.34, "io", b=dict(DRAWN, body=-3, wing=-4)), K(0.535, "lin", b=dict(DRAWN, body=-3, wing=-4)), K(0.565, "snap", b=dict(DOWN, body=5, wing=6), off=(30, 0)), K(0.60, "snap", b=dict(N(40, -28, -7, 37, 5), body=6, wing=6), off=(32, 0)), K(0.72, "lin", b=dict(N(40, -28, -7, 37, 3), body=6, wing=4), off=(30, 0)), K(0.84, "io", b=dict(N(6, 6, -6, 6), body=0), off=(8, 0)), K(0.97, "io", b=Z, off=(0, 0))],
        [ring(0.30, 40, 90), cue("stamp", 0.57, "foe", (0, 0), size=420, n=16), cue("spurt", 0.57, "foe", (0, -80), size=260, way=[0.3, -1]), cue("spurt", 0.575, "foe", (0, -40), size=190, way=[-0.8, -0.5]), cue("crown", 0.575, "foe", (0, 6), size=200), cue("shake", 0.57, size=15, **{"for": 0.4}), cue("shards", 0.57, "wing", (640, 260), n=9, col="8c9296", hard=0.7)], impact=0.567, fx="pierce", big=True, edge={"bone": "head"}, **ST)
    # it takes you by the middle, quite gently, turns you the right way round
    s.move("Lift to the Crop", "lift", 2.4, [K(0.20, "io", b=BACK), K(0.32, "lin", b=dict(BACK, jaw=0)), K(0.40, "snap", b=N(33, -22, -5, 30, 16), off=(22, 0)), K(0.45, "snap", b=N(35, -23, -5, 32, 2), off=(24, 0)), K(0.62, "io", b=N(-12, 30, -30, -26, 3), off=(4, 0)), K(0.68, "snap", b=N(-14, 32, -34, -38, 14), off=(0, 0)), K(0.73, "snap", b=N(-13, 30, -32, -30, 0)), K(0.80, "io", b=dict(N(-8, 18, -16, -10), crop=6)), K(0.88, "io", b=dict(N(-3, 6, -4, -2), crop=-4)), K(0.98, "io", b=Z)],
        [cue("splash", 0.445, "foe", (0, -80), size=190, wet="venom"), cue("dust", 0.45, "foe", size=200), cue("shake", 0.45, size=6), cue("drip", 0.48, "head", BILL, till=0.70, every=0.03, n=2, size=80, wet="venom"), cue("send", 0.45, "head", (120, 20), what="tether", of="tongue", high=8.0, hold=0.34, home=0.10, **{"for": 0.02}), cue("drip", 0.76, "crop", (320, 610), till=0.92, every=0.03, n=1, size=60, wet="venom")], impact=0.45, fx="crush", edge={"bone": "head"}, **ST)
    # and down. It has to do that three times, with a large one
    s.move("Gulp", "gulp", 2.5, [K(0.18, "io", b=dict(BACK, body=-2)), K(0.32, "lin", b=dict(BACK, body=-2)), K(0.39, "snap", b=dict(N(35, -24, -5, 32, 22), body=4), off=(26, 0)), K(0.43, "snap", b=dict(N(37, -25, -6, 34, -1), body=5), off=(28, 0)), K(0.56, "io", b=dict(N(-14, 34, -36, -34, 6), body=-3), off=(0, 0))] + [k for i, t in enumerate((0.61, 0.69, 0.77)) for k in (K(t, "snap", b=N(-17, 38, -40, -44, 17 - 4 * i)), K(t + 0.035, "snap", b=dict(N(-13, 32, -33, -31, 0), crop=8 if i % 2 else -7)))] + [K(0.98, "io", b=dict(Z))],
        [cue("spurt", 0.43, "foe", (0, -90), size=210, way=[-0.7, -0.8]), cue("splash", 0.43, "foe", (0, -80), size=190, wet="venom"), cue("shake", 0.43, size=9), cue("shake", 0.645, size=2), cue("shake", 0.725, size=2), cue("shake", 0.805, size=3), cue("drip", 0.46, "head", BILL, till=0.60, every=0.02, n=2, size=90, wet="blood"), cue("drip", 0.80, "crop", (320, 610), till=0.94, every=0.02, n=2, size=80, wet="venom"), cue("fume", 0.81, "crop", CROP, size=150)], impact=0.43, fx="crush", big=True, edge={"bone": "head"}, **ST)
    # it has been carrying them about for a long time. A seam goes
    s.move("The Crop Splits", "splits", 2.4, [K(0.14, "io", b=dict(N(-4, 10, -6, -6), crop=5)), K(0.24, "io", b=dict(N(-6, 13, -9, -8), crop=-7)), K(0.34, "io", b=dict(N(-8, 18, -14, -12), crop=9)), K(0.42, "lin", b=dict(N(-9, 20, -16, -14, 8), crop=10, body=-3)), K(0.50, "snap", b=dict(N(9, -4, 4, 10, 14), crop=-10, body=3), off=(18, 0)), K(0.74, "lin", b=dict(N(8, -4, 4, 9, 10), crop=-7, body=3), off=(16, 0)), K(0.97, "io", b=Z, off=(0, 0))],
        [cue("drip", 0.20, "crop", (320, 600), till=0.48, every=0.03, n=2, size=120, wet="venom"), cue("splash", 0.495, "crop", CROP, size=380, way=[1, 0.3], wet="venom"), cue("splash", 0.51, "crop", (300, 560), size=320, way=[1, 0.6], wet="venom"), cue("shards", 0.50, "crop", CROP, n=10, col="d8ceb0", hard=1.2), cue("fume", 0.50, "crop", CROP, till=0.72, every=0.025, size=190, way=[1, 0.1], go=220), send("along", "floor", (240, 0), 0.24, of="water", wet="venom", hard=1.4), send("venom", "crop", CROP, 0.26, hard=1.2, high=60.0), cue("crown", 0.62, "foe", (0, 6), size=170, wet="venom"), cue("shake", 0.50, size=4)], impact=0.615, fx="hex_all", still=0.95)
    # the second is for if the first was only a leaf
    s.move("Two Strikes", "two", 2.1, [K(0.16, "io", b=dict(BACK, body=-2)), K(0.33, "lin", b=dict(DRAWN, body=-3)), K(0.36, "snap", b=dict(DOWN, body=4), off=(26, 0)), K(0.43, "lin", b=dict(DOWN, body=4), off=(26, 0)), K(0.52, "snap", b=dict(DRAWN, body=-3), off=(0, 0)), K(0.60, "lin", b=dict(DRAWN, body=-3), off=(0, 0)), K(0.63, "snap", b=dict(N(42, -30, -8, 38), body=6), off=(34, 0)), K(0.74, "lin", b=dict(N(41, -29, -8, 37), body=6), off=(32, 0)), K(0.97, "io", b=Z, off=(0, 0))],
        [q for i, t in enumerate((0.362, 0.632)) for q in (cue("spurt", t, "foe", (0, -90 + 30 * i), size=150 + 50 * i, way=[0.6, -0.8]), cue("stamp", t, "foe", (0, 0), size=220 + 80 * i, n=8), cue("shake", t, size=6 + 3 * i))], impact=0.632, hits=[0.362, 0.632], fx="pierce", edge={"bone": "head"}, top=0.16, **ST)
    return s.d


def antlered_mother():
    """She was a stag. The garden has grown through her until it is hard to say which of them is standing. She is not angry; she sheds. She carries her head like something she has been asked to hold. Rules here: the
    antlers are heavy and arrive last; the hide has eyes; a hoof before every big thing. Fault to expect: a deer that nods."""
    s = Ruler("antlered_mother", auto_dyn=False, dyn={"tooth": "hang", "tail": {"g": 0.3, "max": 10.0}})
    P = lambda n=0, h=0, j=0, s1=0, s2=0, an=0, **k: dict(dict(neck=n, head=h, jaw=j, spine_1=s1, spine_2=s2, antler_n=an, antler_f=an * 0.8), **k)
    L = ("leg_fn_1", "leg_fn_2", "leg_fn_3", "leg_ff_1", "leg_ff_2", "leg_ff_3")
    Z = dict(P(), ear=0, tail=0, **{l: 0 for l in L})
    PAW, ANT, MAW, SIDE, HOOF = dict(leg_fn_1=-24, leg_fn_2=44, leg_fn_3=20), (150, 120), (110, 430), (600, 610), (330, 900)
    spores = lambda t, on, at, n=8: cue("chips", t, on, at, n=n, hard=0.6, spread=1.6)
    petal = lambda t, on, at, n=8, k=0.7: cue("shards", t, on, at, n=n, col="b58ab0", hard=k)
    def eyes(ts, z=240): return [cue("light", t, on, at, size=z, e="void", hard=1.6, **{"for": 0.5}) for t, (on, at) in zip(ts, [("head", (190, 380)), ("neck", (330, 500)), ("spine_2", (480, 600)), ("spine_1", (620, 640)), ("spine_1", (760, 620)), ("antler_n", (130, 90)), ("antler_f", (330, 70)), ("spine_2", (440, 560)), ("spine_1", (700, 480))])]
    # pawed once; head down till the points are level; and she does not stop at the points
    s.move("Gore", "gore", 1.9, [K(0.14, "io", b=dict(P(-6, 4), **PAW)), K(0.20, "in", b=dict(P(-4, 6), leg_fn_1=6, leg_fn_2=0, leg_fn_3=0)), K(0.36, "io", b=dict(P(13, 27, 0, -2, 2, -3), tail=10), off=(-22, 0)), K(0.44, "lin", b=dict(P(14, 29, 0, -2, 2, -3), tail=11, leg_fn_1=0), off=(-26, 0)), K(0.545, "in", b=dict(P(17, 40, 6, 3, 2, 4), tail=-14), off=(74, 0)), K(0.62, "out", b=dict(P(-4, 14, 8, -2, -3, 6), tail=-10), off=(70, 0)), K(0.72, "lin", b=dict(P(-5, 12, 6, -2, -3, 4)), off=(62, 0)), K(0.96, "io", b=Z, off=(0, 0))],
        [cue("stamp", 0.20, "floor", (190, 0), size=170, n=6), cue("dust", 0.47, "floor", (60, 0), size=260), cue("spurt", 0.548, "foe", (0, -90), size=220, way=[0.4, -1]), cue("spurt", 0.61, "foe", (0, -120), size=170, way=[-0.3, -1]), cue("shake", 0.548, size=9), petal(0.55, "antler_n", ANT, 14, 1.2)], impact=0.547, fx="pierce", big=True, edge={"bone": "none"}, plant=True, still=0.9)
    # what grows on her side opens. All the way along
    s.move("Blight Bloom", "bloom", 2.4, [K(0.18, "io", b=P(6, 10, 0, 1, 1, -2)), K(0.40, "io", b=P(-8, -14, 4, -2, -2, 3)), K(0.46, "lin", b=P(-8, -15, 4, -2, -2, 3)), K(0.52, "snap", b=dict(P(5, 6, 12, 2, 2, -3), tail=-12)), K(0.72, "lin", b=dict(P(4, 5, 10, 2, 2, -2), tail=-8)), K(0.97, "io", b=Z)],
        [petal(0.26, "spine_1", SIDE, 6), petal(0.36, "spine_1", SIDE, 8), petal(0.515, "spine_1", SIDE, 22, 1.5), petal(0.52, "spine_2", (470, 590), 18, 1.5), petal(0.53, "antler_n", ANT, 14, 1.2), cue("fume", 0.51, "spine_1", SIDE, till=0.70, every=0.02, size=210, way=[1, -0.3], go=260), send("gust", "spine_2", (470, 580), 0.30, of="spores", hard=2.0), send("hurl", "spine_1", SIDE, 0.32, col="c79ab8", n=10, high=110.0, big=1.0), send("along", "floor", (240, 0), 0.32, of="dust", col="6c6a3e", hard=0.9), cue("shake", 0.52, size=4), cue("fume", 0.64, "foe", (0, -40), size=200)], impact=0.635, fx="quake", still=0.95)
    # out through the nose, for as long as she has it
    s.move("Spore Exhalation", "exhale", 2.7, [K(0.30, "io", b=dict(P(-9, -13, -2, -3, -2, 4), ear=-10)), K(0.42, "lin", b=dict(P(-10, -14, -2, -3, -2, 4), ear=-10)), K(0.52, "io", b=dict(P(7, 9, 16, 1, 1, -3), ear=8)), K(0.76, "lin", b=dict(P(6, 7, 14, 1, 1, -2), ear=6)), K(0.97, "io", b=Z)],
        [cue("breath", 0.47, "jaw", MAW, till=0.76, every=0.012, size=170, way=[1, 0.25], go=320, col="a9a567", **{"for": 1.7}), send("gust", "jaw", MAW, 0.46, of="spores", hard=2.2), send("gust", "jaw", MAW, 0.42, of="fume", hard=1.2), spores(0.50, "jaw", MAW, 12), spores(0.64, "foe", (0, -120), 10)], impact=0.63, fx="hex_all", still=0.95)
    # she puts her nose down to the root of it, and what is dead round about thinks better of it
    s.move("Renewal", "renewal", 2.6, [K(0.14, "io", b=dict(P(-3, 2), **PAW)), K(0.20, "in", b=dict(P(0, 4), leg_fn_1=4, leg_fn_2=0, leg_fn_3=0)), K(0.40, "io", b=P(19, 20, 3, 2, 3, -4)), K(0.70, "lin", b=P(19, 18, 6, 2, 3, -4)), K(0.84, "io", b=P(-5, -7, 0, -1, -1, 2)), K(0.97, "io", b=Z)],
        [cue("stamp", 0.20, "floor", (190, 0), size=170, n=6), cue("light", 0.44, "floor", (330, -30), size=700, e="fire", hard=1.6, **{"for": 1.0}), petal(0.46, "floor", (330, -10), 10, 1.0), petal(0.54, "foe", (0, -20), 12, 1.0), petal(0.60, "foe", (0, -80), 12, 1.0), cue("light", 0.54, "foe", (0, -80), size=440, e="fire", hard=1.6, **{"for": 0.9}), cue("crown", 0.42, "floor", (330, 4), size=110, wet="honey")], impact=0.54, fx="heal", still=0.95)
    # there is one on you now, somewhere
    s.move("Hundred Eyes", "eyes", 2.6, [K(0.20, "io", b=dict(P(-3, -6, 0, 0, 0, 2), ear=-12)), K(0.36, "io", b=dict(P(-6, 8, 0, -1, -1, -2), ear=10)), K(0.50, "snap", b=dict(P(-7, -9, 0, -2, -2, 4), ear=-14)), K(0.76, "lin", b=dict(P(-7, -10, 0, -2, -2, 4), ear=-14)), K(0.97, "io", b=Z)] + [K(round(0.52 + 0.03 * i, 3), "lin", b=dict(ear=(-16 if i % 2 else -10), tail=(5 if i % 2 else -5))) for i in range(8)],
        eyes([0.16, 0.20, 0.24, 0.28, 0.32, 0.36, 0.40, 0.44, 0.48]) + eyes([0.52] * 9, 420) + [send("gust", "spine_2", (480, 600), 0.26, of="void", hard=1.2), cue("light", 0.60, "foe", (0, -130), size=300, e="void", hard=1.8, **{"for": 0.8}), cue("shake", 0.50, size=2.5, **{"for": 0.8})], impact=0.60, fx="hex_all", still=0.95, top=0.36)
    # twice with the hoof. They have been lying there with their hands folded
    s.move("Her Roots Rise", "roots", 2.5, [k for t in (0.16, 0.34) for k in (K(t - 0.06, "io", b=dict(P(-6, 2, 0, -1, -2), **PAW)), K(t, "in", b=dict(P(5, 8, 0, 1, 2), leg_fn_1=8, leg_fn_2=0, leg_fn_3=0)))] + [K(0.46, "io", b=dict(P(-10, -14, 10, -3, -3, 4), leg_fn_1=0)), K(0.76, "lin", b=P(-10, -15, 8, -3, -3, 4)), K(0.97, "io", b=Z)] + [K(round(0.40 + 0.035 * i, 3), "io", s={"roots": [0, -6 if i % 2 else 0]}) for i in range(9)] + [K(0.76, "io", s={"roots": [0, 0]})],
        [q for t in (0.16, 0.34) for q in (cue("stamp", t, "floor", (170, 0), size=260, n=9), cue("shake", t, size=4))] + [cue("shards", 0.42 + 0.03 * i, "floor", (400 - 30 * i, -6), n=8, col="3c2e2a", hard=1.2) for i in range(4)] + [cue("dust", 0.50, "floor", (400, 0), size=300), cue("breath", 0.46, "jaw", MAW, till=0.60, every=0.04, size=130, way=[1, -0.6], go=90)], impact=0.52, fx="buff", still=0.95, top=0.10)
    # and now all of it. There is hardly any of her left between
    s.move("The Fungus Blooms", "fungus", 2.9, [K(0.16, "io", b=P(4, 8, 0, 1, 1, -2))] + [K(round(0.22 + 0.035 * i, 3), "io", b=P((2 if i % 2 else -3) - 0.8 * i, (4 if i % 2 else -5) - i, i, (1.5 if i % 2 else -1.5), (-1.5 if i % 2 else 1.5), (3 if i % 2 else -3))) for i in range(7)] + [K(0.50, "lin", b=P(-13, -22, 12, -3, -4, 5)), K(0.56, "snap", b=dict(P(9, 6, 32, 3, 4, -8), tail=-18), off=(14, 0)), K(0.76, "lin", b=dict(P(8, 4, 28, 3, 4, -6), tail=-12), off=(12, 0)), K(0.97, "io", b=Z, off=(0, 0))],
        [petal(0.24 + 0.05 * i, on, at, 8, 0.9) for i, (on, at) in enumerate((("spine_1", SIDE), ("spine_2", (470, 590)), ("neck", (330, 520)), ("antler_f", (330, 80)), ("spine_1", (720, 480))))] + [petal(0.555, on, at, 24, 2.0) for on, at in (("spine_1", SIDE), ("spine_2", (470, 590)), ("antler_n", ANT), ("antler_f", (330, 80)))] + [cue("fume", 0.55, "spine_2", (470, 580), till=0.76, every=0.01, size=260, way=[1, -0.2], go=360), cue("breath", 0.55, "jaw", MAW, till=0.74, every=0.02, size=190, way=[1, 0.1], go=300, col="a9a567"), send("gust", "spine_2", (470, 580), 0.24, of="spores", hard=2.6), send("gust", "jaw", MAW, 0.22, of="fume", hard=1.8), send("hurl", "spine_1", SIDE, 0.24, col="c79ab8", n=16, high=130.0, big=1.2), cue("light", 0.555, "spine_2", (480, 600), size=1200, e="void", hard=2.4, **{"for": 0.7}), cue("shake", 0.555, size=9, **{"for": 0.6}), petal(0.65, "foe", (0, -60), 14, 1.2)], impact=0.645, fx="quake", big=True, still=0.95, top=0.16)
    return s.d


def lady_of_the_bower():
    """She lay down to wait for spring. Everything she does is done lying back, with one hand, with her eyes shut; the bower does the rest and means it. Rules here: wrist and fingers, never the shoulder; the roses
    move a moment before she does. Fault to expect: a lady who waves."""
    s = Ruler("lady_of_the_bower", auto_dyn=False, dyn={"hair": {"g": 0.3, "max": 7.0}})
    F = lambda t, h, at, **k: s.to(dict(torso=t, head=h), "f", at, **k)
    N = lambda pose, at, **k: s.to(pose, "n", at, **k)
    Z = dict(torso=0, head=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0, mirror=0, pelvis=0)
    PALM, LIPS, GLASS = (215, 330), (365, 340), (214, 800)
    ARCH = [(110, 500), (180, 200), (290, 90), (430, 40), (590, 80), (770, 200), (900, 480)]      # the roses, along the bower
    petal = lambda t, at, n=8, k=0.7, on="root": cue("shards", t, "floor", (480 - at[0], at[1] - 940), n=n, col="b0688a", hard=k, way=[0.3, 1])
    fall = lambda t0, t1: [petal(round(t0 + (t1 - t0) * i / 7, 3), ARCH[(i * 3) % 7], 5, 0.5) for i in range(7)]
    # the hand comes in to her mouth; a breath a sleeper might take
    s.move("A Sigh of Pollen", "sigh", 2.8, [K(0.24, "io", b=F(-4, -6, (290, 390))), K(0.40, "lin", b=F(-5, -7, (288, 388))), K(0.52, "io", b=M(F(4, 9, (236, 372)), hand_f=16)), K(0.76, "lin", b=M(F(4, 8, (232, 372)), hand_f=18)), K(0.97, "io", b=Z)],
        fall(0.14, 0.60) + [cue("breath", 0.46, "head", LIPS, till=0.74, every=0.014, size=140, way=[1, 0.02], go=300, col="c9b86a", **{"for": 1.8}), send("gust", "head", LIPS, 0.50, of="spores", hard=2.0), cue("chips", 0.48, "hand_f", PALM, till=0.70, every=0.03, n=3, hard=0.6, way=[1, -0.1]), cue("breath", 0.64, "foe", (0, -110), size=170, col="c9b86a")], impact=0.64, fx="hex_all")
    # she lifts the glass and looks at the two of you standing at the back, over her shoulder, in it
    s.move("The Sleeping Spore", "sleep", 2.5, [K(0.24, "io", b=N(dict(torso=-3, head=-4), (262, 560), turn=-20)), K(0.44, "io", b=N(dict(torso=-4, head=-8), (258, 500), turn=-34)), K(0.52, "snap", b=N(dict(torso=-4, head=-8), (254, 496), turn=-18)), K(0.76, "lin", b=N(dict(torso=-4, head=-8), (254, 498), turn=-18)), K(0.97, "io", b=Z)],
        [cue("light", 0.51, "mirror", GLASS, size=700, e="frost", hard=2.6, **{"for": 0.5}), cue("light", 0.60, "foe", (0, -140), size=380, e="frost", hard=2.0, **{"for": 0.7})] + fall(0.30, 0.64) + [send("gust", "mirror", GLASS, 0.30, of="spores", hard=1.6), cue("breath", 0.61, "foe", (0, -150), till=0.76, every=0.05, size=110, way=[0, -1], go=50, col="a7b48a")], impact=0.61, fx="hex")
    # one finger. The arch has been listening
    s.move("Rose Canes", "canes", 1.9, [K(0.20, "io", b=F(-4, -3, (300, 340))), K(0.40, "lin", b=F(-6, -4, (306, 332))), K(0.47, "snap", b=M(F(6, 6, (222, 420)), hand_f=26)), K(0.70, "lin", b=M(F(5, 5, (224, 418)), hand_f=22)), K(0.96, "io", b=Z)],
        [petal(0.30, ARCH[1], 6), petal(0.36, ARCH[0], 6), petal(0.46, ARCH[1], 16, 1.3), petal(0.46, ARCH[0], 14, 1.3)] + [cue("send", 0.46 + 0.012 * i, "floor", (480 - a[0], a[1] - 940), what="tether", of="cane", high=hi, hold=0.26, home=0.34, hard=1.1, **{"for": 0.10}) for i, (a, hi) in enumerate(((ARCH[0], 40.0), (ARCH[1], 90.0), (ARCH[2], 130.0)))] + [cue("spurt", 0.545, "foe", (0, -80), size=180, way=[0.8, -0.5]), cue("spurt", 0.565, "foe", (0, -40), size=130, way=[0.9, 0]), cue("shake", 0.545, size=7), cue("shards", 0.55, "foe", (0, -90), n=14, col="b0688a", hard=1.2)], impact=0.545, fx="crush", big=True, edge={"bone": "none"})
    # flat, the palm; what lies in it; and gone
    s.move("Blown Across the Palm", "palm", 2.4, [K(0.18, "io", b=M(F(-2, 2, (276, 420)), hand_f=8)), K(0.36, "io", b=M(F(-5, -9, (296, 380)), hand_f=30)), K(0.44, "lin", b=M(F(-6, -10, (296, 378)), hand_f=32)), K(0.51, "snap", b=M(F(5, 10, (252, 390)), hand_f=44)), K(0.72, "lin", b=M(F(4, 8, (250, 392)), hand_f=42)), K(0.97, "io", b=Z)],
        [cue("chips", 0.24, "hand_f", PALM, till=0.44, every=0.04, n=3, hard=0.4)] + fall(0.42, 0.62) + [cue("breath", 0.49, "hand_f", PALM, till=0.66, every=0.01, size=170, way=[1, -0.05], go=420, col="c9b86a", **{"for": 1.4}), send("hurl", "hand_f", PALM, 0.30, col="b0688a", n=14, high=30.0, big=0.9), send("hurl", "hand_f", PALM, 0.33, col="d8c27a", n=12, high=70.0, big=0.8), send("gust", "hand_f", PALM, 0.32, of="spores", hard=1.8), cue("chips", 0.625, "foe", (0, -90), n=16, hard=1.1, way=[1, 0]), cue("shake", 0.62, size=3)], impact=0.62, fx="quake")
    # a cushion is patted; there was somebody asleep under the roses
    s.move("Call the Strewer", "strewer", 2.4, [k for t in (0.24, 0.36) for k in (K(t - 0.05, "io", b=N(dict(torso=-2, head=-3), (250, 600))), K(t, "in", b=N(dict(torso=2, head=4), (262, 676))))] + [K(0.50, "io", b=N(F(-4, -10, (226, 330)), (262, 660))), K(0.76, "lin", b=N(F(-4, -10, (224, 328)), (262, 660))), K(0.97, "io", b=Z)], [cue("dust", 0.24, "floor", (220, -260), size=120, col="b9a2b8"), cue("dust", 0.36, "floor", (220, -260), size=140, col="b9a2b8"), petal(0.46, (120, 860), 12, 1.1), petal(0.52, (100, 880), 20, 1.6), cue("shards", 0.52, "floor", (400, -10), n=12, col="4c5a38", hard=1.3)] + fall(0.40, 0.66), impact=0.52, fx="buff", top=0.19)
    # it came. It is still coming
    s.move("Spring Keeps Coming", "spring", 2.7, [K(0.30, "io", b=N(F(-6, -10, (250, 270)), (244, 640))), K(0.46, "io", b=N(F(-8, -16, (236, 236)), (226, 620))), K(0.76, "lin", b=N(F(-8, -17, (234, 232)), (224, 616))), K(0.97, "io", b=Z)],
        [cue("light", 0.20 + 0.045 * i, "floor", (480 - a[0], a[1] - 940), size=360, e="fire", hard=1.5, **{"for": 0.8}) for i, a in enumerate(ARCH)] + [petal(0.22 + 0.045 * i, a, 8, 0.9) for i, a in enumerate(ARCH)] + [cue("shards", 0.54, "foe", (0, -10), n=12, col="6f8a4c", hard=1.2), cue("shards", 0.60, "foe", (0, -10), n=12, col="b0688a", hard=1.2), cue("light", 0.55, "foe", (0, -80), size=440, e="fire", hard=1.5, **{"for": 0.8})], impact=0.54, fx="buff")
    return s.d


def green_lion():
    """Somebody clipped a hedge into a lion, for a lady. It has kept the shape. It has no bones and no weight in the wrong places: it rustles where a beast would growl, and it stops dead when it is looked at, as
    hedges do. Rules here: leaves come off with every move; the thorns are what is real. Fault to expect: a bush that slides; the gardener swinging like a plank."""
    s = Ruler("green_lion", auto_dyn=False)
    def P(c=0, h=0, j=0, n1=0, n2=0, f1=0, f2=0, b=0, t1=0, t2=0, **k):
        """There is a gardener hanging from the near claw, painted in one with it: that paw is kept as level as he hangs, and the far one does the work."""
        n = round(n1 * 0.32, 1)
        return dict(dict(chest=c, head=h, jaw=j, arm_n_1=n, arm_n_2=round(-(b + c + n) * 0.9, 1), arm_f_1=f1, arm_f_2=f2, body=b, tail_1=t1, tail_2=t2), **k)
    Z = P()
    MAW, MANE, PAWN = (160, 320), (330, 160), (110, 660)
    leaf = lambda t, on="chest", at=(300, 330), n=9, k=0.8: cue("shards", t, on, at, n=n, col="4d6b3a", hard=k)
    ST = dict(still=0.9)
    SW = dict(edge={"bone": "none"}, plant=True, **ST)
    # the far claw: the near one has somebody in it. The canes in it are as long as your hand
    s.move("Thorn Claws", "claws", 1.8, [K(0.16, "io", b=P(-3, -4, 0, -18, -10, t1=6)), K(0.34, "io", b=P(-8, -9, 6, -30, 0, 16, -46, -2, 12, 10), off=(-12, 0)), K(0.42, "lin", b=P(-9, -9, 6, -32, 0, 18, -50, -2, 13, 11), off=(-14, 0)), K(0.52, "in", b=P(9, 8, 14, 20, 0, -92, 4, 2, -12, -10), off=(30, 0)), K(0.57, "out", b=P(12, 11, 10, 26, 0, -78, 26, 2, -14, -12), off=(36, 0)), K(0.72, "lin", b=P(11, 9, 8, 24, 0, -72, 24, 2, -8, -6), off=(34, 0)), K(0.96, "io", b=Z, off=(0, 0))],
        [leaf(0.32), leaf(0.50, "arm_f_1", (270, 480), 16, 1.3), cue("spurt", 0.53, "foe", (0, -90), size=190, way=[0.9, -0.3]), cue("spurt", 0.545, "foe", (0, -50), size=150, way=[0.9, 0.1]), cue("sparks", 0.55, "floor", (330, -10), n=14, way=[1, -0.6]), cue("shards", 0.53, "foe", (0, -90), n=10, col="6a5136", hard=1.3), cue("shake", 0.53, size=8)], impact=0.53, fx="melee", big=True, **SW)
    # it shakes itself like a wet dog, and it is not wet
    SH = [K(round(0.28 + 0.026 * i, 3), "lin", b=P((6 if i % 2 else -6), (13 if i % 2 else -13), 4, t1=(7 if i % 2 else -7), t2=(-9 if i % 2 else 9))) for i in range(10)]
    s.move("Smoking Mane", "mane", 2.4, [K(0.20, "io", b=P(5, 10, 0, t1=-5))] + SH + [K(0.60, "io", b=P(-5, -9, 8, t1=4)), K(0.76, "lin", b=P(-5, -9, 6, t1=4)), K(0.97, "io", b=Z)],
        [leaf(0.30 + 0.05 * i, "head", MANE, 10, 1.2) for i in range(5)] + [cue("fume", 0.28, "head", MANE, till=0.66, every=0.012, size=210, way=[0.7, -0.4], go=210, **{"for": 1.6}), cue("smoke", 0.32, "head", MANE, till=0.60, every=0.04, size=150, way=[0.4, -1], go=110, col="3a4030", behind=True), send("gust", "head", MANE, 0.40, of="fume", hard=2.0), send("gust", "head", (240, 250), 0.34, of="spores", hard=1.0), cue("fume", 0.62, "foe", (0, -50), size=210)], impact=0.615, fx="hex_all", **ST)
    # the teeth were fence, once
    s.move("Stake Teeth", "teeth", 1.8, [K(0.18, "io", b=P(-4, -3, -4, t1=5)), K(0.34, "io", b=P(-9, -15, 28, -6, 0, 6, 0, -2, 12, 10), off=(-14, 0)), K(0.43, "lin", b=P(-10, -16, 32, -6, 0, 6, 0, -2, 13, 11), off=(-16, 0)), K(0.53, "in", b=P(15, 13, 30, 10, 4, -6, 0, 3, -12, -10), off=(52, 0)), K(0.555, "snap", b=P(17, 15, -8, 12, 4, -6, 0, 3, -14, -12), off=(58, 0)), K(0.62, "snap", b=P(12, 4, -8, 10, 4, -4, 0, 2, -8, -6), off=(50, 0)), K(0.68, "snap", b=P(16, 14, -8, 10, 4, -4, 0, 2, -8, -6), off=(54, 0)), K(0.76, "lin", b=P(14, 11, -4, 8, 4, -4, 0, 2), off=(50, 0)), K(0.96, "io", b=Z, off=(0, 0))],
        [leaf(0.36), leaf(0.53, "head", MANE, 18, 1.4), cue("spurt", 0.556, "foe", (0, -90), size=220, way=[-0.6, -0.9]), cue("spurt", 0.62, "foe", (0, -90), size=150, way=[0.7, -0.7]), cue("spurt", 0.68, "foe", (0, -90), size=170, way=[-0.8, -0.5]), cue("shards", 0.556, "foe", (0, -90), n=10, col="6a5136", hard=1.2), cue("shake", 0.556, size=11)], impact=0.555, fx="crush", big=True, **SW)
    # it settles; it is a hedge; you would swear it
    s.move("Shed Clippings", "shed", 2.4, [K(0.14, "io", b=P(-4, -6, t1=6, t2=5))] + [K(round(0.20 + 0.025 * i, 3), "lin", b=P((4 if i % 2 else -4), (7 if i % 2 else -7), t1=(6 if i % 2 else -6))) for i in range(7)] + [K(0.42, "io", b=P(7, 15, -4, 5, 4, 4, 3, 1, 14, 18)), K(0.78, "lin", b=P(7, 15, -4, 5, 4, 4, 3, 1, 14, 18)), K(0.97, "io", b=Z)],
        [leaf(0.20 + 0.04 * i, on, at, 14, 1.2) for i, (on, at) in enumerate((("chest", (300, 330)), ("body", (420, 520)), ("haunch", (600, 620)), ("tail_2", (840, 400)), ("head", MANE)))] + [cue("shards", 0.40 + 0.02 * i, "floor", (300 - 120 * i, -4), n=9, col="5b4a30", hard=1.4) for i in range(6)] + [cue("dust", 0.42, "floor", (60, 0), size=620, col="6d7d4e")], impact=0.42, fx="ward", **ST)
    # again, because the first was nearly right
    s.move("Swipe and Swipe Again", "twice", 2.0, [K(0.14, "io", b=P(-4, -5, 0, -26, -16)), K(0.26, "lin", b=P(-7, -8, 6, -30, 0, 16, -46, -1, 10, 8), off=(-10, 0)), K(0.345, "in", b=P(9, 8, 12, 20, 0, -92, 4, 2, -10, -8), off=(28, 0)), K(0.40, "out", b=P(10, 8, 10, 24, 0, -76, 26, 2, -10, -8), off=(30, 0)), K(0.52, "lin", b=P(-2, -3, 8, 6, 0, 12, -50, 0, 8, 6), off=(20, 0)), K(0.61, "in", b=P(12, 11, 16, 8, 4, -98, -4, 3, -13, -11), off=(44, 0)), K(0.66, "out", b=P(14, 13, 12, 4, 2, -80, 28, 3, -14, -12), off=(50, 0)), K(0.76, "lin", b=P(12, 11, 8, 4, 2, -74, 24, 2, -8, -6), off=(46, 0)), K(0.96, "io", b=Z, off=(0, 0))],
        [q for i, t in enumerate((0.35, 0.615)) for q in (leaf(t, "arm_f_1", (260, 430), 13, 1.2), cue("spurt", t, "foe", (0, -90 + 30 * i), size=150 + 40 * i, way=[0.9, -0.3 + 0.4 * i]), cue("shards", t, "foe", (0, -80), n=7, col="6a5136", hard=1.1), cue("shake", t, size=5 + 3 * i))], impact=0.615, hits=[0.35, 0.615], fx="melee", top=0.26, **SW)
    # no throat to do it with. Every leaf on it stands on end, and it comes out of all of them
    s.move("Spore Roar", "roar", 2.4, [K(0.16, "io", b=P(4, 8, 0, t1=-4)), K(0.36, "io", b=P(-9, -18, 10, -6, 0, 5, 0, -2, 12, 14), off=(-10, 0)), K(0.44, "lin", b=P(-10, -19, 10, -6, 0, 5, 0, -2, 13, 15), off=(-12, 0)), K(0.51, "snap", b=P(9, 2, 38, 8, 2, -5, 0, 2, -12, -14), off=(20, 0)), K(0.74, "lin", b=P(7, 0, 36, 8, 2, -5, 0, 2, -8, -10), off=(16, 0)), K(0.97, "io", b=Z, off=(0, 0))] + [K(round(0.53 + 0.022 * i, 3), "lin", b=dict(head=(4 if i % 2 else -2), tail_2=(-18 if i % 2 else -9))) for i in range(9)],
        [leaf(0.50, "head", MANE, 26, 1.8), leaf(0.51, "chest", (300, 420), 20, 1.6), leaf(0.52, "body", (440, 520), 16, 1.4), cue("fume", 0.50, "jaw", MAW, till=0.74, every=0.009, size=230, way=[1, 0.05], go=440, **{"for": 1.4}), send("gust", "jaw", MAW, 0.24, of="spores", hard=2.4), send("gust", "jaw", MAW, 0.28, of="fume", hard=1.8), send("hurl", "head", MANE, 0.26, col="4d6b3a", n=14, high=50.0, big=1.0), cue("shake", 0.51, size=9, **{"for": 0.8}), cue("fume", 0.625, "foe", (0, -60), size=230), cue("chips", 0.62, "foe", (0, -90), n=14, hard=1.3, way=[1, -0.1])], impact=0.62, fx="quake", big=True, **ST)
    return s.d


SETS = {f.__name__: f for f in (drowned_king, bell_below, mother_of_brine, riven_jarl, sleeper_under_the_hold, firstbreaker, anvil_titan, crucible, storm_catcher, simmering_matron, best_families, great_copper, burning_lung, owner, powder_mill, saint_unending, iron_bull, confessor, last_hour, stilled_college, great_refractor, leviathan_ice, the_broadside, the_shrouds, barrow_king, rat_king, dead_cart, cold_star, unspoken_bear, hearth_grandmother, thunder_whale, last_prize, wind_seller, hive_queen, procession, cicada_under_the_road, shattered_god, wheel_of_thrones, fourfold_beast, mire_mother, stilt_hall, old_heron, antlered_mother, lady_of_the_bower, green_lion)}


def calm(d):
    """What graders named on ruler after ruler (docs/grades/figures_rulers_shared_causes.json) is taken out of every set as it is written, so it cannot be written again (2027-01-01).
    A cue that means it says "as_is": True.
      S1, S10  a burst under whoever is struck hid their name and life; the hit has one of its own: gone
      S3       breath, steam or smoke that stands before its own figure: three fifths as large, no more than one puff in 0.016 of the clip
      S8       a row of the same crystals: unequal, the low ones in front, the high ones behind the figure
               what goes off at its own body: no larger than a head"""
    SIZE = (1.0, 0.45, 0.8, 0.35, 0.95, 0.5)
    for c in d["intents"].values():
        cues, n = [], 0
        for q in d.get(c, {}).get("cues", []):
            own = q.get("on") != "foe"
            if not q.pop("as_is", False):
                if q["do"] == "burst" and not own: continue
                if q["do"] == "burst": q["size"] = min(q.get("size", 100), 100)
                if q["do"] in ("cold", "steam", "smoke", "fume", "breath") and own and q.get("size", 100) >= 150 and not q.get("behind"):
                    q["size"] = round(q["size"] * 0.6)
                    if "every" in q: q["every"] = max(q["every"], 0.016)
                if q["do"] == "spikes" and own and not q.get("behind") and q.get("size", 0) > 100:
                    k = SIZE[n % len(SIZE)]; n += 1; q["size"] = round(min(q["size"], 140) * k); q["n"] = max(2, round(q.get("n", 6) * (0.5 + k / 2)))
                    if k > 0.6: q["behind"] = True
            cues.append(q)
        if cues: d[c]["cues"] = cues
        k = d.get(c, {})      # what stands on them at the hit looks like what was sent (S1): black fire lands black, steam as steam ("lands", main.gd _lands)
        if isinstance(k, dict) and "lands" not in k and k.get("fx") in ("melee", "pierce", "crush", "quake", "hex_all", "hex"):
            sends = [q for q in cues if q["do"] == "send"]
            if any(q.get("black") or q.get("of") == "black" for q in cues): k["lands"] = "black"
            elif any(q.get("of") == "steam" or q.get("what") == "steam" for q in sends) and not any(q["do"] in ("flame", "burst") or q.get("what") in ("fire", "jet", "flood", "molten", "fissure") for q in cues): k["lands"] = "steam"


def write(key):
    p = os.path.join(OUT, f"foe_{key}.json")
    old = json.load(open(p))
    new = SETS[key](); calm(new)
    import short_way; short_way.mend(new, json.load(open(os.path.join(OUT, "..", "rigs_li", key + ".json")))["bones"], key)
    en = json.load(open(os.path.join(OUT, "..", "enemies.json")))[key]
    lacks = [i["name"] for i in en["intents"].values() if i["name"] not in new["intents"]]
    if lacks:
        print(key, "says nothing of", lacks)
    gone = set(old.get("intents", {}).values()) - set(new["intents"].values())
    for g in gone:      # the clip a move had before, if nothing else plays it
        if g not in ("strike", "heavy", "sweep", "hex", "guard", "protect", "rouse", "aid") and not any(g in v for v in old.get("slots", {}).values()):
            old.pop(g, None)
    old.update(new)
    json.dump(old, open(p, "w"), indent=1)
    print("wrote", key, len(new["intents"]), "moves,", len(set(new["intents"].values())), "clips")


if __name__ == "__main__":
    for k in sys.argv[1:] or SETS:
        write(k)
