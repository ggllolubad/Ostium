"""Relics made by hand (2026-12-23): of iron, leather, wood, rope, rush; and the six small flasks the Alchemist brews (no icon: from their cards). See README.md."""
from kit import *
from relics import curl, frayed, arc, TAU, shell_of, pot, BRZ
from supplies import part, sprig, up, sit
from relics_wild import surfy

LT, LT2, CRD = ('#7e4e2a', '#4c2c16'), ('#94592f', '#5a3218'), ('#a08a58', '#6e5c38')


# ================================================================== iron
@model('rl_bell_clapper', turn=-34)
def _(b):
    """the tongue of a church bell: a long forged shank, a heavy bulb beaten flat and bright where it struck, a stub below it; the leather it hung by is still through its eye"""
    y = .034; c = ('#6c6f7b', '#5a4038'); P = smooth_path([(-.108, .0110, 0), (-.060, .0190, 0), (.000, .0290, 0), (.050, y, 0)], 7); b.iron(sweep(P, circle(12), np.interp(np.linspace(0, 1, 22), [0, .15, .7, 1], [.0088, .0072, .0095, .0150]), crease=.3), .04, c, .4)
    f = lambda p: smax(s_ell(p, (.066, y, 0), (.033, .0338, .036)), np.abs(p[..., 2] * .80 - (p[..., 1] - y) * .60) - .0290, .0015) + .0007 * noise(p * 60, 3); m = sdf(f, (.028, -.001, -.040), (.104, .072, .040), .0024); dull, br = split(m, lambda v: .0145 - np.hypot(v[:, 0] - .066, v[:, 2] * .60 + (v[:, 1] - y) * .80) - np.where(np.abs(v[:, 2] * .80 - (v[:, 1] - y) * .60) > .0280, 0, 1.) + .0016 * noise(v * 120, 3)); b.iron(dull, 0, ('#6c6f7b', '#5a4038'), .4, ham=2, shine=.6); b.steel(br, 0, ('#c6cad4', '#7a7c86'), ink=.3) if br is not None else None
    b.iron(turned([(.0150, .094), (.0125, .102), (.0105, .110), (.0118, .122), (.0095, .126), (.0001, .127)], y - .002, 20), .15, c, .4); b.iron(ringy((-.122, .0105, 0), .0165, .0066, 'y', 26), .35, ('#7e818c', '#8a5232')); lt = ('#8a5c38', '#573822')
    S = lambda P, w: b.leather(sweep(smooth_path(P, 7), [(-1, -.24), (1, -.24), (1, .24), (-1, .24)], w, up=(0, 1, 0)), lt); S([(-.124, .0040, -.004), (-.134, .0170, .000), (-.150, .0080, .010), (-.182, .0040, .034), (-.214, .0040, .030), (-.224, .0040, .002), (-.206, .0040, -.022), (-.176, .0060, -.020), (-.152, .0110, -.008), (-.136, .0205, -.002), (-.120, .0190, .002)], .0088); b.steel(ringy((-.151, .0130, .001), .0098, .0024, 'x', 16), .2)


@model('rl_canary_cage', turn=-26, size=1.04)
def _(b):
    """fallen on its side, its door hanging open toward us; the bird is gone but for a feather"""
    n0 = len(b.parts); R, H = .048, .078; c = ('#c09c58', '#7c5c30'); b.brass(pot(shell_of([(.045, 0), (.0525, .002), (.0530, .014), (.0510, .015)], .003), .0008, 3, 48), .12, c, shine=.5); door = lambda a: abs((a + np.pi / 2 + np.pi) % TAU - np.pi) < .60; L = []
    for a in np.linspace(0, TAU, 10)[:-1] + np.pi / 2 + .35:
        pr = [(R, .010), (R, H * .55), (R, H)] + [(R * np.cos(t) ** .9, H + np.sin(t) * .038) for t in np.radians((20, 40, 60, 78, 88))]; pr = pr[2:] if door(a) else pr; L.append(tube(smooth_path(np.array([(np.cos(a) * r, y, np.sin(a) * r) for r, y in pr]), 3), .0034, 8))
    L += [ringy((0, H, 0), R + .0006, .0038, 'y', 44)]; G = ('#dcb870', '#8c6834'); b.brass(add(L), .06, G, shine=.7, ink=.7); b.brass(add([lathe([(.0070, 0), (.0085, .003), (.0050, .009), (.0001, .011)], 14).move(0, H + .035, 0), ringy((0, H + .058, 0), .0125, .0040, 'z', 20)]), .06, G, shine=.7)
    for m, *_ in b.parts[n0:]: m.rot('z', -90).rot('x', 38).move(-.058, .0530, 0); m.V[:, 1] = np.maximum(m.V[:, 1], .0004)
    D = lambda u, v: (-.046 + .060 * u, .0055 + .0020 * np.sin(u * 3), -.054 - .036 * v); b.brass(add([tube([D(0, 0), D(1, 0), D(1, 1), D(0, 1), D(0, 0)], .0034, 8)] + [tube([D(u, 0), D(u, 1)], .0028, 7) for u in (.34, .67)]), .06, G, shine=.7, ink=.7)
    f = grid(lambda u, v: (-.030 + u * .066 + 0 * v, .0070 + .012 * np.sin(u * 2.9) + np.abs(v - .5) * .006, -.006 * np.sin(u * 3) + (v - .5) * .022 * np.sin(np.clip(u * 1.06, 0, 1) * np.pi) ** .6), 20, 7); g = lambda m: m.rot('y', 24).move(-.006, .004, -.006); b.add(g(thick(f, .0010)), 'plain', '#ffd93c', '#d4a820', (0, 0, .3), shine=.2); b.paint(g(tube(smooth_path(np.array([(-.040, .0075, .001), (-.010, .0165, -.004), (.034, .0095, -.002)]), 5), .0012, 5)), '#fffbd8', ink=.3)


# ================================================================== leather
@model('rl_eel_skin', turn=8, size=1.06)
def _(b):
    c = ('#3c4a34', '#1b241a')
    def glove(at, an, s, y0, seed):
        q = rng(seed); fg = [((.022, .020), (.066, .029), .0082, .0064), ((.026, .007), (.078, .010), .0084, .0064), ((.026, -.007), (.074, -.011), .0082, .0062), ((.020, -.019), (.056, -.029), .0074, .0056)]
        def f(p):
            y = (p[..., 1] - .0095) * 1.25; P = np.stack([p[..., 0], y, p[..., 2]], -1); d = s_ell(P, (.004, 0, 0), (.032, .0125, .0275))
            for (a, e, r0, r1) in fg: mid = ((a[0] + e[0]) / 2 + .002, (a[1] + e[1]) / 2 + .0025); d = smin(d, np.minimum(s_cap(P, (a[0], 0, a[1]), (mid[0], .0015, mid[1]), r0, r0 * .93), s_cap(P, (mid[0], .0015, mid[1]), (e[0], -.002, e[1]), r0 * .93, r1)), .0045)
            d = smin(d, np.minimum(s_cap(P, (-.004, 0, .020), (.014, .001, .040), .0098, .0082), s_cap(P, (.014, .001, .040), (.034, -.001, .046), .0082, .0062)), .006); w = s_cap(P, (-.022, 0, 0), (-.072, 0, 0), .0225, .0310); d = smin(d, np.maximum(np.maximum(w, np.abs(y) - .0125 - .003 * np.sin(p[..., 2] * 90 + seed)), -.078 - p[..., 0]), .010); d = np.maximum(d, -np.maximum(s_cap(P, (-.040, 0, 0), (-.085, 0, 0), .0170, .0290), np.abs(y) - .0066)); return smax(d + .0009 * np.sin(p[..., 0] * 330 + 3 * noise(p * 40, seed)) * np.exp(-((p[..., 0] - .020) / .016) ** 2), -p[..., 1] + .0004, .002)
        m = sdf(f, (-.084, -.002, -.040), (.092, .030, .060), .0022); m.T = m.V * 1.0; m.V[:, 2] *= s; m.V[:, 1] += y0 * np.clip((m.V[:, 0] + .085) / .05, .35, 1); g = lambda q: q.rot('y', an).move(at[0], 0, at[1]); body, wet = part(m, lambda v: noise(v * np.array([60, 60, 60]), seed) - .30); b.leather(g(body), c, shine=.9, gloss=22); b.leather(g(wet), ('#526447', '#2a3626'), shine=1.4, gloss=24, ink=.25) if wet is not None else None
        rim = [(-.0790, .0095 + np.sin(t) * .0125 / 1.25 + y0 * .4, s * np.cos(t) * .0302) for t in np.linspace(0, TAU, 40)]; b.leather(g(tube([(x, max(y, .0022), z) for x, y, z in rim], .0021, 6)), ('#6b7a58', '#38452e'), shine=.6)
    glove((.006, -.030), -14, 1, 0, 3); glove((.004, .024), 13, -1, .0170, 5)


@model('rl_fencers_cuff', turn=10, size=1.02)
def _(b):
    X0, X1 = -.056, .058; r = lambda x: np.interp(x, [X0, X0 + .030, X1], [.0310, .0335, .0585]); sq = .72; c = ('#8e6238', '#583a20')
    def sh(k, x1): n = 26; X = np.linspace(X0, x1, n); return turned([(r(x) - k, x) for x in X], 0, 60, cap=False)
    edge = lambda v: v[:, 0] - (X1 - .010) - .0065 * np.sin(np.arctan2(v[:, 2], v[:, 1]) * 5 + 1) - .013 * np.maximum(np.sin(np.arctan2(v[:, 2], v[:, 1]) * 9 + 2), 0) ** 6 * -1 - .004 * noise(v * 60, 4); lay_ = lambda m: m.scale(1, sq, 1).rot('z', -8.5)
    O, I = part(sh(0, X1 + .010), edge)[0], part(sh(.0034, X1 + .010), lambda v: edge(v) + .0006)[0]; O.V[:, 1:] *= 1 + .012 * np.sin(np.arctan2(O.V[:, 2], O.V[:, 1]) * 4 + O.V[:, 0] * 40)[:, None]; P = [lay_(O), lay_(I)]; lo = min(p.V[:, 1].min() for p in P); mv = lambda m: m.move(0, -lo, 0); T = O.V.copy(); O.T = np.stack([T[:, 0], T[:, 2], T[:, 1]], 1); b.leather(mv(O), c, shine=.35); b.cloth(mv(I), ('#c2ad82', '#857250'), 900, .3)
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
    for y in (0, H - .011): b.wood(lathe([(R - .002, y), (R + .0055, y + .001), (R + .0062, y + .0055), (R + .0055, y + .010), (R - .0035, y + .011)], 60, wear=.0005, seed=int(y * 999), cap=False), w, 2.4, .5)
    sk = grid(lambda u, v: (np.cos(u * TAU) * (R - .002) * v, H - .0022 - .0020 * (1 - v ** 2), np.sin(u * TAU) * (R - .002) * v), 60, 14, wrapu=True); b.bone(sk, ('#e2d6b2', '#b09a6c'), shine=.10); T = lambda P, r_: b.paint(tube(smooth_path(A([(x, H - .0032, z) for x, z in P]), 5), r_, 5), '#2a1a10', ink=.4); T([(.006, -.020), (.018, -.012), (.032, -.010), (.044, .002)], np.concatenate([np.linspace(.0004, .0022, 8), np.linspace(.0022, .0004, 8)])); T([(.018, -.012), (.022, -.022)], np.linspace(.0010, .0003, 6))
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
    """a spool of black thread; a hempen end off a gallows rope hitched once round it, its tail on the table; a needle still on the thread"""
    w = ('#cfa468', '#8a6438'); H = .080
    for y0, y1 in ((0, .012), (H - .012, H)): b.wood(lathe([(.0001, y0), (.034, y0), (.037, y0 + .003), (.037, y1 - .003), (.034, y1), (.0001, y1)], 44, wear=.0006, seed=int(y0 * 99) + 1), w, 3, .5)
    b.paint(ball(.0062, .0010, .0062, 14).move(0, H + .0002, 0), '#4e3418', ink=.4); b.cloth(add([ringy((0, y, 0), .0275 + .0007 * np.sin(k * 2.2), .0024, 'y', 40) for k, y in enumerate(np.linspace(.0145, H - .0145, 13))]), ('#4a5068', '#23263a'), 900, 0, shine=.7, gloss=14)
    c = ('#bfa268', '#7c6640'); a = np.linspace(-3.3, .75, 26); y = np.interp(a, [-3.3, -1.6, .75], [.036, .030, .022]); q = np.stack([np.cos(a) * .0345, y, np.sin(a) * .0345], 1); b.cord(rope(q, .0048, 0), c); b.cord(rope([(np.cos(a[4]) * .036, .034, np.sin(a[4]) * .036), (-.012, .030, -.041), (.012, .024, -.044), (.034, .010, -.044), (.056, .0050, -.038), (.074, .0050, -.050), (.096, .0050, -.044)], .0048, 5), c); b.cord(frayed((.095, .005, -.044), (1, .1), n=9, L=.022, r=.0024, seed=3), c)
    b.cloth(tube(smooth_path([(-.012, .018, -.028), (-.028, .007, -.044), (-.050, .0020, -.050), (-.060, .0020, -.066), (-.040, .0020, -.076), (-.026, .0024, -.068)], 7), .0017, 6), ('#4a5068', '#23263a'), 900, 0, ink=.5); b.steel(add([tube([(-.030, .0026, -.067), (.030, .0022, -.076)], [.0026, .0006], 8)]), .0, ('#d4d8e2', '#8a8c96'))


@model('rl_rush_poppet', turn=6, size=1.04)
def _(b):
    c, k_ = ('#c8c06a', '#86803a'), ('#7a5a30', '#4a351c'); q = rng(6); Y = .0175
    def reeds(P, r, n, flare=0.0, sd=1, th=.0036):
        P = smooth_path(P, 6); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; s = np.stack([-d[:, 2], 0 * d[:, 0], d[:, 0]], 1); u = np.cross(s, d); u *= np.sign(u[:, 1:2]) ; t = np.linspace(0, 1, len(P)); L = []
        for j in range(n): a = j / n * TAU + q.normal() * .1; w = r * (1 + flare * np.clip((t - .72) / .28, 0, 1) ** 1.5 * (1 + .5 * q.random())); Q = P + s * (np.cos(a) * w)[:, None] + u * (np.sin(a) * w * .92)[:, None]; m = len(P) - int(q.integers(0, 3)); Q = Q[:m]; Q[:, 1] = np.maximum(Q[:, 1], th * .7); L.append(tube(Q, np.linspace(th, th * .8, m), 6))
        b.cord(add(L), c); b.cord(tube(P, r * .86, 9), ('#7c7836', '#4c4a1e'), ink=.3)
    reeds([(0, Y, .036), (.001, Y, 0), (0, Y - .001, -.030)], .0145, 13, sd=1); reeds([(-.006, Y, -.026), (-.014, .0135, -.058), (-.018, .0125, -.094)], .0095, 9, .55); reeds([(.006, Y, -.026), (.016, .0135, -.058), (.020, .0125, -.092)], .0095, 9, .55); reeds([(-.010, Y, .026), (-.036, .0140, .020), (-.064, .0115, .012)], .0080, 8, .55); reeds([(.010, Y, .026), (.036, .0140, .022), (.066, .0115, .018)], .0080, 8, .55); L = []
    for j in range(17): a = j / 17 * TAU; L.append(tube(smooth_path([(np.cos(a) * .0085, Y + np.sin(a) * .0080, .040), (np.cos(a) * .0215, Y + .002 + np.sin(a) * .0178, .056), (np.cos(a) * .0185, Y + .002 + np.sin(a) * .0155, .072), (np.cos(a) * .004, Y + .002 + np.sin(a) * .004, .083)], 4), .0040, 6))
    h = add(L); h.V[:, 1] = np.maximum(h.V[:, 1], .0006); b.cord(h, c); b.cord(ball(.019, .0155, .019, 16).move(0, Y + .002, .062), ('#7c7836', '#4c4a1e'), ink=.2)
    rg = lambda x, z, r, an, n=3, sq=.94: add([tube([(np.cos(a) * r, max(np.sin(a) * r * sq, -.0155), (j - (n - 1) / 2) * .0034) for a in np.linspace(0, TAU, 22)], .0021, 6) for j in range(n)]).rot('y', an).move(x, Y, z); L = [rg(0, .0395, .0135, 0), rg(0, -.024, .0182, 0, 2), rg(0, .004, .0182, 0, 2)]; b.cord(add(L), k_); b.cord(add([rg(x, z, r, an, 2).move(0, dy, 0) for x, z, r, an, dy in ((-.0165, -.076, .0125, 8, -.0045), (.0185, -.076, .0125, -8, -.0045), (-.050, .0165, .0110, 78, -.0045), (.052, .0198, .0110, 96, -.0045))]), k_); b.steel(tube([(-.026, Y + .024, .006), (.024, Y + .0165, .014)], [.0014, .0012], 6)); b.steel(ball(.0060, n=12).move(-.027, Y + .0245, .0058), .0, ('#c8ccd6', '#7a7c86'))


# ================================================================== the Alchemist's small flasks
def stopped(b, r, y, h, c=('#b48c54', '#7a5a34'), seed=1): b.bone(lathe([(r * .86, y - .004), (r * .95, y + h * .3), (r * 1.10, y + h * .85), (r * .95, y + h), (.0001, y + h * 1.02)], 16, wear=.0008, seed=seed), c)


@model('fl_brinejar', stands=True, lean=22)
def _(b):
    """sea water kept in a green glass jar: weed and a shell in it, a waxed cloth tied over its mouth, salt dried on its shoulder and the brine still weeping out"""
    b.add(lathe([(.0001, .005), (.036, .005), (.0445, .020), (.0455, .044), (.0001, .044)], 44), 'glass', '#3f8a8e', None, (.16,), shine=.5, gloss=22, ink=.3); b.weed([(-.018, .008, -.040), (-.022, .022, -.0445), (-.012, .034, -.0455), (-.016, .044, -.0440)], .0075, 3, ('#7a9a4a', '#4a6430')); b.weed([(.004, .008, -.042), (.010, .020, -.0455), (.006, .032, -.0460)], .0060, 5, ('#7a9a4a', '#4a6430')); b.bone(add([lathe([(.0001, .0085), (.0070, .0050), (.0088, .0010), (.0060, 0)], 14).rot('x', -80).move(.022, .017, -.0385)]), ('#ecdcc0', '#a8906c')); b.glass(pot([(.0001, 0), (.036, 0), (.0420, .004), (.0500, .022), (.0505, .044), (.0430, .060), (.0365, .066), (.0365, .074)], .0004, 4, 52), '#a4d0c0', .16)
    cl = ('#d9cba4', '#988a64'); n = 9; fo = lambda u, v: .0036 * np.sin(u * TAU * n) * np.clip((v - .62) / .3, 0, 1) + .0014 * np.sin(u * TAU * 4 + 2) * np.clip((v - .62) / .3, 0, 1); g = grid(lambda u, v: (np.cos(u * TAU) * (np.interp(v, [0, .70, .80, 1], [0, .0375, .0392, .0520]) + fo(u, v)), np.interp(v, [0, .55, .70, .80, 1], [.0800, .0795, .0765, .0690, .0555]) + .0016 * np.sin(u * TAU * 2 + v * 9) * v * (v < .7) + .0030 * np.sin(u * TAU * n + 1.5) * np.clip((v - .8) / .2, 0, 1), np.sin(u * TAU) * (np.interp(v, [0, .70, .80, 1], [0, .0375, .0392, .0520]) + fo(u, v))), 108, 30, wrapu=True); g.T = g.V[:, [0, 2, 1]].copy(); a, w = split(g, lambda v: np.hypot(v[:, 0] + .006, v[:, 2] - .004) - .024 - .006 * noise(v * 70, 3)); b.cloth(w, cl, 900, .3); b.cloth(a, (tone(cl[0], 1.1, .84), tone(cl[1], 1.1, .8)), 900, .3, ink=.12); b.paint(add([curl([(x0, .0800, z0), ((x0 + x1) / 2 + .003, .0808, (z0 + z1) / 2), (x1, .0790, z1)], .0008, .0003, 4) for x0, z0, x1, z1 in ((-.004, .002, -.028, .012), (.002, -.004, .022, -.022), (.000, .006, .010, .030), (-.006, -.004, -.018, -.026))]), '#7a6a44', ink=0)
    b.cord(add([ringy((0, .0690 + .0036 * k, 0), .0410, .0026, 'y', 46) for k in range(2)] + [ball(.0056, n=10).move(.006, .070, -.0425), curl([(.006, .070, -.0425), (.018, .056, -.054), (.014, .040, -.0560)], .0024, .0020), curl([(.006, .070, -.0425), (-.004, .058, -.0545), (-.010, .046, -.0545)], .0024, .0020)]), ('#b89858', '#7a6236')); r = lambda a, y: (np.sin(a) * np.interp(y, [.004, .022, .044, .060], [.0428, .0508, .0513, .0440]), y, -np.cos(a) * np.interp(y, [.004, .022, .044, .060], [.0428, .0508, .0513, .0440])); b.paint(add([tube([r(-.62, .056), r(-.66, .040), r(-.58, .020)], [.0004, .0018, .0008], 6), tube([r(-.50, .050), r(-.52, .038)], [.0004, .0011], 5)]), '#f2fffa', ink=0); b.add(add([ball(.0040 * k, .0022 * k, .0030 * k, 8, .001, j).move(*r(a, y)) for j, (a, y, k) in enumerate(((.75, .054, 1), (.86, .049, .8), (.66, .048, .7), (.94, .056, .8)))]), 'sheet', '#f6f8f8', '#c8d4d8', (0, 0, 0, .1), shine=.3, ink=.2)


@model('fl_draught', stands=True, size=.96)
def _(b):
    c = ('#a06a3e', '#643c20'); m = pot([(.0001, 0), (.030, 0), (.034, .004), (.036, .030), (.034, .056), (.022, .074), (.0125, .084), (.0115, .100), (.0150, .102), (.0150, .108), (.0115, .110)], .0008, 6, 44); top, bot = part(m, lambda v: .050 + .004 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 5) - v[:, 1]); b.stone(top, ('#8c5630', '#542f17'), shine=.9, gloss=20); b.stone(bot, ('#a5794c', '#6e4c2c'), shine=.35); stopped(b, .0118, .108, .012); b.iron(add([tube(smooth_path([(s * .0150, .090, 0), (s * .0185, .106, -.003), (s * .012, .121, -.002), (0, .1235, 0)], 5), .0014, 6) for s in (-1, 1)] + [ringy((0, .090, 0), .0138, .0017, 'y', 20)]), .2); b.stone(curl([(.0125, .092, .004), (.034, .092, .012), (.044, .074, .016), (.035, .056, .012)], .0052, .0050, 10), ('#8c5630', '#542f17'), shine=.9, gloss=20)
    b.add(add([ball(.0056 * k, .0048 * k, .0050 * k, 10).move(x, y, z) for x, y, z, k in ((-.004, .111, -.0125, 1), (-.009, .1075, -.0125, .8), (.002, .106, -.0145, .9), (-.005, .1005, -.0135, .7))]), 'sheet', '#e6dcc0', '#b8a888', (0, 0, 0, .2), shine=.5)


@model('fl_firepot', stands=True, size=.98)
def _(b):
    c = ('#a2583a', '#643020'); b.stone(pot(shell_of([(.026, 0), (.030, .003), (.046, .024), (.047, .042), (.034, .060), (.024, .066), (.026, .073), (.029, .075)], .006), .0014, 5, 46), c, shine=.12); b.add(lathe([(.0001, .064), (.021, .064)], 26), 'ember', '#2a1a14', '#7a7068', (.35, 0, 0), shine=.1); cl = add([ball(.0062 * k, .0052 * k, .0058 * k, 7, .0014, j).move(x, .0655, z) for j, (x, z, k) in enumerate(((-.008, -.006, 1.1), (.007, -.008, 1), (.001, .006, 1.2), (.012, .006, .8), (-.012, .007, .8)))]); b.add(cl, 'ember', '#3a2018', '#9a8f86', (.42, 0, 0), shine=.1)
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


@model('fl_haste', turn=18, size=1.12)
def _(b):
    """quicksilver: a thick green-glass flask on its side, unstopped; the metal in it is a mirror, the room dark in its middle and the window bright on its back, and it has run out into beads"""
    y = .0265; W0, K, L_ = ('#eef4ff', '#a8b6cc'), ('#2c3442', '#141920'), ('#8696b0', '#56627a'); up_ = A((0, .78, -.62))
    def merc(m, n=60., amp=.05, bead=False):                          # what a bright metal shows: seen square on a pale sky, then a hard dark band that wanders, then grey down to its foot
        N = np.zeros_like(m.V); fn = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); [np.add.at(N, m.F[:, k], fn) for k in range(3)]; N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]; g = N @ (A((-.18, .42, .89)) if bead else up_); g = g * np.sign(np.sum(N * (m.V - m.V.mean(0)), 1).mean()); ce = m.V[m.F].mean(1); t = g[m.F].mean(1) + amp * np.sin(ce[:, 0] * n * 6 + ce[:, 2] * n * 3); pick = lambda s: Mesh(m.V, m.F[s], crease=.2).one() if s.any() else None
        for q, c in (((pick(t > .22), W0), (pick((t > -.12) & (t <= .22)), K), (pick(t <= -.12), L_)) if bead else ((pick(t > .90), K), (pick((t > .70) & (t <= .90)), W0), (pick((t > .44) & (t <= .70)), K), (pick(t <= .44), L_))):
            if q is not None: b.add(q, 'plain', c[0], c[1], (0, 0, 0), shine=.5, gloss=26, ink=.35)
    merc(sdf(lambda p: smax(s_ell(p, (-.034, y, 0), (.0325, .0225, .0300)), p[..., 1] - y - .006, .012), (-.070, 0, -.034), (.004, y + .012, .034), .0012), 12., .12); b.glass(turned([(.0001, -.072), (.018, -.070), (.0280, -.057), (.0300, -.038), (.0250, -.014), (.0128, .002), (.0104, .010), (.0104, .030), (.0142, .032), (.0142, .038), (.0104, .040)], y, 42).scale(1, .96, 1), '#7fc49c', .20, own=.12)
    merc(sdf(lambda p: smin(smin(smin(s_ell(p, (.064, .0040, -.004), (.021, .0105, .014)), s_ell(p, (.086, .0036, -.018), (.015, .0095, .011)), .010), s_cap(p, (.034, .0190, 0), (.052, .0040, -.002), .0046, .0056), .008), s_ell(p, (.066, .0034, -.022), (.010, .0080, .008)), .008), (.02, .0001, -.040), (.108, .030, .018), .0012))
    for x, z, r in ((.114, -.038, .0105), (.094, -.052, .0078), (.124, -.010, .0090), (.066, -.048, .0090), (.106, .010, .0062), (.134, -.028, .0052)): merc(ball(r, r * .80, r, 40).move(x, r * .74, z), 20., .0, True)
    b.bone(turned([(.0001, 0), (.0104, .0005), (.0122, .013), (.0132, .022), (.0001, .023)], .0130, 18, wear=.0008).rot('y', 62).move(.016, 0, -.056), ('#c2955c', '#80603a')); b.leather(add([ringy((.0165 + .005 * k, y * .97, 0), .0118, .0024, 'x', 24) for k in range(2)]), LT); W = lambda a0, x0, x1, r_, rr: b.paint(tube(np.array([(x0 + (x1 - x0) * s, y + np.cos(a0) * rr * .96, -np.sin(a0) * rr) for s in np.linspace(0, 1, 9)]), np.sin(np.linspace(.1, 3.04, 9)) * r_, 5), '#f6fffa', ink=0); W(.55, -.054, -.026, .0019, .0302); sit(b)


@model('fl_simple', stands=True, size=.98)
def _(b):
    b.add(lathe([(.0001, .005), (.025, .005), (.0255, .050), (.0001, .050)], 30), 'glass', '#4f7a34', None, (.16,), shine=.9); b.glass(pot([(.0001, 0), (.026, 0), (.029, .004), (.0290, .056), (.024, .066), (.0120, .073), (.0110, .092), (.0145, .094), (.0145, .098)], .0004, 4, 40), '#7ea06a'); stopped(b, .0112, .096, .013); b.cord(add([ringy((0, .076, 0), .0130, .0026, 'y', 22), ringy((0, .0810, 0), .0126, .0024, 'y', 22), curl([(.002, .078, -.013), (.014, .064, -.028), (.020, .040, -.036), (.026, .014, -.040)], .0022, .0018, 6)]), CRD)
    sprig(b, [(.040, .004, -.036), (.012, .007, -.042), (-.020, .006, -.040), (-.050, .004, -.030)], 4, .030, 5, ('#b7c394', '#7f9062')); sprig(b, [(.036, .008, -.040), (.006, .012, -.050), (-.026, .008, -.056)], 3, .026, 9, ('#a9b888', '#728458')); b.cord(add([ringy((.026, .008, -.039), .0060, .0020, 'x', 14)]), CRD)
