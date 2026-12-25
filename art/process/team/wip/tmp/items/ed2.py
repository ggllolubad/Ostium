f='/home/claude/ostium/tools/art/items3d/callings.py'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
def line(start,new):
    global s
    assert s.count(start)==1,(s.count(start),start[:90]); i=s.index(start); j=s.index("\n",i); s=s[:i]+new+s[j:]
def body(id,new):
    global s
    i=s.index("@model('%s'"%id); j=s.find("\n\n\n",i); j=len(s) if j<0 else j; s=s[:i]+new.strip('\n')+s[j:]
# bells that are bells
line("        b.steel(ball(.0088, n=12).move(.046, y + .001, s * .142), 0, S);","""        b.steel(ball(.0088, n=12).move(.046, y + .001, s * .142), 0, S); b.steel(tube([(.042, y - .002, s * .146), (.030, .0165, s * .156)], .0022, 6), 0, S)
        g = lathe([(.0001, .0290), (.0060, .0280), (.0100, .0225), (.0118, .0125), (.0165, .0030), (.0170, .0001), (.0135, .0001), (.0001, .0100)], 22).rot('z', 68).rot('y', -s * 24).move(.006, .0165, s * .160); b.steel(g, 0, ('#ccd2d6', '#878e95')); b.dark(ball(.0046, n=9).move(.004, .0110, s * .1605))""")
# ewer: no towel, a band of punched work
i=s.index("    # the towel that goes with it"); j=s.index("\n\n\n",i); s=s[:i]+"    b.dark(add([ball(.0021, n=6).move(np.cos(a) * .0440, .1105, np.sin(a) * .0440) for a in np.linspace(0, TAU, 25)[:-1]]), ('#5d6264', '#43484a'), ink=.2)"+s[j:]
# jar
r("('#dcd6c4', '#b4ab96', (0, .12, 0), shine=.75, gloss=20)\n    Q","('#dcd6c4', '#b4ab96', (0, .12, 0), shine=.75, gloss=20)\n    Q") if False else None
i=s.index("    # the door: an arch, its two leaves"); j=s.index("    # two lugs for the cord",i)
s=s[:i]+"""    # the door: an arch, its two leaves shut, their straps and the bar across
    A0 = -.06; ar = [(-.34, .034), (-.34, .056)] + [(-.34 * np.cos(t), .056 + .0240 * np.sin(t)) for t in np.linspace(0, np.pi, 13)] + [(.34, .056), (.34, .034)]
    pt = lambda P_, r_: b.paint(tube([Q(A0 + a, y, .0004) for a, y in P_], r_, 6), blue, ink=.05)
    pt(ar, .0025); pt([(a, .0335) for a in np.linspace(-.42, .42, 9)], .0024); pt([(0, y) for y in np.linspace(.034, .0800, 7)], .0011)
    for y0 in (.0440, .0640): pt([(a, y0) for a in np.linspace(-.33, -.09, 5)], .0014); pt([(a, y0) for a in np.linspace(.09, .33, 5)], .0014)
    pt([(a, .0540) for a in np.linspace(-.26, .26, 7)], .0022)
"""+s[j:]
r("('#c8b48a', '#8f7b54'), 240, .15); t = np.linspace(0, TAU * 2, 60)","('#ab9670', '#7a6848'), 130, .10); t = np.linspace(0, TAU * 2, 60)")
r("((-.98, .112, .006, .0062), (-1.24, .108, .052, .0044), (-.76, .106, .070, .0036))","((-.80, .112, .006, .0074), (-1.08, .108, .046, .0050), (-.60, .106, .074, .0042))")
r("'#c98a1e', .16, ink=.5)\n","'#b06a12', .10, ink=.6, shine=1.0)\n")
line("    b.pool((-.052, -.040)","    b.pool((-.046, -.046), (.026, .015), '#8a5210', 3, .05, kind='plain', runs=(((-.070, -.036), .008),))")
# grapnel: plain forged flukes with a small barb, no palms
i=s.index("        P = smooth_path([(0, .004, 0), (.022, .022, 0)"); j=s.index("    b.iron(ringy((-.124",i)
s=s[:i]+"""        P = smooth_path([(-.006, .006, 0), (.020, .020, 0), (.026, .046, 0), (.004, .068, 0), (-.030, .078, 0), (-.060, .078, 0)], 7); t = np.linspace(0, 1, len(P))
        q = sweep(P, [(-1, 0), (-.6, .8), (.6, .8), (1, 0), (.6, -.8), (-.6, -.8)], np.stack([np.interp(t, [0, .5, .80, .86, 1], [.0098, .0084, .0078, .0110, .0006]), np.interp(t, [0, .5, .85, 1], [.0092, .0078, .0060, .0006])], 1), up=(0, 0, 1)); b.iron(q.rot('x', a).rot('z', 11).move(.088, y0, 0), .3, I)
"""+s[j:]
body('rl_eel_spear',"""
@model('rl_eel_spear', turn=48, size=1.10)
def _(b):
    \"\"\"an eel-catcher's head: a straight bar and four broad straight tines, toothed like saws on both edges, on the stump of its pole. Never five and never spread: that is a hand\"\"\"
    I = ('#666b74', '#7c4c32'); y = .0135
    b.wood(rod(-.168, -.022, .0118, .0125, y, 14, .003, 3, .0012), ('#8a6a44', '#523b24')); b.wood(add([plate([(0, -.004), (0, .004), (-l, a)], .0050, .0012).move(-.165, h, z) for l, a, h, z in ((.022, .002, .013, .004), (.016, -.003, .008, -.005), (.012, .001, .018, -.001), (.018, .000, .009, .001))]), ('#c7a673', '#8a683e'))
    b.iron(turned([(.0126, -.062), (.0160, -.059), (.0150, -.030), (.0165, .000), (.0110, .014)], y, 18, cap=False), .2, I, shine=.4); b.steel(nails([(-.046, y + .0155, 0)], .0040)); b.cord(wrap(-.104, -.066, .0134, .0034, 7, y), ('#a88a54', '#6c5530'))
    b.iron(box(.000, .024, y - .0065, y + .0065, -.066, .066, .0030, (2, 1, 10), .0008, 4), .2, I, shine=.4); b.iron(add([ball(.0092, n=10).move(.012, y, s * .068) for s in (-1, 1)]), .2, I, shine=.4)
    for k in range(4):
        z = (k - 1.5) * .0370; L = .156; w = .0098; U = [(.016, w * .9)]
        for x in np.arange(.052, .125, .0235): U += [(x, w), (x + .003, w + .0052), (x + .019, w * .80)]
        U += [(L - .020, w)]; T = U + [(L, 0)] + [(x, -c) for x, c in U[::-1]]
        b.iron(flat(T, .0070, y, .0022, .0005, .0028, 4 + k, .0026).move(0, 0, z), .12, ('#767b86', '#7c4c32'), .3, shine=.35, gloss=8)
    b.weed([(.060, y + .006, .058), (.066, y + .008, .036), (.050, y + .009, .010), (.034, y + .009, -.030), (.020, y + .002, -.070), (-.008, .004, -.088), (-.044, .003, -.082)], .0076, 5)
""")
body('rl_splintered_pavise',"""
@model('rl_splintered_pavise', turn=-14, size=1.06)
def _(b):
    \"\"\"the upper end of a big standing shield, broken across: the gate painted on it, its iron rim, and the quarrel it stopped\"\"\"
    W, Z = .088, .092; rise = lambda x: .010 + .016 * (1 - (x / W) ** 2) + .010 * np.exp(-(x / .018) ** 4)
    top = lambda x: Z - .024 * (x / W) ** 2
    low = lambda x: -.078 + .018 * np.sin(x * 95 + 1) + .010 * np.sin(x * 240) + .006 * np.sin(x * 520 + 2)
    def sk(u, v): x = (u * 2 - 1) * W; return x, rise(x), low(x) + (top(x) - low(x)) * v
    m = grid(sk, 84, 60); m.T = np.stack([m.V[:, 2], m.V[:, 1], m.V[:, 0]], 1); raw, painted = split(m, lambda v: v[:, 2] - low(v[:, 0]) - .022 - .008 * np.sin(v[:, 0] * 150 + 1) - .005 * np.sin(v[:, 0] * 410))
    ch, painted = split(painted, lambda v: noise(v * 40, 5) + .4 * noise(v * 100, 6) + .86)
    gate = lambda v: np.maximum(np.abs(v[:, 0]) - .044, np.where(v[:, 2] > .026, np.hypot(v[:, 0], v[:, 2] - .026) - .044, -1.)); field, on_ = split(painted, lambda v: -gate(v)); arch, leaf = split(on_, lambda v: -(gate(v) + .0095)); lf, dk = split(leaf, lambda v: .0020 - np.abs(v[:, 0]))
    b.whole = True
    for q, c in ((raw, ('#a5865c', '#6c5234')), (ch, ('#a5865c', '#6c5234')), (field, ('#35475a', '#26323f')), (arch, ('#c2b28c', '#978761')), (lf, ('#6e2d22', '#4c1c16')), (dk, ('#1d1a1c', '#141214'))):
        if q is not None: b.add(thick(q, .0030), 'wood', *c, (1.2, 0, .10, .08), shine=.10, ink=.7)
    y_ = lambda x: rise(x) + .0034
    for z in (.030, -.008):
        for s in (-1, 1): b.dark(add([tube([(s * x, y_(s * x), z) for x in np.linspace(.008, .032, 5)], [.0036, .0034, .0032, .0030, .0022], 6)]), ('#4a4e58', '#2c2e36'), ink=.6)      # the straps of its leaves
    E = [(-W, z) for z in np.linspace(low(-W) + .012, top(-W), 7)] + [(x, top(x)) for x in np.linspace(-W, W, 25)[1:-1]] + [(W, z) for z in np.linspace(top(W), low(W) + .020, 7)]
    b.iron(tube([(x, rise(x) + .0008, z) for x, z in E], .0060, 8), .2, ('#666b76', '#7c4c32')); b.steel(nails([(x * .955, rise(x * .955) + .0030, z - (.0055 if abs(x) < W * .98 else 0)) for x, z in E[1::4]], .0036))
    q = rng(9); L = []
    for x in np.linspace(-W * .95, W * .95, 15): l = q.uniform(.010, .030); w = q.uniform(.0030, .0056); L.append(plate([(-w, .008), (w, .008), (q.uniform(-.003, .003), -l)], .0040, .0010).rot('x', 90 - q.uniform(0, 8)).move(x, rise(x) + .001, low(x) + .002))
    b.wood(add(L), ('#d0ae78', '#94703f'), 3.0, 0)
    # the quarrel, in up to its neck, leaning back over the rim
    p = arr(.060, rise(.060), .010); d = arr(.62, .42, .30); d /= np.linalg.norm(d); e = p + d * .100; b.wood(tube([p - d * .006, e], .0052, 9), ('#b08a56', '#6e5030')); u = np.cross(d, (0, 1, 0)); u /= np.linalg.norm(u); v = np.cross(u, d)
    for n_ in (u, -u, v): a0, a1 = e - d * .040, e - d * .002; b.leather(thick(Mesh(arr(a0 + n_ * .004, a1 + n_ * .004, a1 + n_ * .0180 - d * .004, a0 + n_ * .0150 + d * .008), [(0, 1, 2), (0, 2, 3)]), .0018), ('#c9bd9c', '#8e8263'))
""")
body('w_empty_monstrance',"""
@model('w_empty_monstrance', turn=0, size=1.12, stands=True, lean=38)
def _(b):
    \"\"\"a sun of gilt rays on a foot, and where the glass should be a little gate stands open on nothing\"\"\"
    G = ('#dba94a', '#8c6430')
    m = lathe([(.0001, 0), (.062, 0), (.064, .004), (.061, .009), (.042, .016), (.023, .024), (.0135, .031), (.0125, .036), (.0190, .041), (.0250, .048), (.0190, .055), (.0120, .060), (.0110, .068), (.0160, .073), (.0110, .078), (.0110, .092)], 60)
    a = np.arctan2(m.V[:, 2], m.V[:, 0]); k = np.clip((.030 - m.V[:, 1]) / .030, 0, 1); m.V[:, [0, 2]] *= (1 + .12 * k * np.cos(a * 6))[:, None]; b.patina(m, .14, (G[0], '#6c7f5e'), 4)
    b.brass(add([ball(.0050, n=10).move(np.cos(q) * .0252, .048, np.sin(q) * .0252) for q in np.linspace(0, TAU, 9)[:-1]]), 0, G)
    c = arr(0, .160, 0); up = lambda q, z=0.: q.move(c[0], c[1], c[2] + z)
    # rays: long and short by turns, stout, their ridge to us; one is broken off
    N = 20
    for i in range(N):
        q = np.pi / 2 + i * TAU / N
        if i == N // 2: continue                                   # the stem comes in here
        cut = i == 14; L = .070 if cut else .124 if i % 2 == 0 else .100; r0 = .048; w = .0105 if i % 2 == 0 else .0078; tip = .0062 if cut else .0012
        x = sweep([(r0, 0, 0), ((r0 + L) * .5, 0, 0), (L, 0, 0)], [(-1, 0), (0, 1), (1, 0), (0, -1)], [(w, .0062), (w * .84, .0056), (tip, .0012)], up=(0, 0, 1)); b.brass(up(x.rot('z', np.degrees(q))), 0, G)
    # the frame: an arch like the gate's, thick, beaded, hollow right through
    arc = lambda w, h0, h1: [(-w, h0)] + [(-w * np.cos(t), h1 + w * np.sin(t)) for t in np.linspace(0, np.pi, 21)] + [(w, h0)]
    fr = plate(arc(.0560, -.058, .006), .022, .0040, holes=[arc(.0410, -.0440, .006)[::-1]]); b.brass(up(fr, -.011), 0, G)
    b.brass(up(add([ball(.0040, n=8).move(x, y, 0) for x, y in [(s * .0485, v) for s in (-1, 1) for v in np.linspace(-.048, .002, 5)] + [(-.0485 * np.cos(t), .006 + .0485 * np.sin(t)) for t in np.linspace(.28, np.pi - .28, 9)] + [(v, -.0510) for v in (-.030, -.015, 0, .015, .030)]]), -.0122), 0, ('#eccb7c', '#b48c44'))
    # its two leaves, open wide to either side, strapped like the abbey's
    for s in (-1, 1):
        w = .0400; H = [(0, -.0430), (w, -.0430)] + [(w * np.sin(t) , .006 + w * np.cos(t)) for t in np.linspace(np.pi / 2, .0, 10)][1:]      # hinge at 0: the arch is highest where the leaves meet
        H = [(0, -.0430), (w, -.0430), (w, .006 + w * .98)] + [(w - w * np.sin(t), .006 + w * np.cos(t)) for t in np.linspace(.10, np.pi / 2, 10)]
        q = plate(H, .0044, .0010); an = 128
        T = add([tube([(.002, y, -.0030), (w * .84, y, -.0030)], [.0032, .0020], 6) for y in (-.030, .000)])
        for g_, col in ((q, ('#a9772f', '#5f4119')), (T, ('#eccb7c', '#b48c44'))):
            if s > 0: g_.V[:, 0] *= -1; g_.F = g_.F[:, ::-1]
            b.brass(up(g_.rot('y', s * -an).move(-s * .0430 if s < 0 else -.0430 * -1, 0, -.0120)), 0, col, ink=.8)
    # six drops of glass, one for each course; what they stood for is gone out of them
    for i, h_ in zip((3, 2, 1, 19, 18, 17), ('#c4431c', '#7fb2d6', '#e0b02a', '#2f62b0', '#6fa038', '#7a55b8')): q = np.pi / 2 + i * TAU / N; r_ = .106 if i % 2 else .128; b.gem(up(ball(.0090, .0090, .0072, 14).move(np.cos(q) * r_, np.sin(q) * r_, -.0040)), h_, .12)
    b.brass(up(add([ball(.0100, n=12).move(0, .1290, 0), lathe([(.0001, .1580), (.0052, .1470), (.0072, .1400), (.0001, .1370)], 12)])), 0, G)
""")
r("@model('w_chrism_jar', turn=0, size=1.02","@model('w_chrism_jar', turn=0, size=.90")
open(f,'w').write(s)
