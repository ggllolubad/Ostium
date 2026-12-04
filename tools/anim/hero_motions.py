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
import json, os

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
def common(arm_scale=1.0, cloth=None):
    a = arm_scale
    return {
        "hit": clip(0.42, [
            K(0.14, "snap", lean=-5, off=[-12, 0], pel=[-3, 3], b={"torso": -7, "head": -10, "upperarm_n": 8 * a, "upperarm_f": 8 * a}),
            K(0.45, "out", lean=-2, off=[-6, 0], b={"torso": -3, "head": -4, "upperarm_n": 3 * a, "upperarm_f": 3 * a}),
        ], plant=True, still=0.7),
        "hit_heavy": clip(0.75, [
            K(0.1, "snap", lean=-8, off=[-22, 0], pel=[-4, 8], b={"torso": -11, "head": -14, "upperarm_n": 15 * a, "upperarm_f": 14 * a, "forearm_n": 10 * a}),
            K(0.42, "io", lean=1, off=[-16, 0], pel=[0, 16], b={"torso": 10, "head": 10, "upperarm_n": 4 * a, "upperarm_f": 4 * a, "forearm_n": 4 * a}),
            K(0.7, "out", off=[-6, 0], pel=[0, 6], b={"torso": 4, "head": 4}),
        ], plant=True, still=0.9),
        "idle_dd": clip(3.4, [
            K(0.0, pel=[0, 10], sq=0.0 + 1.0, b={"torso": 9, "head": 12, "upperarm_n": 6, "upperarm_f": 6}),
            K(0.45, pel=[0, 14], sq=0.985, b={"torso": 11, "head": 15, "upperarm_n": 8, "upperarm_f": 8}),
        ], loop=True, plant=True),
        # the knees go, the body folds over them and sinks as it fades (scripts/main.gd fades it out)
        "death": clip(1.3, [
            K(0.0, "lin"),
            K(0.2, "snap", pel=[-4, 14], lean=-4, b={"torso": 14, "head": 18, "upperarm_n": 10, "upperarm_f": 10}),
            K(0.5, "io", pel=[4, 60], lean=3, b={"torso": 26, "head": 26, "upperarm_n": 18, "upperarm_f": 14, "forearm_n": 10}),
            K(1.0, "in", pel=[10, 80], off=[0, 26], lean=12, sq=0.96, b={"torso": 38, "head": 30, "upperarm_n": 28, "upperarm_f": 22, "forearm_n": 20}),
        ], plant=True, hold=True, still=1.0),
        "step": clip(0.4, [
            K(0.25, "out", off=[0, -14], sq=1.02, b={"thigh_n": -8, "shin_n": 10, "torso": 2}),
            K(0.6, "in", off=[0, -4], b={"thigh_f": -6, "shin_f": 8}),
            K(0.8, "out", sq=0.97, pel=[0, 5]),
        ], still=0.8),
    }


def save(name, d):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, f"hero_{name}.json"), "w") as f:
        json.dump(d, f, indent=1)
    print("wrote", name, len([k for k in d if isinstance(d[k], dict) and "keys" in d[k]]), "clips")


# ------------------------------------------------------------------ the Duelist: rapier in the near hand, dagger high in the far
def duelist():
    d = common()
    d["cloth"] = {"cape": 1.0, "hair_queue": 0.6}
    d["idle"] = clip(2.4, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "upperarm_n": 0, "hand_n": 0, "upperarm_f": 0}),
        K(0.5, pel=[1, 4], b={"torso": 1.5, "head": -1, "upperarm_n": 2, "hand_n": -3, "upperarm_f": 2}),
    ], loop=True, plant=True)
    d["idle_dd"]["keys"][0]["b"].update({"upperarm_n": 14, "forearm_n": 10, "hand_n": 12})
    d["idle_dd"]["keys"][1]["b"].update({"upperarm_n": 16, "forearm_n": 12, "hand_n": 14})
    d["thrust"] = clip(0.62, [
        K(0.36, "out", pel=[-14, 6], off=[-6, 0], lean=-3, b={"torso": -8, "head": 4, "upperarm_n": 22, "forearm_n": 25, "hand_n": -6, "upperarm_f": -8}),
        K(0.48, "snap", pel=[26, 14], off=[30, 0], lean=4, b={"torso": 6, "head": -4, "upperarm_n": -28, "forearm_n": -18, "hand_n": -8, "upperarm_f": 10, "forearm_f": 8}),
        K(0.66, "out", pel=[22, 12], off=[28, 0], lean=3, b={"torso": 5, "head": -3, "upperarm_n": -24, "forearm_n": -15, "hand_n": -6, "upperarm_f": 8, "forearm_f": 6}),
    ], impact=0.48, plant=True, still=0.8, fx="pierce")
    # the dagger comes down over the shoulder while the rapier stays on guard
    d["riposte"] = clip(0.6, [
        K(0.32, "out", pel=[-6, 4], lean=-2, b={"torso": -6, "upperarm_f": -14, "forearm_f": -18, "hand_f": -10, "upperarm_n": 10, "forearm_n": 8}),
        K(0.46, "snap", pel=[18, 10], off=[22, 0], lean=4, b={"torso": 10, "head": 4, "upperarm_f": 70, "forearm_f": 60, "hand_f": 20, "upperarm_n": 4}),
        K(0.66, "out", pel=[14, 8], off=[18, 0], lean=3, b={"torso": 8, "head": 3, "upperarm_f": 60, "forearm_f": 50, "hand_f": 16}),
    ], impact=0.46, plant=True, still=0.8, fx="melee", z=[[0.38, 0.9, {"01_upperarm_f": 21.5, "02_forearm_f": 21.6, "03_dagger": 21.7, "04_hand_f": 21.8}]])
    d["flurry"] = clip(0.95, [
        K(0.18, "out", pel=[-8, 4], b={"torso": -5, "upperarm_n": 16, "forearm_n": 18}),
        K(0.28, "snap", pel=[18, 10], off=[20, 0], b={"torso": 5, "upperarm_n": -24, "forearm_n": -14, "hand_n": -6}),
        K(0.4, "out", pel=[10, 8], off=[18, 0], b={"torso": 2, "upperarm_n": 8, "forearm_n": 12, "hand_n": 4}),
        K(0.5, "snap", pel=[22, 12], off=[26, 0], b={"torso": 6, "upperarm_n": -30, "forearm_n": -10, "hand_n": -14}),
        K(0.62, "out", pel=[12, 8], off=[22, 0], b={"torso": 3, "upperarm_n": 6, "forearm_n": 10, "hand_n": 6}),
        K(0.74, "snap", pel=[28, 14], off=[32, 0], lean=4, b={"torso": 8, "head": -4, "upperarm_n": -30, "forearm_n": -20, "hand_n": -6}),
        K(0.86, "out", pel=[22, 12], off=[28, 0], lean=3, b={"torso": 6, "upperarm_n": -24, "forearm_n": -15}),
    ], impact=0.74, plant=True, still=0.9, fx="pierce", hits=[0.28, 0.5, 0.74])
    d["sweep_cut"] = clip(0.75, [
        K(0.34, "out", pel=[-10, 8], lean=-4, b={"torso": -12, "head": 4, "upperarm_n": -40, "forearm_n": -50, "hand_n": -30}),
        K(0.5, "snap", pel=[20, 12], off=[24, 0], lean=5, b={"torso": 10, "head": -2, "upperarm_n": 30, "forearm_n": 10, "hand_n": 20}),
        K(0.7, "out", pel=[16, 10], off=[20, 0], lean=3, b={"torso": 8, "upperarm_n": 26, "forearm_n": 8, "hand_n": 16}),
    ], impact=0.5, plant=True, still=0.8, fx="melee")
    d["parry"] = clip(0.6, [
        K(0.3, "snap", pel=[-8, 8], off=[-6, 0], lean=-3, b={"torso": -6, "head": 3, "upperarm_n": -20, "forearm_n": -70, "hand_n": -40}),
        K(0.7, "io", pel=[-6, 7], off=[-4, 0], lean=-2, b={"torso": -5, "head": 2, "upperarm_n": -18, "forearm_n": -64, "hand_n": -36}),
    ], impact=0.3, plant=True, still=0.8, fx="ward")
    d["salute"] = clip(0.8, [
        K(0.35, "io", pel=[0, -2], b={"torso": -2, "head": -3, "upperarm_n": -30, "forearm_n": -95, "hand_n": -45}),
        K(0.62, "io", pel=[0, -2], b={"torso": -2, "head": -3, "upperarm_n": -30, "forearm_n": -95, "hand_n": -45}),
    ], impact=0.4, plant=True, still=0.8, fx="buff")
    d["feint"] = clip(0.55, [
        K(0.25, "snap", pel=[10, 6], off=[10, 0], b={"torso": 4, "upperarm_n": -14, "forearm_n": -8, "hand_n": -20}),
        K(0.42, "out", pel=[-6, 4], b={"torso": -3, "upperarm_n": 4, "hand_n": 10}),
        K(0.6, "snap", pel=[6, 4], b={"torso": 2, "upperarm_n": -10, "hand_n": -16}),
    ], impact=0.6, plant=True, still=0.7, fx="hex")
    d["dodge"] = clip(0.55, [
        K(0.25, "snap", pel=[-24, 12], off=[-26, -6], lean=-8, b={"torso": -12, "head": -6, "upperarm_n": -10, "upperarm_f": -10}),
        K(0.6, "out", pel=[-12, 6], off=[-12, 0], lean=-3, b={"torso": -5, "head": -2}),
    ], impact=0.25, plant=True, still=0.8, fx="buff")
    d["slots"] = {"strike": ["thrust", "riposte"], "heavy": ["flurry"], "sweep": ["sweep_cut"], "hex": ["feint"],
                  "guard": ["parry"], "protect": ["parry"], "aid": ["salute"], "self": ["salute"], "focus": ["salute"],
                  "dodge": ["dodge"]}
    d["hand"] = "hand_n"
    save("duelist", d)


# ------------------------------------------------------------------ the Bulwark: door on the far arm, mace in the near hand
def bulwark():
    d = common(0.7)
    d["cloth"] = {"bedroll": 0.4}
    d["level"] = {"door": 0.85}
    d["floor"] = ["door"]
    d["idle"] = clip(3.0, [
        K(0.0, pel=[0, 0], sq=1.0, b={"torso": 0, "head": 0, "upperarm_n": 0, "upperarm_f": 0}),
        K(0.5, pel=[0, 3], sq=1.008, b={"torso": 1, "head": 1.5, "upperarm_n": 2, "upperarm_f": -1}),
    ], loop=True, plant=True)
    d["overhead"] = clip(0.8, [
        K(0.4, "out", pel=[-6, 6], lean=-4, b={"torso": -10, "head": -2, "upperarm_n": 40, "forearm_n": 10, "hand_n": -45, "upperarm_f": 4}),
        K(0.55, "snap", pel=[14, 10], off=[22, 0], lean=6, b={"torso": 12, "head": 6, "upperarm_n": -60, "forearm_n": -10, "hand_n": 75, "upperarm_f": -6}),
        K(0.75, "out", pel=[10, 8], off=[18, 0], lean=4, b={"torso": 9, "head": 4, "upperarm_n": -50, "forearm_n": -8, "hand_n": 65}),
    ], impact=0.55, plant=True, still=0.9, fx="melee",
        z=[[0.2, 0.7, {"13_upperarm_n": 10.5, "14_forearm_n": 10.6, "15_mace": 10.7, "16_hand_n": 10.8}]])
    d["door_bash"] = clip(0.75, [
        K(0.38, "out", pel=[-10, 10], off=[-8, 0], lean=-4, b={"torso": -8, "head": 2, "upperarm_f": 12, "forearm_f": 10}),
        K(0.52, "snap", pel=[20, 12], off=[40, 0], lean=6, b={"torso": 8, "head": 4, "upperarm_f": -18, "forearm_f": -14, "hand_f": -4}),
        K(0.72, "out", pel=[14, 10], off=[32, 0], lean=4, b={"torso": 6, "head": 3, "upperarm_f": -12, "forearm_f": -10}),
    ], impact=0.52, plant=True, still=0.9, fx="melee")
    d["wide_swing"] = clip(0.85, [
        K(0.4, "out", pel=[-8, 8], lean=-5, b={"torso": -14, "head": -4, "upperarm_n": 90, "forearm_n": 20, "hand_n": 20}),
        K(0.56, "snap", pel=[16, 10], off=[20, 0], lean=7, b={"torso": 14, "head": 6, "upperarm_n": -70, "forearm_n": -10, "hand_n": 90}),
        K(0.78, "out", pel=[10, 8], off=[16, 0], lean=4, b={"torso": 9, "head": 4, "upperarm_n": -56, "forearm_n": -8, "hand_n": 80}),
    ], impact=0.56, plant=True, still=0.9, fx="melee",
        z=[[0.2, 0.62, {"13_upperarm_n": 10.5, "14_forearm_n": 10.6, "15_mace": 10.7, "16_hand_n": 10.8}]])
    d["brace"] = clip(0.7, [
        K(0.3, "snap", pel=[-4, 14], lean=2, sq=0.98, b={"torso": 8, "head": 10, "upperarm_f": -8, "forearm_f": -6, "upperarm_n": 8}),
        K(0.7, "io", pel=[-3, 12], lean=2, sq=0.985, b={"torso": 7, "head": 8, "upperarm_f": -7, "forearm_f": -5, "upperarm_n": 7}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    # steps back toward the company and swings the door round to cover them
    d["interpose"] = clip(0.75, [
        K(0.35, "out", pel=[-14, 8], off=[-30, -4], lean=-4, b={"torso": -8, "head": -8, "upperarm_f": 14, "forearm_f": 10}),
        K(0.7, "io", pel=[-8, 8], off=[-18, 0], lean=-2, b={"torso": -4, "head": -4, "upperarm_f": 8, "forearm_f": 6}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    d["rally"] = clip(0.85, [
        K(0.4, "out", pel=[0, -2], lean=-3, b={"torso": -6, "head": -10, "upperarm_n": -95, "forearm_n": -20, "hand_n": 70}),
        K(0.65, "io", pel=[0, -2], lean=-3, b={"torso": -6, "head": -10, "upperarm_n": -100, "forearm_n": -20, "hand_n": 72}),
    ], impact=0.45, plant=True, still=0.8, fx="buff",
        z=[[0.15, 0.85, {"13_upperarm_n": 10.5, "14_forearm_n": 10.6, "15_mace": 10.7, "16_hand_n": 10.8}]])
    # beats the mace on the door's rim: a challenge that draws the foe
    d["taunt"] = clip(0.8, [
        K(0.2, "out", b={"upperarm_n": 30, "forearm_n": 20, "head": -4}),
        K(0.3, "snap", b={"upperarm_n": -8, "forearm_n": -6, "head": -4}, pel=[2, 4]),
        K(0.48, "out", b={"upperarm_n": 30, "forearm_n": 20, "head": -4}),
        K(0.58, "snap", b={"upperarm_n": -8, "forearm_n": -6, "head": -4}, pel=[2, 4]),
    ], impact=0.58, plant=True, still=0.8, fx="hex")
    d["slots"] = {"strike": ["overhead", "door_bash"], "heavy": ["door_bash"], "sweep": ["wide_swing"], "hex": ["taunt"],
                  "guard": ["brace"], "protect": ["interpose"], "aid": ["interpose"], "self": ["rally"], "focus": ["rally"],
                  "dodge": ["interpose"]}
    d["hand"] = "hand_n"
    save("bulwark", d)


# ------------------------------------------------------------------ the Alchemist: flask held high in the far hand
def alchemist():
    d = common(0.8)
    d["cloth"] = {"apron": 0.6, "still": 0.3}
    far = ["27_upperarm_f", "28_upperarm_f", "29_forearm_f", "30_forearm_f", "31_flask", "32_hand_f"]
    behind_head = {n: 23.1 + i * 0.1 for i, n in enumerate(far)}
    d["idle"] = clip(2.6, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "hand_f": -6, "forearm_f": 0, "flask": 0}),
        K(0.3, pel=[0, 2], b={"torso": 1, "head": 2, "hand_f": 6, "forearm_f": 3, "flask": 8}),
        K(0.65, pel=[0, 3], b={"torso": 1.5, "head": 1, "hand_f": -2, "forearm_f": -2, "flask": -6}),
    ], loop=True, plant=True)
    d["throw"] = clip(0.7, [
        K(0.36, "out", pel=[-10, 6], lean=-5, b={"torso": -12, "head": -4, "upperarm_f": -70, "forearm_f": -40, "hand_f": -30}),
        K(0.48, "snap", pel=[14, 10], off=[12, 0], lean=5, b={"torso": 12, "head": 4, "upperarm_f": 60, "forearm_f": 30, "hand_f": 30}),
        K(0.7, "out", pel=[10, 8], off=[8, 0], lean=3, b={"torso": 8, "head": 3, "upperarm_f": 50, "forearm_f": 24, "hand_f": 20}),
    ], impact=0.48, release=0.46, plant=True, still=0.9, fx="flask", z=[[0.12, 0.44, behind_head]],
        hide=[[0.47, 0.92, ["31_flask"]]])
    d["lob"] = clip(0.85, [
        K(0.4, "out", pel=[-6, 12], lean=-3, b={"torso": 6, "head": 4, "upperarm_f": 60, "forearm_f": 50, "hand_f": 20}),
        K(0.56, "snap", pel=[6, -2], off=[6, -6], lean=-2, b={"torso": -10, "head": -12, "upperarm_f": -40, "forearm_f": -30, "hand_f": -20}),
        K(0.78, "out", pel=[4, 0], lean=-1, b={"torso": -6, "head": -8, "upperarm_f": -30, "forearm_f": -20}),
    ], impact=0.56, release=0.54, plant=True, still=0.9, fx="flask_high", hide=[[0.55, 0.92, ["31_flask"]]])
    d["drink"] = clip(0.95, [
        K(0.35, "io", pel=[0, 2], b={"upperarm_f": 30, "forearm_f": -86, "hand_f": -55, "head": -18, "torso": -4}),
        K(0.65, "io", pel=[0, 2], b={"upperarm_f": 30, "forearm_f": -90, "hand_f": -75, "head": -24, "torso": -6}),
    ], impact=0.6, plant=True, still=0.9, fx="buff")
    # tosses a draught back over his shoulder to the hero behind him
    d["pour"] = clip(0.85, [
        K(0.3, "out", pel=[6, 6], lean=2, b={"torso": 6, "head": 2, "upperarm_f": 40, "forearm_f": 20, "hand_f": 10}),
        K(0.5, "snap", pel=[-6, 2], off=[-6, 0], lean=-4, b={"torso": -10, "head": -10, "upperarm_f": -90, "forearm_f": -20, "hand_f": -40}),
        K(0.72, "out", pel=[-4, 2], off=[-4, 0], lean=-3, b={"torso": -8, "head": -8, "upperarm_f": -80, "forearm_f": -16, "hand_f": -30}),
    ], impact=0.5, release=0.5, plant=True, still=0.9, fx="flask_ally", z=[[0.38, 0.8, behind_head]], hide=[[0.51, 0.9, ["31_flask"]]])
    d["shake"] = clip(0.8, [
        K(0.2, "snap", b={"hand_f": 18, "flask": 10, "head": 4}),
        K(0.3, "snap", b={"hand_f": -14, "flask": -10, "head": 4}),
        K(0.4, "snap", b={"hand_f": 18, "flask": 10, "head": 4}),
        K(0.5, "snap", b={"hand_f": -14, "flask": -10, "head": 4}),
        K(0.6, "snap", b={"hand_f": 10, "flask": 6, "head": 2}),
    ], impact=0.6, plant=True, still=0.6, fx="buff")
    d["hunch"] = clip(0.7, [
        K(0.3, "snap", pel=[-6, 12], lean=3, sq=0.98, b={"torso": 12, "head": 14, "upperarm_n": -30, "forearm_n": -40, "upperarm_f": 20}),
        K(0.7, "io", pel=[-5, 10], lean=2, sq=0.985, b={"torso": 10, "head": 12, "upperarm_n": -26, "forearm_n": -36, "upperarm_f": 18}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["slots"] = {"strike": ["throw"], "heavy": ["throw"], "sweep": ["lob"], "hex": ["throw"],
                  "guard": ["hunch"], "protect": ["pour"], "aid": ["pour"], "self": ["drink"], "focus": ["shake"],
                  "dodge": ["hunch"]}
    d["hand"] = "flask"
    save("alchemist", d)


# ------------------------------------------------------------------ the Elementalist: book in the far hand, the sign in the near
def elementalist():
    d = common(0.7)
    d["cloth"] = {"skirt": 0.5, "satchel": 0.4}
    d["idle"] = clip(2.8, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "hand_n": -3, "sign": 0, "hand_f": 0}),
        K(0.5, pel=[0, 2], b={"torso": 1.5, "head": 2, "hand_n": 3, "sign": 6, "hand_f": 2}),
    ], loop=True, plant=True)
    d["cast"] = clip(0.7, [
        K(0.34, "out", pel=[-6, 4], lean=-3, b={"torso": -6, "head": -2, "upperarm_n": 20, "forearm_n": 30, "sign": -90}),
        K(0.48, "snap", pel=[12, 8], off=[10, 0], lean=4, b={"torso": 8, "head": 2, "upperarm_n": -50, "forearm_n": 50, "hand_n": -10, "sign": -360}),
        K(0.72, "out", pel=[8, 6], off=[6, 0], lean=2, b={"torso": 5, "upperarm_n": -40, "forearm_n": 40, "hand_n": -6, "sign": -380}),
    ], impact=0.48, release=0.48, plant=True, still=0.9, fx="bolt")
    d["invoke"] = clip(0.95, [
        K(0.4, "out", pel=[0, -4], lean=-4, b={"torso": -8, "head": -12, "upperarm_n": -90, "forearm_n": 20, "sign": -180, "upperarm_f": -30, "forearm_f": -20}),
        K(0.58, "snap", pel=[14, 12], off=[14, 0], lean=5, b={"torso": 10, "head": 6, "upperarm_n": -30, "forearm_n": 60, "sign": -540, "upperarm_f": -10}),
        K(0.8, "out", pel=[10, 10], off=[10, 0], lean=3, b={"torso": 8, "head": 4, "upperarm_n": -26, "forearm_n": 50, "sign": -560}),
    ], impact=0.58, release=0.58, plant=True, still=0.9, fx="bolt_big")
    d["sweep_arc"] = clip(0.85, [
        K(0.35, "out", pel=[-8, 4], lean=-4, b={"torso": -10, "upperarm_n": -100, "forearm_n": 10, "sign": -120}),
        K(0.55, "snap", pel=[12, 8], off=[8, 0], lean=4, b={"torso": 10, "upperarm_n": 10, "forearm_n": 40, "sign": -400}),
        K(0.78, "out", pel=[8, 6], lean=2, b={"torso": 6, "upperarm_n": 4, "forearm_n": 34, "sign": -420}),
    ], impact=0.55, release=0.52, plant=True, still=0.9, fx="wave")
    d["point"] = clip(0.6, [
        K(0.35, "out", pel=[4, 2], b={"torso": 3, "upperarm_n": -30, "forearm_n": 40, "sign": -60}),
        K(0.7, "io", pel=[3, 2], b={"torso": 2, "upperarm_n": -28, "forearm_n": 36, "sign": -80}),
    ], impact=0.4, release=0.38, plant=True, still=0.8, fx="hex")
    # the sign turns a full circle before his face: also the flourish when his course changes
    d["attune"] = clip(0.8, [
        K(0.5, "io", pel=[0, -2], b={"head": -4, "upperarm_n": -10, "forearm_n": 6, "sign": -360}),
        K(0.8, "out", b={"head": -2, "sign": -360}),
        K(1.0, "lin", b={"sign": -360}),
    ], impact=0.5, plant=True, still=0.8, fx="buff")
    d["ward_book"] = clip(0.7, [
        K(0.3, "snap", pel=[-4, 6], lean=-2, b={"torso": -4, "head": 4, "upperarm_f": -40, "forearm_f": -40, "hand_f": -20}),
        K(0.7, "io", pel=[-3, 5], lean=-2, b={"torso": -3, "head": 3, "upperarm_f": -36, "forearm_f": -36, "hand_f": -18}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["slots"] = {"strike": ["cast"], "heavy": ["invoke"], "sweep": ["sweep_arc"], "hex": ["point"],
                  "guard": ["ward_book"], "protect": ["ward_book"], "aid": ["point"], "self": ["attune"], "focus": ["attune"],
                  "dodge": ["ward_book"]}
    d["hand"] = "sign"
    save("elementalist", d)


# ------------------------------------------------------------------ the Hexweaver: pin raised in the far hand, poppet in the near
def hexweaver():
    d = common(0.7)
    d["cloth"] = {"skirt": 0.6}
    d["idle"] = clip(2.2, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "forearm_f": 0, "hand_n": 0, "poppet": 0}),
        K(0.3, pel=[1, 3], b={"torso": 1, "head": -3, "forearm_f": -4, "hand_n": 3, "poppet": 4}),
        K(0.6, pel=[0, 1], b={"torso": 0.5, "head": 2, "forearm_f": 2, "hand_n": -2, "poppet": -3}),
    ], loop=True, plant=True)
    d["stab"] = clip(0.65, [
        K(0.34, "out", pel=[-2, -2], lean=-2, b={"torso": -6, "head": -6, "upperarm_f": -15, "forearm_f": -20, "hand_f": 10, "hand_n": -6, "upperarm_n": -4}),
        K(0.46, "snap", pel=[4, 8], lean=3, b={"torso": 8, "head": 10, "upperarm_f": 62, "forearm_f": 40, "hand_f": -95, "hand_n": -10, "upperarm_n": -6}),
        K(0.7, "out", pel=[3, 6], lean=2, b={"torso": 6, "head": 8, "upperarm_f": 58, "forearm_f": 38, "hand_f": -90, "hand_n": -8, "upperarm_n": -5}),
    ], impact=0.46, plant=True, still=0.9, fx="hex")
    d["stab_thrice"] = clip(1.0, [
        K(0.18, "out", b={"upperarm_f": -14, "forearm_f": -20, "hand_f": 10, "head": -6}),
        K(0.26, "snap", pel=[2, 6], b={"upperarm_f": 62, "forearm_f": 40, "hand_f": -95, "head": 8, "hand_n": -10, "torso": 6}),
        K(0.38, "out", b={"upperarm_f": 20, "forearm_f": 10, "hand_f": -40, "head": 0, "hand_n": -6, "torso": 2}),
        K(0.48, "snap", pel=[2, 6], b={"upperarm_f": 62, "forearm_f": 40, "hand_f": -95, "head": 8, "hand_n": -10, "torso": 6}),
        K(0.6, "out", b={"upperarm_f": -14, "forearm_f": -20, "hand_f": 10, "head": -6, "hand_n": -6, "torso": -4}),
        K(0.72, "snap", pel=[4, 10], lean=3, b={"upperarm_f": 64, "forearm_f": 42, "hand_f": -98, "head": 12, "hand_n": -12, "torso": 10}),
        K(0.86, "out", pel=[3, 8], lean=2, b={"upperarm_f": 58, "forearm_f": 38, "hand_f": -90, "head": 10, "hand_n": -10, "torso": 8}),
    ], impact=0.72, plant=True, still=0.9, fx="hex", hits=[0.26, 0.48, 0.72])
    d["raise_poppet"] = clip(0.9, [
        K(0.4, "out", pel=[0, -4], lean=-4, b={"torso": -8, "head": -12, "upperarm_n": -40, "forearm_n": -30, "hand_n": 60, "poppet": -10}),
        K(0.55, "snap", pel=[0, -4], lean=-4, b={"torso": -8, "head": -14, "upperarm_n": -44, "forearm_n": -32, "hand_n": 66, "poppet": 14}),
        K(0.7, "snap", pel=[0, -3], lean=-3, b={"torso": -7, "head": -12, "upperarm_n": -42, "forearm_n": -30, "hand_n": 62, "poppet": -10}),
    ], impact=0.55, plant=True, still=0.9, fx="hex_all")
    d["whisper"] = clip(0.8, [
        K(0.4, "io", pel=[0, 4], b={"torso": 6, "head": 18, "upperarm_n": -20, "forearm_n": -20, "hand_n": -10}),
        K(0.7, "io", pel=[0, 4], b={"torso": 6, "head": 20, "upperarm_n": -22, "forearm_n": -20, "hand_n": -12}),
    ], impact=0.5, plant=True, still=0.8, fx="buff")
    d["offer"] = clip(0.8, [
        K(0.4, "io", pel=[-6, 4], off=[-10, 0], lean=-4, b={"torso": -10, "head": -10, "upperarm_n": 50, "forearm_n": 20}),
        K(0.7, "io", pel=[-5, 4], off=[-8, 0], lean=-3, b={"torso": -9, "head": -9, "upperarm_n": 48, "forearm_n": 18}),
    ], impact=0.45, plant=True, still=0.8, fx="ward")
    d["cower"] = clip(0.7, [
        K(0.3, "snap", pel=[-6, 14], lean=3, sq=0.98, b={"torso": 14, "head": 16, "upperarm_f": 20, "forearm_f": 30}),
        K(0.7, "io", pel=[-5, 12], lean=2, b={"torso": 12, "head": 14, "upperarm_f": 18, "forearm_f": 26}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["slots"] = {"strike": ["stab"], "heavy": ["stab_thrice"], "sweep": ["raise_poppet"], "hex": ["stab", "raise_poppet"],
                  "guard": ["cower"], "protect": ["offer"], "aid": ["offer"], "self": ["whisper"], "focus": ["whisper"],
                  "dodge": ["cower"]}
    d["hand"] = "poppet"
    save("hexweaver", d)


# ------------------------------------------------------------------ the Oracle: hourglass hanging from the near hand
# The hourglass and the robe panel she holds are levelled (they hang, whatever the arm does) - ANIM_NOTES: the robe
# front swings like a blade at large turns. Her reach is the forearm: it turns about the elbow at chest height.
def oracle():
    d = common(0.7)
    d["cloth"] = {"skirt": 0.4, "cape": 0.6, "hourglass": 1.4}
    d["level"] = {"hourglass": 1.0, "robe_front": 1.0}
    d["idle"] = clip(3.2, [
        K(0.0, pel=[0, 0], b={"torso": 0, "head": 0, "hourglass": -5, "forearm_n": 0}),
        K(0.5, pel=[0, 2], b={"torso": 1, "head": 1.5, "hourglass": 5, "forearm_n": 3}),
    ], loop=True, plant=True)
    d["thrust_glass"] = clip(0.7, [
        K(0.34, "out", pel=[-6, 4], lean=-3, b={"torso": -6, "upperarm_n": 10, "forearm_n": -30}),
        K(0.48, "snap", pel=[12, 8], off=[10, 0], lean=4, b={"torso": 8, "head": 3, "upperarm_n": -15, "forearm_n": 55}),
        K(0.72, "out", pel=[8, 6], off=[6, 0], lean=2, b={"torso": 5, "upperarm_n": -12, "forearm_n": 48}),
    ], impact=0.48, release=0.48, plant=True, still=0.9, fx="sand")
    d["turn_glass"] = clip(1.0, [
        K(0.32, "io", pel=[0, -2], lean=-2, b={"torso": -4, "head": -8, "upperarm_n": -30, "forearm_n": 10, "hourglass": 0}),
        K(0.52, "snap", pel=[0, -2], lean=-2, b={"torso": -4, "head": -8, "upperarm_n": -30, "forearm_n": 10, "hourglass": 180}),
        K(0.68, "snap", pel=[12, 10], off=[10, 0], lean=4, b={"torso": 8, "head": 4, "upperarm_n": -15, "forearm_n": 55, "hourglass": 180}),
        K(0.9, "io", pel=[6, 6], off=[6, 0], b={"torso": 4, "upperarm_n": -6, "forearm_n": 20, "hourglass": 360}),
        K(1.0, "lin", b={"hourglass": 360}),
    ], impact=0.68, release=0.68, plant=True, still=0.9, fx="sand_big")
    d["sweep_glass"] = clip(0.9, [
        K(0.35, "out", pel=[-8, 4], lean=-4, b={"torso": -8, "upperarm_n": 14, "forearm_n": -40, "hourglass": 30}),
        K(0.55, "snap", pel=[10, 6], off=[8, 0], lean=4, b={"torso": 8, "upperarm_n": -40, "forearm_n": 70, "hourglass": -50}),
        K(0.78, "out", pel=[6, 4], lean=2, b={"torso": 5, "upperarm_n": -34, "forearm_n": 60, "hourglass": 20}),
    ], impact=0.55, release=0.55, plant=True, still=0.9, fx="sand_wave")
    d["peer"] = clip(0.9, [
        K(0.4, "io", pel=[0, 2], b={"head": 10, "torso": 4, "upperarm_n": -20, "forearm_n": -10}),
        K(0.7, "io", pel=[0, 2], b={"head": 12, "torso": 4, "upperarm_n": -22, "forearm_n": -10}),
    ], impact=0.5, plant=True, still=0.8, fx="buff")
    # turns to the company behind her and holds the glass out to them
    d["bless"] = clip(0.85, [
        K(0.4, "io", pel=[-4, 2], off=[-6, 0], lean=-3, b={"torso": -8, "head": -8, "upperarm_n": 45, "forearm_n": 10}),
        K(0.7, "io", pel=[-4, 2], off=[-6, 0], lean=-3, b={"torso": -8, "head": -8, "upperarm_n": 47, "forearm_n": 10}),
    ], impact=0.45, plant=True, still=0.8, fx="ward")
    d["veil"] = clip(0.7, [
        K(0.3, "snap", pel=[-4, 8], lean=2, b={"torso": 8, "head": 10, "upperarm_f": -14, "forearm_f": -16, "upperarm_n": 6, "forearm_n": -20}),
        K(0.7, "io", pel=[-3, 6], lean=2, b={"torso": 7, "head": 9, "upperarm_f": -12, "forearm_f": -14, "upperarm_n": 5, "forearm_n": -18}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["slots"] = {"strike": ["thrust_glass"], "heavy": ["turn_glass"], "sweep": ["sweep_glass"], "hex": ["thrust_glass"],
                  "guard": ["veil"], "protect": ["bless"], "aid": ["bless"], "self": ["peer"], "focus": ["peer"],
                  "dodge": ["veil"]}
    d["hand"] = "hourglass"
    save("oracle", d)


# ------------------------------------------------------------------ the Vessel: upright, palms open
# His upper arms are long hanging sleeves: they barely move (a big turn swings the whole sleeve like a plank). He
# acts with the forearms about the elbow, and the cuff sleeves are levelled so they keep hanging.
def vessel():
    d = common(0.4)
    d["cloth"] = {"skirt": 0.3, "cord_tails": 0.8}
    d["level"] = {"sleeve_f": 1.0, "sleeve_n": 1.0}
    # the Vessel stands upright even at Death's Door (Cole's design note): he bows his head, he does not hunch
    d["idle_dd"] = clip(3.8, [
        K(0.0, pel=[0, 4], b={"torso": 2, "head": 10, "forearm_n": -6, "forearm_f": 8}),
        K(0.5, pel=[0, 6], sq=0.99, b={"torso": 3, "head": 12, "forearm_n": -8, "forearm_f": 10}),
    ], loop=True, plant=True)
    d["idle"] = clip(4.0, [
        K(0.0, pel=[0, 0], sq=1.0, b={"torso": 0, "head": 0, "forearm_n": 0, "forearm_f": 0, "nimbus": -2}),
        K(0.5, pel=[0, 1.5], sq=1.006, b={"torso": 0.5, "head": 1, "forearm_n": 3, "forearm_f": -3, "nimbus": 2}),
    ], loop=True, plant=True)
    d["open_hand"] = clip(0.7, [
        K(0.34, "out", pel=[-4, 2], b={"torso": -4, "forearm_f": -25, "hand_f": 10}),
        K(0.48, "snap", pel=[12, 6], off=[20, 0], lean=4, b={"torso": 7, "head": 2, "upperarm_f": -14, "forearm_f": 58, "hand_f": -50}),
        K(0.72, "out", pel=[9, 4], off=[14, 0], lean=2, b={"torso": 5, "upperarm_f": -11, "forearm_f": 50, "hand_f": -44}),
    ], impact=0.48, release=0.48, plant=True, still=0.9, fx="light")
    d["both_palms"] = clip(0.85, [
        K(0.38, "out", pel=[-4, 4], lean=-2, b={"torso": -6, "head": -6, "forearm_f": -25, "forearm_n": 40}),
        K(0.55, "snap", pel=[14, 8], off=[20, 0], lean=4, b={"torso": 8, "head": 2, "upperarm_f": -10, "forearm_f": 35, "hand_f": -30, "upperarm_n": -10, "forearm_n": 140, "hand_n": -130}),
        K(0.78, "out", pel=[10, 6], off=[14, 0], lean=2, b={"torso": 6, "upperarm_f": -8, "forearm_f": 30, "hand_f": -26, "upperarm_n": -8, "forearm_n": 130, "hand_n": -120}),
    ], impact=0.55, release=0.55, plant=True, still=0.9, fx="light_big")
    d["spread"] = clip(0.9, [
        K(0.4, "io", pel=[0, -2], lean=-2, b={"torso": -4, "head": -10, "forearm_f": 25, "forearm_n": -25, "nimbus": 10}),
        K(0.58, "snap", pel=[8, 6], off=[8, 0], lean=3, b={"torso": 6, "head": 4, "forearm_f": 40, "hand_f": -30, "forearm_n": 30, "nimbus": -6}),
        K(0.8, "out", pel=[4, 4], lean=1, b={"torso": 4, "forearm_f": 30, "hand_f": -24, "forearm_n": 20}),
    ], impact=0.58, release=0.56, plant=True, still=0.9, fx="light_wave")
    # draws a course into himself: both hands close on the chest, head bowed
    d["take_in"] = clip(0.9, [
        K(0.3, "out", pel=[2, 0], b={"forearm_f": 20, "head": -4}),
        K(0.6, "io", pel=[-2, 6], lean=1, b={"torso": 4, "head": 14, "forearm_f": -90, "hand_f": 40, "forearm_n": 99, "hand_n": -40}),
        K(0.8, "io", pel=[-2, 5], b={"torso": 3, "head": 12, "forearm_f": -86, "hand_f": 38, "forearm_n": 95, "hand_n": -38}),
    ], impact=0.6, plant=True, still=0.9, fx="buff")
    d["give_back"] = clip(0.85, [
        K(0.4, "io", pel=[-6, 2], off=[-8, 0], lean=-3, b={"torso": -6, "head": -6, "upperarm_n": 10, "forearm_n": -25, "hand_n": 10}),
        K(0.7, "io", pel=[-6, 2], off=[-8, 0], lean=-3, b={"torso": -6, "head": -6, "upperarm_n": 11, "forearm_n": -27, "hand_n": 12}),
    ], impact=0.45, plant=True, still=0.8, fx="heal")
    d["bear_it"] = clip(0.75, [
        K(0.3, "snap", pel=[0, 6], sq=0.985, b={"torso": 3, "head": 12, "forearm_f": -70, "hand_f": 30, "forearm_n": 80, "hand_n": -30}),
        K(0.7, "io", pel=[0, 5], sq=0.99, b={"torso": 3, "head": 10, "forearm_f": -64, "hand_f": 28, "forearm_n": 74, "hand_n": -28}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["slots"] = {"strike": ["open_hand"], "heavy": ["both_palms"], "sweep": ["spread"], "hex": ["open_hand"],
                  "guard": ["bear_it"], "protect": ["give_back"], "aid": ["give_back"], "self": ["take_in"], "focus": ["take_in"],
                  "dodge": ["bear_it"]}
    d["hand"] = "hand_f"
    save("vessel", d)


if __name__ == "__main__":
    for f in (duelist, bulwark, alchemist, elementalist, hexweaver, oracle, vessel):
        f()
