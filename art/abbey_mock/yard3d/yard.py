"""The whole yard put together: python3 yard.py <out scene.bin> [house ...]   (with names given, only those houses: quick to look at)"""
import sys, json, os
from houses import *
import props
LAY = json.load(open(os.path.join(HERE, 'layout.json'))); LY = LAY['LY']; PI = math.pi
polar = lambda a, r: (r * math.sin(math.radians(a)), r * math.cos(math.radians(a)))
G = Frame(0, 0, 0, 5, 0, .0); G.O = A(0, 0, 0)
inp = lambda P, poly: shapely.contains_xy(poly, P[:, 0], P[:, 1])
GREEN = Polygon(LAY['GREEN']); POND = Polygon(LAY['POND']); WAYS = [(w['w'], shapely.LineString(w['pts'])) for w in LAY['WAYS']]

def ground():
    n = np.concatenate([np.linspace(-90, -34, 12), np.linspace(-33, 33, 133), np.linspace(34, 90, 12)]); X, Z = np.meshgrid(n, n, indexing='ij'); Y = np.zeros_like(X); r = np.hypot(X, Z); Y += .03 * np.sin(X * 1.3 + Z * .7) * np.sin(Z * .9 - X * .4) * np.clip(1 - np.abs(r - 11) / 7, 0, 1) * 0
    V = np.stack([X, Y, Z], -1); i, j = np.meshgrid(np.arange(len(n) - 1), np.arange(len(n) - 1), indexing='ij'); i = i.ravel(); j = j.ravel(); T = np.concatenate([np.stack([V[i, j], V[i + 1, j], V[i + 1, j + 1]], 1), np.stack([V[i, j], V[i + 1, j + 1], V[i, j + 1]], 1)]); c = T.mean(1)[:, [0, 2]]; k = ~inp(c, POND.buffer(1.0)); pid = S.part('GROUND', 2, seed=1); S.tris(pid, T[k], T[k][..., [0, 2]])
    # round the pond the turf runs down to its lip
    box_ = shapely.box(*T[~k].reshape(-1, 3)[:, [0, 2]].min(0), *T[~k].reshape(-1, 3)[:, [0, 2]].max(0)) if (~k).any() else None; cells = shapely.unary_union([Polygon(t[:, [0, 2]]).buffer(1e-6) for t in T[~k]]); flat(G, pid, cells.difference(POND), (0, 0, 0), (1, 0, 0), (0, 0, 1), L=.5)
    flat(G, S.part('WATER', 2), POND.buffer(.1), (0, -.10, 0), (1, 0, 0), (0, 0, 1), L=None)
    pts = np.array(POND.exterior.coords)[:-1]; m = len(pts); q = [(*pts[k], *pts[(k + 1) % m]) for k in range(m)]; b_ = S.part('PAINT', 1, '#3a2e20'); [quad(G, b_, (a, -.2, c), (e, -.2, g), (e, .01, g), (a, .01, c)) for a, c, e, g in q]
    r_ = rng(555); line = POND.exterior; L = line.length; s = 0
    while s < L: w = .20 + .22 * r_.random(); p = line.interpolate(s + w / 2); p2 = line.interpolate(s + w / 2 + .05); a = math.degrees(math.atan2(p2.x - p.x, p2.y - p.y)); u = Sub(G, (p.x + .03 * r_.normal(), -.05, p.y + .03 * r_.normal()), yaw=a + 8 * r_.normal(), pitch=6 * r_.normal(), roll=8 * r_.normal()); h = .09 + .09 * r_.random(); stone(u, w * .5, h, .13 + .06 * r_.random(), int(r_.integers(9999))); s += w + .02
    for k in range(17):   # reeds and bulrushes standing in its edge
        p = line.interpolate(L * (k * .618 % 1)); c = np.array(POND.centroid.coords[0]); d = np.array([p.x, p.y]) - c; e = c + d * .86; hh = .55 + .5 * r_.random()
        for i in range(8 + int(6 * r_.random())): a = r_.random() * 6.28; q0 = A(e[0] + .13 * r_.normal(), -.12, e[1] + .10 * r_.normal()); H = hh * (.6 + .6 * r_.random()); ln = .16 * r_.random(); blade3(G, q0, q0 + A(math.cos(a) * ln * .4, H * .6, math.sin(a) * ln * .4), q0 + A(math.cos(a) * ln * 1.4, H, math.sin(a) * ln * 1.4), .013, ['#5c6a3a', '#6e7444', '#48592f', '#857a4a'][i % 4])
        if r_.random() < .6: H = hh * 1.15; q0 = A(e[0], -.12, e[1]); tp = q0 + A(.05 * r_.normal(), H, .05 * r_.normal()); tube(G, [q0, tp], .006, 'BLADE', '#6a6a40', 1, 5); lathe(G, tp - A(0, .10, 0), [(.004, 0), (.020, .02), (.021, .12), (.004, .14), (.002, .2)], 'FUR', '#54381f', n=8, line=2)
    for k in range(7): a = r_.random() * 6.28; rr = 1.1 * math.sqrt(r_.random()); c = POND.centroid; R = .10 + .07 * r_.random(); th = np.linspace(.35, 6.0, 13); x, z = c.x + rr * math.cos(a), c.y + rr * math.sin(a); G.add(S.part('PAINT', 2, '#3f5236', seed=k), [[(x, -.095, z), (x + R * math.cos(th[i]), -.093, z + R * math.sin(th[i])), (x + R * math.cos(th[i + 1]), -.093, z + R * math.sin(th[i + 1]))] for i in range(12)], None, L=None)
def blade3(b, p0, p1, p2, w, col, seed=None):
    d = unit(np.cross(A(*p2) - A(*p0), A(0, 1, 0)) + 1e-6) * w / 2; pid = S.part('BLADE', 1, col); a, e, m, n_ = p0 - d, p0 + d, p1 - d * .8, p1 + d * .8; b.add(pid, [[a, e, n_], [a, n_, m], [m, n_, p2]], [[(0, 0), (1, 0), (1, .55)], [(0, 0), (1, .55), (0, .55)], [(0, .55), (1, .55), (.5, 1)]], L=None)
def stone(b, a, h, c, seed, col='#7d786a'):
    """a boulder, worn round"""
    r = rng(seed); f = r.random(6) * 6; w = lambda P: np.stack([P[..., 0] * (a / c) * (1 + .13 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 3 + f[0])), P[..., 1] * (1 + .15 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 2 + f[1])), P[..., 2] * (1 + .12 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 4 + f[2]))], -1)
    lathe(b, (0, 0, 0), [(c * .85, 0), (c, h * .35), (c * .93, h * .7), (c * .66, h * .95), (c * .25, h * 1.05), (.001, h * 1.05)], 'DRESSED', tuple(np.array(hexc(col)) * (.65 + .5 * r.random())), n=14, line=3, seed=seed, p1=1.0, warp=w)
def flags(pts, wd, seed, col=1.0):
    """the paved way: every flag a slab bedded in earth, rocked by feet and frost, edges knocked round"""
    ln = shapely.LineString(pts); L = ln.length; r = rng(seed); d = 0
    def at(s, o): p = ln.interpolate(s); a = ln.interpolate(max(0, s - .4)); e = ln.interpolate(min(L, s + .4)); t = unit(A(e.x - a.x, e.y - a.y)); return np.array([p.x - t[1] * o, p.y + t[0] * o])
    while d < L - .15:
        l = .55 + .50 * r.random(); d1 = min(L, d + l); o = -wd - .10 * r.random()
        while o < wd - .15:
            w = .42 + .72 * r.random(); o1 = min(wd + .08 * r.random(), o + w); o1 = wd + .06 * r.random() if wd - o1 < .22 else o1; g = .017; j = lambda: (r.random() - .5) * .035; q = [at(d + g, o + g) + [j(), j()], at(d + g, o1 - g) + [j(), j()], at(d1 - g, o1 - g) + [j(), j()], at(d1 - g, o + g) + [j(), j()]]; o = o1
            if r.random() < .035: continue   # lifted, never put back
            po = Polygon(q).buffer(-.03).buffer(.03 + .0, quad_segs=2)
            if po.is_empty or po.geom_type != 'Polygon' or po.area < .05: continue
            y = .025 + .020 * r.random(); tx, tz = (r.random(2) - .5) * .045; c = po.centroid; Y = lambda x, z, k=0: y + (x - c.x) * tx + (z - c.y) * tz - k; pid = S.part('FLAG', 3, seed=int(r.integers(99990))); a = np.array(po.exterior.coords)[:-1]; cc_ = A(c.x, c.y); ri = a + (cc_ - a) / np.linalg.norm(cc_ - a, axis=1, keepdims=True) * .030; t = tri2(Polygon(ri)); ax = unit(A(*(q[1] - q[0]))); uv = np.stack([(t[..., 0] - c.x) * ax[0] + (t[..., 1] - c.y) * ax[1], -(t[..., 0] - c.x) * ax[1] + (t[..., 1] - c.y) * ax[0]], -1); P = np.stack([t[..., 0], Y(t[..., 0], t[..., 1]), t[..., 1]], -1); G.add(pid, P, uv, L=None)
            for i in range(len(a)):   # the worn edge, then the side down into the earth
                p, n_ = a[i], a[(i + 1) % len(a)]; ip, in_ = ri[i], ri[(i + 1) % len(a)]; e = [(p[0], Y(*p, .016), p[1]), (n_[0], Y(*n_, .016), n_[1]), (in_[0], Y(*in_), in_[1]), (ip[0], Y(*ip), ip[1])]; quad(G, pid, *e, L=None); quad(G, pid, (p[0], -.05, p[1]), (n_[0], -.05, n_[1]), e[1], e[0], L=None)
        d = d1
def grass():
    """rough turf: tufts of bent blades, thick at the edges of things and thin where feet cut across; seed heads, daisies shut for the night"""
    r = rng(77); cols = ['#4c5f31', '#5b6c38', '#3d5230', '#6c7440', '#445a3c', '#78733f']; pids = [[S.part('BLADE', 1, tuple(np.array(hexc(c)) * k)) for k in (.8, 1.0, 1.15)] for c in cols]; pids = np.array(pids); ways = shapely.unary_union([l.buffer(w * (1.05 if w > 1.5 else .92)) for w, l in WAYS]); wall = Polygon([polar(a, r_ - .3) for a, r_ in LAY['wallPts']]); ok = GREEN.buffer(.35); FT = {'church': (9.9, 6.5, 14, .9), 'scriptorium': (3.7, 3.7, 9, .4), 'sacristy': (2.3, 2.3, 7, .3), 'chapter': (5, 5, 9, 2.1), 'guesthouse': (3.3, 3.3, 8, .3), 'infirmarium': (4.6, 4.6, 12, 1.5), 'smithy': (3.6, 4.8, 7, .3), 'almonry': (3.1, 3.1, 7, .9), 'cellarium': (3.9, 3.9, 9, .3)}; foot = []
    for k, az, rr_, yaw in LAY['RING']: x0, x1, zz, fz = FT[k]; fr = Frame(az, rr_, yaw); foot.append(Polygon([tuple(fr.W(A(x, 0, z), False)[[0, 2]]) for x, z in ((-x0, -fz), (x1, -fz), (x1, zz), (-x0, zz))]))
    foot.append(Polygon([(-7, -40), (7, -40), (7, -25.8), (-7, -25.8)])); ways = shapely.unary_union([ways, *foot])
    def put(P, n, h, w, dense=1.0, lean=.55):
        m = len(P); 
        if not m: return
        o = np.repeat(P, n, 0) + r.normal(size=(m * n, 2)) * .038; H = h * (.55 + .75 * r.random((m * n, 1))); a = r.random(m * n) * 6.283; d = np.stack([np.cos(a), np.sin(a)], 1); wind = np.array([.35, -.2]); ld = d * .8 + wind; l1 = H * lean * r.random((m * n, 1)) * .35; l2 = H * lean * (.35 + 1.0 * r.random((m * n, 1))); W_ = w * (.7 + .6 * r.random((m * n, 1))); s = np.stack([-d[:, 1], d[:, 0]], 1) * W_ / 2; f3 = lambda q, y: np.stack([q[:, 0], np.broadcast_to(y, (len(q), 1))[:, 0], q[:, 1]], 1)
        B0, B1 = f3(o - s, -.01), f3(o + s, -.01); q1 = o + ld * l1; C0, C1 = f3(q1 - s * .86, H * .45), f3(q1 + s * .86, H * .45); q2 = o + ld * (l1 + l2) * .62; D0, D1 = f3(q2 - s * .55, H * .80), f3(q2 + s * .55, H * .80); tip = f3(o + ld * (l1 + l2), H * (1 - .18 * lean)); T = np.stack([np.stack([B0, B1, C1], 1), np.stack([B0, C1, C0], 1), np.stack([C0, C1, D1], 1), np.stack([C0, D1, D0], 1), np.stack([D0, D1, tip], 1)], 1).reshape(-1, 3, 3); u = np.array([[(0, 0), (1, 0), (1, .45)], [(0, 0), (1, .45), (0, .45)], [(0, .45), (1, .45), (1, .8)], [(0, .45), (1, .8), (0, .8)], [(0, .8), (1, .8), (.5, 1)]], float); tone = np.repeat((np.sin(P[:, 0] * 1.7) + np.sin(P[:, 1] * 2.1 + P[:, 0])) * 1.2 + r.random(m) * 3.2 + 1.2, n).astype(int).clip(0, 5); S.tris(np.repeat(pids[tone, r.integers(0, 3, m * n)], 5), T, np.tile(u, (m * n, 1, 1)))
    def scatter(R0, R1, step, reg, cond=None):
        n = int(PI * (R1 ** 2 - R0 ** 2) / step ** 2); a = r.random(n) * 6.283; q = np.sqrt(R0 ** 2 + (R1 ** 2 - R0 ** 2) * r.random(n)); P = np.stack([q * np.sin(a), q * np.cos(a)], 1); k = inp(P, reg) & ~inp(P, ways) & ~inp(P, POND.buffer(.12)); P = P[k]; bare = np.sin(P[:, 0] * 1.9 + 1) * np.sin(P[:, 1] * 1.6 + P[:, 0] * .7) + .5 * np.sin(P[:, 0] * 4.3 + P[:, 1] * 3.7); return P[bare > -.62 - .5 * r.random(len(P))]
    put(scatter(3.0, 5.5, .062, ok), 6, .12, .010); put(scatter(5.5, 8.5, .082, ok), 6, .12, .013); put(scatter(8.5, 14, .10, ok), 5, .12, .016)
    P = scatter(3.2, 11, .55, ok); put(P, 13, .24, .012, lean=.8)   # ranker tussocks
    # along the ways' edges and the walls' feet
    for w, l in WAYS[:2]:
        for s in np.arange(0, l.length, .05):
            pass
    edge = GREEN.buffer(.3).difference(GREEN.buffer(-.35)); put(scatter(5, 14, .085, edge), 7, .17, .014, lean=.7); ring_ = wall.difference(wall.buffer(-2.6)); q = scatter(20, 36, .28, ring_); put(q, 8, .30, .026, lean=.6); q = scatter(12, 30, .55, wall.buffer(-1.5)); q = q[(np.sin(q[:, 0] * .8 + 2) * np.sin(q[:, 1] * .7) > .35)]; put(q, 8, .22, .022)
    P = scatter(3.3, 9, .85, ok)
    for i, (x, z) in enumerate(P[:120]): h = .07 + .05 * r.random(); tube(G, [(x, 0, z), (x + .01, h, z)], .003, 'BLADE', '#5b6c38', 0, 4); lathe(G, (x + .01, h - .006, z), [(.002, 0), (.012, .008), (.010, .024), (.001, .032)], 'FOOD', '#c9c4b0' if i % 4 else '#a88a4a', n=7, line=1)
def oak(b, x, z, H=8.2, seed=3):
    """the old oak by the gate: a bole like a tower, one limb long lost, the crown broken into clouds of leaf, ivy at its foot, roots gripping the ground"""
    r = rng(seed); leaves = []
    def trunk(p, d, L, r0, dep):
        n = max(3, int(L / .35)); pts = [A(*p)]; d = unit(d); rr = [r0]
        for i in range(n): d = unit(d + r.normal(size=3) * (.10 + .05 * dep) + A(0, .11 if dep < 3 else .02, 0)); d[1] = max(d[1], -.02); pts.append(pts[-1] + d * L / n); rr.append(r0 * (1 - .42 * (i + 1) / n))
        tube(b, pts, rr, 'BARK', n=max(6, 18 - dep * 4), line=3 if dep < 3 else 2, seed=int(r.integers(999)), caps=dep > 2)
        if dep >= 4 or rr[-1] < .035: leaves.append(pts[-1]); return
        m = 3 if dep < 2 else 2 + (r.random() < .45)
        for k in range(m): a = r.random() * 6.283 if dep else k * 2.2 + .5; ax = unit(np.cross(d, r.normal(size=3))); q = unit(d * (.62 if dep else .55) + ax * (.75 + .2 * r.random()) * (1 if dep else 1.0) + A(0, .22, 0)); trunk(pts[-1] if k < 2 else pts[-2], q, L * (.68 + .16 * r.random()), rr[-1] * (.80 if k == 0 else .66), dep + 1)
        if dep >= 2: leaves.append(pts[-1]); leaves.append(pts[len(pts) // 2])
    th = np.linspace(0, 2 * PI, 27); prof = [(.98, 0), (.72, .22), (.58, .6), (.52, 1.2), (.52, 1.9), (.60, 2.5), (.58, 2.75)]
    def w(P): a = np.arctan2(P[..., 2], P[..., 0]); t = np.clip(1 - P[..., 1] / 1.0, 0, 1); k = 1 + (.22 * np.sin(a * 5 + .7) + .10 * np.sin(a * 9 + 2)) * (t * 1.3 + .22) + .05 * np.sin(P[..., 1] * 5 + a * 2); return np.stack([P[..., 0] * k + .10 * np.sin(P[..., 1] * .9), P[..., 1], P[..., 2] * k], -1)
    lathe(b, (x, -.05, z), prof, 'BARK', n=34, line=3, seed=8, warp=w); [tube(b, [(x + .6 * math.cos(a), .16, z + .6 * math.sin(a)), (x + 1.1 * math.cos(a + .1), .07, z + 1.1 * math.sin(a + .1)), (x + 1.75 * math.cos(a + .25), -.06, z + 1.75 * math.sin(a + .25))], [.20, .13, .05], 'BARK', n=9, seed=i) for i, a in enumerate((.3, 1.4, 2.5, 3.6, 4.4, 5.5))]
    top = A(x + .15, 2.55, z)
    for k, (a, up, L, rr) in enumerate(((.55, 1.0, 2.3, .27), (1.7, .95, 2.5, .28), (2.9, .72, 2.7, .30), (4.1, .95, 2.6, .28), (5.3, 1.9, 2.2, .24))): trunk(top + A(.25 * math.cos(a), 0, .25 * math.sin(a)), A(math.cos(a), up, math.sin(a)), L, rr, 1)
    tube(b, [(x - .2, 1.9, z - .45), (x - .32, 2.05, z - .80), (x - .36, 2.12, z - .95)], [.20, .17, .15], 'BARK', n=10); lathe(Sub(b, (x - .36, 2.12, z - .96), pitch=-80), (0, 0, 0), [(.15, 0), (.10, .015), (.001, .02)], 'TIMBER', '#8a6e4c', n=12)
    Lp = np.array(leaves); cen = Lp.mean(0); crown(b, Lp, cen, r, 52, ['#3c542d', '#486033', '#334b2c', '#55652f'], .165, .82); print('oak clumps', len(Lp)); return leaves
def crown(b, Lp, cen, r, per, cols, size, spread):
    """leaves in clumps at the twigs' ends, each clump lit as one mass"""
    order = r.permutation(len(Lp)); 
    for i in order:
        c = Lp[i] + r.normal(size=3) * .12; v = unit(c - cen) * .8 + A(0, .45, 0); n = int(per * 9); q = r.normal(size=(n, 3)); q /= np.linalg.norm(q, axis=1, keepdims=True); p = c + q * spread * (r.random((n, 1)) ** .45) * np.array([1, .62, 1]); a1 = r.normal(size=(n, 3)); a1 -= q * (a1 * q).sum(1, keepdims=True); a1 /= np.linalg.norm(a1, axis=1, keepdims=True); a2 = np.cross(q, a1); s = size * (.55 + .8 * r.random((n, 1))); p0, p1, h = p - a1 * s * .36, p + a1 * s * .36, (a2 * .85 + q * .2 - A(0, .25, 0)) * s; T = np.stack([np.stack([p0, p1, p1 + h], 1), np.stack([p0, p1 + h, p0 + h], 1)], 1).reshape(-1, 3, 3); u = np.tile(np.array([[(0, 0), (1, 0), (1, 1)], [(0, 0), (1, 1), (0, 1)]], float), (n, 1, 1)); vv = unit(v) * .5; col = cols[int(r.integers(len(cols)))]; pid = np.array([S.part('LEAF', 1, tuple(np.array(hexc(col)) * k), *vv) for k in (.72, .95, 1.2)]); S.tris(np.repeat(pid[r.integers(0, 3, n)], 2), b.W(T), u)
def yew(x, z, H, seed):
    """an old churchyard yew, the upright kind: many stems rising close together, their dark sprays all reaching up, the crown breaking
    into blunt tufts, red bark where a stem was lost, a bare worn ring of needles under it"""
    r = rng(seed); b = G; f = r.random(6) * 6; ns = 15; S0 = H * .20; tube(b, [(x, -.05, z), (x + .02, .55, z), (x + .05, 1.3, z)], [.30, .22, .16], 'BARK', n=12, seed=seed)
    for k in range(ns):
        a = k * 2.4 + r.random() * .4; q = math.sqrt((k + .4) / ns); rad = S0 * q; h = H * (1.0 - .34 * q ** 1.6) * (.90 + .16 * r.random()); bx, bz = x + .22 * q * math.cos(a), z + .22 * q * math.sin(a); tx, tz = x + rad * math.cos(a), z + rad * math.sin(a); m = 9; w0 = H * (.085 + .025 * r.random()); prof = []
        def warp(P, tx=tx, tz=tz, bx=bx, bz=bz, h=h, w0=w0, q0=r.random(4) * 6):
            t = np.clip(P[..., 1] / h, 0, 1); aa = np.arctan2(P[..., 2], P[..., 0]); k_ = 1 + .24 * np.sin(aa * 3 + t * 9 + q0[0]) + .16 * np.sin(aa * 7 - t * 17 + q0[1]) + .10 * np.sin(aa * 13 + t * 31 + q0[2]); mx = bx + (tx - bx) * np.clip(t * 1.6, 0, 1) - x; mz = bz + (tz - bz) * np.clip(t * 1.6, 0, 1) - z; return np.stack([P[..., 0] * k_ + mx, P[..., 1], P[..., 2] * k_ + mz], -1)
        y0 = .35 + .5 * r.random() * q; prof = [(.02, y0)] + [(w0 * (math.sin(PI * min(1, .16 + .80 * t)) ** .6), y0 + (h - y0) * t) for t in np.linspace(.03, .97, 26)] + [(.001, h)]; lathe(b, (x, 0, z), prof, 'YEW', n=26, line=2, seed=int(r.integers(999)), warp=warp)
        for t in np.linspace(.06, 1.0, 22):
            for e in range(4 if q > .5 else 2): v = a + (r.random() - .5) * 2.6 + e * 1.2; w_ = w0 * (math.sin(PI * min(1, .16 + .80 * t)) ** .6); c = (bx + (tx - bx) * min(1, t * 1.6) + 1.12 * w_ * math.cos(v), y0 + (h - y0) * t, bz + (tz - bz) * min(1, t * 1.6) + 1.12 * w_ * math.sin(v)); sprig(b, c, w0 * .62, 26, int(r.integers(99999)), out=A(math.cos(v), .35, math.sin(v)))
def sprig(b, c, r_, n, seed, cols=('#3f5539', '#4d6643', '#2f4230'), out=None):
    """upright sprays standing off the mass, lit as part of it"""
    r = rng(seed); p = np.array(c) + np.clip(r.normal(size=(n, 3)), -1.25, 1.25) * r_ * np.array([.50, .5, .50]); d = r.normal(size=(n, 3)) * .34 + A(0, 1, 0); d /= np.linalg.norm(d, axis=1, keepdims=True); s = np.cross(d, r.normal(size=(n, 3))); s /= np.linalg.norm(s, axis=1, keepdims=True); L = r_ * (.30 + .42 * r.random((n, 1))); a0, a1 = p - s * L * .20, p + s * L * .20; T = np.stack([np.stack([a0, a1, a1 + d * L], 1), np.stack([a0, a1 + d * L, a0 + d * L], 1)], 1).reshape(-1, 3, 3); u = np.tile(np.array([[(0, 0), (1, 0), (1, 1)], [(0, 0), (1, 1), (0, 1)]], float), (n, 1, 1)); o = A(0, .35, 0) if out is None else out * .5; pid = np.array([S.part('LEAF', 1, q, *o) for q in cols]); S.tris(np.repeat(pid[r.integers(0, 3, n)], 2), b.W(T), u)
def fartree(x, z, H, seed):
    """trees beyond the wall: a bare fork or two and masses of leaf against the sky"""
    r = rng(seed); tube(G, [(x, 0, z), (x + .2, H * .35, z), (x + .3 * r.normal(), H * .6, z)], [.35, .26, .14], 'BARK', n=8); Lp = []; n = 16
    for k in range(n): a = k * 2.4; q = math.sqrt((k + .5) / n); t = r.random(); R = H * .30 * q * (1.1 - .5 * t); c = A(x + R * math.cos(a), H * (.46 + .46 * t * (1.15 - .5 * q)), z + R * math.sin(a)); tube(G, [(x + .2, H * .38, z), (A(x, H * .5, z) + c) / 2, c], [.12, .07, .03], 'BARK', n=5, line=1); Lp.append(c)
    crown(G, np.array(Lp), np.array([x, H * .55, z]), r, 26, ['#2b3a2c', '#33442f', '#263326'], .40, H * .130)
def waycandles():
    """lights down the last of the way to the church door: fat candles on stubs of stone, each with a winter's wax round it"""
    pc = np.array(LAY['POND']); r = rng(9)
    z = 4.0
    while z < 15.5:
        for sd in (-1, 1):
            x = sd * (2.25 + .1 * math.sin(z * 3)); zz = z + .25 * math.sin(z * 5 + sd)
            if np.hypot(pc[:, 0] - x, pc[:, 1] - zz).min() < .75 or shapely.contains_xy(POND, x, zz): continue
            k = int(z * 10) + sd; u = Sub(G, (x, -.03, zz), yaw=k * 40); stone(u, .17, .15, .14, k + 60, '#8b8573'); lathe(G, (x, .11, zz), [(.085, 0), (.080, .012), (.06, .02), (.045, .05), (.001, .05)], 'WAX', n=14, line=2, seed=k); candle(G, (x + .01, .13, zz), .12 + .10 * r.random(), .034, .95, 3.6, k, kind=3)
            if r.random() < .5: candle(G, (x + .055, .12, zz + .03), .05 + .04 * r.random(), .022, .3, 1.6, k + 3, kind=3)
        z += 2.2
def straw(cx, cz, R, n, seed):
    r = rng(seed); T = []; pid = [S.part('STRAW', 0, seed=k) for k in range(3)]; ids = []
    for i in range(n): a = r.random() * 6.28; q = R * math.sqrt(r.random()); x, z = cx + q * math.cos(a), cz + q * math.sin(a); t = r.random() * 3.14; L = .05 + .09 * r.random(); d = A(math.cos(t), 0, math.sin(t)) * L; w = A(-math.sin(t), 0, math.cos(t)) * .004; p = A(x, .008 + .01 * r.random(), z); T += [(p - d - w, p + d - w, p + d + w), (p - d - w, p + d + w, p - d + w)]; ids += [pid[i % 3]] * 2
    S.tris(np.array(ids), T, [[(-1, 0), (1, 0), (1, .1)], [(-1, 0), (1, .1), (-1, .1)]] * n)
def bat(c, span, yaw, flap):
    q = Sub(G, c, yaw=yaw, roll=8 * flap); pid = S.part('DARK', 0, '#0b0c14'); w = span / 2
    for s in (-1, 1): p = [(0, .02, .03), (s * w * .42, .16 * flap * span + .05, .02), (s * w, .05 * flap * span, .0), (s * w * .72, .02 * flap, -.10 * span), (s * w * .42, .04 * flap, -.06 * span), (s * w * .20, 0, -.13 * span), (0, 0, -.06 * span)]; q.add(pid, [[p[0], p[i], p[i + 1]] for i in range(1, 6)], None, L=None)
    lathe(Sub(q, (0, 0, 0), pitch=90), (0, -.08, 0), [(.001, 0), (.035, .04), (.03, .12), (.001, .17)], 'DARK', '#0b0c14', n=7, line=0)
def brazier(x, z, seed=1):
    """a fire-basket for whoever keeps the gate: three legs, hoops, coals"""
    [tube(G, [(x + .30 * math.cos(a), 0, z + .30 * math.sin(a)), (x + .20 * math.cos(a), .55, z + .20 * math.sin(a)), (x + .27 * math.cos(a), .98, z + .27 * math.sin(a))], .017, 'IRON', n=6) for a in np.arange(.4, 6.6, 6.2832 / 6)]; [tube(G, [(x + r * math.cos(t), y, z + r * math.sin(t)) for t in np.linspace(0, 6.283, 22)], .014, 'IRON', n=5, caps=False) for y, r in ((.58, .205), (.78, .235), (.97, .272))]
    S.house = 100; fire(G, (x, .72, z), .21, seed, .48, 11); S.house = 0; S.lamp((x, 1.15, z), '#ff9440', 7.5, 2.0, 1, .32)
def graves():
    """the abbey's own dead, in the wet grass between the church and the sacristy"""
    r = rng(31)
    for i, (a, d, k) in enumerate(((21.6, 21.2, 0), (23.6, 22.4, 1), (21.9, 24.0, 1), (24.4, 24.8, 0), (22.8, 26.4, 2), (25.4, 27.0, 1))):
        x, z = polar(a, d); q = Sub(G, (x, -.04, z), yaw=a + 14 * r.normal(), pitch=7 * r.normal(), roll=8 * r.normal()); hh = .75 + .35 * r.random()
        if k == 0: pl = Plane(q, (0, 0, 0), (1, 0, 0), (0, 0, -1)); w = .24 + .05 * r.random(); pl.slab(S.part('STATUE', 3, '#7b7a74', seed=i), [(-w, 0), (w, 0), (w, hh * .7), (w * .7, hh * .92), (0, hh), (-w * .7, hh * .92), (-w, hh * .7)], -.10, .0)
        elif k == 1: beam(q, (0, 0, 0), (.02, hh, 0), .09, .07, '#5e5040', up=(0, 0, 1)); beam(q, (-.26, hh * .68, -.05), (.26, hh * .72, -.05), .08, .05, '#5e5040')
        else: lathe(q, (0, 0, 0), [(.22, 0), (.20, .1), (.12, .15), (.10, hh)], 'DRESSED', '#7b7a74', n=12); lathe(q, (0, hh, 0), [(.10, 0), (.17, .06), (.17, .12), (.001, .2)], 'DRESSED', '#7b7a74', n=12)
        [weed(G, (x + .3 * r.normal(), 0, z + .3 * r.normal()), i * 7 + j, .4) for j in range(4)]
    x, z = polar(21.6, 20.9); candle(G, (x + .1, 0, z), .09, .03, .5, 2.4, 4)
def skeps():
    """straw hives on a plank out of the wind"""
    for i, (a, d) in enumerate(((123.4, 20.6), (125.4, 20.9), (127.4, 21.3))):
        x, z = polar(a, d); [box(G, None, (x + s * .22 - .06, 0, z - .12), (x + s * .22 + .06, .42, z + .12), '#857d6a', ch=.03) for s in (-1, 1)]; box(G, None, (x - .42, .42, z - .30), (x + .42, .48, z + .30), OAK2, 'TIMBER')
        for k in range(8): t = k / 8; rr = .30 * math.sqrt(max(.04, 1 - (t * .97) ** 2.4)); tube(G, [(x + rr * math.cos(q), .52 + k * .062, z + rr * math.sin(q)) for q in np.linspace(0, 6.283, 20)], .036, 'STRAW', line=2, n=7, caps=False, seed=i * 9 + k)
        lathe(G, (x, .50, z), [(.29, 0), (.28, .2), (.18, .42), (.001, .50)], 'STRAW', n=14, line=1)
H_ = {'church': church, 'scriptorium': scriptorium, 'sacristy': sacristy, 'chapter': chapter, 'guesthouse': guesthouse, 'infirmarium': infirmarium, 'smithy': smithy, 'almonry': almonry, 'cellarium': cellarium}
def main(out, only=()):
    for w in LAY['WAYS']: S.ways.append((w['w'], 1, w['pts']))
    S.polys += [LAY['GREEN'], LAY['POND']]; anch = {}; info = {}
    for k, az, r, yaw in LAY['RING']:
        if only and k not in only: continue
        b, top, door = H_[k](az, r, yaw); anch[k] = [float(v) for v in b.O + A(0, top, 0)]
        if k == 'church': info['saints'] = [[float(q) for q in b.W(A(-3.6 + i * 1.2, 6.38 + 1.44, -.05))] for i in range(7)]
    if not only or 'gate' in only: b, top, _ = gate(LAY['GATE'], LAY['WR'] - 1.6); anch['gate'] = [float(v) for v in b.O + A(0, top, 0)]
    S.house = 0; ground()
    if not only or 'ground' in only:
        flags(LAY['MAIN'], 1.6, 77); [flags(sp['pts'][-5:], .8, 91 + i) for i, sp in enumerate(LAY['SPURS'])]; grass(); waycandles()
        for k, az, r, yaw in LAY['RING']:
            if k in ('almonry', 'cellarium', 'smithy', 'guesthouse'): b = Frame(az, r, yaw); p = b.W(A(-1, 0, -2.4), False); straw(p[0], p[2], 2.6, 420 if k != 'smithy' else 120, 5); p = b.W(A(2, 0, -2.4), False); straw(p[0], p[2], 2.2, 220, 6)
    if not only or 'wall' in only:
        V_ = [polar(a, r) for a, r in LAY['wallPts']]; gp = polar(LAY['GATE'], LAY['WR']); WT = LAY['WT']; mats = ['GREY', 'RUBBLE', 'GRANITE', 'GREY', 'RUBBLE']
        for i in range(len(V_)):
            a, c = np.array(V_[i]), np.array(V_[(i + 1) % len(V_)]); L = np.linalg.norm(c - a); t = (c - a) / L; ext = WT * .9; s0 = (np.array(gp) - a) @ t; off = abs((gp[0] - a[0]) * -t[1] + (gp[1] - a[1]) * t[0])
            if np.hypot(*(np.array(gp) - a)) < 1: wallrun(a + t * 6.4, c + t * ext, 900 + i * 2, mats[(900 + i * 2) % 5])   # (the gate stands on this corner)
            elif np.hypot(*(np.array(gp) - c)) < 1: wallrun(a - t * ext, c - t * 6.4, 900 + i * 2, mats[(900 + i * 2) % 5])
            elif 0 < s0 < L and off < 2: h = LAY['GATE_W'] / 2 - .4; wallrun(a - t * ext, a + t * (s0 - h), 900 + i * 2, mats[(900 + i * 2) % 5]); wallrun(a + t * (s0 + h), c + t * ext, 901 + i * 2, mats[(901 + i * 2) % 5])
            else: wallrun(a - t * ext, c + t * ext, 900 + i * 2, mats[(900 + i * 2) % 5])
        for i, (a, r) in enumerate(LAY['wallPts']):
            if abs(((a - LAY['GATE'] + 540) % 360) - 180) >= 14: wtower(a, r + .7, 700 + i)
        S.house = 0; r_ = rng(4242)
        for k in range(34): a = 11 + k * 10.6 + r_.random() * 6; rr = 40 + 18 * r_.random(); (fartree(*polar(a, rr), 9 + 5 * r_.random(), k) if abs(a - 180) > 9 else None)
    if not only or 'trees' in only:
        S.house = 0; a, r, _ = LY['trees'][0]; oak(G, *polar(a, r)); a, r, _ = LY['trees'][1]; fartree(*polar(a, r), 10, 99)
        for i, (a, r) in enumerate(LY['yews']): yew(*polar(a, r), [4.6, 5.2, 4.3, 5.0, 4.4][i % 5], 500 + i)
    if not only or 'things' in only:
        cart(*LY['cart']); well(*LY['well']); memorial(*LY['memorial']); S.house = 0; graves(); skeps(); brazier(3.55, -23.6, 3); r_ = rng(31)
        for i, (a, d, y) in enumerate(((-31, 24, 14.5), (-34, 30, 16.2), (-22, 26, 19.5), (52, 30, 11.5), (-63, 27, 12.4), (171, 34, 13.6), (12, 34, 22.5))): x, z = polar(a, d); bat((x, y, z), .62, 360 * r_.random(), .4 + .6 * r_.random() * (1 if i % 2 else -1))
    for p, s_, n, h, w, k in SMOKE: S.stains.append((*map(float, p), k * .62, h, 1, 0, 0, 0, 1.0 if w else 0.0, 9))
    WARM.append([3.55, 1.2, -23.6, 5.0, .6]); json.dump({'anchors': anch, 'warm': WARM, 'lamps': S.lamps, 'smoke': [[*map(float, p), s, n, h, bool(w), k] for p, s, n, h, w, k in SMOKE], **info}, open(out + '.json', 'w')); print(S.save(out), 'triangles', len(S.parts), 'parts', len(S.lamps), 'lamps')
if __name__ == '__main__': main(sys.argv[1], sys.argv[2:])
