"""The Smithy inside. We have just come in by the door behind us: a smoke-black stone room. Against the back wall the raised
hearth of dressed stone with its brick hood on an oak bressummer, the great bellows beside it, the slack trough and tongs
along the left wall, the grindstone, the anvil on its stump before Mother Hild; on the right the arms she has in hand, and
under the smith's rail the rune bench. Lit low and orange from the hearth, the moon a cold edge from the side window."""
import sys
from base import *
import base

RX, RZ, RH = 3.6, 7.8, 3.7
FIRE = (-1.3, 1.05, 7.0)
NAME = 'smithy'
KEEPER = dict(p=(0.95, 0, 4.85), ppm=325, flip=False)
LAMPS = [(FIRE, 2.3), ((-1.3, 0.3, 6.2), 0.6), ((3.0, 1.8, 4.6), 0.25)]      # as the keeper's light in the game reads them
LIGHT = FIRE
HX0, HX1, HZ0, HY = -2.3, -0.3, 6.5, 0.82


def hammer(L=0.5, head='cross', w=0.05, seed=1):
    """haft along -y from the head at the origin -> (haft, head)"""
    R = rng(seed)
    h = sweep(smooth_path([(0, 0.055, 0), (0, -L * 0.3, 0.004), (0, -L * 0.75, -0.003), (0, -L, 0)], 5), circle(9), np.interp(np.linspace(0, 1, 16)[:, None] * [1, 1], [0, .25, .6, .9, 1], [.011, .012, .016, .0185, .016]) * [1.25, 0.85])
    if head == 'cross':
        m = add([rbox(w * 1.5, w, w, 0.007, (3, 2, 2), 0.0015, seed).move(w * 0.75, 0, 0), plate([(0, -w / 2), (0, w / 2), (-w * 1.7, w * 0.10), (-w * 1.8, 0), (-w * 1.7, -w * 0.10)], w * 0.9, 0.005).move(0, 0, -w * 0.45)])
    elif head == 'sledge':
        m = rbox(w * 3.2, w * 1.25, w * 1.25, 0.012, (5, 2, 2), 0.002, seed)
    else:
        m = add([lathe([(w * 0.42, 0), (w * 0.5, 0.006), (w * 0.5, w * 0.7), (w * 0.36, w * 0.9), (w * 0.36, w * 1.6)], 14).rot('z', -90), ball(w * 0.42, n=12).move(-w * 0.75, 0, 0), rbox(w * 1.2, w * 0.8, w * 0.8, 0.008)])
    return h, m.one()


def tongs(L=0.6, sp=0.05, jaw='flat', seed=1):
    """reins hanging down from the rivet, jaws up: hung over a rail by the jaws. Rivet at the origin"""
    ms = []
    for s in (-1, 1):
        ms.append(sweep(smooth_path([(s * 0.012, 0.0, 0.004 * s), (-s * 0.012, -0.05, 0.004 * s), (-s * sp * 0.5, -L * 0.35, 0), (-s * sp * 0.55, -L * 0.8, 0), (-s * sp * 0.4, -L, 0)], 5), circle(7), np.interp(np.linspace(0, 1, 21), [0, .15, 1], [.011, .010, .0065])))
        if jaw == 'flat':
            ms.append(sweep(smooth_path([(s * 0.012, 0, 0.004 * s), (s * 0.028, 0.035, 0), (s * 0.012, 0.075, 0), (s * 0.008, 0.13, 0)], 4), circle(6), np.interp(np.linspace(0, 1, 13), [0, .5, 1], [.011, .010, .007])))
        else:
            ms.append(sweep(smooth_path([(s * 0.012, 0, 0.004 * s), (s * 0.045, 0.04, 0), (s * 0.05, 0.085, 0), (s * 0.012, 0.13, 0)], 4), circle(6), 0.0085))
    ms.append(lathe([(0.014, -0.018), (0.016, -0.012), (0.012, 0.012), (0.016, 0.014), (0.012, 0.019)], 10).rot('x', 90))
    return add(ms).one()


def sword(L=0.86, w=0.05, g=0.2, grip=0.12, pom='wheel', seed=1):
    """point down along -y from the cross at the origin -> blade, cross and pommel, grip"""
    t = np.linspace(0, 1, 14)
    wd = w / 2 * np.where(t < 0.86, 1 - 0.28 * t, (1 - 0.28 * 0.86) * np.sqrt(np.clip((1 - t) / 0.14, 0, 1)))
    V, F = [], []
    for k, (a, b) in enumerate(zip(t, wd)):
        th = 0.0042 * (1 - 0.5 * a)
        f = 0.0016 if a < 0.7 else th
        V += [(-b, -a * L, 0), (-b * 0.32, -a * L, th), (0, -a * L, min(f, th)), (b * 0.32, -a * L, th), (b, -a * L, 0), (b * 0.32, -a * L, -th), (0, -a * L, -min(f, th)), (-b * 0.32, -a * L, -th)]
    for k in range(13):
        for j in range(8):
            a, b = k * 8 + j, k * 8 + (j + 1) % 8
            F += [(a, b, b + 8), (a, b + 8, a + 8)]
    bl = Mesh(V, F, crease=0.985)
    c = sweep(smooth_path([(-g / 2, -0.014, 0), (-g / 4, 0, 0), (g / 4, 0, 0), (g / 2, -0.014, 0)], 4), circle(8), np.interp(np.linspace(0, 1, 13), [0, .15, .5, .85, 1], [.009, .0065, .009, .0065, .009]))
    pm = lathe([(0.0001, -0.013), (0.012, -0.013), (0.024, -0.008), (0.026, 0), (0.024, 0.008), (0.012, 0.013), (0.0001, 0.013)], 18).rot('x', 90) if pom == 'wheel' else ball(0.022, 0.018, 0.018, 12)
    pm.move(0, grip + 0.03, 0)
    gr = rope([(0, 0.006, 0), (0, grip * 0.5, 0), (0, grip + 0.008, 0)], 0.0125, 3, lay=2.2)
    return bl.one(), add([c, pm]).one(), gr.one()


def horseshoe(s=0.062, seed=1):
    a = np.linspace(np.radians(-50), np.radians(230), 22)
    P = np.stack([np.cos(a) * s, np.sin(a) * s * 1.18, 0 * a], 1)
    m = sweep(P, [(-1, -.4), (1, -.4), (1, .4), (-1, .4)], np.interp(np.linspace(0, 1, 22), [0, .5, 1], [.0095, .0145, .0095]), up=(0, 0, 1))
    n = add([rbox(0.005, 0.009, 0.004, 0.001).move(np.cos(q) * s, np.sin(q) * s * 1.18, 0.0065) for q in np.radians([-10, 18, 45, 135, 162, 190])])
    return m, n


def build():
    S = Scene(dict(cx=-0.05, cz=1.3, HZ=500, E=1.62, th=0.045 * np.sin(0.6)), 6161)
    R = rng(12)
    S.vig, S.expo = 0.55, 1.35
    S.focus = (-0.12, 0.08)
    S.soot = (1.5, 3.8, 0.46)
    S.amb = (0.030, 0.034, 0.050)
    S.stains = [(-1.3, 2.0, 7.2, 1.5, 0.45, '#0c0908'), (-1.3, 0, 6.0, 1.6, 0.6, '#120d0b'), (-0.15, 0, 4.2, 1.1, 0.5, '#15100d'), (-3.3, 0, 6.2, 1.3, 0.55, '#15110f'), (0.0, 0, 2.4, 1.3, 0.25, '#2a2018'), (-3.6, 0.2, 4.0, 1.5, 0.5, '#1c1a16'), (3.6, 0.1, 5.6, 1.4, 0.5, '#1b1c1a'), (3.6, 3.2, 6.6, 1.6, 0.5, '#15110f'), (-3.6, 3.3, 5.0, 2.0, 0.5, '#15110f'), (1.6, 2.9, 7.8, 1.5, 0.45, '#14100e'), (1.0, 0, 7.8, 1.3, 0.5, '#171310'), (-1.75, 0, 4.75, 0.7, 0.4, '#1a1512')]
    wz = 4.6 - Z0
    ho = shell.arch(0.95, 1.2, 'segment', x=wz, y=1.3)
    # ---- the shell
    wall(S, 'back', RX, RZ, RH, 'rubble', 401)
    wall(S, 'left', RX, RZ, RH, 'rubble', 402)
    wall(S, 'right', RX, RZ, RH, 'rubble', 403, holes=[ho])
    W = onwall('right', RX, RZ)
    d = shell.dressing(ho + (Z0, 0), 0.17, 3, 0.035, 0.22)
    S.add(W(d), 'stone', '#7e7464', '#6a6258', (1, 0.5, 0.4))
    pane(S, 'right', RX, RZ, ho, bars=(2, 2), k=0.42)
    floor(S, RX, RZ, 'flags', 7, ('#565046', '#484646'), dish=lambda x, y: -0.035 * np.exp(-((x - RX) ** 2 + (y - 1.6) ** 2) / 1.6) - 0.02 * np.exp(-((x - RX + 0.3) ** 2 + (y - 4.4) ** 2) / 0.8))
    shut(S, RX, RZ, RH)
    yb = joists(S, RX, RZ, RH, (2.2, 4.2, 6.15), seed=9, corbel='rubble')
    S.moon((-0.72, -0.5, -0.12), k=3.0, ang=0.02, n=8, haze=0.034, box=(-RX, RX, RZ))
    fl = ((-1.75, 0.98, 7.0), (-1.3, 1.08, 6.95), (-0.85, 0.98, 7.05))
    for p in fl:
        S.lamp(p, '#ffa862', 1.9, 0.14, 5)
    S.lamp((-1.3, 0.95, 6.35), '#ff9a50', 0.55, 0.10, 4)
    S.lamp((0.6, 2.1, 0.3), '#a8b4d4', 0.50, 0.35, 5)      # the night at the door behind us
    hearth(S, R)
    bellows(S, R)
    leftside(S, R)
    grindstone(S, R)
    anvil(S, R)
    arms(S, R)
    bench(S, R)
    floorthings(S, R)
    above(S, R, yb)
    keeper_shadow(S, KEEPER['p'])
    S.add(shell.cobweb((-RX, yb + 0.3, RZ - 0.02), (1, 0, 0), (0, -1, 0), 0.55, 3), 'plain', '#8a8a88', ink=0, shadow=False)
    S.add(shell.cobweb((RX, yb + 0.3, RZ - 0.02), (-1, 0, 0), (0, -1, 0), 0.6, 4), 'plain', '#8a8a88', ink=0, shadow=False)
    return S


def hearth(S, R):
    g = STONES['grey']
    w = HX1 - HX0
    ash = shell.arch(0.62, 0.46, 'round', 12, x=w / 2 + 0.1, y=0.0)
    st, bd = shell.masonry(w, HY - 0.09, 'grey', 411, holes=[ash])
    fr = ((HX0, 0, HZ0), (1, 0, 0), (0, 1, 0), (0, 0, -1))
    S.add(shell.on(st, *fr), 'stone', *g[0], (0.8, 0.5, 0.6))
    S.add(shell.on(bd, *fr), 'mortar', g[1])
    v = shell.dressing(ash, 0.13, 5, 0.022, 0.1, 0.16, sill=False)
    S.add(shell.on(v, *fr), 'stone', '#746a5c', '#5e564c', (0.8, 0.5, 0.5))
    S.add(box(HX0 + 0.1, HX1 - 0.1, 0, HY - 0.12, HZ0 + 0.5, HZ0 + 0.55), 'soot', '#1a1512')
    a = ball(0.30, 0.13, 0.26, 26, 0.03, 4).move(HX0 + w / 2 + 0.1, 0.0, HZ0 + 0.22)
    S.add(a, 'mortar', '#6e6860')
    for x, n, sd in ((HX0, (-1, 0, 0), 412), (HX1, (1, 0, 0), 413)):
        st, bd = shell.masonry(RZ - HZ0, HY - 0.09, 'grey', sd)
        f = ((x, 0, HZ0), (0, 0, 1), (0, 1, 0), n)
        S.add(shell.on(st, *f), 'stone', *g[0], (0.8, 0.5, 0.6))
        S.add(shell.on(bd, *f), 'mortar', g[1])
    # the kerb: thick slabs round the fire, their front edge worn hollow by years of iron dragged over it
    K = []
    x = HX0 - 0.05
    for q in (0.72, 0.66, 0.72):
        m = box(x + 0.004, x + q - 0.004, HY - 0.10, HY + 0.035, HZ0 - 0.06, HZ0 + 0.24, 0.018, (8, 2, 4), 0.006, int(R.integers(1e6)))
        m.V[:, 1] -= 0.018 * np.exp(-((m.V[:, 0] - (HX0 + 1.0)) / 0.30) ** 2) * (m.V[:, 1] > HY) * (m.V[:, 2] < HZ0 + 0.1)
        K.append(m)
        x += q
    for x in (HX0 - 0.05, HX1 - 0.19):
        for z in (HZ0 + 0.245, HZ0 + 0.77):
            K.append(box(x, x + 0.24, HY - 0.10, HY + 0.035, z + 0.004, z + 0.52, 0.018, (2, 2, 5), 0.006, int(R.integers(1e6))))
    S.add(add(K), 'stone', '#6e6456', '#5a5248', (0.4, 0.5, 0.4))
    S.add(box(HX0 + 0.1, HX1 - 0.1, HY - 0.2, HY - 0.05, HZ0 + 0.2, RZ), 'soot', '#1c1410')
    # the coals: a heap of them, hottest where the tuyere blows
    C, rr = [], rng(23)
    from collections import defaultdict
    heat = defaultdict(list)
    for k in range(520):
        x, z = HX0 + 0.22 + rr.random() * (w - 0.44), HZ0 + 0.26 + rr.random() * 0.95
        r = 0.026 + 0.034 * rr.random()
        e = np.exp(-(((x + 1.2) / 0.52) ** 2 + ((z - 7.02) / 0.36) ** 2))
        y = HY - 0.02 + 0.15 * e + 0.03 * rr.random()
        m = ball(r, r * 0.8, r, 8, r * 0.42, int(rr.integers(1e6)))
        m.crease = 0.9
        heat[int(np.clip(e * 4 + rr.random() * 0.9, 0, 3.99))].append(m.rot('y', rr.random() * 360).move(x, y, z))
    for k, h in ((0, -0.25), (1, 0.10), (2, 0.48), (3, 0.88)):
        S.add(add(heat[k]), 'ember', '#171214', '#5c5650', (h,), ink=0.7)
    S.flames.append(air.fire((HX0 + 0.42, HX1 - 0.40, HY + 0.02, HY + 1.05, HZ0 + 0.24, RZ - 0.18), 3.0, 6.0, n=19, h=(0.26, 0.80), w=(0.07, 0.12)))
    S.glows.append(((-1.3, 1.12, 6.9), 2.1, '#ff7c30', 0.17))
    S.glows.append(((-1.3, 1.0, 6.9), 0.8, '#ffa04a', 0.20))
    S.flames.append(air.sparks((HX0 + 0.5, HX1 - 0.5, HY + 0.3, 2.3, HZ0 + 0.3, RZ - 0.3), 34, 5, size=0.75))
    # a bar heating, its end lost in the coals
    pr.iron(S, tube([(-0.55, 0.90, 6.22), (-0.95, 0.915, 6.70), (-1.1, 0.92, 6.86)], 0.013, 7), 0.1)
    # ---- the hood: brick on an oak bressummer, the beam let into the wall at one end on a stone bracket
    y0, zf, tz = 1.95, HZ0 - 0.12, RZ - 0.62
    x0, x1, tx0, tx1 = HX0 - 0.12, HX1 + 0.12, HX0 + 0.52, HX1 - 0.52
    lean = np.array([0, RH - y0, tz - zf])
    Lf = np.linalg.norm(lean)
    up = lean / Lf
    nf = np.array([0, up[2], -up[1]])
    def clipm(m, f):
        c = m.V[m.F].mean(1)
        k = f(c)
        m.F, m.P = m.F[k], m.P[k]
        return m
    import shapely.geometry as sg
    def bricks(poly, L, H, seed):
        P = sg.Polygon(poly)
        rr = rng(seed)
        out = []
        for q in shell.cells(L, H, 'brick', seed):
            q = q.intersection(P).buffer(-0.0052, join_style=2)
            if q.is_empty or q.area < 0.0006 or not hasattr(q, 'exterior'):
                continue
            p = shell._outline(q, 0.08, 0.0015, rr)
            out.append(shell._dress(p, 0.004 + 0.010 * rr.random() ** 2, 0.006, int(rr.integers(1e8)), 0.003))
        return add(out), plate(poly, 0.03).scale(1, 1, -1)
    bc, bb = STONES['brick']
    wf = x1 - x0
    t = (wf - (tx1 - tx0)) / 2
    a, b = bricks([(0, 0), (wf, 0), (wf - t, Lf), (t, Lf)], wf, Lf, 421)
    f = ((x0, y0, zf), (1, 0, 0), up, nf)
    S.add(a.place(*f), 'stone', *bc, (0, 0.5, 0.7))
    S.add(b.place(*f), 'mortar', '#4c443a')
    for s, xa, xb in ((-1, x0, tx0), (1, x1, tx1)):
        P = A([(xa, y0, zf), (xa, y0, RZ), (xb, RH, RZ), (xb, RH, tz)])
        ux = A([0, 0, 1.0])
        e = P[2] - P[1]
        upy = e / np.linalg.norm(e)
        n = np.cross(ux, upy) * (1 if np.cross(ux, upy)[0] * s > 0 else -1)
        q = np.stack([(P - P[0]) @ ux, (P - P[0]) @ upy], 1)
        a, b = bricks(q, q[:, 0].max(), q[:, 1].max(), 430 + s)
        S.add(a.place(P[0], ux, upy, n), 'stone', *bc, (0, 0.5, 0.7))
        S.add(b.place(P[0], ux, upy, n), 'mortar', '#4c443a')
    S.add(box(tx0 + 0.02, tx1 - 0.02, RH - 0.12, RH - 0.06, tz + 0.03, RZ), 'soot', '#0c0908')
    # the bressummer, scorched along its belly, strapped with iron at the ends
    m = beam((x0 - 0.10, y0 - 0.10, zf + 0.06), (x1 + 0.10, y0 - 0.10, zf + 0.06), 0.20, 0.24, 0.022, 0.010, 71, seg=24, freq=3)
    pr.wood(S, m, ('#4a3423', '#33281f'), 0.2)
    for x in (x0 + 0.02, x1 - 0.02):
        pr.wood(S, beam((x, y0 - 0.12, zf + 0.12), (x, y0 - 0.12, RZ), 0.14, 0.17, 0.018, 0.008, int(x * 100) & 255), ('#44301f', '#33281f'), 0.2)
        q = plate([(0, 0), (0.34, 0), (0.34, -0.07), (0.26, -0.16), (0.14, -0.24), (0.10, -0.34), (0, -0.38)], 0.17, 0.012)
        roughen(q, 0.005, 8, 3)
        S.add(q.place((x - 0.085, y0 - 0.205, RZ), (0, 0, -1), (0, 1, 0), (1, 0, 0)), 'stone', '#6a6052', '#565048', (0.6, 0.5, 0.4))
    ir = []
    for x in (x0 + 0.13, -1.3, x1 - 0.13):
        ir += [rbox(0.055, 0.262, 0.222, 0.006, (2, 4, 3), 0.0012, 4).move(x, y0 - 0.10, zf + 0.06)]
        for yy in (-0.17, -0.03):
            ir.append(ball(0.011, 0.011, 0.007, 9).move(x, y0 + yy, zf - 0.053))
    pr.iron(S, add(ir), 0.18)
    # hooks along the beam: a ladle, a skimmer, a pair of fire tongs
    for x, kind in ((-2.02, 'ladle'), (-1.75, 'tongs'), (-0.62, 'tongs2')):
        z = zf - 0.075
        pr.iron(S, tube([(x, y0 - 0.06, z + 0.03), (x, y0 - 0.10, z), (x, y0 - 0.155, z - 0.004), (x + 0.012, y0 - 0.165, z - 0.018), (x + 0.02, y0 - 0.14, z - 0.025)], 0.0045, 6, smooth=3), 0.1)
        if kind == 'ladle':
            q = add([tube([(0, 0, 0), (0, -0.30, 0.004), (0.004, -0.36, 0.0), (0.012, -0.375, -0.02)], 0.006, 6, smooth=3), lathe([(0.0001, -0.032), (0.03, -0.025), (0.045, 0), (0.042, 0.001), (0.0001, -0.024)], 16).move(0.012, -0.36, -0.06), tube([(0, 0, 0), (0.008, 0.012, 0), (0.0, 0.024, 0), (-0.008, 0.012, 0)], 0.004, 5, closed=True)])
            pr.iron(S, q.move(x + 0.006, y0 - 0.185, z - 0.018), 0.15)
        else:
            pr.iron(S, tongs(0.44 if kind == 'tongs' else 0.52, 0.05, 'bow', 2).rot('y', 14).move(x + 0.006, y0 - 0.31, z - 0.018), 0.12, ink=0.6)


def bellows(S, R):
    """two pear-shaped boards with pleated hide between, the lower fixed on its trestle, the upper lifted by a chain from
    the rocking pole; the iron snout runs into the hearth's side"""
    bz, x0, L, y0, op = RZ - 0.80, HX1 + 0.14, 1.45, 0.90, 0.36
    u = np.linspace(0, 1, 15)
    hw = np.interp(u, [0, .06, .2, .45, .75, .9, .97, 1], [.07, .09, .17, .28, .34, .32, .24, .13])
    ol = np.concatenate([np.stack([u * L, -hw], 1), np.stack([u * L, hw], 1)[::-1]])
    a = np.degrees(np.arctan2(op, L))
    def board(th, seed):
        m = plate(ol, th, 0.007)
        roughen(m, 0.002, 7, seed)
        m.T = m.V + seed
        return m
    lo = board(0.042, 3).rot('x', 90)
    up = board(0.042, 5).rot('x', 90)
    # planks: the board's joints as ribs of a slightly different piece
    pr.wood(S, lo.move(x0, y0, bz), pr.WOOD, 0.3)
    pr.wood(S, up.rot('z', a).move(x0, y0 + 0.07, bz), ('#6e5033', '#56422e'), 0.3, worn=0.4)
    def top(px, pz, h=0.0):
        c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
        return (x0 + px * c - h * s, y0 + 0.07 + px * s + h * c, bz + pz)
    # battens across, studs round the rim
    B = []
    for q, wq in ((0.30, 0.21), (0.66, 0.31)):
        B.append(beam(top(q * L, -wq, 0.012), top(q * L, wq, 0.012), 0.07, 0.024, 0.005, 0.002, 7, up=(0, 1, 0)))
    pr.wood(S, add(B), pr.OAK, 0.2)
    st = []
    n = len(ol)
    for i in range(0, n):
        p, q = ol[i], ol[(i + 1) % n]
        d = np.hypot(*(q - p))
        for t in np.arange(0, 1, max(0.45, 0.05 / max(d, 1e-3))):
            c = (p + (q - p) * t) * (0.985, 0.95)
            st.append(ball(0.0075, 0.005, 0.0075, 7).move(*top(c[0], c[1], 0.003)))
    pr.iron(S, add(st), 0.0, ('#7a7a80', '#54463a'), 0.4, ink=0.7)
    # the hide: pleats that fan from the hinge, sagging a little between the ribs
    ring = np.concatenate([ol, ol[:1]])
    pa = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(ring, axis=0).T))])
    def hide(s, t):
        q = s * pa[-1]
        px, pz = np.interp(q, pa, ring[:, 0]), np.interp(q, pa, ring[:, 1])
        cx, cz = px - L * 0.55, pz
        l = np.hypot(cx, cz)
        gap = np.clip(px / L, 0, 1) * op
        np_ = 5
        k = t * np_
        f = np.abs(k - np.floor(k) - 0.5) * 2          # 0 at a rib's crest .. 1 in the fold
        out = 0.012 - (0.055 * (1 - (1 - f) ** 1.5) - 0.025) * np.clip(gap / 0.25, 0.05, 1.2) + 0.010 * np.sin(q * 26 + t * 9) * f
        yy = y0 + 0.005 + t * (gap + 0.06)
        ang = np.radians(a) * t
        return x0 + px * np.cos(ang) + cx / l * out, yy, bz + pz + cz / l * out
    m = grid(hide, 150, 41)
    S.add(m, 'leather', '#5a3a24', '#3a2417', shine=0.35)
    # the snout: a wooden cheek, an iron cone, into the hearth's flank
    pr.wood(S, box(x0 - 0.10, x0 + 0.06, y0 - 0.05, y0 + 0.10, bz - 0.085, bz + 0.085, 0.014, (2, 2, 2), 0.004, 5), pr.OAK)
    pr.iron(S, lathe([(0.055, 0), (0.058, 0.02), (0.045, 0.08), (0.034, 0.26), (0.036, 0.27), (0.028, 0.29)], 14).rot('z', 90).move(x0 - 0.08, y0 + 0.03, bz), 0.2)
    # the trestle: two frames of splayed legs, a rail between
    T = []
    for xx in (x0 + 0.34, x0 + 1.12):
        T += [beam((xx, y0 - 0.075, bz - 0.33), (xx, y0 - 0.075, bz + 0.33), 0.085, 0.07, 0.01, 0.004, int(xx * 90)), beam((xx, 0, bz - 0.34), (xx, y0 - 0.11, bz - 0.24), 0.075, 0.075, 0.01, 0.004, 3), beam((xx, 0, bz + 0.34), (xx, y0 - 0.11, bz + 0.24), 0.075, 0.075, 0.01, 0.004, 4), beam((xx, 0.24, bz - 0.31), (xx, 0.24, bz + 0.31), 0.045, 0.06, 0.008, 0.003, 5)]
    T.append(beam((x0 + 0.34, 0.32, bz - 0.27), (x0 + 1.12, 0.32, bz - 0.27), 0.04, 0.07, 0.008, 0.003, 6))
    pr.wood(S, add(T), pr.WOOD, 0.4)
    # the pole on its forked post, worn pale where hands take it
    px, pz = x0 + L + 0.28, bz - 0.02
    P = [beam((px, 0, pz), (px, 2.12, pz), 0.12, 0.12, 0.014, 0.006, 12)]
    for s in (-1, 1):
        P.append(beam((px, 1.98, pz + s * 0.055), (px, 2.38, pz + s * 0.06), 0.10, 0.035, 0.008, 0.004, 13, up=(0, 0, 1)))
    P.append(beam((px - 0.02, 0.03, pz - 0.02), (px + 0.42, 0.03, pz - 0.02), 0.12, 0.06, 0.012, 0.004, 14))
    P.append(beam((px + 0.38, 0.05, pz - 0.02), (px + 0.04, 0.55, pz - 0.02), 0.06, 0.06, 0.01, 0.004, 15))
    pr.wood(S, add(P), pr.OAK, 0.3)
    a0, a1 = A([x0 + L * 0.86, 2.40, pz]), A([px + 0.78, 2.12, pz - 0.05])
    pr.wood(S, tube(np.stack([a0 + (a1 - a0) * t + (0, 0.03 * np.sin(t * 3.1), 0) for t in np.linspace(-0.06, 1, 12)]), np.interp(np.linspace(0, 1, 12), [0, 1], [.045, .030]), 10), ('#7a5c3a', '#5a4630'), 0.2, worn=0.8)
    pr.iron(S, add([tube([(px, 2.265, pz - 0.10), (px, 2.265, pz + 0.10)], 0.014, 8), tube([a0 + A((0, 0.05, 0)), a0 + A((0.05, 0, 0)), a0 + A((0, -0.055, 0)), a0 + A((-0.05, 0, 0))], 0.006, 6, closed=True, smooth=4)]), 0.1)
    pr.iron(S, chain(a0 + A((0, -0.055, 0)), top(0.90 * L, 0.02, 0.03), 0.055, 0.0055), 0.15)
    pr.iron(S, tube([top(0.90 * L, -0.03, 0.0), top(0.90 * L, -0.02, 0.045), top(0.90 * L, 0.05, 0.045), top(0.90 * L, 0.06, 0.0)], 0.006, 6, smooth=3), 0.1)
    h = a1 + A((-0.04, 0.02, 0))
    S.add(add([rope([h + A((0, 0.03, 0)), h + A((0.004, -0.4, 0)), h + A((0, -0.78, 0))], 0.0085, 2), rope([h + A((0.03 * np.cos(t), -0.02 + 0.02 * np.sin(t) - t * 0.004, 0.03 * np.sin(t))) for t in np.linspace(0, 12.5, 16)], 0.008, 1)]), 'straw', '#a08c5e', '#6e5c3c')
    pr.wood(S, tube([h + A((-0.12, -0.79, 0.01)), h + A((-0.05, -0.795, 0)), h + A((0.05, -0.795, 0)), h + A((0.12, -0.79, -0.01))], [0.016, 0.021, 0.021, 0.016], 9), ('#8e6e46', '#6a5236'), 0.1, worn=1.0)


def leftside(S, R):
    W = onwall('left', RX, RZ)
    # ---- the slack trough: one oak log hollowed out, iron round its ends, on two bolsters; water with a skin of scale
    x0, x1, z0, z1, h0, h1 = -RX + 0.10, -RX + 0.80, 4.95, 6.30, 0.14, 0.72
    q = [(-0.35, 0.10), (-0.31, 0), (0.31, 0), (0.35, 0.10), (0.35, 0.56), (0.33, 0.58), (0.265, 0.58), (0.25, 0.56), (0.22, 0.20), (-0.22, 0.20), (-0.25, 0.56), (-0.265, 0.58), (-0.33, 0.58), (-0.35, 0.56)]
    zs = np.linspace(z0, z1, 15)
    m = sweep(np.stack([0 * zs + (x0 + x1) / 2, 0 * zs + h0, zs], 1), [(a, b) for a, b in q], up=(0, 1, 0), caps=False)
    roughen(m, 0.008, 4, 5)
    ends = [box(x0, x1, h0, h0 + 0.575, z, z + 0.07, 0.012, (4, 4, 1), 0.006, 3) for z in (z0, z1 - 0.07)]
    pr.wood(S, m, ('#54422f', '#3e3a30'), 0.2)
    pr.wood(S, add(ends), ('#54422f', '#3e3a30'), 0.2)
    pr.wood(S, add([box(x0 + 0.02, x1 - 0.02, 0, h0, z, z + 0.14, 0.012, wear=0.004) for z in (z0 + 0.14, z1 - 0.28)]), pr.OAK)
    ir = []
    for z in (z0 + 0.10, (z0 + z1) / 2, z1 - 0.10):
        ir.append(sweep([(x1 + 0.006, h0 + 0.02, z), (x1 + 0.007, h0 + 0.3, z), (x1 + 0.006, h0 + 0.575, z), (x1 - 0.02, h0 + 0.588, z), (x1 - 0.09, h0 + 0.587, z)], [(-0.028, -0.004), (0.028, -0.004), (0.028, 0.004), (-0.028, 0.004)], up=None))
        for y in (0.12, 0.30, 0.48):
            ir.append(ball(0.012, n=8).move(x1 + 0.012, h0 + y, z))
    pr.iron(S, add(ir), 0.28)
    S.add(grid(lambda u, v: (x0 + 0.06 + u * 0.58, 0 * u + h0 + 0.49, z0 + 0.05 + v * (z1 - z0 - 0.1)), 6, 10), 'water', '#0e1418', '#3e3c38', shine=1.2, gloss=40, ink=0.7)
    S.flames.append(air.smoke((x0 + 0.42, h0 + 0.5, 5.75), 0.16, 1.6, '#8c8c90', 0.16, 5, 0.10))
    # tongs left in the water
    pr.iron(S, tongs(0.62, 0.06, 'bow', 3).rot('x', 180).rot('z', -24).rot('y', 70).move(x0 + 0.50, h0 + 0.42, 5.35), 0.2)
    # ---- the tool rail: an oak batten with iron pins; no two tools alike, a gap where hers has gone
    rail = beam((4.75, 2.02, 0.035), (7.15, 2.02, 0.035), 0.05, 0.12, 0.010, 0.004, 21)
    pr.wood(S, W(rail), pr.OAK)
    pins, hafts, heads, tg = [], [], [], []
    spec = [('tongs', .62, 'bow'), ('h', .42, 'cross'), ('tongs', .70, 'flat'), ('h', .36, 'ball'), None, ('h', .62, 'sledge'), ('tongs', .56, 'bow'), ('h', .40, 'cross'), ('h', .33, 'ball'), ('tongs', .66, 'flat')]
    for k, s in enumerate(spec):
        x = 4.90 + k * 0.232 + (R.random() - 0.5) * 0.03
        for d in (-0.026, 0.026):
            pins.append(tube([(x + d, 2.03, 0.05), (x + d, 2.035, 0.115), (x + d, 2.055, 0.125)], 0.0055, 6))
        if s is None:
            continue
        an = (R.random() - 0.5) * 9
        if s[0] == 'h':
            a, b = hammer(s[1], s[2], 0.05 if s[2] != 'sledge' else 0.062, k)
            for m, L in ((a, hafts), (b, heads)):
                L.append(m.rot('z', an).move(x, 2.082 if s[2] != 'sledge' else 2.095, 0.088))
        else:
            tg.append(tongs(s[1], 0.05, s[2], k).rot('y', (R.random() - 0.5) * 20).rot('z', an * 0.6).move(x, 2.0, 0.098))
    pr.iron(S, W(add(pins)), 0.2, ink=0.7)
    pr.wood(S, W(add(hafts)), ('#7e6040', '#5e4830'), 0.5, 2, worn=0.6)
    pr.iron(S, W(add(heads)), 0.02, ('#4a4c54', '#4e3022'), 0.5)
    pr.iron(S, W(add(tg)), 0.08, ink=0.6)
    # her second apron on a peg, scorched and stiff, hanging in its own folds
    def ap(u, v):
        x = (u - 0.5) * np.interp(v, [0, .12, .2, 1], [.16, .24, .46, .56])
        f = 0.022 * np.cos(u * 17 + 0.6) * np.clip(v * 1.6 - 0.1, 0, 1) + 0.014 * np.sin(u * 7 + v * 3)
        return 4.36 + x + 0.012 * np.sin(v * 5), 1.86 - v * 1.02 + 0.02 * np.cos(u * 9) * v, 0.055 + f + 0.02 * v
    S.add(W(thick(grid(ap, 40, 30), 0.006)), 'leather', '#6b472b', '#41291a', shine=0.25)
    S.add(W(add([tube([(4.30, 1.86, 0.05), (4.345, 1.99, 0.06), (4.375, 1.99, 0.06), (4.42, 1.86, 0.05)], 0.006, 6, smooth=4)])), 'leather', '#4a3020')
    pr.wood(S, W(lathe([(0.016, 0), (0.014, 0.09), (0.022, 0.10), (0.018, 0.12)], 10).rot('x', 90).move(4.36, 1.985, 0.0)), pr.OAK)
    # ---- charcoal sacks and a wheel come in for its tyre, nearest us
    pr.sack(S, -2.98, 0, 4.42, 0.60, 0.25, 5, 20, ('#6a5c46', '#3c342a'), tied=False, open_fill=('ember', '#1a1618', '#34302e', (-0.6,)))
    # ---- the coal heap in the corner by the hearth, a shovel stuck in it
    rr, out = rng(77), []
    for k in range(230):
        a, d = rr.random() * 6.28, rr.random() ** 0.55
        x, z = -3.02 + np.cos(a) * d * 0.52, 7.12 + np.sin(a) * d * 0.52
        r = 0.035 + 0.045 * rr.random() ** 2
        m = ball(r, r * 0.75, r * 0.9, 7, r * 0.5, int(rr.integers(1e6)))
        m.crease = 0.93
        out.append(m.rot('y', rr.random() * 360).rot('x', rr.random() * 60).move(x, 0.36 * (1 - d ** 1.4) + r * 0.4, z))
    S.add(add(out), 'iron', '#1c1b1e', '#26221f', (0.0, 60), shine=0.7, gloss=12, ink=0.8)
    pr.wood(S, tube([(-2.80, 0.22, 6.98), (-2.62, 0.75, 6.72), (-2.47, 1.18, 6.52)], 0.017, 8), ('#7e6040', '#5e4830'), 0.2, worn=0.6)
    bl = grid(lambda u, v: ((u - .5) * 0.24 * np.interp(v, [0, .2, 1], [.5, 1, .92]), 0.02 * np.cos((u - .5) * 3) - 0.01, v * 0.26), 9, 8)
    pr.iron(S, thick(bl, 0.004).rot('x', 58).rot('y', 215).move(-2.79, 0.26, 7.0), 0.2)
    # ---- the tool board between corner and hood
    Wb = onwall('back', RX, RZ)
    B = [box(-3.45, -2.62, 1.38 + k * 0.205, 1.58 + k * 0.205, 0.012, 0.036, 0.005, (6, 2, 1), 0.003, k) for k in range(5)]
    pr.wood(S, Wb(add(B)), ('#4e3a27', '#3e342a'), 0.5)
    F, H = [], []
    for k, (t, L) in enumerate([('file', .30), ('punch', .20), ('file', .36), ('chisel', .24), ('punch', .16), ('rasp', .33)]):
        x = -3.36 + k * 0.128
        y = 2.30
        if t in ('file', 'rasp'):
            H.append(lathe([(0.009, 0), (0.016, 0.02), (0.017, 0.07), (0.011, 0.10)], 9).move(x, y - 0.02, 0.055))
            F.append(plate([(x - 0.012, y - L), (x + 0.012, y - L), (x + 0.016, y - 0.02), (x - 0.016, y - 0.02)], 0.007, 0.001).move(0, 0, 0.05))
        else:
            F.append(tube([(x, y + 0.05, 0.055), (x, y - L * 0.4, 0.055), (x, y - L, 0.055)], [0.013, 0.012, 0.005 if t == 'punch' else 0.013], 7))
        F.append(sweep([(x - 0.03, y - 0.035, 0.036), (x - 0.02, y - 0.035, 0.078), (x + 0.02, y - 0.035, 0.078), (x + 0.03, y - 0.035, 0.036)], [(-.008, -.0015), (.008, -.0015), (.008, .0015), (-.008, .0015)], up=(0, 1, 0)))
    pr.iron(S, Wb(add(F)), 0.02, ('#565860', '#4a3024'), 0.4)
    pr.wood(S, Wb(add(H)), ('#7e6040', '#5e4830'), 0.5, 2)
    sw = []
    for k in range(4):
        a, b = hammer(0.24, 'cross', 0.045, 60 + k)
        sw.append(b.move(-3.30 + k * 0.19, 1.475, 0.085))
        F = None
    sh = [box(-3.42, -2.64, 1.41, 1.435, 0.03, 0.15, 0.005, wear=0.002)]
    pr.wood(S, Wb(add(sh)), pr.OAK)
    pr.iron(S, Wb(add(sw)), 0.05)


def wheel(S, c, r):
    """a cart wheel leaning against the left wall: felloes pegged end to end, spokes let into the nave"""
    M = []
    n = 6
    for k in range(n):
        a = np.linspace(k / n + 0.003, (k + 1) / n - 0.003, 9) * 2 * np.pi
        P = np.stack([np.cos(a) * (r - 0.045), np.sin(a) * (r - 0.045), 0 * a], 1)
        m = sweep(P, [(-0.032, -0.042), (0.032, -0.042), (0.032, 0.045), (-0.032, 0.045)], up=None)
        m.V = np.concatenate([m.V])
        M.append(m)
    # up vector: the section's height must point outward
    M = []
    for k in range(n):
        a0, a1 = (k / n + 0.003) * 2 * np.pi, ((k + 1) / n - 0.003) * 2 * np.pi
        t = np.linspace(a0, a1, 9)
        poly = np.concatenate([np.stack([np.cos(t) * r, np.sin(t) * r], 1), np.stack([np.cos(t[::-1]) * (r - 0.09), np.sin(t[::-1]) * (r - 0.09)], 1)])
        m = plate(poly, 0.07, 0.006).move(0, 0, -0.035)
        roughen(m, 0.003, 7, k)
        ang = np.arctan2(m.V[:, 1], m.V[:, 0])
        m.T = np.stack([ang * r, np.hypot(m.V[:, 0], m.V[:, 1]), m.V[:, 2]], 1) + k * 3.3
        M.append(m)
    for k in range(10):
        if k == 7:
            continue             # one spoke gone: that is why it is here
        a = (k + 0.5) / 10 * 2 * np.pi
        M.append(beam((np.cos(a) * 0.06, np.sin(a) * 0.06, 0), (np.cos(a) * (r - 0.085), np.sin(a) * (r - 0.085), 0), 0.036, 0.044, 0.010, 0.003, k, up=(0, 0, 1)))
    hub = lathe([(0.05, -0.12), (0.062, -0.10), (0.085, -0.03), (0.088, 0.03), (0.07, 0.10), (0.055, 0.13), (0.028, 0.13), (0.028, 0.05)], 18).rot('x', 90)
    ir = add([lathe([(0.066, -0.095), (0.070, -0.09), (0.074, -0.07), (0.071, -0.066)], 20, cap=False).rot('x', 90), lathe([(0.068, 0.07), (0.077, 0.075), (0.072, 0.095), (0.064, 0.098)], 20, cap=False).rot('x', 90)])
    f = lambda m: m.rot('z', 33).rot('y', 90).rot('z', 14).move(*c)
    pr.wood(S, f(add(M + [hub])), ('#6e553a', '#544a3e'), 0.5, grey=0.15)
    pr.iron(S, f(ir), 0.3)


def grindstone(S, R):
    gx, gz, r, th, cy = -1.75, 4.75, 0.36, 0.13, 1.00
    # frame: two long rails on splayed legs, the axle in bearing blocks on top of them, the trough slung between
    P = []
    for s in (-1, 1):
        x = gx + s * 0.17
        P.append(beam((x, cy - 0.10, gz - 0.62), (x, cy - 0.10, gz + 0.60), 0.075, 0.10, 0.012, 0.005, 31 + s))
        for e in (-1, 1):
            P.append(beam((x + s * 0.12, 0, gz + e * 0.60), (x, cy - 0.12, gz + e * 0.44), 0.07, 0.07, 0.010, 0.005, 33 + s + e * 3))
        P.append(rbox(0.085, 0.09, 0.17, 0.012, (2, 2, 2), 0.003, 3).move(x, cy - 0.005, gz))
        P.append(beam((x + s * 0.09, 0.26, gz - 0.55), (x + s * 0.09, 0.26, gz + 0.55), 0.04, 0.06, 0.008, 0.004, 35 + s))
    for e in (-1, 1):
        P.append(beam((gx - 0.19, cy - 0.10, gz + e * 0.55), (gx + 0.19, cy - 0.10, gz + e * 0.55), 0.07, 0.07, 0.01, 0.004, 41 + e))
        P.append(beam((gx - 0.27, 0.26, gz + e * 0.545), (gx + 0.27, 0.26, gz + e * 0.545), 0.05, 0.05, 0.01, 0.004, 44 + e))
    pr.wood(S, add(P), pr.WOOD, 0.4)
    a = np.radians(np.linspace(200, 340, 12))
    q = [(np.cos(t) * 0.40, np.sin(t) * 0.40) for t in a]
    tr = grid(lambda u, v: (gx + (v - 0.5) * 0.22, cy + 0.0 + np.interp(u, np.linspace(0, 1, 12), [p[1] for p in q]), gz + np.interp(u, np.linspace(0, 1, 12), [p[0] for p in q])), 24, 5)
    pr.wood(S, thick(tr, -0.02), pr.OAK, 0.2)
    pr.wood(S, add([plate([(p[0], p[1]) for p in q] + [(-0.376, -0.137)], 0.018).rot('y', -90).move(gx + s * 0.11, cy, gz) for s in (-1, 1)]), pr.OAK, 0.2)
    S.add(box(gx - 0.105, gx + 0.105, cy - 0.215, cy - 0.21, gz - 0.33, gz + 0.33), 'water', '#10171c', '#3a3a38', shine=1.2, gloss=40, ink=0.5)
    # the stone, a little out of true, hollowed in the middle of its rim, a bite out of one edge
    w = lathe([(0.0001, -th / 2), (r * 0.94, -th / 2), (r * 0.99, -th / 2 + 0.008), (r, -th / 4), (r * 0.975, 0), (r, th / 4), (r * 0.99, th / 2 - 0.008), (r * 0.94, th / 2), (0.0001, th / 2)], 60, wear=0.003, seed=3, cap=False)
    k = np.exp(-(((w.V[:, 0] - 0.27) / 0.05) ** 2 + ((w.V[:, 2] - 0.23) / 0.05) ** 2)) * (w.V[:, 1] > 0)
    w.V[:, 0] -= k * 0.05
    w.V[:, 2] -= k * 0.05
    w.V[:, 1] -= k * 0.03
    w.T = w.V.copy()
    S.add(w.rot('z', 90).move(gx, cy + 0.03, gz), 'stone', '#8a7c64', '#6e6250', (0, 0.8, 0))
    ax = [tube([(gx - 0.27, cy + 0.03, gz), (gx + 0.32, cy + 0.03, gz)], 0.017, 9), rbox(0.02, 0.10, 0.10, 0.006).rot('x', 20).move(gx + th / 2 + 0.012, cy + 0.03, gz), rbox(0.02, 0.10, 0.10, 0.006).rot('x', 20).move(gx - th / 2 - 0.012, cy + 0.03, gz)]
    ax.append(tube([(gx + 0.31, cy + 0.03, gz), (gx + 0.325, cy - 0.05, gz - 0.09), (gx + 0.33, cy - 0.13, gz - 0.19)], 0.013, 8))
    ax.append(tube([(gx + 0.32, cy - 0.13, gz - 0.19), (gx + 0.45, cy - 0.13, gz - 0.19)], 0.009, 7))
    pr.iron(S, add(ax), 0.15)
    pr.wood(S, lathe([(0.013, 0), (0.019, 0.02), (0.021, 0.06), (0.016, 0.10), (0.018, 0.11)], 11).rot('z', -90).move(gx + 0.335, cy - 0.13, gz - 0.19), ('#8e6e46', '#6a5236'), 0.1, worn=1)
    # a bill blade laid across the frame, half ground: bright where the stone has had it
    bl = plate([(0, 0), (0.09, 0.01), (0.14, 0.05), (0.32, 0.055), (0.40, 0.085), (0.34, 0.012), (0.30, -0.035), (0.10, -0.04), (0, -0.03), (-0.14, -0.025), (-0.14, -0.005)], 0.008, 0.002)
    S.add(bl.rot('x', 90).rot('y', 62).move(gx - 0.02, cy - 0.035, gz - 0.53), 'iron', '#8c929e', '#46372e', (0.12, 40, 0.5), shine=1.0, gloss=20)


def anvil(S, R):
    ax, az = -0.15, 4.25
    # the stump: an elm bole on its roots' end, bark gone where knees and hammers rub, two iron bands shrunk on
    H = 0.56
    m = lathe([(0.335, 0), (0.33, 0.02), (0.300, 0.10), (0.285, 0.25), (0.280, 0.42), (0.286, 0.54), (0.276, H), (0.20, H + 0.002), (0.10, H), (0.0001, H)], 60, cap=False)
    a = np.arctan2(m.V[:, 2], m.V[:, 0])
    k = 1 + 0.030 * np.sin(a * 3 + 1) + 0.020 * np.sin(a * 5 + 2) + 0.055 * np.clip(np.sin(a * 5 + 0.6), 0, 1) ** 2 * np.clip(1 - m.V[:, 1] / 0.16, 0, 1)
    m.V[:, 0] *= k
    m.V[:, 2] *= k
    side = m.V[:, 1] < H - 0.001
    m.T = np.where(side[:, None], np.stack([m.V[:, 1], a * 0.28, 0 * a], 1), np.stack([m.V[:, 1] * 0 + 0.3, np.hypot(m.V[:, 0], m.V[:, 2]) * 1.6, 0 * a], 1))
    pr.wood(S, m.move(ax, 0, az), ('#65503a', '#4a3c2e'), 0.1, 0.8)
    bd = []
    for y in (0.13, 0.45):
        q = np.linspace(0, 2 * np.pi, 49)[:-1]
        kk = 1 + 0.030 * np.sin(q * 3 + 1) + 0.020 * np.sin(q * 5 + 2) + (0.055 * np.clip(np.sin(q * 5 + 0.6), 0, 1) ** 2 * 0.18 if y < 0.2 else 0)
        rr = np.interp(y, [0, .02, .10, .25, .42, .54], [.335, .33, .30, .285, .28, .286]) * kk + 0.004
        bd.append(sweep(np.stack([np.cos(q) * rr, 0 * q + y, np.sin(q) * rr], 1), [(-0.024, -0.003), (0.024, -0.003), (0.024, 0.004), (-0.024, 0.004)], closed=True, up=None))
        # the section must stand upright: build it as a lathe-like strip instead
        bd[-1] = grid(lambda u, v, y=y, rr=rr, q=q: (np.cos(u * 6.2832) * np.interp(u, np.linspace(0, 1, 49), np.append(rr, rr[0])) * (1 + 0.012 * np.sin(v * np.pi)), y - 0.024 + v * 0.048, np.sin(u * 6.2832) * np.interp(u, np.linspace(0, 1, 49), np.append(rr, rr[0])) * (1 + 0.012 * np.sin(v * np.pi))), 60, 6)
        bd.append(rbox(0.07, 0.052, 0.012, 0.004).move(0, y, -rr[36] - 0.006))
        bd += [ball(0.009, n=8).move(d, y, -rr[36] - 0.014) for d in (-0.022, 0.022)]
    pr.iron(S, add(bd).move(ax, 0, az), 0.25)
    # ---- the anvil itself, one forging: spread feet, a waist, the body, the face plate, the bick to our left, the heel right
    y0 = H
    def sect(w, d, n=3.2, k=28):
        t = np.linspace(0, 2 * np.pi, k + 1)[:-1]
        c, s = np.cos(t), np.sin(t)
        return np.stack([np.sign(c) * np.abs(c) ** (2 / n) * w, np.sign(s) * np.abs(s) ** (2 / n) * d], 1)
    ys = [0, 0.012, 0.045, 0.075, 0.12, 0.165, 0.20, 0.235, 0.262, 0.268]
    ws = [.150, .152, .140, .105, .085, .092, .120, .158, .168, .166]
    ds = [.110, .112, .100, .078, .066, .066, .070, .074, .076, .074]
    V, F = [], []
    kN = 28
    for y, w, d in zip(ys, ws, ds):
        s = sect(w, d, 3.6)
        V.append(np.stack([s[:, 0], 0 * s[:, 0] + y, s[:, 1]], 1))
    V = np.concatenate(V + [[[0, ys[-1], 0]]])
    for k in range(len(ys) - 1):
        i = np.arange(kN) + k * kN
        j = (np.arange(kN) + 1) % kN + k * kN
        F += [np.stack([i, j, j + kN], 1), np.stack([i, j + kN, i + kN], 1)]
    i = np.arange(kN) + (len(ys) - 1) * kN
    F.append(np.stack([i, np.roll(i, -1), np.full(kN, len(V) - 1)], 1))
    body = Mesh(V, np.concatenate(F), crease=0.5)
    roughen(body, 0.0025, 14, 4)
    t = np.linspace(0, 1, 13)
    bick = sweep(np.stack([-0.150 - 0.235 * t, 0.232 + 0.026 * t ** 1.5, 0 * t], 1), sect(1, 1, 2.2, 18), np.stack([0.060 * (1 - t) ** 0.72 + 0.004, 0.044 * (1 - t) ** 0.8 + 0.004], 1), up=(0, 1, 0))
    heel = box(0.150, 0.265, 0.205, 0.262, -0.060, 0.060, 0.010, (3, 2, 3), 0.002, 8)
    heel.V[:, 1] = np.where(heel.V[:, 1] < 0.23, heel.V[:, 1] + (heel.V[:, 0] - 0.150) * 0.22, heel.V[:, 1])
    m = add([body, bick, heel]).one()
    f = lambda q: q.rot('y', -9).move(ax, y0, az)
    pr.iron(S, f(m), 0.06, ('#4a4c55', '#55382a'), 0.25, 20, shine=0.22)
    face = box(-0.165, 0.268, 0.262, 0.286, -0.070, 0.070, 0.006, (12, 1, 4), 0.0014, 9)
    face.V[:, 1] -= 0.006 * np.exp(-((face.V[:, 0] - 0.02) / 0.09) ** 2) * (face.V[:, 1] > 0.275)
    S.add(f(face), 'iron', '#8b8f9a', '#5a4a40', (0.0, 34, 0.45), shine=0.7, gloss=16)
    S.add(f(rbox(0.024, 0.004, 0.024, 0.001).move(0.215, 0.286, 0.0)), 'plain', '#060506')
    # spikes and a cramp that hold it to the wood
    pr.iron(S, f(add([tube([(s * 0.165, 0.055, d), (s * 0.170, 0.02, d), (s * 0.172, -0.03, d)], 0.009, 6) for s in (-1, 1) for d in (-0.07, 0.07)] + [tube([(s * 0.165, 0.055, d), (s * 0.12, 0.05, d)], 0.009, 6) for s in (-1, 1) for d in (-0.07, 0.07)])), 0.2)
    # a bar fresh out of the fire laid over the face, scale flaked round it; the hammer resting beside
    bar = [(-0.02, 0.297, 0.02), (0.10, 0.2965, 0.026), (0.25, 0.296, 0.036), (0.48, 0.288, 0.05)]
    P = smooth_path(bar, 6)
    n = len(P)
    pr.iron(S, f(sweep(P[n // 2 - 2:], [(-.010, -.008), (.010, -.008), (.010, .008), (-.010, .008)], up=(0, 1, 0))), 0.1)
    S.add(f(sweep(P[:n // 2 - 1], [(-.0105, -.0085), (.0105, -.0085), (.0105, .0085), (-.0105, .0085)], up=(0, 1, 0))), 'emit', '#ff8c30', p=(2.6,), shadow=False, ink=0.8)
    S.add(f(tube([(-0.045, 0.297, 0.018), (-0.02, 0.297, 0.02), (0.02, 0.2968, 0.022)], [0.008, 0.0112, 0.0114], 6)), 'emit', '#ffe0a0', p=(3.0,), shadow=False, ink=0.5)
    q = A((ax, y0, az))
    S.glows.append(((ax + 0.02, y0 + 0.31, az + 0.01), 0.42, '#ff8a3a', 0.34))
    S.lamp((ax + 0.03, y0 + 0.36, az - 0.03), '#ff7a2c', 0.16, 0.04, 4)
    a, b = hammer(0.36, 'cross', 0.052, 9)
    g = lambda m: m.rot('z', 90).rot('y', 158).move(0.02, 0.313, -0.035)
    pr.wood(S, f(g(a)), ('#8a6a44', '#66502f'), 0.2, 2, worn=0.8)
    pr.iron(S, f(g(b)), 0.0, ('#565a64', '#4e3022'), 0.6)
    # tools in the leather loop nailed round the stump
    q = np.radians(np.linspace(232, 312, 11))
    lo = grid(lambda u, v: (np.cos(np.interp(u, np.linspace(0, 1, 11), q)) * (0.292 + 0.016 * np.abs(np.sin(u * np.pi * 3))), 0.325 + v * 0.045, np.sin(np.interp(u, np.linspace(0, 1, 11), q)) * (0.292 + 0.016 * np.abs(np.sin(u * np.pi * 3)))), 34, 3)
    S.add(thick(lo, 0.004).move(ax, 0, az), 'leather', '#6a452a', '#46301f')
    for an, kd, L in ((246, 'punch', .22), (272, 'h', .30), (297, 'chisel', .25)):
        c = A((np.cos(np.radians(an)) * 0.312, 0, np.sin(np.radians(an)) * 0.312))
        if kd == 'h':
            a, b = hammer(L, 'ball', 0.046, 3)
            for m, w in ((a, 1), (b, 0)):
                m.rot('y', 20).move(ax + c[0], 0.50, az + c[2])
                pr.wood(S, m, ('#7e6040', '#5e4830'), 0.2, 2) if w else pr.iron(S, m, 0.02)
        else:
            pr.iron(S, tube([(ax + c[0], 0.43, az + c[2]), (ax + c[0], 0.43 - L * 0.7, az + c[2]), (ax + c[0], 0.43 - L, az + c[2])], [0.013, 0.011, 0.004 if kd == 'punch' else 0.012], 7), 0.05, ('#4e5058', '#4a3024'), 0.4)
    # scale and clinkers round the foot
    rr, sc = rng(5), []
    for k in range(90):
        a_, d = rr.random() * 6.28, 0.36 + abs(rr.normal()) * 0.45
        s = 0.006 + 0.010 * rr.random()
        sc.append(rbox(s * 2, 0.003, s * 1.3, 0.001).rot('y', rr.random() * 180).move(ax + np.cos(a_) * d, 0.012, az + np.sin(a_) * d))
    pr.iron(S, add(sc), 0.1, ink=0.6)


def arms(S, R):
    """what she has in hand for the brothers: a stand with a mail shirt, a rack with gaps in it, shields on pegs"""
    W = onwall('right', RX, RZ)
    # ---- the rack: an oak sill with sockets, a notched rail on brackets; blades lean in it each its own way
    P = [box(RX - 0.44, RX - 0.05, 0.02, 0.14, 5.30, 7.35, 0.014, (2, 1, 14), 0.006, 51, long='z'), box(RX - 0.30, RX - 0.20, 1.06, 1.13, 5.30, 7.35, 0.010, (1, 1, 14), 0.004, 52, long='z')]
    for z in (5.38, 7.27):
        P += [box(RX - 0.31, RX - 0.02, 1.04, 1.10, z - 0.03, z + 0.03, 0.008), box(RX - 0.36, RX - 0.26, 0.12, 1.08, z - 0.045, z + 0.045, 0.010, (1, 8, 1), 0.004, 53, long='y')]
    pr.wood(S, add(P), pr.OAK, 0.3)
    bl, hl, gr = [], [], []
    for z, L, w, g, ti, tw, pm in ((5.58, .86, .052, .21, 3, 24, 'wheel'), (5.80, .98, .046, .24, -2, 70, 'ball'), (6.30, .80, .058, .18, 5, 40, 'wheel'), (6.52, .90, .050, .22, 1, 12, 'wheel')):
        for m, l in zip(sword(L, w, g, 0.12 if L < .95 else 0.19, pm), (bl, hl, gr)):
            l.append(m.rot('y', tw).rot('x', ti).rot('z', -4).move(RX - 0.335, L + 0.13, z))
    S.add(add(bl), 'iron', '#a2a8b4', '#5a4a40', (-0.06, 60, 0.15), shine=1.5, gloss=24)
    pr.iron(S, add(hl), 0.02, ('#5c5e68', '#4e3828'), 0.4)
    S.add(add(gr), 'leather', '#4a2e1c', '#2e1c12')
    # one still in its scabbard, belt wound round it
    sc = sweep([(0, 0.0, 0), (0, -0.45, 0), (0, -0.84, 0)], pr.A(circle(12)) * (1.0, 0.42), np.array([[.030, .030], [.027, .027], [.015, .015]]))
    S.add(sc.rot('y', 35).rot('x', -5).move(RX - 0.335, 1.03, 6.05), 'leather', '#5a2c22', '#38201a')
    b, h, g = sword(0.86, 0.05, 0.2)
    pr.iron(S, h.rot('y', 35).rot('x', -5).move(RX - 0.335, 1.03, 6.05), 0.0, ('#7a6a48', '#4e3828'), 0.4)
    S.add(g.rot('y', 35).rot('x', -5).move(RX - 0.335, 1.03, 6.05), 'leather', '#3a2a20')
    S.add(add([tube([(RX - 0.335 + np.cos(t) * 0.034, 0.90 - t * 0.012, 6.05 + np.sin(t) * 0.028) for t in np.linspace(0, 12.6, 26)], 0.006, 5), tube([(RX - 0.37, 0.76, 6.04), (RX - 0.40, 0.60, 6.02), (RX - 0.39, 0.42, 6.05)], 0.007, 5, smooth=3)]), 'leather', '#6a452a')
    # staves in the corner: two spears, a bill, an unshod haft
    for x, z, h, kd in ((RX - 0.16, 7.55, 2.35, 'spear'), (RX - 0.34, 7.62, 2.12, 'bill'), (RX - 0.50, 7.58, 1.85, 'haft')):
        a, b = A((x - 0.10, 0.0, z - 0.24)), A((x, h, z + 0.05))
        d = (b - a) / np.linalg.norm(b - a)
        pr.wood(S, tube([a, (a + b) / 2 + A((0.006, 0, 0)), b], 0.0165, 8, smooth=4), ('#7e6242', '#5e4c36'), 0.3, 2)
        if kd == 'spear':
            q = add([lathe([(0.018, 0), (0.019, 0.02), (0.013, 0.12)], 10), plate([(0, 0.40), (-0.030, 0.20), (-0.012, 0.11), (0.012, 0.11), (0.030, 0.20)], 0.010, 0.004).move(0, 0, -0.005)])
        elif kd == 'bill':
            q = add([lathe([(0.018, 0), (0.019, 0.02), (0.016, 0.12)], 10), plate([(-0.014, 0.08), (0.014, 0.08), (0.05, 0.14), (0.055, 0.30), (0.10, 0.37), (0.03, 0.37), (0.012, 0.36), (0.004, 0.52), (-0.008, 0.36), (-0.018, 0.27), (-0.085, 0.24), (-0.02, 0.21)], 0.009, 0.003).move(0, 0, -0.004)])
        else:
            continue
        S.add(q.rot('y', 65).move(*(b - d * 0.05)), 'iron', '#8f95a1', '#56443a', (0.05, 50, 0.3), shine=1.2, gloss=20)
    # ---- shields: a round one battered and repainted, a new kite, a heater with its paint half on
    for z, y, r, kd, c1, c2, dv, wr, tl in ((5.62, 2.36, .36, 'round', '#5c2a22', '#b8a67e', 1, .30, 6), (6.55, 2.42, .30, 'kite', '#2c3d52', '#a8843e', 2, .10, -4), (7.30, 2.50, .27, 'heater', '#7a6a4a', '#5c2a22', 0, .22, 5)):
        pr.shield(S, kd, c1, c2, dv, r, (RX - 0.055, y, z), (-1, 0.10, -0.06), seed=int(z * 10), wear=wr, boss=kd != 'heater', ry=tl, rim='iron' if kd == 'round' else 'hide')
    # ---- the armour stand
    ax, az = 2.72, 5.82
    P = [beam((ax, 0, az), (ax, 1.66, az), 0.06, 0.06, 0.01, 0.003, 61), beam((ax - 0.30, 0.035, az), (ax + 0.30, 0.035, az), 0.09, 0.07, 0.012, 0.004, 62), beam((ax, 0.036, az - 0.30), (ax, 0.036, az + 0.30), 0.09, 0.072, 0.012, 0.004, 63), beam((ax - 0.30, 1.45, az), (ax + 0.30, 1.45, az), 0.055, 0.055, 0.012, 0.003, 64)]
    pr.wood(S, add(P), pr.WOOD, 0.3)
    pr.wood(S, ball(0.085, 0.10, 0.09, 16).move(ax, 1.70, az), pr.WOOD, 0.1)
    # the shirt: hangs from the arms of the stand, heavy, its folds straight down, the hem dagged
    def shirt(u, v):
        t = u * 2 * np.pi
        y = np.interp(v, [0, .06, .14, .5, 1], [1.545, 1.515, 1.43, 1.05, 0.64])
        w = np.interp(v, [0, .06, .14, .22, .5, .8, 1], [.085, .19, .315, .30, .255, .275, .30])
        d = np.interp(v, [0, .06, .14, .3, .5, .8, 1], [.075, .085, .105, .13, .125, .15, .165])
        f = 1 + 0.075 * np.sin(t * 9 + 0.8) * np.clip((v - 0.35) * 1.6, 0, 1) + 0.03 * np.sin(t * 5 + 2)
        c, s = np.cos(t), np.sin(t)
        q = 1 / (np.abs(c) ** 2.6 + np.abs(s) ** 2.6) ** (1 / 2.6)
        hem = 0.022 * np.abs(np.sin(t * 8)) * (v > 0.97)
        return ax + c * q * w * f, y + hem - 0.02 * np.sin(t * 3) * v, az + s * q * d * f
    m = grid(shirt, 120, 46, T=lambda u, v: (v * 0.98, u * 1.72, 0 * u))
    S.add(m, 'mail', '#6e737e', '#5c4636', (0.0145,), shine=0.8, gloss=10)
    for s in (-1, 1):
        def slv(u, v, s=s):
            t = u * 2 * np.pi
            L = v * 0.42 - 0.12
            r = np.interp(v, [0, .12, .3, 1], [.03, .085, .108, .118]) * (1 + 0.08 * np.sin(t * 4 + 1) * v)
            cx, cy = ax + s * (0.27 + L * 0.42), 1.415 - L * 0.95 + 0.02
            return cx + np.cos(t) * r * 0.88 * 0.9, cy + np.cos(t) * r * 0.42 * -s * -1 * 0 + np.cos(t) * r * 0.40 * s, az + np.sin(t) * r
        S.add(grid(slv, 40, 14, T=lambda u, v: (v * 0.3, u * 0.7, 0 * u)), 'mail', '#6e737e', '#5c4636', (0.0145,), shine=0.8, gloss=10)
    # a belt with a purse, a kettle hat on the head block
    q = np.linspace(0, 2 * np.pi, 41)[:-1]
    be = grid(lambda u, v: (ax + np.cos(u * 6.2832) / (np.abs(np.cos(u * 6.2832)) ** 2.6 + np.abs(np.sin(u * 6.2832)) ** 2.6) ** (1 / 2.6) * 0.268, 1.02 + (v - .5) * 0.045 - 0.015 * np.sin(u * 6.2832), az + np.sin(u * 6.2832) / (np.abs(np.cos(u * 6.2832)) ** 2.6 + np.abs(np.sin(u * 6.2832)) ** 2.6) ** (1 / 2.6) * 0.138), 60, 4)
    S.add(thick(be, -0.006), 'leather', '#5a3822', '#38241a')
    S.add(sweep([(ax + 0.03 + dx, 1.035 + dy, az - 0.150) for dx, dy in ((-0.028, -0.03), (0.028, -0.03), (0.028, 0.03), (-0.028, 0.03))], circle(6), 0.0045, closed=True), 'brass', '#94743c', '#4a3824', (0.1,))
    S.add(tube([(ax + 0.02, 1.03, az - 0.148), (ax + 0.0, 0.94, az - 0.165), (ax - 0.01, 0.82, az - 0.172)], [0.009, 0.010, 0.008], 6, smooth=3), 'leather', '#5a3822', '#38241a')
    hat = lathe([(0.165, 0.0), (0.172, 0.006), (0.150, 0.030), (0.112, 0.056), (0.106, 0.070), (0.103, 0.120), (0.080, 0.170), (0.040, 0.196), (0.012, 0.202), (0.0001, 0.202)], 36, wear=0.002, seed=3)
    S.add(hat.rot('x', -7).move(ax, 1.735, az), 'iron', '#737883', '#54402f', (0.08, 24, 0.3), shine=1.2, gloss=14)
    pr.iron(S, add([ball(0.006, n=7).move(np.cos(t) * 0.110, 0.066, np.sin(t) * 0.110) for t in q[::3]] + [sweep([(0, 0.075, -0.107), (0, 0.13, -0.101), (0, 0.178, -0.074), (0, 0.205, 0), (0, 0.178, 0.074)], [(-.011, -.002), (.011, -.002), (.011, .003), (-.011, .003)])]).rot('x', -7).move(ax, 1.735, az), 0.05, ('#5a5e68', '#4e3828'), 0.3)


def bench(S, R):
    """under the smith's rail: the rune bench, its stones cut and some of them awake"""
    pr.table(S, 1.42, 3.28, RZ - 0.80, RZ - 0.08, 0.90, 0.075, 4, 3, pr.WOOD, 0.095, 0.10)
    # chippings, a mallet, chisels in a rolled leather, a half-cut slab propped on a wedge
    st, gl = [], []
    glyph = [[[(-.5, -.8), (-.5, .8), (.5, .1), (-.5, -.1)]], [[(0, -.9), (0, .9)], [(-.6, .2), (0, .9), (.6, .2)]], [[(-.6, -.8), (.6, .8)], [(-.6, .8), (.6, -.8)]], [[(-.5, -.8), (-.5, .8)], [(.5, -.8), (.5, .8)], [(-.5, .5), (.5, -.2)]], [[(-.6, .8), (0, 0), (.6, .8)], [(0, 0), (0, -.9)]]]
    rr = rng(66)
    lit = (1, 0, 1, 1, 0)
    for k, (x, z, s) in enumerate(((1.62, RZ - 0.55, .085), (1.86, RZ - 0.42, .07), (2.10, RZ - 0.58, .078), (2.36, RZ - 0.40, .105), (2.58, RZ - 0.57, .062))):
        m = ball(s, s * 0.95, s * 0.42, 22, s * 0.10, k + 5)
        tilt = 28 + 14 * rr.random()
        T = lambda q, t=tilt, x=x, z=z, s=s, a=rr.random() * 16 - 8: q.rot('x', t).rot('y', a).move(x, 0.90 + s * 0.78, z)
        S.add(T(m), 'stone', '#6c6e72', '#585654', (0, 0.8, 0.5))
        for ln in glyph[k]:
            P = smooth_path([(a * s * 0.62, b * s * 0.62, -s * 0.42 * np.sqrt(max(0.05, 1 - 0.38 * (a * a + b * b))) - 0.0) for a, b in ln], 5)
            g = T(tube(P, 0.0042 if s > .07 else .0034, 6))
            if lit[k]:
                S.add(g, 'emit', '#66d8c4', p=(1.15,), shadow=False, ink=0.5)
            else:
                S.add(g, 'plain', '#141416', ink=0.4)
        if lit[k]:
            S.glows.append(((x, 0.90 + s * 0.8, z - 0.05), 0.30, '#4ac0b0', 0.16))
    S.lamp((2.1, 1.12, RZ - 0.66), '#5ac8b8', 0.20, 0.10, 4)
    S.add(add([rbox(0.02 + 0.02 * rr.random(), 0.008, 0.012, 0.003).rot('y', rr.random() * 180).move(1.5 + rr.random() * 1.4, 0.905, RZ - 0.75 + rr.random() * 0.4) for _ in range(46)]), 'stone', '#7e8084', '#66645f', (0, 0, 0.5), ink=0.6)
    pr.wood(S, add([lathe([(0.042, 0), (0.055, 0.01), (0.058, 0.10), (0.050, 0.125), (0.02, 0.13)], 14), tube([(0, 0.12, 0), (0, 0.27, 0)], [0.014, 0.016], 9)]).rot('z', 82).rot('y', 28).move(2.98, 0.955, RZ - 0.60), ('#8a6c48', '#665238'), 0.2)
    for k in range(4):
        x = 2.98 + k * 0.055
        pr.iron(S, tube([(x, 0.912, RZ - 0.42), (x + 0.012, 0.912, RZ - 0.24)], [0.009, 0.006], 6).rot('y', 0), 0.0, ('#7a7e88', '#54463c'), 0.4)
        pr.wood(S, lathe([(0.008, 0), (0.014, 0.015), (0.015, 0.06), (0.010, 0.085)], 8).rot('x', -90).move(x, 0.914, RZ - 0.42), ('#8a6c48', '#665238'), 0.5)
    pr.candle(S, 2.80, 0.90, RZ - 0.30, 0.11, 0.013, seed=8, k=0.35, dish='iron')
    # a sword blank with the scale still on it, across the near edge
    pr.iron(S, plate([(0, -0.02), (0.60, -0.016), (0.72, 0.0), (0.60, 0.016), (0, 0.02), (-0.12, 0.007), (-0.12, -0.007)], 0.006, 0.0015).rot('x', 90).rot('y', 4).move(2.55, 0.909, RZ - 0.73), 0.1, ('#4a4c54', '#5a3a2a'), 0.3)
    # under the bench: a box of offcuts and a coil of chain
    B = [box(1.75, 2.35, 0.02, 0.27, RZ - 0.60, RZ - 0.575, 0.005, wear=0.003, seed=1), box(1.75, 2.35, 0.02, 0.27, RZ - 0.22, RZ - 0.195, 0.005, wear=0.003, seed=2), box(1.75, 1.775, 0.02, 0.27, RZ - 0.60, RZ - 0.20, 0.005, wear=0.003, seed=3), box(2.325, 2.35, 0.02, 0.27, RZ - 0.60, RZ - 0.20, 0.005, wear=0.003, seed=4), box(1.75, 2.35, 0.0, 0.03, RZ - 0.60, RZ - 0.20)]
    pr.wood(S, add(B), pr.WOOD, 0.5)
    pr.iron(S, add([tube([(1.8 + rr.random() * 0.5, 0.15 + rr.random() * 0.1, RZ - 0.5 + rr.random() * 0.2), (1.8 + rr.random() * 0.5, 0.28 + rr.random() * 0.14, RZ - 0.55 + rr.random() * 0.3)], 0.008 + 0.008 * rr.random(), 6) for _ in range(14)]), 0.25)
    # ---- the smith's rail over it: finished work hung for whoever ordered it
    W = onwall('back', RX, RZ)
    pr.wood(S, W(beam((1.36, 2.36, 0.03), (3.36, 2.36, 0.03), 0.045, 0.11, 0.010, 0.004, 81)), pr.OAK)
    peg = lambda x: lathe([(0.011, 0), (0.010, 0.075), (0.015, 0.085), (0.012, 0.10)], 9).rot('x', 90).move(x, 2.355, 0.04)
    G, I, B2 = [], [], []
    for x, n in ((1.50, 3), (1.74, 2)):          # shoes hung three to a peg
        G.append(peg(x))
        for j in range(n):
            a, b = horseshoe(0.060)
            for m in (a, b):
                I.append(m.rot('z', 180 + (R.random() - 0.5) * 22 + j * 7).move(x + (j - 1) * 0.006, 2.355 - 0.062, 0.052 + j * 0.016))
    G.append(peg(2.02))                            # a strap hinge
    I += [plate([(-0.028, 0.0), (0.028, 0.0), (0.020, -0.30), (0.036, -0.345), (0.0, -0.40), (-0.036, -0.345), (-0.020, -0.30)], 0.006, 0.0015, holes=[circle(8, 0.006) + (0, -0.08), circle(8, 0.006) + (0, -0.19), circle(8, 0.006) + (0, -0.34)]).move(2.02, 2.335, 0.055), sweep([(2.02 + np.cos(t) * 0.02, 2.350 + np.sin(t) * 0.02, 0.06) for t in np.linspace(0, 6.28, 13)[:-1]], circle(6), 0.006, closed=True)]
    G += [peg(2.27), peg(2.33)]                    # a sickle over two pegs
    a = np.linspace(np.radians(205), np.radians(-20), 22)
    I2 = sweep(np.stack([2.30 + np.cos(a) * 0.125, 2.27 + np.sin(a) * 0.115, 0 * a + 0.07], 1), [(-0.0016, -1), (0.0016, -1), (0.0006, 1), (-0.0006, 1)], np.stack([np.ones(22), np.interp(np.linspace(0, 1, 22), [0, .3, .8, 1], [.010, .017, .011, .001])], 1), up=(0, 0, 1))
    I2 = sweep(np.stack([2.30 + np.cos(a) * 0.125, 2.27 + np.sin(a) * 0.115, 0 * a + 0.07], 1), [(-1, -0.0016), (1, -0.0008), (1, 0.0008), (-1, 0.0016)], np.stack([np.interp(np.linspace(0, 1, 22), [0, .3, .8, 1], [.010, .017, .011, .001]), np.ones(22)], 1), up=(0, 0, 1))
    S.add(W(I2), 'iron', '#9298a4', '#56443a', (0.0, 60, 0.3), shine=1.2, gloss=20)
    B2.append(lathe([(0.012, 0), (0.017, 0.02), (0.015, 0.09), (0.018, 0.12)], 9).rot('z', 205).move(2.187, 2.225, 0.07))
    G.append(peg(2.62))                            # keys on a ring
    I.append(tube([(2.62 + np.cos(t) * 0.048, 2.30 + np.sin(t) * 0.048, 0.062) for t in np.linspace(0, 6.28, 19)[:-1]], 0.004, 6, closed=True))
    for j, an in enumerate((-24, -8, 9, 26)):
        L = 0.10 + 0.03 * (j % 2)
        k = add([tube([(np.cos(t) * 0.014, np.sin(t) * 0.014 - 0.012, 0) for t in np.linspace(0, 6.28, 11)[:-1]], 0.003, 5, closed=True), tube([(0, -0.026, 0), (0, -0.026 - L, 0)], 0.0042, 6), box(0.003, 0.026, -0.026 - L, -L, -0.002, 0.002, 0.0005), box(0.003, 0.019, -L + 0.008, -L + 0.018, -0.002, 0.002, 0.0005)])
        I.append(k.rot('z', an).move(2.62 + np.sin(np.radians(an)) * 0.048, 2.30 - np.cos(np.radians(an)) * 0.048 + 0.012, 0.060 + j * 0.006))
    G.append(peg(2.90))                            # a trivet
    I += [tube([(2.90 + np.cos(t) * 0.09, 2.25 + np.sin(t) * 0.09, 0.055) for t in np.linspace(0, 6.28, 22)[:-1]], 0.008, 6, closed=True)] + [tube([(2.90 + np.cos(t) * 0.09, 2.25 + np.sin(t) * 0.09, 0.055), (2.90 + np.cos(t) * 0.10, 2.25 + np.sin(t) * 0.10, 0.15)], 0.007, 6) for t in np.radians((90, 210, 330))]
    G.append(peg(3.18))                            # a coulter
    I.append(plate([(-0.022, 0.03), (0.022, 0.03), (0.022, -0.26), (0.030, -0.42), (-0.045, -0.52), (-0.028, -0.26)], 0.012, 0.003, holes=[circle(8, 0.010)]).move(3.18, 2.355, 0.05))
    pr.wood(S, W(add(G)), pr.WOOD, 0.4)
    pr.wood(S, W(add(B2)), ('#8a6c48', '#665238'), 0.4, 2)
    pr.iron(S, W(add(I)), 0.06, ('#565861', '#4e3022'), 0.35)


def floorthings(S, R):
    # the slack bucket by the anvil, a scoop's rope handle; a birch broom fallen against the grindstone; shoes still to fit
    pr.bucket(S, -0.92, 0.0, 4.02, 0.17, 0.30, 6)
    pr.cat(S, 0.22, 0, RZ - 1.52, 30, 1.0, ('#3a322c', '#1c1715'))
    pr.barrel(S, 1.02, 0, RZ - 0.42, 0.0001, 0.001, 1) if False else None
    a, b, ri = pr.tub(-2.42, 0, 5.98, 0.20, 0.52, 0.9, 12, 9)        # bar stock standing in a cut-down cask
    pr.wood(S, a, pr.WOOD, 0.5)
    pr.iron(S, b, 0.2)
    rr = rng(8)
    bars = []
    for k in range(9):
        t = rr.random() * 6.28
        q = A((-2.42 + np.cos(t) * 0.12, 0.05, 5.98 + np.sin(t) * 0.12))
        e = q + A((np.cos(t) * 0.10 + 0.03, 0.85 + 0.35 * rr.random(), np.sin(t) * 0.08))
        bars.append(beam(q, e, 0.012 + 0.008 * rr.random(), 0.012 + 0.012 * rr.random(), 0.002, 0.001, k))
    pr.iron(S, add(bars), 0.12)
    # the poker and rake leaning on the hearth's kerb
    pr.iron(S, add([tube([(-0.36, 0.0, 6.12), (-0.50, 0.55, 6.32), (-0.60, 0.95, 6.44)], 0.010, 7), tube([(-0.60, 0.95, 6.44), (-0.63, 1.0, 6.46), (-0.61, 1.05, 6.455), (-0.585, 1.0, 6.44)], 0.007, 6, smooth=3)]), 0.12)
    pr.iron(S, add([tube([(-2.02, 0.0, 6.10), (-2.0, 0.6, 6.30), (-1.99, 0.98, 6.43)], 0.010, 7), rbox(0.16, 0.05, 0.012, 0.003).move(-1.99, 0.99, 6.42)]), 0.12)
    sh = []
    for x, z, a in ((0.95, 3.05, 20), (-1.30, 3.62, -40), (1.72, 5.10, 70), (0.42, 3.48, 130)):
        for m in horseshoe(0.062):
            sh.append(m.rot('x', 90).rot('y', a).move(x, 0.020, z))
    pr.iron(S, add(sh), 0.3)
    P = []
    for k in range(26):
        x, z, a, L = -1.6 + rr.random() * 3.4, 2.4 + rr.random() * 3.6, rr.random() * 3.14, 0.04 + 0.09 * rr.random()
        P.append(tube([(x, 0.016, z), (x + np.cos(a) * L, 0.016, z + np.sin(a) * L)], 0.005 + 0.004 * rr.random(), 5))
    pr.iron(S, add(P), 0.25)
    # a coil of chain dropped by the rack
    t = np.linspace(0, 6.28 * 2.6, 60)
    pts = np.stack([2.05 + np.cos(t) * (0.17 - t * 0.004), 0.022 + t * 0.0022, 4.78 + np.sin(t) * (0.15 - t * 0.004)], 1)
    pr.iron(S, add([chain(pts[i], pts[i + 1], 0.05, 0.006) for i in range(0, 59, 1)]), 0.25, ink=0.35)
    # the near right corner: a stout block with a leg vice, a helm on it waiting for its rivets
    pr.table(S, 2.80, 3.52, 4.22, 4.92, 0.86, 0.08, 14, 2, pr.OAK, 0.10, 0.09, rail=False)
    h = lathe([(0.112, 0.0), (0.114, 0.012), (0.112, 0.08), (0.100, 0.145), (0.070, 0.20), (0.030, 0.235), (0.0001, 0.242)], 30, wear=0.0015, seed=2)
    S.add(h.move(3.12, 0.86, 4.62), 'iron', '#6a6f7a', '#54402f', (0.1, 24, 0.3), shine=1.2, gloss=14)
    pr.iron(S, add([lathe([(0.1145, 0.004), (0.119, 0.008), (0.1185, 0.034), (0.114, 0.038)], 30, cap=False), plate([(-0.013, 0.02), (0.013, 0.02), (0.017, -0.075), (0.0, -0.09), (-0.017, -0.075)], 0.006, 0.0015).move(0, 0.004, -0.122)]).move(3.12, 0.86, 4.62), 0.05, ('#8a6c3c', '#54402f'), 0.4)
    a, b = hammer(0.30, 'ball', 0.046, 19)
    pr.wood(S, a.rot('z', 90).rot('y', 40).move(2.92, 0.888, 4.38), ('#8a6a44', '#66502f'), 0.2, 2)
    pr.iron(S, b.rot('z', 90).rot('y', 40).move(2.92, 0.888, 4.38), 0.02)


def above(S, R, yb):
    # from the beams: hooks and chains, a hoist's block, bunches of tongs, a ham of old iron nobody has claimed
    pr.iron(S, chain((1.22, yb, 4.2), (1.25, 2.42, 4.2), 0.06, 0.0065), 0.15)
    hk = [(1.25, 2.43, 4.2), (1.25, 2.36, 4.2), (1.285, 2.31, 4.2), (1.27, 2.255, 4.2), (1.22, 2.265, 4.2), (1.205, 2.30, 4.2)]
    pr.iron(S, tube(hk, np.linspace(0.010, 0.005, 21), 7, smooth=4), 0.1)
    pr.iron(S, chain((0.62, yb, 6.15), (0.62, 2.55, 6.15), 0.055, 0.006), 0.15)
    for k in range(3):
        pr.iron(S, tongs(0.50 + 0.06 * k, 0.05, 'bow', k).rot('y', 25 * k - 20).rot('z', (k - 1) * 7).move(0.62 + (k - 1) * 0.02, 2.40, 6.15 + 0.012 * k), 0.1)
    # nailed along the first beam as each house brought its horses in: old shoes, points up, and the smiths' tally cut under them
    z = 4.2 - 0.142
    I = []
    for k, (x, s, an) in enumerate(((-2.15, .066, 178), (-1.82, .058, 184), (-1.36, .070, 175), (-0.52, .062, 183), (1.62, .068, 172), (2.02, .060, 180))):
        for m in horseshoe(s):
            I.append(m.rot('z', an).rot('y', 180).move(x, yb + 0.165 + 0.012 * (k % 2), z - 0.004))
    pr.iron(S, add(I), 0.42)
    T = []
    for k in range(17):
        x = 0.02 + k * 0.026 + (k // 5) * 0.02
        T.append(tube([(x, yb + 0.21, z - 0.0005), (x + 0.004, yb + 0.13, z - 0.0005)], 0.0032, 4) if k % 5 < 4 else tube([(x - 0.112, yb + 0.145, z - 0.001), (x + 0.004, yb + 0.198, z - 0.001)], 0.0032, 4))
    S.add(add(T), 'plain', '#120c08', ink=0.3)
    # a rope and an unlit lantern on its hooks
    pr.iron(S, tube([(0.82, yb + 0.05, z), (0.82, yb + 0.03, z - 0.05), (0.82, yb - 0.02, z - 0.055), (0.82, yb - 0.03, z - 0.02)], 0.007, 6, smooth=3), 0.2)
    S.add(add([rope([(0.82 + np.cos(t) * (0.075 + 0.010 * np.sin(t * 0.7)), yb - 0.115 - (0.13 + 0.012 * np.cos(t * 0.37)) * np.sin(t), z - 0.035 + 0.02 * np.sin(t * 1.3)) for t in np.linspace(0, 6.28 * 4, 60)], 0.010, 1)]), 'straw', '#8e7a50', '#5e4e34')


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
