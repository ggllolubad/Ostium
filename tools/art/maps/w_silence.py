"""The White Silence: a reindeer's hide, scraped, frozen as stiff as a board; the hunters drew on it in soot and fat and sewed the shore with sinew"""
from lk3 import *
PAL = dict(ink=0x14161b, fill=0xf6f6f2, red=0xb3111d, redt=0xa50f1a, road=0x15171c, text=0x14161b, halo=0xe6e9ea, patch=0xe9ecec, pk=.55, hw=2.2, a1=.88, a2=.6, wax=0xd9606a, rose=0xe9ecec)
LIGHT = dict(amb=.46, fall=1900)
LAY = dict(reach=1.8, soft=1.4)
def land(s):
    l = L(s, 21, 1.12); r = rng(5)
    # the black star, its thin light; the ground bends under it
    sx, sy = 158, 200; l.blk(outline([(sx + 50 * np.cos(a), sy + 50 * np.sin(a)) for a in np.linspace(0, 6.28, 40)[:-1]], .7, 6, 2))
    for i in range(40): a = i / 40 * 6.283 + .04; q0, q1 = (58, 104 if i % 4 == 0 else 84 if i % 2 == 0 else 70); l.ln([(sx + np.cos(a) * q0, sy + np.sin(a) * q0), (sx + np.cos(a) * q1, sy + np.sin(a) * q1)], 2.2 if i % 2 == 0 else 1.5, .95, .2, .9)
    for x, y, w, h, sd in ((1090, 268, 60, 74, 3), (1186, 262, 78, 104, 4), (1296, 268, 66, 84, 6), (1392, 262, 86, 118, 7), (1482, 272, 56, 68, 8)): peak(l, x, y, w, h, sd)
    # the camp nobody left
    tent(l, 404, 262, 84); tent(l, 486, 270, 58); [l.ln([(x, 272), (x, 244)], 2.) for x in (546, 566, 586)]; l.ln([(540, 246), (592, 246)], 2.); [l.ln([(x, 247), (x + 1, 258)], 2.4, 1, .2) for x in (550, 557, 572, 580)]
    # her
    bear3(l, 1466, 832, 104); [l.cv([(x, 838 + (i % 2) * 5), (x + 16, 834 + (i % 2) * 5), (x + 34, 839 + (i % 2) * 5)], 1.8, .9) for i, x in enumerate(range(1392, 1556, 26))]
    # what the hunters followed: the herd going right, tracks that stop
    for i, (x, y, q) in enumerate(((560, 822, 40), (616, 812, 44), (672, 824, 42), (722, 814, 38), (846, 520, 36), (900, 510, 40), (1130, 700, 36), (352, 440, 36), (400, 452, 34))): deer(l, x, y, q, 1, .92)
    man(l, 470, 826, 40); man(l, 442, 830, 36); sledge(l, 1030, 818, 44); man(l, 1090, 820, 38, False)
    for p in ([(250, 690), (330, 660), (420, 690), (520, 660), (600, 610)], [(960, 300), (1040, 360), (1090, 440), (1180, 470), (1260, 440)], [(760, 700), (850, 730), (950, 690), (1020, 640)]):
        q = spline(p, 9); [l.blk(tr(spline([(-.9, 0), (0, -.5), (.9, 0), (0, .5)], 3, True), c[0] + (4 if i % 2 else -4), c[1] + (5 if i % 2 else -5), 4.6, 20), .85) for i, c in enumerate(q[::2])]
    # drifts
    for x, y, w in ((300, 560, 90), (620, 420, 100), (780, 600, 110), (930, 800, 0), (1240, 610, 110), (1010, 560, 90), (520, 740, 80), (1190, 350, 90), (840, 300, 90), (1300, 780, 0)):
        if w:
            for k in range(2): l.cv([(x - w * .5 + k * 24, y + k * 13), (x - w * .1 + k * 24, y - w * .11 + k * 13), (x + w * .2 + k * 24, y - w * .02 + k * 13), (x + w * .5 + k * 24, y + 3 + k * 13)], 2.0, .6)
    return l
SEW = [[(1520, 116), (1536, 160), (1524, 214), (1546, 262), (1536, 318)]]
def make(S):
    s = Sheet(-10, 84, 1620, 906, S, 63); s.th = 5; s.side = hexc(0x8d8a80)
    # the whole skin: forelegs and hind legs still on it at the corners
    o = spline([(8, 330), (22, 250), (16, 190), (-4, 150), (14, 112), (64, 112), (110, 122), (300, 116), (560, 120), (800, 112), (1060, 120), (1330, 114), (1480, 122), (1530, 110), (1586, 112), (1604, 150), (1584, 196), (1572, 260), (1578, 420), (1586, 505), (1576, 590), (1580, 740), (1572, 806), (1590, 858), (1602, 920), (1578, 958), (1536, 950), (1520, 914), (1420, 904), (1180, 910), (900, 902), (620, 910), (330, 902), (140, 908), (84, 918), (60, 954), (22, 962), (-2, 930), (16, 868), (28, 800), (20, 660), (12, 540), (22, 430)], 6, True)
    o = outline(o, 1.8, 7, 4); body = s.poly(o); e = s.edge(body); s.al = body
    # frozen stiff: slow heaves, and hard dents where it was carried folded
    h = 13 * s.n(330, 1, 3, .45) + 4. * s.n(120, 2, 2)
    for k, (a, x, y, m) in enumerate(((68, 520, 500, 1.2), (-64, 1010, 480, -1.0), (84, 1500, 500, 2.2), (12, 800, 610, .8), (-18, 200, 700, 1.2))):
        t = np.radians(a); d = (s.X - x) * np.sin(t) - (s.Y - y) * np.cos(t) - 26 * (s.n(210, 11 + k, 3) - .5); g = (s.X - x) * np.cos(t) + (s.Y - y) * np.sin(t); w = np.exp(-(g / 330) ** 2); h += m * np.exp(-np.abs(d) / 20) * w * 1.6 + m * .30 * np.exp(-(d / 2.2) ** 2) * w
    # grain: pores in families, the net of fine lines skin has
    ca, cb, ci, _, _ = cells(s.X + 3 * s.n(12, 21, 2), s.Y + 3 * s.n(12, 22, 2), 4.6, 3.8, 5); net = np.clip((cb - ca) * 4, 0, 1); h += net * .26
    pore = np.exp(-(ca / .20) ** 2) * (hsh(ci * 77) > .45) * sst(.4, .65, s.n(70, 23, 2)); h -= pore * .7
    curl = np.exp(-e / 22); h += curl * (6 + 8 * s.n(90, 31, 2)); h -= 5 * np.exp(-e / 4)
    # knife scrapes from the fleshing, all toward the belly
    scr = sst(.64, .80, s.n((44, 2.2), 24, 2)) * sst(.45, .7, s.n(120, 25, 2)); h -= scr * .5
    # one crack through the stiff leather, and small ones from the rim
    L_ = s.pen(8)
    def crack(p, w, sd):
        r = rng(sd); q = outline(p, 3.0, 7, sd, False, .8); L_.line(q, w, 1, .6, .75, step=4)
        for i in r.choice(np.arange(3, len(q) - 3), max(1, len(q) // 7), replace=False): a = r.uniform(.6, 1.2) * r.choice((-1, 1)); d = q[i] - q[i - 2]; d = d / np.hypot(*d) * r.uniform(9, 30); L_.line(outline([q[i], q[i] + (d[0] * np.cos(a) - d[1] * np.sin(a), d[0] * np.sin(a) + d[1] * np.cos(a))], 1.5, 6, int(r.integers(99)), False), w * .5, 1, .5, .9, step=4)
    crack([(884, 122), (900, 206), (884, 236), (902, 268)], 2.6, 3); crack([(1578, 420), (1530, 410), (1498, 424)], 2.6, 4); crack([(12, 540), (54, 548), (84, 534)], 2.6, 5); crack([(1130, 118), (1120, 148)], 2.2, 7)
    ck = np.clip(L_.a, 0, 1); h = h - ck * 3.0 + np.clip(blur(ck, 3 * S) * 3, 0, 1) * 1.4
    # colour: bone white, blue where it is thin and frozen through, yellow at the legs
    c0, c1, c2 = map(hexc, (0xe4e5e0, 0xc3ccd2, 0xd6cfbd)); col = mix(np.broadcast_to(c0, s.col.shape), c1, .85 * sst(.40, .72, s.n(190, 41, 4))); col = mix(col, c2, .75 * np.clip(np.exp(-e / 42) * (.3 + s.n(70, 42, 3)), 0, 1)); col = mix(col, hexc(0xb9b4a8), .30 * sst(.6, .8, s.n(46, 43, 3)))
    # the back's dark line, and veins that show
    d = s.Y - 506 - 30 * (s.n(300, 44, 2) - .5); col = mix(col, hexc(0xaaa9a4), .30 * np.exp(-(d / 26) ** 2) * (.5 + s.n((60, 12), 45, 3)))
    V = s.pen(9); r = rng(3)
    def vein(p, a, L0, w, dp):
        q = [np.array(p, float)]; 
        for i in range(int(L0 / 9)): a += r.normal(0, .22); q.append(q[-1] + 9 * np.array([np.cos(a), np.sin(a)]))
        V.line(q, w, 1, .5, .9, step=5)
        if dp: [vein(q[int(j)], a + r.choice((-1, 1)) * r.uniform(.4, .9), L0 * .55, w * .62, dp - 1) for j in r.uniform(len(q) * .3, len(q) - 1, 3)]
    for x in range(150, 1500, 190): vein((x + r.uniform(-30, 30), 506), r.choice((-1, 1)) * r.uniform(1.0, 1.6), 190, 3.0, 2)
    col = mix(col, hexc(0x9aa3ae), np.clip(blur(V.a, 1.2 * S), 0, 1) * .38)
    col = col * (.95 + .05 * net)[..., None] * (1 - .25 * pore)[..., None] * (1 + .06 * (s.n(1.4, 46, 1) - .5))[..., None]
    s.h = h.astype(F32); s.col = col.astype(F32); l = land(s); a = l.P.a * quiet(s, .32)
    # soot in fat: soft at the edge, thin where the finger lifted
    thin = .74 + .42 * s.n(24, 51, 3); grain = .82 + .30 * s.n(2.2, 52, 2); a = np.clip(a * thin * grain * (.8 + .2 * net), 0, 1); s.col = mix(s.col, hexc(0x8f9197), np.clip(blur(a, 2.4 * S) * .9, 0, 1) * .30); s.col = mix(s.col, hexc(0x16181c), a * .94)
    # the shore: sinew, over and under
    for k, p in enumerate(SEW):
        q = spline(p, 14); Lq = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; hol = s.pen(3); T_ = s.pen(4); x = 0
        T_.line(q, 1.2, .9, .3, .5); tq = np.gradient(q, axis=0); tq /= np.hypot(*tq.T)[:, None]
        while x < Lq[-1] - 4:      # a mend: thread across the slit, drawn tight
            c = np.array([np.interp(x, Lq, q[:, j]) for j in (0, 1)]); d = np.array([np.interp(x, Lq, tq[:, j]) for j in (0, 1)]); n = np.array([-d[1], d[0]]); r_ = rng(int(x * 7)); a_ = c + n * (6.5 + r_.uniform(-1, 1)) - d * 2.4; b_ = c - n * (6.5 + r_.uniform(-1, 1)) + d * 2.4; T_.line([a_, b_], 3.0, 1, .1, .25, step=2); [hol.fill(G.arc(*e_, 1.8, 1.8, 0, 360, 9), 1) for e_ in (a_, b_)]; x += 10.5
        t = np.clip(T_.a, 0, 1); z = np.sqrt(np.clip(blur(t, .8 * S), 0, 1)); s.h += z * 2.6 - hol.a * 1.8 - np.clip(blur(t, 5 * S), 0, 1) * 1.2; s.col = mix(s.col, hexc(0x6e4a34), t * .95); s.col = mix(s.col, hexc(0x2c2420), np.clip(hol.a, 0, 1) * (1 - t))
        s.line = np.maximum(s.line, np.clip(cv2.dilate(t, np.ones((3, 3))) - t, 0, 1) * .6)
    s.col = mix(s.col, hexc(0x2b3038), ck * .92)
    # frost: it grows in from the rim and along the cracks, in feathers
    F_ = s.pen(11); r = rng(17); idx = r.choice(len(o), 210)
    ctr = np.array([800, 510.])
    for i in idx:
        p = o[i] + r.normal(0, 3, 2); d = o[(i + 1) % len(o)] - o[i - 1]; n = np.array([-d[1], d[0]]); n = n / max(1e-6, np.hypot(*n)); n = n if n @ (ctr - p) > 0 else -n; an = np.arctan2(n[1], n[0]) + r.normal(0, .85); L0 = r.uniform(7, 18) * (1.7 if r.random() < .12 else 1); q = p + np.array([np.cos(an), np.sin(an)]) * L0; F_.line([p, q], 1.5, .9, .5, .9, step=5)
        for j in np.arange(.15, .95, 6 / L0):
            for sg_ in (-1, 1): b = p + (q - p) * j; m = L0 * .34 * (1 - j) + 2; F_.line([b, b + m * np.array([np.cos(an + sg_ * 1.0), np.sin(an + sg_ * 1.0)])], 1.0, .8, .2, .9, step=4)
    fr = np.clip(F_.a, 0, 1); rime = np.clip(np.exp(-e / 15) * 1.5 * s.n(15, 61, 4) + np.clip(blur(ck, 4 * S) * 3, 0, 1) * s.n(8, 62, 3) * .7, 0, 1); rime = sst(.32, .62, rime); s.col = mix(s.col, hexc(0xf4f8fb), np.clip(rime * .85 + fr * .75, 0, 1)); s.h += fr * 1.1 + rime * (1.0 + 1.6 * s.n(3.2, 63, 2))
    # slits along the rim where it was laced to its frame, and the thong left in some
    s.gl = np.clip(.35 * sst(.5, .75, s.n(80, 71, 3)) + .5 * rime, 0, 1); s.o = o; s.e = e
    return s
def before(im, s, S):
    """the hair side shows all round: long soft hair in tufts that all lie one way, down and to the right, their tips lost in the dark; ice clots some of them"""
    r = rng(5); o = s.o; ctr = A(800, 510); n_ = len(o); P = np.vstack([np.linspace(o[i], o[(i + 1) % n_], 5)[:-1] for i in range(n_)]); D = np.roll(P, -4, 0) - np.roll(P, 4, 0); N = np.c_[D[:, 1], -D[:, 0]]; N /= np.maximum(np.hypot(*N.T), 1e-6)[:, None]; N *= np.where(((P - ctr) * N).sum(1) > 0, 1, -1)[:, None]
    im = np.ascontiguousarray(im.astype(F32)); sh = np.zeros(im.shape[:2], np.uint8); T = []
    for row, (L0, off) in enumerate(((30, 7), (23, 5), (15, 3))):
        i = 0
        while i < len(P):
            fl = N[i] + A(.62, .46) * (.75 + .3 * np.sin(i * .03)); a = np.arctan2(fl[1], fl[0]) + r.normal(0, .10); L_ = L0 * r.uniform(.65, 1.2) * (.75 + .25 * abs(N[i] @ A(np.cos(a), np.sin(a)))); tip = P[i] - N[i] * off + (L_ + off) * A(np.cos(a), np.sin(a)) + r.normal(0, 1.6, 2); tip[1] = max(tip[1], 100 + r.uniform(0, 3)); ic = r.random() < .10; u = r.uniform(.8, 1.12)
            for k in range(7): b0 = P[(i + k - 3) % len(P)] - N[i] * off + r.normal(0, .8, 2); e = tip + (b0 - P[i]) * .22 + r.normal(0, 1.4, 2); m = (b0 + e) / 2 + A(-np.sin(a), np.cos(a)) * r.uniform(-1.5, 2.4); T.append((row, spline([b0, m, e], 5), u * r.uniform(.8, 1.15), ic))
            i += r.integers(4, 8)
    for _, p, _, _ in T: cv2.polylines(sh, [np.round((p + OF + (4, 6)) * S * 16).astype(np.int32)], False, 255, max(1, int(2.6 * S)), cv2.LINE_AA, 4)
    im *= (1 - blur(sh.astype(F32) / 255, 3 * S) * .7)[..., None]
    for row, p, u, ic in sorted(T, key=lambda q: q[0]):
        lt = (1 / (1 + (np.hypot(*(p[0] - (150, 130))) / 1900) ** 2) * .85 + .15) * u; c = hexc((0x6f6d66, 0x9d9b93, 0xcbcac4)[row]) * lt; q = (p + OF) * S * 16
        for k in range(3): z = q[len(q) * k // 4:len(q) * (k + 2) // 4 + 1]; cv2.polylines(im, [np.round(z).astype(np.int32)], False, (c * (1. - .26 * k)).tolist(), max(1, int((1.9 - .5 * k) * S)), cv2.LINE_AA, 4)
        if ic: e = q[-3:]; cv2.polylines(im, [np.round(e).astype(np.int32)], False, (hexc(0xe6eff4) * lt).tolist(), max(1, int(2.6 * S)), cv2.LINE_AA, 4)
    return im
