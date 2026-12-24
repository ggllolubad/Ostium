"""Real books for the keepers' tables (2026-12-24, the Guesthouse and the Chapter House; import freely).
How a book lies open: its boards lie flat and are larger than the leaves all round (the squares). The leaves are sewn in gatherings on cords; at the middle they come up out of the
gutter, swell and settle toward the fore-edge, so each half is a pile of curved leaves, highest near the spine. The leaves nearer the board start farther out, therefore the fore-edge slopes.
Under the gutter the back of the book bridges the two boards; its headband shows at the foot, the ribbon runs over it. Closed: the back is round, with raised cords; the leaves stand back from the boards.
    b = Open(w, h, tl, tr)            one page w x h; how thick the leaves lie left and right (metres)
    b.put(S, o, ...)                  o: the middle of the spine on the table (x, y, z); its foot toward us. S: a scene or a kit.B
    b.page(s, u, v)                   a point on the page: s -1 left, 1 right; u 0 gutter .. 1 fore-edge; v 0 foot .. 1 head
    closed(S, o, w, h, t, ...)        a shut one lying on its back board, its spine to the left"""
import numpy as np
from geo import *
import geo


class Open:
    def __init__(s, w, h, tl=.022, tr=.026, bt=.0055, sq=.0085, seed=1): s.w, s.h, s.t, s.bt, s.sq, s.seed = w, h, {-1: tl, 1: tr}, bt, sq, seed

    def leaf(s, side, q, u):
        """leaf number q (0 on the board, 1 on top) seen from its foot: x out from the spine, y up; u runs along it"""
        t = s.t[side]; x0 = (1 - q) * t * .75 + .0004; y0 = s.bt + .10 * t * (1 - q) + .34 * t * q; a = .0035 + .42 * t * q + .15 * t; x = x0 + (s.w + .0 - .30 * t * q) * u ** 1.0; d = x - x0
        top = s.bt + q * t; y = y0 + (top - y0) * (1 - np.exp(-(d / a) ** .80 * 1.15)); y = y + q * t * .20 * np.exp(-((d - 2.6 * t) / (1.9 * t)) ** 2) - q * t * .13 * np.clip(d / s.w, 0, 1) ** 3; return x, y

    def page(s, side, u, v, up=0.0): x, y = s.leaf(side, 1.0, np.asarray(u, float)); return side * x, y + up + s.wave(side, u, v), (np.asarray(v, float) - .5) * s.h
    def wave(s, side, u, v): u, v = np.asarray(u, float), np.asarray(v, float); return s.t[side] * (.035 * np.sin(v * 5 + side + s.seed) * u + .05 * np.exp(-((1 - u) / .10) ** 2 - ((v - (.0 if side > 0 else 1.)) / .16) ** 2))      # it has lain in a damp house; one corner thumbed up

    def put(s, S, o, c='#4a1e1a', page=('#aa9d80', '#8c7e60'), edge=('#ad9c72', '#7e6d4a'), brass=True, ribbon='#7a1e1c', tail=.060, clasps=True, rules=None, layers=9, ry=0.0):
        w, h, bt, sq = s.w, s.h, s.bt, s.sq; R = rng(s.seed); P = lambda m: m.rot('y', ry).move(*o); add_ = lambda m, *a, **k: S.add(P(m), *a, **k)
        # the boards, their leather turned over the rim; the back between them
        for d in (-1, 1):
            t = s.t[d]; x0, x1 = t * .62 + .002, t * .75 + w + sq; add_(box(min(d * x0, d * x1), max(d * x0, d * x1), 0, bt, -h / 2 - sq, h / 2 + sq, .0022, (10, 1, 12), .0008, s.seed + d), 'leather', c, geo_mix(c, '#120a06', .45), shine=.22)
            if brass:      # corner shoes, seen where the board stands past the leaves
                B = []
                for z in (-1, 1):
                    q = [(d * (x1 + .0016), z * (h / 2 + sq + .0016)), (d * (x1 - .046), z * (h / 2 + sq + .0016)), (d * (x1 - .040), z * (h / 2 + sq - .010)), (d * (x1 - .010), z * (h / 2 + sq - .040)), (d * (x1 + .0016), z * (h / 2 + sq - .046))]
                    q = q if (d * z) > 0 else q[::-1]; m = plate(q[::-1], bt + .0024, .0006); B.append(m.place((0, bt + .0012, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0))); B.append(ball(.0030, .0016, .0030, 8).move(d * (x1 - .012), bt + .0014, z * (h / 2 + sq - .012)))
                add_(add(B), 'brass', '#9a7636', '#54452c', (-.05,), shine=.28, gloss=8, ink=.8)
        a, b = s.t[-1] * .62 + .003, s.t[1] * .62 + .003
        add_(thick(grid(lambda u, v: (-a + (a + b) * u, bt * .55 + .0016 * np.sin(u * np.pi) - .0012, (v - .5) * (h + 2 * sq - .003)), 12, 14), .0022), 'leather', geo_mix(c, '#1a0e08', .3), geo_mix(c, '#120a06', .55), shine=.15)
        # the leaves, a gathering at a time: each a little out of true with the next
        for d in (-1, 1):
            E = []
            for k in range(layers):
                q0, q1 = k / layers, (k + 1) / layers; jx, jz = .0011 * R.normal(), .0009 * R.normal(); u = np.concatenate([np.linspace(0, .12, 12), np.linspace(.14, 1, 16)]); n = len(u); g = .0007
                (xa, ya), (xb, yb) = s.leaf(d, q0, u), s.leaf(d, q1, u); xa = xa + jx * u; xb = xb + jx * u; yb = yb - (g if k < layers - 1 else .0026); H = h / 2 + jz - .0006 * (k % 2)
                lo = lambda y, z, x: s.wave(d, np.clip(u, 0, 1), .5 + z / h) * q1 + y
                V = np.concatenate([np.stack([d * x, lo(y, z, x), 0 * x + z], 1) for x, y, z in ((xa, ya, -H), (xb, yb, -H), (xb, yb, H), (xa, ya, H))]); i = np.arange(n - 1); F = []
                for r in range(4): p, p2 = r * n, ((r + 1) % 4) * n; F += [np.stack([p + i, p2 + i, p2 + i + 1], 1), np.stack([p + i, p2 + i + 1, p + i + 1], 1)]
                e = n - 1; F += [np.array([[e, n + e, 2 * n + e], [e, 2 * n + e, 3 * n + e]])]; F = np.concatenate(F)
                m = Mesh(V, F if d < 0 else F[:, ::-1], crease=.5); m.T = np.stack([m.V[:, 0] * .3 + m.V[:, 2] * .3, m.V[:, 1] * 5, 0 * m.V[:, 0]], 1); E.append(m)
            add_(add(E), 'straw', *edge, ink=.55, shine=.04)
            f = lambda u, v, d=d: s.page(d, (u ** 1.6), v, .0008); m = grid(f, 44, 26, T=lambda u, v, d=d: (d * u ** 1.6 * w + s.seed * 1.7 - 6.8, (v - .5) * h, 0 * u + d)); m.F = m.F if np.cross(m.V[m.F[0, 1]] - m.V[m.F[0, 0]], m.V[m.F[0, 2]] - m.V[m.F[0, 0]])[1] > 0 else m.F[:, ::-1]; add_(m, 'hide', *page, shine=.05, ink=.8)
            # one leaf not lying close: its edge shows a finger's breadth of shadow under the top one
            if rules:      # ruled with a plummet for the hand that writes in it: (u0, u1, v0, v1, lines)
                u0, u1, v0, v1, n = rules; L = [line(s, d, (u_, u_), (.03, .97)) for u_ in ((u0, u1) if d > 0 else (1 - u1 + .02, 1 - u0 + .02))] + [line(s, d, (.05, .985), (v, v)) for v in (v0, v1)] + ([line(s, d, (u0, u1) if d > 0 else (1 - u1 + .02, 1 - u0 + .02), (v, v)) for v in np.linspace(v0, v1, n + 2)[1:-1]] if n else [])
                add_(add(L), 'plain', '#9c7d58', ink=0, shine=0, shadow=False)
        # headbands at both ends, sewn over with two silks; the back's cap folded over them
        for z in (-1, 1):
            Q = [(-1, q) for q in np.linspace(0, 1, 6)] + [(1, q) for q in np.linspace(1, 0, 6)]; L = []
            for d, q in Q: x, y = s.leaf(d, q, np.array(.004)); L.append((d * float(x), float(y) + .0012, z * (h / 2 + .0006)))
            add_(tube(smooth_path(L, 3), .0017, 6), 'cloth', '#7a2a22', '#c8b27a', (.0052, 500, 0, 0), ink=.7)
        if ribbon:
            q = [(.001, s.bt + .36 * s.t[1], h * .46), (.0022, s.bt + .37 * s.t[1], 0), (.003, s.bt + .36 * s.t[1], -h * .49), (.006, .012, -h * .5 - .006), (.010, .0016, -h * .5 - sq - .010), (.018, .0014, -h * .5 - sq - .010 - tail * .4), (.013, .0014, -h * .5 - sq - tail)]
            q = smooth_path(q, 5); wd = .0042; V = np.concatenate([q + (-wd, 0, 0), q + (wd, .0002, 0)]); n = len(q); i = np.arange(n - 1); add_(thick(Mesh(V, np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]), crease=-1), .0007), 'cloth', ribbon, geo_mix(ribbon, '#200806', .4), (0, 700, 0, .1), ink=.55, shine=.12)
        if clasps:         # two straps on the right board, let go and lying on the table; their pins on the left one
            x1 = s.t[1] * .75 + w + sq
            for z, a_ in ((-.27, -9), (.25, 6)):
                n = 9; u = np.linspace(0, 1, n); y = np.interp(u, [0, .10, .3, 1], [bt + .0010, bt + .0014, .0032, .0022]); X = x1 - .016 + u * .066; Z = z * h + np.sin(np.radians(a_)) * (X - x1).clip(0); V = np.concatenate([np.stack([X, y, Z - .0070], 1), np.stack([X, y, Z + .0070], 1)]); i = np.arange(n - 1); add_(thick(Mesh(V, np.concatenate([np.stack([i, i + n, i + n + 1], 1), np.stack([i, i + n + 1, i + 1], 1)]), crease=-1), .0018), 'leather', geo_mix(c, '#201008', .25), geo_mix(c, '#120a06', .5), shine=.2)
                e = (X[-1], .0022, Z[-1]); add_(add([rbox(.020, .0042, .018, .0014, (2, 1, 2)).move(e[0] + .006, .0034, e[2]), rbox(.010, .0030, .009, .001).move(e[0] + .020, .0030, e[2])]), 'brass', '#a07c38', '#54452c', (-.05,), shine=.8, ink=.8)
        return s


def geo_mix(a, b, t): return '#%02x%02x%02x' % tuple(int(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t)) for i in (1, 3, 5))


def line(s, d, u, v, r=.00050):
    n = 60; a, b = np.linspace(u[0], u[1], n), np.linspace(v[0], v[1], n); x, y, z = s.page(d, a, b, .0019); return tube(np.stack([x + 0 * z, y + 0 * z, z + 0 * x], 1), r, 3)


def scribble(S, bk, o, L, seed=3):
    """what is written on an open page, seen from across the room and on the way in (over the table the game writes the words itself): L [(side, u0, u1, v, thick, colour)]"""
    r = rng(seed); C = {}
    for d, u0, u1, v, th, c in L:
        u = u0
        while u < u1 - .02:
            e = min(u1, u + .05 + .13 * r.random()); n = 9; a = np.linspace(u, e, n); uu = a if d > 0 else 1 - a; x, y, z = bk.page(d, uu, np.full(n, v), .0010); z = z + min(th, .0014) * .5 * np.sin(np.arange(n) * 2.4 + r.random() * 6); C.setdefault(c, []).append(tube(np.stack([x, y, z], 1), th, 4)); u = e + .022
    for c, m in C.items(): S.add(add(m).move(*o), 'plain', c, ink=0, shine=0, shadow=False)


def closed(S, o, w, h, t, c='#4a1e1a', ry=0.0, seed=1, bt=.0052, sq=.006, edge=('#ad9c72', '#7e6d4a'), tool='#a8843c', dev='cross', clasps=True, cords=4):
    """a shut book on its back board, spine left, head away from us. dev: what is stamped on the board (cross, seal, key, cards)"""
    P = lambda m: m.rot('y', ry).move(*o); add_ = lambda m, *a, **k: S.add(P(m), *a, **k); dk = geo_mix(c, '#120a06', .45); W, H = w / 2, h / 2
    add_(box(-W + .004, W - sq, bt, t - bt, -H + sq, H - sq, .0008, (12, 7, 16), .0006, seed), 'straw', *edge, ink=.6, shine=.04)
    L = [box(-W + .003, W - sq - .0004 + .0006 * (k % 2), bt + (t - 2 * bt) * k / 7 - .0003, bt + (t - 2 * bt) * k / 7 + .0003, -H + sq - .0006, H - sq + .0006, .0001) for k in range(1, 7)]; add_(add(L), 'plain', '#5e4e34', ink=.25)
    B = [box(-W, W, y, y + bt, -H, H, .0024, (10, 1, 14), .0010, seed + k) for k, y in enumerate((0, t - bt))]
    def back(u, v): a = (u - .5) * np.pi; hz = -H + v * 2 * H; k = sum(np.exp(-((v - q) / .013) ** 2) for q in np.linspace(.13, .87, cords)); r = .0048 + .0026 * k; return -W - np.cos(a) * r - .0002, t / 2 + np.sin(a) * (t / 2 - .0002), hz
    add_(add(B), 'leather', c, dk, shine=.26); add_(thick(grid(back, 14, 90), .0014), 'leather', c, dk, shine=.30)
    y = t + .0002; G = []; T = lambda p, r=.0007: tube([(a, y, b) for a, b in p], r, 4)
    for e in (.013, .018): G.append(tube([(-W + e + .006, y, -H + e), (W - e, y, -H + e), (W - e, y, H - e), (-W + e + .006, y, H - e)], .0006, 4, closed=True))
    if dev == 'cross': G += [T([(0, -.030), (0, .034)], .0022), T([(-.020, .012), (.022, .012)], .0022)]
    if dev == 'seal': G += [tube([(np.cos(a) * r, y, np.sin(a) * r) for a in np.linspace(0, 6.283, 33)[:-1]], .0009, 4, closed=True) for r in (.026, .020)] + [T([(0, -.012), (0, .013)], .0018), T([(-.008, .004), (.008, .004)], .0018)]
    if dev == 'key': G += [tube([(np.cos(a) * .010, y, .022 + np.sin(a) * .010) for a in np.linspace(0, 6.283, 21)[:-1]], .0016, 4, closed=True), T([(0, .012), (0, -.032)], .0019), T([(0, -.030), (.012, -.030)], .0019), T([(0, -.021), (.009, -.021)], .0019)]
    if dev == 'cards':
        for k, a in enumerate((-16, 0, 16)): q = A([(-.012, -.020), (.012, -.020), (.012, .016), (-.012, .016)]); r_ = np.radians(-a); q = q @ A([[np.cos(r_), np.sin(r_)], [-np.sin(r_), np.cos(r_)]]) + ((k - 1) * .013, .002 - .003 * abs(k - 1)); G.append(tube([(p[0], y + .0001 * k, p[1]) for p in q], .0010, 4, closed=True))
    add_(add(G), 'brass', tool, geo_mix(tool, '#3a2a14', .5), (.12,), shine=.55, ink=.35)
    C = []
    for sx, sz in ((1, -1), (1, 1), (-1, -1), (-1, 1)):
        x1, z1 = sx * (W + .0010), sz * (H + .0010); q = [(x1, z1), (x1 - sx * .026, z1), (x1 - sx * .021, z1 - sz * .008), (x1 - sx * .008, z1 - sz * .021), (x1, z1 - sz * .026)]; q = q if sx * sz > 0 else q[::-1]; C.append(plate(q[::-1], .0020, .0005).place((0, t + .0010, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0))); C.append(ball(.0032, .0026, .0032, 9).move(x1 - sx * .009, t + .0016, z1 - sz * .009))
    if clasps:
        for z in (-.26, .24): C += [rbox(.016, .0026, .011, .0008).move(W - .010, t + .0010, z * h), box(W - .0005, W + .0022, .004, t - .001, z * h - .0045, z * h + .0045, .0008)]
    add_(add(C), 'brass', '#9a7636', '#54452c', (-.05,), shine=.7, ink=.8)


if __name__ == '__main__':      # python3 table_book.py out.jpg [cam: 0 the table's, 1 low]: a look at both
    import sys, table_cam as tc, table_shop as ts, props as pr
    from PIL import Image
    c = ts.solve(.9, 2.0, 2.86, 948, 118, 1080); low = len(sys.argv) > 2 and sys.argv[2] == '1'; cam = tc.Cam(**c); print(c)
    if low: cam = tc.Cam(cx=.32, cz=1.62, E=1.22, ph=.42, FL=1500, th=-.28)
    S = tc.TableScene(cam); pr.wood(S, box(-1, 1, .8, .9, 1.9, 3.0, .01), ('#6a4a30', '#4c3826'), .38, .9); S.lamp((.1, 1.9, 2.75), '#ffb870', 2.6, .05, 8, 1.1); S.lamp((0, 1.75, 1.6), '#ffcf9a', .9, .1, 8, .3); S.amb = (.05, .05, .06); S.expo = 1.35
    Open(.345, .470, .034, .040).put(S, (0, .9, 2.32), rules=(.09, .93, .07, .90, 0)); closed(S, (-.52, .9, 2.70), .14, .19, .032, dev='cross', ry=4); closed(S, (.55, .9, 2.7), .14, .19, .04, c='#26382c', dev='cards', ry=-5); closed(S, (.55, .9, 2.35), .15, .20, .036, c='#22242c', dev='seal')
    im = S.shot(1.0 if len(sys.argv) < 4 else float(sys.argv[3]), (0, 0, 1600, 1000), spp=.6); Image.fromarray((im * 255 + .5).astype(np.uint8)).save(sys.argv[1], quality=93)
