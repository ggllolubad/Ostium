"""The Guesthouse inside, where travellers wait to be taken on. A low rubble-stone hall, the door behind us: the long table
down the middle with its benches and the supper on it, four of them at it; the great hearth at the end with a fowl on the
spit and boots drying; the stair up the left wall to the rooms, candlelight falling down it; cloaks on their pegs, a settle, a
dog. A lantern over the board. The Hosteller with his own lantern and the guest book."""
import sys
from base import *
import base, seats, seated_hands

NAME = 'guesthouse'
RX, RZ, RH = 3.2, 8.0, 2.7
FIRE = (0.4, 0.6, 7.8)
FOLK = True        # table_guesthouse.py: from over his board the drawn guests would lie flat, so they and their hands are left out
KEEPER = dict(p=(2.4, 0, 5.0), ppm=325, flip=False)
LAMPS = [(FIRE, 2.6), ((-0.1, 1.15, 3.5), 0.9), ((2.05, 1.0, 4.85), 0.6), ((-2.6, 3.0, 7.6), 0.6)]
TX0, TX1, TZ0, TZ1, TH = -0.8, 0.6, 2.0, 4.9, 0.76
HX0, HX1, HY = -0.75, 1.55, 1.42
SW = (-RX, -1.62, 5.0, RZ)       # the stair's hole in the floor above


def build():
    S = Scene(dict(cx=-0.05, cz=0.75, HZ=500, E=1.6, th=0.045 * np.sin(0.6)), 9191)
    R = rng(33)
    S.vig, S.expo = 0.55, 1.35
    S.focus = (0.0, 0.10)
    S.amb = (0.032, 0.032, 0.042)
    S.soot = (1.8, 3.4, 0.42)
    S.stains = [(0.4, 1.9, 7.4, 1.0, 0.65, '#0e0a08'), (0.4, 0, 6.8, 1.3, 0.5, '#15110e'), (0, 0, 3.4, 1.8, 0.35, '#231c16'), (-3.2, 0.2, 3.6, 1.4, 0.4, '#28241c'), (3.2, 0.2, 6.4, 1.2, 0.4, '#28241c'), (0, 2.7, 3.45, 0.8, 0.4, '#120e0b')]
    wn = shell.arch(0.8, 1.0, 'segment', 12, 6.5 - Z0, 0.95)
    # the hearth is let into the back wall
    wall(S, 'back', RX, RZ, RH + 2.8, 'rubble', 701, holes=[shell.arch(HX1 - HX0, HY + 0.12, 'rect', 4, (HX0 + HX1) / 2 + RX, -0.05), shell.arch(0.74, 1.95, 'rect', 4, -2.52 + RX, RH + 0.02)])
    wall(S, 'left', RX, RZ, RH + 2.8, 'rubble', 702)
    wall(S, 'right', RX, RZ, RH, 'rubble', 703, holes=[wn])
    W = onwall('right', RX, RZ)
    S.add(W(shell.dressing(wn + (Z0, 0), 0.14, 5, 0.03, 0.2)), 'stone', '#7e7464', '#6a6258', (0.6, 0.5, 0.4))
    pane(S, 'right', RX, RZ, wn, bars=(1, 1), k=0.45, depth=0.32, lead='diamond')
    floor(S, RX, RZ, 'flags', 31, ('#585044', '#484442'), dish=lambda x, y: -0.018 * np.exp(-((x - RX - 1.7) / 0.5) ** 2) - 0.014 * np.exp(-((x - RX + 2.1) / 0.5) ** 2))
    S.add(box(-RX - 1, RX + 1, -0.3, 7, Z0 - 0.5, Z0), 'plain', '#2a2622')
    S.add(box(-RX - 1, RX + 1, RH + 2.5, RH + 2.8, Z0 - 1, RZ + 1), 'plain', '#0e0b0a')
    S.add(box(SW[1] + 1.2, RX + 1, RH + 0.1, RH + 0.3, Z0 - 1, RZ + 1), 'plain', '#0e0b0a')
    S.add(box(-RX - 1, RX + 1, RH + 0.1, RH + 0.3, Z0 - 1, SW[2] - 0.9), 'plain', '#0e0b0a')
    ceiling(S, R)
    S.moon((-0.72, -0.5, -0.12), k=2.8, ang=0.02, n=8, haze=0.030, box=(-RX, RX, RZ))
    hearth(S, R)
    stair(S, R)
    board(S, R)
    guests(S)
    rightside(S, R)
    rest(S, R)
    pr.lantern(S, (-0.1, 2.06, 3.45), RH - 0.22, k=1.6, s=0.95, ry=16)
    S.lamp((0.6, 2.0, 0.2), '#a8b4d4', 0.45, 0.35, 5)
    keeper_shadow(S, KEEPER['p'], 1.70, 0.23)
    S.lamp((2.05, 1.05, 4.86), '#ffbc78', 0.75, 0.05, 5)        # his lantern (drawn with him)
    S.add(shell.cobweb((RX, RH - 0.25, RZ - 0.02), (-1, 0, 0), (0, -1, 0), 0.5, 3), 'plain', '#8a8a88', ink=0, shadow=False)
    return S


def ceiling(S, R):
    b1, n1 = shell.boards(2 * RX, SW[2] + 0.4, 0.22, 7, nails=0.5)
    b2, n2 = shell.boards(RX - SW[1], RZ - SW[2] + 0.6, 0.22, 8, nails=0.5)
    f1 = lambda m: m.place((-RX, RH, -0.4), (1, 0, 0), (0, 0, 1), (0, -1, 0))
    f2 = lambda m: m.place((SW[1], RH, SW[2]), (1, 0, 0), (0, 0, 1), (0, -1, 0))
    pr.wood(S, add([f1(b1), f2(b2)]), ('#6a5036', '#50402e'), 0.6)
    pr.iron(S, add([f1(n1), f2(n2)]), 0.2, ink=0.4)
    P = []
    for z in (1.15, 2.45, 3.75, 4.95, 6.2, 7.45):
        x0 = -RX if z < SW[2] else SW[1]
        P.append(beam((x0, RH - 0.03 - 0.10, z), (RX, RH - 0.03 - 0.10, z), 0.17, 0.20, 0.018, 0.010, int(R.integers(1e6)), seg=30, freq=3, bow=-0.012))
    P.append(beam((SW[1] - 0.06, RH - 0.11, SW[2] - 0.1), (SW[1] - 0.06, RH - 0.11, RZ), 0.15, 0.24, 0.016, 0.008, 5))
    pr.wood(S, add(P), pr.OAK, 0.35)


def hearth(S, R):
    g = STONES['grey']
    # ---- the fire's own chamber, sooted brick; jambs of dressed stone; a timber mantel; the breast going up
    zb = RZ + 0.48
    S.add(add([box(HX0 - .02, HX1 + .02, -0.02, HY + 0.6, zb, zb + 0.05), box(HX0 - .05, HX0, -0.02, HY + 0.5, RZ - 0.4, zb), box(HX1, HX1 + .05, -0.02, HY + 0.5, RZ - 0.4, zb), box(HX0 - .05, HX1 + .05, HY + 0.4, HY + 0.6, RZ - 0.4, zb)]), 'soot', '#241a15', '#120d0b', shine=0.05)
    a, b = shell.masonry(HX1 - HX0, HY + 0.3, 'brick', 31)
    f = ((HX0, 0, zb - 0.005), (1, 0, 0), (0, 1, 0), (0, 0, -1))
    S.add(a.place(*f), 'stone', '#5e3a2c', '#3c2820', (0, 0.4, 0.8))
    S.add(b.place(*f), 'mortar', '#2a201a')
    J = []
    for x0, x1 in ((HX0 - 0.36, HX0), (HX1, HX1 + 0.36)):
        y = 0.0
        k = 0
        while y < HY - 0.01:
            h = min(0.26 + 0.12 * R.random(), HY - y)
            if HY - y - h < 0.1:
                h = HY - y
            J.append(box(x0 + 0.004, x1 - 0.004, y + 0.004, y + h - 0.004, RZ - 0.44, RZ + 0.06, 0.018, (4, 3, 4), 0.006, int(R.integers(1e6))))
            y += h
            k += 1
    S.add(add(J), 'stone', '#7a7062', '#625a50', (0.7, 0.5, 0.7))
    for x, kx in ((HX0 - 0.18, 0), (HX1 + 0.18, 1)):
        q = plate([(0, 0), (0.26, 0), (0.25, -0.05), (0.16, -0.12), (0.10, -0.25), (0, -0.28)], 0.26, 0.014)
        S.add(roughen(q, 0.005, 7, kx).place((x - 0.13, HY, RZ - 0.44), (0, 0, -1), (0, 1, 0), (1, 0, 0)), 'stone', '#7a7062', '#625a50', (0.6, 0.5, 0.3))
    m = beam((HX0 - 0.46, HY + 0.13, RZ - 0.42), (HX1 + 0.46, HY + 0.13, RZ - 0.42), 0.46, 0.26, 0.022, 0.012, 77, seg=28, freq=3)
    pr.wood(S, m, ('#4a3624', '#33281e'), 0.2)
    sh = box(HX0 - 0.52, HX1 + 0.52, HY + 0.265, HY + 0.315, RZ - 0.70, RZ, 0.012, (14, 1, 3), 0.005, 8)
    pr.wood(S, sh, pr.WOOD, 0.2)
    w = HX1 - HX0 + 0.6
    a, b = shell.masonry(w, RH - HY - 0.3, 'grey', 715)
    f = ((HX0 - 0.3, HY + 0.31, RZ - 0.42), (1, 0, 0), (0, 1, 0), (0, 0, -1))
    S.add(a.place(*f), 'stone', *g[0], (0.6, 0.5, 0.7))
    S.add(b.place(*f), 'mortar', g[1])
    for x, s in ((HX0 - 0.3, -1), (HX1 + 0.3, 1)):
        S.add(box(min(x, x - s * .05), max(x, x - s * .05), HY + 0.31, RH, RZ - 0.42, RZ), 'stone', *g[0], (0.6, 0.5, 0))
    # what stands on the shelf: pewter, a crock, a candle stub, a carved pilgrim's badge-board
    ys = HY + 0.316
    for x, r in ((-0.72, .12), (-0.42, .10), (1.62, .11)):
        S.add(lathe([(0.0001, 0.004), (r * .6, 0.004), (r * .7, 0.014), (r, 0.020), (r * 1.02, 0.026), (r * .7, 0.020), (0.0001, 0.010)], 30, cap=False).rot('x', -80).move(x, ys + r, RZ - 0.47), 'iron', '#82868e', '#5a5a58', (0, 30, 0.2), shine=0.9, gloss=14)
    pr.jar(S, -0.12, ys, RZ - 0.56, 'jug', 0.065, 0.17, '#6a5236', '#4a3826', 4, glaze='#3a4630')
    pr.jar(S, 0.16, ys, RZ - 0.55, 'crock', 0.055, 0.13, '#7a6242', '#4a3424', 5, lid='wood')
    pr.candle(S, 0.52, ys, RZ - 0.58, 0.07, 0.015, lit=False, seed=6, dish='iron')
    pr.jar(S, 0.86, ys, RZ - 0.55, 'albarello', 0.05, 0.14, '#5e6a68', '#3a4644', 7, lid='cloth')
    pr.wood(S, box(1.08, 1.34, ys, ys + 0.20, RZ - 0.50, RZ - 0.47, 0.006, (3, 2, 1), 0.003, 9).rot('y', 0), pr.PALE, 0.2)
    # ---- hearthstone, andirons, logs, embers, the fire
    H = [box(HX0 - 0.30 + k * 0.725 + .004, HX0 - 0.30 + (k + 1) * 0.725 - .004, -0.03, 0.045, RZ - 1.25, RZ - 0.42, 0.014, (6, 1, 6), 0.005, k) for k in range(4)] + [box(HX0, HX1, -0.03, 0.04, RZ - 0.42, zb, 0.01, (8, 1, 4), 0.005, 9)]
    S.add(add(H), 'stone', '#6a6054', '#544c44', (0.2, 0.5, 0.5))
    I = []
    zf = RZ - 0.30
    for x in (HX0 + 0.34, HX1 - 0.34):
        I += [tube([(x, 0.04, zf - 0.02), (x, 0.52, zf - 0.02)], [0.020, 0.015], 8), lathe([(0.02, 0.50), (0.034, 0.53), (0.040, 0.56), (0.030, 0.60), (0.0001, 0.62)], 14).move(x, 0, zf - 0.02), tube([(x, 0.12, zf), (x, 0.12, zb - 0.06)], 0.014, 6), tube([(x - 0.13, 0.045, zf - 0.03), (x - 0.06, 0.11, zf - 0.02), (x, 0.14, zf - 0.02), (x + 0.06, 0.11, zf - 0.02), (x + 0.13, 0.045, zf - 0.03)], 0.014, 7, smooth=3), tube([(x, 0.42, zf - 0.02), (x, 0.41, zf - 0.08), (x, 0.445, zf - 0.095)], 0.010, 6, smooth=3)]
    I.append(tube([(HX0 + 0.05, 0.445, zf - 0.075), (HX1 + 0.02, 0.445, zf - 0.075), (HX1 + 0.06, 0.445, zf - 0.075), (HX1 + 0.06, 0.36, zf - 0.075), (HX1 + 0.14, 0.36, zf - 0.075)], 0.0085, 7))
    # the crane and the pot
    I += [tube([(HX0 + 0.06, 0.05, RZ - 0.02), (HX0 + 0.06, 1.34, RZ - 0.02)], 0.018, 8), tube([(HX0 + 0.06, 1.22, RZ - 0.02), (0.55, 1.20, RZ - 0.04)], 0.014, 7), tube([(HX0 + 0.06, 0.80, RZ - 0.02), (-0.15, 1.20, RZ - 0.04)], 0.010, 6), chain((0.42, 1.20, RZ - 0.04), (0.42, 1.02, RZ - 0.04), 0.045, 0.005)]
    I.append(tube([(0.42 + np.cos(t) * 0.17, 0.86 + np.sin(t) * 0.16, RZ - 0.04) for t in np.linspace(0, np.pi, 13)], 0.007, 6))
    pr.iron(S, add(I), 0.12)
    pr.iron(S, lathe([(0.0001, 0.60), (0.10, 0.61), (0.165, 0.67), (0.185, 0.76), (0.170, 0.84), (0.150, 0.865), (0.172, 0.885), (0.165, 0.89), (0.14, 0.865), (0.15, 0.80)], 28, cap=False).move(0.42, 0, RZ - 0.04), 0.1, ('#34363c', '#4a3428'))
    S.flames.append(air.smoke((0.42, 0.90, RZ - 0.04), 0.11, 0.85, '#8a857c', 0.22, 3, 0.10))
    L = []
    for k, (xa, ya, za, xb, yb, zb_, r) in enumerate(((-0.35, 0.17, 7.98, 1.18, 0.20, 8.06, .075), (-0.22, 0.17, 8.20, 1.06, 0.18, 8.18, .080), (-0.12, 0.31, 8.14, 0.96, 0.34, 8.02, .066), (0.02, 0.44, 8.16, 0.86, 0.30, 7.86, .052))):
        P = np.linspace(A((xa, ya, za)), A((xb, yb, zb_)), 9)
        L.append(roughen(tube(P, r * (1 + 0.08 * np.sin(np.arange(9) * 2 + k)), 13), 0.010, 9, k))
    S.add(add(L), 'ember', '#1c1512', '#4c443c', (-0.12,), ink=0.9)
    C = {0: [], 1: [], 2: []}
    for k in range(260):
        x, z = 0.4 + R.normal() * 0.42, 8.03 + R.normal() * 0.12
        if not (HX0 + .1 < x < HX1 - .1 and RZ - .25 < z < zb - .05):
            continue
        r = 0.018 + 0.022 * R.random()
        m = ball(r, r * .8, r, 7, r * .4, k)
        m.crease = 0.9
        e = np.exp(-((x - 0.4) / 0.45) ** 2)
        C[int(min(2, 3 * e * (0.4 + 0.8 * R.random())))].append(m.move(x, 0.05 + 0.06 * e * R.random() + r * .4, z))
    for k in C:
        S.add(add(C[k]), 'ember', '#171214', '#6a645c', (0.05 + 0.40 * k,), ink=0.7)
    S.flames.append(air.fire((HX0 + 0.22, HX1 - 0.22, 0.10, 1.05, RZ - 0.18, zb - 0.06), 9.0, 6.0, n=17, h=(0.34, 0.86), w=(0.07, 0.13)))
    S.flames.append(air.sparks((HX0 + 0.4, HX1 - 0.4, 0.4, 1.4, RZ - 0.1, zb - 0.1), 22, 8, size=0.7))
    for p, k in (((-0.05, 0.50, 7.90), 1.5), ((0.45, 0.58, 7.86), 1.7), ((0.95, 0.50, 7.90), 1.5)):
        S.lamp(p, '#ffa862', k, 0.14, 5)
    S.lamp((0.4, 0.42, 7.42), '#ff9a50', 0.45, 0.14, 4)
    S.glows.append(((0.4, 0.55, 7.9), 1.9, '#ff7c30', 0.15))
    # ---- the fowl on the spit, trussed, brown and wet; a pan under it for the fat
    fz = zf - 0.075
    leg = lambda p, k: smin(s_cap(p, (0.045, 0.005, k * .058), (0.150, 0.046, k * .050), 0.046, 0.021), s_cap(p, (0.150, 0.046, k * .050), (0.192, 0.066, k * .046), 0.013, 0.010), 0.012)
    wing = lambda p, k: smin(s_cap(p, (-0.085, 0.020, k * .078), (-0.010, -0.022, k * .092), 0.024, 0.019), s_cap(p, (-0.010, -0.022, k * .092), (-0.080, -0.036, k * .084), 0.017, 0.010), 0.008)
    fo = lambda p: smin(smin(smin(s_ell(p, (0, 0, 0), (0.135, 0.082, 0.086)), s_ell(p, (-0.055, 0.026, 0), (0.092, 0.078, 0.078)), 0.03), smin(leg(p, -1), leg(p, 1), 0.004), 0.010), smin(wing(p, -1), wing(p, 1), 0.004), 0.006) + .0012 * noise(p * 60, 2)
    fw = sdf(fo, (-0.18, -0.13, -0.13), (0.23, 0.13, 0.13), 0.008); tip = fw.V[fw.F].mean(1)[:, 0] > .166
    for k_, c in ((~tip, ('#a05c2a', '#582c12')), (tip, ('#c8b890', '#8a7450'))): g = Mesh(fw.V.copy(), fw.F[k_], crease=fw.crease); g.T = fw.T.copy(); S.add(g.scale(1.22).move(0.44, 0.445, fz), 'food', *c, (0.3, 2.0), shine=0.35, gloss=10)
    S.add(add([tube([(0.44 + x * 1.22, 0.445 + np.cos(a) * ry, fz + np.sin(a) * rz) for a in np.linspace(0, 6.283, 25)[:-1]], .004, 5, closed=True) for x, ry, rz in ((-.03, .128, .120), (.135, .085, .085))]), 'straw', '#6a5230', '#3e2c18', ink=.7)
    pr.iron(S, lathe([(0.0001, 0.012), (0.17, 0.012), (0.20, 0.045), (0.193, 0.047), (0.165, 0.018), (0.0001, 0.018)], 26, cap=False).scale(1.2, 1, 0.55).move(0.44, 0.05, fz - 0.03), 0.1)
    # ---- on hooks along the mantel: ladle, flesh-fork, skillet, gridiron; the bread peel leaning; logs in their stack
    T = []
    zz = RZ - 0.665
    hk = lambda x: T.append(tube([(x, HY + 0.10, zz + 0.02), (x, HY + 0.07, zz - 0.02), (x, HY + 0.03, zz - 0.022), (x + 0.008, HY + 0.02, zz - 0.034)], 0.0042, 6, smooth=3))
    for x in (HX0 - 0.20, HX0 + 0.14, HX1 + 0.20):      # (a skillet hung at HX1 - 0.16: it stood out behind the pilgrim's neck like a part of him)
        hk(x)
    y = HY + 0.03
    x = HX0 - 0.20
    T += [tube([(x, y, zz - .026), (x, y - 0.36, zz - .026), (x + .006, y - 0.42, zz - .04)], 0.006, 6, smooth=3), lathe([(0.0001, -0.03), (0.03, -0.025), (0.048, 0), (0.045, 0.001), (0.0001, -0.024)], 16).move(x + .006, y - 0.42, zz - .085)]
    x = HX0 + 0.14
    T += [tube([(x, y, zz - .026), (x, y - 0.32, zz - .026)], 0.006, 6)] + [tube([(x, y - 0.32, zz - .026), (x + s * 0.028, y - 0.345, zz - .028), (x + s * 0.028, y - 0.44, zz - .03)], [.006, .005, .002], 6, smooth=3) for s in (-1, 1)]
    x = HX1 + 0.20
    T += [tube([(x, y, zz - .026), (x, y - 0.18, zz - .026)], 0.007, 6)] + [tube([(x - 0.10 + 0.04 * k, y - 0.18, zz - .026), (x - 0.10 + 0.04 * k, y - 0.40, zz - .026)], 0.0045, 5) for k in range(6)] + [tube([(x - 0.10, q, zz - .026), (x + 0.10, q, zz - .026)], 0.006, 5) for q in (y - 0.18, y - 0.40)]
    pr.iron(S, add(T), 0.1)
    LG, k = [], 0
    for row in range(5):
        for j in range(5 - (row > 3)):
            r = 0.062 + 0.018 * R.random()
            m = tube(np.linspace((0, 0, 0), (0.012, 0, 0.5), 5), r * (1 + 0.05 * R.normal(size=5)), 15)
            m.T = np.where(np.abs(m.V[:, 2:] - 0.25) > 0.249, np.c_[0 * m.V[:, :1] + k * 3.7, np.hypot(m.V[:, 0], m.V[:, 1]) * 1.4, 0 * m.V[:, :1]], np.c_[m.V[:, 2], np.arctan2(m.V[:, 1], m.V[:, 0]) * r, 0 * m.V[:, 0] + k])
            LG.append(roughen(m, 0.004, 9, k).move(-1.50 + 0.158 * j + 0.075 * (row % 2) - 0.22, 0.075 + 0.142 * row, RZ - 0.56 + 0.05 * R.random()))
            k += 1
    pr.wood(S, add(LG), ('#8a6a46', '#5e4a34'), 0.6, 1.2)
    # boots drying, a trivet with its kettle
    f = lambda p: smax(smin(s_ell(p, (0, 0.038, -0.055), (0.040, 0.036, 0.098)), s_cap(p, (0, 0.05, 0.045), (0, 0.27, 0.055), 0.040, 0.050), 0.035), -s_cap(p, (0, 0.13, 0.05), (0, 0.33, 0.058), 0.030, 0.042), 0.006)
    b0 = sdf(f, (-0.065, -0.005, -0.17), (0.065, 0.30, 0.13), 0.010)
    B = []
    for x, z, a in ((-0.42, 6.58, 192), (-0.27, 6.62, 176), (1.12, 6.62, 168), (1.27, 6.56, 200)):
        B.append(b0.fresh().scale(1, 0.92 + 0.1 * R.random(), 1).rot('y', a).move(x, 0.012, z))
    S.add(add(B), 'leather', '#50351f', '#2e1e14', shine=0.35)
    kx, kz = 2.02, 7.32
    pr.iron(S, add([lathe([(0.0001, 0.16), (0.11, 0.165), (0.14, 0.21), (0.135, 0.28), (0.09, 0.335), (0.05, 0.345), (0.05, 0.36), (0.012, 0.37), (0.016, 0.39), (0.0001, 0.395)], 26, cap=False), tube([(-0.12, 0.25, 0), (-0.18, 0.29, 0), (-0.21, 0.35, 0)], [0.022, 0.015, 0.011], 8, smooth=3), tube([(np.cos(t) * 0.11, 0.33 + np.sin(t) * 0.13, 0) for t in np.linspace(0.1, 3.04, 12)], 0.007, 6)] + [tube([(np.cos(a) * 0.12, 0.155, np.sin(a) * 0.12), (np.cos(a) * 0.14, 0, np.sin(a) * 0.14)], 0.009, 6) for a in (0.5, 2.6, 4.7)] + [tube([(np.cos(a) * 0.12, 0.155, np.sin(a) * 0.12) for a in np.linspace(0, 6.28, 20)[:-1]], 0.008, 6, closed=True)]).move(kx, 0, kz), 0.12)


def stair(S, R):
    """up the left wall: solid treads let into a string, the newel and rail polished; through the hole a door stands open on light"""
    z0, z1, n = 4.05, 7.85, 12
    x0, x1 = -RX, -RX + 1.02
    rise, run = RH / n, (z1 - z0) / n
    T, Rz, F = [], [], []
    for k in range(n):
        y = rise * (k + 1)
        t = box(x0, x1 + 0.03, y - 0.045, y, z0 + run * k - 0.035, z0 + run * (k + 1) + 0.01, 0.012, (8, 1, 3), 0.004, k)
        t.V[:, 1] -= 0.016 * np.exp(-((t.V[:, 0] + RX - 0.55) / 0.22) ** 2) * (t.V[:, 1] > y - 0.02)
        T.append(t)
        Rz.append(box(x0, x1 - 0.03, y - rise, y - 0.04, z0 + run * k, z0 + run * k + 0.025, 0.004, (6, 1, 1), 0.003, k + 40))
    pf = [(z0 - 0.02, 0)] + [p for k in range(n) for p in ((z0 + run * k - 0.02, rise * (k + 1) - 0.045), (z0 + run * (k + 1) - 0.02, rise * (k + 1) - 0.045))] + [(z1, RH - 0.40), (z0 + 0.62, 0)]
    st = plate(pf, 0.055, 0.006)
    roughen(st, 0.003, 5, 3)
    d = np.degrees(np.arctan2(RH, z1 - z0))
    c_, s_ = np.cos(np.radians(d)), np.sin(np.radians(d))
    st.T = np.stack([st.V[:, 0] * c_ + st.V[:, 1] * s_, -st.V[:, 0] * s_ + st.V[:, 1] * c_, st.V[:, 2]], 1)
    F.append(st.place((x1, 0, 0), (0, 0, 1), (0, 1, 0), (-1, 0, 0)))
    pr.wood(S, add(T), ('#74563a', '#584532'), 0.4, worn=0.8)
    pr.wood(S, add(Rz), ('#4c3826', '#3a2d22'), 0.4)
    pr.wood(S, add(F), ('#5e4530', '#48382a'), 0.2)
    # boards closing the space under it, a little door with a latch
    zz = z0 + 0.95
    U = []
    while zz < 7.4:
        w = 0.17 + 0.05 * R.random()
        yt = (zz - z0) / (z1 - z0) * RH - 0.34
        U.append(box(x1 - 0.075, x1 - 0.05, 0.01, yt, zz + .002, zz + w - .002, 0.005, (1, 10, 2), 0.004, int(zz * 90), long='y'))
        zz += w
    pr.wood(S, add(U), ('#54402c', '#43362a'), 0.6)
    pr.iron(S, add([box(x1 - 0.052, x1 - 0.044, y - .016, y + .016, 6.30, 6.82, 0.002) for y in (0.35, 1.05)] + [rbox(0.02, 0.10, 0.03, 0.004).move(x1 - 0.04, 0.72, 6.28)]), 0.2)
    P = [box(x1 - 0.055, x1 + 0.055, 0, 1.12, z0 - 0.12, z0 - 0.01, 0.012, (1, 8, 1), 0.004, 5, long='y'), ball(0.062, n=16).move(x1, 1.17, z0 - 0.065), lathe([(0.05, 1.11), (0.06, 1.12), (0.04, 1.135)], 14).move(x1, 0, z0 - 0.065)]
    a, b = A((x1, 0.98, z0 - 0.04)), A((x1, RH + 0.92, z1 + 0.1))
    P.append(beam(a, b, 0.055, 0.065, 0.022, 0.003, 6, up=(0, 1, 0), seg=20))
    for k in range(n):
        z = z0 + run * (k + .5)
        P.append(lathe([(0.016, 0), (0.022, 0.05), (0.013, 0.12), (0.024, 0.38), (0.013, 0.62), (0.020, 0.70), (0.015, 0.86)], 10).move(x1, rise * (k + 1), z))
    pr.wood(S, add(P), ('#6e5034', '#54402c'), 0.4, worn=0.8)
    # above: the storey's wall and the open door, the room behind it lit
    S.add(add([box(-RX, SW[1] + 1.2, RH + 2.4, RH + 2.5, SW[2] - 1, RZ)]), 'wood', '#3a2c20')
    S.add(box(SW[1] + 1.1, SW[1] + 1.2, RH, RH + 2.5, SW[2] - 1, RZ), 'plaster', '#8a7c62', '#5e4c34', (0.1, 0))
    S.add(box(-RX, SW[1] + 1.2, RH, RH + 2.5, SW[2] - 1, SW[2] - 0.9), 'plaster', '#8a7c62', '#5e4c34', (0.1, 0))
    dx0, dx1 = -2.89, -2.15
    pr.wood(S, add([beam((dx0 - .05, RH, RZ - .02), (dx0 - .05, RH + 2.0, RZ - .02), 0.10, 0.10, 0.012, 0.005, 3, up=(0, 0, 1)), beam((dx1 + .05, RH, RZ - .02), (dx1 + .05, RH + 2.0, RZ - .02), 0.10, 0.10, 0.012, 0.005, 4, up=(0, 0, 1)), beam((dx0 - .12, RH + 2.0, RZ - .02), (dx1 + .12, RH + 2.0, RZ - .02), 0.10, 0.12, 0.012, 0.005, 5)]), pr.OAK)
    S.add(box(-3.4, -1.6, RH - 0.1, RH + 2.4, RZ + 1.8, RZ + 1.9), 'plaster', '#a89878', '#6e5a40', (0.05, 0))
    S.add(add([box(-3.4, -3.3, RH - .1, RH + 2.4, RZ + .5, RZ + 1.9), box(-1.7, -1.6, RH - .1, RH + 2.4, RZ + .5, RZ + 1.9), box(-3.4, -1.6, RH + 2.3, RH + 2.4, RZ + .5, RZ + 1.9), box(-3.4, -1.6, RH - .1, RH, RZ, RZ + 1.9)]), 'plaster', '#94866a', '#5e4c34', (0.05, 0))
    S.lamp((-2.45, RH + 1.15, RZ + 0.85), '#ffb468', 2.6, 0.10, 6, 0.30)
    S.glows.append(((-2.5, RH + 0.7, RZ + 0.4), 1.0, '#ffa850', 0.14))


def board(S, R):
    pr.table(S, TX0, TX1, TZ0, TZ1, TH, 0.065, 17, 4, ('#6a4c32', '#52402e'), 0.095, 0.14, overhang=0, worn=1.0) if False else None
    P = []
    w = (TX1 - TX0) / 4
    for k in range(4):
        m = box(TX0 + k * w + .002, TX0 + (k + 1) * w - .002, TH - 0.065, TH + (R.random() - .5) * .003, TZ0 + 0.02 * R.random(), TZ1 + 0.02 * R.random(), 0.009, (4, 1, 24), 0.0035, int(R.integers(1e6)), 5, long='z')
        P.append(m)
    pr.wood(S, add(P), ('#745537', '#59452f'), 0.35, worn=0.45)
    L = []
    for z in (TZ0 + 0.32, TZ1 - 0.32):          # trestles, a long rail keyed through them
        for s in (-1, 1):
            L.append(beam((-0.1 + s * 0.46, 0.05, z), (-0.1 + s * 0.30, TH - 0.12, z), 0.08, 0.09, 0.012, 0.005, 4 + s))
        L += [beam((TX0 + 0.10, TH - 0.10, z), (TX1 - 0.10, TH - 0.10, z), 0.09, 0.08, 0.012, 0.004, 7), beam((TX0 + 0.12, 0.045, z), (TX1 - 0.12, 0.045, z), 0.10, 0.09, 0.012, 0.005, 8)]
    L.append(beam((-0.1, 0.34, TZ0 + 0.18), (-0.1, 0.34, TZ1 - 0.18), 0.06, 0.12, 0.012, 0.005, 9))
    for bx in (TX0 - 0.36, TX1 + 0.36):          # a bench is pushed in when people sit at it: a hand's breadth between its edge and the board's
        b = box(bx - 0.16, bx + 0.16, 0.40, 0.455, 2.64, TZ1 - 0.05, 0.014, (2, 1, 20), 0.005, int(abs(bx) * 90), long='z')
        L.append(b)
        for z in (2.86, TZ1 - 0.4):
            for s in (-1, 1):
                L.append(beam((bx + s * 0.17, 0, z), (bx + s * 0.08, 0.41, z), 0.05, 0.05, 0.010, 0.004, 3))
    pr.wood(S, add(L), pr.WOOD, 0.4)
    # rings left by wet mugs, burns, a name cut into the edge
    rr = rng(9)
    M = [tube([(x + np.cos(a) * r, TH + 0.0025, z + np.sin(a) * r) for a in np.linspace(0, 5.2 + rr.random(), 20)], 0.0013, 4) for x, z, r in ((-0.10, 2.62, .040), (0.40, 3.40, .040), (-0.62, 3.55, .040))]
    S.add(add(M), 'plain', '#4e3220', ink=0, shadow=False)
    h = TH + 0.002
    B = lambda x, z, k, c=('#6e5236', '#4a3624'): (pr.jar(S, x, h, z, 'bowl', 0.085, 0.062, c[0], c[1], k), S.add(lathe([(0.0001, 0.046), (0.05, 0.046), (0.074, 0.044)], 18, wear=0.003, seed=k, cap=False).move(x, h, z), 'food', ('#7a5228', '#6a5a2c')[k % 2], '#4a3018', (0.4, 1.6), shine=0.8, ink=0.7), pr.wood(S, add([tube([(x + 0.02, h + 0.05, z), (x + 0.09, h + 0.085, z - 0.03), (x + 0.16, h + 0.115, z - 0.06)], [0.008, 0.0055, 0.007], 7, smooth=3)]), pr.PALE, 0.3, 3))
    B(-0.33, 3.09, 1); B(0.20, 2.42, 2); B(-0.28, 4.33, 3); B(0.10, 4.56, 4); B(0.33, 3.72, 5)
    for x, z in ((-0.33, 3.09), (0.10, 4.56)):        # the sleeper's has gone cold
        S.flames.append(air.smoke((x, h + 0.05, z), 0.045, 0.34, '#b0aaa0', 0.26, int(z * 9), 0.05))
    # staved mugs, a pewter can
    for x, z, k in ((0.34, 3.24, 1), (-0.13, 4.02, 2), (-0.46, 3.74, 3), (-0.46, 4.74, 4)):
        if k == 3:
            S.add(add([lathe([(0.048, 0), (0.052, 0.006), (0.045, 0.02), (0.040, 0.10), (0.046, 0.145), (0.042, 0.145), (0.036, 0.09), (0.0001, 0.02)], 22), tube([(0.040, 0.125, 0), (0.085, 0.12, 0), (0.085, 0.045, 0), (0.042, 0.035, 0)], 0.006, 7, smooth=4)]).rot('y', 40).move(x, h, z), 'iron', '#7c8088', '#5a5a58', (0, 30, 0.2), shine=0.9, gloss=14)
            continue
        a, b, ri = pr.tub(0, 0, 0, 0.052, 0.135, 0.92, 9, k, 0.010)
        q = 60 * k
        pr.wood(S, add([a, tube([(0.052, 0.115, 0), (0.092, 0.112, 0), (0.092, 0.040, 0), (0.050, 0.034, 0)], [0.008, 0.009, 0.009, 0.008], 8, smooth=4)]).rot('y', q).move(x, h, z), pr.PALE, 0.5, 2)
        pr.iron(S, b.rot('y', q).move(x, h, z), 0.1, ink=0.7)
        S.add(lathe([(ri * 0.98, 0.118), (0.0001, 0.124)], 16, wear=0.002, cap=False).move(x, h, z), 'food', '#b0a078', '#8a7448', (0.3, 0.8), ink=0.6)
    pr.jar(S, -0.06, h, 4.30, 'jug', 0.095, 0.25, '#7a5636', '#523620', 7, glaze='#3a4630', ry=150)
    # bread on its board, the knife in it, a heel torn off; cheese; a dish of onions; salt
    pr.wood(S, box(-0.26, 0.22, h, h + 0.022, 3.12, 3.38, 0.008, (5, 1, 3), 0.003, 5), pr.PALE, 0.2)
    cut_loaf(S, (-0.075, h + 0.022, 3.26))
    pr.loaf(S, 0.16, h + 0.022, 3.30, 0.052, 6, 60, 1.0)
    S.add(plate([(0, -0.010), (0.17, -0.012), (0.20, 0.004), (0.17, 0.012), (0, 0.012)], 0.003, 0.001).rot('x', 90).rot('y', -8).move(0.05, h + 0.029, 3.16), 'iron', '#9298a4', '#56443a', (0, 60, 0.3), shine=1.4, gloss=22)
    pr.wood(S, tube([(0.055, h + 0.031, 3.16), (-0.045, h + 0.031, 3.148)], 0.009, 7), pr.OAK)
    pr.cheese(S, 0.16, h, 4.02, 0.10, 0.075, 3)
    for k in range(4):
        S.add(pr.onion(0.030, k).rot('z', 60 * k).move(0.30 + 0.055 * (k % 2), h + 0.028, 4.88 - 0.2 + 0.05 * (k // 2)), 'food', '#8e5a30', '#5e3018', (0.18, 1.2), shine=0.5)
    pr.candle(S, -0.08, h, 3.58, 0.12, 0.019, seed=11, k=1.15, dish='iron')
    rr = rng(3)
    S.add(add([ball(0.004 + .004 * rr.random(), n=5).move(-0.02 + rr.normal() * .20, h + .003, 3.25 + rr.normal() * .16) for _ in range(50)]), 'food', '#a07844', '#6a4a28', ink=0.3)


def cut_loaf(S, o):
    """a household loaf, slashed before the oven, one end cut off and the slice fallen before it: dark crust, pale crumb"""
    def f(p):
        d = s_ell(p, (0, .046, 0), (.150, .062, .092)) + .0030 * noise(p * 34, 3)
        for k in range(4): x = -.095 + k * .052; d = smax(d, -s_cap(p, (x - .016, .118, -.055), (x + .022, .118, .050), .0165), .007)
        return smax(d, p[..., 0] + .25 * p[..., 2] - .078 - .003 * noise(p * 110, 5), .002)
    m = sdf(f, (-.17, -.02, -.11), (.13, .12, .11), .0042); m.V[:, 1] = np.maximum(m.V[:, 1], 0); q = m.V[m.F].mean(1); cr = (q[:, 0] + .25 * q[:, 2] > .070) & (q[:, 1] > .008) & (((q[:, 1] - .046) / .054) ** 2 + (q[:, 2] / .084) ** 2 < .80)
    sl = np.zeros(len(q), bool)
    for k in range(4): x = -.095 + k * .052; sl |= (np.abs(q[:, 0] - x - .35 * q[:, 2]) < .013) & (q[:, 1] > .088) & (np.abs(q[:, 2]) < .06)
    t = rbox(.016, .088, .150, .007, (2, 5, 7), .004, 4); t.V[:, 1] *= 1 - .9 * (t.V[:, 2] / .150) ** 2; t = t.rot('z', 78).rot('y', 12)
    t.V[:, 1] -= t.V[:, 1].min(); S.add(t.move(o[0] + .165, o[1] + .001, o[2] - .055), 'food', '#c4a472', '#8e6e44', (.25, 1.6), shine=.04, ink=.8)
    for k_, c in ((~cr & ~sl, ('#8a5a30', '#4e2f18')), (cr, ('#ceb482', '#a68a5a')), (sl & ~cr, ('#b98a52', '#8a5e34'))):
        if k_.any(): g = Mesh(m.V.copy(), m.F[k_], crease=-1); g.T = m.T.copy(); S.add(g.rot('y', 36).move(*o), 'food', *c, (.25, 1.6), shine=.05, ink=.8)


def guests(S):
    """planned in seats.py, bodies in folk/, hands and shadows in seated_hands.py"""
    if not FOLK: return
    k = {'soldier': .50, 'boy': .50, 'woman': .62, 'pilgrim': .62}
    seated_hands.supper(S, {w: (v * 1.06, v * .92, v * .80) for w, v in k.items()})


def rightside(S, R):
    W = onwall('right', RX, RZ)
    pr.wood(S, W(beam((3.30, 1.78, 0.03), (5.55, 1.78, 0.03), 0.05, 0.11, 0.010, 0.004, 5)), pr.OAK)
    pg = []
    for k, z in enumerate((3.45, 3.92, 4.42, 4.92, 5.40)):
        pg.append(lathe([(0.012, 0), (0.011, 0.09), (0.019, 0.105), (0.015, 0.12)], 9).rot('x', 90).rot('x', -8).move(z, 1.79, 0.05))
    pr.wood(S, W(add(pg)), pr.PALE, 0.4)
    # cloaks: each hung by its collar, wet at the hem, its folds pulled to the peg; a hat over one
    for z, c, ln, ph in ((3.92, '#3a4434', 1.28, 1.0), (4.42, '#54352b', 1.16, 2.2), (5.40, '#403a48', 1.08, 3.4)):
        def f(u, v, z=z, ln=ln, ph=ph):
            s = (u - .5) * 2
            w = np.interp(v, [0, .05, .16, .5, 1], [.05, .09, .17, .235, .27])
            fo = 0.035 * np.sin(u * 22 + ph + 1.2 * np.sin(v * 2 + ph)) * np.clip(v * 1.6, 0.1, 1) + 0.02 * np.sin(u * 9 + ph * 2)
            return z + s * w + 0.02 * np.sin(v * 4 + ph), 1.80 - v * ln + 0.035 * np.sin(u * 14 + ph) * (v > .97) - 0.05 * np.abs(s) * np.clip(1 - v * 3, 0, 1), 0.085 + 0.06 * (1 - s * s) * np.clip(v * 3, .4, 1) + fo
        S.add(W(thick(grid(f, 56, 34, T=lambda u, v: (v * 1.2, u * .8, 0 * u)), 0.008)), 'cloth', c, None, (0, 170, 0.1, 0.16))
        hd = lambda p: np.abs(smin(s_ell(p, (0, 0, 0), (0.115, 0.15, 0.075)), s_ell(p, (0, -0.11, 0.01), (0.14, 0.08, 0.075)), 0.04)) - 0.006
        S.add(W(sdf(hd, (-0.17, -0.21, -0.02), (0.17, 0.17, 0.10), 0.012).move(z, 1.68, 0.115)), 'cloth', c, None, (0, 170, 0.1, 0.12), ink=0.9)
    # a pack with its blanket roll, a coil of rope, a broad hat
    p = rbox(0.36, 0.42, 0.18, 0.06, (6, 7, 3), 0.014, 5, 5, crease=0.3)
    S.add(W(p.move(4.92, 1.42, 0.12)), 'leather', '#6a4a2e', '#46301f')
    S.add(W(add([box(4.78, 4.81, 1.22, 1.64, 0.205, 0.222, 0.004, long='y'), box(5.03, 5.06, 1.22, 1.64, 0.205, 0.222, 0.004, long='y'), tube([(4.80, 1.62, 0.10), (4.86, 1.77, 0.10), (4.98, 1.77, 0.10), (5.04, 1.62, 0.10)], 0.010, 6, smooth=4)])), 'leather', '#3e281a')
    S.add(W(tube([(4.70, 1.68, 0.15), (4.92, 1.685, 0.15), (5.14, 1.68, 0.15)], 0.058, 14)), 'cloth', '#5e5a4a', '#8a7a58', (0.06, 170, 0, 0.1))
    S.add(W(add([rope([(3.45 + np.cos(t) * (0.10 + 0.010 * np.sin(t * .7)), 1.62 - (0.16 + .012 * np.cos(t * .4)) * np.sin(t), 0.07 + 0.02 * np.sin(t * 1.3)) for t in np.linspace(0, 6.28 * 4, 60)], 0.011, 1)])), 'straw', '#8e7a50', '#5e4e34')
    # against the wall: sacks, a sword in its scabbard leaning, a crossed staff
    pr.sack(S, RX - 0.40, 0, 4.02, 0.50, 0.23, 5, 0)
    pr.sack(S, RX - 0.36, 0, 5.62, 0.44, 0.22, 7, 50, ('#6e5c42', '#4a3d2c'), slump=0.2)
    pr.wood(S, tube([(RX - 0.50, 0, 4.50), (RX - 0.24, 0.9, 4.60), (RX - 0.05, 1.62, 4.68)], 0.015, 8, smooth=3), ('#7a5c3a', '#5e4a34'), 0.2, 2)
    # ---- the settle by the fire, high-backed; the dog; somebody's lute
    x0, x1, z0, z1 = 1.98, 3.02, 6.30, 6.80
    P = [box(x0, x1, 0.40, 0.45, z0, z1, 0.010, (8, 1, 3), 0.004, 3), box(x0 + .02, x1 - .02, 0.03, 0.40, z0 + .05, z0 + .08, 0.006, (6, 3, 1), 0.003, 4)]
    for x in (x0, x1 - 0.05):
        P += [box(x, x + 0.05, 0, 1.42, z1 - 0.05, z1 + 0.02, 0.010, (1, 9, 1), 0.004, int(x * 9), long='y'), plate([(0, 0), (0.45, 0), (0.45, 0.72), (0.38, 0.78), (0.20, 0.76), (0.06, 0.95), (0, 1.40)], 0.045, 0.008).place((x, 0, z1), (0, 0, -1), (0, 1, 0), (1, 0, 0))]
    for k in range(5):
        a = x0 + .05 + k * (x1 - x0 - .1) / 5
        P.append(box(a + .002, a + (x1 - x0 - .1) / 5 - .002, 0.46, 1.36, z1 - 0.03, z1 - 0.008, 0.005, (2, 8, 1), 0.003, k + 60, long='y'))
    P.append(box(x0 - .01, x1 + .01, 1.36, 1.43, z1 - 0.05, z1 + 0.03, 0.014, (8, 1, 1), 0.003, 70))
    pr.wood(S, add(P), pr.WOOD, 0.4, worn=0.4)
    S.add(rbox(0.44, 0.09, 0.36, 0.04, (7, 2, 5), 0.008, 3, 6, crease=0.2).move(x0 + 0.33, 0.49, z0 + 0.24), 'cloth', '#5c2a22', '#8a7448', (0.06, 170, 0, 0.12))


def rest(S, R):
    # the dog, flat out before the fire
    def f(p):
        d = smin(s_ell(p, (0.02, 0.095, 0), (0.24, 0.095, 0.12)), s_ell(p, (0.22, 0.10, 0.0), (0.14, 0.10, 0.13)), 0.06)
        d = smin(d, s_cap(p, (-0.20, 0.10, 0), (-0.33, 0.075, -0.02), 0.075, 0.055), 0.05)
        d = smin(d, s_ell(p, (-0.40, 0.068, -0.035), (0.085, 0.058, 0.060)), 0.03)
        d = smin(d, s_cap(p, (-0.44, 0.052, -0.04), (-0.535, 0.036, -0.05), 0.036, 0.026), 0.02)
        for s in (-1, 1):
            d = smin(d, s_cap(p, (-0.375, 0.105, -0.035 + s * 0.050), (-0.375, 0.050, -0.035 + s * 0.082), 0.024, 0.014), 0.012)
        d = smin(d, s_cap(p, (-0.14, 0.05, -0.09), (-0.32, 0.022, -0.17), 0.034, 0.022), 0.02)
        d = smin(d, s_cap(p, (-0.10, 0.05, -0.10), (-0.24, 0.022, -0.21), 0.034, 0.022), 0.02)
        d = smin(d, s_cap(p, (0.24, 0.05, -0.10), (0.06, 0.024, -0.20), 0.045, 0.022), 0.02)
        for a, b in (((0.34, 0.05, 0.02), (0.44, 0.022, -0.06)), ((0.44, 0.022, -0.06), (0.42, 0.018, -0.18))):
            d = smin(d, s_cap(p, a, b, 0.024, 0.014), 0.015)
        return np.maximum(d, -p[..., 1])
    m = sdf(f, (-0.6, -0.02, -0.27), (0.52, 0.24, 0.17), 0.013)
    m.T = np.stack([m.V[:, 0], m.V[:, 1], m.V[:, 2]], 1)
    S.add(m.rot('y', 14).move(-1.22, 0, 6.12), 'fur', '#7a6246', '#4a3826')
    # a pail, a broom, rushes, a bone
    pr.bucket(S, -1.72, 0, 3.62, 0.16, 0.28, 8, bail=True)
    rr = rng(2)
    st = []
    for k in range(190):
        x, z = (rr.random() - .5) * 5.8, 2.4 + rr.random() * 4.6
        a, L = rr.random() * 3.14, 0.06 + 0.14 * rr.random()
        st.append(tube([(x, 0.012, z), (x + np.cos(a) * L, 0.016, z + np.sin(a) * L)], 0.0022, 4))
    S.add(add(st), 'straw', '#8e7a48', '#665630', ink=0.4)
    S.add(add([tube([(-0.72, 0.022, 5.72), (-0.66, 0.018, 5.70), (-0.58, 0.022, 5.74)], [0.016, 0.009, 0.016], 8, smooth=3)]), 'food', '#b4a888', '#8a7c5c', (0.1, 0.4))
    # on the left wall by the stair foot: the house rules on a board, a holy-water stoup, a shield left as surety
    W = onwall('left', RX, RZ)
    pr.shield(S, 'heater', '#5e2620', '#b0a078', 1, 0.24, (2.72, 1.62, RZ - 0.06), (0, 0.06, -1), seed=3, wear=0.28, boss=False, rim='hide', ry=-5)
    S.add(W(thick(grid(lambda u, v: (3.62 + u * .26, 1.30 + v * .36, 0.03 + 0.012 * (np.abs(u - .5) * 2) ** 3), 8, 6, T=lambda u, v: ((u - .5) * .26, (v - .5) * .36, 0 * u)), 0.001)), 'paper', '#b0a27c', '#7a1e18', (0.022, 0.10, 0.15, 1), shine=0.05)


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
