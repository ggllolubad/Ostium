#!/usr/bin/env python3
"""The middle line of a drawn rope, chain, rein or trace, from one end to the other (2027-01-01), for a set's "strands": the game cuts the drawing along it into short pieces, each of which is only moved and
turned whole (no drawing is bent), and hangs them between two points by gravity (scripts/strand.gd). Used by the generators:  from strand import line
  python3 tools/anim/strand.py familiar 01_tether 136 240        prints the line from the end nearest to that place"""
import json, os, sys
from collections import deque
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")


def line(key, layer, start, step=7.0, pitch=None):
    """rig px, `step` apart (a chain: `pitch`, one link to the next)"""
    j = json.load(open(os.path.join(R, "data", "rigs_li", key + ".json"))); l = next(q for q in j["layers"] if q["name"] == layer)
    im = Image.open(os.path.join(R, "assets", "art", "rigs_li", key, layer + ".webp")).convert("RGBA"); a = np.asarray(im)[..., 3] > 60
    sc = im.width / l["size"][0]; h, w = a.shape
    import cv2
    a = cv2.morphologyEx(a.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0      # the holes of links
    ys, xs = np.where(a); sx, sy = (start[0] - l["pos"][0]) * sc, (start[1] - l["pos"][1]) * sc
    i = int(np.argmin((xs - sx) ** 2 + (ys - sy) ** 2))
    def flood(s):
        D = np.full((h, w), -1.0); D[s] = 0; q = deque([s])
        while q:
            y, x = q.popleft()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    v, u = y + dy, x + dx
                    if 0 <= v < h and 0 <= u < w and a[v, u] and D[v, u] < 0: D[v, u] = D[y, x] + (1.0 if not (dx and dy) else 1.414); q.append((v, u))
        return D
    D = flood((ys[i], xs[i])); far = np.unravel_index(int(np.argmax(D)), D.shape); E = flood((int(far[0]), int(far[1]))); D = np.where(D >= 0, E.max() - E, -1)
    st = (pitch or step) * sc; n = max(2, int(round(D.max() / st))); pts = []
    for k in range(n + 1):
        m = (D >= 0) & (np.abs(D - D.max() * k / n) <= max(1.5, st * 0.12)); yy, xx = np.where(m)
        if len(yy): pts.append((xx.mean() / sc + l["pos"][0], yy.mean() / sc + l["pos"][1]))
    if (pts[0][0] - start[0]) ** 2 + (pts[0][1] - start[1]) ** 2 > (pts[-1][0] - start[0]) ** 2 + (pts[-1][1] - start[1]) ** 2: pts.reverse()
    return [[round(float(x), 1), round(float(y), 1)] for x, y in pts]


if __name__ == "__main__": print(line(sys.argv[1], sys.argv[2], (float(sys.argv[3]), float(sys.argv[4]))))
