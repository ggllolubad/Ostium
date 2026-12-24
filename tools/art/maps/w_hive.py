"""The Venom Spires: a sheet torn from the wall of a nest, the wasps' own paper, chewed from bark and fence posts and coats; a carter drew his road on it with a burnt stick"""
from lk import *
PAL = dict(ink=0x15120e, fill=0xf0e8d0, red=0xa01210, redt=0x860d0c, road=0x16120d, text=0x16120d, halo=0xe2dac4, patch=0xdcd4be, pk=.72, hw=2.2, a1=.9, a2=.62, wax=0xe08070, rose=0xdcd4be)
LIGHT = dict(amb=.42)
LAY = dict(reach=1.4)
def land(s):
    l = L(s, 31, 1.1)
    tp = []
    for x, y, w, h, sd in ((96, 288, 60, 104, 1), (168, 298, 82, 112, 2), (246, 286, 56, 92, 3), (470, 284, 58, 100, 5), (1110, 286, 60, 98, 6), (1262, 298, 88, 110, 7), (1350, 286, 58, 94, 8), (1492, 298, 76, 106, 9)): tp.append(spire(l, x, y, w, h, sd))
    zig(l, (232, 118), tp[1], 1); zig(l, (1196, 118), tp[5], 2); zig(l, (1430, 120), tp[7], 3)
    comb(l, 1502, 772, 15, 3, .5, 3); wasp(l, 1372, 800, 58, -24)
    # the plain road, its stones, the cart that did not arrive
    track(l, [(60, 690), (190, 668), (330, 700), (480, 660), (640, 690), (800, 640), (960, 668), (1110, 610), (1260, 640), (1420, 600), (1560, 612)], 10, .62, 1.8)
    track(l, [(640, 690), (690, 760), (660, 838)], 8, .55, 1.6); track(l, [(800, 640), (830, 520), (780, 420), (810, 300)], 8, .55, 1.6)
    for x, y in ((420, 648), (900, 632), (1180, 604), (770, 470)): stone(l, x, y, 24)
    wasp(l, 560, 822, 46, 14); wasp(l, 900, 812, 38, 160); wasp(l, 330, 792, 30, -40)
    for x, y, w, h, sd in ((318, 560, 40, 72, 12), (1010, 560, 38, 66, 13), (640, 420, 36, 62, 14), (1200, 790, 44, 84, 15), (1080, 820, 30, 50, 16), (930, 380, 34, 56, 17), (1310, 480, 36, 60, 18), (520, 560, 30, 48, 19), (760, 826, 34, 60, 20)): spire(l, x, y, w, h, sd, .4)
    for x, y in ((240, 440), (456, 470), (706, 560), (880, 740), (1130, 480), (1250, 720), (400, 380), (1420, 480), (560, 760)): [l.ln([(x + i * 6, y), (x + i * 6 + (i - 1.5) * 2.4, y - 11 - (i % 2) * 4)], 1.5, .7) for i in range(4)]
    return l
def zig(l, a, b, sd):
    """a stroke of lightning as a carter draws one: three hard turns and a spur"""
    a, b = A(*a), A(*b); d = b - a; n = A(-d[1], d[0]) / np.hypot(*d); s_ = 1 if sd % 2 else -1; P = [a, a + d * .34 + n * 13 * s_, a + d * .42 - n * 9 * s_, a + d * .74 + n * 9 * s_, a + d * .80 - n * 5 * s_, b]; l.ln(P, 4.6, 1, .2, .25); l.ln([P[2], P[2] + d * .20 - n * 17 * s_, P[2] + d * .30 - n * 13 * s_, P[2] + d * .5 - n * 24 * s_], 2.8, 1, .2, .7)
def wasppaper(s, sc=1., seed=3):
    """the bands: every wasp lays one mouthful in a curved strip against the last; each load came from another post. -> (tone index 0..1, relief, edge line, place along, across)"""
    X = s.X + 34 * (s.n(150 * sc, 1, 3) - .5); Y = s.Y + 34 * (s.n(150 * sc, 2, 3) - .5); i, U, V, E = fans(X, Y, 122 * sc, 78 * sc, seed)
    # inside each fan the strips are arcs about a far point below it
    th = (hsh(i * 53) - .5) * 1.1; cx = U + np.sin(th) * 118 * sc; cy = V + np.cos(th) * 118 * sc; r = np.hypot(X - cx, Y - cy) + 5 * sc * (s.n(40 * sc, 3, 3) - .5); w = 6.2 * sc * (.8 + .5 * hsh(i * 29)); k = np.floor(r / w); f = r / w - k; tone = hsh(k * 1.37 + i * 311)
    return tone, f, i, r, np.arctan2(X - cx, Y - cy) * 118 * sc, E * 1.6
def make(S):
    s = Sheet(-30, 84, 1668, 860, S, 71); s.th = 6; s.side = hexc(0x4a4132)
    base = [(30, 118), (300, 110), (640, 116), (980, 108), (1330, 114), (1570, 110), (1578, 330), (1564, 560), (1580, 760), (1566, 900), (1300, 908), (1010, 900), (700, 912), (380, 902), (30, 910), (22, 700), (34, 480), (20, 260)]
    lay_ = [s.poly(outline(base, a, 9, sd, True, .9)) for a, sd in ((7.5, 3), (6.5, 8), (5.5, 14))]
    # three leaves thick: each torn a little further in than the one under it
    ins = lambda m, d: (cv2.distanceTransform(np.uint8(m > .5), cv2.DIST_L2, 5) / S - d - 9 * s.n(26, 5 + d, 3))
    m0 = lay_[0]; e0 = ins(np.pad(lay_[0], 1)[1:-1, 1:-1] * 1., 0); e1 = ins(np.minimum(lay_[0], lay_[1]), 5); e2 = ins(np.minimum(np.minimum(*lay_[:2]), lay_[2]), 11); L1, L2 = sst(0, .8, e1), sst(0, .8, e2); s.al = m0
    tone, f, i, r, al, gap = wasppaper(s, 1.); tone2, f2, i2, r2, al2, _ = wasppaper(s, 1.25, 9); inner = L2 > .5; T = np.where(inner, tone, tone2); f_ = np.where(inner, f, f2); r_ = np.where(inner, r, r2); al_ = np.where(inner, al, al2)
    cols = np.stack([hexc(c) for c in (0xd2c8ae, 0xbdb29a, 0xded5bb, 0xa89d88, 0xcdbf9f, 0xc6c4b6, 0xe4dcc6, 0xb8aa9a)]); n = len(cols); q = np.clip((T * n).astype(int), 0, n - 1); col = cols[q].astype(F32); col = mix(col, hexc(0xd2c8b0), .42)
    fib = s.n(1.6, 21, 2); X_ = np.stack([al_ / 26, r_ / 1.1], -1).astype(F32); g = cv2.remap(rng(5).random((512, 512)).astype(F32), (X_[..., 0] * 1. + 4096) % 511, (X_[..., 1] + 4096) % 511, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); col = col * (.88 + .24 * g[..., None]) * (.96 + .08 * fib[..., None])
    h = np.sqrt(np.clip(1 - (f_ * 2 - 1) ** 2, 0, 1)) * .80 + (1 - f_) * .35 + g * .35 + L1 * 2.2 + L2 * 2.4 + 9 * s.n(210, 22, 3) + 3.5 * s.n(60, 23, 2); ln = np.exp(-(np.minimum(f_, 1 - f_) / .07) ** 2) * .20; edge = np.exp(-(np.where(inner, gap, 1) / .045) ** 2); h += np.clip(1 - np.where(inner, gap, 1) / .5, 0, 1) * 1.6; col = col * (1 - .45 * ln - .22 * edge)[..., None]
    bz = np.exp(-np.abs(e0) / 26) * (.4 + s.n(50, 24, 3)); col = mix(col, hexc(0x5f5442), np.clip(bz * .8, 0, .8)); col = mix(col, hexc(0x57604a), .30 * sst(.56, .78, s.n(110, 25, 4)))
    h += np.exp(-np.clip(e2, 0, 99) / 9) * 4.5 * s.n(40, 26, 2) * L2
    # the strike it was torn from under: a fern burnt through the top leaf
    s.h = h.astype(F32); s.col = col.astype(F32); B = L(s, 77); B.P.a[:] = 0
    def fern(p, a, L0, w, d, r, bend=0.):
        p = np.array(p, float); q = [p]; n = max(3, int(L0 / 7))
        for _ in range(n): a += r.normal(bend, .085); q.append(q[-1] + 7 * np.array([np.cos(a), np.sin(a)]))
        B.ln(q, w, 1, .35, .97)
        if d:
            for j in range(2, n - 1, 3): sg_ = 1 if (j // 3) % 2 else -1; fern(q[j], a + sg_ * r.uniform(.55, .85), L0 * .52 * (1 - j / n) + 6, max(1.0, w * .55), d - 1, r, -sg_ * .02)
    r_g = rng(8); fern((1590, 116), 2.98, 250, 4.8, 2, r_g); fern((1590, 124), 2.15, 230, 4.2, 2, r_g); fern((1584, 126), 1.72, 250, 4.0, 2, r_g)
    bn = np.clip(B.P.a, 0, 1); hb = np.clip(blur(bn, 2.6 * S) * 1.4, 0, 1); s.col = mix(s.col, hexc(0x4e3a2a), hb * .5); s.col = mix(s.col, hexc(0xe6dfe4), bn * .55); s.h -= bn * 1.6; s.em = (blur(bn, 1.6 * S)[..., None] * hexc(0x8b7ad0) * .05).astype(F32)
    l = land(s); a, tn = l.P.a * quiet(s, .55), l.t * quiet(s, .55)
    # a burnt stick: it takes on the high side of every strip, and dust falls beside it
    gr = .60 + .62 * sst(.25, .6, .55 * g + .45 * s.n(2.4, 31, 2) + .10 * np.sin(f_ * np.pi)); a = np.clip(a * gr * (.86 + .26 * s.n(18, 32, 2)), 0, 1); dust = np.clip(blur(shift(l.P.a, 1.5 * S, 2.5 * S), 3 * S), 0, 1) * s.n(1.8, 33, 1); s.col = mix(s.col, hexc(0x3a342b), np.clip(dust * .55, 0, .5)); s.col = mix(s.col, hexc(0x4b4334), np.clip(tn * .62 * gr, 0, .7)); s.col = mix(s.col, hexc(0x17130f), a * .95)
    # cells still on the back of it, where the rim is broken: right side and lower left
    for cx, cy, R_, n_, sd in ((1560, 666, 11.5, 3, 4), (30, 872, 10.5, 3, 7), (1564, 716, 11.5, 2, 9)):
        r = rng(sd)
        for a_ in range(-n_, n_ + 1):
            for b_ in range(-n_, n_ + 1):
                x = cx + R_ * 1.74 * (a_ + .5 * (b_ % 2)); y = cy + R_ * 1.5 * b_
                if np.hypot(x - cx, y - cy) > R_ * 1.7 * n_ * (.8 + .3 * r.random()): continue
                hx = lambda k: [(x + R_ * k * np.cos(np.radians(60 * j + 30)), y + R_ * k * np.sin(np.radians(60 * j + 30))) for j in range(6)]; O, I = s.poly(hx(1.02)), s.poly(hx(.80)); w = np.clip(O - I, 0, 1); s.al = np.maximum(s.al, O); kind = r.random(); s.h = np.where(O > .5, 9 + 3.5 * w, s.h); s.col = mix(s.col, hexc(0xa3967c) * r.uniform(.85, 1.1), O)
                if kind < .30: d = np.hypot(s.X - x, s.Y - y) / R_; s.h = np.where(I > .5, 11 + 4.5 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), s.h); s.col = mix(s.col, hexc(0xd9d0b8) * r.uniform(.8, 1.), I)
                else: dy = np.clip((s.Y - y + s.X - x) / (R_ * 1.8) * .5 + .5, 0, 1); s.h = np.where(I > .5, -3, s.h); s.col = mix(s.col, mix(np.broadcast_to(hexc(0x14100c), s.col.shape), hexc(0x4c4028), dy ** 2), I)
    s.gl = np.zeros_like(s.h)
    return s
