#!/usr/bin/env python3
"""The Abbey's people at their trades (2026-12-31). Before, each breathed on a sine of a degree or two. Cole's rules hold for them as for the fighters: a pose is reached and held,
nobody drifts, and what they do is something only they would do. Writes data/motions/abbey_<name>.json, and abbey.json (who is drawn looking left).
Directions as if everyone looked right: x forward, y down, turns clockwise; a figure drawn looking left is mirrored.
Their hands are ON things: a page, a board, a book held to the chest. "hands" in a set says what each is on (MotionPlayer._put_hands); "h" moves a hand from where it is drawn and the
arm follows. Look at a clip at once with tools/anim/pose.py, then judge it in tests/close_film.gd.
  python3 tools/anim/abbey_motions.py [name ...]"""
import json, math, os, sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "motions")
LEFT = ["ky_hild_room", "ky_godric_room", "ky_hosteller_room", "ky_fenn_table", "ky_fenn_counter",
        "folk_novice", "folk_porter", "folk_pilgrim", "folk_sweeper", "folk_kneeler", "folk_crone", "folk_beggar", "folk_digger", "folk_wounded"]


def P(t, e="io", till=None, pel=(0, 0), torso=0, head=0, n=(0, 0), f=(0, 0), tn=0, tf=0, **bones):
    """One way of being, reached at t and held until `till`. head: where the face is turned, whatever the back does (it takes back what the chest turns). n, f: the near and
    the far hand from where they are drawn; tn, tf: how far each is turned."""
    k = {"t": round(t, 4), "e": e, "pel": list(pel), "b": dict(torso=torso, head=round(head - torso, 2), hand_n=tn, hand_f=tf, **bones), "h": {"n": list(n), "f": list(f)}}
    return [k] if till is None else [k, dict(k, t=round(till, 4), e="lin")]


REST = {"snap": "flick", "out": "settle"}      # nobody here is struck: what is quick still has to get going (Motion.curve)


def clip(dur, *parts, **kw):
    keys = []
    for p in parts:
        keys += [dict(k, e=REST.get(k["e"], k["e"])) for k in p]
    return dict({"dur": dur, "keys": sorted(keys, key=lambda k: k["t"]), "plant": True}, **kw)


def loop(dur, *parts, **kw):
    return clip(dur, *parts, loop=True, **kw)


HEM = {"g": 0.25, "z": 0.6, "max": 2.5, "i": 0.5, "f": 3.0}
BACK = {"g": 0.85, "z": 0.5, "max": 11.0, "i": 0.6, "f": 2.2}
CORD = {"g": 1.0, "z": 0.3, "max": 16.0, "i": 0.9, "f": 1.0}
BELT = {"g": 0.5, "z": 0.4, "max": 7.0, "i": 0.8, "f": 2.0}


def person(mass, rate, deep, hands, acts, gap, guest=None, dyn=None, **kw):
    d = {"mass": mass, "sway": 0.0, "runs": False, "knees": True, "grips": [], "hands": hands,
         "dyn": dict({"skirt": HEM, "apron": HEM, "robe_back": BACK, "keys": CORD, "cord": CORD, "beads": CORD, "old_key": CORD, "purse": BELT, "belt_gear": BELT, "mask": BELT, "saw": BELT}, **(dyn or {})),
         "life": {"breath": {"rate": rate, "deep": deep}, "gap": gap, "acts": acts}}
    if guest:
        d["life"]["stance"] = {"guest": guest}
    d.update(kw)
    return d


# ------------------------------------------------------------------ Mother Hild, the smithy
def hild():
    """Steady, heavy in the shoulder, sixty years of iron. She waits on the heat, not on you: the bar lies in the fire, she draws it to her eye to read its colour, it is not yet
    right, it goes back. The sledge rides on her shoulder and is shrugged into place. Fault to expect: the bar held at arm's length like a toy."""
    d = person(1.5, 11, 1.0, {"n": "torso", "f": "torso"}, {"act_heft": 3, "act_neck": 2}, [5.0, 10.0], "guest")
    FIRE = dict(pel=(6, 5), torso=5, head=9, f=(-3, 6), tf=4, n=(0, 1))
    READ = dict(pel=(-9, 4), torso=-5, head=9, f=(-17, -21), tf=-8, n=(-2, 2), tn=2)
    CLOSE = dict(pel=(-7, 6), torso=-2, head=17, f=(-14, -26), tf=-10, n=(-2, 2), tn=2)
    d["idle"] = loop(13.0,
        P(0.0, "io", 0.20, **FIRE),
        P(0.225, "io", 0.25, **dict(FIRE, f=(-5, 8), tf=8)), P(0.275, "io", 0.40, **FIRE),      # turned over in the coals
        P(0.475, "io", 0.56, **READ), P(0.60, "io", 0.74, **CLOSE),      # up to her eye: what colour is it
        P(0.80, "io", 0.83, pel=(0, 6), torso=1, head=2, f=(-12, -10), tf=-6, n=(-1, 1)), P(0.90, "in", None, **dict(FIRE, pel=(8, 8), f=(-1, 9), tf=7)), P(0.94, "out", None, **FIRE))
    # the sledge lifted off the shoulder and let down where it does not bite
    d["act_heft"] = clip(1.9, P(0.16, "io", None, pel=(0, 7), torso=2, n=(0, 4)), P(0.34, "out", 0.44, pel=(0, -1), torso=-3, head=0, n=(2, -20), tn=-9),
                         P(0.55, "in", None, pel=(0, 8), torso=3, head=2, n=(0, 4), tn=3), P(0.68, "io", 0.76, pel=(0, 3), torso=1, head=0, n=(0, 1)))
    # a stiff neck: down to one side, and back till it cracks
    d["act_neck"] = clip(2.4, P(0.2, "io", 0.34, torso=1, head=15, pel=(0, 2)), P(0.52, "io", 0.60, torso=-3, head=-15, pel=(0, 0), n=(0, -4)), P(0.64, "snap", 0.72, torso=-2, head=-20, n=(0, -2)))
    # someone at the door: the bar goes down, the chin comes up
    d["guest"] = loop(5.0, P(0.0, "io", 0.44, pel=(-6, 1), torso=-4, head=-7, f=(-10, 4), tf=6, n=(0, -3)), P(0.56, "io", 0.92, pel=(-4, 3), torso=-3, head=-5, f=(-10, 5), tf=7, n=(0, -2)))
    return d


# ------------------------------------------------------------------ Sister Wenna, the infirmarium
def wenna():
    """Brisk, and tired to the bone. At her trestle she scrubs: long strokes with her weight behind them, three and a wipe, then she stops and listens for the beds behind her."""
    d = person(1.1, 15, 1.0, {"n": "room", "f": "room"}, {"act_gather": 2, "act_sigh": 3}, [6.0, 11.0], "guest")
    OUT_, IN = dict(pel=(10, 8), torso=8, head=17), dict(pel=(-8, 3), torso=0, head=13)
    ks = []
    for i in range(4):      # the strokes, each a little further along the board
        t, y = 0.04 + 0.115 * i, 2.0 * i
        ks += [P(t, "io", None, n=(-26 + y, 1), f=(-10, 0), **IN), P(t + 0.05, "in" if i % 2 else "io", None, n=(26 + y, 1), f=(10, 0), tn=3, **OUT_)]
    d["idle"] = loop(8.0, *ks, P(0.52, "io", 0.60, n=(0, 0), **dict(IN, pel=(-2, 6), head=15)),
        P(0.65, "out", 0.80, pel=(-6, 0), torso=-4, head=-9), P(0.86, "io", 0.93, pel=(-3, 4), torso=1, head=12))      # what was that?
    d["act_gather"] = clip(2.0, P(0.18, "io", None, pel=(-2, 5), torso=3, head=16, n=(-30, 1), f=(16, 0)), P(0.42, "in", 0.5, pel=(3, 7), torso=6, head=18, n=(4, 0), f=(-14, 0)), P(0.74, "io", 0.78, pel=(0, 5), torso=3, head=14, n=(-6, 0), f=(0, 0)))      # the herbs pushed together between her hands
    d["act_sigh"] = clip(2.8, P(0.24, "io", 0.32, pel=(0, -2), torso=-4, head=-6), P(0.52, "io", 0.72, pel=(3, 11), torso=7, head=16))
    d["guest"] = loop(4.6, P(0.0, "out", 0.45, pel=(-6, 0), torso=-5, head=-6), P(0.56, "io", 0.93, pel=(-4, 2), torso=-4, head=-3))
    return d


def wenna_table():
    """The same woman over the sheet, both hands flat on it, all her weight in her arms: from one to the other, down to read it, up at the beds. The hands never leave the board."""
    d = person(1.1, 15, 1.0, {"n": {"on": "room", "elbow": [258, 420]}, "f": {"on": "room", "elbow": [436, 400]}}, {"act_sigh": 3, "act_listen": 3, "act_tap": 2}, [5.0, 9.0], "guest")
    d["idle"] = loop(12.0,
        P(0.0, "io", 0.16, pel=(3, 1), torso=0, head=2), P(0.22, "io", 0.42, pel=(-1, 2), torso=1.4, head=22),      # down to the sheet
        P(0.45, "io", 0.50, pel=(-2, 2), torso=1.4, head=16), P(0.54, "io", 0.62, pel=(-4, 2), torso=1.4, head=23),      # along it
        P(0.70, "io", 0.86, pel=(-3, 2), torso=-1.0, head=-8), P(0.93, "io", 0.95, pel=(-2, 2), torso=-0.6, head=1))      # her weight on the near arm, and up at the beds
    d["act_sigh"] = clip(3.0, P(0.22, "io", 0.32, pel=(2, 2), torso=-1.6, head=-9), P(0.54, "io", 0.74, pel=(-2, 3), torso=3.2, head=9))
    # a sound from the beds
    d["act_listen"] = clip(2.6, P(0.14, "snap", 0.46, pel=(-3, 1), torso=-1.8, head=-10), P(0.56, "io", 0.74, pel=(-2, 1), torso=-1.8, head=-5))
    d["act_tap"] = clip(1.6, *[q for i in range(3) for q in (P(0.2 + 0.16 * i, "out", None, tf=-16, f=(0, -11), head=-2), P(0.28 + 0.16 * i, "in", None, tf=0, f=(0, 0), head=3))])
    d["guest"] = loop(4.6, P(0.0, "out", 0.45, pel=(3, 2), torso=-1.8, head=-10), P(0.56, "io", 0.93, pel=(3, 4), torso=-1.2, head=-7))
    return d


# ------------------------------------------------------------------ Godric, the cellarium
def godric():
    """Slow, suspicious, cold. "Count it twice. Then count it again": his finger goes down the notches one at a time, stops, goes back one, he looks at the bundle in his arm, does
    not believe it, and begins again at the top."""
    d = person(1.4, 11, 0.8, {"n": "torso", "f": "room"}, {"act_cold": 3, "act_hitch": 2}, [7.0, 13.0], "guest", dyn={"candles": {"g": 0.1, "z": 0.6, "max": 2.0, "i": 0.5, "f": 3.0}})
    ks = []
    step = lambda i: dict(pel=(2, 1 + 0.7 * i), torso=1 + 0.5 * i, head=-7 + 3.2 * i, f=(1, 3 + 7.0 * i))
    for i in range(6):      # a notch, and a nod to it, and the next
        t = 0.03 + 0.062 * i
        s = step(i)
        ks += [P(t, "io", None, **dict(s, f=(-3, s["f"][1]))), P(t + 0.026, "io", t + 0.036, **dict(s, f=(3, s["f"][1]), tf=3, head=s["head"] + 1.6))]
    s4, s5 = step(4), step(5)
    d["idle"] = loop(15.0, *ks, P(0.40, "io", 0.45, **s5), P(0.475, "out", 0.53, **dict(s4, f=(3, s4["f"][1]), tf=2)),      # that one again
        P(0.59, "io", 0.72, pel=(-3, 3), torso=2, head=19, f=(-14, 10), n=(1, -7), tn=-3),      # the bundle
        P(0.78, "io", 0.86, pel=(-6, 0), torso=-4, head=-5, f=(-16, 6)), P(0.95, "io", 0.965, **dict(step(0), f=(-2, 3))))
    # it is always cold down here: up go the shoulders, and he shakes, once, all through
    d["act_cold"] = clip(1.7, P(0.18, "io", None, pel=(0, 4), torso=4, head=7, n=(-2, -8), f=(-12, 4)), *[P(0.26 + 0.06 * i, "lin", None, pel=(0, 4), torso=4 + (1.3 if i % 2 else -1.3), head=7 + (2 if i % 2 else -2), n=(-2, -8), f=(-12, 4)) for i in range(6)], P(0.70, "io", 0.74, pel=(0, 1), torso=0, head=0))
    d["act_hitch"] = clip(1.5, P(0.2, "io", None, pel=(0, 5), torso=2, n=(0, 6), head=6), P(0.40, "io", 0.44, pel=(0, -1), torso=-2, n=(-3, -14), tn=-4, head=5), P(0.6, "io", 0.7, n=(0, -3), head=3))
    d["guest"] = loop(5.2, P(0.0, "io", 0.46, pel=(-7, 0), torso=-5, head=-6, f=(-14, 0), n=(-2, -5)), P(0.57, "io", 0.93, pel=(-6, 2), torso=-4, head=-2, f=(-14, 1), n=(-2, -4)))
    return d


# ------------------------------------------------------------------ Brother Lucan, the scriptorium
def lucan():
    """Stooped, exact, never done. Words, not wriggling: the quill goes along the slope a word at a time, lifts between them, comes back for the next line; then he reads it over
    with his nose to the page. The far hand holds the sheet and does not move."""
    d = person(0.9, 13, 0.7, {"n": "room", "f": "room"}, {"act_blow": 3, "act_cramp": 2, "act_over": 3}, [6.0, 11.0], "guest", dyn={"quill": {"g": 0.0, "z": 0.5, "max": 3.0, "i": 0.6, "f": 3.0}, "belt_gear": BELT})
    sl = lambda s, up=0.0: (round(0.90 * s - 6, 1), round(-0.42 * s - up - 15, 1))      # along the slope of his desk, on the strip of page that shows above his other sleeve (he wrote on the sleeve: grader, 2027-01-01)
    ks = []
    at, t = -36.0, 0.03
    for w in (5, 3, 6, 4):      # letters to the word
        for i in range(w * 2):
            at += 1.05
            ks.append(P(t, "lin", None, pel=(2, 2), torso=2.2 + at * 0.02, head=5 + at * 0.05, n=(sl(at)[0], sl(at)[1] + (2.6 if i % 2 else -2.6)), tn=(-3 if i % 2 else 2)))
            t += 0.0105
        at += 3.4
        ks.append(P(t + 0.008, "io", t + 0.02, pel=(2, 2), torso=2.2, head=5 + at * 0.05, n=sl(at - 3, 7), tn=-5))      # lifted
        t += 0.034
    d["idle"] = loop(14.0, *ks, P(t + 0.03, "io", t + 0.05, pel=(0, 1), torso=0, head=3, n=(6, 14), tn=-4),
        P(t + 0.11, "io", t + 0.15, pel=(2, 2), torso=4, head=11, n=(-8, 16), tn=-4), P(t + 0.21, "io", t + 0.25, pel=(2, 2), torso=4, head=2, n=(-8, 16), tn=-4),      # he reads it over
        P(0.955, "io", 0.975, pel=(2, 2), torso=2, head=4, n=sl(-36, 7), tn=-5))
    # he blows on the ink
    d["act_blow"] = clip(2.2, P(0.24, "io", 0.32, pel=(1, 2), torso=4, head=12, n=(-2, 6)), P(0.4, "io", 0.66, pel=(1, 3), torso=5, head=8, n=(-2, 6)))
    # sixty years of it in that hand: shaken out, opened, and back to work
    d["act_cramp"] = clip(2.2, P(0.18, "io", None, pel=(-3, 0), torso=-3, head=6, n=(-26, 22), tn=10), *[P(0.26 + 0.055 * i, "io", None, pel=(-3, 0), torso=-3, head=6, n=(-26 + (4 if i % 2 else -4), 26), tn=(24 if i % 2 else -6)) for i in range(6)], P(0.68, "io", 0.74, pel=(-2, 0), torso=-1, head=5, n=(-14, 14), tn=0))
    # over his spectacles, at whoever is whispering
    d["act_over"] = clip(2.6, P(0.2, "io", 0.62, pel=(-3, 1), torso=-2, head=-9, n=(-4, 10), tn=-3))
    d["guest"] = loop(5.0, P(0.0, "io", 0.45, pel=(-7, 0), torso=-6, head=-21, n=(-14, 15), tn=-4), P(0.56, "io", 0.93, pel=(-6, 1), torso=-5, head=-17, n=(-14, 16), tn=-4))
    return d


# ------------------------------------------------------------------ Prior Aldric, the chapter house
def aldric():
    """Stately. He does almost nothing, and all of it is meant: the weight stays over both feet, only the face goes from one to the next, and two fingers on the book say when he has
    waited long enough."""
    d = person(1.3, 9, 2.4, {"n": "ledger", "f": "ledger"}, {"act_tap": 3, "act_grace": 2, "act_square": 2}, [6.0, 11.0], "guest", dyn={"robe_back": BACK, "cord": CORD}, robed=True)
    d["idle"] = loop(15.0, P(0.0, "io", 0.16, torso=-1.5, head=-2, pel=(0, 0)), P(0.215, "io", 0.33, torso=-2, head=6, pel=(-6, 1)), P(0.395, "io", 0.56, torso=2, head=14, pel=(6, 2)),      # down at the charter
        P(0.62, "io", 0.80, torso=-4, head=-9, pel=(-5, 0), ledger=-2), P(0.87, "io", 0.95, torso=-2, head=0, pel=(-1, 0), ledger=0))
    d["act_tap"] = clip(1.7, *[q for i in range(2) for q in (P(0.2 + 0.2 * i, "out", None, tn=-16, n=(0, -11), head=-1), P(0.28 + 0.2 * i, "in", 0.31 + 0.2 * i, tn=1, n=(0, 1), head=5))])
    d["act_grace"] = clip(3.8, P(0.22, "io", 0.66, torso=7, head=16, pel=(3, 3), n=(0, -2)), P(0.86, "io", None, torso=-2, head=-2))
    d["act_square"] = clip(2.4, P(0.24, "io", 0.4, torso=-5, head=-8, pel=(-2, -2), ledger=-3), P(0.62, "io", 0.7, torso=0, head=1, pel=(0, 2), ledger=1))
    d["guest"] = loop(6.0, P(0.0, "io", 0.07, torso=-5, head=-13, pel=(-6, 0), ledger=-3), P(0.13, "io", 0.21, torso=2, head=6, pel=(-3, 2), ledger=1), P(0.30, "io", 0.94, torso=-4, head=-10, pel=(-6, 0), ledger=-3))
    return d


# ------------------------------------------------------------------ Sister Ide, the sacristy
def ide():
    """She has no eyes for this and needs none. The hand goes over the case from place to place and stops; the head never follows it, it is turned up and listens. Then one of them
    is warm."""
    d = person(0.9, 10, 0.7, {"n": "room", "f": "torso"}, {"act_warm": 3, "act_ring": 2, "act_listen": 3}, [6.0, 11.0], "guest", dyn={"bell": {"g": 1.0, "z": 0.22, "max": 60.0, "i": 0.8, "f": 1.0}, "veil": {"g": 0.94, "z": 0.7, "max": 40.0, "i": 0.2, "f": 2.2}}, robed=True)
    d["idle"] = loop(13.0,
        P(0.0, "io", 0.08, pel=(-3, 0), torso=0, head=-5, n=(-18, 0)), P(0.12, "io", 0.15, pel=(-2, 0), torso=1, head=-6, n=(-4, -5), tn=-3), P(0.17, "in", 0.30, pel=(-1, 1), torso=2, head=-3, n=(0, 1), tn=2),
        P(0.345, "io", 0.37, pel=(1, 1), torso=3, head=-4, n=(12, -5), tn=-3), P(0.39, "in", 0.52, pel=(2, 2), torso=4, head=-8, n=(17, 1), tn=2),
        P(0.56, "io", 0.58, pel=(4, 2), torso=6, head=-7, n=(28, -5), tn=-3), P(0.60, "in", 0.80, pel=(5, 3), torso=8, head=2, n=(32, 1), tn=3),      # this one longest
        P(0.89, "io", 0.93, pel=(-2, 0), torso=0, head=-4, n=(-8, -9), tn=-4))
    # it comes up off the glass as from a stove, hangs there, and is laid down again, slowly
    d["act_warm"] = clip(3.4, P(0.08, "snap", 0.30, pel=(-5, 0), torso=-5, head=-11, n=(-10, -30), tn=-14), P(0.46, "io", 0.5, pel=(-2, 1), torso=-1, head=-5, n=(-4, -12), tn=-6), P(0.62, "io", 0.80, pel=(0, 2), torso=2, head=5, n=(0, 0), tn=1))
    d["act_ring"] = clip(2.4, *[q for i in range(3) for q in (P(0.12 + 0.14 * i, "io", None, f=(9, -5), tf=-14, head=-3), P(0.19 + 0.14 * i, "io", None, f=(-5, -2), tf=12, head=-3))], P(0.62, "io", 0.86, f=(0, 0), tf=0, head=-9, torso=-2))
    d["act_listen"] = clip(3.0, P(0.18, "io", 0.7, pel=(-3, 0), torso=-3, head=-13, n=(0, 0)))
    d["guest"] = loop(5.4, P(0.0, "io", 0.46, pel=(-4, 0), torso=-4, head=-10, n=(0, 0)), P(0.57, "io", 0.94, pel=(-3, 1), torso=-3, head=-6, n=(0, 0)))
    return d


# ------------------------------------------------------------------ the Hosteller, the guesthouse
def hosteller():
    """A big quiet young man who lights people to bed. The lantern goes up to see a face, and comes down when he has it. From foot to foot; he has been standing since vespers."""
    d = person(1.1, 14, 1.0, {"n": "torso", "f": "torso"}, {"act_yawn": 2, "act_pat": 3, "act_high": 3}, [5.0, 10.0], "guest", dyn={"lantern": "plumb"})
    d["idle"] = loop(11.0,
        P(0.0, "io", 0.22, pel=(-9, 4), torso=-2, head=2, f=(-6, 14)), P(0.29, "io", 0.48, pel=(-6, 3), torso=0, head=-4, f=(4, -16), tf=-4),
        P(0.555, "io", 0.74, pel=(9, 5), torso=2, head=5, f=(0, 10)), P(0.80, "io", 0.86, pel=(8, 6), torso=3, head=12, f=(-4, 14)), P(0.94, "io", 0.96, pel=(-4, 3), torso=-1, head=3, f=(-5, 13)))
    d["act_yawn"] = clip(3.2, P(0.26, "io", None, pel=(-2, -1), torso=-6, head=-12, f=(-6, 10), n=(0, -4)), P(0.46, "io", 0.54, pel=(-2, -2), torso=-7, head=-17, f=(-8, 8), n=(0, -7)), P(0.72, "io", 0.78, pel=(1, 3), torso=4, head=11, f=(-4, 16)))
    d["act_pat"] = clip(1.8, *[q for i in range(2) for q in (P(0.2 + 0.2 * i, "out", None, n=(8, -15), tn=-16, head=5), P(0.29 + 0.2 * i, "in", None, n=(0, 0), tn=0, head=9))], P(0.7, "io", 0.74, head=0))
    d["act_high"] = clip(2.6, P(0.24, "io", 0.62, pel=(5, 1), torso=3, head=-6, f=(8, -34), tf=-8))
    d["guest"] = loop(5.0, P(0.0, "io", 0.46, pel=(4, 2), torso=2, head=-4, f=(6, -28), tf=-6), P(0.57, "io", 0.93, pel=(3, 3), torso=2, head=-1, f=(6, -25), tf=-5))
    return d


# ------------------------------------------------------------------ Brother Fenn, the almonry
def fenn():
    """In the yard, with the book open on his arm: he counts what is on the shelf with the quill, one, two, three, and it goes into the book. Plump, quick in the hand, light on his feet."""
    d = person(1.3, 15, 1.0, {"n": "torso", "f": "torso"}, {"act_sum": 3, "act_specs": 2}, [6.0, 11.0], "guest", robed=True)
    DOWN = (-20, 92)      # his writing hand let down to the book on his arm (it is drawn pointing away from the book: it ticks, it cannot write)
    READ = dict(pel=(-3, 3), torso=3, head=6, f=DOWN, tf=3, n=(0, -5))

    def count(t, dt):
        """One, two, three: the quill goes to each, up, and stops there, and his face with it."""
        ks = []
        for i in range(3):
            ks += [P(t + dt * i, "out", t + dt * (i + 0.55), pel=(4, 1), torso=1 + i, head=-9 + 5 * i, f=(4 + 2 * i, -30 + 20 * i), tf=4), P(t + dt * (i + 0.72), "io", None, pel=(3, 1), torso=1 + i, head=-8 + 5 * i, f=(-4, -36 + 20 * i), tf=-8)]
        return ks
    d["idle"] = loop(11.0, P(0.0, "io", 0.10, pel=(-2, 1), torso=-1, head=-4, f=DOWN), *count(0.17, 0.085), P(0.50, "io", 0.56, **READ), P(0.59, "io", 0.70, **dict(READ, head=8, n=(-1, -7))), P(0.77, "io", 0.90, pel=(-6, 0), torso=-4, head=-9, f=DOWN, tf=-2))
    d["act_sum"] = clip(3.4, *count(0.10, 0.17), P(0.72, "io", 0.86, **dict(READ, head=8)), calm=True)
    d["act_specs"] = clip(2.4, P(0.2, "io", 0.34, torso=5, head=9, pel=(2, 4), f=DOWN, n=(-3, -12)), P(0.50, "io", 0.76, torso=-4, head=-9, pel=(-4, 0), f=DOWN, n=(2, 2)), calm=True)      # nose to the page, and the page held off
    d["guest"] = loop(4.8, P(0.0, "io", 0.45, pel=(2, 0), torso=-3, head=-12, f=DOWN, tf=-2, n=(0, 3)), P(0.56, "io", 0.93, pel=(3, 1), torso=-2, head=-9, f=DOWN, tf=-1, n=(0, 4)))      # the book goes down, the face comes up
    # his writing hand sits in its cuff and is drawn to one angle: the whole arm goes from the shoulder, the hand with it
    d["hands"].pop("f", None)
    for c in d.values():
        for k in (c["keys"] if isinstance(c, dict) and isinstance(c.get("keys"), list) else []):
            if "f" not in k["h"]:      # a pose and how long it is held are one and the same thing here: taken twice, the second time it was nothing, and his arm stood straight out whatever he was told (until 2027-01-01)
                continue
            x, y = k["h"].pop("f")
            k["b"]["upperarm_f"], k["b"]["forearm_f"] = round(-0.2 * x + 0.3 * y, 1), round(0.7 * min(y, 12 + 0.0 * y), 1)
            k["b"]["hand_f"] = round(0.35 * k["b"].get("hand_f", 0), 1)
    return d


def fenn_table():
    """At his board. The quill keeps the books; the other hand keeps an eye on the coin. Every so often he looks to see who is looking, and it slides an inch nearer home."""
    d = person(1.3, 15, 0.7, {"n": {"on": "room", "one": "arm_n"}, "f": {"on": "room", "one": "arm_f"}}, {"act_mine": 3, "act_drum": 3, "act_over": 2}, [5.0, 9.0], "guest")
    ks, at, t = [], 13.0, 0.03
    for w in (4, 3, 5):      # drawn looking left: his hand goes back toward him as the line goes to the right
        for i in range(w * 2):
            at -= 1.15
            ks.append(P(t, "lin", None, torso=2.5, head=10 - 0.1 * at, f=(round(at, 1), 2.0 if i % 2 else -2.0), tf=(3 if i % 2 else -3)))
            t += 0.012
        ks.append(P(t + 0.01, "io", t + 0.025, torso=2.5, head=10, f=(round(at - 2, 1), -7), tf=-4))
        t += 0.045
    d["idle"] = loop(12.0, *ks, P(t + 0.05, "io", t + 0.20, torso=-2, head=-5, f=(0, -4), tf=-3), P(t + 0.27, "io", t + 0.36, torso=0, head=14, f=(4, -2)), P(0.96, "io", 0.985, torso=2, head=9, f=(13, -6), tf=-4))
    d["act_mine"] = clip(3.2, P(0.12, "io", 0.2, torso=-2, head=-8), P(0.30, "io", 0.36, torso=-1, head=5), P(0.52, "io", 0.60, torso=1, head=2, n=(16, 0)), P(0.72, "io", 0.80, torso=-2, head=-6, n=(16, 0)))
    d["act_drum"] = clip(1.7, *[q for i in range(4) for q in (P(0.14 + 0.13 * i, "out", None, tn=12, n=(0, -10)), P(0.20 + 0.13 * i, "in", None, tn=0, n=(0, 0)))])
    d["act_over"] = clip(2.4, P(0.2, "io", 0.66, torso=-2, head=-9, f=(2, -4)))
    d["guest"] = loop(4.8, P(0.0, "io", 0.45, torso=-3, head=-7, f=(2, -5), tf=-4), P(0.56, "io", 0.93, torso=-2, head=-3, f=(2, -4), tf=-3))
    return d


# ================================================================== the people of the yard (rig px here are 0.45 of the keepers': a leg is 150)
def folk(mass, carries, rate, hands, acts, gap, dyn=None, **kw):
    d = {"mass": mass, "carries": carries, "sway": 0.0, "runs": False, "knees": True, "grips": [], "hands": hands, "dyn": dict({"skirt": {"g": 0.25, "z": 0.6, "max": 2.5, "i": 0.5, "f": 3.0}}, **(dyn or {})),
         "life": {"breath": {"rate": rate, "deep": 1.0}, "gap": gap, "acts": acts}}
    d.update(kw)
    return d


# he bows and sinks under what he carries, and comes up looking the other way. YardLife turns the picture at the bottom of it, about his feet: so at that moment his head is
# exactly over them (x, lean: what brings it there on each drawing), and what he carries is drawn in to his middle; then nothing jumps sideways when he is turned.
def ROUND(x=-8, lean=-7, down=13, **held):      # straight down by the knees, his back upright: a bow threw his head out past his feet, and it jumped twice that when he was turned
    k = dict(pel=(x, down), torso=lean, head=lean + 6, **held)
    return clip(0.95, P(0.40, "io", None, **k), P(0.60, "lin", None, **k))


def two_steps(*parts):
    """How the rest of him goes as he walks: a loop of two steps (the near foot passes the other at 0 and is out in front at a quarter; the far one half a turn later), laid on while he goes ("walk", MotionPlayer.going)."""
    return loop(1.0, *parts)


DEEP = 2.6      # out in the cold with a load: seen from across the yard, his shoulders go (grader O: nothing moved for 3 to 4 s)


def novice():
    """Fourteen, and two pails of water on a yoke. He walks so as not to spill: short steps, and the pails go their own way. Standing, he gets his shoulders under it again."""
    d = folk(1.0, "steady", 20, {"n": "yoke", "f": "yoke"}, {"act_shrug": 3, "act_look": 2}, [1.5, 3.0], dyn={"pail_n": {"g": 1.0, "z": 0.16, "max": 22.0, "i": 1.0, "f": 1.0}, "pail_f": {"g": 1.0, "z": 0.16, "max": 22.0, "i": 1.0, "f": 1.0}}, gait={"step": 0.34, "lift": 0.02})
    d["idle"] = loop(6.0, P(0.0, "io", None, pel=(-3, 2), torso=1, head=1, yoke=1.2), P(0.17, "io", 0.24, pel=(1, 4), torso=3, head=5, yoke=0.2), P(0.42, "io", 0.50, pel=(4, 2), torso=2, head=7, yoke=-1.2), P(0.66, "io", 0.74, pel=(0, 4), torso=3, head=-3, yoke=-0.2))
    d["walk"] = two_steps(P(0.0, "io", None, torso=2, head=3, yoke=1.4), P(0.5, "io", None, torso=2, head=4, yoke=-1.4))
    d["life"]["breath"]["deep"] = DEEP
    d["act_shrug"] = clip(1.5, P(0.2, "io", None, pel=(0, 6), torso=3, head=5), P(0.38, "snap", 0.44, pel=(0, -1), torso=-1, head=0, yoke=2), P(0.62, "io", None, pel=(0, 3), torso=1, head=2, yoke=-1))
    d["act_look"] = clip(1.8, P(0.22, "io", 0.66, head=-9, torso=-1))
    d["round"] = ROUND()
    return d


SACK = [46, 6]


def porter():
    """A sack of meal on one shoulder; he has carried a thousand. The weight sits, the free arm swings to answer it."""
    d = folk(1.5, "steady", 16, {"n": "sack"}, {"act_hitch": 4, "act_wipe": 2}, [1.5, 3.5], gait={"step": 0.66, "lift": 0.07})
    d["idle"] = loop(7.0, P(0.0, "io", None, pel=(-4, 3), torso=3, head=2, upperarm_f=5), P(0.16, "io", 0.23, pel=(0, 6), torso=5, head=7, upperarm_f=-2), P(0.40, "io", 0.50, pel=(5, 4), torso=4, head=6, upperarm_f=-6), P(0.68, "io", 0.76, pel=(0, 2), torso=2, head=-3, upperarm_f=1))
    d["walk"] = two_steps(P(0.25, "io", None, torso=5, head=3, upperarm_f=-18, forearm_f=-10), [{"t": 0.35, "e": "io", "b": {"sack": 5.0}}], [{"t": 0.52, "e": "io", "b": {"sack": 1.2}}], P(0.75, "io", None, torso=5, head=4, upperarm_f=18, forearm_f=-3), [{"t": 0.85, "e": "io", "b": {"sack": -4.6}}])
    d["life"]["breath"]["deep"] = DEEP
    d["act_hitch"] = clip(1.4, P(0.2, "io", None, pel=(0, 7), torso=6, head=6), P(0.36, "snap", 0.42, pel=(0, -1), torso=0, head=0, sack=-3), P(0.52, "in", None, pel=(0, 6), torso=4, head=3, sack=1), P(0.7, "io", None, pel=(0, 3), torso=3, head=2))
    d["act_wipe"] = clip(2.2, P(0.24, "io", 0.60, torso=1, head=-9, upperarm_f=5), P(0.74, "io", 0.80, torso=2, head=4, upperarm_f=-3))      # (his arm is drawn in two that part at the elbow: it can not come up to his brow, and held out it offered something to nobody. He looks up to see how far it still is)
    d["round"] = ROUND(-14, -8)
    for k in d["round"]["keys"]:      # the sack comes round behind his neck to the middle as he goes down, and there he is turned: it jumped its own length across
        k["s"] = {"sack": SACK}
    return d


def pilgrim():
    """He has walked from somewhere far and it shows in how well he does it: the staff goes out, the staff stays, he comes up to it."""
    d = folk(1.0, "steady", 13, {"n": "room"}, {"act_far": 3, "act_lean": 2}, [2.0, 4.0], dyn={"cloak": {"g": 0.7, "z": 0.4, "max": 8.0, "i": 0.9, "f": 1.6}, "scrip": {"g": 0.8, "z": 0.3, "max": 10.0, "i": 0.9, "f": 1.2}}, gait={"step": 0.72, "lift": 0.07})
    d["idle"] = loop(8.0, P(0.0, "io", None, pel=(4, 3), torso=3, head=3, upperarm_f=3), P(0.16, "io", 0.22, pel=(1, 5), torso=4, head=7, upperarm_f=0), P(0.40, "io", 0.50, pel=(-4, 2), torso=0, head=-4, upperarm_f=-4), P(0.68, "io", 0.76, pel=(-1, 0), torso=-2, head=-6, upperarm_f=-1))
    # the staff is on the ground for a step and a half and goes back past him; then it is swung out before him
    d["walk"] = two_steps(P(0.0, "io", None, torso=4, head=2, n=(20, -2), tn=-13, upperarm_f=-2, forearm_f=-7), P(0.25, "lin", None, torso=4, head=2, n=(3, 0), tn=-1, upperarm_f=-16, forearm_f=-10), P(0.46, "lin", None, torso=3, head=3, n=(-10, -2), tn=8, upperarm_f=8, forearm_f=-5), P(0.60, "io", None, torso=3, head=3, n=(-8, -15), tn=6, upperarm_f=15, forearm_f=-3), P(0.90, "io", None, torso=4, head=2, n=(19, -10), tn=-12, upperarm_f=8, forearm_f=-5))
    d["life"]["breath"]["deep"] = DEEP
    d["act_far"] = clip(2.8, P(0.2, "io", 0.7, pel=(2, -1), torso=-2, head=-9))
    d["act_lean"] = clip(3.2, P(0.24, "io", 0.72, pel=(1, 9), torso=3, head=8, n=(5, 4)))      # his weight on it by the knees: bent over it the staff stood out of the crown of his hat
    d["round"] = ROUND(-6, -7, n=(-28, 3), tn=6)
    return d


def sweeper():
    """Old, hooded, in no hurry: there will be leaves tomorrow. The back does the work: a long stroke out, a short one home, the broom tapped clean on the stones."""
    d = folk(0.9, "frail", 14, {"n": "torso", "f": {"on": "broom", "one": "forearm_f"}}, {"act_tap": 3, "act_back": 3}, [4.0, 8.0], gait={"step": 0.5})
    d["idle"] = loop(4.4, P(0.0, "io", 0.06, pel=(-5, 2), torso=1, head=9, n=(4, -7), tn=-12), P(0.36, "io", 0.42, pel=(8, 6), torso=6, head=3, n=(25, 0), tn=-35), P(0.56, "io", 0.60, pel=(1, 2), torso=3, head=11, n=(8, -10), tn=-17),
                     P(0.80, "io", 0.84, pel=(7, 5), torso=5, head=3, n=(23, 0), tn=-33))
    d["walk"] = two_steps(P(0.0, "io", None, torso=5, head=9, n=(17, -13), tn=-20), P(0.5, "io", None, torso=5, head=10, n=(17, -11), tn=-19))
    d["act_tap"] = clip(1.7, *[q for i in range(3) for q in (P(0.16 + 0.17 * i, "io", None, pel=(-3, 1), torso=-3, head=1, n=(9, -5), tn=-9), P(0.24 + 0.17 * i, "in", None, pel=(-3, 3), torso=-1, head=3, n=(9, 1), tn=-9))])
    d["act_back"] = clip(3.4, P(0.24, "io", 0.6, pel=(-3, -2), torso=-7, head=-12, n=(2, 2), tn=4))      # straightens, as far as it goes
    d["round"] = ROUND()
    return d


def kneeler():
    """At the stone where they are written down. She rocks a very little, as people do who have been at it since dawn; one bead, and the next; and bows to the ground of her patience."""
    d = folk(0.9, "stately", 10, {"n": "torso", "f": "torso"}, {"act_bow": 4, "act_up": 2}, [4.0, 9.0])
    ks = []
    for i in range(4):
        ks += [P(0.02 + 0.235 * i, "io", 0.10 + 0.235 * i, torso=3, head=8, n=(0, 0), f=(0, 0)), P(0.13 + 0.235 * i, "io", 0.215 + 0.235 * i, torso=0, head=5, n=(0, -2), f=(0, -2), tn=-2, tf=-2)]
    d["idle"] = loop(11.0, *ks)
    d["act_bow"] = clip(5.0, P(0.24, "io", 0.64, torso=11, head=18, n=(0, -2), f=(0, -2)), P(0.88, "io", None, torso=0, head=2))
    d["act_up"] = clip(4.0, P(0.24, "io", 0.7, torso=-5, head=-13, n=(0, 0), f=(0, 0)))
    return d


def crone():
    """All her weight is on the stick. The cough takes her every so often from the knees up; afterwards she looks round to see who heard."""
    d = folk(0.8, "frail", 19, {"n": "room", "f": "room"}, {"act_cough": 3, "act_peer": 3}, [3.0, 7.0], robed=True)
    d["idle"] = loop(8.0, P(0.0, "io", 0.28, pel=(3, 4), torso=3, head=5), P(0.36, "io", 0.50, pel=(-4, 1), torso=-2, head=-7), P(0.58, "io", 0.72, pel=(-3, 1), torso=-1, head=1), P(0.80, "io", 0.94, pel=(-1, 3), torso=2, head=10))
    d["act_cough"] = clip(2.8, P(0.10, "io", None, pel=(-1, 0), torso=-3, head=-4), *[q for i in range(3) for q in (P(0.17 + 0.14 * i, "snap", None, pel=(2, 4), torso=8, head=14), P(0.25 + 0.14 * i, "io", None, pel=(1, 3), torso=4, head=8))], P(0.72, "io", 0.86, pel=(-1, 1), torso=-1, head=-8))
    d["act_peer"] = clip(3.0, P(0.2, "io", 0.42, pel=(3, 2), torso=4, head=-8), P(0.54, "io", 0.74, pel=(3, 2), torso=4, head=-2))
    return d


def beggar():
    """Blind; he works by ear. The bowl is held out and kept there. When there are steps he turns his face to them, and it goes out a little farther, and he shakes it once so you hear how
    little is in it."""
    d = folk(0.8, "frail", 17, {"n": "torso"}, {"act_shake": 4, "act_hear": 3}, [3.0, 7.0], dyn={"bowl": {"g": 0.5, "z": 0.7, "max": 6.0, "i": 0.3, "f": 3.0}})
    d["idle"] = loop(9.0, P(0.0, "io", 0.38, pel=(-2, 2), torso=3, head=6, n=(-3, 3)), P(0.46, "io", 0.56, pel=(-4, 1), torso=-2, head=-9, n=(-3, 2)), P(0.66, "io", 0.90, pel=(5, 4), torso=9, head=-3, n=(13, -9), tn=-4))
    d["act_shake"] = clip(2.0, P(0.2, "io", 0.26, pel=(3, 2), torso=6, head=-2, n=(8, -6)), *[P(0.32 + 0.055 * i, "io", None, pel=(3, 2), torso=6, head=-2, n=(8 + (5 if i % 2 else -5), -6 + (i % 2) * 2), tn=(8 if i % 2 else -8)) for i in range(5)], P(0.62, "io", 0.8, pel=(3, 2), torso=6, head=2, n=(8, -5)))
    d["act_hear"] = clip(2.6, P(0.12, "snap", 0.62, torso=-2, head=-10, n=(0, -2)))
    return d


def digger():
    """Between two graves. Both hands and his chin's weight on the spade; the back is let down and eased up again; he looks along the row at what is still to do."""
    d = folk(1.3, "steady", 13, {"n": "room", "f": "room"}, {"act_ease": 3, "act_row": 2}, [4.0, 8.0])
    d["idle"] = loop(8.0, P(0.0, "io", 0.40, pel=(3, 3), torso=3, head=7), P(0.52, "io", 0.92, pel=(-2, 2), torso=1, head=2))
    d["act_ease"] = clip(3.0, P(0.24, "io", 0.60, pel=(-4, 0), torso=-6, head=-10), P(0.80, "io", None, pel=(1, 3), torso=2, head=5))
    d["act_row"] = clip(2.6, P(0.2, "io", 0.66, torso=1, head=-8))
    return d


def wounded():
    """On his back under somebody's cloak. Nothing goes but the breath, which is short, and now and then his head, which cannot find the place where it does not hurt."""
    d = {"mass": 1.0, "sway": 0.0, "runs": False, "knees": False, "grips": [], "hands": {}, "dyn": {}, "life": {"breath": {}, "gap": [5.0, 10.0], "acts": {"act_turn": 1}}}
    def B(t, e, till=None, up=0.0, roll=0.0):
        """up: how high the breath lifts chest and hands (the head stays lying); roll: the head turned on the cushion about the back of the skull, not about the neck."""
        a, (x, y) = math.radians(roll), (17.0, -13.0)
        k = {"t": t, "e": e, "b": {"head": roll}, "s": {"chest": [0, round(-up, 2)], "head": [round(x - (x * math.cos(a) - y * math.sin(a)), 2), round(y - (x * math.sin(a) + y * math.cos(a)) + up, 2)]}}
        return [k] + ([dict(k, t=till, e="lin")] if till else [])
    d["idle"] = loop(2.3, B(0.0, "io", 0.14), B(0.42, "io", 0.48, up=3.0), B(0.84, "io"))
    d["act_turn"] = clip(4.2, B(0.14, "io", 0.34, roll=13, up=1.5), B(0.50, "io", 0.66, roll=-9), B(0.80, "io", 0.84, roll=3))
    return d


def abbot():
    """At the rail before the candles, his head bandaged. He has stopped asking for himself. The head goes down over his hands a little at a time and is lifted again to the light."""
    d = person(1.2, 9, 0.8, {"n": "room", "f": "room"}, {"act_up": 3, "act_bow": 2}, [6.0, 12.0], robed=True)
    d["idle"] = loop(11.0, P(0.0, "io", 0.20, torso=0, head=2), P(0.38, "io", 0.62, torso=2, head=8), P(0.76, "io", 0.94, torso=0, head=1))
    d["act_up"] = clip(4.0, P(0.24, "io", 0.66, torso=-2, head=-9))
    d["act_bow"] = clip(3.6, P(0.26, "io", 0.60, torso=3, head=13))
    return d


SETS = {k: v for k, v in globals().items() if callable(v) and k in ("hild", "wenna", "wenna_table", "godric", "lucan", "aldric", "ide", "hosteller", "fenn", "fenn_table",
                                                                     "novice", "porter", "pilgrim", "sweeper", "kneeler", "crone", "beggar", "digger", "wounded", "abbot")}

if __name__ == "__main__":
    json.dump({"left": LEFT}, open(os.path.join(OUT, "abbey.json"), "w"), indent=1)
    for k in sys.argv[1:] or SETS:
        d = SETS[k]()
        json.dump(d, open(os.path.join(OUT, f"abbey_{k}.json"), "w"), indent=1)
        print("wrote", k, len([c for c in d.values() if isinstance(c, dict) and "keys" in c]), "clips")
