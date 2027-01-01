"""What stands for the five commissions on the setting-out table (2026-12-31). They were relics a player can own; now each is a thing of its own that is nothing else in the game:
the Hunt a boar spear's head, the Long Road a road roll with dividers walking over it, the Purge a pitch brand still smouldering, the Delve a miner's pick, the Escort a pilgrim's hat.
Built like the relics (tools/art/items3d/README.md): x right, z away, y up, resting on y = 0, stout, for they are seen about 130 px wide. menus_mock.commissions lays them down."""
import numpy as np
from geo import *
import geo, kit, table_kit as tk
from kit import split, tube, mix
from talent_things import turn, dense, aim, laid_rope, rivet, band
A = np.array; TAU = 2 * np.pi


def flat(m, a=0., tip=0.): return m.rot('x', 90 - tip).rot('y', a)


@kit.model('com_hunt', size=1.0)
def spear(b):
    """a boar spear: a broad leaf of steel, the bar below it that keeps the beast off the hand, a stump of ash broken short, red cord"""
    leaf = [(0, .0), (.040, .014), (.060, .052), (.054, .098), (.028, .152), (0, .195)]; P = A(leaf + [(-x, y) for x, y in leaf[::-1][1:-1]], float); bl = plate(P, .020, .009); y = bl.V[:, 1]; x = bl.V[:, 0]; bl.V[:, 2] -= .012 * np.clip(1 - np.abs(x) / .020, 0, 1) * (bl.V[:, 2] < .010); bl.T = bl.V.copy()
    f = lambda m: turn_(m)
    def turn_(m): return m.move(0, -.03, 0).rot('z', -84).rot('x', 62).rot('y', -17).move(.0, .055, .0)
    ed = split(bl, lambda v: .66 - (np.abs(v[:, 0]) / np.interp(v[:, 1], [0, .014, .052, .098, .152, .195], [.004, .040, .060, .054, .028, .002])))
    for q, c in zip(ed, (('#b9c1ce', '#737a8a'), ('#7f8694', '#5a3824'))):
        if q is not None: b.steel(f(q), .06 if c[0] == '#7f8694' else 0, c, shine=.45)
    b.steel(f(tube([(0, .180, .004), (0, .10, -.002), (0, .0, .0)], [.0025, .0065, .0110], 10)), .04, ('#b2b8c4', '#7a4a2c'))
    b.iron(f(lathe([(.012, .012), (.0165, -.002), (.0190, -.030), (.0225, -.085), (.0240, -.088), (.0205, -.090)], 22, wear=.001).move(0, 0, .006)), .10, ('#7c828e', '#7a4226'), bright=.5)
    for s in (-1, 1): b.iron(f(tube([(s * .014, -.034, .006), (s * .048, -.030, .006), (s * .066, -.018, .006), (s * .074, .004, .006)], [.0085, .0080, .0070, .0028], 10)), .08, ('#7c828e', '#7a4226'), bright=.6)
    H = np.linspace(-.080, -.225, 14); b.wood(f(tube(np.stack([0 * H, H, 0 * H + .006], 1), .0185, 14)), ('#a8743f', '#5c3c1e'), 2.4, .5); r = rng(4)
    for k in range(9): q = r.uniform(0, TAU); w = r.uniform(.2, 1) * .015; b.wood(f(tube([(np.cos(q) * w, -.215, .006 + np.sin(q) * w), (np.cos(q) * w * 1.1, -.215 - r.uniform(.016, .050), .006 + np.sin(q) * w)], [.0060, .0010], 6)), ('#d0a066', '#8a6238'), 2., .2)
    b.cord(f(add([tube([(np.cos(t) * .0215, -.104 - k * .0062, .006 + np.sin(t) * .0215) for t in np.linspace(0, TAU, 21)[:-1]], .0036, 6, closed=True) for k in range(9)])), ('#c0392b', '#6c1d16'), ink=.6)
    e = f(ball(.001).move(.0, -.150, -.016)).V.mean(0); P = smooth_path([tuple(e), tuple(e + (.015, -.012, -.022)), (e[0] + .04, .006, e[2] - .050), (e[0] + .09, .006, e[2] - .058)], 8); b.cord(tube(P, .0036, 6), ('#c0392b', '#6c1d16'), ink=.6); b.cord(aim(tube([(0, 0, 0), (0, .012, 0), (0, .036, 0)], [.004, .009, .006], 10), P[-1], (1, 0, -.2)), ('#c0392b', '#6c1d16'), ink=.6)


@kit.model('com_road', size=1.0)
def road(b):
    """the road, as long as it is: a roll of vellum let out a little way, its route in red from halt to halt, brass dividers set upon it"""
    W_, L = .150, .150; R1, R2 = .034, .024
    def sf(u, v):
        """u across the road's length, v from us away"""
        x = (u - .5) * 2 * L; return x, .010 + .010 * np.clip(np.abs(x) / L, 0, 1) ** 4 + .002 * np.sin(x * 40 + v * 4), (v - .5) * W_ * 1.25
    b.add(thick(grid(sf, 40, 12), .0016), 'sheet', '#e2d3a8', '#a8946a', (0, 0, 0, .35), shine=.05); S_ = lambda x, z, k=.0022: (x, float(sf(np.asarray(x / (2 * L) + .5), np.asarray(z / (W_ * 1.25) + .5))[1]) + k, z)
    for s, R in ((-1, R1), (1, R2)):
        t = np.linspace(0, TAU * 2.6, 90); prof = [(R - .0050 * q / TAU) for q in t]; c = s * (L + R * .55)
        m = grid(lambda u, v, s=s, R=R, c=c: (c - s * np.sin(u * TAU * 2.6) * (R - .0050 * u * 2.6) * -1 * -1, R + .004 - np.cos(u * TAU * 2.6) * (R - .0050 * u * 2.6), (v - .5) * W_ * 1.27), 90, 6); b.add(thick(m, .0012), 'sheet', '#d8c79a', '#94805a', (0, 0, 0, .45), shine=.05)
        b.wood(tube([(c, R + .004, -W_ * .80), (c, R + .004, W_ * .80)], .0095, 12), ('#6e4226', '#3c2212'), 2., .3); b.wood(add([ball(.0145, .0145, .012, 14).move(c, R + .004, z * W_ * .83) for z in (-1, 1)]), ('#6e4226', '#3c2212'), 2., .3)
    P = [(-.125, -.030), (-.085, .020), (-.040, -.010), (.000, .045), (.050, .018), (.082, -.036), (.125, -.012)]; Q = smooth_path([(x, 0, z) for x, z in P], 9)
    for i in range(0, len(Q) - 1, 2): b.paint(tube([S_(Q[i][0], Q[i][2]), S_(Q[i + 1][0], Q[i + 1][2])], .0030, 6), '#a82a1e', ink=0)
    for x, z in P[1:-1]: b.paint(tube([S_(x + np.cos(t) * .0085, z + np.sin(t) * .0085) for t in np.linspace(0, TAU, 15)[:-1]], .0022, 5, closed=True), '#2c1c12', ink=0)
    for x, z, h in ((-.060, .055, .022), (-.042, .062, .016), (.060, .064, .020), (-.105, -.062, .016), (.030, -.056, .018)): b.paint(tube([S_(x - h * .6, z - h * .3), S_(x, z + h * .6), S_(x + h * .6, z - h * .3)], .0018, 5), '#4a3424', ink=0)      # hills
    a0, a1, top = A(S_(-.040, -.010, .001)), A(S_(.050, .018, .001)), A((.012, .150, -.004))          # dividers, their points on two of its halts
    for a in (a0, a1): d = top - a; b.brass(tube([a + d * .22, a + d * .55, top], [.0052, .0070, .0080], 10), .02); b.steel(tube([a, a + d * .24], [.0012, .0044], 8), 0)
    b.brass(ball(.0155, .0155, .0120, 16).move(*top), .02); b.brass(tube([top, top + (0, .026, 0)], [.0065, .0048], 10), .02); b.brass(ball(.0085, .0085, .0085, 12).move(*(top + (0, .030, 0))), .02)


@kit.model('com_purge', size=1.08)
def brand(b):
    """a brand: ash wood, rags bound on in iron and drowned in pitch, put out a moment ago and still red underneath"""
    f = lambda m: m.rot('z', -84).rot('y', 24).move(.0, .053, 0); r = rng(8)
    H = np.linspace(-.200, .06, 20); b.wood(f(tube(np.stack([.004 * np.sin(H * 30), H, 0 * H], 1), np.interp(H, [-.2, -.17, .06], [.0165, .0150, .0190]), 12)), ('#8e5f36', '#4c301a'), 2.4, .5)
    def head(p): y = p[..., 1]; q = np.hypot(p[..., 0], p[..., 2]); a = np.arctan2(p[..., 2], p[..., 0]); R = np.interp(y, [.02, .045, .10, .150, .185], [.022, .040, .050, .044, .012]); return (q - R - .0045 * np.sin(y * 210 + a * 2.0) * (y < .165)) * .7 + .003 * noise(p * 60, 3)
    m = sdf(head, (-.07, .015, -.07), (.07, .20, .07), .0045); hot = split(m, lambda v: noise(v * A((52, 36, 52)), 9) + 1.5 * (v[:, 1] - .165) * 9 + .16)
    if hot[0] is not None: b.cloth(f(hot[0]), ('#54433a', '#2a201c'), 300, .1, shine=.35)
    if hot[1] is not None: b.glow(f(hot[1]), '#d8420e', .95, ink=.7)
    for y, R in ((.052, .0455), (.100, .0545), (.146, .0490)): b.iron(f(tube([(np.cos(t) * R, y + .003 * np.sin(t * 2), np.sin(t) * R) for t in np.linspace(0, TAU, 33)[:-1]], .0052, 8, closed=True)), .1, ('#6c717c', '#7a4226'), bright=.5)
    for k in range(4): t = k * TAU / 4 + .5; b.iron(f(tube([(np.cos(t) * R_, y_, np.sin(t) * R_) for y_, R_ in ((.015, .024), (.052, .047), (.100, .056), (.146, .050), (.176, .034))], .0045, 7)), .1, ('#6c717c', '#7a4226'), bright=.5)
    b.cord(f(add([tube([(np.cos(t) * .0205, -.040 - k * .0075, np.sin(t) * .0205) for t in np.linspace(0, TAU, 19)[:-1]], .0042, 6, closed=True) for k in range(6)])), ('#a08a58', '#66552f'), ink=.6)
    c = f(ball(.001).move(0, .120, 0)).V.mean(0); [b.flame((c[0] + dx_, .100, c[2] + dz_), h_, seed=k_, wick=False) for k_, (dx_, dz_, h_) in enumerate(((.034, .004, .088), (-.004, .012, .070), (.064, .0, .050)))]      # it burns
    for k in range(9): x, z = c[0] + r.uniform(-.06, .06), c[2] - .062 - r.uniform(0, .030); s = r.uniform(.004, .009); b.dark(ball(s, s * .7, s, 8).move(x, s * .5, z), ('#2c2624', '#161210')) if k % 3 else b.glow(ball(s * .8, s * .5, s * .8, 8).move(x, s * .4, z), '#f0641c', 1.2)


@kit.model('com_delve', size=1.0)
def pick(b):
    """a miner's pick, worn short: a long curved head with a point and a chisel, wedged on a hickory haft gone dark with hands"""
    f = lambda m: m.rot('y', -30).rot('x', 0).move(.012, .020, .030)
    t = np.linspace(-1, 1, 41); X = t * .165; Z = .040 - .062 * t ** 2; w = np.interp(np.abs(t), [0, .14, .22, .75, 1], [.0250, .0250, .0185, .0110, .0030]); hh = np.interp(np.abs(t), [0, .16, .75, 1], [.021, .017, .012, .004]); w = np.where(t > .75, np.interp(t, [.75, 1], [.0110, .0190]), w)
    G = grid(lambda u, v: (np.interp(u, np.linspace(0, 1, 41), X), .004 + np.interp(u, np.linspace(0, 1, 41), hh) * (1 + np.sin(v * TAU + .785) * 1.18).clip(.0, 2.0), np.interp(u, np.linspace(0, 1, 41), Z) + np.interp(u, np.linspace(0, 1, 41), w) * (np.cos(v * TAU + .785) * 1.18).clip(-1, 1)), 60, 24, wrapu=False)
    ed = split(G, lambda v: np.abs(v[:, 0]) - .112)
    for q, c, ru in zip(ed, (('#d2d8e2', '#8a90a0'), ('#7a808c', '#7a4226')), (0, .16)):
        if q is not None: b.steel(f(q), ru, c, shine=1.3) if ru == 0 else b.iron(f(q), ru, c, bright=.5)
    H = np.linspace(.075, -.215, 24); b.wood(f(tube(np.stack([.006 * np.sin(H * 14), 0 * H + .021, H], 1), np.interp(H, [-.215, -.200, -.15, .0, .075], [.0150, .0205, .0165, .0175, .0190]), 14)), ('#9c6636', '#50321a'), 2.4, .5)
    b.iron(f(box(-.026, .026, .000, .046, .014, .064, .006)), .10, ('#868c98', '#7a4226'), bright=.5); b.wood(f(box(-.004, .004, .018, .028, .066, .084, .002)), ('#d0a066', '#8a6238'), 2., .2)
    b.leather(f(add([tube([(np.cos(q) * .0205, .021 + np.sin(q) * .0205, -.120 - k * .0085) for q in np.linspace(0, TAU, 19)[:-1]], .0046, 6, closed=True) for k in range(7)])), ('#7a4a2a', '#40240f')); r = rng(12)
    for k in range(6): s = r.uniform(.007, .014); b.stone(roughen(ball(s, s * .8, s, 7), s * .3, 60, k, 1).move(r.uniform(-.13, -.02), s * .6, r.uniform(-.13, -.06)), ('#8a7a4c' if k % 2 else '#6e6c6c', '#4c4634'))


@kit.model('com_escort', size=1.0)
def hat(b):
    """a pilgrim's hat: broad grey felt that has been rained on, turned up in front, the shell on it, its cord run out beside it"""
    f = lambda m: m.rot('x', -13).rot('y', -8).move(0, .012, .010); R0, R1 = .064, .162
    def sf(u, v):
        a = v * TAU; r = np.interp(u, [0, .20, .40, .50, .56, 1], [.0, .036, .056, .062, .068, 1.0]); r = np.where(u > .56, .068 + (R1 - .068) * (u - .56) / .44, r); y = np.interp(u, [0, .10, .22, .34, .50, .56, .62, 1], [.076, .078, .072, .052, .012, .006, .004, .010]); k = np.clip((u - .56) / .44, 0, 1); front = np.clip(-np.sin(a), 0, 1) ** 3
        y = y + k ** 1.6 * (.010 * np.sin(a * 3 + 1.2) + .066 * front); r2 = r * (1 - .26 * k ** 2 * front); dent = .016 * np.exp(-((r * np.cos(a)) / .012) ** 2) * (u < .34) * np.clip(1 - u / .36, 0, 1); return r2 * np.cos(a) * 1.06, y - dent, r2 * np.sin(a) * .92
    m = grid(sf, 60, 96, T=lambda u, v: (u * .3, v * .3, 0 * u)); n = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); m.F = m.F[:, ::-1] if n[:, 1].sum() < 0 else m.F; b.cloth(f(thick(roughen(m, .0016, 26, 5, 2), .0055)), ('#8a7f6a', '#544a3c'), 500, .3)
    rim = [tuple(float(q) for q in sf(np.asarray(1.), np.asarray(t))) for t in np.linspace(0, 1, 90)[:-1]]; b.cloth(f(tube(rim, .0050, 7, closed=True)), ('#6c6250', '#40382c'), 500, .1)
    bn = [tuple(A([float(q) for q in sf(np.asarray(.505), np.asarray(t))]) * (1.05, 1, 1.05) + (0, .006, 0)) for t in np.linspace(0, 1, 60)[:-1]]; b.leather(f(tube(bn, .0085, 8, closed=True)), ('#7a2f22', '#421610'))
    # the shell, on the turned-up brim
    c = A([float(q) for q in sf(np.asarray(.86), np.asarray(.75))]); t = np.linspace(np.radians(18), np.radians(162), 40); ri = lambda q: .030 * (1 + .045 * np.abs(np.sin(q * 9))); O = [(np.cos(q) * ri(q), np.sin(q) * ri(q)) for q in t] + [(-.010, -.004), (-.013, -.012), (.013, -.012), (.010, -.004)]
    sh = plate(A(O), .008, .003); sh.V[:, 2] -= .008 * np.clip(1 - np.hypot(sh.V[:, 0], sh.V[:, 1] - .012) / .030, 0, 1); at = lambda m: f(m.scale(1.25, 1.25, 1.25).rot('x', 34).move(c[0], c[1] - .006, c[2] - .012)); b.bone(at(sh), ('#efe4c6', '#a8946c'))
    for k in range(7): q = np.radians(30 + 20 * k); b.paint(at(tube([(np.cos(q) * .006, np.sin(q) * .006 - .002, -.0080), (np.cos(q) * .018, np.sin(q) * .018, -.0066), (np.cos(q) * .028, np.sin(q) * .028, -.0012)], .0011, 5)), '#7a5c3c', ink=0)
    P = smooth_path([(.150, .016, -.020), (.185, .006, -.060), (.150, .006, -.110), (.080, .006, -.125), (.030, .006, -.150)], 10); b.cord(tube(P, .0040, 7), ('#b39a66', '#6f5a38')); b.cord(aim(tube([(0, 0, 0), (0, .010, 0), (0, .034, 0)], [.004, .0095, .0065], 10), P[-1], (-1, 0, -.4)), ('#b0382a', '#6c1d16'))
