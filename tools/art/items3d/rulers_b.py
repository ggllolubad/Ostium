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
        a, e = A(a, float), A(e, float); L = np.linalg.norm(e - a); n = max(5, int(L / .011)); t = np.linspace(0, 1, n); P = a + (e - a) * t[:, None]; J = np.cumsum(q.normal(size=(n, 3)), 0) * L * wild / np.sqrt(n); J -= J[:1] + (J[-1:] - J[:1]) * t[:, None]; P = C(P + J + q.normal(size=(n, 3)) * .0022, r * .35); w = r * (1 - .86 * t) * np.interp(t, [0, .06], [.35, 1]); O.append(tube(P, w, 5)); I.append(tube(P + (P - C(P, 0)) * 1.2, w * .45, 4))
        if dep < 2:
            for _ in range(forks):
                i = q.integers(1, max(2, n - 2))
                if L < .045: continue
                d = e - a; d = d / max(L, 1e-6); s = np.cross(d, P[i] - C(P[i:i + 1], -.004)[0]); s /= max(np.linalg.norm(s), 1e-9); run(P[i], P[i] + (d * q.uniform(.3, .9) + s * q.choice((-1, 1)) * q.uniform(.5, 1.1)) * L * q.uniform(.20, .40) * (1 - .4 * t[i]), w[i] * .7, 2 if dep == 0 else 0, dep + 1)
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
    e = [0, .16, .30, .44, .58, .70, .80, .88, 1.]; rows = np.concatenate([np.linspace(e[k], e[k + 1], 4)[:-1] for k in range(8)] + [[1.]]); nr = len(rows); vv = np.linspace(0, 1, 46); V = np.stack(f(np.repeat(rows[:, None], 46, 1), np.repeat(vv[None], nr, 0)), -1).reshape(-1, 3); W = [[], []]; g = newpid()
    for k in range(8): i = (np.arange(k * 3, k * 3 + 3)[:, None] * 46 + np.arange(45)[None]).ravel(); W[1 if k in (2, 5, 7) else 0].append(np.concatenate([np.stack([i, i + 46, i + 47], 1), np.stack([i, i + 47, i + 1], 1)]))
    for k, cc in enumerate(c): m = thick(Mesh(V.copy(), np.concatenate(W[k]), crease=.2), r * .075).one(); kit.BODY[int(m.P[0])] = g; b.add(m, 'food', *cc, (.06, .7), shine=.25, ink=.9)
    L = [tube(np.stack(f(np.linspace(.12, .97, 14), np.full(14, v)), 1) + n * r * .004, r * .006, 3) for v in np.linspace(.06, .94, 13)]; b.paint(add(L), tone(c[0][1], 1, .8), ink=0)


def leaf(b, m, c=GOLD, seed=1, fr=15., w=.022, bare=.40, **k):
    """gold leaf over black stone: a net of cracks with black in it, and places where the leaf is gone"""
    c = (tone(c[0], 1.06, .84), tone(c[1], 1.05, .80)); a, r_ = split(m, lambda v: fault(v, fr, seed) - w * 1.9); s, g = split(r_, lambda v: .80 - bare - noise(v * fr * .55, seed + 5) - .45 * noise(v * fr * 2.2, seed + 6)); 
    for x, i in ((a, 0), (s, .3)):
        if x is not None and len(x.F): b.add(x, 'food', '#15111c', BLACK, (.05, .5), shine=.35, ink=i)
    b.brass(g, 0, c, **{'shine': .32, **k})
def ices(b, L, c=('#dceefa', '#7ea6c6')):
    """icicles: [(point, direction, length, radius)]"""
    b.add(low(add([icicle(p, d, l, r, j) for j, (p, d, l, r) in enumerate(L)])), 'sheet', *c, (0, 0, 0, .1), shine=1.2, gloss=20)
def crust(b, P, r, seed=1, flat=.62, line=False):
    """a cap of snow lying along P: soft on top, its edge in scallops, no lumps"""
    q = rng(seed); P = smooth_path(A(P), 3) if line else A(P); rr = r * q.uniform(.75, 1.30, len(P)); lo, hi = P.min(0) - r * 2.2, P.max(0) + r * 2.2
    def f(p):
        d = np.full(p.shape[:-1], 9.)
        for c, a in zip(P, rr): d = smin(d, np.linalg.norm((p - c) / A((1.15, flat, 1.)), axis=-1) - a, r * .75)
        return (d + r * .10 * noise(p * (.7 / r), seed)) * .8
    b.add(low(body(f, lo, hi, max(r * .20, .0022))), 'sheet', *SNOW, (0, 0, 0, .1), shine=.15, gloss=12, ink=.7)
def snow(b, at, r, h=.010, seed=1, n=26):
    """a little drift: one soft low body with a scalloped foot, a few crumbs"""
    q = rng(seed); k = 7; t = np.linspace(-1, 1, k); P = np.stack([at[0] + t * r[0] * .86, np.full(k, -.002), at[1] + q.normal(size=k) * r[1] * .28], 1); w = np.sqrt(1 - (t * .86) ** 2) * r[1] * q.uniform(.75, 1.15, k)
    def f(p):
        d = np.full(p.shape[:-1], 9.)
        for c, a in zip(P, w): d = smin(d, (np.linalg.norm((p - c) / A((1.35 * a, h * 1.5, a)), axis=-1) - 1) * h, h * .7)
        return d + h * .16 * noise(p * A((60, 0, 60)), seed)
    X = (r[0] + r[1] * 1.6, 0, r[1] * 2.2); b.nofit.append(len(b.parts)); b.add(body(f, (at[0] - X[0], 0, at[1] - X[2]), (at[0] + X[0], h * 2.4, at[1] + X[2]), .0026), 'sheet', *SNOW, (0, 0, 0, .1), shine=.15, gloss=12, ink=.55)
    e = q.uniform(0, TAU, 9); b.nofit.append(len(b.parts)); b.add(add([low(ball(a, a * .7, a * .9, 7).move(at[0] + np.cos(x) * r[0] * g, a * .5, at[1] + np.sin(x) * r[1] * g * 1.3)) for x, a, g in zip(e, q.uniform(.0018, .0042, 9), q.uniform(1.1, 1.5, 9))]), 'sheet', *SNOW, (0, 0, 0, .1), shine=.15, ink=.5)
def on_path(P, s):
    """the point a share s (0..1) of the way along a path"""
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return A([np.interp(np.asarray(s) * d[-1], d, P[:, i]) for i in range(3)]).T
def hoop(P, r, i, k=1.01, th=.0013, n=26):
    """a line round a horn or a pole P (radii r) at its i-th point"""
    d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; d = d / np.linalg.norm(d); u = np.cross(d, (0, 1, 0)) if abs(d[1]) < .95 else np.cross(d, (1, 0, 0)); u /= np.linalg.norm(u); v = np.cross(u, d); c = np.linspace(0, TAU, n)[:, None]; R = r[i] if np.ndim(r) else r; return tube(P[i] + (np.cos(c) * u + np.sin(c) * v) * R * k, th, 5)
def ribbon(P, w, th=.0022, side=(1, 0, 0), wave=0.0, seed=1, n=9, off=0., up_=0.):
    """a band of cloth along P (metres), w wide across `side`"""
    P = smooth_path(P, 7); s = A(side, float); d = np.gradient(P, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; S = s - d * (d @ s)[:, None]; S /= np.linalg.norm(S, axis=1)[:, None]; N = np.cross(S, d); t = np.linspace(0, 1, len(P)); v = np.linspace(-.5, .5, n); N *= np.where(N[:, 1] < 0, -1, 1)[:, None]; v2 = v + off / w; V = P[:, None] + S[:, None] * ((v * w + off)[None, :, None]) + N[:, None] * ((wave * np.sin((v * w + off)[None] / .056 * 7 + t[:, None] * 9 + seed)) + up_)[..., None]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); i = (np.arange(len(P) - 1)[:, None] * n + np.arange(n - 1)[None]).ravel(); F = np.concatenate([np.stack([i, i + n, i + n + 1], 1), np.stack([i, i + n + 1, i + 1], 1)]); m = Mesh(V.reshape(-1, 3), F, np.stack([np.repeat(L[:, None], n, 1), np.repeat(v[None] * w, len(P), 0), 0 * V[..., 0]], -1).reshape(-1, 3), crease=.3); return thick(m, th)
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
    m = low(body(f, (-.140, -.002, -.215), (.200, .130, .120), .0052)); top = Top([m], .004); C_ = Cling([m]); b.iron(m, 0, I, .45, ham=9, shine=.45); [bolt(b, C_, p, e_, .0030, k, forks=4) for k, (p, e_) in enumerate((((-.050, .13, .080), (-.045, .11, -.070)), ((.150, .10, .050), (.095, .10, -.090)), ((.030, .10, -.150), (-.030, .10, -.090))))]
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
    J = ribbon([(.052, float(top(.052, -.040)) + .001, -.034), (.106, float(top(.106, -.080)) + .004, -.078), (.150, .012, -.108), (.200, .005, -.138), (.246, .010, -.176), (.268, .004, -.222)], .050, .0030, (.55, 0, 1), .0012, 3); b.leather(J, ('#b09a78', '#6e5a40')); JP = smooth_path([(.052, float(top(.052, -.040)) + .001, -.034), (.106, float(top(.106, -.080)) + .004, -.078), (.150, .012, -.108), (.200, .005, -.138), (.246, .010, -.176), (.268, .004, -.222)], 7); q = rng(4); C2 = Cling([J]); W = []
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
    b.iron(add([rbox(.082, .006, .046, .002, (4, 1, 3), .0006, 3).move(-.060, .050, -.227)]), 0, ('#767480', '#5a4036'), .5); b.paint(rbox(.046, .0022, .0088, .0009).move(-.060, .0530, -.227), '#060408', ink=.4, shine=0); b.steel(add([ball(.0046, .0036, .0046, 9).move(-.060 + sx * .034, .0530, -.227 + sz * .017) for sx in (-1, 1) for sz in (-1, 1)]), 0, ('#a0a0ac', '#4a4048')); 
    laid(b, k0, lambda m: m.rot('x', -13).rot('y', -7).move(-.004, .060, -.040)); lo_ = min(p[0].V[:, 1].min() for p in b.parts[k0:]); laid(b, k0, lambda m: m.move(0, -lo_, 0))
    b.wood(low(add([box(-.235, .200, 0, .046, .0, .052, .004, (14, 2, 2), .0030, 7, 14).rot('y', -3).move(.010, 0, .176), box(-.190, .235, .0, .044, .0, .040, .004, (14, 2, 2), .0030, 8, 14).rot('y', 6).move(-.020, .044, .200)])), W2, 2.2, .4)      # a step of the booth, under it
    T = Top([p[0] for p in b.parts[k0:] if p[1] != 'emit'], .004); up_ = lambda x, z, h=.0060: (x, float(T(x, z)) + h, z); V1 = ('#5c3a88', '#2e1c4c')
    P = [(-.232, .006, -.210), (-.205, .012, -.130), up_(-.200, -.060, .010), up_(-.180, .010, .014), up_(-.130, .050, .020), up_(-.050, .062, .022), up_(.040, .036, .022), up_(.095, -.020, .018), up_(.128, -.090, .010), (.150, .014, -.160), (.176, .006, -.215), (.205, .006, -.262)]; S = ribbon(P, .056, .0034, (.60, 0, .80), .0028, 2, 13); b.cloth(S, V1, 700, .10); SP = smooth_path(P, 7); C2 = Cling([S], .003)
    def cross(s, l=.020):
        o = on_path(SP, s); d = on_path(SP, min(s + .012, 1)) - on_path(SP, s - .012); d /= np.linalg.norm(d); w = A((.60, 0, .80)); w = w - d * (w @ d); w /= np.linalg.norm(w); L = []
        for a, e_, r in ((d * -l * 1.0, d * l * .7, .0046), (w * -l * .62, w * l * .62, .0046)): L.append(tube(C2(o + a + (e_ - a) * np.linspace(0, 1, 9)[:, None] + (0, .010, 0), .0010), r, 5))
        return add(L)
    b.cloth(add([cross(s, l) for s, l in ((.09, .028), (.50, .026), (.89, .030))]), ('#eee2c4', '#a89468'), 900, 0, ink=.5)
    b.cloth(add([ribbon(P, .0034, .0012, (.60, 0, .80), .0028, 2, 3, s * .0225, .0016) for s in (-1, 1)]), ('#cfc4b4', '#7e7468'), 900, 0, ink=.25); FR = []
    for o, d in ((SP[0], SP[0] - SP[2]), (SP[-1], SP[-1] - SP[-3])):
        d = d * (1, 0, 1); d /= np.linalg.norm(d); w = A((.60, 0, .80)); w = w - d * (w @ d); w /= np.linalg.norm(w)
        for u in np.linspace(-.026, .026, 12): p0 = o + w * u; FR.append(tube([p0, p0 + d * .007 + (0, .001, 0), p0 + d * q.uniform(.008, .020) + w * q.normal() * .003 - (0, .002, 0)], [.0021, .0026, .0014], 5))
    b.cord(low(add(FR)), ('#4a4048', '#1e181e'))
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
            an = np.radians(q.uniform(lo_ + 2, hi_ - 2)); l = q.uniform(.014, .060) * (1 if q.random() < .8 else 1.7); u = -A((np.cos(an), np.sin(an))); s = A((-u[1], u[0])) * q.normal() * .35; p = c0 - u * (R - .002); t = np.linspace(0, 1, 6); L_ = np.stack([p[0] + (u[0] + s[0] * t) * l * t, np.full(6, H + .0004), p[1] + (u[1] + s[1] * t) * l * t], 1)
            if not g.buffer(-.003).contains(sg.LineString(L_[1:, [0, 2]])): continue
            CR.append(tube(L_, .0019 * (1 - t) + .0003, 4)); i = q.integers(1, 4); CR.append(tube([L_[i], L_[i] + A((u[0] * .7 - u[1] * .5, 0, u[1] * .7 + u[0] * .5)) * l * .35], [.0011, .0003], 4))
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
    f0 = lambda p: smin(smin(s_cap(p, at(-.230, 0, .076), at(.000, 0, .062), .078, .064), s_ell(p, at(.070, 0, .048), (.092, .046, .082)), .05), np.min([s_ell(p, c, (r * 1.15, r * .95, r)) for c, r in toes], 0), .018); bite = lambda p: np.maximum(r1 - np.linalg.norm(p - B1, axis=-1), r2 - np.linalg.norm(p - B2, axis=-1)); f = lambda p: np.maximum(f0(p) + .0014 * noise(p * 40, 3) * np.clip(-bite(p) / .02, 0, 1), bite(p))
    m = low(body(f, (-.250, -.003, -.180), (.300, .165, .215), .0052)); bl, sk = split(m, lambda v: -bite(v) - .0026); bl, sk = (sk, bl) if bite(sk.V).mean() > bite(bl.V).mean() else (bl, sk); b.add(bl, 'plain', '#040307', '#020203', (0, 0, 0), shine=0, ink=.7); b.add(sk, 'sheet', '#8c9db0', '#4e6076', (0, 0, 0), shine=.1, ink=.8)
    ring = []                             # the rim of each bite, sharp as a punch
    P, N = skin(sk, .0070, 3); mid = d * np.clip(P @ d, -.24, .10)[:, None] + (0, .045, 0); N = N * np.where(np.sum(N * (P - mid), 1) < 0, -1, 1)[:, None]; l = P @ d; w = P @ s; ok = (P[:, 1] > .010) & (bite(P) < -.004) & (N[:, 1] > -.55); P, N, l, w = P[ok], N[ok], l[ok], w[ok]; D = d[None] * 1.0 + s[None] * (w / .085 * .55)[:, None] - A((0, 1., 0)) * np.clip(np.abs(w) / .075, 0, 1)[:, None] * .55; D = D - N * np.sum(D * N, 1)[:, None]; L = np.where(l > .10, .030, np.where(l > .03, .050, .078)) * (1 - .25 * noise(P * 22, 9)); tip = P + D / np.linalg.norm(D, axis=1)[:, None] * L[:, None] * 1.3; ok = (bite(tip) < .002) & (l < .160); o = np.argsort(-l[ok]); fur(b, locks(P[ok][o], N[ok][o], D[ok][o], L[ok][o], np.where(L[ok][o] > .055, .0068, .0054), 8, .25, .45, 7, .34), WHITE)
    P, N = skin(sk, .021, 8); w = P @ s; l = P @ d; ok = (P[:, 1] > .012) & (P[:, 1] < .060) & (np.abs(w) > .050) & (l < .02) & (bite(P) < -.02); sg_ = np.sign(w[ok])[:, None]; n = s[None] * sg_; D = n * .75 - A((0, 1., 0)) * .35 + d * .25; fur(b, locks(P[ok], np.tile(A((0, 1., 0)), (ok.sum(), 1)), D, .066, .0085, 8, .5, .4, 9), WHITE, tips=.5)      # the long hanging fringe of the arm
    C1, C2 = [], []
    for k, (p, r) in enumerate(toes): w = (k - 2) * .20; u = d + s * w; u /= np.linalg.norm(u); L_ = .098 - .006 * abs(k - 2); t = np.linspace(0, 1, 14); Q = p + u * (r * .55) + u * (L_ * t)[:, None] + A((0, 1, 0)) * (.022 * np.sin(t * 2.3) - .030 * t ** 2 + .006)[:, None]; C1.append(low(sweep(Q, [(np.cos(c) * .82, np.sin(c) * (1.1 if np.sin(c) > 0 else .8)) for c in np.linspace(0, TAU, 15)[:-1]], np.interp(t, [0, .2, .75, 1], [.0140, .0142, .0075, .0008]), up=(0, 1, 0), crease=.4))); C2.append(low(tube(Q[1:-1] + (0, .0118 * 1, 0) * (1 - t[1:-1, None]) ** .55 + s * .003, np.sin(np.linspace(.15, 3.0, 12)) * .0019 + .0002, 5)))
    b.add(add(C1), 'food', '#4a4c58', '#17181f', (.04, .4), shine=1.5, gloss=20); b.paint(add(C2), '#a8b4c4', ink=0)
    T = Top([m], .004); IC = []
    for k in range(17): sgn = 1 if k % 3 else -1; l_ = q.uniform(-.20, .03); w = sgn * q.uniform(.078, .092); p = at(l_, w * .84, q.uniform(.024, .044)); IC.append((p, s * sgn * .8 + d * .15 + A((0, -.30, 0)), q.uniform(.034, .070), .0062)) if bite(p[None])[0] < -.030 else None
    ices(b, IC)
    # the hunters' necklace, slipped down round the wrist
    e = np.linspace(0, TAU, 60)[:-1]; W_ = np.stack([at(-.006 + .016 * np.sin(a), np.cos(a) * .084, .060 + np.sin(a) * .074) for a in e]); W_ = W_[(W_[:, 1] > .008)]; W_ = W_[np.argsort(W_ @ s)]; b.leather(tube(smooth_path(W_[::3], 5), .0050, 8), ('#6a4c34', '#3a281a')); TT, BB = [], []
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
    T = Top([m], .004); G = []            # the grooves of the horn run with it
    for P, r0, r1 in lines:
        P = smooth_path(P, 6); n_ = len(P); d_ = np.gradient(P, axis=0); d_ /= np.linalg.norm(d_, axis=1)[:, None]; si = np.cross(d_, (0, 1., 0)); si /= np.linalg.norm(si, axis=1)[:, None]; v_ = np.cross(si, d_); rr = r0 + (r1 - r0) * np.linspace(0, 1, n_) ** 1.15
        for k in range(7 if r0 > .02 else 4): a_ = q.uniform(.25, 2.9); i0 = q.integers(1, max(2, n_ // 2)); i1 = min(n_ - 1, i0 + q.integers(4, max(5, n_ // 2))); w_ = np.sin(np.linspace(.1, 3.04, i1 - i0)); G.append(tube((P + (si * np.cos(a_) + v_ * np.sin(a_)) * (rr * 1.015)[:, None])[i0:i1], w_ * .0017 + .0001, 5))
    b.paint(add(G), '#5e4e38', ink=0)
    R_ = []                               # torn roots in the empty crotch
    for k in range(22): a = q.uniform(-1.1, 1.1) + (np.pi if k % 2 else 0); p = C + A((np.cos(a) * .030, .026, np.sin(a) * .030 + .030)); u = A((-np.cos(a) * .3, .9, .25 + q.normal() * .3)); l = q.uniform(.024, .050); t = np.linspace(0, 1, 7); R_.append(tube(p + u * (l * t)[:, None] + A((np.cos(a + 1.5), 0, np.sin(a + 1.5))) * (l * .5 * t ** 2)[:, None] - A((0, 1, 0)) * (l * .5 * t ** 2)[:, None], np.linspace(.0056, .0008, 7), 6))
    b.add(add(R_), 'food', '#efe6d2', '#9c8c74', (.05, .8), shine=.3)
    up_ = lambda x, z, h=-.004: (x, float(T(x, z)) + h, z)
    for x, z, d, r, k, s, n in ((.140, .046, (.55, .35, -.76), .074, 'violet', 3, (.1, 1, .25)), (.172, .084, (.86, .30, -.40), .080, 'pink', 5, (0, 1, .1)), (.104, .034, (.35, .30, -.90), .040, 'yellow', 8, (0, 1, .3)), (-.196, .092, (-.80, .30, -.55), .066, 'yellow', 4, (0, 1, .1)), (-.224, .150, (-.98, .15, .10), .060, 'pink', 9, (0, 1, 0)), (-.080, .062, (.95, .2, .2), .046, 'violet', 2, (0, 1, 0)), (.030, -.110, (.93, .2, -.35), .050, 'yellow', 6, (0, 1, 0))): bracket(b, A(up_(x, z, -.010)) + A(d) * .016, d, r, FUNG[k], s, n)
    rose(b, up_(.052, -.040, .004), .036, (.2, 1, -.55), ROSE['dusk'], 3, 3); rose(b, up_(-.040, -.058, .000), .031, (-.3, 1, -.6), ROSE['lilac'], 5, 3); rose(b, up_(.086, .004, .000), .024, (.5, 1, -.3), ROSE['plum'], 7, 2)
    P, N, D_ = [], [], []                 # beard moss, hung over the beams
    for x0, z0, x1, z1, k in ((-.100, .020, -.165, .056, 70), (.092, .022, .146, .062, 56), (-.030, -.150, -.080, -.170, 30)):
        for _ in range(k): u = q.random(); x, z = x0 + (x1 - x0) * u + q.normal() * .006, z0 + (z1 - z0) * u + q.normal() * .008; P.append(up_(x, z, .002)); N.append((0, 1., 0)); D_.append((q.normal() * .16, -.10, -1.))
    G = locks(A(P), A(N), A(D_), q.uniform(.035, .085, len(P)), .0034, 9, 1.3, 1.2, 7, .6)
    for g, c in zip(G, (('#5a6838', '#2a3218'), ('#48562e', '#202814'), ('#6e7c44', '#363f20'))): b.add(low(g), 'hide', *c, shine=.08, ink=.6)
    moss(b, [up_(-.130, .040, 0), up_(-.110, .030, 0), up_(-.148, .054, 0), up_(-.160, .056, 0), up_(-.050, -.158, 0), up_(-.036, -.150, 0), up_(-.066, -.162, 0), up_(-.080, -.166, 0)], .016, 3, ('#6e7c44', '#3a4524')); moss(b, [up_(.098, .026, 0), up_(.112, .036, 0), up_(.128, .048, 0), up_(.146, .062, 0)], .015, 5, ('#6e7c44', '#3a4524')); b.bone(add([low(ball(.0105, .0095, .0095, 14, .0008, k).move(x, .0100, z)) for k, (x, z) in enumerate(((-.090, -.216), (-.112, -.222), (-.134, -.218), (-.158, -.226), (.056, -.226), (.232, -.120)))]), ('#e6d8b0', '#8e7c54'), shine=.6); b.cord(tube([(-.064, .003, -.212), (-.10, .010, -.219), (-.14, .010, -.222), (-.180, .003, -.232)], .0018, 5), ('#8a7048', '#54422a'))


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
    lp = lambda x, z: (x, float(T2(x, z)) + .001, z); [bracket(b, lp(x, z), d_, r_, FUNG[k], sd, n_, 4) for x, z, d_, r_, k, sd, n_ in ((.018, -.036, (-.70, .42, .45), .044, 'violet', 1, (.3, 1, -.1)), (.032, -.030, (.62, .50, .60), .040, 'pink', 2, (-.2, 1, -.3)), (.026, -.044, (.45, .40, -.80), .046, 'yellow', 3, (0, 1, .3)), (.012, -.048, (-.62, .55, -.56), .036, 'pink', 4, (.2, 1, .3)))]
    moss(b, [(x, float(T2(x, z)) - .002, z) for x, z in ((.022, -.040), (.028, -.044), (.016, -.040), (.024, -.034))], .013, 4, ('#7c8a4c', '#444f2a'))
    c = smooth_path([(-.222, .012, -.112), (-.180, .012, -.160), (-.110, .012, -.186), (-.040, .012, -.176), (.030, .012, -.196), (.090, .012, -.180)], 8); st_ = on_path(c, np.linspace(0, .97, 17)); [pearl(b, (*(p * (1, 0, 1) + (0, r, 0)),), r) for p, r in zip(st_, np.interp(np.linspace(0, 1, 17), [0, .5, 1], [.0095, .0135, .0095]))]; [pearl(b, (x, r, z), r) for x, z, r in ((.130, -.200, .0105), (.160, -.168, .0125), (.204, -.186, .0100))]; b.cord(tube([(.086, .008, -.182), (.108, .003, -.170), (.126, .002, -.176)], .0016, 5), ('#c8bca0', '#857a60'))
    PT = [];                              # petals, fallen
    for k in range(22): x, z = q.uniform(-.24, .28), q.uniform(-.215, .10); r = q.uniform(.009, .015); PT.append((k % 3, low(thick(grid(lambda u, w: ((u - .5) * r * 2, .003 + r * .5 * (u - .5) ** 2 * 4 + r * .4 * np.abs(w - .5), (w - .5) * r * 1.7 * np.sin(np.clip(u * .85 + .1, 0, 1) * np.pi) ** .6), 6, 5), .0010).rot('y', q.uniform(0, 360)).move(x, 0, z))))
    for j, cc in enumerate((ROSE['dusk'][1], ROSE['lilac'][1], ROSE['plum'][1])): b.add(add([m for i, m in PT if i == j]), 'food', *cc, (.05, .8), shine=.2, ink=.8)


@model('rx_green_lion', turn=0, size=1.06)
def _(b):
    """the Green Lion: one great clipped paw of yew, its claws dead wood; the gardeners' shears still stand in it; at the broken end the iron frame it was trained on; their lead label, mould and puffballs"""
    q = rng(6); d = A((-.86, 0, -.51)); s = A((.51, 0, -.86)); at = lambda l, w, y: d * l + s * w + A((0, y, 0)); toes = [(at(.158 - .014 * abs(k - 1.5) ** 1.6, w, .052), .049 - .003 * abs(k - 1.5)) for k, w in enumerate((-.112, -.038, .038, .112))]
    f0 = lambda p: smin(smin(s_cap(p, at(-.205, 0, .094), at(.010, 0, .078), .086, .076), s_ell(p, at(.060, 0, .056), (.092, .058, .098)), .045), np.min([s_ell(p, c, (r * 1.05, r, r * .84)) for c, r in toes], 0), .006); en = lambda p: p @ d + .196; f = lambda p: smax(f0(p) + .0100 * noise(p * 19, 3) + .0050 * noise(p * 44, 4), -(en(p) + .012 * noise(p * 50, 5)), .004)
    m = low(body(f, (-.275, -.003, -.215), (.270, .195, .235), .0058)); cut, sk = split(m, lambda v: en(v) - .016); b.wood(cut, ('#4a3826', '#1c140c'), 3, .2); b.add(sk, 'food', '#22341e', '#0e180c', (.10, .8), shine=.05, ink=.8)
    P, N = skin(sk, .0074, 3); mid = d * np.clip(P @ d, -.2, .09)[:, None] + (0, .052, 0); N = N * np.where(np.sum(N * (P - mid), 1) < 0, -1, 1)[:, None]; ok = (P[:, 1] > .005) & (N[:, 1] > -.75) & (noise(P * 13, 21) + .3 * noise(P * 40, 22) - np.clip((P @ d - .02) / .03, 0, 1) < .62); P, N = P[ok], N[ok]; cl = noise(P * 19, 3) + .9 * np.exp(-(np.min([np.abs(P @ s - w_) for w_ in (-.075, 0, .075)], 0) / .012) ** 2) * (P @ d > .085) + .5 * noise(P * 44, 4) - .35 * N[:, 1] + .25 * q.normal(size=len(P)); o = np.argsort(cl); k = len(o); 
    for a, e, c, i in ((0, .30, ('#7c9a52', '#3e5628'), .55), (.30, .68, ('#567a3e', '#2a4220'), .6), (.68, 1., ('#3a5a30', '#1a2c18'), .6)): j = o[int(a * k):int(e * k)]; b.add(low(leafage(P[j] + N[j] * .002, N[j], .0205, .46, int(a * 100) + 3, .10, .15)), 'food', *c, (.06, .9), shine=.25, gloss=10, ink=i)
    bald = [];                            # where the yew died: twigs
    P2, N2 = skin(sk, .012, 9); mid = d * np.clip(P2 @ d, -.2, .09)[:, None] + (0, .052, 0); N2 = N2 * np.where(np.sum(N2 * (P2 - mid), 1) < 0, -1, 1)[:, None]; ok = (noise(P2 * 13, 21) + .3 * noise(P2 * 40, 22) - np.clip((P2 @ d - .02) / .03, 0, 1) > .58) & (P2[:, 1] > .02)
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
    k0 = len(b.parts); lb = slab(sg.box(-.038, -.022, .038, .022), .0040, 0, .0012, .0056, 5, .0018); b.steel(lb, 0, ('#8e949e', '#565c66'), shine=.6); le = letters('LEO', .020, .0016).rot('x', 90); le.V[:, 1] -= le.V[:, 1].min(); le.V[:, 2] -= (le.V[:, 2].max() + le.V[:, 2].min()) / 2 + .002; b.paint(le.move(.003, .0040, 0), '#23262c', ink=0); laid(b, k0, lambda m: m.rot('y', -16).rot('x', -5).move(.140, .004, -.150)); b.iron(tube(smooth_path([(.106, .008, -.138), (.082, .010, -.116), (.090, .010, -.086), (.074, .040, -.066)], 6), .0017, 6), 0, ('#8a8e98', '#5a4a40'))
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
    for a, t_ in ((-30, 'XI'), (0, 'XII'), (30, 'I')): L = letters(t_, .066, .0034).rot('x', 90); L.V[:, 1] -= L.V[:, 1].min(); L.V[:, [0, 2]] -= (L.V[:, [0, 2]].max(0) + L.V[:, [0, 2]].min(0)) / 2; L.V[:, 0] *= .80; p = pol(.233, a); b.add(L.rot('y', a).move(p[0], .0178, p[1]), 'food', '#1c1f2a', '#0c0d12', (.05, .5), shine=.6)
    st = []                               # the stars in the blue
    for k in range(38):
        r, a = .165 * np.sqrt(q.uniform(.09, .95)), q.uniform(-60, 60); p = pol(r, a)
        if keep(*map(np.array, p)): z = q.uniform(.0009, .0020); st.append(ball(z, z * .5, z, 6).move(p[0], .0182, p[1])); (st.extend([tube([(p[0] - z * 3, .0184, p[1]), (p[0] + z * 3, .0184, p[1])], [.0002, .0002], 3), tube([(p[0], .0184, p[1] - z * 4), (p[0], .0184, p[1] + z * 4)], .0003, 3)]) if k % 5 == 0 else None)
    b.paint(add(st), '#f0e6c0', ink=0, shine=0)
    # the golden sun behind the pivot, half of it left
    sn = [sweep([up3(.040, a, .0225), up3(.060, a, .0215), up3(.082 if k % 2 else .070, a, .0200)], [(-1, 0), (0, 1), (1, 0), (0, -1)], [[.0092, .005], [.0056, .004], [.0004, .0006]], up=(0, 1, 0), crease=.9) for k, a in enumerate(np.linspace(-84, 84, 13))]; b.brass(add(sn), 0, ('#f0b840', '#8a5a1a'), shine=1.0); dm = lathe([(.0480, .0160), (.0470, .0240), (.0380, .0290), (.0200, .0315), (.0001, .0320)], 40, arc=(-4, 184)); b.brass(dm.move(C0[0], 0, C0[1]), 0, ('#e0a836', '#8a5a1a'), shine=1.0)
    # the hands: blued steel. XII stands under both
    HB = ('#7c8cb4', '#343e60')
    def hand(a, L_, w, y, tail, spade):
        O = [(-w * .55, -tail), (-w * 1.5, -tail * .86), (-w * 1.5, -tail * .62), (-w * .55, -tail * .44), (-w * .8, .0)] + ([(-w * .55, L_ * .50), (-w * 2.5, L_ * .62), (-w * 2.2, L_ * .74), (-w * .6, L_ * .88)] if spade else [(-w * .45, L_ * .72), (-w * 1.3, L_ * .78), (-w * .3, L_ * .86)]); O = O + [(0, L_)] + [(-x, z) for x, z in O[::-1]]; h = slab(sg.Polygon(O).buffer(0), .0075, 0, .0002, .0050, 3, .0024); rd = tube([(0, .0078, -tail * .3), (0, .0082, L_ * .55)], [.0016, .0010], 4); T = lambda m: m.rot('y', a).move(C0[0], y, C0[1]); b.add(T(h), 'iron', *HB, (0, 5, .5), shine=1.4, gloss=20); b.paint(T(rd), '#d4def4', ink=0)
    hand(.4, .184, .0125, .0345, .075, True); hand(-6.2, .296, .0088, .0465, .088, False)
    k0 = len(b.parts); b.brass(add([lathe([(.0205, .030), (.0225, .040), (.0215, .054), (.0165, .0585), (.0001, .0590)], 4, crease=.95).rot('y', 45)]), 0, ('#c89234', '#7a5018'), shine=1.0)      # a square setting, its floor bright, its four claws bent out
    b.brass(add([tube(smooth_path([(np.cos(a) * .0150, .056, np.sin(a) * .0150), (np.cos(a) * .0215, .066, np.sin(a) * .0215), (np.cos(a) * (.031 + .006 * k), .068 - .003 * k, np.sin(a) * (.031 + .006 * k)), (np.cos(a) * (.037 + .008 * k), .062 - .006 * k, np.sin(a) * (.037 + .008 * k))], 5), np.linspace(.0050, .0014, 16), 7) for k, a in enumerate(np.radians((0, 90, 180, 270)))]), 0, GOLD, shine=1.1); b.brass(add([tube([(np.cos(a) * .003, .0592, np.sin(a) * .003), (np.cos(a + .2) * .014, .0592, np.sin(a + .2) * .014)], .0007, 3) for a in np.radians((20, 95, 170, 250, 310))]), 0, ('#6a4416', '#3a240c'), ink=0); laid(b, k0, lambda m: m.move(C0[0], 0, C0[1]))
    Cl = Cling([rim, sk], .004); 
    for (r0, a0), (r1_, a1), s_ in (((.350, 34), (.215, 14), 3), ((.348, -36), (.190, -40), 5), ((.345, 6), (.250, 18), 8)): bolt(b, Cl, up3(r0, a0, .03), up3(r1_, a1, .03), .0036, s_, (GRN, '#c8ffe4'), 6, p=1.1)
    # the rime that grew in from the rim, white and stiff
    k = 210; a = -43 + 44 * q.random(k) ** 1.3; r = q.uniform(.288, .316, k); P = A([up3(r_, a_, .026) for r_, a_ in zip(r, a)]); D_ = A([np.r_[C0[0], 0, C0[1]] - (p_[0], 0, p_[2]) for p_ in P]); D_ /= np.linalg.norm(D_, axis=1)[:, None]; D_ = D_ + q.normal(size=(k, 3)) * .22 * (1, .3, 1); fur(b, locks(P, np.tile(A((0, 1., 0)), (k, 1)), D_, np.interp(a, [-43, -26, -10, 1], [.078, .050, .034, .026]), .0030, 7, .25, 1.4, 4), (('#fbfeff', '#c0d2e2'), ('#e2edf6', '#9ab2c8'), ('#bcd0e0', '#7892aa')), tips=.3)
    gears = len(b.parts)
    for (x, z, R_, n_, tl, rt) in ((.182, -.118, .050, 15, (8, 0, -10), 12), (.236, -.060, .030, 11, (4, 0, 6), 40)):      # two wheels of the works
        th = np.linspace(0, TAU, n_ * 4, endpoint=False); rad = np.where((np.arange(n_ * 4) % 4) < 2, R_, R_ * .84); g = sg.Polygon(np.stack([np.cos(th) * rad, np.sin(th) * rad], 1)); holes = [sg.Polygon([(np.cos(a_) * r_, np.sin(a_) * r_) for a_, r_ in [(c + d_, R_ * .66) for d_ in np.linspace(-.38, .38, 7)] + [(c + .24, R_ * .32), (c - .24, R_ * .32)]]) for c in np.arange(5) * TAU / 5]
        for h_ in holes: g = g.difference(h_)
        k0 = len(b.parts); b.brass(slab(g, .0100, 0, .0002, .0050, 3, .0014), 0, ('#c08e34', '#6a4618'), shine=1.0); b.iron(lathe([(R_ * .16, -.003), (R_ * .16, .015), (.0001, .017)], 12), 0, ('#6a6e7a', '#3a3436')); laid(b, k0, lambda m: m.rot('y', rt).rot('x', tl[0]).rot('z', tl[2]).move(x, .008, z)); [low(p[0]) for p in b.parts[k0:]]
    laid(b, 0, lambda m: None); k1 = len(b.parts); main = b.parts[:gears]
    for p in main: p[0].rot('x', -7).move(0, .024, 0)
    b.iron(low(add([box(-.13, .12, .000, .016, .076, .104, .003, (6, 1, 2)), box(-.075, -.045, .000, .016, -.06, .15, .003, (2, 1, 6)), box(.050, .078, .000, .016, -.06, .15, .003, (2, 1, 6))])), 0, ('#4a4d58', '#2e2a2e'), .4)      # the bars it was hung on
    T = Top([p[0] for p in b.parts], .005); crust(b, [up3(.350, a, float(T(*up3(.350, a, 0)[::2])) + .002) for a in np.linspace(-34, 38, 30)], .0135, 5); ices(b, [((*(lambda p: (p[0], .026, p[1] + .004))(pol(r_, a_)),), (dx, -.12, -1), l, .0066) for r_, a_, dx, l in ((.205, -47, -.15, .056), (.225, -45, -.1, .040), (.185, -44, -.1, .066), (.125, -56, -.1, .044), (.292, -45, -.3, .060), (.310, -46, -.3, .044), (.295, 41, .1, .054), (.275, 43, .1, .040), (.190, 43, .1, .058), (.150, 55, .1, .042))])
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
    INKC = '#1e1c26'; b.paint(add([flat_on(sub(letters('AYE', .040, .0012), 1), -W * .52, Dp * .74), flat_on(sub(letters('NAY', .040, .0012), 1), W * .37, -Dp * .50)]), INKC, ink=0, shine=0); TL = []
    for r in range(5):                    # the strokes, by fives
        for c in range(4):
            x0, z0 = -.158 + c * .036, .062 - r * .034
            for j in range(4): TL.append(tube([ov(x0 + j * .0062 + q.normal() * .0006, z0 - .0105), ov(x0 + j * .0062 + .0016, z0 + .0105)], [.0014, .0010], 4))
            TL.append(tube([ov(x0 - .0050, z0 - .0065), ov(x0 + .0095, z0), ov(x0 + .0245, z0 + .0070)], [.0008, .0014, .0010], 4))
    b.paint(add(TL), INKC, ink=0); b.paint(add([tube([ov(x, z) for x in np.linspace(s_ * .014, s_ * (W - .012), 14)], .0006, 4) for s_, z in ((-1, .080), (1, -.092))]), '#8a2a22', ink=0)
    b.cloth(ribbon([(.004, .040, .128), (.002, .013, .05), (.002, .013, -.06), (.004, .013, -.134), (.012, .003, -.165), (.030, .003, -.196)], .013, .0014, (1, 0, 0), 0, 3, 5), ('#8a2c34', '#4c161c'), 900); laid(b, k0, lambda m: m.rot('y', 7).move(-.016, 0, .052)); k1 = len(b.parts); T = Top([p[0] for p in b.parts], .004)
    # the cap: skull-piece, stiff board, button, tassel, all frozen askew
    CP = ('#2c2f3a', '#12141b'); bd = rbox(.178, .0070, .178, .0026, (12, 1, 12), .0006, 3); bd.V[:, 1] += .010 * (bd.V[:, 0] / .089) * (bd.V[:, 2] / .089); b.cloth(bd.move(0, .052, 0), CP, 700, .05, shine=.25); b.cloth(lathe([(.062, .000), (.0650, .004), (.0640, .034), (.056, .050)], 34, cap=False, wear=.002), ('#23252f', '#0e1016'), 700, .05); b.cloth(add([tube([(s0 * .089 * c0, .0558 + .010 * c0 * s0 * a_ * 0, 0)], .001, 4) for s0 in () for c0 in () for a_ in ()] + [ball(.0085, .0050, .0085, 12).move(0, .0570, 0)]), ('#3a3e4c', '#181a22'), 900)
    co = ('#4c5064', '#1c1e28'); b.cord(tube(smooth_path([(0, .0600, 0), (-.030, .0600, -.030), (-.064, .0600, -.052), (-.091, .0520, -.066), (-.095, .030, -.070)], 6), .0026, 6), co); b.cord(add([tube(smooth_path([(-.095, .031, -.070), (-.096 + a_ * .4, .015, -.071 + b_ * .4), (-.097 + a_, -.004, -.072 + b_)], 4), [.0026] * 8 + [.0014], 5) for a_, b_ in ((np.cos(j) * .008 * (j % 3) / 2, np.sin(j * 1.7) * .008) for j in range(14))]), co); b.cord(lathe([(.0060, 0), (.0070, .005), (.0055, .011)], 12).move(-.095, .026, -.070), ('#a8843a', '#5e4418'))
    laid(b, k1, lambda m: m.rot('y', -21).rot('x', -15).rot('z', -7).move(.112, float(T(.086, .110)) + .012, .136)); cap = b.parts[k1:]; k2 = len(b.parts)
    # the mace
    yh = .036; G = GOLD; P = [(x, yh, 0) for x in np.linspace(-.150, .300, 24)]; b.wood(sub(tube(P, .0112, 14), 1), ('#5a3a28', '#2a180f'), 3, .4, shine=.5); prof = lambda *pr: turned([(r, x) for r, x in pr], yh, 26)
    b.brass(add([prof((.0125, x - .010), (.0165, x - .006), (.0140, x), (.0165, x + .006), (.0125, x + .010)) for x in (-.040, .080, .200)] + [prof((.0125, .286), (.0190, .290), (.0230, .300), (.0215, .312), (.0120, .320), (.0001, .322)), prof((.0130, -.150), (.0220, -.156), (.0240, -.162), (.0170, -.168), (.0170, -.176), (.0300, -.184), (.0310, -.190), (.0260, -.194))]), 0, G, shine=1.0)
    bl_ = prof((.0200, -.192), (.0330, -.198), (.0400, -.212), (.0410, -.224), (.0360, -.240), (.0270, -.250)); b.brass(bl_, 0, ('#c89234', '#6e4a18'), shine=1.0); b.brass(add([tube([(x, yh + np.cos(a_) * r * 1.02, np.sin(a_) * r * 1.02) for x, r in zip(np.linspace(-.198, -.246, 9), (.0330, .0375, .0400, .0408, .0408, .0398, .0375, .0340, .0295))], .0021, 5) for a_ in np.linspace(0, TAU, 9)[:-1]] + [prof((.0405, -.214), (.0436, -.217), (.0405, -.221))]), 0, ('#ffd66a', '#9a6c26'), shine=1.1)
    cr_ = [prof((.0275, -.248), (.0350, -.251), (.0365, -.258), (.0350, -.264))] ; n_ = 7      # the crown: a band and seven points, each with a pearl of brass
    for j in range(n_): a_ = TAU * j / n_; u = A((0, np.cos(a_), np.sin(a_))); si = A((0, -np.sin(a_), np.cos(a_))); o = A((-.262, yh, 0)); pts = [o + u * .0350 - si * .0145, o + u * .0350 + si * .0145, o + u * .0475 + (-.036, 0, 0)]; m = Mesh([*pts, *[p_ - u * .0030 for p_ in pts]], [(0, 1, 2), (3, 5, 4), (0, 3, 4), (0, 4, 1), (1, 4, 5), (1, 5, 2), (2, 5, 3), (2, 3, 0)], crease=.9); cr_ += [m, ball(.0062, n=10).move(*(pts[2] + (-.003, 0, 0) + u * .001))]
    b.brass(add(cr_), 0, G, shine=1.1); b.brass(turned([(.0001, -.2560), (.0330, -.2575)], yh, 26), 0, ('#8a5e1e', '#4a3010'), shine=.5); Cm = Cling([bl_]); bolt(b, Cm, (-.196, .07, -.02), (-.246, .06, .012), .0030, 4, (GRN, '#c8ffe4'), 4, p=1.1); bolt(b, Cling([tube(P, .0112, 14)]), (-.146, .05, -.01), (.06, .05, .004), .0026, 7, (GRN, '#c8ffe4'), 5, .06, p=1.1)
    laid(b, k2, lambda m: m.rot('z', -1.5).rot('y', 8).move(-.010, .008, -.142)); lo_ = min(p[0].V[:, 1].min() for p in b.parts[k2:]); laid(b, k2, lambda m: m.move(0, -lo_, 0))

    T2 = Top([p[0] for p in cap], .004); crust(b, [(x, float(T2(x, z)) + .001, z) for x, z in ((.090, .178), (.112, .172), (.134, .166), (.156, .158), (.172, .144), (.120, .156), (.146, .146)) if float(T2(x, z)) > .05], .0150, 4); cn = lambda x, z: tuple(Mesh([(x, .030, z)], np.zeros((0, 3), int)).rot('y', 7).move(-.016, 0, .052).V[0]); ices(b, [(cn(x, -Dp - .004), (.02 * k, -.12, -1), l, .0062) for k, (x, l) in enumerate(((-.160, .040), (-.128, .056), (-.090, .036), (.060, .034), (.100, .052), (.136, .038), (.168, .048)))] + [(cn(-W - .004, z), (-1, -.12, .1), l, .0058) for z, l in ((-.06, .036), (.02, .048), (.08, .034))]); crust(b, [cn(x, .124) for x in np.linspace(-.176, -.07, 9)], .0085, 7)
    b.iron(low(links([cn(-W - .004, .10), (-.246, .010, .176), (-.280, .010, .120), (-.292, .010, .050), (-.276, .010, -.010)], .0150, .0040)), 0, ('#7c808c', '#4a3a34'), .5); snow(b, (.225, -.050), (.040, .030), .010, 5, 28)


@model('rx_great_refractor', turn=0, size=1.02)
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
    TL = -33.; laid(b, 0, lambda m: m.move(-.180, 0, 0).rot('z', TL).rot('y', -40)); lo_ = min(p[0].V[:, 1].min() for p in b.parts); laid(b, 0, lambda m: m.move(0, -lo_, 0)); W_ = lambda p: tuple(Mesh([p], np.zeros((0, 3), int)).move(-.180, 0, 0).rot('z', TL).rot('y', -40).move(0, -lo_, 0).V[0])
    Cl = Cling([tb], .004); bolt(b, Cl, W_((.350, y0 + .06, -.09)), W_((.125, y0 + .06, -.08)), .0044, 3, (GRN, '#c8ffe4'), 8, .10, p=1.1); bolt(b, Cl, W_((.330, y0 + .09, .05)), W_((.140, y0 + .09, .04)), .0036, 6, (GRN, '#c8ffe4'), 6, .10, p=1.1); bolt(b, Cl, W_((.32, y0 - .03, .1)), W_((.15, y0 - .02, .1)), .0036, 9, (GRN, '#c8ffe4'), 6, .10, p=1.1)
    crust(b, [W_((x, y0 + .1020, z)) for x, z in ((.010, -.022), (.012, -.004), (.012, .014), (.014, .032), (.030, -.014), (.032, .006), (.034, .026), (.052, -.018), (.054, .002), (.056, .022), (.074, -.008), (.078, .012), (.096, .004), (.098, .022))], .0125, 4); crust(b, [W_((x, y0 + .0860, .024 + .008 * np.sin(x * 60))) for x in np.linspace(.135, .300, 11)], .0105, 6, line=True); ices(b, [(W_((x, y0 - .096 * np.cos(a), .098 * np.sin(a))), (0, -1, -.10), l, .0066) for x, a, l in ((.004, -.9, .050), (.004, -.5, .066), (.004, -.1, .046), (.004, .4, .060), (.110, -.8, .044), (.110, -.3, .052), (.204, -.9, .036))])
    I2 = ('#5a5e6a', '#2e2c32'); sc = W_((.075, y0 - .100, 0)); hh = max(sc[1], .02); b.iron(sub(sweep([(sc[0], 0, sc[2]), (sc[0], hh * .15, sc[2]), (sc[0], hh * .3, sc[2]), (sc[0], hh, sc[2])], [(np.cos(a), np.sin(a)) for a in np.linspace(0, TAU, 21)[:-1]], [[.062, .062], [.056, .056], [.036, .036], [.030, .030]], up=(0, 0, 1), crease=.8), 1), 0, I2, .5, ham=8); b.steel(add([ball(.0068, n=9).move(sc[0] + np.cos(a) * .054, hh * .15 + .004, sc[2] + np.sin(a) * .054) for a in np.linspace(0, TAU, 9)[:-1]]), 0, ('#8a8e9a', '#4a4448'))      # the head of the pier it turned on, broken off with it
    sh = [];                              # what fell out of the glass, and a bent strip of the tube
    for k, (x, z, r) in enumerate(((-.262, -.090, .026), (-.222, -.132, .018), (-.270, -.146, .012), (-.180, -.170, .013))): a = np.sort(q.uniform(0, TAU, 5)) + np.arange(5) * .3; sh.append(low(slab(sg.Polygon(np.stack([np.cos(a), np.sin(a) * .8], 1) * r).convex_hull, .0066, 0, .0002, .0050, k, .0010).rot('z', 4).move(x, .0006, z)))
    b.add(add(sh), 'food', '#bfe6e2', '#6aa4ac', (.02, .4), shine=1.5, gloss=22); aa = np.linspace(-.1, 1.7, 26); R_ = .110; b.brass(low(sub(sweep([(.150 + np.cos(a) * R_, .008 + .010 * a, -.215 + np.sin(a) * R_) for a in aa], [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(26, .0120, .0032), up=(0, 1, 0), crease=.9), 1)), 0, GOLD, shine=1.0); b.paint(add([tube([(.150 + np.cos(a) * (R_ - .010), .0118 + .010 * a, -.215 + np.sin(a) * (R_ - .010)), (.150 + np.cos(a) * (R_ + (.004 if k % 5 else .009) - .002), .0118 + .010 * a, -.215 + np.sin(a) * (R_ + (.004 if k % 5 else .009) - .002))], .0007, 3) for k, a in enumerate(np.linspace(-.05, 1.65, 36))]), '#3a240c', ink=0); snow(b, (-.060, -.205), (.060, .018), .010, 3, 30)


# ==== the Torn Sky
def void_end(b, m, rim=None):
    """a broken face of theirs: black inside, a violet edge, far lights in it"""
    b.add(m, 'food', '#141020', '#06050c', (.02, .5), shine=.6, gloss=16, ink=.8); S = skin(m, .005, 3)[0]; q = rng(5); b.glow(add([ball(r, n=6).move(*S[i]) for i, r in zip(q.integers(0, len(S), min(26, len(S))), q.uniform(.0006, .0016, 26))]), '#c8b8ff', 1.2, ink=0)
def gemcut(p, a, b_, h):
    """a stone cut to a long lozenge, laid flat"""
    O = [(np.cos(t) * (a if abs(np.cos(t)) > .5 else a * .8), np.sin(t) * b_) for t in np.linspace(0, TAU, 9)[:-1]]; V = [(x, 0, z) for x, z in O] + [(x * .62, h, z * .62) for x, z in O] + [(0, h * 1.02, 0)]; F = [t for i in range(8) for j in ((i + 1) % 8,) for t in ((i, j, j + 8), (i, j + 8, i + 8), (i + 8, j + 8, 16))]; return Mesh(V, F, crease=.97).move(*p)


@model('rx_shattered_god', turn=0, size=1.06)
def _(b):
    """the Shattered God: a third of the broken halo, gold leaf cracked over black, with the rays of three of her courses, fire, frost and venom; void in the broken ends; shards of her gold (the Tooth that hung where her heart was is not here)"""
    q = rng(6); R = .262; C0 = A((.0, -.170)); pt = lambda r, a, y=0.: (C0[0] + np.sin(np.radians(a)) * r, y, C0[1] + np.cos(np.radians(a)) * r); ang = lambda v: np.degrees(np.arctan2(v[:, 0] - C0[0], v[:, 2] - C0[1])); sec = [(-1, -1), (-1, .35), (-.80, .62), (-.62, .62), (-.55, .80), (.55, .80), (.62, .62), (.80, .62), (1, .35), (1, -1)]
    def piece(a0, a1, seed, T):
        k0 = len(b.parts); aa = np.linspace(a0 - 6, a1 + 6, int(a1 - a0) + 13); m = sub(sweep([pt(R, a, .020) for a in aa], sec, wh(len(aa), .0350, .0205), up=(0, 1, 0), crease=.9), 1); cut = lambda v: np.minimum(ang(v) - a0, a1 - ang(v)) + 3.2 * noise(v * 42, seed) + 1.6 * noise(v * 110, seed + 1); m = split(m, cut)[1]; mid, ends = m, []
        for s_ in (0, 1): a = (a0, a1)[s_]; V_ = []; o = A(pt(R, a, .020)); u = A((np.cos(np.radians(a)), 0, -np.sin(np.radians(a)))) * (1 if s_ else -1); r_ = A((np.sin(np.radians(a)), 0, np.cos(np.radians(a)))); ends.append(sub(sweep([o - u * .012, o + u * .0010, o + u * .0030], [(x * .93, y * .92) for x, y in sec], [[.0350, .0205], [.0345, .0200], [.018, .010]], up=(0, 1, 0), crease=.9), 2))
        leaf(b, mid, ('#dca63a', '#7e561c'), seed, 17., .020, .30); [void_end(b, roughen(e, .0050, 60, seed) or e) for e in ends]
        b.brass(add([ball(.0062, n=11).move(*pt(R, a, .0375)) for a in np.arange(a0 + 5, a1 - 3, 7.2)]), 0, ('#ffdc80', '#9a6c26'), shine=1.1); b.brass(add([tube([pt(R + d_, a, .0372) for a in np.linspace(a0 + 3.5, a1 - 3.5, int(a1 - a0) + 4)], .0017, 6) for d_ in (-.0165, .0165)]), 0, GOLD, shine=1.0, ink=.5)
        return k0, mid
    def ray(a, L, w, kind, seed):         # a spike of her halo with its course set in it
        k0 = len(b.parts); m = sub(sweep([(0, .0200, .0), (0, .0200, L * .30), (0, .0190, L * .7), (0, .0180, L)], [(-1, -.55), (-.45, .8), (.45, .8), (1, -.55), (0, -1)], [[w, .0170], [w * .74, .0150], [w * .34, .0090], [.0010, .0010]], up=(0, 1, 0), crease=.85), 2); leaf(b, m, ('#d29c34', '#74501c'), seed, 24., .024, .25)
        c, own = {'fire': ('#e8401c', .30), 'frost': ('#6ab8ee', .18), 'venom': ('#58b030', .15), 'storm': ('#3c78e0', .2)}[kind]; b.brass(low(slab(sg.Polygon([(-.0165, -.004), (0, -.022), (.0165, -.004), (0, .026)]).buffer(.001), .006, 0, 0, .004, 3, .002)).move(0, .0310, .018), 0, ('#f4c050', '#8a5e1e'), shine=1.1); b.gem(gemcut((0, .0365, .019), .0118, .0175, .0085), c, own)
        if kind == 'fire': b.glow(add([tube([(x0, .0340 - .0005 * k, L * (.38 + .10 * k)), (x0 * .2 + .002, .0345 - .0012 * k, L * (.42 + .10 * k)), (-x0 * .8, .0335 - .0012 * k, L * (.39 + .10 * k))], .0016, 5) for k in range(5) for x0 in (w * .5 * (1 - .15 * k),)]), '#ff7a22', 1.2, ink=.2); b.lights.append(((0, .07, .02), '#ff7030', .22))
        if kind == 'frost': b.add(add([icicle((s_ * w * (.7 - .16 * k), .018, L * (.12 + .17 * k)), (s_, -.15, -.35), .030 - .003 * k + .010 * (k % 2), .0052, k) for k in range(5) for s_ in (-1, 1)]), 'sheet', '#e2f1fb', '#7ea6c6', (0, 0, 0, .1), shine=1.2, gloss=20); crust(b, [(q.normal() * w * .16, .034 - .012 * u, L * (.36 + .48 * u)) for u in np.linspace(0, 1, 6)], .0095, 3, .5)
        if kind == 'venom': b.gem(add([ball(r, r * .7, r, 12).move(x, .0350 - .0075 * u, L * (.40 + .42 * u)) for u, x, r in ((0, -.006, .0058), (.05, .007, .0050), (.25, .000, .0060), (.42, -.005, .0040), (.50, .0045, .0044), (.72, .000, .0042), (.92, .000, .0030))]), '#7cc83c', .15)
        if kind == 'storm': b.gem(add([ball(r, r * .7, r, 12).move(0, .0345 - .0080 * u, L * (.42 + .45 * u)) for u, r in ((0, .0056), (.34, .0046), (.66, .0036), (.95, .0026))]), '#9ad0ff', .2)
        laid(b, k0, lambda m: m.rot('y', a).move(*pt(R + .024, a)))
    k0, m1 = piece(-76, 16, 3, None); ray(-58, .112, .0270, 'venom', 4); ray(-14, .132, .0290, 'fire', 7); C1 = Cling([m1], .004); bolt(b, C1, pt(R, -72, .05), pt(R, -34, .05), .0038, 4, (VIO, VIOL), 7, .12); bolt(b, C1, pt(R, 12, .05), pt(R + .01, -10, .05), .0034, 7, (VIO, VIOL), 5, .14); laid(b, k0, lambda m: m.rot('x', -5).move(0, .010, 0))
    k0, m2 = piece(23, 66, 8, None); ray(44, .118, .0280, 'frost', 9); bolt(b, Cling([m2], .004), pt(R, 62, .05), pt(R, 40, .05), .0034, 9, (VIO, VIOL), 6, .14); laid(b, k0, lambda m: m.rot('z', 4).rot('y', 5).move(.016, .010, -.012)); k0 = len(b.parts); ray(0, .112, .0270, 'storm', 12); laid(b, k0, lambda m: m.move(-C0[0], 0, -C0[1] - R - .024).rot('y', 118).rot('x', -4).move(-.050, .000, -.118))
    G_, K_ = [], []                       # shards of her: gold outside, black within
    for k, (x, z, r) in enumerate(((.040, -.030, .040), (.108, -.080, .030), (-.110, -.030, .026), (.030, -.190, .022), (-.150, -.130, .020), (.170, -.150, .024), (.090, -.180, .013), (-.040, .000, .014), (-.170, -.190, .012), (.215, -.080, .013))):
        a = np.sort(q.uniform(0, TAU, 6)) + np.arange(6) * .2; g = sg.Polygon(np.stack([np.cos(a), np.sin(a) * .8], 1) * r).convex_hull; m = slab(g, r * .42, r * .16, .0006, max(r * .2, .003), k, r * .10); m.V[:, 1] += .16 * m.V[:, 0]; tp, sd = split(sub(m, 1), lambda v, r=r: r * .33 - (v[:, 1] - .16 * v[:, 0]) + r * .05 * noise(v * 90, 3)); T_ = lambda m, x=x, z=z, k=k: m.rot('y', k * 61).move(x, r * .17, z); G_.append(T_(tp)); K_.append(T_(sd)) if sd is not None else None
    leaf(b, add(G_), ('#dca63a', '#7e561c'), 11, 26., .020, .30); b.add(add(K_), 'food', '#1c1628', '#08070e', (.02, .5), shine=.6, gloss=16)
    for P, r in (([pt(R, -77, .006), (-.262, .002, -.140), (-.248, .002, -.176), (-.262, .002, -.212)], .0075), ([pt(R - .02, 18, .010), (.060, .003, .040), (.052, .002, .012), (.064, .002, -.004)], .0065), ([pt(R + .012, 67, .006), (.268, .002, -.100), (.262, .002, -.136)], .0065)): P = smooth_path(P, 7); t = np.linspace(0, 1, len(P)); m = tube(P, r * np.interp(t, [0, .5, .85, 1], [1, .5, .8, .15]), 9); m.V[:, 1] = np.maximum(m.V[:, 1] * .7, .0004); b.add(m, 'plain', '#05040a', '#020204', (0, 0, 0), shine=.9, gloss=24, ink=.4)
    b.brass(add([low(ball(r, r * .3, r * .7, 6).rot('y', k * 50).move(q.uniform(-.24, .25), .002, q.uniform(-.21, .02))) for k in range(26) for r in (q.uniform(.0018, .0040),)]), 0, ('#f0c050', '#8a5e1e'), ink=.3)


@model('rx_wheel_of_thrones', turn=0, size=1.08)
def _(b):
    """the Wheel of Thrones: a quarter of the outer rim, broad as a road, its writing still on it, two turned spokes and a piece of the fused hub; the iron tyre sprung loose; a rag of the canopy, a white feather (its eyes stay out of it)"""
    q = rng(4); C0 = A((.0, -.215)); R = .335; pt = lambda r, a, y=0.: (C0[0] + np.sin(np.radians(a)) * r, y, C0[1] + np.cos(np.radians(a)) * r); ang = lambda v: np.degrees(np.arctan2(v[:, 0] - C0[0], v[:, 2] - C0[1])); a0, a1 = -47, 46; H = .058
    aa = np.linspace(a0 - 5, a1 + 5, 110); sec = [(-1, -1), (-1, .55), (-.84, .72), (-.84, .95), (-.60, 1.), (-.50, .84), (.50, .84), (.60, 1.), (.84, .95), (.84, .72), (1, .55), (1, -1)]; m = sub(sweep([pt(R - .040, a, H / 2) for a in aa], sec, wh(110, .0390, H / 2), up=(0, 1, 0), crease=.9), 1); cut = lambda v: np.minimum(ang(v) - a0, a1 - ang(v)) + 2.4 * noise(v * 40, 5) + 1.2 * noise(v * 100, 6); m = split(m, cut)[1]; leaf(b, m, ('#d8a238', '#76501a'), 4, 14., .017, .22); Cr = Cling([m], .004)
    for s_, a in ((-1, a0), (1, a1)): o = A(pt(R - .040, a, H / 2)); u = A((np.cos(np.radians(a)), 0, -np.sin(np.radians(a)))) * s_; e = sub(sweep([o - u * .014, o + u * .001, o + u * .003], [(x * .95, y * .94) for x, y in sec], [[.0390, H / 2], [.0385, H / 2], [.02, H / 4]], up=(0, 1, 0), crease=.9), 2); void_end(b, roughen(e, .0055, 55, 4 + s_) or e)
    b.brass(add([tube([pt(r, a, H * .984) for a in np.linspace(a0 + 3, a1 - 3, 70)], .0022, 6) for r in (R - .0640, R - .0160)]), 0, ('#f0c050', '#8a5e1e'), shine=1.1); b.brass(add([ball(.0050, n=9).move(*pt(R - .0060, a, H * .86)) for a in np.arange(a0 + 5, a1 - 3, 6.4)]), 0, ('#f0c050', '#8a5e1e'), shine=1.0)
    GL = [[((-1, -1), (-1, 1), (.8, 1))], [((-1, -1), (0, 1), (1, -1))], [((-.8, -1), (-.8, 1)), ((.8, 1), (-.8, 0), (.8, -1))], [((.8, 1), (-.8, 0), (.8, -1))], [((-1, -1), (1, 1)), ((-1, 1), (1, -1))], [((-.8, 1), (.8, 1)), ((0, 1), (0, -1)), ((-.6, -.2), (0, .3))], [((-.8, -1), (-.8, 1)), ((.8, -1), (.8, 1)), ((-.8, .5), (.8, -.3))], [((-.6, .1), (.6, .1))]]; W_ = []      # the writing round it
    for k, a in enumerate(np.arange(a0 + 7, a1 - 5, 5.4)):
        for S in GL[(k * 5 + 2) % 8]: P = [pt(R - .040 + z * .0150, a + x * 1.35, 0) for x, z in S]; P = np.concatenate([A(p) + (A(e_) - A(p)) * np.linspace(0, 1, 6)[:, None] for p, e_ in zip(P[:-1], P[1:])]); W_.append(tube(Cr(P + (0, H, 0), .0004), .0021, 5))
    b.paint(add(W_), '#2a180c', ink=0, shine=.1); bolt(b, Cr, pt(R - .02, a0 + 6, .08), pt(R - .05, -18, .08), .0040, 5, (VIO, VIOL), 8, .10); bolt(b, Cr, pt(R - .05, a1 - 5, .08), pt(R - .02, 14, .08), .0040, 8, (VIO, VIOL), 8, .10)
    I = ('#474b5a', '#25242c'); ty = [pt(R + .0035, a, H / 2) for a in np.linspace(a0 + 1, 24, 60)] + [pt(R + .010, 30, H / 2), pt(R + .026, 37, H / 2 - .002), pt(R + .050, 43, H / 2 - .006), pt(R + .070, 47.5, H / 2 - .010)]; ty = smooth_path(ty, 2); b.iron(sub(sweep(ty, [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(len(ty), .0036, H * .46), up=(0, 1, 0), crease=.9), 1), .1, I, .6); b.steel(add([ball(.0042, n=8).move(*pt(R + .0068, a, h_)) for a in np.arange(a0 + 4, 24, 5.4) for h_ in (H * .22, H * .78)]), 0, ('#8a8e9c', '#46424c'))
    # spokes: turned, swelling and waisted, let into the rim; at the middle a lump of the hub they were fused to
    pr = [(.0150, 0), (.0160, .008), (.0110, .016), (.0120, .026), (.0200, .044), (.0235, .066), (.0205, .092), (.0130, .112), (.0115, .120), (.0175, .124), (.0185, .131), (.0170, .138), (.0110, .142), (.0115, .160), (.0165, .180), (.0195, .196), (.0200, .206)]; SP = []
    for a, r0 in ((-26, .052), (19, .050)): L = R - .078 - r0 + .012; sp = lathe([(r, y * L / .206) for r, y in pr], 30).rot('x', 90); sp = sub(sp, 1).rot('y', a).move(*pt(r0, a, H / 2)); SP.append(sp); leaf(b, sp, ('#e0ac40', '#7e561c'), int(a) + 60, 16., .012, .18)
    st = lathe([(r, y * .110 / .124) for r, y in pr[:10]], 30).rot('x', 90); st = split(sub(st, 1), lambda v: .088 + .010 * noise(v * 60, 3) + .3 * v[:, 0] - v[:, 2])[1]; leaf(b, st.rot('y', 66).move(*pt(.046, 66, H / 2)), ('#e0ac40', '#7e561c'), 9, 16., .012, .18)      # the stump of a third
    hb = low(body(lambda p: smin(s_ell(p, (0, .036, -.215), (.064, .040, .060)), s_ell(p, (.030, .032, -.200), (.044, .034, .046)), .02) + .0050 * noise(p * 26, 3) + .0022 * noise(p * 70, 4), (-.080, -.002, -.290), (.090, .090, -.135), .0050)); cu_ = lambda v: v[..., 2] + .232 + .55 * v[..., 0] + .016 * np.sign(np.sin(v[..., 0] * 95 + v[..., 1] * 40)) + .012 * noise(v * 40, 5); hb = split(hb, cu_)[1]; leaf(b, hb, ('#c8922e', '#6a4616'), 23, 20., .030, .30); void_end(b, low(body(lambda p: smax(s_ell(p, (.004, .035, -.215), (.062, .038, .057)) + .005 * noise(p * 26, 3), -(cu_(p) - .003), .002), (-.075, -.002, -.285), (.080, .086, -.140), .0046))); bolt(b, Cling([hb, SP[0]], .004), (.010, .10, -.225), pt(.17, -26, .08), .0036, 4, (VIO, VIOL), 6, .12)
    DR = [(pt(R - .088, a, .030), l) for a, l in ((-38, .030), (-9, .040), (-2, .022), (34, .034))]; b.brass(low(add([tube(smooth_path([p, A(p) + A((C0[0] - p[0], 0, C0[1] - p[2])) * l * 2 - (0, .010, 0), A(p) + A((C0[0] - p[0], 0, C0[1] - p[2])) * l * 3.4 - (0, .016, 0)], 5), [.0075, .0062, .0050, .0044, .0040, .0038, .0040, .0050, .0060, .0052, .0012], 9) for p, l in DR])), 0, ('#f0c050', '#8a5e1e'), shine=1.1)      # gold that ran and froze
    BN = [pt(.150, -26, .062), pt(.165, -34, .055), pt(.175, -46, .020), pt(.190, -60, .006), pt(.225, -72, .008), pt(.262, -80, .004)]; cl = ribbon(BN, .080, .0026, (.40, 0, .92), .0060, 3, 17); T0 = cl.T[:, 0]; tr = lambda v, T=cl: 0; dkc = ('#2e2a42', '#14121e'); fringe = T0.max(); cl.T[:, 2] = 0; V0 = cl.V.copy(); jag = split(cl, lambda v: np.linalg.norm(v[:, [0, 2]] - A(BN[-1])[[0, 2]], axis=1) - .026 - .020 * np.abs(np.sin(v[:, 0] * 90 + v[:, 2] * 130)))[1]; b.cloth(low(jag), dkc, 600, .1); EG = ribbon([A(p) for p in BN[:-1]], .006, .0012, (.40, 0, .92)); [b.brass(low(ribbon(BN[:-1], .0050, .0014, (.40, 0, .92), .0060, 3, 3, s_ * .031, .0016)), 0, GOLD, ink=.3, shine=.5) for s_ in (-1, 1)]
    b.brass(low(add([hoop(A([pt(.150, -26 + d_, H / 2) for d_ in (0,)] * 1 + [pt(.156, -26, H / 2), pt(.162, -26, H / 2)]), .0245, 1, 1, .0030, 26)])), 0, GOLD)
    fe = smooth_path([(.150, .010, -.150), (.110, .016, -.110), (.076, .030, -.070), (.050, .045, -.020)], 8); n = len(fe); t = np.linspace(0, 1, n); d = np.gradient(fe, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; si = np.cross(d, (0, 1., 0)); si /= np.linalg.norm(si, axis=1)[:, None]; w = .021 * np.sin(np.clip(t * 1.02 - .06, 0, 1) ** .7 * np.pi) ** .7; g = np.stack([fe + si * (w * v_)[:, None] - d * (np.abs(v_) * w * .9)[:, None] + A((0, 1, 0)) * (.004 * np.abs(v_)) for v_ in np.linspace(-1, 1, 7)], 1); i = (np.arange(n - 1)[:, None] * 7 + np.arange(6)[None]).ravel(); F = np.concatenate([np.stack([i, i + 7, i + 8], 1), np.stack([i, i + 8, i + 1], 1)]); b.add(thick(Mesh(g.reshape(-1, 3), F, crease=.2), .0012), 'sheet', '#f0eee8', '#a8a6a8', (0, 0, 0), shine=.2); b.paint(tube(fe + (0, .0012, 0), np.linspace(.0022, .0006, n), 5), '#b8a888', ink=.2); b.paint(add([tube([fe[i] + (0, .0018, 0), fe[i] + si[i] * s_ * w[i] * .5 - d[i] * w[i] * .45 + (0, .0030, 0), fe[i] + si[i] * s_ * w[i] * .94 - d[i] * w[i] * .85 + (0, .0052, 0)], [.0007, .0006, .0003], 3) for i in range(3, n - 2) for s_ in (-1, 1)]), '#8f8c92', ink=0)
    b.brass(add([low(ball(r, r * .5, r * .8, 7, r * .2, k).rot('y', k * 50).move(x, r * .4, z)) for k, (x, z, r) in enumerate(((.150, -.215, .013), (.176, -.190, .008), (-.090, -.226, .010), (.120, -.246, .006), (-.120, -.200, .006)))]), 0, ('#c8922e', '#6a4616'))


def feather(p, d, L, w, y1=0., cup=.2, sweep_=0., n=22, m=7, split_=0., seed=1):
    """a stiff vane from p along d (x, z): point rounded, shaft raised; returns the vane and its shaft"""
    d = A((d[0], 0, d[1]), float); d /= np.linalg.norm(d); s = np.cross(d, (0, 1., 0)); u = np.linspace(0, 1, n); c = A(p, float) + d * (L * u)[:, None] + s * (sweep_ * L * u ** 2)[:, None] + A((0, 1, 0)) * (y1 * u)[:, None]; ww = w * np.interp(u, [0, .08, .45, .80, .93, 1], [.35, .70, 1, .86, .52, .03]); v = np.linspace(-1, 1, m); g = c[:, None] + s[None, None] * (ww[:, None] * np.where(v < 0, v * .85, v * 1.1)[None])[..., None] - d[None, None] * (np.abs(v)[None] * ww[:, None] * .5)[..., None] + A((0, 1, 0)) * (cup * ww[:, None] * (1 - v[None] ** 2))[..., None]; i = (np.arange(n - 1)[:, None] * m + np.arange(m - 1)[None]).ravel(); F = np.concatenate([np.stack([i, i + m, i + m + 1], 1), np.stack([i, i + m + 1, i + 1], 1)]); T = np.stack([np.repeat(u[:, None], m, 1), np.repeat(v[None], n, 0), 0 * g[..., 0]], -1); f = Mesh(g.reshape(-1, 3), F, T.reshape(-1, 3), crease=.3); return thick(f, w * .10), tube(c[:-1] + (0, w * cup + w * .05, 0), np.linspace(w * .13, w * .03, n - 1), 5)


@model('rx_fourfold_beast', turn=0, size=1.12)
def _(b):
    """the Fourfold Beast: one of its great gold wings, burnt black and violet at the tips, broken out at the shoulder with curls of the mane; the collar with every setting empty and the chain that snapped (the eyes of its wings stay out of it)"""
    q = rng(8); arm = smooth_path([(.196, .040, -.120), (.182, .052, -.040), (.130, .058, .040), (.050, .056, .092), (-.020, .044, .118)], 8); Wt = arm[-1]; VN, SH, TP = [[], [], []], [], []; VI = []
    def put(p, d, L, w, k, **o):
        f, sh = feather(p, d, L, w, seed=k, **o); U = f.T.copy(); tip = lambda v, M=f: .74 - .10 * noise(v * 60, k) + .05 * np.sin(M.T[:, 1] * 9) - M.T[:, 0]; t_, bd = split(f, tip); e_, bd = split(bd, lambda v, M=bd: .70 - M.T[:, 0] - .10 * noise(v * 60, k) + .05 * np.sin(M.T[:, 1] * 9)) if bd is not None else (None, None)
        [x.__setattr__('T', x.V.copy()) for x in (t_, bd, e_) if x is not None]; VN[k % 3].append(bd) if bd is not None else None; TP.append(t_) if t_ is not None else None; VI.append(e_) if e_ is not None else None; SH.append(sh)
    for k, a in enumerate(np.linspace(8, -86, 10)):      # the long quills fan out from the wrist
        r_ = np.radians(a); p = Wt + A((.012 * k * .7, -.010 - .0022 * k, -.006 * k)); put(p, (np.sin(r_), np.cos(r_)), (.150, .195, .225, .245, .255, .258, .252, .240, .224, .206)[k] * .92, .0215, k, y1=-.018 + .001 * k, sweep_=-.05, cup=.22)
    for k, u in enumerate(np.linspace(.86, .10, 9)): p = on_path(arm, u) - (0, .016 + .001 * k, 0); r_ = np.radians(-92 - 24 * (1 - u)); put(p, (np.sin(r_), np.cos(r_)), .205 - .055 * (1 - u), .0225, k + 10, y1=-.024, sweep_=.05, cup=.22)
    [low(x) for G_ in VN for x in G_]; b.brass(add(VN[0]), 0, ('#94681f', '#4a3010'), shine=.45); b.brass(add(VN[1]), 0, ('#a87a2a', '#543812'), shine=.45); b.brass(add(VN[2]), 0, ('#83591c', '#40290e'), shine=.45); b.add(low(add(TP)), 'food', '#1c1628', '#0a0810', (.03, .6), shine=.35, gloss=16); b.glow(low(add(VI)), '#6a42d0', .85, ink=0); b.brass(low(add(SH)), 0, ('#e8b84c', '#8a5e1e'), shine=1.0, ink=.5)
    CV = [[], [], []]                     # coverts in rows, small and scale-like, over the quills' roots
    for row, (off, L, w, cnt) in enumerate(((-.052, .070, .0165, 17), (-.030, .060, .0160, 19), (-.008, .052, .0150, 21), (.008, .046, .0150, 17))):
        for k in range(cnt):
            u = (k + .5 * (row % 2)) / cnt; c = on_path(arm, u); d = on_path(arm, min(u + .02, 1)) - on_path(arm, max(u - .02, 0)); d /= np.linalg.norm(d); s = np.cross(d, (0, 1., 0)); s = s if s @ A((-1., 0, -.6)) > 0 else -s; r_ = np.radians(np.interp(u, [0, .7, 1], [-108, -72, -30])); dr = A((np.sin(r_), 0, np.cos(r_))); p = c - dr * off * 1.0 + A((0, (.004, .012, .021, .031)[row], 0)) - dr * (.018 if row == 3 else 0); f, sh = feather(p, (dr[0], dr[2]), L * q.uniform(.9, 1.1), w, y1=-.020, cup=.34, n=10, m=5); f.T = f.V.copy(); CV[(k + row) % 3].append(f); SH.append(sh)
    for G_, c in zip(CV, (('#bd8a2e', '#694615'), ('#cf9c3a', '#74501a'), ('#a57426', '#583a12'))): b.brass(low(add(G_)), 0, c, shine=.6)
    n = len(arm); t = np.linspace(0, 1, n); am = low(sub(sweep(arm + (0, .004, 0), circle(16), np.stack([np.interp(t, [0, .3, .8, 1], [.034, .026, .018, .013]), np.interp(t, [0, .3, .8, 1], [.032, .024, .017, .012])], 1), up=(0, 1, 0), crease=.3), 1)); leaf(b, am, ('#e0ac40', '#7e561c'), 6, 22., .022, .3); Ca = Cling([am] + [x for G_ in CV for x in G_], .004); bolt(b, Ca, (.196, .10, -.100), (.080, .10, .040), .0040, 4, (VIO, VIOL), 8, .12); bolt(b, Ca, (.120, .12, .000), (.000, .12, .060), .0034, 7, (VIO, VIOL), 7, .14)
    st = low(body(lambda p: s_ell(p, (.204, .040, -.140), (.050, .042, .042)) + .006 * noise(p * 34, 3) + .003 * noise(p * 90, 4), (.140, -.002, -.200), (.268, .094, -.084), .0046)); sk, bl = split(st, lambda v: -(v[:, 2] + .156 - .3 * (v[:, 0] - .204)) + .007 * noise(v * 50, 6)); sk, bl = (sk, bl) if sk.V[:, 2].mean() > bl.V[:, 2].mean() else (bl, sk); leaf(b, sk, ('#d8a238', '#76501a'), 5, 20., .026, .3); void_end(b, bl)
    # curls of the mane, still on the shoulder
    MC = []
    for k, (x, y, z, a, s_, r0) in enumerate(((.228, .074, -.120, 10, 1, .024), (.246, .050, -.086, 40, 1, .026), (.232, .066, -.066, 74, -1, .020), (.250, .030, -.140, -24, 1, .026), (.216, .080, -.096, 60, 1, .018), (.262, .022, -.110, 8, -1, .022))):
        th = np.linspace(0, 5.0, 26); rr = r0 * (1 - th / 6.4); P = np.concatenate([np.stack([np.linspace(-r0 * 1.9, 0, 9)[:-1], np.full(8, 0), np.full(8, r0) + np.sin(np.linspace(0, 3.1, 8)) * .004], 1), np.stack([np.sin(th) * rr, th * .0014, np.cos(th) * rr], 1)]); w_ = np.interp(np.linspace(0, 1, len(P)), [0, .3, .85, 1], [.0046, .0088, .0066, .0030]); MC.append(low(sweep(P * (1, 1, s_), [(-1, -.5), (-.5, .5), (0, .3), (.5, .5), (1, -.5)], w_, up=(0, 1, 0), crease=.6).rot('y', a).rot('z', -24).move(x, y, z)))
    b.brass(add(MC), 0, ('#c08c30', '#694615'), shine=.7)
    # the collar, sprung open, its settings empty, and the snapped chain
    k0 = len(b.parts); aa = np.radians(np.linspace(-150, 78, 80)); cr = [(np.cos(a) * .078, .019, np.sin(a) * .062) for a in aa]; co = sub(sweep(cr, [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(80, .0040, .0180), up=(0, 1, 0), crease=.9), 1); leaf(b, co, ('#dca63a', '#7e561c'), 9, 26., .016, .2); b.brass(add([tube([A(p) * (1, 1, 1) + (0, dy, 0) for p in cr], .0032, 7) for dy in (-.017, .018)]), 0, ('#f0c050', '#8a5e1e'), shine=1.1); ST = []
    for a in aa[6::13]:
        for r_, s_ in ((.0825, 1),): o = A((np.cos(a) * .0828, .019, np.sin(a) * .0665)); nn = A((np.cos(a), 0, np.sin(a) * 1.2)); nn /= np.linalg.norm(nn); tt = np.cross(nn, (0, 1., 0)); lo = [o + tt * x + A((0, y, 0)) for x, y in ((-.010, 0), (0, .0125), (.010, 0), (0, -.0125))]; ST.append(tube(lo, .0024, 6, closed=True))
    b.brass(add(ST), 0, ('#ffd66a', '#9a6c26'), shine=1.1); laid(b, k0, lambda m: m.rot('x', 10).rot('y', 14).move(.050, .010, -.166)); [low(p[0]) for p in b.parts[k0:]]
    b.brass(low(links([(-.020, .012, -.200), (-.080, .012, -.214), (-.140, .012, -.186), (-.200, .012, -.204), (-.256, .012, -.172)], .0190, .0052)), 0, ('#ab7a2a', '#5c3e14'), shine=.7); b.brass(low(tube(smooth_path([(-.272, .010, -.166), (-.290, .010, -.150), (-.300, .010, -.168), (-.294, .010, -.184)], 5), .0052, 8)), 0, ('#ab7a2a', '#5c3e14'), shine=1.0)
    G_ = []
    for k, (x, z, r) in enumerate(((-.040, -.150, .018), (.150, -.212, .015), (-.100, -.150, .010), (.250, -.200, .012), (.200, -.226, .009))): a = np.sort(q.uniform(0, TAU, 6)) + np.arange(6) * .2; G_.append(low(slab(sg.Polygon(np.stack([np.cos(a), np.sin(a) * .8], 1) * r).convex_hull, r * .5, r * .1, .0004, max(r * .3, .003), k, r * .1).rot('z', 8).move(x, r * .1, z)))
    leaf(b, add(G_), ('#dca63a', '#7e561c'), 3, 40., .020, .35)


# ==== the Venom Spires
@model('rx_hive_queen', turn=0, size=1.10)
def _(b):
    """the Hive Queen: the end of her tail, dark plates banded with venom green over the pale quick, torn off; the three clasps that gripped the Tooth in her sting stand open and empty; the black sting itself, barbed, still dripping"""
    q = rng(5); P = smooth_path([(.236, .088, -.050), (.206, .090, .052), (.110, .084, .134), (-.016, .074, .152), (-.122, .060, .094), (-.166, .046, -.002), (-.158, .036, -.078)], 14); n = len(P); t = np.linspace(0, 1, n); r = np.interp(t, [0, .2, .5, .8, 1], [.084, .084, .070, .044, .027]); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; P[:, 1] = np.maximum(P[:, 1], r * 1.04)
    from scipy.spatial import cKDTree
    tr = cKDTree(P); par = lambda v: t[tr.query(v)[1]] + np.sum((v - P[tr.query(v)[1]]) * d[tr.query(v)[1]], 1) / .62
    qk = sub(sweep(P, circle(30), r * .93, up=(0, 1, 0), crease=.2), 1); roughen(qk, .0014, 40, 3); b.add(low(qk), 'food', '#b4a2dc', '#64548c', (.12, .9), shine=.7, gloss=16); SC = []      # the quick between the plates, with pale scales
    PLT = []; e = [.015, .185, .345, .495, .635, .765, .885, .995]
    for k in range(7):
        i0, i1 = int(e[k] * (n - 1)), int((e[k + 1] - (.040 if k < 6 else 0)) * (n - 1)); idx = np.arange(i0, i1 + 1); u = np.linspace(0, 1, len(idx)); rr = r[idx] * (1.005 + .085 * np.sin(np.clip(u * .95, 0, 1) * np.pi / 2) - .05 * np.clip((u - .92) / .08, 0, 1)); m = sub(sweep(P[idx], circle(34), rr, up=(0, 1, 0), caps=False, crease=.3), 1); edge = lambda v, e1=t[i1]: e1 - par(v) - .016 + .020 * noise(v * 24, k + 3); grn, drk = split(m, lambda v: edge(v) - .020 if False else e_f(v)) if False else split(m, lambda v, e1=t[i1]: e1 - par(v) - .030 - .026 * noise(v * 20, k + 3)); drk = thick(drk, .004) if drk is not None else None
        if drk is not None: up_, un = split(drk, lambda v: P[tr.query(v)[1]][:, 1] * .62 - v[:, 1]); b.add(low(up_), 'food', '#4c4668', '#1c1928', (.04, .6), shine=1.3, gloss=20) if up_ is not None else None; b.add(low(un), 'food', '#2a2638', '#100e18', (.04, .6), shine=1.0, gloss=20, ink=.5) if un is not None else None; PLT.append(drk)
        if grn is not None and k < 6: g1, g2 = split(thick(grn, .004), lambda v: noise(v * 30, 9) - .25); b.add(low(g1), 'food', '#86b030', '#3e5a16', (.08, .7), shine=1.2, gloss=20, ink=.7) if g1 is not None else None; b.add(low(g2), 'food', '#b4d85a', '#5c7e22', (.08, .7), shine=1.2, gloss=20, ink=.2) if g2 is not None else None
        elif grn is not None: b.add(low(thick(grn, .004)), 'food', '#2a2638', '#100e18', (.04, .6), shine=1.0, gloss=20)
    Sp, Sn = skin(qk, .0125, 4); pr = par(Sp); ok = np.zeros(len(Sp), bool)
    for k in range(6): ok |= (pr > e[k + 1] - .048) & (pr < e[k + 1] + .004)
    Sp, Sn = Sp[ok], Sn[ok]; Sn = Sn * np.where(np.sum(Sn * (Sp - P[tr.query(Sp)[1]]), 1) < 0, -1, 1)[:, None]; b.paint(low(add([ball(.0052, .0016, .0038, 7).place((0, 0, 0), *(lambda x_: (x_, n_, np.cross(x_, n_)))((lambda y: y / np.linalg.norm(y))(np.cross(n_, (.3, .2, .9))))).move(*(p_ + n_ * .0008)) for p_, n_ in zip(Sp, Sn)])), '#e8e2f2', ink=.2)
    C1 = Cling(PLT, .004); bolt(b, C1, P[8] + (0, .12, 0), P[38] + (0, .12, 0), .0040, 4, ('#a48cf4', '#e8e0ff'), 9, .10); bolt(b, C1, P[52] + (0, .1, .01), P[70] + (0, .1, 0), .0032, 7, ('#a48cf4', '#e8e0ff'), 6, .12)
    Hp, Hn = skin(add(PLT), .0215, 7); c_ = P[tr.query(Hp)[1]]; Hn = Hn * np.where(np.sum(Hn * (Hp - c_), 1) < 0, -1, 1)[:, None]; ok = (Hp[:, 1] > .02) & (np.linalg.norm(Hp - c_, axis=1) > r[tr.query(Hp)[1]] * 1.0) & (Hn[:, 1] < .75); Hp, Hn = Hp[ok], Hn[ok]; dd = d[tr.query(Hp)[1]]; b.add(low(add([tube([p_, p_ + n_ * l * .6 + u_ * l * .3, p_ + n_ * l * .9 + u_ * l * .9], [.0011, .0008, .0002], 4) for p_, n_, u_ in zip(Hp, Hn, dd) for l in (q.uniform(.008, .015),)])), 'food', '#1a1822', '#0a090e', (.03, .5), shine=.6, ink=.2)
    # the torn end: flesh in folds, no hollow
    cut = body(lambda p: s_ell(p, P[0] + d[0] * .004, (.078, .078, .078)) + .009 * noise(p * 40, 3) + .005 * noise(p * 95, 4), P[0] - .095, P[0] + .095, .0056); cut = split(cut, lambda v: (v - P[0]) @ d[0] - .006)[0]; cut.V -= P[0]; cut.V -= np.outer(cut.V @ d[0], d[0]) * .55; cut.V += P[0]; w1, w2 = split(low(cut), lambda v: np.linalg.norm((v - P[0]) - np.outer((v - P[0]) @ d[0], d[0]), axis=1) - .064 + .008 * noise(v * 40, 5)); b.add(w1, 'food', '#cbb8e4', '#7a649c', (.14, .9), shine=1.0, gloss=18); b.add(w2, 'food', '#a6c46a', '#5c7a30', (.14, .9), shine=1.0, gloss=18, ink=.2)
    b.add(low(add([ball(r_, n=14).move(*(P[0] - d[0] * .034 + A(o_))) for o_, r_ in (((.026, -.052, 0), .0150), ((-.012, -.064, .004), .0130), ((.052, -.066, .010), .0115), ((.004, -.036, -.006), .0110))])), 'food', '#9cc848', '#4e7020', (.10, .7), shine=1.4, gloss=22)      # eggs
    # the sting
    B0 = P[-1]; S = smooth_path([B0 - d[-1] * .010, (-.146, .036, -.118), (-.112, .032, -.166), (-.056, .024, -.204), (.012, .012, -.222)], 9); ts = np.linspace(0, 1, len(S)); rs = np.interp(ts, [0, .12, .5, .85, 1], [.0220, .0225, .0150, .0064, .0006]); sm = sub(sweep(S, [(-1, 0), (-.7, .62), (0, 1), (.7, .62), (1, 0), (.7, -.62), (0, -1), (-.7, -.62)], rs, up=(0, 1, 0), crease=.75), 1); b.add(low(sm), 'food', '#3c3650', '#120f1a', (.04, .6), shine=1.7, gloss=24)
    ds = np.gradient(S, axis=0); ds /= np.linalg.norm(ds, axis=1)[:, None]; si = np.cross(ds, (0, 1., 0)); si /= np.linalg.norm(si, axis=1)[:, None]; b.add(low(add([tube([S[i + (s_ > 0) * 2] + si[i + (s_ > 0) * 2] * s_ * rs[i] * .6 + ds[i] * .004, S[i + (s_ > 0) * 2] + si[i] * s_ * (rs[i] + .0060) - ds[i] * .008, S[i + (s_ > 0) * 2] + si[i] * s_ * (rs[i] + .0115) - ds[i] * .024], [.0085, .0056, .0004], 7) for i in (18, 24, 29) for s_ in (-1, 1)])), 'food', '#4c4668', '#1a1724', (.04, .6), shine=1.4, gloss=20)
    b.glow(tube(S[3:13] + (0, 1, 0) * (rs[3:13] * .97)[:, None], np.sin(np.linspace(.1, 3.04, 10)) * .0070 + .0002, 7), '#9a86cc', .5, ink=.8)      # the long bed the stone lay in: bare pale quick
    for k, i in enumerate((4, 7, 10)):    # the clasps, sprung open
        u, v = si[i], np.cross(si[i], ds[i]); v = v if v[1] > 0 else -v
        for s_ in (-1, 1): a = np.radians(np.linspace(-60, 58 - 6 * k, 14)); R_ = rs[i] * 1.12; Q = np.concatenate([S[i] + (np.cos(a) * s_)[:, None] * u * R_ + np.sin(a)[:, None] * v * R_, S[i] + u * s_ * A([R_ * 1.05, R_ * 1.45, R_ * 1.80])[:, None] + v * A([R_ * 1.35, R_ * 1.75, R_ * 1.85])[:, None]]); b.add(low(tube(Q, np.interp(np.linspace(0, 1, len(Q)), [0, .6, 1], [.0060, .0078, .0010]), 9)), 'food', '#7a7298', '#322c46', (.04, .6), shine=1.5, gloss=22)
    tip = S[-1]; dr = lathe([(.0001, -.010), (.0050, -.007), (.0085, 0), (.0075, .007), (.0036, .015), (.0001, .024)], 16).rot('z', 78).rot('y', 14).move(tip[0] + .012, .0095, tip[2] - .001); b.add(low(dr), 'glass', '#a8e83c', None, (.30,), solid=True, shine=2.0, gloss=30); wet(b, (.080, -.216), (.056, .020), '#7cb828', 4, runs=[((.128, -.196), .016)]); wet(b, (.250, -.150), (.040, .028), '#7cb828', 7); b.lights.append(((.06, .05, -.21), '#a8e83c', .25))


@model('rx_procession', turn=0, size=1.06)
def _(b):
    """the Procession: the saint's plinth, ORA NOBIS, thrown on its back, the hive's grey paper grown over a corner of it; the saint's sun of iron and gilt, bent and run where the lightning took it; votive candles, the pilgrim's gourd and shell"""
    q = rng(6); W, H, D_ = .125, .150, .092; k0 = len(b.parts); ST = ('#a09684', '#5e574a')      # x across, z up the plinth, y toward us
    bk = sub(rbox(W * 2, D_, H * 2, .006, (14, 5, 16), .0022, 3, 14, crease=.8), 1).move(0, D_ / 2, 0); bk = split(bk, lambda v: (v[:, 0] * .8 - v[:, 2] * .9 - .178 + .016 * noise(v * 30, 5) + .006 * noise(v * 80, 6)) * -1)[1]; b.stone(low(bk), ST); br = low(body(lambda p: smax(s_box(p, (0, D_ / 2, 0), (W * .985, D_ * .490, H * .985), .004), p[..., 0] * .8 - p[..., 2] * .9 - .172 + .012 * noise(p * 34, 5) + .006 * noise(p * 80, 6), .002), (-W - .01, -.002, -H - .01), (W + .01, D_ + .006, H + .01), .0066)); b.stone(br, ('#c2b8a4', '#7a7262'), ink=.6)
    y = D_; mf = lambda x0, x1, z0, z1, h_, w_: add([sweep(A([(a_[0], y, a_[1]), (b_[0], y, b_[1])]), [(-1, -.2), (-.6, 1), (.2, 1), (1, -.2)], wh(2, w_, h_), up=(0, 1, 0), crease=.9) for a_, b_ in (((x0, z0), (x1, z0)), ((x1, z0), (x1, z1)), ((x1, z1), (x0, z1)), ((x0, z1), (x0, z0)))]); fr = split(sub(mf(-.098, .098, -.108, .112, .006, .010), 3), lambda v: -(v[:, 0] * .8 - v[:, 2] * .9 - .168))[1]; b.stone(fr, ('#b8ae9a', '#6e6656')); pn = slab(sg.box(-.089, -.099, .089, .103), .0022, 0, .0004, .0052, 3, .0006).move(0, y - .0004, 0); pn = split(pn, lambda v: -(v[:, 0] * .8 - v[:, 2] * .9 - .160 + .008 * noise(v * 40, 7)))[1]; wn, bl = split(pn, lambda v: noise(v * 22, 8) + .5 * noise(v * 70, 9) + .46); b.add(bl, 'plaster', '#4c6e8e', '#2c4560', (0, 0, 0), shine=.1); b.stone(wn, ST, ink=.2) if wn is not None else None
    b.stone(low(add([rbox(W * 2 + .030, D_ + .012, .020, .004, (12, 4, 1), .0016, 4).move(0, (D_ + .012) / 2, H + .006), rbox(W * 2 + .014, D_ + .004, .012, .003, (12, 4, 1), .0014, 5).move(0, (D_ + .004) / 2, H + .020)])), ('#aaa08c', '#625b4d')); L = []
    for t_, z0, h_ in (('ORA', .058, .046), ('NOBIS', .004, .042)): l = letters(t_, h_, .0040).rot('x', 90); l.V[:, 1] -= l.V[:, 1].min(); l.V[:, [0, 2]] -= (l.V[:, [0, 2]].max(0) + l.V[:, [0, 2]].min(0)) / 2; l.V[:, 0] *= min(1.12, .160 / np.ptp(l.V[:, 0])); L.append(l.move(-.004, y + .0012, z0))
    b.brass(add(L), 0, ('#dcb862', '#7e6230'), shine=.6); sh = []      # the pilgrims' shell, carved below
    for k, a in enumerate(np.radians(np.linspace(-62, 62, 9))): sh.append(sweep([(np.sin(a) * r_, y + h_, -.098 + np.cos(a) * r_) for r_, h_ in ((.004, .002), (.020, .0065), (.040, .0050), (.0455 - .0035 * abs(np.sin(a)), .0010))], [(-1, -.4), (-.5, .7), (.5, .7), (1, -.4)], [[.0016, .003], [.0036, .004], [.0056, .004], [.0040, .002]], up=(0, 1, 0), crease=.6))
    b.stone(add(sh).move(-.030, 0, .010), ('#d2c8b2', '#80765f')); laid(b, k0, lambda m: m.rot('x', -4).rot('y', 9).move(-.056, .006, .024)); T = Top([p[0] for p in b.parts], .004); C1 = Cling([bl, bk], .004); bolt(b, C1, (.02, .15, .14), (-.05, .15, -.02), .0032, 5, ('#8a62b8', '#c8a8e8'), 7, .12, p=.9)
    # the paper comb: shell over shell of it, up over the corner and down to the floor
    bb = [((.085, .070, .110), .058), ((.128, .056, .058), .060), ((.150, .044, .004), .054), ((.130, .030, -.056), .044), ((.170, .026, -.100), .040), ((.064, .100, .150), .036), ((.186, .030, .070), .040), ((.108, .040, .165), .044), ((.205, .016, -.040), .032)]
    cf = lambda p: np.min([s_ell(p, c, (r_, r_ * .84, r_)) for c, r_ in bb], 0); fc = lambda p: smin(cf(p), 9., .01) + .0030 * noise(p * 24, 3); cm = low(body(fc, (-.02, -.002, -.170), (.270, .180, .235), .0060)); b.add(cm, 'paper', '#6e6a62', '#3e3a36', (0, 0, 0), shine=.05, ink=.6); Pp, Nn = skin(cm, .0225, 5); mid = A([c for c, _ in bb])[np.argmin([np.linalg.norm(Pp - A(c), axis=1) / r_ for c, r_ in bb], 0)]; Nn = Nn * np.where(np.sum(Nn * (Pp - mid), 1) < 0, -1, 1)[:, None]; ok = (Pp[:, 1] > .010) & (Nn[:, 1] > -.3); Pp, Nn = Pp[ok], Nn[ok]; from scipy.spatial import cKDTree; Fp, Fn = skin(cm, .008, 6); mid = A([c for c, _ in bb])[np.argmin([np.linalg.norm(Fp - A(c), axis=1) / r_ for c, r_ in bb], 0)]; Fn = Fn * np.where(np.sum(Fn * (Fp - mid), 1) < 0, -1, 1)[:, None]; Nn = Fn[cKDTree(Fp).query(Pp, 40)[1]].mean(1); Nn /= np.linalg.norm(Nn, axis=1)[:, None]; o = np.argsort(Pp[:, 1] + .3 * Pp[:, 2]); Pp, Nn = Pp[o], Nn[o]; SHL = [[], [], []]; RD = []; hx = rng(9)
    down = A((.25, -1., -.55)); CE, CB = [], []
    for k, (p, nn) in enumerate(zip(Pp, Nn)):
        g = down - nn * (down @ nn); g /= max(np.linalg.norm(g), 1e-6); s = np.cross(nn, g); R_ = q.uniform(.029, .038)
        if hx.random() < .10 and nn[1] > .35:      # a patch left open: six-sided cells, most of them sealed
            for i in range(-1, 2):
                for j in range(-1, 2):
                    if abs(i + j) > 1: continue
                    c = p + nn * .006 + s * (i + j * .5) * .0098 + g * j * .0085; ring_ = [c + (s * np.cos(a) + g * np.sin(a)) * .0050 for a in np.radians(np.arange(6) * 60 + 30)]; CE.append(tube(ring_, .0013, 5, closed=True)); CB.append(Mesh([c - nn * .0004] + [x for x in ring_], [(0, 1 + z, 1 + (z + 1) % 6) for z in range(6)])) if (i * 2 + j) % 3 else CE.append(Mesh([c + nn * .0012] + ring_, [(0, 1 + z, 1 + (z + 1) % 6) for z in range(6)]))
            continue
        f = lambda u, v, p=p, nn=nn, g=g, s=s, R_=R_: tuple(np.moveaxis(p - g * R_ * .5 + g * (np.cos((v - .5) * 2.7) * u * R_ * 1.25)[..., None] + s * (np.sin((v - .5) * 2.7) * u * R_)[..., None] + nn * (.0010 + .0095 * np.sin(np.clip(u, 0, 1) * 2.0) - .0060 * (2 * v - 1) ** 2 * u)[..., None], -1, 0)); m = grid(f, 8, 13); SHL[k % 3].append(thick(m, .0011)); RD += [tube(np.stack(f(np.full(12, u_), np.linspace(.04, .96, 12)), 1) + nn * .0007, .0005, 3) for u_ in ((.45, .68, .87) if nn[1] > .1 else ())]
    for G_, c in zip(SHL, (('#aaa498', '#69645a'), ('#98928a', '#5c574f'), ('#bcb6a6', '#767062'))): b.add(low(add(G_)), 'paper', *c, (0, 0, 0), shine=.06, ink=.55)
    b.paint(low(add(RD)), '#6e685e', ink=0); b.add(add(CE), 'paper', '#c2b89e', '#7e745e', (0, 0, 0), shine=.1, ink=.5) if CE else None; b.paint(add(CB), '#3a2e24', ink=0, shine=0) if CB else None
    # the saint's sun: a ring of iron, gilt once, one side run and dripping, its rays bent
    k0 = len(b.parts); R0 = .096; aa = np.radians(np.linspace(28, 322, 74)); rg = np.stack([np.cos(aa) * R0 * (1 + .05 * np.sin(aa * 2)), .012 + .010 * np.sin(aa + 1) ** 2, np.sin(aa) * R0], 1); rg_m = sub(sweep(rg, [(-1, -1), (-1, .5), (-.5, 1), (.5, 1), (1, .5), (1, -1)], np.stack([np.interp(np.linspace(0, 1, 74), [0, .08, .3, .9, 1], [.0060, .0105, .0088, .0088, .0040]), np.full(74, .0058)], 1), up=(0, 1, 0), crease=.8), 1); gd, ir = split(rg_m, lambda v: noise(v * 20, 4) + .5 * noise(v * 60, 5) - .10 - 1.1 * np.clip((v[:, 0] - .04) / .05, 0, 1)); b.brass(gd, 0, ('#d8a83e', '#7e5a20'), shine=1.0); b.iron(ir, 0, ('#5a5a62', '#34302e'), .4, ink=.4) if ir is not None else None; RY = [[], []]
    for k, a in enumerate(np.radians(np.arange(40, 318, 21.5))): u = A((np.cos(a), 0, np.sin(a))); s = A((-u[2], 0, u[0])); be = .5 * np.sin(k * 2.3) * (1.6 if a < 1.8 else .4); l = (.056, .036)[k % 2]; o = A((np.cos(a) * R0 * (1 + .05 * np.sin(a * 2)), .012 + .010 * np.sin(a + 1) ** 2, np.sin(a) * R0)); tt = np.linspace(0, 1, 9)[:, None]; RY[0 if k % 4 else 1].append(sweep(o + u * .006 + u * l * tt + s * (be * l * tt ** 2) + s * .004 * np.sin(tt * 6) * (k % 2) + A((0, 1, 0)) * (.006 * np.sin(tt * 3)), [(-1, 0), (0, .8), (1, 0), (0, -.8)], np.linspace(.0078, .0006, 9), up=(0, 1, 0), crease=.9))
    b.brass(add(RY[0]), 0, ('#d8a83e', '#7e5a20'), shine=1.0); b.iron(add(RY[1]), 0, ('#5a5a62', '#34302e'), .4); b.iron(add([tube(smooth_path([(x, .016, z), (x + .004, .010, z - l * .6), (x + .002, .006, z - l)], 5), [.0052, .0048, .0042, .0038, .0034, .0032, .0034, .0042, .0050, .0044, .0008], 8) for x, z, l in ((.090, .030, .034), (.080, .048, .050), (.066, .066, .030))]), 0, ('#6a6a72', '#34302e'), .5); laid(b, k0, lambda m: m.rot('x', -30).rot('z', 6).rot('y', -12).move(-.176, .050, .112)); [low(p[0]) for p in b.parts[k0:]]
    from relics import candle
    candle(b, (-.225, 0, -.140), .0190, .078, lit=.6, seed=3, fl=.046); candle(b, (-.182, 0, -.172), .0170, .050, lit=.6, seed=5, fl=.040)
    k0 = len(b.parts); m = lathe([(.0001, 0), (.0100, .001), (.0110, .0040)], 20); cn_ = lathe([(.0160, 0), (.0158, .070), (.0150, .092)], 24, wear=.0012); b.wax(add([cn_] + [tube(smooth_path([(np.cos(a) * .0150, .092, np.sin(a) * .0150), (np.cos(a) * .0172, .080, np.sin(a) * .0172), (np.cos(a) * .0168, .092 - l_, np.sin(a) * .0168)], 4), [.0024] * 6 + [.0040, .0044, .0016], 6) for a, l_ in ((-2.2, .040), (-1.2, .026), (2.9, .030), (.4, .020))]), '#c9b88c'); b.paint(tube([(0, .090, 0), (.002, .100, .001), (.006, .106, .002)], .0018, 5), '#1a0d08', ink=0); laid(b, k0, lambda m: m.rot('z', -88).rot('y', 22).move(-.140, .0165, -.215)); laid(b, k0, low)
    gd_ = lathe([(.0001, 0), (.0200, .003), (.0300, .016), (.0310, .030), (.0220, .046), (.0130, .056), (.0150, .066), (.0195, .078), (.0165, .090), (.0070, .096), (.0060, .104), (.0001, .105)], 30, wear=.0010); k0 = len(b.parts); b.add(gd_, 'food', '#b07a3e', '#5e3c1c', (.12, .9), shine=.8, gloss=16); b.cord(add([hoop(A([(0, .050, 0), (0, .056, 0), (0, .062, 0)]), .0145, 1, 1, .0030, 18), tube(smooth_path([(.014, .056, 0), (.034, .060, .012), (.056, .040, .024), (.074, .050, .010)], 6), .0026, 6)]), ('#94744a', '#54402a')); laid(b, k0, lambda m: m.rot('z', -82).rot('y', -28).move(-.018, .030, -.186)); laid(b, k0, low); WG = []
    for k, (x, z, a) in enumerate(((.140, -.010, 30), (.060, .165, 200), (.245, -.110, 110))):      # three of the hive, dead
        y_ = float(Top([cm], .005)(x, z)) + .010 if k < 2 else .006; k0 = len(b.parts); b.add(add([ball(.0100, .0052, .0056, 12).move(-.012, 0, 0), ball(.0052, .0046, .0048, 10).move(.003, 0, 0), ball(.0038, .0036, .0040, 9).move(.0105, 0, 0)]), 'food', '#3a3448', '#15121c', (.04, .6), shine=1.2); b.add(add([hoop(A([(x_ - .001, 0, 0), (x_, 0, 0), (x_ + .001, 0, 0)]), .0054, 1, 1, .0011, 14) for x_ in (-.009, -.014)]), 'food', '#a8c83c', '#5a7a1e', (.05, .6), shine=1.0, ink=0); b.add(add([thick(grid(lambda u, v, s_=s_: (.002 - u * .020, .004 + 0 * u, s_ * (.002 + u * .010 + (v - .5) * .007 * np.sin(np.clip(u * .9 + .1, 0, 1) * np.pi))), 7, 5), .0005) for s_ in (-1, 1)]), 'sheet', '#cfcbd8', '#8c889a', (0, 0, 0), shine=.8, ink=.6); laid(b, k0, lambda m: m.rot('y', a).move(x, y_, z))


@model('rx_cicada_under_the_road', turn=0, size=1.08)
def _(b):
    """the Cicada Under the Road: the brown husk it left, split down the back, one digging claw still on it; one of its new wings, soft, green-veined, thrown across; the milestone it threw up, LXI"""
    q = rng(7); BR = ('#6e5342', '#34251c'); ax = lambda x: .076 + .016 * np.sin(np.clip((x + .20) / .40, 0, 1) * np.pi); rad = lambda x: np.interp(x, [-.218, -.214, -.206, -.19, -.13, -.04, .05, .12, .165, .19], [.0005, .009, .018, .030, .050, .076, .088, .084, .066, .050]); Zc = .070
    def fo(p): x = p[..., 0]; r_ = rad(x); seg = .0085 * (1 - ((x + .20) / .031) % 1) * np.clip((-.035 - x) / .02, 0, 1) * np.clip((x + .214) / .02, 0, 1) - .006 * np.exp(-((x - .035) / .008) ** 2) - .005 * np.exp(-((x - .110) / .007) ** 2); return (np.hypot(p[..., 1] - r_ * .80, (p[..., 2] - Zc) / 1.10) - r_ - seg) * .85
    wid = lambda x: .034 * np.clip(np.sin(np.clip((x + .085) / .245, 0, 1) * np.pi), 0, 1) ** .6; slit = lambda p: np.where((p[..., 1] > rad(p[..., 0]) * .8), np.abs(p[..., 2] - Zc - .006 * np.sin(p[..., 0] * 40)) - wid(p[..., 0]) - .006 * noise(p * A((60, 0, 0)) + 3, 5), .05)
    f = lambda p: smax(smax(np.abs(fo(p) + .0042) - .0042, -slit(p), .003), p[..., 0] - .176 + .012 * noise(p * 50, 6), .003); m = body(f, (-.225, -.003, -.045), (.196, .190, .185), .0046); out, inn = split(low(m), lambda v: -(fo(v) + .0030)); d1, d2 = split(out, lambda v: noise(v * A((9, 20, 20)), 7) + .5 * noise(v * 46, 8) - .15); [b.add(x, 'food', *c, (.10, 1.2), shine=.42, gloss=12, ink=i) for x, c, i in ((d1, BR, 1.), (d2, ('#5a4236', '#2a1e18'), .2)) if x is not None]; b.add(inn, 'food', '#a8865e', '#4e3826', (.08, 1.0), shine=.4, ink=.7) if inn is not None else None
    x = np.linspace(-.078, .152, 44); lip = []                        # the lips of the split, curled out and torn
    Tp = Top([m], .004)
    for s_ in (-1, 1):
        w = wid(x) + .004; z = Zc + .006 * np.sin(x * 40) + s_ * w; y = np.array([ (rad(a) * .80 + np.sqrt(max(rad(a) ** 2 - ((c - Zc) / 1.10) ** 2, 1e-6))) for a, c in zip(x, z)]); P = np.stack([x, y - .002, z], 1); G_ = np.stack([P + A((0, h, s_ * o)) * (np.sin(np.linspace(.2, 2.94, 44)) * (.75 + .45 * np.sin(x * 130) * np.sin(x * 57)))[:, None] for h, o in ((-.002, -.002), (.008, .002), (.013, .010), (.010, .020))], 1); i = (np.arange(43)[:, None] * 4 + np.arange(3)[None]).ravel(); F = np.concatenate([np.stack([i, i + 4, i + 5], 1), np.stack([i, i + 5, i + 1], 1)]); lip.append(thick(Mesh(G_.reshape(-1, 3), F, crease=.4), .0024))
    b.add(add(lip), 'food', '#8a5c3c', '#46291a', (.08, 1.0), shine=.6); TH = []
    for k in range(9): x0 = -.05 + k * .022; w = wid(x0); y = rad(x0) * 1.72; TH.append(tube(smooth_path([(x0, y, Zc - w - .002), (x0 + q.normal() * .006, y - .020 - .010 * (k % 3), Zc + q.normal() * .006), (x0 + q.normal() * .010, y, Zc + w + .002)], 6), .0010, 4))
    b.paint(add(TH), '#ece6d6', ink=.2); Cs = Cling([out], .004); bolt(b, Cs, (.150, .20, .030), (.020, .14, -.030), .0034, 4, ('#8a5cb0', '#c49ae0'), 5, .10, p=.85); bolt(b, Cs, (-.060, .16, .080), (-.170, .06, .040), .0028, 7, ('#8a5cb0', '#c49ae0'), 7, .12, p=.85)
    # its digging claw, and the stumps of two legs
    LG = lambda P, r_, **k: low(sub(sweep(smooth_path(P, 6), [(np.cos(c), np.sin(c) * .8) for c in np.linspace(0, TAU, 15)[:-1]], np.interp(np.linspace(0, 1, (len(P) - 1) * 6 + 1), np.linspace(0, 1, len(r_)), r_), up=(0, 1, 0), crease=.4), 1)); b.add(add([LG([(.110, .060, .000), (.120, .060, -.040), (.098, .040, -.078)], [.014, .022, .020, .012]), LG([(.098, .040, -.078), (.050, .030, -.098), (-.010, .020, -.100), (-.052, .012, -.076)], [.014, .026, .024, .016, .003])]), 'food', '#7a5a46', '#3a281e', (.10, 1.2), shine=.8, gloss=14); b.add(low(add([tube([(x_, .024, z_), (x_ - .006, .018, z_ - l * .7), (x_ - .016, .010, z_ - l)], [.0100, .0070, .0008], 8) for x_, z_, l in ((.066, -.108, .030), (.040, -.112, .040), (.012, -.112, .036), (-.014, -.106, .028))])), 'food', '#4a3428', '#20150f', (.08, 1.0), shine=.9); b.add(add([LG([(.030, .050, -.004), (.018, .064, -.040), (-.020, .020, -.052)], [.008, .010, .007, .003]), LG([(.040, .040, .150), (.030, .060, .190), (-.010, .014, .214)], [.009, .011, .007, .003]), LG([(.120, .040, .140), (.140, .058, .176), (.120, .012, .206)], [.009, .011, .007, .003])]), 'food', *BR, (.10, 1.2), shine=.7)
    hp, hn = skin(out, .020, 3); hn = hn * np.where(np.sum(hn * (hp - np.stack([hp[:, 0], np.full(len(hp), .06), np.full(len(hp), Zc)], 1)), 1) < 0, -1, 1)[:, None]; ok = (hp[:, 1] > .03) & (np.abs(fo(hp)) < .003); b.add(add([tube([p, p + n_ * l, p + n_ * l * 1.6 + (-.004, 0, 0)], [.0010, .0007, .0002], 4) for p, n_ in zip(hp[ok], hn[ok]) for l in (q.uniform(.006, .011),)]), 'food', '#2e2018', '#140d0a', (.03, .5), shine=.3, ink=.1)
    # the wing: soft, not yet spread; the net of veins thick with green
    A0, A1 = A((.040, .150, .072)), A((-.262, .030, -.135)); L_ = np.linalg.norm(A1 - A0); d = (A1 - A0) / L_; s = np.cross(d, (0, 1., 0)); s /= np.linalg.norm(s); up_ = np.cross(s, d); wu = lambda u: np.interp(u, [0, .06, .25, .5, .75, .92, 1], [.016, .034, .062, .076, .074, .048, .010]); cen = lambda u: .020 * np.sin(u * 3)
    def wg(u, v): c = (v - .5) * 2; h = .030 * np.sin(u * np.pi) - .012 * c ** 2 + .0075 * np.sin(u * 24 + c * 2.0) * (1 - .3 * np.abs(c)) + .0050 * np.sin(c * 8 + u * 5); P = A0 + d * (u * L_)[..., None] + s * (cen(u) + c * wu(u))[..., None] + up_ * h[..., None]; return P
    wm = grid(lambda u, v: tuple(np.moveaxis(wg(u, v), -1, 0)), 64, 28); wm.V[:, 1] = np.maximum(wm.V[:, 1], .006); w1, w2 = split(thick(wm, .0022), lambda v: noise(v * 20, 4) + .4 * noise(v * 60, 5) - .1); b.add(w1, 'sheet', '#c6d4b4', '#7f9270', (0, 0, 0), shine=.9, gloss=16); b.add(w2, 'sheet', '#b0c49c', '#6c8060', (0, 0, 0), shine=.9, gloss=16, ink=.1) if w2 is not None else None; VN = []
    ve = lambda U, V_, r_: VN.append(tube(np.stack([(lambda p: np.array([p[0], max(p[1], .006), p[2]]))(wg(np.array([a]), np.array([c]))[0]) for a, c in zip(np.interp(np.linspace(0, 1, 26), np.linspace(0, 1, len(U)), U), np.interp(np.linspace(0, 1, 26), np.linspace(0, 1, len(V_)), V_))]) + up_ * .0012, np.linspace(r_, r_ * .6, 26), 6))
    for V_, r_ in (([.42, .10, .03, .03, .08, .3], .0052), ([.45, .30, .24, .22, .26], .0040), ([.50, .46, .42, .44, .46], .0040), ([.54, .62, .62, .64, .62], .0040), ([.58, .80, .82, .80, .74], .0040), ([.62, .95, .98, .97, .90, .6], .0048)): ve(np.linspace(0.02, .985 if r_ > .0041 else .93, len(V_)), V_, r_)
    for u0, a_, c_ in ((.18, .04, .28), (.34, .03, .24), (.52, .03, .23), (.70, .05, .25), (.24, .27, .45), (.42, .24, .43), (.60, .23, .44), (.78, .25, .46), (.20, .45, .62), (.36, .43, .62), (.55, .44, .63), (.73, .45, .63), (.86, .46, .62), (.30, .62, .81), (.47, .62, .81), (.66, .64, .80), (.82, .63, .77), (.26, .81, .97), (.40, .82, .97), (.58, .81, .97), (.76, .79, .96)): ve([u0, u0 + .035, u0 + .02], [a_, (a_ + c_) / 2, c_], .0030)
    b.add(add(VN), 'food', '#86ac46', '#46642a', (.06, .7), shine=.9, gloss=16, ink=.6); b.gem(add([ball(r_, n=12).move(*(wg(np.array([u]), np.array([v]))[0] + up_ * r_ * .5 + (0, .002, 0))) for u, v, r_ in ((.30, .34, .0052), (.48, .70, .0060), (.62, .33, .0045), (.16, .60, .0042))]), '#9ad838', .2)
    # the milestone
    k0 = len(b.parts); g = sg.Polygon([(-.066, -.052), (.060, -.056), (.066, .010), (.058, .040), (.030, .058), (-.030, .060), (-.058, .040), (-.066, .008)]); ms = slab(g, .048, .004, .0016, .0056, 3, .0080); ms = split(sub(ms, 1), lambda v: .092 - v[:, 0] - v[:, 2] * .9 + .010 * noise(v * 40, 4) if True else 0)[1]; b.stone(ms, ('#92907e', '#55543f')); l = letters('LXI', .046, .0040).rot('x', 90); l.V[:, 1] -= l.V[:, 1].min(); l.V[:, [0, 2]] -= (l.V[:, [0, 2]].max(0) + l.V[:, [0, 2]].min(0)) / 2; l.V[:, 0] *= .86; l = l.move(-.002, .0496, -.004); b.paint(l, '#26241e', ink=0); laid(b, k0, lambda m: m.rot('x', -14).rot('z', 5).rot('y', -13).move(.202, .010, -.128)); [low(p[0]) for p in b.parts[k0:]]
    PV = []                               # paving it burst through, and earth
    for k, (x_, z_, a, w_) in enumerate(((.236, .010, 24, .040), (.244, .092, -10, .046), (-.150, .200, 8, .040), (.110, -.196, 70, .030), (-.070, -.170, 30, .026))): PV.append(low(rbox(w_ * 1.7, .030, w_ * 1.2, .006, (5, 2, 4), .0030, k, 22).rot('z', 9 - 5 * k).rot('y', a).move(x_, .014, z_)))
    b.stone(add(PV), ('#74746c', '#44443e')); b.grains([(-.02, 0, -.150), (.06, 0, -.170), (.16, 0, -.205)], (.020, .028, .020), .008, ('#6a5238', '#35281a'), 46, .0040, 5, 'stone', .7); b.grains([(.05, 0, .205), (.14, 0, .200), (.20, 0, .150)], (.018, .026, .020), .008, ('#6a5238', '#35281a'), 36, .0040, 6, 'stone', .7)
    b.wood(low(add([tube(smooth_path([(-.030, .010, -.150), (-.060, .012, -.196), (-.120, .006, -.206), (-.160, .004, -.186)], 6), np.linspace(.0050, .0014, 19), 6), tube(smooth_path([(-.090, .009, -.204), (-.110, .008, -.228), (-.150, .004, -.236)], 6), np.linspace(.0036, .0010, 13), 6)])), ('#6e5236', '#38281a'), 3, .3)
