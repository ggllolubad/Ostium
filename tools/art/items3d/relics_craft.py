"""Relics made by hand (2026-12-23): of iron, leather, wood, rope, rush; and the six small flasks the Alchemist brews (no icon: from their cards). See README.md."""
from kit import *
from relics import curl, frayed, arc, TAU, shell_of, pot, BRZ
from supplies import part, sprig, up
from relics_wild import surfy

LT, LT2, CRD = ('#7e4e2a', '#4c2c16'), ('#94592f', '#5a3218'), ('#a08a58', '#6e5c38')


# ================================================================== iron
@model('rl_bell_clapper', turn=-34, size=1.04)
def _(b):
    y = .032; m = add([turned([(.0001, .066), (.0100, .066), (.0135, .070), (.0135, .080), (.0095, .088), (.0110, .094)], y, 22), ball(.032, .032, .032, 28, .0010, 3).move(.036, y, 0)]); b.dark(m, ('#50525c', '#2e2e36')); P = [(.012, y, 0), (-.030, .025, 0), (-.074, .0145, 0)]; b.dark(sweep(smooth_path(P, 6), circle(12), np.linspace(.0115, .0082, 13)), ('#50525c', '#2e2e36')); b.iron(add([turned([(.0128, .000), (.0150, .003), (.0128, .007)], .0305, 20)]), .4)
    b.iron(ringy((-.090, .0085, 0), .0150, .0062, 'y', 24), .55, ('#565861', '#744228')); L = lambda P, w0, w1: b.leather(sweep(smooth_path(P, 7), [(-1, -.22), (1, -.22), (1, .22), (-1, .22)], np.linspace(w0, w1, (len(P) - 1) * 7 + 1), up=(0, 1, 0)), LT)
    L([(-.092, .018, -.010), (-.082, .020, .000), (-.092, .018, .010), (-.108, .008, .004), (-.104, .010, -.006), (-.092, .018, -.010)], .0085, .0085); L([(-.104, .009, .004), (-.124, .012, .014), (-.146, .003, .010), (-.166, .0030, .022)], .0085, .0060); L([(-.104, .009, -.004), (-.120, .006, -.018), (-.138, .0030, -.016), (-.150, .0030, -.030)], .0085, .0055); b.leather(ball(.0110, .0080, .0100, 12).move(-.108, .012, .001), LT)
    b.dark(add([tube([(.036 + np.cos(a) * .0322, y + np.sin(a) * .0322, .0) for a in np.linspace(-.6, 2.4, 14)], .0008, 4)]), ink=.2)


@model('rl_canary_cage', stands=True, turn=8, size=1.06)
def _(b):
    R, H = .046, .074; c = ('#6f6248', '#40362a'); b.iron(pot(shell_of([(.044, 0), (.0515, .002), (.0520, .014), (.0500, .015)], .003), .0008, 3, 44), .25, c); b.cord(lathe([(.0001, .0040), (.047, .0040)], 36), ('#8c7a4c', '#5a4c2e')); q = rng(4)
    b.cord(add([tube([(x, .0056, z), (x + np.cos(a) * .014, .0068, z + np.sin(a) * .014)], .0009, 4) for x, z, a in ((q.normal() * .020, q.normal() * .020, q.random() * TAU) for _ in range(26))]), ('#b09a5c', '#75623a'), ink=.4); A_ = np.linspace(0, TAU, 15)[:-1] + .12; door = lambda a: abs((a + np.pi / 2 + .30 + np.pi) % TAU - np.pi) < .42; B = []
    for a in A_:
        pr = [(R, .012), (R, H * .55), (R, H)] + [(R * np.cos(t) ** .9, H + np.sin(t) * .040) for t in np.radians((20, 40, 60, 78, 88))]
        if door(a): pr = pr[2:]
        P = np.array([(np.cos(a) * r, y, np.sin(a) * r) for r, y in pr]); B.append(tube(smooth_path(P, 3), .0016, 6))
    B += [ringy((0, y, 0), R + .0006, .0021, 'y', 44) for y in (H, .043)] + [ringy((0, H + .026, 0), R * .77, .0016, 'y', 34)]; b.iron(add(B), .3, ('#8a7a58', '#5a4430'), .4); b.iron(add([lathe([(.0060, 0), (.0070, .003), (.0040, .008), (.0001, .010)], 14).move(0, H + .036, 0), ringy((0, H + .055, 0), .0095, .0024, 'z', 20)]), .2, c)
    # its door stands open; what is left of the bird
    a0 = -np.pi / 2 - .30; h = A((np.cos(a0 + .44) * R, 0, np.sin(a0 + .44) * R)); d = A((.62, 0, -.78)); g = lambda u, y: h + d * u + (0, y, 0); b.iron(add([tube([g(0, .016), g(.032, .016), g(.032, .066), g(0, .066), g(0, .016)], .0017, 6), tube([g(0, .041), g(.032, .041)], .0014, 6)] + [tube([g(u, .016), g(u, .066)], .0013, 6) for u in (.011, .022)]), .3, ('#8a7a58', '#5a4430'), .4)
    f = grid(lambda u, v: (-.020 + u * .050 + 0 * v, .0100 + .008 * np.sin(u * 2.6) + np.abs(v - .5) * .004, -.012 - .004 * np.sin(u * 3) + (v - .5) * .0175 * np.sin(np.clip(u * 1.06, 0, 1) * np.pi) ** .6), 20, 7); b.add(thick(f.rot('y', 24), .0008), 'plain', '#e2bd2c', '#b08a18', (0, 0, .3), shine=.2); b.paint(tube(smooth_path(np.array([(-.030, .0095, -.010), (-.010, .0150, -.0135), (.028, .0145, -.013)]), 5), .0009, 5).rot('y', 24), '#f0e6b0', ink=.3)


# ================================================================== leather
@model('rl_eel_skin', turn=8, size=1.06)
def _(b):
    c = ('#3c4a34', '#1b241a')
    def glove(at, an, s, y0, seed):
        q = rng(seed); fg = [((.022, .020), (.066, .029), .0082, .0064), ((.026, .007), (.078, .010), .0084, .0064), ((.026, -.007), (.074, -.011), .0082, .0062), ((.020, -.019), (.056, -.029), .0074, .0056)]
        def f(p):
            y = (p[..., 1] - .0095) * 1.25; P = np.stack([p[..., 0], y, p[..., 2]], -1); d = s_ell(P, (.004, 0, 0), (.032, .0125, .0275))
            for (a, e, r0, r1) in fg: mid = ((a[0] + e[0]) / 2 + .002, (a[1] + e[1]) / 2 + .0025); d = smin(d, np.minimum(s_cap(P, (a[0], 0, a[1]), (mid[0], .0015, mid[1]), r0, r0 * .93), s_cap(P, (mid[0], .0015, mid[1]), (e[0], -.002, e[1]), r0 * .93, r1)), .0045)
            d = smin(d, np.minimum(s_cap(P, (-.004, 0, .020), (.014, .001, .040), .0098, .0082), s_cap(P, (.014, .001, .040), (.034, -.001, .046), .0082, .0062)), .006); w = s_cap(P, (-.022, 0, 0), (-.072, 0, 0), .0225, .0310); d = smin(d, np.maximum(np.maximum(w, np.abs(y) - .0125 - .003 * np.sin(p[..., 2] * 90 + seed)), -.078 - p[..., 0]), .010); d = np.maximum(d, -np.maximum(s_cap(P, (-.040, 0, 0), (-.085, 0, 0), .0170, .0290), np.abs(y) - .0095)); return smax(d + .0009 * np.sin(p[..., 0] * 330 + 3 * noise(p * 40, seed)) * np.exp(-((p[..., 0] - .020) / .016) ** 2), -p[..., 1] + .0004, .002)
        m = sdf(f, (-.084, -.002, -.040), (.092, .030, .060), .0022); m.T = m.V * 1.0; m.V[:, 2] *= s; m.V[:, 1] += y0 * np.clip((m.V[:, 0] + .085) / .05, .35, 1); g = lambda q: q.rot('y', an).move(at[0], 0, at[1]); body, wet = part(m, lambda v: noise(v * np.array([60, 60, 60]), seed) - .30); b.leather(g(body), c, shine=.9, gloss=22); b.leather(g(wet), ('#526447', '#2a3626'), shine=1.4, gloss=24, ink=.25) if wet is not None else None
        rim = [(-.0790, .0095 + np.sin(t) * .0125 / 1.25 + y0 * .4, s * np.cos(t) * .0302) for t in np.linspace(0, TAU, 40)]; b.leather(g(tube([(x, max(y, .0022), z) for x, y, z in rim], .0021, 6)), ('#6b7a58', '#38452e'), shine=.6)
    glove((.006, -.030), -14, 1, 0, 3); glove((.004, .024), 13, -1, .0170, 5)


@model('rl_fencers_cuff', turn=10, size=1.02)
def _(b):
    X0, X1 = -.056, .058; r = lambda x: np.interp(x, [X0, X0 + .030, X1], [.0310, .0335, .0585]); sq = .72; c = ('#8e6238', '#583a20')
    def sh(k, x1): n = 26; X = np.linspace(X0, x1, n); return turned([(r(x) - k, x) for x in X], 0, 60, cap=False)
    edge = lambda v: v[:, 0] - (X1 - .010) - .0065 * np.sin(np.arctan2(v[:, 2], v[:, 1]) * 5 + 1) - .013 * np.maximum(np.sin(np.arctan2(v[:, 2], v[:, 1]) * 9 + 2), 0) ** 6 * -1 - .004 * noise(v * 60, 4); lay_ = lambda m: m.scale(1, sq, 1).rot('z', -8.5)
    O, I = part(sh(0, X1 + .010), edge)[0], part(sh(.0034, X1 + .010), lambda v: edge(v) + .0006)[0]; O.V[:, 1:] *= 1 + .012 * np.sin(np.arctan2(O.V[:, 2], O.V[:, 1]) * 4 + O.V[:, 0] * 40)[:, None]; P = [lay_(O), lay_(I)]; lo = min(p.V[:, 1].min() for p in P); mv = lambda m: m.move(0, -lo, 0); T = O.V.copy(); O.T = np.stack([T[:, 0], T[:, 2], T[:, 1]], 1); b.leather(mv(O), c, shine=.35); b.cloth(mv(I), ('#c2ad82', '#857250'), 380, .3)
    ring = lambda x, off, w, th, a0=0, a1=TAU, n=50: lay_(thick(grid(lambda u, v: (x + (v - .5) * w + 0 * u, np.cos(a0 + (a1 - a0) * u) * (r(x + (v - .5) * w) + off), np.sin(a0 + (a1 - a0) * u) * (r(x + (v - .5) * w) + off)), n, 4), th)); s = mv(ring(-.034, .0032, .0145, .0026)); s.V[:, 1] = np.maximum(s.V[:, 1], .0004); b.leather(s, ('#5a361e', '#331d10')); b.steel(mv(lay_(buckle((0, 0), 0, .0112, 0, .0022).rot('y', 90).rot('x', -30).move(-.034, (r(-.034) + .0060) * np.cos(np.radians(-30)), (r(-.034) + .0060) * np.sin(np.radians(-30))))), .05); b.leather(mv(ring(-.034, .0062, .0110, .0022, -.95, -1.75, 14)), ('#5a361e', '#331d10'))
    st = []                                                    # the seam along its top, sewn, and a scored line
    for x in np.linspace(-.018, .034, 10): st.append(lay_(tube([(x, np.cos(-.42) * (r(x) + .0012), np.sin(-.42) * (r(x) + .0012)), (x + .0034, np.cos(-.42) * (r(x) + .0014), np.sin(-.42) * (r(x) + .0014))], .0009, 5)))
    b.cord(mv(add(st)), ('#c9b27e', '#8a744a'), ink=.4); b.paint(mv(lay_(add([tube([(X0 + .0045, np.cos(t) * (r(X0) + .0008), np.sin(t) * (r(X0) + .0008)) for t in np.linspace(0, TAU, 50)], .0007, 4)]))), '#3a2312', ink=0)


@model('rl_spurred_boot', turn=6, size=1.08)
def _(b):
    """on its side, as an empty boot lies: the leg away from us, the toe to the left, the spur still strapped on"""
    c = ('#7e5230', '#4a2c18'); Y = .021
    def f(p):
        P = np.stack([p[..., 0], (p[..., 1] - Y) * 1.12, p[..., 2]], -1); d = s_cap(P, (.012, 0, -.022), (.016, 0, .086), .0245, .0268); d = smin(d, s_ell(P, (.010, 0, -.042), (.030, .0225, .026)), .012); d = smin(d, np.minimum(s_cap(P, (.004, -.001, -.050), (-.036, -.001, -.060), .0215, .0178), s_ell(P, (-.052, -.002, -.0625), (.026, .0175, .0155))), .016); d = smax(d, -(p[..., 2] + .0765), .004); d = np.maximum(d, p[..., 2] - .078); d = np.maximum(d, -s_cap(P, (.014, 0, .040), (.016, 0, .10), .019, .0235)); w = .0014 * np.sin(p[..., 2] * 230 + p[..., 0] * 80) * np.exp(-((p[..., 2] + .018) / .018) ** 2) + .0011 * np.sin(p[..., 0] * 260) * np.exp(-((p[..., 0] + .026) / .014) ** 2) * (p[..., 2] < -.04); return smax(d + w + .0008 * noise(p * 40, 2), -p[..., 1] + .0004, .003)
    m = sdf(f, (-.084, -.002, -.082), (.050, .050, .082), .0026); m.T = m.V[:, [0, 2, 1]] * 1.0; b.leather(m, c, shine=.4); b.paint(ball(.0205, .0165, .002, 18).move(.0155, Y, .052), '#1a0f08', ink=.2)
    s = slab(sg.Polygon(smooth_path(A([(-.079, 0, -.066), (-.070, 0, -.080), (-.030, 0, -.0835), (.006, 0, -.0805), (.010, 0, -.0755), (-.030, 0, -.0755), (-.060, 0, -.0735)]), 5, True)[:, [0, 2]]), .033, 0, .0004, .003, 2, .0014).move(0, .0045, 0); b.leather(s, ('#3f2716', '#22130a')); b.leather(add([box(.004, .038, .004 + .0, .038, z - .0036, z + .0036, .001) for z in (-.0885, -.0815)] + [box(.004, .038, .004, .038, -.0785, -.0735, .001)]), ('#3f2716', '#22130a'))
    k = smooth_path([(-.012, 0, .078), (-.010, 0, .058), (.016, 0, .0555), (.042, 0, .058), (.045, 0, .080)], 4); C = [tuple(p) for p in k]; b.cloth(sdf(lambda p: np.maximum(np.maximum(s_cap(np.stack([p[..., 0], (p[..., 1] - Y) * 1.10, p[..., 2]], -1), (.0145, 0, .052), (.0165, 0, .090), .0285, .0305), np.maximum(p[..., 2] - .0815 - .0012 * np.sin(p[..., 0] * 200), .056 + .0018 * np.sin(p[..., 0] * 170 + p[..., 1] * 90) - p[..., 2])), np.maximum(-s_cap(np.stack([p[..., 0], (p[..., 1] - Y) * 1.10, p[..., 2]], -1), (.0145, 0, .050), (.0165, 0, .1), .0225, .0250), -p[..., 1] + .0003)), (-.020, -.002, .050), (.052, .054, .086), .0024), ('#b79a6c', '#7a6240'), 260, .2)
    b.iron(add([tube(smooth_path([(-.014, Y + .010, -.050), (.006, Y + .0215, -.046), (.030, Y + .0150, -.044), (.044, Y + .002, -.044)], 5), .0034, 8), tube([(.042, Y + .002, -.044), (.062, Y + .002, -.0395)], [.0044, .0034], 8)]), .15, ('#8d919c', '#74442a')); L = []; o = A((.070, Y + .002, -.038))
    for j in range(8): a = j / 8 * TAU + .2; L.append(tube([o, o + A((np.cos(a) * .0125, 0, np.sin(a) * .0125))], [.0030, .0004], 6))
    b.steel(add(L + [ball(.0046, .0030, .0046, 10).move(*o)]), .15); b.leather(tube(smooth_path([(-.018, Y + .012, -.052), (-.006, Y + .0225, -.056), (.012, Y + .0190, -.068), (.018, Y + .010, -.074)], 5), .0030, 6), ('#4e2f1a', '#2c1a0e')); b.steel(ball(.0046, .0030, .0046, 10).move(-.012, Y + .0205, -.051), .1)


@model('rl_cork_bandolier', turn=24, size=1.06)
def _(b):
    X = .098; rise = lambda x: .0022 + .0050 * np.sin(x * 26 + .6) ** 2 * (np.abs(x) > .06); strap = grid(lambda u, v: (-X + 2 * X * u, rise(-X + 2 * X * u), (v - .5) * .034 + .006 * np.sin((u - .5) * 3)), 60, 5); b.leather(thick(strap, .0026), LT); cz = lambda x: .006 * np.sin((x / X) * 1.5)
    st = [tube([(x, rise(x) + .0012, cz(x) + s * .0142), (x + .0042, rise(x + .0042) + .0012, cz(x) + s * .0142)], .0008, 4) for s in (-1, 1) for x in np.linspace(-.092, .088, 22)]; b.cord(add(st), ('#c9b27e', '#8a744a'), ink=.3); r = .0142
    for k, x in enumerate((-.070, -.028, .014, .058)):
        z = cz(x); y = .0040 + r; g = lambda m: m.rot('y', 90 + (4, -5, 3, -4)[k]).move(x, 0, z)
        if k == 2:
            b.glass(g(turned([(.0001, -.040), (.0080, -.0385), (r * .86, -.033), (r * .86, .036), (r * 1.0, .038), (r * 1.0, .041)], y, 26)), '#9db0a4'); b.add(g(turned([(.0001, -.037), (r * .70, -.032), (r * .70, -.012), (.0001, -.012)], y - .001, 22)), 'glass', '#6d8a78', None, (.10,), shine=1.2)
        else: m = turned([(.0001, -.034), (r * .90, -.034), (r * .97, -.031), (r * 1.02, 0), (r * 1.10, .028), (r * 1.04, .032), (.0001, .0325)], y, 24, wear=.0014, seed=k); m.T = m.V.copy(); b.stone(g(m), ('#b28a56', '#7c5a34'), shine=.05); q = rng(k); b.paint(g(add([ball(.0014 + .0008 * q.random(), .0008, .0020, 7).rot('x', 0).move(q.uniform(-.030, .028), y + np.cos(a) * r * 1.035, np.sin(a) * r * 1.035) for a in q.uniform(-1.9, .6, 11)])), '#5a3c20', ink=0)
        h = grid(lambda u, v: (x + np.cos(np.pi * (1 - u)) * (r * 1.12 + .005 * (1 - np.sin(u * np.pi)) ** 2), .0032 + np.sin(u * np.pi) * (2 * r + .0032), z + (v - .5) * .0155), 26, 4); b.leather(thick(h, .0022), LT2)
    b.brass(buckle((-.104, .0 + cz(-.098)), .003, .0125, 6, .0024), .1); b.brass(add([ball(.0028, .0016, .0028, 9).move(x, .0036, cz(x)) for x in (.084, .092)]), .1)


# ================================================================== wood
@model('rl_tally_stick', turn=30, size=1.06)
def _(b):
    cuts = [(-.030, .0110), (-.018, .0066), (-.007, .0066), (.012, .0120), (.024, .0066), (.034, .0066), (.044, .0066), (.062, .0110), (.074, .0066)]
    def f(p):
        x, y = p[..., 0], p[..., 1]; d = s_box(p, (0, .0125, 0), (.098, .0125, .0165), .0020) + .0005 * np.sin(y * 520 + x * 18 + 3 * noise(p * np.array([10, 40, 40]), 2))
        for c, dp in cuts: d = np.maximum(d, np.minimum((y - (.0250 - dp)), .0018 + (y - (.0250 - dp)) * .42 - np.abs(x - c)))
        return d
    m = sdf(f, (-.102, -.001, -.019), (.102, .028, .019), .0018); m.crease = .86; b.wood(m, ('#8a6238', '#553a20'), 2.6, .5)
    b.paint(add([tube([(x - .0006, .0252 - dp, -.0172), (x, .0254 - dp, 0), (x + .0006, .0252 - dp, .0172)], .0011, 4) for x, dp in cuts]), '#2a190c', ink=0); b.paint(add([tube([(-.090 + k * .010, .0142, -.008), (-.086 + k * .010, .0142, .008)], .0008, 4) for k in range(3)] + [tube([(-.090, .0142, .006), (-.064, .0142, -.007)], .0008, 4)]), '#3a2412', ink=0)


@model('rl_drum_of_the_charge', stands=True, turn=-4, size=1.02)
def _(b):
    R, H = .056, .066; w = ('#a8703a', '#6e4322'); m = lathe([(R, .003), (R + .0008, H * .5), (R, H - .003)], 60, cap=False); m.T = m.V * 1.2; b.add(m, 'plaster', '#3f6272', '#5a4028', (.06, 0, 0), shine=.18)
    for y in (0, H - .011): b.wood(lathe([(R - .002, y), (R + .0055, y + .001), (R + .0062, y + .0055), (R + .0055, y + .010), (R - .0035, y + .011)], 60, wear=.0005, seed=int(y * 999)), w, 2.4, .5)
    sk = grid(lambda u, v: (np.cos(u * TAU) * (R - .002) * v, H - .0022 - .0020 * (1 - v ** 2), np.sin(u * TAU) * (R - .002) * v), 60, 14, wrapu=True); b.bone(sk, ('#d2c39a', '#9c875c'), shine=.25); T = lambda P, r_: b.paint(tube(smooth_path(A([(x, H - .0032, z) for x, z in P]), 5), r_, 5), '#2a1a10', ink=.4); T([(.006, -.020), (.018, -.012), (.032, -.010), (.044, .002)], np.concatenate([np.linspace(.0004, .0022, 8), np.linspace(.0022, .0004, 8)])); T([(.018, -.012), (.022, -.022)], np.linspace(.0010, .0003, 6))
    n = 9; P = [(np.cos(a) * (R + .0055), H - .004 if k % 2 else .006, np.sin(a) * (R + .0055)) for k, a in enumerate(np.linspace(0, TAU, n * 2 + 1))]; b.cord(add([tube([P[k], P[k + 1]], .0021, 6) for k in range(n * 2)]), ('#cfbd92', '#8f7c54')); L = []
    for k in range(1, n * 2, 2): a = np.linspace(0, TAU, n * 2 + 1)[k]; y = .036 + .004 * (k % 3 - 1); L.append(rbox(.0090, .0100, .0038, .0012).rot('y', 90 - np.degrees(a) + 0).move(np.cos(a) * (R + .0062), y, np.sin(a) * (R + .0062)))
    b.leather(add(L), LT2)
    s = turned([(.0001, -.058), (.0052, -.057), (.0056, -.030), (.0042, .030), (.0040, .044), (.0074, .050), (.0082, .058), (.0060, .066), (.0001, .068)], 0, 14); b.wood(s.rot('y', 28).move(-.022, H + .0052, .004), ('#c08a4c', '#7c5428'), 3, .5)


@model('rl_rope_pin', turn=-18, size=1.04)
def _(b):
    y = .0125; b.wood(turned([(.0001, -.094), (.0075, -.093), (.0112, -.086), (.0122, -.070), (.0112, -.046), (.0088, -.030), (.0130, -.026), (.0132, -.020), (.0088, -.017), (.0086, .040), (.0074, .082), (.0050, .090), (.0001, .091)], y, 22, wear=.0006), ('#8f5c30', '#573618'), 2.6, .6); c = ('#c8bc98', '#857854'); r = .0042; L = []
    for k in range(4): x = .012 + k * .0088; a = np.linspace(0, TAU, 20); L.append(tube(np.stack([x + .0036 * np.sin(a * .5 + 1), np.maximum(y + np.cos(a) * (.0086 + r), r), np.sin(a) * (.0086 + r)], 1), r, 7))
    b.cord(add([rope(m_, r, 5) for m_ in ([(.040, .026, .000), (.050, .018, -.016), (.052, .0045, -.034), (.046, .0045, -.052)],)] + L), c); H = []
    for k in range(5): o = (k - 2) * .0062; yy = .0044 + .0052 * (k % 2) + .003 * (k == 2); H.append(rope([(.006 + o * .5, .020, -.012), (-.006 + o, yy + .004, -.030), (-.010 + o * 1.3, yy, -.060), (-.004 + o * 1.2, yy, -.090 - .003 * (k % 3)), (.012 + o * .9, yy, -.099 - .002 * k), (.028 + o * .9, yy, -.088), (.030 + o * 1.1, yy, -.058), (.024 + o, yy + .003, -.030), (.018 + o * .4, .020, -.012)], .0040, 4))
    b.cord(add(H), c); b.cord(add([tube([(-.026 + .052 * t, max(.004, .0165 * np.sin(np.pi * t) + .004), -.034 + .0040 * j + .003 * np.sin(t * 6)) for t in np.linspace(.02, .98, 16)], r, 7).move(.010, 0, 0) for j in range(2)]), c); b.cord(rope([(.034, .006, -.034), (.054, .0042, -.040), (.070, .0042, -.056), (.066, .0042, -.076)], .0040, 5), c); b.cord(frayed((.066, .004, -.076), (-.1, -1), n=6, L=.012, r=.0017), c)


@model('rl_rearguard_horn', turn=-10, size=1.05)
def _(b):
    P = smooth_path([(-.098, .010, .012), (-.066, .013, -.018), (-.022, .017, -.032), (.028, .023, -.018), (.064, .0285, .020), (.080, .0300, .052)], 8); t = np.linspace(0, 1, len(P)); r = np.interp(t, [0, .3, .7, 1], [.0052, .0095, .0185, .0262]); m = tube(P, r, 26, caps=False); m.V[:, 1] = np.maximum(m.V[:, 1], .0006); lo, hi = part(m, lambda v: .030 - v[:, 0] + .010 * noise(v * np.array([20, 60, 60]), 3) - .068); b.bone(hi, ('#5c4a38', '#33281e'), shine=.6, gloss=16) if hi is not None else None; b.bone(lo, ('#cdbb8c', '#8a7348'), shine=.6, gloss=16); e = P[-1]; d = P[-1] - P[-3]; d /= np.linalg.norm(d); an = np.degrees(np.arctan2(-d[2], d[0])); el = np.degrees(np.arcsin(d[1])); g = lambda q, k: q.rot('z', -90 + el).rot('y', an).move(*P[k])
    b.brass(g(lathe([(.0262, -.012), (.0278, -.011), (.0282, -.002), (.0296, .0), (.0290, .003), (.0245, .0025)], 34), -1), .1, BRZ); b.paint(g(lathe([(.0245, .001), (.0001, -.010)], 26), -1), '#1c120c', ink=.2); b.brass(add([turned([(.0062, -.012), (.0070, -.006), (.0050, .002), (.0056, .010)], 0, 16), turned([(.0035, -.022), (.0098, -.021), (.0100, -.017), (.0050, -.012)], 0, 16)]).rot('y', -47).move(-.098, .0105, .012), .1, BRZ)
    k = int(.52 * len(P)); d2 = P[k + 1] - P[k]; a2 = np.degrees(np.arctan2(-d2[2], d2[0])); W = [ringy((0, 0, 0), r[j] + .0006, .0034, 'x', 24).rot('y', a2).move(*P[j]) for j in (k, k + 1)]; k3 = int(.17 * len(P)); W += [ringy((0, 0, 0), r[k3] + .0006, .0030, 'x', 20).rot('y', -40).move(*P[k3])]; w = add(W); w.V[:, 1] = np.maximum(w.V[:, 1], .0004); b.leather(w, LT); b.leather(sweep(smooth_path([(-.078, .008, -.016), (-.080, .0032, -.044), (-.046, .0032, -.074), (.000, .0032, -.076), (.032, .0032, -.056), (.030, .010, -.030)], 8), [(-1, -.3), (1, -.3), (1, .3), (-1, .3)], .0058, up=(0, 1, 0)), LT)


@model('rl_bone_dice', turn=0, size=1.0)
def _(b):
    e = .040; h = e / 2; J = {5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)], 2: [(-1, 1), (1, -1)]}; q = rng(4)
    for (x, z, an), (top, fr, sd) in zip(((-.034, -.022, 24), (.036, .026, -20)), ((5, 4, 6), (3, 6, 2))):
        g = lambda m: m.rot('y', an).move(x, h, z); m = rbox(e, e, e, .0085, (6, 6, 6), .0010, int(an) + 40, 24, crease=.2); b.bone(g(m), ('#d4c8a6', '#94855f'), shine=.4); P = []; s = .0112; pp = lambda: ball(.0036 * q.uniform(.88, 1.08), .0009, .0034 * q.uniform(.88, 1.08), 11)
        for u, v in J[top]: P.append(pp().move(u * s, h + .0001, v * s))
        for u, v in J[fr]: P.append(pp().rot('x', 90).move(u * s, v * s, -h - .0001))
        for u, v in J[sd]:
            for sx in (1, -1): P.append(pp().rot('z', 90).move(sx * (h + .0001), u * s, v * s))
        b.paint(g(add(P)), '#2c1d12', ink=.35); b.paint(g(add([curl([(-.012, h + .0003, -.006), (-.004, h + .0004, -.002), (.002, h + .0003, -.0075)], .0005, .0002, 4)])), '#6e5a3a', ink=0)


# ================================================================== rope, thread and rush
@model('rl_hangmans_knot', turn=38, size=1.06)
def _(b):
    r = .0072; c = ('#b39a62', '#7a663c'); R = lambda P, k=6: b.cord(rope(smooth_path(P, k), r, 1), c); R([(-.004, r + .004, .006), (-.030, r, .026), (-.066, r, .032), (-.098, r, .014), (-.104, r, -.012), (-.080, r, -.030), (-.044, r, -.022), (-.004, r + .004, -.006)]); P = []; n = 6
    for k in range(n * 14 + 1): a = k / 14 * TAU; P.append((.002 + .0142 * k / 14, max(.0185 + np.sin(a) * .0135, r * .96), np.cos(a) * .0175))
    b.cord(rope(P, r * .98, 1), c); R([(.084, .0125, .004), (.100, .009, .002), (.116, r, -.008), (.128, r, -.004)]); b.cord(frayed((.126, r, -.005), (1, .1), n=11, L=.024, r=.0030, seed=2), c); b.cord(add([frayed((.088, .012, -.014), (.7, -1), n=6, L=.016, r=.0026, seed=6)]), c)


@model('rl_gallows_thread', stands=True, turn=6, size=1.02)
def _(b):
    w = ('#b88f58', '#7a5830'); H = .074
    for y0, y1 in ((0, .013), (H - .013, H)): b.wood(lathe([(.0001, y0), (.033, y0), (.036, y0 + .003), (.036, y1 - .003), (.033, y1), (.0001, y1)], 38, wear=.0006, seed=int(y0 * 99) + 1), w, 3, .5)
    b.paint(ringy((0, H + .0002, 0), .0062, .0012, 'y', 18), '#4e3418', ink=.2); th = [ringy((0, y, 0), .0250 + .0008 * np.sin(k * 2.2), .0017, 'y', 34) for k, y in enumerate(np.linspace(.015, H - .015, 17))]; b.cloth(add(th), ('#2c2a32', '#16151b'), 500, 0, shine=.35)
    c = ('#7e6840', '#4c3e24'); a = np.linspace(-2.6, 7.4, 46); y = np.interp(a, [-2.6, 1, 7.4], [.050, .038, .030]); b.cord(rope(np.stack([np.cos(a) * .0320, y + .004 * np.sin(a * 1.0), np.sin(a) * .0320], 1), .0062, 0), c); e = a[-1]; q = A((np.cos(e) * .032, y[-1], np.sin(e) * .032)); b.cord(rope([q, q + (.010, -.012, .010), (.052, .0062, -.012), (.070, .0062, -.034), (.094, .0062, -.034)], .0062, 5), c); b.cord(frayed((.093, .006, -.034), (1, .15), n=9, L=.022, r=.0026, seed=3), c); a0 = -2.6; b.cord(add([frayed((np.cos(a0) * .034, .047, np.sin(a0) * .034), (-.3, -1), n=5, L=.012, r=.0022, seed=5)]), c)
    b.cloth(tube(smooth_path([(-.010, .017, -.026), (-.026, .006, -.040), (-.046, .0014, -.044), (-.052, .0014, -.062), (-.030, .0014, -.068), (-.018, .0020, -.058)], 7), .0011, 5), ('#24222a', '#121118'), 500, 0, ink=.6); b.steel(add([tube([(-.020, .0020, -.058), (.026, .0018, -.066)], [.0018, .0004], 7), ringy((-.0215, .0020, -.0578), .0018, .0008, 'y', 10)]))


@model('rl_rush_poppet', turn=6, size=1.04)
def _(b):
    c, k_ = ('#a5a052', '#626027'), ('#7a5a30', '#4a351c'); q = rng(6); Y = .0175
    def reeds(P, r, n, flare=0.0, sd=1, th=.0036):
        P = smooth_path(P, 6); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; s = np.stack([-d[:, 2], 0 * d[:, 0], d[:, 0]], 1); u = np.cross(s, d); u *= np.sign(u[:, 1:2]) ; t = np.linspace(0, 1, len(P)); L = []
        for j in range(n): a = j / n * TAU + q.normal() * .1; w = r * (1 + flare * np.clip((t - .72) / .28, 0, 1) ** 1.5 * (1 + .5 * q.random())); Q = P + s * (np.cos(a) * w)[:, None] + u * (np.sin(a) * w * .92)[:, None]; m = len(P) - int(q.integers(0, 3)); Q = Q[:m]; Q[:, 1] = np.maximum(Q[:, 1], th * .7); L.append(tube(Q, np.linspace(th, th * .8, m), 6))
        b.cord(add(L), c); b.cord(tube(P, r * .86, 9), ('#7c7836', '#4c4a1e'), ink=.3)
    reeds([(0, Y, .036), (.001, Y, 0), (0, Y - .001, -.030)], .0145, 13, sd=1); reeds([(-.006, Y, -.026), (-.014, .0135, -.058), (-.018, .0125, -.094)], .0095, 9, .55); reeds([(.006, Y, -.026), (.016, .0135, -.058), (.020, .0125, -.092)], .0095, 9, .55); reeds([(-.010, Y, .026), (-.036, .0140, .020), (-.064, .0115, .012)], .0080, 8, .55); reeds([(.010, Y, .026), (.036, .0140, .022), (.066, .0115, .018)], .0080, 8, .55); L = []
    for j in range(17): a = j / 17 * TAU; L.append(tube(smooth_path([(np.cos(a) * .0085, Y + np.sin(a) * .0080, .040), (np.cos(a) * .0215, Y + .002 + np.sin(a) * .0178, .056), (np.cos(a) * .0185, Y + .002 + np.sin(a) * .0155, .072), (np.cos(a) * .004, Y + .002 + np.sin(a) * .004, .083)], 4), .0040, 6))
    h = add(L); h.V[:, 1] = np.maximum(h.V[:, 1], .0006); b.cord(h, c); b.cord(ball(.019, .0155, .019, 16).move(0, Y + .002, .062), ('#7c7836', '#4c4a1e'), ink=.2)
    rg = lambda x, z, r, an, n=3, sq=.94: add([tube([(np.cos(a) * r, max(np.sin(a) * r * sq, -.0155), (j - (n - 1) / 2) * .0034) for a in np.linspace(0, TAU, 22)], .0021, 6) for j in range(n)]).rot('y', an).move(x, Y, z); L = [rg(0, .0395, .0135, 0), rg(0, -.024, .0182, 0, 2), rg(0, .004, .0182, 0, 2)]; b.cord(add(L), k_); b.cord(add([rg(x, z, r, an, 2).move(0, dy, 0) for x, z, r, an, dy in ((-.0165, -.076, .0125, 8, -.0045), (.0185, -.076, .0125, -8, -.0045), (-.050, .0165, .0110, 78, -.0045), (.052, .0198, .0110, 96, -.0045))]), k_); b.steel(tube([(-.026, Y + .024, .006), (.024, Y + .0165, .014)], [.0014, .0012], 6)); b.gem(ball(.0052, n=12).move(-.027, Y + .0245, .0058), '#b9bfc8', .1)


# ================================================================== the Alchemist's small flasks
def stopped(b, r, y, h, c=('#b48c54', '#7a5a34'), seed=1): b.bone(lathe([(r * .86, y - .004), (r * .95, y + h * .3), (r * 1.10, y + h * .85), (r * .95, y + h), (.0001, y + h * 1.02)], 16, wear=.0008, seed=seed), c)


@model('fl_brinejar', stands=True, size=.98)
def _(b):
    c = ('#c4b492', '#8a7a5a'); b.stone(pot([(.0001, 0), (.034, 0), (.038, .004), (.050, .026), (.050, .044), (.040, .058), (.034, .062), (.036, .066)], .0010, 4, 46), c, shine=.5, gloss=14); m = grid(lambda u, v: (np.cos(u * TAU) * (.0385 * v + .0085 * np.clip(v - .82, 0, 1) / .18 * (1 + .30 * np.sin(u * TAU * 8))), .0745 - .016 * np.clip(v - .80, 0, 1) / .20 * (1 + .15 * np.sin(u * TAU * 8 + 1)) + .0014 * np.sin(v * 5), np.sin(u * TAU) * (.0385 * v + .0085 * np.clip(v - .82, 0, 1) / .18 * (1 + .30 * np.sin(u * TAU * 8)))), 80, 20, wrapu=True); b.wax(thick(m, .0022), '#3c6e74', 9, 0, shine=.5, gloss=16); b.cord(add([ringy((0, .0625, 0), .0405, .0028, 'y', 40), curl([(.004, .063, -.041), (.012, .050, -.052), (.006, .040, -.056)], .0024), curl([(.004, .063, -.041), (-.006, .052, -.051), (-.012, .044, -.053)], .0024)]), CRD)
    # it weeps: a run of brine down the side and salt where it dried; a wave painted round it
    q = lambda a, y: (lambda r: (np.sin(a) * r, y, -np.cos(a) * r))(np.interp(y, [.004, .026, .044, .058], [.0385, .0508, .0508, .0408])); b.paint(tube(smooth_path(A([q(a, .032 + .0045 * np.sin(a * 6)) for a in np.linspace(-1.7, 1.7, 40)]), 2), .0016, 5), '#2f5d6c', ink=0); b.add(add([curl([q(.75, .056), q(.80, .040), q(.76, .020), q(.78, .008)], .0026, .0036, 8), ball(.020, .0012, .010, 18).move(.030, .0009, -.044)]), 'glass', '#7fb6bd', None, (.12,), shine=2.2, gloss=30, ink=.5); r = rng(2); b.add(add([rbox(.004, .004, .004, .0005).rot('y', r.random() * 90).move(x, .002, z) for x, z in ((.052, -.040), (.044, -.052), (.012, -.058))]), 'sheet', '#eef0ee', '#b9c4c8', (0, 0, 0, .1), shine=.7)


@model('fl_draught', stands=True, size=.96)
def _(b):
    c = ('#8a5a34', '#553219'); m = pot([(.0001, 0), (.030, 0), (.034, .004), (.036, .030), (.034, .056), (.022, .074), (.0125, .084), (.0115, .100), (.0150, .102), (.0150, .108), (.0115, .110)], .0008, 6, 44); top, bot = part(m, lambda v: .050 + .004 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 5) - v[:, 1]); b.stone(top, ('#6e4022', '#40220f'), shine=.9, gloss=20); b.stone(bot, ('#a5794c', '#6e4c2c'), shine=.35); stopped(b, .0118, .108, .012); b.iron(add([tube(smooth_path([(s * .0150, .090, 0), (s * .0185, .106, -.003), (s * .012, .121, -.002), (0, .1235, 0)], 5), .0014, 6) for s in (-1, 1)] + [ringy((0, .090, 0), .0138, .0017, 'y', 20)]), .2); b.stone(curl([(.0125, .092, .004), (.034, .092, .012), (.044, .074, .016), (.035, .056, .012)], .0052, .0050, 10), ('#6e4022', '#40220f'), shine=.9, gloss=20)
    b.add(add([ball(.0056 * k, .0048 * k, .0050 * k, 10).move(x, y, z) for x, y, z, k in ((-.004, .111, -.0125, 1), (-.009, .1075, -.0125, .8), (.002, .106, -.0145, .9), (-.005, .1005, -.0135, .7))]), 'sheet', '#e6dcc0', '#b8a888', (0, 0, 0, .2), shine=.5)


@model('fl_firepot', stands=True, size=.98)
def _(b):
    c = ('#a2583a', '#643020'); b.stone(pot(shell_of([(.026, 0), (.030, .003), (.046, .024), (.047, .042), (.034, .060), (.024, .066), (.026, .073), (.029, .075)], .006), .0014, 5, 46), c, shine=.12); b.add(lathe([(.0001, .064), (.021, .064)], 26), 'ember', '#2a1a14', '#7a7068', (.85, 0, 0), shine=.1); cl = add([ball(.0062 * k, .0052 * k, .0058 * k, 7, .0014, j).move(x, .0655, z) for j, (x, z, k) in enumerate(((-.008, -.006, 1.1), (.007, -.008, 1), (.001, .006, 1.2), (.012, .006, .8), (-.012, .007, .8)))]); b.add(cl, 'ember', '#2a1a14', '#8a8078', (.95, 0, 0), shine=.1)
    S = lambda a, y: (lambda r: (np.sin(a) * r, y, -np.cos(a) * r))(np.interp(y, [.003, .024, .042, .060], [.0302, .0464, .0474, .0346])); b.glow(add([curl([S(a0, .052), S(a0 + .06, .044), S(a0 - .03, .036), S(a0 + .05, .029)], .0016, .0005, 5) for a0 in (-.55, .20)]), '#ff7a26', 1.6, ink=.5); b.paint(add([curl([S(-.55 + .02, .058), S(-.55, .052)], .0012, .0012, 5)]), '#1a0e08', ink=0)
    b.cord(add([ringy((0, .0615, 0), .0330, .0030, 'y', 32), curl([(.012, .062, -.031), (.030, .040, -.050), (.046, .008, -.052), (.066, .003, -.040), (.078, .003, -.050)], .0030, .0026, 7)]), CRD)


@model('fl_focus', stands=True, size=.98)
def _(b):
    """clear water of eyebright: a round clear flask, the herb tied at its neck, small pale flowers"""
    b.add(lathe([(.0001, .004), (.022, .004), (.033, .016), (.0345, .028), (.0320, .038), (.0001, .038)], 32), 'glass', '#c9c78e', None, (.18,), shine=.9); b.glass(pot([(.0001, 0), (.024, 0), (.037, .016), (.0385, .030), (.030, .050), (.0135, .062), (.0115, .070), (.0115, .094), (.0150, .096), (.0150, .100)], .0003, 3, 40), '#b7c6bc'); stopped(b, .0116, .098, .013); b.cord(add([ringy((0, .072, 0), .0128, .0020, 'y', 22), ringy((0, .076, 0), .0126, .0018, 'y', 22)]), CRD)
    S = [[(.004, .076, -.013), (.014, .066, -.028), (.026, .044, -.044), (.034, .020, -.052)], [(-.002, .076, -.013), (-.006, .062, -.028), (-.008, .040, -.046), (-.006, .018, -.054)], [(.002, .076, -.013), (.004, .064, -.030), (.010, .040, -.049)]]; L, F, Y = [], [], []; q = rng(3); b.add(add([curl(P, .0014, .0008, 5) for P in S]), 'plain', '#5e6e38', None, (0, 0, 0))
    for P in S:
        Q = smooth_path(P, 6)
        for t in (.40, .62, .82, 1.0):
            p = Q[int(t * (len(Q) - 1))]; o = A((q.normal() * .004, .002, -.004)); a0 = q.random() * 6
            for j in range(4): a = a0 + j * TAU / 4; F.append(ball(.0042, .0011, .0030, 9).rot('y', -np.degrees(a)).rot('x', -34).move(*(p + o + A((np.cos(a) * .0040, np.sin(a) * .0022, np.sin(a) * .0032)))))
            Y.append(ball(.0016, n=7).move(*(p + o + A((0, .0014, -.0010)))))
            for s in (-1, 1): L.append(ball(.0062, .0012, .0032, 9).rot('y', s * 40).rot('z', s * -20).move(*(p + A((s * .0058, -.003, .002)))))
    b.add(add(L), 'plain', '#5f7a3a', '#3b4c22', (0, 0, .4), shine=.15); b.add(add(F), 'sheet', '#ece6ee', '#b7a8c4', (0, 0, .2, .4), shine=.1, ink=.7); b.paint(add(Y), '#d8b23a', ink=.2)


@model('fl_haste', turn=22, size=1.0)
def _(b):
    """quicksilver: a thick little flask on its side, unstopped, the bright metal run out in beads"""
    y = .024; M = ('#c4cad4', '#6e7684'); b.add(sdf(lambda p: np.maximum(s_ell(p, (-.030, y, 0), (.0295, .0205, .0265)), p[..., 1] - y - .001), (-.062, 0, -.03), (.004, y + .004, .03), .0022), 'iron', *M, (0, 40, .3), shine=2.4, gloss=30); b.glass(turned([(.0001, -.064), (.016, -.062), (.0245, -.050), (.0260, -.034), (.0215, -.012), (.0110, .002), (.0092, .010), (.0092, .030), (.0125, .032), (.0125, .037), (.0092, .038)], y, 34).scale(1, .96, 1), '#9fb0b4'); r = lambda x, z, k, h=.62: ball(k, k * h, k, 18).move(x, k * h * .92, z)
    tr = sdf(lambda p: smin(smin(s_ell(p, (.060, .0030, -.004), (.018, .0060, .012)), s_ell(p, (.080, .0028, -.016), (.013, .0055, .0095)), .010), s_cap(p, (.034, .0165, 0), (.050, .0030, -.002), .0040, .0048), .008), (.02, .0001, -.034), (.10, .026, .016), .0016); b.iron(tr, 0, M, .5, shine=2.6, gloss=30); b.iron(add([r(.104, -.030, .0062), r(.092, -.040, .0042), r(.112, -.012, .0048), r(.062, -.030, .0052), r(.046, -.026, .0032), r(.120, -.036, .0030)]), 0, M, .5, shine=2.6, gloss=30)
    b.bone(turned([(.0001, 0), (.0096, .0005), (.0112, .012), (.0120, .020), (.0001, .021)], .0118, 16, wear=.0008).rot('y', 62).move(.020, 0, -.050), ('#b48c54', '#7a5a34')); b.leather(add([ringy((.016, y * .97, 0), .0104, .0022, 'x', 22), ringy((.021, y * .97, 0), .0104, .0022, 'x', 22)]), LT)


@model('fl_simple', stands=True, size=.96)
def _(b):
    b.add(lathe([(.0001, .005), (.025, .005), (.0255, .050), (.0001, .050)], 30), 'glass', '#4f7a34', None, (.16,), shine=.9); b.glass(pot([(.0001, 0), (.026, 0), (.029, .004), (.0290, .056), (.024, .066), (.0120, .073), (.0110, .092), (.0145, .094), (.0145, .098)], .0004, 4, 36), '#7ea06a'); stopped(b, .0112, .096, .013); b.cord(add([ringy((0, .076, 0), .0126, .0021, 'y', 22), ringy((0, .0805, 0), .0122, .0019, 'y', 22), curl([(.002, .078, -.013), (.014, .068, -.026), (.018, .054, -.034)], .0017, .0014, 6)]), CRD)
    q = rng(5); L = []; st = []                               # sage, its leaves long and grey, hung down the shoulder
    for P in ([(-.004, .080, -.012), (-.012, .066, -.030), (-.018, .042, -.036), (-.020, .018, -.038)], [(.000, .080, -.013), (.000, .064, -.031), (.002, .040, -.037)]):
        Q = smooth_path(P, 6); st.append(tube(Q, .0014, 5))
        for j, t in enumerate(np.linspace(.35, 1, 7)): p = Q[int(t * (len(Q) - 1))]; s = 1 if j % 2 else -1; l = .0165 * q.uniform(.8, 1.05); L.append(ball(.0048, l * .5, .0014, 10).move(0, -l * .42, 0).rot('z', s * (34 if j < 6 else 0)).rot('x', 14).move(p[0], p[1], p[2] - .0030))
    b.add(add(st), 'plain', '#6d7444', None, (0, 0, 0)); b.add(add(L), 'plain', '#8b9a6c', '#5f7046', (0, 0, .5), shine=.08)
