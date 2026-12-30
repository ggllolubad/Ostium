#!/usr/bin/env python3
"""How far each joint of a figure is turned by its motions, for whoever draws or models it: what lies under a part that swings this far will be seen.
  python3 tools/anim/ranges.py bulwark duelist ...      degrees from the drawn pose, + clockwise on screen, the clip that goes furthest in brackets"""
import json, os, sys
D = os.path.join(os.path.dirname(__file__), "..", "..", "data", "motions")


def load(n):
    d = json.load(open(os.path.join(D, n + ".json")))
    if "base" in d:
        d = dict(load(d["base"]), **d)
    return d


for key in sys.argv[1:]:
    n = "hero_" + key if os.path.exists(os.path.join(D, "hero_" + key + ".json")) else "foe_" + key
    lo, hi = {}, {}
    for c, v in load(n).items():
        if isinstance(v, dict) and "keys" in v:
            for k in v["keys"]:
                for b, a in k.get("b", {}).items():
                    a = (a + 180) % 360 - 180
                    if a < lo.get(b, (0, ""))[0]: lo[b] = (a, c)
                    if a > hi.get(b, (0, ""))[0]: hi[b] = (a, c)
    print("\n" + key)
    for b in sorted(set(lo) | set(hi), key=lambda b: hi.get(b, (0,))[0] - lo.get(b, (0,))[0], reverse=True):
        a, z = lo.get(b, (0, "-")), hi.get(b, (0, "-"))
        print(f"  {b:14s} {a[0]:6.0f} [{a[1]}]  to {z[0]:5.0f} [{z[1]}]")
