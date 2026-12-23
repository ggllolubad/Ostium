"""The nine houses of the green, the gate and the wall: same places, sizes, doors, windows and name boards as the yard has always
had (town3d.js B.*), built again in the round. Each has its own stone, its own repairs and its own small story."""
from build import *
WARM = []; PALE = '#b8ad93'; GABLE = lambda w, h, rise: [(-w, 0), (w, 0), (w, h), (0, h + rise), (-w, h)]
def bend_sag(h, rise, z0, z1, k=.10):
    def f(p):
        t = np.clip((p[..., 1] - h) / rise, 0, 1); q = np.sin(np.pi * np.clip((p[..., 2] - z0) / (z1 - z0), 0, 1)); p = p.copy(); p[..., 1] -= k * t * q; return p
    return f

def church(az, r, yaw):
    """tall pale ashlar, gable to the yard: the great portal in four orders with saints in its jambs, seven more in a gallery over it,
    the rose; the bell tower at its left shoulder. The left upper wall was rebuilt after a fall; ivy has the tower's foot; candles
    and small offerings are left on the steps."""
    S.house = 1; b = Frame(az, r, yaw, 11, 1, .018); w, h, rise, d = 5.6, 11, 6.5, 14; f = Wall(b, 'ASHLAR', GABLE(w, h, rise), seed=11, p1=.5, depth=.5); pl = f.pl
    # ---- the portal: four orders of pointed arches, each on its own shaft, stepping back into the wall
    st = .45; W0, H0 = 2.6, 4.6 - st; cols = ['#b3a88e', '#c0b69c', '#aaa086', '#c6bca2']; exs = [.95, .70, .45, .20]; ot = lambda ex: outline(0, 0, W0 + ex * 2, H0 + ex * .95 + st, 'pointed', 14)
    f.hole(ot(1.15)); g = Polygon(ot(1.15)); prof = [(1.15, .10), (.95, -.02), (.70, -.18), (.45, -.34), (.20, -.50), (.0, -.66)]
    for i in range(5):
        ex0, o0 = prof[i]; ex1, o1 = prof[i + 1]; w0, h0 = W0 + ex0 * 2, H0 + ex0 * .95 + st; ring = ex0 - ex1; arch_stones(pl, 0, 0, W0 + ex1 * 2, H0 + ex1 * .95 + st, 'pointed', ring, o0, ['#b9ae95', '#a99e84', '#c3b99f', '#a89d83', '#bdb399'][i], 17 - i, 30 + i, jh=.42, longshort=False, inner=0, keyk=1.0, ch=.03 if i else .02)
        # a roll in the angle of each order: the shaft below, the moulding over, a capital between
        if i < 4:
            ww, hh = W0 + ex1 * 2 + .02, H0 + ex1 * .95 + st; o = outline(0, 0, ww, hh, 'pointed', 14); R = ww * .95; vs = hh - math.sqrt(R * R - (R - ww / 2) ** 2); arc = [pl.P(x, y, o0 - .05) for x, y in o[2:] if y >= vs - .01]; tube(b, arc, .055, 'DRESSED', cols[i], 2, 8, caps=False)
            for sg in (-1, 1):
                x = sg * ww / 2; tube(b, [pl.P(x, st + .16, o0 - .05), pl.P(x, vs - .24, o0 - .05)], .055, 'DRESSED', cols[i], 2, 9); lathe(b, pl.P(x, st, o0 - .05), [(.10, 0), (.10, .06), (.075, .09), (.085, .13), (.055, .17)], 'DRESSED', cols[i], n=12)
                lathe(b, pl.P(x, vs - .28, o0 - .05), [(.056, 0), (.066, .02), (.056, .05), (.075, .13), (.115, .22), (.115, .28)], 'STATUE', cols[i], n=12, warp=lambda P: np.stack([P[..., 0] * (1 + .12 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 6) * np.clip(P[..., 1] * 8, 0, 1)), P[..., 1], P[..., 2] * (1 + .12 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 6) * np.clip(P[..., 1] * 8, 0, 1))], -1))
        if i == 1:   # dog-tooth round the second order
            ww, hh = W0 + (ex0 + ex1), H0 + (ex0 + ex1) / 2 * .95 + st; o = np.array(outline(0, 0, ww, hh, 'pointed', 20)[2:]); s_ = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(o, axis=0).T))]); pid = S.part('STATUE', 1, '#cdc3a8')
            for q in np.arange(.12, s_[-1], .21):
                u, v = np.interp(q, s_, o[:, 0]), np.interp(q, s_, o[:, 1]); c = A(*pl.P(u, v, o0 + .055)); e = .075; k = [A(*pl.P(u + a, v + z, o0 - .005)) for a, z in ((-e, 0), (0, -e), (e, 0), (0, e))]; b.add(pid, [[k[j], k[(j + 1) % 4], c] for j in range(4)], None, L=None)
    # the lintel and the tympanum: the Porter at a half-open door, an angel kneeling either side
    y0 = 3.56 + .0; pl.block(-W0 / 2 - .02, W0 / 2 + .02, y0 - .26, y0, -.98, -.60, '#b9af96', ch=.03, L=None) if 0 else pl.block(-W0 / 2 - .02, W0 / 2 + .02, y0 - .26, y0, -.98, -.60, '#b9af96', ch=.03); ty = Polygon(outline(0, 0, W0, H0 + st, 'pointed', 14)).intersection(shapely.box(-3, y0, 3, 9)); flat(b, S.part('DRESSED', 2, '#a49a82', 0, .1), ty, pl.P(0, 0, -.80), pl.eu, pl.ev)
    q = Sub(b, pl.P(0, y0 + .0, -.70), 0); tube(b, [pl.P(.27 * math.cos(a), y0 + .50 + .44 * math.sin(a), -.76) for a in np.linspace(0, 6.283, 26)], .035, 'GOLD', line=2, n=7, caps=False); saint(b, pl.P(0, y0 + .06, -.70), .92, 0, 77, 'keys', '#c0b69e', halo=True, res=.022)
    for sg in (-1, 1):
        c = pl.P(sg * .72, y0 + .02, -.70); q = Sub(b, c, yaw=-sg * 40); f_ = lambda P: smin(smin(smin(cap3(P, (0, .02, 0), (0, .22, 0), .13, .085), cap3(P, (0, .10, -.02), (0, .06, -.16), .08, .05), .04), ell(P, (0, .345, -.03), (.045, .058, .05)), .02), cap3(P, (0, .24, -.04), (0, .28, -.15), .03, .02), .02); sdf(q, f_, (-.2, -.02, -.24), (.2, .44, .16), .017, 'STATUE', '#bfb59d', 2)
        for k in range(5): a = 1.9 + k * .22; quad(b, S.part('STATUE', 1, '#c4baa2'), pl.P(sg * .74, y0 + .22, -.75), pl.P(sg * (.74 + .34 * math.sin(a - 1.2)), y0 + .20 + .34 * math.cos(a - 1.75), -.76), pl.P(sg * (.74 + .34 * math.sin(a - 1.02)), y0 + .20 + .34 * math.cos(a - 1.57), -.76), pl.P(sg * .74, y0 + .27, -.75), L=None)
    # the doors stand open on the nave
    dz = .98; op = [(-W0 / 2, 0), (W0 / 2, 0), (W0 / 2, y0 - .26), (-W0 / 2, y0 - .26)]
    for s_ in (-1, 1): leaf(b, pl, 0, st + .01, W0, y0 - .28 - st, 'rect', s_, W0 / 2 - .02, 72, depth=dz, seed=5 + s_, col='#5e4530', straps=(.16, .52, .86))
    church_in(b, pl, st)
    # ---- the gallery of the seven
    v0, hh = 6.35, 2.0; kinds = ['book', 'sword', 'staff', 'keys', 'church', 'cross', 'cup']
    for k in range(7):
        u = -3.6 + k * 1.2; o = outline(u, v0, .80, hh * .98, 'round'); f.hole(o); arch_stones(pl, u, v0, .80, hh * .98, 'round', .13, .05, '#b8ad93', 9, 60 + k, jh=.40, longshort=False); quad(b, S.part('DARK', 0, '#16130f'), pl.P(u - .5, v0 - .1, -.49), pl.P(u + .5, v0 - .1, -.49), pl.P(u + .5, v0 + hh, -.49), pl.P(u - .5, v0 + hh, -.49)); corbel(b, pl, u, v0 + .03, .62, .30, '#a89e86', .26); saint(b, pl.P(u, v0 + .03, -.02), 1.60, (k - 3) * 3, 300 + k, kinds[k], ['#a89e88', '#b2a78e', '#a0977f', '#b6ac94', '#a69b84', '#aea38b', '#a29880'][k], hood=k in (0, 2, 5), res=.030)
        box(b, None, pl.P(u - .60, v0 - .10, -.02), pl.P(u + .60, v0 - .02, .10), '#b0a58c', ch=.02)
    for v, t, o in ((v0 + hh + .22, .15, .13), (v0 - .30, .13, .11)): [pl.block(-4.75 + k * .95, -4.75 + (k + 1) * .95 - .012, v, v + t, -.1, o + .01 * (k % 3), '#b5aa90', ch=.03) for k in range(10)]
    # ---- the rose: twelve lights round a hub, cusped rings, a deep moulded rim
    c, R = 11.4, 2.0; ro = outline(0, c - R, 2 * R, 2 * R, 'circle'); ro = [(R * math.cos(a), c + R * math.sin(a)) for a in np.linspace(0, 6.283, 48, endpoint=False)]; f.hole(ro)
    n = 26; rr = rng(8)
    for k in range(n):
        a0, a1 = k / n * 6.2832 + .004, (k + 1) / n * 6.2832 - .004
        for (ra, rb, o, cc) in ((R, R + .20, .02, '#a59a81'), (R + .17, R + .42, .09, '#b9ae94')): po = Polygon([(ra * math.cos(a), c + ra * math.sin(a)) for a in (a0, (a0 + a1) / 2, a1)] + [(rb * math.cos(a), c + rb * math.sin(a)) for a in (a1, (a0 + a1) / 2, a0)]); pl.slab(S.part('DRESSED', 2, tuple(np.array(hexc(cc)) * (.86 + .28 * rr.random()))), po, -.2, o + .012 * rr.random())
    tube(b, [pl.P((R + .19) * math.cos(a), c + (R + .19) * math.sin(a), .07) for a in np.linspace(0, 6.283, 60)], .045, 'DRESSED', '#c0b59b', 2, 7, caps=False); T_ = '#968c76'; P = lambda rad, a, o=-.17: pl.P(rad * math.cos(a), c + rad * math.sin(a), o)
    for k in range(12):
        a = k / 12 * 6.2832; tube(b, [P(.60, a), P(1.34, a)], .046, 'DRESSED', T_, 2, 7); lathe(b, P(1.32, a), [(.07, -.04), (.075, 0), (.05, .05)], 'DRESSED', T_, n=8, line=1); a2 = a + math.pi / 12; m = 9; tube(b, [P(1.34 + .33 * math.sin(q) ** .8, a + (a2 - a) * 2 * (1 - math.cos(q)) / 2) for q in np.linspace(0, math.pi, m)], .040, 'DRESSED', T_, 2, 6, caps=False); cx, cy = 1.80 * math.cos(a), 1.80 * math.sin(a); tube(b, [pl.P(cx + .145 * math.cos(q), c + cy + .145 * math.sin(q), -.17) for q in np.linspace(0, 6.283, 14)], .028, 'DRESSED', T_, 1, 6, caps=False)
    for rad, t in ((.60, .055), (.24, .035)): tube(b, [P(rad, a) for a in np.linspace(0, 6.283, 34)], t, 'DRESSED', T_, 2, 7, caps=False)
    for k in range(6): a = k / 6 * 6.283 + .26; tube(b, [P(.24, a), P(.60, a)], .026, 'DRESSED', T_, 1, 6)
    pal = ['#cf8a3e', '#d6a252', '#b0602c', '#c99440', '#8c3a2a', '#66788e']
    for k in range(12):   # painted glass, each light its own colour, the petals warmest
        a0, a1 = k / 12 * 6.2832, (k + 1) / 12 * 6.2832; seg = lambda ra, rb, m=5: [(ra * math.cos(a), c + ra * math.sin(a)) for a in np.linspace(a0, a1, m)] + [(rb * math.cos(a), c + rb * math.sin(a)) for a in np.linspace(a1, a0, m)]; flat(b, S.part('ROSE', 0, pal[k % 6], 0, .2, .78), seg(.60, 1.45), pl.P(0, 0, -.22), pl.eu, pl.ev); flat(b, S.part('ROSE', 0, pal[(k * 5 + 2) % 6], 1, .2, .72), seg(1.45, 2.0), pl.P(0, 0, -.22), pl.eu, pl.ev)
        if k % 2 == 0: a1 = (k + 2) / 12 * 6.2832; flat(b, S.part('ROSE', 0, pal[(k // 2 + 1) % 6], 1, .2, .85), seg(.24, .60), pl.P(0, 0, -.22), pl.eu, pl.ev)
    flat(b, S.part('ROSE', 0, '#d8452a', 0, .2, .7), [(.24 * math.cos(a), c + .24 * math.sin(a)) for a in np.linspace(0, 6.283, 16, endpoint=False)], pl.P(0, 0, -.22), pl.eu, pl.ev)
    b.lamp((0, 11.4, -1.9), '#f0a050', 7.5, 1.25)
    # a small light in the gable's head, a carved cross-slab over the rose
    f.hole(outline(0, 14.35, .5, 1.1, 'pointed')); arch_stones(pl, 0, 14.35, .5, 1.1, 'pointed', .16, .04, PALE, 7, 71, jh=.3); quad(b, S.part('DARK', 0, '#0c0c12'), pl.P(-.4, 14.2, -.4), pl.P(.4, 14.2, -.4), pl.P(.4, 15.6, -.4), pl.P(-.4, 15.6, -.4)); [pl.block(-.26, .26, 14.45 + k * .19, 14.50 + k * .19, -.30, -.10, '#54483a', 'TIMBER') for k in range(5)]
    # the plinth, two steps out from the wall
    r = rng(5)
    for sg in (-1, 1):
        x = W0 / 2 + 1.0; 
        while x < w - .05: L = .7 + .5 * r.random(); x1 = min(w, x + L); pl.block(sg * x, sg * (x1 - .012), 0, .62, -.1, .16, tuple(np.array(hexc('#a1977e')) * (.8 + .35 * r.random())), ch=.03, p1=.9); pl.block(sg * x, sg * (x1 - .012), .62, .78, -.1, .10, tuple(np.array(hexc('#b0a58c')) * (.85 + .25 * r.random())), ch=.05, p1=.9); x = x1
    # the four saints of the jambs on their corbels under canopies
    for i, u in enumerate((-3.75, -2.80, 2.80, 3.75)): corbel(b, pl, u, .95, .66, .34, '#aca188', .36); saint(b, pl.P(u, .95, .19), 2.0, -u * 3, 20 + i, ['staff', 'book', 'keys', 'sword'][i], ['#aca28a', '#b4a990', '#a89e86', '#b0a58c'][i], hood=i == 0, res=.034); canopy(b, pl, u, 3.08, .74, .62, '#8f866f', .42)
    f.done(); quoins(pl, w, 1, .8, h, PALE, 15, .42); 
    banner(b, pl, -4.55, 11.2, .74, 3.3, off=.24, seed=3); banner(b, pl, 4.45, 11.2, .74, 3.3, off=.24, seed=4)
    # sides, roof, coping, the cross
    ls, rs = side_walls(b, 'ASHLAR', w, h, 0, d, 14, rise)
    for z in (1.8, 5.3, 8.8, 12.25): window(rs, z, 3.4, 1.15, 5.2, 'pointed', 2, .20, PALE, 1, 'none', int(z * 3), rm=False, d=1); [window(ls, z, 3.4, 1.15, 5.2, 'pointed', 2, .20, PALE, 1, 'none', int(z * 5), rm=False, d=1)] if z > 5 else None
    ls.done(); rs.done(); roof(b, w, h, rise, 0, d, 'SLATE', .30, .0, .15, 11, verge='stone', vcol='#a89d86', ob=.2); b_ = b; pl.block(-.45, .45, h + rise - .25, h + rise + .28, -.40, .14, '#b3a88f', ch=.05); gcross(b, (0, h + rise + .28, .1), 2.0, 1.25, r=.058); [weed(b, (sg * (w + .16) * (1 - q), h - .02 + (rise + .2) * q + .16, .05), i + 300, .34) for i, (sg, q) in enumerate(((-1, .22), (-1, .55), (1, .34), (1, .37), (1, .74)))]; [mossclump(b, (sg * (w + .16) * (1 - q), h - .02 + (rise + .2) * q + .10, .1), .15, i + 60, .3) for i, (sg, q) in enumerate(((-1, .20), (-1, .42), (1, .31), (1, .62), (1, .80), (-1, .78)))]; crow(b, (1.35, h + rise * .795 + .02, .05), 200, 21); crow(b, (.32, h + rise + .28, .05), 30, 22)
    # the right corner: stepped buttresses with a crocketed pinnacle
    buttress(b, w - .1, w + .95, -.55, .65, [(4.5, 0), (9.0, .28), (11.2, .52)], 'ASHLAR', 31, facing='x+'); buttress(b, w - .62, w + .32, -1.0, .1, [(4.3, 0), (8.6, .30), (11.2, .56)], 'ASHLAR', 37, facing='z-')
    pinnacle(b, w - .12, -.02, 11.2, .36, 1.5, 2.6)
    for z in (3.55, 7.05, 10.5): [buttress(b, *( (w, w + .8) if sg > 0 else (-w - .8, -w)), z - .3, z + .3, [(6, 0), (10.2, .35)], 'ASHLAR', 50 + int(z * 3), facing='x+' if sg > 0 else 'x-') for sg in (-1, 1) if sg > 0 or z > 4]
    tower(b, w)
    # ---- the steps, hollowed in the middle by feet; what people leave on them
    for k, (dz_, hh, ww) in enumerate(((2.4, .15, 4.4), (1.6, .30, 4.0), (.8, .45, 3.6))):
        x = -ww; rr = rng(90 + k)
        while x < ww - .05:
            L = .75 + .55 * rr.random(); x1 = min(ww, x + L); x1 = ww if ww - x1 < .35 else x1; mid = abs((x + x1) / 2) < 1.2; box(b, None, (x + .006, hh - .30, -dz_ - .02 * rr.random()), (x1 - .006, hh - (.018 if mid else 0) - .008 * rr.random(), -dz_ + .84), tuple(np.array(hexc('#a89d84')) * (.82 + .34 * rr.random())), ch=.028, line=3, p1=.5, seed=int(rr.integers(9999))); x = x1
    box(b, S.part('DRESSED', 2, '#8f856e'), (-W0 / 2 - .3, .30, -.1), (W0 / 2 + .3, .445, 1.2)); r = rng(17)
    for x, z, y in ((-3.2, -1.95, .15), (-3.05, -1.85, .15), (-2.9, -2.02, .15), (2.75, -1.1, .30), (2.92, -1.2, .30), (3.1, -1.95, .15), (3.25, -2.05, .15), (-3.0, -1.15, .30), (3.02, -1.05, .30)): candle(b, (x, y, z), .05 + .12 * r.random(), .026, .42, 2.1, int(x * 100))
    basket(b, (3.55, .15, -1.95), 5, .16, .15, 'apple', False); 
    for (x, y, v) in ((0, 1.2, 4.0),): b.stain((x, v, -.1), (2.2, .8, .5), (.55, .5, .46), .5)
    nameboard(b, 0, 5.42, 3.1, .66, -.10, 'The Church', 'cross'); b.lamp((0, 5.3, -1.6), '#ffb060', 6.5, .42, 0)
    b.lamp((-3.4, 1.0, -2.7), '#ffb060', 10.5, 1.35); b.lamp((3.4, 1.0, -2.7), '#ffb060', 10.5, 1.2); b.lamp((0, 8.6, -4.2), '#e8b070', 11, .62)
    post(b, (4.55, 0, -3.1), 1, arm=-1); sweepings(b)
    return b, h + rise + 2.6, (0, -2.4)
def sweepings(b): broom(b, (-4.9, .02, -.75), (-4.62, 1.5, -.15))
def pinnacle(b, x, z, y, s, h1, h2, col='#aca189'):
    box(b, None, (x - s - .05, y - .12, z - s - .05), (x + s + .05, y + .06, z + s + .05), col, ch=.03); box(b, None, (x - s, y, z - s), (x + s, y + h1, z + s), col, ch=.03)
    for (o, n, eu) in (((x, y, z - s), (0, 0, -1), (1, 0, 0)), ((x + s, y, z), (1, 0, 0), (0, 0, 1)), ((x - s, y, z), (-1, 0, 0), (0, 0, 1))): pl = Plane(b, o, eu, n); pl.slab(S.part('DARK', 1, '#2a2620'), outline(0, .25, s * .8, h1 * .62, 'pointed', 7), -.01, .006); g = Polygon([(-s * 1.06, h1 - .12), (s * 1.06, h1 - .12), (0, h1 + .55)]); pl.slab(S.part('STATUE', 2, col), g, -.05, .06)
    a = [(x - s, z - s), (x + s, z - s), (x + s, z + s), (x - s, z + s)]; pid = S.part('STATUE', 2, col); ap = (x, y + h1 + h2, z); b.add(pid, [[(*a[k][:1], y + h1, a[k][1]), (a[(k + 1) % 4][0], y + h1, a[(k + 1) % 4][1]), ap] for k in range(4)], None)
    for k in range(4):
        for t in np.linspace(.12, .84, 6): c = (a[k][0] * (1 - t) + x * t, y + h1 + h2 * t - .03, a[k][1] * (1 - t) + z * t); lathe(b, c, [(.001, 0), (.055 * (1.2 - t * .6), .03), (.04, .07), (.001, .10)], 'STATUE', col, n=7, line=1)
    lathe(b, (x, y + h1 + h2 - .08, z), [(.02, 0), (.10, .06), (.05, .13), (.075, .19), (.001, .30)], 'STATUE', col, n=9)
def tower(b, w):
    tx0, tx1, TH, z0, z1 = -w - 4.0, -w + .05, 13.2, .2, 4.2; tw = tx1 - tx0; xm = (tx0 + tx1) / 2; rect = lambda L: [(0, 0), (L, 0), (L, TH), (0, TH)]; f = Wall(b, 'ASHLAR', rect(tw), (tx0, 0, z0), (1, 0, 0), (0, 0, -1), seed=81, p1=.85, col=(.90, .90, .93)); s1 = Wall(b, 'ASHLAR', rect(z1 - z0), (tx0, 0, z0), (0, 0, 1), (-1, 0, 0), seed=84, p1=.9, col=(.90, .90, .93)); s2 = Wall(b, 'ASHLAR', rect(z1 - z0), (tx1, 0, z0), (0, 0, 1), (1, 0, 0), seed=86, col=(.90, .90, .93)); pl = f.pl; u0 = tw / 2
    for q in (f, s1, s2):
        L = tw if q is f else z1 - z0
        for du in (-.78, .78):
            u = L / 2 + du; o = outline(u, 9.85, .92, 2.45, 'pointed'); q.hole(o); arch_stones(q.pl, u, 9.85, .92, 2.45, 'pointed', .17, .04, PALE, 9, int(91 + du * 3 + q.seed), jh=.34); q.pl.block(u - .62, u + .62, 9.72, 9.85, -.2, .10, PALE, ch=.03)
            for k in range(6): y = 10.0 + k * .34; c = q.pl; quad(b, S.part('PLANK', 2, '#4c4033', .4), c.P(u - .46, y, -.08), c.P(u + .46, y, -.08), c.P(u + .46, y + .22, -.30), c.P(u - .46, y + .22, -.30)) if k < 5 or 1 else None
        for k in range(int(L / .42)): q.pl.block(.10 + k * .42, .30 + k * .42, TH - .62, TH - .34, -.1, .17, '#a99e85', 'STATUE', ch=.03)
        [q.pl.block(k * L / 5, (k + 1) * L / 5 - .012, TH - .34, TH, -.1, .24, '#b1a68d', ch=.03) for k in range(5)]; [q.pl.block(k * L / 5, (k + 1) * L / 5 - .012, 9.30, 9.44, -.1, .10, '#b1a68d', ch=.03) for k in range(5)]
        [q.pl.block(k * L / 5, (k + 1) * L / 5 - .012, 0, .72, -.1, .15, '#958b75', ch=.03, p1=1.) for k in range(5)]
    window(f, u0, 4.4, .62, 1.55, 'pointed', 2, .17, PALE, 1, 'candle', 9, mull=False); doorway(f, u0, 1.15, 2.35, 'pointed', PALE, .24, 9, 88); d = Plane(b, pl.P(u0, 0, -.32), pl.eu, pl.n); leaf(b, pl, u0, .02, 1.15, 2.35, 'pointed', -1, 1.12, 0, .30, 6, '#4e3d2c')
    window(s1, 2, 5.0, .6, 1.3, 'pointed', 2, .17, PALE, 1, 'candle', 10, mull=False); [q.done() for q in (f, s1, s2)]; quoins(pl, 0, -1, .75, TH - .7, PALE, 92, .42); quoins(pl, tw, 1, .75, TH - .7, PALE, 93, .42)
    # the bell showing behind the louvres where two have dropped out
    # the dial: gilt numerals on blue, a stone rim, the hands at ten past one
    c = pl.P(u0, 8.2, 0); N = 900; im = Image.new('RGBA', (N, N), (32, 44, 70, 255)); dr = ImageDraw.Draw(im); g = (206, 166, 84); from scipy.ndimage import gaussian_filter; dr.ellipse([14, 14, N - 14, N - 14], outline=g, width=16); dr.ellipse([N * .19, N * .19, N * .81, N * .81], outline=g, width=8); ft = ImageFont.truetype(FONT, 118)
    for k, t in enumerate(('XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')):
        a = k / 12 * 6.2832; L = Image.new('RGBA', (300, 300), (0, 0, 0, 0)); q = ImageDraw.Draw(L); bb = q.textbbox((0, 0), t, font=ft); q.text((150 - (bb[0] + bb[2]) / 2, 150 - (bb[1] + bb[3]) / 2), t, font=ft, fill=g, stroke_width=3, stroke_fill=g); L = L.rotate(-k * 30, resample=Image.BICUBIC); im.alpha_composite(L, (int(N / 2 + math.sin(a) * N * .385 - 150), int(N / 2 - math.cos(a) * N * .385 - 150)))
    for k in range(16): a = k / 16 * 6.283; dr.polygon([(N / 2 + math.cos(a - .1) * 60, N / 2 + math.sin(a - .1) * 60), (N / 2 + math.cos(a) * (250 if k % 2 == 0 else 150), N / 2 + math.sin(a) * (250 if k % 2 == 0 else 150)), (N / 2 + math.cos(a + .1) * 60, N / 2 + math.sin(a + .1) * 60)], fill=(150, 112, 54))
    _, gg = oakpanel(N, N, 3); im = worn(im, gg); R = .84; t = S.part('CLOCK', 2, p0=tex(im)); al = np.linspace(0, 6.2832, 41); b.add(t, [[c + A(0, 0, -.03), c + A(R * math.cos(al[k]), R * math.sin(al[k]), -.03), c + A(R * math.cos(al[k + 1]), R * math.sin(al[k + 1]), -.03)] for k in range(40)], [[(.5, .5), (.5 + .5 * math.cos(al[k]), .5 + .5 * math.sin(al[k])), (.5 + .5 * math.cos(al[k + 1]), .5 + .5 * math.sin(al[k + 1]))] for k in range(40)], L=None)
    for k in range(20): a0, a1 = k / 20 * 6.2832 + .006, (k + 1) / 20 * 6.2832 - .006; pl.slab(S.part('DRESSED', 2, tuple(np.array(hexc(PALE)) * (.86 + .25 * ((k * 7) % 5) / 5))), Polygon([(u0 + rad * math.cos(a), 8.2 + rad * math.sin(a)) for rad, a in ((R, a0), (R, a1), (R + .24, a1), (R + .24, a0))]), -.1, .10)
    H = lambda a, L, w_: b.add(S.part('GOLD', 2), [[c + A(math.sin(a) * L, math.cos(a) * L, -.075), c + A(math.cos(a) * w_ - math.sin(a) * .12, -math.sin(a) * w_ - math.cos(a) * .12, -.07), c + A(-math.cos(a) * w_ - math.sin(a) * .12, math.sin(a) * w_ - math.cos(a) * .12, -.07)]], None, L=None); H(math.radians(60), .70, .05); H(math.radians(35), .46, .065); lathe(Sub(b, c + A(0, 0, -.08), pitch=-90), (0, 0, 0), [(.07, 0), (.06, .03), (.001, .05)], 'GOLD', n=10); b.lamp((xm, 7.0, -2.2), '#d8b880', 4.6, .5)
    # the spire
    spire(b, (xm, 2.2), 3.15, TH + .02, 5.9, 4, 'SLATE', math.pi / 4, .24, 9); gcross(b, (xm, TH + 5.85, 2.2), 1.2, .85, r=.04); tube(b, [(xm - .0, TH + 5.9, 2.2)] * 2, .01) if 0 else None
    ivy(b, pl, .2, 1.7, 7.5, 7, 5)
    crow(b, (tx0 + .4, TH + .26, z0 - .2), 200, 3); crow(b, (tx0 + 1.1, TH + .26, z0 - .22), 30, 4)
def ivy(b, pl, u0, u1, h, n, seed, col='#34492e'):
    """ivy climbing: stems on the wall, leaves over them, thinning upward"""
    r = rng(seed)
    for k in range(n):
        x = u0 + (u1 - u0) * r.random(); y = 0; pts = [pl.P(x, 0, .02)]; H = h * (.35 + .65 * r.random())
        while y < H: y += .22; x += (r.random() - .5) * .22; pts.append(pl.P(x, y, .025)); [leafclump(b, pl.P(x + (r.random() - .5) * .34, y + (r.random() - .5) * .2, .05), .12 * (1.25 - y / H * .6), int(15 * (1.25 - y / H)), int(r.integers(99999)), col, .10, 1, tuple(np.array(pl.n) * 1.6))]
        tube(b, pts, list(np.linspace(.022, .006, len(pts))), 'BARK', line=1, n=5)
@inside
def church_in(b, pl, y):
    """the nave behind the doors: piers and arches going away to the altar, its candles, three tall lights with the night behind them"""
    d = 12.55; fl = [];
    for i in range(16):
        for j in range(8): x0 = -4.8 + j * 1.2; z = 1.0 + i * .8; box(b, None, (x0 + .01, y - .12, z), (x0 + 1.19, y - .004 * ((i * 3 + j) % 3), z + .79), ['#8a7c62', '#76705f', '#93866a'][(i * 5 + j * 3) % 3], 'FLAG', ch=.01, line=2)
    w = S.part('ASHLAR', 2, (.86, .80, .70), 0, 0, seed=7)
    for sg in (-1, 1): quad(b, w, (sg * 4.9, y, .6), (sg * 4.9, y, d), (sg * 4.9, 9, d), (sg * 4.9, 9, .6))
    f = Wall(b, 'ASHLAR', [(-4.9, y), (4.9, y), (4.9, 10), (-4.9, 10)], (0, 0, d), (1, 0, 0), (0, 0, -1), seed=8, p1=0, col=(.86, .80, .70), top=0)
    for u, hh, c in ((-1.15, 4.0, '#5a78b0'), (0, 4.9, '#c89a3c'), (1.15, 4.0, '#a8503c')): o = outline(u, 2.2, .82, hh, 'pointed'); f.hole(o); flat(b, S.part('ROSE', 0, c, 0, .2, .55), o, (0, 0, d + .12), (1, 0, 0), (0, 1, 0)); arch_stones(f.pl, u, 2.2, .82, hh, 'pointed', .14, .04, '#b0a284', 9, 3, longshort=False); quad(b, S.part('EMIT', 0, c, .55), (u - .6, 2, d + .35), (u + .6, 2, d + .35), (u + .6, 7.4, d + .35), (u - .6, 7.4, d + .35))
    f.done()
    for z in (3.4, 6.4, 9.4):
        for sg in (-1, 1):
            x = sg * 2.35; lathe(b, (x, y, z), [(.46, 0), (.46, .18), (.36, .28), (.30, .40), (.30, 4.2), (.38, 4.3), (.34, 4.4), (.52, 4.7), (.52, 4.85)], 'DRESSED', '#a4967a', n=16, seed=int(z)); [tube(b, [(x + .32 * math.cos(a), y + .4, z + .32 * math.sin(a)), (x + .32 * math.cos(a), y + 4.3, z + .32 * math.sin(a))], .07, 'DRESSED', '#ab9d80', 1, 6) for a in (0, 1.57, 3.14, 4.71)]; tube(b, [(x, y + 4.8 + 2.4 * math.sin(t), z + 1.5 - 1.5 * math.cos(t)) for t in np.linspace(0, math.pi, 12)], .22, 'DRESSED', '#a4967a', 2, 8); candle(b, (sg * 2.0, y + 1.35, z - .28), .16, .02, .6, 3.2, int(z), kind=3); tube(b, [(sg * 2.1, y + 1.33, z - .1), (sg * 2.0, y + 1.33, z - .28)], .012, 'IRON', n=5)
        tube(b, [(x_, 9.6 - .26 * abs(x_), z) for x_ in np.linspace(-4.8, 4.8, 9)], .14, 'TIMBER', '#4a3626', 2, 6)
    quad(b, S.part('PLANK', 1, '#3a2a1e', .3), (-4.9, 9.7, .6), (4.9, 9.7, .6), (4.9, 9.7, d), (-4.9, 9.7, d))
    for k in range(3): box(b, None, (-1.9 + k * .15, y + k * .15 - .02, 10.1 + k * .35), (1.9 - k * .15, y + (k + 1) * .15 - .02, d), '#a8997c', ch=.02)
    box(b, None, (-1.0, y + .43, 11.2), (1.0, y + 1.40, 12.0), '#9a2f28', 'CLOTH', ch=.02); box(b, None, (-1.06, y + 1.38, 11.15), (1.06, y + 1.46, 12.02), '#d8ccac', 'CLOTH', ch=.01); gcross(b, (0, y + 1.5, 11.75), .8, .5, r=.026)
    for x in (-.8, -.55, .55, .8): candle(b, (x, y + 1.46, 11.5), .30, .022, .5, 4.5, int(x * 30), kind=3); 
    b.lamp((0, 5.4, 2.6), '#ffb866', 9, 1.9); b.lamp((0, 3.4, 9.5), '#ffb866', 9, 1.7); b.lamp((0, 2.3, -.35), '#ffb464', 6.5, .95)
    for k in range(3):   # benches either side of the way
        for sg in (-1, 1): box(b, None, (sg * .85, y + .38, 4.4 + k * 1.3), (sg * 2.0, y + .44, 4.7 + k * 1.3), OAK2, 'TIMBER'); box(b, None, (sg * .88, y, 4.45 + k * 1.3), (sg * .96, y + .40, 4.68 + k * 1.3), OAK2, 'TIMBER')

def scriptorium(az, r, yaw):
    """honey sandstone, tall and narrow: two lancets over a low door, light in them late. The sill of the right-hand one has been burnt by
    a fallen lamp; books left to air on a bench; a skin stretched to dry"""
    S.house = 2; b = Frame(az, r, yaw, 21, 2); w, h, rise, d = 3, 6.4, 3.2, 9; b.bend = bend_sag(h, rise, 0, d, .12); f = Wall(b, 'SAND', GABLE(w, h, rise), seed=21); pl = f.pl; C = '#c0ae84'
    for u in (-1.6, 1.6):
        window(f, u, 1.4, .92, 3.85, 'pointed', 2, .20, C, 1, 'none', int(u * 7) + 30, rm=False, n=11, mull=False); tracery(b, pl, u, 1.4, .92, 3.85, '#b3a27c'); R = .92 * .95; o = [(x, y) for x, y in outline(u, 1.4, 1.42, 4.16, 'pointed', 12)[2:]]; tube(b, [pl.P(x, y, .10) for x, y in o if y > 4.0], .055, 'DRESSED', '#c8b68c', 2, 7); [lathe(b, pl.P(u + sg * .71, 3.96, .10), [(.03, 0), (.085, .03), (.075, .10), (.05, .13)], 'STATUE', '#c0ae84', n=8) for sg in (-1, 1)]
    doorway(f, 0, 1.12, 2.3, 'round', C, .26, 9, 23, leaves=1, swing=86, hinge=-1); tube(b, [pl.P(.92 * math.cos(a), 1.74 + .92 * math.sin(a), .10) for a in np.linspace(.12, math.pi - .12, 14)], .05, 'DRESSED', '#c8b68c', 2, 7)
    o = [(.40 * math.cos(a), 7.40 + .40 * math.sin(a)) for a in np.linspace(0, 6.283, 24, endpoint=False)]; f.hole(o); wheelwin(b, pl, 0, 7.40, .40, C, 24)
    [box(b, None, (-.75 - .0, k * .0, -.42 - .0), (.75, .13, .1), '#a89a7a', ch=.03) for k in range(1)]; f.done(); quoins(pl, w, 1, .5, h, '#c6b790', 25, .42, .60, .36); quoins(pl, -w, -1, .5, h, '#c6b790', 26, .42, .60, .36)
    plinth(pl, -w, w, .5, '#8f8468', 27, [(-.6, .6)]); ls, rs = side_walls(b, 'SAND', w, h, 0, d, 22, rise)
    for q in (ls, rs): [window(q, z, 2, .8, 2.8, 'pointed', 2, .17, C, 1, 'none', int(z * 9), rm=False, mull=False) for z in (2, 4.5, 7)]; q.done()
    for z in (.45, 3.25, 5.75, 8.4): [buttress(b, *((w, w + .55) if sg > 0 else (-w - .55, -w)), z - .26, z + .26, [(2.2, 0), (4.2, .24)], 'SAND', int(220 + z * 7), '#b0a27e', 'x+' if sg > 0 else 'x-') for sg in (-1, 1)]
    roof(b, w, h, rise, 0, d, 'SLATE', .42, .0, .16, 21, verge='stone', vcol='#a8976f'); scriptorium_in(b, w, d)
    # the bellcote, its bell, the rope that goes in through the gable
    y = h + rise - .35; q = Wall(b, 'SAND', [(-.55, y), (.55, y), (.55, y + 1.65), (0, y + 2.25), (-.55, y + 1.65)], (0, 0, .12), seed=29, p1=.3); o = outline(0, y + .5, .62, 1.05, 'round'); q.hole(o); arch_stones(q.pl, 0, y + .5, .62, 1.05, 'round', .12, .03, C, 7, 28, jh=.25); q.done(); q2 = Wall(b, 'SAND', [(-.55, y), (.55, y), (.55, y + 1.65), (0, y + 2.25), (-.55, y + 1.65)], (0, 0, .72), (1, 0, 0), (0, 0, 1), seed=30); q2.hole(o); q2.done(); [quad(b, S.part('SAND', 2, p0=99, seed=31), (s * .55, y, .12), (s * .55, y, .72), (s * .55, y + 1.65, .72), (s * .55, y + 1.65, .12)) for s in (-1, 1)]
    for sg in (-1, 1): slates(b, (sg * .72, y + 1.50, 0), (0, 0, 1), (-sg * .72, .79, 0), [(0, 0), (.86, 0), (.86, 1.07), (0, 1.07)], 'SLATE', .28, .22, .2, seed=33 + sg)
    bell(b, (0, y + .62, .42), .21, .34); rope(b, [(.0, y + .64, .36), (.05, y + .2, .02), (.07, y - .25, -.05), (.07, y - .42, .10)], .010); crow(b, (-.1, y + 2.26, .3), 160, 7)
    # Lucan's lantern on its bracket; a skin laced in its frame; the bench of books; a water butt
    lanternbox(b, (-2.05, 2.62, -.62), .10, .22, 1.25, 5.4, hang=(-2.05, 2.93, -.62)); tube(b, [(-2.45, 2.95, .02), (-2.05, 2.96, -.66)], .013, 'IRON', n=5); tube(b, [(-2.45, 2.55, .02), (-2.2, 2.75, -.36), (-2.13, 2.94, -.52)], .010, 'IRON', n=5)
    skinframe(b, (1.72, 0, -.42)); bench(b, 1.0, 2.5, -1.55, -1.22, .46, 7); books(b, (1.25, .46, -1.38), 3); books(b, (1.62, .46, -1.40), 5, False); candle(b, (2.2, .46, -1.38), .11, .028, .7, 2.6, 5); barrel(b, (2.55, 0, -.45), 9, .88, .30, open_='WATER')
    sack(b, (-.98, 0, -.42), 8, .55, .22, 'coal'); cat(b, (.62, .13, -.30), 200, 2, '#2e2c30')
    nameboard(b, 0, 5.52, 2.6, .60, -.02, 'Scriptorium', 'quill'); bracket_sign(b, w - .28, 3.30, 'quill'); post(b, (2.2, 0, -2.6), 3); b.lamp((0, 4.6, -1.5), '#ffb464', 4.5, .40)
    b.stain((1.6, 1.5, -.05), (.5, .4, .3), (.4, .36, .34), .6)
    return b, h + rise + 2, (0, -1.5)
def bell(b, p, r, h): lathe(b, p, [(r * .98, 0), (r, .012), (r * .86, h * .12), (r * .66, h * .35), (r * .56, h * .65), (r * .46, h * .88), (r * .2, h), (.001, h * 1.01)], 'PAINT', '#7a6236', n=20); box(b, None, (p[0] - r * 1.6, p[1] + h + .02, p[2] - .05), (p[0] + r * 1.6, p[1] + h + .12, p[2] + .05), DARKOAK, 'TIMBER'); tube(b, [(p[0], p[1] + .06, p[2]), (p[0], p[1] - .05, p[2])], [.012, .03], 'IRON', n=6)
def wheelwin(b, pl, u, v, R, col, seed, n=8, glow=.42, ring=.17):
    P = lambda rad, a, o=-.15: pl.P(u + rad * math.cos(a), v + rad * math.sin(a), o); rr = rng(seed); m = max(9, int(R * 26))
    for k in range(m): a0, a1 = k / m * 6.2832 + .012, (k + 1) / m * 6.2832 - .012; pl.slab(S.part('DRESSED', 2, tuple(np.array(hexc(col)) * (.84 + .3 * rr.random()))), Polygon([(u + rad * math.cos(a), v + rad * math.sin(a)) for rad, a in ((R, a0), (R, a1), (R + ring, a1), (R + ring, a0))]), -.2, .04 + .012 * rr.random())
    for k in range(n): a = k / n * 6.2832; tube(b, [P(R * .24, a), P(R, a)], .020 + R * .012, 'DRESSED', '#9a8e74', 2, 6)
    tube(b, [P(R * .24, a) for a in np.linspace(0, 6.283, 16)], .022, 'DRESSED', '#9a8e74', 2, 6, caps=False); o = [(u + R * math.cos(a), v + R * math.sin(a)) for a in np.linspace(0, 6.283, 28, endpoint=False)]; glass(b, pl, o, 0, glow, '#ffbe6c', -.20); quad(b, S.part('EMIT', 0, '#a8622c', .8, house=S.house + 100), pl.P(u - R, v - R, -.9), pl.P(u + R, v - R, -.9), pl.P(u + R, v + R, -.9), pl.P(u - R, v + R, -.9))
def plinth(pl, u0, u1, h, col, seed, gaps=(), off=.09):
    r = rng(seed); x = u0
    while x < u1 - .02:
        L = .6 + .6 * r.random(); x1 = min(u1, x + L); 
        for a, e in gaps:
            if x < a < x1: x1 = a
            if a - .001 <= x < e: x1 = e; break
        if not any(a - .001 <= x < e for a, e in gaps): pl.block(x + .005, x1 - .005, 0, h, -.1, off + .02 * r.random(), tuple(np.array(hexc(col)) * (.8 + .36 * r.random())), ch=.035, p1=1.)
        x = x1
def books(b, p, seed=1, stack=True):
    r = rng(seed); y = p[1]; C = ['#6a2c24', '#3a4a38', '#6a543a', '#2f3c54', '#80683e']
    for k in range(4 if stack else 3): w, d, t = .20 + .07 * r.random(), .15 + .05 * r.random(), .035 + .03 * r.random(); q = Sub(b, (p[0], y, p[2]), yaw=(r.random() - .5) * 40); c = C[int(r.integers(5))]; box(q, None, (-w / 2, 0, -d / 2), (w / 2, t, d / 2), c, 'PAINT', line=2, ch=.004); box(q, None, (-w / 2 + .012, .006, -d / 2 - .003), (w / 2 - .012, t - .006, d / 2 - .01), '#cbbd96', 'PARCH', line=1, ch=.002); y += t
def skinframe(b, p):
    x, y, z = p; q = Sub(b, p, pitch=12); [beam(q, (sx * .62, 0, 0), (sx * .58, 1.42, 0), .06, .06, OAK2, up=(0, 0, 1)) for sx in (-1, 1)]; [beam(q, (-.66, yy, 0), (.66, yy, 0), .06, .06, OAK2) for yy in (.10, 1.36)]
    o = [(-.44, .22), (-.05, .15), (.42, .24), (.36, .55), (.40, .82), (.44, 1.20), (.10, 1.26), (-.14, 1.22), (-.43, 1.24), (-.35, .82), (-.40, .52)]; s = Polygon(o).buffer(.03, join_style=1); flat(q, S.part('PARCH', 3), s, (0, 0, -.01), (1, 0, 0), (0, 1, 0), L=.2)
    for (u, v) in o: e = (u * 1.36, v) if abs(u) > .3 else (u, 1.34 if v > .7 else .12); tube(q, [(u, v, -.01), (*e, -.03)], .005, 'SACK', '#b39a66', 1, 4)
@inside
def scriptorium_in(b, w, d):
    hall(b, w - .42, 6.2, .5, d - .4, '#a98c5c', y=.0)
    for z in (6.9,):
        for q in range(5): yy = .4 + q * .55; box(b, None, (-1.7, yy, z), (1.7, yy + .04, z + .35), OAK, 'TIMBER'); x = -1.65; r = rng(40 + q)
        for q in range(5):
            yy = .44 + q * .55; x = -1.65; r = rng(40 + q)
            while x < 1.55: t, hh = .05 + .05 * r.random(), .26 + .16 * r.random(); box(b, None, (x, yy, z + .03), (x + t, yy + hh, z + .28), ['#7a3226', '#40563c', '#7a603e', '#34466a', '#94783f', '#5a2a3a'][int(r.integers(6))], 'PAINT', line=1, ch=.004); x += t + (.004 if r.random() < .88 else .14)
        [box(b, None, (x - .04, 0, z - .02), (x + .04, 3.2, z + .36), OAK2, 'TIMBER') for x in (-1.72, 0, 1.72)]
    for sg in (-1, 1): box(b, None, (sg * .75 - .35 * (sg > 0) * 0, .74, 3.4), (sg * 1.75, .80, 4.2), OAK2, 'TIMBER'); box(b, None, (sg * .8, 0, 3.5), (sg * .9, .75, 4.1), OAK2, 'TIMBER'); candle(b, (sg * 1.0, .80, 3.7), .18, .022, .8, 4, 3 + sg, kind=3); books(b, (sg * 1.35, .80, 3.8), 9 + sg)
    b.lamp((-1.6, 3.4, 2.2), '#ffb45e', 7.5, 2.1); b.lamp((1.6, 3.4, 2.2), '#ffb45e', 7.5, 2.1); b.lamp((0, 1.9, 3.2), '#ffb45e', 7, 1.4)
def hall(b, w, h, z0, z1, wall='#a07a50', y=0, floor='#5a4430', ceil='#3e2c1e', mat='PAINT'):
    p = S.part(mat, 1, wall, 1, 0); quad(b, p, (-w, y, z1), (w, y, z1), (w, h, z1), (-w, h, z1)); [quad(b, p, (s * w, y, z0), (s * w, y, z1), (s * w, h, z1), (s * w, h, z0)) for s in (-1, 1)]; quad(b, S.part('PLANK', 1, floor, .22), (-w, y + .02, z0 - .4), (w, y + .02, z0 - .4), (w, y + .02, z1), (-w, y + .02, z1)); quad(b, S.part('PLANK', 1, ceil, .26), (-w, h, z0), (w, h, z0), (w, h, z1), (-w, h, z1)); [beam(b, (-w, h - .12, z), (w, h - .12, z), .16, .2, DARKOAK, line=2) for z in np.arange(z0 + .6, z1, 1.4)]

def sacristy(az, r, yaw):
    """small, dark red sandstone with pale corners: a wheel window, an iron-bound door open on red hangings and a gilt reliquary, the votive
    stand ablaze. The left corner was struck by a cart and clamped with iron."""
    S.house = 3; b = Frame(az, r, yaw, 31, 3); w, h, rise, d = 2.2, 5, 2.6, 7; b.bend = bend_sag(h, rise, 0, d, .10); f = Wall(b, 'RED', GABLE(w, h, rise), seed=31); pl = f.pl; C = '#b7ab8f'
    o = [(.56 * math.cos(a), 3.95 + .56 * math.sin(a)) for a in np.linspace(0, 6.283, 32, endpoint=False)]; f.hole(o); wheelwin(b, pl, 0, 3.95, .56, C, 34, 10, .5, .19)
    doorway(f, 0, 1.15, 2.3, 'round', C, .27, 9, 33, leaves=1, swing=86, hinge=-1, lcol='#54402e'); f.done(); quoins(pl, w, 1, .45, h, '#bdb196', 35, .40, .56, .34); quoins(pl, -w, -1, .45, h, '#bdb196', 36, .40, .56, .34); plinth(pl, -w, w, .45, '#7a5a50', 37, [(-.58, .58)])
    for y in (1.5, 2.6): pl.block(-w - .03, -w + .55, y, y + .06, .0, .055, (1, 1, 1), 'IRON', ch=.008); lathe(b, pl.P(-w + .50, y + .0, .055), [(.045, 0), (.045, .06)], 'IRON', n=8)
    ls, rs = side_walls(b, 'RED', w, h, 0, d, 32, rise); [ (window(q, z, 1.8, .6, 1.5, 'round', 2, .16, C, 1, 'none', 38 + i, mull=False, rm=False), [tube(b, [q.pl.P(z - .2 + k * .2, 1.8, .03), q.pl.P(z - .2 + k * .2, 3.3, .03)], .014, 'IRON', n=5) for k in range(3)], q.done()) for i, (q, z) in enumerate(((ls, 2.5), (rs, 4.5)))]
    roof(b, w, h, rise, 0, d, 'SLATE', .40, .38, .18, 31, vcol='#4a3828'); sacristy_in(b, w, d)
    # the pentice over the relic table on its iron brackets
    slates(b, (-2.2, 2.04, -.82), (1, 0, 0), (0, .28, .82), [(0, 0), (1.52, 0), (1.52, .87), (0, .87)], 'SLATE', .24, .22, .25, seed=39); beam(b, (-2.2, 2.0, -.80), (-.68, 2.0, -.80), .06, .08); beam(b, (-2.2, 2.26, -.03), (-.68, 2.26, -.03), .06, .08); [tube(b, [(x, 1.55, 0), (x, 1.80, -.38), (x, 1.97, -.74)], .016, 'IRON', n=6) for x in (-2.02, -.84)]
    votive(b, (1.45, 0, -.55)); 
    lathe(b, (.84, .86, -.12), [(.03, 0), (.05, .10), (.13, .20), (.155, .27), (.13, .27), (.09, .22)], 'STATUE', '#a59b84', n=14); b.stain((1.45, 1.9, -.05), (.9, 1.1, .4), (.42, .38, .36), .7)
    for x, z, s in ((-.72, -.24, 3), (.70, -.30, 5), (-.80, -.36, 7)): candle(b, (x, .0, z), .10, .028, .55, 2.2, s)
    cat(b, (-1.35, 0, -1.45), 40, 4, '#5c4a38', 'curl'); crow(b, (.0, h + rise + .28, 1.1), 170, 9)
    nameboard(b, 0, 2.62, 2.05, .54, -.02, 'Sacristy', 'relic'); bracket_sign(b, w - .22, 3.0, 'relic'); post(b, (2.2, 0, -2.6), 4); b.lamp((0, 3.4, -1.7), '#ffb464', 3.6, .40)
    return b, h + rise + .4, (0, -1.3)
def votive(b, p):
    """an iron stand of three tiers of prickets, a candle on most, the wax run down in curtains"""
    x, _, z = p; r = rng(33)
    for sx in (-.52, .52): tube(b, [(x + sx, 0, z + .22), (x + sx, .55, z + .16), (x + sx, 1.18, z - .16)], .017, 'IRON', n=6); tube(b, [(x + sx, 0, z - .24), (x + sx, .52, z + .12)], .015, 'IRON', n=6); lathe(b, (x + sx, 1.17, z - .16), [(.02, 0), (.035, .03), (.001, .09)], 'IRON', n=7)
    for i, (y, dz) in enumerate(((.60, .16), (.86, .02), (1.12, -.13))):
        box(b, None, (x - .55, y - .012, z + dz - .055), (x + .55, y + .012, z + dz + .055), mat='IRON', ch=.004)
        for k in range(8):
            cx = x - .47 + k * .134; hh = .05 + .13 * r.random(); lit = r.random() < .85
            if r.random() < .92: (candle(b, (cx, y + .012, z + dz), hh, .0205, .10, 1.2, k + i * 9, kind=0, lamp=False), b.lamp((cx, y + hh + .06, z + dz), '#ffb464', .55, .42, 3, .03)) if lit else lathe(b, (cx, y + .012, z + dz), [(.03, 0), (.019, .02), (.018, hh * .5), (.001, hh * .5)], 'WAX', n=8, line=1)
        for k in range(4): cx = x - .45 + .9 * r.random(); lathe(b, (cx, y - .07 - .05 * r.random(), z + dz - .056), [(.001, 0), (.012, .02), (.010, .08)], 'WAX', n=6, line=1)
        S.lamp(b.W(A(x, y + .22, z + dz - .05)), '#ffae58', 5.2, .46, 0, .05)
    box(b, None, (x - .22, 0, z - .12), (x + .22, .30, z + .14), OAK, 'TIMBER'); box(b, None, (x - .23, .30, z - .13), (x + .23, .335, z + .15), OAK2, 'TIMBER'); [box(b, None, (x - .235, y, z - .135), (x + .235, y + .03, z - .118), mat='IRON', ch=.003) for y in (.05, .22)]
@inside
def sacristy_in(b, w, d):
    hall(b, w - .42, 4.2, .5, 5.2, '#8a4e36'); q = Plane(b, (0, 0, 5.15), (1, 0, 0), (0, 0, -1)); banner(b, q, -.95, 3.0, .7, 2.3, '#7a2226', off=.05, seed=5); banner(b, q, .95, 3.0, .7, 2.3, '#2f5a3e', off=.05, seed=6)
    box(b, None, (-.8, 0, 4.2), (.8, .95, 4.9), '#8a2c26', 'CLOTH'); box(b, None, (-.85, .95, 4.15), (.85, 1.0, 4.95), '#d6caa8', 'CLOTH'); box(b, None, (-.26, 1.0, 4.4), (.26, 1.35, 4.7), mat='GOLD'); b.add(S.part('GOLD', 2), [[(-.3, 1.35, 4.36), (.3, 1.35, 4.36), (0, 1.66, 4.36)], [(-.3, 1.35, 4.36), (0, 1.66, 4.36), (0, 1.66, 4.74)], [(-.3, 1.35, 4.36), (0, 1.66, 4.74), (-.3, 1.35, 4.74)], [(.3, 1.35, 4.36), (0, 1.66, 4.74), (0, 1.66, 4.36)], [(.3, 1.35, 4.36), (.3, 1.35, 4.74), (0, 1.66, 4.74)]], None, L=None)
    for x in (-.55, .55): candle(b, (x, 1.0, 4.4), .26, .022, .8, 3.4, 3, kind=3)
    [quad(b, S.part('CLOTH', 2, c, seed=i), (x, .5, 2.4), (x + .28, .5, 2.6), (x + .26, 2.0, 2.55), (x + .02, 2.0, 2.4)) for i, (x, c) in enumerate(((.55, '#cfc4a4'), (.85, '#3e6a48'), (1.15, '#8a2c26')))]; tube(b, [(.45, 2.02, 2.42), (1.6, 2.02, 2.6)], .015, 'IRON', n=5); b.lamp((0, 2.9, 2.5), '#ffb060', 6.5, 2.0); b.lamp((.1, 2.4, .9), '#ffb060', 6, 2.2)

def chapter(az, r, yaw):
    """eight-sided, flint and pale stone: a tall traceried window in every face between stepped buttresses, a gabled porch with the house's
    banners and notices, the slate spire greened by the north side's wet"""
    S.house = 4; b = Frame(az, r, yaw, 41, 4); R, n, h = 4.2, 8, 6.4; cz = R * math.cos(math.pi / n); fw = 2 * R * math.sin(math.pi / n); C = '#c2b698'
    for k in range(8):
        a = -math.pi / 2 + k * math.pi / 4; nn = A(math.cos(a), 0, math.sin(a)); eu = A(-nn[2], 0, nn[0]); m = A(0, 0, cz) + nn * cz; f = Wall(b, 'FLINT', [(-fw / 2, 0), (fw / 2, 0), (fw / 2, h), (-fw / 2, h)], m, eu, nn, seed=41 + k); pl = f.pl; front = k == 0
        if front: o = [(.36 * math.cos(t), 5.62 + .36 * math.sin(t)) for t in np.linspace(0, 6.283, 24, endpoint=False)]; f.hole(o); f.hole(outline(0, 0, 1.7, 3.0, 'pointed')); wheelwin(b, pl, 0, 5.62, .36, C, 44, 6, .4, .15)
        else: window(f, 0, 1.65, 1.15, 3.6, 'pointed', 2, .19, C, 1, 'none', 60 + k, rm=False, mull=False); tracery(b, pl, 0, 1.65, 1.15, 3.6, '#b5a98c'); o = outline(0, 1.65, 1.62, 3.88, 'pointed', 12)[2:]; tube(b, [pl.P(x, y, .08) for x, y in o if y > 3.9], .05, 'DRESSED', C, 2, 7)
        f.done(); [pl.block(-fw / 2 + i * fw / 4, -fw / 2 + (i + 1) * fw / 4 - .01, 1.42, 1.58, -.1, .11, C, ch=.04) for i in range(4)]; [pl.block(-fw / 2 + i * fw / 4, -fw / 2 + (i + 1) * fw / 4 - .01, h - .30, h, -.1, .20, C, ch=.03) for i in range(4)]
        [pl.block(-fw / 2 + .15 + i * .40, -fw / 2 + .33 + i * .40, h - .58, h - .30, -.1, .15, '#b0a48a', 'STATUE', ch=.035) for i in range(8)]; quoins(pl, fw / 2, 1, .4, h - .6, C, 70 + k, .36, .44, .26); quoins(pl, -fw / 2, -1, .4, h - .6, C, 80 + k, .36, .44, .26); plinth(pl, -fw / 2, fw / 2, .42, '#99907a', 90 + k)
    for k in range(8):
        a = -math.pi / 2 + math.pi / 8 + k * math.pi / 4; q = Sub(b, (R * math.cos(a), 0, cz + R * math.sin(a)), yaw=-math.degrees(a) - 90); q.seed = 41; buttress(q, -.27, .27, -.72, .12, [(2.4, 0), (4.9, .30)], 'FLINT', 400 + k * 7, C, 'z-')
        for y0, y1, sb in ((0, 2.4, 0), (2.75, 4.9, .30)): y = y0; i = 0; r_ = rng(k * 9 + 5); 
        for y0, y1, sb in ((.05, 2.36, 0), (2.8, 4.86, .30)):
            y = y0; i = 0
            while y < y1 - .1: hh = min(.36, y1 - y); [box(q, None, (s * .275, y + .006, -.735 + sb), (s * (.275 - (.20 if (i + (s > 0)) % 2 else .13)), y + hh - .006, -.735 + sb + (.20 if (i + (s > 0)) % 2 == 0 else .34)), tuple(np.array(hexc(C)) * (.84 + .3 * r_.random())), ch=.015, line=2) for s in (-1, 1)]; y += hh; i += 1
    spire(b, (0, cz), R + .52, h - .02, 6.3, 8, 'SLATE', None, .26, 41); gcross(b, (0, h + 6.2, cz), 1.25, .8, r=.036); chapter_in(b, R, cz)
    # the porch
    PW, PD, PH, PR = 1.45, 1.9, 3.7, 1.5; f = Wall(b, 'FLINT', GABLE(PW, PH, PR), (0, 0, -PD), seed=49); pl = f.pl
    prof = [(.36, .07), (.20, -.05), (.0, -.18)]; f.hole(outline(0, 0, 1.2 + .36 * 2, 2.6 + .34, 'pointed', 12))
    for i in range(2):
        e1 = prof[i + 1][0]; arch_stones(pl, 0, 0, 1.2 + e1 * 2, 2.6 + e1 * .95, 'pointed', prof[i][0] - e1 + .02, prof[i][1], ['#c4b89a', '#b1a588'][i], 13 - i * 2, 50 + i, jh=.36, longshort=False, inner=0, keyk=1.05); ww, hh = 1.2 + e1 * 2 + .02, 2.6 + e1 * .95; o = outline(0, 0, ww, hh, 'pointed', 12); RR = ww * .95; vs = hh - math.sqrt(RR * RR - (RR - ww / 2) ** 2); tube(b, [pl.P(x, y, prof[i][1] - .035) for x, y in o[2:] if y >= vs - .01], .04, 'DRESSED', C, 2, 7, caps=False)
        for sg in (-1, 1): tube(b, [pl.P(sg * ww / 2, .16, prof[i][1] - .035), pl.P(sg * ww / 2, vs - .2, prof[i][1] - .035)], .04, 'DRESSED', C, 2, 8); lathe(b, pl.P(sg * ww / 2, vs - .22, prof[i][1] - .035), [(.042, 0), (.05, .02), (.045, .05), (.085, .17), (.085, .22)], 'STATUE', C, n=10); lathe(b, pl.P(sg * ww / 2, 0, prof[i][1] - .035), [(.085, 0), (.08, .08), (.05, .16)], 'DRESSED', C, n=10)
    for s_ in (-1, 1): leaf(b, pl, 0, .02, 1.2, 2.58, 'pointed', s_, .59, 74, depth=.40, seed=5 + s_, col='#57432f')
    o = outline(0, 4.14, .20, .62, 'pointed'); f.hole(o); arch_stones(pl, 0, 4.14, .20, .62, 'pointed', .11, .04, C, 5, 57, jh=.24); quad(b, S.part('DARK', 0, '#0c0b0c'), pl.P(-.3, 4.0, -.4), pl.P(.3, 4.0, -.4), pl.P(.3, 4.9, -.4), pl.P(-.3, 4.9, -.4)); f.done()
    quoins(pl, PW, 1, .3, PH, C, 52, .36, .42, .26); quoins(pl, -PW, -1, .3, PH, C, 53, .36, .42, .26); plinth(pl, -PW, PW, .3, '#99907a', 54, [(-.98, .98)])
    for sg in (-1, 1): Wall(b, 'FLINT', [(-PD, 0), (.6, 0), (.6, PH), (-PD, PH)], (sg * PW, 0, 0), (0, 0, 1), (sg, 0, 0), seed=47 + sg).done()
    for sg in (-1, 1): t = PR / PW; L = math.hypot(PW + .3, (PW + .3) * t); slates(b, (sg * (PW + .3), PH - .3 * t + .10, -PD - .05), (0, 0, 1), (-sg * (PW + .3), (PW + .3) * t, 0), [(0, 0), (PD + .5, 0), (PD + .5, L), (0, L)], 'SLATE', .26, .24, .3, seed=55 + sg); n_ = 4; [box(b, None, (0, -.05, -PD - .12), (L / n_ - .012, .16, -PD + .24), C, axes=(unit(A(-sg, t, 0)), unit(A(sg * t, 1, 0)), (0, 0, 1)), org=(sg * (PW + .3) * (1 - k / n_), PH - .3 * t + (PW + .3) * t * k / n_ + .06, 0), ch=.025, line=2) for k in range(n_)]
    gcross(b, (0, PH + PR + .16, -PD + .05), .55, .36, 'DRESSED', .045)
    banner(b, pl, -1.17, 2.95, .34, 1.5, '#7a2226', off=.07, seed=7); banner(b, pl, 1.17, 2.95, .34, 1.5, '#2c3c60', off=.07, seed=8)
    for i, (u, v, a, c, rr) in enumerate(((-1.20, 1.02, .24, .32, 3), (-1.16, .66, .20, .26, -5), (1.20, .98, .26, .32, -4))): q = Sub(b, pl.P(u, v, .03), roll=rr); p_ = S.part('PARCH', 2, p0=.045, p1=.6); quad(q, p_, (-a / 2, 0, -.004), (a / 2, .01, -.004), (a / 2, c, -.004), (-a / 2, c - .01, -.004), [(0, 0), (1, 0), (1, c), (0, c)], L=.1); lathe(q, (0, c - .03, -.012), [(.001, -.012), (.012, 0), (.001, .012)], 'IRON', n=6, line=1)
    S.house = 104; lanternbox(b, (0, 2.95, -1.0), .10, .22, 1.7, 5.5, hang=(0, 4.3, -1.0)); S.house = 4; b.lamp((0, 2.3, .6), '#ffb464', 5.5, 1.4); nameboard(b, 0, 3.12, 2.2, .50, -PD - .02, 'Chapter House', 'seal'); post(b, (2.2, 0, -2.75), 5); [candle(b, (x, 0, -2.12 - q), hh, .030, .6, 2.4, 11 + i) for i, (x, q, hh) in enumerate(((-.92, 0, .13), (-1.05, .10, .07), (.94, .02, .10), (1.08, -.03, .05)))]; crow(b, (1.6, h + .30, .45), 190, 6)
    b.lamp((0, 3.7, -PD - 1.6), '#ffb464', 3.6, .42); S.stains
    # a wreath of rosemary on the step, a notice-nail tin
    return b, h + 7.4, (0, -2.7)
@inside
def chapter_in(b, R, cz):
    y = 0; ap = (R - .45) * math.cos(math.pi / 8); fl = S.part('FLAG', 1, seed=3); pts = [((R - .45) * math.cos(-math.pi / 2 + math.pi / 8 + k * math.pi / 4), 0, cz + (R - .45) * math.sin(-math.pi / 2 + math.pi / 8 + k * math.pi / 4)) for k in range(8)]; b.add(fl, [[pts[k], pts[(k + 1) % 8], (0, 0, cz)] for k in range(8)], [[(pts[k][0], pts[k][2]), (pts[(k + 1) % 8][0], pts[(k + 1) % 8][2]), (0, cz)] for k in range(8)])
    lathe(b, (0, 0, cz), [(.5, 0), (.5, .3), (.24, .4), (.22, 3.4), (.4, 3.8), (.9, 5.0), (2.2, 6.1)], 'DRESSED', '#b0a48a', n=16, seed=5); b.add(S.part('PAINT', 1, '#8a7a5e'), [[(p[0], 6.2, p[2]), (q[0], 6.2, q[2]), (0, 6.2, cz)] for p, q in zip(pts, pts[1:] + pts[:1])]); lathe(b, (0, .55, cz), [(1.05, 0), (1.05, .06), (.7, .06)], 'TIMBER', OAK2, n=20); [candle(b, (.75 * math.cos(a), .61, cz + .75 * math.sin(a)), .2, .022, .5, 3, 5, kind=3) for a in (3.9, 4.7, 5.5)]
    for a in (0, math.pi / 2, math.pi, math.pi * .25, math.pi * .75, -math.pi * .25, -math.pi * .75): b.lamp((2.3 * math.cos(a), 3.2, cz + 2.3 * math.sin(a)), '#ffb464', 5.4, 1.35)
    b.lamp((0, 2.4, .2), '#ffb464', 5.5, 1.2)

def guesthouse(az, r, yaw):
    """a stone hall with three storeys of oak and plaster leaning out over it, every window lit and each window somebody's: a drying shirt, a
    watcher, a candle for one not yet back"""
    S.house = 5; b = Frame(az, r, yaw, 51, 5, .032); w, d, j = 3.2, 8, .45; W = w + .15; b.bend = lambda p: (lambda q: q)(np.stack([p[..., 0] + .035 * np.clip(p[..., 1] - 2.7, 0, 9) * .5, p[..., 1] - .03 * np.abs(p[..., 0]) * np.clip((p[..., 1] - 2.7) / 3, 0, 1) - .12 * np.clip((p[..., 1] - 8.2) / 3.6, 0, 1) * np.sin(np.pi * np.clip(p[..., 2] / d, 0, 1)), p[..., 2]], -1)); C = '#a59a82'
    f = Wall(b, 'RUBBLE', [(-w, 0), (w, 0), (w, 2.7), (-w, 2.7)], seed=51, p1=.7); pl = f.pl; doorway(f, -1.0, 1.12, 2.15, 'rect', C, .2, 9, 53, leaves=1, swing=88, hinge=-1, lcol='#5e4632', stone=False)
    for sg in (-1, 1): beam(b, (-1 + sg * .64, 0, -.02), (-1 + sg * .64, 2.2, -.02), .15, .16, DARKOAK, up=(1, 0, 0))
    beam(b, (-1.78, 2.25, -.03), (-.22, 2.25, -.03), .18, .2, DARKOAK); window(f, 1.7, .95, .95, 1.1, 'rect', 1, .18, C, 1.1, 'figure', 54); f.done(); quoins(pl, w, 1, 0, 2.6, C, 55, .36, .5, .32); quoins(pl, -w, -1, 0, 2.6, C, 56, .36, .5, .32)
    ls, rs = side_walls(b, 'RUBBLE', w, 2.7, 0, d, 52, 0, back=False); window(rs, 2.5, .9, .8, 1.0, 'rect', 1, .16, C, 1, 'none', 57, rm=False); ls.done(); rs.done(); guest_in(b)
    # the jetty: joist ends, bressumer, curved brackets
    q = Wall(b, 'PLASTER', [(-W, 2.75), (W, 2.75), (W, 8.2), (0, 11.8), (-W, 8.2)], (0, 0, -j), depth=.25, seed=57, p1=0, p2=.35); up = q.pl
    for u in np.arange(-3.1, 3.2, .45): box(b, None, (u - .075, 2.52, -j - .06), (u + .075, 2.68, .3), tuple(np.array(hexc('#4a3626')) * (.8 + .4 * ((u * 37) % 1))), 'TIMBER')
    beam(b, (-W - .06, 2.80, -j - .03), (W + .06, 2.80, -j - .03), .16, .22, DARKOAK, bow=.02); [quad(b, S.part('PLANK', 1, '#33261b', .2), (-W, 2.69, -j), (W, 2.69, -j), (W, 2.69, .1), (-W, 2.69, .1))]
    for x in (-w + .06, .55, w - .06): tube(b, [(x, 1.75, .0), (x, 2.10, -.07), (x, 2.38, -.20), (x, 2.56, -.42)], [.075, .08, .08, .07], 'TIMBER', '#4e3a28', 3, 8)
    T = lambda a, e, w_=.17, dp=.07: beam(b, up.P(*a, .015), up.P(*e, .015), w_, dp, DARKOAK, up=tuple(up.n), bow=.018); V_ = lambda x, y0, y1: T((x, y0), (x, y1)); H = lambda x0, x1, y: T((x0, y), (x1, y), .19)
    ws = [(-2.2, 3.62), (0, 3.62), (2.2, 3.62), (-2.2, 6.22), (0, 6.22), (2.2, 6.22)]; what = ['curtain', 'candle', 'figure', 'shelf', 'curtain', 'crucifix']
    for i, (u, v) in enumerate(ws): window(q, u, v, .82, 1.12, 'rect', 1 if i % 2 else 0, .1, C, .95 if i != 3 else .65, what[i], 160 + i, stone=False, wood=True, wall=['#a4805a', '#94744a', '#a8885c', '#8e6a48', '#a07c50', '#9a7850'][i], d=1.7)
    window(q, 0, 8.95, .74, .92, 'round', 0, .1, C, .8, 'candle', 170, stone=False, wood=False, mull=True, d=1.2); beam(b, up.P(-.52, 8.90, .03), up.P(.52, 8.90, .03), .2, .09, OAK); tube(b, [up.P(.42 * math.cos(a), 9.46 + .42 * math.sin(a), .03) for a in np.linspace(0, math.pi, 12)], .06, 'TIMBER', DARKOAK, 3, 7)
    for x in (-W + .08, -1.1, 1.1, W - .08): V_(x, 2.9, 8.2 if abs(x) > 2 else 5.5); 
    for x in (-1.1, 1.1): V_(x, 5.6, 8.15); V_(x * .97, 8.25, 10.4)
    for y in (5.52, 8.14): H(-W, W, y)
    H(-1.35, 1.35, 10.35); H(-2.55, 2.55, 3.42) if 0 else None
    for (a, e) in (((-3.25, 4.75), (-2.72, 5.45)), ((3.25, 4.75), (2.72, 5.45)), ((-1.1, 4.95), (-.66, 5.45)), ((1.1, 4.95), (.66, 5.45)), ((-3.25, 7.40), (-2.72, 8.08)), ((3.25, 7.40), (2.72, 8.08)), ((-3.2, 3.0), (-2.75, 3.52)), ((3.2, 3.0), (2.75, 3.52)), ((-1.1, 3.0), (-1.62, 3.52)), ((1.1, 3.0), (1.62, 3.52)), ((-2.6, 8.25), (-1.1, 9.4)), ((2.6, 8.25), (1.1, 9.4))): T(a, e, .13)
    q.done()
    for sg in (-1, 1):
        s = Wall(b, 'PLASTER', [(-j, 2.75), (d, 2.75), (d, 8.2), (-j, 8.2)], (sg * W, 0, 0), (0, 0, 1), (sg, 0, 0), seed=58 + sg, p1=0, depth=.25, p2=.4); [window(s, z, v, .74, 1.0, 'rect', 1, .1, C, .9, None, int(z * 10 + v) + sg, stone=False, wood=True, d=1.5) for z, v in ((1.7, 3.7), (4.6, 6.2))]; s.done()
        for z in (-.36, 1.0 - .1, 3, 5.5, 7.9): beam(b, s.pl.P(z, 2.8, .015), s.pl.P(z, 8.2, .015), .17, .07, DARKOAK, up=tuple(s.pl.n))
        for y in (2.85, 5.52, 8.1): beam(b, s.pl.P(-j, y, .015), s.pl.P(d, y, .015), .19, .07, DARKOAK, up=tuple(s.pl.n))
    roof(b, W, 8.2, 3.6, -j, d, 'TILE', .45, .45, .14, 51, sw=.24, sh=.23)
    # the porch: tiles on two leaning posts
    for x in (-1.92, -.08): beam(b, (x, 0, -1.08), (x + .02, 2.3, -1.06), .13, .13, OAK, up=(0, 0, 1)); box(b, None, (x - .14, -.05, -1.22), (x + .14, .14, -.94), C, ch=.03); beam(b, (x, 1.75, -1.06), (x, 2.32, -.72), .08, .08, OAK)
    beam(b, (-2.15, 2.32, -1.10), (.15, 2.32, -1.10), .12, .13, OAK); slates(b, (-2.28, 2.36, -1.32), (1, 0, 0), (0, .36, .92), [(0, 0), (2.56, 0), (2.56, .98), (0, .98)], 'TILE', .24, .23, .2, seed=59)
    chimney(b, -.15, .95, d - .1, d + .7, 13.0, 'RUBBLE', 55, pots=2); smoke(b, (.15, 13.6, d + .3), 5)
    bench(b, .95, 2.55, -.62, -.24, .46, 6); shield(b, (1.42, .80, -.20)); beam(b, (2.28, 0, -.34), (2.05, 1.95, -.06), .032, .032, '#7a5c3a', line=2); sack(b, (1.92, .46, -.42), 5, .42, .17); box(b, None, (2.75, 0, -1.32), (3.28, .50, -.80), '#8f8570', ch=.04, p1=1.); box(b, None, (2.60, 0, -1.72), (3.30, .24, -1.32), '#8a806c', ch=.04, p1=1.)
    barrel(b, (-2.68, 0, -.62), 2, open_='WATER'); sack(b, (-2.62, 0, -1.30), 3); bucket(b, (-2.25, 0, -1.02), seed=3, water=False); hen(b, (-1.9, 0, -2.6), 15, 4, '#7a4c30', True); hen(b, (-2.6, 0, -2.9), 200, 6, '#b8a684'); cat(b, (3.0, .50, -1.05), 215, 7, '#8a6a44', 'curl')
    # a shirt and stockings hung out of the window on a line; a dovecote box
    rope(b, [up.P(1.75, 6.05, .30), up.P(1.2, 5.93, .33), up.P(.45, 6.05, .30)], .006); [tube(b, [up.P(u, 6.05, -.02), up.P(u, 6.06, .34)], .014, 'TIMBER', OAK2, 2, 6) for u in (1.76, .44)]; washing(b, up.P(1.35, 5.95, .32), .46, .52, 3); washing(b, up.P(.82, 5.95, .32), .14, .44, 4)
    nameboard(b, 1.25, 2.98, 2.5, .54, -j - .06, 'Guesthouse', 'bed'); bracket_sign(b, w + .0, 3.35, 'bed', z=-j); post(b, (-1 + 2.2, 0, -2.6), 6); lanternbox(b, (-1.0, 2.05, -.95), .085, .19, 1.0, 4.4, hang=(-1.0, 2.30, -1.08))
    return b, 12.2, (-1, -1.5)
def washing(b, p, w, h, seed, col='#cfc6ae'):
    r = rng(seed); f = r.random(3) * 6; n, m = 7, 7; P = lambda i, k: A(*p) + A(-w / 2 + w * i / n + .012 * math.sin(k + f[0]), -h * k / m, .025 * math.sin(i * 1.8 + f[1]) * (.3 + k / m)); T = []; U = []
    for i in range(n):
        for k in range(m): a, e, g, q = P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1); T += [(a, e, g), (a, g, q)]; U += [((i * .1, k * .1), (i * .1 + .1, k * .1), (i * .1 + .1, k * .1 + .1)), ((i * .1, k * .1), (i * .1 + .1, k * .1 + .1), (i * .1, k * .1 + .1))]
    b.add(S.part('CLOTH', 2, col, seed=seed), T, U, L=None)
def shield(b, c, R=.36):
    q = Sub(b, c, pitch=78, yaw=0); lathe(q, (0, 0, 0), [(R, 0), (R * 1.02, -.02), (R * .98, -.045), (R * .6, -.085), (.12, -.10)], 'PAINT', '#33506e', n=24); lathe(q, (0, 0, 0), [(R * .985, -.02), (R * 1.05, -.02), (R * 1.05, -.05), (R * .96, -.052)], 'IRON', n=24); lathe(q, (0, -.095, 0), [(.12, 0), (.10, -.035), (.04, -.065), (.001, -.07)], 'IRON', n=14); [box(q, None, (-.035 if k else -R * .96, -.105, -R * .96 if k else -.035), (.035 if k else R * .96, -.05, R * .96 if k else .035), '#c8b88e', 'PAINT', ch=.004) for k in (0, 1)]
@inside
def guest_in(b):
    hall(b, 2.75, 2.6, .44, 7.5, '#8e6c48', ceil='#3a2a1e'); box(b, None, (-1.9, .72, 3.2), (.6, .80, 4.0), OAK2, 'TIMBER'); [box(b, None, (x, 0, 3.3), (x + .1, .72, 3.9), OAK2, 'TIMBER') for x in (-1.8, .4)]; candle(b, (-1.2, .80, 3.5), .2, .024, .9, 4, 2, kind=3); lathe(b, (-.8, .80, 3.6), [(.04, 0), (.055, .06), (.045, .12), (.05, .13)], 'PAINT', '#6a5a48', n=10); lathe(b, (-1.45, .80, 3.7), [(.10, 0), (.12, .03), (.001, .03)], 'FOOD', '#9a6a34', n=12)
    box(b, None, (-.9, 0, 6.9), (.9, 1.5, 7.4), '#6c6456', 'RUBBLE'); box(b, None, (-.6, .15, 6.7), (.6, 1.0, 7.0), '#0c0806', 'DARK', 0); fire(b, (0, .2, 6.75), .45, 3); b.lamp((0, .8, 6.2), '#ff9a48', 7, 2.0); b.lamp((-.9, 1.9, 2.2), '#ffb060', 6, 1.6)
    box(b, None, (-2.5, .38, 2.4), (-2.1, .44, 4.6), OAK, 'TIMBER')
def fire(b, p, r, seed=1, h=.45, n=9):
    """tongues of flame on a bed of coals"""
    rr = rng(seed); lathe(b, p, [(r, -.05), (r * .8, .05), (r * .3, .10), (.001, .11)], 'EMBER', n=14, line=1)
    for i in range(n):   # each tongue swells off the coals, leans, and runs up to a curling point
        a = rr.random() * 6.28; q = r * .80 * math.sqrt(rr.random()); H = h * (.45 + .75 * rr.random()) * (1 - .45 * q / r); W_ = (.075 + .05 * rr.random()) * max(1, h / .55); c = A(p[0] + q * math.cos(a), p[1] - .02, p[2] + q * math.sin(a) * .7); f = rr.random() * 6; lean = .20 * rr.normal(); m = 12; T = []; U = []; NN = []; an = np.linspace(0, 6.283, 10)
        R = lambda t: W_ * 1.9 * (t + .02) ** .55 * max(0, 1 - t) ** 1.05; pt = lambda k, t: c + A(math.cos(t) * R(k / m) + H * lean * (k / m) ** 2 + .16 * W_ / .1 * .5 * math.sin(k * .62 + f) * (k / m), H * k / m, math.sin(t) * R(k / m) * .75); nn = lambda t: (math.cos(t), .15, math.sin(t))
        for k in range(m):
            for s in range(9): T += [(pt(k, an[s]), pt(k, an[s + 1]), pt(k + 1, an[s + 1])), (pt(k, an[s]), pt(k + 1, an[s + 1]), pt(k + 1, an[s]))]; U += [((0, k / m), (0, k / m), (0, (k + 1) / m)), ((0, k / m), (0, (k + 1) / m), (0, (k + 1) / m))]; NN += [(nn(an[s]), nn(an[s + 1]), nn(an[s + 1])), (nn(an[s]), nn(an[s + 1]), nn(an[s]))]
        b.add(S.part('FLAME', 1, p0=1), T, U, NN, L=None)

def infirmarium(az, r, yaw):
    """a long low whitewashed ward, broad-doored for litters, its herb beds under the windows, washed bandages on the line"""
    S.house = 6; b = Frame(az, r, yaw, 61, 6, .03); w, h, rise, d = 3.5, 3.4, 2.4, 12.1; b.bend = bend_sag(h, rise, 0, d, .14); f = Wall(b, 'WHITE', GABLE(w, h, rise), seed=61, p1=0, p2=.35); pl = f.pl; C = '#a99e86'
    for u, wh in ((-2.05, 'candle'), (2.05, 'herbs')): window(f, u, 1.0, .64, 1.52, 'round', 0, .17, C, 1, wh, int(60 + u), mull=False)
    o = [(.38 * math.cos(a), 4.82 + .38 * math.sin(a)) for a in np.linspace(0, 6.283, 24, endpoint=False)]; f.hole(o); wheelwin(b, pl, 0, 4.82, .38, C, 64, 8, .4, .15)
    doorway(f, 0, 1.85, 2.72, 'round', C, .27, 13, 63, leaves=2, swing=68, lcol='#5e4834'); f.done(); quoins(pl, w, 1, .0, h, C, 65, .40, .52, .32); quoins(pl, -w, -1, .0, h, C, 66, .40, .52, .32); plinth(pl, -w, w, .52, '#8c826e', 67, [(-.93, .93)])
    ls, rs = side_walls(b, 'WHITE', w, h, 0, d, 62, rise, p1=0); [window(rs, z, 1.25, .55, 1.75, 'pointed', 0, .15, C, .9, 'none', int(z * 7), mull=False, rm=False) for z in (2.2, 5.0, 7.8, 10.3)]; ls.done(); rs.done()
    for z in (.4, 3.6, 6.4, 9.05, 11.6): [buttress(b, *((w, w + .5) if sg > 0 else (-w - .5, -w)), z - .28, z + .28, [(1.5, 0), (2.7, .2)], 'RUBBLE', int(200 + z * 7), C, 'x+' if sg > 0 else 'x-') for sg in (-1, 1)]
    roof(b, w, h, rise, 0, d, 'SLATE', .5, .42, .24, 61); ward_in(b, w, d)
    slates(b, (-1.55, 3.0, -.95), (1, 0, 0), (0, .40, .95), [(0, 0), (3.1, 0), (3.1, 1.03), (0, 1.03)], 'TILE', .24, .23, .25, seed=69); beam(b, (-1.5, 2.98, -.86), (1.5, 2.98, -.86), .10, .12, OAK); [tube(b, [(x, 2.35, .02), (x, 2.60, -.22), (x, 2.92, -.80)], [.055, .06, .05], 'TIMBER', OAK, 3, 8) for x in (-1.36, 1.36)]
    for u0 in (-4.5, 1.55):   # raised beds, woven hurdles round them
        x0, x1 = u0, u0 + 3.0; box(b, None, (x0 + .04, 0, -1.36), (x1 - .04, .40, -.52), '#33271b', 'PAINT', line=1)
        for z in (-1.4, -.48): p_ = S.part('WICKER', 2, '#8c6c42'); [quad(b, p_, (x0, 0, z + s), (x1, 0, z + s), (x1, .45, z + s), (x0, .45, z + s)) for s in (-.02, .02)]; [beam(b, (x, -.05, z), (x, .54 + .04 * math.sin(x * 9), z), .05, .05, '#75603f', up=(0, 0, 1), line=2) for x in np.arange(x0, x1 + .1, .43)]
        p_ = S.part('WICKER', 2, '#8c6c42'); [quad(b, p_, (x, 0, -1.4), (x, 0, -.48), (x, .45, -.48), (x, .45, -1.4)) for x in (x0, x1)]
        for i in range(9): herb(b, (x0 + .2 + i * .325, .40, -1.14 + .07 * math.sin(i * 7)), i * 3 + int(u0 * 5) + 40); herb(b, (x0 + .34 + i * .32, .40, -.76 + .07 * math.cos(i * 5)), i * 5 + int(u0 * 3) + 70)
    for x in (2.35, 5.1): beam(b, (x, -.05, -2.02), (x + .03, 2.12, -2.02), .10, .10, OAK, up=(0, 0, 1)); 
    ln = lambda t: A(2.36 + t * 2.76, 2.04 - .24 * math.sin(math.pi * t), -2.02); rope(b, [ln(t) for t in np.linspace(0, 1, 14)], .008); r = rng(61)
    for t in np.arange(.08, .95, .085): ww = .12 + .10 * r.random(); (washing(b, ln(t), ww, .34 + .42 * r.random(), int(t * 100), ['#cdc4ac', '#c4b99e', '#d2cab6'][int(r.integers(3))])) if r.random() < .86 else None
    lathe(b, (-1.25, 0, -1.55), [(.27, 0), (.25, .1), (.24, .48), (.25, .5), (.001, .5)], 'BARK', n=16); lathe(b, (-1.25, .50, -1.55), [(.12, 0), (.14, .03), (.10, .06), (.17, .16), (.19, .25), (.155, .25), (.12, .14)], 'DRESSED', '#a0988a', n=16); tube(b, [(-1.27, .60, -1.55), (-1.10, .96, -1.48)], [.035, .022], 'TIMBER', OAK2, 2, 8); basket(b, (-.62, 0, -1.95), 3, .2, .2, 'cabbage'); onions(b, (-1.28, 2.74, -.52), 11, 5, .62, '#8a6a3c'); onions(b, (1.28, 2.74, -.52), 11, 7, .62, '#a0a08a'); leafclump(b, (-1.05, 2.45, -.55), .12, 40, 6, '#5a6238', .12, 1.7, None)
    litter(b, (w + .75, 0, 1.4)); hen(b, (1.1, 0, -2.75), 190, 9, '#c2b494'); cat(b, (-2.05, .0, -1.75), 20, 9, '#8a8074')
    nameboard(b, 0, 3.52, 2.6, .58, -.03, 'Infirmarium', 'mortar'); bracket_sign(b, -3.2, 2.5, 'mortar'); post(b, (2.2, 0, -2.6), 7); lanternbox(b, (0, 2.62, -.62), .085, .19, 1.0, 4.4, hang=(0, 2.92, -.80))
    return b, h + rise + .3, (0, -1.5)
def litter(b, p): q = Sub(b, p, yaw=6, roll=0); [beam(q, (x, .1, -1.0), (x, .25, 1.2), .05, .05, '#7a6040', up=(1, 0, 0)) for x in (-.3, .3)]; quad(q, S.part('SACK', 2, '#8a7c5e'), (-.3, .18, -.7), (.3, .18, -.7), (.3, .27, .9), (-.3, .27, .9))
@inside
def ward_in(b, w, d):
    hall(b, w - .42, 3.3, .5, 11.5, '#a89672', floor='#6a5844')
    for z in (2.6, 5.4, 8.2):
        for sg in (-1, 1): x0 = sg * 1.35; x1 = sg * 3.0; box(b, None, (x0, .30, z), (x1, .42, z + .95), OAK2, 'TIMBER'); box(b, None, (x0 + sg * .05, .42, z + .04), (x1, .56, z + .91), '#c4b898', 'CLOTH', ch=.04); box(b, None, (x0 + sg * .06, .50, z + .02), (sg * 2.4, .62, z + .93), ['#7a3028', '#4a5a4a', '#3c4c66'][int(z) % 3], 'CLOTH', ch=.05); box(b, None, (sg * 2.5, .56, z + .15), (sg * 2.95, .70, z + .8), '#d0c6aa', 'CLOTH', ch=.05); [box(b, None, (x, 0, zz), (x + .08, .36, zz + .08), OAK, 'TIMBER') for x in (min(x0, x0 + sg * .08),) for zz in (z + .02, z + .85)]
    box(b, None, (-.75, 0, 10.4), (.75, .95, 11.0), '#8a2c26', 'CLOTH'); box(b, None, (-.8, .95, 10.35), (.8, 1.0, 11.05), '#d6caa8', 'CLOTH'); gcross(b, (0, 1.0, 10.8), .7, .42, r=.024); [candle(b, (x, 1.0, 10.6), .24, .022, .7, 4, 2, kind=3) for x in (-.5, .5)]
    lanternbox(b, (0, 2.35, 3.4), .10, .22, 1.7, 6.5, hang=(0, 3.1, 3.4)); b.lamp((0, 2.5, 7), '#ffb464', 6.5, 1.5)

def smithy(az, r, yaw):
    """the forge: rough stone blackened round a wide arch, the fire up, iron everywhere; a wheel waits for its tyre. Hild has patched the wall
    with whatever came to hand."""
    S.house = 7; b = Frame(az, r, yaw, 71, 7, .03); w, h, rise, d = 3.5, 4.2, 2.6, 7; b.bend = bend_sag(h, rise, 0, d, .16); f = Wall(b, 'RUBBLE', GABLE(w, h, rise), seed=71, p1=.4, depth=.55); pl = f.pl; C = '#9b917c'
    doorway(f, -.6, 3.0, 2.9, 'round', C, .36, 15, 72, jamb=True); window(f, 2.4, 1.25, .72, 1.0, 'rect', 1, .16, C, 1, 'shelf', 73); o = outline(0, 4.62, .85, .85); f.hole(o); quad(b, S.part('DARK', 0, '#0d0a08'), pl.P(-.6, 4.4, -.7), pl.P(.6, 4.4, -.7), pl.P(.6, 5.6, -.7), pl.P(-.6, 5.6, -.7)); beam(b, pl.P(-.62, 5.55, .0), pl.P(.62, 5.55, .0), .22, .16, DARKOAK); beam(b, pl.P(-.6, 4.56, .03), pl.P(.6, 4.56, .03), .24, .10, OAK)
    shutter(b, pl, -.45, 4.64, .45, .83, -1, 150, '#5a4030'); shutter(b, pl, .45, 4.64, .45, .83, 1, 128, '#5a4030'); f.done(); quoins(pl, w, 1, 0, h, C, 75, .38, .54, .34); quoins(pl, -w, -1, 0, h, C, 76, .38, .54, .34); ls, rs = side_walls(b, 'RUBBLE', w, h, 0, d, 74, rise); window(ls, 3.5, 1.3, .7, 1.0, 'rect', 1, .16, C, 1, 'none', 77, rm=False); ls.done(); rs.done(); roof(b, w, h, rise, 0, d, 'TILE', .45, .45, .10, 71, sw=.25, sh=.24, vcol='#54402c'); beam(b, (0, h + rise - .1, -.52), (0, h + rise + .85, -.52), .10, .10, OAK, up=(0, 0, 1)); lathe(b, (0, h + rise + .85, -.52), [(.05, 0), (.09, .06), (.07, .14), (.001, .22)], 'TIMBER', OAK, n=8)
    louvre(b, h + rise, 4.4, 76); smoke(b, (0, h + rise + 1.1, 4.4), 9, 6, 2.6, k=.7); chimney(b, w, w + 1.15, 2.6, 3.85, 8.6, 'RUBBLE', 78, pots=1); smoke(b, (w + .57, 9.4, 3.2), 3, 11, 5.5, True)
    b.stain((-.6, 3.1, .10), (1.7, .75, .34), (.22, .20, .20), .88); b.stain((-.6, 5.2, .10), (1.0, 1.3, .34), (.4, .37, .36), .55); smithy_in(b)
    # the pentice sheltering the anvil, on two posts
    slates(b, (1.05, 2.30, -1.32), (1, 0, 0), (0, .42, 1.3), [(0, 0), (2.85, 0), (2.85, 1.36), (0, 1.36)], 'TILE', .25, .24, .2, seed=79); beam(b, (1.05, 2.27, -1.18), (3.86, 2.27, -1.18), .12, .13, OAK); [beam(b, (x, 0, -1.16), (x + .02, 2.25, -1.16), .13, .13, OAK, up=(0, 0, 1)) for x in (1.24, 3.68)]; [beam(b, (x, 1.75, -1.16), (x + s * .42, 2.24, -1.16), .08, .08, OAK, up=(0, 0, 1)) for x, s in ((1.26, 1), (3.68, -1))]
    anvil(b, (1.82, 0, -1.72)); trough(b, -3.25, -1.85, -1.62, -.98); barrel(b, (-1.62, 0, -2.0), 6, .74, .28, open_='WATER')
    for i, (x, y) in enumerate(((2.82, 2.2), (2.93, 2.0), (3.06, 2.35), (3.20, 1.8), (3.30, 2.1))): tube(b, [(x, 0, -.42 - .02 * i), (x + .05, y, -.05)], .018 + .006 * (i % 2), 'IRON', n=5)
    wheel(b, (3.42, .56, -1.72), .56, 28, -14, 3); wheel(b, (-3.36, .50, -.62), .5, -8, -13, 5); [sack(b, p, s, .56, .23, o) for p, s, o in (((4.25, 0, -.55), 3, None), ((4.72, 0, -.20), 5, 'coal'), ((4.05, 0, -1.10), 9, None))]
    for k in range(7): a = k * .45; q = Sub(b, pl.P(-1.95 + k * .02, 1.5 + (k % 3) * .22 + .02 * k, .05) if 0 else (3.52 + 0 * k, 2.0, -.0)); break
    rack(b, pl); hen(b, (.75, 0, -2.75), 170, 12, '#5a3a26'); crow(b, (3.5, h + .15, -.3), 200, 14)
    nameboard(b, -.6, 3.62, 2.3, .58, -.05, 'Smithy', 'anvil'); bracket_sign(b, 1.12, 2.98, 'anvil'); post(b, (-.6 + 2.2, 0, -2.75), 8); b.lamp((-.6, 3.5, -1.7), '#ffb464', 3.8, .62)
    return b, h + rise + .3, (-.6, -1.6)
def rack(b, pl):   # tongs and shoes on a rail by the arch
    x0, x1, y = -3.3, -2.35, 2.05; beam(b, pl.P(x0, y, .05), pl.P(x1, y, .05), .05, .09, OAK, line=2)
    for k in range(4): x = x0 + .12 + k * .23; t = np.linspace(-.6, 3.74, 12); (tube(b, [pl.P(x + .075 * math.cos(a), y - .16 - .085 * math.sin(a) * -1 - .02, .07) for a in t], .014, 'IRON', n=5) if k % 2 == 0 else [tube(b, [pl.P(x + s * .02, y - .02, .07), pl.P(x + s * .03, y - .36, .07), pl.P(x - s * .02, y - .52, .07)], .010, 'IRON', n=5) for s in (-1, 1)])
def louvre(b, y, z, seed):
    box(b, None, (-.42, y - .35, z - .55), (.42, y + .15, z + .55), '#4a3828', 'PLANK'); [box(b, None, (-.40, y + .18 + k * .13, z - .53), (.40, y + .22 + k * .13, z + .53), '#5a4632', 'TIMBER') for k in range(3)]; [beam(b, (x, y + .1, zz), (x, y + .62, zz), .07, .07, OAK, up=(0, 0, 1)) for x in (-.38, .38) for zz in (z - .5, z + .5)]
    for sg in (-1, 1): slates(b, (sg * .62, y + .50, z - .72), (0, 0, 1), (-sg * .62, .42, 0), [(0, 0), (1.44, 0), (1.44, .75), (0, .75)], 'TILE', .24, .22, .2, seed=seed + sg)
def shutter(b, pl, u, v, w, h, side, ang, col):
    a = math.radians(180 - ang); ax = np.array(pl.eu) * (side * math.cos(a)) + np.array(pl.n) * math.sin(a); n = np.cross(ax, (0, 1, 0)); L = Plane(b, pl.P(u, v, .03), ax, n); L.slab(S.part('PLANK', 3, col, .13, 0, 0), [(0, 0), (w, 0), (w, h), (0, h)], -.018, .018); [L.slab(S.part('TIMBER', 2, col), [(.03, y), (w - .03, y), (w - .03, y + .08), (.03, y + .08)], s * .018, s * .036) for y in (h * .16, h * .74) for s in (-1, 1)]; [L.slab(S.part('IRON', 1), [(0, y), (w * .7, y + .015), (w * .7, y + .035), (0, y + .05)], .036, .046) for y in (h * .17, h * .75)]
def anvil(b, p, sc=1.0):
    x, y, z = p; lathe(b, p, [(.31, 0), (.30, .06), (.285, .52), (.27, .56), (.001, .56)], 'BARK', n=18); q = Sub(b, (x, .56, z), yaw=12); box(q, None, (-.20, 0, -.13), (.20, .07, .13), mat='IRON', ch=.02); box(q, None, (-.11, .06, -.075), (.11, .16, .075), mat='IRON', ch=.03); box(q, None, (-.27, .15, -.085), (.24, .29, .085), mat='IRON', ch=.012); tube(q, [(-.27, .235, 0), (-.40, .245, 0), (-.54, .275, 0)], [.062, .045, .006], 'IRON', n=10); box(q, None, (.24, .23, -.07), (.33, .285, .07), mat='IRON', ch=.01)
    beam(q, (.02, .315, .16), (.10, .345, -.36), .028, .035, OAK2, line=2); box(q, None, (-.03, .29, .10), (.07, .37, .21), mat='IRON', ch=.01)
def trough(b, x0, x1, z0, z1, h=.62): 
    for s in (z0, z1 - .07): box(b, None, (x0, .06, s), (x1, h, s + .07), OAK2, 'PLANK', p0=.2)
    for s in (x0, x1 - .07): box(b, None, (s, .06, z0), (s + .07, h, z1), OAK2, 'PLANK', p0=.2)
    [box(b, None, (x, 0, z0 - .04), (x + .16, .12, z1 + .04), OAK, 'TIMBER') for x in (x0 + .15, x1 - .31)]; [box(b, None, (x, .04, z0 - .012), (x + .05, h + .01, z0 + .0), mat='IRON', ch=.003) for x in (x0 + .22, x1 - .27)]; quad(b, S.part('WATER', 1), (x0 + .07, h - .10, z0 + .07), (x1 - .07, h - .10, z0 + .07), (x1 - .07, h - .10, z1 - .07), (x0 + .07, h - .10, z1 - .07))
@inside
def smithy_in(b):
    p = S.part('RUBBLE', 1, (.62, .56, .50), 0, 0, seed=700); quad(b, p, (-3.1, 0, 4.4), (3.1, 0, 4.4), (3.1, 4.2, 4.4), (-3.1, 4.2, 4.4)); [quad(b, p, (s * 3.1, 0, .5), (s * 3.1, 0, 4.4), (s * 3.1, 4.2, 4.4), (s * 3.1, 4.2, .5)) for s in (-1, 1)]; quad(b, S.part('FLAG', 1, seed=9), (-3.1, .02, .1), (3.1, .02, .1), (3.1, .02, 4.4), (-3.1, .02, 4.4)); quad(b, S.part('PLANK', 1, '#241a12', .3), (-3.1, 4.2, .5), (3.1, 4.2, .5), (3.1, 4.2, 4.4), (-3.1, 4.2, 4.4))
    box(b, None, (-1.15, 0, 2.7), (.95, .82, 4.3), (.74, .68, .60), 'RUBBLE', line=3); box(b, None, (-1.22, .80, 2.62), (1.02, .92, 4.3), '#8a7c66', ch=.03)
    fire(b, (-.1, .95, 3.10), .66, 5, .95, 22); hd = S.part('IRON', 3); f = [(-1.05, 1.95, 2.55), (.85, 1.95, 2.55), (.85, 1.95, 4.3), (-1.05, 1.95, 4.3)]; t = [(-.45, 3.4, 3.3), (.25, 3.4, 3.3), (.25, 3.4, 4.3), (-.45, 3.4, 4.3)]; [quad(b, hd, f[k], f[(k + 1) % 4], t[(k + 1) % 4], t[k]) for k in range(4)]; box(b, None, (-.45, 3.38, 3.3), (.25, 4.2, 4.3), (.6, .55, .5), 'RUBBLE'); beam(b, (-1.12, 1.95, 2.52), (.92, 1.95, 2.52), .08, .10, '#3a2c22')
    bellows = Sub(b, (1.55, .95, 3.2), yaw=8); [box(bellows, None, (-.45, y, -.25 + .02 * k), (.45, y + .045, .25 - .02 * k), OAK2, 'TIMBER') for k, y in enumerate((0, .28))]; box(bellows, None, (-.42, .05, -.22), (.42, .28, .22), '#4a3226', 'CLOTH', ch=.05); tube(bellows, [(-.45, .14, 0), (-.8, .06, .05)], [.05, .025], 'IRON', n=8)
    tube(b, [(-3.0, 2.5, 4.3), (-1.3, 2.5, 4.3)], .02, 'IRON', n=5); [tube(b, [(-2.9 + k * .22, 2.5, 4.27), (-2.9 + k * .22 + .02, 1.8 - .1 * (k % 2), 4.26)], .013, 'IRON', n=5) for k in range(7)]; tube(b, [(1.0, 2.9, 4.3), (2.9, 2.9, 4.3)], .02, 'IRON', n=5); [tube(b, [(1.1 + k * .3 + .09 * math.cos(a), 2.75 - .1 * math.sin(a) * -1, 4.27) for a in np.linspace(-.6, 3.74, 10)], .018, 'IRON', n=5) for k in range(6)]
    b.lamp((-.1, 1.45, 2.95), '#ff8a3c', 11, 3.6, 0, .35); b.lamp((-.1, 1.3, 1.5), '#ff8f42', 9.5, 2.4, 0); b.lamp((-.6, 1.6, -.4), '#ff9a4c', 6.5, .8, 0)

def almonry(az, r, yaw):
    """the stall: a counter under a striped awning, lit shelves behind, the timbered storey leaning over it all. Crates and sacks came in today
    and nobody has shifted them; one shutter hangs by a hinge"""
    S.house = 8; b = Frame(az, r, yaw, 81, 8, .032); w, d, j = 3, 7, .4; W = w + .1; b.bend = lambda p: np.stack([p[..., 0] - .022 * np.clip(p[..., 1] - 3, 0, 9), p[..., 1] - .12 * np.clip((p[..., 1] - 6.4) / 2.8, 0, 1) * np.sin(np.pi * np.clip(p[..., 2] / d, 0, 1)) - .012 * np.clip(p[..., 0] + 3, 0, 6) * np.clip((p[..., 1] - 3) / 3, 0, 1), p[..., 2]], -1); C = '#a49a84'
    f = Wall(b, 'GREY', [(-w, 0), (w, 0), (w, 3), (-w, 3)], seed=81, p1=.6); pl = f.pl; f.hole(outline(-.4, 0, 3.4, 2.4)); beam(b, (-2.35, 2.52, -.02), (1.55, 2.52, -.02), .22, .28, DARKOAK, bow=.02); [beam(b, (x, 0, -.0), (x, 2.4, -.0), .18, .18, OAK, up=(1, 0, 0)) for x in (-2.18, 1.38)]
    doorway(f, 2.12, .84, 2.08, 'rect', C, .15, 9, 83, jamb=True); pl.block(1.55, 2.7, 2.08, 2.30, -.1, .05, C, ch=.03); leaf(b, pl, 2.12, .02, .84, 2.08, 'rect', 1, .82, 0, .16, 84, '#5a4632'); f.done(); quoins(pl, w, 1, 0, 2.8, C, 85, .38, .48, .30); quoins(pl, -w, -1, 0, 2.8, C, 86, .38, .48, .30); ls, rs = side_walls(b, 'GREY', w, 3, 0, d, 82, 0, back=False); ls.done(); rs.done(); almonry_in(b)
    q = Wall(b, 'PLASTER', [(-W, 3.05), (W, 3.05), (W, 6.4), (0, 9.2), (-W, 6.4)], (0, 0, -j), depth=.25, seed=88, p1=0, p2=.45); up = q.pl
    for u in np.arange(-2.9, 3.0, .5): box(b, None, (u - .075, 2.76, -j - .05), (u + .085, 2.93, .3), tuple(np.array(hexc('#4a3626')) * (.8 + .4 * ((u * 53) % 1))), 'TIMBER')
    beam(b, (-W - .08, 3.04, -j - .03), (W + .08, 3.04, -j - .03), .18, .22, DARKOAK, bow=.025); quad(b, S.part('PLANK', 1, '#33261b', .2), (-W, 2.94, -j), (W, 2.94, -j), (W, 2.94, .1), (-W, 2.94, .1)); [tube(b, [(x, 2.05, 0), (x, 2.35, -.06), (x, 2.6, -.18), (x, 2.78, -.36)], [.07, .075, .075, .065], 'TIMBER', '#4e3a28', 3, 8) for x in (-w + .08, w - .08)]
    T = lambda a, e, w_=.17: beam(b, up.P(*a, .015), up.P(*e, .015), w_, .07, DARKOAK, up=tuple(up.n), bow=.02)
    window(q, -2.0, 3.85, .84, 1.22, 'rect', 1, .1, C, 1, 'shelf', 180, stone=False, wood=True); window(q, 2.0, 3.85, .84, 1.22, 'rect', 1, .1, C, 0, None, 181, stone=False, wood=True); window(q, 0, 7.0, .64, .82, 'round', 0, .1, C, .8, 'crucifix', 182, stone=False, d=1.2); beam(b, up.P(-.45, 6.95, .03), up.P(.45, 6.95, .03), .2, .09, OAK); tube(b, [up.P(.37 * math.cos(a), 7.50 + .37 * math.sin(a), .03) for a in np.linspace(0, math.pi, 12)], .055, 'TIMBER', DARKOAK, 3, 7)
    for x in (-W + .08, -1.05, 1.05, W - .08): T((x, 3.15), (x, 6.35))
    T((-W, 6.34), (W, 6.34), .20); [T((x, 6.45), (x * .98, 8.1)) for x in (-1.05, 1.05)]; T((-1.3, 8.05), (1.3, 8.05)); [T(a, e, .13) for a, e in (((-1.0, 3.2), (-.1, 6.25)), ((1.0, 3.2), (.1, 6.25)), ((-3.0, 5.5), (-2.5, 6.25)), ((3.0, 5.5), (2.5, 6.25)), ((-2.5, 6.45), (-1.05, 7.75)), ((2.5, 6.45), (1.05, 7.75)))]; q.done()
    for sg in (-1, 1):
        s = Wall(b, 'PLASTER', [(-j, 3.05), (d, 3.05), (d, 6.4), (-j, 6.4)], (sg * W, 0, 0), (0, 0, 1), (sg, 0, 0), seed=88 + sg, p1=0, depth=.25, p2=.4); window(s, 2.2 if sg < 0 else 4.0, 4.0, .72, 1.0, 'rect', 1, .1, C, .9, None, 190 + sg, stone=False, wood=True, d=1.4); s.done(); [beam(b, s.pl.P(z, 3.1, .015), s.pl.P(z, 6.4, .015), .17, .07, DARKOAK, up=tuple(s.pl.n)) for z in (-.32, .9, 3, 5.5, 6.9)]; [beam(b, s.pl.P(-j, y, .015), s.pl.P(d, y, .015), .19, .07, DARKOAK, up=tuple(s.pl.n)) for y in (3.12, 6.3)]
    roof(b, W, 6.4, 2.8, -j, d, 'TILE', .45, .48, .14, 81, sw=.24, sh=.23); chimney(b, 1.45, 2.3, 4.9, 5.7, 10.4, 'RUBBLE', 89, pots=1); smoke(b, (1.88, 11.0, 5.3), 7)
    # the counter and its awning on two poles
    box(b, None, (-2.25, .88, -.82), (1.45, .97, .16), '#75593a', 'PLANK', ch=.02, p0=.24); [box(b, None, (-2.18 + k * .52, 0, -.72), (-2.18 + k * .52 + .50, .88, -.66), tuple(np.array(hexc('#5e4732')) * (.75 + .5 * ((k * 37 % 10) / 10))), 'TIMBER', grain=1) for k in range(7)]; awning(b, -2.5, 1.7, 2.98, 2.36, -.02, -1.55); [beam(b, (x, 0, -1.48), (x, 2.36, -1.48), .085, .085, OAK, up=(0, 0, 1)) for x in (-2.42, 1.62)]; [box(b, None, (x - .1, -.04, -1.58), (x + .1, .08, -1.38), C, ch=.03) for x in (-2.42, 1.62)]
    basket(b, (-1.75, .97, -.40), 3, .2, .15, 'loaf', False); basket(b, (-1.1, .97, -.36), 5, .2, .15, 'apple'); basket(b, (.75, .97, -.42), 6, .19, .14, 'egg', False); lathe(b, (-.45, .97, -.42), [(.13, 0), (.15, .02), (.15, .09), (.12, .11), (.001, .11)], 'FOOD', '#c2a455', n=14); scales(b, (.12, .97, -.45)); cat(b, (1.18, .97, -.40), 200, 3, '#26242a')
    [onions(b, (x, 2.42 - .02 * i, -1.36), 8, 11 + i, .46, c) for i, (x, c) in enumerate(((-2.05, '#96603c'), (-1.78, '#8a3a30'), (-1.5, '#a08a6a'), (1.02, '#96603c'), (1.28, '#8a3a30')))]; [leafclump(b, (x, 2.12, -1.36), .10, 34, 40 + i, '#5a6638', .11, 1.7, None) for i, x in enumerate((-.75, .55))]; lanternbox(b, (-.4, 2.08, -1.0), .085, .19, 1.5, 5, hang=(-.4, 2.56, -.9))
    # today's goods
    [crate(b, p, sx, sy, sz, yw, s, l, fl) for p, sx, sy, sz, yw, s, l, fl in (((-3.35, 0, -1.35), .68, .56, .58, 6, 1, True, None), ((-2.62, 0, -1.72), .56, .50, .50, -14, 2, False, 'turnip'), ((-3.30, .59, -1.36), .50, .40, .46, -9, 3, True, None), ((-3.62, 0, -.62), .70, .64, .60, 3, 5, True, None), ((-3.52, .67, -.60), .46, .36, .42, 17, 6, False, 'cabbage'))]
    [sack(b, p, s, hh, rr, o) for p, s, hh, rr, o in (((-4.45, 0, -1.05), 11, .64, .25, None), ((-4.05, 0, -1.95), 12, .60, .25, 'turnip'), ((-4.75, 0, -1.75), 13, .58, .24, None), ((-2.05, 0, -2.05), 15, .60, .24, 'onion'), ((-1.42, 0, -1.52), 17, .56, .22, None))]; basket(b, (-3.35, 0, -2.2), 8, .23, .2, 'cabbage'); basket(b, (-1.1, 0, -1.95), 9, .22, .2, 'pear'); barrel(b, (-2.45, 0, -1.05), 5, .86, .30)
    [hen(b, (x, 0, z), a, s, c, pk) for x, z, a, s, c, pk in ((-1.6, -3.0, 30, 21, '#8a5a34', True), (-.5, -3.5, 160, 22, '#c4b594', False), (.75, -2.8, 200, 23, '#5a3a26', True), (1.7, -3.3, 340, 24, '#9a6a3c', False))]; [box(b, None, (1.75 + .5 * k, .0, -.62), (2.05 + .5 * k, .02, -.3), C) for k in ()]
    shutter(b, up, -2.46, 3.84, .42, 1.2, -1, 155, '#46543f'); q2 = Sub(b, up.P(2.52, 3.86, .06), roll=9); box(q2, None, (0, -.06, -.02), (.42, 1.12, .02), '#46543f', 'PLANK', p0=.13)
    box(b, None, (-2.6, 3.52, -j - .34), (-1.4, 3.74, -j - .04), OAK2, 'TIMBER'); [herb(b, (-2.5 + k * .15, 3.70, -j - .19), 60 + k, k % 4) for k in range(8)]
    ladder(b, (-w - 1.35, 0, 1.2), (-w - .12, 4.2, 1.2)); crow(b, (.0, 9.42, -.7), 190, 8); crow(b, (.0, 9.42, 1.6), 20, 9); slate_ = None
    nameboard(b, 0, 3.24, 2.1, .56, -j - .06, 'Almonry', 'purse'); bracket_sign(b, w - .12, 3.35, 'purse', z=-j); post(b, (-.4 + 2.2 + .35, 0, -2.6), 9); lanternbox(b, (2.97, 2.30, -.36), .085, .19, 1.0, 4.6, hang=(2.97, 2.62, -.36)); tube(b, [(2.97, 2.63, .02), (2.97, 2.64, -.40)], .012, 'IRON', n=5)
    return b, 9.6, (-.4, -1.6)
def awning(b, x0, x1, y1, y0, z1, z0, n=10):
    """striped canvas, sagging between its battens, faded along the folds, a scalloped hem with one torn"""
    A0, B0 = '#a39878', '#7a2f2a'; m = 7; k = 6; P = lambda s, t: A(x0 + (x1 - x0) * s, y1 + (y0 - y1) * t - .10 * math.sin(math.pi * t) * (.6 + .4 * math.sin(s * 9)) - .02 * math.sin(s * 31) * t, z1 + (z0 - z1) * t)
    for i in range(n):
        T = []; U = []
        for a in range(k):
            for q in range(m): s0, s1, t0, t1 = (i + a / k) / n, (i + (a + 1) / k) / n, q / m, (q + 1) / m; e = [P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)]; u = [(s0 * 4, t0 * 1.6), (s1 * 4, t0 * 1.6), (s1 * 4, t1 * 1.6), (s0 * 4, t1 * 1.6)]; T += [(e[0], e[1], e[2]), (e[0], e[2], e[3])]; U += [(u[0], u[1], u[2]), (u[0], u[2], u[3])]
        c = B0 if i % 2 else A0; b.add(S.part('CLOTH', 1, c, seed=i + 5), T, U, L=None)
        for h in range(2):
            s0, s1 = (i + h / 2) / n, (i + (h + 1) / 2) / n; f = [P(s0 + (s1 - s0) * x, 1) for x in np.linspace(0, 1, 7)]; dp = [0.10 + .10 * math.sin(math.pi * x) for x in np.linspace(0, 1, 7)]
            if (i, h) == (6, 1): dp = [.10, .12, .05, .03, .08, .16, .10]
            b.add(S.part('CLOTH', 2, c, seed=i + 9), [t for x in range(6) for t in ((f[x], f[x + 1], f[x + 1] - A(0, dp[x + 1], -.02)), (f[x], f[x + 1] - A(0, dp[x + 1], -.02), f[x] - A(0, dp[x], -.02)))], [t for x in range(6) for t in (((x * .03, 0), (x * .03 + .03, 0), (x * .03 + .03, .2)), ((x * .03, 0), (x * .03 + .03, .2), (x * .03, .2)))], L=None)
    beam(b, P(0, 1) + A(-.05, -.02, 0), P(1, 1) + A(.05, -.02, 0), .05, .05, OAK2, line=2); beam(b, P(0, 0) + A(-.05, 0, 0), P(1, 0) + A(.05, 0, 0), .06, .06, OAK2, line=2)
def scales(b, p): x, y, z = p; lathe(b, p, [(.07, 0), (.06, .02), (.014, .03), (.011, .32), (.02, .34), (.001, .37)], 'GOLD', n=10); tube(b, [(x - .17, y + .29, z), (x, y + .33, z), (x + .17, y + .33, z)], .008, 'GOLD', n=5); [(tube(b, [(x + s, y + .29 + (.04 if s > 0 else 0), z), (x + s + e, y + .10 + (.04 if s > 0 else 0), z)], .0025, 'IRON', line=0, n=4), ) for s in (-.17, .17) for e in (-.06, .06)]; [lathe(b, (x + s, y + .08 + (.04 if s > 0 else 0), z), [(.001, 0), (.05, .008), (.07, .025), (.068, .02)], 'GOLD', n=12, line=2) for s in (-.17, .17)]
@inside
def almonry_in(b):
    hall(b, 2.6, 2.75, .42, 2.6, '#9c7a4c'); r = rng(5)
    for q, yy in enumerate((1.05, 1.55, 2.05)):
        box(b, None, (-2.4, yy - .04, 2.15), (1.9, yy, 2.55), OAK, 'TIMBER'); x = -2.3
        while x < 1.7:
            k = r.random()
            if k < .28: pot(b, (x + .08, yy, 2.35), .075, .17, ['#7a5236', '#5e6e6a', '#93836a', '#6a3a2c'][int(r.integers(4))], int(r.integers(99))); x += .20
            elif k < .5: lathe(b, (x + .10, yy, 2.35), [(.09, 0), (.115, .03), (.10, .08), (.001, .10)], 'FOOD', ['#a87838', '#c4a04c', '#8a5a30'][int(r.integers(3))], n=12); x += .24
            elif k < .72: [lathe(b, (x + .04 + .06 * i, yy, 2.32), [(.024, 0), (.026, .09), (.010, .13), (.012, .17)], 'PAINT', ['#4a6a4c', '#6a4a30', '#3e5468'][i % 3], n=8, line=1) for i in range(3)]; x += .22
            elif k < .86: box(b, None, (x, yy, 2.22), (x + .22, yy + .16, 2.48), OAK2, 'TIMBER'); x += .27
            else: x += .12
    box(b, None, (-2.4, 0, 1.6), (1.9, .55, 2.5), OAK, 'PLANK'); b.lamp((-1.4, 2.2, .95), '#ffb45c', 6.5, 1.9); b.lamp((.7, 2.2, .95), '#ffb45c', 6.5, 1.9)

def cellarium(az, r, yaw):
    """the store: great dark blocks, oak doors wide open on ranked casks, a sack on its way down from the loft"""
    S.house = 9; b = Frame(az, r, yaw, 91, 9); w, h, rise, d = 3.75, 5, 3, 9; b.bend = bend_sag(h, rise, 0, d, .14); f = Wall(b, 'GRANITE', GABLE(w, h, rise), seed=91, p1=.6, depth=.5); pl = f.pl; C = '#a69c86'
    f.hole(outline(0, 0, 2.8, 3.0)); arch_stones(pl, 0, 0, 2.8, 3.0, 'rect', .34, .05, C, 9, 93, jh=.42); beam(b, (-1.85, 3.14, -.05), (1.85, 3.14, -.05), .30, .32, DARKOAK, bow=.025); [leaf(b, pl, 0, .03, 2.8, 2.94, 'rect', s, 1.38, 80, .40, 94 + s, '#624a34', (.14, .5, .86)) for s in (-1, 1)]
    for u, v, hh in ((-2.6, 1.3, 1.4), (2.6, 1.3, 1.4), (-1.45, 5.35, .95), (1.45, 5.35, .95)): o = outline(u, v, .13, hh); f.hole(o); arch_stones(pl, u, v, .13, hh, 'rect', .17, .03, C, 5, int(u * 9 + 100), jh=.32); quad(b, S.part('DARK', 0, '#0a0a0e'), pl.P(u - .3, v - .2, -.45), pl.P(u + .3, v - .2, -.45), pl.P(u + .3, v + hh + .2, -.45), pl.P(u - .3, v + hh + .2, -.45))
    o = outline(0, 5.25, 1.05, 1.25); f.hole(o); beam(b, pl.P(-.75, 6.58, .0), pl.P(.75, 6.58, .0), .22, .17, DARKOAK); beam(b, pl.P(-.72, 5.19, .05), pl.P(.72, 5.19, .05), .30, .11, OAK); quad(b, S.part('PAINT', 0, '#4a3420', house=109), pl.P(-.9, 5.0, -1.8), pl.P(.9, 5.0, -1.8), pl.P(.9, 6.8, -1.8), pl.P(-.9, 6.8, -1.8)); sack(b, pl.P(-.25, 5.25, -.7), 21, .5, .22); sack(b, pl.P(.28, 5.25, -.9), 22, .55, .22); b.lamp(pl.P(.1, 6.2, -1.1), '#ffa850', 3.2, .9)
    shutter(b, pl, -.54, 5.27, .52, 1.2, -1, 160, '#62482f'); shutter(b, pl, .54, 5.27, .52, 1.2, 1, 138, '#62482f'); o = [(.16 * math.cos(a), 7.15 + .16 * math.sin(a)) for a in np.linspace(0, 6.283, 14, endpoint=False)]; f.done(); quoins(pl, w, 1, 0, h, C, 96, .44, .62, .38); quoins(pl, -w, -1, 0, h, C, 97, .44, .62, .38)
    ls, rs = side_walls(b, 'GRANITE', w, h, 0, d, 92, rise); window(ls, 2.5, 1.6, .6, .8, 'rect', 1, .16, C, 1, 'none', 98, rm=False); ls.done(); rs.done(); roof(b, w, h, rise, 0, d, 'SLATE', .42, .0, .18, 91, verge='stone', vcol='#8e8876'); louvre(b, h + rise, 5.6, 95); cellar_in(b)
    # the hoist: beam, iron-bound wheel, rope, the sack
    beam(b, (0, 7.18, -1.75), (0, 7.18, .5), .22, .26, DARKOAK, bow=.01); beam(b, (0, 6.45, -.02), (0, 7.08, -.80), .11, .12, DARKOAK); wheel(b, (0, 6.92, -1.52), .17, 90, 0, 5, 5); rope(b, [(.0, 6.78, -1.52), (.005, 5.02, -1.52)], .014); rope(b, [(.0, 6.78, -1.36), (.40, 6.0, -1.0), (1.18, 4.9, -.40), (1.62, 3.9, -.16), (1.68, 1.5, -.12), (1.66, 1.28, -.10)], .012); sack(b, (0, 4.26, -1.52), 24, .66, .25); tube(b, [(-.16, 4.82, -1.52), (0, 5.02, -1.52), (.16, 4.82, -1.52)], .013, 'SACK', '#9c8454', 2, 6)
    # the lean-to over the split logs
    [beam(b, (x, 0, -1.16), (x, 1.78, -1.16), .12, .12, OAK, up=(0, 0, 1)) for x in (-3.72, -2.12)]; beam(b, (-3.95, 1.80, -1.16), (-1.9, 1.80, -1.16), .11, .12, OAK); q = (0, .36, 1.32); quad(b, S.part('PLANK', 3, '#6e583c', .22), (-4.0, 1.86, -1.38), (-1.85, 1.86, -1.38), (-1.85, 2.24, .0), (-4.0, 2.24, .0)); quad(b, S.part('PLANK', 3, '#6e583c', .22), (-4.0, 1.82, -1.38), (-1.85, 1.82, -1.38), (-1.85, 1.865, -1.38), (-4.0, 1.865, -1.38)); mossclump(b, (-3.5, 1.96, -1.0), .22, 5, .2); mossclump(b, (-2.5, 2.06, -.6), .28, 6, .16); rr = rng(9)
    for row in range(5):
        for i in range(8 - row % 2): x = -3.60 + i * .195 + (row % 2) * .10; y = .10 + row * .172; lg(b, x, y, -.92 + .06 * rr.random(), -.15, .088 + .012 * rr.random(), int(rr.integers(999)))
    [barrel(b, p, s, .92, .31) for p, s in (((-2.95, 0, -1.72), 3), ((-3.62, 0, -1.90), 4))]; barrel(b, (4.45, 0, -.72), 6); barrel(b, (5.10, 0, -1.02), 7, open_='WATER'); barrel(b, (4.75, 0, -1.72), 8, .84, .30, lying=62)
    crate(b, (2.3, 0, -.72), .82, .60, .60, 4, 2); crate(b, (2.28, .63, -.74), .56, .42, .44, -10, 7, False, 'apple'); [sack(b, p, s, .60, .24, o) for p, s, o in (((3.12, 0, -1.25), 31, None), ((3.62, 0, -.92), 32, 'turnip'), ((3.25, 0, -1.92), 33, None))]; basket(b, (1.72, 0, -1.65), 11, .24, .22, 'apple'); hen(b, (-1.0, 0, -2.75), 20, 31, '#9a6234', True); hen(b, (.6, 0, -3.1), 200, 32, '#c0b090'); cat(b, (2.05, .60 + .025, -.60), 190, 11, '#6a6260') if 0 else cat(b, (3.0, .0, -2.55), 170, 11, '#6a6260')
    nameboard(b, 0, 3.42, 2.6, .60, -.10, 'Cellarium', 'barrel'); bracket_sign(b, -w + .28, 3.4, 'barrel'); post(b, (2.2, 0, -2.75), 10)
    return b, h + rise + .3, (0, -1.8)
def lg(b, x, y, z0, z1, r, seed):
    a = np.linspace(0, 6.283, 9); k = .8 + .35 * np.abs(np.sin(a * 1.5 + seed)); tube(b, [(x, y, z0), (x, y, z1)], r, 'BARK', n=8, line=2, caps=False); p = S.part('TIMBER', 2, '#a8885a', seed=seed); b.add(p, [[(x, y, z0), (x + r * math.cos(a[i]), y + r * math.sin(a[i]), z0), (x + r * math.cos(a[i + 1]), y + r * math.sin(a[i + 1]), z0)] for i in range(8)], [[(0, 0), (.02 * math.cos(a[i]), r * math.sin(a[i])), (.02 * math.cos(a[i + 1]), r * math.sin(a[i + 1]))] for i in range(8)], L=None)
@inside
def cellar_in(b):
    p = S.part('GRANITE', 1, (.84, .74, .60), 0, 0, seed=900); quad(b, p, (-3.2, 0, 5.4), (3.2, 0, 5.4), (3.2, 4.6, 5.4), (-3.2, 4.6, 5.4)); [quad(b, p, (s * 3.2, 0, .5), (s * 3.2, 0, 5.4), (s * 3.2, 4.6, 5.4), (s * 3.2, 4.6, .5)) for s in (-1, 1)]; quad(b, S.part('FLAG', 1, seed=9), (-3.2, .02, .1), (3.2, .02, .1), (3.2, .02, 5.4), (-3.2, .02, 5.4)); quad(b, S.part('PLANK', 1, '#3a2a1c', .3), (-3.2, 4.4, .5), (3.2, 4.4, .5), (3.2, 4.4, 5.4), (-3.2, 4.4, 5.4)); [beam(b, (-3.2, 4.2, z), (3.2, 4.2, z), .22, .26, DARKOAK) for z in (1.4, 2.9, 4.4)]
    for row, (y, n) in enumerate(((.02, 4), (.70, 3), (1.38, 2))): [barrel(b, (-1.08 + i * .72 + row * .36, y, 4.2), row * 5 + i, .98, .33, lying=0) for i in range(n)]
    [barrel(b, (x, 0, z), 40 + int(z), .92, .31) for x, z in ((-2.6, 2.2), (-2.6, 3.0), (2.55, 2.0), (2.5, 2.8))]; lanternbox(b, (.75, 2.75, 2.3), .10, .22, 1.9, 7.5, hang=(.75, 4.1, 2.3)); lanternbox(b, (-.9, 2.75, 3.3), .09, .2, 1.5, 6, hang=(-.9, 4.1, 3.3)); [sack(b, (2.2, 0, 3.7), 41), sack(b, (2.6, 0, 3.9), 42)]; onions(b, (.1, 4.0, 2.6), 12, 3, .8)

def gate(az, r):
    """shut for the night: two squat towers, the oak leaves barred and the portcullis down before them; a watch-fire's light in one window"""
    S.house = 10; b = Frame(az, r, 0, 101, 10); C = '#98907c'; f = Wall(b, 'GRANITE', [(-4.6, 0), (4.6, 0), (4.6, 7.4), (-4.6, 7.4)], (0, 0, -.3), seed=101, p1=.7, depth=1.3); pl = f.pl
    prof = [(.55, .06), (.28, -.10), (0, -.26)]; f.hole(outline(0, 0, 3.6 + .55 * 2, 4.8 + .5, 'round', 14)); [arch_stones(pl, 0, 0, 3.6 + prof[i + 1][0] * 2, 4.8 + prof[i + 1][0] * .95, 'round', prof[i][0] - prof[i + 1][0] + .02, prof[i][1], ['#a69c86', '#8e8571'][i], 19 - i * 2, 105 + i, jh=.5, longshort=False, inner=0) for i in range(2)]
    g = outline(0, 0, 3.6, 4.8, 'round', 14); [pl.slab(S.part('PLANK', 3, '#5a4634', .24, 0, .6, seed=i), Polygon(g).intersection(shapely.box(-1.8 if i == 0 else .012, 0, -.012 if i == 0 else 1.8, 5)), -1.22, -1.10) for i in range(2)]
    for v in (.7, 1.95, 3.2): [(pl.slab(S.part('IRON', 2), [(s * .1, v - .055), (s * 1.62, v - .045), (s * 1.75, v), (s * 1.62, v + .045), (s * .1, v + .055)][::s], -1.10, -1.08), [lathe(b, pl.P(s * (.2 + .28 * k), v, -1.07), [(.001, -.025), (.028, 0), (.001, .025)], 'IRON', n=6, line=1) for k in range(6)]) for s in (-1, 1)]
    beam(b, pl.P(-1.85, 1.35, -1.02), pl.P(1.85, 1.35, -1.02), .16, .18, OAK); w_ = [(-1.38, .06), (-.55, .06), (-.55, 1.72), (-1.38, 1.72)]
    for k in range(-4, 5): x = k * .4; top = 3.0 + math.sqrt(max(0, 1.8 ** 2 - x * x)); beam(b, pl.P(x, .22, -.62), pl.P(x, top, -.62), .075, .055, '#4a4038', up=tuple(pl.eu), line=2); b.add(S.part('IRON', 2), [[pl.P(x - .05, .24, -.64), pl.P(x + .05, .24, -.64), pl.P(x, .02, -.62)], [pl.P(x - .05, .24, -.60), pl.P(x + .05, .24, -.60), pl.P(x, .02, -.62)]], None, L=None)
    for v in (.65, 1.25, 1.85, 2.45, 3.05, 3.65, 4.25): x = 1.8 if v < 3 else math.sqrt(max(.01, 1.8 ** 2 - (v - 3) ** 2)); beam(b, pl.P(-x, v, -.58), pl.P(x, v, -.58), .05, .075, '#4a4038', line=2)
    f.done(); banner(b, pl, 0, 7.05, .95, 1.65, off=.12, seed=9); quad(b, S.part('FLAG', 2, seed=5), (-1.8, .01, -.3), (1.8, .01, -.3), (1.8, .01, 2), (-1.8, .01, 2)); quad(b, S.part('GRANITE', 2, p0=9), (-4.6, 7.4, -.3), (4.6, 7.4, -.3), (4.6, 7.4, 2.2), (-4.6, 7.4, 2.2)); merlons(pl, -4.6, 4.6, 7.4, 7, 111); [pl.block(-4.6 + k * .92, -4.6 + (k + 1) * .92 - .012, 6.98, 7.14, -.1, .12, C, ch=.04) for k in range(10) if k not in (4, 5)]
    for s in (-1, 1):
        x0, x1 = (-6.8, -4.6) if s < 0 else (4.6, 6.8); q = Wall(b, 'GRANITE', [(x0, 0), (x1, 0), (x1, 9.4), (x0, 9.4)], (0, 0, -.9), seed=103 + s, p1=.8); window(q, (x0 + x1) / 2, 5.45, .5, 1.25, 'round', 2, .17, C, 1.1 if s < 0 else 0, 'candle', 104 + s, mull=False, deep=False); 
        if s < 0: 0
        o = outline((x0 + x1) / 2, 2.4, .13, 1.1); q.hole(o); arch_stones(q.pl, (x0 + x1) / 2, 2.4, .13, 1.1, 'rect', .17, .03, C, 5, 106, jh=.3); q.done(); [Wall(b, 'GRANITE', [(-.9, 0), (2.6, 0), (2.6, 9.4), (-.9, 9.4)], (x, 0, 0), (0, 0, 1), (n, 0, 0), seed=107 + n, p1=.6).done() for x, n in ((x0, -1), (x1, 1))]; merlons(q.pl, x0, x1, 9.4, 2, 113 + s, over=.16); [q.pl.block(x0 - .12 + k * .49, x0 - .12 + k * .49 + .48, 9.10, 9.28, -.1, .20, C, ch=.04) for k in range(5)]; [q.pl.block(x0 + .1 + k * .44, x0 + .3 + k * .44, 8.82, 9.10, -.1, .15, C, 'STATUE', ch=.04) for k in range(5)]; quoins(q.pl, x1, 1, 0, 8.8, C, 115, .46, .62, .38); quoins(q.pl, x0, -1, 0, 8.8, C, 116, .46, .62, .38); quad(b, S.part('GRANITE', 1, p0=20), (x0, 9.4, -.9), (x1, 9.4, -.9), (x1, 9.4, 2.6), (x0, 9.4, 2.6))
        lanternbox(b, (s * 2.75, 2.75, -.78), .10, .23, 1.5, 6.5, hang=(s * 2.75, 3.08, -.80)); tube(b, [(s * 2.75, 3.08, -.28), (s * 2.75, 3.12, -.84)], .015, 'IRON', n=6); tube(b, [(s * 2.75, 2.7, -.28), (s * 2.75, 2.98, -.62)], .012, 'IRON', n=6)
    b.lamp((-5.7, 6.0, .8), '#ffa850', 4.5, 1.6); post(b, (2.2, 0, -2.6), 12); bench(b, -4.3, -2.7, -.85, -.5, .46, 5); box(b, None, (3.2, 0, -.9), (3.7, .5, -.5), OAK, 'TIMBER') if 0 else barrel(b, (3.45, 0, -.75), 14, .8, .28, open_='WATER')
    return b, 10, (0, -1)
def merlons(pl, u0, u1, y, n, seed, over=0, fallen=(), h=.95):
    r = rng(seed); L = (u1 - u0) / (n * 2 - 1) if n > 1 else u1 - u0; col = '#837f76'
    for k in range(n):
        a = u0 - over + k * 2 * L * (1 + 2 * over / (u1 - u0)); e = a + L * (1 + 2 * over / (u1 - u0))
        if r.random() < .06 or k in fallen: pl.block(a, e, y, y + .22, -.62, over, col, 'GRANITE', ch=.05, p1=.9, p0=99); continue
        hh = h * (.94 + .1 * r.random()); m = 2
        for q in range(2):
            yy = y + q * hh / 2; cut = (a + (e - a) * (.4 + .2 * r.random()))
            for s0, s1 in ((a, cut), (cut, e)): pl.block(s0 + .006, s1 - .006, yy + .004, yy + hh / 2 - .004, -.62, over + .02 * r.random(), tuple(np.array(hexc(col)) * (.76 + .44 * r.random())), ch=.045, p1=.9)
        pl.block(a - .06, e + .06, y + hh, y + hh + .11, -.68, over + .07, tuple(np.array(hexc('#8f897b')) * (.85 + .25 * r.random())), ch=.045, p1=1.2)
def wallrun(p0, p1, seed, mat, WH=6, WT=1.6):
    """a straight stretch of the curtain wall, its walk and merlons, patched, stained under every drain"""
    S.house = 0; p0, p1 = A(*p0), A(*p1); L = np.linalg.norm(p1 - p0); 
    if L < .5: return
    t = (p1 - p0) / L; mid = (p0 + p1) / 2; out = A(-t[1], t[0]); az = math.degrees(math.atan2(mid[0], mid[1])); f = math.degrees(math.atan2(out[0], out[1])); b = Frame(az, float(np.hypot(*mid)), ((f - az + 540) % 360) - 180, seed, 0, .05); w = Wall(b, mat, [(-L / 2, 0), (L / 2, 0), (L / 2, WH), (-L / 2, WH)], seed=seed, p1=.55, p2=0, col=(.86, .86, .88)); r = rng(seed); pl = w.pl; w.done(); quad(b, S.part('FLAG', 1), (-L / 2, WH, 0), (L / 2, WH, 0), (L / 2, WH, WT), (-L / 2, WH, WT)); n = max(2, int(L / 1.9)); merlons(pl, -L / 2 + .3, L / 2 - .3, WH, n, seed + 50); u = -L / 2 + .02
    while u < L / 2: e = min(L / 2, u + .8 + .5 * r.random()); pl.block(u, e - .01, WH - .16, WH, -.1, .10, tuple(np.array(hexc('#89826f')) * (.8 + .3 * r.random())), ch=.04, p1=1.); u = e
    for q in np.arange(-L / 2 + 2, L / 2 - 1.5, 4.3): u = q + r.random(); pl.block(u - .13, u + .13, WH - .52, WH - .30, -.1, .34, '#7c776a', ch=.04); b.stain((u, WH - 1.9, -.05), (.34, 1.7, .5), (.40, .40, .38), .85)
    for q in np.arange(-L / 2 + 1.2, L / 2 - 1, 2.9):   # the foot: tumbled stones, nettles, ivy here and there
        u = q + r.random() * 1.4
        if r.random() < .5: rubble(b, (u, 0, -.35 - .3 * r.random()), 5 + int(4 * r.random()), int(r.integers(9999)))
        else: [weed(b, (u + (r.random() - .5) * .9, 0, -.18 - .4 * r.random()), int(r.integers(9999)), .35 + .35 * r.random()) for _ in range(4)]
        if r.random() < .22: ivy(b, pl, u - .5, u + .7, 3.4 + 2.2 * r.random(), 5, int(r.integers(9999)))
    return b
def rubble(b, p, n, seed, s=.17):
    r = rng(seed)
    for i in range(n): c = A(*p) + A((r.random() - .5) * 1.1, 0, (r.random() - .5) * .45); k = s * (.45 + .9 * r.random()); q = Sub(b, c + A(0, k * .28, 0), yaw=r.random() * 360, pitch=(r.random() - .5) * 34, roll=(r.random() - .5) * 34); box(q, None, (-k, -k * .55, -k * .7), (k, k * .5, k * .7), tuple(np.array(hexc('#7e7767')) * (.7 + .5 * r.random())), ch=k * .22, p1=1.1, line=2)
def weed(b, p, seed, h=.5, col='#48562f'):
    r = rng(seed)
    for i in range(4): a = r.random() * 6.28; H = h * (.6 + .5 * r.random()); e = A(*p) + A(.10 * math.cos(a), H, .10 * math.sin(a)); tube(b, [p, A(*p) + A(.02 * math.cos(a), H * .5, .02 * math.sin(a)), e], [.007, .005, .003], 'BLADE', col, 1, 4); [leafclump(b, A(*p) + (e - A(*p)) * t, .07, 7, int(r.integers(9999)), col, .10 * (1.2 - t * .5)) for t in (.35, .6, .85, 1.0)]
def wtower(az, r, seed, WH=6):
    """a round tower where the wall turns, capped in slate"""
    S.house = 0; b = Frame(az, r, 0, seed, 0, .04); R = 1.75; H = WH + 1.6; n = 14
    for k in range(n): a0, a1 = -math.pi / 2 + (k - .5) / n * 6.2832, -math.pi / 2 + (k + .5) / n * 6.2832; p, q = A(R * math.cos(a0), 0, R * math.sin(a0)), A(R * math.cos(a1), 0, R * math.sin(a1)); m = (p + q) / 2; L = np.linalg.norm(q - p); pid = S.part('GRANITE', 2, (1, 1, 1), H, .9, 0, seed=seed); quad(b, pid, p, q, q + A(0, H, 0), p + A(0, H, 0), [(k * L, 0), (k * L + L, 0), (k * L + L, H), (k * L, H)]); pl = Plane(b, m, q - p, unit(m)); pl.block(-L / 2, L / 2 - .008, H - .26, H, -.1, .16, '#8d877a', ch=.04); [pl.block(u, u + .15, H - .50, H - .26, -.1, .12, '#857f72', 'STATUE', ch=.03) for u in (-.3, .08)]
    for a in (-math.pi / 2, -math.pi / 2 + .9, -math.pi / 2 - .9): pl = Plane(b, (R * math.cos(a), 0, R * math.sin(a)), (-math.sin(a), 0, math.cos(a)), (math.cos(a), 0, math.sin(a))); pl.slab(S.part('DARK', 1, '#0c0c10'), outline(0, 4.5, .13, 1.0), .0, .012); arch_stones(pl, 0, 4.5, .13, 1.0, 'rect', .17, .05, '#8d877a', 5, seed + int(a * 5), jh=.3)
    spire(b, (0, 0), R + .36, H - .01, 2.5, 10, 'SLATE', math.pi / 10, .3, seed); lathe(b, (0, H + 2.42, 0), [(.05, 0), (.10, .08), (.04, .16), (.03, .6), (.001, .62)], 'LEAD', n=8)
def cart(az, r, yaw):
    """the gate-cart with its load half off, the mule asleep in the shafts"""
    S.house = 0; b = Frame(az, r, yaw, 131, 0); col = '#6e563a'; [box(b, None, (-1.3, .62, -.60 + k * .2), (1.0, .68, -.60 + k * .2 + .19), tuple(np.array(hexc(col)) * (.75 + .1 * k)), 'TIMBER') for k in range(6)]
    for z in (-.63, .63): [beam(b, (-1.3, y, z), (1.02, y, z), .04, .12, col, line=2) for y in (.78, .98)]; [beam(b, (x, .60, z * 1.03), (x, 1.10, z * 1.03), .06, .05, OAK, up=(1, 0, 0), line=2) for x in (-1.2, -.35, .6)]; beam(b, (.6, .66, z * .68), (2.72, .92, z * .68), .075, .085, '#75583a')
    [beam(b, (-1.33, y, -.62), (-1.33, y, .62), .04, .12, col, line=2) for y in (.78, .98)]; beam(b, (-.15, .56, -.80), (-.15, .56, .80), .10, .10, OAK); wheel(b, (-.15, .56, -.76), .56, 0, 0, 6); wheel(b, (-.15, .56, .76), .56, 0, 0, 7)
    sack(b, (-.85, .68, -.15), 51, .58, .24); sack(b, (-.30, .68, .18), 52, .58, .25); sack(b, (-.95, .68, .32), 53, .5, .22); crate(b, (.55, .68, .02), .56, .42, .6, 4, 9); beam(b, (-1.25, 0, 0), (-1.22, .62, .0), .06, .06, OAK, up=(1, 0, 0)); mule(b, (1.62, 0, 0), 0); b_ = Sub(b, (2.95, 0, -.3)); bucket(b_, (0, 0, 0), seed=4)
    return b
def well(az, r, yaw=0):
    """a round of mossy stones worn by ropes, a tiled hood on two posts, windlass, bucket"""
    S.house = 0; b = Frame(az, r, yaw, 111, 0, .02); c = (0, 0, .9); r_ = rng(112); y = 0
    for row in range(4):
        h = .23 + .03 * r_.random(); n = 11; ph = row * .3 + r_.random() * .3
        for k in range(n):
            a = (k + ph) / n * 6.2832; wd = 6.2832 * .86 / n; q = Sub(b, (c[0] + .74 * math.cos(a), y, c[2] + .74 * math.sin(a)), yaw=-math.degrees(a) + 90); box(q, None, (-wd * .5 + .008, .004, -.15), (wd * .5 - .008, h - .006, .15 + .02 * r_.random()), tuple(np.array(hexc('#8b8472')) * (.68 + .5 * r_.random())), 'DRESSED', ch=.035, p1=1.15, line=3)
        y += h
    n = 9
    for k in range(n): a = k / n * 6.2832 + .1; wd = 6.2832 * .80 / n; q = Sub(b, (c[0] + .74 * math.cos(a), y, c[2] + .74 * math.sin(a)), yaw=-math.degrees(a) + 90); box(q, None, (-wd * .5, 0, -.20), (wd * .5 - .008, .12, .22), tuple(np.array(hexc('#9a9280')) * (.75 + .35 * r_.random())), ch=.045, p1=1.0)
    lathe(b, (0, .1, .9), [(.60, 0), (.60, .9)], 'DARK', '#0c0d10', n=20, line=0); b.add(S.part('WATER', 1), [[(0, .32, .9), (.6 * math.cos(x), .32, .9 + .6 * math.sin(x)), (.6 * math.cos(x + .4), .32, .9 + .6 * math.sin(x + .4))] for x in np.arange(0, 6.28, .4)], None, L=None)
    for x in (-.98, .98): beam(b, (x, -.1, .9), (x * .97, 2.35, .9), .15, .15, OAK, up=(0, 0, 1)); beam(b, (x * .98, 1.80, .9), (x * .55, 2.36, .9), .08, .08, OAK, up=(0, 0, 1)); beam(b, (x * .98, 1.95, .9), (x * .98, 2.36, .35), .07, .07, OAK); beam(b, (x * .98, 1.95, .9), (x * .98, 2.36, 1.45), .07, .07, OAK)
    [beam(b, (-1.2, 2.36, z), (1.2, 2.36, z), .09, .11, OAK) for z in (.30, 1.50)]; beam(b, (-1.2, 2.92, .9), (1.2, 2.92, .9), .10, .12, OAK); [beam(b, (x, 2.36, .30), (x, 2.92, .9), .07, .09, OAK) for x in (-1.12, 1.12)]; [beam(b, (x, 2.36, 1.5), (x, 2.92, .9), .07, .09, OAK) for x in (-1.12, 1.12)]
    slates(b, (-1.38, 2.38, .10), (1, 0, 0), (0, .62, .80), [(0, 0), (2.76, 0), (2.76, 1.02), (0, 1.02)], 'TILE', .23, .21, .34, seed=113, gone=.03); slates(b, (-1.38, 2.38, 1.70), (1, 0, 0), (0, .62, -.80), [(0, 0), (2.76, 0), (2.76, 1.02), (0, 1.02)], 'TILE', .23, .21, .34, seed=114); ridge(b, (-1.4, 3.02, .9), (1.4, 3.02, .9), .10, 'TILE', seed=5); [mossclump(b, (x, 2.56, .32), .16, 9 + i, .3) for i, x in enumerate((-.9, .3))]
    q = Sub(b, (0, 1.62, .9), roll=90); lathe(q, (0, -.95, 0), [(.075, 0), (.075, .25), (.085, .3), (.085, 1.6), (.075, 1.65), (.075, 1.9)], 'TIMBER', OAK2, n=12); [tube(b, [(x + .024 * math.cos(t) * 0 + (t / 6.283) * .026, 1.62 + .098 * math.sin(t), .9 + .098 * math.cos(t)) for t in np.linspace(0, 6.283, 9)], .014, 'SACK', '#a08a58', 1, 5) for x in np.arange(-.22, .2, .028)]; tube(b, [(.98, 1.62, .9), (1.12, 1.62, .9), (1.14, 1.36, .76), (1.30, 1.35, .76)], .018, 'IRON', n=6); rope(b, [(.05, 1.55, .80), (.05, 1.22, .80)], .013); bucket(b, (.05, .92, .80), .14, .24, 2); 
    lanternbox(b, (-.62, 1.96, .26), .095, .21, 1.25, 4.8, hang=(-.62, 2.30, .30)); WARM.append([*map(float, b.W(A(-.62, 1.96, .26))), 4.2, .5]); pot(b, (-.55, 0, -.02), .15, .34, '#74503a', 4); bucket(b, (.62, 0, -.08), .15, .27, 7); rubble(b, (-1.2, 0, .3), 4, 77, .12); [weed(b, (x, 0, z), i, .3) for i, (x, z) in enumerate(((-.95, .35), (.9, .3), (-.3, .06), (1.0, 1.3)))]; puddle_ = None
    return b
def memorial(az, r, yaw=0):
    """the stone of the lost doors: leaning, its cross worn, names cut under it going back beyond reading, a jar of flowers"""
    S.house = 0; b = Frame(az, r, yaw, 121, 0, .012); q = Sub(b, (0, 0, .12), pitch=5, roll=-2.5); f = [(-.48, 0), (.48, 0), (.46, 1.15), (.34, 1.42), (.12, 1.56), (-.12, 1.56), (-.34, 1.42), (-.46, 1.15)]; pl = Plane(q, (0, 0, -.13), (1, 0, 0), (0, 0, -1)); pid = S.part('STATUE', 3, '#393c3b', seed=9); g = Polygon(f); pl.slab(pid, g, -.26, .0); 
    N = 700; im = Image.new('RGBA', (N, int(N * 1.6)), (0, 0, 0, 0)); 
    for (x0, x1, y0, y1) in ((-.035, .035, .82, 1.36), (-.18, .18, 1.12, 1.19)): pl.slab(S.part('DARK', 1, '#1d1f22'), [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], .0, .003)
    r_ = rng(3)
    for k in range(7):
        y = .72 - k * .075; x = -.33 + .06 * r_.random()
        while x < .30: L = .03 + .07 * r_.random(); (pl.slab(S.part('DARK', 0, '#222427'), [(x, y), (x + L, y), (x + L, y + .022), (x, y + .022)], .0, .002) if r_.random() < .85 - k * .06 else None); x += L + .022
    WARM.append([*map(float, b.W(A(-.2, .35, -.35))), 2.2, .4]); mossclump(b, (-.30, .02, -.12), .16, 3); mossclump(b, (.28, .0, -.10), .14, 4); box(b, None, (-.62, -.05, -.30), (.62, .10, .42), '#84806f', ch=.04, p1=1.2); [candle(b, (x, .10, -.20), hh, .026, .6, 2.6, i) for i, (x, hh) in enumerate(((-.38, .12), (-.27, .06), (.36, .09)))]; pot(b, (.12, .10, -.21), .05, .12, '#6a5a48', 2); [(tube(b, [(.12, .20, -.21), (.12 + .05 * math.cos(a), .36, -.21 + .04 * math.sin(a))], .004, 'BLADE', '#5a6a3c', 1, 4), lathe(b, (.12 + .05 * math.cos(a), .35, -.21 + .04 * math.sin(a)), [(.001, 0), (.020, .012), (.001, .022)], 'FOOD', c, n=7, line=1)) for a, c in ((0, '#c8bfa8'), (1.4, '#8a3a34'), (2.9, '#c8bfa8'), (4.3, '#b8a04c'))]
    [weed(b, (x, 0, z), i + 40, .32) for i, (x, z) in enumerate(((-.62, .1), (.66, .2), (.6, -.25)))]
    return b
