#!/usr/bin/env python3
"""Picture signs for what a foe is weak to, resists and is immune to, from Cole's own words of 2026-12-23: a small shield for resists, a lock or a
see-through forbidding ring for immune, and something to aim at for weak. Every piece is told by its outline alone; colour only helps.
  weak    W1 target: four red wedges point at the sign   W2 an archer's butt   W3 crossed blades behind it   W4 a broken chain   W5 the ground bursts   W6 the broken ring: in the game
  resist  R1 the sign on a steel heater shield   R2 on the pale field of one   (never blue, never a number: that is Block)
  immune  I1 on the body of a padlock   I2 ring and slash behind the sign   I3 ring and slash in front, half seen through   I4 behind two bars
A set is one of each: SETS. Run: python3 tools/art/ui/foe_signs.py [set ...] -> assets/art/ui/signs/<set>/<course>_<state>.png
"""
import sys, os, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import signs as G
from signs import *
W = 32; C = W / 2
_iron = iron; iron = functools.lru_cache(None)(lambda *a: _iron(*a))
RED, STRAW = "d8281a", "f0cf86"

def sign_on(p, k, x, y, s, grey=0.0, ink=.42, edge=2.6):
    """the bare sign with a firm ink edge, in its own colour or drained of it"""
    q = p.pen(); K.sign(At(q, x, y), k, s); g = q.get()
    if k == "toxin": q = p.pen(); K.hole(At(q, x, y), k, s); g = np.clip(g - q.get(), 0, 1)
    p.ink(np.clip(blur(g, ink * D) * edge, 0, 1), .96); d, fc = rim(g); c = col(K.HUE[k]) if k != "physical" else col("a9b0bb"); c = c * (1 - grey) + (c.mean() * .55 + .42) * grey
    p.over(np.clip(c[None, None] * (1 + .2 * np.exp(-d / .9) * np.clip(fc, 0, 1) - .18 * np.exp(-d / 1.1) * np.clip(-fc, 0, 1))[..., None], 0, 1), g)
    if k == "void": q = p.pen(); K.sign(At(q, x, y), k, s * .6); p.over(col("120c1c"), q.get())
    if k == "fire" and grey < .3: q = p.pen(); K.hole(At(q, x, y), k, s); p.over(col("f6b23c"), q.get())

def solid(p, m, c, tex=None, w=1.0, outline=1.5):
    """a cut-out thing: shadow, body lit from the upper left, ink line round it"""
    drop_shadow(p, m); p.ink(np.clip(blur(m, .5 * D) * 2.3, 0, 1) * (1 - m * .0), .97) if outline else None
    d, fc = rim(m); base = tex if tex is not None else np.broadcast_to(col(c), m.shape + (3,))
    p.over(np.clip(base * (1 + .30 * w * np.clip(fc, 0, 1) * np.exp(-d / 1.1) - .30 * w * np.clip(-fc, 0, 1) * np.exp(-d / 1.2))[..., None], 0, 1), m)

ring = lambda r, x=C, y=C, n=60: [(x + np.cos(t) * r, y + np.sin(t) * r) for t in np.linspace(0, 6.283, n)]
turn = lambda P, a, x=C, y=C: [(x + u * np.cos(a) - v * np.sin(a), y + u * np.sin(a) + v * np.cos(a)) for u, v in P]

def disc(p, r, c="f3e6c6", x=C, y=C):
    m = p.pen().circle(x, y, r).get(); p.ink(np.clip(blur(m, .5 * D) * 2.3, 0, 1), .97); p.over(np.broadcast_to(col(c), m.shape + (3,)), m)

# ------------------------------------------------ weak
def W1(p, k):
    q = p.pen()
    for i in range(4): q.poly(turn([(9.0, 0), (15.6, -6.2), (15.6, 6.2)], i * np.pi / 2))
    solid(p, q.get(), RED, w=1.1); disc(p, 9.2); sign_on(p, k, C, C, 7.1)
def W2(p, k):
    m = p.pen().circle(C, C, 14.6).get(); solid(p, m, RED)
    for r, c in ((11.9, STRAW), (9.6, RED)): p.over(col(c), p.pen().circle(C, C, r).get())
    disc(p, 7.8); sign_on(p, k, C, C, 6.0)
def W3(p, k):
    for a in (np.pi * .25, np.pi * .75):       # points down, hilts up, crossed behind it
        solid(p, p.pen().poly(turn([(18.2, 0), (13.6, -3.1), (-8, -3.1), (-8, 3.1), (13.6, 3.1)], a)).get(), "f0e6d2", w=.8)
        solid(p, p.pen().poly(turn([(-7, -6.4), (-9.6, -6.4), (-9.6, 6.4), (-7, 6.4)], a)).poly(turn([(-9, -1.7), (-15.2, -1.7), (-15.2, 1.7), (-9, 1.7)], a)).get(), RED)
    disc(p, 7.6); sign_on(p, k, C, C, 5.8)
def W4(p, k):
    q = p.pen()
    for s in (-1, 1):                          # one link sprung open above and below, a whole one hanging at either side
        q.line([(C + s * 2.9 + s * np.sin(t) * 9.2, C + (-np.cos(t)) * 12.2 + s * 1.2) for t in np.linspace(.18, np.pi - .18, 30)], 4.2, 3, 0, 0)
    solid(p, q.get(), "d9762a", w=1.3)
    m = p.pen().line([(C - 1.4, 1.2), (C + 1.6, 4.4), (C - 1.0, 6.4)], 1.8, 3, 0, 0).line([(C + 1.4, W - 1.2), (C - 1.6, W - 4.4), (C + 1.0, W - 6.4)], 1.8, 3, 0, 0).get(); p.ink(np.clip(blur(m, .4 * D) * 2.2, 0, 1), .96); p.over(col("ffe08a"), m)
    disc(p, 7.4); sign_on(p, k, C, C, 5.7)
def W5(p, k):
    r = np.random.default_rng(9); P = []; n = 7
    for i in range(n):
        a = -np.pi / 2 + i * 2 * np.pi / n + r.uniform(-.12, .12); q = 15.6 - r.uniform(0, 1.8); P += [(C + np.cos(a) * q, C + np.sin(a) * q), (C + np.cos(a + .30) * 10.4, C + np.sin(a + .30) * 10.4), (C + np.cos(a + .45) * 8.2, C + np.sin(a + .45) * 8.2), (C + np.cos(a + .62) * 10.4, C + np.sin(a + .62) * 10.4)]
    m = p.pen().poly(P).get(); solid(p, m, "e8641c"); p.over(col("ffd060"), p.pen().poly([(C + (x - C) * .78, C + (y - C) * .78) for x, y in P]).get()); disc(p, 7.4); sign_on(p, k, C, C, 5.8)

def W6(p, k):
    """the broken ring (Cole, 2026-12-24: "looks great and reads clearly"): a dark red ring cut in four, a point in each gap"""
    q = p.pen()
    for i in range(4):
        a = i * np.pi / 2 + np.pi / 4; q.line([(C + np.cos(t) * 13.3, C + np.sin(t) * 13.3) for t in np.linspace(a - .50, a + .50, 16)], 2.9, 3, 0, 0)
        c, s = np.cos(i * np.pi / 2), np.sin(i * np.pi / 2); q.poly([(C + x * c - y * s, C + x * s + y * c) for x, y in ((9.6, 0), (15.2, -3.5), (15.2, 3.5))])
    solid(p, q.get(), "97301f", w=.8); disc(p, 9.0); sign_on(p, k, C, C, 6.9)

# ------------------------------------------------ resists
def heater(s=1.0, x=C, y=C):
    R = [(0, -13.6), (6, -13.0), (12.4, -13.9), (12.6, -3.5), (10.9, 3.6), (6.8, 9.6), (0, 15.2)]
    return [(x + a * s, y + b * s) for a, b in R + [(-a, b) for a, b in R[::-1][1:-1]]]
def shield(p, field, rimc="4c5058", tex=True):
    m = p.pen().poly(heater()).get(); solid(p, m, rimc, iron(px(W), px(W), 5, rimc, .12) if tex else None, 1.2); m2 = p.pen().poly(heater(.78, C, C - .3)).get()
    y, x = np.mgrid[0:px(W), 0:px(W)].astype(np.float32) / D; lit = 1.08 - .012 * (x - C) - .014 * (y - C); d, fc = rim(m2)
    p.ink(np.clip(blur(m2, .28 * D) * 1.9, 0, 1) * m, .8); p.over(np.clip(col(field)[None, None] * (lit - .2 * np.exp(-d / .9) * np.clip(fc, 0, 1))[..., None], 0, 1), m2)
def R1(p, k): shield(p, "8b929c", "50545d"); sign_on(p, k, C, C - 1.6, 7.0, .12)
def R2(p, k): shield(p, "d9d2bf", "5a5f69"); sign_on(p, k, C, C - 1.6, 7.0, .12)

# ------------------------------------------------ immune
def I1(p, k):
    sh = [(C - 6.6, 15)] + [(C + np.cos(t) * 6.6, 9.4 + np.sin(t) * 6.6) for t in np.linspace(np.pi, 2 * np.pi, 22)] + [(C + 6.6, 15)]
    solid(p, p.pen().line(sh, 3.7, 3, 0, 0).get(), "a9aeb7", w=1.2)
    b = [(C - 11.6, 13.2), (C - 10.6, 12.0), (C + 10.6, 12.0), (C + 11.6, 13.2), (C + 11.6, 29.0), (C + 10.2, 30.6), (C - 10.2, 30.6), (C - 11.6, 29.0)]
    m = p.pen().poly(b).get(); solid(p, m, "6d727c", iron(px(W), px(W), 8, "737884", .10), 1.3); sign_on(p, k, C, 21.4, 7.2, .3, .55, 3.0)
def I2(p, k):
    disc(p, 13.6, "6b675f"); m = p.pen().line(ring(12.6), 3.0, 3, 0, 0, closed=True).line([(C - 9, C + 9), (C + 9, C - 9)], 3.0, 3, 0, 0).get(); solid(p, m, "e9dcc0", w=.5); sign_on(p, k, C, C, 7.4, .72, .5, 3.4)
def I3(p, k):
    disc(p, 13.6, "b9b09a"); sign_on(p, k, C, C, 7.8, .35); s = p.pen().line([(C - 9, C - 9), (C + 9, C + 9)], 3.6, 3, 0, 0).get(); p.ink(np.clip(blur(s, .5 * D) * 2.2, 0, 1), .40); p.over(col("c9271a"), s * .5)
    m = p.pen().line(ring(12.8), 3.2, 3, 0, 0, closed=True).get(); p.ink(np.clip(blur(m, .35 * D) * 2.0, 0, 1), .9); p.over(col("b8301f"), m)
def I4(p, k):
    sq = [(C - 12, C - 12), (C + 12, C - 12), (C + 12, C + 12), (C - 12, C + 12)]; m = p.pen().poly(sq).get(); solid(p, m, "55585f", iron(px(W), px(W), 8, "565a63", .12), 1.2); p.over(col("1c1a1a"), p.pen().poly([(C + (x - C) * .76, C + (y - C) * .76) for x, y in sq]).get())
    sign_on(p, k, C, C, 7.4, .35); solid(p, p.pen().line([(C - 4.4, C - 11), (C - 4.4, C + 11)], 2.5, 3, 0, 0).line([(C + 4.4, C - 11), (C + 4.4, C + 11)], 2.5, 3, 0, 0).get(), "8d929b")

SETS = {"aim": (W6, R2, I1)}
if __name__ == "__main__":
    for n in sys.argv[1:] or SETS:
        for k in K.HUE:
            for st, f in zip(STATES, SETS[n]): p = Pic(W, W); f(p, k); p.save("signs/%s/%s_%s.png" % (n, k, st))
