"""The things of the game as solids (2026-12-23): builder and shared makers. See README.md.
A model is a function f(B) that adds its parts to B, lying as it would lie on a table: x to the right, z away from us, y up, resting on y = 0.
Model it at any size: shoot.py brings it to the size asked for. Everything is a little stout, as the icons are: it is seen small."""
import os, sys
INK3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'art', 'abbey_mock', 'ink3')
sys.path.insert(0, INK3)
import numpy as np
from geo import *
import geo, props as pr, table_kit as tk
import shapely, shapely.geometry as sg

MODELS = {}


def model(id, turn=0.0, size=1.0, stands=False):
    """turn: how it is laid (degrees); size: against the others (1 = as wide as a place on the table allows)"""
    def d(f):
        MODELS[id] = dict(f=f, turn=turn, size=size, stands=stands)
        return f
    return d


class B:
    """collects parts; the same call names as props.py, without a scene"""
    def __init__(s):
        s.parts, s.clear, s.lights, s.flames, s.nofit = [], [], [], [], []      # flames: which parts are fire (shoot.py --flames gives them a picture of their own); nofit: parts that do not count when the thing is brought to size

    def add(s, m, kind='plain', c1='#808080', c2=None, p=(0, 0, 0, 0), **k):
        if m is not None and len(m.F):
            s.parts.append((m, kind, c1, c2, p, k))

    # ---- what they are made of
    def iron(s, m, rust=0.0, c=('#6a6e78', '#6a3d26'), bright=.35, **k): s.add(m, 'iron', c[0], c[1], (rust, 30, bright), **{'shine': .55, 'gloss': 12, **k})
    def steel(s, m, rust=0.0, c=('#a4aab6', '#7a4a2c'), **k): s.add(m, 'iron', c[0], c[1], (rust, 60, .3), **{'shine': 1.1, 'gloss': 20, **k})
    def dark(s, m, c=('#3c3e48', '#26262e'), **k): s.add(m, 'iron', c[0], c[1], (0, 40, .35), **{'shine': .9, 'gloss': 16, **k})
    def brass(s, m, t=.1, c=('#a8803a', '#5a4a2c'), **k): s.add(m, 'brass', c[0], c[1], (t,), **{'shine': .8, 'gloss': 14, **k})
    def verdigris(s, m, t=.3, c=('#94763a', '#4f7566'), **k): s.add(m, 'brass', c[0], c[1], (t,), **{'shine': .55, 'gloss': 12, **k})
    def wood(s, m, c=('#80573010'[:7], '#5a3e26'), gs=2.0, worn=.4, **k): s.add(m, 'wood', c[0], c[1], (gs, 0, .15, worn), **{'shine': .2, **k})
    def leather(s, m, c=('#6a4128', '#452818'), **k): s.add(m, 'leather', c[0], c[1], **{'shine': .28, **k})
    def cloth(s, m, c=('#8a7a5c', '#5e5240'), w=420, stain=.15, **k): s.add(m, 'cloth', c[0], c[1], (0, w * 2.4, 0, stain), **{'shine': .05, **k})
    def bone(s, m, c=('#c9bd9a', '#8a7a58'), **k): s.add(m, 'hide', c[0], c[1], **{'shine': .22, 'gloss': 10, **k})
    def cord(s, m, c=('#94804f', '#665534'), **k): s.add(m, 'straw', c[0], c[1], **{'shine': .08, 'ink': .8, **k})
    def stone(s, m, c=('#75767a', '#57585c'), **k): s.add(m, 'stone', c[0], c[1], (0, .7, 0), **{'shine': .12, **k})
    def wax(s, m, c='#c9b88c', top=9.0, lit=0.0, **k): s.add(m, 'wax', c, None, (top, lit), **{'shine': .45, 'gloss': 14, **k})
    def gem(s, m, c='#1f7f74', own=.05, **k): s.add(m, 'glass', c, None, (own,), **{'shine': 1.4, 'gloss': 26, **k})
    def paint(s, m, c, **k): s.add(m, 'plain', c, None, (0, 0, 0), **{'shine': .12, 'ink': .6, **k})
    def glow(s, m, c, p=1.6, **k): s.add(m, 'emit', c, None, (p,), **{'shadow': False, 'ink': .5, **k})
    def fire(s, m, c, p=1.6, **k): s.flames.append(len(s.parts)); s.glow(m, c, p, **k)      # a flame of another shape or colour
    def glass(s, m, c='#6f8a86', **k):
        """clear glass: what lies under it shows through (shoot.py gives it half its body; its ink and its lights stay whole)"""
        s.clear.append(len(s.parts))
        s.add(m, 'glass', c, None, (.03,), **{'shine': 2.0, 'gloss': 30, 'shadow': False, **k})

    def flame(s, p, h=.05, w=1.0):
        m = lathe([(.0001, 0), (.16, .10), (.22, .26), (.17, .5), (.085, .78), (.0001, 1.0)], 14, crease=-1).scale(h * 1.05 * w, h, h * 1.05 * w)
        m.V[:, 0] += .10 * h * np.sin(m.V[:, 1] / h * 3)
        i = lathe([(.0001, 0), (.10, .08), (.13, .22), (.09, .42), (.0001, .66)], 12, crease=-1).scale(h * 1.05 * w, h, h * 1.05 * w)
        i.V[:, 0] += .10 * h * np.sin(i.V[:, 1] / h * 3)
        s.flames += [len(s.parts), len(s.parts) + 1]
        s.add(m.move(*p), 'emit', '#ff9a34', None, (1.9,), shadow=False, ink=.4)
        s.add(i.move(p[0], p[1], p[2] - h * .13 * w), 'emit', '#ffe6a4', None, (3.2,), shadow=False, ink=0)
        s.lights.append(((p[0], p[1] + h * .5, p[2]), '#ffb060', .22))

    # ---- seaweed and barnacles: what the sea leaves on things
    def weed(s, P, w=.012, seed=1, c=('#3f5a30', '#26391f')):
        P = smooth_path(P, 6)
        n = len(P); r = rng(seed)
        t = np.linspace(0, 1, n)
        d = np.gradient(P, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]
        si = np.cross(d, (0, 1.0, 0)); si /= np.maximum(np.linalg.norm(si, axis=1), 1e-9)[:, None]
        ww = w * (1 - .75 * t ** 2) * (1 + .35 * np.sin(t * 26 + r.random() * 6))
        g = np.stack([P + si * (v * ww)[:, None] + A((0, .0025 + .0035 * np.cos(v * 2 + 0), 0)) for v in (-1, -.4, .4, 1)], 1)
        m = grid(lambda u, v: tuple(np.moveaxis(g[np.clip((u * (n - 1)).round().astype(int), 0, n - 1), np.clip((v * 3).round().astype(int), 0, 3)], -1, 0)), n - 1, 3)
        s.add(thick(m, .0022), 'hide', c[0], c[1], shine=.5, gloss=14)

    def barnacles(s, at, n=4, r=.010, seed=1):
        """a crust of them: small ridged tents, shut, all sizes, no hollow in the middle (a pale ring round a dark hole reads as an eye)"""
        q = rng(seed); L = []
        for k in range(n * 3):
            a = k * 2.4 + q.random(); d = r * .62 * np.sqrt(k)
            k_ = r * (.30 + .42 * q.random() ** 1.5)
            m = lathe([(k_, 0), (k_ * .74, k_ * .42), (k_ * .40, k_ * .80), (.0001, k_ * .92)], 9, cap=False, crease=.9)
            m.V[:, [0, 2]] *= (1 + .16 * np.cos(np.arctan2(m.V[:, 2], m.V[:, 0]) * 5))[:, None]
            L.append(m.rot('x', q.normal() * 14).rot('z', q.normal() * 14).move(at[0] + np.cos(a) * d * 1.25, at[1] - k_ * .15, at[2] + np.sin(a) * d * .8))
        s.bone(add(L), ('#b4b09e', '#7e7a68'), ink=.75)


# ---- makers along the x axis (hafts, grips, blades): built round the axis at height y
def rod(x0, x1, r0, r1=None, y=None, n=12, bend=0.0, seed=1, wear=0.0):
    r1 = r0 if r1 is None else r1
    y = max(r0, r1) if y is None else y
    t = np.linspace(0, 1, 12)
    P = np.stack([x0 + (x1 - x0) * t, 0 * t + y, bend * np.sin(t * np.pi)], 1)
    m = tube(P, r0 + (r1 - r0) * t, n)
    if wear: roughen(m, wear, 60, seed)
    m.T = np.stack([m.V[:, 0], m.V[:, 1] - y, m.V[:, 2]], 1)
    return m


def turned(prof, y, n=20, **k):
    """turned round the x axis: prof is (radius, x)"""
    return lathe(prof, n, **k).rot('z', -90).move(0, y, 0)


def wrap(x0, x1, r, th=.004, turns=8, y=None, n=9):
    """a thong wound round a grip"""
    y = r if y is None else y
    t = np.linspace(0, 1, turns * 14)
    a = t * turns * 2 * np.pi
    P = np.stack([x0 + (x1 - x0) * t, y + np.cos(a) * r, np.sin(a) * r], 1)
    return tube(P, th, 6)


def blade(L, width, th=.006, x0=0.0, curve=None, notch=(), n=60, y=None, fuller=.0, wave=0.0, seed=1):
    """a double or single edged blade from x0 along x, lying on its flat. width(t) half width; curve(t) sideways; notch: (t, depth, wide) bites out of an edge"""
    t = np.linspace(0, 1, n)
    w = np.maximum(np.array([width(a) for a in t]), .0004)
    c = np.zeros(n) if curve is None else np.array([curve(a) for a in t])
    lo, hi = -w + c, w + c
    for q, d, wd in notch:
        k = np.exp(-((t - abs(q)) / wd) ** 4) * d
        if q > 0: hi = hi - k
        else: lo = lo + k
    y = th if y is None else y
    h = th * (1 - .45 * t) * np.minimum(1, w / w.max() * 2.2)
    x = x0 + t * L
    V, F = [], []
    fr = [(0, 0), (.30, 1), (.5, 1 - fuller), (.70, 1), (1, 0), (.70, -.9), (.5, -.9), (.30, -.9)]
    for i in range(n):
        for u, v in fr:
            V.append((x[i], y + v * h[i], lo[i] + (hi[i] - lo[i]) * u))
    k = len(fr)
    for i in range(n - 1):
        for j in range(k):
            a, b = i * k + j, i * k + (j + 1) % k
            F += [(a, b, b + k), (a, b + k, a + k)]
    m = Mesh(V, F, crease=.93)
    return m.one()


def ringy(c, r, th, axis='y', n=22, sq=1.0):
    a = np.linspace(0, 2 * np.pi, n + 1)[:-1]
    P = np.stack([np.cos(a) * r, 0 * a, np.sin(a) * r * sq], 1)
    m = tube(P, th, 7, closed=True)
    if axis == 'x': m.rot('z', 90)
    if axis == 'z': m.rot('x', 90)
    return m.move(*c)


def links(P, size=.012, th=.003, seed=1):
    """a chain lying along P: every other link on its edge"""
    P = smooth_path(P, 8)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    st = size * 1.35
    L = []
    for k, s_ in enumerate(np.arange(0, d[-1], st)):
        c = np.array([np.interp(s_, d, P[:, i]) for i in range(3)]); e = np.array([np.interp(min(s_ + st, d[-1]), d, P[:, i]) for i in range(3)])
        v = e - c
        an = np.degrees(np.arctan2(-v[2], v[0]))
        a = np.linspace(0, 6.2832, 15)[:-1]
        q = np.stack([np.cos(a) * size, 0 * a, np.sin(a) * size * .58], 1)
        m = tube(q, th, 6, closed=True)
        m.rot('x', 8 if k % 2 == 0 else 62)
        L.append(m.rot('y', an).move(c[0], max(c[1], th * 1.05 + (size * .45 if k % 2 else 0)), c[2]))
    return add(L)


def outline(pts, step=.012, amp=.0012, seed=1, smooth=True):
    return tk.ragged(pts, step, amp, seed) if smooth else np.asarray(pts, float)


def puff(poly, h, y=0.0, cell=.009, seed=1, edge=.35, folds=None, th=.002, hole=None):
    """a garment or a bag lying flat: a skin over an outline (x, z), full in the middle, falling to the table at its rim. folds(x, z) -> more height"""
    pg = sg.Polygon(poly).buffer(0)
    R = np.sqrt(pg.area / np.pi)
    ext = pg.exterior
    def rise(x, z):
        d = shapely.distance(ext, shapely.points(np.stack([x, z], -1)))
        k = np.clip(d / (R * edge), 0, 1)
        r = h * np.maximum(1 - (1 - k) ** 2, 0) ** .82
        if folds is not None: r = r + folds(x, z) * np.clip(k * 2.2, 0, 1)
        return np.maximum(r, 0)
    m = tk.sheet(poly, y, th, rise, cell, seed)
    m.crease = .35
    return m, rise


def on(rise, y=0.0, up=.002):
    """height of a skin at a point, for what is sewn or lies on it"""
    return lambda x, z: y + float(rise(np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float)))[0]) + up


def strip_on(f, P, w, th=.003, n=6):
    """a strap or a patch edge lying over a skin along (x, z) points"""
    P = np.asarray(P, float)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    t = np.linspace(0, d[-1], max(4, int(d[-1] / .008)))
    q = np.stack([np.interp(t, d, P[:, 0]), np.interp(t, d, P[:, 1])], 1)
    v = np.gradient(q, axis=0); v /= np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]
    s = np.stack([-v[:, 1], v[:, 0]], 1)
    U = np.linspace(-1, 1, 5)
    V = [[(q[i, 0] + s[i, 0] * u * w / 2, f(q[i, 0] + s[i, 0] * u * w / 2, q[i, 1] + s[i, 1] * u * w / 2) + th, q[i, 1] + s[i, 1] * u * w / 2) for u in U] for i in range(len(q))]
    V = np.array(V)
    n0, n1 = V.shape[:2]
    F = []
    for i in range(n0 - 1):
        for j in range(n1 - 1):
            a, b, c, e = i * n1 + j, i * n1 + j + 1, (i + 1) * n1 + j + 1, (i + 1) * n1 + j
            F += [(a, b, c), (a, c, e)]
    T = np.array([[(t[i], u * w / 2, 0) for u in U] for i in range(n0)]).reshape(-1, 3)
    m = Mesh(V.reshape(-1, 3), F, T, crease=.4)
    fn = np.cross(m.V[m.F[0, 1]] - m.V[m.F[0, 0]], m.V[m.F[0, 2]] - m.V[m.F[0, 0]])
    if fn[1] < 0: m.F = m.F[:, ::-1]
    return thick(m, th).one()


def buckle(c, y, s=.012, an=0, th=.0026):
    P = [(-s, 0, -s * .8), (s * .8, 0, -s * .8), (s * .8, 0, s * .8), (-s, 0, s * .8)]
    return add([tube(P, th, 6, closed=True), tube([(-s, 0, 0), (s * .7, .001, 0)], th * .7, 5)]).rot('y', an).move(c[0], y + th, c[1])


def slab(pg, h, dome=0.0, rough=.0012, cell=.006, seed=1, bevel=.010):
    """a cut stone: outline and sunk marks from a shapely polygon with holes; its face a little domed, worn round at the rim, sharp at the marks"""
    from scipy.spatial import Delaunay
    rings = [np.asarray(pg.exterior.coords)[:-1]] + [np.asarray(i.coords)[:-1] for i in pg.interiors]
    dn = lambda q: np.asarray(sg.LinearRing(q).segmentize(cell).coords)[:-1]
    rings = [dn(q) for q in rings]; bd = np.concatenate(rings)
    x0, z0, x1, z1 = pg.bounds; gx, gz = np.meshgrid(np.arange(x0, x1, cell), np.arange(z0, z1, cell)); r = rng(seed)
    q = np.stack([gx.ravel(), gz.ravel()], 1) + r.normal(size=(gx.size, 2)) * cell * .16; q = q[shapely.contains_xy(pg.buffer(-cell * .5), q[:, 0], q[:, 1])]
    V = np.concatenate([bd, q]); T = Delaunay(V).simplices; c = V[T].mean(1); T = T[shapely.contains_xy(pg, c[:, 0], c[:, 1])]
    d = shapely.distance(pg.exterior, shapely.points(V)); k = np.clip(d / bevel, 0, 1); R = np.sqrt(pg.area / np.pi)
    y = h - bevel * .9 * (1 - np.sqrt(1 - (1 - k) ** 2)) + dome * np.clip(d / R, 0, 1) ** .7 + rough * 1.6 * geo.fbm(np.stack([V[:, 0] * 42, V[:, 1] * 42, 0 * d + seed], 1), seed, 3)
    a = V[T]; cr = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); T = np.where((cr > 0)[:, None], T[:, ::-1], T)
    n = len(V); F = [T]; o = 0
    for j, q in enumerate(rings):
        i = np.arange(len(q)) + o; w = np.roll(i, -1); F += [np.stack([i, w, w + n], 1), np.stack([i, w + n, i + n], 1)]; o += len(q)
    m = Mesh(np.concatenate([np.stack([V[:, 0], y, V[:, 1]], 1), np.stack([V[:, 0], 0 * y, V[:, 1]], 1)]), np.concatenate(F), crease=.55)
    f = np.concatenate(F[1:]); 
    return m.one()


def soft(*limbs, k=.01, res=.0034, lump=.0012, seed=1):
    """stuffed cloth: capsules (a, b, ra, rb) run together, closed and round at every end"""
    P = np.array([p for l in limbs for p in l[:2]]); r = max(max(l[2], l[3]) for l in limbs)
    def f(p):
        d = np.full(p.shape[:-1], 9.0)
        for a, b_, ra, rb in limbs: d = smin(d, s_cap(p, a, b_, ra, rb), k)
        return d + lump * noise(p * 55, seed)
    return sdf(f, P.min(0) - r * 1.3, P.max(0) + r * 1.3, res)
