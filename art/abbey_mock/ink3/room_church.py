"""The Church inside, where a world is chosen. We have come in by the west doors behind us. Pale ashlar to the roof; the
clustered piers of the nave stand either side of us; the east end is bare for the doors. Six below, three either side of the
sealed door, and nine along the gallery: each world has grown its own door through our wall, in its own stone. Over them the
great window of five lights, hung either side with wool; the iron corona burns before it. The sealed door is black oak,
chained, frost coming out of its seams, the Abbot kneeling with his ear to it. The crypt's arch in the right wall, its stair
lit from below; a knight's tomb and the gallery stair on the left. Moonlight comes in coloured through the right-hand glass.
Doorways are left open (transparent) in the picture: each world's moving vista stands behind (scripts/run_ui.gd)."""
import sys, json
from base import *
import base, shrine

NAME = 'church'
RX, RZ, RH, RR = 5.6, 14.0, 11.0, 17.5
GY, GZ = 3.4, 13.05
W_, H_ = 0.78, 2.45
LOWER = [('pyre', -4.3), ('pits', -3.12), ('drowned', -1.94), ('rime', 1.94), ('foundry', 3.12), ('baths', 4.3)]
UPPER = [('spire', -4.48), ('garden', -3.36), ('mire', -2.24), ('sky', -1.12), ('barrow', 0), ('silence', 1.12), ('coast', 2.24), ('hive', 3.36), ('fleet', 4.48)]
SHAPE = dict(drowned='round', rime='pointed', foundry='rect', baths='round', pits='pointed', pyre='pointed', spire='pointed', fleet='rect', barrow='round', silence='round', coast='pointed', hive='pointed', sky='round', mire='round', garden='pointed')
GLOW = dict(drowned='#7ab8c0', rime='#9ac8f0', foundry='#ff8a3a', baths='#f0d8b0', pits='#e8c040', pyre='#a070ff', spire='#f0e0a0', fleet='#c8e0f0', barrow='#a8b890', silence='#f0f4ff', coast='#a8b8c8', hive='#e8c050', sky='#b8a0ff', mire='#9ad050', garden='#d0a0d8')
STONE = dict(drowned=('#5e7670', '#3e5450'), rime=('#9aaab8', '#7488a0'), foundry=('#4e4844', '#5e3626'), baths=('#c6bcaa', '#a89c8a'), pits=('#8a7636', '#5e4e26'), pyre=('#2e282e', '#1c181e'), spire=('#cabc96', '#a8946a'), fleet=('#6a5238', '#4e4030'),
             barrow=('#6a5e4a', '#4c4a3a'), silence=('#d2d4da', '#b4b8c4'), coast=('#6e7a84', '#505a64'), hive=('#b08a34', '#7a5a20'), sky=('#c2bccc', '#948ca6'), mire=('#4e5a3c', '#3a4430'), garden=('#66705a', '#4c563e'))
ASH = (('#76767a', '#62646c'), '#3c3b42')      # our ashlar by night: the lights give it its colour, not the stone
BEDS = ((0.22, '#6a6260', '#58524f'), (0.16, '#80807e', '#6a6a6c'), (0.12, '#50545c', '#44464e'))
CZ, CHW, CAH = 11.45, 0.68, 2.55      # the crypt's arch


def laid(S, st, bd, f, sd):
    """the stones of a wall put up in beds of several quarries, the odd one in its own; pen lines light, so the wall is a wall and not a net"""
    r = rng(sd + 40)
    pa = np.unique(st.P)
    pick = np.zeros(int(pa.max()) + 1, int)
    u = r.random(len(pa))
    for i, (q, _, _) in enumerate(BEDS):
        pick[pa[(u >= 0) & (u < q)]] = i + 1
        u = np.where((u >= 0) & (u < q), -1, u - q)
    for i, (c1, c2) in enumerate([ASH[0]] + [b[1:] for b in BEDS]):
        k = pick[st.P] == i
        if k.any():
            S.add(shell.on(Mesh(st.V.copy(), st.F[k], st.T.copy(), st.P[k], crease=st.crease), *f), 'stone', c1, c2, (0.3, 0.5, 0.9), ink=0.62)
    S.add(shell.on(bd, *f), 'mortar', ASH[1], ink=0.4)


def limewash(S, W, box_, seed, keep, holes=(), sc=1.0, c=('#8c8474', '#5e564c')):
    """what is left of the wall's plaster: sheets with torn edges over the stones, their red masonry lines rubbed; keep(x, y) > 0 where it holds"""
    import shapely.geometry as sg, shapely.ops as so
    x0, y0, x1, y1 = box_
    k = 0.03
    gx, gy = np.meshgrid(np.arange(x0 - .2, x1 + .2, k), np.arange(y0 - .2, y1 + .2, k))
    q = np.stack([gx * sc, gy * sc, 0 * gx + seed], -1)
    f = keep(gx, gy) + 0.62 * geo.fbm(q * 1.1, seed, 3) + 0.30 * geo.fbm(q * 4.3, seed + 1, 3) + 0.08 * geo.fbm(q * 15, seed + 2, 2)
    e = np.minimum(np.minimum(gx - x0, x1 - gx), np.minimum(gy - y0, y1 - gy))
    f = np.where(e < 0, -1, f)
    cs, hi = cv2.findContours((cv2.resize(f.astype(np.float32), None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC) > 0).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    P = []
    for i, c_ in enumerate(cs):
        if hi[0][i][3] < 0 and len(c_) > 40:
            r = lambda c_: c_[::3, 0] * (k / 2) + (x0 - .2, y0 - .2)
            g = sg.Polygon(r(c_)).buffer(0)
            j = hi[0][i][2]
            while j >= 0:
                if len(cs[j]) > 24:
                    g = g.difference(sg.Polygon(r(cs[j])).buffer(0))
                j = hi[0][j][0]
            P.append(g)
    g = so.unary_union(P)
    for h in holes:
        g = g.difference(sg.Polygon(h).buffer(0.0))
    # a few lines ruled on it in red ochre long ago, as if it were finer stone, gone in patches
    out = []
    for p in getattr(g, 'geoms', [g]):
        for x in np.arange(x0, x1, 1.3):          # in strips, so a wide sheet with many holes is cut cleanly
            z = p.intersection(sg.box(x, y0, x + 1.3, y1))
            for t in getattr(z, 'geoms', [z]):
                if t.geom_type == 'Polygon' and t.area > 0.004:
                    m = plate(A(t.exterior.coords)[:-1], 0.016, 0.0, [A(i_.coords)[:-1] for i_ in t.interiors])
                    m.P[:] = 900000 + seed
                    out.append(m)
    S.add(W(add(out).scale(1, 1, -1).move(0, 0, 0.019)), 'plaster', c[0], c[1], (0.12, 0), ink=0.75)
    return g


def paint(S, W, g, polys, c, seed, z=0.025):
    """colour laid on the plaster g: shapes, worn through where the wall sweats"""
    import shapely.geometry as sg, shapely.ops as so
    r = rng(seed)
    q = so.unary_union([p if hasattr(p, 'area') else sg.Polygon(p).buffer(0) for p in polys]).intersection(g.buffer(-0.02))
    b = q.bounds
    if not b:
        return
    n = int((b[2] - b[0]) * (b[3] - b[1]) * 26)
    X = np.stack([b[0] + r.random(n) * (b[2] - b[0]), b[1] + r.random(n) * (b[3] - b[1])], 1)
    w = geo.fbm(np.c_[X * 1.6, 0 * X[:, 0] + seed], seed, 3)
    q = q.difference(so.unary_union([sg.Point(x).buffer(0.02 + 0.13 * max(0, a_ + .25) * r.random(), 3) for x, a_ in zip(X, w)]))
    ms = [plate(A(t.exterior.coords)[:-1], 0.001, 0, [A(i_.coords)[:-1] for i_ in t.interiors]) for t in getattr(q, 'geoms', [q]) if t.geom_type == 'Polygon' and t.area > 0.0006]
    if ms:
        S.add(W(add(ms).scale(1, 1, -1).move(0, 0, z)), 'plaster', c, None, (-1, 0), ink=0.0, shadow=False)


def words(t, h, x, y, w=None):
    """a line of writing as shapes, h high, centred on x, spread to w"""
    import shapely.geometry as sg, shapely.affinity as af
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(os.path.join(base.HERE, '../../../assets/fonts/IMFeENsc28P.ttf'), 200)
    L = int(f.getlength(t)) + 40
    im = Image.new('L', (L, 320), 0)
    ImageDraw.Draw(im).text((20, 40), t, font=f, fill=255)
    a = np.asarray(im)
    ys = np.nonzero(a.max(1) > 128)[0]
    k = h / (ys.max() - ys.min())
    cs, hi = cv2.findContours((a > 128).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    kx = w / L if w else k
    q = lambda c: np.stack([(c[::2, 0, 0] - L / 2) * kx + x, (ys.max() - c[::2, 0, 1]) * k + y], 1)
    for i, c in enumerate(cs):
        if hi[0][i][3] < 0 and len(c) > 12:
            g, j = sg.Polygon(q(c)).buffer(0), hi[0][i][2]
            while j >= 0:
                if len(cs[j]) > 8:
                    g = g.difference(sg.Polygon(q(cs[j])).buffer(0))
                j = hi[0][j][0]
            out.append(g)
    return out


def old_paint(S, eastw, holes):
    """the painted walls, most of it fallen: between the gallery doors and the great window, and along the side walls"""
    W = onwall('back', RX, RZ)
    big = lambda o, d: (o - o.mean(0)) * (1 + d) + o.mean(0)
    ho = [big(h, 0.10) for h in holes] + [big(eastw, 0.10)]
    g = limewash(S, W, (-RX, GY + .5, RX, 11.0), 3, lambda x, y: 0.16 - 0.42 * np.exp(-((np.abs(x) - 1.9) / 1.2) ** 2) - 0.30 * np.exp(-((y - 4.4) / 0.9) ** 2) + 0.18 * (np.abs(x) > 4.2), ho)
    a = np.linspace(0, 6.2832, 49)[:-1]
    red, och = '#74352a', '#8a6a34'
    for s in (-1, 1):       # consecration crosses in their rings
        cx, cy = s * 4.95, 7.25
        ring = lambda r0, r1: [np.concatenate([np.stack([cx + np.cos(a[i:i + 13]) * r1, cy + np.sin(a[i:i + 13]) * r1], 1), np.stack([cx + np.cos(a[i:i + 13][::-1]) * r0, cy + np.sin(a[i:i + 13][::-1]) * r0], 1)]) for i in range(0, 48, 12)]
        paint(S, W, g, ring(0.40, 0.45), red, 5 + s)
        arm = [(0.03, 0.03), (0.13, 0.34), (-0.13, 0.34), (-0.03, 0.03)]
        paint(S, W, g, [[(cx + x * np.cos(t) - y * np.sin(t), cy + x * np.sin(t) + y * np.cos(t)) for x, y in arm] for t in np.arange(4) * np.pi / 2], red, 8 + s)
    # a band of words nobody can read now, over the doors
    paint(S, W, g, [[(-RX, y), (RX, y), (RX, y + .035), (-RX, y + .035)] for y in (6.20, 6.50)], red, 12)
    paint(S, W, g, words('VIGILATE  QVIA  NESCITIS  DIEM  NEQVE  HORAM', 0.215, 0, 6.285, 10.6), '#4e2620', 14)
    for side, sd in (('left', 21), ('right', 22)):
        Ws = onwall(side, RX, RZ)
        hs = [big(shell.arch(1.15, 5.2, 'pointed', 18, z, 3.4), 0.10) for z in (5.3, 8.8, 12.25)]
        if side == 'right':
            hs.append(big(shell.arch(2 * CHW, CAH, 'round', 14, CZ, 0), 0.4))
        gs = limewash(S, Ws, (3.0, 1.7, RZ, 9.6), sd, lambda x, y: 0.02 - 0.35 * np.exp(-((y - 1.9) / 0.9) ** 2) + 0.15 * (y > 5), hs)
        paint(S, Ws, gs, [[(2, y), (RZ, y), (RZ, y + .05), (2, y + .05)] for y in (3.05, 6.9)], red, sd)


def face_place(z=RZ):
    return (0, 0, z), (1, 0, 0), (0, 1, 0), (0, 0, -1)


def build():
    S = Scene(dict(cx=-0.05, cz=2.5, HZ=600, E=1.65, FL=780, th=0.045 * np.sin(0.6)), 1111)
    R = rng(3)
    S.vig, S.expo = 0.72, 1.25
    S.focus = (0.0, -0.02)
    S.amb = (0.0045, 0.006, 0.013)
    S.stains = [(0, 0, 9, 1.2, 0.18, '#1e1a16'), (-5.6, 0, 6, 2.0, 0.5, '#22221c'), (5.6, 0, 6.5, 2.0, 0.5, '#22221c'), (0, 12.5, 14, 2.5, 0.3, '#1c1814'), (-5.6, 3.3, 5.3, 1.6, 0.35, '#26241e'), (5.6, 3.2, 8.8, 1.4, 0.35, '#26241e'), (-5.6, 3.2, 8.8, 1.4, 0.35, '#26241e'), (-3.75, 0.7, 3.1, 1.15, 0.5, '#2a3022'), (3.75, 0.6, 3.1, 1.05, 0.5, '#2a3022'), (-3.9, 3.0, 3.2, 0.8, 0.35, '#2e3226'), (3.6, 2.6, 3.1, 0.7, 0.35, '#2e3226'), (3.75, 0.5, 6.7, 1.0, 0.45, '#262a20'), (-3.75, 0.5, 6.7, 1.0, 0.45, '#262a20')]
    opens = {}
    holes = []
    for row, y in ((LOWER, 0.0), (UPPER, GY)):
        for w, x in row:
            o = shell.arch(W_, H_, SHAPE[w], 14, x, y)
            opens[w] = o
            holes.append(o - (0, 0.05) * (o[:, 1:] < y + 0.01))
    sealed = shell.arch(1.6, 2.95, 'pointed', 18, 0, 0)
    eastw = shell.arch(3.5, 6.2, 'pointed', 26, 0, 6.6)
    f0 = ((-RX, 0, RZ), (1, 0, 0), (0, 1, 0), (0, 0, -1))
    gable = [(0, RH), (2 * RX, RH), (RX, RR)]
    P = lambda h: [A(q) + (RX, 0) for q in h]
    st, bd = shell.masonry(2 * RX, 13.6, 'ashlar', 803, holes=P(holes + [sealed - (0, 0.05) * (sealed[:, 1:] < .01), eastw]))
    laid(S, st, bd, f0, 5)
    LW, RW = (5.3, 8.8, 12.25), (5.3, 8.8, 12.25)
    for side, zs, sd in (('left', LW, 801), ('right', RW, 802)):
        hs = [shell.arch(1.15, 5.2, 'pointed', 18, z - Z0, 3.4) for z in zs]
        if side == 'right':
            hs.append(shell.arch(2 * CHW, CAH, 'round', 14, CZ - Z0, -0.05))
        o_, ux_, n_, L_ = FRAME[side](RX, RZ)
        st, bd = shell.masonry(L_, RH, 'ashlar', sd, holes=hs)
        laid(S, st, bd, (o_, ux_, (0, 1, 0), n_), sd)
        W = onwall(side, RX, RZ)
        for k, z in enumerate(zs):
            window(S, W, z, 3.4, 1.15, 5.2, k, 0.62 if side == 'right' else 0.26)
    S.add(box(-RX - 1, RX + 1, -0.3, 19, -1.4, -0.6), 'plain', '#2a2622')
    S.add(box(-RX - 1, RX + 1, 13.6, 19, RZ, RZ + 0.6), 'plain', '#3a362e')
    S.add(box(-RX - 1.2, RX + 3.6, -0.3, 19, RZ + 0.60, RZ + 0.8), 'plain', '#141210', see=False)
    old_paint(S, eastw, holes[6:])
    floor_(S, R)
    piers(S, R)
    roof(S, R)
    east_window(S, eastw)
    gallery(S, R)
    for w, x in LOWER:
        door(S, R, w, x, 0.0, opens[w])
    for w, x in UPPER:
        door(S, R, w, x, GY, opens[w])
    sealed_door(S, R, sealed)
    crypt(S, R)
    tomb(S, R)
    candles(S, R)
    shrine.shrine(S, getattr(S, 'up', 0.0), getattr(S, 'lit', False))      # the low stone table where the slain rulers' things lie (shrine.py)
    corona(S, (0, 6.85, 9.7), 1.25)
    hangings(S, R)
    # ---- light: the corona, the candles, what comes through the doors, the moon through coloured glass
    # one light matters: the candles kept burning before the sealed door. The gallery throws its shadow up the wall; over it each
    # door has only its own world to light it. The corona is burnt down to a few ends; the nave behind us is dark.
    for x in (-1.10, 1.02):
        S.lamp((x, 1.45, RZ - 1.72), '#ffb060', 3.1, 0.13, 8, 0.36)
    S.lamp((-1.15, 0.55, RZ - 1.75), '#ffb060', 0.8, 0.05, 5, 0.75)        # the lights the Abbot has set down beside him
    S.lamp((0, 6.6, 9.7), '#ffb060', 0.62, 0.7, 6, 0.16)
    S.lamp((0, 3.4, 1.0), '#7f94c8', 0.022, 0.6, 4)
    S.lamp((-.5, 2.3, 4.7), '#ffc890', .80, .12, 6, .30)      # on the stone table: the corona's ends, and what comes from the west door behind us
    shrine.ways_worn(S)
    for x, y, c, k in ((-0.9, 8.4, '#4a70ff', 0.42), (0.9, 8.4, '#ff5a48', 0.26), (0, 10.8, '#5a80ff', 0.55)):
        S.lamp((x, y, RZ - 0.55), c, k, 0.4, 4, 0.30)
    S.moon((-0.80, -0.45, -0.05), k=6.0, ang=0.014, n=8, haze=0.007, box=(-RX, RX, RZ), tint=RX)
    S.figure(os.path.join(base.HERE, '../../../assets/art/rigs_li/ky_abbot_room/full.webp'), (-0.55, 0, RZ - 1.05), light=(1.2, 0.95, 0.72))
    keeper_shadow(S, (-0.62, 0, RZ - 1.05), 1.1, 0.24)
    S.finish = lambda c: deepen(Scene.finish(S, c))
    return S


def deepen(c):
    """the print: what the candles hardly reach sinks into real dark instead of standing in a brown half-light"""
    for a in range(0, len(c), 300):
        q = c[a:a + 300]
        l = q @ np.float32([0.35, 0.5, 0.15])
        t = np.clip((l - 0.05) / 0.36, 0, 1)
        q *= (0.40 + 0.66 * t * t * (3 - 2 * t))[..., None]
        g = q @ np.float32([0.35, 0.5, 0.15])
        k = (0.35 * (1 - t))[..., None]       # and what is left of it there is cold
        q += (g[..., None] * np.float32([0.84, 0.98, 1.36]) - q) * k
        np.clip(q, 0, 1, out=q)
    return c


def floor_(S, R):
    """worn paving with grave slabs let into it down the middle: a founder's cross, an abbess's crozier, both rubbed faint"""
    slabs = [(-0.62, 7.35, 0.95, 2.05), (0.72, 8.7, 0.95, 2.0), (-0.75, 10.5, 0.9, 1.7)]
    hol = [[(x - w / 2 + RX, z - 0.2), (x + w / 2 + RX, z - 0.2), (x + w / 2 + RX, z + l - 0.2), (x - w / 2 + RX, z + l - 0.2)] for x, z, w, l in slabs]
    f = lambda m: m.place((-RX, 0, 0.2), (1, 0, 0), (0, 0, 1), (0, 1, 0))
    dish = lambda x, y: -0.022 * np.exp(-((x - RX) / 0.75) ** 2)
    st, bd = shell.masonry(2 * RX, RZ - 0.2, 'flags', 71, holes=hol, dish=dish)
    S.add(f(st), 'stone', '#5c5c60', '#484a52', (0, 0.4, 0.75))
    S.add(box(-RX - 1, RX + 1, -0.3, -0.03, -1.4, RZ), 'mortar', '#262320', ink=0.4)
    for k, (x, z, w, l) in enumerate(slabs):
        m = box(x - w / 2 + 0.012, x + w / 2 - 0.012, -0.12, -0.006, z + 0.012, z + l - 0.012, 0.010, (8, 1, 14), 0.003, k + 4)
        S.add(m, 'stone', ('#5c5e62', '#6a6050', '#55585a')[k], '#4a4a4c', (0, 0.3, 0.2))
        G = []
        t = lambda P: tube([(x + a, -0.0035, z + b) for a, b in P], 0.0055, 5)
        G.append(t([(-w * .42, 0.07), (w * .42, 0.07), (w * .42, l - 0.07), (-w * .42, l - 0.07), (-w * .42, 0.07)]))
        G.append(t([(-w * .37, 0.12), (w * .37, 0.12), (w * .37, l - 0.12), (-w * .37, l - 0.12), (-w * .37, 0.12)]))
        if k != 1:
            G += [t([(0, 0.25), (0, l - 0.3)]), t([(-w * .24, l - 0.62), (w * .24, l - 0.62)])] + [t([(np.cos(a) * .09 + dx, l + dy + np.sin(a) * .09) for a in np.linspace(0, 6.28, 13)]) for dx, dy in ((0, -0.24), (-w * .27, -0.62), (w * .27, -0.62))]
        else:
            G += [t([(0, 0.22), (0, l - 0.55)] + [(np.sin(a) * .13 * (1 - a / 9), l - 0.42 - np.cos(a) * .13 * (1 - a / 9)) for a in np.linspace(0, 6.2, 16)])]
        S.add(add(G), 'plain', '#2a2826', ink=0.35)
    # candle ends and wax by the doors, straw blown in
    rr = rng(8)
    S.add(add([tube([(x := (rr.random() - .5) * 8, 0.012, z := 5.5 + rr.random() * 7.5), (x + (rr.random() - .5) * .3, 0.014, z + (rr.random() - .5) * .3)], 0.003, 4) for _ in range(70)]), 'straw', '#8a7848', ink=0.4)


def window(S, W, z, y, w, h, k, br):
    """a side window: two lights and a roundel in its head, cut stone, leaded glass with a saint standing in each light"""
    o = shell.arch(w, h, 'pointed', 18, z, y)
    S.add(W(shell.dressing(o, 0.17, 7 + k, 0.03, 0.12, 0.42)), 'stone', '#827e7a', '#6e6b69', (0.35, 0.3, 0.4))
    d = -0.30
    T = []
    # mullion, the two heads, the roundel
    T.append(box(z - 0.045, z + 0.045, y, y + h * 0.70, d - 0.07, d + 0.07, 0.02, (1, 10, 1), long='y'))
    hd = lambda c: shell.arch(w / 2 - 0.02, h * 0.30 + 0.55, 'pointed', 14, c, y + h * 0.70 - 0.55)[2:-1]
    for c in (z - w / 4, z + w / 4):
        T.append(tube(np.c_[hd(c), np.full(len(hd(c)), d)], 0.042, 7))
    T.append(tube([(z + np.cos(a) * 0.20, y + h * 0.86 + np.sin(a) * 0.20, d) for a in np.linspace(0, 6.2832, 25)[:-1]], 0.036, 7, closed=True))
    S.add(W(add(T)), 'stone', '#868280', '#6e6b69', (0, 0.3, 0.2))
    S.add(W(plate(shell.arch(w + 0.06, h + 0.04, 'pointed', 18, z, y), 0.01).move(0, 0, d - 0.03)), 'stained', '#ffffff', p=(0.95 * br, 11.0, 0.22), shadow=False, ink=0.55)
    for c, rb, sd in ((z - w / 4, k, 1), (z + w / 4, k + 2, 2)):
        saint(S, W, c, y + h * 0.24, 0.40, 1.9, d - 0.02, rb, br)
    B = [tube([(z - w / 2, y + q, d + 0.0), (z + w / 2, y + q, d + 0.0)], 0.010, 5) for q in np.arange(0.55, h * 0.8, 0.62)]
    pr.iron(S, W(add(B)), 0.1, ink=0.5)


ROBES = [('#1d5a36', '#a8823a'), ('#8a1c18', '#a89e88'), ('#a87a24', '#5e1616'), ('#48246a', '#a8823a'), ('#a49c88', '#1c4a72')]


def saint(S, W, x, y, w, h, z, k, br, ground=True):
    """a figure in glass: robe, mantle, hands, face, halo; each a leaded piece with the light behind it"""
    rb, mn = ROBES[k % 5]
    G = lambda pts, c, dz=0.0, s=1.0: S.add(W(plate(A(pts, float) * (w / 0.4, h / 1.9) + (x, y), 0.004).move(0, 0, z + dz)), 'glass', c, p=(1.5 * br * s,), shadow=False, ink=0.75, shine=0.1)
    c8 = lambda cx, cy, r, n=14, ry=None: np.stack([cx + np.cos(np.arange(n) / n * 6.2832) * r, cy + np.sin(np.arange(n) / n * 6.2832) * (ry or r)], 1)
    if ground:
        G([(-0.17, -0.1), (0.17, -0.1), (0.17, 1.72), (0.09, 1.86), (0, 1.92), (-0.09, 1.86), (-0.17, 1.72)], ('#7a1a16', '#1c4a86')[k % 2], 0.0, 0.8)
        G([(-0.17, -0.1), (0.17, -0.1), (0.17, 0.0), (-0.17, 0.0)], '#b08a34', 0.004)
    G([(-0.125, 0.02), (-0.04, 0.0), (0.05, 0.0), (0.13, 0.03), (0.115, 0.6), (0.10, 1.10), (0.06, 1.27), (-0.06, 1.27), (-0.10, 1.10), (-0.12, 0.6)], rb, 0.006)
    G([(-0.03, 0.02), (0.05, 0.02), (0.045, 0.7), (0.02, 1.12), (-0.02, 1.12), (-0.035, 0.7)], '#a89c80', 0.010, 0.8)
    G([(-0.13, 0.25), (-0.06, 0.12), (-0.035, 0.7), (-0.03, 1.24), (-0.075, 1.25), (-0.125, 1.05)], mn, 0.012)
    G(c8(0, 1.42, 0.115), '#b88e34', 0.008)
    G(c8(0, 1.40, 0.055, 12, 0.075), '#c49a72', 0.014, 0.85)
    if k % 2:
        G([(0.04, 0.80), (0.135, 1.05), (0.12, 1.12), (0.02, 0.90)], '#c8a880', 0.016, 0.8)
        G([(0.118, 0.35), (0.140, 0.35), (0.140, 1.52), (0.118, 1.52)], '#b88e34', 0.018)
    else:
        G([(-0.05, 0.78), (0.05, 0.78), (0.055, 0.98), (-0.055, 0.98)], '#a02018', 0.018)
        G([(-0.07, 0.76), (-0.03, 0.74), (-0.02, 0.84), (-0.06, 0.88)], '#c8a880', 0.020, 0.8)
    linework(S, W, x, y, w, h, z + 0.026, k)


def linework(S, W, x, y, w, h, z, k):
    """the glass painter's brush over a saint: brow, eyes, nose, mouth, beard or veil; the folds of the gown; the hands"""
    f = lambda P: [(x + a * w / 0.4, y + b * h / 1.9, z) for a, b in P]
    L = lambda P, r=0.0040: tube(f(P), r * w / 0.4, 4, smooth=3)
    q, d = [], (0.006, -0.004, 0.003)[k % 3]
    for s in (-1, 1):
        q += [L([(s * 0.012 + d, 1.424), (s * 0.026 + d, 1.430), (s * 0.042 + d, 1.420)], 0.0036), L([(s * 0.014 + d, 1.406), (s * 0.026 + d, 1.411), (s * 0.038 + d, 1.404)], 0.0042)]
        q.append(L([(s * 0.050, 1.45), (s * 0.058, 1.40), (s * (0.052 if k % 2 else 0.066), 1.31), (s * 0.050, 1.27)], 0.0085 if k % 2 else 0.006))   # hair, or the edge of a hood
    q += [L([(d + 0.003, 1.420), (d + 0.008, 1.385), (d - 0.003, 1.380)], 0.0034), L([(d - 0.013, 1.355), (d, 1.360), (d + 0.013, 1.355)], 0.0036), L([(-0.045, 1.452), (0, 1.474), (0.045, 1.452)], 0.008)]
    if k % 2:                       # a beard
        q += [L([(d + a, 1.352), (d + a * 0.7, 1.325), (d + a * 0.3, 1.302)], 0.0042) for a in (-0.026, -0.014, 0, 0.014, 0.026)]
    r = rng(k * 7 + int(x * 10) + 50)
    for a in (-0.098, -0.072, 0.062, 0.078, 0.098):      # folds falling from the shoulder, breaking at the foot
        b = a + 0.012 * r.normal()
        q.append(L([(a * 0.62, 1.20 - 0.1 * r.random()), (a * 0.85, 0.85), (b, 0.45), (b * 1.12 + 0.008, 0.06)], 0.0048))
        q.append(L([(b, 0.30 + 0.2 * r.random()), (b + 0.016, 0.14), (b + 0.026, 0.05)], 0.0034))
    q += [L([(-0.022, 1.06 - 0.21 * j), (0.0, 1.03 - 0.21 * j), (0.024, 1.06 - 0.21 * j)], 0.0036) for j in range(5)]
    q += [L([(-0.052, 0.84 + 0.03 * j), (-0.030, 0.845 + 0.03 * j), (-0.018, 0.835 + 0.03 * j)], 0.0026) for j in range(2)]
    q.append(L([(np.cos(a) * 0.098, 1.42 + np.sin(a) * 0.098) for a in np.linspace(-0.6, 3.74, 15)], 0.0034))
    S.add(W(add(q)), 'plain', '#0c0807', ink=0, shadow=False)


def east_window(S, o):
    W = onwall('back', RX, RZ)
    S.add(W(shell.dressing(o, 0.24, 17, 0.05, 0.16, 0.5)), 'stone', '#88847f', '#74716f', (0.35, 0.3, 0.4))
    d = -0.34
    w, y0, VS = 3.5, 6.6, 10.3
    lw = w / 5
    T = []
    for k in range(1, 5):
        x = -w / 2 + lw * k
        T.append(box(x - 0.05, x + 0.05, y0, VS + 0.1, d - 0.09, d + 0.09, 0.025, (1, 12, 1), long='y'))
    for k in range(5):
        a = shell.arch(lw, 0.95, 'pointed', 14, -w / 2 + lw * (k + 0.5), VS - 0.42)[2:-1]
        T.append(tube(np.c_[a, np.full(len(a), d)], 0.048, 7))
        c = -w / 2 + lw * (k + .5)       # cusps in each head
        for s in (-1, 1):
            T.append(tube([(c + s * lw * 0.46, VS - 0.05, d), (c + s * lw * 0.22, VS + 0.02, d), (c + s * lw * 0.30, VS + 0.22, d)], [0.03, 0.022, 0.02], 6, smooth=4))
    ring = lambda x, y, r, t: tube([(x + np.cos(a) * r, y + np.sin(a) * r, d) for a in np.linspace(0, 6.2832, 41)[:-1]], t, 7, closed=True)
    T += [ring(0, 11.62, 0.66, 0.055), ring(-1.02, 11.02, 0.31, 0.045), ring(1.02, 11.02, 0.31, 0.045), ring(-0.42, 10.82, 0.17, 0.035), ring(0.42, 10.82, 0.17, 0.035)]
    for k in range(6):
        a = k / 6 * 6.2832 + np.pi / 2
        T.append(tube([(np.cos(a + t) * 0.0 + np.cos(a) * 0.40 + np.cos(a + t) * 0.21, 11.62 + np.sin(a) * 0.40 + np.sin(a + t) * 0.21, d) for t in np.linspace(-1.75, 1.75, 11)], 0.030, 6))
    S.add(W(add(T)), 'stone', '#8b8884', '#74716f', (0, 0.3, 0.2))
    g = shell.arch(w + 0.06, 6.24, 'pointed', 26, 0, y0)
    S.add(W(plate(g, 0.01).move(0, 0, d - 0.04)), 'stained', '#ffffff', p=(0.36, 9.0, 0.16), shadow=False, ink=0.55)
    for k in range(5):
        x = -w / 2 + lw * (k + .5)
        saint(S, W, x, y0 + 0.62, 0.50, 2.35, d - 0.03, (1, 0, 2, 0, 1)[k] if k != 2 else 4, 0.50)
        # over each a canopy of gold glass, below each a donor's shield
        G = lambda pts, c, dz=0.0: S.add(W(plate(A(pts, float) + (x, 0), 0.004).move(0, 0, d - 0.03 + dz)), 'glass', c, p=(0.75,), shadow=False, ink=0.75, shine=0.1)
        G([(-0.24, y0 + 2.92), (0.24, y0 + 2.92), (0.24, y0 + 3.08), (0.12, y0 + 3.14), (0, y0 + 3.46), (-0.12, y0 + 3.14), (-0.24, y0 + 3.08)], '#b08a34')
        G(np.concatenate([shell.arch(0.15, 0.30, 'pointed', 10, q_, y0 + 2.80) for q_ in (0.13,)]), '#1c2a5a', 0.006)
        G(shell.arch(0.15, 0.30, 'pointed', 10, -0.13, y0 + 2.80), '#1c2a5a', 0.006)
        S.add(W(add([tube([(x + a_, y0 + 3.15, d - 0.012), (x + a_ * .35, y0 + 3.30, d - 0.012), (x, y0 + 3.44, d - 0.012)], 0.0055, 4) for a_ in (-0.09, 0.09)] + [tube([(x - 0.23, y0 + b_, d - 0.012), (x + 0.23, y0 + b_, d - 0.012)], 0.004, 4) for b_ in (2.95, 3.07)] + [ball(0.018, n=7).move(x + a_, y0 + b_, d - 0.012) for a_, b_ in ((-0.075, 3.23), (0.075, 3.23), (-0.04, 3.34), (0.04, 3.34), (0, 3.17))])), 'plain', '#0c0807', ink=0, shadow=False)
        G([(-0.17, y0 + 0.14), (0.17, y0 + 0.14), (0.17, y0 + 0.40), (-0.17, y0 + 0.40)], '#b08a34')
        G([(-0.09, y0 + 0.37), (0.09, y0 + 0.37), (0.09, y0 + 0.26), (0, y0 + 0.16), (-0.09, y0 + 0.26)], ('#b8221a', '#1c4a86')[k % 2], 0.006)
    # stones have come through it since: quarries gone, the night in the holes, a bent lead or two
    rr = rng(61)
    H = []
    for x, y, r in ((-1.52, 7.55, .13), (-1.40, 7.30, .09), (1.38, 9.35, .15), (1.52, 9.12, .08), (0.36, 9.95, .10), (-0.62, 10.55, .11), (1.30, 7.02, .10), (-1.22, 9.92, .07)):
        a = np.sort(rr.random(8)) * 6.2832
        H.append(plate(np.stack([x + np.cos(a) * r * (0.6 + .6 * rr.random(8)), y + np.sin(a) * r * 1.2 * (0.6 + .6 * rr.random(8))], 1), 0.003))
    S.add(W(add(H).move(0, 0, d - 0.012)), 'plain', '#04050a', ink=0.8, shadow=False)
    # the great roundel: a hand coming down out of cloud over a door
    G = lambda pts, c, dz=0.0, s=0.75: S.add(W(plate(A(pts, float), 0.004).move(0, 0, d - 0.03 + dz)), 'glass', c, p=(s,), shadow=False, ink=0.75, shine=0.1)
    c8 = lambda x, y, r, n=22: np.stack([x + np.cos(np.arange(n) / n * 6.2832) * r, y + np.sin(np.arange(n) / n * 6.2832) * r], 1)
    G(c8(0, 11.62, 0.36), '#b88e34')
    G(c8(0, 11.62, 0.31), '#8a1a16', 0.005)
    G(shell.arch(0.26, 0.38, 'round', 10, 0, 11.36), '#e8e0c8', 0.010)
    G(shell.arch(0.17, 0.30, 'round', 10, 0, 11.36), '#16203c', 0.014)
    for s in (-1, 1):
        G(c8(s * 1.02, 11.02, 0.17, 16), '#b88e34')
        G(c8(s * 1.02, 11.02, 0.12, 16), '#1c4a86', 0.005)
    B = [tube([(-w / 2, y, d + 0.02), (w / 2, y, d + 0.02)], 0.011, 5) for y in np.arange(y0 + 0.5, VS, 0.62)]
    pr.iron(S, W(add(B)), 0.1, ink=0.5)
    S.glows.append(((0, 9.4, RZ - 0.6), 2.6, '#6a86d0', 0.03))


def piers(S, R):
    """each a core with eight shafts round it, built up in drums, ringed half way, standing on a moulded base worn by hands"""
    for z in (3.55, 7.05):
        for s in (-1, 1):
            x = s * 3.75
            D, y, k = [], 0.62, 0
            top = 5.62
            while y < 7.2:
                h = 0.40 + 0.14 * R.random()
                if y < top and y + h > top - 0.2:
                    h = top - y
                n = 96
                a = np.linspace(0, 2 * np.pi, n + 1)
                sh = np.maximum(0.40 / np.maximum(np.abs(np.cos((a + np.pi / 8) % (np.pi / 4) - np.pi / 8)), .5) * 0.93, 0)
                for q in range(8):
                    d = np.abs((a - q * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi)
                    c, r = 0.40, 0.095
                    t = np.clip(r * r - (c * np.sin(d)) ** 2, 0, None)
                    sh = np.maximum(sh, np.where((d < 0.5) & (c * np.abs(np.sin(d)) < r), c * np.cos(d) + np.sqrt(t), 0))
                w = 1 + 0.004 * (R.random() - .5)
                g = grid(lambda u, v, y=y, h=h, sh=sh, w=w: (x + np.cos(u * 2 * np.pi) * np.interp(u, a / (2 * np.pi), sh) * w * (1 - 0.012 * np.exp(-(np.minimum(v, 1 - v) * h / 0.012) ** 2)), y + v * h, z + np.sin(u * 2 * np.pi) * np.interp(u, a / (2 * np.pi), sh) * w * (1 - 0.012 * np.exp(-(np.minimum(v, 1 - v) * h / 0.012) ** 2))), n * 2 + 1, 7, crease=0.6)
                g.T = g.V + R.random(3) * 20
                D.append(g)
                y += h
            S.add(add(D), 'stone', '#84817e', '#73706f', (0.3, 0.3, 0.45))
            # ring at a man's reach twice over, base mouldings, plinth
            B = [lathe([(0.50, 3.72), (0.565, 3.76), (0.575, 3.80), (0.565, 3.84), (0.50, 3.88)], 40, cap=False), lathe([(0.66, 0.40), (0.675, 0.43), (0.66, 0.47), (0.60, 0.485), (0.565, 0.51), (0.575, 0.54), (0.595, 0.565), (0.57, 0.60), (0.50, 0.63)], 40, cap=False)]
            S.add(add(B).move(x, 0, z), 'stone', '#8b8884', '#74716f', (0, 0.3, 0.3))
            Pl = [shell.on(shell._dress(np.array([(np.cos(a_) * 0.80, np.sin(a_) * 0.80) for a_ in np.radians(np.arange(8) * 45 + 22.5)]), 0.36, 0.03, 5, 0.004), (x, 0.04, z), (1, 0, 0), (0, 0, 1), (0, 1, 0))]
            m = lathe([(0.80, 0.0), (0.80, 0.34), (0.775, 0.375), (0.66, 0.40), (0.4, 0.405)], 8, crease=0.9).rot('y', 22.5)
            roughen(m, 0.004, 5, 3)
            S.add(m.move(x, 0, z), 'stone', '#7c7976', '#666362', (0.3, 0.4, 0.4))
    for s in (-1, 1):
        capital(S, R, s * 3.75, 3.55)
        capital(S, R, s * 3.75, 7.05)
        votives(S, R, s)
    # what people have left on them: an iron bracket with a candle, a nailed prayer, a child's shoe on a string
    for s in (-1, 1):
        x, z = s * 3.75 - s * 0.36, 7.05 - 0.34
        pr.iron(S, add([tube([(x, 1.92, z), (x - s * 0.10, 1.86, z - 0.12), (x - s * 0.16, 1.98, z - 0.2)], 0.010, 6, smooth=4), lathe([(0.0001, 0), (0.05, 0.004), (0.055, 0.016), (0.0001, 0.010)], 16).move(x - s * 0.16, 1.98, z - 0.2)]), 0.15)
        pr.candle(S, x - s * 0.16, 1.99, z - 0.2, 0.16, 0.014, seed=5 + s, k=0.32)
    pr.iron(S, tube([(-3.42, 1.60, 6.68), (-3.40, 1.60, 6.62)], 0.005, 5), 0.2)
    S.add(thick(grid(lambda u, v: (-3.52 + u * 0.17 + 0.0, 1.38 + v * 0.23, 6.655 - u * -0.02 - 0.03 * (1 - v) ** 3), 6, 6, T=lambda u, v: ((u - .5) * .17, (v - .5) * .23, 0 * u)), 0.001), 'paper', '#b0a27c', '#7a1e18', (0.016, 0.07, 0.10, 0))


def capital(S, R, x, z):
    """two rows of stiff leaves turning over under a deep abacus, a small head looking out between them on each side"""
    S.add(lathe([(0.50, 5.58), (0.545, 5.60), (0.55, 5.64), (0.50, 5.67), (0.505, 5.80), (0.56, 5.98), (0.66, 6.12), (0.76, 6.17)], 48, cap=False).move(x, 0, z), 'stone', '#8b8884', '#74716f', (0, 0.3, 0.2))
    F = []
    for row, (n, y0, L, w, o) in enumerate(((14, 5.68, 0.30, 0.095, 0), (14, 5.74, 0.42, 0.105, 0.5))):
        for k in range(n):
            an = (k + o) / n * 2 * np.pi
            P = smooth_path([(0.505, y0, 0), (0.525 + 0.03 * row, y0 + L * .45, 0), (0.62 + 0.07 * row, y0 + L * .86, 0), (0.705 + 0.07 * row, y0 + L * 0.98, 0), (0.735 + 0.06 * row, y0 + L * .82, 0)], 5)
            m = sweep(P, [(-1, 0.0), (-.5, .013), (0, .026), (.5, .013), (1, 0), (0, -.016)], np.stack([np.interp(np.linspace(0, 1, len(P)), [0, .45, .8, 1], [.35, .8, 1, .35]) * w, np.ones(len(P))], 1), up=(1, 0.2, 0))
            F.append(m.rot('y', -np.degrees(an)))
    S.add(add(F).move(x, 0, z), 'stone', '#928e88', '#74706c', (0, 0.3, 0.5), ink=0.9)
    ab = lathe([(0.70, 6.15), (0.80, 6.18), (0.83, 6.23), (0.80, 6.28), (0.86, 6.33), (0.86, 6.46), (0.5, 6.47)], 8, crease=0.9).rot('y', 22.5)
    S.add(roughen(ab, 0.005, 5, 3).move(x, 0, z), 'stone', '#868280', '#6e6b69', (0.3, 0.4, 0.3))
    g = lambda p: smin(smin(s_ell(p, (0, 0, 0), (0.075, 0.100, 0.080)), s_ell(p, (0, -0.075, 0.02), (0.048, 0.046, 0.050)), 0.03), s_cap(p, (0, 0.012, 0.075), (0, -0.022, 0.098), 0.013, 0.018), 0.012)
    def face(p):
        d = g(p)
        for e in (-1, 1):
            d = smax(d, -s_ell(p, (e * 0.030, 0.018, 0.088), (0.019, 0.011, 0.018)), 0.008)
        return smax(d, -s_box(p, (0, -0.062, 0.078), (0.022, 0.003, 0.02)), 0.004)
    h = sdf(face, (-0.12, -0.16, -0.12), (0.12, 0.14, 0.14), 0.0105)
    S.add(h.rot('y', 180).move(x, 6.03, z - 0.72), 'stone', '#928e88', '#74706c', (0, 0.3, 0.3))


def votives(S, R, s):
    """the near pier, where everybody going down stops: lights in years of their own wax on the plinth, prayers nailed one over
    another, tin hearts, a crutch left behind, ribbon; damp climbing from the floor"""
    x0, z0 = s * 3.75, 3.55
    rr = rng(31 + s)
    # the plinth's top step, toward us: candles crowding, their wax run together and over the edge
    fx = lambda a, r: (x0 + np.sin(a) * r, z0 - np.cos(a) * r)
    W, n = [], 0
    for k in range(15):
        a = -s * 0.15 + (k / 14 - .5) * 2.3 + rr.normal() * 0.05
        r = 0.725 + 0.035 * rr.random()
        px, pz = fx(a, r * 0.985)
        h = 0.05 + 0.20 * rr.random() ** 1.5
        lit = rr.random() < 0.62
        pr.candle(S, px, 0.395, pz, h, 0.013 + 0.010 * rr.random(), lit=lit, seed=300 + k + 40 * s, wax=('#cfc09a', '#d8ccaa', '#a8482e')[int(rr.random() * 2.35)])
        W.append(lathe([(0.0001, 0.018), (0.030, 0.015), (0.050, 0.004), (0.058, -0.004)], 14, wear=0.012, seed=k, cap=False).move(px, 0.395, pz))
        if rr.random() < 0.75:      # a run over the edge and down
            ex, ez = fx(a, 0.795)
            l = 0.05 + 0.24 * rr.random()
            W.append(tube([(px, 0.402, pz), (ex, 0.385, ez), (*(lambda q: (q[0], 0.355, q[1]))(fx(a, 0.812)),), (*(lambda q: (q[0], 0.36 - l, q[1]))(fx(a, 0.808)),)], [0.014, 0.015, 0.010, 0.013], 8, smooth=4))
    S.add(add(W), 'food', '#c0b28c', '#98885f', (0.05, 0.6), shine=0.4, ink=0.6)
    lx, lz = fx(-s * 0.15, 0.95)
    S.lamp((lx, 0.72, lz), '#ffb264', 0.95, 0.10, 5, 0.75)
    S.glows.append(((lx, 0.60, lz + 0.15), 0.55, '#ffae5c', 0.06))
    # prayers: paper and parchment, pinned to the wood of a board hung on the shafts
    bx, bz = fx(-s * 0.28, 0.545)
    t = -s * 0.28
    ux, n_ = (np.cos(t), 0, np.sin(t)), (np.sin(t), 0, -np.cos(t))
    B = lambda m: m.place((bx, 1.62, bz), ux, (0, 1, 0), n_)
    pr.wood(S, B(add([box(-0.29 + k * 0.145 + .002, -0.29 + (k + 1) * 0.145 - .002, -0.36, 0.40, -0.02, 0.004, 0.005, (2, 8, 1), 0.004, k + 7 * s + 20, long='y') for k in range(4)])), pr.OAK, 0.4)
    pr.iron(S, B(add([tube([(-0.22, 0.38, 0), (0, 0.55, -0.02), (0.22, 0.38, 0)], 0.006, 6)])), 0.2)
    nails = []
    for k in range(9):
        w, h = 0.09 + 0.07 * rr.random(), 0.11 + 0.08 * rr.random()
        px, py = -0.18 + 0.18 * (k % 3) + 0.03 * rr.normal(), 0.24 - 0.23 * (k // 3) + 0.03 * rr.normal()
        cu = 0.02 + 0.03 * rr.random()
        m = grid(lambda u, v: ((u - .5) * w, -v * h, 0.006 + 0.003 * k * 0.6 + cu * v ** 2.5 + 0.004 * np.sin(u * 5 + k)), 7, 8, T=lambda u, v: ((u - .5) * w, (.5 - v) * h, 0 * u))
        S.add(B(thick(m.rot('z', rr.normal() * 7).move(px, py + h * .5, 0), 0.001)), 'paper', ('#b8aa84', '#a89a74', '#c4b896')[k % 3], ('#7a1e18', '#234a70')[k % 2], (0.0165, w * 0.38, h * 0.40, 1 if k % 4 == 1 else 0), shine=0.05)
        nails.append(ball(0.006, n=7).move(px, py + h * .5 - 0.008, 0.014 + 0.002 * k))
    # tin hearts and a hand, a ribbon
    he = A([(0, -.045), (.030, -.012), (.040, .012), (.030, .032), (.012, .032), (0, .018), (-.012, .032), (-.030, .032), (-.040, .012), (-.030, -.012)])
    T = [plate(he * (0.8 + .4 * rr.random()), 0.004, 0.0015).rot('z', rr.normal() * 14).move(px, py, 0.030) for px, py in ((-0.25, -0.22), (0.02, -0.33), (0.25, 0.05), (0.21, -0.27))]
    S.add(B(add(T)), 'brass', '#a4a8b0', '#5c5a58', (0.1,), shine=1.0, gloss=16)
    pr.iron(S, B(add(nails)), 0.3, ink=0.6)
    for q in (-1, 1):
        S.add(B(thick(grid(lambda u, v, q=q: (0.26 + 0.016 * (u - .5) + q * 0.016 * v + 0.006 * np.sin(v * 9), 0.36 - v * (0.30 + 0.05 * q), 0.014 + 0.008 * np.sin(v * 8 + q)), 3, 14), 0.001)), 'cloth', '#7a2620', None, (0, 260, 0, 0), ink=0.6)
    if s > 0:       # a crutch somebody did not need going back
        a, b = fx(-0.95, 0.93), fx(-0.80, 0.56)
        a, b = A((a[0], 0.0, a[1])), A((b[0], 1.34, b[1]))
        d = (b - a) / np.linalg.norm(b - a)
        k = np.cross(d, (0, 0, 1.0)); k /= np.linalg.norm(k)
        pr.wood(S, add([tube([a, a + d * 0.7, b], [0.014, 0.016, 0.015], 8), tube([b - k * 0.11, b + d * 0.012, b + k * 0.11], [0.017, 0.022, 0.017], 8, smooth=4)]), pr.PALE, 0.3, 2)
        S.add(tube([b - k * 0.09, b + d * 0.014, b + k * 0.09], 0.028, 10, smooth=4), 'cloth', '#6a5c44', None, (0, 150, 0.1, 0.3))
    else:           # flowers in a jug, going over
        jx, jz = fx(0.72, 0.98)
        pr.jar(S, jx, 0, jz, 'jug', 0.085, 0.20, '#7a5636', '#523620', 7, glaze='#3a4630', ry=40)
        st, fl = [], []
        for k in range(9):
            a, q = rr.random() * 6.28, 0.05 + 0.10 * rr.random()
            e = A((jx + np.cos(a) * q, 0.36 + 0.12 * rr.random(), jz + np.sin(a) * q))
            st.append(tube([(jx, 0.18, jz), (jx + np.cos(a) * q * .4, 0.29, jz + np.sin(a) * q * .4), e], 0.0035, 5, smooth=3))
            for j in range(6):
                f = j * 1.047 + k
                fl.append(ball(0.017, 0.007, 0.011, 7).move(0.014, 0, 0).rot('y', np.degrees(f)).move(*e))
        S.add(add(st), 'straw', '#4c5a30', '#38441f', ink=0.5)
        S.add(add(fl), 'food', '#b8a8b8', '#7a5468', (0.3, 0.2), ink=0.6)


def roof(S, R):
    """the wall posts, brackets and hammer beams of the last bay, purlins and boards going up into the dark"""
    c = pr.OAK
    P = []
    for z in (10.2, 13.72):
        for s in (-1, 1):
            P += [beam((s * (RX - 0.12), 8.6, z), (s * (RX - 0.12), RH + 0.4, z), 0.24, 0.24, 0.02, 0.010, int(R.integers(1e6)), up=(0, 0, 1)), beam((s * RX, RH, z), (s * 3.95, RH, z), 0.24, 0.30, 0.02, 0.010, int(R.integers(1e6)))]
            t = np.linspace(0, np.pi / 2, 12)
            q = np.stack([s * (RX - 0.22 - np.sin(t) * 1.30), 9.35 + (1 - np.cos(t)) * 1.50, 0 * t + z], 1)
            P.append(sweep(q, [(-.10, -.10), (.10, -.10), (.10, .10), (-.10, .10)], up=(0, 0, 1)))
            P.append(beam((s * 4.05, RH, z), (s * 4.05, 13.6, z), 0.20, 0.20, 0.02, 0.01, 4, up=(0, 0, 1)))
            P.append(beam((s * RX, RH + 0.1, z), (0, RR, z), 0.24, 0.28, 0.02, 0.01, 5))
            k = plate([(0, 0), (0.34, 0), (0.33, -0.06), (0.22, -0.16), (0.14, -0.32), (0, -0.40)], 0.30, 0.015)
            S.add(k.place((s * RX, 8.62, z - s * 0.15), (-s, 0, 0), (0, 1, 0), (0, 0, s)), 'stone', '#88847f', '#74716f', (0.3, 0.3, 0.3))
    for t in (0.0, 0.33, 0.66):
        for s in (-1, 1):
            P.append(beam((s * RX * (1 - t), RH + (RR - RH) * t - 0.05, 0), (s * RX * (1 - t), RH + (RR - RH) * t - 0.05, RZ), 0.2, 0.2, 0.02, 0.01, 6, seg=20))
    pr.wood(S, add(P), c, 0.3)
    L = np.hypot(RX, RR - RH)
    for s in (-1, 1):
        b, _ = shell.boards(L, RZ, 0.24, 90 + s, nails=0)
        S.add(b.place((s * RX, RH, 0), (-s * RX / L, (RR - RH) / L, 0), (0, 0, 1), (-s * (RR - RH) / L, -RX / L, 0)), 'wood', '#3e2d1f', '#33281f', (1, 0, 0.4), shine=0.1)
        S.add(plate([(0, 0), (L + .3, 0), (L + .3, RZ), (0, RZ)], 0.1).place((s * (RX + .1), RH + 0.02, 0), (-s * RX / L, (RR - RH) / L, 0), (0, 0, 1), (s * (RR - RH) / L, RX / L, 0)), 'plain', '#14100c')
        # the carved angel on the hammer's end: hands on a shield, wings up behind it
        angel(S, (s * 3.86, RH - 0.16, 13.60), s)


def angel(S, p, s):
    def f(q):
        d = s_cap(q, (0, -0.30, 0), (0, 0.16, 0), 0.15, 0.085)
        d = smin(d, s_ell(q, (0, 0.33, -0.01), (0.078, 0.10, 0.085)), 0.03)
        for a in (-1, 1):
            d = smin(d, s_cap(q, (a * 0.12, 0.12, 0), (a * 0.14, -0.08, -0.08), 0.045, 0.035), 0.03)
            d = smin(d, s_cap(q, (a * 0.14, -0.08, -0.08), (a * 0.04, -0.02, -0.17), 0.032, 0.026), 0.02)
        return d
    m = sdf(f, (-0.25, -0.5, -0.25), (0.25, 0.48, 0.2), 0.018)
    W = []
    for a in (-1, 1):
        for k in range(7):
            t = k / 6
            an = np.radians(100 - 62 * t)
            L = 0.55 - 0.18 * t
            b = A((a * 0.07, 0.10 - 0.02 * k, 0.07 + 0.004 * k))
            e = b + (a * np.cos(an) * L, np.sin(an) * L, 0.03)
            W.append(sweep(smooth_path([b, (b + e) / 2 + (a * 0.03, 0, 0), e], 4), [(-1, -.012), (0, -.018), (1, -.012), (0, .012)], np.stack([np.interp(np.linspace(0, 1, 9), [0, .6, 1], [.03, .05, .012]), np.ones(9)], 1), up=(0, 0, 1)))
    S.add(m.move(*p), 'brass', '#a07c34', '#5e4422', (0.15,), shine=0.5)
    S.add(add(W).move(*p), 'brass', '#a88438', '#5e4422', (0.15,), shine=0.5, ink=0.7)
    S.add(lathe([(0.12, 0), (0.135, 0.004), (0.135, 0.010), (0.12, 0.014)], 22, cap=False).rot('x', 90).move(p[0], p[1] + 0.34, p[2] + 0.06), 'brass', '#c09a44', '#5e4422', (0.0,), shine=0.8)
    S.add(plate([(-0.09, 0.10), (0.09, 0.10), (0.09, -0.02), (0, -0.14), (-0.09, -0.02)], 0.02, 0.005).move(p[0], p[1] - 0.06, p[2] - 0.215), 'food', '#7a2420', '#4e1814', (0.1, 0.5))


def gallery(S, R):
    pal = ('#8a8682', '#74716f')
    # the slab: moulded nosing in blocks, a shadowed hollow under it, held on carved corbels
    B, C = [], []
    x = -RX
    while x < RX - 0.05:
        w = min(0.8 + 0.5 * R.random(), RX - x)
        q = [(0, 0), (-0.02, -0.03), (0.0, -0.075), (0.05, -0.10), (0.06, -0.14), (0.14, -0.19), (0.20, -0.25), (0.9, -0.25), (0.9, 0)]
        m = sweep([(x + 0.004, GY, GZ), (x + w / 2, GY, GZ), (x + w - 0.004, GY, GZ)], [(-a, b) for a, b in q], up=(0, 1, 0))
        m.V[:, 2] = m.V[:, 2]
        B.append(roughen(m, 0.004, 5, int(x * 10) & 255))
        x += w
    S.add(add(B), 'stone', *pal, (0.3, 0.3, 0.5))
    S.add(box(-RX, RX, GY - 0.24, GY - 0.01, GZ + 0.05, RZ), 'stone', *pal, (0, 0.3, 0))
    for x in (-5.0, -3.71, -2.53, -1.22, 1.22, 2.53, 3.71, 5.0):
        q = plate([(0, 0), (0.62, 0), (0.60, -0.08), (0.42, -0.14), (0.26, -0.26), (0.18, -0.40), (0, -0.46)], 0.17, 0.015)
        C.append(roughen(q, 0.004, 7, int(x * 9) & 99).place((x - 0.085, GY - 0.25, RZ), (0, 0, -1), (0, 1, 0), (1, 0, 0)))
    S.add(add(C), 'stone', *pal, (0.4, 0.3, 0.4))
    # the parapet: pierced with trefoiled arches, coped, a post at the stair head
    PE = RX - 0.68
    y0, y1 = GY, GY + 0.5
    x, k = -PE, 0
    while x < RX - 0.05:
        n = 3 if RX - x > 1.6 else max(1, int(round((RX - x) / 0.5)))
        w = n * 0.5 if n == 3 else RX - x
        ho = []
        for i in range(n):
            c = x + (i + 0.5) * w / n
            a = shell.arch(0.27, 0.36, 'pointed', 12, c, y0 + 0.07)
            ho.append(a)
        m = plate([(x + 0.003, y0), (x + w - 0.003, y0), (x + w - 0.003, y1), (x + 0.003, y1)], 0.13, 0.014, ho)
        roughen(m, 0.003, 7, k)
        S.add(m.move(0, 0, GZ - 0.01), 'stone', *pal, (0.2, 0.3, 0.6))
        c = box(x + 0.003, x + w - 0.003, y1, y1 + 0.12, GZ - 0.06, GZ + 0.17, 0.028, (8, 2, 2), 0.004, k + 60)
        S.add(c, 'stone', '#918d88', '#787472', (0.2, 0.3, 0.5))
        x += w
        k += 1
    n = add([box(-PE - 0.09, -PE + 0.09, y0 - 0.2, y1 + 0.26, GZ - 0.07, GZ + 0.13, 0.016, (2, 6, 2), 0.004, 5, long='y'), box(-PE - 0.12, -PE + 0.12, y1 + 0.26, y1 + 0.31, GZ - 0.10, GZ + 0.16, 0.014), ball(0.095, n=18, wear=0.004).move(-PE, y1 + 0.41, GZ + 0.03)])
    S.add(n, 'stone', '#918d88', '#787472', (0.2, 0.3, 0.3))
    # the stair up the left wall: treads hollowed in the middle, an iron rail polished by the climb
    st, z0 = 12, GZ - 3.0
    rise, run = GY / st, 3.0 / st
    T, Q = [], []
    for k in range(st):
        m = box(-RX, -RX + 0.66, rise * (k + 1) - 0.075, rise * (k + 1), z0 + run * k - 0.03, z0 + run * (k + 1) + 0.01, 0.014, (8, 1, 3), 0.003, k)
        m.V[:, 1] -= 0.018 * np.exp(-((m.V[:, 0] + RX - 0.36) / 0.17) ** 2) * (m.V[:, 1] > rise * (k + 1) - 0.03)
        T.append(m)
        Q.append(box(-RX, -RX + 0.62, 0, rise * (k + 1) - 0.07, z0 + run * k, z0 + run * (k + 1), 0.006))
    S.add(add(T), 'stone', '#8b8884', '#74716f', (0, 0.3, 0.4))
    pf = [(z0, 0)] + [p for k in range(st) for p in ((z0 + run * k, rise * (k + 1) - 0.075), (z0 + run * (k + 1), rise * (k + 1) - 0.075))] + [(GZ, 0)]
    import shapely.geometry as sg
    pg = sg.Polygon(pf).buffer(0)
    ms = []
    rr = rng(12)
    for q in shell.cells(3.0, GY, 'ashlar', 88):
        import shapely.affinity as af
        q = af.translate(q, z0, 0).intersection(pg).buffer(-0.010, join_style=2)
        for u in getattr(q, 'geoms', [q]):
            if u.area > 0.004:
                ms.append(shell._dress(shell._outline(u, 0.08, 0.002, rr), 0.008, 0.008, int(rr.integers(1e7)), 0.003))
    S.add(add(ms).place((-RX + 0.62, 0, 0), (0, 0, 1), (0, 1, 0), (1, 0, 0)), 'stone', *ASH[0], (0.3, 0.3, 0.8), ink=0.8)
    S.add(add(Q), 'mortar', ASH[1], ink=0.4)
    Rl = [tube([(-RX + 0.60, 0.92, z0 + 0.05), (-RX + 0.60, GY + 0.80, GZ - 0.12)], 0.017, 8)]
    for k in range(0, st, 2):
        z = z0 + run * (k + .5)
        Rl.append(tube([(-RX + 0.60, rise * (k + 1), z), (-RX + 0.60, rise * (k + 1) + 0.80 , z)], 0.010, 6))
    pr.iron(S, add(Rl), 0.12)


EMB = {   # what is carved on each keystone, in a square of 2
    'drowned': [[(-.12, .9), (.12, .9), (.12, .55), (.45, .55), (.45, .38), (.12, .38), (.12, -.45), (.5, -.25), (.38, -.1), (.85, .0), (.72, -.5), (.6, -.38), (0, -.9), (-.6, -.38), (-.72, -.5), (-.85, 0), (-.38, -.1), (-.5, -.25), (-.12, -.45), (-.12, .38), (-.45, .38), (-.45, .55), (-.12, .55)]],
    'foundry': [[(-.75, .75), (.75, .75), (.75, .3), (.16, .3), (.16, -.9), (-.16, -.9), (-.16, .3), (-.75, .3)]],
    'baths': [[(0, .95), (.35, .3), (.55, -.2), (.42, -.65), (0, -.85), (-.42, -.65), (-.55, -.2), (-.35, .3)]],
    'pits': [[(-.95, .15), (-.5, .6), (0, .78), (.5, .6), (.95, .15), (.45, .4), (.14, .5), (.14, -.9), (-.14, -.9), (-.14, .5), (-.45, .4)]],
    'pyre': [[(0, .95), (.25, .45), (.42, .6), (.62, 0), (.5, -.55), (.15, -.9), (-.2, -.9), (-.55, -.5), (-.6, .05), (-.35, .4), (-.2, .15)]],
    'garden': [[(np.cos(a) * (0.62 + 0.30 * np.cos(5 * a)), np.sin(a) * (0.62 + 0.30 * np.cos(5 * a))) for a in np.linspace(0, 6.2832, 41)[:-1]]],
    'mire': [[(0, .95), (.45, .5), (.6, 0), (.4, -.45), (.06, -.62), (.06, -.95), (-.06, -.95), (-.06, -.62), (-.4, -.45), (-.6, 0), (-.45, .5)]],
    'sky': [[(np.cos(a) * .85, np.sin(a) * .85) for a in np.radians(np.linspace(50, 310, 18))] + [(.25 + np.cos(a) * .62, np.sin(a) * .62) for a in np.radians(np.linspace(290, 70, 14))]],
    'barrow': [[(-.85, -.8), (-.85, .1), (-.5, .55), (0, .75), (.5, .55), (.85, .1), (.85, -.8), (.3, -.8), (.3, -.1), (-.3, -.1), (-.3, -.8)]],
    'silence': [[(-.7, -.6), (-.5, -.35), (-.4, .35), (-.15, .7), (.15, .7), (.4, .35), (.5, -.35), (.7, -.6)]],
    'coast': [[(-.35, -.9), (.35, -.9), (.2, .3), (.32, .3), (.32, .5), (.18, .5), (0, .92), (-.18, .5), (-.32, .5), (-.32, .3), (-.2, .3)]],
    'hive': [[(np.cos(a) * .85, np.sin(a) * .85) for a in np.radians(np.arange(6) * 60)]],
    'fleet': [[(-.95, .1), (-.6, -.55), (.6, -.55), (.95, .1), (.1, .1), (.1, .3), (.6, .3), (.06, .95), (-.06, .95), (-.06, .1)]],
}


def star(n, r0, r1):
    a = np.arange(2 * n) * np.pi / n + np.pi / 2
    return np.stack([np.cos(a) * np.where(np.arange(2 * n) % 2, r1, r0), np.sin(a) * np.where(np.arange(2 * n) % 2, r1, r0)], 1)


EMB['spire'] = [star(8, .95, .42)]
EMB['rime'] = [star(6, .95, .30)]


def door(S, R, w, x, y, o):
    """one world's door: cut through our ashlar, framed in its own stuff, its leaf fallen back inward, its sign over it"""
    F = face_place()
    tg = 'door_' + w
    A_, B_ = STONE[w]
    sh = SHAPE[w]
    sd = abs(hash(w)) % 1000 if False else sum(ord(c) for c in w)
    r = rng(sd)
    P = lambda m: m.place(*F)
    up = y > 1
    t = 0.135
    # the opening itself: seen from the nave, the world beyond (cut out of the picture afterwards)
    c = o.mean(0)
    S.add(P(plate(c + (o - c) * 1.12, 0.01).move(0, 0, -0.62)), 'plain', '#000000', tag='opens_' + w, ink=0, shadow=False)
    S.sprites.append(passage(w, x, y))
    # reveal: the jambs' inner faces in the world's stone
    ring = np.concatenate([o[1:], o[:1]])
    ring = c + (ring - c) * (0.972, 0.990)       # clear of the wall's own cut edge, or the two show through each other
    rv = grid(lambda u, v: (np.interp(u * (len(ring) - 1), np.arange(len(ring)), ring[:, 0]), np.interp(u * (len(ring) - 1), np.arange(len(ring)), ring[:, 1]), 0.0 - v * 0.58), (len(ring) - 1) * 4 + 1, 5, crease=0.6)
    # its stones, course by course: whole squares of the net go to one stone, so the joints run straight
    q = np.linspace(0, len(ring) - 1, (len(ring) - 1) * 4 + 1)
    ar = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(ring, axis=0).T))])
    uu = np.argmin(np.abs(rv.V[:, None, 0] - np.interp(q, np.arange(len(ring)), ring[:, 0])[None]) + np.abs(rv.V[:, None, 1] - np.interp(q, np.arange(len(ring)), ring[:, 1])[None]), 1)
    k0 = uu[rv.F].min(1)
    al_ = np.interp(q[k0] + 0.125, np.arange(len(ring)), ar)
    rv.P = 700000 + sd * 100 + np.floor(al_ / 0.33 + 0.35).astype(rv.P.dtype) * 2 + (rv.V[rv.F][:, :, 2].max(1) < -0.28)
    kind, pr_ = 'stone', (0.3, 0.4, 0.6)
    if w in ('foundry',):
        kind, pr_ = 'iron', (0.12, 14, 0.2)
    if w in ('fleet',):
        kind, pr_ = 'wood', (1, 0.15, 0.5, 0)
    S.add(P(rv), kind, A_, B_, pr_, tag=tg)
    # ---- the frame
    if sh == 'rect':
        if w == 'fleet':       # two ship's knees and a carved wale, trenailed, pitched rope in the seams
            q = [box(x - W_ / 2 - t, x - W_ / 2, y, y + H_ + 0.02, -0.18, 0.075, 0.02, (1, 14, 2), 0.008, 3, long='y'), box(x + W_ / 2, x + W_ / 2 + t, y, y + H_ + 0.02, -0.18, 0.07, 0.02, (1, 14, 2), 0.008, 4, long='y'), box(x - W_ / 2 - t - 0.05, x + W_ / 2 + t + 0.05, y + H_ + 0.02, y + H_ + 0.19, -0.18, 0.09, 0.024, (12, 2, 2), 0.010, 5)]
            for s in (-1, 1):
                k = plate([(0, 0), (0.24, 0), (0.17, -0.05), (0.07, -0.14), (0.03, -0.26), (0, -0.28)], 0.10, 0.012)
                q.append((k if s > 0 else k.scale(-1, 1, 1)).move(x - s * W_ / 2, y + H_ + 0.02, -0.06))
            S.add(P(add(q)), 'wood', A_, B_, (0.8, 0.1, 0.3, 0), tag=tg)
            pr.iron(S, P(add([ball(0.016, n=8).move(x + s * (W_ / 2 + t / 2), y + 0.2 + 0.42 * k, 0.078) for s in (-1, 1) for k in range(6)])), 0.3, tag=tg)
            S.add(P(rope([(x - 0.56, y + H_ + 0.05, 0.10), (x - 0.3, y + H_ - 0.02, 0.12), (x, y + H_ + 0.04, 0.12), (x + 0.3, y + H_ - 0.02, 0.12), (x + 0.56, y + H_ + 0.05, 0.10)], 0.018, 6)), 'straw', '#a09070', '#6e6048', tag=tg)
        else:                  # plate iron, riveted, warped by its own heat
            q = [box(x - W_ / 2 - t, x - W_ / 2, y + k * H_ / 3 + .004, y + (k + 1) * H_ / 3 - .004, -0.1, 0.05 + 0.012 * r.random(), 0.010, (2, 6, 1), 0.004, k, long='y') for k in range(3)] + [box(x + W_ / 2, x + W_ / 2 + t, y + k * H_ / 3 + .004, y + (k + 1) * H_ / 3 - .004, -0.1, 0.05 + 0.012 * r.random(), 0.010, (2, 6, 1), 0.004, k + 9, long='y') for k in range(3)]
            q += [box(x - W_ / 2 - t - 0.02, x + W_ / 2 + t + 0.02, y + H_, y + H_ + 0.19, -0.1, 0.07, 0.012, (8, 2, 1), 0.005, 31)]
            S.add(P(add(q)), 'iron', A_, B_, (0.14, 12, 0.2), shine=0.3, tag=tg)
            rv_ = [ball(0.013, 0.013, 0.010, 8).move(x + s * (W_ / 2 + 0.03 + 0.075 * j), y + 0.06 + k * 0.136, 0.062) for s in (-1, 1) for j in (0, 1) for k in range(18)] + [ball(0.013, 0.013, 0.010, 8).move(x - 0.5 + k * 0.125, y + H_ + 0.03 + 0.13 * j, 0.072) for k in range(9) for j in (0, 1)]
            S.add(P(add(rv_)), 'iron', '#6a625c', '#5e3626', (0.1, 20), tag=tg, ink=0.7)
    else:
        n = {'barrow': 0.55, 'coast': 0.34, 'mire': 0.30, 'silence': 0.40}.get(w, 0.27)
        m = shell.dressing(o, t, sd, 0.05 if w != 'barrow' else 0.075, 0.12, n, sill=False, joint=0.010 if w not in ('silence', 'baths') else 0.005, bevel=0.012 if w != 'barrow' else 0.03)
        if w == 'barrow':
            roughen(m, 0.022, 4.5, 7)
        if w in ('coast', 'mire', 'drowned'):
            roughen(m, 0.010, 6, 9)
        if w == 'sky':       # its crown is broken away: the stones there hang where they were
            cen = m.V[m.F].mean(1)
            k = (cen[:, 1] > y + H_ - 0.10) & (cen[:, 0] > x - 0.02)
            m.F, m.P = m.F[~k], m.P[~k]
            S.add(P(add([rbox(0.12, 0.09, 0.10, 0.012, (2, 2, 2), 0.008, 5).rot('z', 24).move(x + 0.10, y + H_ + 0.13, 0.03), rbox(0.09, 0.10, 0.09, 0.012, (2, 2, 2), 0.008, 6).rot('z', -31).move(x + 0.25, y + H_ + 0.05, 0.05), rbox(0.05, 0.05, 0.05, 0.01, wear=0.006).rot('z', 40).move(x + 0.17, y + H_ + 0.26, 0.05)])), 'stone', A_, B_, (0.2, 0.3, 0.4), tag=tg)
        S.add(P(m), 'stone', A_, B_, (0.3 if w not in ('silence', 'baths') else 0, 0.5, 0.5), shine=0.5 if w == 'baths' else 0.3, tag=tg)
    top = y + H_ + (0.19 if sh == 'rect' else t)
    # ---- the leaf: swung back into the world, boards and straps going away from us
    lh = (H_ if sh == 'rect' else H_ - W_ * 0.42) * 0.97
    lf, _ = shell.boards(0.52, lh, 0.13, sd, 0.03, nails=0, one=True)
    lf = lf.place((x - W_ / 2 + 0.035, y + 0.01, -0.05), (0.20, 0, -0.98), (0, 1, 0), (0.98, 0, 0.20))
    if sh != 'rect':
        lf.V[:, 1] += 0.0
    S.add(P(lf), 'wood', '#4a3626', B_, (1, 0.25, 0.4, 0), tag=tg)
    pr.iron(S, P(add([box(-0.26, 0.24, -0.018, 0.018, 0, 0.006, 0.002).place((x - W_ / 2 + 0.035 + 0.052 + 0.012, y + q, -0.05 - 0.255), (0.20, 0, -0.98), (0, 1, 0), (0.98, 0, 0.20)) for q in (0.35, 1.05, 1.72)])), 0.2, tag=tg)
    # ---- a threshold stone, hollowed
    if not up:
        q = box(x - W_ / 2 - 0.06, x + W_ / 2 + 0.06, -0.02, 0.05, -0.30, 0.16, 0.018, (8, 1, 3), 0.004, sd)
        q.V[:, 1] -= 0.018 * np.exp(-((q.V[:, 0] - x) / 0.2) ** 2) * (q.V[:, 1] > 0.02)
        S.add(P(q), kind if kind != 'iron' else 'stone', A_, B_, pr_ if kind != 'iron' else (0, .4, .4), tag=tg)
    # ---- the sign: a carved boss over the crown, gilt where the world is rich, plain where it is not
    sx, sy = x + (0 if w != 'sky' else -0.11), top + 0.085
    bs = plate([(-0.115, 0.115), (0.115, 0.115), (0.115, -0.03), (0.06, -0.10), (0, -0.13), (-0.06, -0.10), (-0.115, -0.03)], 0.05, 0.012)
    S.add(P(bs.scale(1, 1, -1).move(sx, sy, 0.055)), 'stone' if kind != 'wood' else 'wood', A_, B_, (0, 0.4, 0) if kind != 'wood' else (1, 0, 0), tag=tg)
    em = add([plate(A(q, float) * 0.074, 0.016, 0.004) for q in EMB[w]]).scale(1, 1, -1)
    gold = w in ('spire', 'hive', 'baths')
    S.add(P(em.move(sx, sy + 0.008, 0.070)), 'brass' if gold else 'plain', '#b8923e' if gold else mixc(GLOW[w], 0.55), '#5e4422', (0.0,), shine=0.7, tag=tg, ink=0.8)
    grown(S, R, r, w, x, y, o, P, tg, t, top, up)
    # the world's light on our stones and floor
    S.lamp((x + (0.10 if w != 'foundry' else -0.24), y + (1.15 if w != 'foundry' else 0.70), RZ + (0.50 if w != 'foundry' else 0.95)), GLOW[w], (4.6 if not up else 4.2) * (1 if w != 'foundry' else 1.05) * min(1, 0.36 / (np.array(col(GLOW[w])) @ [.35, .5, .15])) ** .8, 0.10, 4, 0.85, gi=not up)
    S.lamp((x, y + 0.5, RZ - 0.30), GLOW[w], 0.16 if not up else 0.30, 0.10, 2, 1.6, gi=False)


def passage(w, x, y):
    """what shows in the opening where no living view is laid behind it: the way in, its floor lit from the far end"""
    def f(S, out):
        ids = {t: i for i, t in enumerate(S.tags)}
        m = S.g['tag'] == ids['opens_' + w]
        ys, xs = np.nonzero(m)
        if not len(ys):
            return
        a, b, c, d = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        u, v = np.meshgrid((np.arange(c, d) - c) / (d - c), (np.arange(a, b) - a) / (b - a))
        # the far end small and bright, the walls and floor of the passage taking its light less and less
        du, dv = (u - 0.52) / 0.5, (v - 0.60) / 0.5
        e = np.maximum(np.abs(du) / 0.55, np.abs(dv))
        # no more than a glow that lies on its floor and climbs a little way: a bright far end with a floor cut out below it read as a paper cone in every doorway (round 4)
        q = 0.050 * np.exp(-(1 - v) / 0.20) * (1 - 0.45 * np.clip(np.abs(du), 0, 1)) + 0.016 * np.exp(-1.6 * np.hypot(du * 1.1, dv * 0.8))
        n = 1 + 0.20 * noise(np.stack([u * 9, v * 22, 0 * u + x], -1), 5)
        o = out[a:b, c:d]
        o[:] = np.where(m[a:b, c:d, None], (np.array(col(GLOW[w])) * (q * n)[..., None]).astype(np.float32), o)
    return f


def mixc(c, k):
    c = c.lstrip('#')
    return '#' + ''.join('%02x' % int(int(c[i:i + 2], 16) * k) for i in (0, 2, 4))


def grown(S, R, r, w, x, y, o, P, tg, t, top, up):
    """what the world has done to its door"""
    c = A((x, y + H_ - W_ / 2))
    edge = np.concatenate([o[1:], o[:1]])
    L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(edge, axis=0).T))])
    at = lambda s: A([np.interp(s * L[-1], L, edge[:, 0]), np.interp(s * L[-1], L, edge[:, 1])])
    def nrm(s):
        d = at(min(1, s + .01)) - at(max(0, s - .01))
        d /= max(np.hypot(*d), 1e-9)
        return A([d[1], -d[0]])
    out = lambda s, k: at(s) + nrm(s) * k
    lo = 0.62 if up else 0.0          # what the parapet hides is not drawn
    if w in ('rime', 'fleet'):       # icicles from the head of the arch, ice down one jamb
        I = []
        for k in range(17):
            s = 0.5 + (k / 16 - .5) * (0.50 if w == 'rime' else 0.24)
            p = out(s, 0.02 + 0.03 * r.random())
            l = 0.05 + 0.20 * r.random() ** 2
            I.append(lathe([(0.0001, -l), (0.006, -l * 0.6), (0.013 + 0.006 * r.random(), 0), (0.0001, 0.01)], 7).move(p[0], p[1], 0.045 + 0.02 * r.random()))
        for k in range(16):
            s = r.random() * 0.30
            p = out(s, 0.02 + 0.10 * r.random())
            if p[1] > y + lo:
                I.append(ball(0.035 + 0.03 * r.random(), 0.05 + 0.05 * r.random(), 0.022, 10, 0.006, k).move(p[0], p[1], 0.05))
        S.add(P(add(I)), 'glass', '#a8c4dc', p=(0.10,), shine=0.8, gloss=30, tag=tg, ink=0.7)
        if not up:
            S.add(P(grid(lambda u, v: (x + (u - .5) * 1.25, 0.012 + 0.05 * np.sin(np.pi * u) * np.exp(-((v - .5) * 2.4) ** 2) + 0.010 * noise(np.stack([u * 9, v * 6, 0 * u], -1), 3), -0.15 + v * 0.55), 24, 12)), 'sheet', '#c4d0dc', '#9ab0c8', (0, 0, 0, 0.6), tag=tg)
    if w == 'silence':
        S.add(P(add([ball(0.06 + 0.05 * r.random(), 0.028, 0.045, 10, 0.004, k).move(*out(0.28 + 0.44 * k / 11, t + 0.01), 0.02) for k in range(12)])), 'sheet', '#d8dce6', '#b0b8cc', (0, 0, 0, 0.5), tag=tg, ink=0.6)
    if w in ('garden', 'mire'):      # stems up both jambs and over, leaves, flowers or fungus
        V, Lf, Fl = [], [], []
        for s0, s1, d in ((0.0, 0.62, 1), (1.0, 0.44, -1)):
            pts = []
            for q in np.linspace(s0, s1, 13):
                p = out(q, t * (0.45 + 0.5 * np.sin(q * 34 + s0 * 2)))
                pts.append((p[0], max(p[1], y + 0.02), 0.065 + 0.02 * np.sin(q * 50)))
            V.append(tube(pts, np.linspace(0.017, 0.006, 13), 6, smooth=4))
            Q = smooth_path(pts, 4)
            for k in range(3, len(Q), 1 if w == 'garden' else 2):
                if Q[k][1] < y + lo:
                    continue
                for _ in range(2):
                    an = r.random() * 6.28
                    l = 0.045 + 0.035 * r.random()
                    a_, b_ = A((np.cos(an), np.sin(an), 0.5 * r.random())), A((-np.sin(an), np.cos(an), 0.2))
                    p = Q[k] + (0, 0, 0.012)
                    Lf.append(Mesh([p, p + a_ * l * .5 + b_ * l * .30, p + a_ * l, p + a_ * l * .5 - b_ * l * .30], [[0, 1, 2], [0, 2, 3]], crease=-1))
                if r.random() < (0.30 if w == 'garden' else 0.16):
                    p = Q[k] + (r.normal(0, .03), r.normal(0, .03), 0.03)
                    if w == 'garden':
                        for q_ in range(5):
                            an = q_ * 1.2566 + r.random()
                            Fl.append(ball(0.017, 0.012, 0.008, 7).rot('z', np.degrees(an)).move(p[0] + np.cos(an) * .016, p[1] + np.sin(an) * .016, p[2]))
                    else:
                        Fl.append(lathe([(0.006, -0.03), (0.007, 0), (0.030, 0.002), (0.024, 0.014), (0.0001, 0.020)], 10).move(*p))
        S.add(P(add(V)), 'wood', '#5a4a30', '#3e4428', (1, 0.2, 0.2), tag=tg, ink=0.7)
        S.add(P(add(Lf)), 'plain', '#4e6a34' if w == 'garden' else '#48562c', None, (0, 0, 0.8), tag=tg, ink=0.55)
        if Fl:
            S.add(P(add(Fl)), 'food', '#b05a78' if w == 'garden' else '#a08a5a', '#7a3450' if w == 'garden' else '#6a4a34', (0.2, 0.3), tag=tg, ink=0.5)
    if w == 'barrow':
        Rr = []
        for s, l in ((0.40, 1.1), (0.47, 0.75), (0.55, 0.5), (0.62, 0.95), (0.66, 0.6)):
            p = out(s, 0.17)
            Rr.append(tube([(p[0], p[1] + 0.10, 0.03), (p[0] * 1.0 + 0.02, p[1], 0.09), (p[0] + 0.05 * np.sin(s * 40), p[1] - l * 0.5, 0.095), (p[0] + 0.03 * np.sin(s * 70), p[1] - l, 0.09)], [0.024, 0.020, 0.012, 0.003], 7, smooth=5))
        S.add(P(add(Rr)), 'wood', '#5e4a34', '#3e3426', (0.6, 0.1, 0.3), tag=tg)
        S.add(P(add([ball(0.10 + 0.05 * r.random(), 0.03, 0.05, 10, 0.006, k).move(*out(0.36 + 0.28 * k / 6, t + 0.015), 0.03) for k in range(7)])), 'fur', '#4e5a30', '#3a4424', tag=tg, ink=0.6)
    if w == 'drowned' or w == 'coast':
        B, Wd = [], []
        for k in range(46 if w == 'drowned' else 26):
            s = r.random()
            s = s * 0.36 if r.random() < .5 else 1 - s * 0.36
            p = out(s, 0.015 + 0.11 * r.random())
            if p[1] < y + lo:
                continue
            q = 0.012 + 0.014 * r.random()
            B.append(lathe([(q, 0), (q * 0.72, q * 0.9), (q * 0.34, q * 1.0), (q * 0.28, q * 0.7)], 8, cap=False).rot('x', 90).rot('z', r.random() * 90).move(p[0], p[1], 0.05))
        S.add(P(add(B)), 'stone', '#b0b2a8', '#7e8680', (0, 0.4, 0.5), tag=tg, ink=0.6)
        if w == 'drowned':
            for k in range(9):
                p = out(0.30 + 0.40 * k / 8, 0.05 + 0.05 * r.random())
                l = 0.12 + 0.30 * r.random()
                Wd.append(sweep(smooth_path([(p[0], p[1], 0.06), (p[0] + 0.02 * np.sin(k), p[1] - l * .5, 0.075), (p[0] - 0.02 * np.sin(k * 2), p[1] - l, 0.07)], 5), [(-1, -.003), (1, -.003), (1, .003), (-1, .003)], np.stack([np.interp(np.linspace(0, 1, 11), [0, .3, 1], [.012, .022, .004]), np.ones(11)], 1), up=(0, 0, 1)))
            S.add(P(add(Wd)), 'leather', '#4a5a34', '#2e3e2a', shine=0.7, tag=tg, ink=0.6)
        else:
            q = [out(s, 0.09) for s in np.linspace(0.30, 0.74, 9)]
            S.add(P(rope([(a, b - 0.03 * np.sin(i * 2.2), 0.075) for i, (a, b) in enumerate(q)] + [(q[-1][0] + 0.02, y + 1.0, 0.08)], 0.014, 5)), 'straw', '#9a8a68', '#665a44', tag=tg)
    if w == 'pits':
        C = []
        for k in range(34):
            s = (r.random() * 0.22) if r.random() < .5 else 1 - r.random() * 0.22
            p = out(s, 0.02 + 0.12 * r.random())
            l, q = 0.03 + 0.06 * r.random(), 0.008 + 0.010 * r.random()
            C.append(lathe([(q, 0), (q * 0.9, l * .7), (0.0001, l)], 5, crease=0.95).rot('x', 55 + 50 * r.random()).rot('z', r.random() * 360).move(p[0], p[1], 0.045))
        S.add(P(add(C)), 'glass', '#c8a830', p=(0.12,), shine=0.6, tag=tg, ink=0.7)
    if w == 'pyre':                 # the basalt split with violet heat
        G = []
        for k in range(12):
            s = 0.06 + 0.88 * k / 11
            d_, e_ = 0.010 * r.normal(), 0.0035 * r.normal()                       # one crack each, run a little aside as it goes outward and ending in nothing: bent four times they read as letters, N and V (round 4)
            a_ = [out(s + d_ * q * 7 + e_ * np.sin(q * 46), q) for q in np.linspace(0.006, 0.080 + 0.050 * r.random(), 7)]
            G.append(tube([(p[0], p[1], 0.0525) for p in a_], np.array([0.0062, 0.0056, 0.0046, 0.0036, 0.0026, 0.0016, 0.0004]), 5))
        S.add(P(add(G)), 'emit', '#7a48d8', p=(0.9,), tag=tg, shadow=False, ink=0.3)
    if w == 'hive':
        C = []
        for k in range(15):
            s = 0.24 + 0.52 * k / 14
            for j in (0, 1):
                p = out(s + 0.018 * j, 0.045 + 0.066 * j)
                C.append(lathe([(0.030, 0), (0.030, 0.02), (0.021, 0.02), (0.019, 0.006), (0.0001, 0.004)], 6, crease=0.9).rot('x', 90).move(p[0], p[1], 0.05))
        S.add(P(add(C)), 'brass', '#b8882e', '#6e4a1c', (0.05,), shine=0.5, tag=tg, ink=0.8)
        S.add(P(add([lathe([(0.0001, -l), (0.010, -l * .85), (0.006, -l * .4), (0.012, 0)], 8).move(*out(s, 0.0), 0.055) for s, l in ((0.38, 0.13), (0.45, 0.20), (0.58, 0.10))])), 'glass', '#d08a20', p=(0.25,), shine=1.0, tag=tg, ink=0.6)
    if w == 'spire':
        g = []
        for q in (0.012, t - 0.012):
            g.append(tube([(*out(s, q), 0.055) for s in np.linspace(0.005, 0.995, 40)], 0.009, 6))
        for k in range(9):
            p = out(0.26 + 0.48 * k / 8, t + 0.012)
            g.append(ball(0.022, n=9).move(p[0], p[1], 0.03))
        S.add(P(add(g)), 'brass', '#c09a44', '#6e4e24', (0.0,), shine=0.9, tag=tg, ink=0.8)
    if w == 'baths':
        q = []
        for s in (-1, 1):
            q.append(lathe([(0.052, 0), (0.056, 0.03), (0.042, 0.05), (0.040, 0.9), (0.036, 1.70), (0.05, 1.72), (0.062, 1.80), (0.062, 1.83)], 20).move(x + s * (W_ / 2 + t * 0.55), y + 0.03, 0.085))
        S.add(P(add(q)), 'stone', '#cabfae', '#a08c80', (0, 0, 0.1), shine=0.7, tag=tg)
        S.flames.append(air.smoke((x + 0.05, y + H_ + 0.02, RZ - 0.15), 0.16, 0.75, '#c8c4bc', 0.20, 4, 0.12))
    if w == 'foundry':
        S.stains.append((x, top + 0.45, RZ, 0.75, 0.75, '#0c0a0a'))
        S.stains.append((x, top + 1.1, RZ, 0.55, 0.45, '#0c0a0a'))
    if w == 'pyre':
        S.stains.append((x, top + 0.3, RZ, 0.7, 0.6, '#100c12'))
    if w in ('drowned', 'mire'):
        S.stains.append((x, y + 0.3, RZ, 1.0, 0.45, '#26301f'))


def ice(S):
    """the sheet of ice that has run out from under the great door over the flags"""
    S.add(grid(lambda u, v: ((u - .5) * 2.7, 0.006 + 0.022 * np.sin(np.pi * u) * np.sin(np.pi * v) * (1 + 0.7 * noise(np.stack([u * 14, v * 9, 0 * u], -1), 2)) - 0.012 * ((2 * u - 1) ** 2 + (2 * v - 1) ** 2 > 0.72 + 0.3 * noise(np.stack([u * 6, v * 5, 0 * u + 3], -1), 5)) * 2, RZ - 0.95 + v * 1.0), 44, 26), 'sheet', '#74889e', '#566f8c', (0, 0, 0, 0.7), shine=0.5, ink=0.35)
    # the sheet of ice before it ends in feathers, and is cracked where it was walked on: one flat light shape with a cut edge read as spilt milk (round 4)
    fl, rf = [], rng(41)
    for k in range(150):
        a = rf.random() * 6.2832; d = rf.uniform(.66, 1.06) if k % 5 else rf.uniform(0, .6); q = A((np.cos(a) * 1.32 * d, RZ - .45 + np.sin(a) * .49 * d)); l = rf.uniform(.035, .105); a0 = a + rf.normal() * .5
        if q[1] > RZ - .03: continue
        for j in range(3 + int(rf.integers(3))):
            t_ = a0 + (j - 2) * .36; e = q + A((np.cos(t_), np.sin(t_) * .8)) * l * rf.uniform(.6, 1.1); nx = A((-np.sin(t_), np.cos(t_))) * l * .085; m = (q + e) / 2
            fl.append(Mesh([(q[0], .034, q[1]), (m[0] + nx[0], .041, m[1] + nx[1]), (e[0], .030, e[1]), (m[0] - nx[0], .041, m[1] - nx[1])], [[0, 1, 2], [0, 2, 3]], crease=-1))
    fl = add(fl); fl.one(); S.add(fl, 'sheet', '#9ab0c8', '#6c88a8', (0, 0, 0, .6), shine=.5, ink=.40)
    S.add(add([tube(smooth_path([(x0, .032, z0), (x0 + dx * .4 + .03, .033, z0 + dz * .5), (x0 + dx, .032, z0 + dz)], 6), .0022, 4) for x0, z0, dx, dz in ((-.25, RZ - .30, -.46, -.26), (-.42, RZ - .47, .05, -.24), (.10, RZ - .25, .52, -.34), (.36, RZ - .42, .34, .10), (-.02, RZ - .50, .18, -.30))]), 'plain', '#3a4c60', shadow=False, ink=.3)


def sealed_door(S, R, o):
    F = face_place()
    P = lambda m: m.place(*F)
    m = shell.dressing(o, 0.36, 77, 0.10, 0.22, 0.42, sill=False, joint=0.012, bevel=0.03)
    roughen(m, 0.008, 5, 4)
    S.add(P(m), 'stone', '#4a4c56', '#3a3c46', (0.5, 0.4, 0.5))
    # two leaves of black oak: planks, ledges, straps, studs; a hand's breadth ajar would be the end of us
    B = []
    for s in (-1, 1):
        for k in range(4):
            a, b = s * (0.006 + k * 0.2), s * (0.196 + k * 0.2)
            x0, x1 = min(a, b), max(a, b)
            h = 2.95 - (max(abs(a), abs(b)) / 0.8) ** 1.7 * 1.12 + 0.05
            B.append(box(x0 + .003, x1 - .003, 0.02, h, -0.30, -0.22, 0.010, (2, 14, 1), 0.006, k * 7 + s + 5, long='y'))
    S.add(P(add(B)), 'wood', '#2c2320', '#201c1e', (1, 0.0, 0.5, 0.1))
    S.add(P(box(-0.9, 0.9, 0, 3.0, -0.40, -0.32)), 'plain', '#0a0c10', ink=0)
    # the cold light in the gap between them: it comes and goes with the planks' edges and dies toward the head; ruled from top to bottom it read as a white pole (round 4)
    sl = []
    for y0, y1, k in ((.04, .36, 1.0), (.47, .98, .9), (1.02, 1.22, .6), (1.52, 1.97, .55), (2.20, 2.38, .4)):
        yy = np.linspace(y0, y1, 24); e_ = np.sin(np.linspace(0, np.pi, 24)) ** .5; g_ = e_ * k * (0.0007 + 0.0034 * np.clip(0.5 + geo.fbm(np.stack([yy * 5, 0 * yy, 0 * yy + 4], -1), 4, 3), 0, 1)); w_ = 0.0018 * geo.fbm(np.stack([yy * 6, 0 * yy, 0 * yy + 9], -1), 5, 2); sl.append(plate(np.concatenate([np.c_[w_ - g_, yy], np.c_[w_ + g_, yy][::-1]]), 0.004, 0.0).scale(1, 1, -1).move(0, 0, -0.232))
    xx = np.linspace(-0.79, 0.79, 70); h_ = 0.0015 + 0.0075 * np.clip(0.5 + 0.9 * geo.fbm(np.stack([xx * 5, 0 * xx, 0 * xx + 2], -1), 6, 3), 0, 1)
    S.add(P(add([*sl, plate(np.concatenate([np.c_[xx, 0 * xx + 0.008], np.c_[xx, 0.008 + h_][::-1]]), 0.004, 0.0).scale(1, 1, -1).move(0, 0, -0.232)])), 'emit', '#86b4e0', p=(0.46,), shadow=False, ink=0)
    I = []
    for y in (0.42, 1.30, 2.12):
        for s in (-1, 1):
            I.append(plate([(0.02, -0.045), (0.60, -0.045), (0.70, -0.09), (0.77, 0), (0.70, 0.09), (0.60, 0.045), (0.02, 0.045)], 0.016, 0.004).scale(s, 1, -1).move(0, y, -0.20))
            I += [ball(0.020, 0.020, 0.014, 8).move(s * (0.09 + 0.115 * k), y, -0.198) for k in range(6)]
    pr.iron(S, P(add(I)), 0.1, ('#42444e', '#3e3432'), 0.3)
    # chains from ring-bolts in the jambs, crossing; the lock where they meet
    C = []
    ends = [((-0.98, 2.36), (0.98, 0.62)), ((0.98, 2.36), (-0.98, 0.62)), ((-1.0, 1.48), (1.0, 1.44))]
    for k, (a, b) in enumerate(ends):
        C.append(chain((*a, 0.125), (*b, 0.125), 0.135, 0.017, 0.045 + 0.02 * k, k))
        for e in (a, b):
            C += [lathe([(0.052, 0), (0.055, 0.012), (0.030, 0.020), (0.018, 0.03)], 12).rot('x', 90).move(*e, 0.098), tube([(e[0] + np.cos(q) * 0.042, e[1] + np.sin(q) * 0.042, 0.135) for q in np.linspace(0, 6.28, 13)[:-1]], 0.011, 6, closed=True)]
    pr.iron(S, P(add(C)), 0.12, ('#5a5c66', '#54392c'), 0.4, ink=0.75)
    lk = add([rbox(0.30, 0.27, 0.10, 0.03, (4, 4, 2), 0.003, 5), tube([(-0.09, 0.12, 0), (-0.09, 0.22, 0), (0, 0.29, 0), (0.09, 0.22, 0), (0.09, 0.12, 0)], 0.022, 8, smooth=5), box(-0.15, 0.15, -0.012, 0.012, -0.056, 0.056, 0.004).rot('z', 0)])
    pr.iron(S, P(lk.move(0, 1.30, 0.16)), 0.1, ('#565862', '#4e3828'), 0.5)
    S.add(P(add([lathe([(0.016, 0), (0.016, 0.004), (0.0001, 0.004)], 10).rot('x', 90).move(0, 1.31, 0.212), box(-0.006, 0.006, 1.262, 1.31, 0.210, 0.215, 0.001)])), 'plain', '#060506')
    # frost: thick at the sill and seams, spreading over the stones in feathers; hung ice
    rr = rng(77)
    fr, ic = [], []
    for k in range(150):
        an = rr.random() * np.pi
        d = 0.80 + abs(rr.normal()) * 0.13
        q = A((-np.cos(an) * d, max(0.03, np.sin(an) * 2.9 * (0.62 + 0.4 * d))))
        if rr.random() < 0.42:
            q = A(((rr.random() - .5) * 2.1, 0.02 + abs(rr.normal()) * 0.16))
        g = 0.105 if abs(q[0]) > 0.80 or q[1] > 2.7 else -0.205
        l = 0.04 + 0.075 * rr.random()
        a0 = rr.random() * 6.28
        for j in range(3 + int(rr.integers(3))):      # a feather of ice: blades fanned from one root
            a = a0 + (j - 2) * 0.38
            e = q + A((np.cos(a), np.sin(a))) * l * (0.6 + 0.5 * rr.random())
            nx = A((-np.sin(a), np.cos(a))) * l * 0.10
            m = (q + e) / 2
            fr.append(Mesh([(*q, g), (*(m + nx), g + 0.012), (*e, g + 0.003), (*(m - nx), g + 0.012)], [[0, 1, 2], [0, 2, 3]], crease=-1))
    fm = add(fr)
    fm.one()
    S.add(P(fm), 'sheet', '#7e98b4', '#5f7c9e', (0, 0, 0, 0.7), shine=0.6, ink=0.45)
    for k in range(15):
        x = (k / 14 - .5) * 1.5
        yt = 2.95 - (abs(x) / 0.8) ** 1.7 * 1.12
        l = 0.08 + 0.26 * rr.random() ** 2
        ic.append(lathe([(0.0001, -l), (0.007, -l * .6), (0.018, 0), (0.0001, 0.01)], 7).move(x, yt - 0.0, -0.05 + 0.05 * rr.random()))
    S.add(P(add(ic)), 'glass', '#b0cce4', p=(0.14,), shine=0.9, ink=0.7)
    ice(S)
    # the old eye in the keystone, cut long ago and rubbed nearly out
    k = add([plate([(-0.15, 0), (-0.07, 0.055), (0, 0.07), (0.07, 0.055), (0.15, 0), (0.07, -0.055), (0, -0.07), (-0.07, -0.055)], 0.02, 0.006).scale(1, 1, -1).move(0, 3.13, 0.118), ball(0.032, 0.032, 0.02, 12).move(0, 3.13, 0.118)])
    S.add(P(k), 'stone', '#787c88', '#565a66', (0.2, 0.4, 0))
    S.lamp((0, 0.35, RZ - 0.35), '#a8d4ff', 0.55, 0.12, 4, 0.7)
    S.lamp((0, 2.2, RZ - 0.45), '#a8d4ff', 0.28, 0.12, 3, 0.7)
    S.glows.append(((0, 1.35, RZ - 0.3), 0.8, '#7ab0e8', 0.06))


def crypt(S, R):
    W = onwall('right', RX, RZ)
    tg = 'crypt'
    o = shell.arch(2 * CHW, CAH, 'round', 14, CZ, 0)
    m = shell.dressing(o, 0.33, 40, 0.085, 0.3, 0.44, sill=False, joint=0.012, bevel=0.03)
    roughen(m, 0.009, 5, 4)
    S.add(W(m), 'stone', '#8c8270', '#6e665a', (0.5, 0.5, 0.6), tag=tg)
    # the way down: a flight falling away into the wall, lit from the bottom
    Pj = []
    n, x0 = 9, RX + 0.10
    for k in range(n):
        xa = x0 + 0.30 * k
        yy = -0.17 * k
        Pj.append(box(xa, xa + 0.34, yy - 0.5, yy, CZ - CHW - .02, CZ + CHW + .02, 0.012, (2, 2, 8), 0.004, k))
        Pj[-1].V[:, 1] -= 0.02 * np.exp(-((Pj[-1].V[:, 2] - CZ) / 0.25) ** 2) * (Pj[-1].V[:, 1] > yy - 0.05)
    S.add(add(Pj), 'stone', '#8a8070', '#6c6458', (0, 0.4, 0.5), tag=tg)
    for z, nn in ((CZ - CHW - 0.02, 1), (CZ + CHW + 0.02, -1)):
        st, bd = shell.masonry(3.4, 4.6, 'ashlar', int(z * 10))
        f = ((x0, -2.0, z), (1, 0, 0), (0, 1, 0), (0, 0, nn))
        S.add(shell.on(st, *f), 'stone', '#5c5448', '#484038', (0.3, 0.4, 0.6), tag=tg)
        S.add(shell.on(bd, *f), 'mortar', '#2e2a24', tag=tg, ink=0.5)
    S.add(box(x0 + 2.9, x0 + 3.1, -3, 3, CZ - 1, CZ + 1), 'stone', '#8a8070', tag=tg)
    # a barrel vault following the stair down
    v = grid(lambda u, t: (x0 + u * 3.0, CAH - CHW + 0.02 - u * 1.2 + np.sin(t * np.pi) * (CHW - 0.03), CZ - np.cos(t * np.pi) * (CHW - 0.03)), 12, 25)
    S.add(v, 'stone', '#4c453c', '#3a342e', (0.3, 0.4, 0), tag=tg)
    S.add(box(RX + 0.55, x0 + 3.4, 2.9, 3.2, CZ - 1.4, CZ + 1.4), 'plain', '#0a0808')
    S.lamp((x0 + 2.35, -0.55, CZ), '#ff9c48', 2.6, 0.10, 5, 0.3)
    S.lamp((x0 + 1.5, 0.35, CZ), '#ff9c48', 0.5, 0.10, 3, 0.5)
    S.glows.append(((x0 + 1.6, 0.0, CZ), 1.0, '#ff9c48', 0.16))
    # skull and bones on the keystone
    def f(p):
        d = smin(s_ell(p, (0, 0.045, 0), (0.105, 0.10, 0.075)), s_box(p, (0, -0.065, 0.02), (0.058, 0.045, 0.045), 0.02), 0.04)
        for s in (-1, 1):
            d = smax(d, -s_ell(p, (s * 0.042, 0.018, 0.075), (0.030, 0.032, 0.045)), 0.008)
        d = smax(d, -s_ell(p, (0, -0.034, 0.075), (0.013, 0.024, 0.03)), 0.006)
        for k in (-1.5, -.5, .5, 1.5):
            d = smax(d, -s_box(p, (k * 0.024, -0.095, 0.062), (0.0035, 0.03, 0.02)), 0.003)
        return d
    sk = sdf(f, (-0.13, -0.14, -0.05), (0.13, 0.17, 0.11), 0.0085)
    bn = []
    for s in (-1, 1):
        a, b = A((-0.20, s * -0.085 - 0.03, 0.02)), A((0.20, s * 0.085 - 0.03, 0.02))
        bn.append(tube([a, a + (b - a) * .12, (a + b) / 2, b + (a - b) * .12, b], [0.018, 0.013, 0.011, 0.013, 0.018], 8, smooth=3))
        for e, q in ((a, 1), (b, -1)):
            bn += [ball(0.021, n=9).move(e[0] - q * .006, e[1] + d, e[2]) for d in (-.014, .014)]
    ks = box(CZ - 0.19, CZ + 0.19, CAH - 0.02, CAH + 0.42, -0.1, 0.12, 0.025, (4, 4, 2), 0.006, 6)
    S.add(W(ks), 'stone', '#787472', '#746c60', (0.4, 0.4, 0), tag=tg)
    S.add(W(add([sk, add(bn)]).move(CZ, CAH + 0.215, 0.10)), 'stone', '#928e88', '#8e8472', (0, 0.4, 0), tag=tg)
    # the name, cut and gilt in a lintel stone
    S.add(W(box(CZ - 0.98, CZ + 0.62, CAH + 0.50, CAH + 0.94, -0.05, 0.075, 0.02, (12, 3, 1), 0.005, 8)), 'stone', '#827e7a', '#867c6c', (0.4, 0.3, 0), tag=tg)
    t = letters('CRYPTA', 0.24, 0.014, bevel=0.003)
    t.V[:, 0] *= -1       # on this wall x runs away from us: turned so it reads from the nave
    t.V[:, 2] *= -1
    S.add(W(t.move(CZ - 0.18, CAH + 0.605, 0.090)), 'brass', '#caa04a', '#6e4e24', (0.0,), shine=0.6, tag=tg, ink=0.8)
    # the iron gate standing open against the wall; a lantern on its bracket
    G = []
    g0 = CZ + CHW + 0.12
    for k in range(7):
        z = g0 + 0.07 + k * 0.155
        G += [tube([(z, 0.05, 0.13), (z, 2.02, 0.13)], 0.012, 6), lathe([(0.020, 0), (0.014, 0.02), (0.0001, 0.10)], 8).move(z, 2.02, 0.13)]
    for y in (0.16, 1.02, 1.86):
        G.append(box(g0 + 0.02, g0 + 1.05, y - 0.022, y + 0.022, 0.110, 0.150, 0.004))
    pr.iron(S, W(add(G)), 0.22)
    z = CZ - CHW - 0.52
    pr.iron(S, W(add([tube([(z, 2.60, 0.0), (z, 2.62, 0.30), (z, 2.60, 0.36)], 0.012, 6, smooth=3), tube([(z, 2.35, 0.0), (z, 2.48, 0.14), (z, 2.61, 0.22)], 0.010, 6, smooth=3)])), 0.15)
    pr.lantern(S, (RX - 0.35, 2.32, z), 2.60, k=0.9, s=0.95, ry=30)


def tomb(S, R):
    """a knight on his chest, the arcade round it with a mourner in each arch, a hound at his feet; a dry rose left on him"""
    x0, x1, z0, z1, h = -5.25, -4.30, 7.95, 9.85, 0.82
    xc = (x0 + x1) / 2
    pal = ('#827e7a', '#847a6c')
    S.add(box(x0 - 0.10, x1 + 0.10, 0, 0.12, z0 - 0.10, z1 + 0.10, 0.02, (4, 1, 8), 0.005, 3), 'stone', *pal, (0.3, 0.4, 0.4))
    S.add(box(x0 - 0.07, x1 + 0.07, h - 0.07, h + 0.03, z0 - 0.07, z1 + 0.07, 0.028, (5, 2, 10), 0.004, 4), 'stone', '#88847f', '#8a8070', (0, 0.4, 0.4))
    S.add(box(x0 + 0.10, x1 - 0.09, 0.1, h - 0.05, z0 + 0.09, z1 - 0.10), 'stone', '#6a6254', '#544e44', (0, 0.4, 0.4))
    for side in (0, 1):
        L = z1 - z0 if side == 0 else x1 - x0
        n = 6 if side == 0 else 3
        ho = [shell.arch(L / n * 0.66, 0.50, 'pointed', 12, L * (k + .5) / n, 0.17) for k in range(n)]
        m = plate([(0, 0.11), (L, 0.11), (L, h - 0.06), (0, h - 0.06)], 0.07, 0.012, ho)
        f = ((x1, 0, z0), (0, 0, 1), (0, 1, 0), (-1, 0, 0)) if side == 0 else ((x0, 0, z0), (1, 0, 0), (0, 1, 0), (0, 0, 1))
        S.add(m.place(*f), 'stone', *pal, (0.2, 0.4, 0.3))
        for k in range(n):         # a hooded mourner, hands in sleeves
            g = lambda p: smin(smin(s_cap(p, (0, 0.05, 0), (0, 0.27, 0), 0.062, 0.042), s_ell(p, (0, 0.355, 0.004), (0.036, 0.045, 0.036)), 0.02), s_cap(p, (-0.035, 0.24, -0.02), (0.03, 0.215, -0.045), 0.02, 0.018), 0.015)
            q = sdf(g, (-0.1, 0, -0.09), (0.1, 0.42, 0.08), 0.014)
            S.add(q.move(L * (k + .5) / n + 0.006 * (k % 3 - 1), 0.17, 0.075).place(*f), 'stone', '#868280', '#847a6c', (0, 0.4, 0.4))
    y = h + 0.03
    def eff(p):
        z = p[..., 2]
        d = s_cap(p, (0, 0.13, 0.55), (0, 0.13, 1.10), 0.155, 0.135)          # trunk
        d = smin(d, s_ell(p, (0, 0.15, 0.66), (0.20, 0.12, 0.16)), 0.05)
        for s in (-1, 1):
            d = smin(d, s_cap(p, (s * 0.075, 0.11, 1.10), (s * 0.075, 0.09, 1.66), 0.082, 0.052), 0.03)
            d = smin(d, s_cap(p, (s * 0.075, 0.09, 1.66), (s * 0.085, 0.17, 1.70), 0.045, 0.03), 0.02)
            d = smin(d, s_cap(p, (s * 0.195, 0.15, 0.56), (s * 0.20, 0.13, 0.86), 0.055, 0.046), 0.02)
            d = smin(d, s_cap(p, (s * 0.20, 0.13, 0.86), (s * 0.02, 0.30, 0.74), 0.044, 0.030), 0.02)
        d = smin(d, s_cap(p, (0, 0.30, 0.74), (0, 0.39, 0.62), 0.032, 0.014), 0.012)      # hands joined
        d = smin(d, s_ell(p, (0, 0.17, 0.33), (0.095, 0.105, 0.115)), 0.03)                # head in its mail
        d = smin(d, s_box(p, (0, 0.05, 0.30), (0.17, 0.045, 0.12), 0.03), 0.02)            # pillow
        d = smin(d, s_cap(p, (-0.10, 0.27, 0.80), (-0.10, 0.17, 1.50), 0.017, 0.012), 0.008)
        d = smin(d, s_ell(p, (0, 0.075, 1.80), (0.15, 0.075, 0.075)), 0.02)                # the hound
        d = smin(d, s_ell(p, (0.13, 0.11, 1.755), (0.052, 0.045, 0.05)), 0.02)
        return d
    m = sdf(eff, (-0.32, 0, 0.12), (0.32, 0.45, 1.9), 0.018)
    S.add(m.move(xc, y, z0), 'stone', '#b4aa96', '#6e6b69', (0, 0.4, 0))
    S.add(add([tube([(xc + 0.05, y + 0.31, z0 + 0.95), (xc + 0.07, y + 0.30, z0 + 1.08), (xc + 0.05, y + 0.27, z0 + 1.22)], 0.005, 5), ball(0.022, 0.018, 0.022, 8, 0.004).move(xc + 0.05, y + 0.315, z0 + 0.93)]), 'food', '#5e2a26', '#3e3420', (0.3, 0.2))


def candles(S, R):
    # the stands before the piers
    for s, x, z in ((-1, -1.10, RZ - 1.62), (1, 1.02, RZ - 1.62)):      # two more stood further out until 2026-12-24: the way past the stone table is theirs who walk there
        far = z > 10
        I = [tube([(x, 0.10, z), (x, 1.02, z)], 0.017, 8), lathe([(0.02, 0.46), (0.034, 0.49), (0.034, 0.51), (0.02, 0.54)], 14).move(x, 0, z)]
        for a in np.radians((100, 220, 340)):
            I.append(tube([(x, 0.30, z), (x + np.cos(a) * 0.10, 0.16, z + np.sin(a) * 0.10), (x + np.cos(a) * 0.24, 0.02, z + np.sin(a) * 0.24), (x + np.cos(a) * 0.29, 0.015, z + np.sin(a) * 0.29)], [0.013, 0.012, 0.011, 0.014], 7, smooth=4))
        for a in np.linspace(0, np.pi, 4)[:-1]:
            I.append(tube([(x - np.cos(a) * 0.24, 1.0, z - np.sin(a) * 0.24), (x, 0.97, z), (x + np.cos(a) * 0.24, 1.0, z + np.sin(a) * 0.24)], 0.009, 6, smooth=3))
        I.append(tube([(x + np.cos(a) * 0.24, 1.0, z + np.sin(a) * 0.24) for a in np.linspace(0, 6.2832, 31)[:-1]], 0.010, 6, closed=True))
        rr = rng(int(z * 10) + s)
        for k in range(7):
            a = k * 1.0472
            q = (x, z) if k == 6 else (x + np.cos(a) * 0.24, z + np.sin(a) * 0.24)
            y = 1.03 if k == 6 else 1.01
            I.append(lathe([(0.0001, 0), (0.026, 0.002), (0.030, 0.012), (0.0001, 0.008)], 12).move(q[0], y - 0.006, q[1]))
            pr.candle(S, q[0], y, q[1], 0.07 + 0.13 * rr.random(), 0.012, lit=k != 3 if far else k == 5, seed=k + 9 * s + 20 + far * 50)
        pr.iron(S, add(I), 0.18)
        if not far:
            S.lamp((x, 1.32, z), '#ffb060', 0.22, 0.10, 4, 0.5)
        S.glows.append(((x, 1.2, z), 0.6, '#ffae5c', 0.05 if far else 0.02))
    # one or two on the flags between the doors below, in their own wax
    rr = rng(17)
    for x in (-4.86, -3.71, -2.53, 1.42, 2.53, 3.71, 4.84):
        for j in range(1 + int(rr.integers(2))):
            px, pz = x + (j - .3) * 0.07, RZ - 0.32 - 0.10 * rr.random()
            pr.candle(S, px, 0.012, pz, 0.08 + 0.16 * rr.random(), 0.016, seed=int(x * 10) + j + 90)
            S.add(lathe([(0.0001, 0.010), (0.03, 0.009), (0.05, 0.002), (0.052, 0)], 14, wear=0.010, seed=j, cap=False).move(px, 0.006, pz), 'food', '#b8a982', '#94845e', (0.05, 0.5), ink=0.6)
        S.lamp((x, 0.32, RZ - 0.40), '#ffbc78', 0.10, 0.05, 2, 1.0, gi=False)


def corona(S, c, r):
    """the iron crown of lights on its chain: a band cut like a wall with towers, a candle at each"""
    x, y, z = c
    I = [grid(lambda u, v, q=q: (x + np.cos(u * 6.2832) * (r + q), y + v * 0.14, z + np.sin(u * 6.2832) * (r + q)), 120, 3) for q in (0.0, 0.012)]
    I += [tube([(x + np.cos(a) * (r + .006), y + k, z + np.sin(a) * (r + .006)) for a in np.linspace(0, 6.2832, 73)[:-1]], 0.013, 6, closed=True) for k in (0, 0.14)]
    n = 12
    for k in range(n):
        a = k / n * 6.2832 + 0.13
        px, pz = x + np.cos(a) * (r + .01), z + np.sin(a) * (r + .01)
        I.append(lathe([(0.034, -0.05), (0.052, -0.03), (0.050, 0.17), (0.062, 0.18), (0.062, 0.205), (0.02, 0.205)], 12).move(px, y, pz))
        I.append(ball(0.022, n=9).move(px, y - 0.07, pz))
        pr.candle(S, px, y + 0.20, pz, 0.15 + 0.07 * (k * 7 % 5) / 5, 0.020, seed=k + 200, lit=k in (1, 3, 6, 8, 11))
    for k in range(4):
        a = k * np.pi / 2 + 0.55
        I.append(tube([(x + np.cos(a) * r, y + 0.14, z + np.sin(a) * r), (x, y + 1.7, z)], 0.008, 5))
    I.append(ball(0.06, 0.075, 0.06, 12).move(x, y + 1.72, z))
    I.append(chain((x, y + 1.78, z), (x, 14.5, z), 0.12, 0.013))
    pr.iron(S, add(I), 0.12, ('#54545c', '#5a3c2a'), 0.3, ink=0.8)
    S.glows.append(((x, y + 0.3, z), 1.2, '#ffb060', 0.02))


def hangings(S, R):
    """either side of the great window, wool that the sisters worked: a cross with drops, a key with a crown; faded, mended"""
    for s, c, dev in ((-1, '#5e2020', 'cross'), (1, '#243250', 'key')):
        x, y1, y0 = s * 3.55, 10.6, 6.75
        w = 1.15
        fz = lambda xx, yy: RZ - 0.14 - 0.035 * np.sin((xx - x) * 13 + 0.6) * np.clip((y1 - yy) / 2.5, 0.15, 1) - 0.02 * np.sin((xx - x) * 5 + yy)
        def f(u, v):
            xx = x + (u - .5) * w
            yy = y1 - v * (y1 - y0) - 0.30 * np.maximum(0, 1 - np.abs(u - .5) * 4 % 1.0 * 1.0) * 0 - (v > 0.999) * 0.0
            yy = np.where(v > 0.94, yy - 0.20 * (0.5 - np.abs(((u * 3) % 1) - 0.5)) * 2 * (v - .94) / .06, yy)
            return xx, yy, fz(xx, yy)
        S.add(thick(grid(f, 70, 60, T=lambda u, v: (v * 3.8, u * w, 0 * u)), 0.01), 'cloth', c, None, (0, 90, 0.1, 0.18), shine=0.05)
        def on(poly, col_, dz=0.012, kind='cloth'):
            m = plate(A(poly, float), 0.002)
            # subdivide by draping a fine grid cut to the outline
            import shapely.geometry as sg, shapely
            pg = sg.Polygon(poly).buffer(0)
            b = pg.bounds
            n = max(2, int((b[2] - b[0]) / 0.045)), max(2, int((b[3] - b[1]) / 0.07))
            V, F = [], []
            for i in range(n[0]):
                for j in range(n[1]):
                    q = pg.intersection(sg.box(b[0] + (b[2] - b[0]) * i / n[0], b[1] + (b[3] - b[1]) * j / n[1], b[0] + (b[2] - b[0]) * (i + 1) / n[0], b[1] + (b[3] - b[1]) * (j + 1) / n[1]))
                    for g in getattr(q, 'geoms', [q]):
                        if g.area > 1e-7 and hasattr(g, 'exterior'):
                            v, t = earcut([A(g.exterior.coords)[:-1]])
                            F.append(t + len(V))
                            V += v.tolist()
            V = A(V)
            m = Mesh(np.c_[V[:, 0] + x, V[:, 1], fz(V[:, 0] + x, V[:, 1]) - dz], np.concatenate(F), np.c_[V[:, 1], V[:, 0], 0 * V[:, 0]], crease=-1)
            S.add(m, kind, col_, None, (0, 90, 0.1, 0.1), shine=0.05, ink=0.8)
        gd = '#9a7c3c'
        bd = 0.07
        on([(-w / 2 + bd, y0 + .3), (-w / 2 + bd + .035, y0 + .3), (-w / 2 + bd + .035, y1 - .16), (w / 2 - bd - .035, y1 - .16), (w / 2 - bd - .035, y0 + .3), (w / 2 - bd, y0 + .3), (w / 2 - bd, y1 - .125), (-w / 2 + bd, y1 - .125)], gd)
        if dev == 'cross':
            on([(-.06, 7.5), (.06, 7.5), (.06, 9.15), (.34, 9.15), (.34, 9.27), (.06, 9.27), (.06, 9.85), (-.06, 9.85), (-.06, 9.27), (-.34, 9.27), (-.34, 9.15), (-.06, 9.15)], gd)
            for dx, dy in ((-.22, 8.6), (.22, 8.6), (-.22, 8.05), (.22, 8.05)):
                on([(dx, dy + .14), (dx + .05, dy), (dx + .03, dy - .06), (dx - .03, dy - .06), (dx - .05, dy)], '#8a2a22')
        else:
            a = np.linspace(0, 6.2832, 25)[:-1]
            ring = np.concatenate([np.stack([np.cos(a) * .19, 9.35 + np.sin(a) * .19], 1), [(.19, 9.35)], [(.10, 9.35)], np.stack([np.cos(-a) * .10, 9.35 + np.sin(-a) * .10], 1)])
            on(ring, gd)
            on([(-.045, 7.55), (.26, 7.55), (.26, 7.68), (.17, 7.68), (.17, 7.80), (.26, 7.80), (.26, 7.93), (.045, 7.93), (.045, 9.17), (-.045, 9.17)], gd)
            on([(-.24, 9.68), (.24, 9.68), (.28, 9.98), (.12, 9.84), (0, 10.03), (-.12, 9.84), (-.28, 9.98)], gd)
        pr.wood(S, tube([(x - w / 2 - .10, y1 + .02, RZ - .15), (x + w / 2 + .10, y1 + .02, RZ - .15)], 0.028, 9), pr.OAK)
        S.add(add([ball(0.05, n=12).move(x + q * (w / 2 + .13), y1 + .02, RZ - .15) for q in (-1, 1)]), 'brass', '#9a7a38', '#5e4422', (0.1,))
        S.add(tube([(x - w / 2, y1 + .04, RZ - .15), (x, y1 + .42, RZ - .06), (x + w / 2, y1 + .04, RZ - .15)], 0.010, 5), 'straw', '#8a7a52')


def seen(d):
    """the church as the game shows it: each world's living view laid behind its opening, by the numbers in room.json"""
    from PIL import Image
    import bake as BK
    J = json.load(open(os.path.join(d, 'room.json')))
    W = json.load(open(os.path.join(BK.ROOT, 'data/worlds.json')))
    im = Image.open(os.path.join(d, 'room.webp')).convert('RGBA')
    k = J['pic_scale']
    bg = Image.new('RGBA', im.size, (8, 6, 5, 255))
    for t, q in J['spots'].items():
        if 'open' not in q:
            continue
        ox, oy, w, h = q['open']
        w_ = W.get(t[5:]) or W.get('worlds', {}).get(t[5:])
        for r in w_['rooms']:
            f = os.path.join(BK.ROOT, 'assets/art/hub/vistas', r + '.webp')
            if os.path.exists(f):
                v = Image.open(f).convert('RGBA')
                z = h * k * 1.04 / v.height
                v = v.resize((int(v.width * z), int(v.height * z)))
                a = (v.width - w * k) // 2
                bg.paste(v.crop((a, 0, a + w * k, h * k)), (int((ox + OX) * k), int((oy + OY) * k)))
                break
    bg.alpha_composite(im)
    bg.convert('RGB').save(os.path.join(BK.CACHE, 'church_seen.png'))
    bg.convert('RGB').resize((1920, 1200), Image.LANCZOS).save(os.path.join(BK.CACHE, 'church_seen.jpg'), quality=92)


def bake(S, im, d):
    """the game's files: the picture with the doorways cut clear, and each door's and the crypt's shape"""
    from PIL import Image, ImageFilter, ImageDraw
    import bake as BK
    x0, y0, sc, W, H = S.view
    tg = S.g['tag']
    ids = {t: i for i, t in enumerate(S.tags)}
    op = np.isin(tg, [i for t, i in ids.items() if t.startswith('opens_')])
    if 'abbot' in getattr(S, 'figs', {}):
        pass
    soft = np.asarray(Image.fromarray((op * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5 * sc)), np.float32) / 255
    # the jambs' shade lies a little way in over the living view, so it stands behind the wall and not on it
    dist = cv2.distanceTransform((op * 255).astype(np.uint8), cv2.DIST_L2, 5) / sc
    soft = soft * (1 - 0.62 * np.exp(-dist / 5.5))
    Image.fromarray(np.dstack([np.asarray(im), ((1 - soft) * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(d, 'room.webp'), quality=93, method=5, exact=True)
    story = json.load(open(os.path.join(BK.ROOT, 'data/story.json')))['order']
    lo = lambda m: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((SW, SH), Image.BILINEAR), np.float32) / 255 > 0.5
    spots = {}
    opl = lo(op)
    for t in ['door_' + w for w in story] + ['crypt']:
        m = tg == ids[t]
        if t != 'crypt':
            m = m | (tg == ids['opens_' + t[5:]])
        m = lo(m)
        up_ = t[5:] in dict(UPPER)
        see = m & opl if t != 'crypt' else m & False
        if up_:         # what shows of a gallery door through the parapet's arches is not part of its shape
            yb = int(S.stage((0, GY + 0.62, GZ))[1]) + OY
            m[yb:] = False
        ys, xs = np.nonzero(m)
        if len(xs) < 50:
            print('  no', t)
            continue
        if t != 'crypt':        # the door's own shape, its gaps closed: not a hull, which cut across the wall and the parapet
            k_ = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))
            q = cv2.morphologyEx(np.pad(m.astype(np.uint8), 20), cv2.MORPH_CLOSE, k_)
            cs, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            q[:] = 0
            cv2.drawContours(q, [max(cs, key=cv2.contourArea)], -1, 1, -1)
            q = cv2.morphologyEx(q, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
            m = q[20:-20, 20:-20] > 0
            ys, xs = np.nonzero(m)
        hl = BK.hull(np.stack([xs, ys], 1))
        ys, xs = np.nonzero(m | see)
        a0, b0, a1, b1 = max(0, xs.min() - 14), max(0, ys.min() - 14), min(SW, xs.max() + 15), min(SH, ys.max() + 15)
        m = m.astype(np.float32)
        BK.outline(m).crop((a0, b0, a1, b1)).save(os.path.join(d, 'hover', t + '.png'), optimize=True)
        fl = np.zeros(m.shape + (4,), np.uint8)
        # the shadow on a door not open yet: its frame dimmed, the way through it black (run_ui.gd lays it on)
        sh = np.maximum(m * 0.60, see * 1.0) if t != 'crypt' else m
        fl[..., 3] = np.asarray(Image.fromarray((sh * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.6)))
        Image.fromarray(fl).crop((a0, b0, a1, b1)).save(os.path.join(d, 'fill', t + '.png'), optimize=True)
        spots[t] = {'poly': [[round(x - OX, 1), round(y - OY, 1)] for x, y in hl], 'at': [float(a0 - OX), float(b0 - OY)], 'size': [int(a1 - a0), int(b1 - b0)]}
        if t != 'crypt':
            oy, ox = np.nonzero(see)
            spots[t]['open'] = [float(ox.min() - OX - 1), float(oy.min() - OY - 1), int(ox.max() - ox.min() + 3), int(oy.max() - oy.min() + 3)]
    json.dump({'room': 'church', 'still': 'room.webp', 'size': [SW, SH], 'pic_scale': int(sc), 'spots': spots}, open(os.path.join(d, 'room.json'), 'w'), indent=1)
    seen(d)
    print('baked church', im.size, len(spots), 'spots')


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
