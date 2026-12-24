"""What is seen of a keeper from over their table: hands, forearms, feet (2026-12-23). Everything here is built to be looked at from above and in front.
A foot from there is a foreshortened wedge: round toe, wide ball, narrow waist and heel, the shin rising behind it. Never a box: no side of it is straight."""
from geo import *
import geo, table_kit as tk
import props as pr


def _groove(d, p, a, b, r=.0013, k=.0016): return smax(d, -s_cap(p, a, b, r), k)


# across (thumb at -x), length, where it points, how thick
FING = ((-.0345, .076, -.11, .0108), (-.0115, .087, -.02, .0112), (.0120, .080, .07, .0106), (.0340, .060, .20, .0093))
def hand_f(curl=.35, spread=1.0, bony=.6, fat=1.0, hook=False):
    """a right hand, palm down on y = 0, wrist at z = 0, fingers along z. curl 0 flat .. 1 drawn up like a claw; bony: tendons and knuckles"""
    J = []
    for i, (x, l, a, r) in enumerate(FING):
        a = a * spread; r = r * (.85 + .15 * fat); d = A((np.sin(a), 0, np.cos(a))); up = A((0, 1, 0)); b = A((x, .0215, .092 - .0075 * abs(i - 1.25) ** 1.3)); c = curl * (1 + .12 * (i - 1))
        m = b + d * l * (.47 - .06 * c) + up * (.004 + .017 * c); n = m + d * l * (.29 - .06 * c) - up * (.007 + .011 * c); e = n + d * l * (.21 - .06 * c) - up * (.005 + .008 * c); e[1] = max(e[1], r * .74); J.append((b, m, n, e, r, d))
    T = [A((-.024, .0195, .010)), A((-.052, .0175, .036)), A((-.066, .0145, .066)), A((-.0675, .0115, .090))]
    if hook: T = [A((-.024, .0195, .008)), A((-.054, .0180, .030)), A((-.074, .0060, .052)), A((-.074, -.0200, .064))]      # over the edge of the table and down
    def f(p):
        d = smin(s_ell(p, (.001, .0165, .052), (.0435, .0165, .052)), s_ell(p, (.020, .0145, .030), (.024, .0150, .038)), .010); d = smin(d, s_cap(p, (0, .024, -.055), (0, .0205, .010), .0255 * fat, .0245 * fat), .020); d = smin(d, s_ell(p, (-.026, .0150, .028), (.021, .0140, .032)), .010)
        for i, (b, m, n, e, r, _) in enumerate(J):
            d = smin(d, s_cap(p, A((b[0] * .30, .0315, .012)), b + (0, .0045, -.004), .0030, .0050), .0065 - .003 * bony) if bony else d
            g = smin(smin(s_cap(p, b, m, r * 1.02, r * .95), s_cap(p, m, n, r * .95, r * .86), .0022), s_cap(p, n, e, r * .86, r * .74), .0022); g = smin(g, s_ell(p, m + (0, .0015, 0), (r * 1.10, r * 1.05, r * 1.15)), .004); d = smin(d, smin(g, s_ell(p, b + (0, .0040, 0), (r * 1.10, r * (.9 + .35 * bony), r * 1.2)), .006), .0042)
        t = smin(smin(s_cap(p, T[0], T[1], .0150, .0132), s_cap(p, T[1], T[2], .0128, .0112), .004), s_cap(p, T[2], T[3], .0115, .0092), .004); t = smin(t, s_ell(p, T[2] + (0, .002, 0), (.0128, .0118, .0128)), .004); d = smin(d, t, .010)
        for b, m, n, e, r, q in J:      # the folds of skin over the joints
            s = A((q[2], 0, -q[0]))
            for c, h, w in ((m, r * 1.08, .8), (m + q * .0045, r * 1.02, .62), (m - q * .0045, r * 1.06, .62), (n, r * .92, .62)): d = _groove(d, p, c + s * r * w + (0, h, 0), c - s * r * w + (0, h, 0), .0008 + .0005 * bony)
        return d
    return f, J, T


def hand(S, wrist, fwd, left=False, y=.8, skin=('#a97a5c', '#8a5a44'), k=1.0, curl=.35, spread=1.0, bony=.6, fat=1.0, nails=('#a5826a', '#6a4a3a'), tilt=0.0, res=.0023, hook=False, grime=0.0, burn=None):
    """lays it on the table: wrist (x, z), the way the fingers point (x, z). -> the wrist's own place, for forearm()"""
    F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F) * (-1 if left else 1); f, J, T = hand_f(curl, spread, bony, fat, hook); o = (wrist[0], y, wrist[1]); put = lambda m: m.scale(k).rot('x', tilt).place(o, X, (0, 1, 0), F)
    m = sdf(f, (-.092, -.040 if hook else -.004, -.060), (.072, .066, .200), res); m.V += .0005 * geo.fbm(m.V * 300, 3, 2)[:, None] * A((0, 1, 0)); S.add(put(m), 'skin', skin[0], skin[1], shine=.18, ink=.9)
    if grime:                      # soot in the creases, thickest at the tips and between the knuckles
        for j, (b, m_, n, e, r, d) in enumerate(J):
            for q, rr, g in ((e, .0125, .62), (n, .0085, .50), (m_, .0090, .42), (b * .5 + J[max(j - 1, 0)][0] * .5, .0105, .55)): w = put(ball(.0001, n=4).move(*q)).V.mean(0); S.stains.append((*w, rr * k, g * grime, '#1d140e'))
        for q, rr, g in ((T[3], .0125, .6), (T[2], .009, .4), (A((.006, .030, .020)), .016, .30), (A((-.012, .033, .062)), .012, .22)): w = put(ball(.0001, n=4).move(*q)).V.mean(0); S.stains.append((*w, rr * k, g * grime, '#1d140e'))
    if burn: q = ball(.0110, .0009, .0060, 14, .0024, 5).rot('y', 34).move(burn[0], burn[1], burn[2]); S.add(put(q), 'skin', '#bd8068', '#9a6050', shine=.35, ink=0)      # an old burn, healed smooth
    N = []
    for (b, m_, n, e, r, d) in J:
        v = e - n; v /= np.linalg.norm(v); u = np.cross(np.cross(v, (0, 1, 0)), v); u /= np.linalg.norm(u); N.append(ball(r * .60, .0014, r * .74, 12).place(e + u * r * .62 + v * r * .30, np.cross(u, v), u, v))
    v = T[3] - T[2]; v /= np.linalg.norm(v); u = A((-.35, .9, .2)) if hook else A((0, 1., 0)); u = u - v * (u @ v); u /= np.linalg.norm(u); N.append(ball(.0066, .0015, .0084, 12).place(T[3] + u * (.0088 if hook else .0082) + (-.0012, 0, .002), np.cross(u, v), u, v)); S.add(put(add(N)), 'skin', *nails, shine=.5, ink=.8); return A((wrist[0], y + .0235 * k, wrist[1])) - F * .040 * k


def forearm(S, w, elbow, sh, skin=('#a97a5c', '#8a5a44'), r=(.0262, .042, .046, .058), res=.0065, add_to=True):
    """from the wrist to where the picture ends; returns out(t, angle, off): the skin's own place, for what is worn or drawn on it"""
    w, e, s_ = A(w, float), A(elbow, float), A(sh, float); ax = (e - w) / np.linalg.norm(e - w)
    def fa(p):
        d = s_cap(p, w - ax * .012, w + (e - w) * .35, r[0], r[1] * .90); d = smin(d, s_cap(p, w + (e - w) * .35, e, r[1] * .97, r[1] * 1.03), .03); d = smin(d, s_ell(p, w + (e - w) * .45 + A((0, .010, 0)), (r[1] * 1.1, r[1] * 1.1, .060)), .03); return smin(d, s_cap(p, e, s_, r[2], r[3]), .03)
    lo, hi = np.minimum(np.minimum(w, e), s_) - .09, np.maximum(np.maximum(w, e), s_) + .09
    if add_to: S.add(sdf(fa, lo, hi, res), 'skin', *skin, shine=.18, ink=.9)
    up = A((0, 1, 0)) - ax * ax[1]; up /= np.linalg.norm(up); si = np.cross(ax, up)
    def out(t, an, lift=.0):
        c = w + (e - w) * t; d = np.cos(an) * up + np.sin(an) * si; q = np.linspace(.01, .11, 51); k = np.argmax(fa(c + q[:, None] * d) > 0); return c + d * (q[k] - .001 + lift)
    return out


def bracer(S, out, t0=.03, t1=.36, c=('#4e3120', '#35210f'), lace=('#8a7448', '#5e4e34')):
    q = np.linspace(0, 2 * np.pi, 27)[:-1]; ts = np.linspace(t0, t1, 7); n = len(q); V = np.array([[out(t, a, .0022 + (.0022 if j in (0, 6) else 0)) for a in q] for j, t in enumerate(ts)]).reshape(-1, 3); F_ = []
    for j in range(6): i = np.arange(n) + j * n; k = (np.arange(n) + 1) % n + j * n; F_ += [np.stack([i, k, k + n], 1), np.stack([i, k + n, i + n], 1)]
    S.add(thick(Mesh(V, np.concatenate(F_), crease=.3), .003), 'leather', *c, shine=.25)
    if lace: S.add(add([rope([out(t, a, .0055) for a in np.linspace(0, 2 * np.pi, 20)], .0030, 1) for t in np.linspace(t0 + .06, t1 - .07, 3)]), 'straw', *lace, ink=.6)


# ================================================================== feet
def _sole(w=1.0, l=1.0, side=1, grow=0.0):
    """the outline of a right shoe's sole, toe along +z, the ankle over (0, 0); side -1: a left one"""
    P = A([(0, -.074), (.027, -.066), (.037, -.040), (.034, -.005), (.033, .030), (.043, .070), (.053, .110), (.050, .148), (.034, .182), (.006, .200), (-.022, .194), (-.041, .168), (-.050, .128), (-.050, .092), (-.040, .052), (-.031, .015), (-.034, -.020), (-.036, -.048), (-.024, -.068)], float)
    q = smooth_path(np.stack([P[:, 0] * w * side, 0 * P[:, 0], P[:, 1] * l], 1), 5, closed=True)[:, [0, 2]]
    if grow: import shapely.geometry as sg; q = np.asarray(sg.Polygon(q).buffer(grow).exterior.coords)[:-1]
    return q


def shoe(S, at, yaw=0.0, left=False, kind='clog', c=('#4a3020', '#2c1b12'), sole=('#241812', '#17100c'), w=1.0, l=1.0, wear=1.0, seed=1, shin=None, y=0.0, k=1.0):
    """one foot on the floor. at (x, z) of the ankle; yaw 0: toe straight toward us, plus: turned to our right. kind: clog (thick notched sole, welt, strap), boot (thin sole, laced), turnshoe (soft, no heel), sandal.
    shin: (kind, colour, colour2, top height) 'wrap' | 'hose' | 'bare' | 'boot' (its own leather goes on up)"""
    import shapely, shapely.geometry as sg
    side = -1 if left else 1; Q = lambda m: m.scale(k).rot('y', 180 - yaw).move(at[0], y, at[1]); R = rng(seed); thk = {'clog': .030, 'boot': .017, 'turnshoe': .007, 'sandal': .012}[kind]; flat = lambda m, h: m.place((0, h, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0))
    o = _sole(w, l, side); full = sg.Polygon(o).buffer(0); gap = [sg.box(-.1, -.012, .1, .020)] if kind == 'clog' else []
    parts = full.difference(gap[0]) if gap else full
    for g in (parts.geoms if parts.geom_type == 'MultiPolygon' else [parts]): S.add(Q(flat(plate(np.asarray(g.exterior.coords)[:-1], thk, .003), 0)), 'leather' if kind != 'clog' else 'wood', *sole, *(((2, 0, .15, .5),) if kind == 'clog' else ()), shine=.12)
    if gap: S.add(Q(flat(plate(np.asarray(full.buffer(-.002).exterior.coords)[:-1], .014, .002), thk - .016)), 'wood', *sole, (2, 0, .15, .4), shine=.1)
    y0 = thk; sx = side
    if kind == 'sandal': up = None
    else:
        hi = .20 if kind in ('boot', 'clog') else .085
        def f(p):
            q = p * A((sx / w, 1, 1 / l)); d = s_ell(q, (0, y0 + .032, -.030), (.0365, .046, .044)); d = smin(d, s_ell(q, (.002, y0 + .018, .132), (.0500, .0335, .066)), .016); d = smin(d, s_ell(q, (.018, y0 + .012, .112), (.034, .026, .060)), .012); d = smin(d, s_cap(q, (0, y0 + .070, .010), (-.002, y0 + .026, .108), .0385, .0300), .026)
            if hi > .1: rr = .0030 * np.sin(q[..., 1] * 165 + q[..., 0] * 22 + 1.2) * np.clip((q[..., 1] - y0 - .045) * 30, 0, 1); d = smin(d, s_cap(q, (0, y0 + .050, -.022), (0, hi, -.020), .0405, .0470) - rr, .016)
            # it breaks where the toes bend, and sinks over them
            for z, h in ((.082, .0030), (.094, .0036), (.107, .0026)): a = z + .010 * np.cos(q[..., 0] * 40); d = d + h * np.exp(-((q[..., 2] - a) / .0034) ** 2) * np.clip((q[..., 1] - y0 - .02) * 60, 0, 1)
            d = d + .0016 * noise(q * 55, seed); top = hi + .004 * np.sin(q[..., 0] * 70 + 2) if hi > .1 else y0 + .052 + .010 * np.clip(-q[..., 2] * 20, 0, 1); d = smax(d, q[..., 1] - top, .003)
            return smax(d, -(q[..., 1] - y0 + .002), .002)
        m = sdf(f, (-.075, -.002, -.10), (.075, hi + .02, .225), .0036); S.add(Q(m), 'leather', *c, shine=.05, gloss=5)
        ys = np.linspace(y0, .16, 120)
        def up(x, z, off=.0014):
            p = np.stack([np.full(120, x), ys, np.full(120, z)], 1); i = np.nonzero(f(p) < 0)[0]; return (x, (ys[i[-1]] if len(i) else y0) + off, z)
        welt = np.concatenate([_sole(w, l, side, .0025)] * 1); S.add(Q(tube(np.stack([welt[:, 0], 0 * welt[:, 0] + y0 + .001, welt[:, 1]], 1), .0046 if kind == 'clog' else .0030, 7, closed=True)), 'leather', *sole, shine=.15)
        if kind in ('clog', 'boot'):       # stitches along it
            n = len(welt); L = [tube([(welt[i][0] * .985, y0 + .0060, welt[i][1]), (welt[(i + 1) % n][0] * .985, y0 + .0060, welt[(i + 1) % n][1])], .0011, 4) for i in range(0, n, 3)]; S.add(Q(add(L)), 'straw', '#a08a5a', '#6e5c38', ink=.3)
        # the seam of the toe cap
        if kind != 'turnshoe': S.add(Q(add([tube([up(x * w, .128 * l + .018 * np.cos(x * 34) + dz) for x in np.linspace(-.046, .046, 17)], .0011, 5) for dz in (0, .005)])), 'plain', '#1a100a', ink=.4)
        if kind == 'clog':                 # a strap over the instep, its buckle outside
            for dz in (0,): S.add(Q(thick(grid(lambda u, v: tuple(np.moveaxis(A([[up((a - .5) * .088 * w, .046 + (b - .5) * .022 + .010 * (a - .5), .0026) for b in (0, .33, .67, 1)] for a in np.linspace(0, 1, 19)])[(u * 18).round().astype(int), (v * 3).round().astype(int)], -1, 0)), 18, 3), .0032)), 'leather', '#5e3d26', '#38220f', shine=.3)
            q = up(.026 * sx, .048); S.add(Q(tube([(q[0] + a, q[1] + .0065, q[2] + b) for a, b in ((-.010, -.015), (.008, -.015), (.008, .015), (-.010, .015))], .0024, 6, closed=True)), 'iron', '#8a8e98', '#6a3d26', (.1, 30, .4), shine=.9)
        elif kind == 'boot':               # laced up the front
            T = []
            for j, z in enumerate((.074, .058, .042, .028)): T += [curl_(up(-.017, z), up(.017, z - .013), up(0, z - .006, .0045)), curl_(up(.017, z), up(-.017, z - .013), up(0, z - .006, .0045))]
            S.add(Q(add(T)), 'straw', '#8a7448', '#5e4e34', ink=.6)
        if wear:                           # where sparks and stone have bitten: pale scrapes, dark burns
            M = [ball(.0030 + .004 * R.random(), .0009, .0022 + .002 * R.random(), 8).rot('y', R.random() * 180).move(*up((R.random() - .5) * .074 * w, .085 + .10 * R.random(), .0004)) for _ in range(int(9 * wear))]; S.add(Q(add(M[::2])), 'plain', '#7d5c40', ink=0, shine=.1); S.add(Q(add(M[1::2])), 'soot', '#0e0907', ink=.3) if len(M) > 1 else None
    if kind == 'sandal' or shin and shin[0] == 'bare': foot(S, Q, thk if kind == 'sandal' else 0, side, w, l, shin[1:3] if shin and shin[0] == 'bare' else ('#a97a5c', '#8a5a44'), kind == 'sandal')
    if shin:
        kd, a, b, h = shin; z0 = y0 + (.075 if kind in ('boot', 'clog') else .045)
        if kd in ('wrap', 'hose'):
            def g(u, v): an = u * TAU_; yy = z0 + (h - z0) * v; s = (yy / .036 + u) % 1.0 if kd == 'wrap' else .5; r = .0385 + .016 * np.clip((yy - .12) / .22, 0, 1) + (.0052 * s if kd == 'wrap' else .002 * np.sin(yy * 60 + an)); return np.cos(an) * r, yy + (.006 * np.sin(an) if kd == 'wrap' else 0), -.020 + np.sin(an) * r * 1.06
            m = grid(g, 40, int((h - z0) / .0045), wrapu=True); S.add(Q(m), 'cloth', a, b, (0, 300, 0, .3))


TAU_ = 2 * np.pi
def curl_(a, b, m): return tube(smooth_path([a, m, b], 5), .0021, 6)


def foot(S, Q, h, side, w, l, skin, straps):
    """a bare foot, in a sandal or on the floor"""
    T = ((-.030, .182, .0135), (-.008, .190, .0098), (.010, .182, .0092), (.026, .170, .0086), (.040, .154, .0082))
    def f(p):
        q = p * A((side / w, 1, 1 / l)); d = s_ell(q, (0, h + .024, -.036), (.031, .030, .038)); d = smin(d, s_cap(q, (0, h + .070, -.010), (-.006, h + .024, .110), .033, .020), .022); d = smin(d, s_ell(q, (.004, h + .015, .110), (.045, .017, .048)), .014); d = smin(d, s_cap(q, (0, h + .06, -.024), (0, .26, -.022), .033, .040), .02)
        for s_ in (-1, 1): d = smin(d, s_ell(q, (s_ * .032, h + .072, -.018), (.010, .013, .012)), .008)
        for x, z, r in T: d = smin(d, smin(s_cap(q, (x * .92, h + .017, .128), (x, h + r + .002, z - .010), r * .9, r * .92), s_ell(q, (x, h + r, z), (r * 1.08, r, r * 1.2)), .003), .0035)
        for x, z, r in T: d = smin(d, s_cap(q, (x * .4, h + .058, .040), (x * .9, h + .030, .120), .0024, .0030), .006)
        return smax(d, -(q[..., 1] - h), .002)
    S.add(Q(sdf(f, (-.065, h - .003, -.085), (.065, .27, .215), .0034)), 'skin', *skin, shine=.15, ink=.9); S.add(Q(add([ball(r * .62, .0014, r * .70, 10).move(x * side * w, h + r * 1.9, (z + r * .35) * l) for x, z, r in T])), 'skin', '#b99a7e', '#7a5a48', shine=.4, ink=.7)
    if straps:
        L = []
        for z, r in ((.112, .0205), (.050, .045)):
            a = np.linspace(-.15, np.pi + .15, 20); L.append(sweep(np.stack([np.cos(a) * (.049 if z > .1 else .039) * w, h + np.sin(a) * (.036 if z > .1 else .066), np.full(20, z * l) - .012 * np.sin(a)], 1), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.tile(A([[.0095, .0022]]), (20, 1)), up=(0, 1, 0)))
        S.add(Q(add(L)), 'leather', '#5a3a22', '#34200f', shine=.25)


# ================================================================== what is worn on hands and arms
def mitt(S, wrist, fwd, left=False, y=.8, c=('#6e6a62', '#46433e'), k=1.0, curl=.35, spread=1.0, bony=.6, fat=1.0, res=.0026):
    """a knitted mitt over the same hand, open past the knuckles"""
    F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F) * (-1 if left else 1); h, J, T = hand_f(curl, spread, bony * .4, fat)
    def f(p): d = h(p) - .0036 - .0011 * np.sin(p[..., 2] * 900) * np.sin(p[..., 0] * 900 + np.round(p[..., 2] * 286) * 1.57); rim = p[..., 2] - .108 - .004 * np.sin(p[..., 0] * 120) + np.clip(-p[..., 0] - .046, 0, 1) * 1.9; return smax(d, rim, .002)
    m = sdf(f, (-.095, -.002, -.062), (.076, .068, .130), res).scale(k); S.add(m.place((wrist[0], y, wrist[1]), X, (0, 1, 0), F), 'cloth', *c, (0, 190, 0, .15), shine=.03)


def sleeve(S, w, elbow, sh, c, seed=1, r=(.050, .072, .092), turnback=None, kind='cloth'):
    """a wide sleeve from the wrist up, folded where the arm bends; turnback: the colour of its cuff"""
    w, e, s_ = A(w, float), A(elbow, float), A(sh, float); P = smooth_path([w - (e - w) / np.linalg.norm(e - w) * .012, w + (e - w) * .5, e, e + (s_ - e) * .5, s_], 9); n = len(P); t = np.linspace(0, 1, n); R = np.interp(t, [0, .5, 1], r); a = np.linspace(0, 1, 36); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; up = np.cross(np.cross(d, (0, 1, 0)), d); up /= np.maximum(np.linalg.norm(up, axis=1), 1e-6)[:, None]; si = np.cross(d, up)
    def g(u, v): i = (v * (n - 1)).round().astype(int); an = u * TAU_; f = 1 + .045 * np.sin(v * 46 + 2.2 * np.sin(an + seed)) * np.clip(1.4 - np.abs(v - .45) * 2.2, .15, 1) + .05 * np.sin(an * 3 + seed + v * 5); q = P[i] + (up[i] * np.cos(an)[..., None] + si[i] * np.sin(an)[..., None]) * (R[i] * f)[..., None]; return q[..., 0], q[..., 1], q[..., 2]
    S.add(thick(grid(g, 44, n, wrapu=True), .005), kind, *c, (0, 260, 0, .2), shine=.05)
    if turnback: i = 0; an = np.linspace(0, TAU_, 30)[:-1]; o = np.stack([P[1] + (up[1] * np.cos(q) + si[1] * np.sin(q)) * R[1] * 1.02 for q in an]); S.add(sweep(o, [(-1, -1), (1, -1), (1.3, 0), (1, 1), (-1, 1)], [(.006, .021)] * len(an), closed=True, up=tuple(d[1])), 'cloth', *turnback, (0, 160, 0, .1), shine=.03)


def scars(S, out, t0=.12, seed=5, th=.0030, n=5, c='#f2cfba'):
    """the pale branches lightning leaves in the skin (Hild), up the bare forearm; out: from forearm()"""
    r = rng(seed); L = []
    def grow(t, an, da, k_, w):
        p = [out(t, an)]
        for k in range(k_):
            t += .070 + .025 * r.random(); an += da + (r.random() - .5) * .40; p.append(out(min(t, .98), an))
            if k in (0, 2, 4) and w > .0012: grow(t, an, da + (.55 if (k // 2 + seed) % 2 else -.55), 3, w * .66)
        L.append(tube(A(p) + A((0, .0008, 0)), np.linspace(w, w * .35, len(p)), 6))
    for a in np.linspace(-.8, .8, n): grow(t0 + .08 * r.random(), a, (r.random() - .5) * .16, 9, th)
    S.add(add(L), 'plain', c, ink=0, shine=.1, shadow=False)


def strap(S, out, ts=(.05, .10, .15), c=('#4e3120', '#33200f'), w=.0062):
    """a leather thong wound crosswise round a bare wrist"""
    L = []
    for k, t in enumerate(ts):
        for s_ in (-1, 1): a = np.linspace(0, TAU_, 30); L.append(sweep(np.array([out(t + s_ * .030 * np.sin(q + k), q, .002) for q in a[:-1]]), [(-1, -.35), (1, -.35), (1, .35), (-1, .35)], w, closed=True, up=(0, 0, 1)))
    S.add(add(L), 'leather', *c, shine=.12)
