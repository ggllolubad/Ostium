"""Building the yard in metres: solids, walls with real openings, slates laid one by one, beams, turned and modelled things.
X east, Y up, Z north, the player's eye at (0, 2.4, 0). A Frame is a house's own axes: x to its right, y up, z back into it,
its front at z = 0. Everything is put down through the frame, which also lets it settle: no edge in it is ruled."""
import numpy as np, struct, math
from shapely.geometry import Polygon
import shapely
import mapbox_earcut as earcut
MATS = "ASHLAR SAND RED FLINT RUBBLE GRANITE GREY DRESSED PLASTER WHITE TIMBER PLANK SLATE TILE IRON GOLD CLOTH GLASS EMIT GROUND FLAG BLADE LEAF BARK WATER WICKER SACK TEX WAX MOSS FUR FEATHER LEAD PAINT ROSE FAR DARK STRAW PARCH STATUE EMBER FLAME YEW FOOD CLOCK".split()
M = {k: i for i, k in enumerate(MATS)}
def hexc(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) / 255 for i in (0, 2, 4))
def rng(s): return np.random.default_rng(int(s) & 0x7fffffff)
A = lambda *p: np.array(p, float)
def unit(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)

class Scene:
    def __init__(s): s.P = []; s.UV = []; s.pid = []; s.N = []; s.parts = []; s.lamps = []; s.stains = []; s.tex = []; s.nseed = 1; s.ways = []; s.polys = []; s.house = 0; s.anch = {}
    def part(s, mat, line=3, col=(1, 1, 1), p0=0, p1=0, p2=0, seed=None, house=None):
        if isinstance(col, str): col = hexc(col)
        s.nseed += 1; s.parts.append((M[mat], s.house if house is None else house, line, float(seed if seed is not None else (s.nseed * 7919) % 99991), p0, p1, p2, *col)); return len(s.parts) - 1
    def tris(s, pid, P, UV=None, N=None):
        P = np.asarray(P, np.float32).reshape(-1, 3, 3); n = len(P)
        if n == 0: return
        s.P.append(P); s.UV.append(np.zeros((n, 3, 2), np.float32) if UV is None else np.asarray(UV, np.float32).reshape(n, 3, 2))
        s.pid.append(np.full(n, pid, np.int32) if np.isscalar(pid) else np.asarray(pid, np.int32)); s.N.append(None if N is None else np.asarray(N, np.float32).reshape(n, 3, 3))
    def lamp(s, p, col='#ffb464', reach=5, k=1.2, kind=0, pad=0.06): s.lamps.append((*p, *(hexc(col) if isinstance(col, str) else col), reach, k, kind, pad))
    def stain(s, p, r, col, k, mode=0): s.stains.append((*p, *r, *(hexc(col) if isinstance(col, str) else col), k, mode))
    def save(s, fn):
        P = np.concatenate(s.P); UV = np.concatenate(s.UV); pid = np.concatenate(s.pid); nn = []; idx = []; c = 0
        for N, p in zip(s.N, s.P):
            if N is None: idx.append(np.full(len(p), -1, np.int32))
            else: idx.append(c + np.arange(len(p), dtype=np.int32) * 3); nn.append(N.reshape(-1, 3)); c += len(p) * 3
        idx = np.concatenate(idx); nn = np.concatenate(nn) if nn else np.zeros((0, 3), np.float32)
        with open(fn, 'wb') as f:
            f.write(struct.pack('10i', len(P), len(s.parts), len(nn), len(s.lamps), len(s.stains), len(s.tex), len(s.ways), len(s.polys), 0, 0))
            f.write(P.astype('f4').tobytes()); f.write(UV.astype('f4').tobytes()); f.write(pid.astype('i4').tobytes()); f.write(idx.astype('i4').tobytes())
            f.write(b''.join(struct.pack('3i7f', *q) for q in s.parts)); f.write(nn.astype('f4').tobytes())
            f.write(b''.join(struct.pack('8fif', *q) for q in s.lamps)); f.write(b''.join(struct.pack('10fi', *q) for q in s.stains))
            for t in s.tex: f.write(struct.pack('2i', t.shape[1], t.shape[0])); f.write(t.astype('u1').tobytes())
            for w, k, pts in s.ways: f.write(struct.pack('fii', w, k, len(pts))); f.write(np.asarray(pts, 'f4').tobytes())
            for pts in s.polys: f.write(struct.pack('i', len(pts))); f.write(np.asarray(pts, 'f4').tobytes())
        return len(P)
S = Scene()

def subdivide(P, UV, L):
    """split long edges so that a wall can settle; an edge is split by its own length alone, so the pieces on both sides of it still meet"""
    for _ in range(9):
        e = np.stack([np.linalg.norm(P[:, 1] - P[:, 0], axis=1), np.linalg.norm(P[:, 2] - P[:, 1], axis=1), np.linalg.norm(P[:, 0] - P[:, 2], axis=1)], 1); m = np.round(e, 5) > L; n = m.sum(1)
        if not n.any(): break
        oP, oU = [P[n == 0]], [UV[n == 0]]
        for k in (1, 2, 3):
            q = n == k
            if not q.any(): continue
            p, u, mm = P[q], UV[q], m[q]; r = np.arange(len(p)); s = mm.argmax(1) if k == 1 else ((~mm).argmax(1) + 1) % 3 if k == 2 else np.zeros(len(p), int)   # turn it so its split edges come first
            f = lambda X, i: X[r, (s + i) % 3]; a, b, c, ua, ub, uc = f(p, 0), f(p, 1), f(p, 2), f(u, 0), f(u, 1), f(u, 2); ab, bc, ca, uab, ubc, uca = (a + b) / 2, (b + c) / 2, (c + a) / 2, (ua + ub) / 2, (ub + uc) / 2, (uc + ua) / 2
            T = {1: ((a, ab, c), (ab, b, c)), 2: ((ab, b, bc), (a, ab, bc), (a, bc, c)), 3: ((a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca))}[k]; V = {1: ((ua, uab, uc), (uab, ub, uc)), 2: ((uab, ub, ubc), (ua, uab, ubc), (ua, ubc, uc)), 3: ((ua, uab, uca), (uab, ub, ubc), (uca, ubc, uc), (uab, ubc, uca))}[k]
            oP += [np.stack(t, 1) for t in T]; oU += [np.stack(t, 1) for t in V]
        P, UV = np.concatenate(oP), np.concatenate(oU)
    return P, UV

def wobble(p, amp, seed):
    """a slow wander in all three directions"""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; s = seed * 1.7
    d = np.stack([np.sin(y * 1.1 + z * .7 + s) + .6 * np.sin(y * 2.7 + x * 1.3 + s * 2) + .3 * np.sin(z * 4.1 + y * 5.3 + s), np.sin(x * .9 + z * .8 + s * 3) + .6 * np.sin(x * 2.3 + z * 1.9 + s) + .35 * np.sin(x * 5.7 + s * 5), np.sin(x * 1.2 + y * .8 + s * 4) + .5 * np.sin(x * 2.9 + y * 2.2 + s)], -1)
    return p + d * amp * np.array([.55, .6, .4])

class Frame:
    def __init__(s, az, r, yaw=0, seed=1, house=0, amp=.022):
        a = math.radians(az); f = a + math.radians(yaw); s.O = A(r * math.sin(a), 0, r * math.cos(a)); s.R = A(math.cos(f), 0, -math.sin(f)); s.B = A(math.sin(f), 0, math.cos(f)); s.seed = seed; s.house = house; s.amp = amp; s.bend = None; s.az = az; s.r = r
    def W(s, p, warp=True):
        p = np.asarray(p, float)
        if warp:
            y0 = p[..., 1:2]; q = wobble(p, s.amp, s.seed); k = np.clip(y0 / .8, .25, 1); p = p + (q - p) * k
            if s.bend is not None: p = s.bend(p)
        return s.O + p[..., 0:1] * s.R + p[..., 1:2] * A(0, 1, 0) + p[..., 2:3] * s.B
    def D(s, v): v = np.asarray(v, float); return v[..., 0:1] * s.R + v[..., 1:2] * A(0, 1, 0) + v[..., 2:3] * s.B
    def add(s, pid, P, UV=None, N=None, L=.45, warp=True):
        P = np.asarray(P, float).reshape(-1, 3, 3)
        if len(P) == 0: return
        UV = np.zeros((len(P), 3, 2)) if UV is None else np.asarray(UV, float).reshape(-1, 3, 2)
        if N is None and L: P, UV = subdivide(P, UV, L)
        S.tris(pid, s.W(P, warp), UV, None if N is None else s.D(N))
    def lamp(s, p, *a, **k): S.lamp(s.W(A(*p)), *a, **k)
    def stain(s, p, r, col, k): S.stain(s.W(A(*p)), r, col, k)
class Sub:
    """a thing's own axes inside a frame: put at p, turned by yaw (deg), tipped by pitch (forward) and roll"""
    def __init__(s, b, p, yaw=0, pitch=0, roll=0, sc=1.0):
        s.b = b; s.p = A(*p); c, n = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); Ry = np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]]); c, n = math.cos(math.radians(pitch)), math.sin(math.radians(pitch)); Rx = np.array([[1, 0, 0], [0, c, -n], [0, n, c]]); c, n = math.cos(math.radians(roll)), math.sin(math.radians(roll)); Rz = np.array([[c, -n, 0], [n, c, 0], [0, 0, 1]]); s.R = Ry @ Rx @ Rz * sc; s.sc = sc; s.seed = b.seed
    def T(s, p): return np.asarray(p, float) @ s.R.T + s.p
    def W(s, p, warp=True): return s.b.W(s.T(p), warp)
    def D(s, v): return s.b.D(np.asarray(v, float) @ s.R.T / s.sc)
    def add(s, pid, P, UV=None, N=None, L=.45, warp=True):
        P = np.asarray(P, float).reshape(-1, 3, 3); s.b.add(pid, s.T(P), UV, None if N is None else (np.asarray(N, float) @ s.R.T / s.sc), L, warp)
    def lamp(s, p, *a, **k): S.lamp(s.W(A(*p)), *a, **k)

# ---- flat pieces
def quad(b, pid, p0, p1, p2, p3, uv=None, L=.45):
    p0, p1, p2, p3 = map(lambda q: np.asarray(q, float), (p0, p1, p2, p3))
    if uv is None: w, h = np.linalg.norm(p1 - p0), np.linalg.norm(p3 - p0); uv = [(0, 0), (w, 0), (w, h), (0, h)]
    b.add(pid, [[p0, p1, p2], [p0, p2, p3]], [[uv[0], uv[1], uv[2]], [uv[0], uv[2], uv[3]]], L=L)
def tri2(poly):
    """a flat shape with holes, cut into triangles"""
    v = []; ends = []
    for r in [poly.exterior, *poly.interiors]: c = np.array(r.coords)[:-1]; v.append(c); ends.append(sum(map(len, v)))
    v = np.concatenate(v); t = earcut.triangulate_float64(v, np.array(ends, np.uint32)).reshape(-1, 3); return v[t]
def flat(b, pid, poly, o, eu, ev, L=.45):
    if not isinstance(poly, (Polygon, shapely.MultiPolygon)): poly = Polygon(poly)
    if not poly.is_valid: poly = poly.buffer(0)
    for g in getattr(poly, 'geoms', [poly]):
        if g.area < 1e-6: continue
        t = tri2(g); b.add(pid, np.asarray(o, float) + t[..., 0:1] * np.asarray(eu, float) + t[..., 1:2] * np.asarray(ev, float), t, L=L)
def outline(u, v0, w, h, shape='rect', n=12):
    if shape == 'rect': return [(u - w / 2, v0), (u + w / 2, v0), (u + w / 2, v0 + h), (u - w / 2, v0 + h)]
    if shape == 'circle': return [(u + math.cos(a) * w / 2, v0 + h / 2 + math.sin(a) * h / 2) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)]
    if shape == 'round': vs = v0 + h - w / 2; return [(u - w / 2, v0), (u + w / 2, v0)] + [(u + math.cos(a) * w / 2, vs + math.sin(a) * w / 2) for a in np.linspace(0, math.pi, n * 2 + 1)]
    # pointed: two arcs struck from the far springing (an equilateral arch when h allows)
    R = w * (.95 if shape == 'pointed' else .75); vs = v0 + h - math.sqrt(R * R - (R - w / 2) ** 2); a1 = math.acos((R - w / 2) / R); r = [(u + w / 2 - R + R * math.cos(a), vs + R * math.sin(a)) for a in np.linspace(0, a1, n)]
    return [(u - w / 2, v0), (u + w / 2, v0)] + r + [(2 * u - x, y) for x, y in r[::-1][1:]]
class Plane:
    """a wall's face: u along it, v up, n out of it"""
    def __init__(s, b, o, eu, n=None): s.b = b; s.o = A(*o); s.eu = unit(eu); s.ev = A(0, 1, 0); s.n = unit(n if n is not None else np.cross(s.eu, s.ev) * 1.0); 
    def P(s, u, v, off=0): return s.o + s.eu * u + s.ev * v + s.n * off
    def wall(s, mat, poly, holes=(), depth=.42, reveal=None, line=3, p1=.55, top=None, seed=None, p2=0, col=(1, 1, 1), **k):
        g = Polygon(poly); top = top if top is not None else max(p[1] for p in poly)
        for h in holes: g = g.difference(Polygon(h))
        sd = seed if seed is not None else int(S.nseed * 37 % 9973); pid = S.part(mat, line, col, top, p1, p2, seed=sd); flat(s.b, pid, g, s.o, s.eu, s.ev)
        for h in holes: s.reveal(h, depth, reveal or (mat if mat not in ('PLASTER', 'WHITE') else mat), sd, top)
        return pid
    def reveal(s, h, depth, mat, sd, top=0):
        pid = S.part(mat, 2, (.92, .92, .92), top, .2, 0, seed=sd + 5); L = 0; n = len(h)
        for i in range(n):
            a, c = h[i], h[(i + 1) % n]; l = math.hypot(c[0] - a[0], c[1] - a[1])
            if a[1] < .02 and c[1] < .02: continue
            quad(s.b, pid, s.P(*a), s.P(*c), s.P(*c, -depth), s.P(*a, -depth), [(L, 0), (L + l, 0), (L + l, depth), (L, depth)]); L += l
    def slab(s, pid, poly, off0, off1, uvrot=False):   # a flat thing with thickness standing on the wall: face and edges
        q = [(a, c) for a, c in (poly.exterior.coords[:-1] if isinstance(poly, Polygon) else poly)]; flat(s.b, pid, poly, s.o + s.n * off1, s.eu, s.ev); n = len(q)
        for i in range(n): a, c = q[i], q[(i + 1) % n]; quad(s.b, pid, s.P(*a, off0), s.P(*c, off0), s.P(*c, off1), s.P(*a, off1), [a, c, (c[0], c[1] + off1 - off0), (a[0], a[1] + off1 - off0)])
    def block(s, u0, u1, v0, v1, off0, off1, col, mat='DRESSED', line=2, ch=.014, jit=.012, seed=None, p1=.3, p0=0, p2=0):
        r = rng(seed if seed is not None else S.nseed * 13 + 5); j = (r.random(6) - .5) * jit; o = s.o; box(s.b, None, (u0 + j[0], v0 + j[1], off0), (u1 + j[2], v1 + j[3], off1 + j[4]), col=col, mat=mat, line=line, ch=ch, axes=(s.eu, s.ev, s.n), org=o, p1=p1, p0=p0, p2=p2)

_CH = None
def box(b, pid, lo, hi, col=(1, 1, 1), mat='DRESSED', line=3, ch=.012, axes=None, org=None, L=.45, grain=None, p0=0, p1=0, p2=0, jit=0, seed=None):
    """a block with its arrises taken off; grain: axis (0,1,2) the wood runs along"""
    lo = np.array(lo, float); hi = np.array(hi, float)
    lo, hi = np.minimum(lo, hi), np.maximum(lo, hi); d = hi - lo; c = min(ch, d.min() * .3)
    if pid is None: pid = S.part(mat, line, col, p0, p1, p2, seed=seed)
    if grain is None: grain = int(np.argmax(d))
    ex, ey, ez = (np.eye(3) if axes is None else np.array(axes)); o = np.zeros(3) if org is None else np.asarray(org, float); T = []; U = []
    cor = {}
    for sx in (0, 1):
        for sy in (0, 1):
            for sz in (0, 1):
                k = (sx, sy, sz); base = np.where(np.array(k) == 1, hi, lo); s_ = np.where(np.array(k) == 1, -1., 1.) * c
                for ax in range(3): q = base + s_; q[ax] = base[ax]; cor[k, ax] = q
    def uv(p, ax):
        oth = [a for a in range(3) if a != ax]
        if grain in oth: g = grain; w = [a for a in oth if a != g][0]
        else: g, w = oth
        return (p[g], p[w] - (lo[w] + hi[w]) / 2)
    def tri(a, bb, cc, ax): T.append((a, bb, cc)); U.append((uv(a, ax), uv(bb, ax), uv(cc, ax)))
    def quad_(q, ax): tri(q[0], q[1], q[2], ax); tri(q[0], q[2], q[3], ax)
    for ax in range(3):
        i, j = [a for a in range(3) if a != ax]
        for sd in (0, 1):
            q = []
            for (x, y) in ((0, 0), (1, 0), (1, 1), (0, 1)): k = [0, 0, 0]; k[ax] = sd; k[i] = x; k[j] = y; q.append(cor[tuple(k), ax])
            quad_(q, ax)
    if c > 1e-5:
        for ax in range(3):   # the twelve chamfers, along ax
            i, j = [a for a in range(3) if a != ax]
            for x in (0, 1):
                for y in (0, 1): k0 = [0, 0, 0]; k0[i] = x; k0[j] = y; k1 = list(k0); k1[ax] = 1; k0, k1 = tuple(k0), tuple(k1); quad_([cor[k0, i], cor[k1, i], cor[k1, j], cor[k0, j]], i)
        for k in [(x, y, z) for x in (0, 1) for y in (0, 1) for z in (0, 1)]: tri(cor[k, 0], cor[k, 1], cor[k, 2], 0)
    T = np.array(T); T = o + T[..., 0:1] * ex + T[..., 1:2] * ey + T[..., 2:3] * ez; b.add(pid, T, np.array(U), L=L); return pid

def beam(b, p0, p1, w, h, col='#4a3626', up=(0, 1, 0), mat='TIMBER', line=3, bow=.012, seed=None, ch=.012, pid=None, n=None):
    """hewn oak from p0 to p1: w across, h along `up`, a little out of true along its length"""
    p0 = A(*p0); p1 = A(*p1); L = np.linalg.norm(p1 - p0); d = (p1 - p0) / L; up = np.asarray(up, float); sd = np.cross(d, up)
    if np.linalg.norm(sd) < 1e-3: up = A(0, 0, 1); sd = np.cross(d, up)
    sd = unit(sd); up = np.cross(sd, d); n = n or max(1, int(math.ceil(L / .35))); r = rng(seed or S.nseed * 31 + 7); pid = S.part(mat, line, col, seed=int(r.integers(9999))) if pid is None else pid; f = r.random(6) * 6.3; T = []; U = []
    c = min(ch, w * .25, h * .25); prof = [(-w / 2 + c, -h / 2), (w / 2 - c, -h / 2), (w / 2, -h / 2 + c), (w / 2, h / 2 - c), (w / 2 - c, h / 2), (-w / 2 + c, h / 2), (-w / 2, h / 2 - c), (-w / 2, -h / 2 + c)]; V = [-w / 2, w / 2, w / 2 + c, w / 2 + h, w / 2 + h + c, w * 1.5 + h, w * 1.5 + h + c, w * 1.5 + 2 * h, w * 1.5 + 2 * h + c]; rings = []
    for i in range(n + 1):
        t = i / n; x = t * L; o = p0 + d * x + sd * bow * (math.sin(x * 1.3 + f[0]) + .5 * math.sin(x * 3.7 + f[1])) + up * bow * (math.sin(x * 1.1 + f[2]) + .5 * math.sin(x * 3.1 + f[3])); k = 1 + .05 * math.sin(x * 2.3 + f[4]); rings.append([o + sd * a * k + up * e * k for a, e in prof])
    for i in range(n):
        for j in range(8): a, e = rings[i][j], rings[i][(j + 1) % 8]; g, h_ = rings[i + 1][(j + 1) % 8], rings[i + 1][j]; u0, u1 = i / n * L, (i + 1) / n * L; v0, v1 = V[j], V[j + 1]; v0 = ((v0 + .2) % .4) - .2; v1 = v0 + (V[j + 1] - V[j]); T += [(a, e, g), (a, g, h_)]; U += [((u0, v0), (u0, v1), (u1, v1)), ((u0, v0), (u1, v1), (u1, v0))]
    for R, s_ in ((rings[0], 1), (rings[-1], -1)):
        for j in range(1, 7): T.append((R[0], R[j], R[j + 1])); U.append(((0, prof[0][0]), (prof[j][1] * .3, prof[j][0]), (prof[j + 1][1] * .3, prof[j + 1][0])))
    b.add(pid, T, U, L=None); return pid

def tube(b, pts, rad, mat='IRON', col=(1, 1, 1), line=2, n=8, pid=None, seed=None, caps=True, p0=0, p1=0, p2=0):
    """a round thing along a path, its thickness given at each point"""
    pts = np.array(pts, float); m = len(pts); rad = np.full(m, rad, float) if np.isscalar(rad) else np.asarray(rad, float); pid = S.part(mat, line, col, p0, p1, p2, seed=seed) if pid is None else pid
    t = np.gradient(pts, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; ref = A(0, 1, 0) if abs(t[0][1]) < .9 else A(1, 0, 0); P = []; Ns = []; s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); u = unit(np.cross(t[0], ref))
    for i in range(m): u = unit(u - t[i] * np.dot(u, t[i])); w = np.cross(t[i], u); a = np.linspace(0, 2 * math.pi, n + 1); N = np.cos(a)[:, None] * u + np.sin(a)[:, None] * w; P.append(pts[i] + N * rad[i]); Ns.append(N)
    P = np.array(P); Ns = np.array(Ns); T = []; U = []; NN = []; cir = 2 * math.pi * max(rad.max(), .01)
    i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); i = i.ravel(); j = j.ravel(); q = lambda X: np.concatenate([np.stack([X[i, j], X[i, j + 1], X[i + 1, j + 1]], 1), np.stack([X[i, j], X[i + 1, j + 1], X[i + 1, j]], 1)]); UU = np.stack([np.broadcast_to(np.arange(n + 1) / n * cir, (m, n + 1)), np.broadcast_to(s_[:, None], (m, n + 1))], -1) if mat in ('BARK', 'STATUE', 'WAX') else np.stack([np.broadcast_to(s_[:, None], (m, n + 1)), np.broadcast_to(np.arange(n + 1) / n * cir, (m, n + 1))], -1)
    b.add(pid, q(P), q(UU), q(Ns), L=None)
    if caps:
        for k, sg in ((0, -1), (-1, 1)):
            c = pts[k]; R = P[k]; b.add(pid, [[c, R[a_], R[a_ + 1]] for a_ in range(n)], [[(0, 0), tuple((R[a_] - c)[:2]), tuple((R[a_ + 1] - c)[:2])] for a_ in range(n)], L=None)
    return pid
def lathe(b, c, prof, mat, col=(1, 1, 1), n=20, line=3, seed=None, p0=0, p1=0, p2=0, warp=None, pid=None, smooth=True, uk=1.0):
    """turned about the upright through c; prof = [(radius, height)...]; warp(P) may push the skin about"""
    c = A(*c); pid = S.part(mat, line, col, p0, p1, p2, seed=seed) if pid is None else pid; pr = np.array(prof, float); m = len(pr); a = np.linspace(0, 2 * math.pi, n + 1); P = np.zeros((m, n + 1, 3)); P[..., 0] = pr[:, 0:1] * np.cos(a); P[..., 2] = pr[:, 0:1] * np.sin(a); P[..., 1] = pr[:, 1:2]
    if warp: P = warp(P)
    P = P + c; s_ = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]); rm = pr[:, 0].max(); UU = np.stack([np.broadcast_to(a * rm * uk, (m, n + 1)), np.broadcast_to(s_[:, None], (m, n + 1))], -1)
    du = np.zeros_like(P); du[:, 1:-1] = P[:, 2:] - P[:, :-2]; du[:, 0] = du[:, -1] = P[:, 1] - P[:, -2]; dv = np.gradient(P, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
    i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); i = i.ravel(); j = j.ravel(); q = lambda X: np.concatenate([np.stack([X[i, j], X[i, j + 1], X[i + 1, j + 1]], 1), np.stack([X[i, j], X[i + 1, j + 1], X[i + 1, j]], 1)])
    b.add(pid, q(P), q(UU), q(N) if smooth else None, L=None); return pid
def cyl(b, c, r, y0, y1, mat, n=20, r1=None, cap=None, **k):
    r1 = r if r1 is None else r1; h = y1 - y0; e = min(.012, h * .2, r * .2); pid = lathe(b, (c[0], y0, c[1]), [(r, 0), (r1, h - e), (r1 - e, h)], mat, n=n, **k); a = np.linspace(0, 2 * math.pi, n + 1); R = r1 - e; q = S.part(*cap) if isinstance(cap, tuple) else pid
    b.add(q, [[(c[0], y1, c[1]), (c[0] + R * math.cos(a[i]), y1, c[1] + R * math.sin(a[i])), (c[0] + R * math.cos(a[i + 1]), y1, c[1] + R * math.sin(a[i + 1]))] for i in range(n)], [[(0, 0), (R * math.cos(a[i]), R * math.sin(a[i])), (R * math.cos(a[i + 1]), R * math.sin(a[i + 1]))] for i in range(n)], L=None); return pid

# ---- modelled things: a solid given by its distance field, skinned
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def cap3(p, a, b, ra, rb):
    a = np.asarray(a, float); b = np.asarray(b, float); d = b - a; t = np.clip(((p - a) @ d) / (d @ d + 1e-12), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def ell(p, c, r): r = np.asarray(r, float); q = (p - np.asarray(c, float)) / r; k = np.linalg.norm(q, axis=-1); return (k - 1) * r.min() * np.where(k > 1, 1.0, 1.0) * (1 + 0 * k)
def sdf(b, fn, lo, hi, res, mat, col=(1, 1, 1), line=3, seed=None, p0=0, p1=0, p2=0, uv=None):
    from skimage.measure import marching_cubes
    lo = A(*lo); hi = A(*hi); n = np.maximum(4, np.ceil((hi - lo) / res).astype(int)); g = np.stack(np.meshgrid(*[np.linspace(lo[i], hi[i], n[i]) for i in range(3)], indexing='ij'), -1); F = fn(g)
    V, T, N, _ = marching_cubes(F.astype(np.float32), 0, spacing=tuple((hi - lo) / (n - 1))); V = V + lo; pid = S.part(mat, line, col, p0, p1, p2, seed=seed); e = res * .6; G = np.stack([fn(V + d) - fn(V - d) for d in np.eye(3) * e], -1); G /= np.linalg.norm(G, axis=1, keepdims=True) + 1e-9
    UV = np.stack([V[:, 0] + V[:, 2], V[:, 1]], 1) if uv is None else uv(V); b.add(pid, V[T], UV[T], G[T], L=None); return pid

# ---- roofs: every slate its own piece, lapped, hung a little crooked, tails ragged, some slipped, some gone
def slates(b, o, eu, ev, clip, mat='SLATE', sw=.30, sh=.26, moss=0., thick=.014, seed=1, gone=.012, col=(1, 1, 1), lap=.10, back=True):
    """a roof plane: o its lower corner, eu along the eave, ev up the slope; clip a polygon in (u, v) metres"""
    o = A(*o); eu = unit(eu); ev = unit(ev); n = np.cross(eu, ev); n = n if n[1] > 0 else -n; g = Polygon(clip); r = rng(seed); u0, v0, u1, v1 = g.bounds
    if back: flat(b, S.part('PLANK', 2, '#2a1e16', .2), g, o - n * .03, eu, ev)
    P = []; U = []; pid = []; k = 0; v = v0 - .03; from_ = S.part; gp = shapely.prepare(g) or g
    while v < v1:
        y = v + sh * .5; line = g.intersection(shapely.LineString([(u0 - 1, min(max(y, v0 + .02), v1 - .02)), (u1 + 1, min(max(y, v0 + .02), v1 - .02))]))
        if line.is_empty: v += sh; k += 1; continue
        a, _, c, _ = line.bounds; line2 = g.intersection(shapely.LineString([(u0 - 1, min(v + sh, v1 - .01)), (u1 + 1, min(v + sh, v1 - .01))])); a2, c2 = (a, c) if line2.is_empty else (line2.bounds[0], line2.bounds[2]); u = a - sw * (.5 if k % 2 else 0) * 1. + (r.random() - .5) * .04
        while u < c - .02:
            w = sw * (.82 + .36 * r.random()); x0 = max(u, a) + .004; x1 = min(u + w, c) - .004; u += w
            if x1 - x0 < .05: continue
            if r.random() < gone: continue
            lift = .016 + .010 * r.random() + (.05 * r.random() if r.random() < .05 else 0); slip = -.09 * r.random() if r.random() < .03 else 0; sk = (r.random() - .5) * .03; j = (r.random(4) - .5) * .03; hh = sh + lap; x0t = max(x0, a2 - .0); x1t = min(x1, c2 + .0); nk = max(0, (v + sh - v0) / (v1 - v0))
            if x1t <= x0t: x0t = x1t = (x0t + x1t) / 2
            vt = v + slip; cut = r.random(); tl = [(x0, vt + j[0] - sk), (x0 + (x1 - x0) * .35, vt + j[1] * .6), (x0 + (x1 - x0) * .7, vt + j[2] * .6), (x1, vt + j[3] + sk)]
            if cut < .10: tl[3] = (x1, vt + .07); tl[2] = (x1 - .06, vt)
            elif cut > .93: tl[0] = (x0, vt + .06); tl[1] = (x0 + .07, vt - .005)
            top = [(x1t, min(vt + hh, v1 + .01)), (x0t, min(vt + hh, v1 + .01))]; H = lambda q, z: o + eu * q[0] + ev * q[1] + n * z; f = [H(q, lift + thick) for q in tl] + [H(q, .002) for q in top]; fl = [H(q, lift - .002) for q in tl]; id_ = S.part(mat, 1, tuple(np.array(col) * 1.0), 0, moss * (1 - .75 * nk), 0, seed=int(r.integers(99990)))
            uvs = [*tl, *top]; T = [(f[0], f[1], f[5]), (f[1], f[2], f[5]), (f[2], f[4], f[5]), (f[2], f[3], f[4])]; UQ = [(uvs[0], uvs[1], uvs[5]), (uvs[1], uvs[2], uvs[5]), (uvs[2], uvs[4], uvs[5]), (uvs[2], uvs[3], uvs[4])]
            for q in range(3): T += [(fl[q], fl[q + 1], f[q + 1]), (fl[q], f[q + 1], f[q])]; UQ += [(tl[q], tl[q + 1], tl[q + 1])] * 2
            T += [(fl[0], f[0], f[5]), (fl[3], f[4], f[3])]; UQ += [(tl[0], tl[0], top[1]), (tl[3], top[0], tl[3])]; P += T; U += UQ; pid += [id_] * len(T)
        v += sh; k += 1
    if P: P = np.array(P); S.tris(np.array(pid), b.W(P), np.array(U))
def mossclump(b, c, r, seed, flatk=.45):
    rr = rng(seed); f = rr.random(8) * 9
    def w(P): x, y, z = P[..., 0], P[..., 1], P[..., 2]; k = 1 + .22 * np.sin(x / r * 5 + f[0]) * np.sin(z / r * 4 + f[1]) + .12 * np.sin(x / r * 11 + z / r * 9 + f[2]); return np.stack([x * k, y * k, z * k * (.6 + .5 * f[3] / 9)], -1)
    lathe(b, c, [(r, -.03), (r * .96, r * .12), (r * .75, r * flatk * .75), (r * .4, r * flatk), (.001, r * flatk * 1.04)], 'MOSS', n=16, line=1, warp=w)
def ridge(b, p0, p1, r=.11, mat='TILE', col=(1, 1, 1), step=.38, seed=1, sag=None):
    p0 = A(*p0); p1 = A(*p1); L = np.linalg.norm(p1 - p0); d = (p1 - p0) / L; sd = unit(np.cross(d, A(0, 1, 0))); rr = rng(seed); n = int(L / step)
    for i in range(n):
        a = p0 + d * (i * L / n - .02); e = p0 + d * ((i + 1) * L / n + .03); T = []; U = []; k = 7; th = np.linspace(-.15, math.pi + .15, k + 1); ro = r * (1 + (rr.random() - .5) * .1); dy = (rr.random() - .5) * .025; pid = S.part(mat, 2, col, 0, .1 + .3 * rr.random(), seed=int(rr.integers(9999)))
        q = lambda o, t, R: o + sd * math.cos(t) * R + A(0, 1, 0) * (math.sin(t) * R * .85 + dy - .02)
        for m in range(k): A0, A1, B0, B1 = q(a, th[m], ro * 1.06), q(a, th[m + 1], ro * 1.06), q(e, th[m], ro * .98), q(e, th[m + 1], ro * .98); T += [(A0, A1, B1), (A0, B1, B0), (A0, A1, q(a, th[m + 1], ro * .86)), (A0, q(a, th[m + 1], ro * .86), q(a, th[m], ro * .86))]; u = m * .04; U += [((u, 0), (u + .04, 0), (u + .04, .35)), ((u, 0), (u + .04, .35), (u, .35)), ((u, 0), (u + .04, 0), (u, 0)), ((u, 0), (u, 0), (u, 0))]
        b.add(pid, T, U, L=None)
def arch_stones(pl, u, v0, w, h, shape, ring=.28, off=.05, col='#b8ac90', n=11, seed=1, jamb=True, var=.25, line=2, ch=.016, jh=.34, inner=-.02, keyk=1.18, mat='DRESSED', longshort=True):
    """the dressed stones round an opening: long-and-short work up the jambs, voussoirs over; each cut to the arch and set a hair proud"""
    r = rng(seed); col = np.array(hexc(col) if isinstance(col, str) else col); pts = outline(u, v0, w, h, shape, 16); C = lambda: tuple(np.clip(col * (1 - var / 2 + var * r.random()), 0, 1))
    if shape == 'rect': vs = v0 + h
    elif shape == 'round': vs = v0 + h - w / 2
    else: R = w * .95; vs = v0 + h - math.sqrt(R * R - (R - w / 2) ** 2)
    if jamb:
        m = max(1, round((vs - v0) / jh)); hs = np.cumsum([0] + list(.8 + .4 * r.random(m))); hs = v0 + hs / hs[-1] * (vs - v0)
        for sg in (-1, 1):
            for k in range(m): L = ring * ((1.45 if (k + (sg > 0)) % 2 else .92) if longshort else 1) * (.92 + .16 * r.random()); a, c = u + sg * (w / 2 + inner), u + sg * (w / 2 + L); pl.block(min(a, c), max(a, c), hs[k] + .006, hs[k + 1] - .006, -.12, off + .012 * r.random(), C(), mat, line, ch, seed=int(r.integers(9999)))
    if shape in ('round', 'pointed'):
        arc = np.array([p for p in pts[2:]]); s_ = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(arc, axis=0).T))]); T = s_[-1]; cut = np.linspace(0, T, n + 1); cut[1:-1] += (r.random(n - 1) - .5) * T / n * .22; q = lambda s: np.array([np.interp(s, s_, arc[:, 0]), np.interp(s, s_, arc[:, 1])]); cen = lambda p: np.array([u, vs]) if shape == 'round' else (np.array([u + w / 2 - w * .95, vs]) if p[0] > u + 1e-6 else np.array([u - w / 2 + w * .95, vs]) if p[0] < u - 1e-6 else np.array([u, vs]))
        for k in range(n):
            a, m_, c = q(cut[k] + .005), q((cut[k] + cut[k + 1]) / 2), q(cut[k + 1] - .005); rr = ring * (.94 + .12 * r.random()) * (keyk if k == n // 2 else 1); out = [p + unit(p - cen(p)) * rr for p in (a, m_, c)]; inn = [p - unit(p - cen(p)) * (-inner) for p in (a, m_, c)]; po = Polygon([*inn, *out[::-1]])
            if not po.is_valid: po = po.buffer(0)
            if po.geom_type != 'Polygon': continue
            pid = S.part(mat, line, C(), 0, .3, seed=int(r.integers(99990))); f = off + .012 * r.random(); sh = po.buffer(-ch, join_style=2); q0 = list(po.exterior.coords[:-1]); pl.slab(pid, sh if sh.geom_type == 'Polygon' and len(sh.exterior.coords) == len(po.exterior.coords) else po, -.12, f)
            if sh.geom_type == 'Polygon':   # the chamfer round its face
                qa = q0; qb = [min(sh.exterior.coords[:-1], key=lambda z: (z[0] - x[0]) ** 2 + (z[1] - x[1]) ** 2) for x in qa]
                for i in range(len(qa)): j = (i + 1) % len(qa); quad(pl.b, pid, pl.P(*qa[i], f - ch), pl.P(*qa[j], f - ch), pl.P(*qb[j], f), pl.P(*qb[i], f), [qa[i], qa[j], qb[j], qb[i]], L=None); quad(pl.b, pid, pl.P(*qa[i], -.12), pl.P(*qa[j], -.12), pl.P(*qa[j], f - ch), pl.P(*qa[i], f - ch), [qa[i], qa[j], qa[j], qa[i]], L=None)
def quoins(pl, u, sg, v0, v1, col, seed, hh=.36, long=.56, short=.32, off=.022, other=None, var=.28):
    """long-and-short stones up a corner; `other` = the plane round the corner, whose faces run on from these"""
    r = rng(seed); col = np.array(hexc(col)); v = v0; k = 0
    while v < v1 - .08:
        h = hh * (.82 + .36 * r.random()); h = min(h, v1 - v); L = (long if k % 2 else short) * (.9 + .2 * r.random()); L2 = (short if k % 2 else long) * (.9 + .2 * r.random()); c = tuple(np.clip(col * (1 - var / 2 + var * r.random()), 0, 1)); o = off * (.6 + .8 * r.random()); a, e = u, u - sg * L; e0 = u + sg * o
        # one stone, both faces of it
        lo = pl.o + pl.eu * min(e0, e) ; pid = S.part('DRESSED', 2, c, 0, .35, seed=int(r.integers(99990))); box(pl.b, pid, (min(e0, e), v + .006, -L2), (max(e0, e), v + h - .006, o), axes=(pl.eu, pl.ev, pl.n), org=pl.o, ch=.018); v += h; k += 1
