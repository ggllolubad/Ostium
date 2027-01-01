#!/usr/bin/env python3
"""The Crucible's ladle as a piece of its own (2026-12-31). The painter hung it over the pot's lip and drew both on one layer, so it could only sway with the pot. Nothing lies behind it but a hand's breadth of
the lip under its hook, which is painted in from the lip on both sides. Run once after the rig is built again: python3 tools/art/cut_ladle.py"""
import json, os
import cv2
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
ART, RIG = os.path.join(ROOT, "assets/art/rigs_li/crucible"), os.path.join(ROOT, "data/rigs_li/crucible.json")
j = json.load(open(RIG))
if "ladle" in j["bones"]:
    raise SystemExit("already cut")
pot = next(l for l in j["layers"] if l["name"] == "04_pot")
a = np.array(Image.open(f"{ART}/04_pot.webp").convert("RGBA"))
n = np.array(Image.open(f"{ART}/04_pot_s.webp").convert("RGB"))
H, W = a.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
rod = (xx >= 50) & (xx <= 87) & (yy >= 96) & (yy <= 530)
bowl = (yy > 505) & (xx < 152) & (yy < 760)
r = np.hypot(xx - 101, yy - 112)
arc = (r < 52) & (yy < 112) & ~((r < 21) & (yy > 92))
prong = (xx >= 111) & (xx <= 147) & (yy >= 96) & (yy <= 161) & ~((yy > 146) & (np.hypot(xx - 133, yy - 144) > 17))
L = rod | bowl | arc | prong
lad, ln = a.copy(), n.copy()
lad[~L] = 0
# of the lip's own stones and ink nothing may come along: inside the hook only the grey iron and the line round it
rgb = a[..., :3].astype(int)
grey = (np.abs(rgb[..., 0] - rgb[..., 2]) < 26) & (rgb.sum(-1) > 120)
iron = cv2.dilate((grey & L & (a[..., 3] > 60)).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))) > 0
brown = (rgb[..., 0] - rgb[..., 2] > 16) & (rgb.sum(-1) > 150)      # the lip's own stone
iron &= ~(cv2.dilate(brown.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
over = (yy < 200)
lad[over & ~iron] = 0
# the lip again, where the hook lay on it
lip = np.zeros((H, W), np.uint8)
cv2.fillPoly(lip, [np.array([(86, 196), (80, 170), (80, 140), (86, 116), (100, 96), (122, 80), (150, 72), (176, 70), (176, 200)])], 1)
hole = (lad[..., 3] > 0) & over
fill = (hole & (lip > 0)).astype(np.uint8)
src = a[..., :3].copy()
near = cv2.dilate(fill, np.ones((5, 5), np.uint8))
src2 = cv2.inpaint(cv2.cvtColor(src, cv2.COLOR_RGB2BGR), near, 7, cv2.INPAINT_TELEA)[..., ::-1]
n2 = cv2.inpaint(n[..., ::-1].copy(), cv2.dilate(hole.astype(np.uint8), np.ones((5, 5), np.uint8)), 7, cv2.INPAINT_TELEA)[..., ::-1]
b, bn = a.copy(), n.copy()
b[lad[..., 3] > 0] = 0
b[near > 0, :3] = src2[near > 0]
b[fill > 0, 3] = 255
b[(cv2.dilate((lad[..., 3] > 0).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0) & (lip == 0) & (xx < 104), 3] = 0      # the last of its outline
edge = np.zeros((H, W), np.uint8)
cv2.polylines(edge, [np.array([(84, 196), (80, 170), (80, 140), (86, 116), (100, 96), (122, 80), (150, 73), (168, 71)])], False, 255, 8, cv2.LINE_AA)
e = (edge / 255.0)[..., None] * (cv2.dilate(hole.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)[..., None]
b[..., :3] = (b[..., :3] * (1 - e) + np.array([34, 27, 20]) * e).astype(np.uint8)
b[..., 3] = np.maximum(b[..., 3], (e[..., 0] * 255).astype(np.uint8))
bn[over] = n2[over]
ys, xs = np.nonzero(lad[..., 3])
x0, x1, y0, y1 = max(0, xs.min() - 2), xs.max() + 3, max(0, ys.min() - 2), ys.max() + 3
Image.fromarray(b).save(f"{ART}/04_pot.webp", lossless=True)
Image.fromarray(bn).save(f"{ART}/04_pot_s.webp", quality=92)
Image.fromarray(lad[y0:y1, x0:x1]).save(f"{ART}/47_ladle.webp", lossless=True)
Image.fromarray(n[y0:y1, x0:x1]).save(f"{ART}/47_ladle_s.webp", quality=92)
k = j["px"]
at = lambda x, y: [float(round(pot["pos"][0] + x / k, 2)), float(round(pot["pos"][1] + y / k, 2))]
j["bones"]["ladle"] = {"parent": "pot", "pivot": at(101, 90)}
j["layers"].append({"name": "47_ladle", "bone": "ladle", "z": 4.5, "pos": at(x0, y0), "size": [float(round((x1 - x0) / k, 2)), float(round((y1 - y0) / k, 2))]})
open(RIG, "w").write(json.dumps(j, indent=0))
print("ladle", j["bones"]["ladle"], j["layers"][-1])
