#!/usr/bin/env python3
"""How heavy every figure is: data/motions/mass.json, read by MotionPlayer (Cole, 2026-12-30: "every person is a different weight and they
move according to that weight"). The size of the drawn figure as it stands in a fight, times what it is made of. The Duelist is the measure
(0.85). A set timed by hand says its own "mass" and is not listed. Run again when figures change: python3 tools/anim/mass.py [--print]"""
import json, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
RIGS = os.path.join(ROOT, "data", "rigs_li")
ART = os.path.join(ROOT, "assets", "art", "rigs_li")
MADE = [   # what a name says it is made of (the first that fits)
    (0.35, r"wraith|ghost|shroud|moth|wisp|smoke|mist|spirit|fog|shade|choir_of_eyes|silent|bats|cinder_?mote|void_"),
    (0.6, r"seraph|imp\b|_imp|putto|rats|cat|lapdog|roach|crow|raven|gull|starved|hollow|bone|skelet|reed|paper|petal|strewer|fool|weeping|nun|novice|child|orphan"),
    (1.45, r"knight|iron|golem|stone|statue|bell|crucible|copper|brass|anvil|halberdier|cuirass|plate|bronze|slag|barrow_thane|colossus|gargoyle|forge|bull|mammoth|walrus|bear|boar|toad|swollen|glacier"),
    (1.2, r"brute|smith|warden|butcher|miller|hauler|heaver|drowned|bloat|troll|giant|ogre|whale|orca|sergeant|reeve|captain"),
]
HAND = {"duelist": 0.85, "bulwark": 1.9, "alchemist": 0.9, "elementalist": 0.72, "hexweaver": 0.8, "oracle": 0.8, "vessel": 1.1, "billman": 1.2, "pursuivant": 1.25,
        "thrall": 1.6, "barnacle_knight": 2.8, "siren": 1.0}
MAX_RISE = 640.0


def area(key):
    j = json.load(open(os.path.join(RIGS, key + ".json")))
    w, h = (int(round(v)) for v in j["canvas"])
    pad = 80
    can = np.zeros((h + 2 * pad, w + 2 * pad), np.float32)
    for l in j["layers"]:
        if l["bone"] not in j["bones"] or l["bone"] == "root" or re.search(r"cape|cloak|chain|rope|banner|sword|hook|staff|rapier|pole|shadow|smoke|water|pool", l["bone"]):
            continue
        p = os.path.join(ART, key, l["name"] + ".webp")
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert("RGBA").getchannel("A").resize((max(1, round(l["size"][0])), max(1, round(l["size"][1])))) if "size" in l else Image.open(p).convert("RGBA").getchannel("A")
        a = np.asarray(im) > 128
        x, y = int(round(l["pos"][0])) + pad, int(round(l["pos"][1])) + pad
        x0, y0 = max(0, x), max(0, y)
        a = a[y0 - y:, x0 - x:]
        a = a[: can.shape[0] - y0, : can.shape[1] - x0]
        if a.size:
            k = 0.4 if re.search(r"skirt|robe|gown|habit|sleeve", l["bone"]) else 1.0      # cloth is mostly air
            np.maximum(can[y0:y0 + a.shape[0], x0:x0 + a.shape[1]], a * k, out=can[y0:y0 + a.shape[0], x0:x0 + a.shape[1]])
    k = min(1.0, MAX_RISE / max(1.0, float(j["ground"]) - float(j.get("ink", [0, 0])[1])))
    return float(can.sum()) * k * k


def main():
    ref = area("duelist")
    out = {}
    for f in sorted(os.listdir(RIGS)):
        key = f[:-5]
        s = next((m for m, r in MADE if re.search(r, key)), 1.0)
        m = 0.85 * (area(key) / ref) ** 1.1 * s
        m = m if m < 1.0 else m ** 0.72      # the biggest are heavy enough to see well before they are as heavy as they look
        out[key] = HAND.get(key.split("__")[0], round(min(3.4, max(0.35, m)), 2))
    json.dump({"note": "made by tools/anim/mass.py; the Duelist is 0.85", "rigs": out}, open(os.path.join(ROOT, "data", "motions", "mass.json"), "w"), indent=0)
    if "--print" in sys.argv:
        for k, v in sorted(out.items(), key=lambda x: x[1]):
            print(v, k)


main()
