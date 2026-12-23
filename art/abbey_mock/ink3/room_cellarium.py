"""The Cellarium inside: a long undercroft of dark granite under a barrel vault, its ribs marching off; casks two high in
their racks down both walls, no two of one cooper's making; hams and sausages from bars under the ribs; sacks, apples, a
cheese press and its shelf; the arch at the far end where steps go down to the lower cellar and a light burns below. An iron
lantern over the aisle. Godric at his tally post."""
import sys
from base import *
import base

NAME = 'cellarium'
RX, RZ, RH = 2.9, 11.5, 4.8
SPR, VR = 2.0, 2.9
LAMP = (0.1, 2.55, 4.6)
KEEPER = dict(p=(-0.35, 0, 3.9), ppm=325, flip=False)
LAMPS = [(LAMP, 2.4), ((0.2, 1.4, 9.6), 0.9), ((0, 0.4, 11.2), 0.6)]
RIB = (2.4, 4.5, 6.6, 8.7, 10.8)
TH = 0.34


def under(x, d=0.0):
    """the underside of a rib over x"""
    return SPR + np.sqrt(max(0, (VR - TH) ** 2 - x * x)) - d


def build():
    S = Scene(dict(cx=-0.05, cz=0.9, HZ=470, E=1.62, th=0.045 * np.sin(0.6)), 7171)
    R = rng(14)
    S.vig, S.expo = 0.58, 1.45
    S.focus = (0.0, 0.06)
    S.amb = (0.038, 0.040, 0.046)
    S.stains = [(0, 0, 3.5, 1.2, 0.3, '#1e1a15'), (-2.9, 0.4, 5.5, 2.0, 0.4, '#23281d'), (2.9, 0.4, 7.5, 2.0, 0.4, '#23281d'), (-2.4, 3.4, 5.6, 1.4, 0.35, '#2a3322'), (2.3, 3.6, 3.4, 1.4, 0.35, '#2a3322'), (0.1, 4.9, 4.6, 1.0, 0.4, '#13110f'), (1.6, 0.05, 6.0, 0.8, 0.4, '#1a1210')]
    st = STONES['granite']
    for side, sd in (('left', 501), ('right', 502)):
        wall(S, side, RX, RZ, SPR, 'granite', sd, tool=0.7)
    ar = shell.arch(1.5, 2.2, 'round', 14, 0.2 + RX, -0.05)
    wall(S, 'back', RX, RZ, 5.0, 'granite', 503, holes=[ar], tool=0.7)
    Wb = onwall('back', RX, RZ)
    m = shell.dressing(shell.arch(1.5, 2.15, 'round', 14, 0.2, 0), 0.26, 6, 0.045, 0.2, 0.36, sill=False, bevel=0.022)
    S.add(Wb(roughen(m, 0.006, 5, 2)), 'stone', '#6c6a68', '#565450', (0.7, 0.6, 0.6))
    vault(S)
    ribs(S, R)
    floor(S, RX, RZ, 'flags', 11, ('#4e4c49', '#403f42'), dish=lambda x, y: -0.022 * np.exp(-((x - RX) / 0.6) ** 2))
    S.add(box(-RX - 1, RX + 1, -0.3, 6, Z0 - 0.5, Z0), 'plain', '#2a2622')
    stair_down(S, R)
    casks(S, R)
    pr.lantern(S, LAMP, 4.55, k=3.3, s=1.05, ry=16)
    S.lamp((0.3, 2.2, 0.2), '#a8b4d4', 0.60, 0.35, 5)
    hung(S, R)
    aisle(S, R)
    end(S, R)
    keeper_shadow(S, (-0.42, 0, 3.92), 1.55, 0.22)
    S.add(box(-0.86, -0.72, 0, 1.75, 3.86, 3.94), 'plain', see=False)
    for x, z, a in ((-2.55, 6.6, 1), (2.5, 8.7, -1), (-2.3, 8.7, 1)):
        S.add(shell.cobweb((x, under(x) - 0.02, z - 0.23), (a, 0.35, 0), (0, -1, 0), 0.5, 3), 'plain', '#8a8a88', ink=0, shadow=False)
    return S


def vault(S):
    L, H = RZ - Z0, np.pi * VR
    s, b = shell.masonry(L, H, 'grey', 510, stand=(0.004, 0.030))
    def bend(m):
        a, r = m.V[:, 1] / VR, VR - m.V[:, 2]
        m.V = np.stack([-np.cos(a) * r, SPR + np.sin(a) * r, m.V[:, 0] + Z0], 1)
        return m
    S.add(bend(s), 'stone', '#54524e', '#454340', (0.5, 0.6, 0.8))
    b = grid(lambda u, v: (u * L, v * H, 0 * u), 3, 60, crease=-1)
    S.add(bend(b), 'mortar', '#3a3833', ink=0.5)
    S.add(grid(lambda u, v: (-np.cos(v * np.pi) * (VR + .2), SPR + np.sin(v * np.pi) * (VR + .2), Z0 - 1 + u * (L + 2)), 3, 40), 'plain', '#0c0b0a')


def ribs(S, R):
    """each a ring of cut stones on a pier with its impost and foot"""
    P = []
    for z in RIB:
        n = 17
        for k in range(n):
            g = 0.0035
            a0, a1 = np.pi * k / n + g, np.pi * (k + 1) / n - g
            t = np.linspace(a0, a1, 5)
            key = k == n // 2
            ri, ro = VR - TH - (0.05 if key else 0), VR + 0.05
            q = np.concatenate([np.stack([np.cos(t) * ri, SPR + np.sin(t) * ri], 1), np.stack([np.cos(t[::-1]) * ro, SPR + np.sin(t[::-1]) * ro], 1)])
            m = plate(q, 0.44 + (0.05 if key else 0), 0.02)
            roughen(m, 0.006, 5, k + int(z * 9))
            m.T = m.V + R.random(3) * 20
            P.append(m.move(0, 0, z - 0.22 - (0.025 if key else 0)))
        for s in (-1, 1):
            y = 0.0
            while y < SPR - 0.02:
                h = min(0.34 + 0.12 * R.random(), SPR - y)
                if SPR - y - h < 0.12:
                    h = SPR - y
                a, b = sorted((s * (RX - TH), s * (RX + 0.05)))
                P.append(box(a, b, y + 0.004, y + h - 0.004, z - 0.22, z + 0.22, 0.02, (3, 3, 3), 0.006, int(R.integers(1e6))))
                y += h
            a, b = sorted((s * (RX - TH - 0.05), s * (RX + 0.05)))
            P.append(box(a, b, SPR - 0.09, SPR + 0.015, z - 0.265, z + 0.265, 0.03, (3, 2, 3), 0.006, 3))
            P.append(box(a, b, 0, 0.16, z - 0.27, z + 0.27, 0.03, (3, 2, 3), 0.008, 4))
    S.add(add(P), 'stone', '#6e6b66', '#575552', (0.7, 0.6, 0.6))


def stair_down(S, R):
    x0, x1 = -0.55, 0.95
    T = []
    for k in range(9):
        z = RZ + 0.10 + 0.30 * k
        y = -0.18 * k
        m = box(x0 - .05, x1 + .05, y - 0.5, y, z, z + 0.33, 0.014, (8, 2, 2), 0.004, k)
        m.V[:, 1] -= 0.022 * np.exp(-((m.V[:, 0] - 0.2) / 0.28) ** 2) * (m.V[:, 1] > y - 0.05)
        T.append(m)
    S.add(add(T), 'stone', '#6c6862', '#54524e', (0, 0.6, 0.5))
    S.add(box(x0 - .1, x1 + .1, -0.5, -0.004, RZ - 0.3, RZ + 0.12), 'stone', '#54524e')
    for x, n in ((x0 - .02, 1), (x1 + .02, -1)):
        s, b = shell.masonry(3.2, 4.6, 'granite', 88 + n)
        f = ((x, -2.2, RZ + 0.05), (0, 0, 1), (0, 1, 0), (n, 0, 0))
        S.add(shell.on(s, *f), 'stone', '#5c5a58', '#4a4846', (0.6, 0.6, 0.7))
        S.add(shell.on(b, *f), 'mortar', '#38352f', ink=0.5)
    S.add(grid(lambda u, v: (0.2 - np.cos(v * np.pi) * 0.77, 1.42 - u * 1.5 + np.sin(v * np.pi) * 0.77, RZ + 0.1 + u * 3.0), 14, 16), 'stone', '#5c5a58', '#4a4846', (0.6, 0.6, 0))
    S.add(box(-1.5, 2, -3, 3, RZ + 3.0, RZ + 3.2), 'stone', '#54524e')
    S.add(box(-1.5, 2, 2.3, 5.2, RZ + 0.55, RZ + 3.4), 'plain', '#0c0b0a')
    S.lamp((0.35, -0.35, RZ + 2.45), '#ffb468', 2.3, 0.10, 6, 0.45)
    S.lamp((0.2, 1.1, RZ + 0.75), '#ffb468', 0.35, 0.12, 3, 0.8)
    S.glows.append(((0.25, 0.2, RZ + 1.4), 1.1, '#ff9c48', 0.20))


def casks(S, R):
    tone = (('#6e5236', '#54442f'), ('#5a4230', '#46382a'), ('#7a5c3c', '#5e4a34'), ('#645040', '#4c4236'), ('#4e3b2a', '#3e3226'))
    hx = RX - 1.02
    K = 0
    for s in (-1, 1):
        zz = [z for z in np.arange(1.62, RZ - 0.7, 0.80)]
        for i, z in enumerate(zz):
            z += (R.random() - .5) * 0.03
            near = min(abs(z - q) for q in RIB)
            for tier in range(2):
                K += 1
                if tier == 1 and (i, s) in ((4, -1), (7, 1), (9, -1)):
                    continue
                r = 0.345 + 0.025 * R.random() - (0.03 if near < 0.32 else 0)
                L = 0.92 + 0.05 * R.random()
                y = 0.20 + tier * 0.80
                cx = s * (hx + L / 2 - 0.02 + 0.04 * R.random()) if near >= 0.32 else s * (hx + L / 2 - 0.10)
                pr.barrel(S, cx, y, z, r, L, 100 + K, lie='x', c=tone[int(R.integers(5))], rust=0.05 + 0.2 * R.random())
                f = cx - s * (L / 2 - 0.030)       # the head's face
                W = lambda m: m.place((f, y + r, z), (0, 0, s), (0, 1, 0), (-s, 0, 0))
                q = R.random()
                # a batten across the head, pegged; a bung or a spigot; chalk
                a = (R.random() - .5) * 30
                pr.wood(S, W(add([rbox(r * 1.52, 0.075, 0.018, 0.005, (6, 1, 1), 0.002, K).rot('z', a).move(0, 0, 0.012)] + [lathe([(0.007, 0), (0.007, 0.006), (0.003, 0.008)], 7).rot('x', 90).rot('z', a).move(np.cos(np.radians(a)) * r * d, np.sin(np.radians(a)) * r * d, 0.022) for d in (-.6, -.2, .2, .6)])), pr.OAK, 0.4)
                if q < 0.30:
                    sp = add([lathe([(0.020, 0), (0.022, 0.01), (0.014, 0.05), (0.013, 0.13), (0.018, 0.14), (0.017, 0.17)], 10).rot('x', 90), lathe([(0.008, -0.02), (0.009, 0.05), (0.020, 0.055), (0.018, 0.075), (0.0001, 0.078)], 9).move(0, 0, 0.12)])
                    pr.wood(S, W(sp.move(0, -r * 0.62, 0.01)), pr.PALE, 0.3)
                else:
                    pr.wood(S, W(lathe([(0.026, 0), (0.024, 0.014), (0.0001, 0.018)], 12).rot('x', 90).move(0.02, -r * 0.60, 0.004)), pr.PALE, 0.3)
                if q > 0.35:
                    C = []
                    x0, y0 = -0.13, r * 0.42
                    for j in range(2 + int(R.integers(5))):
                        x = x0 + j * 0.036
                        if j == 4:
                            C.append(tube([(x0 - .012, y0 - .065, 0.0035), (x - .024, y0 - .015, 0.0035)], 0.0032, 4))
                        else:
                            C.append(tube([(x, y0, 0.0035), (x + 0.006 * (R.random() - .5), y0 - 0.085, 0.0035)], 0.0032, 4))
                    if q > 0.75:
                        C += [tube([(0.10 + np.cos(t) * 0.035, y0 - 0.045 + np.sin(t) * 0.035, 0.0035) for t in np.linspace(0.4, 5.6, 14)], 0.0032, 4)]
                    S.add(W(add(C)), 'plain', '#b4b0a4', ink=0)
        # the racks: long bearers on blocks, chocks between the casks
        P = []
        for x in (hx + 0.10, hx + 0.72):
            for y, h in ((0.10, 0.12), (0.945, 0.075)):
                P.append(beam((s * x, y + 0.02, 1.2), (s * x, y + 0.02, RZ - 0.45), 0.11, h, 0.012, 0.007, int(R.integers(1e6)), seg=50))
            for z in np.arange(1.25, RZ - 0.4, 1.6):
                P.append(box(s * x - 0.08, s * x + 0.08, 0, 0.07, z - 0.1, z + 0.1, 0.01, wear=0.004, seed=int(z * 9)))
        for z in (1.98, 3.55, 5.15, 7.55, 9.95):
            P.append(beam((s * (hx + 0.10), 0.1, z), (s * (hx + 0.10), 1.0, z), 0.09, 0.09, 0.012, 0.005, int(z * 7), up=(0, 0, 1)))
        for z in zz:
            for d in (-0.21, 0.21):
                w = plate([(-0.055, 0), (0.055, 0), (0.055 if d > 0 else -0.055, 0.085)], 0.09, 0.004).rot('y', 90)
                P.append(w.move(s * (hx + 0.10) - 0.045, 0.16, z + d))
        pr.wood(S, add(P), pr.OAK, 0.4)
    # one is running: a jug under it, the drip, its dark on the flags
    pr.jar(S, -(hx - 0.10), 0, 5.58, 'jug', 0.11, 0.26, '#6a5236', '#4a3826', 4, glaze='#3a4630')


def hung(S, R):
    """iron bars let into the ribs' flanks, and what is curing on them"""
    I = []
    def bar(z, x0, x1, y):
        I.append(tube([(x0, y, z), (x1, y, z)], 0.011, 7))
        for x in (x0 + 0.05, x1 - 0.05):
            I.append(tube([(x, y, z), (x, under(x) + 0.02, z)], 0.006, 5))
    def hook(x, y, z):
        I.append(tube([(x, y + 0.012, z), (x + 0.012, y - 0.0, z - 0.012), (x, y - 0.05, z), (x + 0.012, y - 0.075, z), (x - 0.008, y - 0.065, z)], 0.0038, 6, smooth=3))
        return y - 0.06
    Y = {}
    for z, x0, x1, y in ((4.5, -1.55, -0.45, 3.62), (4.5, 0.55, 1.6, 3.62), (6.6, -1.35, -0.25, 3.78), (6.6, 0.45, 1.5, 3.70), (8.7, -1.2, 1.2, 3.86), (2.4, -1.5, -0.7, 3.62)):
        bar(z, x0, x1, y)
        Y[(z, x0)] = y
    put = [(4.5, -1.38, 'ham', .44, 2), (4.5, -1.02, 'sau', 4, 3), (4.5, -0.66, 'ham', .36, 5), (4.5, 0.72, 'sau', 5, 6), (4.5, 1.05, 'ham', .46, 7), (4.5, 1.42, 'onion', 9, 8), (6.6, -1.18, 'onion', 9, 9), (6.6, -0.80, 'ham', .42, 1), (6.6, -0.42, 'herb', .34, 11), (6.6, 0.62, 'ham', .40, 12), (6.6, 1.0, 'sau', 4, 13), (6.6, 1.35, 'ham', .38, 4), (8.7, -0.95, 'ham', .42, 15), (8.7, -0.55, 'sau', 4, 16), (8.7, -0.10, 'onion', 8, 17), (8.7, 0.35, 'ham', .36, 18), (8.7, 0.85, 'fish', 3, 19)]
    for z, x, k, n, sd in put:
        y = [v for (q, x0), v in Y.items() if q == z and x0 <= x][-1] if z != 8.7 else 3.86
        y = hook(x, y, z)
        if k == 'ham':
            pr.ham(S, x, y, z, n, sd, net=sd % 2 == 1, c=(('#7a4432', '#4c2a20'), ('#86604a', '#543828'), ('#6a3a2c', '#40241c'))[sd % 3])
        elif k == 'sau':
            pr.sausages(S, x, y, z, n, 0.12, sd)
        elif k == 'onion':
            pr.onions(S, x, y, z, n, sd, c=(('#9a5a2a', '#6a3018'), ('#b8a88a', '#8a7a62'))[sd % 2])
        elif k == 'herb':
            pr.herbs(S, x, y - 0.05, z, n, sd)
        else:
            for j in range(3):       # stockfish, split and hung by the tail
                m = plate([(0, 0), (0.03, -0.05), (0.02, -0.09), (0.05, -0.20), (0.055, -0.36), (0.02, -0.50), (-0.02, -0.50), (-0.055, -0.36), (-0.05, -0.20), (-0.02, -0.09), (-0.03, -0.05)], 0.02, 0.006)
                S.add(roughen(m, 0.008, 9, j).rot('y', 30 * j - 20).move(x + 0.07 * (j - 1), y - 0.01 * j, z), 'hide', '#a08c68', '#6e5c42')
    pr.iron(S, add(I), 0.2)


def aisle(S, R):
    # ---- left, by the near rib: meal, beans, a sack gone over
    pr.sack(S, -1.40, 0, 3.12, 0.62, 0.26, 3, 0)
    pr.sack(S, -1.02, 0, 3.02, 0.46, 0.235, 21, 40, ('#8e7a56', '#5e4e36'), tied=False, open_fill=('food', '#8a7444', '#5e4c2a', (0.5, 0.4)))
    pr.sack(S, -1.52, 0, 2.66, 0.50, 0.25, 34, 70, ('#7e6c4c', '#564832'), slump=0.18)
    pr.wood(S, tube([(-1.02, 0.42, 3.0), (-0.92, 0.56, 2.94), (-0.86, 0.66, 2.90)], [0.012, 0.012, 0.016], 8), pr.PALE, 0.2)
    # ---- apples in straw, a few got away
    pr.basket(S, -1.02, 0, 5.32, 0.21, 0.24, 5)
    rr = rng(8)
    ap = lambda r: lathe([(0.0001, -r * .80), (r * .45, -r * .92), (r * .92, -r * .35), (r, r * .15), (r * .72, r * .72), (r * .28, r * .86), (0.0001, r * .66)], 14, cap=False, crease=-1)
    cs = (('#8a2c1c', '#a8742c'), ('#7a7a2c', '#94642a'), ('#983a20', '#6a2418'))
    for k in range(24):
        a, q = k * 2.4, 0.040 * np.sqrt(k % 17)
        p = (-1.02 + np.cos(a) * q, 0.225 + 0.045 * (k >= 17) + 0.02 * (q < .1), 5.32 + np.sin(a) * q)
        if k > 20:
            p = (-0.78 + 0.13 * (k - 21), 0.036, 5.05 - 0.09 * (k - 21))
        c = cs[int(rr.integers(3))]
        S.add(add([ap(0.036), tube([(0, .024, 0), (.004, .046, 0)], 0.002, 4)]).rot('x', rr.random() * 80 - 40).rot('z', rr.random() * 80 - 40).move(*p), 'food', c[0], c[1], (0.25, 1.3), shine=0.6, gloss=18)
    # ---- right: standing casks, a crate of eggs in chaff, turnips, salt
    pr.barrel(S, 1.30, 0, 3.42, 0.30, 0.80, 61, c=pr.PALE)
    pr.barrel(S, 1.42, 0, 4.30, 0.29, 0.76, 62)
    pr.loaf(S, 1.24, 0.775, 3.36, 0.10, 4, 25)
    pr.cheese(S, 1.42, 0.735, 4.30, 0.13, 0.10, 6)
    pr.sack(S, 1.12, 0, 5.62, 0.56, 0.25, 12, 0)
    pr.sack(S, 1.34, 0, 6.08, 0.60, 0.26, 25, 60, ('#7e6c4c', '#564832'))
    pr.sack(S, 0.92, 0, 6.16, 0.44, 0.23, 33, 20, ('#8e7a56', '#5e4e36'), slump=0.25)
    pr.basket(S, 0.72, 0, 3.42, 0.19, 0.20, 9)
    for k in range(9):
        a, q = k * 2.4, 0.05 * np.sqrt(k)
        S.add(ball(0.026, 0.034, 0.026, 12).rot('x', 90 * rr.random()).rot('y', 360 * rr.random()).move(0.72 + np.cos(a) * q, 0.19 + 0.015 * (k < 4), 3.42 + np.sin(a) * q), 'food', ('#b8a686', '#a08462')[k % 2], '#8e7656', (0.08, 0.5))
    pr.sack(S, -0.98, 0, 7.42, 0.58, 0.25, 41, 0)
    # ---- a tun of brine half sunk, its lid ajar; a two-wheeled barrow with a keg on it
    pr.bucket(S, -0.92, 0, 6.42, 0.17, 0.30, 7)
    P = []
    x, z = 0.92, 7.62
    for s in (-1, 1):
        P.append(beam((x + s * 0.17, 0.30, z - 0.75), (x + s * 0.20, 0.22, z + 0.55), 0.05, 0.06, 0.01, 0.004, 6 + s))
        P.append(beam((x + s * 0.18, 0.0, z - 0.32), (x + s * 0.18, 0.27, z - 0.34), 0.05, 0.05, 0.008, 0.003, 9 + s))
    for k in range(5):
        P.append(beam((x - 0.2, 0.30 - 0.012 * k, z - 0.40 + 0.18 * k), (x + 0.2, 0.30 - 0.012 * k, z - 0.40 + 0.18 * k), 0.12, 0.022, 0.005, 0.003, k))
    pr.wood(S, add(P + [lathe([(0.0001, -0.03), (0.17, -0.03), (0.175, 0), (0.17, 0.03), (0.0001, 0.03)], 26, cap=False).rot('z', 90).move(x, 0.175, z + 0.58)]), pr.WOOD, 0.4)
    pr.barrel(S, x, 0.31, z - 0.02, 0.17, 0.42, 71, lie='z')
    # chaff, grain, a mouse at it
    st = []
    for k in range(170):
        px, pz = (rr.random() - .5) * 2.6, 2.4 + rr.random() * 7.5
        a, L = rr.random() * 3.14, 0.05 + 0.12 * rr.random()
        st.append(tube([(px, 0.014, pz), (px + np.cos(a) * L, 0.017, pz + np.sin(a) * L)], 0.0021, 4))
    S.add(add(st), 'straw', '#8a7644', '#64542e', ink=0.4)
    S.add(add([rbox(0.010, 0.006, 0.006, 0.002).rot('y', rr.random() * 180).move(-0.88 + rr.normal() * 0.16, 0.014, 2.72 + rr.normal() * 0.14) for _ in range(60)]), 'food', '#8a7444', '#5e4c2a', ink=0.4)
    g = lambda p: smin(smin(s_ell(p, (0, 0.018, 0), (0.030, 0.020, 0.019)), s_ell(p, (-0.030, 0.016, 0), (0.015, 0.011, 0.011)), 0.008), smin(s_ell(p, (-0.022, 0.030, 0.008), (0.003, 0.007, 0.006)), s_ell(p, (-0.022, 0.030, -0.008), (0.003, 0.007, 0.006)), 0.002), 0.002)
    S.add(add([sdf(g, (-0.05, 0, -0.03), (0.04, 0.05, 0.03), 0.003), tube([(0.028, 0.012, 0), (0.05, 0.006, 0.01), (0.075, 0.004, -0.004)], [0.003, 0.002, 0.001], 5, smooth=3)]).move(-0.62, 0.008, 2.86), 'fur', '#4a4038', '#34302a', ink=0.6)
    pr.cat(S, 1.92, 1.66, 3.24, -28, 1.05, ('#75593a', '#3e2e20'))


def end(S, R):
    # ---- the cheese shelf right of the arch, a press standing before it
    x0, x1 = 1.18, 2.42
    P = [box(x, x + 0.06, 0, 1.92, RZ - 0.44, RZ - 0.02, 0.008, (1, 9, 2), 0.004, int(x * 30), long='y') for x in (x0, x1 - 0.06)]
    for k, y in enumerate((0.42, 0.88, 1.33, 1.78)):
        P.append(box(x0 + .06, x1 - .06, y - 0.035, y, RZ - 0.44, RZ - 0.04, 0.006, (8, 1, 2), 0.004, 40 + k))
        x = x0 + 0.17
        for j in range(4):
            r = 0.10 + 0.03 * R.random()
            if R.random() < 0.88 and x + r < x1 - 0.05:
                pr.cheese(S, x, y, RZ - 0.24, r, r * 0.72, k * 9 + j, R.random() < 0.3, (('#a8823e', '#7e5c2c'), ('#8e7a56', '#5e4c34'), ('#b09a62', '#806a40'))[(j + k) % 3])
            x += 0.27
    pr.wood(S, add(P), pr.WOOD, 0.4)
    # ---- the ladder up to the loft trap, left
    a0, a1, b0, b1 = A((-1.86, 0, RZ - 1.05)), A((-1.80, 3.35, RZ - 0.30)), A((-1.40, 0, RZ - 1.05)), A((-1.40, 3.35, RZ - 0.30))
    L = [beam(a0, a1, 0.03, 0.055, 0.010, 0.004, 5, up=(0, 0, 1)), beam(b0, b1, 0.03, 0.055, 0.010, 0.004, 6, up=(0, 0, 1))]
    for k in range(1, 12):
        t = k / 12
        L.append(tube([a0 + (a1 - a0) * t, b0 + (b1 - b0) * t], 0.014, 7))
    pr.wood(S, add(L), pr.PALE, 0.3, 1.4)
    # ---- over the arch: the cellarer's keys cut in a stone, a niche light
    W = onwall('back', RX, RZ)
    S.add(W(plate([(-0.12, 2.62), (0.52, 2.62), (0.52, 3.14), (-0.12, 3.14)], 0.05, 0.014).scale(1, 1, -1).move(0, 0, 0.05)), 'stone', '#74716c', '#5c5a56', (0.4, 0.6, 0))
    K = []
    for s in (-1, 1):
        k = add([tube([(np.cos(a) * 0.05, 0.13 + np.sin(a) * 0.05, 0) for a in np.linspace(0, 6.2832, 15)[:-1]], 0.013, 6, closed=True), tube([(0, 0.08, 0), (0, -0.17, 0)], 0.013, 6), box(0, 0.065, -0.17, -0.12, -0.010, 0.010, 0.003), box(0, 0.05, -0.10, -0.065, -0.010, 0.010, 0.003)])
        K.append((k if s > 0 else k.scale(-1, 1, 1)).rot('z', s * 34).move(0.20, 2.88, 0.058))
    S.add(W(add(K)), 'stone', '#86827a', '#6a6660', (0.2, 0.6, 0))


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
