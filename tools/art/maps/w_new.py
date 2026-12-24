"""the eleven maps after the first four, whole. MAKE[world](S) -> Sheet"""
from lk4 import *
full = lambda s, c: np.broadcast_to(hexc(c), s.col.shape)
BASE = [(28, 112), (300, 108), (560, 113), (800, 108), (1080, 113), (1320, 108), (1572, 112), (1569, 330), (1573, 560), (1568, 760), (1572, 908), (1300, 911), (1000, 906), (700, 911), (380, 907), (28, 910), (31, 700), (26, 480), (30, 260)]
def frame(S, sd, pts=None, amp=2.2, rough=.4, pad=(-8, 84, 1616, 868)):
    s = Sheet(*pad, S, sd); s.o = outline(pts or BASE, amp, 8, sd, rough=rough); s.al = s.poly(s.o); return s, s.edge()
def finish(s, col, h, gl=None): s.col = col.astype(F32); s.h = h.astype(F32); s.gl = s.gl if gl is None else (gl * np.ones(s.h.shape, F32)).astype(F32); return s
def inkof(l, s, low=.55): q = quiet(s, low); return l.P.a * q, l.t * q
# ================================================================ the Rotmire: eel skins
def l_mire(l):
    # left bank: a hamlet; right bank: the reeve's boathouse; foot: the moot-hall that will walk off
    oldtree(l, 86, 262, 104, 5); fenhouse(l, 184, 246, 128, 26, 1.15, .34, smoke=True, sd=3); fenhouse(l, 344, 254, 92, -34, .85, .38, sd=8, hip=.0); tuft(l, 446, 258, 38, 8); tuft(l, 474, 262, 28, 5)
    tuft(l, 1106, 258, 34, 7); net(l, 1146, 264, 100, 1.55); tuft(l, 1322, 264, 30, 6); oldtree(l, 1448, 268, 140, 5); heron(l, 1372, 270, 84, -1); punt(l, 1524, 264, 62, -1); ripple(l, 1420, 272, 220, .9)
    fenhouse(l, 1374, 822, 138, 22, 1.4, .36, sd=21, hip=.22)
    eel3(l, 226, 806, 330, 15); punt(l, 660, 822, 100); tuft(l, 770, 830, 40, 8); tuft(l, 800, 834, 28, 5); ripple(l, 920, 816, 120, .9, 3); oldtree(l, 1020, 834, 78, 31); tuft(l, 1130, 832, 34, 7)
    # behind the rooms: little, and each thing once
    ripple(l, 300, 556, 90, .8, 3); tuft(l, 352, 560, 28, 6); ripple(l, 900, 640, 100, .8, 3); tuft(l, 966, 644, 30, 6); oldtree(l, 520, 470, 76, 41); tuft(l, 1130, 720, 28, 6)
# five great water leaves and what is under them: stalk end, tip, half width, how full the tip end is, tone
LEAVES = [((1010, 540), (2, 508), 196, .75, 1), ((600, 486), (1598, 522), 200, .75, 1), ((985, 352), (6, 212), 176, .8, 0), ((640, 330), (1596, 200), 174, .8, 2), ((1000, 684), (4, 806), 168, .8, 2), ((620, 690), (1597, 806), 170, .8, 0)]
def mire(S):
    s, _ = frame(S, 11); s.al = np.zeros_like(s.h); h = np.zeros_like(s.h); col = np.zeros_like(s.col); r = rng(4); T = s.pen(9); H_ = s.pen(10); rimd = np.zeros_like(h); wob = 16 * (s.n(150, 3, 3) - .5); fine = 3.5 * (s.n(14, 4, 2) - .5)
    tones = [(0x3f3d20, 0x5d5930), (0x35301c, 0x4c4426), (0x453a20, 0x64542e)]
    for i, (b0, tp, W, full_, tn) in enumerate(LEAVES):
        b0, tp = A(*b0), A(*tp); D = tp - b0; L_ = np.hypot(*D); D /= L_; N = A(-D[1], D[0]); X_, Y_ = s.X - b0[0], s.Y - b0[1]; t = (X_ * D[0] + Y_ * D[1]) / L_; bend = (18 if i % 2 else -18) * np.sin(np.clip(t, 0, 1) * np.pi); v = X_ * N[0] + Y_ * N[1] - bend
        tc = np.clip(t, 0, 1); hw = W * np.clip(tc / .30, 0, 1) ** .62 * np.where(tc > .30, np.clip(1 - (np.maximum(tc - .30, 0) / .70) ** (2.1 + 1.6 * full_), 0, 1) ** .72, 1) + 7 * np.exp(-((tc - 1) / .02) ** 2); d = hw + wob + fine - np.abs(v); d = np.where((t < 0) | (t > 1), -9, d)
        for q in range(2 if i > 3 else 0):      # bitten once or twice at the rim
            u = r.uniform(.45, .85); sg_ = r.choice((-1, 1)); w_ = np.interp(u, [0, .3, .65, 1], [0, W, W * .92, 0]); c = b0 + D * L_ * u + N * sg_ * w_; k = np.hypot(s.X - c[0], s.Y - c[1]) - r.uniform(7, 13); d = np.minimum(d, k) if c[1] < 150 or c[1] > 885 else d
        m = sst(-.5, .7, d); inn = np.maximum(d, 0)
        # its own relief: a trough each side of the midrib, veins that leave it low and run with the rim, cross veins, a rim dried and curling up
        u = np.clip(np.abs(v) / np.maximum(hw, 1), 0, 1); rib = np.exp(-(v / (6.5 * (1.15 - .7 * tc))) ** 2); a = u ** .62 * 6.; vein = np.exp(-(np.abs(a - np.round(a)) * np.maximum(hw, 1) / 6. / 2.0) ** 2) * (a > .5) * (u < .97); cr_ = (t * L_ / 30 + 1.1 * u + .6 * s.n(60, 20 + i, 2)); cross = np.exp(-(np.abs(cr_ - np.round(cr_)) * 30 / 1.3) ** 2) * (np.abs(a - np.round(a)) > .05)
        hh = 6 + 3.0 * np.sin(np.clip(inn / 90, 0, 1) * 1.57) + 5.5 * np.exp(-inn / 9) * (.35 + s.n(46, 30 + i, 2)) + (3.6 * rib + .8 * vein + .25 * cross) * (1 - .55 * fld(s)) + 9 * s.n(190, 40 + i, 2)
        c0, c1 = (full(s, tones[tn][0]), hexc(tones[tn][1])); cc = mix(c0, c1, sst(.28, .74, s.n(150, 50 + i, 4))); cc = mix(cc, hexc(0x6d6a3a), (.50 * rib + .11 * vein + .03 * cross) * (1 - .6 * fld(s))); cc = cc * (1 - .10 * np.exp(-(np.abs(v) - 9) ** 2 / 60))[..., None]; cc = mix(cc, hexc(0x2a1f12), np.clip(np.exp(-inn / 15) * (.35 + .9 * s.n(38, 60 + i, 3)), 0, .85)); cc = mix(cc, hexc(0x252817), .5 * sst(.56, .8, s.n(84, 70 + i, 4)))
        for _ in range(7): c = b0 + D * L_ * r.uniform(.2, .9) + N * r.uniform(-.8, .8) * W; q = np.hypot(s.X - c[0], s.Y - c[1]) - r.uniform(5, 15) - 5 * (s.n(10, 80, 2) - .5); cc = mix(cc, hexc(0x2c2113), .5 * sst(2, -3, q))
        # what it throws on the leaf below; then it lies on top
        sh = np.clip(blur(shift(m, 7 * S, 8 * S), 5 * S), 0, 1) * (1 - m); col = col * (1 - (.62 - .26 * fld(s)) * sh)[..., None]; h = np.where(m > .5, hh + 3.2 * i, h); col = mix(col, cc, m); s.al = np.maximum(s.al, m); T.a *= 1 - m; H_.a *= 1 - m; s.line = np.maximum(s.line * (1 - m), np.exp(-((d - .6) / 1.1) ** 2) * .55)
        # its seam: a dozen long stitches of dark cord, only where another leaf lies under it
        if i:
            for sg_ in (-1, 1):
                for u in np.arange(.10, .97, 51 / L_) + r.uniform(-7, 7, len(np.arange(.10, .97, 51 / L_))) / L_:
                    w_ = float(W * min(1, u / .30) ** .62 * (max(0, 1 - ((u - .30) / .70) ** (2.1 + 1.6 * full_)) ** .72 if u > .30 else 1)); c = b0 + D * L_ * u + N * (sg_ * w_ + (18 if i % 2 else -18) * np.sin(u * np.pi)); g = lambda q: (min(s.H - 1, max(0, int((q[1] - s.y0) * S))), min(s.W - 1, max(0, int((q[0] - s.x0) * S))))
                    if not (40 < c[0] < 1560 and 128 < c[1] < 890): continue
                    o = c + N * sg_ * 14; c2 = c - N * sg_ * 13
                    if under[g(o)] < .9 or under[g(o + N * sg_ * 18)] < .9: continue
                    lean = D * r.uniform(-4, 4); T.line([c2 + lean, o - lean], 4.2, 1, .3, .15, step=5); [H_.fill(G.arc(*e, 2.6, 2.6, 0, 360, 10), 1) for e in (c2 + lean, o - lean)]
        under = s.al.copy()
    st, ho = np.clip(T.a, 0, 1), np.clip(H_.a, 0, 1); h += 3.0 * np.sqrt(np.clip(blur(st, .8 * S), 0, 1)) - 2 * ho; col = mix(col, hexc(0x110d08), ho * .9); col = mix(col, hexc(0x211a10), st * (.95 - .30 * fld(s)))
    l = L(s, 3, 1.2); l_mire(l); ia, it = inkof(l, s, .30); w_ = np.clip(ia * (.74 + .42 * s.n(9, 7, 2)), 0, 1) * s.al; h -= w_ * .9; col = mix(col, hexc(0x7f7a48), np.clip(it, 0, 1) * .40); col = mix(col, hexc(0xe3d9a6), w_ * .90); s.th = 5; s.side = hexc(0x1b170d); return finish(s, col, h, .30 * s.al)
# ================================================================ the Baths: the floor itself
def l_baths(l):
    dome(l, 238, 250, 140, 132, .5, True, 5)
    aqueduct(l, 1080, 1420, 252, 92, 5); l.form([(1420, 252), (1420, 128), (1500, 128), (1500, 252)], 5, .5); l.form([(1410, 130), (1460, 106), (1510, 130)], 5, .5); l.blk(np.vstack([[(1444, 252)], G.arc(1460, 206, 16, 18, 180, 360, 9), [(1476, 252)]]))
    cauldron(l, 1446, 826, 140)
    for x, fx in ((390, 1), (900, -1)):      # two dolphins, small stones
        f = lambda p: tr(p, x, 800, 150, 0, fx); l.form(f(spline([(-.80, -.02), (-.66, -.08), (-.58, -.20), (-.34, -.32), (-.04, -.34), (.26, -.24), (.48, -.04), (.60, .10), (.74, .06), (.90, .12), (.72, .20), (.72, .32), (.58, .26), (.46, .16), (.24, .02), (-.04, -.06), (-.34, -.04), (-.58, .02), (-.78, .06)], 5, True)), 3.2, .9); l.blk(f(spline([(-.10, -.32), (.06, -.52), (.16, -.28)], 4))); l.blk(f(spline([(-.30, -.05), (-.22, .14), (-.10, .16), (-.12, -.06)], 4))); l.blk(f(G.arc(-.52, -.13, .035, .035, 0, 340, 10))); l.ln(f([(-.78, .02), (-.58, -.03)]), 2.6); l.cv(f([(-.42, -.10), (-.05, -.15), (.36, -.0)]), 2.6)
def baths(S):
    s, e = frame(S, 12, None, 3., .9); l = L(s, 3, 1.35); l_baths(l); cx, cy = 6.6, 6.3; u = s.X / cx + .5 * hsh(np.floor(s.Y / cy) * 3.1) + .25 * s.n(30, 3, 2); v = s.Y / cy; iu, iv = np.floor(u), np.floor(v); fine = np.zeros_like(u) > 1
    bx = [(84, 100, 396, 256), (1064, 96, 1580, 256), (240, 736, 530, 832), (760, 736, 1050, 832), (1352, 656, 1540, 836)]; cu, cv_ = (iu + .5 - .5 * hsh(iv * 3.1)) * cx, (iv + .5) * cy
    for q in bx: fine |= (cu > q[0]) & (cu < q[2]) & (cv_ > q[1]) & (cv_ < q[3])
    iv0 = iv; iu, iv = np.where(fine, np.floor(u * 2) / 2 - .25, iu), np.where(fine, np.floor(v * 2) / 2 - .25, iv); fu, fv = np.where(fine, (u * 2) % 1, u - iu), np.where(fine, (v * 2) % 1, v - iv); idc = iu * 57.3 + iv * 131.7; j = hsh(idc)
    gr = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv)); tile = sst(.02, .11, gr - .03 * hsh(idc * 1.7)); cxs = (iu + .5 - .5 * hsh(iv0 * 3.1) - .12) * cx; cys = (iv + .5) * cy; X_, Y_ = np.clip((cxs - s.x0) * S, 0, s.W - 1).astype(F32), np.clip((cys - s.y0) * S, 0, s.H - 1).astype(F32); samp = lambda a: cv2.remap(blur(np.asarray(a, F32), 1.5 * S), X_, Y_, cv2.INTER_NEAREST); ink = samp(l.P.a) > .30; tn = samp(l.t) > .2; q = samp(quiet(s, .42)); dedge = samp(np.minimum(np.minimum(s.X - 28, 1572 - s.X), np.minimum(s.Y - 110, 909 - s.Y)))
    # pools: along the top strip, along the foot, two in the middle
    wm = s.poly(outline([(92, 254), (396, 252), (396, 272), (92, 276)], 2, 12, 3)) + s.poly(outline([(1070, 254), (1566, 254), (1566, 274), (1070, 272)], 2, 12, 4)) + s.poly(outline([(190, 798), (1130, 794), (1140, 830), (186, 830)], 3, 14, 5)); wat = samp(np.clip(wm, 0, 1)) > .5
    col = mix(full(s, 0xe0d0c6), hexc(0xccb4a8), (j ** 2 * (1 - .80 * fld(s)))[..., None]); col = np.where((j > .955 + .043 * fld(s))[..., None], hexc(0xb99e96), col); col = np.where(tn[..., None], mix(col, mix(full(s, 0xc49a86), hexc(0xa6705e), j), q), col); wv = np.sin(cys * .55 + np.sin(cxs * .14) * 1.4) > .35; wc = np.where(wv[..., None], mix(full(s, 0xc3cfce), hexc(0x9fb4b8), j), mix(full(s, 0x6b8b93), hexc(0x51727c), j)); col = np.where((wat & ~ink & ~tn)[..., None], mix(col, wc, np.clip(q * 1.05, 0, 1)), col); col = np.where(ink[..., None], mix(col, mix(full(s, 0x4a1f1c), hexc(0x6b2c26), j), np.clip(q * 1.12, 0, 1)), col)
    bd = (dedge < 19); band = (dedge > 5) & bd; tw = np.sin((cxs + cys) / 6.0) > 0; col = np.where(band[..., None], np.where(tw[..., None], mix(full(s, 0x7a2f28), hexc(0x5e211d), j), mix(full(s, 0xd8cabe), hexc(0xc4aca0), j)), col)
    lost = hsh(idc * .77) > .990 + .0095 * fld(s)
    for x, y, r_ in ((548, 128, 0), (1500, 640, 34), (72, 470, 30), (930, 880, 26)): 
        if r_: lost |= samp(np.exp(-((s.X - x) ** 2 + (s.Y - y) ** 2) / r_ ** 2) + .6 * (s.n(16, 4, 2) - .5)) > .55
    lost |= samp(e) < 3.5; tile = tile * (~lost); joint = 1 - (1 - tile) * (1 - .82 * fld(s) * (~lost)); h = joint * (.75 + .35 * hsh(idc * 2.3)) + .7 * tile * (fu - .5) * (hsh(idc * 5.1) - .5) + .4 * s.n(3, 11, 2) + 4 * s.n(200, 12, 2); col = col * (.94 + .12 * s.n(2.4, 13, 2))[..., None] * (.93 + .14 * s.n(170, 15, 3))[..., None]; col = mix(full(s, 0xb8a297) * (.80 + .4 * s.n(4, 14, 3))[..., None], col, joint); col = mix(col, hexc(0x6a5448), .20 * sst(.60, .84, s.n(90, 16, 4)))
    C = s.pen(7)      # the floor has broken where it was lifted: at the head and in the far corner only
    for q, w_ in (([(706, 104), (722, 150), (690, 196), (704, 236)], 2.6), ([(1574, 640), (1530, 664), (1512, 700)], 2.4), ([(1330, 912), (1318, 872), (1340, 842)], 2.2), ([(722, 150), (760, 176)], 1.6)): C.line(outline(q, 5, 11, int(q[0][0]) % 90, False, .8), w_, 1, .5, .6)
    ck = np.clip(C.a, 0, 1); col = mix(col, hexc(0x4a352d), ck * .8); h -= ck * 2.; side = s.X - 742 - 40 * np.sin(s.Y / 90) - .16 * (s.Y - 500); h += 1.6 * sst(-2, 2, side); s.th = 11; s.side = hexc(0x5a3a30); return finish(s, col, h, tile * .32)
# ================================================================ the Pits: a slate
def l_pits(l):
    g0 = lambda x: 262 + 7 * np.sin(x / 70.) + 4 * np.sin(x / 23.); X = np.arange(44, 1560, 12); l.ln(np.c_[X, g0(X)], 3)
    headframe(l, 176, g0(176), 146); slump(l, 452, g0(452), 72, 84, 5); [G.stump(LP(l), x, g0(x), 34, 1) for x in (356, 1110, 1140)]
    house3(l, 1196, g0(1196) - 2, 84, -24, .9, .6, .44, .40, 'slate', 6); firepit(l, 1420, g0(1420) + 2, 100, 104, 4)
    # under the ground, over the key: the haul to the shaft, and the crypt the miners cut
    [tub(l, x, 822, 48) for x in (268, 336)]; worker(l, 214, 824, 46, 1, False); worker(l, 408, 824, 46, 1); worker(l, 456, 826, 44, 1); bl(l, [(190, 828), (500, 830)], 2.6)
    for i, x in enumerate((640, 706, 772, 838)): p = np.vstack([[(x - 24, 832)], G.arc(x, 798, 24, 28, 180, 360, 12), [(x + 24, 832)]]); l.form(p, 3, 0, black=.0); l.hat(np.vstack([[(x + 4, 832)], G.arc(x, 798, 24, 28, 280, 360, 8), [(x + 24, 832)]]), 84, 3.4, 1.4)
    bl(l, [(606, 834), (872, 834)], 3); worker(l, 716, 834, 42, 1, False, True); worker(l, 1010, 832, 46, 1, False, True); worker(l, 1090, 832, 46, -1); worker(l, 1146, 834, 44, -1); slump(l, 1440, 834, 104, 92, 9)
def pits(S):
    s, e = frame(S, 13, None, 3.6, 1.); la = s.n((330, 150), 1, 4, .42) * 9; q = np.floor(la); f = la - q; edge_ = np.exp(-(np.minimum(f, 1 - f) / .035) ** 2); k_ = 1 - .80 * fld(s); h = hold(s, (q * 2.2 + sst(.90, 1, f) * 2.2).astype(F32), .10, 30) + .35 * k_ * s.n((16, 6), 2, 3) - np.exp(-e / 4) * 5 - 3 * (s.n(14, 3, 2) > .62) * np.exp(-e / 9); col = mix(full(s, 0x30353c), hexc(0x20242a), sst(.35, .65, s.n(150, 4, 3))) * (.95 + .08 * hsh(q))[..., None]; col = mix(col, hexc(0x5d5236), .30 * sst(.62, .82, s.n(110, 5, 4))); gh = sst(.48, .72, s.n((120, 24), 6, 3)); col = mix(col, hexc(0x767c84), .08 * gh); col = mix(col, hexc(0x59606a), edge_ * .5 * (1 - .96 * fld(s)))
    l = L(s, 3, 1.35); l_pits(l); ia, it = inkof(l, s, .5); g = sst(.22, .62, s.n(1.7, 7, 1) * .7 + .3 * s.n(6, 8, 2)); a = np.clip(ia * (.46 + .72 * g), 0, 1); y_ = np.clip(it, 0, 1) * (.3 + .7 * g); col = mix(col, hexc(0xc9a634), y_ * .72); 
    for k, (x0, x1, y, dy, sul) in enumerate(((96, 560, 400, -14, 0), (220, 640, 600, 20, 1), (700, 1150, 370, 18, 1), (820, 1176, 560, -12, 0), (1200, 1500, 460, 8, 1), (900, 1440, 700, 14, 0))):      # the galleries: thumbed dark, half wiped, a prop here and there
        yy = y + dy * (s.X - x0) / (x1 - x0) + 9 * (s.n((60, 400), 60 + k, 3) - .5); th = 13 * (.6 + .8 * s.n((46, 400), 70 + k, 3)); m = sst(1.15, .55, np.abs(s.Y - yy) / th) * sst(x0 - 20, x0 + 50, s.X) * sst(x1 + 20, x1 - 50, s.X) * (.5 + .7 * s.n(30, 80 + k, 3)); col = mix(col, hexc(0x121418), np.clip(m, 0, 1) * .62); r3 = np.exp(-((s.Y - yy + th * .95) / 1.6) ** 2) * sst(x0, x0 + 40, s.X) * sst(x1, x1 - 40, s.X) * sst(.45, .7, s.n((40, 300), 90 + k, 2)); col = mix(col, hexc(0x8f959b), r3 * .26 * g)
        if sul: col = mix(col, hexc(0xb8952c), np.clip(m, 0, 1) * sst(.5, .75, s.n((50, 20), 95 + k, 3)) * .36)
    for x in (176,): m = np.exp(-((s.X - x) / 9) ** 4) * sst(262, 290, s.Y) * sst(770, 700, s.Y); col = mix(col, hexc(0x121418), m * .55)
    col = mix(col, hexc(0xe7e6dc), a * .95)
    r = rng(8); sc = s.pen(6); [sc.line([(x, y), (x + r.uniform(20, 90), y + r.uniform(-16, 16))], .8, r.uniform(.3, .7), .3, .9) for x, y in zip(r.uniform(60, 1480, 60), r.uniform(130, 880, 60)) if not (190 < x < 1390 and 240 < y < 780)]; [sc.fill(G.arc(x, y, 3.2, 3.2, 0, 360, 14), 1) for x, y in ((58, 210), (70, 700), (1540, 640))]; col = mix(col, hexc(0x8d939a), np.clip(sc.a, 0, 1) * .45); h -= sc.a * .4; s.th = 9; s.side = hexc(0x1c1f24); return finish(s, col, h, .20 * (1 - a))
# ================================================================ the Foundry: a bronze sheet
def l_foundry(l):
    l.glow = []
    stack(l, 74, 262, 30, 92, 2, 30); stack(l, 122, 256, 24, 112, 4, 34, 4); shed(l, 262, 258, 122, 4, 22, 1.9, .7, sd=3, glow=l.glow); stack(l, 426, 266, 34, 102, 7, 26, 3); heap(l, 482, 268, 34, 26, 3)
    mast(l, 1112, 268, 122); gantry(l, 1286, 266, 120, 190); heap(l, 1396, 268, 40, 32, 8); worker(l, 1194, 268, 44, 1); worker(l, 1430, 268, 44, -1, False, True)
    anvil3(l, 1452, 836, 136)
    bell(l, 262, 826, 58, .4, -6); bell(l, 350, 830, 88, .4, 3); bell(l, 430, 834, 44, .4, 78); bl(l, [(210, 836), (470, 838)], 2.4)
    cart(l, 660, 832, 70, 1); worker(l, 768, 834, 48, 1, False); worker(l, 600, 834, 46, 1); crane(l, 990, 836, 86); heap(l, 1130, 838, 46, 34, 12); bl(l, [(560, 838), (1190, 840)], 2.4)
def foundry(S):
    s, e = frame(S, 14, None, 1.4); a, b, i, U, V = cells(s.X, s.Y, 18, 16, 4); h = 2.4 * (1 - .52 * fld(s)) * blur(np.minimum(a, .62) ** 2, 1.6 * S) * 1.6 + 8 * s.n(230, 2, 2) + 1.0 * s.n(40, 3, 2); col = mix(full(s, 0xb0925a), hexc(0x8c6f40), sst(.3, .7, s.n(170, 4, 4))) * (.95 + .10 * hsh(i * 17) * (1 - .9 * fld(s)))[..., None]; pol = fld(s) * (.70 + .5 * s.n((420, 90), 21, 3)); col = mix(col, hexc(0xd9bd82), np.clip(pol, 0, 1) * .72); col = col * (1 + .05 * (s.n((160, 1.6), 22, 1) - .5) * fld(s))[..., None]; hem = sst(15, 13.5, e); h += hem * 2.6 + 2 * np.exp(-((e - 13.5) / 2) ** 2)
    B = L(s, 9); bolt(B, (1600, 104), (1470, 226), 5, 1, 6, 4); bolt(B, (24, 292), (94, 356), 4, 1, 4, 3); bn = np.clip(B.P.a, 0, 1); d = cv2.distanceTransform(np.uint8(bn < .4), cv2.DIST_L2, 5) / S; d = d + 9 * (s.n(24, 5, 3) - .5)
    for r_, c, k in ((34, 0xb98c44, .5), (25, 0x9a4f2c, .55), (17, 0x6a3560, .55), (10, 0x39507e, .62), (4.5, 0x2a2622, .75)): col = mix(col, hexc(c), k * sst(r_, r_ * .7, d))
    col = mix(col, hexc(0xe6dcc0), bn * .85); h -= bn * 1.5; col = mix(col, hexc(0x4f7a62), .52 * sst(.52, .8, s.n(60, 6, 4)) * np.exp(-e / 60)); col = mix(col, hexc(0x5a4526), .34 * sst(.56, .8, s.n(100, 7, 4)) * (1 - .7 * fld(s)))
    l = L(s, 3, 1.25); l_foundry(l); ia, it = inkof(l, s, .45); a_ = np.clip(ia * 1.05, 0, 1); h -= a_ * 1.6; col = mix(col, hexc(0x4a3420), np.clip(it, 0, 1) * .42); col = mix(col, hexc(0x140f0c), a_ * .97); gm = np.zeros_like(h)
    for x, y, q in l.glow: gm = np.maximum(gm, np.exp(-(((s.X - x) / q) ** 2 + ((s.Y - y - q * .3) / (q * 1.1)) ** 2)))
    s.em = ((sst(.35, .9, gm) * .85)[..., None] * hexc(0xe07a28) + (gm * .25)[..., None] * hexc(0xc05a18)).astype(F32)
    P = [(40 + k * 49, y) for k in range(32) for y in (121, 899)] + [(x, 170 + k * 49) for k in range(15) for x in (39, 1561)]
    for x, y in P:
        ix, iy = int((x - s.x0) * S), int((y - s.y0) * S); w = int(6 * S); sl = (slice(iy - w, iy + w), slice(ix - w, ix + w)); d = np.hypot(s.X[sl] - x, s.Y[sl] - y); h[sl] += np.sqrt(np.clip(1 - (d / 4.6) ** 2, 0, 1)) * 4; col[sl] = np.where((d < 4.8)[..., None], hexc(0x8d7040), col[sl])
    s.th = 3; s.side = hexc(0x6a4e28); return finish(s, col, h, .60 * (1 - a_))
# ================================================================ the Coast: a wrecked ship's ensign
def crag(l, x0, x1, y, h, sd=1, fx=1):
    """a cliff of slate: a worn top, a face in shade broken into buttresses, rocks at its foot"""
    r = rng(sd); X = lambda u: x0 + (x1 - x0) * (u if fx > 0 else 1 - u); top = outline([(X(0), y - h), (X(.45), y - h * 1.03), (X(.80), y - h * .96)], 3, 12, sd, False); fc = outline([(X(.80), y - h * .96), (X(.90), y - h * .70), (X(.84), y - h * .52), (X(.96), y - h * .30), (X(1.0), y)], 3, 8, sd + 1, False, .9); body = np.vstack([top, fc, [(X(0), y)]]); l.form(body, 1., 0); f = np.vstack([[(X(.36), y - h * .93)], top[-3:], fc, [(X(.30), y)]]); l.hat(f, 82 if fx > 0 else 98, 3.6, 2.2, 1, .3, cut=.12)
    for u in (.40, .55, .70, .82): p = outline([(X(u), y - h * r.uniform(.86, .94)), (X(u + .03), y - h * .6), (X(u - .02), y - h * .34), (X(u + .05), y - 3)], 3, 8, int(u * 100) + sd, False, .9); l.blk(np.vstack([p, (p + ((8 if fx > 0 else -8), 0))[::-1] * (1, 1)]), .95)
    bl(l, top, 3.4, 1, .02); bl(l, fc, 3.4, 1, .02); [l.form(outline(tr([(-1, .2), (-.6, -.7), (.3, -1), (1, .2)], X(1.0) + (u if fx > 0 else -u), y + 4, q), 1.2, 5, int(u + 40)), 2.2, 0, black=.9) for u, q in ((8, 12), (30, 8), (-20, 9))]
def l_coast(l):
    rock(l, [(82, 198), (160, 194), (250, 200), (300, 196)], [(300, 196), (316, 212), (306, 230), (330, 246), (338, 264)], 264, 3, cave=(262, 17, 30), lean=.26); l.lamp = [lighthouse(l, 222, 197, 72)]; house3(l, 136, 197, 38, 24, .9, chim=False, sd=5); waves(l, 372, 560, 264, 30, 3, 1, 1); hulk(l, 456, 252, 100, 10, -1)
    # the other shore is no copy: the beach where they wait for what the light brings in
    waves(l, 1070, 1130, 264, 26, 2.8, 1, 1); seastack(l, 1170, 264, 72, 112, 4); bl(l, [(1210, 262), (1290, 256), (1400, 260), (1500, 255), (1572, 260)], 2.6, 1, .04); l.cv([(1216, 256), (1262, 240), (1300, 229), (1350, 228)], 1.8, .9); haul(l, 1286, 258, 50); haul(l, 1326, 258, 52); fire(l, 1404, 256, 44, 2); rowboat(l, 1486, 254, 50)
    bones4(l, 1404, 824, 104); waves(l, 210, 640, 838, 32, 3, 1, 1); waves(l, 760, 1240, 838, 32, 3, 1, 1); hulk(l, 384, 826, 106, -8, 1, 'storm'); whale2(l, 900, 808, 118)
    waves(l, 620, 690, 430, 24, 2.4, 1, 2, 10); waves(l, 1180, 1250, 640, 24, 2.4, 1, 2, 10); waves(l, 270, 330, 620, 24, 2.4, 1, 1)
def coast(S):
    p = [(26, 108), (300, 112), (560, 106), (800, 113), (1080, 107), (1320, 113), (1566, 108), (1574, 170), (1552, 230), (1576, 330), (1558, 450), (1574, 560), (1556, 700), (1575, 800), (1564, 910), (1300, 907), (1000, 913), (700, 906), (380, 912), (26, 907)]; s, e = frame(S, 15, p, 2.); u, v = (s.X + 4 * s.n(60, 1, 2)) / 2.3, (s.Y + 4 * s.n(60, 2, 2)) / 2.3; ck = (np.floor(u) + np.floor(v)) % 2; w = np.where(ck > 0, np.cos((v % 1 - .5) * np.pi), np.cos((u % 1 - .5) * np.pi))
    h = w * .34 + 12 * s.n((300, 130), 3, 2) + 5 * np.sin((s.X * .62 + s.Y + 90 * s.n(260, 4, 2)) / 40) * sst(.35, .7, s.n(230, 5, 2)); band = np.clip(sst(1.2, 0, np.abs(s.X - 560) - 46) + sst(1.2, 0, np.abs(s.Y - 512) - 44), 0, 1); sm = np.exp(-((np.abs(np.abs(s.X - 560) - 46)) / 2) ** 2) + np.exp(-((np.abs(np.abs(s.Y - 512) - 44)) / 2) ** 2)
    col = mix(full(s, 0x74818a), hexc(0x56646e), sst(.35, .7, s.n(170, 6, 4))); col = mix(col, hexc(0xb0b2a8), band * .85); col = col * (1 - .20 * np.clip(sm, 0, 1))[..., None]; h += band * 1.2; col = mix(col, hexc(0x4b5247), .42 * sst(.52, .8, s.n(120, 7, 4))); col = col * (.93 + .12 * w)[..., None]
    for k, (x, y, r_) in enumerate(((1640, 960, 330), (-20, 60, 170), (760, 980, 220), (1180, 60, 150))): d = np.hypot(s.X - x, s.Y - y) + 60 * (s.n(70, 20 + k, 3) - .5) - r_; col = mix(col, hexc(0xd5d8d0), .22 * np.exp(-(d / 1.8) ** 2) * s.n(30, 30 + k, 2) * 1.6)
    fray = np.exp(-np.clip(1566 - s.X, 0, 999) / 16); s.al = s.al * (1 - sst(.56, .60, fray * (.35 + s.n((60, 2.2), 31, 2)) * 1.1) * (s.X > 1520)); 
    # a patch, sewn on in another hand's cloth; a shot hole
    for x, y, a_, b_, an in ((112, 700, 30, 26, -.12),): X_, Y_ = (s.X - x) * np.cos(an) + (s.Y - y) * np.sin(an), -(s.X - x) * np.sin(an) + (s.Y - y) * np.cos(an); d = np.maximum(np.abs(X_) - a_, np.abs(Y_) - b_) + 9 * (s.n(34, 33, 3) - .5) + .06 * X_ * np.sign(Y_); m = sst(.6, -.6, d); m = m * (.75 + .25 * s.n(12, 35, 2)); col = mix(col, hexc(0x5e6a6c) * (.85 + .25 * w[..., None]) * (.8 + .4 * s.n(30, 36, 3))[..., None], m * .8); h += m * 1.4 + m * 3 * s.n(26, 37, 2); g = ((np.where(np.abs(X_) / a_ > np.abs(Y_) / b_, Y_, X_)) % 8) / 8; z = (np.abs(d) < 3.6) * (np.abs(g - .5) < .14); col = mix(col, hexc(0x5a6468), z * .8); h += z * 1.2
    hd = sst(76, 74, s.X); h += hd * 2.6; col = mix(col, hexc(0xa09880), hd * .9); r2 = np.clip(1 - ((s.X - 30) / 7.5) ** 2, 0, 1); rp = (r2 > 0) & (s.Y > 100) & (s.Y < 918); tw = ((s.Y + (s.X - 30) * 1.2) / 11) % 1; h = np.where(rp, np.sqrt(r2) * 10 + 3, h); s.al = np.maximum(s.al, rp * 1.); col = np.where(rp[..., None], full(s, 0x8d8060) * (1 - .5 * np.exp(-((tw - .5) / .13) ** 2))[..., None], col)
    for k in range(11): y = 134 + k * 76; d = np.hypot(s.X - 58, s.Y - y); h += np.where(d < 6, 2.5 * np.exp(-((d - 4.6) / 1.2) ** 2), 0); col = np.where((d < 3)[..., None], hexc(0x4a4436), col)
    l = L(s, 3, 1.2); l_coast(l); ia, it = inkof(l, s, .55); a = np.clip(ia * (.78 + .32 * sst(.3, .6, w * .4 + .6 * s.n(5, 8, 2))), 0, 1); y_ = np.zeros_like(h)
    for (x0, y0, x1, y1), dx in zip(l.lamp, (300,)):
        y_ += s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]); xs = x1 if dx > 0 else x0; bm = s.poly([(xs, y0), (xs + dx, y0 + 18), (xs + dx, y0 + 66), (xs, y1)]) * np.clip(1 - np.abs(s.X - xs) / abs(dx), 0, 1); y_ += bm * .62 * (.6 + .5 * w)
    fx_, fy_, fs = l.hearth; near = np.exp(-(((s.X - fx_) / 118) ** 2 + ((s.Y - fy_) / 62) ** 2)); fl_ = np.clip(sum(s.poly(q) for q in l.fire), 0, 1); co = np.clip(sum(s.poly(q) for q in l.core), 0, 1); col = mix(col, hexc(0xc8803a), near * .50 * (.7 + .5 * w)); y_ += fl_
    col = mix(col, hexc(0xe2b545), np.clip(y_, 0, 1) * (1 - a) * .92); col = mix(col, hexc(0xd9641f), fl_ * (1 - a) * sst(fy_ + fs * .1, fy_ - fs * .8, s.Y) * .75); col = mix(col, hexc(0xfff0b4), blur(co, .9 * S) * (1 - a) * .95); col = mix(col, hexc(0x15171a), a * .95)
    lit = np.where(s.X < fx_, a * (1 - shift(a, -2.0 * S, .4 * S)), a * (1 - shift(a, 2.0 * S, .4 * S))) * sst(.25, .75, near) * (fl_ < .5) * (np.abs(s.X - fx_) > fs * .55); col = mix(col, hexc(0xf0a040), np.clip(lit, 0, 1) * .95); s.th = 3; s.side = hexc(0x2c343a); return finish(s, col, h)
# ================================================================ the Fleet: a chart in a slab of ice
def l_fleet(l):
    hulk(l, 186, 252, 152, -16, 1, 'crushed'); shipbow(l, 352, 256, 116); plates(l, 262, 268, 84, 3); plates(l, 432, 268, 48, 5)
    hulk(l, 1200, 256, 112, 5, 1, 'lantern'); hulk(l, 1420, 258, 150, -4, -1, 'storm'); plates(l, 1300, 268, 60, 8); plates(l, 1522, 266, 40, 9)
    l.ice = Sheet.__new__(Sheet); s_ = l.P.a.copy(); l.P.a[:] = 0; whale2(l, 1440, 800, 136); l.deep = l.P.a.copy(); l.P.a[:] = s_
    for x, q, fx in ((262, 46, 1), (318, 40, -1), (384, 48, 1)): seal(l, x, 826, q, fx)
    plates(l, 560, 820, 66, 12); hulk(l, 760, 826, 84, 9, -1, 'wreck'); plates(l, 980, 820, 60, 15); bl(l, [(1080, 834), (1116, 800), (1122, 834)], 2.4); man(l, 1150, 836, 40); man(l, 1186, 836, 38, False); sledge(l, 1240, 836, 40)
    plates(l, 520, 560, 40, 21); plates(l, 1010, 480, 42, 23)
def fleet(S):
    s, e = frame(S, 16, None, 4.6, 1.3); base = mix(full(s, 0xb7bdb4), hexc(0x8d9da3), sst(.3, .7, s.n(200, 1, 4))); l = L(s, 3, 1.15); l_fleet(l); P = s.pen(4); [P.line([(24, y), (1580, y + 6)], 1., .5, .2, 0) for y in range(150, 900, 60)]; [P.line([(x, 100), (x + 6, 920)], 1., .5, .2, 0) for x in range(80, 1580, 60)]
    dx, dy = 8 * (s.n(56, 2, 2) - .5), 8 * (s.n(56, 3, 2) - .5); rm = lambda a: cv2.remap(blur(a, .5 * S), ((s.X - s.x0 + dx) * S).astype(F32), ((s.Y - s.y0 + dy) * S).astype(F32), cv2.INTER_LINEAR); a = rm(l.P.a * quiet(s, .34)); dw = blur(rm(np.clip(l.deep, 0, 1)), 1.6 * S); col = mix(base, hexc(0x55707a), rm(P.a) * .34); col = mix(col, hexc(0x2a4450), dw * .80); col = mix(col, hexc(0x11181d), a * .92); col = mix(hexc(0xa9c6d2) * np.ones(s.col.shape, F32), col, .66 + .28 * sst(.3, .65, s.n(140, 4, 3))); col = mix(col, hexc(0xe9f3f6), .62 * sst(.60, .85, s.n(120, 5, 5, .6)))
    ca, cb, ci, _, _ = cells(s.X + 24 * s.n(80, 6, 4), s.Y + 24 * s.n(80, 7, 4), 300, 220, 8); rm2 = 1 - .97 * fld(s); ck = np.exp(-((cb - ca) / (.0030 + .0040 * rm2)) ** 2) * sst(.36, .56, s.n(150, 8, 2)) * (.22 + .78 * rm2); face = np.clip(1 - (cb - ca) / .10, 0, 1) * (hsh(ci * 9) > .4) * sst(.36, .56, s.n(150, 8, 2)) * (.3 + .7 * rm2); h = (hsh(ci * 5) - .5) * 1.2 + 4 * s.n(180, 9, 2) - ck * 2 - 16 * np.exp(-e / 5.5) * (.5 + s.n(20, 10, 3)); col = mix(col, hexc(0xeef6f8), np.clip(ck * .9 + face * .30, 0, 1))
    r = rng(5); bx = []
    for _ in range(46): 
        x, y = r.uniform(50, 1540), r.uniform(130, 890)
        if 190 < x < 1400 and 250 < y < 770: continue
        bx += [(x + r.normal(0, 16), y + r.normal(0, 30), r.uniform(.7, 2.8)) for _ in range(r.integers(3, 12))]
    for x, y, q in bx:
        ix, iy, w = int((x - s.x0) * S), int((y - s.y0) * S), int((q + 2) * S); 
        if ix - w < 0 or iy - w < 0: continue
        sl = (slice(iy - w, iy + w), slice(ix - w, ix + w)); d = np.hypot(s.X[sl] - x, s.Y[sl] - y); col[sl] = mix(col[sl], hexc(0xf4fafb), np.exp(-((d - q * .8) / .7) ** 2) * .6 * (s.X[sl] + s.Y[sl] < x + y + q))
    rim = np.clip(np.exp(-e / 9) * 1.3 * s.n(14, 11, 3) * 2, 0, 1); col = mix(col, hexc(0xdcebf1), rim * .7); s.th = 13; s.side = hexc(0x5e7f8e); return finish(s, col, h, .70)
# ================================================================ the Rime: a hanging, half burnt and half frozen
BURN = lambda y: 1010 + 46 * np.sin(y / 74.) + 30 * np.sin(y / 31. + 1) - (y - 500) * .16
def wpeak(l, x, y, w, h, sd):
    r = rng(sd); a = [(x - w, y), (x - w * .72, y - h * .34), (x - w * .55, y - h * .30), (x - w * .28, y - h * .80), (x - w * .16, y - h * .74), (x, y - h)]; b = [(x + w * .14, y - h * .80), (x + w * .26, y - h * .84), (x + w * .46, y - h * .48), (x + w * .62, y - h * .50), (x + w, y)]; l.form(a + b, 4.5, .5); l.blk([(x, y - h)] + b + [(x + w * .5, y), (x + w * .30, y - h * .30), (x + w * .12, y - h * .36), (x + w * .06, y - h * .66)], .9); sn = [(x - w * .28, y - h * .80), (x - w * .16, y - h * .74), (x, y - h), (x + w * .06, y - h * .66), (x - w * .06, y - h * .54), (x - w * .14, y - h * .62), (x - w * .24, y - h * .50), (x - w * .30, y - h * .60)]; l.wipe(sn); l.ln(sn, 2, 1, .3, .3, True)
def whall(l, x, y, s):
    f = lambda p: tr(p, x, y, s); l.form(f([(-.7, .02), (-.7, -.44), (.7, -.44), (.7, .02)]), 4.5, 0); l.form(f([(-.93, -.40), (-.7, -.75), (0, -1.02), (.7, -.75), (.93, -.40)]), 5, 0, black=.9); l.blk(f([(-.12, .02), (-.12, -.30), (.12, -.30), (.12, .02)])); [l.blk(f([(q - .04, .02), (q - .04, -.4), (q + .04, -.4), (q + .04, .02)])) for q in (-.42, .42)]; [l.ln(f([(-g * .05, -.95), (g * .17, -1.22)]), 5) for g in (1, -1)]
def wman(l, x, y, s, spear=True):
    f = lambda p: tr(p, x, y, s); l.blk(f([(-.2, 0), (-.12, -.62), (.12, -.62), (.22, 0)])); l.blk(f([(-.09, -.62), (-.09, -.86), (.09, -.86), (.09, -.62)])); l.ln(f([(-.12, -.52), (-.34, -.34)]), 4); l.ln(f([(.12, -.52), (.32, -.44)]), 4)
    if spear: l.ln(f([(.33, 0), (.33, -1.1)]), 3.4)
def longboat(l, x, y, s): f = lambda p: tr(p, x, y, s); l.blk(f(spline([(-.7, -.50), (-.62, -.44), (-.5, -.16), (-.3, 0), (.3, 0), (.5, -.16), (.62, -.44), (.7, -.50), (.60, -.18), (.40, .08), (-.40, .08), (-.60, -.18)], 4, True))); l.ln(f([(0, 0), (0, -.9)]), 4); l.form(f([(-.34, -.84), (.34, -.84), (.30, -.36), (-.30, -.36)]), 4, .6); [l.ln(f([(u, -.84), (u, -.36)]), 3.4) for u in (-.12, .12)]
def l_rime(l):
    for a in ((130, 252, 90, 122, 2), (420, 252, 84, 104, 5), (1140, 252, 84, 104, 4), (1330, 252, 100, 132, 3), (1486, 252, 72, 96, 6)): wpeak(l, *a)
    whall(l, 280, 252, 84); wpeak(l, 1446, 832, 104, 116, 9)
    # the row tells it: a leader with a horn, the band, the sledge with their dead, one who fell; the ship; then what came to meet them
    wman(l, 236, 834, 66); l.cv([(250, 794), (266, 782), (270, 768)], 6); [wman(l, x, 834, 52) for x in (292, 330)]; l.blk([(364, 834), (364, 826), (450, 826), (458, 812), (464, 812), (458, 834)]); l.blk([(374, 826), (380, 812), (436, 812), (444, 826)]); deer(l, 506, 834, 56); wman(l, 560, 834, 50, False); l.blk([(594, 834), (594, 824), (640, 822), (652, 828), (652, 834)])
    longboat(l, 760, 826, 80); deer(l, 880, 834, 60, -1); wman(l, 1046, 834, 54); wman(l, 1092, 834, 50); deer(l, 1160, 834, 60); wman(l, 1230, 834, 54)
    wpeak(l, 560, 640, 60, 66, 4); wpeak(l, 1240, 560, 60, 66, 8); whall(l, 700, 340, 44); deer(l, 180, 620, 44)
def rime(S):
    p = [(46, 112), (300, 108), (560, 113), (800, 108), (1080, 113), (1320, 109), (1552, 113), (1550, 330), (1555, 560), (1549, 760), (1554, 908), (1300, 911), (1000, 906), (700, 911), (380, 907), (46, 909)]; s, e = frame(S, 17, p, 1.0); l = L(s, 3, 1.2); l_rime(l); cx, cy = 3.4, 2.4; X1, Y1 = s.X + 1.5 * s.n(80, 1, 2), s.Y + 5 * s.n(140, 2, 2); iu, iv = np.floor(X1 / cx), np.floor(Y1 / cy); X_, Y_ = np.clip(((iu + .5) * cx - s.x0) * S, 0, s.W - 1).astype(F32), np.clip(((iv + .5) * cy - s.y0) * S, 0, s.H - 1).astype(F32); samp = lambda a: cv2.remap(blur(np.asarray(a, F32), .9 * S), X_, Y_, cv2.INTER_NEAREST)
    ink, tn = samp(l.P.a) > .42, samp(l.t) > .2; q = samp(quiet(s, .30)); j = hsh(iv * 7.7 + np.floor(iu / 14) * 3.1) * (1 - .5 * fld(s)) + .25 * fld(s); fy = (Y1 / cy) % 1; rib = np.sin((X1 / cx) % 1 * np.pi); gx, gy = (iu + .5) * cx, (iv + .5) * cy; c_ = samp(s.X - BURN(s.Y) - 34 * (s.n(60, 3, 3) - .5)); burnt = c_ > 0; pick = lambda a, b: np.where(burnt[..., None], a, b)
    g0 = pick(mix(full(s, 0x4a3e36), hexc(0x352b26), j), mix(full(s, 0xb9b5aa), hexc(0x9c9a94), j)); blu = mix(full(s, 0x4c6277), hexc(0x3b4f63), j); col = np.where(tn[..., None], mix(g0, pick(mix(full(s, 0x7a4630), hexc(0x633828), j), blu), q), g0); col = np.where(ink[..., None], mix(g0, pick(mix(full(s, 0x0f0c0b), hexc(0x9a7a62), sst(700, 790, s.Y) * .85), full(s, 0x23262c)), np.clip(q * 1.1, 0, 1)), col)
    ex = np.minimum(gx - 46, 1552 - gx); ey = np.minimum(gy - 111, 908 - gy); bd = np.minimum(ex, ey); al_ = np.where(ex < ey, gy, gx); zz = np.abs(((al_ / 22) % 1) - .5) * 24 + 5; dk = pick(full(s, 0x8a8078), full(s, 0xffffff)); col = np.where((bd < 22)[..., None], np.where((bd < 3)[..., None] | (bd > 19)[..., None], mix(full(s, 0x7c2e24), hexc(0x64241c), j), np.where((bd < zz)[..., None], mix(full(s, 0xb08a3e), hexc(0x94722f), j), blu)) * dk, col)
    seam = np.exp(-(c_ / 3.2) ** 2); hot = np.exp(-(c_ / 8.) ** 2); col = mix(col, hexc(0x120d0b), hot * .8); frost = (1 - burnt) * (.9 * sst(-190, -14, c_) * sst(.40, .60, np.maximum(s.n((26, 2.6), 5, 2), s.n((2.6, 26), 25, 2)) * .62 + s.n(50, 15, 2) * .42) + .6 * np.exp(-e / 26) * sst(.45, .65, s.n(12, 16, 3)) * (s.X < 700)); col = mix(col, hexc(0xe6edf0), np.clip(frost, 0, 1) * .58); wf = 1 - .80 * fld(s); col = col * (.965 + (.20 * rib - .105) * wf)[..., None] * (1. + (.16 * np.sin(fy * np.pi) - .10) * wf)[..., None] * (.94 + .12 * s.n(2, 6, 1))[..., None] * (.92 + .16 * s.n(200, 17, 3))[..., None]
    ch = burnt * (np.exp(-e / 12) + .5 * (s.n(20, 18, 3) - .5)); s.al = s.al * (1 - sst(.70, .78, ch)); col = mix(col, hexc(0x14100e), np.clip(ch * 1.3, 0, 1) * burnt); h = rib * .7 + np.sin(fy * np.pi) * .55 + 8 * s.n(230, 7, 2) + 2 * s.n(40, 8, 2) - seam * 2.5 + frost * 1.4
    em = np.where((np.abs(c_) < 2.4) & (s.n(22, 9, 2) > .44), 1., 0.); em = em + .5 * np.clip(blur(em.astype(F32), 4 * S), 0, 1); s.em = (np.clip(em, 0, 1.2)[..., None] * hexc(0xe8681c) * .80).astype(F32) * s.al[..., None]
    M = np.zeros((s.H, s.W), np.uint8); r = rng(3)
    for side, xb in ((-1, 50), (1, 1548)):
        for y in np.arange(116, 904, 5.4):
            if side > 0 and r.random() < .45: continue
            yy = y + r.uniform(-1, 1); L_ = r.uniform(16, 26) * (1 if side < 0 else .55); p = spline([(xb, yy), (xb + side * 8, yy + r.uniform(-1, 1)), (xb + side * (6 + L_ * .6), yy + r.uniform(-3, 3)), (xb + side * (6 + L_), yy + r.uniform(-4, 5))], 5); cv2.polylines(M, [np.round((p - (s.x0, s.y0)) * S * 16).astype(np.int32)], False, 255, int(2.4 * S), cv2.LINE_AA, 4)
    M = M.astype(F32) / 255 * ((s.X < 46) | (s.X > 1552)); s.al = np.maximum(s.al, M); fr = (M > .1); h = np.where(fr, 3 * M, h); col = np.where(fr[..., None], np.where((s.X > 800)[..., None], full(s, 0x3c322b), full(s, 0xa19c8e)) * (.75 + .4 * s.n((9, 1.5), 12, 1))[..., None], col); s.th = 4; s.side = hexc(0x2a2420); return finish(s, col, h)
# ================================================================ the Barrow: coffin lead
def l_barrow(l):
    stonering(l, 134, 262, 76, 3); barrow3(l, 372, 260, 122, 'open', 5); oldtree(l, 250, 262, 96, 9); oldtree(l, 520, 264, 70, 12)
    oldtree(l, 1064, 264, 100, 17); shipgrave(l, 1206, 262, 82, 5); church(l, 1348, 264, 62, .4, True); grave3(l, 1486, 264, 34, -6, 1); grave3(l, 1514, 267, 28, 9, 0)
    l.ln([(50, 268), (548, 270)], 2, .8); l.ln([(1070, 270), (1560, 268)], 2, .8)
    barrow3(l, 1444, 836, 112, 'road', 14)
    [grave3(l, x, y, h, a, k) for x, y, h, a, k in ((214, 836, 50, -7, 0), (262, 840, 44, 12, 1), (314, 836, 56, 3, 2), (360, 842, 38, -20, 0))]
    funeral4(l, 560, 838, 72); [grave3(l, x, y, h, a, k) for x, y, h, a, k in ((960, 836, 46, 9, 2), (1012, 842, 40, -14, 1), (1060, 836, 52, -3, 0), (1240, 838, 44, 17, 0))]; oldtree(l, 1150, 838, 84, 23); l.ln([(190, 844), (1310, 844)], 1.8, .8)
    oldtree(l, 1010, 560, 60, 26); grave3(l, 460, 600, 30, 8, 1); grave3(l, 488, 604, 26, -9, 0)
def barrow_(S):
    s, e = frame(S, 18, None, 3.2, .3); h = 11 * s.n(180, 1, 2) + 3.6 * s.n(50, 2, 2) + 1.0 * s.n(14, 3, 2)
    for x0, a, k in ((672, .07, 2.6), (1332, -.16, -3.6)): d = s.X - x0 - a * (s.Y - 500) - 9 * s.n(80, 4 + int(k * 3 + x0) % 50, 2); h += k * np.exp(-np.abs(d) / 7) + k * .5 * np.exp(-(d / 1.6) ** 2)
    tk = np.where(np.minimum(s.X - 28, 1572 - s.X) < np.minimum(s.Y - 110, 909 - s.Y), s.Y, s.X); h += 3.2 * np.sqrt(np.clip(1 - ((e - 13) / 5.) ** 2, 0, 1)) * (.7 + .3 * np.sign(np.sin((tk + e) / 3.2))); col = mix(full(s, 0x666e6c), hexc(0x474f4e), sst(.32, .68, s.n(120, 5, 4))); col = mix(col, hexc(0xb3b8b3), .34 * sst(.56, .78, s.n(70, 6, 5, .62)) * (.4 + .9 * s.n(6, 7, 2))); col = mix(col, hexc(0x5e6e52), .44 * sst(.58, .78, s.n(90, 8, 5, .6))); r = rng(6)
    for _ in range(60):
        x, y, q0 = r.uniform(50, 1550), r.uniform(130, 890), r.uniform(2, 9); w = int(22 * S); ix, iy = int((x - s.x0) * S), int((y - s.y0) * S); sl = (slice(max(0, iy - w), iy + w), slice(max(0, ix - w), ix + w)); d = np.hypot(s.X[sl] - x, s.Y[sl] - y) - q0 - 3 * np.sin(np.arctan2(s.Y[sl] - y, s.X[sl] - x) * 5 + x); col[sl] = mix(col[sl], hexc(0x3f4a38), .42 * sst(1, -1.5, d))
    fo = (s.X - 1572) * .72 + (s.Y - 110) * -.70 + 78; tri = (fo > 0) & (s.Y < 250) & (s.X > 1440)      # the far upper corner has been folded back on itself
    s.al = np.where(tri, 0, s.al); fd = (fo <= 0) & (fo > -78) & (np.abs((s.X - 1572) * .70 + (s.Y - 110) * .72 + 1) < 200) & ((s.Y - 110) * .70 - (s.X - 1572) * .72 < 156)
    u_ = (1572 - s.X); v_ = (s.Y - 110); fd = (u_ + v_ > 108) & (u_ < 108) & (v_ < 108); s.al = np.where(tri & ~fd, 0, s.al); s.al = np.where(fd & (s.X < 1574), 1., s.al); h = np.where(fd, h.mean() + 7 + 3 * np.exp(-((u_ + v_ - 108) / 9) ** 2), h); col = np.where(fd[..., None], mix(full(s, 0x7b8482), hexc(0x596260), sst(.3, .7, s.n(40, 33, 3))), col); s.line = np.maximum(s.line, 0)
    l = L(s, 3, 1.2); l_barrow(l); ia, it = inkof(l, s, .34); a = np.clip(ia, 0, 1); h -= a * 2.0; h += np.clip(blur(a, 1.6 * S) * 1.4, 0, 1) * (1 - a) * 1.0; col = mix(col, hexc(0x3c4346), np.clip(it, 0, 1) * .5); col = mix(col, hexc(0x121618), np.clip(sum(s.poly(q) for q in l.doors), 0, 1) * .92 * quiet(s, .45)); burr = np.clip(shift(a, -1.0 * S, -1.0 * S) - a, 0, 1); col = mix(col, hexc(0xb9c0c0), burr * .5); col = mix(col, hexc(0xf4f7f6), a * .96); s.line = np.clip(shift(a, 1.3 * S, 1.3 * S) - a, 0, 1) * .75 * quiet(s, .3); s.th = 4; s.side = hexc(0x3d4346); return finish(s, col, h, .26)
# ================================================================ the Spire: a star chart in silver
def l_spire(l):
    range_(l, 44, 540, 292, 118, 5, 6); observatory3(l, 168, 224, 74); [fir(l, x, 268 + (x % 7), 38) for x in (72, 96, 280, 300, 500)]
    range_(l, 1080, 1330, 286, 70, 9, 4); clockspire(l, 1408, 278, 126); range_(l, 1450, 1560, 286, 60, 12, 2); house3(l, 1310, 276, 40, 24, 1.1, sd=4); house3(l, 1346, 284, 34, -26, 1., sd=6, chim=False); [fir(l, x, 288, 34) for x in (1260, 1484, 1506)]
    dial(l, 1456, 762, 84)
    range_(l, 200, 640, 846, 74, 21, 6); [house3(l, x, y, k, yw, 1., sd=int(x), chim=c) for x, y, k, yw, c in ((720, 836, 40, 26, True), (816, 838, 38, -24, False))]; tower3(l, 768, 836, 60, .3, .8, 'spire', .7, 30, 4)
    const(l, [(890, 822), (930, 820), (980, 800), (1040, 816), (1100, 806), (1150, 830)])
    for rx in (210, 330, 450): orbit(l, 800, 510, rx, rx * .52, 0, 360, .8)
    [l.blk(G.arc(800 + rx * np.cos(a), 510 + rx * .52 * np.sin(a), 6, 6, 0, 340, 14)) for rx, a in ((210, 2.4), (330, 4.0), (450, 5.6), (450, 2.9))]
    r = rng(5); [star(l, x, y, r.uniform(3, 6), .9) for x, y in zip(r.uniform(70, 1530, 80), r.uniform(130, 770, 80))]
def observatory3(l, x, y, k):
    """the great one: a drum on its rock, the dome open, the long glass out"""
    v = V(l, x, y, k, 0, 16); a = np.linspace(0, np.pi, 14); R_ = .46
    d = np.vstack([v.p([(-R_, 0, 0), (-R_, 0, .52)]), v.p([(R_, 0, .52), (R_, 0, 0)]), [(x + R_ * k * np.cos(t), y + R_ * k * .28 * np.sin(t)) for t in a]]); l.form(d, 2.6, .4); l.hat([(x + R_ * k * .2, y + 6), (x + R_ * k * .2, y - .5 * k), (x + R_ * k, y - .5 * k), (x + R_ * k, y)], 86, 3, 1.4); [l.blk(np.vstack([[(x + u * k - 3.4, y - .10 * k)], G.arc(x + u * k, y - .30 * k, 3.4, 5, 180, 360, 7), [(x + u * k + 3.4, y - .10 * k)]])) for u in (-.28, -.02, .24)]
    c = A(x, y - .50 * k); l.form(G.arc(*c, R_ * k * 1.08, R_ * k * .24, 0, 360, 30), 2.2, .3); o = G.arc(c[0], c[1] - 1, R_ * k, R_ * k * 1.02, 180, 360, 30); l.form(o, 3, .4); [l.cv([c + (R_ * k * u, 0), c + (R_ * k * u * .92, -R_ * k * .55), c + (R_ * k * u * .35, -R_ * k * .97)], 1.2) for u in (-.72, -.40, .82)]; l.hat(np.vstack([[c + (R_ * k * .5, 0)], [(c[0] + R_ * k * np.cos(t), c[1] - 1 + R_ * k * 1.02 * np.sin(t)) for t in np.radians(np.linspace(-62, 0, 10))]]), 62, 3.2, 1.3); sl = spline([c + (R_ * k * .02, -2), c + (R_ * k * .10, -R_ * k * .6), c + (R_ * k * .02, -R_ * k * 1.0), c + (R_ * k * .24, -R_ * k * .97), c + (R_ * k * .42, -R_ * k * .55), c + (R_ * k * .36, -2)], 5, True); l.blk(sl); q = limb(l, c + (R_ * k * .16, -R_ * k * .30), c + (R_ * k * 1.42, -R_ * k * 1.18), k * .13, k * .085, 1, .0)[1]; l.form(q, 2.4, .2); q = limb(l, c + (R_ * k * 1.36, -R_ * k * 1.13), c + (R_ * k * 1.52, -R_ * k * 1.24), k * .13, k * .13, 1, 0)[1]; l.form(q, 2.2, 0)
def needles(P, runs, sd=1):
    """hoar grown in from the metal: long needles, each with its barbs"""
    r = rng(sd); C = A(800, 510)
    for a, b in runs:
        a, b = A(*a), A(*b); L_ = np.hypot(*(b - a)); d = (b - a) / L_; n = A(-d[1], d[0]); n = n if n @ (C - a) > 0 else -n; x = 0.
        while x < L_:
            p = a + d * x; an = np.arctan2(n[1], n[0]) + r.normal(0, .42); q_ = 1 - abs(x / L_ - .3); L0 = r.uniform(12, 74) * max(.25, q_) ** 1.4; q = p + L0 * A(np.cos(an), np.sin(an)); P.line([p, q], 1.7, .95, .3, .95, step=8)
            for v in np.arange(.25, .95, 8 / max(L0, 9)):
                for g in (-1, 1): m = L0 * .22 * (1 - v) + 2; c = p + (q - p) * v; P.line([c, c + m * A(np.cos(an + g * .8), np.sin(an + g * .8))], 1.0, .8, .1, .95, step=5)
            x += r.uniform(3, 11)
def spire(S):
    s, e = frame(S, 19, None, .8); h = 6 * s.n(280, 1, 2) + .35 * s.n(3, 2, 2); col = mix(full(s, 0x1e2840), hexc(0x131927), sst(.3, .7, s.n(180, 3, 4))); au = np.exp(-((s.Y - 178 - 40 * np.sin(s.X / 190 + .6)) / 44) ** 2) * (.45 + .8 * s.n((12, 120), 4, 2)); col = mix(col, hexc(0x3f8f74), .50 * np.clip(au, 0, 1)); col = col * (.92 + .16 * s.n(1.6, 5, 1))[..., None]; hem = e < 17; h = np.where(hem, 6 + 1.6 * np.sqrt(np.clip(1 - ((e - 8.5) / 8.5) ** 2, 0, 1)), h); br = mix(full(s, 0xa08038), hexc(0x725626), sst(.35, .65, s.n(40, 6, 4))); br = mix(br, hexc(0x4f7f6a), .5 * sst(.58, .8, s.n(20, 7, 3))); tk = np.where(np.minimum(s.X - 28, 1572 - s.X) < np.minimum(s.Y - 110, 909 - s.Y), s.Y, s.X); deg = (np.abs(((tk / 8.) % 1) - .5) < .09) & (e > np.where((np.floor(tk / 8.) % 5) == 0, 5, 10.5)) & (e < 16); col = np.where(hem[..., None], br, col); col = np.where(deg[..., None], hexc(0x1c150a), col)
    l = L(s, 3, 1.15); l_spire(l); ia, it = inkof(l, s, .30); a = np.clip(ia * (.76 + .34 * s.n(7, 8, 2)), 0, 1) * (~hem); col = mix(col, hexc(0x344a66), np.clip(it, 0, 1) * .75 * (~hem)); FP = s.pen(33); needles(FP, [((30, 420), (30, 124)), ((40, 114), (250, 114)), ((1570, 640), (1570, 906)), ((1380, 905), (1560, 905)), ((32, 906), (260, 906)), ((30, 760), (30, 900))], 7); fr = np.clip(FP.a, 0, 1); col = mix(col, hexc(0xb7d3df), fr * .60 * (e > 15)); h += fr * .8; col = mix(col, hexc(0xcfd9de), a * .95)
    for x, y in [(37, 120), (1563, 120), (37, 900), (1563, 900), (420, 119), (1180, 119), (420, 900), (1180, 900)]: d = np.hypot(s.X - x, s.Y - y); h += np.sqrt(np.clip(1 - (d / 5.5) ** 2, 0, 1)) * 3; col = np.where(((d < 5.5) & (np.abs(s.X - x + s.Y - y) < 1.2))[..., None], hexc(0x1a1208), col)
    s.th = 3; s.side = hexc(0x5a4420); return finish(s, col, h, np.where(hem, .65, .14 + .4 * a))
# ================================================================ the Garden: one great leaf
def l_garden(l):
    hedge(l, 112, 214, 262, 62, 4); gate(l, 272, 262, 92, 122); hedge(l, 330, 408, 264, 54, 5); [(lambda c: l.ln(c, 2.6, 1, .3, .5))(spline(p, 6)) for p in ([(214, 262), (232, 214), (226, 170), (252, 138), (290, 142)], [(334, 264), (322, 220), (334, 178), (306, 150)])]; [bloom(l, x, y, q) for x, y, q in ((226, 176, 26), (292, 148, 24), (336, 186, 28))]; fungus(l, 452, 264, 66, 'bracket', 3)
    glasshouse(l, 1160, 258, 104, -24); fungus(l, 1366, 270, 104, 'drip', 5); fungus(l, 1304, 272, 52, 'split', 7); fungus(l, 1428, 272, 58, 'split', 9)
    maze(l, 1424, 782, 50)
    fungus(l, 288, 836, 92, 'huddle', 11); stag4(l, 424, 838, 60); stag4(l, 524, 840, 56, -1, True); wilt(l, 606, 840, 74, 1, 2); wilt(l, 716, 840, 58, -1, 5); fungus(l, 780, 838, 78, 'bracket', 14); orchard(l, 930, 838, 92); fungus(l, 1080, 838, 82, 'drip', 19); wilt(l, 1172, 840, 62, 1, 7); wilt(l, 1262, 840, 80, -1, 8)
def garden(S):
    """one leaf as long as a table: stalk at the left, drip tip at the right, saw teeth, its lower side curled over so that the pale back shows, bitten"""
    up = [(10, 520), (30, 470), (64, 380), (120, 268), (214, 170), (360, 118), (560, 104), (800, 106), (1040, 104), (1240, 112), (1390, 146), (1476, 208), (1530, 310), (1548, 410), (1562, 480), (1597, 552)]; lo = [(1596, 560), (1552, 566), (1534, 640), (1512, 720), (1476, 800), (1400, 868), (1240, 902), (1000, 912), (760, 908), (520, 912), (330, 900), (190, 846), (96, 750), (44, 640), (18, 570)]
    # teeth as a leaf has them: big near the stalk, small towards the tip, all bent that way, a few torn off or rolled in
    def rim_(P, up_, sd):
        p = spline(P, 12); L_ = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; T_ = np.linspace(0, L_[-1], int(L_[-1] / 2.4)); p = np.c_[np.interp(T_, L_, p[:, 0]), np.interp(T_, L_, p[:, 1])]; d = np.gradient(p, axis=0); n = np.c_[d[:, 1], -d[:, 0]]; n /= np.maximum(np.hypot(*n.T), 1e-6)[:, None]; r = rng(sd); o = np.zeros(len(T_)); a = 0.
        while a < T_[-1]:
            x = np.interp(a, T_, p[:, 0]); big = np.interp(x, [0, 260, 900, 1500, 1600], [1.25, 1.15, .82, .5, .2]); w_ = 46 * big * r.uniform(.55, 1.5); H = 21 * big * r.uniform(.6, 1.25); k = r.random(); u = np.clip((T_ - a) / w_, 0, 1); u = u if up_ else 1 - u; m = (T_ >= a) & (T_ < a + w_); v = u ** 1.7 * (1 - sst(.90, 1., u)) + .35 * np.sin(u * np.pi) * .5
            if k < .10: v = -.45 * np.sin(u * np.pi) + .12 * np.sin(u * 23)      # torn off
            elif k < .20: v = .30 * np.sin(u * np.pi)      # rolled in
            elif k < .55: v = v + .16 * np.exp(-((u - .42) / .09) ** 2)      # a small tooth on the back of the big one
            o[m] = (H * v)[m]; a += w_
        return p + n * (o[:, None] - 6)
    p = np.vstack([rim_(up, True, 3), rim_(lo, False, 8)])
    p[:, 1] = np.where(p[:, 1] < 108, 108 - 8 * (1 - np.exp(-(108 - p[:, 1]) / 8)), p[:, 1])      # clear of the header's paper
    s = Sheet(-46, 84, 1706, 868, S, 20); s.al = s.poly(p); stl = limb(None, (20, 520), (-44, 556), 22, 15, 2, .1)[1]; s.al = np.maximum(s.al, s.poly(stl))
    for x, y, r_ in ((640, 98, 30), (30, 650, 30), (1550, 716, 34), (940, 930, 34), (1300, 98, 24), (700, 116, 16)): s.al *= 1 - sst(1, -1, np.hypot(s.X - x, s.Y - y) - r_ - 5 * np.abs(np.sin(np.arctan2(s.Y - y, s.X - x) * 5)))
    e = s.edge(); P1, P2 = s.pen(2), s.pen(3); mid = spline([(-20, 530), (300, 556), (700, 500), (1100, 528), (1616, 514)], 30); P1.line(mid, 13, 1, .3, .3); st = np.r_[0, np.cumsum(np.hypot(*np.diff(mid, axis=0).T))]
    for q, x in enumerate(np.arange(60, st[-1] - 60, 118)):
        for sg_ in (-1, 1):
            c0 = np.array([np.interp(x + (30 if sg_ > 0 else 0), st, mid[:, k]) for k in (0, 1)]); a0 = sg_ * .98; v = [c0]
            for k in range(36): a0 -= sg_ * .014; v.append(v[-1] + 13 * np.array([np.cos(a0), np.sin(a0)]))
            P1.line(v, 4.2, 1, .4, .9)
            for j in range(2, 35, 3):
                for s2 in (-1, 1): a1 = a0 + s2 * 1.1; P2.line([v[j], v[j] + 18 * np.array([np.cos(a1), np.sin(a1)]), v[j] + 38 * np.array([np.cos(a1 - s2 * .3), np.sin(a1 - s2 * .3)])], 1.6, 1, .8, .8)
    v1, v2 = np.clip(P1.a, 0, 1), np.clip(P2.a, 0, 1); dv = cv2.distanceTransform(np.uint8((v1 + v2) < .4), cv2.DIST_L2, 5) / S; dr = cv2.distanceTransform(np.uint8(v1 < .4), cv2.DIST_L2, 5) / S; dv = dv * (1 - .85 * fld(s)) + .30 * np.minimum(dr, 40) * .85 * fld(s); V1 = v1; Fk = 1 - .88 * fld(s); v1, v2 = v1 * (1 - .45 * fld(s)), v2 * Fk; h = 2.6 * np.clip(dv / 13, 0, 1) ** .6 + 2.4 * np.sqrt(np.clip(blur(v1, 1.2 * S), 0, 1)) * (1 - 1.35 * fld(s)) + .9 * blur(v2, .8 * S) + 11 * s.n(180, 5, 2) + .4 * s.n(3, 6, 2); ca, cb, ci, _, _ = cells(s.X, s.Y, 5, 5, 3); h += np.clip((cb - ca) * 2, 0, .5) * .7; col = mix(full(s, 0x434d30), hexc(0x283223), sst(.3, .7, s.n(150, 7, 4))) * (.95 + .10 * hsh(ci * 3))[..., None]; col = mix(col, hexc(0x857a3e), .46 * sst(.52, .78, s.n(130, 8, 4))); col = mix(col, hexc(0x85476a), np.clip(np.exp(-e / 26) * (.30 + s.n(50, 9, 3)), 0, .85)); col = mix(col, hexc(0x87925a), np.clip(v1 * .62 * (1 - fld(s)) + v2 * .20, 0, 1)); col = col * (1 - .13 * V1 * fld(s))[..., None]
    r = rng(12)
    for x, y, r_ in [(560, 158, 16), (1052, 200, 20), (80, 400, 17), (1530, 560, 22), (440, 880, 14), (770, 890, 14), (1330, 890, 11), (1100, 860, 10)]: d = np.hypot(s.X - x, s.Y - y) + 9 * (s.n(12, 10, 2) - .5) - r_; col = mix(col, hexc(0xb0934a), .62 * sst(7, 0, d)); col = mix(col, hexc(0x2a1c18), .85 * sst(1, -2, d)); col = mix(col, hexc(0x7a6a5a), .7 * sst(-r_ * .3, -r_ * .5, d) * s.n(3, 11, 2)); h -= 2.2 * sst(1, -2, d)
    cr = s.Y - (878 - 58 * np.exp(-((s.X - 560) / 330) ** 2) + 7 * np.sin(s.X / 33.)); curl = (cr > 0) * (s.X > 130) * (s.X < 1130) * s.al if False else 0 * h
    leaf_ = col; l = L(s, 3, 1.35); l_garden(l); ia, it = inkof(l, s, .0); a = np.clip(ia * (.9 + .2 * s.n(6, 12, 2)), 0, 1); col = mix(col, hexc(0x141810), np.clip(blur(a, 2.6 * S) * 1.6, 0, 1) * .72); h -= a * 1.6; col = mix(col, hexc(0x96a46a), np.clip(it, 0, 1) * .46); col = mix(col, hexc(0xe4e6b8), a * .92); s.th = 3; s.side = hexc(0x2a2f1a); return finish(s, col, h, .22)
# ================================================================ the Sky: gold leaf on a black panel
def l_sky(l):
    isle3(l, 208, 222, 168, 3, .30); arcade3(l, 176, 224, 150, 4, 22, .34, .50, .17, 3); tower3(l, 318, 222, 74, .36, .9, 'spire', .55, 28, 5); isle3(l, 432, 174, 60, 8, .62); [l.form(tr([(0, 0), (1, -.28), (1, -.02), (0, .26)], 362 - i * 15, 203 + i * 5, 19), 1.8, .3) for i in range(2)]
    isle3(l, 1190, 184, 78, 5, .7); snag(l, 1160, 184, 34); arcade3(l, 1214, 186, 84, 2, -24, .36, .5, .18, 6); isle3(l, 1424, 214, 140, 11, .36); tower3(l, 1376, 212, 110, .42, .72, broken=True, yaw=30, sd=9); [l.form(tr([(0, 0), (.9, -.22), (.9, -.05), (0, .20)], 1420 + i * 13, 210 - i * 8, 26), 1.9, .3) for i in range(6)]; l.form([(1500, 214), (1500, 142), (1508, 130), (1516, 142), (1518, 214)], 2.4, .3); l.hat([(1509, 214), (1508, 132), (1516, 142), (1518, 214)], 86, 2.8, 1.4)
    halo3(l, 1450, 776, 88)
    cloud3(l, 330, 834, 118, 3); cloud3(l, 610, 838, 84, 8, fx=-1); cloud3(l, 1040, 836, 128, 5, fx=-1)
def sky(S):
    """gold leaf on gesso and bole over a black oak panel: smooth, bright, the squares just lapping; old age shows as hair cracks across the boards, and where hands and fire got at the rim"""
    s, e = frame(S, 21, None, 1.8, .8); F_ = fld(s); lx, ly = 104, 98; X_, Y_ = s.X + 2.5 * s.n(90, 1, 2) - 26, s.Y + 2.5 * s.n(90, 2, 2) - 24; fx, fy = X_ % lx, Y_ % ly; idc = np.floor(X_ / lx) * 13.3 + np.floor(Y_ / ly) * 7.1; lap = ((fx < 4.5) | (fy < 4.5)) * 1.; j = hsh(idc)
    sh = .5 + .5 * np.sin((s.X * .82 + s.Y * 1.25 + 190 * (s.n(420, 3, 2) - .5)) / 236 + .6 + (j - .5) * .7); g = mix(full(s, 0xa8782a), hexc(0xd6a848), sst(0, .55, sh)); g = mix(g, hexc(0xf3dc92), sst(.50, 1., sh) * .92); g = mix(g, hexc(0xdcb35a), F_ * .48); col = g * (.965 + .07 * j)[..., None]; col = mix(col, hexc(0xfff0b8), lap * .16)
    br = s.n((60, 1.5), 5, 1); col = col * (1 + .06 * (br - .5) * (1 - .5 * F_))[..., None]; h = 3 * s.n(260, 4, 2) + lap * .25
    # rubbed to the red bole at the corners of the leaf and along the rim
    cn = np.minimum(np.hypot(np.minimum(fx, lx - fx), np.minimum(fy, ly - fy)) / 26, 1); rub = sst(.60, .80, s.n(22, 6, 4) * .62 + .34 * np.exp(-e / 34) + .16 * (1 - cn) - .16 * F_); col = mix(col, hexc(0x9c3f22), rub * .80); h -= rub * .5
    # the boards under it have moved: a split along each joint, hair cracks across; both all but closed where the rooms lie
    for y in (311, 512, 713): d = np.abs(s.Y - y - 7 * (s.n((160, 400), 40 + y, 3) - .5)); c = np.exp(-(d / 1.1) ** 2) * sst(.30, .46, s.n((190, 500), 41 + y, 2)); col = mix(col, hexc(0x2a1610), c * (.85 - .72 * F_)); h -= c * (1.6 - 1.3 * F_)
    q = (s.X + 11 * (s.n((60, 130), 7, 3) - .5)) / 23; w = np.abs(q - np.round(q)) * 23; hc = np.exp(-(w / .62) ** 2) * sst(.50, .64, s.n((40, 120), 8, 3)); col = mix(col, hexc(0x5a3416), hc * (.62 - .50 * F_)); h -= hc * (.7 - .55 * F_)
    # leaf lost at the rim: a flaking gold lip, a border of red bole, white gesso in the break, then the wood; and in the two rips a light that is not ours
    los = np.full_like(h, 99.); rip = np.full_like(h, 99.)
    for k, (x, y, a, b) in enumerate(((66, 372, 20, 44), (54, 884, 60, 26), (640, 900, 54, 13), (1546, 420, 22, 62), (1220, 116, 40, 12), (1540, 890, 46, 20), (40, 130, 34, 24))): d = (np.hypot((s.X - x) / a, (s.Y - y) / b) - 1) * min(a, b) + 26 * (s.n(17, 50 + k, 4) - .5); los = np.minimum(los, d)
    for k, P in enumerate(([(24, 640), (46, 612), (58, 566), (52, 520)], [(1578, 610), (1556, 566), (1560, 530), (1540, 496)])):
        for p, z in zip(P[:-1], P[1:]): p, z = A(*p), A(*z); v = z - p; t_ = np.clip(((s.X - p[0]) * v[0] + (s.Y - p[1]) * v[1]) / (v @ v), 0, 1); rip = np.minimum(rip, np.hypot(s.X - p[0] - v[0] * t_, s.Y - p[1] - v[1] * t_))
    rip = rip - 7 + 17 * (s.n(13, 60, 4) - .5); los = np.minimum(los, rip - 3); los = np.minimum(los, e - 4 - 10 * s.n(18, 61, 3)); wd = s.n((80, 3), 62, 3); wood = mix(full(s, 0x1c1413), hexc(0x35251d), sst(.35, .7, wd)); lip = np.exp(-((los - 2.4) / 1.7) ** 2)
    col = mix(col, hexc(0xffe9a6), lip * .5); col = mix(col, hexc(0x8a3420), sst(1.2, -.6, los)); col = mix(col, hexc(0xcfc0a4), sst(-3.4, -5., los) * sst(.40, .6, s.n(7, 63, 2)) * .85); col = mix(col, wood, sst(-5.6, -7.4, los)); h += lip * 1.6 - 3.2 * sst(0, -6, los) + .5 * wd * sst(-6, -8, los); gone = sst(1, -1, los)
    gl = np.exp(-(np.clip(rip + 9, 0, 99) / 3.2) ** 2) * sst(.30, .5, s.n(26, 64, 2)); s.em = ((gl * .85)[..., None] * hexc(0x9a78e8) + (np.exp(-np.clip(rip, 0, 99) / 7.) * .16)[..., None] * hexc(0x7a52d8)).astype(F32)
    l = L(s, 3, 1.05); l_sky(l); a = np.clip(l.P.a * quiet(s, .0), 0, 1); it = l.t * quiet(s, 0.); h -= a * 1.2; col = mix(col, hexc(0x8a4a24), np.clip(it, 0, 1) * .44 * (1 - gone)); col = mix(col, hexc(0x1a100e), a * .95); s.th = 11; s.side = hexc(0x2a1c12); return finish(s, col, h, .95 * (1 - a) * (1 - gone) * (1 - .4 * rub))
MAKE = dict(mire=mire, baths=baths, pits=pits, foundry=foundry, coast=coast, fleet=fleet, rime=rime, barrow=barrow_, spire=spire, garden=garden, sky=sky)
LIGHTS = {k: dict(amb=.42, fall=1500) for k in MAKE}
