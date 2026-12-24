"""Relics out of beasts, the sea, the ground and the fen (2026-12-23): teeth, beaks, stones, seeds, glass and what is bound to them. See README.md."""
from kit import *
from relics import curl, frayed, pebble, arc, TAU
from supplies import part, sit


def surfy(f, lo, hi, res, k=2.0):
    m = sdf(f, lo, hi, res); m.T = m.V * k; return m


# ================================================================== of beasts
@model('rl_kraken_beak', turn=-4)
def _(b):
    """a parrot's beak as big as a boot, shut: the great upper half closes down over the lower one and hooks past it; horn, black at the tip and worn pale where it grew, a rag of the red muscle still on it"""
    U = smooth_path(A([(.060, 0, .046), (.030, 0, .066), (-.016, 0, .066), (-.056, 0, .046), (-.082, 0, .012), (-.088, 0, -.026), (-.080, 0, -.060), (-.073, 0, -.066), (-.068, 0, -.040), (-.058, 0, -.014), (-.036, 0, .000), (.004, 0, .004), (.036, 0, -.004), (.062, 0, -.004)]), 6, True)[:, [0, 2]]; Lo = smooth_path(A([(.064, 0, .004), (.030, 0, .010), (-.020, 0, .010), (-.052, 0, -.004), (-.062, 0, -.022), (-.056, 0, -.030), (-.034, 0, -.036), (.000, 0, -.050), (.036, 0, -.052), (.064, 0, -.044)]), 6, True)[:, [0, 2]]
    D, M, H = ('#3c3642', '#1a171e'), ('#7a5242', '#44291f'), ('#b88a62', '#7a5238')
    for O, h, y0, sd, t0 in ((Lo, .040, 0, 4, -.034), (U, .062, .003, 2, -.044)):
        m, r = puff(O, h, y0, .0030, sd, 1.25, lambda x, z: .0016 * np.sin((x * .75 - z * .5) * 150)); m = Mesh(m.V, m.F, crease=.3); k = lambda v: v[:, 0] * .86 + v[:, 2] * .50; a, d = split(m, lambda v, t0=t0: t0 + .012 * noise(v * 34, 3) + .004 * noise(v * 120, 4) - k(v)); b.bone(d, D, shine=1.5, gloss=16); a, e = split(a, lambda v, t0=t0: t0 + .038 + .012 * noise(v * 34, 5) + .004 * noise(v * 120, 6) - k(v)); b.bone(e, M, shine=1.1, gloss=14, ink=.25); b.bone(a, H, shine=.8, gloss=12, ink=.25)
        if sd == 2: ru = r
    F = on(ru, .003, .0006); b.paint(add([curl([(x0 + (x1 - x0) * t, F(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t + .004 * np.sin(t * 3)), z0 + (z1 - z0) * t + .004 * np.sin(t * 3)) for t in np.linspace(0, 1, 7)], .0011, .0003, 5) for x0, z0, x1, z1 in ((.046, .030, -.010, .046), (.040, .016, .006, .020), (-.030, .044, -.056, .028))]), '#4a3024', ink=0); b.paint(curl([(x, F(x, z), z) for x, z in ((-.020, .057), (-.050, .040), (-.071, .012), (-.077, -.018))], .0016, .0006, 5), '#f0e4d4', ink=0)
    f = lambda p: smin(s_ell(p, (.066, .030, .026), (.020, .031, .036)), s_ell(p, (.066, .022, -.024), (.018, .023, .030)), .014) + .0048 * noise(p * np.array([30, 70, 70]), 3) + .0026 * np.sin(p[..., 2] * 230 + 6 * noise(p * 30, 5)); m = surfy(lambda p: smax(smax(f(p), -p[..., 1] + .0005, .003), p[..., 0] - .078 - .016 * noise(p * np.array([0, 50, 50]) + 3, 6) - .007 * noise(p * np.array([0, 150, 150]), 7), .002), (.036, -.002, -.062), (.112, .068, .070), .0028); me, fat = split(m, lambda v: noise(v * np.array([20, 90, 90]), 8) - .42); b.add(me, 'food', '#9a3e36', '#4c1a1c', (.5, 1.2), shine=.7, gloss=14); b.add(fat, 'food', '#d8a896', '#a06a5c', (.3, 1.0), shine=.6, gloss=14, ink=.2) if fat is not None else None; b.pool((.092, -.034), (.022, .013), '#4a1218', 4, .05, runs=[((.108, -.018), .007)])


@model('rl_leviathan_molar', turn=112, size=1.0)
def _(b):
    """a tooth as big as a loaf, on its side, crown away from us: cusps under rime, a waist, two roots drawn together; half of it burnt, the seam still hot"""
    def f(p):
        d = s_box(p, (.044, .036, 0), (.028, .031, .042), .020)
        for y, z in ((.050, .023), (.052, -.021), (.024, .022), (.024, -.022)): d = smin(d, s_ell(p, (.070, y, z), (.016, .0165, .0175)), .007)
        d = smin(d, s_ell(p, (.010, .035, 0), (.030, .029, .033)), .016)
        for a, m_, e in (((.002, .034, .016), (-.040, .028, .021), (-.092, .012, .013)), ((.002, .034, -.016), (-.036, .027, -.021), (-.080, .010, -.014))): d = smin(d, np.minimum(s_cap(p, a, m_, .0215, .0160), s_cap(p, m_, e, .0160, .0052)), .008)
        return smax(d + .0010 * noise(p * 50, 2), -p[..., 1] + .0005, .003)
    m = surfy(f, (-.105, -.003, -.055), (.095, .080, .055), .0030); s = lambda v: -v[:, 2] - .007 - .006 * np.sin(v[:, 0] * 60 + 1) - .004 * noise(v * 45, 4); lo, hi = part(m, s); cr, ro = part(lo, lambda v: .014 + .004 * np.sin(v[:, 2] * 110) - v[:, 0]); b.bone(cr, ('#eae0c4', '#b7a478'), shine=.8, gloss=18); b.bone(ro, ('#cdb485', '#8d6f42'), shine=.4); hi = part(hi, lambda v: .0036 - s(v)); b.glow(hi[1], '#ff6e1e', 1.6, ink=.7); b.stone(hi[0], ('#3f3530', '#1f1815'), shine=.35)
    fr = surfy(lambda p: np.maximum(f(p) - .0040 - .0022 * noise(p * 70, 7), np.maximum(.058 + .009 * np.sin(p[..., 2] * 190 + 1) + .006 * noise(p * 60, 9) - p[..., 0], -p[..., 2] - .004)), (.03, -.003, -.02), (.100, .084, .058), .0028); b.add(fr, 'sheet', '#e6eff5', '#b4c6d4', (0, 0, 0, .3), shine=.7, gloss=16)


@model('rl_torn_sky_antler', turn=6)
def _(b):
    """one antler of the beast that was the sky: a curved beam with three tines and the knotted burr it was shed from; lightning still runs in it"""
    c = ('#d8ccb0', '#8c7c60'); M = smooth_path([(.092, .0190, -.046), (.074, .0220, -.018), (.044, .0230, .010), (.004, .0220, .024), (-.040, .0200, .022), (-.080, .0150, .004), (-.108, .0080, -.030)], 9); t = np.linspace(0, 1, len(M)); r = np.interp(t, [0, .08, .4, .75, 1], [.0150, .0128, .0118, .0084, .0010]); i = lambda k: M[int(k * (len(M) - 1))]; T = [([i(.20), i(.20) + (.018, .010, .016), i(.20) + (.030, .012, .044), i(.20) + (.024, .004, .070)], .0098), ([i(.46), i(.46) + (.004, .012, .020), i(.46) + (.000, .014, .048), i(.46) + (-.014, .006, .074)], .0092), ([i(.70), i(.70) + (-.008, .008, .018), i(.70) + (-.020, .008, .040), i(.70) + (-.040, .000, .056)], .0076)]
    Q = [(smooth_path(P, 7), np.interp(np.linspace(0, 1, 22), [0, .4, 1], [w * 1.15, w * .80, .0007])) for P, w in T]; caps = [(M[k], M[k + 1], r[k], r[k + 1]) for k in range(0, len(M) - 1)] + [(P[k], P[k + 1], w[k], w[k + 1]) for P, w in Q for k in range(len(P) - 1)]
    def f(p):
        d = np.full(p.shape[:-1], 9.)
        for a, e, ra, rb in caps: d = smin(d, s_cap(p, a, e, ra, rb), .0035)
        return smax(d + .0011 * np.sin(np.arctan2(p[..., 1] - .02, p[..., 2]) * 9 + p[..., 0] * 70) * np.clip((p[..., 0] + .09) * 20, 0, 1) + .0008 * noise(p * 70, 3), -p[..., 1] + .0004, .002)
    m = surfy(f, (-.124, -.001, -.068), (.114, .044, .104), .0026, 1.6); b.bone(m, c, shine=.3); q = rng(4); e = M[0]; d = M[0] - M[2]; d /= np.linalg.norm(d); u = np.cross(d, (0, 1, 0)); u /= np.linalg.norm(u); v = np.cross(u, d); b.bone(add([ball(.0056 * k, .0052 * k, .0050 * k, 9).move(*(e + d * .002 + (u * np.cos(a) + v * np.sin(a)) * .0165)) for a, k in zip(np.arange(0, TAU, .48), q.uniform(.8, 1.25, 14))]), ('#c4b594', '#7c6c50'), ink=.8); b.bone(tube([e, e + d * .010, e + d * .016], [.0125, .0115, .0070], 14), ('#b8a27c', '#75603f')); b.paint(ball(.0072, .0072, .0030, 12).rot('y', np.degrees(np.arctan2(d[0], d[2]))).move(*(e + d * .0155)), '#6a4a34', ink=.3)
    X = lambda P, w, k, a: P[int(k * (len(P) - 1))] + A((0, np.cos(a), -np.sin(a))) * (np.interp(k, np.linspace(0, 1, len(w)), w) + .0018); z = [tube(smooth_path([X(P, w, k, a) for k, a in S], 3), np.linspace(.0019, .0007, 3 * (len(S) - 1) + 1), 5) for P, w, S in ((M, r, [(.05, .9), (.12, .5), (.20, .95), (.29, .45), (.38, .85), (.47, .35), (.56, .8), (.66, .4), (.76, .8), (.88, .5)]), (Q[0][0], Q[0][1], [(.10, .2), (.28, .7), (.44, .2), (.62, .6)]), (Q[1][0], Q[1][1], [(.05, .5), (.24, .1), (.42, .6), (.60, .2), (.78, .5)]))]; b.glow(add(z), '#b48cff', 1.8, ink=.15); b.lights.append(((0, .05, -.03), '#b090ff', .08))


@model('rl_gamblers_teeth', turn=0, size=1.08)
def _(b):
    P = tk.ragged([(-.098, .070), (-.040, .052), (.008, .080), (.052, .040), (.104, -.010), (.070, -.046), (.030, -.078), (-.020, -.066), (-.060, -.060), (-.082, -.010)], .008, .0022, 3); rise = lambda x, z: .0010 + .0170 * np.abs(np.sin(x * 26 + z * 20 + 1.2 * np.sin(z * 30))) ** 1.6 * np.clip(np.hypot(x / .10, z / .075) - .30, 0, 1) * 1.6; b.cloth(tk.sheet(P, 0, .0022, rise, .0042, 5), ('#4d5b68', '#2c353f'), 900, .15)
    def tooth(at, an, k, gold=False, roll=0):
        f = lambda p: smin(s_box(p, (.0085, .0095, 0), (.0085, .0088, .0092), .0052) + .0012 * np.exp(-(p[..., 2] ** 2 + (p[..., 1] - .0095) ** 2) / .000014) * (p[..., 0] > .012), np.minimum(s_cap(p, (.002, .0100, .0050), (-.018, .0060, .0088), .0060, .0016), s_cap(p, (.002, .0090, -.0050), (-.019, .0045, -.0062), .0058, .0015)), .0035)
        m = surfy(lambda p: smax(f(p), -p[..., 1] + .0003, .001), (-.024, -.001, -.014), (.020, .022, .014), .00095, 3); g = lambda q: q.rot('x', roll).scale(k).rot('y', an).move(at[0], .0030, at[1]); cr, rt = part(m, lambda v: .0018 + .0010 * np.sin(v[:, 2] * 700) - v[:, 0]) ; rt, cr = (cr, rt) if cr.V[:, 0].mean() < rt.V[:, 0].mean() else (rt, cr)
        b.bone(g(rt), ('#c8b27e', '#7e6538')); b.brass(g(cr), .02, ('#c9983c', '#7c5a24'), shine=1.0) if gold else b.bone(g(cr), ('#e4dcc2', '#b09d74'), shine=.6, gloss=16)
    for at, an, k, g in (((-.030, .022), 20, 1.0, 0), ((.012, .028), -30, 1.05, 1), ((-.050, -.014), 150, .95, 0), ((-.008, -.020), 200, 1.05, 0), ((.040, -.004), 60, 1.0, 1), ((.030, -.040), -15, .95, 0)): tooth(at, an, k, bool(g))


@model('rl_queens_stinger', turn=24)
def _(b):
    """in a stoppered glass tube, a hive queen's sting: the brown barbed lance and behind it the swollen yellow sac, a drop at its point"""
    y = .0240; f = lambda p: smin(s_ell(p, (.030, y - .004, 0), (.024, .0165, .0165)), s_ell(p, (.004, y - .005, .001), (.012, .0090, .0090)), .006) + .0007 * np.sin(p[..., 0] * 330); b.add(surfy(f, (-.012, 0, -.020), (.058, .044, .022), .0017), 'glass', '#f0b81e', None, (.42,), shine=1.2, gloss=22, ink=.9); b.paint(add([ringy((x, y - .004, 0), r_, .0013, 'x', 20) for x, r_ in ((.016, .0140), (.028, .0168), (.040, .0154))]), '#7a4a0c', ink=0); P = smooth_path([(.000, y - .005, .001), (-.026, y - .003, .004), (-.052, y - .007, .001), (-.074, y - .014, -.006)], 8); t = np.linspace(0, 1, len(P)); b.add(tube(P, np.interp(t, [0, .3, 1], [.0092, .0072, .0005]), 12), 'food', '#8a4a1c', '#3a1c0c', (.2, 2.4), shine=1.8, gloss=24); B_ = []
    for k in range(3, 22, 3):
        for s_ in (-1, 1): p = P[k]; r_ = np.interp(t[k], [0, .3, 1], [.0092, .0072, .0005]); B_.append(tube([p + (0, .0010, s_ * r_ * .6), p + (.0030, .0014, s_ * (r_ + .0030)), p + (.0078, .0014, s_ * (r_ + .0050))], [.0022, .0016, .0003], 6))
    b.add(add(B_), 'food', '#c07a34', '#5a2c12', (.2, 2.4), shine=1.8, gloss=24, ink=.6); b.glow(ball(.0050, .0042, .0044, 12).move(-.0785, .0075, -.008), '#c8f04a', .9, ink=.3); b.paint(add([ball(.0030, .0012, .0020, 8).move(.024, y + .0118, -.0055), ball(.0014, .0008, .0010, 7).move(.033, y + .0110, -.0060)]), '#fff6c4', ink=0)
    b.glass(turned([(.0001, -.096), (.013, -.094), (.0205, -.085), (.0232, -.072), (.0232, .064), (.0212, .071), (.0212, .076), (.0240, .078), (.0240, .083)], y, 40), '#d8ece4', .10); b.bone(turned([(.0188, .066), (.0198, .080), (.0228, .086), (.0222, .102), (.0001, .103)], y, 24, wear=.0012), ('#c49a60', '#80603a')); b.brass(add([ringy((.0735, y, 0), .0226, .0016, 'x', 28)] + [tube([(.073, y + np.cos(a) * .0228, np.sin(a) * .0228), (.091, y + np.cos(a) * .0242, np.sin(a) * .0242), (.1045, y + np.cos(a) * .011, np.sin(a) * .011), (.1055, y, 0)], .0014, 6) for a in np.radians((-20, 100, 220))]), 0); W = lambda a0, x0, x1, r_: b.paint(tube(np.array([(x0 + (x1 - x0) * s, y + np.cos(a0) * .0236, -np.sin(a0) * .0236) for s in np.linspace(0, 1, 9)]), np.sin(np.linspace(.1, 3.04, 9)) * r_, 5), '#f6fffa', ink=0); W(.05, -.080, .050, .0017); W(.95, -.076, -.020, .0010)


@model('rl_saints_finger', turn=-12, size=1.02)
def _(b):
    def f(p):
        x, y, z = p[..., 0], p[..., 1] - .024, p[..., 2]; r = np.maximum(np.abs(x) / .078, np.abs(z) / .060); pin = 1 - .10 * np.clip(1 - np.minimum(np.abs(x) / .078, np.abs(z) / .060) * 1.2, 0, 1); h = .022 * np.sqrt(np.clip(1 - np.clip(r / 1.0 / pin, 0, 1) ** 3.2, 0, 1)) + .0022; dent = .0085 * np.exp(-((z - .012 + x * .1) / .017) ** 2 - (x / .058) ** 4) * (y > 0)
        e = np.maximum(np.abs(x) - .078 * pin, np.abs(z) - .060 * pin); return smax(np.abs(y) - h + dent, e, .006) + .0011 * np.sin(np.arctan2(z, x) * 23) * np.clip(r - .55, 0, 1) * 2
    b.cloth(surfy(lambda p: smax(f(p), -p[..., 1] + .0004, .002), (-.088, -.002, -.07), (.088, .056, .07), .0032, 1), ('#5f3a78', '#362244'), 900, .1, shine=.22, gloss=8)
    C = [(-.077, .024, -.059), (0, .0225, -.0555), (.077, .024, -.059), (.0725, .0225, 0), (.077, .024, .059), (0, .0225, .0555), (-.077, .024, .059), (-.0725, .0225, 0), (-.077, .024, -.059)]; g = ('#c19a44', '#7a5a24'); b.cord(rope(smooth_path(C, 7), .0040, 1), g)
    for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        x, z = sx * .080, sz * .062; b.cord(ball(.0062, .0060, .0062, 11).move(x, .020, z), g); r = rng(3); b.cord(add([tube([(x, .018, z), (x + sx * .007 + r.normal() * .003, .009, z + sz * .006 + r.normal() * .003), (x + sx * .012 + r.normal() * .005, .0012, z + sz * .011 + r.normal() * .005)], [.0020, .0018, .0010], 5) for _ in range(8)]), g)
    # the finger: dried brown, three joints a little bent, the nail; a gold band where it was cut
    P = [(-.050, .052, .016), (-.012, .0535, .014), (.022, .052, .008), (.050, .0455, -.002)]; d = lambda p: smin(smin(smin(s_cap(p, P[0], P[1], .0108, .0100), s_cap(p, P[1], P[2], .0106, .0090), .003), s_cap(p, P[2], P[3], .0094, .0074), .003), np.minimum(s_ell(p, A(P[1]) + (0, .001, 0), (.0100, .0120, .0118)), s_ell(p, A(P[2]) + (0, .001, 0), (.0088, .0106, .0104))), .005) + .0006 * np.sin(p[..., 0] * 900) * np.exp(-np.minimum(np.abs(p[..., 0] - P[1][0]), np.abs(p[..., 0] - P[2][0])) / .006)
    b.add(surfy(d, (-.066, .036, -.018), (.064, .070, .034), .0016), 'food', '#a98455', '#6a4a2a', (.3, .6), shine=.25, gloss=10); b.bone(ball(.0068, .0022, .0052, 12).rot('z', -16).rot('y', 14).move(.0500, .0525, -.0025), ('#d8c69a', '#a08a5c'), shine=.6); b.brass(tube([(-.055, .052, .0165), (-.043, .0523, .0158)], [.0132, .0132], 20), .02, ('#c9983c', '#7c5a24'), shine=1.0); b.brass(add([ringy((0, 0, 0), .0134, .0018, 'x', 22).move(x, .052, .0162) for x in (-.056, -.042)]), .02, ('#d8ab4c', '#7c5a24')); b.bone(ball(.0040, .0080, .0080, 12).move(-.0555, .052, .0165), ('#d6c8a4', '#9a865e'))


# ================================================================== of the sea
@model('rl_black_pearl', turn=-10, size=1.0)
def _(b):
    """an oyster: two thick shells grown in leaves from the hinge behind, prised apart toward us, and the pearl rolled out of it"""
    def valve(sd, dome, deep):
        q = rng(sd); ph = q.random(6) * 6
        def fn(u, v):                  # u round the rim, v out from the hinge
            a = -np.pi * (u * 1.0); s = np.cos(a); t = -np.sin(a); R = 1 + .035 * np.sin(u * 17 + ph[0]) + .025 * np.sin(u * 31 + ph[1]); x = .074 * s * v ** .85 * R * (.55 + .45 * np.clip(t * 1.6, 0, 1)); z = .042 - (.092 * t ** .8 * v * R + .004 * v); st = v * 8 + .25 * np.sin(u * 9 + ph[2]); lf = (st - np.floor(st)) ** 2 * .0050 * v ** .5; return x, dome * (1 - np.clip(v, 0, 1) ** 2.2) * (.35 + .65 * np.sin(np.pi * np.clip(v + .10, 0, 1))) * 1.35 + lf - .0010 * np.sin(u * 40) * v, z
        m = grid(fn, 64, 60); i = grid(lambda u, v: (lambda w: (w[0], w[1] - .0052 - deep * np.sin(np.pi * v) * .3, w[2]))(fn(u, v * .965)), 64, 20); return m, i
    up_ = lambda m: m.rot('x', 24).move(0, .0300, .004); lo = lambda m: m.scale(1, -.80, 1).move(0, .0250, 0); O, N = ('#8f8a8e', '#4e484e'), ('#dcd6d8', '#a69cb2')
    for sd, dm, tr in ((1, .022, lo), (4, .026, up_)): m, i = valve(sd, dm, .004); m.T = m.V * 1.6; r = tr(add([m])); r.V[:, 1] = np.maximum(r.V[:, 1], .0004); b.stone(r, O, shine=.12); k = tr(i); k.V[:, 1] = np.maximum(k.V[:, 1], .0008); b.add(k, 'sheet', *N, (0, 0, 0, .6), shine=1.1, gloss=14)
    f = lambda p: s_ell(p, (0, .0170, -.010), (.050, .0075, .032)) + .0030 * noise(p * 55, 3); b.add(surfy(f, (-.06, .004, -.046), (.06, .030, .03), .0034), 'food', '#857a78', '#4a4046', (.35, 1.8), shine=1.0, gloss=18); b.add(ball(.0215, n=36).move(.030, .0215, -.070), 'glass', '#37304a', None, (.05,), shine=2.4, gloss=30)


@model('rl_tidestone', turn=10, size=1.0)
def _(b):
    f = lambda p: smax(s_ell(p, (-.012, .025, 0), (.066, .025, .040)) + .0028 * noise(p * 14, 3), -s_cap(p, (.034, -.01, .004), (.034, .06, .004), .0062, .0062), .003); m = surfy(f, (-.085, -.003, -.05), (.06, .055, .05), .0026); w = lambda v: np.abs(v[:, 0] + .022 + .35 * v[:, 2] + .003 * np.sin(v[:, 2] * 90)) - .0026; vein, st = part(m, w); w2 = lambda v: np.abs(v[:, 0] - .004 + .30 * v[:, 2] + .002 * np.sin(v[:, 2] * 120)) - .0011; v2, st = part(st, w2)
    b.stone(st, ('#4e6a5a', '#2c4238'), shine=1.0, gloss=22); b.add(vein, 'sheet', '#d5dcd0', '#a4b0a2', (0, 0, 0, .3), shine=.9, gloss=22, ink=.4); b.add(v2, 'sheet', '#c3ccbe', '#94a092', (0, 0, 0, .3), shine=.9, gloss=22, ink=.3)
    c = ('#a89058', '#6e5b34'); b.cord(rope([(.034, .012, .004), (.034, .044, .004), (.052, .043, -.004), (.062, .018, -.012), (.078, .0045, -.022), (.104, .0045, -.024), (.116, .0045, -.006), (.098, .0045, .010), (.074, .006, .006), (.058, .022, .010), (.044, .044, .008), (.032, .047, .005)], .0036, 5), c); b.cord(add([ball(.0074, .0062, .0070, 11).move(.112, .006, -.020)]), c); b.cord(rope([(.112, .006, -.020), (.122, .004, -.036), (.116, .0034, -.050)], .0032, 5), c); b.cord(rope([(.112, .006, -.020), (.128, .004, -.024), (.138, .0034, -.034)], .0032, 5), c); b.cord(frayed((.116, .003, -.049), (-.2, -1), n=5, L=.010, r=.0014), c)
    b.add(add([ball(.0034, .0016, .0028, 9).move(-.044, .0445, -.008), ball(.0024, .0014, .0022, 9).move(-.036, .0415, -.020)]), 'glass', '#9fc0b4', None, (.1,), shine=2.4, gloss=30, ink=.5)


@model('rl_figurehead_eye', turn=0, size=1.0)
def _(b):
    """a hewn lump of a ship's figurehead, face up toward us: one carved eye, its paint flaking, rime on its top"""
    T = lambda m: m.rot('x', 32).move(0, .040, .006); Z = lambda x, y: -.030 - .004 * np.cos(x * 14)     # the carved face looks to -z before it is tilted
    f = lambda p: smax(s_box(p, (0, 0, 0), (.066, .046, .030), .006) + .10 * np.abs(p[..., 0]) * noise(p * np.array([4, 60, 60]), 3) + .0010 * np.sin(p[..., 1] * 260 + 4 * noise(p * 12, 4)), -s_ell(p, (0, -.002, -.034), (.046, .026, .013)), .005)
    m = surfy(f, (-.09, -.055, -.045), (.09, .055, .04), .0030, 1); m.T = np.stack([m.V[:, 0], m.V[:, 1], m.V[:, 2]], 1); pt, wd = part(m, lambda v: np.where(v[:, 2] < -.018, .10 + noise(v * 36, 6) * .6 + .35 * noise(v * 100, 7) + 4 * (np.abs(v[:, 0]) - .052), 1.)); b.wood(T(wd), ('#77664e', '#4a3d2e'), 2.0, .1); b.add(T(pt), 'plaster', '#bdb39c', '#8a7c64', (.1, 0, 0), shine=.1, ink=.7) if pt is not None else None
    ball_ = ball(.030, .0195, .0120, 26).move(0, -.003, -.0255); b.add(T(ball_), 'plaster', '#d3cab2', '#a09274', (.05, 0, 0), shine=.3); d = lambda r, x0=0.0, z=-.0008: lathe([(r, 0), (.0001, .0010)], 26).rot('x', -90).move(x0, -.003, -.0372 + z)
    b.paint(T(d(.0128)), '#3d6a86', shine=.5, gloss=18); b.paint(T(d(.0056, 0, -.0014)), '#14161c', shine=.9, gloss=22)
    lid = lambda s, r, k=1.0, y0=0.0: tube(smooth_path([(-.044, -.004 + y0 * .3, -.030), (-.024, -.003 + s * .0165 * k + y0, -.0345), (0, -.003 + s * .0225 * k + y0, -.0365), (.024, -.003 + s * .0155 * k + y0, -.0345), (.044, -.006 + y0 * .3, -.030)], 6), np.interp(np.linspace(0, 1, 25), [0, .5, 1], [.0018, r, .0018]), 9); L = add([lid(1, .0064), lid(-1, .0046), lid(1, .0040, 1.45, .006)]); L.T = L.V.copy(); b.add(T(L), 'plaster', '#b3a88e', '#75654c', (.2, 0, 0), shine=.15)
    b.add(T(surfy(lambda p: np.maximum(s_box(p, (0, .046, .002), (.066, .0070, .031), .004) + .0040 * noise(p * 48, 8), -.0405 - .006 * noise(p * 70, 9) + p[..., 1] * -1 + .080), (-.085, .030, -.045), (.085, .065, .045), .0034)), 'sheet', '#dde7ee', '#a9bac8', (0, 0, 0, .3), shine=.6, gloss=14)
    b.iron(T(tube([(.050, .010, .008), (.092, .013, .010), (.104, .010, .010)], [.0052, .0046, .0010], 7)), .5, ('#686a74', '#7a3f26')); sit(b)


# ================================================================== of the ground and the fen
@model('rl_garden_seed', turn=-34, size=1.05)
def _(b):
    W = lambda x: np.sqrt(np.clip(1 - (x / .100) ** 2, 0, 1)) ** 1.15; bow = lambda x: .012 * (1 - (x / .1) ** 2)
    def f(p):
        x = np.clip(p[..., 0], -.1, .1); w = W(x); d = np.hypot((p[..., 2] - bow(x)) / 1.0, (p[..., 1] - .021) / .86) - .0255 * w - .0009 * np.sin(np.arctan2(p[..., 1] - .021, p[..., 2] - bow(x)) * 9) * w; d = np.maximum(d, np.abs(p[..., 0]) - .098); slit = np.hypot((p[..., 0] - .008) / 5.2, (p[..., 2] - bow(x) + .003)) - .0140; inn = np.hypot(p[..., 2] - bow(x), (p[..., 1] - .022) / .86) - .0212 * w
        return smax(d, -np.minimum(np.maximum(slit, .024 - p[..., 1]), np.maximum(inn, np.abs(p[..., 0] - .008) - .076)), .0016)
    m = surfy(f, (-.105, -.003, -.035), (.105, .052, .045), .0024); s = lambda v: np.hypot((v[:, 2] - bow(v[:, 0])), (v[:, 1] - .021) / .86) - .0232 * W(np.clip(v[:, 0], -.1, .1)); i, o = part(m, s); b.add(o, 'fur', '#8a7290', '#4e3f56', (0, 0, 0), shine=.3, gloss=10); b.add(i, 'sheet', '#a9a27c', '#6e6a4a', (0, 0, 0, .5), shine=.15)
    for k, x in enumerate((-.050, -.024, .004, .031, .056)): b.bone(ball(.0135 - .0012 * abs(k - 2), .0095, .0100, 16, .0008, k).rot('y', (12, -18, 6, 24, -10)[k]).move(x, .0265, bow(x) - .001), ('#ddd2ae', '#a8966a'), shine=.45)
    b.cord(add([curl([(-.092, .020, .001), (-.108, .022, -.004), (-.120, .014, -.002), (-.126, .003, .008)], .0042, .0018)]), ('#6d5a4c', '#43352c')); b.cord(add([curl(P, .0026, .0006, 7) for P in ([(.092, .018, .003), (.106, .012, .010), (.112, .0026, .024), (.104, .002, .036)], [(.092, .016, .000), (.112, .008, -.002), (.128, .002, .008), (.138, .0016, .002)], [(.090, .014, -.002), (.104, .005, -.014), (.120, .0018, -.018), (.126, .0014, -.030)])]), ('#d2c69c', '#96875c'))


@model('rl_toad_stone', turn=6)
def _(b):
    """a button of honey-brown stone, glossy as a boiled sweet, dark towards its foot, such as is said to be cut from a toad's head; eight silver claws hold it on a bezel, and a thong goes through the ring"""
    m = ball(.043, .031, .042, 64, 0, 4).move(0, .018, .012); m.V[:, 1] = np.maximum(m.V[:, 1], .010); m.T = m.V.copy(); up_, lo = split(m, lambda v: .0270 + .0040 * noise(v * 46, 3) - v[:, 1]); hi, up2 = split(up_, lambda v: .0410 + .0036 * noise(v * 46, 5) - v[:, 1]); b.add(lo, 'glass', '#5a3418', None, (.03,), shine=1.0, gloss=26, ink=.8); b.add(up2, 'glass', '#96602c', None, (.05,), shine=1.1, gloss=26, ink=0); b.add(hi, 'glass', '#c08a44', None, (.08,), shine=1.1, gloss=26, ink=0); q = rng(6); b.paint(add([ball(.0016 * k, .0007, .0021 * k, 7).move(x, .018 + .0312 * np.sqrt(max(0, 1 - (x / .043) ** 2 - ((z - .012) / .042) ** 2)), z) for x, z, k in zip(q.uniform(-.026, .026, 12), q.uniform(-.012, .034, 12), q.uniform(.6, 1.4, 12))]), '#5a3418', ink=0); b.paint(tube(np.array([(-.016 + .030 * t, .018 + .0318 * np.sqrt(1 - ((-.016 + .030 * t) / .043) ** 2 - (.016 / .042) ** 2), .028) for t in np.linspace(0, 1, 11)]), np.sin(np.linspace(.1, 3.04, 11)) * .0022, 6), '#fff0cc', ink=0)
    s = ('#d9dde8', '#84868f'); b.steel(lathe([(.0400, 0), (.0475, .001), (.0490, .006), (.0470, .0125), (.0440, .0135)], 60, cap=False).move(0, 0, .012), 0, s); b.steel(ringy((0, .0045, .012), .0498, .0024, 'y', 60), 0, s); b.steel(add([sweep(smooth_path([(np.cos(a) * .0465, .008, .012 + np.sin(a) * .0455), (np.cos(a) * .0455, .020, .012 + np.sin(a) * .0445), (np.cos(a) * .0400, .0315, .012 + np.sin(a) * .0392), (np.cos(a) * .0320, .0400, .012 + np.sin(a) * .0313)], 5), circle(8), np.linspace(1, .30, 16)[:, None] * A((.0052, .0036)), up=(0, 1, 0)) for a in np.radians(np.arange(22.5, 360, 45))]), 0, s, ink=.8); b.steel(ringy((.0565, .0055, .024), .0092, .0034, 'y', 18), 0, s)
    P = smooth_path([(.058, .005, .030), (.078, .004, .042), (.102, .004, .020), (.096, .004, -.026), (.052, .004, -.054), (-.004, .004, -.060), (-.058, .004, -.046), (-.076, .004, -.012)], 7); b.leather(sweep(P, [(-1, -.4), (1, -.4), (1, .4), (-1, .4)], np.full(len(P), .0050), up=(0, 1, 0)), ('#8a6244', '#54382a')); b.leather(add([ball(.0085, .0062, .0076, 10).move(-.076, .0062, -.010)] + [curl([(-.076, .006, -.010), (-.086, .004, .008 * s_), (-.102, .0030, .012 * s_ + .004)], .0042, .0032, 6) for s_ in (-1, 1)]), ('#8a6244', '#54382a'))


@model('rl_mire_ladle', turn=36, size=1.06)
def _(b):
    w = ('#8f6438', '#553a20'); R = .036; tl = lambda m: m.rot('z', -17).move(-.078, .038, 0); m = lathe([(.0001, -R), (R * .55, -R * .86), (R * .90, -R * .45), (R * 1.0, 0), (R * .98, .004), (R * .90, .004), (R * .88, -.006), (R * .70, -R * .56), (.0001, -R * .78)], 40, wear=.0012, seed=3, cap=False, crease=.5); m.T = m.V.copy(); b.wood(tl(m), w, 2.4, .3)
    P = smooth_path([(-.048, .033, 0), (-.020, .042, .002), (.030, .034, -.001), (.090, .017, .002), (.124, .0092, .003)], 6); t = np.linspace(0, 1, len(P)); b.wood(sweep(P, circle(12), np.stack([np.interp(t, [0, .1, .9, 1], [.0088, .0074, .0086, .0060]), np.interp(t, [0, .1, .9, 1], [.0068, .0064, .0078, .0054])], 1)), w, 2.4, .4); g = ('#6d8232', '#3a4a1a')
    f = lambda p: smin(s_ell(p, (-.078, .031, 0), (.0325, .0065, .0325)), smin(s_ell(p, (-.090, .0345, -.028), (.013, .0062, .012)), s_cap(p, (-.092, .032, -.036), (-.094, .010, -.043), .0080, .0066), .008), .008) + .0016 * noise(p * 60, 3); b.add(surfy(f, (-.115, .002, -.055), (-.04, .045, .036), .0024), 'food', *g, (.5, 1.6), shine=1.0, gloss=20); b.add(surfy(lambda p: np.maximum(s_ell(p, (-.096, .000, -.054), (.028, .0085, .018)) + .0016 * noise(p * 60, 5), -p[..., 1] + .0003), (-.13, -.001, -.08), (-.06, .012, -.03), .0022), 'food', *g, (.5, 1.6), shine=1.0, gloss=20)
    k = surfy(lambda p: np.minimum(s_cap(p, (-.036, .046, -.001), (-.012, .049, .003), .0088, .0105), s_cap(p, (.010, .044, -.002), (.024, .041, .002), .0092, .0070)) + .0034 * noise(p * 95, 6), (-.055, .028, -.02), (.04, .066, .02), .0021); k.crease = .4; b.stone(k, ('#4b3d28', '#291f13'), shine=.08)


# ================================================================== glass
@model('rl_cracked_prism', turn=66, lean=16)
def _(b):
    """a bar of clear glass lying on a long side, its three-cornered end toward us and every edge bright; a crack runs in from one corner; what light goes in comes out on the table in colours"""
    L, h, w = .050, .066, .046; tri = [(-w, .0008), (w, .0008), (0, h)]; V = lambda x: [A((x, y, z)) for z, y in tri]; N, Fa = V(-L), V(L); b.glass(Mesh(N + Fa, [(0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4), (2, 0, 3), (2, 3, 5), (3, 4, 5)], crease=.99), '#9ccfe0', .34, own=.22, ink=.8); b.glass(Mesh([v - (.0006, 0, 0) for v in N], [(0, 2, 1)], crease=.99), '#d6efec', .34, ink=.8)
    e = lambda P, r, col='#f2fffd', ink=0: b.paint(tube(np.array(P), r, 6), col, ink=ink); o = A((-.0012, .0004, 0))
    for i, j in ((0, 1), (1, 2), (2, 0)): e([Fa[i] * (.985, 1, .97) + (0, .0006, 0), Fa[j] * (.985, 1, .97) + (0, .0006, 0)], .0009, '#8fb6b4')
    e([N[1], Fa[1]], .0008, '#8fb6b4')
    for i, j in ((0, 1), (1, 2), (2, 0)): e([N[i] + o, N[j] + o], .0017)
    e([N[2] + (0, .0008, 0), Fa[2] + (0, .0008, 0)], .0019); e([N[0] + (0, 0, -.0008), Fa[0] + (0, 0, -.0008)], .0014)
    G = lambda y, z: A((-L - .0016, y, z)); cr = [G(.056, -.0035), G(.046, .004), G(.038, -.004), G(.026, .005), G(.018, .001), G(.006, .010)]; e(cr, np.linspace(.0022, .0010, 6), '#ffffff'); e([cr[2], G(.030, -.014), G(.022, -.016)], [.0013, .0009, .0004], '#ffffff'); e([cr[3], G(.022, .016)], [.0012, .0004], '#ffffff'); S = lambda x, v: A((x, .0008 + (h - .0008) * v + .0009, -w * (1 - v) - .0013)); e([G(.056, -.0035), S(-L + .010, .80), S(-L + .017, .62), S(-L + .013, .44), S(-L + .024, .26)], np.linspace(.0020, .0005, 5), '#ffffff')
    e([S(.020, .86), S(.028, .30)], [.0024, .0006]); e([S(.029, .84), S(.034, .48)], [.0012, .0004]); n0 = len(b.parts)          # the broken light, thin as a stain, thrown out to one side
    for (k, col), (u0, u1, bd) in ((a_, e_) for a_ in enumerate(('#e0563a', '#f0a03c', '#ecdf62', '#5cc07a', '#4f92e0', '#9a62d8')) for e_ in ((0, .25, .36), (.25, .45, .27), (.45, .65, .18), (.65, .82, .10), (.82, 1, .04))): g = grid(lambda u_, v, k=k, u0=u0, u1=u1: (lambda u: (.004 + (.030 + .0115 * (k + v)) * (.35 + .65 * u) - .040, 0 * u + .0006 + .00005 * k, -w - .006 - u * (.050 + .003 * np.sin(k * 1.7 + v * 2)) - .002 * k * u))(u0 + (u1 - u0) * u_), 5, 4); b.nofit.append(len(b.parts)); b.glass(g, col, bd, ink=0, shine=0, own=.5)
    b.gem(add([Mesh(A([(0, 0, 0), (.016, 0, .003), (.007, 0, .014), (.007, .008, .005)]) + p, [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], crease=.99) for p in ((-.074, .0004, .010), (-.068, .0004, -.026))]), '#b8dedb', .12)


@model('rl_black_mirror_shard', turn=42, size=1.05)
def _(b):
    """a knapped point of black glass: one long smooth face to look in, struck edges, a rag round its tang"""
    n = 15; X = np.linspace(-.030, .114, n); w = np.interp(X, [-.030, -.012, .020, .058, .114], [.012, .026, .034, .022, .0008]); q = rng(9); sc = np.where(np.arange(n) % 2, 1.0, .90); lo, hi = -w * sc, w * np.roll(sc, 1); k_ = np.minimum(1, w / .016); mid = lambda s: np.stack([X + .004 * s * (np.arange(n) % 2), .0010 + .0135 * k_, s * w * .40 + .002 * np.sin(np.arange(n) * 1.3)], 1); R0, R1 = mid(-1), mid(1); E0, E1 = np.stack([X, .0045 * k_, lo], 1), np.stack([X, .0045 * k_, hi], 1); U = np.stack([X, 0 * X + .0004, 0 * X], 1); V = np.concatenate([E0, R0, R1, E1, U]); F = []
    for r, (a, c) in enumerate(((0, 1), (1, 2), (2, 3), (3, 4), (4, 0))):
        for k in range(n - 1): i, j = a * n + k, c * n + k; F += [(i, i + 1, j + 1), (i, j + 1, j)] if k % 2 else [(i, i + 1, j), (i + 1, j + 1, j)]
    m = Mesh(V, F, crease=.93); c = lambda m, col, sh, g: b.add(m, 'glass', col, None, (.015,), shine=sh, gloss=g, ink=.8); c(m, '#1a1922', 1.5, 34); f_ = grid(lambda u, v: (.002 + .074 * u + .010 * (v - .5), .0010 + .0140 * np.ones_like(u), (v - .5) * 2 * .33 * np.interp(.002 + .074 * u, X, w)), 12, 4); b.add(f_, 'plain', '#565b70', '#2a2c38', (0, 0, .2), shine=1.6, gloss=30, ink=.5); b.paint(tube(np.array([(.010 + .055 * t, .0156, -.0062 + .004 * t) for t in np.linspace(0, 1, 8)]), np.array([.0004, .0012, .0016, .0018, .0016, .0012, .0008, .0003]), 5), '#d2d8ea', ink=0); b.paint(add([curl([(X[k], .0054, lo[k] * .96), ((X[k] + X[k + 1]) / 2, .0095, lo[k] * .72), (X[k + 1], .0054, lo[k + 1] * .96)], .0009, .0005, 4) for k in range(1, n - 3)]), '#787d94', ink=0)
    b.wood(rod(-.092, -.016, .0090, .0110, .0120), ('#5a4028', '#36261a')); c2 = ('#d0c098', '#8f7f58'); b.cloth(add([ringy((0, 0, 0), .0126 + .0006 * (k % 2), .0056, 'x', 20).rot('y', 9 - 2 * (k % 3)).move(-.084 + k * .0088, .0140, 0) for k in range(8)]), c2, 700, .3); b.cloth(curl([(-.086, .020, -.010), (-.098, .010, -.018), (-.104, .004, -.034), (-.096, .004, -.046)], .0058, .0040, 6), c2, 700, .3); sit(b)
