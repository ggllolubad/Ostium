"""The Black Pyre: a penitent's shift, unpicked down the sides and laid flat, pulled out of the fire; the inquisition's clerk drew on it with a hot iron"""
from lk3 import *
PAL = dict(ink=0x170c0a, fill=0xe6dfd2, red=0x980c14, redt=0x7e0a11, road=0x1d0f0b, text=0x1b0e0a, halo=0xd2cbbf, haloT=0xcfc8bc, patch=0xc9c2b6, pk=.66, hw=2.2, a1=.88, a2=.6, wax=0xe88a7a, rose=0xc9c2b6)
LIGHT = dict(amb=.42)
def noise_at(s, u, v, sd):
    """smooth noise at given places, for grain that runs its own way"""
    g = np.pad(rng(sd).random((256, 256)).astype(F32), 8, mode="wrap"); g = cv2.GaussianBlur(g, (0, 0), .8)[8:-8, 8:-8]; g = (g - g.mean()) / g.std() * .19 + .5; return cv2.remap(g, ((u + 512) % 255).astype(F32), ((v + 512) % 255).astype(F32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)
def land(s):
    l = L(s, 9); church(l, 176, 268, 104, .5, True)
    # three pyres, three states: one burning high, one cold and fallen in, one being built
    pyre(l, 440, 270, 92, .55, True, 3, 60)
    stake(l, 1144, 264, 58, 34, 4); faggots(l, 1130, 266, 78, 9, 5, .3, 1.15); heap(l, 1196, 268, 30, 14, 3); l.cv([(1120, 236), (1112, 204), (1126, 176), (1116, 150)], 1.8, .9)
    pyre(l, 1310, 266, 112, .55, True, 6, 70)
    stake(l, 1488, 266, 104, 0, 9); faggots(l, 1476, 268, 60, 5, 8, .3, .8); ladder(l, (1530, 268), (1494, 186), 12, 8); [l.form(tr([(0, 0), (.9, -.10), (.92, -.02), (.02, .08)], 1428, 268 - i * 8, 46), 1.8, .3) for i in range(3)]
    [snag(l, x, y, q) for x, y, q in ((60, 268, 46), (520, 270, 40), (1232, 268, 44), (1396, 268, 38))]
    pyre(l, 1448, 812, 96, .55, True, 11, 60); l.cv([(1300, 838), (1360, 824), (1448, 816), (1530, 824), (1562, 836)], 2.4)
    # the foot: the morning after. A felled stake, the ladder against the next, the cart that brings the wood
    stake(l, 262, 836, 62, -4, 2); stake(l, 330, 838, 40, 9, 5); stake(l, 440, 836, 66, 82, 7); ladder(l, (560, 838), (596, 770), 12, 8); stake(l, 604, 836, 78, 2, 11); faggots(l, 604, 840, 54, 7, 3); cart(l, 730, 834, 78, 1, load='wood'); worker(l, 836, 836, 46, -1, False); ruin3(l, 980, 836, 104, 24, sd=3); snag(l, 1090, 838, 58); snag(l, 1180, 838, 40); l.cv([(200, 842), (600, 846), (1000, 843), (1270, 846)], 1.8, .8)
    ruin3(l, 700, 400, 58, -24, sd=9); ruin3(l, 1060, 620, 58, 26, sd=12)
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
    for x, y, r in ((520, 800, 11), (1300, 852, 8)): f += .95 * np.exp(-((s.X - x) ** 2 + (s.Y - y) ** 2) / (r * 2.4) ** 2)
    hole = sst(1.02, .985, f); s.al = body * hole
    char = sst(.60, .74, f); brown = sst(.16, .60, f); rim = sst(.935, 1.0, f) 
    # linen: a plain weave, slubs in both ways; the cloth has shrunk and cockled where it was hot
    u = (s.X + 5 * s.n(70, 11, 2)) / 2.3; v = (s.Y + 5 * s.n(70, 12, 2)) / 2.3; ck = (np.floor(u) + np.floor(v)) % 2; fu, fv = u % 1 - .5, v % 1 - .5; sl1 = sst(.62, .85, s.n((70, 2.3), 13, 1)); sl2 = sst(.66, .88, s.n((2.3, 60), 14, 1)); weave = np.where(ck > 0, np.cos(fv * np.pi) * (.7 + .8 * sl1), np.cos(fu * np.pi) * (.7 + .8 * sl2)).astype(F32)
    h = weave * .50 * (1 - .6 * char) * (1 - .30 * fld(s)) + 6 * s.n(260, 15, 3)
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
    c0, c1 = hexc(0xd0c9bd), hexc(0xaca69c); col = mix(np.broadcast_to(c0, s.col.shape), c1, sst(.35, .72, s.n(170, 41, 4))); cf = 1 - .60 * fld(s); col = hold(s, col, .55); col = col * (1 + (.13 * weave - .07) * (.35 + .65 * cf))[..., None] * (1 + (.22 * (s.n((80, 2.3), 13, 1) - .5) + .18 * (s.n((2.3, 70), 14, 1) - .5)) * cf)[..., None]
    col = mix(col, hexc(0xc9c4bb), .5 * sst(.55, .8, s.n(60, 42, 3)))
    # old sweat and tallow, and the smear of a hand in ash
    for k, (x, y, r) in enumerate(((1090, 600, 80), (420, 330, 100), (690, 520, 60))): d = np.hypot(s.X - x, s.Y - y) + 40 * (s.n(50, 45 + k, 3) - .5) - r; col = mix(col, hexc(0x8a7a60), .34 * np.exp(-(d / 2.) ** 2) + .15 * (d < 0))
    s.h = h.astype(F32); s.col = col.astype(F32); l = land(s); a, tn = l.P.a * quiet(s, .30), l.t * quiet(s, .30)
    # the iron: it bites in, browns the thread on either side, and drags where it stopped
    drag = .66 + .5 * s.n(14, 51, 3); a = np.clip(a * drag, 0, 1); s.h -= a * 1.1; halo = np.clip(blur(a, 2.2 * S) * 1.5, 0, 1); s.col = mix(s.col, hexc(0x7a5230), halo * .60); s.col = mix(s.col, hexc(0x5c5048), np.clip(tn * (.45 + .3 * s.n(20, 52, 3)), 0, .7)); s.col = mix(s.col, hexc(0x1e100c), np.clip(a * 1.05, 0, 1))
    # scorch, over all of it
    s.col = mix(s.col, hexc(0x86643f), .75 * brown * (1 - char)); s.col = mix(s.col, hexc(0x3a2417), .85 * sst(.50, .66, f)); ck_ = hexc(0x17120f) * (.75 + .7 * hsh(ci * 91)[..., None] * .6); s.col = mix(s.col, ck_, char); s.col = mix(s.col, hexc(0x9a9490), char * sst(.80, .95, f) * .55 * sst(.35, .6, s.n(5, 53, 2)))
    # it is still going: no light from it, a violet edge
    lic = rim * sst(.35, .60, s.n(26, 54, 3)); s.em = (np.clip(lic * sst(.48, .66, s.n(60, 55, 3)), 0, 1)[..., None] * hexc(0x8a54dc) * .85 + np.clip(blur(lic * s.al, 3.4 * S), 0, 1)[..., None] * hexc(0x5a2fa0) * .50) * (sst(850, 815, s.Y) * sst(1566, 1550, s.X))[..., None].astype(F32)
    s.gl = (char * .55 * pl).astype(F32); s.f = f
    return s
def before(im, s, S):
    """the rim is still being eaten: charred thread stands out past the cloth, and low behind it a violet that lights nothing"""
    r = rng(12); f = s.f; ed = np.argwhere(np.abs(f - .995) < .012) / s.S + (s.y0, s.x0); ed = ed[(ed[:, 1] > 22) & (ed[:, 1] < 1580) & (ed[:, 0] > 106) & (ed[:, 0] < 914)]; im = np.ascontiguousarray(im.astype(F32))
    if not len(ed): return im
    P = ed[r.choice(len(ed), 520)]; g = np.zeros(im.shape[:2], F32)
    for y, x in P:
        if y < 832 and x < 1552 and r.random() < .5: cv2.circle(g, (int((x + OF[0]) * S), int((y + OF[1]) * S)), int(r.uniform(3, 9) * S), float(r.uniform(.3, 1)), -1)
    g = blur(g, 5 * S) * (.35 + .9 * noise(im.shape[1], im.shape[0], 60 * S, 91, 3)); im += np.clip(g, 0, 1)[..., None] * hexc(0x6a3cc0) * .42
    for y, x in P:
        d = A(x - 800, (y - 510) * 1.7); a = np.arctan2(d[1], d[0]) + r.normal(0, .55); L_ = r.uniform(4, 17); q = A(x, y); e = q + L_ * A(np.cos(a), np.sin(a)); m = (q + e) / 2 + r.normal(0, L_ * .16, 2); cv2.polylines(im, [np.round((spline([q - (e - q) * .4, m, e], 5) + OF) * S * 16).astype(np.int32)], False, (hexc((0x14100f, 0x241c18, 0x3a302a)[r.integers(3)])).tolist(), max(1, int(r.uniform(.8, 1.9) * S)), cv2.LINE_AA, 4)
    return im
