"""Parts of a house: walls that remember their openings, windows with the room behind them, doors hung on their straps, roofs."""
from kit import *
from props import *
FRONT = ((1, 0, 0), (0, 0, -1))
class Wall:
    def __init__(s, b, mat, poly, o=(0, 0, 0), eu=(1, 0, 0), n=(0, 0, -1), depth=.42, seed=None, p1=.55, p2=0, reveal=None, top=None, col=(1, 1, 1), house=None): s.b = b; s.pl = Plane(b, o, eu, n); s.mat = mat; s.poly = poly; s.h = []; s.depth = depth; s.seed = seed; s.p1 = p1; s.p2 = p2; s.rev = reveal; s.top = top; s.col = col
    def hole(s, h): s.h.append(h); return h
    def done(s): return s.pl.wall(s.mat, s.poly, s.h, s.depth, s.rev, p1=s.p1, p2=s.p2, seed=s.seed, top=s.top, col=s.col)
    def at(s, u, v, off=0): return s.pl.P(u, v, off)
def inside(fn):
    def g(b, *a, **k):
        h = S.house; S.house = h % 100 + 100
        try: return fn(b, *a, **k)
        finally: S.house = h
    return g
@inside
def room(b, pl, u, v0, w, h, d=1.9, wall='#a07a50', seed=1, light=1.0, what=None, lampat=None, floor=None, warm='#ffae5c', reach=None):
    """the lit room behind a window, set back behind its glass: walls, a candle, and what stands between it and us"""
    P = lambda x, y, z: pl.P(u + x, y, -z); x0, x1 = -w / 2 - .55, w / 2 + .55; y0, y1 = v0 - .35 if floor is None else floor, v0 + h + .35; z0 = .44; pid = S.part('PAINT', 1, wall, 1, seed=seed); fl = S.part('PLANK', 1, '#5a4430', .16)
    quad(b, pid, P(x0, y0, z0 + d), P(x1, y0, z0 + d), P(x1, y1, z0 + d), P(x0, y1, z0 + d)); quad(b, pid, P(x0, y0, z0), P(x0, y0, z0 + d), P(x0, y1, z0 + d), P(x0, y1, z0)); quad(b, pid, P(x1, y0, z0), P(x1, y0, z0 + d), P(x1, y1, z0 + d), P(x1, y1, z0)); quad(b, fl, P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z0 + d), P(x0, y0, z0 + d)); quad(b, S.part('PLANK', 1, '#4a3626', .2), P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z0 + d), P(x0, y1, z0 + d))
    for k in range(3): a = P(x0, y1 - .06, z0 + .3 + k * d * .32); e = P(x1, y1 - .06, z0 + .3 + k * d * .32); beam(b, a, e, .11, .12, '#3e2c1e', line=2)
    lp = lampat or (w * .2 * (1 if seed % 2 else -1), v0 + h * .42, z0 + d * .55); 
    if light: S.lamp(b.W(P(*lp)), warm, reach or max(3.2, 2.6 + h), 1.5 * light, 0, .05)
    r = rng(seed); what = what if what is not None else ['shelf', 'curtain', 'candle', 'herbs', 'figure', 'crucifix', 'shelf', 'candle'][seed % 8]
    if what in ('candle', 'shelf', 'herbs'):
        y = v0 + .10; box(b, None, P(-w * .5, y - .05, z0 + .30), P(w * .5, y, z0 + .62), OAK, 'TIMBER', line=2, axes=None)
        candle(b, P(lp[0], y, z0 + .42), .16, .022, lamp=False)
        if seed % 3: pot(b, P(-lp[0] * 1.1, y, z0 + .45), .07, .14, ['#5a4634', '#4a5a58', '#7a4a34'][seed % 3])
    if what == 'shelf':
        for q in (.42, .74):
            yy = v0 + h * q; box(b, None, P(-w * .55, yy - .03, z0 + d - .28), P(w * .55, yy, z0 + d), OAK, 'TIMBER', line=2); x = -w * .5
            while x < w * .48:
                k = r.random(); ww = .035 + .03 * r.random(); hh = .10 + .12 * r.random()
                if k < .7: box(b, None, P(x, yy, z0 + d - .22), P(x + ww, yy + hh, z0 + d - .05), ['#6a2e24', '#3e4a34', '#5a4630', '#2e3c50', '#8a7448'][int(r.integers(5))], 'PAINT', line=1)
                else: pot(b, P(x + .05, yy, z0 + d - .14), .045, .10, ['#7a5a3a', '#5a6a62', '#8a8068'][int(r.integers(3))]); ww = .10
                x += ww + .012
    if what == 'herbs':
        for k in range(4): x = -w * .4 + k * w * .26; rope(b, [P(x, y1 - .1, z0 + .5), P(x, v0 + h - .02, z0 + .5)], .005); leafclump(b, P(x, v0 + h - .18, z0 + .5), .10, 26, seed + k, '#6a6a3c', .09, 1.6, None)
    if what == 'curtain':
        for sg in (-1, 1):
            n = 9; T = []; U = []
            for i in range(n):
                f = lambda j: (sg * (w * .52 - w * .30 * j / n), .035 * math.sin(j * 1.9 + seed)); (a, za), (e, ze) = f(i), f(i + 1); pin = lambda x: x * (.86 if abs(x) < w * .5 else 1); T += [(P(a, v0 + h + .05, z0 + .10 + za), P(e, v0 + h + .05, z0 + .10 + ze), P(pin(e), v0 + .02, z0 + .12 + ze)), (P(a, v0 + h + .05, z0 + .10 + za), P(pin(e), v0 + .02, z0 + .12 + ze), P(pin(a), v0 + .02, z0 + .12 + za))]; U += [((a, 0), (e, 0), (e, h)), ((a, 0), (e, h), (a, h))]
            b.add(S.part('CLOTH', 2, ['#7a3a2a', '#5a6048', '#8a7450', '#3e4a60'][seed % 4], seed=seed), T, U, L=None)
    if what == 'crucifix': beam(b, P(0, v0 + h * .32, z0 + d - .05), P(0, v0 + h * .82, z0 + d - .05), .05, .04, '#2e2018', up=(0, 0, 1), line=2); beam(b, P(-w * .16, v0 + h * .66, z0 + d - .05), P(w * .16, v0 + h * .66, z0 + d - .05), .05, .04, '#2e2018', line=2); candle(b, P(w * .3, v0 + .06, z0 + .5), .15, .02, lamp=False)
    if what == 'figure': figure(b, P(-w * .10, v0 - .62 if h < 2 else v0, z0 + .95), h=1.62, seed=seed, face=pl)
def figure(b, p, h=1.62, seed=1, face=None, col='#4a3a2c'):
    """somebody up late: a hooded back or a bent head against the light"""
    def f(P): e = smin(cap3(P, (0, .2, 0), (0, h * .62, 0), .24, .21), ell(P, (0, h * .74, 0), (.25, .13, .16)), .1); e = smin(e, ell(P, (.02, h * .90, -.03), (.115, .15, .13)), .05); return e
    sdf(b, lambda P: f(P - V(p)), V(p) + A(-.42, 0, -.4), V(p) + A(.42, h * 1.1, .4), .04, 'SACK', col, seed=seed)
def glass(b, pl, h, kind=0, glow=.30, col='#ffc476', off=-.20, mat='GLASS'): p = S.part(mat, 1, col, kind, .3, glow); flat(b, p, h, pl.P(0, 0, off), pl.eu, pl.ev)
def window(w, u, v, ww, hh, shape='rect', kind=0, ring=.22, col='#a89c84', lit=1.0, what=None, seed=1, sill=True, stone=True, mull=True, off=.03, d=1.9, wall='#a07a50', deep=True, glow=.30, wood=False, rm=True, n=9):
    b, pl = w.b, w.pl; o = outline(u, v, ww, hh, shape); w.hole(o); glass(b, pl, o, kind, glow if lit else .0, '#ffc476' if lit else '#6a7a8c')
    if stone: arch_stones(pl, u, v, ww, hh, shape, ring, off, col, n, seed, jh=.30)
    if stone and shape == 'rect': pl.block(u - ww / 2 - ring * 1.2, u + ww / 2 + ring * 1.2, v + hh, v + hh + ring * 1.05, -.12, off + .012, tuple(np.array(hexc(col)) * .95), ch=.02, seed=seed)
    if wood:   # an oak frame pegged into the plaster
        c = DARKOAK; beam(b, pl.P(u - ww / 2 - .10, v + hh + .05, .0), pl.P(u + ww / 2 + .10, v + hh + .05, .0), .14, .11, c); [beam(b, pl.P(u + sg * (ww / 2 + .045), v - .02, .0), pl.P(u + sg * (ww / 2 + .045), v + hh + .02, .0), .13, .10, c, up=pl.eu) for sg in (-1, 1)]
    if sill:
        if wood: beam(b, pl.P(u - ww / 2 - .16, v - .05, .04), pl.P(u + ww / 2 + .16, v - .05, .04), .24, .09, OAK)
        else: pl.block(u - ww / 2 - ring * 1.1, u + ww / 2 + ring * 1.1, v - .12, v, -.20, off + .06, tuple(np.array(hexc(col)) * .98), ch=.02, seed=seed + 1)
    if mull:   # the mullion and its bars
        c = DARKOAK if (wood or shape == 'rect') else col; mt = 'TIMBER' if (wood or shape == 'rect') else 'DRESSED'; tk = .055 if mt == 'TIMBER' else .075
        if mt == 'TIMBER': beam(b, pl.P(u, v, -.18), pl.P(u, v + hh, -.18), .07, tk, c, up=pl.eu, line=2); beam(b, pl.P(u - ww / 2, v + hh * .55, -.18), pl.P(u + ww / 2, v + hh * .55, -.18), .06, tk, c, line=2)
        else: pl.block(u - tk / 2, u + tk / 2, v, v + hh * (.98 if shape == 'pointed' else .99), -.26, -.13, col, ch=.02, seed=seed + 2)
    if lit and rm: room(b, pl, u, v, ww, hh, d, wall, seed, lit, what)
    elif rm: quad(b, S.part('DARK', 0, '#0a0a0e'), pl.P(u - ww, v - .3, -.6), pl.P(u + ww, v - .3, -.6), pl.P(u + ww, v + hh + .3, -.6), pl.P(u - ww, v + hh + .3, -.6))
def tracery(b, pl, u, v, ww, hh, col='#a89c84', off=-.17, seed=1, lights=2):
    """stone tracery in a pointed head: lights with cusped heads, a foiled ring over them"""
    R = ww * .95; vs = v + hh - math.sqrt(R * R - (R - ww / 2) ** 2); t = .05; P = lambda x, y: pl.P(u + x, y, off); pid = lambda: S.part('DRESSED', 2, col, seed=S.nseed)
    lw = ww / lights
    for i in range(1, lights): x = -ww / 2 + i * lw; tube(b, [P(x, v), P(x, vs + .02)], .045, 'DRESSED', col, 2, 6, pid=pid())
    for i in range(lights): c = -ww / 2 + (i + .5) * lw; r = lw * .5; a = np.linspace(0, math.pi, 13); tube(b, [P(c + r * math.cos(x), vs - .02 + r * 1.15 * math.sin(x) ** .8) for x in a], .038, 'DRESSED', col, 2, 6, pid=pid(), caps=False)
    cy = vs + ww * .47; r = ww * .165; tube(b, [P(r * math.cos(x), cy + r * math.sin(x)) for x in np.linspace(0, 6.283, 20)], .036, 'DRESSED', col, 2, 6, pid=pid(), caps=False)
    for k in range(4): x = k * math.pi / 2 + .785; tube(b, [P(r * math.cos(x - .5), cy + r * math.sin(x - .5)), P(r * .45 * math.cos(x), cy + r * .45 * math.sin(x)), P(r * math.cos(x + .5), cy + r * math.sin(x + .5))], .022, 'DRESSED', col, 1, 5, pid=pid(), caps=False)
    if v + hh > cy + r: tube(b, [P(0, cy + r), P(0, v + hh)], .035, 'DRESSED', col, 1, 5, pid=pid())
    y = v + hh * .30
    while y < vs - .1: tube(b, [P(-ww / 2, y), P(ww / 2, y)], .012, 'IRON', line=1, n=5); y += hh * .20
def leaf(b, pl, u, v0, w, h, shape, side, wd, swing, depth=.34, seed=1, col='#5a4330', straps=(.18, .72), hinge_u=None, thick=.065, studs=True):
    """a door leaf hung on its straps: side -1 at the left jamb, 1 at the right; swung open into the house"""
    g = Polygon(outline(u, v0, w - .03, h - .03, shape)); hx = u + side * (w / 2 - .02); cut = shapely.box(hx if side < 0 else hx - wd, v0 - 1, hx + wd if side < 0 else hx, v0 + h + 1); g = g.intersection(cut); o = pl.P(hx, v0, -depth); eu = np.array(pl.eu); inn = -np.array(pl.n); a = math.radians(swing); ax = eu * math.cos(a) * 1.0 - side * inn * math.sin(a) * (1 if side else 1)
    if side < 0: ax = eu * math.cos(a) + inn * math.sin(a)
    else: ax = eu * math.cos(a) - inn * math.sin(a)
    n = np.cross(ax, (0, 1, 0)); n = n if np.dot(n, pl.n) > 0 else -n; g = shapely.affinity.translate(g, -hx, -v0); L = Plane(b, o, ax, n); pid = S.part('PLANK', 3, col, .15, 0, h * .5 if studs else 0, seed=seed); L.slab(pid, g, -thick / 2, thick / 2); s = -side
    for t in straps:
        for f in (1, -1):
            y = h * t; Lw = wd * .82; st = Polygon([(0, y - .035), (s * Lw * .8, y - .022), (s * Lw * .86, y - .07), (s * Lw * .92, y - .02), (s * Lw, y), (s * Lw * .92, y + .02), (s * Lw * .86, y + .07), (s * Lw * .8, y + .022), (0, y + .035)]).buffer(0); ip = S.part('IRON', 2); q = Plane(b, L.P(0, 0, f * thick / 2), ax, np.array(n) * f); q.slab(ip, st, 0, .012)
            for k in range(4): c = q.P(s * Lw * (.12 + .2 * k), y, .012); lathe(b, c, [(.001, -.012), (.013, 0), (.001, .012)], 'IRON', n=6, line=1)
    c = L.P(s * wd * .84, h * .42, thick / 2 + .03); tube(b, [np.array(c) + np.array(ax) * .055 * math.cos(x) + A(0, .055, 0) * math.sin(x) for x in np.linspace(0, 6.283, 14)], .009, 'IRON', line=2, n=5, caps=False)
def doorway(w, u, dw, dh, shape='round', col='#a89c84', ring=.26, n=11, seed=1, off=.05, leaves=0, swing=75, hinge=None, lcol='#5a4330', jamb=True, longshort=True, stone=True):
    b, pl = w.b, w.pl; o = outline(u, 0, dw, dh, shape); w.hole(o)
    if stone: arch_stones(pl, u, 0, dw, dh, shape, ring, off, col, n, seed, jamb, longshort=longshort)
    if leaves == 2: [leaf(b, pl, u, .02, dw, dh, shape, s, dw / 2 - .02, swing, seed=seed + s, col=lcol) for s in (-1, 1)]
    if leaves == 1: leaf(b, pl, u, .02, dw, dh, shape, hinge or 1, dw - .05, swing, seed=seed, col=lcol)
def roof(b, w, h, rise, z0, z1, mat='SLATE', ov=.42, of=.45, moss=.12, seed=1, sag=.12, thick=.12, verge='board', col=(1, 1, 1), rcol=None, sw=.30, sh=.26, vcol=DARKOAK, purlins=True, ob=.3):
    """two slopes over a gabled house, the ridge sagging between its trusses, boards and purlins showing under the verge"""
    t = rise / w; L = math.hypot(w + ov, (w + ov) * t); a, e = z0 - of, z1 + ob
    for sg in (-1, 1):
        o = (sg * (w + ov), h - ov * t + thick, a); ev = (-sg * (w + ov), (w + ov) * t, 0); slates(b, o, (0, 0, 1), ev, [(0, 0), (e - a, 0), (e - a, L), (0, L)], mat, sw, sh, moss, seed=seed * 7 + sg, col=col)
        quad(b, S.part('PLANK', 2, '#33251a', .17), (sg * (w + ov), h - ov * t + .0, a + .02), (0, h + rise, a + .02), (0, h + rise, z0 + .2), (sg * (w + ov), h - ov * t, z0 + .2), [(0, 0), (0, L), (of, L), (of, 0)])   # the soffit out to the verge
        if verge == 'board': beam(b, (sg * (w + ov + .02), h - ov * t - .03, a), (0, h + rise - .01, a), .05, .26, vcol, up=unit(A(sg * t, 1, 0)), bow=.02)
        if verge == 'stone':
            n = int(L / .55); r = rng(seed + sg)
            for k in range(n): x = lambda q: (sg * (w + .16) * (1 - q), h - .16 * t + (w + .16) * t * q + .10, 0); p0, p1 = A(*x(k / n)), A(*x((k + 1) / n - .012)); d = p1 - p0; m = unit(np.cross(d, (0, 0, 1))); m = m if m[1] > 0 else -m; c = tuple(np.array(hexc(vcol)) * (.8 + .4 * r.random())); box(b, None, (0, -.08, z0 - .10), (np.linalg.norm(d), .11 + .015 * r.random(), z0 + .34), c, axes=(unit(d), m, (0, 0, 1)), org=(p0[0], p0[1], 0), ch=.02, line=2, p1=.8)
        if purlins and verge == 'board':
            for q in (.33, .68): x = sg * w * (1 - q); y = h + rise * q - .11; beam(b, (x, y, a + .05), (x, y, z0 + .1), .13, .15, '#4a3524', line=2)
        for k in range(int((e - a) / .7)): mossclump(b, (sg * (w + ov - .1), h - (ov - .1) * t + thick + .05, a + .4 + k * .7 + .3 * math.sin(k * 5)), .10 + .06 * abs(math.sin(k * 3.3)), seed + k) if (k * 7 + seed) % 3 == 0 else None
    ridge(b, (0, h + rise + thick + .05, a - .02), (0, h + rise + thick + .05, e), .12, 'TILE' if mat == 'TILE' else 'DRESSED', rcol or ((1, .95, .9) if mat == 'TILE' else tuple(np.array(hexc('#5a5e66')))), .42, seed)
    zc, zl = (a + e) / 2, (e - a) / 2
def spire(b, c, r, y, rise, n, mat='SLATE', rot=None, moss=.15, seed=1, bell=.0, ov=0):
    """a many-sided spire: each face slated, lead rolls down the hips"""
    rot = math.pi / n if rot is None else rot; g = [(c[0] + r * math.cos(-math.pi / 2 + rot + k * 2 * math.pi / n), y, c[1] + r * math.sin(-math.pi / 2 + rot + k * 2 * math.pi / n)) for k in range(n)]; ap = A(c[0], y + rise, c[1])
    for k in range(n): p, q = A(*g[k]), A(*g[(k + 1) % n]); w = np.linalg.norm(q - p); m = (p + q) / 2; L = np.linalg.norm(ap - m); slates(b, p, q - p, ap - m, [(0, 0), (w, 0), (w / 2 + .01, L), (w / 2 - .01, L)], mat, .28, .25, moss, seed=seed * 11 + k); tube(b, [A(*g[k]) + (A(*g[k]) - A(c[0], y, c[1])) * .012 + A(0, .02, 0), ap + A(0, .02, 0)], [.055, .035], 'LEAD', n=7, line=2)
    b.add(S.part('PLANK', 2, '#2c2017', .16), [[g[k], g[(k + 1) % n], (c[0], y - .01, c[1])] for k in range(n)], [[(g[k][0], g[k][2]), (g[(k + 1) % n][0], g[(k + 1) % n][2]), (c[0], c[1])] for k in range(n)])
def gcross(b, p, h=1.5, w=.8, col='GOLD', r=.045):
    x, y, z = p; tube(b, [(x, y, z), (x + .01, y + h, z)], r, col, n=7); tube(b, [(x - w / 2, y + h * .64, z), (x + w / 2, y + h * .66, z)], r * .9, col, n=7); lathe(b, (x, y - .02, z), [(r * 1.2, 0), (r * 2.8, .10), (r * 2.8, .16), (r * 1.2, .26)], col, n=10)
    for q in ((x, y + h, z), (x - w / 2, y + h * .64, z), (x + w / 2, y + h * .66, z)): lathe(b, (q[0], q[1] - r * 1.9, q[2]), [(.001, 0), (r * 1.8, r * 1.1), (r * 1.9, r * 2.2), (.001, r * 3.8)], col, n=8, line=2)
def smoke(b, p, seed=1, n=9, h=5.0, warm=False, k=1.0): SMOKE.append((b.W(A(*p)), seed, n, h, warm, k))
SMOKE = []
def chimney(b, x0, x1, z0, z1, y1, mat='RUBBLE', seed=1, y0=0, pots=1, cap='#8c8272'):
    for o, eu, n, w in (((x0, 0, z0), (1, 0, 0), (0, 0, -1), x1 - x0), ((x1, 0, z0), (0, 0, 1), (1, 0, 0), z1 - z0), ((x0, 0, z1), (0, 0, -1), (-1, 0, 0), z1 - z0), ((x1, 0, z1), (-1, 0, 0), (0, 0, 1), x1 - x0)): Plane(b, o, eu, n).wall(mat, [(0, y0), (w, y0), (w, y1), (0, y1)], p1=.35, seed=seed + int(w * 10))
    box(b, None, (x0 - .09, y1 - .30, z0 - .09), (x1 + .09, y1 - .12, z1 + .09), cap, ch=.03); box(b, None, (x0 - .05, y1 - .02, z0 - .05), (x1 + .05, y1 + .12, z1 + .05), cap, ch=.03); q = (x1 - x0) / pots
    for k in range(pots): lathe(b, (x0 + q * (k + .5), y1 + .10, (z0 + z1) / 2), [(.17, 0), (.15, .10), (.14, .42), (.17, .46), (.17, .52), (.12, .52), (.11, .2)], 'PAINT', '#7a4a34', n=14, seed=seed + k)
    b.stain(((x0 + x1) / 2, y1 + .2, (z0 + z1) / 2), (.9, 1.6, .9), (.32, .31, .33), .85)
def side_walls(b, mat, w, h, z0, z1, seed, rise=0, holes=((), ()), p1=.55, back=True, depth=.42, rmat=None):
    out = []
    for sg, hs in ((-1, holes[0]), (1, holes[1])):
        q = Wall(b, mat, [(z0, 0), (z1, 0), (z1, h), (z0, h)], (sg * w, 0, 0), (0, 0, 1), (sg, 0, 0), seed=seed + sg + 2, p1=p1, depth=depth); out.append(q)
    if back: Wall(b, mat, [(-w, 0), (w, 0), (w, h), (0, h + rise), (-w, h)], (0, 0, z1), (1, 0, 0), (0, 0, 1), seed=seed + 9).done()
    return out
def buttress(b, x0, x1, z0, z1, stages, mat, seed=1, cap='#8f8674', facing=None):
    """stepped: [(height, set-back)...], each step weathered with a sloping stone"""
    y = 0; sx = 1 if facing is None else facing
    for i, (h, sb) in enumerate(stages):
        a0, a1, c0, c1 = x0, x1, z0, z1
        if facing == 'x+': a1 = x1 - sb
        elif facing == 'x-': a0 = x0 + sb
        elif facing == 'z-': c0 = z0 + sb
        for o, eu, n, w in (((a0, 0, c0), (1, 0, 0), (0, 0, -1), a1 - a0), ((a1, 0, c0), (0, 0, 1), (1, 0, 0), c1 - c0), ((a0, 0, c1), (0, 0, -1), (-1, 0, 0), c1 - c0)): pl = Plane(b, o, eu, n); pl.wall(mat, [(0, y), (w, y), (w, h), (0, h)], p1=.6, seed=seed + i * 3 + int(abs(n[0]) * 5)); 
        nx = stages[i + 1][1] if i + 1 < len(stages) else sb + .3; dn = nx - sb
        if facing == 'x+': q = [(a1 + .04, h - .02, c0 - .03), (a1 + .04, h - .02, c1 + .03), (a1 - dn, h + dn * 1.1, c1 + .03), (a1 - dn, h + dn * 1.1, c0 - .03)]
        elif facing == 'x-': q = [(a0 - .04, h - .02, c0 - .03), (a0 - .04, h - .02, c1 + .03), (a0 + dn, h + dn * 1.1, c1 + .03), (a0 + dn, h + dn * 1.1, c0 - .03)]
        else: q = [(a0 - .03, h - .02, c0 - .04), (a1 + .03, h - .02, c0 - .04), (a1 + .03, h + dn * 1.1, c0 + dn), (a0 - .03, h + dn * 1.1, c0 + dn)]
        pid = S.part('DRESSED', 2, cap, 0, .9); q = [A(*k) for k in q]; quad(b, pid, *q); lo = A(0, -.10, 0); [quad(b, pid, q[k], q[(k + 1) % 4], q[(k + 1) % 4] + lo, q[k] + lo) for k in range(4)]; y = h
def saint(b, p, h, yaw=0, seed=1, kind='book', col='#a69c86', hood=False, halo=True, res=None):
    """a carved saint, weather-worn: mantle over a long tunic with its folds falling, hands at the breast, an attribute"""
    q = Sub(b, p, yaw=yaw); r = rng(seed); f = r.random(6) * 6.3; s = h / 1.6; res = res or .03 * s
    def fn(P):
        P = P / s; x, y, z = P[..., 0], P[..., 1], P[..., 2]; t = np.clip(y / 1.24, 0, 1); a = np.arctan2(z, x * .8); rad = np.interp(t, [0, .05, .3, .62, .82, .93, 1], [.245, .235, .20, .188, .205, .175, .075]); fold = (.022 * np.sin(a * 9 + f[0] + 1.2 * np.sin(y * 2.2 + f[1])) + .012 * np.sin(a * 17 + f[2])) * np.interp(t, [0, .5, .85, 1], [1.25, .8, .25, 0]); body = (np.sqrt((x * .86) ** 2 + (z * 1.18) ** 2) - rad - fold) * .7; body = np.maximum(body, np.maximum(-y, y - 1.25) * .8)
        # the mantle's edge crossing from the right shoulder to the left hip
        d = (y - (.98 - .62 * (x + .22))) ; e = smin(body, np.maximum(np.abs(d) - .03, np.sqrt((x * .86) ** 2 + (z * 1.18) ** 2) - rad - .028) * .7, .02)
        for sg in (-1, 1): e = smin(e, cap3(P, (sg * .20, 1.10, 0), (sg * .215, .84, -.05), .075, .062), .05); e = smin(e, cap3(P, (sg * .215, .84, -.05), (sg * .045, .92, -.20), .060, .036), .03); e = smin(e, ell(P, (sg * .03, .93, -.215), (.040, .046, .036)), .015)
        nk = smin(cap3(P, (0, 1.12, .01), (0, 1.33, 0), .098, .070), ell(P, (0, 1.17, .012), (.175, .095, .11)), .05); return smin(e, nk, .05) * s
    sdf(q, fn, (-.36 * s, -.02 * s, -.36 * s), (.36 * s, 1.36 * s, .30 * s), res, 'STATUE', col, seed=seed)
    def hd(P):   # the head, cut finer: brow, sunk eyes, nose, the beard or the veil round it
        P = (P / s - A(0, 1.30, 0)) / 1.22; e = ell(P, (0, .105, 0), (.078, .108, .092)); e = smin(e, ell(P, (0, .045, -.030), (.052, .050, .058)), .02); e = smin(e, cap3(P, (-.036, .128, -.078), (.036, .128, -.078), .015, .015), .012); e = smin(e, cap3(P, (0, .122, -.086), (0, .080, -.108), .009, .017), .010)
        for sg in (-1, 1): e = smax(e, -ell(P, (sg * .031, .106, -.094), (.017, .012, .018)), .006); e = smin(e, ell(P, (sg * .040, .070, -.062), (.022, .020, .020)), .015)
        e = smax(e, -cap3(P, (-.020, .044, -.092), (.020, .044, -.092), .0055, .0055), .004)
        if hood: e = smin(e, smax(ell(P, (0, .11, .015), (.116, .146, .122)), -ell(P, (0, .088, -.085), (.073, .112, .088)), .012), .010); e = smin(e, ell(P, (0, -.055, .01), (.150, .075, .115)), .03)
        elif seed % 3 == 0: bd = ell(P, (0, .005, -.060), (.047, .080, .040)); e = smin(e, bd, .014); e = smin(e, ell(P, (0, .135, .028), (.088, .090, .080)), .01)
        else: hr = ell(P, (0, .110, .036), (.094, .126, .082)); hr = hr + .006 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 14 + P[..., 1] * 30); e = smin(e, hr, .010)
        return e * 1.22 * s
    sdf(q, hd, (-.21 * s, 1.17 * s, -.20 * s), (.21 * s, 1.64 * s, .20 * s), .011 * s * (1 if h < 1.8 else .9), 'STATUE', tuple(np.array(hexc(col)) * 1.06), 2, seed=seed)
    B = lambda *k: tuple(np.array(k) * s); st = lambda pts, rr, c=col: tube(q, [B(*k) for k in pts], rr * s, 'STATUE', c, 2, 7)
    if kind == 'staff': st([(.13, .0, -.24), (.12, .9, -.25), (.12, 1.62, -.22), (.17, 1.74, -.22), (.23, 1.68, -.22), (.21, 1.60, -.22)], .016)
    if kind == 'book': box(q, None, B(-.085, .90, -.30), B(.075, 1.10, -.245), col, 'STATUE', ch=.008)
    if kind == 'cross': st([(.05, .30, -.27), (.05, 1.50, -.26)], .019); st([(-.10, 1.28, -.26), (.20, 1.28, -.26)], .017)
    if kind == 'keys': st([(.0, .90, -.26), (.10, .60, -.29)], .017); tube(q, [B(-.02 + .05 * math.cos(a), .97 + .05 * math.sin(a), -.27) for a in np.linspace(0, 6.283, 12)], .012 * s, 'STATUE', col, 2, 6, caps=False); st([(.10, .60, -.29), (.17, .62, -.29)], .016); st([(.085, .66, -.285), (.14, .675, -.285)], .013)
    if kind == 'sword': st([(.0, .95, -.26), (.0, .10, -.28)], .020); st([(-.10, .97, -.26), (.10, .97, -.26)], .016); st([(0, .97, -.26), (0, 1.09, -.25)], .014)
    if kind == 'church': box(q, None, B(-.11, .90, -.34), B(.09, 1.02, -.22), col, 'STATUE', ch=.004); q.add(S.part('STATUE', 2, col), [[B(-.12, 1.02, -.35), B(.10, 1.02, -.35), B(-.01, 1.12, -.35)], [B(-.12, 1.02, -.35), B(-.01, 1.12, -.35), B(-.01, 1.12, -.21)], [B(-.12, 1.02, -.35), B(-.01, 1.12, -.21), B(-.12, 1.02, -.21)], [B(.10, 1.02, -.35), B(-.01, 1.12, -.35), B(-.01, 1.12, -.21)], [B(.10, 1.02, -.35), B(-.01, 1.12, -.21), B(.10, 1.02, -.21)]], None, L=None); box(q, None, B(-.10, 1.02, -.34), B(-.055, 1.20, -.29), col, 'STATUE', ch=.003)
    if kind == 'cup': lathe(q, B(0, .92, -.27), [(.03 * s, 0), (.012 * s, .02 * s), (.012 * s, .07 * s), (.045 * s, .11 * s), (.05 * s, .16 * s), (.038 * s, .15 * s)], 'STATUE', col, n=12)
    if halo: tube(q, [B(.195 * math.cos(a), 1.44 + .195 * math.sin(a), .07) for a in np.linspace(0, 6.283, 24)], .011 * s, 'GOLD', line=2, n=5, caps=False)
def corbel(b, pl, u, v, w, h=.22, col='#a69c86', off=.34): pl.block(u - w / 2, u + w / 2, v - h * .35, v, -.05, off, col, 'STATUE', ch=.02); pl.block(u - w * .34, u + w * .34, v - h * .72, v - h * .35, -.05, off * .68, col, 'STATUE', ch=.02); pl.block(u - w * .18, u + w * .18, v - h, v - h * .72, -.05, off * .38, col, 'STATUE', ch=.02)
def canopy(b, pl, u, v, w, h=.42, col='#a69c86', off=.36):
    """a little gabled hood over a saint, crocketed"""
    pid = S.part('STATUE', 2, col); f = lambda x, y, o: pl.P(u + x, v + y, o); g = [(-w / 2, 0), (w / 2, 0), (w / 2, h * .22), (0, h), (-w / 2, h * .22)]; pl2 = Plane(b, pl.P(u, v, 0), pl.eu, pl.n); arch = Polygon(g).difference(Polygon(outline(0, -.2, w * .66, .2 + h * .30, 'pointed', 6))); pl2.slab(pid, max(getattr(arch, 'geoms', [arch]), key=lambda q: q.area), off - .06, off)
    for sg in (-1, 1): quad(b, pid, f(sg * w / 2, h * .22, 0), f(sg * w / 2, h * .22, off), f(0, h, off), f(0, h, 0)); quad(b, pid, f(sg * w / 2, 0, 0), f(sg * w / 2, 0, off), f(sg * w / 2, h * .22, off), f(sg * w / 2, h * .22, 0)); [lathe(b, f(sg * w / 2 * (1 - t), h * .22 + h * .78 * t - .01, off - .03), [(.001, 0), (.026, .018), (.018, .04), (.001, .055)], 'STATUE', col, n=7, line=1) for t in (.2, .5, .8)]
    lathe(b, f(0, h - .02, off - .03), [(.018, 0), (.016, .06), (.040, .09), (.036, .13), (.001, .17)], 'STATUE', col, n=8, line=2)
