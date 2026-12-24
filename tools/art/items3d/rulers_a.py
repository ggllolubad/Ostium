"""The rulers' things, second part (2026-12-24): Mire Mother anew, Pits, Barrow, Fleet, Coast, Foundry and the Drowned King's crown. Same rules as rulers.py (its last line loads this file).
Each is made to be turned as well (a trophy): nothing here has an empty back."""
from rulers import *
from rulers import body as _body
from relics import curl, arc

_model2 = model
def model(id, **k):
    """as rulers.model; the marks on metal lie on it as they fell, not in rays round the middle of what was turned"""
    def d(f):
        def g(b):
            f(b)
            for p in b.parts:
                if p[1] in ('iron', 'brass'): p[0].T = p[0].V.copy()
        g.__doc__ = f.__doc__; return _model2(id, **k)(g)
    return d


IRON = ('#4c4f58', '#6a4230')
BLACKW = ('#3e3a3c', '#1c1a1e')


def body(f, lo, hi, res, crease=.35, k=1.0):
    """rulers.body without the crumbs that noise leaves floating beside it"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    m = _body(f, lo, hi, res, crease, k); F = m.F; n, c = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(m.V),) * 2), directed=False)
    if n > 1: z = np.bincount(c[F[:, 0]], minlength=n); g = z[c[F[:, 0]]] > .02 * z.max(); u = np.unique(F[g]); re = np.zeros(len(m.V), int); re[u] = np.arange(len(u)); m = Mesh(m.V[u], re[F[g]], m.T[u], crease=crease)
    return m


def tress(P, r, seed=1, flat=.74, n=6):
    """one lock of hair along P: thick in the middle, a point at its end -> (the lock, its light lines, its dark lines)"""
    q = rng(seed); P = smooth_path(A(P), n); t = np.linspace(0, 1, len(P)); w = np.interp(t, [0, .08, .4, .78, 1], [.8, .95, 1, .62, .05]) * r; P[:, 1] = np.maximum(P[:, 1], w * flat)
    m = sweep(P, [(np.cos(c) * (1 + .10 * np.cos(5 * c)), np.sin(c) * flat) for c in np.linspace(0, TAU, 17)[:-1]], np.stack([w, w], 1), up=(0, 1, 0), crease=.2)
    si = np.gradient(P, axis=0); si = np.stack([-si[:, 2], 0 * si[:, 0], si[:, 0]], 1); si /= np.maximum(np.linalg.norm(si, axis=1), 1e-9)[:, None]; L = []
    for o in (-.5, .05, .55):
        i0, i1 = int(q.uniform(.02, .25) * len(P)), int(q.uniform(.65, .95) * len(P)); Q = P + si * (w * o)[:, None] + A((0, 1, 0)) * (w * flat * np.sqrt(1 - o * o) + .0004)[:, None]; L.append(tube(Q[i0:i1], np.sin(np.linspace(.08, 3.06, i1 - i0)) * r * .085, 5))
    return low(m), L[0], add(L[1:])
def hair(b, PS, r, c, seed=1):
    """many locks in two tones; r: one number or one a lock"""
    r = np.broadcast_to(r, len(PS)); G = [tress(P, r[k], seed + k) for k, P in enumerate(PS)]
    for j in (0, 1): b.add(add([g[0] for g in G[j::2]]), 'food', c[0] if j else tone(c[0], 1, .80), c[1], (.04, .4), shine=.8, gloss=16)
    b.paint(add([g[1] for g in G]), mix(c[0], '#ffd8b0', .30), ink=0); b.paint(add([g[2] for g in G]), tone(c[1], 1, .8), ink=0, shine=0)
def strands(b, L, c, seed=1, r=.0046, n=9):
    """hair as it lies wet: L = [(path of the lock, its width at the root, at its widest)]; every lock is n strands that part a little and run together at its end"""
    q = rng(seed); G = [[], [], []]; HL = []
    for j, (P, w0, w1) in enumerate(L):
        P = smooth_path(A(P), 8); t = np.linspace(0, 1, len(P)); d = np.gradient(P, axis=0); d[:, 1] = 0; d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; si = np.stack([-d[:, 2], 0 * t, d[:, 0]], 1); W = np.interp(t, [0, .35, .8, 1], [w0, w1, w1 * .45, .001])
        for k in range(n):
            o = -1 + 2 * k / (n - 1) + q.normal() * .10; e = q.uniform(.80, 1.0); i1 = max(6, int(e * len(P))); rr = r * q.uniform(.75, 1.25) * np.interp(np.linspace(0, 1, i1), [0, .1, .6, 1], [.8, 1, .8, .08]); Q = P[:i1] + si[:i1] * (W[:i1] * (o + .16 * np.sin(t[:i1] * q.uniform(4, 9) + q.uniform(0, 6))))[:, None]; Q[:, 1] = np.maximum(Q[:, 1] + (1 - o * o) * W[:i1] * .45 + q.uniform(-.2, .6) * r, rr * .9); G[(k + j) % 3].append(tube(Q, rr, 7))
            if k % 3 == 1: a_, b_ = int(.12 * i1), int(.7 * i1); HL.append(tube(Q[a_:b_] + (0, 1, -.3) * rr[a_:b_, None], np.sin(np.linspace(.1, 3.04, b_ - a_)) * r * .22, 4))
    for g, k in zip(G, (1, .80, .62)): b.add(low(add(g)), 'food', tone(c[0], 1, k), c[1], (.04, .4), shine=.7, gloss=16, ink=.55)
    b.paint(add(HL), mix(c[0], '#ffd8b0', .30), ink=0)
def hoar(b, P, r, seed=1, step=.7, k=1):
    """a thin crust of frost along a path or several"""
    q = rng(seed); CC = []
    for Q in (P if isinstance(P, list) and np.ndim(P[0]) == 2 else [P]): Q = A(Q, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); g = np.linspace(0, d[-1], max(3, int(d[-1] / (r * step)))); C = np.stack([np.interp(g, d, Q[:, i]) for i in range(3)], 1); CC.append(C[q.random(len(C)) < .92])
    C = np.concatenate(CC); crust(b, C + q.normal(size=C.shape) * r * (.32, .04, .32), r * 1.05, seed)
def shard(at, r, seed=1, sq=(1, 1, 1), n=11):
    """a flat-faced piece of broken ice or stone"""
    from scipy.spatial import ConvexHull
    q = rng(seed); P = q.normal(size=(n, 3)); P /= np.linalg.norm(P, axis=1)[:, None]; P *= A(sq) * r * q.uniform(.75, 1.1, n)[:, None]; h = ConvexHull(P); F = h.simplices.copy(); no = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); fl = np.sum(no * h.equations[:, :3], 1) < 0; F[fl] = F[fl][:, ::-1]; return Mesh(P + A(at), F, crease=.97).one()
def cap(b, at, h, r, an=(0, 0), c=('#a8743e', '#5e3a1e'), seed=1):
    """a toadstool with a wide thin cap: paler scales on it, gills under it, a ring on the stem"""
    T = lambda m: m.rot('x', an[0]).rot('z', an[1]).move(*at); q = rng(seed); b.bone(T(add([tube([(0, -.006, 0), (h * .05, h * .5, 0), (0, h, 0)], [r * .26, r * .17, r * .19], 12), lathe([(r * .16, h * .60), (r * .34, h * .54), (r * .30, h * .60), (r * .17, h * .66)], 16, cap=False)])), ('#d8c8a4', '#94805c')); dome = lambda k: h + r * .52 * np.sqrt(np.maximum(1 - k * k, 0)) * (1 + .18 * np.exp(-(k / .3) ** 2)); K = np.linspace(1, 0, 16)
    m = lathe([(r * .16, h * .98), (r * .60, h - r * .02), (r * .97, h - r * .10), (r * 1.02, h - r * .04)] + [(max(r * k, .0001), dome(k)) for k in K[1:]], 30); a = np.arctan2(m.V[:, 2], m.V[:, 0]); e = np.clip(np.hypot(m.V[:, 0], m.V[:, 2]) / r, 0, 1); m.V[:, 1] += e ** 3 * r * .07 * np.sin(a * 3 + seed) + e ** 3 * r * .03 * np.sin(a * 7 + seed * 2); m.V[:, [0, 2]] *= (1 + .04 * np.sin(a * 5 + seed) * e)[:, None]; gi, tp = split(m, lambda v: v[:, 1] - (h + r * (-.02 + .07 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 3 + seed) * np.clip(np.hypot(v[:, 0], v[:, 2]) / r, 0, 1) ** 3))); b.add(T(gi), 'food', '#c8a878', '#6e5030', (.10, .8), shine=.1) if gi is not None else None
    edge, mid = split(tp, lambda v: .62 - np.hypot(v[:, 0], v[:, 2]) / r + .10 * noise(v * 80, seed)); b.add(T(edge), 'food', *c, (.10, 1.2), shine=.10, gloss=8); b.add(T(mid), 'food', tone(c[0], .9, .82), c[1], (.10, 1.2), shine=.10, gloss=8, ink=0); sc = []
    for k in range(int(9 + r * 260)): kk, aa = np.sqrt(q.random()) * .86, q.random() * TAU; z = r * q.uniform(.045, .11); sc.append(ball(z * 1.3, z * .45, z, 7, z * .2, k).rot('y', q.random() * 180).rot('z', -np.degrees(kk) * .6).rot('y', -np.degrees(aa)).move(np.cos(aa) * kk * r, dome(kk) + e.max() * 0, np.sin(aa) * kk * r))
    b.add(T(add(sc)), 'bone' if False else 'hide', '#dcc698', '#a08658', shine=.1, ink=.35); b.paint(T(add([tube([(np.cos(a_) * r * .24, h * .975, np.sin(a_) * r * .24), (np.cos(a_) * r * .92, h - r * .115, np.sin(a_) * r * .92)], r * .016, 4) for a_ in np.linspace(0, TAU, 29)[:-1]])), '#4a3420', ink=0)
def rivets(P, r, up_=(0, 1, 0)):
    """domed heads at the points P, standing out along up_ (one for all or one a point)"""
    P = A(P); U = np.broadcast_to(A(up_, float), P.shape); o = []
    for p, u in zip(P, U):
        u = u / np.linalg.norm(u); a = np.cross(u, (.3, .2, 1.)); a /= np.linalg.norm(a); o.append(lathe([(r, 0), (r * .92, r * .45), (r * .5, r * .75), (.0001, r * .82)], 26 if r > .010 else 10).place(p, a, u, np.cross(a, u)))
    return add(o)
def rusty(b, m, c=('#5a5d66', '#7c4a32'), t=.0, seed=4, ham=6, fr=16, **k):
    """iron with rust in it, no line between"""
    m.T = m.V.copy(); cl, ru = split(m, lambda v: noise(v * fr, seed) + .5 * noise(v * fr * 3, seed + 1) - .30 + t); b.iron(cl, 0, (c[0], c[1]), .45, ham=ham, **k) if cl is not None and len(cl.F) else None; b.iron(ru, .5, (mix(c[0], c[1], .72), c[1]), .2, ink=.2) if ru is not None and len(ru.F) else None
def spike(p, d, L, r, n=7, seed=0):
    """a crystal: six sides and a slanted point"""
    d = A(d) / np.linalg.norm(d); a = np.cross(d, (.2, .1, 1.)); a /= np.linalg.norm(a); q = rng(seed); m = lathe([(r * .86, 0), (r, L * .3), (r * .90, L * .72), (.0001, L)], 6, crease=.95); m.V[:, 0] += (m.V[:, 1] / L) ** 2 * r * .5 * q.uniform(-1, 1); return m.place(p, a, d, np.cross(a, d))
def sulphur(b, at, n=8, L=.034, r=.007, seed=1, up_=(0, 1, 0), wide=.9):
    """a tuft of brimstone needles"""
    q = rng(seed); o = [[], []]
    for k in range(n): d = A(up_) + q.normal(size=3) * wide * .6; d[1] = max(d[1], .12); o[k % 2].append(spike(A(at) + q.normal(size=3) * r * (1.2, .2, 1.2), d, L * q.uniform(.5, 1.1), r * q.uniform(.6, 1.1), seed=seed * 31 + k))
    b.add(low(add(o[0])), 'food', '#c8a83c', '#7a5c14', (.10, .6), shine=.9, gloss=18, ink=.8); b.add(low(add(o[1])), 'food', '#a88a2a', '#5e4410', (.10, .6), shine=.8, gloss=18, ink=.8)
def lump(at, r, seed=1, sq=(1, .7, .9)): return low(ball(r * sq[0], r * sq[1], r * sq[2], 8, r * .20, seed).rot('y', seed * 47).move(at[0], at[1] + r * sq[1] * .8, at[2]))
def beam(P, w, h, seed=1, n=20, wear=.0016, sec=None):
    """a squared timber or a plank along P, a little uneven; its grain runs along it"""
    P = smooth_path(A(P), n); m = sub(sweep(P, sec or [(-1, -.8), (-.86, -1), (.86, -1), (1, -.8), (1, .8), (.86, 1), (-.86, 1), (-1, .8)], np.stack([0 * P[:, 0] + w, 0 * P[:, 0] + h], 1), up=(0, 1, 0), crease=.9), 1); d = P[-1] - P[0]; d /= np.linalg.norm(d); roughen(m, wear, 40, seed); m.T = np.stack([m.V @ d, m.V @ np.cross(d, (0, 1, 0)), m.V[:, 1]], 1); return m
def snapped(b, p, d, w, h, c, L=.030, n=7, seed=1):
    """the splinters where a timber broke: p its end's middle, d which way, w and h its half width and height"""
    q = rng(seed); d = A(d) / np.linalg.norm(d); s = np.cross(d, (0, 1, 0)); o = []
    for k in range(n):
        a = -1 + 2 * k / (n - 1); l = L * q.uniform(.35, 1.1); e = A(p) + s * a * w * .82 + (0, q.uniform(-.6, .6) * h, 0); o.append(sweep([e - d * .008, e + d * l * .5, e + d * l + s * q.normal() * .003], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [[w / n * 1.5, h * .42], [w / n * 1.1, h * .30], [w / n * .1, h * .06]], up=(0, 1, 0), crease=.9))
    m = add(o); m.T = np.stack([m.V @ d, m.V @ s, m.V[:, 1]], 1); b.wood(low(m), c, 2.4, .5)


@model('rx_mire_mother', turn=0, size=1.12)
def _(b):
    """the Mire Mother: the sod that grew on her scalp, torn off with the skin under it; her long peat-red hair still hangs from it, toadstools stand on it and a reed bows over with the fen lantern the hags tied there, still lit"""
    q = rng(5); C = A((.050, 0, .070)); f0 = lambda p: s_ell(p, C + (0, .036, 0), (.176, .044, .112)) + .010 * noise(p * 22, 3) + .005 * noise(p * 60, 4)
    m = low(body(f0, (-.16, -.002, -.080), (.26, .110, .210), .0046)); top = lambda v: v[:, 1] - .046 - .010 * noise(v * 26, 6); und, _t = split(m, top); skin, peat = split(und, lambda v: v[:, 1] - .026 - .008 * noise(v * 30, 7)); b.add(skin, 'hide', '#86683e', '#4a3620', shine=.35, gloss=12); b.add(peat, 'stone', '#3c2a1c', '#1e140e', (0, .6, 0), shine=.1, ink=.4)
    g = lambda p: smax(f0(p) + .009 + .0085 * noise(p * 95, 5) + .0045 * noise(p * 190, 6), .046 + .006 * noise(p * 40, 8) - p[..., 1], .004); mo = body(g, (-.17, .030, -.090), (.27, .125, .220), .0036); a_, b_ = split(mo, lambda v: noise(v * 30, 7) + .4 * noise(v * 90, 8)); b.add(a_, 'fur', '#5c7230', '#2e3c18', (0, 0, 0), shine=.03, ink=.5); b.add(b_, 'fur', '#48602a', '#263416', (0, 0, 0), shine=.03, ink=.1)
    # the hair: it leaves the skin under the moss and runs off to one side in long wet locks; at the front the torn edge of the skin shows
    LO = []
    for k, (a, ex, ez, w) in enumerate(((66, -.300, .222, .020), (86, -.372, .176, .024), (108, -.330, .128, .024), (132, -.410, .100, .026), (156, -.352, .050, .026), (180, -.430, .020, .027), (200, -.366, -.030, .026), (218, -.392, -.078, .025), (236, -.300, -.120, .023), (250, -.236, -.150, .018))):
        a = np.radians(a); e = A((np.cos(a) * .150, .034, np.sin(a) * .092)) + C; h0 = .030 + .016 * (k % 3); P = [e]
        for u in (.14, .36, .60, .82, 1.0): g_ = 1 - (1 - u) ** 1.35; P.append(A((e[0] + (ex - e[0]) * g_, h0 * (1 - u) ** .8 + .004, e[2] + (ez - e[2]) * g_ + .030 * np.sin(u * 5.6 + k * .5))))
        LO.append((P, .020, w))
    for a, dx, dz, w in ((-38, .050, -.100, .014), (-12, .090, -.080, .015), (14, .080, .010, .015), (40, .050, .070, .014)): a = np.radians(a); e = A((np.cos(a) * .156, .032, np.sin(a) * .096)) + C; LO.append(([e, e + (np.cos(a) * .024, .000, np.sin(a) * .020), e + (dx * .7, -.022, dz * .5 - .010), e + (dx * .8, -.028, dz)], .014, w))
    strands(b, LO, ('#9a4a2c', '#34140c'), 3)
    b.bone(add([low(m_) for x, z, an in ((-.170, -.030, 20), (-.250, .060, -36)) for m_ in [add([tube([(-.017, 0, 0), (.017, 0, 0)], .0036, 8)] + [ball(.0052, n=9).move(sx * .018, 0, sz * .0040) for sx in (-1, 1) for sz in (-1, 1)]).rot('y', an).move(x, .040, z)]]), ('#d8cca4', '#8a7a54'))      # small bones the hags plaited in
    cap(b, C + (-.036, .064, -.006), .074, .056, (-4, 10), seed=2); cap(b, C + (-.108, .056, .030), .062, .034, (10, 22), seed=4); cap(b, C + (.036, .064, -.060), .050, .030, (-20, -14), seed=6); cap(b, C + (-.092, .066, -.066), .052, .027, (-88, 30), seed=7); cap(b, C + (.056, .062, .066), .066, .036, (18, -12), seed=9)
    RD = ('#8a8a42', '#4a4c20'); P = smooth_path([C + (.060, .050, .010), C + (.074, .150, .024), C + (.110, .222, .012), C + (.165, .236, -.030), C + (.204, .200, -.070), C + (.212, .176, -.082)], 8); w = np.interp(np.linspace(0, 1, len(P)), [0, 1], [.0088, .0046]); b.add(tube(P, w, 10), 'straw', *RD, shine=.25); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; b.paint(add([tube([P[i] - d[i] * .0014, P[i] + d[i] * .0014], w[i] * 1.16, 12) for i in (6, 13, 20, 27, 34)]), '#4a441e', ink=0)
    P2 = smooth_path([C + (.020, .050, .050), C + (.012, .160, .066), C + (-.004, .230, .076)], 8); b.add(tube(P2, .0066, 10), 'straw', *RD, shine=.25); b.add(lathe([(.0050, 0), (.0135, .008), (.0145, .030), (.0130, .054), (.0040, .064), (.0022, .084), (.0001, .086)], 16, wear=.0006, seed=3).rot('z', 5).move(*P2[-1]), 'fur', '#6a3e22', '#341c0e', shine=.1)
    def leaf(p, dr, L, w_, dy): dr = A(dr) / np.linalg.norm(dr); si = np.cross(dr, (0, 1, 0)); b.add(thick(grid(lambda u, v: tuple(A(p)[k] + dr[k] * u * L + (0, 1, 0)[k] * (dy * np.sin(u * 2.4) - .5 * dy * u ** 2 + .1 * w_ * np.abs(v - .5)) + si[k] * (v - .5) * w_ * np.sin(np.clip(u * 1.02 + .06, 0, 1) ** .7 * np.pi) for k in range(3)), 18, 5), .0014), 'hide', '#6e8a3a', '#3a4c1c', shine=.3)
    leaf(P[14], (.3, 0, .7), .100, .020, .030); leaf(P[7], (-.6, 0, -.5), .110, .022, .036); leaf(P2[8], (-.8, 0, .4), .100, .020, .032); leaf(P[22], (.6, 0, .4), .070, .016, .016)
    b.cord(tube([P[-1], P[-1] - (0, .018, 0)], .0022, 6), ('#a08a5a', '#5e4c2c')); k0 = len(b.parts); lantern(b); laid(b, k0, lambda m_: m_.scale(1.25).move(0, -.137, 0).rot('x', 34).rot('y', 24).move(*(P[-1] - (0, .018, 0)))); b.lights.append((tuple(P[-1] - (0, .09, .05)), '#ffb050', .55))
    b.add(add([curl([C + (x, .030, z), C + (x * 1.12, .012, z * 1.25), C + (x * 1.3 + dx, .003, z * 1.5)], .0030, .0008, 6) for x, z, dx in ((.110, -.080, .02), (.060, -.100, -.01), (.150, -.040, .03), (.120, .090, .02), (.060, .104, -.02))]), 'straw', '#a0865a', '#5e4a2c', ink=.6)      # its white roots


@model('rx_owner', turn=0, size=1.10)
def _(b):
    """the Owner: his broad black hat with the red band, stove in, its brim still burning where he hung over it; the silver chain of office with the hammer and pick; his brass-bound lamp, lit"""
    C = A((.020, 0, .030)); prof = [(.0001, .108), (.040, .109), (.070, .107), (.086, .098), (.092, .080), (.096, .050), (.100, .026), (.105, .015), (.116, .0105), (.138, .0110), (.164, .0165), (.180, .0230)]; rr = np.interp(np.linspace(0, 1, 70), np.linspace(0, 1, len(prof)), [p[0] for p in prof]); yy = np.interp(np.linspace(0, 1, 70), np.linspace(0, 1, len(prof)), [p[1] for p in prof]); yy = np.convolve(np.pad(yy, 2, 'edge'), [.1, .2, .4, .2, .1], 'valid')
    def shape(V):
        x, y, z = V.T.copy(); r = np.hypot(x, z); k = np.clip((.100 - r) / .02, 0, 1) * np.clip((y - .05) / .05, 0, 1); y = y - k * .036 * np.exp(-(z / .024) ** 2) * np.clip(1.15 - .4 * (x / .09) ** 2, 0, 1) - k * .012 * np.clip(x / .09, 0, 1)      # the crease along the crown
        pin = np.exp(-(((x + .070) / .036) ** 2)) * np.clip((y - .04) / .05, 0, 1) * (r < .102); z = z * (1 - .24 * pin); br = np.clip((r - .105) / .080, 0, 1); a = np.arctan2(z, x); y = y + br ** 1.6 * (.026 * np.abs(np.sin(a)) ** 3 + .010 * np.sin(a * 3 + 1) - .008 * np.cos(a)); x = x * 1.10; P = np.stack([x, y, z], 1)
        for c, R in (((.074, .138, -.082), .082), ((-.020, .150, -.086), .046), ((.112, .150, .040), .050)):              # stove in: something round has hit it
            d = P - c; l = np.maximum(np.linalg.norm(d, axis=1), 1e-6); P = np.where((l < R)[:, None], A(c) + d / l[:, None] * (R - (R - l)[:, None] * .12), P)
        return P + .0016 * noise(P * 30, 5)[:, None]
    m = grid(lambda u, v: (rr[(u * 69).round().astype(int)] * np.cos(v * TAU), yy[(u * 69).round().astype(int)], rr[(u * 69).round().astype(int)] * np.sin(v * TAU)), 70, 140); V0 = m.V.copy(); m.V = shape(m.V); m.T = np.stack([np.arctan2(V0[:, 2], V0[:, 0]) * .10, np.hypot(V0[:, 0], V0[:, 2]), V0[:, 1]], 1); m.F = m.F[:, ::-1] if np.cross(m.V[m.F[5000, 1]] - m.V[m.F[5000, 0]], m.V[m.F[5000, 2]] - m.V[m.F[5000, 0]]) @ (m.V[m.F[5000, 0]] - (0, -.2, 0)) < 0 else m.F; m = thick(m, .0055); k0 = len(b.parts)
    bite = lambda v: np.minimum(np.hypot(v[:, 0] + .190, (v[:, 2] - .050) * .9) - .062, np.hypot(v[:, 0] - .075, v[:, 2] + .190) - .036) + .010 * noise(v * 44, 3) + .005 * noise(v * 130, 4); _x, m = split(m, bite); emb, m = split(m, lambda v: bite(v) - .0052); ch, m = split(m, lambda v: bite(v) - .022 - .008 * noise(v * 60, 6)); b.glow(emb, '#ff8a2a', 1.3, ink=.4); b.add(ch, 'stone', '#1c1716', '#0c0a0a', (0, .5, 0), shine=.1, ink=.3); FE = ('#4c4850', '#38343c'); b.add(m, 'cloth', *FE, (0, 2600, 0, .06), shine=.20, gloss=9)
    # the band follows the crown, dents and all
    def ring(y0, y1, off, a0, a1, n=120): return grid(lambda u, v: ((np.interp(y0 + (y1 - y0) * v, [.026, .050, .080], [.100, .096, .092]) + off) * np.cos(a0 + (a1 - a0) * u), y0 + (y1 - y0) * v, (np.interp(y0 + (y1 - y0) * v, [.026, .050, .080], [.100, .096, .092]) + off) * np.sin(a0 + (a1 - a0) * u)), n, 6)
    def skin(m_): V = m_.V.copy(); m_.V = shape(V); m_.T = np.stack([np.arctan2(V[:, 2], V[:, 0]) * .1, V[:, 1], 0 * V[:, 0]], 1); return m_
    rb = skin(ring(.019, .046, .0030, 0, TAU)); rb.F = rb.F if (np.cross(rb.V[rb.F[0, 1]] - rb.V[rb.F[0, 0]], rb.V[rb.F[0, 2]] - rb.V[rb.F[0, 0]]) @ (rb.V[rb.F[0, 0]] * (1, 0, 1))) > 0 else rb.F[:, ::-1]; b.cloth(thick(rb, .0030), ('#a8342c', '#5a1814'), 500, .15, shine=.25)
    a = np.radians(250); bk = add([tube([(-.015, -.0155, 0), (.015, -.0155, 0), (.015, .0155, 0), (-.015, .0155, 0)], .0030, 8, closed=True), tube([(0, -.0150, .001), (0, .0150, .001)], .0022, 7)]); n_ = A((np.cos(a), 0, np.sin(a))); bk.place(A((np.cos(a) * .1085 * 1.10, .034, np.sin(a) * .1085)), np.cross((0, 1, 0), n_), (0, 1, 0), n_); b.steel(bk, 0, ('#d4d8e0', '#80848e'))
    laid(b, k0, lambda m_: m_.rot('x', 17).rot('z', -5).rot('y', 10)); lo = min(p[0].V[:, 1].min() for p in b.parts[k0:]); laid(b, k0, lambda m_: m_.move(C[0], -lo, C[2])); b.lights.append(((C[0] - .20, .06, C[2] + .04), '#ff8a30', .35))
    for x, z, r, s in ((-.045, -.070, .034, 3), (.060, -.084, .040, 4), (.128, -.050, .030, 5)): b.add(lump((x, 0, z), r, s), 'stone', *(('#a08a34', '#5c4a14') if s == 4 else ('#4a4644', '#262322')), (0, .4, 0), shine=.4)
    sulphur(b, (.112, .010, -.128), 7, .040, .0085, 3); sulphur(b, (.215, .008, .150), 6, .036, .0075, 6); sulphur(b, (-.130, .006, .190), 5, .030, .0065, 8)
    # the chain of office: links, great silver beads, the miners' medal
    SI = ('#c4cad4', '#70757f'); K = smooth_path([(-.090, .012, -.120), (-.150, .010, -.150), (-.214, .010, -.120), (-.270, .010, -.150), (-.262, .010, -.215), (-.196, .010, -.236), (-.130, .010, -.216)], 8); b.steel(links([tuple(p) for p in K], .0105, .0026), 0, SI, ink=.8); K2 = smooth_path([(-.040, .010, -.232), (.020, .010, -.226), (.070, .010, -.200), (.130, .010, -.205), (.196, .010, -.180), (.236, .010, -.130), (.216, .010, -.076)], 8); b.steel(links([tuple(p) for p in K2], .0105, .0026), 0, SI, ink=.8); b.steel(add([ball(q_, q_ * .94, q_, 18).move(K_[i][0], q_ * .94, K_[i][2]) for K_, I in ((K, ((6, .0110), (16, .0150), (26, .0125), (36, .0165), (46, .0130))), (K2, ((8, .0160), (20, .0118), (32, .0145), (44, .0105)))) for i, q_ in I]), 0, ('#dfe4ec', '#7a7f8a'), shine=1.3)
    M = A((-.085, 0, -.232)); k0 = len(b.parts); b.steel(pot([(.0420, 0), (.0440, .003), (.0440, .008), (.0415, .0110), (.0385, .0095), (.0001, .0095)], .0004, 3, 44), 0, SI, shine=1.0); T = lambda m_, a_: m_.rot('y', a_).move(0, .0108, 0); DK = '#23252c'
    b.paint(add([T(box(-.026, .026, 0, .0030, -.0026, .0026, .0008), 45), T(box(.016, .030, 0, .0034, -.0100, .0100, .0010), 45), T(box(-.026, .026, 0, .0030, -.0026, .0026, .0008), 135), T(sweep(smooth_path([(.0150, .0015, -.0150), (.0235, .0015, -.007), (.0260, .0015, 0), (.0235, .0015, .007), (.0150, .0015, .0150)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([np.interp(np.linspace(0, 1, 21), [0, .5, 1], [.0006, .0040, .0006]), np.full(21, .0016)], 1), up=(0, 1, 0)), 135)]), DK, ink=0, shine=.2); b.steel(add([ringy((0, .006, .050), .0070, .0022, 'y', 16)]), 0, SI); laid(b, k0, lambda m_: m_.rot('x', -10).rot('y', 8).move(M[0], .012, M[2])); laid(b, k0, low); b.steel(low(ball(.011, .009, .011, 12).move(-.085, .009, -.170)), 0, SI)
    # the lamp, on its feet beside him as he set it down
    k0 = len(b.parts); b.glow(rbox(.052, .082, .052, .003).move(0, .056, 0), '#e8801e', .95, ink=0); b.flame((0, .018, -.0275), .066, .95, 4, wick=False, cols=('#ff9a30', '#ffc860', '#fff0b8')); BR = ('#c49640', '#6e4c1c'); b.brass(add([rbox(.084, .010, .084, .003).move(0, .005, 0), rbox(.072, .008, .072, .002).move(0, .013, 0), rbox(.080, .008, .080, .003).move(0, .102, 0), lathe([(.050, .106), (.022, .124), (.018, .132), (.0001, .136)], 4, crease=.9).rot('y', 45), ringy((0, .150, 0), .0150, .0030, 'z', 20)] + [box(x - .004, x + .004, .012, .100, z - .004, z + .004, .0015) for x in (-.032, .032) for z in (-.032, .032)]), 0, BR); b.brass(add([box(-.0012, .0012, .016, .100, z - .0012, z + .0012, .0004) for z in (-.031, .031)] + [box(x - .0012, x + .0012, .016, .100, -.0012, .0012, .0004) for x in (-.031, .031)]), 0, BR, ink=.6); laid(b, k0, lambda m_: m_.rot('y', -24).move(.285, 0, .050)); b.lights.append(((.285, .08, -.04), '#ffa040', .7)); L_ = b.lights[-2]
    b.lights = [l for l in b.lights if not (l[1] == '#ffc860')]


@model('rx_powder_mill', turn=0, size=1.12)
def _(b):
    """the Powder Mill: a wedge broken out of the great black millstone, brimstone in its grooves, the fire still in its cracks, the iron tyre torn from its rim; the blind horse's burst collar with its brass hame lies on it"""
    a0, a1, R0, H = np.radians(28), np.radians(112), .385, .088; ap = A((-.010, 0, -.170)); q = rng(3); rim = [(np.cos(a) * R0, np.sin(a) * R0) for a in np.linspace(a0, a1, 40)]; jag = lambda a, r, s, k: (np.cos(a + s * .10 * np.sin(k * 2.3) / (1 + 3 * r)) * r, np.sin(a + s * .10 * np.sin(k * 2.3) / (1 + 3 * r)) * r)
    e1 = [jag(a1, r, 1, k) for k, r in enumerate(np.linspace(R0 * .93, .150, 6))]; e0 = [jag(a0, r, 1, k + 3) for k, r in enumerate(np.linspace(.130, R0 * .93, 7))]; hub = [(-.108, .096), (-.092, .050), (-.112, .014), (-.088, -.036), (-.094, -.066), (-.044, -.078), (-.014, -.102), (.026, -.084), (.062, -.092), (.084, -.050), (.114, -.026), (.102, .014), (.124, .040)]; HQ = .040
    st = slab(sg.Polygon(rim + e1 + hub + e0, [[(-HQ, -HQ), (HQ, -HQ), (HQ, HQ), (-HQ, HQ)]]).buffer(0), H, 0, .0016, .0062, 4, .0040)
    def groove(v):                        # the dressing: long furrows from the eye outward, short ones slanting between them; >0 inside one
        a, r = np.arctan2(v[:, 2], v[:, 0]), np.hypot(v[:, 0], v[:, 2]); o = np.full(len(v), -1.)
        for c, r0, w in ((36, .085, .0092), (52, .13, .0080), (66, .085, .0094), (81, .13, .0080), (97, .10, .0092), (44, .22, .0066), (59, .22, .0066), (74, .22, .0066), (89, .22, .0066), (104, .23, .0066), (40, .30, .0050), (48, .30, .0050), (70, .30, .0050), (85, .30, .0050), (-40, .066, .0060), (150, .070, .0060), (-100, .064, .0060), (-150, .070, .0060)): d = np.abs((a - np.radians(c) + np.pi) % TAU - np.pi - .16 * (r - .2)) * r; o = np.maximum(o, np.minimum(1 - d / (w * np.clip((r - r0) / .05, 0, 1) * np.clip((R0 - .016 - r) / .03, .0, 1) + 1e-5), 1))
        return o
    st = sub(st, 1); gr = np.clip(groove(st.V), 0, 1); st.V[:, 1] -= np.where(st.V[:, 1] > H * .7, gr * .0085, 0); st.T = st.V.copy()
    top = lambda v: v[:, 1] > H * .6; su, bl = split(st, lambda v: np.where(top(v), .42 - np.clip(groove(v), -1, 1) - .42 * noise(v * 34, 5), 1.0)); b.add(su, 'stone', '#b89a34', '#5c4812', (0, .4, 0), shine=.3, ink=.4) if su is not None else None
    CR = [A([(np.cos(np.radians(c)) * r_, 0, np.sin(np.radians(c)) * r_) for r_, c in zip(np.linspace(r0, r1, len(cs)), cs)]) for r0, r1, cs in ((.056, .36, (78, 70, 76, 67, 73, 69, 75, 71)), (.056, .31, (40, 50, 43, 49, 41, 46)), (.056, .28, (108, 96, 101, 93, 99)), (.19, .27, (71, 79, 81)), (.17, .24, (45, 53, 55)), (.23, .30, (69, 62, 60)), (.30, .345, (70, 76, 78)))]
    def seg_(v, j): P = CR[j]; o = np.full(len(v), 9.); u_ = np.zeros(len(v)); n_ = len(P) - 1; [(lambda d, t: (u_.__setitem__(d < o, ((k + t) / n_)[d < o]), o.__setitem__(d < o, d[d < o])))(*(lambda ab, t: (np.hypot(v[:, 0] - P[k, 0] - t * ab[0], v[:, 2] - P[k, 2] - t * ab[2]), t))(P[k + 1] - P[k], np.clip(((v[:, 0] - P[k, 0]) * (P[k + 1] - P[k])[0] + (v[:, 2] - P[k, 2]) * (P[k + 1] - P[k])[2]) / ((P[k + 1] - P[k]) @ (P[k + 1] - P[k])), 0, 1))) for k in range(n_)]; return o, u_
    ck = lambda v: np.min([(lambda d, u: d - (.0046 if j < 3 else .0028) * (1 - .8 * u))(*seg_(v, j)) for j in range(len(CR))], 0) + .0010 * noise(v * 90, 4); heat = lambda v: np.hypot(v[:, 0] - .050, v[:, 2] - .130) / .115 + .20 * noise(v * 30, 6)      # it burns yet at one place, elsewhere it dies
    bl = sub(bl, 1); hot, bl = split(bl, ck); h1, h2 = split(hot, lambda v: heat(v) - .62); h2, h3 = split(h2, lambda v: heat(v) - 1.35); h3, h4 = split(h3, lambda v: heat(v) - 2.1); [b.glow(m, c, p, ink=.25) for m, c, p in ((h1, '#ffc65a', 1.5), (h2, '#f07a1e', 1.05), (h3, '#9c3410', .75)) if m is not None and len(m.F)]; b.add(h4, 'stone', '#3a1810', '#1a0c0a', (0, .4, 0), shine=.1, ink=.2) if h4 is not None else None; b.add(bl, 'stone', '#4a464a', '#242126', (0, .8, 0), shine=.25)
    # the tyre: it holds on at one side and has sprung away at the other
    t = np.linspace(a0 - .24, a1 + .03, 60); r = R0 + .009 + .060 * np.clip((a0 + .16 - t) / .40, 0, 1) ** 1.5; TY = np.stack([np.cos(t) * r, 0 * t + H * .5, np.sin(t) * r], 1); ty = sweep(TY, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([0 * t + .0065, 0 * t + H * .56], 1), up=(0, 1, 0), crease=.9); rusty(b, sub(ty, 1), ('#6e727e', '#8a4a30'), .05, 5); out = np.stack([np.cos(t), 0 * t, np.sin(t)], 1); b.steel(rivets(np.concatenate([TY[4::7] + out[4::7] * .0060 + (0, dy, 0) for dy in (-.030, .030)]), .0062, np.concatenate([out[4::7]] * 2)), 0, ('#8e92a0', '#4a4a54')); b.steel(rivets([(np.cos(a) * (R0 + .008), H * 1.055, np.sin(a) * (R0 + .008)) for a in np.linspace(a0 + .1, a1 - .05, 7)], .0040), 0, ('#8e92a0', '#4a4a54'))
    # the eye: a square hole in the stone, its iron frame let in, the charred stump of the axle still in it
    b.iron(add([box(-.056, .056, .010, H + .004, z0, z0 + .017, .002, (6, 4, 1), .0008, 3) for z0 in (-.056, .039)] + [box(x0, x0 + .017, .010, H + .004, -.056, .056, .002, (1, 4, 6), .0008, 4) for x0 in (-.056, .039)]), 0, ('#5a5d68', '#5a3a2c'), .4); b.steel(rivets([(x, H + .0036, z) for x in (-.0475, 0, .0475) for z in (-.0475, .0475)] + [(x, H + .0036, 0) for x in (-.0475, .0475)], .0046), 0, ('#9ea2ae', '#4a4a54'))
    ax_ = rbox(.066, .100, .066, .006, (4, 5, 4), .0020, 5, 24, crease=.85).move(.001, .050, .001); ax_.T = np.stack([ax_.V[:, 1], ax_.V[:, 0], ax_.V[:, 2]], 1); b.wood(ax_, ('#4a3626', '#221812'), 2.4, .3); b.wood(add([sweep([(x, .092, z), (x + dx, .092 + l * .6, z), (x + dx * 1.6, .092 + l, z + dx)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [[.010, .010], [.007, .007], [.001, .001]], crease=.9) for x, z, dx, l in ((-.022, -.020, .002, .030), (.000, -.022, -.003, .044), (.022, -.018, .004, .026), (-.020, .004, .003, .040), (.004, .002, -.002, .052), (.022, .006, .003, .034), (-.018, .022, .002, .028), (.006, .022, .004, .038), (.022, .024, -.003, .024))]), ('#5a4230', '#241a14'), 2.4, .3)
    laid(b, 0, lambda m: m.rot('x', -5).move(ap[0] + .020, 0, ap[2] + .050)); lo = min(p[0].V[:, 1].min() for p in b.parts); laid(b, 0, lambda m: m.move(.030, -lo, 0)); b.lights.append(((.05, .16, .02), '#ff8a30', .45)); b.add(add([lump((x, 0, z), r, s) for x, z, r, s in ((.040, .205, .026, 3), (.120, .150, .022, 5))]), 'stone', '#3a3638', '#1c1a1c', (0, .6, 0))
    sulphur(b, ap + (.140, .100, .300), 6, .036, .0070, 4); sulphur(b, ap + (.262, .096, .200), 6, .034, .0068, 6); sulphur(b, ap + (.175, .010, .020), 6, .036, .0075, 9)
    # the collar: a stuffed ring of leather, narrower above, burst at one side with the straw coming out
    k0 = len(b.parts); tt = np.linspace(0, TAU, 65)[:-1]; CO = np.stack([np.sin(tt) * .084 * (1 + .42 * np.cos(tt)) * (1 - .30 * np.exp(-((tt - np.pi) / .5) ** 2)), 0 * tt, -np.cos(tt) * .124 + .034 * np.exp(-((tt - np.pi) / .42) ** 2)], 1); wd = .035 + .010 * np.cos(tt); fc = lambda p: (lambda q_: (lambda d: d.min(1) - .0)(np.linalg.norm(q_[:, None] - CO[None], axis=2) - wd[None]))(p.reshape(-1, 3)).reshape(p.shape[:-1]) + .0022 * noise(p * 40, 3); cm = body(fc, (-.170, -.056, -.190), (.170, .056, .206), .0056); hole = lambda v: np.hypot((v[:, 0] + .100 + .25 * (v[:, 2] + .02)) / .032, (v[:, 2] + .010) / .082) - 1 + .34 * noise(v * 46, 4) + 2.0 * (v[:, 1] < -.004); st_, le = split(cm, hole); b.leather(le, ('#7e4a2a', '#40220f'), shine=.4, gloss=12); b.add(st_, 'straw', '#c2a860', '#6e5a2a', shine=.08)
    S_ = []; q = rng(9)
    for k in range(90): d = A((-.8 + q.normal() * .5, .7 + q.normal() * .3, q.normal() * .7)); d /= np.linalg.norm(d); p = A((-.098 + q.normal() * .012, .020, -.012 + q.normal() * .036)); L = q.uniform(.036, .090); S_.append(tube([p, p + d * L * .6, p + d * L + (0, -.012, 0)], [.0030, .0026, .0010], 5))
    b.add(add(S_[::2]), 'straw', '#dcc474', '#806830', shine=.08, ink=.5); b.add(add(S_[1::2]), 'straw', '#a88c48', '#5a4822', shine=.08, ink=.5)
    b.paint(add([tube([CO[i] * (1 + s * wd[i] * .55 / np.linalg.norm(CO[i])) + (0, wd[i] * .86, 0), CO[(i + 1) % 64] * (1 + s * wd[i] * .55 / np.linalg.norm(CO[i])) + (0, wd[i] * .86, 0)], .0016, 5) for s in (-1, 1) for i in range(0, 64, 2) if not 42 < i < 56]), '#d8b070', ink=0)      # its stitches
    for s in (1, -1): HP = smooth_path([(s * .034, .040, -.150), (s * .084, .044, -.086), (s * .098, .044, .000), (s * .074, .040, .076), (s * .040, .040, .128), (s * .040, .042, .200)], 7); hm = sweep(HP, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([np.full(len(HP), .0105), np.full(len(HP), .0095)], 1), up=(0, 1, 0), crease=.9); hm.T = np.stack([HP[np.repeat(np.arange(len(HP)), 4)][:, 2], hm.V[:len(HP) * 4, 0], hm.V[:len(HP) * 4, 1]], 1) if len(hm.V) == len(HP) * 4 else hm.V.copy(); b.wood(hm, ('#6e4c30', '#3a2616'), 2.2, .4); b.brass(ball(.0165, n=16).move(*(HP[-1] + (0, .002, .008))), 0, ('#e0b050', '#80581e'), shine=1.2); b.iron(ringy(tuple(HP[14] + (s * .010, .010, 0)), .0120, .0030, 'y', 16), 0, ('#8a8e9a', '#5a3a2c'))
    b.leather(add([sweep(smooth_path([(-.060, .046, .140), (0, .050, .146), (.060, .046, .140)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(11, .0090, .0024), up=(0, 1, 0))]), ('#4e3020', '#2a180e')); laid(b, k0, lambda m: m.scale(.66).rot('x', 8).rot('z', -16).rot('y', 34).move(-.232, .050, -.062)); laid(b, k0, low)
    K = smooth_path([(-.166, .066, -.062), (-.150, .030, -.130), (-.190, .010, -.196), (-.110, .010, -.236), (-.010, .010, -.226), (.070, .010, -.250), (.150, .010, -.222)], 8); b.iron(links([tuple(p) for p in K], .0135, .0034), 0, ('#7a7e8a', '#5a3a2c'), .5)
    b.grains([(.170, 0, -.120), (.220, 0, -.090), (.250, 0, -.040)], (.020, .026, .012), .010, ('#d0b040', '#86681c'), 40, .0034, 5, 'stone', .4)


@model('rx_barrow_king', turn=0, size=1.02)
def _(b):
    """the Barrow King: his iron crown, rust-red, eight long spikes and silver studs, sprung open at the back; it has rolled off his head onto the long sword, which broke with him; rime and grave mould on both"""
    RU = ('#90523f', '#6a3628'); k0 = len(b.parts); a0, a1 = np.radians(196), np.radians(196 + 336); Rr = lambda a: .132 + .020 * np.clip(np.abs((a - (a0 + a1) / 2) / (a1 - a0) * 2) - .55, 0, 1) ** 1.3 * 2.0 * np.sign(a - (a0 + a1) / 2) * .8 + .0; el = lambda a, r, y: np.stack(np.broadcast_arrays(np.cos(a) * r * 1.04, y, np.sin(a) * r * .97), -1)
    n = 130; U = np.linspace(a0, a1, n); V = [[el(a, Rr(a) + dr, y)[()] for dr, y in ((0, 0), (.0062, .001), (.0070, .024), (.0062, .046), (0, .047), (-.0010, .024))] for a in U]; V = np.array(V); F = [t for i in range(n - 1) for j in range(6) for t in ((i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6), (i * 6 + j, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j))] + [(0, j, j + 1) for j in range(1, 5)] + [((n - 1) * 6, (n - 1) * 6 + j + 1, (n - 1) * 6 + j) for j in range(1, 5)]
    bd = Mesh(V.reshape(-1, 3), F, crease=.85).one(); c0 = bd.V[bd.F[0]].mean(0); nn = np.cross(bd.V[bd.F[600, 1]] - bd.V[bd.F[600, 0]], bd.V[bd.F[600, 2]] - bd.V[bd.F[600, 0]]); vol = np.sum(np.cross(bd.V[bd.F[:, 0]], bd.V[bd.F[:, 1]]) * bd.V[bd.F[:, 2]]); bd.F = bd.F if vol > 0 else bd.F[:, ::-1]; bd = sub(bd, 1); roughen(bd, .0012, 60, 3); rusty(b, bd, RU, .1, 5, ham=9, fr=20)
    TU = lambda y, dr, r_: tube(np.array([el(a, Rr(a) + dr, y) for a in U]), r_, 7); b.iron(add([TU(.004, .0070, .0044), TU(.044, .0066, .0040)]), 0, ('#a0604a', '#54281e'), .4)
    SP = []; q = rng(8); hs = [.112, .098, .118, .104, .034, .108, .100, .114, .096]
    for k, h in enumerate(hs):
        a = a0 + (k + .5) / len(hs) * (a1 - a0); r = Rr(a) + .0028; o = el(a, r, .040); out = A((np.cos(a), 0, np.sin(a))); si = A((-np.sin(a), 0, np.cos(a))); w = .0215; tl = np.linspace(0, 1, 12); bend = {2: .020, 6: -.024}.get(k, .004); P = o + (0, 1, 0) * (tl * h)[:, None] + out * (.030 * tl ** 1.3)[:, None] + si * (bend * tl ** 2)[:, None]; ww = w * (1 - tl) ** .9 + .0008
        if h < .05: ww = w * (1 - .25 * tl); 
        VV = np.concatenate([[p - si * x, p + out * (.0058 * min(1, x / w * 1.6)), p + si * x, p - out * (.0034 * min(1, x / w * 1.6))] for p, x in zip(P, ww)]); FF = [t for i in range(11) for j in range(4) for t in ((i * 4 + j, (i + 1) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4), (i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + (j + 1) % 4))] + [(44, 45, 46), (44, 46, 47)]; m = Mesh(VV, FF, crease=.93); vol = np.sum(np.cross(m.V[m.F[:, 0]] - o, m.V[m.F[:, 1]] - o) * (m.V[m.F[:, 2]] - o)); m.F = m.F if vol > 0 else m.F[:, ::-1]; m = sub(m, 1); roughen(m, .0010, 70, k); SP.append(m)
    rusty(b, add(SP), RU, .12, 7, ham=8, fr=22)
    SI = ('#c8ced8', '#6a707c'); st, us = [], []
    for k in range(9): a = a0 + (k + 1.0) / 9 * (a1 - a0) - (.08 if k == 8 else 0); r = Rr(a) + .0072; st.append(el(a, r, .0245)); us.append((np.cos(a), 0, np.sin(a)))
    b.steel(rivets([p for i, p in enumerate(st) if i != 3], .0150, [u for i, u in enumerate(us) if i != 3]), 0, SI, shine=1.2); sm = [(el(a, Rr(a) + .0070, y), (np.cos(a), 0, np.sin(a))) for k in range(9) for a in (a0 + (k + .36) / 9 * (a1 - a0), a0 + (k + .64) / 9 * (a1 - a0)) for y in (.0245,)]; b.steel(rivets([p for p, _ in sm], .0044, [u for _, u in sm]), 0, SI, ink=.7)
    fr_ = Mesh(np.array([el(a, Rr(a) + .0040, .0475) for a in np.radians(np.linspace(20, 205, 60))]), np.zeros((0, 3), int)); LA = lambda m: m.scale(1.20).rot('x', 30).rot('y', 60); laid(b, k0, LA); lo = min(p[0].V[:, 1].min() for p in b.parts[k0:]); PUT = (.060, -lo, .020); laid(b, k0, lambda m: m.move(*PUT)); X = LA(fr_).move(*PUT).V; hoar(b, [X[2:17], X[21:34], X[40:57]], .0075, 4)
    # the sword: point end and hilt end, a hand's breadth apart
    y = .016; ST = ('#7e828e', '#7c4a34')
    def bl(pts, an, at): m = slab(sg.Polygon(pts).buffer(0), .0150, 0, .0004, .0070, 3, .0010); w = np.abs(m.V[:, 2]) / .024; m.V[:, 1] = .0075 + (m.V[:, 1] - .0075) * np.clip(1.12 - w * .95, .10, 1) * np.where(w < .24, .72, 1); m = sub(m, 1); roughen(m, .0005, 80, 3); m.V[:, 1] -= m.V[:, 1].min(); rusty(b, m.rot('y', an).move(*at), ST, .0, 6, fr=14)
    k7 = len(b.parts); AN = -37; bl([(-.205, -.024), (.175, -.0215), (.188, -.012), (.176, -.004), (.194, .006), (.180, .0215), (-.205, .024)], 0, (0, .001, 0)); k8 = len(b.parts); bl([(-.030, .0215), (-.018, .010), (-.034, .002), (-.020, -.008), (-.036, -.0215), (.080, -.0190), (.142, -.0110), (.176, 0), (.142, .0110), (.080, .0190)], -24, (.235, .001, -.175)); k9 = len(b.parts)
    k0 = len(b.parts); b.iron(low(add([rbox(.020, .022, .108, .005, (2, 2, 8), .0010, 3, crease=.85).move(-.214, .012, 0)])), .1, ('#6a6e7a', '#6a3d2c'), .5); b.leather(low(add([rod(-.292, -.222, .0120, .0125, .013), wrap(-.290, -.226, .0125, .0036, 9, .013)])), ('#5a3c2a', '#2e1c12')); b.iron(low(lathe([(.0001, -.012), (.018, -.009), (.024, 0), (.018, .009), (.0001, .012)], 20).rot('z', 90).rot('y', 90).rot('x', 90).move(-.306, .016, 0)), .1, ('#6a6e7a', '#6a3d2c'), .5); laid(b, k0, lambda m: m.move(0, .001, 0))
    on = lambda x, dz: (x, .0170, dz); hoar(b, [A([on(x, .010 + .004 * np.sin(x * 60)) for x in np.linspace(*r_, 9)]) for r_ in ((-.198, -.120), (-.090, -.030))], .0085, 7)
    MO = ('#94a884', '#56684e'); moss(b, [on(-.110, -.006), on(-.096, -.012), on(-.084, -.002)], .012, 4, MO); SW = lambda m: m.rot('z', 8.6).rot('y', AN).move(.060 - .075 * np.cos(np.radians(37)), .046, .020 - .075 * np.sin(np.radians(37)))      # hilt on the floor, under the lifted rim, through the ring, out over the far rim between two spikes
    [SW(m) for m, *_ in b.parts[k7:k8] + b.parts[k9:]]; lo = min(m.V[:, 1].min() for m, *_ in b.parts[k9:]); [m.move(0, -lo, 0) for m, *_ in b.parts[k7:k8] + b.parts[k9:]]
    LQ = LA(Mesh(np.array([el(a, Rr(a) + .0080, y) for a, y in ((-1.62, .010), (-1.54, .020), (-1.46, .008), (-1.40, .018))]), np.zeros((0, 3), int))).move(*PUT).V; moss(b, LQ, .014, 6, MO)


def glassice(b, m, c='#cfe8f6', body=.62, **k): b.glass(m, c, body, **{'own': .10, 'ink': .9, 'shine': 1.6, **k})
def ices(b, L, c=('#e6f3fc', '#7ea6c6')):
    """icicles: (from, which way, how long, how thick)"""
    b.add(low(add([icicle(p, d, l, r, j) for j, (p, d, l, r) in enumerate(L)])), 'sheet', *c, (0, 0, 0, .1), shine=1.2, gloss=20)


@model('rx_rat_king', turn=0, size=1.04)
def _(b):
    """the Rat King: the knot the barrow rats froze into, their tails and nothing else, each torn off with a tuft of its own fur; rime on it, a gnawed thigh bone and a grave goblet still caught in it"""
    q = rng(11); T_ = [[], [], []]; ROOT = []; RT = {2: (22, .235), 9: (118, .215), 16: (205, .250), 24: (292, .225)}; N = 34
    for k in range(N):
        out = RT.get(k); a = np.radians(out[0]) if out else TAU * k / N * 1.0 + q.normal() * .25; wnd = q.choice([-1, 1]) * q.uniform(3.2, 6.6); P = []
        if out: s = q.choice([-1, 1]); P = [(np.cos(a) * out[1], .012, np.sin(a) * out[1] * .92), (np.cos(a + .16 * s) * out[1] * .80, .022, np.sin(a + .16 * s) * out[1] * .76)]
        n = 13; r1 = q.uniform(.080, .118); r2 = q.uniform(.012, .070); tl_ = q.uniform(-.5, .5)
        for i in range(n): u = i / (n - 1); aa = a + wnd * u; rr = r1 + (r2 - r1) * u; P.append((np.cos(aa) * rr, .030 + .074 * (1 - (rr / .130) ** 2) + .017 * np.sin(u * 17 + k * 2.4) + tl_ * .02 * np.sin(aa), np.sin(aa) * rr * .94))
        aa = a + wnd + np.sign(wnd) * .8; e = q.uniform(.16, .275); w1, w2 = q.normal() * .35, q.normal() * .5; P += [(np.cos(aa) * e * .52, .078 + .012 * (k % 4), np.sin(aa) * e * .50), (np.cos(aa + w1 * .5) * e * .78, .036, np.sin(aa + w1 * .5) * e * .72), (np.cos(aa + w1) * e, .010, np.sin(aa + w1) * e * .92), (np.cos(aa + w1 + w2 * .5) * e * 1.10, .005, np.sin(aa + w1 + w2 * .5) * e * 1.02), (np.cos(aa + w1 + w2) * e * 1.14, .004, np.sin(aa + w1 + w2) * e * 1.06)]
        P = smooth_path(P, 12); t = np.linspace(0, 1, len(P)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); w = np.interp(t, [0, .12, .45, .75, 1], [.0118, .0108, .0082, .0048, .0010]) * q.uniform(.88, 1.12); st = max(int(L[-1] / .0030), 40); g = np.linspace(0, L[-1], st); P = np.stack([np.interp(g, L, P[:, i]) for i in range(3)], 1); w = np.interp(g, L, w); w = w * (1 + .085 * (np.arange(st) % 3 == 0) - .040 * (np.arange(st) % 3 == 1)); P[:, 1] = np.maximum(P[:, 1], w * .95); m = tube(P, w, 9); m.crease = .55; T_[k % 3].append(m); ROOT.append((P[0], P[0] - P[8], k)) if out else None
    for m, c in zip(T_, (('#b88278', '#5c3230'), ('#a06a64', '#4c2826'), ('#a88c86', '#544240'))): b.add(low(add(m)), 'hide', *c, shine=.45, gloss=14)
    b.add(low(body(lambda p: s_ell(p, (0, .022, 0), (.112, .068, .106)) + .006 * noise(p * 40, 3), (-.13, -.002, -.13), (.13, .105, .13), .0060)), 'hide', '#5c3634', '#2c1816', shine=.2, ink=.4)      # what lies under and between
    # where a rat tore loose: a scrap of its skin, flat on the floor, the fur still on it
    FU = [[], [], []]; SK = []; HD = []
    for p, d, k in ROOT:
        d = A((d[0], 0, d[2])) / np.linalg.norm((d[0], d[2])); si = A((-d[2], 0, d[0])); O_ = [(-.022, -.012), (-.010, -.034), (.016, -.040), (.030, -.030), (.052, -.036), (.050, -.012), (.072, .004), (.050, .016), (.054, .038), (.024, .034), (.008, .044), (-.012, .028), (-.024, .010)]; O_ = [(x * q.uniform(.8, 1.25), y * q.uniform(.8, 1.25)) for x, y in O_]; W2 = lambda m: Mesh(p * (1, 0, 1) + d * m.V[:, :1] + si * m.V[:, 2:] + A((0, 1, 0)) * m.V[:, 1:2], m.F, m.V.copy(), crease=.5).one(); wav = lambda x, z: .004 + .010 * np.exp(-((x - .01) / .03) ** 2 - (z / .025) ** 2) + .003 * np.sin(x * 90 + k) * np.cos(z * 80)
        m = slab(sg.Polygon(tk.ragged(O_, .010, .0030, k)).buffer(0), .0050, 0, .0004, .0056, k, .0016); m.V[:, 1] += np.vectorize(lambda x, z: float(wav(x, z)))(m.V[:, 0], m.V[:, 2]) - .004; pg = sg.Polygon(O_).buffer(0); up2, raw = split(m, lambda v: .0038 - shapely.distance(pg.exterior, shapely.points(v[:, [0, 2]]))); SK += [W2(raw)] if raw is not None and len(raw.F) and False else []; b.add(low(W2(m)), 'food', '#a0524a', '#542422', (.2, 1), shine=.6, ink=.7); IN = pg.buffer(-.0055)
        for j in range(330):
            x, y = q.uniform(-.03, .09), q.uniform(-.055, .055)
            if not shapely.contains_xy(IN, x, y): continue
            l = q.uniform(.016, .030); an = q.normal() * .28 + y * 7; h0 = float(wav(x, y)) + .0050; o = p * (1, 0, 1) + d * x + si * y + (0, h0, 0); e = d * np.cos(an) + si * np.sin(an); FU[(j + k) % 3].append(tube([o, o + e * l * .5 + (0, .0050, 0), o + e * l + (0, -.0015, 0)], [.0028, .0024, .0004], 5))
    for g, c in zip(FU, (('#847662', '#3c342a'), ('#6a6258', '#302b27'), ('#747c64', '#383e30'))): b.add(low(add(g)), 'fur', *c, (0, 0, 0), shine=.10, ink=.10)
    q = rng(31); b.add(add([shard((np.cos(a) * r_, .092 - .30 * r_, np.sin(a) * r_), R_, 80 + i, (1.1, .9, 1)) for i, (a, r_, R_) in enumerate(((.4, .030, .024), (2.0, .036, .021), (3.4, .028, .026), (5.0, .040, .022), (1.2, .060, .018), (4.2, .064, .019), (2.8, .066, .016)))]), 'sheet', '#bcd8ea', '#6090b2', (0, 0, 0, .06), shine=1.0, gloss=26, ink=.8)      # the ice that holds them
    BO = ('#d6c89e', '#86754e'); k0 = len(b.parts); b.bone(body(lambda p: smin(smin(s_cap(p, (-.130, 0, 0), (.120, 0, 0), .0125, .0115), smin(s_ell(p, (.134, .002, .013), (.021, .017, .016)), s_ell(p, (.132, 0, -.015), (.019, .016, .015)), .006), .018), smin(s_ell(p, (-.142, .004, .010), (.020, .016, .016)), s_ell(p, (-.138, 0, -.016), (.016, .014, .012)), .008), .018) + .0016 * noise(p * 60, 3), (-.172, -.022, -.036), (.164, .024, .036), .0032), BO); b.paint(add([tube([(x, .0118, z), (x + .003, .0126, z + .004), (x + .005, .0112, z + .009)], [.0004, .0016, .0004], 5) for x, z in ((-.08, -.005), (-.072, -.006), (-.066, -.004), (.066, -.006), (.072, -.004))]), '#6a5836', ink=0); laid(b, k0, lambda m: m.rot('z', 13).rot('y', 34).move(.122, .078, .130))
    k0 = len(b.parts); SI = ('#a4a8ac', '#50565a'); pr_ = [(.0290, 0), (.0310, .004), (.0250, .008), (.0080, .015), (.0066, .030), (.0110, .036), (.0066, .042), (.0090, .050), (.0260, .060), (.0330, .078), (.0345, .100)]; b.steel(lathe(shell_of(pr_, .0028), 34, wear=.0008, seed=3), .05, SI); b.steel(add([ringy((0, .088, 0), .0342, .0020, n=34), ringy((0, .098, 0), .0346, .0022, n=34)]), 0, SI, ink=.6); laid(b, k0, lambda m: m.scale(1.1).rot('z', 98).rot('y', 24).move(-.128, 0, -.150)); lo = min(p[0].V[:, 1].min() for p in b.parts[k0:]); laid(b, k0, lambda m: m.move(0, -lo + .001, 0))
    top = [(np.cos(a) * .080 - .004, .108 + .004 * np.sin(a * 5), np.sin(a) * .060 + .016) for a in np.radians(np.linspace(18, 172, 18))]; hoar(b, [A(top), A([(-.034, .124, -.004), (.000, .126, .004), (.034, .124, -.006)]), A([(.112, .092, .138), (.150, .100, .112), (.186, .108, .088)])], .0084, 3); MO = ('#94a884', '#56684e'); moss(b, [(-.060, .092, -.054), (-.046, .096, -.062), (-.070, .082, -.066)], .015, 4, MO); moss(b, [(.090, .070, -.048), (.100, .060, -.060)], .013, 5, MO)


@model('rx_dead_cart', turn=0, size=1.12)
def _(b):
    """the Dead-Cart: a quarter of its great wheel, hub and spokes and iron tyre; the carter's long hook, rimed; the board on which the dead were chalked up, and a strip of grave linen caught round a spoke"""
    WO, WD = ('#7a6040', '#44321f'), ('#665036', '#38291a'); R0 = .318; HY = .058; an = [24, 53, 82, 111, 140]; q = rng(6)
    # hub: a turned barrel with two iron bands, the axle's end in it
    hb = lathe([(.0300, 0), (.0400, .004), (.0440, .022), (.0530, .044), (.0530, .074), (.0440, .094), (.0370, .116), (.0310, .120), (.0250, .119)], 30, wear=.0010, seed=3); hb.T = np.stack([hb.V[:, 1], np.arctan2(hb.V[:, 2], hb.V[:, 0]) * .05, 0 * hb.V[:, 0]], 1); b.wood(hb, WO, 2.4, .4); b.iron(add([lathe([(.0445, y0), (.0480, y0 + .001), (.0480, y0 + .011), (.0440, y0 + .012)], 30, cap=False) for y0 in (.016, .090)]), .1, ('#6a6e7a', '#6a3d2c'), .5); b.iron(add([lathe([(.0260, .100), (.0260, .132), (.0220, .139), (.0001, .140)], 8, crease=.9), box(-.040, .040, .124, .131, -.0055, .0055, .0015).rot('y', 24)]), .15, ('#7a7e8a', '#7a4630'), .5)
    for k, a in enumerate(an):
        d = A((np.cos(np.radians(a)), 0, np.sin(np.radians(a)))); y0, y1 = HY, .030; brk = k == 4; P = [A((0, HY, 0)) + d * .046, A((0, HY - .006, 0)) + d * .12, A((0, y1 + .004, 0)) + d * (.200 if brk else .262)]
        b.wood(beam(P, .0155, .0125, k + 2, 9, .0012, [(np.cos(c), np.sin(c)) for c in np.linspace(0, TAU, 13)[:-1]]), (WO, WD)[k % 2], 2.4, .4)
        if brk: snapped(b, P[-1], d, .0155, .012, WD, .040, 6, 4)
    # the rim: two felloes and a piece, a gap where they were pinned, the tyre over them
    seg = [(16, 66), (67, 117), (118, 131)]
    for i, (a0, a1) in enumerate(seg): t = np.radians(np.linspace(a0, a1, 24)); P = np.stack([np.cos(t) * .288, 0 * t + .030, np.sin(t) * .288], 1); m = sub(sweep(P, [(-1, -.85), (-.85, -1), (.85, -1), (1, -.85), (1, .85), (.85, 1), (-.85, 1), (-1, .85)], np.stack([0 * t + .0255, 0 * t + .0225], 1), up=(0, 1, 0), crease=.9), 1); roughen(m, .0012, 40, i); m.T = np.stack([np.arctan2(m.V[:, 2], m.V[:, 0]) * .288, np.hypot(m.V[:, 0], m.V[:, 2]), m.V[:, 1]], 1); b.wood(m, (WO, WD, WO)[i], 2.4, .4)
    for a, s in ((131, 1), (16, -1)): r_ = np.radians(a); d = A((-np.sin(r_), 0, np.cos(r_))) * s; snapped(b, (np.cos(r_) * .288, .030, np.sin(r_) * .288), d, .0255, .020, WO, .034, 7, 6 + s)
    b.wood(add([rod(-.026, .026, .0062, .0058, 0).rot('z', 90).move(np.cos(np.radians(a)) * .288, .030, np.sin(np.radians(a)) * .288) for a in (31, 45, 60, 74, 90, 104)]), ('#a8845a', '#604628'), 3)
    t = np.radians(np.concatenate([np.linspace(10, 124, 56), np.linspace(126, 150, 12)])); rr = R0 + .034 * np.clip((np.degrees(t) - 118) / 32, 0, 1) ** 1.4; TY = np.stack([np.cos(t) * rr, 0 * t + .030, np.sin(t) * rr], 1); rusty(b, sub(sweep(TY, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([0 * t + .0058, 0 * t + .0265], 1), up=(0, 1, 0), crease=.9), 1), ('#6e727e', '#8a4a30'), .10, 5); o_ = np.stack([np.cos(t), 0 * t, np.sin(t)], 1); b.steel(rivets(TY[6:56:8] + o_[6:56:8] * .0056, .0058, o_[6:56:8]), 0, ('#8e92a0', '#4a4a54'))
    # grave linen, wound twice round a spoke, its end trailing
    LI = ('#c9c2a8', '#7e7862'); d = A((np.cos(np.radians(53)), 0, np.sin(np.radians(53)))); si = A((-d[2], 0, d[0])); u = np.linspace(0, 1, 60); a_ = u * TAU * 2.6; W1 = A((0, .046, 0)) + d * (.130 + .055 * u)[:, None] + si * (np.cos(a_) * .0215)[:, None] + A((0, 1, 0)) * (np.sin(a_) * .0180)[:, None]; b.cloth(low(sweep(W1, [(-.10, -1), (.10, -1), (.10, 1), (-.10, 1)], np.stack([0 * u + .0150, .0140 + .005 * np.sin(u * 23) + .003 * np.sin(u * 61)], 1), up=tuple(d), crease=.3)), LI, 700, .3)
    E_ = smooth_path([W1[-1] + (0, .004, 0), (.150, .050, .090), (.168, .010, .046), (.200, .006, .000), (.186, .006, -.050), (.226, .006, -.086)], 8); n = len(E_); D = np.gradient(E_, axis=0); D[:, 1] = 0; D /= np.linalg.norm(D, axis=1)[:, None]; S_ = np.stack([-D[:, 2], 0 * D[:, 0], D[:, 0]], 1); m = grid(lambda uu, v: tuple(np.moveaxis(E_[(uu * (n - 1)).round().astype(int)] + S_[(uu * (n - 1)).round().astype(int)] * ((v - .5) * (.036 + .006 * np.sin(uu * 11)))[..., None] + np.stack([0 * uu, .0035 + .0045 * np.sin(v * 9 + uu * 7) + .004 * np.sin(uu * 19), 0 * uu], -1), -1, 0)), n, 9); b.cloth(low(thick(m, .0018), .0006), LI, 700, .35)
    laid(b, 0, lambda m: m.move(-.030, 0, -.110))
    # the hook: a pole, an iron socket, the crook curled right round
    k0 = len(b.parts); b.wood(beam([(-.170, .013, 0), (.050, .013, .003), (.300, .013, 0)], .0125, .0120, 8, 12, .0011, [(np.cos(c), np.sin(c)) for c in np.linspace(0, TAU, 13)[:-1]]), ('#7e6242', '#463420'), 2.4, .5); snapped(b, (.300, .013, 0), (1, 0, 0), .0125, .010, ('#7e6242', '#463420'), .036, 5, 3); cr = smooth_path([(-.160, .014, 0), (-.225, .014, 0), (-.290, .014, .006), (-.322, .014, .040), (-.312, .014, .080), (-.272, .014, .094), (-.240, .015, .074), (-.236, .016, .050)], 7); t = np.linspace(0, 1, len(cr)); CI = ('#767a88', '#6a4030'); b.iron(tube(cr, np.interp(t, [0, .2, .6, 1], [.0165, .0118, .0108, .0030]), 12), .12, CI, .55); b.iron(low(add([ringy((x, .0145, 0), .0165, .0030, 'x', 20) for x in (-.165, -.186)])), .1, CI, .5); laid(b, k0, lambda m: m.rot('y', -5).move(.000, 0, -.215)); cw = Mesh(cr + (0, .010, 0), np.zeros((0, 3), int)).rot('y', -5).move(.000, 0, -.215).V; hoar(b, [cw[14:40]], .0070, 5)
    # the board
    k0 = len(b.parts); bd = beam([(-.118, .0085, 0), (0, .0085, 0), (.118, .0085, 0)], .046, .0085, 12, 8, .0014); b.wood(bd, ('#6a5234', '#3a2a1a'), 2.2, .5); C_ = []
    for j, (x, z, n_) in enumerate(((-.094, .020, 5), (-.040, .021, 5), (.014, .020, 5), (.068, .021, 3), (-.092, -.018, 5), (-.036, -.017, 5), (.020, -.019, 4))):
        for i in range(min(n_, 4)): C_.append(tube([(x + i * .0085, .0180, z - .012), (x + i * .0085 + .0015 * np.sin(i * 3 + j), .0180, z + .012)], [.0017, .0012], 5))
        if n_ == 5: C_.append(tube([(x - .006, .0184, z - .009), (x + .032, .0184, z + .009)], [.0017, .0012], 5))
    b.paint(add(C_), '#e6e0cc', ink=0); b.iron(add([lathe([(.0052, .0168), (.0040, .0190), (.0001, .0200)], 9).move(x, 0, z) for x in (-.110, .110) for z in (-.032, .032)]), .2, CI); laid(b, k0, lambda m: m.rot('x', -21).rot('y', 12).move(.170, .026, -.135)); laid(b, k0, low)
    hoar(b, [np.stack([np.cos(a := np.radians(np.linspace(*r_, 14))) * .292 - .030, 0 * a + .0535, np.sin(a) * .292 - .110], 1) for r_ in ((40, 74), (92, 112))], .0082, 6); MO = ('#94a884', '#56684e'); moss(b, [(-.078, .092, -.095), (-.070, .096, -.082), (-.074, .080, -.108)], .013, 3, MO); moss(b, [(.150, .050, .118), (.162, .050, .104)], .013, 7, MO)


@model('rx_leviathan_ice', turn=0, size=1.08)
def _(b):
    """the Leviathan in the Ice: the lure that hung over its gape, torn out with a piece of the black brow, its cold light still burning; one of its fangs of clear ice beside it"""
    HI = ('#34424e', '#141c24'); q = rng(4); tl = lambda m: m.rot('x', 42)
    P = smooth_path([(-.215, .030, .0), (-.205, .120, .0), (-.150, .215, .0), (-.050, .268, .0), (.070, .262, .0), (.165, .238, .0), (.220, .190, .0), (.232, .142, .0)], 9); n = len(P); t = np.linspace(0, 1, n); w = np.interp(t, [0, .12, .6, 1], [.0260, .0200, .0135, .0072]); jo = np.abs(((t * 11) % 1) - .5) * 2; w = w * (1 + .16 * np.clip((jo - .72) / .28, 0, 1)); rd = tube(P, w, 14, crease=.5); rd.T = np.stack([np.repeat(t, 14).tolist() + [0, 1], np.zeros(n * 14 + 2), np.zeros(n * 14 + 2)], 1) if len(rd.V) == n * 14 + 2 else rd.V.copy(); k0 = len(b.parts); lt, dk = split(rd, lambda v: noise(v * 22, 3) + .5 * noise(v * 70, 4) - .15); b.add(dk, 'food', *HI, (.05, .6), shine=.9, gloss=16) if dk is not None else None; b.add(lt, 'food', '#465866', '#1c2832', (.05, .6), shine=.9, gloss=16, ink=.8)
    d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; nr = np.stack([-d[:, 1], d[:, 0], 0 * t], 1); b.bone(add([sweep([P[i] + nr[i] * w[i] * .6, P[i] + nr[i] * (w[i] + l * .55) - d[i] * l * .15, P[i] + nr[i] * (w[i] + l) - d[i] * l * .40], circle(7), [l * .16, l * .10, .0005]) for i, l in ((7, .030), (13, .040), (20, .034), (27, .042), (34, .032), (41, .036), (48, .024), (54, .020))]), ('#a8bccc', '#506478'), shine=.7)
    E = P[-1]; bulb = lambda p: smin(s_ell(p, E + (.002, -.052, 0), (.040, .048, .040)), s_cap(p, E + (0, .006, 0), E + (.001, -.014, 0), .0085, .016), .016); bm = body(bulb, E + (-.052, -.112, -.052), E + (.056, .014, .052), .0038); nk, gl = split(bm, lambda v: E[1] - .020 - .010 * np.sin(np.arctan2(v[:, 2], v[:, 0] - E[0]) * 5) - v[:, 1]); b.add(nk, 'food', '#3c5060', '#182430', (.05, .6), shine=.9)
    mid = lambda v: (E[1] - .058 - v[:, 1]) * .5 + np.hypot(v[:, 0] - E[0] + .008, v[:, 2] * 1.0) * -1 ; g1, g2 = split(gl, lambda v: (v[:, 1] - (E[1] - .046)) * -1 - .010 * np.sin(np.arctan2(v[:, 2], v[:, 0] - E[0]) * 4 + 1)); [b.glow(m, c, p, ink=i) for m, c, p, i in ((g1, '#5ab8e0', 1.05, .8), (g2, '#a8ecff', 1.4, .8)) if m is not None and len(m.F)]
    VE = [tube(smooth_path([E + (np.cos(a) * .020, -.018, np.sin(a) * .020), E + (np.cos(a + .2) * .0400, -.040, np.sin(a + .2) * .0400), E + (np.cos(a + .1) * .0385, -.066, np.sin(a + .1) * .0385)], 6), np.linspace(.0026, .0006, 13), 5) for a in np.arange(0, TAU, TAU / 7)]; b.paint(add(VE), '#2a6484', ink=0); b.add(add([curl([E + (np.cos(a) * .020, -.092, np.sin(a) * .020), E + (np.cos(a) * .034, -.120, np.sin(a) * .030), E + (np.cos(a + .4) * .040, -.146 - .010 * (k % 2), np.sin(a + .4) * .044)], .0036, .0010, 6) for k, a in enumerate(np.arange(.3, TAU, TAU / 6))]), 'food', '#5a86a0', '#24485c', (.05, .6), shine=.8, ink=.7)
    laid(b, k0, tl); laid(b, k0, low); LG = tl(Mesh([E + (0, -.055, 0)], np.zeros((0, 3), int))).V[0]; PW = tl(Mesh(P + nr * w[:, None], np.zeros((0, 3), int))).V
    # the piece of brow: black hide over bone, ridged, torn
    O = A((-.215, 0, .022)); LB = ((205, .118, .046, .016), (268, .092, .040, .014), (318, .120, .038, .015), (20, .086, .036, .013), (75, .104, .044, .015), (140, .096, .040, .014))      # the hide round its root, torn off in broad flaps
    def f(p):
        a = np.arctan2(p[..., 2] - O[2], p[..., 0] - O[0]); d_ = s_cap(p, O + (0, .012, 0), O + (.010, .098, .050), .062, .028) + .0050 * np.sin(a * 9 + p[..., 1] * 30) * np.clip(1.1 - p[..., 1] / .10, 0, 1)
        for an, l, w_, h_ in LB: c, s_ = np.cos(np.radians(an)), np.sin(np.radians(an)); q_ = p - O; u, v = q_[..., 0] * c + q_[..., 2] * s_, -q_[..., 0] * s_ + q_[..., 2] * c; d_ = smin(d_, s_ell(np.stack([u - l * .52, q_[..., 1] - h_ * .72 - .010 * np.exp(-(u / .05) ** 2), v + .010 * np.sin(u * 40 + an)], -1), (0, 0, 0), (l * .62, h_, w_ * .92)) + .004 * np.sin(v * 170), .022)
        return d_ + .005 * noise(p * 26, 5) + .003 * noise(p * 70, 6) + .016 * np.maximum(noise(p * np.array([34, 6, 34]), 9), 0) * (p[..., 1] < .020)
    hm = low(body(f, (-.360, -.002, -.125), (-.075, .140, .160), .0044)); fl, hd = split(hm, lambda v: v[:, 1] - .015 - .008 * noise(v * 34, 7)); b.add(hd, 'food', *HI, (.06, .7), shine=.34, gloss=30); fl2, ed = split(fl, lambda v: v[:, 1] - .0105 - .006 * noise(v * 34, 7)); b.add(ed, 'food', '#c0ccd2', '#6c7c88', (.1, .8), shine=.4, ink=.5); b.add(fl2, 'food', '#9a4a5e', '#4a2030', (.3, 1.0), shine=.9, ink=.5)
    # one of the fleet's harpoons, broken off short, still in the hide
    k0 = len(b.parts); b.wood(beam([(-.020, 0, 0), (.060, 0, 0), (.150, 0, .002)], .0105, .0100, 5, 9, .0010, [(np.cos(c), np.sin(c)) for c in np.linspace(0, TAU, 12)[:-1]]), ('#7a6044', '#403020'), 2.4, .5); m_ = add([rod(-.110, .010, .0062, .0072, 0), lathe([(.0070, 0), (.0145, .002), (.0150, .034), (.0110, .038)], 14).rot('z', -90).move(-.014, 0, 0)]); b.iron(m_, .1, ('#6e727e', '#7a4a34'), .5); b.cord(add([ringy((x, 0, 0), .0118, .0034, 'x', 16) for x in (.026, .033, .040)]), ('#a09478', '#585040')); laid(b, k0, lambda m: m.rot('z', 34).rot('y', 148).move(-.262, .066, .062)); e = A((.150, 0, .002)); e = Mesh([e, e - (.02, 0, 0)], np.zeros((0, 3), int)).rot('z', 34).rot('y', 148).move(-.262, .066, .062).V; snapped(b, e[0], e[0] - e[1], .0105, .009, ('#8a7050', '#403020'), .030, 5, 2)
    # the fang: clear ice, long, a little bent, its root still in black gum
    FP = smooth_path([(-.150, .034, -.150), (-.040, .034, -.166), (.080, .026, -.158), (.200, .012, -.124)], 10); tt = np.linspace(0, 1, len(FP)); fw = np.interp(tt, [0, .15, .5, .85, 1], [.0330, .0340, .0235, .0095, .0012]) * (1 + .05 * np.sin(tt * 24)); FP[:, 1] = np.maximum(FP[:, 1] * 0 + fw * .98, .002); fg = sweep(FP, [(np.cos(c) * (1 + .05 * np.cos(4 * c)), np.sin(c)) for c in np.linspace(0, TAU, 15)[:-1]], np.stack([fw, fw], 1), up=(0, 1, 0), crease=.75); glassice(b, fg, '#bfe2f4', .66, own=.16); b.add(sweep(FP[:-4] - (0, .003, 0), circle(8), np.stack([fw[:-4] * .42] * 2, 1), up=(0, 1, 0)), 'sheet', '#eaf6fd', '#8fbcd8', (0, 0, 0, .1), shine=.8, ink=0)
    b.paint(add([tube(FP[i0:i1] + (0, 1, 0) * (fw[i0:i1, None] * .93) + (0, 0, o) * fw[i0:i1, None], np.sin(np.linspace(.1, 3.04, i1 - i0)) * r_, 5) for i0, i1, o, r_ in ((4, 24, .30, .0028), (14, 29, -.28, .0014), (2, 10, -.40, .0016))]), '#f6fcff', ink=0); b.paint(add([tube([FP[i] + (0, fw[i] * .80, s * fw[i] * .60), FP[i] + (.010, fw[i] * 1.0, s * fw[i] * .10), FP[i] + (.022, fw[i] * .90, -s * fw[i] * .35)], [.0004, .0011, .0004], 5) for i, s in ((8, 1), (15, -1), (20, 1))]), '#4e7c98', ink=0)
    gf = lambda p: (np.abs(np.linalg.norm((p - A((0, .034, -.150)))[..., 1:] / A((1.0, 1.0)), axis=-1) - (.036 + .10 * np.clip(-.140 - p[..., 0], 0, 1))) - .0055) * .9; ge = lambda p: np.maximum(p[..., 0] + .118 + .016 * np.sin(np.arctan2(p[..., 2] + .150, p[..., 1] - .034) * 4) + .006 * noise(p * 80, 3), -(p[..., 0] + .170 + .014 * np.sin(np.arctan2(p[..., 2] + .150, p[..., 1] - .034) * 3 + 2) + .008 * noise(p * 70, 5)))
    gm = low(body(lambda p: smax(gf(p), ge(p), .004) + .002 * noise(p * 70, 8), (-.205, -.004, -.205), (-.090, .086, -.095), .0032)); b.add(gm, 'food', '#8e4658', '#42202c', (.2, 1.0), shine=.9, gloss=16); F2 = smooth_path([(.020, .018, -.095), (.090, .018, -.088), (.150, .012, -.060), (.196, .004, -.020)], 8); t2 = np.linspace(0, 1, len(F2)); w2 = np.interp(t2, [0, .2, .6, 1], [.0170, .0180, .0100, .0008]); F2[:, 1] = np.maximum(w2, .001); glassice(b, sweep(F2, [(np.cos(c), np.sin(c)) for c in np.linspace(0, TAU, 13)[:-1]], np.stack([w2, w2], 1), up=(0, 1, 0), crease=.75), '#bfe2f4', .66, own=.16); hoar(b, [PW[24:44], PW[12:21]], .0078, 5); ices(b, [(tuple(tl(Mesh([P[i] - nr[i] * w[i] * .8], np.zeros((0, 3), int))).V[0]), (0, -1, -.15), l, .0050) for i, l in ((26, .044), (29, .064), (32, .036), (38, .050), (18, .034))])
    b.lights += [(tuple(LG + (0, .02, -.07)), '#8ce0ff', .75), (tuple(LG + (-.10, .05, .02)), '#8ce0ff', .35)]


@model('rx_the_broadside', turn=0, size=1.10)
def _(b):
    """the Broadside: one of her guns, burst along the barrel where the ice in it swelled, lying on the red port lid it broke through; black tarred planks of the hull, icicles, the wooden plug still on its cord"""
    GU = ('#4c5058', '#5a4038'); q = rng(5); k0 = len(b.parts); Y = .060; pr_ = [(.0001, -.262), (.0160, -.258), (.0200, -.244), (.0150, -.230), (.0190, -.222), (.0560, -.214), (.0640, -.206), (.0640, -.190), (.0580, -.184), (.0560, -.110), (.0610, -.104), (.0610, -.090), (.0550, -.084), (.0500, .060), (.0545, .066), (.0545, .078), (.0490, .084), (.0440, .180), (.0480, .200), (.0580, .226), (.0585, .240), (.0520, .246), (.0360, .246), (.0350, .200), (.0350, -.040), (.0001, -.041)]
    n = 72; TH = np.linspace(0, TAU, n + 1)[:-1]; pr_ = A(pr_); den = [pr_[0]]
    for a, c in zip(pr_[:-1], pr_[1:]): k = max(1, int(np.linalg.norm(c - a) / .0075)); den += [a + (c - a) * (i + 1) / k for i in range(k)]
    den = A(den); V = np.stack([np.repeat(den[:, 1], n), np.repeat(den[:, 0], n) * np.tile(np.sin(TH), len(den)), np.repeat(den[:, 0], n) * np.tile(np.cos(TH), len(den))], 1); i = np.arange((len(den) - 1) * n); j = i - i % n + (i + 1) % n; F = np.concatenate([np.stack([i, j + n, j], 1), np.stack([i, i + n, j + n], 1)]); gun = Mesh(V, F, crease=.80); vol = np.sum(np.cross(V[F[:, 0]], V[F[:, 1]]) * V[F[:, 2]]); gun.F = F if vol > 0 else F[:, ::-1]
    # the rent: a long jagged slit on top, its lips bent out like a split reed
    X0, X1 = -.060, .165; sl = lambda x: .0225 * np.clip(np.sin(np.clip((x - X0) / (X1 - X0), 0, 1) * np.pi), 0, 1) ** .7 + .0045 * noise(np.stack([x * 60, 0 * x, 0 * x], -1), 5) * ((x > X0 + .01) & (x < X1 - .01)); up_ = gun.V[:, 1] > .012; _s, gun = split(gun, lambda v: np.where((v[:, 1] > .012), np.abs(v[:, 2]) - sl(v[:, 0]) * ((v[:, 0] > X0) & (v[:, 0] < X1)) + .0001, 1)); v = gun.V; r = np.hypot(v[:, 1], v[:, 2]); a = np.arctan2(v[:, 2], v[:, 1]); en = np.clip(np.sin(np.clip((v[:, 0] - X0 + .01) / (X1 - X0 + .02), 0, 1) * np.pi), 0, 1); k = en * np.clip(1.25 - np.abs(a) / 1.35, 0, 1) ** 1.5; lob = 1 + .35 * np.sin(v[:, 0] * 72); r2 = r + k * .052 * lob; a2 = a + np.sign(a) * k * .50 * lob; gun.V = np.stack([v[:, 0], np.cos(a2) * r2, np.sin(a2) * r2], 1); gun.T = gun.V.copy(); ins, out = split(gun, lambda v_: 1.0 + 0 * v_[:, 0]) if False else (None, gun); rusty(b, out, ('#565a64', '#6e4634'), -.05, 4, ham=9)
    q3 = rng(21); SH = [shard((x, .012 + .030 * np.sin((x + .055) / .21 * np.pi) * q3.uniform(.7, 1.2), q3.normal() * .009), .036 * np.sin((x + .075) / .25 * np.pi) ** .5 * q3.uniform(.8, 1.15), 60 + k, (1.25, 1.0, .85)) for k, x in enumerate(np.linspace(-.045, .150, 11))]; b.add(add(SH[::2]), 'sheet', '#c2def0', '#5e90b4', (0, 0, 0, .06), shine=1.0, gloss=26, ink=.9); b.add(add(SH[1::2]), 'sheet', '#dbedf8', '#7ca8c6', (0, 0, 0, .06), shine=1.0, gloss=26, ink=.9)
    b.add(add([spike((x, y, z), d_, L_, r_, seed=k_) for k_, (x, y, z, d_, L_, r_) in enumerate(((.030, .030, .012, (-.45, 1, .5), .072, .0190), (.066, .036, -.012, (.05, 1, -.45), .086, .0210), (.096, .030, .014, (.55, 1, .55), .064, .0170), (.006, .026, -.010, (-.9, 1, -.5), .054, .0150), (.128, .026, -.006, (1.0, .8, -.3), .046, .0135), (.060, .030, .022, (.0, .8, 1.0), .052, .0140)))]), 'sheet', '#e8f5fd', '#86b2d0', (0, 0, 0, .05), shine=1.3, gloss=26)
    b.add(add([spike((.232, y, z), (1, yy, zz), L, r_, seed=k_) for k_, (y, z, yy, zz, L, r_) in enumerate(((0, 0, -.1, .05, .062, .0170), (.012, .014, .25, .3, .044, .0130), (-.010, -.014, -.3, -.3, .048, .0135), (.014, -.012, .35, -.25, .036, .0115), (-.014, .012, -.35, .25, .038, .0120), (0, .022, 0, .5, .030, .0095), (.004, -.024, .1, -.5, .028, .0090)))]), 'sheet', '#dcedf8', '#7eaac8', (0, 0, 0, .05), shine=1.4, gloss=22); b.add(turned([(.0001, .236), (.0345, .234), (.0345, .222)], 0, 24), 'sheet', '#b4d2e6', '#6a94b4', shine=.8, ink=.4)
    b.iron(add([rod(-.082, .082, .0170, .0170, 0).rot('y', 90).move(-.020, -.006, 0)]), .1, ('#565a64', '#6e4634'), .5)
    GT = lambda m: m.rot('x', -16).rot('z', -4).rot('y', 158).move(-.010, .086, -.040); laid(b, k0, GT)
    # the port lid under it: four red boards, two iron straps with their hinge eyes, the lanyard ring
    RE = ('#7e3630', '#401a18'); k1 = len(b.parts)
    for j in range(4): z = -.099 + j * .066; b.wood(beam([(-.170 + .008 * (j % 2), .013, z), (0, .013, z), (.165 - .012 * (j == 2), .013, z)], .0318, .0125, j + 3, 8, .0014), RE if j % 2 else ('#6e2e2a', '#381614'), 2.0, .35)
    b.iron(add([beam([(x, .029, -.128), (x, .029, 0), (x, .029, .158)], .0125, .0042, 3, 6, .0006) for x in (-.105, .100)]), .15, ('#5c606c', '#6e4230'), .5); b.iron(add([ringy((x, .030, .172), .0135, .0062, 'x', 16) for x in (-.105, .100)]), .15, ('#5c606c', '#6e4230'), .5); b.steel(rivets([(x, .0330, z) for x in (-.105, .100) for z in (-.105, -.055, .010, .070, .118)], .0058), 0, ('#8e92a0', '#4a4a54')); laid(b, k1, lambda m: m.rot('y', 12).move(.055, 0, .060))
    TA = ('#3a383c', '#1a191c'); k1 = len(b.parts)
    for j, (P, s_) in enumerate((([(-.300, .016, .090), (-.160, .016, .118), (-.040, .016, .142)], 3), ([(-.286, .040, .028), (-.150, .034, .062), (-.080, .034, .078)], 7), ([(.120, .016, -.155), (.220, .016, -.120), (.320, .016, -.085)], 9))):
        b.wood(beam(P, .0320, .0150, s_, 8, .0020), TA, 2.0, .5); d = A(P[-1]) - A(P[-2]); snapped(b, P[-1], d, .032, .014, ('#6a5a48', '#3a2e24'), .040, 7, s_); d = A(P[0]) - A(P[1]); snapped(b, P[0], d, .032, .014, ('#6a5a48', '#3a2e24'), .036, 6, s_ + 1)
    b.iron(rivets([(-.250, .0545, .036), (-.130, .0490, .066), (-.270, .0310, .100), (.150, .0310, -.142), (.280, .0310, -.100)], .0070), .2, ('#6a6e7a', '#6e4230')); laid(b, k1, low)
    wp = lambda P: GT(Mesh(P, np.zeros((0, 3), int))).V; g_ = lambda x, dy=0: wp([(x, .0500 * 1.0 + dy, .012)])[0]; hoar(b, [wp([(x, np.interp(x, [-.21, -.18, -.10, -.08], [.064, .057, .061, .054]), .010 * np.sin(x * 50)) for x in np.linspace(-.205, -.085, 12)]), wp([(x, np.interp(x, [.175, .20, .23, .244], [.044, .048, .058, .058]), .008 * np.sin(x * 70)) for x in np.linspace(.180, .240, 7)]), A([(-.285, .056, .036), (-.230, .056, .046), (-.180, .052, .060)])], .0082, 5)
    k1 = len(b.parts); b.wood(lathe([(.0300, 0), (.0345, .004), (.0350, .020), (.0400, .024), (.0400, .034), (.0360, .038), (.0001, .040)], 26, wear=.0006, seed=5), ('#8a6844', '#4e3822'), 2.4, .4); b.iron(ringy((0, .046, 0), .0090, .0026, 'z', 14), .1); laid(b, k1, lambda m: m.rot('z', 62).rot('y', 30).move(-.250, .040, -.150)); laid(b, k1, low); mz = wp([(.205, -.052, 0)])[0]; b.cord(rope(smooth_path([(-.292, .058, -.176), (-.312, .010, -.205), (-.250, .007, -.235), (-.180, .007, -.200), (mz[0] + .02, .012, mz[2] - .03), tuple(mz)], 6), .0048, 0), ('#a09478', '#585040'))


@model('rx_the_shrouds', turn=0, size=1.10)
def _(b):
    """the Shrouds: a fan of the frozen rigging, stiff as iron, still seized to a stump of the black mast above and to its channel board below; icicles from every ratline; a topman's red cap and the lookout's spyglass caught in it"""
    TA = ('#38363c', '#19181c'); RO, RL = ('#8e9298', '#4a5058'), ('#a4a8aa', '#5c6268'); q = rng(8); top = A((.030, .078, .190)); N = 7
    # stump of the mast, lying, splintered at both ends, rope seized round it
    b.wood(beam([(-.130, .046, .168), (.030, .046, .196), (.190, .046, .214)], .045, .044, 4, 10, .0026, [(np.cos(c), np.sin(c)) for c in np.linspace(0, TAU, 21)[:-1]]), TA, 2.0, .45); d = A((1, 0, .13)); snapped(b, (.190, .046, .214), d, .042, .036, ('#6e5e4a', '#3c3026'), .062, 11, 3); snapped(b, (.188, .062, .214), d, .032, .022, ('#7a6a54', '#3c3026'), .046, 7, 5); snapped(b, (-.130, .046, .168), -d, .042, .036, ('#6e5e4a', '#3c3026'), .046, 10, 4)
    b.cord(add([ringy((0, 0, 0), .0510, .0066, 'x', 30).rot('y', -9).move(x, .047, .196 + (x - .030) * .16) for x in np.linspace(-.026, .086, 9)]), RO)
    # the shrouds: from the seizing down over the floor to the board; they stand off the floor in one stiff bow
    f = lambda k, u: A(((-.030 + k / (N - 1) * .110) * (1 - u) + (-.265 + k / (N - 1) * .490) * u, (.094 * (1 - u) + .052 * u) + .030 * np.sin(u * np.pi) * (1 + .3 * np.sin(k * 1.3)) + .004 * np.sin(k * 2.1 + u * 4), .170 * (1 - u) + (-.180 + .018 * np.abs(k - 3) ** 1.2 * .4) * u)); SH = [smooth_path([f(k, u) for u in np.linspace(0, 1, 9)], 5) for k in range(N)]; brk = {5: 26}
    b.cord(add([rope(P[:brk.get(k, len(P))], .0072, 0, lay=.55) for k, P in enumerate(SH)]), RO); at = lambda k, u: (lambda x: SH[int(np.floor(x))] * 1)(k)
    pt = lambda k, u: A([np.interp(u * 40, np.arange(41), SH[k][:, i]) for i in range(3)]); IC, WH = [], []
    for j, u in enumerate((.26, .39, .51, .63, .75, .87)):
        ks = [k for k in range(N) if not (k == 5 and u > .62)]; seg = [ks] if u < .62 else [[0, 1, 2, 3, 4]] + ([[4]] if False else []); 
        for ks_ in seg:
            Q = []
            for i, k in enumerate(ks_): Q.append(pt(k, u + .012 * np.sin(k * 1.9 + j)) + (0, .004, 0)); Q.append((Q[-1] + pt(ks_[i + 1], u) + (0, -.010, -.010)) / 2) if i < len(ks_) - 1 else None
            Q = smooth_path(Q, 5); b.cord(rope(Q, .0048, 0, lay=.55), RL); b.cord(add([ball(.0092, .0085, .0100, 9, .0012, k).move(*(pt(k, u + .012 * np.sin(k * 1.9 + j)) + (0, .003, 0))) for k in ks_]), RL)
            WH.append(Q + (0, .0045, .001)); m_ = len(Q); IC += [(tuple(Q[i] - (0, .003, .002)), (.05, -.9, -.62), min(q.uniform(.020, .052), Q[i][1] * 1.25), .0044) for i in range(2, m_ - 1, 3) if q.random() < .8]
    b.cord(rope(smooth_path([pt(6, .63), (.256, .046, -.030), (.292, .022, -.052), (.318, .008, -.086), (.316, .007, -.124)], 6), .0048, 0, lay=.55), RL); b.cord(fray((.316, .007, -.124), (0, -1), .0062, 7, 4), RL)      # a parted ratline
    # the board the shrouds were set up to, its deadeyes seen on edge
    b.wood(beam([(-.330, .020, -.205), (-.020, .020, -.226), (.285, .020, -.205)], .030, .0195, 6, 12, .0022), TA, 2.0, .45); snapped(b, (.285, .020, -.205), (1, 0, .07), .030, .017, ('#6e5e4a', '#3c3026'), .040, 7, 8); snapped(b, (-.330, .020, -.205), (-1, 0, .07), .030, .017, ('#6e5e4a', '#3c3026'), .034, 7, 9); DE, LA = [], []
    for k in range(N):
        if k == 5: continue
        p = SH[k][-1]; o = A((p[0], .030, -.206 + .0)); DE += [lathe([(.0100, -.0110), (.0170, -.0090), (.0195, 0), (.0170, .0090), (.0100, .0110)], 18).rot('z', 90).scale(1, 1, 1).move(*(p + (0, -.004, -.006)))]; LA += [tube([p + (dx, .002, -.010), o + (dx, .010, .002)], .0026, 6) for dx in (-.0055, .0055)] + [ringy(tuple(p + (0, -.004, -.006)), .0205, .0036, 'x', 18)]
    DE, LA = [low(m) for m in DE], [low(m) for m in LA]; b.wood(add(DE), ('#5e4a36', '#30241a'), 2.4, .4); b.cord(add(LA), RL)
    # spyglass, shut, thrust through the net
    k0 = len(b.parts); BR = ('#c0923e', '#6a4a1c'); b.leather(turned([(.0170, -.060), (.0200, -.058), (.0205, .010), (.0215, .055), (.0190, .057)], 0, 26), ('#4a3024', '#241610')); b.brass(add([turned([(.0190, .052), (.0245, .055), (.0245, .070), (.0215, .074), (.0205, .076)], 0, 26), turned([(.0180, -.066), (.0220, -.064), (.0220, -.054), (.0180, -.052)], 0, 26), turned([(.0145, -.108), (.0152, -.106), (.0152, -.064)], 0, 26), turned([(.0110, -.132), (.0180, -.128), (.0180, -.114), (.0130, -.108)], 0, 26)]), 0, BR); b.gem(turned([(.0001, .0755), (.0195, .0735), (.0200, .070)], 0, 24), '#7aa0b0', .12); b.paint(turned([(.0001, -.1325), (.0105, -.1315)], 0, 16), '#2a2018', ink=0); laid(b, k0, lambda m: m.rot('z', -9).rot('y', 38).move(-.086, .098, -.040)); SG = [A((x, .0222, .004)) for x in (-.050, -.02, .01, .04)]
    # a topman's knitted cap, frozen flat over a shroud: a dirty red, pressed, its band rolled
    k0 = len(b.parts); CP = ('#7a3e32', '#3a1c18'); hw = lambda u: .046 * np.sqrt(np.clip(1 - u ** 2.6, 0, 1)) * (1 - .10 * u)
    cp = grid(lambda u, v: ((hw(u) + .0011 * np.cos(v * TAU * 22) * (1 - u)) * np.cos(v * TAU) + .010 * u * u, .012 + (.0125 * (1 - .55 * u) + .0045 * np.sin(u * 5 + 1) * np.cos(v * TAU * 2)) * np.sin(v * TAU) * np.sqrt(np.clip(1.02 - u ** 4, 0, 1)), .082 * u + .008 * np.sin(v * TAU * 1 + 1) * u), 30, 176); cp.F = cp.F if np.sum(np.cross(cp.V[cp.F[:, 0]], cp.V[cp.F[:, 1]]) * cp.V[cp.F[:, 2]]) > 0 else cp.F[:, ::-1]; b.cloth(thick(cp, .0030), CP, 330, .35); a_ = np.linspace(0, TAU, 65)[:-1]; b.cloth(add([tube(np.stack([np.cos(a_) * (.0480 + .0012 * np.cos(a_ * 22)), .012 + np.sin(a_) * .0150, 0 * a_ + z_], 1), .0058, 8, closed=True) for z_ in (-.004, .004, .012)]), ('#69342a', '#301613'), 330, .3); laid(b, k0, lambda m: m.rot('x', -14).rot('y', -152).move(*(pt(4, .47) + (.026, .008, .036)))); ct = pt(4, .47) + (.026, .008, .036); crust(b, [ct + p for p in ((.016, .036, -.050), (.004, .036, -.040), (-.010, .034, -.030), (.024, .036, -.036))], .0100, 9)
    hoar(b, [w[i0:i0 + 26] + (0, .0008, .0016) for w, i0 in zip(WH, (4, 22, 2, 30, 8, 0))] + [SH[k][a:b_] + (.0010, .0062, .003) for k, a, b_ in ((0, 6, 26), (1, 20, 34), (2, 4, 16), (3, 22, 36), (4, 8, 20), (6, 5, 24))], .0062, 5); hoar(b, [A([(-.115, .090, .176), (-.080, .092, .182), (-.050, .092, .188)]), A([(.110, .092, .208), (.140, .091, .211), (.172, .090, .214)]), A([(-.300, .040, -.206), (-.200, .041, -.214), (-.090, .041, -.222)]), A([(.040, .041, -.222), (.120, .041, -.216), (.200, .041, -.211)])], .0085, 6)


def sparks(b, at, n=9, L=.030, r=.0013, seed=1, c='#ffe9a0', up_=0.6, gap=.35):
    """thin forked wires of light off the tip of something"""
    q = rng(seed); o = []
    for k in range(n):
        d = q.normal(size=3); d[1] = abs(d[1]) * up_ + .15; d /= np.linalg.norm(d); l = L * q.uniform(.5, 1.2); s = np.cross(d, q.normal(size=3)); s /= np.linalg.norm(s); a = A(at) + d * l * gap * q.uniform(.1, 1); o.append(tube([a, a + d * l * .35 + s * l * .12, a + d * l * .60 - s * l * .05, a + d * l + s * l * .10], [r * .5, r, r * .8, r * .2], 5))
    b.glow(add(o), c, 1.7, ink=0); b.nofit.append(len(b.parts) - 1)
def burn(P0, d, L, r, seed=1, put=lambda p: p, forks=3):
    """a lightning scar: a crooked line that forks and forks again; put lays its points on the skin"""
    q = rng(seed); o = []
    def go(p, a, l, w, dep):
        P = [p]; n = 5
        for k in range(n): a += q.normal() * .42; P.append(P[-1] + A((np.cos(a), 0, np.sin(a))) * l / n)
        o.append(tube(A([put(x) for x in P]), np.linspace(w, w * .45 if dep else w * .2, n + 1), 5))
        if dep:
            for k in range(2, n + 1): go(P[k], a + q.choice([-1, 1]) * q.uniform(.5, 1.0), l * q.uniform(.4, .62), w * .6, dep - 1) if q.random() < .75 else None
    for k in range(forks): go(A(P0, float), d + k * TAU / forks + q.normal() * .3, L * q.uniform(.7, 1.1), r, 2)
    return add(o)


@model('rx_thunder_whale', turn=0, size=1.0)
def _(b):
    """the Thunder Whale: a slab of its slate-blue hide with the fat under it, three of the wreckers' harpoons still standing in it, burnt black, the storm spitting at their tips; branching burns run out from each iron; a rope slack between them with a green glass float"""
    q = rng(4); rim = lambda a: 1 + .10 * np.sin(a * 2 + .6) + .08 * np.sin(a * 5 + 1) + .05 * np.sin(a * 9 + 2)
    top = lambda x, z: .040 + .070 * np.clip(1 - (x / .34) ** 2 - (z / .25) ** 2, 0, 1) ** .7 - .0065 * np.maximum(np.sin((z * 1.0 - x * .28) * 150 + 1.2 * np.sin(x * 14)), 0) ** 2 * np.clip((x + .02) / .10, 0, 1)
    def f(p): x, y, z = p[..., 0], p[..., 1], p[..., 2]; a = np.arctan2(z / .185, x / .285); r = np.hypot(x / .285, z / .185) / rim(a); return smax((r - 1) * .19 + .010 * noise(p * 26, 3) + .006 * noise(p * 70, 4) + .012 * np.clip(.045 - y, 0, 1) / .045 * np.sin(a * 13), y - top(x, z), .016) + .0022 * noise(p * 34, 7)
    m = low(body(f, (-.360, -.002, -.250), (.360, .125, .250), .0052)); side = lambda v: v[:, 1] - np.minimum(top(v[:, 0], v[:, 2]) - .024, .060) - .008 * noise(v * 30, 5); fat, hd = split(m, side); raw, fat = split(fat, lambda v: v[:, 1] - .012 - .007 * noise(v * 26, 6)); edge, fat = split(fat, lambda v: -side(v) - .0070)
    b.add(fat, 'food', '#d9b8aa', '#93685f', (.10, .9), shine=.6, gloss=14); b.add(raw, 'food', '#a4524e', '#5a2624', (.2, 1.0), shine=.8, ink=.3) if raw is not None else None; b.add(edge, 'food', '#2c3440', '#141a22', (.05, .6), shine=.6, ink=.5) if edge is not None else None
    bl = lambda v: .8 * noise(v * 34, 8) + .55 * noise(v * 80, 9) + .30 * np.clip(-v[:, 0] / .3, -1, 1) - .52; pa, dk = split(hd, lambda v: -bl(v)); b.add(dk, 'food', '#566676', '#26303c', (.05, .6), shine=.42, gloss=20); b.add(pa, 'food', '#738594', '#3a4856', (.05, .6), shine=.42, gloss=20, ink=.1)
    on = lambda p: A((p[0], float(top(p[0], p[2])) + .0006, p[2])); H = [((-.130, .030), (-.42, 1, .34), .235, 3), ((.040, .060), (.10, 1, .52), .270, 5), ((.165, -.030), (.62, 1, .10), .215, 7)]; ends = []
    for (x, z), d, L, s in H:
        o = on((x, 0, z)); d = A(d) / np.linalg.norm(d); wd = [(np.cos(c), np.sin(c)) for c in np.linspace(0, TAU, 12)[:-1]]
        b.add(low(body(lambda p: (np.linalg.norm((p - o - (0, .001, 0)) / (1.5, .62, 1.5), axis=-1) - .0175) + .003 * noise(p * 90, s), o - (.036, .020, .036), o + (.036, .022, .036), .0030)), 'food', '#7a4a4a', '#3a2024', (.2, 1), shine=.25)      # the lip of the wound
        b.iron(tube([o - d * .012, o + d * .040, o + d * .086], [.0074, .0070, .0076], 11), .2, ('#6e5a50', '#7a3e28'), .4); b.iron(sweep(np.stack([o + d * u for u in (.070, .074, .110, .116)]), wd, [[.0086, .0086], [.0135, .0135], [.0145, .0145], [.0125, .0125]], crease=.8), .2, ('#7a5444', '#7a3e28'), .4)
        P = [o + d * .100, o + d * (.100 + (L - .1) * .5) + (.003, 0, 0), o + d * L]; w = beam(P, .0118, .0112, s, 14, .0014, wd); ch, wo = split(w, lambda v: (L * .60 - (v - o) @ d) + .014 * noise(v * 50, s)); b.wood(wo, ('#5e4030', '#30201a'), 2.6, .3); cracked(b, ch, lambda m_: b.add(m_, 'stone', '#2a2422', '#100d0d', (0, .5, 0), shine=.2, ink=.6), 40., .05, s, lambda v: np.clip(((v - o) @ d - L * .72) / .05, 0, 1)); q = rng(s)
        for k in range(5): e = q.normal(size=3) * .006; b.add(sweep([P[-1] - d * .006 + e, P[-1] + d * .012 + e, P[-1] + d * q.uniform(.020, .040) + e * 1.2], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [[.0048, .0042], [.0034, .0030], [.0004, .0004]], crease=.9), 'stone', '#2a2422', '#100d0d', (0, .5, 0), shine=.2)
        t = P[-1] + d * .026; sparks(b, t, 12, .046, .0016, s); b.glow(ball(.0052, n=8).move(*t), '#fff2c0', 1.8, ink=0); b.lights.append((tuple(t), '#ffe27a', .30)); ends.append((o, d, L)); b.paint(low(burn((x, 0, z), s * 1.3, .085, .0024, s, on)), '#1c2028', ink=0, shine=0); b.paint(low(burn((x + .004, 0, z), s * 1.3 + 1.0, .050, .0015, s + 4, on, 2)), '#c8b878', ink=0, shine=0)
        ST = smooth_path([on((x - .004, 0, z - .012)), on((x - .008, 0, z - .040)), on((x - .004, 0, z - .070 - .01 * (s % 3)))], 8); b.paint(low(tube(ST, np.linspace(.0062, .0010, len(ST)), 6).scale(1, 1, 1)), '#8a4228', ink=0, shine=.1)
        RO = ('#9a8658', '#5a4a2c'); b.cord(add([ringy((0, 0, 0), .0150, .0042, 'y', 18).warp(lambda V, k=k: V + 0).place(o + d * (.118 + k * .0078), np.cross(d, (0, 0, 1)) / np.linalg.norm(np.cross(d, (0, 0, 1))), d, np.cross(np.cross(d, (0, 0, 1)) / np.linalg.norm(np.cross(d, (0, 0, 1))), d)) for k in range(3)]), RO)
    e = [o + d * .124 + (0, 0, -.014) for o, d, L in ends]; mid = on((-.030, 0, -.060)); R1 = smooth_path([e[0], (e[0] + mid) / 2 + (0, -.030, -.012), mid + (0, .008, 0), (mid + e[1]) / 2 + (.030, -.020, -.020), e[1]], 9); hang = lambda a, dx: smooth_path([a, a + (dx * .3, -.040, -.012), on((a[0] + dx * .8, 0, a[2] - .045)) + (0, .005, 0), on((a[0] + dx, 0, a[2] - .085)) + (0, .005, 0)], 8); R2, R3 = hang(e[2], .030), hang(e[0], -.050); b.cord(add([rope(R, .0050, 0, lay=.55) for R in (R1, R2, R3)] + [fray(R2[-1], (.3, -1), .0050, 9, 2), fray(R3[-1], (-.3, -1), .0050, 9, 3)]), RO)
    g = mid + (.002, .034, -.022); b.glass(ball(.0330, n=30).move(*g), '#2f8a72', .80, own=.12, ink=1.0); a = np.linspace(0, TAU, 33)[:-1]; NT = [np.stack([np.cos(a) * .0345, 0 * a + .0, np.sin(a) * .0345], 1)] + [np.stack([np.cos(a) * .0345 * np.cos(k), np.sin(a) * .0345, np.cos(a) * .0345 * np.sin(k)], 1) for k in (.3, 1.35, 2.4)]; T = lambda m_: m_.rot('x', 24).rot('z', 18).move(*g); b.cord(T(add([tube(P, .0024, 6, closed=True) for P in NT])), RO, ink=.6); b.paint(tube(smooth_path([g + (-.017, .023, -.020), g + (-.010, .029, -.016), g + (.000, .031, -.014)], 5), np.sin(np.linspace(.1, 3.04, 11)) * .0034, 6), '#eafff4', ink=0); b.cord(knot(np.stack([np.linspace(-.02, .02, 9) + g[0], 0 * np.linspace(0, 1, 9) + g[1] + .036, 0 * np.linspace(0, 1, 9) + g[2] + .006], 1), 4, .0042), RO)
    b.barnacles((-.215, float(top(-.215, -.060)) - .002, -.060), 7, .014, 3); b.barnacles((-.190, float(top(-.190, .080)) - .002, .080), 5, .012, 6); b.barnacles((.080, float(top(.080, -.105)) - .002, -.105), 5, .012, 9); b.weed([on((.235, 0, .060)), on((.262, 0, .020)) + (0, .002, 0), (.312, .024, -.004), (.330, .004, -.040)], .012, 4, ('#5a6a34', '#2e3a1c'))


@model('rx_last_prize', turn=0, size=1.12)
def _(b):
    """the Last Prize: a piece of the hull as she lies on the rocks, her back broken: two halves gaping, green and barnacled below, her coins running out of the split; the stern lantern still lit on its bracket"""
    WG, WB, GR = ('#847868', '#463e36'), ('#6a5c4c', '#372e26'), ('#46584c', '#222c26'); q = rng(3); COL = [GR, ('#52604e', '#28302a'), WB, WG, ('#74695c', '#3c352e'), WG, WB]
    def half(s):                          # s -1: the bow half, +1: the stern half; local x runs from the split outward, z up the side
        k0 = len(b.parts); NZ = 7; H = .0385; yb = lambda x, z: .034 + .046 * np.cos((z / .30 - .42) * 2.1) * np.cos(np.clip(x / .30, 0, 1) * 1.05)
        out = (.150, .196, .226, .243, .250, .252, .262) if s < 0 else (.200, .222, .234, .240, .244, .256, .262)
        for j in range(NZ):
            z = j * H + .020; x0 = -.020 + .030 * q.random() + .012 * (j % 2) + .006 * j; x1 = out[j] + (.030 * (q.random() - .5) if j < 5 else 0); X = np.linspace(x0, x1, 7); P = [(x, yb(x, z), z + (.030 * (x / .25) ** 2 if s < 0 else .012 * (x / .25) ** 2)) for x in X]; b.wood(beam(P, H * .492, .0092, j * 3 + (s > 0) + 2, 5, .0022), COL[j], 2.0, .45); d = A(P[0]) - A(P[1]); snapped(b, P[0], d, H * .47, .0085, COL[j], .044, 6, j * 5 + (s > 0)); d2 = A(P[-1]) - A(P[-2]); snapped(b, P[-1], d2, H * .47, .0085, COL[j], .022, 5, j * 7 + (s > 0)) if j < 5 else None
            b.iron(rivets([(x, float(yb(x, z)) + .0098, z + (.030 if s < 0 else .012) * (x / .25) ** 2) for x in (x0 + .030, (x0 + x1) / 2, x1 - .030)], .0046), 0, ('#33323a', '#1c1a1e'), .3)
        zr = np.linspace(.004, .286, 12)
        for x in (.070, .185): b.wood(beam([(x, float(yb(x, z)) - .0205, z + (.030 if s < 0 else .012) * (x / .25) ** 2) for z in zr], .0140, .0125, 9 + int(x * 100), 3, .0016), WB, 2.2, .4)      # her ribs, inside
        x = np.linspace(.004, .268, 8); b.wood(beam([(xx, float(yb(xx, .275)) + .010, .292 + (.030 if s < 0 else .012) * (xx / .25) ** 2) for xx in x], .0130, .0150, 21, 4, .0016), ('#5a4c3e', '#2e261f'), 2.2, .4); x = np.linspace(-.004, .240, 8); b.wood(beam([(xx, float(yb(xx, .125)) + .0135, .128 + (.030 if s < 0 else .012) * (xx / .25) ** 2) for xx in x], .0072, .0058, 22, 4, .0010), ('#4e4236', '#28211b'), 2.2, .4)
        if s < 0: b.wood(beam([(.140, .040, -.012), (.205, .044, .060), (.246, .046, .160), (.262, .050, .250), (.300, .060, .330)], .0150, .0170, 31, 6, .0020), ('#5a4c3e', '#2e261f'), 2.2, .4); snapped(b, (.300, .060, .330), (.3, .1, .8), .0150, .014, WB, .034, 6, 8)      # the stem, and the stump of the bowsprit
        else: b.wood(beam([(.262, .036, .000), (.268, .040, .150), (.272, .044, .310)], .0140, .0180, 32, 6, .0020), ('#5a4c3e', '#2e261f'), 2.2, .4)
        on = lambda x, z: A((x, float(yb(x, z)) + .0098, z + (.030 if s < 0 else .012) * (x / .25) ** 2))
        # a gun port, shut, its lid hung on two straps
        gx, gz = (.120, .190); T = lambda m: m.place(on(gx, gz) + (0, .004, 0), (1, -.12, .06 if s < 0 else .02), (0, 1, 0), (0, 0, 1)); b.wood(T(add([box(-.031, .031, 0, .0090, z0, z0 + .0205, .0022, (4, 1, 1), .0012, 40 + k, 26) for k, z0 in enumerate((-.031, -.0100, .0110))])), ('#6e4a3a', '#38241c'), 2.4, .4); b.iron(T(add([box(x_ - .0045, x_ + .0045, .0080, .0125, -.033, .041, .0012) for x_ in (-.018, .018)])), .3, ('#3c3b44', '#6a3d2a'), .4)
        b.paint(low(burn((.120, 0, .190), 1.0 + s, .075, .0024, 5 + s, lambda p: on(np.clip(p[0], .02, .225), np.clip(p[2] - (.030 if s < 0 else .012) * (p[0] / .25) ** 2, .06, .262)) + (0, .0004, 0), 4)), '#16120f', ink=0, shine=0); b.paint(low(burn((.170, 0, .085), 2.0 + s, .045, .0018, 9 + s, lambda p: on(np.clip(p[0], .06, .195), np.clip(p[2] - (.030 if s < 0 else .012) * (p[0] / .25) ** 2, .055, .285)) + (0, .0004, 0), 3)), '#16120f', ink=0, shine=0)
        for k, (x, z, n) in enumerate(((.050, .030, 6), (.120, .040, 7), (.180, .058, 5), (.085, .070, 4), (.030, .070, 3))): b.barnacles(tuple(on(x, z) - (0, .001, 0)), n, .0115, k * 3 + (s > 0))
        w = [on(.150, .135) + (0, .008, 0), on(.156, .100) + (0, .004, 0), on(.148, .060) + (0, .004, 0), on(.160, .026) + (0, .004, 0)]; w = w if s < 0 else [on(.075, .128) + (0, .010, 0), on(.090, .100) + (0, .004, 0), on(.082, .078) + (0, .004, 0)]; b.weed(w, .010, 5 + s, ('#5a6a34', '#2e3a1c')); L0 = on(.215, .255)
        laid(b, k0, lambda m: m.scale(s, 1, 1).rot('y', s * 11).move(s * .036, 0, -.120)); return Mesh([L0], np.zeros((0, 3), int)).scale(s, 1, 1).rot('y', s * 11).move(s * .036, 0, -.120).V[0]
    half(-1); L0 = half(1); lo = min(m.V[:, 1].min() for m, *_ in b.parts); laid(b, 0, lambda m: m.move(0, -lo, 0))
    # the coins: a heap in the split, running out toward us
    GO = ('#e4b448', '#7e5a1c'); CO = []; q = rng(12); hp = lambda x, z: .052 * np.exp(-(x / (.034 + .20 * np.clip(-.03 - z, 0, .2))) ** 2) * np.exp(-((z + .085) / .085) ** 2)
    b.brass(low(body(lambda p: p[..., 1] - hp(p[..., 0], p[..., 2]) + .017 + .004 * noise(p * 70, 3), (-.150, -.004, -.300), (.150, .064, .060), .0070)), .2, ('#a87e30', '#5a4016'), shine=.5, ink=.5)
    for k in range(300):
        z = -.105 + q.normal() * .060; x = q.normal() * (.022 + .26 * max(-.05 - z, 0)); z = min(z, .070); r = q.uniform(.0098, .0130); c = lathe([(r, 0), (r * 1.02, .0010), (r * 1.0, .0024), (r * .80, .0026), (r * .76, .0021), (.0001, .0021)], 16, crease=.8); st = .5 if hp(x, z) > .006 else .06; c.rot('x', q.normal() * 34 * st * 2).rot('z', q.normal() * 34 * st * 2).move(x, 0, z); c.V[:, 1] += -c.V[:, 1].min() + max(hp(x, z) - .008, 0) + .003 * q.random() * (st > .1); CO.append(c)
    b.brass(add(CO[::2]), 0, GO, shine=1.2, ink=.8); b.brass(add(CO[1::2]), 0, ('#c8963a', '#6a4a18'), shine=1.0, ink=.8); b.steel(add([low(lathe([(.0120, 0), (.0122, .0024), (.0092, .0026), (.0088, .0021), (.0001, .0021)], 16, crease=.8).rot('z', a).move(x, .0004, z)) for x, z, a in ((-.092, -.232, 3), (.106, -.214, 0), (.060, -.262, 4), (-.030, -.268, 0))]), 0, ('#c8ccd4', '#70747c'))
    # the stern lantern on its bracket
    k0 = len(b.parts); BR = ('#b08a44', '#5e4420'); b.glow(rbox(.034, .052, .034, .003).move(0, .036, 0), '#ffb43c', 1.35, ink=0); b.flame((0, .014, -.0185), .044, .95, 3, wick=False, cols=('#ff9a30', '#ffd060', '#fff4c0')); b.brass(add([lathe([(.0300, 0), (.0330, .004), (.0290, .010), (.0001, .011)], 6, crease=.9), lathe([(.0300, .062), (.0330, .066), (.0160, .088), (.0110, .092), (.0090, .100), (.0001, .102)], 6, crease=.9), ringy((0, .110, 0), .0100, .0026, 'z', 16)] + [box(-.0030, .0030, .006, .064, -.0030, .0030, .001).move(np.cos(a) * .0265, 0, np.sin(a) * .0265) for a in np.arange(0, TAU, TAU / 6)]), .1, BR); laid(b, k0, lambda m: m.scale(1.12).rot('x', 30).rot('z', -10).move(L0[0] + .022, L0[1] - lo + .012, L0[2] + .004)); b.lights = [l for l in b.lights if l[1] != '#ffd060']; b.lights.append(((L0[0] + .02, L0[1] + .10, L0[2] - .04), '#ffb850', .75)); b.iron(tube(smooth_path([(L0[0] - .034, L0[1] - lo, L0[2] + .020), (L0[0] - .010, L0[1] - lo + .014, L0[2] + .040), (L0[0] + .020, L0[1] - lo + .012, L0[2] + .030)], 6), .0062, 9), .2, ('#4a4a54', '#6a3d2a'), .4)


def strandrope(P, r, pitch=6.5):
    """a thick rope whose three strands are seen, laid round each other along P"""
    P = A(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(8, int(L[-1] / (float(np.mean(r)) * .42))); g = np.linspace(0, L[-1], n); P = np.stack([np.interp(g, L, P[:, i]) for i in range(3)], 1); d, N, B_ = geo.frames(P); r_ = np.broadcast_to(np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(r)), np.atleast_1d(r)), n)
    return add([tube(P + (N * np.cos(a)[:, None] + B_ * np.sin(a)[:, None]) * (r_ * .50)[:, None], r_ * .56, 8) for a in (g / (np.mean(r_) * pitch) * TAU + k * TAU / 3 for k in range(3))])


def greatknot(b, P, i, R, r, c, seed=1, loose=False):
    """a big fancy knot on a rope P at its i-th point: the rope laid three times round itself; loose: the turns hang open"""
    d = P[min(i + 3, len(P) - 1)] - P[max(i - 3, 0)]; d = d / np.linalg.norm(d); u = np.cross(d, (0, 1, 0)); u /= np.linalg.norm(u); w = np.cross(u, d); t = np.linspace(0, TAU, 96)[:-1]; q = rng(seed); o = []
    for k in range(3): ph = k * .20 - .20; a = 3 * t + ph; Rr = 1 + .22 * np.cos(4 * t); Q = np.stack([np.cos(a) * Rr, np.sin(4 * t) * .62 + ph * .9, np.sin(a) * Rr], 1) * (R * (.80 if not loose else 1.1)); o.append(sweep(np.array([P[i] + d * y + u * x + w * z for x, y, z in Q]), circle(8), r * .62, closed=True))
    m = add(o); m.V[:, 1] += max(0, .0008 - m.V[:, 1].min()); b.cord(m, c); return m


@model('rx_wind_seller', turn=0, size=1.10)
def _(b):
    """the Wind-Seller: her great tarred cord, stiff from the lightning and forked like it at the end; two of its knots still hold their winds, the third is undone and the storm is getting out; a gull's wing, the bird-bone whistle and a string of the coins she was paid in"""
    RO, DK = ('#94835a', '#4e4128'), ('#7a6a48', '#3c3120'); q = rng(5); r = .0165; P = smooth_path([(-.300, .020, -.150), (-.230, .022, -.120), (-.150, .030, -.100), (-.060, .034, -.052), (.010, .036, .010), (.060, .036, .070), (.090, .040, .120)], 10); n = len(P); i1, i2 = 19, 37
    b.cord(strandrope(P, r), RO); b.cord(fray(P[0], (-1, -.35), r, 22, 3), DK)
    greatknot(b, P, i1, .046, .0125, ('#a69262', '#56472c'), 2); greatknot(b, P, i2, .050, .0125, RO, 4)
    # the fork: three strands that sprang apart, each forking again to a burnt wire end
    E = P[-1]; F_ = []; tips = []
    for pts, w in (([(0, 0, 0), (-.030, .020, .050), (-.095, .036, .095), (-.150, .040, .160)], .0100), ([(0, 0, 0), (.020, .024, .050), (.034, .040, .110), (.018, .046, .176)], .0100), ([(0, 0, 0), (.040, .016, .036), (.100, .026, .072), (.176, .030, .098)], .0100)):
        Q = smooth_path([E + p for p in pts], 8); F_.append(strandrope(Q, np.linspace(w, w * .78, 5))); D = Q[-1] - Q[-5]; D /= np.linalg.norm(D)
        for s in (-1, 1): S = np.cross(D, (0, 1, 0)) * s; Z = smooth_path([Q[-1] - D * .006, Q[-1] + D * .024 + S * .016 + (0, .004, 0), Q[-1] + D * .052 + S * .020 + (0, -.002, 0)], 5); F_.append(tube(Z, np.linspace(.0058, .0026, len(Z)), 7)); F_ += [tube([Z[-1], Z[-1] + (D * 1.0 + S * a_) * .018 + (0, .004 * k_, 0), Z[-1] + (D * 1.2 + S * a_ * 1.5) * .034], [.0024, .0016, .0004], 5) for k_, a_ in enumerate((-.5, .1, .7))]; tips.append(Z[-1] + D * .02)
    b.cord(low(add(F_)), RO); [sparks(b, t, 5, .026, .0011, k + 3, up_=.4) for k, t in enumerate(tips) if k in (0, 3, 5)]; b.lights += [(tuple(tips[k] + (0, .03, 0)), '#ffe27a', .22) for k in (0, 3, 5)]
    b.cord(add([ringy((0, 0, 0), r * 1.12, .0040, 'y', 18).place(P[k], *(lambda d, u: (u, d, np.cross(u, d)))(*(lambda d: (d, np.cross(d, (0, 1, 0)) / np.linalg.norm(np.cross(d, (0, 1, 0)))))((P[k + 1] - P[k - 1]) / np.linalg.norm(P[k + 1] - P[k - 1])))) for k in (n - 6, n - 5, n - 4, n - 3)]), DK)
    # the third knot, undone: its own length of cord, the turns fallen open, light leaving it
    K = smooth_path([(.020, .012, -.215), (.060, .012, -.190), (.120, .014, -.196), (.170, .024, -.150), (.150, .034, -.090), (.095, .030, -.080), (.066, .022, -.125), (.098, .016, -.176), (.168, .030, -.192), (.214, .024, -.140), (.206, .014, -.070), (.232, .012, -.020), (.286, .012, -.006)], 8); b.cord(strandrope(K, .0125), ('#a69262', '#56472c')); b.cord(add([fray(K[0], (-1, -.4), .0125, 14, 5), fray(K[-1], (1, .3), .0125, 14, 6)]), DK)
    q = rng(8); BO = []
    for k, (a, l) in enumerate(((.4, .120), (1.5, .150), (2.6, .110), (-.5, .100))):
        p = A((.130, .034, -.128)); Z = [p]
        for j in range(6): a += q.normal() * .55; Z.append(Z[-1] + A((np.cos(a) * l / 6, .012 * (1.2 - j * .2) + .004, np.sin(a) * l / 6 * .8)))
        BO.append(tube(A(Z), np.linspace(.0036, .0006, 7), 5)); BO.append(tube(A([Z[3], Z[3] + (.018 * np.cos(a + 1), .008, .018 * np.sin(a + 1)), Z[3] + (.030 * np.cos(a + .6), .004, .030 * np.sin(a + .6))]), [.0020, .0014, .0004], 5))
    b.glow(add(BO), '#ffe9a0', 1.8, ink=.25); b.lights.append(((.130, .09, -.13), '#ffe27a', .60))
    # a gull's wing, tied to the cord by a thong
    k0 = len(b.parts); G1, G2, G3 = [], [], []
    def quill(p, a, l, w, y): D = A((np.cos(a), 0, np.sin(a))); S = A((-D[2], 0, D[0])); m = thick(grid(lambda u, v: tuple(p[k] + D[k] * u * l + S[k] * ((v - .45) * w * np.minimum(1, u * 5 + .25) * np.sqrt(np.clip(1.02 - u ** 5, 0, 1)) + .14 * l * u * u) + (0, 1, 0)[k] * (y + .004 * np.sin(u * 3) - .006 * np.abs(v - .45) * 2) for k in range(3)), 16, 6), .0016); return m
    for k in range(9): m = quill(A((-.004 - k * .010, 0, .004 * k)), np.radians(196 - k * 13), .175 - .010 * k, .030, .010 + .0016 * k); a_, c_ = split(m, lambda v, k=k: np.hypot(v[:, 0] + .004 + k * .010, v[:, 2] - .004 * k) - (.128 - .008 * k)); G1.append(a_); G3.append(c_)
    for k in range(9): G2.append(quill(A((-.002 - k * .009, 0, .004 * k)), np.radians(192 - k * 12), .084 - .004 * k, .024, .026 + .0010 * k))
    b.add(low(add(G1)), 'hide', '#b6bcc0', '#666c72', shine=.15, ink=.8); b.add(low(add(G3)), 'hide', '#33353c', '#16171b', shine=.2, ink=.6); b.add(add(G2), 'hide', '#dcdedc', '#8e9294', shine=.15, ink=.8); b.add(body(lambda p: smin(s_cap(p, (.030, .026, -.006), (-.030, .030, .012), .013, .015), s_cap(p, (-.030, .030, .012), (-.088, .028, .036), .015, .009), .012) + .0030 * noise(p * 70, 3), (-.106, .006, -.030), (.050, .052, .058), .0036), 'hide', '#e6e6e2', '#96989a', shine=.15); laid(b, k0, lambda m: m.scale(1.12).rot('y', -8).move(-.120, 0, .070)); b.leather(tube(smooth_path([(-.090, .034, .062), (-.052, .050, .034), (-.026, .058, -.004), (-.020, .040, -.032)], 6), .0034, 6), ('#5a4030', '#2e1f16'))
    # the whistle and the string of coins
    W = A((-.215, 0, -.220)); T = lambda m: m.rot('y', 18).move(*W); b.bone(T(body(lambda p: smin(s_cap(p, (-.042, .010, 0), (.040, .010, 0), .0078, .0088), s_ell(p, (.046, .010, 0), (.012, .0100, .0118)), .01) + .0008 * noise(p * 90, 2), (-.056, -.001, -.016), (.062, .024, .016), .0024)), ('#dccfa6', '#8a7a52')); b.paint(T(add([ball(.0030, .0012, .0034, 9).move(x, .0186, 0) for x in (-.012, .006, .022)] + [box(-.040, -.030, .0150, .0190, -.0040, .0040, .0008)])), '#3a2c18', ink=0)
    CS = smooth_path([(-.110, .044, -.112), (-.128, .012, -.170), (-.090, .006, -.225), (-.020, .006, -.240), (.010, .006, -.232)], 9); b.cord(rope(CS, .0030, 0), DK); b.brass(add([low(lathe([(.0130, 0), (.0133, .0012), (.0128, .0026), (.0100, .0028), (.0096, .0022), (.0001, .0022)], 18, crease=.8).rot('z', a).rot('x', c).move(*(CS[i] + (0, .004, 0)))) for i, a, c in ((12, 40, 20), (16, 20, -10), (20, 10, 14), (24, -8, 6), (28, 12, -12), (32, 6, 8))]), .1, ('#c89a40', '#6a4a1c')); b.weed([P[8] + (0, .014, 0), P[8] + (.012, .004, -.026), (-.226, .005, -.182), (-.236, .004, -.205)], .010, 3, ('#5a6a34', '#2e3a1c'))


GOLDB = ('#b98a38', '#5e421a')
def plate(b, m, c=GOLDB, seed=3, **k):
    """hammered bronze plate, sooty in its hollows, no line in it"""
    m.T = m.V.copy(); a, s_ = split(m, lambda v: .52 - noise(v * 20, seed) - .5 * noise(v * 52, seed + 1)); b.brass(s_, 0, c, **k) if s_ is not None else None; b.brass(a, .2, (tone(c[0], .92, .66), tone(c[1], 1, .7)), **{**k, 'ink': .12, 'shine': .5}) if a is not None and len(a.F) else None


@model('rx_anvil_titan', turn=0, size=1.12)
def _(b):
    """the Anvil Titan: its riveted bronze fist, torn off at the wrist and still shut round the haft of the great hammer; the hammer's face red from the last blow, cracked, the fire going out in the cuff"""
    HY = .078; IR = ('#5a5d68', '#5a3a2c'); q = rng(3)
    # hammer: a waisted block, a collar at each end, one face still hot
    z = np.linspace(-.165, .165, 45); wx = .058 + .030 * np.abs(z / .165) ** 2.2; wy = .050 + .024 * np.abs(z / .165) ** 2.2; sec = [(-1, -.72), (-.72, -1), (.72, -1), (1, -.72), (1, .72), (.72, 1), (-.72, 1), (-1, .72)]; hd = sub(sweep(np.stack([0 * z, 0 * z + HY, z], 1), sec, np.stack([wx, wy], 1), up=(0, 1, 0), crease=.9), 1); roughen(hd, .0016, 30, 3); hd.T = hd.V.copy()
    heat = lambda v: v[:, 2] + .128 + .012 * noise(v * 30, 5); hot, cold = split(hd, heat); rest_ = hot
    for th_, c_, p_ in ((-.138, '#5a1c0c', .5), (-.146, '#9a300c', .75), (-.154, '#d4500e', 1.0)): rest_, x_ = split(rest_, lambda v, th_=th_: v[:, 2] - th_ + .007 * noise(v * 40, 4)); b.glow(x_, c_, p_, ink=.8) if x_ is not None and len(x_.F) else None
    rest_ = sub(rest_, 2); cr_ = lambda v: noise(v * 26, 9) + .55 * noise(v * 70, 10); k1, rest_ = split(rest_, lambda v: .52 - cr_(v)) if False else split(rest_, lambda v: cr_(v) + .34); b.glow(k1, '#c4460e', .95, ink=.12) if k1 is not None else None; k2, k3 = split(rest_, lambda v: cr_(v) - .30 + 1.6 * np.maximum(np.abs(v[:, 0]) / .088, np.abs(v[:, 1] - HY) / .074) ** 3 * .35); b.glow(k3, '#f5821f', 1.15, ink=.10) if k3 is not None else None; b.glow(k2, '#ffb24a', 1.35, ink=.10) if k2 is not None else None
    b.iron(cold, 0, ('#4a4d58', '#2c2628'), .15, ham=9, shine=.32, gloss=20); WY = lambda z_: .050 + .024 * abs(z_ / .165) ** 2.2; WX = lambda z_: .058 + .030 * abs(z_ / .165) ** 2.2; on = lambda p: A((np.clip(p[0], -.72 * WX(p[2]), .72 * WX(p[2])), HY + WY(p[2]) + .0012, np.clip(p[2], -.118, .120))); b.paint(add([burn((.050, 0, .008), 3.0, .100, .0042, 4, lambda p: on(p) - (0, .0010, 0), 3), burn((-.020, 0, .070), 1.2, .050, .0030, 8, lambda p: on(p) - (0, .0010, 0), 2)]), '#15110f', ink=0, shine=0); b.glow(add([burn((.050, 0, .008), 3.0, .100, .0020, 4, lambda p: on(p) + (0, .0022, 0), 3), burn((-.020, 0, .070), 1.2, .050, .0014, 8, lambda p: on(p) + (0, .0022, 0), 2)]), '#ffc876', 1.5, ink=0)      # the storm's burns run out from the haft
    b.iron(add([sub(sweep(np.stack([0 * z_, 0 * z_ + HY, z_], 1), sec, np.stack([0 * z_ + a, 0 * z_ + c], 1), up=(0, 1, 0), crease=.9), 0) for z_, a, c in ((np.array([.128, .150]), .0905, .0765), (np.array([-.050, -.036]), .066, .058), (np.array([.036, .050]), .066, .058))]), .1, IR, .5)
    k_ = len(b.parts); b.glow(low(add([tube([(x, y, -.166), (x + .001, y - .010, -.170), (x, y - l, -.168)], [.0070, .0060, .0052], 8) for x, y, l in ((-.050, .040, .026), (-.010, .030, .022), (.040, .034, .028))])), '#e8641a', 1.0, ink=.7); b.grains([(-.040, 0, -.200), (.020, 0, -.215), (.070, 0, -.196)], (.018, .024, .014), .005, ('#2c2a2c', '#141214'), 40, .0036, 4, 'stone', .7); b.glow(add([low(ball(r, r * .5, r, 8, r * .2, j).move(x, r * .4, z_)) for j, (x, z_, r) in enumerate(((-.030, -.206, .0075), (.030, -.224, .0060), (.066, -.200, .0050)))]), '#ff8a28', 1.2, ink=.4)
    # haft: a squared oak beam with iron straps, broken off behind the fist
    ha = beam([(.050, HY, 0), (.220, HY, .002), (.430, HY, 0)], .0270, .0270, 5, 12, .0014); b.wood(ha, ('#6e4e32', '#382414'), 2.2, .4); snapped(b, (.430, HY, 0), (1, 0, 0), .027, .024, ('#8a6844', '#4a3220'), .060, 9, 4); b.iron(add([box(.056, .150, HY - .0315, HY + .0315, -.0125, .0125, .002, (6, 1, 1)), box(.056, .150, HY - .0125, HY + .0125, -.0320, .0320, .002, (6, 1, 1)), rbox(.022, .070, .070, .004).move(.076, HY, 0), rbox(.018, .064, .064, .004).move(.392, HY, 0)]), .1, IR, .5); b.steel(rivets([(x, HY + .0315, 0) for x in (.098, .118, .138)], .0052), 0, ('#8e92a0', '#4a4a54'))
    # the fist, its back on the floor, the fingers over the haft toward us
    FX = [.186, .2335, .281, .327]; W = [.0232, .0240, .0236, .0205]; R_ = [.0600, .0630, .0615, .0570]; C0 = A((0, HY, .002)); pt = lambda x, a, r: C0 + (x, np.sin(np.radians(a)) * r, np.cos(np.radians(a)) * r)
    KN, RV, RU = [], [], []
    for j, (x, w, R0) in enumerate(zip(FX, W, R_)):
        jo = [-38, 34, 100, 168]; seg = []
        for i in range(3):
            a0, a1 = jo[i] + 5, jo[i + 1] - 5; P0, P1 = pt(x, a0, R0), pt(x, a1, R0 * (1, 1, .94)[i]); mid = (P0 + P1) / 2; ax = P1 - P0; L = np.linalg.norm(ax); ax = ax / L; out = mid - C0 - (x, 0, 0); out = out - ax * (out @ ax); out /= np.linalg.norm(out); th = (.0205, .0195, .0180)[i]; m = rbox(w * 1.94, th * 2, L * 1.02, .0080, (4, 4, 5), .0008, j * 3 + i, 30, crease=.7); y_ = m.V[:, 1].copy(); m.V[:, 1] += np.where(y_ > 0, .0060 * (1 - (m.V[:, 0] / w) ** 2), 0); m.V[:, 0] *= 1 - .06 * i; m.place(mid, (1, 0, 0), out, ax); seg.append(m); RV += [mid + out * (th + .0052) + ax * L * s for s in (-.30, .30)] if i < 2 else []; RU += [out, out] if i < 2 else []
        plate(b, add(seg), seed=j + 3); [KN.append(ball(w * .98, .0200, .0180, 16).move(*pt(x, a, R0 * 1.0))) for a in jo[1:3]]
        plate(b, sub(ball(w * .82, .0170, .0170, 14).move(*pt(x, 166, R0 * .97)), 0), seed=j)
    b.brass(add(KN), 0, ('#8a6428', '#40290f'), shine=.8); b.brass(rivets(RV, .0042, RU), 0, ('#e0b45a', '#7a581e'), ink=.6)
    # palm, heel, thumb
    pm = lambda p: smin(smin(s_box(p, (.258, .030, .012), (.092, .026, .070), .016), s_box(p, (.258, .056, -.066), (.086, .040, .030), .020), .030), s_box(p, (.258, .046, .070), (.090, .020, .020), .014), .02); pa = low(body(pm, (.140, -.002, -.125), (.376, .120, .110), .0056, crease=.6)); plate(b, pa, seed=8)
    TP = [A((.176, .058, -.082)), A((.160, .108, -.088)), A((.186, .148, -.060)), A((.236, .160, -.036))]; th = []
    for i, (a, c, w) in enumerate(((TP[0], TP[1], .0250), (TP[1], TP[2], .0235), (TP[2], TP[3], .0215))): ax = c - a; L = np.linalg.norm(ax); ax /= L; out = (a + c) / 2 - A((.215, .085, -.030)); out -= ax * (out @ ax); out /= np.linalg.norm(out); m = rbox(w * 1.9, .040 - .003 * i, L * 1.04, .0090, (4, 4, 5), .0008, 30 + i, 30, crease=.7); m.V[:, 1] += np.where(m.V[:, 1] > 0, .0050 * (1 - (m.V[:, 0] / w) ** 2), 0); m.place((a + c) / 2, np.cross(out, ax), out, ax); th.append(m)
    plate(b, add(th), seed=14); b.brass(add([ball(.0240, n=16).move(*TP[1]), ball(.0225, n=16).move(*TP[2])]), 0, ('#8a6428', '#40290f'), shine=.8)
    # the cuff: three lames over one another, the last torn open, the fire inside it dying
    ce = lambda z_, y=.062: A((.258, y, z_)); el = [(np.cos(c) * 1.0, np.sin(c) * .74) for c in np.linspace(0, TAU, 41)[:-1]]
    def lame(z0, z1, r0, r1, seed, torn=0): 
        def g(u, v): a = v * TAU; r = r0 + (r1 - r0) * u; zz = z0 + (z1 - z0) * u - torn * u * (.5 + .5 * np.sin(a * 5 + 1) * np.sin(a * 11)) * .034; return .258 + np.cos(a) * r, np.maximum(.062 + np.sin(a) * r * .76, .0035), zz
        m = grid(g, 12, 90); v = np.cross(m.V[m.F[300, 1]] - m.V[m.F[300, 0]], m.V[m.F[300, 2]] - m.V[m.F[300, 0]]) @ (m.V[m.F[300, 0]] - ce(z0)); m.F = m.F if v > 0 else m.F[:, ::-1]; return thick(m, .0065)
    plate(b, lame(-.078, -.128, .074, .084, 1), seed=20); plate(b, lame(-.118, -.170, .078, .086, 2), seed=22); plate(b, lame(-.160, -.216, .080, .090, 3, 1), seed=24); b.brass(add([tube(np.array([(.258 + np.cos(a) * r, max(.062 + np.sin(a) * r * .76, .006), z_) for a in np.linspace(0, TAU, 61)[:-1]]), .0052, 8, closed=True) for r, z_ in ((.0850, -.126), (.0870, -.168))]), 0, ('#d8a848', '#6e4e1c')); b.brass(rivets([(.258 + np.cos(a) * r, .062 + np.sin(a) * r * .76, z_) for r, z_ in ((.0815, -.112), (.0840, -.152)) for a in np.radians((20, 50, 80, 110, 140, 165))], .0052, [(np.cos(a), np.sin(a), 0) for _ in (0, 1) for a in np.radians((20, 50, 80, 110, 140, 165))]), 0, ('#e0b45a', '#7a581e'), ink=.6)
    em = lathe([(.0001, 0), (.070, .004), (.071, .010)], 40).rot('x', -90).scale(1, .76, 1).move(.258, .062, -.166); b.glow(em, '#b8400e', .85, ink=0); b.add(add([low(lump((.258 + x, .030 + .010 * (k % 3), -.176 - .010 * (k % 2)), r_, k + 3)) for k, (x, r_) in enumerate(((-.044, .020), (-.018, .024), (.012, .021), (.040, .022), (-.030, .016), (.026, .016)))]), 'stone', '#2a2424', '#120e0e', (0, .5, 0), shine=.2); b.glow(add([ball(.0075, .006, .006, 9, .0015, k).move(.258 + x, y, -.186) for k, (x, y) in enumerate(((-.030, .052), (.004, .056), (.030, .050), (.050, .038)))]), '#ff9a38', 1.3, ink=0)
    b.iron(add([tube(smooth_path([(.258 + x, y, -.165), (.258 + x * 1.1, y + .004, -.205), (.258 + x * 1.3 + dx, max(y - .020, .008), -.238)], 6), .0070, 9) for x, y, dx in ((-.052, .070, -.010), (.050, .078, .012), (.012, .094, .004))]), .15, ('#5a5d68', '#5a3a2c'), .5)      # the rods that moved the hand
    b.lights += [((.258, .10, -.23), '#ff7a28', .5), ((0, .10, -.21), '#ff7a28', .55)]; laid(b, 0, lambda m: m.move(-.170, 0, .0)); b.lights = [((p[0] - .170, p[1], p[2]), c, k) for p, c, k in b.lights]


def cells(v, fr, seed=3):
    """distance to the nearest seam of a crazed clay: small in the seams. v: (n, 2) on the surface"""
    from scipy.spatial import cKDTree
    q = rng(seed); lo, hi = v.min(0) - .1, v.max(0) + .1; st = 1 / fr; X, Y = np.meshgrid(np.arange(lo[0], hi[0], st), np.arange(lo[1], hi[1], st)); P = np.stack([X.ravel(), Y.ravel()], 1) + q.uniform(-.42, .42, (X.size, 2)) * st; d, _ = cKDTree(P).query(v, 2); return d[:, 1] - d[:, 0]


@model('rx_crucible', turn=0, size=.92)
def _(b):
    """the Crucible: its mouth and pouring lip, broken off the pot, brick-hard clay in iron bands with the fire still in the seams; the last of the bell metal has set in a tongue from the lip to the floor"""
    R0, R1, L = .182, .150, .225; CY = .168; RR = lambda t: R0 + (R1 - R0) * t; brk = lambda a: L * (.86 + .11 * np.sin(a * 2 + 1) + .07 * np.sin(a * 5) + .05 * np.sin(a * 11 + 2)); SA = -np.pi / 2      # local: axis z, mouth at z = 0 toward us, the lip at the lowest point
    sp = lambda a: np.exp(-(((a - SA + np.pi) % TAU - np.pi) / .27) ** 2)
    def pt(a, t, dr):                      # a round the pot, t 0..1 from the mouth to the break
        z = t * brk(a); r = RR(z / L) + dr; k = sp(a) * np.clip(1 - z / .11, 0, 1) ** 1.6; return A(np.stack([np.cos(a) * r * (1 + 0 * k), np.sin(a) * r - k * .030, z - k * .060], -1))
    n, h = 300, 64; prof = [(t, 0.) for t in np.linspace(0, 1, h)] + [(1, -.012), (1, -.026)] + [(t, -.030) for t in np.linspace(1, 0, 24)] + [(0, -.022), (-.012, -.014), (-.012, -.005)]; A_ = np.linspace(0, TAU, n + 1)[:-1]; m_ = len(prof); V = np.concatenate([pt(A_, np.full(n, t), dr) for t, dr in prof]); i = np.arange(m_ * n); j = i - i % n + (i + 1) % n; k2 = (i + n) % (m_ * n); l2 = (j + n) % (m_ * n); F = np.concatenate([np.stack([i, j, l2], 1), np.stack([i, l2, k2], 1)]); m = Mesh(V, F, crease=.6); m.F = F if np.sum(np.cross(V[F[:, 0]], V[F[:, 1]]) * V[F[:, 2]]) > 0 else F[:, ::-1]
    T_ = np.concatenate([np.stack([A_ * .17, np.full(n, t * .2), np.full(n, dr)], 1) for t, dr in prof]); inn = np.concatenate([np.full(n, dr) for t, dr in prof]); rw = np.tile(np.arange(m_ * n) // n, 2); d_ = A([q_[1] for q_ in prof]); vi = (d_[rw] < -.0259) & (d_[(rw + 1) % m_] < -.0259); sh = Mesh(m.V, m.F[~vi], T_, crease=.6); inside = Mesh(m.V, m.F[vi], T_, crease=.3)
    uv = lambda v: np.stack([np.arctan2(v[:, 1], v[:, 0]) * .17, v[:, 2]], 1); sh = sub(sh, 1); sh.T = sh.V.copy(); c_ = cells(uv(sh.V), 21, 5); rr = np.hypot(sh.V[:, 0], sh.V[:, 1]); up_ = sh.V * 1.0; bulge = np.clip(c_ / .014, 0, 1) ** .6 * .0042; sh.V[:, :2] *= (1 + (bulge - .002) / np.maximum(rr, 1e-6))[:, None]
    hz = lambda v: np.clip((v[:, 2] - .040) / .10, 0, 1) + .5 * noise(v * 9, 6); hot, clay = split(sh, lambda v: cells(uv(v), 21, 5) - .0024 - .0034 * np.clip(hz(v), 0, 1)); g1, g0 = split(hot, lambda v: .32 - hz(v)); b.add(g0, 'stone', '#1a1412', '#0c0908', (0, .4, 0), shine=.1, ink=.2) if g0 is not None else None; b.glow(g1, '#ff8a22', 1.25, ink=.25) if g1 is not None else None; c1, c2 = split(clay, lambda v: noise(v * 13, 8) + .3); b.add(c2, 'stone', '#6a5a50', '#352a26', (0, .7, 0), shine=.18, ink=.6); b.add(c1, 'stone', '#54463f', '#29201d', (0, .7, 0), shine=.18, ink=.2) if c1 is not None else None
    it = inside; it.T = it.V.copy(); gl = lambda v: v[:, 1] * 1.0 + .55 * v[:, 2] + .014 * noise(v * 20, 4) + .016 * np.sin(np.arctan2(v[:, 1], v[:, 0]) * 17 + 5 * noise(v * 9, 5)) + .012 * noise(np.stack([np.arctan2(v[:, 1], v[:, 0]) * 9, v[:, 2] * 8, 0 * v[:, 0]], 1), 7); r_ = it
    for th_, c, p in ((.070, '#24100a', .28), (.026, '#481a0c', .42), (-.020, '#7a2a0c', .60), (-.062, '#b8480f', .85)): r_, x = split(r_, lambda v, th_=th_: gl(v) - th_) if r_ is not None else (None, None); b.glow(x, c, p, ink=.35) if x is not None and len(x.F) else None
    b.glow(r_, '#f08220', 1.1, ink=.35) if r_ is not None and len(r_.F) else None
    # the bands, a rivet every hand's breadth, one seam burst; the rim's ring
    IR = ('#565a66', '#6a3e2a')
    for zc, w, a0, a1 in ((.052, .0125, -np.pi, np.pi), (.118, .0135, -2.9, 2.75)):
        a = np.linspace(a0, a1, 120); lift = .030 * np.clip((a - 2.35) / .4, 0, 1) ** 1.5 * (zc > .1); P = np.stack([np.cos(a) * (RR(zc / L) + .0085 + lift), np.sin(a) * (RR(zc / L) + .0085 + lift) - .030 * sp(a) * max(1 - zc / .11, 0) ** 1.6, 0 * a + zc - .06 * sp(a) * max(1 - zc / .11, 0) ** 1.6], 1); U = np.stack([np.cos(a), np.sin(a), 0 * a], 1); V = np.concatenate([[p + u * dr + A((0, 0, dz)) for dr, dz in ((-.004, -w), (.0045, -w), (.0045, w), (-.004, w))] for p, u in zip(P, U)]); nn = len(P); F = np.array([t for i in range(nn - 1) for j in range(4) for t in ((i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4), (i * 4 + j, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j))] + [(0, 2, 1), (0, 3, 2), (nn * 4 - 4, nn * 4 - 3, nn * 4 - 2), (nn * 4 - 4, nn * 4 - 2, nn * 4 - 1)]); bm = Mesh(V, F, crease=.9); o = np.cross(V[F[8, 1]] - V[F[8, 0]], V[F[8, 2]] - V[F[8, 0]]); 
        e_ = (V[F].mean(1) - P[np.minimum(np.arange(len(F)) // 8, nn - 1)]); s_ = np.sum(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])[:8 * (nn - 1)] * U[np.arange(8 * (nn - 1)) // 8] * (np.arange(8 * (nn - 1)) % 8 // 2 == 1)[:, None]); bm.F = F if s_ > 0 else F[:, ::-1]; rusty(b, sub(bm, 1), IR, .1, 5 + int(zc * 100)); sel = np.arange(5, nn - 3, 9); b.steel(rivets(P[sel] + U[sel] * .0045, .0058, U[sel]), 0, ('#8e92a0', '#4a4a54'))
    # the trunnion on one side, two links of the crane chain welded to it
    b.iron(add([lathe([(.0400, 0), (.0420, .004), (.0420, .012), (.0300, .016), (.0300, .034), (.0260, .038), (.0001, .038)], 28).place((RR(.4) * np.cos(.62) + .002, RR(.4) * np.sin(.62) + .001, .086), np.cross((np.cos(.62), np.sin(.62), 0), (0, 0, 1)), (np.cos(.62), np.sin(.62), 0), (0, 0, 1))]), .1, ('#6a6e7a', '#6a3e2a'), .5)
    lv = -.112; up_l = A((0, np.cos(np.radians(15)), -np.sin(np.radians(15)))); po = body(lambda p: smax(smax(np.hypot(p[..., 0], p[..., 1]) - (RR(p[..., 2] / L) - .026), p @ up_l - lv - .0022 * noise(p * 34, 4), .006), p[..., 2] - .160 + .020 * noise(p * 22, 5), .012), (-.17, -.20, -.004), (.17, .02, .20), .0056); sk = lambda v: noise(v * 26, 11) + .5 * noise(v * 70, 12) - .05 + 2.2 * (v[:, 2] - .060); q0, q1 = split(po, lambda v: sk(v)); b.glow(q0, '#ffb646', 1.3, ink=.2) if q0 is not None else None; b.brass(q1, .2, ('#8a5a2a', '#3e2612'), shine=.6, ink=.3) if q1 is not None else None      # what was left in it, skinned over
    # the pour, set: a rope of bronze from the lip, a tongue on the floor
    laid(b, 0, lambda m: m.rot('x', 15).rot('y', -24)); lo = min(m.V[:, 1].min() for m, *_ in b.parts[:]); laid(b, 0, lambda m: m.move(.040, -lo + .030, .010)); lip = Mesh([pt(np.array([SA]), np.array([0.]), -.018)[0]], np.zeros((0, 3), int)).rot('x', 15).rot('y', -24).move(.040, -lo + .030, .010).V[0]
    dr_ = A((-np.sin(np.radians(-24)) * -1, 0, -np.cos(np.radians(24)))); f = lambda p: smin(np.min([s_cap(p, a_, c_, r0, r1) for a_, c_, r0, r1 in ((lip - dr_ * .100 + (0, .026, 0), lip - dr_ * .010 + (0, .006, 0), .012, .026), (lip - dr_ * .010 + (0, .006, 0), lip + dr_ * .026 + (0, -.012, 0), .026, .026), (lip + dr_ * .026 + (0, -.012, 0), A((lip[0], .016, lip[2])) + dr_ * .062, .026, .030))], 0), np.min([s_ell(p, A((lip[0], .006, lip[2])) + dr_ * u + A((-dr_[2], 0, dr_[0])) * v, (r_, .0175, r_ * .86)) for u, v, r_ in ((.070, .0, .066), (.120, .022, .056), (.166, .012, .040), (.092, -.044, .038), (.150, -.030, .030), (.204, .030, .024), (.044, .050, .034))], 0), .026) + .0022 * noise(p * 60, 3) + .0016 * np.sin(np.hypot(p[..., 0] - lip[0], p[..., 2] - lip[2]) * 210 + 3 * noise(p * 14, 5)) * (p[..., 1] < .03)
    X0 = np.minimum(lip, lip + dr_ * .24) - .11; X1 = np.maximum(lip, lip + dr_ * .24) + .11; X0[1], X1[1] = -.002, lip[1] + .06; tg = low(body(f, X0, X1, .0050)); D = lambda v: (v - lip) @ dr_ + .25 * (lip[1] - v[:, 1]) + .010 * noise(v * 30, 6); r_ = tg
    for th_, c, p in ((-.022, '#ffc25a', 1.35), (.012, '#f08a26', 1.1), (.040, '#b8500f', .85)): x, r_ = split(r_, lambda v, th_=th_: D(v) - th_) if r_ is not None else (None, None); b.glow(x, c, p, ink=.5) if x is not None and len(x.F) else None
    b.brass(r_, .1, ('#b07a34', '#5a3a18'), shine=1.1); b.brass(add([low(ball(r_, r_ * .62, r_ * .9, 14, r_ * .10, k).move(lip[0] + dr_[0] * u - dr_[2] * v, r_ * .5, lip[2] + dr_[2] * u + dr_[0] * v)) for k, (u, v, r_) in enumerate(((.244, .052, .0105), (.226, -.030, .0085), (.110, .100, .0090), (.070, -.098, .0100), (.262, .018, .0060)))]), 0, ('#b07a34', '#5a3a18'))
    b.lights += [(tuple(lip + dr_ * .06 + (0, .05, 0)), '#ff8a30', .7), ((.04, .20, -.02), '#ff8a30', .35)]
    b.add(low(add([lump((x, 0, z), r_, s) for x, z, r_, s in ((.215, .110, .024, 3), (.236, .066, .015, 5), (-.150, .110, .020, 6))])), 'stone', '#5a4c44', '#2c2420', (0, .7, 0), shine=.15)


@model('rx_storm_catcher', turn=0, size=1.10)
def _(b):
    """the Storm-Catcher: the head of the spire he would not let go of, wrenched off: the riveted crossbar, the rod with its fused black knob still spitting, and the two copper cables with the iron clamps that bolted them to his arms, burst open"""
    IR = ('#505664', '#6a4230'); CU, CD = ('#d08058', '#6e3420'), ('#9a5638', '#4a2418'); y = .040; xs = np.linspace(-.255, .255, 41); zb = .130
    hh = .0310 - .0130 * np.abs(xs / .255) ** 1.6; V = [];  P = np.stack([xs, 0 * xs + y, 0 * xs + zb], 1); br = sweep(P, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([hh, 0 * xs + .0200], 1), up=(0, 1, 0), crease=.9); rusty(b, sub(br, 1), IR, -.02, 4, ham=9)
    b.iron(add([sweep(P + (0, sy * .0215, 0), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([hh + .0060, 0 * xs + .0042], 1), up=(0, 1, 0), crease=.9) for sy in (-1, 1)]), .1, ('#5e6472', '#6a4230'), .5); b.steel(rivets([(x, y + .0257, zb) for x in np.linspace(-.228, .228, 13) if abs(x) > .03], .0062), 0, ('#8e92a0', '#4a4a54')); b.steel(rivets([(x, y, zb - .031 + .013 * abs(x / .255) ** 1.6 - .0002) for x in np.linspace(-.220, .220, 9)], .0052, (0, 0, -1)), 0, ('#8e92a0', '#4a4a54'))
    # the rod: a socket, copper, the knob of slag
    b.iron(low(add([rbox(.072, .064, .040, .005, crease=.85).move(0, y, zb + .040), lathe([(.0230, 0), (.0230, .022), (.0180, .026)], 20).rot('x', 90).move(0, y, zb + .056)])), .1, ('#5e6472', '#6a4230'), .5); ro = tube(smooth_path([(0, y, zb + .060), (.004, y + .002, zb + .110), (.016, y + .006, zb + .160)], 8), np.linspace(.0150, .0110, 17), 14); h_, c_ = split(ro, lambda v: zb + .132 + .008 * noise(v * 60, 3) - v[:, 2]); b.copper(c_, CU); b.glow(h_, '#ff8a30', 1.1, ink=.6) if h_ is not None else None; b.copper(add([ringy((0, 0, 0), .0165, .0040, 'z', 20).move(.001 + .0004 * k, y + .001, zb + .078 + .0082 * k) for k in range(3)]), CD)
    K0 = A((.022, y + .010, zb + .186)); kn = low(ball(.0340, .0290, .0300, 9, .0090, 4).move(*K0)); kn.crease = .9; kn = sub(kn, 2); cracked(b, kn, lambda m: b.add(m, 'stone', '#2c2826', '#110e0e', (0, .5, 0), shine=.6, gloss=16), 34., .07, 5); sparks(b, K0 + (.004, .012, .018), 20, .070, .0020, 4, up_=1.0, gap=.9); b.lights.append((tuple(K0 + (0, .06, -.01)), '#ffd070', .75))
    # what is left of the spire under the bar: two iron legs, cross-braced, bent and torn off
    LG = lambda s: smooth_path([(s * .046, .028, zb - .020), (s * .047, .026, zb - .070), (s * .049, .023, zb - .120), (s * .051 + .004, .019, zb - (.165 if s < 0 else .150)), (s * .052 + .012, .015, zb - (.232 if s < 0 else .176))], 8)
    for s in (-1, 1): Q = LG(s); b.iron(sweep(Q, [(-1, -1), (1, -1), (1, -.45), (-.45, -.45), (-.45, 1), (-1, 1)] if s < 0 else [(1, -1), (1, 1), (.45, 1), (.45, -.45), (-1, -.45), (-1, -1)], np.stack([0 * Q[:, 0] + .0135, 0 * Q[:, 0] + .0120], 1), up=(0, 1, 0), crease=.9), .1, ('#5c6a80', '#6a4230'), .5); d = Q[-1] - Q[-3]; snapped(b, Q[-1], d, .013, .010, ('#8a93a4', '#4a5060'), .022, 5, 3 + s)
    a_, c_ = LG(-1), LG(1); b.iron(add([tube([a_[i] + (0, .008, 0), c_[j] + (0, .008 + .006 * k, 0)], .0058, 8) for k, (i, j) in enumerate(((4, 16), (12, 5), (15, 25), (22, 17)))] + [box(-.066, .066, .012, .026, zb - .100, zb - .078, .002), box(-.066, .070, .010, .024, zb - .158, zb - .138, .002)]), .15, ('#5c6a80', '#6a4230'), .5); b.steel(rivets([(x, .026, zb - .089) for x in (-.050, .050)] + [(x, .024, zb - .148) for x in (-.050, .054)] + [(0, .024, zb - .089)], .0060), 0, ('#8e92a0', '#4a4a54')); b.iron(add([tube([(s * .036, y, zb - .030), (s * .180, y, zb - .016)], .0052, 8) for s in ()] or [ball(.0001)]), 0, IR)
    # the coils on the bar's ends and the cables that ran down to his hands
    for s, PT in ((-1, [(-.236, .040, .096), (-.268, .024, .046), (-.270, .017, -.030), (-.200, .017, -.098), (-.096, .017, -.112), (-.020, .017, -.158)]), (1, [(.236, .040, .096), (.268, .026, .046), (.262, .017, -.016), (.300, .017, -.070), (.276, .017, -.140)])):
        b.copper(add([ringy((s * .236, y, zb + dz), .0350 - .0015 * abs(k - 2), .0074, 'z', 28) for k, dz in enumerate((-.032, -.016, 0, .016, .032))]), CU); Q = smooth_path(PT, 9); b.copper(strandrope(Q, .0125), CD if s < 0 else CU); e = Q[-1]; d = Q[-1] - Q[-5]; d /= np.linalg.norm(d); u = np.cross(d, (0, 1, 0)); u /= np.linalg.norm(u)
        i = len(Q) - 16; dd = Q[i + 1] - Q[i - 1]; dd /= np.linalg.norm(dd); uu = np.cross(dd, (0, 1, 0)); uu /= np.linalg.norm(uu); b.copper(low(add([ringy((0, 0, 0), .0190, .0058, 'y', 22).place(Q[i + k], uu, dd, np.cross(uu, dd)) for k in (-3, -1, 1, 3)])), CU)
        # the clamp: two half rings on a hinge, sprung wide, bolt lugs at their ends; frayed copper comes out where his hand was
        FR = add([curl([e - d * .004 + u * (k - 3) * .0024, e + d * .024 + u * (k - 3) * .0060 + (0, .004 * (k % 3), 0), e + d * (.044 + .010 * (k % 2)) + u * (k - 3) * .0110 + (0, -.004, 0)], .0030, .0014, 6) for k in range(7)]); b.copper(low(FR), CU, ink=.7); sparks(b, e + d * .040 + (0, .006, 0), 7, .034, .0014, 7 + s, up_=.6)
        c0 = e + d * .066 + u * (.0); k0 = len(b.parts); W = .0170
        for h in (-1, 1): t = np.linspace(0, np.pi * .98, 22); r = .0440; AR = np.stack([-np.cos(t) * r + r, 0 * t + W, h * np.sin(t) * r * 1.02], 1); m = sweep(AR, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([0 * t + .0056, 0 * t + W], 1), up=(0, 1, 0), crease=.9); rusty(b, sub(m, 1).rot('y', -h * 27), IR, .05, 9 + h); T = lambda q_: q_.rot('y', -h * 27); b.iron(T(add([rbox(.014, W * 2, .030, .003, crease=.85).move(2 * r + .001, W, h * .013)])), .1, ('#6a707e', '#6a4230'), .5); b.steel(T(rivets([(2 * r + .008, W, h * .016)], .0062, (1, 0, 0))), 0, ('#9ea2ae', '#4a4a54')); b.steel(T(rivets([(r - np.cos(q_) * (r + .0056), W, h * np.sin(q_) * (r + .0056) * 1.02) for q_ in (.7, 1.5, 2.3)], .0056, [(-np.cos(q_), 0, h * np.sin(q_)) for q_ in (.7, 1.5, 2.3)])), 0, ('#8e92a0', '#4a4a54'))
        b.iron(lathe([(.0095, 0), (.0100, .002), (.0100, W * 2 + .004), (.0060, W * 2 + .009), (.0001, W * 2 + .010)], 14).move(-.001, 0, 0), .1, ('#6a707e', '#6a4230'), .5); laid(b, k0, lambda m: m.rot('y', -np.degrees(np.arctan2(d[2], d[0])) + s * 8).move(c0[0], 0, c0[2]))
    b.brass(add([low(m) for m in [lathe([(.0001, 0), (.0100, .010), (.0125, .026), (.0050, .034), (.0040, .042), (.0001, .043)], 18).rot('z', 78).rot('y', 40).move(-.190, .010, -.190)]]), .1, ('#c09a44', '#6a4c1c')); b.cord(tube(smooth_path([(-.222, .006, -.216), (-.262, .004, -.196), (-.268, .004, -.150), (-.230, .004, -.128)], 6), .0022, 6), ('#94804f', '#564828'))


def _hu(x): x &= 0xffffffff; x ^= x >> 16; x = x * 0x7feb352d & 0xffffffff; x ^= x >> 15; x = x * 0x846ca68b & 0xffffffff; return x ^ x >> 16
def _RND(i, j):
    """the floor's own chance numbers (floor.h, march.h), so that the crown is the same one"""
    return _hu(((i * 7 + 3) * 0x9E3779B1 & 0xffffffff) ^ _hu(((j * 13 + 5) * 0x85EBCA77 & 0xffffffff) ^ _hu((77 * 0xC2B2AE3D + 0x27D4EB2F) & 0xffffffff))) / 4294967296.


@model('rx_drowned_king', turn=0, size=1.04)
def _(b):
    """the Drowned King's crown, the very one that lies in his floor (art/party/scenes/floors/crown_drowned_king.h): the same band, stones and eight gilded branches, by the same numbers"""
    R = _RND; nrm = lambda v: A(v) / np.linalg.norm(v); CR, CH = .116, .030; CA = nrm((-.76, .36, -.50)); CU = nrm(np.cross((0, 1, 0), CA)); CW = np.cross(CA, CU); CC = A((0, CR * np.sqrt(1 - CA[1] ** 2) + CH * abs(CA[1]) + .003, 0)); upg = lambda p, m: A((p[0], max(p[1], m), p[2])); LM, BN = [], []
    for i in range(8):
        t = i * .7854 + .25 + .2 * (R(i, 61) - .5); r = CU * np.cos(t) + CW * np.sin(t); s = CW * np.cos(t) - CU * np.sin(t); L = (.75 + .5 * R(i, 62)) * 1.02; sd = 1 if i & 1 else -1; p0 = CC + CA * CH * .7 + r * CR; p1 = p0 + (CA * .085 + r * .030 + s * .018 * sd) * L; p2 = p1 + (CA * .082 + r * .060 - s * .030 * sd) * L; p3 = p2 + (CA * .070 + r * .030 + s * .034 * sd) * L
        p1, p2, p3 = upg(p1, .012), upg(p2, .009), upg(p3, .005); q1 = upg(p1 + (CA * .050 + s * .062 * sd + r * .030) * L, .005); q2 = upg(p2 + (CA * .062 - s * .050 * sd + r * .012) * L, .004); q3 = upg(q1 + (CA * .042 + r * .02 - s * .012 * sd) * L, .004)
        LM.append([(p0, p1, .0125, .0100), (p1, p2, .0100, .0075), (p2, p3, .0075, .0028), (p1, q1, .0080, .0055), (q1, q3, .0055, .0022), (p2, q2, .0062, .0020)])
        for k in range(7): u = R(i * 9 + k, 63); c = p0 + (p1 - p0) * (u * 2) if u < .5 else p1 + (p2 - p1) * (u * 2 - 1); an = 6.28 * R(i * 9 + k, 64); BN.append((c + (CU * np.cos(an) + CW * np.sin(an)) * .010, .0035 + .0055 * R(i * 9 + k, 65)))
    GI, GR = ('#c0943c', '#5e4419'), '#4a806e'; loc = lambda p: ((p - CC) @ CU, (p - CC) @ CA, (p - CC) @ CW)
    br = []
    for S in LM:
        lo = np.min([np.minimum(a, c) for a, c, *_ in S], 0) - .018; hi = np.max([np.maximum(a, c) for a, c, *_ in S], 0) + .018
        def f(p):
            d = np.full(p.shape[:-1], 9.)
            for a, c, ra, rb in S: d = smin(d, s_cap(p, a, c, ra, rb), .006)
            return d - .0014 * noise(p * 70, 3) - .0009 * np.sin(120 * (p @ A((.6, .5, .7))) + 6 * noise(p * 20, 4))
        br.append(body(f, lo, hi, .0030, crease=.3))
    def cr(p): u, y, w = loc(p); r = np.hypot(u, w); a = np.arctan2(w, u); sc = CH + .007 * np.abs(np.sin(a * 4)); bd = np.maximum(np.abs(r - CR) - .0042, np.maximum(y - sc, -y - CH)); rim = np.minimum(np.hypot(r - CR, y - sc + .003), np.hypot(r - CR, y + CH - .004)) - .0062; return smin(bd * .8, rim, .003)
    e = CR + .02; band = body(cr, CC - e, CC + e, .0026, crease=.5)
    def gilt(m, sd): m.T = m.V.copy(); f = lambda v: .17 - (fbm(v * 9, sd, 3) + .35 * noise(v * 40, sd + 1)); g_, au = split(m, f); g2, g1 = split(g_, lambda v: f(v) + .10) if g_ is not None else (None, None); b.brass(au, .15, GI, shine=.55) if au is not None else None; b.add(g1, 'stone', mix(GI[0], GR, .55), '#4a4a2c', (0, .3, 0), shine=.35, ink=.05) if g1 is not None else None; b.add(g2, 'stone', GR, '#28463c', (0, .3, 0), shine=.2, ink=.08) if g2 is not None else None
    gilt(band, 3); [gilt(m, 7 + k) for k, m in enumerate(br)]; BZ, GM = [], []
    for k in range(10): a = TAU * k / 10; n_ = CU * np.cos(a) + CW * np.sin(a); t_ = np.cross(CA, n_); o = CC + n_ * (CR + .004); BZ.append(rbox(.026, .028, .011, .003, crease=.8).place(o, t_, CA, np.cross(t_, CA))); s_ = 1 if np.cross(t_, CA) @ n_ > 0 else -1; g = rbox(.0186, .0206, .0120, .0045, (3, 3, 2), crease=.9); GM.append(g.place(o + n_ * .0040, t_, CA, np.cross(t_, CA)))
    b.brass(add(BZ), 0, ('#d8ac4c', '#6e5220'), shine=1.0); b.gem(add(GM), '#2c8c80', .12)
    ermine = body(lambda p: (lambda u, y, w: np.hypot(np.hypot(u, w) - CR + .010, y + CH - .002) - .0125 - .0035 * noise(np.stack([np.arctan2(w, u) * 16, y * 90, 0 * y], -1), 5) - .0022 * noise(p * 170, 6))(*loc(p)), CC - e, CC + e, .0028, crease=.2); b.add(low(ermine), 'fur', '#b2ae9e', '#6e6a60', (0, 0, 0), shine=.05, ink=.6)
    SH = [[], []]
    for k, (c, r) in enumerate(BN): i = np.argmin([np.min([np.linalg.norm(c - (a + (d - a) * np.clip(((c - a) @ (d - a)) / ((d - a) @ (d - a)), 0, 1))) for a, d, *_ in S]) for S in LM]); a, d, *_ = min(LM[i], key=lambda q_: np.linalg.norm(c - (q_[0] + (q_[1] - q_[0]) * np.clip(((c - q_[0]) @ (q_[1] - q_[0])) / ((q_[1] - q_[0]) @ (q_[1] - q_[0])), 0, 1)))); ax = a + (d - a) * np.clip(((c - a) @ (d - a)) / ((d - a) @ (d - a)), 0, 1); up_ = nrm(c - ax); v = nrm(np.cross(up_, (.3, .2, 1.))); m = lathe([(r * 1.1, 0), (r * .85, r * .55), (r * .45, r * 1.0), (.0001, r * 1.08)], 10, crease=.9); m.V[:, [0, 2]] *= (1 + .16 * np.cos(np.arctan2(m.V[:, 2], m.V[:, 0]) * 5))[:, None]; SH[k % 2].append(m.place(c - up_ * r * .35, v, up_, np.cross(v, up_)))
    b.bone(add(SH[0]), ('#c0bba8', '#7e7a68'), ink=.6); b.bone(add(SH[1]), ('#a29e90', '#6a675a'), ink=.6)
    for i in range(5):                    # the weed hangs from the branches or runs over the floor
        S = [l for S_ in LM for l in S_]; p = S[(i * 11 + 1) % len(S)][1]; Q = [p]; dn = p[1] < .012; a = 6.28 * R(i, 73)
        for k in range(6): a_ = a + 1.4 * (R(i * 7 + k, 71) - .5); q_ = p + A((np.cos(a_) * .030, 0, np.sin(a_) * .030)) if dn or p[1] < .012 else p + A((.016 * (R(i * 7 + k, 71) - .5), -.034, .016 * (R(i * 7 + k, 72) - .5))); p = upg(q_, .0045); Q.append(p)
        b.weed(Q, .0105, i + 2, ('#4a5e34', '#28381e'))
    laid(b, 0, low)
