"""lk3: signs with a near and a far side (after the first review, 2026-12-23). Built from a few solids seen from a little above, lit from the upper left;
the pen is heavy on the shaded side and under things, light and broken on the lit side. No two of a kind alike: every maker takes a seed or its own numbers."""
from lk2 import *
def bl(l, p, w=2., k=1., gap=.10, amp=.45, tp=.45, seg=46):
    """a line the hand lifts from now and then"""
    p = np.asarray(p, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; T = d[-1]
    if T < 2: return
    a = 0.
    while a < T - 1:
        b = min(T, a + seg * l.r.uniform(.6, 1.7)); b = T if T - b < seg * .3 else b; n = max(2, int((b - a) / 6) + 1); t = np.linspace(a, b, n); l.ln(np.c_[np.interp(t, d, p[:, 0]), np.interp(t, d, p[:, 1])], w * l.r.uniform(.8, 1.2), k, amp, tp); a = b + (l.r.uniform(1.5, 5) if l.r.random() < gap * 6 else 0)
class V:
    """a small stage: x right, y away, z up, turned by yaw, seen from above by el degrees; (x, y) is where its middle stands on the map"""
    def __init__(s, l, x, y, k=1., yaw=30, el=20): s.l, s.x, s.y, s.k = l, x, y, k; s.c, s.s = np.cos(np.radians(yaw)), np.sin(np.radians(yaw)); s.e = np.sin(np.radians(el)); s.g = np.cos(np.radians(el))
    def p(s, q): q = np.asarray(q, float); X = q[..., 0] * s.c - q[..., 1] * s.s; Y = q[..., 0] * s.s + q[..., 1] * s.c; return np.stack([s.x + X * s.k, s.y - (Y * s.e + q[..., 2] * s.g) * s.k], -1)
    def d(s, q): q = np.asarray(q, float).mean(0); return q[0] * s.s + q[1] * s.c
    def face(s, q, sh=0., tone=.4, w=2., ang=None, sp=3.4, black=0., hw=1.1, cut=.25):
        """sh 0 lit .. 1 in shade: strokes grow closer, the outline heavier"""
        P = s.p(q); s.l.wipe(P); tone and s.l.tone(P, tone * (1 - .55 * sh)); black and s.l.blk(P, black)
        if sh > .25: s.l.hat(P, 84 if ang is None else ang, sp * (1.7 - sh), hw * (.7 + .5 * sh), 1, cut=cut * (1.2 - sh))
        c = np.vstack([P, P[:1]])
        for a, b in zip(c[:-1], c[1:]): bl(s.l, [a, b], w * (.75 + .6 * sh), 1, .05 if sh > .5 else .12)
        return P
    def box(s, x0, x1, y0, y1, z0, z1, tone=.4, w=2., top=True, sh=(.85, .12)):
        F = [([(x1, y0), (x1, y1)], 1), ([(x0, y0), (x1, y0)], 0), ([(x0, y0), (x0, y1)], 2), ([(x0, y1), (x1, y1)], 3)]
        for e, i in sorted(F, key=lambda f: -s.d([(*q, 0) for q in f[0]])):
            n = [(0, -1), (1, 0), (-1, 0), (0, 1)][i]
            if n[0] * s.s + n[1] * s.c > -1e-6: continue
            lx = n[0] * s.c - n[1] * s.s; s.face([(*e[0], z0), (*e[1], z0), (*e[1], z1), (*e[0], z1)], sh[0] if lx > 0 else sh[1], tone, w)
        if top: s.face([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], 0, tone, w * .8)
    def open_(s, e0, e1, z0, z1, arch=False, k=.95):
        """a door or window in a wall that runs from e0 to e1 (x, y)"""
        e0, e1 = np.array(e0, float), np.array(e1, float)
        if arch: t = np.linspace(np.pi, 0, 9); m, h = (e0 + e1) / 2, (e1 - e0) / 2; q = [(*e0, z0)] + [(*(m + h * np.cos(a)), z1 + np.hypot(*h) * np.sin(a)) for a in t] + [(*e1, z0)]
        else: q = [(*e0, z0), (*e0, z1), (*e1, z1), (*e1, z0)]
        s.l.blk(s.p(q), k)
def gable(v, x0, x1, y0, y1, z0, h, over=.08, tone=.4, kind='thatch', axis='x', hip=0.):
    """a pitched roof over a box, ridge along x or y; hip: how far the ridge ends are drawn in"""
    f = (lambda a, b, z: (a, b, z)) if axis == 'x' else (lambda a, b, z: (b, a, z)); X0, X1, Y0, Y1 = (x0, x1, y0, y1) if axis == 'x' else (y0, y1, x0, x1); o = over * max(X1 - X0, Y1 - Y0); m = (Y0 + Y1) / 2; dz = o * 2 * h / (Y1 - Y0); X0, X1, Y0, Y1 = X0 - o, X1 + o, Y0 - o, Y1 + o; z0 -= dz; h += dz; R0_, R1_ = f(X0 + hip, m, z0 + h), f(X1 - hip, m, z0 + h)
    F = [([f(X0, Y0, z0), f(X1, Y0, z0), R1_, R0_], (0, -1)), ([f(X0, Y1, z0), f(X1, Y1, z0), R1_, R0_], (0, 1)), ([f(X0, Y0, z0), f(X0, Y1, z0), R0_], (-1, 0)), ([f(X1, Y0, z0), f(X1, Y1, z0), R1_], (1, 0))]; l = v.l
    for q, n in sorted(F, key=lambda g: -v.d(g[0])):
        n = n if axis == 'x' else n[::-1]; dp = n[0] * v.s + n[1] * v.c; lx = n[0] * v.c - n[1] * v.s; steep = len(q) == 3 and not hip
        if (dp > .15 if steep else dp > .85): continue
        sh = .8 if lx > .05 else .1; P = v.p(q); l.wipe(P); l.tone(P, tone * (1 - .5 * sh))
        if len(q) == 4 or hip:      # thatch or slate: strokes down the slope, uneven at the eaves
            a, b = P[0], P[1]; c, d = (P[3], P[2]) if len(q) == 4 else (P[2], P[2]); n_ = max(5, int(np.hypot(*(b - a)) / (3.4 if sh > .5 else 5.6)))
            for i in range(n_):
                u = (i + .5 + l.r.uniform(-.35, .35)) / n_; lo, hi = a + (b - a) * u, d * u + c * (1 - u); s0, s1 = l.r.uniform(-.05, .16), l.r.uniform(.45, .95) if sh > .5 else l.r.uniform(.2, .6); l.ln([lo + (hi - lo) * s0, lo + (hi - lo) * s1], 1.2 + .5 * sh, .95, .3, .7)
            if kind == 'slate': [bl(l, [a + (c - a) * t, b + (d - b) * t], 1., .8, .2) for t in (.33, .66)]
        else: l.hat(P, 88, 3.4 if sh > .5 else 6, 1.0, 1, cut=.3)
        w = 2.6 if sh > .5 else 1.9; c = np.vstack([P, P[:1]]); [bl(l, [i, j], w if e else w * 1.35, 1, .1) for e, (i, j) in enumerate(zip(c[:-1], c[1:]))]
    bl(l, v.p([R0_, R1_]), 3.4, 1, .05)
def limb(l, p, q, w0, w1, sd=1, bend=.12, k=1.):
    """a branch with a thick and a thin end"""
    r = rng(sd); p, q = np.asarray(p, float), np.asarray(q, float); d = q - p; n = A(-d[1], d[0]); m = p + d * .5 + n * r.uniform(-bend, bend); c = spline([p, m, q], 7); t = np.linspace(0, 1, len(c)); g = np.gradient(c, axis=0); g /= np.maximum(np.hypot(*g.T), 1e-6)[:, None]; e = np.c_[-g[:, 1], g[:, 0]]; w = (w0 + (w1 - w0) * t ** .8)[:, None] / 2; return c, np.vstack([c + e * w, (c - e * w)[::-1]])
def oldtree(l, x, y, h, sd=1, k=1., bare=True, lean=.1):
    """a dead alder: a trunk with weight, roots, limbs that fork twice; its shaded side filled"""
    r = rng(sd); top = A(x + h * r.uniform(-lean, lean), y - h * r.uniform(.42, .52)); w = h * .115; c, o = limb(l, (x, y), top, w, w * .62, sd, .10); B = []
    def grow(p, a, L_, w_, d):
        q = p + L_ * A(np.cos(a), np.sin(a)); B.append(limb(l, p, q, w_, w_ * .5, int(r.integers(9999)), .22)[1])
        if d: [grow(p + (q - p) * r.uniform(.55, 1), a + s_ * r.uniform(.35, .85), L_ * r.uniform(.5, .72), w_ * .55, d - 1) for s_ in (-1, 1)]
    for a in (-2.35, -1.55, -.85): grow(top + (0, h * r.uniform(0, .08)), a + r.uniform(-.22, .22), h * r.uniform(.26, .36), w * .58, 2)
    grow(c[len(c) // 2], (-2.6, -.5)[sd % 2], h * .2, w * .4, 1)
    for b in B: l.blk(b, k)
    root = np.vstack([o, []]) if False else o; l.wipe(o); l.form(o, 2.2, .4, k=k); l.hat(np.vstack([c, o[len(c):]]), 78, 2.6, 1.3, k)
    for s_ in (-1, 1): l.cv([(x + s_ * w * .4, y - w * .8), (x + s_ * w * .9, y - w * .1), (x + s_ * w * 1.7, y + w * .15)], 2.6, k)
def fenhouse(l, x, y, k, yaw=28, L_=1., H=.34, axis='x', piles=.42, smoke=False, ladder=True, sd=1, hip=.12, shed=False):
    """a fen house on oak piles, seen from the water"""
    r = rng(sd); v = V(l, x, y, k, yaw, 17); a, b = L_ / 2, .29; z = piles
    P = [(u, w) for w in (b, 0, -b) for u in np.linspace(-a, a, 3 + int(L_ * 1.6))]
    for u, w in sorted(P, key=lambda q: -v.d([(*q, 0)] * 2)):
        j = r.uniform(-.03, .03, 2); p0, p1 = v.p([(u + j[0], w + j[1], -.06 - .05 * r.random()), (u, w, z)]); _, o = limb(l, p0, p1, k * .042, k * .034, int(r.integers(999)), .05); l.wipe(o); l.form(o, 1.5, .3 if w < 0 else 0, black=0 if w <= 0 else .8)
    if v.s > 0 or True: bl(l, v.p([(-a, -b, z * .2), (-a / 3, -b, z * .92)]), 1.8); bl(l, v.p([(a, -b, z * .15), (a / 3, -b, z * .85)]), 1.8)
    v.box(-a - .05, a + .05, -b - .07, b + .05, z, z + .05, .4, 1.8); v.box(-a, a, -b, b, z + .05, z + H + .05, .4, 2.)
    for u in (-.30, .28) if L_ > .8 else (-.2,): v.open_((u * L_, -b), (u * L_ + .09, -b), z + H * .45, z + H * .75)
    v.open_((-.02, -b), (.12, -b), z + .05, z + H * .8)
    for u in np.linspace(-a + .06, a - .06, int(6 * L_)): bl(l, v.p([(u, -b, z + .06), (u + r.uniform(-.02, .02), -b, z + H * r.uniform(.3, .9))]), 1., .7)
    if shed: v2 = V(l, *v.p((a + .18, -.02, 0)), k * .7, yaw, 17); v2.box(-.2, .2, -.2, .2, piles / .7, piles / .7 + .26, .4, 2.); gable(v2, -.2, .2, -.2, .2, piles / .7 + .26, .2, .12, .4, axis='y')
    gable(v, -a, a, -b, b, z + H + .05, .34 + .05 * L_, .10, .45, 'thatch', 'x', hip)
    if ladder: p0, p1 = v.p([(.0, -b - .34, -.04), (.02, -b - .06, z + .05)]); q0, q1 = v.p([(.11, -b - .34, -.04), (.12, -b - .06, z + .05)]); bl(l, [p0, p1], 2.); bl(l, [q0, q1], 2.); [l.ln([p0 + (p1 - p0) * t, q0 + (q1 - q0) * t], 1.6) for t in np.linspace(.12, .9, 5)]
    if smoke: q = v.p((a * .3, 0, z + H + .42)); plume(l, *q, k * .55, k * .28, k * .05, k * .2, .5, sd, 2)
    for i in range(3): w = k * L_ * r.uniform(.5, .9); l.cv([(x - w * .6, y + k * (.10 + .07 * i)), (x - w * .1, y + k * (.12 + .07 * i)), (x + w * .3, y + k * (.09 + .07 * i)), (x + w * .7, y + k * (.11 + .07 * i))], 1.6, .9)
