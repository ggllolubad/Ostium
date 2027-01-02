#!/usr/bin/env python3
"""One of the Drowned King's own people in his fist (Gorge on the Court, 2027-01-01): the Drowned Bosun, limp, without his axe and pipe, drawn by pose.py at half his size and kept in two halves (the King
bites twice). On a bone of their own under the near hand; at rest they lie deep under the floor, where "burrows" cuts them off. Running it again writes the same.
  python3 tools/anim/court_piece.py      then: godot --headless --path . --import, and add captive_*.webp and their .import by name"""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pose
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
WHO, KEY, SIZE, DEEP = "drowned_bosun", "drowned_king", 0.84, 900.0
LIMP = dict(head=24, upperarm_n=20, forearm_n=-138, hand_n=-20, upperarm_f=-26, forearm_f=-14, hand_f=10, thigh_n=7, shin_n=14, thigh_f=-6, shin_f=10)
d = os.path.join(R, "assets", "art", "rigs_li", KEY)
j = json.load(open(os.path.join(R, "data", "rigs_li", KEY + ".json")))
l0 = next(l for l in j["layers"] if l["name"] == "21_hand_n")
px = Image.open(os.path.join(d, "21_hand_n.webp")).width / l0["size"][0]      # px of the King's pictures to a unit
f = pose.Fig(WHO, SIZE * px)
drop = [l["name"] for l in f.j["layers"] if any(w in l["name"] or w in l["bone"] for w in ("axe", "pipe", "whistle", "call_chain", "shadow", "root"))]
P = f.pose(pose.load_set("foe_" + WHO) if os.path.exists(os.path.join(R, "data", "motions", "foe_" + WHO + ".json")) else {}, [], -1)
P["b"].update({b: float(v) for b, v in LIMP.items() if b in f.B})
W, H = f.j["canvas"]; box = (-60, 30, W + 60, f.j["ground"] + 6)
def shot(fig):
    a, b = fig.draw(P, box, {}, drop, bg=(0, 0, 0)).astype(float), fig.draw(P, box, {}, drop, bg=(255, 255, 255)).astype(float)
    al = 1 - (b - a).mean(axis=2) / 255; return np.dstack([np.clip(a / np.maximum(al, 1e-3)[..., None], 0, 255), al * 255]).astype(np.uint8)
main = shot(f)
for n in f.pic:      # the same figure with the pictures that carry its light
    p = os.path.join(R, "assets", "art", "rigs_li", WHO, n + "_s.webp")
    if os.path.exists(p):
        a = f.pic[n][..., 3:]; s = np.asarray(Image.open(p).convert("RGB").resize((a.shape[1], a.shape[0]), Image.LANCZOS)).astype(np.float32) / 255; f.pic[n] = np.dstack([s * a, a])
side = shot(f)
ys, xs = np.where(main[..., 3] > 8); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
main, side = main[y0:y1, x0:x1], side[y0:y1, x0:x1]; h, w = main.shape[:2]; waist = int(h * 0.47)
rng = np.random.default_rng(3); rag = np.interp(np.arange(w), np.arange(0, w + 9, 9), waist + rng.integers(-9, 10, len(np.arange(0, w + 9, 9)))); rag = np.clip(rag, waist - 9, waist + 9); yy = np.arange(h)[:, None]
at = [297.0, 560.0]      # where his fist shuts
j["bones"]["captive"] = {"pivot": [at[0], at[1] + DEEP], "parent": "hand_n"}
j["layers"] = [l for l in j["layers"] if not l["name"].startswith("captive_")]
for name, keep in (("captive_top", yy < rag + 2), ("captive_low", yy >= rag)):
    m, s = main.copy(), side.copy(); m[..., 3] = np.where(keep, m[..., 3], 0)
    Image.fromarray(m).save(os.path.join(d, name + ".webp"), lossless=True, exact=True); Image.fromarray(s[..., :3]).save(os.path.join(d, name + "_s.webp"), lossless=True)
    j["layers"].append(dict(l0, name=name, bone="captive", z=20.6, pos=[round(at[0] - w / px / 2, 2), round(at[1] + DEEP - h / px * 0.47, 2)], size=[round(w / px, 2), round(h / px, 2)]))
p = os.path.join(R, "data", "rigs_li", KEY + ".json"); old = open(p).read(); open(p, "w").write(json.dumps(j, indent=0) + ("\n" if old.endswith("\n") else ""))
print(KEY, "captive", (w, h), round(w / px), round(h / px), "left out:", drop)
