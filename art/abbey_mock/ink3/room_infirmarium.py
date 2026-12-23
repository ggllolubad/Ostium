"""The Infirmarium inside: the long ward. The door is behind us. Whitewash over rough stone, an open roof whose trusses
march off; beds down both walls, some with someone in them, linen curtains drawn for the worst; the moon through four
lancets lying across the blankets; the altar on its step at the far end, candles, a healer in her niche; a brazier in the
aisle; herbs drying along the ties. Sister Wenna at her treatment table on the near side."""
import sys
from base import *
import base

NAME = 'infirmarium'
RX, RZ, RH, RR = 3.4, 12.0, 3.3, 5.7
BRAZ = (0.15, 0.9, 5.4)
KEEPER = dict(p=(-0.55, 0, 3.55), ppm=325, flip=False)
LAMPS = [(BRAZ, 1.7), ((0, 1.4, 12.9), 0.9), ((-2.4, 2.2, 2.2), 0.8), ((2.6, 1.6, 2.4), 0.5)]
LANC = (2.2, 5.0, 7.8, 10.3)
BEDS = (2.8, 4.35, 5.9, 7.45, 9.0)
# who lies where: left and right of each row (kind of head, None an empty bed), blanket, stripe, skin, hair, face turned, arm out
WHO = {(0, -1): (None, '#6a4234', '#8a765a'), (0, 1): (None, '#4a5868', '#8a8470'),
       (1, -1): (1, '#7a6a48', None, '#b89078', '#a8a294', -44, True), (1, 1): (0, '#4a5440', None, '#a87a5c', '#3a2a1e', -40, True),
       (2, -1): (3, '#54434e', '#8a7a68', '#c0967e', '#8a7a68', -30, False), (2, 1): (5, '#76583f', None, '#c49a80', '#6a4a2e', -46, False),
       (3, -1): (2, '#643c32', None, '#c8a088', '#7a5230', -20, False), (3, 1): (4, '#46505e', None, '#b48a70', '#5a4634', -24, False),
       (4, -1): (None, '#80745a', '#5a4a3a'), (4, 1): (1, '#5e6a4c', None, '#b89078', '#a8a294', -20, False)}


def build():
    S = Scene(dict(cx=-0.05, cz=0.8, HZ=480, E=1.65, th=0.045 * np.sin(0.6)), 8181)
    R = rng(6)
    S.vig, S.expo = 0.66, 1.12
    S.focus = (0.0, 0.05)
    S.amb = (0.040, 0.046, 0.064)
    S.soot = (3.6, 6.5, 0.45)
    S.stains = [(0, 0, 4.5, 1.0, 0.25, '#2a2620'), (-3.4, 0.3, 6, 2.2, 0.35, '#3a382c'), (3.4, 0.4, 8, 2.2, 0.35, '#3a382c'), (0, 3.3, 5.4, 1.2, 0.4, '#1a1512'), (-3.4, 0.4, 11, 1.4, 0.4, '#33312a')]
    ho = [shell.arch(0.58, 1.75, 'pointed', 14, z - Z0, 1.25) for z in LANC]
    D = 1.0
    for side, sd in (('left', 601), ('right', 602), ('back', 603)):
        wall(S, side, RX, RZ, D, 'rubble', sd, tool=0.5)
        plaster(S, side, RX, RZ, RH, D - 0.01, holes=ho if side == 'right' else (), seed=sd, decay=0.12, damp=2.0, c=('#978f7c', '#6a5c46'))
    g = grid(lambda u, v: (-RX + 2 * RX * u, RH + (RR - RH) * v * (1 - np.abs(2 * u - 1)), 0 * u + RZ), 30, 12)
    S.add(g, 'plaster', '#978f7c', '#6a5c46', (0.1, 0))
    W = onwall('right', RX, RZ)
    for k, z in enumerate(LANC):
        o = shell.arch(0.58, 1.75, 'pointed', 14, z, 1.25)
        S.add(W(shell.dressing(o, 0.11, 9 + k, 0.022, 0.12, 0.34)), 'stone', '#857c6c', '#6c655a', (0.5, 0.4, 0.4))
        pane(S, 'right', RX, RZ, shell.arch(0.58, 1.75, 'pointed', 14, z - Z0, 1.25), bars=(1, 3), k=0.45, depth=0.30, lead='diamond' if k % 2 == 0 else 'square')
    floor(S, RX, RZ, 'flags', 21, ('#5e594e', '#4c4b4b'), dish=lambda x, y: -0.018 * np.exp(-((x - RX) / 0.6) ** 2))
    S.add(box(-RX - 1, RX + 1, -0.3, 7, Z0 - 0.5, Z0), 'plain', '#2a2622')
    S.add(box(-RX - 1, RX + 1, -0.3, 7, RZ + 0.56, RZ + 0.8), 'plain', '#141210')
    pr.truss(S, RX, RH, RR, (2.0, 4.0, 6.0, 8.0, 10.0, 11.85), 4, RZ=RZ)
    S.moon((-0.72, -0.5, -0.12), k=5.0, ang=0.02, n=8, haze=0.040, box=(-RX, RX, RZ))
    for i, z in enumerate(BEDS):
        for s in (-1, 1):
            w = WHO[(i, s)]
            pr.bed(S, (s * (RX - 0.05), 0, z), (-s, 0, 0), (0, 0, 1), seed=31 + i * 4 + (s > 0) * 2, sleeper=w[0], blanket=w[1], stripe=w[2], **(dict(skin=w[3], hair=w[4], turn=w[5], arm=w[6]) if w[0] is not None else {}), patch=('#8a7a5a', None, '#5a4a3a')[(i * 2 + (s > 0)) % 3])
    bedside(S, R)
    far_end(S, R)
    # ---- the brazier, a pan of steeping leaves on its rim, a low stool drawn up
    pr.brazier(S, BRAZ[0], BRAZ[2], 0.80, 0.27, 4)
    S.flames.append(air.fire((BRAZ[0] - 0.24, BRAZ[0] + 0.24, 0.82, 1.35, BRAZ[2] - 0.2, BRAZ[2] + 0.2), 5.0, 9.0, n=8, h=(0.14, 0.34), w=(0.035, 0.06)))
    S.flames.append(air.sparks((BRAZ[0] - 0.15, BRAZ[0] + 0.15, 1.0, 2.2, BRAZ[2] - .1, BRAZ[2] + .1), 12, 3, size=0.7))
    S.flames.append(air.smoke((BRAZ[0], 1.15, BRAZ[2]), 0.14, 1.9, '#6a665f', 0.14, 3, 0.10))
    S.lamp((BRAZ[0], 1.02, BRAZ[2]), '#ffa862', 2.1, 0.15, 7)
    S.lamp((BRAZ[0], 0.60, BRAZ[2] - 0.05), '#ff9a50', 0.22, 0.12, 4)
    S.glows.append(((BRAZ[0], 0.95, BRAZ[2]), 1.3, '#ff8a3c', 0.16))
    pr.lantern(S, (0.42, 2.42, 3.62), RH - 0.24, k=1.7, s=0.95, ry=14)
    S.lamp((0.4, 2.0, 0.2), '#a8b4d4', 0.55, 0.35, 5)
    herbs_(S, R)
    keeper_shadow(S, (-0.58, 0, 3.50), 1.72, 0.22)
    S.add(box(-0.28, 0.42, 0.83, 0.88, 3.35, 3.72), 'plain', see=False)
    for x, a in ((-RX, 1), (RX, -1)):
        S.add(shell.cobweb((x, RH - 0.3, RZ - 0.02), (a, 0, 0), (0, -1, 0), 0.5, 3), 'plain', '#8a8a88', ink=0, shadow=False)
    return S


def bedside(S, R):
    # stools and what the sick need at hand
    for x, z, h, k in ((-1.02, 4.98, .42, 1), (1.12, 5.12, .40, 2), (-1.08, 6.72, .42, 3), (1.05, 8.18, .42, 4), (1.08, 3.10, .44, 5)):
        pr.stool(S, x, 0, z, 0.155, h, k)
        if k == 1:
            pr.jar(S, x - 0.04, h, z, 'jug', 0.055, 0.15, '#6e5a3c', '#4a3a28', 3, glaze='#3a4430')
            pr.jar(S, x + 0.08, h, z - 0.04, 'bowl', 0.05, 0.045, '#6e5236', '#4a3624', 4)
        if k == 2:
            pr.candle(S, x, h, z, 0.09, 0.012, seed=5, k=0.28, dish='iron')
        if k == 4:
            pr.jar(S, x, h, z, 'bowl', 0.075, 0.06, '#7c8088', '#5a5a58', 8, kindm='iron')
        if k == 5:
            pr.folded(S, x, h, z, 0.24, 0.2, 2, 6, 12, ('#b0a690', '#a89c84'))
            pr.bandage(S, x - 0.03, h + 0.09, z - 0.05, 0.026, 0.09, 20)
            pr.candle(S, x + 0.115, h, z - 0.02, 0.11, 0.012, seed=8, dish='iron')
            S.lamp((x + 0.12, h + 0.24, z - 0.04), '#ffbc78', 0.80, 0.02, 4)
    # a pail, a basin on the flags, shoes put off by a bed, a crutch leaning on a footboard, pots under two beds
    pr.bucket(S, 0.78, 0, 5.92, 0.15, 0.27, 5)
    S.add(lathe([(0.0001, 0.0), (0.125, 0.0), (0.155, 0.045), (0.18, 0.085), (0.172, 0.09), (0.14, 0.055), (0.0001, 0.02)], 26, cap=False).move(-1.05, 0, 3.72), 'brass', '#8a6636', '#4e3a26', (0.15,), shine=0.6)
    S.add(lathe([(0.0001, 0.05), (0.135, 0.052)], 22, cap=False).move(-1.05, 0, 3.72), 'water', '#3a1c18', '#241412', shine=1.0, gloss=30, ink=0.5)
    sh = []
    for k in (0, 1):
        f = lambda p: smax(smin(s_ell(p, (0, 0.035, -0.05), (0.036, 0.034, 0.085)), s_cap(p, (0, 0.05, 0.045), (0, 0.105, 0.050), 0.034, 0.037), 0.03), -s_cap(p, (0, 0.075, 0.046), (0, 0.17, 0.055), 0.026, 0.031), 0.006)
        sh.append(sdf(f, (-0.05, -0.01, -0.15), (0.05, 0.13, 0.11), 0.009).rot('y', 20 + 26 * k).move(1.18 + 0.12 * k, 0.012, 6.72 + 0.03 * k))
    S.add(add(sh), 'leather', '#54392a', '#34231a')
    pr.wood(S, add([tube([(1.36, 0.0, 6.62), (1.40, 0.70, 6.50), (1.415, 0.98, 6.46), (1.44, 1.2, 6.42)], [0.012, 0.014, 0.012, 0.012], 8, smooth=3), tube([(1.33, 1.21, 6.42), (1.44, 1.225, 6.42), (1.55, 1.21, 6.42)], [0.016, 0.02, 0.016], 8, smooth=3)]), pr.PALE, 0.2)
    pr.jar(S, 2.2, 0, 4.32, 'crock', 0.10, 0.15, '#6a6052', '#4a4438', 5)
    pr.jar(S, -2.3, 0, 5.85, 'crock', 0.10, 0.15, '#6a6052', '#4a4438', 6)
    pr.cat(S, 1.62, 0.55, 4.42, 205, 0.95, ('#3a332e', '#1c1816'))
    # curtains on their iron rails for the ones who are worst
    for s, z, x0, x1, c in ((-1, 6.68, 2.05, 3.36, '#8c8064'), (-1, 8.22, 2.35, 3.36, '#9a907a'), (1, 3.58, 2.05, 3.36, '#94866a')):
        a, b = sorted((s * x0, s * x1))
        pr.curtain(S, a, b, 0.14, 2.28, z, 7, 0.075 if z < 4 else 0.05, c, None, int(z * 10), p=(0, 210, 0.1, 0.22), gather=0.08)
        pr.iron(S, tube([(s * 1.45, 2.302, z), (s * 3.4, 2.302, z)], 0.009, 7), 0.15)
        pr.iron(S, tube([(s * 1.46, 2.30, z), (s * 1.46, RH - 0.1, z + (0.05 if z < 4 else -0.05))], 0.006, 6), 0.15)
    # rushes strewn
    rr = rng(4)
    st = []
    for k in range(120):
        x, z = (rr.random() - .5) * 2.4, 2.6 + rr.random() * 8.0
        a, L = rr.random() * 3.14, 0.07 + 0.13 * rr.random()
        st.append(tube([(x, 0.016, z), (x + np.cos(a) * L, 0.020, z + np.sin(a) * L)], 0.0022, 4))
    S.add(add(st), 'straw', '#8a7a48', '#645632', ink=0.4)
    # over each bed a little cross of rushes and the name-board of whoever lies there
    for s in (-1, 1):
        W = onwall('left' if s < 0 else 'right', RX, RZ)
        for i, z in enumerate(BEDS[1:]):
            if s > 0 and min(abs(z - q) for q in LANC) < 0.5:
                continue
            S.add(W(add([rope([(z, 1.50, 0.018), (z, 1.72, 0.018)], 0.009, 0), rope([(z - 0.075, 1.645, 0.022), (z + 0.075, 1.645, 0.022)], 0.009, 0)])), 'straw', '#a08c58', '#6e5c38', ink=0.7)


def far_end(S, R):
    # ---- the altar: step, block, linen with its fringe, a worked frontal, the cross and two lights
    st = [box(-1.5 + 0.75 * k + .004, -1.5 + 0.75 * (k + 1) - .004, 0, 0.17, RZ - 1.42, RZ, 0.018, (5, 1, 6), 0.004, k) for k in range(4)]
    S.add(add(st), 'stone', '#857c6c', '#6c655a', (0.3, 0.4, 0.5))
    y0, z0, z1 = 0.17, RZ - 0.86, RZ - 0.12
    S.add(add([box(-0.88, 0.88, y0, y0 + 0.86, z0 + 0.04, z1, 0.012, (6, 3, 2), 0.004, 5), box(-0.95, 0.95, y0 + 0.86, y0 + 0.96, z0 - 0.03, z1, 0.02, (8, 1, 2), 0.004, 6)]), 'stone', '#8e8676', '#726a5e', (0.3, 0.4, 0.3))
    fz = lambda u: z0 + 0.018 - 0.010 * np.sin(u * 40) - 0.006 * np.sin(u * 17)
    S.add(thick(grid(lambda u, v: (-0.80 + 1.6 * u, y0 + 0.08 + v * 0.76, fz(u) - 0.004), 60, 6, T=lambda u, v: (v * .76, u * 1.6, 0 * u)), 0.005), 'cloth', '#6a2420', None, (0, 220, 0.1, 0.12))
    gl = []
    q = lambda pts: gl.append(Mesh(np.c_[A(pts)[:, 0], A(pts)[:, 1] + y0, [fz((x + .8) / 1.6) - 0.014 for x in A(pts)[:, 0]]], earcut([A(pts)])[1], crease=-1))
    q([(-0.03, 0.14), (0.03, 0.14), (0.03, 0.44), (0.17, 0.44), (0.17, 0.50), (0.03, 0.50), (0.03, 0.66), (-0.03, 0.66), (-0.03, 0.50), (-0.17, 0.50), (-0.17, 0.44), (-0.03, 0.44)])
    for s in (-1, 1):
        q([(s * 0.46, 0.60), (s * 0.55, 0.42), (s * 0.46, 0.24), (s * 0.37, 0.42)])
        q([(s * 0.77, 0.10), (s * 0.735, 0.10), (s * 0.735, 0.78), (s * 0.77, 0.78)])
    S.add(add(gl), 'cloth', '#a8843e', None, (0, 260, 0, 0), ink=0.7)
    S.add(thick(grid(lambda u, v: (-0.97 + 1.94 * u, np.where(v < 0.8, y0 + 0.972, y0 + 0.972 - (v - 0.8) * 0.75 + 0.012 * np.sin(u * 60) * (v > .98)), np.where(v < 0.8, z1 + 0.0 - (z1 - z0 + 0.045) * v / 0.8, z0 - 0.045 - 0.008 * np.sin(u * 38) * (v - .8) * 5)), 70, 14), 0.005), 'sheet', '#c4bca8', '#988b72', (0, 0, 0, 0.3))
    top = y0 + 0.98
    c = add([box(-0.032, 0.032, top + 0.10, top + 1.02, RZ - 0.42, RZ - 0.37, 0.008, (1, 8, 1), 0.002, 3, long='y'), box(-0.26, 0.26, top + 0.70, top + 0.765, RZ - 0.42, RZ - 0.37, 0.008, (6, 1, 1), 0.002, 4)])
    pr.wood(S, c, ('#5a4028', '#40301f'), 0.2)
    S.add(add([lathe([(0.12, top), (0.13, top + 0.015), (0.06, top + 0.05), (0.035, top + 0.10), (0.05, top + 0.12)], 20).move(0, 0, RZ - 0.395)] + [ball(0.03, n=10).move(x, y, RZ - 0.395) for x, y in ((0, top + 1.03), (-0.275, top + 0.732), (0.275, top + 0.732))]), 'brass', '#a07c3a', '#5a4226', (0.1,), shine=0.6)
    body = lambda p: smin(smin(smin(s_cap(p, (0, 0.62, -0.03), (0.0, 0.42, -0.035), 0.034, 0.026), s_cap(p, (0, 0.40, -0.035), (0.008, 0.16, -0.03), 0.024, 0.013), 0.02), s_ell(p, (-0.012, 0.725, -0.045), (0.026, 0.034, 0.028)), 0.012), smin(s_cap(p, (-0.02, 0.655, -0.028), (-0.21, 0.728, -0.02), 0.014, 0.010), s_cap(p, (0.02, 0.655, -0.028), (0.21, 0.728, -0.02), 0.014, 0.010), 0.004), 0.015)
    S.add(sdf(body, (-0.24, 0.12, -0.085), (0.24, 0.78, 0.01), 0.009).move(0, top + 0.02, RZ - 0.42), 'skin', '#a88c70', ink=0.8)
    for x, sd in ((-0.60, 1), (0.60, 2)):
        S.add(lathe([(0.075, top), (0.08, top + 0.012), (0.03, top + 0.04), (0.02, top + 0.09), (0.032, top + 0.12), (0.02, top + 0.15), (0.05, top + 0.19), (0.052, top + 0.20), (0.015, top + 0.20)], 18).move(x, 0, RZ - 0.5), 'brass', '#a07c3a', '#5a4226', (0.1,), shine=0.6)
        pr.candle(S, x, top + 0.20, RZ - 0.5, 0.26 + 0.05 * sd, 0.020, seed=sd + 3)
        S.lamp((x, top + 0.62, RZ - 0.52), '#ffbc78', 0.85, 0.03, 5)
        S.glows.append(((x, top + 0.58, RZ - 0.52), 0.9, '#ffac5c', 0.18))
    # a small round window over it, five petals of old glass
    Wb = onwall('back', RX, RZ)
    a = np.linspace(0, 6.2832, 33)[:-1]
    o = np.stack([np.cos(a) * 0.40, 3.78 + np.sin(a) * 0.40], 1)
    S.add(Wb(lathe([(0.40, 0), (0.42, 0.03), (0.50, 0.035), (0.53, 0.0)], 40, cap=False).rot('x', 90).move(0, 3.78, 0.002)), 'stone', '#8e8676', '#726a5e', (0, 0.4, 0.3))
    S.add(Wb(plate(o, 0.01).move(0, 0, 0.004)), 'stained', '#ffffff', p=(0.55, 12, 0.3), shadow=False, ink=0.6)
    T = [tube([(np.cos(k * 1.2566 + 1.57) * 0.21 + np.cos(q) * 0.155, 3.78 + np.sin(k * 1.2566 + 1.57) * 0.21 + np.sin(q) * 0.155, 0.02) for q in np.linspace(0, 6.2832, 19)[:-1]], 0.018, 6, closed=True) for k in range(5)]
    S.add(Wb(add(T)), 'stone', '#8e8676', '#726a5e', (0, 0.4, 0.3))
    # the healer in her niche on the left: Saint with a jar; ex-votos of wax hung under her
    for sx in (-1.95,):
        n = shell.arch(0.52, 1.05, 'round', 12, sx, 1.62)
        S.add(Wb(shell.dressing(n, 0.09, 4, 0.03, 0.06, 0.25)), 'stone', '#8e8676', '#726a5e', (0.4, 0.4, 0.4))
        S.add(Wb(plate(n, 0.01).move(0, 0, 0.006)), 'plain', '#2c3038', '#1c1e24', ink=0.6)
        g = lambda p: smin(smin(smin(s_cap(p, (0, 0.05, 0), (0, 0.46, 0), 0.115, 0.075), s_ell(p, (0, 0.70, 0.0), (0.055, 0.075, 0.06)), 0.04), s_cap(p, (-0.10, 0.52, 0), (-0.03, 0.40, 0.10), 0.035, 0.026), 0.03), smin(s_cap(p, (0.10, 0.52, 0), (0.03, 0.40, 0.10), 0.035, 0.026), s_ell(p, (0, 0.44, 0.125), (0.035, 0.05, 0.035)), 0.01), 0.02)
        S.add(Wb(sdf(g, (-0.2, 0, -0.13), (0.2, 0.82, 0.19), 0.016).move(sx, 1.66, 0.09)), 'stone', '#9c927e', '#7c7466', (0, 0.4, 0))
    pr.candle(S, -2.12, 1.60, RZ - 0.14, 0.09, 0.013, seed=9, k=0.18)
    # ---- the physic cupboard on the right, open, its shelves of drugs; the linen press by it
    x0, x1, z = 1.72, 3.05, RZ - 0.42
    C = [box(x0, x0 + 0.05, 0, 2.05, z, RZ - 0.02, 0.008, (1, 10, 2), 0.004, 3, long='y'), box(x1 - 0.05, x1, 0, 2.05, z, RZ - 0.02, 0.008, (1, 10, 2), 0.004, 4, long='y'), box(x0 - 0.05, x1 + 0.05, 2.05, 2.12, z - 0.05, RZ - 0.02, 0.014, (8, 1, 2), 0.005, 5), box(x0, x1, 0, 0.78, z + 0.01, z + 0.03, 0.006, (8, 4, 1), 0.004, 6)]
    for k, y in enumerate((0.80, 1.22, 1.63)):
        C.append(box(x0 + 0.05, x1 - 0.05, y - 0.035, y, z, RZ - 0.04, 0.006, (8, 1, 2), 0.004, 7 + k))
        pr.goods(S, x0 + 0.08, x1 - 0.06, y, RZ - 0.23, 60 + k * 9, 'x', ['crock', 'albarello', 'bottle', 'flask', 'jug', 'albarello', 'rolls', 'box'])
    C.append(box(x0 - 0.52, x0 - 0.02, 0.84, 2.02, z - 0.02, z + 0.01, 0.006, (3, 8, 1), 0.004, 12, long='y'))
    pr.wood(S, add(C), pr.WOOD, 0.4)
    pr.iron(S, add([box(x0 - 0.40, x0 + 0.02, y - 0.016, y + 0.016, z - 0.030, z - 0.022, 0.003) for y in (1.02, 1.84)]), 0.2)


def herbs_(S, R):
    y = RH - 0.27
    K = [('#5e6640', '#3e452c'), ('#6e6a42', '#4a462c'), ('#5a6250', '#3a4236'), ('#746a4e', '#4c4432')]
    for k, (x, z, L) in enumerate(((-1.25, 4.0, .44), (-0.78, 4.0, .34), (1.32, 4.0, .40), (-1.6, 6.0, .42), (-0.62, 6.0, .34), (0.95, 6.0, .38), (1.75, 6.0, .36), (-1.2, 8.0, .4), (0.8, 8.0, .36), (1.5, 8.0, .4))):
        pr.herbs(S, x, y - 0.05, z - 0.13, L, 11 + k, K[k % 4], n=22, spread=0.085)
        pr.iron(S, lathe([(0.007, 0), (0.007, 0.05)], 6).rot('x', 90).move(x, y + 0.03, z - 0.11), 0.2, ink=0.4)
    pr.onions(S, 0.9, y + 0.02, 3.86, 8, 5)
    pr.onions(S, -1.9, y + 0.02, 7.86, 8, 7)
    # over the first tie, nearest us: a row of splints, a hanging basin, a bunch of wormwood
    pr.herbs(S, -1.02, y - 0.05, 2.0 - 0.13, 0.36, 41, K[2], n=26, spread=0.09)


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
