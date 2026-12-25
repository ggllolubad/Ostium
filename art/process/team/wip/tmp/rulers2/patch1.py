import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("def crust(b, P, r, seed=1): rime(b, P, r, seed)",'''def crust(b, P, r, seed=1, flat=.62):
    """a cap of snow lying along P: soft on top, its edge in scallops, no lumps"""
    q = rng(seed); P = A(P); rr = r * q.uniform(.75, 1.30, len(P)); lo, hi = P.min(0) - r * 2.2, P.max(0) + r * 2.2
    def f(p):
        d = np.full(p.shape[:-1], 9.)
        for c, a in zip(P, rr): d = smin(d, np.linalg.norm((p - c) / A((1.15, flat, 1.)), axis=-1) - a, r * .75)
        return (d + r * .10 * noise(p * (.7 / r), seed)) * .8
    b.add(low(body(f, lo, hi, max(r * .20, .0022))), 'sheet', *SNOW, (0, 0, 0, .1), shine=.15, gloss=12, ink=.7)''')
rep("            for _ in range(forks): i = q.integers(1, max(2, n - 2));","            for _ in range(forks):\n                i = q.integers(1, max(2, n - 2))\n                if L < .045: continue\n               ")
rep("L * q.uniform(.16, .34) * (1 - .4 * t[i])","L * q.uniform(.20, .40) * (1 - .4 * t[i])")
rep("w = r * (1 - .86 * t);","w = r * (1 - .86 * t) * np.interp(t, [0, .06], [.35, 1]);")
line("    m = grid(f, 18, 44, T=lambda u, v: (u, v, 0 * u))",'''    e = [0, .16, .30, .44, .58, .70, .80, .88, 1.]; rows = np.concatenate([np.linspace(e[k], e[k + 1], 4)[:-1] for k in range(8)] + [[1.]]); nr = len(rows); vv = np.linspace(0, 1, 46); V = np.stack(f(np.repeat(rows[:, None], 46, 1), np.repeat(vv[None], nr, 0)), -1).reshape(-1, 3); W = [[], []]; g = newpid()
    for k in range(8): i = (np.arange(k * 3, k * 3 + 3)[:, None] * 46 + np.arange(45)[None]).ravel(); W[1 if k in (2, 5, 7) else 0].append(np.concatenate([np.stack([i, i + 46, i + 47], 1), np.stack([i, i + 47, i + 1], 1)]))
    for k, cc in enumerate(c): m = thick(Mesh(V.copy(), np.concatenate(W[k]), crease=.2), r * .075).one(); kit.BODY[int(m.P[0])] = g; b.add(m, 'food', *cc, (.06, .7), shine=.25, ink=.9)
    L = [tube(np.stack(f(np.linspace(.12, .97, 14), np.full(14, v)), 1) + n * r * .004, r * .006, 3) for v in np.linspace(.06, .94, 13)]; b.paint(add(L), tone(c[0][1], 1, .8), ink=0)''',"\n\n\ndef leaf(")
line("    Cl = Cling([m]); T = Top([m], .004); G = []      # the grooves",'''    T = Top([m], .004); G = []            # the grooves of the horn run with it
    for P, r0, r1 in lines:
        P = smooth_path(P, 6); n_ = len(P); d_ = np.gradient(P, axis=0); d_ /= np.linalg.norm(d_, axis=1)[:, None]; si = np.cross(d_, (0, 1., 0)); si /= np.linalg.norm(si, axis=1)[:, None]; v_ = np.cross(si, d_); rr = r0 + (r1 - r0) * np.linspace(0, 1, n_) ** 1.15
        for k in range(7 if r0 > .02 else 4): a_ = q.uniform(.25, 2.9); i0 = q.integers(1, max(2, n_ // 2)); i1 = min(n_ - 1, i0 + q.integers(4, max(5, n_ // 2))); w_ = np.sin(np.linspace(.1, 3.04, i1 - i0)); G.append(tube((P + (si * np.cos(a_) + v_ * np.sin(a_)) * (rr * 1.015)[:, None])[i0:i1], w_ * .0017 + .0001, 5))
    b.paint(add(G), '#5e4e38', ink=0)
''',"    R_ = []                               # torn roots")
rep("((-.110, .024, -.158, .052, 30), (.100, .028, .140, .058, 22), (-.232, .176, -.236, .206, 16), (-.030, -.150, -.080, -.170, 18), (.188, .170, .184, .206, 14))","((-.100, .020, -.165, .056, 70), (.092, .022, .146, .062, 56), (-.030, -.150, -.080, -.170, 30))")
rep("D_.append((q.normal() * .25, -.15, -1. if q.random() < .7 else .8))","D_.append((q.normal() * .16, -.10, -1.))"); rep("G = locks(A(P), A(N), A(D_), .062, .0062, 9, 1.5, .8, 7)","G = locks(A(P), A(N), A(D_), q.uniform(.035, .085, len(P)), .0034, 9, 1.3, 1.2, 7, .6)")
rep("(-.184, .080, (-.35, .4, -.85), .070, 'yellow', 4, (0, 1, .4)), (-.216, .122, (-.95, .2, -.15), .054, 'pink', 9, (0, 1, 0))","(-.196, .092, (-.80, .30, -.55), .066, 'yellow', 4, (0, 1, .1)), (-.224, .150, (-.98, .15, .10), .060, 'pink', 9, (0, 1, 0))")
rep("(-.064, .070, (-.8, .4, .5), .044, 'violet', 2, (0, 1, 0))","(-.080, .062, (.95, .2, .2), .046, 'violet', 2, (0, 1, 0))"); rep("bracket(b, up_(x, z, -.012), d, r, FUNG[k], s, n)","bracket(b, A(up_(x, z, -.016)) + A(d) * .010, d, r, FUNG[k], s, n)")
rep("for k in range(15): a = q.uniform(-.9, .9) + (np.pi if k % 2 else 0); p = C + A((np.cos(a) * .026, .024, np.sin(a) * .030 + .022))","for k in range(22): a = q.uniform(-1.1, 1.1) + (np.pi if k % 2 else 0); p = C + A((np.cos(a) * .030, .026, np.sin(a) * .030 + .030))"); rep("l = q.uniform(.018, .040); t = np.linspace(0, 1, 7); R_.append","l = q.uniform(.024, .050); t = np.linspace(0, 1, 7); R_.append"); rep("np.linspace(.0040, .0006, 7), 6))\n    b.add(add(R_)","np.linspace(.0056, .0008, 7), 6))\n    b.add(add(R_)")
line("    for x, z, h, r, an, c, sd in ((.012, -.046, .050",'''    lp = lambda x, z: (x, float(T2(x, z)) + .001, z); [bracket(b, lp(x, z), d_, r_, FUNG[k], sd, n_, 4) for x, z, d_, r_, k, sd, n_ in ((.018, -.036, (-.70, .42, .45), .044, 'violet', 1, (.3, 1, -.1)), (.032, -.030, (.62, .50, .60), .040, 'pink', 2, (-.2, 1, -.3)), (.026, -.044, (.45, .40, -.80), .046, 'yellow', 3, (0, 1, .3)), (.012, -.048, (-.62, .55, -.56), .036, 'pink', 4, (.2, 1, .3)))]''')
rep("((.022, -.040), (.034, -.050), (.004, -.040), (.030, -.026))], .015, 4,","((.022, -.040), (.028, -.044), (.016, -.040), (.024, -.034))], .013, 4,")
rep("@model('rx_green_lion', turn=0, size=1.14)","@model('rx_green_lion', turn=0, size=1.06)")
rep("toes = [(at(.142 - .012 * abs(k - 1.5) ** 1.6, w, .048), .044 - .003 * abs(k - 1.5)) for k, w in enumerate((-.092, -.032, .032, .092))]","toes = [(at(.158 - .014 * abs(k - 1.5) ** 1.6, w, .052), .049 - .003 * abs(k - 1.5)) for k, w in enumerate((-.112, -.038, .038, .112))]")
rep("s_ell(p, at(.075, 0, .056), (.090, .056, .098)), .045), np.min([s_ell(p, c, (r * 1.05, r, r)) for c, r in toes], 0), .012)","s_ell(p, at(.060, 0, .056), (.092, .058, .098)), .045), np.min([s_ell(p, c, (r * 1.05, r, r * .84)) for c, r in toes], 0), .006)")
rep("(-.255, -.003, -.200), (.270, .195, .235), .0058))","(-.275, -.003, -.215), (.270, .195, .235), .0058))")
rep("cl = noise(P * 19, 3)","cl = noise(P * 19, 3) + .9 * np.exp(-(np.min([np.abs(P @ s - w_) for w_ in (-.075, 0, .075)], 0) / .012) ** 2) * (P @ d > .085)"); rep("'LEO', .024, .0016","'LEO', .020, .0016")
rep("HB = ('#36446a', '#141a30')","HB = ('#7c8cb4', '#343e60')"); rep("b.paint(T(rd), '#9ab0dc', ink=0)","b.paint(T(rd), '#d4def4', ink=0)")
rep("hand(.4, .176, .0100, .0345, .075, True); hand(-6.2, .292, .0066, .0465, .088, False)","hand(.4, .184, .0125, .0345, .075, True); hand(-6.2, .296, .0088, .0465, .088, False)")
rep("L.V[:, 0] *= .86; p = pol(.238, a)","L.V[:, 0] *= .80; p = pol(.233, a)")
rep("k = 240; a = -43 + 74 * q.random(k) ** 1.5;","k = 200; a = -43 + 80 * q.random(k) ** 2.0;"); rep("np.interp(a, [-43, 0, 31], [.075, .050, .026]), .0042,","np.interp(a, [-43, -24, -12, 0, 37], [.080, .046, .020, .016, .013]), .0040,")
rep("(-.206, -.030, -.5, .046), (-.172, -.060, -.3, .058), (-.112, -.120, -.2, .040), (.098, -.120, .1, .044), (.176, -.020, .2, .040)","(-.194, .012, -.5, .056), (-.150, -.040, -.3, .066), (-.086, -.100, -.2, .050), (.082, -.104, .1, .052), (.150, -.012, .2, .050)")
rep("move(.086, float(T(.086, .110)) + .012, .118)","move(.112, float(T(.086, .110)) + .012, .136)"); rep("W * .50, -Dp * .10)]), INKC, ink=0)","W * .44, -Dp * .36)]), INKC, ink=0, shine=0)"); rep("for s_, z in ((-1, .080), (1, -.036))","for s_, z in ((-1, .080), (1, -.074))")
line("    Cp = Cling(pages, .003); bolt(b, Cp","")
rep("zip(q.uniform(.050, .150, 26), q.uniform(.130, .185, 26)) if float(T2(x, z)) > .08], .0120, 4)","((.090, .178), (.112, .172), (.134, .166), (.156, .158), (.172, .144), (.120, .156), (.146, .146)) if float(T2(x, z)) > .05], .0150, 4)"); rep("for x in np.linspace(-.17, -.05, 14)], .0110, 7)","for x in np.linspace(-.176, -.07, 9)], .0085, 7)")
rep("b.iron(m, 0, I, .45, ham=9); [bolt","b.iron(m, 0, I, .45, ham=9, shine=.45); [bolt"); rep("(.060, float(top(.060, -.060)) + .006, -.052)","(.052, float(top(.052, -.040)) + .001, -.034)",0)
rep("laid(b, 0, lambda m: m.move(-.180, 0, 0).rot('z', 3).rot('y', -31)); lo_","TL = -33.; laid(b, 0, lambda m: m.move(-.180, 0, 0).rot('z', TL).rot('y', -40)); lo_"); rep(".move(-.180, 0, 0).rot('z', 3).rot('y', -31).move(0, -lo_, 0).V[0])",".move(-.180, 0, 0).rot('z', TL).rot('y', -40).move(0, -lo_, 0).V[0])")
line("    crust(b, [W_((x, y0 + r_ * np.cos(a)",'''    crust(b, [W_((x, y0 + .1020, z)) for x, z in ((.012, -.010), (.012, .020), (.030, .004), (.052, -.014), (.054, .022), (.078, .004), (.094, .020))], .0150, 4); crust(b, [W_((x, y0 + .0860, .024 + .008 * np.sin(x * 60))) for x in np.linspace(.135, .300, 9)], .0120, 6); ices(b, [(W_((x, y0 - .096 * np.cos(a), .098 * np.sin(a))), (0, -1, -.10), l, .0066) for x, a, l in ((.004, -.9, .050), (.004, -.5, .066), (.004, -.1, .046), (.004, .4, .060), (.110, -.8, .044), (.110, -.3, .052), (.204, -.9, .036))])
    I2 = ('#5a5e6a', '#2e2c32'); sc = W_((.075, y0 - .100, 0)); hh = max(sc[1], .02); b.iron(sub(sweep([(sc[0], 0, sc[2]), (sc[0], hh * .15, sc[2]), (sc[0], hh * .3, sc[2]), (sc[0], hh, sc[2])], [(np.cos(a), np.sin(a)) for a in np.linspace(0, TAU, 21)[:-1]], [[.062, .062], [.056, .056], [.036, .036], [.030, .030]], up=(0, 0, 1), crease=.8), 1), 0, I2, .5, ham=8); b.steel(add([ball(.0068, n=9).move(sc[0] + np.cos(a) * .054, hh * .15 + .004, sc[2] + np.sin(a) * .054) for a in np.linspace(0, TAU, 9)[:-1]]), 0, ('#8a8e9a', '#4a4448'))      # the head of the pier it turned on, broken off with it''')
rp.done()
