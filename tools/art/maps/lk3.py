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
# ---------------- walls and roofs for every world
def house3(l, x, y, k, yaw=30, L_=1., D=.62, H=.42, R=.42, kind='slate', sd=1, chim=True, lean=0, tone=.4, dark=True):
    r = rng(sd); v = V(l, x, y, k, yaw, 18); a, b = L_ / 2, D / 2; v.box(-a, a, -b, b, 0, H, tone, 2.1, False)
    if v.s > 0: v.open_((a, -b * .15), (a, b * .30), H * .45, H * .78)
    v.open_((-a * .55, -b), (-a * .25, -b), 0, H * .66); [v.open_((u * a, -b), ((u + .24) * a, -b), H * .38, H * .72) for u in ((.12, .56) if L_ > .8 else (.25,))]
    if chim and v.s * v.c >= 0: c = V(l, *v.p((a * .55, b * .2, 0)), k, yaw, 18)
    gable(v, -a, a, -b, b, H, R, .06, tone, kind)
    if chim: q = a * r.uniform(-.6, .5); v.box(q - .05, q + .06, -.05, .06, H + R * .62, H + R * 1.32, tone, 1.8)
def ruin3(l, x, y, k, yaw=25, L_=1., D=.6, H=.42, R=.40, sd=1, tone=.3, wt=1.):
    """what a fire leaves of a house: the walls broken down in steps, one gable whole, rafters bare"""
    r = rng(sd); v = V(l, x, y, k, yaw, 18); a, b = L_ / 2, D / 2; ed = lambda p, q, h0, h1, n: [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, max(.03, h0 + (h1 - h0) * t + (r.uniform(-.09, .09) if 0 < i < n else 0))) for i, t in enumerate(np.linspace(0, 1, n + 1))]
    def wall(p, q, h0, h1, n, sh): e = ed(p, q, h0, h1, n); v.face([(*p, 0)] + e + [(*q, 0)], sh, tone, 2.1, sp=4)
    wall((-a, b), (a, b), H * .8, H * .5, 6, .6); e = [(-a, -b, 0), (-a, -b, H * .9), (-a, -b * .1, H + R), (-a, b, H * .85), (-a, b, 0)]; v.face(e, .1 if v.c > 0 else .8, tone, 2.1); v.open_((-a, -b * .3), (-a, b * .25), H * .5, H * .9)
    for u in (.12, .36, .60): p, q, t = v.p([(-a + u * L_, -b, H * .8), (-a + u * L_, b, H * .8), (-a + u * L_, 0, H + R * r.uniform(.8, 1.05))]); bl(l, [p, t], 2.8 * wt); (u < .5) and bl(l, [q, t], 2.4 * wt)
    bl(l, v.p([(-a, 0, H + R), (-a + .66 * L_, 0, H + R * .96)]), 2.6 * wt); wall((a, -b), (a, b), H * .35, H * .55, 4, .85); wall((-a, -b), (a, -b), H * .95, H * .30, 7, .15); v.open_((-a * .5, -b), (-a * .2, -b), 0, H * .5)
    for _ in range(6): q = v.p((r.uniform(-a, a * 1.3), -b - r.uniform(.04, .22), 0)); l.form(tr(outline([(-.05, 0), (-.03, -.05), (.04, -.06), (.07, 0)], .006, .03, int(r.integers(999))), *q, k * r.uniform(.6, 1.2)), 1.4, tone)
def tower3(l, x, y, k, w=.34, H=1., top='spire', T=.7, yaw=32, sd=1, tone=.4, wins=2, broken=False, batt=0.):
    """a square tower with string courses; top: spire, cap, dome, flat"""
    v = V(l, x, y, k, yaw, 16); a = w / 2; r = rng(sd)
    if broken:
        e = [(-a, -a, 0), (-a, -a, H), (-a * .4, -a, H * .94), (-a * .1, -a, H * .80), (a * .3, -a, H * .84), (a * .6, -a, H * .66), (a, -a, H * .60), (a, -a, 0)]; f = [(a, -a, 0), (a, -a, H * .60), (a, -a * .2, H * .72), (a, a * .3, H * .64), (a, a, H * .86), (a, a, 0)]; v.face([(-a, a, 0), (-a, a, H * .96), (a, a, H * .86), (a, a, 0)], .7, tone); v.face(e, .12, tone); v.face(f, .85, tone)
    else: v.box(-a, a, -a, a, 0, H, tone, 2.2, True)
    for z in (.34, .68): z = z * H; bl(l, v.p([(-a - .015, -a - .015, z), (a + .015, -a - .015, z), (a + .015, a + .015, z)]), 1.7)
    for i in range(wins): z = H * (.16 + .34 * i); v.open_((-a * .28, -a), (a * .28, -a), z, z + H * .10, True); v.open_((a, -a * .28), (a, a * .28), z, z + H * .10, True)
    if broken: return
    o = a * 1.16
    if top in ('spire', 'cap'):
        C = [(-o, -o, H), (o, -o, H), (o, o, H), (-o, o, H)]; t = (0, 0, H + T); F = [(C[0], C[1], .08), (C[1], C[2], .9), (C[2], C[3], .9), (C[3], C[0], .1)]
        for p, q, sh in F:
            m = (np.array(p) + q) / 2; dp = m[0] * v.s + m[1] * v.c
            if dp > .02: continue
            v.face([p, q, t], sh, tone, 2.2, sp=3.2); [bl(l, v.p([np.array(p) + (np.array(t) - p) * u, np.array(q) + (np.array(t) - q) * u]), 1., .8, .15) for u in ((.25, .5, .72) if top == 'spire' else (.4,))]
    if top == 'dome':
        c = v.p((0, 0, H)); R = w * k * .56; o = G.arc(*c, R, R * 1.05, 180, 360, 24); l.form(o, 2.6, tone); l.hat(np.vstack([[c + (R * .25, 0)], [(c[0] + R * np.cos(t), c[1] + R * 1.05 * np.sin(t)) for t in np.radians(np.linspace(-72, 0, 10))]]), 60, 3.4, 1.2); l.cv([c - (R, 0), c + (0, R * .2), c + (R, 0)], 2.2)
def stack(l, x, y, w, h, sd=1, lean=30, bands=3, smoke=1., tone=.45):
    """a round brick chimney that narrows, banded with iron, stained at the mouth"""
    r = rng(sd); t = lambda u: w * (.5 - .17 * u)
    if smoke: plume(l, x, y - h, h * .55 * smoke + 14, lean, w * .55, w * 1.5 * smoke + 6, .5, sd, 3)
    p = [(x - t(0), y), (x - t(1), y - h), (x + t(1), y - h), (x + t(0), y)]; l.form(np.vstack([p[:3], [(x + t(0), y)], G.arc(x, y, t(0), t(0) * .3, 0, 180, 7)]), 2.4, tone); l.hat([(x + t(0) * .15, y), (x + t(1) * .15, y - h), (x + t(1), y - h), (x + t(0), y)], 86, 3.0, 1.35)
    for i in range(bands): u = (i + .6) / (bands + .3); l.cv([(x - t(u) - 1, y - h * u), (x, y - h * u + t(u) * .5), (x + t(u) + 1, y - h * u)], 1.8 if i else 1.4)
    c = G.arc(x, y - h, t(1) * 1.25, t(1) * .42, 0, 360, 20); l.form(c, 2.2, 0); l.blk(G.arc(x + 1, y - h, t(1) * .85, t(1) * .26, 0, 350, 16)); [l.ln([(x + r.uniform(-.5, .8) * t(.8), y - h + 5), (x + r.uniform(-.5, .8) * t(.8), y - h * r.uniform(.55, .8))], 1.2, .8, .3, .95) for _ in range(3)]
def shed(l, x, y, k, n=4, yaw=26, L_=2.2, D=.8, H=.42, R=.30, sd=1, tone=.45, glow=None):
    """the long shed of the works: a saw-toothed roof, furnace mouths, a wall in shade"""
    v = V(l, x, y, k, yaw, 18); a, b = L_ / 2, D / 2; st = L_ / n; r = rng(sd)
    for i in (range(n) if v.s < 0 else range(n)):
        x0, x1 = -a + st * i, -a + st * (i + 1); pk = x0 + st * .12; e = [(x0, -b, H), (pk, -b, H + R), (x1, -b, H)]
        v.face([(pk, -b, H + R), (x1, -b, H), (x1, b, H), (pk, b, H + R)], .72, tone, 2., sp=3.4)
    f = [(-a, -b, 0)]; [f.extend([(-a + st * i, -b, H), (-a + st * (i + .12), -b, H + R)]) for i in range(n)]; f += [(a, -b, H), (a, -b, 0)]; v.face([(a, -b, 0), (a, b, 0), (a, b, H), (a, -b, H)], .95, tone) if v.s > 0 else v.face([(-a, -b, 0), (-a, b, 0), (-a, b, H), (-a, -b, H)], .1, tone); v.face(f, .10, tone, 2.4)
    for i in range(n): c = -a + st * (i + .5); v.open_((c - st * .24, -b), (c + st * .24, -b), 0, H * .42, True); glow is not None and glow.append((*v.p((c, -b, H * .25)), st * k * .2)); v.open_((c - st * .05, -b), (c + st * .16, -b), H * .86, H * 1.05)
    bl(l, v.p([(-a - .1, -b - .06, 0), (a + .2, -b - .06, 0)]), 2.6)
def crane(l, x, y, h, fx=1, load=True):
    f = lambda p: tr(p, x, y, h, 0, fx); [bl(l, f(q), w) for q, w in (([(-.13, 0), (0, -.86)], 3.2), ([(.15, 0), (0, -.86)], 3.2), ([(-.30, -.60), (.62, -1.0)], 3.4), ([(-.09, -.30), (.10, -.30)], 2.), ([(-.09, -.30), (.05, -.58)], 1.6), ([(-.30, -.60), (0, -.95), (.62, -1.0)], 1.4))]; l.ln(f([(.60, -1.0), (.60, -.44)]), 1.5)
    if load: bell(l, *f([(.60, -.16)])[0], h * .26, .4)
def heap(l, x, y, w, h, sd=1, tone=.4):
    r = rng(sd); p = outline([(x - w, y), (x - w * .5, y - h * .7), (x - w * .1, y - h), (x + w * .35, y - h * .74), (x + w, y)], h * .05, 6, sd, False, .9); l.form(p, 2.3, tone); l.hat([(x, y), (x - w * .05, y - h * .96), (x + w * .35, y - h * .74), (x + w, y)], 56, 4, 1.3, cut=.4); [l.ln([(u, v), (u + 4, v - 3), (u + 7, v + 1)], 1.3, .9) for u, v in ((x + r.uniform(-.6, .2) * w, y - r.uniform(.1, .5) * h) for _ in range(7))]
# ---------------- the torn sky
def isle3(l, x, y, w, sd=1, dep=.85, k=1., tone=.45):
    """a piece of the ground of heaven, seen from a little above: a worn top with a rim, and the torn root of it in facets, lit from the left"""
    r = rng(sd); a = np.linspace(np.pi, 2 * np.pi, 9); back = np.c_[x + w * np.cos(a) * (1 + r.normal(0, .03, 9)), y + w * .20 * np.sin(a) * (1 + r.normal(0, .15, 9))]; a = np.linspace(0, np.pi, 11); jag = r.normal(0, .035, 11); jag[[0, -1]] = 0; near = np.c_[x + w * np.cos(a) * (1 + jag), y + w * .22 * np.sin(a) * (1 + r.normal(0, .12, 11))]; near[0], near[-1] = back[-1], back[0]
    low = near + np.c_[0 * a, w * (.06 + .05 * r.random(11))]; T = [(x + w * u, y + w * dep * d) for u, d in ((-.52, .46 + r.uniform(-.08, .08)), (-.12 + r.uniform(-.1, .1), 1.), (.40, .60 + r.uniform(-.1, .1)))]; own = [2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0]
    root = [tuple(near[0])]; pts = [low[0], (x + w * .72, y + w * dep * .36), T[2], (x + w * .20, y + w * dep * .52), T[1], (x - w * .33, y + w * dep * .48), T[0], (x - w * .78, y + w * dep * .26), low[-1]]; o = outline(pts, w * .018, w * .10, sd, False, .9); body = np.vstack([near[::-1][:1], near[::-1], o]); l.form(np.vstack([near, o[::-1]]), 2.2, tone, k=k)
    for i in range(1, 10):      # facets: each has a lit side and a side in shade
        t = np.array(T[own[i]]); p, q = low[i], low[i + 1] if i < 10 else low[i]; m = p + (t - p) * r.uniform(.45, .9) + r.normal(0, w * .02, 2); bl(l, [near[i], p, m], 1.7, k, .1); e = [near[i], near[i - 1], p + (t - p) * .16 + (low[i - 1] - p) * .8, m]; l.hat(e, 78, w * .035 + 1.2, 1.5, k, cut=.35) if i % 2 or i < 5 else None
    l.hat([near[1], near[4], T[1], T[2], low[1]], 66, w * .05 + 1.6, 1.4, k, cut=.45); top = np.vstack([back, near[1:-1]]); l.wipe(top); l.tone(top, tone * .35); bl(l, back, 1.6, k, .15); bl(l, near, 3.2, k, .03); [l.cv([(u - w * .10, v), (u, v - 1.5), (u + w * .12, v + 1)], 1.2, k * .8) for u, v in ((x + r.uniform(-.6, .6) * w, y + r.uniform(-.08, .12) * w) for _ in range(5))]
    for _ in range(4): u, s_ = r.uniform(-.7, .7), w * r.uniform(.03, .08); l.form(outline(tr([(-1, -.3), (.2, -.8), (1, 0), (0, .9)], x + u * w, y + w * dep * (1.15 - .5 * abs(u)) + r.uniform(0, .2) * w, s_), s_ * .1, 3, int(r.integers(999))), 1.5, tone, k=k)
def arcade3(l, x, y, k, n=3, yaw=24, w=.34, H=.62, D=.16, sd=1, tone=.3, broken=True, storey=False):
    """a run of round arches with thickness, broken off at one end"""
    v = V(l, x, y, k, yaw, 16); a = n * w / 2; r = rng(sd); pr = w * .20
    for i in range(n + 1):
        c = -a + i * w; hh = H if i < n or not broken else H * r.uniform(.4, .7); v.box(c - pr / 2, c + pr / 2, -D / 2, D / 2, 0, hh, tone, 2.)
    for i in range(n):
        c = -a + (i + .5) * w; R_, ro = w / 2 - pr / 2, w / 2 + pr * .35; t = np.linspace(np.pi, 0, 11); t2 = t if i < n - 1 or not broken else t[:7]
        inn = [(c + R_ * np.cos(u), D / 2, H + R_ * np.sin(u)) for u in t2]; out = [(c + R_ * np.cos(u), -D / 2, H + R_ * np.sin(u)) for u in t2]; v.face(out + inn[::-1], .85, tone, 1.4, sp=2.6)
        T_ = H + R_ + pr * .8; e = [(c + ro * np.cos(u), -D / 2, H + ro * np.sin(u)) for u in t2]; q = [(c - w / 2, -D / 2, H)] + ([(c - w / 2, -D / 2, T_), (c + w / 2, -D / 2, T_), (c + w / 2, -D / 2, H)] if len(t2) == 11 else [(c - w / 2, -D / 2, T_), (c - w * .1, -D / 2, T_ * 1.0), (c + w * .02, -D / 2, T_ * .93), e[-1]]) + out[::-1]; v.face(q, .1, tone, 2.); [bl(l, v.p([(c + R_ * np.cos(u), -D / 2, H + R_ * np.sin(u)), (c + ro * np.cos(u), -D / 2, H + ro * np.sin(u))]), 1., .9) for u in t2[2:-1:2]]
        v.face([(c - w / 2, -D / 2, T_), (c + (w / 2 if len(t2) == 11 else -w * .1), -D / 2, T_), (c + (w / 2 if len(t2) == 11 else -w * .1), D / 2, T_), (c - w / 2, D / 2, T_)], 0, tone, 1.8)
def cloud3(l, x, y, w, sd=1, k=1., tone=.3, fx=1):
    """a bank of cloud in the engraver's way: rolled heads one behind the other, a flat drawn-out foot, shade under each head"""
    r = rng(sd); H = [(u, v * r.uniform(.85, 1.15), q * r.uniform(.9, 1.1)) for u, v, q in ((.42, .40, .24), (-.10, .52, .30), (-.55, .26, .20), (.74, .18, .15), (.16, .24, .24), (-.30, .16, .20))]
    for u, v, q in H:
        c = A(x + fx * u * w, y - v * w * .62); R_ = q * w; t = np.radians(np.linspace(-195, 20, 26)); b = 1 + .07 * np.sin(t * 7 + u * 9) + .04 * np.sin(t * 13 + sd); o = np.c_[c[0] + R_ * np.cos(t) * b, c[1] + R_ * .82 * np.sin(t) * b]; body = np.vstack([o, [(o[-1][0] + R_ * .1, y), (o[0][0] - R_ * .1, y)]]); l.wipe(body); l.tone(body, tone); bl(l, o, 2.4, k, .04)
        s_ = np.linspace(0, 1, 16); sp = np.c_[c[0] + R_ * (.52 - .40 * s_) * np.cos(-1.2 + s_ * 5.2), c[1] + R_ * .8 * (.52 - .40 * s_) * np.sin(-1.2 + s_ * 5.2)]; l.ln(sp, 1.6, k * .9, .2, .8); [l.cv([(c[0] + R_ * (.35 + .16 * i), c[1] + R_ * (.62 - .1 * i)), (c[0] + R_ * (.72 + .06 * i), c[1] + R_ * (.30 - .08 * i)), (c[0] + R_ * (.86 + .02 * i), c[1] - R_ * (.05 + .05 * i))], 1.4, k * .9) for i in range(3)]
    for i, (a, b) in enumerate(((-1.05, .9), (-.7, 1.1), (-.3, .6))): l.cv([(x + fx * a * w, y + i * w * .045), (x + fx * (a + b) / 2 * w, y + i * w * .045 + 2), (x + fx * b * w, y + i * w * .045 - 1)], 2.2 - .4 * i, k)
# ---------------- second set (the review of 2026-12-23): one of each kind, drawn as itself
def halo3(l, x, y, r_, tone=.35, sd=1):
    """a broken halo of the heavens, tipped back: a ring with thickness, rays of unequal length, a piece gone and falling"""
    r = rng(sd); e = .52; P = lambda a, k, z=0: np.c_[x + r_ * k * np.cos(a), y + r_ * k * e * np.sin(a) + z]; T = r_ * .13; seg = [(2.05, 4.55), (4.85, 7.75)]
    for i in range(16):
        a = i * np.pi / 8 + .1
        if any(p < a < q or p < a + 6.283 < q for p, q in seg): L_ = 1.24 + .20 * (i % 2) + r.uniform(-.05, .05); q = np.vstack([P(np.array([a - .045]), .98), P(np.array([a]), L_), P(np.array([a + .045]), .98)]); l.form(q, 2., tone)
    for p, q in seg:
        t = np.linspace(p, q, 34); m = np.sin(t) > -.15; o, i = P(t, 1.), P(t, .74); l.form(np.vstack([P(t, 1., T), o[::-1]]), 2.2, tone); l.hat(np.vstack([P(t, 1., T), o[::-1]]), 86, 3.2, 1.5); b = np.sin(t) < .1; b.any() and (l.form(np.vstack([i[b], P(t, .74, T)[b][::-1]]), 1.6, tone), l.hat(np.vstack([i[b], P(t, .74, T)[b][::-1]]), 86, 2.8, 1.4)); f = np.vstack([o, i[::-1]]); l.form(f, 2.4, tone * .5); bl(l, o, 3., 1, .02)
        for u in t[3:-2:4]: l.ln([P(np.array([u]), .78)[0], P(np.array([u]), .95)[0]], 1.3)
        for u in (p, q): l.form(np.vstack([P(np.array([u]), 1.), P(np.array([u]), 1., T), P(np.array([u]), .74, T), P(np.array([u]), .74)]), 2., tone, black=.0); l.hat(np.vstack([P(np.array([u]), 1.), P(np.array([u]), 1., T), P(np.array([u]), .74, T), P(np.array([u]), .74)]), 50, 3, 1.3)
    [l.form(outline(tr([(-1, -.2), (0, -.7), (1, -.1), (.3, .7), (-.6, .5)], *q), k * .1, 4, i), 1.8, tone) for i, (q, k) in enumerate((((x + r_ * .22, y + r_ * .80), r_ * .10), ((x + r_ * .02, y + r_ * .92), r_ * .06), ((x + r_ * .40, y + r_ * .95), r_ * .05)))] if False else None
def anvil3(l, x, y, s, tone=.4):
    """on its strapped block: face, horn, heel, waist, one bright edge"""
    f = lambda p: tr(p, x, y, s); b = f([(-.32, 0), (-.29, -.34), (.27, -.34), (.31, 0)]); l.form(np.vstack([b[:3], spline([b[3], f([(0, .05)])[0], b[0]], 5)]), 2.6, tone); l.hat(f([(.05, .03), (.05, -.34), (.27, -.34), (.31, 0)]), 88, 3.6, 1.3); l.form(spline(f([(-.29, -.34), (-.1, -.40), (.12, -.40), (.27, -.34), (.1, -.29), (-.12, -.29)]), 4, True), 2., tone * .3)
    for u in (.09, .25): l.form(f([(-.315 + u * .06, -u), (0, -u + .045), (.31 - u * .08, -u), (.31 - u * .08, -u - .05), (0, -u - .005), (-.315 + u * .06, -u - .05)]), 1.8, tone * .3)
    body = f(np.vstack([[(-.24, -.37)], spline([(-.24, -.42), (-.13, -.48), (-.10, -.58), (-.20, -.66)], 5), spline([(-.36, -.68), (-.62, -.74), (-.86, -.86), (-.60, -.875), (-.34, -.88)], 6), [(.42, -.90), (.47, -.72)], spline([(.30, -.68), (.13, -.62), (.11, -.52), (.22, -.44)], 5), [(.24, -.37)]])); l.form(body, 3., tone)
    l.blk(f(np.vstack([spline([(.02, -.38), (.03, -.62), (.0, -.74)], 4), [(.44, -.76), (.47, -.72)], spline([(.30, -.68), (.13, -.62), (.11, -.52), (.22, -.44)], 5), [(.24, -.37)]])), .95); l.hat(f([(-.6, -.75), (-.3, -.68), (-.1, -.5), (.02, -.4), (.02, -.76), (-.3, -.78)]), 62, 3.6, 1.6); l.form(f([(-.34, -.88), (-.30, -.955), (.50, -.975), (.42, -.90)]), 2.2, tone * .2); l.blk(f([(.33, -.925), (.33, -.945), (.38, -.947), (.38, -.927)])); l.ln(f([(-.82, -.862), (-.36, -.86)]), 1.4)
    h = f([(-.02, -.975), (.30, -1.13)]); bl(l, h, 4.4, 1, 0); l.form(tr([(-.13, -.08), (.11, -.08), (.11, .06), (-.13, .06)], *f([(-.06, -1.0)])[0], s, -26), 2., tone, black=.85)
def crucible(l, x, y, s, tone=.4):
    f = lambda p: tr(p, x, y, s); l.form(f(np.vstack([spline([(-.42, -.62), (-.40, -.30), (-.22, -.04), (0, 0), (.22, -.04), (.40, -.30), (.42, -.62)], 6)])), 2.8, tone); l.hat(f([(.08, 0), (.10, -.6), (.42, -.62), (.40, -.30), (.22, -.04)]), 80, 3.2, 1.5); l.form(f(G.arc(0, -.62, .43, .11, 0, 360, 26)), 2.6, 0); l.blk(f(G.arc(0, -.605, .35, .075, 0, 350, 22))); bl(l, f([(-.40, -.36), (0, -.27), (.40, -.36)]), 2.2); [l.cv(f([(u, -.78), (u - .06, -.92), (u + .05, -1.04), (u - .02, -1.18)]), 1.9) for u in (-.16, .06, .24)]
def gantry(l, x, y, h, w, tone=.4):
    """a travelling crane over the pour: two trestles, a beam with its wheel, chains, the crucible tipped"""
    f = lambda p: tr(p, x, y, h); W = w / h
    for u in (-W / 2, W / 2): bl(l, f([(u - .10, 0), (u, -1.)]), 3.6, 1, 0); bl(l, f([(u + .12, .02), (u, -1.)]), 3.2, 1, 0); [bl(l, f([(u - .10 * (1 - v), -v), (u + .12 * (1 - v), -v + .015)]), 2.) for v in (.28, .6)]; bl(l, f([(u - .07, -.28), (u + .05, -.6)]), 1.6)
    l.form(f([(-W / 2 - .12, -1.), (-W / 2 - .12, -1.09), (W / 2 + .14, -1.10), (W / 2 + .14, -1.01)]), 2.4, tone); l.hat(f([(-W / 2 - .12, -1.), (-W / 2 - .12, -1.045), (W / 2 + .14, -1.055), (W / 2 + .14, -1.01)]), 20, 3, 1.2); c = f([(.04, -1.0)])[0]; [bl(l, [c + (d, 0), c + (d * 2.6, h * .30)], 1.8, 1, .3) for d in (-4, 4)]; crucible(l, c[0], c[1] + h * .66, h * .40, tone)
def mast(l, x, y, h, n=3):
    """one tall lightning mast with its stays and glass"""
    bl(l, [(x, y), (x + 1, y - h)], 3.6, 1, 0, .2); l.ln([(x + 1, y - h), (x + 1.5, y - h * 1.12)], 2.); [l.form(G.arc(x, y - h * u, 5.5, 2.6, 0, 360, 14), 1.8, .3) for u in (.70, .76, .82)]; [bl(l, [(x, y - h * u), (x + s_ * h * .40 * u, y + 2)], 1.4, .95, .12) for u in (.9, .55) for s_ in (-1, 1)]; [l.ln([(x - 9, y - h * u), (x + 9, y - h * u - 2)], 1.8) for u in (.3, .5)]
def ladder(l, p, q, w=9, n=7):
    p, q = np.asarray(p, float), np.asarray(q, float); d = q - p; m = A(-d[1], d[0]) / np.hypot(*d) * w / 2; bl(l, [p + m, q + m], 2.2, 1, 0); bl(l, [p - m, q - m], 2.2, 1, 0); [l.ln([p + d * t + m * 1.1, p + d * t - m * 1.1], 1.8) for t in np.linspace(.08, .94, n)]
def cart(l, x, y, s, fx=1, tone=.35, load=None):
    v = lambda p: tr(p, x, y, s, 0, fx); l.form(v([(-.52, -.40), (.44, -.42), (.36, -.18), (-.46, -.16)]), 2.2, tone); [bl(l, v([(-.50, -.40 + u), (.42 - u * .3, -.42 + u)]), 1.3) for u in (.09, .16)]; bl(l, v([(.36, -.20), (1.02, -.05)]), 2.8, 1, 0); bl(l, v([(.38, -.28), (1.05, -.14)]), 2.2, 1, 0)
    c = v([(-.08, -.10)])[0]; l.form(G.arc(*c, s * .22, s * .24, 0, 360, 24), 3., tone * .4); l.form(G.arc(*c, s * .16, s * .18, 0, 360, 20), 1.4, 0, wipe=False); [l.ln([c, c + s * .19 * A(np.cos(a), np.sin(a))], 1.7) for a in np.arange(.3, 6.4, .9)]
    if load == 'wood': [l.form(v([(a, -.42), (a + .02, -.50), (a + .74, -.60 - .02 * i), (a + .75, -.52)]), 1.8, tone * .5) for i, a in enumerate((-.50, -.38, -.44))]
def stake(l, x, y, h, a=0, sd=1):
    """a burnt post: charred head, split, cracks; a: how far it leans"""
    r = rng(sd); f = lambda p: tr(p, x, y, h, a); w = .075; q = [(-w * 1.25, .02), (-w, -.55), (-w * .8, -.92), (-w * .2, -1.06), (0, -.90), (w * .5, -1.0), (w, -.84), (w * 1.05, -.5), (w * 1.3, .02)]; l.form(f(outline(q, .006, .08, sd, True, .8)), 2.4, .3); l.blk(f([(-w, -.55 - .1 * r.random()), (-w * .8, -.92), (-w * .2, -1.06), (0, -.90), (w * .5, -1.0), (w, -.84), (w * 1.05, -.44), (w * .4, -.56), (0, -.46)]), .95); l.hat(f([(w * .2, .02), (w * .2, -.6), (w, -.6), (w * 1.3, .02)]), 86 + a, 2.6, 1.3)
def faggots(l, x, y, s, n=9, sd=1, tone=.3, out=1.):
    r = rng(sd)
    for i in range(n):
        u = (i - (n - 1) / 2) / (n / 2); a = A(x + u * s * .62 * out, y + s * .06 * (1 - u * u) + r.uniform(0, 3)); b = A(x + u * s * r.uniform(.05, .22) * out, y - s * r.uniform(.20, .32)); d = (b - a) / np.hypot(*(b - a)); m = A(-d[1], d[0]) * s * r.uniform(.030, .046); l.form([a - m, b - m, b + m, a + m], 1.8, tone); l.ln([a + m * .3, b + m * .3], 1., .9)
def fungus(l, x, y, q, kind='split', sd=1, tone=.4):
    """what grows in the blighted garden: brackets on a stump, a split cap, one that drips, a huddle of thin ones"""
    r = rng(sd); f = lambda p: tr(p, x, y, q)
    if kind == 'bracket':
        l.form(f(outline([(-.24, .02), (-.17, -.45), (-.20, -.98), (-.08, -.90), (-.02, -1.08), (.06, -.88), (.16, -1.0), (.15, -.45), (.26, .02)], .012, .08, sd)), 2.4, tone); l.hat(f([(.03, 0), (.03, -.9), (.15, -.95), (.15, -.45), (.26, 0)]), 86, 3, 1.4)
        for u, v, w, s_ in ((-.12, -.30, .40, -1), (.10, -.50, .44, 1), (-.13, -.66, .32, -1), (.08, -.20, .30, 1)): p = f(spline([(u, v), (u + s_ * w * .6, v - .10), (u + s_ * w, v + .02), (u + s_ * w * .7, v + .10), (u, v + .08)], 5, True)); l.form(p, 2.4, tone); l.hat(f([(u, v + .02), (u + s_ * w * .95, v + .03), (u + s_ * w * .7, v + .10), (u, v + .08)]), 88, 2.8, 1.3); [l.cv(f([(u, v - .0 + i * .015), (u + s_ * w * (.35 + .2 * i), v - .05 + .02 * i), (u + s_ * w * (.5 + .2 * i), v + .03)]), 1.2) for i in range(2)]
        return
    if kind == 'huddle': [fungus(l, x + u * q, y + v * q, q * k, ('split', 'drip')[i % 2], sd + i, tone) for i, (u, v, k) in enumerate(((-.42, -.05, .62), (.36, -.06, .74), (0, .0, .9)))]; return
    lean = r.uniform(-.08, .08); st = f(spline([(-.11, .02), (-.06, -.30), (-.05 + lean, -.70), (.07 + lean, -.70), (.07, -.30), (.15, .02)], 5)); l.form(st, 2.2, tone); l.hat(f([(.03, 0), (.02 + lean, -.7), (.07 + lean, -.7), (.07, -.3), (.15, .02)]), 86, 2.6, 1.2); l.form(f(spline([(-.15 + lean * .6, -.46), (0, -.40), (.15 + lean * .6, -.47), (.10, -.52), (-.10, -.52)], 4, True)), 1.6, tone)
    g = f(spline([(-.50 + lean, -.64), (0 + lean, -.55), (.52 + lean, -.66), (0 + lean, -.76)], 7, True)); l.form(g, 2., tone); [l.ln([f([(lean, -.70)])[0], f([(lean + .50 * np.cos(a), -.655 + .095 * np.sin(a))])[0]], 1.1, .9) for a in np.linspace(.15, 3.0, 13)]
    cap = [(-.52 + lean, -.66), (-.44 + lean, -.86), (-.20 + lean, -1.04), (.04 + lean, -1.07), (.30 + lean, -.98), (.48 + lean, -.82), (.54 + lean, -.67), (.28 + lean, -.72), (0 + lean, -.735), (-.28 + lean, -.71)]
    if kind == 'split': cap[3:4] = [(-.02 + lean, -1.06), (.02 + lean, -.84), (.09 + lean, -1.05)]
    c = f(outline(spline(cap, 4, True), .008, .05, sd)); l.form(c, 2.8, tone); l.hat(f([(.14 + lean, -.74), (.16 + lean, -1.03), (.30 + lean, -.98), (.48 + lean, -.82), (.54 + lean, -.67), (.28 + lean, -.72)]), 70, 3.2, 1.4); [l.blk(f(outline(tr([(-1, 0), (0, -.7), (1, .1), (.1, .7)], u + lean, v, .035), .006, .02, i)), .9) for i, (u, v) in enumerate(((-.30, -.84), (-.12, -.93), (-.22, -.76)))]
    if kind == 'drip': [l.form(f(spline([(u - .022 + lean, -.67), (u - .016 + lean, -.67 + d * .7), (u + lean, -.67 + d), (u + .02 + lean, -.67 + d * .7), (u + .026 + lean, -.67)], 4)), 1.6, 0, black=.9) for u, d in ((-.42, .20), (-.26, .34), (.30, .26), (.44, .15))]
def glasshouse(l, x, y, k, yaw=-26, sd=1, tone=.3):
    """a glasshouse with its panes gone: ribs, a roof fallen in at one end, something growing out through it"""
    v = V(l, x, y, k, yaw, 18); r = rng(sd); a, b, H, R = .85, .36, .46, .34; v.box(-a, a, -b, b, 0, .12, tone, 2.)
    for w in (b, -b):
        for i, u in enumerate(np.linspace(-a, a, 8)):
            if i in (5, 6) and w < 0: bl(l, v.p([(u, w, .12), (u + .02, w, H * r.uniform(.5, .8))]), 2.); continue
            bl(l, v.p([(u, w, .12), (u, w, H)]), 2.2 if w < 0 else 1.4, 1 if w < 0 else .7, .05); bl(l, v.p([(u, w, H), (u, 0, H + R)]), 2. if w < 0 else 1.2, 1 if w < 0 else .7, .05)
        bl(l, v.p([(-a, w, H), (a if w > 0 else a * .42, w, H)]), 2.6 if w < 0 else 1.4); bl(l, v.p([(-a, w, H * .62), (a * .4, w, H * .62)]), 1.3); bl(l, v.p([(-a, w * .5, H + R * .5), (a * .4, w * .5, H + R * .5)]), 1.3)
    bl(l, v.p([(-a, 0, H + R), (a * .62, 0, H + R), (a * .9, 0, H + R * .55)]), 3.); [l.hat(v.p([(u, -b, H * .62), (u + .243, -b, H * .62), (u + .243, -b, H), (u, -b, H)]), 58, 5, 1.1) for u in (-a, -a + .486)]; q = v.p((a * .50, 0, .3)); c = lambda p: tr(p, *q, k); [(lambda o: l.form(o, 1.8, tone))(limb(l, c([p])[0], c([w])[0], k * .05, k * .012, i, .2)[1]) for i, (p, w) in enumerate((((0, .1), (.10, -.52)), ((.02, -.10), (.36, -.40)), ((.0, -.16), (-.24, -.50))))]; [bloom(l, *c([p])[0], k * .20) for p in ((.12, -.44), (.40, -.32), (-.24, -.42))]
def maze(l, x, y, k, tone=.35):
    """clipped walls seen from above, some of them eaten"""
    v = V(l, x, y, k, 14, 48); W = [(-1, 1, .62, .70), (-1, -.92, -.62, .62), (.92, 1, -.62, .62), (-.62, .62, .28, .36), (-.62, -.54, -.30, .28), (.54, .62, -.05, .28), (-.30, .30, -.02, .06), (-.30, -.22, -.34, -.02), (-.54, .2, -.38, -.30), (.42, .92, -.34, -.26), (-1, -.25, -.70, -.62), (.12, 1, -.70, -.62)]
    for a, b, c, d in sorted(W, key=lambda q: -v.d([(q[0], q[2], 0), (q[1], q[3], 0)])): v.box(a, b, c, d, 0, .20, tone, 1.9)
def worker(l, x, y, s, fx=1, basket=True, pick=False):
    """a bent back under a load, or swinging a pick: one plain shape, legs apart"""
    f = lambda p: tr(p, x, y, s, 0, fx); [l.form(limb(l, f([a])[0], f([b])[0], s * .13, s * .09, 1, .1)[1], 1, 0, black=1) for a, b in (((.0, -.42), (.16, 0)), ((.0, -.42), (-.18, 0)))]
    l.form(f(spline([(-.12, -.36), (-.02, -.62), (.14, -.80), (.30, -.78), (.28, -.60), (.12, -.34)], 5, True)), 1.4, 0, black=1); l.blk(f(G.arc(.40, -.84, .10, .12, 0, 340, 12)))
    if basket: o = f([(-.38, -.78), (-.14, -1.04), (.10, -.80), (-.10, -.54)]); l.form(o, 2., .4); bl(l, f([(-.30, -.86), (-.02, -.66)]), 1.4); l.ln(f([(-.10, -.98), (.26, -.62)]), 1.6)
    if pick: bl(l, f([(.20, -.60), (.56, -.62), (.66, -1.02)]), 2.8, 1, 0); l.cv(f([(.44, -1.10), (.66, -1.05), (.84, -.90)]), 3.2)
def firepit(l, x, y, w, h, sd=1, tone=.7):
    """the pit that burns: a broken rim, an under-lit throat, fumes that lean"""
    r = rng(sd); plume(l, x - w * .1, y - w * .12, h, w * .55, w * .5, w * 1.05, tone, sd, 6); plume(l, x + w * .3, y - w * .08, h * .6, w * .5, w * .2, w * .55, tone, sd + 3, 3); a = np.linspace(0, 6.283, 30)[:-1]; o = np.c_[x + w * np.cos(a) * (1 + r.normal(0, .04, 29)), y + w * .24 * np.sin(a) * (1 + r.normal(0, .1, 29))]; n = a <= np.pi; l.blk(np.vstack([o[n], [(x - w * .9, y)]]), .0); l.ln(o[~n], 2.2); i = np.c_[x + w * .72 * np.cos(a), y + 3 + w * .14 * np.sin(a)]; l.ln(i, 1.8, 1, .4, .3, True); [l.ln([o[j], i[j]], 1.5) for j in range(0, 29, 2)]; bl(l, o[n], 3.4, 1, .03); [l.ln([o[j] + (0, 2), o[j] + (r.uniform(-4, 4), r.uniform(8, 20))], 1.6) for j in range(1, 14)]
def slump(l, x, y, w, h, sd=1, tone=.7, stairs=True, men=1):
    """a slumped spoil heap, with a ladder and a man on it for size"""
    r = rng(sd); p = [(x - w, y), (x - w * .72, y - h * .34), (x - w * .40, y - h * .62), (x - w * .16, y - h * .96), (x + w * .10, y - h), (x + w * .30, y - h * .72), (x + w * .58, y - h * .44), (x + w * .80, y - h * .30), (x + w, y)]; o = outline(p, h * .04, 9, sd, False, .8); l.form(o, 2.6, tone); l.hat([(x + w * .02, y), (x + w * .04, y - h * .98), (x + w * .30, y - h * .72), (x + w * .8, y - h * .3), (x + w, y)], 58, 4.6, 1.5, cut=.45); [l.cv([(x - w * (.7 - .2 * i), y - h * (.10 + .14 * i)), (x - w * (.35 - .1 * i), y - h * (.14 + .16 * i)), (x - w * .02, y - h * (.08 + .2 * i))], 1.4, .9) for i in range(3)]
    if stairs: ladder(l, (x - w * .52, y - 1), (x - w * .10, y - h * .86), w * .11, 8)
    if men: worker(l, x + w * .12, y - h * .96, h * .36, -1)
def hulk(l, x, y, s, a=0, fx=1, kind='wreck'):
    """a ship seen on her quarter, hull with planks and a stern. wreck: broken backed, masts by the board. storm: under a rag of sail. lantern: dismasted, a light astern. crushed: heeled in the ice"""
    f = lambda p: tr(p, x, y, s, a, fx); hull = [(-.62, -.40), (-.60, -.10), (-.50, .02), (-.1, .06), (.34, .04), (.52, -.08), (.70, -.40), (.44, -.27), (.1, -.23), (-.30, -.25), (-.44, -.42)]
    M = dict(wreck=[(-.18, .55, -14), (.22, .30, 24)], storm=[(-.28, .95, 2), (.08, 1.15, 0), (.38, .80, -3)], lantern=[(-.05, .34, 8)], crushed=[(-.24, .78, 6), (.10, .92, 4), (.36, .34, -30)])[kind]
    for i, (m, h, t) in enumerate(M):
        u = np.radians(t); q = (m + np.sin(u) * h, -.24 - np.cos(u) * h); bl(l, f([(m, -.2), q]), s * .035 + 1, 1, 0); 
        if h > .5: [bl(l, f([(m + (q[0] - m) * k - w, -.24 + (q[1] + .24) * k + .02), (m + (q[0] - m) * k + w, -.24 + (q[1] + .24) * k - .02)]), s * .02 + 1) for k, w in ((.62, .20), (.86, .14))]; [bl(l, f([(m + (q[0] - m) * .95, -.24 + (q[1] + .24) * .95), (m + e, -.25)]), 1.2, .9, .2) for e in (-.2, .19)]
        else: l.ln(f([q, (q[0] + .06, q[1] - .05)]), 2); l.ln(f([q, (q[0] - .05, q[1] - .07)]), 1.6)
    if kind == 'wreck': bl(l, f([(.0, -.30), (.62, -.02), (.95, .10)]), s * .03 + 1.2, 1, 0); [bl(l, f([p, q]), 1.4) for p, q in (((.30, -.18), (.42, .16)), ((.62, -.02), (.52, .16)))]
    if kind == 'storm': l.form(f(spline([(.02, -1.14), (.28, -1.10), (.40, -.86), (.30, -.70), (.05, -.74), (.12, -.92)], 5, True)), 2., .2); l.cv(f([(.10, -1.08), (.26, -.96), (.24, -.76)]), 1.3); l.form(f([(-.28, -.80), (-.10, -.74), (-.02, -.50), (-.12, -.58), (-.16, -.44), (-.27, -.52)]), 1.8, .2)
    if kind == 'wreck': l.form(f(hull[:4] + [(-.02, -.02), (-.12, -.10), (-.02, -.16), (-.10, -.24)] + hull[-2:]), 2.8, .3); l.form(f([(.10, -.02), (.02, -.12), (.14, -.18), (.08, -.30), (.44, -.40), (.76, -.56), (.62, -.20), (.44, -.04)]), 2.8, .3); l.hat(f([(-.6, -.12), (-.5, .02), (-.1, .06), (-.02, -.02), (-.1, -.1), (-.3, -.12)]), 6 + a, 4, 1.5); [bl(l, f([(u, -.02), (u + .02, -.17)]), 2) for u in (.02, .07)]; l.hat(f([(.12, -.03), (.16, -.16), (.68, -.38), (.62, -.20), (.44, -.04)]), -20 + a, 4, 1.5)
    else:
        l.form(f(hull), 2.8, .3); l.blk(f([(-.60, -.12), (-.50, .02), (-.1, .06), (.34, .04), (.52, -.08), (.60, -.22), (.3, -.10), (-.2, -.08)]), .92); [bl(l, f([(-.60, -.20 - u), (-.2, -.13 - u), (.3, -.15 - u), (.62, -.27 - u * 1.3)]), 1.3) for u in (0, .05)]; [l.blk(f([(u, -.22), (u, -.17), (u + .045, -.17), (u + .045, -.22)])) for u in (-.36, -.22, -.08, .06, .20)]
    l.form(f([(-.62, -.40), (-.44, -.42), (-.45, -.26), (-.61, -.22)]), 2., .2); l.blk(f([(-.57, -.36), (-.50, -.37), (-.50, -.30), (-.57, -.29)])); bl(l, f([(.68, -.42), (1.02, -.62)]), s * .025 + 1, 1, 0)
    if kind == 'lantern': bl(l, f([(-.58, -.40), (-.62, -.62)]), 2.); l.form(f([(-.67, -.62), (-.66, -.74), (-.62, -.80), (-.58, -.74), (-.57, -.62)]), 1.8, 0)
    return f([(-.62, -.69)])[0]
def shipbow(l, x, y, s):
    """a ship seen from ahead"""
    f = lambda p: tr(p, x, y, s); bl(l, f([(0, -.3), (0, -1.25)]), s * .035 + 1, 1, 0); [bl(l, f([(-w, -h), (w, -h - .02)]), s * .022 + 1) for h, w in ((.62, .40), (.86, .32), (1.08, .20))]; [bl(l, f([(0, -1.15), (u, -.36)]), 1.3, .9) for u in (-.27, .27, -.18, .18)]; [l.cv(f([(-.38 + i * .19, -.63), (-.29 + i * .19, -.58), (-.19 + i * .19, -.63)]), 2.4) for i in range(4)]
    l.form(f(spline([(-.30, -.40), (-.31, -.22), (-.22, -.06), (0, .06), (.22, -.06), (.31, -.22), (.30, -.40)], 5)), 2.8, .3); l.blk(f(spline([(.0, -.36), (.02, .06), (.22, -.06), (.31, -.22), (.30, -.40)], 5)), .92); bl(l, f([(-.32, -.40), (0, -.33), (.32, -.40)]), 2.6); [bl(l, f([(-.30, -.30 + u), (-.02, -.22 + u)]), 1.3) for u in (0, .08, .15)]; bl(l, f([(0, -.36), (-.10, -.60)]), 3, 1, 0)
def bones(l, x, y, s, fx=1):
    """a whale's bones on the sand: spine, ribs that stand and one that has fallen, the long skull"""
    f = lambda p: tr(p, x, y, s, 0, fx); sp = spline([(-.96, -.05), (-.6, -.16), (-.1, -.26), (.30, -.24), (.52, -.16)], 8); P = f(sp); [l.form(tr([(-.030, -.035), (.026, -.04), (.032, .03), (-.024, .035)], *q, s * (.7 + .6 * i / len(P))), 1.6, .2) for i, q in enumerate(P[::2])]
    for i in range(8):
        u = -.42 + i * .115; t = np.interp(u, sp[:, 0], sp[:, 1]); h = .40 * np.sin((i + 1.6) / 9.6 * np.pi) ** .7; b = f(spline([(u, t), (u - .03, t - h * .55), (u + .07, t - h * .95), (u + .16, t - h * .72)], 5)); o = limb(l, b[0], b[-1], 2, 1)[1]; l.ln(b, 1.8, .85); c = f(spline([(u, t), (u - .10, t + .02), (u - .13, .02 + .02 * (i % 3)), (u - .05, .07)], 5)); l.ln(c, 5 if i != 5 else 3, 1, .3, .7)
    sk = [(.50, -.22), (.62, -.34), (.78, -.34), (.92, -.22), (1.14, -.06), (1.22, .03), (.98, .02), (.72, .02), (.56, -.04)]; l.form(f(spline(sk, 5, True)), 2.8, .25); l.blk(f(outline(tr([(-1, .1), (-.2, -.7), (1, 0), (.1, .6)], .70, -.17, .062), .008, .03, 3))); bl(l, f([(.66, -.02), (.90, -.09), (1.16, -.01)]), 1.6); l.cv(f([(.60, .08), (.86, .06), (1.10, .10), (1.20, .05)]), 3.4); l.hat(f([(.56, -.04), (.72, .02), (.98, .02), (1.2, .02), (.9, -.08)]), 70, 3, 1.2)
def whale2(l, x, y, s, fx=1, ice=False):
    """a right whale, mouth line, eye, old scars left pale"""
    f = lambda p: tr(p, x, y, s, 0, fx); l.blk(f(spline([(-.98, -.04), (-.94, -.20), (-.70, -.31), (-.34, -.32), (.08, -.24), (.42, -.11), (.64, -.05), (.78, -.16), (.94, -.27), (1.0, -.24), (.92, -.08), (1.02, .06), (.98, .12), (.78, .04), (.60, .03), (.30, .10), (-.06, .16), (-.46, .17), (-.80, .11), (-.95, .04)], 5, True)), .93); l.blk(f(spline([(-.42, .10), (-.30, .32), (-.14, .38), (-.16, .24), (-.22, .10)], 4, True)), .93)
    W = lambda p, w: l.wipe(limb(l, *(f(p)[[0, -1]]), w, w * .3)[1]) if len(p) == 2 else [l.wipe(limb(l, a, b, w, w * .7)[1]) for a, b in zip(f(spline(p, 4))[:-1], f(spline(p, 4))[1:])]
    W([(-.96, -.03), (-.80, -.13), (-.60, -.08), (-.44, .06)], s * .022); [W([(-.90 + .10 * i, -.03 + .025 * i), (-.80 + .10 * i, .075 + .01 * i)], s * .012) for i in range(4)]; W([(-.50, -.10), (-.465, -.105)], s * .035); [W(q, s * .014) for q in ([(-.20, -.24), (-.02, -.12)], [(-.14, -.26), (.04, -.15)], [(.20, -.10), (.36, .0)])]
def range_(l, x0, x1, y, h, sd=1, n=6, tone=.4):
    """one long range that fades to nothing at its foot"""
    r = rng(sd); X = np.linspace(x0, x1, n * 2 + 1); Y = [y - (h * r.uniform(.55, 1.) if i % 2 else h * r.uniform(.12, .32)) for i in range(len(X))]; Y[0] = Y[-1] = y - h * .10; X[1:-1] += r.normal(0, (x1 - x0) / n * .10, len(X) - 2); o = outline(np.c_[X, Y], h * .028, 7, sd, False, .9); l.wipe(np.vstack([o, [(x1, y + 2), (x0, y + 2)]]))
    [l.tone(np.vstack([o + (0, h * .10 * i), [(x1, y - h * .05 * (3 - i)), (x0, y - h * .05 * (3 - i))]]), tone * (1 - .22 * i)) if False else None for i in range(3)]; bl(l, o, 2.8, 1, .03)
    for i in range(1, len(X) - 1, 2):
        p, q = A(X[i], Y[i]), A(X[i + 1], Y[i + 1]); d = A(-(p[0] - X[i - 1]) * .10, y - p[1]) * r.uniform(.45, .7); rd = [p]; [rd.append(rd[-1] + d / 6 + r.normal(0, h * .035, 2)) for _ in range(6)]; rd = np.array(rd); bl(l, rd, 1.8, 1, .1); l.blk(np.vstack([rd[:4], [q * .45 + p * .55]]), .95); l.hat(np.vstack([rd, [(q[0], min(y, q[1] + h * .45))], [q]]), 60, h * .035 + 1.6, 1.5, 1, cut=.55); [bl(l, [p * (1 - v) + A(X[i - 1], Y[i - 1]) * v + (6, h * .10), p * (1 - v) + A(X[i - 1], Y[i - 1]) * v + (2, h * r.uniform(.24, .40))], 1.3, .9) for v in (.35, .62)]
def clockspire(l, x, y, h, yaw=30):
    """the Spire: tall, stepped, its clock stopped, ice down one side"""
    tower3(l, x, y, h * .62, .34, .86, 'flat', 0, yaw, 3, .4, 2); v = V(l, x, y, h * .62, yaw, 16); q = v.p((0, 0, .86)); tower3(l, q[0], q[1] + h * .015, h * .46, .34, .56, 'spire', .72, yaw, 5, .4, 1); v2 = V(l, q[0], q[1] + h * .015, h * .46, yaw, 16); c = v2.p((0, -.17, .40)); w = h * .062; l.form(G.arc(*c, w, w * 1.05, 0, 360, 26), 2.4, 0); [l.ln([c + .72 * w * A(np.cos(a), np.sin(a)), c + .95 * w * A(np.cos(a), np.sin(a))], 1.2) for a in np.arange(0, 6.2, .524)]; l.ln([c, c + w * A(-.30, -.52)], 2.4); l.ln([c, c + w * A(.62, -.44)], 1.8)
    e = [v.p((.17, -.17, z)) for z in (.84, .5, .2)]; [l.form(spline([p, p + (h * .015, h * .06), p + (h * .004, h * k), p + (-h * .012, h * .05)], 4, True), 1.4, .1) for p, k in zip(e, (.16, .12, .09))]
def bear3(l, x, y, s, fx=1):
    """the one they do not name, walking: long neck, low head, high rump, four legs in a stride; few strokes"""
    f = lambda p: tr(p, x, y, s, 0, fx); k = 1.
    far = [[(-.40, -.44), (-.30, -.24), (-.22, -.10), (-.26, 0), (-.08, 0), (-.06, -.12), (-.12, -.40)], [(.62, -.44), (.60, -.26), (.70, -.14), (.72, -.01), (.88, -.01), (.86, -.16), (.80, -.44)]]
    for q in far: l.form(f(spline(q, 5)), 2.4); l.hat(f(spline(q, 5)), 62, 4.2, 1.6)
    b = spline([(-1.12, -.30), (-1.14, -.37), (-1.06, -.44), (-.98, -.53), (-.92, -.60), (-.86, -.63), (-.82, -.59), (-.70, -.63), (-.56, -.72), (-.42, -.84), (-.28, -.90), (-.12, -.86), (.10, -.80), (.34, -.84), (.54, -.93), (.70, -.88), (.80, -.74), (.84, -.58), (.80, -.42), (.70, -.28), (.62, -.16), (.58, -.05), (.62, 0), (.38, .01), (.38, -.10), (.42, -.24), (.38, -.36), (.22, -.38), (.0, -.35), (-.16, -.33), (-.28, -.34), (-.36, -.22), (-.46, -.08), (-.50, .0), (-.74, .0), (-.72, -.07), (-.62, -.12), (-.58, -.26), (-.56, -.40), (-.66, -.44), (-.78, -.40), (-.92, -.32), (-1.04, -.26)], 5); l.form(f(b), 3.4, 0, amp=.3)
    l.hat(f(spline([(-.40, -.36), (-.2, -.44), (.2, -.48), (.42, -.46), (.62, -.56), (.80, -.44), (.62, -.16), (.58, -.02), (.40, -.02), (.42, -.24), (.36, -.37), (.0, -.36), (-.28, -.35)], 5)), 58, 5.6, 1.7, cut=.4); l.hat(f([(-.54, -.36), (-.38, -.32), (-.48, -.05), (-.6, -.1)]), 64, 4.6, 1.5, cut=.3)
    [bl(l, f(spline(q, 5)), 1.9, 1, .08) for q in ([(-.50, -.70), (-.42, -.56), (-.44, -.42)], [(.44, -.78), (.36, -.60), (.44, -.42)], [(-.70, -.58), (-.66, -.50), (-.70, -.45)])]; l.blk(f(spline([(-1.15, -.345), (-1.09, -.39), (-1.06, -.35), (-1.10, -.31)], 4, True))); l.ln(f([(-1.08, -.30), (-.96, -.36)]), 2., 1, .2); l.ln(f([(-.965, -.465), (-.935, -.475)]), 3.6, 1, .1, .1); l.cv(f([(-.90, -.60), (-.865, -.56), (-.83, -.585)]), 1.8)
    [l.ln(f([(u, -.012), (u - .03, .028)]), 2.2, 1, .1, .7) for u in (-.72, -.66, -.60, .40, .46, .52)]; [l.ln(f(q), 1.6, .9) for q in ([(-.30, -.80), (-.24, -.72)], [(-.12, -.78), (-.07, -.70)], [(.56, -.82), (.62, -.74)], [(.10, -.70), (.15, -.63)])]
def eel3(l, x, y, w, s, sd=1, fx=1):
    """one body: blunt head, jaw and eye, a fin along the back, a tail flattened to an oar"""
    t = np.linspace(0, 1, 90); c = np.c_[x + fx * w * t, y - w * .052 * np.sin(t * 9.2 + .4) * (1 + .5 * t)]; d = np.gradient(c, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.c_[-d[:, 1], d[:, 0]] * fx; v = s * np.interp(t, [0, .015, .05, .11, .20, .5, .8, .93, 1], [.18, .62, .92, .86, 1., .84, .46, .34, .05]); up, lo = c - n * v[:, None], c + n * v[:, None]; fin = np.interp(t, [0, .20, .30, .7, .9, .97, 1], [0, 0, .5, .55, .75, .5, 0]) * s
    e = up - n * fin[:, None] * (1 + .10 * np.sin(t * 160))[:, None]; m = t > .2; l.form(np.vstack([up[m], e[m][::-1]]), 1.6, .3); [l.ln([up[i], e[i] + d[i] * 3], 1.1, .9) for i in range(20, 88, 2)]; l.form(np.vstack([up, lo[::-1]]), 2.8, .6); l.hat(np.vstack([c + n * v[:, None] * .15, lo[::-1]]), 76, 3.8, 1.3)
    l.cv([c[1] + n[1] * v[1] * .3, c[5] + n[5] * v[5] * .42, c[9] + n[9] * v[9] * .30], 2.4); q = c[6] - n[6] * v[6] * .38; l.form(G.arc(*q, s * .15, s * .15, 0, 360, 12), 1.4, 0); l.blk(G.arc(*q, s * .08, s * .08, 0, 330, 9)); l.cv([c[11] - n[11] * v[11] * .3, c[12] + n[12] * v[12] * .1, c[11] + n[11] * v[11] * .5], 2.); l.form(spline([c[13] + n[13] * v[13] * .2, c[18] + n[18] * v[18] * .75, c[19] + n[19] * v[19] * .2], 4, True), 1.6, .2)
def seal(l, x, y, s, fx=1): f = lambda p: tr(p, x, y, s, 0, fx); l.blk(f(spline([(-.72, -.36), (-.66, -.50), (-.52, -.54), (-.42, -.44), (-.34, -.26), (-.10, -.20), (.24, -.16), (.48, -.05), (.66, -.12), (.74, -.02), (.56, .03), (.2, .05), (-.26, .05), (-.44, -.02), (-.52, -.18), (-.60, -.30)], 5, True)), .93); l.ln(f([(-.30, -.02), (-.44, .10)]), 3.4)
def plates(l, x, y, w, sd=1, k=.9):
    """broken plates of ice that would fit each other"""
    r = rng(sd); a, b, i, U, V_ = [None] * 5; P = [(r.uniform(-1, 1), r.uniform(-1, 1)) for _ in range(14)]; import shapely, shapely.ops as so; vd = shapely.voronoi_polygons(sg.MultiPoint(P), extend_to=sg.box(-1.6, -1.6, 1.6, 1.6)); el = sg.Point(0, 0).buffer(1.05)
    for g in vd.geoms:
        q = g.intersection(el).buffer(-.055)
        if q.is_empty or q.geom_type != 'Polygon' or q.area < .03: continue
        c = q.centroid; dr = A(c.x, c.y) * .14; o = np.array(q.exterior.coords)[:-1] + dr; o = np.c_[x + w * o[:, 0], y + w * .36 * o[:, 1]]; o = outline(o, 1.2, 7, int(r.integers(999)), True, .8); l.ln(o + (1.5, w * .035 + 2), 2.4, k, .3, .2, True); l.wipe(o); l.ln(o, 1.8, k, .3, .2, True)
def barrow3(l, x, y, w, kind='', sd=1, tone=.4):
    """a mound of the dead. '' shut, 'open' broken into, 'ring' with its stones, 'road' torches to the door"""
    r = rng(sd); c = np.c_[x + w * np.linspace(-1, 1, 30), y - w * .60 * np.cos(np.linspace(-1.5, 1.5, 30)) ** .7 * (1 + .04 * np.sin(np.linspace(0, 11, 30) + sd))]; l.form(c, 3., tone); l.hat(np.vstack([c[14:], [(x + w * .1, y)]]), 64, 4.4, 1.7, cut=.4); [l.cv([(x - w * (.80 - .22 * i), y - w * (.10 + .10 * i)), (x - w * (.60 - .2 * i), y - w * (.20 + .11 * i)), (x - w * (.42 - .2 * i), y - w * (.22 + .12 * i))], 1.6, .9) for i in range(3)]; d = w * .15
    if kind == 'open': h = f = np.array([(x - d * 2.6, y), (x - d * 2.1, y - d * 1.6), (x - d * 1.1, y - d * 2.7), (x + d * .4, y - d * 2.4), (x + d * 1.5, y - d * 2.9), (x + d * 2.3, y - d * 1.3), (x + d * 2.7, y)]); l.wipe(h); l.doors = getattr(l, 'doors', []) + [outline(h, 2, 6, sd)]; l.ln(outline(h, 2, 6, sd, False), 3); [l.form(tr(outline([(-.5, 0), (-.42, -.32), (.1, -.44), (.5, -.2), (.46, .04)], .03, .15, i), x + u * d, y + v * d, d * k), 2., tone) for i, (u, v, k) in enumerate(((-2.4, .3, 1.5), (2.2, .4, 1.9), (3.7, .1, 1.1), (.4, .5, 1.0)))]
    else:
        q = [(x - d, y), (x - d * .9, y - d * 2), (x + d * .9, y - d * 2), (x + d, y)]; l.wipe(q); l.doors = getattr(l, 'doors', []) + [q]; l.form(tr(outline([(-1.9, -1.95), (-1.7, -2.7), (1.6, -2.85), (1.9, -2.05)], .06, .5, sd), x, y, d), 2.4, tone * .6); [l.form(tr(outline([(s_ * 1.02, 0), (s_ * .95, -1.95), (s_ * 1.7, -1.95), (s_ * 1.85, 0)], .05, .5, sd + s_ + 2), x, y, d), 2.2, tone * .6) for s_ in (-1, 1)]
    if kind == 'ring': [l.form(tr(outline([(-.5, 0), (-.42, -1.3 * h_), (.05, -1.6 * h_), (.46, -1.2 * h_), (.5, 0)], .05, .3, i), x + u * w, y + v * w, w * .10, t), 2.2, tone * .6) for i, (u, v, h_, t) in enumerate(((-1.12, .04, 1.2, -5), (-.80, .13, 1., 4), (-.42, .17, .9, -3), (.44, .17, 1.05, 6), (.82, .12, .7, 24), (1.14, .03, 1.3, 3)))]
    if kind == 'road': [(l.ln([(x + u * w, y + v * w), (x + u * w, y + v * w - w * h_)], 3.2, 1, .2, .1), l.blk(spline([(x + u * w - w * .035, y + v * w - w * h_), (x + u * w - w * .02, y + (v - h_ - .13) * w), (x + u * w + w * .03, y + (v - h_ - .20) * w), (x + u * w + w * .04, y + (v - h_ - .02) * w)], 4, True))) for u, v, h_ in ((-.30, .06, .26), (.30, .06, .26), (-.42, .20, .32), (.42, .20, .32))]
def funeral(l, x, y, s):
    """four bent bearers under one coffin, a priest before it, the grave dug"""
    f = lambda p: tr(p, x, y, s)
    def one(u, k=1., c=1.):
        b = lambda p: tr(p, *f([(u, 0)])[0], s * k); l.form(b(spline([(-.18, .02), (-.17, -.36), (-.08, -.62), (.10, -.64), (.16, -.40), (.14, .02)], 5)), 1.6, 0, black=c); l.wipe(limb(l, *b([(-.03, .0), (-.01, -.22)]), s * .035, 1)[1]); l.form(b(spline(np.array(G.arc(.17, -.68, .10, .12, 0, 330, 9)), 2, True)), 1.4, 0, black=c)
    for u in (-.86, .34): one(u, 1.05)
    c = f([(-1.10, -.74), (-1.02, -.97), (.42, -1.0), (.80, -.86), (.74, -.68), (-1.04, -.62)]); l.wipe(c + (0, 2)); l.form(c, 3.2, 0); bl(l, f([(-1.07, -.79), (.78, -.86)]), 1.8)
    for u in (-.52, .66): one(u)
    p = f([(1.42, .02)])[0]; b = lambda q: tr(q, *p, s * 1.08); l.form(b(spline([(-.22, 0), (-.13, -.45), (-.10, -.72), (.10, -.72), (.14, -.42), (.24, 0)], 5)), 1.6, 0, black=1); l.blk(b(spline([(-.09, -.72), (-.05, -.98), (.04, -1.02), (.11, -.90), (.09, -.72)], 4, True))); l.ln(b([(.08, -.58), (.30, -.64)]), 4); l.ln(b([(.31, 0), (.31, -1.12)]), 2.8, 1, .1, .1); l.ln(b([(.20, -1.06), (.42, -1.06)]), 2.6, 1, .1, .1); l.ln(b([(.31, -1.1), (.31, -1.24)]), 2.6, 1, .1, .1)
    g = f([(1.98, .06), (2.14, -.12), (2.92, -.14), (2.84, .05)]); l.form(g, 2.4, 0); l.blk(f([(2.04, .05), (2.18, -.08), (2.86, -.10), (2.80, .04)])); heap(l, *f([(3.46, .02)])[0], s * .52, s * .38, 4, .3); bl(l, f([(3.40, -.30), (3.58, -.80)]), 2.6, 1, 0); l.form(f([(3.32, -.14), (3.48, -.10), (3.46, -.36), (3.34, -.36)]), 1.6, .3)
def grave3(l, x, y, h, a=0, kind=0, k=1.):
    f = lambda p: tr(p, x, y, h, a); S_ = [[(-.30, .04), (-.30, -.62), (-.18, -.90), (.16, -.92), (.30, -.62), (.32, .04)], [(-.30, .04), (-.28, -.70), (-.12, -.58), (.05, -.80), (.14, -.60), (.30, -.66), (.30, .04)], [(-.08, .04), (-.08, -.52), (-.32, -.50), (-.32, -.66), (-.08, -.66), (-.07, -.96), (.08, -.96), (.08, -.66), (.30, -.68), (.30, -.52), (.08, -.52), (.10, .04)]][kind]; p = f(outline(S_, .012, .10, kind + int(x) % 50)); l.form(p, 2.4, .3, k=k); l.hat(f([(.06, 0), (.06, -.8), (.30, -.6), (.32, .04)]) if kind < 2 else f([(.0, 0), (.0, -.96), (.08, -.96), (.1, .04)]), 84 + a, 3, 1.4, k); l.cv([(x - h * .5, y + 3), (x - h * .1, y - 1), (x + h * .5, y + 4)], 1.8, k)
def offerings(l, x, y, h, sd=1):
    """a drowned tree the fen folk hang things in"""
    oldtree(l, x, y, h, sd, 1, True, .05); r = rng(sd); W = [(-.34, -.66), (-.16, -.84), (.10, -.88), (.30, -.70), (.40, -.60), (-.42, -.56)]
    for i, (u, v) in enumerate(W):
        a = A(x + u * h, y + v * h); L_ = h * (.10 + .12 * r.random()); b = a + (0, L_); l.ln([a, b], 1.4, 1, .2, .1); s_ = h * .055
        if i % 3 == 0: l.form(b + np.array(outline([(-1, 0), (-.8, 1.4), (.8, 1.4), (1, 0)], .1, .6, i)) * s_, 1.8, .4); l.ln([b, b - (0, 0)], 1)
        elif i % 3 == 1: l.blk(b + np.array([(-.5, 0), (-.9, 2.4), (-.2, 2.0), (.2, 2.7), (.6, 2.1), (.5, 0)]) * s_)
        else: l.form(b + spline([(0, 0), (.8, .8), (.5, 1.9), (-.5, 1.9), (-.8, .8)], 4, True) * s_, 1.8, .2); l.ln([b + (-.35 * s_, .9 * s_), b + (-.1 * s_, 1. * s_)], 1.8); l.ln([b + (.3 * s_, .9 * s_), b + (.5 * s_, 1. * s_)], 1.8)
def traps(l, x, y, s, n=3):
    """willow eel traps drying on a rail"""
    bl(l, [(x - s * .1, y - s * .92), (x + s * (.45 * n + .1), y - s * .96)], 3., 1, 0); [bl(l, [(x + u, y + 4), (x + u + 1, y - s)], 3.2, 1, 0) for u in (0, s * .45 * n)]
    for i in range(n): u = x + s * (.22 + .45 * i); L_ = s * (.58 + .1 * (i % 2)); o = np.array([(-.10, 0), (-.13, .25), (-.10, .72), (-.19, 1.), (.19, 1.), (.10, .72), (.13, .25), (.10, 0)]) * L_ + (u, y - s * .90); l.form(spline(o, 3, True), 2., .4); [l.cv([(u - w * L_, y - s * .90 + v * L_), (u, y - s * .90 + (v + .04) * L_), (u + w * L_, y - s * .90 + v * L_)], 1.6) for v, w in ((.22, .12), (.45, .115), (.70, .10), (.86, .14))]; [l.ln([(u + d * L_, y - s * .90 + .1 * L_), (u + d * 1.3 * L_, y - s * .90 + .96 * L_)], 1.2) for d in (-.06, 0, .06)]
