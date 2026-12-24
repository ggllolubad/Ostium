"""the eleven maps after the first four, whole. MAKE[world](S) -> Sheet"""
from lk3 import *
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
    tuft(l, 1106, 256, 34, 7); fenhouse(l, 1226, 246, 112, -24, 1.0, .30, sd=11, shed=True); oldtree(l, 1424, 262, 124, 8); oldtree(l, 1510, 266, 92, 13); tuft(l, 1476, 266, 26, 5)
    fenhouse(l, 1374, 822, 138, 22, 1.4, .36, sd=21, hip=.22)
    eel(l, 230, 812, 290, 13); punt(l, 660, 822, 100); tuft(l, 770, 830, 40, 8); tuft(l, 800, 834, 28, 5); pond(l, 930, 812, 130, 1.); oldtree(l, 1040, 832, 70, 31); tuft(l, 1130, 832, 34, 7)
    # behind the rooms: little, and each thing once
    for x, y, w, n in ((300, 556, 120, 6), (890, 640, 140, 7), (1210, 420, 110, 5), (1120, 712, 100, 0)): pond(l, x, y, w); n and tuft(l, x + w * .52, y + 8, 28, n)
    oldtree(l, 520, 470, 76, 41); oldtree(l, 1000, 470, 66, 44); fenhouse(l, 700, 640, 60, 30, .9, .34, sd=51, ladder=False); ripple(l, 420, 700, 90, .8, 3); ripple(l, 1330, 600, 90, .8, 3); tuft(l, 640, 330, 28, 6)
# five great water leaves and what is under them: stalk end, tip, half width, how full the tip end is, tone
LEAVES = [((1010, 540), (2, 508), 196, .75, 1), ((600, 486), (1598, 522), 200, .75, 1), ((985, 352), (6, 212), 176, .8, 0), ((640, 330), (1596, 200), 174, .8, 2), ((1000, 684), (4, 806), 168, .8, 2), ((620, 690), (1597, 806), 170, .8, 0)]
def mire(S):
    s, _ = frame(S, 11); s.al = np.zeros_like(s.h); h = np.zeros_like(s.h); col = np.zeros_like(s.col); r = rng(4); T = s.pen(9); H_ = s.pen(10); rimd = np.zeros_like(h); wob = 16 * (s.n(150, 3, 3) - .5); fine = 3.5 * (s.n(14, 4, 2) - .5)
    tones = [(0x3f3d20, 0x5d5930), (0x35301c, 0x4c4426), (0x453a20, 0x64542e)]
    for i, (b0, tp, W, full_, tn) in enumerate(LEAVES):
        b0, tp = A(*b0), A(*tp); D = tp - b0; L_ = np.hypot(*D); D /= L_; N = A(-D[1], D[0]); X_, Y_ = s.X - b0[0], s.Y - b0[1]; t = (X_ * D[0] + Y_ * D[1]) / L_; bend = (18 if i % 2 else -18) * np.sin(np.clip(t, 0, 1) * np.pi); v = X_ * N[0] + Y_ * N[1] - bend
        tc = np.clip(t, 0, 1); hw = W * np.clip(tc / .30, 0, 1) ** .62 * np.where(tc > .30, np.clip(1 - (np.maximum(tc - .30, 0) / .70) ** (2.1 + 1.6 * full_), 0, 1) ** .72, 1) + 7 * np.exp(-((tc - 1) / .02) ** 2); d = hw + wob + fine - np.abs(v); d = np.where((t < 0) | (t > 1), -9, d)
        for q in range(2 if i else 0):      # bitten once or twice at the rim
            u = r.uniform(.45, .85); sg_ = r.choice((-1, 1)); w_ = np.interp(u, [0, .3, .65, 1], [0, W, W * .92, 0]); c = b0 + D * L_ * u + N * sg_ * w_; k = np.hypot(s.X - c[0], s.Y - c[1]) - r.uniform(7, 13); d = np.minimum(d, k) if c[1] < 150 or c[1] > 885 else d
        m = sst(-.5, .7, d); inn = np.maximum(d, 0)
        # its own relief: a trough each side of the midrib, veins that leave it low and run with the rim, cross veins, a rim dried and curling up
        u = np.clip(np.abs(v) / np.maximum(hw, 1), 0, 1); rib = np.exp(-(v / (6.5 * (1.15 - .7 * tc))) ** 2); a = u ** .62 * 6.; vein = np.exp(-(np.abs(a - np.round(a)) * np.maximum(hw, 1) / 6. / 2.0) ** 2) * (a > .5) * (u < .97); cr_ = (t * L_ / 30 + 1.1 * u + .6 * s.n(60, 20 + i, 2)); cross = np.exp(-(np.abs(cr_ - np.round(cr_)) * 30 / 1.3) ** 2) * (np.abs(a - np.round(a)) > .05)
        hh = 6 + 3.0 * np.sin(np.clip(inn / 90, 0, 1) * 1.57) + 5.5 * np.exp(-inn / 9) * (.35 + s.n(46, 30 + i, 2)) + 3.6 * rib + .8 * vein + .25 * cross + 9 * s.n(190, 40 + i, 2)
        c0, c1 = (full(s, tones[tn][0]), hexc(tones[tn][1])); cc = mix(c0, c1, sst(.28, .74, s.n(150, 50 + i, 4))); cc = mix(cc, hexc(0x6d6a3a), .50 * rib + .11 * vein + .03 * cross); cc = cc * (1 - .10 * np.exp(-(np.abs(v) - 9) ** 2 / 60))[..., None]; cc = mix(cc, hexc(0x2a1f12), np.clip(np.exp(-inn / 15) * (.35 + .9 * s.n(38, 60 + i, 3)), 0, .85)); cc = mix(cc, hexc(0x252817), .5 * sst(.56, .8, s.n(84, 70 + i, 4)))
        for _ in range(7): c = b0 + D * L_ * r.uniform(.2, .9) + N * r.uniform(-.8, .8) * W; q = np.hypot(s.X - c[0], s.Y - c[1]) - r.uniform(5, 15) - 5 * (s.n(10, 80, 2) - .5); cc = mix(cc, hexc(0x2c2113), .5 * sst(2, -3, q))
        # what it throws on the leaf below; then it lies on top
        sh = np.clip(blur(shift(m, 7 * S, 8 * S), 5 * S), 0, 1) * (1 - m); col = col * (1 - .62 * sh)[..., None]; h = np.where(m > .5, hh + 3.2 * i, h); col = mix(col, cc, m); s.al = np.maximum(s.al, m); T.a *= 1 - m; H_.a *= 1 - m; s.line = np.maximum(s.line * (1 - m), np.exp(-((d - .6) / 1.1) ** 2) * .55)
        # its seam: a dozen long stitches of dark cord, only where another leaf lies under it
        if i:
            for sg_ in (-1, 1):
                for u in np.arange(.10, .97, 40 / L_):
                    w_ = float(W * min(1, u / .30) ** .62 * (max(0, 1 - ((u - .30) / .70) ** (2.1 + 1.6 * full_)) ** .72 if u > .30 else 1)); c = b0 + D * L_ * u + N * (sg_ * w_ + (18 if i % 2 else -18) * np.sin(u * np.pi)); g = lambda q: (min(s.H - 1, max(0, int((q[1] - s.y0) * S))), min(s.W - 1, max(0, int((q[0] - s.x0) * S))))
                    if not (40 < c[0] < 1560 and 128 < c[1] < 890): continue
                    o = c + N * sg_ * 14; c2 = c - N * sg_ * 13
                    if under[g(o)] < .9 or under[g(o + N * sg_ * 18)] < .9: continue
                    lean = D * r.uniform(-4, 4); T.line([c2 + lean, o - lean], 4.2, 1, .3, .15, step=5); [H_.fill(G.arc(*e, 2.6, 2.6, 0, 360, 10), 1) for e in (c2 + lean, o - lean)]
        under = s.al.copy()
    st, ho = np.clip(T.a, 0, 1), np.clip(H_.a, 0, 1); h += 3.0 * np.sqrt(np.clip(blur(st, .8 * S), 0, 1)) - 2 * ho; col = mix(col, hexc(0x110d08), ho * .9); col = mix(col, hexc(0x211a10), st * .95)
    l = L(s, 3, 1.2); l_mire(l); ia, it = inkof(l, s, .42); w_ = np.clip(ia * (.74 + .42 * s.n(9, 7, 2)), 0, 1) * s.al; h -= w_ * .9; col = mix(col, hexc(0x7f7a48), np.clip(it, 0, 1) * .40); col = mix(col, hexc(0xe3d9a6), w_ * .90); s.th = 5; s.side = hexc(0x1b170d); return finish(s, col, h, .30 * s.al)
# ================================================================ the Baths: the floor itself
def l_baths(l):
    dome(l, 196, 252, 120, 118); dome(l, 408, 250, 66, 78, .5, False, 3); aqueduct(l, 1070, 1330, 252, 74, 5); dome(l, 1450, 254, 92, 104)
    cauldron(l, 1446, 826, 140); dolphin(l, 310, 808, 108); dolphin(l, 460, 804, 98); dolphin(l, 740, 808, 108, -1); dolphin(l, 1020, 808, 108); dolphin(l, 1160, 804, 98)
    aqueduct(l, 480, 700, 470, 44, 5); dome(l, 1120, 590, 60, 66, .5, False, 3); dome(l, 330, 650, 54, 60, .5, False, 3); [l.form([(x, y), (x, y - 44), (x + 11, y - 44), (x + 11, y)], 4, 0) for x, y in ((880, 420), (906, 420), (932, 420), (850, 730), (876, 730), (620, 700), (1290, 430), (1316, 430))]
def baths(S):
    s, e = frame(S, 12, None, 3., .9); l = L(s, 3, 1.35); l_baths(l); cx, cy = 6.6, 6.3; u = s.X / cx + .5 * hsh(np.floor(s.Y / cy) * 3.1) + .25 * s.n(30, 3, 2); v = s.Y / cy; iu, iv = np.floor(u), np.floor(v); fu, fv = u - iu, v - iv; idc = iu * 57.3 + iv * 131.7; j = hsh(idc)
    gr = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv)); tile = sst(.02, .11, gr - .03 * hsh(idc * 1.7)); cxs = (iu + .5 - .5 * hsh(iv * 3.1) - .12) * cx; cys = (iv + .5) * cy; X_, Y_ = np.clip((cxs - s.x0) * S, 0, s.W - 1).astype(F32), np.clip((cys - s.y0) * S, 0, s.H - 1).astype(F32); samp = lambda a: cv2.remap(blur(np.asarray(a, F32), 2. * S), X_, Y_, cv2.INTER_NEAREST); ink = samp(l.P.a) > .30; tn = samp(l.t) > .2; q = samp(quiet(s, .42)); dedge = samp(np.minimum(np.minimum(s.X - 28, 1572 - s.X), np.minimum(s.Y - 110, 909 - s.Y)))
    # pools: along the top strip, along the foot, two in the middle
    wm = s.poly(outline([(84, 258), (500, 256), (500, 276), (84, 280)], 2, 12, 3)) + s.poly(outline([(1050, 256), (1530, 256), (1530, 280), (1050, 278)], 2, 12, 4)) + s.poly(outline([(210, 786), (1240, 782), (1250, 828), (206, 828)], 3, 14, 5)) + s.poly(outline([(430, 540), (560, 500), (760, 520), (820, 590), (700, 640), (500, 620)], 6, 14, 6)) + s.poly(outline([(940, 640), (1060, 650), (1200, 690), (1080, 740), (950, 710)], 6, 14, 7)); wat = samp(np.clip(wm, 0, 1)) > .5
    col = mix(full(s, 0xe0d0c6), hexc(0xccb4a8), (j ** 2)[..., None]); col = np.where((j > .955)[..., None], hexc(0xa98a83), col); col = np.where(tn[..., None], mix(col, mix(full(s, 0xc49a86), hexc(0xa6705e), j), q), col); wv = np.sin(cys * .55 + np.sin(cxs * .14) * 1.4) > .35; wc = np.where(wv[..., None], mix(full(s, 0xc3cfce), hexc(0x9fb4b8), j), mix(full(s, 0x6b8b93), hexc(0x51727c), j)); col = np.where((wat & ~ink & ~tn)[..., None], mix(col, wc, np.clip(q * 1.05, 0, 1)), col); col = np.where(ink[..., None], mix(col, mix(full(s, 0x4a1f1c), hexc(0x6b2c26), j), np.clip(q * 1.12, 0, 1)), col)
    bd = (dedge < 19); band = (dedge > 5) & bd; tw = np.sin((cxs + cys) / 6.0) > 0; col = np.where(band[..., None], np.where(tw[..., None], mix(full(s, 0x7a2f28), hexc(0x5e211d), j), mix(full(s, 0xd8cabe), hexc(0xc4aca0), j)), col)
    lost = hsh(idc * .77) > .990
    for x, y, r_ in ((548, 128, 0), (1500, 640, 34), (72, 470, 30), (930, 880, 26), (640, 300, 18), (1240, 640, 15)): 
        if r_: lost |= samp(np.exp(-((s.X - x) ** 2 + (s.Y - y) ** 2) / r_ ** 2) + .6 * (s.n(16, 4, 2) - .5)) > .55
    lost |= samp(e) < 3.5; tile = tile * (~lost); h = tile * (.75 + .35 * hsh(idc * 2.3)) + .7 * tile * (fu - .5) * (hsh(idc * 5.1) - .5) + .4 * s.n(3, 11, 2) + 4 * s.n(200, 12, 2); col = col * (.94 + .12 * s.n(2.4, 13, 2))[..., None] * (.93 + .14 * s.n(170, 15, 3))[..., None]; col = mix(full(s, 0xb8a297) * (.80 + .4 * s.n(4, 14, 3))[..., None], col, tile); col = mix(col, hexc(0x6a5448), .30 * sst(.60, .84, s.n(90, 16, 4)))
    C = s.pen(7); q = outline([(716, 104), (742, 230), (700, 330), (752, 452), (736, 560), (786, 676), (770, 780), (800, 912)], 9, 13, 5, False, .8); C.line(q, 2.6, 1, .5, .4); [C.line(outline(b, 5, 11, k, False, .8), 1.8, 1, .5, .9) for k, b in enumerate(([(706, 320), (640, 352), (604, 410)], [(748, 556), (820, 590), (860, 640)], [(784, 672), (730, 726), (700, 790)]))]; ck = np.clip(C.a, 0, 1); col = mix(col, hexc(0x33231d), ck * .85); h -= ck * 2.5; s.th = 11; s.side = hexc(0x5a3a30); return finish(s, col, h, tile * .32)
# ================================================================ the Pits: a slate
def l_pits(l):
    g0 = lambda x: 262 + 7 * np.sin(x / 70.) + 4 * np.sin(x / 23.)
    X = np.arange(44, 1560, 12); l.ln(np.c_[X, g0(X)], 3)
    headframe(l, 190, g0(190), 132); headframe(l, 1180, g0(1180), 118); cone(l, 420, g0(420), 72, 118); cone(l, 1470, g0(1470), 70, 128); cone(l, 98, g0(98), 30, 44, .6, False); [G.stump(LP(l), x, g0(x), 34, 1) for x in (506, 530, 1090, 1390, 1364)]
    for x in (190, 1180): [l.ln([(x + q, g0(x)), (x + q, 800)], 2.6) for q in (-7, 7)]
    for x, a, b, y, dy in ((0, 60, 183, 360, 6), (0, 197, 620, 420, -10), (0, 60, 183, 560, 0), (0, 197, 500, 620, 12), (0, 700, 1173, 380, 14), (0, 1187, 1500, 440, 0), (0, 820, 1173, 560, -8), (0, 1187, 1420, 620, 10), (0, 660, 1173, 716, 0)): gallery(l, a, b, y, 18, dy)
    for i, x in enumerate((250, 320, 390, 470)): tub(l, x, 820, 44)
    l.ln([(200, 826), (560, 826)], 2.4); gallery(l, 196, 620, 796 - 24, 0.1); 
    for x in (640, 700, 760, 820, 880): p = np.vstack([[(x - 22, 832)], G.arc(x, 800, 22, 26, 180, 360, 12), [(x + 22, 832)]]); l.ln(p, 3)     # the crypt the miners cut
    l.ln([(612, 832), (910, 832)], 2.6); man(l, 700, 832, 36, False); man(l, 760, 832, 36, False); man(l, 1010, 830, 40, False); l.ln([(1018, 806), (1036, 786), (1052, 792)], 2.6); man(l, 1070, 830, 38, False)
    # the great vent
    cone(l, 1456, 832, 92, 112, .9)
def pits(S):
    s, e = frame(S, 13, None, 3.6, 1.); la = s.n((130, 34), 1, 4) * 9; q = np.floor(la); f = la - q; h = q * .8 + sst(.86, 1, f) * .8 + .5 * s.n((16, 6), 2, 3) - np.exp(-e / 4) * 5 - 3 * (s.n(14, 3, 2) > .62) * np.exp(-e / 9); col = mix(full(s, 0x3a4048), hexc(0x282c34), sst(.35, .65, s.n(150, 4, 3))) * (.95 + .08 * hsh(q))[..., None]; col = mix(col, hexc(0x5d5236), .30 * sst(.62, .82, s.n(110, 5, 4))); gh = sst(.48, .72, s.n((120, 24), 6, 3)); col = mix(col, hexc(0x767c84), .13 * gh)
    l = L(s, 3, 1.35); l_pits(l); ia, it = inkof(l, s, .5); g = sst(.22, .62, s.n(1.7, 7, 1) * .7 + .3 * s.n(6, 8, 2)); a = np.clip(ia * (.46 + .72 * g), 0, 1); y_ = np.clip(it, 0, 1) * (.3 + .7 * g); col = mix(col, hexc(0xc9a634), y_ * .72); sm = s.poly([(330, 414), (616, 407), (616, 424), (330, 432)]) + s.poly([(900, 384), (1150, 391), (1150, 408), (900, 402)]) + s.poly([(240, 623), (470, 632), (470, 648), (240, 640)]) + s.poly([(1200, 624), (1400, 632), (1400, 648), (1200, 640)]); col = mix(col, hexc(0xc9a634), sm * (.22 + .6 * g) * .62); col = mix(col, hexc(0xe7e6dc), a * .95)
    r = rng(8); sc = s.pen(6); [sc.line([(x, y), (x + r.uniform(20, 90), y + r.uniform(-16, 16))], .8, r.uniform(.3, .7), .3, .9) for x, y in zip(r.uniform(60, 1480, 60), r.uniform(130, 880, 60))]; col = mix(col, hexc(0x8d939a), np.clip(sc.a, 0, 1) * .45); h -= sc.a * .4; s.th = 9; s.side = hexc(0x1c1f24); return finish(s, col, h, .20 * (1 - a))
# ================================================================ the Foundry: a bronze sheet
def l_foundry(l):
    for x, w, h_ in ((88, 26, 96), (134, 22, 122), (318, 28, 108)): chimney(l, x, 262, w, h_, x)
    works(l, 156, 300, 262, 74, 3); [rod(l, x, 264, h_) for x, h_ in ((372, 110), (408, 92), (446, 118))]; l.ln([(52, 264), (500, 264)], 3)
    for x, w, h_ in ((1216, 24, 104), (1256, 20, 82), (1424, 28, 116)): chimney(l, x, 262, w, h_, x)
    works(l, 1276, 1406, 262, 66, 3); [rod(l, x, 264, h_) for x, h_ in ((1110, 104), (1152, 86), (1492, 92))]; l.ln([(1080, 264), (1540, 264)], 3)
    anvil(l, 1450, 832, 118); l.ln([(1340, 834), (1552, 834)], 2.6)
    for i, (x, q, a) in enumerate(((240, 44, 0), (300, 56, 0), (376, 72, 0), (1000, 60, 0), (1080, 48, 0))): bell(l, x, 826, q, .5, a)
    l.ln([(200, 834), (440, 834)], 2.2); l.ln([(950, 834), (1130, 834)], 2.2)
    for x in (560, 640, 720, 800): tub(l, x, 828, 46); 
    l.ln([(510, 834), (860, 834)], 2.4); man(l, 508, 830, 40, False); man(l, 870, 830, 40, False); [rod(l, x, 832, h_) for x, h_ in ((1200, 52), (1240, 62), (1280, 48))]
    for x, y in ((300, 540), (700, 330), (980, 620), (1280, 470)): works(l, x - 46, x + 46, y, 44, 2); chimney(l, x + 62, y, 14, 62, x, 18)
    for x, y in ((480, 420), (860, 470), (1130, 380), (600, 640), (1200, 700), (180, 420), (1400, 640)): rod(l, x, y, 56)
    track(l, [(110, 660), (300, 580), (460, 520), (640, 540), (820, 560), (1000, 650), (1180, 600), (1460, 560)], 9, .8, 1.5)
def foundry(S):
    s, e = frame(S, 14, None, 1.4); a, b, i, U, V = cells(s.X, s.Y, 18, 16, 4); h = 2.4 * blur(np.minimum(a, .62) ** 2, 1.6 * S) * 1.6 + 8 * s.n(230, 2, 2) + 1.0 * s.n(40, 3, 2); col = mix(full(s, 0xa58850), hexc(0x84683a), sst(.3, .7, s.n(170, 4, 4))) * (.95 + .10 * hsh(i * 17))[..., None]; hem = sst(15, 13.5, e); h += hem * 2.6 + 2 * np.exp(-((e - 13.5) / 2) ** 2)
    B = L(s, 9); bolt(B, (1590, 330), (1392, 420), 6, 1, 6, 4); bolt(B, (560, 930), (470, 740), 5, 1, 9, 3); bolt(B, (30, 520), (120, 470), 5, 1, 4, 3); bn = np.clip(B.P.a, 0, 1); d = cv2.distanceTransform(np.uint8(bn < .4), cv2.DIST_L2, 5) / S; d = d + 9 * (s.n(24, 5, 3) - .5)
    for r_, c, k in ((34, 0xb98c44, .5), (25, 0x9a4f2c, .55), (17, 0x6a3560, .55), (10, 0x39507e, .62), (4.5, 0x2a2622, .75)): col = mix(col, hexc(c), k * sst(r_, r_ * .7, d))
    col = mix(col, hexc(0xe6dcc0), bn * .85); h -= bn * 1.5; col = mix(col, hexc(0x4f7a62), .52 * sst(.52, .8, s.n(60, 6, 4)) * np.exp(-e / 60)); col = mix(col, hexc(0x5a4526), .34 * sst(.56, .8, s.n(100, 7, 4)))
    l = L(s, 3, 1.25); l_foundry(l); ia, it = inkof(l, s, .55); a_ = np.clip(ia * 1.05, 0, 1); h -= a_ * 1.6; col = mix(col, hexc(0x4a3420), np.clip(it, 0, 1) * .42); col = mix(col, hexc(0x140f0c), a_ * .97)
    P = [(40 + k * 49, y) for k in range(32) for y in (121, 899)] + [(x, 170 + k * 49) for k in range(15) for x in (39, 1561)]
    for x, y in P:
        ix, iy = int((x - s.x0) * S), int((y - s.y0) * S); w = int(6 * S); sl = (slice(iy - w, iy + w), slice(ix - w, ix + w)); d = np.hypot(s.X[sl] - x, s.Y[sl] - y); h[sl] += np.sqrt(np.clip(1 - (d / 4.6) ** 2, 0, 1)) * 4; col[sl] = np.where((d < 4.8)[..., None], hexc(0x8d7040), col[sl])
    s.th = 3; s.side = hexc(0x6a4e28); return finish(s, col, h, .60 * (1 - a_))
# ================================================================ the Coast: a wrecked ship's ensign
def l_coast(l):
    cliff(l, 90, 330, 262, 84, 3); l.lamp = [lighthouse(l, 230, 182, 74 - 4)]; [G.scrub(LP(l), x, 180, 30, 1) for x in (120, 150, 290)] if hasattr(G, 'scrub') else 0
    waves(l, 334, 1240, 258, 30, 3, 1, 2, 12); wreck(l, 440, 250, 96, 15)
    cliff(l, 1560, 1300, 262, 92, 5) if False else None
    c = np.array([(1556, 172), (1420, 170), (1330, 176), (1312, 206), (1326, 232), (1300, 264), (1556, 266)]); q = outline(c[:6], 3, 9, 5, False); l.wipe(np.vstack([q, [(1556, 266)]])); l.ln(q, 3.2); [l.hat([(1322 + i * 26, 182), (1338 + i * 26, 182), (1332 + i * 26, 258), (1310 + i * 26, 258)], 100, 4.4, 1.7, .95 - .12 * i, cut=.2 + .1 * i) for i in range(6)]
    l.ln([(1400, 170), (1400, 122), (1440, 122)], 3.6); l.ln([(1402, 138), (1418, 123)], 2.4); l.ln([(1436, 122), (1436, 134)], 1.8); l.blk(tr(spline([(-.16, 0), (-.2, .5), (-.1, .9), (.1, .9), (.2, .5), (.14, 0), (0, -.2)], 4, True), 1436, 136, 26)); l.lamp.append(lighthouse(l, 1494, 174, 60)); waves(l, 1110, 1300, 262, 26, 2.8, 1, 1)
    ribs(l, 1440, 826, 108); l.cv([(1330, 838), (1400, 828), (1480, 834), (1560, 826)], 2)
    waves(l, 190, 1300, 838, 34, 3, 1, 1); wreck(l, 520, 824, 88, 24, -1); whale(l, 860, 822, 84); wreck(l, 1130, 826, 70, 12)
    for x, y, s_ in ((620, 420, 52), (980, 560, 56), (330, 620, 52), (1250, 400, 48), (760, 690, 48)): wreck(l, x, y, s_, 14 if x % 40 else 22, 1 if x % 20 else -1); waves(l, x - 60, x + 70, y + 8, 22, 2.2, 1, 2, 9)
    for x0, x1, y in ((140, 260, 470), (430, 560, 560), (860, 1000, 380), (1100, 1220, 700), (1290, 1430, 560), (540, 680, 740), (200, 300, 730), (720, 840, 300)): waves(l, x0, x1, y, 24, 2.4, 1, 2, 10)
def coast(S):
    p = [(26, 108), (300, 112), (560, 106), (800, 113), (1080, 107), (1320, 113), (1566, 108), (1574, 170), (1552, 230), (1576, 330), (1558, 450), (1574, 560), (1556, 700), (1575, 800), (1564, 910), (1300, 907), (1000, 913), (700, 906), (380, 912), (26, 907)]; s, e = frame(S, 15, p, 2.); u, v = (s.X + 4 * s.n(60, 1, 2)) / 2.3, (s.Y + 4 * s.n(60, 2, 2)) / 2.3; ck = (np.floor(u) + np.floor(v)) % 2; w = np.where(ck > 0, np.cos((v % 1 - .5) * np.pi), np.cos((u % 1 - .5) * np.pi))
    h = w * .34 + 12 * s.n((300, 130), 3, 2) + 5 * np.sin((s.X * .62 + s.Y + 90 * s.n(260, 4, 2)) / 40) * sst(.35, .7, s.n(230, 5, 2)); band = np.clip(sst(1.2, 0, np.abs(s.X - 560) - 46) + sst(1.2, 0, np.abs(s.Y - 512) - 44), 0, 1); sm = np.exp(-((np.abs(np.abs(s.X - 560) - 46)) / 2) ** 2) + np.exp(-((np.abs(np.abs(s.Y - 512) - 44)) / 2) ** 2)
    col = mix(full(s, 0x74818a), hexc(0x56646e), sst(.35, .7, s.n(170, 6, 4))); col = mix(col, hexc(0xb0b2a8), band * .85); col = col * (1 - .20 * np.clip(sm, 0, 1))[..., None]; h += band * 1.2; col = mix(col, hexc(0x4b5247), .42 * sst(.52, .8, s.n(120, 7, 4))); col = col * (.93 + .12 * w)[..., None]
    for k, (x, y, r_) in enumerate(((1640, 960, 330), (-20, 60, 170), (760, 980, 220), (1180, 60, 150))): d = np.hypot(s.X - x, s.Y - y) + 60 * (s.n(70, 20 + k, 3) - .5) - r_; col = mix(col, hexc(0xd5d8d0), .5 * np.exp(-(d / 1.8) ** 2) * s.n(30, 30 + k, 2) * 1.6)
    fray = np.exp(-np.clip(1566 - s.X, 0, 999) / 16); s.al = s.al * (1 - sst(.56, .60, fray * (.35 + s.n((60, 2.2), 31, 2)) * 1.1) * (s.X > 1520)); 
    # a patch, sewn on in another hand's cloth; a shot hole
    for x, y, a_, b_, an in ((1120, 640, 62, 44, .1), (300, 330, 40, 32, -.12)): X_, Y_ = (s.X - x) * np.cos(an) + (s.Y - y) * np.sin(an), -(s.X - x) * np.sin(an) + (s.Y - y) * np.cos(an); d = np.maximum(np.abs(X_) - a_, np.abs(Y_) - b_) + 9 * (s.n(34, 33, 3) - .5) + .06 * X_ * np.sign(Y_); m = sst(.6, -.6, d); m = m * (.75 + .25 * s.n(12, 35, 2)); col = mix(col, hexc(0x5e6a6c) * (.85 + .25 * w[..., None]) * (.8 + .4 * s.n(30, 36, 3))[..., None], m * .8); h += m * 1.4 + m * 3 * s.n(26, 37, 2); g = ((np.where(np.abs(X_) / a_ > np.abs(Y_) / b_, Y_, X_)) % 8) / 8; z = (np.abs(d) < 3.6) * (np.abs(g - .5) < .14); col = mix(col, hexc(0x8d8a7c), z * .8); h += z * 1.2
    hd = sst(76, 74, s.X); h += hd * 2.6; col = mix(col, hexc(0xa09880), hd * .9); r2 = np.clip(1 - ((s.X - 30) / 7.5) ** 2, 0, 1); rp = (r2 > 0) & (s.Y > 100) & (s.Y < 918); tw = ((s.Y + (s.X - 30) * 1.2) / 11) % 1; h = np.where(rp, np.sqrt(r2) * 10 + 3, h); s.al = np.maximum(s.al, rp * 1.); col = np.where(rp[..., None], full(s, 0x8d8060) * (1 - .5 * np.exp(-((tw - .5) / .13) ** 2))[..., None], col)
    for k in range(11): y = 134 + k * 76; d = np.hypot(s.X - 58, s.Y - y); h += np.where(d < 6, 2.5 * np.exp(-((d - 4.6) / 1.2) ** 2), 0); col = np.where((d < 3)[..., None], hexc(0x4a4436), col)
    l = L(s, 3, 1.2); l_coast(l); ia, it = inkof(l, s, .55); a = np.clip(ia * (.78 + .32 * sst(.3, .6, w * .4 + .6 * s.n(5, 8, 2))), 0, 1); y_ = np.zeros_like(h)
    for (x0, y0, x1, y1), dx in zip(l.lamp, (300, -330)):
        y_ += s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]); xs = x1 if dx > 0 else x0; bm = s.poly([(xs, y0), (xs + dx, y0 + 18), (xs + dx, y0 + 66), (xs, y1)]) * np.clip(1 - np.abs(s.X - xs) / abs(dx), 0, 1); y_ += bm * .62 * (.6 + .5 * w)
    col = mix(col, hexc(0xe2b545), np.clip(y_, 0, 1) * (1 - a) * .92); col = mix(col, hexc(0x15171a), a * .95); s.th = 3; s.side = hexc(0x2c343a); return finish(s, col, h)
# ================================================================ the Fleet: a chart in a slab of ice
def l_fleet(l):
    ship(l, 170, 262, 130, -6); ship(l, 340, 256, 100, 5); ship(l, 476, 258, 76, -4); ship(l, 1150, 256, 90, 4); ship(l, 1300, 262, 128, -7, -1); ship(l, 1474, 260, 104, 6, -1)
    for x, y, r_ in ((100, 276, 40), (260, 280, 44), (420, 276, 36), (1220, 280, 42), (1400, 280, 40), (1530, 272, 30)): floe(l, x, y, r_)
    whale(l, 1430, 800, 130); 
    for x, y, r_ in ((250, 824, 44), (700, 826, 46), (980, 820, 42), (1180, 824, 40)): floe(l, x, y, r_, 1.)
    ship(l, 420, 826, 84, 24); ship(l, 850, 822, 70, -14, -1); [l.blk(tr(spline([(-.5, 0), (-.3, -.24), (.2, -.26), (.44, -.44), (.56, -.36), (.4, 0)], 4, True), x, y, 34)) for x, y in ((560, 826), (596, 832), (1086, 828))]
    for x, y, q, a in ((420, 420, 64, -8), (760, 340, 60, 6), (1080, 480, 66, -5), (300, 640, 60, 10), (900, 690, 58, -9), (1280, 640, 60, 7), (620, 560, 52, 16)): ship(l, x, y, q, a, 1 if q % 4 else -1); floe(l, x - 46, y + 14, 34); floe(l, x + 50, y + 16, 30)
    for x, y, r_ in ((190, 440, 40), (540, 700, 44), (980, 380, 40), (1180, 360, 34), (1390, 480, 42), (760, 500, 36), (1110, 720, 40)): floe(l, x, y, r_)
def fleet(S):
    s, e = frame(S, 16, None, 4.6, 1.3); base = mix(full(s, 0xb7bdb4), hexc(0x8d9da3), sst(.3, .7, s.n(200, 1, 4))); l = L(s, 3, 1.15); l_fleet(l); P = s.pen(4); [P.line([(24, y), (1580, y + 6)], 1., .5, .2, 0) for y in range(150, 900, 60)]; [P.line([(x, 100), (x + 6, 920)], 1., .5, .2, 0) for x in range(80, 1580, 60)]
    dx, dy = 8 * (s.n(56, 2, 2) - .5), 8 * (s.n(56, 3, 2) - .5); rm = lambda a: cv2.remap(blur(a, .5 * S), ((s.X - s.x0 + dx) * S).astype(F32), ((s.Y - s.y0 + dy) * S).astype(F32), cv2.INTER_LINEAR); a = rm(l.P.a * quiet(s, .5)); col = mix(base, hexc(0x55707a), rm(P.a) * .5); col = mix(col, hexc(0x11181d), a * .92); col = mix(hexc(0xa9c6d2) * np.ones(s.col.shape, F32), col, .66 + .28 * sst(.3, .65, s.n(140, 4, 3))); col = mix(col, hexc(0xe9f3f6), .62 * sst(.60, .85, s.n(120, 5, 5, .6)))
    ca, cb, ci, _, _ = cells(s.X + 24 * s.n(80, 6, 4), s.Y + 24 * s.n(80, 7, 4), 260, 200, 8); ck = np.exp(-((cb - ca) / .0065) ** 2) * sst(.36, .56, s.n(150, 8, 2)); face = np.clip(1 - (cb - ca) / .10, 0, 1) * (hsh(ci * 9) > .4) * sst(.36, .56, s.n(150, 8, 2)); h = (hsh(ci * 5) - .5) * 1.2 + 4 * s.n(180, 9, 2) - ck * 2 - 16 * np.exp(-e / 5.5) * (.5 + s.n(20, 10, 3)); col = mix(col, hexc(0xeef6f8), np.clip(ck * .9 + face * .30, 0, 1))
    r = rng(5); bx = []
    for _ in range(46): 
        x, y = r.uniform(50, 1540), r.uniform(130, 890); bx += [(x + r.normal(0, 16), y + r.normal(0, 30), r.uniform(.7, 2.8)) for _ in range(r.integers(3, 12))]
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
    for i, x in enumerate((230, 276, 322, 500, 546, 592)): wman(l, x, 834, 54)
    deer(l, 410, 834, 58); longboat(l, 740, 826, 76); deer(l, 870, 834, 58, -1); deer(l, 930, 834, 58, -1); [wman(l, x, 834, 54) for x in (1030, 1076, 1200, 1246)]; deer(l, 1136, 834, 58)
    for x, y, w, h_, sd in ((300, 480, 56, 60, 3), (560, 640, 60, 66, 4), (840, 440, 60, 64, 7), (1240, 560, 60, 66, 8), (1090, 700, 52, 56, 5)): wpeak(l, x, y, w, h_, sd)
    for x, y in ((420, 560), (700, 340), (960, 620)): whall(l, x, y, 44)
    for x, y in ((180, 620), (640, 460), (1150, 420), (1340, 400), (760, 700)): deer(l, x, y, 44, 1 if x % 40 else -1)
def rime(S):
    p = [(46, 112), (300, 108), (560, 113), (800, 108), (1080, 113), (1320, 109), (1552, 113), (1550, 330), (1555, 560), (1549, 760), (1554, 908), (1300, 911), (1000, 906), (700, 911), (380, 907), (46, 909)]; s, e = frame(S, 17, p, 1.0); l = L(s, 3, 1.2); l_rime(l); cx, cy = 3.4, 2.4; X1, Y1 = s.X + 1.5 * s.n(80, 1, 2), s.Y + 5 * s.n(140, 2, 2); iu, iv = np.floor(X1 / cx), np.floor(Y1 / cy); X_, Y_ = np.clip(((iu + .5) * cx - s.x0) * S, 0, s.W - 1).astype(F32), np.clip(((iv + .5) * cy - s.y0) * S, 0, s.H - 1).astype(F32); samp = lambda a: cv2.remap(blur(np.asarray(a, F32), .9 * S), X_, Y_, cv2.INTER_NEAREST)
    ink, tn = samp(l.P.a) > .42, samp(l.t) > .2; q = samp(quiet(s, .42)); j = hsh(iv * 7.7 + np.floor(iu / 14) * 3.1); fy = (Y1 / cy) % 1; rib = np.sin((X1 / cx) % 1 * np.pi); gx, gy = (iu + .5) * cx, (iv + .5) * cy; c_ = samp(s.X - BURN(s.Y) - 34 * (s.n(60, 3, 3) - .5)); burnt = c_ > 0; pick = lambda a, b: np.where(burnt[..., None], a, b)
    g0 = pick(mix(full(s, 0x4a3e36), hexc(0x352b26), j), mix(full(s, 0xb9b5aa), hexc(0x9c9a94), j)); blu = mix(full(s, 0x4c6277), hexc(0x3b4f63), j); col = np.where(tn[..., None], mix(g0, pick(mix(full(s, 0x7a4630), hexc(0x633828), j), blu), q), g0); col = np.where(ink[..., None], mix(g0, pick(full(s, 0x0f0c0b), full(s, 0x23262c)), np.clip(q * 1.1, 0, 1)), col)
    ex = np.minimum(gx - 46, 1552 - gx); ey = np.minimum(gy - 111, 908 - gy); bd = np.minimum(ex, ey); al_ = np.where(ex < ey, gy, gx); zz = np.abs(((al_ / 22) % 1) - .5) * 24 + 5; dk = pick(full(s, 0x8a8078), full(s, 0xffffff)); col = np.where((bd < 22)[..., None], np.where((bd < 3)[..., None] | (bd > 19)[..., None], mix(full(s, 0x7c2e24), hexc(0x64241c), j), np.where((bd < zz)[..., None], mix(full(s, 0xb08a3e), hexc(0x94722f), j), blu)) * dk, col)
    seam = np.exp(-(c_ / 3.2) ** 2); hot = np.exp(-(c_ / 8.) ** 2); col = mix(col, hexc(0x120d0b), hot * .8); frost = (1 - burnt) * (.9 * sst(-190, -14, c_) * sst(.42, .64, s.n(9, 5, 3) * .7 + s.n(50, 15, 2) * .45) + .6 * np.exp(-e / 26) * sst(.45, .65, s.n(12, 16, 3)) * (s.X < 700)); col = mix(col, hexc(0xe6edf0), np.clip(frost, 0, 1) * .75); col = col * (.86 + .20 * rib)[..., None] * (.90 + .16 * np.sin(fy * np.pi))[..., None] * (.94 + .12 * s.n(2, 6, 1))[..., None] * (.92 + .16 * s.n(200, 17, 3))[..., None]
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
    barrow(l, 130, 258, 80); barrow(l, 290, 262, 104, True); barrow(l, 446, 258, 66); dead(l, 214, 200, 60); dead(l, 510, 262, 100); barrow(l, 1160, 258, 70); barrow(l, 1310, 262, 100); barrow(l, 1470, 258, 80); dead(l, 1084, 260, 100); dead(l, 1232, 262, 80); dead(l, 1400, 190, 56)
    l.ln([(50, 266), (520, 266)], 2.2, .9); l.ln([(1070, 266), (1550, 266)], 2.2, .9)
    barrow(l, 1440, 830, 124, True)
    for x in (240, 290, 340, 860, 910): grave(l, x, 834, 44)
    for i, x in enumerate((450, 530)): coffin(l, x, 818, 66); man(l, x - 40, 834, 40, False); man(l, x + 40, 834, 40, False)
    dead(l, 650, 836, 80); [grave(l, x, 834, 40) for x in (720, 764, 1010, 1190)]; dead(l, 1100, 836, 74); coffin(l, 1260, 822, 60); l.ln([(200, 838), (1330, 838)], 1.8, .8)
    for x, y, w in ((320, 470, 62), (640, 350, 60), (930, 520, 70), (560, 640, 60), (1220, 440, 62), (1180, 700, 60), (820, 740, 52)): barrow(l, x, y, w)
    for x, y in ((200, 600), (460, 480), (780, 620), (1070, 400), (1340, 600), (400, 720), (1010, 690)): dead(l, x, y, 64)
    for x, y in ((250, 600), (720, 460), (742, 464), (1080, 590), (1104, 594), (480, 740), (1330, 460)): grave(l, x, y, 30)
def barrow_(S):
    s, e = frame(S, 18, None, 3.2, .3); h = 11 * s.n(180, 1, 2) + 3.6 * s.n(50, 2, 2) + 1.0 * s.n(14, 3, 2)
    for x0, a, k in ((330, .10, 4.), (760, -.06, -3.), (1090, .05, 3.), (1400, -.08, -3.4)): d = s.X - x0 - a * (s.Y - 500) - 9 * s.n(80, 4 + int(k * 3 + x0) % 50, 2); h += k * np.exp(-np.abs(d) / 7) + k * .5 * np.exp(-(d / 1.6) ** 2)
    tk = np.where(np.minimum(s.X - 28, 1572 - s.X) < np.minimum(s.Y - 110, 909 - s.Y), s.Y, s.X); h += 3.2 * np.sqrt(np.clip(1 - ((e - 13) / 5.) ** 2, 0, 1)) * (.7 + .3 * np.sign(np.sin((tk + e) / 3.2))); col = mix(full(s, 0x6a7073), hexc(0x4e5458), sst(.32, .68, s.n(120, 5, 4))); col = mix(col, hexc(0xb3b8b3), .34 * sst(.56, .78, s.n(70, 6, 5, .62)) * (.4 + .9 * s.n(6, 7, 2))); col = mix(col, hexc(0x5e6e52), .44 * sst(.58, .78, s.n(90, 8, 5, .6))); r = rng(6)
    for _ in range(60):
        x, y, q0 = r.uniform(50, 1550), r.uniform(130, 890), r.uniform(2, 9); w = int(22 * S); ix, iy = int((x - s.x0) * S), int((y - s.y0) * S); sl = (slice(max(0, iy - w), iy + w), slice(max(0, ix - w), ix + w)); d = np.hypot(s.X[sl] - x, s.Y[sl] - y) - q0 - 3 * np.sin(np.arctan2(s.Y[sl] - y, s.X[sl] - x) * 5 + x); col[sl] = mix(col[sl], hexc(0x3f4a38), .42 * sst(1, -1.5, d))
    l = L(s, 3, 1.2); l_barrow(l); ia, it = inkof(l, s, .55); a = np.clip(ia, 0, 1); h -= a * 2.0; h += np.clip(blur(a, 1.6 * S) * 1.4, 0, 1) * (1 - a) * 1.0; col = mix(col, hexc(0x3c4346), np.clip(it, 0, 1) * .5); col = mix(col, hexc(0x121618), np.clip(sum(s.poly(q) for q in l.doors), 0, 1) * .92 * quiet(s, .7)); col = mix(col, hexc(0xe2e6e6), a * .92); s.line = np.clip(shift(a, .9 * S, .9 * S) - a, 0, 1) * .45; s.th = 4; s.side = hexc(0x3d4346); return finish(s, col, h, .26)
# ================================================================ the Spire: a star chart in silver
def l_spire(l):
    peak(l, 150, 268, 116, 66, 3, .4, .8); peak(l, 290, 270, 92, 78, 5, .4, .8); peak(l, 420, 270, 84, 56, 7, .4, .8); observatory(l, 150, 214, 62); [fir(l, x, 272, 40) for x in (60, 230, 350, 372, 500)]
    peak(l, 1180, 268, 84, 62, 8, .4, .8); peak(l, 1330, 270, 110, 92, 4, .4, .8); peak(l, 1476, 270, 82, 70, 6, .4, .8); tower(l, 1254, 266, 26, 66, 34, .5, cross=False); tower(l, 1424, 268, 24, 56, 30, .5, cross=False); [fir(l, x, 272, 40) for x in (1100, 1120, 1530)]
    dial(l, 1456, 752, 84)
    for x, q in ((250, 46), (300, 40), (980, 44), (1220, 42)): observatory(l, x, 836, q, 1 if x < 600 else -1)
    peak(l, 420, 836, 70, 46, 9, .4, .8); peak(l, 500, 838, 56, 38, 10, .4, .8); [fir(l, x, 838, 38) for x in (350, 560, 584, 930, 1040, 1150)]; peak(l, 1100, 838, 64, 40, 11, .4, .8); const(l, [(640, 800), (690, 780), (742, 796), (800, 782), (850, 806), (838, 834)])
    for rx in (120, 210, 320, 450): orbit(l, 800, 510, rx, rx * .52, 0, 360, .8)
    [l.blk(G.arc(800 + rx * np.cos(a), 510 + rx * .52 * np.sin(a), 6, 6, 0, 340, 14)) for rx, a in ((120, .6), (210, 2.4), (320, 4.0), (450, 5.6), (450, 2.9))]; l.blk(G.arc(800, 510, 13, 13, 0, 350, 20))
    const(l, [(210, 400), (262, 372), (320, 392), (356, 440), (300, 470), (250, 452), (210, 400)]); const(l, [(1180, 380), (1240, 350), (1300, 372), (1366, 350)]); const(l, [(180, 640), (240, 610), (300, 660), (360, 640), (400, 700)]); const(l, [(1180, 660), (1230, 700), (1290, 680), (1320, 620)]); const(l, [(520, 330), (570, 300), (640, 318)]); const(l, [(980, 700), (1040, 730), (1090, 700)])
    r = rng(5); [star(l, x, y, r.uniform(3, 6), .9) for x, y in zip(r.uniform(70, 1530, 70), r.uniform(130, 770, 70))]
def spire(S):
    s, e = frame(S, 19, None, .8); h = 6 * s.n(280, 1, 2) + .35 * s.n(3, 2, 2); col = mix(full(s, 0x1e2840), hexc(0x131927), sst(.3, .7, s.n(180, 3, 4))); au = np.exp(-((s.Y - 178 - 40 * np.sin(s.X / 190 + .6)) / 44) ** 2) * (.45 + .8 * s.n((12, 120), 4, 2)); col = mix(col, hexc(0x3f8f74), .50 * np.clip(au, 0, 1)); col = col * (.92 + .16 * s.n(1.6, 5, 1))[..., None]; hem = e < 17; h = np.where(hem, 6 + 1.6 * np.sqrt(np.clip(1 - ((e - 8.5) / 8.5) ** 2, 0, 1)), h); br = mix(full(s, 0xa08038), hexc(0x725626), sst(.35, .65, s.n(40, 6, 4))); br = mix(br, hexc(0x4f7f6a), .5 * sst(.58, .8, s.n(20, 7, 3))); tk = np.where(np.minimum(s.X - 28, 1572 - s.X) < np.minimum(s.Y - 110, 909 - s.Y), s.Y, s.X); deg = (np.abs(((tk / 8.) % 1) - .5) < .09) & (e > np.where((np.floor(tk / 8.) % 5) == 0, 5, 10.5)) & (e < 16); col = np.where(hem[..., None], br, col); col = np.where(deg[..., None], hexc(0x1c150a), col)
    l = L(s, 3, 1.15); l_spire(l); ia, it = inkof(l, s, .42); a = np.clip(ia * (.76 + .34 * s.n(7, 8, 2)), 0, 1) * (~hem); col = mix(col, hexc(0x344a66), np.clip(it, 0, 1) * .75 * (~hem)); fr = sst(.50, .76, s.n(16, 9, 4) * .6 + .6 * np.exp(-np.hypot(s.X - 1572, s.Y - 112) / 170) + .52 * np.exp(-np.hypot(s.X - 28, s.Y - 909) / 110)); col = mix(col, hexc(0xc9dde6), fr * .60); h += fr * 1.2; col = mix(col, hexc(0xcfd9de), a * .95)
    for x, y in [(37, 120), (1563, 120), (37, 900), (1563, 900), (420, 119), (1180, 119), (420, 900), (1180, 900)]: d = np.hypot(s.X - x, s.Y - y); h += np.sqrt(np.clip(1 - (d / 5.5) ** 2, 0, 1)) * 3; col = np.where(((d < 5.5) & (np.abs(s.X - x + s.Y - y) < 1.2))[..., None], hexc(0x1a1208), col)
    s.th = 3; s.side = hexc(0x5a4420); return finish(s, col, h, np.where(hem, .65, .14 + .4 * a))
# ================================================================ the Garden: one great leaf
def l_garden(l):
    hedge(l, 104, 196, 262, 66, 4); gate(l, 256, 262, 96, 124); hedge(l, 318, 420, 262, 66, 5); orchard(l, 462, 262, 90); hedge(l, 1090, 1180, 262, 60, 6); gate(l, 1226, 262, 74, 104); hedge(l, 1274, 1330, 262, 60, 7); [toad(l, x, y, q) for x, y, q in ((1384, 262, 70), (1450, 266, 112), (1512, 264, 66))]
    # the maze in the corner
    x0, y0, w, h_ = 1352, 700, 196, 128; [l.ln(p, 4.4, 1, .5, .2) for p in ([(x0 + 40, y0 + h_), (x0, y0 + h_), (x0, y0), (x0 + w, y0), (x0 + w, y0 + h_), (x0 + 72, y0 + h_)], [(x0 + 30, y0 + h_ - 26), (x0 + 30, y0 + 26), (x0 + w - 30, y0 + 26), (x0 + w - 30, y0 + 74)], [(x0 + w - 30, y0 + h_ - 26), (x0 + 62, y0 + h_ - 26), (x0 + 62, y0 + 54), (x0 + 128, y0 + 54)], [(x0 + 94, y0 + 78), (x0 + 134, y0 + 78), (x0 + 134, y0 + h_ - 26)])]; toad(l, x0 + 112, y0 + 80, 0.1) if False else None
    [bloom(l, x, 838, q) for x, q in ((232, 62), (286, 78), (344, 58), (880, 66), (930, 80), (1240, 70), (1290, 56))]; deer(l, 460, 836, 60); deer(l, 548, 838, 54, -1); [toad(l, x, 838, q) for x, q in ((650, 52), (690, 70), (736, 46), (1130, 64), (1172, 44))]; orchard(l, 800, 838, 78); orchard(l, 1040, 838, 78)
    for x, y in ((240, 470), (300, 480), (620, 640), (680, 650), (980, 360), (1040, 370), (1260, 620), (840, 720), (540, 330)): orchard(l, x, y, 62)
    for x, y, q in ((430, 420, 46), (740, 520, 50), (1130, 470, 50), (360, 690, 48), (1100, 690, 46), (1380, 440, 50)): toad(l, x, y, q); toad(l, x + 32, y + 4, q * .66)
    for x, y in ((180, 600), (560, 480), (880, 440), (960, 600), (1290, 480), (480, 720)): bloom(l, x, y, 44)
def garden(S):
    p = spline([(22, 560), (26, 430), (44, 300), (92, 190), (190, 130), (380, 108), (640, 112), (900, 106), (1160, 110), (1380, 116), (1500, 134), (1560, 200), (1578, 330), (1592, 470), (1612, 512), (1590, 548), (1576, 660), (1562, 800), (1510, 876), (1380, 906), (1140, 912), (860, 908), (600, 913), (340, 908), (160, 894), (72, 834), (34, 710)], 12, True); t = np.arange(len(p)); sr = 5.2 * (1 - (t * .53) % 1); d = np.gradient(p, axis=0); n = np.c_[-d[:, 1], d[:, 0]]; n /= np.maximum(np.hypot(*n.T), 1e-6)[:, None]; p = p - n * (2 - sr)[:, None]; s = Sheet(-8, 84, 1632, 868, S, 20); s.al = s.poly(outline(p, .8, 4, 3))
    for x, y, r_ in ((640, 98, 24), (20, 640, 26), (1586, 700, 22), (960, 926, 26), (1300, 100, 16)): s.al *= 1 - sst(1, -1, np.hypot(s.X - x, s.Y - y) - r_ - 4 * np.sin(np.arctan2(s.Y - y, s.X - x) * 6))
    e = s.edge(); P1, P2 = s.pen(2), s.pen(3); mid = spline([(20, 540), (300, 560), (700, 500), (1100, 528), (1610, 512)], 30); P1.line(mid, 11, 1, .3, .3); st = np.r_[0, np.cumsum(np.hypot(*np.diff(mid, axis=0).T))]
    for q, x in enumerate(np.arange(60, st[-1] - 60, 118)):
        for sg_ in (-1, 1):
            c0 = np.array([np.interp(x + (30 if sg_ > 0 else 0), st, mid[:, k]) for k in (0, 1)]); a0 = sg_ * .98; v = [c0]
            for k in range(36): a0 -= sg_ * .014; v.append(v[-1] + 13 * np.array([np.cos(a0), np.sin(a0)]))
            P1.line(v, 4.2, 1, .4, .9)
            for j in range(2, 35, 3):
                for s2 in (-1, 1): a1 = a0 + s2 * 1.1; P2.line([v[j], v[j] + 18 * np.array([np.cos(a1), np.sin(a1)]), v[j] + 38 * np.array([np.cos(a1 - s2 * .3), np.sin(a1 - s2 * .3)])], 1.6, 1, .8, .8)
    v1, v2 = np.clip(P1.a, 0, 1), np.clip(P2.a, 0, 1); dv = cv2.distanceTransform(np.uint8((v1 + v2) < .4), cv2.DIST_L2, 5) / S; h = 2.6 * np.clip(dv / 13, 0, 1) ** .6 + 2.4 * np.sqrt(np.clip(blur(v1, 1.2 * S), 0, 1)) + .9 * blur(v2, .8 * S) + 11 * s.n(180, 5, 2) + .4 * s.n(3, 6, 2); ca, cb, ci, _, _ = cells(s.X, s.Y, 5, 5, 3); h += np.clip((cb - ca) * 2, 0, .5) * .7; col = mix(full(s, 0x434d30), hexc(0x283223), sst(.3, .7, s.n(150, 7, 4))) * (.95 + .10 * hsh(ci * 3))[..., None]; col = mix(col, hexc(0x857a3e), .46 * sst(.52, .78, s.n(130, 8, 4))); col = mix(col, hexc(0x85476a), np.clip(np.exp(-e / 26) * (.30 + s.n(50, 9, 3)), 0, .85)); col = mix(col, hexc(0x87925a), np.clip(v1 * .52 + v2 * .18, 0, 1) * (.6 + .4 * quiet(s)))
    r = rng(12)
    for x, y, r_ in [(560, 158, 16), (1052, 200, 20), (80, 400, 17), (1530, 560, 22), (440, 880, 14), (770, 890, 14), (1330, 330, 11), (700, 400, 9), (900, 660, 10), (520, 560, 9)]: d = np.hypot(s.X - x, s.Y - y) + 9 * (s.n(12, 10, 2) - .5) - r_; col = mix(col, hexc(0xb0934a), .62 * sst(7, 0, d)); col = mix(col, hexc(0x2a1c18), .85 * sst(1, -2, d)); col = mix(col, hexc(0x7a6a5a), .7 * sst(-r_ * .3, -r_ * .5, d) * s.n(3, 11, 2)); h -= 2.2 * sst(1, -2, d)
    l = L(s, 3, 1.35); l_garden(l); ia, it = inkof(l, s, .55); a = np.clip(ia * (.9 + .2 * s.n(6, 12, 2)), 0, 1); col = mix(col, hexc(0x141810), np.clip(blur(a, 2.6 * S) * 1.6, 0, 1) * .72); h -= a * 1.6; col = mix(col, hexc(0x96a46a), np.clip(it, 0, 1) * .46); col = mix(col, hexc(0xe4e6b8), a * .92); s.th = 3; s.side = hexc(0x2a2f1a); return finish(s, col, h, .22)
# ================================================================ the Sky: gold leaf on a black panel
def l_sky(l):
    isle(l, 180, 208, 116, 1); arcade(l, 96, 206, 5, 28, 62); isle(l, 416, 184, 82, 3); l.form([(396, 182), (396, 142), (416, 118), (436, 142), (436, 182)], 2.6, .2); lancet(l, 416, 180, 14, 34); stair(l, 296, 206, 6, 11, -4); isle(l, 1160, 200, 80, 5); arcade(l, 1110, 198, 3, 26, 52, False); isle(l, 1330, 178, 96, 7); tower(l, 1320, 176, 30, 34, 28, .3, cross=False); l.form([(1362, 176), (1362, 148), (1396, 148), (1396, 176)], 2.4, .2); isle(l, 1492, 216, 60, 9); stair(l, 1414, 196, 4, 11, 4); snag(l, 1494, 214, 42)
    wheel(l, 1450, 742, 92)
    for x, w in ((250, 70), (400, 84), (560, 64), (860, 80), (1010, 66), (1180, 78)): cloud(l, x, 832, w)
    isle(l, 706, 800, 70, 11); arcade(l, 668, 798, 2, 26, 44)
    for x, y, w, sd in ((300, 420, 56, 13), (620, 340, 58, 15), (560, 610, 60, 17), (930, 430, 56, 19), (1000, 640, 62, 21), (1240, 480, 58, 23), (340, 660, 52, 25), (1250, 690, 44, 27), (790, 700, 44, 29)): isle(l, x, y, w, sd); arcade(l, x - 30, y - 2, 2, 22, 34) if sd % 4 == 1 else l.form([(x - 9, y - 1), (x - 9, y - 26), (x, y - 38), (x + 9, y - 26), (x + 9, y - 1)], 2.4, .2)
    for x, y in ((420, 520), (700, 470), (1090, 540), (460, 700), (1110, 390)): stair(l, x, y, 5)
def sky(S):
    s, e = frame(S, 21, None, 1.8, .8); lx, ly = 94, 88; X_, Y_ = s.X + 2 * s.n(60, 1, 2) - 26, s.Y + 2 * s.n(60, 2, 2) - 24; fx, fy = X_ % lx, Y_ % ly; idc = np.floor(X_ / lx) * 13.3 + np.floor(Y_ / ly) * 7.1; lap = (fx < 5) | (fy < 5); wr = 1 - np.abs(s.n((90, 26), 3, 3) - .5) * 2; h = 5 * s.n(220, 4, 2) + .6 * np.clip((wr - .9) / .1, 0, 1) + lap * .3; g0 = mix(full(s, 0xa98542), hexc(0x79592a), sst(.32, .7, s.n(80, 5, 4))); col = g0 * (.92 + .16 * hsh(idc))[..., None]; col = np.where(lap[..., None], col * 1.06, col); rub = sst(.60, .74, s.n(26, 6, 4) * .72 + .30 * np.exp(-e / 26)); col = mix(col, hexc(0x7a2c1c), rub * .80)
    ca, cb, ci, _, _ = cells(s.X + 18 * s.n(34, 7, 4), s.Y + 7 * s.n(20, 8, 3), 70, 52, 6); cm = sst(.40, .56, s.n(170, 9, 2)); cr_ = np.exp(-((cb - ca) / .022) ** 2) * cm; h += 2.2 * np.exp(-((cb - ca) / .10) ** 2) * (hsh(ci) - .3) * cm; rm_ = 1 - (quiet(s, 0.)); gone = ((hsh(ci * 3.3) > .93) & (cb - ca > .02) & (rm_ < .3) & ((s.Y < 836) | (s.Y > 888) | (s.X < 84) | (s.X > 1516))) | (e < 5 + 9 * s.n(16, 10, 3)); h -= gone * 3.; col = np.where(gone[..., None], hexc(0x15101a) * (.8 + .6 * s.n(3, 11, 2))[..., None], col); col = mix(col, hexc(0x120d12), cr_ * .8); h -= cr_ * 1.4
    B = L(s, 9); bolt(B, (1590, 300), (1390, 610), 5, 1, 8, 3); bolt(B, (30, 860), (150, 640), 4.4, 1, 5, 3); bn = np.clip(B.P.a, 0, 1); col = mix(col, hexc(0x0e0914), np.clip(blur(bn, 2.2 * S) * 2, 0, 1) * .9); s.em = ((bn * .8 + np.clip(blur(bn, 5 * S), 0, 1) * .25)[..., None] * hexc(0x8a5ae0)).astype(F32)
    l = L(s, 3, 1.3); l_sky(l); ia, it = inkof(l, s, .55); a = np.clip(ia, 0, 1); h -= a * 1.5; col = mix(col, hexc(0x5a3a1c), np.clip(it, 0, 1) * .40); col = mix(col, hexc(0x130e12), a * .96); s.th = 11; s.side = hexc(0x2a1c12); return finish(s, col, h, .62 * (1 - a) * (1 - gone))
MAKE = dict(mire=mire, baths=baths, pits=pits, foundry=foundry, coast=coast, fleet=fleet, rime=rime, barrow=barrow_, spire=spire, garden=garden, sky=sky)
LIGHTS = {k: dict(amb=.42, fall=1500) for k in MAKE}
