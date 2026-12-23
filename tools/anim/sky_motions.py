#!/usr/bin/env python3
"""Motion sets of the Torn Sky's redrawn foes that hold to something the archetypes do not know about (2026-12-23).
Run it after foe_motions.py and ruler_motions.py: it writes data/motions/foe_thunder_seraph.json, foe_shattered_god.json and foe_rift_leviathan.json.
  Thunder Seraph: its spear props the tear in the sky, so it never leaves it while the seraph lives. It strikes by letting the sky come down
                  the shaft: it heaves, the wings beat, the arms give and take up again. Only dying does it let go.
  Shattered God:  her lap stands on the floor and stays there; the pieces above it move. Dying, they come down into the lap and lie.
  Rift Leviathan: dying, its neck gives and the head hangs, jaw loose."""
import json, os
from hero_motions import K, clip
import ruler_motions

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "motions")
W = lambda a, b=0, c=0: {"wing_n1_1": a, "wing_f1_1": -a, "wing_n2_1": a * 0.8 + b, "wing_f2_1": -a * 0.8 - b, "wing_n3_1": c or a * 0.5, "wing_f3_1": -(c or a * 0.5)}


def heave(dur, down, up, arm, wing, **kw):
    """crouch under the shaft, then shove: the hands stay on it"""
    return clip(dur, [
        K(0.38, "out", pel=[4, down], b={"head": -5, "upperarm_n": arm, "forearm_n": -arm * 1.6, "hand_n": arm * 0.6, "upperarm_f": arm, "forearm_f": -arm, **W(-wing)}),
        K(0.52, "snap", pel=[-3, -up], b={"head": 6, "upperarm_n": -2, "forearm_n": 3, "hand_n": -1, **W(wing * 1.3)}),
        K(0.8, "out", pel=[0, 4], b={"head": 2, **W(wing * 0.4)}),
    ], impact=0.52, plant=True, still=0.9, **kw)


seraph = {
    "base": "foe_grip_polearm", "grips": [],
    "idle": clip(2.4, [K(0.0, pel=[0, 0], b={"head": 0, **W(-2)}), K(0.3, pel=[1, 3], b={"head": -1, "upperarm_n": 1, "forearm_n": -1.6, "hand_n": 0.6}), K(0.36, pel=[0, 2]), K(0.42, pel=[1, 4]), K(0.7, pel=[0, 1], b={"head": 1, **W(3)})], loop=True, plant=True),
    "strike": heave(0.9, 14, 6, 4, 9, fx="melee"),
    "heavy": heave(1.2, 24, 8, 6, 14, fx="quake"),
    "sweep": heave(1.1, 18, 6, 4, 20, fx="melee"),
    "hex": heave(1.1, 12, 6, 3, 12, fx="hex"),
    "rouse": heave(1.0, 12, 8, 3, 16, fx="buff"),
    "guard": clip(0.7, [K(0.4, "out", pel=[2, 14], b={"head": -8, "upperarm_n": 3, "forearm_n": -5, "hand_n": 2, **W(-10, -14, -10)}), K(0.8, "out", pel=[2, 12], b={"head": -6, "upperarm_n": 3, "forearm_n": -5, "hand_n": 2, **W(-8, -12, -8)})], impact=0.4, plant=True, still=0.7, fx="guard"),
    "hit": clip(0.42, [K(0.14, "snap", pel=[5, 8], b={"head": -8, "torso": -1.5, **W(-6)}), K(0.45, "out", pel=[2, 3], b={"head": -3})], plant=True, still=0.7),
    "hit_heavy": clip(0.75, [K(0.12, "snap", pel=[9, 16], b={"head": -14, "torso": -2.5, "upperarm_n": 3, "forearm_n": -5, "hand_n": 2, **W(-12)}), K(0.45, "io", pel=[4, 20], b={"head": 6, "torso": -1, "upperarm_n": 4, "forearm_n": -6, "hand_n": 2, **W(-5)}), K(0.75, "out", pel=[1, 5])], plant=True, still=0.9),
}
seraph["protect"] = json.loads(json.dumps(seraph["guard"]))

god = json.loads(json.dumps(ruler_motions.R["shattered_god"]))
god["base"] = "foe_mass_rooted"
god["death"] = clip(2.4, [
    K(0.1, "snap", s={"head": [0, -12], "nimbus": [0, -8], "chest": [0, -5], "hand_f": [0, -10], "chips": [0, -10]}),
    K(0.34, "in", s={"head": [4, 60], "nimbus": [0, -30], "chest": [0, 44], "tooth": [0, 16], "hand_f": [6, 140], "chips": [0, 40], "arm_n": [0, 4]}, b={"head": 14, "nimbus": -8, "chest": 3, "hand_f": 14}),
    K(0.56, "in", s={"head": [44, 298], "nimbus": [0, 0], "chest": [4, 96], "tooth": [0, 34], "hand_f": [14, 288], "chips": [0, 92], "arm_n": [4, 8], "mantle": [6, 0]}, b={"head": 56, "nimbus": -22, "chest": 7, "hand_f": 5, "mantle": -2}),
    K(0.66, "out", s={"head": [46, 286], "nimbus": [0, 6], "chest": [4, 92], "tooth": [0, 34], "hand_f": [14, 280], "chips": [0, 98], "arm_n": [4, 7], "mantle": [7, 0]}, b={"head": 60, "nimbus": -25, "chest": 6, "hand_f": 8, "mantle": -3}),
    K(1.0, "in", s={"head": [48, 300], "nimbus": [0, 10], "chest": [4, 98], "tooth": [0, 36], "hand_f": [14, 288], "chips": [0, 106], "arm_n": [4, 8], "mantle": [7, 0]}, b={"head": 63, "nimbus": -27, "chest": 7, "hand_f": 5, "mantle": -3}),
], hold=True, still=1.0)

N = lambda k, h=0, j=0: {"seg_4": 5 * k, "seg_5": 18 * k, "seg_6": 24 * k, "seg_7": 24 * k, "seg_8": 20 * k, "head": h, "jaw": j, "coil_1": -4 * k, "coil_2": -21 * k}
leviathan = {"base": "foe_coil", "death": clip(2.0, [
    K(0.14, "snap", b=N(-0.25, -14, 16)), K(0.3, "io", b=N(-0.1, 6, 22)), K(0.62, "in", b=N(1.0, -34, 14)), K(0.7, "out", b=N(0.95, -30, 20)), K(1.0, "in", b=N(1.0, -36, 14)),
], hold=True, still=1.0)}

if __name__ == "__main__":
    import late
    for k, d in {"thunder_seraph": seraph, "shattered_god": god, "rift_leviathan": leviathan}.items():
        if k in late.by_hand():   # corrected by hand since: by_hand.txt
            continue
        json.dump(d, open(os.path.join(OUT, f"foe_{k}.json"), "w"), indent=1)
        print("wrote", k)
    late.run()
