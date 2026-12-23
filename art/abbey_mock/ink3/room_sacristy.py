"""The Sacristy inside: the treasury of the Teeth. A small high house of dark red sandstone, the door behind us. In the far
wall the aumbry, its grille standing open on the reliquaries: an arm in silver, the great tooth in its sun, a chasse, a
head; the credence under it with chalice and cruets, two lights, the crucifix over all. Vestments on their yokes down the
left wall, the cope on its stand; the press of shallow drawers on the right, the wax table where tapers are dipped, new
candles hung to set. A red lamp. The moon at the barred window. Sister Ide at the relic case."""
import sys
from base import *
import base

NAME = 'sacristy'
RX, RZ, RH = 2.2, 7.0, 5.0
RR = 7.2
LAMP = (-0.85, 3.0, 5.7)
KEEPER = dict(p=(-0.75, 0, 3.75), ppm=325, flip=False)
LAMPS = [((0.45, 1.35, 6.6), 1.2), (LAMP, 0.45), ((1.55, 1.0, 4.0), 0.7)]
# not all from one bed: some courses buff, some stones burnt dark, some gone grey
VARY = ((0.17, '#80684e', '#675544'), (0.13, '#4c3530', '#3e2f2c'), (0.10, '#685c54', '#54504c'))
GOLD = ('#b48c3c', '#5e4422')
SILVER = ('#a4a8b0', '#5c5a58')


def build():
    S = Scene(dict(cx=-0.05, cz=0.7, HZ=520, E=1.62, th=0.045 * np.sin(0.6)), 6161)
    R = rng(19)
    S.vig, S.expo = 0.55, 1.45
    S.focus = (0.02, 0.05)
    S.amb = (0.036, 0.040, 0.056)
    S.soot = (3.8, 7.5, 0.45)
    S.stains = [(0.2, 3.55, RZ, 0.95, 0.62, '#120d0c'), (LAMP[0], LAMP[1] + 0.85, RZ, 0.8, 0.6, '#120d0c'), (RX, 2.5, 4.1, 0.75, 0.5, '#15100e'), (-RX, 0.1, 5.8, 1.3, 0.45, '#2a2820'), (0, 0, 4.0, 0.9, 0.3, '#241d1a'), (-2.2, 0.2, 3.5, 1.4, 0.4, '#2c211d'), (2.2, 0.2, 5.5, 1.4, 0.4, '#2c211d'), (-0.85, 4.6, 7.0, 1.1, 0.35, '#170f0e'), (2.2, 2.6, 4.0, 1.0, 0.35, '#1c1412'), (-2.2, 3.4, 5.4, 1.2, 0.3, '#2c2a20')]
    wl = lambda z: shell.arch(0.6, 1.5, 'round', 14, z - Z0, 1.8)
    wall(S, 'left', RX, RZ, RH, 'red', 731, tool=0.4, vary=VARY)
    wall(S, 'right', RX, RZ, RH, 'red', 732, holes=[wl(4.5)], tool=0.4, vary=VARY)
    AX0, AX1, AY0, AY1 = -0.62, 1.04, 1.40, 3.00
    au = A([(AX0, AY0), (AX1, AY0), (AX1, AY1), (AX0, AY1)], float)
    wall(S, 'back', RX, RZ, RR, 'red', 733, holes=[au + (RX, 0)], tool=0.4, vary=VARY)
    W = onwall('right', RX, RZ)
    S.add(W(shell.dressing(shell.arch(0.6, 1.5, 'round', 14, 4.5, 1.8), 0.13, 5, 0.028, 0.14, 0.30)), 'stone', '#94867a', '#76685e', (0.4, 0.4, 0.4))
    pane(S, 'right', RX, RZ, wl(4.5), bars=(3, 2), k=0.48, depth=0.30)
    floor(S, RX, RZ, 'flags', 51, ('#5c534c', '#4a4748'), dish=lambda x, y: -0.018 * np.exp(-((x - RX - 0.3) / 0.6) ** 2))
    S.add(box(-RX - 1, RX + 1, -0.3, 9, Z0 - 0.5, Z0), 'plain', '#2a2622')
    S.add(box(-RX - 1, RX + 1, -0.3, 9, RZ + 0.56, RZ + 0.8), 'plain', '#141210')
    pr.truss(S, RX, RH, RR, (1.4, 3.6, 5.9), 8, RZ=RZ, tie=(0.22, 0.24), purl=(0.5,))
    S.moon((-0.72, -0.5, -0.12), k=3.2, ang=0.02, n=8, haze=0.030, box=(-RX, RX, RZ))
    aumbry(S, R, AX0, AX1, AY0, AY1)
    credence(S, R)
    crucifix(S, 0.21, 3.28, 1.25)
    vestments(S, R)
    cope(S, R)
    corner(S, R)
    press(S, R)
    waxtable(S, R)
    small(S, R)
    # the red lamp before the relics
    x, y, z = LAMP
    S.add(lathe([(0.0001, -0.085), (0.045, -0.075), (0.080, -0.03), (0.086, 0.02), (0.074, 0.05), (0.070, 0.05)], 24, cap=False).move(x, y, z), 'glass', '#c81e10', p=(1.5,), shadow=False, shine=0.6)
    B = [lathe([(0.076, 0.045), (0.092, 0.050), (0.094, 0.066), (0.078, 0.070)], 26, cap=False), lathe([(0.0001, -0.15), (0.012, -0.14), (0.018, -0.12), (0.010, -0.10), (0.034, -0.086), (0.05, -0.070), (0.048, -0.066), (0.0001, -0.08)], 16)]
    for k in range(3):
        a = k * 2.0944 + 0.5
        B += [chain((np.cos(a) * 0.085, 0.066, np.sin(a) * 0.085), (0, 0.48, 0), 0.022, 0.0022), tube([(np.cos(a) * 0.084, -0.03, np.sin(a) * 0.084), (np.cos(a) * 0.096, 0.02, np.sin(a) * 0.096), (np.cos(a) * 0.090, 0.066, np.sin(a) * 0.090)], 0.004, 5, smooth=3)]
    B += [lathe([(0.0001, 0.47), (0.035, 0.475), (0.03, 0.49), (0.008, 0.51), (0.0001, 0.52)], 14), chain((0, 0.52, 0), (0, RH - 0.24 - y, 0), 0.034, 0.0032)]
    S.add(add(B).move(x, y, z), 'brass', *GOLD, (0.1,), shine=0.6, ink=0.8)
    S.lamp((x, y, z), '#ff4a30', 0.85, 0.05, 6)
    S.glows.append(((x, y, z), 1.0, '#ff3018', 0.16))
    S.lamp((0.2, 2.3, 0.2), '#a8b4d4', 0.55, 0.35, 5)
    keeper_shadow(S, (-0.80, 0, 3.75), 1.66, 0.22)
    S.add(box(-0.42, 0.18, 0.78, 1.0, 3.58, 3.92), 'plain', see=False)
    for q, a in ((-RX, 1), (RX, -1)):
        S.add(shell.cobweb((q, 4.7, RZ - 0.02), (a, 0, 0), (0, -1, 0), 0.6, 3), 'plain', '#8a8a88', ink=0, shadow=False)
    return S


def aumbry(S, R, x0, x1, y0, y1):
    W = onwall('back', RX, RZ)
    # its stone frame, moulded, a worn text cut over it; the box behind, lined with old red cloth
    o = A([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
    S.add(W(shell.dressing(o, 0.15, 12, 0.05, 0.12, 0.42, sill=True)), 'stone', '#a09284', '#807266', (0.4, 0.4, 0.4))
    S.add(W(add([box(x0 - .02, x1 + .02, y0 - .02, y1 + .02, -0.47, -0.45), box(x0 - .02, x0, y0, y1, -0.46, 0), box(x1, x1 + .02, y0, y1, -0.46, 0), box(x0, x1, y1, y1 + .02, -0.46, 0)])), 'cloth', '#4e1c1a', None, (0, 160, 0.1, 0.1), ink=0.6)
    S.add(W(box(x0, x1, y0 - 0.02, y0, -0.46, 0.0)), 'stone', '#8e8074')
    ym = 2.20
    S.add(W(box(x0, x1, ym - 0.035, ym, -0.45, -0.06, 0.006, (8, 1, 2), 0.003, 3)), 'wood', *pr.OAK, (1, 0, 0.2))
    S.add(W(letters('DENTES SANCTORVM', 0.085, 0.006).scale(1, 1, 1).place(((x0 + x1) / 2, y1 + 0.045, 0.057), (1, 0, 0), (0, 1, 0), (0, 0, 1))), 'brass', '#a8843c', '#5e4422', (0.0,), ink=0.5)
    P = lambda m, x, y, z=-0.24: W(m.move(x, y, z))
    G = lambda m, x, y, z=-0.24, c=GOLD, t=0.05, **k: S.add(P(m, x, y, z), 'brass', c[0], c[1], (t,), shine=0.7, gloss=20, **k)
    # ---- upper shelf: the arm; the tooth in its sun; a casket with crystal sides; phials
    arm = lambda p: smin(smin(s_cap(p, (0, 0.08, 0), (0.0, 0.30, 0), 0.052, 0.036), s_ell(p, (0, 0.375, 0), (0.034, 0.042, 0.018)), 0.02), smin(smin(s_cap(p, (-0.010, 0.40, 0), (-0.012, 0.50, 0), 0.0105, 0.009), s_cap(p, (0.010, 0.40, 0), (0.012, 0.51, 0), 0.0105, 0.009), 0.003), smin(s_cap(p, (0.030, 0.36, 0.004), (0.050, 0.42, 0.016), 0.011, 0.009), s_cap(p, (-0.028, 0.40, 0.006), (-0.022, 0.40, 0.034), 0.010, 0.009), 0.004), 0.006), 0.010)
    S.add(P(sdf(arm, (-0.07, 0.03, -0.06), (0.08, 0.54, 0.06), 0.006), -0.40, ym), 'brass', *SILVER, (0.1,), shine=1.0, gloss=22)
    G(add([lathe([(0.075, 0), (0.078, 0.02), (0.060, 0.035), (0.058, 0.07), (0.064, 0.085)], 20), lathe([(0.046, 0.215), (0.050, 0.222), (0.050, 0.245), (0.044, 0.25)], 20, cap=False)] + [tube([(np.cos(a) * 0.051, 0.10, np.sin(a) * 0.051), (np.cos(a) * 0.045, 0.21, np.sin(a) * 0.045)], 0.0035, 5) for a in np.linspace(0, 6.28, 7)[:-1]]), -0.40, ym)
    S.add(P(ball(0.011, n=9), -0.40, ym + 0.155, -0.19), 'glass', '#1e4a8a', p=(0.4,), shine=1.5)
    sx, sy = 0.12, ym + 0.36
    ray = []
    for k in range(20):
        a = k / 20 * 6.2832
        l = 0.185 if k % 2 == 0 else 0.145
        d, n = A((np.cos(a), np.sin(a))), A((-np.sin(a), np.cos(a)))
        q = [d * 0.082 - n * 0.011, d * 0.082 + n * 0.011, d * l * 0.8 + n * (0.006 if k % 2 == 0 else 0.012), d * l, d * l * 0.8 - n * (0.006 if k % 2 == 0 else 0.012)]
        ray.append(plate(q, 0.006, 0.002).move(0, 0, -0.003))
    G(add(ray + [tube([(np.cos(a) * 0.076, np.sin(a) * 0.076, 0) for a in np.linspace(0, 6.2832, 33)[:-1]], 0.011, 8, closed=True)]), sx, sy)
    G(lathe([(0.085, 0), (0.088, 0.010), (0.050, 0.026), (0.020, 0.050), (0.012, 0.085), (0.026, 0.10), (0.026, 0.115), (0.012, 0.13), (0.011, 0.19), (0.020, 0.27)], 24), sx, ym)
    S.add(P(lathe([(0.0001, -0.004), (0.072, -0.004), (0.072, 0.004), (0.0001, 0.006)], 24).rot('x', 90), sx, sy, -0.255), 'glass', '#3a4654', p=(0.25,), shine=1.2, ink=0.6)
    tooth = lambda p: smax(smin(smin(s_ell(p, (0, 0.014, 0), (0.026, 0.020, 0.018)), s_cap(p, (-0.012, 0.0, 0), (-0.018, -0.042, 0), 0.011, 0.004), 0.010), s_cap(p, (0.012, 0.0, 0), (0.016, -0.046, 0), 0.011, 0.004), 0.010), -s_ell(p, (0, 0.040, 0), (0.012, 0.012, 0.02)), 0.006)
    S.add(P(sdf(tooth, (-0.04, -0.06, -0.03), (0.04, 0.05, 0.03), 0.0035), sx, sy + 0.004, -0.232), 'food', '#cfc3a2', '#9a8458', (0.15, 0.8), shine=0.4)
    G(add([box(-0.008, 0.008, 0.185, 0.245, -0.004, 0.004, 0.001), box(-0.024, 0.024, 0.215, 0.229, -0.004, 0.004, 0.001)]), sx, sy)
    c = [box(-0.13, 0.13, 0, 0.018, -0.075, 0.075, 0.004), box(-0.125, 0.125, 0.118, 0.132, -0.07, 0.07, 0.004)] + [box(a - 0.008, a + 0.008, 0.01, 0.125, b - 0.008, b + 0.008, 0.002) for a in (-0.117, 0, 0.117) for b in (-0.062, 0.062)]
    lid = thick(grid(lambda u, v: (-0.125 + 0.25 * u, 0.132 + 0.05 * np.sin(v * np.pi) ** 0.8, -0.07 + 0.14 * v), 6, 10), 0.004)
    G(add(c + [lid, tube([(np.cos(a) * 0.018, 0.190 + np.sin(a) * 0.018, 0) for a in np.linspace(0, 6.28, 12)[:-1]], 0.0035, 5, closed=True)]), 0.70, ym)
    S.add(P(box(-0.115, 0.115, 0.018, 0.118, -0.062, 0.062), 0.70, ym), 'glass', '#4a4034', p=(0.12,), shine=1.2, ink=0.5)
    S.add(P(add([sdf(tooth, (-0.04, -0.06, -0.03), (0.04, 0.05, 0.03), 0.006).scale(0.7).rot('z', 90 + 20 * k).move(-0.08 + 0.04 * k, 0.045, 0.072) for k in range(5)]), 0.70, ym), 'food', '#c4b896', '#948056', (0.15, 0.6), ink=0.6)
    # ---- lower: the chasse, a house of enamel and gilt with its saints; the head; a horn
    q = add([plate([(-0.19, 0.03), (0.19, 0.03), (0.19, 0.20), (-0.19, 0.20)], 0.15, 0.004).move(0, 0, -0.075), plate([(-0.075, 0.20), (0.075, 0.20), (0, 0.345)], 0.40, 0.003).rot('y', 90).move(-0.20, 0, 0)])
    G(q, -0.30, y0, -0.22)
    en, fi = [], []
    for k in range(4):
        x = -0.142 + 0.095 * k
        en.append(plate(shell.arch(0.076, 0.135, 'round', 10, x, 0.05), 0.004).move(0, 0, -0.080))
        fi.append(sdf(lambda p: smin(smin(s_cap(p, (0, 0.012, 0), (0, 0.066, 0), 0.018, 0.012), s_ell(p, (0, 0.093, 0), (0.011, 0.014, 0.011)), 0.006), s_cap(p, (-0.012, 0.056, -0.006), (0.010, 0.048, -0.012), 0.005), 0.004), (-0.03, 0, -0.03), (0.03, 0.115, 0.03), 0.0045).move(x, 0.05, -0.080))
    for k in range(3):
        en.append(Mesh([(-0.17 + 0.118 * k, 0.215, -0.071), (-0.07 + 0.118 * k, 0.215, -0.071), (-0.07 + 0.118 * k, 0.325, -0.013), (-0.17 + 0.118 * k, 0.325, -0.013)], [[0, 1, 2], [0, 2, 3]]))
    S.add(P(add(en).scale(1, 1, -1), -0.30, y0, -0.22), 'food', '#1c3a7a', '#12265a', (0.1, 1.5), shine=0.9, ink=0.7)
    G(add(fi).scale(1, 1, -1), -0.30, y0, -0.22, ink=0.6)
    G(add([ball(0.014, n=9).move(x, 0.357, 0) for x in (-0.2, 0, 0.2)] + [tube([(-0.2, 0.345, 0), (0.2, 0.345, 0)], 0.006, 5)] + [ball(0.018, n=9).move(a, 0.014, b) for a in (-0.17, 0.17) for b in (-0.06, 0.06)]), -0.30, y0, -0.22)
    hx = 0.32
    hd = pr.head(2, 5, 0.007)
    for m, n in hd:
        if n == 'lash':
            continue
        S.add(W(m.place((hx, y0 + 0.285, -0.20), (-1, 0, 0), (0, 1, 0), (0, 0, -1))), 'brass', *(SILVER if n == 'skin' else GOLD), (0.05,), shine=1.0, gloss=22)
    bu = lambda p: smax(smin(s_ell(p, (0, 0.06, 0), (0.135, 0.085, 0.075)), s_cap(p, (0, 0.10, 0), (0, 0.18, 0), 0.05, 0.045), 0.03), -(p[..., 1] - 0.012), 0.004)
    S.add(P(sdf(bu, (-0.15, 0, -0.09), (0.15, 0.2, 0.09), 0.009), hx, y0, -0.20), 'brass', *SILVER, (0.05,), shine=1.0, gloss=22)
    G(add([box(-0.15, 0.15, 0, 0.022, -0.09, 0.09, 0.005)] + [lathe([(0.082, 0.345), (0.088, 0.35), (0.090, 0.378), (0.085, 0.382)], 26, cap=False)] + [ball(0.010, n=8).move(np.sin(a) * 0.088, 0.392, np.cos(a) * 0.088) for a in np.linspace(0, 6.28, 11)[:-1]] + [tube([(np.sin(a) * 0.115, 0.105 - 0.02 * np.cos(a), 0.045 + 0.035 * np.cos(a)) for a in np.linspace(-1.3, 1.3, 11)], 0.007, 6)]), hx, y0, -0.20)
    S.add(P(add([ball(0.0085, n=8).move(np.sin(a) * 0.089, 0.364, np.cos(a) * 0.089) for a in np.linspace(-1.2, 1.2, 5)]), hx, y0, -0.20), 'glass', '#a81a14', p=(0.4,), shine=1.5, ink=0.6)
    horn = tube([(0, 0.05, 0), (0.06, 0.03, 0.02), (0.13, 0.04, 0.02), (0.20, 0.09, 0.0), (0.24, 0.16, -0.01)], [0.032, 0.030, 0.024, 0.014, 0.005], 14, smooth=5)
    S.add(P(horn, 0.68, y0 + 0.02, -0.17), 'hide', '#a4946e', '#5e5038', shine=0.8)
    G(add([lathe([(0.030, -0.01), (0.036, -0.008), (0.036, 0.012), (0.030, 0.014)], 14, cap=False).rot('z', 75).move(0.004, 0.049, 0)]), 0.68, y0 + 0.02, -0.17)
    for k in range(3):
        pr.jar(S, 0.74 + 0.085 * k, y0, RZ + 0.33, 'flask', 0.026, 0.11, ('#5a6a5e', '#6a5a3a', '#4a5a6a')[k], None, k, lid='cork', kindm='glass', glow=0.05)
    # ---- the grille, unlocked and swung wide to the left
    g, w, h = [], x1 - x0, y1 - y0
    for k in range(9):
        g.append(tube([(w * k / 8 * 0.98 + .01, 0, 0), (w * k / 8 * 0.98 + .01, h, 0)], 0.0085, 6))
    for y in (0.01, h * 0.34, h * 0.67, h - 0.01):
        g.append(box(0, w, y - 0.014, y + 0.014, -0.006, 0.006, 0.002))
    g += [rbox(0.10, 0.13, 0.03, 0.006).move(w - 0.06, h * 0.5, 0)]
    pr.iron(S, W(add(g).rot('y', 0).place((x0 - 0.02, y0, 0.055), (-0.34, 0, 0.94), (0, 1, 0), (0.94, 0, 0.34))), 0.15)
    # small lights set in the aumbry, and theirs on the gold
    for x in (x0 + 0.10, x1 - 0.10):
        pr.candle(S, x - (0.02 if x > 0 else -0.0), ym, RZ + 0.10, 0.06, 0.010, seed=int(x * 9) + 5)
    S.lamp((0.21, ym + 0.30, RZ - 0.10), '#ffcf96', 0.50, 0.12, 5, 0.8)
    S.lamp((0.10, y0 + 0.40, RZ - 0.10), '#ffcf96', 0.40, 0.12, 5, 0.8)


def credence(S, R):
    x0, x1, z0, z1, h = -0.70, 1.22, 6.36, 6.92, 1.04
    L = [box(x, x + 0.10, 0, h - 0.06, z, z + 0.10, 0.012, (1, 6, 1), 0.004, k, long='y') for k, (x, z) in enumerate(((x0 + .05, z0 + .04), (x1 - .15, z0 + .04), (x0 + .05, z1 - .12), (x1 - .15, z1 - .12)))]
    L += [box(x0 + .1, x1 - .1, 0.12, 0.20, z0 + .06, z0 + .12, 0.008), box(x0, x1, h - 0.06, h, z0, z1, 0.012, (10, 1, 3), 0.004, 9)]
    pr.wood(S, add(L), pr.OAK, 0.3)
    f = lambda x: z0 - 0.010 - 0.012 * np.sin(x * 21) - 0.006 * np.sin(x * 47)
    S.add(thick(grid(lambda u, v: (x0 + 0.02 + (x1 - x0 - .04) * u, h - 0.02 - v * 0.44 + 0.006 * np.sin(u * 40) * v, f(x0 + (x1 - x0) * u) - 0.010 * v), 90, 10, T=lambda u, v: (v * .44, u * 1.9, 0 * u)), 0.005), 'cloth', '#64201e', '#3e1414', (0, 220, 0.1, 0.12))
    fr = [tube([(x, h - 0.46 + 0.006 * np.sin((x - x0) / (x1 - x0) * 40), f(x) - 0.012), (x + 0.002, h - 0.50, f(x) - 0.012)], 0.0032, 4) for x in np.linspace(x0 + .04, x1 - .04, 90)]
    fr += [grid(lambda u, v, y=y: (x0 + 0.02 + (x1 - x0 - .04) * u, y + v * 0.022, f(x0 + (x1 - x0) * u) - 0.015), 80, 2) for y in (h - 0.445, h - 0.135)]
    S.add(add(fr), 'cloth', '#a8843e', None, (0, 260, 0, 0), ink=0.45)
    S.add(thick(grid(lambda u, v: (x0 - .02 + (x1 - x0 + .04) * u, np.where(v < .8, h + 0.006, h + 0.006 - (v - .8) * 0.62 - 0.012 * np.abs(np.sin(u * 75)) * (v > .98)), np.where(v < .8, z1 - (z1 - z0 + .03) * v / .8, z0 - 0.034 - 0.006 * np.sin(u * 33) * (v - .8) * 5)), 90, 14), 0.004), 'sheet', '#c8c0ac', '#9a8c74', (0, 0, 0, 0.25))
    y = h + 0.010
    G = lambda m, x, z, c=GOLD: S.add(m.move(x, y, z), 'brass', c[0], c[1], (0.05,), shine=0.9, gloss=22)
    # chalice under its veil's edge, paten, cruets on a dish, a bell, a folded corporal; two lights
    G(lathe([(0.062, 0), (0.066, 0.006), (0.048, 0.016), (0.014, 0.032), (0.011, 0.055), (0.022, 0.066), (0.022, 0.078), (0.011, 0.088), (0.012, 0.10), (0.030, 0.118), (0.047, 0.15), (0.052, 0.195), (0.049, 0.195), (0.043, 0.15), (0.0001, 0.12)], 28), 0.24, 6.60)
    G(lathe([(0.0001, 0.004), (0.05, 0.004), (0.075, 0.010), (0.077, 0.013), (0.05, 0.008), (0.0001, 0.008)], 28), 0.44, 6.52)
    G(lathe([(0.0001, 0), (0.10, 0.004), (0.115, 0.014), (0.10, 0.012), (0.0001, 0.008)], 28).scale(1.25, 1, 0.8), 0.74, 6.60, SILVER)
    for k, x in enumerate((0.69, 0.79)):
        pr.jar(S, x, y + 0.010, 6.60, 'jug', 0.032, 0.125, ('#7a1c18', '#7a8c92')[k], None, k + 3, kindm='glass', glow=0.10)
    G(add([lathe([(0.030, 0), (0.032, 0.004), (0.024, 0.030), (0.020, 0.050), (0.006, 0.060)], 18), tube([(0, 0.058, 0), (0, 0.115, 0)], [0.0055, 0.008], 8)]), 0.02, 6.50)
    pr.folded(S, -0.24, y, 6.60, 0.20, 0.16, 2, 5, 8, ('#c4bca8', '#b8b09c'))
    for x, sd in ((-0.52, 3), (1.06, 6)):
        G(lathe([(0.070, 0), (0.074, 0.012), (0.034, 0.030), (0.016, 0.055), (0.026, 0.075), (0.026, 0.09), (0.013, 0.105), (0.012, 0.19), (0.022, 0.205), (0.045, 0.215), (0.046, 0.225), (0.018, 0.222)], 22), x, 6.66)
        pr.candle(S, x, y + 0.222, 6.66, 0.20 + 0.03 * sd, 0.018, seed=sd)
        S.lamp((x, y + 0.60, 6.62), '#ffbc78', 1.25, 0.03, 6)
        S.glows.append(((x, y + 0.50 + 0.03 * sd, 6.64), 0.9, '#ffac5c', 0.18))


def crucifix(S, x, y, h):
    W = onwall('back', RX, RZ)
    pr.wood(S, W(add([box(x - 0.045, x + 0.045, y, y + h, 0.03, 0.075, 0.010, (1, 9, 1), 0.004, 3, long='y'), box(x - 0.36, x + 0.36, y + h * 0.66, y + h * 0.66 + 0.09, 0.028, 0.073, 0.010, (6, 1, 1), 0.004, 4)])), ('#4a3424', '#38291d'), 0.2)
    k = h / 0.9
    b = lambda p: smin(smin(smin(s_cap(p, (0, 0.60, 0), (0.0, 0.42, 0.004), 0.036, 0.027), s_cap(p, (0, 0.40, 0.004), (0.010, 0.10, -0.002), 0.025, 0.012), 0.02), s_ell(p, (-0.016, 0.700, 0.014), (0.026, 0.034, 0.029)), 0.012), smin(s_cap(p, (-0.02, 0.63, 0), (-0.225, 0.725, -0.006), 0.014, 0.009), s_cap(p, (0.02, 0.63, 0), (0.225, 0.725, -0.006), 0.014, 0.009), 0.004), 0.015)
    S.add(W(sdf(b, (-0.25, 0.07, -0.05), (0.25, 0.76, 0.06), 0.008).scale(k).move(x, y, 0.115)), 'food', '#b8a684', '#7e6a4a', (0.12, 0.6), ink=0.9)
    S.add(W(thick(grid(lambda u, v: (x + (u - .5) * 0.11 * k, y + (0.44 - 0.12 * v) * k + 0.008 * np.sin(u * 9), 0.115 + 0.030 * k * np.cos((u - .5) * 2.6) + 0.006), 12, 6), 0.004)), 'sheet', '#b4aa90', '#8a7e64')
    S.add(W(add([lathe([(0.052, 0), (0.060, 0.003), (0.060, 0.008), (0.052, 0.010)], 26, cap=False).rot('x', 90).move(x - 0.016 * k, y + 0.715 * k, 0.095)] + [ball(0.022, n=10).move(a, c, 0.055) for a, c in ((x, y + h + 0.012), (x - 0.372, y + h * .66 + .045), (x + 0.372, y + h * .66 + .045))])), 'brass', *GOLD, (0.05,), shine=0.8)
    S.add(W(add([tube([(x + a, y + b_, 0.128 + 0.012), (x + a * 1.02, y + b_ - l, 0.128 + 0.012)], [0.0045, 0.002], 5) for a, b_, l in ((0.030, 0.50 * k, 0.09), (-0.30, 0.70 * k, 0.05), (0.31, 0.70 * k, 0.06))])), 'food', '#6e1612', None, (0, 1.4), shine=0.6, ink=0.3)


def vestments(S, R):
    """four chasubles on wooden yokes, each its season's colour, heavy, falling in their own folds; the bands couched in gold"""
    W = onwall('left', RX, RZ)
    pr.wood(S, W(beam((2.55, 2.32, 0.06), (5.72, 2.32, 0.06), 0.05, 0.11, 0.010, 0.004, 5)), pr.OAK)
    yo = []
    for k, (z, c, c2) in enumerate(((3.05, '#3e2650', '#281834'), (3.78, '#6e1e1c', '#451312'), (4.50, '#26503a', '#183424'), (5.20, '#b4aa90', '#877c64'))):
        ph = R.random(3) * 6
        top, H = 2.12, 1.26 + 0.05 * R.random()
        # over the yoke: a slope from the neck out to its ends, then straight down under its own weight, gathered in pipes that open
        # toward a round hem
        prof = lambda v: np.interp(v, [0, .03, .08, .15, .30, .60, 1.0], [.085, .17, .29, .375, .375, .365, .385])
        PI = 5 + int(R.integers(2))
        def f(u, v, dz=0.0):
            s = (u - .5) * 2
            a_ = np.abs(s)
            x = s * prof(v)
            y = top - 0.20 * np.clip(a_ * prof(v) / .375, 0, 1) ** 1.25 * np.clip(1.6 - v * 1.2, 0, 1) - v * H * (1 - 0.20 * a_ ** 2.3)
            op_ = np.clip((v - .10) / .55, 0, 1) ** 0.8              # how far the pipes have opened
            t = s * PI * 1.5 + ph[0] + 0.25 * np.sin(v * 3 + ph[1])
            pipe = 1 - np.sqrt(np.sin(t) ** 2 + 0.02)
            pull = 0.018 * np.sin(np.arctan2(s, v + .12) * 11 + ph[2]) * np.exp(-((v - .16) / .13) ** 2)       # creases drawn from the neck
            zz = 0.045 + 0.105 * (1 - a_ ** 3) * np.interp(v, [0, .1, .3, 1], [.55, 1, .9, .75]) + 0.074 * op_ * pipe * (1 - 0.3 * a_) + pull
            x = x + 0.012 * op_ * np.sin(2 * t)
            return z + x, y + 0.012 * np.sin(t * 2) * (v > .97), zz + dz
        S.add(W(thick(grid(f, 130, 50, T=lambda u, v: (v * H, (u - .5) * .8, 0 * u)), 0.007)), 'cloth', c, c2, (0, 130, 0.1, 0.05), shine=0.18, gloss=6)
        b = []
        def band(path, w):        # a strip of orphrey laid along a path of (x, y) on the cloth
            P = smooth_path(np.c_[A(path, float), np.zeros(len(path))], 16)[:, :2]
            d = np.gradient(P, axis=0)
            d /= np.maximum(np.linalg.norm(d, axis=1), 1e-6)[:, None]
            n = np.stack([-d[:, 1], d[:, 0]], 1)
            q = np.stack([P + n * w * t for t in np.linspace(-1, 1, 9)], 1)
            vv = np.clip((top - q[..., 1]) / H, 0, 1)
            uu = np.clip(q[..., 0] / prof(vv) / 2 + .5, 0, 1)
            X, Y, Z = f(uu, vv, 0.016)
            V = np.stack([X, Y, Z], -1)
            m, nn = V.shape[:2]
            i = (np.arange(m - 1)[:, None] * nn + np.arange(nn - 1)[None]).ravel()
            T = np.stack([np.repeat(np.linspace(0, 1, m)[:, None], nn, 1), np.repeat(np.linspace(-1, 1, nn)[None] * w, m, 0), np.zeros((m, nn))], -1)
            b.append(Mesh(V.reshape(-1, 3), np.concatenate([np.stack([i, i + nn, i + nn + 1], 1), np.stack([i, i + nn + 1, i + 1], 1)]), T.reshape(-1, 3), crease=-1))
        band([(0, top - 0.46), (0, top - 0.8), (0, top - H + 0.02)], 0.036)
        band([(-0.17, top - 0.05), (-0.10, top - 0.26), (0, top - 0.46)], 0.026)
        band([(0.17, top - 0.05), (0.10, top - 0.26), (0, top - 0.46)], 0.026)
        S.add(W(add(b)), 'cloth', '#b08c42' if k != 3 else '#a07c34', '#6e5426', (0, 200, 0, 0), shine=0.4, ink=0.8)
        # devices worked where the bands meet
        q = np.linspace(0, 6.2832, 17)[:-1]
        X, Y, Z = f(A(.5), A(.46 / H), 0.024)
        S.add(W(add([plate(np.stack([np.cos(q) * .058, np.sin(q) * .058], 1), 0.006, 0.002).scale(1, 1, -1), plate([(-.010, -.045), (.010, -.045), (.010, -.010), (.045, -.010), (.045, .010), (.010, .010), (.010, .045), (-.010, .045), (-.010, .010), (-.045, .010), (-.045, -.010), (-.010, -.010)], 0.004).scale(1, 1, -1).move(0, 0, 0.004)]).move(float(X), float(Y), float(Z) + 0.004)), 'cloth', '#c09a4a', '#6e5426', (0, 240, 0, 0), shine=0.4)
        yo += [tube([(z - 0.40, top - 0.215, 0.045), (z - 0.20, top - 0.105, 0.040), (z, top + 0.035, 0.045), (z + 0.20, top - 0.105, 0.040), (z + 0.40, top - 0.215, 0.045)], [0.016, 0.022, 0.025, 0.022, 0.016], 9, smooth=4), tube([(z, 2.30, 0.10), (z, 2.22, 0.15), (z, top + 0.02, 0.15)], 0.012, 7, smooth=3), lathe([(0.013, 0), (0.012, 0.06), (0.018, 0.07)], 8).rot('x', 90).move(z, 2.31, 0.08)]
    pr.wood(S, W(add(yo)), pr.PALE, 0.4, 2)


def cope(S, R):
    """the great cope on its stand: half a circle of dark red, hung by its middle, the hood behind, the morse at the breast"""
    x, z, top = -1.42, 6.10, 1.72
    pr.wood(S, add([beam((x, 0, z), (x, top + 0.06, z), 0.055, 0.055, 0.01, 0.004, 3), beam((x - 0.28, 0.03, z), (x + 0.28, 0.03, z), 0.08, 0.06, 0.01, 0.004, 4), beam((x, 0.03, z - 0.26), (x, 0.03, z + 0.26), 0.08, 0.06, 0.01, 0.004, 5), tube([(x - 0.27, top - 0.09, z), (x, top + 0.02, z), (x + 0.27, top - 0.09, z)], [0.02, 0.028, 0.02], 9, smooth=5), ball(0.038, n=12).move(x, top + 0.10, z)]), pr.OAK, 0.3)
    # wrapped round the yoke, open down the front: a cone of folds from the shoulders to the floor
    def f(u, v):
        t = np.radians(-90 + 17) + u * np.radians(360 - 34)
        c, s = np.cos(t), np.sin(t)
        a = np.interp(v, [0, .06, .18, 1], [.10, .20, .30, .46])
        b = np.interp(v, [0, .06, .18, 1], [.08, .12, .16, .30])
        fo = 1 + 0.085 * np.sin(t * 11 + 0.6) * np.clip(v * 1.4 - .1, 0, 1) + 0.03 * np.sin(t * 5 + 1)
        return x + c * a * fo, top + 0.02 - v * 1.52 - 0.05 * np.abs(c) * np.clip(1 - v * 4, 0, 1), z + s * b * fo
    S.add(thick(grid(f, 150, 34, T=lambda u, v: (v * 1.5, u * 2.4, 0 * u)), 0.008), 'cloth', '#5a1a1e', '#381014', (0, 120, 0.1, 0.05), shine=0.2, gloss=6)
    for e in (0.0, 1.0):          # the orphrey down both front edges
        g = lambda u, v, e=e: f(np.clip(e + (0.030 * u if e == 0 else -0.030 * u), 0, 1), v)
        m = grid(g, 5, 34, T=lambda u, v: (v * 1.5, u * .1, 0 * u))
        m.V[:, 2] -= 0.007
        S.add(m, 'cloth', '#b08c42', '#6e5426', (0.0, 180, 0, 0), shine=0.4)
        S.add(add([ball(0.012, 0.012, 0.005, 9).move(*(A(g(A(.5), A(q))) - (0, 0, 0.010))) for q in np.linspace(0.12, 0.95, 9)]), 'glass', '#1c3a7a', p=(0.12,), shine=1.2, ink=0.7)
    S.add(add([plate(np.stack([np.cos(q := np.arange(8) / 8 * 6.2832 + .39) * .058, np.sin(q) * .050], 1), 0.014, 0.005).move(x, top - 0.13, z - 0.19)]), 'brass', *GOLD, (0.05,), shine=0.9)
    S.add(ball(0.017, 0.017, 0.010, 10).move(x, top - 0.13, z - 0.195), 'glass', '#a01814', p=(0.4,), shine=1.5)


def corner(S, R):
    # processional cross, a furled banner, tall lights in their floor stand
    x, z = -1.98, 6.78
    pr.wood(S, tube([(x + 0.03, 0, z), (x + 0.01, 1.2, z + 0.02), (x - 0.02, 2.42, z + 0.06)], 0.015, 8, smooth=3), ('#7a5c3a', '#5e4a34'), 0.2, 2)
    c = add([lathe([(0.018, 0), (0.030, 0.03), (0.038, 0.055), (0.030, 0.08), (0.016, 0.10)], 14), box(-0.015, 0.015, 0.09, 0.46, -0.008, 0.008, 0.003), box(-0.14, 0.14, 0.28, 0.31, -0.008, 0.008, 0.003)] + [ball(0.026, 0.026, 0.012, 10).move(a, b, 0) for a, b in ((0, 0.47), (-0.15, 0.295), (0.15, 0.295))] + [lathe([(0.052, 0), (0.060, 0.003), (0.060, 0.008), (0.052, 0.010)], 24, cap=False).rot('x', 90).move(0, 0.295, 0.004)])
    S.add(c.rot('y', 18).move(x - 0.02, 2.40, z + 0.06), 'brass', *GOLD, (0.05,), shine=0.9)
    S.add(ball(0.014, n=9).move(x - 0.02, 2.695, z + 0.045), 'glass', '#a01814', p=(0.5,), shine=1.5)
    x = -1.72
    pr.wood(S, tube([(x + 0.02, 0, z), (x, 2.7, z + 0.10)], 0.014, 8), ('#6a4c30', '#4e3c2a'), 0.2, 2)
    S.add(grid(lambda u, v: (x + np.cos(u * 6.2832) * (0.038 + 0.030 * np.sin(v * 3.1) + 0.010 * np.sin(u * 25 + v * 9)), 2.55 - v * 1.35, z + 0.09 - 0.04 * v + np.sin(u * 6.2832) * (0.038 + 0.026 * np.sin(v * 3.1) + 0.010 * np.sin(u * 25 + v * 9))), 60, 22, T=lambda u, v: (v * 1.35, u * .4, 0 * u)), 'cloth', '#4a2048', '#2e142e', (0, 160, 0.1, 0.05), shine=0.12)
    S.add(add([tube([(x + np.cos(a) * r, y + 0.006 * a, z + 0.07 + np.sin(a) * r) for a in np.linspace(0, 12.5, 26)], 0.006, 5) for y, r in ((2.0, .066), (1.55, .062))]), 'straw', '#a8843e', '#6e5426', ink=0.6)
    x0 = 1.42
    st = [box(x0, x0 + 0.62, 0.0, 0.07, 6.70, 6.92, 0.010, (6, 1, 2), 0.004, 4), box(x0, x0 + 0.62, 0.62, 0.66, 6.74, 6.90, 0.008, (6, 1, 2), 0.003, 5)] + [box(x0 + a, x0 + a + 0.05, 0.05, 0.64, 6.78, 6.85, 0.008) for a in (0.0, 0.57)]
    pr.wood(S, add(st), pr.OAK, 0.3)
    for k in range(4):
        x = x0 + 0.11 + 0.135 * k
        S.add(lathe([(0.022, 0.07), (0.021, 1.0), (0.020, 1.55 + 0.06 * (k % 3)), (0.012, 1.57 + 0.06 * (k % 3)), (0.004, 1.565 + 0.06 * (k % 3))], 14).move(x, 0, 6.82), 'food', '#c4b690', '#a08e64', (0.05, 0.8))
        S.add(add([rope([(x + np.cos(a) * 0.024, 0.75 + a * 0.013, 6.82 + np.sin(a) * 0.024) for a in np.linspace(0, 30, 60)], 0.0035, 0)]), 'plain', ('#7a1e1c', '#284a78', '#2c5a3c', '#7a1e1c')[k], ink=0.4)


def press(S, R):
    """the vestment press against the right wall: shallow drawers with brass drops, linen lying out on it"""
    x0, x1, z0, z1, h = RX - 0.78, RX - 0.03, 4.86, 6.50, 0.98
    P = [box(x0 + .02, x1, 0.06, h - 0.05, z0 + .02, z1 - .02, 0.008, (3, 5, 8), 0.003, 3, long='z'), box(x0 - .03, x1, h - 0.05, h, z0 - .03, z1 + .03, 0.014, (3, 1, 9), 0.004, 4, long='z'), box(x0 - .01, x1, 0, 0.08, z0 - .01, z1 + .01, 0.012, (3, 1, 9), 0.004, 5, long='z')]
    F, B = [], []
    n = 6
    for k in range(n):
        y = 0.105 + k * 0.136
        for j in range(2):
            a, b = z0 + 0.05 + j * (z1 - z0 - .1) / 2 + 0.006, z0 + 0.05 + (j + 1) * (z1 - z0 - .1) / 2 - 0.006
            out = 0.0 if (k, j) != (3, 0) else 0.13
            F.append(box(x0 - 0.004 - out, x0 + 0.02, y, y + 0.124, a, b, 0.006, (1, 1, 6), 0.002, k * 3 + j, long='z'))
            for z in (a + 0.17, b - 0.17):
                B += [lathe([(0.016, 0), (0.017, 0.004), (0.006, 0.008)], 12).rot('z', 90).move(x0 - 0.004 - out, y + 0.072, z), tube([(x0 - 0.012 - out, y + 0.070, z - 0.022), (x0 - 0.020 - out, y + 0.040, z - 0.020), (x0 - 0.022 - out, y + 0.032, z), (x0 - 0.020 - out, y + 0.040, z + 0.020), (x0 - 0.012 - out, y + 0.070, z + 0.022)], 0.0034, 6, smooth=3)]
    pr.wood(S, add(P), ('#4c3626', '#3a2c20'), 0.3)
    pr.wood(S, add(F), ('#5e4430', '#46362a'), 0.4)
    S.add(add(B), 'brass', *GOLD, (0.1,), shine=0.8, ink=0.8)
    S.add(thick(grid(lambda u, v: (x0 - 0.14 + 0.13 * u, 0.105 + 3 * 0.136 + 0.12 - 0.05 * v + 0.008 * np.sin(u * 9 + v * 4), z0 + 0.20 + 0.30 * v + 0.02 * np.sin(u * 5)), 10, 12), 0.004), 'sheet', '#c4bca8', '#988a70')
    pr.folded(S, RX - 0.40, h, 5.20, 0.40, 0.34, 4, 6, 92, ('#c4bca8', '#b8b09c', '#a89e88'))
    pr.folded(S, RX - 0.42, h, 5.72, 0.34, 0.30, 3, 9, 86, ('#58201e', '#28503a', '#3e2650'))
    # incense: the boat, a jar of grains, a hand-bell chime
    S.add(add([lathe([(0.045, 0), (0.048, 0.006), (0.018, 0.02), (0.014, 0.04), (0.05, 0.055), (0.075, 0.09), (0.070, 0.092), (0.0001, 0.06)], 22).scale(1.4, 1, 0.8)]).move(RX - 0.48, h, 6.12), 'brass', *SILVER, (0.05,), shine=0.9)
    pr.jar(S, RX - 0.26, h, 6.08, 'albarello', 0.06, 0.16, '#5e6a68', '#3a4644', 4, lid='cloth')
    pr.jar(S, RX - 0.28, h, 6.30, 'crock', 0.05, 0.12, '#6a4632', '#3e2a1e', 6, lid='wood')


def waxtable(S, R):
    x0, x1, z0, z1, h = 1.14, RX - 0.05, 3.42, 4.52, 0.84
    pr.table(S, x0, x1, z0, z1, h, 0.05, 6, 3, ('#6a4e34', '#54422f'), 0.075, 0.08)
    # a pan of coals on feet, the wax pot over it, gone smooth with drips
    bx, bz = 1.62, 3.98
    pr.iron(S, add([lathe([(0.0001, 0.05), (0.09, 0.055), (0.13, 0.09), (0.135, 0.12), (0.125, 0.12), (0.085, 0.07), (0.0001, 0.065)], 26, cap=False)] + [tube([(np.cos(a) * 0.10, 0.06, np.sin(a) * 0.10), (np.cos(a) * 0.135, 0.0, np.sin(a) * 0.135)], 0.010, 6) for a in (0.3, 2.4, 4.5)] + [tube([(np.cos(a) * 0.12, 0.11, np.sin(a) * 0.12), (np.cos(a) * 0.115, 0.165, np.sin(a) * 0.115)], 0.008, 6) for a in (1.0, 3.1, 5.2)]).move(bx, h, bz), 0.15)
    C = []
    for k in range(34):
        a, q, r = R.random() * 6.28, R.random() ** .6 * 0.10, 0.017 + 0.012 * R.random()
        m = ball(r, r * .8, r, 7, r * .4, k)
        m.crease = 0.9
        C.append(m.move(bx + np.cos(a) * q, h + 0.095 + 0.012 * R.random(), bz + np.sin(a) * q))
    S.add(add(C), 'ember', '#171214', '#6a645c', (0.55,), ink=0.7)
    S.add(add([lathe([(0.0001, 0.17), (0.07, 0.175), (0.115, 0.21), (0.128, 0.27), (0.110, 0.33), (0.098, 0.35), (0.115, 0.37), (0.108, 0.372), (0.09, 0.35), (0.10, 0.30)], 28, cap=False)] + [tube([(s * 0.105, 0.33, 0), (s * 0.155, 0.335, 0), (s * 0.155, 0.27, 0), (s * 0.125, 0.265, 0)], 0.008, 6, smooth=4) for s in (-1, 1)]).move(bx, h, bz), 'iron', '#5e5048', '#4e3022', (0.1, 26, 0.2), shine=0.4)
    S.add(lathe([(0.098, 0.338), (0.0001, 0.340)], 24, cap=False).move(bx, h, bz), 'food', '#c4b080', '#a08c58', (0.05, 2.0), shine=1.0, gloss=30, ink=0.6)
    dr = [tube([(bx + np.cos(a) * 0.112, h + 0.372, bz + np.sin(a) * 0.112), (bx + np.cos(a) * 0.120, h + 0.33, bz + np.sin(a) * 0.120), (bx + np.cos(a) * 0.131, h + 0.33 - l, bz + np.sin(a) * 0.131)], [0.010, 0.007, 0.010], 7, smooth=3) for a, l in ((-1.9, .08), (-1.3, .05), (-2.5, .11), (3.0, .06), (-0.7, .09))]
    S.add(add(dr), 'food', '#c4b690', '#a08e64', (0.05, 1.0), shine=0.4)
    S.lamp((bx, h + 0.14, bz), '#ff9a50', 0.70, 0.08, 5, 0.5)
    S.glows.append(((bx, h + 0.12, bz), 0.7, '#ff8a3c', 0.20))
    S.flames.append(air.smoke((bx, h + 0.38, bz), 0.07, 0.9, '#8a867e', 0.14, 4, 0.10))
    # the rack over the table: dipped pairs hung by their wicks, thinner and thicker as they were dipped
    W = onwall('right', RX, RZ)
    P = []
    for z in (3.36, 4.10):
        P += [tube([(RX, 1.98, z), (RX - 0.58, 2.02, z)], 0.016, 8), tube([(RX, 1.72, z), (RX - 0.34, 2.00, z)], 0.012, 7)]
    for x in (RX - 0.52, RX - 0.36, RX - 0.20):
        P.append(tube([(x, 2.035, 3.28), (x, 2.035, 4.18)], 0.0095, 7))
    pr.wood(S, add(P), pr.PALE, 0.4, 2)
    C, K = [], []
    for j, x in enumerate((RX - 0.52, RX - 0.36, RX - 0.20)):
        for z in np.arange(3.33, 4.16, 0.090):
            if R.random() < 0.14:
                continue
            r, L = 0.0125 + 0.004 * (j % 2) + 0.001 * R.random(), 0.25 + 0.04 * R.random() + 0.05 * (j == 1)
            for s in (-1, 1):
                e = (x + s * (0.012 + r), 2.02, z + 0.004 * R.normal())
                C.append(lathe([(0.0001, -L - .010), (r * 1.1, -L), (r, -L * .5), (r * .7, -0.05), (r * .25, -0.035)], 9).move(*e))
                K.append(tube([(x, 2.047, z), (e[0], 2.02, z), (e[0], 1.97, z)], 0.0016, 4))
    S.add(add(C), 'food', '#ece2c0', '#c4b48a', (0.05, 0.8), shine=0.4, ink=0.5)
    S.lamp((1.15, 1.75, 2.75), '#ffcf98', 0.42, 0.05, 4, 0.8)      # what the taper table's own lights throw up at them
    S.add(add(K), 'straw', '#a89c78', ink=0.3)
    # laid out: a dozen finished, a skein of wick, a knife, beeswax cakes
    S.add(add([lathe([(0.012, 0), (0.0115, 0.24), (0.004, 0.265)], 9).rot('z', 90).rot('y', 90 + R.normal() * 5).move(1.32 + 0.027 * k, h + 0.012 + 0.021 * (k % 4 == 3), 3.52) for k in range(8)]), 'food', '#c4b690', '#a08e64', (0.05, 0.8), shine=0.4)
    for k in range(3):
        S.add(roughen(rbox(0.14, 0.045, 0.10, 0.012, (3, 1, 2)), 0.004, 12, k).rot('y', 20 * k - 10).move(1.92 + 0.02 * k, h + 0.024 + 0.045 * k, 3.66), 'food', '#a8823a', '#7a5a26', (0.15, 0.9), shine=0.3)
    S.add(add([rope([(1.36 + np.cos(a) * (0.055 + .006 * np.sin(a * 1.7)), h + 0.010 + 0.0016 * a, 4.30 + np.sin(a) * 0.045) for a in np.linspace(0, 25, 80)], 0.0045, 0)]), 'straw', '#b4a884', '#8e805a', ink=0.5)


def small(S, R):
    # ---- the offertory chest, three locks, a slot in its lid
    x0, x1, z0, z1, h = -1.48, -0.78, 5.18, 5.62, 0.44
    P = [box(x0, x1, 0.03, h, z0, z1, 0.010, (7, 3, 4), 0.004, 3), box(x0 - .02, x1 + .02, h, h + 0.055, z0 - .02, z1 + .02, 0.014, (7, 1, 4), 0.004, 4), box(x0 - .02, x1 + .02, 0, 0.06, z0 - .02, z1 + .02, 0.012, (7, 1, 4), 0.004, 5)]
    pr.wood(S, add(P), pr.OAK, 0.3)
    I = []
    for x in (x0 + .07, (x0 + x1) / 2, x1 - .07):
        I += [box(x - .022, x + .022, 0.03, h + 0.0, z0 - .007, z0, 0.002), box(x - .022, x + .022, h + .054, h + .061, z0 - .024, z1 + .024, 0.002), box(x - .022, x + .022, h - 0.0, h + .058, z0 - .028, z0 - .02, 0.002), rbox(0.062, 0.078, 0.018, 0.005).move(x, h - 0.07, z0 - .014)]
        I += [ball(0.008, n=7).move(x, y, z0 - .009) for y in (0.10, 0.20, 0.29)]
        S.add(box(x - .004, x + .004, h - .092, h - .066, z0 - .0245, z0 - .0235), 'plain', '#050404', ink=0)
    pr.iron(S, add(I), 0.2)
    S.add(box(-1.20, -1.06, h + .0545, h + .0562, 5.39, 5.405), 'plain', '#050404', ink=0)
    # ---- censers on hooks beside the aumbry, one still warm
    for x, y, l, k in ((1.42, 2.02, 0.40, 1), (1.74, 2.12, 0.34, 2)):
        z = RZ - 0.16
        c = add([lathe([(0.034, 0), (0.038, 0.006), (0.018, 0.018), (0.030, 0.030), (0.066, 0.055), (0.074, 0.085), (0.070, 0.095)], 22), lathe([(0.076, 0.098), (0.072, 0.115), (0.050, 0.15), (0.046, 0.17), (0.054, 0.175), (0.040, 0.20), (0.016, 0.225), (0.010, 0.25), (0.0001, 0.265)], 6, crease=0.9)])
        c = add([c] + [chain((np.cos(a) * 0.072, 0.09, np.sin(a) * 0.072), (0, 0.27 + l, 0), 0.020, 0.0019) for a in (0.5, 2.6, 4.7)] + [lathe([(0.0001, 0.262 + l), (0.026, 0.265 + l), (0.022, 0.28 + l), (0.0001, 0.285 + l)], 12)])
        S.add(c.move(x, y, z), 'brass', *(GOLD if k == 1 else SILVER), (0.12,), shine=0.8, ink=0.8)
        pr.iron(S, tube([(x, y + 0.32 + l, RZ), (x, y + 0.31 + l, z), (x, y + 0.27 + l, z - 0.02), (x, y + 0.30 + l, z - 0.035)], 0.006, 6, smooth=3), 0.1)
    S.flames.append(air.smoke((1.42, 2.28, RZ - 0.17), 0.05, 1.5, '#9a968e', 0.22, 9, 0.06))
    # wax on the flags, a kneeler, a mat before the credence worn through where they stand
    S.add(thick(grid(lambda u, v: (-0.42 + 1.36 * u + 0.012 * np.sin(v * 9), 0.018 + 0.006 * np.sin(u * 14) * (np.abs(v - .5) > .42), 5.62 + 0.62 * v + 0.012 * np.sin(u * 13)), 40, 18, T=lambda u, v: (v * .62, u * 1.36, 0 * u)), 0.008), 'cloth', '#6a2a24', '#8e7a4e', (0.17, 130, 0.1, 0.30))
    rr = rng(3)
    S.add(add([lathe([(0.0001, 0.006), (0.012 + .014 * rr.random(), 0.004), (0.016 + .016 * rr.random(), 0)], 9, cap=False).move(1.0 + rr.normal() * .28, 0.012, 3.5 + rr.normal() * .5) for _ in range(26)]), 'food', '#b8a982', '#94845e', (0.05, 0.4), ink=0.5)


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
