"""Imports the abbey keepers' Living Ink rigs (art/party/out/rig/worlds/keepers_yard_*) into the game, for the keepers
drawn live in the yard and in their rooms (Cole, 2026-12-06: the keepers animated). Stored at full rig resolution
(RS 1.0, not the battle's 0.6): the rooms show them at up to 2x on a 2560 x 1440 screen.
    python3 tools/art/import_keepers.py      -> data/rigs_li/ky_<name>.json, assets/art/rigs_li/ky_<name>/
"""
import os, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_living_ink as L

L.RS = 1.0
SRC = os.path.join(L.ROOT, "art", "party", "out", "rig", "worlds")
for d in sorted(glob.glob(os.path.join(SRC, "keepers_yard_*"))):
    name = os.path.basename(d)[len("keepers_yard_"):]
    if name.startswith("traveller") or not os.path.exists(os.path.join(d, "rig.json")):
        continue
    L.import_rig("ky_" + name, d)
    print("imported ky_" + name)
