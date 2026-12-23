#!/usr/bin/env python3
"""What the screens lay on the chart (assets/art/map): the compass, the title's ribbon, the void's stain, and the scraped
patch that keeps the land quiet under a mark. Drawn with the same pen on the same paper.  furniture.py [--out dir]"""
import sys, os, argparse; sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, cv2; from PIL import Image
from paper import *; from pen import Pen; import glyphs as G
from chart import save, OUT
def lay(P, body, S, k=.95, ink=0x2b1d12, red=0x9c3d2b, tone=(0xeadcb4, 0xc9ae7e), seed=5, shade=None):
    """ink over a cut piece of paper (body: its mask 0..1)"""
    H, W = body.shape; n = noise(W, H, 60 * S, seed, 4); f = noise(W, H, (12 * S, 1.0 * S), seed + 1, 2); t = np.clip(sst(.3, .75, n) * .55 + .12 * (f - .5), 0, 1)[..., None]; col = hexc(tone[0]) * (1 - t) + hexc(tone[1]) * t
    if shade is not None: col = col * (1 - shade[..., None] * np.array([.35, .42, .5], np.float32))
    g = noise(W, H, 1.6 * S, seed + 2, 1); m = noise(W, H, 22 * S, seed + 3, 3); fade = np.clip((.72 + .42 * m) * (.84 + .3 * g), 0, 1); a = np.clip(np.maximum(P.a, cv2.GaussianBlur(P.a, (0, 0), S) * .25) * fade * k, 0, 1); r = np.clip(P.red * fade, 0, 1); t = a + r * (1 - a); ik = (hexc(red) * (r * (1 - a))[..., None] + hexc(ink) * a[..., None]) / np.maximum(t, 1e-4)[..., None]; al = t + body * (1 - t); out = (ik * t[..., None] + col * (body * (1 - t))[..., None]) / np.maximum(al, 1e-4)[..., None]
    return np.dstack([out, al])
def mask(W, H, S, polys):
    m = np.zeros((H, W), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.round(np.asarray(p) * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255
def compass(N=640):
    S = N / 128.; P = Pen(N, N, S, 3); c = np.array([64, 66.]); body = [G.arc(*c, 45, 45, 0, 360, 60)]; pt = lambda a, r: c + np.array([np.sin(np.radians(a)), -np.cos(np.radians(a))]) * r
    for r, w in ((45, 1.5), (42.6, .6), (37.4, .6), (35.6, 1.0)): P.line(G.arc(*c, r, r, 0, 360, 72), w, .95, .12, closed=True)
    for i in range(72): P.line([pt(i * 5, 37.6), pt(i * 5, 42.4)], .55 if i % 2 else .9, .9, .03, 0, step=2)
    for i in range(8): P.fill([pt(i * 45, 37.6), pt(i * 45 + 5, 37.6), pt(i * 45 + 5, 42.4), pt(i * 45, 42.4)], .85)
    def ray(a, R, w, dark, red=False):
        for s in (-1, 1):
            tri = np.array([pt(a, R), pt(a + s * 45 * w, R * .24), c]); P.wipe(tri); body.append(tri)
            if s == dark: P.fill(tri, .95 if not red else 1., red)
            else:
                e0, e1 = pt(a, R), pt(a + s * 45 * w, R * .24)
                for j in range(1, 9): t = j / 9; q = e0 + (e1 - e0) * t; b = pt(a, R * (1 - t * .86)); P.line([q, q + (b - q) * .55], .42, .7, .03, .9, step=2)
            P.line([pt(a, R), pt(a + s * 45 * w, R * .24)], .95, .95, .08, .2, step=4)
        P.line([pt(a, R), c], .6, .95, .04, 0, step=6)
    for a in range(8): ray(22.5 + a * 45, 30, .20, 1)
    for a in (45, 135, 225, 315): ray(a, 41, .30, 1)
    for a in (90, 180, 270): ray(a, 55, .40, 1)
    ray(0, 53, .40, 1, True)
    fl = [[(64, 1.5), (61, 7), (62.3, 13), (64, 16), (65.7, 13), (67, 7)], [(62.4, 14.5), (57.5, 6.5), (54.4, 9), (56.8, 12), (58.4, 11), (60.8, 16.2)], [(65.6, 14.5), (70.5, 6.5), (73.6, 9), (71.2, 12), (69.6, 11), (67.2, 16.2)]]   # north: a lily in rubric
    for q in fl: q = P.curve(q + [q[0]], 5); P.wipe(q); P.fill(q, 1., True); P.line(q, .7, .95, .04, 0, step=2); body.append(q)
    b = [(59.6, 15.4), (68.4, 15.4), (68.4, 17.6), (59.6, 17.6)]; P.wipe(b); P.fill(b, .95); o = G.arc(*c, 4.2, 4.2, 0, 360, 22); P.wipe(o); P.line(o, 1.0, .95, .05, closed=True, step=2); P.fill(G.arc(*c, 1.5, 1.5, 0, 360, 12), .95)
    return lay(P, mask(N, N, S, body), S)
def cartouche(W=1840, H=262):
    S = W / 660.; h = H / S; P = Pen(W, H, S, 9); mid = h / 2; y0, y1 = 10, h - 12; x0, x1 = 46, 660 - 46; r = P.r
    top = P.curve([(x0, y0 + 1), (180, y0 - 1.5), (330, y0 + 1), (480, y0 - 1), (x1, y0 + 1)], 14); bot = P.curve([(x1, y1), (480, y1 + 1.5), (330, y1 - .6), (180, y1 + 1.5), (x0, y1)], 14); polys = []; sh = []
    for s in (0, 1):   # the ribbon's ends: turned under, then out behind to a cut tail
        X = (lambda x: x) if s == 0 else (lambda x: 660 - x); T = lambda q: np.array([(X(a), b) for a, b in q]); tail = P.curve(T([(66, y0 + 13), (40, y0 + 10), (7, y0 + 15)]), 8); tail2 = P.curve(T([(7, y1 + 7), (40, y1 + 3), (66, y1 + 6)]), 8); tp = np.vstack([tail, T([(20, (y0 + y1) / 2 + 11)]), tail2]); polys.append(tp); P.line(tail, 1.2, .95, .2, .2); P.line(tail2, 1.4, .95, .2, .2); P.line(T([(7, y0 + 15), (20, (y0 + y1) / 2 + 11), (7, y1 + 7)]), 1.1, .95, .15, 0)
        for i in range(13): yy = y0 + 17 + i * 4.4; P.line(T([(46, yy), (46 - r.uniform(9, 19), yy + r.uniform(-.4, .4))]), .6, .75, .1, .95, step=3)
        fold = T([(x0, y1), (x0 + 20, y1 + 6.2), (x0 + 20, y1 - 2), (x0 + 3, y1 - 6)]); polys.append(fold); sh.append(fold); P.wipe(fold); P.line(fold[:2], 1.2, .95, .1, 0); P.line(fold[1:3], 1.0, .95, .1, 0); [P.line(T([(x0 + 4 + i * 2.4, y1 - .5), (x0 + 5 + i * 2.4, y1 + 1.4 + i * .7)]), .55, .9, 0, 0) for i in range(6)]
    pan = np.vstack([top, bot]); P.wipe(pan); polys.append(pan); P.line(top, 1.5, .95, .25, 0, step=12); P.line(bot, 1.9, .95, .25, 0, step=12); P.line([(x0, y0 + 1), (x0 - .6, mid), (x0, y1)], 1.5, .95, .25, 0); P.line([(x1, y0 + 1), (x1 + .6, mid), (x1, y1)], 1.9, .95, .25, 0); P.line(top + [0, 3.6], .55, .8, .15, 0, step=12); P.line(bot - [0, 3.6], .55, .8, .15, 0, step=12)
    for s in (0, 1):   # penwork at each end of the panel
        X = (lambda x: x) if s == 0 else (lambda x: 660 - x); T = lambda q: np.array([(X(a), b) for a, b in q])
        for d in (-1, 1): P.line(P.curve(T([(x0 + 7, mid), (x0 + 12, mid + d * 9), (x0 + 22, mid + d * 13), (x0 + 27, mid + d * 8), (x0 + 22, mid + d * 5), (x0 + 19, mid + d * 8)]), 7), .95, .9, .06, .5, step=2); P.line(P.curve(T([(x0 + 22, mid + d * 13), (x0 + 34, mid + d * 17), (x0 + 44, mid + d * 14), (x0 + 36, mid + d * 13), (x0 + 24, mid + d * 13)]), 6), .7, .85, .05, .4, step=2)
        o = T([(x0 + 6, mid), (x0 + 10, mid - 4), (x0 + 14, mid), (x0 + 10, mid + 4)]); P.fill(o, 1., True); P.line(o, .7, .95, .03, 0, closed=True, step=2)
        for i in range(9): xx = x0 + 1.4 + i * 1.7; P.line(T([(xx, y1 - 1), (xx + .3, y1 - (15 - 1.5 * i))]), .5, .6, .05, .9, step=3)
    H_, W_ = P.a.shape; X_ = np.arange(W_) / S; e = np.minimum(X_, 660 - X_); shade = np.tile((sst(110, 46, e) * .35).astype(np.float32), (H_, 1)); shade = np.maximum(shade, cv2.GaussianBlur(mask(W_, H_, S, sh), (0, 0), .8 * S) * .9); shade = np.maximum(shade, (1 - mask(W_, H_, S, [pan])) * .55); return lay(P, mask(W_, H_, S, polys), S, shade=shade)
def stain(N=640):
    """what the void leaves on a chart: the paper goes black from inside, runs out in cracks, and is violet where it is still going"""
    X, Y = np.meshgrid(np.arange(N, dtype=np.float32), np.arange(N, dtype=np.float32)); c = N / 2; x, y = (X - c) / c, (Y - c) / c; r = np.hypot(x, y); a = np.arctan2(y, x); n = noise(N, N, N / 5, 3, 5, .6); n2 = noise(N, N, N / 14, 9, 4, .6); ar = np.zeros_like(r)
    for i in range(11): t = i * 2 * np.pi / 11 + .4 * np.sin(i * 5.); d = np.abs(np.angle(np.exp(1j * (a - t - .55 * (n - .5) * (1 + r))))); L = .55 + .33 * abs(np.sin(i * 2.7)); ar = np.maximum(ar, (1 - sst(0, .20 * np.clip(1 - r / L, 0, 1) + .012, d)) * (r < L))
    f = .56 - r + .42 * (n - .5) + .16 * (n2 - .5); body = np.maximum(sst(-.01, .025, f), ar * .95); deep = sst(.02, .30, f); rim = np.exp(-(f / .045) ** 2); halo = np.clip(1 - r / .95, 0, 1) ** 1.6 * .35 * (.5 + n); hole = sst(.60, .30, r)
    al = np.maximum(body * (.94 - .16 * hole * n), halo); col = hexc(0x4a3a5c) * np.ones((N, N, 1), np.float32); col = col * (1 - deep[..., None]) + hexc(0x15101b) * deep[..., None]; col = col * (1 - .7 * rim[..., None]) + hexc(0x6d5a8a) * .7 * rim[..., None]; col = col * (.85 + .3 * n2[..., None]); h = np.abs(((x * .7 - y * .7) * 26 + n * 2) % 1 - .5) * 2; al = np.where(f < .10, al, al * (1 - .16 * sst(.45, .2, h) * sst(.45, .65, n2))); al *= sst(1.0, .86, r); return np.dstack([col, al])
def scrape(N=320):
    """the vellum scraped back to take a mark: only the paper's own colour, thinning to nothing"""
    X, Y = np.meshgrid(np.arange(N, dtype=np.float32), np.arange(N, dtype=np.float32)); r = np.hypot(X - N / 2, Y - N / 2) / (N / 2); n = noise(N, N, N / 7, 4, 4, .6); a = sst(.98, .42, r + .35 * (n - .5)) * .86; f = noise(N, N, (N / 6, 2.2), 8, 2); return np.dstack([hexc(0xe3d2aa) * (.97 + .06 * f[..., None]), a * (.94 + .1 * (f - .5))])
if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('--out', default=OUT); o = A.parse_args(); os.makedirs(o.out, exist_ok=True)
    save(compass(), o.out + '/ink_compass.png'); save(cartouche(), o.out + '/cartouche.png'); save(stain(), o.out + '/ink_stain.png'); save(scrape(), o.out + '/scrape.png')
