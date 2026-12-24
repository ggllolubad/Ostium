"""The relics (rl_*), by family, each from its icon and its words (data/run.json). See README.md."""
from kit import *
from supplies import part, sit, wh

TAU = 2 * np.pi
BRZ, GLD, STL = ('#94763a', '#4f7566'), ('#b98d3c', '#6a4c22'), ('#a4aab6', '#7a4a2c')


# ---- shared makers
def arc(c, r, a0, a1, y, n=24, sq=1.0):
    a = np.radians(np.linspace(a0, a1, n)); return np.stack([c[0] + np.cos(a) * r, 0 * a + y, c[1] + np.sin(a) * r * sq], 1)
def curl(P, r0, r1=None, n=9, k=6):
    P = smooth_path(P, k); return tube(P, np.linspace(r0, r0 if r1 is None else r1, len(P)), n)
def pebble(c, r, seed=1, lump=.004, f=9, n=22):
    m = ball(*r, n, lump, seed); m.crease = .7; return m.move(*c)
def pot(prof, wear=.0008, seed=1, n=40): return lathe(prof, n, wear=wear, seed=seed)
def shell_of(prof, th=.004):
    """a hollow vessel from the outside of it: comes back inside, th thinner"""
    i = [(max(r - th, .0001), y + (th if k == 0 else 0)) for k, (r, y) in enumerate(prof)]; return prof + i[::-1]
def frayed(at, d, c=None, n=6, L=.020, r=.0028, seed=1):
    q = rng(seed); o = []
    for k in range(n):
        e = A((d[0], d[1])) + q.normal(size=2) * .45; e /= np.linalg.norm(e); x, y, z = at; o.append(tube([(x, y, z), (x + e[0] * L * .5, y * .8, z + e[1] * L * .5), (x + e[0] * L, r, z + e[1] * L)], [r, r * .75, r * .3], 5))
    return add(o)
def flat(m, y=0.0): return m.place((0, y, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0))
def candle(b, at, r, h, c='#cbb988', lit=.5, seed=1, fl=.07, drips=5):
    x, y, z = at; m = lathe([(r * 1.04, 0), (r, h * .15), (r * .97, h * .9), (r * .90, h), (r * .72, h * .95), (.0001, h * .92)], 28, wear=.0012, seed=seed); a = np.arctan2(m.V[:, 2], m.V[:, 0]); m.V[:, 1] += np.clip((m.V[:, 1] - h * .8) / (h * .2), 0, 1) * r * .16 * np.sin(a * 3 + seed); m.T[:, 0] = m.V[:, 1] + y
    b.wax(m.move(x, y, z), c, y + h, lit); q = rng(seed); L = []
    for k in range(drips):
        a = -1.6 + (k - drips / 2) * .9 + q.normal() * .2; l = h * (.25 + .45 * q.random()); c_, s_ = np.cos(a), np.sin(a); L.append(tube([(x + c_ * r * .9, y + h * .97, z + s_ * r * .9), (x + c_ * r * 1.03, y + h - l * .5, z + s_ * r * 1.03), (x + c_ * r * 1.03, y + h - l, z + s_ * r * 1.03)], [r * .13, r * .12, r * .17], 8))
    if L: b.wax(add(L), c, y + h, lit * .7, ink=.55)
    b.paint(tube([(x, y + h * .92, z), (x + .001, y + h + .010, z), (x + .003, y + h + .018, z)], .0022, 6), '#1c1410')
    if fl: burn(b, (x + .003, y + h + .010, z), fl * 1.35, .95)
def burn(b, p, h, w=1.0): b.flame(p, h, w, seed=int(abs(p[0]) * 1e4 + h * 1e4))
def still(b, c, r, col, own=None, seed=1, light='#c4d8dc'):
    """still water in a vessel, its own dark colour whatever the lamps do: darker toward its rim, a few broken rings from the last drop, the room's light lying on it in pieces"""
    m = grid(lambda u, v: (c[0] + np.cos(u * TAU) * r * v, 0 * u + c[1], c[2] + np.sin(u * TAU) * r * v), 56, 30, wrapu=True); m.T = m.V.copy(); rest = m
    for k, (q_, t) in enumerate(((.46, .16), (.72, .04), (.90, -.0))): p_, rest = split(rest, lambda v, q_=q_: np.hypot(v[:, 0] - c[0] - r * .06, v[:, 2] - c[2] - r * .10) - r * q_ - r * .05 * noise(v * 4 / r, seed + 1)); b.glow(p_, mix(col, light, t), .42, ink=0) if p_ is not None else None
    if rest is not None: b.glow(rest, mix(col, '#05070a', .45), .42, ink=0)
    q = rng(seed); L = []
    for rr in (.26, .44, .64):
        for _ in range(3): t0 = q.random() * TAU; t = np.linspace(t0, t0 + q.uniform(.5, 1.3), 12); L.append(tube(np.stack([c[0] + np.cos(t) * r * rr, 0 * t + c[1] + .0006, c[2] + np.sin(t) * r * rr], 1), np.sin(np.linspace(.1, 3.04, 12)) * r * .012, 5))
    b.glow(add(L), mix(col, light, .5), .36, ink=0); L = []
    for t0, t1, rr, w in ((40, 88, .85, .030), (96, 112, .83, .018), (62, 80, .70, .014)): t = np.radians(np.linspace(t0, t1, 12)); L.append(tube(np.stack([c[0] + np.cos(t) * r * rr, 0 * t + c[1] + .0007, c[2] + np.sin(t) * r * rr], 1), np.sin(np.linspace(.1, 3.04, 12)) * r * w, 5))
    b.glow(add(L), light, .55, ink=0)
def melt(b, c, r, col='#d9c690', seed=1, hot=.62):
    """the top of a burning candle, which is never a flat disc: a clear bright pool round the wick, the ridge it has eaten into, a crease, flecks of soot"""
    q = rng(seed); f = lambda x, z: np.hypot(x - c[0] - r * .04, z - c[2]) / r + .10 * np.sin(np.arctan2(z - c[2], x - c[0]) * 3 + seed) + .05 * np.sin(np.arctan2(z - c[2], x - c[0]) * 5 + seed * 2); g = grid(lambda u, v: (c[0] + np.cos(u * TAU) * r * .92 * v, 0 * u + c[1] + .0006 + .0004 * v, c[2] + np.sin(u * TAU) * r * .92 * v), 60, 24, wrapu=True); p_, rest = split(g, lambda v: f(v[:, 0], v[:, 2]) - .52); b.glow(p_, '#f2c468', hot, ink=.25); rg, _ = split(rest, lambda v: f(v[:, 0], v[:, 2]) - .66); b.wax(rg.move(0, .0010, 0), mix(col, '#fff2cc', .4), 9, 0, ink=0) if rg is not None else None
    b.paint(add([curl([(c[0] + np.cos(a0) * r * k, c[1] + .0014, c[2] + np.sin(a0) * r * k), (c[0] + np.cos(a0 + d) * r * (k + .04), c[1] + .0014, c[2] + np.sin(a0 + d) * r * (k + .04)), (c[0] + np.cos(a0 + 2 * d) * r * k, c[1] + .0014, c[2] + np.sin(a0 + 2 * d) * r * k)], .0009, .0003, 5) for a0, d, k in ((2.4, .42, .80), (-.9, .5, .78), (.6, .3, .84))]), mix(col, '#5a4020', .55), ink=0); b.paint(add([ball(r * .022 * q.uniform(.6, 1.4), .0006, r * .020, 7).move(c[0] + np.cos(a) * r * k, c[1] + .0012, c[2] + np.sin(a) * r * k) for a, k in zip(q.uniform(0, TAU, 7), q.uniform(.25, .75, 7))]), '#3a2614', ink=0)
def sub(m, n=1):
    """each triangle cut in four, n times: finer, the same shape"""
    for _ in range(n):
        V, F, T = m.V, m.F, m.T; e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); k = np.sort(e, 1); u, i = np.unique(k[:, 0] * len(V) + k[:, 1], return_inverse=True); a, b = u // len(V), u % len(V); q = i.reshape(3, -1).T + len(V); m = Mesh(np.concatenate([V, (V[a] + V[b]) / 2]), np.concatenate([np.stack([F[:, 0], q[:, 0], q[:, 2]], 1), np.stack([q[:, 0], F[:, 1], q[:, 1]], 1), np.stack([q[:, 2], q[:, 1], F[:, 2]], 1), q]), np.concatenate([T, (T[a] + T[b]) / 2]), crease=m.crease).one()
    return m
def heap(b, at, r, h, c, seed=1, kind='sheet', p=None): b.grains([(at[0] - r[0] * .45, 0, at[1]), (at[0], 0, at[1] + r[1] * .1), (at[0] + r[0] * .45, 0, at[1] - r[1] * .05)], (r[1] * .8, r[1] * 1.15, r[1] * .8), h, c, 46, .0015, seed, kind)
def surf_y(f, x, z, y0=.09):
    """how high a solid f(p) < 0 reaches at x, z"""
    y = np.linspace(y0, 0, 400); d = f(np.stack([0 * y + x, y, 0 * y + z], -1)); return float(y[np.argmax(d < 0)])
def nail(b, L, r, head=2.2, rust=.4, bend=None, at=(0, 0, 0), an=0, c=('#686a74', '#7a3f26'), pyramid=True):
    """a forged square nail along x, head at -x"""
    t = np.linspace(0, 1, 14); w = r * (1 - .80 * t ** 1.6); P = np.stack([t * L, 0 * t + r * 1.0, 0 * t], 1)
    if bend: P[:, 2] += bend * np.clip((t - .55) / .45, 0, 1) ** 2
    m = sweep(P, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([w, w], 1), up=(0, 1, 0)); roughen(m, r * .10, 70, 3); h = r * head
    k = Mesh([(-.004, r - h, -h), (-.004, r + h, -h), (-.004, r + h, h), (-.004, r - h, h), (.006, r - h * .8, -h * .8), (.006, r + h * .8, -h * .8), (.006, r + h * .8, h * .8), (.006, r - h * .8, h * .8), (-.004 - (h * .8 if pyramid else .003), r, 0)], [(8, 0, 1), (8, 1, 2), (8, 2, 3), (8, 3, 0), (0, 4, 5), (0, 5, 1), (1, 5, 6), (1, 6, 2), (2, 6, 7), (2, 7, 3), (3, 7, 4), (3, 4, 0), (4, 6, 5), (4, 7, 6)], crease=.98)
    m = add([m, k]).rot('z', 0); lo = min(0, m.V[:, 1].min()); m.move(0, -lo, 0).rot('y', an).move(*at); b.iron(m, rust, c, .45)


# ================================================================== lights
@model('rl_candle_stub', stands=True, lean=24)
def _(b):
    t = [(.048, 0), (.052, .003), (.050, .040), (.052, .076), (.054, .078), (.052, .080)]; ti = ('#a2a7b4', '#7a5038'); b.iron(pot(shell_of(t, .004), .001, 2, 56), .10, ti, .5); b.wax(grid(lambda u, v: (np.cos(u * TAU) * .0485 * v, .0700 + .0055 * v ** 5 + .0012 * np.sin(u * TAU * 2 + 1) * v, np.sin(u * TAU) * .0485 * v), 60, 16, wrapu=True), '#d8c792', .074, .25, ink=.5); melt(b, (0, .0705, 0), .046, '#d8c792', 3)
    b.wax(add([tube(smooth_path([(np.cos(a) * .046, .0770, np.sin(a) * .046), (np.cos(a) * .0540, .0815, np.sin(a) * .0540), (np.cos(a) * .0558, .070, np.sin(a) * .0558), (np.cos(a + .02) * .0542, .078 - l, np.sin(a + .02) * .0542)], 4), np.concatenate([np.linspace(.0070, .0052, 9), np.linspace(.0052, .0076, 4)]), 10) for a, l in ((-1.95, .046), (-1.72, .026), (-1.12, .058))]), '#d8c792', .08, .15, ink=.6); P = arc((.052, 0), .030, -95, 95, 0, 22); P = np.stack([P[:, 0], .040 + P[:, 2] * .9, 0 * P[:, 0] - .004], 1); b.iron(sweep(P, [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(.0022, .0085)] * len(P), up=(0, 0, 1)), .05, ti, .5); b.flame((.002, .0705, 0), .066, 1.0, 4)


@model('rl_twin_wick_candle', stands=True, lean=24)
def _(b):
    """a broad stub of grey tallow with two wicks: one pool for both, its rim broken where the wax ran over and down"""
    m = lathe([(.066, 0), (.072, .004), (.069, .034), (.0675, .070), (.063, .076), (.058, .070)], 64, wear=.003, seed=7, cap=False); dip = lambda a: .0035 * np.sin(a * 3 + 1) - .0190 * np.exp(-((a + 1.15) / .20) ** 2) - .008 * np.exp(-((a - 2.2) / .30) ** 2); a = np.arctan2(m.V[:, 2], m.V[:, 0]); k = np.clip((m.V[:, 1] - .050) / .02, 0, 1); m.V[:, 1] += k * dip(a); m.T = np.stack([m.V[:, 1], m.V[:, 0], m.V[:, 2]], 1); c = '#bfb9a4'; b.wax(m, c, .076, .20); yp = .0560
    def fn(u, v): a = u * TAU - np.pi; r = .0600 * v; return (np.cos(a) * r, yp + .0140 * v ** 7 + np.clip((v - .86) / .14, 0, 1) * dip(a), np.sin(a) * r)
    g = grid(fn, 64, 22, wrapu=True); g.T = np.stack([g.V[:, 1], g.V[:, 0], g.V[:, 2]], 1); b.wax(g, '#cdc3a0', yp, .22, ink=.5)
    for x, z, h, s, sd in ((-.024, .006, .062, .95, 2), (.022, -.006, .078, 1.0, 5)): melt(b, (x, yp + .0004, z), .030, '#cdc3a0', sd); b.flame((x, yp + .001, z), h, s, sd)
    b.wax(add([tube(smooth_path([(np.cos(a) * .058, y0 + .004, np.sin(a) * .058), (np.cos(a) * .0690, y0, np.sin(a) * .0690), (np.cos(a) * .0730, y0 * .6 + y1 * .4, np.sin(a) * .0730), (np.cos(a + .03) * .0740, y1, np.sin(a + .03) * .0740)], 4), np.interp(np.linspace(0, 1, 13), [0, .3, .8, 1], [.0060, .0075, .0062, .0088]), 10) for a, y0, y1 in ((-1.15, .057, .010), (-.98, .059, .030), (-1.36, .060, .038), (-2.3, .072, .046))]), '#cdc3a0', .076, .12, ink=.6); b.wax(add([ball(.0125, .0034, .0095, 14).move(np.cos(-1.12) * .078, .0022, np.sin(-1.12) * .078)]), c, ink=.6)


@model('rl_hour_candle', stands=True)
def _(b):
    b.iron(pot(shell_of([(.030, 0), (.044, .004), (.052, .013), (.054, .014)], .003), .001, 3), .25, ('#7a7d86', '#74503a'), .5); candle(b, (0, .005, 0), .025, .116, lit=.55, seed=4, fl=.060, drips=3)
    b.paint(add([ringy((0, y, 0), .0252, .0013, 'y', 24) for y in (.034, .058, .082)]), '#6d5a30')
    for y, an in ((.040, 205), (.066, 250), (.092, 320)): a = np.radians(an); d = A((np.cos(a), 0, np.sin(a))); b.iron(add([tube([d * .018 + (0, y, 0), d * .050 + (0, y + .004, 0)], [.0032, .0036], 6), ball(.0078, .0058, .0078, 10).move(*(d * .051 + (0, y + .004, 0)))]), .2, ('#8d909a', '#74503a'))


@model('rl_black_wick', stands=True, turn=14, lean=24)
def _(b):
    """a squat iron stick on three splayed feet; a thick candle of dark violet wax, and a flame that gives no yellow"""
    c = ('#b4b8c4', '#6d5040'); L = [sweep(smooth_path([(np.cos(a) * .010, .030, np.sin(a) * .010), (np.cos(a) * .040, .024, np.sin(a) * .040), (np.cos(a) * .068, .006, np.sin(a) * .068), (np.cos(a) * .084, .0052, np.sin(a) * .084)], 6), circle(10), np.interp(np.linspace(0, 1, 19), [0, .8, 1], [.0072, .0058, .0074])) for a in np.radians((-74, 40, 166))]; b.iron(add(L), 0, c, .5); b.iron(pot(shell_of([(.010, .026), (.012, .034), (.034, .037), (.046, .044), (.048, .047)], .0034), .0006, 3, 48), 0, c, .5); w = ('#7460a0', '#8a74b8'); y = .040
    m = lathe([(.0235, 0), (.0222, .010), (.0215, .050), (.0190, .057), (.0150, .0535), (.0001, .0525)], 36, wear=.0014, seed=3); m.T[:, 0] = m.V[:, 1]; b.wax(m.move(0, y, 0), w[0], 9, 0, gloss=20, shine=.7); p_ = grid(lambda u, v: (np.cos(u * TAU) * .0140 * v, 0 * u + y + .0534, np.sin(u * TAU) * .0140 * v), 30, 6, wrapu=True); b.glow(p_, '#b08ae8', .55, ink=.2); b.wax(add([tube(smooth_path([(np.cos(a) * .0190, y + .0555, np.sin(a) * .0190), (np.cos(a) * .0232, y + .046, np.sin(a) * .0232), (np.cos(a) * .0238, y + .050 - l, np.sin(a) * .0238)], 4), np.linspace(.0044, .0060, 9), 10) for a, l in ((-2.1, .036), (-1.40, .020), (-.6, .042), (.5, .02))] + [ball(.0095, .0035, .0070, 12).move(-.024, .0425, -.031)]), w[1], gloss=20, shine=.7, ink=.6)
    n = len(b.lights); b.flame((.001, y + .0530, 0), .086, 1.0, 9, True, ('#4a2690', '#8c50e6', '#cfa6ff')); b.lights[n] = (b.lights[n][0], '#a070ff', .20)


@model('rl_brimstone_lamp', stands=True, turn=0)
def _(b):
    f = lambda p: smin(s_ell(p, (-.020, .030, 0), (.058, .028, .040)), s_cap(p, (.020, .034, 0), (.074, .040, 0), .018, .0125), .016); b.dark(sdf(lambda p: np.maximum(np.maximum(f(p), -p[..., 1] + .002), -np.minimum(s_ell(p, (-.022, .060, 0), (.018, .012, .015)), s_ell(p, (.088, .046, 0), (.012, .016, .008)))), (-.09, 0, -.05), (.10, .07, .05), .003), ('#5c5a64', '#33313a')); b.dark(ringy((-.022, .056, 0), .0175, .0032, 'y', 22), ('#6b6974', '#33313a'))
    P = arc((-.076, 0), .024, 70, 290, 0, 20); b.dark(tube(np.stack([P[:, 0], .034 + P[:, 2], 0 * P[:, 0]], 1), .0058, 8), ('#5c5a64', '#33313a')); q = rng(3); c = ('#e2bd34', '#a07c1a')
    b.add(add([rbox(*(q.uniform(.007, .012, 3)), .001).rot('y', q.random() * 90).rot('x', q.random() * 60).move(.074 + q.normal() * .008, .053 + q.random() * .004, q.normal() * .009) for _ in range(8)]), 'sheet', *c, (0, 0, 0, .3), shine=.3); b.add(add([pebble((x, r * .7, z), (r * 1.2, r * .8, r), s, .003) for x, z, r, s in ((.078, -.032, .0095, 1), (.096, -.022, .0070, 4), (.058, -.044, .0066, 7))]), 'sheet', *c, (0, 0, 0, .3), shine=.3); burn(b, (.086, .050, 0), .062)


@model('rl_salamander_ash', stands=True)
def _(b):
    """a pot of pale ash heaped up; the burnt shape of a salamander lies curled on it, head down, tail wound round; under it the heat still shows"""
    b.stone(pot(shell_of([(.050, 0), (.074, .010), (.092, .036), (.086, .058), (.078, .064), (.084, .072), (.084, .076)], .008), .0012, 4, 56), ('#9a4e2c', '#6a321c')); h = lambda x, z: .064 + .026 * np.maximum(1 - (x * x + z * z) / .0056, 0) + .0030 * np.sin(x * 60 + 1) * np.sin(z * 52)
    m = grid(lambda u, v: (np.cos(u * TAU) * .0765 * v, h(np.cos(u * TAU) * .0765 * v, np.sin(u * TAU) * .0765 * v), np.sin(u * TAU) * .0765 * v), 54, 20, wrapu=True); roughen(m, .0026, 60, 3); b.stone(m, ('#a29c94', '#6f6962'), shine=.05)
    B = smooth_path(A([(-.034, 0, -.030), (-.030, 0, -.012), (-.014, 0, .004), (.008, 0, .008), (.028, 0, -.002), (.040, 0, -.020), (.034, 0, -.038), (.018, 0, -.044), (.006, 0, -.036)]), 7); w = np.interp(np.linspace(0, 1, len(B)), [0, .06, .14, .24, .42, .54, .7, 1], [.0075, .0098, .0068, .0095, .0102, .0070, .0045, .0010]); B[:, 1] = h(B[:, 0], B[:, 2]) + w * .45; b.paint(tube(B, w, 10), '#2b2320', shine=.35, gloss=10); L = []
    for (x, z), (dx, dz) in (((-.022, -.003), (-.020, .012)), ((-.012, .003), (.004, -.024)), ((.014, .008), (.006, .024)), ((.021, .004), (.022, .016))):   # four short legs, each its own way
        e = (x + dx, z + dz); mid = (x + dx * .55 + dz * .12, z + dz * .55 - dx * .12); L.append(curl([(q[0], h(*q) + .003, q[1]) for q in ((x, z), mid, e)], .0040, .0026, 8)); L += [curl([(e[0], h(*e) + .002, e[1]), (e[0] + np.cos(t) * .0070, h(e[0], e[1]) + .0008, e[1] + np.sin(t) * .0070)], .0018, .0006, 5) for t in np.arctan2(dz, dx) + A((-.7, 0, .7))]
    b.paint(add(L), '#2b2320', shine=.3); b.glow(add([curl([(x, h(x, z) + .0014, z) for x, z in P], .0032, .0010, 6) for P in ([(.046, .034), (.050, .016), (.058, .004), (.056, -.012)], [(-.050, -.018), (-.056, .000), (-.046, .014)], [(-.020, .042), (-.004, .034), (.010, .040)])]), '#ff6a1c', 1.5)


@model('rl_kindling_coal', turn=8)
def _(b):
    """a broken lump of black coal, all sharp shining faces; the fire still runs in it as a net of cracks round one corner, and chips lie about; one thin wire to carry it by"""
    from scipy.spatial import ConvexHull
    q = rng(21); P = q.normal(size=(34, 3)); P /= np.linalg.norm(P, axis=1)[:, None]; P = P * A((.066, .044, .052)) * q.uniform(.82, 1.06, 34)[:, None] + (0, .036, 0); P[:, 1] = np.maximum(P[:, 1], 0); m = Mesh(P, ConvexHull(P).simplices, crease=.992); m = sub(m, 4); S = q.normal(size=(60, 3)); S /= np.linalg.norm(S, axis=1)[:, None]; S = S * A((.064, .043, .051)) + (0, .036, 0); C = A((.030, .030, -.040))
    def crack(v): d = np.sort(np.linalg.norm(v[:, None] - S[None], axis=2), axis=1); return (d[:, 1] - d[:, 0]) / 2 + .085 * np.clip(np.linalg.norm((v - C) * (1, 1.15, 1), axis=1) - .022, 0, 1) + .0009 * noise(v * 190, 3)          # wide at the heart of the fire, thinning to nothing
    m.T = m.V.copy(); st, hot = split(m, lambda v: .0021 - crack(v)); b.stone(st, ('#3a3942', '#1d1c22'), shine=1.9, gloss=10); hot, core = split(hot, lambda v: .0009 - crack(v)); b.glow(hot, '#c8300a', 1.2, ink=0); b.glow(core, '#ff9a34', 1.8, ink=0) if core is not None else None; b.lights.append(((.045, .040, -.075), '#ff6a24', .16))
    a = np.linspace(-.35, np.pi + .35, 30); b.dark(tube(np.stack([-.020 + .006 * np.sin(a * 3), np.maximum(.034 + np.sin(a) * .0465, .0018), np.cos(a) * .0545], 1), .0017, 6), ('#8a8a94', '#4a4048')); b.dark(add([curl([(-.018, .080, .000), (-.012, .092, -.004), (-.020, .098, .004), (-.026, .088, .002), (-.020, .080, .000)], .0017, n=6)]), ('#8a8a94', '#4a4048')); n0 = len(b.parts); L = []
    for x, z, r in ((-.062, -.044, .0095), (-.046, -.062, .0060), (.070, -.030, .0075), (.012, -.072, .0065)): g = q.normal(size=(11, 3)); g /= np.linalg.norm(g, axis=1)[:, None]; g = g * (r, r * .7, r * .9) + (x, r * .5, z); g[:, 1] = np.maximum(g[:, 1], .0003); L.append(Mesh(g, ConvexHull(g).simplices, crease=.992))
    b.stone(add(L), ('#3a3942', '#1d1c22'), shine=1.9, gloss=10); sit(b)


# ---- lanterns stand
def lantern_glass(b, y0, y1, r, c, lit, col): b.glow(lathe([(.0001, y0), (r, y0), (r * 1.02, (y0 + y1) / 2), (r, y1), (.0001, y1)], 28), c, lit) if lit else b.gem(lathe([(r, y0), (r * 1.02, (y0 + y1) / 2), (r, y1)], 28), c)


@model('rl_drowned_lantern', turn=-24, size=1.04)
def _(b):
    """on its side, as the sea left it, and still alight under the water in its glass"""
    n0, l0 = len(b.parts), len(b.lights); c = ('#6d7476', '#6b4e32'); b.iron(pot([(.0001, 0), (.040, 0), (.046, .006), (.044, .012), (.036, .016), (.036, .022), (.0001, .022)], .001, 2), .3, c); b.iron(pot([(.038, .096), (.040, .100), (.030, .114), (.014, .126), (.010, .134), (.0001, .136)], .0008, 3), .3, c)
    b.add(ball(.0320, .040, .0320, 28).move(0, .058, 0), 'glass', '#3fa48a', None, (.62,), shine=1.4, gloss=26); b.glow(ball(.013, .020, .010, 16).move(0, .056, -.0245), '#b4f8da', 1.1, ink=.4)
    b.iron(add([tube(np.stack([np.cos(a) * r, y, np.sin(a) * r], 1), .0027, 6) for a in np.radians(np.arange(0, 360, 60) + 0) for y, r in [(np.linspace(.020, .100, 12), .037 + .005 * np.sin(np.linspace(0, np.pi, 12)))]] + [ringy((0, y, 0), .0405, .0026, 'y', 28) for y in (.040, .078)] + [ringy((0, .148, 0), .0135, .0036, 'x', 18)]), .35, c)
    for m, *_ in b.parts[n0:]: m.rot('z', -86).move(-.070, .0455, .012); m.V[:, 1] = np.maximum(m.V[:, 1], .0004)
    b.lights.append(((0, .060, -.045), '#7cecc4', .20)); b.weed([(.020, .088, -.004), (.024, .074, -.032), (.020, .040, -.038), (.026, .006, -.046), (.050, .003, -.066)], .0095, 3); b.weed([(-.040, .088, .010), (-.044, .078, -.020), (-.050, .040, -.034), (-.046, .010, -.046)], .0070, 6); b.barnacles((-.066, .040, -.030), 4, .011, 2)
    w = grid(lambda u, v: (.004 + np.cos(u * TAU) * .050 * v * (1 + .18 * np.sin(u * TAU * 3)), .0010 * (1 - v ** 4) + .0004, -.052 + np.sin(u * TAU) * .017 * v * (1 + .15 * np.sin(u * TAU * 2 + 1))), 44, 8, wrapu=True); w.T = w.V.copy(); b.add(w, 'glass', '#4f8f80', None, (.10,), shine=2.0, gloss=30, ink=.4)


@model('rl_wreckers_lantern', stands=True, turn=30, lean=24)
def _(b):
    """a square lantern with green panes, one cracked: the false light that brings ships in. The candle is seen burning behind the glass"""
    c = ('#7e808c', '#74452c'); q = .037; H = .108; b.iron(add([box(-.046, .046, 0, .009, -.046, .046, .002), box(-.042, .042, .009, .013, -.042, .042, .001), box(-.044, .044, H - .004, H + .003, -.044, .044, .002)] + [box(x - .0036, x + .0036, .009, H, z - .0036, z + .0036, .001) for x in (-q, q) for z in (-q, q)]), .12, c, .5); s, t = .042, .013; r = Mesh([(-s, H + .003, -s), (s, H + .003, -s), (s, H + .003, s), (-s, H + .003, s), (-t, H + .026, -t), (t, H + .026, -t), (t, H + .026, t), (-t, H + .026, t)], [(0, 4, 5), (0, 5, 1), (1, 5, 6), (1, 6, 2), (2, 6, 7), (2, 7, 3), (3, 7, 4), (3, 4, 0), (4, 7, 6), (4, 6, 5)], crease=.98); b.iron(r, .16, c, .5); b.iron(pot([(.010, H + .026), (.010, H + .036), (.015, H + .038), (.012, H + .043), (.0001, H + .046)]), .1, c, .5); b.paint(add([box(-.004, .004, H + .010, H + .018, -.0325, -.0300, .0002)]), '#1a1414', ink=.3)
    b.glow(Mesh([(-.034, .012, .034), (.034, .012, .034), (.034, H - .004, .034), (-.034, H - .004, .034), (-.034, .012, -.034), (.034, .012, -.034), (.034, H - .004, -.034), (-.034, H - .004, -.034)], [(0, 1, 2), (0, 2, 3), (0, 3, 7), (0, 7, 4), (1, 5, 6), (1, 6, 2)], crease=.9), '#5a6a1e', .55, ink=.2, shadow=False); m = lathe([(.0125, .012), (.0122, .040), (.0105, .044), (.0001, .043)], 20, wear=.001); m.T[:, 0] = m.V[:, 1]; b.wax(m, '#e4e0a4', .044, .9); b.flame((0, .043, 0), .056, 1.05, 6, True, ('#d8641a', '#ffc040', '#fff0b0')); b.glow(ball(.030, .034, .004, 20).move(0, .064, .030), '#c8d44a', .62, ink=0, shadow=False)
    for ry in (0, 90, 180, 270): b.glass(box(-.0335, .0335, .012, H - .004, -.0372, -.0362, .0002).rot('y', ry), '#c2d850', .30, ink=.3, shine=.3, own=.25)
    b.paint(add([tube([(-.031, .092, -.0378), (-.012, .074, -.0378), (-.021, .050, -.0378)], .0011, 4), tube([(-.012, .074, -.0378), (.006, .086, -.0378)], .0008, 4)]), '#f6fad0', ink=0); b.lights.append(((.02, .05, -.07), '#c8d850', .18)); b.iron(curl([(-.040, H - .002, 0), (-.056, H + .012, .016), (-.046, H + .030, .036), (0, H + .040, .044), (.046, H + .030, .036), (.056, H + .012, .016), (.040, H - .002, 0)], .0036), .05, ('#a4a8b4', '#74452c')); b.wood(curl([(-.020, H + .0375, .0425), (0, H + .0400, .0440), (.020, H + .0375, .0425)], .0066, n=12), ('#9a7248', '#5f4428'), 3, .4)


@model('rl_charnel_lamp', turn=-12, lean=12)
def _(b):
    """a man's skull sawn open and made a lamp: broad cheekbones, a full jaw, tall dark sockets that the candle behind only warms along their rims"""
    c = A((0, .058, .006))
    def f(p):
        p = p - c; d = s_ell(p, (0, .016, .014), (.050, .050, .057)); d = smin(d, s_ell(p, (0, -.010, -.028), (.036, .036, .028)), .020); d = smin(d, s_ell(p, (0, -.038, -.034), (.025, .020, .024)), .014); d = smin(d, s_cap(p, (-.030, .013, -.041), (.030, .013, -.041), .0085), .010)
        for s_ in (-1, 1): d = smin(d, s_cap(p, (s_ * .020, -.022, -.046), (s_ * .046, -.014, -.022), .0085), .008); d = smin(d, s_cap(p, (s_ * .042, -.018, -.028), (s_ * .046, -.012, .010), .0065), .008); d = smax(d, -s_ell(p, (s_ * .0190, -.004, -.050), (.0128, .0152, .026)), .003); d = smax(d, -s_ell(p, (s_ * .056, -.034, -.010), (.014, .018, .024)), .008)
        d = smax(d, -np.minimum(s_ell(p, (-.0036, -.025, -.058), (.0044, .0100, .016)), s_ell(p, (.0036, -.025, -.058), (.0044, .0100, .016))), .002); d = smax(d, p[..., 1] - .034 - .0016 * np.sin(p[..., 0] * 130), .002); return smax(d, -s_ell(p, (0, .036, .012), (.040, .030, .046)), .003)
    m = sdf(f, (-.064, 0, -.080), (.064, .096, .09), .0028); k = lambda v: np.min([np.abs(np.hypot((v[:, 0] - s_ * .0190) / .0128, (v[:, 1] - .054) / .0152) - 1.02) * .013 for s_ in (-1, 1)], 0) + np.where(v[:, 2] > -.028, .02, 0) + np.where(v[:, 1] > .060, .010, 0); bo, rim = split(m, lambda v: .0022 - k(v)); b.bone(bo, ('#d8ccab', '#8e7e5a')); lip, deep = split(rim, lambda v: v[:, 2] + .0445); b.paint(deep, '#1c0c06', shine=0, ink=0); b.glow(lip, '#a4501e', .42, ink=0) if lip is not None else None
    jw = lambda p: smin(smin(s_cap(p - c, (-.021, -.0555, -.046), (.021, -.0555, -.046), .0105), s_cap(p - c, (-.022, -.056, -.044), (-.043, -.030, .000), .0095), .008), s_cap(p - c, (.022, -.056, -.044), (.043, -.030, .000), .0095), .008); jm = sdf(jw, (-.060, -.014, -.07), (.060, .05, .03), .0030); jm.V[:, 1] = np.maximum(jm.V[:, 1], .0005); b.bone(jm, ('#cfc29e', '#86764f'))
    for y0, z0 in ((.0170, -.0565), (.0090, -.0570)): b.bone(add([rbox(.0062, .0078, .0050, .0014).rot('y', -k * 9).move(k * .0066, y0 + .0004 * (k % 2), z0 + abs(k) ** 2 * .0010) for k in (range(-3, 4) if y0 > .01 else (-3, -2, 0, 1, 2, 3))]), ('#e2dabf', '#a2946e'), ink=.8)
    b.paint(add([ball(.0124, .0148, .007, 14).move(s_ * .0190, .054, -.0330) for s_ in (-1, 1)] + [ball(.006, .0085, .006, 10).move(0, .034, -.044)]), '#0a0504', shine=0, ink=0); b.wax(grid(lambda u, v: (np.cos(u * TAU) * .0385 * v, .0700 + .006 * v ** 4 + .0010 * np.sin(u * TAU * 3) * v, .018 + np.sin(u * TAU) * .043 * v), 44, 10, wrapu=True), '#b9a474', .07, .25, ink=.4); candle(b, (0, .068, .014), .0135, .030, lit=.75, seed=6, fl=0, drips=4); burn(b, (0, .098, .014), .062)
    for a in (155, 25): q = np.radians(a); b.iron(links([(np.cos(q) * .043, .088, .016 + np.sin(q) * .044), (np.cos(q) * .066, .044, .030 + np.sin(q) * .060), (np.cos(q) * .070, .005, .050 + np.sin(q) * .062), (np.cos(q) * .020, .004, .126)], .0088, .0026), .15, ('#8a8d97', '#744228'), ink=.7)
    b.iron(ringy((0, .005, .136), .0125, .0036, 'y', 18), .15, ('#8a8d97', '#744228'))


@model('rl_thurible', stands=True)
def _(b):
    b.brass(pot([(.0001, 0), (.024, 0), (.026, .004), (.012, .012), (.012, .018), (.034, .030), (.046, .050), (.047, .058), (.0001, .058)], .0004), .08); b.brass(ringy((0, .058, 0), .0480, .0032, 'y', 34), .02); m = pot([(.046, .060), (.043, .074), (.032, .088), (.016, .098), (.010, .104), (.012, .110), (.0001, .118)], .0004); b.brass(m, .1)
    b.paint(add([tube([(np.cos(a) * .0445, .068, np.sin(a) * .0445), (np.cos(a) * .040, .080, np.sin(a) * .040), (np.cos(a) * .028, .0925, np.sin(a) * .028)], [.0010, .0032, .0010], 6) for a in np.radians(np.arange(0, 360, 30))]), '#2a1408'); b.glow(add([ball(.0022, .0036, .0022, 8).move(np.cos(a) * .0415, .079, np.sin(a) * .0415) for a in np.radians((-120, -90, -60, -30))]), '#ff8a30', 1.6)
    for a in (195, 345, 80): q = np.radians(a); b.brass(links([(np.cos(q) * .047, .060, np.sin(q) * .047), (np.cos(q) * .062, .034, np.sin(q) * .060), (np.cos(q) * .070, .004, .014 + np.sin(q) * .070), (.052 + np.cos(q) * .028, .004, .080)], .0074, .0024, a), .03, ('#d2a445', '#7c5a26'), ink=.6)
    b.brass(lathe([(.012, 0), (.014, .004), (.008, .012), (.0001, .014)], 18).move(.060, .003, .090), .05); b.brass(ringy((.066, .005, .110), .0095, .0026, 'y', 16), .05)


# ================================================================== vessels
@model('rl_beggars_bowl', stands=True, lean=10)
def _(b):
    """a shallow wooden bowl, turned once and mended since: split from its rim and held with two staples; one coin in it"""
    w = ('#a88760', '#6a5236'); prof = [(.036, 0), (.040, .003), (.060, .010), (.078, .022), (.0875, .036), (.0885, .040)]; m = pot(shell_of(prof, .0075), .0012, 4, 72); a = np.arctan2(m.V[:, 2], m.V[:, 0]); r = np.hypot(m.V[:, 0], m.V[:, 2]); g = 2.05; k = np.clip((r - .050) / .036, 0, 1); m.V[:, 1] -= k * .0075 * np.exp(-((a - g) / .055) ** 2); m.V[:, 1] += .0016 * np.sin(a * 2 + 1) * k; m.T = np.stack([m.V[:, 0], m.V[:, 1] * 2, m.V[:, 2]], 1); b.wood(m, w, 2.2, .35); q = lambda r_, da, y: (np.cos(g + da) * r_, y, np.sin(g + da) * r_); inn = lambda r_: np.interp(r_, [.030, .053, .071, .0800], [.0078, .0175, .0290, .0400]); b.paint(add([tube([q(.0885, 0, .0335), q(.0800, .015, inn(.080) - .004), q(.070, -.03, inn(.070) + .0008), q(.058, .035, inn(.058) + .0010), q(.046, -.01, inn(.046) + .0010), q(.036, .05, inn(.036) + .0008)], [.0024, .0024, .0018, .0014, .0010, .0003], 6), tube([q(.0890, 0, .034), q(.0850, .02, .028), q(.0720, -.02, .0170), q(.060, .02, .0092)], [.0022, .0018, .0012, .0004], 6)]), '#1a0f08', ink=0)
    b.iron(add([tube([q(R, -.085, inn(R) - .001), q(R, -.080, inn(R) + .0034), q(R, 0, inn(R) + .0044), q(R, .080, inn(R) + .0034), q(R, .085, inn(R) - .001)], .0023, 7) for R in (.0745, .0590)]), .1, ('#c4c8d2', '#8a5232'), .5); b.paint(add([tube([(np.cos(t) * R, inn(R) + .0006, np.sin(t) * R) for t in np.linspace(t0, t1, 26)], .0006, 4) for R, t0, t1 in ((.066, .2, 2.6), (.050, -1.2, 1.9), (.040, 1.0, 4.0), (.074, -1.2, .4))]), '#5a4128', ink=0)
    m = lathe([(.0001, 0), (.0150, 0), (.0158, .0012), (.0150, .0030), (.0001, .0030)], 26).rot('z', -8).rot('x', 6).move(.016, .0098, -.008); b.brass(m, 0, ('#b08a5a', '#6a4a2c'), shine=.8); b.paint(add([box(-.0085, .0085, .0128, .0137, -.0010, .0010, .0002), box(-.0010, .0010, .0128, .0137, -.0085, .0085, .0002)]).rot('y', 28).rot('z', -8).move(.0165, .0008, -.008), '#4a3018', ink=0)


@model('rl_alms_dish', stands=True, size=1.04)
def _(b):
    b.brass(pot(shell_of([(.034, 0), (.038, .004), (.060, .012), (.066, .022), (.094, .028), (.097, .031)], .0035), .0006, 2, 52), .10); b.paint(ringy((0, .0322, 0), .080, .0009, 'y', 44), '#5a3f1c')
    for x, z, c, r in ((-.018, -.006, '#a9adb6', .017), (.012, .012, '#9c6436', .015), (.024, -.018, '#a9adb6', .0165)): m = lathe([(.0001, .0035), (r * .8, .0035), (r * .86, .0045), (r, .004), (r, 0), (.0001, 0)], 22).rot('x', 9).rot('z', x * 160).move(x, .0075, z); b.iron(m, .05, (c, '#4e3a2a'), .3); b.paint(add([box(-r * .5, r * .5, .0040, .0050, -.0012, .0012, .0003), box(-.0012, .0012, .0040, .0050, -r * .5, r * .5, .0003)]).rot('x', 9).rot('z', x * 160).move(x, .0075, z), '#3a342e')
    b.wax(add([curl([(-.050, .031 - .0 * k, .070 - .004 * k), (-.040 + .004 * k, .026, .050), (-.034 + .003 * k, .013, .034 - .006 * k)], .0034, .0044, 8) for k in range(3)]), '#cdbb8a')


@model('rl_scrying_bowl', stands=True, lean=20)
def _(b):
    """an old stone bowl of black water: a moon lies in it that is not in the sky, and past it the edge of a face looking up"""
    c = ('#7c9080', '#4c6054'); prof = [(.040, 0), (.044, .006), (.038, .011), (.064, .022), (.084, .042), (.086, .058), (.082, .064)]; b.stone(pot(shell_of(prof, .013), .0012, 5, 64), c, shine=.12); yw = .0555; still(b, (0, yw, 0), .0735, '#24384a', None, 4, '#8fb0c4'); T = lambda P, r_, col, p=.7: b.glow(tube(smooth_path(A([(x, yw + .0011, z) for x, z in P]), 5), r_, 5), col, p, ink=0)
    M = []                             # the moon, cut across by the rings of the last drop
    for z0, z1, dx in ((-.0076, .0160, .0000), (-.0114, -.0088, .0030), (-.0146, -.0130, -.0026)): z = np.linspace(z0, z1, 7); r_ = np.sqrt(np.maximum(.0162 ** 2 - z ** 2, 0)); r_ = r_ * (1 if z1 > .01 else .86); M.append(Mesh(np.concatenate([np.stack([-r_ + dx, 0 * z, z], 1), np.stack([r_ + dx, 0 * z, z], 1)]), [t for i in range(6) for t in ((i, i + 1, i + 8), (i, i + 8, i + 7))], crease=.1))
    b.glow(add(M).move(-.030, yw + .0010, .024), '#e4eadc', .95, ink=0)
    face = [(.070, -.022), (.052, -.036), (.036, -.0400), (.0240, -.0360), (.0190, -.0270), (.0215, -.0180), (.0130, -.0100), (.0185, -.0060), (.0165, -.0010), (.0200, .0020), (.0180, .0070), (.0260, .0140), (.0400, .0170), (.060, .010), (.071, .000)]; Q = smooth_path(A([(x, 0, z) for x, z in face]), 4)[:, [0, 2]]; b.add(tk.sheet(Q, yw + .0004, .0004, None, .004, 2), 'emit', '#3e5c70', None, (.50,), shine=0, ink=0, shadow=False); T(face[2:12], np.concatenate([np.linspace(.0003, .0013, 20), np.linspace(.0013, .0003, 26)]), '#a9c0c8', .62); T([(.0290, -.0205), (.0330, -.0190), (.0375, -.0205)], .0008, '#a9c0c8', .5)
    L = []; R = .0785                  # signs cut in the top of the rim, half worn away
    for k, a in enumerate(np.radians(np.arange(8, 360, 24))):
        if k % 5 == 3: continue
        o = [[(0, -.0042), (0, .0042)], [(0, .0042), (.0036, .0014)]] if k % 3 == 0 else [[(-.0022, -.0042), (-.0022, .0042)], [(-.0022, .002), (.0030, -.0042)]] if k % 3 == 1 else [[(0, -.0042), (0, .0042)], [(-.0032, .0008), (0, .0042)], [(.0032, .0008), (0, .0042)]]; f = lambda x, r_: (np.cos(a + x / R) * (R + r_), .0652, np.sin(a + x / R) * (R + r_)); L += [tube([f(*p) for p in P], .0010, 5) for P in o]
    b.paint(add(L), '#1f2a24', ink=0); b.paint(add([tube([(np.cos(a) * r_, y, np.sin(a) * r_) for a, r_, y in ((-1.9, .0872, .058), (-1.84, .0868, .048), (-1.92, .078, .036), (-1.86, .067, .025))], [.0016, .0013, .0010, .0004], 5)]), '#1a211d', ink=0); b.add(add([ball(.0070 * k, .0012, .0050 * k, 10).move(np.cos(a) * .080, .0640, np.sin(a) * .080) for a, k in ((2.3, 1), (.7, .8))]), 'fur', '#6c7f45', '#435028', (0, 0, 0), shine=.05, ink=.3)


@model('rl_ash_urn', stands=True)
def _(b):
    c = ('#b8a27a', '#7e6a4a'); s = ('#c4bfb5', '#8a857b'); b.stone(pot(shell_of([(.030, 0), (.032, .004), (.052, .026), (.060, .052), (.050, .078), (.036, .088), (.038, .096), (.040, .098)], .006), .0009, 6, 56), c, shine=.3); m = grid(lambda u, v: (np.cos(u * TAU) * .034 * v, .092 + .012 * (1 - v ** 2) + .002 * np.sin(u * TAU * 3) * v, np.sin(u * TAU) * .034 * v), 34, 10, wrapu=True); roughen(m, .0016, 90, 3); b.add(m, 'sheet', *s, (0, 0, 0, .7), shine=.05)
    b.stone(lathe([(.0001, 0), (.043, 0), (.045, .004), (.034, .011), (.012, .015), (.0085, .020), (.012, .026), (.0001, .030)], 40, wear=.0008, seed=4).rot('z', 24).rot('x', 10).move(-.022, .108, .010), c, shine=.3); heap(b, (.062, -.044), (.040, .027), .020, s, 8); b.add(add([ball(.0070, .0040, .0060, 9, .0016, 3).move(.024, .0975, -.026), ball(.0060, .0036, .0050, 9, .0014, 4).move(.034, .090, -.021)]), 'sheet', *s, (0, 0, 0, .7), shine=.05, ink=.6)


@model('rl_water_clock', stands=True, turn=-16)
def _(b):
    """two clay vessels, one over the other: the small bowl behind and above lets its water go by a long lip, drop by drop, into the scored jar in front"""
    c = ('#c06a3e', '#7e3c22'); b.stone(pot(shell_of([(.034, 0), (.038, .004), (.052, .024), (.053, .042), (.046, .054), (.0415, .058), (.0465, .066), (.0475, .069)], .005), .0008, 3, 56).move(0, 0, -.022), c, shine=.45); still(b, (0, .040, -.022), .043, '#3f6a78', .10)
    b.stone(add([sweep(smooth_path([(-.030, .010, .026), (-.046, .040, .044), (-.044, .078, .060), (-.024, .094, .068)], 6), circle(10), np.interp(np.linspace(0, 1, 19), [0, .5, 1], [.0085, .0070, .0085])), sweep(smooth_path([(.030, .010, .026), (.046, .040, .044), (.044, .078, .060), (.024, .094, .068)], 6), circle(10), np.interp(np.linspace(0, 1, 19), [0, .5, 1], [.0085, .0070, .0085]))]), c, shine=.35)
    C = A((0, .086, .070)); b.stone(pot(shell_of([(.014, 0), (.022, .003), (.036, .016), (.0415, .032), (.0425, .036)], .004), .0007, 4, 48).move(*C), ('#cc7646', '#8a4426'), shine=.45); still(b, C + (0, .024, 0), .0345, '#4c7f8d', .07)
    lip = [(0, .100, .034), (0, .100, .018), (0, .098, .000), (0, .093, -.012)]; b.stone(sweep(smooth_path(lip, 5), circle(12), np.linspace(.0100, .0062, 16)), ('#cc7646', '#8a4426'), shine=.45); w = '#bfeaf2'; b.add(add([lathe([(.0001, 0), (.0062, .0040), (.0052, .0100), (.0020, .0190), (.0008, .0260)], 14).move(0, .066, -.0150)]), 'glass', w, None, (.75,), shine=2, gloss=30, ink=.5)
    r = lambda y: np.interp(y, [.004, .024, .042, .054], [.038, .052, .053, .046]) + .0008; b.paint(add([tube([(np.sin(a) * r(y), y, -.022 - np.cos(a) * r(y)) for a in np.linspace(-l, l, 14)], .0016, 5) for y, l in ((.014, .55), (.022, .30), (.030, .55), (.038, .30), (.046, .55))]), '#4e2010', ink=.2)


@model('rl_field_kettle', stands=True, turn=-8)
def _(b):
    """a camp kettle: its bail has fallen back over the shoulder away from the spout, its lid sits a little askew, a dent in its side"""
    c = ('#8b8e98', '#7a4c34'); m = pot([(.0001, 0), (.042, 0), (.049, .004), (.060, .024), (.059, .040), (.048, .054), (.034, .060), (.0315, .062), (.0315, .058), (.0001, .058)], .0010, 7, 60); d = np.linalg.norm(m.V - A((-.010, .026, -.058)), axis=1); m.V += np.clip(1 - d / .022, 0, 1)[:, None] ** 1.5 * A((.002, 0, .011)); b.iron(m, .14, c, .6); lid = pot([(.0325, 0), (.0350, .0015), (.0340, .0045), (.020, .0105), (.0060, .0130), (.0045, .0170), (.0088, .0205), (.0092, .0245), (.0055, .0280), (.0001, .0285)], .0005, 3, 44); b.iron(lid.rot('z', -5).move(.002, .0610, -.001), .05, ('#b0b4be', '#7a4c34'), .6)
    b.iron(curl([(.046, .020, 0), (.072, .026, -.003), (.084, .046, -.006), (.102, .068, -.009)], .0150, .0080, 14), .10, c, .6); b.iron(ringy((0, 0, 0), .0082, .0024, 'y', 18).rot('z', -40).move(.1025, .0688, -.009), .05, ('#b0b4be', '#7a4c34')); b.paint(ball(.0066, .0022, .0066, 12).rot('z', -40).move(.1032, .0696, -.009), '#0c0a0a')
    g = ('#c2c6d0', '#7a4c34'); B = smooth_path([(.006, .056, -.046), (-.020, .068, -.054), (-.060, .062, -.050), (-.092, .046, -.030), (-.104, .040, 0), (-.092, .046, .030), (-.060, .062, .050), (-.020, .068, .054), (.006, .056, .046)], 7); b.steel(tube(B, .0044, 9), .08, g); b.steel(add([ball(.0085, .0070, .0060, 12).move(.006, .055, s * .046) for s in (-1, 1)]), .08, g); G = B[22:35]; b.wood(tube(G, np.interp(np.linspace(0, 1, 13), [0, .15, .85, 1], [.0070, .0092, .0092, .0070]), 12), ('#b07a44', '#6e4824'), 3, .5)


@model('rl_leech_jar', turn=14)
def _(b):
    """a leech-seller's jar laid on its side so that they can be counted: three of them on the inside of the glass, green water, a linen cap tied on"""
    y = .0420; g = lambda r, a, x: (x, y + np.cos(a) * r, -np.sin(a) * r); b.add(sdf(lambda p: np.maximum(np.hypot(p[..., 1] - y, p[..., 2]) - .0375, np.maximum(np.maximum(-.066 - p[..., 0], p[..., 0] - .040), p[..., 1] - y - .013)), (-.070, .002, -.040), (.044, y + .016, .040), .0030), 'glass', '#5d7a3c', None, (.14,), shine=.3, gloss=20, ink=.35); b.glass(turned([(.0001, -.078), (.034, -.077), (.0410, -.069), (.0415, .020), (.0390, .036), (.0300, .046), (.0290, .060)], y, 46), '#c6d8b4', .16)
    for k, (P, r) in enumerate((([(-.058, .30), (-.044, .50), (-.026, .52), (-.008, .36), (.010, .40)], .0100), ([(-.040, 1.02), (-.026, .92), (-.008, 1.00), (.006, 1.20)], .0086), ([(.022, .72), (.030, .90), (.028, 1.12), (.018, 1.30)], .0076))):       # (along the jar, round it): one stretched, one looped, one hanging by its sucker
        Q = smooth_path(A([g(.0395, a, x) for x, a in P]), 7); t = np.linspace(0, 1, len(Q)); w = r * np.interp(t, [0, .06, .45, .88, .96, 1], [.55, .62, 1.0, .62, .80, .50]); b.add(tube(Q, w, 12), 'food', '#4a4426', '#241f12', (.3, 1.6), shine=1.1, gloss=20, ink=.7); N = Q - A((0, y, 0)); N[:, 0] = 0; N /= np.linalg.norm(N, axis=1)[:, None]; b.paint(tube(Q + N * (w * .92)[:, None], .0011, 5), '#b0762c', ink=0)
    cl = turned([(.0001, .0640), (.026, .0635), (.0318, .0600), (.0322, .0500), (.0300, .0455)], y, 60, cap=False); b.cloth(cl, ('#e2d8bc', '#a39776'), 900, .2); sk = grid(lambda u, v: (.0460 - .0135 * v + .0030 * np.sin(u * TAU * 9) * v, y + np.cos(u * TAU) * (.0320 + .0100 * v + .0030 * np.sin(u * TAU * 9 + 1) * v), np.sin(u * TAU) * (.0320 + .0100 * v + .0030 * np.sin(u * TAU * 9 + 1) * v)), 90, 7, wrapu=True); b.cloth(thick(sk, .0014), ('#e2d8bc', '#a39776'), 900, .2); b.cord(add([ringy((.0475 + .0040 * k, y, 0), .0338, .0024, 'x', 40) for k in range(2)] + [ball(.0052, n=10).move(.0495, y + .024, -.0262), curl([(.0495, y + .024, -.0262), (.058, y + .006, -.044), (.054, .012, -.056), (.066, .0026, -.062)], .0022, .0018, 6), curl([(.0495, y + .024, -.0262), (.042, y + .004, -.048), (.040, .010, -.054)], .0022, .0018, 6)]), ('#b89858', '#7a6236')); W = lambda a0, x0, x1, r_: b.paint(tube(np.array([g(.0420, a0 + .02 * np.sin(s * 3), x0 + (x1 - x0) * s) for s in np.linspace(0, 1, 9)]), np.sin(np.linspace(.1, 3.04, 9)) * r_, 5), '#f4fbea', ink=0); W(-.30, -.064, .018, .0024); W(-.42, -.050, -.006, .0011)


@model('rl_hourglass', turn=16)
def _(b):
    w = ('#8f5a30', '#5a351c'); y = .040
    for s_ in (-1, 1): b.wood(turned([(.0001, s_ * .070 - .008), (.040, s_ * .070 - .008), (.0425, s_ * .070 - .004), (.0425, s_ * .070 + .004), (.040, s_ * .070 + .008), (.0001, s_ * .070 + .008)], y, 36), w, 3, .5)
    b.wood(add([turned([(.0034, -.062), (.0050, -.030), (.0062, 0), (.0050, .030), (.0034, .062)], 0, 10).move(0, y + np.cos(a) * .033, np.sin(a) * .033) for a in np.radians((60, 180, 300))]), w, 3, .4)
    b.add(turned([(.0001, .010), (.014, .018), (.023, .034), (.022, .052), (.0001, .056)], y - .004, 24), 'sheet', '#d6b878', '#9a7c48', (0, 0, 0, .3)); b.glass(turned([(.0001, -.062), (.022, -.060), (.0285, -.044), (.026, -.024), (.010, -.008), (.0052, 0), (.010, .008), (.026, .024), (.0285, .044), (.022, .060), (.0001, .062)], y, 32), '#8fa49c')
    b.paint(add([curl([(.030, y + .026, -.012), (.038, y + .019, -.021), (.032, y + .010, -.0265), (.044, y + .004, -.0288)], .0008, .0005, 4), curl([(.032, y + .010, -.0265), (.022, y + .006, -.0255)], .0006, .0004, 4)]), '#eef4ee'); heap(b, (.042, -.052), (.026, .017), .015, ('#d6b878', '#9a7c48'), 6)


@model('rl_witch_bottle', turn=-28, size=1.04)
def _(b):
    """a bellarmine, laid on its back: the bearded face of the potter's mould looks up, the bent pins stick out of its cork"""
    n0 = len(b.parts); c = ('#a06a3e', '#603a1e'); b.stone(pot([(.0001, 0), (.030, 0), (.033, .004), (.049, .028), (.050, .046), (.036, .072), (.019, .088), (.016, .108), (.020, .112), (.019, .118), (.0001, .118)], .0007, 5, 54), c, shine=.55, gloss=14); P = [(.014, .108, .006), (.036, .104, .014), (.040, .084, .018), (.032, .068, .020)]; b.stone(curl(P, .0058, .0052, 10), c, shine=.55); b.bone(lathe([(.0145, 0), (.0165, .018), (.0001, .020)], 18, wear=.001).move(0, .116, 0), ('#b89258', '#7a5c38'))
    b.steel(add([tube([(x, .132, z), (x * 1.8, .146, z * 1.8 - .002), (x * 2.6 + .003, .154, z * 2.2 - .004)], [.0021, .0018, .0008], 6) for x, z in ((-.007, 0), (.001, -.006), (.007, .002), (.001, .006))]), .3); r = lambda y: np.interp(y, [.012, .028, .046, .072, .088], [.040, .049, .050, .036, .019]) + .0010
    q = lambda x, y, o=0: (np.sin(x / .046) * (r(y) + o), y, -np.cos(x / .046) * (r(y) + o)); hc = ('#c08650', '#7c4f2a'); b.stone(add([curl([q(x * .45, .054, .001), q(x * .85, .040, .0024), q(x * 1.0, .022 + abs(x) * .55)], .0040, .0012, 7) for x in np.linspace(-.024, .024, 9)] + [curl([q(s * .022, .070), q(s * .012, .0755, .001), q(s * .004, .071)], .0026, .0016, 7) for s in (-1, 1)] + [curl([q(0, .074, .001), q(0, .066, .003), q(0, .062, .0035)], .0026, .0044, 8), curl([q(-.015, .053), q(-.006, .0585, .002), q(0, .057, .002), q(.006, .0585, .002), q(.015, .053)], .0032, n=7)]), hc, shine=.45); b.paint(add([curl([q(s * .0170, .0672, .0006), q(s * .012, .0692, .0008), q(s * .0068, .0672, .0006)], .0014, .0010, 6) for s in (-1, 1)]), '#1c0f08', ink=.2)
    for m, *_ in b.parts[n0:]: m.rot('x', 84).move(0, .0500, -.060); m.V[:, 1] = np.maximum(m.V[:, 1], .0004)


@model('rl_lead_ampoule', turn=20)
def _(b):
    c = ('#6e7079', '#4a4b54'); f = lambda p: smin(s_ell(p, (0, .024, -.026), (.046, .024, .052)), s_cap(p, (0, .022, .020), (0, .020, .062), .0155, .0135), .016); b.iron(sdf(f, (-.06, -.002, -.09), (.06, .055, .085), .0032), .0, c, .5); X = lambda z: .0482 - .000 - ((z + .026) / .052) ** 2 * .012
    b.iron(add([box(-.0052, .0052, X(-.026) - .004, X(-.026) + .0030, -.062, .004, .0016, (1, 1, 5)), box(-.021, .021, X(-.018) - .008, X(-.018) + .0030, -.024, -.013, .0016, (5, 1, 1))]), 0, ('#8f919b', '#565760'), .4)
    b.wax(add([sdf(lambda p: smin(s_cap(p, (0, .020, .062), (0, .020, .082), .0165, .0180), s_cap(p, (-.010, .026, .062), (-.012, .024, .044), .0050, .0042), .006), (-.03, -.002, .035), (.03, .045, .105), .0028)]), '#3f7a34')


@model('rl_last_rites_oil', turn=0)
def _(b):
    f = lambda p, r=0: smin(s_ell(p, (-.036, .032, 0), (.038 - r, .032 - r, .038 - r)), s_cap(p, (.0, .034, 0), (.052, .036, 0), .0120 - r, .0105 - r), .014); b.add(sdf(lambda p: np.maximum(f(p, .004), p[..., 1] - .036), (-.08, 0, -.045), (.03, .04, .045), .0032), 'glass', '#c79a34', None, (.22,), shine=.9); b.glass(sdf(f, (-.08, -.001, -.045), (.062, .068, .045), .0032), '#a8b48c')
    b.iron(add([turned([(.0125, .048), (.0150, .050), (.0150, .062), (.0175, .064), (.0175, .074), (.0001, .078)], .036, 20)]), .05, ('#9a9ea8', '#6d5a48')); b.iron(links([(.066, .020, -.008), (.076, .006, -.024), (.094, .004, -.034), (.112, .004, -.020), (.126, .004, -.030)], .0085, .0026), .15); b.iron(ringy((.006, .034, 0), .0145, .0024, 'x', 20), .1)


@model('rl_retainers_purse', stands=True, size=.98)
def _(b):
    c = ('#a06a34', '#64401e')
    def f(p):
        d = s_ell(p, (0, .040, 0), (.062, .042, .054)); d = smin(d, s_ell(p, (.004, .080, 0), (.020, .026, .018)), .020); return smax(d + .0020 * np.sin(np.arctan2(p[..., 2], p[..., 0]) * 12) * np.clip((p[..., 1] - .045) * 30, 0, 1), -p[..., 1] + .0005, .004)
    b.leather(sdf(f, (-.07, 0, -.06), (.07, .108, .06), .0038), c); m = grid(lambda u, v: (.004 + np.cos(u * TAU) * (.017 + .022 * v + .006 * v * np.sin(u * TAU * 5)), .090 + .024 * v, np.sin(u * TAU) * (.016 + .020 * v + .006 * v * np.sin(u * TAU * 5))), 60, 8); b.leather(thick(m, .003), c); b.cord(add([ringy((.004, .089, 0), .0200, .0034, 'y', 24), ringy((.004, .095, 0), .0195, .0032, 'y', 24), curl([(.010, .090, -.019), (.026, .070, -.044), (.030, .046, -.054)], .0030), curl([(.012, .090, -.019), (.034, .074, -.040), (.044, .052, -.047)], .0030)]))
    q = lambda x, y: (x - .014, y, -.054 * np.sqrt(max(0, 1 - ((x - .014) / .062) ** 2 - ((y - .040) / .042) ** 2)) - .0012); S = lambda k: [(-.019 * k, .060), (.019 * k, .060), (.019 * k, .040), (.012 * k, .026), (0, .018), (-.012 * k, .026), (-.019 * k, .040)]
    def patch(poly, col, up): g = tk.sheet(poly, 0, .0016, lambda x, z: 0 * x, .004, 2); V = g.V.copy(); g.V = np.array([A(q(v[0], v[2])) + (0, 0, -(v[1] * 1 + up)) for v in V]); g.F = g.F; b.paint(g, col)
    patch(S(1.0), '#4c6478', .0004); patch([(-.018, .032), (-.018, .040), (.018, .058), (.018, .050)], '#c79a3a', .0012)


# ================================================================== flasks
def smoke_free(b): pass


@model('fl_fire', stands=True)
def _(b):
    b.add(ball(.036, .032, .036, 26).move(0, .036, 0), 'glass', '#e8801c', None, (.45,), shine=1.0); b.glass(pot([(.0001, 0), (.026, 0), (.042, .018), (.043, .040), (.030, .064), (.013, .076), (.012, .096), (.015, .099)], .0003, 2, 40), '#c08a50'); b.cloth(sdf(lambda p: smin(s_cap(p, (0, .086, 0), (.002, .108, 0), .0105, .0125), s_cap(p, (.004, .100, -.008), (.010, .086, -.016), .005, .004), .006) + .0014 * noise(p * 120, 3), (-.022, .07, -.026), (.024, .13, .02), .0028), ('#8a7c62', '#40352a'), 300, .4)
    b.leather(add([tube([(np.cos(a) * r, y, np.sin(a) * r) for r, y in ((.028, .002), (.0445, .020), (.0445, .040), (.031, .065), (.0145, .078))], .0026, 6) for a in np.radians((-60, -120, 0, 90, 180))] + [ringy((0, .079, 0), .0145, .0032, 'y', 20)]), ('#4a2e1c', '#2c1a10')); burn(b, (.002, .110, 0), 0.081, .95)


@model('fl_brine', turn=10)
def _(b):
    y = .0285; b.add(turned([(.0001, -.070), (.0225, -.069), (.0235, -.020), (.0225, .010), (.0001, .012)], y, 26), 'glass', '#3f9fb8', None, (.28,), shine=1.0); b.glass(turned([(.0001, -.076), (.026, -.075), (.0278, -.070), (.0278, .014), (.021, .030), (.0115, .044), (.0110, .074), (.0140, .077)], y, 32), '#7fb0b0')
    b.cord(add([tube([(-.070 + .084 * t, y + np.cos(s_ * t * 5.0 + k * TAU / 6) * .0292, np.sin(s_ * t * 5.0 + k * TAU / 6) * .0292) for t in np.linspace(0, 1, 22)], .0013, 5) for k in range(6) for s_ in (-1, 1)] + [ringy((x, y, 0), .0290, .0022, 'x', 26) for x in (-.071, .015)]), ('#a8925c', '#6e5c38')); b.wax(turned([(.0140, .062), (.0160, .066), (.0175, .092), (.0150, .096), (.0001, .097)], y, 20), '#24543c'); b.barnacles((-.050, .050, -.018), 4, .0085, 5); b.weed([(.020, .054, 0), (.032, .046, -.018), (.030, .010, -.036), (.040, .003, -.052)], .006, 2)


@model('fl_heal', turn=-6)
def _(b):
    """a goatskin of red wine, half drunk, slumped where it was put down: a pear of soft hide, its seam sewn over the belly, the two hind stumps tied off, the neck bound round a horn spout"""
    c = ('#a4573a', '#5e2e20')
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; d = smin(s_ell(p, (-.036, .027, .000), (.052, .030, .053)), s_ell(p, (.014, .022, .006), (.044, .024, .036)), .030); d = smin(d, s_cap(p, (.036, .0195, .010), (.078, .0195, .018), .0190, .0100), .016)
        for a, e in (((-.070, .020, .030), (-.100, .010, .050)), ((-.072, .020, -.028), (-.104, .009, -.044))): d = smin(d, s_cap(p, a, e, .0115, .0058), .012)
        fo = .0052 * np.abs(np.sin(np.arctan2(z - .012, x - .080) * 13 + 1.5 * np.sin(x * 60))) * np.exp(-((x - .036) / .030) ** 2) + .0040 * np.exp(-((x + .010 + .35 * z) / .0045) ** 2) + .0034 * np.exp(-((x + .046 - .25 * z) / .0050) ** 2) * (z < .02); return smax(d + fo + .0010 * noise(p * 36, 2), -y + .0004, .006)
    m = surfy(f, (-.112, -.002, -.060), (.092, .066, .062), .0026, 1.0); wet, dry = split(m, lambda v: v[:, 1] - .012 - .006 * noise(v * 40, 3)); b.leather(dry, c, shine=.55, gloss=7); b.leather(wet, (tone(c[0], 1.05, .74), tone(c[1], 1.05, .7)), shine=.4, gloss=7, ink=.25); q = lambda x, z: surf_y(f, x, z); S = [(x, -.012 - .10 * (x + .02) * (x < 0) + .004 * np.sin(x * 60)) for x in np.linspace(-.074, .028, 13)]
    b.paint(curl([(x, q(x, z) + .0004, z) for x, z in S], .0010, n=5), '#3a160c', ink=0); b.cord(add([curl([(x - .0012, q(x, z - .0058) - .0004, z - .0058), (x + .0006, q(x, z) + .0026, z), (x + .0012, q(x, z + .0058) - .0004, z + .0058)], .0015, n=5) for x, z in S]), ('#e2cf9c', '#9c8856'), ink=.35)
    tie = lambda p, d, r, n=1: [ringy((0, 0, 0), r, .0025, 'x', 18).move((k - (n - 1) / 2) * .0046, 0, 0).rot('y', np.degrees(np.arctan2(-d[1], d[0]))).move(*p) for k in range(n)]; b.cord(add(tie((-.0880, .0145, .0415), (-.030, .020), .0092) + tie((-.0910, .0135, -.0375), (-.032, -.016), .0092) + tie((.063, .0195, .0150), (.042, .008), .0150, 4)), ('#d6be84', '#907a4a')); d = A((.98, 0, .19)); P0 = A((.070, .0195, .0165)); b.bone(sweep(smooth_path([P0, P0 + d * .022, P0 + d * .040 + (0, .002, 0)], 6), circle(18), np.interp(np.linspace(0, 1, 13), [0, .74, .78, 1], [.0098, .0088, .0112, .0106])), ('#ece0bc', '#a08c5e'), shine=.6); b.wood(turned([(.0066, 0), (.0058, .010), (.0090, .013), (.0082, .021), (.0001, .022)], 0, 16).rot('y', -11).move(*(P0 + d * .039 + (0, .002, 0))), ('#8a6440', '#553a22'), 3, .4)
    b.leather(sweep(smooth_path([(.058, .034, .020), (.050, .020, .050), (.020, .0036, .076), (-.040, .0036, .084), (-.092, .0036, .074), (-.108, .0040, .056)], 7), [(-1, -.3), (1, -.3), (1, .3), (-1, .3)], .0052, up=(0, 1, 0)), ('#6a4a34', '#402a1c')); b.pool((.122, .010), (.0100, .0060), '#6a141c', 3, .06); sit(b)


@model('fl_salts', turn=-22)
def _(b):
    """a jar of smelling salts gone over on its side: coarse white crystals run out of its mouth, the glass stopper lies beside them"""
    y = .0345; q = rng(5); K = []
    for _ in range(120): x = q.uniform(-.066, .030); h = .004 + .034 * q.random() ** 1.3 * np.clip((.040 - x) / .06, .35, 1); zmax = np.sqrt(max(0, .0290 ** 2 - (h - y) ** 2)); e = q.uniform(.0060, .0105, 3); K.append(rbox(*e, .0008, crease=.95).rot('y', q.random() * 90).rot('x', q.random() * 60).move(x, h, q.uniform(-1, 1) * max(zmax - .005, 0)))
    c = ('#f4f6f8', '#b4c0cc'); b.add(add(K), 'sheet', *c, (0, 0, 0, .15), shine=.5, ink=.5); b.glass(turned([(.0001, -.076), (.030, -.075), (.0340, -.068), (.0342, .012), (.0300, .026), (.0215, .033), (.0210, .042), (.0262, .044), (.0262, .050), (.0205, .051)], y, 46, cap=False), '#cfe0e4', .14); b.cloth(turned([(.0348, -.052), (.0352, -.050), (.0352, -.014), (.0348, -.012)], y, 46, cap=False), ('#4a6296', '#2a3a5c'), 900, .1); b.paint(add([ringy((x, y, 0), .0354, .0010, 'x', 44) for x in (-.047, -.017)]), '#c8b070', ink=0); W = lambda a0, x0, x1, r_: b.paint(tube(np.array([(x0 + (x1 - x0) * s, y + np.cos(a0) * .0348, -np.sin(a0) * .0348) for s in np.linspace(0, 1, 9)]), np.sin(np.linspace(.1, 3.04, 9)) * r_, 5), '#ffffff', ink=0); W(.42, -.010, .016, .0018); W(.42, -.072, -.055, .0014)
    S = [rbox(*(q.uniform(.0062, .0110, 3)), .0008, crease=.95).rot('y', q.random() * 90).rot('z', q.random() * 24).move(x, .0044 + yy, z) for x, z, yy in ((.036, -.002, .016), (.046, .008, .006), (.048, -.008, .008), (.056, .002, .003), (.060, -.012, 0), (.066, .010, 0), (.072, -.002, 0), (.058, .022, 0), (.080, -.018, 0), (.050, -.022, 0), (.088, .006, 0))]; b.add(add(S), 'sheet', *c, (0, 0, 0, .15), shine=.5, ink=.6); b.grains([(.040, 0, 0), (.070, 0, -.002)], (.012, .015), .004, c, 50, .0014, 4); b.gem(add([lathe([(.0001, 0), (.0135, .001), (.0150, .018), (.0205, .021), (.0225, .030), (.0170, .039), (.0001, .041)], 8, crease=.98)]).rot('z', 80).rot('y', 30).move(.034, .0190, -.054), '#dfeaf0', .12, shine=1.6); sit(b)


@model('fl_acid', stands=True, turn=6)
def _(b):
    b.stone(plate(tk.ragged([(-.066, -.046), (.062, -.050), (.068, .038), (-.058, .044)], .012, .003, 4), .010, .002).place((0, 0, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)), ('#56565c', '#38383e')); b.add(box(-.031, .031, .013, .046, -.025, .025, .004), 'glass', '#7ed41e', None, (.75,), shine=.8); b.glass(add([box(-.036, .036, .010, .066, -.030, .030, .007, (3, 3, 3)), lathe([(.013, .064), (.011, .070), (.011, .082), (.015, .085)], 24)]), '#9aa8a0', .16, shine=.35); b.glass(lathe([(.010, .080), (.012, .086), (.016, .092), (.012, .100), (.0001, .103)], 20), '#a8b2ae')
    b.glow(add([curl([(.018, .040, -.0312), (.021, .024, -.0325), (.020, .012, -.0335)], .0040, .0050, 8), ball(.020, .0030, .012, 20, .002, 3).move(.022, .0105, -.042), ball(.007, .002, .005, 12).move(.046, .0100, -.044)]), '#8ee028', .95)


@model('fl_blast', turn=20, size=1.02)
def _(b):
    """a powder keg no longer than a hand, on its side, wedged by a splinter; the fuse goes in at the bung"""
    y = .0425; b.wood(turned([(.0001, -.050), (.030, -.050), (.033, -.048), (.0395, -.020), (.0405, 0), (.0395, .020), (.033, .048), (.030, .050), (.029, .045), (.0001, .045)], y, 15, crease=.985), ('#96522c', '#5a2f18'), 3, .3); b.iron(add([turned([(r - .001, x - .0055), (r + .0024, x - .0055), (r + .0026, x + .0055), (r - .001, x + .0055)], y, 36) for x, r in ((-.040, .0352), (-.018, .0396), (.018, .0396), (.040, .0352))]), .25, ('#8b8f9a', '#7a4630'), .4)
    p = lambda x, a, o=.0012: (x, y + np.cos(a) * (.0402 + o), -np.sin(a) * (.0402 + o)); X = lambda s: tube([p(-.0105, .62 + s * .24), p(0, .62), p(.0105, .62 - s * .24)], .0036, 6); b.paint(add([X(1), X(-1)]), '#c2281c'); b.wood(lathe([(.0072, -.002), (.0068, .007), (.0001, .008)], 14).move(0, y + .0400, .003), ('#b88d58', '#7a5830'), 3, .3); b.cord(rope([(0, y + .046, .003), (.004, y + .060, .001), (.018, y + .066, -.004), (.030, y + .060, -.008), (.036, y + .064, -.010)], .0040, 4), ('#cdbb8a', '#8a764a')); burn(b, (.036, y + .064, -.010), .044, 1.0); b.wood(Mesh([(-.020, 0, -.046), (.022, 0, -.050), (.022, 0, -.020), (-.020, 0, -.018), (-.020, .010, -.018), (.022, .012, -.020)], [(0, 1, 5), (0, 5, 4), (1, 2, 5), (2, 3, 4), (2, 4, 5), (0, 4, 3)], crease=.98), ('#8a6036', '#553a20'), 2, .2)


@model('fl_frost', turn=14)
def _(b):
    """a stoppered phial of cold: the glass clear along its middle, blue light in it, furred white at both ends, ice grown out of its foot in one leaning cluster"""
    y = .0235; b.add(turned([(.0001, -.052), (.0150, -.051), (.0158, .034), (.0001, .036)], y, 24), 'glass', '#7cd0f0', None, (.62,), shine=1.0, ink=.3); b.glass(turned([(.0001, -.062), (.0150, -.061), (.0212, -.054), (.0216, .040), (.0150, .050), (.0145, .060), (.0185, .062), (.0185, .067)], y, 36), '#cfeaf4', .14); b.bone(turned([(.0138, .058), (.0158, .070), (.0178, .078), (.0170, .092), (.0001, .093)], y, 18, wear=.001), ('#c2955c', '#80603a')); q = rng(4)
    from scipy.spatial import ConvexHull
    def cry(o, d, l, r): d = A(d, float); d /= np.linalg.norm(d); u = np.cross(d, (.2, 1, .1)); u /= np.linalg.norm(u); v = np.cross(d, u); a0 = q.random() * 6; R = [A(o) + (u * np.cos(a0 + k * TAU / 6) + v * np.sin(a0 + k * TAU / 6)) * r * q.uniform(.85, 1.1) + d * h for h in (-.004, l * .72) for k in range(6)]; P = np.array(R + [A(o) + d * l + u * r * .3]); P[:, 1] = np.maximum(P[:, 1], .0003); return Mesh(P, ConvexHull(P).simplices, crease=.99)
    b.gem(add([cry(o, d, l, r) for o, d, l, r in (((-.054, .010, -.012), (-.75, .10, -.70), .046, .0090), ((-.058, .012, .004), (-1, .22, -.10), .054, .0100), ((-.050, .012, .016), (-.70, .30, .75), .040, .0082), ((-.040, .008, -.020), (-.25, .06, -1), .032, .0072), ((-.060, .006, -.004), (-.95, -.02, -.38), .030, .0060), ((-.046, .022, .002), (-.55, .85, -.10), .030, .0066))]), '#c6e8f6', .32, shine=1.2)
    k = lambda p: np.hypot(p[..., 1] - y, p[..., 2]); fu = lambda x0, x1, s: surfy(lambda p: np.maximum(np.abs(k(p) - .0215) - .0030 - .0036 * noise(p * 90, s) - .0018 * noise(p * 240, s + 1), np.maximum(x0 - p[..., 0] - .009 * noise(p * 110, s + 2), p[..., 0] - x1 - .011 * noise(p * 110, s + 3) + .008 * np.sin(np.arctan2(p[..., 2], p[..., 1] - y) * 3))), (-.074, -.002, -.030), (.070, .052, .030), .0021); b.add(add([fu(-.066, -.040, 3), fu(.034, .050, 7)]), 'sheet', '#f4f9fc', '#bcd0dc', (0, 0, 0, .3), shine=.4, ink=.35); W = lambda a0, x0, x1, r_: b.paint(tube(np.array([(x0 + (x1 - x0) * s, y + np.cos(a0) * .0222, -np.sin(a0) * .0222) for s in np.linspace(0, 1, 9)]), np.sin(np.linspace(.1, 3.04, 9)) * r_, 5), '#ffffff', ink=0); W(.25, -.034, .028, .0018); W(.60, -.026, .006, .0009); b.grains([(-.070, 0, -.030), (-.090, 0, -.004)], .012, .0008, ('#f4f9fc', '#c4d6e0'), 30, .0014, 3, ragged=.8); sit(b)


@model('fl_iron', turn=16, size=1.03)
def _(b):
    """ironbark steeped in spirits: a flat-sided bottle on its side, splints of the grey bark lashed over half of it, the amber showing between"""
    y = .031; b.add(turned([(.0001, -.066), (.0255, -.065), (.0265, .012), (.0001, .014)], y, 30), 'glass', '#c08428', None, (.24,), shine=1.0); b.glass(turned([(.0001, -.074), (.027, -.073), (.0305, -.067), (.0305, .020), (.019, .036), (.0120, .044), (.0120, .076), (.0155, .078), (.0155, .084)], y, 36), '#b4aa84'); b.bone(turned([(.0118, .074), (.0150, .088), (.0160, .106), (.0001, .108)], y, 18, wear=.001), ('#c2955c', '#80603a')); R = .0315
    for k, (a0, x0, x1, w) in enumerate(((-82, -.072, .022, .0120), (-46, -.064, .032, .0125))):       # each splint bent to the glass, its ends broken
        n = 30; q = rng(k + 3); e0, e1 = q.normal(size=7) * .0035, q.normal(size=7) * .0045; U = np.linspace(-1, 1, 7); g = np.zeros((n, 7, 3))
        for i in range(n):
            for j, u in enumerate(U): f = i / (n - 1); a = np.radians(a0) + u * w / R; r_ = R + .0058 + .0022 * np.abs(np.sin(j * 1.9 + k)) + .0011 * np.sin(i * .7 + j); g[i, j] = ((x0 + e0[j]) * (1 - f) + (x1 + e1[j]) * f, y + np.cos(a) * r_, np.sin(a) * r_)
        m = grid(lambda s, v: tuple(np.moveaxis(g[(s * (n - 1)).round().astype(int), (v * 6).round().astype(int)], -1, 0)), n, 7); m.T = np.stack([m.V[:, 0], m.V[:, 2] * 1.3, m.V[:, 1]], 1); b.wood(thick(m, .0060), ('#a09a92', '#6a645e'), 2.4, .1)
    r = R + .0150; ro = lambda a: R + .0030 + .0125 * np.clip(1.6 - np.abs(np.angle(np.exp(1j * (a - np.radians(-64))))) / np.radians(40), 0, 1); b.cord(add([tube([(x + .0010 * np.sin(a * 2), max(y + np.cos(a) * ro(a), .0028), np.sin(a) * ro(a)) for a in np.linspace(0, TAU, 48)], .0032, 7) for x in (-.056, -.049, -.002, .005)] + [ball(.0058, n=10).move(-.052, y + r * .60, -r * .82), curl([(-.052, y + r * .60, -r * .84), (-.058, y + .010, -r * 1.12), (-.066, .004, -r * 1.25)], .0028, .0022, 6)]), ('#e0c078', '#9c7c40')); sit(b)


@model('fl_rage', turn=-8, size=1.04)
def _(b):
    t = np.linspace(0, 1, 34); a = np.radians(172 + 196 * t); R = .060 - .006 * t; P = np.stack([-.004 + np.cos(a) * R, .034 - .022 * t, .020 + np.sin(a) * R * .9], 1); m = tube(P, .0290 * (1 - t) ** .75 + .0045 + .0010 * np.sin(t * 70), 18); b.bone(m, ('#b59a62', '#6c5430'))
    d = P[0] - P[2]; d /= np.linalg.norm(d); an = np.degrees(np.arctan2(-d[2], d[0])); L = lambda q: q.rot('z', -90).rot('y', an).move(*(P[0])); b.brass(L(lathe([(.0315, -.008), (.0350, -.006), (.0352, .008), (.0330, .011), (.0300, .009)], 34, cap=False)), .1); b.add(L(ball(.0300, .011, .0300, 22, .004, 3).move(0, .008, 0)), 'sheet', '#f4ead0', '#c8b488', (0, 0, 0, .15), shine=.3)
    b.brass(tube(P[-5:] + 0, [.0072, .0070, .0066, .0080, .0062], 12), .1); b.brass(ball(.0085, n=12).move(*P[-1]), .1); b.verdigris(add([ringy((0, 0, 0), .0255, .0030, 'x', 24).rot('y', -np.degrees(a[13]) - 90).move(*P[13])]), .4); e = P[0] + d * .012; b.gem(add([curl([e + (0, .010, -.020), e + (-.004, -.010, -.030), e + (-.010, .004 - e[1], -.040)], .0040, .0046, 8), ball(.016, .0024, .010, 16).move(e[0] - .014, .0015, e[2] - .046)]), '#d8901c', .30)


@model('fl_steam', turn=16)
def _(b):
    """a copper steam bottle on its side: riveted bands, a round gauge glass, a spoked valve wheel at its neck, and a thread of steam from the cock"""
    y = .0365; cu = ('#d08a62', '#7c4632'); br = ('#d2aa50', '#7e6030'); b.copper(turned([(.0001, -.080), (.026, -.079), (.0330, -.073), (.0345, -.060), (.0345, .018), (.0310, .034), (.0200, .046), (.0135, .050), (.0125, .066)], y, 44), cu, shine=1.0); b.add(add([split(turned([(.0349, x0), (.0349, x1)], y, 44, cap=False), lambda v: noise(v * 60, 4) - .10 + .4 * noise(v * 160, 5))[1] or Mesh(np.zeros((3, 3)), [(0, 1, 2)]) for x0, x1 in ((-.076, -.062), (.010, .020))]), 'stone', '#6fa08e', '#456a5e', (0, .3, 0), shine=.1, ink=.15)
    b.brass(add([turned([(.0340, x - .0045), (.0368, x - .0040), (.0368, x + .0040), (.0340, x + .0045)], y, 44) for x in (-.060, .012)] + [turned([(.0120, .058), (.0158, .060), (.0158, .068), (.0120, .070)], y, 24)]), 0, br); b.brass(add([ball(.0024, n=8).move(x, y + np.cos(a) * .0370, np.sin(a) * .0370) for x in (-.060, .012) for a in np.arange(-2.4, 1.0, .42)]), 0, ('#e8cc84', '#8e6e34'), ink=.5)
    d = A((0, .74, -.67)); g = lambda m: m.rot('x', -42).move(-.024, y + d[1] * .0345, d[2] * .0345); b.brass(g(lathe([(.0150, -.004), (.0165, .000), (.0165, .0035), (.0128, .0050)], 30, cap=False)), 0, br); b.add(g(lathe([(.0135, .0030), (.0001, .0050)], 26)), 'glass', '#a9d6e4', None, (.35,), shine=1.6, gloss=30, ink=.3); b.paint(g(add([tube([(-.0010, .0054, -.0020), (.0072, .0042, .0062)], [.0011, .0004], 5)] + [tube([(np.cos(a) * .0095, .0044, np.sin(a) * .0095), (np.cos(a) * .0120, .0036, np.sin(a) * .0120)], .0005, 4) for a in np.radians(np.arange(-30, 215, 35))])), '#2a1c14', ink=0)
    b.brass(turned([(.0052, .066), (.0052, .092)], y, 12), 0, br); wh = add([ringy((0, 0, 0), .0225, .0040, 'x', 30)] + [tube([(0, 0, 0), (0, np.cos(a) * .0225, np.sin(a) * .0225)], .0026, 7) for a in np.radians(np.arange(20, 380, 72))] + [ball(.0065, n=12)]); b.iron(wh.rot('z', 14).move(.090, y, 0), .25, ('#a4584a', '#6a3428'), .3)
    b.leather(curl([(-.066, y + .010, .030), (-.052, y + .012, .054), (-.010, y + .010, .056), (.010, y + .008, .030)], .0056, n=10), ('#7a5840', '#4a3426')); b.brass(curl([(.034, y + .022, -.012), (.042, y + .030, -.022), (.052, y + .028, -.032)], .0052, .0066, 10), 0, br); n0 = len(b.parts)
    for k, (P, r_) in enumerate((([(.054, y + .029, -.034), (.066, y + .040, -.046), (.062, y + .056, -.056), (.078, y + .070, -.062), (.074, y + .088, -.070)], (.0030, .0090)), ([(.058, y + .032, -.038), (.074, y + .040, -.050), (.088, y + .046, -.060), (.092, y + .060, -.068)], (.0022, .0065)))): b.nofit.append(len(b.parts)); b.glass(curl(P, r_[0], r_[1], 10), '#e4e8e6', .34, ink=0, shine=0, own=.35)
