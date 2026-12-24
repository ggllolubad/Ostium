"""Relics of metal: rings, nails, hooks, chains, tools, instruments. Makers and stuffs are shared with relics.py."""
from relics import *
from supplies import part, sit, wh, crumbs
RUST = ('#63666f', '#7d4426')
_ksweep = sweep


def sweep(P, sec, scale=None, **k):
    """as geo.sweep; one (across, up) serves the whole path"""
    return _ksweep(P, sec, [scale] * len(P) if isinstance(scale, tuple) else scale, **k)


def band(r, w, th, y, bez=None, tilt=0):
    """a finger ring lying down, thicker at the far side where its face is"""
    a = np.linspace(0, TAU, 65)[:-1]; P = np.stack([np.cos(a) * r, 0 * a, np.sin(a) * r], 1); g = 1 + .45 * np.exp(-((((a - np.pi / 2 + np.pi) % TAU) - np.pi) / .7) ** 2)
    return sweep(P, A([(-1, -.9), (.4, -1), (1, -.55), (1, .55), (.4, 1), (-1, .9)]) * (th, w), np.stack([g, g], 1), closed=True, up=(0, 1, 0)).move(0, y, 0)


# ================================================================== rings, tokens, coins
@model('rl_drowned_signet', turn=-14, size=.96)
def _(b):
    b.patina(band(.052, .017, .011, .024), .24, ('#c0923c', '#5a8474'), 4); up = lambda q: q.rot('x', 30).move(0, .034, .058); b.patina(up(lathe([(.0001, .012), (.028, .012), (.031, .009), (.031, 0), (.022, -.008), (.0001, -.010)], 34)), .14, ('#c89a42', '#5a8474'), 6)
    b.paint(up(add([tube([(x, .0128, .010 + .0035 * np.sin(x * 420 + k)) if k < 9 else (x, .0128, 0) for x in np.linspace(-.020, .020, 16)], .0011, 5).move(0, 0, -.007 * k - .008) for k in range(2)] + [tube([(-.018, .0128, .006), (-.015, .0128, .018), (-.008, .0128, .010), (0, .0128, .021), (.008, .0128, .010), (.015, .0128, .018), (.018, .0128, .006)], .0013, 5)])), '#4a3410'); b.barnacles((-.044, .036, -.040), 5, .0095, 3)


@model('rl_fences_thumb_ring', turn=20, size=.96)
def _(b):
    b.brass(band(.054, .021, .008, .024), .12, ('#94702f', '#4e4020')); up = lambda q: q.rot('x', 34).move(0, .034, .060); b.brass(up(lathe([(.0001, .009), (.029, .009), (.031, .011), (.033, .008), (.033, 0), (.0001, 0)], 40)), .04, ('#c9a044', '#6a4c22'))
    b.paint(up(add([curl([(.006, .0095, .019), (-.004, .0095, .020), (-.009, .0095, .012), (-.013, .0095, .004), (-.008, .0095, .001), (-.010, .0095, -.005), (-.003, .0095, -.009), (-.004, .0095, -.016)], .0011, n=5), curl([(.006, .0095, .019), (.013, .0095, .010), (.010, .0095, -.004), (.012, .0095, -.017)], .0011, n=5)])), '#6a4a18'); b.wax(up(add([ball(.008, .005, .006, 12).move(.010, .000, -.031), ball(.005, .004, .005, 10).move(.018, -.002, -.028)])), '#c9b88c')


@model('rl_barrow_arm_ring', turn=10)
def _(b):
    c = ('#9aa3b2', '#4c5a58'); a = np.radians(np.linspace(-62, 242, 90)); P = np.stack([np.cos(a) * .070, 0 * a + .012, np.sin(a) * .056], 1); q = rope(P, .0115, 3); q.crease = .6; b.steel(q, .10, c)
    for k, s_ in ((0, 1), (-1, -1)): d = P[k] - P[k + s_]; d /= np.linalg.norm(d); e = P[k]; f = lambda p: smin(s_cap(p, e, e + d * .016, .0135, .0120), s_cap(p, e + d * .016, e + d * .034, .0100, .0055), .008); b.steel(sdf(f, e - .045, e + .045, .0024), .08, c); s = np.cross(d, (0, 1., 0)); b.paint(add([ball(.0024, .0018, .0024, 8).move(*(e + d * .014 + s * o + (0, .0115, 0))) for o in (-.006, .006)]), '#14100e')
    b.weed([(.050, .024, .040), (.030, .026, .050), (.004, .024, .058), (-.030, .022, .050)], .006, 4, ('#4a5a34', '#2c3820'))


@model('rl_bathhouse_token', turn=12)
def _(b):
    """a bath attendant's check of cast brass, worn thin: a tub and its steam, a thong through the hole"""
    t = np.linspace(0, TAU, 61)[:-1]; se = lambda c, k: np.sign(c) * np.abs(c) ** k; ol = np.stack([se(np.cos(t), .62) * .036, se(np.sin(t), .70) * .066], 1); hole = sg.Point(0, .046).buffer(.0085); g = ('#c79a48', '#7c5c2c'); b.brass(slab(sg.Polygon(ol).difference(hole), .012, .001, .0006, .005, 3, .004), .10, g, shine=.5); y = .0126; b.brass(tube(np.stack([ol[:, 0] * .86, 0 * t + y - .0006, ol[:, 1] * .91], 1), .0014, 6, closed=True), .05, ('#dcb266', '#8a6830'), shine=.6)
    b.paint(add([curl([(x, y, -.012), (x + .006, y, .002), (x - .004, y, .014), (x + .003, y, .026)], .0024, .0012, 6) for x in (-.015, 0, .015)] + [curl([(-.024, y, -.018), (0, y, -.022), (.024, y, -.018)], .0022, n=6), curl([(-.022, y, -.020), (-.018, y, -.040), (0, y, -.046), (.018, y, -.040), (.022, y, -.020)], .0022, n=6)] + [curl([(-.012, y, -.030), (-.004, y, -.031), (.006, y, -.030)], .0014, .0008, 5)]), '#4a3012', ink=.3); b.leather(add([curl([(-.002, .006, .040), (-.004, .019, .056), (-.014, .010, .080), (-.004, .005, .104), (.012, .005, .100), (.010, .010, .078), (.002, .019, .056), (.002, .008, .042)], .0050), ball(.0095, .007, .0090, 12).move(0, .014, .074)]), ('#94592f', '#5a3218'))


@model('rl_tithe_penny', turn=-20)
def _(b):
    """a hammered silver penny, black in its hollows and bright where thumbs have been, holed near its edge and worn on a cord; a long cross on it, a bite clipped out"""
    t = np.linspace(0, TAU, 81)[:-1]; R = .042 * (1 + .035 * np.cos(2 * t + .6) + .022 * np.cos(5 * t) - .16 * np.exp(-((np.angle(np.exp(1j * (t + .5)))) / .17) ** 2)); hole = sg.Point(.002, -.004).buffer(.0056); O = np.stack([np.cos(t) * R, np.sin(t) * R - .036], 1); pg = sg.Polygon(O).difference(hole); b.iron(slab(pg, .0066, .0012, .0008, .0034, 4, .0026), 0, ('#6f7480', '#3c3e46'), .3, shine=.8); y = .0072; s = ('#dfe4ee', '#8a8e9a'); rim = pg.buffer(-.0012).difference(pg.buffer(-.0050)); rim = max(rim.geoms, key=lambda g: g.area) if rim.geom_type != 'Polygon' else rim; b.steel(slab(rim, .0016, 0, .0004, .0024, 5, .0006).move(0, y - .0012, 0), 0, s, ink=.35)
    arm = lambda x0, z0, x1, z1, w0, w1: sg.Polygon([(x0 + (z1 - z0) * w0, z0 - (x1 - x0) * w0), (x1 + (z1 - z0) * w1, z1 - (x1 - x0) * w1), (x1 - (z1 - z0) * w1, z1 + (x1 - x0) * w1), (x0 - (z1 - z0) * w0, z0 + (x1 - x0) * w0)]); X = shapely.unary_union([arm(0, -.038, a, z, .06, .20) for a, z in ((0, -.0155), (0, -.0620), (.0250, -.038), (-.0250, -.038))] + [sg.Point(0, -.038).buffer(.0056)]).buffer(.0004); b.steel(slab(X, .0024, .0004, .0004, .0022, 6, .0010).move(0, y - .0012, 0), 0, s, ink=.6); b.steel(add([ball(.0030, .0020, .0030, 9).move(x * .0125, y, -.038 + z * .0125) for x in (-1, 1) for z in (-1, 1)]), 0, s, ink=.5)
    k = ('#a88e58', '#6a5632'); b.cord(rope([(.002, .003, -.006), (.004, .013, .004), (.012, .006, .016), (.034, .0042, .020), (.058, .0042, .006), (.062, .0042, -.020), (.054, .0042, -.040)], .0034, 5), k); b.cord(rope([(.002, .003, -.006), (-.002, .013, .004), (.006, .0045, .022), (.030, .0042, .038), (.064, .0042, .028), (.080, .0042, .000), (.076, .0042, -.026)], .0034, 5), k); b.cord(add([ball(.0066, .0056, .0062, 10).move(.012, .008, .018), frayed((.054, .004, -.040), (-.3, -1), n=5, L=.012, r=.0018), frayed((.076, .004, -.026), (-.2, -1), n=5, L=.012, r=.0018, seed=3)]), k)


@model('rl_pilgrim_badge', turn=-10)
def _(b):
    c = ('#84878f', '#4c4c54'); ol = outline([(0, .078), (.030, .062), (.050, .020), (.048, -.020), (.026, -.054), (0, -.076), (-.026, -.054), (-.048, -.020), (-.050, .020), (-.030, .062)], .006, .0004, 3); G = sg.Polygon(ol); b.iron(slab(G, .008, .001, .0006, .006, 2, .003), .05, c, .4); b.iron(slab(G.difference(G.buffer(-.0055)), .0125, 0, .0003, .005, 3, .002), .05, c, .5)
    for a in np.radians(np.linspace(28, 152, 9)): b.iron(tube([(0, .010, -.030), (np.cos(a) * .024, .0135, -.030 + np.sin(a) * .038), (np.cos(a) * .036, .0095, -.030 + np.sin(a) * .058)], [.0028, .0050, .0044], 8), .02, ('#a2a5ae', '#4c4c54'), .5)
    b.iron(add([rbox(.020, .009, .010, .002).move(0, .010, -.034)] + [ringy((x, .006, z), .0072, .0026, 'y', 14) for x, z in ((0, .084), (.057, .004), (-.057, .004))]), .05, c)


@model('rl_wax_seal', turn=-8)
def _(b):
    """an abbot's seal matrix, its turned handle lying away from us and its brass face toward us, a key cut in it backwards; beside it the green wax it was last pressed in"""
    g = ('#d4ac50', '#7e5e28'); T = lambda m: m.rot('x', -82).rot('y', 20).move(.030, .0312, -.030); face = lathe([(.0001, 0), (.0225, 0), (.0250, .0022), (.0290, .0022), (.0310, .0040), (.0310, .0120), (.0250, .0170), (.0120, .0210), (.0095, .0270)], 48, crease=.9); b.brass(T(face.scale(1, -1, 1)), 0, g, shine=.9); H = lathe([(.0092, -.026), (.0125, -.030), (.0092, -.035), (.0110, -.046), (.0150, -.062), (.0135, -.078), (.0085, -.088), (.0125, -.094), (.0165, -.104), (.0130, -.114), (.0001, -.117)], 28, wear=.0004); b.wood(T(H), ('#7e5636', '#4a3020'), 3, .6)
    K = lambda y0: [ringy((0, y0, .0095), .0062, .0021, 'y', 20), tube([(0, y0, .0035), (0, y0, -.0150)], .0021, 7), tube([(0, y0, -.0140), (.0070, y0, -.0140)], .0021, 7), tube([(0, y0, -.0088), (.0055, y0, -.0088)], .0021, 7)]; b.paint(T(add(K(.0006))), '#4a3210', ink=.4); b.paint(T(ringy((0, .0008, 0), .0195, .0009, 'y', 40)), '#6a4a1c', ink=0)
    w = ('#2f7a4a', '#174428'); f = lambda p: np.maximum(np.maximum((np.hypot((p[..., 0] + .042) / 1.12, p[..., 2] + .018) - .0330 - .0040 * np.sin(np.arctan2(p[..., 2] + .018, p[..., 0] + .042) * 3 + .8) - .0022 * np.sin(np.arctan2(p[..., 2] + .018, p[..., 0] + .042) * 7)), np.abs(p[..., 1] - .0046 - .0052 * np.exp(-((np.hypot(p[..., 0] + .042, p[..., 2] + .018) - .0275) / .0055) ** 2)) - .0046 - .0008 * noise(p * 60, 3)), .0004 - p[..., 1]); m = sdf(f, (-.090, 0, -.064), (.006, .017, .028), .0018); m.T = np.stack([0 * m.V[:, 0], m.V[:, 1], m.V[:, 2]], 1); b.wax(m, w[0], 9, 0, shine=.9, gloss=22); O = lambda m: m.rot('y', 24).move(-.042, .0092, -.018); b.wax(O(add([q.scale(-1, 1, 1) for q in K(.0008)])), mix(w[0], '#9adfae', .35), 9, 0, shine=.8, ink=.8); b.wax(O(ringy((0, .0006, 0), .0188, .0012, 'y', 40)), mix(w[0], '#9adfae', .25), 9, 0, shine=.8, ink=.5); b.wax(add([ball(.0062, .0030, .0050, 12).move(-.002, .0020, -.052), ball(.0036, .0020, .0032, 10).move(.010, .0014, -.045)]), w[0], 9, 0, shine=.9, ink=.6)


# ================================================================== nails and hooks
@model('rl_church_nail', turn=20)
def _(b): nail(b, .190, .0125, 2.3, .22, -.055, (-.09, 0, .02)); b.wax(add([ball(.010, .0035, .006, 12).move(.090, .006, -.024)]), '#5a1410')


@model('rl_coffin_nail', turn=-20)
def _(b):
    """one long forged nail, square and black, bent hard where the bar caught it; the splinter of the lid that it was driven through is still on it, split along its grain"""
    c = ('#6a6e7a', '#7a4a32'); K = [(-.104, .0270, .002), (.018, .0190, .000), (.026, .0185, .004), (.031, .0180, .013), (.068, .0150, .106)]; P = np.concatenate([np.linspace(K[0], K[1], 14)[:-1], A(K[1:4]), np.linspace(K[3], K[4], 12)[1:]]); t = np.linspace(0, 1, len(P)); w = np.interp(t, [0, .55, .85, 1], [.0112, .0100, .0072, .0010]); m = sweep(P, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([w, w], 1), up=(0, 1, 0), crease=.96); roughen(m, .0005, 60, 3); b.iron(m, 0, c, .6, shine=.9); b.paint(add([tube([(-.080, .0382, -.006), (-.040, .0352, -.0040)], [.0014, .0004], 5), tube([(.000, .0310, .004), (-.024, .0330, .0050)], [.0012, .0004], 5)]), '#c4c8d6', ink=0)
    r0, q = .0280, rng(4); n = 9; cs = np.arange(n) * TAU / n + .2; j_ = q.uniform(.90, 1.08, n); ri = lambda x, s: np.stack([np.full(n, x), .0275 + np.sin(cs) * r0 * j_ * s, .002 + np.cos(cs) * r0 * j_ * s], 1); V = np.concatenate([ri(-.098, .96), ri(-.107, 1), ri(-.118, .55), [(-.1220, .0275, .002), (-.096, .0275, .002)]]); F = []
    for k in range(n): j = (k + 1) % n; F += [(k, j, n + j), (k, n + j, n + k), (n + k, n + j, 2 * n + j), (n + k, 2 * n + j, 2 * n + k), (2 * n + k, 2 * n + j, 3 * n), (k, j, 3 * n + 1)]
    m = Mesh(V, F, crease=.94); m.V[:, 1] = np.maximum(m.V[:, 1], .0004); b.iron(m, 0, ('#8a8e9c', '#7a4a32'), .7, shine=1.0)
    M_ = lambda m: m.rot('z', -64).rot('y', 14).move(-.026, .0235, .000); lid = [(-.034, -.066), (-.012, -.074), (-.004, -.060), (.008, -.082), (.022, -.066), (.030, -.070), (.034, -.010), (.030, .044), (.020, .052), (.014, .080), (.002, .060), (-.010, .072), (-.020, .054), (-.032, .058), (-.036, .010)]      # a piece of board, broken at both ends, the nail square through its face
    bd = plate(tk.ragged(lid, .008, .0012, 5), .0140, .0010); bd.V -= (0, 0, .0070); bd.place((0, 0, 0), (0, 1, 0), (0, 0, 1), (1, 0, 0)); bd.T = np.stack([bd.V[:, 2], bd.V[:, 1], bd.V[:, 0]], 1); b.wood(M_(bd), ('#a08c70', '#5e5040'), 3.0, .1); ck = lambda x, P, w_: tube([(x, y, z) for y, z in P], w_, 5); b.paint(M_(add([ck(s * .0074, [(.004, .006), (.007, .030), (.003, .056)], [.0014, .0010, .0003]) for s in (-1, 1)] + [ck(s * .0074, [(-.004, -.008), (-.007, -.032), (-.004, -.058)], [.0014, .0010, .0003]) for s in (-1, 1)] + [ck(-.0074, [(.018, -.050), (.020, .000), (.018, .040)], .0005), ck(-.0074, [(-.020, -.056), (-.022, .000), (-.020, .046)], .0005)])), '#241a12', ink=0); sit(b)


@model('rl_butchers_hook', turn=10)
def _(b):
    """a butcher's S-hook, as thick as a thumb and sharp at both ends; on the lower point a rag of real meat, fat along one edge, still wet"""
    P = smooth_path([(.056, .0110, .050), (.052, .0110, .078), (.028, .0110, .094), (.000, .0110, .084), (-.006, .0110, .056), (.004, .0110, .020), (.010, .0110, -.018), (-.004, .0120, -.050), (-.034, .0140, -.060), (-.058, .0150, -.044), (-.060, .0190, -.016)], 7); t = np.linspace(0, 1, len(P)); w = .0092 * np.interp(t, [0, .10, .24, .80, .92, 1], [.04, .62, 1, 1, .62, .04]); b.steel(tube(P, w, 14), .08, ('#aeb2bd', '#8a4e30'), shine=1.2)
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; u, v = x + .030, z + .078; e = np.hypot(u / .044, v / .030) - 1 - .20 * noise(np.stack([x * 45, 0 * y, z * 45], -1), 5) - .10 * noise(np.stack([x * 130, 0 * y, z * 130], -1), 6); h = .0085 + .0050 * noise(np.stack([x * 40, 0 * y, z * 40], -1), 7) + .0070 * np.exp(-((v - .018) / .014) ** 2); return np.maximum(e * .026, np.abs(y - h) - h - .0006 * np.sin((u * .8 + v * .6) * 700 + 5 * noise(p * 50, 3)))
    m = surfy(f, (-.086, .0002, -.120), (.026, .036, -.036), .0019); me, fat = split(m, lambda v: -(v[:, 2] + .090) - .22 * (v[:, 0] + .030) - .006 * noise(v * 70, 4)); b.add(me, 'food', '#a03a2e', '#5a1814', (.55, 1.3), shine=.8, gloss=16); b.add(fat, 'food', '#e2cba0', '#b08a60', (.3, 1.2), shine=.6, gloss=14, ink=.6) if fat is not None else None; q = rng(6); L = []
    for _ in range(9): x, z = -.030 + q.uniform(-.030, .030), -.074 + q.uniform(-.014, .016); a = .9 + q.normal() * .3; L.append(tube([(x + np.cos(a) * s_, surf_y(f, x + np.cos(a) * s_, z + np.sin(a) * s_, .036) + .0002, z + np.sin(a) * s_) for s_ in np.linspace(-.007, .007, 5)], [.0002, .0008, .0010, .0007, .0002], 5))
    b.paint(add(L), '#e8c8a0', ink=0); b.pool((.012, -.108), (.017, .008), '#5a0e10', 3, .04, runs=[((-.006, -.112), .007), ((.036, -.104), .004)]); sit(b)


@model('rl_lantern_hook', turn=-30)
def _(b):
    y = .014; b.wood(rod(.010, .110, .0135, .0125, y, 14), ('#a5824c', '#6e5230'), 3, .5); b.iron(add([turned([(.0140, -.030), (.0165, -.026), (.0165, .036), (.0140, .040)], y, 20), curl([(-.024, y, 0), (-.052, y, .002), (-.082, y, .014), (-.098, y, .040), (-.080, y, .062), (-.056, y, .056)], .0085, .0050, 11), ball(.0085, n=12).move(-.053, y, .054), ball(.004, .003, .004, 8).move(-.010, y + .0165, 0), ball(.004, .003, .004, 8).move(.022, y + .0165, 0)]), .38, ('#7b7e88', '#80452a'))


@model('rl_hooked_heart', turn=-14, size=1.02)
def _(b):
    """a real heart, a beast's or not: dark muscle, a cap of yellow fat, cut vessels, the veins that run down it, and the hook that still holds it"""
    f = lambda p: smin(smin(smin(s_ell(p, (-.012, .032, .006), (.036, .031, .040)), s_cap(p, (-.004, .028, -.006), (.018, .016, -.056), .029, .0105), .016), s_ell(p, (.022, .031, .018), (.028, .028, .030)), .012), s_ell(p, (-.030, .034, .032), (.020, .022, .018)), .010) + .0018 * noise(p * 55, 3) + .0009 * np.sin(p[..., 0] * 260 + p[..., 2] * 190 + 5 * noise(p * 30, 5))
    m = surfy(lambda p: smax(f(p), -p[..., 1] + .0004, .003), (-.062, -.002, -.075), (.062, .072, .062), .0028); mu, fat = part(m, lambda v: v[:, 2] - .022 - .012 * np.sin(v[:, 0] * 90 + 1) - .010 * noise(v * 40, 4) - .10 * v[:, 0]); b.add(mu, 'food', '#7e2019', '#43100e', (.45, 1.5), shine=.75, gloss=16); b.add(fat, 'food', '#b8894a', '#7c3a22', (.4, 1.4), shine=.6, gloss=14)
    V = lambda P, r, c: (b.add(tube(smooth_path(P, 5), np.linspace(r * 1.05, r, (len(P) - 1) * 5 + 1), 14, caps=False), 'food', *c, (.3, 1.4), shine=.6, gloss=14), b.add(tube(smooth_path(P, 5), r * .72, 12, caps=False), 'food', '#5a1814', '#2c0a08', (.3, 1), shine=.3), b.paint(ball(r * .70, r * .70, .0015, 12).rot('y', np.degrees(np.arctan2(P[-1][0] - P[-2][0], P[-1][2] - P[-2][2]))).move(*(A(P[-1]) - (A(P[-1]) - A(P[-2])) * .35)), '#1e0706', ink=.2)); R, Bl = ('#a85a48', '#6a2a22'), ('#7c5a68', '#46303c')
    V([(-.004, .040, .036), (-.002, .046, .058), (-.016, .044, .076), (-.036, .036, .080)], .0125, R); V([(.022, .038, .038), (.028, .042, .058), (.044, .036, .066)], .0092, Bl); V([(-.030, .038, .042), (-.040, .036, .056)], .0078, Bl)
    q = lambda x, z, u=.0: surf_y(f, x, z) + u; b.add(add([curl([(x, q(x, z), z) for x, z in P], .0030, .0009, 6) for P in ([(.004, .020), (.000, .000), (.006, -.022), (.014, -.044)], [(.000, .000), (-.018, -.008), (-.026, -.024)], [(.004, -.014), (.020, -.020), (.026, -.032)], [(-.018, -.008), (-.034, .002)])]), 'food', '#5e2836', '#2e1018', (.2, 1.6), shine=.8, gloss=18)
    i = (.018, -.004); b.steel(curl([(i[0], q(*i) - .004, i[1]), (.030, q(*i) + .010, .006), (.058, .050, .024), (.090, .012, .044), (.106, .005, .054)], .0046, .0040, 9), .05, ('#b4b9c4', '#7a4a2c')); b.steel(ringy((.115, .0045, .058), .0100, .0036, 'y', 18), .05, ('#b4b9c4', '#7a4a2c')); b.steel(curl([(-.010, q(-.010, -.016) - .003, -.016), (-.024, q(-.02, -.024) + .010, -.026), (-.040, q(-.034, -.026) + .006, -.030), (-.042, q(-.036, -.016) + .002, -.018)], .0040, .0006, 8), .05, ('#b4b9c4', '#7a4a2c')); b.add(add([curl([(-.012, q(-.012, -.020), -.020), (-.016, q(-.016, -.030), -.030), (-.018, .012, -.044), (-.020, .003, -.050)], .0026, .0038, 7), ball(.013, .0012, .008, 16).move(-.024, .001, -.056)]), 'food', '#8a1410', '#4c0806', (.2, 2.4), shine=1.6, gloss=26)


# ================================================================== chains and irons
@model('rl_anchor_link', turn=6)
def _(b):
    c = ('#6b6f79', '#8a4a28'); a = np.linspace(0, TAU, 50)[:-1]; s = lambda k: np.sign(k) * np.abs(k) ** .72; m = tube(np.stack([s(np.cos(a)) * .066, 0 * a + .016, s(np.sin(a)) * .036], 1), .0145, 14, closed=True); roughen(m, .0018, 50, 3); b.iron(m, .42, c); b.iron(rod(-.030, .030, .0120, .0120, .016).rot('y', 90), .42, c)
    m = tube(smooth_path([(-.118, .013, .020), (-.080, .018, .024), (-.052, .034, .020), (-.044, .040, .0), (-.052, .034, -.020), (-.080, .016, -.026), (-.112, .013, -.024)], 6), .0135, 14); roughen(m, .0018, 50, 4); b.iron(m, .50, c); b.barnacles((.060, .029, -.016), 4, .010, 2)


@model('rl_martyrs_chain', turn=0, size=1.02)
def _(b):
    """a shackle, sprung: its two halves open on one hinge, the lock plate broken; two links of its chain still on it"""
    c = ('#8a8e98', '#8a4a28'); L = []; H = A((.004, .012, .022)); sq = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    def half(s, a0, a1, r=.040):                                   # an arc that starts at the hinge
        a = np.radians(np.linspace(a0, a1, 30)); C = H - A((np.cos(a[0]) * r, 0, np.sin(a[0]) * r)); P = np.stack([C[0] + np.cos(a) * r, 0 * a + .012, C[2] + np.sin(a) * r], 1); return sweep(P, sq, np.tile((.0058, .0110), (30, 1)), up=(0, 1, 0)), P
    m1, P1 = half(1, 82, 262); m2, P2 = half(-1, 170, -20); e1, e2 = P1[-1], P2[-1]; b.iron(add([m1, m2]), .24, c, .5); b.iron(add([lathe([(.0001, .0), (.0125, 0), (.0125, .025), (.0100, .029), (.0001, .030)], 20).move(H[0], 0, H[2])]), .1, ('#a4a8b2', '#8a4a28'), .5); b.iron(add([rbox(.024, .020, .017, .002).rot('y', 8).move(e1[0] + .006, .0115, e1[2]), rbox(.017, .020, .012, .002).rot('y', 72).move(e2[0], .0115, e2[2] - .004)]), .24, c, .5); b.paint(add([box(e1[0] + .002, e1[0] + .011, .0212, .0222, e1[2] - .003, e1[2] + .003, .0003)]), '#15100e')
    a = np.linspace(0, TAU, 34)[:-1]
    for (x, z), an, tl, y in (((-.026, .050), 58, 58, .017), ((-.056, .078), 34, 8, .0085)): L.append(tube(np.stack([np.cos(a) * .0290, 0 * a, np.sin(a) * .0165], 1), .0070, 10, closed=True).rot('x', tl).rot('y', -an + 180).move(x, y, z))
    m = add(L); m.V[:, 1] = np.maximum(m.V[:, 1], .0006); b.iron(m, .28, c, .5)


@model('rl_censer_chain', turn=0, size=1.04)
def _(b):
    """three brass chains off one cap, tangled as they were let fall, the hooks that held the censer at their ends"""
    G = ('#d2a445', '#7c5a26'); b.brass(lathe([(.0200, 0), (.0225, .005), (.014, .019), (.0085, .026), (.0001, .028)], 28).move(-.024, 0, .056), .02, G, shine=.9); b.brass(ringy((-.054, .0055, .064), .0160, .0048, 'y', 24), .02, G)
    for k, P in enumerate(([(-.034, .008, .042), (-.054, .005, .018), (-.066, .005, -.020), (-.048, .005, -.054), (-.016, .005, -.062)], [(-.014, .008, .036), (.004, .005, .010), (.004, .005, -.020), (.028, .005, -.036), (.052, .005, -.020), (.050, .009, .006), (.024, .010, .008), (.016, .009, -.014), (.022, .005, -.056)], [(.000, .008, .054), (.030, .005, .046), (.060, .005, .056), (.092, .005, .042)])): b.brass(links(P, .0122, .0038), .04, G, ink=.7, shine=.9)
    hk = lambda x, z, an: curl([(0, .005, 0), (.010, .005, .002), (.020, .005, -.004), (.018, .005, -.014), (.008, .005, -.015)], .0040, .0018, 8).rot('y', an).move(x, 0, z); b.steel(add([hk(-.010, -.062, 10), hk(.024, -.066, 80), hk(.098, .040, 0)]), .3, ('#8d919c', '#7a4a2c'))


@model('rl_scolds_bridle', stands=True)
def _(b):
    c = ('#6d6a6c', '#8a4a2a'); st = lambda P, w=.0085: sweep(smooth_path(P, 6), [(-1, -1), (1, -1), (1, 1), (-1, 1)], (.0022, w), up=(0, 1, 0)); a = np.linspace(0, TAU, 45)[:-1]; b.iron(sweep(np.stack([np.cos(a) * .058, 0 * a + .012, np.sin(a) * .050], 1), [(-1, -1), (1, -1), (1, 1), (-1, 1)], (.0022, .0100), closed=True, up=(0, 1, 0)), .5, c)
    def rib(an): q = np.radians(an); return tube(smooth_path([(np.cos(q) * .058, .010, np.sin(q) * .050), (np.cos(q) * .055, .058, np.sin(q) * .047), (np.cos(q) * .030, .092, np.sin(q) * .026), (0, .102, 0)], 6), .0060, 8).scale(1, 1, 1)
    b.iron(add([rib(k) for k in (-110, -35, 30, 100, 180)]), .5, c); b.iron(ball(.012, .006, .012, 14).move(0, .104, 0), .3, c); b.iron(st([(.056, .012, -.006), (.080, .020, -.012), (.092, .012, -.026)], .0100), .4, c); b.iron(add([tube([(.090, .012, -.024 + z), (.092, .003, -.030 + z)], [.0024, .0008], 6) for z in (-.008, 0, .008)]), .4, c)


@model('rl_iron_hinge', turn=-14)
def _(b):
    """a church door's hinge torn off whole: two iron leaves joined at a row of knuckles, folded a little like a book, the long one ending in a lily; the pin is worked half out"""
    c = ('#5c606c', '#7a4a32'); R = .0150; w = .040; H = lambda x, z, r=.0056: sg.Point(x, z).buffer(r)
    L1 = sg.Polygon([(-.006, -w), (-.006, w), (-.066, w), (-.074, .020), (-.066, .002), (-.076, -.016), (-.068, -w)]).difference(shapely.union_all([H(-.044, .022), H(-.044, -.022)])); L2 = sg.Polygon([(.006, -w), (.044, -w), (.052, -.020), (.092, -.0150), (.100, -.0300), (.112, -.0320), (.118, -.0140), (.140, .000), (.118, .0140), (.112, .0320), (.100, .0300), (.092, .0150), (.052, .020), (.044, w), (.006, w)]).difference(shapely.union_all([H(.030, .022), H(.030, -.022), H(.076, 0)]))
    def leaf(pg, s): m = slab(pg, .0072, 0, .0010, .0046, 4 + s, .0016); m.V[:, 1] += np.interp(np.abs(m.V[:, 0]), [0, .014, .070, .14], [.0115, .0100, .0030, .0004]); return m
    b.iron(leaf(L1, 0), .14, c, .4, shine=.35); b.iron(leaf(L2, 1), .10, c, .4, shine=.35); K = [lathe([(.0070, .0008), (R - .0012, .0008), (R, .0026), (R, 2 * w / 5 - .0026), (R - .0012, 2 * w / 5 - .0008), (.0070, 2 * w / 5 - .0008)], 26, crease=.9).rot('x', 90).move(0, R + .0005, -w + k * 2 * w / 5) for k in range(5)]; b.iron(add(K[0::2]), .05, ('#767a87', '#7a4a32'), .5); b.iron(add(K[1::2]), .10, ('#565a65', '#7a4a32'), .4); b.steel(add([tube([(0, R + .0005, w - .030), (0, R + .0005, -w - .040)], .0074, 16), lathe([(.0001, 0), (.0116, .001), (.0124, .005), (.0108, .0105), (.0001, .0120)], 20).rot('x', -90).move(0, R + .0005, -w - .038)]), 0, ('#b4bac8', '#7a5a48'))
    n = lambda x, z, y: add([lathe([(.0001, .0070), (.0078, .0050), (.0100, 0), (.0060, -.002)], 7, crease=.95)]).move(x, y, z); b.iron(add([n(-.044, .022, .0128), n(.076, 0, .0098)]), 0, ('#868a97', '#7a4a32'), .5); b.paint(add([ringy((x, y, z), .0060, .0012, 'y', 18) for x, z, y in ((-.044, -.022, .0122), (.030, .022, .0138), (.030, -.022, .0138))]), '#4a2c1e', ink=0); sit(b)


@model('rl_wall_rivet', turn=-16, lean=10)
def _(b):
    """a slab broken out of a wall with its rivet still through it: the domed head beaten all over with a hammer, the shank out below it propping the stone up"""
    T = lambda m: m.rot('z', 27).rot('x', 6).move(.006, .0475, 0); pg = sg.Polygon(tk.ragged([(-.104, -.030), (-.074, -.058), (-.026, -.050), (.010, -.062), (.042, -.040), (.050, -.006), (.036, .040), (.004, .060), (-.050, .054), (-.092, .034)], .010, .0040, 5)); m = slab(pg, .027, .003, .0024, .0045, 5, .0030); m.V[:, 1] += np.where(m.V[:, 1] < .004, -.0040 * (1 + noise(m.V * 60, 3)), 0); m.crease = .8; b.stone(T(m), ('#a9a69f', '#74716b')); c = ('#5e626e', '#7a4a32'); y = .0290; q = rng(7)
    b.stone(T(tk.sheet(tk.ragged([(-.092, -.026), (-.060, -.034), (-.054, .012), (-.066, .040), (-.092, .028)], .006, .003, 4), .0288, .0016, None, .005, 4)), ('#cfc6b4', '#9c9484'), ink=.2); b.paint(T(add([curl([(-.022, y, -.030), (-.040, y, -.044), (-.052, y, -.052)], .0012, .0005, 5), curl([(-.018, y, .024), (-.030, y, .042), (-.026, y, .054)], .0012, .0004, 5)])), '#3a3834', ink=0)
    d = lathe([(.0345, 0), (.0352, .004), (.0318, .0125), (.0245, .0200), (.0135, .0248), (.0001, .0262)], 60, crease=.2); d = sub(d, 1); H = q.normal(size=(30, 3)); H[:, 1] = np.abs(H[:, 1]); H /= np.linalg.norm(H, axis=1)[:, None]; H = H * (.032, .025, .032); D = np.linalg.norm(d.V[:, None] - H[None], axis=2); d.V -= (d.V / np.maximum(np.linalg.norm(d.V, axis=1), 1e-6)[:, None]) * (np.clip(1 - D.min(1) / .0090, 0, 1) ** .8 * .0026)[:, None]; d.crease = .3; b.iron(T(d.move(.004, y - .001, -.004)), 0, c, .6, shine=1.1); b.add(T(ringy((.004, y, -.004), .0362, .0026, 'y', 48)), 'stone', '#8a5238', '#5e3422', (0, .4, 0), shine=.05, ink=.3)
    b.iron(T(lathe([(.0145, -.052), (.0140, .002)], 26).move(.004, 0, -.004)), .20, c, .5); b.iron(T(lathe([(.0001, -.066), (.0170, -.064), (.0235, -.058), (.0230, -.052), (.0145, -.047)], 26, wear=.0012).move(.004, 0, -.004)), .12, c, .6); b.stone(add([pebble((x, r_ * .6, z), (r_ * 1.2, r_ * .8, r_), k, .003) for k, (x, z, r_) in enumerate(((-.030, -.074, .0085), (-.052, -.082, .0055), (.064, -.052, .0065)))]), ('#a9a69f', '#74716b')); sit(b)


@model('rl_door_wedge', turn=8)
def _(b):
    V = [(-.10, 0, -.030), (.09, 0, -.034), (.09, 0, .034), (-.10, 0, .030), (-.10, .007, -.030), (.09, .062, -.034), (.09, .062, .034), (-.10, .007, .030)]; m = Mesh(V, [(0, 1, 2), (0, 2, 3), (4, 6, 5), (4, 7, 6), (0, 5, 1), (0, 4, 5), (3, 2, 6), (3, 6, 7), (1, 5, 6), (1, 6, 2), (0, 3, 7), (0, 7, 4)], crease=.98); m.T = m.V.copy(); b.wood(m, ('#96683a', '#5e3e22'), 2.6, .5); h = lambda x: .007 + (x + .10) / .19 * .055
    b.iron(add([sweep([(x, .002, -.0345), (x, h(x), -.0350), (x, h(x) + .001, 0), (x, h(x), .0350), (x, .002, .0345)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], (.0125, .0030), up=(1, 0, 0)) for x in (.052,)] + [ball(.0034, .0028, .0034, 8).move(.052, h(.052) + .002, z) for z in (-.020, .020)]), .25)


@model('rl_pry_bar_tip', turn=16)
def _(b):
    """the working end of a pry bar, snapped short: an eight-sided bar of dark forged steel that bends up at its end and spreads into a claw, two prongs ground to bright edges with a narrow V between them"""
    P = smooth_path([(-.118, .0125, 0), (-.070, .0125, 0), (-.026, .0128, 0), (.020, .0150, 0), (.052, .0290, 0), (.069, .0530, 0), (.062, .0800, 0), (.034, .0990, 0), (-.004, .1100, 0)], 14); n = len(P); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; N_ = np.stack([-d[:, 1], d[:, 0], 0 * d[:, 0]], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); L1 = L[-1]; W = np.interp(L, [0, L1 - .100, L1 - .055, L1 - .015, L1], [.0138, .0148, .0270, .0385, .0390]); H = np.interp(L, [0, L1 - .100, L1 - .050, L1], [.0132, .0130, .0104, .0026])
    def co(p): q = p.reshape(-1, 3); k = np.argmin(((q[:, None, :2] - P[None, :, :2]) ** 2).sum(-1), 1); e = q - P[k]; return k, L[k] + (e * d[k]).sum(1), (e * N_[k]).sum(1), q[:, 2]
    slot = lambda l: .0125 * np.clip((l - (L1 - .066)) / .066, 0, 1) ** 1.25
    def f(p):
        k, l, h, z = co(p); a = np.maximum(np.maximum(np.abs(z) - W[k], np.abs(h) - H[k]), (np.abs(z) + np.abs(h) * 1.0 - (W[k] + H[k]) * .80) * .75); a = np.maximum(a, l - L1 - .0004); s_ = slot(l); v = np.where(l > L1 - .066, (s_ + .20 * np.abs(h) - np.abs(z)) * .95, -9.); return np.maximum(np.maximum(a, v), -(l) + .012 - .30 * z + .75 * h + .0016 * np.sin(z * 300 + h * 200)).reshape(p.shape[:-1])
    m = sdf(f, (-.130, -.002, -.044), (.094, .130, .044), .0017, crease=.88); br, m = split(m, lambda v: co(v)[1] - .0145 + .30 * v[:, 2] - .75 * co(v)[2]); lip = lambda v: (lambda k, l, h, z: np.where(h < .0014, np.minimum(L1 - .0135 - l, np.where(l > L1 - .054, np.abs(z) - slot(l) - .0044, 1.)), 1.))(*co(v)); ed, m = split(m, lip); m.T = m.V.copy(); ru, dk = split(m, lambda v: -.20 - noise(v * 44, 4) - .45 * noise(v * 130, 5) + 1.5 * np.abs(co(v)[1] - (L1 - .095)) / .06)
    b.whole = True; b.add(dk, 'food', '#4e504f', '#171716', (.04, .5), shine=.42, gloss=26); b.add(ru, 'food', '#8a4a26', '#3a1e10', (.6, 1.4), shine=.15, ink=0) if ru is not None and len(ru.F) else None; b.paint(ed, '#cdd6e2', shine=.7, ink=.6); b.paint(br, '#a9b0ba', shine=.5, ink=.6)
    k_ = np.arange(6, n - 26); e_ = P[k_] + N_[k_] * H[k_][:, None] * 1.02; [b.paint(tube(e_ + np.stack([0 * k_, 0 * k_, s * W[k_] * .62], 1), np.sin(np.linspace(.12, 3.02, len(k_))) * w_, 5), c_, ink=0) for s, w_, c_ in ((-1, .0011, '#aeb8c8'), (1, .0007, '#7e8794'))]
    at = lambda l, z: A([np.interp(l, L, (P - N_ * (H[:, None] + .0006))[:, i]) for i in (0, 1)] + [z]); wl = lambda l: float(np.interp(l, L, W)); sl = lambda l: float(slot(np.float64(l)))
    for s in (-1, 1): b.paint(add([tube(A([at(l, s * (sl(l) + .0008)) for l in np.linspace(L1 - .064, L1 - .001, 12)]), np.linspace(.0009, .0015, 12), 6), tube(A([at(L1 - .0012, s * z) for z in np.linspace(sl(L1) + .0008, wl(L1) - .0006, 6)]), .0019, 6), tube(A([at(l, s * (wl(l) * .93)) for l in np.linspace(L1 - .050, L1 - .001, 10)]), np.linspace(.0004, .0013, 10), 6)]), '#eef3fa', ink=0)
    T = lambda x, z, dx, dz, w, c: b.paint(tube([(x + .03, .0250, z), (x + .03 + dx, .0250, z + dz)], [w, w * .4], 5), c, ink=0); T(-.120, .002, .030, .003, .0008, '#7c8496'); T(-.074, -.004, .022, -.002, .0007, '#7c8496'); T(-.050, .003, .016, .003, .0007, '#0c0d12'); sit(b)


@model('rl_rusted_gate_key', turn=-24)
def _(b):
    c = ('#6a6a70', '#92502c'); y = .010; b.iron(rod(-.030, .100, .0088, .0080, y, 12, wear=.0008), .45, c); b.iron(add([turned([(.0088, x - .004), (.0125, x - .002), (.0125, x + .002), (.0088, x + .004)], y, 16) for x in (-.026, .012)]), .4, c); G = sg.box(-.096, -.036, -.030, .036)
    for q in (sg.box(-.082, -.022, -.050, -.010), sg.box(-.082, .010, -.050, .022), sg.box(-.070, -.004, -.060, .004)): G = G.difference(q)
    b.iron(slab(G, .015, 0, .0008, .005, 4, .002), .5, c); b.iron(add([box(-.112, -.096, .003, .012, z - .0045, z + .0045, .0015) for z in (-.027, -.009, .009, .027)]), .5, c); G = sg.box(.058, -.046, .096, .002).difference(sg.box(.066, -.047, .073, -.028)).difference(sg.box(.081, -.047, .087, -.018)); b.iron(slab(G, .0145, 0, .0006, .005, 5, .0016), .45, c)


@model('rl_whetted_spur', turn=6)
def _(b):
    c = ('#d4d8e2', '#8a5634'); a = np.radians(np.linspace(105, 255, 24)); P = np.concatenate([[(-.002, .010, .038)], np.stack([-.034 + np.cos(a) * -.034, 0 * a + .010, np.sin(a[::1]) * .038], 1)[:0], np.stack([.004 - .0 + np.sin(np.linspace(0, np.pi, 24)) * .040, np.full(24, .010), np.cos(np.linspace(0, np.pi, 24)) * .036], 1)]); P = P[1:]; P[:, 0] -= .050; P = np.concatenate([[(-.094, .010, .038)], P, [(-.094, .010, -.038)]])
    b.steel(sweep(smooth_path(P, 2), [(-1, -1), (1, -1), (1, 1), (-1, 1)], (.0032, .0085), up=(0, 1, 0)), .18, c); b.steel(add([ringy((-.100, .010, z), .0090, .0032, 'z', 16) for z in (-.038, .038)]), .2, c); b.steel(curl([(-.008, .012, 0), (.018, .014, .006), (.040, .014, .012)], .0062, .0050, 10), .1, c); q = [(np.cos(t) * r, np.sin(t) * r) for k in range(8) for t, r in ((k * TAU / 8, .040), ((k + .5) * TAU / 8, .0105))]; b.steel(plate(q, .0044, .0014).place((.052, .014, .015), (1, 0, 0), (0, 0, 1), (0, 1, 0)), .04, c); b.steel(ball(.0065, .0050, .0065, 12).move(.052, .017, .015), .1, c)


@model('rl_plumb_bob', turn=20)
def _(b):
    b.iron(turned([(.0001, -.092), (.0040, -.080), (.0180, -.052), (.0290, -.020), (.0290, .000), (.0200, .016), (.0085, .022), (.0085, .030), (.0110, .032), (.0100, .038), (.0001, .040)], .029, 32), .05, ('#8e929c', '#55504e'), .5); b.cord(add([rope([(.036, .029, 0), (.050, .014, .004), (.066, .005, -.006), (.090, .005, -.016), (.106, .005, .0), (.090, .005, .014), (.068, .006, .004), (.054, .012, -.004)], .0034, 2), ball(.0070, .006, .0070, 10).move(.060, .009, 0)]))


@model('rl_weathervane', turn=0, size=1.04)
def _(b):
    c = ('#747987', '#8a4a2c'); sm = lambda P: sg.Polygon(smooth_path(A([(x, z, 0) for x, z in P]), 6, True)[:, :2]).buffer(0); body = sm([(-.030, .050), (-.040, .064), (-.030, .080), (-.014, .078), (-.008, .056), (.008, .036), (.026, .034), (.040, .020), (.026, -.006), (.004, -.020), (-.020, -.012), (-.034, .012)]); plume = lambda P, w: shapely.union_all([sg.Point(x, z).buffer(r) for (x, _, z), r in zip(smooth_path(A([(x, 0, z) for x, z in P]), 14), np.interp(np.linspace(0, 1, (len(P) - 1) * 14 + 1), [0, .5, .85, 1], [w * .8, w, w * .75, .0014]))])
    tails = [plume(P, w) for P, w in (([(.020, .022), (.030, .056), (.050, .080), (.066, .076)], .0072), ([(.024, .020), (.044, .046), (.068, .058), (.082, .046)], .0072), ([(.026, .014), (.052, .028), (.074, .028), (.080, .014)], .0068), ([(.024, .008), (.048, .010), (.064, .002), (.064, -.010)], .0060))]; comb = shapely.unary_union([sg.Point(x, z).buffer(r) for x, z, r in ((-.035, .080, .0062), (-.026, .086, .0076), (-.016, .082, .0062))]); beak = sg.Polygon([(-.034, .072), (-.060, .061), (-.034, .058)]); wat = sg.Point(-.036, .050).buffer(.0056); G = shapely.unary_union([body, comb, beak, wat] + tails).buffer(.003).buffer(-.0028); b.iron(slab(G, .010, .002, .0008, .0042, 6, .003), .12, c, .5, shine=.4)
    b.paint(add([curl([(-.012, .0125, .024), (.006, .013, .008), (.024, .0125, .012)], .0015, n=5), curl([(-.014, .0125, .012), (.004, .013, -.004), (.022, .0125, .002)], .0015, n=5), ball(.0030, .0014, .0026, 8).move(-.0275, .0115, .067), curl([(-.056, .0112, .0625), (-.040, .0116, .0645)], .0010, n=4)]), '#2a2422'); b.iron(tube([(0, .008, -.014), (.001, .008, -.060), (.010, .0075, -.088), (.024, .007, -.102)], [.0072, .0072, .0074, .0056], 10), .4, c, .5); b.iron(ball(.0140, n=18).move(0, .0140, -.046), .2, c, .6)


@model('rl_pyre_tongs', turn=30)
def _(b):
    """a pyre-keeper's tongs, long in the arm so as not to be burnt: the jaws open round a live coal that has set itself alight"""
    c = ('#8c8f9a', '#6e4630'); X0 = -.150; L = []; Y = lambda s: .0075 + .0036 * s
    for s in (-1, 1): P = smooth_path([(X0, Y(0), s * .034), (X0 + .040, Y(0), s * .030), (-.050, Y(0), s * .015), (.010, Y(s), 0), (.034, Y(s), -s * .0165), (.056, Y(0), -s * .0225), (.078, Y(0), -s * .0175), (.090, Y(0), -s * .0095)], 7); t = np.linspace(0, 1, len(P)); w = np.interp(t, [0, .1, .55, .8, 1], [.0060, .0050, .0060, .0070, .0044]); L.append(sweep(P, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([w, w * .95], 1), up=(0, 1, 0), crease=.86)); L.append(ringy((X0 - .008, Y(0), s * .0350), .0100, .0044, 'y', 20))
    b.iron(add(L), .14, c, .5); b.steel(lathe([(.0094, .012), (.0088, .0180), (.0050, .0205), (.0001, .0210)], 16).move(.010, 0, 0), .1)
    from scipy.spatial import ConvexHull
    q = rng(9); G = q.normal(size=(22, 3)); G /= np.linalg.norm(G, axis=1)[:, None]; G = G * (.0185, .0135, .0150) + (.066, .0145, 0); G[:, 1] = np.maximum(G[:, 1], .0006); m = sub(Mesh(G, ConvexHull(G).simplices, crease=.99), 3); m.T = m.V.copy(); S = G; k = lambda v: (lambda d: (d[:, 1] - d[:, 0]) / 2)(np.sort(np.linalg.norm(v[:, None] - S[None], axis=2), axis=1)) + .0007 * noise(v * 260, 3); st, hot = split(m, lambda v: .0017 - k(v)); b.stone(st, ('#4a3c3a', '#241a1a'), shine=.5); b.glow(hot, '#ff7a24', 1.6, ink=0); b.lights.append(((.066, .040, -.030), '#ff7a30', .24)); b.flame((.062, .0220, .002), .058, 1.15, 5, False); b.flame((.076, .0200, -.003), .036, 1.0, 8, False)


@model('rl_glassblowers_pipe', turn=-26)
def _(b):
    """as long as a man's arm: an iron blowpipe with a wooden grip, and on its end a bubble of glass still soft: thin and clear, seen through, glowing where it joins the iron, sagging off it like a pear"""
    y = .0200; b.iron(rod(-.300, .050, .0062, .0070, y), 0, ('#6a6e7a', '#4a3a34'), .4); b.wood(turned([(.0060, -.232), (.0104, -.229), (.0116, -.196), (.0104, -.150), (.0112, -.132), (.0060, -.128)], y, 20), ('#a47844', '#69482a'), 2.4, .5); b.brass(turned([(.0062, -.308), (.0100, -.306), (.0100, -.294), (.0076, -.287)], y, 18), 0); b.glow(rod(.030, .052, .0072, .0074, y), '#c8420e', .9, ink=.4)
    f = lambda p, o=0.: smin(smin(s_cap(p, (.046, y, 0), (.078, y + .001, -.003), .0104 - o, .0116 - o), s_cap(p, (.078, y + .001, -.003), (.138, .0290, -.022), .0116 - o, .0270 - o), .012), s_ell(p, (.176, .0370, -.046), (.0420 - o, .0370 - o, .0470 - o)), .036)
    M = lambda o: surfy(lambda p: smax(f(p, o), -p[..., 1] + .0004 + o, .002), (.034, -.001, -.104), (.226, .084, .040), .0024); m = M(0.); x_ = lambda v: v[:, 0] - .45 * v[:, 2] - .25 * np.maximum(v[:, 1] - .030, 0) + .0036 * np.sin(np.arctan2(v[:, 1] - .024, v[:, 2] + .006) * 3 + 1); rest_ = m
    for th_, c, bd, ow in ((.070, '#ffe09a', .96, 1.4), (.094, '#ffbc4c', .88, 1.2), (.122, '#ff9c34', .74, 1.0), (.156, '#ff9238', .56, .85)): p_, rest_ = split(rest_, lambda v, th_=th_: x_(v) - th_); b.glass(p_, c, bd, own=ow, ink=.7, shine=1.0)
    b.glow(ball(.0125, .0118, .0118, 14).move(.056, y, -.001), '#fff0c0', 1.6, ink=0); b.whole = True; b.glass(rest_, '#ffae58', .40, own=.62, ink=1.1, shine=1.8); inn = M(.0046); _i, inn = split(inn, lambda v: x_(v) - .126); b.glass(inn, '#fff0c8', .16, own=.8, ink=.5, shine=.3); b.lights.append(((.08, .06, -.05), '#ff8a30', .30))
    W = lambda P, r_, c='#fffaf0': b.paint(tube(smooth_path(A(P), 7), np.sin(np.linspace(.06, 3.08, (len(P) - 1) * 7 + 1)) * r_, 6), c, ink=0); W([(.142, .0600, -.0480), (.152, .0700, -.0560), (.168, .0740, -.0620), (.186, .0700, -.0680)], .0030); W([(.2130, .0400, -.0640), (.2080, .0260, -.0800), (.1940, .0160, -.0880)], .0017); W([(.170, .0660, -.0100), (.190, .0620, -.0140), (.206, .0500, -.0240)], .0013, '#ffdca8'); sit(b)


@model('rl_dosing_spoon', turn=16)
def _(b):
    c = ('#a6aab4', '#6a5a50'); f = lambda p: smax(s_ell(p, (.056, .014, 0), (.036, .012, .022)), -s_ell(p, (.056, .021, 0), (.032, .012, .0185)), .002); b.steel(sdf(f, (.012, -.001, -.028), (.100, .022, .028), .0020), .04, c); b.steel(curl([(.026, .012, 0), (.008, .020, 0), (-.030, .016, .002), (-.094, .007, .006)], .0044, .0062, 9), .04, c); b.gem(ball(.027, .0025, .015, 18).move(.056, .0125, 0), '#4c8a2e', .3)


@model('rl_cutpurses_thimble', turn=-10)
def _(b):
    m = lathe([(.0250, 0), (.0275, .002), (.0262, .008), (.0250, .034), (.0205, .050), (.010, .056), (.0001, .057)], 36); m.rot('x', 74).move(-.022, .026, -.012); b.brass(m, .15, ('#8f7236', '#4e4020')); D = []
    for k, h in enumerate((.016, .023, .030, .037, .044)):
        r = np.interp(h, [.008, .034, .050], [.0262, .0250, .0205])
        for a in np.arange(0, TAU, .30): D.append(ball(.0018, .0018, .0018, 6).move(np.cos(a + k * .15) * r, h, np.sin(a + k * .15) * r))
    b.paint(add(D).rot('x', 74).move(-.022, .026, -.012), '#3a2c12'); q = plate([(-.010, -.0095), (.040, -.0095), (.064, 0), (.040, .0070), (-.010, .0085)], .0036, .0014).place((0, 0, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)); b.steel(q.rot('y', 46).move(.018, .008, -.032), .03); b.dark(ball(.0055, .004, .0055, 10).move(.014, .014, -.030))


# ================================================================== instruments
@model('rl_moneylenders_scale', turn=10)
def _(b):
    """a money scale thrown down in its chains: the beam aslant with its needle, one pan flat with a coin in it, the other tipped on its rim, and the weights that go with it"""
    g, l = ('#d0a548', '#7e5e28'), ('#e8cc80', '#94743a'); Y = .0085; d = np.radians(14); u = A((np.cos(d), 0, np.sin(d))); n = A((-u[2], 0, u[0])); O = A((.004, Y, .046)); at = lambda s, t=0, y=0: O + u * s + n * t + (0, y, 0); t = np.linspace(-1, 1, 25); b.brass(sweep(np.array([at(s * .092, .006 * (1 - s * s)) for s in t]), circle(10), np.interp(np.abs(t), [0, .9, 1], [.0072, .0042, .0052])), 0, g, shine=1.0); b.brass(add([ringy(tuple(at(s * .097)), .0066, .0022, 'y', 14) for s in (-1, 1)] + [ringy(tuple(at(0, .0205)), .0098, .0030, 'y', 18), lathe([(.0110, 0), (.0100, .004), (.0050, .007), (.0001, .0074)], 18).move(*at(0, .006, .001))]), 0, l, shine=1.0); b.steel(tube([at(0, .008, .006), at(.004, -.030, .001)], [.0032, .0006], 8), 0)
    pan = lambda: pot(shell_of([(.012, 0), (.026, .0025), (.0345, .0085), (.0365, .0125)], .0024), .0004, 3, 44); C = [A((-.066, 0, -.030)), A((.058, 0, -.034))]; b.brass(pan().move(*C[0]), 0, g, shine=.8); b.brass(pan().rot('z', -24).rot('x', 10).move(C[1][0], .0165, C[1][2]), 0, g, shine=.8)
    for k, (s, c0) in enumerate(((-1, C[0]), (1, C[1]))):
        for j, a in enumerate(np.radians((95, 215, 335))): r_ = A((np.cos(a) * .0355, .0125 if k == 0 else .0165 + .013 - np.cos(a) * .0145, np.sin(a) * .0355)) + c0; e = at(s * .097, -.006); mid = (r_ + e) / 2 + n * (.010 * (j - 1)) + u * (.012 * (j - 1)); b.brass(links([r_, (mid[0], .0040, mid[2]), e], .0052, .0017), 0, l, ink=.6)
    m = lathe([(.0001, 0), (.0135, 0), (.0140, .0012), (.0135, .0028), (.0001, .0028)], 24).rot('z', 7).move(-.068, .0040, -.028); b.brass(m, 0, ('#f0d070', '#9a7a34'), shine=1.1); b.paint(add([box(-.007, .007, .0070, .0078, -.0009, .0009, .0002), box(-.0009, .0009, .0070, .0078, -.007, .007, .0002)]).rot('y', 20).move(-.068, 0, -.028), '#6a4c1c', ink=0); wt = lambda r, h: lathe([(.0001, 0), (r, 0), (r, h), (r * .82, h + .0012), (r * .40, h + .0018), (r * .36, h + .0044), (r * .55, h + .0062), (r * .50, h + .0085), (.0001, h + .0092)], 22); b.brass(add([wt(.0112, .0125).move(-.008, 0, -.060), wt(.0084, .0095).move(.012, 0, -.070), wt(.0062, .0070).rot('z', 90).rot('y', 30).move(-.022, .0063, -.078)]), 0, ('#b8893a', '#6e4e22'), shine=.8)


@model('rl_astrolabe_hand', turn=-8)
def _(b):
    """an astrolabe with its lower third snapped off: the graded ring, the pierced star plate with the table seen through it, and the long blue hand stuck fast on its pin; rime along the top"""
    c, l = ('#cfa448', '#7e5e28'), ('#e6c878', '#8e6e34'); an = lambda r0, r1, d0, d1, n=60: sg.Polygon([(np.cos(t) * r1, np.sin(t) * r1) for t in np.radians(np.linspace(d0, d1, n))] + [(np.cos(t) * r0, np.sin(t) * r0) for t in np.radians(np.linspace(d1, d0, n))]); ring = an(.070, .090, -34, 217).union(sg.Polygon([(.074, -.040), (.084, -.052), (.062, -.047)])).buffer(.0004); b.brass(slab(ring, .0100, 0, .0004, .0042, 3, .0018), 0, c, shine=.6); y = .0102
    b.paint(add([tube([(np.cos(t) * r0, y, np.sin(t) * r0), (np.cos(t) * .0885, y, np.sin(t) * .0885)], .0008, 4) for k, t in enumerate(np.radians(np.arange(-30, 214, 6))) for r0 in ((.0745 if k % 5 == 0 else .0815),)]), '#3a2c10', ink=0); b.brass(tube([(np.cos(t) * .0725, y, np.sin(t) * .0725) for t in np.radians(np.linspace(-32, 214, 60))], .0014, 6), 0, l)
    bar = lambda P, w: sg.LineString(P).buffer(w, cap_style=2); ci = lambda x, z, r, w, d0=0, d1=360: bar([(x + np.cos(t) * r, z + np.sin(t) * r) for t in np.radians(np.linspace(d0, d1, 50))], w); star = lambda x, z, d, s=.013: sg.Polygon([(x + np.cos(np.radians(d + g)) * s * k, z + np.sin(np.radians(d + g)) * s * k) for g, k in ((90, .32), (0, 1.0), (-90, .32), (180, .55))])
    rete = shapely.unary_union([ci(0, .021, .0400, .0030), bar([(-.072, 0), (.072, 0)], .0030), bar([(0, -.026), (0, .072)], .0030), ci(0, 0, .0140, .0035), bar([(-.050, .050), (-.018, .010)], .0026), bar([(.050, .050), (.026, .046)], .0026), star(-.046, .016, 150), star(.030, .060 - .012, 60), star(.052, .022, 10), star(-.030, .048, 120), star(-.022, -.020, 250), star(.044, -.018, 310), bar([(-.040, 0), (-.022, -.020)], .0024), bar([(.040, 0), (.044, -.018)], .0024)]).buffer(.0010).buffer(-.0008); rete = rete if rete.geom_type == 'Polygon' else max(rete.geoms, key=lambda g: g.area); b.brass(slab(rete, .0052, 0, .0002, .0032, 4, .0012).move(0, .0040, 0), 0, l, shine=.6)
    d = np.radians(33); hand = sg.Polygon([(-.042, -.0060), (-.030, -.0078), (.066, -.0046), (.104, 0), (.066, .0046), (-.030, .0078), (-.042, .0060), (-.036, 0)]).union(sg.Point(0, 0).buffer(.0125)); b.steel(slab(hand, .0048, .0008, .0002, .0032, 5, .0014).rot('y', -np.degrees(d)).move(0, .0118, 0), 0, ('#5f86c0', '#2f4468'), shine=1.2); b.brass(lathe([(.0088, 0), (.0084, .0030), (.0052, .0058), (.0001, .0064)], 20).move(0, .0162, 0), 0, l, shine=1.0)
    fr = sdf(lambda p: smax(np.hypot(np.hypot(p[..., 0], p[..., 2]) - .0895, (p[..., 1] - .0085)) - .0052 - .0034 * noise(p * 120, 4) - .0020 * noise(p * 300, 5), .62 + .10 * noise(p * 90, 6) - np.arctan2(p[..., 2], p[..., 0]), .001), (-.100, .0005, .030), (.090, .022, .102), .0016); b.add(fr, 'sheet', '#eef4f8', '#b8cad8', (0, 0, 0, .3), shine=.5, ink=.25)


@model('rl_last_hours_hand', turn=34)
def _(b):
    """the hour hand off a tower clock: a round boss with a square hole for the arbor, a thin tapering arm of blued steel swelling to a pierced leaf and ending in a point; a round weight behind"""
    bar = lambda P: sg.Polygon(P); boss = sg.Point(-.070, 0).buffer(.0275, 24); arm = bar([(-.060, -.0105), (.062, -.0068), (.062, .0068), (-.060, .0105)]); lf = smooth_path(A([(.054, 0, -.0040), (.048, 0, -.0200), (.058, 0, -.0340), (.076, 0, -.0330), (.096, 0, -.0180), (.140, 0, 0), (.096, 0, .0180), (.076, 0, .0330), (.058, 0, .0340), (.048, 0, .0200), (.054, 0, .0040)]), 5)[:, [0, 2]]; h1 = sg.Polygon([(.066, -.0030), (.064, -.0130), (.072, -.0160), (.088, -.0080), (.098, 0), (.088, .0080), (.072, .0160), (.064, .0130), (.066, .0030), (.076, 0)]); tail = bar([(-.088, -.0054), (-.122, -.0040), (-.122, .0040), (-.088, .0054)]); wt = sg.Point(-.126, 0).buffer(.0125, 16); col = sg.Point(.030, 0).buffer(.0082, 12); G = shapely.unary_union([boss, arm, sg.Polygon(lf).buffer(0).difference(h1), tail, wt, col]); sq = sg.box(-.0775, -.0075, -.0625, .0075); G = G.difference(sq); G = G if G.geom_type == 'Polygon' else max(G.geoms, key=lambda g: g.area); b.steel(slab(G, .0078, .0006, .0002, .0036, 4, .0022), 0, ('#5a80bc', '#2c4268'), shine=1.3, gloss=14)
    b.brass(slab(sg.Point(-.070, 0).buffer(.0168, 20).difference(sq.buffer(.0006)), .0050, 0, .0002, .0034, 3, .0014).move(0, .0066, 0), 0, ('#d0a450', '#7a5c2c')); b.paint(add([tube([(-.042, .0086, 0), (.020, .0084, 0)], .0008, 4), tube([(.106, .0086, 0), (.128, .0080, 0)], .0008, 4)]), '#b4ccee', ink=0); fr = [ball(r, r * .45, r * .8, 9, r * .3, k).move(x, .0086, z) for k, (x, z, r) in enumerate(((.076, .0290, .0056), (.064, .0300, .0044), (.090, .0200, .0040), (-.060, .0200, .0044), (-.068, .0215, .0034)))]; b.add(add(fr), 'sheet', '#eef4f8', '#b8cad8', (0, 0, 0, .3), shine=.5, ink=.2)


@model('rl_cartographers_needle', turn=-8)
def _(b):
    """a compass needle, half blued steel and half brass, on its pin over a torn scrap of chart: a coast, soundings, a dotted course and the rose it turns above"""
    P = tk.ragged([(-.088, -.050), (-.030, -.066), (.030, -.058), (.086, -.066), (.092, .010), (.078, .056), (.020, .064), (-.040, .054), (-.092, .062), (-.080, .006)], .007, .0030, 5); h = lambda x, z: .0008 + .0070 * np.exp(-((x + .030) / .006) ** 2) * .5 + .0060 * np.exp(-((z - .004) / .006) ** 2) * .4 + .014 * np.clip((x - .062) / .030, 0, 1) ** 2 * np.clip((z + .01) / .05, 0, 1) + .012 * np.clip((-x - .064) / .026, 0, 1) ** 2 * np.clip((-z) / .05, 0, 1); b.add(tk.sheet(P, 0, .0012, h, .0036, 4), 'sheet', '#dcc898', '#aa8e5c', (0, 0, 0, .7), shine=.04); Y = lambda x, z: float(h(np.float64(x), np.float64(z))) + .0018; pg = sg.Polygon(P).buffer(-.004); ln = lambda Q, r, c, close=False: b.paint(tube([(x, Y(x, z), z) for x, z in Q if pg.contains(sg.Point(x, z))], r, 4), c, ink=0)
    C = smooth_path(A([(-.082, 0, .040), (-.060, 0, .034), (-.050, 0, .044), (-.034, 0, .030), (-.040, 0, .012), (-.056, 0, .004), (-.050, 0, -.012), (-.066, 0, -.022), (-.060, 0, -.044)]), 6)[:, [0, 2]]; ln(C, .0013, '#4a3420'); [ln(C + (d, d * .3), .0006, '#8a7048') for d in (.0045, .0085)]; I = [(.050 + np.cos(a) * .013 * (1 + .3 * np.sin(a * 3)), -.038 + np.sin(a) * .009 * (1 + .2 * np.cos(a * 4))) for a in np.linspace(0, TAU, 26)]; ln(I, .0011, '#4a3420'); [ln([(x, z), (x + .0040, z + .0005)], .0007, '#8a2c1c') for x, z in zip(np.linspace(-.044, .036, 11), -.026 - .010 * np.sin(np.linspace(0, 2.6, 11)))]; q = rng(3); [ln([(x, z), (x + .0018, z + .0022), (x + .0036, z)], .0006, '#6a5434') for x, z in zip(q.uniform(-.030, .074, 11), q.uniform(-.050, .052, 11))]
    O = (.012, .012); ln([(O[0] + np.cos(a) * .0300, O[1] + np.sin(a) * .0300) for a in np.linspace(0, TAU, 44)], .0008, '#4a3420'); V, F = [], []
    for k in range(8): a = k * TAU / 8; r = .0290 if k % 2 == 0 else .0185; V += [(O[0], O[1]), (O[0] + np.cos(a) * r, O[1] + np.sin(a) * r), (O[0] + np.cos(a + .39) * .0070, O[1] + np.sin(a + .39) * .0070)]; F.append((3 * k, 3 * k + 1, 3 * k + 2))
    b.paint(Mesh([(x, Y(x, z) + .0004, z) for x, z in V], F, crease=.1), '#7a3a26', ink=0); y0 = .0225; b.brass(lathe([(.0090, .002), (.0040, .005), (.0028, y0 - .002), (.0008, y0)], 16).move(O[0], 0, O[1]), 0); d = np.radians(17); T = lambda m: m.rot('z', 3).rot('y', -np.degrees(d)).move(O[0], y0 - .002, O[1])
    N = [(0, -.0095), (.0790, 0), (0, .0095)]; S = [(0, -.0095), (-.0790, 0), (0, .0095)]; up_ = lambda Q: Mesh([(x, 0, z) for x, z in Q] + [(0, .0052, 0), (0, -.0020, 0)], [(0, 1, 3), (1, 2, 3), (0, 1, 4), (1, 2, 4), (0, 2, 3)], crease=.995); b.steel(T(up_(N)), 0, ('#5c88cc', '#2c446e'), shine=1.2); b.brass(T(up_(S)), 0, ('#e0b654', '#8a6a30'), shine=1.0); b.brass(T(lathe([(.0095, .0030), (.0088, .0068), (.0050, .0094), (.0001, .0100)], 20)), 0, ('#e8c878', '#8a6a30'), shine=1.0)


@model('rl_sundial_gnomon', turn=-32, lean=16)
def _(b):
    """a corner broken off a bronze dial: hour lines and their numbers along its curved rim, and the thin fin that throws the shadow still standing on it"""
    c = ('#b8994c', '#6e5626'); gr = ('#5f8f7c', '#3a5c50'); a = np.radians(np.linspace(182, 338, 40)); R = .092; jag = [(np.cos(np.radians(338)) * R * k, np.sin(np.radians(338)) * R * k + d) for k, d in ((.90, .006), (.78, -.004), (.66, .008), (.50, .003))]; pg = sg.Polygon([(np.cos(t) * R, np.sin(t) * R) for t in a] + jag + [(.034, .012), (.020, .008), (.004, .014), (-.030, .013), (-.092, .012)]).buffer(0); b.brass(slab(pg, .0095, 0, .0004, .0045, 3, .0016), 0, c, shine=.5); y = .0098
    b.brass(add([tube([(np.cos(t) * R * k, y, np.sin(t) * R * k) for t in np.radians(np.linspace(184, 336, 46))], .0013, 6) for k in (.955, .70)]), 0, ('#d8bc74', '#8a6e34')); L = []
    for k, d in enumerate(np.arange(195, 330, 18)):
        t = np.radians(d); L.append(tube([(np.cos(t) * R * .16, y, np.sin(t) * R * .16), (np.cos(t) * R * .69, y, np.sin(t) * R * .69)], .0011 if k % 2 else .0017, 4))
        if k % 2: continue
        w = letters(('VI', '', 'VIII', '', 'X', '', 'XII', '')[k], .0125, .0018).rot('x', 90); w.V[:, 2] -= (w.V[:, 2].max() + w.V[:, 2].min()) / 2; w.V[:, 1] -= w.V[:, 1].min(); L.append(w.rot('y', -(d + 90)).move(np.cos(t) * R * .825, y - .0004, np.sin(t) * R * .825))
    b.paint(add(L), '#33290f', ink=0)
    # the fin: a slanted edge, a back cut in curves, soldered down along its foot
    fin = plate([(-.004, 0), (.074, 0), (.074, .010), (.069, .018), (.075, .030), (.082, .058), (.082, .092), (.077, .097)], .0056, .0012); b.brass(fin.move(0, y - .001, -.0026), 0, ('#c6a856', '#7a6030'), shine=.6); b.add(add([tube([(x, y + .0006, s * .0042) for x in np.linspace(.001, .065, 12)], .0022 + .0004 * s, 6) for s in (-1, 1)]), 'stone', *gr, (0, .3, 0), shine=.1, ink=.4); e = tk.sheet(tk.ragged([(-.090, .010), (-.060, .012), (-.052, -.006), (-.076, -.022), (-.091, -.010)], .004, .002, 3), y - .0002, .0006, None, .004, 3); b.add(e, 'stone', *gr, (0, .3, 0), shine=.1, ink=.2)


@model('rl_rime_glass_lens', turn=36)
def _(b):
    """a reading glass that never thaws: the table is seen through it, and ferns of frost grow in from its rim"""
    I = ('#d2d7e2', '#84868f'); O = A((0, 0, .030)); b.steel(ringy((0, .0085, .030), .0500, .0066, 'y', 60), 0, I); g = grid(lambda u, v: (np.cos(u * TAU) * .0480 * v, .0085 + .0050 * (1 - v ** 2), .030 + np.sin(u * TAU) * .0480 * v), 60, 14, wrapu=True); b.glass(g, '#a8d4ec', .34, own=.35, ink=0, shine=.5); q = rng(5); L, S = [], []
    def fern(a, l, r0=.0465, dep=0):
        o = A((np.cos(a) * r0, 0, np.sin(a) * r0)) + O; d = -A((np.cos(a + q.normal() * .25), 0, np.sin(a + q.normal() * .25))); n = A((-d[2], 0, d[0])); bend = q.uniform(-.25, .25); yy = lambda p: .0098 + .0050 * max(0, 1 - ((p[0]) ** 2 + (p[2] - .030) ** 2) / .0023); Pt = [o + d * l * t + n * l * bend * t * t for t in np.linspace(0, 1, 8)]; L.append(tube(np.array([(p[0], yy(p), p[2]) for p in Pt]), np.linspace(.0016, .0004, 8), 5))
        for k in range(1, 7):
            for s_ in (-1, 1): p = Pt[k]; e = p + (d * .62 + n * s_ * .80) * l * .36 * (1 - k / 8.5); S.append(tube([(p[0], yy(p), p[2]), (e[0], yy(e), e[2])], [.0010, .0003], 4))
    for a, l in ((.35, .040), (.95, .030), (1.5, .046), (2.05, .034), (2.7, .042), (3.4, .026), (4.0, .034), (4.7, .020), (5.5, .030)): fern(a, l)
    b.paint(add(L), '#ffffff', ink=0); b.paint(add(S), '#e4f1f7', ink=0); fr = surfy(lambda p: np.maximum(np.abs(np.hypot(np.hypot(p[..., 0], p[..., 2] - .030) - .0475, p[..., 1] - .0100)) - .0068 - .0050 * noise(p * 80, 3) - .0024 * noise(p * 230, 4), .0035 - .0110 * noise(p * np.array([30, 0, 30]), 6) - .4 * (np.arctan2(p[..., 2] - .030, p[..., 0]) - .4) * .01 + .004), (-.062, .001, -.030), (.062, .024, .092), .0020); b.add(fr, 'sheet', '#f6fafd', '#c0d2de', (0, 0, 0, .3), shine=.4, ink=.3); b.paint(tube(np.array([(-.022 + .016 * t, .0136, .012 + .030 * t) for t in np.linspace(0, 1, 9)]), np.sin(np.linspace(.1, 3.04, 9)) * .0016, 5), '#ffffff', ink=0)
    H = lambda m: m.rot('y', 90).move(0, 0, -.030); b.steel(H(turned([(.0050, -.006), (.0072, .004), (.0072, .012), (.0095, .014), (.0095, .020)], .0095, 20)), 0, I); b.wood(H(turned([(.0088, .019), (.0098, .030), (.0078, .044), (.0100, .066), (.0108, .084), (.0085, .092), (.0001, .094)], .0110, 22, wear=.0004)), ('#9a7248', '#5f4428'), 2.4, .5)


@model('rl_smoked_glass', turn=8)
def _(b):
    """a round of clear glass held over a flame to look at the sun by: the table is seen through it, and from one side a cloud of soot has crept in; an iron rim, chipped, and a thong"""
    I = ('#8a8e9a', '#5c4a42'); cx = .012; a = np.linspace(np.radians(-10), np.radians(334), 70); b.iron(tube(np.stack([cx + np.cos(a) * .0600, 0 * a + .0085, np.sin(a) * .0600], 1), .0060, 12), 0, I, .5); g = grid(lambda u, v: (cx + np.cos(u * TAU) * .0565 * v, .0095 + .0035 * (1 - v ** 2), np.sin(u * TAU) * .0565 * v), 110, 54, wrapu=True); g.T = g.V.copy()
    n = lambda v: np.hypot(v[:, 0] - cx - .044, v[:, 2] - .030) / .056 + .34 * noise(v * np.array([34, 1, 34]), 5) + .20 * noise(v * np.array([90, 1, 90]), 6) + .10 * noise(v * np.array([230, 1, 230]), 7); rest = g      # a cloud: it thins outward in puffs
    for th, col, bd in ((.50, '#17110e', .94), (.66, '#241a14', .80), (.78, '#33241a', .60), (.90, '#4a3422', .38), (1.02, '#6a4a2c', .20)): p_, rest = split(rest, lambda v, th=th: n(v) - th); b.glass(p_, col, bd, ink=0, shine=0) if p_ is not None else None
    b.glass(rest, '#e8dcb8', .05, own=.0, ink=0, shine=.0); s = lambda x0, z0, x1, z1, w_, col='#ffffff': b.paint(tube(np.array([(x0 + (x1 - x0) * t, .0140 - .0022 * abs(t - .5), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 11)]), np.sin(np.linspace(.05, 3.09, 11)) * w_, 5), col, ink=0); s(-.034, .006, .004, -.040, .0024); s(-.025, .012, .012, -.034, .0009); t = np.linspace(2.2, 4.1, 20); b.paint(tube(np.stack([cx + np.cos(t) * .0525, 0 * t + .0110, np.sin(t) * .0525], 1), np.sin(np.linspace(.05, 3.09, 20)) * .0011, 5), '#e8f0ee', ink=0)
    b.iron(ringy((-.058, .0085, 0), .0098, .0034, 'y', 18), 0, I, .5); b.leather(sweep(smooth_path([(-.060, .0030, .002), (-.066, .0130, .001), (-.080, .0050, .014), (-.106, .0036, .012), (-.122, .0036, -.016), (-.110, .0036, -.046), (-.084, .0036, -.054)], 7), [(-1, -.3), (1, -.3), (1, .3), (-1, .3)], .0048, up=(0, 1, 0)), ('#9a6e48', '#5e3f28'))


@model('rl_copper_coil', turn=-20)
def _(b):
    """a reel wound with new copper wire, bright pink, every turn catching the light; its loose end spits a spark"""
    y = .0335; w = ('#a8895e', '#6c5436'); b.wood(add([turned([(.0001, s * .046 - .0065), (.0315, s * .046 - .0065), (.0335, s * .046 - .0045), (.0335, s * .046 + .0045), (.0315, s * .046 + .0065), (.0001, s * .046 + .0065)], y, 40) for s in (-1, 1)]), w, 3, .5); b.paint(add([ball(.0012, .0078, .0078, 16).move(s * .0527, y, 0) for s in (1, -1)]), '#3a2a18', ink=.6); R = .0240; X = np.linspace(-.0365, .0365, 13); q = rng(3); b.copper(add([ringy((x, y, 0), R + .0006 * (k % 2), .0031, 'x', 40).move(0, 0, 0) for k, x in enumerate(X)]), ('#f0a488', '#9a4e3a'), shine=1.3, ink=.6); b.paint(add([tube(np.array([(x, y + np.cos(a) * (R + .0034), np.sin(a) * (R + .0034)) for a in np.linspace(-1.05 + .1 * q.random(), -.25 + .1 * q.random(), 8)]), np.sin(np.linspace(.2, 2.94, 8)) * .0009, 5) for x in X]), '#ffe2cc', ink=0)
    b.copper(tube(smooth_path([(.034, y + .010, -.0230), (.044, y - .008, -.0360), (.058, .0045, -.048), (.082, .0034, -.044), (.098, .0034, -.058), (.112, .0070, -.062)], 7), .0030, 8), ('#e8987a', '#8c4634'), shine=1.3); e = A((.114, .0080, -.0625)); b.fire(ball(.0040, n=10).move(*e), '#dff2ff', 2.0, ink=0); L = [tube([e, e + A((np.cos(a) * r_ * .5 + .002, .006 * k, np.sin(a) * r_ * .5)), e + A((np.cos(a + .35) * r_, .010 * k, np.sin(a + .35) * r_))], [.0016, .0010, .0002], 5) for a, r_, k in ((-.3, .020, 1), (-1.6, .016, .6), (.9, .018, 1.4), (-2.5, .013, 1))]; b.fire(add(L), '#9fd8ff', 1.8, ink=0); b.lights.append(((.114, .02, -.07), '#a8dcff', .08))


@model('rl_lodestone', turn=-8)
def _(b):
    """a split block of grey magnet stone, all flat breaks and hard edges; two clout nails cling flat to it and a third stands off its end; iron filings bristle at both poles"""
    from scipy.spatial import ConvexHull
    P = A([(-.062, .012, -.030), (-.066, .040, .004), (-.050, .010, .034), (-.036, .066, -.020), (-.040, .064, .024), (-.020, .000, -.044), (-.026, .000, .038), (.004, .078, .004), (.022, .070, -.026), (.030, .072, .022), (.028, .000, -.046), (.034, .000, .036), (.060, .046, -.022), (.064, .040, .018), (.066, .010, -.014), (.056, .006, .024), (-.046, .034, -.046), (.012, .036, -.056), (.048, .022, -.044), (-.044, .000, -.004), (.050, .000, .000)]); h = ConvexHull(P); m = Mesh(P, h.simplices, crease=.985); top = h.equations[h.equations[:, 1] > .05]; Y = lambda x, z: float(np.min(-(top[:, 0] * x + top[:, 2] * z + top[:, 3]) / top[:, 1])); m = sub(m, 3); V = m.V; m.V = V + (noise(V * 60, 4) * .0012)[:, None] * (V - V.mean(0)) / .05; m.T = m.V.copy(); b.stone(m, ('#858892', '#565962'), shine=.7, gloss=14); S = ('#e6eaf2', '#8a5a3a')
    def clout(p, q, r=.0046, lay=True):
        if lay: L_ = [A((p[0] + (q[0] - p[0]) * t, 0, p[1] + (q[1] - p[1]) * t)) for t in (0, 1)]; ys = [Y(v[0], v[2]) for v in L_]; mid = Y((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); lift = max(0, mid - sum(ys) / 2); a, c = L_[0] + (0, ys[0] + lift + .0085, 0), L_[1] + (0, ys[1] + lift + .0050, 0)
        else: a, c = A(p), A(q)
        d = c - a; L = np.linalg.norm(d); d /= L; t = np.linspace(0, 1, 8); b.steel(tube(a + np.outer(t * L, d), r * np.interp(t, [0, .72, 1], [1, .92, .10]), 9), .05, S, ink=.8); hd = turned([(.0001, -.0050), (.0096, -.0044), (.0110, -.0010), (.0050, .0012)], 0, 16); b.steel(hd.rot('z', np.degrees(np.arcsin(d[1]))).rot('y', np.degrees(np.arctan2(-d[2], d[0]))).move(*a), .03, S)
    clout((-.036, .012), (.026, .006)); clout((-.030, -.026), (.020, -.008)); clout((.104, .054, .006), (.060, .036, .002), .0042, False); r = rng(4); L = []
    for cx, cy, cz in ((-.060, .030, -.004), (.058, .026, -.012)):
        for _i in range(18): d = r.normal(size=3) * A((.35, .8, .9)); d[0] = np.sign(cx) * (abs(d[0]) + .8); d /= np.linalg.norm(d); p = A((cx, cy, cz)) + r.normal(size=3) * .0070; L.append(tube([p, p + d * r.uniform(.009, .014)], [.0026, .0010], 5))
    k = add(L); k.V[:, 1] = np.maximum(k.V[:, 1], .0006); b.dark(k, ('#80838e', '#4c4c54'), ink=.4)
