"""The company's supplies as solids (2026-12-23), from their icons (food, light, medicine, tools, ostia, cull) and what the merchant calls them: Bread, Candles, Tinctures, Tools.
Each in three amounts: `food` one, `food_2` a few, `food_3` a heap (four and more); the same for light, medicine and tools. `ostia` wafers; `cull` the sickle and the cut ears."""
from kit import *

TAU = 2 * np.pi


# ---- shared makers
def wh(n, w, h): return np.tile((w, h), (n, 1))       # sweep's scale for a flat strap: w across, h thick, the same all along

def sit(b):
    """what hangs a hair below the table lies on it"""
    for m, *_ in b.parts: m.V[:, 1] = np.maximum(m.V[:, 1], .0003)


def part(m, f):
    """cuts a mesh cleanly along f(points) = 0 -> (where f < 0, where f > 0): two stuffs on one body (crust and crumb, rind and cheese)"""
    V, F, T = m.V, m.F, m.T; s = f(V); s = np.where(np.abs(s) < 1e-7, 1e-7, s); g = s[F] > 0; n = g.sum(1); out = []
    def cut(tri):                     # turned so that the corner alone on its side comes first
        q = g[tri]; lone = np.where(q.sum(1) == 1, q.argmax(1), (~q).argmax(1)); f_ = F[tri]; i = np.arange(len(tri)); return f_[i, lone], f_[i, (lone + 1) % 3], f_[i, (lone + 2) % 3]
    tri = np.where((n == 1) | (n == 2))[0]; a, b, c = cut(tri); N = len(V); e = np.concatenate([np.stack([a, b], 1), np.stack([a, c], 1)]); k = np.sort(e, 1); u, inv = np.unique(k[:, 0] * N + k[:, 1], return_inverse=True); i, j = u // N, u % N
    t = (s[i] / (s[i] - s[j]))[:, None]; V2 = np.concatenate([V, V[i] + (V[j] - V[i]) * t]); T2 = np.concatenate([T, T[i] + (T[j] - T[i]) * t]); ab, ac = N + inv[:len(a)], N + inv[len(a):]; pos = s[a] > 0
    for side in (False, True):
        w = pos == side; Q = np.concatenate([F[n == (3 if side else 0)], np.stack([a, ab, ac], 1)[w], np.stack([ab, b, c], 1)[~w], np.stack([ab, c, ac], 1)[~w]]); used = np.unique(Q); re = np.zeros(len(V2), int); re[used] = np.arange(len(used))
        out.append(Mesh(V2[used], re[Q], T2[used], crease=m.crease).one() if len(Q) else None)
    return out


def crumbs(b, at, n, spread, r=.0056, c=('#d2b478', '#9a7442'), seed=1):
    q = rng(seed); L = []
    for _ in range(n): k = r * q.uniform(.5, 1.2); m = ball(k * 1.2, k * .8, k, 7, k * .3, int(q.integers(99))); m.crease = .8; L.append(m.move(at[0] + q.normal() * spread[0], k * .7, at[1] + q.normal() * spread[1]))
    b.add(add(L), 'food', *c, (.2, .3), shine=.05, ink=.7)


def loaf(b, at=(0, 0, 0), an=0, L=.105, H=.046, W=.054, cuts=3, torn=.074, seed=1, res=.0026, turn=0):
    """a floor-baked loaf: burnt on its crown, floured, scored across, the scores sprung open; torn: where its end is pulled off (None: whole)"""
    U = np.array([.42, 0, 1.0]) / np.hypot(.42, 1.0); gap = L * .52; X = [(k - (cuts - 1) / 2) * gap - (.012 if torn else 0) for k in range(cuts)]
    def slash(p):                     # how far from the middle line of the nearest score, across it; bent a little, as a blade drawn by hand
        d = np.full(p.shape[:-1], 9.)
        for k, x in enumerate(X): d = np.minimum(d, np.abs((p[..., 0] - x) * U[2] - p[..., 2] * U[0] - .004 * np.sin(p[..., 2] * 60 + k * 2)) + np.clip(np.abs(p[..., 2]) - W * .62, 0, 9) * .9)
        return d
    tear = lambda p: p[..., 0] - (torn or 9) - .22 * p[..., 2] - .009 * noise(p * 26, seed) - .004 * noise(p * 70, seed + 1)
    def body(p):
        q = p.copy(); q[..., 0] = q[..., 0] * (1 + .10 * q[..., 2] / W); d = s_ell(q, (0, H * .80, 0), (L, H, W)); d = d + .0022 * noise(p * 24, seed) + .0007 * noise(p * 95, seed)
        s = slash(p); up = np.clip((p[..., 1] - H * .7) / (H * .6), 0, 1); return d + up * (.0085 * np.exp(-(s / .0072) ** 2) - .0035 * np.exp(-((s - .0125) / .0050) ** 2))
    def f(p):
        d = smax(body(p), -p[..., 1] + .0006, .010)
        if torn:
            t = tear(p); pit = np.clip(noise(p * 130, 5) - .10, 0, 1) * .010 + np.clip(noise(p * 62, 6) - .30, 0, 1) * .014; d = np.maximum(d, t + pit)
        return d
    m = sdf(f, (-L * 1.1, -.003, -W * 1.15), (L * 1.1, H * 2.0, W * 1.15), res); m.T = m.V * 2.2 + seed
    crumb = None
    if torn: m, crumb = part(m, lambda v: tear(v) + .0042 - .0008 * noise(v * 90, 3))
    skin, sc = part(m, lambda v: np.where(v[:, 1] > H * 1.02, .0062 + .0014 * noise(v * 80, 4) - slash(v), -1.))
    skin, fl = part(skin, lambda v: np.where(v[:, 1] > H * .9, noise(v * 34, seed + 7) + .55 * noise(v * 100, 8) + (v[:, 1] - H * 1.45) * 14 - .58 - .9 * np.exp(-((slash(v) - .006) / .007) ** 2), -1.))
    crown, side = part(skin, lambda v: H * .92 + .010 * noise(v * 30, 9) - v[:, 1])
    g = lambda q: q.rot('y', turn).rot('y', an).move(*at) if q is not None else None
    for q, k in ((crown, ('#9a5a26', '#5e3013', (.35, .6), dict(shine=.28, gloss=9))), (side, ('#b87c3e', '#7e4a20', (.3, .4), dict(shine=.12, ink=.8))), (sc, ('#dbb26a', '#b98342', (.25, .3), dict(shine=.08))), (fl, ('#cdb48a', '#b08a58', (.2, .2), dict(shine=.03, ink=.12))), (crumb, ('#e6d2a2', '#c4a066', (.22, .2), dict(shine=.03, ink=.9)))):
        if q is not None: b.add(g(q), 'food', k[0], k[1], k[2], **k[3])


def heel(b, at=(0, 0, 0), an=0, seed=5, k=1.0):
    """the piece torn off: crust behind, crumb toward us"""
    t = lambda p: -p[..., 2] - .006 - .008 * noise(p * 30, seed) - .004 * noise(p * 80, seed + 1); e = lambda p: s_ell(p, (0, .024, 0), (.036, .026, .036)) + .0018 * noise(p * 30, seed)
    m = sdf(lambda p: np.maximum(smax(e(p), -p[..., 1] + .0006, .006), t(p) + np.clip(noise(p * 130, 5) - .10, 0, 1) * .009), (-.045, -.003, -.04), (.045, .056, .042), .0024); m.T = m.V * 2.2; s, c = part(m, lambda v: t(v) + .0040); g = lambda q: q.scale(k).rot('y', an).move(*at)
    b.add(g(s), 'food', '#a8662e', '#673616', (.32, .5), shine=.22); b.add(g(c), 'food', '#e6d2a2', '#c4a066', (.22, .2), shine=.03, ink=.9)


def cheese(b, at=(0, 0, 0), an=0, k=1.0):
    """a wedge off a hard cheese: grey rind, a crumbly cut"""
    R, h, a = .082, .038, np.radians(24)
    def f(p):
        r = np.hypot(p[..., 0], p[..., 2]); d = np.maximum(np.maximum(r - R, np.abs(p[..., 1] - h / 2) - h / 2), np.maximum(p[..., 2] * np.cos(a) - p[..., 0] * np.sin(a), -p[..., 2] * np.cos(a) - p[..., 0] * np.sin(a))) + .0016 * noise(p * 40, 2)
        for c, q in (((.050, .029, -.024), .0062), ((.066, .012, -.031), .0048), ((.034, .014, -.016), .0036), ((.052, .0385, .004), .0056)): d = smax(d, -(s_ell(p, c, (q * 1.35, q, q))), .0016)
        return smax(d, .012 - p[..., 0] + .004 * noise(p * 90, 3), .003)
    m = sdf(f, (0, -.002, -.04), (.09, .042, .04), .0021); m.T = m.V * 2; c, r = part(m, lambda v: np.hypot(v[:, 0], v[:, 2]) - R + .0055 + .0006 * noise(v * 90, 1)); g = lambda q: q.scale(k).rot('y', an).move(*at)
    b.add(g(c), 'food', '#d9ab45', '#b07f2c', (.16, .7), shine=.30, gloss=10); b.add(g(r), 'food', '#8d7650', '#5c4a30', (.35, .3), shine=.12)


def leg(b, at=(0, 0, 0), an=0, k=1.0):
    """a smoked leg of fowl, the bone sawn clean"""
    f = lambda p: smin(s_ell(p, (-.030, .026, 0), (.044, .025, .031)), s_cap(p, (-.010, .024, 0), (.052, .0125, .004), .021, .0085), .018) + .0016 * noise(p * 45, 2) + .0010 * np.sin(p[..., 0] * 210 + 6 * noise(p * 22, 4)) * np.clip((p[..., 0] - .012) * 40, 0, 1)
    m = sdf(f, (-.08, -.003, -.036), (.066, .056, .036), .0024); m.T = m.V * 2; b.add(m.scale(k).rot('y', an).move(*at), 'food', '#9a4a26', '#54220f', (.3, 1.4), shine=.75, gloss=16)
    n = sdf(lambda p: smin(s_cap(p, (.050, .0125, .004), (.082, .0095, .006), .0056, .0052), np.minimum(s_ell(p, (.086, .0105, .0115), (.0075, .0068, .0070)), s_ell(p, (.087, .0092, .0000), (.0075, .0066, .0068))), .006), (.04, -.001, -.012), (.10, .022, .024), .0018); b.bone(n.scale(k).rot('y', an).move(*at), ('#ddd0ac', '#9c8a64'))


def napkin(b, seed=3, R=(.150, .118), h=.004, c=('#8f8468', '#665c44')):
    """a square of coarse linen under a heap, its corners astray, folds where it was pulled"""
    q = rng(seed); a = np.radians(np.array([38, 142, 218, 322]) + q.normal(size=4) * 5); P = np.stack([np.cos(a) * R[0] * 1.32, np.sin(a) * R[1] * 1.45], 1); m = tk.sheet(tk.ragged(P, .010, .0026, seed), 0, .0022, lambda x, z: h * (.5 + .5 * np.sin(x * 34 + z * 52 + 2 * np.sin(z * 20))) * np.clip(np.hypot(x / R[0], z / R[1]) - .35, 0, 1) * 2.0, .006, seed); b.cloth(m, c, 900, .22)


def up(f, dy):
    """a maker laid dy higher"""
    def g(b, *a, **k):
        n = len(b.parts); f(b, *a, **k)
        for m, *_ in b.parts[n:]: m.move(0, dy, 0)
    return g


# ================================================================== bread
@model('food', turn=-14, size=1.06)
def _(b):
    loaf(b, (-.016, 0, .010)); heel(b, (.092, 0, -.040), -24); crumbs(b, (.034, -.066), 5, (.020, .012), seed=4)


@model('food_2', turn=-8, size=1.12)
def _(b):
    loaf(b, (-.030, 0, .030), 4); cheese(b, (.026, 0, -.052), 12); heel(b, (-.066, 0, -.062), -20, 8, .92); crumbs(b, (-.012, -.062), 4, (.026, .010), seed=6)


@model('food_3', turn=0, size=1.24)
def _(b):
    napkin(b); u = .003; up(loaf, u)(b, (-.034, 0, .062), 8, seed=1); up(loaf, u)(b, (-.060, 0, -.022), -26, .080, .043, .056, 2, None, 6); up(cheese, u)(b, (.052, 0, -.034), -8, 1.05); up(leg, u)(b, (.030, 0, -.092), 14, 1.05); up(heel, u)(b, (.112, 0, .040), 30, 8, .95); up(crumbs, u)(b, (.098, .000), 4, (.016, .012), seed=6)


# ================================================================== candles
TALLOW = ('#dcc386', '#d2b472', '#e2cd96', '#caa964')
def taper(b, at, an=0, L=.180, r=.0100, seed=1, roll=0, wick=.016, c=None):
    """a dipped tallow candle on its side, thick at the foot where the dips ran down"""
    t = np.array([0, .012, .03, .09, .30, .62, .86, .95, .985, 1.0]); w = np.array([.02, .62, .98, 1.08, 1.0, .93, .84, .66, .38, .16]); m = turned([(max(r * w_, .0001), (t_ - .5) * L) for t_, w_ in zip(t, w)], 0, 16, wear=.0009, seed=seed); m.V[:, 2] += .0022 * np.sin((m.V[:, 0] / L + .5) * np.pi) * (1 if seed % 2 else -1)
    g = lambda v: v.rot('x', roll).rot('y', an).move(at[0], at[1] + r * 1.05, at[2]); m.T = np.stack([m.V[:, 0] * 0, m.V[:, 1], m.V[:, 2]], 1); b.wax(g(m), c or TALLOW[seed % 4], 9, 0, gloss=12, shine=.35)
    n = lathe([(.0001, 0), (r * .34, .001), (r * .20, .006), (.0001, .007)], 8).rot('z', 90).move(-L / 2 + .002, -r * .25, 0); b.wax(g(n), c or TALLOW[seed % 4], 9, 0, ink=.6)
    if wick: b.cord(g(tube([(L * .49, 0, 0), (L * .5 + wick * .5, .0014, .001), (L * .5 + wick, -.002, .003 * (1 if seed % 2 else -1))], [.0019, .0018, .0014], 6)), ('#b7a67c', '#74643f'))


def band(b, x, y0, ry, rz, th=.0028, n=2, bow=True, seed=1, c=('#8a6c3c', '#584322')):
    """twine drawn tight round a bundle that lies along x, with its knot on top and two tails"""
    L = []
    for k in range(n): a = np.linspace(0, TAU, 34); L.append(tube(np.stack([x + (k - (n - 1) / 2) * th * 1.9 + .0008 * np.sin(a * 2 + k), np.maximum(y0 + np.sin(a) * ry, th * .8), np.cos(a) * rz], 1), th, 6))
    y = y0 + ry
    if bow: L += [ball(th * 1.9, th * 1.6, th * 1.9, 9).move(x, y + th * .5, -.002)] + [tube(smooth_path([(x, y + th, -.002), (x + s_ * .012, y + .004, -.012), (x + s_ * .020, y * .62, -rz * .98), (x + s_ * .015 + .004, th, -rz * 1.36 - .006 * s_)], 6), th * .72, 6) for s_ in (-1, 1)]
    b.cord(add(L), c)


def twin(b, P, Q, sag=.004):
    """the one wick two candles were dipped on"""
    P, Q = A(P), A(Q); M = (P + Q) / 2 + (.017, -sag, 0); b.cord(tube(smooth_path([P + (-.004, 0, 0), P + (.007, .001, 0), M, Q + (.007, .001, 0), Q + (-.004, 0, 0)], 6), .0018, 6), ('#b7a67c', '#74643f'))


@model('light', turn=20, size=1.0)
def _(b):
    r = .0112; L = .172
    for x, y, z, s in ((0, 0, -.0116, 2), (.005, 0, .0116, 3), (-.004, .0196, .0004, 1)): taper(b, (x, y, z), 0, L, r, s, wick=0 if s != 1 else .018)
    twin(b, (L / 2, r * 1.05, -.0116), (L / 2 + .005, r * 1.05, .0116)); band(b, -.012, .0165, .0245, .0245, .0030, 3)


@model('light_2', turn=16, size=1.10)
def _(b):
    r = .0112; L = .170; S = [(0, 0, -.0236, 2), (.005, 0, 0, 3), (-.003, 0, .0236, 5), (.004, .0195, -.0118, 7), (-.005, .0195, .0118, 4), (.001, .0390, 0, 1)]
    for x, y, z, s in S: taper(b, (x, y, z), 0, L, r, s, wick=0 if s != 1 else .018)
    twin(b, (L / 2, .012, -.0236), (L / 2 + .005, .012, 0)); twin(b, (L / 2 + .004, .031, -.0118), (L / 2 - .005, .031, .0118), .010); band(b, -.034, .0255, .0325, .0355, .0030, 2, False); band(b, .030, .0255, .0315, .0350, .0030, 2)
    taper(b, (.012, 0, -.066), -9, L * .92, r * .96, 6)


def curl2(P, r0, r1): P = smooth_path(P, 6); return tube(P, np.linspace(r0, r1, len(P)), 7)


@model('light_3', turn=6, size=1.22)
def _(b):
    MODELS['light_2']['f'](b)
    for m, *_ in b.parts: m.rot('y', -4).move(-.014, 0, .046)
    # the torch of the icon: a hazel stave, rag and pitch bound on with iron, not lit
    T = (.0, 0, -.060); g = lambda m: m.rot('y', 7).move(*T); b.wood(g(rod(-.128, .080, .0095, .0118, y=.0150, bend=.004, wear=.0010, seed=3)), ('#7c5229', '#4c3018'), 2.2, .3); b.cord(g(wrap(-.122, -.084, .0100, .0030, 6, .0150)), ('#a08a58', '#6e5c38'))
    b.leather(g(sdf(lambda p: smin(s_cap(p, (.074, .020, 0), (.116, .021, 0), .0175, .0195), s_ell(p, (.128, .019, .002), (.018, .017, .018)), .010) + .0030 * noise(p * 60, 4) + .0014 * np.sin(p[..., 0] * 420 + p[..., 2] * 160), (.045, -.002, -.03), (.155, .050, .03), .0025)), ('#2e2620', '#171210')); b.iron(g(add([turned([(.0178, x - .0035), (.0208, x - .0030), (.0208, x + .0030), (.0178, x + .0035)], .0205, 22) for x in (.076, .104)])), .35)
    b.cloth(g(curl2([(.120, .037, .004), (.136, .034, .012), (.146, .020, .018), (.150, .004, .024)], .0060, .0035)), ('#54483a', '#2c241c'), 300, .3)


# ================================================================== tinctures
def sprig(b, P, n=6, leaf=.019, seed=1, c=('#86a350', '#516c30')):
    """a cut sprig: opposite leaves with a fold down the middle, each lying its own way"""
    P = smooth_path(P, 6); q = rng(seed); L = []; b.add(tube(P, np.linspace(.0021, .0011, len(P)), 6), 'plain', '#6a7038', None, (0, 0, 0), shine=.1)
    for k in range(n * 2 + 1):
        t = (k // 2 + 1) / (n + 1) if k < n * 2 else 1.0; i = min(int(t * (len(P) - 1)), len(P) - 1); d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; a = np.arctan2(d[2], d[0]) + (0 if k == n * 2 else (1 if k % 2 else -1) * q.uniform(.75, 1.05)); l = leaf * q.uniform(.8, 1.1) * (1 - .35 * t); w = l * .36; tilt = q.normal() * .22
        def fn(u, v, a=a, l=l, w=w, tilt=tilt, o=P[i]):
            s = np.sin(np.clip(u, 0, 1) ** .8 * np.pi) ** .8 * (v - .5) * 2 * w; x = u * l; h = np.abs(v - .5) * 2 * w * .55 + .004 * np.sin(u * 3.0) + tilt * s; return (o[0] + np.cos(a) * x - np.sin(a) * s, np.maximum(o[1] + h, .0012), o[2] + np.sin(a) * x + np.cos(a) * s)
        L.append(thick(grid(fn, 9, 5), .0009))
    b.add(add(L), 'plain', *c, (0, 0, .5), shine=.22, gloss=10)


def bottle(b, at=(0, 0, 0), h=.112, r=.0265, liquid='#8e1f1c', full=.62, lie=None, own=.16, wax=None, tag=True, seed=1, glass='#93a29a'):
    """a tincture bottle of poor green glass: a thick foot, square shoulders, a long cork; what is in it stands level. lie: on its side, neck this way (degrees)"""
    n0 = len(b.parts); neck = r * .40; sh = h * .64; prof = [(.0001, 0), (r * .92, 0), (r, .004), (r * 1.01, sh * .5), (r, sh * .90), (r * .84, sh * 1.03), (neck * 1.1, sh * 1.14), (neck, sh * 1.22), (neck, h * .90), (neck * 1.32, h * .915), (neck * 1.32, h * .955), (neck, h * .965)]
    i = r * .90; y1 = sh * full; b.add(lathe([(.0001, .006), (i, .006), (i, y1), (.0001, y1)], 26), 'glass', liquid, None, (own,), shine=.9, gloss=22); b.add(lathe([(.0001, y1 + .0003), (i * .99, y1 + .0003)], 26), 'glass', liquid, None, (own * 2.2,), shine=1.5, gloss=30, ink=.5)
    b.glass(lathe(prof, 30, wear=.0005, seed=seed), glass); ck = lathe([(neck * .80, h * .90), (neck * .92, h * .97), (neck * 1.14, h * 1.03), (neck * 1.06, h * 1.085), (.0001, h * 1.09)], 16, wear=.0009, seed=seed)
    if wax: b.wax(lathe([(neck * 1.36, h * .905), (neck * 1.44, h * .96), (neck * 1.25, h * 1.05), (neck * .9, h * 1.10), (.0001, h * 1.11)], 18, wear=.0014, seed=seed), wax)
    else: b.bone(ck, ('#b48c54', '#7a5a34'))
    if tag:                          # a slip of parchment on a thread, turned toward us, nothing on it but three strokes
        b.cord(ringy((0, sh * 1.24, 0), neck * 1.12, .0016, 'y', 18)); q = lambda x, y, o=0: (np.sin(x / r) * (r * 1.02 + .0012 + o), y, -np.cos(x / r) * (r * 1.02 + .0012 + o)); g = grid(lambda u, v: q((u - .5) * r * 1.0 + .002, sh * (.30 + .42 * v)), 8, 5); b.add(thick(g, .0008), 'sheet', '#cdbd92', '#9a865c', (0, 0, 0, .4), shine=.06)
        b.paint(add([tube([q(x0 * r, sh * y, .0010), q(x1 * r, sh * (y - .02), .0010)], .0008, 4) for x0, x1, y in ((-.28, .34, .62), (-.30, .22, .52), (-.26, .36, .42))]), '#3a2a1a', ink=.3)
    for m, *_ in b.parts[n0:]:
        if lie is not None: m.rot('z', -90).move(0, r * 1.02, 0).rot('y', lie)
        m.move(*at)


def roll(b, at=(0, 0, 0), an=0, r=.031, L=.052, seed=1, k=1.0):
    """a linen bandage rolled up, standing on its edge so that its spiral looks up; the loose end trails out"""
    n = 200; a = np.linspace(0, 5.3 * TAU, n); rr = .0022 + (r - .0022) * (a / a[-1]) ** .9; a1 = a - a[-1] - 1.75; P = np.stack([np.cos(a1) * rr, np.sin(a1) * rr], 1)
    U = np.linspace(-L / 2, L / 2, 7); g = np.array([[(p[0], p[1], u + (.0010 * np.sin(i * .21) if abs(u) > L * .49 else 0)) for u in U] for i, p in enumerate(P)]); m = grid(lambda u, v: tuple(np.moveaxis(g[(u * (n - 1)).round().astype(int), (v * 6).round().astype(int)], -1, 0)), n, 7); core = lathe([(.0001, -L * .47), (r * .97, -L * .47), (r * .97, L * .47), (.0001, L * .47)], 30).rot('x', 90)
    f = grid(lambda u, v: (P[-1, 0] + u * .044, -r + .0022 + .0030 * np.sin(u * 7) * u + (1 - np.minimum(u * 3, 1)) ** 2 * (P[-1, 1] + r), (v - .5) * L * (1 + .06 * np.sin(u * 5))), 18, 5); g_ = lambda m: m.rot('x', 90).scale(k).rot('y', an).move(at[0], at[1] + L * k / 2, at[2])
    b.add(g_(thick(m, .0013)), 'sheet', '#e8dec2', '#b8aa86', (0, 0, 0, .4), shine=.05); b.add(g_(core), 'sheet', '#7c7058', '#5c523e', (0, 0, 0, .3), shine=.02, ink=.3); b.add(g_(thick(f, .0014)), 'sheet', '#e8dec2', '#b8aa86', (0, 0, 0, .4), shine=.05)
    b.cord(g_(add([tube([(np.cos(a_) * (r + .0014), np.sin(a_) * (r + .0014), .004 + .0008 * np.sin(a_ * 3)) for a_ in np.linspace(0, TAU, 30)], .0018, 6), ball(.0040, .0034, .0040, 9).move(.006, r + .002, .003), tube([(.006, r + .002, .003), (.016, r * .96 + .004, -.006), (.024, r * .74 + .002, -.010)], .0016, 5)])), ('#a08a50', '#6a5830'))


@model('medicine', stands=True, size=1.04)
def _(b):
    roll(b, (-.042, 0, .008), 150, .037, .040); bottle(b, (.034, 0, .012)); sprig(b, [(-.020, .004, -.044), (.010, .006, -.050), (.040, .005, -.044), (.072, .004, -.048)], 4, .029, 3); sit(b)


@model('medicine_2', stands=True, size=1.14)
def _(b):
    roll(b, (-.056, 0, .016), 150, .037, .040); bottle(b, (.012, 0, .034), seed=2); bottle(b, (.074, 0, .026), .094, .0235, '#a8661a', .70, own=.20, wax='#5a1a18', seed=3, tag=False); sprig(b, [(-.030, .004, -.034), (.004, .006, -.042), (.040, .005, -.036), (.078, .004, -.040)], 4, .029, 3); sit(b)


@model('medicine_3', size=1.26)
def _(b):
    """a leech's roll of soft hide, open: three bottles under their loops, a bandage and a sprig"""
    P = tk.ragged([(-.130, -.072), (.128, -.076), (.134, .078), (-.128, .082)], .012, .0022, 5); m = tk.sheet(P, 0, .0034, lambda x, z: .004 * np.clip((np.abs(x) - .10) / .03, 0, 1) ** 2 + .0014 * np.sin(x * 40 + 1) * np.sin(z * 30), .007, 4); b.leather(m, ('#6b4529', '#432a17')); r = .0200
    for k, (c, f, o, h, w) in enumerate((('#8e1f1c', .74, .16, .106, None), ('#a8661a', .70, .20, .098, '#5a1a18'), ('#3f6b3a', .72, .18, .104, None))): z = .052 - .046 * k; bottle(b, (-.090 + .004 * k, .004, z), h, r, c, .92, 0, o, w, False, k + 1); b.leather(thick(grid(lambda u, v, z=z: (-.056 + (v - .5) * .012, .004 + np.sin(u * np.pi) * (r * 2.06) + .0010, z + np.cos(u * np.pi) * (r * 1.06 + .003 * (1 - np.sin(u * np.pi)))), 18, 4), .0022), ('#8a5a34', '#553418'))
    roll(b, (.078, .004, .032), 200, .033, .034, 2); sprig(b, [(.030, .007, -.050), (.056, .010, -.040), (.084, .009, -.044), (.112, .008, -.036)], 4, .027, 5); sprig(b, [(.034, .008, -.022), (.060, .012, -.020), (.092, .010, -.014)], 3, .024, 8, ('#9aaa6c', '#637244'))


# ================================================================== tools
def hammer(b, at=(0, 0, 0), an=0, k=1.0, c=('#a46e3e', '#663f20')):
    """a carpenter's hammer: the face, the split claw, the haft wedged through the head"""
    g = lambda m: m.scale(k).rot('y', an).move(*at); y = .014; t = np.linspace(0, 1, 16); b.wood(g(sweep(np.stack([np.linspace(-.100, .070, 16), 0 * t + y - .002, .002 * np.sin(t * 3)], 1), circle(12), np.stack([np.interp(t, [0, .08, .5, 1], [.0088, .0108, .0082, .0072]), np.interp(t, [0, .08, .5, 1], [.0100, .0124, .0094, .0086])], 1))), c, 2.6, .5)
    hd = sdf(lambda p: smin(smin(s_box(p, (.066, y, 0), (.0135, .0125, .017), .003), s_cap(p, (.066, y, -.016), (.066, y, -.030), .0088, .0088), .004), s_box(p, (.066, y, -.040), (.0125, .0125, .0085), .003), .004), (.045, -.001, -.052), (.085, .032, .022), .0020); hd.crease = .8; cl = []; t = np.linspace(0, 1, 12)
    for s in (-1, 1): cl.append(sweep(np.stack([.066 + s * (.0048 + .0050 * t) - .016 * t ** 2, y + 0 * t, .012 + .046 * t], 1), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([.0046 * (1 - .55 * t), .0092 * (1 - .75 * t)], 1), up=(0, 1, 0), crease=.9))
    b.iron(g(add([hd] + cl)), .22, ('#a4a8b2', '#8a5232'), .5); b.wood(g(box(.079, .0835, y - .0070, y + .0070, -.0065, .0065, .001)), c, 3)


def chisel(b, at=(0, 0, 0), an=0, k=1.0, wide=.0078, point=False, handle=True):
    g = lambda m: m.scale(k).rot('y', an).move(*at); y = .0098; t = np.linspace(0, 1, 14); w = np.interp(t, [0, .10, .5, 1], [.0042, .0044, .0052, .0010 if point else wide]); h = np.interp(t, [0, .10, .80, 1], [.0042, .0044, .0036, .0008])
    b.steel(g(sweep(np.stack([.004 + .092 * t, y - (1 - h / h.max()) * .004, 0 * t], 1), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([w, h], 1), up=(0, 1, 0), crease=.9)), .16)
    if handle: b.wood(g(turned([(.0001, -.080), (.0078, -.079), (.0096, -.070), (.0088, -.040), (.0066, -.012), (.0072, -.002), (.0060, .004), (.0001, .004)], y, 16, wear=.0005)), ('#b07840', '#6e4522'), 2.6, .5); b.iron(g(add([turned([(.0070, x - .004), (.0088, x - .0035), (.0088, x + .0035), (.0070, x + .004)], y, 16) for x in (-.076, .001)])), .2)
    else: b.iron(g(rod(-.080, .008, .0066, .0050, y)), .3)


def pincers(b, at=(0, 0, 0), an=0, k=1.0, open_=9):
    """a farrier's pincers: two arms crossing at one rivet, round jaws that meet at an edge"""
    g = lambda m: m.scale(k).rot('y', an).move(*at); L = []; sq = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for s in (-1, 1):
        J = smooth_path([(.000, 0, -s * .002), (.012, 0, s * .013), (.030, 0, s * .0195), (.047, 0, s * .0125), (.055, 0, s * .0012)], 6); t = np.linspace(0, 1, len(J)); jaw = sweep(J + (0, .0078, 0), sq, np.stack([np.interp(t, [0, .5, .9, 1], [.0072, .0058, .0050, .0020]), np.interp(t, [0, 1], [.0062, .0076])], 1), up=(0, 1, 0), crease=.85)
        R_ = smooth_path([(.004, 0, s * .002), (-.014, 0, -s * .008), (-.050, 0, -s * .015), (-.092, 0, -s * .0145), (-.106, 0, -s * .017)], 6); arm = tube(R_ + (0, .0078 + s * .0012, 0), np.interp(np.linspace(0, 1, len(R_)), [0, .15, .9, 1], [.0074, .0058, .0048, .0062]), 9); L += [jaw.rot('y', s * open_ * .4), arm]
    b.iron(g(add(L)), .24, ('#9ca0aa', '#8a5232'), .45); b.steel(g(lathe([(.0088, .008), (.0086, .0165), (.0060, .0190), (.0001, .0196)], 14)))


def thong(b, c, y, r=.022, an=0):
    """a leather lace round a crossing, its ends hanging out"""
    L = []
    for k, a0 in enumerate((40, -44, 48)): a = np.linspace(-.1, np.pi + .1, 18); L.append(sweep(np.stack([np.cos(a) * r, np.maximum(np.sin(a) * y, .002) + .0010 * k, .0 * a + (k - 1) * .003], 1), [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(18, .0036, .0014)).rot('y', a0))
    L += [ball(.0062, .0046, .0056, 10).move(0, y + .003, 0), curl2([(0, y + .003, 0), (.012, y * .9, -.012), (.020, y * .45, -.026), (.016, .003, -.040), (.024, .0025, -.052)], .0030, .0024), curl2([(0, y + .003, 0), (-.010, y * .85, -.014), (-.020, y * .3, -.024), (-.030, .0025, -.030)], .0030, .0022)]
    b.leather(add(L).rot('y', an).move(c[0], 0, c[1]), ('#d2ab6c', '#94703e'))


def nail_(L, r=.0036):
    t = np.linspace(0, 1, 8); w = r * (1 - .85 * t ** 1.5); return add([sweep(np.stack([t * L, 0 * t + r * 1.5, 0 * t], 1), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([w, w], 1), up=(0, 1, 0), crease=.9), rbox(.003, r * 3.4, r * 4.2, .0008).move(0, r * 1.8, 0)])


@model('tools', turn=0, size=1.08)
def _(b):
    chisel(b, (.004, 0, .004), -52, 1.12); chisel(b, (.020, 0, .008), -68, 1.10, handle=False); up(pincers, .013)(b, (-.004, 0, .010), 124, 1.12); up(hammer, .017)(b, (-.004, 0, -.004), 48, 1.02)
    thong(b, (0, -.002), .046, .026, 6)


@model('tools_2', turn=0, size=1.16)
def _(b):
    chisel(b, (.026, 0, -.040), 8, 1.10); pincers(b, (.030, 0, .054), 14, 1.05); up(hammer, .002)(b, (-.018, 0, .006), 24, 1.10)
    for k, (x, z, a) in enumerate(((-.098, -.042, 24), (-.060, -.078, 96), (-.104, -.066, -16), (-.052, -.046, 152))): b.iron(nail_(.046).rot('y', a).move(x, .002 * (k % 2), z), .35, ('#a0a4ae', '#94522e'), .5)


@model('tools_3', turn=0, size=1.28)
def _(b):
    """the whole kit on its hide, the strap undone: hammer, pincers, chisels, a saw"""
    P = tk.ragged([(-.140, -.082), (.136, -.086), (.142, .088), (-.136, .090)], .012, .0022, 7); m = tk.sheet(P, 0, .0034, lambda x, z: .003 * np.clip((np.abs(z) - .06) / .03, 0, 1) ** 2 + .0014 * np.sin(x * 34) * np.sin(z * 36 + 1), .007, 4); b.leather(m, ('#5c3b24', '#3a2414')); u = .0036
    T = np.linspace(-.086, .096, 26); saw = [(-.086, .013), (.092, .008), (.096, -.002)] + [(x - (0 if k % 2 else .0035), -.0095 - (.0042 if k % 2 else 0) + (x + .086) * .035) for k, x in list(enumerate(T))[::-1]]
    b.steel(plate(saw, .0016).rot('x', -90).move(.028, u + .006, .066), .30); b.wood(sdf(lambda p: smax(s_box(p, (-.078, .0085, .066), (.024, .0070, .021), .006), -s_ell(p, (-.080, .0085, .064), (.011, .02, .0085)), .003), (-.11, -.001, .04), (-.045, .02, .095), .0022).move(0, u, 0), ('#8a5a2e', '#573417'), 2.6, .5)
    up(hammer, u)(b, (-.026, 0, .020), 4, 1.10); up(pincers, u)(b, (.004, 0, -.034), 172, 1.05); up(chisel, u)(b, (-.020, 0, -.068), 2, 1.08); up(chisel, u)(b, (.092, 0, -.026), 96, .66, .0058)
    b.leather(thick(grid(lambda s, v: (.140 + s * .050 + .006 * np.sin(s * 5), .0030 + .0030 * np.sin(s * 9 + 1) ** 2, -.010 + (v - .5) * .014 - .030 * s ** 2), 22, 4), .0022), ('#8a5a34', '#553418')); b.brass(buckle((.188, -.040), .003, .010, 40, .0022))


# ================================================================== what else the merchant and the dead have lying about
@model('ostia', size=1.0)
def _(b):
    """altar bread: thin wafers with a crimped rim and a cross pressed in; the second broken"""
    c = ('#dccba0', '#b39a66')
    def wafer(broken=False):
        r, h = .044, .0050; a = np.linspace(0, TAU, 181)[:-1]; R = r * (1 + .022 * np.sign(np.sin(a * 26)) * np.abs(np.sin(a * 26)) ** .5); pg = sg.Polygon(np.stack([np.cos(a) * R, np.sin(a) * R], 1))
        if broken: pg = pg.intersection(sg.Polygon([(-.06, -.06), (.016, -.06), (.010, -.030), (.018, -.012), (.008, .004), (.015, .022), (.006, .06), (-.06, .06)]))
        m = slab(pg, h, .0006, .0004, .0024, 3, .0022); q = [sg.box(-.0042, -.027, .0042, .027), sg.box(-.027, -.0042, .027, .0042)] + [sg.box(*x) for x in ((-.0095, .022, .0095, .027), (-.0095, -.027, .0095, -.022), (.022, -.0095, .027, .0095), (-.027, -.0095, -.022, .0095))]; cr = shapely.unary_union(q).intersection(pg.buffer(-.002)); y = h + .0008
        return m, slab(cr, .0022, 0, .0002, .0024, 4, .0008).move(0, y - .0012, 0) if cr.geom_type == 'Polygon' else None, [ringy((0, h + .0002, 0), .0345, .0011, 'y', 60)] if not broken else []
    for br, tf in ((True, lambda m: m.rot('y', 24).move(.036, 0, .010)), (False, lambda m: m.rot('y', -12).rot('z', -4).rot('x', -5).move(-.014, .0085, -.008))):
        m, cr, rg = wafer(br); b.add(tf(m), 'food', *c, (.12, .3), shine=.10)
        if cr is not None: b.add(tf(cr), 'food', '#e6d8b2', '#c0a874', (.10, .3), shine=.12)
        for x in rg: b.add(tf(x), 'food', '#b89c66', '#947a4a', (.1, .2), shine=.05, ink=.5)
    crumbs(b, (.066, -.030), 3, (.012, .010), .0056, ('#dccba0', '#a88c58'), 3)


@model('cull', turn=0, size=1.12)
def _(b):
    """a reaping hook and the ears it cut"""
    a = np.radians(np.linspace(222, -22, 44)); t = np.linspace(0, 1, 44); P = np.stack([np.cos(a) * .066, 0 * a + .0060, .026 + np.sin(a) * .066], 1); w = np.interp(t, [0, .08, .45, .85, 1], [.0060, .0095, .0125, .0070, .0006]); m = sweep(P, [(-1, -.5), (-.55, -.8), (.2, -.8), (1, 0), (.2, .8), (-.55, .8), (-1, .5)], np.stack([w, np.minimum(w * .5, .0044)], 1), up=(0, 1, 0), crease=.92); m.T = m.V.copy(); b.steel(m, .22, ('#b0b5c0', '#8a5232'))
    q = P[0]; d = np.array([.20, 0, -1.0]); d /= np.linalg.norm(d); h = lambda s: q + d * s; b.iron(tube([h(-.004), h(.016)], [.0062, .0078], 12), .3); L = np.linspace(.010, .088, 14); b.wood(tube(np.array([h(s) + (0, .0042, 0) for s in L]), np.interp(L, [.010, .03, .075, .083, .088], [.0088, .0092, .0112, .0116, .0070]), 14), ('#a87242', '#683f20'), 2.6, .5)
    r = rng(4); st, ear = [], []
    for k in range(9):
        s = (k - 4) / 4; y = .003 + .0052 * (1 - abs(s)) * (1 + .5 * (k % 3)); A0 = A((-.006 + s * .006, y, -.070 - abs(s) * .003)); A1 = A((.018 + s * .0045, y + .003, -.036)); e = A((.052 + s * .024 + r.normal() * .002, y * .8 + .002, .008 - s * .018 + r.normal() * .004)); st.append(tube(smooth_path([A0, A1, e], 5), .0023, 5)); v = e - A1; v[1] = 0; v /= np.linalg.norm(v); n = A((-v[2], 0, v[0]))
        for j in range(5):
            for o in (-1, 1): ear.append(ball(.0066, .0032, .0032, 8).rot('y', np.degrees(np.arctan2(-v[2], v[0])) + o * 24).move(*(e + v * j * .0074 + n * o * .0034 + (0, .0008 * o, 0))))
    b.cord(add(st), ('#dcc07c', '#a3864c')); b.add(add(ear), 'food', '#ecc866', '#b48a38', (.25, .4), shine=.15, ink=.8); b.cord(add([tube([A((.018, .0085, -.036)) + A((np.cos(x) * .0125, np.sin(x) * .0088, -np.cos(x) * .0058 + o)) for x in np.linspace(0, TAU, 20)], .0022, 6) for o in (-.003, .001)]), ('#8a6c3c', '#584322')); sit(b)
