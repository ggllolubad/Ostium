#!/usr/bin/env python3
"""The open album (assets/art/ui/album/album.png), second hand: tools/art/card_album.py lays out boards, page block and pages; this
ages the leaves like the chart's paper, goes over the rulings and edges with a quill, and puts Lucan's idle drawings in the margins.
Where cards lie the leaf stays calm.   album.py <album from card_album.py> <out> [--s 2.5]      (S = pixels per stage unit)"""
import sys, os, argparse; sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, cv2; from PIL import Image
from paper import *; from pen import Pen; from glyphs import arc, A
OX, OY, CW, CH = 88, 70, 1336, 850                                # the picture's place on the stage
PL, PR = (132, 110, 752, 870), (752, 110, 1372, 870)              # both leaves, to the gutter
def leaf(P, x, y, a, s, k):
    """an ivy leaf on its stalk: x, y where it leaves the stem, a its direction"""
    c, n = np.cos(a), np.sin(a); T = lambda u, v: (x + (u * c - v * n) * s, y + (u * n + v * c) * s); o = P.curve([T(.30, 0), T(.22, .26), T(.46, .22), T(.52, .44), T(.74, .24), T(1.12, .02), T(.76, -.20), T(.56, -.42), T(.46, -.20), T(.22, -.24), T(.30, 0)], 4)
    P.line([(x, y), T(.3, 0)], .9, k, .1, .2); P.wipe(o); P.line(o, .95, k, .10, .2, step=2.5); P.line([T(.3, 0), T(.95, .01)], .55, k * .8, .08, .9)
    for u in (.42, .56, .70): P.line([T(u, 0), T(u + .10, .16)], .4, k * .7, .04, .9, step=2); P.line([T(u, 0), T(u + .10, -.15)], .4, k * .7, .04, .9, step=2)
    for j in range(6): u = .40 + j * .085; P.line([T(u, .05), T(u + .03, .05 + .16 * np.sin((u - .3) * 3.6))], .5, k * .8, .03, .9, step=2)   # the shaded half
def curl(P, x, y, a, s, d, k):
    t = np.linspace(0, 1, 22); an = a + d * t * 7.0; r = s * (1 - t) ** 1.3; q = np.c_[x + np.cumsum(np.cos(an) * r) * .16, y + np.cumsum(np.sin(an) * r) * .16]; P.line(q, .7, k, .05, .8, step=2)
def berries(P, x, y, s, r, k):
    for i in range(5): bx, by = x + (i % 3 - 1) * s * .8 + r.uniform(-.3, .3), y + (i // 3) * s * .8 + r.uniform(-.3, .3); c = arc(bx, by, s * .5, s * .5, 0, 360, 12); P.wipe(c); P.fill(c, .85, True); P.line(c, .55, k, .04, closed=True, step=2)
def vine(P, pts, k, side, seed, s=15):
    r = np.random.default_rng(seed); q = P.curve(pts, 14); d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; at = lambda L: (np.interp(L, d, q[:, 0]), np.interp(L, d, q[:, 1])); L, i = 14., 0
    P.line(q, 1.5, k, .25, .8); P.line(q + [1.6, 1.2], .5, k * .7, .3, .9)
    while L < d[-1] - 8:
        x, y = at(L); x1, y1 = at(L + 3); a = np.arctan2(y1 - y, x1 - x); sd = 1 if i % 2 else -1; z = s * (1 - .42 * L / d[-1]) * r.uniform(.85, 1.1)
        if i % 5 == 3: curl(P, x, y, a + sd * .5, z * .75, -sd, k)
        elif i % 7 == 5: P.line(P.curve([(x, y), (x + np.cos(a + sd) * z * .5, y + np.sin(a + sd) * z * .5)], 4), .8, k); berries(P, x + np.cos(a + sd) * z * .75, y + np.sin(a + sd) * z * .75, z * .24, r, k)
        else: leaf(P, x, y, a + sd * r.uniform(.75, 1.05), z, k)
        L += r.uniform(12, 17) * z / s + 1; i += 1
def snail(P, x, y, s, k):
    """a snail with a jouster's lance: x, y under its foot"""
    b = P.curve([(x - 1.05 * s, y), (x - .5 * s, y - .16 * s), (x + .35 * s, y - .18 * s), (x + .62 * s, y - .34 * s), (x + .74 * s, y - .62 * s), (x + .96 * s, y - .70 * s), (x + 1.10 * s, y - .54 * s), (x + 1.02 * s, y - .30 * s), (x + .86 * s, y - .05 * s), (x + .6 * s, y + .02 * s), (x - 1.05 * s, y)], 6)
    P.line([(x + .1 * s, y - .62 * s), (x + 2.35 * s, y - 1.02 * s)], 1.5, k, .1, .3); pn = [(x + 1.75 * s, y - .93 * s), (x + 1.42 * s, y - 1.30 * s), (x + 1.30 * s, y - 1.12 * s), (x + 1.10 * s, y - 1.14 * s), (x + 1.28 * s, y - .85 * s)]; P.wipe(pn); P.fill(pn, .8, True); P.line(pn, .8, k, .1, closed=True)
    P.wipe(b); P.line(b, 1.15, k, .1, step=3)
    for u, h in ((.82, .34), (1.0, .30)): e = (x + (u + .10) * s, y - (.66 + h) * s); P.line([(x + u * s, y - .66 * s), e], .8, k, .05, .2, step=2); P.fill(arc(*e, .045 * s, .045 * s, 0, 360, 8), k)
    P.hatch((x - .8 * s, y - .02 * s), (x + .7 * s, y), (.25, -1), .13 * s, 22, .45, k * .8); P.hatch((x + .72 * s, y - .5 * s), (x + .66 * s, y - .2 * s), (1, .1), .16 * s, 6, .45, k * .8)
    c = np.array([x - .18 * s, y - .62 * s]); o = arc(*c, .60 * s, .56 * s, 0, 360, 40); P.wipe(o); P.line(o, 1.25, k, .1, closed=True, step=3)
    t = np.linspace(0, 1, 80); an = .9 + t * 2 * np.pi * 2.6; rr = .56 * s * (1 - t) ** .85; P.line(np.c_[c[0] + np.cos(an) * rr, c[1] + np.sin(an) * rr * .94], .95, k, .06, .5, step=2)
    for j in range(46): u = j / 46; a2 = .9 + u * 2 * np.pi * 1.9; R = .56 * s * (1 - u * .73) ** .85; g = .5 + .5 * np.sin(a2 - .3); P.line([(c[0] + np.cos(a2) * R, c[1] + np.sin(a2) * R * .94), (c[0] + np.cos(a2 + .12) * (R - .11 * s * (.35 + g)), c[1] + np.sin(a2 + .12) * (R - .11 * s * (.35 + g)) * .94)], .5, k * .85, .02, .9, step=2)
    P.line([(x - 1.3 * s, y + .05 * s), (x + 1.2 * s, y + .05 * s)], .6, k * .8, .25)
def fish(P, x, y, s, k):
    """a bishop of the drowned coast: a fish that walks, with mitre and crook, facing left; x, y between its feet"""
    for u, f in ((.22, -.1), (-.16, .12)):   # legs in hose
        g = P.curve([(x + (u + .10) * s, y - .52 * s), (x + (u + .09 + f * .5) * s, y - .28 * s), (x + (u + .06 + f) * s, y - .06 * s), (x + (u - .20 + f) * s, y), (x + (u - .04 + f) * s, y - .09 * s), (x + (u - .05 + f * .4) * s, y - .28 * s), (x + (u - .10) * s, y - .52 * s)], 5); P.wipe(g); P.line(g, .95, k, .06, .3, step=2.5); P.hatch((x + (u + .05) * s, y - .46 * s), (x + (u + .05 + f) * s, y - .10 * s), (-1, .15), .09 * s, 7, .45, k * .8)
    t = P.curve([(x + .66 * s, y - .74 * s), (x + 1.16 * s, y - 1.12 * s), (x + 1.02 * s, y - .74 * s), (x + 1.18 * s, y - .40 * s), (x + .66 * s, y - .62 * s)], 5); P.wipe(t); P.line(t, 1.05, k, .08, .2)
    for j in range(5): P.line([(x + .74 * s, y - (.72 - .02 * j) * s), (x + 1.02 * s, y - (.98 - .115 * j) * s)], .5, k * .8, .06, .9)
    d = P.curve([(x - .20 * s, y - .98 * s), (x + .10 * s, y - 1.22 * s), (x + .42 * s, y - 1.08 * s), (x + .52 * s, y - .86 * s)], 5); P.wipe(d); P.line(d, .95, k, .06)
    for j in range(7): u = j / 7; P.line([(x + (-.12 + .60 * u) * s, y - (1.00 - .10 * u) * s), (x + (-.06 + .56 * u) * s, y - (1.12 + .06 * np.sin(u * 3.1) - .1 * u) * s)], .5, k * .8, .04, .8)
    b = P.curve([(x - .98 * s, y - .70 * s), (x - .74 * s, y - .94 * s), (x - .25 * s, y - 1.06 * s), (x + .30 * s, y - .94 * s), (x + .74 * s, y - .70 * s), (x + .30 * s, y - .47 * s), (x - .25 * s, y - .38 * s), (x - .74 * s, y - .48 * s), (x - .92 * s, y - .62 * s), (x - .80 * s, y - .64 * s), (x - .98 * s, y - .70 * s)], 7); P.wipe(b); P.line(b, 1.2, k, .08, step=3)
    P.line(P.curve([(x - .48 * s, y - .98 * s), (x - .36 * s, y - .72 * s), (x - .50 * s, y - .44 * s)], 6), 1.0, k, .06)
    for r in range(4):
        for j in range(7): u = -.26 + .155 * j + .078 * (r % 2); v = .90 - .125 * r; hh = .30 * (1 - ((u - .0) / .74) ** 2) ** .5 if u < .72 else 0; (abs(v - .06 - .70) < hh) and P.line(arc(x + u * s, y - v * s, .085 * s, .10 * s, -80, 85, 7), .55, k * .85, .03, .5, step=2)
    P.hatch((x - .66 * s, y - .47 * s), (x + .52 * s, y - .54 * s), (.35, -1), .13 * s, 20, .45, k * .85)
    P.line([(x - .72 * s, y - .80 * s), (x - .62 * s, y - .77 * s)], 1.7, k, .02, .6, step=2); P.line([(x - .76 * s, y - .87 * s), (x - .60 * s, y - .83 * s)], .6, k, .02)
    m = [(x - .80 * s, y - .93 * s), (x - .86 * s, y - 1.22 * s), (x - .60 * s, y - 1.56 * s), (x - .42 * s, y - 1.28 * s), (x - .42 * s, y - 1.03 * s)]; P.wipe(m); P.line(P.curve(m, 4), 1.1, k, .06, .1); P.line([(x - .82 * s, y - 1.03 * s), (x - .42 * s, y - 1.12 * s)], .7, k, .05); P.line([(x - .80 * s, y - 1.10 * s), (x - .44 * s, y - 1.18 * s)], 1.8, .8, .04, red=True); P.line([(x - .80 * s, y - 1.24 * s), (x - .61 * s, y - 1.45 * s), (x - .46 * s, y - 1.29 * s)], 1.3, .8, .04, red=True)
    P.hatch((x - .47 * s, y - 1.10 * s), (x - .50 * s, y - 1.38 * s), (-1, .1), .10 * s, 6, .45, k * .8)
    P.line([(x - 1.12 * s, y + .02 * s), (x - 1.16 * s, y - 1.25 * s)], 1.7, k, .1, .2); an = np.linspace(np.pi, -1.7 * np.pi, 30); R = np.linspace(.17, .04, 30) * s; P.line(np.c_[x - .99 * s + np.cos(an) * R - (np.linspace(0, .02, 30)) * s, y - 1.27 * s + -np.abs(0) + np.sin(-an) * -R], 1.4, k, .04, .4, step=2)
    f = P.curve([(x - .42 * s, y - .70 * s), (x - .74 * s, y - .60 * s), (x - 1.14 * s, y - .72 * s), (x - 1.18 * s, y - .60 * s), (x - .80 * s, y - .46 * s), (x - .42 * s, y - .58 * s)], 6); P.wipe(f); P.line(f, .95, k, .05, .2, step=2.5); [P.line([(x - (.56 + .13 * j) * s, y - (.64 - .01 * j) * s), (x - (.60 + .14 * j) * s, y - (.52 + .02 * j) * s)], .5, k * .8, .03, .8, step=2) for j in range(4)]
    P.line([(x - 1.35 * s, y + .06 * s), (x + .7 * s, y + .05 * s)], .6, k * .8, .25)
def dress(src, S):
    W, H = int(CW * S), int(CH * S); im = np.asarray(Image.open(src).convert('RGBA').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255; c, al = im[..., :3].copy(), im[..., 3]; q = lambda x, y: (int((x - OX) * S), int((y - OY) * S))
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32) / S + OX, np.arange(H, dtype=np.float32) / S + OY); lum = c.mean(2); page = np.zeros((H, W), np.float32)
    # ---- the leaves: laid paper with cockles and foxing, dirty where thumbs turned it, smoke at the head
    for i, (x0, y0, x1, y1) in enumerate((PL, PR)):
        (a, b), (d, e) = q(x0, y0), q(x1, y1); p = paper(d - a, e - b, S, seed=61 + i * 7, folds=(1, 1), margin=-40, wrinkle=.35, mottle=.55, wear=.55, holes=False, dark_edge=0)[0][..., :3]
        c[b:e, a:d] *= np.clip(p / np.median(p.reshape(-1, 3), 0), .5, 1.12) ** .95; page[b:e, a:d] = 1
        out = (X[b:e, a:d] - x0) if i == 0 else (x1 - X[b:e, a:d]); low = y1 - Y[b:e, a:d]; n = noise(d - a, e - b, 26 * S, 5 + i, 4, .55); th = np.exp(-(out / 62) ** 2 - (low / 92) ** 2) * .75 + .5 * np.exp(-out / 13) + .42 * np.exp(-low / 12) + .35 * np.exp(-(Y[b:e, a:d] - y0) / 14); th = np.clip(th * (.35 + 1.3 * n), 0, .8)[..., None]; c[b:e, a:d] *= 1 - th * np.array([.42, .52, .64], np.float32)
    # ---- worn boards: the leather rubbed pale along its edges, dirt in the tooling
    red = (c[..., 0] > c[..., 1] * 1.55) & (al > .9) & ((Y < 111) | (Y > 871) | (X < 128) | (X > 1376)) & (np.abs(X - 752) > 44); lea = cv2.GaussianBlur(red.astype(np.float32), (0, 0), .8 * S); rub = sst(.52, .72, noise(W, H, 9 * S, 91, 4, .6)); c = c * (1 + .12 * lea[..., None]) * (1 - .22 * (lea * (1 - rub))[..., None]) + np.array([.36, .19, .10], np.float32) * (.34 * lea * rub * sst(.45, .7, noise(W, H, 60 * S, 92, 2)))[..., None]
    # ---- the pen
    P = Pen(W, H, S, 17); o = np.array([OX, OY]); 
    class Q:   # the pen in stage coordinates
        r = P.r
        def __getattr__(s, k):
            f = getattr(P, k); return (lambda p, *a, **w: f(p, *a, **w)) if k == 'curve' else (lambda a, b, *r, **w: f(np.asarray(a) - o, np.asarray(b) - o, *r, **w)) if k == 'hatch' else (lambda p, *a, **w: f(np.asarray(p, float) - o, *a, **w))
    K = Q(); k = .86; top = lambda x: 110 + 7.2 * np.exp(-abs(x - 752) / 46.)
    for x0, x1 in ((133, 751), (753, 1371)): xs = np.linspace(x0, x1, 60); K.line(np.c_[xs, top(xs)], 1.3, .9, .15, .1); K.line(np.c_[xs, 870 + 1.5 * np.exp(-abs(xs - 752) / 60.)], 1.2, .85, .2, .1)
    K.line([(132, 111), (131.5, 870)], 1.3, .9, .15, .1); K.line([(1372, 111), (1372.5, 870)], 1.3, .9, .15, .1); K.line([(752, 116), (752, 872)], 2.4, .95, .1, .1)
    for s in (-1, 1):   # the leaf goes down into the sewing: hatching as long as the shade is deep
        for y in np.arange(121, 866, 3.1): L = (25 + 5 * np.sin(y * .011 + s)) * (1 if int(y) % 2 else .62) * K.r.uniform(.88, 1.1); K.line([(752 + s * 1.5, y + K.r.uniform(-.8, .8)), (752 + s * L, y - 2.4 + K.r.uniform(-.8, .8))], .6, .40, .10, .98, step=6)
    for x0, x1 in ((180, 684), (820, 1324)):
        for y in (155.4, 159.6, 811.4, 815.6): K.line([(x0 - 2, y), (x1 + 2, y + K.r.uniform(-.5, .5))], .9, .8, .16, .3, red=True, step=14)
    vine(K, [(372, 853), (330, 844), (270, 856), (210, 843), (166, 851), (146, 822), (160, 770), (147, 700), (161, 630), (150, 570), (157, 520)], k, -1, 3); snail(K, 300, 842, 20, k)
    vine(K, [(1182, 134), (1222, 136), (1270, 127), (1330, 137), (1357, 160), (1345, 214), (1359, 280), (1346, 340), (1354, 392)], k, 1, 8, 13); fish(K, 1190, 864, 26, k)
    n = noise(W, H, 30 * S, 41, 3); g = noise(W, H, 1.7 * S, 42, 1); fade = np.clip((.66 + .5 * n) * (.84 + .3 * g), 0, 1); a = np.clip(np.maximum(P.a, cv2.GaussianBlur(P.a, (0, 0), S) * .22) * fade, 0, 1)[..., None]; r = np.clip(P.red * fade, 0, 1)[..., None]
    c = c * (1 - r) + hexc(0x8e2c1e) * r; c = c * (1 - a) + hexc(0x24170e) * a
    # ---- ink round boards, brass and page block: where the tone breaks, a line
    L = cv2.GaussianBlur(np.where(al > .5, lum, 0), (0, 0), .9 * S); E = np.hypot(cv2.Sobel(L, cv2.CV_32F, 1, 0), cv2.Sobel(L, cv2.CV_32F, 0, 1)); fr = 1 - cv2.erode(page, np.ones((3, 3))); ed = sst(.17, .34, E) * fr * (.6 + .5 * g); c *= 1 - .7 * ed[..., None]; ol = np.clip(cv2.dilate((al > .6).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(2.2 * S) | 1,) * 2)) - (al > .6), 0, 1); ol = cv2.GaussianBlur(ol, (0, 0), .35 * S); inn = np.clip((al > .6) - cv2.erode((al > .6).astype(np.float32), np.ones((int(1.4 * S) | 1,) * 2)), 0, 1); c *= 1 - .8 * inn[..., None]
    A_ = np.maximum(al, ol * .95); c = np.where((al < .6)[..., None], c * (1 - ol[..., None]) + hexc(0x0d0906) * ol[..., None], c)
    return np.dstack([np.clip(c, 0, 1), A_])
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('out'); a.add_argument('--s', type=float, default=2.5); o = a.parse_args(); Image.fromarray((dress(o.src, o.s) * 255 + .5).astype(np.uint8), 'RGBA').save(o.out, **(dict(quality=92, method=5, alpha_quality=95) if o.out.endswith('webp') else dict(compress_level=2)))
