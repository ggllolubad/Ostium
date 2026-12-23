#!/usr/bin/env python3
"""The sets that must win over what the generators write: every tools/anim/pose_fixes_*.py is run again. foe_motions.py, ruler_motions.py and
sky_motions.py call this when they are done, so a later run of any of them never undoes a figure's own corrections (2026-12-23)."""
import glob, os, subprocess, sys


def by_hand():
    """sets corrected by hand since a generator first wrote them (by_hand.txt): the generators leave these files alone. A set not there yet is
    written once all the same, so a lost file comes back."""
    here = os.path.dirname(os.path.abspath(__file__))
    names = {n for l in open(os.path.join(here, "by_hand.txt"), encoding="utf-8") for n in l.split("#")[0].split()}
    return {n for n in names if os.path.exists(os.path.join(here, "..", "..", "data", "motions", f"foe_{n}.json"))}


def run():
    here = os.path.dirname(os.path.abspath(__file__))
    for f in sorted(glob.glob(os.path.join(here, "pose_fixes_*.py"))):
        subprocess.run([sys.executable, f], cwd=here, check=True)


if __name__ == "__main__":
    run()
