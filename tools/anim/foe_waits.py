#!/usr/bin/env python3
"""How every enemy waits (2026-12-31): an idle, one to three small acts and a breath of its own for each of the figures that still shared the old three-degree sway of their kind.
All 290 were looked at (whole.py); each line below says what THIS one does while it does nothing. Written into data/motions/waits.json, which MotionPlayer lays over any set that has no "life"
of its own. A figure that gets a set of its own (revamp_foes.py) takes its line out of here.

Cole's rules hold: a pose is reached and held; weight first; only what is water, weed, smoke or tail flows; nobody bobs. Everything is said in groups ("reach" the striking arm, "oreach" the
other, "head", "jaw", "tail", "wing", "fore"), signed so that more is toward the heroes and down, or in bones by name; nothing is tied to how a figure is drawn today.
  python3 tools/anim/foe_waits.py            writes the file        --who lists who has nothing yet"""
import json, math, os, random, sys

HERE = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(HERE, "..", "..", "data", "motions")
RIGS = os.path.join(HERE, "..", "..", "data", "rigs_li")


def Q(t, till=None, e="io", pel=None, off=None, torso=None, head=None, w=None, o=None, wh=None, oh=None, jaw=None, tail=None, wing=None, fore=None, drop=None, b=None, s=None):
    """A way of being, reached at t, held until `till`. head is where the face points: it takes back what the chest turns. w / o the striking and the other arm, wh / oh those hands."""
    k = {"t": round(t, 4), "e": e}
    B = dict(b or {})
    if torso is not None: B["torso"] = torso
    if head is not None and torso is not None: B["head"] = round(head - torso, 2)
    g = {n: v for n, v in (("reach", w), ("oreach", o), ("wh", wh), ("oh", oh), ("jaw", jaw), ("tail", tail), ("wing", wing), ("fore", fore)) if v is not None}
    if head is not None and torso is None: g["head"] = head
    if B: k["b"] = B
    if g: k["g"] = g
    if s: k["s"] = {a: list(v) for a, v in s.items()}
    if pel is not None: k["pel"] = list(pel)
    if off is not None: k["off"] = list(off)
    if drop is not None: k["drop"] = drop
    return [k] if till is None else [k, dict(k, t=round(till, 4), e="lin")]


REST = {"snap": "flick", "out": "settle"}      # out of standing still: Motion.curve


def clip(dur, *parts, **kw):
    keys = [dict(k, e=REST.get(k["e"], k["e"])) for p in parts for k in p]
    return dict({"dur": round(dur, 2), "keys": sorted(keys, key=lambda k: k["t"]), "plant": True}, **kw)


def loop(dur, *parts, **kw):
    return clip(dur, *parts, loop=True, **kw)


def rep(n, t0, step, *what):
    """n times over: each of what is a function of (time, which)."""
    return [k for i in range(n) for f in what for k in f(t0 + step * i, i)]


# ================================================================== how a man (or what was one) stands, by temper. r: his own random numbers, so no two keep the same time
def lumbering(r, crouch=0, reach=1.0):
    T, a = r.uniform(7.6, 9.4), r.uniform(0.9, 1.15)
    return loop(T, Q(0, .34, pel=(-6 * a, 3 + crouch), torso=0, head=1, w=0, o=0, wh=0), Q(.47, .60, pel=(8 * a, 9 + crouch), torso=4 * a, head=4, w=4 * reach, o=-3 * reach, wh=-3), Q(.66, .82, "out", pel=(7 * a, 6 + crouch), torso=1, head=-5, w=2 * reach, o=-2, wh=-2),
                Q(.95, None, pel=(-5 * a, 4 + crouch), torso=0, head=1, w=0, o=0, wh=0))


def stately(r, up=0, reach=1.0):
    T = r.uniform(10, 13)
    return loop(T, Q(0, .27, pel=(0, 0), torso=-1 + up, head=-2, w=0, o=0, wh=0), Q(.32, .52, pel=(1, 1), torso=0 + up, head=6, w=2 * reach, o=0, wh=1), Q(.585, .80, pel=(-2, 0), torso=-2 + up, head=-9, w=-2 * reach, o=2 * reach, wh=-1), Q(.87, .95, pel=(-1, 0), torso=-1 + up, head=-2, w=0, o=0, wh=0))


def steady(r, crouch=0, reach=1.0):
    T, a = r.uniform(5.8, 7.4), r.choice([1, 1, -1])
    return loop(T, Q(0, .28, pel=(-3 * a, 3 + crouch), torso=0, head=0, w=0, o=0, wh=0), Q(.36, .56, "out", pel=(6 * a, 7 + crouch), torso=3, head=1, w=6 * reach, o=-4 * reach, wh=-5), Q(.63, .88, pel=(-6 * a, 4 + crouch), torso=-2, head=-5, w=-4 * reach, o=3 * reach, wh=3))


def swift(r, crouch=6, reach=1.0):
    T = r.uniform(2.9, 3.8)
    return loop(T, Q(0, .22, pel=(-4, crouch), torso=2, head=0, w=0, o=0, wh=0), Q(.29, .46, "out", pel=(6, crouch + 5), torso=6, head=-4, w=7 * reach, o=-6 * reach, wh=-4), Q(.51, .60, "out", pel=(4, crouch + 1), torso=3, head=5, w=2 * reach, o=2 * reach, wh=2),
                Q(.67, .90, "out", pel=(-7, crouch + 4), torso=1, head=-6, w=-6 * reach, o=5 * reach, wh=5))


def skulking(r, crouch=9, reach=1.0):
    T = r.uniform(4.8, 6.4)
    return loop(T, Q(0, .24, pel=(-3, crouch), torso=5, head=2, w=0, o=0, wh=0), Q(.275, .42, "out", pel=(-3, crouch), torso=5, head=-9, w=0, o=0, wh=0), Q(.51, .64, pel=(5, crouch + 6), torso=9, head=1, w=6 * reach, o=-4 * reach, wh=-4), Q(.675, .76, "out", pel=(5, crouch + 6), torso=9, head=-8, w=6 * reach, o=-4 * reach, wh=-4),
                Q(.86, .95, pel=(-4, crouch + 1), torso=5, head=3, w=-2, o=1, wh=1))


def shambling(r, crouch=2, reach=1.0):
    T, a = r.uniform(5.8, 7.4), r.uniform(.85, 1.2)
    return loop(T, Q(0, .10, pel=(-9 * a, 3 + crouch), torso=-5 * a, head=-7, w=-3 * reach, o=3 * reach), Q(.22, .30, pel=(4, 11 + crouch), torso=7 * a, head=15, w=5 * reach, o=-5 * reach), Q(.37, .46, "out", pel=(11 * a, 6 + crouch), torso=6 * a, head=3, w=7 * reach, o=-3 * reach),
                Q(.58, .66, pel=(7 * a, 13 + crouch), torso=10 * a, head=20, w=6 * reach, o=-4), Q(.74, .80, "snap", pel=(3, 5 + crouch), torso=1, head=-6, w=1, o=0), Q(.92, .97, pel=(-7 * a, 8 + crouch), torso=-1, head=6, w=-1, o=2))


def frail(r, crouch=3, reach=1.0):
    T = r.uniform(5, 6.6)
    tr = lambda t0, n, base: [k for i in range(n) for k in Q(t0 + i * .011, None, "lin", torso=base[0] + (.5 if i % 2 else -.5), head=base[1] + (1.1 if i % 2 else -1.1), w=(1.2 if i % 2 else -1.2) * reach, o=(1.4 if i % 2 else -1.4) * reach)]
    return loop(T, Q(0, .02, pel=(-2, crouch), torso=2, head=3, w=0, o=0), tr(.08, 12, (2, 3)), Q(.24, .30, pel=(-2, crouch), torso=2, head=3, w=0, o=0), Q(.42, .46, pel=(4, crouch + 5), torso=7, head=10, w=2, o=-2), tr(.50, 14, (7, 10)), Q(.68, .72, pel=(4, crouch + 5), torso=7, head=10, w=2, o=-2),
                Q(.80, .92, pel=(0, crouch + 1), torso=1, head=-7, w=0, o=0))


def clockwork(r, n=8, a=1.0):
    """Nothing between the ticks; then it has moved."""
    T, ks = n * r.uniform(.8, 1.1), []
    P_ = [(0, 0, 0, 0), (2, -4, 4, 0), (4, -8, 8, -3), (4, 4, 8, -6), (1, 8, 4, -6), (-2, 2, 0, -3), (-2, -6, -4, 0), (0, -3, -4, 3)]
    for i in range(n):
        t, (to, he, w, o) = i / n, [v * a for v in P_[i % 8]]
        ks += Q(t + .15 / n, None, "out", pel=(0, 2.4), torso=to * 1.3, head=he * 1.25, w=w * 1.2, o=o * 1.2) + Q(t + .30 / n, t + 1 / n if i < n - 1 else 1.0, "io", pel=(0, 0), torso=to, head=he, w=w, o=o)
    return loop(T, ks)


def drifting(r, rise=9, reach=1.0):
    T = r.uniform(6, 8)
    return loop(T, Q(0, None, "flow", off=(0, 0), torso=-1, head=2, w=-4 * reach, o=3 * reach), Q(.25, None, "flow", off=(-5, -rise), torso=2, head=6, w=3 * reach, o=-4 * reach), Q(.5, None, "flow", off=(0, -2), torso=1, head=-5, w=6 * reach, o=2 * reach), Q(.75, None, "flow", off=(6, -rise * .8), torso=-3, head=-8, w=-2 * reach, o=5 * reach), plant=False)


def hovering(r, beat=.55, rise=8, n=6, wing=20):
    """On wings, with a man's body under them: beats, and a stretch of holding still on the air in which it sinks."""
    ks = []
    for i in range(n):
        t = i * .72 / n
        ks += Q(t, None, "io", wing=-wing) + Q(t + .36 * .72 / n, None, "out", wing=wing)
    ks += Q(.74, None, "io", wing=-wing * .5) + Q(.80, .94, "out", wing=-wing * .7)
    ks += Q(0, None, "flow", off=(0, 2), torso=2, head=3, w=0, o=0) + Q(.3, None, "flow", off=(4, -rise), torso=0, head=-3, w=-4, o=3) + Q(.68, None, "flow", off=(-3, -rise * 1.4), torso=-2, head=-6, w=3, o=-3) + Q(.92, None, "flow", off=(-1, 6), torso=4, head=2, w=5, o=-4)
    return loop(beat * n / .72, ks, plant=False)


def rooted(r, turn=5, reach=1.0):
    """Goes nowhere: all of it is in the turn of the trunk and the reach."""
    T = r.uniform(7, 9.5)
    return loop(T, Q(0, .22, torso=0, head=2, w=0, o=0, wh=0), Q(.32, .52, torso=turn, head=6, w=6 * reach, o=-5 * reach, wh=-4), Q(.60, .84, torso=-turn * .8, head=-8, w=-5 * reach, o=5 * reach, wh=3))


# ------------------------------------------------------------------ what a man does of a sudden (small acts). a: how much
def look(a=12, T=2.4): return clip(T, Q(.14, .64, "out", torso=-2, head=-a))
def scan(a=10, T=3.4): return clip(T, Q(.10, .34, "out", torso=-2, head=-a), Q(.42, .52, torso=1, head=a * .5), Q(.60, .80, "out", torso=-1, head=-a * .7))
def heft(a=14, T=1.8, side="w"): return clip(T, Q(.16, None, pel=(0, 6), torso=2, **{side: a * .3}), Q(.38, .48, "out", pel=(0, -1), torso=-3, head=-2, **{side: -a}), Q(.60, None, "in", pel=(0, 8), torso=3, head=2, **{side: a * .35}), Q(.74, .80, pel=(0, 3), torso=1, head=0, **{side: 0}))
def shake(a=12, n=3, T=1.9, side="w", hand=False):
    c = side + "h" if hand else side
    return clip(T, *[Q(.16 + .16 * i, None, "io", torso=-1, head=-2, **{c: -a}) + Q(.24 + .16 * i, None, "io", torso=1, head=-1, **{c: a * .8}) for i in range(n)], Q(.24 + .16 * n, None, torso=0, head=0, **{c: 0}))
def tap(n=2, a=10, T=1.7, side="w"): return clip(T, *[Q(.14 + .22 * i, None, "io", pel=(0, -1), torso=-2, head=0, **{side: -a}) + Q(.24 + .22 * i, .27 + .22 * i, "in", pel=(0, 5), torso=1.5, head=1, **{side: a * .3}) for i in range(n)])
def stamp(T=1.2, h=20): return clip(T, Q(.22, None, pel=(-3, 2), torso=-3, head=-3), Q(.38, None, "in", pel=(3, 10), torso=4, head=-2), Q(.62, None, pel=(2, 7), torso=3, head=-4), feet={"thigh_n": [[.08, .38, 6, -h]]})
def shrug(T=1.6, a=1.0): return clip(T, Q(.20, None, pel=(0, 8 * a), torso=5 * a, head=7), Q(.36, .42, "snap", pel=(0, -2), torso=-3 * a, head=-2, w=-3, o=-3), Q(.56, None, "in", pel=(0, 7 * a), torso=3 * a, head=3, w=1, o=1), Q(.76, None, pel=(0, 2), torso=1, head=0, w=0, o=0))
def cough(n=3, T=2.4, a=1.0): return clip(T, Q(.10, None, torso=-3, head=-4), *[Q(.17 + .15 * i, None, "snap", pel=(1, 6 * a), torso=8 * a, head=15 * a, o=5) + Q(.25 + .15 * i, None, "io", pel=(0, 2), torso=3, head=7, o=1) for i in range(n)], Q(.78, .86, torso=-1, head=-3, o=0))
def laugh(n=4, T=2.0, a=1.0): return clip(T, Q(.12, None, "out", torso=-6 * a, head=-14 * a, jaw=10), *[Q(.20 + .12 * i, None, "io", pel=(0, 3), torso=-3 * a, head=-9 * a, jaw=2) + Q(.26 + .12 * i, None, "io", pel=(0, 0), torso=-6 * a, head=-14 * a, jaw=12) for i in range(n)], Q(.80, .88, "io", torso=2, head=3, jaw=0))
def bow(a=18, T=3.6): return clip(T, Q(.24, .62, pel=(2, 4), torso=a * .55, head=a), Q(.88, None, torso=-1, head=-3))
def sniff(n=3, T=2.0): return clip(T, Q(.14, None, "out", torso=3, head=-9), *[Q(.24 + .13 * i, None, "snap", torso=3.5, head=-13) + Q(.32 + .13 * i, None, "io", torso=3, head=-8) for i in range(n)], Q(.82, None, torso=0, head=2))
def roll(T=2.2, a=1.0): return clip(T, Q(.22, .28, torso=3 * a, head=12 * a), Q(.50, None, torso=-3 * a, head=-10 * a), Q(.58, .66, "snap", torso=-3 * a, head=-15 * a))
def twitch(T=1.5, a=1.0): return clip(T, Q(.08, .34, "snap", torso=2, head=15 * a, o=6), Q(.42, .74, "snap", torso=-2, head=-7 * a, o=-2))
def shiver(T=1.7, n=8, a=1.0): return clip(T, Q(.14, None, pel=(0, 5), torso=5, head=8, w=-4, o=-6), *[Q(.20 + .055 * i, None, "lin", torso=5 + (1.4 if i % 2 else -1.4) * a, head=8 + (2.4 if i % 2 else -2.4) * a, w=-4 + (2 if i % 2 else -2), o=-6 + (2.5 if i % 2 else -2.5)) for i in range(n)], Q(.78, None, pel=(0, 1), torso=0, head=0, w=0, o=0))
def beckon(T=2.0, a=16, side="o"): return clip(T, Q(.18, None, torso=2, head=-3, **{side: -a}), Q(.32, None, "io", **{side: a * .2}), Q(.46, None, "io", **{side: -a}), Q(.60, None, "io", **{side: a * .2}), Q(.74, .82, torso=2, head=-4, **{side: -a * .7}))
def raise_(side="w", a=22, T=2.8, head=-6): return clip(T, Q(.22, .62, pel=(0, 0), torso=-3, head=head, **{side: -a}), Q(.86, None, torso=0, head=0, **{side: 2}))
def sag(T=4.4): return clip(T, Q(.30, None, "io", pel=(0, 4), torso=4, head=12), Q(.55, .62, "io", pel=(0, 8), torso=7, head=23, w=4, o=4), Q(.66, .82, "snap", pel=(0, 0), torso=-2, head=-7, w=-3, o=-2))
def count(n=4, T=2.6): return clip(T, *[Q(.12 + .16 * i, .17 + .16 * i, "out", torso=1, head=6 - 3 * i, o=-4) + Q(.22 + .16 * i, None, "io", torso=1, head=9 - 3 * i, o=1) for i in range(n)])
def lean(T=2.8, a=1.0): return clip(T, Q(.24, .62, pel=(9 * a, 6), torso=9 * a, head=-3, w=-2, o=4), Q(.84, None, "out", pel=(-3, 1), torso=-2, head=-3, w=0, o=0))
def sway(T=3.6, a=1.0): return clip(T, *[Q(.10 + .2 * i, None, "io", pel=((9 if i % 2 else -9) * a, 5), torso=(4 if i % 2 else -4) * a, head=(-4 if i % 2 else 5), w=(4 if i % 2 else -4), o=(-4 if i % 2 else 4)) for i in range(4)])
def feint(T=1.4, a=1.0): return clip(T, Q(.20, None, pel=(-9, 7), torso=-5 * a, head=2, w=-20 * a), Q(.34, .50, "snap", pel=(12, 12), torso=8 * a, head=-6, w=10 * a), Q(.78, None, pel=(0, 4), torso=0, head=-2, w=0))
def wince(T=2.0): return clip(T, Q(.08, None, "snap", pel=(-4, 9), torso=6, head=14, o=-9), Q(.40, None, "lin", pel=(-4, 9), torso=6, head=12, o=-9), Q(.72, None, pel=(0, 2), torso=0, head=-4, o=0))
def haul(n=2, T=2.6): return clip(T, *[Q(.14 + .3 * i, None, "io", pel=(6, 9), torso=8, head=-2, w=6, o=6) + Q(.30 + .3 * i, .34 + .3 * i, "in", pel=(-10, 13), torso=-7, head=4, w=-9, o=-9) for i in range(n)], Q(.88, None, pel=(0, 2), torso=0, head=0, w=0, o=0))
def scratch(n=5, T=1.9, side="o"): return clip(T, Q(.16, None, torso=2, head=9, **{side: -15}), *[Q(.24 + .08 * i, None, "io", torso=2, head=9, **{side: -15 + (6 if i % 2 else -4)}) for i in range(n)], Q(.78, None, torso=0, head=-3, **{side: 0}))
def preen(n=3, T=1.6, a=16): return clip(T, Q(.12, None, "out", torso=-2, head=-6, wing=a), *[Q(.22 + .14 * i, None, "io", wing=-a * .5) + Q(.29 + .14 * i, None, "io", wing=a) for i in range(n)], Q(.80, None, torso=0, head=0, wing=0))
def still_(T=2.6): return clip(T, Q(.05, .70, "snap", pel=(0, 0), torso=0, head=-4, w=-2, o=-2))      # stops dead, listening
def blows(T=3.0): return clip(T, Q(.22, None, "io", torso=-5, head=-7, o=-4), Q(.34, .60, "in", torso=6, head=2, o=4), Q(.80, None, torso=0, head=0, o=0))      # a breath drawn and let go: horn, whistle, pipe


# ================================================================== beasts on their legs
def hound(r, pant=True, low=6, T=None):
    """Weight on the toes, the nose working. pant: the jaw goes, fast; else it opens and shuts slowly."""
    T = T or r.uniform(3.6, 4.8)
    ks = Q(0, .20, head=low, pel=(-3, 0), tail=-4, drop=.03) + Q(.28, .46, "out", head=-6, pel=(5, 0), tail=10, drop=.0) + Q(.54, .70, "out", head=low + 7, pel=(-6, 0), tail=-9, drop=.10) + Q(.78, .92, "out", head=low - 3, pel=(1, 0), tail=6, drop=.05)
    if pant:
        n = int(T / .30)
        for i in range(n):
            ks += Q(i / n, None, "io", jaw=2) + Q((i + .5) / n, None, "io", jaw=20)
    else:
        ks += Q(0, .3, jaw=0) + Q(.38, .5, jaw=20) + Q(.58, .95, jaw=1)
    return loop(T, ks)


def cattle(r, a=1.0, T=None):
    """A great weight on four posts. The head goes round to a thing, and stays; it chews."""
    T = T or r.uniform(8, 10.5)
    ks = Q(0, .24, head=2 * a, pel=(-5, 0), tail=-5, drop=.02) + Q(.33, .50, head=13 * a, pel=(8, 0), tail=9, drop=.09) + Q(.58, .66, head=9 * a, pel=(6, 0), tail=-11, drop=.06) + Q(.75, .92, head=-9 * a, pel=(-7, 0), tail=5, drop=.01)
    n = 9
    for i in range(n):
        ks += Q(i / n * .62, None, "io", jaw=0) + Q((i + .5) / n * .62, None, "io", jaw=19)
    return loop(T, ks)


def stag(r, a=1.0):
    T = r.uniform(9, 11)
    return loop(T, Q(0, .30, head=0, pel=(-4, 0), tail=0, jaw=0, drop=.03), Q(.335, .52, "out", head=-10 * a, pel=(-7, 0), tail=8, jaw=0, drop=.0), Q(.62, .78, head=12 * a, pel=(7, 0), tail=-4, jaw=18, drop=.08), Q(.88, .95, head=1, pel=(-3, 0), tail=2, jaw=1, drop=.03))


def gaping(idle, a=16):
    """The same, with a mouth that falls open and is shut again."""
    def f(r):
        c = idle(r)
        return dict(c, keys=sorted(c["keys"] + Q(0, .30, jaw=0) + Q(.40, .54, "io", jaw=a) + Q(.60, .70, "in", jaw=1) + Q(.80, .86, "io", jaw=a * .7) + Q(.95, None, "io", jaw=0), key=lambda k: k["t"]))
    return f


def toad(r):
    """All breath: the throat fills, holds, goes; between breaths it is a stone."""
    T = r.uniform(5, 6.4)
    return loop(T, Q(0, .28, drop=.10, head=0, jaw=0, b={"throat": 0}), Q(.44, .60, "io", drop=.0, head=-5, jaw=3, b={"throat": 9}), Q(.70, None, "in", drop=.13, head=3, jaw=19, b={"throat": -4}), Q(.78, .95, "out", drop=.10, head=0, jaw=0, b={"throat": 0}))


def scuttler(r, legs, claws=(), eyes=(), body="body"):
    """Stop and start: some of the feet pick themselves up and tap, the claws open and shut, everything stops."""
    T = r.uniform(3.4, 4.6)
    ks = []
    legs = list(legs)
    for i, l in enumerate(legs):
        t = r.uniform(.02, .86)
        a = r.choice([-1, 1]) * r.uniform(5, 9)
        ks += Q(max(0, t - .02), None, "io", b={l: 0}) + Q(t + .025, None, "out", b={l: a}) + Q(t + .055, None, "in", b={l: 0})
        if t < .5:
            t2 = t + r.uniform(.2, .4)
            ks += Q(t2 - .02, None, "lin", b={l: 0}) + Q(t2 + .02, None, "out", b={l: -a}) + Q(t2 + .05, None, "in", b={l: 0})
    for i, c in enumerate(claws):
        t = .08 + .3 * i
        ks += Q(t, None, "io", b={c: 0}) + Q(t + .05, None, "out", b={c: -13}) + Q(t + .08, None, "snap", b={c: 4}) + Q(t + .13, None, "out", b={c: -11}) + Q(t + .16, None, "snap", b={c: 0}) + Q(min(t + .5, .97), None, "lin", b={c: 0})
    for i, c in enumerate(eyes):
        ks += Q(.02 + .1 * i, .3, "out", b={c: 7}) + Q(.36 + .06 * i, .6, "out", b={c: -9}) + Q(.68, .94, "out", b={c: 3})
    ks += Q(0, .24, b={body: 0}) + Q(.30, .52, "out", b={body: 2.2}) + Q(.58, .92, "out", b={body: -1.8})
    # and off it goes, two hands' breadth to the side, all the feet at once, and stops dead; and back
    for a, x0, x1 in ((.27, 0, 1.0), (.60, 1.0, -.55), (.90, -.55, 0)):
        x = 15
        ks += Q(a, None, "lin", off=(x * x0, 0)) + Q(a + .035, None, "lin", off=(x * (x0 * .45 + x1 * .55), -3)) + Q(a + .065, None, "out", off=(x * x1, 0))
        for i, l in enumerate(legs):
            w = 1 if i % 2 else -1
            ks += Q(a, None, "lin", b={l: 0}) + Q(a + .016, None, "lin", b={l: 11 * w}) + Q(a + .033, None, "lin", b={l: -11 * w}) + Q(a + .049, None, "lin", b={l: 9 * w}) + Q(a + .066, None, "out", b={l: 0})
    return loop(T, ks)


def snarl(T=1.9, a=1.0): return clip(T, Q(.12, None, "out", head=10 * a, jaw=6, drop=.10, tail=-6), Q(.24, .56, "snap", head=6 * a, jaw=24 * a, drop=.10, tail=-10), Q(.66, None, "snap", jaw=0), Q(.84, None, head=0, drop=.0, tail=0))
def snap_(T=1.2): return clip(T, Q(.22, None, "out", head=-9, jaw=26, drop=.02), Q(.34, .48, "snap", head=13, jaw=0, drop=.08), Q(.76, None, head=0, drop=.0))
def shake_head(T=1.5, n=5, a=1.0): return clip(T, Q(.10, None, head=5, tail=6), *[Q(.18 + .1 * i, None, "io", head=(9 if i % 2 else -7) * a, tail=(-8 if i % 2 else 8), jaw=(6 if i % 2 else 2)) for i in range(n)], Q(.80, None, head=0, tail=0, jaw=0))
def paw(T=1.7, n=2): return clip(T, Q(.08, None, head=8, jaw=0), *[Q(.16 + .22 * i, None, "out", fore=15, head=10) + Q(.28 + .22 * i, None, "in", fore=-6, head=8, jaw=5) for i in range(n)], Q(.76, None, fore=0, head=0, jaw=0))
def nose(T=2.6, n=4): return clip(T, Q(.16, None, head=20, drop=.06, jaw=0), *[Q(.24 + .1 * i, None, "io", head=(17 if i % 2 else 22)) for i in range(n)], Q(.68, .82, "out", head=-9, drop=.0, tail=8))
def howl(T=3.0): return clip(T, Q(.12, None, head=10, jaw=0, drop=.08), Q(.30, .66, "out", head=-27, jaw=22, drop=.0, tail=-8), Q(.76, None, head=-12, jaw=4), Q(.90, None, head=0, jaw=0, tail=0))
def prick(T=2.2): return clip(T, Q(.07, .66, "snap", head=-11, tail=7, jaw=0))      # something moved, over there
def lash(T=1.6, n=3): return clip(T, *[Q(.12 + .2 * i, None, "io", tail=16) + Q(.22 + .2 * i, None, "io", tail=-14) for i in range(n)], Q(.84, None, tail=0))
def bellow(T=2.6): return clip(T, Q(.16, None, head=12, jaw=0, drop=.07), Q(.32, .60, "out", head=-14, jaw=20, drop=.0, tail=12), Q(.80, None, head=0, jaw=0, tail=0))
def sink(T=2.4, a=.30): return clip(T, Q(.24, .54, drop=a, head=6), Q(.70, None, "out", drop=.0, head=-7), Q(.84, None, head=0))


# ================================================================== what hangs in the air on wings
def flight(r, beat=.5, n=5, wing=24, rise=9, glide=.24, x=5, jaw=False):
    """Beats that lift it, then it holds its wings and sinks. rise px."""
    ks, g0 = [], 1 - glide
    for i in range(n):
        t = i * g0 / n
        ks += Q(t, None, "io", wing=-wing, tail=3) + Q(t + .40 * g0 / n, None, "out", wing=wing, tail=-3)
    if glide > .02:
        ks += Q(g0 + .02, None, "io", wing=-wing * .55) + Q(g0 + .25 * glide, 1 - .25 * glide, "out", wing=-wing * .75)
    ks += Q(0, None, "flow", off=(0, 3), head=2) + Q(g0 * .5, None, "flow", off=(x, -rise), head=-3) + Q(g0, None, "flow", off=(-x * .5, -rise * 1.3), head=-5) + Q(1 - glide * .3, None, "flow", off=(-x, 5), head=5)
    if jaw:
        ks += Q(0, .4, jaw=0) + Q(.5, .62, jaw=14) + Q(.7, .98, jaw=0)
    return loop(beat * n / g0, ks, plant=False)


def perched(r, wing=5):
    """Sits. The head goes in jerks; a wing is settled."""
    T = r.uniform(5, 6.6)
    return loop(T, Q(0, .16, "out", head=0, wing=0, tail=0, jaw=0), Q(.20, .34, "snap", head=-10, wing=0, tail=3, jaw=0), Q(.38, .50, "snap", head=7, wing=-wing, tail=0, jaw=11), Q(.54, .70, "snap", head=2, wing=wing, tail=-4, jaw=0), Q(.76, .94, "snap", head=-6, wing=0, tail=2, jaw=0))


def swoop(T=1.9, a=1.0): return clip(T, Q(.16, None, off=(-8, -14 * a), wing=-20, head=-8), Q(.42, None, "in", off=(26 * a, 12), wing=-34, head=10, jaw=14), Q(.62, None, "out", off=(14, -18 * a), wing=26, head=-6, jaw=0), Q(.84, None, off=(0, -4), wing=0, head=0), plant=False)
def screech(T=1.6): return clip(T, Q(.14, None, "out", head=-14, wing=18, jaw=8), Q(.26, .54, "snap", head=8, wing=26, jaw=24), Q(.70, None, head=0, wing=0, jaw=0))
def beats(T=2.4, n=3, lift=15): return clip(T, Q(.12, None, "io", wing=-10, head=5, off=(0, 4)), *[Q(.24 + .2 * i, None, "io", wing=30, head=-3, off=(0, 2 if i == 0 else -lift * .35)) + Q(.31 + .2 * i, None, "in", wing=-22, head=6, off=(2, -lift)) for i in range(n)], Q(.88, None, "in", wing=0, head=0, off=(0, 0)), plant=False)      # each stroke lifts all of it, and it comes down between
def ruffle(T=1.4, n=4, a=12): return clip(T, *[Q(.10 + .16 * i, None, "io", wing=a, head=4, tail=6) + Q(.18 + .16 * i, None, "io", wing=-a * .6, head=-3, tail=-5) for i in range(n)], Q(.84, None, wing=0, head=0, tail=0))


# ================================================================== many of one kind, and what has no limbs
def swarm(r, bones, far=10, T=6.0, turn=5, still=.0, wings=(), beat=.16, flap=34, up=.6):
    """Each goes its own round in its own time (whole parts of T, so that the loop closes) and no two together. still: the share of them that sit it out."""
    ks = []
    for b in bones:
        if r.random() < still:
            continue
        m, p = r.choice([1, 1, 2, 2, 3]), r.random()
        ax, ay, a = far * r.uniform(.5, 1.1), far * up * r.uniform(.5, 1.1), turn * r.uniform(.5, 1.2) * r.choice([-1, 1])
        n = 4 * m
        for i in range(n):
            q = (i / n + p) % 1.0
            f = 2 * math.pi * i / 4
            ks += Q(q, None, "flow", s={b: (round(ax * math.cos(f), 1), round(ay * math.sin(f), 1))}, b={b: round(a * math.sin(f + .6), 1)})
    for w in wings:
        n = max(2, round(T / (beat * r.uniform(.85, 1.2))))
        sgn = -1 if w.endswith("_f") or "_f_" in w else 1
        for i in range(n):
            ks += Q(i / n, None, "io", b={w: flap * sgn * .6}) + Q((i + .45) / n, None, "io", b={w: -flap * sgn})
    return loop(T, merge(ks), plant=False)


def merge(ks):
    """Keys at the same moment with the same ease are one key: a swarm would be a file of thousands."""
    at = {}
    for k in ks:
        q = at.setdefault((k["t"], k["e"]), {"t": k["t"], "e": k["e"]})
        for c, v in k.items():
            if c in ("b", "g", "s"): q.setdefault(c, {}).update(v)
            elif c not in ("t", "e"): q[c] = v
    return list(at.values())


def coil(r, segs, a=4.0, T=None, hold=.30, jaw=None, grow=1.25, step=.75, waves=1):
    """A wave up a body that has nothing but a back; then it stops, drawn up, and that is worse. The part before the head moves most."""
    T = T or r.uniform(6, 8)
    ks, m = [], len(segs)
    for i, s_ in enumerate(segs):
        amp = a * (grow ** (i / max(1, m - 1) * 2 - 1))
        for q in range(4 * waves):
            t = (q / (4 * waves)) * (1 - hold)
            ks += Q(t, None, "flow", b={s_: round(amp * math.sin(2 * math.pi * q / 4 - i * step), 2)})
        end = round(amp * (-.9 if i > m * .55 else .7), 2)
        ks += Q(1 - hold + .05, 1 - .10, "io", b={s_: end})
    if jaw:
        ks += Q(0, .3, jaw=0) + Q(.40, .52, "out", jaw=16) + Q(.60, .72, "snap", jaw=1) + Q(1 - hold + .06, .92, "out", jaw=9)
    return loop(T, merge(ks), plant=False)


def rear(segs, T=2.2, a=5, jaw=True):
    """Drawn back, held, and let forward again without having struck."""
    k = lambda x: {s: round(x * (a if i < len(segs) / 2 else a * 1.4), 1) for i, s in enumerate(segs)}
    j = (lambda v: dict(jaw=v)) if jaw else (lambda v: {})
    return clip(T, Q(.24, .54, "out", b=k(-1), **j(20)), Q(.64, None, "snap", b=k(.8), **j(0)), Q(.84, None, b=k(0)), plant=False)


def parts(T, *beats, **kw):
    """By hand: (t, till, ease, {bone: degrees}, {bone: (dx, dy)}) ..."""
    return loop(T, *[Q(t, till, e, b=b, s=(sh[0] if sh else None)) for t, till, e, b, *sh in beats], **kw)


def turnwheel(T, wheels):
    """What goes round goes round: {bone: whole turns in T}."""
    return [k for b, n in wheels.items() for k in Q(0, None, "lin", b={b: 0}) + Q(1.0, None, "lin", b={b: 360 * n})]


# ================================================================== who does what. key: (idle, {act: clip}, [least, most seconds between acts], (breaths a minute, how deep))
def I(f, *a, **k):
    g = lambda r: f(r, *a, **k)
    g.kind = f.__name__
    return g
LEGS = lambda *p, n=4, j="": [f"leg_{s}{i}{j}" for s in p for i in range(1, n + 1)]
seq = lambda b, a, z: [f"{b}{i}" for i in range(a, z + 1)]
W = {}
# ---- swift
W["berserker"] = (I(swift, 8, 1.2), dict(roar=laugh(5, 1.8, 1.2), axes=tap(2, 16, 1.2, "o"), neck=roll(1.4, 1.3), feint=feint(1.1, 1.2)), [1.5, 3.5], (26, 1.5))      # chewing his own shield, had he one
W["charred_destrier"] = (I(hound, False, 4, 5.0), dict(paw=paw(), shake=shake_head(), snort=bellow(1.8)), [2.5, 5.5], (15, 1))
W["cinder_hound"] = (I(hound, True, 8), dict(snarl=snarl(), nose=nose(), shake=shake_head()), [2, 5], (24, 1))
W["courier"] = (lambda r: loop(5.2, *[Q(t, t2, e, torso=to, head=he, o=o, b={"neck": n, "tail": ta, "body": bo, "head_r": hr}) for t, t2, e, to, he, o, n, ta, bo, hr in
                 ((0, .22, "io", 2, 0, 0, 0, 0, 0, 0), (.30, .46, "out", -3, 0, -8, -9, 10, -1.6, -8), (.54, .66, "out", 4, 0, 6, 7, -9, 1.2, 5), (.74, .92, "out", 1, 0, -3, -4, 6, -.6, -4))]), dict(late=scan(12, 2.2), spur=shake(12, 2, 1.3, "o")), [3, 6], (16, 1))      # late already, on a horse that will not stand
W["eelkin"] = (I(hound, False, 4), dict(snap=snap_(), low=sink(2.0, .2), prick=prick()), [2, 4.5], (20, 1))
W["flower_strewer"] = (I(swift, 3, 1.1), dict(skip=sway(2.0, .9), strew=shake(20, 2, 1.7), sweet=bow(12, 2.2)), [2, 4], (20, .8))      # she has been told to smile, and has not been told to stop
W["gate_mastiff"] = (I(hound, True, 5, 4.4), dict(snarl=snarl(1.7, 1.2), chain=snap_(1.0), prick=prick()), [2, 4.5], (22, 1.2))
W["glacier_wolverine"] = (I(hound, True, 9, 3.8), dict(snarl=snarl(), nose=nose(2.2, 5), shake=shake_head(1.3, 6)), [2, 4], (22, 1.1))
W["hearth_cat"] = (lambda r: loop(5.0, Q(0, .26, tail=-4, head=3, jaw=0, drop=.02), Q(.32, .50, "out", tail=9, head=-5, jaw=17, drop=.0), Q(.55, .62, "snap", tail=-10, head=8, jaw=3, drop=.10), Q(.70, .94, "out", tail=5, head=1, jaw=0, drop=.06)), dict(hiss=snarl(1.6, 1.1), lash=lash(), swat=snap_(1.0)), [2, 4.5], (20, .9))
W["ladys_fool"] = (lambda r: loop(3.6, Q(0, .16, pel=(-5, 3), torso=-3, head=9, w=0, o=-6), Q(.22, .40, "out", pel=(4, 0), torso=4, head=-11, w=8, o=7), Q(.46, .62, "out", pel=(6, 6), torso=-2, head=8, w=-6, o=-9), Q(.68, .92, "out", pel=(-3, 2), torso=2, head=-6, w=4, o=3)), dict(laugh=laugh(6, 1.9, 1.1), bow=bow(20, 1.8), rattle=shake(14, 4, 1.4, "o", True)), [1.5, 3.5], (22, .8))
W["lapdog"] = (I(hound, True, 3, 3.4), dict(yap=snap_(.8), sneeze=shake_head(1.0, 4, 1.2), sulk=sink(3.0, .22)), [1.5, 3.5], (34, 1.2))
W["lead_dog"] = (I(hound, True, 2, 3.4), dict(pull=paw(1.2, 2), howl=howl(2.6), prick=prick(1.6)), [2, 4.5], (26, 1.1))      # it wants to be off
W["magma_hound"] = (I(hound, True, 10, 4.4), dict(snarl=snarl(2.0, 1.1), shake=shake_head(1.6, 5, 1.1), howl=howl()), [2.5, 5], (20, 1.2))
W["mantis_duelist"] = (lambda r: loop(5.6, *[Q(t, t2, e, b={"prothorax": p, "coxa_n": a, "femur_n": f, "tibia_n": c, "coxa_f": -a * .7, "femur_f": f * .6, "tibia_f": -c * .5, "abdomen": -p * .8, "wings": w, "leg_mn": p * .4, "leg_hf": -p * .4}) for t, t2, e, p, a, f, c, w in
                 ((0, .22, "io", 0, 0, 0, 0, 0), (.26, .44, "out", 6, -8, 6, -8, 2), (.47, .60, "snap", -4, 6, -9, 10, -2), (.70, .80, "io", -7, 9, -11, 6, 0), (.83, .95, "snap", 3, -3, 3, -4, 5))], plant=False),
                 dict(bow=clip(2.4, Q(.2, .5, b=dict(prothorax=11, coxa_n=-12, coxa_f=12)), Q(.62, None, "snap", b=dict(prothorax=-6, coxa_n=8, coxa_f=-6)), plant=False), wipe=clip(1.8, *[Q(.14 + .14 * i, None, "io", b=dict(tibia_n=(-16 if i % 2 else 8), femur_n=6, prothorax=4)) for i in range(5)], plant=False)), [2.5, 5], (14, .8))      # she salutes; it is a mistake to salute back
W["patroness_monkey"] = (lambda r: loop(4.4, Q(0, .18, torso=0, head=3, w=0, o=0, b=dict(tail_1=-4, tail_2=-6, tail_3=-8)), Q(.23, .36, "snap", torso=-2, head=-10, w=5, o=-4, b=dict(tail_1=5, tail_2=8, tail_3=12)), Q(.42, .60, "snap", torso=5, head=13, w=-7, o=7, b=dict(tail_1=-3, tail_2=6, tail_3=-12)), Q(.65, .92, "snap", torso=1, head=-5, w=3, o=2, b=dict(tail_1=3, tail_2=-8, tail_3=9))),
                 dict(shriek=laugh(6, 1.5, 1.2), pick=scratch(7, 1.6), mine=twitch(1.0, .8)), [1.5, 3.5], (28, .9))
W["plague_wolf"] = (I(hound, True, 9, 4.6), dict(snarl=snarl(2.0, 1.1), nose=nose(3.0, 5), howl=howl(3.4)), [2.5, 5], (18, 1.3))
W["pond_swan"] = (None, dict(hiss=screech(1.8), ruffle=ruffle(1.8, 5, 9)), [3, 6], (14, .8))
W["powder_monkey"] = (I(swift, 7), dict(look=scan(13, 2.0), hitch=shrug(1.2, .8), whistle=blows(1.8)), [2, 4], (28, 1.2))      # out of breath: he has run from the magazine
W["rift_hound"] = (I(hound, False, 6, 3.6), dict(snarl=snarl(1.6, 1.2), snap=snap_(.9), gone=prick(1.4)), [1.5, 4], (24, 1))
W["snow_hare"] = (lambda r: loop(4.6, Q(0, .14, b=dict(body=0, ear_n=0, ear_f=0, fore_n=0, fore_f=0)), Q(.17, .34, "snap", b=dict(body=-3, ear_n=11, ear_f=-7, fore_n=5, fore_f=-3)), *[Q(.38 + .04 * i, None, "io", b=dict(body=-2 + (1 if i % 2 else -1), ear_n=-8)) for i in range(4)], Q(.58, .74, "snap", b=dict(body=3, ear_n=-9, ear_f=10, fore_n=-4, fore_f=6)), Q(.80, .95, "snap", b=dict(body=0, ear_n=4, ear_f=3, fore_n=0, fore_f=0))),
                 dict(thump=clip(1.2, *[Q(.14 + .2 * i, None, "out", b=dict(body=-4, ear_n=-6, ear_f=-6)) + Q(.24 + .2 * i, None, "in", b=dict(body=3, ear_n=5, ear_f=5)) for i in range(3)])), [2, 5], (40, .6))
W["storm_shade"] = (I(swift, 5, 1.4), dict(jolt=twitch(.9, 1.6), crackle=shiver(1.2, 12, 1.6), reach=lean(1.8, 1.2)), [1.2, 3], (10, .4))      # lightning that has learned to stand like a man, badly
# ---- skulking
W["dowser"] = (I(skulking, 6, .7), dict(dip=tap(3, 9, 2.2), listen=still_(), mutter=count(3)), [3, 6], (13, .8))      # the rod dips; he did not do that
W["eel_catcher"] = (I(skulking, 8), dict(stab=feint(1.3, .7), wipe=scratch(4), look=look(10)), [3, 6], (14, 1))
W["familiar"] = (I(hound, False, 4, 5.4), dict(tug=shake_head(1.4, 4, .9), bow=nose(2.0, 2), stare=prick(3.0)), [3, 6], (12, .7))
W["frog_catcher"] = (I(skulking, 10, .8), dict(hop=shrug(1.1, .9), still=still_(2.4), jab=feint(1.2, .6)), [2.5, 5], (17, 1))
W["frost_selkie"] = (gaping(I(skulking, 5, 1.2), 11), dict(want=beckon(2.8, 14, "w"), weep=bow(12, 4.0), cold=shiver(1.8, 9, .8)), [3, 6], (9, .9))      # it is her skin she wants
W["gas_burner"] = (lambda r: loop(8, Q(0, .30, torso=0, head=4, w=0, o=0), Q(.40, .62, torso=3, head=-5, w=-6, o=-4), Q(.66, .72, "snap", torso=-2, head=7, w=3, o=2), Q(.80, .95, torso=-1, head=9, w=2, o=1)), dict(higher=raise_("w", 9, 3.2, -10), flinch=wince(1.8)), [4, 8], (18, .9))      # the flame goes up slowly toward the roof: if it is blue, he runs
W["highwayman"] = (lambda r: loop(7, Q(0, .28, torso=0, head=0, w=0, o=0), Q(.36, .52, "out", torso=1.5, head=1, w=3, o=2), Q(.57, .72, "out", torso=-1.5, head=-2, w=-3, o=-2), Q(.80, .95, torso=1, head=2, w=1, o=1)), dict(cheek=lean(2.6, .4), look=look(9, 1.8)), [4, 8], (9, .6))
W["hypocaust_stoker"] = (lambda r: loop(5.4, Q(0, .16, torso=0, head=2, w=0, o=0), Q(.30, .38, "io", torso=7, head=-2, w=9, o=6), Q(.50, .58, "in", torso=-4, head=6, w=-7, o=-6), Q(.68, .74, torso=3, head=-3, w=5, o=3), Q(.84, .95, "in", torso=-2, head=5, w=-4, o=-3)), dict(wipe=scratch(4, 1.8), cough=cough()), [3.5, 7], (22, 1.2))
W["leech_barber"] = (I(skulking, 5, .9), dict(rub=shake(9, 5, 1.6, "o"), choose=count(4, 2.4), lean=lean(2.6)), [2.5, 5], (15, .8))      # hands always washing themselves
W["mole_catcher"] = (lambda r: loop(8.4, Q(0, .34, torso=4, head=13, w=0, o=0), Q(.38, .60, "snap", torso=5, head=8, w=-2, o=-1), Q(.70, .82, torso=1, head=-6, w=1, o=0), Q(.92, None, torso=4, head=12, w=0, o=0)), dict(now=feint(1.0, .6), shush=still_(2.8)), [4, 8], (8, .6))      # still. it comes up again just there
W["pale_hunter"] = (lambda r: loop(9, Q(0, .36, torso=0, head=0, w=0, o=0), Q(.45, .66, torso=-1.5, head=-3, w=-4, o=-2), Q(.72, .94, "out", torso=1.5, head=2, w=3, o=2)), dict(track=lean(3.4, .35), breath=blows(3.2)), [5, 9], (6, .8))      # he has been drawing that bow since the ice came
W["pearl_diver"] = (lambda r: loop(7.4, Q(0, .26, torso=0, head=2, w=0, o=0), Q(.36, .52, torso=5, head=-4, w=4, o=-8), Q(.60, .74, "out", torso=-3, head=-9, w=-6, o=6), Q(.86, .95, torso=1, head=0, w=0, o=0)), dict(gulp=blows(2.8), jerk=twitch(1.3)), [3, 6], (5, 1.8))      # holds his breath, still
W["rat_catcher"] = (I(skulking, 5, .8), dict(shake=shake(8, 3, 1.6), whistle=blows(2.2), look=scan(11, 2.8)), [3, 6], (15, .9))
W["wrecker"] = (lambda r: loop(7.6, Q(0, .24, torso=2, head=2, w=0, o=0), Q(.34, .52, torso=-2, head=-7, w=-11, o=4), Q(.60, .70, torso=4, head=0, w=5, o=-3), Q(.78, .92, "out", torso=1, head=-9, w=-3, o=2)), dict(signal=shake(11, 3, 2.2), heft=heft(12, 1.6, "o")), [3, 6], (13, 1))      # the light, held up, and lowered: come in, come in, it is safe
# ---- skittering
W["brood_mother"] = (I(scuttler, LEGS("n", "f"), ["chelicera_n", "chelicera_f"], ["palp_n", "palp_f"]), dict(brood=clip(2.0, *[Q(.12 + .1 * i, None, "io", b=dict(abdomen=(4 if i % 2 else -4), brood=(-5 if i % 2 else 5))) for i in range(7)], plant=False), rear=clip(1.8, Q(.2, .55, "out", b=dict(body=-6, leg_n1=14, leg_f1=14, chelicera_n=12, chelicera_f=12)), Q(.7, None, "in", b=dict(body=2, leg_n1=0, leg_f1=0)), plant=False)), [2, 4.5], (12, .6))
W["crypt_rats"] = (lambda r: loop(3.8, merge([k for i in range(1, 6) for p in [r.uniform(0, .25)] for k in (Q(.02 + p, .14 + p, "snap", b={f"rat_{i}_head": -9, f"rat_{i}_tail": 8}) + Q(.20 + p, .30 + p, "snap", b={f"rat_{i}_head": 7, f"rat_{i}_tail": -9}) + Q(.36 + p, .52 + p, "snap", b={f"rat_{i}_head": r.uniform(-4, 4), f"rat_{i}": r.uniform(-3, 3), f"rat_{i}_tail": 4}) + Q(.60 + p, .72 + p, "out", b={f"rat_{i}_head": -4, f"rat_{i}": 0, f"rat_{i}_tail": -5}))] + Q(0, .4, b=dict(candle=2)) + Q(.5, .9, b=dict(candle=-3))), plant=False), {}, [3, 6], (0, 0))
W["fuse_imp"] = (I(swift, 7, 1.3), dict(giggle=laugh(6, 1.4, 1.1), wave=shake(16, 4, 1.4), jump=shrug(.9, 1.3)), [1.2, 3], (34, .8))
W["kettle_crab"] = (I(scuttler, [f"leg_{s}{i}_1" for s in "nf" for i in range(1, 5)], ["claw_n_3", "claw_f_3"], ["eyes"]), dict(boil=clip(1.6, *[Q(.1 + .08 * i, None, "io", b=dict(body=(1.6 if i % 2 else -1.6))) for i in range(9)], plant=False)), [2, 4.5], (0, 0))
W["pit_crawler"] = (lambda r: loop(4.6, merge(coil(r, ["seg_f1", "seg_f2", "seg_f3"], 3.5, 4.6)["keys"] + scuttler(r, LEGS("", n=20, j=""), ["fang_n", "fang_f"], ["antenna_n", "antenna_f"], "seg_b1")["keys"]), plant=False), dict(rear=rear(["seg_b3", "seg_f1", "seg_f2", "seg_f3"], 1.8, 4, False)), [2, 4.5], (0, 0))
W["rift_crawler"] = (None, dict(rear=rear(["seg_b1", "seg_b2", "seg_f1", "seg_f2"], 1.8, 4, False)), [2, 4.5], (0, 0))
W["road_centipede"] = (lambda r: loop(5.0, merge(coil(r, ["seg_b2", "seg_b1"], 3, 5.0)["keys"] + scuttler(r, LEGS("", n=29, j=""), ["claw_n", "claw_f"], ["antenna_n", "antenna_f"], "seg_b3")["keys"]), plant=False), dict(rear=rear(["seg_b3", "seg_b2", "seg_b1"], 1.8, 4, False)), [2, 4.5], (0, 0))
W["salamander"] = (lambda r: loop(5.4, Q(0, .34, head=0, tail=-3, jaw=0, b=dict(spine_2=0)), Q(.37, .55, "snap", tail=7, jaw=11, b=dict(spine_2=-3)), Q(.60, .74, "snap", tail=-7, jaw=0, b=dict(spine_2=2)), Q(.80, .95, "snap", tail=3, jaw=0, b=dict(spine_2=0))), dict(lick=snap_(.9), lash=lash(1.6, 3)), [2, 4.5], (30, .6))
W["tide_crab"] = (I(scuttler, [f"leg_{s}{i}_1" for s in "nf" for i in range(2, 5)], ["leg_n1_1", "leg_f1_1"], ["eye_n", "eye_f"]), dict(clack=clip(1.3, *[Q(.12 + .18 * i, None, "out", b=dict(leg_n1_4=-12, leg_f1_4=-12)) + Q(.2 + .18 * i, None, "snap", b=dict(leg_n1_4=4, leg_f1_4=4)) for i in range(4)], plant=False)), [2, 4.5], (0, 0))
W["venom_spider"] = (None, dict(pluck=clip(1.6, *[Q(.1 + .12 * i, None, "io", b=dict(leg_n1=(7 if i % 2 else -5), leg_f1=(-6 if i % 2 else 6))) for i in range(6)], plant=False)), [2, 4.5], (0, 0))
# ---- flying
W["aurora_moth"] = (lambda r: loop(4.8, *[Q(i / 6 * .72, None, "io", b=dict(wing_fn=-16, wing_ff=14, wing_hn=-9, wing_hf=8)) + Q((i + .5) / 6 * .72, None, "io", b=dict(wing_fn=15, wing_ff=-13, wing_hn=9, wing_hf=-8)) for i in range(6)], Q(.76, .94, "out", b=dict(wing_fn=-20, wing_ff=18, wing_hn=-12, wing_hf=10)), Q(0, None, "flow", off=(0, 4), b=dict(body=2, abdomen=4)), Q(.4, None, "flow", off=(6, -12), b=dict(body=-3, abdomen=-4)), Q(.72, None, "flow", off=(-4, -16), b=dict(body=-1, abdomen=2)), Q(.94, None, "flow", off=(-3, 7), b=dict(body=4, abdomen=6)), plant=False), {}, [4, 8], (0, 0))
W["belfry_bats"] = (I(swarm, seq("bat_", 1, 12), 13, 5.0, 9), {}, [4, 8], (0, 0))
W["bellows_imp"] = (lambda r: loop(3.0, *[Q(i / 5, None, "io", b=dict(wing_n=-20, wing_f=18)) + Q((i + .42) / 5, None, "out", b=dict(wing_n=20, wing_f=-18)) for i in range(5)], Q(0, None, "flow", off=(0, 3), b=dict(lid=-5, body=2, tail=-6)), Q(.45, None, "flow", off=(4, -9), b=dict(lid=6, body=-3, tail=7)), Q(.55, None, "snap", b=dict(lid=-6)), Q(.8, None, "flow", off=(-3, -3), b=dict(lid=3, body=1, tail=-3, arm_n=5, arm_f=-5)), plant=False), {}, [3, 6], (0, 0))
W["harpy_matron"] = (I(perched, 9), dict(screech=screech(1.8), beats=beats(2.4, 3, 17), ruffle=ruffle(1.6, 5, 11)), [2, 4], (20, 1.2))
W["hive_drone"] = (lambda r: loop(3.2, *[Q(i / 20, None, "lin", b=dict(wing_n=-15, wing_f=14)) + Q((i + .5) / 20, None, "lin", b=dict(wing_n=15, wing_f=-14)) for i in range(20)], Q(0, None, "flow", off=(0, 2), b=dict(body=0, abdomen=-4, nectar=3)), Q(.3, None, "flow", off=(-7, -6), b=dict(body=-3, abdomen=4, nectar=-4)), Q(.55, .66, "out", off=(6, 5), b=dict(body=4, abdomen=-5, nectar=5, leg_n1=8, leg_f1=6)), Q(.85, None, "flow", off=(3, -5), b=dict(body=1, abdomen=2, nectar=0, leg_n1=0, leg_f1=0)), plant=False), {}, [3, 6], (0, 0))
W["kings_hawk"] = (None, dict(ruffle=ruffle(1.5, 4, 9), screech=screech()), [3, 6], (0, 0))
W["lantern_gnats"] = (lambda r: loop(6.0, merge(swarm(r, ["swarm", "tail_1", "tail_2"], 7, 6.0, 4)["keys"] + swarm(r, seq("gnat_", 1, 4), 14, 6.0, 8)["keys"] + Q(0, .3, b=dict(lantern=2)) + Q(.45, .6, b=dict(lantern=-3)) + Q(.75, .9, b=dict(lantern=1))), plant=False), {}, [4, 8], (0, 0))
W["moth_witch"] = (I(hovering, .85, 6, 4, 13), dict(shush=still_(2.6), eyes=preen(3, 2.0, 14)), [3, 6], (11, .7))
W["pyre_seraph"] = (I(hovering, 1.25, 7, 4, 12), dict(pour=raise_("w", 14, 3.0, -8), fold=preen(2, 2.8, 12)), [4, 8], (6, .7))
W["rime_gulls"] = (lambda r: loop(5.0, merge(swarm(r, [f"gull_{i}" for i in range(1, 5)], 15, 5.0, 7, wings=[f"gull_{i}_wing_{s}" for i in range(1, 5) for s in "nf"], beat=.62, flap=17)["keys"]), plant=False), {}, [4, 8], (0, 0))
W["scorched_doves"] = (I(swarm, seq("dove_", 1, 8), 13, 5.0, 10), {}, [4, 8], (0, 0))
W["spire_wasps"] = (lambda r: loop(3.6, merge(swarm(r, seq("wasp_", 1, 6), 10, 3.6, 7, wings=seq("wing_", 1, 6), beat=.14, flap=15)["keys"]), plant=False), {}, [4, 8], (0, 0))
W["storm_harpy"] = (I(flight, .62, 4, 22, 10, .26, 6), dict(swoop=swoop(), screech=screech(1.4)), [2.5, 5], (0, 0))
W["storm_petrels"] = (lambda r: loop(5.0, merge(swarm(r, seq("bird_", 1, 11), 9, 5.0, 8, .15)["keys"] + Q(0, .3, b=dict(dead=0, sail=0)) + Q(.5, None, "flow", b=dict(dead=1.5, sail=2)) + Q(.8, .95, b=dict(dead=-1, sail=-1))), plant=False), {}, [4, 8], (0, 0))
W["undercroft_bats"] = (lambda r: loop(4.4, merge(swarm(r, seq("bat_", 1, 6), 14, 4.4, 9, wings=[f"bat_{i}_wing_{s}" for i in range(1, 7) for s in "nf"], beat=.24, flap=20)["keys"]), plant=False), {}, [4, 8], (0, 0))
# ---- slithering
W["bath_leech"] = (I(coil, seq("seg_", 2, 6), 5, 7.0), dict(taste=rear(seq("seg_", 3, 6), 2.6, 5, False)), [3, 6], (0, 0))
W["blight_snails"] = (lambda r: loop(9.0, merge([k for i in range(1, 13) for p in [r.uniform(0, .5)] for d in [r.uniform(3, 7) * r.choice([-1, 1])] for k in Q(p * .3, p * .3 + .1, s={f"snail_{i}": (0, 0)}, b={f"snail_{i}": 0}) + Q(p * .3 + .4, p * .3 + .5, s={f"snail_{i}": (d, 0)}, b={f"snail_{i}": d * .6}) + Q(.92, .97, s={f"snail_{i}": (0, 0)}, b={f"snail_{i}": 0})] + Q(0, .4, b=dict(urn=0)) + Q(.6, .8, b=dict(urn=.8))), plant=False), {}, [5, 9], (0, 0))
W["fissure_worm"] = (I(coil, seq("seg_", 2, 8), 4, 6.4), dict(rear=rear(seq("seg_", 3, 8), 2.2, 4, False)), [3, 6], (0, 0))
W["ice_edge_orca"] = (lambda r: loop(7.0, Q(0, .26, b=dict(body=0, jaw=0, tail=0, flipper_n=0, flipper_f=0)), Q(.36, .50, b=dict(body=-3, jaw=13, tail=7, flipper_n=8, flipper_f=-5)), Q(.56, .62, "snap", b=dict(body=2, jaw=0, tail=-5, flipper_n=-4)), Q(.74, .92, b=dict(body=1, jaw=4, tail=4, flipper_n=2, flipper_f=2)), plant=False), dict(slap=clip(1.6, Q(.22, None, b=dict(tail=16)), Q(.36, .5, "in", b=dict(tail=-9, body=1.5)), Q(.7, None, b=dict(tail=0, body=0)), plant=False)), [3, 6], (0, 0))
W["leech_swarm"] = (lambda r: loop(6.0, merge([k for i, b in enumerate(["leech_1", "leech_2", "leech_3", "leech_4", "crawler"]) for q in range(4) for k in Q(((q + i * .7) / 4) % 1.0, None, "flow", b={b: round(8 * math.sin(math.pi / 2 * q), 1)})] + swarm(r, ["heap"], 1.5, 6.0, 1.5)["keys"]), plant=False), {}, [4, 8], (0, 0))
W["pit_adder"] = (I(coil, ["neck_1", "neck_2", "neck_3"], 6, 6.0, .4, True), dict(rear=rear(["neck_1", "neck_2", "neck_3"], 1.6, 6)), [2.5, 5], (0, 0))
W["rift_leviathan"] = (I(coil, seq("seg_", 2, 8), 3.4, 8.0, .28, True), dict(rear=rear(seq("seg_", 4, 8), 2.6, 4)), [3.5, 7], (0, 0))
W["sea_lice"] = (lambda r: loop(5.0, merge(swarm(r, seq("swarm_", 1, 3), 4, 5.0, 2.5)["keys"] + Q(0, .3, b=dict(hammock=-1.2)) + Q(.5, .8, b=dict(hammock=1.4))), plant=False), {}, [4, 8], (0, 0))
W["walrus_brute"] = (lambda r: loop(8.4, Q(0, .30, b=dict(chest=0, neck=0, tail=0, flipper_fn=0)), Q(.42, .58, b=dict(chest=3, neck=9, tail=4, flipper_fn=-3)), Q(.68, .90, b=dict(chest=-3, neck=-9, tail=-3, flipper_fn=3)), plant=False), dict(bellow=clip(2.8, Q(.18, None, b=dict(chest=3, neck=9)), Q(.34, .62, "out", b=dict(chest=-6, neck=-14, tail=6)), Q(.84, None, b=dict(chest=0, neck=0, tail=0)), plant=False), slap=clip(1.4, *[Q(.14 + .26 * i, None, "out", b=dict(flipper_fn=-13)) + Q(.26 + .26 * i, None, "in", b=dict(flipper_fn=3)) for i in range(2)], plant=False)), [3.5, 7], (9, .8))
# ---- drifting
W["candle_wraith"] = (lambda r: loop(5.6, Q(0, None, "flow", off=(0, 0), b=dict(skull=-3, jaw=0, crown=2)), Q(.22, None, "flow", off=(-6, -9), b=dict(skull=3, crown=-2)), Q(.30, .36, "out", b=dict(jaw=15)), Q(.44, .52, "snap", b=dict(jaw=1)), Q(.5, None, "flow", off=(0, -2), b=dict(skull=5, crown=2)), Q(.58, .66, "out", b=dict(jaw=20)), Q(.72, .95, "io", b=dict(jaw=0)), Q(.75, None, "flow", off=(6, -10), b=dict(skull=-6, crown=-3)), plant=False), {}, [3, 6], (0, 0))
W["choir_of_eyes"] = (lambda r: loop(7.0, merge([k for i in range(1, 11) for p in [r.uniform(0, .3)] for k in Q(p, p + .16, "snap", b={f"eye_{i}": r.uniform(-9, 9)}) + Q(p + .24, p + .40, "snap", b={f"eye_{i}": r.uniform(-9, 9)}) + Q(p + .48, .92, "out", b={f"eye_{i}": 0})] + Q(0, None, "flow", off=(0, 0), b=dict(cluster=-1.5)) + Q(.5, None, "flow", off=(0, -9), b=dict(cluster=1.5))), plant=False), {}, [4, 8], (0, 0))      # each looks where it likes; then all of them look at you
W["miasma_matriarch"] = (I(drifting, 11), dict(nod=bow(12, 3.0), pout=blows(3.0)), [4, 8], (8, .8))
W["rime_shade"] = (lambda r: loop(7.0, Q(0, None, "flow", b=dict(shade_1=0, shade_2=-3, arm_n_1=-5, arm_n_2=4, arm_f_1=5, arm_f_2=-3)), Q(.28, None, "flow", b=dict(shade_1=2, shade_2=4, arm_n_1=6, arm_n_2=-8, arm_f_1=-4, arm_f_2=7)), Q(.46, .60, "out", b=dict(shade_1=3, shade_2=7, arm_n_1=11, arm_n_2=-4, arm_f_1=8, arm_f_2=-6)), Q(.80, None, "flow", b=dict(shade_1=-2, shade_2=-6, arm_n_1=-8, arm_n_2=9, arm_f_1=-6, arm_f_2=5)), plant=False), {}, [4, 8], (0, 0))
W["spark_swarm"] = (lambda r: loop(4.0, merge(swarm(r, seq("spark_", 1, 8), 13, 4.0, 14)["keys"] + Q(0, None, "flow", off=(0, 0), b=dict(core=0)) + Q(.5, None, "flow", off=(0, -8), b=dict(core=7)) + Q(0, None, "lin", b=dict(arcs=0)) + Q(1.0, None, "lin", b=dict(arcs=-360))), plant=False), {}, [4, 8], (0, 0))
W["starless_eye"] = (lambda r: loop(6.4, Q(0, .20, "snap", s=dict(iris=(0, 0)), b=dict(lid_u=0, lid_l=0)), Q(.23, .40, "snap", s=dict(iris=(-9, -3))), Q(.43, .56, "snap", s=dict(iris=(-5, 7))), Q(.59, .72, "snap", s=dict(iris=(7, 1))), Q(.78, .95, "snap", s=dict(iris=(0, 0))), Q(.72, None, "io", b=dict(lid_u=0, lid_l=0)), Q(.755, None, "io", b=dict(lid_u=9, lid_l=-7)), Q(.80, None, "io", b=dict(lid_u=0, lid_l=0)),
                 Q(0, None, "flow", off=(0, 0), b=dict(body=0, trail_1=-6, trail_2=5, trail_3=-4)), Q(.33, None, "flow", off=(-4, -9), b=dict(body=-2, trail_1=6, trail_2=-7, trail_3=6)), Q(.66, None, "flow", off=(4, -4), b=dict(body=2, trail_1=-3, trail_2=6, trail_3=-8)), plant=False), {}, [4, 8], (0, 0))
W["steam_nymph"] = (I(drifting, 12, 1.3), dict(sigh=blows(3.4), turn=sway(4.4, .7)), [3.5, 7], (9, .8))
W["steam_wraith"] = (I(rooted, 5, 1.4), dict(boil=shiver(1.6, 10, 1.1), reach=lean(3.0)), [3, 6], (12, .9))
W["votive_lamp"] = (lambda r: loop(4.8, Q(0, None, "flow", off=(0, 0), b=dict(skull=4, mane=-3)), Q(.10, .16, "out", b=dict(jaw=16)), Q(.22, .28, "snap", b=dict(jaw=0)), Q(.25, None, "flow", off=(5, -8), b=dict(skull=-5, mane=4)), Q(.34, .38, "out", b=dict(jaw=12)), Q(.44, .6, "snap", b=dict(jaw=0)), Q(.5, None, "flow", off=(0, -3), b=dict(skull=-2, mane=-2)), Q(.72, .80, "out", b=dict(jaw=19)), Q(.75, None, "flow", off=(-5, -11), b=dict(skull=6, mane=3)), Q(.88, .97, "io", b=dict(jaw=0)), plant=False), {}, [3, 6], (0, 0))
W["weeping_nun"] = (I(drifting, 5, .8), dict(sob=cough(4, 3.0, .6), bead=count(3, 3.0), look=look(13, 3.0)), [3.5, 7], (11, 1.2))
W["weigher_of_souls"] = (None, {}, [5, 9], (0, 0))
# ---- frail
W["ash_pardoner"] = (I(frail, 5, .8), dict(rattle=shake(8, 4, 1.8), whisper=lean(2.8, .6), count=count(4)), [3, 6], (19, .9))
W["choirboy"] = (lambda r: loop(8.0, Q(0, .14, torso=0, head=4, w=0, jaw=0), Q(.18, .30, "out", torso=-2, head=-7, w=-3), Q(.36, .46, torso=-3, head=-10, w=-5), Q(.52, .56, "io", torso=2, head=9, w=2), Q(.64, .80, "out", torso=-2, head=-8, w=-3), Q(.90, .96, torso=1, head=6, w=1)), dict(page=shake(9, 1, 1.8, "o"), look=look(8, 1.6)), [4, 8], (13, 1.4))      # he sings; when the line ends he looks down for the next
W["fen_hag"] = (I(frail, 4, .9), dict(cackle=laugh(5, 2.0, .9), sniff=sniff(), poke=tap(2, 8, 1.8)), [3, 6], (17, 1))
W["old_sexton"] = (I(frail, 2, .7), dict(cough=cough(3, 2.8), lamp=raise_("o", 13, 3.0, -8), lean=lean(3.0, .6)), [3.5, 7], (15, 1.1))
W["pit_boy"] = (lambda r: loop(4.2, Q(0, .14, pel=(-3, 4), torso=2, head=4, w=0, o=0), Q(.24, .40, "io", pel=(3, 13), torso=7, head=10, w=3, o=7), Q(.50, .56, "out", pel=(4, 5), torso=1, head=-6, w=-3, o=-4), Q(.68, .92, pel=(-4, 9), torso=5, head=0, w=1, o=3)), dict(hitch=shrug(1.4, 1.2), wipe=scratch(3, 1.4)), [2, 4.5], (30, 1.7))      # the sack weighs more than he does
W["recanter"] = (I(frail, 6, .9), dict(shake=shiver(2.0, 12, 1.2), pray=bow(16, 3.4), start=twitch(1.2, .8)), [2.5, 5], (22, 1.1))
W["votive_pilgrim"] = (I(frail, 3, .8), dict(foot=wince(2.2), up=look(10, 2.8)), [3, 6], (18, 1.1))
# ---- clockwork
W["bronze_automaton"] = (I(clockwork, 6, 1.0), dict(wind=clip(2.0, *[Q(.12 + .16 * i, .20 + .16 * i, "snap", pel=(0, 3), torso=2 if i % 2 else -2, head=0, b=dict(key=-90 * (i + 1))) for i in range(4)], Q(1.0, None, "lin", b=dict(key=-360))), piston=tap(3, 9, 1.6, "o")), [3, 6], (0, 0))
W["gear_spider"] = (lambda r: dict(scuttler(r, [f"leg_{s}{i}_1" for s in "nf" for i in range(1, 5)], (), ["mandibles"])), dict(tick=clip(1.2, *[Q(.1 + .14 * i, .17 + .14 * i, "snap", b=dict(body=(2 if i % 2 else -2), mandibles=(7 if i % 2 else -5))) for i in range(5)], plant=False)), [2, 4.5], (0, 0))
W["rime_colossus"] = (I(clockwork, 5, 1.1), dict(wind=clip(2.4, *[Q(.12 + .17 * i, .22 + .17 * i, "snap", pel=(0, 3), torso=2 if i % 2 else -1, head=0, b=dict(key=90 * (i + 1))) for i in range(4)], Q(1.0, None, "lin", b=dict(key=360))), read=raise_("o", 10, 3.0, 9)), [4, 8], (0, 0))
W["talos_sentinel"] = (I(clockwork, 6, .9), dict(salute=raise_("w", 16, 2.0, 0), knock=tap(2, 12, 1.6, "o")), [4, 8], (0, 0))
# ---- shambling: the dead, the drowned, the used up. Weight falls from one foot to the other and is caught
W["ash_penitent"] = (I(shambling, 3, .8), dict(beat=tap(3, 14, 2.0), pray=bow(20, 3.6)), [3, 6], (16, 1.2))      # his own breast, his own fist
# the axe is heavier than he remembers: it sinks, and sinks, and is hauled up again
W["barrow_draugr"] = (lambda r: loop(8.4, Q(0, None, pel=(-3, 5), torso=-1, head=0, w=0, o=0), Q(.24, None, "io", pel=(1, 8), torso=2, head=3, w=9, o=3), Q(.46, None, "io", pel=(6, 12), torso=6, head=8, w=21, o=6), Q(.56, .60, "io", pel=(7, 13), torso=7, head=9, w=24, o=7),
                                      Q(.70, None, "out", pel=(-7, 3), torso=-5, head=-6, w=-7, o=-3), Q(.76, .84, "io", pel=(-5, 5), torso=-3, head=-3, w=0, o=0)), dict(neck=roll(2.4, 1.2), heft=heft(), wake=twitch(1.4, .8)), [3.5, 7], (0, 0))      # nothing in him has breathed for a long time
W["bellringer"] = (lambda r: loop(6.2, Q(0, .16, pel=(-4, 4), torso=2, head=4, w=0, o=0), Q(.24, .30, "in", pel=(5, 7), torso=6, head=8, w=11, o=-2), Q(.38, .46, "out", pel=(-3, 4), torso=0, head=-4, w=-9, o=2), Q(.54, .60, "in", pel=(4, 7), torso=5, head=8, w=9, o=-2), Q(.72, .92, pel=(-5, 5), torso=1, head=-9, w=-3, o=3)), dict(listen=still_(2.4), mad=shake(16, 4, 1.8)), [3, 6], (18, 1))
W["bloated"] = (I(lumbering, 2, .9), dict(belch=clip(2.4, Q(.20, None, "io", pel=(0, 6), torso=5, head=10, jaw=0), Q(.36, .50, "snap", pel=(0, 0), torso=-5, head=-12, jaw=14, o=6), Q(.74, None, torso=0, head=2, jaw=0, o=0)), pat=tap(2, 10, 1.8, "o")), [3, 6], (9, 2.6))
W["bog_body"] = (I(shambling, 3), dict(reach=raise_("w", 16, 3.0, -4), jerk=twitch(1.2, 1.1)), [2.5, 5.5], (0, 0))
W["deck_hand"] = (I(shambling, 4, 1.2), dict(slash=feint(1.4), cold=shiver(1.8, 9)), [2.5, 5], (20, 1))
W["drowned_bosun"] = (I(steady, 2), dict(pipe=blows(3.0), order=shake(10, 2, 1.5), look=scan()), [3, 6], (0, 0))      # he pipes; nobody has come aboard for years
W["drowned_drummer"] = (lambda r: loop(3.2, *[Q(t, None, "in", w=a, o=b, torso=to, head=he, pel=(0, p)) for t, a, b, to, he, p in ((0, 8, -8, 3, 5, 6), (.125, -10, 9, 1, 1, 2), (.25, 9, -8, 3, 5, 6), (.375, -10, 9, 0, 0, 2), (.50, 9, -9, 3, 6, 6), (.5625, -5, 9, 2, 4, 5), (.625, 9, -9, 3, 6, 6), (.75, -13, 9, -2, -7, 0), (.90, -13, 9, -2, -7, 0))]), dict(roll=shake(13, 5, 1.6), look=look(10)), [4, 8], (0, 0))      # three beats and a rest: the step they went under to
W["drowned_merchant"] = (I(lumbering, 3, .7), dict(count=count(5, 3.0), guard=wince(2.2), look=scan(12)), [3, 6], (11, 1.1))      # is it all there; who is looking at it
W["frostbit_leper"] = (I(frail, 3, .9), dict(bell=shake(12, 4, 2.0), cold=shiver(2.0, 10), foot=wince()), [2.5, 5.5], (17, 1.1))
W["fungal_husk"] = (I(shambling, 1, .7), dict(nod=sag(4.6), spore=cough(2, 2.4, .8)), [3, 6], (7, 1.6))      # what stands is not what was a man
W["hollow_wanderer"] = (I(stately, 2, .6), dict(lean=lean(3.4, .5), drop=sag(5.0)), [4, 8], (0, 0))
W["mold_wight"] = (gaping(I(shambling, 4, 1.1)), dict(reach=lean(2.6), shed=shiver(1.6, 8, 1.3), neck=roll(2.6)), [3, 6], (6, 1.6))
W["puppet_host"] = (lambda r: loop(5.6, Q(0, .14, "snap", torso=2, head=16, w=0, o=0, pel=(0, 6)), Q(.17, .34, "snap", torso=-3, head=-12, w=-7, o=8, pel=(0, 0)), Q(.37, .50, "snap", torso=4, head=8, w=3, o=-7, pel=(3, 5)), Q(.53, .56, "snap", torso=-2, head=-14, w=-5, o=2, pel=(-2, 1)), Q(.66, .92, "in", torso=5, head=20, w=5, o=5, pel=(0, 9))), dict(pull=twitch(1.0, 1.4), wave=beckon(1.8, 14, "o")), [2, 4.5], (0, 0))      # something else lifts him by the back of the neck, and lets go
W["rime_thrall"] = (I(shambling, 2), dict(cold=shiver(2.0, 11, 1.1), heft=heft(), drop=sag()), [3, 6], (15, 1.3))
W["rot_witch"] = (lambda r: loop(6.6, *[Q(.0 + .11 * i, None, "flow", torso=3 + (1 if i % 2 else -1), head=(7, 5)[i % 2], o=(6 if i % 2 else -5), w=(-2 if i % 2 else 2)) for i in range(5)], Q(.56, .70, "out", torso=0, head=-9, o=-2, w=0), Q(.80, .95, torso=4, head=9, o=2, w=1)), dict(taste=raise_("o", 13, 2.4, 6), cackle=laugh(5, 2.0)), [3, 6], (14, 1.1))      # stirring with the hand, because the spoon dissolved
W["scalded_attendant"] = (I(frail, 2, .8), dict(hurt=wince(1.8), offer=raise_("w", 9, 3.0, 8), bow=bow(18)), [2.5, 5.5], (22, 1))
W["sin_eater"] = (lambda r: loop(7.0, Q(0, .16, torso=0, head=3, w=0, pel=(-3, 3)), Q(.25, .40, torso=-4, head=-12, w=-9, pel=(0, 1)), Q(.48, .52, "io", torso=2, head=4, w=2, pel=(3, 5)), Q(.60, .72, torso=-3, head=-10, w=-8, pel=(1, 1)), Q(.84, .95, torso=3, head=10, w=4, pel=(4, 7))), dict(gulp=laugh(3, 1.9, .5), pat=tap(2, 9, 1.6, "o"), sleep=sag()), [3, 6], (12, 2))      # still eating; it is not his hunger
W["slag_slave"] = (I(shambling, 6, .8), dict(hitch=shrug(1.7, 1.1), cough=cough(), drop=sag()), [3, 6], (20, 1.6))
W["spore_deer"] = (I(stag, 1.0), dict(shed=shake_head(1.6, 5), start=prick(2.4)), [3, 6], (13, .9))
W["stopped_pilgrim"] = (I(clockwork, 5, .8), dict(greet=beckon(2.4, 12), tick=twitch(1.0, .9)), [3, 6], (0, 0))      # the greeting has lasted since the clock stopped
W["strand_wife"] = (I(shambling, 5), dict(haul=haul(2), look=scan(14), sort=count(4)), [3, 6], (18, 1.4))
W["struck_shepherd"] = (I(shambling, 1, .9), dict(jolt=twitch(.9, 1.5), call=raise_("w", 14, 2.6, -10), numb=shiver(1.4, 9, 1.2)), [2, 5], (17, 1))
# ---- steady: people at their work
W["arc_smith"] = (I(steady, 6, 1.1), dict(ring=tap(2, 14, 1.5), flinch=wince(1.7), look=look(9)), [2.5, 5.5], (19, 1.1))
W["automaton_tender"] = (I(steady, 0, .7), dict(oil=tap(3, 8, 2.2, "o"), listen=still_(2.6), wipe=scratch()), [3, 6], (13, .8))
W["beekeeper"] = (I(steady, 0, .5), dict(smoke=shake(9, 3, 2.6), hush=still_(2.8), look=look(8)), [4, 8], (9, .8))      # nothing sudden, ever
W["bellows_sister"] = (lambda r: loop(4.4, Q(0, .08, torso=-2, head=0, w=-6, o=-6), Q(.34, .42, "in", torso=8, head=4, w=9, o=9), Q(.66, .72, torso=-3, head=-2, w=-8, o=-8), Q(.94, None, "in", torso=-2, head=0, w=-6, o=-6)), dict(wipe=roll(2.2), look=look(9)), [4, 8], (17, 1.2))
W["drum_seer"] = (lambda r: loop(3.8, *[Q(t, None, e, w=a, o=b, torso=to, head=he, pel=(px, p)) for t, e, a, b, to, he, px, p in ((0, "in", 12, -3, 3, 8, -4, 8), (.10, "out", -9, 2, 0, 0, -2, 2), (.22, "in", 12, -3, 3, 8, 3, 8), (.34, "out", -14, 3, -4, -12, 3, 0), (.44, "lin", -14, 3, -4, -12, 3, 0), (.54, "in", 12, -3, 4, 9, -4, 9), (.68, "out", -11, 3, -2, -8, 0, 1), (.90, "lin", -11, 3, -2, -8, 0, 1))]), dict(trance=roll(2.6, 1.5), shake=shiver(1.6, 10, 1.4)), [4, 8], (16, 1.1))
W["ephemeris_clerk"] = (lambda r: loop(7.8, Q(0, .20, torso=2, head=7, w=0, o=0), Q(.24, .40, "io", torso=2, head=3, w=2, o=-3), Q(.44, .56, "io", torso=3, head=9, w=-1, o=4), Q(.62, .78, "out", torso=-2, head=-12, w=0, o=0), Q(.86, .96, torso=2, head=8, w=0, o=1)), dict(turn=shake(11, 1, 1.7, "o"), sum=count(5, 3.0)), [3.5, 7], (12, .8))
W["fire_setter"] = (I(steady, 3, 1.2), dict(wave=shake(13, 3, 1.7), look=scan(13), laugh=laugh(4, 1.8)), [2.5, 5], (21, 1.1))
W["fleet_marine"] = (I(rooted, 2, .4), dict(aim=lean(2.8, .5), look=look(6, 2.0), cold=shiver(1.6, 8, .8)), [4, 8], (12, .8))      # drill holds him up
W["frozen_whaler"] = (lambda r: loop(7.2, Q(0, .26, pel=(-4, 4), torso=-2, head=0, w=0, o=0), Q(.36, .60, pel=(-9, 7), torso=-6, head=2, w=-8, o=-7), Q(.70, .90, pel=(5, 6), torso=2, head=-5, w=3, o=4)), dict(sight=lean(2.4, .5), heft=heft(10)), [3, 6], (10, 1))      # drawn back, waiting for it to breathe
W["galley_cook"] = (lambda r: loop(6.2, Q(0, .16, pel=(-3, 3), torso=2, head=5, w=0, o=0), Q(.24, .30, "io", torso=3, head=7, w=-9, o=2), Q(.35, .38, "in", torso=5, head=9, w=8, o=0), Q(.46, .50, "io", torso=3, head=7, w=-9, o=2), Q(.55, .60, "in", pel=(3, 6), torso=5, head=9, w=8, o=0), Q(.74, .94, pel=(-4, 3), torso=-3, head=-8, w=-2, o=-4)), dict(taste=raise_("o", 10, 2.4, 8), scratch=scratch()), [3, 6], (14, 1.3))
W["gas_miner"] = (I(steady, 2, .7), dict(sniff=sniff(), still=still_(2.6), heave=cough(3)), [3, 6], (8, 2.2))
W["gravedigger"] = (I(rooted, 3, .3), dict(dig=dict(rooted(random.Random(4), 5, .5), loop=False, dur=3.0), lean=clip(4.2, Q(.24, .62, torso=6, head=20), Q(.70, .84, "snap", torso=-2, head=-8))), [3, 6], (13, 1.1))
W["hookline"] = (lambda r: loop(8.0, Q(0, .34, pel=(-2, 2), torso=-1, head=0, w=0, o=0), Q(.38, .44, "snap", torso=2, head=6, w=5, o=2), Q(.47, .60, "snap", pel=(-4, 4), torso=-5, head=-3, w=-9, o=-5), Q(.72, .94, pel=(1, 2), torso=1, head=-6, w=2, o=1)), dict(reel=count(5, 2.6), look=scan(9)), [4, 8], (10, .8))
W["ice_fisher"] = (lambda r: loop(9.4, Q(0, .28, torso=0, head=3, w=0), Q(.31, .36, "io", torso=1, head=5, w=-7), Q(.39, .56, "io", torso=0, head=4, w=2), Q(.59, .64, "io", torso=1, head=6, w=-7), Q(.68, .80, torso=3, head=10, w=1), Q(.88, .96, torso=0, head=-5, w=0)), dict(cold=shiver(1.8, 9, .8), bite=haul(1, 1.8)), [4, 8], (8, 1))
W["lamp_room_girl"] = (I(steady, 0, .5), dict(count=count(6, 3.4), blow=blows(2.6), shift=shrug(1.7, .8)), [3, 6], (15, .8))      # a lamp for every man down; she counts them again
W["lighthouse_keeper"] = (I(stately, 1, .7), dict(lamp=raise_("w", 14, 3.4, -8), look=scan(14, 4.0)), [4, 8], (10, .9))
W["mead_bearer"] = (I(stately, 0, .5), dict(offer=raise_("w", 12, 3.0, 4), breath=blows(2.8), sway=sway(3.6, .5)), [4, 8], (11, .8))
W["mounted_overseer"] = (lambda r: loop(7.6, Q(0, .22, w=0, tail=-4, b=dict(neck=0, torso=0, head=0)), Q(.30, .44, "out", w=-7, tail=8, b=dict(neck=5, torso=-3, head=-5)), Q(.52, .60, w=5, tail=-8, b=dict(neck=-4, torso=3, head=-2)), Q(.72, .92, w=2, tail=4, b=dict(neck=3, torso=1, head=-6))), dict(crack=clip(1.6, Q(.26, None, "io", w=-20), Q(.42, None, "in", w=16), Q(.72, None, w=0)), tally=count(4)), [3.5, 7], (12, .8))
W["nail_wife"] = (I(steady, 1, .9), dict(drive=tap(3, 13, 1.8), pick=count(3), look=look(10)), [3, 6], (15, 1))
W["obsidian_maiden"] = (I(steady, 5, .8), dict(shield=lean(2.4, .7), ring=tap(2, 8, 1.4), look=scan(9)), [3, 6], (12, .9))
W["orchard_picker"] = (I(steady, 1, .5), dict(shift=shrug(1.8), high=look(17, 2.8), wipe=scratch()), [3, 6], (15, 1))
W["road_warden"] = (I(stately, 0, .5), dict(peer=look(13, 3.0), knock=tap(2, 6, 1.6), foot=stamp(1.2, 14)), [4, 8], (12, .8))
W["rodwarden"] = (I(steady, 1, .6), dict(crackle=shiver(1.2, 9, .8), knock=tap(2, 6, 1.5), look=scan()), [3, 6], (12, .9))
W["sailmaker"] = (lambda r: loop(6.6, Q(0, .10, pel=(-3, 5), torso=3, head=5, w=0, o=0), Q(.20, .24, "io", torso=4, head=8, w=6, o=0), Q(.36, .42, "out", torso=2, head=3, w=-13, o=0), Q(.50, .54, "io", pel=(3, 7), torso=4, head=8, w=6, o=0), Q(.66, .72, "out", torso=2, head=3, w=-13, o=0), Q(.84, .94, pel=(-4, 6), torso=1, head=-6, w=-2, o=0)), dict(shift=shrug(1.9, 1.2), last=wince(2.2)), [3.5, 7], (14, 1.2))      # the last stitch goes through the nose; he has the man on his shoulder
W["scold"] = (I(steady, 3, .8), dict(rail=shake(13, 4, 1.7), wrench=shake_head(1.6, 5), sob=cough(2, 2.4, .7)), [2.5, 5], (23, 1.2))
W["ships_surgeon"] = (I(steady, 1, .6), dict(saw=shake(11, 4, 1.9), beckon=beckon(2.2, 13), look=look(8)), [3, 6], (11, .8))
W["snow_house_builder"] = (I(steady, 5, .4), dict(shift=shrug(2.0, 1.2), look=look(7), breath=blows(2.6)), [3, 6], (19, 1.3))
W["the_gardener"] = (lambda r: loop(7.4, Q(0, .28, pel=(-3, 2), torso=0, head=4, w=0, o=0), Q(.36, .40, "io", torso=1, head=6, w=-7, o=7), Q(.43, .47, "snap", torso=1, head=7, w=2, o=-2), Q(.51, .55, "io", torso=1, head=6, w=-7, o=7), Q(.58, .70, "snap", torso=2, head=8, w=2, o=-2), Q(.80, .94, pel=(4, 4), torso=-2, head=-8, w=0, o=0)), dict(bend=lean(3.0, .8), smell=sniff(2, 2.4)), [4, 8], (9, .8))      # snip, snip; he steps back to see
W["timberman"] = (I(steady, 2, .5), dict(shift=shrug(1.9, 1.1), knock=tap(2, 13, 1.6, "o"), listen=still_(2.6)), [3, 6], (17, 1.3))      # he taps the prop, and listens to the roof
W["tinker"] = (I(steady, 4, .8), dict(rattle=shiver(1.3, 8, 1.2), shift=shrug(1.7, 1.2), cry=laugh(3, 2.0, .6)), [2.5, 5.5], (18, 1.1))
W["turf_wife"] = (I(frail, 4, .6), dict(shift=shrug(2.0, 1.1), lean=sag(4.6), back=roll()), [3, 6], (19, 1.4))
W["weighman"] = (lambda r: loop(8.6, Q(0, .24, torso=0, head=5, w=0, o=0), Q(.31, .46, "io", torso=1, head=8, w=-3, o=0), Q(.52, .64, "io", torso=1, head=7, w=2, o=0), Q(.72, .92, torso=-3, head=-9, w=0, o=-2)), dict(thumb=count(2, 2.0), up=raise_("w", 8, 3.0, 5)), [4, 8], (11, .7))      # a thumb goes on the pan while he looks you in the face
W["wire_drawer"] = (lambda r: loop(5.6, Q(0, .08, pel=(5, 6), torso=5, head=1, w=6, o=5), Q(.40, .52, "in", pel=(-11, 11), torso=-7, head=2, w=-7, o=-6), Q(.64, .72, "out", pel=(-7, 5), torso=-3, head=-6, w=-3, o=-3), Q(.92, None, pel=(5, 6), torso=5, head=1, w=6, o=5)), dict(wipe=roll(2.0), look=look(8)), [4, 8], (21, 1.5))
# ---- stately: office, vows, wings
W["abbess"] = (lambda r: loop(9.5, Q(0, .08, pel=(0, 1), torso=-1, head=-3, w=0, o=0), Q(.24, None, "io", pel=(4, 2), torso=1, head=2, w=5, o=3), Q(.42, .48, "io", pel=(5, 3), torso=2, head=9, w=-5, o=6), Q(.64, None, "io", pel=(-2, 1), torso=-1, head=2, w=4, o=1), Q(.80, .86, "io", pel=(-4, 0), torso=-3, head=-10, w=-4, o=-3)), dict(bless=raise_("o", 14, 3.6, 4), toll=tap(2, 5, 2.2), look=look(11, 3.4)), [4, 8], (8, .9))
W["antlered_mother"] = (I(stag, .8), dict(call=bellow(3.2), start=prick(2.6), paw=paw(2.0, 1)), [4, 8], (8, 1.1))
W["barrow_chaplain"] = (I(stately, 2, .5), dict(office=count(5, 3.6), bow=bow(16, 4.0), toll=tap(2, 6, 2.0)), [4, 8], (0, 0))
W["bath_mistress"] = (I(stately, 0, .7), dict(coals=raise_("w", 10, 2.8, -8), order=beckon(1.9, 10), fan=scratch(4, 1.8)), [3.5, 7], (13, .9))
W["canary_priest"] = (lambda r: loop(8.4, Q(0, .24, torso=0, head=-4, w=0, o=0), Q(.30, .46, torso=1, head=9, w=0, o=-3), Q(.50, .56, "snap", torso=-1, head=-10, w=-3, o=0), Q(.60, .78, torso=-2, head=-11, w=-5, o=1), Q(.90, .96, torso=0, head=5, w=1, o=-2)), dict(whistle=blows(2.6), sign=shake(9, 2, 2.0, "o")), [3.5, 7], (13, .8))      # reads a line, looks at the bird, reads a line
W["censer_deacon"] = (lambda r: loop(5.0, Q(0, .04, torso=1, head=5, w=-10, o=0), Q(.24, .28, "io", torso=2, head=5, w=9, o=1), Q(.48, .52, "io", torso=1, head=4, w=-10, o=0), Q(.72, .76, "io", torso=0, head=-5, w=9, o=1), Q(.98, None, torso=1, head=5, w=-10, o=0)), dict(genuflect=bow(18, 3.4), hold=raise_("w", 14, 3.0, -8)), [4, 8], (9, .8))
W["coven_mother"] = (I(stately, 3, .8), dict(knock=tap(3, 7, 2.2), laugh=laugh(4, 2.4, .8), smell=sniff()), [3.5, 7], (12, 1.2))
W["fallen_angel"] = (I(stately, 0, .8), dict(wing=preen(3, 1.8, 13), scorn=look(15, 2.8), blade=feint(1.5, .7)), [3, 6], (9, 1))
W["frozen_halberdier"] = (I(clockwork, 6, .6), dict(cold=shiver(1.6, 9), heft=heft(8), foot=stamp(1.2, 16)), [4, 8], (0, 0))
W["guild_warden"] = (I(stately, 0, .5), dict(gavel=tap(2, 6, 1.6), inspect=lean(3.0, .6), preen=shrug(1.6, .6)), [4, 8], (12, .8))
W["herald_of_heaven"] = (I(stately, 0, .5), dict(blow=clip(3.2, Q(.18, None, "io", torso=-7, head=-9, w=-5, wing=-9), Q(.30, .66, "out", torso=3, head=-4, w=2, wing=13), Q(.84, None, torso=0, head=0, w=0, wing=0)), wing=preen(2, 1.6, 12)), [4, 8], (8, 1))
W["horologist"] = (I(clockwork, 8, .5), dict(watch=raise_("w", 11, 2.8, 9), tut=shake(6, 3, 1.6, "o"), listen=still_(2.4)), [4, 8], (8, .7))
W["lustral_priest"] = (I(stately, 1, .7), dict(sprinkle=shake(17, 3, 1.9), bow=bow(14, 3.2), sting=wince(1.7)), [3, 6], (16, 1))
W["old_heron"] = (lambda r: loop(9.0, Q(0, .34, head=0, wing=0, jaw=0), Q(.36, .50, "snap", head=-9, wing=0, jaw=0), Q(.53, .60, "snap", head=8, wing=-3, jaw=7), Q(.64, .72, "out", head=-4, wing=4, jaw=0), Q(.76, .95, "snap", head=5, wing=0, jaw=0), plant=False), dict(crop=clip(2.6, *[Q(.14 + .2 * i, None, "io", b=dict(crop=9), jaw=13, head=-10) + Q(.24 + .2 * i, None, "in", b=dict(crop=-7), jaw=0, head=3) for i in range(3)], Q(.86, None, b=dict(crop=0), jaw=0, head=0), plant=False), ruffle=ruffle(1.8, 5, 8)), [3.5, 7], (7, .8))      # it has something in there, and it is not dead yet
W["patroness"] = (I(stately, 0, .5), dict(eye=lean(3.4, .5), bored=scan(9, 4.0), fan=beckon(1.8, 8)), [4, 8], (9, .8))
W["physic_of_the_waters"] = (I(stately, 0, .6), dict(flask=raise_("w", 9, 3.2, -13), swirl=shake(7, 4, 1.8, "w", True), nod=bow(9, 2.0)), [3.5, 7], (14, .9))      # holds it to the light; nods; it is always the same answer
W["porter_of_heaven"] = (I(stately, 0, .4), dict(gate=tap(1, 7, 1.8), wing=preen(2, 1.8, 11), look=look(12, 3.0)), [4, 8], (0, 0))
W["questioner"] = (lambda r: loop(8.8, Q(0, .26, torso=0, head=4, w=0, o=0), Q(.34, .50, torso=1, head=-3, w=-6, o=0), Q(.58, .66, torso=5, head=7, w=5, o=4), Q(.76, .94, torso=-2, head=-9, w=1, o=-3)), dict(turn=shake(9, 2, 2.2), wait=still_(3.2), stoke=tap(2, 8, 1.8, "o")), [4, 8], (9, .8))      # he is in no hurry; that is the first question
W["recording_angel"] = (lambda r: loop(6.6, *[Q(.02 + .055 * i, None, "io", torso=2, head=(9 if i % 2 else 8), w=(-3 if i % 2 else 3), o=0) for i in range(9)], Q(.56, .74, "out", torso=-2, head=-10, w=-5, o=0, wing=5), Q(.82, .94, torso=2, head=7, w=0, o=0, wing=0)), dict(page=shake(12, 1, 1.8, "o"), wing=preen(2, 1.6, 10)), [4, 8], (0, 0))
W["silence_stag"] = (I(stag, .8), dict(start=prick(3.0), shake=shake_head(1.8, 4)), [5, 9], (6, .8))
W["skald"] = (lambda r: loop(6.4, *[Q(.04 + .075 * i, None, "io", torso=(1 if i % 4 < 2 else -1), head=(4 if i % 4 < 2 else -2), w=(6 if i % 2 else -5), o=1) for i in range(8)], Q(.68, .90, "out", torso=-3, head=-13, w=-9, o=-3)), dict(verse=raise_("w", 18, 2.8, -10), breath=blows(2.4)), [4, 8], (12, 1))      # eight on the strings, then the line
W["star_lighter"] = (I(stately, 0, .6), dict(light=raise_("w", 12, 3.2, -15), look=look(17, 3.2), rub=wince(1.8)), [4, 8], (11, .8))
W["stilt_fowler"] = (I(skulking, 2, .6), dict(wobble=sway(2.2, .8), stare=still_(3.0), call=blows(2.4)), [3, 6], (11, .8))
W["thunder_seraph"] = (I(hovering, 1.1, 6, 4, 11), dict(charge=raise_("w", 15, 2.6, -10), crackle=shiver(1.1, 10, 1.0)), [3.5, 7], (0, 0))
W["tithe_reeve"] = (I(stately, 1, .7), dict(count=count(4, 2.8), belly=tap(2, 8, 1.7, "o"), look=look(12)), [3.5, 7], (14, 1.2))
W["twin_seeress"] = (lambda r: loop(9.6, Q(0, .20, torso=-1, b=dict(head=2), w=0, o=0), Q(.29, .46, torso=3, b=dict(head=-8), w=-6, o=2), Q(.55, .68, torso=0, b=dict(head=0), w=0, o=0), Q(.76, .93, torso=-3, b=dict(head=9), w=2, o=-6)), dict(knock=tap(2, 6, 1.8), other=tap(2, 6, 1.8, "o"), both=roll(2.8)), [3.5, 7], (9, .8))      # first the one looks, then the other
W["unburnt_inquisitor"] = (I(stately, 0, .5), dict(read=count(4, 3.4), torch=raise_("w", 12, 3.0, -4), judge=look(9, 3.6)), [4, 8], (7, .7))
W["voiceless_chief"] = (lambda r: loop(9.0, Q(0, .32, torso=0, head=0, w=0, o=0), Q(.40, .58, "out", torso=5, head=-3, w=-4, o=-3), Q(.64, .72, torso=2, head=5, w=4, o=2), Q(.82, .95, torso=-2, head=-5, w=-1, o=0)), dict(shout=laugh(2, 2.4, 1.2), point=beckon(2.0, 9, "w")), [4, 8], (9, 1.2))      # he shouts; there is no sound
# ---- lumbering: weight
W["anchor_brute"] = (I(lumbering, 4, .8), dict(drag=haul(2, 3.0), neck=roll(2.6), snort=bellow(2.4)), [3.5, 7], (11, 1.6))
W["anvil_titan"] = (I(clockwork, 4, .9), dict(strike=tap(2, 12, 2.0), stamp=stamp(1.5, 16)), [4, 8], (0, 0))
W["barrow_mason"] = (I(lumbering, 2, .8), dict(tap=tap(3, 10, 2.2), shift=shrug(2.0, 1.1), peer=lean(2.8, .7)), [3.5, 7], (0, 0))
W["barrow_thane"] = (I(stately, 2, .9), dict(swing=shake(10, 3, 2.2), scorn=look(12, 3.0), stamp=stamp()), [3.5, 7], (0, 0))
W["bog_troll"] = (I(lumbering, 3, .8), dict(scratch=scratch(5, 2.4), sniff=sniff(3, 2.4), sleep=sag(5.0)), [4, 8], (8, 2.2))
W["boiled_brute"] = (I(lumbering, 2, 1.1), dict(slap=tap(2, 14, 1.6, "o"), stamp=stamp(), steam=blows(2.6)), [3, 6], (17, 2))
W["brimstone_toad"] = (toad, dict(drip=snap_(1.6), sink=sink()), [4, 8], (6, 2.4))
W["cauldron_bearer"] = (lambda r: loop(7.0, Q(0, .20, pel=(-6, 5), torso=-2, head=2, w=0, o=0), Q(.34, .48, pel=(8, 12), torso=4, head=6, w=2, o=2), Q(.60, .70, "out", pel=(4, 4), torso=1, head=-6, w=-1, o=-1), Q(.84, .94, pel=(-7, 9), torso=-3, head=4, w=1, o=1)), dict(shift=shrug(1.9, 1.3), scald=wince(1.6)), [3, 6], (20, 1.8))
W["coke_heaver"] = (I(lumbering, 6, .8), dict(shift=shrug(1.8, 1.2), throw=feint(1.6, .8), cough=cough()), [3, 6], (20, 1.4))
W["college_tortoise"] = (lambda r: loop(13.0, Q(0, .22, b=dict(neck=0, head=0, tail=0)), Q(.36, .52, b=dict(neck=-7, head=-5, tail=6)), Q(.60, .68, b=dict(neck=-3, head=4, tail=2)), Q(.80, .92, b=dict(neck=5, head=5, tail=-5))), dict(chew=clip(2.6, *[Q(.1 + .16 * i, None, "io", b=dict(head=(4 if i % 2 else -3), neck=2)) for i in range(5)]), in_=clip(3.4, Q(.08, .62, "snap", b=dict(neck=9, head=-6, tail=-8)), Q(.90, None, b=dict(neck=0, head=0, tail=0)))), [6, 12], (3, .8))      # it has been thinking about the answer since before the frost
W["crab"] = (I(scuttler, [f"leg_{s}{i}_1" for s in "nf" for i in range(1, 5)], ["claw_n_4", "claw_f_4"], ["eyes"]), dict(clack=clip(1.6, *[Q(.12 + .18 * i, None, "out", b=dict(claw_n_4=-14, claw_f_4=-14)) + Q(.2 + .18 * i, None, "snap", b=dict(claw_n_4=4, claw_f_4=4)) for i in range(4)], plant=False)), [3, 6], (0, 0))
W["cyclops_smith"] = (I(lumbering, 2, .8), dict(eye=raise_("w", 7, 2.8, -5), strike=tap(3, 11, 2.0, "o"), stamp=stamp()), [3.5, 7], (13, 1.8))
W["dray_horse"] = (lambda r: loop(4.6, Q(0, .10, tail=-6, jaw=0, b=dict(neck=0, head=0, leg_fn_1=0, leg_ff_1=0)), Q(.20, .32, "out", tail=9, jaw=20, pel=(-8, 0), b=dict(neck=-6, head=5, leg_fn_1=-9, leg_ff_1=7)), Q(.44, .54, "out", tail=-9, jaw=2, pel=(7, 0), b=dict(neck=5, head=-6, leg_fn_1=8, leg_ff_1=-9)), Q(.68, .86, "out", tail=6, jaw=9, b=dict(neck=-3, head=3, leg_fn_1=-5, leg_ff_1=4))), dict(scream=bellow(1.8), kick=clip(1.3, *[Q(.14 + .24 * i, None, "out", b=dict(leg_fn_1=-16, leg_ff_1=11)) + Q(.26 + .24 * i, None, "in", b=dict(leg_fn_1=11, leg_ff_1=-13)) for i in range(3)])), [2.5, 5], (24, 1))
W["faggot_bearer"] = (I(shambling, 5, .5), dict(shift=shrug(1.7, 1.2), burn=wince(1.6), drop=sag()), [2.5, 5.5], (21, 1.5))      # it is lit, and he has not been told to put it down
W["galvanic_beetle"] = (I(scuttler, ["leg_n1", "leg_n2", "leg_n3", "leg_f1", "leg_f2", "leg_f3"], (), ["head"]), dict(horn=clip(1.6, Q(.22, None, "io", b=dict(head=7)), Q(.38, .54, "out", b=dict(head=-13)), Q(.78, None, b=dict(head=0)), plant=False)), [3, 6], (0, 0))
W["gin_ox"] = (I(cattle, .7), dict(pull=clip(2.6, Q(.22, .56, head=11, fore=4, drop=.07), Q(.80, None, head=0, fore=0, drop=0)), shake=shake_head(1.8, 4)), [4, 8], (9, 1.1))
W["green_lion"] = (lambda r: loop(8.4, Q(0, .28, head=0, jaw=0, b=dict(chest=0, tail_1=-4, tail_2=-5)), Q(.38, .52, head=6, jaw=7, b=dict(chest=1.5, tail_1=6, tail_2=8)), Q(.62, .80, head=-7, jaw=1, b=dict(chest=-1.5, tail_1=-5, tail_2=6)), Q(.90, .96, head=-2, jaw=0, b=dict(chest=0, tail_1=3, tail_2=-8)), plant=False), dict(rustle=clip(1.6, *[Q(.1 + .08 * i, None, "io", head=(3 if i % 2 else -3), b=dict(chest=(1 if i % 2 else -1), tail_1=(6 if i % 2 else -6))) for i in range(9)], plant=False), yawn=clip(3.0, Q(.24, .54, "io", head=-11, jaw=19), Q(.66, None, "snap", head=4, jaw=0), Q(.86, None, head=0, jaw=0), plant=False)), [4, 8], (0, 0))
W["jotun_thane"] = (I(lumbering, 2, .9), dict(breath=blows(3.4), stamp=stamp(1.5, 18), heft=heft(12, 2.2)), [3.5, 7], (7, 2.2))
W["lantern_cow"] = (I(cattle), dict(low=bellow(3.0), shake=shake_head(1.8, 4, .8)), [4, 8], (9, 1.2))
W["midden_sow"] = (I(cattle, .8, 6.6), dict(root=nose(2.8, 5), grunt=snap_(1.3), shake=shake_head(1.4, 5)), [3, 6], (18, 1.6))
W["mire_toad"] = (toad, dict(tongue=snap_(1.2), sink=sink()), [4, 8], (6, 2.6))
W["musk_ox"] = (I(cattle, .8), dict(paw=paw(1.9), breath=bellow(2.8), shake=shake_head(1.8, 4)), [3.5, 7], (8, 1.4))
W["ore_hauler"] = (lambda r: loop(6.4, Q(0, .16, torso=0, head=5, w=0, o=0, pel=(0, 0)), Q(.32, .52, "io", torso=4, head=-2, w=-4, o=5, pel=(9, 3)), Q(.60, .72, "out", torso=1, head=10, w=2, o=-2, pel=(3, 5)), Q(.88, .95, torso=-1, head=-3, w=1, o=0, pel=(-2, 1))), dict(pull=haul(1, 2.2), drop=sag(4.4)), [3, 6], (18, 1.8))
W["pest_house_watchman"] = (I(steady, 1, .5), dict(knock=tap(2, 8, 1.8), listen=still_(2.8), cough=cough(2, 2.0, .7)), [3.5, 7], (11, .9))
W["powder_ogre"] = (I(lumbering, 1, .8), dict(scratch=scratch(6, 2.2), fuse=look(8, 2.0), laugh=laugh(4, 2.2)), [3, 6], (12, 2.2))
W["pump_mule"] = (I(cattle, .8), dict(pull=clip(2.4, Q(.24, .54, head=12, fore=5, drop=.08), Q(.80, None, head=0, fore=0, drop=0)), shake=shake_head(1.5, 5)), [3.5, 7], (15, 1.2))
W["pyre_knight"] = (I(stately, 1, .7), dict(beat=tap(2, 9, 1.8), heft=heft(12), look=look(9, 2.8)), [3.5, 7], (0, 0))
W["ship_breaker"] = (I(lumbering, 3, .8), dict(shift=shrug(1.8, 1.1), hook=feint(1.6, .8), spit=cough(1, 1.4)), [3, 6], (13, 1.4))
W["shrine_bearer"] = (I(lumbering, 4, .5), dict(shift=shrug(2.0, 1.0), bell=shiver(1.4, 7, .7), pray=bow(12, 3.2)), [3.5, 7], (18, 1.3))
W["skywreck_knight"] = (I(clockwork, 5, 1.1), dict(jolt=twitch(1.0, 1.2), wing=preen(3, 1.8, 11), fall=sag(4.2)), [3, 6], (0, 0))      # the lightning is still in it
W["sledge_hauler"] = (I(shambling, 5, .8), dict(haul=haul(2, 2.8), cold=shiver(1.8, 9), look=look(12)), [3, 6], (20, 1.6))
W["speculum_bearer"] = (I(lumbering, 4, .4), dict(shift=shrug(1.9, 1.2), look=scan(11), slip=wince(1.8)), [3, 6], (18, 1.4))
W["strigil_master"] = (I(steady, 2, 1.0), dict(scrape=shake(14, 2, 1.9), beckon=beckon(1.9, 14), crack=roll(1.8, 1.2)), [3, 6], (15, 1.6))
W["the_swollen"] = (I(lumbering, 2, .7), dict(slap=tap(2, 9, 1.8), ache=roll(2.6), groan=blows(3.0)), [3.5, 7], (9, 2.2))
W["truffle_boar"] = (I(cattle, .9, 5.6), dict(root=nose(2.6, 6), paw=paw(1.5, 3), snort=snap_(1.1)), [2.5, 5], (19, 1.5))
W["unspoken_bear"] = (lambda r: loop(7.8, Q(0, .20, pel=(-6, 4), torso=-2, head=0, w=0, o=0, jaw=6), Q(.33, .50, pel=(8, 9), torso=4, head=6, w=5, o=-5, jaw=2), Q(.60, .74, "out", pel=(5, 3), torso=-1, head=-8, w=-6, o=3, jaw=15), Q(.88, .95, pel=(-5, 6), torso=-3, head=3, w=2, o=5, jaw=4)), dict(roar=laugh(2, 2.8, 1.3), sniff=sniff()), [3.5, 7], (8, 1.6))
W["warden"] = (I(stately, 0, .6), dict(knock=tap(1, 7, 1.6), visor=look(9, 2.8), heft=heft(9, 2.0)), [4, 8], (0, 0))
W["white_bear"] = (I(cattle, .8, 7.6), dict(nose=nose(2.8, 4), roar=bellow(2.8), shake=shake_head(1.8, 6)), [3, 6], (9, 1.6))
# ---- one of a kind: rulers, crowds, engines, what grows
def crew(r, T, folk, each):
    """Each man of a crowd at his own moment: each(prefix, random numbers, phase) gives his keys."""
    return loop(T, merge([k for p in folk for k in each(p, r)]), plant=False)


def man_in_crowd(p, r):
    """One of a gang: a look round, a shift of the shoulders, at a time of his own."""
    t, a = r.uniform(.05, .55), r.uniform(6, 11) * r.choice([-1, 1])
    return Q(0, t, b={p + "head": 0, p + "torso": 0}) + Q(t + .05, t + .20, "out", b={p + "head": a, p + "torso": -a * .25}) + Q(t + .28, t + .36, "out", b={p + "head": -a * .6, p + "torso": a * .3}) + Q(.97, None, b={p + "head": 0, p + "torso": 0})


W["antlion"] = (lambda r: loop(6.4, Q(0, .34, b=dict(head=0, jaw_n=0, jaw_f=0, body=0)), Q(.42, .62, "out", b=dict(head=-5, jaw_n=-9, jaw_f=9, body=1.5)), Q(.66, .70, "snap", b=dict(head=3, jaw_n=5, jaw_f=-5, body=0)), Q(.76, .92, "out", b=dict(head=0, jaw_n=-3, jaw_f=3))), dict(sand=clip(1.2, *[Q(.10 + .13 * i, None, "io", b={"head": (5 if i % 2 else -4), "leg_f1": (7 if i % 2 else -7), "leg_n1": (-7 if i % 2 else 7)}) for i in range(6)], plant=False)), [3, 6], (0, 0))      # waits, open, at the bottom of its funnel
W["barrow_king"] = (lambda r: loop(11.0, Q(0, .26, torso=0, head=3, w=0, o=0, b=dict(mask=0, breath=0)), Q(.34, .48, torso=-1, head=-8, w=-2, o=2, b=dict(mask=5, breath=2)), Q(.56, .60, "io", torso=1, head=4, w=3, o=-3, b=dict(mask=-3)), Q(.70, .92, torso=0, head=11, w=0, o=-2, b=dict(mask=3, breath=-2)), plant=False), dict(drum=clip(2.0, *[Q(.12 + .15 * i, None, "io", b=dict(hand_f=(-9 if i % 2 else 5))) for i in range(5)], plant=False), wake=clip(3.0, Q(.10, .52, "snap", torso=-2, head=-10, w=-5), Q(.86, None, torso=0, head=3, w=0), plant=False)), [4, 8], (0, 0))      # he nods; he was asleep for six hundred years, and somebody has come in
W["bell_below"] = (lambda r: loop(9.0, *[Q(t, None, "flow", b=dict(bell=a, clapper=c, rings=-a, chain_loose=-a * 2, reacher=e)) for t, a, c, e in ((0, 0, 3, 0), (.10, 1.6, 0, -4), (.22, 0, -4, -9), (.34, -1.8, 0, -3), (.46, 0, 4, 5), (.58, 1.3, 0, 9), (.70, 0, -3, 3), (.82, -.9, 0, -3), (.92, 0, 2, 0))], plant=False), dict(grope=clip(2.4, *[Q(.12 + .15 * i, None, "io", b=dict(reacher=(14 if i % 2 else -12))) for i in range(5)], plant=False)), [3.5, 7], (0, 0))
W["best_families"] = (lambda r: loop(7.8, merge(Q(0, .16, b=dict(p_head=0, patriarch=0)) + Q(.24, .34, "out", b=dict(p_head=-13, patriarch=-2)) + Q(.42, .50, b=dict(p_head=5, patriarch=1)) + Q(.60, .76, "out", b=dict(p_head=-5, patriarch=0)) + Q(0, .30, b=dict(dowager=0)) + Q(.38, .58, "out", b=dict(dowager=5)) + Q(.70, .9, b=dict(dowager=-3)) + Q(0, .46, b=dict(matron=0)) + Q(.52, .80, "out", b=dict(matron=-5)) + Q(0, .10, b=dict(front=0)) + Q(.30, .60, b=dict(front=3)) + Q(.8, .9, b=dict(front=-2))
                              + [k for i in (1, 2, 3, 4, 6, 7, 8, 9) for t in [r.uniform(.04, .5)] for a in [r.uniform(6, 11) * r.choice([-1, 1])] for k in Q(t, None, "io", b={f"arm_{i}": 0}) + Q(t + .09, t + .22, "io", b={f"arm_{i}": a}) + Q(t + .34, None, "io", b={f"arm_{i}": -a * .4}) + Q(.97, None, "io", b={f"arm_{i}": 0})]), plant=False),
                      dict(laugh=clip(2.2, *[Q(.10 + .1 * i, None, "io", b=dict(p_head=(-10 if i % 2 else -2), dowager=(4 if i % 2 else -2), matron=(-4 if i % 2 else 3), front=(1.6 if i % 2 else -1.6))) for i in range(7)], plant=False)), [3, 6], (12, 1.2))
W["blight_dryad"] = (I(rooted, 5, 1.2), dict(creak=clip(2.6, Q(.20, .30, "io", torso=6, head=11, w=-12, o=10), Q(.42, .50, "snap", torso=2, head=-6, w=5, o=-6), Q(.84, None, torso=0, head=0, w=0, o=0), plant=False), shed=shiver(1.6, 9, 1.0)), [3, 6], (0, 0))
W["burning_lung"] = (lambda r: loop(6.0, Q(0, .14, head=0, jaw=0, b=dict(sac=0, eye=0)), Q(.40, .54, "io", head=-5, jaw=2, b=dict(sac=6, eye=4)), Q(.62, .70, "in", head=4, jaw=13, b=dict(sac=-6, eye=-3)), Q(.84, .95, head=0, jaw=1, b=dict(sac=0, eye=0)), plant=False), dict(cough=clip(2.0, *[Q(.14 + .2 * i, None, "snap", head=9, jaw=15, b=dict(sac=-6)) + Q(.24 + .2 * i, None, "io", head=-3, jaw=2, b=dict(sac=4)) for i in range(3)], Q(.88, None, head=0, jaw=0, b=dict(sac=0)), plant=False)), [3.5, 7], (9, 2))
W["capstan_gang"] = (lambda r: loop(5.6, merge([k for i in range(1, 5) for p in [.02 * i] for k in Q(p, p + .04, b={f"g{i}_torso": 0, f"g{i}_head": 0}) + Q(p + .26, p + .36, "in", b={f"g{i}_torso": 5, f"g{i}_head": 7}) + Q(p + .46, p + .56, "out", b={f"g{i}_torso": 1, f"g{i}_head": -7}) + Q(p + .74, .97, "io", b={f"g{i}_torso": 0, f"g{i}_head": 0})]
                              + [k for q in range(8) for k in Q(q / 8, None, "io", b=dict(bow=(9 if q % 2 else -9), fd_forearm_n=(4 if q % 2 else -4), fd_head=(5 if q % 4 < 2 else 1), fd_torso=(1.5 if q % 4 < 2 else -1.5)))]), plant=False), {}, [4, 8], (0, 0))      # he plays; they push; it does not turn
W["cicada_under_the_road"] = (lambda r: loop(7.4, Q(0, .20, wing=0, b=dict(adult=0, adult_head=0, foreleg_n=0, foreleg_f=0, aleg_n=0, aleg_f=0)), Q(.32, .46, "io", wing=-5, b=dict(adult=-4, adult_head=-6, foreleg_n=7, foreleg_f=-5, aleg_n=9, aleg_f=-7)), Q(.54, .60, "io", wing=3, b=dict(adult=3, adult_head=6, foreleg_n=-3, foreleg_f=4, aleg_n=-7, aleg_f=6)), Q(.72, .90, "io", wing=-2, b=dict(adult=-2, adult_head=-4, foreleg_n=3, foreleg_f=-2, aleg_n=3, aleg_f=-2)), plant=False),
                                 dict(sing=clip(1.8, *[Q(.08 + .045 * i, None, "lin", wing=(6 if i % 2 else -6)) for i in range(17)], Q(.92, None, wing=0), plant=False)), [3, 6], (0, 0))      # half out of its shell, and it has been half out for a week
W["clock_jack"] = (I(clockwork, 6, .6), dict(ready=clip(2.2, *[Q(.12 + .16 * i, .20 + .16 * i, "snap", w=-5 * (i + 1), torso=-1 * i, head=-2 * i) for i in range(3)], Q(.62, .72, "snap", w=-15, torso=-3, head=-6), Q(.90, None, w=0, torso=0, head=0))), [3, 6], (0, 0))
W["confessor"] = (lambda r: loop(8.4, merge(Q(0, .22, b=dict(head=0, jaw=0, curtain=0)) + Q(.30, .44, b=dict(head=6, curtain=1.5)) + Q(.54, .70, b=dict(head=-6, curtain=-1.5)) + Q(.84, .95, b=dict(head=2)) + Q(0, .28, "io", b=dict(penitent_l_head=0, penitent_l=0)) + Q(.36, .60, b=dict(penitent_l_head=9, penitent_l=3)) + Q(.72, .9, b=dict(penitent_l_head=-4, penitent_l=-1)) + Q(0, .46, b=dict(penitent_r_head=0, penitent_r=0)) + Q(.54, .80, b=dict(penitent_r_head=9, penitent_r=3)) + Q(.9, .96, b=dict(penitent_r_head=-2))
                              + [k for i in range(5) for k in Q(.33 + .05 * i, None, "io", b=dict(jaw=(9 if i % 2 else 1)))] + Q(0, .2, b=dict(hand=0, arm=0)) + Q(.3, .5, b=dict(hand=-8, arm=4)) + Q(.6, .8, b=dict(hand=6, arm=-3))), plant=False), {}, [4, 8], (0, 0))      # leans to one grille, and to the other; both are sorry
W["court_fool"] = (lambda r: loop(8.0, Q(0, .18, torso=0, head=8, w=0, o=0), Q(.26, .40, "out", torso=-3, head=-10, w=-9, o=2), Q(.46, .56, "out", torso=2, head=9, w=6, o=-3), Q(.62, .72, "out", torso=-2, head=-7, w=-7, o=0), Q(.80, .95, torso=4, head=17, w=2, o=2), plant=False), dict(laugh=dict(laugh(5, 2.2), plant=False), talk=dict(shake(9, 4, 1.8), plant=False)), [3, 6], (10, .9))      # tells the head on the stick the joke; it does not laugh; he hangs his own
W["cragsman"] = (None, dict(look=dict(look(12), plant=False), jab=dict(feint(1.4, .5), plant=False), grip=dict(shrug(1.6, .6), plant=False)), [3, 6], (13, .9))
W["crucible"] = (None, {}, [4, 8], (0, 0))
W["dead_cart"] = (lambda r: loop(9.0, merge(Q(0, .20, b=dict(neck=0, head=0, tail=-4)) + Q(.30, .44, b=dict(neck=5, head=4, tail=8)) + Q(.52, .60, "out", b=dict(neck=-5, head=-6, tail=-8)) + Q(.76, .92, b=dict(neck=2, head=3, tail=5)) + Q(0, .34, b=dict(carter_torso=0, carter_head=0, upperarm_cn=0)) + Q(.42, .56, b=dict(carter_torso=2, carter_head=-9, upperarm_cn=-3)) + Q(.68, .88, b=dict(carter_torso=-1, carter_head=7, upperarm_cn=2))
                              + [k for i in range(1, 4) for t in [r.uniform(.1, .5)] for k in Q(t, None, "io", b={f"arm_{i}": 0}) + Q(t + .10, t + .18, "io", b={f"arm_{i}": 7}) + Q(t + .30, None, "io", b={f"arm_{i}": -3}) + Q(.97, None, "io", b={f"arm_{i}": 0})]), plant=False), {}, [4, 8], (0, 0))      # something in the heap has not been told
W["drowned_king"] = (lambda r: loop(12.0, Q(0, .26, torso=0, head=0, w=0, o=0, b=dict(collar=0)), Q(.34, .48, torso=2, head=9, w=-3, o=0, b=dict(collar=2)), Q(.55, .60, "io", torso=2, head=7, w=4, o=0, b=dict(collar=2)), Q(.70, .92, torso=-2, head=-8, w=0, o=-3, b=dict(collar=-2)), plant=False), dict(sceptre=clip(2.4, *[Q(.14 + .22 * i, None, "io", w=-8) + Q(.24 + .22 * i, None, "in", w=4) for i in range(3)], Q(.88, None, w=0), plant=False), lift=clip(3.2, Q(.20, .56, "io", torso=-3, head=-13, o=-8), Q(.86, None, torso=0, head=0, o=0), plant=False)), [4, 8], (5, 1.3))
W["fen_lurker"] = (lambda r: loop(11.0, Q(0, .50, "io", head=0, jaw=0, tail=0, b=dict(eye=0, neck=0)), Q(.52, .60, "snap", b=dict(eye=10)), Q(.63, .72, "snap", b=dict(eye=-8)), Q(.78, .88, head=-3, jaw=18, tail=6, b=dict(eye=0, neck=-1)), Q(.96, None, head=0, jaw=0, tail=0, b=dict(neck=0)), plant=False), dict(gape=clip(2.6, Q(.22, .58, "io", jaw=15, head=-4), Q(.66, None, "snap", jaw=0, head=2), Q(.86, None, head=0, jaw=0), plant=False)), [5, 10], (3, .7))      # it is a log. The log looks at you
W["firstbreaker"] = (lambda r: loop(9.4, Q(0, .16, torso=0, head=4, w=0, o=0), Q(.28, .34, "io", torso=-3, head=-3, w=-9, o=2), Q(.42, .52, "in", torso=5, head=8, w=7, o=-2), Q(.62, .68, "io", torso=-2, head=-2, w=-8, o=2), Q(.76, .90, "in", torso=5, head=9, w=6, o=-1), Q(.97, None, torso=0, head=4, w=0, o=0), plant=False), dict(sigh=dict(blows(3.6), plant=False), listen=dict(still_(3.0), plant=False)), [4, 8], (7, 2))
W["fourfold_beast"] = (lambda r: loop(8.4, Q(0, .22, wing=0, head=0, jaw=0, tail=-4, b=dict(beak=0)), Q(.30, .44, "out", wing=-6, head=-9, jaw=11, tail=7, b=dict(beak=6)), Q(.52, .64, "snap", wing=4, head=8, jaw=0, tail=-7, b=dict(beak=0)), Q(.74, .92, wing=-3, head=-4, jaw=4, tail=5, b=dict(beak=3))), dict(wings=preen(3, 1.9, 13), roar=bellow(2.6)), [3.5, 7], (8, 1.2))
W["frozen_saint"] = (lambda r: loop(12.0, Q(0, .36, torso=0, head=5, w=0, o=0), Q(.48, .66, torso=4, head=12, w=2, o=2), Q(.80, .93, torso=-2, head=-6, w=-2, o=-2), plant=False), dict(tell=clip(2.8, *[Q(.14 + .16 * i, None, "io", oh=(-9 if i % 2 else 5), head=(6 if i % 2 else 9), torso=0) for i in range(4)], Q(.88, None, oh=0, torso=0, head=5), plant=False), cold=dict(shiver(1.8, 9, .7), plant=False)), [5, 10], (4, .8))
W["gallery_rats"] = (lambda r: loop(4.6, merge(swarm(r, seq("rat_", 1, 14), 4, 4.6, 6)["keys"]), plant=False), {}, [4, 8], (0, 0))
W["gibbeted_wrecker"] = (None, dict(look=clip(2.4, Q(.14, .56, "out", b=dict(head=-14)), Q(.70, .80, "out", b=dict(head=8)), plant=False), kick=clip(1.6, *[Q(.12 + .17 * i, None, "io", b=dict(thigh_n=(9 if i % 2 else -9), thigh_f=(-8 if i % 2 else 8), shin_n=(-6 if i % 2 else 5))) for i in range(4)], Q(.88, None, b=dict(thigh_n=0, thigh_f=0, shin_n=0)), plant=False)), [3, 6], (0, 0))
W["grave_worm"] = (I(coil, [f"seg_{i}" for i in range(2, 9)] + ["head"], 3.4, 7.6), dict(rear=rear(["seg_4", "seg_5", "seg_6", "seg_7", "seg_8", "head"], 2.4, 3.4, False)), [3, 6], (0, 0))
W["great_copper"] = (lambda r: loop(6.8, merge(Q(0, .12, b=dict(boiler=0, valve=0)) + Q(.36, .46, "io", b=dict(boiler=.6)) + Q(.52, .56, "snap", b=dict(boiler=-.6, valve=16)) + Q(.70, .9, "io", b=dict(boiler=0, valve=0)) + Q(0, .4, b=dict(attendant=0)) + Q(.48, .66, "out", b=dict(attendant=-5)) + Q(.78, .9, b=dict(attendant=3))
                              + [k for i in range(1, 5) for p in [.05 + .11 * i] for k in Q(p, None, "io", b={f"stoker_{i}": 0}) + Q(p + .08, p + .12, "io", b={f"stoker_{i}": -6}) + Q(p + .19, p + .22, "in", b={f"stoker_{i}": 7}) + Q(p + .32, None, "io", b={f"stoker_{i}": 0})]), plant=False), {}, [4, 8], (0, 0))
W["great_refractor"] = (lambda r: loop(10.0, *[Q(t, t2, "snap", b=dict(tube=a, counterweight=-a * 1.5), torso=to, head=he, w=w) for t, t2, a, to, he, w in ((0, .22, 0, 0, 0, 0), (.25, .30, -.6, 1, 2, 3), (.33, .38, -1.2, 1, 2, 5), (.41, .60, -1.8, 2, 4, 6), (.66, .78, -1.8, -4, -9, 0), (.82, .86, -.9, 0, 0, 2), (.90, .97, 0, 0, 0, 0))], plant=False), dict(note=dict(count(4, 2.8), plant=False)), [4, 8], (0, 0))
W["hearth_grandmother"] = (lambda r: loop(6.4, Q(0, .08, torso=2, head=7, w=0, o=0), Q(.18, .24, "io", torso=3, head=8, w=8, o=-2), Q(.38, .44, "out", torso=0, head=2, w=-13, o=2), Q(.54, .58, "io", torso=3, head=8, w=7, o=-2), Q(.72, .92, "out", torso=-2, head=-8, w=-9, o=1), plant=False), dict(bite=clip(2.0, Q(.20, .34, "io", torso=3, head=13, w=-6), Q(.44, None, "snap", torso=0, head=-5, w=2), Q(.80, None, torso=0, head=2, w=0), plant=False), stir=dict(sag(4.6), plant=False)), [3.5, 7], (9, 1.6))
W["hive_queen"] = (None, dict(feel=clip(2.0, *[Q(.10 + .13 * i, None, "io", b=dict(antenna_n=(12 if i % 2 else -9), antenna_f=(-10 if i % 2 else 11), mandible_n=(-8 if i % 2 else 3), mandible_f=(8 if i % 2 else -3))) for i in range(6)], plant=False), lay=clip(3.0, *[Q(.12 + .1 * i, None, "io", b=dict(abdomen_1=(2 if i % 2 else -2), abdomen_2=(4 if i % 2 else -4), abdomen_3=(-5 if i % 2 else 6))) for i in range(7)], plant=False)), [3, 6], (0, 0))
W["hush_child"] = (lambda r: loop(5.4, Q(0, .18, b=dict(head=0, fist=0, board=0)), Q(.24, .40, "out", b=dict(head=-9, fist=-16, board=-1.5)), Q(.46, .52, "in", b=dict(head=6, fist=9, board=1)), Q(.58, .66, "out", b=dict(head=-5, fist=-13, board=-1)), Q(.76, .94, "io", b=dict(head=9, fist=3, board=1.5)), plant=False), dict(scream=clip(2.2, Q(.12, None, "io", b=dict(head=7, fist=4)), *[Q(.22 + .05 * i, None, "lin", b=dict(head=(-13 if i % 2 else -10), fist=(-17 if i % 2 else -13), board=-2)) for i in range(9)], Q(.86, None, b=dict(head=0, fist=0, board=0)), plant=False)), [3, 6], (24, 1))
W["hypocaust_roaches"] = (lambda r: loop(4.4, merge(swarm(r, ["runner_1", "runner_2", "runner_3"], 16, 4.4, 9)["keys"] + swarm(r, ["spill_1", "spill_2"], 3, 4.4, 1.5)["keys"] + Q(0, .3, b=dict(grate=0)) + Q(.36, .44, "snap", b=dict(grate=-1.6)) + Q(.52, .60, "snap", b=dict(grate=1.2)) + Q(.68, .95, "io", b=dict(grate=0))), plant=False), {}, [4, 8], (0, 0))
W["ice_eel"] = (I(coil, seq("seg_", 2, 5) + ["head"], 4, 7.0, .34, True), dict(rear=rear(seq("seg_", 2, 5) + ["head"], 1.8, 5)), [3, 6], (0, 0))
W["icewed_captain"] = (I(stately, 0, .6), dict(helm=clip(3.0, Q(.22, .40, "io", torso=4, head=-4, o=8), Q(.58, .72, "io", torso=-3, head=5, o=-7), Q(.90, None, torso=0, head=0, o=0)), look=look(12, 3.4), blade=raise_("w", 10, 2.8)), [4, 8], (0, 0))
W["invalid_countess"] = (lambda r: loop(7.2, merge(Q(0, .18, b=dict(countess=0, c_head=0, c_upperarm=0, c_hand=0, litter=0)) + Q(.26, .40, "out", b=dict(countess=-2, c_head=-9, c_upperarm=-9, c_hand=7, litter=.5)) + Q(.48, .56, "snap", b=dict(countess=2, c_head=8, c_upperarm=6, c_hand=-9, litter=-.5)) + Q(.68, .92, b=dict(countess=0, c_head=-4, c_upperarm=0, c_hand=3, litter=0))
                              + man_in_crowd("fb_", r) + man_in_crowd("bb_", r)), plant=False), dict(ring=clip(1.6, *[Q(.12 + .12 * i, None, "io", b=dict(c_forearm=(11 if i % 2 else -9), c_hand=(8 if i % 2 else -8))) for i in range(6)], Q(.92, None, b=dict(c_forearm=0, c_hand=0)), plant=False)), [3, 6], (0, 0))
W["iron_bull"] = (lambda r: loop(10.0, Q(0, .28, head=0, jaw=0), Q(.40, .54, head=7, jaw=4), Q(.61, .66, "snap", head=5, jaw=19), Q(.70, .74, "snap", head=5, jaw=2), Q(.84, .94, head=-6, jaw=0), plant=False), dict(howl=clip(3.0, Q(.20, None, "io", head=6, jaw=2), *[Q(.32 + .06 * i, None, "lin", head=(-8 if i % 2 else -7), jaw=(15 if i % 2 else 12)) for i in range(7)], Q(.86, None, head=0, jaw=0), plant=False)), [4, 8], (0, 0))      # there is somebody in it
_FING = [f"{f}_{i}" for f in ("little", "ring", "middle", "index") for i in (1, 2, 3)] + ["thumb_1", "thumb_2"]
W["kraken_arm"] = (lambda r: loop(6.8, *[Q(t, None, "flow", b=dict({n: round(a * (3 + 2.4 * int(n[-1])) * (1 if i % 2 else .8), 1) for i, n in enumerate(_FING)}, arm_2=round(w * 3, 1), hand=round(-w * 5, 1))) for t, a, w in ((0, 0, 0), (.14, -.5, .5), (.30, .4, 1), (.46, 1.0, .3), (.58, 1.1, -.5), (.72, -.4, -1), (.88, -.7, -.4))], plant=False), dict(drum=clip(2.0, [k for i, f in enumerate(("little", "ring", "middle", "index")) for q in (.10, .46) for k in Q(q + .05 * i, None, "io", b={f + "_1": -8, f + "_2": 5}) + Q(q + .05 * i + .07, None, "in", b={f + "_1": 6, f + "_2": -3}) + Q(q + .05 * i + .20, None, "io", b={f + "_1": 0, f + "_2": 0})], plant=False)), [3, 6], (0, 0))
W["lady_of_the_bower"] = (lambda r: loop(10.0, Q(0, .28, torso=0, head=4, w=0, o=0, wh=0), Q(.36, .50, torso=1, head=-7, w=-4, o=1, wh=6), Q(.57, .72, torso=2, head=8, w=3, o=-2, wh=-6), Q(.84, .94, torso=-1, head=-3, w=-1, o=1, wh=2), plant=False), dict(mirror=clip(3.0, Q(.22, .60, "io", torso=2, head=9, o=-9), Q(.88, None, torso=0, head=0, o=0), plant=False), blow=dict(blows(3.2), plant=False)), [4, 8], (10, .9))
W["lamprey"] = (lambda r: loop(6.4, merge([k for i in (1, 2, 3, 4, 5, 6, 8) for p in [r.random()] for a in [r.uniform(5, 9) * r.choice([-1, 1])] for q in range(4) for k in Q((q / 4 + p) % 1.0, None, "flow", b={f"lamprey_{i}": round(a * math.sin(math.pi / 2 * q + .5), 1)})]), plant=False), {}, [4, 8], (0, 0))
W["last_hour"] = (None, {}, [4, 8], (0, 0))
W["last_prize"] = (None, {}, [4, 8], (0, 0))
W["lemming_drift"] = (None, {}, [4, 8], (0, 0))
W["leviathan_ice"] = (lambda r: loop(8.8, Q(0, .26, jaw=0, b=dict(skull=0, back=0, eye=0)), Q(.36, .48, "io", jaw=14, b=dict(skull=-3, back=.8, eye=6)), Q(.56, .62, "in", jaw=-4, b=dict(skull=2.5, back=0, eye=-5)), Q(.74, .92, "io", jaw=3, b=dict(skull=-1, back=-.6, eye=0)), plant=False), dict(grind=clip(2.4, *[Q(.10 + .11 * i, None, "io", jaw=(5 if i % 2 else -4), b=dict(skull=(1 if i % 2 else -1))) for i in range(7)], Q(.94, None, jaw=0, b=dict(skull=0)), plant=False)), [4, 8], (0, 0))
W["mire_mother"] = (lambda r: loop(11.0, merge(Q(0, .30, jaw=0, b=dict(head=0)) + Q(.42, .54, "io", jaw=18, b=dict(head=2)) + Q(.62, .68, "in", jaw=1, b=dict(head=0)) + Q(.80, .94, "io", jaw=3, b=dict(head=-2)) + Q(.30, None, "io", b=dict(lid_n=0, lid_f=0)) + Q(.325, .34, "io", b=dict(lid_n=9, lid_f=9)) + Q(.37, None, "io", b=dict(lid_n=0, lid_f=0)) + Q(.70, None, "io", b=dict(lid_n=0, lid_f=0)) + Q(.74, .78, "io", b=dict(lid_n=6, lid_f=0)) + Q(.83, None, "io", b=dict(lid_n=0, lid_f=0))), plant=False), {}, [5, 9], (0, 0))
W["mother_of_brine"] = (lambda r: loop(9.0, merge(Q(0, .20, torso=0, head=2, w=0, o=0) + Q(.32, .46, "io", torso=3, head=8, w=-7, o=6) + Q(.58, .70, "io", torso=-3, head=-8, w=6, o=-7) + Q(.84, .94, "io", torso=0, head=-2, w=-2, o=2) + Q(0, .2, b=dict(child_1=0, child_2=0)) + Q(.28, .40, "out", b=dict(child_1=7)) + Q(.46, .60, "out", b=dict(child_2=-7)) + Q(.70, .82, b=dict(child_1=-4, child_2=4))), plant=False), dict(hush=clip(3.4, *[Q(.12 + .18 * i, None, "io", torso=(3 if i % 2 else -3), head=(9 if i % 2 else 3), w=(5 if i % 2 else -5), o=(5 if i % 2 else -5)) for i in range(4)], Q(.90, None, torso=0, head=0, w=0, o=0), plant=False)), [4, 8], (6, 1.3))      # rocks them; they were drowned too
W["mould_sitter"] = (lambda r: loop(10.0, Q(0, .5, "io", torso=0, b=dict(head=0), w=0, o=0), Q(.53, .80, "snap", torso=.8, b=dict(head=-3), w=1.5, o=-1.5), Q(.84, .97, "snap", torso=0, b=dict(head=0), w=0, o=0)), dict(crack=clip(1.4, *[Q(.10 + .07 * i, None, "lin", torso=(1.4 if i % 2 else -1.4), b=dict(head=(3 if i % 2 else -3)), w=(2 if i % 2 else -2)) for i in range(8)], Q(.9, None, torso=0, b=dict(head=0), w=0))), [3, 6], (0, 0))      # he was cast standing; the metal is still moving inside
W["ossuary_grub"] = (I(coil, seq("seg_", 2, 6) + ["head"], 3.0, 6.8), dict(gnaw=clip(2.0, *[Q(.10 + .11 * i, None, "io", b=dict(jaw_n=(9 if i % 2 else -5), jaw_f=(-9 if i % 2 else 5), head=(3 if i % 2 else -2))) for i in range(7)], Q(.94, None, b=dict(jaw_n=0, jaw_f=0, head=0)), plant=False)), [2.5, 5], (0, 0))
W["owner"] = (lambda r: loop(8.6, Q(0, .24, torso=0, head=0, w=0, o=0), Q(.35, .50, torso=3, head=-5, w=6, o=-4), Q(.60, .72, torso=-3, head=6, w=-5, o=5), Q(.86, .95, torso=0, head=-2, w=1, o=0), plant=False), dict(watch=clip(2.6, Q(.20, .56, "io", torso=1, head=10, o=-8), Q(.84, None, torso=0, head=0, o=0), plant=False), lamp=clip(2.2, *[Q(.14 + .17 * i, None, "io", w=(9 if i % 2 else -9)) for i in range(4)], Q(.90, None, w=0), plant=False)), [3.5, 7], (8, 2))
W["powder_mill"] = (lambda r: loop(8.0, merge(turnwheel(8.0, {"stone": 0}) + Q(0, .16, tail=-4, b=dict(neck=0, head=0)) + Q(.26, .40, "io", tail=8, b=dict(neck=7, head=-4)) + Q(.50, .58, "out", tail=-8, b=dict(neck=-5, head=6)) + Q(.72, .92, "io", tail=5, b=dict(neck=3, head=3))), plant=False), dict(shake=clip(1.6, *[Q(.10 + .12 * i, None, "io", b=dict(neck=(5 if i % 2 else -5), head=(-7 if i % 2 else 7))) for i in range(6)], Q(.92, None, b=dict(neck=0, head=0)), plant=False)), [3.5, 7], (10, 1))
W["procession"] = (lambda r: loop(5.6, merge([k for i in range(1, 13) for p in [.012 * i] for k in Q(p, None, "io", b={f"bearer_{i}": -3}) + Q(p + .25, None, "io", b={f"bearer_{i}": 3}) + Q(p + .50, None, "io", b={f"bearer_{i}": -3}) + Q(p + .75, None, "io", b={f"bearer_{i}": 3})] + Q(0, None, "io", b=dict(float=-.6, saint=1.2, saint_head=0)) + Q(.25, None, "io", b=dict(float=.6, saint=-1.2)) + Q(.5, None, "io", b=dict(float=-.6, saint=1.2, saint_head=4)) + Q(.75, None, "io", b=dict(float=.6, saint=-1.2, saint_head=-3))), plant=False), {}, [4, 8], (0, 0))      # left, right, left, right; the saint nods
W["putto"] = (None, dict(giggle=dict(laugh(5, 1.8), plant=False), aim=dict(lean(2.2, .4), plant=False)), [3, 6], (14, .8))
W["rat_king"] = (lambda r: loop(5.0, merge(swarm(r, seq("front_", 1, 4) + ["crest"], 5, 5.0, 3)["keys"] + Q(0, .2, b=dict(core=0, mass_front=0)) + Q(.30, .42, "io", b=dict(core=5, mass_front=1.2)) + Q(.54, .64, "io", b=dict(core=-5, mass_front=-1.2)) + Q(.8, .95, b=dict(core=0, mass_front=0))), plant=False), {}, [4, 8], (0, 0))
W["riven_jarl"] = (lambda r: loop(11.0, Q(0, .28, torso=0, head=0, w=0, o=0), Q(.38, .54, "io", torso=2, head=-7, w=-5, o=0), Q(.62, .70, "in", torso=1, head=5, w=4, o=-3), Q(.82, .94, "io", torso=-2, head=-3, w=0, o=2), plant=False), dict(knock=clip(1.8, *[Q(.14 + .26 * i, None, "io", w=-9) + Q(.28 + .26 * i, None, "in", w=4) for i in range(2)], Q(.84, None, w=0), plant=False), split=dict(roll(2.8, .9), plant=False)), [4, 8], (7, 1.8))
_OCT = [f"arm_r{a}_{b}" for a in range(1, 4) for b in range(1, 3)]
def octopus(r):
    j = json.load(open(os.path.join(RIGS, "rock_octopus.json")))["bones"]
    arms = [b for b in j if b.startswith("arm_")]
    return loop(8.0, merge([k for b in arms for p in [r.random()] for a in [r.uniform(4, 8)] for q in range(4) for k in Q((q / 4 + p) % 1.0, None, "flow", b={b: round(a * math.sin(math.pi / 2 * q), 1)})] + Q(0, .2, b=dict(mantle=-2)) + Q(.45, .6, "io", b=dict(mantle=3)) + Q(.68, .74, "in", b=dict(mantle=-3)) + Q(.9, None, b=dict(mantle=-2))), plant=False)
W["rock_octopus"] = (octopus, {}, [4, 8], (0, 0))
W["root_horror"] = (lambda r: loop(7.6, Q(0, .16, b=dict(trunk_2=0, head=0, lips=0, arm_1=0, arm_2=0, arm_3=0, arm_4=0)), Q(.30, .44, "io", b=dict(trunk_2=-3, head=-7, lips=5, arm_1=8, arm_2=-7, arm_3=6, arm_4=-6)), Q(.56, .64, "io", b=dict(trunk_2=3, head=7, lips=-4, arm_1=-6, arm_2=8, arm_3=-7, arm_4=4)), Q(.78, .92, "io", b=dict(trunk_2=1, head=-2, lips=2, arm_1=3, arm_2=-2, arm_3=2, arm_4=-1)), plant=False), dict(gape=clip(2.2, Q(.20, None, "io", b=dict(trunk_2=4, head=8, lips=-4)), Q(.36, .60, "out", b=dict(trunk_2=-5, head=-12, lips=8)), Q(.86, None, b=dict(trunk_2=0, head=0, lips=0)), plant=False)), [3, 6], (0, 0))
W["saint_unending"] = (lambda r: loop(9.0, Q(0, .22, head=0, jaw=0, b=dict(body=0, arms=0)), Q(.33, .52, "io", head=-10, jaw=18, b=dict(body=-1.2, arms=2)), Q(.60, .66, "in", head=5, jaw=0, b=dict(body=1, arms=-2)), Q(.80, .93, "io", head=9, jaw=0, b=dict(body=0, arms=0)), plant=False), dict(pray=clip(3.0, *[Q(.12 + .1 * i, None, "io", jaw=(16 if i % 2 else 0), head=-4) for i in range(7)], Q(.92, None, jaw=0, head=0), plant=False), writhe=clip(1.8, *[Q(.12 + .15 * i, None, "io", b=dict(body=(2 if i % 2 else -2), arms=(-3 if i % 2 else 3)), head=(7 if i % 2 else -8)) for i in range(5)], Q(.92, None, b=dict(body=0, arms=0), head=0), plant=False)), [3.5, 7], (0, 0))
W["scarecrow"] = (lambda r: loop(7.0, Q(0, .30, torso=0, b=dict(head=0, arm_n=0, arm_f=0)), Q(.36, .50, "out", torso=3, b=dict(head=5, arm_n=-6, arm_f=5)), Q(.55, .84, "snap", torso=-2, b=dict(head=-14, arm_n=4, arm_f=-5)), Q(.95, None, torso=0, b=dict(head=0, arm_n=0, arm_f=0))), dict(twitch=clip(1.1, Q(.10, .30, "snap", torso=3, b=dict(head=13, arm_n=9)), Q(.40, .60, "snap", torso=-2, b=dict(head=-6, arm_n=-5)), Q(.86, None, torso=0, b=dict(head=0, arm_n=0)))), [3, 6], (0, 0))      # the wind moves it. Then the wind drops, and it looks at you
W["sexton_beetles"] = (None, dict(hand=clip(2.0, *[Q(.12 + .16 * i, None, "io", b=dict(hand=(11 if i % 2 else -11))) for i in range(5)], Q(.92, None, b=dict(hand=0)), plant=False)), [3, 6], (0, 0))
W["shattered_god"] = (None, {}, [4, 8], (0, 0))
W["shock_eel"] = (I(coil, seq("seg_", 2, 8) + ["head"], 3.2, 7.4, .32, True), dict(rear=rear(seq("seg_", 4, 8) + ["head"], 1.8, 4)), [3, 6], (0, 0))
W["silent_singers"] = (lambda r: loop(6.0, merge([k for s_, p in (("a_", 0.0), ("b_", .5)) for k in Q(p + .02 if p < .5 else .02, None, "io", b={s_ + "torso": 0, s_ + "head": 0}) + Q(p + .10, p + .20, "io", b={s_ + "torso": 4, s_ + "head": 6}) + Q(p + .28, p + .36, "out", b={s_ + "torso": -3, s_ + "head": -7}) + Q(p + .46, None, "io", b={s_ + "torso": 0, s_ + "head": 0})]), plant=False), {}, [4, 8], (0, 0))      # throat to throat: one leans in, the other gives way, and back
W["simmering_matron"] = (lambda r: loop(8.4, Q(0, .24, torso=0, head=3, w=0, o=0), Q(.34, .50, "io", torso=2, head=-8, w=-6, o=3), Q(.60, .74, "io", torso=-2, head=7, w=5, o=-5), Q(.88, .96, torso=0, head=-2, w=0, o=1), plant=False), dict(sigh=dict(blows(3.4), plant=False), splash=clip(1.8, *[Q(.14 + .22 * i, None, "io", w=-12) + Q(.26 + .22 * i, None, "in", w=6) for i in range(2)], Q(.84, None, w=0), plant=False)), [3.5, 7], (9, 1.6))
W["sleeper_under_the_hold"] = (lambda r: loop(9.0, Q(0, .16, b=dict(body=0, head=0, forearm=0, hand=0)), Q(.42, .52, "io", b=dict(body=-1.6, head=0, forearm=2, hand=-4)), Q(.80, .95, "io", b=dict(body=1, head=0, forearm=-2, hand=4)), plant=False), dict(stir=clip(2.6, Q(.20, .34, "io", b=dict(hand=-13, forearm=5, head=0)), Q(.48, .62, "io", b=dict(hand=9, forearm=-4, head=0)), Q(.88, None, b=dict(hand=0, forearm=0, head=0)), plant=False)), [5, 9], (0, 0))      # the whole of it is one slow breath
W["spire_termites"] = (None, {}, [4, 8], (0, 0))
W["stilled_college"] = (None, {}, [4, 8], (0, 0))
W["stilt_hall"] = (None, {}, [4, 8], (0, 0))
W["storm_catcher"] = (lambda r: loop(5.6, Q(0, .16, torso=0, head=0, w=0, o=0, jaw=0), Q(.24, .38, "out", torso=-4, head=-12, w=-5, o=4, jaw=10), Q(.44, .50, "snap", torso=3, head=8, w=4, o=-5, jaw=0), Q(.62, .78, "io", torso=-2, head=-8, w=-3, o=2, jaw=5), Q(.88, .95, torso=1, head=3, w=1, o=0, jaw=0), plant=False), dict(jolt=dict(shiver(1.0, 11, 1.3), plant=False), laugh=dict(laugh(5, 1.9), plant=False)), [2.5, 5.5], (20, 1))
W["the_broadside"] = (lambda r: crew(r, 7.6, [f"g{i}_" for i in range(1, 5)] + ["b_"], man_in_crowd), {}, [4, 8], (0, 0))
W["the_shrouds"] = (lambda r: crew(r, 7.0, [f"m{i}_" for i in range(1, 8)], man_in_crowd), {}, [4, 8], (0, 0))
W["throne_lion"] = (None, dict(yawn=clip(3.2, Q(.22, .54, "io", head=-11, jaw=17), Q(.66, None, "snap", head=5, jaw=0), Q(.86, None, head=0, jaw=0)), lash=lash()), [4, 8], (0, 0))
W["thunder_whale"] = (lambda r: loop(9.0, Q(0, .20, jaw=0, b=dict(body=0, fin=0)), Q(.36, .48, "io", jaw=7, b=dict(body=-2, fin=8)), Q(.58, .66, "in", jaw=-3, b=dict(body=1.5, fin=-8)), Q(.82, .94, "io", jaw=2, b=dict(body=.5, fin=3)), plant=False), dict(call=clip(3.0, Q(.20, None, "io", jaw=-2, b=dict(body=1)), Q(.38, .66, "io", jaw=12, b=dict(body=-3, fin=6)), Q(.88, None, jaw=0, b=dict(body=0, fin=0)), plant=False)), [4, 8], (0, 0))
W["tub_hurrier"] = (I(shambling, 5, .6), dict(haul=haul(2, 2.8), drop=sag(), wipe=scratch()), [3, 6], (22, 1.6))
W["void_mammoth"] = (lambda r: loop(11.0, merge(Q(0, .24, tail=-4, b=dict(neck=0, head=0, ear=0)) + Q(.34, .50, "io", tail=6, b=dict(neck=3, head=4, ear=9)) + Q(.58, .64, "io", tail=-6, b=dict(neck=1, head=2, ear=-6)) + Q(.76, .92, "io", tail=4, b=dict(neck=-3, head=-5, ear=6)) + [k for i in (1, 2, 3) for q in range(5) for k in Q(.04 + .18 * q, None, "flow", b={f"trunk_{i}": round(i * 3.4 * math.sin(math.pi / 2 * q - i * .6), 1)})])), dict(shake=clip(2.0, *[Q(.12 + .12 * i, None, "io", b=dict(head=(5 if i % 2 else -5), ear=(14 if i % 2 else -10))) for i in range(6)], Q(.92, None, b=dict(head=0, ear=0)))), [4, 8], (5, 1.6))
W["wheel_of_thrones"] = (lambda r: loop(12.0, *[Q(t, t2, e, b=dict(outer=o, inner=i), s=dict(hub_eye=(x, y))) for t, t2, e, o, i, x, y in ((0, .16, "io", 0, 0, 0, 0), (.20, .30, "snap", 0, 0, -9, 2), (.34, .42, "snap", 0, 0, 7, -5), (.52, .60, "io", 5, -9, 4, 4), (.63, .74, "snap", 5, -9, -8, -2), (.88, .97, "io", -4, 6, 0, 0))], plant=False),
    dict(grind=clip(2.0, *[Q(.10 + .10 * i, .15 + .10 * i, "snap", b=dict(outer=1.6 * (i + 1), inner=-2.4 * (i + 1))) for i in range(6)], Q(1.0, None, "io", b=dict(outer=0, inner=0)), plant=False)), [4, 8], (0, 0))      # rings within rings, and the eye in the middle of them goes from one of you to the next
W["wind_seller"] = (I(frail, 3, .8), dict(untie=count(4, 2.8), whistle=blows(3.0), laugh=laugh(4, 2.0, .8)), [3, 6], (14, 1.1))


# ================================================================== written out
# what it looks like just before it strikes, for those whose blows begin too small to be read (the others: MotionPlayer.ready_for)
READY = {
    "hound": lambda: loop(2.6, Q(0, .42, pel=(-9, 0), drop=.17, head=15, tail=-15, jaw=7), Q(.54, .92, pel=(-10, 0), drop=.19, head=17, tail=-19, jaw=12)),      # down in front, hackles up, all of it drawn back
    "perched": lambda: loop(2.4, Q(0, .42, wing=36, head=-15, tail=-6, off=(-7, -5), jaw=9), Q(.54, .92, wing=41, head=-18, tail=-8, off=(-8, -7), jaw=14)),      # wings up and open, the head drawn back
    "flight": lambda: loop(2.0, Q(0, .42, wing=34, head=-13, tail=-6, off=(-9, -16)), Q(.54, .92, wing=40, head=-16, tail=-8, off=(-10, -20)), plant=False),
}
# (2026-12-31: these three were told apart from their waiting only by who knew what to look for; now their outline changes)
READY_ONE = {
    # chest on the floor, haunches up, tail stood straight: it is a spring
    "plague_wolf": lambda: loop(2.6, Q(0, .42, pel=(-16, 0), drop=.34, head=18, tail=-30, jaw=12, b=dict(spine_2=8, spine_3=7)), Q(.54, .92, pel=(-18, 0), drop=.38, head=20, tail=-36, jaw=17, b=dict(spine_2=9, spine_3=8))),
    # doubled down over her own claws with both wings straight up behind her
    "harpy_matron": lambda: loop(2.4, Q(0, .42, wing=56, head=-24, tail=-22, jaw=13, b=dict(body=17), s=dict(body=(-8, 30))), Q(.54, .92, wing=62, head=-27, tail=-26, jaw=18, b=dict(body=19), s=dict(body=(-10, 36)))),
    # stood on her tail in the air, wings back, claws out before her
    "storm_harpy": lambda: loop(2.0, Q(0, .42, wing=56, head=14, tail=18, off=(-14, -34), b=dict(body=-21, thigh_n=-26, thigh_f=-30, leg_n=12, leg_f=10)), Q(.54, .92, wing=64, head=16, tail=22, off=(-16, -42), b=dict(body=-24, thigh_n=-32, thigh_f=-36, leg_n=16, leg_f=12)), plant=False),
    "barrow_draugr": lambda: loop(3.0, Q(0, .42, pel=(-12, 15), torso=-11, head=6, w=-25, o=-12), Q(.54, .92, pel=(-12, 17), torso=-12, head=7, w=-28, o=-13))}      # sat back on his heel, the axe behind his shoulder


def build(key):
    idle, acts, gap, breath = W[key]
    r = random.Random(sum(ord(c) * (i + 7) for i, c in enumerate(key)))
    d = {}
    if idle:
        d["idle"] = idle(r)
        d["sway"] = 0.0
    names = {}
    for n, c in acts.items():
        d["act_" + n] = c
        names["act_" + n] = 3 if not names else 2
    d["life"] = {"breath": {"rate": breath[0], "deep": breath[1]} if breath[0] else {}, "gap": gap, "acts": names}
    mk = READY_ONE.get(key) or READY.get(getattr(idle, "kind", ""))
    if mk:
        d["stance_strike"] = mk()
        d["life"]["stance"] = {"attack": "stance_strike"}
    B = set(json.load(open(os.path.join(RIGS, key + ".json")))["bones"])
    crew = {b.split("_", 1)[1] for b in B if "_" in b}
    for cn, c in d.items():
        if isinstance(c, dict) and "keys" in c:
            for k in c["keys"]:
                for g in ("b", "s"):
                    for b in list(k.get(g, {})):
                        if b not in B and b not in crew:
                            if b not in ("torso", "head"):
                                print("  ", key, cn, "has no", b)
                            del k[g][b]
                    if g in k and not k[g]:
                        del k[g]
            c["keys"] = [k for k in c["keys"] if len(k) > 2]
            for ch in ("off", "pel"):      # a hem of zeros is no channel
                if all(k.get(ch, [0, 0]) == [0, 0] for k in c["keys"]):
                    for k in c["keys"]: k.pop(ch, None)
    return d


def tread(key, d):
    """A leg of one piece that taps the floor comes up off it, never through it: which way is up is measured on the drawing (the beetle's hind foot went 26 px into the floor on every second tap, and no key of any
    move could reach it: it was the waiting, coming back in; 2026-12-31)."""
    import numpy as np
    from PIL import Image
    j = json.load(open(os.path.join(RIGS, key + ".json"))); B = j["bones"]; pts = {}
    for L in j["layers"]:
        b = L["bone"]
        if not b.startswith("leg_") or any(v["parent"] == b for v in B.values()): continue
        f = os.path.join(HERE, "..", "..", "assets/art/rigs_li", key, L["name"] + ".webp")
        if not os.path.exists(f): continue
        im = np.asarray(Image.open(f).convert("RGBA"))[::3, ::3, 3]; y, x = np.nonzero(im > 120)
        if len(y): pts.setdefault(b, []).append(np.stack([L["pos"][0] + (x + .5) / im.shape[1] * L["size"][0], L["pos"][1] + (y + .5) / im.shape[0] * L["size"][1]], 1))
    def dip(b, a):      # how much lower its lowest point is when turned (a figure facing left: + is against the clock)
        q = np.concatenate(pts[b]) - np.array(B[b]["pivot"]); r = math.radians(-a)
        return float((q[:, 0] * math.sin(r) + q[:, 1] * math.cos(r)).max() - q[:, 1].max())
    most = 0.005 * j["ground"]
    for c in d.values():
        for k in c.get("keys", []) if isinstance(c, dict) else []:
            for b, a in k.get("b", {}).items():
                if b not in pts or abs(a) < 0.5 or dip(b, a) <= most: continue
                if abs(a) < 9 and dip(b, -a) <= most: k["b"][b] = -a; continue      # a tap: the other way is up
                while abs(a) > 0.5 and dip(b, a) > most: a *= 0.8
                k["b"][b] = round(a, 2)
    return d


if __name__ == "__main__":
    if "--who" in sys.argv:
        en = json.load(open(os.path.join(HERE, "..", "..", "data", "enemies.json")))
        for k in en:
            p = os.path.join(M, f"foe_{k}.json")
            if k not in W and not (os.path.exists(p) and "life" in json.load(open(p))):
                print(k, end=" ")
        print()
        sys.exit()
    out = {k: tread(k, build(k)) for k in W}
    with open(os.path.join(M, "waits.json"), "w") as f:      # a line for each figure, so that a change to one is a change to one
        f.write("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in sorted(out.items())) + "\n}\n")
    print(len(out), "figures,", os.path.getsize(os.path.join(M, "waits.json")) // 1024, "KB")
