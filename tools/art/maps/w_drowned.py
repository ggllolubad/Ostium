"""The Drowned Kingdom: three widths of a ship's sail, sewn, roped, painted with lime by the harbour fishers; it has lain under the sea since"""
from lk import *
PAL = dict(ink=0x101a1e, fill=0xe9e6d2, red=0xf8744a, redt=0xffa27c, road=0xeeead6, text=0xf1edda, halo=0x142024, patch=0x1c2e31, pk=.55, hw=2.0, a1=.92, a2=.62, rose=0x142024, dark=True, wash=0x8fa79c)
def land(s):
    l = L(s, 5); P = l.P
    # the bottom, by fathoms: the lines a sounding lead gives
    f = s.n(330, 5, 2, .4) + .25 * np.exp(-((s.X - 1250) / 420) ** 2 - ((s.Y - 760) / 210) ** 2) + .22 * np.exp(-((s.X - 230) / 330) ** 2 - ((s.Y - 170) / 190) ** 2)
    l.deep = f
    for i, v in enumerate((.42, .52, .62, .72, .84)):
        cs, _ = cv2.findContours((f > v).astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
        for c in cs:
            c = c[:, 0].astype(float) / s.S + (s.x0, s.y0)
            if len(c) / s.S > 150: 
                c = c[::max(1, int(5 * s.S))]; m = (c[:, 0] > s.x0 + 26) & (c[:, 0] < s.x0 + s.w - 26) & (c[:, 1] > s.y0 + 24) & (c[:, 1] < s.y0 + s.h_ - 30)
                for q in np.split(np.arange(len(c)), np.nonzero(~m)[0]):
                    q = q[m[q]]
                    if len(q) > 5: l.ln(c[q], 1.4 if i % 2 else 2.0, .30 if i % 2 else .42, .4)
    # the surface, along the top: nothing of the kingdom stands above it but a cross
    waves(l, 60, 545, 172, 30, 3., 1, 2, 12); waves(l, 1058, 1540, 168, 30, 3., 1, 2, 12)
    for x, y, q, fx in ((88, 262, 46, 1), (142, 270, 54, 1), (210, 262, 44, -1), (262, 268, 58, 1), (420, 262, 50, 1), (478, 268, 44, 1)): house(l, x, y + 4, q * 1.12, .8, fx)
    tower(l, 352, 280, 40, 80, 66, .8)
    church(l, 1226, 318, 106, .8)
    for x, y, h in ((1130, 316, 84), (1150, 318, 60), (1446, 316, 92), (1464, 318, 60), (62, 280, 70), (300, 286, 44), (520, 280, 66), (532, 283, 48)): l.cv([(x, y), (x - 7, y - h * .3), (x + 6, y - h * .6), (x - 3, y - h)], 3.2, .95); [l.cv([(x + (-3 if i % 2 else 3), y - h * (.15 + .14 * i)), (x + (-13 if i % 2 else 13), y - h * (.24 + .14 * i))], 2.2, .9) for i in range(5)]
    # the great bell where it came to rest, and how far it can be heard
    for r, k in ((104, .9), (128, .75), (154, .6), (182, .45)):
        for a0, a1 in ((188, 238), (300, 352)): l.ln(np.c_[1490 + np.cos(t := np.radians(np.linspace(a0, a1, 24))) * r, 790 + np.sin(t) * r * .86], 2.6, k, .5, .9)
    bell(l, 1488, 822, 124, .8, 10)
    l.ln([(1400, 834), (1440, 830), (1545, 836)], 2.2)
    # what swims over the drowned streets
    t = np.linspace(0, 1, 60); c = np.c_[250 + 470 * t, 806 - 17 * np.sin(t * 10.5) - 8 * t]; t2 = np.gradient(c, axis=0); t2 /= np.hypot(*t2.T)[:, None]; n = np.c_[-t2[:, 1], t2[:, 0]]; w = 13. * np.sin(np.clip(t * 1.03 + .03, 0, 1) * np.pi) ** .55; o = np.vstack([c + n * w[:, None], (c - n * w[:, None])[::-1]]); l.form(o, 2.8, .7); l.hat(np.vstack([c + n * w[:, None], c[::-1]]), 70, 4.2, 1.2); [l.ln([c[i] - n[i] * w[i], c[i] - n[i] * (w[i] + 7) + t2[i] * 5], 1.6, .9) for i in range(5, 52, 2)]
    l.cv([c[-1] + (0, -6), c[-1] + (16, -8), c[-1] + (30, 0), c[-1] + (14, 6), c[-1] + (2, 7)], 2.4); l.ln([c[-1] + (12, 0), c[-1] + (29, 0)], 1.6)
    for x, y, q in ((1180, 806, 9), (1204, 812, 6), (880, 800, 8), (902, 808, 6), (1010, 812, 7)): l.form(tr(spline([(-1.6, 0), (-.4, -.6), (.8, 0), (-.4, .6)], 5, True), x, y, q), 1.6, .5); l.ln(tr([(-1.5, 0), (-2.4, -.6), (-2.3, .6), (-1.5, 0)], x, y, q), 1.6)
    return l
def make(S):
    s = Sheet(4, 90, 1592, 836, S, 41); s.th = 5; s.side = hexc(0x1b2322)
    o = outline([(30, 114), (400, 109), (800, 113), (1200, 108), (1568, 113), (1572, 400), (1567, 640), (1571, 905), (1180, 909), (780, 903), (400, 910), (28, 905), (32, 620), (27, 380)], 2.4, 9, 3)
    body = s.poly(o); e = s.edge(body)
    # weave: over and under, yarns of uneven thickness; three widths meet in felled seams
    wy = s.n((60, 60), 1, 2) * 6; u = (s.X + wy) / 2.5; v = (s.Y + s.n((60, 60), 2, 2) * 6) / 2.5; ca = np.where((np.floor(u) + np.floor(v)) % 2 > 0, 1., 0.); fu, fv = u % 1 - .5, v % 1 - .5; th1 = .7 + .6 * hsh(np.floor(v)); th2 = .7 + .6 * hsh(np.floor(u) + 71)
    weave = np.where(ca > 0, np.cos(fv * np.pi) * th1 * (.55 + .45 * np.cos(fu * np.pi)), np.cos(fu * np.pi) * th2 * (.55 + .45 * np.cos(fv * np.pi))).astype(F32)
    h = weave * .62 + 5.5 * s.n(230, 3, 3) + 1.8 * s.n((150, 40), 4, 3)
    # old creases from the locker: folded in four one way, twice the other; sharp, a little off
    for k, x in enumerate((414, 806, 1192)): d = s.X - x - 7 * (s.n(120, 11 + k, 2) - .5); h += (1 if k % 2 else -1) * (1.9 * np.exp(-np.abs(d) / 9) + 1. * np.exp(-(d / 1.6) ** 2))
    d = s.Y - 512 - 6 * (s.n(120, 15, 2) - .5); h += 1.8 * np.exp(-np.abs(d) / 9) + np.exp(-(d / 1.6) ** 2)
    seam = np.zeros_like(h); st = np.zeros_like(h)
    for k, y in enumerate((372, 664)):
        d = s.Y - y - 5 * (s.n(200, 21 + k, 2) - .5); m = sst(8.5, 7.3, np.abs(d)); seam = np.maximum(seam, m); h += m * 1.9
        for q in (-5.4, 5.4): dd = d - q; b = np.clip(1 - (dd / 1.05) ** 2, 0, 1); c = ((s.X + 3 * k) % 8.) / 8.; st = np.maximum(st, b * sst(.0, .14, c) * sst(.74, .6, c))
    h += st * 1.2
    h = h + 3.2 * np.exp(-e / 9) * s.n(34, 31, 2)
    # hem and bolt rope: three strands laid round
    hem = sst(17, 16, e) * body; h += hem * 1.5; rope = np.zeros_like(h); q = o; Lr = np.r_[0, np.cumsum(np.hypot(*np.diff(np.vstack([q, q[:1]]), axis=0).T))]
    dm = np.full_like(h, 99.); pa = np.zeros_like(h)
    # distance to the outline and how far along it (coarse, then used for the twist)
    cs = np.uint8(body > .5); rim = cv2.morphologyEx(cs, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)); dt, lb = cv2.distanceTransformWithLabels(1 - rim, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(rim); 
    from scipy.spatial import cKDTree
    dq = np.vstack([np.linspace(q[i], q[(i + 1) % len(q)], 9)[:-1] for i in range(len(q))]); lp = np.arange(len(dq)) / len(dq) * Lr[-1]; tb = np.zeros(lb.max() + 1, F32); tb[lb[ys, xs]] = lp[cKDTree(dq).query(np.c_[xs, ys] / S + (s.x0, s.y0))[1]]; al_ = tb[lb]; d = dt / S; sg_ = np.where(cs > 0, 1, -1) * d
    R = 5.4; r2 = np.clip(1 - (sg_ / R) ** 2, 0, 1); rope = r2 > 0; z = np.sqrt(r2) * R * 1.35; tw = ((al_ + sg_ * 1.1) / 10.) % 1; z = z * (1 - .20 * np.exp(-((tw - .5) / .13) ** 2)); s.al = np.maximum(body, sst(0, .05, r2)); h = np.where(rope, np.maximum(z + 2.5, h * 0), h)
    s.h = h.astype(F32)
    # colour: grey-green of old hemp, sea-stained; darker where the damp stayed
    c0, c1, c2, c3 = map(hexc, (0x3a5856, 0x274043, 0x1a2c31, 0x5f7268)); t = sst(.34, .70, s.n(190, 41, 4)); col = mix(np.broadcast_to(c0, s.col.shape), c1, t * .9); col = mix(col, c2, np.clip(.95 * np.exp(-e / 70) * (.35 + s.n(80, 42, 3)) + .35 * sst(.55, .8, s.n(70, 43, 3)), 0, 1)); col = mix(col, c3, .30 * sst(.58, .82, s.n(48, 44, 3)))
    col = col * (.90 + .20 * weave[..., None]) * (1 + .16 * (s.n((90, 1.6), 45, 1) - .5) + .16 * (s.n((1.6, 90), 46, 1) - .5))[..., None]
    # tide marks: where the water stood and went down, salt left in a line
    for k, (x, y, r) in enumerate(((1660, 980, 420), (1690, 1010, 560), (-60, 60, 330), (640, 1010, 190), (980, 40, 150))):
        d = np.hypot(s.X - x, s.Y - y) + 90 * (s.n(110, 51 + k, 4) - .5) - r; g = s.n(9, 61 + k, 2); rimk = np.exp(-(d / 1.7) ** 2) * (.35 + .9 * g) + .5 * np.exp(-np.clip(-d, 0, 99) / 12) * (d < 0) * g; col = mix(col, hexc(0xc9cdbc), np.clip(rimk, 0, 1) * .55); col = mix(col, c2, .22 * (d < 0) * np.exp(-np.clip(-d, 0, 999) / 160))
    # verdigris run down from the grommets
    s.col = col
    s.ground = None
    l = land(s); a, tn = l.P.a * quiet(s, .55), l.t * quiet(s, .55)
    # lime paint: it lies on top of the threads and has let go of the high ones
    wear = sst(.18, .62, s.n(30, 71, 3) + .22 * weave - .10 + .1 * s.n(3, 72, 1)); br = sst(.20, .55, .55 * s.n((26, 2.0), 73, 2) + .45 * weave); pa_ = np.clip(a * (.50 + .55 * wear) * (.72 + .34 * br), 0, 1); s.h += a * .55 * wear
    dp = blur(l.deep, 2 * S); s.col = s.col * (1 - .34 * sst(.50, .80, dp) + .16 * sst(.52, .34, dp))[..., None]; tn = np.clip(tn, 0, 1) * (.45 + .5 * br) * (.6 + .5 * wear); s.col = mix(s.col, hexc(0x8ea79c), np.clip(blur(tn, .5 * S) * .62, 0, .62)); s.col = mix(s.col, hexc(0xdadccb), np.clip(pa_ * .86, 0, 1))
    s.col = mix(s.col, hexc(0x7c8878), st * .85); s.col = np.where(rope[..., None], mix(np.broadcast_to(hexc(0x8a8468), s.col.shape), hexc(0x4b5648), np.clip(s.n(60, 81, 3) * 1.3, 0, 1)) * (1 - .5 * np.exp(-((tw - .5) / .12) ** 2))[..., None], s.col)
    # clean round holes: the void took them, thread and all; the wood shows
    hole = np.zeros_like(h)
    for x, y, r in ((566, 868, 0), (1553, 330, 15), (52, 640, 11)):
        if r: hole = np.maximum(hole, sst(r + .5, r - .5, np.hypot(s.X - x, s.Y - y)))
    s.al = s.al * (1 - hole)
    # barnacles by the corner that lay on the rock
    r = rng(7); B = []
    for cx, cy, n_, sp in ((1536, 884, 20, 22), (62, 892, 9, 18), (50, 128, 7, 14)):
        for _ in range(n_): B.append((cx + r.normal(0, sp), cy + r.normal(0, sp * .45), r.uniform(3.6, 10.5)))
    for x, y, q in sorted(B, key=lambda b: b[2]):
        d = np.hypot(s.X - x, (s.Y - y) * 1.1); m = d < q * 1.05
        if not m.any(): continue
        ys, xs = np.nonzero(m); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); d = d[sl]; an = np.arctan2(s.Y[sl] - y, s.X[sl] - x); z = np.clip((q - d) / (q * .62), 0, 1) * q * .8 * (1 + .12 * np.cos(an * 6 + x)); k = d < q * .36; z = np.where(k, z * .35, z); m = (d < q) & (s.al[sl] > .4); s.h[sl] = np.where(m, s.h[sl] + z, s.h[sl]); s.col[sl] = np.where(m[..., None], np.where(k[..., None], hexc(0x20262a), hexc((0xb3b5a4, 0x9aa79c, 0xc4bfa8)[int(x) % 3]) * (.82 + .2 * np.cos(an * 6 + x))[..., None]), s.col[sl])
    s.gl = np.clip(.25 * sst(.5, .8, s.n(60, 91, 3)), 0, 1)
    return s
