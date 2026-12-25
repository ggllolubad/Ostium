s=open('/home/claude/ostium/tools/art/items3d/rulers_a.py').read()
def r(a,b):
    global s; assert s.count(a)>=1,a[:80]; s=s.replace(a,b)
i=s.index("def hoar(b, P"); j=s.index("def cap(b, at")
s=s[:i]+'''def hoar(b, P, r, seed=1, step=.7, k=1):
    """a thin crust of frost along a path or several"""
    q = rng(seed); CC = []
    for Q in (P if isinstance(P, list) and np.ndim(P[0]) == 2 else [P]): Q = A(Q, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); g = np.linspace(0, d[-1], max(3, int(d[-1] / (r * step)))); C = np.stack([np.interp(g, d, Q[:, i]) for i in range(3)], 1); CC.append(C[q.random(len(C)) < .92])
    C = np.concatenate(CC); crust(b, C + q.normal(size=C.shape) * r * (.32, .04, .32), r * 1.05, seed)
def shard(at, r, seed=1, sq=(1, 1, 1), n=11):
    """a flat-faced piece of broken ice or stone"""
    from scipy.spatial import ConvexHull
    q = rng(seed); P = q.normal(size=(n, 3)); P /= np.linalg.norm(P, axis=1)[:, None]; P *= A(sq) * r * q.uniform(.75, 1.1, n)[:, None]; h = ConvexHull(P); F = h.simplices.copy(); no = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); fl = np.sum(no * h.equations[:, :3], 1) < 0; F[fl] = F[fl][:, ::-1]; return Mesh(P + A(at), F, crease=.97).one()
'''+s[j:]
# marks on metal lie on the metal, not in rays round a turned thing's middle
r("IRON = ('#4c4f58', '#6a4230')","""_model2 = model
def model(id, **k):
    \"\"\"as rulers.model; the marks on metal lie on it as they fell, not in rays round the middle of what was turned\"\"\"
    def d(f):
        def g(b):
            f(b)
            for p in b.parts:
                if p[1] in ('iron', 'brass'): p[0].T = p[0].V.copy()
        g.__doc__ = f.__doc__; return _model2(id, **k)(g)
    return d


IRON = ('#4c4f58', '#6a4230')""")
s=s.replace("from rulers import _model\n","")
# --- mire
r("g = lambda p: smax(f0(p) - .007 + .0065","g = lambda p: smax(f0(p) + .009 + .0085"); r("'#6f8a3a', '#3c5022', (0, 0, 0), shine=.03, ink=.6","'#5c7230', '#2e3c18', (0, 0, 0), shine=.03, ink=.5"); r("'#54702c', '#2c3e1a', (0, 0, 0), shine=.03, ink=.1","'#48602a', '#263416', (0, 0, 0), shine=.03, ink=.1")
i=s.index("def cap(b, at"); j=s.index("def rivets(P, r"); s=s[:i]+s[i:j].replace("shine=.45, gloss=16","shine=.10, gloss=8")+s[j:]
r("cap(b, C + (-.084, .054, -.052), .036, .022, (-24, 16), seed=7)","cap(b, C + (-.092, .066, -.066), .052, .027, (-88, 30), seed=7)")
# --- leviathan
r("; b.add(low(ball(.021, .017, .020, 10, .005, 3).move(.012, .016, -.096)), 'food', '#8e4658', '#42202c', (.2, 1.0), shine=.9)",""); r("b.add(hd, 'food', *HI, (.06, .7), shine=.55, gloss=14)","b.add(hd, 'food', *HI, (.06, .7), shine=.34, gloss=30)")
# --- dead cart, no icicles
i=s.index("; ices(b, [(tuple(cw[i]"); j=s.index("\n",i); s=s[:i]+s[j:]
r(".0150 + .003 * np.sin(u * 23)",".0140 + .005 * np.sin(u * 23) + .003 * np.sin(u * 61)")
# --- barrow
r("LA = lambda m: m.scale(1.20).rot('x', 74).rot('y', 50)","LA = lambda m: m.scale(1.20).rot('x', 30).rot('y', 60)")
r("PUT = (-.002, -lo, -.022)","PUT = (.060, -lo, .020)")
r("np.radians(np.linspace(222, 332, 40))","np.radians(np.linspace(20, 205, 60))"); r("hoar(b, [X[2:15], X[17:26], X[28:38]], .0072, 4); hoar(b, [X[4:12] + (0, .003, .004)], .0060, 9)","hoar(b, [X[2:17], X[21:34], X[40:57]], .0075, 4)")
r("AT, AN = (-.085, .012, -.095), -37;","k7 = len(b.parts); AN = -37;")
r("(-.205, .024)], AN, AT); bl([(-.030","(-.205, .024)], 0, (0, .001, 0)); k8 = len(b.parts); bl([(-.030"); r("10, (.130, .001, -.185))\n    k0 = len(b.parts); b.iron(low(add([rbox(.020, .022, .108","-24, (.235, .001, -.175)); k9 = len(b.parts)\n    k0 = len(b.parts); b.iron(low(add([rbox(.020, .022, .108")
r("laid(b, k0, lambda m: m.rot('y', AN).move(AT[0], .001, AT[2]))\n","laid(b, k0, lambda m: m.move(0, .001, 0))\n")
i=s.index("    c, s = np.cos(np.radians(AN)), np.sin(np.radians(AN)); on ="); j=s.index("LQ = LA(Mesh(np.array([el(a, Rr(a) + .0080, y)")
s=s[:i]+'''    on = lambda x, dz: (x, .0170, dz); hoar(b, [A([on(x, .010 + .004 * np.sin(x * 60)) for x in np.linspace(*r_, 9)]) for r_ in ((-.198, -.120), (-.090, -.030))], .0085, 7)
    MO = ('#94a884', '#56684e'); moss(b, [on(-.110, -.006), on(-.096, -.012), on(-.084, -.002)], .012, 4, MO); SW = lambda m: m.rot('z', 8.6).rot('y', AN).move(.060 - .075 * np.cos(np.radians(37)), .046, .020 - .075 * np.sin(np.radians(37)))      # hilt on the floor, under the lifted rim, through the ring, out over the far rim between two spikes
    [SW(m) for m, *_ in b.parts[k7:k8] + b.parts[k9:]]; lo = min(m.V[:, 1].min() for m, *_ in b.parts[k9:]); [m.move(0, -lo, 0) for m, *_ in b.parts[k7:k8] + b.parts[k9:]]
    '''+s[j:]
r("for a, y in ((-.62, .010), (-.54, .020), (-.46, .008), (-.40, .018))]","for a, y in ((-1.62, .010), (-1.54, .020), (-1.46, .008), (-1.40, .018))]")
# --- broadside
i=s.index("    ice = body(lambda p: smin(s_cap(p, (-.030, .002, 0)"); j=s.index("    b.add(add([spike((.232, y, z)")
s=s[:i]+'''    q3 = rng(21); SH = [shard((x, .012 + .030 * np.sin((x + .055) / .21 * np.pi) * q3.uniform(.7, 1.2), q3.normal() * .009), .036 * np.sin((x + .075) / .25 * np.pi) ** .5 * q3.uniform(.8, 1.15), 60 + k, (1.25, 1.0, .85)) for k, x in enumerate(np.linspace(-.045, .150, 11))]; b.add(add(SH[::2]), 'sheet', '#c2def0', '#5e90b4', (0, 0, 0, .06), shine=1.0, gloss=26, ink=.9); b.add(add(SH[1::2]), 'sheet', '#dbedf8', '#7ca8c6', (0, 0, 0, .06), shine=1.0, gloss=26, ink=.9)
    b.add(add([spike((x, y, z), d_, L_, r_, seed=k_) for k_, (x, y, z, d_, L_, r_) in enumerate(((.030, .030, .012, (-.45, 1, .5), .072, .0190), (.066, .036, -.012, (.05, 1, -.45), .086, .0210), (.096, .030, .014, (.55, 1, .55), .064, .0170), (.006, .026, -.010, (-.9, 1, -.5), .054, .0150), (.128, .026, -.006, (1.0, .8, -.3), .046, .0135), (.060, .030, .022, (.0, .8, 1.0), .052, .0140)))]), 'sheet', '#e8f5fd', '#86b2d0', (0, 0, 0, .05), shine=1.3, gloss=26)
'''+s[j:]
i=s.index("    ices(b, [(tuple(wp([(x, -.030, .042)])[0])"); j=s.index("\n",i)+1; s=s[:i]+s[j:]
# --- shrouds
i=s.index("; ices(b, IC + [((x, .012, -.245)"); j=s.index("\n",i); s=s[:i]+s[j:]
r("b.cord(rope(smooth_path([pt(6, .63), (.262, .040, -.040), (.300, .012, -.072), (.286, .010, -.030)], 6), .0048, 0, lay=.55), RL)","b.cord(rope(smooth_path([pt(6, .63), (.256, .046, -.030), (.292, .022, -.052), (.318, .008, -.086), (.316, .007, -.124)], 6), .0048, 0, lay=.55), RL); b.cord(fray((.316, .007, -.124), (0, -1), .0062, 7, 4), RL)")
i=s.index("    # the knitted cap"); j=s.index("    hoar(b, [w for w in WH]"); j2=s.index("; hoar(b, [A([(-.115, .090, .176)",j)
s=s[:i]+'''    # a topman's knitted cap, frozen flat over a shroud: a dirty red, pressed, its band rolled
    k0 = len(b.parts); CP = ('#7a3e32', '#3a1c18'); hw = lambda u: .046 * np.sqrt(np.clip(1 - u ** 2.6, 0, 1)) * (1 - .10 * u)
    cp = grid(lambda u, v: ((hw(u) + .0011 * np.cos(v * TAU * 22) * (1 - u)) * np.cos(v * TAU) + .010 * u * u, .012 + (.0125 * (1 - .55 * u) + .0045 * np.sin(u * 5 + 1) * np.cos(v * TAU * 2)) * np.sin(v * TAU) * np.sqrt(np.clip(1.02 - u ** 4, 0, 1)), .082 * u + .008 * np.sin(v * TAU * 1 + 1) * u), 30, 176); cp.F = cp.F if np.sum(np.cross(cp.V[cp.F[:, 0]], cp.V[cp.F[:, 1]]) * cp.V[cp.F[:, 2]]) > 0 else cp.F[:, ::-1]; b.cloth(thick(cp, .0030), CP, 330, .35); a_ = np.linspace(0, TAU, 65)[:-1]; b.cloth(add([tube(np.stack([np.cos(a_) * (.0480 + .0012 * np.cos(a_ * 22)), .012 + np.sin(a_) * .0150, 0 * a_ + z_], 1), .0058, 8, closed=True) for z_ in (-.004, .004, .012)]), ('#69342a', '#301613'), 330, .3); laid(b, k0, lambda m: m.rot('x', -14).rot('y', -152).move(*(pt(4, .47) + (.026, .008, .036)))); ct = pt(4, .47) + (.026, .008, .036); crust(b, [ct + p for p in ((.016, .036, -.050), (.004, .036, -.040), (-.010, .034, -.030), (.024, .036, -.036))], .0100, 9)
    hoar(b, [w[i0:i0 + 26] + (0, .0008, .0016) for w, i0 in zip(WH, (4, 22, 2, 30, 8, 0))] + [SH[k][a:b_] + (.0010, .0062, .003) for k, a, b_ in ((0, 6, 26), (1, 20, 34), (2, 4, 16), (3, 22, 36), (4, 8, 20), (6, 5, 24))], .0062, 5)'''+s[j2:]
# --- owner
r("b.steel(add([ball(.0145, .0135, .0145, 18).move(K_[i][0], .0135, K_[i][2]) for K_, I in ((K, (6, 16, 26, 36, 46)), (K2, (8, 20, 32, 44))) for i in I])","b.steel(add([ball(q_, q_ * .94, q_, 18).move(K_[i][0], q_ * .94, K_[i][2]) for K_, I in ((K, ((6, .0110), (16, .0150), (26, .0125), (36, .0165), (46, .0130))), (K2, ((8, .0160), (20, .0118), (32, .0145), (44, .0105)))) for i, q_ in I])")

# --- POWDER MILL: the stone goes round the hub; fine angular cracks, bright at one place only
i=s.index("    e1 = [jag(a1, r, 1, k) for k"); j=s.index("    st = sub(st, 1); gr = np.clip(groove(st.V), 0, 1)")
s=s[:i]+'''    e1 = [jag(a1, r, 1, k) for k, r in enumerate(np.linspace(R0 * .93, .150, 6))]; e0 = [jag(a0, r, 1, k + 3) for k, r in enumerate(np.linspace(.130, R0 * .93, 7))]; hub = [(-.108, .096), (-.092, .050), (-.112, .014), (-.088, -.036), (-.094, -.066), (-.044, -.078), (-.014, -.102), (.026, -.084), (.062, -.092), (.084, -.050), (.114, -.026), (.102, .014), (.124, .040)]; HQ = .040
    st = slab(sg.Polygon(rim + e1 + hub + e0, [[(-HQ, -HQ), (HQ, -HQ), (HQ, HQ), (-HQ, HQ)]]).buffer(0), H, 0, .0016, .0062, 4, .0040)
    def groove(v):                        # the dressing: long furrows from the eye outward, short ones slanting between them; >0 inside one
        a, r = np.arctan2(v[:, 2], v[:, 0]), np.hypot(v[:, 0], v[:, 2]); o = np.full(len(v), -1.)
        for c, r0, w in ((36, .085, .0092), (52, .13, .0080), (66, .085, .0094), (81, .13, .0080), (97, .10, .0092), (44, .22, .0066), (59, .22, .0066), (74, .22, .0066), (89, .22, .0066), (104, .23, .0066), (40, .30, .0050), (48, .30, .0050), (70, .30, .0050), (85, .30, .0050), (-40, .066, .0060), (150, .070, .0060), (-100, .064, .0060), (-150, .070, .0060)): d = np.abs((a - np.radians(c) + np.pi) % TAU - np.pi - .16 * (r - .2)) * r; o = np.maximum(o, np.minimum(1 - d / (w * np.clip((r - r0) / .05, 0, 1) * np.clip((R0 - .016 - r) / .03, .0, 1) + 1e-5), 1))
        return o
'''+s[j:]
r(".45 - np.clip(groove(v), -1, 1) - .5 * noise(v * 34, 5), 1.0))",".42 - np.clip(groove(v), -1, 1) - .42 * noise(v * 34, 5), 1.0))")
i=s.index("    CR = [smooth_path([(np.cos(np.radians(c)) * r_, 0, np.sin(np.radians(c)) * r_)"); j=s.index("    # the tyre: it holds on at one side")
s=s[:i]+'''    CR = [A([(np.cos(np.radians(c)) * r_, 0, np.sin(np.radians(c)) * r_) for r_, c in zip(np.linspace(r0, r1, len(cs)), cs)]) for r0, r1, cs in ((.056, .36, (78, 70, 76, 67, 73, 69, 75, 71)), (.056, .31, (40, 50, 43, 49, 41, 46)), (.056, .28, (108, 96, 101, 93, 99)), (.19, .27, (71, 79, 81)), (.17, .24, (45, 53, 55)), (.23, .30, (69, 62, 60)), (.30, .345, (70, 76, 78)))]
    def seg_(v, j): P = CR[j]; o = np.full(len(v), 9.); u_ = np.zeros(len(v)); n_ = len(P) - 1; [(lambda d, t: (u_.__setitem__(d < o, ((k + t) / n_)[d < o]), o.__setitem__(d < o, d[d < o])))(*(lambda ab, t: (np.hypot(v[:, 0] - P[k, 0] - t * ab[0], v[:, 2] - P[k, 2] - t * ab[2]), t))(P[k + 1] - P[k], np.clip(((v[:, 0] - P[k, 0]) * (P[k + 1] - P[k])[0] + (v[:, 2] - P[k, 2]) * (P[k + 1] - P[k])[2]) / ((P[k + 1] - P[k]) @ (P[k + 1] - P[k])), 0, 1))) for k in range(n_)]; return o, u_
    ck = lambda v: np.min([(lambda d, u: d - (.0046 if j < 3 else .0028) * (1 - .8 * u))(*seg_(v, j)) for j in range(len(CR))], 0) + .0010 * noise(v * 90, 4); heat = lambda v: np.hypot(v[:, 0] - .050, v[:, 2] - .130) / .115 + .20 * noise(v * 30, 6)      # it burns yet at one place, elsewhere it dies
    bl = sub(bl, 1); hot, bl = split(bl, ck); h1, h2 = split(hot, lambda v: heat(v) - .62); h2, h3 = split(h2, lambda v: heat(v) - 1.35); h3, h4 = split(h3, lambda v: heat(v) - 2.1); [b.glow(m, c, p, ink=.25) for m, c, p in ((h1, '#ffc65a', 1.5), (h2, '#f07a1e', 1.05), (h3, '#9c3410', .75)) if m is not None and len(m.F)]; b.add(h4, 'stone', '#3a1810', '#1a0c0a', (0, .4, 0), shine=.1, ink=.2) if h4 is not None else None; b.add(bl, 'stone', '#4a464a', '#242126', (0, .8, 0), shine=.25)
'''+s[j:]
i=s.index("    # a corner of the eye's iron frame"); j=s.index("    laid(b, 0, lambda m: m.rot('x', -5).move(*ap))")
s=s[:i]+'''    # the eye: a square hole in the stone, its iron frame let in, the charred stump of the axle still in it
    b.iron(add([box(-.056, .056, .010, H + .004, z0, z0 + .017, .002, (6, 4, 1), .0008, 3) for z0 in (-.056, .039)] + [box(x0, x0 + .017, .010, H + .004, -.056, .056, .002, (1, 4, 6), .0008, 4) for x0 in (-.056, .039)]), 0, ('#5a5d68', '#5a3a2c'), .4); b.steel(rivets([(x, H + .0036, z) for x in (-.0475, 0, .0475) for z in (-.0475, .0475)] + [(x, H + .0036, 0) for x in (-.0475, .0475)], .0046), 0, ('#9ea2ae', '#4a4a54'))
    ax_ = rbox(.066, .100, .066, .006, (4, 5, 4), .0020, 5, 24, crease=.85).move(.001, .050, .001); ax_.T = np.stack([ax_.V[:, 1], ax_.V[:, 0], ax_.V[:, 2]], 1); b.wood(ax_, ('#4a3626', '#221812'), 2.4, .3); b.wood(add([sweep([(x, .092, z), (x + dx, .092 + l * .6, z), (x + dx * 1.6, .092 + l, z + dx)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [[.010, .010], [.007, .007], [.001, .001]], crease=.9) for x, z, dx, l in ((-.022, -.020, .002, .030), (.000, -.022, -.003, .044), (.022, -.018, .004, .026), (-.020, .004, .003, .040), (.004, .002, -.002, .052), (.022, .006, .003, .034), (-.018, .022, .002, .028), (.006, .022, .004, .038), (.022, .024, -.003, .024))]), ('#5a4230', '#241a14'), 2.4, .3)
'''+s[j:]
r("laid(b, 0, lambda m: m.rot('x', -5).move(*ap))","laid(b, 0, lambda m: m.rot('x', -5).move(ap[0] + .020, 0, ap[2] + .050))")
r("sulphur(b, ap + (.060, .094, .240), 8, .046, .0085, 4); sulphur(b, ap + (.250, .090, .140), 7, .040, .0080, 6); sulphur(b, ap + (.115, .010, .010), 6, .036, .0075, 9)","sulphur(b, ap + (.140, .100, .300), 6, .036, .0070, 4); sulphur(b, ap + (.262, .096, .200), 6, .034, .0068, 6); sulphur(b, ap + (.175, .010, .020), 6, .036, .0075, 9)")
# collar: half the size, pointed above, its side burst
r("CO = np.stack([np.sin(tt) * .086 * (1 + .24 * np.cos(tt)), 0 * tt, -np.cos(tt) * .124], 1); wd = .036 + .008 * np.cos(tt)","CO = np.stack([np.sin(tt) * .084 * (1 + .42 * np.cos(tt)) * (1 - .30 * np.exp(-((tt - np.pi) / .5) ** 2)), 0 * tt, -np.cos(tt) * .124 + .034 * np.exp(-((tt - np.pi) / .42) ** 2)], 1); wd = .035 + .010 * np.cos(tt)")
r("cm = body(fc, (-.160, -.050, -.180), (.160, .050, .172), .0056)","cm = body(fc, (-.170, -.056, -.190), (.170, .056, .206), .0056)")
r("hole = lambda v: np.hypot((v[:, 0] + .100) / .038, (v[:, 2] + .020) / .062) - 1 + .26 * noise(v * 60, 4)","hole = lambda v: np.hypot((v[:, 0] + .100 + .25 * (v[:, 2] + .02)) / .032, (v[:, 2] + .010) / .082) - 1 + .34 * noise(v * 46, 4)")
r("p = A((-.098 + q.normal() * .012, .020, -.020 + q.normal() * .028))","p = A((-.098 + q.normal() * .012, .020, -.012 + q.normal() * .036))"); r("L = q.uniform(.030, .062); S_","L = q.uniform(.036, .090); S_"); r("[.0022, .0020, .0008], 5))\n    b.add(add(S_[::2])","[.0030, .0026, .0010], 5))\n    b.add(add(S_[::2])")
r("laid(b, k0, lambda m: m.rot('x', 10).rot('z', -9).rot('y', 30).move(-.218, .056, -.070))","laid(b, k0, lambda m: m.scale(.66).rot('x', 8).rot('z', -16).rot('y', 34).move(-.232, .050, -.062))")
i=s.index("    K = smooth_path([(-.140, .070, -.085)"); j=s.index("\n",i); s=s[:i]+'''    K = smooth_path([(-.166, .066, -.062), (-.150, .030, -.130), (-.190, .010, -.196), (-.110, .010, -.236), (-.010, .010, -.226), (.070, .010, -.250), (.150, .010, -.222)], 8); b.iron(links([tuple(p) for p in K], .0135, .0034), 0, ('#7a7e8a', '#5a3a2c'), .5)'''+s[j:]

# --- RAT KING: whips, not pipes
i=s.index("    q = rng(11); T_ = [[], [], []]"); j=s.index("    for m, c in zip(T_, (('#b88278'")
s=s[:i]+'''    q = rng(11); T_ = [[], [], []]; ROOT = []; RT = {2: (22, .235), 9: (118, .215), 16: (205, .250), 24: (292, .225)}; N = 34
    for k in range(N):
        out = RT.get(k); a = np.radians(out[0]) if out else TAU * k / N * 1.0 + q.normal() * .25; wnd = q.choice([-1, 1]) * q.uniform(3.2, 6.6); P = []
        if out: s = q.choice([-1, 1]); P = [(np.cos(a) * out[1], .012, np.sin(a) * out[1] * .92), (np.cos(a + .16 * s) * out[1] * .80, .022, np.sin(a + .16 * s) * out[1] * .76)]
        n = 13; r1 = q.uniform(.080, .118); r2 = q.uniform(.012, .070); tl_ = q.uniform(-.5, .5)
        for i in range(n): u = i / (n - 1); aa = a + wnd * u; rr = r1 + (r2 - r1) * u; P.append((np.cos(aa) * rr, .030 + .074 * (1 - (rr / .130) ** 2) + .017 * np.sin(u * 17 + k * 2.4) + tl_ * .02 * np.sin(aa), np.sin(aa) * rr * .94))
        aa = a + wnd + np.sign(wnd) * .8; e = q.uniform(.16, .275); w1, w2 = q.normal() * .35, q.normal() * .5; P += [(np.cos(aa) * e * .52, .078 + .012 * (k % 4), np.sin(aa) * e * .50), (np.cos(aa + w1 * .5) * e * .78, .036, np.sin(aa + w1 * .5) * e * .72), (np.cos(aa + w1) * e, .010, np.sin(aa + w1) * e * .92), (np.cos(aa + w1 + w2 * .5) * e * 1.10, .005, np.sin(aa + w1 + w2 * .5) * e * 1.02), (np.cos(aa + w1 + w2) * e * 1.14, .004, np.sin(aa + w1 + w2) * e * 1.06)]
        P = smooth_path(P, 12); t = np.linspace(0, 1, len(P)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); w = np.interp(t, [0, .12, .45, .75, 1], [.0118, .0108, .0082, .0048, .0010]) * q.uniform(.88, 1.12); st = max(int(L[-1] / .0030), 40); g = np.linspace(0, L[-1], st); P = np.stack([np.interp(g, L, P[:, i]) for i in range(3)], 1); w = np.interp(g, L, w); w = w * (1 + .085 * (np.arange(st) % 3 == 0) - .040 * (np.arange(st) % 3 == 1)); P[:, 1] = np.maximum(P[:, 1], w * .95); m = tube(P, w, 9); m.crease = .55; T_[k % 3].append(m); ROOT.append((P[0], P[0] - P[8], k)) if out else None
'''+s[j:]
i=s.index("    FL, LU = [], []\n"); j=s.index("    BO = ('#d6c89e'")
s=s[:i]+'''    # where a rat tore loose: a scrap of its skin, flat on the floor, the fur still on it
    FU = [[], [], []]; SK = []; HD = []
    for p, d, k in ROOT:
        d = A((d[0], 0, d[2])) / np.linalg.norm((d[0], d[2])); si = A((-d[2], 0, d[0])); O_ = [(-.022, -.012), (-.010, -.034), (.016, -.040), (.030, -.030), (.052, -.036), (.050, -.012), (.072, .004), (.050, .016), (.054, .038), (.024, .034), (.008, .044), (-.012, .028), (-.024, .010)]; O_ = [(x * q.uniform(.8, 1.25), y * q.uniform(.8, 1.25)) for x, y in O_]; W2 = lambda m: Mesh(p * (1, 0, 1) + d * m.V[:, :1] + si * m.V[:, 2:] + A((0, 1, 0)) * m.V[:, 1:2], m.F, m.V.copy(), crease=.5).one(); wav = lambda x, z: .004 + .010 * np.exp(-((x - .01) / .03) ** 2 - (z / .025) ** 2) + .003 * np.sin(x * 90 + k) * np.cos(z * 80)
        m = slab(sg.Polygon(tk.ragged(O_, .010, .0030, k)).buffer(0), .0050, 0, .0004, .0056, k, .0016); m.V[:, 1] += np.vectorize(lambda x, z: float(wav(x, z)))(m.V[:, 0], m.V[:, 2]) - .004; pg = sg.Polygon(O_).buffer(0); up2, raw = split(m, lambda v: .0038 - shapely.distance(pg.exterior, shapely.points(v[:, [0, 2]]))); SK += [W2(raw)] if raw is not None and len(raw.F) and False else []; b.add(low(W2(m)), 'food', '#a0524a', '#542422', (.2, 1), shine=.6, ink=.7); IN = pg.buffer(-.0055)
        for j in range(330):
            x, y = q.uniform(-.03, .09), q.uniform(-.055, .055)
            if not shapely.contains_xy(IN, x, y): continue
            l = q.uniform(.016, .030); an = q.normal() * .28 + y * 7; h0 = float(wav(x, y)) + .0050; o = p * (1, 0, 1) + d * x + si * y + (0, h0, 0); e = d * np.cos(an) + si * np.sin(an); FU[(j + k) % 3].append(tube([o, o + e * l * .5 + (0, .0050, 0), o + e * l + (0, -.0015, 0)], [.0028, .0024, .0004], 5))
    for g, c in zip(FU, (('#847662', '#3c342a'), ('#6a6258', '#302b27'), ('#747c64', '#383e30'))): b.add(low(add(g)), 'fur', *c, (0, 0, 0), shine=.10, ink=.10)
    q = rng(31); b.add(add([shard((np.cos(a) * r_, .092 - .30 * r_, np.sin(a) * r_), R_, 80 + i, (1.1, .9, 1)) for i, (a, r_, R_) in enumerate(((.4, .030, .024), (2.0, .036, .021), (3.4, .028, .026), (5.0, .040, .022), (1.2, .060, .018), (4.2, .064, .019), (2.8, .066, .016)))]), 'sheet', '#bcd8ea', '#6090b2', (0, 0, 0, .06), shine=1.0, gloss=26, ink=.8)      # the ice that holds them
'''+s[j:]
i=s.index("; ices(b, [((.096 + .010 * i, .072"); j=s.index("\n",i); s=s[:i]+s[j:]
open('/home/claude/ostium/tools/art/items3d/rulers_a.py','w').write(s)
