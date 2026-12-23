#!/usr/bin/env python3
"""Writes data/motions/foe_<plan>.json: the archetype motion sets every foe without its own set plays (2026-12-04).

A foe's set is chosen by its body plan (scripts/motion.gd body_plan): humanoid, beast (four legs or many), flier,
coil (worms, tentacles, long necks) or mass (swarms, objects, heaps). Clips mostly use group channels ("g"), which
scripts/motion_player.gd binds to each rig's own bones:
  reach  the striking chain (weapon arm, claw, jaw, tentacle), signed so + carries its tip toward the foe and down
  oreach the other arm (humanoids)                head, jaw, wing, tail, legs  as named
Root channels (off, lean, sq) move the whole figure, so even a rig with nothing named moves with weight.
Every set keeps "sway": each unkeyed bone drifts a little on its own phase, as before.
A foe with a set of its own (data/motions/foe_<key>.json, "base": "foe_<plan>") overrides any of these clips;
rulers get their signature moves that way.
"""
import late   # single figures corrected by hand win over the sets written here
import json, os, copy
from hero_motions import K, clip
import foe_grips

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "motions")

SLOTS = {"strike": ["strike"], "heavy": ["heavy"], "sweep": ["sweep"], "hex": ["hex"], "guard": ["guard"],
         "protect": ["protect"], "aid": ["rouse"], "self": ["rouse"], "focus": ["rouse"], "dodge": ["guard"]}


def base():
    return {
        "sway": 1.0,
        "slots": SLOTS,
        "hit": clip(0.42, [
            K(0.14, "snap", lean=-5, off=[-14, 0], sq=0.98, g={"reach": -14, "head": -10}, b={"torso": -6}),
            K(0.45, "out", lean=-2, off=[-6, 0], g={"reach": -5, "head": -4}, b={"torso": -2}),
        ], plant=True, still=0.7),
        "hit_heavy": clip(0.75, [
            K(0.1, "snap", lean=-9, off=[-26, 0], sq=0.96, pel=[-4, 8], g={"reach": -24, "head": -16}, b={"torso": -10}),
            K(0.45, "io", lean=1, off=[-18, 0], pel=[0, 14], g={"reach": -8, "head": 8}, b={"torso": 9}),
            K(0.72, "out", off=[-6, 0], pel=[0, 5]),
        ], plant=True, still=0.9),
        "death": clip(1.2, [
            K(0.0, "lin"),
            K(0.2, "snap", lean=-6, off=[-10, 0], pel=[-4, 14], g={"reach": -20, "head": -14}, b={"torso": 12}),
            K(0.5, "io", lean=3, pel=[4, 30], sq=0.95, g={"reach": 10, "head": 20}, b={"torso": 22}),
            K(1.0, "in", lean=7, pel=[8, 40], sq=0.9, g={"reach": 30, "head": 28, "jaw": 20, "wing": -40}, b={"torso": 30}),
        ], plant=True, hold=True, still=1.0),
        "step": clip(0.4, [
            K(0.25, "out", off=[0, -12], sq=1.02),
            K(0.8, "out", sq=0.97),
        ], still=0.6),
    }


def humanoid():
    d = base()
    d["idle"] = clip(2.8, [
        K(0.0, pel=[0, 0], g={"reach": 0, "oreach": 0}, b={"torso": 0, "head": 0}),
        K(0.5, pel=[0, 3], g={"reach": 3, "oreach": 2}, b={"torso": 1.2, "head": -1.5}),
    ], loop=True, plant=True)
    d["idle_dd"] = clip(3.2, [
        K(0.0, pel=[0, 8], g={"reach": -8}, b={"torso": 8, "head": 10}),
        K(0.5, pel=[0, 11], g={"reach": -10}, b={"torso": 10, "head": 12}),
    ], loop=True, plant=True)
    # a quick blow: short draw, straight in
    d["strike"] = clip(0.62, [
        K(0.34, "out", pel=[-6, 6], lean=-2, g={"reach": -28, "oreach": -8}, b={"torso": -5, "head": 2}),
        K(0.46, "snap", pel=[10, 12], off=[26, 0], lean=4, g={"reach": 72, "oreach": 8}, b={"torso": 8, "head": 4}),
        K(0.7, "out", pel=[8, 10], off=[22, 0], lean=3, g={"reach": 60, "oreach": 6}, b={"torso": 6, "head": 3}),
    ], impact=0.46, plant=True, still=0.85, fx="melee")
    d["heavy"] = clip(0.95, [
        K(0.3, "out", pel=[-10, 6], lean=-5, sq=1.01, g={"reach": -110, "oreach": -30}, b={"torso": -12, "head": -8}),
        K(0.46, "io", pel=[-11, 6], lean=-6, sq=1.01, g={"reach": -116, "oreach": -32}, b={"torso": -13, "head": -9}),
        K(0.6, "snap", pel=[18, 16], off=[40, 0], lean=7, g={"reach": 110, "oreach": 20}, b={"torso": 14, "head": 6}),
        K(0.8, "out", pel=[12, 12], off=[32, 0], lean=4, g={"reach": 90, "oreach": 14}, b={"torso": 10, "head": 4}),
    ], impact=0.6, plant=True, still=0.9, fx="melee")
    # wound right back with the body turned away, then swung level through the line and carried across
    d["sweep"] = clip(0.95, [
        K(0.4, "out", pel=[-10, 10], lean=-6, g={"reach": -100, "oreach": 25}, b={"torso": -16, "head": -4}),
        K(0.48, "lin", pel=[-10, 10], lean=-6, g={"reach": -104, "oreach": 26}, b={"torso": -17, "head": -4}),
        K(0.6, "snap", pel=[14, 14], off=[18, 0], lean=6, g={"reach": 130, "oreach": -15}, b={"torso": 18, "head": 6}),
        K(0.8, "out", pel=[10, 10], off=[14, 0], lean=3, g={"reach": 150, "oreach": -20}, b={"torso": 14, "head": 4}),
    ], impact=0.6, plant=True, still=0.9, fx="melee")
    d["hex"] = clip(0.8, [
        K(0.4, "out", pel=[-2, 2], off=[0, -4], sq=1.01, g={"oreach": 60, "reach": 10}, b={"torso": -5, "head": -8}),
        K(0.55, "snap", pel=[6, 4], off=[8, -2], lean=3, g={"oreach": 80, "reach": 14}, b={"torso": 4, "head": -2}),
        K(0.78, "out", pel=[4, 3], off=[4, 0], g={"oreach": 70, "reach": 10}, b={"torso": 2}),
    ], impact=0.55, release=0.55, plant=True, still=0.85, fx="hex")
    d["guard"] = clip(0.7, [
        K(0.3, "snap", pel=[-4, 10], lean=2, sq=0.98, g={"reach": -20, "oreach": 30}, b={"torso": 8, "head": 8}),
        K(0.7, "io", pel=[-3, 8], lean=2, g={"reach": -18, "oreach": 26}, b={"torso": 7, "head": 7}),
    ], impact=0.3, plant=True, still=0.9, fx="ward")
    d["protect"] = clip(0.75, [
        K(0.35, "out", pel=[-8, 8], off=[-20, -4], lean=-3, g={"reach": -20, "oreach": 40}, b={"torso": -6, "head": -6}),
        K(0.7, "io", pel=[-6, 6], off=[-12, 0], lean=-2, g={"reach": -16, "oreach": 34}, b={"torso": -4, "head": -4}),
    ], impact=0.35, plant=True, still=0.9, fx="ward")
    d["rouse"] = clip(0.85, [
        K(0.4, "out", pel=[0, -2], off=[0, -4], lean=-3, g={"reach": 30, "oreach": 60}, b={"torso": -6, "head": -12}),
        K(0.65, "io", pel=[0, -2], lean=-3, g={"reach": 34, "oreach": 64}, b={"torso": -6, "head": -12}),
    ], impact=0.45, plant=True, still=0.85, fx="buff")
    return d


def beast():
    d = base()
    for c in ("hit", "hit_heavy", "death"):
        d[c]["plant"] = True
    d["idle"] = clip(2.4, [
        K(0.0, sq=1.0, g={"head": 0, "tail": -4, "jaw": 0, "reach": 0}),
        K(0.5, sq=1.012, g={"head": 3, "tail": 5, "jaw": 3, "reach": 3}),
    ], loop=True, plant=True)
    d["idle_dd"] = clip(3.0, [
        K(0.0, sq=0.97, lean=-2, g={"head": 10, "tail": 8}),
        K(0.5, sq=0.96, lean=-2, g={"head": 12, "tail": 10}),
    ], loop=True)
    d["strike"] = clip(0.7, [
        K(0.4, "out", off=[-14, 2], lean=-6, sq=0.97, g={"head": -15, "jaw": -6, "reach": -20, "tail": 10}),
        K(0.52, "snap", off=[46, 0], lean=8, sq=1.02, g={"head": 18, "jaw": 25, "reach": 30, "tail": -12}),
        K(0.75, "out", off=[36, 0], lean=4, g={"head": 10, "jaw": 6, "reach": 18, "tail": -6}),
    ], impact=0.52, still=0.85, fx="melee", plant=True)
    d["heavy"] = clip(0.95, [
        K(0.42, "out", off=[-22, 6], lean=-10, sq=0.93, g={"head": -20, "jaw": -8, "reach": -30, "tail": 16}),
        K(0.58, "snap", off=[62, -22], lean=12, sq=1.04, g={"head": 22, "jaw": 30, "reach": 40, "tail": -18}),
        K(0.72, "in", off=[56, 0], lean=6, sq=0.97, g={"head": 14, "jaw": 12, "reach": 26}),
        K(0.86, "out", off=[44, 0], lean=3, g={"head": 8, "reach": 16}),
    ], impact=0.62, still=0.9, fx="melee")
    d["sweep"] = clip(0.95, [
        K(0.3, "out", off=[-10, 0], lean=-8, g={"head": -18, "reach": -30, "tail": 20}),
        K(0.45, "snap", off=[30, 0], lean=10, g={"head": 20, "jaw": 20, "reach": 40, "tail": -20}),
        K(0.6, "snap", off=[24, 0], lean=-6, g={"head": -10, "reach": -10, "tail": 16}),
        K(0.75, "snap", off=[30, 0], lean=8, g={"head": 16, "jaw": 16, "reach": 30, "tail": -14}),
    ], impact=0.45, still=0.9, fx="melee", hits=[0.45, 0.75])
    d["hex"] = clip(0.9, [
        K(0.35, "out", off=[-6, 0], lean=-6, sq=1.03, g={"head": -24, "jaw": 32, "tail": 14}),
        K(0.5, "snap", off=[4, 0], lean=-4, sq=1.04, g={"head": -20, "jaw": 36, "reach": 8}),
        K(0.6, "snap", lean=-6, g={"head": -26, "jaw": 30}),
        K(0.7, "snap", lean=-4, g={"head": -20, "jaw": 34}),
    ], impact=0.5, release=0.5, still=0.85, fx="hex")
    d["guard"] = clip(0.7, [
        K(0.3, "snap", off=[-8, 0], lean=-3, sq=0.94, g={"head": 14, "reach": -16, "tail": 10}),
        K(0.7, "io", off=[-6, 0], lean=-2, sq=0.95, g={"head": 12, "reach": -14, "tail": 8}),
    ], impact=0.3, still=0.9, fx="ward")
    d["protect"] = d["guard"]
    d["rouse"] = d["hex"]
    return d


def flier():
    d = base()
    d["idle"] = clip(0.9, [
        K(0.0, off=[0, 0], g={"wing": -18, "tail": -3, "head": 0}),
        K(0.35, "out", off=[0, -10], g={"wing": 22, "tail": 3, "head": 2}),
        K(0.7, "in", off=[0, -4], g={"wing": 0}),
    ], loop=True)
    d["idle_dd"] = clip(1.3, [
        K(0.0, off=[0, 10], lean=4, g={"wing": -10, "head": 10}),
        K(0.4, "out", off=[0, 4], lean=4, g={"wing": 14, "head": 12}),
    ], loop=True)
    d["strike"] = clip(0.75, [
        K(0.35, "out", off=[-14, -34], lean=-12, g={"wing": -40, "reach": -20, "head": -10}),
        K(0.52, "snap", off=[54, 8], lean=16, g={"wing": 34, "reach": 40, "head": 16, "jaw": 20}),
        K(0.76, "out", off=[40, -4], lean=6, g={"wing": 10, "reach": 20, "head": 8}),
    ], impact=0.52, still=0.6, fx="melee")
    d["heavy"] = clip(1.0, [
        K(0.4, "out", off=[-20, -60], lean=-16, g={"wing": -50, "reach": -26, "head": -14}),
        K(0.48, "io", off=[-18, -64], lean=-18, g={"wing": 40, "reach": -28}),
        K(0.62, "snap", off=[66, 12], lean=20, g={"wing": -30, "reach": 50, "head": 20, "jaw": 24}),
        K(0.82, "out", off=[48, -6], lean=6, g={"wing": 20, "reach": 24, "head": 10}),
    ], impact=0.62, still=0.6, fx="melee")
    d["sweep"] = clip(0.95, [
        K(0.35, "out", off=[-10, -40], lean=-10, g={"wing": -46}),
        K(0.55, "snap", off=[40, -10], lean=10, g={"wing": 46, "reach": 30}),
        K(0.75, "out", off=[30, -20], lean=4, g={"wing": -20, "reach": 10}),
    ], impact=0.55, still=0.6, fx="melee")
    d["hex"] = clip(0.9, [
        K(0.35, "out", off=[0, -24], lean=-6, g={"wing": -40, "head": -16, "jaw": 24}),
        K(0.5, "snap", off=[8, -20], lean=-2, g={"wing": 40, "head": -12, "jaw": 30}),
        K(0.7, "out", off=[4, -14], g={"wing": -20, "head": -10, "jaw": 20}),
    ], impact=0.5, release=0.5, still=0.6, fx="hex")
    d["guard"] = clip(0.7, [
        K(0.3, "snap", off=[-10, -6], lean=-6, g={"wing": 40, "head": 10}),
        K(0.7, "io", off=[-8, -4], lean=-4, g={"wing": 36, "head": 8}),
    ], impact=0.3, still=0.8, fx="ward")
    d["protect"] = d["guard"]
    d["rouse"] = d["hex"]
    d["death"] = clip(1.1, [
        K(0.2, "snap", off=[-10, -10], lean=-10, g={"wing": -40, "head": -14}),
        K(1.0, "in", off=[-6, 120], lean=30, sq=0.92, g={"wing": -60, "head": 30}),
    ], hold=True, still=1.0)
    return d


def coil():
    d = base()
    d["sway"] = 1.6
    d["idle"] = clip(3.0, [
        K(0.0, sq=1.0, g={"reach": -4, "head": 0, "tail": -4}),
        K(0.5, sq=1.01, g={"reach": 4, "head": 4, "tail": 4}),
    ], loop=True)
    d["idle_dd"] = clip(3.4, [
        K(0.0, sq=0.95, lean=-3, g={"reach": 10, "head": 12}),
        K(0.5, sq=0.94, lean=-3, g={"reach": 12, "head": 14}),
    ], loop=True)
    d["strike"] = clip(0.75, [
        K(0.4, "out", off=[-8, 0], lean=-8, sq=1.03, g={"reach": -30, "head": -20, "jaw": -6}),
        K(0.52, "snap", off=[26, 0], lean=10, sq=0.98, g={"reach": 50, "head": 26, "jaw": 26}),
        K(0.76, "out", off=[20, 0], lean=5, g={"reach": 34, "head": 14, "jaw": 8}),
    ], impact=0.52, still=0.8, fx="melee")
    d["heavy"] = clip(0.95, [
        K(0.45, "out", off=[-14, 0], lean=-12, sq=1.06, g={"reach": -44, "head": -26, "jaw": -8}),
        K(0.6, "snap", off=[36, 0], lean=14, sq=0.96, g={"reach": 70, "head": 32, "jaw": 30}),
        K(0.82, "out", off=[26, 0], lean=6, g={"reach": 44, "head": 16, "jaw": 10}),
    ], impact=0.6, still=0.85, fx="melee")
    d["sweep"] = clip(0.95, [
        K(0.35, "out", lean=-10, g={"reach": -40, "head": -20, "tail": 20}),
        K(0.55, "snap", off=[20, 0], lean=12, g={"reach": 60, "head": 20, "tail": -20}),
        K(0.78, "out", off=[14, 0], lean=4, g={"reach": 30, "head": 10}),
    ], impact=0.55, still=0.85, fx="melee")
    d["hex"] = clip(0.85, [
        K(0.4, "out", lean=-6, sq=1.04, g={"reach": -20, "head": -24, "jaw": 30}),
        K(0.55, "snap", lean=-3, sq=1.05, g={"reach": -10, "head": -18, "jaw": 34}),
        K(0.75, "out", lean=-2, g={"reach": -6, "head": -10, "jaw": 20}),
    ], impact=0.55, release=0.55, still=0.8, fx="hex")
    d["guard"] = clip(0.7, [
        K(0.3, "snap", lean=-4, sq=0.92, g={"reach": 20, "head": 20}),
        K(0.7, "io", lean=-3, sq=0.93, g={"reach": 18, "head": 18}),
    ], impact=0.3, still=0.9, fx="ward")
    d["protect"] = d["guard"]
    d["rouse"] = d["hex"]
    return d


def mass():
    d = base()
    d["idle"] = clip(2.2, [
        K(0.0, sq=1.0, off=[0, 0], g={"reach": -3, "spread": -2}),
        K(0.5, sq=1.015, off=[0, -3], g={"reach": 3, "spread": 3}),
    ], loop=True)
    d["idle_dd"] = clip(2.8, [
        K(0.0, sq=0.95, off=[0, 4]),
        K(0.5, sq=0.94, off=[0, 6]),
    ], loop=True)
    d["strike"] = clip(0.7, [
        K(0.4, "out", off=[-12, 4], lean=-6, sq=0.94, g={"reach": -20, "spread": -10}),
        K(0.52, "snap", off=[56, -10], lean=8, sq=1.1, g={"reach": 40, "spread": 14}),
        K(0.75, "out", off=[40, 0], lean=3, sq=0.97, g={"reach": 20}),
    ], impact=0.52, still=0.8, fx="melee")
    d["death"] = clip(1.1, [
        K(0.2, "snap", off=[-8, -6], sq=1.06),
        K(1.0, "in", off=[0, 40], sq=0.78, g={"reach": 20, "spread": 30}),
    ], hold=True, still=1.0)
    d["heavy"] = clip(0.9, [
        K(0.45, "out", off=[-18, 6], lean=-8, sq=0.9, g={"reach": -30, "spread": -14}),
        K(0.6, "snap", off=[58, -16], lean=10, sq=1.08, g={"reach": 40, "spread": 20}),
        K(0.72, "in", off=[52, 0], sq=0.94),
        K(0.86, "out", off=[40, 0], sq=1.0),
    ], impact=0.64, still=0.85, fx="melee")
    d["sweep"] = clip(0.9, [
        K(0.35, "out", off=[-10, 0], lean=-8, sq=0.95, g={"reach": -30}),
        K(0.5, "snap", off=[30, 0], lean=10, sq=1.04, g={"reach": 40}),
        K(0.65, "snap", off=[24, 0], lean=-6, g={"reach": -10}),
        K(0.8, "snap", off=[30, 0], lean=8, g={"reach": 30}),
    ], impact=0.5, still=0.85, fx="melee", hits=[0.5, 0.8])
    d["hex"] = clip(0.85, [
        K(0.4, "out", off=[0, -10], sq=1.06, g={"reach": -20, "spread": -8}),
        K(0.55, "snap", off=[6, -6], sq=0.96, lean=4, g={"reach": 24, "spread": 24}),
        K(0.75, "out", off=[2, -2], sq=1.02),
    ], impact=0.55, release=0.55, still=0.8, fx="hex")
    d["guard"] = clip(0.7, [
        K(0.3, "snap", off=[-8, 4], sq=0.9, lean=-3, g={"spread": -14}),
        K(0.7, "io", off=[-6, 3], sq=0.92, lean=-2, g={"spread": -12}),
    ], impact=0.3, still=0.9, fx="ward")
    d["protect"] = d["guard"]
    d["rouse"] = d["hex"]
    return d


def scaled(d, lean=1.0, reach=1.0, off=1.0, head=1.0):
    """Tones a set down for a body plan: a long body tips about its feet far more than a man does."""
    for c in d.values():
        if not isinstance(c, dict) or "keys" not in c:
            continue
        for k in c["keys"]:
            if "lean" in k:
                k["lean"] = round(k["lean"] * lean, 2)
            if "off" in k:
                k["off"] = [round(k["off"][0] * off, 1), k["off"][1]]
            if "g" in k and "reach" in k["g"]:
                k["g"]["reach"] = round(k["g"]["reach"] * reach, 1)
            if "g" in k and "head" in k["g"]:
                k["g"]["head"] = round(k["g"]["head"] * head, 1)
    return d


HANGING = ["chain", "rope", "lantern", "lamp", "censer", "cage", "bucket", "keys", "sack", "hourglass", "scales", "noose", "pendant"]


# ------------------------------------------------------------------ foes whose two-handed hold the arm cannot keep
# (motion_audit, 2026-12-04): their off hand left the pole by 40-160 px or bent the elbow through itself, so they hold
# it in one hand. Each gets a set of its own: its archetype with grips turned off.
NO_GRIPS = ["barrow_chaplain", "eel_catcher", "fleet_marine", "gas_burner", "gravedigger", "hypocaust_stoker",
            "mole_catcher", "pest_house_watchman", "star_lighter", "stilt_fowler", "thrall", "thunder_seraph",
            "folk_sweeper"]
ROOTED = ["floor", "base", "throne", "pool", "hole", "heap", "mound", "nest", "plinth", "pedestal", "shaft", "hull", "sea",
          "water", "road", "mill", "case", "pier", "stake", "web", "hall", "spire", "disc", "wheel", "stack", "ice",
          "firebox", "curtain", "lap", "swing"]


def plan_of(B):
    """Motion.body_plan (scripts/motion.gd), the same rules."""
    words, root = set(), ""
    for b in B:
        if B[b]["parent"] is None and not root:
            root = b
        for w in b.split("_"):
            words.add(w.rstrip("0123456789"))
    has = lambda L: any(w in words for w in L)
    plan = "mass"
    if "upperarm" in words:
        plan = "humanoid"
    elif has(["wing"]):
        plan = "flier"
    elif has(["leg", "claw"]) and not has(["seg", "tentacle"]):
        plan = "beast"
    elif has(["seg", "tentacle", "coil", "arm", "neck", "tail"]):
        plan = "coil"
    if any(w.rstrip("0123456789") in ROOTED for w in root.split("_")) and plan != "flier":
        plan += "_rooted"
    return plan


# single figures' corrections (2026-12-23): a chain made fast at both ends does not swing; a figure rising from a crack in
# the floor does not tip the floor; tears fall straight down
FIGURE = {
    "kraken_arm": {"dyn": {"chain": {"g": 0.0, "z": 0.9, "max": 1.0, "i": 0.0, "f": 4.0}}},
    "mould_sitter": {"seated": True},   # cast to his plinth
    "steam_wraith": {"seated": True},
    "weeping_nun": {"dyn": {"tears": {"g": 1.0, "z": 0.9, "max": 60.0, "i": 0.1, "f": 4.0}}},
}


def figure_files():
    """A set of its own for each foe that changes something on top of its archetype or grip: a hold the arm cannot keep
    (NO_GRIPS), a seated, kneeling or mounted pose (the grip's rooted set), shooting (draw and loose for every blow), a
    weapon in each hand (both arms swing)."""
    assign = json.load(open(os.path.join(OUT, "foes.json"))).get("rigs", {})
    E = json.load(open(os.path.join(OUT, "..", "enemies.json")))
    extra = foe_grips.specials(E)
    for key in NO_GRIPS:
        extra.setdefault(key, {})["grips"] = []
    for key, x in FIGURE.items():
        extra.setdefault(key, {}).update(x)
    for key, x in sorted(extra.items()):
        B = json.load(open(os.path.join(OUT, "..", "rigs_li", key + ".json")))["bones"]
        d = {"base": assign.get(key, "foe_" + plan_of(B))}
        if x.get("seated") and not d["base"].endswith("_rooted"):
            d["base"] += "_rooted"
        if "grips" in x:
            d["grips"] = []
        if "dyn" in x:
            d["dyn"] = x["dyn"]
        if x.get("dual"):
            d["dual"] = True
        if "slots" in x:
            d["slots"] = dict(SLOTS, **x["slots"])
        if key in late.by_hand():
            continue
        with open(os.path.join(OUT, f"foe_{key}.json"), "w") as f:
            json.dump(d, f, indent=1)
    print("figures with a set of their own on top of their grip:", len(extra))


def write_sets():
    os.makedirs(OUT, exist_ok=True)
    sets = {"humanoid": humanoid(), "beast": scaled(beast(), lean=0.15, head=0.7, off=1.0), "flier": scaled(flier(), lean=0.35, off=1.2, head=0.7),
            "coil": scaled(coil(), lean=0.15, reach=0.45, head=0.7), "mass": scaled(mass(), lean=0.15)}
    # rooted: seated on a throne, lying on a tail, growing from the floor. The body acts, the base never moves.
    for plan in ("humanoid", "coil", "mass", "beast"):
        sets[plan + "_rooted"] = scaled(copy.deepcopy(sets[plan]), lean=0.0, off=0.0)
        sets[plan + "_rooted"]["floor_lift"] = False   # a base fixed to the world is never lifted off it
    # the human-bodied regular foes and elites play their grip's set (foe_grips.py); hits, death and step are shared
    shared = base()
    shared["idle_dd"] = sets["humanoid"]["idle_dd"]
    sets.update(foe_grips.sets(shared, scaled))
    mended = late.by_hand()
    for name, d in sets.items():
        if name in mended:   # corrected by hand since: by_hand.txt
            continue
        d = copy.deepcopy(d)
        d["auto_dyn"] = True   # capes, hair, rags, skirts and hanging props found by name swing under gravity
        d["floor_props"] = True   # a staff or pole swung into the floor comes to rest on it
        d["floor"] = ["skirt", "robe", "cloak", "apron", "tabard", "hem", "dress", "gown", "throne", "chair", "seat"]
        with open(os.path.join(OUT, f"foe_{name}.json"), "w") as fh:
            json.dump(d, fh, indent=1)
        print("wrote foe_" + name)
    assign = {"rigs": {
        "drowned_king": "foe_humanoid_rooted", "siren": "foe_humanoid_rooted", "kraken_arm": "foe_coil_rooted",
        "crucible": "foe_mass", "green_lion": "foe_beast", "best_families": "foe_mass", "burning_lung": "foe_mass_rooted",
    }}
    E = json.load(open(os.path.join(OUT, "..", "enemies.json")))
    rig_plan = lambda k: plan_of(json.load(open(os.path.join(OUT, "..", "rigs_li", k + ".json")))["bones"])
    assign["rigs"].update(foe_grips.assign(E, rig_plan))
    assign["rigs"].update({"icewed_captain": "foe_grip_onehand", "recording_angel": "foe_grip_load"})   # chosen by hand
    with open(os.path.join(OUT, "foes.json"), "w") as fh:
        json.dump(assign, fh, indent=1)
    print("wrote foes.json")


if __name__ == "__main__":
    write_sets()
    figure_files()
    late.run()
