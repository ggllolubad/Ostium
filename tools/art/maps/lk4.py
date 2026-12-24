"""lk4: signs after the second review: rock with beds and a cave, the wreckers' beach, a whale's bones, four men and a coffin, stones for a ship, a sick stag, flowers gone over"""
from lk3 import *
def rock(l, top, face, y, sd=1, cave=None, lean=.34, tone=.34):
    """a cliff all of one piece: its worn top, its broken face, slanting beds from edge to edge with ledges in shade, foam along the foot"""
    r = rng(sd); t = outline(top, 2.2, 9, sd, False, .8); f = outline(face, 2.6, 8, sd + 1, False, .9); body = np.vstack([t, f, [(top[0][0], y)]]); l.form(body, 1.2, tone); pg = sg.Polygon(body).buffer(0); x0, y0, x1, y1 = pg.bounds
    for i, b in enumerate(np.arange(y0 + 10, y1 + (x1 - x0) * lean, 15)):
        b += r.uniform(-3, 3); X = np.linspace(x0 - 4, x1 + 4, 40); ln = pg.intersection(sg.LineString(np.c_[X, b - (X - x0) * lean + 3 * np.sin(X / 23. + i * 2)]))
        for g in getattr(ln, 'geoms', [ln]):
            if g.is_empty or g.geom_type != 'LineString' or g.length < 14: continue
            p = np.array(g.coords); bl(l, p, 2.0 if i % 2 else 2.8, 1, .16)
            n = len(p); a, c = sorted(r.integers(0, n, 2))
            if c - a > 3: q = p[a:c + 1]; o = np.vstack([q, (q + np.c_[np.zeros(len(q)), r.uniform(5, 10, len(q))])[::-1]]); o = sg.Polygon(o).buffer(0).intersection(pg); [l.hat(np.array(k.exterior.coords), 78, 3., 1.7, 1, .3, cut=.3) for k in getattr(o, 'geoms', [o]) if k.geom_type == 'Polygon' and k.area > 10]
    fx = np.sign(face[-1][0] - top[0][0]); fc = np.vstack([f, (f - (fx * 26, -4))[::-1]]); l.hat(fc, 84, 3.4, 2.4, 1, .3, cut=.2); bl(l, t, 3.6, 1, .02); bl(l, f, 3.6, 1, .02)
    if cave: x, w, h = cave; q = [(x - w, y)] + list(spline([(x - w * .9, y - h * .5), (x - w * .3, y - h), (x + w * .5, y - h * .86), (x + w, y - h * .3)], 5)) + [(x + w * 1.1, y)]; l.wipe(np.array(q) + (0, 1)); l.blk(q); l.cv([(x - w * 1.3, y - h * .5), (x - w * .4, y - h * 1.24), (x + w * .7, y - h * 1.05)], 2)
    xs = np.arange(min(x0, face[-1][0]) + 6, max(x1, face[-1][0]) + 14, 15); [l.cv([(x, y + 3), (x + 4, y - 4 - 3 * (i % 2)), (x + 10, y - 3), (x + 13, y + 4)], 2.2) for i, x in enumerate(xs)]
def seastack(l, x, y, w, h, sd=1):
    """rock left standing in the sea, a hole worn through it"""
    o = outline([(x - w * .52, y), (x - w * .46, y - h * .42), (x - w * .30, y - h * .80), (x - w * .06, y - h * .96), (x + w * .22, y - h * .90), (x + w * .40, y - h * .58), (x + w * .72, y - h * .30), (x + w * .80, y)], 2.4, 7, sd, False, .9); l.form(np.vstack([o, [(x + w * .80, y)]]), 1, .34); bl(l, o, 3.2, 1, .02); g = spline([(x + w * .10, y), (x + w * .14, y - h * .34), (x + w * .34, y - h * .42), (x + w * .52, y - h * .22), (x + w * .56, y)], 5); l.wipe(g); l.ln(g, 2.6)
    l.hat([(x + w * .02, y - h * .94), (x + w * .24, y - h * .88), (x + w * .40, y - h * .58), (x + w * .14, y - h * .40), (x + w * .06, y)], 74, 3.6, 2.2, 1, cut=.3); [bl(l, [(x - w * a, y - h * b), (x + w * c, y - h * (b + .13))], 2) for a, b, c in ((.44, .30, .06), (.38, .52, .10), (.26, .72, .12))]; [l.cv([(x + u * w, y + 3), (x + u * w + 5, y - 5), (x + u * w + 12, y + 2)], 2.2) for u in np.arange(-.6, .85, .22)]
def fire(l, x, y, s, sd=1):
    """a fire of ship's timber: tongues that lick and break off, no outline round the whole; what burns is left for the yellow (l.fire: tongues, l.core: their hearts)"""
    f = lambda p: tr(p, x, y, s); T = [[(-.40, -.10), (-.50, -.40), (-.34, -.66), (-.42, -.92), (-.16, -.66), (-.10, -.36), (-.16, -.08)], [(-.22, -.08), (-.26, -.48), (-.02, -.86), (-.10, -1.42), (.20, -1.02), (.22, -.62), (.16, -.08)], [(.08, -.08), (.10, -.42), (.30, -.62), (.38, -1.06), (.50, -.66), (.46, -.34), (.34, -.08)]]
    T = [f(spline(q, 6)) for q in T]; [l.wipe(q) for q in T]
    for q, (a, b, c, d) in zip(T, ((0, .62, .70, 1.), (.04, .50, .58, .84), (.40, .66, .72, 1.))): n = len(q); [l.ln(q[int(n * u):max(int(n * v), int(n * u) + 3)], 1.9, 1, .3, .9) for u, v in ((a, b), (c, d))]
    l.fire = getattr(l, 'fire', []) + T; l.core = getattr(l, 'core', []) + [f(spline(q, 5, True)) for q in ([(-.10, -.10), (-.08, -.42), (.06, -.74), (.12, -.40), (.06, -.10)], [(-.34, -.12), (-.32, -.36), (-.24, -.48), (-.20, -.26), (-.22, -.12)], [(.20, -.12), (.24, -.34), (.38, -.54), (.36, -.28), (.30, -.12)])]
    [l.ln(f([(u, v), (u + .03, v - .09)]), 1.8, 1, .1, .6) for u, v in ((-.30, -1.12), (.22, -1.30), (.44, -1.20), (.06, -1.62))]; l.hearth = (x, y - s * .45, s)
    [l.form(limb(l, f([a])[0], f([b])[0], s * .11, s * .07, sd + i)[1], 1.6, 0, black=1) for i, (a, b) in enumerate((((-.66, .02), (.30, -.24)), ((.62, .02), (-.36, -.26)), ((-.16, .04), (.10, -.30))))]; l.cv(f([(.12, -1.75), (.34, -2.05), (.10, -2.4), (.40, -2.8)]), 2., .7)
def rowboat(l, x, y, s, fx=1):
    """drawn up on the sand, heeled"""
    f = lambda p: tr(p, x, y, s, -7 * fx, fx); o = f(spline([(-1, -.42), (-.5, -.32), (.1, -.32), (.72, -.44), (.98, -.60), (.80, -.12), (.40, .04), (-.5, .04), (-.86, -.12)], 5, True)); l.form(o, 2.8, .4); l.hat(o, 8, 5, 1.3); l.blk(f(spline([(-.92, -.40), (-.4, -.31), (.2, -.31), (.90, -.54), (.4, -.40), (-.4, -.42)], 4, True))); l.ln(f([(-.3, -.4), (-.9, .10)]), 2.4)
def haul(l, x, y, s, fx=1):
    """a wrecker leaning on a rope: thin, in line, no block"""
    f = lambda p: tr(p, x, y, s, 0, fx); [l.ln(f(p), s * .085, 1, .2, .3) for p in ([(-.10, -.44), (-.02, -.22), (-.26, 0)], [(-.08, -.44), (.14, -.24), (.16, 0)])]; l.form(f(spline([(-.18, -.42), (-.02, -.66), (.16, -.78), (.26, -.70), (.10, -.52), (.0, -.38)], 4, True)), 1.8, 0, black=1); l.blk(f(G.arc(.30, -.84, .085, .095, 0, 340, 10))); l.ln(f([(.18, -.70), (.46, -.60)]), s * .06, 1, .2, .3)
def bones4(l, x, y, s, fx=1):
    """a whale's bones half sunk in the sand: a heavy spine, ribs that all spring from it one way, the long bowed jaws"""
    f = lambda p: tr(p, x, y, s, 0, fx); sp = spline([(-1.10, .02), (-.80, -.05), (-.40, -.12), (.05, -.14), (.42, -.10)], 10); P = f(sp)
    for i in range(7):      # each a tusk: thick where it leaves the spine, bent back, its point free
        u = -.66 + i * .165; H = .74 * np.sin((i + 1.6) / 8.6 * np.pi) ** .75; b = f(spline([(u, -.10), (u - .13, -.10 - H * .34), (u - .12, -.10 - H * .72), (u + .04, -.10 - H)], 8)); n = len(b); t = np.linspace(0, 1, n); d = np.gradient(b, axis=0); d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]; N = np.c_[-d[:, 1], d[:, 0]] * (s * (.036 - .026 * t))[:, None]
        if i == 4: b, N = b[:n // 2], N[:n // 2]
        l.form(np.vstack([b + N, (b - N)[::-1]]), 2.2, 0); q = b + N * .4 * fx; l.ln(q[1:-2], 1.6, .8)
    for i, q in enumerate(P[::3]): k = s * (.034 + .042 * min(1, i / 9.)); l.form(tr([(-.8, -.5), (-.2, -.9), (.6, -.6), (.8, .5), (.1, .9), (-.7, .6)], *q, k), 2., .35)
    bl(l, f([(-1.24, .10), (-.7, .05), (0, .06), (.6, .05), (1.60, .08)]), 2.6, 1, .04)
    # the skull: a small round case, then a beam as long as the back, bowed; under it the jaw, a second bow, fallen open
    l.cv(f([(.60, .02), (.86, .03), (1.20, -.03), (1.50, .05)]), 4.6); l.cv(f([(.64, .05), (.92, .075), (1.24, .04), (1.46, .07)]), 2.4, .8)
    l.form(f(spline([(.46, -.04), (.45, -.20), (.54, -.31), (.68, -.32), (.80, -.27), (1.00, -.30), (1.24, -.25), (1.44, -.12), (1.54, .02), (1.42, -.05), (1.22, -.14), (1.00, -.17), (.82, -.14), (.72, -.04), (.60, .0)], 5, True)), 2.8, .2); bl(l, f(spline([(.80, -.21), (1.02, -.24), (1.24, -.19), (1.42, -.08)], 5)), 1.6, 1, .04); l.blk(f(spline([(.60, -.10), (.68, -.15), (.75, -.12), (.69, -.06)], 4, True))); l.hat(f([(.47, -.05), (.46, -.18), (.58, -.12), (.62, -.01)]), 72, 3.2, 1.4)
    l.ln(f([(-.95, .16), (-.62, .14)]), 1.8); l.ln(f([(.1, .15), (.5, .14)]), 1.8)
def man(l, x, y, h, bend=.18, step=.16, arm=(.16, -1.02), w=2.3, stumble=False):
    """a thin man in a hood and a long coat, in line only"""
    hip, sh = A(0, -.46), A(bend, -.78)
    if stumble: hip, sh = A(-.06, -.38), A(.20, -.64)
    f = lambda p: tr(p, x, y, h); K = [[hip, hip + (step * .7, .21), (step, 0), (step + .08, 0)], [hip, hip + (-step * .3, .22), (-step * 1.1, 0), (-step * 1.1 + .08, 0)]]
    if stumble: K = [[hip, hip + (.22, .14), (.10, 0), (.20, 0)], [hip, hip + (-.10, .20), (-.34, .0), (-.28, -.02)]]
    [l.ln(f(k), w, 1, .2, .15) for k in K]; n = A(-(sh - hip)[1], (sh - hip)[0]) * .30; l.form(f(outline([hip - n * 1.35 + (0, .10), sh - n * .8, sh + n * .8, hip + n * 1.35 + (0, .10)], .008, .08, int(x))), w, 0); l.ln(f([hip + (0, .06), (hip + sh) / 2]), 1.3, .8); c = sh + (.05, -.10); l.form(f(np.array(G.arc(c[0], c[1], .078, .092, 0, 330, 10))), w, 0); l.ln(f([sh + (-.02, .03), (sh + A(*arm)) / 2 + (.03, .03), A(*arm)]), w, 1, .15, .2)
def funeral4(l, x, y, s):
    """four men, one coffin, the third has lost his footing; the priest goes before with a lantern; the grave is dug"""
    f = lambda p: tr(p, x, y, s); cf = f([(-1.52, -.88), (-1.30, -1.05), (1.26, -1.14), (1.50, -1.00), (1.30, -.80), (-1.34, -.72)])
    for i, (u, st) in enumerate(((-1.08, 0), (-.34, 0), (.42, 1), (1.08, 0))): man(l, *f([(u, 0)])[0], s * (.96 if not st else .94), .10, .15 + .03 * (i % 2), (.18, -.90 - .03 * i) if not st else (.22, -.92), 2.3, bool(st))
    l.form(cf, 2.8, 0); bl(l, f([(-1.44, -.84), (1.42, -.95)]), 1.7); l.ln(f([(-1.30, -1.05), (-1.30, -.86)]), 1.4); l.ln(f([(1.26, -1.14), (1.28, -.94)]), 1.4); [l.ln(f([(u, -.93 - .02 * u), (u + .02, -.80 - .02 * u)]), 1.2, .8) for u in (-.7, .0, .7)]
    q = f([(2.10, 0)])[0]; man(l, *q, s * 1.0, .03, .10, (.30, -.62), 2.3); l.form(tr([(.24, -.60), (.38, -.60), (.40, -.40), (.22, -.40)], *q, s), 1.8, 0); l.blk(tr(spline([(.31, -.55), (.35, -.47), (.31, -.42), (.27, -.47)], 3, True), *q, s))
    g = f([(2.72, .06), (2.88, -.12), (3.60, -.12), (3.50, .06)]); l.form(g, 2.3, 0); l.hat(g, 74, 3., 1.8, 1); heap(l, *f([(4.10, .04)])[0], s * .46, s * .34, 4, .3); bl(l, f([(4.06, -.26), (4.28, -.86)]), 2.4, 1, 0)
def stonering(l, x, y, w, sd=1):
    """no door: a low mound with a round of standing stones, some down"""
    r = rng(sd); c = np.c_[x + w * .52 * np.linspace(-1, 1, 20), y - w * .16 - w * .20 * np.cos(np.linspace(-1.5, 1.5, 20)) ** .7]; l.form(c, 2.4, .3); l.hat(np.vstack([c[11:], [(x + w * .08, y - w * .16)]]), 62, 4.2, 1.5, cut=.4)
    for k in sorted(range(13), key=lambda k: np.sin(k / 13 * 2 * np.pi + .3)):
        a = k / 13 * 2 * np.pi + .3; px, py = x + w * np.cos(a), y - w * .14 + w * .17 * np.sin(a); d = .78 + .30 * np.sin(a); h = w * r.uniform(.26, .40) * d; b = w * .085 * d
        if k in (3, 9): l.form(tr(outline([(-1.6, 0), (-1.4, -.7), (1.3, -.8), (1.7, 0)], .1, .4, k), px, py, b), 2.2, .3); continue
        o = tr(outline([(-b, 0), (-b * .9, -h * .8), (-b * .1, -h), (b * .8, -h * .86), (b, 0)], .5, 4, k), px, py, 1, r.uniform(-9, 9)); l.form(o, 2.4, 0); l.hat(np.vstack([o[len(o) // 2:], [(px, py)]]), 78, 3.4, 1.6, cut=.3)
def shipgrave(l, x, y, w, sd=1):
    """stones set up in the shape of a ship, tall at stem and stern, the mast gone; a low swell in the ground under it"""
    r = rng(sd); n = 11; P = []
    for sg_ in (-1, 1):
        for i in range(n): t = i / (n - 1) * 2 - 1; P.append((x + w * t, y - w * .13 + sg_ * w * .20 * (1 - t * t) ** .8, t))
    l.cv([(x - w * 1.2, y + 2), (x - w * .6, y - w * .10), (x, y - w * .16), (x + w * .6, y - w * .10), (x + w * 1.2, y + 2)], 1.7, .8)
    for px, py, t in sorted(P, key=lambda q: q[1]):
        h = w * (.14 + .34 * abs(t) ** 2.6) * r.uniform(.88, 1.12); b = w * (.040 + .018 * abs(t)); o = tr(outline([(-b, 0), (-b * .8, -h * .85), (b * .2 * np.sign(t + .01), -h), (b * .8, -h * .8), (b, 0)], .5, 4, int(px) % 90), px, py, 1, 10 * t + r.uniform(-4, 4)); l.form(o, 2.3, 0); l.hat(np.vstack([o[len(o) // 2:], [(px, py)]]), 78, 3.2, 1.5, cut=.3)
    l.form(limb(l, (x, y - w * .10), (x + w * .02, y - w * .46), w * .035, w * .028, 2)[1], 2, .3); l.ln([(x - w * .02, y - w * .46), (x + w * .01, y - w * .53), (x + w * .035, y - w * .45)], 1.8)
def stag4(l, x, y, s, fx=1, graze=False):
    """a stag that is not well: shoulder, hock and hollow flank in line, the fungus on it hatched, one antler budding with it"""
    f = lambda p: tr(p, x, y, s, 0, fx); far = [[(-.42, -.46), (-.36, -.32), (-.44, -.22), (-.40, 0), (-.34, 0), (-.36, -.21), (-.26, -.34), (-.26, -.44)], [(.30, -.44), (.30, -.24), (.27, 0), (.33, 0), (.37, -.24), (.40, -.42)]]
    for q in far: l.form(f(spline(q, 4)), 1.8, .35)
    if graze: hd = [(.44, -.66), (.58, -.50), (.70, -.30), (.80, -.12), (.90, -.03), (.84, .0), (.74, -.02), (.64, -.12), (.56, -.24), (.46, -.36)]; at = A(.655, -.20); an = 58
    else: hd = [(.40, -.74), (.50, -.92), (.56, -1.04), (.66, -1.08), (.74, -1.02), (.86, -.92), (.90, -.86), (.84, -.82), (.70, -.86), (.64, -.84), (.60, -.70), (.54, -.54), (.46, -.40)]; at = A(.62, -1.07); an = 0
    b = [(-.60, -.60), (-.48, -.70), (-.30, -.72), (-.08, -.66), (.14, -.67), (.30, -.72)] + hd + [(.42, -.28), (.44, -.12), (.42, 0), (.35, 0), (.35, -.14), (.30, -.30), (.20, -.38), (.02, -.35), (-.14, -.42), (-.26, -.42), (-.30, -.34), (-.44, -.24), (-.50, -.19), (-.52, -.08), (-.50, 0), (-.57, 0), (-.60, -.10), (-.58, -.21), (-.54, -.32), (-.60, -.44)]
    b = spline(b, 4, True); l.form(f(b), 2.6, 0); [bl(l, f(spline(q, 5)), 1.7, 1, .06) for q in ([(.18, -.62), (.12, -.50), (.22, -.38)], [(-.34, -.62), (-.24, -.52), (-.28, -.40)])]; [l.ln(f([(u, -.60), (u + .03, -.48), (u - .01, -.40)]), 1.3, .85) for u in (-.12, -.04, .04)]
    l.hat(f([(-.14, -.42), (.02, -.36), (.20, -.38), (.30, -.30), (.28, -.48), (.0, -.46)]), 62, 3.6, 1.3); [l.form(f(tr([(-1, .1), (-.5, -.7), (.5, -.75), (1, .1), (.2, .3)], u, v, .065)), 1.6, .5) for u, v in ((-.30, -.71), (-.18, -.70), (.02, -.66))]; l.cv(f([(-.60, -.60), (-.67, -.52), (-.64, -.44)]), 2.2); l.blk(f(G.arc(at[0] + (.055 if not graze else .06), at[1] + (.075 if not graze else .06), .017, .017, 0, 330, 7)))
    h = lambda p: f(tr(np.array(p), at[0], at[1], 1., an)); [l.cv(h(p), 2.4 if i < 2 else 1.7) for i, p in enumerate(([(0, 0), (-.10, -.16), (-.09, -.34), (.02, -.48)], [(.02, .0), (.03, -.18), (.13, -.32), (.28, -.38)], [(-.095, -.20), (-.22, -.26), (-.26, -.36)], [(-.08, -.34), (-.18, -.44)], [(.06, -.24), (.18, -.22)], [(.14, -.32), (.16, -.45)]))]; [l.form(h(tr([(-1, .1), (-.4, -.7), (.5, -.7), (1, .1)], u, v, .05)), 1.4, .5) for u, v in ((-.10, -.24), (-.02, -.44))]; l.cv(f([(at[0] - .06, at[1] + .04), (at[0] - .17, at[1] + .0), (at[0] - .10, at[1] + .07)]), 1.7)
def wilt(l, x, y, h, fx=1, sd=1):
    """a flower gone over: the stalk has given, the head hangs, split petals drag, seed runs out of it"""
    r = rng(sd); f = lambda p: tr(p, x, y, h, 0, fx); st = spline([(0, 0), (.02, -.40), (.10, -.78), (.30, -.92), (.46, -.80), (.50, -.66)], 7); l.ln(f(st), 2.6, 1, .3, .3)
    for i, (a, k) in enumerate(((62, .34), (84, .42), (104, .30), (126, .38), (40, .24))): c = tr(spline([(0, 0), (.30, -.10), (.72, -.13), (1.0, -.02), (.80, .03), (.94, .10), (.60, .13), (.24, .09)], 4, True), .50, -.58, k, a); l.form(f(c), 1.9, .3); l.ln(f(tr([(.1, 0), (.62, 0)], .50, -.58, k, a)), 1.1, .8)
    b = spline([(.42, -.70), (.50, -.72), (.60, -.68), (.62, -.56), (.52, -.50), (.40, -.56)], 4, True); l.form(f(b), 2.2, .3); l.hat(f(b), 40, 3., 1.3, cross=True); [l.blk(f(G.arc(.44 + r.uniform(-.14, .22), -.10 + r.uniform(-.14, .12), .016, .020, 0, 330, 6))) for _ in range(9)]
    l.form(f(spline([(.02, -.30), (-.14, -.36), (-.32, -.26), (-.38, -.08), (-.26, -.16), (-.12, -.20)], 4, True)), 1.8, .3); l.ln(f([(.02, -.30), (-.18, -.28), (-.34, -.12)]), 1.1, .8)
