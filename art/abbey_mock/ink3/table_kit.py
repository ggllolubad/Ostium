"""Things that lie on a keeper's table, as solids (2026-12-23). For the abbey's tables and the wandering merchant's: import freely.
Flat things are laid out in the picture: give their outline in stage px and the camera, and they lie on the wood at height y."""
import numpy as np, cv2
from geo import *
import geo, shell, props as pr

HOLD = {}


def lay(cam, pts, y=0.8):
    """stage px -> places on the table (x, z)"""
    p = np.asarray(pts, float)
    q = cam.at(p[:, 0], p[:, 1], y)
    return q[:, [0, 2]]


def ragged(poly, step=0.02, amp=0.004, seed=1, close=True):
    """an outline (x, z) gone over again: points every step, each a little off, corners rounded by wear"""
    P = np.asarray(poly, float)
    Q = np.concatenate([P, P[:1]]) if close else P
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Q, axis=0).T))])
    n = max(8, int(d[-1] / step))
    t = np.linspace(0, d[-1], n, endpoint=not close)
    R = np.stack([np.interp(t, d, Q[:, 0]), np.interp(t, d, Q[:, 1])], 1)
    k = np.array([1, 2, 3, 2, 1.0]); k /= k.sum()
    if close:
        for _ in range(2):
            R = sum(w * np.roll(R, i - 2, 0) for i, w in enumerate(k))
    r = rng(seed)
    f = np.stack([geo.fbm(np.stack([t * 14, 0 * t + s, 0 * t + seed], 1), seed + s, 3) for s in (3, 9)], 1)
    return R + f * amp * 2.2 + r.normal(size=R.shape) * amp * 0.18


def sheet(poly, y, th=0.004, rise=None, cell=0.02, seed=1, edge=0.0):
    """a thin limp thing lying on the table: outline (x, z), thickness, rise(x, z) -> how far it lifts from the wood.  edge: how far its rim curls"""
    import shapely.geometry as sg
    from scipy.spatial import Delaunay
    pg = sg.Polygon(poly).buffer(0)
    P = np.asarray(pg.exterior.coords)[:-1]
    x0, z0, x1, z1 = pg.bounds
    gx, gz = np.meshgrid(np.arange(x0, x1, cell), np.arange(z0, z1, cell))
    r = rng(seed)
    q = np.stack([gx.ravel(), gz.ravel()], 1) + r.normal(size=(gx.size, 2)) * cell * 0.12
    import shapely
    ins = shapely.contains_xy(pg.buffer(-cell * 0.55), q[:, 0], q[:, 1])
    V = np.concatenate([P, q[ins]])
    T = Delaunay(V).simplices
    c = V[T].mean(1)
    T = T[shapely.contains_xy(pg, c[:, 0], c[:, 1])]
    h = np.zeros(len(V)) if rise is None else np.asarray(rise(V[:, 0], V[:, 1]), float)
    if edge:
        b = shapely.distance(pg.exterior, shapely.points(V))
        h = h + edge * np.exp(-(b / 0.018) ** 2) * (0.4 + 0.6 * np.clip(geo.fbm(np.stack([V[:, 0] * 9, V[:, 1] * 9, 0 * h], 1), seed + 4, 2) + 0.5, 0, 1))
    top = np.stack([V[:, 0], y + th + h, V[:, 1]], 1)
    bot = np.stack([V[:, 0], y + np.maximum(h * 0.98 - 0.001, 0), V[:, 1]], 1)
    a = V[T]
    cr = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0])
    T = np.where((cr > 0)[:, None], T[:, ::-1], T)      # faces up
    n, m = len(P), len(V)
    i = np.arange(n); j = (i + 1) % n
    F = np.concatenate([T, T[:, ::-1] + m, np.stack([i, j, j + m], 1), np.stack([i, j + m, i + m], 1)])
    M = Mesh(np.concatenate([top, bot]), F, crease=0.3)
    M.T = M.V[:, [0, 2, 1]].copy()
    return M.one()


def stitches(P, y, L=0.012, gap=0.007, r=0.0011, off=0.0, rise=None, lift=0.0008):
    """waxed thread over and under along a line of (x, z)"""
    P = np.asarray(P, float)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    out = []
    for a in np.arange(0, d[-1] - L, L + gap):
        q = np.stack([np.interp([a, a + L / 2, a + L], d, P[:, k]) for k in (0, 1)], 1)
        h = np.zeros(3) if rise is None else np.asarray(rise(q[:, 0], q[:, 1]), float)
        out.append(tube([(q[k, 0], y + h[k] + (lift + r if k == 1 else 0), q[k, 1]) for k in range(3)], r, 5))
    return add(out)


def rule(P, y, r=0.0012, rise=None):
    P = np.asarray(P, float)
    h = np.zeros(len(P)) if rise is None else np.asarray(rise(P[:, 0], P[:, 1]), float)
    return tube(np.stack([P[:, 0], y + h, P[:, 1]], 1), r, 5)


def fist(haft=0.016, seed=1, open_=0.0):
    """a closed hand round a haft that runs along y through the origin; the back of the hand looks to -x, the wrist leaves toward +z.
    -> distance function in its own metres (a grown hand)"""
    k = haft
    F = []
    for i, (y, l, r) in enumerate(((0.032, 1.0, .0098), (0.011, 1.07, .0104), (-0.010, 1.0, .0100), (-0.030, .86, .0088))):
        a = [(-.030, y, .034), (-.034 - .003 * l, y + .001, .004), (-.018, y - .002, -(k + r) * 1.05 - .006 * l), (.010 * l, y - .003, -(k + r) * .98 - .004), (k + r * .9, y - .002, -.002), (k * .7 + .004, y, .016)]
        F.append((a, r))
    def f(p):
        d = s_ell(p, (-.022, .001, .030), (.0155, .043, .036))                              # the back of the hand
        d = smin(d, s_ell(p, (.006, -.004, .040), (.022, .036, .024)), .014)                 # the heel of it
        for a, r in F:
            q = np.full(p.shape[:-1], 9.0)
            for u, v, ra, rb in zip(a[:-1], a[1:], (r * 1.08, r * 1.12, r, r * .98, r * .86), (r * 1.12, r, r * .98, r * .86, r * .8)):
                q = smin(q, s_cap(p, u, v, ra, rb), .004)
            q = smin(q, s_ell(p, (-.036, a[1][1], .006), (r * 1.05, r * 1.12, r * 1.2)), .006)   # the knuckle
            d = smin(d, q, .0035)
        t = np.full(p.shape[:-1], 9.0)                                                      # the thumb, laid across the fingers
        for u, v, ra, rb in (((.006, .030, .044), (.024, .036, .020), .0135, .0122), ((.024, .036, .020), (.020, .030, -.008), .0118, .0106), ((.020, .030, -.008), (.004, .024, -.026), .0104, .0085)):
            t = smin(t, s_cap(p, u, v, ra, rb), .005)
        d = smin(d, t, .004)
        d = smin(d, s_cap(p, (-.010, 0, .050), (-.006, -.002, .094), .029, .0255), .022)      # the wrist
        return d
    return f


def solid(fn, lo, hi, res, M=None, o=(0, 0, 0)):
    """sdf -> mesh, turned by the axes M (rows: where its x, y, z go) and set at o"""
    m = sdf(fn, lo, hi, res)
    if M is not None:
        m.place(o, M[0], M[1], M[2])
    return m


def axes_to(y, z):
    """axes of a hand whose haft runs along y (given) and whose wrist leaves toward z (given, made square to y)"""
    y = A(y, float) / np.linalg.norm(y)
    z = A(z, float) - y * np.dot(A(z, float), y)
    z = z / np.linalg.norm(z)
    return np.cross(y, z), y, z


def wafer(r=.019, th=.0032, seed=1):
    """one ostia: a thin disc with a rim and the order's cross on it -> (disc, cross)"""
    d = lathe([(.0001, 0), (r * .96, 0), (r, th * .3), (r, th * .8), (r * .95, th * 1.12), (r * .86, th * 1.05), (r * .82, th * .9), (.0001, th * .9)], 24, crease=.6)
    c = [rbox(r * 1.15, th * .5, r * .24, .0004).move(0, th * .98, 0), rbox(r * .24, th * .5, r * 1.15, .0004).move(0, th * .98, 0)]
    c += [rbox(r * .16, th * .5, r * .5, .0003).move(s * r * .55, th * .98, 0) for s in (-1, 1)] + [rbox(r * .5, th * .5, r * .16, .0003).move(0, th * .98, s * r * .55) for s in (-1, 1)]
    return d, add(c)


SETTLE = False      # True while a table is drawn as seen from the door: there the eye is a hand above the heap, and a wafer balanced on the edge of another hangs in the air
def heap(S, x, y, z, n, rad, seed=1, r=.019, bowl=0.0):
    """a heap of n wafers dropped one on another inside a round of radius rad"""
    R, th = rng(seed), .0036
    g = .004
    N = int(2 * (rad + r * 2) / g) + 1
    H = np.zeros((N, N))
    ax = (np.arange(N) - N // 2) * g
    gx, gz = np.meshgrid(ax, ax, indexing='ij')
    if bowl:
        H += bowl * np.clip(np.hypot(gx, gz) / rad, 0, 1.2) ** 3
    D, C = [], []
    for k in range(n):
        best = None
        for t in range(5):
            a, q = R.random() * 6.2832, rad * np.sqrt(R.random()) * (.55 if k > n * .6 else .9)
            px, pz = np.cos(a) * q, np.sin(a) * q
            m = (gx - px) ** 2 + (gz - pz) ** 2 < (r * .92) ** 2
            h = H[m]
            # it comes to rest leaning on what is highest under it
            f = np.polyfit(np.zeros(1), h[:1], 0) if False else None
            top = h.max()
            if best is None or top < best[0]:
                best = (top, px, pz, m)
        top, px, pz, m = best
        A_ = np.stack([gx[m] - px, gz[m] - pz, np.ones(m.sum())], 1)
        s = np.linalg.lstsq(A_, H[m], rcond=None)[0]
        sl = np.clip(s[:2], -.35, .35) * .7
        lift = (lambda e: np.percentile(e, 60) if SETTLE else np.max(e))(H[m] - A_[:, 0] * sl[0] - A_[:, 1] * sl[1])
        d, c = wafer(r, .0032)
        a = R.random() * 360
        nrm = A((-sl[0], 1, -sl[1])); nrm /= np.linalg.norm(nrm)
        ux = np.cross(nrm, (0, 0, 1)); ux /= np.linalg.norm(ux); uz = np.cross(ux, nrm)
        for q, L in ((d, D), (c, C)):
            L.append(q.rot('y', a).place((x + px, y + lift, z + pz), ux, nrm, uz))
        H[m] = np.maximum(H[m], lift + A_[:, 0] * sl[0] + A_[:, 1] * sl[1] + th)
    if D:
        for i, q in enumerate(D):
            q.one()
        S.add(add(D), 'plain', '#c9bd9c', '#a0926e', (0, 0, .35), shine=.22, ink=.75)
        S.add(add(C), 'plain', '#8a7548', '#6a5836', ink=.35, shine=.1)


def sleeve(S, hand, elbow, sh, c=('#5a4a36', '#40342a'), seed=1, r=(.050, .075, .10), cuff=None, kind='cloth'):
    """a wide habit sleeve from just behind the wrist to the shoulder, its folds pulled toward the elbow"""
    h, e, s_ = A(hand, float), A(elbow, float), A(sh, float)
    P_ = smooth_path([h, h + (e - h) * .5 + A((0, -.006, 0)), e, e + (s_ - e) * .55, s_], 9)
    n = len(P_)
    t = np.linspace(0, 1, n)
    d = np.gradient(P_, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
    up = A((0, 1.0, 0)) - d * d[:, 1:2]; up /= np.linalg.norm(up, axis=1)[:, None]
    si = np.cross(d, up)
    R = rng(seed); ph = R.random(4) * 6
    def f(u, v):
        k = v * (n - 1)
        i = np.clip(k.astype(int), 0, n - 2); w = (k - i)[..., None]
        q = P_[i] * (1 - w) + P_[i + 1] * w
        U, V_ = up[i], si[i]
        a = u * 2 * np.pi
        rr = np.interp(v, [0, .08, .45, 1], [r[0] * 1.12, r[0], r[1], r[2]])
        fo = .10 * np.sin(v * 34 + 2.2 * np.sin(a + ph[0]) + ph[1]) * np.exp(-((v - .45) / .20) ** 2) + .07 * np.sin(a * 4 + v * 9 + ph[2]) + .05 * np.sin(v * 60 + a * 2) * np.exp(-((v - .06) / .06) ** 2)
        rr = rr * (1 + fo)
        q = q + (np.cos(a) * rr)[..., None] * U * np.where(np.cos(a) > 0, .82, 1.15)[..., None] + (np.sin(a) * rr)[..., None] * V_
        return q[..., 0], q[..., 1], q[..., 2]
    m = grid(f, 48, 70, T=lambda u, v: (v * .55, u * .4, 0 * u))
    S.add(thick(m, .004), kind, c[0], c[1], (0, 300, 0, .15), shine=.05)


def hand_arm(S, hand, elbow, y, left=False, skin=('#a97a5c', '#8a5a44'), haft=.0165, res=.003, k=1.0):
    """a fist round something at `hand` that runs along y, the wrist leaving toward the elbow. Returns the wrist"""
    h, e = A(hand, float), A(elbow, float)
    M = axes_to(y, e - h)
    g = fist(haft)
    f = (lambda p: g(p * A((-1.0, 1, 1)))) if left else g
    m = sdf(f, (-.062, -.062, -.058), (.062, .062, .125), res).scale(k)
    S.add(m.place(h, *M), 'skin', skin[0], skin[1], shine=.22, ink=.9)
    return h + M[2] * .085 * k


def flat_hand(S, wrist, fwd, left=False, y=.8, skin=('#a97a5c', '#8a5a44'), k=1.0, res=.003):
    """a hand laid palm down on the table: wrist (x, z), the way the fingers point (x, z)"""
    F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F)
    X = np.cross((0, 1, 0), F) * (-1 if left else 1)
    def f(p):          # x across (thumb at -x), y up, z along the fingers
        d = s_ell(p, (0, .017, .050), (.042, .0165, .050))
        d = smin(d, s_cap(p, (0, .024, -.05), (0, .020, .012), .025, .024), .02)
        for i, (x, l, a) in enumerate(((-.030, .070, -.10), (-.010, .080, -.02), (.011, .074, .06), (.030, .056, .16))):
            b = A((x, .017, .088 - .006 * abs(i - 1.2)))
            m = b + A((np.sin(a) * l * .52, .006, np.cos(a) * l * .52)); q = b + A((np.sin(a) * l, -.006, np.cos(a) * l))
            g = smin(s_cap(p, b, m, .0098, .0092), s_cap(p, m, q, .0092, .0074), .003)
            d = smin(d, smin(g, s_ell(p, b + A((0, .003, 0)), (.011, .010, .012)), .004), .005)
        t = smin(s_cap(p, (-.028, .016, .018), (-.058, .012, .052), .0135, .0115), s_cap(p, (-.058, .012, .052), (-.060, .009, .084), .0110, .0085), .004)
        return smin(d, t, .012)
    m = sdf(f, (-.08, -.004, -.08), (.065, .056, .185), res).scale(k)
    S.add(m.place((wrist[0], y, wrist[1]), X, (0, 1, 0), F), 'skin', skin[0], skin[1], shine=.2, ink=.9)
