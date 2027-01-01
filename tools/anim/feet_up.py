"""Which way a leg of one piece turns to lift its foot, and how far for so many px: measured on the drawing. feet_up(key) -> {leg: f(px) -> degrees}; + is against the clock (the figure faces left).
   python3 tools/anim/feet_up.py foe 14"""
import json, math, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")


def feet_up(key):
    j = json.load(open(os.path.join(ROOT, "data/rigs_li", key + ".json"))); B = j["bones"]; pts = {}
    for L in j["layers"]:
        b = L["bone"]; f = os.path.join(ROOT, "assets/art/rigs_li", key, L["name"] + ".webp")
        if not b.startswith("leg") or any(v["parent"] == b for v in B.values()) or not os.path.exists(f): continue
        im = np.asarray(Image.open(f).convert("RGBA"))[::3, ::3, 3]; y, x = np.nonzero(im > 120)
        if len(y): pts.setdefault(b, []).append(np.stack([L["pos"][0] + (x + .5) / im.shape[1] * L["size"][0], L["pos"][1] + (y + .5) / im.shape[0] * L["size"][1]], 1))
    out = {}
    for b in pts:
        q = np.concatenate(pts[b]) - np.array(B[b]["pivot"])
        low = lambda a: float((q[:, 0] * math.sin(math.radians(-a)) + q[:, 1] * math.cos(math.radians(-a))).max() - q[:, 1].max())
        best = {a: -low(a) for a in range(-40, 41)}
        out[b] = lambda px, best=best: min((a for a in best if best[a] >= px), key=abs, default=max(best, key=best.get))
    return out


if __name__ == "__main__":
    print({b: f(float(sys.argv[2])) for b, f in feet_up(sys.argv[1]).items()})
