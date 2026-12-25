#!/usr/bin/env python3
"""Resting heroes in a camp picture, lit by the fire through their OWN shading maps (the _s pictures), by the sums of shaders/rig_lit.gdshader (its scene-light branch). Not a
tint over the painted light: that leaves the side toward the fire dark. It is still a stand-in for the game: no flicker, no measured room light, rest pose only.
    python3 art/party/rest/firelight.py <out.png> <background.png> <rig>:<x>:<y>[:m] ...      x, y: the feet, in the background's px (1600 x 1000 stage); m: mirrored (right of the fire)
    options: --fire 800,500   --power 2.3   --ambient 0.13   --height 80 (light_height)   --soft 0.4 (soft)   --scale 1.064 (stage px a rig px: a standing Bulwark is 430 tall)"""
import json, os, sys
import numpy as np
from PIL import Image

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")) + "/"
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055)
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def flat(key, px=1.5):
    """the rig at rest: colours and maps, both with alpha, on one canvas with a margin; and where the rig's origin lies in it"""
    d = json.load(open(R + f"data/rigs_li/{key}.json"))
    x0 = min(0, *(l["pos"][0] for l in d["layers"])) - 2; y0 = min(0, *(l["pos"][1] for l in d["layers"])) - 2
    x1 = max(l["pos"][0] + l["size"][0] for l in d["layers"]) + 2; y1 = max(l["pos"][1] + l["size"][1] for l in d["layers"]) + 2
    S = (round((x1 - x0) * px), round((y1 - y0) * px)); A, M = Image.new("RGBA", S), Image.new("RGBA", S, (128, 128, 170, 0))
    for l in d["layers"]:
        p = R + f"assets/art/rigs_li/{key}/{l['name']}"
        if not os.path.exists(p + "_s.webp"):
            continue
        z = (max(1, round(l["size"][0] * px)), max(1, round(l["size"][1] * px))); a = Image.open(p + ".webp").convert("RGBA").resize(z, Image.LANCZOS)
        m = Image.open(p + "_s.webp").convert("RGB").resize(z, Image.LANCZOS).convert("RGBA"); m.putalpha(a.getchannel("A")); at = (round((l["pos"][0] - x0) * px), round((l["pos"][1] - y0) * px))
        for c, i in ((A, a), (M, m)):
            t = Image.new("RGBA", S); t.paste(i, at); c.alpha_composite(t)
    return A, M, (x0, y0), d, px


def lit(key, x, y, mirror=False, fire=(800, 500), power=2.3, ambient=0.13, scale=1.064, height=80.0, reach=1000.0, soft=0.4):
    A, M, o, d, px = flat(key); k = scale / px; z = (round(A.width * k), round(A.height * k)); mid = d["canvas"][0] / 2; mid = (d["ink"][0] + d["ink"][2]) / 2 if d.get("ink") else mid
    if mirror:
        A, M = A.transpose(Image.FLIP_LEFT_RIGHT), M.transpose(Image.FLIP_LEFT_RIGHT)
    a = np.asarray(A.resize(z, Image.LANCZOS)).astype(np.float32) / 255; m = np.asarray(M.resize(z, Image.LANCZOS)).astype(np.float32) / 255
    left = x - (mid - o[0]) * scale if not mirror else x - (z[0] - (mid - o[0]) * scale); top = y - (d["ground"] - o[1]) * scale
    X, Y = np.arange(z[0])[None, :] + left, np.arange(z[1])[:, None] + top
    sx, sy, mm = (m[..., 0] - .502) * 2 * (-1 if mirror else 1), (m[..., 1] - .502) * 2, m[..., 2] * 1.5
    dx, dy = fire[0] - X, fire[1] - Y; n = np.sqrt(dx ** 2 + dy ** 2 + height ** 2); lx, ly = dx / n, dy / n; side = np.sqrt(lx ** 2 + ly ** 2)
    dd = np.sqrt(dx ** 2 + (dy * 1.25) ** 2); att = power * np.clip(1 - (dd / reach) ** 4, 0, 1) ** 2 / (1 + (dd / (reach * .3)) ** 2)
    S = np.maximum(1 + (mm + (sx * lx + sy * ly) / np.maximum(side, 1e-4) - 1) * side, .1)
    amb = ambient * np.array([.62, .74, 1.0]) * mm[..., None]; L = (att * S)[..., None] * np.array([1.0, .60, .29]); L = amb + L / (1 + soft * L) * .9
    c = srgb(lin(a[..., :3]) * L * 1.15); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    glow = step(.84, .95, r) * step(.4, .62, r - b) * step(.1, .3, g - b); glow = np.maximum(glow, (1 - step(.25, .6, a[..., 3])) * step(.55, .8, r) * step(.1, .3, r - b))[..., None]
    c = c * (1 - glow) + a[..., :3] * glow
    return Image.fromarray((np.dstack([np.clip(c, 0, 1), a[..., 3]]) * 255 + .5).astype(np.uint8), "RGBA"), (round(left), round(top))


if __name__ == "__main__":
    A, opt = sys.argv[1:], {}
    while any(a.startswith("--") for a in A):
        i = next(i for i, a in enumerate(A) if a.startswith("--")); opt[A[i][2:]] = A[i + 1]; del A[i:i + 2]
    kw = {k: float(v) for k, v in opt.items() if k != "fire"}
    if "fire" in opt:
        kw["fire"] = tuple(float(v) for v in opt["fire"].split(","))
    im = Image.open(A[1]).convert("RGBA")
    for q in A[2:]:
        k, x, y, *m = q.split(":"); i, at = lit(k, float(x), float(y), bool(m), **kw); t = Image.new("RGBA", im.size); t.paste(i, at); im.alpha_composite(t)
    im.convert("RGB").save(A[0])
