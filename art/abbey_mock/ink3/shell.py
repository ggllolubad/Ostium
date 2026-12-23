"""The abbey's walls, floors, roofs and windows, laid stone by stone and board by board. A wall is given by where its foot
starts (o), the way it runs (ux), up (uy) and the way it faces (n); on it x runs along, y up, and stones stand out along n."""
import numpy as np
from geo import *
import geo


def _shp():
    import shapely.geometry as g
    import shapely.ops as o
    import shapely.affinity as af
    return g, o, af


def _dress(P, h, b, seed, face=0.006, dz=0.0, n=0):
    """one laid stone: its outline P (n, 2) standing h out of the bed, its arris worn round, its face not quite flat"""
    P = A(P, float)
    c = P.mean(0)
    d = c - P
    L = np.maximum(np.linalg.norm(d, axis=1), 1e-6)[:, None]
    ins = lambda k: P + d * np.minimum(k / L, 0.8)
    z = lambda Q, base, a: base + a * fbm(np.c_[Q * 5.5, np.full(len(Q), seed * 0.37)], seed % 977, 2)
    R = [(P, np.full(len(P), -0.035)), (P, z(P, h - b, face * 0.6)), (ins(b * 0.45), z(ins(b * 0.45), h - b * 0.25, face)), (ins(b * 1.3), z(ins(b * 1.3), h, face))]
    for k in (0.33, 0.66):
        Q = R[3][0] + (c - R[3][0]) * k
        R.append((Q, z(Q, h + face * 0.4, face * 1.4)))
    m = len(P)
    V = np.concatenate([np.c_[q, zz + dz] for q, zz in R] + [np.c_[c[None], [[h + dz]]]])
    i = np.arange(m)
    j = (i + 1) % m
    F = []
    for k in range(len(R) - 1):
        F += [np.stack([i + k * m, j + k * m, j + k * m + m], 1), np.stack([i + k * m, j + k * m + m, i + k * m + m], 1)]
    k = (len(R) - 1) * m
    F.append(np.stack([i + k, j + k, np.full(m, len(V) - 1)], 1))
    off = rng(seed).random(3) * 30
    return Mesh(V, np.concatenate(F), V + off, crease=0.45)


def _outline(pg, step=0.06, jit=0.0, r=None):
    """a shapely polygon's edge as evenly spaced points, a little uneven"""
    pg = pg.simplify(0.002)
    e = pg.exterior
    n = max(8, int(e.length / step))
    # corners kept, the runs between them divided
    c = A(e.coords)[:-1]
    out = []
    for a, b in zip(c, np.roll(c, -1, 0)):
        k = max(1, int(np.hypot(*(b - a)) / step))
        for t in np.arange(k) / k:
            out.append(a + (b - a) * t)
    P = A(out)
    if jit and r is not None:
        P = P + np.stack([noise(np.c_[P * 9, np.full(len(P), r.random() * 90)], 3), noise(np.c_[P * 9, np.full(len(P), r.random() * 90)], 8)], 1) * jit
    return P


def cells(W, H, kind, seed):
    """how the stones of a wall W x H are laid: a list of shapely polygons that fill it"""
    g, o, af = _shp()
    r = rng(seed)
    box_ = g.box(0, 0, W, H)
    if kind == 'rubble':       # brought to rough courses, every stone its own shape
        from scipy.spatial import Voronoi
        P, y = [], -0.3
        while y < H + 0.4:
            h = 0.15 + r.random() * 0.17
            x = -0.5 + r.random() * 0.3
            while x < W + 0.5:
                q = r.random()
                w = h * (0.75 + 1.5 * r.random() ** 1.3)
                if q < 0.10:                  # a long one
                    w = h * 2.6
                    P += [(x + w * 0.5, y + h * 0.5)]
                elif q > 0.84:                # two thin ones bedded one on the other
                    w = max(w, h * 1.3)
                    P += [(x + w / 2, y + h * 0.26), (x + w / 2 + (r.random() - 0.5) * 0.04, y + h * 0.76)]
                elif q > 0.72:                # a pinning stone
                    w = h * 0.42
                    P.append((x + w / 2, y + h * (0.35 + 0.3 * r.random())))
                else:
                    P.append((x + w / 2, y + h * (0.5 + (r.random() - 0.5) * 0.12)))
                x += w
            y += h
        P = A(P)
        sc = A([1.0, 1.45])
        vo = Voronoi(P * sc)
        out = []
        for i in range(len(P)):
            v = vo.regions[vo.point_region[i]]
            if v and -1 not in v:
                q = g.Polygon(vo.vertices[v] / sc).intersection(box_)
                if q.area > 0.003:
                    out.append(q)
        return out
    st, w0, w1, even = {'ashlar': (0.36, 0.55, 1.1, 1), 'sand': (0.30, 0.38, 0.95, 0), 'red': (0.32, 0.42, 0.9, 1), 'granite': (0.44, 0.6, 1.3, 0), 'grey': (0.32, 0.34, 0.85, 0),
                        'flags': (0.62, 0.45, 1.05, 0), 'tiles': (0.30, 0.30, 0.30, 1), 'brick': (0.075, 0.21, 0.24, 1), 'slabs': (0.9, 0.7, 1.5, 0)}[kind]
    out, y, k = [], 0.0, 0
    prev = []
    while y < H - 1e-6:
        h = st if even else st * (0.74 + r.random() * 0.56)
        if H - y - h < st * 0.45:
            h = H - y
        x = -r.random() * w1 * 0.7 if kind not in ('tiles',) else 0
        if kind == 'brick':
            x = -(k % 2) * 0.11
        cuts = []
        while x < W:
            w = w0 + r.random() * (w1 - w0)
            for _ in range(4):      # no straight joint running up through two courses
                if any(abs(x + w - q) < 0.09 for q in prev) and kind not in ('tiles', 'brick'):
                    w += 0.08
            a, b = max(0, x), min(W, x + w)
            if b - a > 0.02:
                j = 0 if even else 0.012
                q = r.normal(size=(4, 2)) * j
                out.append(g.Polygon([(a, y) + q[0], (b, y) + q[1], (b, y + h) + q[2], (a, y + h) + q[3]]).buffer(0).intersection(box_))
            x += w
            cuts.append(x)
        prev = cuts
        y += h
        k += 1
    return out


def masonry(W, H, kind='rubble', seed=1, holes=(), joint=None, stand=None, bevel=None, face=None, dish=None, skip=None):
    """-> stones, bed: the stones of a wall with openings left in it (holes: outlines in the wall's x, y), the mortar behind them"""
    g, o, af = _shp()
    r = rng(seed + 5)
    J, S, B, Fc = {'rubble': (0.022, (0.006, 0.034), 0.020, 0.011), 'ashlar': (0.007, (0.004, 0.009), 0.009, 0.003), 'sand': (0.012, (0.004, 0.018), 0.016, 0.007), 'red': (0.010, (0.004, 0.014), 0.012, 0.005),
                   'granite': (0.016, (0.008, 0.030), 0.022, 0.010), 'grey': (0.014, (0.005, 0.022), 0.016, 0.008), 'flags': (0.016, (0.003, 0.010), 0.012, 0.004), 'tiles': (0.006, (0.002, 0.005), 0.005, 0.002),
                   'brick': (0.010, (0.003, 0.009), 0.007, 0.004), 'slabs': (0.012, (0.003, 0.008), 0.010, 0.004)}[kind]
    J = joint or J
    S = stand or S
    B = bevel or B
    Fc = face or Fc
    hs = [g.Polygon(h).buffer(0) for h in holes]
    out = []
    for k, q in enumerate(cells(W, H, kind, seed)):
        for h in hs:
            if q.intersects(h):
                q = q.difference(h.buffer(J * 0.3))
        q = q.buffer(-J / 2 - B * 0.6, join_style=2).buffer(B * 0.6, quad_segs=2)
        for p in getattr(q, 'geoms', [q]):
            if p.is_empty or p.area < 0.0018 or not hasattr(p, 'exterior'):
                continue
            if skip and skip(*p.centroid.coords[0]):
                continue
            P = _outline(p, 0.075 if kind != 'brick' else 0.07, 0.006 if kind in ('rubble', 'grey', 'sand', 'granite', 'flags') else 0.002, r)
            h_ = S[0] + r.random() ** 1.5 * (S[1] - S[0])
            m = _dress(P, h_, min(B, S[1] + 0.02) * (0.7 + 0.6 * r.random()), int(r.integers(1, 1e8)), Fc)
            if dish:
                m.V[:, 2] += dish(m.V[:, 0], m.V[:, 1])
            out.append(m)
    bed = grid(lambda u, v: (u * W, v * H, 0.004 * noise(np.stack([u * W * 7, v * H * 7, 0 * u], -1), seed)), 3, 3) if not holes else None
    if holes:
        bed = holed([(0, 0), (W, 0), (W, H), (0, H)], holes, 0.55)
        bed.V[:, 2] *= -1
        bed.T = bed.V.copy()
    return add(out), bed


def on(m, o, ux, uy, n):
    return m.place(o, ux, uy, n)


def arch(w, h, kind='round', n=14, x=0, y=0):
    """an opening's outline standing on y, centred on x"""
    if kind == 'rect':
        return A([(x - w / 2, y), (x + w / 2, y), (x + w / 2, y + h), (x - w / 2, y + h)], float)
    if kind == 'round':
        a = np.linspace(0, np.pi, n + 1)
        return np.concatenate([[(x - w / 2, y), (x + w / 2, y)], np.stack([x + np.cos(a) * w / 2, y + h - w / 2 + np.sin(a) * w / 2], 1)])
    if kind == 'segment':
        s = w * 0.18
        t = np.linspace(-1, 1, n + 1)[::-1]
        return np.concatenate([[(x - w / 2, y), (x + w / 2, y)], np.stack([x + t * w / 2, y + h - s * t * t], 1)])
    R = w * (1.0 if kind == 'pointed' else 1.25)     # two arcs struck from past the far springing
    c = R - w / 2
    top = np.arccos(c / R)
    ys = y + h - R * np.sin(top)
    a = np.linspace(0, top, n // 2 + 1)
    rt = np.stack([x - c + R * np.cos(a), ys + R * np.sin(a)], 1)
    lf = np.stack([2 * x - rt[::-1, 0], rt[::-1, 1]], 1)
    return np.concatenate([[(x - w / 2, y), (x + w / 2, y)], rt, lf[1:]])


def dressing(ho, t=0.16, seed=1, stand=0.03, deep=0.18, n_side=0.3, sill=True, joint=0.008, bevel=0.012):
    """the cut stones framing an opening: jambs long and short, voussoirs round the head, a sill with a fall to it"""
    r = rng(seed)
    P = A(ho, float)
    x0, x1, y0 = P[:, 0].min(), P[:, 0].max(), P[:, 1].min()
    out = []
    path = P[1:]             # foot of the right side up and round to the top of the left
    path = np.concatenate([path, P[:1]])
    seg = np.linalg.norm(np.diff(path, axis=0), axis=1)
    L = np.concatenate([[0], np.cumsum(seg)])
    ce = P.mean(0)
    cut = [0.0]
    while cut[-1] < L[-1] - 1e-6:
        q = cut[-1] + n_side * (0.8 + 0.4 * r.random())
        cut.append(L[-1] if L[-1] - q < n_side * 0.45 else q)
    # a joint at each hard corner
    for i in range(1, len(path) - 1):
        a, b = path[i] - path[i - 1], path[i + 1] - path[i]
        if np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)) < 0.7:
            k = int(np.argmin(np.abs(A(cut) - L[i])))
            if 0 < k < len(cut) - 1:
                cut[k] = L[i]
    at = lambda s: A([np.interp(s, L, path[:, 0]), np.interp(s, L, path[:, 1])])
    def nrm(s):
        d = at(min(L[-1], s + 0.012)) - at(max(0, s - 0.012))
        d /= max(np.linalg.norm(d), 1e-9)
        return A([d[1], -d[0]])
    for k in range(len(cut) - 1):
        a, b = cut[k] + joint / 2, cut[k + 1] - joint / 2
        w = t * (1.0 if k % 2 else 1.45) if (at(a)[1] < P[:, 1].max() - (x1 - x0) * 0.55) else t * 1.15
        ss_ = np.linspace(a, b, 5)
        inn = A([at(q) - nrm(q) * 0.014 for q in ss_])     # proud of the wall's own reveal, so the two never fight
        ou = A([at(q) + nrm(q) * w for q in ss_])
        q = np.concatenate([inn, ou[::-1]])
        m = plate(q, stand + deep, bevel)
        m.V[:, 2] = stand - m.V[:, 2]
        roughen(m, 0.003, 9, k + seed)
        m.T = m.V + r.random(3) * 20
        out.append(m)
    if sill:
        m = rbox(x1 - x0 + 2 * t * 1.1, 0.10, deep + stand + 0.09, 0.016, (6, 1, 2), 0.004, seed)
        m.V[:, 1] += np.where(m.V[:, 2] > 0, -0.0, 0.0)
        m.move((x0 + x1) / 2, y0 - 0.05, stand + 0.07 - (deep + stand + 0.09) / 2)
        out.append(m)
    return add(out)


def boards(W, L, w=0.2, seed=1, th=0.03, gap=0.006, wear=0.003, cup=0.003, lens=(1.4, 3.4), nails=0.45, one=False):
    """planks side by side across x (0..W), running along y (0..L), top at z = 0 -> planks, nail heads. Joints are staggered"""
    r = rng(seed)
    out, nl = [], []
    x = 0.0
    while x < W - 0.02:
        ww = min(w * (0.75 + 0.5 * r.random()), W - x)
        y = 0.0 if one else -r.random() * lens[1]
        while y < L:
            ln = L if one else lens[0] + r.random() * (lens[1] - lens[0])
            a, b = max(0, y), min(L, y + ln)
            if b - a > 0.06:
                m = rbox(b - a - gap, ww - gap, th, 0.006, (max(2, int((b - a) / 0.35)), 3, 1), wear, int(r.integers(1, 1e7)), 5)
                m.V[:, 2] += cup * (m.V[:, 1] / ww * 2) ** 2 * (1 if r.random() < 0.6 else -1) + (r.random() - 0.5) * 0.006
                m.V = np.stack([m.V[:, 1] + x + ww / 2, m.V[:, 0] + (a + b) / 2, m.V[:, 2] - th / 2], 1)
                out.append(m)
                if nails:
                    for yy in np.arange(np.ceil(a / nails) * nails, b, nails):
                        for s in (-0.28, 0.28):
                            n = ball(0.007, 0.007, 0.004, 8)
                            nl.append(n.move(x + ww * (0.5 + s) + (r.random() - 0.5) * 0.01, yy + (r.random() - 0.5) * 0.03, 0.002))
            y += ln
        x += ww
    return add(out), add(nl)


def cobweb(c, a, b, r=0.5, seed=1, rings=5):
    """threads across the corner c between the ways a and b"""
    R = rng(seed)
    c, a, b = A(c, float), A(a, float), A(b, float)
    out = []
    sp = []
    for t in np.linspace(0.02, 0.98, 6):
        d = a * np.cos(t * np.pi / 2) + b * np.sin(t * np.pi / 2)
        sp.append((d, r * (0.7 + 0.5 * R.random())))
        out.append(tube([c, c + d * sp[-1][1]], 0.0011, 4))
    for k in range(1, rings + 1):
        q = k / (rings + 0.4)
        for (d0, l0), (d1, l1) in zip(sp, sp[1:]):
            if R.random() < 0.85:
                p, e = c + d0 * l0 * q, c + d1 * l1 * q
                m = (p + e) / 2 + (c - (p + e) / 2) * 0.12
                out.append(tube([p, m, e], 0.0009, 4))
    return add(out)
