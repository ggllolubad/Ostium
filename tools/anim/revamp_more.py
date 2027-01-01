#!/usr/bin/env python3
"""The second generation for the six heroes who came after the first three (2026-12-31): the Hexweaver, the Oracle, the Alchemist, the Vessel, the Pursuivant, the Billman. As in
revamp.py each function lays its poses over the calling's set; their paths play them too, so what they wait in stays near how they are drawn (a path's arms are drawn otherwise).
  python3 tools/anim/revamp_more.py [hero ...]      lays it over data/motions/hero_<hero>.json as it is (the Pursuivant's holds hand work that hero_motions.py would undo)
How each hero moves:
  Hexweaver   a poacher with a doll. Low, bent, quick in the wrist; always looking for the place on it where the pin hurts most. Looks up like an animal does.
  Oracle      she has heard all this before it happened. Upright, unhurried; the glass swings and she does not look at it. Turns her head to a thing a moment too early.
  Alchemist   a big-handed man with something dangerous in a small bottle. Swirls it, eyes it, never jostles it; when it goes, his whole back goes with it.
  Vessel      he holds six things in him that want to get out. Still as a pillar; one palm rises as the other sinks; now and then one of them moves and he bears it.
  Pursuivant  a hunter of men. The bow is never quite down. He goes from one of them to the next along the sights, and stops on you.
  Billman     a hired soldier with his feet planted. The bill's point is always asking for room; short, square, no flourish, the haft worked through his hands."""
import json, os, sys

from fk import arm, touch
from revamp import K, clip, M, short, stand


# ------------------------------------------------------------------ the Hexweaver
def hexweaver(d):
    """Wiry and barefoot, bent over the doll. Fault to expect first: the pin near the doll but not in it."""
    n = lambda u, f, p=-86: arm("hexweaver", "n", u, f, "poppet", p)
    f = lambda u, fo, p=137: arm("hexweaver", "f", u, fo, "pin", p)
    d["mass"] = 0.8
    d["edge"] = {"bone": "none"}
    CHEST = (258, 264)      # of the doll, on its own bone
    # where on it? she turns it, brings the pin down to look, not there; and up at them, quick
    d["idle"] = stand(6.6,
        (0.0, 0.18, [0, 6], M(n(72, -14, -84), f(-50, 16, 134), torso=2, head=3)),
        (0.25, 0.40, [3, 12], M(n(62, -30, -98), f(-44, 34, 128), torso=7, head=15)),
        (0.45, 0.56, [4, 13], M(n(62, -32, -74), f(-42, 40, 132), torso=8, head=17), "out"),
        (0.60, 0.80, [-5, 5], M(n(76, -8, -88), f(-56, 6, 140), torso=-2, head=-9), "out"),
        (0.87, 0.96, [-3, 9], M(n(74, -12, -86), f(-53, 12, 137), torso=0, head=-3)))
    PRICK = touch("hexweaver", M(n(66, -20, -88), torso=6, head=12), "f", "pin", "poppet", CHEST, 122)
    # a little prick, to see; she watches them, not it; and another
    d["act_prick"] = short(clip(1.9, [
        K(0.16, "io", pel=[2, 11], b=M(n(66, -20, -88), f(-58, 20, 118), torso=6, head=12)),
        K(0.22, "snap", b=PRICK), K(0.30, "io", b=M(f(-56, 22, 118))),
        K(0.36, "snap", b=PRICK), K(0.44, "lin", b=PRICK),
        K(0.52, "out", pel=[-4, 7], b=M(f(-52, 20, 128), torso=-1, head=-10, poppet=0)), K(0.80, "lin", pel=[-4, 7], b=M(n(66, -22, -88), f(-52, 20, 128), torso=-1, head=-10)),
    ], plant=True))
    # it told her something. she holds it to her ear again
    # the doll up beside her mouth; she tells it something; it answers; she nods
    EAR = lambda t, h: M(n(48, -20, -92), f(-34, 44, 126), torso=t, head=h)      # a hand's breadth before her mouth: her face is seen while they confer
    d["act_ear"] = short(clip(2.8, [
        K(0.16, "io", pel=[-4, 11], b=EAR(6, 16)), K(0.24, "io", b=dict(torso=6, head=20)), K(0.31, "io", b=dict(torso=6, head=15)), K(0.38, "io", b=dict(torso=6, head=20)), K(0.44, "lin", pel=[-4, 11], b=EAR(6, 18)),
        K(0.50, "snap", b=dict(torso=2, head=5, poppet=9)), K(0.60, "lin", b=dict(torso=2, head=5, poppet=9)), K(0.66, "io", b=dict(head=13, poppet=0)), K(0.72, "io", b=dict(head=4)), K(0.78, "io", pel=[-3, 8], b=EAR(2, 12)), K(0.90, "io", pel=[0, 5], b=M(n(70, -16, -88), f(-50, 16, 134), torso=-2, head=-8)),
    ], plant=True))
    d["act_shift"] = clip(1.3, [      # from one bare foot to the other, like something about to run
        K(0.22, "io", pel=[-9, 14], b=dict(torso=4, head=-2)), K(0.44, "out", pel=[8, 12], b=dict(torso=6, head=-7)), K(0.72, "lin", pel=[8, 12], b=dict(torso=6, head=-7))], plant=True)
    d["stance_cast"] = stand(2.4, (0.0, 0.40, [-4, 15], M(n(50, -34, -92), f(-84, -30, 110), torso=5, head=-4)), (0.52, 0.9, [-3, 17], M(n(50, -35, -90), f(-86, -34, 108), torso=6, head=-5)))
    d["stance_guard"] = stand(3.0, (0.0, 0.40, [-8, 18], M(n(40, -44, -88), f(-20, 60, 120), torso=9, head=-4)), (0.52, 0.9, [-9, 20], M(n(40, -45, -86), f(-19, 62, 120), torso=10, head=-5)))
    d["life"] = {"breath": {"rate": 19, "deep": 0.8}, "gap": [3.0, 6.5], "acts": {"act_prick": 3, "act_ear": 2, "act_shift": 2}, "stance": {"attack": "stance_cast", "guard": "stance_guard", "cast": "stance_cast"}}
    DOLL = n(66, -14, -90)
    pin = lambda body, way=118: M(body, touch("hexweaver", body, "f", "pin", "poppet", CHEST, way))      # the point of it is in the doll's chest, whatever the rest of her does
    IN = pin(M(DOLL, torso=11, head=6))
    MISS = pin(M(DOLL, torso=11, head=6), 128)
    d["stab"] = short(clip(0.95, [
        K(0.12, "io", pel=[2, 14], b=M(DOLL, f(-62, 8, 120), torso=6, head=10)),
        K(0.32, "out", pel=[-7, 1], lean=-3, b=M(n(60, -34, -92), f(-108, -62, 96), torso=-9, head=2)), K(0.40, "lin", pel=[-8, 1], lean=-3, b=M(n(60, -34, -92), f(-110, -66, 94), torso=-10, head=2)),
        K(0.47, "in", pel=[6, 20], lean=3, b=M(IN, torso=11, head=6)), K(0.50, "out", pel=[6, 23], lean=3, b=M(IN, torso=11, head=6)), K(0.56, "io", b=M(MISS, torso=11, head=6)),
        K(0.70, "lin", pel=[6, 22], lean=3, b=M(MISS, torso=11, head=-6)),      # turned in it, and she looks up from it at whoever has it now
        K(0.88, "io", pel=[0, 9], lean=0, b=M(n(70, -14, -86), f(-52, 14, 136), torso=2, head=0, poppet=0)),
    ], impact=0.47, plant=True, still=1.0, fx="hex"))
    UP = lambda k: M(n(60, -32, -92), f(-94 - 8 * k, -34 - 14 * k, 100), torso=-2 - 3 * k, head=4)
    ks = []
    for i, (a, b) in enumerate(((0.14, 0.24), (0.35, 0.43), (0.53, 0.60))):
        ks += [K(a, "out", pel=[-2 - 2 * i, 6 - 2 * i], b=UP(i)), K(b, "in", pel=[4, 14 + 4 * i], lean=float(i + 1), b=M(pin(M(DOLL, torso=7 + 3 * i, head=7))))]
    ks += [K(0.72, "lin", pel=[5, 23], lean=3, b=pin(M(DOLL, torso=13, head=5))), K(0.80, "io", b=pin(M(DOLL, torso=12, head=-7), 130)), K(0.92, "io", pel=[0, 8], lean=0, b=M(n(70, -14, -86), f(-52, 14, 136), torso=1, head=-3, poppet=0))]
    d["stab_thrice"] = short(clip(1.35, ks, impact=0.60, plant=True, still=1.0, fx="hex", hits=[0.24, 0.43, 0.60]))
    # out from under her elbow and up over all of them, shaken by the neck
    HI = n(18, -62, -84)      # out before her: the arm is not to lie across her face
    SPIT = f(48, 92, 96)
    d["raise_poppet"] = short(clip(1.25, [
        K(0.18, "io", pel=[-3, 18], b=M(n(98, 18, -60), f(30, 80, 110), torso=10, head=8)), K(0.40, "out", pel=[2, -3], lean=-3, b=M(HI, SPIT, torso=-9, head=-12)),
        K(0.48, "snap", b=M(HI, SPIT, torso=-9, head=-12, poppet=18)), K(0.55, "snap", b=dict(poppet=-16)), K(0.62, "snap", b=dict(poppet=16)), K(0.69, "io", b=dict(poppet=-6)),
        K(0.78, "lin", pel=[2, -3], lean=-3, b=M(HI, SPIT, torso=-9, head=-10, poppet=0)), K(0.93, "io", pel=[0, 8], lean=0, b=M(n(70, -14, -86), f(-48, 18, 134), torso=1, head=0)),
    ], impact=0.48, plant=True, still=1.0, fx="hex_all"))
    # paid in advance: the pin goes into her own wrist, under the doll's feet, so that it drips on it. She does not look at it. She looks at them
    PAY = lambda t, h, way=158: M(n(86, 2, -88), torso=t, head=h, **touch("hexweaver", M(n(86, 2, -88), torso=t, head=h), "f", "pin", "forearm_n", (228, 294), way))
    d["pay"] = short(clip(1.3, [
        K(0.16, "io", pel=[-3, 9], b=M(n(70, -14, -88), f(-70, -6, 118), torso=2, head=10)), K(0.36, "io", pel=[-5, 6], lean=-1, b=M(n(72, -10, -88), f(-96, -44, 104), torso=-3, head=8)), K(0.42, "lin", pel=[-5, 6], lean=-1, b=M(n(72, -10, -88), f(-97, -46, 104), torso=-3, head=8)),
        K(0.50, "in", pel=[2, 16], lean=1, b=PAY(9, 10)), K(0.55, "out", pel=[2, 19], lean=1, b=PAY(11, 14)), K(0.64, "io", pel=[1, 17], b=PAY(10, -4, 162)), K(0.78, "lin", pel=[1, 17], b=PAY(10, -6, 164)),
        K(0.95, "io", pel=[0, 9], lean=0, b=M(n(70, -14, -86), f(-52, 14, 136), torso=2, head=0, poppet=0)),
    ], impact=0.50, plant=True, still=0.9, fx="buff"))
    d["slots"]["pay"] = ["pay"]
    # it is held to her ear, the pin held low and quiet while she listens
    EAR = M(n(64, -104, -98), f(-30, 40, 126), torso=9, head=9)
    d["whisper"] = short(clip(1.3, [
        K(0.13, "io", pel=[-1, 12], b=M(n(112, -30, -88), f(-44, 26, 130), torso=6, head=4)), K(0.26, "io", pel=[-2, 14], b=EAR), K(0.40, "io", pel=[-2, 15], b=M(EAR, torso=10, head=12)), K(0.50, "io", pel=[-2, 14], b=M(EAR, torso=9, head=8)), K(0.60, "io", pel=[-2, 15], b=M(EAR, torso=10, head=12)),
        K(0.68, "snap", pel=[-2, 13], b=M(EAR, torso=7, head=4, poppet=-22)), K(0.78, "lin", pel=[-2, 13], b=M(EAR, torso=7, head=4, poppet=-22)), K(0.87, "io", pel=[-1, 11], b=M(n(112, -30, -88), f(-44, 26, 130), torso=5, head=2, poppet=0)), K(0.95, "io", pel=[0, 9], b=M(n(70, -14, -86), f(-52, 14, 136), torso=2, head=0, poppet=0)),
    ], impact=0.68, plant=True, still=0.9, fx="buff"))


# ------------------------------------------------------------------ the Oracle
def oracle(d):
    """Stately. The glass on its chain is the only thing about her that hurries. Fault to expect: too still to be waiting, or the glass through her sleeve."""
    n = lambda u, f: arm("oracle", "n", u, f)
    f = lambda u, fo: arm("oracle", "f", u, fo)
    d["mass"] = 1.05
    d["edge"] = {"bone": "none"}
    d["robed"] = True
    d.setdefault("dyn", {})["hourglass"] = {"g": 1.0, "z": 0.10, "max": 80.0, "i": 1.0, "f": 0.9}
    # the hand gives the glass a push and is still, and it swings itself out; her face is on something else, over there, where nobody is yet
    d["idle"] = stand(9.0,
        (0.0, 0.20, [2, 1], M(n(38, -46), torso=0, head=2)),
        (0.23, 0.27, [3, 2], M(n(28, -30), torso=2, head=4), "out"), (0.31, 0.45, [3, 2], M(n(36, -45), torso=2, head=8), "out"),
        (0.54, 0.72, [-8, 3], M(n(42, -48), torso=-4, head=-15)),
        (0.79, 0.90, [-5, 1], M(n(34, -44), torso=-1, head=-5)))
    # her head goes round; then the thing she heard: the hand shuts on the glass and it hangs dead still
    d["act_hear"] = short(clip(2.8, [
        K(0.10, "snap", b=dict(torso=-2, head=-13)), K(0.36, "lin", b=dict(torso=-2, head=-13)), K(0.46, "io", b=M(n(30, -62), torso=-2, head=-9)), K(0.74, "lin", b=M(n(30, -62), torso=-2, head=-9)), K(0.88, "io", b=M(n(38, -50), torso=0, head=0)),
    ], plant=True))
    # the glass turned over: that much more
    d["act_turn"] = short(clip(2.4, [
        K(0.2, "io", b=M(n(26, -14), torso=-1, head=-3)), K(0.36, "lin", b=M(n(26, -14), torso=-1, head=-3, hourglass=0)), K(0.56, "io", b=dict(hourglass=-180)), K(0.60, "lin", b=dict(hourglass=-180)), K(0.70, "io", b=dict(hourglass=0)),      # over on the side away from her eyes, and back the same way
        K(0.80, "lin", b=M(n(26, -14), torso=-1, head=2, hourglass=0)), K(1.0, "io", b=dict(hourglass=0)),
    ], plant=True))
    d["act_nod"] = clip(2.2, [K(0.24, "io", b=dict(torso=3, head=13)), K(0.6, "lin", b=dict(torso=3, head=13)), K(0.84, "io", b=dict(torso=0, head=-2))], plant=True)      # yes. that one
    d["stance_cast"] = stand(4.0, (0.0, 0.42, [2, 1], M(n(8, -34), torso=2, head=-4)), (0.54, 0.9, [3, 2], M(n(7, -36), torso=3, head=-5)))
    d["stance_guard"] = stand(4.0, (0.0, 0.42, [-4, 3], M(n(52, -28), f(44, 26), torso=-2, head=3)), (0.54, 0.9, [-4, 4], M(n(52, -29), f(43, 24), torso=-2, head=4)))
    d["dyn"]["robe_front"] = {"g": 0.35, "z": 0.7, "max": 5.0, "i": 0.35, "f": 2.2}      # the pale lining is one stiff picture: it may stir, not open like a door
    d["life"] = {"breath": {"rate": 9, "deep": 0.7}, "gap": [4.5, 9.0], "acts": {"act_hear": 3, "act_turn": 2, "act_nod": 2}, "stance": {"attack": "stance_cast", "guard": "stance_guard", "cast": "stance_cast"}}
    # drawn back to her shoulder, and the arm goes out straight and stops, and what is in the glass does not
    d["thrust_glass"] = short(clip(1.0, [
        K(0.28, "io", pel=[-9, 3], lean=-2, b=M(n(126, -34), torso=-6, head=2)), K(0.38, "lin", pel=[-9, 3], lean=-2, b=M(n(128, -36), torso=-6, head=2, hourglass=0)),
        K(0.48, "in", pel=[11, 5], off=[10, 0], lean=2, b=M(n(6, -6), torso=6, head=-5, hourglass=-84)), K(0.54, "lin", b=dict(hourglass=-88)), K(0.70, "io", pel=[11, 5], off=[10, 0], lean=2, b=M(n(6, -4), torso=6, head=-5, hourglass=0)), K(0.90, "io", pel=[1, 1], off=[1, 0], lean=0, b=M(n(38, -44), torso=0, head=0, hourglass=0)),
    ], impact=0.48, release=0.48, plant=True, still=1.0, fx="sand"))
    # held up over all of them; turned; and let fall
    HIGH = n(-26, -44)      # out before her and over her brow: the glass is never before her eyes
    d["turn_glass"] = short(clip(1.6, [
        K(0.14, "io", pel=[0, 5], b=M(n(62, -20), torso=3, head=5)), K(0.34, "out", pel=[0, -5], lean=-2, b=M(HIGH, torso=-5, head=-13, hourglass=0)), K(0.40, "lin", b=dict(hourglass=0)), K(0.52, "io", b=dict(hourglass=-180)),
        K(0.58, "lin", pel=[0, -6], lean=-2, b=M(HIGH, torso=-6, head=-14, hourglass=-180)), K(0.66, "in", pel=[14, 12], off=[16, 0], lean=4, b=M(n(12, 6), torso=10, head=-4, hourglass=-110)),
        K(0.82, "lin", pel=[14, 12], off=[16, 0], lean=4, b=M(n(12, 8), torso=10, head=-4, hourglass=-28)), K(0.95, "io", pel=[1, 2], off=[1, 0], lean=0, b=M(n(38, -44), torso=0, head=0, hourglass=0)),
    ], impact=0.66, release=0.66, plant=True, still=1.0, fx="sand_big"))
    # drawn in under her chin, let out behind her at the height of her shoulder, and round, level, with the elbow bent as it passes so that it goes by above her other hand
    # (from below, as it was, it crossed that hand twice: 2026-12-31)
    out = lambda way, t, *a: M(n(*a), torso=t, hourglass=round(way - 90 - t - sum(n(*a).values()), 1))      # where the glass flies on its chain: out along the arm, and a little behind it
    d["sweep_glass"] = short(clip(1.45, [
        K(0.14, "io", pel=[-3, 3], lean=-1, b=dict(out(92, -3, 118, -30), head=2)), K(0.34, "io", pel=[-9, 5], lean=-3, b=dict(out(96, -8, 158, 172), head=6)), K(0.42, "lin", pel=[-9, 6], lean=-3, b=dict(out(90, -8, 160, 176), head=6)),
        K(0.49, "in", pel=[2, 6], off=[3, 0], lean=0, b=dict(out(160, 0, 66, -22), head=0)), K(0.55, "lin", pel=[10, 6], off=[8, 0], lean=3, b=dict(out(42, 6, 24, -6), head=-5)),
        K(0.62, "out", pel=[11, 4], off=[9, 0], lean=3, b=dict(out(-14, 5, 0, -18), head=-8)), K(0.72, "io", pel=[11, 4], off=[9, 0], lean=3, b=dict(out(84, 5, 0, -18), head=-8)),
        K(0.80, "io", pel=[10, 3], off=[8, 0], lean=3, b=M(n(2, -18), torso=4, head=-8, hourglass=0)), K(0.95, "io", pel=[0, 1], off=[0, 0], lean=0, b=M(n(38, -46), torso=0, head=0, hourglass=0)),
    ], impact=0.56, release=0.56, plant=True, still=1.0, fx="sand_wave"))


# ------------------------------------------------------------------ the Alchemist
def alchemist(d):
    """Steady, stocky, thick gloves. The bottle leads and he follows it with care. "At rest he does not stare at a raised bottle" (Cole). Fault to expect: the bottle jostled."""
    n = lambda u, f: arm("alchemist", "n", u, f)
    f = lambda u, fo, p=74: arm("alchemist", "f", u, fo, "flask", p)
    d["mass"] = 1.25
    # small rounds of the wrist, out of habit, his eyes on them; over onto the other leg; he settles the still on his back with a shoulder
    ks = []
    SW = [(0, 0, -7), (5, 3, 6), (2, 6, 14), (-3, 3, 3)]
    for i in range(6):
        t = 0.02 + 0.052 * i
        a, b, c = SW[i % 4]
        ks.append(K(round(t, 3), "io", pel=[-6, 4], b=M(f(62 + a * 1.8, -30 + b * 1.8, 74 + c * 1.8), n(112, 58), torso=1, head=12)))
    ks += [K(0.36, "lin", pel=[-6, 4], b=M(f(64, -28, 74), n(112, 58), torso=1, head=12)), K(0.46, "io", pel=[10, 9], b=M(f(84, 14, 82), n(124, 40), torso=5, head=-3)), K(0.62, "lin", pel=[10, 9], b=M(f(84, 14, 82), n(124, 40), torso=5, head=-3)),
           K(0.67, "out", pel=[4, -1], b=M(f(66, -16, 78), n(108, 40), torso=-7, head=2)), K(0.72, "in", pel=[2, 9], b=M(f(72, -8, 78), n(116, 54), torso=4, head=1)), K(0.79, "io", pel=[-2, 4], b=M(f(62, -20, 76), n(112, 58), torso=-2, head=-9)), K(0.93, "lin", pel=[-2, 4], b=M(f(62, -20, 76), n(112, 58), torso=-2, head=-9))]
    d["idle"] = clip(8.0, ks, loop=True, plant=True)
    # is it ready? up to the light, a quarter turn, no; down again
    d["act_light"] = short(clip(2.4, [
        K(0.2, "io", pel=[-2, 2], b=M(f(34, -74, 84), torso=-3, head=-8)), K(0.36, "lin", b=M(f(34, -74, 84), torso=-3, head=-8)), K(0.46, "io", b=M(f(33, -76, 102), torso=-3, head=-6)), K(0.60, "lin", b=M(f(33, -76, 102), torso=-3, head=-6)), K(0.84, "io", pel=[0, 4], b=M(f(68, -14, 74), torso=1, head=2)),
    ], plant=True))
    # it fizzed: held away from him, his face turned, and nothing happened
    d["act_fizz"] = short(clip(2.0, [
        K(0.12, "snap", pel=[-10, 5], lean=-2, b=M(f(20, -4, 78), n(98, 20), torso=-7, head=8)), K(0.50, "lin", pel=[-10, 5], lean=-2, b=M(f(20, -4, 78), n(98, 20), torso=-7, head=8)), K(0.60, "io", pel=[-6, 4], lean=-1, b=M(f(34, -8, 76), torso=-3, head=-5)), K(0.76, "lin", pel=[-6, 4], lean=-1, b=M(f(34, -8, 76), torso=-3, head=-5)),
    ], plant=True))
    # the still on his back hiccups and spits steam down his neck; he puts his elbow into it, twice, without looking round; it is quiet
    KNOCK, OFF_ = n(160, 44), n(108, 26)
    d["act_still"] = short(clip(2.9, [
        K(0.07, "snap", pel=[7, 6], b=M(torso=7, head=4)), K(0.17, "io", pel=[5, 5], b=dict(torso=4, head=-8)), K(0.27, "lin", pel=[4, 5], b=dict(torso=3, head=-8)),
        K(0.38, "io", pel=[-2, 4], b=M(OFF_, torso=-2, head=4)), K(0.43, "in", b=M(KNOCK, torso=-3)), K(0.50, "io", b=M(OFF_, torso=-2)), K(0.55, "in", b=M(KNOCK, torso=-3)), K(0.60, "lin", b=M(KNOCK, torso=-3, head=6)),
        K(0.74, "lin", pel=[-2, 4], b=M(n(150, 42), torso=-3, head=7)), K(0.92, "io", pel=[0, 4], b=M(n(112, 58), torso=0, head=0)),
    ], plant=True, cues=[{"t": 0.05, "till": 0.20, "every": 0.09, "do": "steam", "on": "still", "at": [112, 108], "size": 62, "way": [-0.25, -1], "go": 70, "for": 1.1},
                         {"t": 0.43, "do": "steam", "on": "still", "at": [112, 108], "size": 30, "way": [0, -1], "go": 34, "for": 0.7}]))
    d["act_neck"] = clip(1.8, [K(0.24, "io", pel=[0, 6], b=dict(torso=4, head=10)), K(0.5, "io", pel=[0, 0], b=dict(torso=-4, head=-9)), K(0.74, "lin", pel=[0, 1], b=dict(torso=-3, head=-7))], plant=True)
    d["stance_cast"] = stand(2.8, (0.0, 0.42, [-8, 8], M(f(-150, -118, 80), n(80, 6), torso=-6, head=4)), (0.54, 0.9, [-7, 10], M(f(-152, -121, 80), n(79, 5), torso=-5, head=3)))
    d["stance_guard"] = stand(3.4, (0.0, 0.42, [-4, 16], M(f(98, -58, 84), n(70, -30), torso=8, head=-2)), (0.54, 0.9, [-4, 18], M(f(99, -60, 84), n(70, -32), torso=9, head=-3)))
    far = None
    for c in ("throw", "heave", "pour", "drink"):
        for z in d.get(c, {}).get("z", []):
            far = far or z[2]
    if far:      # behind his crown while it waits there
        d["stance_cast"]["z"] = [[0.0, 1.0, far]]
    d["stance_attack"] = d["stance_cast"]
    d["life"] = {"breath": {"rate": 14, "deep": 1.0}, "gap": [4.0, 8.0], "acts": {"act_light": 2, "act_fizz": 2, "act_neck": 2, "act_still": 3}, "stance": {"attack": "stance_guard", "guard": "stance_guard", "cast": "stance_guard"}}
    zz = d["throw"]["z"][0][2] if d["throw"].get("z") else {}
    hide = ["@flask"]
    for c in d.values():      # the layer's own number changed when he was drawn anew, and the flask stayed in his fist after the throw
        if isinstance(c, dict):
            for w in c.get("hide", []) or []:
                w[2] = hide
    GO = dict(zz)      # out in front of the apron as it comes through, or the whole arm goes behind him and jumps out again
    HOME = M(f(68, -14, 74), n(113, 57), torso=0, head=0)
    # weighed once in the hand, back behind his ear with the front foot up, and over the top
    d["throw"] = short(clip(1.05, [
        K(0.12, "io", pel=[0, 9], b=M(f(78, 0, 78), torso=3, head=3)), K(0.34, "io", pel=[-14, 6], off=[-6, 0], lean=-3, b=M(f(-140, -98, -70), n(70, 10), torso=-11, head=5)), K(0.42, "lin", pel=[-15, 6], off=[-6, 0], lean=-3, b=M(f(-142, -102, -74), n(68, 8), torso=-12, head=5)),
        K(0.47, "in", pel=[2, 9], off=[4, 0], lean=1, b=dict(torso=2, head=0)), K(0.53, "in", pel=[16, 17], off=[14, 0], lean=5, b=M(f(-22, -6, 20), n(130, 80), torso=11, head=-6)),
        K(0.62, "out", pel=[18, 21], off=[14, 0], lean=6, b=M(f(48, 66, 90), n(134, 86), torso=16, head=-7)), K(0.74, "lin", pel=[18, 21], off=[14, 0], lean=6, b=M(f(48, 66, 90), n(134, 86), torso=16, head=-7)), K(0.92, "io", pel=[1, 5], off=[1, 0], lean=0, b=HOME),
    ], impact=0.53, release=0.52, plant=True, still=1.0, fx="flask", z=[[0.12, 0.50, zz]], hide=[[0.525, 0.94, hide]], feet={"thigh_f": [[0.24, 0.52, 10, -20]]}))
    # no throwing this one: he takes it by the neck and brings the fat end round into them
    d["bottle_swing"] = short(clip(1.0, [
        K(0.12, "io", pel=[0, 9], b=M(f(78, 0, 78), torso=3, head=3)), K(0.34, "io", pel=[-14, 8], lean=-3, b=M(f(-140, -98, -70), n(70, 10), torso=-11, head=5)), K(0.43, "lin", pel=[-15, 8], lean=-3, b=M(f(-142, -102, -74), n(68, 8), torso=-12, head=5)),
        K(0.48, "in", pel=[2, 10], lean=1, b=dict(torso=2, head=0)), K(0.54, "in", pel=[17, 18], lean=5, b=M(f(-14, 0, 4), n(130, 80), torso=11, head=-6)), K(0.60, "out", pel=[18, 20], lean=5, b=M(f(8, 22, 24), n(132, 84), torso=14, head=-7)), K(0.72, "lin", pel=[18, 20], lean=5, b=M(f(8, 22, 24), n(132, 84), torso=14, head=-7)),
        K(0.93, "io", pel=[1, 5], lean=0, b=HOME),
    ], impact=0.54, plant=True, still=1.0, fx="melee", z=[[0.12, 0.51, zz]], dash=[0.2, 0.54, 0.73, 0.95], aim=0.2))
    over = {k: 26.5 + 0.1 * n for n, k in enumerate(("@upperarm_f", "@forearm_f", "@flask", "@hand_f"))}
    # a big one, and heavy: down across his own knees with both of them bent under it, a turn of the back, and up and out from the hips onto his toes. It is slung, not thrown: over the
    # shoulder his arm went behind him with it, and nobody lifts such a thing over his head
    d["heave"] = short(clip(1.4, [
        K(0.14, "io", pel=[2, 8], b=M(f(84, 40, 84), n(104, 46), torso=3, head=1)), K(0.35, "io", pel=[-13, 34], off=[-6, 0], lean=-1, b=M(f(118, 134, 116), n(150, 96), torso=17, head=-13)), K(0.45, "lin", pel=[-14, 36], off=[-6, 0], lean=-1, b=M(f(120, 138, 120), n(152, 98), torso=18, head=-14)),
        K(0.53, "in", pel=[6, 16], off=[8, 0], lean=2, b=M(f(72, 44, 60), n(140, 100), torso=6, head=-7)), K(0.585, "lin", pel=[17, -2], off=[18, 0], lean=4, b=M(f(6, -22, 10), n(150, 118), torso=-5, head=-5)),
        K(0.65, "out", pel=[20, -9], off=[20, 0], lean=4, b=M(f(-44, -66, -20), n(158, 128), torso=-12, head=-9)), K(0.80, "lin", pel=[20, -9], off=[20, 0], lean=4, b=M(f(-44, -66, -20), n(158, 128), torso=-12, head=-9)), K(0.95, "io", pel=[1, 6], off=[1, 0], lean=0, b=HOME),
    ], impact=0.585, release=0.58, plant=True, still=1.0, fx="flask", z=[[0.10, 0.62, over]], hide=[[0.585, 0.96, hide]], big=True, feet={"thigh_n": [[0.47, 0.70, 16, -12]]}))
    # low, along his thigh, in front of the apron, and up and out of the hand
    d["lob"] = short(clip(1.1, [
        K(0.16, "io", pel=[-3, 7], lean=-1, b=M(f(92, 70, 88), n(108, 46), torso=4, head=0)), K(0.36, "io", pel=[-9, 13], off=[-4, 0], lean=-2, b=M(f(104, 88, 92), n(92, 24), torso=9, head=-5)), K(0.42, "lin", pel=[-9, 14], off=[-4, 0], lean=-2, b=M(f(105, 90, 92), n(91, 23), torso=9, head=-5)),
        K(0.51, "in", pel=[7, 6], off=[6, 0], lean=1, b=M(f(52, 14, 40), n(126, 74), torso=-1, head=-6)), K(0.60, "out", pel=[10, -1], off=[8, 0], lean=1, b=M(f(-6, -40, 10), n(134, 84), torso=-7, head=-12)),
        K(0.76, "lin", pel=[10, -1], off=[8, 0], lean=1, b=M(f(-6, -40, 10), n(134, 84), torso=-7, head=-12)), K(0.94, "io", pel=[0, 5], off=[0, 0], lean=0, b=HOME),
    ], impact=0.52, release=0.52, plant=True, still=1.0, fx="flask_high", z=[[0.10, 0.56, over]], hide=[[0.525, 0.94, hide]]))
    # another flask: his hand goes round to the pouch on his far hip, where the body hides it, and only when the thrown one has burst does it come out with the next
    POUCH = f(106, 146, 96)
    for name, old, flies in (("throw", 1.05, 0.42), ("heave", 1.4, 0.42), ("lob", 1.1, 0.55)):
        c = d[name]
        ks = [k for k in c["keys"] if k["t"] < 1.0][:-1]      # without the way home
        there = max(c["release"] * old + flies + 0.12, ks[-1]["t"] * old + 0.26)
        dur = round(there + 0.52, 2)
        for k in ks:
            k["t"] = round(k["t"] * old / dur, 4)
        BACK = dict(pel=[-3, 7], off=[2, 0], lean=0, b=M(POUCH, n(110, 50), torso=4, head=2))
        c["keys"] = ks + [K(round(there / dur, 4), "io", **BACK), K(round((there + 0.1) / dur, 4), "lin", **BACK), K(round((there + 0.42) / dur, 4), "io", pel=[0, 5], off=[0, 0], lean=0, b=HOME)]
        short(c)
        c["impact"], c["release"], c["dur"] = round(c["impact"] * old / dur, 4), round(c["release"] * old / dur, 4), dur
        c["z"] = [[round(a * old / dur, 4), round(b * old / dur, 4), q] for a, b, q in c["z"]]
        c["hide"] = [[round(c["hide"][0][0] * old / dur, 4), round((there + 0.05) / dur, 4), hide]]
        if "feet" in c:
            c["feet"] = {l: [[round(a * old / dur, 4), round(b * old / dur, 4), x, y] for a, b, x, y in v] for l, v in c["feet"].items()}


# ------------------------------------------------------------------ the Vessel
def _in_the_sleeve(d):
    """His forearm is drawn with a square end that lies in the sleeve. Past a certain turn it comes out beside the cloth, so no clip goes past it; the elbow comes in to the body for what is lost."""
    STEEP = 54.0
    for k, c in d.items():
        if not (isinstance(c, dict) and "keys" in c):
            continue
        for key in c["keys"]:
            b = key.get("b", {})
            for side, sign in (("f", 1.0), ("n", -1.0)):
                fo = "forearm_" + side
                if fo not in b:
                    continue
                up = b.get("upperarm_" + side, 0.0)
                turn = -sign * (up + b[fo])          # how far it is turned up from where it was drawn, seen from its own side
                most = STEEP - 36.0
                if turn > most:
                    b[fo] = round(-sign * most - up, 1)
                    if "upperarm_" + side in b:
                        extra = min(turn - most, 60.0) * 0.38      # the elbow comes in instead
                        b["upperarm_" + side] = round(up + sign * extra, 1)
                        b[fo] = round(b[fo] - sign * extra, 1)


def _held_level(d):
    """What a Vessel may carry in the far hand (a ewer, a jar) is never spilt: whatever the arm does, the hand itself stays within a few degrees of level (tests/held_weapon_test.gd)."""
    MOST = 9.0
    d.pop("level", None); d["level_hand"] = True
    for k in ("open_hand", "both_palms", "spread", "halt", "bear_it", "give_back", "take_in", "death"):
        now = {}
        for key in d.get(k, {}).get("keys", []):
            b = key.setdefault("b", {})
            now.update({x: b[x] for x in ("torso", "upperarm_f", "forearm_f", "hand_f") if x in b})
            arm_ = now.get("torso", 0) + now.get("upperarm_f", 0) + now.get("forearm_f", 0) + key.get("lean", 0)
            whole = arm_ + now.get("hand_f", 0)
            now["hand_f"] = b["hand_f"] = round(max(-MOST, min(MOST, whole)) - arm_, 1)


def vessel(d):
    """Stately to the bone. The arms come from the elbow, the sleeves hang plumb whatever he does. The ring of the courses goes round behind his head, slowly, always. Fault to expect: stiff."""
    n = lambda u, f: arm("vessel", "n", u, f)
    f = lambda u, fo: arm("vessel", "f", u, fo)
    d["mass"] = 1.2
    d["edge"] = {"bone": "none"}
    d["robed"] = True
    d["dyn"]["sleeve_f"] = d["dyn"]["sleeve_n"] = {"g": 1.0, "z": 0.5, "max": 75.0, "i": 0.3, "f": 1.5}      # plumb from the elbow; it lags a little and is never flung out like a board
    # a pair of scales: one palm rises and the other sinks, and he waits for them to agree; then both come in, and his head goes down over them
    LV, LN, LF = (n(95, -144), f(85, -36)), (n(96, -112), f(84, -72)), (n(94, -176), f(86, -8))
    ks = []
    for t0, t1, a, b in ((0.0, 0.10, LV, dict(torso=0, head=-2, pel=[0, 0])), (0.16, 0.28, LN, dict(torso=-1, head=-5, pel=[-3, 0])), (0.36, 0.48, LF, dict(torso=1, head=4, pel=[3, 1])),
                         (0.55, 0.60, LV, dict(torso=0, head=0, pel=[0, 0])), (0.67, 0.84, (n(97, -98), f(83, -84)), dict(torso=2, head=15, pel=[0, 3])), (0.93, 0.97, LV, dict(torso=-1, head=-6, pel=[0, -1]))):
        pel = b.pop("pel")
        for t, e in ((t0, "io"), (t1, "lin")):
            ks.append(K(t, e, pel=pel, b=M(*a, **b)))
    d.pop("spin", None); d["spinning"] = {"nimbus": 20.0}      # degrees a second, whatever else he does
    d["idle"] = clip(14.0, ks, loop=True, plant=True)
    # one of them moves in him: an arm jerks, his breath goes; he shuts his hand on it and it is quiet
    d["act_bear"] = short(clip(2.8, [
        K(0.07, "snap", pel=[-2, 3], b=M(f(82, -92), torso=-3, head=-10, hand_f=22)), K(0.13, "snap", b=M(f(84, -60), head=-8, hand_f=-12)), K(0.20, "snap", pel=[-1, 5], b=M(f(82, -96), torso=3, head=8, hand_f=18)),
        K(0.55, "lin", pel=[-1, 5], b=M(f(82, -96), torso=3, head=9, hand_f=16)), K(0.78, "io", pel=[0, 0], b=M(f(85, -40), torso=0, head=-3, hand_f=0)),
    ], plant=True))
    d["act_look"] = clip(3.0, [K(0.2, "io", b=dict(torso=-2, head=-12)), K(0.62, "lin", b=dict(torso=-2, head=-12)), K(0.86, "io", b=dict(torso=0, head=1))], plant=True)
    d["act_sign"] = short(clip(3.0, [      # over them, whoever they are
        K(0.18, "io", b=M(f(76, -78), torso=1, head=2, hand_f=0)), K(0.32, "io", b=M(f(80, -44), hand_f=8)), K(0.42, "io", b=M(f(78, -66), hand_f=2)), K(0.52, "io", b=M(f(70, -52), hand_f=-4)), K(0.62, "io", b=M(f(84, -58), hand_f=4)), K(0.80, "lin", b=M(f(84, -58), torso=2, head=7, hand_f=4)),
    ], plant=True))
    d["stance_cast"] = stand(4.0, (0.0, 0.42, [0, 4], M(n(97, -92), f(83, -90), torso=1, head=7)), (0.54, 0.9, [0, 5], M(n(97, -90), f(83, -92), torso=2, head=8)))
    d["stance_guard"] = stand(4.0, (0.0, 0.42, [0, 1], M(n(95, -160), f(85, -20), torso=-2, head=-6)), (0.54, 0.9, [0, 2], M(n(95, -162), f(85, -18), torso=-2, head=-7)))
    d["life"] = {"breath": {"rate": 8, "deep": 0.8}, "gap": [5.0, 10.0], "acts": {"act_bear": 3, "act_look": 2, "act_sign": 2}, "stance": {"attack": "stance_cast", "guard": "stance_guard", "cast": "stance_cast"}}
    LV = M(n(95, -144), f(85, -36))
    # gathered at the heart; given, at the end of the arm
    d["open_hand"] = short(clip(1.05, [
        K(0.30, "io", pel=[-6, 5], lean=-1, b=M(n(97, -100), f(92, -112), torso=-3, head=9)), K(0.40, "lin", pel=[-7, 5], lean=-1, b=M(n(97, -98), f(93, -114), torso=-3, head=9)),
        K(0.50, "in", pel=[18, 6], off=[18, 0], lean=4, b=M(n(98, -128), f(44, -8), torso=9, head=-7, hand_f=-30)), K(0.74, "lin", pel=[18, 6], off=[18, 0], lean=4, b=M(n(98, -128), f(44, -8), torso=9, head=-7, hand_f=-30)), K(0.93, "io", pel=[1, 1], off=[1, 0], lean=0, b=M(LV, torso=0, head=0, hand_f=0)),
    ], impact=0.50, release=0.49, plant=True, still=1.0, fx="light"))
    # both hands shut over it, and he bows, and it goes on being shut in; then he stands up out of it all at once
    IN = M(n(100, -76), f(80, -104))
    d["both_palms"] = short(clip(1.5, [
        K(0.28, "io", pel=[-3, 10], b=M(IN, torso=5, head=16)), K(0.34, "io", b=M(IN, torso=6, head=17, hand_f=5)), K(0.40, "io", b=M(IN, torso=5, head=16, hand_f=-4)), K(0.50, "lin", pel=[-4, 12], b=M(IN, torso=7, head=18, hand_f=0)),
        K(0.58, "snap", pel=[24, 12], off=[24, 0], lean=7, b=M(n(104, -70), f(30, -16), torso=15, head=-12, hand_f=-30, hand_n=0)), K(0.80, "lin", pel=[24, 12], off=[24, 0], lean=7, b=M(n(104, -70), f(30, -16), torso=15, head=-12, hand_f=-30, hand_n=0)), K(0.95, "io", pel=[0, 0], off=[1, 0], lean=0, b=M(LV, torso=0, head=0, hand_f=0, hand_n=0)),
    ], impact=0.57, release=0.565, plant=True, still=1.0, fx="light_big", big=True))
    d["spread"] = short(clip(1.4, [
        K(0.30, "io", pel=[0, 8], b=M(IN, torso=3, head=15)), K(0.44, "lin", pel=[0, 9], b=M(IN, torso=3, head=16)),
        K(0.55, "snap", pel=[0, -6], lean=-1, b=M(n(120, -122), f(60, -58), torso=-4, head=-15, hand_f=-10, hand_n=10)), K(0.80, "lin", pel=[0, -6], lean=-1, b=M(n(120, -122), f(60, -58), torso=-4, head=-15, hand_f=-10, hand_n=10)), K(0.95, "io", pel=[0, 0], lean=0, b=M(LV, torso=0, head=0, hand_f=0, hand_n=0)),
    ], impact=0.54, release=0.53, plant=True, still=1.0, fx="light_wave"))
    d["halt"] = short(clip(1.0, [
        K(0.22, "io", pel=[-3, 3], b=M(f(90, -70), torso=-2, head=3)), K(0.34, "snap", pel=[8, 1], off=[9, 0], b=M(f(26, -48), torso=2, head=-5, hand_f=-34)), K(0.76, "lin", pel=[8, 1], off=[9, 0], b=M(f(26, -48), torso=2, head=-5, hand_f=-34)), K(0.94, "io", pel=[0, 0], off=[0, 0], b=M(f(85, -36), torso=0, head=0, hand_f=0)),
    ], impact=0.36, release=0.34, plant=True, still=1.0, fx="hex"))
    _in_the_sleeve(d)
    _held_level(d)


# ------------------------------------------------------------------ the Pursuivant
def pursuivant(d):
    """A hunter. Low-ready, the hat's brim level whatever the rest of him does. Fault to expect: the fore hand off the bow."""
    n = lambda u, f, p: arm("pursuivant", "n", u, f, "crossbow", p)
    d["mass"] = 1.1
    d["carries_bow"] = True      # what he looses is a bolt, drawn as one (scripts/quarrel.gd)
    # along them, one at a time: the bow goes, and stops, and his eyes are already there
    d["idle"] = stand(8.0,
        (0.0, 0.14, [-2, 4], M(n(104, 32, -20), torso=0, head=2)), (0.18, 0.30, [6, 8], M(n(97, 18, -8), torso=4, head=-1), "out"),
        (0.34, 0.45, [9, 11], M(n(94, 12, 3), torso=6, head=-3), "out"), (0.53, 0.66, [-5, 9], M(n(127, -12, -5), torso=-2, head=7)), (0.75, 0.92, [-9, 2], M(n(109, 40, -40), torso=-4, head=-5)))
    # up to his cheek; he has you; not yet
    d["act_sight"] = short(clip(2.8, [
        K(0.18, "io", pel=[-3, 8], b=M(n(128, -14, -4), torso=-1, head=6)), K(0.62, "lin", pel=[-3, 8], b=M(n(128, -14, -4), torso=-1, head=6)), K(0.82, "io", pel=[0, 4], b=M(n(104, 32, -20), torso=0, head=0)),
    ], plant=True))
    # is the string right? he looks down, a push of the thumb, it is
    d["act_string"] = short(clip(2.2, [
        K(0.2, "io", pel=[0, 5], b=M(n(96, 16, -34), torso=4, head=17)), K(0.42, "lin", b=M(n(96, 16, -34), torso=4, head=17)), K(0.48, "snap", b=M(n(98, 20, -31), torso=5, head=18)), K(0.56, "io", b=M(n(96, 16, -34), torso=4, head=16)), K(0.66, "snap", b=dict(torso=0, head=-5)), K(0.82, "lin", b=M(n(102, 28, -24), torso=0, head=-5)),
    ], plant=True))
    d["act_listen"] = clip(2.2, [K(0.1, "snap", pel=[-3, 7], b=dict(torso=-2, head=-10)), K(0.62, "lin", pel=[-3, 7], b=dict(torso=-2, head=-10))], plant=True)
    d["stance_attack"] = stand(3.2, (0.0, 0.42, [-6, 10], M(n(126, -10, -6), torso=-2, head=5)), (0.54, 0.9, [-6, 12], M(n(127, -12, -4), torso=-2, head=6)))
    d["stance_guard"] = stand(3.4, (0.0, 0.42, [-4, 24], M(n(112, 20, -14), torso=6, head=-4)), (0.54, 0.9, [-4, 26], M(n(113, 19, -12), torso=7, head=-5)))
    for c in ("shoot", "heavy_shot"):      # his cheek goes down to the stock before he looses, and comes up after to see
        for k in d.get(c, {}).get("keys", []):
            if k["t"] <= d[c]["impact"] + 0.03 and k["t"] > 0.1:
                k["b"]["head"], k["b"]["torso"] = 13, k["b"].get("torso", 0)
    d["life"] = {"breath": {"rate": 12, "deep": 0.7}, "gap": [4.5, 9.0], "acts": {"act_sight": 3, "act_string": 2, "act_listen": 2}, "stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_attack"}}


# ------------------------------------------------------------------ the Billman
def billman(d):
    """Steady, thick-set, wide. He gives ground to nobody and wastes nothing. Every blow starts at the back heel. Fault to expect: the fore hand off the haft."""
    n = lambda u, f, p: arm("billman", "n", u, f, "bill", p)
    d["mass"] = 1.45
    d["edge"] = {"bone": "bill"}
    # the point asks for room: up, out at them, and back; the feet do not
    d["idle"] = stand(6.8,
        (0.0, 0.24, [0, 5], M(n(114, 40, -56), torso=0, head=0)), (0.30, 0.44, [6, 10], M(n(106, 28, -49), torso=3, head=-1), "out"),
        (0.49, 0.62, [8, 11], M(n(104, 25, -47), torso=4, head=-2), "out"), (0.71, 0.93, [-7, 6], M(n(119, 46, -66), torso=-2, head=-1)))      # never lower than this: there are friends in front of him
    # the butt knocked on the stones, twice; the haft settles in his hands
    d["act_butt"] = short(clip(1.9, [
        K(0.18, "io", pel=[-2, 2], b=M(n(108, 30, -66), torso=-2, head=0)), K(0.27, "in", pel=[0, 9], b=M(n(116, 46, -64), torso=2, head=-1)), K(0.33, "lin", pel=[0, 9], b=M(n(116, 46, -64), torso=2, head=-1)),
        K(0.45, "io", pel=[-2, 2], b=M(n(108, 30, -66), torso=-2, head=0)), K(0.53, "in", pel=[1, 10], b=M(n(116, 46, -64), torso=2, head=-2)), K(0.74, "lin", pel=[1, 10], b=M(n(116, 46, -64), torso=2, head=-2)),
    ], plant=True))
    # a yard of steel at whoever is nearest, short, and back: keep off
    d["act_jab"] = short(clip(1.3, [
        K(0.2, "io", pel=[-9, 9], b=M(n(124, 42, -60), torso=-4, head=3)), K(0.32, "snap", pel=[13, 14], b=M(n(90, 4, -47), torso=5, head=-4)), K(0.48, "lin", pel=[13, 14], b=M(n(90, 4, -47), torso=5, head=-4)), K(0.74, "io", pel=[0, 6], b=M(n(114, 40, -56), torso=0, head=0)),
    ], plant=True, feet={"thigh_f": [[0.18, 0.34, 0, -16]]}))
    d["act_roll"] = clip(2.0, [K(0.24, "io", pel=[0, 4], b=dict(torso=3, head=9)), K(0.48, "io", pel=[-2, 2], b=dict(torso=-4, head=-9)), K(0.70, "lin", pel=[-2, 2], b=dict(torso=-3, head=-7))], plant=True)
    d["stance_attack"] = stand(3.0, (0.0, 0.42, [-10, 14], M(n(130, 42, -14), torso=-4, head=1)), (0.54, 0.9, [-9, 16], M(n(131, 43, -12), torso=-3, head=0)))
    d["stance_guard"] = stand(3.4, (0.0, 0.42, [-2, 16], M(n(104, 24, -72), torso=3, head=-1)), (0.54, 0.9, [-2, 18], M(n(104, 25, -74), torso=4, head=-2)))
    d["life"] = {"breath": {"rate": 13, "deep": 1.0}, "gap": [4.0, 8.0], "acts": {"act_butt": 3, "act_jab": 3, "act_roll": 2}, "stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_guard"}}
    HOME = M(n(114, 40, -56), torso=0, head=0)
    # the haft comes down level along his hip and stays there a breath; two steps behind it; and through
    COCK, THRU = M(n(140, 62, -4), torso=-7, head=6), M(n(84, 4, -17), torso=11, head=-9)
    d["thrust"] = short(clip(1.25, [
        K(0.24, "io", pel=[-12, 14], lean=-2, b=COCK), K(0.33, "lin", pel=[-13, 14], lean=-2, b=COCK), K(0.47, "in", pel=[22, 24], lean=4, b=THRU), K(0.62, "lin", pel=[22, 24], lean=4, b=THRU),
        K(0.72, "io", pel=[2, 14], lean=0, b=M(n(124, 46, -10), torso=1, head=-1)), K(0.92, "io", pel=[0, 5], b=HOME),
    ], impact=0.47, plant=True, still=1.0, fx="pierce", dash=[0.24, 0.47, 0.63, 0.93], aim=0.36, stride=84, step=16))
    # up past his ear with both hands, the hips go, and it comes down through them edge first
    UP, FALL, LOW = M(n(38, -56, -128), torso=-9, head=7), M(n(96, 16, -60), torso=12, head=-9), M(n(98, 18, -56), torso=15, head=-10)
    d["hew"] = short(clip(1.6, [
        K(0.12, "io", pel=[2, 14], b=M(n(112, 36, -30), torso=3, head=0)), K(0.34, "io", pel=[-12, 7], lean=-3, b=UP), K(0.43, "lin", pel=[-13, 7], lean=-3, b=UP), K(0.49, "in", pel=[4, 12], lean=1, b=dict(torso=3, head=-1)),
        K(0.55, "heave", b=n(96, 16, -60)), K(0.55, "lin", pel=[19, 23], lean=5, b=dict(torso=12, head=-9)), K(0.60, "out", pel=[21, 31], lean=6, b=LOW), K(0.70, "lin", pel=[21, 31], lean=6, b=LOW),
        K(0.80, "io", pel=[2, 14], lean=0, b=M(n(112, 34, -40), torso=2, head=-1)), K(0.94, "io", pel=[0, 5], b=HOME),
    ], impact=0.55, plant=True, still=1.0, fx="melee", dash=[0.24, 0.55, 0.71, 0.96], aim=0.2, big=True, stride=84, step=16))
    # out over their shoulder, the hook drops behind the knee of whatever holds them up, and he sits back on it
    OUT, HAUL = M(n(86, 4, -8), torso=8, head=-6), M(n(142, 60, -14), torso=-10, head=8)
    d["hook"] = short(clip(1.4, [
        K(0.18, "io", pel=[-8, 12], b=M(n(126, 46, -22), torso=-4, head=3)), K(0.36, "in", pel=[16, 18], lean=3, b=OUT), K(0.44, "lin", pel=[16, 20], lean=3, b=M(n(88, 8, 2), torso=9, head=-6)),
        K(0.60, "io", pel=[-16, 24], lean=-4, b=HAUL), K(0.72, "lin", pel=[-16, 24], lean=-4, b=HAUL), K(0.92, "io", pel=[0, 5], lean=0, b=HOME),
    ], impact=0.42, plant=True, still=1.0, fx="melee", dash=[0.14, 0.36, 0.5, 0.86], aim=0.4, stride=84, step=16))

    # the butt in under his arm, the point at the height of a chest, and he gets down behind it
    WALL = M(n(120, 50, -33), torso=6, head=-3)
    d["brace"] = clip(0.95, [
        K(0.18, "io", pel=[-6, 6], b=M(n(118, 44, -52), torso=-2, head=1)), K(0.34, "in", pel=[-2, 19], lean=1, b=WALL), K(0.46, "out", pel=[-3, 17], lean=1, b=WALL), K(0.76, "lin", pel=[-3, 17], lean=1, b=WALL), K(0.96, "io", pel=[0, 5], lean=0, b=HOME),
    ], impact=0.34, plant=True, still=0.9, fx="ward")
    # lifted, and the butt driven down between two stones: here
    d["ground"] = clip(1.05, [
        K(0.26, "io", pel=[-2, 1], b=M(n(103, 22, -64), torso=-5, head=3)), K(0.32, "lin", pel=[-2, 1], b=M(n(103, 22, -64), torso=-5, head=3), s={"bill": [0, 0]}), K(0.42, "in", pel=[2, 34], b=M(n(42, 44, -88), torso=6, head=-3), s={"bill": [-25, 29]}), K(0.72, "lin", pel=[2, 34], b=M(n(42, 44, -88), torso=6, head=-4), s={"bill": [-25, 29]}), K(0.95, "io", pel=[0, 5], b=HOME, s={"bill": [0, 0]}),
    ], impact=0.42, plant=True, still=0.8, fx="buff")


SETS = {"hexweaver": hexweaver, "oracle": oracle, "alchemist": alchemist, "vessel": vessel, "pursuivant": pursuivant, "billman": billman}

if __name__ == "__main__":
    for h in sys.argv[1:] or SETS:
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "motions", f"hero_{h}.json")
        d = json.load(open(p))
        SETS[h](d)
        json.dump(d, open(p, "w"), indent=1)
        print("laid over", h)
