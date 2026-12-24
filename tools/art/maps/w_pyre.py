"""The Black Pyre: a penitent's shift, unpicked down the sides and laid flat, pulled out of the fire; the inquisition's clerk drew on it with a hot iron"""
from lk2 import *
PAL = dict(ink=0x170c0a, fill=0xe6dfd2, red=0x980c14, redt=0x7e0a11, road=0x1d0f0b, text=0x1b0e0a, halo=0xd2cbbf, haloT=0xcfc8bc, patch=0xc9c2b6, pk=.66, hw=2.2, a1=.88, a2=.6, wax=0xe88a7a, rose=0xc9c2b6)
LIGHT = dict(amb=.42)
def noise_at(s, u, v, sd):
    """smooth noise at given places, for grain that runs its own way"""
    g = np.pad(rng(sd).random((256, 256)).astype(F32), 8, mode="wrap"); g = cv2.GaussianBlur(g, (0, 0), .8)[8:-8, 8:-8]; g = (g - g.mean()) / g.std() * .19 + .5; return cv2.remap(g, ((u + 512) % 255).astype(F32), ((v + 512) % 255).astype(F32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)
def land(s):
    l = L(s, 9)
    # smoke first: everything here leans the same way
    church(l, 170, 268, 104, .5, True)
    pyre(l, 440, 272, 78, .55, True, 3, 60)
    peakless = None
    for x, y, q, sd, ln in ((1130, 276, 70, 5, 56), (1262, 262, 84, 6, 66), (1408, 280, 76, 7, 60)): pyre(l, x, y, q, .55, True, sd, ln)
    for x, y in ((500, 262), (326, 266), (1090, 258), (1212, 268), (1336, 262), (1478, 262)): stump(l, x, y, 22)
    # the great one, foot right: the Saint's
    r = rng(4)
    l.cv([(1300, 838), (1360, 812), (1440, 800), (1520, 812), (1560, 830)], 2.4); [l.ln([(x, 838 - 34 * np.sin((x - 1300) / 260 * np.pi)), (x - 5, 850 - 34 * np.sin((x - 1300) / 260 * np.pi))], 1.3, .8) for x in range(1312, 1556, 11)]
    pyre(l, 1424, 806, 92, .55, True, 11, 60)
    # ash dunes and burnt ground through the middle, a stopped river
    for x, y, w in ((300, 470, 90), (560, 620, 90), (1190, 470, 90), (900, 760, 100), (240, 740, 80)):
        for k in range(3): xx, yy = x + k * w * .34 - 12, y + k * 11; l.cv([(xx - w * .5, yy), (xx - w * .2, yy - w * .10), (xx + w * .05, yy - w * .16), (xx + w * .22, yy - w * .03), (xx + w * .5, yy + 2)], 2.3, .78); [l.ln([(xx + w * (.08 + .04 * i), yy - w * (.14 - .034 * i)), (xx + w * (-.02 + .04 * i), yy - w * (.05 - .02 * i))], 1.3, .66) for i in range(4)]
    for x, y in ((470, 420), (508, 432), (866, 560), (1092, 520), (1120, 532), (640, 452), (350, 600), (812, 250), (1236, 760), (1010, 640), (520, 520), (1140, 420)): stump(l, x, y, 20, .7)
    [ruin(l, x, y, q, 1., fx) for x, y, q, fx in ((470, 560, 66, 1), (690, 400, 62, -1), (900, 470, 70, 1), (1090, 700, 64, -1), (300, 640, 60, 1), (1250, 420, 62, 1), (620, 730, 58, -1), (1330, 640, 58, 1))]
    church(l, 800, 610, 46, .4, True); church(l, 240, 420, 34, .4, True)
    [snag(l, x, y, q, 1.) for x, y, q in ((200, 540, 46), (540, 470, 44), (760, 450, 40), (1010, 350, 46), (1180, 520, 44), (980, 640, 42), (430, 700, 42), (1390, 520, 44), (1210, 640, 40), (380, 330, 40), (868, 720, 42), (580, 330, 40))]
    for x, y in ((612, 540), (1030, 500), (1300, 540), (350, 480), (740, 720), (930, 330)): post(l, x, y, 40)
    # the foot: what the clerk burned longest over, the field of stakes, empty
    for i, x in enumerate((240, 292, 346, 398, 452, 940, 996, 1050, 1108, 1162)): post(l, x, 832 + (i % 2) * 6, 40 + (i * 7) % 9)
    [snag(l, x, 836, q) for x, q in ((530, 60), (570, 44), (860, 56), (1228, 54))]; ruin(l, 640, 836, 74); ruin(l, 760, 838, 66, 1., -1)
    track(l, [(110, 600), (290, 700), (520, 650), (760, 640), (960, 560), (1160, 600), (1470, 500)], 9, .8, 1.5); track(l, [(760, 640), (820, 480), (780, 320)], 8, .8, 1.5)
    return l
def post(l, x, y, s):
    """a burnt-out stake: a charred, split post, nothing on it, the ash of its wood"""
    r = rng(int(x)); w = s * .085; l.wipe([(x - w * 1.4, y), (x - w, y - s * 1.3), (x + w, y - s * 1.3), (x + w * 1.4, y)]); l.blk([(x - w * 1.2, y), (x - w * .9, y - s * 1.02), (x - w * .3, y - s * 1.24), (x - w * .05, y - s * .98), (x + w * .5, y - s * 1.12), (x + w, y - s * .9), (x + w * 1.3, y)], .95)
    l.cv([(x - s * .5, y + 3), (x - s * .22, y - s * .12), (x + s * .1, y - s * .16), (x + s * .5, y + 4)], 2.2); [l.ln([(x + u * s, y + 1), (x + (u * .55 + r.uniform(-.05, .05)) * s, y - s * r.uniform(.12, .22))], 2.6, 1, .3, .3) for u in (-.42, -.26, .18, .30, .46)]
def stump(l, x, y, s, k=1.):
    r = l.r; l.ln([(x - s * .3, y), (x - s * .14, y - s * .1), (x - s * .12, y - s * .8), (x - s * .02, y - s * .62), (x + s * .05, y - s * 1.05), (x + s * .13, y - s * .55), (x + s * .15, y - s * .1), (x + s * .34, y)], 1.9, k, .3); l.blk([(x + s * .02, y), (x + s * .04, y - s * .9), (x + s * .13, y - s * .55), (x + s * .15, y)], k); l.ln([(x - s * .1, y - s * .5), (x - s * .36, y - s * .82)], 1.6, k)
def make(S):
    s = Sheet(4, 84, 1592, 850, S, 57); s.th = 3.5; s.side = hexc(0x2a241f)
    o = outline([(24, 112), (420, 107), (690, 109), (720, 118), (800, 126), (880, 118), (910, 108), (1230, 110), (1574, 112), (1568, 420), (1573, 700), (1562, 902), (1200, 911), (800, 904), (420, 912), (26, 904), (30, 600), (24, 350)], 3.4, 8, 5, rough=.7)
    body = s.poly(o); e = s.edge(body)
    # the fire: it ran in from the rim, most from the right foot and the head of the left side
    f = np.exp(-e / 15) * .92 + .20 * np.exp(-e / 60) + .62 * (s.n(120, 1, 5, .58) - .5) + .30 * (s.n(16, 2, 3) - .5)
    for x, y, r, k in ((1606, 946, 178, .95), (1610, 520, 80, .45), (1600, 100, 140, .75), (0, 940, 100, .45), (700, 940, 60, .35), (0, 330, 84, .6), (1120, 90, 70, .5)): f += k * np.exp(-((s.X - x) ** 2 + (s.Y - y) ** 2) / r ** 2)
    for x, y, r in ((566, 806, 13), (1290, 716, 8)): f += .95 * np.exp(-((s.X - x) ** 2 + (s.Y - y) ** 2) / (r * 2.4) ** 2)
    hole = sst(1.02, .985, f); s.al = body * hole
    char = sst(.60, .74, f); brown = sst(.16, .60, f); rim = sst(.935, 1.0, f) 
    # linen: a plain weave, slubs in both ways; the cloth has shrunk and cockled where it was hot
    u = (s.X + 5 * s.n(70, 11, 2)) / 2.3; v = (s.Y + 5 * s.n(70, 12, 2)) / 2.3; ck = (np.floor(u) + np.floor(v)) % 2; fu, fv = u % 1 - .5, v % 1 - .5; sl1 = sst(.62, .85, s.n((70, 2.3), 13, 1)); sl2 = sst(.66, .88, s.n((2.3, 60), 14, 1)); weave = np.where(ck > 0, np.cos(fv * np.pi) * (.7 + .8 * sl1), np.cos(fu * np.pi) * (.7 + .8 * sl2)).astype(F32)
    h = weave * .50 * (1 - .6 * char) + 6 * s.n(260, 15, 3)
    gyf, gxf = np.gradient(blur(f.astype(F32), 14 * S)); ang = np.arctan2(gyf, gxf)
    h += 4.2 * (s.n(46, 16, 2) - .5) * (.25 + 1.6 * sst(.15, .6, f))
    for k, (an, lo) in enumerate(((.5, 1.), (-.35, .8), (1.25, .7))):      # pulls: long dry creases, each way of its own patch
        ux, uy = s.X * np.cos(an) + s.Y * np.sin(an), -s.X * np.sin(an) + s.Y * np.cos(an); q = noise_at(s, ux / 210, uy / 30, 61 + k); rd = np.clip((1 - np.abs(q - .5) * 2 - .86) / .14, 0, 1) ** 1.5; h += 2.6 * lo * rd * sst(.46, .66, s.n(210, 65 + k, 2)) + 3.5 * np.exp(-e / 14) * s.n(30, 17, 2)
    for k, (x0, k1) in enumerate(((290, 1), (560, -1), (1045, 1), (1330, -1))): d = s.X - x0 - 26 * (s.n(240, 21 + k, 2) - .5); h += k1 * 2.6 * np.exp(-np.abs(d) / 14) * (.3 + s.n((60, 160), 25 + k, 2)) + .8 * np.exp(-(d / 2) ** 2)
    d = s.Y - 560 - 12 * (s.n(240, 29, 2) - .5); h += 2.4 * np.exp(-np.abs(d) / 12) * (.4 + s.n(120, 30, 2))
    # charred cloth breaks in small plates
    ca, cb, ci, _, _ = cells(s.X + 4 * s.n(9, 31, 2), s.Y + 4 * s.n(9, 32, 2), 8., 7., 3); pl = np.clip((cb - ca) * 3.2, 0, 1); h += char * (pl * 1.5 - .8)
    # side seams, unpicked: a line of needle holes and ends of thread; the neck's band
    for x in (74, 1522): d = np.abs(s.X - x - 3 * (s.n(120, 35, 2) - .5)); h -= 1.0 * np.exp(-(d / 1.2) ** 2) * ((s.Y % 7) < 3.4); h += 1.1 * sst(9, 7.5, d)
    d = np.hypot((s.X - 800) / 1.0, (s.Y - 66) / .62) ; h += 2.0 * sst(9, 7, np.abs(d - 102))
    c0, c1 = hexc(0xd0c9bd), hexc(0xaca69c); col = mix(np.broadcast_to(c0, s.col.shape), c1, sst(.35, .72, s.n(170, 41, 4))); col = col * (.93 + .13 * weave[..., None]) * (1 + .22 * (s.n((80, 2.3), 13, 1) - .5) + .18 * (s.n((2.3, 70), 14, 1) - .5))[..., None]
    col = mix(col, hexc(0xc9c4bb), .5 * sst(.55, .8, s.n(60, 42, 3)))
    # old sweat and tallow, and the smear of a hand in ash
    for k, (x, y, r) in enumerate(((1090, 600, 80), (420, 330, 100), (690, 520, 60))): d = np.hypot(s.X - x, s.Y - y) + 40 * (s.n(50, 45 + k, 3) - .5) - r; col = mix(col, hexc(0x8a7a60), .34 * np.exp(-(d / 2.) ** 2) + .15 * (d < 0))
    s.h = h.astype(F32); s.col = col.astype(F32); l = land(s); a, tn = l.P.a * quiet(s, .60), l.t * quiet(s, .60)
    # the iron: it bites in, browns the thread on either side, and drags where it stopped
    drag = .66 + .5 * s.n(14, 51, 3); a = np.clip(a * drag, 0, 1); s.h -= a * 1.1; halo = np.clip(blur(a, 2.2 * S) * 1.5, 0, 1); s.col = mix(s.col, hexc(0x7a5230), halo * .60); s.col = mix(s.col, hexc(0x5c5048), np.clip(tn * (.45 + .3 * s.n(20, 52, 3)), 0, .7)); s.col = mix(s.col, hexc(0x1e100c), np.clip(a * 1.05, 0, 1))
    # scorch, over all of it
    s.col = mix(s.col, hexc(0x86643f), .75 * brown * (1 - char)); s.col = mix(s.col, hexc(0x3a2417), .85 * sst(.50, .66, f)); ck_ = hexc(0x17120f) * (.75 + .7 * hsh(ci * 91)[..., None] * .6); s.col = mix(s.col, ck_, char); s.col = mix(s.col, hexc(0x9a9490), char * sst(.80, .95, f) * .55 * sst(.35, .6, s.n(5, 53, 2)))
    # it is still going: no light from it, a violet edge
    lic = rim * sst(.35, .60, s.n(26, 54, 3)); s.em = (np.clip(lic, 0, 1)[..., None] * hexc(0x8a4fd8) * 1.0 + np.clip(blur(lic * s.al, 2.6 * S), 0, 1)[..., None] * hexc(0x5a2fa0) * .55).astype(F32)
    s.gl = (char * .55 * pl).astype(F32); s.f = f
    return s
FIRE = [[(1572, 700, 60, 12, -6), (1560, 748, 84, 17, -10), (1548, 800, 104, 20, -12), (1562, 812, 90, 18, -4), (1536, 846, 92, 19, -10), (1552, 868, 96, 22, -6), (1516, 880, 66, 16, -6), (1536, 893, 74, 20, 2), (1494, 896, 44, 13, -3), (1474, 902, 30, 11, 2), (1452, 906, 18, 8, 2), (1562, 900, 60, 20, -2), (1510, 903, 40, 18, 2)],
    [(1572, 250, 70, 13, -8), (1560, 268, 88, 15, -12), (1568, 290, 60, 14, -4), (1548, 276, 40, 9, -4)], [(32, 372, 74, 12, 9), (42, 394, 60, 12, 6), (28, 410, 44, 12, 4), (54, 398, 32, 8, 4)]]
def after(im, s, S):
    """black fire at the burning rim: it climbs over the cloth, violet only where it ends, and nothing near it is any lighter"""
    r = rng(12); al = np.zeros(im.shape[:2], F32); x0, y0 = int(s.x0 * S), int(s.y0 * S); al[y0:y0 + s.H, x0:x0 + s.W] = s.al[:al.shape[0] - y0, :al.shape[1] - x0]; al = np.clip(blur(cv2.dilate(al, np.ones((3, 3)), iterations=int(2.5 * S)), .8 * S) * 1.6 - .3, 0, 1)
    for fam in FIRE:
        m = np.zeros(im.shape[:2], np.uint8); licks = []
        for x, y, h, w, l_ in fam:
            x += -15 if x > 800 else 8; k = r.uniform(-.25, .25); p = spline([(x - w * .35, y + 9), (x - w * 1.0, y - h * .12), (x - w * .62 + k * w, y - h * .34), (x - w * .52 + l_ * .5, y - h * .56), (x - w * .12 + l_ * .6, y - h * .80), (x + l_ * 1.1, y - h), (x + w * .16 + l_ * .7, y - h * .78), (x + w * .34 + l_ * .3, y - h * .54), (x + w * .74 + k * w, y - h * .32), (x + w * 1.0, y - h * .10), (x + w * .35, y + 9)], 7); cv2.fillPoly(m, [np.round((p + OF) * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); licks.append(spline([(x + w * .2, y - h * .05), (x - w * .18, y - h * .26), (x + w * .12 + l_ * .4, y - h * .46), (x + l_ * .8, y - h * .70)], 7))
            if h > 70: q = spline([(x + l_ * 1.3, y - h * 1.04), (x + l_ * 1.3 - 3.5, y - h * 1.10), (x + l_ * 1.6, y - h * 1.24), (x + l_ * 1.3 + 3, y - h * 1.12)], 6, True); cv2.fillPoly(m, [np.round((q + OF) * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        m = (m * al).astype(np.uint8); t = m.astype(F32) / 255; g = np.clip(blur(t, 5 * S), 0, 1) * (1 - t); c = np.clip(blur(cv2.erode(m, np.ones((3, 3)), iterations=max(1, int(round(1.0 * S)))).astype(F32) / 255, .5 * S), 0, 1); im = im * (1 - .5 * g[..., None]) + g[..., None] * hexc(0x3c2080) * .22; im = im * (1 - t[..., None]) + t[..., None] * hexc(0x8a54dc); im = im * (1 - c[..., None]) + c[..., None] * hexc(0x0b080d); z = np.zeros_like(m); [cv2.polylines(z, [np.round((q + OF) * S * 16).astype(np.int32)], False, 255, max(1, int(1.3 * S)), cv2.LINE_AA, 4) for q in licks]; z = blur(z.astype(F32) / 255, .5 * S) * c; im = im * (1 - z[..., None] * .6) + z[..., None] * .6 * hexc(0x54358c)
    return im
