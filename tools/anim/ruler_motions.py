#!/usr/bin/env python3
"""Writes data/motions/foe_<ruler>.json: each ruler's own motion set (animation phase, 2026-12-04).

A ruler's set is built on its body plan's archetype ("base") and adds signature clips for its own named moves
("intents": {intent name: clip}); moves it does not name play the archetype clip for their kind. Clips use the
ruler's own bones (raw angles authored as if the figure faced right, which is how foes are mirrored back), group
channels (reach, head, jaw, wing, tail, spread) and shifts ("s": {bone: [dx, dy]}). Rulers also move slower than
their court (scripts/ui_unit.gd), so these timings stretch by about a fifth in the fight.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hero_motions import K, clip

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "motions")
R = {}


def ruler(key, base, clips, intents, **extra):
    d = {"base": base}
    d.update(extra)
    d.update(clips)
    d["intents"] = intents
    R[key] = d


def osc(dur, bone, amp, n, t0=0.15, t1=0.85, **kw):
    """n swings of a bone between t0 and t1 (a bell tolling, wings buzzing)."""
    keys = []
    for i in range(n):
        t = t0 + (t1 - t0) * (i + 0.5) / n
        keys.append(K(round(t, 3), "io", b={bone: amp if i % 2 == 0 else -amp}))
    return clip(dur, keys, **kw)


# ------------------------------------------------------------------ the Drowned Kingdom
ruler("drowned_king", "foe_humanoid_rooted", {
    # the sceptre swung backhand from across his body, his whole torso turning on the throne
    "backhand": clip(1.0, [
        K(0.36, "out", g={"reach": -70}, b={"torso": -12, "head": -4}),
        K(0.44, "lin", g={"reach": -74}, b={"torso": -13, "head": -4}),
        K(0.56, "snap", g={"reach": 95}, b={"torso": 14, "head": 6}),
        K(0.78, "out", g={"reach": 80}, b={"torso": 10, "head": 4}),
    ], impact=0.56, still=0.9, fx="melee"),
    "long_backhand": clip(1.15, [
        K(0.4, "out", g={"reach": -95}, b={"torso": -16, "head": -6}),
        K(0.5, "lin", g={"reach": -98}, b={"torso": -17, "head": -6}),
        K(0.62, "snap", g={"reach": 130}, b={"torso": 18, "head": 8}),
        K(0.84, "out", g={"reach": 110}, b={"torso": 14, "head": 5}),
    ], impact=0.62, still=0.9, fx="melee"),
    # the sceptre raised high over the court, the crown tipped back
    "decree": clip(1.1, [
        K(0.45, "io", g={"reach": -130, "oreach": 30}, b={"torso": -8, "head": -14}),
        K(0.75, "io", g={"reach": -134, "oreach": 32}, b={"torso": -8, "head": -16}),
    ], impact=0.55, release=0.5, still=0.9, fx="hex_all"),
    "royal_breath": clip(0.9, [
        K(0.4, "io", sq=1.03, b={"torso": -6, "head": -8}),
        K(0.75, "io", sq=1.02, b={"torso": -5, "head": -6}),
    ], impact=0.4, still=0.9, fx="ward"),
    "gorge": clip(1.1, [
        K(0.35, "io", b={"torso": 16, "head": 18}, g={"oreach": 40}),
        K(0.55, "snap", b={"torso": 12, "head": 10}, g={"oreach": 20}),
        K(0.75, "io", b={"torso": 16, "head": 18}, g={"oreach": 40}),
    ], impact=0.55, still=0.9, fx="heal"),
}, {"Sceptre Backhand": "backhand", "Long Backhand": "long_backhand", "Crown of Tides": "decree",
    "Drown the Court": "decree", "Royal Breath": "royal_breath", "Gorge on the Court": "gorge"})

ruler("bell_below", "foe_mass_rooted", {
    # the great bell is hauled up on its chain, swings out and comes back on the front rank
    "swing": clip(1.2, [
        K(0.36, "out", b={"chain": 6}, s={"chain": [0, -60]}),
        K(0.58, "snap", b={"chain": -9, "clapper": 20}, s={"chain": [0, -70]}),
        K(0.8, "out", b={"chain": 3, "clapper": -12}, s={"chain": [0, -30]}),
    ], impact=0.58, still=0.9, fx="melee"),
    # it tolls: short swings, the clapper striking each time
    "toll": clip(1.2, [
        K(0.2, "io", b={"chain": -8, "clapper": 22}),
        K(0.35, "snap", b={"chain": 8, "clapper": -22}),
        K(0.5, "io", b={"chain": -8, "clapper": 22}),
        K(0.65, "snap", b={"chain": 8, "clapper": -22}),
    ], impact=0.35, still=0.8, fx="hex_all"),
    "clapper": clip(1.0, [
        K(0.35, "out", b={"clapper": 14, "chain": 2}, s={"chain": [0, -24]}),
        K(0.5, "snap", b={"clapper": -16, "chain": -4}, s={"chain": [0, -30]}),
        K(0.7, "out", b={"clapper": 6}, s={"chain": [0, -10]}),
    ], impact=0.5, still=0.9, fx="melee"),
    "reach": clip(1.0, [
        K(0.4, "out", b={"reacher": -25, "chain": -6}),
        K(0.56, "snap", b={"reacher": 35, "chain": 6}),
    ], impact=0.56, still=0.9, fx="melee"),
    "hum": osc(1.0, "bell", 2, 6, fx="ward", impact=0.4),
}, {"Swing": "swing", "Toll": "toll", "Knell": "toll", "The Clapper Wakes": "clapper", "Reaching Dead": "reach",
    "Low Hum": "hum"}, floor_rotate=False, auto_dyn=False, dyn={"chain_loose": "hang"})

ruler("mother_of_brine", "foe_humanoid_rooted", {
    # both arms open and close around the front hero
    "embrace": clip(1.1, [
        K(0.4, "out", g={"reach": -40, "oreach": -40}, b={"torso": -8, "head": -6}),
        K(0.6, "snap", g={"reach": 80, "oreach": 80}, b={"torso": 14, "head": 6}),
        K(0.8, "out", g={"reach": 60, "oreach": 60}, b={"torso": 10}),
    ], impact=0.6, still=0.9, fx="melee"),
    "lullaby": clip(1.2, [
        K(0.3, "io", b={"torso": 6, "head": 10}),
        K(0.55, "io", b={"torso": -4, "head": -4}),
        K(0.8, "io", b={"torso": 6, "head": 10}),
    ], impact=0.5, still=0.8, fx="hex_all"),
}, {"Embrace": "embrace", "Devour the Weak": "embrace", "Lullaby": "lullaby", "Cradle Song": "lullaby"})

# ------------------------------------------------------------------ the Garden
ruler("antlered_mother", "foe_beast", {
    # head down, antlers levelled, a charge
    "gore": clip(1.1, [
        K(0.4, "out", off=[-16, 0], g={"head": 22, "tail": 10}, b={"neck": 10}),
        K(0.48, "lin", off=[-18, 0], g={"head": 24}, b={"neck": 12}),
        K(0.62, "snap", off=[60, 0], g={"head": 30, "tail": -14}, b={"neck": 14}),
        K(0.82, "out", off=[48, 0], g={"head": 18}, b={"neck": 8}),
    ], impact=0.62, still=0.9, fx="melee", plant=True),
    # she rears, head up, and breathes out spores
    "rear": clip(1.2, [
        K(0.4, "out", lean=-4, sq=1.03, g={"head": -24, "jaw": 20}, b={"neck": -14}),
        K(0.6, "snap", lean=-2, sq=1.02, g={"head": -16, "jaw": 34}, b={"neck": -10}),
        K(0.8, "io", g={"head": -10, "jaw": 10}),
    ], impact=0.6, release=0.58, still=0.9, fx="hex_all", plant=True),
}, {"Gore": "gore", "Blight Bloom": "rear", "Spore Exhalation": "rear", "Hundred Eyes": "rear",
    "The Fungus Blooms": "rear"})

ruler("green_lion", "foe_beast", {
    "swipe": clip(0.95, [
        K(0.36, "out", b={"arm_n_1": -40, "arm_n_2": -20, "head": -6}),
        K(0.5, "snap", off=[24, 0], b={"arm_n_1": 50, "arm_n_2": 20, "head": 8}),
        K(0.62, "out", b={"arm_f_1": -40, "arm_f_2": -20}),
        K(0.74, "snap", off=[30, 0], b={"arm_f_1": 50, "arm_f_2": 20, "arm_n_1": 20}),
    ], impact=0.5, still=0.9, fx="melee", hits=[0.5, 0.74]),
    "roar": clip(1.1, [
        K(0.4, "out", sq=1.03, g={"head": -18, "jaw": 30}, b={"chest": -6}),
        K(0.7, "io", sq=1.02, g={"head": -14, "jaw": 34}),
    ], impact=0.5, release=0.48, still=0.9, fx="hex_all"),
}, {"Thorn Claws": "swipe", "Swipe and Swipe Again": "swipe", "Spore Roar": "roar", "Smoking Mane": "roar"})

# ------------------------------------------------------------------ the Foundry and the Pits
ruler("anvil_titan", "foe_humanoid", {
    # the hammer lifted high, a beat, then brought down with his whole weight
    "full_blow": clip(1.25, [
        K(0.38, "out", sq=1.02, g={"reach": -120, "oreach": -20}, b={"torso": -12, "head": -8}),
        K(0.5, "lin", sq=1.02, g={"reach": -124}, b={"torso": -13, "head": -8}),
        K(0.62, "snap", sq=0.95, off=[24, 0], g={"reach": 120, "oreach": 20}, b={"torso": 16, "head": 6}),
        K(0.84, "out", sq=0.97, g={"reach": 100}, b={"torso": 12}),
    ], impact=0.62, still=0.9, fx="melee"),
    # light taps on the anvil, testing the line
    "tap": clip(0.9, [
        K(0.2, "out", g={"reach": -20}), K(0.3, "snap", g={"reach": 30}),
        K(0.45, "out", g={"reach": -20}), K(0.55, "snap", g={"reach": 40}, off=[10, 0]),
    ], impact=0.55, still=0.8, fx="melee"),
}, {"The Full Blow": "full_blow", "Every Blow Is Plasma": "full_blow", "Tap the Anvil": "tap", "Rivet": "tap"})

ruler("crucible", "foe_mass", {
    # the crucible tips on its chains and pours a wave of bronze
    "pour": clip(1.2, [
        K(0.4, "out", b={"pot": 12, "swing": 3}),
        K(0.6, "snap", b={"pot": -30, "swing": -5}),
        K(0.82, "io", b={"pot": -24, "swing": -3}),
    ], impact=0.6, still=0.9, fx="melee"),
    "rod": clip(1.0, [
        K(0.4, "out", b={"bar": -14, "pourer_1": -10, "pourer_2": -10}),
        K(0.56, "snap", b={"bar": 18, "pourer_1": 14, "pourer_2": 14}),
    ], impact=0.56, still=0.9, fx="melee"),
    "rock": osc(1.2, "swing", 8, 4, fx="ward", impact=0.4),
}, {"Wave of Bronze": "pour", "Sparks Down the Stream": "pour", "Skimming Rod": "rod", "Swing on the Chains": "rock"})

ruler("iron_bull", "foe_mass", {
    # head lowered, a charge through the line
    "ram": clip(1.1, [
        K(0.4, "out", off=[-20, 0], b={"head": 18}, sq=0.97),
        K(0.48, "lin", off=[-22, 0], b={"head": 20}, sq=0.97),
        K(0.6, "snap", off=[70, 0], b={"head": 24}, sq=1.03),
        K(0.82, "out", off=[50, 0], b={"head": 10}),
    ], impact=0.6, still=0.9, fx="melee"),
    "bellow": clip(1.1, [
        K(0.4, "out", sq=1.04, b={"head": -18, "jaw": 30}),
        K(0.7, "io", sq=1.03, b={"head": -14, "jaw": 34}),
    ], impact=0.45, release=0.42, still=0.9, fx="hex_all"),
}, {"Ram": "ram", "Snapped Horn": "ram", "Iron Weight": "ram", "The Bellow": "bellow", "The Seams Split": "bellow"})

ruler("burning_lung", "foe_mass_rooted", {
    "inhale": clip(1.2, [
        K(0.5, "io", sq=1.07, b={"head": -10, "jaw": -6}),
        K(0.85, "io", sq=1.08, b={"head": -12, "jaw": -6}),
    ], impact=0.6, still=0.9, fx="buff"),
    "exhale": clip(1.1, [
        K(0.3, "out", sq=1.06, b={"head": -10}),
        K(0.48, "snap", sq=0.93, off=[10, 0], b={"head": 10, "jaw": 34}),
        K(0.8, "io", sq=0.97, b={"head": 6, "jaw": 20}),
    ], impact=0.48, release=0.46, still=0.9, fx="quake"),
    "tongue": clip(1.0, [
        K(0.4, "out", b={"head": -8, "jaw": 20}),
        K(0.56, "snap", off=[16, 0], b={"head": 14, "jaw": 30}),
    ], impact=0.56, still=0.9, fx="melee"),
}, {"Inhale": "inhale", "The Last Inhale": "inhale", "Exhale": "exhale", "Burning Breath": "exhale",
    "The Last Breath": "exhale", "The Tongue": "tongue"})

ruler("powder_mill", "foe_beast", {
    # the horse kicks out behind it at the line
    "kick": clip(0.95, [
        K(0.4, "out", lean=2, b={"leg_hn_1": 20, "leg_hn_2": -20, "head": 8}),
        K(0.55, "snap", lean=-3, b={"leg_hn_1": -50, "leg_hn_2": 20, "head": -6}),
    ], impact=0.55, still=0.9, fx="melee"),
    "turn": osc(1.2, "stone", 20, 3, fx="melee", impact=0.5),
}, {"The Horse Kicks": "kick", "The Full Turn": "turn"})

ruler("great_copper", "foe_mass_rooted", {
    "valve": clip(1.1, [
        K(0.3, "out", b={"valve": -40}),
        K(0.5, "snap", b={"valve": 120, "steam_1": 20, "steam_2": -20, "steam_3": 20}, sq=1.03),
        K(0.8, "io", b={"valve": 90, "steam_1": 10, "steam_2": -10}),
    ], impact=0.5, release=0.48, still=0.9, fx="quake"),
    "rake": clip(1.0, [
        K(0.4, "out", b={"door": -40, "stoker_1": -15}),
        K(0.56, "snap", b={"door": -60, "stoker_1": 25, "stoker_2": 20}),
    ], impact=0.56, still=0.9, fx="melee"),
}, {"The Valve Lifts": "valve", "The Seams Split": "valve", "Weeping Seams": "valve", "Rake the Coals": "rake",
    "Shovel": "rake"})

ruler("owner", "foe_humanoid", {
    "both_hands": clip(1.1, [
        K(0.4, "out", g={"reach": -90, "oreach": -90}, b={"torso": -10, "head": -6}),
        K(0.58, "snap", off=[20, 0], g={"reach": 100, "oreach": 100}, b={"torso": 16, "head": 6}, sq=0.97),
    ], impact=0.58, still=0.9, fx="melee"),
}, {"Both Hands Down": "both_hands", "The Lamp Drops": "both_hands"})

# ------------------------------------------------------------------ Silence and the Spire
ruler("cold_star", "foe_mass", {
    "idle": clip(6.0, [
        K(0.0, b={"ring_1": -6, "ring_2": 4, "ring_3": -3}),
        K(0.5, b={"ring_1": 6, "ring_2": -4, "ring_3": 3}),
    ], loop=True),
    # the eye opens: the lids draw apart and the rings turn
    "open": clip(1.4, [
        K(0.4, "io", s={"lid_u": [0, -26], "lid_l": [0, 20]}, b={"ring_1": 30, "ring_2": -20}),
        K(0.8, "io", s={"lid_u": [0, -28], "lid_l": [0, 22]}, b={"ring_1": 40, "ring_2": -28}),
    ], impact=0.45, release=0.42, still=0.9, fx="hex_all"),
    "wider": clip(1.4, [
        K(0.45, "io", sq=1.04, s={"lid_u": [0, -48], "lid_l": [0, 38]}, b={"ring_1": 60, "ring_2": -40, "ring_3": 30}),
        K(0.8, "io", sq=1.03, s={"lid_u": [0, -48], "lid_l": [0, 38]}, b={"ring_1": 70, "ring_2": -46, "ring_3": 34}),
    ], impact=0.5, release=0.48, still=0.9, fx="quake"),
    "lance": clip(1.0, [
        K(0.4, "out", s={"lid_u": [0, -10], "lid_l": [0, 8]}),
        K(0.55, "snap", s={"lid_u": [0, -18], "lid_l": [0, 14]}, g={"reach": 20}, sq=1.03),
    ], impact=0.55, release=0.53, still=0.9, fx="bolt"),
}, {"Black Gaze": "open", "Stop the Warmth": "open", "The Eye Opens": "open", "It Opens Wider": "wider",
    "Star Lance": "lance", "Collapse": "wider"}, sway=0.0)

ruler("last_hour", "foe_mass_rooted", {
    "idle": clip(2.0, [
        K(0.0, b={"pendulum": -10, "hand_sec": 0}),
        K(0.5, b={"pendulum": 10, "hand_sec": 30}),
        K(0.999, b={"hand_sec": 60}),
    ], loop=True),
    # the hammer drawn back and struck on the bell
    "strike": clip(1.0, [
        K(0.4, "out", b={"hammer": -40}),
        K(0.52, "snap", b={"hammer": 18, "bell": 4}),
        K(0.7, "out", b={"hammer": 0, "bell": -3}),
    ], impact=0.52, still=0.8, fx="melee"),
    "pendulum": clip(1.1, [
        K(0.4, "out", b={"pendulum": -40}),
        K(0.6, "snap", b={"pendulum": 45}),
        K(0.8, "out", b={"pendulum": -10}),
    ], impact=0.6, still=0.9, fx="melee"),
    # the hands sweep round to midnight
    "midnight": clip(1.6, [
        K(0.6, "in", b={"hand_min": 360, "hand_hour": 90}),
        K(0.7, "snap", b={"hand_min": 360, "hand_hour": 90, "hammer": -40}),
        K(0.78, "snap", b={"hand_min": 360, "hand_hour": 90, "hammer": 18}),
        K(1.0, "lin", b={"hand_min": 360, "hand_hour": 90}),
    ], impact=0.78, still=0.9, fx="quake"),
    "stop": clip(1.2, [
        K(0.3, "snap", b={"pendulum": 0, "hand_sec": -20}),
        K(0.8, "io", b={"pendulum": 0, "hand_sec": -20}),
    ], impact=0.3, still=1.0, fx="hex_all"),
}, {"Strike the Hour": "strike", "Pendulum": "pendulum", "Midnight": "midnight", "Stop All Clocks": "stop",
    "The Chime": "strike"})

ruler("great_refractor", "foe_humanoid_rooted", {
    # the tube swung onto a rank and sighted
    "sight": clip(1.0, [
        K(0.4, "io", b={"tube": -6, "finder": 4}, g={"reach": 30}),
        K(0.7, "io", b={"tube": -8, "finder": 6}, g={"reach": 34}),
    ], impact=0.45, release=0.42, still=0.8, fx="hex"),
    "counterweight": clip(1.1, [
        K(0.4, "out", b={"counterweight": -25}),
        K(0.6, "snap", b={"counterweight": 30, "tube": 6}),
    ], impact=0.6, still=0.9, fx="melee"),
}, {"Sighted: Rank 1": "sight", "Sighted: Rank 2": "sight", "Sighted: Rank 3": "sight", "Sighted: Rank 4": "sight",
    "Counterweight": "counterweight"})

ruler("wheel_of_thrones", "foe_mass_rooted", {
    "idle": clip(8.0, [K(0.0, b={"outer": 0, "inner": 0}), K(0.999, b={"outer": 360, "inner": -360})], loop=True),
    # the rim grinds forward over the line
    "grind": clip(1.2, [
        K(0.3, "out", b={"outer": -30}),
        K(0.6, "snap", b={"outer": 120, "inner": -60}, sq=0.98),
        K(1.0, "out", b={"outer": 0, "inner": 0}),
    ], impact=0.6, still=0.9, fx="melee"),
    "spin": clip(1.2, [
        K(0.8, "in", b={"outer": 540, "inner": -540}),
        K(1.0, "out", b={"outer": 720, "inner": -720}),
    ], impact=0.8, still=0.9, fx="buff"),
    "eye": clip(1.2, [
        K(0.45, "io", sq=1.04, b={"hub_eye": 10}),
        K(0.8, "io", sq=1.03, b={"hub_eye": -10}),
    ], impact=0.5, release=0.48, still=0.9, fx="quake"),
}, {"The Rim Grinds": "grind", "The Weight Is Found": "grind", "Sprung Tyre": "grind", "Spinning Up": "spin",
    "The Hub Eye Opens": "eye"})

ruler("hearth_grandmother", "foe_humanoid", {
    "needle": clip(0.9, [
        K(0.38, "out", g={"reach": -40}, b={"torso": -6, "head": -4}),
        K(0.5, "snap", off=[20, 0], g={"reach": 70}, b={"torso": 8}),
    ], impact=0.5, still=0.9, fx="pierce"),
    "stitch": clip(1.1, [
        K(0.25, "snap", g={"reach": 40}), K(0.38, "out", g={"reach": -10}),
        K(0.5, "snap", g={"reach": 40}), K(0.62, "out", g={"reach": -10}),
    ], impact=0.5, still=0.8, fx="hex"),
}, {"Long Needle": "needle", "The Stitch": "stitch", "Two Stitches": "stitch"})

# ------------------------------------------------------------------ the Sea, the Fleet and the Coast
ruler("thunder_whale", "foe_coil_rooted", {
    # the whale breaches: rises out of the water, then crashes down over the line
    "breach": clip(1.5, [
        K(0.35, "out", s={"body": [0, -18]}, b={"body": 9, "fin": -20}),
        K(0.5, "lin", s={"body": [0, -22]}, b={"body": 11, "fin": -24}),
        K(0.66, "in", s={"body": [10, 4]}, b={"body": -6, "fin": 30}, sq=0.97),
        K(0.85, "out", s={"body": [4, 2]}, b={"body": -2}),
    ], impact=0.66, still=1.0, fx="quake"),
    "fluke": clip(1.0, [
        K(0.4, "out", b={"fin": -30}), K(0.56, "snap", b={"fin": 40, "body": 4}),
    ], impact=0.56, still=0.9, fx="melee"),
    "song": clip(1.2, [
        K(0.4, "io", b={"jaw": 20, "body": -4}), K(0.75, "io", b={"jaw": 26, "body": -5}),
    ], impact=0.5, release=0.48, still=0.9, fx="quake"),
    "ram": clip(1.1, [
        K(0.4, "out", s={"body": [-20, 0]}), K(0.58, "snap", s={"body": [40, 0]}, b={"jaw": 10}),
    ], impact=0.58, still=0.9, fx="melee"),
}, {"Breach": "breach", "Blind Fluke": "fluke", "Thunder Song": "song", "Ram the Cliff": "ram"})

ruler("leviathan_ice", "foe_coil_rooted", {
    "jaw": clip(1.3, [
        K(0.4, "out", s={"skull": [0, 20]}, b={"jaw": -6}),
        K(0.6, "snap", s={"skull": [10, -40]}, b={"jaw": 34}, sq=1.02),
        K(0.82, "out", s={"skull": [0, -10]}, b={"jaw": 10}),
    ], impact=0.6, still=1.0, fx="melee"),
    "breach": clip(1.4, [
        K(0.4, "out", s={"back": [0, 20], "skull": [0, 20]}),
        K(0.62, "snap", s={"back": [0, -50], "skull": [0, -30]}, b={"jaw": 20}),
        K(0.86, "out", s={"back": [0, -10], "skull": [0, -6]}),
    ], impact=0.62, still=1.0, fx="quake"),
    "breath": clip(1.2, [K(0.5, "io", sq=1.05, b={"jaw": 12}), K(0.85, "io", sq=1.05, b={"jaw": 10})],
                   impact=0.5, release=0.48, still=0.9, fx="hex_all"),
}, {"The Jaw Breaks Through": "jaw", "Swallow Whole": "jaw", "Breach": "breach", "White Breath": "breath",
    "Draw Breath": "breath"})

ruler("last_prize", "foe_mass_rooted", {
    "idle": clip(4.0, [K(0.0, b={"hull_aft": -1.5, "hull_fore": 1.5}), K(0.5, b={"hull_aft": 1.5, "hull_fore": -1.5})], loop=True),
    # every gun fires: the barrels kick back along the rail, one after another, the hull heeling
    "broadside": clip(1.2, [
        K(0.3, "snap", s={"gun_1": [-40, 0]}, b={"hull_aft": 3, "hull_fore": 3}),
        K(0.38, "out", s={"gun_1": [0, 0], "gun_2": [-40, 0]}, b={"hull_aft": 4, "hull_fore": 4}),
        K(0.46, "snap", s={"gun_2": [0, 0], "gun_3": [-40, 0]}, b={"hull_aft": 5, "hull_fore": 5}),
        K(0.54, "out", s={"gun_3": [0, 0], "gun_4": [-40, 0]}, b={"hull_aft": 5, "hull_fore": 5}),
        K(0.72, "out", s={"gun_4": [0, 0]}, b={"hull_aft": -1.5, "hull_fore": -1.5}),
        K(0.9, "io", b={"hull_aft": 0.5, "hull_fore": 0.5}),
    ], impact=0.46, still=0.9, fx="quake", hits=[0.3, 0.46, 0.54]),
    "drag": clip(1.1, [
        K(0.4, "out", b={"sailor_1_arm": -40, "sailor_3_arm": -40}),
        K(0.58, "snap", b={"sailor_1_arm": 50, "sailor_3_arm": 50}),
    ], impact=0.58, still=0.9, fx="melee"),
}, {"Broadside": "broadside", "Drag Aboard": "drag", "Aboard at Last": "drag"})

ruler("the_broadside", "foe_humanoid_rooted", {
    "broadside": clip(1.3, [
        K(0.3, "snap", s={"gun_1": [-36, 0], "lid_1": [0, -14]}),
        K(0.38, "snap", s={"gun_1": [0, 0], "gun_2": [-36, 0], "lid_2": [0, -14]}),
        K(0.46, "snap", s={"gun_2": [0, 0], "gun_3": [-36, 0], "lid_3": [0, -14]}),
        K(0.54, "snap", s={"gun_3": [0, 0], "gun_4": [-36, 0], "lid_4": [0, -14]}),
        K(0.62, "snap", s={"gun_4": [0, 0], "gun_5": [-36, 0], "lid_5": [0, -14]}),
        K(0.8, "out", s={"gun_5": [0, 0]}),
    ], impact=0.46, still=0.9, fx="quake", hits=[0.3, 0.46, 0.62]),
}, {"Full Broadside": "broadside", "Every Gun at Once": "broadside", "Port Battery": "broadside"})

ruler("wind_seller", "foe_humanoid", {
    # the knotted cord held up, a knot pulled loose, the gust released
    "knot": clip(1.0, [
        K(0.4, "io", g={"reach": -60}, b={"head": -8}),
        K(0.55, "snap", g={"reach": 40, "oreach": 40}, b={"head": 4, "torso": 8}),
    ], impact=0.55, release=0.53, still=0.9, fx="quake"),
}, {"Offshore Gust": "knot", "Onshore Gust": "knot", "Knotted Cord": "knot", "The Third Knot": "knot"})

# ------------------------------------------------------------------ the Mire, the Barrow and the Hive
ruler("mire_mother", "foe_coil_rooted", {
    "gulp": clip(1.1, [
        K(0.4, "out", s={"head": [0, 16]}, b={"jaw": -4}),
        K(0.58, "snap", s={"head": [16, -24]}, b={"jaw": 34}),
        K(0.8, "out", s={"head": [0, 0]}, b={"jaw": 0}),
    ], impact=0.58, still=0.9, fx="melee"),
    "flood": clip(1.2, [
        K(0.45, "io", s={"head": [0, -14]}, b={"jaw": 20}, sq=1.03),
        K(0.8, "io", s={"head": [0, -10]}, b={"jaw": 14}),
    ], impact=0.5, release=0.48, still=0.9, fx="quake"),
    "sink": clip(1.0, [K(0.4, "io", s={"head": [0, 34]}), K(0.8, "io", s={"head": [0, 30]})],
                 impact=0.4, still=1.0, fx="ward"),
}, {"Gulp": "gulp", "Poison Flood": "flood", "Spit the Offerings": "flood", "Sink to the Chin": "sink"})

ruler("old_heron", "foe_beast", {
    "idle": clip(3.0, [K(0.0, b={"neck_1": 0, "neck_2": 0, "head": 0}),
                       K(0.5, b={"neck_1": -3, "neck_2": 2, "head": 3})], loop=True, plant=True),
    # the long neck drawn back into an S, then the beak driven down at the target
    "beak": clip(0.9, [
        K(0.4, "out", b={"neck_1": -15, "neck_2": 40, "neck_3": -30, "head": -5}),
        K(0.48, "lin", b={"neck_1": -16, "neck_2": 42, "neck_3": -32, "head": -5}),
        K(0.58, "snap", b={"neck_1": 35, "neck_2": -25, "neck_3": -5, "head": 35}),
        K(0.8, "out", b={"neck_1": 25, "neck_2": -15, "neck_3": -3, "head": 25}),
    ], impact=0.58, still=0.95, fx="pierce", plant=True),
    "two": clip(1.2, [
        K(0.3, "out", b={"neck_1": -12, "neck_2": 34, "neck_3": -26}),
        K(0.4, "snap", b={"neck_1": 30, "neck_2": -20, "neck_3": -4, "head": 30}),
        K(0.56, "out", b={"neck_1": -12, "neck_2": 34, "neck_3": -26}),
        K(0.66, "snap", b={"neck_1": 35, "neck_2": -25, "neck_3": -5, "head": 35}),
    ], impact=0.66, still=0.95, fx="pierce", hits=[0.4, 0.66], plant=True),
    "still": clip(1.2, [K(0.3, "io", b={"neck_1": -4, "neck_2": 8, "head": -4}),
                        K(0.9, "io", b={"neck_1": -4, "neck_2": 8, "head": -4})], impact=0.3, still=1.0, fx="buff", plant=True),
}, {"The Beak Falls": "beak", "Lift to the Crop": "beak", "Gulp": "beak", "Two Strikes": "two", "Stand Still": "still"})

ruler("dead_cart", "foe_mass_rooted", {
    "hook": clip(1.0, [
        K(0.4, "out", b={"upperarm_cn": -60, "forearm_cn": -20, "carter_torso": -8}),
        K(0.56, "snap", b={"upperarm_cn": 50, "forearm_cn": 10, "carter_torso": 10}),
    ], impact=0.56, still=0.9, fx="melee"),
    "heap": clip(1.1, [
        K(0.4, "out", b={"arm_1": -20, "arm_2": -25, "arm_3": -20}),
        K(0.58, "snap", b={"arm_1": 40, "arm_2": 45, "arm_3": 35}, g={"spread": 10}),
    ], impact=0.58, still=0.9, fx="melee"),
    "rattle": osc(1.0, "carter_head", 8, 6, fx="hex_all", impact=0.4),
}, {"Carter's Hook": "hook", "The Heap Reaches": "heap", "It No Longer Waits": "heap", "The Heap Spills": "heap",
    "The Carter's Rattle": "rattle"})

ruler("hive_queen", "foe_mass_rooted", {
    "idle": clip(0.6, [K(0.0, b={"wing_n": -6, "wing_f": 6}), K(0.5, b={"wing_n": 6, "wing_f": -6})], loop=True),
    # the abdomen curls under and the sting drives forward
    "sting": clip(1.0, [
        K(0.4, "out", b={"abdomen_1": -10, "abdomen_2": -15, "abdomen_3": -15}),
        K(0.56, "snap", b={"abdomen_1": 25, "abdomen_2": 35, "abdomen_3": 40, "head": 8}),
        K(0.78, "out", b={"abdomen_1": 10, "abdomen_2": 14, "abdomen_3": 16}),
    ], impact=0.56, still=0.9, fx="pierce"),
    "drone": osc(1.1, "wing_n", 14, 8, fx="hex_all", impact=0.4),
}, {"Royal Sting": "sting", "Swarm the Rear": "sting", "Drone of the Hive": "drone", "The Colony Stings": "drone"})

ruler("cicada_under_the_road", "foe_mass_rooted", {
    "forelegs": clip(1.0, [
        K(0.4, "out", b={"foreleg_n": -30, "foreleg_f": -30}),
        K(0.56, "snap", b={"foreleg_n": 40, "foreleg_f": 40, "shell": 4}),
    ], impact=0.56, still=0.9, fx="melee"),
    "song": osc(1.3, "wing_n", 10, 10, fx="hex_all", impact=0.4),
    "heave": clip(1.1, [
        K(0.4, "out", s={"shell": [0, 10]}), K(0.58, "snap", s={"shell": [0, -16], "stones": [0, -10]}, g={"spread": 10}),
    ], impact=0.58, still=0.9, fx="quake"),
}, {"Spade Forelegs": "forelegs", "The Song": "song", "The Shrill": "song", "The Paving Heaves": "heave"})

ruler("procession", "foe_mass", {
    "tips": clip(1.1, [
        K(0.4, "out", b={"float": -10}), K(0.58, "snap", b={"float": 22}, off=[14, 0]),
        K(0.8, "out", b={"float": 8}),
    ], impact=0.58, still=0.9, fx="melee"),
    "swings": clip(1.2, [
        K(0.35, "out", b={"float": -20}), K(0.55, "snap", b={"float": 24}), K(0.75, "out", b={"float": -8}),
    ], impact=0.55, still=0.9, fx="melee"),
    "falls": clip(1.4, [
        K(0.4, "out", b={"float": -14}, sq=1.02), K(0.62, "in", b={"float": 40}, off=[20, 0], sq=0.95),
        K(0.85, "out", b={"float": 26}),
    ], impact=0.62, still=1.0, fx="quake"),
}, {"The Saint Tips": "tips", "The Saint Swings": "swings", "The Saint Falls": "falls"})

ruler("stilt_hall", "foe_mass_rooted", {
    "stamp": clip(1.0, [
        K(0.4, "out", s={"pile_4_a": [0, -20], "pile_5_a": [0, -14]}, b={"hall": -2}),
        K(0.56, "snap", s={"pile_4_a": [0, 6], "pile_5_a": [0, 6]}, b={"hall": 2}, sq=0.98),
    ], impact=0.56, still=0.9, fx="melee"),
    "shift": osc(1.2, "hall", 3, 4, fx="ward", impact=0.4),
}, {"Stamp the Pile": "stamp", "Wade the Mere": "stamp", "Shift Weight": "shift"})

ruler("rat_king", "foe_mass_rooted", {
    "pour": clip(1.2, [
        K(0.4, "out", g={"spread": -10}, sq=0.95), K(0.6, "snap", g={"spread": 26}, off=[30, 0], sq=1.06),
        K(0.85, "out", g={"spread": 6}, off=[10, 0]),
    ], impact=0.6, still=0.9, fx="quake"),
}, {"The Living Pour Over": "pour", "Bury the Front": "pour", "The Knot": "pour"})

ruler("shattered_god", "foe_mass", {
    "idle": clip(5.0, [K(0.0, g={"spread": -3}), K(0.5, g={"spread": 4})], loop=True),
    # the pieces fly apart and come back together
    "shatter": clip(1.6, [
        K(0.4, "out", g={"spread": -8}, sq=0.97),
        K(0.56, "snap", g={"spread": 40}, sq=1.04),
        K(0.85, "in", g={"spread": 6}),
    ], impact=0.56, still=1.0, fx="quake"),
    "grasp": clip(1.2, [
        K(0.4, "out", s={"hand_f": [0, -40]}), K(0.58, "in", s={"hand_f": [20, 30]}, sq=0.98),
    ], impact=0.58, still=0.9, fx="melee"),
}, {"Shattered": "shatter", "The Burns Flare": "shatter", "An Open Hand Falls": "grasp"})

ruler("saint_unending", "foe_mass_rooted", {
    "pyre": clip(1.3, [
        K(0.45, "io", s={"flames_back": [0, -16], "flames_front": [0, -12]}, b={"head": -14, "jaw": 20}),
        K(0.8, "io", s={"flames_back": [0, -20], "flames_front": [0, -16]}, b={"head": -12, "jaw": 16}),
    ], impact=0.5, release=0.48, still=0.9, fx="quake"),
    "prayer": clip(1.2, [K(0.5, "io", b={"head": 12}), K(0.85, "io", b={"head": 14})], impact=0.5, still=0.9, fx="buff"),
}, {"Pyre of the Faithful": "pyre", "The Black Pyre": "pyre", "Unending Prayer": "prayer"})

ruler("sleeper_under_the_hold", "foe_humanoid_rooted", {
    "grasp": clip(1.2, [
        K(0.4, "out", b={"upperarm": -30, "forearm": -20, "head": -8}),
        K(0.6, "in", b={"upperarm": 40, "forearm": 20, "head": 8}, sq=0.98),
    ], impact=0.6, still=0.9, fx="melee"),
    "breath": clip(1.4, [K(0.5, "io", sq=1.05, b={"head": -10}), K(0.85, "io", sq=1.04, b={"head": -8})],
                   impact=0.5, release=0.48, still=0.9, fx="hex_all"),
}, {"The Hanging Hand": "grasp", "Slow Breath": "breath", "Breath of the Old Ice": "breath", "Burning Gust": "breath"})


# ------------------------------------------------------------------ the rest of the court
ruler("barrow_king", "foe_humanoid_rooted", {
    # a level sweep of the sword across the front two, his shoulders turning with it
    "sweep": clip(1.1, [
        K(0.38, "out", g={"reach": -80}, b={"torso": -12, "head": -4}),
        K(0.46, "lin", g={"reach": -84}, b={"torso": -13, "head": -4}),
        K(0.6, "snap", g={"reach": 70}, b={"torso": 14, "head": 6}),
        K(0.8, "out", g={"reach": 55}, b={"torso": 10}),
    ], impact=0.6, still=0.9, fx="melee"),
    "axe": clip(1.15, [
        K(0.4, "out", g={"reach": -140}, b={"torso": -10, "head": -8}),
        K(0.5, "lin", g={"reach": -144}, b={"torso": -10, "head": -8}),
        K(0.62, "snap", g={"reach": 60}, b={"torso": 18, "head": 8}),
        K(0.82, "out", g={"reach": 45}, b={"torso": 12}),
    ], impact=0.62, still=0.9, fx="melee"),
    # the long cold breath out over the court
    "winter": clip(1.2, [
        K(0.35, "out", sq=1.03, b={"head": -12, "torso": -4}),
        K(0.55, "snap", b={"head": 10, "torso": 6, "breath": 10}),
        K(0.85, "io", b={"head": 8, "torso": 4}),
    ], impact=0.55, release=0.53, still=0.9, fx="hex_all"),
    "shield": clip(1.0, [
        K(0.4, "io", g={"oreach": -50, "reach": -30}, b={"torso": 6, "head": 8}),
        K(0.8, "io", g={"oreach": -52, "reach": -30}, b={"torso": 6, "head": 8}),
    ], impact=0.4, still=1.0, fx="ward"),
    "summon": clip(1.1, [
        K(0.45, "io", g={"oreach": -110}, b={"torso": -6, "head": -10}),
        K(0.8, "io", g={"oreach": -112}, b={"torso": -6, "head": -10}),
    ], impact=0.5, still=0.9, fx="buff"),
}, {"Rotting Sweep": "sweep", "Royal Axe": "axe", "Plague of Kings": "sweep", "The Long Winter": "winter",
    "The Plague Pours Out": "winter", "Barrow Shield": "shield", "Summon the Court": "summon"})

ruler("simmering_matron", "foe_humanoid_rooted", {
    # the wave in her hand thrown out across the line
    "wave": clip(1.1, [
        K(0.38, "out", g={"reach": -70}, b={"torso": -10, "head": -4}),
        K(0.58, "snap", g={"reach": 80}, b={"torso": 14, "head": 4}, s={"steam_front": [10, -10]}),
        K(0.8, "out", g={"reach": 60}, b={"torso": 8}),
    ], impact=0.58, still=0.9, fx="quake"),
    "grasp": clip(0.95, [
        K(0.4, "out", g={"oreach": -40}, b={"torso": -6}),
        K(0.55, "snap", g={"oreach": 70}, b={"torso": 12}),
    ], impact=0.55, still=0.9, fx="melee"),
    "boil": clip(1.2, [
        K(0.4, "io", sq=1.04, s={"steam_back": [0, -24], "steam_front": [0, -20]}, b={"head": -12}),
        K(0.6, "snap", sq=0.98, s={"steam_back": [0, -36], "steam_front": [0, -30]}, g={"reach": 30, "oreach": 30}),
        K(0.85, "io", s={"steam_back": [0, -20], "steam_front": [0, -16]}),
    ], impact=0.6, still=0.9, fx="quake"),
    "taste": clip(1.1, [
        K(0.4, "io", g={"oreach": -70}, b={"torso": 10, "head": 14}),
        K(0.75, "io", g={"oreach": -74}, b={"torso": 8, "head": 10}),
    ], impact=0.55, still=0.9, fx="heal"),
}, {"Scalding Wave": "wave", "Sweep the Rim": "wave", "Hand of the Pool": "grasp", "Boil Over": "boil",
    "Seethe": "boil", "Taste the Broth": "taste"})

_ARMS = ("arm_1", "arm_2", "arm_3", "arm_4", "arm_6", "arm_7", "arm_8", "arm_9")
ruler("best_families", "foe_mass", {
    # every arm in the heap grabs at once
    "arms": clip(1.0, [
        K(0.4, "out", b={a: -18 for a in _ARMS}),
        K(0.58, "snap", b={a: 26 for a in _ARMS}),
    ], impact=0.58, still=0.9, fx="melee"),
    "surge": clip(1.1, [
        K(0.4, "out", g={"spread": -8}, sq=0.96, off=[-14, 0]),
        K(0.6, "snap", g={"spread": 18}, sq=1.04, off=[40, 0]),
        K(0.85, "out", g={"spread": 4}, off=[20, 0]),
    ], impact=0.6, still=0.9, fx="melee"),
    "complaint": clip(1.0, [
        K(0.35, "io", b={"patriarch": -6, "p_head": -12, "arm_8": -40}),
        K(0.55, "snap", b={"patriarch": 4, "p_head": 8, "arm_8": 30}),
    ], impact=0.55, still=0.9, fx="hex"),
    "steam": clip(1.2, [K(0.45, "io", sq=1.05, g={"spread": 10}), K(0.8, "io", sq=1.03, g={"spread": 6})],
                  impact=0.5, still=0.9, fx="quake"),
    "settle": clip(1.0, [K(0.4, "io", sq=0.95, g={"spread": -6}), K(0.8, "io", sq=0.96, g={"spread": -5})],
                   impact=0.4, still=1.0, fx="ward"),
}, {"A Dozen Arms": "arms", "The Heap Surges": "surge", "Complaint": "complaint", "Steam of the Seventh Pool": "steam",
    "Settle": "settle"})

ruler("the_shrouds", "foe_humanoid_rooted", {
    # the lower yard swings round on its ropes into the front
    "yard": clip(1.2, [
        K(0.4, "out", b={"yard": -8}), K(0.6, "snap", b={"yard": 14}), K(0.82, "out", b={"yard": -4}),
    ], impact=0.6, still=0.9, fx="melee"),
    # a topman lets go and drops toward the line
    "drop": clip(1.1, [
        K(0.35, "out", s={"m1_pelvis": [0, -10]}),
        K(0.58, "in", s={"m1_pelvis": [-40, 320]}, b={"m1_torso": 10}),
        K(0.75, "out", s={"m1_pelvis": [-40, 300]}),
    ], impact=0.58, still=0.9, fx="melee"),
    "icicles": osc(1.0, "web", 1.5, 6, fx="hex_all", impact=0.5),
    "sail_ho": clip(1.0, [K(0.4, "io", b={"spyglass": -12}), K(0.8, "io", b={"spyglass": -14})],
                    impact=0.45, still=0.9, fx="hex"),
    "haul": clip(1.1, [K(0.4, "io", g={"reach": -60, "oreach": -60}), K(0.8, "io", g={"reach": -64, "oreach": -64})],
                 impact=0.45, still=0.9, fx="ward"),
    "part": clip(1.3, [
        K(0.4, "out", g={"spread": -6}), K(0.6, "snap", g={"spread": 22}, b={"yard": 10}),
        K(0.85, "out", g={"spread": 6}),
    ], impact=0.6, still=0.9, fx="quake"),
}, {"The Lower Yard Swings": "yard", "A Topman Drops": "drop", "Icicles Fall": "icicles", "Sail Ho": "sail_ho",
    "Haul Taut": "haul", "The Web Parts": "part"})

ruler("storm_catcher", "foe_humanoid", {
    # the cables held overhead are dragged down hard, his weight thrown back against them: the whole line jerked
    "heave": clip(1.1, [
        K(0.38, "out", g={"reach": -20, "oreach": -20}, b={"torso": 6, "head": 4}),
        K(0.58, "snap", g={"reach": 75, "oreach": 75}, b={"torso": -8, "head": -6}, lean=-3),
        K(0.82, "out", g={"reach": 55, "oreach": 55}, b={"torso": -6, "head": -4}),
    ], impact=0.58, still=0.9, fx="quake", plant=True),
    "spark": clip(0.9, [
        K(0.4, "out", g={"reach": -30}), K(0.52, "snap", g={"reach": 50}, b={"torso": 8}),
    ], impact=0.52, release=0.5, still=0.9, fx="bolt", plant=True),
    "lean": clip(1.0, [K(0.4, "io", lean=-5, b={"torso": -10, "head": -6}), K(0.8, "io", lean=-5, b={"torso": -10})],
                  impact=0.4, still=1.0, fx="ward", plant=True),
    "sing": clip(1.1, [K(0.4, "io", g={"jaw": 24}, b={"head": -12}), K(0.8, "io", g={"jaw": 20}, b={"head": -10})],
                  impact=0.45, still=0.9, fx="hex_all"),
    # he lets go: arms thrown wide, the cables whip free
    "let_go": clip(1.2, [
        K(0.4, "out", g={"reach": -60, "oreach": -60}, b={"torso": -10}),
        K(0.56, "snap", g={"reach": 90, "oreach": 90}, b={"torso": 16, "head": 8}),
        K(0.85, "out", g={"reach": 60, "oreach": 60}, b={"torso": 8}),
    ], impact=0.56, still=0.9, fx="quake", plant=True),
}, {"Heave on the Cables": "heave", "Spark Down the Cable": "spark", "Lean Back": "lean", "The Cables Sing": "sing",
    "Fern the Skin": "spark", "He Lets Go": "let_go"})

ruler("lady_of_the_bower", "foe_humanoid_rooted", {
    # pollen blown off the open palm
    "blow": clip(1.1, [
        K(0.4, "io", g={"oreach": -80}, b={"head": 6, "torso": -4}),
        K(0.58, "snap", g={"oreach": -60}, b={"head": 12, "torso": 6}),
        K(0.82, "io", g={"oreach": -50}, b={"head": 4}),
    ], impact=0.58, still=0.9, fx="hex_all"),
    "canes": clip(0.95, [
        K(0.4, "out", g={"oreach": -50}, b={"torso": -8}),
        K(0.55, "snap", g={"oreach": 70}, b={"torso": 10}, off=[16, 0]),
    ], impact=0.55, still=0.9, fx="melee", plant=True),
    "mirror": clip(1.0, [K(0.4, "io", g={"reach": -70}, b={"head": -8}), K(0.8, "io", g={"reach": -74}, b={"head": -8})],
                    impact=0.45, still=0.9, fx="hex"),
    "spring": clip(1.2, [K(0.45, "io", g={"reach": -110, "oreach": -110}, b={"head": -12}),
                         K(0.8, "io", g={"reach": -112, "oreach": -112}, b={"head": -12})], impact=0.5, still=0.9, fx="buff"),
}, {"A Sigh of Pollen": "blow", "Blown Across the Palm": "blow", "Rose Canes": "canes", "The Sleeping Spore": "mirror",
    "Spring Keeps Coming": "spring", "Call the Strewer": "spring"})

ruler("confessor", "foe_coil_rooted", {
    # the charred hand comes through the grille
    "grasp": clip(1.0, [
        K(0.4, "out", b={"arm": 8, "hand": 6}, s={"arm": [-12, -6]}),
        K(0.56, "snap", b={"arm": -14, "hand": -8}, s={"arm": [34, -26]}),
        K(0.8, "out", b={"arm": -10, "hand": -5}, s={"arm": [20, -14]}),
    ], impact=0.56, still=0.9, fx="melee"),
    # the bell pull yanked: penance rung for everyone
    "penance": clip(1.1, [
        K(0.3, "out", s={"bell_pull": [0, -10]}, b={"head": -6}),
        K(0.45, "snap", s={"bell_pull": [0, 40]}, b={"head": 8, "lamp": 6}),
        K(0.7, "out", s={"bell_pull": [0, 10]}, b={"lamp": -4}),
    ], impact=0.45, still=0.9, fx="quake"),
    "absolve": clip(1.2, [K(0.45, "io", b={"head": 14, "jaw": 8}), K(0.85, "io", b={"head": 12, "jaw": 6})],
                    impact=0.5, still=0.9, fx="heal"),
    "whisper": clip(1.2, [
        K(0.45, "io", b={"penitent_l": -6, "penitent_l_head": -14, "penitent_r": 6, "penitent_r_head": 14, "jaw": 10}),
        K(0.85, "io", b={"penitent_l": -5, "penitent_l_head": -12, "penitent_r": 5, "penitent_r_head": 12, "jaw": 6}),
    ], impact=0.5, still=0.9, fx="hex_all"),
    "burn": clip(1.2, [
        K(0.4, "out", b={"head": -10, "jaw": 20, "lamp": -8}),
        K(0.58, "snap", b={"head": 8, "jaw": 30, "lamp": 10}, s={"arm": [30, 0]}),
    ], impact=0.58, still=0.9, fx="quake"),
    "grille": clip(1.0, [K(0.4, "io", s={"head": [20, 10]}, b={"head": 8}), K(0.8, "io", s={"head": [16, 8]}, b={"head": 6})],
                   impact=0.45, still=0.9, fx="hex"),
}, {"The Charred Hand": "grasp", "Penance": "penance", "Absolution": "absolve", "The Penitents Whisper": "whisper",
    "Then Burn": "burn", "To the Grille": "grille", "Call a Penitent": "penance"})

ruler("riven_jarl", "foe_humanoid_rooted", {
    "cleave": clip(1.15, [
        K(0.38, "out", g={"reach": -130}, b={"torso": -12, "head": -6}),
        K(0.48, "lin", g={"reach": -134}, b={"torso": -12, "head": -6}),
        K(0.6, "snap", g={"reach": 70}, b={"torso": 16, "head": 6}),
        K(0.82, "out", g={"reach": 55}, b={"torso": 12}),
    ], impact=0.6, still=0.9, fx="melee"),
    # the axe brought down on the floor: the ice splits toward the heroes
    "fissure": clip(1.3, [
        K(0.4, "out", g={"reach": -150, "oreach": -60}, b={"torso": -14, "head": -10}, sq=1.02),
        K(0.5, "lin", g={"reach": -154, "oreach": -62}, b={"torso": -14, "head": -10}, sq=1.02),
        K(0.64, "snap", g={"reach": 95, "oreach": 40}, b={"torso": 22, "head": 10}, sq=0.96),
        K(0.86, "out", g={"reach": 80, "oreach": 30}, b={"torso": 18}),
    ], impact=0.64, still=1.0, fx="quake"),
    "shatter": clip(1.0, [
        K(0.4, "out", g={"reach": -60}, b={"torso": -6}),
        K(0.55, "snap", g={"reach": 60}, b={"torso": 10}),
    ], impact=0.55, release=0.53, still=0.9, fx="bolt"),
    "temper": clip(1.1, [K(0.45, "io", g={"reach": -90, "oreach": -60}, b={"head": 10}),
                         K(0.8, "io", g={"reach": -92, "oreach": -62}, b={"head": 10})], impact=0.45, still=1.0, fx="ward"),
    "crown": clip(1.1, [K(0.45, "io", b={"head": -14, "torso": -6}, sq=1.03), K(0.8, "io", b={"head": -12, "torso": -5})],
                  impact=0.5, still=0.9, fx="hex_all"),
}, {"Riven Cleave": "cleave", "Burns and Freezes": "cleave", "Open the Fissure": "fissure",
    "The Split Runs Through": "fissure", "Shatter": "shatter", "Temper the Edge": "temper", "Hoarfrost Crown": "crown"})

ruler("firstbreaker", "foe_humanoid_rooted", {
    # the pick raised and swung over the rim of the shaft
    "pick": clip(1.1, [
        K(0.4, "out", g={"reach": -120}, b={"torso": -10, "head": -6}),
        K(0.5, "lin", g={"reach": -124}, b={"torso": -10, "head": -6}),
        K(0.62, "snap", g={"reach": 70}, b={"torso": 16, "head": 6}),
        K(0.84, "out", g={"reach": 55}, b={"torso": 12}),
    ], impact=0.62, still=0.9, fx="melee"),
    # the hoist chain hauled hand over hand, the bucket coming up
    "hoist": clip(1.2, [
        K(0.3, "snap", g={"oreach": -60}, b={"torso": -6}, s={"bucket": [0, -20]}),
        K(0.45, "snap", g={"oreach": 10}, b={"torso": 4}, s={"bucket": [0, -40]}),
        K(0.6, "snap", g={"oreach": -60}, b={"torso": -6}, s={"bucket": [0, -60]}),
        K(0.85, "out", g={"oreach": 0}, s={"bucket": [0, -30]}),
    ], impact=0.6, still=0.9, fx="melee"),
    "rise": clip(1.3, [
        K(0.45, "out", s={"torso": [0, -60]}, b={"head": -8}, g={"reach": -60, "oreach": -60}),
        K(0.62, "snap", s={"torso": [20, -40]}, b={"head": 8}, g={"reach": 70, "oreach": 70}),
        K(0.86, "out", s={"torso": [0, -10]}),
    ], impact=0.62, still=1.0, fx="quake"),
    "heat": clip(1.1, [K(0.45, "io", b={"head": -10, "torso": -6}, sq=1.03), K(0.8, "io", b={"head": -8})],
                 impact=0.5, still=0.9, fx="hex_all"),
    "haul": clip(1.0, [K(0.4, "io", s={"torso": [0, -20]}, g={"oreach": -40}), K(0.8, "io", s={"torso": [0, -20]}, g={"oreach": -40})],
                 impact=0.4, still=1.0, fx="ward"),
}, {"Pick Over the Rim": "pick", "Frost from the Rim, Fire from Below": "pick", "Hoist Chain": "hoist",
    "Out of the Shaft": "rise", "Heat Rolls Up": "heat", "Haul Higher": "haul", "Send Them Down": "heat"})

ruler("unspoken_bear", "foe_humanoid", {
    # both paws raised and brought down together
    "two_paws": clip(1.15, [
        K(0.4, "out", g={"reach": -120, "oreach": -120}, b={"torso": -12, "head": -8}, sq=1.03),
        K(0.48, "lin", g={"reach": -124, "oreach": -124}, b={"torso": -12, "head": -8}, sq=1.03),
        K(0.62, "snap", g={"reach": 90, "oreach": 90}, b={"torso": 18, "head": 8}, off=[24, 0], sq=0.96),
        K(0.84, "out", g={"reach": 70, "oreach": 70}, b={"torso": 12}, off=[16, 0]),
    ], impact=0.62, still=0.9, fx="melee", plant=True),
    "swipe": clip(0.9, [
        K(0.38, "out", g={"reach": -70}, b={"torso": -10}),
        K(0.52, "snap", g={"reach": 90}, b={"torso": 14}, off=[20, 0]),
    ], impact=0.52, still=0.9, fx="melee", plant=True),
    # the black mouth: a lunge with the jaw open
    "mouth": clip(1.0, [
        K(0.4, "out", b={"torso": -6, "head": -10}, g={"jaw": 10}),
        K(0.58, "snap", b={"torso": 20, "head": 16}, g={"jaw": 36}, off=[40, 0]),
        K(0.82, "out", b={"torso": 12, "head": 8}, g={"jaw": 10}, off=[24, 0]),
    ], impact=0.58, still=0.9, fx="melee", plant=True),
    # it roars and no sound comes out
    "roar": clip(1.2, [
        K(0.4, "out", b={"head": -18, "torso": -8}, g={"jaw": 34}, sq=1.04),
        K(0.8, "io", b={"head": -14, "torso": -6}, g={"jaw": 36}, sq=1.03),
    ], impact=0.45, still=0.9, fx="hex_all", plant=True),
    "stand": clip(1.1, [K(0.45, "io", sq=1.06, g={"reach": -50, "oreach": -50}, b={"head": -6}),
                        K(0.8, "io", sq=1.05, g={"reach": -50, "oreach": -50})], impact=0.45, still=1.0, fx="ward", plant=True),
}, {"Two-Pawed Blow": "two_paws", "Swipe": "swipe", "The Black Mouth": "mouth", "The Soundless Roar": "roar",
    "The Roar Takes": "roar", "A Drift That Stood Up": "stand"})

ruler("fourfold_beast", "foe_beast", {
    "roar": clip(1.1, [
        K(0.4, "out", b={"neck": -14, "head": -10, "jaw": 30}),
        K(0.56, "snap", b={"neck": 10, "head": 8, "jaw": 36}, off=[20, 0]),
        K(0.82, "out", b={"neck": 4, "jaw": 12}),
    ], impact=0.56, still=0.9, fx="melee", plant=True),
    # the head lunges at the rank where one of its four faces was
    "lunge": clip(1.0, [
        K(0.4, "out", b={"neck": -18, "head": -8}, off=[-10, 0]),
        K(0.56, "snap", b={"neck": 20, "head": 14, "jaw": 20}, off=[40, 0]),
        K(0.8, "out", b={"neck": 10, "head": 6}, off=[24, 0]),
    ], impact=0.56, still=0.9, fx="melee", plant=True),
    "wings": clip(1.3, [
        K(0.35, "out", b={"wing_n_1": -12, "wing_n_2": -6, "wing_f_1": -12, "wing_f_2": -6, "neck": -8}, sq=1.03),
        K(0.55, "snap", b={"wing_n_1": 14, "wing_n_2": 8, "wing_f_1": 14, "wing_f_2": 8, "neck": 4}),
        K(0.75, "out", b={"wing_n_1": -6, "wing_n_2": -3, "wing_f_1": -6, "wing_f_2": -3}),
    ], impact=0.55, still=0.9, fx="quake", plant=True),
    "voids": clip(1.3, [
        K(0.45, "io", b={"neck": -14, "head": -12, "halo": 30}, sq=1.04),
        K(0.8, "io", b={"neck": -12, "head": -10, "halo": 60}, sq=1.03),
    ], impact=0.5, still=0.9, fx="hex_all", plant=True),
}, {"The Lion Roars": "roar", "Where the Man Was": "lunge", "Where the Ox Was": "lunge", "Where the Eagle Was": "lunge",
    "Wings Full of Eyes": "wings", "Three Voids": "voids"})

_SCHOLARS = range(19)
ruler("stilled_college", "foe_mass_rooted", {
    "idle": clip(5.0, [
        K(0.0, b={f"s{i}_head": (2 if i % 2 else -2) for i in _SCHOLARS}),
        K(0.5, b={f"s{i}_head": (-2 if i % 2 else 2) for i in _SCHOLARS}),
    ], loop=True),
    # every hand goes up in the vote, the front rows first
    "vote": clip(1.3, [
        K(0.3, "out", b={f"s{i}_arm_n": -40 for i in range(0, 19, 2)}),
        K(0.5, "out", b={f"s{i}_arm_n": -40 for i in _SCHOLARS}),
        K(0.85, "io", b={f"s{i}_arm_n": -36 for i in _SCHOLARS}),
    ], impact=0.5, still=0.9, fx="hex"),
    # the forest of arms reaches for the front two
    "arms": clip(1.1, [
        K(0.4, "out", b={f"b{i}_arm": -24 for i in range(6)}),
        K(0.58, "snap", b={f"b{i}_arm": 34 for i in range(6)}, g={"spread": 8}),
        K(0.8, "out", b={f"b{i}_arm": 20 for i in range(6)}),
    ], impact=0.58, still=0.9, fx="melee"),
    # the scholars lean in as one, a wave through the rows
    "wave": clip(1.3, [
        K(0.35, "out", b={f"s{i}_torso": -6 for i in _SCHOLARS}),
        K(0.55, "snap", b={f"s{i}_torso": 10 for i in _SCHOLARS}, g={"spread": 12}, off=[20, 0]),
        K(0.85, "out", b={f"s{i}_torso": 4 for i in _SCHOLARS}),
    ], impact=0.55, still=0.9, fx="quake"),
    "order": clip(1.0, [K(0.4, "out", b={"mace": -20}), K(0.55, "snap", b={"mace": 16})], impact=0.55, still=0.9, fx="hex"),
    "minutes": clip(1.1, [K(0.45, "io", b={f"s{i}_head": 10 for i in _SCHOLARS}),
                          K(0.85, "io", b={f"s{i}_head": 10 for i in _SCHOLARS})], impact=0.45, still=1.0, fx="ward"),
}, {"The Vote": "vote", "The Motion Carried": "vote", "Forest of Arms": "arms", "The Wave Breaks": "wave",
    "Point of Order": "order", "Enter It in the Minutes": "minutes"})


# ------------------------------------------------------------------ arms posed by direction (round two)
# Group "reach" is signed by a guess at which way a chain strikes; on seated and raised-arm rulers it guessed wrong
# (the Drowned King's sceptre went into his lap for "Crown of Tides"). Their arm clips are posed by screen direction
# instead (fk.foe_arm: 0 toward the heroes, 90 down, -90 up, 180 back; a prop's far end pointed the same way).
from fk import foe_arm


def A(key, *arms, **bones):
    """Merge arm poses [(side, up, fore[, prop, dir])...] and plain bone offsets into one key's "b"."""
    b = {}
    for a in arms:
        b.update(foe_arm(key, *a))
    b.update(bones)
    return b


def put(key, name, c):
    R[key][name] = c


k = "drowned_king"
put(k, "backhand", clip(1.0, [
    K(0.36, "out", b=A(k, ("f", 125, 170, "sceptre", 150), torso=-6, head=-3)),
    K(0.44, "lin", b=A(k, ("f", 128, 172, "sceptre", 152), torso=-7, head=-3)),
    K(0.56, "snap", b=A(k, ("f", 15, 5, "sceptre", 25), torso=8, head=2)),
    K(0.78, "out", b=A(k, ("f", 5, -10, "sceptre", 15), torso=6, head=2)),
], impact=0.56, still=0.9, fx="melee"))
put(k, "long_backhand", clip(1.15, [
    K(0.4, "out", b=A(k, ("f", 135, 178, "sceptre", 170), torso=-9, head=-4)),
    K(0.5, "lin", b=A(k, ("f", 138, 180, "sceptre", 172), torso=-9, head=-4)),
    K(0.62, "snap", b=A(k, ("f", 5, -5, "sceptre", 10), torso=12, head=3)),
    K(0.84, "out", b=A(k, ("f", -5, -15, "sceptre", 0), torso=9, head=2)),
], impact=0.62, still=0.9, fx="quake"))
put(k, "decree", clip(1.1, [
    K(0.45, "io", b=A(k, ("f", -55, -85, "sceptre", 82), ("n", 40, -20), torso=-6, head=-12)),
    K(0.75, "io", b=A(k, ("f", -58, -88, "sceptre", 84), ("n", 42, -22), torso=-6, head=-14)),
], impact=0.55, still=0.9, fx="hex_all"))
put(k, "gorge", clip(1.1, [
    K(0.3, "io", b=A(k, ("n", 30, 40), torso=12, head=10)),
    K(0.52, "snap", b=A(k, ("n", 100, -110), torso=8, head=14)),
    K(0.78, "io", b=A(k, ("n", 100, -105), torso=6, head=12)),
], impact=0.55, still=0.9, fx="heal"))

k = "mother_of_brine"
put(k, "embrace", clip(1.1, [
    K(0.4, "out", b=A(k, ("n", 160, -140), ("f", -50, -80), torso=-8, head=-6)),
    K(0.6, "snap", b=A(k, ("n", 30, 60), ("f", 25, 60), torso=12, head=6)),
    K(0.8, "out", b=A(k, ("n", 40, 70), ("f", 35, 70), torso=9)),
], impact=0.6, still=0.9, fx="melee"))

k = "anvil_titan"
put(k, "full_blow", clip(1.25, [
    K(0.38, "out", sq=1.02, b=A(k, ("n", -140, -125, "hammer", 175), head=-6)),
    K(0.5, "lin", sq=1.02, b=A(k, ("n", -142, -128, "hammer", 178), head=-6)),
    K(0.62, "snap", sq=0.97, off=[16, 0], lean=6, b=A(k, ("n", 20, 30, "hammer", 60), head=6)),
    K(0.84, "out", sq=0.98, lean=4, b=A(k, ("n", 22, 34, "hammer", 64), head=4)),
], impact=0.62, still=0.9, fx="quake"))
put(k, "tap", clip(0.9, [
    K(0.2, "out", b=A(k, ("n", -150, -85, "hammer", -150))), K(0.3, "snap", b=A(k, ("n", -40, 0, "hammer", 20))),
    K(0.45, "out", b=A(k, ("n", -150, -85, "hammer", -150))), K(0.55, "snap", lean=3, b=A(k, ("n", -30, 10, "hammer", 35))),
], impact=0.55, still=0.8, fx="melee"))

k = "owner"
put(k, "both_hands", clip(1.1, [
    K(0.4, "out", b=A(k, ("n", -100, -95), ("f", -85, -100), torso=-10, head=-6)),
    K(0.58, "snap", off=[16, 0], sq=0.97, b=A(k, ("n", 35, 70), ("f", 40, 80), torso=16, head=6)),
    K(0.8, "out", b=A(k, ("n", 40, 75), ("f", 45, 85), torso=12)),
], impact=0.58, still=0.9, fx="quake"))

k = "hearth_grandmother"
put(k, "needle", clip(0.9, [
    K(0.38, "out", b=A(k, ("n", 160, -160, "needle", -150), torso=-6, head=-3)),
    K(0.5, "snap", off=[16, 0], b=A(k, ("n", 0, 0, "needle", 2), torso=8)),
    K(0.72, "out", b=A(k, ("n", 5, -5, "needle", -5), torso=5)),
], impact=0.5, still=0.9, fx="pierce"))
put(k, "stitch", clip(1.1, [
    K(0.25, "snap", b=A(k, ("n", 10, 10, "needle", 15))), K(0.38, "out", b=A(k, ("n", 50, -60, "needle", -80))),
    K(0.5, "snap", b=A(k, ("n", 10, 10, "needle", 15))), K(0.62, "out", b=A(k, ("n", 50, -60, "needle", -80))),
], impact=0.5, still=0.8, fx="hex"))

k = "wind_seller"
put(k, "knot", clip(1.0, [
    K(0.4, "io", b=A(k, ("n", -40, -85, "cord", 95), head=-8)),
    K(0.55, "snap", b=A(k, ("n", 10, 0, "cord", 70), ("f", 20, 10), head=4, torso=8)),
    K(0.8, "out", b=A(k, ("n", 15, 5, "cord", 80), ("f", 25, 15), torso=5)),
], impact=0.55, still=0.9, fx="quake"))

k = "great_refractor"
put(k, "sight", clip(1.0, [
    K(0.4, "io", b={"tube": -6, "finder": 4, "head": 6}),
    K(0.7, "io", b={"tube": -8, "finder": 6, "head": 8}),
], impact=0.45, still=0.8, fx="hex"))

k = "barrow_king"
put(k, "sweep", clip(1.1, [
    K(0.38, "out", b=A(k, ("n", 140, 170, "sword", 175), torso=-8, head=-3)),
    K(0.46, "lin", b=A(k, ("n", 142, 172, "sword", 177), torso=-9, head=-3)),
    K(0.6, "snap", b=A(k, ("n", 20, 0, "sword", 0), torso=10, head=3)),
    K(0.8, "out", b=A(k, ("n", -5, -20, "sword", -20), torso=8)),
], impact=0.6, still=0.9, fx="melee"))
put(k, "axe", clip(1.15, [
    K(0.4, "out", b=A(k, ("n", -120, -100, "sword", -115), torso=-8, head=-6)),
    K(0.5, "lin", b=A(k, ("n", -123, -103, "sword", -118), torso=-8, head=-6)),
    K(0.62, "snap", b=A(k, ("n", 45, 60, "sword", 70), torso=14, head=6)),
    K(0.82, "out", b=A(k, ("n", 50, 65, "sword", 75), torso=10)),
], impact=0.62, still=0.9, fx="melee"))
put(k, "shield", clip(1.0, [
    K(0.4, "io", b=A(k, ("n", 70, -60, "sword", -85), torso=6, head=8)),
    K(0.8, "io", b=A(k, ("n", 72, -62, "sword", -86), torso=6, head=8)),
], impact=0.4, still=1.0, fx="ward"))
put(k, "summon", clip(1.1, [
    K(0.45, "io", b=A(k, ("f", -40, -75), torso=-6, head=-10)),
    K(0.8, "io", b=A(k, ("f", -42, -78), torso=-6, head=-10)),
], impact=0.5, still=0.9, fx="buff"))

k = "simmering_matron"
put(k, "wave", clip(1.1, [
    K(0.38, "out", b=A(k, ("n", 160, -160, "wave", -150), torso=-8, head=-4)),
    K(0.58, "snap", b=A(k, ("n", 10, 0, "wave", 10), torso=12, head=4), s={"steam_front": [10, -10]}),
    K(0.8, "out", b=A(k, ("n", 15, 10, "wave", 20), torso=8)),
], impact=0.58, still=0.9, fx="quake"))
put(k, "grasp", clip(0.95, [
    K(0.4, "out", b=A(k, ("f", -20, -40), torso=-6)),
    K(0.55, "snap", b=A(k, ("f", 25, 20), torso=10)),
], impact=0.55, still=0.9, fx="melee"))
put(k, "boil", clip(1.2, [
    K(0.4, "io", sq=1.04, s={"steam_back": [0, -24], "steam_front": [0, -20]}, b=A(k, ("f", -60, -90), head=-12)),
    K(0.6, "snap", sq=0.98, s={"steam_back": [0, -36], "steam_front": [0, -30]}, b=A(k, ("f", 30, 20), torso=8)),
    K(0.85, "io", s={"steam_back": [0, -20], "steam_front": [0, -16]}),
], impact=0.6, still=0.9, fx="quake"))
put(k, "taste", clip(1.1, [
    K(0.4, "io", b=A(k, ("f", 60, -110), torso=8, head=12)),
    K(0.75, "io", b=A(k, ("f", 62, -112), torso=6, head=10)),
], impact=0.55, still=0.9, fx="heal"))

k = "storm_catcher"
put(k, "heave", clip(1.1, [
    K(0.38, "out", b=A(k, ("n", -155, -140), ("f", -60, -85), torso=4, head=2)),
    K(0.58, "snap", lean=-3, b=A(k, ("n", 70, -20), ("f", 60, -30), torso=-8, head=-5)),
    K(0.82, "out", b=A(k, ("n", 65, -30), ("f", 55, -40), torso=-6, head=-3)),
], impact=0.58, still=0.9, fx="quake", plant=True))
put(k, "let_go", clip(1.2, [
    K(0.4, "out", b=A(k, ("n", -160, -170), ("f", -110, -150), torso=-8)),
    K(0.56, "snap", b=A(k, ("n", 10, 0), ("f", 0, -10), torso=12, head=6)),
    K(0.85, "out", b=A(k, ("n", 20, 15), ("f", 15, 5), torso=8)),
], impact=0.56, still=0.9, fx="quake", plant=True))
put(k, "spark", clip(0.9, [
    K(0.4, "out", b=A(k, ("f", -80, -120))), K(0.52, "snap", b=A(k, ("f", -10, -15), torso=6)),
], impact=0.52, release=0.5, still=0.9, fx="bolt", plant=True))

k = "lady_of_the_bower"
put(k, "blow", clip(1.1, [
    K(0.4, "io", b=A(k, ("f", 30, -70), head=6, torso=-3)),
    K(0.58, "snap", b=A(k, ("f", 5, -10), head=10, torso=6)),
    K(0.82, "io", b=A(k, ("f", 10, 0), head=4)),
], impact=0.58, still=0.9, fx="hex_all"))
put(k, "canes", clip(0.95, [
    K(0.4, "out", b=A(k, ("f", -70, -100), torso=-8)),
    K(0.55, "snap", off=[16, 0], b=A(k, ("f", 30, 35), torso=10)),
], impact=0.55, still=0.9, fx="melee", plant=True))
put(k, "mirror", clip(1.0, [
    K(0.4, "io", b=A(k, ("n", 20, -60, "mirror", -60), head=-8)),
    K(0.8, "io", b=A(k, ("n", 22, -62, "mirror", -62), head=-8)),
], impact=0.45, still=0.9, fx="hex"))
put(k, "spring", clip(1.2, [
    K(0.45, "io", b=A(k, ("n", -50, -80), ("f", -70, -95), head=-12)),
    K(0.8, "io", b=A(k, ("n", -52, -82), ("f", -72, -97), head=-12)),
], impact=0.5, still=0.9, fx="buff"))

k = "riven_jarl"
put(k, "cleave", clip(1.15, [
    K(0.38, "out", b=A(k, ("f", -130, -150, "axe", -170), torso=-9, head=-5)),
    K(0.48, "lin", b=A(k, ("f", -132, -152, "axe", -172), torso=-9, head=-5)),
    K(0.6, "snap", b=A(k, ("f", 40, 50, "axe", 60), torso=14, head=5)),
    K(0.82, "out", b=A(k, ("f", 45, 55, "axe", 65), torso=10)),
], impact=0.6, still=0.9, fx="melee"))
put(k, "fissure", clip(1.3, [
    K(0.4, "out", sq=1.02, b=A(k, ("f", -135, -155, "axe", -175), ("n", -100, -125), torso=-12, head=-8)),
    K(0.5, "lin", sq=1.02, b=A(k, ("f", -137, -157, "axe", -177), ("n", -102, -127), torso=-12, head=-8)),
    K(0.64, "snap", sq=0.96, b=A(k, ("f", 65, 85, "axe", 95), ("n", 60, 75), torso=20, head=8)),
    K(0.86, "out", b=A(k, ("f", 68, 88, "axe", 95), ("n", 62, 78), torso=16)),
], impact=0.64, still=1.0, fx="quake"))
put(k, "shatter", clip(1.0, [
    K(0.4, "out", b=A(k, ("f", -60, -90, "axe", -100), torso=-5)),
    K(0.55, "snap", b=A(k, ("f", 10, 0, "axe", -20), torso=8)),
], impact=0.55, release=0.53, still=0.9, fx="bolt"))
put(k, "temper", clip(1.1, [
    K(0.45, "io", b=A(k, ("f", 60, -60, "axe", -88), ("n", 60, -50), head=8)),
    K(0.8, "io", b=A(k, ("f", 62, -62, "axe", -89), ("n", 62, -52), head=8)),
], impact=0.45, still=1.0, fx="ward"))

k = "firstbreaker"
put(k, "pick", clip(1.1, [
    K(0.4, "out", b=A(k, ("n", -130, -150, "pick", -160), torso=-8, head=-5)),
    K(0.5, "lin", b=A(k, ("n", -132, -152, "pick", -162), torso=-8, head=-5)),
    K(0.62, "snap", b=A(k, ("n", 30, 45, "pick", 85), torso=14, head=5)),
    K(0.84, "out", b=A(k, ("n", 35, 50, "pick", 88), torso=10)),
], impact=0.62, still=0.9, fx="melee"))
put(k, "hoist", clip(1.2, [
    K(0.3, "snap", b=A(k, ("f", -60, -90), torso=-5), s={"bucket": [0, -20]}),
    K(0.45, "snap", b=A(k, ("f", 50, 10), torso=4), s={"bucket": [0, -40]}),
    K(0.6, "snap", b=A(k, ("f", -60, -90), torso=-5), s={"bucket": [0, -60]}),
    K(0.85, "out", b=A(k, ("f", 50, 10)), s={"bucket": [0, -30]}),
], impact=0.6, still=0.9, fx="melee"))
put(k, "rise", clip(1.3, [
    K(0.45, "out", s={"torso": [0, -60]}, b=A(k, ("n", -100, -120, "pick", -130), ("f", -80, -110), head=-8)),
    K(0.62, "snap", s={"torso": [20, -40]}, b=A(k, ("n", 40, 60, "pick", 90), ("f", 40, 50), head=8)),
    K(0.86, "out", s={"torso": [0, -10]}),
], impact=0.62, still=1.0, fx="quake"))

k = "unspoken_bear"
put(k, "two_paws", clip(1.15, [
    K(0.4, "out", sq=1.03, b=A(k, ("n", -110, -100), ("f", -150, -125), torso=-10, head=-6)),
    K(0.48, "lin", sq=1.03, b=A(k, ("n", -112, -102), ("f", -152, -127), torso=-10, head=-6)),
    K(0.62, "snap", sq=0.96, off=[24, 0], b=A(k, ("n", 40, 65), ("f", 30, 55), torso=16, head=8)),
    K(0.84, "out", off=[16, 0], b=A(k, ("n", 45, 70), ("f", 35, 60), torso=12)),
], impact=0.62, still=0.9, fx="melee", plant=True))
put(k, "swipe", clip(0.9, [
    K(0.38, "out", b=A(k, ("n", -100, -150), torso=-8)),
    K(0.52, "snap", off=[20, 0], b=A(k, ("n", 35, 65), torso=12)),
], impact=0.52, still=0.9, fx="melee", plant=True))
put(k, "stand", clip(1.1, [
    K(0.45, "io", sq=1.06, b=A(k, ("n", -70, -95), ("f", -160, -140), head=-6)),
    K(0.8, "io", sq=1.05, b=A(k, ("n", -72, -97), ("f", -162, -142))),
], impact=0.45, still=1.0, fx="ward", plant=True))


# ------------------------------------------------------------------ round three: the logic and art-direction reviews
k = "wheel_of_thrones"   # the wheels are drawn as tilted ellipses: turning them flat makes them tumble, so they rock and roll
R[k]["sway"] = 0.0
put(k, "idle", clip(4.0, [K(0.0, b={"wheel": -0.8}, s={"wheel": [0, 0]}), K(0.5, b={"wheel": 0.8}, s={"wheel": [0, -4]})], loop=True))
put(k, "grind", clip(1.2, [
    K(0.35, "out", off=[-24, 0], b={"wheel": 2}, sq=0.98),
    K(0.6, "snap", off=[60, 0], b={"wheel": -4}, sq=1.02),
    K(0.85, "out", off=[30, 0], b={"wheel": -1}),
], impact=0.6, still=0.9, fx="melee"))
put(k, "spin", osc(1.2, "wheel", 2.5, 10, fx="buff", impact=0.8))
put(k, "eye", clip(1.2, [
    K(0.45, "io", sq=1.04, s={"hub_eye": [0, -10]}, b={"wheel": -1.5}),
    K(0.8, "io", sq=1.03, s={"hub_eye": [0, -8]}),
], impact=0.5, still=0.9, fx="quake"))

k = "burning_lung"   # the glowing sac hangs from the jaw: the jaw only opens a little, the body swells and drives
put(k, "inhale", clip(1.2, [K(0.5, "io", sq=1.08, b={"head": -10}), K(0.85, "io", sq=1.09, b={"head": -12})],
                    impact=0.6, still=0.9, fx="buff"))
put(k, "exhale", clip(1.1, [
    K(0.3, "out", sq=1.07, b={"head": -10}),
    K(0.48, "snap", sq=0.93, off=[16, 0], b={"head": 8, "jaw": 8}),
    K(0.8, "io", sq=0.97, b={"head": 4, "jaw": 4}),
], impact=0.48, still=0.9, fx="quake"))
put(k, "tongue", clip(1.0, [
    K(0.4, "out", off=[-10, 0], b={"head": -8}),
    K(0.56, "snap", off=[36, 0], s={"head": [24, 6]}, b={"head": 10, "jaw": 8}),
    K(0.8, "out", off=[16, 0], s={"head": [10, 2]}, b={"head": 4}),
], impact=0.56, still=0.9, fx="melee"))

k = "the_shrouds"   # the spar carries no sail or men of its own: the rig rocks as one, the topman swings down on a rope
put(k, "yard", clip(1.2, [
    K(0.4, "out", b={"web": 1.2, "yard": -2}), K(0.6, "snap", b={"web": -2, "yard": 3}, off=[10, 0]),
    K(0.82, "out", b={"web": 0.6, "yard": -1}),
], impact=0.6, still=0.9, fx="melee"))
put(k, "drop", clip(1.2, [
    K(0.3, "out", s={"m1_pelvis": [0, -12]}),
    K(0.55, "in", s={"m1_pelvis": [-140, 240]}, b={"m1_torso": -20}),
    K(0.72, "out", s={"m1_pelvis": [-120, 220]}, b={"m1_torso": -12}),
], impact=0.55, still=0.9, fx="melee"))
put(k, "part", clip(1.3, [
    K(0.4, "out", g={"spread": -6}, b={"web": 1}), K(0.6, "snap", g={"spread": 24}, b={"web": -2}),
    K(0.85, "out", g={"spread": 6}),
], impact=0.6, still=0.9, fx="quake"))
put(k, "haul", clip(1.1, [K(0.4, "io", sq=0.98, b={"web": -1.5}, s={"yard": [0, 12]}),
                          K(0.8, "io", sq=0.98, b={"web": -1.5}, s={"yard": [0, 12]})], impact=0.45, still=0.9, fx="ward"))

k = "hive_queen"
put(k, "sting", clip(1.0, [
    K(0.4, "out", b={"abdomen_1": -8, "abdomen_2": -6, "abdomen_3": -4}),
    K(0.56, "snap", b={"abdomen_1": 22, "abdomen_2": 12, "abdomen_3": 8, "head": 6}),
    K(0.78, "out", b={"abdomen_1": 10, "abdomen_2": 6, "abdomen_3": 4}),
], impact=0.56, still=0.9, fx="pierce"))
put(k, "drone", osc(1.1, "wing_n", 22, 8, fx="hex_all", impact=0.4))

k = "dead_cart"   # the carter faces the cart: his blows go the other way round
put(k, "hook", clip(1.0, [
    K(0.4, "out", b={"upperarm_cn": 60, "forearm_cn": 20, "carter_torso": 8}),
    K(0.56, "snap", b={"upperarm_cn": -50, "forearm_cn": -10, "carter_torso": -10}),
    K(0.78, "out", b={"upperarm_cn": -40, "forearm_cn": -6, "carter_torso": -6}),
], impact=0.56, still=0.9, fx="melee"))
put(k, "heap", clip(1.1, [
    K(0.4, "out", b={"arm_1": 20, "arm_2": 25, "arm_3": 20}),
    K(0.58, "snap", b={"arm_1": -40, "arm_2": -45, "arm_3": -35}, g={"spread": 10}),
], impact=0.58, still=0.9, fx="melee"))
put(k, "rattle", clip(1.0, [K(0.3, "io", b={"cart": -1.5}, sq=1.02), K(0.45, "io", b={"cart": 1.5}),
                            K(0.6, "io", b={"cart": -1.5}, sq=1.02), K(0.75, "io", b={"cart": 1})], impact=0.45, still=0.9, fx="hex_all"))

k = "sleeper_under_the_hold"
put(k, "grasp", clip(1.2, [
    K(0.4, "out", b={"upperarm": 30, "forearm": 20, "head": 8}),
    K(0.6, "in", b={"upperarm": -40, "forearm": -20, "head": -8}, sq=0.98),
    K(0.82, "out", b={"upperarm": -32, "forearm": -14}),
], impact=0.6, still=0.9, fx="melee"))

k = "powder_mill"   # the stone is drawn half-hidden and flat: the horse does the work, rearing and striking with a fore hoof
put(k, "kick", clip(1.0, [
    K(0.38, "out", b={"spine_2": 10, "neck": 12, "head": 6, "leg_fn_1": 50, "leg_fn_2": -40}),
    K(0.54, "snap", b={"spine_2": -4, "neck": -6, "head": -4, "leg_fn_1": -30, "leg_fn_2": 10}),
    K(0.78, "out", b={"spine_2": -2, "leg_fn_1": -10}),
], impact=0.54, still=0.9, fx="melee"))
put(k, "turn", clip(1.2, [
    K(0.35, "out", b={"neck": 14, "head": 8, "beam": 1.5}, off=[-10, 0]),
    K(0.6, "snap", b={"neck": -8, "head": -6, "beam": -2.5}, off=[24, 0], sq=0.98),
    K(0.85, "out", b={"neck": -2, "beam": -1}, off=[8, 0]),
], impact=0.6, still=0.9, fx="quake"))

k = "cicada_under_the_road"
put(k, "forelegs", clip(1.0, [
    K(0.4, "out", b={"foreleg_n": -45, "foreleg_f": -45}),
    K(0.56, "snap", b={"foreleg_n": 14, "foreleg_f": 14, "shell": 3}),
    K(0.78, "out", b={"foreleg_n": 8, "foreleg_f": 8}),
], impact=0.56, still=0.9, fx="melee"))
put(k, "heave", clip(1.1, [
    K(0.4, "out", s={"shell": [0, 4], "stones": [0, 6]}),
    K(0.58, "snap", s={"shell": [0, -8], "stones": [0, -30]}, g={"spread": 14}, sq=1.03),
    K(0.85, "out", s={"stones": [0, -8]}),
], impact=0.58, still=0.9, fx="quake"))
put(k, "song", osc(1.3, "wing_n", 18, 10, fx="hex_all", impact=0.4))

k = "shattered_god"   # the lap stays on the floor; the pieces above it fly up and out and come back
put(k, "shatter", clip(1.6, [
    K(0.4, "out", sq=0.98, s={"chest": [0, 6], "head": [0, 8]}),
    K(0.56, "snap", s={"chest": [-10, -30], "head": [-6, -70], "nimbus": [0, -90], "arm_n": [40, -30], "hand_f": [-50, -20],
                        "mantle": [50, -20], "chips": [0, -60], "tooth": [-30, -20]}),
    K(0.85, "in", s={"head": [0, -6]}),
], impact=0.56, still=1.0, fx="quake"))
put(k, "grasp", clip(1.2, [
    K(0.4, "out", s={"hand_f": [0, -60]}, b={"hand_f": -20}),
    K(0.58, "in", s={"hand_f": [30, 40]}, b={"hand_f": 70}, sq=0.98),
    K(0.8, "out", s={"hand_f": [24, 34]}, b={"hand_f": 64}),
], impact=0.58, still=0.9, fx="melee"))
R[k]["idle"] = clip(5.0, [K(0.0, s={"head": [0, -2], "chest": [0, -1]}), K(0.5, s={"head": [0, -8], "chest": [0, -4]})], loop=True)

k = "procession"   # the litter rocks on the bearers' shoulders; it never swings through them
put(k, "tips", clip(1.1, [
    K(0.4, "out", b={"float": -4}, s={"float": [0, -14]}), K(0.58, "snap", b={"float": 9}, s={"float": [10, -6]}, off=[14, 0]),
    K(0.8, "out", b={"float": 3}),
], impact=0.58, still=0.9, fx="melee"))
put(k, "swings", clip(1.2, [
    K(0.35, "out", b={"float": -6}, s={"float": [0, -16]}), K(0.58, "snap", b={"float": 10}, s={"float": [10, -8]}),
    K(0.78, "out", b={"float": -3}),
], impact=0.58, still=0.9, fx="melee"))
put(k, "falls", clip(1.4, [
    K(0.4, "out", b={"float": -6}, s={"float": [0, -24]}, sq=1.02),
    K(0.62, "in", b={"float": 14}, s={"float": [24, -18]}, off=[20, 0], sq=0.96),
    K(0.85, "out", b={"float": 8}, s={"float": [10, -10]}),
], impact=0.62, still=1.0, fx="quake"))

k = "last_hour"
put(k, "strike", clip(1.0, [
    K(0.4, "out", b={"hammer": -60}),
    K(0.52, "snap", b={"hammer": 25, "bell": 6}, sq=0.98),
    K(0.7, "out", b={"hammer": 0, "bell": -4}),
], impact=0.52, still=0.8, fx="melee"))
put(k, "pendulum", clip(1.1, [
    K(0.4, "out", b={"pendulum": 30}),
    K(0.6, "snap", b={"pendulum": -40}, sq=0.98),
    K(0.8, "out", b={"pendulum": 12}),
], impact=0.6, still=0.9, fx="melee"))
put(k, "midnight", clip(1.6, [
    K(0.6, "in", b={"hand_min": 360, "hand_hour": 90}),
    K(0.7, "snap", b={"hand_min": 360, "hand_hour": 90, "hammer": -60}),
    K(0.78, "snap", b={"hand_min": 360, "hand_hour": 90, "hammer": 25, "bell": 6}, sq=0.97),
    K(1.0, "lin", b={"hand_min": 360, "hand_hour": 90}),
], impact=0.78, still=0.9, fx="quake"))

k = "leviathan_ice"
put(k, "jaw", clip(1.3, [
    K(0.36, "out", s={"skull": [-10, -20]}, b={"jaw": 30}),
    K(0.6, "snap", s={"skull": [40, 10]}, b={"jaw": 0}, sq=0.98),
    K(0.82, "out", s={"skull": [16, 4]}),
], impact=0.6, still=1.0, fx="melee"))
put(k, "breach", clip(1.4, [
    K(0.4, "out", s={"back": [0, 16], "skull": [0, 16]}),
    K(0.62, "snap", s={"back": [10, -60], "skull": [20, -50]}, b={"jaw": 14}, sq=1.03),
    K(0.86, "out", s={"back": [0, -12], "skull": [0, -10]}),
], impact=0.62, still=1.0, fx="quake"))

k = "mire_mother"
put(k, "gulp", clip(1.1, [
    K(0.4, "out", s={"head": [-6, 12]}, b={"jaw": 18}),
    K(0.58, "snap", s={"head": [36, -16]}, b={"jaw": 0}),
    K(0.8, "out", s={"head": [12, -4]}),
], impact=0.58, still=0.9, fx="melee"))
put(k, "sink", clip(1.0, [K(0.4, "io", s={"head": [0, 60]}), K(0.8, "io", s={"head": [0, 56]})],
                  impact=0.4, still=1.0, fx="ward"))

k = "iron_bull"
put(k, "bellow", clip(1.1, [
    K(0.4, "out", sq=1.05, b={"head": -18, "jaw": 8}),
    K(0.7, "io", sq=1.04, b={"head": -15, "jaw": 10}),
], impact=0.45, still=0.9, fx="quake"))
put(k, "ram", clip(1.2, [
    K(0.4, "out", off=[-24, 0], b={"head": 22}, sq=0.96),
    K(0.5, "lin", off=[-26, 0], b={"head": 24}, sq=0.96),
    K(0.66, "in", off=[90, 0], b={"head": 26}, sq=1.03),
    K(0.86, "out", off=[60, 0], b={"head": 10}),
], impact=0.66, still=0.9, fx="melee"))

k = "stilt_hall"
put(k, "stamp", clip(1.0, [
    K(0.4, "out", s={"pile_5_a": [0, -44], "pile_6_a": [0, -36]}, b={"hall": -1.5}),
    K(0.56, "snap", s={"pile_5_a": [0, 6], "pile_6_a": [0, 6]}, b={"hall": 2.5}, sq=0.98),
    K(0.8, "out", b={"hall": 0.8}),
], impact=0.56, still=0.9, fx="melee"))

k = "antlered_mother"
put(k, "gore", clip(1.2, [
    K(0.4, "out", off=[-20, 0], g={"head": 45, "tail": 10}, b={"neck": 25}),
    K(0.5, "lin", off=[-22, 0], g={"head": 46}, b={"neck": 26}),
    K(0.64, "in", off=[90, 0], g={"head": 48, "tail": -14}, b={"neck": 26}),
    K(0.84, "out", off=[60, 0], g={"head": 30}, b={"neck": 14}),
], impact=0.64, still=0.9, fx="melee", plant=True))

k = "great_copper"
put(k, "valve", clip(1.1, [
    K(0.3, "out", b={"valve": 8}),
    K(0.5, "snap", b={"valve": -35, "steam_1": 20, "steam_2": -20, "steam_3": 20}, sq=1.04),
    K(0.8, "io", b={"valve": -10, "steam_1": 10, "steam_2": -10}),
], impact=0.5, still=0.9, fx="quake"))
put(k, "rake", clip(1.0, [
    K(0.4, "out", b={"door": -10, "stoker_1": -15, "stoker_2": -10}),
    K(0.56, "snap", b={"door": -16, "stoker_1": 25, "stoker_2": 20}),
], impact=0.56, still=0.9, fx="melee"))

k = "rat_king"
put(k, "pour", clip(1.2, [
    K(0.4, "out", g={"spread": -10}, sq=0.9, off=[-10, 0]), K(0.62, "snap", g={"spread": 36}, off=[60, 0], sq=1.1),
    K(0.85, "out", g={"spread": 8}, off=[20, 0]),
], impact=0.62, still=0.9, fx="quake"))

k = "saint_unending"
put(k, "pyre", clip(1.3, [
    K(0.45, "io", sq=1.05, s={"flames_back": [0, -44], "flames_front": [0, -36]}, b={"head": -20, "jaw": 20}),
    K(0.8, "io", sq=1.04, s={"flames_back": [0, -50], "flames_front": [0, -40]}, b={"head": -18, "jaw": 16}),
], impact=0.5, still=0.9, fx="quake"))


# ------------------------------------------------------------------ round four: second review
k = "burning_lung"   # the sac hangs off the jaw and the head: neither turns, the body swells and drives
R[k]["sway"] = 0.3
R[k]["floor_rotate"] = False   # the sac rests on the floor as drawn: turning it to clear the floor swings it aside
put(k, "inhale", clip(1.2, [K(0.5, "io", sq=1.08), K(0.85, "io", sq=1.09)], impact=0.6, still=0.9, fx="buff"))
put(k, "exhale", clip(1.1, [
    K(0.3, "out", sq=1.08, off=[-8, 0]),
    K(0.48, "snap", sq=0.92, off=[22, 0], b={"jaw": 4}),
    K(0.8, "io", sq=0.97, off=[8, 0]),
], impact=0.48, still=0.9, fx="quake"))
put(k, "tongue", clip(1.0, [
    K(0.4, "out", off=[-14, 0], sq=1.03),
    K(0.56, "snap", off=[44, 0], s={"head": [20, 4]}, sq=0.96),
    K(0.8, "out", off=[18, 0], s={"head": [8, 2]}),
], impact=0.56, still=0.9, fx="melee"))

k = "the_shrouds"
put(k, "drop", clip(1.2, [
    K(0.3, "out", s={"m1_pelvis": [0, -12]}),
    K(0.55, "in", s={"m1_pelvis": [150, 200]}, b={"m1_torso": -20}),
    K(0.75, "out", s={"m1_pelvis": [130, 180]}, b={"m1_torso": -12}),
], impact=0.55, still=0.9, fx="melee"))
put(k, "part", clip(1.3, [
    K(0.4, "out", b={"web": 1.2}, sq=0.99), K(0.6, "snap", b={"web": -2.5}, g={"spread": 10}, sq=1.02),
    K(0.85, "out", b={"web": 0.8}),
], impact=0.6, still=0.9, fx="quake"))

k = "wheel_of_thrones"
put(k, "spin", clip(1.2, [
    K(0.3, "io", b={"wheel": -1.5}, sq=0.99), K(0.5, "io", b={"wheel": 1.5}, sq=1.01),
    K(0.7, "io", b={"wheel": -2}, sq=0.99), K(0.85, "io", b={"wheel": 1}, sq=1.02),
], impact=0.8, still=0.9, fx="buff"))
put(k, "grind", clip(1.3, [
    K(0.35, "out", off=[-30, 0], b={"wheel": 2}, sq=0.98),
    K(0.5, "lin", off=[-32, 0], b={"wheel": 2}, sq=0.98),
    K(0.66, "in", off=[70, 0], b={"wheel": -4}, sq=1.02),
    K(0.86, "out", off=[40, 0], b={"wheel": -1.5}),
], impact=0.66, still=0.9, fx="melee"))

k = "anvil_titan"
put(k, "full_blow", clip(1.25, [
    K(0.38, "out", sq=1.02, b=A(k, ("n", -140, -125, "hammer", 175), head=-6)),
    K(0.5, "lin", sq=1.02, b=A(k, ("n", -142, -128, "hammer", 178), head=-6)),
    K(0.62, "snap", sq=0.97, off=[12, 0], lean=5, b=A(k, ("n", 15, 35, "hammer", 35), head=6)),
    K(0.84, "out", sq=0.98, lean=3, b=A(k, ("n", 18, 40, "hammer", 40), head=4)),
], impact=0.62, still=0.9, fx="quake"))
put(k, "tap", clip(0.9, [
    K(0.2, "out", b=A(k, ("n", -165, -85, "hammer", -175))), K(0.3, "snap", b=A(k, ("n", -125, -40, "hammer", -115))),
    K(0.45, "out", b=A(k, ("n", -165, -85, "hammer", -175))), K(0.55, "snap", lean=2, b=A(k, ("n", -120, -35, "hammer", -105))),
], impact=0.55, still=0.8, fx="melee"))

k = "riven_jarl"
put(k, "cleave", clip(1.15, [
    K(0.38, "out", b=A(k, ("f", -110, -130, "axe", -150), torso=-9, head=-5)),
    K(0.48, "lin", b=A(k, ("f", -112, -132, "axe", -152), torso=-9, head=-5)),
    K(0.6, "snap", b=A(k, ("f", 50, 70, "axe", 80), torso=14, head=5)),
    K(0.82, "out", b=A(k, ("f", 52, 72, "axe", 82), torso=10)),
], impact=0.6, still=0.9, fx="melee"))
put(k, "fissure", clip(1.3, [
    K(0.4, "out", sq=1.02, b=A(k, ("f", -135, -155, "axe", -175), ("n", -100, -125), torso=-12, head=-8)),
    K(0.5, "lin", sq=1.02, b=A(k, ("f", -137, -157, "axe", -177), ("n", -102, -127), torso=-12, head=-8)),
    K(0.64, "snap", sq=0.96, b=A(k, ("f", 45, 55, "axe", 65), ("n", 45, 55), torso=16, head=8)),
    K(0.86, "out", b=A(k, ("f", 47, 57, "axe", 67), ("n", 47, 57), torso=13)),
], impact=0.64, still=1.0, fx="quake"))

k = "simmering_matron"
put(k, "grasp", clip(0.95, [
    K(0.4, "out", b=A(k, ("f", 70, -100), torso=-6)),
    K(0.55, "snap", b=A(k, ("f", 5, 0), torso=10)),
    K(0.75, "out", b=A(k, ("f", 10, 5), torso=7)),
], impact=0.55, still=0.9, fx="melee"))
put(k, "boil", clip(1.2, [
    K(0.4, "io", sq=1.04, s={"steam_back": [0, -24], "steam_front": [0, -20]}, b=A(k, ("f", 60, -110), head=-12)),
    K(0.6, "snap", sq=0.98, s={"steam_back": [0, -36], "steam_front": [0, -30]}, b=A(k, ("f", 0, -10), torso=8)),
    K(0.85, "io", s={"steam_back": [0, -20], "steam_front": [0, -16]}),
], impact=0.6, still=0.9, fx="quake"))
put(k, "wave", clip(1.1, [
    K(0.38, "out", b=A(k, ("n", 150, -170, "wave", -160), torso=-8, head=-4)),
    K(0.58, "snap", b=A(k, ("n", 0, -10, "wave", 0), torso=12, head=4), s={"steam_front": [10, -10]}),
    K(0.8, "out", b=A(k, ("n", 5, -5, "wave", 5), torso=8)),
], impact=0.58, still=0.9, fx="quake"))

k = "cicada_under_the_road"
put(k, "forelegs", clip(1.0, [
    K(0.4, "out", b={"foreleg_n": 22, "foreleg_f": 22}),
    K(0.56, "snap", b={"foreleg_n": -32, "foreleg_f": -32, "shell": -2}),
    K(0.78, "out", b={"foreleg_n": -20, "foreleg_f": -20}),
], impact=0.56, still=0.9, fx="melee"))

k = "last_prize"
put(k, "drag", clip(1.1, [
    K(0.4, "out", b={"sailor_1_arm": 40, "sailor_3_arm": 40}),
    K(0.58, "snap", b={"sailor_1_arm": -50, "sailor_3_arm": -50, "hull_aft": 2, "hull_fore": 2}),
    K(0.8, "out", b={"sailor_1_arm": -30, "sailor_3_arm": -30}),
], impact=0.58, still=0.9, fx="melee"))
put(k, "broadside", clip(1.3, [
    K(0.3, "snap", s={"gun_1": [-50, 0]}, b={"hull_aft": 5, "hull_fore": 5}, sq=0.98),
    K(0.38, "out", s={"gun_1": [0, 0], "gun_2": [-50, 0]}, b={"hull_aft": 6, "hull_fore": 6}),
    K(0.46, "snap", s={"gun_2": [0, 0], "gun_3": [-50, 0]}, b={"hull_aft": 8, "hull_fore": 8}, sq=0.98),
    K(0.54, "out", s={"gun_3": [0, 0], "gun_4": [-50, 0]}, b={"hull_aft": 8, "hull_fore": 8}),
    K(0.72, "out", s={"gun_4": [0, 0]}, b={"hull_aft": -3, "hull_fore": -3}),
    K(0.9, "io", b={"hull_aft": 1, "hull_fore": 1}),
], impact=0.46, still=0.9, fx="quake", hits=[0.3, 0.46, 0.54]))

k = "the_broadside"
R[k]["broadside"]["keys"] += [K(0.3, "snap", b={"hull": 2}, sq=0.98), K(0.5, "snap", b={"hull": 3.5}, sq=0.98),
                             K(0.66, "snap", b={"hull": 4}, sq=0.98), K(0.85, "out", b={"hull": -1.5}), K(0.95, "io", b={"hull": 0.5})]

k = "powder_mill"   # the horse rears and strikes down with a fore hoof
put(k, "kick", clip(1.1, [
    K(0.4, "out", b={"spine_2": -12, "neck": -10, "head": -6, "leg_fn_1": -50, "leg_fn_2": 40}),
    K(0.58, "snap", b={"spine_2": 4, "neck": 6, "head": 4, "leg_fn_1": 10, "leg_fn_2": 0}),
    K(0.8, "out", b={"spine_2": 2, "leg_fn_1": 4}),
], impact=0.58, still=0.9, fx="melee"))

k = "stilt_hall"
put(k, "shift", clip(1.2, [K(0.3, "io", sq=0.97), K(0.55, "io", sq=1.02), K(0.8, "io", sq=0.98)], impact=0.4, still=0.9, fx="ward"))

k = "barrow_king"
put(k, "axe", clip(1.15, [
    K(0.4, "out", b=A(k, ("n", -120, -100, "sword", -115), torso=-8, head=-6)),
    K(0.5, "lin", b=A(k, ("n", -123, -103, "sword", -118), torso=-8, head=-6)),
    K(0.62, "snap", b=A(k, ("n", 40, 45, "sword", 45), torso=14, head=6)),
    K(0.82, "out", b=A(k, ("n", 42, 48, "sword", 48), torso=10)),
], impact=0.62, still=0.9, fx="melee"))

k = "hearth_grandmother"
put(k, "needle", clip(0.9, [
    K(0.38, "out", b=A(k, ("n", -160, -120, "needle", -150), torso=-6, head=-3)),
    K(0.5, "snap", off=[16, 0], b=A(k, ("n", 0, 0, "needle", 2), torso=8)),
    K(0.72, "out", b=A(k, ("n", 5, -5, "needle", -5), torso=5)),
], impact=0.5, still=0.9, fx="pierce"))

k = "thunder_whale"
put(k, "breach", clip(1.5, [
    K(0.35, "out", s={"body": [0, -26]}, b={"fin": -20}),
    K(0.5, "lin", s={"body": [0, -30]}, b={"fin": -24}),
    K(0.66, "in", s={"body": [10, 6]}, b={"body": -4, "fin": 30}, sq=0.97),
    K(0.85, "out", s={"body": [4, 2]}, b={"body": -1.5}),
], impact=0.66, still=1.0, fx="quake"))

k = "drowned_king"
put(k, "decree", clip(1.1, [
    K(0.45, "io", b=A(k, ("f", -75, -95, "sceptre", 84), ("n", 40, -20), torso=-6, head=-12)),
    K(0.75, "io", b=A(k, ("f", -78, -97, "sceptre", 86), ("n", 42, -22), torso=-6, head=-14)),
], impact=0.55, still=0.9, fx="hex_all"))

k = "firstbreaker"
put(k, "pick", clip(1.1, [
    K(0.4, "out", b=A(k, ("n", -130, -150, "pick", -160), torso=-8, head=-5)),
    K(0.5, "lin", b=A(k, ("n", -132, -152, "pick", -162), torso=-8, head=-5)),
    K(0.62, "snap", b=A(k, ("n", 20, 30, "pick", 50), torso=12, head=5)),
    K(0.84, "out", b=A(k, ("n", 24, 34, "pick", 54), torso=9)),
], impact=0.62, still=0.9, fx="melee"))

k = "cold_star"   # the lance: the eye narrows to a slit, the rings stop, then the light goes out of it
put(k, "lance", clip(1.0, [
    K(0.35, "out", s={"lid_u": [0, 8], "lid_l": [0, -6]}, b={"ring_1": -20, "ring_2": 14}, sq=0.97),
    K(0.52, "snap", s={"lid_u": [0, -40], "lid_l": [0, 30]}, b={"ring_1": 30, "ring_2": -20, "ring_3": 20}, sq=1.04),
    K(0.75, "out", s={"lid_u": [0, -10], "lid_l": [0, 8]}),
], impact=0.52, release=0.5, still=0.9, fx="bolt"))

k = "iron_bull"
put(k, "bellow", clip(1.1, [
    K(0.4, "out", sq=1.06, b={"head": -24, "jaw": 16}),
    K(0.7, "io", sq=1.05, b={"head": -20, "jaw": 18}),
], impact=0.45, still=0.9, fx="quake"))

k = "mire_mother"
put(k, "gulp", clip(1.1, [
    K(0.4, "out", s={"head": [-6, 12]}, b={"jaw": 10}),
    K(0.58, "snap", s={"head": [40, -20]}, b={"jaw": 0}),
    K(0.8, "out", s={"head": [14, -6]}),
], impact=0.58, still=0.9, fx="melee"))

k = "lady_of_the_bower"
put(k, "spring", clip(1.2, [
    K(0.45, "io", b=A(k, ("n", -30, -60), ("f", -45, -70), head=-12)),
    K(0.8, "io", b=A(k, ("n", -32, -62), ("f", -47, -72), head=-12)),
], impact=0.5, still=0.9, fx="buff"))

k = "unspoken_bear"
put(k, "stand", clip(1.1, [
    K(0.45, "io", sq=1.06, b=A(k, ("n", -40, -70), ("f", -170, -150), head=-6)),
    K(0.8, "io", sq=1.05, b=A(k, ("n", -42, -72), ("f", -172, -152))),
], impact=0.45, still=1.0, fx="ward", plant=True))


# ------------------------------------------------------------------ round four, logic notes
k = "drowned_king"
put(k, "gorge", clip(1.1, [
    K(0.3, "io", b=A(k, ("n", 40, 20), torso=10, head=8)),
    K(0.52, "snap", b=A(k, ("n", 50, -110), torso=6, head=12)),
    K(0.78, "io", b=A(k, ("n", 52, -105), torso=5, head=10)),
], impact=0.55, still=0.9, fx="heal"))
put(k, "backhand", clip(1.0, [
    K(0.36, "out", b=A(k, ("f", 170, -150, "sceptre", -140), torso=-6, head=-3)),
    K(0.44, "lin", b=A(k, ("f", 172, -148, "sceptre", -138), torso=-7, head=-3)),
    K(0.56, "snap", b=A(k, ("f", 15, 5, "sceptre", 25), torso=8, head=2)),
    K(0.78, "out", b=A(k, ("f", 5, -10, "sceptre", 15), torso=6, head=2)),
], impact=0.56, still=0.9, fx="melee"))
put(k, "long_backhand", clip(1.15, [
    K(0.4, "out", b=A(k, ("f", 175, -140, "sceptre", -130), torso=-9, head=-4)),
    K(0.5, "lin", b=A(k, ("f", 177, -138, "sceptre", -128), torso=-9, head=-4)),
    K(0.62, "snap", b=A(k, ("f", 5, -5, "sceptre", 10), torso=12, head=3)),
    K(0.84, "out", b=A(k, ("f", -5, -15, "sceptre", 0), torso=9, head=2)),
], impact=0.62, still=0.9, fx="quake"))

k = "crucible"   # the pourers' bar and the molten stream hang plumb while the pot tips
put(k, "pour", clip(1.2, [
    K(0.4, "out", b={"pot": 12, "bar": -12, "pour": -12, "swing": 3}),
    K(0.6, "snap", b={"pot": -30, "bar": 30, "pour": 26, "swing": -5}),
    K(0.82, "io", b={"pot": -24, "bar": 24, "pour": 20, "swing": -3}),
], impact=0.6, still=0.9, fx="melee"))

k = "procession"
put(k, "falls", clip(1.4, [
    K(0.4, "out", b={"float": -6}, s={"float": [0, -30]}, sq=1.02),
    K(0.62, "in", b={"float": 12}, s={"float": [24, -40]}, off=[20, 0], sq=0.97),
    K(0.85, "out", b={"float": 6}, s={"float": [10, -16]}),
], impact=0.62, still=1.0, fx="quake"))

k = "wheel_of_thrones"
put(k, "grind", clip(1.3, [
    K(0.35, "out", s={"wheel": [-26, 0]}, b={"wheel": 2}, sq=0.98),
    K(0.5, "lin", s={"wheel": [-28, 0]}, b={"wheel": 2}, sq=0.98),
    K(0.66, "in", s={"wheel": [50, 0]}, b={"wheel": -4}, sq=1.02),
    K(0.86, "out", s={"wheel": [24, 0]}, b={"wheel": -1.5}),
], impact=0.66, still=0.9, fx="melee"))

k = "powder_mill"
put(k, "turn", clip(1.2, [
    K(0.35, "out", b={"neck": 14, "head": 8, "spine_1": 3, "beam": 1.5}),
    K(0.6, "snap", b={"neck": -10, "head": -8, "spine_1": -4, "beam": -2.5}, s={"spine_1": [16, 0]}),
    K(0.85, "out", b={"neck": -3, "beam": -1}, s={"spine_1": [6, 0]}),
], impact=0.6, still=0.9, fx="quake"))

k = "stilt_hall"
R[k]["floor_rotate"] = False
put(k, "stamp", clip(1.0, [
    K(0.4, "out", s={"pile_5_a": [0, -60], "pile_6_a": [0, -50], "pile_1_a": [0, -30]}, b={"hall": -1.5}),
    K(0.56, "snap", s={"pile_5_a": [0, 4], "pile_6_a": [0, 4]}, b={"hall": 2.5}, sq=0.98),
    K(0.8, "out", b={"hall": 0.8}),
], impact=0.56, still=0.9, fx="melee"))

k = "bell_below"
R[k]["toll"]["keys"] += [K(0.1, "io", s={"chain": [0, -26]}), K(0.75, "io", s={"chain": [0, -26]})]

k = "mother_of_brine"
put(k, "embrace", clip(1.1, [
    K(0.4, "out", b=A(k, ("n", 160, -140), ("f", -50, -80), torso=-5, head=-6)),
    K(0.6, "snap", b=A(k, ("n", 30, 60), ("f", 25, 60), torso=6, head=6)),
    K(0.8, "out", b=A(k, ("n", 40, 70), ("f", 35, 70), torso=4)),
], impact=0.6, still=0.9, fx="melee"))

k = "firstbreaker"
put(k, "pick", clip(1.1, [
    K(0.4, "out", b=A(k, ("n", -100, -110, "pick", -120), torso=-6, head=-5)),
    K(0.5, "lin", b=A(k, ("n", -102, -112, "pick", -122), torso=-6, head=-5)),
    K(0.62, "snap", b=A(k, ("n", 20, 30, "pick", 50), torso=12, head=5)),
    K(0.84, "out", b=A(k, ("n", 24, 34, "pick", 54), torso=9)),
], impact=0.62, still=0.9, fx="melee"))
put(k, "hoist", clip(1.2, [
    K(0.3, "snap", b=A(k, ("f", -30, -60), torso=-5), s={"bucket": [0, -20]}),
    K(0.45, "snap", b=A(k, ("f", 50, 10), torso=4), s={"bucket": [0, -40]}),
    K(0.6, "snap", b=A(k, ("f", -30, -60), torso=-5), s={"bucket": [0, -60]}),
    K(0.85, "out", b=A(k, ("f", 50, 10)), s={"bucket": [0, -30]}),
], impact=0.6, still=0.9, fx="melee"))
put(k, "rise", clip(1.3, [
    K(0.45, "out", s={"torso": [0, -40]}, b=A(k, ("n", -60, -80, "pick", -100), ("f", -50, -70), head=-8)),
    K(0.62, "snap", s={"torso": [20, -26]}, b=A(k, ("n", 40, 60, "pick", 70), ("f", 40, 50), head=8)),
    K(0.86, "out", s={"torso": [0, -8]}),
], impact=0.62, still=1.0, fx="quake"))

k = "unspoken_bear"
put(k, "stand", clip(1.1, [
    K(0.45, "io", sq=1.05, b=A(k, ("n", -40, -70), ("f", -130, -120), head=-6)),
    K(0.8, "io", sq=1.04, b=A(k, ("n", -42, -72), ("f", -132, -122))),
], impact=0.45, still=1.0, fx="ward", plant=True))

k = "mire_mother"
put(k, "gulp", clip(1.1, [
    K(0.4, "out", s={"head": [-10, 14]}, b={"jaw": 10}),
    K(0.58, "snap", s={"head": [60, -24]}, b={"jaw": 0}),
    K(0.8, "out", s={"head": [20, -8]}),
], impact=0.58, still=0.9, fx="melee"))


# ------------------------------------------------------------------ round five
k = "simmering_matron"   # her arms rest along the rim at shoulder height: blows are slaps down onto the rim and over it
put(k, "grasp", clip(0.95, [
    K(0.4, "out", b=A(k, ("f", -35, -85), torso=-6, head=-3)),
    K(0.55, "snap", b=A(k, ("f", 30, 40), torso=12, head=4), sq=0.98),
    K(0.75, "out", b=A(k, ("f", 28, 38), torso=8)),
], impact=0.55, still=0.9, fx="melee"))
put(k, "boil", clip(1.2, [
    K(0.4, "io", sq=1.04, s={"steam_back": [0, -24], "steam_front": [0, -20]}, b=A(k, ("f", -40, -90), head=-12)),
    K(0.6, "snap", sq=0.97, s={"steam_back": [0, -40], "steam_front": [0, -34]}, b=A(k, ("f", 30, 40), torso=8)),
    K(0.85, "io", s={"steam_back": [0, -20], "steam_front": [0, -16]}),
], impact=0.6, still=0.9, fx="quake"))
put(k, "wave", clip(1.1, [
    K(0.38, "out", b=A(k, ("n", 160, -150, "wave", -150), torso=-6, head=-4)),
    K(0.58, "snap", b=A(k, ("n", -30, -45, "wave", -30), torso=10, head=4), s={"steam_front": [10, -10]}),
    K(0.8, "out", b=A(k, ("n", -20, -35, "wave", -20), torso=6)),
], impact=0.58, still=0.9, fx="quake"))

k = "riven_jarl"   # the axe is long: a waist-high head would go through the floor, so it lands level and forward
R[k]["floor_rotate"] = False   # turning the long axe off the floor swung its head round behind him
put(k, "cleave", clip(1.15, [
    K(0.38, "out", b=A(k, ("f", -110, -130, "axe", -160), torso=-6, head=-5)),
    K(0.48, "lin", b=A(k, ("f", -112, -132, "axe", -162), torso=-6, head=-5)),
    K(0.6, "snap", b=A(k, ("f", 5, 10, "axe", 25), torso=10, head=5)),
    K(0.82, "out", b=A(k, ("f", 10, 15, "axe", 30), torso=7)),
], impact=0.6, still=0.9, fx="melee"))
put(k, "fissure", clip(1.3, [
    K(0.4, "out", sq=1.02, b=A(k, ("f", -120, -140, "axe", -165), torso=-9, head=-8)),
    K(0.5, "lin", sq=1.02, b=A(k, ("f", -122, -142, "axe", -167), torso=-9, head=-8)),
    K(0.64, "snap", sq=0.96, b=A(k, ("f", 20, 30, "axe", 45), torso=14, head=8)),
    K(0.86, "out", b=A(k, ("f", 22, 32, "axe", 47), torso=11)),
], impact=0.64, still=1.0, fx="quake"))

k = "barrow_king"   # his far forearm rests on the throne's arm: the torso turns little so it stays there
for c in ("sweep", "axe"):
    for kk in R[k][c]["keys"]:
        if "torso" in kk["b"]:
            kk["b"]["torso"] = round(kk["b"]["torso"] * 0.35, 1)

k = "the_shrouds"
put(k, "drop", clip(1.2, [
    K(0.3, "out", s={"m1_pelvis": [0, -10]}),
    K(0.55, "in", s={"m1_pelvis": [80, 130]}, b={"m1_torso": -14}),
    K(0.75, "out", s={"m1_pelvis": [70, 118]}, b={"m1_torso": -8}),
], impact=0.55, still=0.9, fx="melee"))

k = "bell_below"
put(k, "reach", clip(1.0, [
    K(0.4, "out", b={"reacher": 25, "chain": 2}),
    K(0.56, "snap", b={"reacher": -35, "chain": -3}),
    K(0.78, "out", b={"reacher": -24}),
], impact=0.56, still=0.9, fx="melee"))

k = "wheel_of_thrones"
R[k]["grind"]["keys"][2]["e"] = "snap"


# ------------------------------------------------------------------ round six
k = "drowned_king"   # the sceptre is long and held near its head: raised, it is carried forward, never down his face
put(k, "decree", clip(1.1, [
    K(0.45, "io", b=A(k, ("f", -10, -25, "sceptre", -35), ("n", 40, -20), torso=-6, head=-12)),
    K(0.75, "io", b=A(k, ("f", -12, -27, "sceptre", -37), ("n", 42, -22), torso=-6, head=-14)),
], impact=0.55, still=0.9, fx="hex_all"))
put(k, "gorge", clip(1.1, [
    K(0.3, "io", b=A(k, ("n", 40, 20), torso=10, head=8)),
    K(0.52, "snap", b=A(k, ("n", 35, -60), torso=6, head=12)),
    K(0.78, "io", b=A(k, ("n", 37, -58), torso=5, head=10)),
], impact=0.55, still=0.9, fx="heal"))

k = "anvil_titan"
put(k, "tap", clip(0.9, [
    K(0.2, "out", b=A(k, ("n", -150, -100, "hammer", -170))), K(0.3, "snap", b=A(k, ("n", -20, 20, "hammer", 30))),
    K(0.45, "out", b=A(k, ("n", -150, -100, "hammer", -170))), K(0.55, "snap", lean=2, b=A(k, ("n", -15, 25, "hammer", 35))),
], impact=0.55, still=0.8, fx="melee"))

k = "mother_of_brine"
for kk in R[k]["embrace"]["keys"]:
    kk["b"].pop("torso", None)

k = "the_broadside"   # the hull is the whole ship and its sea: it does not heel, it shudders
R[k]["broadside"]["keys"] = [kk for kk in R[k]["broadside"]["keys"] if "hull" not in kk.get("b", {})] + [
    K(0.3, "snap", sq=0.98), K(0.4, "out", sq=1.0), K(0.46, "snap", sq=0.98), K(0.56, "out", sq=1.0), K(0.62, "snap", sq=0.98)]

k = "the_shrouds"   # the web is the root and stands on the deck: it never tilts
put(k, "part", clip(1.3, [
    K(0.4, "out", g={"spread": -6}, sq=0.99), K(0.6, "snap", g={"spread": 12}, sq=1.02), K(0.85, "out", g={"spread": 3}),
], impact=0.6, still=0.9, fx="quake"))
put(k, "icicles", clip(1.0, [K(0.2, "io", s={"yard": [0, -6]}), K(0.35, "io", s={"yard": [0, 6]}), K(0.5, "io", s={"yard": [0, -6]}),
                             K(0.65, "io", s={"yard": [0, 6]})], impact=0.5, still=0.9, fx="hex_all"))
put(k, "yard", clip(1.2, [
    K(0.4, "out", b={"yard": -2}, s={"yard": [10, -8]}), K(0.6, "snap", b={"yard": 3}, s={"yard": [-20, 6]}),
    K(0.82, "out", b={"yard": -1}),
], impact=0.6, still=0.9, fx="melee"))

k = "thunder_whale"
for c in ("breach", "fluke", "ram", "song"):
    for kk in R[k][c]["keys"]:
        kk.pop("sq", None)

k = "firstbreaker"
put(k, "pick", clip(1.1, [
    K(0.4, "out", b=A(k, ("n", -45, -80, "pick", -170), torso=-6, head=-5)),
    K(0.5, "lin", b=A(k, ("n", -47, -82, "pick", -172), torso=-6, head=-5)),
    K(0.62, "snap", b=A(k, ("n", 20, 30, "pick", 50), torso=12, head=5)),
    K(0.84, "out", b=A(k, ("n", 24, 34, "pick", 54), torso=9)),
], impact=0.62, still=0.9, fx="melee"))
put(k, "rise", clip(1.3, [
    K(0.45, "out", s={"torso": [0, -30]}, b=A(k, ("n", -20, -50, "pick", -120), ("f", -10, -40), head=-8)),
    K(0.62, "snap", s={"torso": [20, -20]}, b=A(k, ("n", 40, 60, "pick", 70), ("f", 40, 50), head=8)),
    K(0.86, "out", s={"torso": [0, -6]}),
], impact=0.62, still=1.0, fx="quake"))

k = "unspoken_bear"
put(k, "two_paws", clip(1.15, [
    K(0.4, "out", sq=1.03, b=A(k, ("n", -75, -90), ("f", -120, -110), torso=-8, head=-6)),
    K(0.48, "lin", sq=1.03, b=A(k, ("n", -77, -92), ("f", -122, -112), torso=-8, head=-6)),
    K(0.62, "snap", sq=0.96, off=[24, 0], b=A(k, ("n", 40, 65), ("f", 30, 55), torso=16, head=8)),
    K(0.84, "out", off=[16, 0], b=A(k, ("n", 45, 70), ("f", 35, 60), torso=12)),
], impact=0.62, still=0.9, fx="melee", plant=True))
put(k, "swipe", clip(0.9, [
    K(0.38, "out", b=A(k, ("n", -60, -110), torso=-8)),
    K(0.52, "snap", off=[20, 0], b=A(k, ("n", 35, 65), torso=12)),
], impact=0.52, still=0.9, fx="melee", plant=True))
put(k, "stand", clip(1.1, [
    K(0.45, "io", sq=1.04, b=A(k, ("n", -30, -60), ("f", -110, -110), head=-6)),
    K(0.8, "io", sq=1.03, b=A(k, ("n", -32, -62), ("f", -112, -112))),
], impact=0.45, still=1.0, fx="ward", plant=True))

k = "lady_of_the_bower"   # her lower body is the rose bed she lies in: the bed (her root) never moves
# drawn again 2026-12-23: at rest the far palm is already before her lips (upper arm 35 down, forearm 73 up), the near forearm lies along the cushion
R[k]["still_base"] = True
put(k, "blow", clip(1.1, [
    K(0.4, "io", b=A(k, ("f", 42, -92), head=5, torso=-3)),
    K(0.58, "snap", b=A(k, ("f", 16, -44), head=9, torso=4)),
    K(0.82, "io", b=A(k, ("f", 20, -50), head=4)),
], impact=0.58, still=0.9, fx="hex_all"))
put(k, "canes", clip(0.95, [
    K(0.4, "out", b=A(k, ("f", -12, -96), torso=-6)),
    K(0.55, "snap", b=A(k, ("f", 14, -20), torso=6)),
], impact=0.55, still=0.9, fx="melee", plant=True))
put(k, "mirror", clip(1.0, [
    K(0.4, "io", b=A(k, ("n", 44, -30, "mirror", 90), head=-5)),
    K(0.8, "io", b=A(k, ("n", 42, -33, "mirror", 90), head=-5)),
], impact=0.45, still=0.9, fx="hex"))
put(k, "spring", clip(1.2, [
    K(0.45, "io", b=A(k, ("n", 48, -18, "mirror", 90), ("f", -8, -78), head=-10)),
    K(0.8, "io", b=A(k, ("n", 46, -20, "mirror", 90), ("f", -10, -80), head=-10)),
], impact=0.5, still=0.9, fx="buff"))


k = "dead_cart"   # the carter holds his hook upright before the horse: raised back, then swung down at the heroes
put(k, "hook", clip(1.0, [
    K(0.4, "out", b=A(k, ("cn", -60, -110, "carter_hook", -140), carter_torso=-6)),
    K(0.56, "snap", b=A(k, ("cn", 40, 10, "carter_hook", 25), carter_torso=8)),
    K(0.78, "out", b=A(k, ("cn", 45, 15, "carter_hook", 30), carter_torso=5)),
], impact=0.56, still=0.9, fx="melee"))

R["anvil_titan"]["floor_rotate"] = False   # his hammer is lifted with him, never turned back by the floor
for _kk in R["anvil_titan"]["full_blow"]["keys"]:
    _kk.pop("lean", None)

# ------------------------------------------------------------------ round seven (2026-12-23, with the king's new drawing)
# The far end of his sceptre is its foot, so the angles above had the foot strike the heroes and the gilt head swing into his own
# face. Here the angle is the foot's still (the head points the other way): it goes up over his fist, then comes down level
# across his knees, head first.
k = "drowned_king"
put(k, "backhand", clip(1.0, [
    K(0.36, "out", b=A(k, ("f", -8, -58, "sceptre", 84), torso=-6, head=-4)),
    K(0.44, "lin", b=A(k, ("f", -10, -60, "sceptre", 82), torso=-7, head=-4)),
    K(0.56, "snap", b=A(k, ("f", 30, 22, "sceptre", -178), torso=8, head=2)),
    K(0.78, "out", b=A(k, ("f", 34, 28, "sceptre", -174), torso=6, head=2)),
], impact=0.56, still=0.9, fx="melee"))
put(k, "long_backhand", clip(1.15, [
    K(0.4, "out", b=A(k, ("f", -16, -68, "sceptre", 78), torso=-9, head=-6)),
    K(0.5, "lin", b=A(k, ("f", -18, -70, "sceptre", 76), torso=-9, head=-6)),
    K(0.62, "snap", b=A(k, ("f", 25, 14, "sceptre", -179), torso=12, head=3)),
    K(0.84, "out", b=A(k, ("f", 30, 20, "sceptre", -175), torso=9, head=2)),
], impact=0.62, still=0.9, fx="quake"))
put(k, "decree", clip(1.1, [
    K(0.45, "io", b=A(k, ("f", -22, -62, "sceptre", 92), ("n", 40, -20), torso=-6, head=-12)),
    K(0.75, "io", b=A(k, ("f", -24, -64, "sceptre", 93), ("n", 42, -22), torso=-6, head=-14)),
], impact=0.55, still=0.9, fx="hex_all"))

# ------------------------------------------------------------------ the pond swan (2026-12-23, with its new drawing)
# Its wings are already thrown up at rest, so the flier's great beats swung them over its own head. Here they only open and
# shut behind the neck: the blow is the neck's. Dying, it sits down on folded legs with the neck along the ground.
ruler("pond_swan", "foe_flier", {
    "idle": clip(1.6, [
        K(0.0, "io", g={"wing": -5, "tail": -2, "head": 0}),
        K(0.5, "io", off=[0, -2], g={"wing": 3, "tail": 3, "head": 2}),
    ], loop=True),
    "idle_dd": clip(1.8, [
        K(0.0, "io", lean=1, g={"wing": -34, "head": 7}),
        K(0.5, "io", lean=1, g={"wing": -28, "head": 9}),
    ], loop=True),
    "strike": clip(0.75, [
        K(0.35, "out", off=[-16, -8], lean=-3, g={"wing": -18}, b={"neck_1": -14, "neck_2": -16, "head": 14}),
        K(0.52, "snap", off=[62, 0], lean=4, g={"wing": 4, "jaw": -12}, b={"neck_1": 34, "neck_2": 26, "head": -34}),
        K(0.76, "out", off=[46, 0], lean=2, g={"wing": -4}, b={"neck_1": 20, "neck_2": 14, "head": -18}),
    ], impact=0.52, still=0.6, fx="melee"),
    "heavy": clip(1.0, [
        K(0.42, "out", off=[-24, -26], lean=-6, g={"wing": 8}, b={"neck_1": -20, "neck_2": -20, "head": 20}),
        K(0.62, "snap", off=[76, 0], lean=7, g={"wing": -42, "jaw": 12}, b={"neck_1": 40, "neck_2": 30, "head": -36}),
        K(0.82, "out", off=[56, 0], lean=3, g={"wing": -24}, b={"neck_1": 24, "neck_2": 18, "head": -22}),
    ], impact=0.62, still=0.6, fx="melee"),
    "sweep": clip(0.95, [
        K(0.36, "out", off=[-12, -22], lean=-6, g={"wing": 10}, b={"neck_1": -12, "neck_2": -10, "head": 6}),
        K(0.55, "snap", off=[46, -4], lean=5, g={"wing": -56}, b={"neck_1": 12, "neck_2": 6, "head": -6}),
        K(0.75, "out", off=[34, -4], lean=2, g={"wing": -30}, b={"neck_1": 6}),
    ], impact=0.55, still=0.6, fx="melee"),
    "hex": clip(0.9, [
        K(0.35, "out", off=[-6, -6], lean=-2, g={"wing": -14}, b={"neck_1": -10, "neck_2": -8, "head": -4}),
        K(0.5, "snap", off=[12, -2], g={"wing": 6, "jaw": 16}, b={"neck_1": 16, "neck_2": 4, "head": -14}),
        K(0.72, "out", off=[8, -2], g={"wing": 2, "jaw": 12}, b={"neck_1": 12, "neck_2": 2, "head": -10}),
    ], impact=0.5, release=0.5, still=0.6, fx="hex"),
    "rouse": clip(0.9, [
        K(0.35, "out", off=[-4, -4], lean=-2, g={"wing": -30}, b={"neck_1": -8, "neck_2": -6}),
        K(0.5, "snap", off=[0, -12], lean=-4, g={"wing": 5, "jaw": 12}, b={"neck_1": -3, "neck_2": -4, "head": -16}),
        K(0.72, "out", off=[0, -6], lean=-2, g={"wing": 3, "jaw": 8}, b={"neck_1": -2, "neck_2": -3, "head": -10}),
    ], impact=0.5, release=0.5, still=0.6, fx="hex"),
    "guard": clip(0.7, [
        K(0.3, "snap", off=[-12, 0], lean=-2, g={"wing": -46}, b={"neck_1": -16, "neck_2": -26, "head": 34}),
        K(0.7, "io", off=[-10, 0], lean=-1, g={"wing": -42}, b={"neck_1": -14, "neck_2": -24, "head": 32}),
    ], impact=0.3, still=0.8, fx="ward"),
    "death": clip(1.1, [
        K(0.2, "snap", off=[-12, -6], lean=-4, g={"wing": 6}, b={"neck_1": -16, "neck_2": -14, "head": -8}),
        K(0.6, "in", off=[-6, 60], lean=3, g={"wing": -40}, b={"leg_n": 60, "leg_f": 62, "foot_n": -60, "foot_f": -62, "neck_1": 26, "neck_2": 30, "head": 10}),
        K(1.0, "in", off=[-4, 78], lean=4, g={"wing": -48}, b={"leg_n": 80, "leg_f": 82, "foot_n": -84, "foot_f": -86, "neck_1": 68, "neck_2": 42, "head": -66}),
    ], hold=True, still=1.0),
}, {})
R["pond_swan"]["protect"] = R["pond_swan"]["guard"]

# ------------------------------------------------------------------ the two deer of the garden (2026-12-23, with their new drawings)
# They go down as every beast does, but not so low that the folded hind knee would sink into the ground.
def _down(k, base="foe_beast"):
    d = json.load(open(os.path.join(OUT, base + ".json")))["death"]
    for key in d["keys"]:
        if "drop" in key:
            key["drop"] = round(key["drop"] * k, 3)
    return d
ruler("spore_deer", "foe_beast", {"death": _down(0.89)}, {})
R["antlered_mother"]["death"] = _down(0.93)

# moves that share a signature clip with another of the same ruler's moves
MORE = {
    "rat_king": {"Roll Forward": "pour", "The Seethe": "pour"},
    "dead_cart": {"Raise from the Heap": "heap"},
    "best_families": {"A Bather Falls Out": "surge"},
    "thunder_whale": {"Spout": "song"},
    "last_prize": {"The Cracked Bell": "drag", "Surf Over the Rail": "broadside", "Crew to the Rail": "drag"},
    "wind_seller": {"A Bolt on the Rank": "knot", "Bird-Bone Whistle": "knot"},
    "mother_of_brine": {"Eat Her Own": "embrace", "Bear a Daughter": "lullaby"},
    "leviathan_ice": {"The Sea Freezes": "breath"},
    "the_broadside": {"Swivel Gun": "broadside", "Reload": "broadside"},
    "the_shrouds": {"Cut Loose": "drop"},
    "anvil_titan": {"Plasma Furnace": "full_blow"},
    "crucible": {"The Bell Rings": "rock", "The Fused Chains Spark": "rock"},
    "antlered_mother": {"Her Roots Rise": "rear", "Renewal": "rear"},
    "green_lion": {"Stake Teeth": "swipe", "Shed Clippings": "roar"},
    "hive_queen": {"The Rod Draws the Strike": "drone", "Eggs Hatch": "drone"},
    "procession": {"The Shared Burn": "swings", "The Comb Pours": "tips", "The Comb Spills": "tips"},
    "cicada_under_the_road": {"Venom Beak": "forelegs", "The Shell Creaks": "heave"},
    "mire_mother": {"Drowning Weed": "gulp", "Bog Lullaby": "flood", "Call a Daughter": "flood"},
    "stilt_hall": {"Pulled Inside": "stamp", "The Household Reaches": "stamp"},
    "old_heron": {"The Crop Splits": "two"},
    "burning_lung": {"Crushing Bulk": "tongue"},
    "owner": {"Backhand": "both_hands", "Lift to the Chest": "both_hands"},
    "powder_mill": {"Sparks off the Tyre": "turn", "The Trough Flashes": "kick"},
    "saint_unending": {"Hollow Flame": "pyre", "Martyr's Gaze": "prayer"},
    "hearth_grandmother": {"The Cold Hearth": "stitch"},
    "shattered_god": {"The Burns": "grasp"},
    "wheel_of_thrones": {"The Eyes Roll Past": "eye"},
    "great_refractor": {"Cracked Lens: Front": "sight", "Cracked Lens: Rear": "sight"},
}
for _k, _m in MORE.items():
    R[_k]["intents"].update(_m)


if __name__ == "__main__":
    import late
    os.makedirs(OUT, exist_ok=True)
    mended = late.by_hand()
    for key, d in R.items():
        if key in mended:   # corrected by hand since: by_hand.txt
            continue
        with open(os.path.join(OUT, f"foe_{key}.json"), "w") as f:
            json.dump(d, f, indent=1)
    print("wrote", len(set(R) - mended), "ruler sets, left", len(set(R) & mended), "that were corrected by hand")
    late.run()
