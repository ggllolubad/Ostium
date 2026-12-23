#!/usr/bin/env python3
"""Where a hero's gear lies on the company's sheet and at the forge (2026-12-23): shallow places pressed in the vellum, each with
the thing that belongs there drawn faintly in it, so an empty one says what is missing without a word.
  assets/art/ui/gear/well.png                          a filled place (the item's own icon is laid on it), 56 stage px at 3x
  assets/art/ui/gear/well_weapon|armor|trinket.png     an empty one, with a sword, a coat of plates or a cord of teeth ghosted in
  assets/art/ui/gear/rune_hole.png                     a socket cut for a rune: an upright tablet's bed, 20 x 26 stage px at 4x
Run: python3 tools/art/ui/gear_wells.py"""
import os, sys
import numpy as np, cv2
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import seals as Q
from seals import hexc, ss, blur, fbm, put, INK
from PIL import Image
ART = os.path.join(H, "..", "..", "..", "assets", "art"); OUT = os.path.join(ART, "ui", "gear"); os.makedirs(OUT, exist_ok=True); Q.OUT = OUT

def bed(W, H_, r, seed, depth, base, edge=2.4):
    """a recess with its walls: distance in from the rim, colour, coverage"""
    y, x = np.mgrid[0:H_, 0:W].astype(np.float32); n = fbm(H_, W, 40, seed) - .5; m = 9.
    qx, qy = np.abs(x - W / 2) - (W / 2 - m - r), np.abs(y - H_ / 2) - (H_ / 2 - m - r); d = r - (np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0)) + n * 5
    a = ss(-.8, .8, d); g = fbm(H_, W, 60, seed + 1) - .5; f = fbm(H_, W, 5, seed + 2, 2) - .5
    c = np.ones((H_, W, 1), np.float32) * hexc(base) * (1 + .16 * g + .05 * f)[..., None]
    nx, ny = (x - W / 2) / (W / 2), (y - H_ / 2) / (H_ / 2); tl = np.clip((-nx - ny) * .5 + .25, 0, 1)   # the wall that stands against the light throws its shade in
    wall = np.exp(-(np.clip(d, 0, 99) / depth) ** 2); c = c * (1 - (.52 * wall * tl)[..., None]); c = c + (hexc("fff3d6") - c) * (.34 * wall * (1 - tl) * ss(1, 5, d))[..., None]
    w = edge * (.65 + .7 * (fbm(H_, W, 70, seed + 4))) * (1 + .5 * tl); ln = (1 - ss(w - .8, w + .8, np.abs(d - 1.5))) * a; c = c * (1 - .84 * ln[..., None]) + INK * .84 * ln[..., None]
    lip = np.exp(-((d + 3.5) / 2.2) ** 2) * np.clip((nx + ny) * .6, 0, 1); im = np.zeros((H_, W, 4), np.float32); put(im, hexc("fff6e0"), lip * .55); put(im, c, a); return im, d

def ghost(im, d, icon, size, turn=0, k=1.):
    """the icon's own drawing gone back to a faint pen outline"""
    H_, W = d.shape; i = Image.open(os.path.join(ART, "icons", icon + ".png")).convert("RGBA").rotate(turn, Image.BICUBIC); A = np.asarray(i.getchannel("A")).astype(np.float32) / 255; hard = (A > .72); ys, xs = np.nonzero(hard); i = i.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    s = size / max(i.size); i = i.resize((round(i.width * s), round(i.height * s)), Image.LANCZOS); b = Image.new("RGBA", (W, H_), (0, 0, 0, 0)); b.paste(i, ((W - i.width) // 2, (H_ - i.height) // 2)); p = np.asarray(b).astype(np.float32) / 255; a = ss(.60, .85, p[..., 3])
    lum = p[..., :3] @ np.float32([.3, .59, .11]); inner = ss(.20, .07, lum) * a; rim = np.clip(a - cv2.erode(a, np.ones((5, 5))), 0, 1); wash = a * .20 * (1 - .5 * lum)
    brk = .55 + .6 * fbm(H_, W, 26, 77); put(im, hexc("5a3d22"), wash * k * (im[..., 3] > .5)); put(im, hexc("4a3018"), np.clip(np.maximum(rim * 1.0, inner * .55), 0, 1) * brk * .85 * k * (im[..., 3] > .5))

if __name__ == "__main__":
    N = 168 * 2
    for n, ic, sz, t in (("well", None, 0, 0), ("well_weapon", "w_notched_rapier", 236, 0), ("well_armor", "a_brigandine", 216, 0), ("well_trinket", "t_tooth_charm", 206, 0)):
        im, d = bed(N, N, 34, 5, 15, "dccba0" if ic else "e2d2a8", 3.4)
        if ic: ghost(im, d, ic, sz, t)
        Q.save(im, n + ".png", (168, 168))
    im, d = bed(160, 208, 40, 9, 20, "6b5a42", 5.); Q.save(im, "rune_hole.png", (80, 104))
