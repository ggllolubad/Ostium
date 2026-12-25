import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
s0=rp.s.index("@model('rx_antlered_mother'"); e0=rp.s.index("@model('rx_lady_of_the_bower'")
rp.s=rp.s[:s0]+'''def shelf(b, at, d, r, c, seed, n=(0, 1, 0), th=.10):
    """one tier of a bracket fungus: a thick root thinning to a wavy lip, dull velvet above with a faint zone or two, pale and pored below"""
    q = rng(seed); d = A(d, float); d /= np.linalg.norm(d); n = A(n, float); n = n - d * (n @ d); n /= np.linalg.norm(n); s = np.cross(d, n); ph = q.uniform(0, 6, 4); wa = 2.6 + q.uniform(-.2, .3)
    def f(u, v, k=0.): a = (v - .5) * wa; R = r * u * (1 + .10 * np.sin(a * 3 + ph[0]) + .06 * np.sin(a * 7 + ph[1]) + .03 * np.sin(a * 13 + ph[2])); h = r * (.10 * np.sin(u * 2.6) - .20 * u ** 2.4 + (.055 * np.sin(a * 6 + ph[1]) + .035 * np.sin(a * 11 + ph[3])) * u ** 3 + .010 * np.sin(u * 21) * u) - k * r * (th * 2.4 * (1 - u) ** 1.2 + .035); return A(at) + d * (np.cos(a) * R)[..., None] + s * (np.sin(a) * R)[..., None] + n * h[..., None]
    U = np.concatenate([np.linspace(0, .84, 12), np.linspace(.87, 1, 5)]); vv = np.linspace(0, 1, 40); uu, V_ = np.meshgrid(U, vv, indexing='ij'); m = 40; nr = len(U); top = f(uu, V_).reshape(-1, 3); bot = f(uu, V_, 1.).reshape(-1, 3); g = newpid()
    def cells(a, e): i = (np.arange(a, e)[:, None] * m + np.arange(m - 1)[None]).ravel(); return np.concatenate([np.stack([i, i + m, i + m + 1], 1), np.stack([i, i + m + 1, i + 1], 1)])
    z = [(0, 4, c[0]), (4, 6, c[1]), (6, 10, c[0]), (10, 11, c[1]), (11, nr - 3, c[0]), (nr - 3, nr - 1, c[2])]
    for col in dict.fromkeys(x[2] for x in z): x = Mesh(top.copy(), np.concatenate([cells(a, e) for a, e, cc in z if cc == col]), crease=.2); kit.BODY[int(x.P[0])] = g; b.add(x, 'fur' if col != c[2] else 'food', *col, (0, 0, 0) if col != c[2] else (.05, .6), shine=.03, ink=.75)
    i = np.arange(m - 1); L = (nr - 1) * m; o = len(top); rim = np.concatenate([np.stack([L + i, L + i + 1, o + L + i + 1], 1), np.stack([L + i, o + L + i + 1, o + L + i], 1)] + [np.stack([np.arange(nr - 1) * m + k, (np.arange(nr - 1) + 1) * m + k, o + (np.arange(nr - 1) + 1) * m + k], 1) for k in (0, m - 1)] + [np.stack([np.arange(nr - 1) * m + k, o + (np.arange(nr - 1) + 1) * m + k, o + np.arange(nr - 1) * m + k], 1) for k in (0, m - 1)]); x = Mesh(np.concatenate([top, bot]), np.concatenate([cells(0, nr - 1) + o, rim]), crease=.3); kit.BODY[int(x.P[0])] = g; b.add(x, 'food', *c[3], (.05, 1.6), shine=.08, ink=.75)
SHELF = dict(pink=(('#a87a84', '#5e3c46'), ('#8c626e', '#4c2f38'), ('#e2d2c4', '#a08c7e'), ('#cdb8a4', '#857262')), violet=(('#857c98', '#474058'), ('#6e6682', '#383248'), ('#d8d2d4', '#969094'), ('#c4b8b0', '#7e746c')), yellow=(('#a89a68', '#5e5434'), ('#8c7e52', '#4a4228'), ('#e0d6b4', '#9c9068'), ('#ccbe98', '#82765a')))


@model('rx_antlered_mother', turn=0, size=1.12)
def _(b):
    """the Antlered Mother: the great fork of her antler, broken off below the burr, furrowed and pearled, one tine snapped; two tiers of shelf fungus and the roses growing on it, beard moss trailing to the floor; in the fork an empty hollow with the torn roots that held the Tooth"""
    q = rng(5); C = A((.006, .060, -.066)); lines = [      # points, thick at the start, thin at the end; the two halves are no mirror of each other
        ([(.014, .042, -.214), (.004, .050, -.140), C], .0310, .0290), ([C, (-.070, .084, -.012), (-.148, .098, .040), (-.206, .090, .118), (-.222, .066, .196), (-.196, .052, .262)], .0245, .0022), ([C, (.062, .080, .012), (.118, .088, .082), (.196, .078, .128), (.262, .060, .132)], .0240, .0120),
        ([(-.064, .082, -.016), (-.088, .118, .062), (-.080, .136, .130), (-.046, .140, .190)], .0150, .0016), ([(-.150, .098, .042), (-.222, .124, .034), (-.282, .132, .072), (-.306, .124, .118)], .0140, .0016), ([(-.212, .086, .146), (-.262, .086, .190), (-.276, .076, .236)], .0100, .0014), ([(-.002, .046, -.166), (-.074, .046, -.206), (-.140, .064, -.196), (-.176, .092, -.156)], .0150, .0016),
        ([(.068, .080, .016), (.056, .116, .092), (.074, .132, .160), (.112, .130, .214)], .0150, .0016), ([(.122, .088, .086), (.140, .100, .150), (.182, .104, .206), (.196, .098, .252)], .0130, .0015), ([(.012, .046, -.176), (.066, .040, -.212), (.106, .046, -.222)], .0135, .0100)]
    S = []
    for P, r0, r1 in lines:
        P = smooth_path(P, 5); t = np.linspace(0, 1, len(P)); r = r0 + (r1 - r0) * t ** 1.05
        for i in range(len(P) - 1): d = P[i + 1] - P[i]; d /= np.linalg.norm(d); u = np.cross(d, (0, 1., 0)); u /= np.linalg.norm(u); S.append((P[i], P[i + 1], r[i], r[i + 1], u, np.cross(u, d)))
    def f(p, ridge=1.):
        d = np.full(p.shape[:-1], 9.)
        for a, e, ra, rb, u, v in S: ab = e - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); w = p - (a + t[..., None] * ab); an = np.arctan2(w @ v, w @ u); rr = ra + (rb - ra) * t; d = smin(d, np.linalg.norm(w, axis=-1) - rr * (1 + ridge * .075 * np.sin(an * 7 + 2.2 * noise(p * 13, 2)) * np.clip((rr - .004) / .012, 0, 1)), .007)
        bu = np.linalg.norm((p - A((.011, .044, -.192))) / A((1., .9, .42)), axis=-1) - .041; d = smin(d, bu * .6 + .0022 * noise(p * 80, 8), .006); hol = np.linalg.norm((p - (C + A((.000, .020, .026)))) / A((.80, 1.1, 1.3)), axis=-1) - .0235 + .004 * noise(p * 60, 9); d = smax(d, -hol, .002)
        return smax(d + .0008 * noise(p * 70, 3), -(p[..., 2] + .222 - .20 * p[..., 0]) + .010 * noise(p * 46, 6), .002)
    m = low(body(f, (-.325, -.002, -.250), (.290, .165, .275), .0040)); hl = lambda v: np.linalg.norm((v - (C + A((.000, .020, .026)))) / A((.80, 1.1, 1.3)), axis=1) - .0235 + .004 * noise(v * 60, 9) - .0018; hol_, m = split(m, lambda v: hl(v)); b.add(hol_, 'food', '#4c3226', '#1c100b', (.2, 1.2), shine=.25, ink=.8)
    br, sk = split(m, lambda v: v[:, 2] + .2185 - .20 * v[:, 0] - .010 * noise(v * 46, 6)); sn = split(sk, lambda v: .256 - v[:, 0] + .006 * noise(v * 90, 3)); sk, snap = sn[1], sn[0]
    snap = body(lambda p: smax(np.linalg.norm((p - A((.254, .062, .1315)))[..., 1:], axis=-1) - .0118, np.abs(p[..., 0] - .250) - .008 + .004 * noise(p * 130, 4), .001), (.232, .046, .114), (.268, .080, .150), .0022); b.bone(snap, ('#c9a88c', '#76543e'), shine=.2)
    ends = A([l[0][-1] for l in lines if l[2] < .003]); tip = lambda v: np.min([np.linalg.norm(v - e, axis=1) for e in ends], 0); hgt = lambda v: f(v, 0.); pale, rest = split(sk, lambda v: tip(v) - .058 + .014 * noise(v * 30, 8)); gro = lambda v: -hgt(v) - .0004 - .0009 * np.clip(-v[:, 2] / .15, -.6, 1); mid, dk = split(rest, lambda v: gro(v) + .0004 * noise(v * 60, 5)); base, mid = split(mid, lambda v: v[:, 2] + .100 + .05 * noise(v * 16, 9))
    for x, c, i in ((mid, ('#c4b48e', '#74664a'), 1.), (base, ('#a48c66', '#5c4a32'), .3), (dk, ('#84694a', '#453322'), .1)): b.bone(x, c, shine=.30, ink=i) if x is not None and len(x.F) else None
    b.bone(pale, ('#efe7d0', '#a4967a'), shine=.8, ink=.3); b.bone(br, ('#a87058', '#5a3428'), ink=.4) if br is not None else None
    Gs = lambda v: grad(lambda p: f(p, 0.), v); PP = skin(base, .0100, 4)[0]; PP = PP[(PP[:, 2] < -.150) & (PP[:, 1] > .012)]; b.bone(low(add([ball(r_, r_ * .8, r_, 9).move(*p) for p, r_ in zip(PP, q.uniform(.0014, .0036, len(PP)))])), ('#b09a74', '#64523a'), shine=.35, ink=.5)      # the pearls round the burr
    T = Top([sk], .004); up_ = lambda x, z, h=-.004: (x, float(T(x, z)) + h, z); R_ = []
    for k in range(34):                   # roots, all broken off, round the empty hollow
        a = TAU * k / 34 + q.normal() * .08; o = C + A((np.cos(a) * .022, .020 + .012 * np.sin(k * 2.1), .026 + np.sin(a) * .031)); y_ = float(T(o[0], o[2])); o[1] = min(y_, C[1] + .040) - .003; u = A((-np.cos(a) * .55, .75, -np.sin(a) * .55)) + q.normal(size=3) * .22; u /= np.linalg.norm(u); l = q.uniform(.009, .026); t = np.linspace(0, 1, 6); w = q.uniform(.0016, .0036); R_.append(tube(o + u * (l * t)[:, None] + A((np.cos(a + 1.5), .1, np.sin(a + 1.5))) * (l * q.uniform(-.4, .4) * t ** 2)[:, None], w * (1 - .45 * t), 6))
    b.add(add(R_[::2]), 'food', '#6e4c38', '#2e1c14', (.05, .8), shine=.2, ink=.8); b.add(add(R_[1::2]), 'food', '#8a6a52', '#402a1e', (.05, .8), shine=.2, ink=.8)
    for k, (x, y, z, r, c) in enumerate(((.128, .070, .062, .078, 'violet'), (.150, .084, .082, .066, 'pink'), (.106, .088, .044, .058, 'pink'), (.166, .098, .100, .044, 'yellow'), (.124, .102, .064, .036, 'yellow'))): shelf(b, (x, y, z), (.74 - .06 * k, .10, -.70 + .05 * k), r, SHELF[c], k + 3, (.10, 1, .22))      # two tiers, one on the outside of each beam
    for k, (x, y, z, r, c) in enumerate(((-.196, .078, .084, .062, 'yellow'), (-.184, .092, .068, .048, 'violet'), (-.206, .098, .104, .038, 'yellow'))): shelf(b, (x, y, z), (-.92, .10, -.34 + .1 * k), r, SHELF[c], k + 12, (-.10, 1, .20))
    rose(b, up_(.054, -.044, .004), .034, (.2, 1, -.55), ROSE['dusk'], 3, 3); rose(b, up_(-.046, -.052, .002), .029, (-.3, 1, -.6), ROSE['lilac'], 5, 3); rose(b, up_(.082, .012, .000), .021, (.5, 1, -.3), ROSE['plum'], 7, 2)
    M3 = [[], [], []]                     # beard moss: threads, tangled, that trail on the floor where they reach it
    for x0, z0, x1, z1, k, lm in ((-.092, .004, -.160, .046, 330, 1.0), (.020, -.160, -.060, -.200, 150, .7), (.084, .040, .112, .074, 90, .6)):
        for _ in range(k):
            u = q.random(); p = A(up_(x0 + (x1 - x0) * u + q.normal() * .005, z0 + (z1 - z0) * u + q.normal() * .006, .001)); l = lm * q.uniform(.035, .135) * (.55 + .8 * np.sin(u * np.pi)); st_ = 9; h = A((q.normal() * .35, .10, -1.)); Q = [p]
            for j in range(st_): h = h * .72 + A((q.normal() * .42, -.62, -.30 + q.normal() * .30)) * .55; h /= np.linalg.norm(h); nx = Q[-1] + h * l / st_ * 1.25; (h.__setitem__(1, 0.) if nx[1] < .0016 else None); nx[1] = max(nx[1], .0014 + .003 * q.random()); Q.append(nx)
            M3[int(q.integers(3))].append(tube(A(Q), np.linspace(.0015, .0006, st_ + 1) * q.uniform(.8, 1.5), 4))
    for g_, c in zip(M3, (('#87906a', '#4a5238'), ('#6c7654', '#3a422c'), ('#a0a684', '#5e664a'))): b.add(low(add(g_)), 'hide', *c, shine=.03, ink=.14)
    moss(b, [up_(-.104, .010, 0), up_(-.122, .022, 0), up_(-.140, .034, 0), up_(-.156, .044, 0), up_(-.006, -.176, 0), up_(-.030, -.188, 0)], .012, 3, ('#7e8862', '#454d34')); b.bone(add([low(ball(.0100, .0090, .0090, 14, .0009, k).move(x, .0095, z)) for k, (x, z) in enumerate(((.150, -.176), (.172, -.184), (.194, -.180), (.236, -.140)))]), ('#ddcfa8', '#86764e'), shine=.5); b.cord(tube([(.128, .003, -.166), (.150, .009, -.176), (.172, .009, -.184), (.194, .009, -.180), (.212, .003, -.190)], .0018, 5), ('#8a7048', '#54422a'))


'''+rp.s[e0:]
# ---------------- Lion: clefts between the toes, duller puffballs, no blots
rep("enumerate((-.112, -.038, .038, .112))]","enumerate((-.120, -.040, .040, .120))]"); rep("* (P @ d > .085); ","* (P @ d > .085); keep_ = ~((np.min([np.abs(P @ s - w_) for w_ in (-.080, 0, .080)], 0) < .0085) & (P @ d > .100)); P, N, cl = P[keep_], N[keep_], cl[keep_]; ")
rep("(.050, .050, .0165), (.070, .066, .0120), (.040, .072, .0105), (-.150, .040, .0135), (-.132, .056, .0100)","(.050, .050, .0120), (.066, .062, .0088), (.040, .066, .0078), (-.150, .040, .0100), (-.134, .052, .0074)"); rep("'#dccf7a', '#8a7a38', (.15, 1.2), shine=.2)","'#b8ac78', '#6e6238', (.45, 2.4), shine=.03)")
line("    moss(b, [up_(l, w, 0) for l, w in ((-.010, .056)","")
rp.done()
