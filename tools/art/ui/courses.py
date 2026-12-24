#!/usr/bin/env python3
"""What a foe is weak to, resists and is immune to, as marks small enough to stand by its vial all the time (2026-12-23).
The sign is the course's own (assets/art/icons/e_*.png), drawn large; the state is told by the shape it stands in, never by colour alone:
  weak     a wound burst open: a ragged bright star, the sign in full colour
  resist   a closed iron disc: heavy rim, the sign dulled in it
  immune   a square iron plate barred above and below, the bars' ends standing out past it, the sign shut in between
Run: python3 tools/art/ui/courses.py -> assets/art/ui/signs/burst/<course>_<state>.png, 30 stage px square at 6 px each
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
kit.D = 6.0; D = 6.0
S = 30; C = S / 2
HUE = {"fire": "e2521f", "frost": "4a94d6", "lightning": "e0a418", "water": "2f78b8", "toxin": "5aa030", "void": "8a5fd6", "physical": "8f959e"}
arc = lambda r, a0, a1, n=16, x=C, y=C: [(x + np.cos(t) * r, y + np.sin(t) * r) for t in np.linspace(a0, a1, n)]

def sign(p, k, s):
    """the course's sign, about 2s across, in one plane"""
    X = lambda pts: [(C + a * s, C + b * s) for a, b in pts]
    if k == "fire":
        p.poly(X([(-.08, -1.08), (.12, -.62), (.34, -.30), (.46, -.62), (.70, -.10), (.74, .38), (.46, .86), (0, 1.02), (-.50, .86), (-.76, .40), (-.68, -.04), (-.44, -.30), (-.34, -.02), (-.22, -.40)]))
    elif k == "frost":
        for i in range(6):
            a = i * np.pi / 3 + np.pi / 2; R = lambda u, v: (u * np.cos(a) - v * np.sin(a), u * np.sin(a) + v * np.cos(a))
            p.line(X([(0, 0), R(1.02, 0)]), s * .23, 1, 0, 0)
            for v in (1, -1): p.line(X([R(.52, 0), R(.86, .30 * v)]), s * .19, 1, 0, 0)
    elif k == "lightning":
        p.poly(X([(.22, -1.08), (-.56, .14), (-.06, .14), (-.36, 1.08), (.58, -.26), (.08, -.26), (.52, -1.08)]))
    elif k == "water":
        p.poly(X([(0, -1.08)] + [(np.sin(t) * .70, .34 - np.cos(t) * .70) for t in np.linspace(.75, 2 * np.pi - .75, 26)]))
    elif k == "toxin":
        for x, y in ((0, -.52), (-.46, .16), (.46, .16)): p.circle(C + x * s, C + y * s, s * .46)
        p.poly(X([(-.13, .2), (.13, .2), (.18, 1.06), (-.18, 1.06)]))
    elif k == "void":
        p.poly(X([(-.95, -.25), (-.45, -.35), (-.50, -.92), (-.05, -.55), (.35, -1.02), (.40, -.42), (1.0, -.42), (.58, .05), (.92, .55), (.38, .48), (.22, 1.04), (-.12, .56), (-.62, .88), (-.48, .30)]))
    else:   # a drawn sword, for blows of iron
        a = -np.pi / 4; R = lambda u, v: (u * np.cos(a) - v * np.sin(a), u * np.sin(a) + v * np.cos(a))
        p.poly(X([R(1.28, 0), R(1.02, -.19), R(-.42, -.19), R(-.42, .19), R(1.02, .19)])).poly(X([R(-.40, -.52), R(-.62, -.52), R(-.62, .52), R(-.40, .52)])).poly(X([R(-.55, -.12), R(-1.18, -.14), R(-1.18, .14), R(-.55, .12)]))
    return p

def hole(p, k, s):
    X = lambda pts: [(C + a * s, C + b * s) for a, b in pts]
    if k == "toxin":
        for x, y in ((0, -.52), (-.46, .16), (.46, .16)): p.circle(C + x * s, C + y * s, s * .19)
    if k == "fire": p.poly(X([(.02, .02), (.32, .46), (.20, .80), (0, .86), (-.24, .76), (-.28, .46)]))
    return p

def mark(k, st):
    p = Pic(S, S); h = px(S); y, x = np.mgrid[0:h, 0:h].astype(np.float32) / D; r = np.random.default_rng(3)
    if st == "weak":
        n = 9; pts = []
        for i in range(n):
            a = -np.pi / 2 + i * 2 * np.pi / n; q = 14.2 - (i % 2) * 1.0 - r.uniform(0, .5); pts += [(C + np.cos(a) * q, C + np.sin(a) * q), (C + np.cos(a + np.pi / n) * 10.0, C + np.sin(a + np.pi / n) * 10.0)]
        m = p.pen().poly(pts).get(); p.over((.02, .012, .01), blur(shift(m, .5 * D, .9 * D), .9 * D) * .75); d, fc = rim(m); rr = np.hypot(x - C, y - C)
        p.over(np.clip(col("fff0c4")[None, None] * (1.04 - .30 * np.clip((rr - 6) / 9, 0, 1) - .16 * np.exp(-d / 1.0) * (fc < 0))[..., None] * np.array([1, 1 - .0, 1.0]), 0, 1), m)
        p.ink(p.pen().line(pts, 1.25, 3, 0, .2, closed=True).get(), .97); s, c = 8.4, col(HUE[k]) if k != "physical" else col("6d747e")
    else:
        sq = lambda q: [(C - q, C - q), (C + q, C - q), (C + q, C + q), (C - q, C + q)]; shut = st == "immune"
        m = p.pen().poly(sq(10.6)).get() if shut else p.pen().circle(C, C, 11.6).get(); p.over((.02, .012, .01), blur(shift(m, .5 * D, .9 * D), .9 * D) * .75); rr = np.hypot(x - C, y - C); lt = np.clip(-((x - C) * .6 + (y - C) * .8) / 11.6, -1, 1)
        ir = iron(h, h, 5, "777b84", .25); p.over(np.clip(ir * (1.05 + .55 * lt)[..., None], 0, 1), m); p.over(col("1d1e22")[None, None] * (1 - .25 * lt)[..., None], p.pen().poly(sq(8.6)).get() if shut else p.pen().circle(C, C, 9.2).get())
        p.ink(p.pen().line(sq(10.6) if shut else arc(11.6, 0, 6.283, 50), 1.5, 3, 0, .2, closed=True).get(), .97); p.ink(p.pen().line(sq(8.6) if shut else arc(9.2, 0, 6.283, 40), .8, 4, 0, .2, closed=True).get(), .9)
        s = 6.0 if shut else 7.2; b = col(HUE[k]); g = b.mean(); c = np.clip((b * .62 + g * .38) * 1.05 + .07, 0, 1)
    g = sign(p.pen(), k, s).get(); g = np.clip(g - hole(p.pen(), k, s).get() * (0 if k == "fire" else 1), 0, 1)
    p.ink(np.clip(blur(g, .42 * D) * 2.4, 0, 1) * (1 if st == "weak" else .8), .95); d, fc = rim(g)
    p.over(np.clip(c[None, None] * (1 + .22 * np.exp(-d / .9) * np.clip(fc, 0, 1) - .22 * np.exp(-d / 1.1) * np.clip(-fc, 0, 1))[..., None], 0, 1), g)
    if k == "void": p.over(col("120c1c"), sign(p.pen(), k, s * .60).get())
    if k == "fire" and st == "weak": p.over(col("f6b23c"), hole(p.pen(), k, s).get())
    if st == "immune":
        for y0 in (C - 9.4, C + 9.4):
            P = [(1.8, y0), (S - 1.8, y0)]; e = p.pen(); q = p.pen()
            e.poly([(.9, y0 - 3.3), (S - .9, y0 - 3.3), (S - .9, y0 + 3.3), (.9, y0 + 3.3)]); q.poly([(1.9, y0 - 2.2), (S - 1.9, y0 - 2.2), (S - 1.9, y0 + 2.2), (1.9, y0 + 2.2)]); p.ink(e.get(), 1)
            t = np.clip((y - y0 + 2.2) / 4.4, 0, 1); p.over(np.clip(iron(h, h, int(y0), "b9bdc6", .2) * (1.12 - .4 * t)[..., None], 0, 1), q.get()); p.ink(p.pen().circle(5.2, y0, .95).circle(S - 5.2, y0, .95).get(), .9)
    p.save("signs/burst/%s_%s.png" % (k, st))

if __name__ == "__main__":
    for k in HUE:
        for st in ("weak", "resist", "immune"): mark(k, st)
