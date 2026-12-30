#!/usr/bin/env python3
"""The ring of light round the wandering merchant while he is pointed at (scripts/merchant_table.gd), as every keeper of the abbey has one:
the same line and the same fall of light as assets/art/hub/tables/<shop>/room/hover/keeper_outline.png, round his own picture (man/fig.webp).
Writes man/ring.webp, and prints his outline as a polygon (stage px) for "him" in data/merchant_table.json.   python3 tools/art/merchant/ring.py
"""
import json
import numpy as np
from PIL import Image
from scipy import ndimage as nd

D = "assets/art/merchant/man/"
K = 2                                   # px of the picture per stage px
FALL = [255, 178, 98, 70, 55, 40, 27, 18, 11, 6, 3, 1, 0]   # light at 0, 1, 2 ... stage px from the line, measured on the keepers' rings
HALF = 2.0                              # half the line's width

rect = json.load(open(D + "fig.json"))["rect"]
w, h = int(rect[2] * K), int(rect[3] * K)
a = np.array(Image.open(D + "fig.webp").getchannel("A").resize((w, h), Image.LANCZOS)) > 110
a = nd.binary_fill_holes(nd.binary_closing(a, iterations=5 * K))
lab, n = nd.label(a)
a = lab == 1 + np.argmax(nd.sum(a, lab, range(1, n + 1)))
a = nd.gaussian_filter(a.astype(float), 1.6 * K) > 0.5          # no nicks: a line drawn by hand
edge = nd.distance_transform_edt(a) + nd.distance_transform_edt(~a) - 0.5
d = np.maximum(edge / K - HALF, 0.0)
al = np.interp(d, range(len(FALL)), FALL)
out = np.zeros((h, w, 4), np.uint8)
out[..., :3] = (255, 236, 200)
out[..., 3] = al
Image.fromarray(out, "RGBA").save(D + "ring.webp", lossless=True)

# his outline for the pointer: for every 24 px down, how far he reaches to either side
ys = np.where(a.any(1))[0]
L, R = [], []
for y in np.linspace(ys[0], ys[-1], 26).astype(int):
    xs = np.where(a[max(0, y - 6):y + 7].any(0))[0]
    L.append([round(rect[0] + xs[0] / K), round(rect[1] + y / K)])
    R.append([round(rect[0] + xs[-1] / K), round(rect[1] + y / K)])
print(json.dumps(R + L[::-1]))
