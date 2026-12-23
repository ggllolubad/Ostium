"""The Almonry inside. The door is behind us. A low plastered room on a stone footing, oak posts in its walls; the counter
across it, its foot kicked hollow by the queue, with Brother Fenn behind at the day ledger; the stock of the house on its
shelves (crocks, tonics, cheese, tapers, bandage, bread), blankets, the broth cauldron with its bowls for whoever comes, the
crutches people no longer needed left hanging on the wall; a store-room behind a red curtain. An iron lantern over the
counter, a candle on it, the moon at the side window."""
import sys
from base import *
import base

NAME = 'almonry'
RX, RZ, RH = 3.0, 7.0, 3.1
LAMP = (0.2, 2.25, 3.9)
KEEPER = dict(p=(0.95, 0, 4.74), ppm=325, flip=False, over=('arm', 'hand'))
LAMPS = [(LAMP, 2.6), ((-1.2, 1.25, 4.2), 0.7), ((2.6, 1.6, 4.2), 0.35)]
CZ0, CZ1, CX0, CX1, CH = 4.0, 4.62, -1.45, 1.55, 0.97
LIGHT = LAMP


def build():
    S = Scene(dict(cx=-0.05, cz=1.25, HZ=505, E=1.62, th=0.045 * np.sin(0.6)), 5353)
    R = rng(31)
    S.vig, S.expo = 0.55, 1.25
    S.focus = (0.0, 0.02)
    S.soot = (2.2, 3.6, 0.35)
    S.amb = (0.034, 0.036, 0.048)
    S.stains = [(0.0, 0, 3.6, 1.3, 0.35, '#2a2018'), (-3.0, 0.3, 2.6, 1.3, 0.45, '#2b261d'), (3.0, 0.2, 2.6, 1.4, 0.5, '#24201a'), (0, 3.1, 4.0, 0.7, 0.4, '#15100c'), (-3, 0.2, 6.8, 1.2, 0.5, '#28231b'), (3, 0.4, 6.8, 1.2, 0.5, '#28231b')]
    wz = 4.2 - Z0
    ho = shell.arch(0.90, 1.18, 'rect', x=wz, y=1.10)
    dr = shell.arch(1.0, 2.05, 'rect', x=-2.0 + RX, y=0.0)
    # ---- walls: a stone footing to the waist, limewashed daub over it between oak posts
    D = 1.05
    for side, sd in (('back', 301), ('left', 302), ('right', 303)):
        wall(S, side, RX, RZ, D, 'grey', sd, holes=[dr[:, :] * (1, 1) - 0 if False else shell.arch(1.0, D + 0.2, 'rect', x=-2.0 + RX, y=-0.1)] if side == 'back' else ())
        plaster(S, side, RX, RZ, RH, D - 0.01, holes=[ho] if side == 'right' else [shell.arch(1.0, 1.02, 'rect', x=-2.0 + RX, y=D - 0.02)] if side == 'back' else (), seed=sd, decay=0.14, damp=0.0, c=('#a2967c', '#6c5638'))
    timber(S, R)
    W = onwall('right', RX, RZ)
    pane(S, 'right', RX, RZ, ho, bars=(1, 1), k=0.42, depth=0.34, lead='diamond')
    # the window's oak frame, a sill with things left on it
    fr = [box(4.2 - 0.52, 4.2 + 0.52, 1.02, 1.10, -0.28, 0.075, 0.012, (6, 1, 2), 0.005, 1), box(4.2 - 0.50, 4.2 + 0.50, 2.27, 2.36, -0.10, 0.045, 0.012, (6, 1, 1), 0.005, 2)] + [box(4.2 + s * 0.485 - 0.04, 4.2 + s * 0.485 + 0.04, 1.08, 2.29, -0.10, 0.04, 0.012, (1, 7, 1), 0.005, 3 + s, long='y') for s in (-1, 1)]
    pr.wood(S, W(add(fr)), pr.OAK, 0.3)
    planks(S, RX, RZ, 0.21, 11, ('#66503a', '#54483a'), worn=0.3)
    shut(S, RX, RZ, RH)
    yb = joists(S, RX, RZ, RH, (2.1, 3.45, 5.2), big=(0.24, 0.22), small=0.52, seed=5, sm=(0.085, 0.10), bow=-0.015)
    S.moon((-0.72, -0.5, -0.12), k=2.6, ang=0.02, n=8, haze=0.028, box=(-RX, RX, RZ))
    pr.lantern(S, LAMP, yb, k=2.9, s=1.0, ry=20)
    S.lamp((0.5, 2.0, 0.3), '#a8b4d4', 0.55, 0.35, 5)      # the night at the door behind us
    counter(S, R)
    shelves(S, R)
    store(S, R)
    floorstuff(S, R)
    hanging(S, R, yb)
    keeper_shadow(S, KEEPER['p'], 1.60, 0.23)
    for c, a in (((-RX, yb + 0.2, RZ - 0.3), 1), ((RX, yb + 0.2, RZ - 0.3), -1)):
        S.add(shell.cobweb(c, (a, 0, 0), (0, -1, 0), 0.42, 3), 'plain', '#8a8a88', ink=0, shadow=False)
    return S


def timber(S, R):
    P = []
    y = 1.05
    for x in (-RX + 0.12, -1.38, 1.0, RX - 0.12):
        P.append(beam((x, y if x not in (-RX + 0.12, RX - 0.12) else 0, RZ + 0.03), (x, RH, RZ + 0.03), 0.20, 0.15, 0.014, 0.009, int(R.integers(1e6)), up=(0, 0, 1)))
    P.append(beam((-RX, 1.10, RZ + 0.035), (-2.54, 1.10, RZ + 0.035), 0.12, 0.14, 0.014, 0.008, 3))
    P.append(beam((-1.46, 1.10, RZ + 0.035), (RX, 1.10, RZ + 0.035), 0.12, 0.14, 0.014, 0.008, 4))
    P.append(beam((-RX, 2.62, RZ + 0.035), (RX, 2.62, RZ + 0.035), 0.12, 0.16, 0.014, 0.008, 5))
    P.append(beam((1.06, 1.16, RZ + 0.045), (2.86, 2.56, RZ + 0.045), 0.10, 0.14, 0.014, 0.008, 6, bow=0.05))
    # the store-room's frame
    P += [beam((-2.53, 0, RZ), (-2.53, 2.12, RZ), 0.12, 0.13, 0.014, 0.006, 7, up=(0, 0, 1)), beam((-1.47, 0, RZ), (-1.47, 2.12, RZ), 0.12, 0.13, 0.014, 0.006, 8, up=(0, 0, 1)), beam((-2.62, 2.13, RZ), (-1.38, 2.13, RZ), 0.13, 0.14, 0.014, 0.006, 9)]
    for s in (-1, 1):
        for z in (1.0, 3.4, 5.75):
            if s > 0 and z == 3.4:
                z = 3.18
            P.append(beam((s * (RX + 0.03), 1.05, z), (s * (RX + 0.03), RH, z), 0.20, 0.15, 0.014, 0.009, int(R.integers(1e6)), up=(s, 0, 0)))
        P.append(beam((s * (RX + 0.035), 1.10, -0.5), (s * (RX + 0.035), 1.10, 3.68 if s > 0 else RZ), 0.12, 0.14, 0.014, 0.008, 12 + s))
        if s > 0:
            P.append(beam((RX + 0.035, 1.10, 4.72), (RX + 0.035, 1.10, RZ), 0.12, 0.14, 0.014, 0.008, 15))
        P.append(beam((s * (RX + 0.035), 2.62, -0.5), (s * (RX + 0.035), 2.62, RZ), 0.12, 0.16, 0.014, 0.008, 14 + s))
    P.append(beam((-RX - 0.045, 2.55, 3.55), (-RX - 0.045, 1.16, 5.60), 0.10, 0.14, 0.014, 0.008, 19, bow=0.05))
    pr.wood(S, add(P), ('#4e3a28', '#40362c'), 0.3)
    pg = []
    for x in (-RX + 0.12, -1.38, 1.0, RX - 0.12):
        for yy in (2.62, 2.66):
            pg.append(lathe([(0.011, 0), (0.010, 0.010), (0.006, 0.013)], 8).rot('x', -90).move(x + (yy - 2.64) * 1.5, yy, RZ - 0.05))
    pr.wood(S, add(pg), pr.PALE, 0.3)


def counter(S, R):
    # ---- the body: posts and rails, upright boards set into them, the kick board hollowed and split by boots
    P, B, K = [], [], []
    for x in (CX0 + 0.05, -0.42, 0.56, CX1 - 0.05):
        P.append(beam((x, 0, CZ0 + 0.035), (x, CH, CZ0 + 0.035), 0.085, 0.09, 0.010, 0.006, int(R.integers(1e6)), up=(0, 0, 1)))
    for x in (CX0 + 0.05, CX1 - 0.05):
        P.append(beam((x, 0, CZ1 - 0.05), (x, CH, CZ1 - 0.05), 0.085, 0.09, 0.010, 0.006, 5, up=(0, 0, 1)))
    P.append(beam((CX0 + 0.05, CH - 0.055, CZ0 + 0.035), (CX1 - 0.05, CH - 0.055, CZ0 + 0.035), 0.075, 0.10, 0.010, 0.005, 6))
    P.append(beam((CX0 + 0.05, 0.225, CZ0 + 0.04), (CX1 - 0.05, 0.225, CZ0 + 0.04), 0.075, 0.08, 0.010, 0.006, 7))
    x = CX0 + 0.05
    while x < CX1 - 0.09:
        w = 0.125 + 0.075 * R.random()
        w = min(w, CX1 - 0.05 - x)
        B.append(box(x + 0.002, x + w - 0.002, 0.24, CH - 0.09, CZ0 + 0.045, CZ0 + 0.068, 0.006, (2, 9, 1), 0.004, int(R.integers(1e6)), 6, long='y'))
        B[-1].V[:, 2] += (R.random() - 0.5) * 0.008
        x += w
    for x0, x1 in ((CX0 + 0.03, -0.42), (-0.42, 0.56), (0.56, CX1 - 0.03)):
        m = box(x0 + 0.004, x1 - 0.004, 0.01, 0.185, CZ0 + 0.028, CZ0 + 0.062, 0.010, (14, 5, 1), 0.006, int(R.integers(1e6)), 6)
        m.V[:, 1] -= 0.028 * np.exp(-((m.V[:, 0] - (x0 + x1) / 2) / 0.22) ** 2) * (m.V[:, 1] > 0.12)
        K.append(m)
    for s, x in ((-1, CX0 + 0.03), (1, CX1 - 0.03)):
        for k in range(3):
            B.append(box(x - 0.012, x + 0.012, 0.03, CH - 0.02, CZ0 + 0.09 + k * 0.155, CZ0 + 0.24 + k * 0.155, 0.006, (1, 9, 2), 0.004, k + 5, long='y'))
    pr.wood(S, add(P), ('#553f2b', '#463a2e'), 0.3)
    pr.wood(S, add(B), ('#6a4e34', '#54442f'), 0.6)
    pr.wood(S, add(K), ('#4c3a2a', '#3e362c'), 0.4, grey=0.2)
    # ---- the top: two thick planks, their front edge rubbed round and pale by forearms and coin, a lifting flap at the right
    T = []
    for k, (z0, z1) in enumerate(((CZ0 - 0.075, CZ0 + 0.27), (CZ0 + 0.274, CZ1 + 0.04))):
        for x0, x1 in ((CX0 - 0.07, 1.02), (1.026, CX1 + 0.07)):
            m = box(x0, x1, CH, CH + 0.06, z0, z1, 0.014 if k else 0.022, (22, 2, 4), 0.004, int(R.integers(1e6)), 5)
            if k == 0:
                m.V[:, 1] -= 0.010 * np.exp(-((m.V[:, 0] - 0.15) / 0.45) ** 2) * (m.V[:, 2] < CZ0 + 0.02) * (m.V[:, 1] > CH + 0.03)
            T.append(m)
    pr.wood(S, add(T), ('#7a5c3c', '#5e4a34'), 0.35, worn=1.0)
    ir = []
    for z in (CZ0 + 0.02, CZ1 - 0.10):
        ir += [plate([(-0.09, -0.018), (0.09, -0.018), (0.10, 0), (0.09, 0.018), (-0.09, 0.018), (-0.10, 0)], 0.006, 0.0015).rot('x', -90).move(1.024, CH + 0.066, z)] + [ball(0.006, 0.004, 0.006, 7).move(1.024 + d, CH + 0.067, z) for d in (-0.065, -0.03, 0.03, 0.065)]
    # lock plate on the drawer rail, corner straps
    for x in (CX0 + 0.05, CX1 - 0.05):
        for y in (0.30, CH - 0.055):
            ir += [rbox(0.10, 0.03, 0.006, 0.002).move(x + (0.03 if x < 0 else -0.03), y, CZ0 - 0.012)] + [ball(0.006, n=7).move(x + d * (1 if x < 0 else -1), y, CZ0 - 0.016) for d in (-0.005, 0.035, 0.07)]
    pr.iron(S, add(ir), 0.25)
    # ---- the almsbox, bound in iron and chained to the counter
    ax, az, ay = -0.98, CZ0 + 0.20, CH + 0.058
    m = add([box(ax - 0.12, ax + 0.12, ay, ay + 0.13, az - 0.08, az + 0.08, 0.006, (4, 3, 3), 0.003, 2), box(ax - 0.125, ax + 0.125, ay + 0.133, ay + 0.155, az - 0.085, az + 0.085, 0.006, (4, 1, 3), 0.003, 3)])
    pr.wood(S, m, pr.OAK, 0.3)
    pr.iron(S, add([box(ax + d - 0.012, ax + d + 0.012, ay - 0.001, ay + 0.160, az - 0.089, az + 0.089, 0.003) for d in (-0.085, 0.085)] + [rbox(0.045, 0.05, 0.012, 0.004).move(ax, ay + 0.125, az - 0.088), tube([(ax - 0.012, ay + 0.10, az - 0.098), (ax - 0.012, ay + 0.075, az - 0.100), (ax + 0.012, ay + 0.075, az - 0.100), (ax + 0.012, ay + 0.10, az - 0.098)], 0.004, 6), rbox(0.05, 0.004, 0.010, 0.001).move(ax, ay + 0.157, az)]), 0.2)
    S.add(rbox(0.035, 0.003, 0.004, 0.0005).move(ax, ay + 0.1595, az), 'plain', '#050404', ink=0)
    # ---- a candle near the counter's end, run down over its iron pricket
    pr.candle(S, -1.24, ay, CZ0 + 0.22, 0.15, 0.015, seed=3, k=0.75, dish='iron')
    # ---- a pewter plate of ostia for change
    px, pz = -0.52, CZ0 + 0.12
    S.add(lathe([(0.0001, 0.004), (0.075, 0.004), (0.085, 0.010), (0.125, 0.018), (0.128, 0.021), (0.085, 0.014), (0.0001, 0.009)], 30, cap=False).move(px, ay, pz), 'iron', '#7c8088', '#5a5a58', (0, 30, 0.2), shine=0.9, gloss=14)
    rr = rng(4)
    O = []
    for k in range(15):
        a, q = rr.random() * 6.28, 0.062 * np.sqrt(rr.random())
        O.append(lathe([(0.0135, 0), (0.0145, 0.001), (0.0145, 0.0022), (0.0115, 0.003), (0.0001, 0.0026)], 12).rot('x', (rr.random() - 0.5) * 24).rot('z', (rr.random() - 0.5) * 24).move(px + np.cos(a) * q, ay + 0.012 + 0.0035 * (k % 4), pz + np.sin(a) * q))
    O += [lathe([(0.0135, 0), (0.0145, 0.001), (0.0145, 0.0022), (0.0001, 0.0026)], 12).move(px + 0.19 + 0.001 * k, ay + k * 0.0028, pz - 0.02) for k in range(7)]
    S.add(add(O), 'brass', '#8e8a7e', '#5c564c', (0.0,), shine=0.8, ink=0.6)
    # ---- the scales
    sx, sz = -0.20, CZ0 + 0.30
    br = [lathe([(0.0001, 0), (0.06, 0), (0.064, 0.008), (0.045, 0.016), (0.014, 0.026), (0.010, 0.05), (0.014, 0.06), (0.008, 0.07), (0.0075, 0.36), (0.013, 0.365), (0.010, 0.385), (0.0001, 0.395)], 20).move(sx, ay, sz)]
    a = np.radians(5)
    L, Rr = A((sx - 0.17 * np.cos(a), ay + 0.355 - 0.17 * np.sin(a), sz - 0.03)), A((sx + 0.17 * np.cos(a), ay + 0.355 + 0.17 * np.sin(a), sz - 0.03))
    br.append(tube([L, (L + Rr) / 2 + (0, 0.012, 0), Rr], [0.004, 0.008, 0.004], 8, smooth=5))
    for e, dy in ((L, 0.21), (Rr, 0.21)):
        c = e - (0, dy, 0)
        br.append(lathe([(0.0001, -0.016), (0.03, -0.013), (0.056, 0), (0.054, 0.001), (0.0001, -0.013)], 22).move(*c))
        for t in (90, 210, 330):
            br.append(tube([e, c + (np.cos(np.radians(t)) * 0.053, 0, np.sin(np.radians(t)) * 0.053)], 0.0012, 4))
    S.add(add(br), 'brass', '#8e7040', '#4a3a24', (0.12,), shine=0.8, gloss=20, ink=0.8)
    pr.iron(S, add([lathe([(0.012, 0), (0.014, 0.004), (0.014, 0.018), (0.005, 0.021), (0.007, 0.028), (0.0001, 0.030)], 12).move(L[0] + d, L[1] - 0.21 - 0.012, L[2]) for d in (-0.014, 0.018)]), 0.0)
    S.add(add([ball(0.012, 0.008, 0.010, 8, 0.002, k).move(Rr[0] + (k % 3 - 1) * 0.02, Rr[1] - 0.212, Rr[2] + (k // 3) * 0.016 - 0.008) for k in range(6)]), 'food', '#7a6238', '#4a3820', (0.2, 0.4), ink=0.6)
    # ---- the day ledger open before him, ink and a spare quill
    pr.openbook(S, 0.40, ay, CZ0 + 0.40, 0.185, 0.27, 184, 5, lines=0.0125)
    S.add(lathe([(0.026, 0), (0.030, 0.01), (0.028, 0.03), (0.014, 0.038), (0.016, 0.046), (0.010, 0.046), (0.009, 0.03)], 14).move(0.72, ay, CZ0 + 0.30), 'food', '#3a3c40', '#24262a', (0.1, 1.2), shine=0.5)
    S.add(add([tube([(0.722, ay + 0.03, CZ0 + 0.30), (0.75, ay + 0.12, CZ0 + 0.31), (0.80, ay + 0.20, CZ0 + 0.32)], [0.0022, 0.0018, 0.001], 5), thick(grid(lambda u, v: (0.742 + u * 0.075 + (v - .5) * 0.022 * np.sin(np.pi * u ** 0.6), ay + 0.095 + u * 0.125 - (v - .5) * 0.018 * np.sin(np.pi * u ** 0.6), CZ0 + 0.31 + 0.012 * u), 12, 5), 0.0008)]), 'sheet', '#b8b2a2', '#8a8474', (0, 0, 0, 0.3), ink=0.7)
    # ---- loaves in a flat basket at the right end, a folded cloth half over them
    bx, bz = 1.30, CZ0 + 0.24
    pr.basket(S, bx, ay, bz, 0.165, 0.085, 6, handle=False, rod=0.013)
    for k, (dx, dz, ry, lift) in enumerate(((-0.05, -0.04, 20, 0.05), (0.06, -0.03, -35, 0.055), (0.0, 0.07, 80, 0.06), (0.01, 0.0, 10, 0.105))):
        pr.loaf(S, bx + dx, ay + lift, bz + dz, 0.058, k + 3, ry, 1.35)
    # ---- on the front: a slate of today's dole on a nail, tally marks chalked on it; a cup on a chain
    fz = CZ0 - 0.012
    pr.wood(S, add([box(-0.14, 0.20, 0.44, 0.465, fz - 0.018, fz, 0.004), box(-0.14, 0.20, 0.70, 0.725, fz - 0.018, fz, 0.004), box(-0.14, -0.115, 0.44, 0.725, fz - 0.018, fz, 0.004, long='y'), box(0.175, 0.20, 0.44, 0.725, fz - 0.018, fz, 0.004, long='y')]).rot('z', 1.5).move(0.013, 0.0, 0), pr.PALE, 0.3)
    S.add(box(-0.125, 0.185, 0.45, 0.715, fz - 0.008, fz - 0.002, 0.001).rot('z', 1.5).move(0.013, 0, 0), 'plain', '#2e3438', '#1c2024')
    ch = []
    rr = rng(7)
    for j in range(3):
        yy = 0.665 - j * 0.075
        x = -0.10
        for g in range(3 if j < 2 else 1):
            n = 5 if (g < 2 and j < 2) else 3
            for i in range(min(n, 4)):
                ch.append(tube([(x + i * 0.012, yy, fz - 0.0092), (x + i * 0.012 + 0.002 * (rr.random() - 0.5), yy - 0.042, fz - 0.0092)], 0.0019, 4))
            if n == 5:
                ch.append(tube([(x - 0.008, yy - 0.034, fz - 0.0094), (x + 0.044, yy - 0.010, fz - 0.0094)], 0.0019, 4))
            x += 0.078
    S.add(add(ch).rot('z', 1.5).move(0.013, 0, 0), 'plain', '#b8b8b0', ink=0)
    S.add(tube([(-0.09, 0.72, fz - 0.008), (0.03, 0.80, fz - 0.006), (0.15, 0.725, fz - 0.008)], 0.003, 5), 'straw', '#8a7a52', ink=0.7)
    pr.iron(S, add([ball(0.009, n=8).move(0.03, 0.803, fz - 0.006), ball(0.010, n=8).move(0.86, 0.845, fz + 0.002), chain((0.86, 0.845, fz - 0.006), (0.93, 0.60, fz - 0.012), 0.028, 0.003)]), 0.15, ink=0.6)
    S.add(add([lathe([(0.030, 0), (0.034, 0.004), (0.031, 0.04), (0.036, 0.085), (0.033, 0.085), (0.028, 0.04), (0.0001, 0.008)], 16), tube([(0.032, 0.07, 0), (0.058, 0.066, 0), (0.056, 0.025, 0), (0.032, 0.022, 0)], 0.004, 6, smooth=4)]).rot('z', -12).move(0.935, 0.515, fz - 0.045), 'iron', '#7c8088', '#5a5a58', (0, 30, 0.2), shine=0.8, gloss=14)


def shelves(S, R):
    # ---- back wall, right of the store: a dresser of four boards between uprights
    U = [box(x, x + 0.05, 0, 2.36, RZ - 0.40, RZ - 0.03, 0.008, (1, 14, 3), 0.004, int(x * 50) + 90, 4, long='y') for x in (0.14, 1.44, 2.74)]
    pr.wood(S, add(U), pr.OAK, 0.3)
    pr.wood(S, box(0.10, 2.84, 2.34, 2.40, RZ - 0.44, RZ - 0.02, 0.010, (12, 1, 3), 0.005, 7), pr.OAK, 0.3)
    ys = (0.42, 0.86, 1.36, 1.86)
    for k, y in enumerate(ys):
        pr.shelf(S, 0.18, 1.45, y, RZ - 0.40, RZ - 0.05, 20 + k)
        pr.shelf(S, 1.48, 2.76, y, RZ - 0.40, RZ - 0.05, 30 + k)
    big = ['crock', 'fold', 'box', 'jug', 'cheese']
    goods(0, S, R, ((0.24, 1.40, 0.42, 1), (1.54, 2.70, 0.42, 2)), big)
    goods(0, S, R, ((0.24, 1.42, 0.86, 13), (1.54, 2.70, 0.86, 4), (0.24, 1.42, 1.36, 25), (1.54, 2.70, 1.36, 6), (0.24, 1.42, 1.86, 17), (1.54, 2.70, 1.86, 8)))
    # ---- left wall: three boards on knees
    for k, y in enumerate((0.80, 1.40, 1.98)):
        m = box(3.55, 5.95, y - 0.036, y, 0, 0.36, 0.006, (14, 1, 3), 0.005, 40 + k, 4)
        W = onwall('left', RX, RZ)
        pr.wood(S, W(m), pr.WOOD, 0.4, worn=0.3)
        B = []
        for z in (3.68, 4.75, 5.82):
            q = plate([(0, 0), (0.33, 0), (0.32, -0.035), (0.11, -0.085), (0.045, -0.20), (0, -0.22)], 0.045, 0.005).rot('y', -90).move(z + 0.022, y - 0.036, 0)
            B.append(q)
        pr.wood(S, W(add(B)), pr.OAK, 0.3)
    for y, sd in ((0.80, 51), (1.40, 62), (1.98, 73)):
        pr.goods(S, 3.62, 5.90, y, -RX + 0.17, sd, 'z', deep=0.08)


def goods(_, S, R, rows, kinds=None):
    for x0, x1, y, sd in rows:
        pr.goods(S, x0, x1, y, RZ - 0.22, sd * 7 + 1, 'x', kinds)


def store(S, R):
    """through the curtain: the dark of the store, a cask or two caught by our light"""
    S.add(box(-3.2, -0.9, -0.05, 3.0, RZ + 1.7, RZ + 1.8), 'plaster', '#5a5040', '#3a3024', (0.1, 0.6))
    S.add(box(-3.2, -0.9, -0.05, -0.01, RZ, RZ + 1.8), 'wood', '#3a2c20')
    for x in (-3.0, -1.05):
        S.add(box(x - 0.05, x + 0.05, 0, 3, RZ + 0.55, RZ + 1.8), 'plain', '#2a241c')
    S.add(box(-3.2, -0.9, 2.6, 2.7, RZ + 0.5, RZ + 1.8), 'plain', '#1a1612')
    pr.barrel(S, -1.62, 0, RZ + 1.05, 0.27, 0.74, 5)
    pr.sack(S, -2.1, 0, RZ + 1.25, 0.6, 0.24, 9)
    pr.curtain(S, -2.50, -1.80, 0.07, 1.99, RZ - 0.085, 6, 0.042, '#58281f', '#3c1a17', 4, gather=0.10)
    # its other half drawn back and hooked to the post
    pr.curtain(S, -1.62, -1.50, 0.10, 1.99, RZ - 0.085, 3, 0.05, '#58281f', '#3c1a17', 9, rod=False)
    S.lamp((-1.9, 1.7, RZ + 0.9), '#ffb060', 0.22, 0.05, 3)


def floorstuff(S, R):
    # ---- left, nearest us: meal sacks, one open with its scoop; a bench end where the lame wait
    pr.sack(S, -2.52, 0, 3.34, 0.62, 0.27, 11, 0)
    pr.sack(S, -2.12, 0, 2.94, 0.50, 0.25, 23, 30, ('#8e7a56', '#5e4e36'), tied=False, open_fill=('food', '#a8905c', '#7e683c', (0.5, 0.2)))
    pr.wood(S, tube([(-2.14, 0.45, 2.90), (-2.02, 0.60, 2.84), (-1.96, 0.68, 2.80)], [0.012, 0.012, 0.015], 8), pr.PALE, 0.2)
    pr.sack(S, -2.62, 0, 2.62, 0.55, 0.26, 37, 60, ('#7e6c4c', '#564832'), slump=0.12)
    pr.basket(S, -1.62, 0, 3.42, 0.20, 0.24, 41)
    rr = rng(6)
    for k in range(13):       # turnips and onions in it
        a, q = k * 2.4, 0.045 * np.sqrt(k)
        S.add(pr.onion(0.042 + 0.01 * rr.random(), k).rot('x', rr.random() * 120 - 60).rot('z', rr.random() * 120 - 60).move(-1.62 + np.cos(a) * q, 0.225 + 0.02 * (k < 5), 3.42 + np.sin(a) * q), 'food', ('#b0a084', '#7a4a5a') [k % 3 == 0], ('#6e4460', '#8e8260')[k % 3 == 0], (0.15, 0.7))
    # ---- right, nearest us: casks, a wheel of cheese on one, the cat
    pr.barrel(S, 2.44, 0, 2.62, 0.34, 0.86, 1)
    pr.barrel(S, 2.55, 0, 3.42, 0.33, 0.84, 2, c=pr.PALE)
    pr.barrel(S, 1.92, 0, 3.10, 0.24, 0.56, 3)
    pr.cat(S, 2.42, 0.835, 2.62, 200, 1.05, ('#6a5238', '#3e2e20'), tag='cat')
    pr.jar(S, 1.86, 0.535, 3.05, 'jug', 0.085, 0.21, '#6a5236', '#4a3826', 8, glaze='#3a4630')
    pr.jar(S, 2.03, 0.535, 3.15, 'bowl', 0.07, 0.055, '#6e5236', '#4a3624', 9)
    # ---- behind on the floor: the broth cauldron on its trivet with bowls stacked by it
    cx, cz = -0.62, 5.90
    pr.iron(S, lathe([(0.0001, 0.12), (0.12, 0.13), (0.21, 0.20), (0.245, 0.32), (0.225, 0.44), (0.205, 0.48), (0.225, 0.52), (0.215, 0.525), (0.19, 0.48), (0.20, 0.42)], 30, wear=0.002, seed=4, cap=False).move(cx, 0, cz), 0.12, ('#3e4048', '#4a3428'))
    # ---- rushes and grain trodden into the boards
    st = []
    for k in range(210):
        x, z = (rr.random() - 0.5) * 5.4, 2.0 + rr.random() * 3.6
        if CX0 - 0.1 < x < CX1 + 0.1 and z > 3.9:
            continue
        a, L = rr.random() * 3.14, 0.06 + 0.14 * rr.random()
        st.append(tube([(x, 0.012, z), (x + np.cos(a) * L / 2, 0.014 + 0.012 * rr.random(), z + np.sin(a) * L / 2), (x + np.cos(a) * L, 0.012, z + np.sin(a) * L)], 0.0021, 4))
    S.add(add(st), 'straw', '#8e7844', '#6a5630', ink=0.45)
    # ---- on the right wall past the window: crutches left by those who walked home, a child's among them; a row of mended shoes
    W = onwall('right', RX, RZ)
    C = []
    for z, h, t in ((5.22, 1.12, 4), (5.46, 1.02, -5), (5.98, 0.72, 7)):
        c = [tube([(0, 0, 0), (0, h * 0.62, 0), (-0.05, h * 0.80, 0), (-0.075, h, 0)], [0.011, 0.014, 0.012, 0.012], 8, smooth=4), tube([(0, h * 0.58, 0.0), (0.05, h * 0.80, 0), (0.075, h, 0)], 0.012, 8, smooth=4), tube([(-0.10, h + 0.008, 0), (0, h + 0.018, 0), (0.10, h + 0.008, 0)], [0.016, 0.019, 0.016], 8, smooth=4), tube([(-0.055, h * 0.80, 0), (0.055, h * 0.80, 0)], 0.011, 7)]
        C.append(add(c).rot('z', t).move(z, 2.36 - h, 0.075))
    pr.wood(S, W(add(C)), pr.PALE, 0.5, 2, worn=0.4)
    S.add(W(add([rope([(5.22 + 0.10 * np.cos(q) * 0.9, 2.375 + 0.012 * np.sin(q), 0.075 + 0.018 * np.sin(q * 6)) for q in np.linspace(0.2, 2.9, 14)], 0.012, 1)])), 'cloth', '#7a6a50')
    pr.wood(S, W(add([lathe([(0.011, 0), (0.010, 0.09), (0.015, 0.10)], 8).rot('x', 90).move(z, 2.33, 0) for z in (5.22, 5.46, 5.98)])), pr.OAK)
    sh = []
    for k in range(5):
        f = lambda p, s=0.9 + 0.12 * (k % 3): smax(smin(s_ell(p / s, (0, 0.035, 0.05), (0.036, 0.036, 0.085)), s_cap(p / s, (0, 0.05, -0.045), (0, 0.125, -0.052), 0.034, 0.037), 0.03), -s_cap(p / s, (0, 0.075, -0.048), (0, 0.17, -0.055), 0.026, 0.031), 0.006) * s
        m = sdf(f, (-0.05, -0.01, -0.11), (0.05, 0.14, 0.15), 0.007)
        sh.append(m.rot('y', 186 + k * 5).move(5.0 + (k // 2) * 0.21 + (k % 2) * 0.085, 1.172, 0.12))
    S.add(W(add(sh)), 'leather', '#5e402a', '#3a2619', shine=0.3)
    pr.wood(S, W(box(4.90, 5.70, 1.145, 1.17, 0.0, 0.22, 0.005, (6, 1, 2), 0.003, 3)), pr.WOOD)
    # a bill of the poor's names nailed by the store-room door
    Wb = onwall('back', RX, RZ)
    S.add(Wb(thick(grid(lambda u, v: (-1.18 + u * 0.24, 1.42 + v * 0.34 , 0.006 + 0.014 * (np.abs(u - .5) * 2) ** 3 * (1 - v) + 0.012 * (1 - v) ** 4), 9, 9, T=lambda u, v: ((u - .5) * 0.24, (v - .5) * 0.34, 0 * u)), 0.001)), 'paper', '#b4a680', '#7a1e18', (0.016, 0.095, 0.14, 0), shine=0.05)
    pr.iron(S, Wb(ball(0.006, n=7).move(-1.06, 1.75, 0.012)), 0.2)


def hanging(S, R, yb):
    H = lambda x, z: pr.iron(S, tube([(x, yb + 0.02, z), (x, yb - 0.03, z), (x + 0.022, yb - 0.06, z), (x + 0.012, yb - 0.085, z), (x - 0.008, yb - 0.072, z)], 0.0045, 6, smooth=3), 0.1)
    for x, z in ((-2.12, 3.45), (-1.62, 5.2), (-0.28, 5.2), (0.95, 5.2), (1.62, 5.2), (2.05, 3.45), (1.64, 3.45), (-1.45, 3.45)):
        H(x, z)
    y = yb - 0.065
    pr.ham(S, -2.12, y, 3.45, 0.46, 2)
    pr.herbs(S, -1.45, y - 0.05, 3.45, 0.36, 5)
    pr.sausages(S, -1.62, y, 5.2, 4, 0.12, 3)
    pr.herbs(S, -0.28, y - 0.04, 5.2, 0.34, 7, ('#6e6a40', '#4a4428'))
    pr.ham(S, 0.95, y, 5.2, 0.36, 4, net=False, c=('#8a5a42', '#5a3426'))
    pr.onions(S, 1.62, y, 5.2, 7, 4)
    pr.onions(S, 2.05, y, 3.45, 10, 6)
    pr.herbs(S, 1.64, y - 0.05, 3.45, 0.30, 11, ('#626a48', '#3e442c'))


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
