#!/usr/bin/env python3
"""Small pictures for the interface's gestures (scripts/ui_feel.gd, 2026-12-23), in the game's ink hand: height fields under
one light from the upper left, stepped tones, an ink line heavier on the shadow side, pen strokes in the dark.
  assets/art/ui/feel/coin.png     a struck gold coin turning: 8 frames of 72 px in a row (shown at half)
  assets/art/ui/feel/wafer.png    the same turn for the order's lead ostia (its face is assets/art/ui/shop/wafer.png)
  assets/art/ui/feel/puff.png     four wisps of dust, 128 px each
  assets/art/ui/feel/seal_l.png, seal_r.png          the order's seal broken across (halves of ui/seal_door.png)
Run: python3 tools/art/ui/feel.py   (after seals.py and strips.py: it reads their pictures)
"""
import os
import numpy as np, cv2
import seals as S
from seals import ss, blur, fbm, light, steps, tone, strokes, put, hexc, INK, L
UI = os.path.normpath(S.OUT); OUT = os.path.join(UI, "feel"); os.makedirs(OUT, exist_ok=True)

def rd(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    return np.dstack([a[..., 2::-1], a[..., 3]])

def save(im, name, size=None):
    pm = np.clip(im, 0, 1).astype(np.float32); pm = np.dstack([pm[..., :3] * pm[..., 3:], pm[..., 3]])
    if size: pm = cv2.resize(pm, size, interpolation=cv2.INTER_AREA)
    c = pm[..., :3] / np.maximum(pm[..., 3:], 1e-4)
    u = (np.clip(np.dstack([c[..., ::-1], pm[..., 3]]), 0, 1) * 255 + .5).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, name), u, [cv2.IMWRITE_PNG_COMPRESSION, 9]); print("wrote", name, u.shape)

# ------------------------------------------------------------------ coins
def gold_face(n=400):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); u = (x - n / 2) / (n / 2); v = (y - n / 2) / (n / 2)
    a = np.arctan2(v, u); w = 1 + .025 * np.sin(3 * a + 1) + .018 * np.sin(7 * a + 2.4)   # hammered, not milled
    r = np.hypot(u, v) / (w * .95)
    h = .10 * ss(.99, .90, r) - .055 * ss(.86, .80, r)
    m = np.zeros((n, n), np.float32)
    for (x0, y0, x1, y1) in [(-.09, -.60, .09, .58), (-.46, -.22, .46, -.04)]:   # a cross, its arms splayed
        m = np.maximum(m, ss(.03, 0, np.maximum(np.maximum(x0 - u, u - x1), np.maximum(y0 - v, v - y1))))
    for i in range(28):   # beads round it
        t = i / 28 * 2 * np.pi; m = np.maximum(m, .8 * ss(.045, .02, np.hypot(u - .72 * np.cos(t), v - .72 * np.sin(t))))
    h += .075 * blur(m, 3.5) + .008 * (fbm(n, n, 90, 5, 2) - .5)
    nn = light(blur(h, 1.6), n * .042); d = (nn @ L); t = steps(d, [.32, .5, .66, .84], .05)
    c = tone(t, [hexc("3b2409"), hexc("6e4a16"), hexc("a5792c"), hexc("cfa650"), hexc("efd693")])
    c *= (1 - .55 * strokes((n, n), np.ones((n, n)), ss(.62, .2, d), 9, 52, 3, 2.4))[..., None]
    edge = ss(.95, .985, r) + .6 * ss(.012, 0, np.abs(r - .83)); c = c * (1 - np.clip(edge, 0, 1)[..., None]) + INK * np.clip(edge, 0, 1)[..., None]
    return np.dstack([c, ss(1.0, .985, r)])

def turning(face, rim, name, F=8, px=72, k=4):
    N = px * k; out = np.zeros((N, N * F, 4), np.float32); n = face.shape[0]
    y, x = np.mgrid[0:N, 0:N].astype(np.float32); R = N * .44; T = N * .085
    for f in range(F):
        a = np.pi * f / F; c, s = np.cos(a), np.sin(a); cx = N / 2; dst = np.zeros((N, N, 4), np.float32)
        ax = max(abs(c), .02)
        for side in (np.linspace(-1, 1, 13)):          # the rim: the disc's outline swept through its thickness
            ox = side * T * s / 2; r = np.hypot((x - cx - ox) / (ax * R), (y - N / 2) / R)
            sh = .55 + .35 * (1 if side < 0 else .6); put(dst, np.broadcast_to(rim * sh, (N, N, 3)), ss(1.02, .99, r))
        ox = T * s / 2 * (1 if c >= 0 else -1); mu = ((x - cx - ox) / (ax * R) * (1 if c >= 0 else -1) * .5 + .5) * n; mv = ((y - N / 2) / R * .5 + .5) * n
        fc = cv2.remap(face, mu.astype(np.float32), mv.astype(np.float32), cv2.INTER_AREA, borderValue=0)
        lit = .72 + .42 * max(0, np.cos(a - .5)) if c >= 0 else .72 + .3 * abs(np.cos(a + .3))
        if abs(c) > .06: put(dst, np.clip(fc[..., :3] * lit, 0, 1), fc[..., 3])
        al = dst[..., 3]; line = np.clip(cv2.dilate(al, np.ones((5, 5))) - al, 0, 1); und = np.zeros_like(dst); put(und, np.broadcast_to(INK, (N, N, 3)), np.maximum(line, al)); put(und, dst[..., :3], al)
        out[:, f * N:(f + 1) * N] = und
    save(out, name, (px * F, px))

# ------------------------------------------------------------------ dust, and the seal broken
def puffs():
    N = 256; out = np.zeros((N, N * 4, 4), np.float32); y, x = np.mgrid[0:N, 0:N].astype(np.float32)
    for f in range(4):
        r = np.random.default_rng(70 + f); h = np.zeros((N, N), np.float32)
        for i in range(16):
            t = r.random() * 6.28; q = 58 * r.random() ** .6; R = 26 + 30 * r.random(); d = np.hypot(x - 128 - q * np.cos(t), (y - 132 - q * .72 * np.sin(t)) * 1.1) / R
            h = np.maximum(h, np.sqrt(np.clip(1 - d * d, 0, 1)) * R)
        n = fbm(N, N, 60, 90 + f, 3); h = np.clip(h - 26 * (n - .40), 0, None) * ss(124, 96, np.hypot(x - 128, y - 128)); a = ss(2, 20, h)
        d = light(blur(h, 3), .055) @ L; t = steps(d, [.42, .62, .8], .07); c = tone(t, [hexc("6b5a45"), hexc("9a876a"), hexc("c5b492"), hexc("e6d9ba")])
        ln = strokes((N, N), a, ss(.50, .2, d), 11, 40, 8 + f, 1.3); c = c * (1 - .28 * ln[..., None])
        out[:, f * N:(f + 1) * N] = np.dstack([c, a * (.62 + .3 * n)])
    save(out, "puff.png", (128 * 4, 128))

def halves():
    s = rd(os.path.join(UI, "seal_door.png")); n = s.shape[0]; y, x = np.mgrid[0:n, 0:n].astype(np.float32); r = np.random.default_rng(8)
    ky = np.linspace(-10, n + 10, 12); kx = n * .5 + np.r_[r.uniform(-.055, .055, 12)] * n + np.linspace(.05, -.05, 12) * n
    cut = np.interp(y, ky, kx) + 5 * (fbm(n, n, 16, 3) - .5)
    for nm, sg in (("seal_l.png", 1), ("seal_r.png", -1)):
        d = (cut - x) * sg; im = s.copy(); im[..., 3] *= ss(-.8, .8, d)
        face = ss(7, 1.5, d) * (1 if sg > 0 else .35)            # the broken edge: raw wax on one half, shade on the other
        raw = hexc("c8604a") if sg < 0 else hexc("3a0b08"); im[..., :3] = im[..., :3] * (1 - face[..., None] * .8) + raw * face[..., None] * .8
        ed = ss(2.6, .6, d); im[..., :3] = im[..., :3] * (1 - .75 * ed[..., None]) + INK * .75 * ed[..., None]
        save(im, nm)

if __name__ == "__main__":
    turning(gold_face(), hexc("8a6220"), "coin.png")
    w = rd(os.path.join(UI, "shop", "wafer.png")); a = w[..., 3] > .5; ys, xs = np.where(a); w = w[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    turning(cv2.resize(w, (400, 400), interpolation=cv2.INTER_CUBIC), hexc("6a6e72"), "wafer.png")
    puffs(); halves()     # (the satchel is modelled: art/party/ink3d/panels/satchel.py)
