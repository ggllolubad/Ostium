"""Relics of metal: rings, nails, hooks, chains, tools, instruments. Makers and stuffs are shared with relics.py."""
from relics import *
from supplies import part, sit, wh, crumbs
from relics_wild import surfy
RUST = ('#63666f', '#7d4426')
_sweep = sweep


def sweep(P, sec, scale=None, **k):
    """as geo.sweep; one (across, up) serves the whole path"""
    return _sweep(P, sec, [scale] * len(P) if isinstance(scale, tuple) else scale, **k)


def band(r, w, th, y, bez=None, tilt=0):
    """a finger ring lying down, thicker at the far side where its face is"""
    a = np.linspace(0, TAU, 65)[:-1]; P = np.stack([np.cos(a) * r, 0 * a, np.sin(a) * r], 1); g = 1 + .45 * np.exp(-((((a - np.pi / 2 + np.pi) % TAU) - np.pi) / .7) ** 2)
    return sweep(P, A([(-1, -.9), (.4, -1), (1, -.55), (1, .55), (.4, 1), (-1, .9)]) * (th, w), np.stack([g, g], 1), closed=True, up=(0, 1, 0)).move(0, y, 0)


# ================================================================== rings, tokens, coins
@model('rl_drowned_signet', turn=-14, size=.96)
def _(b):
    b.verdigris(band(.052, .017, .011, .024), .32, ('#a87c30', '#5f8676')); up = lambda q: q.rot('x', 30).move(0, .034, .058); b.verdigris(up(lathe([(.0001, .012), (.028, .012), (.031, .009), (.031, 0), (.022, -.008), (.0001, -.010)], 34)), .15, ('#b2873a', '#5f8676'))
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


@model('rl_tithe_penny', turn=-20, size=.98)
def _(b):
    """a hammered silver penny, holed near its edge and worn on a cord: its long cross half rubbed away, a bite clipped out of it"""
    t = np.linspace(0, TAU, 61)[:-1]; R = .040 * (1 + .035 * np.cos(2 * t + .6) + .022 * np.cos(5 * t) - .10 * np.exp(-((np.angle(np.exp(1j * (t + .5)))) / .20) ** 2)); pg = sg.Polygon(np.stack([np.cos(t) * R, np.sin(t) * R - .034], 1)).difference(sg.Point(.002, -.004).buffer(.0052)); c = ('#c6cad4', '#6c6660'); b.steel(slab(pg, .0072, .0016, .0008, .0036, 4, .0030), .05, c); y = .0080
    br = lambda P, r: tube([(x, y + .0008 * np.sin(k * 2), z) for k, (x, z) in enumerate(P)], r, 6); b.steel(add([br([(.001, -.018), (.000, -.034), (-.002, -.058)], [.0022, .0026, .0010]), br([(-.026, -.031), (-.010, -.033), (.012, -.035), (.024, -.037)], [.0008, .0026, .0026, .0014])] + [ball(.0024, .0014, .0024, 8).move(x, y, z) for x, z in ((-.013, -.021), (.013, -.022), (-.012, -.047))]), .0, ('#e2e5ec', '#8a8480'))
    k = ('#b8a06a', '#7a6840'); b.cord(rope([(.002, .003, -.006), (.004, .013, .004), (.012, .006, .016), (.034, .0042, .020), (.058, .0042, .006), (.062, .0042, -.020), (.054, .0042, -.040)], .0040, 5), k); b.cord(rope([(.002, .003, -.006), (-.002, .013, .004), (.006, .0045, .022), (.030, .0042, .038), (.064, .0042, .028), (.080, .0042, .000), (.076, .0042, -.026)], .0040, 5), k); b.cord(add([ball(.0074, .0062, .0070, 10).move(.012, .008, .018), frayed((.054, .004, -.040), (-.3, -1), n=5, L=.012, r=.0018), frayed((.076, .004, -.026), (-.2, -1), n=5, L=.012, r=.0018, seed=3)]), k)


@model('rl_pilgrim_badge', turn=-10)
def _(b):
    c = ('#84878f', '#4c4c54'); ol = outline([(0, .078), (.030, .062), (.050, .020), (.048, -.020), (.026, -.054), (0, -.076), (-.026, -.054), (-.048, -.020), (-.050, .020), (-.030, .062)], .006, .0004, 3); G = sg.Polygon(ol); b.iron(slab(G, .008, .001, .0006, .006, 2, .003), .05, c, .4); b.iron(slab(G.difference(G.buffer(-.0055)), .0125, 0, .0003, .005, 3, .002), .05, c, .5)
    for a in np.radians(np.linspace(28, 152, 9)): b.iron(tube([(0, .010, -.030), (np.cos(a) * .024, .0135, -.030 + np.sin(a) * .038), (np.cos(a) * .036, .0095, -.030 + np.sin(a) * .058)], [.0028, .0050, .0044], 8), .02, ('#a2a5ae', '#4c4c54'), .5)
    b.iron(add([rbox(.020, .009, .010, .002).move(0, .010, -.034)] + [ringy((x, .006, z), .0072, .0026, 'y', 14) for x, z in ((0, .084), (.057, .004), (-.057, .004))]), .05, c)


@model('rl_wax_seal', turn=30)
def _(b):
    y = .026; b.wood(turned([(.0001, -.100), (.014, -.098), (.0185, -.086), (.014, -.072), (.0085, -.060), (.012, -.046), (.0165, -.020), (.013, .006), (.0095, .018), (.0125, .024), (.0125, .030)], y, 26), ('#7c4a2a', '#4a2a16'), 3, .4); b.brass(turned([(.0125, .028), (.0245, .034), (.0260, .040), (.0260, .050), (.0235, .053), (.0001, .053)], y, 30), .08); b.wax(add([ball(.013, .021, .021, 18, .004, 3).move(.062, y - .003, 0), ball(.008, .007, .010, 12).move(.066, .006, -.016)]), '#1f6e3c')


# ================================================================== nails and hooks
@model('rl_church_nail', turn=20)
def _(b): nail(b, .190, .0125, 2.3, .22, -.055, (-.09, 0, .02)); b.wax(add([ball(.010, .0035, .006, 12).move(.090, .006, -.024)]), '#5a1410')


@model('rl_coffin_nail', turn=-24)
def _(b):
    """one long forged nail of black iron, square in the shank, its head beaten broad, bent where it was drawn; on its point a splinter of the lid came with it"""
    c = ('#6e717c', '#7a4a32'); P = smooth_path([(-.092, .0250, .004), (-.040, .0205, .000), (.018, .0170, -.004), (.046, .0165, .004), (.066, .0165, .026), (.088, .0165, .058)], 8); t = np.linspace(0, 1, len(P)); w = np.interp(t, [0, .08, .6, .9, 1], [.0108, .0098, .0082, .0052, .0008]); m = sweep(P, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([w, w], 1), up=(0, 1, 0), crease=.9); roughen(m, .0008, 60, 3); b.iron(m, .16, c, .5)
    r0, q = .0262, rng(4); rim = np.stack([np.zeros(12), .0255 + np.sin(np.arange(12) * TAU / 12) * r0 * q.uniform(.86, 1.08, 12), .004 + np.cos(np.arange(12) * TAU / 12) * r0 * q.uniform(.86, 1.08, 12)], 1); V = np.concatenate([rim + (-.0885, 0, 0), rim * (1, 1, 1) + (-.0965, 0, 0), [(-.1090, .0270, .0045), (-.0860, .025, .004)], (rim - (0, .0255, .004)) * .52 + (-.1060, .0262, .0042)]); F = []
    for k in range(12): j = (k + 1) % 12; F += [(k, j, 12 + j), (k, 12 + j, 12 + k), (12 + k, 12 + j, 26 + j), (12 + k, 26 + j, 26 + k), (26 + k, 26 + j, 24), (k, j, 25)]
    m = Mesh(V, F, crease=.93); m.V[:, 1] = np.maximum(m.V[:, 1], .0004); b.iron(m, .10, ('#868a95', '#7a4a32'), .6)
    def f(p):                          # torn along its grain, both ends broken to needles
        u = (p - A((.082, .013, .050))) @ np.stack([A((.96, 0, -.28)), A((0, 1, 0)), A((.28, 0, .96))], 1); g = noise(np.stack([u[..., 2] * 150, u[..., 1] * 90, 0 * u[..., 0]], -1), 5); return smax(s_box(u, (0, 0, 0), (.040, .0095, .0150), .001), np.abs(u[..., 0] + .006 * np.sin(u[..., 2] * 60)) - .030 - .011 * g - .004 * noise(np.stack([u[..., 2] * 420, u[..., 1] * 260, 0 * u[..., 0]], -1), 6), .001) + .0008 * np.sin(u[..., 2] * 900 + 3 * g)
    m = sdf(f, (.030, 0, .010), (.134, .027, .092), .0016); m.T = np.stack([m.V[:, 0] * .96 - m.V[:, 2] * .28, m.V[:, 0] * .28 + m.V[:, 2] * .96, m.V[:, 1]], 1); b.wood(m, ('#8d8272', '#544a3e'), 3.2, .1); b.grains([(.040, 0, .020), (.120, 0, .080)], .012, .0005, ('#8d8272', '#544a3e'), 16, .0016, 3, 'wood', .95); sit(b)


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


@model('rl_iron_hinge', turn=-20)
def _(b):
    """a church door's strap hinge, torn off: the short leaf and the long one folded a little about their knuckle, the pin worked half out of it"""
    c = ('#7e818c', '#8a4e30'); R = .0125; ax = R + .001; w = .031; hole = lambda x, z, r=.0046: sg.Point(x, z).buffer(r)
    def leaf(pg, s): m = slab(pg, .0062, 0, .0007, .0042, 4 + s, .0014); m.V[:, 1] += .0016 + np.interp(np.abs(m.V[:, 0]), [0, .012, .030], [ax - .004, .0062, .0006]); return m
    L1 = sg.Polygon([(-.004, -w), (-.004, w), (-.062, w), (-.070, .022), (-.066, .008), (-.074, -.006), (-.068, -w)]).difference(shapely.unary_union([hole(-.042, .017), hole(-.044, -.016), hole(-.058, .001)])); L2 = sg.Polygon([(.004, -w), (.030, -w), (.044, -.018), (.108, -.0125), (.118, -.0215), (.130, -.020), (.128, -.008), (.142, .000), (.128, .008), (.130, .020), (.118, .0215), (.108, .0125), (.044, .018), (.030, w), (.004, w)]).difference(shapely.unary_union([hole(.024, .016), hole(.026, -.016), hole(.062, .001), hole(.096, -.001)]))
    b.iron(leaf(L1, 0), .26, c, .4); b.iron(leaf(L2, 1), .22, c, .4); K = []
    for k in range(5): z0 = -w + k * (2 * w / 5); K.append(lathe([(.0060, .0006), (R, .0012), (R, 2 * w / 5 - .0012), (.0060, 2 * w / 5 - .0006)], 22).rot('x', 90).move(0, ax, z0))
    b.iron(add(K[0::2]), .18, ('#8e919c', '#8a4e30'), .5); b.iron(add(K[1::2]), .30, ('#767984', '#8a4e30'), .4); b.steel(add([tube([(0, ax, w - .018), (0, ax, -w - .034)], .0064, 14), lathe([(.0001, 0), (.0098, .001), (.0104, .004), (.0092, .0085), (.0001, .0100)], 18).rot('x', -90).move(0, ax, -w - .032)]), .04, ('#ccd0da', '#8a6a50')); n = lambda x, z: add([lathe([(.0001, .004), (.0070, .003), (.0084, 0), (.0050, -.002)], 9, crease=.9)]).move(x, .0088, z); b.iron(add([n(-.058, .001), n(.062, .001)]), .1, ('#a4a8b2', '#8a4e30'), .5); b.iron(tube([(-.030, .0040, -.052), (-.062, .0034, -.060), (-.080, .0030, -.056)], [.0042, .0034, .0006], 6), .3, c); b.iron(ball(.0072, .0040, .0072, 9).move(-.029, .0045, -.052), .2, c); sit(b)


@model('rl_wall_rivet', turn=46, lean=8)
def _(b):
    """a rivet as big as a fist, still through the block of wall it held: the domed head beaten all over with a hammer, the shank coming out behind"""
    pg = sg.Polygon(tk.ragged([(-.050, .000), (.052, .000), (.060, .030), (.050, .064), (.018, .080), (-.022, .072), (-.056, .050), (-.060, .022)], .008, .0030, 5)); m = plate(np.asarray(pg.exterior.coords)[:-1], .040, .003); m = sub(m, 2); m.V += (noise(m.V * 26, 3) * .0030 + noise(m.V * 70, 4) * .0010)[:, None] * np.sign(m.V - m.V.mean(0)); m.rot('y', 90).move(-.020, 0, 0); m.crease = .55; lo, hi = m.V[:, 0].min(), m.V[:, 0].max(); m.move(-(lo + hi) / 2, 0, 0); m.V[:, 1] = np.maximum(m.V[:, 1], .0003); m.T = m.V.copy(); b.stone(m, ('#a8a49c', '#76726c')); Y = .040; q = rng(7); X = -.0195
    c = ('#8a8d98', '#8a4e30'); d = lathe([(.0310, 0), (.0318, .004), (.0290, .012), (.0225, .0195), (.0125, .0240), (.0001, .0252)], 48, crease=.2); H = q.normal(size=(26, 3)); H[:, 1] = np.abs(H[:, 1]); H /= np.linalg.norm(H, axis=1)[:, None]; H = H * (.029, .024, .029); D = np.linalg.norm(d.V[:, None] - H[None], axis=2); d.V -= (d.V / np.maximum(np.linalg.norm(d.V, axis=1), 1e-6)[:, None]) * (np.clip(1 - D.min(1) / .0085, 0, 1) ** .8 * .0022)[:, None]; d = sub(d, 1); d.crease = .3; b.iron(d.rot('z', 90).move(X, Y, 0), .06, c, .6, shine=1.0); b.iron(ringy((X - .001, Y, 0), .0330, .0030, 'x', 40), .5, ('#7a5a4a', '#8a4e30'))
    b.iron(turned([(.0135, .012), (.0130, .046), (.0128, .062)], Y, 24), .22, c, .5); b.iron(turned([(.0128, .058), (.0200, .062), (.0212, .068), (.0165, .075), (.0001, .077)], Y, 22, wear=.0012), .15, c, .6); b.add(add([curl([(X - .0010, Y - .030, z), (X - .0014, Y - .034 - l * .5, z * 1.05), (X - .0008, Y - .034 - l, z * 1.02)], .0034, .0010, 6) for z, l in ((-.006, .0040), (.004, .0035))]), 'stone', '#9a5a38', '#6a3a24', (0, .4, 0), shine=.05, ink=0); b.stone(add([pebble((x, r_ * .6, z), (r_ * 1.2, r_ * .8, r_), k, .003) for k, (x, z, r_) in enumerate(((-.052, -.030, .0075), (-.060, .012, .0050), (-.044, .040, .0060)))]), ('#a8a49c', '#76726c')); b.grains([(-.050, 0, -.040), (-.056, 0, .040)], .010, .0008, ('#a8a49c', '#76726c'), 30, .0013, 3, 'stone', .8)


@model('rl_door_wedge', turn=8)
def _(b):
    V = [(-.10, 0, -.030), (.09, 0, -.034), (.09, 0, .034), (-.10, 0, .030), (-.10, .007, -.030), (.09, .062, -.034), (.09, .062, .034), (-.10, .007, .030)]; m = Mesh(V, [(0, 1, 2), (0, 2, 3), (4, 6, 5), (4, 7, 6), (0, 5, 1), (0, 4, 5), (3, 2, 6), (3, 6, 7), (1, 5, 6), (1, 6, 2), (0, 3, 7), (0, 7, 4)], crease=.98); m.T = m.V.copy(); b.wood(m, ('#96683a', '#5e3e22'), 2.6, .5); h = lambda x: .007 + (x + .10) / .19 * .055
    b.iron(add([sweep([(x, .002, -.0345), (x, h(x), -.0350), (x, h(x) + .001, 0), (x, h(x), .0350), (x, .002, .0345)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], (.0125, .0030), up=(1, 0, 0)) for x in (.052,)] + [ball(.0034, .0028, .0034, 8).move(.052, h(.052) + .002, z) for z in (-.020, .020)]), .25)


@model('rl_pry_bar_tip', turn=24)
def _(b):
    c = ('#5e616b', '#80452a'); P = smooth_path([(-.092, .013, -.030), (-.030, .013, -.024), (.030, .013, -.012), (.060, .014, .014), (.050, .020, .046)], 6); n = len(P); m = sweep(P, [(np.cos(a) * 1.0, np.sin(a) * 1.0) for a in np.radians(np.arange(22, 382, 45))], np.interp(np.linspace(0, 1, n), [0, .7, 1], [.0140, .0140, .0125]), up=(0, 1, 0)); roughen(m, .001, 60, 3); b.iron(m, .30, c)
    for s_ in (-1, 1): b.iron(sweep(smooth_path([(.050, .020, .044), (.030 + s_ * .006, .024, .066 + s_ * .009), (-.004, .020, .070 + s_ * .019), (-.034, .010, .068 + s_ * .022)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(w, h) for w, h in zip(np.linspace(.0100, .0075, 16), np.linspace(.0100, .0018, 16))], up=(0, 1, 0)), .20, c)
    b.steel(lathe([(.0001, .0012), (.0128, .0010), (.0136, 0)], 8).rot('z', 90).rot('y', -6).move(-.0925, .013, -.030), .1)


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
    c = ('#a2a6b0', '#8a4a2c'); sm = lambda P: sg.Polygon(smooth_path(A([(x, z, 0) for x, z in P]), 6, True)[:, :2]).buffer(0); body = sm([(-.030, .050), (-.040, .064), (-.030, .080), (-.014, .078), (-.008, .056), (.008, .036), (.026, .034), (.040, .020), (.026, -.006), (.004, -.020), (-.020, -.012), (-.034, .012)]); plume = lambda P, w: shapely.union_all([sg.Point(x, z).buffer(r) for (x, _, z), r in zip(smooth_path(A([(x, 0, z) for x, z in P]), 14), np.interp(np.linspace(0, 1, (len(P) - 1) * 14 + 1), [0, .5, .85, 1], [w * .8, w, w * .75, .0014]))])
    tails = [plume(P, w) for P, w in (([(.020, .022), (.030, .056), (.050, .080), (.066, .076)], .0072), ([(.024, .020), (.044, .046), (.068, .058), (.082, .046)], .0072), ([(.026, .014), (.052, .028), (.074, .028), (.080, .014)], .0068), ([(.024, .008), (.048, .010), (.064, .002), (.064, -.010)], .0060))]; comb = shapely.unary_union([sg.Point(x, z).buffer(r) for x, z, r in ((-.035, .080, .0062), (-.026, .086, .0076), (-.016, .082, .0062))]); beak = sg.Polygon([(-.034, .072), (-.060, .061), (-.034, .058)]); wat = sg.Point(-.036, .050).buffer(.0056); G = shapely.unary_union([body, comb, beak, wat] + tails).buffer(.003).buffer(-.0028); b.iron(slab(G, .010, .002, .0008, .0042, 6, .003), .16, c, .6)
    b.paint(add([curl([(-.012, .0125, .024), (.006, .013, .008), (.024, .0125, .012)], .0015, n=5), curl([(-.014, .0125, .012), (.004, .013, -.004), (.022, .0125, .002)], .0015, n=5), ball(.0030, .0014, .0026, 8).move(-.0275, .0115, .067), curl([(-.056, .0112, .0625), (-.040, .0116, .0645)], .0010, n=4)]), '#2a2422'); b.iron(tube([(0, .008, -.014), (.001, .008, -.060), (.010, .0075, -.088), (.024, .007, -.102)], [.0072, .0072, .0074, .0056], 10), .4, c, .5); b.iron(ball(.0140, n=18).move(0, .0140, -.046), .2, c, .6)


@model('rl_pyre_tongs', turn=30)
def _(b):
    """a pyre-keeper's tongs, long in the arm so as not to be burnt: the jaws open round a live coal that has set itself alight"""
    c = ('#8c8f9a', '#6e4630'); X0 = -.150; L = []; Y = lambda s: .0075 + .0036 * s
    for s in (-1, 1): P = smooth_path([(X0, Y(0), s * .034), (X0 + .040, Y(0), s * .030), (-.050, Y(0), s * .015), (.010, Y(s), 0), (.034, Y(s), -s * .0165), (.056, Y(0), -s * .0225), (.078, Y(0), -s * .0175), (.090, Y(0), -s * .0095)], 7); t = np.linspace(0, 1, len(P)); w = np.interp(t, [0, .1, .55, .8, 1], [.0060, .0050, .0060, .0070, .0044]); L.append(sweep(P, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([w, w * .95], 1), up=(0, 1, 0), crease=.86)); L.append(ringy((X0 - .008, Y(0), s * .0350), .0100, .0044, 'y', 20))
    b.iron(add(L), .14, c, .5); b.steel(lathe([(.0094, .012), (.0088, .0180), (.0050, .0205), (.0001, .0210)], 16).move(.010, 0, 0), .1)
    from scipy.spatial import ConvexHull
    q = rng(9); G = q.normal(size=(22, 3)); G /= np.linalg.norm(G, axis=1)[:, None]; G = G * (.0185, .0135, .0150) + (.066, .0145, 0); G[:, 1] = np.maximum(G[:, 1], .0006); m = sub(Mesh(G, ConvexHull(G).simplices, crease=.99), 3); m.T = m.V.copy(); S = G; k = lambda v: (lambda d: (d[:, 1] - d[:, 0]) / 2)(np.sort(np.linalg.norm(v[:, None] - S[None], axis=2), axis=1)) + .0007 * noise(v * 260, 3); st, hot = split(m, lambda v: .0017 - k(v)); b.stone(st, ('#4a3c3a', '#241a1a'), shine=.5); b.glow(hot, '#ff7a24', 1.6, ink=0); b.lights.append(((.066, .040, -.030), '#ff7a30', .24)); b.flame((.062, .0220, .002), .058, 1.15, 5, False); b.flame((.076, .0200, -.003), .036, 1.0, 8, False)


@model('rl_glassblowers_pipe', turn=-22)
def _(b):
    """as long as a man's arm: an iron blowpipe with a wooden grip, and on its end the bubble of orange glass he had just begun to blow, sagging of its own weight"""
    y = .0165; b.iron(rod(-.205, .052, .0058, .0062, y), .1, ('#a8acb8', '#6a4430'), .5); b.wood(turned([(.0060, -.160), (.0098, -.157), (.0108, -.130), (.0098, -.092), (.0104, -.078), (.0060, -.075)], y, 20), ('#a47844', '#69482a'), 2.4, .5); b.brass(turned([(.0058, -.212), (.0092, -.210), (.0092, -.200), (.0070, -.194)], y, 18), 0); f = lambda p, o=0: smin(s_cap(p, (.046, y, 0), (.066, y + .001, 0), .0092 - o, .0120 - o), s_ell(p, (.102, .0245, .002), (.036 - o, .0245 - o, .0285 - o)), .018)
    m = surfy(lambda p: smax(f(p), -p[..., 1] + .0004, .002), (.034, -.001, -.032), (.145, .056, .036), .0022); neck_, bub = split(m, lambda v: v[:, 0] - .066 - .003 * np.sin(v[:, 2] * 180)); hot, rest = split(bub, lambda v: v[:, 0] - .088 + .35 * (v[:, 1] - .024) - .003 * np.sin(v[:, 2] * 120)); b.glow(neck_, '#ffb53e', 1.25, ink=.35); b.add(hot, 'glass', '#f07a1e', None, (.85,), shine=1.2, gloss=26, ink=.7); b.add(rest, 'glass', '#c44a12', None, (.60,), shine=1.4, gloss=28, ink=.8); b.lights.append(((.10, .05, -.045), '#ff8a30', .22))
    W = lambda P, r_: b.paint(tube(smooth_path(A(P), 6), r_, 5), '#fff0c8', ink=0); t = np.linspace(0, 1, 13); W([(.082, .0480, -.0090), (.098, .0505, -.0100), (.114, .0465, -.0085)], np.sin(t * 3.0 + .07) * .0022 + .0002); W([(.127, .0330, -.0150), (.1320, .0270, -.0130), (.1335, .0210, -.0110)], np.sin(t * 3.0 + .07) * .0012 + .0002)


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


@model('rl_last_hours_hand', turn=26)
def _(b):
    """the hour hand off a tower clock: a round boss with a square hole for the arbor, a thin tapering arm of blued steel, a barbed arrow point; the little moon that balanced it is behind"""
    bar = lambda P: sg.Polygon(P); boss = sg.Point(-.052, 0).buffer(.0235, 24); arm = bar([(-.045, -.0078), (.052, -.0044), (.052, .0044), (-.045, .0078)]); head = bar([(.112, 0), (.050, -.0230), (.0600, -.0075), (.0510, 0), (.0600, .0075), (.050, .0230)]); knot = sg.Point(.036, 0).buffer(.0088, 12); tail = bar([(-.070, -.0056), (-.090, -.0044), (-.090, .0044), (-.070, .0056)]); moon = sg.Point(-.106, 0).buffer(.0195, 20).difference(sg.Point(-.1135, 0).buffer(.0165, 20)); G = shapely.unary_union([boss, arm, head, knot, tail, moon]).buffer(.0012).buffer(-.0010); sq = sg.box(-.0595, -.0075, -.0445, .0075); G = G.difference(sq); G = G if G.geom_type == 'Polygon' else max(G.geoms, key=lambda g: g.area); bl = ('#4c6fa8', '#27395c'); b.steel(slab(G, .0075, .0006, .0002, .0040, 4, .0024), 0, bl, shine=1.3, gloss=14)
    b.brass(slab(sg.Point(-.052, 0).buffer(.0165, 20).difference(sq.buffer(.0006)), .0050, 0, .0002, .0034, 3, .0014).move(0, .0062, 0), 0, ('#c89c48', '#74562a')); b.paint(add([tube([(-.024, .0082, .0), (.026, .0080, .0)], .0007, 4), tube([(.060, .0082, .0), (.100, .0078, .0)], .0007, 4)]), '#a9c4ea', ink=0); b.add(add([ball(r, r * .5, r * .8, 9, r * .3, k).move(x, .0088, z) for k, (x, z, r) in enumerate(((.056, .014, .0052), (.063, .011, .0038), (-.040, .0190, .0046), (-.034, .0165, .0030), (.030, .0055, .0030), (-.098, .0150, .0036)))]), 'sheet', '#eef4f8', '#b8cad8', (0, 0, 0, .3), shine=.5, ink=.25); b.steel(ringy((-.052, .0114, 0), .0125, .0005, 'y', 24), 0, ('#e8d8a8', '#8a6a3a'), ink=0)


@model('rl_cartographers_needle', turn=-10)
def _(b):
    m = tk.sheet(tk.ragged([(-.058, -.034), (.006, -.050), (.062, -.030), (.050, .026), (.006, .046), (-.050, .030)], .012, .004, 5), 0, .0014, lambda x, z: .008 * np.abs(np.sin(x * 34 + z * 20)) ** 1.5, .006, 3); b.cloth(m, ('#d6c598', '#9c8a62'), 1000, .3); b.paint(add([curl([(-.036, .009, -.016), (-.020, .008, .010), (.010, .009, .022), (.036, .009, .006)], .0010, n=4)]), '#5a4226'); b.dark(lathe([(.010, .004), (.0045, .008), (.0035, .036), (.0010, .044)], 14)); f = lambda s_, col: b.steel(plate([(0, -.0105), (s_ * .092, 0), (0, .0105)][::s_], .0040, .0014).place((0, .046, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)).rot('y', -16), .02, col); f(1, ('#c29a48', '#6a4c22')); f(-1, ('#6f86ac', '#3e4c68')); b.brass(ball(.0085, .0060, .0085, 14).move(0, .050, 0), .05)


@model('rl_sundial_gnomon', turn=-26)
def _(b):
    """a corner broken off a bronze dial: hour lines and their numbers along its curved rim, and the thin fin that throws the shadow still standing on it"""
    c = ('#b8994c', '#6e5626'); gr = ('#5f8f7c', '#3a5c50'); a = np.radians(np.linspace(182, 338, 40)); R = .092; jag = [(np.cos(np.radians(338)) * R * k, np.sin(np.radians(338)) * R * k + d) for k, d in ((.90, .006), (.78, -.004), (.66, .008), (.50, .003))]; pg = sg.Polygon([(np.cos(t) * R, np.sin(t) * R) for t in a] + jag + [(.034, .012), (.020, .008), (.004, .014), (-.030, .013), (-.092, .012)]).buffer(0); b.brass(slab(pg, .0095, 0, .0004, .0045, 3, .0016), 0, c, shine=.5); y = .0098
    b.brass(add([tube([(np.cos(t) * R * k, y, np.sin(t) * R * k) for t in np.radians(np.linspace(184, 336, 46))], .0013, 6) for k in (.955, .70)]), 0, ('#d8bc74', '#8a6e34')); L = []
    for k, d in enumerate(np.arange(195, 330, 18)):
        t = np.radians(d); L.append(tube([(np.cos(t) * R * .16, y, np.sin(t) * R * .16), (np.cos(t) * R * .69, y, np.sin(t) * R * .69)], .0011, 4)); w = letters(('VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'I')[k], .0165, .0016).rot('x', 90); w.V[:, 2] -= (w.V[:, 2].max() + w.V[:, 2].min()) / 2; w.V[:, 1] -= w.V[:, 1].min(); L.append(w.rot('y', -(d + 90)).move(np.cos(t) * R * .825, y - .0004, np.sin(t) * R * .825))
    b.paint(add(L), '#33290f', ink=0)
    # the fin: a slanted edge, a scroll cut out of it, soldered down along its foot
    hole = [(.050 + np.cos(t) * .0115, .030 + np.sin(t) * .0125) for t in np.linspace(0, TAU, 20)[:-1]]; hole2 = [(.034 + np.cos(t) * .0050, .0160 + np.sin(t) * .0050) for t in np.linspace(0, TAU, 12)[:-1]]; fin = plate([(-.002, 0), (.066, 0), (.066, .010), (.061, .016), (.066, .026), (.072, .050), (.071, .074), (.067, .078)], .0052, .0012, [hole, hole2]); b.brass(fin.move(0, y - .001, -.0026), 0, ('#c6a856', '#7a6030'), shine=.6); b.add(add([tube([(x, y + .0006, s * .0042) for x in np.linspace(.001, .065, 12)], .0022 + .0004 * s, 6) for s in (-1, 1)]), 'stone', *gr, (0, .3, 0), shine=.1, ink=.4); e = tk.sheet(tk.ragged([(-.090, .010), (-.060, .012), (-.052, -.006), (-.076, -.022), (-.091, -.010)], .004, .002, 3), y - .0002, .0006, None, .004, 3); b.add(e, 'stone', *gr, (0, .3, 0), shine=.1, ink=.2)


@model('rl_rime_glass_lens', turn=-36, size=1.04)
def _(b):
    y = .014; b.wood(turned([(.0065, .010), (.0095, .016), (.0080, .034), (.0120, .060), (.0095, .082), (.0125, .094), (.0001, .102)], y, 20), ('#84502e', '#523018'), 3, .5); b.steel(add([rod(-.012, .014, .0052, .0052, y), ringy((-.050, y, 0), .038, .0050, 'y', 44)]), .05); b.gem(ball(.0365, .0065, .0365, 34).move(-.050, y, 0), '#9ec4cc', .22); b.paint(add([curl([(-.066, y + .0068, -.016), (-.056, y + .0074, -.004), (-.060, y + .0070, .010), (-.044, y + .0072, .020)], .0009, .0004, 4), curl([(-.056, y + .0074, -.004), (-.036, y + .0070, -.010)], .0008, .0004, 4)]), '#eef6f8'); b.add(add([ball(r, .0055, .0060, 12, .0015, k).move(-.050 + np.cos(t) * .038, y + .003, np.sin(t) * .038) for k, (t, r) in enumerate(((-2.2, .012), (-1.8, .010), (-2.7, .009), (1.9, .010)))]), 'sheet', '#eef3f6', '#b0c4ce', (0, 0, 0, .1), shine=.5)


@model('rl_smoked_glass', turn=8)
def _(b):
    """a round of amber glass smoked over a flame to look at the sun by: the table shows through where it is clear, the soot thickens off to one side; an iron rim, chipped, and a thong"""
    I = ('#9699a4', '#5c4a42'); cx = .012; a = np.linspace(np.radians(-10), np.radians(334), 70); b.iron(tube(np.stack([cx + np.cos(a) * .0600, 0 * a + .0085, np.sin(a) * .0600], 1), .0068, 12), .05, I, .5); b.iron(ringy((cx, .0135, 0), .0560, .0016, 'y', 60), .0, ('#c0c4ce', '#5c4a42'), .5); g = grid(lambda u, v: (cx + np.cos(u * TAU) * .0560 * v, .0095 + .0035 * (1 - v ** 2), np.sin(u * TAU) * .0560 * v), 72, 34, wrapu=True); g.T = g.V.copy(); w = lambda v: (v[:, 2] * .75 + (v[:, 0] - cx) * .66) / .056 + .20 * noise(v * np.array([40, 1, 40]), 5) + .10 * noise(v * np.array([110, 1, 110]), 6); rest = g
    for th, col, bd in ((-.42, '#c8862e', .20), (-.10, '#a4682a', .36), (.20, '#6e4826', .56), (.50, '#42301f', .74)): p_, rest = split(rest, lambda v, th=th: w(v) - th); b.glass(p_, col, bd, ink=0, shine=.4) if p_ is not None else None
    b.glass(rest, '#221a16', .88, ink=0, shine=.4) if rest is not None else None; s = lambda x0, z0, x1, z1, w_, col='#fff2d2': b.paint(tube(np.array([(x0 + (x1 - x0) * t, .0138 - .0022 * abs(t - .5), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 11)]), np.sin(np.linspace(.05, 3.09, 11)) * w_, 5), col, ink=0); s(-.030, -.010, .010, -.044, .0026); s(-.022, -.002, .018, -.036, .0010); s(.020, .038, .040, .020, .0007, '#8a6e4c')
    b.iron(ringy((-.058, .0085, 0), .0098, .0034, 'y', 18), .05, I, .5); b.leather(sweep(smooth_path([(-.060, .0030, .002), (-.066, .0130, .001), (-.080, .0050, .014), (-.106, .0036, .012), (-.122, .0036, -.016), (-.110, .0036, -.046), (-.084, .0036, -.054)], 7), [(-1, -.3), (1, -.3), (1, .3), (-1, .3)], .0048, up=(0, 1, 0)), ('#9a6e48', '#5e3f28'))


@model('rl_copper_coil', turn=-20)
def _(b):
    """a reel wound with new copper wire, bright pink, every turn catching the light; its loose end spits a spark"""
    y = .0335; w = ('#a8895e', '#6c5436'); b.wood(add([turned([(.0001, s * .046 - .0065), (.0315, s * .046 - .0065), (.0335, s * .046 - .0045), (.0335, s * .046 + .0045), (.0315, s * .046 + .0065), (.0001, s * .046 + .0065)], y, 40) for s in (-1, 1)]), w, 3, .5); b.paint(add([ball(.0012, .0078, .0078, 16).move(s * .0527, y, 0) for s in (1, -1)]), '#3a2a18', ink=.6); R = .0240; X = np.linspace(-.0365, .0365, 13); q = rng(3); b.copper(add([ringy((x, y, 0), R + .0006 * (k % 2), .0031, 'x', 40).move(0, 0, 0) for k, x in enumerate(X)]), ('#e8987a', '#8c4634'), shine=1.3, ink=.8); b.paint(add([tube(np.array([(x, y + np.cos(a) * (R + .0034), np.sin(a) * (R + .0034)) for a in np.linspace(-1.05 + .1 * q.random(), -.25 + .1 * q.random(), 8)]), np.sin(np.linspace(.2, 2.94, 8)) * .0009, 5) for x in X]), '#ffe2cc', ink=0)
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
