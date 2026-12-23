"""Solids for the abbey's rooms (2026-12-22). Everything in a room is a real mesh in metres: stones with worn faces laid in
mortar, planks with thickness, turned wood, forged iron, sacks and cloth. Each mesh carries, beside its triangles, the
place of every corner on the object itself (T: grain, weave and hammer marks follow the object, not the screen) and a
piece number per triangle (each stone, plank or book is its own piece: own tone, own outline).
  Mesh(V, F, T, P)   .move .rot .scale .place   add() joins, tag them with a material when put in a Scene (render.py)
"""
import os, sys
_dep = os.environ.get('INK3_DEPS', '/home/claude/team/tmp/abbeyrooms/py')   # pip install --target: embreex shapely mapbox_earcut
if os.path.isdir(_dep) and _dep not in sys.path:
    sys.path.insert(0, _dep)
import numpy as np

A = np.asarray
_pid = [1]


def rng(s):
    return np.random.default_rng(int(s) & 0x7fffffff)


def newpid():
    _pid[0] += 1
    return _pid[0]


class Mesh:
    __slots__ = ('V', 'F', 'T', 'P', 'crease')

    def __init__(s, V, F, T=None, P=None, crease=0.75):
        s.V = A(V, np.float64).reshape(-1, 3)
        s.F = A(F, np.int64).reshape(-1, 3)
        s.T = s.V.copy() if T is None else np.array(T, np.float64).reshape(-1, 3)
        s.P = np.full(len(s.F), newpid(), np.int64) if P is None else A(P, np.int64)
        s.crease = crease   # cos of the angle past which an edge stays sharp

    def copy(s):
        return Mesh(s.V.copy(), s.F.copy(), s.T.copy(), s.P.copy(), s.crease)

    def one(s):          # one piece
        s.P[:] = newpid()
        return s

    def fresh(s):        # the same solid again as new pieces (a second jar is not the first)
        o = s.copy()
        u, inv = np.unique(o.P, return_inverse=True)
        o.P = np.array([newpid() for _ in u])[inv]
        return o

    def move(s, x=0, y=0, z=0):
        s.V += (x, y, z)
        return s

    def scale(s, x=1, y=None, z=None):
        y = x if y is None else y
        z = x if z is None else z
        s.V *= (x, y, z)
        s.T *= (x, y, z)
        if x * y * z < 0:
            s.F = s.F[:, ::-1]
        return s

    def rot(s, ax, deg):
        a = np.radians(deg)
        c, n = np.cos(a), np.sin(a)
        R = {'x': [[1, 0, 0], [0, c, -n], [0, n, c]], 'y': [[c, 0, n], [0, 1, 0], [-n, 0, c]], 'z': [[c, -n, 0], [n, c, 0], [0, 0, 1]]}[ax]
        s.V = s.V @ A(R).T
        return s

    def place(s, o, ux, uy, uz):   # local x, y, z go along ux, uy, uz from o
        s.V = A(o, float) + s.V[:, :1] * A(ux, float) + s.V[:, 1:2] * A(uy, float) + s.V[:, 2:] * A(uz, float)
        if np.dot(np.cross(ux, uy), uz) < 0:
            s.F = s.F[:, ::-1]
        return s

    def shiftT(s, x, y=0, z=0):
        s.T += (x, y, z)
        return s

    def warp(s, f):
        s.V = f(s.V)
        return s

    def __add__(s, o):
        return add([s, o])


def add(ms):
    ms = [m for m in ms if m is not None and len(m.F)]
    if not ms:
        return Mesh(np.zeros((0, 3)), np.zeros((0, 3), int), P=np.zeros(0, int))
    n = np.cumsum([0] + [len(m.V) for m in ms])
    return Mesh(np.concatenate([m.V for m in ms]), np.concatenate([m.F + k for m, k in zip(ms, n)]), np.concatenate([m.T for m in ms]),
                np.concatenate([m.P for m in ms]), min(m.crease for m in ms))


# ---- cheap smooth noise for bending and wearing meshes
from numba import njit
from math import floor


@njit(cache=True, fastmath=True)
def _noise(p, s, out):
    for q in range(len(p)):
        x, y, z = p[q, 0], p[q, 1], p[q, 2]
        i, j, k = int(floor(x)), int(floor(y)), int(floor(z))
        f, g, h = x - i, y - j, z - k
        f, g, h = f * f * (3 - 2 * f), g * g * (3 - 2 * g), h * h * (3 - 2 * h)
        o = 0.0
        for dx in range(2):
            wx = f if dx else 1 - f
            for dy in range(2):
                wy = g if dy else 1 - g
                for dz in range(2):
                    n = ((i + dx) * 374761393 + (j + dy) * 668265263 + (k + dz) * 2147483647 + s * 1274126177) & 0xffffffff
                    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
                    o += wx * wy * (h if dz else 1 - h) * (((n ^ (n >> 16)) & 0xffff) / 65535.0)
        out[q] = o * 2 - 1


def noise(p, s=0):
    p = np.ascontiguousarray(A(p, float))
    out = np.empty(p.shape[:-1])
    _noise(p.reshape(-1, 3), int(s), out.reshape(-1))
    return out


def fbm(p, s=0, o=3):
    r, a, p = 0, 1, A(p, float)
    for k in range(o):
        r = r + a * noise(p, s + k * 17)
        p = p * 2.03 + 7.1
        a *= 0.5
    return r / 1.75


def roughen(m, amp, freq, seed=0, o=2):
    """push every corner about by smooth noise (three axes), the way old things are never straight"""
    q = m.V * freq
    m.V = m.V + amp * np.stack([fbm(q + k * 31.7, seed + k * 101, o) for k in range(3)], -1)
    return m


# ---- boxes with worn edges
def _ax(s, r, n):
    h = s / 2
    r = min(r, h * 0.98)
    inner = np.linspace(-h + r, h - r, max(1, n) + 1)
    return np.concatenate([[-h, -h + r * 0.35], inner, [h - r * 0.35, h]])


def rbox(sx, sy, sz, r=0.01, seg=(1, 1, 1), wear=0.0, seed=0, freq=9, crease=0.75, chips=0):
    """a box sx x sy x sz about the origin, its edges rounded by r; seg cuts each side so it can bend; wear roughens it"""
    ax = [_ax(s, r, n) for s, n in zip((sx, sy, sz), seg)]
    V, F = [], []
    half = A([sx, sy, sz]) / 2
    base = 0
    for d in range(3):
        u, v = (d + 1) % 3, (d + 2) % 3
        for sg in (-1, 1):
            g = np.zeros((len(ax[u]), len(ax[v]), 3))
            g[..., d] = sg * half[d]
            g[..., u] = ax[u][:, None]
            g[..., v] = ax[v][None]
            nu, nv = g.shape[:2]
            V.append(g.reshape(-1, 3))
            i = (np.arange(nu - 1)[:, None] * nv + np.arange(nv - 1)[None]).ravel() + base
            q = np.stack([i, i + nv, i + nv + 1, i + 1], 1)
            if sg < 0:
                q = q[:, ::-1]
            F += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
            base += nu * nv
    V, F = np.concatenate(V), np.concatenate(F)
    rr = np.minimum(r, half * 0.98)
    inn = np.clip(V, -half + rr, half - rr)
    d = V - inn
    l = np.linalg.norm(d / rr, axis=1)[:, None]
    P = inn + np.where(l > 1e-9, d / np.maximum(l, 1e-9), 0)
    if wear:
        n = np.where(l > 1e-9, d / np.maximum(l, 1e-9), 0)
        n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
        w = fbm(P * freq, seed)
        edge = (np.sum(np.abs(np.abs(V) - half) < rr * 0.5, 1) >= 2)
        P = P + n * (wear * w)[:, None] - n * (edge * np.maximum(0, fbm(P * freq * 1.7, seed + 5) - 0.1) * wear * (2.5 + chips))[:, None]
    m = Mesh(P, F, P.copy(), crease=crease)
    m.T += rng(seed + 77).random(3) * 20
    return m


def box(x0, x1, y0, y1, z0, z1, r=0.01, seg=(1, 1, 1), wear=0.0, seed=0, freq=9, long='x', **k):
    """the same given by its sides; long = the way its grain runs"""
    s = A([x1 - x0, y1 - y0, z1 - z0], float)
    o = {'x': (0, 1, 2), 'y': (1, 2, 0), 'z': (2, 0, 1)}[long]
    m = rbox(*s[list(o)], r, tuple(seg[i] for i in o), wear, seed, freq, **k)
    V = np.zeros_like(m.V)
    for a, b in enumerate(o):
        V[:, b] = m.V[:, a]
    m.V = V
    return m.move((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)


def beam(a, b, w, h, r=0.012, wear=0.006, seed=0, up=(0, 1, 0), seg=None, freq=5, bow=0.0):
    """a timber from a to b, w across and h deep, its grain along it"""
    a, b = A(a, float), A(b, float)
    d = b - a
    L = np.linalg.norm(d)
    ux = d / L
    uz = np.cross(ux, up)
    if np.linalg.norm(uz) < 1e-6:
        uz = np.cross(ux, (1, 0, 0.01))
    uz /= np.linalg.norm(uz)
    uy = np.cross(uz, ux)
    m = rbox(L, h, w, r, (seg or max(2, int(L / 0.18)), 2, 2), wear, seed, freq)
    if bow:
        m.V[:, 1] += bow * (1 - (m.V[:, 0] / (L / 2)) ** 2)
    return m.place((a + b) / 2, ux, uy, uz)


# ---- turned and swept things
def lathe(prof, n=28, wear=0.0, seed=0, cap=True, crease=0.8, arc=None):
    """prof: [(radius, height) ...] from foot to top, about the y axis"""
    pr = A(prof, float)
    a = np.linspace(0, 2 * np.pi, n + 1) if arc is None else np.radians(np.linspace(arc[0], arc[1], n + 1))
    V = np.stack([pr[:, None, 0] * np.cos(a), np.repeat(pr[:, None, 1], n + 1, 1), pr[:, None, 0] * np.sin(a)], -1)
    ht = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pr, axis=0).T))])
    T = np.stack([np.repeat(ht[:, None], n + 1, 1), np.repeat((a * max(pr[:, 0].max(), 1e-3))[None], len(pr), 0), np.repeat(pr[:, :1], n + 1, 1)], -1)
    if wear:
        nn = noise(V.reshape(-1, 3) * 11 + seed, seed).reshape(V.shape[:2])
        nn[:, -1] = nn[:, 0]
        V[..., 0] += np.cos(a) * nn * wear
        V[..., 2] += np.sin(a) * nn * wear
    m = n + 1
    i = (np.arange(len(pr) - 1)[:, None] * m + np.arange(n)[None]).ravel()
    F = np.concatenate([np.stack([i, i + m, i + m + 1], 1), np.stack([i, i + m + 1, i + 1], 1)])
    V, T = V.reshape(-1, 3), T.reshape(-1, 3)
    if cap:
        for k, fl in ((0, 0), (len(pr) - 1, 1)):
            if pr[k, 0] > 1e-6:
                c = len(V)
                V = np.concatenate([V, [[0, pr[k, 1], 0]]])
                T = np.concatenate([T, [[ht[k], 0, 0]]])
                j = np.arange(n) + k * m
                f = np.stack([j, j + 1, np.full(n, c)], 1)
                F = np.concatenate([F, f[:, ::-1] if fl else f])
    return Mesh(V, F, T, crease=crease).shiftT(*(rng(seed + 3).random(3) * 10))


def smooth_path(P, n=8, closed=False):
    """a Catmull-Rom curve through P, n steps a span"""
    P = A(P, float)
    N = len(P)
    out = []
    for i in range(N if closed else N - 1):
        g = lambda j: P[j % N] if closed else P[min(max(j, 0), N - 1)]
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.arange(n) / n:
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    if not closed:
        out.append(P[-1])
    return A(out)


def frames(P, closed=False, up=None):
    d = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0)
    d = d / np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]
    n = A(up, float) if up is not None else (A([0, 1, 0.]) if abs(d[0, 1]) < 0.9 else A([1, 0, 0.]))
    N = []
    for t in d:
        if up is not None:
            n = A(up, float)
        n = n - t * np.dot(n, t)
        n = n / max(np.linalg.norm(n), 1e-9)
        N.append(n)
    N = A(N)
    return d, N, np.cross(d, N)


def sweep(P, sec, scale=None, closed=False, up=None, twist=0.0, caps=True, crease=0.7):
    """sec: a closed outline [(across, up) ...] drawn along the path P; scale: one number or (across, up) per point"""
    P, sec = A(P, float), A(sec, float)
    d, N, B = frames(P, closed, up)
    n, m = len(P), len(sec)
    sc = np.ones((n, 2)) if scale is None else np.broadcast_to(A(scale, float).reshape(n, -1), (n, 2)) if np.ndim(scale) else np.full((n, 2), scale)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    tw = twist * L
    c, s = np.cos(tw)[:, None], np.sin(tw)[:, None]
    x = sec[None, :, 0] * sc[:, :1]
    y = sec[None, :, 1] * sc[:, 1:]
    x, y = x * c - y * s, x * s + y * c
    V = P[:, None] + B[:, None] * x[..., None] + N[:, None] * y[..., None]
    pl = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(sec, axis=0), axis=1))])
    T = np.stack([np.repeat(L[:, None], m, 1), np.repeat(pl[None], n, 0), np.zeros((n, m))], -1)
    a = np.arange(n if closed else n - 1)
    i = (a[:, None] * m + np.arange(m)[None]).ravel()
    i2 = (((a + 1) % n)[:, None] * m + np.arange(m)[None]).ravel()
    j = (a[:, None] * m + (np.arange(m) + 1)[None] % m).ravel()
    j2 = (((a + 1) % n)[:, None] * m + (np.arange(m) + 1)[None] % m).ravel()
    F = np.concatenate([np.stack([i, i2, j2], 1), np.stack([i, j2, j], 1)])
    V, T = V.reshape(-1, 3), T.reshape(-1, 3)
    if caps and not closed:
        for k, fl in ((0, 1), (n - 1, 0)):
            c0 = len(V)
            V = np.concatenate([V, [P[k]]])
            T = np.concatenate([T, [[L[k], 0, 0]]])
            q = np.arange(m) + k * m
            f = np.stack([q, np.roll(q, -1), np.full(m, c0)], 1)
            F = np.concatenate([F, f[:, ::-1] if fl else f])
    # keep the outside out: signed area of the section decides
    ar = np.sum(sec[:, 0] * np.roll(sec[:, 1], -1) - np.roll(sec[:, 0], -1) * sec[:, 1])
    if ar > 0:
        F = F[:, ::-1]
    return Mesh(V, F, T, crease=crease)


def circle(n=10, r=1.0, ry=None):
    a = np.arange(n) / n * 2 * np.pi
    return np.stack([np.cos(a) * r, np.sin(a) * (ry or r)], 1)


def tube(P, r, n=9, closed=False, smooth=0, **k):
    P = A(P, float)
    if smooth:
        R = np.interp(np.linspace(0, 1, (len(P) - 1) * smooth + 1), np.linspace(0, 1, len(r)), r) if np.ndim(r) else r
        P, r = smooth_path(P, smooth, closed), R
    return sweep(P, circle(n), r if np.ndim(r) else float(r), closed, **k)


def rope(P, r, smooth=6, lay=None):
    """three strands laid round each other"""
    P = smooth_path(P, smooth) if smooth else A(P, float)
    a = np.linspace(0, 2 * np.pi, 19)[:-1]
    sec = np.stack([np.cos(a), np.sin(a)], 1) * (0.86 + 0.2 * np.abs(np.cos(a * 1.5)))[:, None]
    L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum()
    n = int(min(500, max(4, L / (r * 0.7))))
    t = np.linspace(0, 1, n)
    s0 = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]) / L
    Q = np.stack([np.interp(t, s0, P[:, k]) for k in range(3)], 1)
    return sweep(Q, sec, r, twist=(lay or 0.9) / r, crease=0.3)


def chain(a, b, link=0.05, th=0.007, sag=0.0, seed=0):
    """links from a to b, each a bent rod turned a quarter from the last"""
    a, b = A(a, float), A(b, float)
    n = max(2, int(np.linalg.norm(b - a) * (1 + sag) / (link * 0.72)))
    t = np.linspace(0, 1, n + 1)
    P = a + (b - a) * t[:, None]
    P[:, 1] -= sag * np.linalg.norm(b - a) * 4 * t * (1 - t)
    out = []
    w = link * 0.34
    q = np.linspace(0, 2 * np.pi, 15)[:-1]
    loop = np.stack([np.clip(np.cos(q) * 1.5, -1, 1) * (link / 2 - w * 0.4) + np.cos(q) * w * 0.4, np.sin(q) * w, 0 * q], 1)
    r = rng(seed)
    for k in range(n):
        c = (P[k] + P[k + 1]) / 2
        d = P[k + 1] - P[k]
        d /= np.linalg.norm(d)
        s = np.cross(d, (0.13, 0.2, 1.0))
        s /= np.linalg.norm(s)
        s2 = np.cross(d, s)
        an = (k % 2) * np.pi / 2 + (r.random() - 0.5) * 0.5
        u = s * np.cos(an) + s2 * np.sin(an)
        out.append(sweep(c + loop[:, :1] * d + loop[:, 1:2] * u, circle(6), th, closed=True))
    return add(out)


def ball(rx, ry=None, rz=None, n=18, wear=0, seed=0, squash=0.0):
    ry = rx if ry is None else ry
    rz = rx if rz is None else rz
    a = np.linspace(-np.pi / 2, np.pi / 2, max(6, n // 2 + 1))
    m = lathe(np.stack([np.maximum(np.cos(a), 0), np.sin(a)], 1), n, cap=False, crease=-1)
    m.scale(rx, ry, rz)
    if wear:
        roughen(m, wear, 1.2 / max(rx, ry, rz), seed)
    m.T = m.V.copy() + rng(seed).random(3) * 9
    return m


# ---- flat shapes given thickness
def earcut(rings):
    import mapbox_earcut as me
    v = np.concatenate([A(r, float)[:, :2] for r in rings])
    e = np.cumsum([len(r) for r in rings]).astype(np.uint32)
    return v, me.triangulate_float64(v, e).reshape(-1, 3).astype(np.int64)


def area(p):
    p = A(p, float)
    return 0.5 * np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1])


def plate(poly, th, bevel=0.0, holes=(), crease=0.75):
    """an outline in x, y given thickness th in z (front at z = 0 facing -z, back at +th), its front edge bevelled"""
    poly = A(poly, float)
    if area(poly) < 0:
        poly = poly[::-1]
    rings = [poly] + [A(h, float)[::-1] if area(h) > 0 else A(h, float) for h in holes]
    out = []
    P = newpid()
    front = rings
    if bevel:
        n = []
        for r in rings:
            e = np.roll(r, -1, 0) - r
            e /= np.maximum(np.linalg.norm(e, axis=1), 1e-9)[:, None]
            nn = np.stack([-e[:, 1], e[:, 0]], 1)
            v = nn + np.roll(nn, 1, 0)
            v /= np.maximum(np.sum(v * nn, 1), 0.35)[:, None]
            n.append(r + v * bevel)
        front = n
        for r, f in zip(rings, front):
            m = len(r)
            i = np.arange(m)
            j = (i + 1) % m
            V = np.concatenate([np.c_[f, np.zeros(m)], np.c_[r, np.full(m, bevel)]])
            out.append((V, np.concatenate([np.stack([i, j, j + m], 1), np.stack([i, j + m, i + m], 1)])))
    for r in rings:
        m = len(r)
        i = np.arange(m)
        j = (i + 1) % m
        V = np.concatenate([np.c_[r, np.full(m, bevel)], np.c_[r, np.full(m, th)]])
        out.append((V, np.concatenate([np.stack([i, j, j + m], 1), np.stack([i, j + m, i + m], 1)])))
    v, f = earcut(front)
    fa = lambda f: f if area(v[f[0]]) < 0 else f[:, ::-1]
    if len(f):
        out.append((np.c_[v, np.zeros(len(v))], fa(f)))
        v2, f2 = earcut(rings)
        out.append((np.c_[v2, np.full(len(v2), th)], fa(f)[:, ::-1] if len(f2) == len(f) else f2))
    k = np.cumsum([0] + [len(o[0]) for o in out])
    F = np.concatenate([o[1] + n for o, n in zip(out, k)])
    V = np.concatenate([o[0] for o in out])
    return Mesh(V, _outward(V, F), P=np.full(len(F), P), crease=crease)


def holed(poly, holes, th, bevel=0.0):
    """a plate with openings anywhere in it, even running off its edge"""
    import shapely.geometry as sg
    q = sg.Polygon(poly)
    for h in holes:
        q = q.difference(sg.Polygon(h).buffer(0))
    out = []
    for p in getattr(q, 'geoms', [q]):
        if p.area <= 1e-6:
            continue
        if len(p.interiors) > 1 and bevel == 0:      # many openings: cut into upright strips through their middles (earcut's bridges between holes leave slivers)
            x0, y0, x1, y1 = p.bounds
            X = [x0 - 1] + sorted({round((i.bounds[0] + i.bounds[2]) / 2, 4) for i in p.interiors}) + [x1 + 1]
            for u, v in zip(X[:-1], X[1:]):
                s = p.intersection(sg.box(u, y0 - 1, v, y1 + 1))
                out += [t for t in getattr(s, 'geoms', [s]) if t.geom_type == 'Polygon' and t.area > 1e-6]
        else:
            out.append(p)
    return add([plate(A(p.exterior.coords)[:-1], th, bevel, [A(i.coords)[:-1] for i in p.interiors]) for p in out])


def letters(text, h, th=0.01, font='assets/fonts/IMFeENsc28P.ttf', bevel=0.0):
    """words cut as solids, standing on y = 0, centred on x, h high"""
    import cv2
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..', font), 220)
    b = f.getbbox(text)
    im = Image.new('L', (b[2] + 40, b[3] + 40), 0)
    ImageDraw.Draw(im).text((20, 20), text, font=f, fill=255)
    cs, hi = cv2.findContours((np.asarray(im) > 127).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    k = h / (b[3] - b[1])
    fx = lambda c: (cv2.approxPolyDP(c, 1.1, True)[:, 0].astype(float) - (20 + (b[0] + b[2]) / 2, 20 + b[3])) * (k, -k)
    out = []
    for i, c in enumerate(cs):
        if hi[0][i][3] >= 0 or len(c) < 8:
            continue
        ho, j = [], hi[0][i][2]
        while j >= 0:
            if len(cs[j]) > 8:
                ho.append(fx(cs[j]))
            j = hi[0][j][0]
        out.append(plate(fx(c), th, bevel, ho))
    return add(out)


def _outward(V, F):
    """turn every triangle of a closed solid the right way: by the winding number's sign is dear, so by the side a point just off it falls"""
    return F   # the tracer shades both sides toward the eye (render.py), so winding is never seen


def grid(fn, nu, nv, wrapu=False, crease=-1, T=None):
    """a surface fn(u, v) -> (x, y, z), u and v in 0..1 arrays"""
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')
    V = np.stack(fn(u, v), -1).reshape(-1, 3)
    i = (np.arange(nu - 1)[:, None] * nv + np.arange(nv - 1)[None]).ravel()
    F = np.concatenate([np.stack([i, i + nv, i + nv + 1], 1), np.stack([i, i + nv + 1, i + 1], 1)])
    t = V.copy() if T is None else np.stack(np.broadcast_arrays(*T(u, v)), -1).reshape(-1, 3).copy()
    return Mesh(V, F, t, crease=crease)


def thick(m, th):
    """a sheet given thickness (cloth, leather): its back pushed off along its own normals and its rim closed"""
    V, F = m.V, m.F
    n = np.zeros_like(V)
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for k in range(3):
        np.add.at(n, F[:, k], fn)
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    key = np.sort(e, 1)
    _, ix, cnt = np.unique(key[:, 0] * len(V) + key[:, 1], return_index=True, return_counts=True)
    b = e[ix[cnt == 1]]
    N = len(V)
    F2 = np.concatenate([F, F[:, ::-1] + N, np.stack([b[:, 0], b[:, 1], b[:, 1] + N], 1), np.stack([b[:, 0], b[:, 1] + N, b[:, 0] + N], 1)])
    return Mesh(np.concatenate([V, V - n * th]), F2, np.concatenate([m.T, m.T]), P=np.full(len(F2), m.P[0]), crease=0.3)


# ---- soft and knobbly things: shapes blended together and skinned
def sdf(fn, lo, hi, res=0.02, crease=-1):
    from skimage.measure import marching_cubes
    lo, hi = A(lo, float), A(hi, float)
    n = np.maximum(((hi - lo) / res).astype(int), 4) + 1
    g = np.stack(np.meshgrid(*[np.linspace(a, b, k) for a, b, k in zip(lo, hi, n)], indexing='ij'), -1)
    d = fn(g)
    v, f, _, _ = marching_cubes(d, 0.0, spacing=tuple((hi - lo) / (n - 1)))
    return Mesh(v + lo, f, crease=crease)


def smin(a, b, k=0.05):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k=0.05):
    return -smin(-a, -b, k)


def s_ell(p, c, r):
    q = (p - A(c, float)) / A(r, float)
    l = np.linalg.norm(q, axis=-1)
    return (l - 1) * min(np.ravel(A(r, float))) * np.clip(l, 0.5, 1) if False else l * (l - 1) / np.maximum(np.linalg.norm(q / A(r, float), axis=-1), 1e-9)


def s_cap(p, a, b, ra, rb=None):
    a, b = A(a, float), A(b, float)
    rb = ra if rb is None else rb
    ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(p - (a + t[..., None] * ab), axis=-1) - (ra + (rb - ra) * t)


def s_box(p, c, h, r=0.0):
    q = np.abs(p - A(c, float)) - (A(h, float) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
