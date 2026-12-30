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
def duelist(d):
    n = lambda u, f, p: arm("duelist", "n", u, f, "rapier", p)
    f = lambda u, fo, p: arm("duelist", "f", u, fo, "dagger", p)
    F0 = f(-158, -56, -135)                     # the dagger high behind him, as drawn
    BACK = f(-178, -125, -165)                    # flung out behind for balance
    d["edge"] = {"bone": "rapier", "from": 0.3}
    # he measures them: forward on the front foot, back on the other, the point drawing small rounds
    d["idle"] = clip(4.6, [
        K(0.0, "flow", pel=[0, 5], b=M(n(46, 27, 38), torso=0, head=0, upperarm_f=0)),
        K(0.1, "flow", b={"hand_n": 7}),
        K(0.2, "flow", pel=[11, 10], b=M(n(36, 17, 24), torso=3.5, head=-2, upperarm_f=5)),
        K(0.31, "flow", b={"hand_n": 2}),
        K(0.42, "flow", pel=[7, 5], b=M(n(42, 24, 41), torso=2, head=-3, upperarm_f=2)),
        K(0.52, "flow", b={"hand_n": -8}),
        K(0.62, "flow", pel=[-11, 11], b=M(n(56, 16, 20), torso=-5, head=4, upperarm_f=-7)),
        K(0.73, "flow", b={"hand_n": 8}),
        K(0.84, "flow", pel=[-7, 6], b=M(n(52, 26, 44), torso=-3, head=2, upperarm_f=-4)),
    ], loop=True, plant=True)
    # the wrist loosened: up past his ear, down past his boot, and the point back on them; the blade never comes home across him
    d["act_roll"] = clip(1.5, [
        K(0.0, "flow", b={"rapier": 0}),
        K(0.2, "flow", pel=[2, 3], b=M(n(34, 8, 20), torso=0, head=-3, rapier=-96)),
        K(0.38, "flow", pel=[4, 6], b=M(n(40, 18, 40), torso=3, head=-5, rapier=54)),
        K(0.54, "flow", b=M(n(30, 4, 14), torso=1, head=-6, rapier=-84)),
        K(0.7, "flow", pel=[5, 6], b=M(n(34, 14, 14), torso=3, head=-4, rapier=20)),
        K(0.82, "flow", b=M(n(32, 12, 10), rapier=0)),
        K(1.0, "flow", b={"rapier": 0}),
    ], plant=True)
    # the front foot stamps and the point jumps at them, to see who flinches
    d["act_stamp"] = clip(0.95, [
        K(0.2, "out", pel=[-7, 3], b=M(n(60, 5, 12), torso=-5, head=3)),
        K(0.34, "snap", pel=[16, 17], b=M(n(16, 6, 4), torso=8, head=-6, upperarm_f=-10)),
        K(0.5, "lin", pel=[15, 16], b=M(n(17, 7, 5), torso=7.5, head=-6)),
        K(0.72, "back", pel=[-3, 4], b=M(n(46, 20, 26), torso=-2, head=-4)),
    ], plant=True, feet={"thigh_n": [[0.06, 0.34, 0, -30]]})
    # the dagger turned once over his knuckles, well behind him, without a look at it
    d["act_toss"] = clip(1.25, [
        K(0.24, "out", pel=[-3, 6], b=M(f(176, -108, -150), torso=-3, head=-3, dagger=0)),
        K(0.34, "io", b={"dagger": -40}),
        K(0.62, "io", b=M(f(174, -104, -146), torso=-4, head=-5, dagger=-360)),
        K(0.76, "out", b=M(f(178, -106, -152), dagger=-360)),
        K(1.0, "io", b={"dagger": -360}),
    ], plant=True)
    d["stance_attack"] = clip(1.7, [
        K(0.0, "flow", pel=[-15, 20], lean=-2, b=M(n(108, 6, 5), BACK, torso=-6, head=7)),
        K(0.5, "flow", pel=[-12, 23], lean=-2, b=M(n(111, 9, 2), BACK, torso=-4, head=5)),
    ], loop=True, plant=True)
    d["stance_guard"] = clip(2.0, [
        K(0.0, "flow", pel=[-9, 13], lean=-2, b=M(n(52, -28, -58), f(-172, -66, -112), torso=-3, head=4)),
        K(0.5, "flow", pel=[-7, 16], lean=-2, b=M(n(54, -30, -64), f(-176, -70, -118), torso=-1, head=3)),
    ], loop=True, plant=True)
    d["life"] = {"breath": {"rate": 19, "deep": 0.8}, "gap": [2.6, 5.5], "acts": {"act_roll": 3, "act_stamp": 2, "act_toss": 2},
                 "stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_guard"}}
    COIL = M(n(112, 2, 1), BACK, torso=-10, head=9)
    LUNGE = M(n(-10, -14, -15), BACK, torso=15, head=-13)
    CLEAN = M(n(48, 18, 86), torso=-3, head=-7)
    d["thrust"] = short(clip(0.98, [
        K(0.2, "out", pel=[-20, 25], off=[-14, 0], lean=-4, b=COIL),
        K(0.27, "lin", pel=[-21, 26], off=[-15, 0], lean=-4, b=COIL),
        K(0.42, "snap", pel=[24, 40], off=[0, 0], lean=5, b=LUNGE),
        K(0.55, "lin", pel=[27, 42], lean=6, b=M(LUNGE, torso=16)),
        K(0.72, "out", pel=[-4, 10], lean=-3, b=M(n(52, -20, -30), F0, torso=-6, head=2)),
        K(0.82, "snap", pel=[-4, 8], b=CLEAN),
        K(0.9, "lin", pel=[-3, 7], b=CLEAN),
    ], impact=0.42, plant=True, still=1.0, fx="pierce", dash=[0.25, 0.42, 0.58, 0.8], stay=212, hop=20))
    BEAT = M(n(48, -45, -88), torso=-9, head=5)
    THROAT = M(n(-32, -40, -38), f(152, -160, 170), torso=8, head=-9)      # up on the front foot, over their guard and in at the neck
    d["riposte"] = short(clip(1.12, [
        K(0.14, "out", pel=[-12, 14], off=[-10, 0], lean=-4, b=M(n(66, -10, -20), torso=-6, head=4)),
        K(0.22, "snap", pel=[-14, 16], off=[-12, 0], lean=-5, b=BEAT),
        K(0.34, "out", pel=[-16, 24], off=[-12, 0], lean=-4, b=COIL),
        K(0.48, "snap", pel=[30, 8], lean=2, sq=1.02, b=THROAT),
        K(0.6, "lin", pel=[31, 9], lean=2, sq=1.02, b=M(THROAT, torso=9)),
        K(0.75, "out", pel=[-4, 10], lean=-3, b=M(n(52, -20, -30), F0, torso=-6, head=2)),
        K(0.85, "snap", pel=[-4, 8], b=CLEAN),
    ], impact=0.48, plant=True, still=1.0, fx="pierce", dash=[0.34, 0.48, 0.62, 0.84], stay=212, hop=14))
    # he goes up over them, the dagger in both his weight and the fall
    d["dagger_stab"] = short(clip(1.05, [
        K(0.16, "out", pel=[-10, 30], off=[-6, 0], lean=-4, sq=0.95, b=M(n(70, 40, 60), F0, torso=6, head=2)),
        K(0.36, "out", pel=[0, -4], lean=-7, sq=1.03, b=M(n(100, 70, 80), f(-108, -72, -112), torso=-14, head=6)),
        K(0.5, "snap", pel=[16, 40], lean=9, sq=0.96, b=M(n(130, 110, 120), f(-12, 8, 22), torso=20, head=-6)),
        K(0.62, "lin", pel=[17, 42], lean=9, b=M(n(130, 110, 120), f(-8, 14, 30), torso=22, head=-6)),
        K(0.8, "out", pel=[-4, 10], lean=-2, b=M(n(50, 24, 30), f(-140, -60, -120), torso=-4, head=0)),
    ], impact=0.5, plant=True, still=1.0, fx="pierce", dash=[0.18, 0.47, 0.64, 0.86], stay=150, hop=104, hop_back=34,
        feet={"thigh_n": [[0.19, 0.47, 26, -58], [0.65, 0.86, 10, -30]], "thigh_f": [[0.2, 0.49, -40, -40], [0.65, 0.86, -14, -22]]},
        edge={"bone": "dagger", "from": 0.2}, z=[[0.36, 0.76, {"@upperarm_f": 21.5, "@forearm_f": 21.6, "@dagger": 21.7, "@hand_f": 21.8}]]))
    # high, low, and then through
    d["flurry"] = short(clip(1.42, [
        K(0.1, "out", pel=[-16, 20], off=[-10, 0], lean=-4, b=COIL),
        K(0.24, "snap", pel=[12, 20], lean=2, b=M(n(-14, -20, -18), BACK, torso=6, head=-4)),
        K(0.31, "out", pel=[2, 14], b=M(n(70, -20, 10), torso=-2, head=1)),
        K(0.38, "snap", pel=[14, 32], lean=4, b=M(n(38, 26, 24), torso=14, head=-9)),
        K(0.45, "out", pel=[2, 18], b=M(n(80, -10, -8), torso=-3, head=2)),
        K(0.52, "out", pel=[-12, 26], lean=-4, b=COIL),
        K(0.6, "snap", pel=[30, 42], off=[18, 0], lean=7, b=M(LUNGE, torso=17)),
        K(0.72, "lin", pel=[32, 43], off=[19, 0], lean=7, b=M(LUNGE, torso=18)),
        K(0.84, "out", pel=[-4, 10], lean=-3, b=M(n(48, -20, -34), F0, torso=-6, head=0)),
        K(0.91, "snap", pel=[-4, 8], b=CLEAN),
    ], impact=0.6, plant=True, still=1.0, fx="pierce", hits=[0.24, 0.38, 0.6], dash=[0.1, 0.22, 0.74, 0.9], stay=206, hop=16))
    # he runs through the whole line, the edge drawn along it, and is behind them before it opens
    d["sweep_cut"] = short(clip(1.3, [
        K(0.18, "out", pel=[-18, 28], off=[-14, 0], lean=-6, b=M(n(150, 110, 150), torso=-20, head=14)),
        K(0.26, "lin", pel=[-19, 30], off=[-15, 0], lean=-6, b=M(n(152, 112, 152), torso=-21, head=15)),
        K(0.38, "snap", pel=[16, 34], lean=12, b=M(n(24, 6, 6), BACK, torso=16, head=-10)),
        K(0.5, "out", pel=[14, 36], lean=9, b=M(n(-30, -60, -76), BACK, torso=8, head=-8)),
        K(0.62, "lin", pel=[12, 34], lean=6, b=M(n(-32, -62, -80), torso=6, head=-8)),
        K(0.84, "out", pel=[-4, 12], lean=-4, b=M(n(50, 20, 30), F0, torso=-6, head=0)),
    ], impact=0.4, plant=True, still=1.0, fx="melee", dash=[0.25, 0.5, 0.66, 0.9], stay=60, hop=12))
    d["feint"] = short(clip(1.05, [
        K(0.16, "out", pel=[-14, 20], off=[-8, 0], lean=-3, b=COIL),
        K(0.3, "snap", pel=[20, 32], lean=5, b=M(n(14, 8, 6), BACK, torso=11, head=-8)),
        K(0.42, "back", pel=[-12, 8], lean=-5, b=M(n(54, -34, -60), F0, torso=-8, head=-6)),
        K(0.56, "snap", pel=[-6, 4], b=M(n(30, 6, -30), torso=-2, head=-10)),
        K(0.64, "snap", pel=[-6, 4], b=M(n(30, 8, 20), torso=-2, head=-10)),
        K(0.8, "lin", pel=[-5, 4], b=M(n(32, 10, 14), torso=-2, head=-11)),
    ], impact=0.58, plant=True, still=1.0, fx="hex", dash=[0.14, 0.3, 0.32, 0.48], stay=230, most=150, hop=14))
    d["parry"] = short(clip(0.95, [
        K(0.16, "out", pel=[-6, 6], b=M(n(60, 10, 40), torso=4, head=-2)),
        K(0.3, "snap", pel=[-16, 22], off=[-16, 0], lean=-5, b=M(n(40, -44, -66), f(14, 36, -66), torso=-9, head=6)),
        K(0.4, "back", pel=[-14, 20], off=[-14, 0], lean=-4, b=M(n(34, -40, -40), f(20, 42, -54), torso=-6, head=4)),
        K(0.7, "lin", pel=[-13, 19], off=[-13, 0], lean=-4, b=M(n(36, -42, -46), f(18, 40, -58), torso=-6, head=4)),
    ], impact=0.3, plant=True, still=0.9, fx="ward", z=[[0.12, 0.9, {"@upperarm_f": 21.5, "@forearm_f": 21.6, "@dagger": 21.7, "@hand_f": 21.8}]]))
    d["en_garde"] = short(clip(1.15, [
        K(0.18, "out", pel=[2, -2], b=M(n(30, 0, 10), torso=-4, head=-7, rapier=-100)),
        K(0.36, "io", pel=[4, 8], b=M(n(44, 22, 44), torso=4, head=-3, rapier=50)),
        K(0.56, "back", pel=[-15, 24], lean=-3, b=M(n(108, 6, 4), BACK, torso=-6, head=6, rapier=0)),
        K(0.82, "lin", pel=[-14, 23], lean=-3, b=M(n(108, 6, 5), BACK, torso=-6, head=6)),
    ], impact=0.56, plant=True, still=0.9, fx="buff"))
    d["dodge"] = clip(0.78, [
        K(0.12, "out", pel=[4, 20], sq=0.96, b={"torso": 6}),
        K(0.36, "out", off=[-62, -40], lean=-13, b=M(n(20, 0, -20), torso=-10, head=8, upperarm_f=-16)),
        K(0.58, "in", off=[-70, 0], pel=[-6, 30], lean=-3, sq=0.95, b=M(n(70, 20, 30), torso=8, head=-4)),
        K(0.72, "out", off=[-60, 0], pel=[-4, 18], b=M(n(60, 20, 26), torso=2)),
    ], impact=0.3, plant=True, still=1.0, fx="buff", feet={"thigh_n": [[0.12, 0.56, 20, -40]], "thigh_f": [[0.14, 0.58, -20, -30]]})


# ------------------------------------------------------------------ the Bulwark
def bulwark(d):
    n = lambda u, f, p: arm("bulwark", "n", u, f, "mace", p)
    d["edge"] = {"bone": "mace", "from": 0.55}
    # he leans on the door and the door holds; the weight goes over slowly from one leg to the other
    d["idle"] = clip(6.4, [
        K(0.0, "flow", pel=[-6, 4], b=M(n(94, 0, -40), torso=-1, head=-1, upperarm_f=2)),
        K(0.25, "flow", pel=[5, 9], b=M(n(90, 10, -24), torso=3.5, head=3, upperarm_f=-3)),
        K(0.5, "flow", pel=[8, 12], b=M(n(88, 14, -16), torso=5, head=2, upperarm_f=-4)),
        K(0.75, "flow", pel=[-1, 7], b=M(n(92, 4, -34), torso=1.5, head=-3, upperarm_f=-1)),
    ], loop=True, plant=True)
    UP, DOWN = n(96, -64, -78), n(122, -30, -15)      # the head of it comes down on the top planks
    # iron on oak, twice: he is still here
    d["act_knock"] = short(clip(1.7, [
        K(0.2, "io", pel=[-3, 3], b=M(UP, torso=-3, head=-3)),
        K(0.28, "snap", pel=[2, 8], b=M(DOWN, torso=2, head=2, door=2)),
        K(0.4, "out", pel=[-3, 3], b=M(UP, torso=-3, head=-3, door=0)),
        K(0.48, "snap", pel=[3, 10], b=M(DOWN, torso=3, head=3, door=3)),
        K(0.62, "out", pel=[2, 8], b=M(n(112, -14, -20), torso=2, head=3, door=0)),
    ], plant=True))
    # the door is heaved up off the floor and let down again where he wants it
    d["act_reseat"] = clip(1.8, [
        K(0.26, "io", pel=[-5, 12], b={"torso": -4, "head": 3, "upperarm_f": -5, "forearm_f": -4, "upperarm_n": 6}, s={"door": [0, 0]}),
        K(0.44, "out", pel=[-3, 2], sq=1.01, b={"torso": -7, "head": -3, "upperarm_f": -13, "forearm_f": -9, "upperarm_n": 10}, s={"door": [4, -16]}),
        K(0.54, "in", pel=[3, 14], sq=0.975, b={"torso": 4, "head": 4, "upperarm_f": -2, "forearm_f": 0, "upperarm_n": -2}, s={"door": [4, 2]}),
        K(0.68, "back", pel=[1, 8], sq=1.0, b={"torso": 1, "head": 1, "upperarm_f": 0, "forearm_f": 0, "upperarm_n": 0}, s={"door": [0, 0]}),
    ], plant=True)
    # the mace laid back on his shoulder, the neck rolled inside the helm
    d["act_shoulder"] = short(clip(2.4, [
        K(0.24, "io", pel=[-6, 4], b=M(n(48, -96, -128), torso=-5, head=0)),
        K(0.38, "io", b=M(n(50, -98, -134), torso=-6, head=-4)),
        K(0.52, "io", b=M(n(49, -96, -130), torso=-5, head=4)),
        K(0.64, "io", b=M(n(50, -97, -132), torso=-5, head=-3)),
        K(0.84, "io", pel=[2, 9], b=M(n(88, 8, -28), torso=3, head=2)),
    ], plant=True))
    d["stance_attack"] = clip(2.4, [
        K(0.0, "flow", pel=[-9, 13], lean=-2, b=M(n(34, -88, -118), torso=-6, head=4)),
        K(0.5, "flow", pel=[-7, 16], lean=-2, b=M(n(36, -90, -126), torso=-4, head=3)),
    ], loop=True, plant=True)
    d["stance_guard"] = clip(3.0, [
        K(0.0, "flow", pel=[2, 20], lean=1, b=M(n(104, 20, -30), torso=5, head=3, upperarm_f=-6, forearm_f=-4)),
        K(0.5, "flow", pel=[3, 23], lean=1, b=M(n(106, 22, -26), torso=6, head=4, upperarm_f=-7, forearm_f=-4)),
    ], loop=True, plant=True)
    d["life"] = {"breath": {"rate": 11, "deep": 1.35}, "gap": [4.0, 9.0], "acts": {"act_knock": 3, "act_reseat": 2, "act_shoulder": 2},
                 "stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_guard"}}
    HIGH = n(-98, -140, -158)
    # it goes up slowly. it comes down
    d["overhead"] = short(clip(1.5, [
        K(0.2, "io", pel=[-6, 12], lean=-1, b=M(n(70, -40, -70), torso=-2, head=2)),
        K(0.4, "out", pel=[-12, -2], lean=-7, sq=1.03, b=M(HIGH, torso=-13, head=3, upperarm_f=5)),
        K(0.5, "lin", pel=[-13, -3], lean=-8, sq=1.035, b=M(n(-100, -144, -166), torso=-14, head=3, upperarm_f=6)),
        K(0.58, "snap", pel=[20, 32], lean=8, sq=0.94, b=M(n(-2, -16, 24), torso=20, head=4, upperarm_f=-10)),
        K(0.63, "out", pel=[18, 26], lean=7, sq=0.97, b=M(n(-10, -26, -4), torso=17, head=3)),
        K(0.68, "in", pel=[19, 30], lean=7, sq=0.955, b=M(n(0, -14, 20), torso=19, head=4)),
        K(0.84, "io", pel=[4, 14], lean=1, sq=1.0, b=M(n(70, 24, 30), torso=6, head=2, upperarm_f=0)),
    ], impact=0.57, plant=True, still=1.0, fx="crush", dash=[0.3, 0.55, 0.72, 0.95], stay=214, hop=12, late=0.0))
    d["door_bash"] = clip(1.3, [
        K(0.26, "out", pel=[-16, 24], off=[-22, 0], lean=-5, b=M(n(110, 30, -20), torso=-7, head=2, upperarm_f=10, forearm_f=10, door=5)),
        K(0.34, "lin", pel=[-17, 25], off=[-24, 0], lean=-5, b=M(n(111, 31, -20), torso=-7, head=2, upperarm_f=10, forearm_f=10, door=5)),
        K(0.5, "in", pel=[20, 26], lean=12, sq=0.97, b=M(n(130, 60, 10), torso=9, head=4, upperarm_f=-18, forearm_f=-14, hand_f=16, door=-16), s={"door": [0, -12]}),
        K(0.58, "out", pel=[24, 26], off=[16, 0], lean=13, b=M(n(128, 60, 14), torso=10, head=4, upperarm_f=-20, forearm_f=-16, hand_f=18, door=-18), s={"door": [0, -14]}),
        K(0.66, "lin", pel=[23, 26], off=[17, 0], lean=12, b=M(n(126, 58, 12), torso=9, head=4, door=-16)),
        K(0.78, "in", pel=[4, 20], lean=2, sq=0.965, b=M(n(100, 20, -20), torso=4, head=3, upperarm_f=0, forearm_f=0, hand_f=0, door=0), s={"door": [0, 0]}),
    ], impact=0.5, plant=True, still=1.0, fx="crush", dash=[0.3, 0.5, 0.7, 0.94], stay=172, hop=8, edge={"bone": "none"})
    d["wide_swing"] = short(clip(1.45, [
        K(0.18, "io", pel=[-4, 12], b=M(n(110, 40, 20), torso=-6, head=2)),
        K(0.4, "out", pel=[-16, 18], lean=-7, b=M(n(150, 70, 168), torso=-20, head=4, upperarm_f=8)),
        K(0.48, "lin", pel=[-17, 19], lean=-8, b=M(n(152, 72, 174), torso=-21, head=4, upperarm_f=8)),
        K(0.53, "in", pel=[2, 20], lean=1, b=M(n(96, 6, 84), torso=-2, head=4)),
        K(0.59, "lin", pel=[18, 20], lean=9, sq=0.97, b=M(n(14, -34, -24), torso=17, head=4, upperarm_f=-8)),
        K(0.7, "out", pel=[20, 22], lean=9, b=M(n(-12, -60, -84), torso=19, head=4)),
        K(0.86, "io", pel=[4, 12], lean=1, b=M(n(70, -10, -40), torso=5, head=2, upperarm_f=0)),
    ], impact=0.59, plant=True, still=1.0, fx="crush", dash=[0.32, 0.56, 0.74, 0.95], stay=236, hop=10))
    # up off the floor with the whole door, and down with it like a gate
    d["brace"] = clip(1.05, [
        K(0.22, "out", pel=[-4, -2], lean=-3, sq=1.02, b=M(n(98, 0, -50), torso=-7, head=-3, upperarm_f=-16, forearm_f=-14, door=-3), s={"door": [6, -44]}),
        K(0.3, "lin", pel=[-4, -3], lean=-3, sq=1.02, b=M(n(98, 0, -50), torso=-7, head=-3, upperarm_f=-17, forearm_f=-14, door=-3), s={"door": [6, -46]}),
        K(0.38, "in", pel=[4, 28], lean=3, sq=0.95, b=M(n(112, 24, -20), torso=8, head=4, upperarm_f=-6, forearm_f=-4, door=1), s={"door": [8, 2]}),
        K(0.48, "out", pel=[2, 22], lean=2, sq=0.985, b=M(n(108, 20, -26), torso=6, head=4, door=0), s={"door": [8, 0]}),
        K(0.78, "lin", pel=[2, 23], lean=2, sq=0.985, b=M(n(108, 20, -26), torso=6, head=4), s={"door": [8, 0]}),
    ], impact=0.38, plant=True, still=1.0, fx="ward")
    d["interpose"] = clip(1.2, [
        K(0.28, "out", off=[-40, -10], lean=-4, sq=1.02, b=M(n(98, 0, -50), torso=-7, head=-4, upperarm_f=-14, forearm_f=-12, door=-3, thigh_n=18, shin_n=20, thigh_f=-8, shin_f=20), s={"door": [4, -34]}),
        K(0.42, "in", off=[-58, 0], pel=[2, 28], lean=3, sq=0.95, b=M(n(112, 24, -20), torso=7, head=-4, upperarm_f=-4, forearm_f=-4, door=1, thigh_n=0, shin_n=0, thigh_f=0, shin_f=0), s={"door": [6, 2]}),
        K(0.52, "out", off=[-58, 0], pel=[2, 22], lean=2, sq=0.985, b=M(n(108, 20, -26), torso=5, head=-4, door=0), s={"door": [6, 0]}),
        K(0.78, "lin", off=[-56, 0], pel=[2, 21], lean=2, b=M(n(108, 20, -26), torso=5, head=-4), s={"door": [6, 0]}),
    ], impact=0.42, plant=True, still=1.0, fx="ward")
    LIFT, BEAT = n(-60, -84, -88), n(-40, -60, -62)
    d["rally"] = short(clip(1.45, [
        K(0.16, "io", pel=[0, 20], sq=0.97, b=M(n(80, 20, 0), torso=10, head=4)),
        K(0.34, "back", pel=[0, -6], lean=-4, sq=1.035, b=M(LIFT, torso=-12, head=-4, upperarm_f=6)),
        K(0.42, "snap", pel=[0, 12], lean=-2, sq=0.98, b=M(BEAT, torso=-6, head=-2)),
        K(0.5, "snap", pel=[0, -6], lean=-4, sq=1.035, b=M(LIFT, torso=-12, head=-4)),
        K(0.58, "snap", pel=[0, 12], lean=-2, sq=0.98, b=M(BEAT, torso=-6, head=-2)),
        K(0.66, "snap", pel=[0, -7], lean=-5, sq=1.04, b=M(LIFT, torso=-13, head=-4)),
        K(0.82, "lin", pel=[0, -5], lean=-4, sq=1.03, b=M(LIFT, torso=-12, head=-4)),
    ], impact=0.42, plant=True, still=1.0, fx="buff"))
    d["taunt"]["dur"] = 1.05


# ------------------------------------------------------------------ the Elementalist
def elementalist(d):
    n = lambda u, f: arm("elementalist", "n", u, f)
    f = lambda u, fo, p=-93: arm("elementalist", "f", u, fo, "book", p)
    d["edge"] = {"bone": "none"}
    d["robed"] = True          # his feet go with the hem
    # both hands work round the flame as if it were a cat; the face goes after it, and never gets nearer than a hand
    d["idle"] = clip(5.2, [
        K(0.0, "flow", pel=[0, 2], b=M(n(60, -46), torso=0, head=0, hand_f=0), s={"sign": [4, 0]}),
        K(0.14, "flow", b=M(n(50, -50), hand_n=-6), s={"sign": [8, -7]}),
        K(0.28, "flow", pel=[4, 5], b=M(n(46, -54), torso=1.5, head=-7, hand_f=-5), s={"sign": [9, -10]}),
        K(0.42, "flow", b=M(n(56, -46), hand_n=8), s={"sign": [8, -3]}),
        K(0.56, "flow", pel=[-1, 6], b=M(n(66, -30), torso=3, head=5, hand_f=4), s={"sign": [12, 3]}),
        K(0.7, "flow", b=M(n(64, -26), hand_n=5), s={"sign": [12, -4]}),
        K(0.85, "flow", pel=[-4, 3], b=M(n(60, -36), torso=1, head=2, hand_f=2), s={"sign": [7, 0]}),
    ], loop=True, plant=True)
    # it gets away from him: up it jumps, back goes his head, and he has it again
    d["act_flare"] = clip(1.6, [
        K(0.18, "io", pel=[3, 7], b=M(n(78, -38), torso=5, head=8), s={"sign": [0, 2]}),
        K(0.28, "snap", pel=[-9, 2], lean=-4, b=M(n(40, -70), f(100, 20, -80), torso=-9, head=-13), s={"sign": [24, -40]}),
        K(0.42, "out", pel=[-9, 2], lean=-4, b=M(n(34, -74), torso=-9, head=-14), s={"sign": [14, -50]}),
        K(0.58, "io", pel=[-3, 3], lean=-1, b=M(n(50, -64), f(81, -11), torso=-2, head=-8), s={"sign": [2, -20]}),
        K(0.74, "io", pel=[4, 8], b=M(n(76, -44), torso=5, head=9), s={"sign": [0, 0]}),
    ], plant=True)
    # the flame is let hang before him for a lamp while he looks something up, a finger down the page
    d["act_page"] = clip(2.6, [
        K(0.2, "io", pel=[2, 6], b=M(n(84, -8), f(88, -8, -78), torso=4, head=13), s={"sign": [-33, -54]}),
        K(0.34, "io", b=M(n(90, 4), f(88, -8, -80), torso=5, head=15), s={"sign": [-40, -60]}),
        K(0.48, "io", b=M(n(86, -12), f(88, -10, -76), torso=4, head=12), s={"sign": [-32, -52]}),
        K(0.62, "io", b=M(n(92, 6), torso=5, head=16), s={"sign": [-41, -58]}),
        K(0.82, "io", pel=[-2, 3], b=M(n(58, -44), f(81, -11), torso=-1, head=-6), s={"sign": [4, 0]}),
    ], plant=True)
    # words under his breath, the fingers keeping the count
    d["act_mutter"] = clip(2.0, [
        K(0.12, "flow", b=M(n(54, -46), torso=2, head=6, hand_n=10)),
        K(0.24, "flow", b=M(n(62, -36), head=1, hand_n=-12)),
        K(0.36, "flow", b=M(n(52, -48), torso=3, head=7, hand_n=12)),
        K(0.48, "flow", b=M(n(62, -36), head=1, hand_n=-12)),
        K(0.6, "flow", b=M(n(50, -50), torso=3, head=8, hand_n=12)),
        K(0.78, "flow", b=M(n(40, -58), torso=-3, head=-8, hand_n=0), s={"sign": [0, -14]}),
        K(1.0, "flow", b={"hand_n": 0}, s={"sign": [0, 0]}),
    ], plant=True)
    d["stance_cast"] = clip(1.5, [
        K(0.0, "flow", pel=[-6, 4], lean=-2, b=M(n(24, -62), f(70, -24, -76), torso=-5, head=-3), s={"sign": [0, -8]}),
        K(0.25, "flow", b={"hand_n": 5}, s={"sign": [3, -14]}),
        K(0.5, "flow", pel=[-5, 7], lean=-2, b=M(n(20, -66), f(66, -28, -72), torso=-3, head=-5), s={"sign": [-2, -10]}),
        K(0.75, "flow", b={"hand_n": -5}, s={"sign": [2, -15]}),
    ], loop=True, plant=True)
    d["life"] = {"breath": {"rate": 17, "deep": 0.75}, "gap": [2.8, 6.0], "acts": {"act_flare": 3, "act_page": 2, "act_mutter": 2},
                 "stance": {"attack": "stance_cast", "guard": "stance_cast", "cast": "stance_cast"}}
    # drawn back past the ear with the whole body, and thrown with it
    d["cast"] = short(clip(1.0, [
        K(0.2, "io", pel=[-6, 10], lean=-2, b=M(n(84, -50), torso=-3, head=2)),
        K(0.36, "out", pel=[-17, 14], off=[-12, 0], lean=-6, b=M(n(134, -8), f(40, -20, -70), torso=-14, head=5)),
        K(0.42, "lin", pel=[-18, 15], off=[-13, 0], lean=-6, b=M(n(136, -8), f(40, -20, -70), torso=-15, head=5)),
        K(0.5, "snap", pel=[22, 20], off=[22, 0], lean=8, b=M(n(-24, -28), f(110, 40, -40), torso=16, head=-12)),
        K(0.62, "out", pel=[20, 20], off=[22, 0], lean=8, b=M(n(-16, -20), f(112, 44, -40), torso=17, head=-8)),
        K(0.8, "io", pel=[2, 8], off=[6, 0], lean=1, b=M(n(50, -20), f(84, -8), torso=4, head=0)),
    ], impact=0.5, release=0.49, plant=True, still=1.0, fx="bolt"))
    # it lifts him. the hem leaves the ground; he hangs there with it over his head; then both come down
    d["invoke"] = short(clip(1.65, [
        K(0.14, "io", pel=[0, 20], sq=0.95, b=M(n(96, -20), torso=10, head=8)),
        K(0.38, "out", off=[-8, -44], lean=-5, sq=1.03, b=M(n(6, -66), f(10, -58, -96), torso=-10, head=-16, thigh_n=6, shin_n=22, thigh_f=-4, shin_f=30, foot_n=18, foot_f=18), s={"sign": [2, -22]}),
        K(0.5, "flow", off=[-8, -52], lean=-6, sq=1.035, b=M(n(2, -70), f(4, -62, -100), torso=-12, head=-18), s={"sign": [4, -34]}),
        K(0.56, "flow", off=[-10, -50], lean=-7, sq=1.03, b=M(n(0, -74), f(4, -62, -100), torso=-14, head=-16), s={"sign": [4, -30]}),
        K(0.64, "in", off=[20, 0], pel=[10, 52], lean=7, sq=0.95, b=M(n(38, 26), f(40, 14, -30), torso=24, head=-14, thigh_n=0, shin_n=0, thigh_f=0, shin_f=0, foot_n=0, foot_f=0), s={"sign": [0, 0]}),
        K(0.76, "out", off=[20, 0], pel=[10, 46], lean=6, sq=0.97, b=M(n(40, 28), torso=22, head=-14)),
        K(0.9, "io", off=[4, 0], pel=[2, 8], lean=1, sq=1.0, b=M(n(60, -40), f(82, -10), torso=4, head=2)),
    ], impact=0.64, release=0.63, plant=True, still=1.0, fx="bolt_big"))
    d["sweep_arc"] = short(clip(1.2, [
        K(0.3, "out", pel=[-16, 14], off=[-10, 0], lean=-6, b=M(n(140, 24), f(70, -20, -80), torso=-16, head=6)),
        K(0.38, "lin", pel=[-17, 15], off=[-11, 0], lean=-6, b=M(n(142, 26), torso=-17, head=6)),
        K(0.5, "snap", pel=[12, 4], off=[12, 0], lean=1, b=M(n(6, -4), f(100, 10, -70), torso=4, head=-8)),
        K(0.64, "out", pel=[14, 8], off=[12, 0], lean=2, b=M(n(-6, -58), f(70, -24, -90), torso=-4, head=-10)),
        K(0.76, "lin", pel=[13, 8], off=[11, 0], lean=1, b=M(n(-8, -60), torso=-5, head=-10)),
    ], impact=0.5, release=0.48, plant=True, still=1.0, fx="wave"))
    d["point"] = short(clip(0.95, [
        K(0.2, "out", pel=[-8, 8], lean=-3, b=M(n(110, -60), torso=-8, head=3)),
        K(0.34, "snap", pel=[14, 10], off=[10, 0], lean=4, b=M(n(-10, -12), torso=9, head=-6)),
        K(0.52, "back", pel=[12, 8], off=[9, 0], lean=3, b=M(n(-14, -30), torso=6, head=-7)),
        K(0.72, "lin", pel=[12, 8], off=[8, 0], lean=3, b=M(n(-12, -26), torso=6, head=-7)),
    ], impact=0.38, release=0.34, plant=True, still=1.0, fx="hex"))
    d["attune"] = short(clip(1.15, [
        K(0.16, "io", pel=[0, 14], sq=0.97, b=M(n(90, -30), torso=7, head=9)),
        K(0.4, "out", off=[0, -20], sq=1.03, lean=-3, b=M(n(4, -68), f(70, -30, -76), torso=-8, head=-14, shin_n=16, shin_f=20, foot_n=14, foot_f=14), s={"sign": [2, -26]}),
        K(0.62, "flow", off=[0, -24], sq=1.035, lean=-3, b=M(n(0, -72), f(66, -34, -72), torso=-9, head=-15), s={"sign": [4, -34]}),
        K(0.82, "in", off=[0, 0], pel=[0, 12], sq=0.97, lean=0, b=M(n(60, -50), f(81, -11), torso=4, head=4, shin_n=0, shin_f=0, foot_n=0, foot_f=0), s={"sign": [0, 0]}),
    ], impact=0.42, plant=True, still=1.0, fx="buff"))


SETS = {"duelist": duelist, "bulwark": bulwark, "elementalist": elementalist}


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
        heavier(d, ("overhead", "wide_swing", "taunt"))
        heavier(d, ("rally",), 0.15)   # no more than 0.45 s longer over all (tests/held_weapon_test.gd)
    return d
