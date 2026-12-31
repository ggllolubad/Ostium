#!/usr/bin/env python3
"""The second generation of motions (Cole, 2026-12-30: "total animation revamp [...] I want people's character and personality to come out in their
animations"). Called by hero_motions.save(): takes a calling's set as it was and lays the new one over it. What is new in the format is in
docs/ANIMATION.md, "Second generation": "flow" keys, "life" (breath, small acts, stances), "dash".

How each hero moves, which every clip of theirs must show:
  Duelist       vain, quick, never still. Weight on the balls of his feet, the point always asking a question. Crosses the field in a bound, strikes at full
                stretch, is home before you have seen it, and flicks the blade clean.
  Bulwark       slow, sure, enormous. Nothing moves until everything moves: the wind-up is long, the blow falls all at once, the floor answers.
  Elementalist  a stooped scholar holding something that wants to get away. The hands are never at rest, the head follows the flame; when he truly casts it
                lifts him off the ground.
"""
import copy

from fk import arm


def K(t, e="io", **kw):
    return dict({"t": t, "e": e}, **kw)


def clip(dur, keys, **kw):
    return dict({"dur": dur, "keys": keys}, **kw)


def M(*ds, **kw):
    out = {}
    for d in ds:
        out.update(d)
    out.update(kw)
    return out


def short(d):
    """Keeps every bone on the near side of its key before, so nothing unwinds the long way round."""
    last = {}
    for k in d["keys"]:
        if "b" in k:
            k["b"] = dict(k["b"])      # its own: the same pose is used in other clips, and is wound another way there
        for b, v in k.get("b", {}).items():
            if b in last and b not in ("rapier", "dagger"):
                while v - last[b] > 180:
                    v -= 360
                while v - last[b] < -180:
                    v += 360
            k["b"][b] = last[b] = round(v, 1)
    # a joint that has gone more than half round comes home by the short way: a whole turn is the same as none
    home = {b: 360.0 * round(v / 360.0) for b, v in last.items() if abs(v) > 180 and b not in ("rapier", "dagger")}
    home = {b: v for b, v in home.items() if v}
    if home:
        if d["keys"][-1]["t"] >= 1.0:
            d["keys"][-1].setdefault("b", {}).update(home)
        else:
            d["keys"].append(K(1.0, "io", b=home))
    return d


# ------------------------------------------------------------------ the Duelist
def stand(T, *poses, **kw):
    """A way of standing (Cole, 2026-12-30: "liquidy noodles [...] I want people to feel intentional"): poses that are come into decisively and then
    held, not a drift between them. poses: (from, to, pel, bones, ease). Between "to" and the next "from" the weight goes over, all of the body at
    once; the head stays on whoever is in front (it takes back what the chest turns)."""
    ks = []
    for p in poses:
        t0, t1, pel, b = p[:4]
        e = p[4] if len(p) > 4 else "io"
        b = dict(b)
        b.setdefault("head", 0)
        b["head"] = b["head"] - b.get("torso", 0)
        ks.append(K(t0, e, pel=pel, b=b))
        if t1 > t0:
            ks.append(K(t1, "lin", pel=pel, b=dict(b)))
    return clip(T, ks, loop=True, plant=True, **kw)


def duelist(d):
    """Light. Off the mark at once, home before it is seen; nothing about him is loose."""
    n = lambda u, f, p: arm("duelist", "n", u, f, "rapier", p)
    f = lambda u, fo, p: arm("duelist", "f", u, fo, "dagger", p)
    F0 = f(-158, -56, -135)                     # the dagger high behind him, as drawn
    BACK = f(-172, -100, -160)                    # back for balance
    d["mass"] = 0.85
    # light cloth on a man who crosses the floor in one bound: the whole of it swings out behind him in the lunge (it was too stiff). It is not bent
    d.setdefault("dyn", {})["cape"] = {"g": 0.45, "z": 0.34, "max": 42.0, "i": 1.1, "f": 1.3}
    d["edge"] = {"bone": "rapier", "from": 0.3}
    # a fencer's guard: still, a short step in to measure them, the point under theirs and up again, a step out
    d["idle"] = stand(5.4,
        (0.0, 0.27, [0, 6], M(n(46, 26, 34), torso=0, upperarm_f=0)),
        (0.32, 0.47, [11, 11], M(n(35, 14, 18), torso=2, upperarm_f=3)),
        (0.495, 0.51, [11, 11], M(n(36, 18, 38), torso=2, upperarm_f=3)),
        (0.54, 0.67, [12, 11], M(n(34, 11, 10), torso=2, upperarm_f=3), "out"),
        (0.73, 0.95, [-9, 9], M(n(54, 18, 22), torso=-2, upperarm_f=-3)))
    # a turn of the wrist: the blade up past his ear, and level again. that is all, and he knows how it looked
    d["act_roll"] = clip(1.15, [
        K(0.2, "out", pel=[2, 4], b=M(n(36, 4, 16), torso=0, head=-1, rapier=-98)),
        K(0.36, "lin", b=M(n(36, 4, 16), head=-2, rapier=-100)),
        K(0.5, "snap", pel=[3, 6], b=M(n(36, 10, 12), torso=1, head=-3, rapier=0)),
        K(0.82, "lin", pel=[3, 6], b=M(n(36, 10, 12), torso=1, head=-3, rapier=0)),
    ], plant=True)
    # the front foot stamps and the point jumps at them, to see who flinches
    d["act_stamp"] = clip(0.95, [
        K(0.2, "out", pel=[-6, 5], b=M(n(60, 8, 12), torso=-3, head=3)),
        K(0.32, "snap", pel=[14, 15], b=M(n(16, 6, 4), torso=5, head=-5)),
        K(0.58, "lin", pel=[14, 15], b=M(n(16, 6, 4), torso=5, head=-5)),
        K(0.8, "io", pel=[0, 6], b=M(n(46, 24, 30), torso=0, head=0)),
    ], plant=True, feet={"thigh_n": [[0.06, 0.32, 0, -24]]})
    # the dagger turned once in his fingers, without a look at it
    d["act_toss"] = clip(1.05, [
        K(0.2, "out", b=M(f(176, -100, -146), torso=-1, head=0, dagger=0)),
        K(0.3, "lin", b={"dagger": 0}),
        K(0.56, "io", b=M(f(176, -100, -146), torso=-1, head=-1, dagger=-360)),
        K(0.76, "lin", b=M(f(176, -100, -146), dagger=-360)),
        K(1.0, "io", b={"dagger": -360}),
    ], plant=True)
    d["stance_attack"] = stand(2.6, (0.0, 0.42, [-13, 19], M(n(106, 8, 4), BACK, torso=-4)), (0.54, 0.9, [-11, 21], M(n(108, 10, 2), BACK, torso=-3)))
    d["stance_guard"] = stand(3.0, (0.0, 0.42, [-8, 13], M(n(52, -28, -58), f(-172, -66, -112), torso=-2)), (0.54, 0.9, [-7, 15], M(n(53, -29, -62), f(-172, -66, -112), torso=-1)))
    d["life"] = {"breath": {"rate": 18, "deep": 0.8}, "gap": [3.5, 7.0], "acts": {"act_roll": 3, "act_stamp": 2, "act_toss": 2},
                 "stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_guard"}}
    COIL = M(n(108, 8, 4), BACK, torso=-5, head=5)
    LUNGE = M(n(-9, -12, -11), BACK, torso=9, head=-10)       # one line from the back heel to the point
    HOME = M(n(48, 22, 28), F0, torso=0, head=0)
    CLEAN = M(n(46, 20, 74), torso=0, head=-1)
    d["thrust"] = short(clip(0.95, [
        K(0.17, "out", pel=[-15, 19], off=[-10, 0], lean=-2, b=COIL),
        K(0.24, "lin", pel=[-15, 19], off=[-10, 0], lean=-2, b=COIL),
        K(0.36, "snap", pel=[24, 38], off=[0, 0], lean=3, b=LUNGE),
        K(0.54, "lin", pel=[24, 38], lean=3, b=LUNGE),
        K(0.74, "io", pel=[-3, 8], lean=0, b=HOME),
        K(0.8, "snap", b=CLEAN),
        K(0.88, "lin", pel=[-2, 7], b=CLEAN),
    ], impact=0.36, plant=True, still=1.0, fx="pierce", dash=[0.22, 0.36, 0.55, 0.78], hop=6, aim=0.34))
    BEAT = M(n(48, -45, -88), torso=-5, head=5)
    THROAT = M(n(-30, -36, -34), BACK, torso=6, head=-6)      # over their guard and in at the neck
    d["riposte"] = short(clip(1.12, [
        K(0.12, "out", pel=[-10, 13], off=[-8, 0], lean=-2, b=M(n(64, -6, -14), torso=-3, head=3)),
        K(0.2, "snap", pel=[-12, 15], off=[-10, 0], lean=-3, b=BEAT),
        K(0.28, "lin", pel=[-12, 15], off=[-10, 0], lean=-3, b=BEAT),
        K(0.37, "out", pel=[-14, 20], off=[-10, 0], lean=-2, b=COIL),
        K(0.48, "snap", pel=[26, 14], lean=2, b=THROAT),
        K(0.62, "lin", pel=[26, 14], lean=2, b=THROAT),
        K(0.8, "io", pel=[-3, 8], lean=0, b=HOME),
        K(0.86, "snap", b=CLEAN),
    ], impact=0.48, plant=True, still=1.0, fx="pierce", dash=[0.36, 0.48, 0.63, 0.86], hop=6, aim=0.17))
    # up over their guard, and the dagger down behind the collarbone with his whole weight on it
    d["dagger_stab"] = short(clip(1.1, [
        K(0.16, "out", pel=[-8, 28], off=[-6, 0], lean=-2, b=M(n(70, 40, 60), F0, torso=3, head=0)),
        K(0.36, "out", pel=[2, 0], lean=-3, b=M(n(100, 80, 96), f(-104, -74, -112), torso=-7, head=6)),
        K(0.48, "in", pel=[14, 16], lean=5, b=M(n(118, 100, 116), f(-30, 12, 44), torso=10, head=-6)),
        K(0.62, "lin", pel=[14, 20], lean=5, b=M(n(118, 100, 116), f(-26, 16, 48), torso=11, head=-6)),
        K(0.82, "io", pel=[-3, 8], lean=0, b=M(n(48, 22, 28), F0, torso=0, head=0)),
    ], impact=0.48, plant=True, still=1.0, fx="pierce", dash=[0.18, 0.48, 0.64, 0.88], hop=58, hop_back=16, aim=0.2, depth=18,
        feet={"thigh_n": [[0.19, 0.48, 18, -34]], "thigh_f": [[0.2, 0.5, -26, -22]]},
        edge={"bone": "dagger", "from": 0.2}, z=[[0.34, 0.76, {"@upperarm_f": 21.5, "@forearm_f": 21.6, "@dagger": 21.7, "@hand_f": 21.8}]]))
    # high, low, and then through: each one arrives, is there, and is gone
    IN1, IN2 = M(n(-18, -22, -20), BACK, torso=5, head=-5), M(n(26, 18, 16), BACK, torso=8, head=-8)
    d["flurry"] = short(clip(1.45, [
        K(0.1, "out", pel=[-13, 17], off=[-8, 0], lean=-2, b=COIL),
        K(0.2, "snap", pel=[14, 20], lean=2, b=IN1),
        K(0.26, "lin", pel=[14, 20], lean=2, b=IN1),
        K(0.32, "out", pel=[2, 18], lean=0, b=M(n(84, -4, 4), BACK, torso=0, head=0)),
        K(0.38, "snap", pel=[16, 30], lean=3, b=IN2),
        K(0.44, "lin", pel=[16, 30], lean=3, b=IN2),
        K(0.52, "out", pel=[-10, 22], lean=-2, b=COIL),
        K(0.6, "snap", pel=[26, 38], lean=4, b=M(LUNGE, torso=10)),
        K(0.72, "lin", pel=[26, 38], lean=4, b=M(LUNGE, torso=10)),
        K(0.86, "io", pel=[-3, 8], lean=0, b=HOME),
        K(0.91, "snap", b=CLEAN),
    ], impact=0.6, plant=True, still=1.0, fx="pierce", hits=[0.2, 0.38, 0.6], dash=[0.08, 0.2, 0.73, 0.9], hop=6, aim=0.36))
    # he goes through the whole line with the edge laid along it, stops, and only then does it open
    d["sweep_cut"] = short(clip(1.45, [
        K(0.18, "out", pel=[-15, 24], off=[-10, 0], lean=-3, b=M(n(142, 100, 142), torso=-10, head=9)),
        K(0.26, "lin", pel=[-15, 24], off=[-10, 0], lean=-3, b=M(n(142, 100, 142), torso=-10, head=9)),
        K(0.34, "out", pel=[16, 28], lean=5, b=M(n(24, 0, -14), BACK, torso=8, head=-7)),      # out it comes, level, and it stays there while he runs
        K(0.52, "lin", pel=[16, 28], lean=5, b=M(n(24, 0, -14), BACK, torso=8, head=-7)),
        K(0.58, "out", pel=[8, 24], lean=2, b=M(n(70, 40, 62), BACK, torso=3, head=-2)),
        K(0.7, "lin", pel=[8, 24], lean=2, b=M(n(70, 40, 62), BACK, torso=3, head=-2)),
        K(0.88, "io", pel=[-3, 9], lean=0, b=HOME),
    ], impact=0.38, plant=True, still=1.0, fx="melee", dash=[0.24, 0.54, 0.7, 0.93], stay=-60, hop=4, through=True, to="far"))
    d["feint"] = short(clip(1.05, [
        K(0.16, "out", pel=[-12, 18], off=[-8, 0], lean=-2, b=COIL),
        K(0.28, "snap", pel=[18, 28], lean=3, b=M(n(14, 8, 6), BACK, torso=7, head=-7)),
        K(0.36, "lin", pel=[18, 28], lean=3, b=M(n(14, 8, 6), BACK, torso=7, head=-7)),
        K(0.48, "out", pel=[-9, 9], lean=-2, b=M(n(54, -34, -60), F0, torso=-4, head=0)),
        K(0.58, "snap", pel=[-5, 7], b=M(n(32, 6, -26), torso=-1, head=-3)),
        K(0.66, "snap", b=M(n(32, 8, 14), torso=-1, head=-3)),
        K(0.84, "lin", pel=[-5, 7], b=M(n(32, 8, 14), torso=-1, head=-3)),
    ], impact=0.58, plant=True, still=1.0, fx="hex", dash=[0.14, 0.28, 0.36, 0.52], stay=230, most=150, hop=6))
    d["parry"] = short(clip(0.95, [
        K(0.14, "out", pel=[-4, 8], b=M(n(60, 10, 40), torso=2, head=0)),
        K(0.28, "out", pel=[-13, 18], off=[-12, 0], lean=-3, b=M(n(40, -44, -66), f(28, 36, -66), torso=-5, head=5)),
        K(0.72, "lin", pel=[-12, 18], off=[-12, 0], lean=-3, b=M(n(40, -44, -66), f(28, 36, -66), torso=-5, head=5)),
    ], impact=0.28, plant=True, still=0.9, fx="ward", z=[[0.12, 0.9, {"@upperarm_f": 21.5, "@forearm_f": 21.6, "@dagger": 21.7, "@hand_f": 21.8}]]))
    # the salute, blade upright before his face; cut down to the side; on guard
    d["en_garde"] = short(clip(1.2, [
        K(0.18, "out", pel=[0, 1], b=M(n(48, -66, -92), torso=-1, head=0)),
        K(0.34, "lin", pel=[0, 1], b=M(n(48, -66, -92), torso=-1, head=0)),
        K(0.44, "snap", pel=[2, 6], b=M(n(48, 34, 62), torso=1, head=0)),
        K(0.58, "out", pel=[-13, 20], lean=-2, b=M(n(106, 8, 4), BACK, torso=-4, head=4)),
        K(0.84, "lin", pel=[-13, 20], lean=-2, b=M(n(106, 8, 4), BACK, torso=-4, head=4)),
    ], impact=0.58, plant=True, still=0.9, fx="buff"))
    d["hit"] = clip(0.5, [
        K(0.12, "snap", pel=[-6, 6], off=[-13, 0], lean=-3, b={"torso": -7, "head": 3, "upperarm_n": 7, "upperarm_f": 6}),
        K(0.32, "lin", pel=[-6, 7], off=[-13, 0], lean=-3, b={"torso": -7, "head": 3, "upperarm_n": 7, "upperarm_f": 6}),
        K(0.72, "io", pel=[0, 3], off=[-2, 0], b={"torso": 0, "head": 0, "upperarm_n": 0, "upperarm_f": 0}),
    ], plant=True, still=0.8)
    d["hit_heavy"] = clip(0.85, [
        K(0.09, "snap", pel=[-8, 10], off=[-26, 0], lean=-6, b={"torso": -11, "head": -5, "upperarm_n": 14, "forearm_n": 8, "upperarm_f": 12}),
        K(0.24, "lin", pel=[-8, 14], off=[-28, 0], lean=-6, b={"torso": -11, "head": -5, "upperarm_n": 14, "forearm_n": 8, "upperarm_f": 12}),
        K(0.46, "io", pel=[2, 22], off=[-28, 0], lean=1, b={"torso": 6, "head": -3, "upperarm_n": 0, "forearm_n": 0, "upperarm_f": 0}),
        K(0.8, "io", pel=[0, 6], off=[-5, 0], lean=0, b={"torso": 0, "head": 0}),
    ], plant=True, still=1.0)
    d["dodge"] = clip(0.72, [
        K(0.14, "out", pel=[3, 18], b={"torso": 3, "head": -3}),
        K(0.38, "out", off=[-60, -26], lean=-6, b=M(n(20, 0, -20), torso=-5, head=6)),
        K(0.56, "in", off=[-66, 0], pel=[-4, 24], lean=-2, b=M(n(66, 22, 30), torso=3, head=-3)),
        K(0.74, "lin", off=[-62, 0], pel=[-3, 18], b=M(n(60, 22, 28), torso=1, head=-1)),
    ], impact=0.3, plant=True, still=1.0, fx="buff", feet={"thigh_n": [[0.12, 0.56, 14, -24]], "thigh_f": [[0.14, 0.58, -14, -18]]})


# ------------------------------------------------------------------ the Bulwark
def bulwark(d):
    """Heavy: he and the door weigh as much as a horse. It takes him time to start and nothing stops him once he has: the blow gathers speed all the way
    down, lands with the head of the mace, and the mace is still where it landed when he hauls it off."""
    n = lambda u, f, p: arm("bulwark", "n", u, f, "mace", p)
    DOOR = {"bone": "door", "at": [317, 238]}
    d["mass"] = 1.9
    d.setdefault("dyn", {})["bedroll"] = {"g": 0.40, "z": 0.24, "max": 16.0, "i": 1.15, "f": 2.3}      # it jumps on his back with every step
    # he walks behind the door: it goes out before him at arm's length, and he steps no farther than it covers
    d["gait"] = {"step": 0.72}
    d["ahead"] = {"door": 28}
    d["edge"] = {"bone": "mace", "from": 0.55}
    # he stands behind the door. now and then the weight goes from one leg to the other, and everything on him goes with it
    d["idle"] = stand(8.4,
        (0.0, 0.34, [-4, 5], M(n(93, -2, -36), torso=0, upperarm_f=0)),
        (0.46, 0.84, [6, 10], M(n(91, 6, -26), torso=2.5, upperarm_f=-2)))
    UP, DOWN = n(96, -58, -72), n(118, -28, -13)      # the head of it comes down on the top planks
    # iron on oak, twice: he is still here
    d["act_knock"] = short(clip(1.9, [
        K(0.2, "io", pel=[-2, 5], b=M(UP, torso=-2, head=2)),
        K(0.27, "in", pel=[1, 8], b=M(DOWN, torso=1, head=-1, door=1.5)),
        K(0.34, "lin", pel=[1, 8], b=M(DOWN, torso=1, head=-1, door=1)),
        K(0.46, "io", pel=[-2, 5], b=M(UP, torso=-2, head=2, door=0)),
        K(0.53, "in", pel=[2, 9], b=M(DOWN, torso=2, head=-2, door=2)),
        K(0.72, "lin", pel=[2, 9], b=M(DOWN, torso=2, head=-2, door=1)),
    ], plant=True))
    # the door is heaved off the floor and set down where he wants it
    d["act_reseat"] = clip(2.1, [
        K(0.24, "io", pel=[-3, 14], b={"torso": -2, "head": 2, "upperarm_f": -3, "forearm_f": -3}, s={"door": [0, 0]}),
        K(0.42, "io", pel=[-2, 5], b={"torso": -4, "head": 4, "upperarm_f": -9, "forearm_f": -7}, s={"door": [3, -12]}),
        K(0.5, "lin", pel=[-2, 5], b={"torso": -4, "head": 4, "upperarm_f": -9, "forearm_f": -7}, s={"door": [4, -12]}),
        K(0.57, "in", pel=[2, 15], b={"torso": 2, "head": -2, "upperarm_f": -1, "forearm_f": 0}, s={"door": [4, 1]}),
        K(0.72, "io", pel=[1, 9], b={"torso": 1, "head": -1, "upperarm_f": 0, "forearm_f": 0}, s={"door": [2, 0]}),
    ], plant=True)
    # the mace laid back on his shoulder; he waits; he takes it down
    REST = M(n(52, -92, -126), torso=-2, head=2)
    d["act_shoulder"] = short(clip(3.2, [
        K(0.2, "io", pel=[-3, 6], b=REST),
        K(0.42, "lin", b=REST),
        K(0.5, "io", b=M(REST, head=-3)),
        K(0.68, "lin", b=M(REST, head=-3)),
        K(0.9, "io", pel=[0, 6], b=M(n(92, 0, -34), torso=0, head=0)),
    ], plant=True))
    d["stance_attack"] = stand(4.0, (0.0, 0.42, [-7, 13], M(n(36, -88, -120), torso=-4)), (0.54, 0.9, [-6, 16], M(n(37, -89, -123), torso=-3)))
    d["stance_guard"] = stand(4.4, (0.0, 0.42, [2, 20], M(n(104, 20, -30), torso=4, upperarm_f=-5, forearm_f=-3)), (0.54, 0.9, [3, 23], M(n(105, 21, -28), torso=5, upperarm_f=-6, forearm_f=-3)))
    d["life"] = {"breath": {"rate": 10, "deep": 1.1}, "gap": [6.0, 12.0], "acts": {"act_knock": 3, "act_reseat": 2, "act_shoulder": 2},
                 "stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_guard"}}
    HIGH = n(-98, -138, -156)
    ON = n(-16, -26, 2)       # the head of it on their helm
    # it goes up slowly, he comes on under it, two steps, and it falls
    d["overhead"] = short(clip(1.95, [
        K(0.16, "io", pel=[-5, 16], lean=-1, b=M(n(74, -36, -66), torso=1, head=0)),
        K(0.38, "io", pel=[-9, 4], lean=-4, b=M(HIGH, torso=-8, head=7, upperarm_f=4)),
        K(0.43, "lin", pel=[-10, 4], lean=-4, b=M(n(-100, -141, -162), torso=-9, head=8, upperarm_f=4)),
        K(0.5, "io", pel=[6, 9], lean=1, b=dict(torso=3, head=-2)),           # the hips go, then the back, and the arm last
        K(0.56, "heave", b=ON),
        K(0.56, "lin", pel=[16, 18], lean=6, b=dict(torso=12, head=-7, upperarm_f=-8)),
        K(0.62, "out", pel=[18, 27], lean=7, b=M(n(-8, -14, 12), torso=14, head=-8, upperarm_f=-8)),
        K(0.7, "lin", pel=[18, 27], lean=7, b=M(n(-8, -14, 12), torso=14, head=-8, upperarm_f=-8)),
        K(0.84, "io", pel=[2, 14], lean=0, b=M(n(82, 20, 16), torso=3, head=-2, upperarm_f=0)),
    ], impact=0.56, plant=True, still=1.0, fx="crush", dash=[0.24, 0.56, 0.7, 0.96], aim=0.13, stride=92, step=20))
    # the shoulder goes into the door and the door goes into them
    BACKED = M(n(108, 28, -20), torso=-5, head=4, upperarm_f=8, forearm_f=8, door=3)
    RAM = M(n(126, 54, 6), torso=9, head=-3, upperarm_f=-16, forearm_f=-12, hand_f=14, door=-13)
    d["door_bash"] = clip(1.5, [
        K(0.2, "io", pel=[-12, 22], off=[-16, 0], lean=-3, b=BACKED),
        K(0.28, "lin", pel=[-12, 22], off=[-16, 0], lean=-3, b=BACKED),
        K(0.5, "in", pel=[18, 24], off=[0, 0], lean=9, b=RAM, s={"door": [0, -8]}),
        K(0.66, "lin", pel=[20, 25], off=[4, 0], lean=9, b=RAM, s={"door": [0, -8]}),
        K(0.82, "io", pel=[3, 16], lean=1, b=M(n(98, 10, -26), torso=2, head=0, upperarm_f=0, forearm_f=0, hand_f=0, door=0), s={"door": [0, 0]}),
    ], impact=0.5, plant=True, still=1.0, fx="crush", dash=[0.24, 0.5, 0.67, 0.95], edge={"bone": "none"}, strike=DOOR, depth=4, stride=92, step=18)
    d["wide_swing"] = short(clip(1.85, [
        K(0.16, "io", pel=[-3, 14], b=M(n(108, 40, 20), torso=-3, head=2)),
        K(0.38, "io", pel=[-12, 18], lean=-4, b=M(n(142, 70, 160), torso=-12, head=9, upperarm_f=5)),
        K(0.41, "lin", pel=[-12, 18], lean=-4, b=M(n(143, 71, 163), torso=-13, head=9, upperarm_f=5)),
        K(0.49, "heave", pel=[4, 18], lean=1, b=M(n(92, 14, 88), torso=0, head=0)),
        K(0.56, "lin", pel=[16, 19], lean=6, b=M(n(20, -8, -4), torso=11, head=-7, upperarm_f=-6)),
        K(0.64, "out", pel=[21, 22], lean=7, b=M(n(14, -14, -12), torso=14, head=-9)),      # through them, not up off them
        K(0.72, "lin", pel=[21, 22], lean=7, b=M(n(14, -14, -12), torso=14, head=-9)),
        K(0.86, "io", pel=[2, 12], lean=0, b=M(n(76, -4, -36), torso=2, head=0, upperarm_f=0)),
    ], impact=0.56, plant=True, still=1.0, fx="crush", dash=[0.26, 0.56, 0.72, 0.96], aim=0.46, stride=92, step=20))
    # the whole door a hand's breadth off the floor, and down like a gate
    SET = M(n(106, 20, -26), torso=5, head=-3, upperarm_f=-5, forearm_f=-4, door=0)
    d["brace"] = clip(1.15, [
        K(0.2, "io", pel=[-3, 4], lean=-2, b=M(n(98, 0, -46), torso=-4, head=3, upperarm_f=-9, forearm_f=-7, door=0), s={"door": [2, -13]}),
        K(0.28, "lin", pel=[-3, 4], lean=-2, b=M(n(98, 0, -46), torso=-4, head=3, upperarm_f=-9, forearm_f=-7, door=0), s={"door": [2, -13]}),
        K(0.36, "in", pel=[3, 26], lean=2, b=SET, s={"door": [7, 1]}),
        K(0.82, "lin", pel=[3, 26], lean=2, b=SET, s={"door": [7, 0]}),
    ], impact=0.36, plant=True, still=1.0, fx="ward")
    d["interpose"] = clip(1.35, [
        K(0.24, "io", off=[-34, -3], lean=-2, b=M(n(98, 0, -46), torso=-4, head=3, upperarm_f=-8, forearm_f=-6, door=0), s={"door": [2, -12]}),
        K(0.4, "in", off=[-56, 0], pel=[2, 26], lean=2, b=SET, s={"door": [6, 1]}),
        K(0.8, "lin", off=[-56, 0], pel=[2, 26], lean=2, b=SET, s={"door": [6, 0]}),
    ], impact=0.4, plant=True, still=1.0, fx="ward")
    LIFT, BEAT = M(n(-62, -84, -88), torso=-6, head=2), M(n(-46, -64, -66), torso=-2, head=0)
    # it goes up over his head, and twice he shakes it at them
    d["rally"] = short(clip(1.6, [
        K(0.14, "io", pel=[0, 16], b=M(n(82, 16, -6), torso=4, head=-2)),
        K(0.32, "out", pel=[0, 2], lean=-2, b=LIFT),
        K(0.42, "in", pel=[0, 10], lean=-1, b=BEAT),
        K(0.5, "out", pel=[0, 2], lean=-2, b=LIFT),
        K(0.59, "in", pel=[0, 10], lean=-1, b=BEAT),
        K(0.67, "out", pel=[0, 1], lean=-2, b=LIFT),
        K(0.84, "lin", pel=[0, 1], lean=-2, b=LIFT),
    ], impact=0.42, plant=True, still=1.0, fx="buff"))
    d["taunt"]["dur"] = 1.3
    # struck, the door takes it and he takes the door: it jars back into his shoulder and his knees give
    d["hit"] = clip(0.7, [
        K(0.1, "snap", pel=[-3, 7], off=[-6, 0], lean=-1, b={"torso": -3, "head": 3, "upperarm_f": 6, "forearm_f": 5, "door": 3}),
        K(0.3, "lin", pel=[-3, 8], off=[-6, 0], lean=-1, b={"torso": -2, "head": 2, "upperarm_f": 5, "forearm_f": 4, "door": 1}),
        K(0.72, "io", pel=[0, 2], off=[-1, 0], b={"torso": 0, "head": 0, "upperarm_f": 0, "forearm_f": 0, "door": 0}),
    ], plant=True, still=0.8)
    d["hit_heavy"] = clip(1.15, [
        K(0.07, "snap", pel=[-6, 14], off=[-17, 0], lean=-3, b={"torso": -7, "head": 6, "upperarm_f": 11, "forearm_f": 9, "upperarm_n": 8, "door": 7}),
        K(0.24, "in", pel=[1, 34], off=[-18, 0], lean=1, b={"torso": 7, "head": -4, "upperarm_f": 3, "forearm_f": 2, "upperarm_n": 0, "door": -1}),
        K(0.48, "lin", pel=[1, 33], off=[-18, 0], lean=1, b={"torso": 7, "head": -4, "upperarm_f": 3, "forearm_f": 2, "door": 0}),
        K(0.82, "io", pel=[0, 6], off=[-4, 0], lean=0, b={"torso": 0, "head": 0, "upperarm_f": 0, "forearm_f": 0}),
    ], plant=True, still=1.0)


# ------------------------------------------------------------------ the Elementalist
def elementalist(d):
    """An old scholar, light and careful. The hands do exact things. What he holds is alive by itself (scripts/hand_course.gd), so he can stand still and watch it."""
    n = lambda u, f: arm("elementalist", "n", u, f)
    f = lambda u, fo, p=-93: arm("elementalist", "f", u, fo, "book", p)
    d["mass"] = 0.72
    d["edge"] = {"bone": "none"}
    d["robed"] = True          # his feet go with the hem
    # he watches it; he looks to the page and brings the light down to it; he looks up at them over it
    d["idle"] = stand(7.2,
        (0.0, 0.3, [0, 3], M(n(60, -50), torso=0, head=2)),
        (0.37, 0.64, [2, 5], M(n(68, -34), f(84, -14, -84), torso=2, head=11)),
        (0.71, 0.93, [-2, 3], M(n(56, -54), f(81, -11, -93), torso=-1, head=-4)))
    # it gets away from him: it roars up, back goes his head, and he has it again
    d["act_flare"] = clip(1.6, [
        K(0.16, "io", pel=[2, 6], b=M(n(68, -40), torso=2, head=6)),
        K(0.25, "snap", pel=[-6, 3], lean=-2, b=M(n(34, -58), f(92, 10, -84), torso=-5, head=-7)),
        K(0.48, "lin", pel=[-6, 3], lean=-2, b=M(n(34, -58), f(92, 10, -84), torso=-5, head=-7)),
        K(0.7, "io", pel=[1, 5], lean=0, b=M(n(64, -46), f(81, -11), torso=1, head=5)),
        K(0.84, "lin", pel=[1, 5], b=M(n(64, -46), torso=1, head=5)),
    ], plant=True, power=[[0.0, 1.0], [0.18, 0.8], [0.26, 2.1], [0.5, 1.8], [0.68, 0.9], [1.0, 1.0]])
    # the light held over the book while he finds his place
    d["act_page"] = clip(3.0, [
        K(0.16, "io", pel=[2, 6], b=M(n(66, -26), f(86, -8, -78), torso=3, head=13)),
        K(0.42, "lin", b=M(n(66, -26), f(86, -8, -78), torso=3, head=13)),
        K(0.52, "io", b=M(n(72, -20), torso=3, head=16)),
        K(0.7, "lin", b=M(n(72, -20), f(86, -8, -78), torso=3, head=16)),
        K(0.86, "io", pel=[-1, 3], b=M(n(58, -52), f(81, -11), torso=-1, head=-3)),
    ], plant=True)
    # he feeds it a word, and it grows; another
    d["act_mutter"] = clip(2.2, [
        K(0.14, "io", b=M(n(56, -44), torso=2, head=8)),
        K(0.26, "out", b=M(n(52, -50), torso=2, head=5, hand_n=-8)),
        K(0.4, "lin", b=M(n(52, -50), torso=2, head=5, hand_n=-8)),
        K(0.5, "io", b=M(n(56, -44), torso=2, head=8, hand_n=0)),
        K(0.62, "out", b=M(n(46, -56), torso=0, head=0, hand_n=-10)),
        K(0.82, "lin", b=M(n(46, -56), torso=0, head=0, hand_n=-10)),
        K(1.0, "io", b={"hand_n": 0}),
    ], plant=True, power=[[0.0, 1.0], [0.16, 0.85], [0.28, 1.3], [0.48, 1.0], [0.64, 1.6], [0.84, 1.45], [1.0, 1.0]])
    READY = M(n(26, -60), f(70, -24, -76), torso=-3)
    d["stance_cast"] = stand(3.0, (0.0, 0.42, [-5, 5], M(READY, head=-2)), (0.54, 0.9, [-4, 7], M(n(24, -62), f(69, -25, -75), torso=-2, head=-3)), power=[[0.0, 1.35], [1.0, 1.35]])
    d["life"] = {"breath": {"rate": 16, "deep": 0.75}, "gap": [4.0, 8.0], "acts": {"act_flare": 2, "act_page": 3, "act_mutter": 2},
                 "stance": {"attack": "stance_cast", "guard": "stance_cast", "cast": "stance_cast"}}
    SWELL = [[0.0, 1.0], [0.36, 2.0], [0.485, 2.2], [0.5, 0.25], [0.7, 0.35], [1.0, 1.0]]
    # drawn back past the ear, held, and thrown
    d["cast"] = short(clip(1.0, [
        K(0.3, "io", pel=[-12, 13], off=[-8, 0], lean=-3, b=M(n(128, -14), f(50, -18, -76), torso=-7, head=6)),
        K(0.4, "lin", pel=[-12, 13], off=[-8, 0], lean=-3, b=M(n(128, -14), f(50, -18, -76), torso=-7, head=6)),
        K(0.5, "io", pel=[18, 17], off=[18, 0], lean=4, b=M(n(-20, -24), f(104, 32, -50), torso=9, head=-8)),
        K(0.66, "lin", pel=[18, 17], off=[18, 0], lean=4, b=M(n(-20, -24), f(104, 32, -50), torso=9, head=-8)),
        K(0.84, "io", pel=[1, 5], off=[4, 0], lean=0, b=M(n(56, -36), f(83, -9), torso=1, head=0)),
    ], impact=0.5, release=0.49, plant=True, still=1.0, fx="bolt", power=SWELL))
    # it lifts him off his heels. he holds it there over his head; then he brings it down on them
    OVER = M(n(4, -68), f(30, -44, -92), torso=-6, head=-9)
    d["invoke"] = short(clip(1.65, [
        K(0.14, "io", pel=[0, 14], b=M(n(88, -26), torso=5, head=6)),
        K(0.36, "out", off=[-5, -24], lean=-3, b=M(OVER, thigh_n=4, shin_n=12, thigh_f=-3, shin_f=16, foot_n=14, foot_f=14)),
        K(0.55, "lin", off=[-5, -28], lean=-3, b=OVER),
        K(0.64, "in", off=[16, 0], pel=[8, 34], lean=4, b=M(n(26, 16), f(58, 16, -40), torso=13, head=-8, thigh_n=0, shin_n=0, thigh_f=0, shin_f=0, foot_n=0, foot_f=0)),
        K(0.78, "lin", off=[16, 0], pel=[8, 34], lean=4, b=M(n(26, 16), f(58, 16, -40), torso=13, head=-8)),
        K(0.92, "io", off=[3, 0], pel=[1, 6], lean=0, b=M(n(60, -44), f(82, -10), torso=2, head=0)),
    ], impact=0.64, release=0.63, plant=True, still=1.0, fx="bolt_big", power=[[0.0, 1.0], [0.14, 0.8], [0.38, 1.9], [0.6, 2.6], [0.64, 0.25], [0.8, 0.3], [1.0, 1.0]]))
    d["sweep_arc"] = short(clip(1.2, [
        K(0.28, "io", pel=[-11, 13], off=[-7, 0], lean=-3, b=M(n(134, 20), f(72, -18, -82), torso=-8, head=7)),
        K(0.38, "lin", pel=[-11, 13], off=[-7, 0], lean=-3, b=M(n(134, 20), f(72, -18, -82), torso=-8, head=7)),
        K(0.5, "snap", pel=[10, 7], off=[9, 0], lean=1, b=M(n(2, -14), f(92, 2, -78), torso=3, head=-4)),
        K(0.58, "out", pel=[11, 8], off=[9, 0], lean=1, b=M(n(-6, -46), f(80, -14, -88), torso=-1, head=-4)),
        K(0.78, "lin", pel=[11, 8], off=[9, 0], lean=1, b=M(n(-6, -46), f(80, -14, -88), torso=-1, head=-4)),
    ], impact=0.5, release=0.48, plant=True, still=1.0, fx="wave", power=SWELL))
    d["point"] = short(clip(0.95, [
        K(0.2, "out", pel=[-6, 7], lean=-2, b=M(n(104, -56), torso=-4, head=3)),
        K(0.34, "snap", pel=[11, 9], off=[8, 0], lean=2, b=M(n(-8, -10), torso=5, head=-4)),
        K(0.74, "lin", pel=[11, 9], off=[8, 0], lean=2, b=M(n(-8, -10), torso=5, head=-4)),
    ], impact=0.38, release=0.34, plant=True, still=1.0, fx="hex", power=[[0.0, 1.0], [0.3, 1.7], [0.36, 0.5], [0.76, 0.6], [1.0, 1.0]]))
    GIVE = [[0.0, 1.0], [0.2, 0.75], [0.42, 1.7], [0.52, 0.3], [0.76, 0.35], [1.0, 1.0]]
    # to a friend behind him: he gathers it in, turns his head to them, and holds it out past his shoulder
    d["offer_sign"] = short(clip(1.1, [
        K(0.18, "io", pel=[3, 7], b=M(n(74, -30), torso=3, head=8)),
        K(0.44, "io", pel=[-7, 5], off=[-6, 0], lean=-3, b=M(n(174, 168), torso=-8, head=-13)),
        K(0.74, "lin", pel=[-7, 5], off=[-6, 0], lean=-3, b=M(n(174, 168), torso=-8, head=-13)),
        K(0.9, "io", pel=[0, 4], off=[0, 0], lean=0, b=M(n(66, -44), torso=1, head=3)),
    ], impact=0.48, release=0.46, plant=True, still=1.0, fx="ward", power=GIVE))
    # to a friend in front: the hand goes out to them, open, a little under the eyes, and he looks along it
    d["offer_sign_ahead"] = short(clip(1.1, [
        K(0.18, "io", pel=[-4, 8], b=M(n(82, -32), torso=-2, head=8)),
        K(0.44, "io", pel=[12, 11], off=[10, 0], lean=3, b=M(n(4, -16), f(88, -4, -80), torso=6, head=-5)),
        K(0.74, "lin", pel=[12, 11], off=[10, 0], lean=3, b=M(n(4, -16), f(88, -4, -80), torso=6, head=-5)),
        K(0.9, "io", pel=[1, 4], off=[0, 0], lean=0, b=M(n(60, -46), f(82, -10), torso=1, head=2)),
    ], impact=0.48, release=0.46, plant=True, still=1.0, fx="ward", power=GIVE))
    d["attune"] = short(clip(1.15, [
        K(0.16, "io", pel=[0, 9], b=M(n(80, -34), torso=3, head=7)),
        K(0.38, "out", pel=[0, 0], lean=-2, b=M(n(6, -68), f(70, -30, -76), torso=-4, head=-8)),
        K(0.66, "lin", pel=[0, 0], lean=-2, b=M(n(6, -68), f(70, -30, -76), torso=-4, head=-8)),
        K(0.86, "io", pel=[0, 5], lean=0, b=M(n(60, -50), f(81, -11), torso=1, head=3)),
    ], impact=0.42, plant=True, still=1.0, fx="buff", power=[[0.0, 1.0], [0.16, 0.5], [0.42, 2.2], [0.66, 1.7], [1.0, 1.0]]))


SETS = {"duelist": duelist, "bulwark": bulwark, "elementalist": elementalist}


def tail(c, extra):
    """`extra` seconds more at the end of a clip to come home in; everything before keeps its time."""
    k = c["dur"] / (c["dur"] + extra)
    c["dur"] = round(c["dur"] + extra, 3)
    for key in c["keys"]:
        key["t"] = round(key["t"] * k, 4) if key["t"] < 1.0 else 1.0
    for f in ("impact", "release"):
        if f in c:
            c[f] = round(c[f] * k, 4)
    for f in ("dash", "hits", "let_go"):
        if f in c:
            c[f] = [round(x * k, 4) for x in c[f]]
    return c


def heavier(d, names, late=0.2):
    """The same moves with a heavy weapon (the Gatebreaker, data/held_weapons.json "swap"): the whole move drags, so the blow lands `late` seconds after
    the ordinary one, and he sinks further under it."""
    for n in names:
        c = copy.deepcopy(d[n])
        c["dur"] = round(c["dur"] * (1.0 + late / (c["impact"] * c["dur"])), 3)
        for k in c["keys"]:
            if "pel" in k:
                k["pel"][1] = round(k["pel"][1] + 3, 1)
        if c.get("fx") == "melee":
            c["fx"] = "crush"
        d[n + "_heavy"] = c


def lay_over(name, d):
    if name in SETS:
        SETS[name](d)
    if name == "bulwark":
        # the mace is hauled home, not flicked: the shoulder comes up under it first
        for n, x in (("overhead", 0.45), ("wide_swing", 0.4)):
            tail(d[n], x)
            d[n]["keys"].append(K(0.87, "io", pel=[-2, 8], b=dict(torso=-3, head=2)))
        heavier(d, ("overhead", "wide_swing", "taunt"))
        heavier(d, ("rally",), 0.15)   # no more than 0.45 s longer over all (tests/held_weapon_test.gd)
    if name not in SETS:
        import revamp_more      # the six who came after (2026-12-31)
        if name in revamp_more.SETS:
            revamp_more.SETS[name](d)
    return d
