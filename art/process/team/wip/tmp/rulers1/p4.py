R='/home/claude/ostium/tools/art/items3d/'
s=open(R+'rulers_a.py').read()
def r(a,b):
    global s; assert s.count(a)>=1,a[:80]; s=s.replace(a,b)
# sleeper: the rib still hangs on a bone of the back
i=s.index("    hd = lambda p: smin(smin(s_ell(p, (-.306, .034, -.088)"); j=s.index("    m = low(body(lambda p: smin(f(p), hd(p), .010)")
s=s[:i]+'''    def hd(p):                            # the bone of the back it still hangs on: a waisted drum, two short wings, the long spine blade
        x, y, z = p[..., 0] + .300, p[..., 1] - .048, p[..., 2] + .086; rr = np.hypot(y, z); dr = smax(rr - (.0400 + .0090 * (np.abs(x) / .034) ** 2.4), np.abs(x) - .036 - .0020 * np.cos(rr * 330), .005); bl_ = smax(np.abs(x - .004 + .10 * (z + .09)) - .0110 - .05 * np.clip(-z - .11, 0, .1) , np.abs(y + .012) - (.030 - .06 * np.clip(-z - .06, 0, .3)), .008); bl_ = smax(bl_, np.abs(z + .088) - .056 - .008 * np.sin(y * 160), .006)
        return smin(smin(smin(dr, bl_, .016), smin(s_cap(p, (-.300, .052, -.128), (-.356, .062, -.150), .0165, .0100), s_cap(p, (-.300, .052, -.128), (-.246, .064, -.156), .0165, .0100), .008), .014), s_cap(p, (-.300, .044, -.046), (-.286, .040, .010), .0190, .0190), .010) + .0026 * noise(p * 44, 5)
'''+s[j:]
r("(-.350, -.002, -.130), (.370, .092, .230), .0050)); en","(-.380, -.002, -.250), (.370, .112, .230), .0050)); en")
r("(-.300, .034, -.062), (-.286, .038, .000), (-.236, .046, .078)","(-.300, .036, -.040), (-.284, .040, .014), (-.236, .046, .080)")
r("[.0170, .0190, .0330, .0460, .0500, .0520, .0560, .0600]","[.0180, .0200, .0360, .0470, .0500, .0520, .0560, .0600]")
r("its small head bent down on a thin neck, the other end snapped so that the marrow shows","still hanging on a bone of her back, the other end snapped so that the marrow shows")
r("(-.050, -.106, .0250), (-.002, -.120, .0235), (.046, -.112, .0250), (-.098, -.124, .0240)","(.010, -.106, .0250), (.058, -.120, .0235), (.106, -.112, .0250), (-.038, -.124, .0240)")
r("(-.150, .006, -.150), (-.098, .022, -.124), (-.050, .024, -.106), (-.002, .022, -.120), (.046, .022, -.112), (.090, .006, -.090), (.124, .006, -.106)","(-.090, .006, -.150), (-.038, .022, -.124), (.010, .024, -.106), (.058, .022, -.120), (.106, .022, -.112), (.150, .006, -.090), (.184, .006, -.106)")
# matron
r("worn = lambda s, z: np.clip(.62 + .9 * noise","worn = lambda s, z: np.clip(1.12 + .9 * noise")
i=s.index("    b.glass(low(add([ball(r_ * 1.2, r_ * .5, r_, 12)"); j=s.index("\n",i); s=s[:i]+"    wet(b, (-.110, -.152), (.074, .018), '#6f8c8a', 7)"+s[j:]
# brine: roots thin out
r('def strands(b, L, c, seed=1, r=.0046, n=9):','def strands(b, L, c, seed=1, r=.0046, n=9, root=.8):'); r("[0, .1, .6, 1], [.8, 1, .8, .08])","[0, .1, .6, 1], [root, 1, .8, .08])"); r("P[:i1] + si[:i1]","P[(i_ := 0 if root > .5 else int(q.integers(0, 4))):i1] + si[i_:i1]") if False else None
r("LO.append((P, .0125, .0125 + .013","P[0] = (P[0][0] + .030 * np.abs(np.sin(k * 4.1)), P[0][1], P[0][2]); LO.append((P, .0125, .0125 + .013"); r("strands(b, LO, ('#3f6450', '#0d1612'), 6, .0046, 10)","strands(b, LO, ('#3f6450', '#0d1612'), 6, .0046, 10, .12)")
open(R+'rulers_a.py','w').write(s)
t=open(R+'relics_iron.py').read()
i=t.index("@model('rl_pry_bar_tip'"); j=t.index("@model('rl_rusted_gate_key'")
t=t[:i]+'''@model('rl_pry_bar_tip', turn=-20)
def _(b):
    """the working end of a pry bar, snapped short: an eight-sided bar of dark forged steel that bends up at its end and spreads into a claw, two prongs ground to bright edges with a narrow V between them"""
    P = smooth_path([(-.150, .0105, 0), (-.090, .0105, 0), (-.030, .0108, 0), (.014, .0140, 0), (.046, .0300, 0), (.068, .0520, 0), (.084, .0760, 0)], 14); n = len(P); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; N_ = np.stack([-d[:, 1], d[:, 0], 0 * d[:, 0]], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); L1 = L[-1]; W = np.interp(L, [0, L1 - .100, L1 - .055, L1 - .015, L1], [.0112, .0118, .0215, .0315, .0320]); H = np.interp(L, [0, L1 - .100, L1 - .050, L1], [.0100, .0100, .0072, .0012])
    def co(p): q = p.reshape(-1, 3); k = np.argmin(((q[:, None, :2] - P[None, :, :2]) ** 2).sum(-1), 1); e = q - P[k]; return k, L[k] + (e * d[k]).sum(1), (e * N_[k]).sum(1), q[:, 2]
    slot = lambda l: .0088 * np.clip((l - (L1 - .058)) / .058, 0, 1) ** .8
    def f(p):
        k, l, h, z = co(p); a = np.maximum(np.maximum(np.abs(z) - W[k], np.abs(h) - H[k]), (np.abs(z) + np.abs(h) * 1.0 - (W[k] + H[k]) * .80) * .75); a = np.maximum(a, l - L1 - .0004); s_ = slot(l); v = np.where(l > L1 - .058, (s_ + .20 * np.abs(h) - np.abs(z)) * .95, -9.); return np.maximum(np.maximum(a, v), -(l) - .0035 * np.sin(z * 520) - .0030 * np.sin(h * 700 + 1)).reshape(p.shape[:-1])
    m = sdf(f, (-.156, -.002, -.036), (.094, .084, .036), .0017, crease=.88); br, m = split(m, lambda v: co(v)[1] - .0042); lip = lambda v: (lambda k, l, h, z: np.where(h > -.0010, np.minimum(L1 - .0135 - l, np.where(l > L1 - .054, np.abs(z) - slot(l) - .0044, 1.)), 1.))(*co(v)); ed, m = split(m, lip); m.T = m.V.copy(); wo, dk = split(m, lambda v: .36 - noise(v * 60, 4) - .4 * noise(v * 160, 5) - 2.6 * np.clip(co(v)[1] - (L1 - .09), 0, .09) * 4)
    b.add(dk, 'food', '#3e4452', '#14161d', (.05, .5), shine=.75, gloss=22); b.add(wo, 'food', '#535a6a', '#1c1f28', (.05, .5), shine=.8, gloss=22, ink=.1) if wo is not None and len(wo.F) else None; b.steel(ed, 0, ('#e4e9f2', '#868c9a'), shine=1.2, ink=.7); b.steel(br, 0, ('#c6cad4', '#767a86'), ham=14, shine=.9, ink=.6)
    T = lambda x, z, dx, dz, w, c: b.paint(tube([(x, .0207, z), (x + dx, .0207, z + dz)], [w, w * .4], 5), c, ink=0); T(-.120, .002, .030, .003, .0008, '#7c8496'); T(-.074, -.004, .022, -.002, .0007, '#7c8496'); T(-.050, .003, .016, .003, .0007, '#0c0d12'); sit(b)


'''+t[j:]
i=t.index("@model('rl_glassblowers_pipe'"); j=t.index("@model('rl_dosing_spoon'")
t=t[:i]+'''@model('rl_glassblowers_pipe', turn=-26)
def _(b):
    """as long as a man's arm: an iron blowpipe with a wooden grip, and on its end a bubble of glass still soft: thin and clear, seen through, glowing where it joins the iron, sagging off it like a pear"""
    y = .0200; b.iron(rod(-.300, .050, .0062, .0070, y), 0, ('#6a6e7a', '#4a3a34'), .4); b.wood(turned([(.0060, -.232), (.0104, -.229), (.0116, -.196), (.0104, -.150), (.0112, -.132), (.0060, -.128)], y, 20), ('#a47844', '#69482a'), 2.4, .5); b.brass(turned([(.0062, -.308), (.0100, -.306), (.0100, -.294), (.0076, -.287)], y, 18), 0); b.glow(rod(.030, .052, .0072, .0074, y), '#c8420e', .9, ink=.4)
    f = lambda p, o=0.: smin(smin(s_cap(p, (.046, y, 0), (.074, y + .001, -.002), .0106 - o, .0118 - o), s_cap(p, (.074, y + .001, -.002), (.116, .0250, -.008), .0118 - o, .0230 - o), .012), smin(s_ell(p, (.146, .0370, -.012), (.0450 - o, .0370 - o, .0430 - o)), s_ell(p, (.160, .0230, -.030), (.0330 - o, .0226 - o, .0300 - o)), .034), .030)
    M = lambda o: surfy(lambda p: smax(f(p, o), -p[..., 1] + .0004 + o, .002), (.034, -.001, -.074), (.206, .084, .046), .0024); m = M(0.); wv = lambda v: .0030 * np.sin(np.arctan2(v[:, 1] - .024, v[:, 2] + .006) * 3 + 1); x_ = lambda v: v[:, 0] - .30 * np.maximum(v[:, 1] - .030, 0) + wv(v); neck, r_ = split(m, lambda v: x_(v) - .068); h1, r_ = split(r_, lambda v: x_(v) - .084); h2, cl = split(r_, lambda v: x_(v) - .104); inn = M(.0040); _i, inn = split(inn, lambda v: x_(v) - .100)
    b.glow(neck, '#ffc45a', 1.4, ink=.4); b.glass(h1, '#ff9a34', .78, own=.85, ink=.7, shine=.8); b.glass(h2, '#f0862e', .46, own=.55, ink=.7, shine=1.0); b.glass(cl, '#e8c08a', .20, own=.16, ink=1.1, shine=1.8); b.glass(inn, '#c98a4a', .16, own=.12, ink=.55, shine=.4); b.lights.append(((.07, .06, -.04), '#ff8a30', .28))
    W = lambda P, r_, c='#fffaf0': b.paint(tube(smooth_path(A(P), 7), np.sin(np.linspace(.06, 3.08, (len(P) - 1) * 7 + 1)) * r_, 6), c, ink=0); W([(.116, .0610, -.0330), (.130, .0700, -.0330), (.150, .0726, -.0330), (.168, .0660, -.0360)], .0030); W([(.1890, .0330, -.0370), (.1930, .0220, -.0420), (.1850, .0110, -.0500)], .0016); W([(.128, .0560, .0250), (.150, .0580, .0260), (.172, .0480, .0200)], .0013, '#ffdca8'); sit(b)


'''+t[j:]
open(R+'relics_iron.py','w').write(t)
