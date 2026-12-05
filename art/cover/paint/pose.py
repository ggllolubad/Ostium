"""Poses the game's rigs for store art, from the game's own motion keys (Cole, 2026-12-05: the cover's figures were
pasted in flat at rest; they should be caught mid-action).

Layers come from rig_hi.js (the vector rigs drawn at a device scale); the pose is a key of a clip in
data/motions/<hero|foe>_<key>.json (angles in degrees, clockwise positive; "s" bone shifts and "lean" in game px,
as scripts/motion.gd plays them), plus any extra angles. Bones rotate about their pivots and carry their children,
like the game's Skeleton2D.
"""
import json, math, os
from PIL import Image

GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")


def motion_key(file, clip, i=None, t=None, amp=1.0):
    """A key of a clip: by index, or the one nearest time t; angles and shifts scaled by amp."""
    J = json.load(open(os.path.join(GAME, "data", "motions", file + ".json")))
    c = J[clip]
    if isinstance(c, list):
        c = c[0]
    ks = c["keys"]
    k = ks[i] if i is not None else min(ks, key=lambda q: abs(q["t"] - t))
    return {"b": {n: v * amp for n, v in k.get("b", {}).items()}, "s": {n: [v[0] * amp, v[1] * amp] for n, v in k.get("s", {}).items()},
            "lean": k.get("lean", 0) * amp}


def pose(rig_dir, key=None, extra=None, game_scale=0.6, skip=()):
    """Returns (RGBA image of the posed figure at the rig's device scale, ground point (x, y) in that image)."""
    rig = json.load(open(os.path.join(rig_dir, "rig.json")))
    B, sf = rig["bones"], rig.get("sf", 1)
    k = key or {"b": {}, "s": {}, "lean": 0}
    rot = dict(k.get("b", {}))
    for n, v in (extra or {}).items():
        rot[n] = rot.get(n, 0) + v
    shift = {n: (v[0] / game_scale * sf, v[1] / game_scale * sf) for n, v in k.get("s", {}).items()}

    def chain(b):
        c = []
        while b and b in B:
            c.append(b)
            b = B[b]["parent"]
        return c[::-1]

    def xf(b):
        ops = [((B[x]["pivot"][0] * sf, B[x]["pivot"][1] * sf), math.radians(rot.get(x, 0)), shift.get(x, (0, 0))) for x in chain(b)]

        def f(p):
            x, y = p
            for (px, py), a, (sx, sy) in reversed(ops):
                dx, dy = x - px, y - py
                x, y = px + dx * math.cos(a) - dy * math.sin(a) + sx, py + dx * math.sin(a) + dy * math.cos(a) + sy
            return x, y
        return f, sum(a for _, a, _ in ops)

    W, H = rig["canvas"]
    W, H = int(W * sf), int(H * sf)
    pad = int(max(W, H) * 0.35)
    cv = Image.new("RGBA", (W + 2 * pad, H + 2 * pad), (0, 0, 0, 0))
    for L in rig["layers"]:
        if L["bone"] in skip:
            continue
        im = Image.open(os.path.join(rig_dir, L["name"] + ".png")).convert("RGBA")
        big = Image.new("RGBA", cv.size, (0, 0, 0, 0))
        big.paste(im, (pad, pad))
        b = L["bone"]
        if b == "root" or b not in B:
            cv.alpha_composite(big)
            continue
        f, total = xf(b)
        piv = (B[b]["pivot"][0] * sf, B[b]["pivot"][1] * sf)
        npv = f(piv)
        if abs(total) < 1e-6 and abs(npv[0] - piv[0]) < 1e-3 and abs(npv[1] - piv[1]) < 1e-3:
            cv.alpha_composite(big)
            continue
        r = big.rotate(-math.degrees(total), resample=Image.BICUBIC, center=(piv[0] + pad, piv[1] + pad), translate=(npv[0] - piv[0], npv[1] - piv[1]))
        cv.alpha_composite(r)
    gx, gy = W / 2 + pad, (rig.get("ground") or rig["canvas"][1]) * sf + pad
    lean = k.get("lean", 0) + (extra or {}).get("_lean", 0)
    if lean:
        cv = cv.rotate(-lean, resample=Image.BICUBIC, center=(gx, gy))
    bb = cv.getbbox()
    cv = cv.crop(bb)
    # the anchor: the ground's x, and the figure's own lowest ink (a rig's ground line can sit well below its feet)
    return cv, (gx - bb[0], min(gy, bb[3]) - bb[1])
