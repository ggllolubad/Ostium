"""The rulers' things, second half (2026-12-24): Pyre, Silence, Garden, Spire, Sky, Hive. `rx_<ruler>` as in rulers.py, which loads this file at its end.
Solids all round: they lie on the floor after the fight and stand as trophies in the church, so no side is empty. Never the world's Tooth: where it sat is an empty setting. No eyes.
Makers here: skin/Top (points on a body, its height), bolt (branching burns over a body), vflame (black fire, violet edge), fur, leafage, rose, bracket (ruffled fungus), leaf (gold cracked over black)."""
from rulers import *
import rulers as _r
_m = model
def model(id, **k):
    """as rulers.model; nothing hangs below the floor"""
    def d(f):
        def g(b): f(b); [low(p[0], .0002) for p in b.parts]
        g.__doc__ = f.__doc__; return _m(id, **k)(g)
    return d
GOLD, GOLDD, BLACK = ('#e2ab3e', '#8a5e1e'), ('#a87a2c', '#5e3f16'), '#07060c'
VIO, VIOL, GRN = '#7a4cf0', '#b79cff', '#38d89a'
CHAR = ('#4a3428', '#221713')


# ---- finding one's way on a body
def skin(m, step=.004, seed=0):
    """points strewn evenly over a body and the way each looks (away from the body's middle line is not known: up where it can be)"""
    V, F = m.V, m.F; a, b_, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; n = np.cross(b_ - a, c - a); ar = np.linalg.norm(n, axis=1); ok = ar > 1e-12; a, b_, c, n, ar = a[ok], b_[ok], c[ok], n[ok], ar[ok]; q = rng(seed); k = int(np.clip(ar.sum() / 2 / step ** 2, 40, 6e5)); i = q.choice(len(a), k, p=ar / ar.sum()); u, v = q.random((2, k)); w = u + v > 1; u[w], v[w] = 1 - u[w], 1 - v[w]
    return a[i] + (b_[i] - a[i]) * u[:, None] + (c[i] - a[i]) * v[:, None], n[i] / ar[i][:, None]
class Top:
    """height of what lies there, from above: T(x, z)"""
    def __init__(s, ms, res=.004):
        from scipy.ndimage import distance_transform_edt as edt
        P = np.concatenate([np.concatenate([skin(m, res * .45)[0], m.V]) for m in ms]); s.lo = P.min(0) - .02; s.res = res; n = ((P.max(0) - s.lo) / res).astype(int) + 6; g = np.full((n[0], n[2]), -1.); i = ((P - s.lo) / res).astype(int); np.maximum.at(g, (i[:, 0], i[:, 2]), P[:, 1]); e = g < 0; j = edt(e, return_distances=False, return_indices=True); s.g = g[tuple(j)]; s.e = e
    def __call__(s, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float); u, v = np.clip((x - s.lo[0]) / s.res - .5, 0, s.g.shape[0] - 2), np.clip((z - s.lo[2]) / s.res - .5, 0, s.g.shape[1] - 2); i, j = u.astype(int), v.astype(int); u, v = u - i, v - j; g = s.g; return g[i, j] * (1 - u) * (1 - v) + g[i + 1, j] * u * (1 - v) + g[i, j + 1] * (1 - u) * v + g[i + 1, j + 1] * u * v
class Cling:
    """the nearest place on a body, and a hair above it"""
    def __init__(s, ms, step=.0035):
        from scipy.spatial import cKDTree
        S = [skin(m, step) for m in ms]; s.P = np.concatenate([p for p, _ in S]); s.N = np.concatenate([n for _, n in S]); s.t = cKDTree(s.P)
    def __call__(s, P, up_=.0012):
        P = np.atleast_2d(A(P, float)); j = s.t.query(P)[1]; n = s.N[j]; d = P - s.P[j]; k = np.sum(n * d, 1); n = n * np.where(k < 0, -1, 1)[:, None]; return s.P[j] + n * up_


def bolt(b, C, a, e, r=.0022, seed=1, c=(VIO, VIOL), forks=5, wild=.16, p=1.25):
    """a lightning burn over a body: it crooks, thins and forks. C: Cling; a, e: about where it starts and ends (outside the body is well)"""
    q = rng(seed); O, I = [], []
    def run(a, e, r, forks, dep):
        a, e = A(a, float), A(e, float); L = np.linalg.norm(e - a); n = max(5, int(L / .011)); t = np.linspace(0, 1, n); P = a + (e - a) * t[:, None]; J = np.cumsum(q.normal(size=(n, 3)), 0) * L * wild / np.sqrt(n); J -= J[:1] + (J[-1:] - J[:1]) * t[:, None]; P = C(P + J + q.normal(size=(n, 3)) * .0022, r * .35); w = r * (1 - .86 * t); O.append(tube(P, w, 5)); I.append(tube(P + (P - C(P, 0)) * 1.2, w * .45, 4))
        if dep < 2:
            for _ in range(forks): i = q.integers(1, max(2, n - 2)); d = e - a; d = d / max(L, 1e-6); s = np.cross(d, P[i] - C(P[i:i + 1], -.004)[0]); s /= max(np.linalg.norm(s), 1e-9); run(P[i], P[i] + (d * q.uniform(.3, .9) + s * q.choice((-1, 1)) * q.uniform(.5, 1.1)) * L * q.uniform(.16, .34) * (1 - .4 * t[i]), w[i] * .7, 2 if dep == 0 else 0, dep + 1)
    run(a, e, r, forks, 0); b.glow(add(O), c[0], p * .8, ink=.25); b.glow(add(I), c[1], p, ink=0)


def vflame(b, at, h, w, seed=1, lean=(0, .35), k=3):
    """the black fire of the Pyre: licks of black that give no light, their edges violet"""
    q = rng(seed); K, E, H = [], [], []
    for j in range(k):
        hh = h * (1 if j == 0 else q.uniform(.45, .75)); ww = w * (1 if j == 0 else q.uniform(.5, .8)); o = A((0 if j == 0 else q.choice((-1, 1)) * w * q.uniform(.7, 1.3), 0, q.uniform(-.4, .4) * w)); t = np.linspace(0, 1, 15); ph, cu = q.uniform(0, 6), q.uniform(.7, 1.1); P = A(at) + o + np.stack([lean[0] * hh * t + np.sin(t * 5.2 * cu + ph) * hh * .10 * t + (np.sin(ph) * -.1 * hh * t), hh * t * (1 - .10 * t), lean[1] * hh * t + np.cos(t * 4.6 + ph) * hh * .06 * t], 1); r = ww * np.sin(np.clip(.22 + t * .86, 0, 1) ** .75 * np.pi) ** 1.1 + .0005; r[-1] = .0004; a = np.linspace(0, TAU, 25)[:-1]; ed = .66 + .34 * np.abs(np.cos(a * 1.5)) ** 3
        m = sweep(P, np.stack([np.cos(a) * ed, np.sin(a) * ed], 1), np.stack([r, r * .82], 1), up=(0, 0, 1), twist=q.uniform(-3, 3), crease=.2); rr = np.tile(ed, len(P)); rr = np.concatenate([rr, [0, 0]]); T0 = m.T.copy(); m.T[:, 0] = rr; ed_, bk = split(m, lambda v, M=m: .90 - M.T[:, 0]); m.T = T0; K.append(bk); E.append(ed_)
    b.fire(add([x for x in K if x is not None]), '#0a0716', .8, ink=0); b.fire(add([x for x in E if x is not None]), VIO, 1.15, ink=0); b.nofit += [len(b.parts) - 1, len(b.parts) - 2]


def locks(P, N, D, L, r, n=7, sag=.35, lift=.5, seed=1, flat=.42):
    """locks of hair or fur: from the points P, along D, L long, r thick at the root; each a tongue that ends in a point -> three bodies for three tones"""
    q = rng(seed); G = [[], [], []]; t = np.linspace(0, 1, n)
    for i in range(len(P)):
        l, ri = np.atleast_1d(L)[i % np.size(L)] * q.uniform(.7, 1.25), np.atleast_1d(r)[i % np.size(r)] * q.uniform(.75, 1.25); d = D[i] / max(np.linalg.norm(D[i]), 1e-9); si = np.cross(N[i], d); c = q.normal() * .22; Q = P[i] + d * (t * l)[:, None] + N[i] * (lift * ri * np.sin(t * np.pi * .8 + .3) - ri * .3)[:, None] + si * (c * l * t ** 2)[:, None] - A((0, 1, 0)) * (sag * l * t ** 2 * .5)[:, None]; w = ri * np.interp(t, [0, .25, .7, 1], [.7, 1, .62, .03]); G[int(q.integers(3))].append(sweep(Q, [(-1, -.4), (-.4, .7), (.4, .7), (1, -.4), (0, -.9)], np.stack([w, w * flat], 1), up=N[i], crease=.2))
    return [add(g) if g else None for g in G]
def fur(b, Ls, cols, kind='sheet', ink=(.8, .6, .6)):
    for m, c, i in zip(Ls, cols, ink):
        if m is not None: b.add(low(m), kind, *c, (0, 0, 0, .1), shine=.18, gloss=10, ink=i)
WHITE = (('#eef3f8', '#a9b9ca'), ('#d3dfea', '#8699ae'), ('#b2c2d2', '#667b92'))


def leafage(P, N, l, w=.5, seed=1, fold=.18, droop=.25):
    """a leaf at each point, standing off the body: pointed, folded along its rib"""
    q = rng(seed); n = len(P); l = l * q.uniform(.7, 1.3, n)[:, None]; r = q.normal(size=(n, 3)); f = r - N * np.sum(r * N, 1)[:, None]; f /= np.linalg.norm(f, axis=1)[:, None]; f = f + N * q.uniform(.15, .9, n)[:, None] - A((0, droop, 0)); f /= np.linalg.norm(f, axis=1)[:, None]; s = np.cross(f, N); s /= np.maximum(np.linalg.norm(s, axis=1), 1e-9)[:, None]; u = np.cross(s, f); u *= np.where(np.sum(u * N, 1) < 0, -1, 1)[:, None]
    V = np.stack([P, P + f * l * .30 + s * l * w * .42 + u * l * fold, P + f * l * .30 - s * l * w * .42 + u * l * fold, P + f * l * .68 + s * l * w * .34 + u * l * fold * .8, P + f * l * .68 - s * l * w * .34 + u * l * fold * .8, P + f * l - u * l * .08, P + f * l * .5], 1).reshape(-1, 3); T = A([(0, 1, 6), (0, 6, 2), (1, 3, 6), (2, 6, 4), (3, 5, 6), (4, 6, 5)]); F = (np.arange(n)[:, None, None] * 7 + T[None]).reshape(-1, 3); return Mesh(V, F, crease=.3)


def turn_to(m, at, n, spin=0.0):
    """a thing made upright on the origin set at `at`, its up looking along n"""
    n = A(n, float) / np.linalg.norm(n); x = np.cross((0, 0, 1.), n) if abs(n[2]) < .9 else np.cross((1., 0, 0), n); x /= np.linalg.norm(x); m.rot('y', spin); return m.place(at, x, n, np.cross(x, n))
def rose(b, at, r, n=(0, 1, 0), c=(('#a8627e', '#5c2c42'), ('#c88aa0', '#7a4058'), ('#7e3e58', '#40192c')), seed=1, leaves=2):
    """a full garden rose: petals that lap over one another round a shut bud, no hole in the middle"""
    q = rng(seed); G = [[], [], []]; sp = q.uniform(0, 360)
    for k, (cnt, ra, h0, op, wd) in enumerate(((5, 1.0, .10, 1.25, 1.05), (5, .74, .26, .88, .92), (4, .50, .40, .50, .80), (3, .28, .50, .20, .62))):
        for j in range(cnt):
            a = TAU * j / cnt + k * .7 + q.normal() * .16; R = r * ra * q.uniform(.9, 1.1); wv = q.uniform(0, 6)
            def f(u, v, a=a, R=R, wv=wv, h0=h0, op=op, wd=wd): vv = (v - .5) * 2; an = a + vv * wd * (np.sin(np.clip(u * .85 + .12, 0, 1) * np.pi) ** .6) * .95; rr = R * (.18 + .82 * u ** .8) * (1 - .10 * vv ** 2 * u); y = r * (h0 + .55 * (1 - op * .75) * u + .16 * np.sin(u * 2.8) - .22 * op * u ** 3 + .05 * np.sin(vv * 5 + wv) * u); return np.cos(an) * rr, y, np.sin(an) * rr
            G[(j + k) % 2 if k < 2 else (2 if k == 2 else 0)].append(thick(grid(f, 7, 7), r * .035))
    bud = lathe([(.0001, r * .3), (r * .24, r * .44), (r * .20, r * .70), (r * .09, r * .80), (.0001, r * .78)], 12, wear=r * .03, seed=seed); G[1].append(bud)
    for g, cc in zip(G, c): b.add(turn_to(add(g), at, n, sp), 'food', *cc, (.05, .8), shine=.30, gloss=10, ink=.9)
    if leaves:
        L = []
        for j in range(leaves): a = q.uniform(0, TAU); l = r * q.uniform(1.3, 1.7); f = lambda u, v, a=a, l=l: (np.cos(a) * u * l - np.sin(a) * (v - .5) * l * .55 * np.sin(np.clip(u, .01, 1) ** .8 * np.pi), r * (.12 - .3 * u ** 2) + r * .16 * np.abs(v - .5) * 2, np.sin(a) * u * l + np.cos(a) * (v - .5) * l * .55 * np.sin(np.clip(u, .01, 1) ** .8 * np.pi)); L.append(thick(grid(f, 9, 5), r * .05))
        b.add(turn_to(add(L), at, n, sp), 'food', '#5a7038', '#2c3a1e', (.05, .9), shine=.4, ink=.9)


def bracket(b, at, d, r, c=(('#d98a9e', '#8a4860'), ('#f2d6cc', '#a88478')), seed=1, n=(0, 1, 0), waves=5):
    """a ruffled shelf of fungus: grows out of `at` along d; bands of its colour, a pale lip"""
    q = rng(seed); d = A(d, float); d /= np.linalg.norm(d); n = A(n, float); n = n - d * (n @ d); n /= np.linalg.norm(n); s = np.cross(d, n); ph = q.uniform(0, 6)
    def f(u, v): a = (v - .5) * 2.9; R = r * u * (1 + .07 * np.sin(a * 7 + ph)); h = r * (.20 * np.sin(a * waves + ph) * u ** 2.2 + .10 * u - .02 * np.cos(u * 26) * u); P = A(at) + d * (np.cos(a) * R)[..., None] + s * (np.sin(a) * R)[..., None] + n * h[..., None]; return tuple(np.moveaxis(P, -1, 0))
    m = grid(f, 18, 44, T=lambda u, v: (u, v, 0 * u)); W = [[], []]; e = [0, .16, .30, .44, .58, .70, .80, .88, 1.01]; U = m.T[m.F].mean(1)[:, 0]
    for k in range(8):
        w = (U >= e[k]) & (U < e[k + 1]); W[1 if k in (2, 5, 7) else 0].append(m.F[w])
    for k, cc in enumerate(c): g = Mesh(m.V.copy(), np.concatenate(W[k]), crease=.2); b.add(thick(g, r * .075), 'food', *cc, (.06, .7), shine=.25, ink=.9 if k == 0 else .5)


def leaf(b, m, c=GOLD, seed=1, fr=15., w=.022, bare=.40, **k):
    """gold leaf over black stone: a net of cracks with black in it, and places where the leaf is gone"""
    a, r_ = split(m, lambda v: fault(v, fr, seed) - w); s, g = split(r_, lambda v: .62 + (1 - bare) * .6 - noise(v * fr * .8, seed + 5) - .45 * noise(v * fr * 2.6, seed + 6)); 
    for x, i in ((a, 0), (s, .3)):
        if x is not None and len(x.F): b.add(x, 'food', '#15111c', BLACK, (.05, .5), shine=.35, ink=i)
    b.brass(g, 0, c, **{'shine': 1.0, **k})
def ices(b, L, c=('#dceefa', '#7ea6c6')):
    """icicles: [(point, direction, length, radius)]"""
    b.add(low(add([icicle(p, d, l, r, j) for j, (p, d, l, r) in enumerate(L)])), 'sheet', *c, (0, 0, 0, .1), shine=1.2, gloss=20)
def crust(b, P, r, seed=1): rime(b, P, r, seed)
def on_path(P, s):
    """the point a share s (0..1) of the way along a path"""
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return A([np.interp(np.asarray(s) * d[-1], d, P[:, i]) for i in range(3)]).T
def hoop(P, r, i, k=1.01, th=.0013, n=26):
    """a line round a horn or a pole P (radii r) at its i-th point"""
    d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; d = d / np.linalg.norm(d); u = np.cross(d, (0, 1, 0)) if abs(d[1]) < .95 else np.cross(d, (1, 0, 0)); u /= np.linalg.norm(u); v = np.cross(u, d); c = np.linspace(0, TAU, n)[:, None]; R = r[i] if np.ndim(r) else r; return tube(P[i] + (np.cos(c) * u + np.sin(c) * v) * R * k, th, 5)
def ribbon(P, w, th=.0022, side=(1, 0, 0), wave=0.0, seed=1, n=9):
    """a band of cloth along P (metres), w wide across `side`"""
    P = smooth_path(P, 7); s = A(side, float); d = np.gradient(P, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; S = s - d * (d @ s)[:, None]; S /= np.linalg.norm(S, axis=1)[:, None]; N = np.cross(S, d); t = np.linspace(0, 1, len(P)); v = np.linspace(-.5, .5, n); V = P[:, None] + S[:, None] * (v[None, :, None] * w) + N[:, None] * (wave * np.sin(v[None] * 7 + t[:, None] * 9 + seed))[..., None]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); i = (np.arange(len(P) - 1)[:, None] * n + np.arange(n - 1)[None]).ravel(); F = np.concatenate([np.stack([i, i + n, i + n + 1], 1), np.stack([i, i + n + 1, i + 1], 1)]); m = Mesh(V.reshape(-1, 3), F, np.stack([np.repeat(L[:, None], n, 1), np.repeat(v[None] * w, len(P), 0), 0 * V[..., 0]], -1).reshape(-1, 3), crease=.3); return thick(m, th)
def arcs(cx, cz, r, y, keep, th, a0=0, a1=360, n=200, k=7):
    """a round moulding, broken off where keep(x, z) says no"""
    a = np.radians(np.linspace(a0, a1, n)); x, z = cx + np.cos(a) * r, cz + np.sin(a) * r; on = keep(x, z); L, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j + 1 < n and on[j + 1]: j += 1
            if j - i > 2: L.append(tube(np.stack([x[i:j + 1], np.broadcast_to(y(x, z) if callable(y) else y, x.shape)[i:j + 1], z[i:j + 1]], 1), th, k))
            i = j + 1
        else: i += 1
    return add(L)


# ==== the Black Pyre
@model('rx_saint_unending', turn=0, size=1.10)
def _(b):
    """the Saint Unending: her halo, the only gold in that world, a third of it burst away; the black fire still eats at the break; the chain that bound her, its padlock shut (her own throat chain, where the Tooth hung, is not here)"""
    q = rng(5); R = .168; cut = sg.Polygon([(.030, -.020), (.090, .004), (.080, .040), (.150, .040), (.26, .075), (.30, -.25), (-.030, -.30), (-.052, -.150), (-.020, -.120), (-.036, -.070), (.010, -.066)]); a = np.linspace(0, TAU, 120)[:-1]; D = sg.Polygon(np.stack([np.cos(a), np.sin(a)], 1) * R); big = D.difference(cut); big = max(big.geoms, key=lambda g: g.area) if big.geom_type != 'Polygon' else big; Y = lambda x, z: .0155 + .012 * np.clip(1 - np.hypot(x, z) / R, 0, 1) ** .7
    def disc(pg, k):
        m = slab(pg, .013, .010, .0004, .0060, 3, .0030); hot, g = split(m, lambda v: -.020 + shapely.distance(cut.boundary, shapely.points(v[:, [0, 2]])) - .010 * noise(v * 40, 4)); b.brass(g, 0, GOLD, shine=1.1); b.brass(hot, 0, ('#6a4420', '#1c1014'), shine=.5, ink=.15); keep = lambda x, z: shapely.contains_xy(pg.buffer(-.0015), x, z); top = Top([m], .003)
        L = []; La = []
        for j in range(72):
            an = TAU * j / 72; rr = np.linspace((.052, .092, .070, .100)[j % 4], .132, 14); x, z = np.cos(an) * rr, np.sin(an) * rr; on = keep(x, z)
            if on.sum() > 4: (L if j % 2 else La).append(tube(np.stack([x, top(x, z) + .0002, z], 1)[on], np.linspace(.0009, .0019, on.sum()), 4))
        b.paint(add(L), '#7a4e18', ink=0); b.brass(add(La), 0, ('#ffd978', '#a87428'), shine=1.0, ink=0)
        M = [arcs(0, 0, r_, lambda x, z: top(x, z) + .0008, keep, th) for r_, th in ((.1385, .0032), (.1655, .0042))]; b.brass(add([x for x in M if len(x.V)]), 0, ('#f0c058', '#8a5e1e'), shine=1.1); S = [(np.cos(t) * .152, np.sin(t) * .152) for t in np.linspace(0, TAU, 31)[:-1]]; S = [s for s in S if keep(*map(np.array, s))]; b.brass(add([ball(.0062, n=12).move(x, float(top(x, z)) + .0010, z) for x, z in S]), 0, ('#ffe08a', '#9a6c26'), shine=1.2)
        K = []
        for j in range(32):
            an = TAU * (j + .5) / 32; x, z = np.cos(an) * (R - .004), np.sin(an) * (R - .004)
            if not pg.buffer(.001).contains(sg.Point(x, z)): continue
            l = (.062, .034)[j % 2] * q.uniform(.9, 1.1); w = (.0135, .0100)[j % 2]; u = A((np.cos(an), 0, np.sin(an))); K.append(sweep([A((x, .0085, z)) + u * l * t for t in (0, .5, 1)], [(-1, 0), (0, 1), (1, 0), (0, -1)], [[w, .0072], [w * .5, .0050], [.0005, .0005]], up=(0, 1, 0), crease=.95))
        b.brass(add(K), 0, GOLD, shine=1.1); return top
    k0 = len(b.parts); top = disc(big, 0); C_ = Cling([b.parts[k0][0], b.parts[k0 + 1][0]]); bolt(b, C_, (.004, .04, -.040), (-.105, .03, .060), .0026, 3, forks=4); bolt(b, C_, (.080, .04, .040), (.020, .03, .130), .0022, 6, forks=3)
    b.iron(add([rbox(.300, .007, .020, .002).rot('y', y_).move(*o) for y_, o in ((62, (-.040, -.0030, .020)), (-28, (-.030, -.0030, .050)))] + [ball(.0060, .0040, .0060, 9).move(x, -.0070, z) for x, z in ((-.088, -.070), (.010, .110), (-.040, .030), (-.130, .100), (.060, .000))]), .2, ('#4a4852', '#5a3a2c'), .4)      # the straps that held it, seen when it is turned
    put = lambda m: m.rot('x', -20).rot('y', 10).move(-.030, .066, .058); laid(b, k0, put); k1 = len(b.parts)
    sh = D.intersection(cut); sh = max(sh.geoms, key=lambda g: g.area) if sh.geom_type != 'Polygon' else sh; sh = sh.intersection(sg.Polygon([(.105, .055), (.30, .09), (.30, -.10), (.150, -.075), (.115, -.020)])); sh = max(sh.geoms, key=lambda g: g.area) if sh.geom_type != 'Polygon' else sh; disc(sh, 1); laid(b, k1, lambda m: m.rot('x', 4).rot('y', -26).move(.092, .004, -.060)); [low(p[0]) for p in b.parts[k1:]]
    for (p0, p1, r, s) in (((-.215, .022, .190), (.130, .026, .150), .0230, 2), ((-.060, .024, .215), (.215, .020, .085), .0200, 5), ((-.180, .060, .165), (.010, .062, .200), .0170, 8)):      # the faggots of her pyre, under it
        t = np.linspace(0, 1, 14); P = A(p0) + (A(p1) - A(p0)) * t[:, None] + np.sin(t * 7 + s)[:, None] * A((0, .004, .006)); m = sub(sweep(P, [(np.cos(c) * (1 + .10 * np.cos(c * 3 + s)), np.sin(c)) for c in np.linspace(0, TAU, 13)[:-1]], r * (1 + .10 * np.sin(t * 9 + s)), crease=.4), 1); roughen(m, .0030, 40, s); cracked(b, low(m), lambda x: b.add(x, 'wood', *CHAR, (2.4, 0, .15, .3), shine=.25), 20., .034, s, None, (VIO, VIOL), (1.0, 1.2))
    I = ('#5c5a64', '#6a4636'); b.iron(links([(-.262, .010, -.020), (-.215, .010, -.105), (-.130, .010, -.152), (-.040, .010, -.170), (.030, .010, -.160)], .0185, .0052), .2, I, .45); b.iron(links([(.072, .010, -.196), (.130, .010, -.206), (.205, .010, -.190), (.262, .010, -.130), (.272, .010, -.070)], .0185, .0052), .2, I, .45); k2 = len(b.parts)
    b.iron(add([rbox(.052, .018, .050, .005, (3, 2, 3), .0008, 3).move(0, .010, -.022), tube(smooth_path([(-.016, .010, .000), (-.018, .010, .024), (0, .010, .042), (.018, .010, .024), (.016, .010, .000)], 6), .0052, 9)]), .15, ('#6c6a74', '#6a4636'), .5); b.iron(add([rbox(.0075, .0040, .020, .001).move(0, .0200, -.025), lathe([(.0072, 0), (.0066, .0022), (.0001, .0028)], 14).move(0, .0186, -.016)]), 0, ('#1a171c', '#0c0a0e'), 0, shine=.1, ink=.3); laid(b, k2, lambda m: m.rot('y', 14).move(.048, .001, -.176))
    F = lambda x, z: (lambda v: v.V[0])(put(Mesh([(x, .018, z)], np.zeros((0, 3), int)))); [vflame(b, F(x, z), h, w, s, (lx, .55)) for x, z, h, w, s, lx in ((.022, -.028, .120, .0165, 3, .2), (.078, .026, .100, .0145, 4, .35), (-.030, -.100, .092, .0140, 6, -.1), (.142, .052, .074, .0110, 8, .4))]; vflame(b, (.180, .030, .120), .085, .013, 9, (.3, .5)); vflame(b, (-.205, .030, .195), .070, .011, 11, (-.3, .4))
    b.grains([(-.10, 0, -.120), (.02, 0, -.100), (.12, 0, -.130)], (.020, .028, .018), .004, ('#4a4648', '#221f24'), 40, .0030, 5, 'stone', .7)


@model('rx_iron_bull', turn=0, size=1.12)
def _(b):
    """the Iron Bull: the crown of its head, riveted plates, one great horn whole and the other snapped off short; the black fire still in the seams; its nose ring and chain; the end of the band of judgement"""
    I = ('#5a5a68', '#3a2c2c'); I2 = ('#4c4c5a', '#352829')
    f = lambda p: smax(smin(s_ell(p, (.030, .052, .030), (.140, .062, .070)), s_ell(p, (.030, .038, -.075), (.098, .052, .130)), .040), -(p[..., 2] + .158 + .016 * noise(p * A((60, 10, 10)), 3) + .010 * np.sin(p[..., 0] * 70)), .004) + .0010 * noise(p * 26, 5)
    m = low(body(f, (-.140, -.002, -.215), (.200, .130, .120), .0052)); top = Top([m], .004); C_ = Cling([m]); cracked(b, m, lambda x: b.iron(x, 0, I, .45, ham=9), 9., .042, 14, lambda v: np.clip(.25 + noise(v * 9, 8) * 1.6 + np.clip((-v[:, 2] - .06) / .08, 0, 1), 0, 1), (VIO, VIOL), (1.0, 1.3))
    st = lambda P, w, th=.0050: strip_on(lambda x, z: float(top(x, z)) - .0010, smooth_path(A([(x, 0, z) for x, z in P]), 8)[:, [0, 2]], w, th)
    B_ = [([(-.095, -.012), (-.040, -.022), (.030, -.026), (.100, -.022), (.155, -.012)], .030), ([(.030, -.030), (.031, -.080), (.030, -.140)], .026), ([(.030, .090), (.030, .030), (.030, -.020)], .026)]; b.iron(add([st(P, w) for P, w in B_]), 0, I2, .5); RV = [(x, z) for P, w in B_ for x, z in on_path(smooth_path(A([(x, 0, z) for x, z in P]), 8), np.linspace(.04, .96, int(np.linalg.norm(A(P[0]) - A(P[-1])) / .022)))[:, [0, 2]]]
    RV += [(.030 + s * x, z) for s in (-1, 1) for x, z in ((.074, -.050), (.078, -.075), (.078, -.100), (.074, -.125), (.052, .078), (.080, .064))]; b.steel(add([lathe([(.0066, 0), (.0060, .0034), (.0034, .0056), (.0001, .0062)], 12).move(x, float(top(x, z)) + (.0030 if k < len(RV) - 12 else -.0004), z) for k, (x, z) in enumerate(RV)]), 0, ('#9a9aa8', '#4a4048'), ink=.8)
    def horn(P, r, ringn, seed):
        P = smooth_path(P, 10); t = np.linspace(0, 1, len(P)); rr = np.interp(t, *zip(*r)); rib = 1 + .050 * np.maximum(0, np.sin(t * ringn * TAU)) * (t < .62); m = sweep(P, [(np.cos(c), np.sin(c) * .92) for c in np.linspace(0, TAU, 25)[:-1]], rr * rib, crease=.35); return P, rr, m
    P, rr, h = horn([(-.085, .062, .040), (-.150, .078, .046), (-.215, .090, .078), (-.258, .102, .140), (-.250, .118, .212), (-.186, .136, .262), (-.100, .150, .278)], [(0, .048), (.12, .046), (.45, .034), (.75, .019), (1, .0012)], 17, 1); b.iron(h, 0, ('#5e5e6c', '#282630'), .5, shine=1.3, gloss=18)
    b.paint(add([hoop(P, rr, i, 1.012, .0013) for i in range(6, 36, 3)]), '#15131a', ink=0)
    P2, r2, h2 = horn([(.150, .062, .040), (.196, .074, .046), (.236, .086, .064), (.262, .094, .086)], [(0, .046), (.5, .043), (1, .036)], 7, 2); d2 = P2[-1] - P2[-3]; d2 /= np.linalg.norm(d2); br, h2 = split(sub(h2, 1), lambda v: -((v - P2[-1]) @ d2) - .016 + .014 * noise(v * 60, 5)); b.iron(h2, 0, ('#5e5e6c', '#282630'), .5, shine=1.3, gloss=18); i_ = len(P2) - 6; b.iron(tube([P2[i_] - d2 * .004, P2[i_] + d2 * .012, P2[i_] + d2 * .015], [.038, .0365, .001], 22), 0, ('#8a8a98', '#4a4450'), .8, ham=14, shine=1.2)
    for P_, r_, i in ((P, .0515, 2), (P2, .0490, 2)): d = P_[i + 1] - P_[i - 1]; d /= np.linalg.norm(d); b.iron(tube([P_[0] - d * .008, P_[0] + d * .006, P_[i] + d * .008, P_[i] + d * .012], [r_ + .006, r_ + .005, r_, r_ - .006], 28), 0, I2, .5); u_ = np.cross(d, (0, 1, 0)); v_ = np.cross(u_, d); b.steel(add([ball(.0056, n=9).move(*(P_[i] + (u_ * np.cos(c) + v_ * np.sin(c)) * (r_ + .001))) for c in np.linspace(0, TAU, 11)[:-1]]), 0, ('#9a9aa8', '#4a4048'), ink=.8)
    ear = lambda P: sweep(smooth_path(P, 6), [(-1, 0), (0, .5), (1, 0), (0, -.35)], np.stack([np.interp(np.linspace(0, 1, 19), [0, .3, .7, 1], [.014, .036, .030, .002]), np.full(19, .014)], 1), up=(0, 1, 0), crease=.8); b.iron(low(add([ear([(.128, .052, -.020), (.176, .044, -.044), (.224, .028, -.052), (.262, .012, -.040)]), ear([(-.068, .052, -.020), (-.112, .044, -.046), (-.156, .028, -.058), (-.190, .012, -.050)])])), 0, I, .5); b.steel(add([ball(.0056, n=9).move(x, y, z) for x, y, z in ((.142, .062, -.026), (.158, .060, -.036), (-.082, .062, -.026), (-.098, .060, -.038))]), 0, ('#9a9aa8', '#4a4048'), ink=.8)      # the plate ears
    N = ('#8a8a96', '#6a4838'); k0 = len(b.parts); b.iron(ringy((0, .010, 0), .052, .0100, 'y', 44), .12, N, .6); laid(b, k0, lambda m: m.rot('x', -5).move(-.120, .003, -.165)); b.iron(links([(-.170, .012, -.150), (-.215, .012, -.110), (-.262, .012, -.070), (-.290, .012, -.010), (-.268, .012, .040)], .0215, .0062), .15, N, .5); b.iron(links([(-.076, .012, -.184), (-.020, .012, -.212), (.050, .012, -.205), (.110, .012, -.220), (.160, .012, -.228)], .0215, .0062), .15, N, .5)
    J = ribbon([(.060, float(top(.060, -.060)) + .006, -.052), (.106, float(top(.106, -.080)) + .004, -.078), (.150, .012, -.108), (.200, .005, -.138), (.246, .010, -.176), (.268, .004, -.222)], .050, .0030, (.55, 0, 1), .0012, 3); b.leather(J, ('#b09a78', '#6e5a40')); JP = smooth_path([(.060, float(top(.060, -.060)) + .006, -.052), (.106, float(top(.106, -.080)) + .004, -.078), (.150, .012, -.108), (.200, .005, -.138), (.246, .010, -.176), (.268, .004, -.222)], 7); q = rng(4); C2 = Cling([J]); W = []
    for s in np.linspace(.12, .94, 17):
        o = on_path(JP, s); d = on_path(JP, min(s + .02, 1)) - o; d /= np.linalg.norm(d); si = np.cross(d, (0, 1, 0)); si /= np.linalg.norm(si)
        for r in (-.011, .000, .011): p0 = o + si * (r - .0036); p1 = o + si * (r + .0036); W += [tube(C2([p0 + d * x + (0, .006, 0), p1 + d * x * q.uniform(.6, 1.4) + (0, .006, 0)], .0004), .00115, 4) for x in (-.0024, .0024)]
    b.paint(add(W), '#b02a22', ink=0); [vflame(b, p, h_, w, s, l) for p, h_, w, s, l in ((tuple(P2[-3]), .100, .020, 2, (.45, .6)), ((.030, float(top(.030, .085)), .085), .090, .015, 5, (.0, .7)), ((-.060, .070, .078), .066, .011, 7, (-.3, .6)))]
    b.grains([(-.04, 0, -.185), (.05, 0, -.180), (.12, 0, -.170)], (.016, .022, .016), .004, ('#6a666a', '#35323a'), 36, .0030, 5, 'stone', .7)


@model('rx_confessor', turn=0, size=1.12)
def _(b):
    """the Confessor: the gable of his booth, broken off its posts: crockets and finial, the pointed arch with the oak grille the penitents whispered through; his violet stole hangs over it; the slot of the poor-box; black fire in the peak"""
    q = rng(6); W1, W2 = ('#6a4c38', '#33221a'), ('#523a2c', '#281a14'); k0 = len(b.parts); y = .026
    def arch(r_, n=26):                   # a two-centred arch: outline points from left foot to right foot
        t = np.linspace(0, 1, n); c = .62 * r_; R = r_ + c; a1 = np.arccos(c / R); L_ = [(c - R * np.cos(a * a1) , R * np.sin(a * a1)) for a in t]; return A(L_ + [(-x, z) for x, z in L_[::-1][1:]])
    ar = arch(.118); ao = arch(.142); z0 = -.030; pan = sg.Polygon([(-.170, -.006 + z0), (.170, -.006 + z0), (.170, .030), (.000, .262), (-.170, .030)]); inn = sg.Polygon(np.concatenate([ar, [(.118, -.2), (-.118, -.2)]]) + (0, z0)); lan = [sg.Polygon([(x - w, z), (x, z - h * .5), (x + w, z), (x, z + h)]) for x, z, w, h in ((0, .186, .0085, .040), (-.036, .152, .0075, .030), (.036, .152, .0075, .030))]; body_ = pan.difference(inn)
    for l in lan: body_ = body_.difference(l)
    body_ = max(body_.geoms, key=lambda g: g.area) if body_.geom_type != 'Polygon' else body_; pl = slab(body_, .022, 0, .0012, .0056, 3, .0020).move(0, .015, 0); pl.T = pl.V[:, [2, 0, 1]].copy(); cracked(b, pl, lambda m: b.wood(m, W1, 2.2, .3), 11., .024, 5, lambda v: np.clip((v[:, 2] - .10) / .10 + .3, .2, 1), (VIO, VIOL), (1., 1.2))
    mould = lambda P, w, h, y_=y: sweep(np.stack([P[:, 0], np.full(len(P), y_), P[:, 1]], 1), [(-1, -1), (-1, .3), (-.45, .5), (-.45, 1), (.45, 1), (.45, .5), (1, .3), (1, -1)], wh(len(P), w, h), up=(0, 1, 0), crease=.9)
    am = (ar + ao) / 2 + (0, z0); b.wood(mould(am, .0110, .0200, .030), W2, 2.4, .5); [b.wood(sub(mould(A([(s * .186, .020), (0, .272)]) if s < 0 else A([(0, .272), (s * .186, .020)]), .0130, .0230, .030), 1), W2, 2.4, .5) for s in (-1, 1)]
    def crock(x, z, s, r=.0205):          # a carved leaf that curls off the rake
        P = smooth_path([(0, 0, 0), (s * r * .7, .004, r * .55), (s * r * 1.35, .004, r * .55), (s * r * 1.55, .000, -r * .05), (s * r * 1.15, -.002, -r * .10)], 5); return sweep(P, circle(9), np.interp(np.linspace(0, 1, len(P)), [0, .3, .7, 1], [r * .42, r * .36, r * .40, r * .30]), crease=.3).move(x, .034, z)
    C_ = [crock(s * (.186 - .186 * t), .020 + .252 * t + .012, s) for s in (-1, 1) for t in np.linspace(.07, .84, 6)]; fin = [crock(0, .290, s, .021) for s in (-1, 1)] + [ball(.0125, .0125, .020, 14).move(0, .034, .322), sweep([(0, .034, .262), (0, .034, .300), (0, .034, .346)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [[.0120, .012], [.0090, .009], [.0010, .001]], up=(0, 1, 0), crease=.9)]; b.wood(add(C_ + fin), W1, 3, .5)
    for s, zb, zt in ((-1, -.262, .066), (1, -.186, .066)):      # the posts with their pinnacles, the feet burnt through
        P = np.stack([np.full(16, s * .190), np.full(16, .030), np.linspace(zb, zt, 16)], 1); m = sub(sweep(P, [(-1, -.8), (-.8, -1), (.8, -1), (1, -.8), (1, .8), (.8, 1), (-.8, 1), (-1, .8)], .0205, up=(0, 1, 0), crease=.9), 2); m.V[:, 2] += np.where(m.V[:, 2] < zb + .004, .016 * noise(m.V * 90, 4 + s) + .5 * (m.V[:, 0] - s * .19), 0); m.T = m.V[:, [2, 0, 1]].copy(); cracked(b, m, lambda x: b.wood(x, W2, 2.4, .4), 13., .10, 9 + s, lambda v, zb=zb: np.clip((zb + .085 - v[:, 2]) / .07, 0, 1), (VIO, VIOL), (1., 1.2))
        b.wood(add([mould(A([(s * .190 - .030, z_), (s * .190 + .030, z_)]), h_, .0270, .030) for z_, h_ in ((zt, .0070), (zt + .012, .0045), (zt - .070, .0045))]), W1, 3, .5); b.wood(add([sweep([(s * .190, .030, zt + .014), (s * .190, .030, zt + .060), (s * .190, .030, zt + .118)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [[.0170, .0170], [.0110, .0110], [.0008, .0008]], up=(0, 1, 0), crease=.9)] + [crock(s * .190 + g * w_, zt + z_, g, .0090) for z_, w_ in ((.030, .012), (.056, .008), (.080, .005)) for g in (-1, 1)] + [ball(.0066, n=10).move(s * .190, .030, zt + .118)]), W2, 3, .5)
    # the grille: laths crossed on the slant, pinned where they meet, broken out low on the right
    G_ = []; hole = sg.Polygon([(.030, -.40), (.044, -.150), (.020, -.112), (.066, -.086), (.090, -.110), (.140, -.080), (.20, -.40)]); clip = sg.Polygon(np.concatenate([ao, [(.142, -.170), (-.142, -.170)]]) + (0, z0)).difference(hole); K = []
    for sgn, yy in ((1, .0200), (-1, .0275)):
        for c in np.arange(-.40, .40, .0420):
            l = sg.LineString([(c - .3 * sgn, -.3 + z0 + .02), (c + .3 * sgn, .3 + z0 + .02)]).intersection(clip)
            for g in (l.geoms if hasattr(l, 'geoms') else [l]):
                if g.is_empty or g.length < .018: continue
                p0, p1 = A(g.coords[0]), A(g.coords[-1]); G_.append(sub(sweep([(p0[0], yy, p0[1]), (p1[0], yy, p1[1])], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [[.0062, .0036]] * 2, up=(0, 1, 0), crease=.9), 1))
    b.wood(add(G_[::2]), ('#7a5a42', '#3e2a1e'), 3, .5); b.wood(add(G_[1::2]), ('#6c4e3a', '#362419'), 3, .5)
    rail = box(-.205, .092, .010, .046, -.248, -.206, .003, (12, 2, 2), .0022, 4, 20); rail.V[:, 0] += np.where(rail.V[:, 0] > .07, .020 * noise(rail.V * 70, 5), 0); b.wood(sub(rail, 1), W1, 2.2, .4)
    b.iron(add([rbox(.082, .006, .046, .002, (4, 1, 3), .0006, 3).move(-.060, .050, -.227)]), .15, ('#767480', '#5a4036'), .5); b.paint(rbox(.046, .0022, .0088, .0009).move(-.060, .0530, -.227), '#060408', ink=.4, shine=0); b.steel(add([ball(.0046, .0036, .0046, 9).move(-.060 + sx * .034, .0530, -.227 + sz * .017) for sx in (-1, 1) for sz in (-1, 1)]), 0, ('#a0a0ac', '#4a4048')); 
    laid(b, k0, lambda m: m.rot('x', -13).rot('y', -7).move(-.004, .060, -.040)); lo_ = min(p[0].V[:, 1].min() for p in b.parts[k0:]); laid(b, k0, lambda m: m.move(0, -lo_, 0))
    b.wood(low(add([box(-.235, .200, 0, .046, .0, .052, .004, (14, 2, 2), .0030, 7, 14).rot('y', -3).move(.010, 0, .176), box(-.190, .235, .0, .044, .0, .040, .004, (14, 2, 2), .0030, 8, 14).rot('y', 6).move(-.020, .044, .200)])), W2, 2.2, .4)      # a step of the booth, under it
    T = Top([p[0] for p in b.parts[k0:] if p[1] != 'emit'], .004); up_ = lambda x, z, h=.0060: (x, float(T(x, z)) + h, z); V1 = ('#6a3ca0', '#38205c')
    P = [(-.232, .006, -.210), (-.205, .012, -.130), up_(-.200, -.060, .010), up_(-.180, .010), up_(-.130, .050, .008), up_(-.050, .062, .012), up_(.040, .036, .010), up_(.095, -.020, .010), up_(.128, -.090, .006), (.150, .014, -.160), (.176, .006, -.215), (.205, .006, -.262)]; S = ribbon(P, .056, .0034, (.60, 0, .80), .0028, 2, 13); b.cloth(S, V1, 700, .10); SP = smooth_path(P, 7); C2 = Cling([S], .003)
    def cross(s, l=.020):
        o = on_path(SP, s); d = on_path(SP, min(s + .012, 1)) - on_path(SP, s - .012); d /= np.linalg.norm(d); w = A((.60, 0, .80)); w = w - d * (w @ d); w /= np.linalg.norm(w); L = []
        for a, e_, r in ((d * -l * 1.2, d * l * .8, .0034), (w * -l * .62, w * l * .62, .0034)): L.append(tube(C2(o + a + (e_ - a) * np.linspace(0, 1, 9)[:, None] + (0, .010, 0), .0010), r, 5))
        return add(L)
    b.cloth(add([cross(s, l) for s, l in ((.10, .022), (.50, .020), (.90, .024))]), ('#eee2c4', '#a89468'), 900, 0, ink=.5)
    e = [C2(SP + s * A((.60, 0, .80)) * .024 + (0, .004, 0), .0008)[4:-4] for s in (-1, 1)]; b.cloth(add([tube(x, .0016, 5) for x in e]), ('#d8bc6a', '#8a6a30'), 900, 0, ink=.2); FR = []
    for o, d in ((SP[0], SP[0] - SP[2]), (SP[-1], SP[-1] - SP[-3])):
        d = d * (1, 0, 1); d /= np.linalg.norm(d); w = A((.60, 0, .80)); w = w - d * (w @ d); w /= np.linalg.norm(w)
        for u in np.linspace(-.026, .026, 12): p0 = o + w * u; FR.append(tube([p0, p0 + d * .012 + (0, .001, 0), p0 + d * q.uniform(.018, .032) + w * q.normal() * .003 - (0, .002, 0)], [.0021, .0024, .0010], 5))
    b.cord(low(add(FR)), ('#d8bc6a', '#8a6a30'))
    for x, z, h, w, s, l in ((.040, .220, .125, .0185, 3, (.25, .5)), (.090, .150, .095, .0150, 5, (.3, .5)), (-.186, .150, .080, .0125, 7, (-.2, .5)), (.020, -.090, .072, .0125, 9, (.2, .6)), (-.150, .092, .060, .0100, 12, (-.1, .5))): vflame(b, up_(x, z, -.004), h, w, s, l)
    b.grains([(.05, 0, -.180), (.10, 0, -.215), (.07, 0, -.250)], (.016, .022, .016), .004, ('#4a4648', '#221f24'), 36, .0030, 5, 'stone', .7)


# ==== the White Silence
@model('rx_cold_star', turn=0, size=1.12)
def _(b):
    """the Cold Star: a splinter of the black disc, its rim still burning white, the frost standing off it in tongues; nothing shines on its face. The pale stones that went round it lie where they fell; the Tooth that went with them is not among them"""
    q = rng(8); R = .262; c0 = A((0, -.105)); a = np.radians(np.linspace(8, 172, 60)); O = np.stack([np.cos(a) * R, np.sin(a) * R], 1) + c0; brk = [(-.262, -.066), (-.196, -.030), (-.170, -.078), (-.104, -.050), (-.078, -.128), (-.030, -.112), (.012, -.196), (.040, -.120), (.090, -.134), (.112, -.060), (.168, -.072), (.206, -.020), (.262, -.066)]; pg = sg.Polygon(np.concatenate([O, brk[1:-1]])).buffer(0); H = .052
    m = slab(pg, H, .006, .0002, .0066, 3, .0012); m.crease = .9; m.V[:, 1] -= .0; rimd = lambda v: np.hypot(v[:, 0] - c0[0], v[:, 2] - c0[1]) - R; low_ = lambda v: H - .004 - v[:, 1]
    top, side = split(m, lambda v: np.maximum(H - .0030 - v[:, 1], np.where(v[:, 1] < .001, -1, -1))); b.add(top, 'plain', '#030306', '#020203', (0, 0, 0), shine=0, ink=.6)
    # the break: glass as black as the face, but it takes the light, and there are far lights in it
    side.V[:, [0, 2]] += (.0075 * np.stack([noise(side.V * A((38, 60, 38)), 5), noise(side.V * A((38, 60, 38)), 6)], 1)) * ((side.V[:, 1] > .004) & (side.V[:, 1] < H - .006) & (rimd(side.V) < -.012))[:, None]; b.add(side, 'food', '#2a3a62', '#0c1226', (.02, .5), shine=1.6, gloss=22, ink=.7); S_ = skin(side, .006, 4)[0]; S_ = S_[(rimd(S_) < -.02) & (S_[:, 1] > .008) & (S_[:, 1] < H - .008)]; b.glow(add([ball(r, n=6).move(*S_[i]) for i, r in zip(q.integers(0, len(S_), 46), q.uniform(.0008, .0022, 46))]), '#dfeaff', 1.3, ink=0)
    E_ = np.asarray(pg.exterior.segmentize(.006).coords); E_ = E_[np.hypot(*(E_ - c0).T) < R - .006]; b.glow(add([tube([(x0, H + .0002, z0), (x1, H + .0002, z1)], .0011, 4) for (x0, z0), (x1, z1) in zip(E_[:-1], E_[1:]) if np.hypot(x1 - x0, z1 - z0) < .012]), '#8fb4e8', .7, ink=0)
    CR = [];                              # frost working in from the rim, and two cracks from the break
    for _ in range(46):
        an = np.radians(q.uniform(12, 168)); l = q.uniform(.012, .052) * (1 if q.random() < .8 else 1.6); u = -A((np.cos(an), np.sin(an))); s = A((-u[1], u[0])) * q.normal() * .35; p = c0 - u * (R - .002); t = np.linspace(0, 1, 6); CR.append(tube(np.stack([p[0] + (u[0] + s[0] * t) * l * t, np.full(6, H + .0004), p[1] + (u[1] + s[1] * t) * l * t], 1), .0017 * (1 - t) + .0003, 4))
    for P in ([(.040, -.120), (.030, -.070), (.052, -.034), (.040, .006), (.056, .040)], [(-.078, -.128), (-.088, -.076), (-.072, -.040), (-.086, -.004)], [(.030, -.070), (.004, -.046), (-.004, -.018)]): CR.append(tube([(x, H + .0002, z) for x, z in P], np.linspace(.0020, .0004, len(P)), 4))
    b.glow(add(CR), '#c4dcf4', .85, ink=0)
    W, W2, W3 = [], [], []; aa = np.radians(np.linspace(9, 171, 90)); band = lambda th, y, dr=0: tube(np.stack([np.cos(aa) * (R + dr) + c0[0], np.full(90, y), np.sin(aa) * (R + dr) + c0[1]], 1), th * (1 + .25 * np.sin(aa * 31) * np.sin(aa * 13 + 1)), 7); W.append(band(.0125, H * .55)); W.append(band(.0085, H * .95, .001)); W3.append(band(.0120, .012, .002))
    for k in range(150):                  # the tongues: they rise off the rim, lean one way and curl
        an = np.radians(q.uniform(8, 172)); u = A((np.cos(an), 0, np.sin(an))); s = np.cross((0, 1., 0), u); big = q.random() < .20; l = q.uniform(.060, .105) if big else q.uniform(.022, .055); cu = (1 if np.sin(an * 5 + 1) > 0 else -1) * q.uniform(.2, 1.1) + q.normal() * .2; y0 = q.uniform(.010, H * .98); t = np.linspace(0, 1, 9); P = A((c0[0], 0, c0[1])) + u * (R - .002) + (0, y0, 0) + u * (l * (t - .30 * t ** 3))[:, None] + s * (cu * l * .55 * t ** 2)[:, None] + A((0, 1, 0)) * (l * q.uniform(-.1, .45) * t)[:, None]; [W, W2, W3][k % 3].append(tube(P, (.0062 if big else .0044) * (1 - t) ** .75 + .0003, 5))
    b.glow(add(W), '#f6fbff', 1.35, ink=.5); b.glow(add(W2), '#dcebfa', 1.05, ink=.6); b.add(low(add(W3)), 'sheet', '#cfe2f4', '#7f9fc0', (0, 0, 0), shine=.5, ink=.6)
    laid(b, 0, lambda m: m.rot('x', -24).rot('y', 6).move(0, .066, .010)); [low(p[0]) for p in b.parts]; tp = Top([p[0] for p in b.parts], .005)
    def rock(x, z, r, k, y=0.): m = ball(r, r * .66, r * .82, 7, r * .26, k).rot('y', k * 47).rot('z', q.normal() * 14); m.crease = .93; return low(drop(m, y).move(x, 0, z), y + .0002)
    ice1, ice2 = [], []
    for k in range(3): x, z = ((-.130, .150), (.020, .176), (.150, .146))[k]; (ice1 if k % 2 else ice2).append(rock(x, z, .056, k + 3))      # the ice it broke, under it
    for k, an in enumerate(np.linspace(186, 356, 27)): u = np.radians(an + q.normal() * 2.2); rr = q.uniform(.272, .300) if k % 4 else .240; (ice1 if q.random() < .5 else ice2).append(rock(np.cos(u) * rr, .010 + np.sin(u) * rr * .74, q.uniform(.0070, .0210), k + 9))
    b.add(add(ice1), 'sheet', '#c2d6e6', '#6c8cab', (0, 0, 0, .2), shine=1.0, gloss=16); b.add(add(ice2), 'sheet', '#a2bbd0', '#54728f', (0, 0, 0, .2), shine=1.0, gloss=16); snow(b, (-.060, -.166), (.060, .020), .010, 3, 30); snow(b, (.130, -.140), (.050, .018), .010, 5, 26)


@model('rx_unspoken_bear', turn=0, size=1.14)
def _(b):
    """the Unspoken Bear: one forepaw, black claws as long as a hand, the white fur hung with ice; the void has bitten the arm off clean and taken a second bite from its side; the hunters' necklace of seal teeth and the spear that broke on her"""
    q = rng(4); d = A((-.88, 0, -.475)); s = A((.475, 0, -.88)); at = lambda l, w, y: d * l + s * w + A((0, y, 0)); B1, r1 = at(-.236, .010, .092), .100; B2, r2 = at(-.070, -.114, .070), .064      # l: toward the claws, w: across
    toes = [(at(.150, w, .036), .0300 - .0022 * abs(k - 2)) for k, w in enumerate((-.078, -.040, .000, .040, .078))]; toes = [(p + d * (-.016 * abs(k - 2) ** 1.3), r) for k, (p, r) in enumerate(toes)]
    f0 = lambda p: smin(smin(s_cap(p, at(-.230, 0, .076), at(.000, 0, .062), .078, .064), s_ell(p, at(.070, 0, .048), (.092, .046, .082)), .05), np.min([s_ell(p, c, (r * 1.15, r * .95, r)) for c, r in toes], 0), .018); bite = lambda p: np.maximum(r1 - np.linalg.norm(p - B1, axis=-1), r2 - np.linalg.norm(p - B2, axis=-1)); f = lambda p: np.maximum(f0(p) + .0014 * noise(p * 40, 3), bite(p))
    m = low(body(f, (-.250, -.003, -.180), (.300, .165, .215), .0052)); bl, sk = split(m, lambda v: -bite(v) - .0026); bl, sk = (sk, bl) if bite(sk.V).mean() > bite(bl.V).mean() else (bl, sk); b.add(bl, 'plain', '#040307', '#020203', (0, 0, 0), shine=0, ink=.7); b.add(sk, 'sheet', '#8c9db0', '#4e6076', (0, 0, 0), shine=.1, ink=.8)
    ring = []                             # the rim of each bite, sharp as a punch
    P, N = skin(sk, .0085, 3); mid = d * np.clip(P @ d, -.24, .10)[:, None] + (0, .045, 0); N = N * np.where(np.sum(N * (P - mid), 1) < 0, -1, 1)[:, None]; l = P @ d; w = P @ s; ok = (P[:, 1] > .010) & (bite(P) < -.004) & (N[:, 1] > -.55); P, N, l, w = P[ok], N[ok], l[ok], w[ok]; D = d[None] * 1.0 + s[None] * (w / .085 * .55)[:, None] - A((0, 1., 0)) * np.clip(np.abs(w) / .075, 0, 1)[:, None] * .55; D = D - N * np.sum(D * N, 1)[:, None]; L = np.where(l > .10, .020, np.where(l > .03, .034, .056)); tip = P + D / np.linalg.norm(D, axis=1)[:, None] * L[:, None] * 1.3; ok = (bite(tip) < .002) & (l < .160); o = np.argsort(-l[ok]); fur(b, locks(P[ok][o], N[ok][o], D[ok][o], L[ok][o], np.where(L[ok][o] > .05, .0100, .0072), 7, .25, .6, 7, .40), WHITE)
    P, N = skin(sk, .021, 8); w = P @ s; l = P @ d; ok = (P[:, 1] > .012) & (P[:, 1] < .060) & (np.abs(w) > .050) & (l < .02) & (bite(P) < -.02); sg_ = np.sign(w[ok])[:, None]; n = s[None] * sg_; D = n * .75 - A((0, 1., 0)) * .35 + d * .25; fur(b, locks(P[ok], np.tile(A((0, 1., 0)), (ok.sum(), 1)), D, .060, .0110, 7, .5, .4, 9), WHITE)      # the long hanging fringe of the arm
    C1, C2 = [], []
    for k, (p, r) in enumerate(toes): w = (k - 2) * .20; u = d + s * w; u /= np.linalg.norm(u); L_ = .098 - .006 * abs(k - 2); t = np.linspace(0, 1, 14); Q = p + u * (r * .55) + u * (L_ * t)[:, None] + A((0, 1, 0)) * (.022 * np.sin(t * 2.3) - .030 * t ** 2 + .006)[:, None]; C1.append(low(sweep(Q, [(np.cos(c) * .82, np.sin(c) * (1.1 if np.sin(c) > 0 else .8)) for c in np.linspace(0, TAU, 15)[:-1]], np.interp(t, [0, .2, .75, 1], [.0140, .0142, .0075, .0008]), up=(0, 1, 0), crease=.4))); C2.append(low(tube(Q[1:-1] + (0, .0118 * 1, 0) * (1 - t[1:-1, None]) ** .55 + s * .003, np.sin(np.linspace(.15, 3.0, 12)) * .0019 + .0002, 5)))
    b.add(add(C1), 'food', '#4a4c58', '#17181f', (.04, .4), shine=1.5, gloss=20); b.paint(add(C2), '#a8b4c4', ink=0)
    T = Top([m], .004); IC = []
    for k in range(17): sgn = 1 if k % 3 else -1; l_ = q.uniform(-.20, .03); w = sgn * q.uniform(.078, .092); p = at(l_, w, q.uniform(.020, .040)); IC.append((p, s * sgn * .8 + d * .15 + A((0, -.30, 0)), q.uniform(.034, .070), .0062)) if bite(p[None])[0] < -.012 else None
    ices(b, IC)
    # the hunters' necklace, slipped down round the wrist
    e = np.linspace(0, TAU, 60)[:-1]; W_ = np.stack([at(-.006 + .016 * np.sin(a), np.cos(a) * .078, .060 + np.sin(a) * .063) for a in e]); W_ = W_[(W_[:, 1] > .008)]; W_ = W_[np.argsort(W_ @ s)]; b.leather(tube(smooth_path(W_[::3], 5), .0042, 7), ('#6a4c34', '#3a281a')); TT, BB = [], []
    for k, i in enumerate(np.linspace(2, len(W_) - 3, 13).astype(int)):
        p = W_[i]; n = p - at(-.006, 0, .055); n /= np.linalg.norm(n); u = d * .92 - A((0, .30, 0)) + n * .25; u /= np.linalg.norm(u); L_ = q.uniform(.030, .042); t = np.linspace(0, 1, 7); TT.append(tube(p + n * .004 + u * (L_ * t)[:, None] + n * (.005 * np.sin(t * 3))[:, None], np.interp(t, [0, .3, 1], [.0046, .0062, .0008]), 8)); BB.append(ball(.0060, n=9).move(*(p + n * .0035)))
    b.bone(add(TT), ('#e2cf9e', '#8a7446'), shine=.6); b.bone(add(BB), ('#b08a54', '#6a4c28'))
    # the spear: its haft snapped, the ivory head still lashed on
    F = lambda p0, p1, r, n=14: sweep(A(p0) + (A(p1) - A(p0)) * np.linspace(0, 1, n)[:, None], circle(12), r); h1 = sub(F((.292, .013, -.060), (.106, .013, -.170), .0110), 1); u = A((-.186, 0, -.110)); u /= np.linalg.norm(u); h1.V += u * (np.where((h1.V - A((.106, 0, -.170))) @ u > -.004, .020 * noise(h1.V * 120, 3), 0))[:, None]; b.wood(low(h1), ('#8a6844', '#4c3520'), 2.4, .4)
    h2 = sub(F((.074, .013, -.206), (-.020, .013, -.222), .0110, 9), 1); h2.V += A((1., 0, .2)) * (np.where(h2.V[:, 0] > .070, .022 * noise(h2.V * 120, 5), 0))[:, None]; b.wood(low(h2), ('#8a6844', '#4c3520'), 2.4, .4); sp = slab(sg.Polygon([(-.012, -.010), (.016, -.017), (.060, -.012), (.108, 0), (.060, .012), (.016, .017), (-.012, .010)]), .016, .004, .0004, .0040, 3, .0070).rot('y', 171).move(-.034, .005, -.2225); b.bone(sp, ('#e8dcbc', '#94835c'), shine=.7); b.cord(add([hoop(A([(-.034, .013, -.2225), (-.020, .013, -.222), (-.006, .013, -.2205)]) + (k * .0066, 0, 0), .0125, 1, 1.0, .0032, 16) for k in range(-2, 4)]), ('#a08a62', '#5e4c30'))
    snow(b, (.180, .135 + .06), (.060, .020), .012, 3, 34); snow(b, (-.215, .060), (.050, .030), .012, 5, 34)


@model('rx_hearth_grandmother', turn=0, size=1.14)
def _(b):
    """the Hearth Grandmother: her bone needle, as long as an arm, run through the hem of her great coat: white fur, the band of triangles, two rows of bone beads, the fringe hung with ice; her thimble, her crescent knife (none of her masks: they are faces)"""
    q = rng(9)
    def lay_(v):                          # the hem is made flat (x along it, z up the coat), then given its folds and its bend, and its right end is turned back
        x, y, z = v.T; e = np.clip((x - .150) / .10, 0, 1); h = .018 + .022 * np.sin(x * 21 + 1.1) * (1 - .3 * e) + .010 * np.sin(x * 9 + z * 14) + .012 * np.clip(z / .15, 0, 1) + .030 * np.exp(-((x + .02) / .05) ** 2) * np.clip((z + .04) / .1, 0, 1); zz = z + .52 * x ** 2 - .020; return np.stack([x * .98 + .012 * np.sin(z * 18), y + np.maximum(h, .003), zz], 1)
    def D(m): m.T = m.V.copy(); m.V = lay_(m.V); return m
    X = .272; O = [(-X, -.104), (X, -.104), (X - .004, -.02), (X + .010, .030), (X - .014, .074), (.200, .092), (.176, .122), (.130, .106), (.090, .134), (.040, .118), (-.010, .142), (-.060, .120), (-.110, .138), (-.160, .108), (-.210, .116), (-.240, .070), (-X, .040)]; sh = tk.sheet(tk.ragged(O, .016, .0024, 4), 0, .0060, lambda x, z: 0 * x, .0046, 4); sh.V[:, 1] -= sh.V[:, 1].min()
    zz = lambda v: v[:, 2]; furz, bnd = split(sh, lambda v: -.008 - zz(v)); d1, r1 = split(bnd, lambda v: -.072 - zz(v)) ; 
    tri = lambda v: (zz(v) + .068) / .030 - (1 - 2 * np.abs((v[:, 0] / .0300) % 1 - .5)); inb = lambda v: np.maximum(np.maximum(-.066 - zz(v), zz(v) + .040), 0)
    lt, dk = split(d1, lambda v: np.maximum(np.maximum(-.067 - zz(v), zz(v) + .0385), tri(v)) * 60) if False else split(d1, lambda v: np.where((zz(v) > -.0675) & (zz(v) < -.0385), tri(v), np.where((zz(v) > -.0300) & (zz(v) < -.0120), np.sin(v[:, 0] * 262) * np.sin((zz(v) + .0300) * 349), .5)))
    b.leather(D(furz), ('#9aa4ae', '#5a6672')); b.leather(D(dk), ('#40444e', '#1f222a'), ink=.6); b.leather(D(lt), ('#d6d4cc', '#8c8a84'), ink=.15); b.leather(D(r1), ('#8a94a0', '#4e5864'), ink=.5)
    up3 = lambda x, z, y=.0062: lay_(A([(x, y, z)]))[0]; b.bone(add([ball(.0052, n=9).move(*up3(x, z0, .0095)) for z0 in (-.0770, -.0340) for x in np.arange(-X + .008, X - .004, .0128)]), ('#ece0c0', '#94835c'), shine=.6)
    n = lambda k: np.tile(A((0, 1., 0)), (k, 1)); k = 150; x = q.uniform(-X + .004, X - .004, k); z = q.uniform(-.108, -.084, k); P = lay_(np.stack([x, np.full(k, .0050), z], 1)); D_ = np.stack([q.normal(size=k) * .18, np.full(k, -.10), np.full(k, -1.)], 1); fur(b, locks(P, n(k), D_, .050, .0088, 7, .30, .8, 5), WHITE)      # the fringe
    k = 620; x = q.uniform(-X, X, k); z = q.uniform(.016, .138, k); o = np.argsort(z); x, z = x[o], z[o]; pg = sg.Polygon(O).buffer(.003); on = shapely.contains_xy(pg, x, z); x, z = x[on], z[on]; k = len(x); P = lay_(np.stack([x, np.full(k, .0055), z], 1)); D_ = np.stack([q.normal(size=k) * .30 + .35 * np.sin(x * 21), np.full(k, .05), np.full(k, -1.)], 1); fur(b, locks(P, n(k), D_, .040, .0086, 7, .10, .9, 6), WHITE)
    x = np.linspace(-X + .01, X - .02, 60); P = lay_(np.stack([x, np.full(60, .004), np.interp(x, *zip(*sorted(O[2:]))) - .004], 1)); fur(b, locks(P, n(60), np.stack([q.normal(size=60) * .4, np.full(60, -.2), np.full(60, 1.)], 1), .034, .0084, 7, .5, .8, 8), WHITE)      # and the torn side
    ices(b, [(up3(x, -.146, .004), (.06 * np.sin(k), -.12, -1), l, .0066) for k, (x, l) in enumerate(((-.226, .050), (-.170, .066), (-.112, .044), (-.052, .070), (.018, .052), (.082, .074), (.146, .046), (.204, .058)))])
    T = Top([p[0] for p in b.parts], .004); u = A((.86, 0, .50)); u /= np.linalg.norm(u); o = A((-.010, 0, -.006)); t = np.linspace(0, 1, 40); L = .60; Q = o + u * ((t - .56) * L)[:, None]; hy = np.array([float(T(a_, c_)) for a_, c_ in Q[:, [0, 2]]]); yl = np.interp(t, [0, .30, .50, .62, 1], [.012, .052, .044, .052, .080]); Q[:, 1] = yl; r = np.interp(t, [0, .06, .5, .86, .93, 1], [.0004, .0050, .0115, .0135, .0130, .0070]); nd = sweep(Q, [(np.cos(c) * 1.12, np.sin(c) * .86) for c in np.linspace(0, TAU, 17)[:-1]], r, up=(0, 1, 0), crease=.3); roughen(nd, .0007, 34, 3); b.bone(nd, ('#eadcb4', '#94804f'), shine=.9, gloss=14)
    si = np.cross(u, (0, 1., 0)); b.paint(add([tube(Q[i0:i1] + (0, 1, 0) * (r[i0:i1] * .86 + .0002)[:, None] + si * w, np.sin(np.linspace(.1, 3.04, i1 - i0)) * .0011, 4) for i0, i1, w in ((9, 20, .002), (22, 33, -.003), (14, 27, -.005))]), '#8a744a', ink=0); ey = Q[36]; b.paint(tube([ey - u * .017 + (0, r[36] * .87, 0), ey + u * .011 + (0, r[37] * .80, 0)], [.0030, .0026], 6), '#2a2016', ink=0, shine=0)      # its eye is a long slit
    co = ('#d8c496', '#86704a'); th = smooth_path([ey + (0, .012, 0), ey + u * .034 + si * -.020 + (0, .004, 0), (.268, .060, .196), (.224, .030, .222), (.150, .012, .214), (.080, .008, .232), (.000, .008, .208), (-.070, .008, .226), (-.130, .008, .196)], 9); b.cord(add([tube(th, .0036, 7), tube(smooth_path([ey - (0, .010, 0), ey - u * .006 + si * .016 + (0, .004, 0), ey + (0, .013, 0)], 5), .0036, 7)]), co)
    st = []                               # the stitches it has just made, over the border
    for k in range(9): x0 = -.250 + k * .017; st.append(tube([up3(x0, -.018, .0070), up3(x0 + .006, -.008, .0120), up3(x0 + .010, .004, .0080)], .0022, 5))
    b.cord(add(st), co)
    k0 = len(b.parts); th_ = lathe([(.0185, 0), (.0190, .003), (.0175, .006), (.0160, .026), (.0125, .034), (.0060, .0375), (.0001, .038)], 26); b.bone(th_, ('#d8c08a', '#7e683c'), shine=.7); b.paint(add([ball(.0013, n=5).move(np.cos(a) * rr, h, np.sin(a) * rr) for h, rr in ((.011, .0176), (.0165, .0171), (.022, .0166)) for a in np.linspace(0, TAU, 17)[:-1] + h * 60]), '#4a3820', ink=0); laid(b, k0, lambda m: m.rot('z', 9).move(-.222, .001, -.172)); laid(b, k0, low)
    k0 = len(b.parts); a = np.linspace(np.radians(200), np.radians(340), 24); pl = sg.Polygon(np.concatenate([np.stack([np.cos(a) * .062, np.sin(a) * .056], 1), [(.020, .004), (-.020, .004)]])); bl = slab(pl, .0060, 0, .0003, .0040, 3, .0030); e1, e2 = split(bl, lambda v: np.hypot(v[:, 0] / .062, v[:, 2] / .056) - .86); b.steel(e1, 0, ('#8e96a4', '#4a5260')); b.steel(e2, 0, ('#dfe6f0', '#848a96'), shine=1.4, ink=.4); b.iron(rbox(.016, .008, .022, .002).move(0, .005, .012), 0); b.bone(low(tube(smooth_path([(-.042, .010, .030), (-.020, .012, .026), (.020, .012, .026), (.042, .010, .030)], 5), .0098, 12)), ('#e2d2a8', '#8a744a'), shine=.6); laid(b, k0, lambda m: m.rot('y', 24).move(.190, .001, -.176))
    snow(b, (-.200, .165), (.060, .022), .012, 3, 34); snow(b, (.050, -.190), (.050, .016), .010, 6, 28)
