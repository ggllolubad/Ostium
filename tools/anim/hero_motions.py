#!/usr/bin/env python3
"""Writes data/motions/hero_<calling>.json: each calling's motion set (animation phase, 2026-12-04).

Conventions (see scripts/motion.gd): angles in degrees, positive turns clockwise on screen, authored facing right.
A bone hanging down swings BACK with a positive angle and FORWARD with a negative one; a bone pointing forward
dips with a positive angle. Distances are stored rig px (canvas 360x492). "pel" moves the pelvis with the feet
planted by IK; "off" moves the whole figure (a step). Every one-shot clip starts and ends at rest.

Slots: every set maps the same slot names to its own clips, so a card picks a slot (scripts/card_motion.gd) and
each calling plays it in its own way. A slot may list several clips; a card always gets the same one of them.
  strike  single-target attack          heavy   big single-target attack (cost 2+ or 12+ damage)
  sweep   attack on every foe           hex     a foe targeted without damage (debuffs, courses)
  guard   Block/Ward on self            protect Block/Guard/Ward on an ally
  aid     heal or help an ally          self    a buff or other self effect      focus  draw, vigour, no target
  dodge   evade (Dodge, Swap, Retreat)
Each action clip may carry "fx": how its effect travels (melee, pierce, flask, bolt, hex, sand, light, ward, ...).
"""
import json, sys, math, os
from fk import arm

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "motions")


def K(t, e="io", **kw):
    k = {"t": t, "e": e}
    for name, v in kw.items():
        if name == "b":
            k["b"] = v
        elif name in ("pel", "off", "lean", "sq", "s", "g"):
            k[name] = v
    return k


def clip(dur, keys, **kw):
    c = {"dur": dur, "keys": keys}
    c.update(kw)
    return c


# ------------------------------------------------------------------ shared by every humanoid hero
def common(arm_scale=1.0, hit_scale=1.0, upright=False, robed=False, head_cap=None, death_arms=None):
    """Hit, heavy hit, Death's Door idle, death and step for one hero.
    hit_scale: how far a blow moves him (the Bulwark barely gives ground). upright: the spine stays straight (the
    Vessel). robed: legs hidden under a robe, so he sinks and folds instead of kneeling. head_cap: the most his head
    may pitch (the Bulwark's helm would run into his door). death_arms: where the arms fall as he dies."""
    a, h = arm_scale, hit_scale
    hc = (lambda v: max(-head_cap, min(head_cap, v))) if head_cap is not None else (lambda v: v)
    sp = 0.3 if upright else 1.0
    da = death_arms or {"upperarm_n": 28, "upperarm_f": 22, "forearm_n": 20}
    d = {
        "hit": clip(0.42, [
            K(0.14, "snap", lean=-5 * h, off=[-12 * h, 0], pel=[-3 * h, 3 * h], b={"torso": -7 * sp, "head": hc(-10 * sp), "upperarm_n": 8 * a, "upperarm_f": 8 * a}),
            K(0.45, "out", lean=-2 * h, off=[-6 * h, 0], b={"torso": -3 * sp, "head": hc(-4 * sp), "upperarm_n": 3 * a, "upperarm_f": 3 * a}),
        ], plant=True, still=0.7),
        "hit_heavy": clip(0.75, [
            K(0.1, "snap", lean=-8 * h, off=[-22 * h, 0], pel=[-4 * h, 8 * h], b={"torso": -11 * sp, "head": hc(-14 * sp), "upperarm_n": 15 * a, "upperarm_f": 14 * a, "forearm_n": 10 * a}),
            K(0.42, "io", lean=1 * h, off=[-16 * h, 0], pel=[0, 12 * h], b={"torso": 10 * sp, "head": hc(10 * sp), "upperarm_n": 4 * a, "upperarm_f": 4 * a, "forearm_n": 4 * a}),
            K(0.7, "out", off=[-6 * h, 0], pel=[0, 5 * h], b={"torso": 4 * sp, "head": hc(4 * sp)}),
        ], plant=True, still=0.9),
        "idle_dd": clip(3.4, [
            K(0.0, pel=[0, 10], sq=1.0, b={"torso": 9, "head": hc(12), "upperarm_n": 6, "upperarm_f": 6}),
            K(0.45, pel=[0, 13], sq=0.985, b={"torso": 11, "head": hc(15), "upperarm_n": 8, "upperarm_f": 8}),
        ], loop=True, plant=True),
        # the knees go and the body folds onto them; the arms drop what they held; the fight fades the body out
        "death": clip(1.3, [
            K(0.0, "lin"),
            K(0.2, "snap", pel=[-4, 12], lean=-4, b={"torso": 14, "head": hc(18), "upperarm_n": 10, "upperarm_f": 10}),
            K(0.5, "io", pel=[4, 26], lean=3, b={"torso": 24, "head": hc(24), "upperarm_n": 18, "upperarm_f": 14, "forearm_n": 10}),
            K(1.0, "in", pel=[8, 45], lean=8, sq=0.97, b=dict({"torso": 32, "head": hc(30)}, **da)),
        ], plant=True, hold=True, still=1.0),
        # one foot then the other: a short step to a new rank (the board slides the figure meanwhile)
        "step": clip(0.42, [
            K(0.25, "out", pel=[0, -3], b={"thigh_n": -24, "shin_n": 38, "foot_n": -10, "torso": 2}),
            K(0.45, "io", pel=[0, 1], b={"thigh_n": 0, "shin_n": 0, "foot_n": 0}),
            K(0.68, "out", pel=[0, -3], b={"thigh_f": -22, "shin_f": 34, "foot_f": -10}),
            K(0.88, "io", pel=[0, 2], b={"thigh_f": 0, "shin_f": 0, "foot_f": 0}),
        ], free=True, still=0.6),
    }
    if robed:
        d["death"] = clip(1.3, [
            K(0.0, "lin"),
            K(0.22, "snap", pel=[-2, 6], lean=-3, b={"torso": 8, "head": hc(16), "upperarm_n": 8, "upperarm_f": 8}),
            K(0.55, "io", pel=[0, 14], lean=2, sq=0.95, b={"torso": 14, "head": hc(24), "upperarm_n": 14, "upperarm_f": 12}),
            K(1.0, "in", pel=[2, 12], lean=6, sq=0.9, b=dict({"torso": 18, "head": hc(30)}, **da)),
        ], plant=True, hold=True, still=1.0)
    if upright:
        d["death"] = clip(1.4, [
            K(0.0, "lin"),
            K(0.25, "io", pel=[0, 4], b={"head": 14, "torso": 2}),
            K(0.6, "io", pel=[0, 10], sq=0.95, b=dict({"head": 22, "torso": 4}, **da)),
            K(1.0, "in", pel=[0, 16], sq=0.88, lean=2, b=dict({"head": 26, "torso": 5}, **da)),
        ], plant=True, hold=True, still=1.0)
    return d


def save(name, d):
    from revamp import lay_over
    d = lay_over(name, d)   # the second generation (2026-12-30)
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, f"hero_{name}.json"), "w") as f:
        json.dump(d, f, indent=1)
    print("wrote", name, len([k for k in d if isinstance(d[k], dict) and "keys" in d[k]]), "clips")


# ------------------------------------------------------------------ the Duelist: rapier in the near hand, dagger high in the far
# Quick: short wind-ups (0.12-0.15 s), two-frame strikes. The blade's angle is rest 40 degrees down plus the sum of
# upperarm_n, forearm_n and hand_n, so the keys keep that sum where the point should aim.
def duelist():
    d = common(death_arms={"upperarm_n": 20, "forearm_n": 10, "hand_n": -40, "upperarm_f": -90, "forearm_f": 30})
    d["dyn"] = {"cape": "cape", "hair_queue": "hair"}
    d["idle"] = clip(2.4, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "upperarm_n": 0, "hand_n": 0, "upperarm_f": 0}),
        K(0.5, pel=[1, 4], b={"torso": 1.5, "head": -1, "upperarm_n": 2, "hand_n": -3, "upperarm_f": 2}),
    ], loop=True, plant=True)
    # at Death's Door the dagger comes down from over his head
    d["idle_dd"]["keys"][0]["b"].update({"upperarm_n": 14, "forearm_n": 10, "hand_n": -10, "upperarm_f": 20, "forearm_f": 30})
    d["idle_dd"]["keys"][1]["b"].update({"upperarm_n": 16, "forearm_n": 12, "hand_n": -12, "upperarm_f": 22, "forearm_f": 32})
    # the hand draws back to the chest with the point still on the foe, then the arm straightens in the lunge
    d["thrust"] = clip(0.6, [
        K(0.3, "out", pel=[-14, 6], off=[-6, 0], lean=-3, b={"torso": -8, "head": 4, "upperarm_n": 22, "forearm_n": -35, "hand_n": 8, "upperarm_f": -8}),
        K(0.44, "snap", pel=[26, 14], off=[30, 0], lean=4, b={"torso": 6, "head": -4, "upperarm_n": -28, "forearm_n": 8, "hand_n": -12, "upperarm_f": 10, "forearm_f": 8}),
        K(0.66, "out", pel=[22, 12], off=[28, 0], lean=3, b={"torso": 5, "head": -3, "upperarm_n": -24, "forearm_n": 6, "hand_n": -10, "upperarm_f": 8, "forearm_f": 6}),
    ], impact=0.44, plant=True, still=0.8, fx="pierce")
    # a counter: the rapier beats a blade aside, then thrusts home in the same breath
    d["riposte"] = clip(0.75, [
        K(0.22, "out", pel=[-8, 8], off=[-4, 0], lean=-3, b={"torso": -6, "head": 3, "upperarm_n": -20, "forearm_n": -70, "hand_n": -40}),
        K(0.3, "snap", pel=[-8, 8], off=[-4, 0], lean=-3, b={"torso": -8, "head": 3, "upperarm_n": -16, "forearm_n": -60, "hand_n": -70}),
        K(0.4, "io", pel=[-10, 8], off=[-6, 0], lean=-3, b={"torso": -7, "head": 3, "upperarm_n": 10, "forearm_n": -30, "hand_n": 15}),
        K(0.5, "snap", pel=[26, 14], off=[30, 0], lean=4, b={"torso": 6, "head": -4, "upperarm_n": -28, "forearm_n": 8, "hand_n": -12, "upperarm_f": 10, "forearm_f": 8}),
        K(0.72, "out", pel=[22, 12], off=[28, 0], lean=3, b={"torso": 5, "head": -3, "upperarm_n": -24, "forearm_n": 6, "hand_n": -10, "upperarm_f": 8, "forearm_f": 6}),
    ], impact=0.5, plant=True, still=0.8, fx="pierce")
    # the dagger comes over the top: point up on the draw, the hand passes above the head, the blade drives forward
    d["dagger_stab"] = clip(0.7, [
        K(0.3, "out", pel=[-6, 4], lean=-2, b={"torso": -6, "head": 2, "upperarm_f": -18, "forearm_f": -20, "hand_f": 55, "upperarm_n": 10, "forearm_n": 8}),
        K(0.41, "lin", pel=[4, 8], off=[10, 0], lean=1, b={"torso": 2, "head": 3, "upperarm_f": 75, "forearm_f": -100, "hand_f": 30}),
        K(0.5, "out", pel=[20, 12], off=[24, 0], lean=5, b={"torso": 10, "head": 4, "upperarm_f": 150, "forearm_f": -80, "hand_f": 40, "upperarm_n": 4}),
        K(0.72, "out", pel=[16, 10], off=[20, 0], lean=3, b={"torso": 8, "head": 3, "upperarm_f": 140, "forearm_f": -72, "hand_f": 36}),
    ], impact=0.5, plant=True, still=0.8, fx="melee", z=[[0.44, 0.95, {"01_upperarm_f": 21.5, "02_forearm_f": 21.6, "03_dagger": 21.7, "04_hand_f": 21.8}]])
    # three thrusts that build: each goes further, the last with a full lunge held
    d["flurry"] = clip(1.05, [
        K(0.14, "out", pel=[-8, 4], b={"torso": -5, "upperarm_n": 16, "forearm_n": -30, "hand_n": 10}),
        K(0.22, "snap", pel=[12, 8], off=[14, 0], b={"torso": 4, "upperarm_n": -24, "forearm_n": 6, "hand_n": -10}),
        K(0.32, "out", pel=[6, 6], off=[14, 0], b={"torso": 1, "upperarm_n": 12, "forearm_n": -30, "hand_n": 12}),
        K(0.4, "snap", pel=[18, 10], off=[22, 0], b={"torso": 5, "upperarm_n": -26, "forearm_n": 6, "hand_n": -10}),
        K(0.5, "out", pel=[10, 8], off=[22, 0], lean=-1, b={"torso": 1, "upperarm_n": 14, "forearm_n": -32, "hand_n": 12}),
        K(0.6, "snap", pel=[30, 16], off=[40, 0], lean=6, b={"torso": 10, "head": -4, "upperarm_n": -30, "forearm_n": 8, "hand_n": -12}),
        K(0.8, "lin", pel=[29, 16], off=[40, 0], lean=6, b={"torso": 10, "head": -4, "upperarm_n": -29, "forearm_n": 8, "hand_n": -12}),
    ], impact=0.6, plant=True, still=0.9, fx="pierce", hits=[0.22, 0.4, 0.6])
    # a cut from high: the blade raised behind, cut forward and down, carried past the hip
    d["sweep_cut"] = clip(0.78, [
        K(0.32, "out", pel=[-10, 8], lean=-4, b={"torso": -12, "head": 2, "upperarm_n": -70, "forearm_n": -50, "hand_n": -40}),
        K(0.48, "snap", pel=[20, 12], off=[24, 0], lean=5, b={"torso": 10, "head": -2, "upperarm_n": -8, "forearm_n": 0, "hand_n": -17}),
        K(0.66, "out", pel=[18, 12], off=[24, 0], lean=5, b={"torso": 14, "upperarm_n": -4, "forearm_n": 16, "hand_n": 10}),
    ], impact=0.48, plant=True, still=0.8, fx="melee")
    # the guard comes up, then a beat: a blade taken on his and turned aside
    d["parry"] = clip(0.62, [
        K(0.24, "out", pel=[-8, 8], off=[-6, 0], lean=-3, b={"torso": -6, "head": 3, "upperarm_n": -20, "forearm_n": -70, "hand_n": -40}),
        K(0.32, "snap", pel=[-8, 8], off=[-6, 0], lean=-3, b={"torso": -8, "head": 3, "upperarm_n": -16, "forearm_n": -62, "hand_n": -60}),
        K(0.42, "back", pel=[-6, 7], off=[-4, 0], lean=-2, b={"torso": -5, "head": 2, "upperarm_n": -18, "forearm_n": -66, "hand_n": -40}),
        K(0.75, "io", pel=[-6, 7], off=[-4, 0], lean=-2, b={"torso": -5, "head": 2, "upperarm_n": -18, "forearm_n": -64, "hand_n": -38}),
    ], impact=0.3, plant=True, still=0.8, fx="ward")
    # blade upright before the face, then cut down to the floor
    d["salute"] = clip(0.9, [
        K(0.3, "io", pel=[0, -2], b={"torso": -2, "head": -3, "upperarm_n": -30, "forearm_n": -95, "hand_n": -3}),
        K(0.55, "io", pel=[0, -2], b={"torso": -2, "head": -4, "upperarm_n": -30, "forearm_n": -95, "hand_n": -5}),
        K(0.75, "out", pel=[2, 4], b={"torso": 3, "head": 2, "upperarm_n": -10, "forearm_n": 10, "hand_n": 20}),
    ], impact=0.4, plant=True, still=0.8, fx="buff")
    # a full lunge that stops dead, then a mocking flick of the point
    d["feint"] = clip(0.75, [
        K(0.28, "snap", pel=[22, 12], off=[16, 0], lean=4, b={"torso": 6, "upperarm_n": -24, "forearm_n": 6, "hand_n": -12}),
        K(0.42, "out", pel=[-4, 4], off=[2, 0], lean=-2, b={"torso": -4, "upperarm_n": 0, "forearm_n": -20, "hand_n": 0}),
        K(0.56, "snap", pel=[0, 2], b={"torso": -2, "head": -8, "upperarm_n": -10, "forearm_n": -30, "hand_n": -40}),
    ], impact=0.56, plant=True, still=0.7, fx="hex")
    # a hop back with the cape flaring, landing low
    d["dodge"] = clip(0.6, [
        K(0.28, "out", off=[-30, -16], lean=-6, b={"torso": -10, "head": -4, "upperarm_n": -10, "upperarm_f": -10}),
        K(0.5, "in", off=[-30, 0], pel=[-4, 14], sq=0.97, lean=-2, b={"torso": -4}),
    ], impact=0.28, plant=True, still=0.8, fx="buff")
    # ---- round two (logic and art reviews)
    # lunges sink the hips instead of pushing them out, so the back foot still reaches the floor at impact
    for cn in ("thrust", "riposte"):
        for k in d[cn]["keys"]:
            if k.get("pel") == [26, 14]:
                k["pel"] = [16, 22]
            if k.get("pel") == [22, 12]:
                k["pel"] = [14, 20]
    for k in d["flurry"]["keys"]:
        if k.get("pel") in ([30, 16], [29, 16]):
            k["pel"] = [20, 24]
    # the dagger drives forward and down past the chin, then recovers above the head
    d["dagger_stab"]["keys"][2]["b"].update({"upperarm_f": 170, "forearm_f": -95, "hand_f": 45, "hand_n": -15})
    d["dagger_stab"]["keys"][3]["b"].update({"upperarm_f": 175, "forearm_f": -85, "hand_f": 35, "hand_n": -12})
    d["dagger_stab"]["keys"].append(K(0.8, "io", b={"upperarm_f": 75, "forearm_f": -100, "hand_f": 30}))   # back over the top
    d["dagger_stab"]["z"] = [[0.44, 0.78, {"01_upperarm_f": 21.5, "02_forearm_f": 21.6, "03_dagger": 21.7, "04_hand_f": 21.8}]]
    # the parry guard is a diagonal, distinct from the salute's upright blade
    for k in d["parry"]["keys"]:
        b = k["b"]
        b.update({"upperarm_n": -25, "forearm_n": -45, "hand_n": -15 + (b.get("hand_n", -40) + 40)})
    # settling into his stance: hips drop, blade level on the foe, a flick of the cape
    d["en_garde"] = clip(0.85, [
        K(0.3, "out", pel=[-4, 10], lean=-2, b={"torso": -4, "head": 2, "upperarm_n": -20, "forearm_n": 4, "hand_n": -10, "upperarm_f": -10}),
        K(0.5, "back", pel=[-4, 12], lean=-1, b={"torso": -3, "head": 2, "upperarm_n": -22, "forearm_n": 4, "hand_n": -12, "upperarm_f": -12}),
    ], impact=0.45, plant=True, still=0.8, fx="buff")
    d["idle_dd"]["keys"][0]["b"].update(arm("duelist", "f", 95, 110, "dagger", 30))
    d["idle_dd"]["keys"][1]["b"].update(arm("duelist", "f", 97, 112, "dagger", 30))
    for k in d["death"]["keys"][2:]:
        k["b"].update(arm("duelist", "f", 100, 118))   # falls limp, the elbow still bent its own way (70 folded it backward)
    d["slots"] = {"strike": ["thrust", "riposte", "dagger_stab"], "heavy": ["flurry"], "sweep": ["sweep_cut"], "hex": ["feint"],
                  "guard": ["parry"], "protect": ["parry"], "aid": ["salute"], "self": ["en_garde"], "focus": ["en_garde"],
                  "dodge": ["dodge"]}
    d["hand"] = "hand_n"
    # ---- round three (final reviews): the dagger lands clearly ahead of the chest, point forward and down
    d["dagger_stab"]["keys"][2]["b"].update(arm("duelist", "f", 10, 30, "dagger", 40))
    d["dagger_stab"]["keys"][3]["b"].update(arm("duelist", "f", 20, 45, "dagger", 55))
    # the far arm's rest was raised (Cole, 2026-12-16: the elbow sat ~70 degrees behind the shoulder line, past what a
    # shoulder allows). The hand-set dagger keys (the draw, over the top, back over the top) keep the world angles they
    # were tuned at; the arm() keys follow the new rest on their own.
    from fk import Rig
    _r = Rig("duelist"); _P = _r.pose({})
    _dir = lambda a, b: math.degrees(math.atan2(_P[b][1] - _P[a][1], _P[b][0] - _P[a][0]))
    du = -169.9 - _dir("upperarm_f", "forearm_f")                  # old rest upper arm direction minus the new
    df = (-30.0 - _dir("forearm_f", "hand_f")) - du                 # old rest forearm direction minus the new, less du
    for i in (0, 1, len(d["dagger_stab"]["keys"]) - 1):
        b = d["dagger_stab"]["keys"][i]["b"]
        b["upperarm_f"] = round(b["upperarm_f"] + du, 1); b["forearm_f"] = round(b["forearm_f"] + df, 1)
    # keep each bone on the near side of its last key (no 350-degree unwinding), and return over the top unhurried
    for i in range(3, len(d["dagger_stab"]["keys"])):
        b, pb = d["dagger_stab"]["keys"][i]["b"], d["dagger_stab"]["keys"][i - 1]["b"]
        for n in ("upperarm_f", "forearm_f", "hand_f"):
            if n in b and n in pb:
                while b[n] - pb[n] > 180: b[n] -= 360
                while b[n] - pb[n] < -180: b[n] += 360
    d["dagger_stab"]["keys"][-1]["t"] = 0.9
    save("duelist", d)


# ------------------------------------------------------------------ the Bulwark: door on the far arm, mace in the near hand
# Heavy and slow: long wind-ups with a pause at the top, a sink on impact, a long recovery. The mace points 47 degrees
# up-forward at rest; its angle is that plus upperarm_n, forearm_n and hand_n. The door hangs from the far hand and
# is levelled; the floor stops it sinking. A blow barely moves him.
def bulwark():
    d = common(0.7, hit_scale=0.35, head_cap=4, death_arms={"upperarm_n": 20, "forearm_n": 10, "hand_n": 60})
    d["dyn"] = {"bedroll": "strap"}
    d["level"] = {"door": 0.85}
    d["floor"] = ["door"]
    d["idle"] = clip(3.0, [
        K(0.0, pel=[0, 0], sq=1.0, b={"torso": 0, "head": 0, "upperarm_n": 0, "upperarm_f": 0, "hand_n": 0}),
        K(0.5, pel=[0, 4], sq=1.015, b={"torso": 2.5, "head": 3, "upperarm_n": 2, "upperarm_f": -1, "hand_n": 4}),
    ], loop=True, plant=True)
    # over the top: the mace hangs behind his shoulders, a beat, then it comes down over the door rim
    d["overhead"] = clip(1.0, [
        K(0.36, "out", pel=[-6, 4], lean=-4, b={"torso": -10, "head": -2, "upperarm_n": -150, "forearm_n": 30, "hand_n": -30, "upperarm_f": 4}),
        K(0.46, "lin", pel=[-6, 3], lean=-5, b={"torso": -11, "head": -2, "upperarm_n": -152, "forearm_n": 30, "hand_n": -34, "upperarm_f": 4}),
        K(0.53, "in", pel=[4, 8], off=[8, 0], lean=1, b={"torso": 2, "head": 1, "upperarm_n": -115, "forearm_n": 40, "hand_n": 20}),
        K(0.6, "out", pel=[14, 14], off=[18, 0], lean=6, sq=0.97, b={"torso": 14, "head": 4, "upperarm_n": -75, "forearm_n": 50, "hand_n": 88, "upperarm_f": -6}),
        K(0.8, "out", pel=[10, 10], off=[14, 0], lean=4, b={"torso": 10, "head": 3, "upperarm_n": -40, "forearm_n": 40, "hand_n": 95}),
    ], impact=0.6, plant=True, still=0.9, fx="melee")
    # a flat sweep: the mace up behind his shoulder, swung level across the line, wrapping across the door
    d["wide_swing"] = clip(1.0, [
        K(0.16, "io", pel=[-2, 4], b={"torso": -4, "upperarm_n": 30, "hand_n": 30}),
        K(0.38, "out", pel=[-8, 8], lean=-5, b={"torso": -18, "head": -4, "upperarm_n": 100, "forearm_n": 0, "hand_n": -133}),
        K(0.46, "lin", pel=[-8, 8], lean=-5, b={"torso": -18, "head": -4, "upperarm_n": 102, "forearm_n": 0, "hand_n": -135}),
        K(0.6, "snap", pel=[16, 10], off=[18, 0], lean=6, sq=0.97, b={"torso": 14, "head": 4, "upperarm_n": -80, "forearm_n": 0, "hand_n": 127}),
        K(0.8, "out", pel=[10, 8], off=[14, 0], lean=4, b={"torso": 10, "head": 3, "upperarm_n": -40, "forearm_n": 60, "hand_n": 100}),
    ], impact=0.6, plant=True, still=0.9, fx="melee")
    # the door driven forward with his whole weight, tipped into the foe
    d["door_bash"] = clip(0.85, [
        K(0.4, "out", pel=[-10, 10], off=[-8, 0], lean=-4, b={"torso": -8, "head": 2, "upperarm_f": 12, "forearm_f": 10, "door": 4}),
        K(0.55, "snap", pel=[20, 12], off=[40, 0], lean=6, sq=0.97, b={"torso": 8, "head": 4, "upperarm_f": -18, "forearm_f": -14, "hand_f": -4, "door": -14}),
        K(0.72, "lin", pel=[19, 12], off=[40, 0], lean=6, b={"torso": 8, "head": 4, "upperarm_f": -17, "forearm_f": -13, "door": -13}),
        K(0.86, "out", pel=[12, 10], off=[32, 0], lean=4, b={"torso": 6, "head": 3, "upperarm_f": -12, "forearm_f": -10, "door": -6}),
    ], impact=0.55, plant=True, still=0.9, fx="melee")
    d["brace"] = clip(0.75, [
        K(0.2, "out", pel=[-2, 4], b={"door": -3, "head": 2}),
        K(0.32, "snap", pel=[-4, 14], lean=2, sq=0.98, b={"torso": 8, "head": 4, "upperarm_f": -8, "forearm_f": -6, "upperarm_n": 8, "door": 2}),
        K(0.75, "io", pel=[-3, 12], lean=2, sq=0.985, b={"torso": 7, "head": 4, "upperarm_f": -7, "forearm_f": -5, "upperarm_n": 7}),
    ], impact=0.32, plant=True, still=0.9, fx="ward")
    # steps back beside the company, helm turned to them, and plants the door with a slam
    d["interpose"] = clip(0.85, [
        K(0.3, "out", pel=[-8, 6], off=[-30, 0], b={"torso": -4, "head": -4, "upperarm_f": 10, "forearm_f": 8, "door": 3}),
        K(0.45, "snap", pel=[-6, 14], off=[-30, 0], lean=1, sq=0.98, b={"torso": 6, "head": -4, "upperarm_f": 4, "forearm_f": 4, "door": -2}),
        K(0.8, "io", pel=[-5, 10], off=[-22, 0], b={"torso": 4, "head": -3}),
    ], impact=0.45, plant=True, still=0.9, fx="ward")
    # the mace raised high, pumped twice, chest out
    d["rally"] = clip(1.0, [
        K(0.32, "out", pel=[0, -2], lean=-3, sq=1.02, b={"torso": -10, "head": -4, "upperarm_n": -150, "forearm_n": 60, "hand_n": 25}),
        K(0.45, "snap", pel=[0, 2], lean=-2, b={"torso": -8, "head": -3, "upperarm_n": -140, "forearm_n": 60, "hand_n": 30}),
        K(0.58, "snap", pel=[0, -2], lean=-3, sq=1.02, b={"torso": -10, "head": -4, "upperarm_n": -152, "forearm_n": 60, "hand_n": 25}),
        K(0.7, "snap", pel=[0, 2], lean=-2, b={"torso": -8, "head": -3, "upperarm_n": -140, "forearm_n": 60, "hand_n": 30}),
    ], impact=0.45, plant=True, still=0.8, fx="buff")
    # beats the mace on the door's rim twice; the door jolts on each blow
    d["taunt"] = clip(0.85, [
        K(0.2, "out", b={"upperarm_n": 30, "forearm_n": 20, "head": -4}),
        K(0.3, "snap", pel=[2, 4], b={"upperarm_n": -8, "forearm_n": -6, "head": -4, "door": 3}),
        K(0.48, "out", b={"upperarm_n": 30, "forearm_n": 20, "head": -4, "door": -1}),
        K(0.58, "snap", pel=[2, 4], b={"upperarm_n": -8, "forearm_n": -6, "head": 4, "torso": -6, "door": 3}),
    ], impact=0.58, plant=True, still=0.8, fx="hex")
    # the door tips forward as he goes down behind it
    d["death"]["keys"][-1]["b"]["door"] = 60
    # ---- round two
    for k in d["door_bash"]["keys"]:
        if k.get("pel") == [20, 12]:
            k["pel"] = [12, 20]
        if k.get("pel") == [19, 12]:
            k["pel"] = [12, 19]
    d["door_bash"]["keys"][1]["b"]["hand_f"] = 8
    # the beat comes DOWN on the rim: mace cocked up and back, then its head dropped onto the door, twice
    d["taunt"] = clip(0.9, [
        K(0.2, "out", b={"upperarm_n": -15, "forearm_n": -10, "hand_n": -50, "head": -4}),
        K(0.3, "snap", pel=[2, 4], b={"upperarm_n": 10, "forearm_n": 5, "hand_n": 50, "head": -4, "door": 3}),
        K(0.48, "out", b={"upperarm_n": -15, "forearm_n": -10, "hand_n": -50, "head": -4, "door": -1}),
        K(0.58, "snap", pel=[2, 4], b={"upperarm_n": 10, "forearm_n": 5, "hand_n": 50, "head": 4, "torso": -6, "door": 3}),
    ], impact=0.58, plant=True, still=0.8, fx="hex")
    # the mace raised forward of the visor, upright above the rim, then beaten down onto it
    raise_m = arm("bulwark", "n", 50, -40, "mace", -80)
    d["taunt"]["keys"][0]["b"].update(raise_m)
    d["taunt"]["keys"][2]["b"].update(raise_m)
    for k in d["rally"]["keys"]:
        k["b"]["upperarm_n"] = k["b"]["upperarm_n"] + 20   # keep the mace head inside the frame
    # the sweep lands at the waist with the body turned further, distinct from the overhead
    d["wide_swing"]["keys"][1]["b"]["forearm_n"] = -20
    d["wide_swing"]["keys"][2]["b"]["forearm_n"] = -20
    d["wide_swing"]["keys"][3]["b"].update({"upperarm_n": -50, "hand_n": 95, "torso": 18})
    # he steps right back over the hero behind and plants the door
    for k in d["interpose"]["keys"]:
        if k.get("off"):
            k["off"] = [k["off"][0] * 1.5, k["off"][1]]
        k["b"]["head"] = -4
    # the helm stays clear of the door edge when he hunches
    d["brace"]["keys"][1]["b"]["torso"] = 4
    d["brace"]["keys"][2]["b"]["torso"] = 4
    d["idle_dd"]["keys"][0]["b"]["torso"] = 5
    d["idle_dd"]["keys"][1]["b"]["torso"] = 6
    d["slots"] = {"strike": ["overhead", "door_bash"], "heavy": ["door_bash", "overhead"], "sweep": ["wide_swing"], "hex": ["taunt"],
                  "guard": ["brace"], "protect": ["interpose"], "aid": ["interpose"], "self": ["rally"], "focus": ["rally"],
                  "dodge": ["brace"]}
    d["hand"] = "hand_n"
    # ---- round three: the mace rises clear above the door's rim and comes down on it, never through the door
    up_m, down_m = arm("bulwark", "n", -70, -95, "mace", -95), arm("bulwark", "n", -35, -10, "mace", 70)
    for i, m in ((0, up_m), (1, down_m), (2, up_m), (3, down_m)):
        d["taunt"]["keys"][i]["b"].update(m)
    # the door shoved with its top leading, not its foot
    d["door_bash"]["keys"][1]["b"]["hand_f"] = 20
    save("bulwark", d)


# ------------------------------------------------------------------ the Alchemist: the flask in the far hand
# Revision pass (Cole, 2026-12-16): his rest is now LOW READY, the far arm hanging behind the chest with the flask held
# out at belt height (it was raised overhead, staring at the bottle). The far arm is drawn behind the torso, so the
# keys that need it in front of the chest or behind the head set its z; keys set by hand on the old raised rest are
# rebased below so they keep the world angles they were tuned at.
AL_OLD_REST = {"up": -29.5, "fore": -132.1, "prop": 81.3}   # measured on the raised-bottle rig before the change


def _al_rest():
    import fk
    B = fk.Rig("alchemist").B
    s, e, h, p = (B[k]["pivot"] for k in ("upperarm_f", "forearm_f", "hand_f", "flask"))
    tip = fk._far("alchemist", "flask")
    return {"up": fk._ang((e[0] - s[0], e[1] - s[1])), "fore": fk._ang((h[0] - e[0], h[1] - e[1])), "prop": fk._ang((tip[0] - p[0], tip[1] - p[1]))}


def alchemist():
    d = common(0.8, death_arms=dict({"upperarm_n": 20, "forearm_n": 10}, **arm("alchemist", "f", 100, 108)))
    d["dyn"] = {"apron": "skirt", "still": "strap"}
    L = json.load(open(os.path.join(OUT, "..", "rigs_li", "alchemist.json")))["layers"]
    far = [l["name"] for l in L if l["bone"] in ("upperarm_f", "forearm_f", "hand_f", "flask")]
    head0 = min(i for i, l in enumerate(L) if l["bone"] == "head")
    # in front of the chest and the bandolier, behind the head and beard
    behind_head = {n: head0 - 0.9 + i * 0.8 / max(1, len(far)) for i, n in enumerate(far)}
    d["idle"] = clip(2.6, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "hand_f": -6, "forearm_f": 0, "flask": 0}),
        K(0.3, pel=[0, 2], b={"torso": 1, "head": 2, "hand_f": 6, "forearm_f": 3, "flask": 8}),
        K(0.65, pel=[0, 3], b={"torso": 1.5, "head": 1, "hand_f": -2, "forearm_f": -2, "flask": -6}),
    ], loop=True, plant=True)
    # cocked behind the crown, thrown overarm, the arm following through across the body
    d["throw"] = clip(0.75, [
        K(0.36, "out", pel=[-10, 6], lean=-5, b={"torso": -12, "head": -4, "upperarm_f": -55, "forearm_f": -10, "hand_f": 10}),
        K(0.5, "snap", pel=[14, 10], off=[12, 0], lean=5, b={"torso": 12, "head": 4, "upperarm_f": 60, "forearm_f": 22, "hand_f": 15}),
        K(0.64, "out", pel=[12, 10], off=[12, 0], lean=6, b={"torso": 16, "head": 4, "upperarm_f": 100, "forearm_f": 30, "hand_f": 20}),
    ], impact=0.5, release=0.47, plant=True, still=0.9, fx="flask", z=[[0.12, 0.44, behind_head]],
        hide=[[0.48, 0.92, ["@flask"]]])
    # a two-step heave: back foot loaded, the whole body behind it
    d["heave"] = clip(0.95, [
        K(0.36, "out", pel=[-14, 12], off=[-10, 0], lean=-7, sq=0.98, b={"torso": -16, "head": -6, "upperarm_f": -60, "forearm_f": -10, "hand_f": 10}),
        K(0.46, "lin", pel=[-14, 12], off=[-10, 0], lean=-7, b={"torso": -17, "head": -6, "upperarm_f": -62, "forearm_f": -10, "hand_f": 10}),
        K(0.62, "snap", pel=[20, 14], off=[24, 0], lean=7, sq=0.98, b={"torso": 18, "head": 6, "upperarm_f": 80, "forearm_f": 28, "hand_f": 15}),
        K(0.78, "out", pel=[16, 12], off=[22, 0], lean=6, b={"torso": 16, "head": 4, "upperarm_f": 105, "forearm_f": 30, "hand_f": 20}),
    ], impact=0.62, release=0.58, plant=True, still=0.9, fx="flask", z=[[0.12, 0.56, behind_head]],
        hide=[[0.59, 0.95, ["@flask"]]])
    # underarm: the hand swings low and back, then up and forward, releasing in front at head height
    d["lob"] = clip(0.85, [
        K(0.4, "out", pel=[-6, 10], lean=-3, b={"torso": 6, "head": 4, "upperarm_f": 70, "forearm_f": 20, "hand_f": 0}),
        K(0.56, "snap", pel=[6, 0], off=[6, 0], lean=-2, b={"torso": -6, "head": -8, "upperarm_f": -10, "forearm_f": 10, "hand_f": 0}),
        K(0.76, "out", pel=[4, 0], lean=-1, b={"torso": -6, "head": -10, "upperarm_f": -40, "forearm_f": 20, "hand_f": -10}),
    ], impact=0.56, release=0.54, plant=True, still=0.9, fx="flask_high", hide=[[0.55, 0.92, ["@flask"]]])
    # the flask to his lips, tipped back, two gulps, a shudder
    d["drink"] = clip(1.1, [
        K(0.3, "io", pel=[0, 2], b={"upperarm_f": -35, "forearm_f": -45, "hand_f": -50, "head": -18, "torso": -4}),
        K(0.45, "io", pel=[0, 2], b={"upperarm_f": -35, "forearm_f": -48, "hand_f": -70, "head": -26, "torso": -6}),
        K(0.55, "io", pel=[0, 3], b={"upperarm_f": -35, "forearm_f": -48, "hand_f": -72, "head": -22, "torso": -5}),
        K(0.65, "io", pel=[0, 2], b={"upperarm_f": -35, "forearm_f": -48, "hand_f": -74, "head": -27, "torso": -6}),
        K(0.78, "snap", pel=[0, -2], sq=1.02, b={"upperarm_f": -10, "forearm_f": -10, "hand_f": -10, "head": 6, "torso": -8}),
        K(0.86, "snap", b={"head": -4, "torso": -6}),
    ], impact=0.78, plant=True, still=0.9, fx="buff", z=[[0.15, 0.75, behind_head]])
    # turns to the company behind and tosses the draught back over his shoulder, clear of his head
    d["pour"] = clip(0.85, [
        K(0.3, "out", pel=[6, 6], lean=2, b={"torso": 6, "head": 2, "upperarm_f": 40, "forearm_f": 20, "hand_f": 10}),
        K(0.52, "out", pel=[-6, 2], off=[-6, 0], lean=-4, b={"torso": -12, "head": -20, "upperarm_f": -110, "forearm_f": 20, "hand_f": -60}),
        K(0.72, "out", pel=[-4, 2], off=[-4, 0], lean=-3, b={"torso": -10, "head": -16, "upperarm_f": -100, "forearm_f": 20, "hand_f": -50}),
    ], impact=0.5, release=0.5, plant=True, still=0.9, fx="flask_ally", z=[[0.3, 1.0, behind_head]], hide=[[0.51, 0.9, ["@flask"]]])
    # uncorks a vial before him and flicks the fumes at the foe
    d["waft"] = clip(0.85, [
        K(0.3, "io", pel=[2, 2], b={"upperarm_f": 40, "forearm_f": 30, "hand_f": -20, "head": 4, "torso": 4}),
        K(0.45, "snap", pel=[4, 2], b={"upperarm_f": 36, "forearm_f": 26, "hand_f": 20, "head": 2, "torso": 5}),
        K(0.55, "snap", b={"upperarm_f": 40, "forearm_f": 30, "hand_f": -20}),
        K(0.65, "snap", pel=[6, 3], off=[4, 0], b={"upperarm_f": 34, "forearm_f": 24, "hand_f": 30, "torso": 6}),
    ], impact=0.65, release=0.62, plant=True, still=0.8, fx="hex")
    # the whole arm shakes the flask, the body bounces, then he holds it up to the light
    d["shake"] = clip(0.95, [
        K(0.15, "snap", pel=[0, 3], b={"upperarm_f": 8, "forearm_f": 15, "hand_f": 18, "head": 4}),
        K(0.25, "snap", pel=[0, -1], b={"upperarm_f": -8, "forearm_f": -15, "hand_f": -14, "head": 4}),
        K(0.35, "snap", pel=[0, 3], b={"upperarm_f": 8, "forearm_f": 15, "hand_f": 18, "head": 4}),
        K(0.45, "snap", pel=[0, -1], b={"upperarm_f": -8, "forearm_f": -15, "hand_f": -14, "head": 4}),
        K(0.62, "out", pel=[0, -3], sq=1.02, b={"upperarm_f": -20, "forearm_f": 0, "hand_f": 0, "head": -8, "torso": -3}),
    ], impact=0.62, plant=True, still=0.6, fx="buff")
    # hugs the flask to his chest and turns his back to the blow
    d["hunch"] = clip(0.75, [
        K(0.3, "snap", pel=[-6, 18], lean=3, sq=0.98, b={"torso": 16, "head": 14, "upperarm_n": -30, "forearm_n": -40, "upperarm_f": 60, "forearm_f": 30}),
        K(0.75, "io", pel=[-5, 15], lean=2, sq=0.985, b={"torso": 14, "head": 12, "upperarm_n": -26, "forearm_n": -36, "upperarm_f": 56, "forearm_f": 28}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["sidestep"] = clip(0.6, [
        K(0.3, "out", off=[-24, -10], lean=-6, b={"torso": -8, "head": -6, "upperarm_f": 30, "forearm_f": 20}),
        K(0.55, "in", off=[-24, 0], pel=[0, 10], sq=0.97, b={"torso": 4}),
    ], impact=0.3, plant=True, still=0.8, fx="buff")
    # rebase the hand-set far-arm keys above from the old raised rest to the low-ready rest (world angles kept)
    new = _al_rest()
    du0, df0, dp0 = (AL_OLD_REST[k] - new[k] for k in ("up", "fore", "prop"))
    for c in ("throw", "heave", "lob", "drink", "pour", "waft", "shake", "hunch", "sidestep"):
        for k in d[c]["keys"]:
            b = k["b"]
            if any(x in b for x in ("upperarm_f", "forearm_f", "hand_f")):
                b["upperarm_f"] = round(b.get("upperarm_f", 0) + du0, 1)
                b["forearm_f"] = round(b.get("forearm_f", 0) + df0 - du0, 1)
                b["hand_f"] = round(b.get("hand_f", 0) + dp0 - df0, 1)
    # ---- round two
    up = 80   # the flask upright in his fist
    # cocked up behind the head with his face clear
    d["throw"]["keys"][0]["b"].update(arm("alchemist", "f", -110, -160, "flask", 60))
    d["heave"]["keys"][0]["b"].update(arm("alchemist", "f", -110, -160, "flask", 60))
    d["heave"]["keys"][1]["b"].update(arm("alchemist", "f", -112, -162, "flask", 60))
    d["heave"]["keys"].insert(0, K(0.22, "io", pel=[-6, 14], b={"upperarm_n": -60, "forearm_n": -60, "torso": 4}))
    d["heave"]["keys"].append(K(0.9, "lin", pel=[16, 12], off=[22, 0], lean=6, b={"torso": 16, "head": 4, "upperarm_f": 105, "forearm_f": 30, "hand_f": 20}))
    # the lob releases while the hand is in front and rising, and the arm stops short of his head
    d["lob"]["release"] = 0.48
    d["lob"]["hide"] = [[0.49, 0.92, ["@flask"]]]
    d["lob"]["keys"][2]["b"].update({"upperarm_f": -40, "forearm_f": 20, "hand_f": -10})
    # the draught tossed back at shoulder height to the hero behind, drawn in front of the still
    d["pour"]["keys"][1]["b"].update(dict(arm("alchemist", "f", 190, 185, "flask", up), head=-8, torso=-10))
    d["pour"]["keys"][2]["b"].update(dict(arm("alchemist", "f", 188, 180, "flask", up), head=-8, torso=-8))
    d["pour"]["z"] = [[0.3, 1.0, behind_head]]
    # hugged to the chest, hunched over it
    d["hunch"]["keys"][0]["b"].update(dict(arm("alchemist", "f", 110, -60, "flask", up), torso=19))
    d["hunch"]["keys"][1]["b"].update(dict(arm("alchemist", "f", 108, -58, "flask", up), torso=18))
    # shake: the flask brought down to the chest, shaken hard, then raised high
    chest = arm("alchemist", "f", 80, -30, "flask", up)
    hi = arm("alchemist", "f", -80, -100, "flask", up)
    d["shake"] = clip(1.0, [
        K(0.15, "io", pel=[0, 3], b=dict(chest, head=6)),
        K(0.24, "snap", pel=[0, 5], b={**chest, "hand_f": chest["hand_f"] + 25, "head": 6}),
        K(0.32, "snap", pel=[0, 2], b={**chest, "hand_f": chest["hand_f"] - 25, "head": 6}),
        K(0.4, "snap", pel=[0, 5], b={**chest, "hand_f": chest["hand_f"] + 25, "head": 6}),
        K(0.48, "snap", pel=[0, 2], b={**chest, "hand_f": chest["hand_f"] - 25, "head": 6}),
        K(0.66, "out", pel=[0, -4], sq=1.03, b=dict(hi, head=-10, torso=-4)),
        K(0.8, "lin", pel=[0, -4], sq=1.03, b=dict(hi, head=-10, torso=-4)),
    ], impact=0.66, plant=True, still=0.6, fx="buff")
    # from the low-ready rest the cocking arm rises out in front, straight, and over the crown to behind the head, so
    # the flask clears his face instead of sweeping through it (motion audit, 2026-12-16)
    raise_f = arm("alchemist", "f", -88, -100, "flask", 90)   # the bottle still hangs from his fist by its neck
    d["throw"]["keys"].insert(0, K(0.2, "io", pel=[-4, 3], lean=-2, b=dict(raise_f, torso=-4, head=-2)))
    d["heave"]["keys"].insert(1, K(0.3, "io", pel=[-8, 8], off=[-4, 0], lean=-3, b=dict(raise_f, torso=-8, head=-3)))
    d["slots"] = {"strike": ["throw"], "heavy": ["heave"], "sweep": ["lob"], "hex": ["waft"],
                  "guard": ["hunch"], "protect": ["pour"], "aid": ["pour"], "self": ["drink"], "focus": ["shake"],
                  "dodge": ["sidestep"]}
    d["hand"] = "flask"
    # ---- round three: a true underarm lob, low and back by the hip, released in front at head height
    d["lob"] = clip(0.85, [
        K(0.36, "out", pel=[-6, 10], lean=-3, b=dict(arm("alchemist", "f", 110, 95), torso=6, head=4)),
        K(0.5, "snap", pel=[6, 2], off=[6, 0], lean=-2, b=dict(arm("alchemist", "f", 25, -30), torso=-6, head=-8)),
        K(0.74, "out", pel=[4, 0], lean=-1, b=dict(arm("alchemist", "f", 0, -50), torso=-5, head=-10)),
    ], impact=0.56, release=0.5, plant=True, still=0.9, fx="flask_high", hide=[[0.51, 0.92, ["@flask"]]])
    d["drink"]["impact"] = 0.5
    # hugged to his chest or shaken before it: the far arm comes in front of the chest
    d["hunch"]["z"] = [[0.05, 1.0, behind_head]]
    d["shake"]["z"] = [[0.05, 1.0, behind_head]]
    d["waft"]["z"] = [[0.1, 0.9, behind_head]]
    # ---- a swing that keeps hold (Corked Bottle, 2026-12-09): the bottle gripped by the neck, cocked up behind the
    # shoulder, brought down onto the foe with a step, and carried through low. It never leaves the hand (no release,
    # nothing hidden), so the card lands as a blow, not a throw.
    d["bottle_swing"] = clip(0.85, [
        K(0.3, "out", pel=[-12, 8], off=[-8, 0], lean=-6, sq=0.99, b=dict(arm("alchemist", "f", -140, -165, "flask", -170), torso=-12, head=-4)),
        K(0.4, "lin", pel=[-12, 8], off=[-8, 0], lean=-6, b=dict(arm("alchemist", "f", -142, -167, "flask", -172), torso=-13, head=-4)),
        K(0.5, "snap", pel=[16, 8], off=[26, 0], lean=5, sq=0.99, b=dict(arm("alchemist", "f", -10, -30, "flask", -20), torso=8, head=2)),
        K(0.66, "out", pel=[14, 10], off=[24, 0], lean=5, b=dict(arm("alchemist", "f", 60, 40, "flask", 80), torso=14, head=4)),
        K(0.8, "io", pel=[8, 6], off=[14, 0], lean=3, b=dict(arm("alchemist", "f", 50, 32, "flask", 70), torso=8, head=2)),
    ], impact=0.5, plant=True, still=0.9, fx="melee", z=[[0.1, 0.46, behind_head]])
    d["bottle_swing"]["keys"].insert(0, K(0.16, "io", pel=[-4, 3], lean=-2, b=dict(raise_f, torso=-4, head=-2)))
    # keep each far-arm bone's keyed angle within a half turn of the key before it (from rest), so no key spins the
    # flask the long way round through a wrapped angle
    for c in d.values():
        if not isinstance(c, dict) or "keys" not in c:
            continue
        prev = {"upperarm_f": 0.0, "forearm_f": 0.0}
        for k in c["keys"]:
            for bn in prev:
                if bn in k.get("b", {}):
                    v = k["b"][bn]
                    while v - prev[bn] > 180:
                        v -= 360
                    while v - prev[bn] < -180:
                        v += 360
                    k["b"][bn] = round(v, 1)
                    prev[bn] = v
    # the draught tossed back over his shoulder: the arm goes up and over, not down past his hip (as before the rebase)
    for k in d["pour"]["keys"][1:]:
        k["b"]["upperarm_f"] = round(k["b"]["upperarm_f"] - 360, 1)
    for c in d.values():   # nothing may end far round from rest, or the return to idle spins it the wrong way
        if isinstance(c, dict) and c.get("keys"):
            last = c["keys"][-1].get("b", {})
            for bn in ("upperarm_f", "forearm_f", "hand_f"):
                assert abs(last.get(bn, 0)) <= 240, (bn, last)
    save("alchemist", d)


# ------------------------------------------------------------------ the Elementalist: book in the far hand, the sign in the near
# The sign is levelled so its flame always burns upward; his reach is the whole arm, out of the robe's outline.
def elementalist():
    d = common(0.7, robed=True, death_arms={"upperarm_n": 30, "forearm_n": 40, "upperarm_f": 20, "forearm_f": 20})
    d["dyn"] = {"skirt": "skirt", "satchel": "strap"}
    d["level"] = {"sign": 1.0}
    d["floor"] = ["skirt"]
    d["idle"] = clip(2.8, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "hand_n": -3, "hand_f": 0}),
        K(0.5, pel=[0, 2], b={"torso": 1.5, "head": 2, "hand_n": 3, "hand_f": 2}),
    ], loop=True, plant=True)
    # the sign drawn back by his ear, then pushed straight out at the foe
    d["cast"] = clip(0.7, [
        K(0.32, "out", pel=[-6, 4], lean=-3, b={"torso": -6, "head": -2, "upperarm_n": 15, "forearm_n": 35, "hand_n": 0}),
        K(0.46, "snap", pel=[12, 8], off=[10, 0], lean=4, b={"torso": 10, "head": 2, "upperarm_n": -60, "forearm_n": -5, "hand_n": -20}),
        K(0.7, "out", pel=[8, 6], off=[6, 0], lean=2, b={"torso": 7, "upperarm_n": -54, "forearm_n": -5, "hand_n": -16}),
    ], impact=0.46, release=0.46, plant=True, still=0.9, fx="bolt")
    # the sign raised overhead, a beat, then brought down and out with the arm straight
    d["invoke"] = clip(1.0, [
        K(0.36, "out", pel=[0, -4], lean=-4, sq=1.02, b={"torso": -8, "head": -12, "upperarm_n": -110, "forearm_n": -10, "upperarm_f": -15, "forearm_f": -10}),
        K(0.46, "lin", pel=[0, -4], lean=-4, sq=1.02, b={"torso": -8, "head": -12, "upperarm_n": -112, "forearm_n": -10, "upperarm_f": -15, "forearm_f": -10}),
        K(0.6, "snap", pel=[14, 12], off=[14, 0], lean=5, b={"torso": 10, "head": 6, "upperarm_n": -55, "forearm_n": 15, "upperarm_f": -5}),
        K(0.82, "out", pel=[10, 10], off=[10, 0], lean=3, b={"torso": 8, "head": 4, "upperarm_n": -50, "forearm_n": 12}),
    ], impact=0.6, release=0.6, plant=True, still=0.9, fx="bolt_big")
    # a level arc: from across the chest, out to full reach, carried up and back
    d["sweep_arc"] = clip(0.9, [
        K(0.32, "out", pel=[-8, 4], lean=-4, b={"torso": -10, "head": -2, "upperarm_n": 25, "forearm_n": 30, "hand_n": 0}),
        K(0.5, "snap", pel=[12, 8], off=[8, 0], lean=4, b={"torso": 10, "upperarm_n": -60, "forearm_n": 0, "hand_n": -10}),
        K(0.72, "out", pel=[8, 6], lean=2, b={"torso": 6, "head": -4, "upperarm_n": -100, "forearm_n": -10}),
    ], impact=0.5, release=0.48, plant=True, still=0.9, fx="wave")
    # the arm held fully out at the foe
    d["point"] = clip(0.7, [
        K(0.3, "out", pel=[4, 2], b={"torso": 4, "head": 2, "upperarm_n": -70, "forearm_n": -10, "hand_n": -10}),
        K(0.75, "io", pel=[4, 2], b={"torso": 4, "head": 2, "upperarm_n": -68, "forearm_n": -10, "hand_n": -10}),
    ], impact=0.36, release=0.34, plant=True, still=0.8, fx="hex")
    # offers the flame back over his shoulder to the company
    d["offer_sign"] = clip(0.8, [
        K(0.35, "io", pel=[-4, 2], off=[-6, 0], lean=-3, b={"torso": -8, "head": -12, "upperarm_n": 60, "forearm_n": -20}),
        K(0.7, "io", pel=[-4, 2], off=[-6, 0], lean=-3, b={"torso": -8, "head": -12, "upperarm_n": 62, "forearm_n": -20}),
    ], impact=0.45, plant=True, still=0.8, fx="ward")
    # the sign raised overhead, rising onto his toes, the flame flaring (also when his course changes)
    d["attune"] = clip(0.85, [
        K(0.4, "out", pel=[0, -6], sq=1.03, b={"head": -10, "torso": -4, "upperarm_n": -110, "forearm_n": 0}),
        K(0.55, "back", pel=[0, -6], sq=1.035, b={"head": -12, "torso": -5, "upperarm_n": -115, "forearm_n": 0}),
    ], impact=0.5, plant=True, still=0.8, fx="buff")
    # the book thrust out at arm's length, face-out, like a shield; he leans away
    d["ward_book"] = clip(0.75, [
        K(0.3, "snap", pel=[-6, 6], lean=-3, b={"torso": -6, "head": -6, "upperarm_f": -55, "forearm_f": -10, "hand_f": 60}),
        K(0.75, "io", pel=[-5, 5], lean=-2, b={"torso": -5, "head": -5, "upperarm_f": -52, "forearm_f": -10, "hand_f": 58}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["sidestep"] = clip(0.6, [
        K(0.3, "out", off=[-22, -8], lean=-5, b={"torso": -6, "head": -4}),
        K(0.55, "in", off=[-22, 0], pel=[0, 8], sq=0.97),
    ], impact=0.3, plant=True, still=0.8, fx="buff")
    # ---- round two: arms posed by screen direction (his near elbow is bent ~125 degrees at rest)
    def na(u, f):
        return arm("elementalist", "n", u, f)
    d["cast"]["keys"][0]["b"].update(na(100, -30))
    d["cast"]["keys"][1]["b"].update(na(-5, -5))
    d["cast"]["keys"][2]["b"].update(na(0, 0))
    d["point"]["keys"][0]["b"].update(na(-8, -8))
    d["point"]["keys"][1]["b"].update(na(-6, -6))
    d["invoke"]["keys"][0]["b"].update(na(-2, -67))
    d["invoke"]["keys"][1]["b"].update(na(-4, -69))
    d["invoke"]["keys"][2]["b"].update(na(15, 15))
    d["invoke"]["keys"][3]["b"].update(na(18, 18))
    d["sweep_arc"]["keys"][0]["b"].update(na(130, 110))
    d["sweep_arc"]["keys"][1]["b"].update(na(0, 0))
    d["sweep_arc"]["keys"][2]["b"].update(na(-30, -75))
    d["attune"]["keys"][0]["b"].update(na(10, -60))
    d["attune"]["keys"][1]["b"].update(na(8, -62))
    d["offer_sign"]["keys"][0]["b"].update(na(185, 180))
    d["offer_sign"]["keys"][1]["b"].update(na(183, 178))
    d["ward_book"]["keys"][0]["b"].update(arm("elementalist", "f", -5, -5, "book", -90))
    d["ward_book"]["keys"][1]["b"].update(arm("elementalist", "f", -3, -3, "book", -90))
    for k in d["ward_book"]["keys"]:
        k["b"].update(na(70, -10))   # the flame kept at chest height, clear of his jaw
    d["slots"] = {"strike": ["cast"], "heavy": ["invoke"], "sweep": ["sweep_arc"], "hex": ["point"],
                  "guard": ["ward_book"], "protect": ["ward_book"], "aid": ["offer_sign"], "self": ["attune"], "focus": ["attune"],
                  "dodge": ["sidestep"]}
    d["hand"] = "sign"
    # ---- round three: the arc starts across the chest (clear of the satchel), the cast is drawn back by the ear,
    # the attune lifts the sign high on his toes, and the sign is held low and aside while the book wards
    d["sweep_arc"]["keys"][0]["b"].update(na(35, -125))
    d["cast"]["keys"][0]["b"].update(na(120, -30))
    d["attune"]["keys"][0]["b"].update(na(-70, -90))
    d["attune"]["keys"][1]["b"].update(na(-72, -92))
    d["attune"]["keys"][0]["pel"] = [0, -10]
    d["attune"]["keys"][1]["pel"] = [0, -10]
    for k in d["ward_book"]["keys"]:
        k["b"].update(na(70, 40))
    save("elementalist", d)


# ------------------------------------------------------------------ the Hexweaver: pin raised in the far hand, poppet in the near
# The poppet stays where she holds it at rest so the pin lands in its chest.
def hexweaver():
    d = common(0.7, death_arms={"upperarm_n": 20, "forearm_n": 20, "upperarm_f": 40, "forearm_f": 50})
    d["dyn"] = {"skirt": "skirt", "plait": "hang"}
    # the pin arm in screen directions (the redrawn arm of 2026-12-22 rises from its own shoulder beside the neck): wound
    # up over the crown, then driven down so the pin lands in the poppet's chest
    W = lambda up, fore, pin=40: arm("hexweaver", "f", up, fore, "pin", pin)
    ST = W(-92, 21, 104)
    d["idle"] = clip(2.2, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "forearm_f": 0, "hand_n": 0, "poppet": 0}),
        K(0.3, pel=[1, 3], b={"torso": 1, "head": -3, "forearm_f": -4, "hand_n": 3, "poppet": 4}),
        K(0.6, pel=[0, 1], b={"torso": 0.5, "head": 2, "forearm_f": 2, "hand_n": -2, "poppet": -3}),
    ], loop=True, plant=True)
    d["stab"] = clip(0.75, [
        K(0.34, "out", pel=[-2, -2], lean=-2, b={"torso": -6, "head": -6, **W(-102, -44)}),
        K(0.46, "snap", pel=[4, 6], lean=2, b={"torso": 6, "head": 4, **ST, "poppet": 0}),
        K(0.54, "snap", pel=[4, 6], lean=2, b={"torso": 6, "head": 4, **ST, "poppet": 20}),
        K(0.76, "out", pel=[2, 4], lean=1, b={"torso": 4, "head": -4, **W(-95, 14, 104), "poppet": 0}),
    ], impact=0.46, plant=True, still=0.9, fx="hex")
    # three stabs, each from higher and quicker, the last driven home and held
    d["stab_thrice"] = clip(1.05, [
        K(0.14, "out", b={**W(-94, -24), "head": -4}),
        K(0.24, "snap", pel=[2, 4], b={**ST, "head": 4, "torso": 4}),
        K(0.34, "out", b={**W(-100, -38), "head": -4, "torso": 0}),
        K(0.42, "snap", pel=[2, 6], b={**ST, "head": 4, "torso": 6}),
        K(0.52, "out", b={**W(-108, -52), "head": -6, "torso": -4}),
        K(0.6, "snap", pel=[4, 12], lean=3, b={**ST, "head": 4, "torso": 12, "poppet": 20}),
        K(0.8, "lin", pel=[4, 12], lean=3, b={**ST, "head": 4, "torso": 12, "poppet": 10}),
    ], impact=0.6, plant=True, still=0.9, fx="hex", hits=[0.24, 0.42, 0.6])
    # the poppet thrust up before her face and shaken; the pin arm comes down out of the way
    d["raise_poppet"] = clip(0.95, [
        K(0.36, "out", pel=[0, -4], lean=-4, b={"torso": -8, "head": -10, "upperarm_n": -92, "forearm_n": 76, "hand_n": 12, "upperarm_f": 25}),
        K(0.48, "snap", pel=[0, -4], lean=-4, b={"torso": -8, "head": -12, "upperarm_n": -94, "forearm_n": 76, "hand_n": 12, "poppet": 14, "upperarm_f": 25}),
        K(0.58, "snap", b={"torso": -8, "head": -10, "upperarm_n": -92, "forearm_n": 76, "hand_n": 12, "poppet": -12, "upperarm_f": 25}),
        K(0.68, "snap", b={"torso": -8, "head": -12, "upperarm_n": -94, "forearm_n": 76, "hand_n": 12, "poppet": 14, "upperarm_f": 25}),
    ], impact=0.48, plant=True, still=0.9, fx="hex_all")
    # the poppet to her ear, the pin lowered; a giggling shiver
    d["whisper"] = clip(0.9, [
        K(0.35, "io", pel=[0, 4], b={"torso": 6, "head": 12, "upperarm_n": -40, "forearm_n": 30, "upperarm_f": 10}),
        K(0.5, "snap", pel=[0, 3], b={"torso": 5, "head": 10, "upperarm_n": -40, "forearm_n": 30, "upperarm_f": 10}),
        K(0.58, "snap", pel=[0, 4], b={"torso": 7, "head": 12, "upperarm_n": -40, "forearm_n": 30, "upperarm_f": 10}),
        K(0.66, "snap", pel=[0, 3], b={"torso": 5, "head": 11, "upperarm_n": -40, "forearm_n": 30, "upperarm_f": 10}),
    ], impact=0.5, plant=True, still=0.8, fx="buff")
    # head turned back to the company, the poppet held out behind her at shoulder height
    d["offer"] = clip(0.85, [
        K(0.4, "io", pel=[-6, 2], off=[-8, 0], lean=-2, b={"torso": -8, "head": -14, "upperarm_n": 80, "forearm_n": -20}),
        K(0.72, "io", pel=[-5, 2], off=[-6, 0], lean=-2, b={"torso": -8, "head": -14, "upperarm_n": 78, "forearm_n": -20}),
    ], impact=0.45, plant=True, still=0.8, fx="ward")
    # balled up, the pin turned away from her own face, trembling
    d["cower"] = clip(0.8, [
        K(0.28, "snap", pel=[-6, 14], lean=3, sq=0.98, b={"torso": 14, "head": 14, "upperarm_f": 20, "forearm_f": 30, "hand_f": -50}),
        K(0.45, "lin", pel=[-6, 13], lean=3, b={"torso": 13, "head": 15, "upperarm_f": 20, "forearm_f": 30, "hand_f": -50}),
        K(0.55, "lin", pel=[-5, 14], lean=3, b={"torso": 14, "head": 13, "upperarm_f": 20, "forearm_f": 30, "hand_f": -50}),
        K(0.8, "io", pel=[-5, 12], lean=2, b={"torso": 12, "head": 14, "upperarm_f": 18, "forearm_f": 26, "hand_f": -46}),
    ], impact=0.28, plant=True, still=0.9, fx="ward")
    # a low scuttle back
    d["scuttle"] = clip(0.6, [
        K(0.25, "out", off=[-14, 0], pel=[0, 10], lean=-2, b={"torso": 8, "head": 6}),
        K(0.5, "out", off=[-28, 0], pel=[0, 12], b={"torso": 10, "head": 8}),
    ], impact=0.25, plant=True, still=0.8, fx="buff")
    # ---- round two
    d["offer"]["keys"][0]["b"].update(arm("hexweaver", "n", 200, 190, "poppet", -90))
    d["offer"]["keys"][1]["b"].update(arm("hexweaver", "n", 198, 188, "poppet", -90))
    up = arm("hexweaver", "n", 12, -33, "poppet", -78)
    pin = arm("hexweaver", "f", 60, 100, "pin", 90)
    for k in d["raise_poppet"]["keys"]:
        pop = k["b"].get("poppet", 0)
        k["b"].update(up)
        k["b"].update(pin)
        k["b"].update({"torso": -12, "head": -6, "poppet": pop})
    d["slots"] = {"strike": ["stab"], "heavy": ["stab_thrice"], "sweep": ["raise_poppet"], "hex": ["stab", "raise_poppet"],
                  "guard": ["cower"], "protect": ["offer"], "aid": ["offer"], "self": ["whisper"], "focus": ["whisper"],
                  "dodge": ["scuttle"]}
    d["hand"] = "poppet"
    # ---- round three: the pin lowered out of the way while she whispers; turned down and away when she cowers
    for k in d["whisper"]["keys"]:
        k["b"].update(arm("hexweaver", "f", 85, 100, "pin", 95))
    for k in d["cower"]["keys"]:
        k["b"].update(arm("hexweaver", "f", 30, 95, "pin", 60))
    save("hexweaver", d)


# ------------------------------------------------------------------ the Oracle: hourglass hanging from the near hand
# The hourglass hangs on its chain (a gravity pendulum: it lags the hand and swings when the hand stops); the robe
# panel she holds hangs too. Her reach is the forearm about the elbow at chest height.
def oracle():
    d = common(0.7, robed=True, death_arms={"upperarm_n": 20, "forearm_n": 40, "upperarm_f": 10})
    d["dyn"] = {"skirt": "skirt", "cape": "cape", "hourglass": "hang", "robe_front": "sleeve"}
    d["floor"] = ["skirt", "robe_front"]
    d["idle"] = clip(3.2, [
        K(0.0, pel=[0, 0], sq=1.0, b={"torso": 0, "head": 0, "forearm_n": 0}),
        K(0.5, pel=[0, 2], sq=1.01, b={"torso": 1.5, "head": 1.5, "forearm_n": 3}),
    ], loop=True, plant=True)
    # a jab of the hand that flings the glass forward on its chain
    d["thrust_glass"] = clip(0.7, [
        K(0.32, "out", pel=[-6, 4], lean=-3, b={"torso": -6, "upperarm_n": 10, "forearm_n": -10}),
        K(0.44, "snap", pel=[12, 8], off=[10, 0], lean=4, b={"torso": 8, "head": 3, "upperarm_n": -15, "forearm_n": 55}),
        K(0.7, "out", pel=[8, 6], off=[6, 0], lean=2, b={"torso": 5, "upperarm_n": -12, "forearm_n": 48}),
    ], impact=0.44, release=0.44, plant=True, still=0.9, fx="sand")
    # the glass lifted high over her head, held, then swung down at the foe on its chain
    d["turn_glass"] = clip(1.05, [
        K(0.34, "io", pel=[0, -4], lean=-3, sq=1.02, b={"torso": -6, "head": -10, "upperarm_n": -70, "forearm_n": 10}),
        K(0.5, "lin", pel=[0, -4], lean=-3, sq=1.02, b={"torso": -6, "head": -12, "upperarm_n": -72, "forearm_n": 10}),
        K(0.64, "snap", pel=[14, 10], off=[16, 0], lean=5, b={"torso": 9, "head": 4, "upperarm_n": -15, "forearm_n": 55}),
        K(0.86, "out", pel=[8, 6], off=[10, 0], b={"torso": 5, "upperarm_n": -10, "forearm_n": 40}),
    ], impact=0.64, release=0.64, plant=True, still=0.9, fx="sand_big")
    # a wide arc of the glass on its chain, over and out
    d["sweep_glass"] = clip(0.95, [
        K(0.34, "out", pel=[-8, 4], lean=-4, b={"torso": -8, "upperarm_n": 30, "forearm_n": -40}),
        K(0.54, "snap", pel=[10, 6], off=[8, 0], lean=4, b={"torso": 8, "upperarm_n": -60, "forearm_n": 60}),
        K(0.76, "out", pel=[6, 4], lean=1, b={"torso": 4, "head": -6, "upperarm_n": -90, "forearm_n": 40}),
    ], impact=0.54, release=0.54, plant=True, still=0.9, fx="sand_wave")
    # holds the glass out to the foe, still, and reads it
    d["omen"] = clip(0.85, [
        K(0.32, "out", pel=[2, 0], b={"torso": 3, "head": 6, "upperarm_n": -20, "forearm_n": 40}),
        K(0.75, "io", pel=[2, 0], b={"torso": 3, "head": 8, "upperarm_n": -20, "forearm_n": 42}),
    ], impact=0.45, release=0.42, plant=True, still=0.8, fx="hex")
    # the glass raised before the blindfold, then her head snaps to the foes
    d["peer"] = clip(0.95, [
        K(0.36, "io", pel=[0, -2], sq=1.02, b={"head": -12, "torso": -2, "upperarm_n": -30, "forearm_n": 10}),
        K(0.62, "io", pel=[0, -2], sq=1.02, b={"head": -12, "torso": -2, "upperarm_n": -30, "forearm_n": 12}),
        K(0.74, "snap", b={"head": 4, "torso": 3, "upperarm_n": -10, "forearm_n": 6}),
    ], impact=0.74, plant=True, still=0.8, fx="buff")
    # turns to the company and holds the glass back to them at chest height
    d["bless"] = clip(0.85, [
        K(0.38, "io", pel=[-4, 2], off=[-6, 0], lean=-2, b={"torso": -6, "head": -18, "upperarm_n": 70, "forearm_n": -30}),
        K(0.72, "io", pel=[-4, 2], off=[-6, 0], lean=-2, b={"torso": -6, "head": -18, "upperarm_n": 72, "forearm_n": -30}),
    ], impact=0.45, plant=True, still=0.8, fx="ward")
    # the robe panel swept up before her like a curtain
    d["veil"] = clip(0.75, [
        K(0.3, "snap", pel=[-4, 8], lean=2, b={"torso": 8, "head": 8, "upperarm_f": -80, "forearm_f": -40, "upperarm_n": 6, "forearm_n": -10}),
        K(0.75, "io", pel=[-3, 6], lean=2, b={"torso": 7, "head": 8, "upperarm_f": -76, "forearm_f": -38, "upperarm_n": 5, "forearm_n": -8}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    # ---- round two
    d["bless"]["keys"][0]["b"].update(arm("oracle", "n", 175, 160))
    d["bless"]["keys"][1]["b"].update(arm("oracle", "n", 173, 158))
    d["peer"]["keys"][0]["b"].update(arm("oracle", "n", -20, -40))
    d["peer"]["keys"][1]["b"].update(arm("oracle", "n", -20, -40))
    # the panel held before her like a curtain, hanging from the hand
    d["dyn"]["robe_front"] = "panel"
    for k in d["veil"]["keys"]:
        k["b"].update({"upperarm_f": -60, "forearm_f": -60})
        k["b"].update(arm("oracle", "n", 40, -30))   # the glass hand away from her mouth
    # the glass flung out at the moment of impact, settling back on its chain
    d["thrust_glass"]["keys"][1]["b"]["hourglass"] = -45
    d["thrust_glass"]["keys"][2]["e"] = "back"
    d["turn_glass"]["keys"][2]["b"]["hourglass"] = -45
    # the turn: the glass flipped over at the top of the raise, then righted as it swings down
    # a quick full turn on its chain at the top of the raise (four frames), then it hangs again
    d["turn_glass"]["keys"][0]["b"]["hourglass"] = 0
    d["turn_glass"]["keys"][1]["b"]["hourglass"] = 0
    d["turn_glass"]["keys"].insert(2, K(0.56, "lin", b={"hourglass": 360}))
    d["turn_glass"]["keys"][3]["b"]["hourglass"] = 360 - 45
    d["turn_glass"]["keys"][4]["b"]["hourglass"] = 360
    d["turn_glass"]["keys"].append(K(1.0, "lin", b={"hourglass": 360}))
    d["slots"] = {"strike": ["thrust_glass"], "heavy": ["turn_glass"], "sweep": ["sweep_glass"], "hex": ["omen"],
                  "guard": ["veil"], "protect": ["bless"], "aid": ["bless"], "self": ["peer"], "focus": ["peer"],
                  "dodge": ["veil"]}
    d["hand"] = "hourglass"
    # ---- round three: the sweep goes over the head first and comes down and out at the foe on impact
    d["sweep_glass"] = clip(0.95, [
        K(0.34, "out", pel=[-8, 4], lean=-4, b={"torso": -8, "head": -6, "upperarm_n": -85, "forearm_n": 25}),
        K(0.54, "snap", pel=[10, 6], off=[8, 0], lean=4, b={"torso": 8, "upperarm_n": -12, "forearm_n": 55, "hourglass": -40}),
        K(0.76, "out", pel=[6, 4], lean=2, b={"torso": 5, "upperarm_n": 15, "forearm_n": 40}),
    ], impact=0.54, release=0.54, plant=True, still=0.9, fx="sand_wave")
    # the veil: the hand lifted to face height, the panel hanging from it like a curtain before her
    for k in d["veil"]["keys"]:
        k["b"].update(arm("oracle", "f", -25, -75))
    # the omen: the glass held up at arm's length and turned to be read, distinct from peer
    d["omen"]["keys"][0]["b"].update({"upperarm_n": -45, "forearm_n": 30, "hourglass": 25})
    d["omen"]["keys"][1]["b"].update({"upperarm_n": -45, "forearm_n": 32, "hourglass": 30})
    save("oracle", d)


# ------------------------------------------------------------------ the Vessel: upright, palms open
# His upper arms are long hanging sleeves (a big turn swings them like planks) and his forearms are already bent far
# at rest, so the far forearm may only fold ~60 more (negative) and the near ~65 (positive). The spine stays upright.
def vessel():
    d = common(0.4, upright=True, robed=True, death_arms={"upperarm_f": -8, "forearm_f": -45, "hand_f": 30, "upperarm_n": 8, "forearm_n": 45, "hand_n": -30})
    d["dyn"] = {"skirt": "skirt", "cord_tails": "cloth", "sleeve_f": "sleeve", "sleeve_n": "sleeve"}
    d["floor"] = ["skirt"]
    d["idle_dd"] = clip(3.8, [
        K(0.0, pel=[0, 4], b={"torso": 1, "head": 10, "forearm_n": -6, "forearm_f": 8}),
        K(0.5, pel=[0, 6], sq=0.99, b={"torso": 1, "head": 12, "forearm_n": -8, "forearm_f": 10}),
    ], loop=True, plant=True)
    d["idle"] = clip(4.0, [
        K(0.0, pel=[0, 0], sq=1.0, b={"torso": 0, "head": 0, "forearm_n": 0, "forearm_f": 0, "nimbus": -2}),
        K(0.5, pel=[0, 2], sq=1.012, b={"torso": 0.5, "head": 1, "forearm_n": 3, "forearm_f": -3, "nimbus": 2}),
    ], loop=True, plant=True)
    # a step and an open palm pushed at the foe at chest height
    d["open_hand"] = clip(0.75, [
        K(0.32, "io", pel=[-4, 2], b={"torso": -2, "forearm_f": -25, "hand_f": 10}),
        K(0.48, "io", pel=[12, 6], off=[20, 0], lean=2, b={"torso": 3, "head": 2, "upperarm_f": -25, "forearm_f": 20, "hand_f": -20}),
        K(0.72, "io", pel=[9, 4], off=[16, 0], lean=1, b={"torso": 2, "upperarm_f": -22, "forearm_f": 18, "hand_f": -18}),
    ], impact=0.48, release=0.48, plant=True, still=0.9, fx="light")
    # a conduit: one palm to heaven, the other pushed out at shoulder height; he rises, then steps
    d["both_palms"] = clip(0.95, [
        K(0.36, "io", pel=[0, -4], sq=1.02, b={"head": -8, "upperarm_n": -10, "forearm_n": 42, "hand_n": -34, "forearm_f": -20}),
        K(0.56, "io", pel=[14, 4], off=[22, 0], lean=2, sq=1.02, b={"head": 0, "upperarm_n": -12, "forearm_n": 45, "hand_n": -36, "upperarm_f": -25, "forearm_f": 15, "hand_f": -20, "nimbus": 8}),
        K(0.8, "io", pel=[10, 3], off=[18, 0], lean=1, b={"upperarm_n": -10, "forearm_n": 42, "hand_n": -34, "upperarm_f": -22, "forearm_f": 12, "hand_f": -18}),
    ], impact=0.56, release=0.56, plant=True, still=0.9, fx="light_big")
    # orans: both forearms wide and up, rising, held
    d["spread"] = clip(1.0, [
        K(0.4, "io", pel=[0, 0], sq=1.02, b={"head": -10, "upperarm_f": -20, "forearm_f": -40, "upperarm_n": 20, "forearm_n": 40, "nimbus": 10}),
        K(0.56, "io", pel=[0, 0], sq=1.03, b={"head": -12, "upperarm_f": -22, "forearm_f": -44, "upperarm_n": 22, "forearm_n": 44, "nimbus": -6}),
        K(0.8, "io", pel=[0, 0], sq=1.025, b={"head": -10, "upperarm_f": -20, "forearm_f": -40, "upperarm_n": 20, "forearm_n": 40}),
    ], impact=0.56, release=0.54, plant=True, still=0.9, fx="light_wave")
    # draws a course into himself: both hands close on the heart, head bowed
    d["take_in"] = clip(0.9, [
        K(0.3, "io", pel=[2, 0], b={"forearm_f": 20, "head": -4}),
        K(0.6, "io", pel=[-2, 4], b={"torso": 2, "head": 14, "upperarm_f": -14, "forearm_f": -42, "hand_f": 30, "upperarm_n": 12, "forearm_n": 43, "hand_n": -30}),
        K(0.8, "io", pel=[-2, 4], b={"torso": 2, "head": 12, "upperarm_f": -12, "forearm_f": -40, "hand_f": 28, "upperarm_n": 10, "forearm_n": 41, "hand_n": -28}),
    ], impact=0.6, plant=True, still=0.9, fx="buff")
    # head turned back, the near hand reaching back to the ally, the far hand on his heart
    d["give_back"] = clip(0.9, [
        K(0.4, "io", pel=[-4, 0], off=[-6, 0], b={"head": -14, "upperarm_n": 10, "forearm_n": -60, "hand_n": 10, "upperarm_f": -10, "forearm_f": -45, "hand_f": 30}),
        K(0.72, "io", pel=[-4, 0], off=[-6, 0], b={"head": -14, "upperarm_n": 11, "forearm_n": -62, "hand_n": 12, "upperarm_f": -10, "forearm_f": -45, "hand_f": 30}),
    ], impact=0.45, plant=True, still=0.8, fx="heal")
    # stands and receives: chin up, palms open toward the foe at the waist, sinking a little, the halo flaring
    d["bear_it"] = clip(0.8, [
        K(0.3, "io", pel=[0, 6], sq=0.98, b={"head": -8, "forearm_f": 40, "hand_f": -30, "forearm_n": -40, "hand_n": 30, "nimbus": 10}),
        K(0.75, "io", pel=[0, 5], sq=0.985, b={"head": -6, "forearm_f": 38, "hand_f": -28, "forearm_n": -38, "hand_n": 28}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    # a raised palm: halt
    d["halt"] = clip(0.8, [
        K(0.32, "io", pel=[4, 0], off=[6, 0], b={"head": -4, "upperarm_f": -40, "forearm_f": -10, "hand_f": -30}),
        K(0.75, "io", pel=[4, 0], off=[6, 0], b={"head": -4, "upperarm_f": -40, "forearm_f": -10, "hand_f": -30}),
    ], impact=0.38, release=0.36, plant=True, still=0.8, fx="hex")
    # ---- round two: a gather, then a burst
    d["both_palms"] = clip(1.0, [
        K(0.35, "io", pel=[-2, 4], b={"head": 10, "upperarm_f": -14, "forearm_f": -42, "hand_f": 30, "upperarm_n": 12, "forearm_n": 43, "hand_n": -30}),
        K(0.56, "snap", pel=[14, 0], off=[22, 0], sq=1.03, b={"head": -4, "forearm_f": 40, "hand_f": -40, "forearm_n": -45, "hand_n": 40, "nimbus": 10}),
        K(0.8, "out", pel=[10, 0], off=[18, 0], sq=1.01, b={"forearm_f": 36, "hand_f": -36, "forearm_n": -40, "hand_n": 36, "nimbus": 4}),
    ], impact=0.56, release=0.56, plant=True, still=0.9, fx="light_big")
    # the long sleeves stay hanging: the spread comes from the forearms, the rise and the halo
    for cn in ("spread", "halt", "open_hand"):
        for k in d[cn]["keys"]:
            for b in ("upperarm_f", "upperarm_n"):
                if b in k["b"]:
                    k["b"][b] = max(-8, min(8, k["b"][b]))
    d["death"]["keys"][-1]["sq"] = 0.94
    d["slots"] = {"strike": ["open_hand"], "heavy": ["both_palms"], "sweep": ["spread"], "hex": ["halt"],
                  "guard": ["bear_it"], "protect": ["give_back"], "aid": ["give_back"], "self": ["take_in"], "focus": ["take_in"],
                  "dodge": ["bear_it"]}
    d["hand"] = "hand_f"
    # ---- round three: the spread gathers first, then bursts wide and up at impact and holds
    d["spread"] = clip(1.0, [
        K(0.36, "io", pel=[-2, 4], b={"head": 10, "forearm_f": -50, "hand_f": 36, "forearm_n": 52, "hand_n": -36}),
        K(0.56, "snap", pel=[0, -6], sq=1.04, b={"head": -12, "forearm_f": 48, "hand_f": -42, "forearm_n": -52, "hand_n": 42, "nimbus": 14}),
        K(0.86, "io", pel=[0, -5], sq=1.03, b={"head": -10, "forearm_f": 44, "hand_f": -38, "forearm_n": -48, "hand_n": 38, "nimbus": 6}),
    ], impact=0.56, release=0.54, plant=True, still=0.9, fx="light_wave")
    # the open hand: the palm pushed out at chest height with a step
    d["open_hand"] = clip(0.75, [
        K(0.32, "io", pel=[-6, 4], off=[-4, 0], b={"torso": -2, "forearm_f": -30, "hand_f": 20}),
        K(0.48, "snap", pel=[18, 6], off=[34, 0], lean=3, b={"torso": 4, "head": 2, "forearm_f": 40, "hand_f": -50}),
        K(0.72, "out", pel=[14, 4], off=[28, 0], lean=2, b={"torso": 3, "forearm_f": 36, "hand_f": -46}),
    ], impact=0.48, release=0.48, plant=True, still=0.9, fx="light")
    # halt: a step and the palm raised above the shoulder, facing the foe, the halo flaring
    d["halt"] = clip(0.8, [
        K(0.3, "snap", pel=[6, -2], off=[14, 0], sq=1.02, b={"head": -6, "forearm_f": 15, "hand_f": -65, "nimbus": 10}),
        K(0.75, "io", pel=[5, -2], off=[12, 0], sq=1.015, b={"head": -5, "forearm_f": 13, "hand_f": -62, "nimbus": 4}),
    ], impact=0.32, release=0.3, plant=True, still=0.8, fx="hex")
    save("vessel", d)


# ------------------------------------------------------------------ paths that hold something their calling does not
# A planted staff stays upright and on the floor while the hand that holds it gestures (levelled, floor-clamped).
PATHS = {
    "oracle__chronomancer": {"level": {"staff": 1.0}, "floor": ["skirt", "robe_front", "staff"], "grips": []},
    "hexweaver__doomsayer": {"level": {"staff": 1.0}, "floor": ["staff"]},
    "alchemist__plaguewright": {"level": {"cane": 0.7}, "floor": ["cane", "skirt"], "dyn": {"apron": "skirt", "still": "strap", "skirt": "skirt"}},
    # a two-handed greatsword and no dagger: the dagger's stab is played as a thrust of the greatsword
    "duelist__executioner": {"swap": {"dagger_stab": "thrust"}, "floor": ["rapier"], "grips": [{"prop": "rapier", "side": "f"}]},
    # the fen herbalist's spud staff stays planted while he moves; the salve crock at his hip swings like a satchel
    "alchemist__apothecary": {"level": {"staff": 1.0}, "floor": ["staff"], "dyn": {"apron": "skirt", "still": "strap", "herb_bag": "strap"}},
}



# ------------------------------------------------------------------ the Billman and the Pursuivant (2026-12-17)
# The bill hangs from the near (rear) hand at the hip and the far hand is kept on the haft by IK, so the bill's
# angle is the sum torso + upperarm_n + forearm_n + hand_n (plus lean): at rest the head stands about 50 degrees
# above level; +45 lays it level at the foe, a negative sum lifts it back over his shoulder.
def billman():
    d = common(0.8, hit_scale=0.6, head_cap=8)
    d["idle"] = clip(2.8, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "hand_n": 0}),
        K(0.5, pel=[0, 4], sq=1.01, b={"torso": 2, "head": 2, "hand_n": 2}),
    ], loop=True, plant=True)
    # the long thrust: the haft comes down level and draws back along the hip, then the whole body drives the point
    # past the hero in front
    d["thrust"] = clip(0.8, [
        K(0.3, "out", pel=[-12, 6], off=[-8, 0], lean=-3, b={"torso": -6, "head": 3, "upperarm_n": 15, "forearm_n": 0, "hand_n": 29}),
        K(0.4, "lin", pel=[-13, 6], off=[-9, 0], lean=-3, b={"torso": -7, "head": 3, "upperarm_n": 17, "forearm_n": 0, "hand_n": 30}),
        K(0.48, "snap", pel=[16, 8], off=[28, 0], lean=5, b={"torso": 8, "head": -3, "upperarm_n": -30, "forearm_n": -10, "hand_n": 78}),
        K(0.72, "out", pel=[12, 6], off=[22, 0], lean=3, b={"torso": 6, "head": -2, "upperarm_n": -24, "forearm_n": -8, "hand_n": 70}),
    ], impact=0.48, plant=True, still=0.85, fx="pierce")
    # over the top: the head is lifted back over his shoulder, then the weight comes forward and the blade falls on
    # the front rank (the haft ends below level, the bill's head at a man's chest, never in the floor)
    d["hew"] = clip(1.0, [
        K(0.32, "out", pel=[-8, 2], lean=-6, b={"torso": -12, "head": -4, "upperarm_n": -55, "forearm_n": -20, "hand_n": 22}),
        K(0.46, "lin", pel=[-9, 2], lean=-6, b={"torso": -13, "head": -4, "upperarm_n": -58, "forearm_n": -22, "hand_n": 21}),
        K(0.6, "snap", pel=[14, 8], off=[18, 0], lean=7, sq=0.97, b={"torso": 14, "head": 4, "upperarm_n": -40, "forearm_n": 10, "hand_n": 66}),
        K(0.8, "out", pel=[10, 6], off=[14, 0], lean=4, b={"torso": 9, "head": 3, "upperarm_n": -34, "forearm_n": 8, "hand_n": 60}),
    ], impact=0.6, plant=True, still=0.9, fx="melee", z=[[0.12, 0.52, {"21_bill": 16.5}]])
    # the hook goes out level and bites, then the weight is thrown back and the haft dragged in along the hip
    d["hook"] = clip(0.9, [
        K(0.28, "out", pel=[10, 5], off=[20, 0], lean=5, b={"torso": 8, "upperarm_n": -35, "forearm_n": -10, "hand_n": 80}),
        K(0.42, "snap", pel=[10, 6], off=[20, 0], lean=5, b={"torso": 8, "upperarm_n": -36, "forearm_n": -10, "hand_n": 89}),
        K(0.62, "snap", pel=[-14, 4], off=[-10, 0], lean=-6, b={"torso": -10, "head": 3, "upperarm_n": 25, "forearm_n": -10, "hand_n": 34}),
        K(0.86, "io", pel=[-6, 4], off=[-4, 0], lean=-2, b={"torso": -4, "upperarm_n": 8, "forearm_n": -4, "hand_n": 12}),
    ], impact=0.42, plant=True, still=0.9, fx="melee")
    # the haft stood up across his front, the knees bent: Block for him or the hero in front
    d["brace"] = clip(0.75, [
        K(0.22, "out", pel=[-2, 4], b={"head": 2, "upperarm_n": -5, "hand_n": -8}),
        K(0.34, "snap", pel=[-4, 8], lean=2, sq=0.98, b={"torso": 8, "head": 4, "upperarm_n": -12, "forearm_n": -10, "hand_n": -16}),
        K(0.72, "io", pel=[-3, 7], lean=2, sq=0.985, b={"torso": 7, "head": 4, "upperarm_n": -11, "forearm_n": -9, "hand_n": -14}),
    ], impact=0.34, plant=True, still=0.9, fx="ward")
    # the haft lifted and its butt set down hard by his foot, chin up
    d["ground"] = clip(0.85, [
        K(0.3, "out", pel=[0, -3], lean=-2, b={"torso": -5, "head": -4, "upperarm_n": -20, "forearm_n": -10, "hand_n": 6}),
        K(0.42, "snap", pel=[0, 5], b={"torso": 3, "head": 2, "upperarm_n": 2, "forearm_n": 0, "hand_n": -22}),
        K(0.7, "io", pel=[0, 4], b={"torso": 2, "head": 1, "upperarm_n": 1, "hand_n": -18}),
    ], impact=0.42, plant=True, still=0.8, fx="buff")
    d["dodge"] = clip(0.6, [
        K(0.28, "out", off=[-24, -10], lean=-5, b={"torso": -8, "head": -3, "hand_n": -6}),
        K(0.5, "in", off=[-24, 0], pel=[-4, 6], sq=0.97, lean=-2, b={"torso": -3}),
    ], impact=0.28, plant=True, still=0.8, fx="buff")
    # the long haft would drive into the floor as he falls: it tips back over his shoulder instead
    d["death"]["keys"][-1]["b"]["hand_n"] = -30
    d["death"]["keys"][-2]["b"]["hand_n"] = -15
    d["slots"] = {"strike": ["thrust"], "heavy": ["hew"], "sweep": ["hew"], "hex": ["hook"],
                  "guard": ["brace"], "protect": ["brace"], "aid": ["ground"], "self": ["ground"], "focus": ["ground"],
                  "dodge": ["dodge"]}
    d["hand"] = "hand_n"
    # the far hand rides the haft and slides down it toward the near hand when the bill is levelled from the hip
    d["grips"] = [{"prop": "bill", "side": "f", "slide": True}]
    save("billman", d)


# The crossbow hangs from the near hand at the stock and the far hand is kept on its fore-end by IK. At rest it is
# carried level at the hip; to loose he brings the stock up under his cheek. Clips with "let_go" free the far hand
# for a while (pointing, throwing a course), and the bow rides one-handed meanwhile.
def pursuivant():
    d = common(0.8, hit_scale=0.8)
    d["idle"] = clip(2.6, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "hand_n": 0}),
        K(0.5, pel=[0, 4], b={"torso": 1.5, "head": 1.5, "hand_n": 1}),
    ], loop=True, plant=True)
    aim = {"torso": -2, "head": 7, "upperarm_n": -28, "forearm_n": -45, "hand_n": 92}
    kick = {"torso": -7, "head": 3, "upperarm_n": -26, "forearm_n": -45, "hand_n": 87}
    # the shot: the stock comes up to his cheek, a breath on the aim, the loose kicks him back a step
    d["shoot"] = clip(0.85, [
        K(0.24, "out", pel=[-2, 4], b=aim),
        K(0.4, "lin", pel=[-2, 5], b=dict(aim, head=8)),
        K(0.45, "snap", pel=[-10, 6], off=[-12, 0], lean=-4, b=kick),
        K(0.66, "out", pel=[-4, 4], off=[-6, 0], lean=-1, b=dict(aim, torso=-3)),
    ], impact=0.45, plant=True, still=0.85, fx="bolt")
    # a heavier bolt: down on the knee's bend, a long hold on the aim, a bigger kick
    d["heavy_shot"] = clip(1.05, [
        K(0.26, "out", pel=[-4, 18], sq=0.98, b=dict(aim, torso=4, head=6)),
        K(0.5, "lin", pel=[-4, 18], sq=0.98, b=dict(aim, torso=4, head=8)),
        K(0.55, "snap", pel=[-16, 14], off=[-20, 0], lean=-6, b=dict(kick, torso=-8, hand_n=82)),
        K(0.78, "out", pel=[-6, 10], off=[-8, 0], lean=-2, b=dict(aim, torso=0)),
    ], impact=0.55, plant=True, still=0.9, fx="bolt_big")
    # spanning the bow: the nose goes down to his foot, he bends over it and hauls, and it comes back up spanned
    d["span"] = clip(1.0, [
        K(0.26, "out", pel=[0, 16], sq=0.97, lean=3, b={"torso": 20, "head": 10, "upperarm_n": 8, "forearm_n": 6, "hand_n": 48}),
        K(0.42, "io", pel=[0, 18], sq=0.97, lean=3, b={"torso": 22, "head": 12, "upperarm_n": 10, "forearm_n": 8, "hand_n": 52}),
        K(0.58, "snap", pel=[0, 8], lean=1, b={"torso": 10, "head": 5, "upperarm_n": 4, "forearm_n": 2, "hand_n": 30}),
        K(0.82, "out", pel=[0, 2], b={"torso": 2, "head": 1, "hand_n": 3}),
    ], impact=0.58, plant=True, still=0.8, fx="buff")
    # the accusation: a step in, the free hand flung out at the foe, the bow dropped to his hip in the other
    d["accuse"] = clip(0.85, [
        K(0.26, "out", pel=[4, 4], off=[6, 0], lean=2, b={"torso": 3, "head": -3, "hand_n": 12, "upperarm_f": 30, "forearm_f": -10}),
        K(0.42, "snap", pel=[8, 6], off=[12, 0], lean=4, b={"torso": 7, "head": -8, "hand_n": 8, "upperarm_f": -55, "forearm_f": -30, "hand_f": -10}),
        K(0.7, "io", pel=[6, 5], off=[10, 0], lean=3, b={"torso": 6, "head": -6, "hand_n": 10, "upperarm_f": -50, "forearm_f": -28, "hand_f": -8}),
    ], impact=0.42, plant=True, still=0.8, fx="hex", let_go=[0.08, 0.86])
    # a course thrown from the free hand: holy water from the flask, fire from the pitch pot at his belt
    d["fling"] = clip(0.85, [
        K(0.26, "out", pel=[-4, 6], lean=-2, b={"torso": -5, "head": 3, "hand_n": 14, "upperarm_f": 55, "forearm_f": -15}),
        K(0.34, "lin", pel=[-4, 6], lean=-2, b={"torso": -6, "head": 3, "hand_n": 14, "upperarm_f": 60, "forearm_f": -18}),
        K(0.46, "snap", pel=[8, 6], off=[10, 0], lean=4, b={"torso": 7, "head": -4, "hand_n": 10, "upperarm_f": -70, "forearm_f": -15, "hand_f": -20}),
        K(0.7, "out", pel=[5, 5], off=[8, 0], lean=2, b={"torso": 5, "head": -2, "hand_n": 12, "upperarm_f": -55, "forearm_f": -10, "hand_f": -10}),
    ], impact=0.46, release=0.46, plant=True, still=0.8, fx="wave", hand="hand_f", let_go=[0.08, 0.88])
    # a writ proclaimed: the free hand raised high, the chin up (writs on every foe, and his Rites)
    d["proclaim"] = clip(1.0, [
        K(0.3, "out", pel=[0, -2], lean=-2, b={"torso": -5, "head": -6, "hand_n": 12, "upperarm_f": -80, "forearm_f": -30, "hand_f": -20}),
        K(0.42, "snap", pel=[0, -3], lean=-3, b={"torso": -7, "head": -9, "hand_n": 10, "upperarm_f": -92, "forearm_f": -28, "hand_f": -25}),
        K(0.72, "io", pel=[0, -2], lean=-2, b={"torso": -6, "head": -7, "hand_n": 11, "upperarm_f": -88, "forearm_f": -28, "hand_f": -22}),
    ], impact=0.42, plant=True, still=0.85, fx="hex_all", let_go=[0.08, 0.9])
    # behind the pavise: crouched low, the bow drawn in
    d["crouch"] = clip(0.75, [
        K(0.24, "out", pel=[-4, 16], sq=0.97, lean=2, b={"torso": 10, "head": 6, "upperarm_n": 5, "hand_n": -14}),
        K(0.72, "io", pel=[-3, 14], sq=0.975, lean=2, b={"torso": 9, "head": 6, "upperarm_n": 4, "hand_n": -12}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["dodge"] = clip(0.6, [
        K(0.28, "out", off=[-28, -12], lean=-6, b={"torso": -9, "head": -4}),
        K(0.5, "in", off=[-28, 0], pel=[-4, 12], sq=0.97, lean=-2, b={"torso": -4}),
    ], impact=0.28, plant=True, still=0.8, fx="buff")
    d["slots"] = {"strike": ["shoot"], "heavy": ["heavy_shot"], "sweep": ["proclaim"], "hex": ["accuse"],
                  "guard": ["crouch"], "protect": ["crouch"], "aid": ["accuse"], "self": ["span"], "focus": ["span"],
                  "dodge": ["dodge"]}
    d["hand"] = "hand_f"
    d["grips"] = [{"prop": "crossbow", "side": "f", "slide": True}]
    save("pursuivant", d)


def _layers(key):
    return json.load(open(os.path.join(OUT, "..", "rigs_li", key + ".json")))["layers"]


def _remap_layers(base_key, key):
    """A path's figure has its own layer list (the Apothecary's bandage and herb bag shift every number after them), so
    a clip's draw order and hidden layers, written against the calling's layers, are rewritten for the path's: each
    layer goes to the path's layer of the same bone (the same one of that bone's layers), and a draw-order value keeps
    its place just under the same layer it sat under. Returns {clip: {z, hide}} for the clips that need it."""
    BL, PL = _layers(base_key), _layers(key)
    def by_bone(L):
        out = {}
        for l in L:
            out.setdefault(l["bone"], []).append(l)
        return out
    bb, pb = by_bone(BL), by_bone(PL)
    def twin(l):
        same = [x for x in bb[l["bone"]]]
        k = same.index(l)
        there = pb.get(l["bone"], [])
        return there[min(k, len(there) - 1)] if there else None
    names = {l["name"]: l for l in BL}
    pnames = {l["name"] for l in PL}
    def z_at(v):
        above = min((l for l in BL if l["z"] > v), key=lambda l: l["z"], default=None)
        t = twin(above) if above else None
        return round(t["z"] - (above["z"] - v), 2) if t else v
    base = json.load(open(os.path.join(OUT, "hero_" + base_key + ".json")))
    out = {}
    for c, d in base.items():
        if not isinstance(d, dict) or "dur" not in d or not (d.get("z") or d.get("hide")):
            continue
        if all(n in pnames or n[0] == "@" for w in d.get("z", []) for n in w[2]) and all(n in pnames or n[0] == "@" for w in d.get("hide", []) for n in w[2]):
            continue   # the path's layers already match
        e = json.loads(json.dumps(d))
        for w in e.get("z", []):
            w[2] = {(n if n[0] == "@" else twin(names[n])["name"]): z_at(v) for n, v in w[2].items() if n[0] == "@" or (n in names and twin(names[n]))}
        for w in e.get("hide", []):
            w[2] = [n if n[0] == "@" else twin(names[n])["name"] for n in w[2] if n[0] == "@" or (n in names and twin(names[n]))]      # "@bone": every layer of it, on any drawing
        out[c] = e
    return out


def paths():
    ex = json.load(open(os.path.join(OUT, "hero_duelist.json")))["sweep_cut"]
    ex["keys"][1]["b"].update(arm("duelist__executioner", "n", 15, 0, "rapier", 10))
    ex["keys"][2]["b"].update(arm("duelist__executioner", "n", 55, 70, "rapier", 75))
    PATHS["duelist__executioner"]["sweep_cut"] = ex
    callings = ("duelist", "bulwark", "alchemist", "elementalist", "hexweaver", "oracle", "vessel", "billman", "pursuivant")
    rigs = sorted(f[:-5] for f in os.listdir(os.path.join(OUT, "..", "rigs_li")) if "__" in f and f.split("__")[0] in callings)
    for key in rigs:
        extra = PATHS.get(key, {})
        remap = _remap_layers(key.split("__")[0], key)
        if not extra and not remap:
            continue
        d = {"base": "hero_" + key.split("__")[0]}
        for c, e in remap.items():
            if c not in extra and c not in extra.get("swap", {}):
                d[c] = e
        d.update(extra)
        with open(os.path.join(OUT, f"hero_{key}.json"), "w") as f:
            json.dump(d, f, indent=1)
        print("wrote path", key)


if __name__ == "__main__":
    if "--old" not in sys.argv:
        sys.exit("The heroes are written by tools/anim/hero_a.py since 2027-01-01 (docs/ANIMATION_HEROES.md). This would lay the clips of 2026 over them; with --old it does.")
    for f in (duelist, bulwark, alchemist, elementalist, hexweaver, oracle, vessel, billman, pursuivant):
        f()
    paths()
