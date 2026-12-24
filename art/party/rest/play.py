#!/usr/bin/env python3
"""play.py out.jpg id ... [--crop x0,y0,x1,y1 in the drawing's units] [--clip idle|gesture] [--scale 1]: a resting hero's own motion at each of its keys, side by side, without Godot (a few seconds).
What to look for: a hand sliding off what it holds, a tip leaving the ground, a seam opening at an elbow. The first picture is the pose at rest."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")) + "/"
A = sys.argv[1:]
def opt(n, d):
    if n in A:
        i = A.index(n); v = A[i + 1]; del A[i:i + 2]; return v
    return d
crop, clip, S = opt("--crop", None), opt("--clip", "gesture"), float(opt("--scale", "1"))
out, rows = A[0], []
def mat(piv, deg, sh):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a); x, y = piv
    return np.array([[c, -s, x - c * x + s * y + sh[0]], [s, c, y - s * x - c * y + sh[1]], [0, 0, 1]])
for k in A[1:]:
    d = json.load(open(R + f"data/rigs_li/rest_{k}.json")); m = json.load(open(R + f"data/motions/rest_{k}.json"))[clip]; B = d["bones"]
    B = {b["name"]: b for b in B} if isinstance(B, list) else B
    K = [{}] + m["keys"][1 if clip == "gesture" else 1:]; cur, sh, F = {}, {}, []
    px = d["px"]; W, H = d["canvas"]; L = [(l, Image.open(R + f"assets/art/rigs_li/rest_{k}/{l['name']}.webp").convert("RGBA")) for l in sorted(d["layers"], key=lambda l: l["z"])]
    for q in K:
        cur.update(q.get("b", {})); sh.update(q.get("s", {})); im = Image.new("RGBA", (int(W * px * S), int(H * px * S)), (112, 111, 108, 255)); memo = {}
        def world(b):
            if b not in B or b is None: return np.eye(3)
            if b not in memo: memo[b] = world(B[b].get("parent")) @ mat(B[b]["pivot"], cur.get(b, 0), sh.get(b, (0, 0)))
            return memo[b]
        for l, i in L:
            s = l["size"][0] / i.width; M = np.diag([px * S, px * S, 1]) @ world(l["bone"]) @ np.array([[s, 0, l["pos"][0]], [0, l["size"][1] / i.height, l["pos"][1]], [0, 0, 1]])
            im.alpha_composite(i.transform(im.size, Image.AFFINE, np.linalg.inv(M)[:2].ravel(), Image.BILINEAR))
        f = 0.6 * px * S; c = [float(v) * f for v in crop.split(",")] if crop else [0, 0, *im.size]; im = im.convert("RGB").crop(tuple(int(v) for v in c)); ImageDraw.Draw(im).text((4, 2), f"{k} {q.get('t', 'rest')}", fill=(255, 255, 255)); F.append(im)
    r = Image.new("RGB", (sum(i.width + 3 for i in F), F[0].height + 3)); x = 0
    for i in F: r.paste(i, (x, 0)); x += i.width + 3
    rows.append(r)
s = Image.new("RGB", (max(r.width for r in rows), sum(r.height for r in rows))); y = 0
for r in rows: s.paste(r, (0, y)); y += r.height
s.save(out, quality=88); print(out, s.size)
