"""lk: bold signs for the lands, in stage units. T(P) gives a pen a second layer (tone). Everything in front wipes what is behind it."""
import os, numpy as np, cv2, shapely.geometry as sg, shapely.affinity as sa
from mk import *
A = lambda *p: np.array(p, float)
class L:
    def __init__(s, sh, sd=1, wt=1.):
        s.P = sh.pen(sd); s.sh = sh; s.P.fill = (lambda *a, **k: None) if os.environ.get('MAP_BLANK') else s.P.fill; s.r = rng(sd + 77); s.t = np.zeros_like(s.P.a); s.wt = wt
    def tone(s, poly, k):
        a = s.P.a; s.P.a = s.t; s.P.fill(poly, k); s.P.a = a
    def wipe(s, poly):
        s.P.wipe(poly); a, b = s.P.a, s.P.red; s.P.a = s.t; s.P.wipe(poly); s.P.a = a
    def ln(s, p, w=2., k=1., amp=.35, tp=.5, close=False): s.P.line(p, w * s.wt, k, amp, tp, closed=close, step=4)
    def cv(s, p, w=2., k=1., amp=.3, tp=.5, n=8, close=False): s.ln(spline(p, n, close), w, k, amp, tp, close)
    def blk(s, poly, k=1.): s.P.fill(np.asarray(poly, float), k)
    def hat(s, poly, ang=60, sp=4., w=.9, k=.8, jit=.25, cut=0., cross=False):
        """strokes across a form, clipped to it; cut: how much of each stroke is left off at its far end"""
        pg = sg.Polygon(np.asarray(poly)).buffer(0)
        if pg.is_empty: return
        c = pg.centroid; a = np.radians(ang); d = A(np.cos(a), np.sin(a)); n = A(-d[1], d[0]); R = max(pg.bounds[2] - pg.bounds[0], pg.bounds[3] - pg.bounds[1]) * .8 + 5
        for t in np.arange(-R, R, sp):
            q = A(c.x, c.y) + n * (t + s.r.uniform(-jit, jit) * sp); l = pg.intersection(sg.LineString([q - d * R, q + d * R]))
            for g in getattr(l, 'geoms', [l]):
                if g.is_empty or g.geom_type != 'LineString' or g.length < 1.5: continue
                p = np.array(g.coords); 
                if cut: p[1] = p[0] + (p[1] - p[0]) * (1 - cut * s.r.uniform(.4, 1.3))
                s.P.line(p, w * s.wt * s.r.uniform(.75, 1.2), k * s.r.uniform(.8, 1), .15, .9, step=4)
        if cross: s.hat(poly, ang + 68, sp * 1.15, w, k * .9, jit, cut)
    def form(s, poly, w=2., tone=0., hat=None, k=1., amp=.35, wipe=True, black=0.):
        p = np.asarray(poly, float)
        if wipe: s.wipe(p)
        if tone: s.tone(p, tone)
        if black: s.blk(p, black)
        if hat: s.hat(p, **hat)
        s.ln(p, w, k, amp, .2, True)
def tr(p, x, y, s=1., a=0, fx=1):
    p = np.asarray(p, float) * s * A(fx, 1); a = np.radians(a); c, q = np.cos(a), np.sin(a); return np.c_[p[:, 0] * c - p[:, 1] * q + x, p[:, 0] * q + p[:, 1] * c + y]
# ---------------- buildings
def lancet(l, x, y, w, h, k=1.):
    p = [(x - w / 2, y), (x - w / 2, y - h * .62), (x - w * .3, y - h * .86), (x, y - h), (x + w * .3, y - h * .86), (x + w / 2, y - h * .62), (x + w / 2, y)]; l.blk(p, k)
def tower(l, x, y, w, h, sp, tone=0., broken=0, cross=True):
    """foot at y; w wide, h to the eaves, sp the spire's height; lit from the left"""
    r = l.r; t = y - h; b = [(x - w / 2, y), (x - w / 2 + .5, t), (x + w / 2 - .5, t), (x + w / 2, y)]
    if broken: b = [(x - w / 2, y), (x - w / 2 + .5, t + h * .10), (x - w * .28, t + h * .02), (x - w * .12, t + h * .16), (x + w * .10, t + h * .09), (x + w * .2, t + h * .25), (x + w / 2 - .5, t + h * .30), (x + w / 2, y)]
    l.form(b, 2.1, tone); l.hat([(x + w * .12, y), (x + w * .12, t + (h * .3 if broken else 0)), (x + w / 2, t + (h * .32 if broken else 0)), (x + w / 2, y)], 80, 2.6, .9)
    for f in (.34, .68): l.ln([(x - w / 2 - 1, y - h * f), (x + w / 2 + 1, y - h * f)], 1.2)
    for f in ((.42, .76) if not broken else (.42,)): lancet(l, x - w * .13, y - h * f, w * .16, h * .17); lancet(l, x + w * .16, y - h * f, w * .16, h * .17)
    if not broken:
        l.form([(x - w * .56, t), (x, t - sp), (x + w * .56, t)], 2.1, tone); l.hat([(x + w * .05, t), (x, t - sp), (x + w * .56, t)], 100, 2.4, .9); 
        for i in range(1, 4): f = i / 4.; l.ln([(x - w * .56 * (1 - f), t - sp * f), (x + w * .1, t - sp * f + 1.5)], .8, .8)
        if cross: l.ln([(x, t - sp), (x, t - sp - 11)], 1.6, 1, 0); l.ln([(x - 3.6, t - sp - 7), (x + 3.6, t - sp - 7)], 1.5, 1, 0)
def church(l, x, y, s, tone=0., ruin=False):
    """a cathedral seen from the south west: nave to the right, two west towers; s = height of the towers' eaves"""
    r = l.r; n0, n1 = x + s * .10, x + s * 1.75; e = y - s * .62; rd = y - s * .98
    if not ruin:
        l.form([(n0, y), (n0, e), (n1, e), (n1, y)], 2., tone); l.form([(n0, e), (n0 + s * .10, rd), (n1 - s * .10, rd), (n1 + 1, e)], 2., tone); l.hat([(n0, e), (n0 + s * .10, rd), (n1 - s * .10, rd), (n1, e)], 78, 3.1, .85)
        l.ln([(n0 + s * .1, rd), (n1 - s * .1, rd)], 2.8)
    else:   # the roof is gone: ribs stand open
        l.form([(n0, y), (n0, e - s * .05), (n0 + s * .3, e + s * .02), (n0 + s * .42, e + s * .14), (n0 + s * .62, e + s * .06), (n0 + s * .9, e + s * .1), (n0 + s * 1.0, e + s * .3), (n0 + s * 1.2, e + s * .26), (n1 - s * .1, e + s * .36), (n1, y)], 2., tone)
        for i in range(5): q = n0 + s * (.22 + .27 * i); hh = s * (.50 - .055 * i) * (.55 if i == 3 else 1); l.cv([(q - s * .12, e + s * .1), (q - s * .1, e - hh * .45), (q + s * .02, e - hh)], 2.4, 1); l.cv([(q + s * .15, e + s * .12), (q + s * .13, e - hh * .4), (q + s * .02, e - hh)] if i % 2 == 0 else [(q + s * .15, e + s * .12), (q + s * .14, e - hh * .3)], 2.4, 1)
    for i in range(6):
        q = n0 + s * (.2 + .255 * i); 
        if q > n1 - 5: break
        lancet(l, q + s * .06, y - s * .14, s * .085, s * (.36 if not ruin or i < 3 else .2)); f = [(q + s * .16, y), (q + s * .16, e + s * .12 + (s * .2 if ruin and i > 2 else 0)), (q + s * .20, e + s * .10 + (s * .2 if ruin and i > 2 else 0)), (q + s * .22, y)]; l.form(f, 1.3, tone)
    l.hat([(n0, y), (n0, y - s * .1), (n1, y - s * .1), (n1, y)], 20, 2.6, .8)
    tower(l, x + s * .13, y + s * .03, s * .30, s * 1.02, s * .62, tone, broken=ruin); tower(l, x - s * .22, y + s * .05, s * .32, s * 1.05, s * .72, tone, cross=not ruin)
    if not ruin: l.form([(x - s * .06, y + s * .04), (x - s * .06, y - s * .72), (x - s * .02, y - s * .86), (x + s * .02, y - s * .72), (x + s * .02, y + s * .04)], 1.5, tone)
def house(l, x, y, s, tone=0., fx=1):
    w, h = s * .8, s * .42; l.form(tr([(0, 0), (0, -h), (w, -h), (w, 0)], x, y, 1, 0, fx), 1.6, tone); l.form(tr([(-.08 * s, -h), (.14 * s, -h - .42 * s), (w - .06 * s, -h - .42 * s), (w + .08 * s, -h)], x, y, 1, 0, fx), 1.7, tone); l.hat(tr([(-.08 * s, -h), (.14 * s, -h - .42 * s), (w - .06 * s, -h - .42 * s), (w + .08 * s, -h)], x, y, 1, 0, fx), 76, 2.8, .8); l.blk(tr([(w * .3, 0), (w * .3, -h * .6), (w * .5, -h * .6), (w * .5, 0)], x, y, 1, 0, fx)); l.hat(tr([(w * .62, 0), (w * .62, -h), (w, -h), (w, 0)], x, y, 1, 0, fx), 84, 2.4, .8)
def waves(l, x0, x1, y, s=26, w=2., k=1., rows=1, gap=11, amp=.30):
    for j in range(rows):
        o = []; x = x0 + (j % 2) * s * .5 + l.r.uniform(-3, 3)
        while x < x1 - 2:
            q = s * l.r.uniform(.8, 1.2); n = np.linspace(0, np.pi, 8); o += [(x + q * i / 7, y + j * gap - np.sin(i / 7 * np.pi) ** .8 * s * amp) for i in range(8)]; x += q
        if len(o) > 2: l.ln(o, w * (1 - .16 * j), k * (1 - .14 * j), .2)
def plume(l, x, y, h, dx, w0=4, w1=30, tone=.8, sd=1, lines=5):
    """a rope of smoke, leaning; drawn as a turning body with an outline"""
    r = rng(sd); n = 26; t = np.linspace(0, 1, n); cx = x + dx * t ** 1.5 + np.sin(t * 9 + sd) * w1 * .20 * t; cy = y - h * t ** .92; w = w0 + (w1 - w0) * t ** 1.1 * (1 + .28 * np.sin(t * 21 + sd * 2)); a = np.c_[cx - w * .5, cy]; b = np.c_[cx + w * .5, cy + w * .12]
    pg = np.vstack([a, b[::-1]]); l.wipe(pg); l.tone(pg, tone); l.ln(a, 1.8, 1, .5, .9); l.ln(b, 1.4, .9, .5, .9)
    for i in range(lines): f = (i + 1) / (lines + 1); s0 = r.uniform(.0, .3); m = t > s0; l.ln((a + (b - a) * f)[m] + np.c_[np.sin(t * 13 + i * 2) * w * .06, 0 * t][m], 1.0, .85, .3, .95)
def bell(l, x, y, s, tone=0., a=0):
    p = spline([(-.56, .0), (-.50, -.10), (-.42, -.26), (-.385, -.50), (-.37, -.74), (-.30, -.92), (-.16, -1.02), (0, -1.04), (.16, -1.02), (.30, -.92), (.37, -.74), (.385, -.50), (.42, -.26), (.50, -.10), (.56, .0)], 6); q = tr(p, x, y, s, a); f = lambda z: tr(z, x, y, s, a)
    l.form(f(spline([(-.20, -1.0), (-.24, -1.16), (-.14, -1.28), (0, -1.32), (.14, -1.28), (.24, -1.16), (.20, -1.0), (.12, -1.0), (.14, -1.13), (.07, -1.20), (0, -1.21), (-.07, -1.20), (-.14, -1.13), (-.12, -1.0)], 4)), 2.2, tone)
    lip = f(spline([(.56, 0), (.30, .085), (0, .11), (-.30, .085), (-.56, 0)], 7)); l.form(np.vstack([q, lip]), 3.2, tone); l.hat(f([(.10, .08), (.10, -1.02), (.30, -.92), (.37, -.74), (.385, -.50), (.42, -.26), (.56, 0), (.3, .08)]), 86 + a, 4.2, 1.5); l.hat(f([(.27, .06), (.25, -.94), (.37, -.74), (.385, -.50), (.42, -.26), (.56, 0), (.3, .08)]), 40 + a, 4.6, 1.3)
    for u, w, b in ((-.12, 2.4, .115), (-.20, 1.5, .10), (-.62, 1.8, .085), (-.70, 1.3, .08), (-.86, 1.6, .07)): v = np.interp(-u, [0, .10, .26, .50, .74, .92], [.55, .50, .42, .385, .37, .30]); l.cv(f([(-v, u), (-v * .5, u + b * .8), (0, u + b), (v * .5, u + b * .8), (v, u)]), w)
    for i, u in enumerate(np.linspace(-.30, .30, 9)): l.ln(f([(u, -.60 + .05 * (1 - (u / .37) ** 2)), (u + .01, -.52 + .05 * (1 - (u / .37) ** 2))]), 2.0, .95, .3)
    cr_ = [(-.13, .10), (-.11, -.06), (-.17, -.18), (-.10, -.30), (-.15, -.42)]; l.ln(f(cr_), 3.2, 1, .5, .8)
def pyre(l, x, y, s, tone=0., smoke=True, sd=1, lean=60):
    """a stake in its wood, an iron ring and chain on it, and what goes up from it"""
    r = rng(sd)
    if smoke: plume(l, x - .02 * s, y - s * .46, s * 1.25, lean, s * .20, s * .52, tone, sd, 4)
    for i in range(5):      # tongues behind the post
        u = (i - 2) / 2.; h = s * (.50 - .20 * abs(u)) * r.uniform(.8, 1.2); q = x + u * s * .25; b = s * .075; f = spline([(q - b, y - .20 * s), (q - b * 1.1, y - .20 * s - h * .4), (q + r.uniform(-.3, .9) * b, y - .20 * s - h), (q + b * .9, y - .20 * s - h * .35), (q + b, y - .20 * s)], 6); l.wipe(outline(f, 0, 3) + (0, -1.5)); l.blk(f, .95)
    p = [(x - .055 * s, y), (x - .045 * s, y - 1.30 * s), (x - .01 * s, y - 1.36 * s), (x + .045 * s, y - 1.30 * s), (x + .06 * s, y)]; l.wipe(outline(p, 0, 3) * (1, 1) + (0, 0)); l.form(p, 2.4, tone * .3); l.hat([(x + .01 * s, y), (x + .01 * s, y - 1.3 * s), (x + .045 * s, y - 1.3 * s), (x + .06 * s, y)], 86, 2.0, 1.2)
    N = [(u, 1) for u in np.linspace(-1, 1, 9)] + [(u, 0) for u in np.linspace(-.8, .8, 6)]
    for u, k in N:
        u = u + r.uniform(-.05, .05); a = A(x + u * s * .58, y + s * (.05 * (1 - u * u) - .0 * k)); b = A(x + u * s * (.12 if k else .02) + r.uniform(-.05, .05) * s, y - s * (.27 + r.uniform(-.05, .05))); d = (b - a) / np.hypot(*(b - a)); n = A(-d[1], d[0]) * s * r.uniform(.030, .044); l.form([a - n, b - n, b + d * s * .01, b + n, a + n], 1.7, 0); l.ln([a + n * .35, b + n * .35], 1.0, .85); l.ln([a + n * .65, b + n * .6], 1.0, .85)
def peak(l, x, y, w, h, sd=1, tone=0., dark=1.):
    """a mountain: a lit face, a black face that breaks into strokes at its edge"""
    r = rng(sd); n = 7; L_ = [(x - w * (1 - i / n) + r.normal(0, .02 * w), y - h * (i / n) ** 1.1 + r.normal(0, .02 * h)) for i in range(n)]; T = [(x + r.uniform(-.03, .03) * w, y - h)]; R_ = [(x + w * (i / n) + r.normal(0, .02 * w), y - h * (1 - i / n) ** 1.05 + r.normal(0, .02 * h)) for i in range(1, n + 1)]; o = np.array(L_ + T + R_); o[0] = (x - w, y); l.wipe(o); 
    if tone: l.tone(o, tone)
    q = A(*T[0]); rd = [q]
    while q[1] < y - h * .06: q = q + A(r.uniform(-.10, .16) * w * .5, r.uniform(.08, .15) * h); rd.append(q)
    rd = np.array(rd); f = np.vstack([rd, [(x + w * .9, y)], np.array(R_)[::-1]]); 
    if dark:
        # black near the top, strokes below
        m = rd[:, 1] < y - h * .42; k = np.array(R_); km = k[:, 1] < y - h * .36; b = np.vstack([rd[m], k[km][::-1]]) if m.sum() > 1 and km.any() else None
        if b is not None: l.blk(b, dark)
        l.hat(f, 62, 3.6, 1.25, 1, cut=.45)
    l.ln(np.vstack([L_, T]), 2.); l.ln(np.vstack([T, R_]), 2.6); l.ln(rd, 1.5)
    for i in range(3): t = r.uniform(.2, .8); a = A(*L_[0]) + (A(*T[0]) - A(*L_[0])) * t; l.ln([a + A(3, 4), a + A(w * r.uniform(.05, .12), h * r.uniform(.1, .2))], 1.1, .9)
# ---------------- the silence
def tent(l, x, y, s, tone=0.):
    p = [(-.42, 0), (-.05, -.86), (.05, -.86), (.42, 0)]; 
    for a, b in ((-.09, -1.08), (.02, -1.12), (.12, -1.04)): l.ln(tr([(-a * .3, -.8), (a, b)], x, y, s), 1.8)
    l.form(tr(p, x, y, s), 2.4, tone); l.hat(tr([(.08, 0), (.03, -.86), (.05, -.86), (.42, 0)], x, y, s), 74, 3.2, 1.1); l.blk(tr([(-.10, 0), (-.02, -.40), (.07, 0)], x, y, s)); l.ln(tr([(-.3, -.26), (.30, -.24)], x, y, s), 1.2); l.ln(tr([(-.17, -.58), (.16, -.57)], x, y, s), 1.2)
def deer(l, x, y, s, fx=1, k=1., antl=True):
    """a mark the hunters make: a reindeer, all black"""
    b = spline([(-.46, -.52), (-.30, -.63), (0, -.60), (.22, -.64), (.34, -.80), (.42, -.92), (.56, -.88), (.68, -.78), (.66, -.72), (.54, -.72), (.44, -.60), (.34, -.40), (.10, -.33), (-.20, -.34), (-.42, -.36), (-.50, -.44)], 5); l.blk(tr(b, x, y, s, 0, fx), k)
    for a, m, c in ((-.40, (-.44, -.18), (-.36, 0)), (-.30, (-.26, -.20), (-.30, 0)), (.18, (.20, -.18), (.13, 0)), (.28, (.33, -.20), (.31, 0))): l.ln(tr([(a, -.40), m, c], x, y, s, 0, fx), s * .055 / l.wt, k, .1, .4)
    if antl:
        for q in ([(.44, -.90), (.30, -1.08), (.36, -1.34), (.52, -1.44)], [(.47, -.92), (.44, -1.12), (.56, -1.30), (.70, -1.34)], [(.33, -1.12), (.20, -1.18)], [(.34, -1.26), (.22, -1.34)], [(.48, -1.16), (.60, -1.12)]): l.cv(tr(q, x, y, s, 0, fx), s * .034 / l.wt, k, .08, .5)
def man(l, x, y, s, spear=True, k=1.):
    l.blk(tr(spline([(-.16, 0), (-.13, -.42), (-.12, -.66), (0, -.74), (.12, -.66), (.13, -.42), (.17, 0)], 5), x, y, s), k); l.blk(tr(spline([(-.10, -.74), (-.10, -.90), (0, -.99), (.10, -.90), (.10, -.74)], 5), x, y, s), k); l.ln(tr([(-.1, -.58), (-.27, -.42)], x, y, s), s * .06 / l.wt, k, .1)
    l.ln(tr([(.1, -.6), (.27, -.52)], x, y, s), s * .06 / l.wt, k, .1)
    if spear: l.ln(tr([(.30, .02), (.25, -1.24)], x, y, s), 1.5, k, .1)
def sledge(l, x, y, s, fx=1):
    l.cv(tr([(-.7, 0), (.45, 0), (.62, -.08), (.66, -.2)], x, y, s, 0, fx), 2.4); l.ln(tr([(-.62, -.16), (.5, -.16)], x, y, s, 0, fx), 2.); [l.ln(tr([(a, 0), (a, -.16)], x, y, s, 0, fx), 1.5) for a in (-.5, -.1, .3)]; b = tr(spline([(-.55, -.17), (-.5, -.36), (-.2, -.44), (.2, -.38), (.4, -.17)], 5), x, y, s, 0, fx); l.form(b, 2., .5); l.hat(b, 70, 4, 1.); 
def bear(l, x, y, s, fx=1, k=1.):
    """the one the hunters do not name, walking: white in a heavy black line"""
    f = lambda z: tr(z, x, y, s, 0, fx)
    for q in ([(-.10, -.42), (-.06, -.20), (-.02, -.05), (-.10, 0), (.12, 0), (.16, -.20), (.14, -.42)], [(.30, -.42), (.34, -.24), (.28, -.05), (.21, 0), (.42, 0), (.48, -.18), (.52, -.42)]): l.form(f(spline(q, 5)), 2.6); l.hat(f(spline(q, 5)), 66, 4.4, 1.5)
    b = spline([(-1.02, -.36), (-1.00, -.44), (-.92, -.50), (-.80, -.62), (-.74, -.71), (-.67, -.72), (-.63, -.66), (-.50, -.68), (-.34, -.80), (-.16, -.90), (.04, -.86), (.24, -.82), (.46, -.86), (.62, -.78), (.71, -.62), (.76, -.56), (.70, -.50), (.70, -.32), (.74, -.10), (.78, -.02), (.74, 0), (.54, 0), (.52, -.12), (.46, -.28), (.32, -.36), (.06, -.33), (-.12, -.34), (-.20, -.26), (-.22, -.08), (-.20, 0), (-.44, 0), (-.46, -.06), (-.40, -.20), (-.42, -.36), (-.54, -.42), (-.66, -.40), (-.80, -.34), (-.94, -.31)], 5); l.form(f(b), 3.6)
    l.hat(f(spline([(-.40, -.36), (-.1, -.48), (.2, -.46), (.42, -.50), (.70, -.62), (.70, -.32), (.76, -.05), (.54, 0), (.46, -.28), (.32, -.36), (.06, -.33), (-.12, -.34), (-.2, -.1), (-.22, 0), (-.3, 0), (-.34, -.2)], 4)), 70, 5.4, 1.5, cut=.3)
    l.blk(f(spline([(-1.03, -.37), (-1.01, -.45), (-.95, -.46), (-.96, -.38)], 4, True))); l.ln(f([(-.98, -.36), (-.80, -.40)]), 2.2, 1, .2); l.ln(f([(-.84, -.52), (-.80, -.53)]), 4., 1, .1, .1); l.cv(f([(-.71, -.66), (-.67, -.62), (-.64, -.66)]), 1.8)
    for u in (-.42, -.36, -.30, .58, .64, .70): l.ln(f([(u, -.01), (u - .035, .03)]), 2.2, 1, .1, .7)
    for q in ([(-.34, -.62), (-.30, -.52)], [(-.24, -.70), (-.20, -.60)], [(-.10, -.76), (-.06, -.68)], [(.34, -.70), (.38, -.62)], [(.50, -.68), (.54, -.60)], [(.10, -.70), (.13, -.64)]): l.ln(f(q), 1.7, .9)
# ---------------- the hive
def spire(l, x, y, w, h, sd=1, tone=.32):
    """a tower the wasps built to catch the lightning: ribbed, lobed, holed, leaning a little"""
    r = rng(sd); n = 11; t = np.linspace(0, 1, n); ax = x + w * .22 * np.sin(t * 3 + sd) * t; hw = w * .5 * (1 - t) ** .72 * (1 + .13 * np.sin(t * 17 + sd * 3)) + w * .035; a = np.c_[ax - hw, y - h * t]; b = np.c_[ax + hw, y - h * t]; o = np.vstack([spline(a, 5), spline(b, 5)[::-1]]); l.wipe(o); l.tone(o, tone)
    nb = max(7, int(h / 8.5))
    for i in range(1, nb):      # bands of chewed paper, sagging
        q = i / nb; c = np.interp(q, t, ax); v = np.interp(q, t, hw); m = [(c - v, y - h * q), (c - v * .3, y - h * q + v * .20), (c + v * .4, y - h * q + v * .18), (c + v, y - h * q - v * .02)]; l.cv(m, 1.0, .85, .2, .6)
    sh = np.vstack([np.c_[ax + hw * .52, y - h * t], b[::-1]]); l.hat(sh, 82, 3.4, 1.3, 1)
    l.ln(spline(a, 5), 2.2); l.ln(spline(b, 5), 3.); 
    for i in range(6): q = r.uniform(.08, .74); v = np.interp(q, t, hw); c = np.interp(q, t, ax) + r.uniform(-.55, .3) * v; k = w * .05 * r.uniform(.7, 1.3); l.blk(spline([(c - k, y - h * q), (c - k * .4, y - h * q - k * 1.5), (c + k * .8, y - h * q - k * 1.1), (c + k, y - h * q + k * .3), (c, y - h * q + k * .8)], 4, True))
    return A(ax[-1], y - h)
def bolt(l, a, b, w=2.6, k=1., sd=1, forks=3):
    r = rng(sd); a, b = A(*a), A(*b)
    def go(p, q, w, d):
        n = max(4, int(np.hypot(*(q - p)) / 13)); m = A(-(q - p)[1], (q - p)[0]) / max(1e-6, np.hypot(*(q - p))); P = [p + (q - p) * i / n + m * (r.normal(0, 5.5) if 0 < i < n else 0) for i in range(n + 1)]; l.ln(P, w, k, .1, .3)
        if d:
            for i in r.choice(np.arange(1, n), min(forks, n - 1), replace=False): e = P[i]; v = (q - p) * r.uniform(.16, .36); s_ = r.choice((-1, 1)) * r.uniform(.5, .95); v = A(v[0] * np.cos(s_) - v[1] * np.sin(s_), v[0] * np.sin(s_) + v[1] * np.cos(s_)); go(e, e + v, w * .6, d - 1)
    go(a, b, w, 2)
def wasp(l, x, y, s, a=0, tone=.4):
    f = lambda p: tr(p, x, y, s, a)
    for sg_ in (1, -1):
        for q in ([(.02, .10), (.16, .30), (.30, .34), (.40, .46)], [(.10, .10), (.02, .34), (-.10, .46), (-.14, .60)], [(-.04, .10), (.10, .26)][:2]): 
            if len(q) > 2: l.cv(f([(u, v * sg_) for u, v in q]), 1.7)
        for wg in ([(-.02, .06), (-.30, .42), (-.72, .56), (-.86, .42), (-.62, .22), (-.24, .07)], [(-.06, .05), (-.36, .20), (-.62, .24), (-.60, .12), (-.3, .04)]):
            p = f(spline([(u, v * sg_) for u, v in wg], 6, True)); l.form(p, 1.5, tone * .4); l.ln(f([(-.05, .06 * sg_), (-.6, .42 * sg_ if wg[2][0] < -.7 else .18 * sg_)]), .9)
        l.cv(f([(.30, .05 * sg_), (.46, .14 * sg_), (.62, .10 * sg_)]), 1.5)
    ab = f(spline([(-.10, 0), (-.22, -.10), (-.46, -.155), (-.74, -.11), (-1.02, 0), (-.74, .11), (-.46, .155), (-.22, .10)], 6, True)); l.form(ab, 2.2, tone)
    for i, u in enumerate((-.24, -.36, -.48, -.60, -.72, -.84)): v = .155 * np.sqrt(max(.05, 1 - ((u + .50) / .5) ** 2)); l.blk(f([(u, -v), (u - .055, -v * .93), (u - .075, 0), (u - .055, v * .93), (u, v), (u - .018, 0)]))
    l.form(f(spline([(.16, 0), (.10, .12), (-.04, .11), (-.10, 0), (-.04, -.11), (.10, -.12)], 6, True)), 2.2, tone, black=.85); l.form(f(spline([(.34, 0), (.28, .10), (.18, .08), (.16, 0), (.18, -.08), (.28, -.10)], 6, True)), 2., tone); l.blk(f(spline([(.30, .03), (.28, .095), (.20, .075), (.23, .03)], 4, True))); l.blk(f(spline([(.30, -.03), (.28, -.095), (.20, -.075), (.23, -.03)], 4, True)))
def comb(l, cx, cy, r_, n=5, tone=.5, sd=1, fill=.5):
    r = rng(sd)
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            x = cx + r_ * 1.74 * (i + .5 * (j % 2)); y = cy + r_ * 1.5 * j
            if np.hypot((x - cx), (y - cy) * 1.2) > r_ * 1.6 * n * (.72 + .3 * r.random()): continue
            h = [(x + r_ * np.cos(np.radians(60 * k + 30)), y + r_ * np.sin(np.radians(60 * k + 30))) for k in range(6)]; l.form(h, 1.8, tone * .4)
            if r.random() < fill: q = [(x + r_ * .74 * np.cos(np.radians(60 * k + 30)), y + r_ * .74 * np.sin(np.radians(60 * k + 30))) for k in range(6)]; l.blk(q, .9)
def track(l, p, w=7, k=1., ww=1.6, ruts=True):
    q = spline(p, 10); t = np.gradient(q, axis=0); t /= np.hypot(*t.T)[:, None]; n = np.c_[-t[:, 1], t[:, 0]]; l.ln(q + n * w / 2, ww, k, .6, .4); l.ln(q - n * w / 2, ww, k, .6, .4)
def stone(l, x, y, s, tone=0.): p = tr(spline([(-.2, 0), (-.22, -.5), (-.1, -.68), (.1, -.7), (.22, -.5), (.24, 0)], 4), x, y, s); l.form(np.vstack([p]), 1.9, tone); l.hat(tr([(.06, 0), (.06, -.66), (.22, -.5), (.24, 0)], x, y, s), 80, 2.6, .9); l.ln(tr([(-.1, -.44), (.04, -.44)], x, y, s), 1.2); l.ln(tr([(-.1, -.32), (.02, -.32)], x, y, s), 1.2)
