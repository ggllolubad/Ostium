"""What Godric lays out for a descent, one by one (the Cellarium's table): loaves, candles, tinctures, pry-bars with their keys. No two alike."""
from supplies import *
import geo

WAYS = dict(food=9, light=7, medicine=6, tools=5)       # how many there are of each; the game (table_cellarium.gd WAYS) picks so that no two alike lie side by side
# half length, height, half width; the scores as lines (x, z, x, z) in shares of those; how far bent; where it is broken or cut (share of its length), cut clean
RYE = [(.112, .038, .040, [(-.66, -.30, .62, .34)], .10, None, 0),                                               # long, one score from end to end
       (.068, .046, .064, [(-.62, .04, .62, -.04), (.03, -.64, -.05, .64)], .02, None, 0),                        # round, cut crosswise
       (.098, .043, .050, [(-.72, -.50, -.42, .56), (-.24, -.58, .06, .60)], .03, .42, 0),                        # its end torn off
       (.082, .047, .056, [(-.46, .60, -.10, -.62), (.10, .62, .46, -.58)], .03, None, 0),                        # stubby, two scores the other way
       (.076, .044, .054, [(-.52, -.52, -.24, .56)], .02, .16, 1),                                                # a heel, cut with a knife
       (.108, .036, .043, [(-.70, .44, -.46, -.50), (-.30, .54, -.05, -.56), (.10, .56, .35, -.54), (.50, .46, .72, -.38)], .02, None, 0),
       (.070, .043, .066, [(-.40, -.58, -.44, .54), (.02, -.70, .0, .70), (.44, -.54, .42, .58)], .02, None, 0),   # round, three scores
       (.094, .045, .047, [(-.60, .16, .60, -.10)], -.22, None, 0),                                               # one bold ear, sprung wide
       (.072, .044, .062, [(-.70, -.10, .30, .14), (-.34, -.62, -.40, .62)], .02, .10, 0)]                        # half a round one
def one_loaf(b, i, at=(0, 0, 0), an=0):
    """a rye loaf of the abbey: a hard brown crust, floured where it lay in the basket, its scores sprung open and rough, darker in the cleft than at the lip"""
    L, H, W, cuts, bend, brk, clean = RYE[i % len(RYE)]; seed = 11 + i * 7; g = lambda q: q.rot('y', an).move(*at); brk = None if brk is None else brk * L
    def slash(p):
        d = np.full(p.shape[:-1], 9.)
        for x0, z0, x1, z1 in cuts:
            u, v = A((x0 * L, z0 * W)), A((x1 * L, z1 * W)); e = v - u; n = np.linalg.norm(e); e = e / n; q = np.stack([p[..., 0] - u[0], p[..., 2] - u[1]], -1); t = q @ e; o = q[..., 0] * -e[1] + q[..., 1] * e[0] - bend * n * .5 * np.sin(np.clip(t / n, 0, 1) * np.pi) - .0022 * noise(p * 60, seed); d = np.minimum(d, np.hypot(o, np.maximum(np.maximum(-t, t - n), 0) * 1.5))
        return d
    wide = .0088 if len(cuts) == 1 else .0062
    tear = lambda p: p[..., 0] - (9 if brk is None else brk) - ((.10 * p[..., 2]) if clean else (.25 * p[..., 2] + .010 * noise(p * 26, seed) + .005 * noise(p * 70, seed + 1)))
    def f(p):
        q = p.copy(); q[..., 0] = q[..., 0] * (1 + .12 * q[..., 2] / W); d = s_ell(q, (0, H * .78, 0), (L, H, W)) + .0030 * noise(p * 22, seed) + .0009 * noise(p * 90, seed); s_ = slash(p); up = np.clip((p[..., 1] - H * .75) / (H * .5), 0, 1)
        d = d + up * (.0100 * np.exp(-(s_ / wide) ** 2) - .0040 * np.exp(-((s_ - wide * 1.6) / .0040) ** 2)); d = smax(d, -p[..., 1] + .0006, .010)
        if brk is not None: d = np.maximum(d, tear(p) + (.35 if clean else 1.) * (np.clip(noise(p * 130, 5) - .10, 0, 1) * .010 + np.clip(noise(p * 62, 6) - .25, 0, 1) * .014))
        return d
    m = sdf(f, (-L * 1.12, -.003, -W * 1.18), (L * 1.12, H * 2.1, W * 1.18), .0026); m.T = m.V * 2.2 + seed; crumb = None
    if brk is not None: m, crumb = part(m, lambda v: tear(v) + .0044 - .0008 * noise(v * 90, 3))
    skin, sc = part(m, lambda v: np.where(v[:, 1] > H * 1.0, wide * .98 + .0016 * noise(v * 80, 4) - slash(v), -1.)); lip, cleft = part(sc, lambda v: wide * .50 + .0016 * noise(v * 90, 6) - slash(v)) if sc is not None else (None, None)
    skin, fl = part(skin, lambda v: np.where(v[:, 1] > H * .9, noise(v * 30, seed + 7) + .6 * noise(v * 110, 8) + (v[:, 1] - H * 1.45) * 10 - .46 - .9 * np.exp(-((slash(v) - .006) / .006) ** 2), -1.)); crown, side = part(skin, lambda v: H * .86 + .011 * noise(v * 30, 9) - v[:, 1])
    dark = (.94, 1.06, 1.0, .90, 1.04, .98, .92, 1.05, 1.0)[i % 9]; T_ = lambda c: tone(c, 1.0, dark)
    for q, c1, c2, p, k in ((crown, '#8a5a34', '#5a3820', (.35, .6), {}), (side, '#a87c4c', '#74502e', (.3, .4), dict(ink=.8)), (lip, '#b98e58', '#8c6638', (.3, .4), dict(ink=.5)), (cleft, '#8a6238', '#5e4024', (.3, .5), dict(ink=.25)), (fl, '#c2ac86', '#94794e', (.2, .2), dict(ink=.10)), (crumb, '#d9c596', '#ae9260', (.22, .2), dict(ink=.9))):
        if q is not None: b.add(g(q), 'food', T_(c1), T_(c2), p, shine=.04, **k)


def one_taper(b, i):
    """0 straight, 1 bent as it was hung warm, 2 burnt halfway once before, its wick black, 3 a little crooked. Thin, pale; their wicks look either way"""
    n0 = len(b.parts); L = (.200, .196, .118, .204, .188, .150, .208)[i]; taper(b, (0, 0, 0), 0, L, (.0082, .0082, .0082, .0082, .0092, .0088, .0076)[i], i + 1, 40 * i, .018 if i not in (2, 5) else 0, ('#ddd0a6', '#e4d9b4', '#d8c99c', '#e0d4ac', '#dacd9f', '#e2d6ae', '#d9cba0')[i])
    if i in (2, 5): x = L / 2; b.wax(ball(.0052, .0062, .0078, 10, .0012, 3).move(x - .002, .0086, 0), '#cbb888', 9, 0); b.paint(tube([(x, .0088, 0), (x + .007, .0096, .001), (x + .012, .0080, .004)], [.0016, .0018, .0011], 5), '#15100c')
    k = (.004, .030, .006, -.016, -.034, .012, .020)[i]
    for p in b.parts[n0:]: x = p[0].V[:, 0] / L; p[0].V[:, 2] += k * (.25 - x ** 2) * 1.0
    sit(b)


def pry(b, at=(0, 0, 0), an=0, seed=1, k=1.0, keys=True, ring=(-.010, -.052, 0)):
    """a wrecking bar, one end drawn to a chisel, the other bent up and split; the abbey's skeleton keys on their ring. ring: where that lies (x, z) and how far it is turned"""
    q = rng(seed); g = lambda m: m.scale(k).rot('y', an).move(*at); c = ('#4c505b', '#6c3c26'); oc = [(np.cos(a), np.sin(a)) for a in np.radians(np.arange(22.5, 382, 45))]
    P = smooth_path([(-.150, .0105, 0), (-.06, .0105, .002), (.06, .0105, -.002), (.115, .0110, 0), (.142, .018, .003), (.154, .034, .006)], 6); m = sweep(P, oc, .0098, up=(0, 1, 0)); m.T = m.V * (.3, 1, 1); b.iron(g(m), .10 + .10 * q.random(), c, .35, ham=1.2)
    b.add(g(sweep([(-.148, .0105, 0), (-.170, .0080, 0), (-.192, .0036, 0)], oc, [(.0098, .0096), (.0126, .0064), (.0150, .0024)], up=(0, 1, 0))), 'plain', '#4d5568', '#2f3543', (0, 0, .2), shine=0, ink=.45); b.steel(g(box(-.1945, -.1905, .0014, .0054, -.0148, .0148, .0008)), 0)
    for s_ in (-1, 1): b.iron(g(sweep(smooth_path([(.152, .032, .006 + s_ * .003), (.160, .046, .006 + s_ * .010), (.176, .058, .006 + s_ * .013)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(w, w * .8) for w in np.linspace(.0068, .0022, 11)], up=(1, 0, 0))), .1, c, .4)
    if not keys: return
    o = A((ring[0], 0, ring[1])); a = np.linspace(0, TAU, 29)[:-1]; h = lambda m: g(m.rot('y', ring[2]).move(*o)); b.brass(h(tube(np.stack([np.cos(a) * .029, .0040 + .010 * np.clip(np.sin(a), 0, 1), np.sin(a) * .029], 1), .0030, 7, closed=True)), .1, ('#c29a4c', '#6e5426'))
    for j, an_ in enumerate((-24, -62, -98, -140)[:3 + seed % 2]):
        L = .054 + .010 * q.random(); w = [tube(np.stack([np.cos(a) * .0098, 0 * a, np.sin(a) * .0108], 1), .0025, 6, closed=True), tube([(.010, 0, 0), (.010 + L, 0, 0)], .0031, 8), tube([(.016, 0, 0), (.019, 0, 0)], .0048, 8), rbox(.0045, .0030, .015, .0006).move(.004 + L, 0, .0085), rbox(.0040, .0030, .011 + .004 * (j % 2), .0006).move(-.006 + L, 0, .0075), rbox(.0035, .0032, .006, .0006).move(-.001 + L, 0, .0145)]
        b.iron(h(add(w).rot('y', -an_).move(np.cos(np.radians(an_)) * .030, .0036 + .0030 * (j % 3), np.sin(np.radians(an_)) * .030)), .10, ('#b0a488', '#6e5a40') if j % 2 else ('#a2a7b4', '#6a5648'), .5)


LIQ = (('#8e1f1c', None), ('#a8661a', '#5a1a18'), ('#3d6a34', None), ('#8e1f1c', '#2c2a34'))
BAR = [(4, True, (-.010, -.052, 0)), (-8, True, (.128, -.030, -70)), (9, True, (-.105, -.046, 40)), (-3, False, None), (6, True, (.052, -.052, -30))]      # how each bar lies, and its keys: beside it, slipped over its claw, by its foot; one has none
for i in range(WAYS['food']): model('one_food_%d' % i, turn=(8, -14, -6, 24, 160, -20, 30, -12, 200)[i])(lambda b, i=i: one_loaf(b, i))
for i in range(WAYS['light']): model('one_light_%d' % i, turn=(3, 176, -5, 183, -8, 188, 6)[i], size=(1, .97, .66, .99, .94, .78, 1.02)[i])(lambda b, i=i: one_taper(b, i))
for i in range(WAYS['medicine']):
    model('one_medicine_%d' % i, turn=(12, -8, 164, -16, 24, 186)[i])(lambda b, i=i: (bottle(b, (0, 0, 0), .122, .0285, LIQ[i % 4][0], .68, lie=0, own=.2, wax=LIQ[(i + i // 4) % 4][1], seed=i + 2, tag=False), b.cord(add([tube(smooth_path([(-.034, .040, .010), (-.030, .044, -.012), (-.034, .012, -.036), (-.012, .003, -.050)], 5), .0015, 5)])), b.add(thick(grid(lambda u, v: (-.016 + u * .044, .0022 + .003 * np.sin(u * 3), -.062 + v * .024), 9, 5), .0011), 'sheet', '#cdbd92', '#9a865c', (0, 0, 0, .4), shine=.06), sit(b)))
for i in range(WAYS['tools']): model('one_tools_%d' % i, turn=BAR[i][0])(lambda b, i=i: pry(b, seed=i + 3, keys=BAR[i][1], ring=BAR[i][2] or (0, 0, 0)))
