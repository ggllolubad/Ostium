#!/usr/bin/env python3
"""Sets of signs for what a foe is weak to, resists and is immune to (scripts/unit_vial.gd SIGNS; Cole, 2026-12-23: "other ways to visually
communicate those conditions"). Each set is a folder of pictures, one for a course and a state, 30 stage px high and as wide as it needs, so the
sets can be exchanged by name. The courses' own signs come from courses.py.
  numbers   the course and beside it what a blow of it is taken times: 1 1/2, 1/2, 0 with the sign struck out (blows of iron: x1.3, x.7, Combat._attack)
  arrows    the course with an arrow up or down; a bar across it for none
  bodies    in a torn, bleeding heart; behind a steel buckler; struck through in a forbidding ring
  words     the plain course: the row says "weak", "resists", "immune" once before each group
  blood     the course and the blood it draws: a drop brimming over, a drop half full, an empty drop struck out
  burst     the first set: burst star, closed disc, barred plate (drawn by courses.py)
Run: python3 tools/art/ui/signs.py [set ...]
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import courses as K
from kit import *
import kit, shutil
from PIL import Image, ImageDraw, ImageFont
D = kit.D = 6.0
F = os.path.join(ROOT, "..", "..", "fonts", "IMFeENrm28P.ttf")
STATES = ("weak", "resist", "immune")
WARM, COLD, PALE = "ffcf6a", "a8c8ec", "d8cdb8"
BLOOD = "c41a12"

class At:
    """a pen moved by dx, dy and made s times as large about its middle, for K.sign"""
    def __init__(s, p, x, y): s.p, s.dx, s.dy = p, x - K.C, y - K.C
    def _m(s, P): return [(a + s.dx, b + s.dy) for a, b in P]
    def poly(s, P, a=1.0): s.p.poly(s._m(P), a); return s
    def circle(s, x, y, r, a=1.0): s.p.circle(x + s.dx, y + s.dy, r, a); return s
    def line(s, P, *a, **k): s.p.line(s._m(P), *a, **k); return s

def drop_shadow(p, m, a=.75): p.over((.02, .012, .01), blur(shift(m, .5 * D, .9 * D), .9 * D) * a)

def course(p, k, x, y, s, dull=0.0, disc=True, r=None):
    """the plain sign, on a small pale disc so that it reads on any floor"""
    if disc:
        r = r or s * 1.5; m = p.pen().circle(x, y, r).get(); drop_shadow(p, m); c = col("f3e6c6") * (1 - .35 * dull)
        p.over(np.broadcast_to(c, m.shape + (3,)), m); p.ink(p.pen().line([(x + np.cos(t) * r, y + np.sin(t) * r) for t in np.linspace(0, 6.283, 46)], 1.35, 3, 0, .15, closed=True).get(), .97)
    q = p.pen(); K.sign(At(q, x, y), k, s); g = q.get()
    if k == "toxin": q = p.pen(); K.hole(At(q, x, y), k, s); g = np.clip(g - q.get(), 0, 1)
    p.ink(np.clip(blur(g, .4 * D) * 2.3, 0, 1), .95 * (1 - .4 * dull)); d, fc = rim(g); c = col(K.HUE[k]) if k != "physical" else col("7b828c"); c = c * (1 - .55 * dull) + (c.mean() * .8 + .12) * .55 * dull
    p.over(np.clip(c[None, None] * (1 + .2 * np.exp(-d / .9) * np.clip(fc, 0, 1) - .2 * np.exp(-d / 1.1) * np.clip(-fc, 0, 1))[..., None], 0, 1), g)
    if k == "void": q = p.pen(); K.sign(At(q, x, y), k, s * .6); p.over(col("120c1c"), q.get())
    if k == "fire" and not dull: q = p.pen(); K.hole(At(q, x, y), k, s); p.over(col("f6b23c"), q.get())

def words(p, t, x, y, size, c, ink=2.0):
    h, w = p.a.shape; im = Image.new("L", (w, h), 0); f = ImageFont.truetype(F, int(size * D)); ImageDraw.Draw(im).text((x * D, y * D), t, fill=255, font=f, anchor="mm"); m = np.asarray(im).astype(np.float32) / 255
    big = Image.new("L", (w, h), 0); ImageDraw.Draw(big).text((x * D, y * D), t, fill=255, font=f, anchor="mm", stroke_width=int(ink * D), stroke_fill=255); p.ink(np.asarray(big).astype(np.float32) / 255, .96); p.over(col(c), np.clip(m * 1.15, 0, 1))

def strike(p, a, b, w=3.0, c="e9dcc0"):
    p.ink(p.pen().line([a, b], w + 2.0, 3, 0, .1).get(), .97); p.over(col(c), p.pen().line([a, b], w, 3, 0, .1).get())

def numbers(k, st):
    """the sign and beside it, as large as it is, the number a blow is taken times"""
    ir = k == "physical"; t = {"weak": "1.3" if ir else "1½", "resist": ".7" if ir else "½", "immune": "0"}[st]; size = 25.5 if t != "1.3" else 23
    w = ImageFont.truetype(F, int(size * D)).getlength(t) / D; x0 = 22.6; p = Pic(int(x0 + w + 1.6), 30)
    course(p, k, 12.0, 15, 7.3, 0 if st == "weak" else .5); c = {"weak": WARM, "resist": COLD, "immune": PALE}[st]
    if st == "immune": strike(p, (4.4, 7.2) if ir else (4.4, 22.8), (20, 22.8) if ir else (20, 7.2), 2.6)
    words(p, t, x0 + w / 2 - .6, 14.6, size, c); return p

def arrow(p, x, up):
    s = -1 if up else 1; y = 15; P = [(x, y + s * 11), (x - 6.4, y + s * 2.6), (x - 2.7, y + s * 2.6), (x - 2.7, y - s * 9.5), (x + 2.7, y - s * 9.5), (x + 2.7, y + s * 2.6), (x + 6.4, y + s * 2.6)]
    m = p.pen().poly(P).get(); drop_shadow(p, m); d, fc = rim(m); p.over(np.clip(col(WARM if up else COLD)[None, None] * (1 + .16 * fc * np.exp(-d))[..., None], 0, 1), m); p.ink(p.pen().line(P, 1.3, 3, 0, .15, closed=True).get(), .97)

def arrows(k, st):
    p = Pic(38 if st != "immune" else 27, 30); course(p, k, 12.6, 15, 7.4, 0 if st == "weak" else .5)
    if st == "immune": strike(p, (1.8, 15), (24.6, 15), 3.8)
    else: arrow(p, 30.4, st == "weak")
    return p

def bodies(k, st):
    p = Pic(30, 30); c = 15
    if st == "weak":
        H = lambda s, dy=0: [(c + s * a, 14.0 + dy + s * b) for a, b in [(16 * np.sin(t) ** 3 / 17, -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)) / 17) for t in np.linspace(0, 6.283, 60)]]
        dr = p.pen().poly([(20.2, 19), (22.8, 25.4), (21.8, 28.2), (19.6, 28.6), (17.9, 27.0), (18.2, 24.4)]).get(); m = np.maximum(p.pen().poly(H(15.2)).get(), dr); drop_shadow(p, m); d, fc = rim(m)
        p.over(np.clip(col(BLOOD)[None, None] * (1.05 + .3 * np.exp(-d / 1.3) * fc)[..., None], 0, 1), m); p.ink(np.clip(blur(m, .5 * D) * 2.2, 0, 1) * (1 - m), .97)
        p.ink(p.pen().line([(c - 1, 5.8), (c + 2.2, 8.6), (c - .4, 10.6)], 2.0, 3, 0, .3).line([(4.6, 11), (7.8, 13.2), (6.4, 16)], 1.6, 4, 0, .3).get() * m, .95); course(p, k, c, 13.2, 5.6, r=7.9)
    elif st == "resist":
        m = p.pen().circle(c, c, 13.4).get(); drop_shadow(p, m); y, x = np.mgrid[0:px(30), 0:px(30)].astype(np.float32) / D; lt = np.clip(-((x - c) * .6 + (y - c) * .8) / 13.4, -1, 1)
        p.over(np.clip(iron(px(30), px(30), 5, "9a8a6a", .1) * (1.05 + .5 * lt)[..., None], 0, 1), m); arc = lambda r: [(c + np.cos(t) * r, c + np.sin(t) * r) for t in np.linspace(0, 6.283, 50)]
        p.ink(p.pen().line(arc(13.4), 1.6, 3, 0, .2, closed=True).line(arc(10.4), .8, 4, 0, .2, closed=True).get(), .96); q = p.pen()
        for i in range(8): q.circle(c + np.cos(i * .785 + .39) * 11.9, c + np.sin(i * .785 + .39) * 11.9, .85)
        p.ink(q.get(), .95); course(p, k, c, c, 5.9, .35, r=8.8)
    else:
        course(p, k, c, c, 7.0, .8, r=11.6); arc = [(c + np.cos(t) * 11.9, c + np.sin(t) * 11.9) for t in np.linspace(0, 6.283, 50)]; a = (c - 8.4, c - 8.4); b = (c + 8.4, c + 8.4)
        p.ink(p.pen().line(arc, 5.0, 3, 0, 0, closed=True).line([a, b], 5.0, 3, 0, 0).get(), .97); p.over(col("e9dcc0"), p.pen().line(arc, 2.7, 3, 0, 0, closed=True).line([a, b], 2.7, 3, 0, 0).get())
    return p

def words_(k, st): p = Pic(24, 30); course(p, k, 12, 15, 7.2, 0 if st == "weak" else .5); return p

def blood(k, st):
    p = Pic(38 if st == "weak" else 35, 30); course(p, k, 12.4, 15, 7.3, 0 if st == "weak" else .45); x = 28.2 if st == "weak" else 26.8
    R = 6.6 if st == "weak" else 5.7; cy = 18.4; tip = cy - R * 2.35; P = [(x, tip)] + [(x + np.sin(t) * R, cy - np.cos(t) * R) for t in np.linspace(.62, 2 * np.pi - .62, 32)]; m = p.pen().poly(P).get(); y = np.mgrid[0:m.shape[0], 0:m.shape[1]][0].astype(np.float32) / D
    if st == "weak":      # it brims over: splashes fly from it, and it runs
        q = p.pen()
        for a, r0, r1, w in ((-2.55, 7.6, 10.6, 2.4), (-.6, 7.6, 10.8, 2.6), (.35, 7.6, 10.4, 2.2)): q.line([(x + np.cos(a) * r0, cy + np.sin(a) * r0), (x + np.cos(a) * r1, cy + np.sin(a) * r1)], w, 3, 0, 0)
        s = q.get(); p.ink(np.clip(blur(s, .55 * D) * 2.4, 0, 1), .95); p.over(col("e02a1c"), s)
    drop_shadow(p, m); d, fc = rim(m); p.over(np.broadcast_to(col("efe4cc"), m.shape + (3,)), m)
    lvl = {"weak": -99, "resist": cy + .3, "immune": 99}[st]; f = m * np.clip((y - lvl) * D * .5 + .5, 0, 1); p.over(np.clip(col("d3221a" if st == "weak" else BLOOD)[None, None] * (1.05 + .32 * fc * np.exp(-d / 1.4))[..., None], 0, 1), f)
    if st == "resist": p.ink(p.pen().line([(x - R + .8, cy + .3), (x + R - .8, cy + .3)], .8, 3, .2, .2).get() * m, .8)
    p.ink(p.pen().line(P, 1.45, 3, 0, .15, closed=True).get(), .97)
    if st == "weak": p.over((1, .85, .78), p.pen().line([(x - 3.2, cy + .6), (x - 2.5, cy - 3.0)], 1.4, 3, 0, .3).get() * .8)
    if st == "immune": strike(p, (x - 7.2, cy + 6.2), (x + 7.2, cy - 8.6), 2.3)
    return p

SETS = {"numbers": numbers, "arrows": arrows, "bodies": bodies, "words": words_, "blood": blood}
if __name__ == "__main__":
    for n in sys.argv[1:] or SETS:
        for k in K.HUE:
            for st in STATES: SETS[n](k, st).save("signs/%s/%s_%s.png" % (n, k, st))
