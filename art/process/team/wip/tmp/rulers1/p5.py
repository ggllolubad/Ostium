R='/home/claude/ostium/tools/art/items3d/'
s=open(R+'rulers_a.py').read()
def r(a,b):
    global s; assert s.count(a)>=1,a[:90]; s=s.replace(a,b)
# 1 barrow
r("np.radians(np.linspace(20, 205, 60))","np.radians(np.linspace(18, 164, 60))")
# 2 crucible seams: hot at the mouth, dying toward the break
i=s.index("    hz = lambda v: np.clip((v[:, 2] - .040) / .10, 0, 1)"); j=s.index("c1, c2 = split(clay, lambda v: noise(v * 13, 8) + .3)")
s=s[:i]+'''    hz = lambda v: 1.05 - np.clip(v[:, 2] / .20, 0, 1.2) + .42 * noise(v * 11, 6); hot, clay = split(sh, lambda v: cells(uv(v), 21, 5) - .0012 - .0052 * np.clip(hz(v), 0, 1) ** 1.6 * (1 + .5 * noise(v * 17, 9))); g1, rs = split(hot, lambda v: .80 - hz(v)); g2, rs = split(rs, lambda v: .52 - hz(v)) if rs is not None else (None, None); g3, g0 = split(rs, lambda v: .24 - hz(v)) if rs is not None else (None, None); b.add(g0, 'stone', '#1a1412', '#0c0908', (0, .4, 0), shine=.1, ink=.2) if g0 is not None else None; [b.glow(x, c, p, ink=.2) for x, c, p in ((g1, '#ffb54a', 1.4), (g2, '#ee6e1c', 1.05), (g3, '#8c2c0e', .75)) if x is not None and len(x.F)]; '''+s[j:]
# 3 brine: hemp, no elbow; pearls of every size
r("Q0 = smooth_path([(-.110, .070, .120), (-.150, .012, .152), (-.090, .010, .176), (-.010, .010, .164)], 8); co = ('#c2a48c', '#7a5a4c'); b.cord(add([rope(Q, r, 0, lay=.55), rope(Q0, r, 0, lay=.55)]), co)","Q0 = smooth_path([(-.110, .070, .120), (-.126, .036, .152), (-.150, .010, .176), (-.186, .009, .194)], 8); co = ('#a09a8a', '#565046'); b.cord(add([strandrope(Q, r), strandrope(Q0, r)]), co)")
r("for i in (24, 56, 86)]), ('#b08a74', '#6c4a3e'))","for i in (24, 56, 86)]), ('#928b7a', '#4c463c'))"); r("fray(Q0[-1], (1, -.2), r, 14, 6)","fray(Q0[-1], (-1, .5), r * .8, 20, 6)")
r("((8, .0120), (16, .0145), (34, .0125), (42, .0150), (66, .0130), (76, .0115), (94, .0130))","((8, .0095), (16, .0160), (34, .0105), (42, .0175), (66, .0120), (76, .0085), (94, .0145))"); r("(((-.030, .074, .060), .0120), ((.200, .040, -.040), .0130), ((.020, .010, -.166), .0110), ((-.046, .012, -.150), .0130))","(((-.030, .074, .060), .0110), ((.200, .040, -.040), .0100), ((.020, .010, -.166), .0085), ((-.046, .012, -.150), .0155))")
# 4 titan: no pegs
i=s.index("    k_ = len(b.parts); b.glow(low(add([tube([(x, y, -.166)"); j=s.index("b.grains([(-.040, 0, -.200)"); s=s[:i]+"    "+s[j:]
# 5 the wing is torn off at the joint
r("(-.106, .006, -.030), (.050, .052, .058), .0036), 'hide', '#e6e6e2', '#96989a', shine=.15); laid(b, k0, lambda m: m.scale(1.12)","(-.106, .006, -.030), (.026, .052, .058), .0036), 'hide', '#e6e6e2', '#96989a', shine=.15); b.add(low(body(lambda p: smax(s_ell(p, (.022, .027, -.004), (.013, .0145, .0145)), -s_ell(p, (.036, .028, -.005), (.010, .008, .008)), .004) + .0030 * noise(p * 130, 5), (.004, .006, -.026), (.042, .048, .018), .0020)), 'food', '#94403a', '#481a1a', (.3, 1.2), shine=.8); b.bone(add([tube([(.012, .027, -.004), (.040, .029, -.008), (.052, .030, -.010)], [.0050, .0046, .0058], 9), tube([(.012, .022, .003), (.034, .022, .004), (.041, .022, .005)], [.0032, .0030, .0010], 7)]), ('#e0d4b4', '#8e7e58')); G4 = [quill(A((.018 - k * .0095, 0, -.004 + .004 * k)), np.radians(188 - k * 11), .052 - .002 * k, .019, .040 - .0008 * k) for k in range(9)]; b.add(add(G4), 'hide', '#c4c8ca', '#74787c', shine=.15, ink=.8); laid(b, k0, lambda m: m.scale(1.12)")
r("b.leather(tube(smooth_path([(-.090, .034, .062), (-.052, .050, .034), (-.026, .058, -.004), (-.020, .040, -.032)], 6), .0034, 6), ('#5a4030', '#2e1f16'))","b.leather(add([tube(smooth_path([(-.140, .058, .074), (-.096, .062, .044), (-.050, .064, .010), (-.026, .050, -.026)], 6), .0034, 6), ringy((0, 0, 0), .0215, .0036, 'x', 18).rot('y', 12).move(-.150, .034, .078)]), ('#5a4030', '#2e1f16'))")
# 6 the stern half's port has lost its lid
i=s.index("        gx, gz = (.120, .190); T = lambda m:"); j=s.index("        b.paint(low(burn((.120, 0, .190), 1.0 + s")
s=s[:i]+'''        gx, gz = (.120, .190) if s < 0 else (.134, .196); T = lambda m: m.place(on(gx, gz) + (0, .004, 0), (1, -.12, .06 if s < 0 else .02), (0, 1, 0), (0, 0, 1)); LD = lambda m: T(m) if s < 0 else T(m.rot('y', 34).rot('x', -9).move(.026, .006, -.052))
        if s > 0: b.paint(T(box(-.029, .029, -.004, .0012, -.029, .029, .001)), '#120e0e', ink=.4, shine=0); b.wood(T(add([box(-.036, .036, -.004, .0060, z0, z0 + .008, .002, (4, 1, 1), .0012, 50) for z0 in (-.037, .029)] + [box(x0, x0 + .008, -.004, .0060, -.037, .037, .002, (1, 1, 4), .0012, 51) for x0 in (-.037, .029)])), ('#5a4c3e', '#2e261f'), 2.4, .4); b.iron(T(box(-.0225, -.0135, .0050, .0085, .030, .052, .0012).rot('y', -12)), .3, ('#3c3b44', '#6a3d2a'), .4)
        b.wood(LD(add([box(-.031, .031, 0, .0090, z0, z0 + .0205, .0022, (4, 1, 1), .0012, 40 + k, 26) for k, z0 in enumerate((-.031, -.0100, .0110))])), ('#6e4a3a', '#38241c'), 2.4, .4); b.iron(LD(add([box(x_ - .0045, x_ + .0045, .0080, .0125, -.033, .041 if s < 0 or x_ > 0 else .022, .0012) for x_ in (-.018, .018)])), .3, ('#3c3b44', '#6a3d2a'), .4)
'''+s[j:]
r("low(burn((.120, 0, .190), 1.0 + s, .075, .0024, 5 + s,","low(burn((.120, 0, .190) if s < 0 else (.070, 0, .225), 1.0 + s, .075 if s < 0 else .052, .0024, 5 + s * 2,")
# 7 crown: points away from us, weed no caterpillar
r("@model('rx_drowned_king', turn=0, size=1.04)","@model('rx_drowned_king', turn=212, size=1.0)"); r("b.weed(Q, .0105, i + 2, ('#4a5e34', '#28381e'))","b.weed(Q, .0070 if dn else .0095, i + 2, ('#44562f', '#26341c'))")
# 8 storm-catcher: the right cable torn short, its clamp thrown off
r("(1, [(.236, .040, .096), (.268, .026, .046), (.262, .017, -.016), (.300, .017, -.070), (.276, .017, -.140)])","(1, [(.236, .040, .096), (.266, .026, .056), (.286, .017, .014), (.262, .017, -.030)])")
r("i = len(Q) - 16; dd","i = len(Q) - (16 if s < 0 else 10); dd"); r("c0 = e + d * .066 + u * (.0); k0 = len(b.parts)","c0 = e + d * .066 if s < 0 else A((.232, 0, -.128)); k0 = len(b.parts)"); r("+ s * 8).move(c0[0], 0, c0[2]))","+ (-8 if s < 0 else 118)).move(c0[0], 0, c0[2]))")
# lightning: one long bolt that forks, a few short ones, never the same
i=s.index("def sparks(b, at"); j=s.index("def burn(P0, d, L")
s=s[:i]+'''def sparks(b, at, n=9, L=.030, r=.0013, seed=1, c='#ffe08a', up_=0.6, gap=.35):
    """lightning off the tip of something: one or two long crooked bolts that fork, a few short ones; no two tips alike"""
    q = rng(seed * 13 + 5); o = []; n = max(2, int(n * q.uniform(.30, .55))); turn = q.random() * TAU
    for k in range(n):
        big = k < 1 + (seed % 2); a = turn + (k / n + q.normal() * .10) * TAU * q.uniform(.4, .75); el_ = q.uniform(.15, .9) * up_; d = A((np.cos(a), el_, np.sin(a))); d /= np.linalg.norm(d); l = L * (q.uniform(1.5, 2.2) if big else q.uniform(.35, .75)); m = 7 if big else 3; P = [A(at) + d * L * gap * .3]
        for i in range(m): s = np.cross(d, q.normal(size=3)); s /= np.linalg.norm(s); P.append(P[-1] + d * l / m + s * l * .13 * (1 if i % 2 else -1) * q.uniform(.3, 1.2))
        P = A(P); P[:, 1] = np.maximum(P[:, 1], .003); o.append(tube(P, np.linspace(r * (1.15 if big else .8), r * .25, m + 1), 5))
        for i in ((2, 4) if big else ()): s = np.cross(d, q.normal(size=3)); s /= np.linalg.norm(s); e = d * .7 + s * .8; f0 = l * q.uniform(.18, .34); o.append(tube([P[i], P[i] + e * f0 * .5 + d * f0 * .12, P[i] + e * f0], [r * .7, r * .5, r * .15], 5))
    b.glow(add(o), c, 1.6, ink=0); b.nofit.append(len(b.parts) - 1)
'''+s[j:]
# 9 whale: thicker, its corner folded back over, furrows
r("top = lambda x, z: .040 + .070 *","top = lambda x, z: .056 + .062 *"); r("- .0065 * np.maximum(np.sin((z * 1.0 - x * .28) * 150 + 1.2 * np.sin(x * 14)), 0) ** 2 * np.clip((x + .02) / .10, 0, 1)","- .0095 * np.maximum(np.sin((z * 1.0 - x * .22) * 128 + .8 * np.sin(x * 11)), 0) ** 3 * np.clip((x + .10) / .12, 0, 1)")
r("- .024, .060) - .008 * noise(v * 30, 5); fat, hd","- .020, .084) - .008 * noise(v * 30, 5); fat, hd")
r("    on = lambda p: A((p[0], float(top(p[0], p[2])) + .0006, p[2])); H = [","""    def fold(m_):                          # the near left corner has fallen back over itself: the fat side up
        n_ = A((-.80, 0, -.60)); V = m_.V; t = (V - A((-.150, 0, -.052))) @ n_; k = t > 0; R_ = .074; th_ = np.minimum(t / R_, 2.55); rest = np.maximum(t - R_ * 2.55, 0); h = np.minimum(V[:, 1], R_ * .86); along = (R_ - h) * np.sin(th_) + rest * np.cos(2.55); yy = R_ - (R_ - h) * np.cos(th_) + rest * np.sin(2.55); W_ = V + n_ * (along - t)[:, None]; W_[:, 1] = yy + np.maximum(V[:, 1] - h, 0) * np.cos(th_); m_.V = np.where(k[:, None], W_, V); return m_
    [fold(p_[0]) for p_ in b.parts]; on = lambda p: A((p[0], float(top(p[0], p[2])) + .0006, p[2])); H = [""")
r("b.barnacles((-.215, float(top(-.215, -.060)) - .002, -.060), 7, .014, 3)","b.barnacles((-.060, float(top(-.060, .130)) - .002, .130), 7, .014, 3)")
# 10 the axle stump
i=s.index("b.wood(add([sweep([(x, .092, z), (x + dx, .092 + l * .6, z)"); j=s.index("\n",i)
s=s[:i]+'''b.wood(add([sweep([(x, .086, z), (x + dx, .086 + l * .6, z + dz * .5), (x + dx * 2, .086 + l, z + dz)], [(-1, -1), (1, -.8), (.9, 1), (-.8, .9)], [[w1, w2], [w1 * .7, w2 * .75], [.001, .0014]], crease=.9) for x, z, dx, dz, l, w1, w2 in ((-.020, -.016, .003, .004, .040, .012, .017), (.008, -.020, -.004, -.002, .022, .016, .012), (.022, .006, .002, .006, .056, .011, .022), (-.008, .012, -.003, -.003, .016, .019, .013), (.004, .026, .006, -.004, .034, .024, .008))]), ('#5a4230', '#241a14'), 2.4, .3)'''+s[j:]
# 11 rat's feet and an ear
i=s.index("    q = rng(31); b.add(add([shard((np.cos(a) * r_, .092")
s=s[:i]+'''    def paw(at, an, k, kk=1.0):           # a hind foot: the furred shank torn off, a long pink sole, five toes with their nails
        T = lambda m: m.scale(kk).rot('y', an).move(*at); PK = ('#c08c84', '#603838'); b.add(low(T(body(lambda p: smin(s_cap(p, (-.050, .013, 0), (-.010, .010, 0), .0125, .0080), s_cap(p, (-.010, .010, 0), (.036, .008, .002), .0080, .0105), .008) + .0010 * noise(p * 110, k), (-.068, -.001, -.018), (.054, .030, .022), .0022))), 'hide', *PK, shine=.35, gloss=14); b.add(low(T(add([tube(smooth_path([(.036, .008, z), (.056, .0135, z * 1.7), (.074 + l, .0050, z * 2.2)], 5), np.linspace(.0050, .0030, 11), 7) for z, l in ((-.0085, -.006), (-.0042, .004), (.0004, .008), (.0050, .005), (.0095, -.008))]))), 'hide', *PK, shine=.35, gloss=14); b.bone(low(T(add([tube([(.074 + l, .0050, z * 2.2), (.080 + l, .0062, z * 2.3), (.088 + l, .0018, z * 2.4)], [.0026, .0020, .0004], 6) for z, l in ((-.0085, -.006), (-.0042, .004), (.0004, .008), (.0050, .005), (.0095, -.008))]))), ('#d8ccac', '#7c6c4c')); q = rng(k); b.add(low(T(add([tube([(x, .014 + .006 * np.cos(a), .011 * np.sin(a)), (x - .010, .017 + .008 * np.cos(a), .015 * np.sin(a)), (x - .024, .012 + .006 * np.cos(a), .016 * np.sin(a))], [.0030, .0026, .0005], 5) for x, a in zip(q.uniform(-.060, -.022, 70), q.uniform(-1.9, 1.9, 70))]))), 'fur', '#7a6e5e', '#38312a', (0, 0, 0), shine=.1, ink=.12)
    paw((.075, .001, -.236), -34, 5, 1.12); paw((-.236, .001, .066), 148, 8, 1.0)
    ea = thick(grid(lambda u, v: (.030 * u * np.cos((v - .5) * 3.6) + .004, .004 + .012 * u * u * (.4 + np.abs(v - .5) * 1.6), .026 * u * np.sin((v - .5) * 3.6) * (1 - .22 * np.exp(-((v - .72) / .06) ** 2) * u)), 14, 40), .0018).rot('y', 50).move(.176, .002, -.196); b.add(low(ea), 'hide', '#b47c74', '#5a3634', shine=.3)      # an ear, gnawed
'''+s[i:]
# 12 cap: a soft round crown on its side, hollow to be seen
i=s.index("    # a topman's knitted cap, frozen flat over a shroud"); j=s.index("    hoar(b, [w[i0:i0 + 26]")
s=s[:i]+'''    # a topman's knitted cap, lying on its side in the net, a dirty red, sagged, its hollow toward us
    k0 = len(b.parts); CP = ('#7a4034', '#3a1c18'); pr2 = [(.0415, 0), (.0440, .014), (.0445, .028), (.0410, .042), (.0320, .053), (.0180, .059), (.0060, .0605), (.0001, .0600)]; pp = smooth_path(np.array([(a_, c_, 0) for a_, c_ in pr2]), 5)[:, :2]; n_ = len(pp)
    cp = grid(lambda u, v: tuple(np.moveaxis((lambda R_, Y_, a_: np.stack([(R_ + .0010 * np.cos(a_ * 24) * (R_ / .044)) * np.cos(a_) * 1.10, Y_ + .004 * np.sin(a_ * 2 + 1) * (R_ / .044), (R_ + .0010 * np.cos(a_ * 24) * (R_ / .044)) * np.sin(a_) * (.72 - .10 * np.sin(Y_ * 60))], -1))(pp[(u * (n_ - 1)).round().astype(int), 0], pp[(u * (n_ - 1)).round().astype(int), 1], v * TAU), -1, 0)), n_, 150); cp.F = cp.F if np.sum(np.cross(cp.V[cp.F[:, 0]], cp.V[cp.F[:, 1]]) * cp.V[cp.F[:, 2]]) > 0 else cp.F[:, ::-1]; b.cloth(thick(cp, .0036), CP, 330, .35); a_ = np.linspace(0, TAU, 97)[:-1]; b.cloth(add([tube(np.stack([np.cos(a_) * (.0430 + .0010 * np.cos(a_ * 24)) * 1.10, 0 * a_ + y_ + .004 * np.sin(a_ * 2 + 1), np.sin(a_) * (.0430 + .0010 * np.cos(a_ * 24)) * .72], 1), .0062, 8, closed=True) for y_ in (.000, .0085)]), ('#6a372c', '#301613'), 330, .3); b.paint(grid(lambda u, v: (.040 * u * np.cos(v * TAU) * 1.08, .016 + 0 * u, .040 * u * np.sin(v * TAU) * .70), 6, 40), '#1e100e', ink=0, shine=0)
    CT = pt(4, .47) + (.030, .034, .040); laid(b, k0, lambda m: m.rot('x', 68).rot('y', 28).move(*CT)); hoar(b, [A([CT + p for p in ((.004, .032, .006), (.018, .034, .018), (.026, .030, .034))])], .0090, 9)
'''+s[j:]
r("; b.cord(fray((.316, .007, -.124), (0, -1), .0062, 7, 4), RL)","")
# 14 sleeper: a lamp in the mine mouth
i=s.index("fi = grid(lambda u, v: ((u - .5) * .058"); j=s.index("b.wood(T(add([bx(-.044, -.029, -.044, .040, s=2)")
s=s[:i]+'''[b.glow(T(grid(lambda u, v, w=w, h=h, y_=y_: ((u - .5) * w, y_ + 0 * u, -.031 + v * h * np.sqrt(np.clip(1 - ((u - .5) * 1.9) ** 2, .05, 1))), 24, 6)), c, p, ink=0) for w, h, y_, c, p in ((.060, .052, .0040, '#7a240a', .6), (.052, .036, .0044, '#c04c12', .8), (.040, .022, .0048, '#f08a2c', 1.0))]; b.glow(T(rbox(.011, .006, .014, .002).move(.004, .0085, .008)), '#ffe0a0', 1.6, ink=.4); b.iron(T(add([box(-.004, .012, .005, .012, .0150, .0180, .001), box(-.004, .012, .005, .012, -.0010, .0015, .001), tube([(.004, .009, .018), (.004, .010, .030)], .0010, 5)])), .1, ('#3a3436', '#241c1a')); '''+s[j:]
r("v[:, 1] * 1.3 + ((v - C[-1]) @ D[-1])], 1), 70, 4)","v[:, 1] * 1.3 + ((v - C[-1]) @ D[-1])], 1), 125, 4)"); r("lambda v: .0042 - cells(","lambda v: .0030 - cells(")
# 15 matron: one running line joins the waves
r("WV += [P, smooth_path([(e[0], 0, e[1]), (e[0] + .012, 0, e[1] - .024), (e[0] + .034, 0, e[1] - .032), (e[0] + .062, 0, e[1] - .014)], 8)[:, [0, 2]]]","RUN.append(smooth_path([(e[0], 0, e[1]), (e[0] + .008, 0, e[1] - .020), (e[0] + .028, 0, e[1] - .034), (e[0] + .050, 0, e[1] - .026), (e[0] + .066, 0, e[1])], 12)[:, [0, 2]]); WV += [P, RUN[-1]]")
r("    WV = []\n    for k in range(8):","    WV, RUN = [], []\n    for k in range(-1, 8):"); r("for z0 in (.064, .072, -.012): WV","for z0 in (.064, .072): WV")
r("TW = cKDTree(np.concatenate(WV));","TW = cKDTree(np.concatenate(WV)); TR = cKDTree(np.concatenate(RUN));")
r("worn = lambda s, z: np.clip(1.12 +","worn = lambda s, z: np.maximum((TR.query(np.stack([np.ravel(s), np.ravel(z)], 1), distance_upper_bound=.02)[0] < .010).reshape(np.shape(s)) * .80, np.clip(1.12 +"); r("+ .4 * noise(np.stack([s * 40, z * 40, 0 * s], -1), 6), 0, 1)","+ .4 * noise(np.stack([s * 40, z * 40, 0 * s], -1), 6), 0, 1))")
open(R+'rulers_a.py','w').write(s)

t=open(R+'relics_iron.py').read()
def q(a,b):
    global t; assert t.count(a)>=1,a[:90]; t=t.replace(a,b)
q("@model('rl_pry_bar_tip', turn=46)","@model('rl_pry_bar_tip', turn=16)")
q("(.012, .0160, 0), (.042, .0330, 0), (.054, .0600, 0), (.046, .0880, 0), (.030, .1080, 0)], 14)","(.020, .0150, 0), (.052, .0290, 0), (.066, .0540, 0), (.054, .0790, 0), (.022, .0900, 0), (-.022, .0900, 0)], 14)")
q("L1 - .100, L1 - .050, L1], [.0122","L1 - .100, L1 - .050, L1], [.0122"); q("(-.126, -.002, -.040), (.084, .120, .040), .0017","(-.130, -.002, -.040), (.092, .112, .040), .0017")
q("np.where(h > -.0014","np.where(h < .0014"); q("-(l) - .0035 * np.sin(z * 520) - .0030 * np.sin(h * 700 + 1))","-(l) + .010 + .55 * z + .30 * h + .0016 * np.sin(z * 300 + h * 200))"); q("br, m = split(m, lambda v: co(v)[1] - .0042)","br, m = split(m, lambda v: co(v)[1] - .0125 - .55 * v[:, 2] - .30 * co(v)[2])")
q("'#4a5868', '#12151a'","'#4c5054', '#131416'"); q("(P + N_ * (H[:, None] + .0006))","(P - N_ * (H[:, None] + .0006))")
q("slot = lambda l: .0088 *","slot = lambda l: .0100 *"); q("L1 - .058)) / .058","L1 - .066)) / .066"); q("l > L1 - .058, (s_","l > L1 - .066, (s_"); q("np.linspace(L1 - .056, L1 - .001, 12)","np.linspace(L1 - .064, L1 - .001, 12)")
q("b.whole = True; b.glass(rest_, '#ffae58'","b.glow(ball(.0125, .0118, .0118, 14).move(.056, y, -.001), '#fff0c0', 1.6, ink=0); b.whole = True; b.glass(rest_, '#ffae58'")
open(R+'relics_iron.py','w').write(t)
