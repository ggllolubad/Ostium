#!/usr/bin/env python3
"""The slithering ones, the great statues and what hangs in the air and looks, each move its own (2026-12-31). Slithering: no feet: the far end holds and the near end goes; a wave starts at the tail and is a blow by the
time it is at the head. Statues: a stop, a turn, a stop; the weight is in the stopping. Words as in revamp_common.py.   python3 tools/anim/revamp_slithering.py [foe ...]"""
import math, sys
import revamp_common as rc
from revamp_common import Foe, K, M, cue, send, thud, bits, blood, at_, NO
from revamp_stately import B, ZERO, at
from revamp_skittering import swoop, bones, ease

FIN = lambda REST, t=0.97, **k: K(t, "io", b=REST, **k)



def bath_leech():
    """It was for the blood, and it is still for the blood. Rules: it stands on its tail; it is longer when it wants something and shorter when it has it; the mouth looks for you before it goes. Fault to expect: a worm."""
    SEG = [f"seg_{i}" for i in range(1, 7)] + ["head"]
    s = Foe("bath_leech", runs=False, floor_lift=False, burrows=["seg_1", "seg_2", "seg_3"])
    W = lambda *a: dict(zip(SEG, a)); REST, MAW = W(*[0] * 7), (62, 250)
    O = {"seg_1": [0, 0]}
    s.move("Latch", "latch", 1.9, [K(0.14, "io", b=W(0, -2, 2, 6, 10, 14, 18)), K(0.24, "io", b=W(0, -3, -4, -8, -12, -14, -20)), K(0.38, "io", b=W(0, 2, 6, -16, -24, -26, 16)), K(0.44, "lin", b=W(0, 2, 7, -18, -26, -28, 18)), K(0.52, "in", b=W(0, -3, -4, 26, 26, -6, -40), off=[80, 0]), K(0.555, "snap", b=W(0, -3, -4, 32, 30, -4, -44), off=[92, 0])] + [K(round(0.60 + 0.035 * i, 3), "lin", b=W(0, -3, -4, 31 + (2 if i % 2 else -2), 29 + (-3 if i % 2 else 3), -4 + (4 if i % 2 else -4), -44), off=[90, 0]) for i in range(4)] + [FIN(REST, off=[0, 0])],
        [cue("drip", 0.26, "head", MAW, till=0.46, every=0.04, n=1, size=26, wet="blood"), blood(0.55, -110, 120, (0.2, -0.8)), cue("splash", 0.555, "foe", (0, -110), size=90), *[blood(round(0.60 + 0.035 * i, 3), -106, 50, ((0.5 if i % 2 else -0.5), 0.6)) for i in range(4)], cue("shake", 0.55, size=4)], impact=0.55, fx="melee", stand=True, **NO)
    gulp = [K(round(0.48 + 0.045 * i, 3), "io", b=W(0, -8, -12 + (6 if i % 2 else 0), 4 + (12 if i % 2 else 0), 34 + (0 if i % 2 else 12), 44 + (8 if i % 2 else -2), -4 + (10 if i % 2 else 0)), off=[78, 0]) for i in range(6)]
    s.move("Drain", "drain", 2.3, [K(0.16, "io", b=W(0, 2, 4, 10, 14, 16, 10)), K(0.34, "io", b=W(0, -4, -8, -6, -4, -14, -22), off=[10, 0]), K(0.42, "in", b=W(0, -5, -6, 14, 28, 26, -14), off=[88, 0])] + gulp + [K(0.80, "io", b=W(0, 1, 4, -6, -8, -8, 10), off=[20, 0]), FIN(REST, off=[0, 0])],
        [cue("splash", 0.42, "foe", (0, -70), size=90)] + [blood(round(0.44 + 0.045 * i, 3), -74, 60, ((0.6 if i % 2 else -0.3), 0.5)) for i in range(6)] + [cue("light", round(0.50 + 0.07 * i, 3), SEG[5 - i], ((120, 300), (120, 380), (160, 430))[i], size=200, e="blood" if False else "fire", hard=0.9, **{"for": 0.3}) for i in range(3)] + [cue("shake", 0.43, size=3, **{"for": 0.5})], impact=0.43, hits=[0.43, 0.53, 0.63], fx="melee", stand=True, **NO)
    s.move("Swell", "swell", 2.1, [K(0.18, "io", b=W(0, -2, -3, -4, -5, -6, -4)), K(0.42, "io", b=W(0, 3, 8, 26, 38, 44, 40), off=[-8, 0]), K(0.54, "io", b=W(0, 2, 6, 22, 33, 38, 34), off=[-8, 0]), K(0.66, "io", b=W(0, 3, 8, 26, 38, 44, 40), off=[-8, 0]), K(0.79, "io", b=W(0, 2, 6, 23, 34, 40, 36), off=[-8, 0]), FIN(REST, off=[0, 0])],
        [cue("light", 0.42, "seg_3", (150, 420), size=340, e="fire", hard=1.1, **{"for": 0.8}), cue("drip", 0.40, "seg_4", (110, 400), till=0.74, every=0.06, n=2, size=28, wet="blood"), cue("crown", 0.46, "floor", (20, 4), size=150)], impact=0.46, fx="ward", top=0.14)
    return s.d


def pour(names, far, t0, t1, back=0.72, lag=0.05, arch=0.0, wob=3.0, n=48, more=lambda t: ({}, {})):
    """Pieces of one heap go out along the floor one behind the other and come back the way they came."""
    ks = []
    for i in range(1, n):
        t = 0.96 * i / n; b, S = more(t); b, S = dict(b), dict(S)
        for j, q in enumerate(names):
            v = ease((t - t0 - lag * j) / (t1 - t0)) * (1 - ease((t - back - 0.02 * (len(names) - j)) / (0.95 - back)))
            S[q] = [round(far[j] * v + wob * math.sin(t * 50 + j) * min(1, v * 3), 1), round(-arch * math.sin(math.pi * v) - abs(wob * math.sin(t * 61 + 2 * j)) * min(1, v * 3), 1)]
            b[q] = round(wob * 1.2 * math.sin(t * 43 + 1.7 * j) * min(1, v * 3), 1)
        ks.append(K(round(t, 3), "lin", b=b, s=S))
    return ks


def sea_lice():
    """There is somebody in the hammock; there was more of him this morning. Rules: it is a heap of small hard things and a heap runs: the edge first, then the top falls in after it; the hammock is not theirs to move.
    Fault to expect: a stone that slides."""
    s = Foe("sea_lice", runs=False, floor_lift=False)
    REST, O = dict(hammock=0, swarm_1=0, swarm_2=0, swarm_3=0), {f"swarm_{i}": [0, 0] for i in (1, 2, 3)}
    tick = lambda t, x=60, n=5: cue("sparks", t, "floor", (x, -14), n=n, hard=0.25)
    END_ = [K(0.985, "io", b=REST, s=O)]
    boil = lambda t: (dict(hammock=round(1.2 * math.sin(t * 40), 1)), {})
    # swarm_2 and 3 hang on 1: what each is given is over and above the one before it
    s.move("Strip to the Bone", "strip", 2.4, pour(["swarm_3", "swarm_2", "swarm_1"], [150, 120, 70], 0.18, 0.40, lag=0.05, arch=0, wob=0.25, more=boil) + END_,
        [tick(round(0.22 + 0.04 * i, 3), 60 + 26 * i) for i in range(6)] + [cue("dust", 0.24, "floor", (100, 0), till=0.44, every=0.05, size=110)] + [q for i in range(6) for q in (blood(round(0.46 + 0.04 * i, 3), -20 - 22 * (i % 4), 60, ((0.6 if i % 2 else -0.5), -0.5)), cue("chips", round(0.46 + 0.04 * i, 3), "foe", (0, -20 - 22 * (i % 4)), n=4, hard=0.5))] + [cue("shake", 0.46, size=3.5, **{"for": 0.6})], impact=0.46, hits=[0.46, 0.56, 0.66], fx="melee", stand=True, **NO)
    s.move("Surge Over the Legs", "surge", 2.3, [K(0.14, "io", b=dict(REST, swarm_1=-1), s=dict(O, swarm_1=[-10, 0])), K(0.30, "io", b=dict(REST, swarm_1=-1, swarm_2=1), s=dict(O, swarm_1=[-24, 0], swarm_2=[-20, 0], swarm_3=[-14, 0])), K(0.38, "lin", b=dict(REST, swarm_1=-1, swarm_2=1), s=dict(O, swarm_1=[-26, 0], swarm_2=[-22, 0], swarm_3=[-16, 0])), K(0.50, "in", b=dict(REST, swarm_1=1, swarm_2=-1, swarm_3=0), s=dict(O, swarm_1=[150, 0], swarm_2=[110, 0], swarm_3=[60, 0])), K(0.60, "out", b=dict(REST, swarm_1=1, swarm_2=-1), s=dict(O, swarm_1=[170, 0], swarm_2=[126, 0], swarm_3=[66, 0])), K(0.72, "lin", b=dict(REST, swarm_1=1, swarm_2=-1), s=dict(O, swarm_1=[166, 0], swarm_2=[124, 0], swarm_3=[66, 0]))] + END_,
        [tick(0.30, 0, 8), cue("dust", 0.44, "floor", (120, 0), till=0.60, every=0.03, size=170), cue("splash", 0.52, "foe", (20, -10), size=190, way=[-0.3, -1]), *[blood(round(0.53 + 0.03 * i, 3), -16 - 10 * i, 80, ((0.7 if i % 2 else -0.5), -0.6)) for i in range(4)], *thud(0.52, 170, 5, 6), cue("chips", 0.52, "foe", (0, -20), n=12, hard=0.8)], impact=0.52, fx="crush", stand=True, **NO)
    return s.d


def ice_edge_orca():
    """It comes up through the floor where the floor is thin. Rules: it lies on the ice like a boat and everything it does starts at the tail; the nose goes down when the tail goes up; the net is still in its teeth. Fault to
    expect: a whale on wheels."""
    s = Foe("ice_edge_orca", runs=False, floor_lift=False, dyn={"net": "plumb"}, burrows=["body", "head", "jaw", "flipper_n", "flipper_f", "tail"])
    P = lambda b=0, h=0, j=0, t=0, fn=0, ff=None, f=0: dict(body=b, head=h, jaw=j, tail=t, flipper_n=fn, flipper_f=(fn if ff is None else ff), fin=f)
    REST, TEETH, O = P(), (110, 470), {"body": [0, 0]}
    at_b = lambda x, y: {"body": [x, y]}
    ice = lambda t, x=100, n=12, k=1.0: cue("chips", t, "floor", (x, -8), n=n, hard=k, way=[0.3, -1])
    END_ = K(0.97, "io", b=REST, s=O, off=[0, 0])
    s.move("Slide and Bite", "slide", 2.2, [K(0.16, "io", b=P(2, 4, 0, 10, 8), s=at_b(-10, 4)), K(0.34, "io", b=P(-5, -4, 6, -16, -14, None, 3), s=at_b(-60, -6)), K(0.42, "lin", b=P(-5, -4, 8, -18, -16, None, 3), s=at_b(-68, -6)), K(0.52, "in", b=P(3, -8, 22, 16, 26, None, -4), s=at_b(210, 4)), K(0.56, "snap", b=P(5, 6, -12, 12, 20, None, -6), s=at_b(232, 6)), K(0.66, "lin", b=P(4, 8, -12, 8, 14), s=at_b(226, 6)), K(0.80, "io", b=P(-2, -2, -6, -6, -6), s=at_b(60, 0)), END_],
        [ice(0.40, -200), cue("splash", 0.43, "floor", (-260, -10), size=260, way=[-0.6, -1]), ice(0.46, 60), ice(0.50, 200), cue("dust", 0.44, "floor", (160, 0), till=0.54, every=0.025, size=200, col="dfe8ee"), cue("splash", 0.55, "foe", (30, -30), size=280, way=[0.6, -1]), blood(0.555, -100, 210, (0.6, -0.7)), *thud(0.555, 300, 10, 11), cue("crown", 0.56, "foe", (0, 6), size=230)], impact=0.55, fx="crush", big=True, stand=True, **NO)
    s.move("Snap", "snap", 1.7, [K(0.16, "io", b=P(1, 5, -4, 6, 6)), K(0.34, "io", b=P(-9, -12, 24, 10, -10, None, 4), s=at_b(-20, -8)), K(0.43, "lin", b=P(-10, -13, 28, 11, -11, None, 4), s=at_b(-22, -8)), K(0.50, "in", b=P(4, 4, 24, -8, 12), s=at_b(66, 2)), K(0.535, "snap", b=P(6, 10, -14, -10, 14), s=at_b(74, 4)), K(0.60, "io", b=P(-3, -6, -12, 4, 4), s=at_b(60, -2)), K(0.68, "io", b=P(4, 8, -13, -4, 8), s=at_b(62, 2)), END_],
        [cue("drip", 0.30, "jaw", TEETH, till=0.48, every=0.04, n=2, size=40, wet="water"), cue("gust", 0.49, "foe", (60, -120), size=280, n=8), blood(0.53, -110, 190, (0.5, -0.7)), cue("sparks", 0.53, "jaw", TEETH, n=10), cue("shake", 0.53, size=9), blood(0.60, -110, 90, (0.6, -0.4)), blood(0.68, -110, 90, (-0.5, -0.4)), ice(0.535, 120, 8)], impact=0.53, fx="melee", stand=True, **NO)
    rock = [K(t, "io", b=P(a, -a * 0.6, 0, -a * 1.4, -a * 1.5, None, -a * 0.5), s=at_b(-4 * a, 4.0 * max(a, 0))) for t, a in ((0.18, 6), (0.32, -9), (0.45, 9), (0.57, -6))]
    s.move("Rock on the Edge", "rock", 2.3, rock + [K(0.66, "io", b=P(9, 15, -6, -14, 24, None, -2), s=at_b(-10, 46)), K(0.79, "lin", b=P(9, 15, -6, -14, 24, None, -2), s=at_b(-10, 46)), END_],
        [ice(0.18, 200), ice(0.32, -260), ice(0.45, 200, 16), ice(0.57, -260), cue("splash", 0.32, "floor", (-280, -10), size=240, way=[-0.4, -1]), cue("splash", 0.45, "floor", (240, -10), size=240, way=[0.4, -1]), cue("shake", 0.32, size=4), cue("shake", 0.45, size=6), cue("spikes", 0.62, "floor", (200, 0), size=160, n=7)], impact=0.60, fx="ward", top=0.10)
    return s.d


def leech_swarm():
    """The jar fell in the year of the fever and nobody has gone back for it. Rules: four of them stand up and look and the rest only turn over; they let go of the heap when they go. Fault to expect: four sticks."""
    s = Foe("leech_swarm", runs=False, floor_lift=False)
    L_ = ["leech_1", "leech_2", "leech_3", "leech_4"]; V = bones("leech_swarm"); at0 = {b: V[b]["pivot"] for b in L_}
    REST = dict(heap=0, jar=0, spill=0, crawler=0, **{b: 0 for b in L_}); O = {b: [0, 0] for b in L_ + ["crawler", "spill"]}
    look = lambda t, k=6: {b: round(k * math.sin(t * 20 + 1.6 * i), 1) for i, b in enumerate(L_)}
    END_ = K(0.985, "io", b=REST, s=O)
    def leap(hits, aim, dur, n=54):
        ks = []
        for i in range(1, n):
            t = 0.96 * i / n; b, S = dict(REST, **look(t)), {q: [0, 0] for q in O}; b["heap"] = round(1.5 * math.sin(t * 33), 1)
            for j, q in enumerate(L_):
                h = hits[j]; X, Y = at0[q][0] + aim[j][0], at0[q][1] - aim[j][1]
                if t < h - 0.20: pass
                elif t < h - 0.09: v = ease((t - h + 0.20) / 0.11); b[q] = round(-26 * v, 1); S[q] = [round(-8 * v, 1), round(10 * v, 1)]
                elif t < h: v = (t - h + 0.09) / 0.09; b[q] = round(-26 + 110 * v, 1); S[q] = [round(-8 + (X + 8) * v, 1), round(10 - (Y + 10) * v - 60 * math.sin(math.pi * v), 1)]
                elif t < 0.74: b[q] = round(84 + 10 * math.sin(t * 50 + j), 1); S[q] = [round(X, 1), round(-Y, 1)]
                else: v = ease((t - 0.74 - 0.01 * j) / 0.19); b[q] = round(84 * (1 - v), 1); S[q] = [round(X * (1 - v), 1), round(-Y * (1 - v) + (40 if v < 1 else 0) * math.sin(math.pi * v), 1)]
            ks.append(K(round(t, 3), "lin", b=b, s=S))
        return ks + [END_]
    AIM = [(190, 290), (200, 340), (205, 390), (185, 420)]
    hits = [0.36, 0.43, 0.50, 0.57]
    s.move("Latch On", "latch", 2.6, leap(hits, AIM, 2.6), [q for i, h in enumerate(hits) for q in (cue("splash", h - 0.09, "heap", (100, 380), size=60), cue("splash", h, "foe", (0, -150 + 36 * i), size=70), blood(h, -150 + 36 * i, 70, ((0.6 if i % 2 else -0.5), -0.4)), cue("shake", h, size=2.5))] + [blood(round(0.60 + 0.03 * i, 3), -140 + 30 * i, 40, (0.2, 1)) for i in range(4)], impact=0.36, hits=hits, fx="melee", stand=True, over=[0.28, 0.78], **NO)
    # only one of them; but the whole heap drinks
    beat = [K(round(0.44 + 0.05 * i, 3), "io", b=dict(REST, heap=(3 if i % 2 else -2), jar=(1.5 if i % 2 else -1), leech_1=(50 if i % 2 else 62), leech_2=(66 if i % 2 else 54), leech_3=(46 if i % 2 else 58), leech_4=(70 if i % 2 else 58), crawler=(6 if i % 2 else -6)), s=dict(O, crawler=[330, 0])) for i in range(6)]
    s.move("Drain", "drain", 2.4, [K(0.14, "io", b=dict(REST, leech_1=14, leech_2=12, leech_3=10, leech_4=16)), K(0.24, "io", b=dict(REST, leech_1=-10, leech_2=-8, leech_3=-10, leech_4=-12, crawler=6), s=dict(O, crawler=[90, 0])), K(0.32, "io", b=dict(REST, leech_1=-10, leech_2=-8, leech_3=-10, leech_4=-12, crawler=-6), s=dict(O, crawler=[200, 0])), K(0.40, "io", b=dict(REST, leech_1=56, leech_2=60, leech_3=50, leech_4=64, crawler=4), s=dict(O, crawler=[330, 0]))] + beat + [K(0.84, "io", b=dict(REST, crawler=4), s=dict(O, crawler=[120, 0])), END_],
        [cue("crown", round(0.20 + 0.06 * i, 3), "floor", (-60 + 60 * i, 4), size=60, wet="blood") for i in range(4)] + [blood(round(0.42 + 0.05 * i, 3), -30, 60, ((0.5 if i % 2 else -0.4), -0.5)) for i in range(6)] + [cue("light", 0.56, "heap", (100, 430), size=340, e="fire", hard=1.0, **{"for": 0.7}), cue("shake", 0.42, size=2.5, **{"for": 0.6})], impact=0.42, hits=[0.42, 0.52, 0.62], fx="melee", stand=True, **NO)
    return s.d


def fissure_worm():
    """It is warm at the bottom of the crack. Rules: the hole never moves; it comes out as a ram and goes in like a rope; the ring of teeth is its whole face and it points at you. Fault to expect: a tree in the wind."""
    SEG = [f"seg_{i}" for i in range(1, 9)] + ["head"]
    s = Foe("fissure_worm", runs=False, floor_lift=False, burrows=SEG)
    W = lambda *a: dict(zip(SEG, a)); REST, O, MAW = W(*[0] * 9), {"seg_1": [0, 0]}, (100, 180)
    at_b = lambda x, y: {"seg_1": [x, y]}
    ice = lambda t, n=14, k=1.1: cue("chips", t, "floor", (20, -20), n=n, hard=k, way=[0, -1])
    END_ = K(0.97, "io", b=REST, s=O)
    s.move("Burst from the Ice", "burst", 2.3, [K(0.12, "io", b=W(-3, -4, -5, -6, -7, -8, -10, -14, -18), s=at_b(0, 0)), K(0.32, "io", b=W(-3, -4, -5, -6, -7, -8, -10, -14, -18), s=at_b(0, 560)), K(0.42, "lin", b=W(-3, -4, -5, -6, -7, -8, -10, -14, -18), s=at_b(0, 560)), K(0.51, "lin", b=W(-4, -5, -6, -7, -7, -8, -10, -14, -18), s=at_b(0, -30)), K(0.57, "in", b=W(6, 9, 11, 12, 11, 8, 2, -6, -16), s=at_b(20, -6)), K(0.61, "snap", b=W(7, 11, 13, 14, 12, 8, 2, -4, -10), s=at_b(24, -2)), K(0.74, "lin", b=W(7, 10, 12, 13, 11, 8, 2, -4, -10), s=at_b(22, -2)), END_],
        [ice(0.24), cue("crown", 0.28, "floor", (20, 4), size=170), cue("dust", 0.34, "floor", (140, 0), till=0.46, every=0.03, size=120, col="dfe8ee"), cue("shake", 0.34, size=4, **{"for": 0.5}), ice(0.46, 26, 1.7), cue("steam", 0.46, "floor", (20, -40), till=0.60, every=0.03, size=170, way=[0, -1], go=180), cue("stamp", 0.465, "floor", (20, 0), size=300, n=12), cue("gust", 0.56, "foe", (40, -140), size=300, n=9), blood(0.60, -120, 200, (0.4, -0.8)), *thud(0.60, 260, 9, 10)], z=[[0.20, 0.50, {"00_crack": 13.5}]], hide=[[0.265, 0.455, ["@" + q for q in SEG]]], impact=0.595, fx="crush", big=True, stand=True, **NO)
    gnaw = [K(round(0.44 + 0.035 * i, 3), "lin", b=W(6, 8, 9, 9, 8, 5, 1, (-2 if i % 2 else -12), (10 if i % 2 else -26)), s=at_b(20 + (4 if i % 2 else -4), -4)) for i in range(8)]
    s.move("Gnaw", "gnaw", 2.2, [K(0.16, "io", b=W(-2, -2, -3, -3, -3, -3, -2, 4, 14)), K(0.32, "io", b=W(-5, -7, -8, -8, -7, -5, 0, 8, 18), s=at_b(-8, 10)), K(0.41, "in", b=W(6, 8, 9, 9, 8, 5, 1, -6, -16), s=at_b(18, -4))] + gnaw + [K(0.78, "io", b=W(-2, -3, -3, -3, -3, -2, 0, 4, 8)), END_],
        [cue("embers", 0.30, "head", MAW, till=0.42, every=0.04, n=2)] + [q for i in range(4) for q in (blood(round(0.44 + 0.07 * i, 3), -110, 100, ((0.6 if i % 2 else -0.5), -0.5)), cue("sparks", round(0.44 + 0.07 * i, 3), "foe", (0, -110), n=7), cue("shake", round(0.44 + 0.07 * i, 3), size=4))], impact=0.44, hits=[0.44, 0.51, 0.58, 0.65], fx="melee", stand=True, **NO)
    s.move("Burrow", "burrow", 2.2, [K(0.16, "io", b=W(-2, -3, -4, -4, -4, -4, -4, -4, -8), s=at_b(0, -14)), K(0.24, "io", b=W(-3, -4, -5, -6, -7, -8, -10, -14, -18), s=at_b(0, 0)), K(0.46, "io", b=W(-3, -4, -5, -6, -7, -8, -10, -14, -18), s=at_b(0, 560)), K(0.79, "lin", b=W(-3, -4, -5, -6, -7, -8, -10, -14, -18), s=at_b(0, 560)), END_],
        [ice(0.28), ice(0.38, 18), cue("crown", 0.38, "floor", (20, 4), size=230), cue("steam", 0.40, "floor", (20, -30), till=0.72, every=0.05, size=110, way=[0, -1], go=120), cue("stamp", 0.38, "floor", (20, 0), size=240, n=8), cue("shake", 0.38, size=5)], z=[[0.22, 0.90, {"00_crack": 13.5}]], hide=[[0.355, 0.865, ["@" + q for q in SEG]]], impact=0.42, fx="ward", top=0.14)
    return s.d


def pit_adder():
    """It was found in a kiln, and then it was found in an ice house. Rules: the coil does not leave its place; the neck is a spring; the strike is over before the coil has heard; the tongue is out in between. Fault to expect: a
    nodding toy."""
    s = Foe("pit_adder", runs=False, floor_lift=False)
    P = lambda a=0, b=0, c=0, h=0, j=0, co=0: dict(neck_1=a, neck_2=b, neck_3=c, head=h, jaw=j, coil=co)
    REST, FANG = P(), (104, 262)
    END_ = K(0.97, "io", b=REST, off=[0, 0], s={"neck_1": [0, 0]})
    s.move("The Bite Burns", "burns", 1.7, [K(0.14, "io", b=P(4, -6, 6, -4, -4)), K(0.30, "io", b=P(-20, 16, -26, 26, 6, -2), s={"neck_1": [-8, 8]}), K(0.44, "lin", b=P(-24, 20, -32, 32, 12, -2), s={"neck_1": [-10, 10]}), K(0.505, "in", b=P(36, 22, -4, -46, 34, 2), off=[70, 0], s={"neck_1": [26, -4]}), K(0.535, "snap", b=P(40, 24, -4, -44, -10, 2), off=[82, 0], s={"neck_1": [30, -4]}), K(0.64, "io", b=P(20, 8, -6, -12, -6), off=[40, 0], s={"neck_1": [12, 0]}), END_],
        [cue("embers", 0.28, "jaw", FANG, till=0.50, every=0.025, n=2, hard=0.5), cue("light", 0.34, "head", FANG, size=240, e="fire", hard=1.7, **{"for": 0.5}), blood(0.53, -80, 110, (0.4, -0.7)), cue("flame", 0.535, "foe", (0, -70), till=0.68, every=0.03, size=80), cue("light", 0.535, "foe", (0, -80), size=380, e="fire", hard=2.1, **{"for": 0.35}), cue("embers", 0.535, "foe", (0, -80), n=12), cue("shake", 0.53, size=4)], impact=0.53, fx="melee", stand=True, **NO)
    s.move("Then Freezes", "freezes", 2.0, [K(0.16, "io", b=P(-4, -8, -10, 10, -6)), K(0.34, "io", b=P(-6, -22, -30, -20, 20), s={"neck_1": [0, -6]}), K(0.44, "lin", b=P(-6, -24, -34, -24, 30), s={"neck_1": [0, -8]}), K(0.50, "snap", b=P(10, 20, 34, -18, 36), s={"neck_1": [10, 2]}), K(0.72, "lin", b=P(10, 19, 33, -18, 32), s={"neck_1": [10, 2]}), END_],
        [cue("cold", 0.26, "jaw", FANG, till=0.46, every=0.03, size=40, go=20), cue("drawn", 0.30, "jaw", FANG, size=90, n=8, hard=0.6), *[cue("cold", round(0.49 + 0.02 * i, 3), "jaw", FANG, size=60 + 9 * i, way=[1, 0.1], go=300) for i in range(7)], at(0.49, send("frost", "jaw", FANG, 0.10, hard=1.2, last=True)), cue("spikes", 0.595, "foe", size=130, n=7), cue("chips", 0.595, "foe", (0, -90), n=16, hard=1.0), cue("light", 0.595, "foe", (0, -90), size=460, e="frost", hard=2.1, **{"for": 0.4}), cue("shake", 0.595, size=5)], impact=0.595, fx="crush", stand=True, **NO)
    s.move("Coil", "coil", 1.9, [K(0.16, "io", b=P(-6, -10, -8, 4)), K(0.40, "io", b=P(26, 46, 30, -60, 0, 3), s={"neck_1": [-10, 20]}), K(0.50, "lin", b=P(28, 50, 32, -66, 0, 3), s={"neck_1": [-10, 22]}), K(0.79, "lin", b=P(28, 50, 32, -64, 4, 3), s={"neck_1": [-10, 22]}), END_],
        [cue("dust", 0.30, "floor", size=130), cue("dust", 0.42, "floor", size=150), cue("breath", 0.54, "jaw", FANG, till=0.72, every=0.05, size=34, way=[1, 0], go=60)], impact=0.44, fx="ward", top=0.14)
    return s.d


def rift_leviathan():
    """That is not a hole it comes out of; it is the hole. Rules: the tear stays; the neck comes on and on and there is always more; it drips stars; the gold teeth shut last. Fault to expect: a sea serpent."""
    SEG = [f"seg_{i}" for i in range(1, 9)] + ["head"]
    s = Foe("rift_leviathan", runs=False, floor_lift=False, burrows=SEG)
    W = lambda *a, j=0, c=0: dict(dict(zip(SEG, a)), jaw=j, coil_1=c, coil_2=-c * 0.7); REST, O = W(*[0] * 9), {"seg_1": [0, 0], "coil_1": [0, 0]}
    MAW, TEAR = (110, 190), (516, 420)
    at_b = lambda x, y, cx=0, cy=0: {"seg_1": [x, y], "coil_1": [cx, cy]}
    star = lambda t, n=10, on="seg_8", a=(290, 190), way=(0, 1): bits(t, on, a, "b9a6ff", n, 0.6, way)
    END_ = K(0.97, "io", b=REST, s=O, off=[0, 0])
    s.move("Lunge Through the Tear", "lunge", 2.1, [K(0.16, "io", b=W(0, 1, 1, 2, 3, 3, 4, 3, 2, j=-4, c=3)), K(0.34, "io", b=W(-1, -2, -2, -3, -6, -9, -12, -8, 14, j=10, c=-8), s=at_b(-26, 4, -10, 0)), K(0.43, "lin", b=W(-1, -2, -2, -3, -7, -10, -13, -8, 15, j=14, c=-9), s=at_b(-30, 4, -12, 0)), K(0.52, "in", b=W(0, 1, 1, 2, 8, 16, 24, -6, -30, j=28, c=8), s=at_b(44, -4, 44, 0)), K(0.555, "snap", b=W(0, 1, 1, 2, 9, 18, 27, -4, -26, j=-12, c=10), s=at_b(50, -4, 50, 0)), K(0.71, "lin", b=W(0, 1, 1, 2, 9, 17, 25, -4, -24, j=-11, c=9), s=at_b(46, -4, 46, 0)), END_],
        [cue("light", 0.34, "tear", TEAR, size=700, e="void", hard=1.8, **{"for": 0.7}), star(0.40), cue("gust", 0.50, "foe", (70, -140), size=340, n=12, hard=1.5), blood(0.55, -120, 210, (0.5, -0.7)), *thud(0.55, 280, 10, 11), cue("light", 0.55, "foe", (0, -110), size=480, e="void", hard=1.9, **{"for": 0.35}), star(0.56, 14)], impact=0.55, fx="crush", big=True, stand=True, **NO)
    rip = [K(round(0.50 + 0.03 * i, 3), "lin", b=W(-1, -2, -2, -2, -9, -16, -24, -18 + (3 if i % 2 else -3), -26 + (6 if i % 2 else -6), j=30, c=(10 if i % 2 else -6)), s=at_b(-10 + (4 if i % 2 else -4), 0, (8 if i % 2 else -8), 0)) for i in range(7)]
    s.move("Tear the Sky", "tear_", 2.5, [K(0.18, "io", b=W(0, 1, 1, 2, 4, 6, 9, 10, 12, j=-4, c=4)), K(0.40, "io", b=W(-1, -2, -2, -2, -5, -8, -11, -8, -14, j=12, c=-10), s=at_b(-10, 0)), K(0.47, "snap", b=W(-1, -2, -2, -2, -9, -16, -25, -20, -30, j=32, c=8), s=at_b(-14, 0))] + rip + [K(0.79, "io", b=W(-1, -1, -1, -1, -3, -5, -7, -6, -10, j=14, c=0)), END_],
        [cue("drawn", 0.30, "head", MAW, size=170, n=14, hard=0.9), cue("light", 0.46, "tear", TEAR, size=1300, e="void", hard=3.2, **{"for": 0.8}), cue("arc", 0.46, "tear", (516, 120), till=0.72, every=0.035, to=[516, 760], to_on="tear", w=2.4), at(0.49, send("gust", "head", MAW, 0.14, of="void", hard=2.0, last=True)), star(0.48, 24, "tear", TEAR, (1, 0.3)), cue("shake", 0.47, size=8, **{"for": 1.0}), cue("light", 0.63, "foe", (0, -110), size=600, e="void", hard=2.2, **{"for": 0.5})], impact=0.63, fx="burst", stand=True, big=True, top=0.16, **NO)
    s.move("Gold Teeth", "teeth", 1.9, [K(0.16, "io", b=W(0, 0, 0, 1, 2, 3, 4, 6, 4, j=16)), K(0.28, "snap", b=W(0, 0, 0, 1, 2, 3, 4, 6, 6, j=-8)), K(0.38, "io", b=W(0, -1, -1, -1, -3, -5, -7, 8, 16, j=20), s=at_b(-10, 0)), K(0.44, "lin", b=W(0, -1, -1, -1, -3, -5, -7, 9, 18, j=26), s=at_b(-12, 0)), K(0.51, "in", b=W(0, 1, 1, 1, 4, 8, 12, 22, -6, j=30), s=at_b(50, 0)), K(0.545, "snap", b=W(0, 1, 1, 1, 4, 9, 13, 26, 4, j=-14), s=at_b(56, 0)), K(0.70, "lin", b=W(0, 1, 1, 1, 4, 8, 12, 24, 4, j=-13), s=at_b(52, 0)), END_],
        [cue("sparks", 0.28, "jaw", MAW, n=12, hard=0.8), cue("light", 0.28, "jaw", MAW, size=300, e="fire", hard=1.6, **{"for": 0.3}), blood(0.54, -110, 170, (0.3, 0.9)), cue("sparks", 0.54, "foe", (0, -110), n=18), cue("light", 0.54, "foe", (0, -110), size=420, e="void", hard=1.9, **{"for": 0.35}), cue("shake", 0.54, size=7)], impact=0.54, fx="melee", stand=True, **NO)
    s.move("Coil Away", "away", 2.2, [K(0.16, "io", b=W(0, -1, -1, -1, -2, -3, -4, -6, -8, j=4, c=-4)), K(0.38, "io", b=W(1, 2, 2, 4, 8, 14, -24, 40, 40, j=-6, c=12), s=at_b(-90, 0, -16, 0)), K(0.50, "io", b=W(1, 2, 2, 4, 9, 16, -30, 46, 46, j=-8, c=14), s=at_b(-110, 0, -20, 0)), K(0.79, "lin", b=W(1, 2, 2, 4, 9, 16, -30, 46, 46, j=-8, c=12), s=at_b(-110, 0, -20, 0)), END_],
        [cue("light", 0.34, "tear", TEAR, size=900, e="void", hard=2.0, **{"for": 1.0}), star(0.30, 12), star(0.42, 12, "seg_5", (100, 500)), cue("fume", 0.34, "tear", (470, 420), till=0.60, every=0.03, size=150, way=[1, 0], go=90)], impact=0.42, fx="ward", top=0.12)
    return s.d


def walrus_brute():
    """Somebody gave it a cutlass, or left one. Rules: all of it arrives one after another: the chest, the neck, the jowls; it does not step, it heaves; the ground knows. Fault to expect: a seal that claps."""
    s = Foe("walrus_brute", runs=False, floor_lift=False, burrows=["body", "chest", "tail", "flipper_fn", "flipper_fn_2", "flipper_ff", "tusk_cutlass"])
    P = lambda c=0, n=0, h=0, tu=0, fl=0, fl2=0, t=0, b=0: dict(body=b, chest=c, neck=n, head=h, tusk_cutlass=tu, flipper_fn=fl, flipper_fn_2=fl2, flipper_ff=fl * 0.8, tail=t)
    REST, EDGE, O = P(), (140, 420), {"body": [0, 0]}
    at_b = lambda x, y: {"body": [x, y]}
    END_ = K(0.97, "io", b=REST, s=O, off=[0, 0])
    s.move("Wall of Blubber", "wall", 2.2, [K(0.16, "io", b=P(4, 5, 6, 0, -6), s=at_b(0, 8)), K(0.34, "io", b=P(-9, -7, -10, 0, 14, 8, 6), s=at_b(20, -12)), K(0.42, "in", b=P(16, 13, 10, 0, -26, 4, -12), s=at_b(60, 16)), K(0.48, "out", b=P(12, 9, 14, 0, -20, 2, -8), s=at_b(58, 9)), K(0.55, "io", b=P(15, 12, 12, 0, -24, 2, -10), s=at_b(60, 13)), K(0.79, "lin", b=P(14, 11, 13, 0, -23, 2, -9), s=at_b(59, 11)), END_],
        [cue("stamp", 0.42, "floor", (60, 0), size=420, n=14), cue("dust", 0.42, "floor", (100, 0), size=320), cue("shake", 0.42, size=8), cue("breath", 0.50, "head", (80, 260), size=120, way=[1, 0.2], go=120), cue("chips", 0.42, "floor", (160, -8), n=14, hard=0.9, way=[0, -1])], impact=0.44, fx="ward", top=0.14)
    s.move("Cutlass Tusk", "tusk", 1.9, [K(0.16, "io", b=P(3, 4, 6, 4)), K(0.34, "io", b=P(-5, -12, -22, 10, 6), s=at_b(-10, 0)), K(0.44, "lin", b=P(-5, -13, -25, 12, 6), s=at_b(-12, 0)), K(0.52, "in", b=P(7, 12, 14, -40, -8, 0, 4), s=at_b(50, 2)), K(0.565, "out", b=P(9, 15, 20, -58, -10, 0, 4), s=at_b(56, 4)), K(0.72, "lin", b=P(8, 14, 18, -54, -9, 0, 3), s=at_b(52, 4)), END_],
        [cue("light", 0.44, "tusk_cutlass", EDGE, size=220, e="frost", hard=1.3, **{"for": 0.3}), cue("gust", 0.50, "foe", (40, -140), size=260, n=7, way=[0.3, 1]), blood(0.535, -130, 190, (0.5, 0.9)), blood(0.55, -90, 150, (0.6, 0.7)), cue("sparks", 0.56, "foe", (0, -20), n=12), cue("shake", 0.535, size=8)], impact=0.535, fx="melee", stand=True, big=True, **NO)
    # up, all of it that will come, and then it lets go
    s.move("Belly Crush", "drop", 2.2, [K(0.16, "io", b=P(5, 6, 4, 0, -8, 0, -4), s=at_b(-10, 8)), K(0.36, "io", b=P(-19, -14, -8, -6, 34, 20, 14, -6), s=at_b(30, -30)), K(0.45, "lin", b=P(-21, -15, -8, -6, 38, 24, 16, -7), s=at_b(44, -36)), K(0.53, "in", b=P(16, -6, -16, 6, -36, -14, -22, 6), s=at_b(170, 14)), K(0.57, "out", b=P(12, -2, -8, 8, -30, -10, -14, 4), s=at_b(176, 6)), K(0.63, "io", b=P(14, -4, -12, 6, -33, -12, -18, 5), s=at_b(174, 11)), K(0.74, "lin", b=P(13, -3, -11, 6, -32, -11, -17, 5), s=at_b(172, 10)), END_],
        [cue("gust", 0.51, "foe", (40, -200), size=340, n=10, hard=1.4, way=[0, 1]), *thud(0.535, 440, 14, 16), cue("stamp", 0.535, "foe", (0, 0), size=520, n=20, hard=1.5), cue("chips", 0.535, "foe", (40, -10), n=22, hard=1.4, way=[0.2, -1]), cue("dust", 0.55, "foe", size=380), blood(0.54, -40, 120, (0.8, -0.3)), cue("shake", 0.535, size=14, **{"for": 0.6})], impact=0.535, fx="crush", big=True, stand=True, **NO)
    return s.d


def crypt_rats():
    """They found a coffin and a candle and they have made themselves a house. Rules: the one with the candle does not go; the others take turns; a tail says it first. Fault to expect: five rats in step."""
    s = Foe("crypt_rats", runs=False, floor_lift=False)
    R = (1, 2, 3, 4, 5); REST = dict(box=0, candle=0, **{f"rat_{i}{p}": 0 for i in R for p in ("", "_head", "_tail")}); O = {f"rat_{i}": [0, 0] for i in R}
    def P(t, k=1.0, **more):      # all of them, each at its own; then what this one does
        q = dict(box=0, candle=0)
        for i in R: q.update({f"rat_{i}": round(1.5 * k * math.sin(t * 30 + 2.1 * i), 1), f"rat_{i}_head": round(7 * k * math.sin(t * 24 + 1.3 * i), 1), f"rat_{i}_tail": round((4 if i > 3 else 12) * k * math.sin(t * 19 + 1.9 * i), 1)})
        return dict(q, **more)
    chat = lambda t, on, a: cue("sparks", t, on, a, n=2, hard=0.2)
    END_ = K(0.97, "io", b=REST, s=O)
    s.move("Nip and Bite", "nip", 2.1, [K(0.14, "io", b=P(.14, 1.2)), K(0.28, "io", b=P(.28, 1, rat_2=-10, rat_2_head=-16, rat_2_tail=30, rat_4_head=-14), s=dict(O, rat_2=[-16, 6])), K(0.34, "lin", b=P(.34, 1, rat_2=-12, rat_2_head=-18, rat_2_tail=34, rat_4_head=-16), s=dict(O, rat_2=[-18, 7])), K(0.43, "lin", b=P(.43, 1, rat_2=8, rat_2_head=-20, rat_2_tail=-14, rat_4=-6, rat_4_head=-20), s=dict(O, rat_2=[200, -18], rat_4=[10, 0])), K(0.475, "in", b=P(.475, 1, rat_2=4, rat_2_head=14, rat_2_tail=78, rat_4=-4, rat_4_head=-24), s=dict(O, rat_2=[300, 96], rat_4=[6, 0])), K(0.56, "in", b=P(.56, 1, rat_2=0, rat_2_head=-14, rat_2_tail=82, rat_4=2, rat_4_head=-16, rat_4_tail=-6), s=dict(O, rat_2=[304, 96], rat_4=[6, 0])), K(0.60, "snap", b=P(.6, 1, rat_2=2, rat_2_head=12, rat_2_tail=76, rat_4=4, rat_4_head=14), s=dict(O, rat_2=[300, 96], rat_4=[4, 0])), K(0.74, "io", b=P(.74, 1, rat_2=-10, rat_2_head=-6, rat_2_tail=30), s=dict(O, rat_2=[150, 40], rat_4=[2, 0])), K(0.86, "io", b=P(.86, 1), s=dict(O, rat_2=[0, 0], rat_4=[0, 0])), END_],
        [chat(0.20, "rat_2_head", (190, 320)), cue("dust", 0.36, "box", (200, 360), size=80), blood(0.475, -110, 90, (0.5, -0.5)), cue("shake", 0.475, size=3), blood(0.60, -30, 90, (-0.5, -0.6)), cue("dust", 0.58, "foe", size=80), cue("shake", 0.60, size=3)], impact=0.475, hits=[0.475, 0.60], fx="melee", stand=True, over=[0.38, 0.82], **NO)
    saw = [K(round(0.46 + 0.035 * i, 3), "lin", b=P(.46 + .03 * i, 0.5, rat_4=(5 if i % 2 else -2), rat_4_head=(28 if i % 2 else -20), rat_2=(4 if i % 2 else 0), rat_2_head=(-16 if i % 2 else 22), rat_2_tail=(74 if i % 2 else 80)), s=dict(O, rat_4=[212 + (5 if i % 2 else -3), 0], rat_2=[330 + (-4 if i % 2 else 4), 98])) for i in range(9)]      # (the grey one is half a rat behind the box: it stays in it)
    s.move("Gnaw", "gnaw", 2.3, [K(0.14, "io", b=P(.14, 1.2, rat_4_tail=24)), K(0.26, "io", b=P(.26, 1, rat_4=-5, rat_4_head=-12, rat_2=-10, rat_2_head=-12), s=dict(O, rat_4=[-16, 4], rat_2=[-16, 6])), K(0.34, "io", b=P(.34, 1, rat_4=3, rat_4_head=-8, rat_2=8, rat_2_head=-16), s=dict(O, rat_4=[130, 0], rat_2=[190, -8])), K(0.43, "io", b=P(.43, 1, rat_4=2, rat_4_head=12, rat_2=4, rat_2_head=10, rat_2_tail=76), s=dict(O, rat_4=[212, 0], rat_2=[330, 98]))] + saw + [K(0.87, "io", b=P(.87, 1), s=dict(O, rat_4=[50, 0], rat_2=[110, 30])), END_],
        [cue("dust", 0.34, "floor", (60, 0), size=90), cue("dust", 0.40, "floor", (150, 0), size=80)] + [q for i in range(5) for q in (blood(round(0.45 + 0.055 * i, 3), -24 - 8 * (i % 2), 60, ((0.5 if i % 2 else -0.5), -0.6)), cue("shake", round(0.45 + 0.055 * i, 3), size=2))], impact=0.45, hits=[0.45, 0.56, 0.67], fx="melee", stand=True, over=[0.38, 0.82], **NO)
    return s.d


def undercroft_bats():
    """Six, and one of them is the other five's mother. Rules: every bat beats its own wings in its own time and harder as it climbs; they go round the same way; the big one goes last. Fault to expect: a mobile."""
    s = Foe("undercroft_bats", runs=False)
    R = (1, 2, 3, 4, 5, 6); V = bones("undercroft_bats"); H = {i: V[f"bat_{i}"]["pivot"] for i in R}; HZ = {1: 3.2, 2: 4.3, 3: 4.8, 4: 4.5, 5: 5.1, 6: 4.1}
    REST = {f"bat_{i}{p}": 0 for i in R for p in ("", "_wing_n", "_wing_f")}; O = {f"bat_{i}": [0, 0] for i in R}; END_ = K(0.985, "io", b=REST, s=O)
    def frame(t, dur, go, turn, hard):
        b, S = {}, {}
        for i in R:
            a = math.sin(2 * math.pi * (HZ[i] * t * dur + 0.31 * i)); k = hard.get(i, 1.0); w = 24 * a * k; x, y = go.get(i, (0, 0))
            b[f"bat_{i}"] = round(turn.get(i, 0), 1); b[f"bat_{i}_wing_n"] = round(w, 1); b[f"bat_{i}_wing_f"] = round(-w, 1); S[f"bat_{i}"] = [round(x, 1), round(y - 6 * a * k, 1)]
        return K(round(t, 3), "lin", b=b, s=S)
    dur, ks = 2.8, []; order = [4, 5, 2, 3, 6, 1]
    for n in range(1, 74):
        t = 0.96 * n / 74; go, turn, hard = {}, {}, {}
        for j, i in enumerate(order):      # out low, across all of them, back high
            v = min(1.0, max(0.0, (t - 0.18 - 0.03 * j) / 0.56)); th = v * 2 * math.pi; r = 1 - math.cos(th)
            X = 300 * r / 2 + 60 * math.sin(th); Y = -(H[i][1] - 250) * (r / 2) * 0.9 + 74 * math.sin(th)
            go[i] = (X + (46 if j % 2 else -20) * r / 2, Y + 24 * (j - 2.5) * r / 2); turn[i] = 20 * math.sin(th) - 12 * (r / 2); hard[i] = 1.0 + 0.3 * (1 if v > 0.5 else -0.5) * (1 if 0 < v < 1 else 0)
        ks.append(frame(t, dur, go, turn, hard))
    s.move("Swirl Past", "swirl", dur, ks + [END_],
        [cue("gust", round(0.40 + 0.05 * i, 3), "foe", (30 - 20 * i, -130), size=170, n=4) for i in range(5)] + [blood(round(0.42 + 0.045 * i, 3), -90 - 20 * (i % 3), 60, ((0.7 if i % 2 else -0.5), -0.3)) for i in range(5)] + [cue("shake", 0.42, size=3, **{"for": 0.5})], impact=0.46, fx="melee", stand=True, over=[0.32, 0.80], **NO)
    dur, ks = 1.9, []
    for n in range(1, 50):
        t = 0.96 * n / 50; h = 0.50; X, Y = H[1][0] + 130, 270 - H[1][1]
        if t < 0.24: p, a, k = (0, 0), 0, 1.0
        elif t < 0.42: v = ease((t - 0.24) / 0.18); p, a, k = (-34 * v, -66 * v), -16 * v, 1.3
        elif t < h: v = ((t - 0.42) / 0.08) ** 1.5; p, a, k = (-34 + (X + 34) * v, -66 + (Y + 66) * v), -16 + 50 * v, 0.2
        elif t < 0.58: p, a, k = (X + 4 * math.sin(t * 90), Y), 26, 1.4
        else: v = ease((t - 0.58) / 0.34); p, a, k = (X * (1 - v), Y * (1 - v) - 90 * math.sin(math.pi * v)), 26 * (1 - v) - 14 * math.sin(math.pi * v), 1.3
        ks.append(frame(t, dur, {1: p}, {1: a}, {1: k}))
    s.move("Nip", "nip", dur, ks + [END_], [cue("gust", 0.44, "bat_1", (170, 250), size=150, n=5), blood(0.50, -130, 120, (0.3, -0.6)), blood(0.545, -126, 60, (-0.4, 0.4)), cue("shake", 0.50, size=4)], impact=0.50, fx="pierce", stand=True, over=[0.43, 0.68], **NO)
    return s.d


def scorched_doves():
    """They were sent out and they came back, like this. Rules: each comes down on its own line, burning; they carry what they were given and let it fall; nobody reads it. Fault to expect: a sheet of birds. (Each is one
    drawing: no wing of it beats by itself. Waits for its wings to be cut.)"""
    s = Foe("scorched_doves", runs=False)
    D = [f"dove_{i}" for i in range(1, 9)]; V = bones("scorched_doves"); H = {b: V[b]["pivot"] for b in D}
    flap = lambda b, t, k=10: k * math.sin(t * 66 + 2.0 * D.index(b))
    order = sorted(D, key=lambda b: -H[b][1]); hits = {b: 0.34 + 0.042 * i for i, b in enumerate(order)}
    s.move("The Flock Dives", "dive", 2.8, swoop(D, hits, lambda b: (H[b][0] + 200, 260 + 26 * (D.index(b) % 4) - H[b][1]), 2.8, flap, over=110.0),
        [q for i, b in enumerate(order) for q in ((blood(hits[b], -70 - 24 * (i % 4), 56, ((0.7 if i % 2 else -0.5), -0.4)) if i % 2 else cue("arc", hits[b], "foe", (-26, -150), to=[24, -40], to_on="foe", w=1.4, **{"for": 0.14})), cue("embers", hits[b], "foe", (0, -90), n=5, hard=0.6), bits(hits[b], "foe", (0, -110), "4a4452", 3, 0.5, (0.2, -0.5)))] + [cue("light", 0.48, "foe", (0, -100), size=420, e="lightning", hard=2.0, **{"for": 0.3}), cue("light", 0.60, "foe", (0, -100), size=420, e="void", hard=1.8, **{"for": 0.3}), cue("shake", 0.36, size=4, **{"for": 0.7})], impact=0.40, hits=[0.34, 0.44, 0.54, 0.63], fx="melee", stand=True, over=[0.26, 0.80], **NO)
    ks = []
    for n in range(1, 64):      # they go over, high, all the way, and something white comes down
        t = 0.96 * n / 64; b, S = {}, {}
        for j, q in enumerate(D):
            v = ease((t - 0.14 - 0.02 * j) / 0.34) * (1 - ease((t - 0.64 - 0.01 * j) / 0.28)); S[q] = [round((250 - 18 * j) * v, 1), round(-(H[q][1] - 110 - 9 * j) * 0.55 * v + 10 * math.sin(t * 20 + j) * v, 1)]; b[q] = round(flap(q, t) - 8 * v, 1)
        ks.append(K(round(t, 3), "lin", b=b, s=S))
    s.move("Bad Messages", "messages", 2.8, ks + [K(0.985, "io", b={q: 0 for q in D}, s={q: [0, 0] for q in D})],
        [bits(round(0.40 + 0.035 * i, 3), "foe", (40 - 14 * i, -260), "d9cfae", 4, 0.5, (0, 1)) for i in range(8)] + [cue("embers", 0.44, "foe", (0, -230), till=0.66, every=0.04, n=3, hard=0.4), cue("light", 0.60, "foe", (0, -110), size=460, e="void", hard=1.7, **{"for": 0.6})], impact=0.60, fx="hex_all", stand=True, over=[0.30, 0.84], **NO)
    return s.d


def bronze_automaton():
    """It has one fist that works and a spring behind it. Rules: the key goes round whenever anything else does; the arm is a gun: it loads, and it goes off; then it stands, because it has to. Fault to expect: a man in
    armour who boxes."""
    s = Foe("bronze_automaton")
    def P(t, h, key=0, arm=0, fa=0, f=None, **k):
        q = dict(B(t, h), key=key, upperarm_n=arm, forearm_n=fa, hand_n=0, **k); return s.to(q, "f", f) if f else q
    REST, FIST, CORE = dict(P(0, 0), upperarm_f=0, forearm_f=0, hand_f=0), (70, 250), (220, 320)
    O = {"forearm_n": [0, 0], "piston_n": [0, 0]}; out = lambda x: {"forearm_n": [x, 0], "piston_n": [-x * 0.5, 0]}
    END_ = K(0.96, "io", b=REST, pel=[0, 0], lean=0, s=O)
    tick = lambda t: [cue("sparks", t, "key", (360, 230), n=3, hard=0.3), cue("shake", t, size=1)]
    load = [k for i, t in enumerate((0.14, 0.24, 0.34)) for k in (K(t - 0.04, "lin", b=P(-3 * i, 2, 90 * i, 6 * i), pel=[-5 * i, 3], s=out(-14 * i)), K(t, "snap", b=P(-3 * (i + 1), 2, 90 * (i + 1), 6 * (i + 1)), pel=[-5 * (i + 1), 4], s=out(-14 * (i + 1))))]
    s.move("Piston Punch", "punch", 1.9, load + [K(0.45, "lin", b=P(-10, 2, 270, 19), pel=[-17, 5], s=out(-46)), K(0.50, "snap", b=P(8, -4, 120, 6, -4), pel=[18, 8], lean=3, s=out(66)), K(0.54, "lin", b=P(11, -4, 60, 8, -5), pel=[21, 9], lean=3, s=out(74)), K(0.68, "lin", b=P(10, -3, 0, 7, -5), pel=[19, 9], lean=3, s=out(66)), K(0.78, "snap", b=P(4, 0, 0, 2), pel=[6, 4], s=out(10)), END_],
        [q for t in (0.14, 0.24, 0.34) for q in tick(t)] + [cue("steam", 0.34, "torso", (190, 250), till=0.48, every=0.04, size=60, way=[-0.4, -1], go=70), cue("steam", 0.50, "forearm_n", (190, 250), size=170, way=[-1, -0.3], go=200), cue("gust", 0.50, "foe", (40, -120), size=230, n=7, hard=1.3), *thud(0.525, 240, 9, 10), cue("sparks", 0.525, "foe", (0, -120), n=20, hard=1.2), cue("steam", 0.78, "forearm_n", (190, 250), size=100, way=[-0.6, -1], go=90)], impact=0.52, fx="crush", big=True, edge={"bone": "hand_n", "at": list(FIST)})
    hum = [K(round(0.28 + 0.03 * i, 3), "lin", b=P(6 + (1 if i % 2 else -1), 8, 60 * i, 20, 26, (210, 400)), pel=[(2 if i % 2 else -2), 8]) for i in range(8)]
    s.move("Discharge the Core", "core", 2.3, [K(0.16, "io", b=P(5, 7, 30, 10, 12, (200, 380)), pel=[0, 6])] + hum + [K(0.535, "snap", b=P(-17, -14, 640, 52, 20, (70, 420)), pel=[-4, 0]), K(0.76, "lin", b=P(-16, -13, 660, 50, 20, (72, 420)), pel=[-4, 0]), END_],
        [cue("arc", 0.26, "torso", CORE, till=0.53, every=0.03, to=[300, 180], to_on="torso", w=1.4), cue("light", 0.28, "torso", CORE, size=420, e="lightning", hard=1.6, **{"for": 0.6}), cue("light", 0.53, "torso", CORE, size=1300, e="lightning", hard=3.8, **{"for": 0.4}), at(0.53, send("lightning", "torso", CORE, 0.07, hard=1.9, last=True)), at(0.56, send("lightning", "torso", CORE, 0.06, hard=1.4, last=True)), cue("arc", 0.58, "foe", (-50, -200), till=0.70, every=0.03, to=[50, -40], to_on="foe", w=2.0), cue("sparks", 0.60, "foe", (0, -100), n=24, hard=1.3), cue("steam", 0.56, "torso", CORE, till=0.72, every=0.04, size=110, way=[0, -1], go=120), cue("shake", 0.535, size=9, **{"for": 0.5})], impact=0.605, fx="burst", big=True, stand=True, top=0.16, **NO)
    s.move("Wound Down", "down", 2.4, [K(0.14, "snap", b=P(3, 4, -40, 6, 4), pel=[0, 3]), K(0.20, "lin", b=P(3, 4, -40, 6, 4), pel=[0, 3]), K(0.28, "snap", b=P(8, 9, -90, 20, 14, (180, 400)), pel=[2, 9]), K(0.36, "lin", b=P(8, 9, -90, 20, 14, (180, 400)), pel=[2, 9]), K(0.46, "in", b=P(18, 16, -110, 54, 24, (196, 430)), pel=[4, 20]), K(0.52, "out", b=P(16, 14, -110, 48, 20, (194, 424)), pel=[4, 17]), K(0.79, "lin", b=P(17, 15, -112, 50, 21, (195, 426)), pel=[4, 18]), END_],
        [q for t in (0.14, 0.28, 0.46) for q in tick(t)] + [cue("steam", 0.48, "torso", CORE, till=0.72, every=0.06, size=90, way=[0, -1], go=70), cue("dust", 0.46, "floor", size=170)], impact=0.46, fx="ward", top=0.10)
    return s.d


def talos_sentinel():
    """It walked round the island three times a day until there was nobody to walk for. Rules: what is in its heel is its life and it knows where that is; the shield first, then the spear, then the foot; it does not turn
    its head to look. Fault to expect: a soldier, large."""
    s = Foe("talos_sentinel", dyn={"cape": {"g": 0.3, "max": 9.0}, "kilt": {"g": 0.3, "max": 7.0}, "crest": {"g": 0.1, "max": 3.0}})
    def P(t, h, n=(324, 443), way=-7, f=(139, 352), sh=0, **k):
        q = s.to(s.to(dict(B(t, h), **k), "f", f), "n", n, "spear", way); q["shield"] = sh; return q
    REST, TIP, HEEL = dict(B(), shield=0, upperarm_n=0, forearm_n=0, hand_n=0, upperarm_f=0, forearm_f=0, hand_f=0, spear=0), (30, 410), (530, 790)
    END_ = K(0.96, "io", b=REST, pel=[0, 0], lean=0)
    ring = lambda t, k=5: [cue("sparks", t, "shield", (110, 360), n=10, hard=0.8), cue("shake", t, size=k)]
    s.move("Round Shield", "round", 2.0, [K(0.16, "io", b=P(-4, 2, (330, 430), -12, (160, 362)), pel=[-6, 4]), K(0.32, "io", b=P(-8, 0, (360, 420), -20, (160, 350), 4), pel=[-12, 2]), K(0.41, "in", b=P(10, 12, (380, 470), -4, (92, 432), -3), pel=[12, 24], lean=2), K(0.47, "out", b=P(9, 11, (380, 466), -4, (96, 426), -2), pel=[11, 20], lean=2), K(0.79, "lin", b=P(9, 12, (380, 467), -4, (95, 427), -2), pel=[11, 21], lean=2), END_],
        ring(0.41, 6) + [cue("stamp", 0.41, "floor", (110, 0), size=260, n=8), cue("dust", 0.41, "floor", (110, 0), size=190), cue("light", 0.43, "shield", (110, 360), size=340, e="fire", hard=1.2, **{"for": 0.5})], impact=0.42, fx="ward", top=0.16)
    s.move("Spear Thrust", "thrust", 1.9, [K(0.16, "io", b=P(4, 4, (330, 460), -6, (150, 356)), pel=[2, 10]), K(0.34, "io", b=P(-10, 2, (440, 380), -2, (128, 346), 4), pel=[-20, 8], lean=-2), K(0.44, "lin", b=P(-11, 2, (446, 378), -2, (126, 346), 4), pel=[-22, 8], lean=-2), K(0.515, "in", b=P(14, -6, (214, 372), 0, (170, 420), -4), pel=[36, 20], lean=5), K(0.55, "out", b=P(16, -6, (190, 372), 1, (172, 426), -4), pel=[40, 22], lean=5), K(0.69, "lin", b=P(14, -5, (206, 374), 0, (170, 420), -3), pel=[34, 19], lean=4), END_],
        [cue("gust", 0.50, "foe", (70, -130), size=250, n=7, way=[1, 0]), blood(0.535, -120, 190, (0.9, -0.1)), cue("sparks", 0.535, "foe", (0, -120), n=14), cue("stamp", 0.52, "floor", (130, 0), size=200, n=6), cue("shake", 0.535, size=8)], impact=0.53, fx="pierce", edge={"bone": "spear", "at": list(TIP)}, big=True)
    s.move("Stomp", "stomp", 2.0, [K(0.16, "io", b=P(5, 4, (330, 460), -8), pel=[14, 8]), K(0.34, "io", b=P(-9, -4, (350, 400), -14, (120, 340), 3, thigh_f=-44, shin_f=52, foot_f=-8), pel=[-8, -2], lean=-2), K(0.44, "lin", b=P(-10, -4, (352, 396), -15, (118, 338), 3, thigh_f=-48, shin_f=56, foot_f=-8), pel=[-9, -2], lean=-2), K(0.515, "in", b=P(30, 0, (396, 400), -34, (150, 520), -14, thigh_f=0, shin_f=0, foot_f=0), pel=[16, 24], lean=2), K(0.56, "out", b=P(29, 0, (396, 396), -34, (152, 514), -14, thigh_f=0, shin_f=0, foot_f=0), pel=[15, 20], lean=2), K(0.72, "lin", b=P(29, 0, (396, 397), -34, (152, 515), -14, thigh_f=0, shin_f=0, foot_f=0), pel=[15, 21], lean=2), END_],
        [cue("stamp", 0.515, "floor", (150, 0), size=620, n=22, hard=1.5), cue("dust", 0.515, "floor", (150, 0), size=360), cue("shards", 0.515, "floor", (150, -10), n=20, col="6b6253", hard=1.4, way=[0.3, -1]), at(0.52, send("along", "floor", (190, 0), 0.10, of="dust", hard=1.8)), cue("shake", 0.515, size=15, **{"for": 0.6}), cue("stamp", 0.62, "foe", (0, 0), size=260, n=9), cue("dust", 0.62, "foe", size=220)], impact=0.62, fx="quake", big=True, stand=True, top=0.16, lift=["thigh_f"], **NO)
    # he opens the heel a little himself
    s.move("Ichor Spray", "ichor", 2.0, [K(0.16, "io", b=P(4, 8, (340, 470), 2), pel=[-6, 10]), K(0.36, "io", b=P(-8, 6, (420, 560), 46, (140, 362), 2, thigh_n=26, shin_n=-34), pel=[-14, 12]), K(0.44, "lin", b=P(-8, 6, (424, 566), 48, (140, 362), 2, thigh_n=28, shin_n=-36), pel=[-15, 12]), K(0.515, "in", b=P(-16, -8, (380, 440), -6, (100, 352), 4, thigh_n=-52, shin_n=10), pel=[10, 4], lean=-3), K(0.56, "out", b=P(-17, -8, (384, 436), -8, (98, 352), 4, thigh_n=-58, shin_n=8), pel=[12, 3], lean=-3), K(0.70, "lin", b=P(-16, -7, (384, 438), -8, (99, 352), 4, thigh_n=-52, shin_n=10), pel=[10, 4], lean=-3), END_],
        [cue("embers", 0.24, "ichor", HEEL, till=0.56, every=0.025, n=3), cue("light", 0.36, "ichor", HEEL, size=360, e="fire", hard=1.9, **{"for": 0.7}), at(0.52, send("fire", "ichor", HEEL, 0.14, hard=1.4, high=80.0, last=True)), *[cue("splash", round(0.52 + 0.015 * i, 3), "ichor", HEEL, size=130, way=[1, -0.7], wet="bronze") for i in range(4)], cue("flame", 0.66, "foe", (0, -30), till=0.77, every=0.025, size=120), cue("light", 0.66, "foe", (0, -90), size=520, e="fire", hard=2.4, **{"for": 0.45}), cue("crown", 0.66, "foe", (0, 6), size=170, wet="bronze"), cue("shake", 0.66, size=6)], impact=0.66, fx="fire", stand=True, lift=["thigh_n"], **NO)
    s.move("Plug the Vein", "plug", 2.3, [K(0.18, "io", b=P(6, 10, (340, 470), 0, (150, 380)), pel=[-2, 14]), K(0.40, "io", b=P(24, 16, (430, 620), 30, (118, 500), -4), pel=[-10, 54]), K(0.48, "in", b=P(27, 17, (448, 650), 34, (116, 512), -4), pel=[-10, 62]), K(0.79, "lin", b=P(27, 17, (446, 648), 34, (116, 512), -4), pel=[-10, 62]), END_],
        [cue("embers", 0.24, "ichor", HEEL, till=0.48, every=0.04, n=3), cue("steam", 0.48, "ichor", HEEL, till=0.66, every=0.04, size=120, way=[0, -1], go=90), cue("sparks", 0.48, "ichor", HEEL, n=14, hard=0.8), cue("light", 0.50, "torso", (300, 360), size=460, e="fire", hard=1.3, **{"for": 0.7}), cue("shake", 0.48, size=5)], impact=0.50, fx="ward", top=0.16)
    return s.d


def rime_colossus():
    """Wound up once a year, and it is the year. Rules: the key at its back turns and then the rest of it; ice comes off it at every stop; the scroll is a law and it is not put down. Fault to expect: a snowman."""
    s = Foe("rime_colossus")
    def P(t, h, n=(326, 496), f=(72, 354), key=0, **k): return dict(s.to(s.to(B(t, h, **k), "n", n), "f", f), key=key)
    REST = dict(B(), key=0, scroll=0, skirt=0, **ZERO)
    END_ = K(0.96, "io", b=REST, pel=[0, 0], lean=0)
    ice = lambda t, n=10, on="torso", a=(300, 300), k=0.8: cue("chips", t, on, a, n=n, hard=k, way=[0, 1])
    grind = lambda t: [cue("sparks", t, "key", (460, 290), n=4, hard=0.3), ice(t, 6), cue("shake", t, size=1.5)]
    s.move("Crushing Fist", "fist", 2.0, [K(0.16, "snap", b=P(4, 4, (340, 470), (80, 360), 60), pel=[0, 8]), K(0.22, "lin", b=P(4, 4, (340, 470), (80, 360), 60), pel=[0, 8]), K(0.28, "io", b=P(-5, 3, (452, 380), (90, 390), 130), pel=[-8, 5], lean=-1), K(0.37, "io", b=P(-10, 2, (486, 170), (96, 400), 200), pel=[-14, 4], lean=-3), K(0.45, "lin", b=P(-11, 2, (488, 150), (96, 402), 220), pel=[-15, 4], lean=-3), K(0.53, "heave", b=P(14, 0, (150, 420), (60, 430), 260), pel=[18, 20], lean=4), K(0.58, "out", b=P(17, 4, (150, 500), (64, 450), 270), pel=[20, 26], lean=4), K(0.73, "lin", b=P(16, 4, (152, 498), (64, 448), 270), pel=[19, 25], lean=4), K(0.85, "io", b=P(4, 2, (262, 540), (72, 380), 300), pel=[5, 8], lean=1), END_],
        [*grind(0.16), ice(0.36, 12), cue("gust", 0.51, "foe", (50, -180), size=300, n=8, way=[0.2, 1]), *thud(0.535, 330, 12, 13), cue("chips", 0.535, "foe", (0, -100), n=26, hard=1.5), cue("spikes", 0.54, "foe", size=110, n=5), cue("cold", 0.55, "foe", (0, -60), size=190)], impact=0.53, fx="crush", big=True, edge={"bone": "hand_n", "at": [330, 560]})
    s.move("Freezing Grip", "grip", 2.1, [K(0.16, "snap", b=P(-3, 0, (320, 480), (90, 340), 40), pel=[-4, 2]), K(0.34, "io", b=P(-8, 0, (290, 380), (104, 330), 120), pel=[-12, 2], lean=-2), K(0.43, "lin", b=P(-8, 0, (286, 376), (104, 330), 130), pel=[-13, 2], lean=-2), K(0.52, "in", b=P(13, -4, (96, 330), (70, 420), 170), pel=[24, 12], lean=4), K(0.56, "snap", b=P(11, -6, (110, 290), (74, 414), 180), pel=[22, 8], lean=3), K(0.74, "lin", b=P(10, -8, (114, 272), (76, 410), 190), pel=[21, 7], lean=3), END_],
        [*grind(0.16), cue("cold", 0.34, "hand_n", (326, 540), till=0.54, every=0.03, size=70, go=30), cue("cold", 0.545, "foe", (0, -110), till=0.74, every=0.03, size=150, go=40), cue("spikes", 0.56, "foe", size=190, n=10), cue("spikes", 0.64, "foe", size=240, n=8), cue("light", 0.55, "foe", (0, -110), size=520, e="frost", hard=2.2, **{"for": 0.6}), cue("chips", 0.55, "foe", (0, -110), n=14), cue("shake", 0.55, size=6)], impact=0.545, fx="crush", edge={"bone": "hand_n", "at": [330, 560]})
    shiver = [K(round(0.30 + 0.025 * i, 3), "lin", b=P(6 + (1.5 if i % 2 else -1.5), 8, (300, 420), (120, 400), 40 * i), pel=[(3 if i % 2 else -3), 10]) for i in range(8)]
    s.move("Shard Storm", "storm", 2.3, [K(0.18, "io", b=P(6, 8, (300, 420), (120, 400)), pel=[0, 10])] + shiver + [K(0.53, "snap", b=P(-13, -14, (470, 330), (16, 250), 420), pel=[-4, -2]), K(0.76, "lin", b=P(-12, -13, (470, 334), (18, 254), 430), pel=[-4, -2]), END_],
        [ice(0.32, 8), ice(0.40, 8), cue("cold", 0.34, "torso", (280, 320), till=0.52, every=0.03, size=90, go=40), cue("chips", 0.53, "torso", (240, 300), n=34, hard=1.8, way=[1, -0.3]), *[at(round(0.53 + 0.015 * i, 3), send("hurl", "torso", (220, 220 + 90 * i), 0.11, col="cfe6f2", n=4, high=30.0 + 20 * i, big=1.2, last=True)) for i in range(3)], at(0.53, send("frost", "torso", (200, 320), 0.12, hard=1.3, last=True)), cue("spikes", 0.655, "foe", size=130, n=7), cue("chips", 0.655, "foe", (0, -90), n=20, hard=1.2), cue("light", 0.53, "torso", (260, 320), size=900, e="frost", hard=2.6, **{"for": 0.4}), cue("shake", 0.53, size=8)], impact=0.655, fx="burst", big=True, stand=True, top=0.16, **NO)
    wind = [k for i, t in enumerate((0.24, 0.36, 0.48, 0.60)) for k in (K(t - 0.04, "lin", b=P(8 - 7 * i, 12 - 6 * i, (330, 510 - 24 * i), (84, 380 + 16 * i), key=90 * i), pel=[-5 * i, 14 - 3 * i]), K(t, "snap", b=P(8 - 7 * (i + 1), 12 - 6 * (i + 1), (330, 510 - 24 * (i + 1)), (84, 380 + 16 * (i + 1)), key=90 * (i + 1)), pel=[-5 * (i + 1), 14 - 3 * (i + 1)]))]
    s.move("Rewinding", "wind", 2.5, [K(0.14, "io", b=P(8, 14, (330, 510), (84, 380)), pel=[0, 14])] + wind + [K(0.79, "lin", b=P(-21, -13, (330, 410), (84, 446), key=360), pel=[-20, 2]), K(0.97, "io", b=dict(REST, key=360), pel=[0, 0], lean=0)],
        [q for t in (0.24, 0.36, 0.48, 0.60) for q in grind(t)] + [cue("light", 0.60, "torso", (270, 320), size=520, e="frost", hard=1.8, **{"for": 0.8})], impact=0.60, fx="rouse", top=0.12)
    s.move("Ice Shell", "shell", 2.1, [K(0.18, "io", b=P(-5, -4, (360, 440), (60, 330)), pel=[0, 2]), K(0.38, "in", b=P(13, 15, (200, 400), (150, 420), 60), pel=[2, 28]), K(0.44, "out", b=P(12, 14, (202, 398), (152, 418), 60), pel=[2, 24]), K(0.79, "lin", b=P(12, 15, (202, 399), (152, 419), 60), pel=[2, 25]), END_],
        [cue("cold", 0.28, "floor", (0, -40), till=0.50, every=0.03, size=200, go=60), cue("spikes", 0.40, "floor", (110, 0), size=230, n=9), cue("spikes", 0.44, "floor", (-60, 0), size=190, n=7), cue("light", 0.42, "torso", (260, 320), size=620, e="frost", hard=1.8, **{"for": 0.8}), ice(0.38, 14), cue("stamp", 0.38, "floor", (0, 0), size=300, n=9), cue("shake", 0.38, size=6)], impact=0.44, fx="ward", top=0.14)
    return s.d


def spark_swarm():
    """It was a stove. Rules: the sparks go round and the core does not know where it is going; faster before it does anything; each spark is let go at the front. Fault to expect: a wheel."""
    s = Foe("spark_swarm", runs=False)
    SP = [f"spark_{i}" for i in range(1, 9)]
    REST = dict(core=0, arcs=0, **{b: 0 for b in SP}); O = {"core": [0, 0], **{b: [0, 0] for b in SP}}; C = (180, 300)
    def frames(spin, extra, n=56):
        ks = []
        for i in range(1, n):
            t = 0.96 * i / n; a = spin(t); c, off, each = extra(t); b = dict(core=round(c, 1), arcs=round(a * 0.6, 1)); S = {}
            for j, q in enumerate(SP): e = each(j, t); b[q] = round(a * (1 + 0.06 * (j % 3)) + e[0], 1); S[q] = [round(e[1], 1), round(e[2], 1)]
            ks.append(K(round(t, 3), "lin", b=b, s=S, off=[round(off[0], 1), round(off[1], 1)]))
        return ks
    END_ = K(0.985, "io", b={q: (360 if q != "core" else 0) for q in REST}, s=O, off=[0, 0])
    full = lambda t: 360 * (ease(t / 0.5) * 0.5 + 0.5 * ease((t - 0.3) / 0.66))
    def rush(t):
        if t < 0.34: v = ease(t / 0.34); return -14 * v, (-40 * v, -26 * v), lambda j, t: (0, 0, 0)
        if t < 0.52: v = ((t - 0.34) / 0.18) ** 1.7; return -14 + 40 * v, (-40 + 270 * v, -26 + 30 * v), lambda j, t: (0, 14 * v * math.sin(j), 14 * v * math.cos(j * 2))
        v = ease((t - 0.56) / 0.36); return 26 * (1 - v), (230 * (1 - v), 4 * (1 - v) - 60 * math.sin(math.pi * v)), lambda j, t: (0, 20 * (1 - v) * math.sin(j * 1.7), 20 * (1 - v) * math.cos(j * 2.3))
    s.move("Stinging Sparks", "sting", 2.0, frames(full, rush) + [END_],
        [cue("arc", 0.24, "core", (120, 260), till=0.50, every=0.03, to=[240, 340], to_on="core", w=1.2), cue("gust", 0.48, "foe", (40, -110), size=200, n=6), cue("sparks", 0.52, "foe", (0, -110), n=22, hard=1.2), *[cue("arc", round(0.52 + 0.03 * i, 3), "foe", (-40 + 20 * i, -170), to=[30 - 20 * i, -50], to_on="foe", w=1.5, **{"for": 0.14}) for i in range(4)], cue("light", 0.52, "foe", (0, -110), size=480, e="lightning", hard=2.3, **{"for": 0.35}), blood(0.525, -110, 60, (0.4, -0.5)), cue("embers", 0.525, "foe", (0, -100), n=14), cue("shake", 0.52, size=5)], impact=0.52, fx="burst", stand=True, over=[0.44, 0.72], **NO)
    def burst(t):
        g = ease((t - 0.10) / 0.34); e = ease((t - 0.50) / 0.08) * (1 - ease((t - 0.66) / 0.26)); c = 5 * math.sin(t * 90) * (1 if 0.2 < t < 0.5 else 0)
        def each(j, t):
            x, y = math.cos(j * 0.785), math.sin(j * 0.785); d = 70 * e - 16 * g * (1 - ease((t - 0.48) / 0.05)); return 0, x * d, y * d
        return c, (0, -30 * g * (1 - ease((t - 0.7) / 0.24))), each
    s.move("Burst of Sparks", "burst", 2.1, frames(lambda t: 360 * (0.35 * ease(t / 0.48) + 0.65 * ease((t - 0.42) / 0.5)), burst) + [END_],
        [cue("drawn", 0.24, "core", C, size=150, n=12, hard=0.8), cue("light", 0.26, "core", C, size=360, e="fire", hard=1.7, **{"for": 0.5}), cue("embers", 0.50, "core", C, n=34, hard=1.6), cue("sparks", 0.50, "core", C, n=30, hard=1.5), cue("light", 0.50, "core", C, size=900, e="fire", hard=3.0, **{"for": 0.35}), at(0.50, send("fire", "core", (130, 300), 0.10, hard=0.9, last=True)), at(0.51, send("lightning", "core", (130, 290), 0.09, hard=1.0, last=True)), cue("sparks", 0.605, "foe", (0, -100), n=20, hard=1.1), cue("flame", 0.605, "foe", (0, -40), till=0.72, every=0.03, size=80), cue("light", 0.605, "foe", (0, -100), size=460, e="lightning", hard=2.2, **{"for": 0.3}), cue("shake", 0.50, size=6)], impact=0.605, fx="burst", stand=True, **NO)
    return s.d


def starless_eye():
    """It was looking at something else. Rules: the iris moves first and the rest of it turns after; it does not blink unless it means to go; the lids are heavy. Fault to expect: a ball."""
    s = Foe("starless_eye", runs=False, dyn={"trail_1": {"g": 0.0, "max": 8.0}, "trail_2": {"g": 0.0, "max": 9.0}, "trail_3": {"g": 0.0, "max": 10.0}})
    P = lambda b=0, u=0, l=0, t=0: dict(body=b, iris=0, lid_u=u, lid_l=l, trail_1=t, trail_2=t, trail_3=t)
    E = lambda x=0, y=0, u=0, l=0: {"iris": [x, y], "lid_u": [0, u], "lid_l": [0, -l]}
    REST, O, PUPIL = P(), E(), (75, 270)
    END_ = K(0.97, "io", b=REST, s=O, off=[0, 0])
    s.move("Starless Stare", "stare", 2.3, [K(0.14, "io", b=P(0), s=E(-16, -12)), K(0.24, "io", b=P(-10, 0, 0, 6), s=E(-18, -14), off=[-10, -12]), K(0.34, "snap", b=P(-10, 0, 0, 6), s=E(8, 10), off=[-10, -12]), K(0.46, "io", b=P(13, -12, 10, -10), s=E(10, 4, -12, -10), off=[36, 6]), K(0.79, "lin", b=P(14, -13, 11, -10), s=E(10, 5, -13, -11), off=[44, 8]), END_],
        [cue("drawn", 0.44, "iris", PUPIL, till=0.70, every=0.05, size=130, n=7, hard=0.7), cue("light", 0.46, "iris", PUPIL, size=560, e="void", hard=2.5, **{"for": 1.0}), at(0.50, send("gust", "iris", PUPIL, 0.12, of="void", hard=1.1, last=True)), cue("light", 0.62, "foe", (0, -120), size=460, e="void", hard=2.0, **{"for": 0.5}), cue("drawn", 0.62, "foe", (0, -120), size=120, n=8, hard=0.6)], impact=0.62, fx="hex", top=0.14, **NO)
    s.move("Blink", "blink", 1.9, [K(0.14, "io", b=P(4), s=E(6, 0, -8, -6)), K(0.22, "io", b=P(6, 13, -11, 6), s=E(4, 0, 27, 25), off=[0, 10]), K(0.34, "lin", b=P(-16, 13, -11, 14), s=E(0, 0, 27, 25), off=[-110, -60]), K(0.45, "lin", b=P(8, 13, -11, -8), s=E(0, 0, 27, 25), off=[-150, -20]), K(0.52, "snap", b=P(-4, -8, 6, 0), s=E(-10, -4, -10, -8), off=[-150, -24]), K(0.60, "snap", b=P(0, -4, 3, 0), s=E(10, 2, -6, -4), off=[-148, -22]), K(0.78, "lin", b=P(0), s=E(10, 2), off=[-144, -20]), END_],
        [cue("fume", 0.24, "body", (130, 270), till=0.44, every=0.02, size=110, way=[0, 0], go=20), cue("gust", 0.28, "floor", (0, -180), size=200, n=6), cue("light", 0.52, "iris", PUPIL, size=320, e="void", hard=1.7, **{"for": 0.4})], impact=0.34, fx="ward", top=0.10)
    s.move("Cold Ray", "ray", 2.1, [K(0.16, "io", b=P(-4, 4, -3), s=E(-8, 0, 0, 0)), K(0.36, "io", b=P(-15, 4, -3, 10), s=E(6, 0, 0, 0), off=[-40, -10]), K(0.45, "lin", b=P(-16, 4, -3, 11), s=E(6, 0, 0, 0), off=[-44, -11]), K(0.50, "snap", b=P(6, -14, 12, -12), s=E(10, 0, -14, -12), off=[14, 0]), K(0.70, "lin", b=P(3, -13, 11, -10), s=E(10, 0, -13, -11), off=[-8, -2]), END_],
        [cue("cold", 0.26, "iris", PUPIL, till=0.48, every=0.03, size=50, go=14), cue("light", 0.34, "iris", PUPIL, size=300, e="frost", hard=2.0, **{"for": 0.5}), cue("light", 0.495, "iris", PUPIL, size=700, e="frost", hard=3.0, **{"for": 0.35}), *[at(round(0.495 + 0.03 * i, 3), send("frost", "iris", PUPIL, 0.05, hard=1.2, last=True)) for i in range(5)], cue("spikes", 0.55, "foe", size=90, n=5), cue("spikes", 0.63, "foe", size=150, n=7), cue("chips", 0.55, "foe", (0, -110), n=12, hard=0.9), cue("light", 0.55, "foe", (0, -110), size=480, e="frost", hard=2.2, **{"for": 0.5}), cue("shake", 0.55, size=5, **{"for": 0.4})], impact=0.55, fx="pierce", stand=True, **NO)
    return s.d


def choir_of_eyes():
    """Ten of them and one of them sings. Rules: they never look the same way until they do; the stalks hold, the heads turn; the great one in the middle is last. Fault to expect: a bunch of flowers."""
    s = Foe("choir_of_eyes", runs=False)
    EY = [f"eye_{i}" for i in range(1, 11)]; V = bones("choir_of_eyes"); H = {b: V[b]["pivot"] for b in EY}; BIG = "eye_9"
    REST, O = dict(cluster=0, **{b: 0 for b in EY}), {b: [0, 0] for b in EY}
    idle_ = lambda t, k=1.0: {b: round(7 * k * math.sin(t * 13 + 1.9 * i), 1) for i, b in enumerate(EY)}
    END_ = K(0.985, "io", b=REST, s=O, off=[0, 0])
    def run(f, n=52): return [K(round(0.96 * i / n, 3), "lin", **f(0.96 * i / n)) for i in range(1, n)] + [END_]
    def sing(t):
        v = ease((t - 0.10) / 0.26) * (1 - ease((t - 0.78) / 0.18)); k = math.sin(t * 75) * (1 if 0.40 < t < 0.76 else 0); b = idle_(t, 1 - v); S = {}
        for i, q in enumerate(EY): d = 15 * v + 3 * k; x, y = H[q][0] - 180, H[q][1] - 300; r = math.hypot(x, y) or 1; S[q] = [round(-x / r * d, 1), round(y / r * d, 1)]; b[q] = round(b[q] - (10 if x < 0 else -10) * v + 3 * k * (1 if i % 2 else -1), 1)
        return dict(b=dict(b, cluster=round(-6 * v, 1)), s=S, off=[0, round(-26 * v, 1)])
    s.move("The Last Hymn", "hymn", 2.6, run(sing),
        [*[cue("breath", round(0.42 + 0.03 * i, 3), BIG, (165, 275), size=80 + 14 * i, way=[1, 0], go=300, col="5a4a66", **{"for": 0.8}) for i in range(9)], *[cue("breath", round(0.44 + 0.05 * i, 3), q, tuple(H[q]), size=50, way=[1, -0.2], go=150, col="5a4a66", **{"for": 0.6}) for i, q in enumerate(("eye_6", "eye_5", "eye_7"))], at(0.46, send("gust", BIG, (160, 270), 0.18, of="void", hard=1.5)), cue("light", 0.44, BIG, (165, 205), size=520, e="void", hard=1.9, **{"for": 1.0}), cue("shake", 0.44, size=3.5, **{"for": 0.9})], impact=0.64, fx="hex_all", top=0.14)
    def weep(t):
        v = ease((t - 0.14) / 0.28) * (1 - ease((t - 0.78) / 0.18)); b = idle_(t, 1 - v); S = {}
        for i, q in enumerate(EY): late = ease((t - 0.14 - 0.018 * i) / 0.22) * (1 - ease((t - 0.78) / 0.18)); S[q] = [round(10 * late, 1), round(16 * late, 1)]; b[q] = round(b[q] + 24 * late, 1)
        return dict(b=dict(b, cluster=round(9 * v, 1)), s=S, off=[round(14 * v, 1), round(18 * v, 1)])
    s.move("Weep", "weep", 2.5, run(weep),
        [cue("drip", round(0.34 + 0.03 * i, 3), EY[i], tuple(H[EY[i]]), till=0.74, every=0.06, n=1, size=32, wet="ink") for i in range(10)] + [at(0.50, send("gust", BIG, (160, 220), 0.14, of="void", hard=0.9, last=True)), cue("crown", 0.58, "floor", (0, 4), size=150, wet="ink"), cue("light", 0.64, "foe", (0, -110), size=440, e="void", hard=1.9, **{"for": 0.5}), cue("drip", 0.64, "foe", (0, -150), till=0.76, every=0.03, n=2, size=36, wet="ink")], impact=0.64, fx="hex", top=0.16, **NO)
    def shut(t):
        v = ease((t - 0.08) / 0.22) * (1 - ease((t - 0.78) / 0.18)); b, S = idle_(t, 1 - v), {}
        for i, q in enumerate(EY): x, y = H[q][0] - 180, H[q][1] - 250; S[q] = [round(x * 0.34 * v, 1), round(-y * 0.34 * v, 1)]; b[q] = round(b[q] + (38 if x < 0 else -38) * v * (0.3 if q == BIG else 1), 1)
        return dict(b=dict(b, cluster=round(10 * math.sin(math.pi * min(1, v)), 1)), s=S, off=[round(-70 * v, 1), round(20 * v, 1)])
    s.move("Blink Shut", "shut", 2.2, run(shut), [cue("fume", 0.20, "cluster", (180, 250), till=0.40, every=0.02, size=130, way=[0, 0], go=30), cue("dust", 0.30, "floor", size=150), cue("light", 0.28, BIG, (165, 205), size=300, e="void", hard=1.4, **{"for": 0.5})], impact=0.34, fx="ward", top=0.10)
    return s.d


def votive_lamp():
    """It was somebody's grandmother. Rules: the wax keeps the jaw stiff until it does not; the fire is at the back of it and comes out at the front; small and quick. Fault to expect: the candle wraith."""
    s = Foe("votive_lamp", runs=False)
    P = lambda sk=0, j=0, m=0, f=0: dict(skull=sk, jaw=j, candles=0, mane=m, flare=f)
    REST, MAW = P(), (150, 236)
    END_ = K(0.97, "io", b=REST, off=[0, 0], s={"jaw": [0, 0]})
    spit = [k for i, t in enumerate((0.36, 0.47, 0.58)) for k in (K(t - 0.055, "io", b=P(-20, 4, 12, 10), off=[-18 - 6 * i, -16]), K(t, "snap", b=P(16, 30, -14, -12), off=[14 - 6 * i, 4]))]
    s.move("Spit Embers", "spit", 2.0, [K(0.16, "io", b=P(6, -4, -4, -3), off=[4, 10]), K(0.27, "io", b=P(-18, -6, 10, 8), off=[-14, -12])] + spit + [K(0.74, "io", b=P(4, 6, 0, 0), off=[0, 2]), END_],
        [q for i, t in enumerate((0.36, 0.47, 0.58)) for q in (cue("embers", t, "jaw", MAW, n=9, hard=1.0, way=[1, -0.2]), at(t, send("hurl", "jaw", MAW, 0.10, col="ff9a3c", n=3, high=30.0 + 10 * i, big=0.9, last=True)), cue("embers", t + 0.10, "foe", (0, -110 + 20 * i), n=8), cue("flame", t + 0.10, "foe", (0, -60), size=60), cue("light", t + 0.10, "foe", (0, -100), size=300, e="fire", hard=1.7, **{"for": 0.25}), cue("shake", t + 0.10, size=2.5))], impact=0.46, hits=[0.46, 0.57, 0.68], fx="fire", stand=True, **NO)
    s.move("Flare", "flare_", 1.9, [K(0.16, "io", b=P(10, 4, -8, -8), off=[8, 20]), K(0.36, "io", b=P(-12, -4, 14, 12), off=[-26, -50]), K(0.44, "lin", b=P(-14, -4, 16, 14), off=[-30, -56]), K(0.515, "in", b=P(30, 24, -26, -24), off=[214, 30]), K(0.55, "snap", b=P(14, -6, -10, -8), off=[196, 16]), K(0.66, "io", b=P(-10, 2, 10, 8), off=[90, -34]), END_],
        [cue("flame", 0.30, "flare", (250, 150), till=0.52, every=0.025, size=70), cue("light", 0.36, "flare", (240, 160), size=420, e="fire", hard=1.9, **{"for": 0.5}), cue("gust", 0.50, "foe", (20, -130), size=180, n=5), cue("flame", 0.515, "foe", (0, -60), till=0.66, every=0.025, size=110), cue("light", 0.515, "foe", (0, -110), size=560, e="fire", hard=2.5, **{"for": 0.4}), cue("embers", 0.515, "foe", (0, -110), n=18, hard=1.2), blood(0.52, -110, 60, (0.4, -0.5)), cue("shake", 0.515, size=5)], impact=0.515, fx="fire", stand=True, over=[0.46, 0.66], **NO)
    return s.d


NEW = {f.__name__: f for f in (bath_leech, sea_lice, ice_edge_orca, leech_swarm, fissure_worm, pit_adder, rift_leviathan, walrus_brute, crypt_rats, undercroft_bats, scorched_doves, bronze_automaton, talos_sentinel, rime_colossus, spark_swarm, starless_eye, choir_of_eyes, votive_lamp)}
rc.SETS.update(NEW)
if __name__ == "__main__":
    for k in sys.argv[1:] or NEW:
        rc.write(k)
