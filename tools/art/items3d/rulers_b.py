"""The rulers' things, second half (2026-12-24): Pyre, Silence, Garden, Spire, Sky, Hive. `rx_<ruler>` as in rulers.py, which loads this file at its end.
Solids all round: they lie on the floor after the fight and stand as trophies in the church, so no side is empty. Never the world's Tooth: where it sat is an empty setting. No eyes.
Makers here: skin/Top (points on a body, its height), bolt (branching burns over a body), vflame (black fire, violet edge), fur, leafage, rose, bracket (ruffled fungus), leaf (gold cracked over black)."""
from rulers import *
import kit
from geo import newpid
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


def vflame(b, at, h, w, seed=1, lean=(0, .35), k=4):
    """the black fire of the Pyre: licks of black that give no light, a thin violet edge on each, bits torn off above"""
    q = rng(seed); K, E = [], []; a = np.linspace(0, TAU, 37)[:-1]
    def lick(o, hh, ww, foot=.16):
        t = np.linspace(0, 1, 19); ph, cu = q.uniform(0, 6), q.uniform(.8, 1.25); sw = np.sin(t * 5.6 * cu + ph) - np.sin(ph); P = o + np.stack([lean[0] * hh * t ** 1.3 + sw * hh * .085 * (.3 + t), hh * t * (1 - .10 * t), lean[1] * hh * t + np.cos(t * 4.6 + ph) * hh * .05 * t], 1); r = ww * np.interp(t, [0, .10, .26, .45, .65, .82, 1], [foot, .74, 1, .78, .44, .19, .008]) * (1 + .10 * np.sin(t * 13 + ph)); ed = .60 + .40 * np.abs(np.cos(a * 1.5 + .4)) ** 5
        m = sweep(P, np.stack([np.cos(a) * ed, np.sin(a) * ed], 1), np.stack([r, r * .80], 1), up=(0, 0, 1), twist=q.uniform(-2, 2), crease=.2); T0 = m.T.copy(); m.T[:, 0] = np.concatenate([np.tile(ed, len(P)), [0, 0]]); e_, bk = split(m, lambda v, M=m: .945 - M.T[:, 0]); m.T = T0; K.append(bk); E.append(e_)
    for j in range(k): lick(A(at) + A((0 if j == 0 else (-1) ** j * w * q.uniform(.8, 1.5), 0, q.uniform(-.5, .5) * w)), h * (1 if j == 0 else q.uniform(.38, .74)), w * (1 if j == 0 else q.uniform(.45, .75)))
    for j in range(2): lick(A(at) + A((lean[0] * h * .9 + q.normal() * w * 1.4, h * q.uniform(.80, 1.02), lean[1] * h * .9 + q.normal() * w * .5)), h * q.uniform(.13, .20), w * q.uniform(.16, .26), .05)
    b.fire(add([x for x in K if x is not None]), '#0a0716', .8, ink=0); b.fire(add([x for x in E if x is not None]), '#7d52e8', 1.0, ink=0); b.nofit += [len(b.parts) - 1, len(b.parts) - 2]


def locks(P, N, D, L, r, n=7, sag=.35, lift=.5, seed=1, flat=.42):
    """locks of hair or fur: from the points P, along D, L long, r thick at the root; each a tongue that ends in a point -> three bodies for three tones"""
    q = rng(seed); G = [[], [], []]; t = np.linspace(0, 1, n)
    for i in range(len(P)):
        l, ri = np.atleast_1d(L)[i % np.size(L)] * q.uniform(.7, 1.25), np.atleast_1d(r)[i % np.size(r)] * q.uniform(.75, 1.25); d = D[i] / max(np.linalg.norm(D[i]), 1e-9); si = np.cross(N[i], d); c = q.normal() * .22; Q = P[i] + d * (t * l)[:, None] + N[i] * (lift * ri * np.sin(t * np.pi * .8 + .3) - ri * .3)[:, None] + si * (c * l * t ** 2)[:, None] - A((0, 1, 0)) * (sag * l * t ** 2 * .5)[:, None]; w = ri * np.interp(t, [0, .25, .7, 1], [.7, 1, .62, .03]); G[int(q.integers(3))].append(sweep(Q, [(-1, -.4), (-.4, .7), (.4, .7), (1, -.4), (0, -.9)], np.stack([w, w * flat], 1), up=N[i], crease=.2))
    return [add(g) if g else None for g in G]
def fur(b, Ls, cols, kind='sheet', ink=(.55, .55, .55), tips=.16, seed=1):
    """the locks as one pelt: tones side by side without a line between them; only some tips are drawn round"""
    q = rng(seed); g = newpid(); T = [[], [], []]; X = []
    for k, m in enumerate(Ls):
        if m is None: continue
        pid = np.unique(m.P); out = np.isin(m.P, pid[q.random(len(pid)) < tips]); x = Mesh(m.V.copy(), m.F[out], m.T.copy(), m.P[out], .2); X.append((x, k)); r = Mesh(m.V, m.F[~out], m.T, crease=.2); kit.BODY[int(r.P[0])] = g; T[k].append(r)
    for k in range(3):
        for r in T[k]: b.add(low(r), kind, *cols[k], (0, 0, 0, .1), shine=.18, gloss=10, ink=ink[k])
    for x, k in X:
        if len(x.F): b.add(low(x), kind, *cols[k], (0, 0, 0, .1), shine=.18, gloss=10, ink=.8)
WHITE = (('#f2f6fa', '#aebdcd'), ('#cbd8e4', '#7f93a9'), ('#8fa2b6', '#4e6279'))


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
@model('rx_saint_unending', turn=0, size=1.04)
def _(b):
    """the Saint Unending: her halo, the only gold in that world, a third of it burst away; the black fire still eats at the break; the chain that bound her, its padlock shut (her own throat chain, where the Tooth hung, is not here)"""
    q = rng(5); R = .168; cut = sg.Polygon([(.030, -.020), (.090, .004), (.080, .040), (.150, .040), (.26, .075), (.30, -.25), (-.030, -.30), (-.052, -.150), (-.020, -.120), (-.036, -.070), (.010, -.066)]); a = np.linspace(0, TAU, 120)[:-1]; D = sg.Polygon(np.stack([np.cos(a), np.sin(a)], 1) * R); big = D.difference(cut); big = max(big.geoms, key=lambda g: g.area) if big.geom_type != 'Polygon' else big; Y = lambda x, z: .0155 + .012 * np.clip(1 - np.hypot(x, z) / R, 0, 1) ** .7
    def disc(pg, k):
        m = slab(pg, .013, .010, .0004, .0060, 3, .0030); hot, g = split(m, lambda v: -.020 + shapely.distance(cut.boundary, shapely.points(v[:, [0, 2]])) - .010 * noise(v * 40, 4)); b.brass(g, 0, GOLD, shine=.75); b.add(hot, 'food', '#2a1a1c', '#0c080c', (.05, .8), shine=.35, ink=.15); keep = lambda x, z: shapely.contains_xy(pg.buffer(-.0015), x, z); top = Top([m], .003)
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
    b.iron(add([rbox(.300, .007, .020, .002).rot('y', y_).move(*o) for y_, o in ((62, (-.040, -.0030, .020)), (-28, (-.030, -.0030, .050)))] + [ball(.0060, .0040, .0060, 9).move(x, -.0070, z) for x, z in ((-.088, -.070), (.010, .110), (-.040, .030), (-.130, .100), (.060, .000))]), 0, ('#4a4852', '#5a3a2c'), .4)      # the straps that held it, seen when it is turned
    put = lambda m: m.rot('x', -20).rot('y', 10).move(-.030, .066, .058); laid(b, k0, put); k1 = len(b.parts)
    sh = D.intersection(cut); sh = max(sh.geoms, key=lambda g: g.area) if sh.geom_type != 'Polygon' else sh; sh = sh.intersection(sg.Polygon([(.105, .055), (.30, .09), (.30, -.10), (.150, -.075), (.115, -.020)])); sh = max(sh.geoms, key=lambda g: g.area) if sh.geom_type != 'Polygon' else sh; disc(sh, 1); laid(b, k1, lambda m: m.rot('x', 4).rot('y', -26).move(.092, .004, -.060)); [low(p[0]) for p in b.parts[k1:]]
    for (p0, p1, r, s) in (((-.215, .022, .190), (.130, .026, .150), .0230, 2), ((-.060, .024, .215), (.215, .020, .085), .0200, 5), ((-.180, .060, .165), (.010, .062, .200), .0170, 8)):      # the faggots of her pyre, under it
        t = np.linspace(0, 1, 14); P = A(p0) + (A(p1) - A(p0)) * t[:, None] + np.sin(t * 7 + s)[:, None] * A((0, .004, .006)); m = sub(sweep(P, [(np.cos(c) * (1 + .10 * np.cos(c * 3 + s)), np.sin(c)) for c in np.linspace(0, TAU, 13)[:-1]], r * (1 + .10 * np.sin(t * 9 + s)), crease=.4), 1); roughen(m, .0030, 40, s); cracked(b, low(m), lambda x: b.add(x, 'wood', *CHAR, (2.4, 0, .15, .3), shine=.25), 20., .034, s, None, (VIO, VIOL), (1.0, 1.2))
    I = ('#5c5a64', '#6a4636'); b.iron(links([(-.262, .010, -.020), (-.215, .010, -.105), (-.130, .010, -.152), (-.040, .010, -.170), (.030, .010, -.160)], .0185, .0052), .2, I, .45); b.iron(links([(.072, .010, -.196), (.130, .010, -.206), (.205, .010, -.190), (.262, .010, -.130), (.272, .010, -.070)], .0185, .0052), .2, I, .45); k2 = len(b.parts)
    b.iron(add([rbox(.052, .018, .050, .005, (3, 2, 3), .0008, 3).move(0, .010, -.022), tube(smooth_path([(-.016, .010, .000), (-.018, .010, .024), (0, .010, .042), (.018, .010, .024), (.016, .010, .000)], 6), .0052, 9)]), 0, ('#6c6a74', '#6a4636'), .5); b.iron(add([rbox(.0075, .0040, .020, .001).move(0, .0200, -.025), lathe([(.0072, 0), (.0066, .0022), (.0001, .0028)], 14).move(0, .0186, -.016)]), 0, ('#1a171c', '#0c0a0e'), 0, shine=.1, ink=.3); laid(b, k2, lambda m: m.rot('y', 14).move(.048, .001, -.176))
    F = lambda x, z: (lambda v: v.V[0])(put(Mesh([(x, .018, z)], np.zeros((0, 3), int)))); [vflame(b, F(x, z), h, w, s, (lx, .55)) for x, z, h, w, s, lx in ((.022, -.028, .120, .0165, 3, .2), (.078, .026, .100, .0145, 4, .35), (-.030, -.100, .092, .0140, 6, -.1), (.142, .052, .074, .0110, 8, .4))]; vflame(b, (.180, .030, .120), .085, .013, 9, (.3, .5)); vflame(b, (-.205, .030, .195), .070, .011, 11, (-.3, .4))
    b.grains([(-.10, 0, -.120), (.02, 0, -.100), (.12, 0, -.130)], (.020, .028, .018), .004, ('#4a4648', '#221f24'), 40, .0030, 5, 'stone', .7)


@model('rx_iron_bull', turn=0, size=1.0)
def _(b):
    """the Iron Bull: the crown of its head, riveted plates, one great horn whole and the other snapped off short; the black fire still in the seams; its nose ring and chain; the end of the band of judgement"""
    I = ('#474753', '#2c2226'); I2 = ('#3b3b47', '#261d22')
    f = lambda p: smax(smin(s_ell(p, (.030, .052, .030), (.140, .062, .070)), s_ell(p, (.030, .038, -.075), (.098, .052, .130)), .040), -(p[..., 2] + .158 + .016 * noise(p * A((60, 10, 10)), 3) + .010 * np.sin(p[..., 0] * 70)), .004) + .0010 * noise(p * 26, 5)
    m = low(body(f, (-.140, -.002, -.215), (.200, .130, .120), .0052)); top = Top([m], .004); C_ = Cling([m]); b.iron(m, 0, I, .45, ham=9); [bolt(b, C_, p, e_, .0030, k, forks=4) for k, (p, e_) in enumerate((((-.050, .13, .080), (-.045, .11, -.070)), ((.150, .10, .050), (.095, .10, -.090)), ((.030, .10, -.150), (-.030, .10, -.090))))]
    st = lambda P, w, th=.0050: strip_on(lambda x, z: float(top(x, z)) - .0010, smooth_path(A([(x, 0, z) for x, z in P]), 8)[:, [0, 2]], w, th)
    B_ = [([(-.095, -.012), (-.040, -.022), (.030, -.026), (.100, -.022), (.155, -.012)], .030), ([(.030, -.030), (.031, -.080), (.030, -.140)], .026), ([(.030, .090), (.030, .030), (.030, -.020)], .026)]; b.iron(add([st(P, w) for P, w in B_]), 0, I2, .5); RV = [(x, z) for P, w in B_ for x, z in on_path(smooth_path(A([(x, 0, z) for x, z in P]), 8), np.linspace(.04, .96, int(np.linalg.norm(A(P[0]) - A(P[-1])) / .022)))[:, [0, 2]]]
    RV += [(.030 + s * x, z) for s in (-1, 1) for x, z in ((.074, -.050), (.078, -.075), (.078, -.100), (.074, -.125), (.052, .078), (.080, .064))]; b.steel(add([lathe([(.0066, 0), (.0060, .0034), (.0034, .0056), (.0001, .0062)], 12).move(x, float(top(x, z)) + (.0030 if k < len(RV) - 12 else -.0004), z) for k, (x, z) in enumerate(RV)]), 0, ('#9a9aa8', '#4a4048'), ink=.8)
    def horn(P, r, ringn, seed):
        P = smooth_path(P, 10); t = np.linspace(0, 1, len(P)); rr = np.interp(t, *zip(*r)); rib = 1 + .050 * np.maximum(0, np.sin(t * ringn * TAU)) * (t < .62); m = sweep(P, [(np.cos(c), np.sin(c) * .92) for c in np.linspace(0, TAU, 25)[:-1]], rr * rib, crease=.35); return P, rr, m
    P, rr, h = horn([(-.085, .062, .040), (-.150, .078, .046), (-.215, .090, .078), (-.258, .102, .140), (-.250, .118, .212), (-.186, .136, .262), (-.100, .150, .278)], [(0, .048), (.12, .046), (.45, .034), (.75, .019), (1, .0012)], 17, 1); b.iron(h, 0, ('#484854', '#1e1c26'), .5, shine=1.3, gloss=18)
    b.paint(add([hoop(P, rr, i, 1.012, .0013) for i in range(6, 36, 3)]), '#0c0b10', ink=0)
    P2, r2, h2 = horn([(.150, .062, .040), (.196, .074, .046), (.236, .086, .064), (.262, .094, .086)], [(0, .046), (.5, .043), (1, .036)], 7, 2); d2 = P2[-1] - P2[-3]; d2 /= np.linalg.norm(d2); br, h2 = split(sub(h2, 1), lambda v: -((v - P2[-1]) @ d2) - .016 + .014 * noise(v * 60, 5)); b.iron(h2, 0, ('#484854', '#1e1c26'), .5, shine=1.3, gloss=18); i_ = len(P2) - 6; b.iron(tube([P2[i_] - d2 * .004, P2[i_] + d2 * .012, P2[i_] + d2 * .015], [.038, .0365, .001], 22), 0, ('#8a8a98', '#4a4450'), .8, ham=14, shine=1.2)
    for P_, r_, i in ((P, .0515, 2), (P2, .0490, 2)): d = P_[i + 1] - P_[i - 1]; d /= np.linalg.norm(d); b.iron(tube([P_[0] - d * .008, P_[0] + d * .006, P_[i] + d * .008, P_[i] + d * .012], [r_ + .006, r_ + .005, r_, r_ - .006], 28), 0, I2, .5); u_ = np.cross(d, (0, 1, 0)); v_ = np.cross(u_, d); b.steel(add([ball(.0056, n=9).move(*(P_[i] + (u_ * np.cos(c) + v_ * np.sin(c)) * (r_ + .001))) for c in np.linspace(0, TAU, 11)[:-1]]), 0, ('#9a9aa8', '#4a4048'), ink=.8)
    ear = lambda P: sweep(smooth_path(P, 6), [(-1, 0), (0, .5), (1, 0), (0, -.35)], np.stack([np.interp(np.linspace(0, 1, 19), [0, .3, .7, 1], [.014, .036, .030, .002]), np.full(19, .014)], 1), up=(0, 1, 0), crease=.8); b.iron(low(add([ear([(.128, .052, -.020), (.176, .044, -.044), (.224, .028, -.052), (.262, .012, -.040)]), ear([(-.068, .052, -.020), (-.112, .044, -.046), (-.156, .028, -.058), (-.190, .012, -.050)])])), 0, I, .5); b.steel(add([ball(.0056, n=9).move(x, y, z) for x, y, z in ((.142, .062, -.026), (.158, .060, -.036), (-.082, .062, -.026), (-.098, .060, -.038))]), 0, ('#9a9aa8', '#4a4048'), ink=.8)      # the plate ears
    N = ('#8a8a96', '#6a4838'); k0 = len(b.parts); b.iron(ringy((0, .010, 0), .052, .0100, 'y', 44), .12, N, .6); laid(b, k0, lambda m: m.rot('x', -5).move(-.120, .003, -.165)); b.iron(links([(-.170, .012, -.150), (-.215, .012, -.110), (-.262, .012, -.070), (-.290, .012, -.010), (-.268, .012, .040)], .0215, .0062), .15, N, .5); b.iron(links([(-.076, .012, -.184), (-.020, .012, -.212), (.050, .012, -.205), (.110, .012, -.220), (.160, .012, -.228)], .0215, .0062), .15, N, .5)
    J = ribbon([(.060, float(top(.060, -.060)) + .006, -.052), (.106, float(top(.106, -.080)) + .004, -.078), (.150, .012, -.108), (.200, .005, -.138), (.246, .010, -.176), (.268, .004, -.222)], .050, .0030, (.55, 0, 1), .0012, 3); b.leather(J, ('#b09a78', '#6e5a40')); JP = smooth_path([(.060, float(top(.060, -.060)) + .006, -.052), (.106, float(top(.106, -.080)) + .004, -.078), (.150, .012, -.108), (.200, .005, -.138), (.246, .010, -.176), (.268, .004, -.222)], 7); q = rng(4); C2 = Cling([J]); W = []
    for s in np.linspace(.12, .94, 17):
        o = on_path(JP, s); d = on_path(JP, min(s + .02, 1)) - o; d /= np.linalg.norm(d); si = np.cross(d, (0, 1, 0)); si /= np.linalg.norm(si)
        for r in (-.011, .000, .011): p0 = o + si * (r - .0036); p1 = o + si * (r + .0036); W += [tube(C2([p0 + d * x + (0, .006, 0), p1 + d * x * q.uniform(.6, 1.4) + (0, .006, 0)], .0004), .00115, 4) for x in (-.0024, .0024)]
    b.paint(add(W), '#b02a22', ink=0); [vflame(b, p, h_, w, s, l) for p, h_, w, s, l in ((tuple(P2[-3]), .100, .020, 2, (.45, .6)), ((.030, float(top(.030, .085)), .085), .090, .015, 5, (.0, .7)), ((-.060, .070, .078), .066, .011, 7, (-.3, .6)))]
    b.grains([(-.04, 0, -.185), (.05, 0, -.180), (.12, 0, -.170)], (.016, .022, .016), .004, ('#6a666a', '#35323a'), 36, .0030, 5, 'stone', .7)


@model('rx_confessor', turn=0, size=.94)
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
    T = Top([p[0] for p in b.parts[k0:] if p[1] != 'emit'], .004); up_ = lambda x, z, h=.0060: (x, float(T(x, z)) + h, z); V1 = ('#5c3a88', '#2e1c4c')
    P = [(-.232, .006, -.210), (-.205, .012, -.130), up_(-.200, -.060, .010), up_(-.180, .010), up_(-.130, .050, .008), up_(-.050, .062, .012), up_(.040, .036, .010), up_(.095, -.020, .010), up_(.128, -.090, .006), (.150, .014, -.160), (.176, .006, -.215), (.205, .006, -.262)]; S = ribbon(P, .056, .0034, (.60, 0, .80), .0028, 2, 13); b.cloth(S, V1, 700, .10); SP = smooth_path(P, 7); C2 = Cling([S], .003)
    def cross(s, l=.020):
        o = on_path(SP, s); d = on_path(SP, min(s + .012, 1)) - on_path(SP, s - .012); d /= np.linalg.norm(d); w = A((.60, 0, .80)); w = w - d * (w @ d); w /= np.linalg.norm(w); L = []
        for a, e_, r in ((d * -l * 1.0, d * l * .7, .0046), (w * -l * .62, w * l * .62, .0046)): L.append(tube(C2(o + a + (e_ - a) * np.linspace(0, 1, 9)[:, None] + (0, .010, 0), .0010), r, 5))
        return add(L)
    b.cloth(add([cross(s, l) for s, l in ((.09, .028), (.50, .026), (.89, .030))]), ('#eee2c4', '#a89468'), 900, 0, ink=.5)
    e = [C2(SP + s * A((.60, 0, .80)) * .024 + (0, .004, 0), .0008)[4:-4] for s in (-1, 1)]; b.cloth(add([tube(x, .0016, 5) for x in e]), ('#d8bc6a', '#8a6a30'), 900, 0, ink=.2); FR = []
    for o, d in ((SP[0], SP[0] - SP[2]), (SP[-1], SP[-1] - SP[-3])):
        d = d * (1, 0, 1); d /= np.linalg.norm(d); w = A((.60, 0, .80)); w = w - d * (w @ d); w /= np.linalg.norm(w)
        for u in np.linspace(-.026, .026, 12): p0 = o + w * u; FR.append(tube([p0, p0 + d * .012 + (0, .001, 0), p0 + d * q.uniform(.018, .032) + w * q.normal() * .003 - (0, .002, 0)], [.0021, .0024, .0010], 5))
    b.cord(low(add(FR)), ('#d8bc6a', '#8a6a30'))
    for x, z, h, w, s, l in ((.040, .220, .125, .0185, 3, (.25, .5)), (.090, .150, .095, .0150, 5, (.3, .5)), (-.186, .150, .080, .0125, 7, (-.2, .5)), (-.150, .092, .060, .0100, 12, (-.1, .5))): vflame(b, up_(x, z, -.004), h, w, s, l)
    b.grains([(.05, 0, -.180), (.10, 0, -.215), (.07, 0, -.250)], (.016, .022, .016), .004, ('#4a4648', '#221f24'), 36, .0030, 5, 'stone', .7)


# ==== the White Silence
@model('rx_cold_star', turn=0, size=1.12)
def _(b):
    """the Cold Star: a splinter of the black disc, its rim still burning white, the frost standing off it in tongues; nothing shines on its face. The pale stones that went round it lie where they fell; the Tooth that went with them is not among them"""
    q = rng(8); R = .262; c0 = A((0, -.105)); a = np.radians(np.linspace(8, 172, 60)); O = np.stack([np.cos(a) * R, np.sin(a) * R], 1) + c0; brk = [(-.262, -.066), (-.196, -.030), (-.170, -.078), (-.104, -.050), (-.078, -.128), (-.030, -.112), (.012, -.196), (.040, -.120), (.090, -.134), (.112, -.060), (.168, -.072), (.206, -.020), (.262, -.066)]; pg = sg.Polygon(np.concatenate([O, brk[1:-1]])).buffer(0); H = .052; rimd = lambda v: np.hypot(v[:, 0] - c0[0], v[:, 2] - c0[1]) - R
    crack = sg.LineString([(.068, .3), (.060, .110), (.092, .062), (.064, .020), (.104, -.030), (.078, -.070), (.100, -.2)]); gs = sorted(pg.difference(crack.buffer(.0020)).geoms, key=lambda g: -g.area)[:2]
    for j, g in enumerate(gs):            # it broke once more as it struck: the smaller piece has slid a little way off
        k0 = len(b.parts); T_ = (lambda m: m) if j == 0 else (lambda m: m.rot('y', -4.5).move(.017, -.002, -.020)); m = slab(g, H, .006, .0002, .0066, 3 + j, .0012); m.crease = .9; top, side = split(m, lambda v: H - .0030 - v[:, 1]); b.add(top, 'plain', '#030306', '#020203', (0, 0, 0), shine=0, ink=.6)
        # the break: as black as the face, but it takes the light, in shells and steps, and there are far lights in it
        side = sub(side, 2); v = side.V; core = g.buffer(-.022); core = max(core.geoms, key=lambda x: x.area) if hasattr(core, 'geoms') else core; fl = v[:, 1] < H - .0045; n_ = shapely.get_coordinates(shapely.line_interpolate_point(core.exterior, shapely.line_locate_point(core.exterior, shapely.points(v[:, [0, 2]])))); u = v[:, [0, 2]] - n_; u /= np.maximum(np.linalg.norm(u, axis=1), 1e-6)[:, None]; w = np.clip(-(rimd(v) + .006) / .03, 0, 1) * np.where(crack.distance(shapely.points(v[:, [0, 2]])) < .012, .12, 1.) if False else np.clip(-(rimd(v) + .006) / .03, 0, 1); w = w * np.where(shapely.distance(crack, shapely.points(v[:, [0, 2]])) < .010, .12, 1.); y_ = 1 - v[:, 1] / H; st = np.floor((y_ + .22 * noise(v * A((30, 0, 30)), 5)) * 4) / 4; v[:, [0, 2]] += u * (w * fl * (.007 + .030 * np.clip(.35 * y_ + .65 * st, 0, 1) * (.7 + .5 * noise(v * A((22, 8, 22)), 6))))[:, None]; b.add(side, 'food', '#34497c', '#0c1226', (.02, .5), shine=1.7, gloss=22, ink=.7); S_ = skin(side, .006, 4)[0]; S_ = S_[(rimd(S_) < -.02) & (S_[:, 1] > .006) & (S_[:, 1] < H - .006)]; b.glow(add([ball(r, n=6).move(*S_[i] + (0, r * .5, 0)) for i, r in zip(q.integers(0, len(S_), 34), q.uniform(.0008, .0024, 34))]), '#dfeaff', 1.3, ink=0)
        E_ = np.asarray(g.exterior.segmentize(.006).coords); E_ = E_[np.hypot(*(E_ - c0).T) < R - .006]; b.glow(add([tube([(x0, H + .0002, z0), (x1, H + .0002, z1)], .0011, 4) for (x0, z0), (x1, z1) in zip(E_[:-1], E_[1:]) if np.hypot(x1 - x0, z1 - z0) < .012]), '#8fb4e8', .7, ink=0)
        lo_, hi_ = (76.5, 171.) if j == 0 else (9., 74.); CR = []      # frost working in from the rim, cracks from the break
        for _ in range(int((hi_ - lo_) * .5)):
            an = np.radians(q.uniform(lo_ + 2, hi_ - 2)); l = q.uniform(.014, .060) * (1 if q.random() < .8 else 1.7); u = -A((np.cos(an), np.sin(an))); s = A((-u[1], u[0])) * q.normal() * .35; p = c0 - u * (R - .002); t = np.linspace(0, 1, 6); L_ = np.stack([p[0] + (u[0] + s[0] * t) * l * t, np.full(6, H + .0004), p[1] + (u[1] + s[1] * t) * l * t], 1); CR.append(tube(L_, .0019 * (1 - t) + .0003, 4)); i = q.integers(1, 4); CR.append(tube([L_[i], L_[i] + A((u[0] * .7 - u[1] * .5, 0, u[1] * .7 + u[0] * .5)) * l * .35], [.0011, .0003], 4))
        for P in (([(-.078, -.128), (-.088, -.076), (-.066, -.034), (-.086, .010), (-.070, .050)], [(-.088, -.076), (-.122, -.052)], [(-.030, -.112), (-.024, -.070), (-.040, -.040)], [(.012, -.196), (.022, -.130), (.010, -.086)]) if j == 0 else ([(.168, -.072), (.160, -.030), (.176, .004)],)): CR.append(tube([(x, H + .0002, z) for x, z in P], np.linspace(.0020, .0004, len(P)), 4))
        b.glow(add(CR), '#c4dcf4', .85, ink=0)
        W, W2, W3 = [], [], []; aa = np.radians(np.linspace(lo_, hi_, int(hi_ - lo_) + 6)); band = lambda th, y, dr=0: tube(np.stack([np.cos(aa) * (R + dr) + c0[0], np.full(len(aa), y), np.sin(aa) * (R + dr) + c0[1]], 1), th * (1 + .25 * np.sin(aa * 31) * np.sin(aa * 13 + 1)), 7); W.append(band(.0125, H * .55)); W.append(band(.0085, H * .95, .001)); W3.append(band(.0120, .012, .002))
        for k in range(int((hi_ - lo_) * .95)):      # the tongues: they rise off the rim, lean one way and curl
            an = np.radians(q.uniform(lo_, hi_)); u = A((np.cos(an), 0, np.sin(an))); s = np.cross((0, 1., 0), u); big = q.random() < .20; l = q.uniform(.060, .105) if big else q.uniform(.022, .055); cu = (1 if np.sin(an * 5 + 1) > 0 else -1) * q.uniform(.2, 1.1) + q.normal() * .2; y0 = q.uniform(.010, H * .98); t = np.linspace(0, 1, 9); P = A((c0[0], 0, c0[1])) + u * (R - .002) + (0, y0, 0) + u * (l * (t - .30 * t ** 3))[:, None] + s * (cu * l * .55 * t ** 2)[:, None] + A((0, 1, 0)) * (l * q.uniform(-.1, .45) * t)[:, None]; [W, W2, W3][k % 3].append(tube(P, (.0062 if big else .0044) * (1 - t) ** .75 + .0003, 5))
        b.glow(add(W), '#f6fbff', 1.35, ink=.5); b.glow(add(W2), '#dcebfa', 1.05, ink=.6); b.add(low(add(W3)), 'sheet', '#cfe2f4', '#7f9fc0', (0, 0, 0), shine=.5, ink=.6); laid(b, k0, T_)
    laid(b, 0, lambda m: m.rot('x', -9).rot('y', 6).move(0, .034, .010)); [low(p[0]) for p in b.parts]; tp = Top([p[0] for p in b.parts], .005)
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
    P, N = skin(sk, .0070, 3); mid = d * np.clip(P @ d, -.24, .10)[:, None] + (0, .045, 0); N = N * np.where(np.sum(N * (P - mid), 1) < 0, -1, 1)[:, None]; l = P @ d; w = P @ s; ok = (P[:, 1] > .010) & (bite(P) < -.004) & (N[:, 1] > -.55); P, N, l, w = P[ok], N[ok], l[ok], w[ok]; D = d[None] * 1.0 + s[None] * (w / .085 * .55)[:, None] - A((0, 1., 0)) * np.clip(np.abs(w) / .075, 0, 1)[:, None] * .55; D = D - N * np.sum(D * N, 1)[:, None]; L = np.where(l > .10, .030, np.where(l > .03, .050, .078)) * (1 - .25 * noise(P * 22, 9)); tip = P + D / np.linalg.norm(D, axis=1)[:, None] * L[:, None] * 1.3; ok = (bite(tip) < .002) & (l < .160); o = np.argsort(-l[ok]); fur(b, locks(P[ok][o], N[ok][o], D[ok][o], L[ok][o], np.where(L[ok][o] > .055, .0068, .0054), 8, .25, .45, 7, .34), WHITE)
    P, N = skin(sk, .021, 8); w = P @ s; l = P @ d; ok = (P[:, 1] > .012) & (P[:, 1] < .060) & (np.abs(w) > .050) & (l < .02) & (bite(P) < -.02); sg_ = np.sign(w[ok])[:, None]; n = s[None] * sg_; D = n * .75 - A((0, 1., 0)) * .35 + d * .25; fur(b, locks(P[ok], np.tile(A((0, 1., 0)), (ok.sum(), 1)), D, .066, .0085, 8, .5, .4, 9), WHITE, tips=.5)      # the long hanging fringe of the arm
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
    """the Hearth Grandmother: her bone needle, as long as an arm, run through the hem of her great coat: white fur, the band of triangles, two rows of bone beads, the fringe hung with ice; a spool of sinew, her crescent knife (none of her masks: they are faces)"""
    q = rng(9)
    def lay_(v):                          # the hem is made flat (x along it, z up the coat), then given its folds and its bend, and its right end is turned back
        x, y, z = v.T; e = np.clip((x - .150) / .10, 0, 1); h = .018 + .022 * np.sin(x * 21 + 1.1) * (1 - .3 * e) + .010 * np.sin(x * 9 + z * 14) + .012 * np.clip(z / .15, 0, 1) + .030 * np.exp(-((x + .02) / .05) ** 2) * np.clip((z + .04) / .1, 0, 1); zz = z + .52 * x ** 2 - .020; return np.stack([x * .98 + .012 * np.sin(z * 18), y + np.maximum(h, .003), zz], 1)
    def D(m): m.T = m.V.copy(); m.V = lay_(m.V); return m
    X = .272; O = [(-X, -.104), (X, -.104), (X - .004, -.02), (X + .010, .030), (X - .014, .074), (.200, .092), (.176, .122), (.130, .106), (.090, .134), (.040, .118), (-.010, .142), (-.060, .120), (-.110, .138), (-.160, .108), (-.210, .116), (-.240, .070), (-X, .040)]; sh = tk.sheet(tk.ragged(O, .016, .0024, 4), 0, .0060, lambda x, z: 0 * x, .0046, 4); sh.V[:, 1] -= sh.V[:, 1].min()
    zz = lambda v: v[:, 2]; furz, bnd = split(sh, lambda v: -.008 - zz(v)); bnd = sub(bnd, 1); d1, r1 = split(bnd, lambda v: -.072 - zz(v)) ; 
    tri = lambda v: (zz(v) + .068) / .030 - (1 - 2 * np.abs((v[:, 0] / .0300) % 1 - .5)); inb = lambda v: np.maximum(np.maximum(-.066 - zz(v), zz(v) + .040), 0)
    lt, dk = split(d1, lambda v: np.maximum(np.maximum(-.067 - zz(v), zz(v) + .0385), tri(v)) * 60) if False else split(d1, lambda v: np.where((zz(v) > -.0675) & (zz(v) < -.0385), tri(v), np.where((zz(v) > -.0300) & (zz(v) < -.0120), np.sin(v[:, 0] * 262) * np.sin((zz(v) + .0300) * 349), .5)))
    b.leather(D(furz), ('#9aa4ae', '#5a6672')); b.leather(D(dk), ('#40444e', '#1f222a'), ink=.6); b.leather(D(lt), ('#d6d4cc', '#8c8a84'), ink=.15); b.leather(D(r1), ('#8a94a0', '#4e5864'), ink=.5)
    up3 = lambda x, z, y=.0062: lay_(A([(x, y, z)]))[0]; b.bone(add([ball(.0052, n=9).move(*up3(x, z0, .0095)) for z0 in (-.0770, -.0340) for x in np.arange(-X + .008, X - .004, .0128)]), ('#ece0c0', '#94835c'), shine=.6)
    n = lambda k: np.tile(A((0, 1., 0)), (k, 1)); k = 230; x = q.uniform(-X + .004, X - .004, k); z = q.uniform(-.108, -.084, k); P = lay_(np.stack([x, np.full(k, .0050), z], 1)); D_ = np.stack([q.normal(size=k) * .18, np.full(k, -.10), np.full(k, -1.)], 1); fur(b, locks(P, n(k), D_, .056, .0068, 8, .30, .6, 5), WHITE, tips=.4)      # the fringe
    k = 1000; x = q.uniform(-X, X, k); z = q.uniform(.016, .138, k); o = np.argsort(z); x, z = x[o], z[o]; pg = sg.Polygon(O).buffer(.003); on = shapely.contains_xy(pg, x, z); x, z = x[on], z[on]; k = len(x); P = lay_(np.stack([x, np.full(k, .0055), z], 1)); D_ = np.stack([q.normal(size=k) * .30 + .35 * np.sin(x * 21), np.full(k, .05), np.full(k, -1.)], 1); fur(b, locks(P, n(k), D_, .058, .0058, 8, .10, .7, 6), WHITE)
    x = np.linspace(-X + .01, X - .02, 60); P = lay_(np.stack([x, np.full(60, .004), np.interp(x, *zip(*sorted(O[2:]))) - .004], 1)); fur(b, locks(P, n(60), np.stack([q.normal(size=60) * .4, np.full(60, -.2), np.full(60, 1.)], 1), .040, .0070, 7, .5, .6, 8), WHITE, tips=.4)      # and the torn side
    ices(b, [(up3(x, -.146, .004), (.06 * np.sin(k), -.12, -1), l, .0066) for k, (x, l) in enumerate(((-.226, .050), (-.170, .066), (-.112, .044), (-.052, .070), (.018, .052), (.082, .074), (.146, .046), (.204, .058)))])
    T = Top([p[0] for p in b.parts], .004); u = A((.86, 0, .50)); u /= np.linalg.norm(u); o = A((-.010, 0, -.006)); t = np.linspace(0, 1, 40); L = .60; Q = o + u * ((t - .56) * L)[:, None]; hy = np.array([float(T(a_, c_)) for a_, c_ in Q[:, [0, 2]]]); yl = np.interp(t, [0, .30, .50, .62, 1], [.012, .052, .044, .052, .080]); Q[:, 1] = yl; r = np.interp(t, [0, .06, .5, .86, .93, 1], [.0004, .0050, .0115, .0135, .0130, .0070]); nd = sweep(Q, [(np.cos(c) * 1.12, np.sin(c) * .86) for c in np.linspace(0, TAU, 17)[:-1]], r, up=(0, 1, 0), crease=.3); roughen(nd, .0007, 34, 3); b.bone(nd, ('#eadcb4', '#94804f'), shine=.9, gloss=14)
    si = np.cross(u, (0, 1., 0)); b.paint(add([tube(Q[i0:i1] + (0, 1, 0) * (r[i0:i1] * .86 + .0002)[:, None] + si * w, np.sin(np.linspace(.1, 3.04, i1 - i0)) * .0011, 4) for i0, i1, w in ((9, 20, .002), (22, 33, -.003), (14, 27, -.005))]), '#8a744a', ink=0); ey = Q[36]; b.paint(tube([ey - u * .017 + (0, r[36] * .87, 0), ey + u * .011 + (0, r[37] * .80, 0)], [.0030, .0026], 6), '#2a2016', ink=0, shine=0)      # its eye is a long slit
    co = ('#d8c496', '#86704a'); th = smooth_path([ey + (0, .012, 0), ey + u * .034 + si * -.020 + (0, .004, 0), (.268, .060, .196), (.224, .030, .222), (.150, .012, .214), (.080, .008, .232), (.000, .008, .208), (-.070, .008, .226), (-.130, .008, .196)], 9); b.cord(add([tube(th, .0036, 7), tube(smooth_path([ey - (0, .010, 0), ey - u * .006 + si * .016 + (0, .004, 0), ey + (0, .013, 0)], 5), .0036, 7)]), co)
    st = []                               # the stitches it has just made, over the border
    for k in range(9): x0 = -.250 + k * .017; st.append(tube([up3(x0, -.018, .0070), up3(x0 + .006, -.008, .0120), up3(x0 + .010, .004, .0080)], .0022, 5))
    b.cord(add(st), co)
    k0 = len(b.parts); b.bone(add([box(-.032, -.020, 0, .013, -.024, .024, .003, (2, 1, 4)), box(.020, .032, 0, .013, -.024, .024, .003, (2, 1, 4)), box(-.024, .024, .002, .011, -.009, .009, .003)]), ('#d8c08a', '#7e683c'), shine=.7); b.cord(add([hoop(A([(-.02, .0065, 0), (x, .0065, 0), (.02, .0065, 0)]), .0120 + .0022 * np.sin(k * 1.9), 1, 1.0, .0024, 18) for k, x in enumerate(np.linspace(-.0165, .0165, 9))]), co); b.cord(tube(smooth_path([(.012, .004, -.013), (.030, .003, -.034), (.062, .003, -.036), (.078, .003, -.020)], 6), .0022, 6), co); laid(b, k0, lambda m: m.rot('y', 28).move(-.224, .001, -.186)); laid(b, k0, low)      # a spool of sinew
    k0 = len(b.parts); a = np.linspace(np.radians(200), np.radians(340), 24); pl = sg.Polygon(np.concatenate([np.stack([np.cos(a) * .062, np.sin(a) * .056], 1), [(.020, .004), (-.020, .004)]])); bl = slab(pl, .0060, 0, .0003, .0040, 3, .0030); e1, e2 = split(bl, lambda v: np.hypot(v[:, 0] / .062, v[:, 2] / .056) - .86); b.steel(e1, 0, ('#8e96a4', '#4a5260')); b.steel(e2, 0, ('#dfe6f0', '#848a96'), shine=1.4, ink=.4); b.iron(rbox(.016, .008, .022, .002).move(0, .005, .012), 0); b.bone(low(tube(smooth_path([(-.042, .010, .030), (-.020, .012, .026), (.020, .012, .026), (.042, .010, .030)], 5), .0098, 12)), ('#e2d2a8', '#8a744a'), shine=.6); laid(b, k0, lambda m: m.rot('y', 24).move(.190, .001, -.176))
    snow(b, (-.200, .165), (.060, .022), .012, 3, 34); snow(b, (.050, -.190), (.050, .016), .010, 6, 28)


# ==== the Blighted Garden
FUNG = dict(pink=(('#d98aa2', '#8a4862'), ('#f4d8d0', '#a88478')), yellow=(('#d6c26e', '#8a7434'), ('#f4eabc', '#a89a62')), violet=(('#9a86c4', '#5a4a84'), ('#d8cbea', '#8c7cac')), tan=(('#b89468', '#6e5236'), ('#ead4ac', '#9a8258')))
ROSE = dict(dusk=(('#a8627e', '#5c2c42'), ('#c88aa0', '#7a4058'), ('#7e3e58', '#40192c')), lilac=(('#8a78b8', '#4c3e74'), ('#aea0d4', '#665690'), ('#64528e', '#32264e')), plum=(('#7e4470', '#42203c'), ('#a2689a', '#5c3454'), ('#5a2c50', '#2c1228')))


@model('rx_antlered_mother', turn=0, size=1.12)
def _(b):
    """the Antlered Mother: the great fork of her antler, broken at the burr, ruffled fungus and roses growing on it, moss hanging from it; in the crotch, where the Tooth was, only the torn roots that held it"""
    q = rng(5); C = A((.000, .062, -.062)); lines = [
        ([(.004, .046, -.205), (.000, .052, -.130), C], .0360, .0330), ([C, (-.080, .086, .008), (-.165, .098, .058), (-.226, .084, .138), (-.236, .062, .226)], .0300, .0050), ([C, (.074, .082, .008), (.152, .078, .068), (.198, .060, .150), (.178, .046, .240)], .0290, .0050),
        ([(-.070, .084, .000), (-.092, .118, .086), (-.066, .140, .170)], .0190, .0036), ([(-.160, .098, .056), (-.232, .122, .044), (-.292, .136, .092)], .0180, .0036), ([(-.006, .050, -.150), (-.092, .058, -.172), (-.156, .088, -.132)], .0190, .0036), ([(.070, .082, .006), (.084, .112, .088), (.056, .126, .166)], .0185, .0036), ([(.150, .078, .066), (.226, .098, .056), (.290, .110, .104)], .0180, .0036), ([(.194, .064, .140), (.248, .070, .170), (.280, .082, .232)], .0140, .0030), ([(.006, .048, -.160), (.080, .050, -.186), (.140, .072, -.158)], .0165, .0034)]
    S = []
    for P, r0, r1 in lines: P = smooth_path(P, 4); r = np.linspace(0, 1, len(P)) ** 1.15; r = r0 + (r1 - r0) * r; S += [(P[i], P[i + 1], r[i], r[i + 1]) for i in range(len(P) - 1)]
    def f(p):
        d = np.full(p.shape[:-1], 9.)
        for a, e, ra, rb in S: d = smin(d, s_cap(p, a, e, ra, rb), .012)
        d = smin(d, s_ell(p, (.004, .046, -.200), (.046, .040, .018)) + .005 * np.sin(np.arctan2(p[..., 1] - .046, p[..., 0]) * 9), .010); return smax(d + .0016 * noise(p * A((60, 60, 26)), 3) + .0010 * noise(p * 90, 4), -(p[..., 2] + .214) + .006 * noise(p * 60, 6), .003)
    m = low(body(f, (-.310, -.002, -.225), (.310, .160, .255), .0047)); tip = lambda v: np.min([np.linalg.norm(v - P[-1], axis=1) for P, *_ in [(A(P),) for P, _, _ in lines[1:]]], 0); br, sk = split(m, lambda v: v[:, 2] + .2085 + .004 * noise(v * 60, 7)); pale, rest = split(sk, lambda v: tip(v) - .062 + .020 * noise(v * 26, 8)); dk, mid = split(rest, lambda v: noise(v * A((22, 22, 9)), 9) + .5 * noise(v * A((60, 60, 20)), 10) + .22 + 1.6 * np.clip(v[:, 2] + .06, -.12, .1)); b.bone(mid, ('#d6caa8', '#84765a'), shine=.35); b.bone(dk, ('#b0a07c', '#665640'), ink=.2) if dk is not None else None; b.bone(pale, ('#f2ead2', '#a4967a'), shine=.7, ink=.3); b.bone(br, ('#c08a70', '#6a3c30'), ink=.4) if br is not None else None
    Cl = Cling([m]); T = Top([m], .004); G = []      # the grooves of the horn run with it
    for P, r0, r1 in lines:
        P = smooth_path(P, 6); n_ = len(P)
        for k in range(4 if r0 > .02 else 2): i0 = q.integers(0, max(1, n_ // 3)); i1 = q.integers(n_ // 2, n_); o = A((q.normal() * .02, .05, q.normal() * .02)); G.append(tube(Cl(P[i0:i1] + o, .0002), np.sin(np.linspace(.1, 3.04, i1 - i0)) * .0012 + .0001, 4))
    b.paint(add(G), '#5e4e38', ink=0)
    R_ = []                               # torn roots in the empty crotch
    for k in range(15): a = q.uniform(-.9, .9) + (np.pi if k % 2 else 0); p = C + A((np.cos(a) * .026, .024, np.sin(a) * .030 + .022)); u = A((-np.cos(a) * .3, .9, .25 + q.normal() * .3)); l = q.uniform(.018, .040); t = np.linspace(0, 1, 7); R_.append(tube(p + u * (l * t)[:, None] + A((np.cos(a + 1.5), 0, np.sin(a + 1.5))) * (l * .5 * t ** 2)[:, None] - A((0, 1, 0)) * (l * .5 * t ** 2)[:, None], np.linspace(.0040, .0006, 7), 6))
    b.add(add(R_), 'food', '#efe6d2', '#9c8c74', (.05, .8), shine=.3)
    up_ = lambda x, z, h=-.004: (x, float(T(x, z)) + h, z)
    for x, z, d, r, k, s, n in ((.140, .046, (.55, .35, -.76), .074, 'violet', 3, (.1, 1, .25)), (.172, .084, (.86, .30, -.40), .080, 'pink', 5, (0, 1, .1)), (.196, .128, (.9, .2, .05), .066, 'yellow', 8, (0, 1, 0)), (-.184, .080, (-.35, .4, -.85), .070, 'yellow', 4, (0, 1, .4)), (-.216, .122, (-.95, .2, -.15), .054, 'pink', 9, (0, 1, 0)), (-.064, .070, (-.8, .4, .5), .044, 'violet', 2, (0, 1, 0)), (.030, -.110, (.93, .2, -.35), .050, 'yellow', 6, (0, 1, 0))): bracket(b, up_(x, z, -.012), d, r, FUNG[k], s, n)
    rose(b, up_(.052, -.040, .004), .036, (.2, 1, -.55), ROSE['dusk'], 3, 3); rose(b, up_(-.040, -.058, .000), .031, (-.3, 1, -.6), ROSE['lilac'], 5, 3); rose(b, up_(.086, .004, .000), .024, (.5, 1, -.3), ROSE['plum'], 7, 2)
    P, N, D_ = [], [], []                 # beard moss, hung over the beams
    for x0, z0, x1, z1, k in ((-.110, .024, -.158, .052, 30), (.100, .028, .140, .058, 22), (-.232, .176, -.236, .206, 16), (-.030, -.150, -.080, -.170, 18), (.188, .170, .184, .206, 14)):
        for _ in range(k): u = q.random(); x, z = x0 + (x1 - x0) * u + q.normal() * .006, z0 + (z1 - z0) * u + q.normal() * .008; P.append(up_(x, z, .002)); N.append((0, 1., 0)); D_.append((q.normal() * .25, -.15, -1. if q.random() < .7 else .8))
    G = locks(A(P), A(N), A(D_), .062, .0062, 9, 1.5, .8, 7)
    for g, c in zip(G, (('#5a6838', '#2a3218'), ('#48562e', '#202814'), ('#6e7c44', '#363f20'))): b.add(low(g), 'hide', *c, shine=.08, ink=.6)
    moss(b, [up_(-.130, .040, 0), up_(-.110, .030, 0), up_(-.148, .054, 0)], .017, 3, ('#6e7c44', '#3a4524')); moss(b, [up_(.118, .042, 0), up_(.136, .052, 0)], .014, 5, ('#6e7c44', '#3a4524')); b.bone(add([low(ball(.0105, .0095, .0095, 14, .0008, k).move(x, .0100, z)) for k, (x, z) in enumerate(((-.090, -.216), (-.112, -.222), (-.134, -.218), (-.158, -.226), (.056, -.226), (.232, -.120)))]), ('#e6d8b0', '#8e7c54'), shine=.6); b.cord(tube([(-.064, .003, -.212), (-.10, .010, -.219), (-.14, .010, -.222), (-.180, .003, -.232)], .0018, 5), ('#8a7048', '#54422a'))


@model('rx_lady_of_the_bower', turn=0, size=1.12)
def _(b):
    """the Lady of the Bower: a length of her arch, plaited willow with the dusky and lilac roses still on it, torn off at both ends; in its bend her lute, grown through with fungus, and the girdle of pale stones run off its cord"""
    q = rng(7); P = smooth_path([(-.272, .030, -.150), (-.262, .034, -.050), (-.216, .040, .062), (-.120, .046, .150), (.000, .050, .184), (.120, .046, .160), (.212, .040, .078), (.256, .032, -.030)], 9); n = len(P); t = np.linspace(0, 1, n); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; s = np.cross(d, (0, 1., 0)); s /= np.linalg.norm(s, axis=1)[:, None]; v = np.cross(s, d); CN = []
    for k in range(6): a = TAU * k / 6 + t * 11 + .4 * np.sin(t * 9 + k); R = .0165 + .004 * np.sin(t * 17 + k * 2); i0, i1 = (0, 2, 5, 0, 3, 1)[k], n - (1, 4, 0, 6, 2, 3)[k]; Q = P + s * (np.cos(a) * R)[:, None] + v * (np.sin(a) * R)[:, None]; CN.append(sub(low(tube(Q[i0:i1], (.0098, .0085, .0105, .0080, .0092, .0076)[k] * (1 + .10 * np.sin(t[i0:i1] * 60 + k)), 9)), 0))
    b.wood(add(CN[::2]), ('#6e5a40', '#35291c'), 2.6, .4); b.wood(add(CN[1::2]), ('#584834', '#2a2016'), 2.6, .4)
    TW = [tube(smooth_path([P[i], P[i] + s[i] * w * .5 + (0, .012, 0), P[i] + s[i] * w + d[i] * .030 + (0, -.010, 0), P[i] + s[i] * w * 1.2 + d[i] * .055 - (0, .018, 0)], 6), np.linspace(.0050, .0012, 19), 6) for i, w in ((8, -.045), (20, .050), (34, -.050), (44, .045), (54, -.050))]; b.wood(low(add(TW)), ('#5a4a36', '#2a2016'), 2.6, .4)
    b.cord(add([hoop(P, .0290, i + j, 1.0, .0032, 20) for i in (12, 40, 57) for j in (0,)] + [tube(hoop(P, .0290, i, 1.0, .0032, 20).V[::5][:20] * 0 + P[i], .001, 4) for i in ()]), ('#cdb878', '#7e6c3e')); b.cord(add([hoop(P + d * k * .0062, .0292, i, 1.0, .0032, 20) for i in (12, 40, 57) for k in (-1.5, -.5, .5, 1.5)]), ('#cdb878', '#7e6c3e'))
    T = Top([p[0] for p in b.parts], .004)
    for i, r, k, sd, o, nn in ((4, .031, 'lilac', 1, -.4, 3), (9, .024, 'dusk', 2, .7, 2), (17, .036, 'dusk', 3, -.1, 3), (22, .025, 'plum', 4, .8, 2), (26, .032, 'lilac', 5, -.5, 3), (32, .040, 'dusk', 6, .1, 3), (37, .024, 'lilac', 7, -.9, 2), (45, .033, 'plum', 8, .1, 3), (49, .028, 'lilac', 9, .8, 2), (53, .037, 'dusk', 10, -.2, 3), (60, .029, 'lilac', 11, .2, 3), (35, .021, 'plum', 12, .95, 1), (14, .019, 'plum', 13, -1., 1)):
        i = min(i, n - 2); p = P[i] + s[i] * o * .026; p[1] = float(T(p[0], p[2])) - r * .10; rose(b, p, r, A((0, 1, -.35)) + s[i] * o * .7, ROSE[k], sd, nn)
    # thorn leaves between
    PL = []; NL = []
    for i in range(3, n - 2): 
        for _ in range(2): a = q.uniform(.1, 3.0); u = s[i] * np.cos(a) + v[i] * np.sin(a); PL.append(P[i] + u * .026 + d[i] * q.normal() * .006); NL.append(u)
    lv = leafage(A(PL), A(NL), .030, .62, 3); b.add(low(lv), 'food', '#5a7038', '#2a381c', (.05, .9), shine=.35, ink=.9); bracket(b, P[24] + v[24] * .010 + s[24] * -.016, tuple(-s[24] + (0, .3, 0)), .058, FUNG['yellow'], 4); bracket(b, P[47] + s[47] * .014, tuple(s[47] + (0, .4, 0)), .050, FUNG['pink'], 6)
    # the lute
    k0 = len(b.parts); yf = .060; fb = lambda p: smax(smin(s_ell(p, (0, yf, 0), (.092, .058, .070)), s_cap(p, (-.050, yf, 0), (-.128, yf - .004, 0), .050, .018), .040), p[..., 1] - yf, .003); bo = low(body(fb, (-.160, -.002, -.080), (.100, .066, .080), .0046)); a_ = lambda v: np.arctan2(v[:, 2], np.maximum(yf + .010 - v[:, 1], .004)); fa, bk = split(bo, lambda v: yf - .0032 - v[:, 1]); st, bk2 = split(bk, lambda v: np.abs(((a_(v) / .36) % 1) - .5) - .055 if True else 0); b.wood(bk2, ('#8a5a34', '#4a2c18'), 2.4, .3, shine=.5); b.wood(st, ('#4e2e1c', '#28160c'), 2.4, .3, shine=.5) if st is not None else None; b.wood(fa, ('#c89a5c', '#7e5a30'), 1.8, .4, shine=.4, ink=.9)
    b.wood(add([box(-.236, -.112, yf - .008, yf + .004, -.0135, .0135, .003, (8, 1, 2)), rbox(.012, .012, .062, .002).move(.052, yf + .004, 0)]), ('#4a2e1e', '#26160c'), 2.4, .3, shine=.5); pb = box(-.066, .000, -.006, .006, -.0150, .0150, .003).rot('z', 34).move(-.236, yf - .002, 0); b.wood(pb, ('#5a3822', '#2c1a0e'), 2.4, .3, shine=.5); pg_ = A((-np.cos(.593), -np.sin(.593), 0)); b.wood(add([tube([A((-.236, yf - .002, 0)) + pg_ * u + (0, 0, sg_ * .014), A((-.236, yf - .002, 0)) + pg_ * u + (0, 0, sg_ * .028)], [.0026, .0050], 7) for u in (.014, .030, .046) for sg_ in (-1, 1)]), ('#2e1c12', '#170d08'), 3, .3)
    b.brass(add([tube([(-.232, yf + .0052, z * .55), (-.112, yf + .0070, z * .75), (.050, yf + .0108, z)], .00085, 4) for z in (-.018, -.009, .009)] + [tube(smooth_path([(-.232, yf + .005, .010), (-.150, yf + .016, .022), (-.100, yf + .030, .050), (-.066, yf + .018, .074)], 5), .00085, 4)]), 0, ('#e8d49a', '#8a7440'), ink=0); b.paint(add([box(x - .0008, x + .0008, yf + .0040, yf + .0050, -.0125, .0125, .0003) for x in (-.214, -.192, -.172, -.154, -.138)]), '#d8c088', ink=0); laid(b, k0, lambda m: m.rot('x', 9).rot('y', -24).move(.030, .002, -.052)); [low(p[0]) for p in b.parts[k0:]]
    T2 = Top([p[0] for p in b.parts[k0:]], .004)
    for x, z, h, r, an, c, sd in ((.012, -.046, .050, .031, (-16, 6), ('#c9a0c8', '#6e4c78'), 1), (.040, -.028, .062, .026, (-8, -10), ('#d6c684', '#84703a'), 2), (-.008, -.024, .036, .020, (-18, 14), ('#c9a0c8', '#6e4c78'), 3), (.044, -.062, .034, .020, (-22, -10), ('#d6c684', '#84703a'), 4)): toadstool(b, (x, float(T2(x, z)) - .003, z), h, r, an, c, sd)
    moss(b, [(x, float(T2(x, z)) - .002, z) for x, z in ((.022, -.040), (.034, -.050), (.004, -.040), (.030, -.026))], .015, 4, ('#7c8a4c', '#444f2a'))
    c = smooth_path([(-.222, .012, -.112), (-.180, .012, -.160), (-.110, .012, -.186), (-.040, .012, -.176), (.030, .012, -.196), (.090, .012, -.180)], 8); st_ = on_path(c, np.linspace(0, .97, 17)); [pearl(b, (*(p * (1, 0, 1) + (0, r, 0)),), r) for p, r in zip(st_, np.interp(np.linspace(0, 1, 17), [0, .5, 1], [.0095, .0135, .0095]))]; [pearl(b, (x, r, z), r) for x, z, r in ((.130, -.200, .0105), (.160, -.168, .0125), (.204, -.186, .0100))]; b.cord(tube([(.086, .008, -.182), (.108, .003, -.170), (.126, .002, -.176)], .0016, 5), ('#c8bca0', '#857a60'))
    PT = [];                              # petals, fallen
    for k in range(22): x, z = q.uniform(-.24, .28), q.uniform(-.215, .10); r = q.uniform(.009, .015); PT.append((k % 3, low(thick(grid(lambda u, w: ((u - .5) * r * 2, .003 + r * .5 * (u - .5) ** 2 * 4 + r * .4 * np.abs(w - .5), (w - .5) * r * 1.7 * np.sin(np.clip(u * .85 + .1, 0, 1) * np.pi) ** .6), 6, 5), .0010).rot('y', q.uniform(0, 360)).move(x, 0, z))))
    for j, cc in enumerate((ROSE['dusk'][1], ROSE['lilac'][1], ROSE['plum'][1])): b.add(add([m for i, m in PT if i == j]), 'food', *cc, (.05, .8), shine=.2, ink=.8)


@model('rx_green_lion', turn=0, size=1.14)
def _(b):
    """the Green Lion: one great clipped paw of yew, its claws dead wood; the gardeners' shears still stand in it; at the broken end the iron frame it was trained on; their lead label, mould and puffballs"""
    q = rng(6); d = A((-.86, 0, -.51)); s = A((.51, 0, -.86)); at = lambda l, w, y: d * l + s * w + A((0, y, 0)); toes = [(at(.142 - .012 * abs(k - 1.5) ** 1.6, w, .048), .044 - .003 * abs(k - 1.5)) for k, w in enumerate((-.092, -.032, .032, .092))]
    f0 = lambda p: smin(smin(s_cap(p, at(-.205, 0, .094), at(.010, 0, .078), .086, .076), s_ell(p, at(.075, 0, .056), (.090, .056, .098)), .045), np.min([s_ell(p, c, (r * 1.05, r, r)) for c, r in toes], 0), .012); en = lambda p: p @ d + .196; f = lambda p: smax(f0(p) + .0100 * noise(p * 19, 3) + .0050 * noise(p * 44, 4), -(en(p) + .012 * noise(p * 50, 5)), .004)
    m = low(body(f, (-.255, -.003, -.200), (.270, .195, .235), .0058)); cut, sk = split(m, lambda v: en(v) - .016); b.wood(cut, ('#4a3826', '#1c140c'), 3, .2); b.add(sk, 'food', '#22341e', '#0e180c', (.10, .8), shine=.05, ink=.8)
    P, N = skin(sk, .0074, 3); mid = d * np.clip(P @ d, -.2, .09)[:, None] + (0, .052, 0); N = N * np.where(np.sum(N * (P - mid), 1) < 0, -1, 1)[:, None]; ok = (P[:, 1] > .005) & (N[:, 1] > -.75) & (noise(P * 13, 21) + .3 * noise(P * 40, 22) < .62); P, N = P[ok], N[ok]; cl = noise(P * 19, 3) + .5 * noise(P * 44, 4) - .35 * N[:, 1] + .25 * q.normal(size=len(P)); o = np.argsort(cl); k = len(o); 
    for a, e, c, i in ((0, .30, ('#7c9a52', '#3e5628'), .55), (.30, .68, ('#567a3e', '#2a4220'), .6), (.68, 1., ('#3a5a30', '#1a2c18'), .6)): j = o[int(a * k):int(e * k)]; b.add(low(leafage(P[j] + N[j] * .002, N[j], .0205, .46, int(a * 100) + 3, .10, .15)), 'food', *c, (.06, .9), shine=.25, gloss=10, ink=i)
    bald = [];                            # where the yew died: twigs
    P2, N2 = skin(sk, .012, 9); mid = d * np.clip(P2 @ d, -.2, .09)[:, None] + (0, .052, 0); N2 = N2 * np.where(np.sum(N2 * (P2 - mid), 1) < 0, -1, 1)[:, None]; ok = (noise(P2 * 13, 21) + .3 * noise(P2 * 40, 22) > .58) & (P2[:, 1] > .02)
    for p, n_ in zip(P2[ok][:90], N2[ok][:90]): u = q.normal(size=3); u -= n_ * (u @ n_); u /= np.linalg.norm(u); bald.append(tube(smooth_path([p - n_ * .004, p + n_ * .006 + u * .008, p + n_ * .012 + u * .020], 3), np.linspace(.0024, .0008, 7), 5))
    b.wood(low(add(bald)), ('#8a6a48', '#46301c'), 3, .3) if bald else None
    CW = []
    for j, (p, r) in enumerate(toes): u = d + s * (j - 1.5) * .22; u /= np.linalg.norm(u); L_ = .100 - .008 * abs(j - 1.5); t = np.linspace(0, 1, 15); Q = p + u * (r * .55) - A((0, .010, 0)) + u * (L_ * t)[:, None] + A((0, 1, 0)) * (.034 * np.sin(t * 2.5) - .036 * t ** 2)[:, None] + s * (.004 * np.sin(t * 9 + j))[:, None]; w = np.interp(t, [0, .3, .8, 1], [.0165, .0150, .0066, .0008]) * (1 + .10 * np.sin(t * 34 + j)); CW.append(sweep(Q, [(np.cos(c) * (1 + .12 * np.cos(3 * c)), np.sin(c)) for c in np.linspace(0, TAU, 14)[:-1]], w, up=(0, 1, 0), crease=.4)); [CW.append(tube([Q[i], Q[i] + s * sg_ * .010 + u * .006 + (0, .008, 0)], [.0044, .0006], 5)) for i, sg_ in ((4, 1), (7, -1))]
    b.wood(low(add(CW)), ('#80603e', '#3c2817'), 2.8, .4, shine=.35)
    E_ = at(-.196, 0, .094); fr = []      # the broken end: stems, and the iron it was tied to
    for a, rr in [(TAU * k / 6, .062) for k in range(6)]: p = E_ + s * np.cos(a) * rr + A((0, np.sin(a) * rr, 0)); fr.append(tube(smooth_path([p + d * .05, p - d * .020, p - d * q.uniform(.034, .060) + s * q.normal() * .012 + (0, q.normal() * .010, 0)], 5), .0048, 7))
    hp = np.linspace(0, TAU, 40)[:-1]; fr.append(tube(np.stack([E_ - d * .014 + s * np.cos(a) * .064 + A((0, np.sin(a) * .064, 0)) for a in hp]), .0048, 7, closed=True)); b.iron(low(add(fr)), .35, ('#6a6468', '#7a4630'), .4); ST = []
    for k in range(13): a, rr = q.uniform(0, TAU), .050 * np.sqrt(q.random()); p = E_ + s * np.cos(a) * rr + A((0, np.sin(a) * rr, 0)); ST.append(tube(smooth_path([p + d * .02, p - d * .018, p - d * q.uniform(.026, .066) + s * q.normal() * .010 + (0, q.normal() * .010, 0)], 4), np.linspace(.0105, .0050, 9) * q.uniform(.5, 1.1), 7))
    b.wood(low(add(ST)), ('#8c6c48', '#4a3420'), 3, .3)
    T = Top([sk], .005); k0 = len(b.parts)      # the shears: two blades driven in, two ash grips standing open
    for sg_ in (-1, 1):
        k1 = len(b.parts); bl = slab(sg.Polygon([(-.010, .010), (.012, .012), (.016, -.060), (.004, -.120), (-.006, -.060)]), .0050, 0, .0003, .0050, 3, .0018).rot('x', 90); b.steel(bl.scale(sg_, 1, 1), 0, ('#c4cad4', '#6e5a50'), shine=1.3); b.iron(tube(smooth_path([(0, .010 * -1, 0), (.002, -.034, 0), (.014, -.058, 0), (.018, -.086, 0)], 5), .0056, 9).scale(sg_, 1, 1), .2, ('#7a7e8a', '#7a4a30'), .5); b.wood(tube([(.0185, -.078, 0), (.0215, -.112, 0), (.0250, -.150, 0), (.0262, -.160, 0)], [.0098, .0112, .0124, .0070], 14).scale(sg_, 1, 1), ('#c08a4e', '#6e4826'), 3, .4, shine=.4); laid(b, k1, lambda m, g=sg_: m.rot('z', g * 13 + 180).move(0, 0, g * .003))
    b.steel(ball(.0085, .0085, .0100, 12), 0, ('#9aa0ac', '#5a4a40')); px, pz = at(-.045, .006, 0)[[0, 2]]; laid(b, k0, lambda m: m.scale(.96).rot('y', 24).rot('x', 40).rot('z', -22).move(px, float(T(px, pz)) + .022, pz))
    up_ = lambda l, w, h=-.004: (lambda p: (p[0], float(T(p[0], p[2])) + h, p[2]))(at(l, w, 0))
    for (l, w), dd, r, k, sd in (((-.120, -.058), -s + A((0, .5, 0)) - d * .3, .044, 'tan', 3), ((-.092, -.066), -s + A((0, .4, 0)), .050, 'tan', 5), ((-.060, -.066), -s + A((0, .4, 0)) + d * .2, .042, 'tan', 7)): bracket(b, up_(l, w, -.010), tuple(dd), r, FUNG[k], sd, waves=2)
    b.add(add([ball(r, r * .9, r, 18, r * .05, k).move(*up_(l, w, r * .45)) for k, (l, w, r) in enumerate(((.050, .050, .0165), (.070, .066, .0120), (.040, .072, .0105), (-.150, .040, .0135), (-.132, .056, .0100)))]), 'food', '#dccf7a', '#8a7a38', (.15, 1.2), shine=.2)
    moss(b, [up_(l, w, 0) for l, w in ((-.010, .056), (.000, .066), (-.018, .068), (.092, -.030), (.102, -.022))], .013, 6, ('#b4a4cc', '#74668e'))
    k0 = len(b.parts); lb = slab(sg.box(-.038, -.022, .038, .022), .0040, 0, .0012, .0056, 5, .0018); b.steel(lb, 0, ('#8e949e', '#565c66'), shine=.6); le = letters('LEO', .024, .0016).rot('x', 90); le.V[:, 1] -= le.V[:, 1].min(); le.V[:, 2] -= (le.V[:, 2].max() + le.V[:, 2].min()) / 2 + .002; b.paint(le.move(.003, .0040, 0), '#23262c', ink=0); laid(b, k0, lambda m: m.rot('y', -16).rot('x', -5).move(.140, .004, -.150)); b.iron(tube(smooth_path([(.106, .008, -.138), (.082, .010, -.116), (.090, .010, -.086), (.074, .040, -.066)], 6), .0017, 6), 0, ('#8a8e98', '#5a4a40'))
    PL = np.stack([q.uniform(-.28, .28, 60), np.full(60, .002), q.uniform(-.235, .16, 60)], 1); ok = ~((np.abs(PL @ s) < .115) & (np.abs(PL @ d) < .24)); PL = PL[ok]; b.add(low(leafage(PL, np.tile(A((0, 1., 0)), (len(PL), 1)), .020, .46, 5, .1, .4)), 'food', '#7a6a3a', '#3e321a', (.06, .9), shine=.1, ink=.7)


# ==== the Stilled Spire
@model('rx_last_hour', turn=0, size=1.06)
def _(b):
    """the Last Hour: the top of the great dial, XI, XII and I, broken out with its brass rim, and both hands still on it, one minute to twelve; the setting that joined them is bent open: the stone that was their pivot, the Tooth, is gone from it"""
    q = rng(4); Rm = .365; C0 = A((0, -.205)); pol = lambda r, a: C0 + r * A((np.sin(np.radians(a)), np.cos(np.radians(a)))); up3 = lambda r, a, y: (lambda p: (p[0], y, p[1]))(pol(r, a))      # a: degrees from XII, to the right
    edge = [pol(r, a) for r, a in ((.000, 0), (.052, -70), (.090, -46), (.120, -60), (.175, -44), (.200, -50), (.262, -42), (.300, -47), (Rm, -43))]; edge += [pol(Rm, a) for a in np.linspace(-41, 44, 44)]; edge += [pol(r, a) for r, a in ((.318, 47), (.290, 41), (.230, 48), (.190, 42), (.150, 58), (.105, 47), (.060, 74))]; pg = sg.Polygon(edge).buffer(0)
    m = slab(pg, .018, 0, .0004, .0052, 3, .0012); rr = lambda v: np.hypot(v[:, 0] - C0[0], v[:, 2] - C0[1]); brk, sk = split(sub(m, 1), lambda v: v[:, 1] - .0150); b.brass(brk, 0, ('#a87a2c', '#4a3214'), shine=.8); blue, r1 = split(sk, lambda v: rr(v) - .172); wh_, bz = split(r1, lambda v: rr(v) - .306); b.add(blue, 'food', '#27457e', '#101d3e', (.03, .5), shine=.9, gloss=18); crk = lambda v: fault(v, 9., 12) - .016; c_, w_ = split(wh_, crk); b.add(w_, 'sheet', '#e6e6de', '#a4a8ac', (0, 0, 0, .15), shine=.6, gloss=16); b.paint(c_, '#5c6068', ink=0) if c_ is not None else None; b.brass(bz, 0, ('#8a6226', '#4a3214'), shine=.8)
    keep = lambda x, z: shapely.contains_xy(pg.buffer(-.0010), x, z); Rg = lambda r, y, th: arcs(C0[0], C0[1], r, y, keep, th, 0, 360, 500); b.brass(add([x for x in (Rg(.172, .0185, .0032), Rg(.306, .0190, .0034), Rg(.114, .0184, .0013), Rg(.146, .0184, .0010)) if len(x.V)]), 0, GOLD, shine=1.0); b.paint(add([x for x in (Rg(.296, .0184, .0010), Rg(.279, .0184, .0010)) if len(x.V)] + [tube([up3(.279, a, .0184), up3(.296, a, .0184)], .0016 if k % 5 == 0 else .0009, 4) for k in range(-8, 9) for a in (k * 6,) if keep(*map(np.array, pol(.290, a)))]), '#22242e', ink=0)
    sec = [(-1, -1), (-1, .2), (-.75, .7), (-.35, .8), (-.2, 1.), (.35, 1.), (.6, .6), (.9, .5), (1, 0), (1, -1)]; aa = np.linspace(-43, 44, 60); rim = sub(sweep([up3(.342, a, .018) for a in aa], sec, wh(60, .0300, .0220), up=(0, 1, 0), crease=.9), 1); rim.V[:, 1] = np.maximum(rim.V[:, 1], 0); b.brass(rim, 0, GOLD, shine=.9); b.brass(add([ball(.0062, n=10).move(*up3(.332, a, .0395)) for a in np.arange(-39, 42, 6.5)]), 0, ('#ffe08a', '#9a6c26'), shine=1.1)
    for a, t_ in ((-30, 'XI'), (0, 'XII'), (30, 'I')): L = letters(t_, .066, .0034).rot('x', 90); L.V[:, 1] -= L.V[:, 1].min(); L.V[:, [0, 2]] -= (L.V[:, [0, 2]].max(0) + L.V[:, [0, 2]].min(0)) / 2; L.V[:, 0] *= .86; p = pol(.238, a); b.add(L.rot('y', a).move(p[0], .0178, p[1]), 'food', '#1c1f2a', '#0c0d12', (.05, .5), shine=.6)
    st = []                               # the stars in the blue
    for k in range(38):
        r, a = .165 * np.sqrt(q.uniform(.09, .95)), q.uniform(-60, 60); p = pol(r, a)
        if keep(*map(np.array, p)): z = q.uniform(.0009, .0020); st.append(ball(z, z * .5, z, 6).move(p[0], .0182, p[1])); (st.extend([tube([(p[0] - z * 3, .0184, p[1]), (p[0] + z * 3, .0184, p[1])], [.0002, .0002], 3), tube([(p[0], .0184, p[1] - z * 4), (p[0], .0184, p[1] + z * 4)], .0003, 3)]) if k % 5 == 0 else None)
    b.paint(add(st), '#f0e6c0', ink=0, shine=0)
    # the golden sun behind the pivot, half of it left
    sn = [sweep([up3(.040, a, .0225), up3(.060, a, .0215), up3(.082 if k % 2 else .070, a, .0200)], [(-1, 0), (0, 1), (1, 0), (0, -1)], [[.0092, .005], [.0056, .004], [.0004, .0006]], up=(0, 1, 0), crease=.9) for k, a in enumerate(np.linspace(-84, 84, 13))]; b.brass(add(sn), 0, ('#f0b840', '#8a5a1a'), shine=1.0); dm = lathe([(.0480, .0160), (.0470, .0240), (.0380, .0290), (.0200, .0315), (.0001, .0320)], 40, arc=(-4, 184)); b.brass(dm.move(C0[0], 0, C0[1]), 0, ('#e0a836', '#8a5a1a'), shine=1.0)
    # the hands: blued steel. XII stands under both
    HB = ('#36446a', '#141a30')
    def hand(a, L_, w, y, tail, spade):
        O = [(-w * .55, -tail), (-w * 1.5, -tail * .86), (-w * 1.5, -tail * .62), (-w * .55, -tail * .44), (-w * .8, .0)] + ([(-w * .55, L_ * .50), (-w * 2.5, L_ * .62), (-w * 2.2, L_ * .74), (-w * .6, L_ * .88)] if spade else [(-w * .45, L_ * .72), (-w * 1.3, L_ * .78), (-w * .3, L_ * .86)]); O = O + [(0, L_)] + [(-x, z) for x, z in O[::-1]]; h = slab(sg.Polygon(O).buffer(0), .0075, 0, .0002, .0050, 3, .0024); rd = tube([(0, .0078, -tail * .3), (0, .0082, L_ * .55)], [.0016, .0010], 4); T = lambda m: m.rot('y', a).move(C0[0], y, C0[1]); b.add(T(h), 'iron', *HB, (0, 5, .5), shine=1.4, gloss=20); b.paint(T(rd), '#9ab0dc', ink=0)
    hand(.4, .176, .0100, .0345, .075, True); hand(-6.2, .292, .0066, .0465, .088, False)
    k0 = len(b.parts); b.brass(add([lathe([(.0205, .030), (.0225, .040), (.0215, .054), (.0165, .0585), (.0001, .0590)], 4, crease=.95).rot('y', 45)]), 0, ('#c89234', '#7a5018'), shine=1.0)      # a square setting, its floor bright, its four claws bent out
    b.brass(add([tube(smooth_path([(np.cos(a) * .0150, .056, np.sin(a) * .0150), (np.cos(a) * .0215, .066, np.sin(a) * .0215), (np.cos(a) * (.031 + .006 * k), .068 - .003 * k, np.sin(a) * (.031 + .006 * k)), (np.cos(a) * (.037 + .008 * k), .062 - .006 * k, np.sin(a) * (.037 + .008 * k))], 5), np.linspace(.0050, .0014, 16), 7) for k, a in enumerate(np.radians((0, 90, 180, 270)))]), 0, GOLD, shine=1.1); b.brass(add([tube([(np.cos(a) * .003, .0592, np.sin(a) * .003), (np.cos(a + .2) * .014, .0592, np.sin(a + .2) * .014)], .0007, 3) for a in np.radians((20, 95, 170, 250, 310))]), 0, ('#6a4416', '#3a240c'), ink=0); laid(b, k0, lambda m: m.move(C0[0], 0, C0[1]))
    Cl = Cling([rim, sk], .004); 
    for (r0, a0), (r1_, a1), s_ in (((.350, 34), (.215, 14), 3), ((.348, -36), (.190, -40), 5), ((.345, 6), (.250, 18), 8)): bolt(b, Cl, up3(r0, a0, .03), up3(r1_, a1, .03), .0036, s_, (GRN, '#c8ffe4'), 6, p=1.1)
    # the rime that grew in from the rim, white and stiff
    k = 240; a = -43 + 74 * q.random(k) ** 1.5; r = q.uniform(.288, .316, k); P = A([up3(r_, a_, .026) for r_, a_ in zip(r, a)]); D_ = A([np.r_[C0[0], 0, C0[1]] - (p_[0], 0, p_[2]) for p_ in P]); D_ /= np.linalg.norm(D_, axis=1)[:, None]; D_ = D_ + q.normal(size=(k, 3)) * .22 * (1, .3, 1); fur(b, locks(P, np.tile(A((0, 1., 0)), (k, 1)), D_, np.interp(a, [-43, 0, 31], [.075, .050, .026]), .0042, 7, .25, 1.4, 4), (('#fbfeff', '#c0d2e2'), ('#e2edf6', '#9ab2c8'), ('#bcd0e0', '#7892aa')), tips=.3)
    gears = len(b.parts)
    for (x, z, R_, n_, tl, rt) in ((.182, -.118, .050, 15, (8, 0, -10), 12), (.236, -.060, .030, 11, (4, 0, 6), 40)):      # two wheels of the works
        th = np.linspace(0, TAU, n_ * 4, endpoint=False); rad = np.where((np.arange(n_ * 4) % 4) < 2, R_, R_ * .84); g = sg.Polygon(np.stack([np.cos(th) * rad, np.sin(th) * rad], 1)); holes = [sg.Polygon([(np.cos(a_) * r_, np.sin(a_) * r_) for a_, r_ in [(c + d_, R_ * .66) for d_ in np.linspace(-.38, .38, 7)] + [(c + .24, R_ * .32), (c - .24, R_ * .32)]]) for c in np.arange(5) * TAU / 5]
        for h_ in holes: g = g.difference(h_)
        k0 = len(b.parts); b.brass(slab(g, .0100, 0, .0002, .0050, 3, .0014), 0, ('#c08e34', '#6a4618'), shine=1.0); b.iron(lathe([(R_ * .16, -.003), (R_ * .16, .015), (.0001, .017)], 12), 0, ('#6a6e7a', '#3a3436')); laid(b, k0, lambda m: m.rot('y', rt).rot('x', tl[0]).rot('z', tl[2]).move(x, .008, z)); [low(p[0]) for p in b.parts[k0:]]
    laid(b, 0, lambda m: None); k1 = len(b.parts); main = b.parts[:gears]
    for p in main: p[0].rot('x', -7).move(0, .024, 0)
    b.iron(low(add([box(-.13, .12, .000, .016, .076, .104, .003, (6, 1, 2)), box(-.075, -.045, .000, .016, -.06, .15, .003, (2, 1, 6)), box(.050, .078, .000, .016, -.06, .15, .003, (2, 1, 6))])), 0, ('#4a4d58', '#2e2a2e'), .4)      # the bars it was hung on
    T = Top([p[0] for p in b.parts], .005); crust(b, [up3(.350, a, float(T(*up3(.350, a, 0)[::2])) + .002) for a in np.linspace(-34, 38, 30)], .0135, 5); ices(b, [((x, .030, z), (dx, -.10, -1), l, .0062) for x, z, dx, l in ((-.206, -.030, -.5, .046), (-.172, -.060, -.3, .058), (-.112, -.120, -.2, .040), (.098, -.120, .1, .044), (.176, -.020, .2, .040))])
    snow(b, (-.150, -.215), (.060, .018), .010, 3, 30); b.brass(add([low(slab(sg.Polygon([(-.016, -.010), (.014, -.014), (.018, .006), (-.004, .014)]), .006, 0, .0003, .005, k, .001).rot('y', k * 77).move(x, .0004, z)) for k, (x, z) in enumerate(((-.086, -.232), (.070, -.228)))]), 0, GOLD)


@model('rx_stilled_college', turn=0, size=1.06)
def _(b):
    """the Stilled College: the minute book of the vote, frozen open, every stroke under AYE and none under NAY; a doctor's square cap frozen to it; across it the college mace with its crown"""
    q = rng(3); k0 = len(b.parts); W, Dp = .186, .134                 # half the open book, and half its height
    b.leather(add([rbox(W * 2 + .020, .010, Dp * 2 + .018, .004, (14, 1, 10), .0008, 3).move(0, .005, 0)]), ('#3a4a4e', '#1c2629'), shine=.4); b.brass(add([lathe([(.012, 0), (.010, .004), (.0001, .006)], 4).move(s_ * (W + .001), .010, t_ * (Dp + .001)) for s_ in (-1, 1) for t_ in (-1, 1)]), 0, GOLDD)
    hgt = lambda x: .012 + .030 * np.sin(np.clip(np.abs(x) / W, 0, 1) ** .55 * np.pi * .86) ** .9 + .004 * (np.abs(x) / W)
    PG = []
    for s_ in (-1, 1):
        f = lambda u, v, s_=s_: (s_ * (.0012 + u * W * (1 - .010 * np.sin(v * 9))), hgt(u * W) + .0012 * np.sin(u * 14 + v * 5) + .010 * np.clip(u - .82, 0, 1) / .18 * np.clip(v - .7, 0, 1) / .3 * (s_ > 0), (v - .5) * 2 * Dp * (1 - .006 * u)); top = grid(f, 40, 30); PG.append(top)
        for j in range(1, 6): pass
    pages = [thick(m, .0016) for m in PG]; b.add(add(pages), 'paper', '#ddd6bc', '#a29a80', (0, 0, 0), shine=.10, ink=.9); blk = []
    for s_ in (-1, 1): x = np.linspace(.001, W, 26); sec = np.concatenate([np.stack([x, hgt(x) - .0022], 1), [(W - .001, .0105), (.001, .0105)]]); blk.append(Mesh(np.concatenate([np.stack([s_ * sec[:, 0], sec[:, 1], np.full(len(sec), z)], 1) for z in (-Dp * .985, Dp * .985)]), [t for i in range(len(sec)) for j in ((i + 1) % len(sec),) for t in ((i, j, j + len(sec)), (i, j + len(sec), i + len(sec)))] + [t for i in range(25) for a_, b_ in ((i, i + 1),) for o in (0, len(sec)) for t in ((a_ + o, b_ + o, (26 if a_ > 12 else 27) + o),)] + [(12 + o, 26 + o, 27 + o) for o in (0, len(sec))], crease=.8))
    b.add(add(blk), 'paper', '#c8c0a4', '#8c846a', (0, 0, 0), shine=.05); LN = []
    for s_ in (-1, 1):                    # the cut edge of the leaves
        for h_ in (.25, .45, .62, .8): x = np.linspace(.012, W, 20); LN.append(tube(np.stack([s_ * x, .0105 + (hgt(x) - .0125) * h_, np.full(20, -Dp * .985 - .0003)], 1), .0005, 3)); LN.append(tube([(s_ * (W + .0002), .0105 + (hgt(W) - .0125) * h_, z) for z in (-Dp * .98, Dp * .98)], .0005, 3))
    b.paint(add(LN), '#7a725a', ink=0); ov = lambda x, z, up_=.0008: (x, hgt(x) + .0012 * np.sin(np.abs(x) / W * 14 + (z / 2 / Dp + .5) * 5) + up_, z)
    def flat_on(m, x0, z0):               # letters laid on the curved page
        m.rot('x', 90); m.V[:, 1] -= m.V[:, 1].min(); m.V[:, 0] += x0; m.V[:, 2] += z0 - (m.V[:, 2].max() + m.V[:, 2].min()) / 2; m.V[:, 1] += np.array([ov(x, z)[1] for x, _, z in m.V]) - .0004; return m
    INKC = '#1e1c26'; b.paint(add([flat_on(sub(letters('AYE', .040, .0012), 1), -W * .52, Dp * .74), flat_on(sub(letters('NAY', .040, .0012), 1), W * .50, -Dp * .10)]), INKC, ink=0); TL = []
    for r in range(5):                    # the strokes, by fives
        for c in range(4):
            x0, z0 = -.158 + c * .036, .062 - r * .034
            for j in range(4): TL.append(tube([ov(x0 + j * .0062 + q.normal() * .0006, z0 - .0105), ov(x0 + j * .0062 + .0016, z0 + .0105)], [.0014, .0010], 4))
            TL.append(tube([ov(x0 - .0050, z0 - .0065), ov(x0 + .0095, z0), ov(x0 + .0245, z0 + .0070)], [.0008, .0014, .0010], 4))
    b.paint(add(TL), INKC, ink=0); b.paint(add([tube([ov(x, z) for x in np.linspace(s_ * .014, s_ * (W - .012), 14)], .0006, 4) for s_, z in ((-1, .080), (1, -.036))]), '#8a2a22', ink=0)
    b.cloth(ribbon([(.004, .040, .128), (.002, .013, .05), (.002, .013, -.06), (.004, .013, -.134), (.012, .003, -.165), (.030, .003, -.196)], .013, .0014, (1, 0, 0), 0, 3, 5), ('#8a2c34', '#4c161c'), 900); laid(b, k0, lambda m: m.rot('y', 7).move(-.016, 0, .052)); k1 = len(b.parts); T = Top([p[0] for p in b.parts], .004)
    # the cap: skull-piece, stiff board, button, tassel, all frozen askew
    CP = ('#2c2f3a', '#12141b'); bd = rbox(.178, .0070, .178, .0026, (12, 1, 12), .0006, 3); bd.V[:, 1] += .010 * (bd.V[:, 0] / .089) * (bd.V[:, 2] / .089); b.cloth(bd.move(0, .052, 0), CP, 700, .05, shine=.25); b.cloth(lathe([(.062, .000), (.0650, .004), (.0640, .034), (.056, .050)], 34, cap=False, wear=.002), ('#23252f', '#0e1016'), 700, .05); b.cloth(add([tube([(s0 * .089 * c0, .0558 + .010 * c0 * s0 * a_ * 0, 0)], .001, 4) for s0 in () for c0 in () for a_ in ()] + [ball(.0085, .0050, .0085, 12).move(0, .0570, 0)]), ('#3a3e4c', '#181a22'), 900)
    co = ('#4c5064', '#1c1e28'); b.cord(tube(smooth_path([(0, .0600, 0), (-.030, .0600, -.030), (-.064, .0600, -.052), (-.091, .0520, -.066), (-.095, .030, -.070)], 6), .0026, 6), co); b.cord(add([tube(smooth_path([(-.095, .031, -.070), (-.096 + a_ * .4, .015, -.071 + b_ * .4), (-.097 + a_, -.004, -.072 + b_)], 4), [.0026] * 8 + [.0014], 5) for a_, b_ in ((np.cos(j) * .008 * (j % 3) / 2, np.sin(j * 1.7) * .008) for j in range(14))]), co); b.cord(lathe([(.0060, 0), (.0070, .005), (.0055, .011)], 12).move(-.095, .026, -.070), ('#a8843a', '#5e4418'))
    laid(b, k1, lambda m: m.rot('y', -21).rot('x', -15).rot('z', -7).move(.086, float(T(.086, .110)) + .012, .118)); cap = b.parts[k1:]; k2 = len(b.parts)
    # the mace
    yh = .036; G = GOLD; P = [(x, yh, 0) for x in np.linspace(-.150, .300, 24)]; b.wood(sub(tube(P, .0112, 14), 1), ('#5a3a28', '#2a180f'), 3, .4, shine=.5); prof = lambda *pr: turned([(r, x) for r, x in pr], yh, 26)
    b.brass(add([prof((.0125, x - .010), (.0165, x - .006), (.0140, x), (.0165, x + .006), (.0125, x + .010)) for x in (-.040, .080, .200)] + [prof((.0125, .286), (.0190, .290), (.0230, .300), (.0215, .312), (.0120, .320), (.0001, .322)), prof((.0130, -.150), (.0220, -.156), (.0240, -.162), (.0170, -.168), (.0170, -.176), (.0300, -.184), (.0310, -.190), (.0260, -.194))]), 0, G, shine=1.0)
    bl_ = prof((.0200, -.192), (.0330, -.198), (.0400, -.212), (.0410, -.224), (.0360, -.240), (.0270, -.250)); b.brass(bl_, 0, ('#c89234', '#6e4a18'), shine=1.0); b.brass(add([tube([(x, yh + np.cos(a_) * r * 1.02, np.sin(a_) * r * 1.02) for x, r in zip(np.linspace(-.198, -.246, 9), (.0330, .0375, .0400, .0408, .0408, .0398, .0375, .0340, .0295))], .0021, 5) for a_ in np.linspace(0, TAU, 9)[:-1]] + [prof((.0405, -.214), (.0436, -.217), (.0405, -.221))]), 0, ('#ffd66a', '#9a6c26'), shine=1.1)
    cr_ = [prof((.0275, -.248), (.0350, -.251), (.0365, -.258), (.0350, -.264))] ; n_ = 7      # the crown: a band and seven points, each with a pearl of brass
    for j in range(n_): a_ = TAU * j / n_; u = A((0, np.cos(a_), np.sin(a_))); si = A((0, -np.sin(a_), np.cos(a_))); o = A((-.262, yh, 0)); pts = [o + u * .0350 - si * .0145, o + u * .0350 + si * .0145, o + u * .0475 + (-.036, 0, 0)]; m = Mesh([*pts, *[p_ - u * .0030 for p_ in pts]], [(0, 1, 2), (3, 5, 4), (0, 3, 4), (0, 4, 1), (1, 4, 5), (1, 5, 2), (2, 5, 3), (2, 3, 0)], crease=.9); cr_ += [m, ball(.0062, n=10).move(*(pts[2] + (-.003, 0, 0) + u * .001))]
    b.brass(add(cr_), 0, G, shine=1.1); b.brass(turned([(.0001, -.2560), (.0330, -.2575)], yh, 26), 0, ('#8a5e1e', '#4a3010'), shine=.5); Cm = Cling([bl_]); bolt(b, Cm, (-.196, .07, -.02), (-.246, .06, .012), .0030, 4, (GRN, '#c8ffe4'), 4, p=1.1); bolt(b, Cling([tube(P, .0112, 14)]), (-.146, .05, -.01), (.06, .05, .004), .0026, 7, (GRN, '#c8ffe4'), 5, .06, p=1.1)
    laid(b, k2, lambda m: m.rot('z', -1.5).rot('y', 8).move(-.010, .008, -.142)); lo_ = min(p[0].V[:, 1].min() for p in b.parts[k2:]); laid(b, k2, lambda m: m.move(0, -lo_, 0))
    Cp = Cling(pages, .003); bolt(b, Cp, (.150, .06, -.030), (.030, .06, .040), .0024, 5, (GRN, '#c8ffe4'), 6, p=1.0)
    T2 = Top([p[0] for p in cap], .004); crust(b, [(x, float(T2(x, z)) + .001, z) for x, z in zip(q.uniform(.050, .150, 26), q.uniform(.130, .185, 26)) if float(T2(x, z)) > .08], .0120, 4); cn = lambda x, z: tuple(Mesh([(x, .030, z)], np.zeros((0, 3), int)).rot('y', 7).move(-.016, 0, .052).V[0]); ices(b, [(cn(x, -Dp - .004), (.02 * k, -.12, -1), l, .0062) for k, (x, l) in enumerate(((-.160, .040), (-.128, .056), (-.090, .036), (.060, .034), (.100, .052), (.136, .038), (.168, .048)))] + [(cn(-W - .004, z), (-1, -.12, .1), l, .0058) for z, l in ((-.06, .036), (.02, .048), (.08, .034))]); crust(b, [cn(x, .124) for x in np.linspace(-.17, -.05, 14)], .0110, 7)
    b.iron(low(links([cn(-W - .004, .10), (-.246, .010, .176), (-.280, .010, .120), (-.292, .010, .050), (-.276, .010, -.010)], .0150, .0040)), 0, ('#7c808c', '#4a3a34'), .5); snow(b, (.225, -.050), (.040, .030), .010, 5, 28)


@model('rx_great_refractor', turn=0, size=1.12)
def _(b):
    """the Great Refractor: the front of the great telescope, torn from its tube: the black dew cap, the object glass cracked across with a piece fallen out, brass and rivets, the finder still strapped to it; hung with ice, the green burns running up to the lens"""
    q = rng(7); y0 = .104; B2 = ('#cc962e', '#6a4616'); T_ = lambda pr, n=56, **k: turned([(r, x) for r, x in pr], y0, n, **k)      # along x: the lens looks to -x
    outer = [(.0860, .110), (.0850, .200), (.0835, .300), (.0825, .392)]; tb = lathe([(r, x) for r, x in outer], 72, cap=False); tb = sub(tb, 2); jag = lambda v: v[:, 1] - .352 - .030 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 5 + 1) - .024 * noise(np.stack([np.cos(np.arctan2(v[:, 2], v[:, 0])), np.sin(np.arctan2(v[:, 2], v[:, 0])), 0 * v[:, 0]], 1) * 5, 3); tb, _x = split(tb, jag); v = tb.V; fl = np.clip((v[:, 1] - .325) / .06, 0, 1) ** 1.6 * (.030 + .030 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 3 + 2)); an = np.arctan2(v[:, 2], v[:, 0]); v[:, 0] += np.cos(an) * fl; v[:, 2] += np.sin(an) * fl; tb = thick(tb, .0032).rot('z', -90).move(0, y0, 0); b.brass(tb, 0, B2, shine=.9); inn = lathe([(.0790, .115), (.0770, .335)], 48, cap=False).rot('z', -90).move(0, y0, 0); b.paint(inn, '#1c1a20', ink=0, shine=0)
    b.brass(add([T_([(r - .002, x - w), (r + .0045, x - w + .001), (r + .0055, x), (r + .0045, x + w - .001), (r - .002, x + w)], cap=False) for r, x, w in ((.0858, .118, .0075), (.0850, .205, .0060), (.0838, .292, .0060))]), 0, GOLD, shine=1.0); b.brass(add([ball(.0040, n=8).move(x, y0 + np.cos(a_) * (r + .001), np.sin(a_) * (r + .001)) for r, x in ((.0852, .190), (.0846, .220), (.0840, .277), (.0834, .307)) for a_ in np.linspace(0, TAU, 25)[:-1]]), 0, ('#f0c058', '#8a5e1e'), shine=1.0)
    I = ('#4a4d5a', '#26242a'); b.iron(T_([(.0960, .000), (.1040, .002), (.1050, .010), (.1010, .016), (.1000, .096), (.1040, .100), (.1040, .110), (.0860, .114)], cap=False), 0, I, .5, ham=8); b.iron(T_([(.0900, .110), (.0905, .010), (.0960, .000)], cap=False), 0, ('#33343e', '#17161b'), .3); b.steel(add([ball(.0048, n=8).move(.056, y0 + np.cos(a_) * .1012, np.sin(a_) * .1012) for a_ in np.linspace(0, TAU, 19)[:-1]]), 0, ('#8a8e9a', '#4a4448')); b.brass(T_([(.0800, .010), (.0905, .008), (.0905, .020), (.0800, .022)], cap=False), 0, GOLD, shine=1.1)
    # the glass: milk-white with frost, cracked across, a piece out of it
    RL = .0835; a_ = np.linspace(0, TAU, 73)[:-1]; di = sg.Polygon(np.stack([np.cos(a_), np.sin(a_)], 1) * RL); gone = sg.Polygon([(.004, .020), (.026, .036), (.040, .110), (.112, .060), (.100, .006), (.046, .012)]); ck = sg.LineString([(-.10, -.036), (-.050, -.014), (-.028, -.026), (.004, .020)]).buffer(.0011); ck2 = sg.LineString([(-.028, -.026), (-.012, -.060), (-.020, -.10)]).buffer(.0009); gl = [g for g in di.difference(gone).difference(ck).difference(ck2).geoms if g.area > 1e-5]
    def glassy(m): fr, cl = split(m, lambda v: .034 + .016 * noise(v * 50, 4) - np.abs(v[:, 2] * .9 + v[:, 0] * .35 + .012) if True else 0); return fr, cl
    k0 = len(b.parts)
    for j, g in enumerate(gl):
        m = slab(g, .0080, 0, .0002, .0044, 3 + j, .0010); m.V[:, 1] += .010 * (1 - (np.hypot(m.V[:, 0], m.V[:, 2]) / RL) ** 2) * (m.V[:, 1] > .002); out, band = glassy(m)
        if out is not None: b.add(out, 'food', '#d2eaee', '#7ca8b8', (.02, .4), shine=1.5, gloss=22, ink=.7)
        if band is not None: b.add(band, 'food', '#7fd8c0', '#3a8a84', (.02, .4), shine=1.5, gloss=22, ink=.15)
    st = []                               # stars of frost from the rim inward and from the crack
    for k in range(64):
        an = q.uniform(0, TAU); l = q.uniform(.016, .046); p = A((np.cos(an), np.sin(an))) * RL * .97; u = -p / RL + A((-p[1], p[0])) / RL * q.normal() * .3; t = np.linspace(0, 1, 5); Q = p + u * (l * t)[:, None]
        if not di.difference(gone).contains(sg.LineString(Q[1:])): continue
        hh = .0084 + .010 * (1 - (np.hypot(*Q.T) / RL) ** 2); st.append(tube(np.stack([Q[:, 0], hh, Q[:, 1]], 1), .0021 * (1 - t) + .0003, 4))
    b.paint(add(st), '#f6fcff', ink=0, shine=0); laid(b, k0, lambda m: m.rot('z', 90).rot('x', 40).move(.024, y0, 0)); bk = lathe([(.0001, 0), (.0800, 0)], 40).rot('z', -90).move(.052, y0, 0); b.add(bk, 'food', '#24404e', '#101c26', (.02, .5), shine=.3, ink=0)
    # the finder
    zf, yf = -.052, y0 + .104; F = lambda pr, n=24: lathe([(r, x) for r, x in pr], n).rot('z', -90).move(0, yf, zf); b.brass(F([(.0001, .148), (.0165, .148), (.0180, .150), (.0180, .158), (.0165, .160), (.0160, .260), (.0120, .264), (.0118, .300), (.0145, .302), (.0145, .312), (.0001, .313)]), 0, GOLD, shine=1.0); b.iron(F([(.0001, .132), (.0190, .130), (.0205, .132), (.0205, .150), (.0170, .152)]), 0, I, .5); b.add(F([(.0001, .1290), (.0170, .1294), (.0170, .131)]), 'food', '#bfe4e4', '#6c9cac', (.02, .4), shine=1.4, ink=.5)
    for x in (.180, .262): c = A((x, y0, 0)); b.iron(add([hoop(A([(x - .01, yf, zf), (x, yf, zf), (x + .01, yf, zf)]), .0195, 1, 1, .0044, 24), sweep([(x, y0 + .076, -.038), (x, yf - .014, zf + .007)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], .0075, crease=.9)]), 0, I, .5)
    laid(b, 0, lambda m: m.move(-.180, 0, 0).rot('z', 3).rot('y', -31)); lo_ = min(p[0].V[:, 1].min() for p in b.parts); laid(b, 0, lambda m: m.move(0, -lo_, 0)); W_ = lambda p: tuple(Mesh([p], np.zeros((0, 3), int)).move(-.180, 0, 0).rot('z', 3).rot('y', -31).move(0, -lo_, 0).V[0])
    Cl = Cling([tb], .004); bolt(b, Cl, W_((.350, y0 + .06, -.09)), W_((.125, y0 + .06, -.08)), .0044, 3, (GRN, '#c8ffe4'), 8, .10, p=1.1); bolt(b, Cl, W_((.330, y0 + .09, .05)), W_((.140, y0 + .09, .04)), .0036, 6, (GRN, '#c8ffe4'), 6, .10, p=1.1); bolt(b, Cl, W_((.32, y0 - .03, .1)), W_((.15, y0 - .02, .1)), .0036, 9, (GRN, '#c8ffe4'), 6, .10, p=1.1)
    crust(b, [W_((x, y0 + r_ * np.cos(a) - .002, r_ * np.sin(a))) for x in np.linspace(.012, .100, 9) for a in (-.35, .0, .35) for r_ in (.103,)], .0120, 4); crust(b, [W_((x, y0 + .0880, z)) for x in np.linspace(.13, .30, 12) for z in (.012, .030)], .0110, 6); ices(b, [(W_((x, y0 - .062, s_ * (.075 if x > .11 else .090))), (.10, -1, -.55) if s_ < 0 else (.1, -1, .5), l, .0062) for s_ in (-1, 1) for x, l in ((.012, .046), (.040, .058), (.074, .040), (.128, .050), (.160, .044), (.214, .052), (.262, .040), (.300, .046))])
    sh = [];                              # what fell out of the glass, and a bent strip of the tube
    for k, (x, z, r) in enumerate(((-.262, -.090, .026), (-.222, -.132, .018), (-.270, -.146, .012), (-.180, -.170, .013))): a = np.sort(q.uniform(0, TAU, 5)) + np.arange(5) * .3; sh.append(low(slab(sg.Polygon(np.stack([np.cos(a), np.sin(a) * .8], 1) * r).convex_hull, .0066, 0, .0002, .0050, k, .0010).rot('z', 4).move(x, .0006, z)))
    b.add(add(sh), 'food', '#bfe6e2', '#6aa4ac', (.02, .4), shine=1.5, gloss=22); aa = np.linspace(-.1, 1.7, 26); R_ = .110; b.brass(low(sub(sweep([(.150 + np.cos(a) * R_, .008 + .010 * a, -.215 + np.sin(a) * R_) for a in aa], [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(26, .0120, .0032), up=(0, 1, 0), crease=.9), 1)), 0, GOLD, shine=1.0); b.paint(add([tube([(.150 + np.cos(a) * (R_ - .010), .0118 + .010 * a, -.215 + np.sin(a) * (R_ - .010)), (.150 + np.cos(a) * (R_ + (.004 if k % 5 else .009) - .002), .0118 + .010 * a, -.215 + np.sin(a) * (R_ + (.004 if k % 5 else .009) - .002))], .0007, 3) for k, a in enumerate(np.linspace(-.05, 1.65, 36))]), '#3a240c', ink=0); snow(b, (-.060, -.205), (.060, .018), .010, 3, 30)
