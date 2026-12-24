"""The rulers' things, second part (2026-12-24): Mire Mother anew, Pits, Barrow, Fleet, Coast, Foundry and the Drowned King's crown. Same rules as rulers.py (its last line loads this file).
Each is made to be turned as well (a trophy): nothing here has an empty back."""
from rulers import *
from rulers import _model
from relics import curl, arc

IRON = ('#4c4f58', '#6a4230')
BLACKW = ('#3e3a3c', '#1c1a1e')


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
def hoar(b, P, r, seed=1, step=.6, k=3):
    """a thin crust of frost along a path, finer than rime and unbroken; P: the path or several"""
    q = rng(seed); PP = []
    for Q in (P if isinstance(P, list) and np.ndim(P[0]) == 2 else [P]):
        Q = A(Q, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); n = max(3, int(d[-1] / (r * step))); g = np.linspace(0, d[-1], n); C = np.stack([np.interp(g, d, Q[:, i]) for i in range(3)], 1); PP.append(C)
        for _ in range(k - 1): PP.append(C[q.random(n) < .5] + 0)
    C = np.concatenate(PP); C = C + q.normal(size=C.shape) * r * (.55, .12, .55); rr = r * q.uniform(.45, 1.05, len(C)); from scipy.spatial import cKDTree; T = cKDTree(C); K = min(8, len(C))
    def f(p): v = p.reshape(-1, 3); j = T.query(v, K)[1]; d_ = np.linalg.norm((v[:, None] - C[j]) / (1.15, .72, 1.1), axis=2) - rr[j]; return (d_.min(1) + r * .26 * noise(v * (1.1 / r), seed) + r * .16 * noise(v * (2.8 / r), seed + 1)).reshape(p.shape[:-1])
    b.add(low(body(f, C.min(0) - r * 1.8, C.max(0) + r * 1.8, max(r * .24, .0016))), 'sheet', *SNOW, (0, 0, 0, .3), shine=.25, gloss=14, ink=.12)
def cap(b, at, h, r, an=(0, 0), c=('#a8743e', '#5e3a1e'), seed=1):
    """a toadstool with a wide thin cap: paler scales on it, gills under it, a ring on the stem"""
    T = lambda m: m.rot('x', an[0]).rot('z', an[1]).move(*at); q = rng(seed); b.bone(T(add([tube([(0, -.006, 0), (h * .05, h * .5, 0), (0, h, 0)], [r * .26, r * .17, r * .19], 12), lathe([(r * .16, h * .60), (r * .34, h * .54), (r * .30, h * .60), (r * .17, h * .66)], 16, cap=False)])), ('#d8c8a4', '#94805c')); dome = lambda k: h + r * .52 * np.sqrt(np.maximum(1 - k * k, 0)) * (1 + .18 * np.exp(-(k / .3) ** 2)); K = np.linspace(1, 0, 16)
    m = lathe([(r * .16, h * .98), (r * .60, h - r * .02), (r * .97, h - r * .10), (r * 1.02, h - r * .04)] + [(max(r * k, .0001), dome(k)) for k in K[1:]], 30); a = np.arctan2(m.V[:, 2], m.V[:, 0]); e = np.clip(np.hypot(m.V[:, 0], m.V[:, 2]) / r, 0, 1); m.V[:, 1] += e ** 3 * r * .07 * np.sin(a * 3 + seed) + e ** 3 * r * .03 * np.sin(a * 7 + seed * 2); m.V[:, [0, 2]] *= (1 + .04 * np.sin(a * 5 + seed) * e)[:, None]; gi, tp = split(m, lambda v: v[:, 1] - (h + r * (-.02 + .07 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 3 + seed) * np.clip(np.hypot(v[:, 0], v[:, 2]) / r, 0, 1) ** 3))); b.add(T(gi), 'food', '#c8a878', '#6e5030', (.10, .8), shine=.1) if gi is not None else None
    edge, mid = split(tp, lambda v: .62 - np.hypot(v[:, 0], v[:, 2]) / r + .10 * noise(v * 80, seed)); b.add(T(edge), 'food', *c, (.10, 1.2), shine=.45, gloss=16); b.add(T(mid), 'food', tone(c[0], .9, .82), c[1], (.10, 1.2), shine=.45, gloss=16, ink=0); sc = []
    for k in range(int(9 + r * 260)): kk, aa = np.sqrt(q.random()) * .86, q.random() * TAU; z = r * q.uniform(.045, .11); sc.append(ball(z * 1.3, z * .45, z, 7, z * .2, k).rot('y', q.random() * 180).rot('z', -np.degrees(kk) * .6).rot('y', -np.degrees(aa)).move(np.cos(aa) * kk * r, dome(kk) + e.max() * 0, np.sin(aa) * kk * r))
    b.add(T(add(sc)), 'bone' if False else 'hide', '#dcc698', '#a08658', shine=.1, ink=.35); b.paint(T(add([tube([(np.cos(a_) * r * .24, h * .975, np.sin(a_) * r * .24), (np.cos(a_) * r * .92, h - r * .115, np.sin(a_) * r * .92)], r * .016, 4) for a_ in np.linspace(0, TAU, 29)[:-1]])), '#4a3420', ink=0)
def rivets(P, r, up_=(0, 1, 0)):
    """domed heads at the points P, standing out along up_ (one for all or one a point)"""
    P = A(P); U = np.broadcast_to(A(up_, float), P.shape); o = []
    for p, u in zip(P, U):
        u = u / np.linalg.norm(u); a = np.cross(u, (.3, .2, 1.)); a /= np.linalg.norm(a); o.append(lathe([(r, 0), (r * .92, r * .45), (r * .5, r * .75), (.0001, r * .82)], 10).place(p, a, u, np.cross(a, u)))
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
    g = lambda p: smax(f0(p) - .007 + .0065 * noise(p * 95, 5) + .0045 * noise(p * 190, 6), .046 + .006 * noise(p * 40, 8) - p[..., 1], .004); mo = body(g, (-.17, .030, -.090), (.27, .125, .220), .0036); a_, b_ = split(mo, lambda v: noise(v * 30, 7) + .4 * noise(v * 90, 8)); b.add(a_, 'fur', '#6f8a3a', '#3c5022', (0, 0, 0), shine=.03, ink=.6); b.add(b_, 'fur', '#54702c', '#2c3e1a', (0, 0, 0), shine=.03, ink=.1)
    # the hair: it leaves the skin under the moss and runs off to one side in long wet locks; at the front the torn edge of the skin shows
    LO = []
    for k, (a, ex, ez, w) in enumerate(((66, -.300, .222, .020), (86, -.372, .176, .024), (108, -.330, .128, .024), (132, -.410, .100, .026), (156, -.352, .050, .026), (180, -.430, .020, .027), (200, -.366, -.030, .026), (218, -.392, -.078, .025), (236, -.300, -.120, .023), (250, -.236, -.150, .018))):
        a = np.radians(a); e = A((np.cos(a) * .150, .034, np.sin(a) * .092)) + C; h0 = .030 + .016 * (k % 3); P = [e]
        for u in (.14, .36, .60, .82, 1.0): g_ = 1 - (1 - u) ** 1.35; P.append(A((e[0] + (ex - e[0]) * g_, h0 * (1 - u) ** .8 + .004, e[2] + (ez - e[2]) * g_ + .030 * np.sin(u * 5.6 + k * .5))))
        LO.append((P, .020, w))
    for a, dx, dz, w in ((-38, .050, -.100, .014), (-12, .090, -.080, .015), (14, .080, .010, .015), (40, .050, .070, .014)): a = np.radians(a); e = A((np.cos(a) * .156, .032, np.sin(a) * .096)) + C; LO.append(([e, e + (np.cos(a) * .024, .000, np.sin(a) * .020), e + (dx * .7, -.022, dz * .5 - .010), e + (dx * .8, -.028, dz)], .014, w))
    strands(b, LO, ('#9a4a2c', '#34140c'), 3)
    b.bone(add([low(m_) for x, z, an in ((-.170, -.030, 20), (-.250, .060, -36)) for m_ in [add([tube([(-.017, 0, 0), (.017, 0, 0)], .0036, 8)] + [ball(.0052, n=9).move(sx * .018, 0, sz * .0040) for sx in (-1, 1) for sz in (-1, 1)]).rot('y', an).move(x, .040, z)]]), ('#d8cca4', '#8a7a54'))      # small bones the hags plaited in
    cap(b, C + (-.036, .064, -.006), .074, .056, (-4, 10), seed=2); cap(b, C + (-.108, .056, .030), .062, .034, (10, 22), seed=4); cap(b, C + (.036, .064, -.060), .050, .030, (-20, -14), seed=6); cap(b, C + (-.084, .054, -.052), .036, .022, (-24, 16), seed=7); cap(b, C + (.056, .062, .066), .066, .036, (18, -12), seed=9)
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
    SI = ('#c4cad4', '#70757f'); K = smooth_path([(-.090, .012, -.120), (-.150, .010, -.150), (-.214, .010, -.120), (-.270, .010, -.150), (-.262, .010, -.215), (-.196, .010, -.236), (-.130, .010, -.216)], 8); b.steel(links([tuple(p) for p in K], .0105, .0026), 0, SI, ink=.8); K2 = smooth_path([(-.040, .010, -.232), (.020, .010, -.226), (.070, .010, -.200), (.130, .010, -.205), (.196, .010, -.180), (.236, .010, -.130), (.216, .010, -.076)], 8); b.steel(links([tuple(p) for p in K2], .0105, .0026), 0, SI, ink=.8); b.steel(add([ball(.0145, .0135, .0145, 18).move(K_[i][0], .0135, K_[i][2]) for K_, I in ((K, (6, 16, 26, 36, 46)), (K2, (8, 20, 32, 44))) for i in I]), 0, ('#dfe4ec', '#7a7f8a'), shine=1.3)
    M = A((-.085, 0, -.232)); k0 = len(b.parts); b.steel(pot([(.0420, 0), (.0440, .003), (.0440, .008), (.0415, .0110), (.0385, .0095), (.0001, .0095)], .0004, 3, 44), 0, SI, shine=1.0); T = lambda m_, a_: m_.rot('y', a_).move(0, .0108, 0); DK = '#23252c'
    b.paint(add([T(box(-.026, .026, 0, .0030, -.0026, .0026, .0008), 45), T(box(.016, .030, 0, .0034, -.0100, .0100, .0010), 45), T(box(-.026, .026, 0, .0030, -.0026, .0026, .0008), 135), T(sweep(smooth_path([(.0150, .0015, -.0150), (.0235, .0015, -.007), (.0260, .0015, 0), (.0235, .0015, .007), (.0150, .0015, .0150)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([np.interp(np.linspace(0, 1, 21), [0, .5, 1], [.0006, .0040, .0006]), np.full(21, .0016)], 1), up=(0, 1, 0)), 135)]), DK, ink=0, shine=.2); b.steel(add([ringy((0, .006, .050), .0070, .0022, 'y', 16)]), 0, SI); laid(b, k0, lambda m_: m_.rot('x', -10).rot('y', 8).move(M[0], .012, M[2])); laid(b, k0, low); b.steel(low(ball(.011, .009, .011, 12).move(-.085, .009, -.170)), 0, SI)
    # the lamp, on its feet beside him as he set it down
    k0 = len(b.parts); b.glow(rbox(.052, .082, .052, .003).move(0, .056, 0), '#e8801e', .95, ink=0); b.flame((0, .018, -.0275), .066, .95, 4, wick=False, cols=('#ff9a30', '#ffc860', '#fff0b8')); BR = ('#c49640', '#6e4c1c'); b.brass(add([rbox(.084, .010, .084, .003).move(0, .005, 0), rbox(.072, .008, .072, .002).move(0, .013, 0), rbox(.080, .008, .080, .003).move(0, .102, 0), lathe([(.050, .106), (.022, .124), (.018, .132), (.0001, .136)], 4, crease=.9).rot('y', 45), ringy((0, .150, 0), .0150, .0030, 'z', 20)] + [box(x - .004, x + .004, .012, .100, z - .004, z + .004, .0015) for x in (-.032, .032) for z in (-.032, .032)]), 0, BR); b.brass(add([box(-.0012, .0012, .016, .100, z - .0012, z + .0012, .0004) for z in (-.031, .031)] + [box(x - .0012, x + .0012, .016, .100, -.0012, .0012, .0004) for x in (-.031, .031)]), 0, BR, ink=.6); laid(b, k0, lambda m_: m_.rot('y', -24).move(.285, 0, .050)); b.lights.append(((.285, .08, -.04), '#ffa040', .7)); L_ = b.lights[-2]
    b.lights = [l for l in b.lights if not (l[1] == '#ffc860')]


@model('rx_powder_mill', turn=0, size=1.12)
def _(b):
    """the Powder Mill: a wedge broken out of the great black millstone, brimstone in its grooves, the fire still in its cracks, the iron tyre torn from its rim; the blind horse's burst collar with its brass hame lies on it"""
    a0, a1, R0, H = np.radians(28), np.radians(112), .385, .088; ap = A((-.010, 0, -.170)); q = rng(3); rim = [(np.cos(a) * R0, np.sin(a) * R0) for a in np.linspace(a0, a1, 40)]; jag = lambda a, r, s, k: (np.cos(a + s * .10 * np.sin(k * 2.3) / (1 + 3 * r)) * r, np.sin(a + s * .10 * np.sin(k * 2.3) / (1 + 3 * r)) * r)
    e1 = [jag(a1, r, 1, k) for k, r in enumerate(np.linspace(R0 * .93, .075, 8))]; e0 = [jag(a0, r, 1, k + 3) for k, r in enumerate(np.linspace(.075, R0 * .93, 8))]; hub = [(-.022, .062), (-.004, .048), (.024, .050), (.050, .046)]
    st = slab(sg.Polygon(rim + e1 + hub + e0).buffer(0), H, 0, .0016, .0062, 4, .0040); V = st.V; ang, rad = np.arctan2(V[:, 2], V[:, 0]), np.hypot(V[:, 0], V[:, 2])
    def groove(v):                        # the dressing: long furrows from the eye outward, short ones between; >0 inside one
        a, r = np.arctan2(v[:, 2], v[:, 0]), np.hypot(v[:, 0], v[:, 2]); o = np.full(len(v), -1.)
        for c, r0, w in ((37, .10, .0066), (50, .15, .0056), (62.5, .09, .0070), (76, .16, .0056), (88, .10, .0066), (100, .15, .0056), (43, .24, .0044), (56, .25, .0044), (69, .25, .0044), (82, .25, .0044), (94, .25, .0044), (106, .26, .0044)): d = np.abs(a - np.radians(c) - .10 * (r - .2)) * r; o = np.maximum(o, np.minimum(1 - d / (w * np.clip((r - r0) / .06, 0, 1) * np.clip((R0 - .022 - r) / .03, .0, 1) + 1e-5), 1))
        return o
    st = sub(st, 1); gr = np.clip(groove(st.V), 0, 1); st.V[:, 1] -= np.where(st.V[:, 1] > H * .7, gr * .0085, 0); st.T = st.V.copy()
    top = lambda v: v[:, 1] > H * .6; su, bl = split(st, lambda v: np.where(top(v), .45 - np.clip(groove(v), -1, 1) - .5 * noise(v * 34, 5), 1.0)); b.add(su, 'stone', '#b89a34', '#5c4812', (0, .4, 0), shine=.3, ink=.4) if su is not None else None
    CR = [smooth_path([(np.cos(np.radians(c)) * r_, 0, np.sin(np.radians(c)) * r_) for r_, c in zip(np.linspace(r0, r1, len(cs)), cs)], 40) for r0, r1, cs in ((.05, .38, (72, 78, 66, 73, 67, 75, 70, 73)), (.05, .36, (50, 41, 49, 40, 46, 41, 44)), (.05, .33, (92, 101, 91, 98, 91, 95)), (.19, .29, (70, 79, 81, 86)), (.16, .27, (44, 53, 53, 59)), (.23, .35, (69, 61, 62, 57)), (.20, .28, (97, 104, 106)))]
    def ck(v): 
        o = np.full(len(v), 9.)
        for j, P in enumerate(CR): d = np.hypot(v[:, None, 0] - P[None, ::4, 0], v[:, None, 2] - P[None, ::4, 2]); i = d.argmin(1); o = np.minimum(o, d.min(1) - (.0105 if j < 3 else .0062) * (1 - .8 * (i / (len(P) / 4)) ** 1.5))
        return o + .0026 * noise(v * 60, 4)
    hot, bl = split(bl, ck); b.glow(hot, '#ff7a1e', 1.15, ink=.4); h2, _r = split(hot, lambda v: ck(v) + .0036); b.glow(h2.move(0, .0004, 0), '#ffd070', 1.7, ink=0) if h2 is not None and len(h2.F) else None; b.add(bl, 'stone', '#4a464a', '#242126', (0, .8, 0), shine=.25)
    # the tyre: it holds on at one side and has sprung away at the other
    t = np.linspace(a0 - .24, a1 + .03, 60); r = R0 + .009 + .060 * np.clip((a0 + .16 - t) / .40, 0, 1) ** 1.5; TY = np.stack([np.cos(t) * r, 0 * t + H * .5, np.sin(t) * r], 1); ty = sweep(TY, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([0 * t + .0065, 0 * t + H * .56], 1), up=(0, 1, 0), crease=.9); rusty(b, sub(ty, 1), ('#6e727e', '#8a4a30'), .05, 5); out = np.stack([np.cos(t), 0 * t, np.sin(t)], 1); b.steel(rivets(np.concatenate([TY[4::7] + out[4::7] * .0060 + (0, dy, 0) for dy in (-.030, .030)]), .0062, np.concatenate([out[4::7]] * 2)), 0, ('#8e92a0', '#4a4a54')); b.steel(rivets([(np.cos(a) * (R0 + .008), H * 1.055, np.sin(a) * (R0 + .008)) for a in np.linspace(a0 + .1, a1 - .05, 7)], .0040), 0, ('#8e92a0', '#4a4a54'))
    # a corner of the eye's iron frame
    b.iron(add([box(-.050, .060, .000, H + .008, .030, .046, .003, (6, 4, 1), .0008, 3).rot('y', 0), box(-.060, -.044, .000, H + .008, -.030, .046, .003, (1, 4, 6), .0008, 4)]), 0, ('#5a5d68', '#5a3a2c'), .5); b.steel(rivets([(x, H + .0076, .038) for x in (-.034, .000, .034)] + [(-.052, H + .0076, z) for z in (.012, -.016)], .0046), 0, ('#9ea2ae', '#4a4a54'))
    laid(b, 0, lambda m: m.rot('x', -5).move(*ap)); lo = min(p[0].V[:, 1].min() for p in b.parts); laid(b, 0, lambda m: m.move(.030, -lo, 0)); b.lights.append(((.05, .16, .02), '#ff8a30', .45)); b.add(add([lump((x, 0, z), r, s) for x, z, r, s in ((.040, .205, .026, 3), (.120, .150, .022, 5))]), 'stone', '#3a3638', '#1c1a1c', (0, .6, 0))
    sulphur(b, ap + (.060, .094, .240), 8, .046, .0085, 4); sulphur(b, ap + (.250, .090, .140), 7, .040, .0080, 6); sulphur(b, ap + (.115, .010, .010), 6, .036, .0075, 9)
    # the collar: a stuffed ring of leather, narrower above, burst at one side with the straw coming out
    k0 = len(b.parts); tt = np.linspace(0, TAU, 65)[:-1]; CO = np.stack([np.sin(tt) * .086 * (1 + .24 * np.cos(tt)), 0 * tt, -np.cos(tt) * .124], 1); wd = .036 + .008 * np.cos(tt); fc = lambda p: (lambda q_: (lambda d: d.min(1) - .0)(np.linalg.norm(q_[:, None] - CO[None], axis=2) - wd[None]))(p.reshape(-1, 3)).reshape(p.shape[:-1]) + .0022 * noise(p * 40, 3); cm = body(fc, (-.160, -.050, -.180), (.160, .050, .172), .0056); hole = lambda v: np.hypot((v[:, 0] + .100) / .038, (v[:, 2] + .020) / .062) - 1 + .26 * noise(v * 60, 4) + 2.0 * (v[:, 1] < -.004); st_, le = split(cm, hole); b.leather(le, ('#7e4a2a', '#40220f'), shine=.4, gloss=12); b.add(st_, 'straw', '#c2a860', '#6e5a2a', shine=.08)
    S_ = []; q = rng(9)
    for k in range(90): d = A((-.8 + q.normal() * .5, .7 + q.normal() * .3, q.normal() * .7)); d /= np.linalg.norm(d); p = A((-.098 + q.normal() * .012, .020, -.020 + q.normal() * .028)); L = q.uniform(.030, .062); S_.append(tube([p, p + d * L * .6, p + d * L + (0, -.012, 0)], [.0022, .0020, .0008], 5))
    b.add(add(S_[::2]), 'straw', '#dcc474', '#806830', shine=.08, ink=.5); b.add(add(S_[1::2]), 'straw', '#a88c48', '#5a4822', shine=.08, ink=.5)
    b.paint(add([tube([CO[i] * (1 + s * wd[i] * .55 / np.linalg.norm(CO[i])) + (0, wd[i] * .86, 0), CO[(i + 1) % 64] * (1 + s * wd[i] * .55 / np.linalg.norm(CO[i])) + (0, wd[i] * .86, 0)], .0016, 5) for s in (-1, 1) for i in range(0, 64, 2) if not 42 < i < 56]), '#d8b070', ink=0)      # its stitches
    for s in (1, -1): HP = smooth_path([(s * .034, .040, -.150), (s * .084, .044, -.086), (s * .098, .044, .000), (s * .074, .040, .076), (s * .040, .040, .128), (s * .040, .042, .200)], 7); hm = sweep(HP, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([np.full(len(HP), .0105), np.full(len(HP), .0095)], 1), up=(0, 1, 0), crease=.9); hm.T = np.stack([HP[np.repeat(np.arange(len(HP)), 4)][:, 2], hm.V[:len(HP) * 4, 0], hm.V[:len(HP) * 4, 1]], 1) if len(hm.V) == len(HP) * 4 else hm.V.copy(); b.wood(hm, ('#6e4c30', '#3a2616'), 2.2, .4); b.brass(ball(.0165, n=16).move(*(HP[-1] + (0, .002, .008))), 0, ('#e0b050', '#80581e'), shine=1.2); b.iron(ringy(tuple(HP[14] + (s * .010, .010, 0)), .0120, .0030, 'y', 16), 0, ('#8a8e9a', '#5a3a2c'))
    b.leather(add([sweep(smooth_path([(-.060, .046, .140), (0, .050, .146), (.060, .046, .140)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(11, .0090, .0024), up=(0, 1, 0))]), ('#4e3020', '#2a180e')); laid(b, k0, lambda m: m.rot('x', 10).rot('z', -9).rot('y', 30).move(-.218, .056, -.070)); laid(b, k0, low)
    K = smooth_path([(-.140, .070, -.085), (-.090, .030, -.150), (-.110, .010, -.215), (-.020, .010, -.235), (.080, .010, -.205), (.130, .010, -.225), (.200, .010, -.195)], 8); b.iron(links([tuple(p) for p in K], .0160, .0040), 0, ('#7a7e8a', '#5a3a2c'), .5)
    b.grains([(.170, 0, -.120), (.220, 0, -.090), (.250, 0, -.040)], (.020, .026, .012), .010, ('#d0b040', '#86681c'), 40, .0034, 5, 'stone', .4)


@model('rx_barrow_king', turn=0, size=1.12)
def _(b):
    """the Barrow King: his iron crown, rust-red, eight long spikes and silver studs, sprung open at the back; it has rolled off his head onto the long sword, which broke with him; rime and grave mould on both"""
    RU = ('#8e5140', '#4a241c'); k0 = len(b.parts); a0, a1 = np.radians(196), np.radians(196 + 336); Rr = lambda a: .132 + .020 * np.clip(np.abs((a - (a0 + a1) / 2) / (a1 - a0) * 2) - .55, 0, 1) ** 1.3 * 2.0 * np.sign(a - (a0 + a1) / 2) * .8 + .0; el = lambda a, r, y: np.stack(np.broadcast_arrays(np.cos(a) * r * 1.04, y, np.sin(a) * r * .97), -1)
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
    fr_ = Mesh(np.array([el(a, Rr(a) + .0040, .0475) for a in np.radians(np.linspace(222, 332, 40))]), np.zeros((0, 3), int)); LA = lambda m: m.scale(1.20).rot('x', 74).rot('y', 50); laid(b, k0, LA); lo = min(p[0].V[:, 1].min() for p in b.parts[k0:]); PUT = (.055, -lo, .020); laid(b, k0, lambda m: m.move(*PUT)); X = LA(fr_).move(*PUT).V; hoar(b, [X[2:15], X[17:26], X[28:38]], .0072, 4); hoar(b, [X[4:12] + (0, .003, .004)], .0060, 9)
    # the sword: point end and hilt end, a hand's breadth apart
    y = .016; ST = ('#7e828e', '#7c4a34')
    def bl(pts, an, at): m = slab(sg.Polygon(pts).buffer(0), .0150, 0, .0004, .0070, 3, .0010); w = np.abs(m.V[:, 2]) / .024; m.V[:, 1] = .0075 + (m.V[:, 1] - .0075) * np.clip(1.12 - w * .95, .10, 1) * np.where(w < .24, .72, 1); m = sub(m, 1); roughen(m, .0005, 80, 3); m.V[:, 1] -= m.V[:, 1].min(); rusty(b, m.rot('y', an).move(*at), ST, .0, 6, fr=14)
    AT, AN = (-.085, .012, -.095), -37; bl([(-.205, -.024), (.175, -.0215), (.188, -.012), (.176, -.004), (.194, .006), (.180, .0215), (-.205, .024)], AN, AT); bl([(-.030, .0215), (-.018, .010), (-.034, .002), (-.020, -.008), (-.036, -.0215), (.080, -.0190), (.142, -.0110), (.176, 0), (.142, .0110), (.080, .0190)], 10, (.130, .001, -.185))
    k0 = len(b.parts); b.iron(low(add([rbox(.020, .022, .108, .005, (2, 2, 8), .0010, 3, crease=.85).move(-.214, .012, 0)])), .1, ('#6a6e7a', '#6a3d2c'), .5); b.leather(low(add([rod(-.292, -.222, .0120, .0125, .013), wrap(-.290, -.226, .0125, .0036, 9, .013)])), ('#5a3c2a', '#2e1c12')); b.iron(low(lathe([(.0001, -.012), (.018, -.009), (.024, 0), (.018, .009), (.0001, .012)], 20).rot('z', 90).rot('y', 90).rot('x', 90).move(-.306, .016, 0)), .1, ('#6a6e7a', '#6a3d2c'), .5); laid(b, k0, lambda m: m.rot('y', AN).move(AT[0], .001, AT[2]))
    c, s = np.cos(np.radians(AN)), np.sin(np.radians(AN)); on = lambda x, dz: (AT[0] + c * x + s * dz, .027, AT[2] - s * x + c * dz); hoar(b, [A([on(x, .016 + .003 * np.sin(x * 60)) for x in np.linspace(*r_, 9)]) for r_ in ((-.198, -.075), (-.050, .012))], .0072, 7)
    b.add(add([icicle(on(x, -.022), (.55, -.10, -.8), l, .0052, j) for j, (x, l) in enumerate(((-.150, .030), (-.132, .046), (-.112, .026), (-.040, .036), (-.022, .024)))]), 'sheet', '#e6f3fc', '#7ea6c6', (0, 0, 0, .1), shine=1.2, gloss=20); laid(b, len(b.parts) - 1, low)
    MO = ('#94a884', '#56684e'); moss(b, [on(-.036, -.004), on(-.022, -.010), on(-.010, .000)], .013, 4, MO); LQ = LA(Mesh(np.array([el(a, Rr(a) + .0080, y) for a, y in ((-.62, .010), (-.54, .020), (-.46, .008), (-.40, .018))]), np.zeros((0, 3), int))).move(*PUT).V; moss(b, LQ, .014, 6, MO); snow(b, (.225, .165), (.070, .030), .010, 5, 40)
