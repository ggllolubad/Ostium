#!/usr/bin/env python3
"""An empty place in the company: the portraits' own oval frame, gone dull, round bare parchment with a hooded head and
shoulders sketched in light ink. Reads the nine finished ovals, writes assets/art/ui/portraits/empty_oval.png."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'assets', 'art', 'ui', 'portraits')
keys = ['alchemist', 'billman', 'bulwark', 'duelist', 'elementalist', 'hexweaver', 'oracle', 'pursuivant', 'vessel']
A = np.stack([np.asarray(Image.open(os.path.join(D, k + '_oval.png')).convert('RGBA')).astype(np.float32) for k in keys])
H, W = A.shape[1:3]
med = np.median(A, 0)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
cx, cy = (W - 1) / 2, (H - 1) / 2
# the inside of the frame: where the nine pictures stop agreeing
sd = A[..., :3].std(0).max(-1)
prof = [sd[(np.abs(np.hypot((xx - cx) / (W / 2), (yy - cy) / (H / 2)) - r) < 0.006)].mean() for r in np.linspace(.6, 1, 81)]
rin = np.linspace(.6, 1, 81)[max(i for i, p in enumerate(prof) if p > 12)] + .018
r = np.hypot((xx - cx) / (W / 2), (yy - cy) / (H / 2))
inside = np.clip((rin - r) * 90, 0, 1)[..., None]
# parchment: lit from the upper left like the others, darker towards the frame
rng = np.random.default_rng(7)
g = np.asarray(Image.fromarray((rng.random((H // 6, W // 6)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255 - .5
lit = 1.0 - .26 * np.clip((r / rin) ** 3, 0, 1) - .05 * (xx - cx) / W - .07 * (yy - cy) / H + .10 * g
paper = np.array([203, 184, 148], np.float32) * lit[..., None]
# the figure who is not there: hood, shoulders, a few folds; drawn at 3x with an uneven pen
S = 3
im = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(im)
def pen(pts, w=4.0, a=150):
    P = np.array(pts, float); n = 90 * (len(P) - 1)
    t = np.linspace(0, len(P) - 1, n); i = np.clip(t.astype(int), 0, len(P) - 2); f = (t - i)[:, None]
    p0, p1, p2, p3 = P[np.maximum(i - 1, 0)], P[i], P[i + 1], P[np.minimum(i + 2, len(P) - 1)]
    q = .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
    for k, (x, y) in enumerate(q):
        u = k / n; ww = w * (.55 + .45 * np.sin(np.pi * min(1, u * 1.15))) * (1 + .18 * np.sin(k * .21 + len(pts)))
        if np.sin(k * .037 + pts[0][0]) > .992: continue      # the pen lifts now and then
        d.ellipse([(x - ww / 2) * S, (y - ww / 2) * S, (x + ww / 2) * S, (y + ww / 2) * S], fill=a)
pen([(150, 372), (158, 300), (160, 230), (186, 160), (236, 128), (290, 150), (318, 214), (322, 292), (336, 366)], 5.5)
pen([(196, 350), (190, 290), (196, 232), (232, 196), (272, 216), (288, 268), (284, 330), (268, 362)], 4.0)
pen([(150, 372), (104, 404), (74, 440), (58, 486)], 5.5)
pen([(336, 366), (380, 400), (408, 436), (424, 482)], 5.5)
pen([(150, 372), (196, 398), (238, 410), (290, 396), (336, 366)], 4.4)
pen([(176, 392), (166, 450), (160, 520)], 3.2, 120); pen([(306, 388), (318, 446), (322, 512)], 3.2, 120); pen([(238, 412), (240, 470), (236, 540)], 3.0, 110)
for k in range(15):                                          # the dark inside the hood, hatched
    y0 = 222 + k * 9.0; w0 = 40 * np.sqrt(max(0, 1 - ((k - 7) / 8.5) ** 2))
    pen([(240 - w0, y0 + 14), (240, y0 + 3), (240 + w0 * .95, y0 - 10)], 2.4, 105)
ink = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32)[..., None] / 255 * .75
paper = paper * (1 - ink) + np.array([70, 48, 32], np.float32) * ink
fr = med[..., :3]; grey = fr.mean(-1, keepdims=True)
fr = (grey * .7 + fr * .3) * .86 + 14                         # the gilt gone dull
out = np.dstack([fr * (1 - inside) + paper * inside, med[..., 3]])
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(D, 'empty_oval.png'))
print('rin', rin)
