"""The Scriptorium inside. A tall hall of honey sandstone, the door behind us. The whole far wall is the book presses, their
doors standing open on shelves of leather backs, chained books in the middle bay, pigeonholes of charters over them and a
ladder up; a carrel under every side lancet, two of them with a brother bent at his page; leaves drying on a line across the
hall; an iron corona; the colour table with its shells, slab and gold; the moon coming in long and cold from the right.
Brother Lucan at his own desk in the middle of the floor."""
import sys
from base import *
import base, seats, seated_hands

NAME = 'scriptorium'
RX, RZ, RH = 3.0, 9.0, 6.4
RR = RH + 3.2
CORONA = (-0.35, 3.10, 5.7)
KEEPER = dict(p=(0.35, 0, 4.1), ppm=325, flip=False)
LAMPS = [(CORONA, 1.5), ((1.0, 1.55, 4.0), 0.7), ((-2.55, 1.25, 4.5), 0.45), ((2.55, 1.25, 7.0), 0.45)]
LZ = (2.0, 4.5, 7.0)
FOLK = True        # table_scriptorium.py: over the desk the drawn brothers and their hands are left out


def build():
    S = Scene(dict(cx=-0.05, cz=0.75, HZ=530, E=1.65, th=0.045 * np.sin(0.6)), 7171)
    R = rng(9)
    S.vig, S.expo = 0.55, 1.35
    S.focus = (-0.05, 0.05)
    S.amb = (0.036, 0.040, 0.056)
    S.soot = (4.8, 8.5, 0.4)
    S.stains = [(0, 0, 4.0, 1.0, 0.3, '#29251f'), (-3, 0.2, 5.8, 1.5, 0.35, '#2e2a22'), (3, 0.2, 5.8, 1.5, 0.35, '#2e2a22'), (-3, 2.0, 7.0, 1.2, 0.3, '#33301f'), (3, 1.9, 4.5, 1.1, 0.35, '#33301f'), (-0.35, 6.4, 5.7, 1.4, 0.4, '#17110d')]
    for side, sd in (('left', 721), ('right', 722), ('back', 723)):
        ho = [shell.arch(0.8, 2.8, 'pointed', 16, z - Z0, 2.0) for z in LZ] if side != 'back' else ()
        wall(S, side, RX, RZ, RH if side != 'back' else RR, 'sand', sd, holes=ho, tool=0.4)
        if side != 'back':
            W = onwall(side, RX, RZ)
            for k, z in enumerate(LZ):
                S.add(W(shell.dressing(shell.arch(0.8, 2.8, 'pointed', 16, z, 2.0), 0.15, 5 + k, 0.028, 0.16, 0.36)), 'stone', '#a08258', '#826848', (0.4, 0.4, 0.4))
                pane(S, side, RX, RZ, shell.arch(0.8, 2.8, 'pointed', 16, z - Z0, 2.0), bars=(1, 4), k=0.50 if side == 'right' else 0.26, depth=0.36, lead='diamond')
    floor(S, RX, RZ, 'flags', 41, ('#5c564b', '#4b4a4a'), dish=lambda x, y: -0.016 * np.exp(-((x - RX) / 0.7) ** 2))
    S.add(box(-RX - 1, RX + 1, -0.3, 11, Z0 - 0.5, Z0), 'plain', '#2a2622')
    S.add(box(-RX - 1, RX + 1, -0.3, 11, RZ + 0.56, RZ + 0.8), 'plain', '#141210')
    roof(S, R)
    S.moon((-0.72, -0.62, -0.10), k=3.4, ang=0.02, n=8, haze=0.028, box=(-RX, RX, RZ))
    presses(S, R)
    for z in LZ:
        for s in (-1, 1):
            carrel(S, R, s, z)
    if FOLK:
        for w in ('reader', 'writer'):
            q = seats.foot(w); pr.stool(S, q[0], 0, q[2], 0.17, 0.45, 12 if w == 'reader' else 11)
        seated_hands.brothers(S, {w: (l * 1.12, l * 0.92, l * 0.72) for w, l in (('reader', .75), ('writer', .72))})
    drying(S, R)
    pr.ring_of_lights(S, CORONA, 0.56, RH - 0.25, 8, 3, 2.4)
    colours(S, R)
    clutter(S, R)
    if FOLK: S.meshes = [t for t in S.meshes if not ((t[0].V.min(0) > (1.95, -.01, 7.65)).all() and (t[0].V.max(0) < (2.42, .72, 8.30)).all())]      # a crock of rolled charters: one roll stuck out behind the writer's back like a part of him
    S.lamp((0.3, 2.4, 0.2), '#a8b4d4', 0.55, 0.35, 5)
    S.lamp((0.98, 1.58, 4.0), '#ffc284', 0.55, 0.04, 5)       # the candle on Lucan's desk (he brings it with him)
    keeper_shadow(S, (0.18, 0, 4.1), 1.70, 0.24)
    S.add(box(0.75, 1.20, 0.0, 1.05, 3.9, 4.3), 'plain', see=False)
    for x, a in ((-RX, 1), (RX, -1)):
        S.add(shell.cobweb((x, 5.2, RZ - 0.02), (a, 0, 0), (0, -1, 0), 0.7, 3), 'plain', '#8a8a88', ink=0, shadow=False)
    return S


def roof(S, R):
    c, P = pr.OAK, []
    for z in (1.5, 3.25, 5.75, 8.3):
        P.append(beam((-RX, RH - 0.14, z), (RX, RH - 0.14, z), 0.25, 0.28, 0.022, 0.012, int(R.integers(1e6)), seg=28, freq=3, bow=0.03))
        for s in (-1, 1):
            P.append(beam((s * (RX - 0.09), RH - 1.7, z), (s * (RX - 0.09), RH - 0.2, z), 0.18, 0.18, 0.018, 0.008, int(R.integers(1e6)), up=(0, 0, 1)))
            t = np.linspace(0, np.pi / 2, 12)
            q = np.stack([s * (RX - 0.18 - np.sin(t) * 1.45), RH - 1.6 + (1 - np.cos(t)) * 1.38, 0 * t + z], 1)
            P.append(roughen(sweep(q, [(-.075, -.085), (.075, -.085), (.075, .085), (-.075, .085)], up=(0, 0, 1)), 0.006, 4, 3))
            P.append(beam((s * RX, RH, z), (0, RR, z), 0.18, 0.2, 0.018, 0.009, int(R.integers(1e6)), seg=16))
            k = plate([(0, 0), (0.26, 0), (0.25, -0.05), (0.16, -0.13), (0.10, -0.26), (0, -0.32)], 0.24, 0.012)
            S.add(k.place((s * RX, RH - 1.70, z - s * 0.12), (-s, 0, 0), (0, 1, 0), (0, 0, s)), 'stone', '#a08258', '#826848', (0.3, 0.3, 0.3))
        P.append(beam((-1.25, RH + 1.9, z), (1.25, RH + 1.9, z), 0.14, 0.18, 0.016, 0.008, 5))
    L = np.hypot(RX, RR - RH)
    for s in (-1, 1):
        n = A((-s * (RR - RH) / L, -RX / L, 0))
        for t in (0.3, 0.62):
            P.append(beam((s * RX * (1 - t), RH + (RR - RH) * t - 0.06, -.4), (s * RX * (1 - t), RH + (RR - RH) * t - 0.06, RZ), 0.13, 0.15, 0.014, 0.008, 7, seg=20))
        b, _ = shell.boards(RZ + 0.4, L + 0.05, 0.22, 60 + s, nails=0)
        pr.wood(S, b.place((s * RX, RH, -0.4) - n * 0.02, (0, 0, 1), (-s * RX / L, (RR - RH) / L, 0), n), ('#4e3c2a', '#3a3026'), 0.5)
        q = plate([(-1.2, -.5), (RZ + .8, -.5), (RZ + .8, L + .3), (-1.2, L + .3)], 0.1)
        S.add(q.place((s * RX, RH, 0) - n * 0.09, (0, 0, 1), (-s * RX / L, (RR - RH) / L, 0), -n), 'plain', '#0e0b0a')
    pr.wood(S, add(P), c, 0.35)


def presses(S, R):
    x0, x1, z, H, n = -RX + 0.05, RX - 0.05, RZ - 0.55, 3.45, 5
    bw = (x1 - x0) / n
    P, D = [], []
    for k in range(n + 1):
        x = min(max(x0 + k * bw, x0 + 0.045), x1 - 0.045)
        P.append(box(x - 0.045, x + 0.045, 0.10, H - 0.18, z - 0.01, RZ - 0.02, 0.010, (1, 18, 2), 0.004, 10 + k, long='y'))
        P.append(box(x - 0.058, x + 0.058, 0.10, H - 0.18, z - 0.03, z - 0.008, 0.008, (1, 18, 1), 0.003, 20 + k, long='y'))
    P.append(box(x0 - 0.02, x1 + 0.02, 0, 0.12, z - 0.06, RZ - 0.02, 0.014, (16, 1, 2), 0.005, 31))
    # cornice: three mouldings, dentils under the last
    P += [box(x0 - 0.01, x1 + 0.01, H - 0.20, H - 0.12, z - 0.05, RZ - 0.02, 0.012, (16, 1, 2), 0.004, 32), box(x0 - 0.02, x1 + 0.02, H - 0.12, H - 0.05, z - 0.10, RZ - 0.02, 0.022, (16, 1, 2), 0.004, 33), box(x0 - 0.03, x1 + 0.03, H - 0.05, H, z - 0.16, RZ - 0.02, 0.014, (16, 1, 2), 0.004, 34)]
    P += [box(x, x + 0.045, H - 0.165, H - 0.12, z - 0.085, z - 0.045, 0.004) for x in np.arange(x0 + 0.03, x1 - 0.05, 0.10)]
    sh = (0.40, 1.00, 1.58, 2.14, 2.68)
    B = pr.Books(S, 77)
    for k in range(n):
        a, b = x0 + k * bw + 0.05, x0 + (k + 1) * bw - 0.05
        if k == 0:
            continue
        for j, y in enumerate((0.13,) + sh):
            if j:
                P.append(box(a - .01, b + .01, y - 0.032, y, z + 0.015, RZ - 0.03, 0.006, (6, 1, 2), 0.004, k * 7 + j))
            hm = (sh[j] if j < len(sh) else H - 0.22) - y - 0.05
            B.row(a, b, y + 0.002, z + 0.15, min(0.46, hm), 0.21, (0.92, 0.6, 0.9, 0.95, 0.75, 0.8)[(j + k) % 6])
    pr.wood(S, add(P), ('#5c4129', '#48382a'), 0.35)
    S.add(box(x0, x1, 0.1, H - 0.2, RZ - 0.05, RZ - 0.02), 'wood', '#2a1e14', ink=0.5)
    # the doors: panelled, each hung on straps; the first bay shut and double locked, one half shut
    def leaf(w, h):
        q = [box(0, w, 0.0, h, 0.010, 0.022, 0.003, (3, 12, 1), 0.002, int(R.integers(1e6)), long='y')]
        for a, b in ((0, 0.055), (w - 0.055, w)):
            q.append(box(a, b, 0, h, 0, 0.032, 0.006, (1, 14, 1), 0.003, int(R.integers(1e6)), long='y'))
        for y in (0, h * 0.33, h * 0.66, h - 0.07):
            q.append(box(0.05, w - 0.05, y, y + 0.07, 0.001, 0.031, 0.006, (4, 1, 1), 0.003, int(R.integers(1e6))))
        i = [plate([(0.0, -0.014), (w * 0.62, -0.012), (w * 0.72, -0.03), (w * 0.80, 0), (w * 0.72, 0.03), (w * 0.62, 0.012), (0.0, 0.014)], 0.005, 0.0012).move(0, y, -0.006) for y in (h * 0.14, h * 0.86)]
        return add(q), add(i)
    ir = []
    hh = H - 0.36
    for k in range(n):
        a, b = x0 + k * bw + 0.05, x0 + (k + 1) * bw - 0.05
        w = (b - a) / 2 - 0.004
        for s, hx in ((1, a), (-1, b)):
            ang = 0 if k == 0 else (38 if (k == 3 and s < 0) else 96 + 9 * R.random())
            m, i = leaf(w, hh)
            for q, L in ((m, D), (i, ir)):
                if s < 0:
                    q.scale(-1, 1, 1)
                q.rot('y', s * ang).move(hx, 0.14, z - 0.034)
                L.append(q)
    a = x0 + 0.05
    ir += [rbox(0.085, 0.11, 0.012, 0.004).move(x0 + bw / 2, 1.42, z - 0.042), rbox(0.11, 0.035, 0.03, 0.005).move(x0 + bw / 2, 1.95, z - 0.05), rbox(0.06, 0.07, 0.03, 0.01).move(x0 + bw / 2, 1.88, z - 0.065)]
    # chained books in the middle bay: a rod along the shelf edge, a chain from each cover
    m0, m1 = x0 + 2 * bw + 0.05, x0 + 3 * bw - 0.05
    for y in (1.00, 1.58):
        ir.append(tube([(m0, y - 0.05, z - 0.012), (m1, y - 0.05, z - 0.012)], 0.0075, 7))
        for x in np.linspace(m0 + 0.09, m1 - 0.09, 6):
            ir.append(chain((x, y + 0.20 + 0.08 * R.random(), z + 0.03), (x + 0.02, y - 0.05, z - 0.015), 0.030, 0.0030, 0.10))
    pr.wood(S, add(D), ('#66482e', '#4e3c2a'), 0.4)
    pr.iron(S, add(ir), 0.12, ink=0.7)
    B.done()
    # ---- over the cornice: pigeonholes of charters
    y0, y1, zz = H + 0.0, H + 1.18, RZ - 0.34
    C, nx, ny = [], 13, 3
    X = np.linspace(x0 + 0.2, x1 - 0.2, nx + 1)
    for x in X:
        C.append(box(x - 0.011, x + 0.011, y0, y1, zz, RZ - 0.02, 0.003, (1, 6, 1), 0.002, int(x * 50) & 255, long='y'))
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * j / ny
        C.append(box(X[0] - .02, X[-1] + .02, y - 0.012, y + 0.012, zz - 0.005, RZ - 0.02, 0.003, (14, 1, 1), 0.002, j + 70))
    C.append(box(X[0] - .06, X[-1] + .06, y1 + 0.01, y1 + 0.06, zz - 0.05, RZ - 0.02, 0.014, (14, 1, 1), 0.003, 75))
    pr.wood(S, add(C), ('#54402b', '#41352a'), 0.4)
    S.add(box(X[0], X[-1], y0, y1, RZ - 0.05, RZ - 0.02), 'plain', '#1c140e', ink=0.4)
    for i in range(nx):
        for j in range(ny):
            q = R.random()
            cx, cy = (X[i] + X[i + 1]) / 2, y0 + (y1 - y0) * j / ny + 0.012
            if q < 0.14:
                continue
            if q < 0.34:        # a box of loose leaves
                S.add(box(cx - 0.17, cx + 0.17, cy, cy + 0.20 + 0.08 * R.random(), zz - 0.012, RZ - 0.06, 0.006), 'leather', ('#5a4630', '#4a2c22', '#3c4438')[int(R.integers(3))], ink=0.8)
                S.add(rbox(0.10, 0.045, 0.002, 0.001).move(cx, cy + 0.13, zz - 0.0145), 'sheet', '#a89a78', ink=0.5)
                continue
            for k in range(1 + int(R.integers(5))):
                a, b = cx - 0.13 + 0.065 * k, cy + 0.030 + (0.055 if k % 2 else 0)
                pr.scroll(S, (a, b, zz - 0.02 - 0.05 * R.random()), (a + 0.01, b, RZ - 0.08), 0.022 + 0.008 * R.random(), k + i, ('#b0a07a', '#9a8a66', '#a8986e')[k % 3], seal=R.random() < 0.3)
    # ---- the ladder, a book forgotten on a rung
    a0, a1, b0, b1 = A((0.82, 0, z - 0.92)), A((0.90, H + 0.35, z - 0.16)), A((1.40, 0, z - 0.92)), A((1.32, H + 0.35, z - 0.16))
    L = [beam(a0, a1, 0.032, 0.062, 0.010, 0.004, 5, up=(0, 0, 1)), beam(b0, b1, 0.032, 0.062, 0.010, 0.004, 6, up=(0, 0, 1))]
    for k in range(1, 13):
        t = k / 13
        L.append(tube([a0 + (a1 - a0) * t, (a0 + a1) / 2 + (a1 - a0) * (t - .5) + (b0 - a0) * 0.5 + A((0.0, 0.004, 0)), b0 + (b1 - b0) * t], 0.0155, 8, smooth=3))
    pr.wood(S, add(L), ('#7a5c3a', '#5e4a34'), 0.3, 1.4, worn=0.6)
    t = 7 / 13
    q = (a0 + (a1 - a0) * t + b0 + (b1 - b0) * t) / 2
    pr.book(S, q + A((-0.12, 0.016, -0.09)), 0.18, 0.24, 0.045, '#5e2620', (1, 0, 0), (0, 0, 1), 5)


def carrel(S, R, s, zc):
    """a desk under its window: panelled sides, a sloped top with a ledge, a shelf for the books in hand"""
    W = onwall('left' if s < 0 else 'right', RX, RZ)
    z0, z1 = zc - 0.52, zc + 0.52
    P = []
    sd = int(zc * 10) + (s > 0)
    dp = 0.62
    for z in (z0, z1):
        if zc > 2.1 or z == z1:
            pan = [box(z - 0.016, z + 0.016, 0.04, 1.40, 0.05, dp - 0.04, 0.004, (1, 8, 3), 0.003, sd, long='y')]
            for a, b in ((0.0, 0.07), (dp - 0.07, dp)):
                pan.append(box(z - 0.028, z + 0.028, 0.0, 1.46, a, b, 0.008, (1, 9, 1), 0.004, sd + 1, long='y'))
            for y in (0.06, 0.70, 1.38):
                pan.append(box(z - 0.027, z + 0.027, y, y + 0.075, 0.05, dp - 0.05, 0.007, (1, 1, 4), 0.003, sd + 2, long='z'))
            pan.append(lathe([(0.02, 1.46), (0.034, 1.485), (0.028, 1.52), (0.010, 1.545), (0.0001, 1.548)], 12).move(z, 0, dp - 0.035))
            P += pan
    q = [box(z0 + 0.03 + k * (z1 - z0 - .06) / 5 + .002, z0 + 0.03 + (k + 1) * (z1 - z0 - .06) / 5 - .002, 0.05, 0.74, dp - 0.10, dp - 0.075, 0.005, (2, 6, 1), 0.003, sd + k, long='y') for k in range(5)]
    q += [box(z0 + 0.02, z1 - 0.02, 0.0, 0.08, dp - 0.12, dp - 0.06, 0.008, (8, 1, 1), 0.004, sd + 9), box(z0 + 0.02, z1 - 0.02, 0.70, 0.79, dp - 0.12, dp - 0.06, 0.008, (8, 1, 1), 0.004, sd + 10)]
    P += q
    # the slope
    lo, hi = 0.80, 1.05
    t = rbox(z1 - z0 - 0.06, 0.036, 0.66, 0.008, (8, 1, 5), 0.003, sd + 11)
    an = np.degrees(np.arctan2(hi - lo, dp))
    P.append(t.rot('x', an).move(zc, (lo + hi) / 2, dp / 2 + 0.01))
    P.append(box(z0 + 0.05, z1 - 0.05, lo - 0.005, lo + 0.035, dp + 0.005, dp + 0.028, 0.006, (8, 1, 1), 0.002, sd + 12))
    P.append(box(z0 + 0.03, z1 - 0.03, 1.60, 1.635, 0.0, 0.28, 0.006, (8, 1, 2), 0.003, sd + 13))
    for z in (z0 + 0.15, z1 - 0.15):
        P.append(plate([(0, 0), (0.24, 0), (0.22, -0.03), (0.08, -0.07), (0.03, -0.17), (0, -0.18)], 0.035, 0.004).rot('y', -90).move(z + 0.018, 1.60, 0))
    pr.wood(S, W(add(P)), ('#594029', '#47382a'), 0.45)
    # on it: the open copy, exemplar leaning on the shelf wall, candle in its iron cup, horn in its hole, a knife
    n = 1 if s < 0 else -1
    o = A((s * RX, 0, 0))
    slope = lambda t: lo + (hi - lo) * (1 - t)     # t: 0 at the wall, 1 at the front
    X = lambda t: s * (RX - dp * t)
    # the book lies on the slope facing its reader, who sits toward the room
    mk = Scene.__new__(Scene)
    mk.meshes, mk.obj, mk.tags, mk.glows, mk.lamps = [], [], [''], [], []
    pr.openbook(mk, 0, 0, 0, 0.17, 0.25, 0, sd, lines=0.0125, c=('#4a2a1e', '#33402c', '#28384a')[sd % 3], ribbon=None)
    a = np.radians(an)
    ey = A((-s * np.sin(a) * 1.0, np.cos(a), 0))
    ez = A((s * np.cos(a), np.sin(a), 0))       # from the reader up the page, toward the wall
    ex = np.cross(ey, ez)
    for (m, i, a_, b_) in mk.meshes:
        ob = mk.obj[i]
        m.place(A((X(0.67), slope(0.67) + 0.022, zc + 0.02)), ex, ey, ez)      # near the edge: seen past the desk's side, and under its reader's hands
        S.meshes.append((m, len(S.obj), a_, b_))
        S.obj.append(ob)
    c = (X(0.22), slope(0.22) + 0.02, zc - 0.36 if zc < 6 else zc - 0.37)
    lit = not (s < 0 and zc == 2.0)
    pr.candle(S, *c, 0.12 + 0.04 * R.random(), 0.0125, lit=lit, seed=sd, dish='iron')
    if lit:
        S.lamp((c[0] - s * 0.02, c[1] + 0.20, c[2]), '#ffbc78', 0.42 if zc > 2.1 else 0.3, 0.02, 4, 0.35)
    S.add(lathe([(0.010, -0.05), (0.022, 0.0), (0.026, 0.05), (0.022, 0.052), (0.0001, 0.02)], 12).rot('z', s * 10).move(X(0.20), slope(0.2) + 0.03, zc + 0.36), 'hide', '#4a4034', '#2c241c', shine=0.5)
    pr.quill(S, (X(0.20), slope(0.2) + 0.05, zc + 0.36), (-s * 0.35, 1, -0.2), 0.24)
    B = pr.Books(S, sd + 5)
    pl = lambda m: W(m)
    B.row(z0 + 0.06, z0 + 0.06 + 0.32 + 0.4 * R.random(), 1.637, 0.0, 0.30, 0.17, 0.8, place_=lambda m: W(m.rot('y', 180).move(2 * (z0 + 0.35), 0, 0.14)))
    B.done()
    if R.random() < 0.7:
        pr.scroll(S, (s * (RX - 0.14), 1.665, z1 - 0.32), (s * (RX - 0.16), 1.665, z1 - 0.06), 0.026, sd, seal=True)
    if not ((s < 0 and zc == 4.5) or (s > 0 and zc == 7.0)):
        pr.stool(S, s * (RX - 1.02), 0, zc + s * 0.12, 0.165, 0.45, sd)


def drying(S, R):
    """leaves on the line, no two hanging alike"""
    n = 40
    f = lambda t: A((-RX + 2 * RX * t, 3.02 - 0.34 * np.sin(np.pi * t), 6.4))
    S.add(tube([f(t) for t in np.linspace(0, 1, n)], 0.0035, 5), 'straw', '#8a7a58', ink=0.6)
    r = rng(23)
    x = 0.10
    P = []
    while x < 0.93:
        w, h = 0.22 + 0.08 * r.random(), 0.30 + 0.10 * r.random()
        if r.random() < 0.22:
            x += 0.05 + 0.05 * r.random()
            continue
        p, q = f(x), f(x + w / (2 * RX))
        cu, tw = 0.03 + 0.06 * r.random(), (r.random() - .5) * 0.10
        def g(u, v):
            bx = p[0] + (q[0] - p[0]) * u
            by = p[1] + (q[1] - p[1]) * u - v * h * (1 - 0.03 * np.sin(u * np.pi))
            return bx + 0.01 * np.sin(v * 3), by, 6.4 + (cu * (v ** 2) * np.cos((u - .5) * 3.4) - cu * v ** 2 * 0.4) + tw * (u - .5) * v
        m = grid(g, 10, 12, T=lambda u, v: ((u - .5) * w, (.5 - v) * h, 0 * u))
        plain_ = r.random() < 0.25
        S.add(thick(m, 0.001), 'paper', ('#beb08a', '#b2a37c', '#c4b896')[int(r.integers(3))], ('#7a1e18', '#234a70')[int(r.integers(2))], (0 if plain_ else 0.0165, w * 0.38, h * 0.40, 1 if r.random() < 0.6 else 0), shine=0.05)
        for u in (0.12, 0.88):
            c = p + (q - p) * u
            P.append(rbox(0.013, 0.055, 0.018, 0.003).move(c[0], c[1] - 0.012, c[2]))
        x += w / (2 * RX) + 0.004 + 0.02 * r.random()
    pr.wood(S, add(P), pr.PALE, 0.5, 2)


def colours(S, R):
    x0, x1, z0, z1, h = -1.62, -0.42, 6.0, 7.05, 0.82
    pr.table(S, x0, x1, z0, z1, h, 0.05, 12, 4, ('#66492e', '#4e3c2a'), 0.07, 0.09)
    # stains of forty years' colour in the boards
    rr = rng(31)
    for k in range(12):
        a, b = x0 + 0.1 + rr.random() * 1.0, z0 + 0.08 + rr.random() * 0.8
        c = ('#7a241a', '#243e78', '#2e5a34', '#9a7424', '#1c1a1a')[k % 5]
        q = np.linspace(0, 6.2832, 15)[:-1]
        rad = (0.02 + 0.045 * rr.random()) * (1 + 0.3 * np.sin(q * 3 + k))
        S.add(plate(np.stack([a + np.cos(q) * rad, b + np.sin(q) * rad * 0.8], 1), 0.0005).place((0, h + 0.003, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)), 'food', c, None, (0.4, 0.2), ink=0.3)
    # porphyry slab, a heap of azurite ground on it, the muller
    S.add(box(-1.50, -1.08, h, h + 0.035, 6.14, 6.48, 0.008, (3, 1, 3), 0.002, 4), 'stone', '#5a2c34', '#40222a', (0, 1.0, 0), shine=0.9)
    S.add(sdf(lambda p: smax(s_ell(p, (0, 0, 0), (0.095, 0.022, 0.07)) + 0.006 * noise(p * 40, 3), -p[..., 1], 0.003), (-0.11, -0.005, -0.09), (0.11, 0.03, 0.09), 0.006).move(-1.30, h + 0.036, 6.30), 'food', '#24508e', '#163460', (0.3, 0.1))
    S.add(lathe([(0.036, 0), (0.038, 0.004), (0.030, 0.03), (0.024, 0.065), (0.030, 0.09), (0.020, 0.105), (0.0001, 0.107)], 18).move(-1.17, h + 0.036, 6.27), 'stone', '#6e3a42', '#40222a', (0, 0.8, 0), shine=0.9)
    # mussel shells of pigment
    for k, c in enumerate(('#a82c1a', '#24508e', '#347a50', '#c09428', '#beb8a8', '#1a1a1c', '#7a3a6a')):
        x, z = -0.66 - (k % 2) * 0.13, 6.12 + k * 0.105
        ry = 30 + k * 37
        sh = grid(lambda u, v: (0.055 * (v * np.cos(u * 6.2832)), 0.018 * v ** 2 + 0.004, 0.032 * v * np.sin(u * 6.2832) * (1 - 0.35 * np.cos(u * 6.2832))), 26, 6)
        S.add(pr.place(thick(sh, 0.003), x, h + 0.003, z, ry), 'food', '#2e3040', '#58566a', (0.3, 1.4), shine=0.7)
        S.add(pr.place(grid(lambda u, v: (0.040 * v * np.cos(u * 6.2832), 0.013 + 0.003 * (1 - v), 0.023 * v * np.sin(u * 6.2832)), 20, 3), x, h + 0.003, z, ry), 'food', c, None, (0.15, 1.4), shine=0.8, ink=0.7)
    # eggs for glair, brushes and quills in their pots, the gold book with a leaf lifting, a dog's-tooth burnisher
    pr.jar(S, -1.36, h, 6.80, 'bowl', 0.095, 0.075, '#6e5a40', '#4a3a28', 3)
    for k, (dx, dz) in enumerate(((-.03, -.02), (.035, -.012), (0, .035), (.002, .0))):
        S.add(ball(0.023, 0.030, 0.023, 14).rot('x', 60 + 40 * k).rot('y', 50 * k).move(-1.36 + dx, h + 0.055 + 0.02 * (k == 3), 6.80 + dz), 'food', '#c4b496', '#a08c6c', (0.05, 0.5))
    for x, z, k in ((-1.02, 6.88, 0), (-0.66, 6.90, 1)):
        pr.jar(S, x, h, z, 'albarello', 0.042, 0.12, ('#5e6a68', '#7a6448')[k], ('#3a4644', '#4a3a28')[k], 5 + k)
        for j in range(6):
            a, b = rr.random() * 6.28, 0.10 + 0.12 * rr.random()
            d = (np.cos(a) * b, 1, np.sin(a) * b)
            if k:
                pr.quill(S, (x + d[0] * .05, h + 0.06, z + d[2] * .05), d, 0.22 + 0.05 * rr.random())
            else:
                e = A((x, h + 0.05, z)) + A(d) * (0.20 + 0.05 * rr.random())
                pr.wood(S, tube([(x + d[0] * .05, h + 0.05, z + d[2] * .05), e], 0.0036, 5), pr.PALE, 0.5, 3)
                u = A(d) / np.linalg.norm(d)
                S.add(tube([e, e + u * 0.012, e + u * 0.030], [0.0042, 0.0055, 0.0006], 6), 'fur', '#3a2a20', ink=0.6)
    pr.openbook(S, -0.95, h, 6.62, 0.075, 0.095, 24, 9, lines=0, c='#5a2620', ribbon=None, th=0.012)
    S.add(thick(grid(lambda u, v: (-0.93 + 0.06 * u, h + 0.016 + 0.024 * u * u + 0.004 * np.sin(v * 6), 6.585 + 0.07 * v), 8, 6), 0.0005), 'brass', '#d8ac48', '#a07a2c', (0.0,), shine=1.2)
    pr.candle(S, -0.52, h, 6.94, 0.13, 0.013, seed=4, dish='iron', k=0.45)
    pr.stool(S, -1.0, 0, 5.62, 0.17, 0.45, 15)


def clutter(S, R):
    # an iron-bound chest under the shut bay, books on it waiting to be mended
    x0, x1, z0, z1 = -2.80, -1.90, 7.55, 8.12
    P = [box(x0, x1, 0.04, 0.46, z0, z1, 0.010, (8, 3, 4), 0.005, 3), box(x0 - .02, x1 + .02, 0.0, 0.07, z0 - .02, z1 + .02, 0.012, (8, 1, 4), 0.005, 4)]
    lid = grid(lambda u, v: (x0 - .015 + (x1 - x0 + .03) * u, 0.465 + 0.115 * np.sin(v * np.pi) ** 0.7, z0 - .015 + (z1 - z0 + .03) * v), 10, 14)
    P.append(thick(lid, 0.02))
    pr.wood(S, add(P), pr.OAK, 0.4)
    I = []
    for x in (x0 + 0.10, (x0 + x1) / 2, x1 - 0.10):
        I.append(thick(grid(lambda u, v, x=x: (x - .02 + .04 * u, 0.471 + 0.117 * np.sin(v * np.pi) ** 0.7, z0 - .02 + (z1 - z0 + .04) * v), 3, 14), 0.004))
        I.append(box(x - .02, x + .02, 0.04, 0.46, z0 - 0.007, z0, 0.002))
        I += [ball(0.007, n=7).move(x, y, z0 - 0.009) for y in (0.12, 0.24, 0.36)]
    I.append(rbox(0.10, 0.12, 0.012, 0.004).move((x0 + x1) / 2, 0.38, z0 - 0.012))
    pr.iron(S, add(I), 0.2)
    pr.book(S, (-2.62, 0.585, 7.68), 0.20, 0.27, 0.05, '#4a2a1c', (1, 0, 0.1), (-0.1, 0, 1), 5)
    pr.book(S, (-2.60, 0.637, 7.70), 0.17, 0.23, 0.04, '#34402a', (1, 0, -0.12), (0.12, 0, 1), 6)
    # a stack on the floor by the ladder's foot, a basket of rolled charters, a heap of parchment offcuts
    y = 0.0
    for k in range(6):
        w, h, t = 0.20 + 0.06 * R.random(), 0.27 + 0.06 * R.random(), 0.04 + 0.04 * R.random()
        a = (R.random() - .5) * 0.5
        pr.book(S, (1.66 - w / 2, y + 0.005, 7.86), w, h, t, pr.BINDS[(k * 5 + 1) % 12], (np.cos(a), 0, np.sin(a)), (-np.sin(a), 0, np.cos(a)), k + 20)
        y += t + 0.002
    pr.basket(S, 2.30, 0, 7.98, 0.19, 0.27, 5, handle=False)
    for k in range(10):
        a, q = k * 2.4, 0.045 * np.sqrt(k)
        b = A((2.30 + np.cos(a) * q, 0.05, 7.98 + np.sin(a) * q))
        pr.scroll(S, b, b + A((np.cos(a) * 0.10, 0.42 + 0.14 * R.random(), np.sin(a) * 0.08)), 0.022 + 0.01 * R.random(), k, seal=k % 3 == 0)
    pr.cat(S, 1.35, 0, 5.35, -10, 1.0, ('#3a332e', '#1c1816'))
    rr = rng(5)
    for k in range(9):
        x, z = -1.6 + rr.random() * 3.0, 3.4 + rr.random() * 3.6
        w, a = 0.05 + 0.09 * rr.random(), rr.random() * 180
        S.add(pr.place(thick(grid(lambda u, v: ((u - .5) * w, 0.004 + 0.016 * (2 * u - 1) ** 2 * rr.random(), (v - .5) * w * 1.5), 6, 4), 0.001), x, 0.012, z, a), 'hide', '#b0a27c', '#8a7a56', ink=0.7)
    # a globe of the heavens? no: a lectern with the great antiphoner, near left, waiting for its music
    x, z = -1.55, 3.05
    pr.wood(S, add([lathe([(0.20, 0), (0.21, 0.03), (0.13, 0.07), (0.05, 0.11), (0.035, 0.2), (0.045, 0.5), (0.03, 0.8), (0.05, 0.98), (0.03, 1.02)], 18).move(x, 0, z)]), pr.OAK, 0.2) if False else None


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
