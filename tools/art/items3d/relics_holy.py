"""Relics of the church and the penitent (2026-12-23): boxes, books, papers, cords, cloth. See README.md."""
from kit import *
from relics import curl, frayed, arc, flat, TAU, shell_of, pot
from supplies import part, wh, sit
from relics_wild import surfy

GLT, IRN = ('#c29a44', '#7a5a26'), ('#5e6068', '#6d3e26')


def lump_of(b, m, kind, c, p, **k): b.add(m, kind, c[0], c[1], p, **k)


# ================================================================== boxes
@model('rl_reliquary', stands=True, turn=14, size=1.0)
def _(b):
    """a gilt house for bones: a steep roof with a cross on its ridge, a knob at each corner, an arched window with a skull behind it, one green stone"""
    W, D, H, R = .066, .030, .074, .108; g2 = dict(shine=.35, gloss=10); G = ('#c89a3e', '#8a6226'); GD = ('#b4852f', '#74501e'); b.brass(rbox(W * 2 + .014, .009, D * 2 + .014, .002).move(0, .0125, 0), .02, GD, **g2); b.brass(box(-W, W, .015, H, -D, D, .0015, (4, 3, 3), .0008, 2), .02, G, **g2); b.brass(add([ball(.0088, .0080, .0088, 14).move(x * (W + .002), .0080, z * (D + .002)) for x in (-1, 1) for z in (-1, 1)]), .02, GLT, shine=.8)
    e = .003; roof = Mesh([(-W - e, H - .002, -D - e), (W + e, H - .002, -D - e), (W + e, H - .002, D + e), (-W - e, H - .002, D + e), (-W - e, R, 0), (W + e, R, 0)], [(0, 1, 5), (0, 5, 4), (2, 3, 4), (2, 4, 5), (0, 4, 3), (1, 2, 5), (0, 3, 2), (0, 2, 1)], crease=.98); b.brass(roof, .02, ('#d6a848', '#96702e'), **g2); ny = lambda v, o=0: (H - .002 + (R - H + .002) * v + o * .7, -(D + e) * (1 - v) - o * .7)
    b.brass(add([tube([(x, *ny(.02, .001)), (x, *ny(.97, .001))], .0022, 6) for x in (-W - e + .003, -.024, W + e - .003)] + [tube([(-W - e, *ny(.01)), (W + e, *ny(.01))], .0030, 6), tube([(-W - e - .002, R, 0), (W + e + .002, R, 0)], .0046, 8)] + [ball(.0085, n=14).move(x * (W + e + .003), R + .001, 0) for x in (-1, 1)] + [ball(.0078, n=13).move(x * (W + .002), H, -D - .002) for x in (-1, 1)]), .02, GD, shine=.7)
    b.brass(add([box(-.0060, .0060, 0, .046, -.0036, .0036, .001), box(-.0190, .0190, .0215, .0325, -.0036, .0036, .001)]).rot('x', 12).move(0, R, 0), .02, ('#d6a848', '#96702e'), shine=.6); z = -D - .0006; y0 = .021 ; r = .0195; ar = [(-r, y0)] + [(np.cos(a) * r, y0 + .024 + np.sin(a) * r * .95) for a in np.linspace(np.pi, 0, 16)] + [(r, y0)]; b.paint(plate(ar, .0008).move(0, 0, z - .0004), '#1a100c'); b.brass(tube([(x, y, z - .0008) for x, y in ar], .0032, 7, closed=True), .0, GD, shine=.7)
    k = 1.55
    def f(p):
        x, y, w_ = p[..., 0] / k, (p[..., 1] - y0) / k, (p[..., 2] - z) / k; q = np.stack([x, y, w_], -1); d = smin(s_ell(q, (0, .0165, 0), (.0092, .0088, .0062)), s_ell(q, (0, .0075, -.0005), (.0058, .0056, .0050)), .003); return smax(d, -np.minimum(np.minimum(s_ell(q, (-.0038, .0155, -.0062), (.0031, .0034, .005)), s_ell(q, (.0038, .0155, -.0062), (.0031, .0034, .005))), s_ell(q, (0, .0106, -.0057), (.0011, .0019, .003))), .0006) * k
    b.bone(sdf(f, (-.016, y0 - .001, z - .011), (.016, y0 + .041, z + .008), .0012), ('#e6dcc0', '#9c8c66')); b.paint(add([ball(.0046, .0050, .0012, 11).move(s * .0060, y0 + .0242, z - .0068) for s in (-1, 1)] + [tube([(x, y0 + .0050, z - .0082), (x, y0 + .0100, z - .0086)], .0006, 4) for x in (-.0044, 0, .0044)]), '#1a100c', ink=.2)
    b.gem(lathe([(.0001, .0078), (.0062, .0062), (.0105, .0020), (.0105, 0)], 6, crease=.98).scale(1.25, 1, .85).rot('x', -np.degrees(np.arctan2(R - H, D + e))).move(.024, *ny(.46, .001)), '#1f9a62', .16); b.brass(ringy((0, 0, 0), .0125, .0020, 'y', 24, .75).rot('x', -np.degrees(np.arctan2(R - H, D + e))).move(.024, *ny(.46, .001)), .0, GD, shine=.7)


@model('rl_tithe_box', stands=True, turn=26, size=1.0)
def _(b):
    W, D, H = .066, .044, .066; w = ('#6e4a2c', '#412917'); th = .015
    for y0, y1, s in ((.0, .032, 3), (.0325, H, 4)): b.wood(box(-W, W, y0, y1, -D, D, .0015, (6, 2, 4), .0010, s), w, 2.2, .35)
    for z0, z1, s in ((-D - .003, -.002, 5), (-.0012, D + .003, 6)): b.wood(box(-W - .003, W + .003, H + .0012, H + th, z0, z1, .002, (6, 2, 3), .0012, s), ('#7a5432', '#48301b'), 2.2, .35)
    I = []; t = .0024; dx = .0085
    for x in (-.036, .036): I += [box(x - dx, x + dx, -.0002, H + th + t, -D - t - .003, -D - .0028, .0006), box(x - dx, x + dx, H + th, H + th + t, -D - t - .003, D + .004, .0006), box(x - dx, x + dx, 0, H, D, D + t, .0006)]
    for s in (-1, 1): I += [box(s * (W + .0032) - t / 2, s * (W + .0032) + t / 2, .001, H, z0, z0 + .012, .0005) for z0 in (-D, D - .012)] + [box(s * W - .013, s * W + .013, .001, H - .001, -D - t, -D, .0005).move(-s * .012, 0, 0)] + [box(s * (W + .001) - .002, s * (W + .001) + .002, 0, .013, -D - t, D, .0005)]
    b.iron(add(I), .30, IRN, .4); b.iron(add([ball(.0030, .0030, .0020, 9).move(x + o, y, -D - t - .0032) for x in (-.036, .036) for y in (.012, .028, .044, .060, .074) for o in (0,)] + [ball(.0030, .0018, .0030, 9).move(x, H + th + t + .0004, z) for x in (-.036, .036) for z in (-.030, -.010, .012, .032)]), .15, ('#7c7f88', '#6d3e26'))
    b.paint(box(-.0165, .0165, H + th - .001, H + th + .0009, -.014, -.0085, .0003), '#0c0806'); b.iron(add([box(-.022, .022, H + th, H + th + .0022, z0, z1, .0005) for z0, z1 in ((-.0215, -.0142), (-.0082, -.0010))] + [box(s * .0195 - .0028, s * .0195 + .0028, H + th, H + th + .0022, -.016, -.007, .0005) for s in (-1, 1)]), .2, IRN)
    b.iron(add([box(-.0095, .0095, .044, H + th, -D - .0062, -D - .0030, .0008), tube([(np.cos(a) * .0088, .0405 + np.sin(a) * .0125, -D - .0095) for a in np.linspace(-.15, np.pi + .15, 16)], .0026, 8)]), .2, ('#74767f', '#6d3e26')); pg = [(-.0135, .038), (.0135, .038), (.0145, .024), (.0085, .0135), (0, .0095), (-.0085, .0135), (-.0145, .024)]; b.iron(plate(pg, .0075, .0016).move(0, 0, -D - .0135), .25, ('#80838d', '#74442a'), .5); b.paint(add([box(-.0012, .0012, .0175, .0275, -D - .0142, -D - .0132, .0002)]), '#0c0806')


@model('rl_grave_dirt_locket', turn=10, size=1.04)
def _(b):
    """a silver locket sprung open, the lower shell heaped with grave earth, some of it spilled over the rim"""
    s = ('#d4d9e4', '#7c808c'); b.steel(pot(shell_of([(.030, 0), (.046, .003), (.055, .010), (.058, .018), (.058, .023)], .0062), .0004, 2, 56), .0, s); lid = pot(shell_of([(.024, 0), (.044, .0025), (.054, .008), (.058, .016)], .0058), .0004, 3, 56); b.steel(lid.rot('x', 122).move(0, .052, .082), .0, s); i = grid(lambda u, v: (np.cos(u * TAU) * .047 * v, .0072 + .0020 * v ** 4, np.sin(u * TAU) * .047 * v), 48, 6, wrapu=True); i.T = i.V.copy(); b.add(i.rot('x', 122).move(0, .052, .082), 'sheet', '#aab2c0', '#7e8694', (0, 0, 0, .5), shine=.8, gloss=12); b.steel(add([turned([(.0062, -.017), (.0062, .017)], 0, 12).move(0, .0215, .0600)]), .0, s); b.steel(add([ringy((0, .0100, -.076), .0135, .0044, 'y', 22), turned([(.0066, -.007), (.0066, .007)], 0, 10).rot('y', 90).move(0, .0125, -.0600)]), .0, s); q = rng(8)
    K = [(q.uniform(-.036, .036), q.uniform(-.034, .034), q.uniform(.0085, .0135)) for _ in range(16)]; top = lambda x, z: .019 + .024 * np.clip(1 - np.hypot(x, z) / .055, 0, 1) ** .75
    def f(p):
        d = np.maximum(p[..., 1] - top(p[..., 0], p[..., 2]), np.hypot(p[..., 0], p[..., 2]) - .0505) * .8
        for x, z, r in K: d = smin(d, s_box(p, (x, top(x, z) + r * .15, z), (r, r * .7, r * .85), r * .35), .0025) if np.hypot(x, z) < .044 else d
        for x, y, z, r in ((.046, .024, -.028, .0130), (.060, .013, -.040, .0140), (.070, .006, -.054, .0135), (.088, .005, -.050, .0095), (.054, .005, -.062, .0090)): d = smin(d, s_box(p, (x, y, z), (r, r * .75, r * .85), r * .35), .0045)
        return np.maximum(d + .0030 * noise(p * 80, 3) + .0016 * noise(p * 190, 4), -p[..., 1] + .0004)
    m = sdf(f, (-.058, -.001, -.082), (.104, .062, .056), .0022); m.crease = .62; m.T = m.V * 1.6; b.stone(m, ('#6b5b4a', '#3a3028'), shine=.02, ink=.55)


# ================================================================== books and papers
@model('rl_whetstone_psalter', turn=-18, size=1.02)
def _(b):
    W, D, T = .060, .078, .030; c = ('#7a3c26', '#4a2114'); r = .004; b.leather(box(-W, W, 0, r, -D, D, .0018, (6, 1, 6), .0008, 1), c); top = box(-W, W, T, T + r, -D, D, .0018, (8, 1, 8), .0010, 2); b.leather(top, c)
    sp = sweep([(-W + .002, T / 2 + r / 2, z) for z in np.linspace(-D, D, 5)], [(np.cos(a) * 1, np.sin(a) * 1) for a in np.linspace(0, TAU, 21)[:-1]], wh(5, .0085, (T + r) / 2 + .0002), up=(0, 1, 0)); b.leather(sp, c); b.leather(add([sweep(arc2(-W + .002, T / 2 + r / 2, .0098, (T + r) / 2 + .0018, z), circle(7), .0026) for z in (-.052, -.018, .018, .052)]), ('#8a4a2e', '#4a2114'))
    P = box(-W + .004, W - .005, r, T, -D + .005, D - .005, .001, (1, 6, 1), .0004, 3); P.T = np.stack([P.V[:, 0] + P.V[:, 2], P.V[:, 1] * 9, P.V[:, 2] * 0], 1); b.add(P, 'sheet', '#d6c79e', '#a08a5a', (0, 0, 0, .5), shine=.05)
    b.paint(add([box(-W + .006, W - .0046, y, y + .0007, -D + .0043, -D + .0052, .0001) for y in np.linspace(.008, .027, 6)] + [box(W - .0052, W - .0044, y, y + .0007, -D + .007, D - .007, .0001) for y in np.linspace(.008, .027, 6)]), '#8a744a', ink=.15)
    # the stone, worn hollow by blades, held down by the book's own strap
    y = T + r; st = surfy(lambda p: smax(s_box(p, (.002, y + .0095, .006), (.0155, .0095, .052), .004) + .0011 * noise(p * 40, 3), -(np.hypot(p[..., 1] - y - .0610, 0 * p[..., 0]) - .0440 + (p[..., 2] - .006) ** 2 * 3.2), .003), (-.02, y - .001, -.055), (.024, y + .024, .066), .0026); b.stone(st.move(-.002, 0, -.006).rot('y', 16), ('#8b9a92', '#5f6d66'), shine=.35)
    sx = lambda x: y + .0014 + .0200 * np.exp(-(np.maximum(np.abs(x + .002) - .0165, 0) / .0070) ** 2); X = np.concatenate([np.linspace(-W + .004, W + .003, 46)]); S = grid(lambda u, v: (-W + .004 + u * (2 * W - .001), sx(-W + .004 + u * (2 * W - .001)), -.024 + (v - .5) * .0155 + .004 * u), 48, 4); b.leather(thick(S, .0024), ('#94592f', '#5a3218')); b.leather(thick(grid(lambda u, v: (W + .0032 + .0012 * np.sin(v * 3), y + .001 - u * (y - .003), -.020 + (v - .5) * .0155), 12, 4), .0024), ('#94592f', '#5a3218')); b.steel(buckle((.040, -.0215), sx(.040) + .0016, .0112, 4, .0021), .1); b.leather(thick(grid(lambda u, v: (.046 + .050 * u, np.maximum(sx(.046) + .004 - .0 * u - 1.05 * np.maximum(u - .30, 0) * .050 * 1.0 / .7, .0024), -.034 - .016 * u + (v - .5) * .012), 16, 4), .0020), ('#94592f', '#5a3218')); sit(b)


def arc2(cx, cy, rx, ry, z): a = np.linspace(np.pi / 2, 3 * np.pi / 2, 14); return np.stack([cx + np.cos(a) * rx, cy + np.sin(a) * ry, 0 * a + z], 1)


def page(poly, rise, seed=1, cell=.0036, c=('#cdb98a', '#947a4c')): return tk.sheet(poly, 0, .0011, rise, cell, seed)


@model('rl_almanac_page', turn=14, size=1.0)
def _(b):
    """torn from its book along the left, a corner burnt; ruled for the days, its folds not yet pressed out"""
    P = tk.ragged([(-.054, -.078), (.050, -.074), (.053, .010), (.056, .080), (-.050, .076), (-.056, .0)], .0044, .0014, 4); bite = sg.Point(.062, -.056).buffer(.040).union(sg.Point(.040, -.080).buffer(.022)); pg = sg.Polygon(P).buffer(0).difference(sg.Polygon(tk.ragged(np.asarray(bite.exterior.coords)[:-1], .004, .0018, 9))); pg = max(pg.geoms, key=lambda g: g.area) if pg.geom_type != 'Polygon' else pg; P = np.asarray(pg.exterior.coords)[:-1]
    h = lambda x, z: .0008 + .0075 * np.exp(-((x - .001) / .006) ** 2) * .55 + .0060 * np.exp(-((z - .004) / .007) ** 2) * .5 + .020 * np.clip((-x - .034) / .022, 0, 1) ** 2 * np.clip((z - .02) / .05, 0, 1) + .012 * np.clip((x - .030) / .024, 0, 1) ** 2 * np.clip((z - .04) / .04, 0, 1)
    ps = page(P, h, 4, .0030); ch, cl = part(ps, lambda v: np.where(v[:, 1] > -1, shapely.distance(bite.boundary, shapely.points(v[:, [0, 2]])), 9) - .0070 - .003 * noise(v * 90, 2)); b.add(cl, 'sheet', '#d3c08e', '#a2885a', (0, 0, 0, .7), shine=.04); ch1, ch2 = part(ch, lambda v: shapely.distance(bite.boundary, shapely.points(v[:, [0, 2]])) - .0032); b.paint(ch1, '#1c120c', shine=.05); b.paint(ch2, '#6e4826', shine=.05, ink=.2) if ch2 is not None else None
    Y = lambda x, z: float(h(np.float64(x), np.float64(z))) + .0016; inside = lambda x, z: pg.buffer(-.009).contains(sg.Point(x, z)); ln = lambda P_, r=.00055: [tube([(x, Y(x, z), z) for x, z in P_], r, 4)] if all(inside(*p) for p in P_) else []; L = []
    for z in np.linspace(.036, -.062, 9):
        for x0, x1 in ((-.045, -.026), (-.026, -.006), (.010, .028), (.028, .045)): L += ln([(x0, z), ((x0 + x1) / 2, z), (x1, z)], .0005)
    for x in (-.045, -.0255, -.006, .010, .0275, .045):
        for z0 in np.linspace(.036, -.0497, 8): L += ln([(x, z0), (x, z0 - .0123)], .0005)
    b.paint(add(L), '#a08358', ink=0); q = rng(5); M, H = [], []
    def hand(x, z, w, h, r, out):                    # a word in a clerk's hand: upright strokes close together, one tall now and then, a foot to some
        k = x
        while k < x + w: t = h * (1.55 if q.random() < .22 else 1.0) * q.uniform(.9, 1.1); out += ln([(k, z), (k + h * .22, z + t)], r); out.extend(ln([(k + h * .18, z + t * .96), (k + h * .55, z + t * .5)], r * .8) if q.random() < .4 else []); k += h * q.uniform(.42, .62)
    for z in np.linspace(.036, -.0497, 8):
        for x in (-.0435, -.0240, .0120, .0295):
            if q.random() < .88: hand(x, z - .0056, q.uniform(.0085, .0140), .0036, .00055, M)
            if q.random() < .75: hand(x, z - .0108, q.uniform(.0050, .0130), .0030, .00050, H if q.random() < .16 else M)
    b.paint(add(M), '#4a3420', ink=0); hand(.0115, .0575, .030, .0066, .0009, H); hand(.0115, .0445, .026, .0036, .0006, H); b.paint(add(H), '#96301e', ink=0)
    a = np.linspace(-1.15, 1.15, 14); cr = [(-.030 + np.cos(t) * .0095, .056 + np.sin(t) * .0095) for t in a] + [(-.0345 + np.cos(t) * .0098, .056 + np.sin(t) * .0086) for t in a[::-1]]; b.paint(slab(sg.Polygon(cr).buffer(0), .0010, 0, 0, .003, 2, .0004).move(0, Y(-.022, .056) - .0004, 0), '#3a2818', ink=0)


@model('rl_bounty_ribbon', turn=-12, size=1.0)
def _(b):
    P = tk.ragged([(-.066, -.020), (.010, -.034), (.060, -.022), (.050, .066), (-.010, .074), (-.060, .060)], .0048, .0020, 7); h = lambda x, z: .0010 + .016 * np.clip((z - .044) / .030, 0, 1) ** 2 + .011 * np.clip((-x - .044) / .020, 0, 1) ** 2 + .0030 * np.sin(x * 48 + z * 20) ** 2; b.add(page(P, h, 7, .0032), 'sheet', '#d6c28e', '#a2885a', (0, 0, 0, .7), shine=.04); Y = lambda x, z: float(h(np.float64(x), np.float64(z))) + .0016; q = rng(3); L = []
    for k, z in enumerate((.036, .025, .014, .003, -.008)):
        x = -.044
        while x < (.036 if k % 2 else .024): w = q.uniform(.005, .012); L.append(tube([(x + w * t, Y(x + w * t, z), z + .0012 * np.sin(t * 9 + k)) for t in (0, .3, .6, 1)], .0009, 4)); x += w + .0038
    b.paint(add(L), '#3a2818', ink=0); b.paint(add([tube([(x, Y(x, .049), .049 + .0016 * (j % 2)), (x + .008, Y(x + .008, .050), .0505)], .0014, 4) for j, x in enumerate((-.036, -.024, -.012, .002, .014))]), '#8c2a1a', ink=0)
    def rib(P0, w, s):
        P0 = smooth_path(P0, 8); d = np.gradient(P0, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; si = np.stack([-d[:, 2], 0 * d[:, 0], d[:, 0]], 1); n = len(P0); g = np.stack([P0 + si * (v * w) + np.where(np.arange(n)[:, None] >= n - 1, -d * .013 * (1 - abs(v)), 0) for v in (-1, -.5, 0, .5, 1)], 1); m = grid(lambda u, v: tuple(np.moveaxis(g[(u * (n - 1)).round().astype(int), (v * 4).round().astype(int)], -1, 0)), n, 5); b.cloth(thick(m, .0014), ('#3a3b45', '#22222a'), 500, .05, shine=.25, gloss=8)
    rib([(.022, .0085, -.016), (.010, .012, -.034), (-.006, .003, -.054), (-.020, .009, -.074), (-.036, .0022, -.092)], .0118, 1); rib([(.024, .0085, -.016), (.042, .0125, -.030), (.060, .0030, -.046), (.078, .0100, -.056), (.100, .0022, -.072)], .0118, 2)
    m = lathe([(.0001, 0), (.0200, 0), (.0225, .0035), (.0205, .0080), (.0165, .0085), (.0150, .0066), (.0001, .0062)], 36, wear=.0022, seed=5); m.T[:, 0] = m.V[:, 1]; b.wax(m.move(.022, .0080, -.014), '#6e1f16', 9, 0, gloss=18, shine=.6); b.wax(add([box(-.0095, .0095, .0140, .0165, -.0018, .0018, .0006), box(-.0018, .0018, .0140, .0165, -.0095, .0095, .0006)]).rot('y', 14).move(.022, 0, -.014), '#8a2a1e', 9, 0, ink=.7)


@model('rl_weeping_icon', turn=6, size=1.02)
def _(b):
    """a painted board with an arched head, lying back on its frame: a mourner in blue on tarnished gold, wet tracks down her face"""
    W, H, r = .050, .040, .050; ar = lambda s, y=0: np.array([(-W * s, -.070 + (1 - s) * W)] + [(np.cos(a) * W * s, .022 + np.sin(a) * W * s) for a in np.linspace(np.pi, 0, 26)] + [(W * s, -.070 + (1 - s) * W)]); up_ = lambda m: m.rot('x', 90).scale(1, 1, 1); L = lambda poly, y0, y1, **k: slab(sg.Polygon(poly), y1 - y0, 0, .0002, .0034, 3, .0018, **k).move(0, y0, 0)
    fr = sg.Polygon(ar(1.16)).difference(sg.Polygon(ar(.97))); base = L(ar(1.16), 0, .0080); b.wood(base, ('#6e3a20', '#40200f'), 2.4, .4); b.wood(slab(fr, .0075, 0, .0004, .0036, 4, .0030).move(0, .0078, 0), ('#7c4526', '#4a2412'), 2.4, .5); b.brass(L(ar(.98), .0078, .0088), .18, ('#c4963e', '#7e5e28'), shine=.12)
    F = lambda poly, y, c, **k: b.paint(L(poly, y, y + .0011), c, **{'ink': .55, **k}); sm = lambda P: smooth_path(A([(x, 0, z) for x, z in P]), 6, True)[:, [0, 2]]
    b.brass(L(np.stack([np.cos(np.linspace(0, TAU, 40)[:-1]) * .0250, .034 + np.sin(np.linspace(0, TAU, 40)[:-1]) * .0250], 1), .0088, .0096), .0, ('#e2bc62', '#9c7632'), shine=.12); F(sm([(-.047, -.066), (-.040, -.030), (-.026, -.004), (-.0195, .022), (-.0165, .044), (0, .0545), (.0165, .044), (.0195, .022), (.026, -.004), (.040, -.030), (.047, -.066), (.0, -.0685)]), .0095, '#28405c'); F(sm([(-.0100, .034), (-.0088, .0435), (0, .0480), (.0088, .0435), (.0100, .034), (.0062, .0225), (0, .0185), (-.0062, .0225)]), .0106, '#b78c62'); F(sm([(-.0105, .014), (0, .0195), (.0105, .014), (.008, .004), (0, -.002), (-.008, .004)]), .0104, '#1d3048')
    ln = lambda P, r_=.0008, c='#14202e': b.paint(tube(smooth_path(A([(x, .0118, z) for x, z in P]), 5), r_, 4), c, ink=0)
    for P in ([(-.012, .012), (-.020, -.014), (-.034, -.056)], [(.012, .012), (.018, -.018), (.026, -.058)], [(0, -.004), (-.003, -.030), (.004, -.062)], [(-.024, .004), (-.012, -.022), (-.014, -.056)]): ln(P)
    for s in (-1, 1): ln([(s * .0068, .0358), (s * .0040, .0345), (s * .0016, .0356)], .0009, '#3a1e12'); ln([(s * .0072, .0385), (s * .0042, .0400), (s * .0018, .0386)], .0006, '#3a1e12'); b.add(tube(smooth_path(A([(s * .0042, .0122, .0340), (s * .0046, .0122, .0270), (s * .0040, .0122, .0180), (s * .0062, .0122, .0040), (s * .0056, .0122, -.0100 - .008 * s)]), 5), np.linspace(.0008, .0016, 21), 6), 'glass', '#9cc2d0', None, (.25,), shine=2.2, gloss=30, ink=.4)
    ln([(0, .0365), (-.0010, .0300), (.0008, .0292)], .0006, '#3a1e12'); ln([(-.0028, .0246), (0, .0252), (.0028, .0244)], .0007, '#5a2418')


# ================================================================== cloth
@model('rl_mourning_veil', turn=0, size=1.02)
def _(b):
    """black gauze let fall from a comb of jet and pearl: gathered at the comb, spread and folded at the hem, which is worked in lace"""
    w = lambda z: .020 + .052 * np.clip((.060 - z) / .130, 0, 1) ** .75; q = rng(4); n = 26; hem = [(x, -.072 - .010 * np.sin(x * 26 + 1) + (.0040 if k % 2 else -.0022)) for k, x in enumerate(np.linspace(-.072, .074, 40))]; L = [(-w(z) * (1 + .04 * np.sin(z * 90)), z) for z in np.linspace(.060, -.066, 16)]; R = [(w(z) * (1 + .05 * np.sin(z * 70 + 2)), z) for z in np.linspace(-.066, .060, 16)]; P = np.array(L + hem + R)
    ph = lambda x, z: x / np.maximum(w(z), .01); f = lambda x, z: .0022 + (.0070 + .0085 * np.clip((.06 - z) / .13, 0, 1)) * np.abs(np.sin(ph(x, z) * 6.2 + .5 * np.sin(z * 34))) ** 1.3 + .012 * np.exp(-((z - .058) / .012) ** 2); m = tk.sheet(P, 0, .0016, f, .0030, 3); m.crease = .3; b.cloth(m, ('#3a3642', '#201e28'), 460, .05, shine=.22, gloss=7)
    Y = lambda x, z: float(f(np.float64(x), np.float64(z))) + .0020; ex = np.linspace(-.066, .068, 46); lz = lambda x: -.060 - .010 * np.sin(x * 26 + 1); b.paint(add([tube([(x, Y(x, lz(x)), lz(x)) for x in ex], .0011, 5)] + [tube([(x, Y(x, lz(x)), lz(x)), (x + .0015, Y(x + .0015, lz(x) - .005), lz(x) - .0050), (x + .0029, Y(x + .0029, lz(x)), lz(x))], .0007, 4) for x in ex[:-1:1]]), '#777184', ink=0)
    a = np.linspace(np.radians(18), np.radians(162), 13); c = A((0, 0, .050)); b.dark(add([tube(smooth_path([c + (np.cos(t) * .008, .012, np.sin(t) * .004), c + (np.cos(t) * .024, .0165, np.sin(t) * .022), c + (np.cos(t) * .034, .0120, np.sin(t) * .034)], 4), .0017, 6) for t in a] + [tube([c + (np.cos(t) * r, .0140 if r < .03 else .0115, np.sin(t) * r) for t in np.linspace(np.radians(8), np.radians(172), 26)], w_, 7) for r, w_ in ((.0345, .0030), (.021, .0020))] + [sweep([(-.024, .011, .049), (0, .014, .0475), (.024, .011, .049)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], wh(3, .0040, .0052), up=(0, 1, 0))]), ('#2a2830', '#18171d')); b.add(add([ball(.0054 - .0010 * abs(k - 4) / 4, n=13).move(*(c + (np.cos(t) * .0395, .0110, np.sin(t) * .0395))) for k, t in enumerate(np.linspace(np.radians(10), np.radians(170), 9))]), 'glass', '#d6d0c6', None, (.05,), shine=1.4, gloss=18)


@model('rl_hair_shirt', turn=-10, size=1.04)
def _(b):
    c = ('#7c5c3a', '#4a3420'); q = rng(3)
    def fold(y, h, s, dx=0):
        m = rbox(.148 - dx, h, .108 - dx * .7, h * .48, (12, 2, 10), .0030, s, 16, crease=.25); m.T = m.V.copy()[:, [0, 2, 1]] + s; m.V[:, 1] += .0022 * np.sin(m.V[:, 0] * 40 + s) * np.cos(m.V[:, 2] * 34); m.move(.001 * s, y + h / 2, 0); b.add(m, 'fur', *c, (0, 0, 0), shine=.05)
    for k in range(3): fold(.0008 + k * .0105, .0125, k + 2, .004 * (k % 2))
    y = .0330; top = lambda x, z: y + .0012 + .0022 * np.sin(x * 40 + 4) * np.cos(z * 34)
    n = np.linspace(np.pi, TAU, 18); nk = np.stack([np.cos(n) * .026, .050 + np.sin(n) * .0215], 1); b.paint(slab(sg.Polygon(np.concatenate([nk, [(.026, .0525), (-.026, .0525)]])), .0016, 0, 0, .004, 1, .0006).move(0, y - .0006, 0), '#1f150d'); b.add(tube([(x, y + .0022, z) for x, z in nk], .0032, 7), 'fur', '#a08258', '#6a5232', (0, 0, 0), shine=.05)
    def sleeve_(P, w0, w1, up_):
        P = np.array(P); t = np.linspace(0, 1, 26); Q = np.stack([np.interp(t, np.linspace(0, 1, len(P)), P[:, 0]), np.interp(t, np.linspace(0, 1, len(P)), P[:, 1])], 1); d = np.gradient(Q, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; s = np.stack([-d[:, 1], d[:, 0]], 1); W = w0 + (w1 - w0) * t; U = np.linspace(-1, 1, 9)
        g = np.array([[(Q[i, 0] + s[i, 0] * u * W[i], up_ + .0095 * (1 - u ** 2) ** .5 + .0010 * np.sin(i * .9 + u * 3), Q[i, 1] + s[i, 1] * u * W[i]) for u in U] for i in range(26)]); m = grid(lambda u, v: tuple(np.moveaxis(g[(u * 25).round().astype(int), (v * 8).round().astype(int)], -1, 0)), 26, 9); m.T = np.stack([(m.V[:, 0] - m.V[:, 2]), m.V[:, 0] + m.V[:, 2], m.V[:, 1]], 1); b.add(thick(m, .0026), 'fur', *c, (0, 0, 0), shine=.05); e = Q[-1]; f_ = d[-1]; b.add(tube([(e[0] + s[-1, 0] * u * W[-1], up_ + .0095 * (1 - min(u * u, 1)) ** .5 + .001, e[1] + s[-1, 1] * u * W[-1]) for u in U], .0026, 6), 'fur', '#a08258', '#6a5232', (0, 0, 0), shine=.05)
    sleeve_([(-.068, .030), (-.020, .000), (.040, -.036)], .0215, .0145, y); sleeve_([(.068, .032), (.024, .004), (-.038, -.036)], .0215, .0145, y + .0062); H = []
    for _ in range(90): x, z = q.uniform(-.070, .070), q.uniform(-.050, .050); a = q.random() * TAU; l = q.uniform(.004, .009); s = np.sign(x) if abs(x) > .058 else 0; H.append(tube([(x, top(x, z) - .001, z), (x + np.cos(a) * l * .6, top(x, z) + .0035 + .010 * (abs(x) < .04), z + np.sin(a) * l * .6), (x + np.cos(a) * l, top(x, z) + .004 + .008 * (abs(x) < .04), z + np.sin(a) * l)], [.0006, .0005, .0002], 4))
    for _ in range(70): e = q.random() * TAU; x, z = np.sign(np.cos(e)) * .074 if abs(np.cos(e)) > .6 else q.uniform(-.072, .072), 0; z = q.uniform(-.052, .052) if abs(x) > .0735 else -.054; yy = q.uniform(.004, .032); d = A((np.sign(x), 0, 0)) if abs(x) > .0735 else A((q.normal() * .3, 0, -1)); H.append(tube([A((x, yy, z)), A((x, yy, z)) + d * .006 + (0, q.normal() * .003, 0)], [.0006, .0002], 4))
    b.cord(add(H), ('#a08050', '#5c4226'), ink=.35)


# ================================================================== cords and crosses
@model('rl_knotted_cord', turn=0, size=1.0)
def _(b):
    c = ('#cbbf98', '#8a7c56'); P = smooth_path([(.082, .0062, .044), (.066, .0062, .064), (.036, .0062, .072), (.010, .0062, .056), (.012, .0062, .032), (.030, .0062, .012), (.018, .0062, -.008), (-.012, .0062, -.012), (-.044, .0062, -.008), (-.058, .0062, -.026), (-.038, .0062, -.046), (-.030, .0062, -.066), (-.048, .0062, -.084)], 8); b.cord(rope(P, .0062, 1), c); i = lambda k: P[int(k * (len(P) - 1))]; dr = lambda k: (lambda v: np.degrees(np.arctan2(-v[2], v[0])))(P[min(int(k * (len(P) - 1)) + 1, len(P) - 1)] - P[int(k * (len(P) - 1)) - 1])
    def knot(k, col, s=1.0):
        L = [tube([(.0052 * (j - 1) * s + .0030 * np.sin(a), .0098 * s + np.sin(a) * .0094 * s, np.cos(a) * .0112 * s) for a in np.linspace(0, TAU, 20)], .0046 * s, 8) for j in range(3)] + [tube(smooth_path([(-.0095 * s, .009 * s, .010 * s), (0, .0215 * s, .002 * s), (.0095 * s, .009 * s, -.0095 * s)], 6), .0046 * s, 8)]; m = add(L).rot('y', dr(k)); p = i(k); m.move(p[0], 0, p[2]); m.V[:, 1] = np.maximum(m.V[:, 1], .0004); b.cord(m, col)
    for k in (.10, .245, .72, .90): knot(k, c, .95 + .12 * np.sin(k * 40))
    knot(.505, ('#a32a20', '#5e1510'), 1.14); b.cord(add([frayed((.082, .005, .044), (.6, -1), n=8, L=.018, r=.0024, seed=2), frayed((-.048, .005, -.084), (-.8, -.7), n=8, L=.018, r=.0024, seed=5)]), c)


@model('rl_flagellants_scourge', turn=38, size=1.06)
def _(b):
    """a turned grip and four knotted cords thrown down as they fell: a loose hank that sweeps round to one side, crossed, of unlike length"""
    b.wood(turned([(.0001, .026), (.0078, .027), (.0100, .034), (.0090, .060), (.0104, .090), (.0096, .100), (.0132, .106), (.0140, .114), (.0095, .122), (.0001, .124)], .0140, 22, wear=.0006), ('#a26c40', '#663f20'), 2.6, .5); b.leather(wrap(.022, .048, .0104, .0032, 5, .0140), ('#6a3e28', '#3e2418')); c = ('#d6c9a4', '#94845c'); L, N, B = [], [], []
    for k, (P, kn) in enumerate((([(.026, .016, .003), (.000, .009, .010), (-.034, .0055, .012), (-.068, .0055, -.004), (-.086, .0055, -.034), (-.080, .0055, -.064), (-.060, .0055, -.078)], (.38, .66, .93)), ([(.026, .014, .000), (-.004, .0055, .000), (-.034, .0110, -.006), (-.058, .0055, -.024), (-.060, .0055, -.050), (-.042, .0055, -.066)], (.48, .92)), ([(.026, .014, -.002), (.000, .0055, -.010), (-.026, .0055, -.024), (-.054, .0130, -.030), (-.086, .0110, -.020), (-.112, .0055, -.026), (-.122, .0055, -.044)], (.34, .72, .94)), ([(.026, .016, -.003), (.006, .010, -.020), (-.006, .0055, -.044), (-.024, .0055, -.062), (-.050, .0110, -.064), (-.066, .0055, -.092)], (.46, .92)))):
        P = smooth_path(P, 7); L.append(rope(P, .0050, 1)); e = P[-1]; d = P[-1] - P[-4]; L.append(frayed((e[0], .0050, e[2]), (d[0], d[2]), n=5, L=.013, r=.0020, seed=k))
        for j, t in enumerate(kn): i = int(t * (len(P) - 1)); p = P[i]; v = P[min(i + 1, len(P) - 1)] - P[i - 1]; m = add([ball(.0092, .0078, .0084, 12, .0010, k + j), tube([(-.0035, .0050, -.0070), (0, .0088, 0), (.0035, .0050, .0070)], .0032, 7)]).rot('y', np.degrees(np.arctan2(-v[2], v[0]))).move(p[0], max(p[1], .0078), p[2]); (B if (k, j) in ((0, 1), (0, 2), (2, 1), (3, 1)) else N).append(m)
    b.cord(add(L), c); b.cord(add(N), c); b.cord(add(B), ('#7c2a1c', '#44130d'))


@model('rl_barbed_rosary', turn=-10, size=1.02)
def _(b):
    w = ('#8a4526', '#552512'); a = np.linspace(0, TAU, 29)[:-1] - np.pi / 2 + .3; R = lambda t: (np.cos(t) * .066 * (1 + .05 * np.sin(t * 2)), .026 + np.sin(t) * .042 * (1 + .06 * np.cos(t * 3))); q = rng(5); P = []
    for k, t in enumerate(a):
        x, z = R(t); P.append((x, .0066, z)); b.wood(ball(.0070, .0066, .0068, 13, .0004, k).move(x, .0066, z), w if k % 6 else ('#4c2716', '#2a140a'), 3, .6)
    b.dark(tube(np.array(P + P[:1]), .0014, 5), ink=.5); T = []
    for k in (1, 6, 11, 15, 20, 25):               # barbs of twisted wire between the beads
        t = (a[k] + a[k + 1]) / 2; x, z = R(t); d = np.degrees(np.arctan2(-(R(t + .1)[1] - z), R(t + .1)[0] - x)); B = [tube([(np.sin(u * 1) * .0018 * s, .0068 + np.cos(u) * .0040, np.sin(u) * .0040) for u in np.linspace(0, TAU, 10)], .0014, 6) for s in (1, -1)] + [tube([(0, .0075, 0), (s * .0040, .0110 + .004 * (s > 0), s2 * .0070), (s * .0066, .0125 + .008 * (s > 0), s2 * .0155)], [.0017, .0015, .0002], 6) for s, s2 in ((1, 1), (-1, -1), (1, -1), (-1, 1))]; T.append(add(B).rot('y', d).move(x, 0, z))
    b.steel(add(T), .25, ('#8f939d', '#7a4a2c')); p0 = A((R(-np.pi / 2 + .19)[0], 0, R(-np.pi / 2 + .19)[1])); D = A((.42, 0, -1.)); D /= np.linalg.norm(D)
    for k in range(3): p = p0 + D * (.0125 + .0135 * k); b.wood(ball(.0062, n=12).move(p[0], .0062, p[2]), w, 3, .6)
    o = p0 + D * .052; an = np.degrees(np.arctan2(D[0], -D[2])); g = lambda m: m.rot('y', -an).move(o[0], 0, o[2]); b.steel(ringy(tuple(p0 + D * .0500 + (0, .004, 0)), .0038, .0013, 'y', 12)); b.wood(g(add([box(-.0052, .0052, 0, .0074, -.044, .000, .001), box(-.0175, .0175, 0, .0074, -.0190, -.0095, .001)])), ('#5a2c18', '#34170c'), 3, .5); b.steel(g(add([box(-.0036, .0036, .0070, .0086, -.0415, -.0025, .0004), box(-.0150, .0150, .0070, .0086, -.0172, -.0113, .0004)])), .1)


@model('rl_ash_cross', turn=14, size=1.0)
def _(b):
    ash = lambda m, col, top: (lambda q: (b.wood(q[0], col, 2.4, .1), b.add(q[1], 'sheet', '#a8a299', '#746e66', (0, 0, 0, .8), shine=.02, ink=.08) if q[1] is not None else None))(part(m, lambda v: np.where(v[:, 1] > top - .0045, noise(v * np.array([60, 60, 34]), 6) + .5 * noise(v * 120, 7) - .12, -1.)))      # ash rubbed into the grain with a thumb
    ash(box(-.0125, .0125, 0, .0150, -.085, .072, .0022, (6, 3, 46), .0016, 3, long='z'), ('#a67c50', '#664a2e'), .0150); ash(box(-.052, .052, .0130, .0275, .018, .043, .0022, (34, 3, 8), .0016, 4).rot('y', -4), ('#b0865a', '#6e5032'), .0275)
    L = []; x = .0165; cz = .0305
    for s in (1, -1):
        for j in range(3): o = (j - 1) * .0046; L.append(curl([(-s * (x + .001), .006, cz - .0175 + o), (-s * x * .72, .0282, cz - .011 + o), (0, .0302 + .0014 * (s > 0), cz + o), (s * x * .72, .0282, cz + .011 + o), (s * (x + .001), .006, cz + .0175 + o)], .0023, n=6))
    c_ = ('#7a4a2a', '#48290f'); L += [ball(.0052, .0046, .0052, 10).move(.002, .0325, cz - .001), curl([(.002, .0325, cz), (.018, .026, cz - .014), (.030, .005, cz - .034), (.024, .0024, cz - .058), (.034, .0024, cz - .078)], .0021, .0016, 6), curl([(.002, .0325, cz), (-.014, .027, cz - .013), (-.022, .006, cz - .026), (-.032, .0022, cz - .032)], .0021, .0016, 6)]; b.leather(add(L), c_)


@model('rl_warding_salt', turn=0, size=1.04)
def _(b):
    c = ('#b7a782', '#7e6f4e')
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; d = s_ell(p, (-.062, .030, .012), (.046, .031, .038)); nk = s_cap(p, (-.022, .022, .006), (-.004, .020, .002), .0135, .0110); fl = s_cap(p, (.002, .020, .001), (.022, .022, -.002), .0100, .0200); a = np.arctan2(z - .004, y - .020); pl = .0024 * np.abs(np.sin(a * 5.5)) * np.clip((x + .040) * 30, 0, 1); d = smin(smin(d, nk, .020), fl, .010) - pl; inn = s_cap(p, (.010, .021, -.001), (.050, .024, -.004), .0100, .0230); return np.maximum(np.maximum(np.maximum(d, -inn), x - .026 - .004 * np.sin(a * 4)), -y + .0004) + .0009 * noise(p * 34, 3)
    m = sdf(f, (-.112, -.002, -.032), (.036, .066, .056), .0024); m.T = m.V[:, [0, 2, 1]].copy(); b.cloth(m, ('#d0c09a', '#94835e'), 900, .25); b.cord(add([ringy((-.006 + .0040 * k, .0200, .0035 - .001 * k), .0142, .0024, 'x', 22) for k in range(2)] + [curl([(-.004, .030, -.008), (.002, .016, -.022), (-.008, .003, -.036), (-.022, .003, -.042)], .0022, .0018, 6), curl([(-.004, .030, -.008), (.010, .018, -.020), (.012, .003, -.032)], .0022, .0018, 6)]), ('#8a6c3c', '#584322'))
    # poured out in a line that bends into a ring
    q = rng(3); T = smooth_path([(.012, 0, -.002), (.040, 0, .004), (.070, 0, -.010), (.084, 0, -.038), (.066, 0, -.062), (.034, 0, -.070)], 14); n = len(T); s = ('#efede6', '#bdb8ac'); d = np.gradient(T, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; si = np.stack([-d[:, 2], 0 * d[:, 0], d[:, 0]], 1); W = .0125 * (1 + .22 * np.sin(np.linspace(0, 1, n) * 24)) * np.interp(np.linspace(0, 1, n), [0, .1, .9, 1], [.8, 1, .85, .15]); U = np.linspace(-1, 1, 11); g = np.stack([T + si * (u * W)[:, None] + A((0, 1., 0)) * (.0110 * (1 - u * u) * W / .0125)[:, None] for u in U], 1); m = grid(lambda u, v: tuple(np.moveaxis(g[(u * (n - 1)).round().astype(int), (v * 10).round().astype(int)], -1, 0)), n, 11); roughen(m, .0014, 110, 4); m.V[:, 1] = np.maximum(m.V[:, 1], .0003); b.add(m, 'sheet', *s, (0, 0, 0, .4), shine=.3)
    b.add(ball(.0120, .0095, .0125, 14, .0014, 3).move(.014, .0135, -.001), 'sheet', *s, (0, 0, 0, .3), shine=.3); G = []
    for _ in range(9): i = int(q.random() * (n - 1)); p = T[i] + si[i] * q.choice([-1, 1]) * (W[i] + q.uniform(.001, .009)); r = q.uniform(.0040, .0066); G.append(rbox(r, r, r, .0003).rot('y', q.random() * 90).move(p[0], r / 2, p[2]))
    b.add(add(G), 'sheet', *s, (0, 0, 0, .1), shine=.6, ink=.45)


@model('rl_salt_crown', turn=10, stands=True, size=1.0)
def _(b):
    """a circlet of grown salt: a rough ring, and the cubes that stand on it"""
    s = ('#e6ebf0', '#a9b8c6'); q = rng(8); a = np.linspace(0, TAU, 97)[:-1]; m = sweep(np.stack([np.cos(a) * .058, .0125 + 0 * a, np.sin(a) * .050], 1), circle(12), wh(96, .0088, .0125), closed=True, up=(0, 1, 0)); roughen(m, .0032, 70, 3); m.V[:, 1] = np.maximum(m.V[:, 1], 0); b.add(m, 'sheet', *s, (0, 0, 0, .4), shine=.7, gloss=16); K, K2 = [], []
    for k in range(9):
        t = k / 9 * TAU + .22; c = A((np.cos(t) * .058, 0, np.sin(t) * .050)); h = .024; r = .0150 if k % 3 == 1 else .0128; dg = -np.degrees(t)
        cu = lambda e, y, o=(0, 0), tw=0, tl=0: rbox(e, e, e, .0008, crease=.95).rot('z', tl).rot('y', dg + tw).move(c[0] + o[0], y + e / 2, c[2] + o[1])
        K.append(cu(r * 1.05, .018, (0, 0), q.normal() * 12, q.normal() * 5)); K.append(cu(r * .82, .018 + r * .98, (q.normal() * .0018, q.normal() * .0018), 20 + q.normal() * 14, q.normal() * 9));
        if k % 3 == 1: K.append(cu(r * .62, .018 + r * 1.74, (q.normal() * .002, q.normal() * .002), 44, 6))
        o = c * 1.0; u = A((np.cos(t + .30) * .062, 0, np.sin(t + .30) * .054)); e = r * .60; K2.append(rbox(e, e, e, .0006, crease=.95).rot('x', q.random() * 50).rot('y', q.random() * 90).move(u[0], .020, u[2]))
    b.add(add(K), 'sheet', '#eef3f7', '#b4c3d0', (0, 0, .25, .3), shine=1.0, gloss=20); b.add(add(K2), 'sheet', *s, (0, 0, .25, .3), shine=1.0, gloss=20); b.add(add([rbox(e, e, e, .0004, crease=.95).rot('y', w).move(x, e / 2, z) for x, z, e, w in ((-.066, -.050, .0125, 20), (.070, -.046, .0095, 40))]), 'sheet', *s, (0, 0, 0, .2), shine=1.0, gloss=20)
