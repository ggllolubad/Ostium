#!/usr/bin/env python3
"""The small things in the line under the hands (scripts/hand_thing.gd): the coin a skill costs, the same coin when it is too dear, and Swap, two
footprints passing each other. The callings' own things are solids: tools/art/items3d/hands.py.
Run: python3 tools/art/ui/foot.py -> assets/art/ui/hands/{coin,coin_poor,swap}.png, 26, 26 and 46 stage px at 5x"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
D = kit.D = 5.0
ring = lambda r, c, n=70: [(c + np.cos(t) * r, c + np.sin(t) * r) for t in np.linspace(0, 6.283, n, endpoint=False)]

def cut_out(p, m, tex, w=1.0):
    p.over((.02, .012, .01), blur(shift(m, .5 * D, 1.0 * D), .9 * D) * .75); p.ink(np.clip(blur(m, .4 * D) * 2.3, 0, 1), .97); d, fc = rim(m)
    p.over(np.clip(tex * (1 + .42 * w * np.clip(fc, 0, 1) * np.exp(-d / 1.2) - .40 * w * np.clip(-fc, 0, 1) * np.exp(-d / 1.5))[..., None], 0, 1), m); return d

def scratch(p, m, L, w=.7, a=.6):
    q = p.pen()
    for k, (x0, y0, x1, y1) in enumerate(L): q.line([(x0, y0), ((x0 + x1) / 2 + .3, (y0 + y1) / 2 - .3), (x1, y1)], w, 5 + k, .15, .5)
    p.ink(q.get() * m, a)

def coins():
    S = 26; c = S / 2; h = px(S); y, x = np.mgrid[0:h, 0:h].astype(np.float32) / D
    rag = [(c + np.cos(t) * r, c + np.sin(t) * r) for t in np.linspace(0, 6.283, 80, endpoint=False) for r in [10.7 + .28 * np.sin(3 * t + 1) + .22 * np.sin(7 * t) - 1.0 * np.exp(-((t - 5.35) / .16) ** 2)]]      # hammered: not quite round, a nick at the rim
    for n, tex in (("coin", col("c2902f")[None, None] * (1 + .10 * fbm(h, h, 3 * D, 4, 3) + .05 * grain(h, h, 1, 1, 5) + .10 * np.sign(1.2 - ((x - c) * .7 + (y - c)) / 6).clip(-1, 1))[..., None]), ("coin_poor", iron(h, h, 4, "4c5058", .25))):
        p = Pic(S, S); m = p.pen().poly(rag).get(); d = cut_out(p, m, tex); p.ink(np.exp(-((d - 2.2) / .30) ** 2) * m, .7); q = p.pen(); hatch(q, 20.6, 13.5, 14.0, 21.2, 8, -2.4, 1.0, 8, .55); p.ink(q.get() * m, .6); scratch(p, m, [(6.6, 9.2, 9.2, 7.0), (17.4, 6.4, 18.8, 8.4)], .6, .55); p.save("hands/%s.png" % n)

def curve(P, n=9):
    P = np.array(P, float); k = len(P); o = []
    for i in range(k):
        a, b, c, d = P[(i - 1) % k], P[i], P[(i + 1) % k], P[(i + 2) % k]
        o += [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)) for t in np.linspace(0, 1, n, endpoint=False)]
    return o

def swap():
    S = 46; p = Pic(S, S); q = p.pen()
    sole = [(.6, -18.6), (4.6, -14.2), (6.6, -8.6), (5.6, -2.6), (3.8, 2.4), (-3.4, 2.4), (-4.8, -4.4), (-4.6, -11.0), (-2.4, -16.0)]; heel = [(-3.4, 5.4), (3.7, 5.4), (4.7, 10.4), (2.6, 14.6), (-2.3, 14.6), (-4.4, 10.4)]
    for cx, cy, a in ((13.6, 24.2, -.07), (32.4, 21.8, np.pi - .07)):     # soles of turned leather shoes: the toe comes to a point
        for P in (sole, heel): q.poly([(cx - x * np.cos(a) - y * np.sin(a), cy - x * np.sin(a) + y * np.cos(a)) for x, y in curve(P)])
    g = q.get(); h, w = g.shape; d = cut_out(p, g, col("d9c8a2")[None, None] * (1 + .14 * fbm(h, w, 5 * D, 4, 3) + .06 * grain(h, w, 1, 1, 3))[..., None], 1.0); q = p.pen()
    for cx, cy, k in ((13.6, 24.2, 1), (32.4, 21.8, -1)):      # a sewn seam round the sole, and the outer side worn dark
        q.line([(cx + k * (.5 + (x - .5) * .72), cy + k * (-8 + (y + 8) * .84)) for x, y in curve(sole)], .6, 4, .1, .5, closed=True); hatch(q, cx + k * 5.6, cy - k * 9, cx + k * 3.2, cy + k * 1.5, 6, -k * 2.6, k * .9, 3, .6); hatch(q, cx + k * 4.2, cy + k * 6.4, cx + k * 2.4, cy + k * 13.4, 4, -k * 2.2, k * .8, 4, .6)
    p.ink(q.get() * g, .62); p.save("hands/swap.png")

if __name__ == "__main__": coins(); swap()
