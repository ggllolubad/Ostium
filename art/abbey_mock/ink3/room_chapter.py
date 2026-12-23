"""The Chapter House inside: an octagon of pale ashlar under an umbrella of ribs that all spring from one column. A stone
bench runs round it under a blind arcade; a tall traceried window in every face; the Prior's oak seat in the east between two
tall lights; a hoop of candles about the column; brasses of dead priors in the floor; the ledger table on the right with its
seal and red wax, the strongbox of three locks. Prior Aldric at the lectern of the charter."""
import sys
from base import *
import base

NAME = 'chapter'
R8, N8, H = 4.2, 8, 6.4
CZ = R8 * np.cos(np.pi / N8)
FW = 2 * R8 * np.sin(np.pi / N8)
KEEPER = dict(p=(1.85, 0, 4.55), ppm=325, flip=True)
LAMPS = [((0.4, 2.45, CZ - 1.1), 1.5), ((2.75, 1.1, 3.4), 0.55), ((0, 1.5, 6.9), 0.6)]
A8 = [-np.pi / 2 + np.pi / N8 + k * 2 * np.pi / N8 for k in range(N8)]
V8 = [A((np.cos(a) * R8, CZ + np.sin(a) * R8)) for a in A8]
C0 = A((0, 3.95, CZ))
WW, WY, WHH = 1.15, 1.72, 3.55
PAL = STONES['ashlar']


def fr(k):
    """a wall's own frame: x along it from corner to corner, y up, z out into the room"""
    a, b = V8[k], V8[(k + 1) % N8]
    u = (b - a) / np.linalg.norm(b - a)
    m = (a + b) / 2
    n = A((0, CZ)) - m
    n /= np.linalg.norm(n)
    return (a[0], 0, a[1]), (u[0], 0, u[1]), (0, 1, 0), (n[0], 0, n[1])


def rib(k, t):
    to = A((V8[k][0], H, V8[k][1]))
    t = A(t, float)
    return np.stack([C0[0] + (to[0] - C0[0]) * t, C0[1] + (to[1] - C0[1]) * np.sin(t * np.pi / 2), C0[2] + (to[2] - C0[2]) * t], -1)


def build():
    S = Scene(dict(cx=1.10, cz=0.5, HZ=700, E=1.62, FL=700, th=0.045 * np.sin(0.6)), 5151)
    R = rng(21)
    S.vig, S.expo = 0.85, 0.84
    S.focus = (-0.02, 0.05)
    S.amb = (0.026, 0.031, 0.048)
    S.stains = [(0.6, 0, 2.6, 1.1, 0.25, '#28241f'), (-3.6, 0.3, 3.8, 1.5, 0.35, '#3a3a2c'), (3.7, 1.4, 4.4, 1.2, 0.35, '#38362c'), (-2.7, 4.4, 6.6, 1.3, 0.3, '#33332a'), (0, 3.6, CZ, 1.0, 0.25, '#1c1813')]
    ho = shell.arch(WW, WHH, 'pointed', 18, FW / 2, WY)
    for k in range(7):
        st, bd = shell.masonry(FW, H + 0.9, 'ashlar', 751 + k, holes=[ho])
        f = fr(k)
        S.add(shell.on(st, *f), 'stone', *PAL[0], (0.35, 0.4, 0.7))
        S.add(shell.on(bd, *f), 'mortar', PAL[1], ink=0.5)
        window(S, f, k, ho)
        arcade(S, R, f, k)
    # the bays' corner shafts, from the bench to the ribs
    sh = []
    for k in range(N8):
        p = V8[k] + (A((0, CZ)) - V8[k]) / R8 * 0.04
        sh += [lathe([(0.075, 1.70), (0.10, 1.72), (0.10, 1.78), (0.065, 1.83), (0.062, 3.6), (0.085, 3.62), (0.085, 3.68), (0.062, 3.70), (0.062, H - 0.52), (0.075, H - 0.48), (0.10, H - 0.36), (0.13, H - 0.26), (0.13, H - 0.18)], 16).move(p[0], 0, p[1])]
    S.add(add(sh), 'stone', '#a89e8a', '#8c8272', (0, 0.3, 0.5))
    vault(S, R)
    column(S, R)
    floor_(S, R)
    S.add(box(-6, 6, -0.3, 8, -1.2, -0.05), 'plain', '#2a2622')
    S.add(box(-6, 6, H + 0.75, H + 1.0, -1, 9), 'plain', '#0c0b0a')
    S.moon((-0.74, -0.56, -0.08), k=4.6, ang=0.02, n=8, haze=0.034)
    S.moonl['box'] = (-CZ, CZ, 2 * CZ)
    hoop(S, R)
    seat(S, R)
    ledgers(S, R)
    banners(S, R)
    small(S, R)
    S.lamp((1.3, 2.4, 0.3), '#a8b4d4', 0.42, 0.35, 5)
    keeper_shadow(S, (2.05, 0, 4.55), 1.72, 0.24)
    S.add(box(1.28, 1.52, 0.9, 1.25, 4.42, 4.68), 'plain', see=False)
    return S


def window(S, f, k, ho):
    P = lambda m: m.place(*f)
    S.add(P(shell.dressing(ho, 0.16, 4 + k, 0.035, 0.14, 0.40)), 'stone', '#a89e8a', '#8c8272', (0.35, 0.3, 0.4))
    c, d = FW / 2, -0.28
    T = [box(c - 0.042, c + 0.042, WY, WY + WHH * 0.72, d - 0.06, d + 0.06, 0.02, (1, 10, 1), long='y')]
    sp = WY + WHH - WW * 0.80
    for s in (-1, 1):
        a = shell.arch(WW / 2 - 0.02, 0.92, 'pointed', 14, c + s * WW / 4, sp - 0.40)[2:-1]
        T.append(tube(np.c_[a, np.full(len(a), d)], 0.038, 7))
        for q in (-1, 1):
            T.append(tube([(c + s * WW / 4 + q * 0.26, sp - 0.02, d), (c + s * WW / 4 + q * 0.12, sp + 0.05, d), (c + s * WW / 4 + q * 0.17, sp + 0.22, d)], [0.024, 0.018, 0.016], 6, smooth=4))
    y = WY + WHH - 0.40
    T.append(tube([(c + np.cos(a) * 0.205, y + np.sin(a) * 0.205, d) for a in np.linspace(0, 6.2832, 29)[:-1]], 0.034, 7, closed=True))
    for q in range(4):
        a = q * np.pi / 2 + np.pi / 4
        T.append(tube([(c + np.cos(a) * 0.105 + np.cos(a + t) * 0.082, y + np.sin(a) * 0.105 + np.sin(a + t) * 0.082, d) for t in np.linspace(-1.9, 1.9, 11)], 0.017, 6))
    S.add(P(add(T)), 'stone', '#a89e8a', '#8c8272', (0, 0.3, 0.2))
    lit = k <= 2
    # white glass, a little of it stained: a shield in each light
    q = plate(ho + (ho - ho.mean(0)) * 0.05, 0.01).move(0, 0, d - 0.35)
    S.add(P(q), 'sky', '#8298c6' if lit else '#4c5c84', p=(0.55 if lit else 0.34,), shadow=False, ink=0)
    G = []
    s = 0.105
    x0, x1, y0, y1 = c - WW / 2, c + WW / 2, WY, WY + WHH - 0.05
    n = int((x1 - x0 + y1 - y0) / s) + 2
    for i in range(-n, n):
        for e in (1, -1):
            a, b = A([x0 + i * s, y0]), A([x0 + i * s + e * (y1 - y0) * 0.6, y1])
            # keep the piece of it inside the light
            t = [((x0 - a[0]) / (b[0] - a[0])), ((x1 - a[0]) / (b[0] - a[0]))]
            t0, t1 = max(0, min(t)), min(1, max(t))
            if t1 - t0 > 0.02:
                G.append(tube([(*(a + (b - a) * t0), d - 0.03), (*(a + (b - a) * t1), d - 0.03)], 0.0032, 4))
    S.add(P(add(G)), 'iron', '#1e2026', ink=0.3)
    pr.iron(S, P(add([tube([(x0, y, d - 0.015), (x1, y, d - 0.015)], 0.009, 6) for y in np.arange(WY + 0.55, sp, 0.6)])), 0.15, ink=0.6)
    for e, c1, c2 in ((-1, '#a8221a', '#e0b040'), (1, '#1c4a96', '#e0d8c0')):
        cx, cy = c + e * WW / 4, WY + 1.45
        sh = lambda k_: A([(-.12, .14), (.12, .14), (.12, -.02), (.06, -.12), (0, -.17), (-.06, -.12), (-.12, -.02)]) * k_ + (cx, cy)
        S.add(P(plate(sh(1.12), 0.004).move(0, 0, d - 0.038)), 'glass', c2, p=(0.9 if lit else 0.4,), shadow=False, shine=0.1)
        S.add(P(plate(sh(0.92), 0.004).move(0, 0, d - 0.045 + 0.012)), 'glass', c1, p=(0.9 if lit else 0.4,), shadow=False, shine=0.1)
        S.add(P(plate(A([(-.016, .09), (.016, .09), (.016, .03), (.06, .03), (.06, 0), (.016, 0), (.016, -.10), (-.016, -.10), (-.016, 0), (-.06, 0), (-.06, .03), (-.016, .03)]) + (cx, cy), 0.004).move(0, 0, d - 0.028)), 'glass', c2, p=(1.0 if lit else 0.45,), shadow=False, shine=0.1)


def arcade(S, R, f, k):
    P = lambda m: m.place(*f)
    # two seats to a wall: the screen of arches standing a hand proud, a back wall behind them
    L = FW
    e = 0.34          # the walls meet at an angle: the screen starts in from the corner
    seats = [L / 2 - (L / 2 - 0.10) / 2 - 0.02, L / 2 + (L / 2 - 0.10) / 2 + 0.02]
    hw = (L / 2 - 0.34)
    ho = [shell.arch(hw, 1.06, 'pointed', 18, c, 0.44) for c in seats]
    m = holed([(0.078, 0.40), (L - 0.078, 0.40), (L - 0.078, 1.60), (0.078, 1.60)], ho, 0.16, 0.012)
    m.V[:, 2] = 0.20 - m.V[:, 2]
    m.T = m.V + k * 7.7
    S.add(P(roughen(m, 0.002, 7, k)), 'stone', '#a49a86', '#8a8070', (0.25, 0.3, 0.3))
    for c in seats:
        a = shell.arch(hw + 0.05, 1.10, 'pointed', 18, c, 0.42)[2:-1]
        S.add(P(tube(np.c_[a, np.full(len(a), 0.205)], 0.022, 7)), 'stone', '#b0a690', '#8c8272', (0, 0.3, 0.2))
    # colonnettes, their caps and feet; heads at the arches' springing
    C = []
    for x in (0.13, L / 2, L - 0.13):
        C.append(lathe([(0.062, 0.44), (0.066, 0.47), (0.048, 0.50), (0.036, 0.52), (0.034, 0.96), (0.042, 0.975), (0.040, 0.99), (0.055, 1.05), (0.072, 1.10), (0.072, 1.14)], 16).move(x, 0, 0.235))
    S.add(P(add(C)), 'stone', '#b0a690', '#8c8272', (0, 0.3, 0.6))
    g = lambda p: smin(smin(s_ell(p, (0, 0, 0), (0.042, 0.055, 0.045)), s_ell(p, (0, -0.045, 0.012), (0.026, 0.026, 0.028)), 0.02), s_cap(p, (0, 0.008, 0.042), (0, -0.012, 0.056), 0.008, 0.011), 0.008)
    S.add(P(sdf(g, (-0.07, -0.09, -0.06), (0.07, 0.08, 0.09), 0.009).scale(1.45, 1.45, 1.45).move(L / 2, 1.265, 0.235)), 'stone', '#a89e8a', '#8a8070', (0, 0.3, 0.4))
    S.add(P(box(0.02, L - 0.02, 1.60, 1.70, -0.02, 0.27, 0.03, (14, 2, 2), 0.004, k + 5)), 'stone', '#b0a690', '#90866f', (0.3, 0.3, 0.3))
    # the bench: slabs worn into shallow seats, their front edge rounded; a step
    B = []
    for j in range(3):
        x0, x1 = 0.0 + L * j / 3, L * (j + 1) / 3
        b = box(x0 + .004, x1 - .004, 0.335, 0.44, -0.02, 0.50, 0.022, (10, 2, 5), 0.004, k * 3 + j)
        for c in seats:
            b.V[:, 1] -= 0.016 * np.exp(-(((b.V[:, 0] - c) / 0.24) ** 2 + ((b.V[:, 2] - 0.30) / 0.17) ** 2)) * (b.V[:, 1] > 0.40)
        B.append(b)
    S.add(P(add(B)), 'stone', '#aca28c', '#8c8272', (0, 0.3, 0.6))
    st, bd = shell.masonry(L, 0.34, 'ashlar', 40 + k)
    S.add(P(st.move(0, 0, 0.45)), 'stone', *PAL[0], (0.4, 0.4, 0.6))
    S.add(P(box(0, L, 0, 0.335, 0.0, 0.448)), 'mortar', PAL[1], ink=0.5)
    if k in (1, 2, 4, 5):
        for c, j in zip(seats, (0, 1)):
            if (k + j) % 3 == 0:
                continue
            w = rbox(0.46, 0.085, 0.36, 0.038, (8, 2, 6), 0.007, k * 5 + j, 6, crease=0.2)
            w.V[:, 1] -= 0.022 * np.exp(-(w.V[:, 0] / 0.12) ** 2 - (w.V[:, 2] / 0.10) ** 2) * (w.V[:, 1] > 0)
            S.add(P(w.rot('y', (R.random() - .5) * 14).move(c, 0.475, 0.30)), 'cloth', ('#5c2226', '#2c4436', '#2c3a56')[(k + j) % 3], None, (0, 170, 0.1, 0.10))
            t = [tube([(sx * 0.225, 0, sz * 0.175), (sx * 0.245, -0.03, sz * 0.195), (sx * 0.25, -0.06, sz * 0.20)], [0.007, 0.010, 0.007], 6, smooth=2) for sx in (-1, 1) for sz in (-1, 1)]
            S.add(P(add(t).move(c, 0.475, 0.30)), 'cloth', '#a08040', None, (0, 260, 0, 0), ink=0.6)


def vault(S, R):
    import shapely.geometry as sg
    L = 4.75
    for k in range(N8):
        tri = sg.Polygon([(-0.10, 0.10), (0.10, 0.10), (FW / 2, L), (-FW / 2, L)])
        def mp(m, k=k):
            t = np.clip(m.V[:, 1] / L, 0.0, 1.0)
            s = np.clip(m.V[:, 0] / np.maximum(FW * t, 0.05) + 0.5, 0, 1)
            a, b = rib(k, t), rib((k + 1) % N8, t)
            q = a + (b - a) * s[:, None]
            q[:, 1] += 0.42 * np.sin(s * np.pi) * t ** 1.5 + 0.10
            q[:, 1] -= m.V[:, 2]
            m.V = q
            return m
        rr = rng(900 + k)
        out = []
        for q in shell.cells(FW, L, 'brick', 900 + k) if False else shell.cells(FW, L, 'tiles', 900 + k):
            import shapely.affinity as af
            q = af.translate(q, -FW / 2, 0).intersection(tri).buffer(-0.006, join_style=2)
            for p in getattr(q, 'geoms', [q]):
                if not p.is_empty and p.area > 0.002 and hasattr(p, 'exterior'):
                    out.append(shell._dress(shell._outline(p, 0.10, 0.002, rr), 0.004 + 0.005 * rr.random(), 0.006, int(rr.integers(1e8)), 0.003))
        S.add(mp(add(out)), 'stone', '#9a9280', '#7e7668', (0, 0.4, 0.7))
        g = grid(lambda u, v: ((u - .5) * FW * np.maximum(v, 0.03), v * L, 0 * u - 0.004), 14, 20)
        S.add(mp(g), 'mortar', '#5a554a', ink=0.4)
        P = rib(k, np.linspace(0.02, 1, 26))
        sec = [(-0.030, -0.115), (0.030, -0.115), (0.052, -0.085), (0.045, -0.055), (0.078, -0.035), (0.085, 0.03), (0.085, 0.12), (-0.085, 0.12), (-0.085, 0.03), (-0.078, -0.035), (-0.045, -0.055), (-0.052, -0.085)]
        m = sweep(P, sec, up=(0, 1, 0), crease=0.5)
        m.P = m.P * 40 + (np.clip(np.linalg.norm(m.V[m.F].mean(1) - C0, axis=1), 0, 9) / 0.52).astype(int)       # cut in lengths
        S.add(m, 'stone', '#b0a690', '#90866f', (0, 0.3, 0.25))
        # the little rib along each crown, and a gilt boss where it dies
        t = np.linspace(0.30, 1, 14)
        a, b = rib(k, t), rib((k + 1) % N8, t)
        q = (a + b) / 2
        q[:, 1] += 0.42 * t ** 1.5 + 0.075
        S.add(sweep(q, [(-0.035, -0.045), (0.035, -0.045), (0.05, 0.02), (-0.05, 0.02)], up=(0, 1, 0)), 'stone', '#b0a690', '#90866f', (0, 0.3, 0.2))
        n = [ball(0.075, 0.05, 0.075, 16)] + [ball(0.035, 0.022, 0.05, 10).move(0, -0.018, 0.075).rot('y', j * 60) for j in range(6)]
        S.add(add(n).move(q[0, 0], q[0, 1] - 0.05, q[0, 2]), 'brass', '#b08a3e', '#5e4422', (0.1,), shine=0.6)


def column(S, R):
    x, z = 0, CZ
    n = 128
    a = np.linspace(0, 2 * np.pi, n + 1)
    sh = np.full(n + 1, 0.245)
    for q in range(8):
        d = np.abs((a - q * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi)
        c, r = 0.245, 0.072
        sh = np.maximum(sh, np.where((d < 0.5) & (c * np.abs(np.sin(d)) < r), c * np.cos(d) + np.sqrt(np.clip(r * r - (c * np.sin(d)) ** 2, 0, None)), 0))
    D, y = [], 0.46
    while y < 3.52:
        h = min(0.46 + 0.16 * R.random(), 3.53 - y)
        if 3.53 - y - h < 0.2:
            h = 3.53 - y
        g = grid(lambda u, v, y=y, h=h: (x + np.cos(u * 6.28319) * np.interp(u, a / 6.28319, sh) * (1 - 0.014 * np.exp(-(np.minimum(v, 1 - v) * h / 0.010) ** 2)), y + v * h, z + np.sin(u * 6.28319) * np.interp(u, a / 6.28319, sh) * (1 - 0.014 * np.exp(-(np.minimum(v, 1 - v) * h / 0.010) ** 2))), n * 2 + 1, 7, crease=0.6)
        g.T = g.V + R.random(3) * 20
        D.append(g)
        y += h
    S.add(add(D), 'stone', '#b2a892', '#948a76', (0.25, 0.3, 0.45))
    pl = lathe([(0.60, 0), (0.60, 0.20), (0.575, 0.23), (0.50, 0.245)], 8, crease=0.9).rot('y', 22.5)
    S.add(roughen(pl, 0.004, 5, 3).move(x, 0, z), 'stone', '#a09682', '#847a6a', (0.3, 0.3, 0.3))
    S.add(lathe([(0.50, 0.24), (0.52, 0.265), (0.505, 0.30), (0.44, 0.315), (0.40, 0.335), (0.41, 0.365), (0.425, 0.385), (0.41, 0.415), (0.34, 0.44), (0.33, 0.47)], 48, cap=False).move(x, 0, z), 'stone', '#b2a892', '#948a76', (0, 0.3, 0.2))
    # the capital: stiff leaves curling out under a round abacus
    S.add(lathe([(0.335, 3.49), (0.36, 3.51), (0.355, 3.54), (0.32, 3.56), (0.33, 3.66), (0.40, 3.80), (0.50, 3.88), (0.58, 3.90), (0.60, 3.93), (0.585, 3.965), (0.60, 3.99), (0.60, 4.05)], 48, cap=False).move(x, 0, z), 'stone', '#b2a892', '#948a76', (0, 0.3, 0.2))
    F = []
    for row, (n_, y0, L, w, o) in enumerate(((12, 3.56, 0.20, 0.075, 0), (12, 3.62, 0.27, 0.085, 0.5))):
        for k in range(n_):
            an = (k + o) / n_ * 6.2832
            P = smooth_path([(0.330, y0, 0), (0.345 + 0.02 * row, y0 + L * .45, 0), (0.42 + 0.05 * row, y0 + L * .85, 0), (0.485 + 0.05 * row, y0 + L * 0.98, 0), (0.505 + 0.05 * row, y0 + L * .84, 0)], 5)
            m = sweep(P, [(-1, 0.0), (-.5, .010), (0, .020), (.5, .010), (1, 0), (0, -.012)], np.stack([np.interp(np.linspace(0, 1, len(P)), [0, .45, .8, 1], [.35, .8, 1, .35]) * w, np.ones(len(P))], 1), up=(1, 0.2, 0))
            F.append(m.rot('y', -np.degrees(an)))
    S.add(add(F).move(x, 0, z), 'stone', '#b8ae98', '#948a76', (0, 0.3, 0.5), ink=0.9)
    # the necks of the ribs gathered on it
    S.add(lathe([(0.58, 4.04), (0.46, 4.10), (0.38, 4.30), (0.34, 4.6)], 32, cap=False).move(x, 0, z), 'stone', '#a89e8a', '#8c8272', (0, 0.3, 0.2))


def floor_(S, R):
    bs = [(-2.05, 3.05, 0, 0), (1.55, 5.75, -14, 1), (-1.45, 5.95, 12, 2), (1.25, 2.55, 6, 3)]
    ho = []
    for x, z, r, _ in bs:
        a = np.radians(r)
        c, s = np.cos(a), np.sin(a)
        ho.append([(x + 5 + u * c - v * s, z + u * s + v * c) for u, v in ((-.44, -.98), (.44, -.98), (.44, .98), (-.44, .98))])
    st, bd = shell.masonry(10, 8.4, 'flags', 61, holes=ho)
    f = lambda m: m.place((-5, 0, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0))
    S.add(f(st), 'stone', '#625e55', '#504f50', (0, 0.4, 0.7))
    S.add(box(-6, 6, -0.3, -0.02, -1, 9), 'mortar', '#25221e', ink=0.4)
    for x, z, r, k in bs:
        a = np.radians(r)
        P = lambda m: m.place((x, 0, z), (np.cos(a), 0, np.sin(a)), (-np.sin(a), 0, np.cos(a)), (0, 1, 0))
        S.add(P(rbox(0.86, 1.94, 0.12, 0.010, (6, 12, 1), 0.003, k).move(0, 0, -0.056)), 'stone', '#46474c', '#38393e', (0, 0.4, 0.1))
        B = []
        t = lambda pts, w=0.0075: B.append(tube([(u, v, 0.0035) for u, v in pts], w, 4))
        q = lambda pts: B.append(plate(pts, 0.006, 0.0015).scale(1, 1, -1).move(0, 0, 0.0065))
        for e in (0.385, 0.335):
            t([(-e, -.97 + (.43 - e)), (e, -.97 + (.43 - e)), (e, .97 - (.43 - e)), (-e, .97 - (.43 - e)), (-e, -.97 + (.43 - e))], 0.005)
        rr = rng(k)
        for v in np.arange(-0.86, 0.87, 0.052):       # the letters of the border, rubbed to strokes
            for s in (-1, 1):
                if rr.random() < 0.8:
                    t([(s * 0.348, v), (s * 0.372, v + 0.028 * (rr.random() - .3))], 0.0035)
        q([(-.075, .52), (.075, .52), (.085, .60), (0, .72), (-.085, .60)])       # mitre
        q([(-.062, .37), (.062, .37), (.070, .50), (-.070, .50)])                  # face
        q([(-.08, .355), (.08, .355), (.20, .29), (.235, -.10), (.215, -.70), (.16, -.76), (-.16, -.76), (-.215, -.70), (-.235, -.10), (-.20, .29)])
        q([(.265, -.74), (.287, -.74), (.287, .52), (.265, .52)])
        t([(.276, .52), (.276, .60), (.31, .66), (.36, .63), (.35, .57), (.32, .58)], 0.010)
        t([(-.33, .66), (-.30, .80), (-.15, .87), (0, .91), (.15, .87), (.30, .80), (.33, .66)], 0.008)
        S.add(P(add(B)), 'brass', '#96783a', '#4e402a', (0.05,), shine=0.5, ink=0.6)
        L = []
        for s in (-1, 1):
            L += [tube([(s * .03, .30, .0068), (s * .045, -.05, .0068), (s * .04, -.7, .0068)], 0.003, 4), tube([(s * .12, .25, .0068), (s * .02, .05, .0068), (0, .12, .0068)], 0.003, 4), tube([(s * .13, -.10, .0068), (s * .145, -.70, .0068)], 0.003, 4), tube([(s * .012, .435, .0068), (s * .035, .44, .0068)], 0.003, 4)]
        L.append(tube([(-.02, .395, .0068), (.02, .395, .0068)], 0.003, 4))
        S.add(P(add(L)), 'plain', '#1a1610', ink=0.2)


def hoop(S, R):
    x, y, z, r = 0, 2.45, CZ, 0.86
    I = [grid(lambda u, v, q=q: (x + np.cos(u * 6.2832) * (r + q), y + v * 0.055, z + np.sin(u * 6.2832) * (r + q)), 100, 3) for q in (0.0, 0.010)]
    I += [tube([(x + np.cos(a) * (r + .005), y + q, z + np.sin(a) * (r + .005)) for a in np.linspace(0, 6.2832, 61)[:-1]], 0.009, 6, closed=True) for q in (0, 0.055)]
    for k in range(4):
        a = k * np.pi / 2 + 0.4
        c, s = np.cos(a), np.sin(a)
        I.append(tube([(x + c * 0.30, y + 0.30, z + s * 0.30), (x + c * 0.42, y + 0.32, z + s * 0.42), (x + c * 0.62, y + 0.20, z + s * 0.62), (x + c * r, y + 0.05, z + s * r)], 0.012, 7, smooth=4))
        I.append(tube([(x + c * 0.31, y - 0.02, z + s * 0.31), (x + c * 0.5, y - 0.03, z + s * 0.5), (x + c * r, y + 0.01, z + s * r)], 0.010, 6, smooth=4))
    I += [lathe([(0.325, q), (0.345, q + 0.004), (0.345, q + 0.040), (0.325, q + 0.044)], 40, cap=False).move(x, 0, z) for q in (y + 0.27, y - 0.05)]
    for k in range(10):
        a = k / 10 * 6.2832 + 0.15
        px, pz = x + np.cos(a) * (r + .005), z + np.sin(a) * (r + .005)
        I.append(lathe([(0.012, -0.03), (0.022, -0.012), (0.013, 0), (0.013, 0.065), (0.040, 0.078), (0.042, 0.090), (0.0001, 0.086)], 12).move(px, y, pz))
        pr.candle(S, px, y + 0.088, pz, 0.08 + 0.13 * R.random(), 0.0165, lit=k != 6, seed=k + 31)
    pr.iron(S, add(I), 0.14, ink=0.8)
    for a in (-1.2, 0.9, 3.0):
        S.lamp((x + np.cos(a) * r * 0.9, y + 0.30, z + np.sin(a) * r * 0.9), '#ffc284', 0.95, 0.22, 5)
    S.glows.append(((x, y + 0.2, z - r), 1.7, '#ffb060', 0.12))


def seat(S, R):
    """the Prior's chair on its step: panelled, a canopy carved over it, the arms ending in worn heads"""
    zs = 2 * CZ - 0.42
    st = [box(-1.05 + 0.7 * k + .004, -1.05 + 0.7 * (k + 1) - .004, 0, 0.19, zs - 0.86, zs + 0.1, 0.02, (5, 1, 5), 0.005, k) for k in range(3)]
    S.add(add(st), 'stone', '#a89e8a', '#8a8070', (0.2, 0.3, 0.4))
    y = 0.19
    P = [box(-0.50, 0.50, y, y + 0.44, zs - 0.44, zs - 0.40, 0.008, (6, 4, 1), 0.003, 3), box(-0.53, 0.53, y + 0.44, y + 0.49, zs - 0.48, zs + 0.02, 0.014, (8, 1, 4), 0.004, 4)]
    for s in (-1, 1):
        a, b = sorted((s * 0.48, s * 0.55))
        P += [box(a, b, y, y + 0.92, zs - 0.47, zs + 0.04, 0.010, (1, 6, 4), 0.004, 5 + s, long='y'), box(a - .015, b + .015, y + 0.90, y + 0.96, zs - 0.52, zs + 0.04, 0.02, (1, 1, 4), 0.003, 8 + s, long='z'), ball(0.052, 0.058, 0.062, 14, 0.004, 3).move(s * 0.515, y + 0.95, zs - 0.52)]
        P += [box(a, b, y + 0.9, 2.74, zs - 0.03, zs + 0.06, 0.010, (1, 12, 1), 0.004, 11 + s, long='y'), lathe([(0.03, 2.98), (0.045, 3.01), (0.03, 3.06), (0.042, 3.12), (0.016, 3.22), (0.024, 3.25), (0.0001, 3.30)], 14).move(s * 0.56, 0, zs - 0.36)]
    P += [box(-0.50, 0.50, y + 0.48, 2.74, zs + 0.03, zs + 0.06, 0.004, (6, 10, 1), 0.003, 14, long='y')]
    # linenfold panels, a carved arch over them
    for k in range(4):
        x0 = -0.44 + 0.225 * k
        q = grid(lambda u, v, x0=x0: (x0 + 0.205 * u, y + 0.60 + v * 1.08, zs + 0.022 - 0.014 * np.abs(np.sin(u * np.pi * 3)) * np.clip(np.minimum(v, 1 - v) * 14, 0, 1)), 26, 16)
        P.append(q)
        P.append(box(x0 - 0.013, x0 + 0.004, y + 0.50, 2.70, zs, zs + 0.03, 0.004, long='y'))
    for y_ in (y + 0.50, y + 1.70, 2.66):
        P.append(box(-0.48, 0.48, y_, y_ + 0.07, zs - 0.01, zs + 0.03, 0.008, (6, 1, 1), 0.002, 21))
    pr.wood(S, add(P), ('#543c28', '#41301f'), 0.25)
    C = [box(-0.63, 0.63, 2.72, 2.80, zs - 0.44, zs + 0.07, 0.016, (8, 1, 3), 0.004, 22), box(-0.67, 0.67, 2.90, 2.98, zs - 0.48, zs + 0.07, 0.020, (8, 1, 3), 0.004, 23), holed([(-0.60, 2.80), (0.60, 2.80), (0.60, 2.90), (-0.60, 2.90)], [shell.arch(0.085, 0.075, 'pointed', 8, x, 2.812) for x in np.arange(-0.54, 0.56, 0.12)], 0.03, 0.004).move(0, 0, zs - 0.44)]
    for k in range(9):      # hanging tracery under the canopy's lip
        x = -0.56 + 0.14 * k
        C.append(tube([(x - 0.07, 2.73, zs - 0.42), (x - 0.045, 2.655, zs - 0.42), (x, 2.70, zs - 0.42), (x + 0.045, 2.655, zs - 0.42), (x + 0.07, 2.73, zs - 0.42)], 0.012, 6, smooth=4))
        C.append(ball(0.018, n=8).move(x + 0.07, 2.70, zs - 0.42))
    for k in range(5):
        x = -0.40 + 0.2 * k
        C.append(plate([(-0.045, 0), (0.045, 0), (0.055, 0.08), (0.025, 0.12), (0.03, 0.17), (0, 0.26 - 0.05 * abs(k - 2)), (-0.03, 0.17), (-0.025, 0.12), (-0.055, 0.08)], 0.03, 0.006).move(x, 2.98, zs - 0.44))
    pr.wood(S, add(C), ('#5a412b', '#443322'), 0.25)
    w = rbox(0.88, 0.09, 0.42, 0.04, (10, 2, 6), 0.008, 5, 6, crease=0.2)
    S.add(w.move(0, y + 0.53, zs - 0.24), 'cloth', '#5c2226', None, (0, 170, 0.1, 0.1))
    # the two tall lights
    for x, k in ((-0.86, 1), (0.86, 2)):
        z = zs - 0.60
        I = [tube([(x, y + 0.05, z), (x, 1.62, z)], 0.017, 8), lathe([(0.0001, 1.61), (0.06, 1.62), (0.068, 1.64), (0.0001, 1.632)], 16).move(x, 0, z)] + [lathe([(0.018, q), (0.034, q + .02), (0.034, q + .035), (0.018, q + .055)], 14).move(x, 0, z) for q in (0.55, 1.10)]
        for a in np.radians((90, 210, 330)):
            I.append(tube([(x, y + 0.28, z), (x + np.cos(a) * 0.09, y + 0.14, z + np.sin(a) * 0.09), (x + np.cos(a) * 0.2, y + 0.012, z + np.sin(a) * 0.15)], 0.013, 7, smooth=4))
        pr.iron(S, add(I), 0.15)
        pr.candle(S, x, 1.635, z, 0.34 - 0.07 * k, 0.026, seed=k + 50)
        S.lamp((x, 2.06, z - 0.02), '#ffbc78', 0.95, 0.03, 5)
        S.glows.append(((x, 1.95, z), 0.75, '#ffac5c', 0.20))


def ledgers(S, R):
    x0, x1, z0, z1, h = 2.22, 3.08, 2.55, 4.05, 0.80
    pr.table(S, x0, x1, z0, z1, h, 0.06, 9, 3, ('#614630', '#4c3a2a'), 0.085, 0.10)
    # the great book open on the near end, ruled in columns; ink, sand, a quill across it
    pr.openbook(S, 2.62, h, 2.98, 0.24, 0.35, 78, 5, lines=0.0115, c='#4a1e1a', th=0.05)
    pr.quill(S, (2.40, h + 0.055, 2.90), (0.9, 0.12, 0.25), 0.24)
    S.add(lathe([(0.030, 0), (0.034, 0.01), (0.032, 0.035), (0.016, 0.044), (0.018, 0.052), (0.011, 0.052), (0.010, 0.035)], 14).move(2.92, h, 3.30), 'food', '#34363c', '#202228', (0.1, 1.2), shine=0.6)
    # closed ones in a stack, corners shod with brass, a skull-weight? no: the seal in its case on top
    y = h
    for k, (w, d, t, c, a) in enumerate(((0.32, 0.42, 0.085, '#4a1c18', 4), (0.30, 0.40, 0.07, '#2c2624', -7), (0.31, 0.40, 0.095, '#5a2a1c', 9), (0.26, 0.34, 0.06, '#34402c', -3))):
        r = np.radians(180 + a)
        ux, uy = (np.cos(r), 0, np.sin(r)), (-np.sin(r), 0, np.cos(r))
        o = A((2.72 + w / 2 * np.cos(np.radians(a)), y + t, 3.76 + 0.0)) - A(uy) * -d / 2 * -1 + A((0, 0, 0))
        o = A((2.70, y + t, 3.72)) - A(ux) * w / 2 - A(uy) * d / 2
        pr.book(S, o, w, d, t, c, ux, uy, k + 60)
        q = []
        for u, v in ((w - .03, .03), (w - .03, d - .03), (.04, .03), (.04, d - .03), (w / 2, d / 2)):
            q.append(ball(0.012, 0.006, 0.012, 8).move(*(o + A(ux) * u + A(uy) * v + (0, 0.001, 0))))
        S.add(add(q), 'brass', '#a5833e', '#5e4422', (0.1,), shine=0.7, ink=0.7)
        y += t + 0.002
    # the seal: its bronze matrix on a ring handle, a stick of red wax, a spoon of it melting over a stub, a charter ready
    S.add(add([lathe([(0.050, 0), (0.052, 0.008), (0.030, 0.018), (0.012, 0.030), (0.012, 0.06)], 22), tube([(np.cos(a) * 0.024, 0.082 + np.sin(a) * 0.024, 0) for a in np.linspace(0, 6.28, 13)[:-1]], 0.006, 6, closed=True)]).move(2.42, h, 3.36), 'brass', '#9a7434', '#5e4422', (0.1,), shine=0.8)
    S.add(add([rbox(0.13, 0.016, 0.018, 0.004).rot('y', 24).move(2.44, h + 0.009, 3.50), lathe([(0.0001, 0.007), (0.018, 0.006), (0.026, 0)], 11, wear=0.004, cap=False).move(2.60, h, 3.42)]), 'food', '#8e1a14', '#5a100c', (0.1, 1.6), shine=0.7)
    S.add(thick(grid(lambda u, v: (2.30 + 0.24 * u, h + 0.004 + 0.028 * np.maximum(0, np.abs(u - .5) * 2 - .55) ** 1.5 * 3, 3.60 + 0.32 * v), 16, 6, T=lambda u, v: ((u - .5) * .24, (v - .5) * .32, 0 * u)), 0.001), 'paper', '#b8aa84', '#7a1e18', (0.014, 0.09, 0.12, 1), shine=0.05)
    pr.candle(S, 2.36, h, 3.98, 0.17, 0.017, seed=9, k=1.1, dish='iron')
    pr.candle(S, 2.94, h, 2.68, 0.09, 0.016, seed=12, k=0.4, dish='iron')
    # a bench before it, its boards bowed
    b = box(1.72, 2.00, 0.40, 0.445, 2.45, 4.05, 0.012, (2, 1, 12), 0.005, 7, long='z')
    b.V[:, 1] -= 0.012 * (1 - ((b.V[:, 2] - 3.25) / 0.8) ** 2)
    pr.wood(S, add([b] + [plate([(-0.13, 0), (0.13, 0), (0.10, 0.40), (-0.10, 0.40)], 0.045, 0.006).move(1.86, 0, z) for z in (2.65, 3.82)]), pr.OAK, 0.4)
    # ---- the strongbox: three locks, three keepers; a chest of rolls gone over on its side
    a0, a1, b0, b1, hh = 2.42, 3.16, 4.72, 5.26, 0.50
    pr.wood(S, add([box(a0, a1, 0.04, hh, b0, b1, 0.010, (6, 4, 4), 0.004, 3), box(a0 - .02, a1 + .02, hh, hh + 0.07, b0 - .02, b1 + .02, 0.018, (6, 1, 4), 0.004, 4)]), pr.OAK, 0.3)
    I = []
    for z in (b0 + .09, (b0 + b1) / 2, b1 - .09):
        I += [box(a0 - .008, a0, 0.04, hh, z - .026, z + .026, 0.002), box(a0 - .028, a1 + .024, hh + .069, hh + .077, z - .026, z + .026, 0.002), box(a0 - .030, a0 - .022, hh - 0.04, hh + .073, z - .026, z + .026, 0.002), rbox(0.016, 0.11, 0.085, 0.005).move(a0 - .014, hh - .11, z)]
    for x in (a0 + .06, a1 - .06):
        I += [box(x - .024, x + .024, 0.04, hh, b0 - .008, b0, 0.002), box(x - .024, x + .024, hh + .069, hh + .077, b0 - .026, b1 + .026, 0.002)]
    for y_ in (0.10, 0.42):
        I += [box(a0 - .006, a1, y_ - .02, y_ + .02, b0 - .007, b0 - .001, 0.002)] + [ball(0.008, n=7).move(x, y_, b0 - .009) for x in np.linspace(a0 + .05, a1 - .05, 7)]
    pr.iron(S, add(I), 0.2)
    for z in (b0 + .09, (b0 + b1) / 2, b1 - .09):
        S.add(box(a0 - .0235, a0 - .0225, hh - .135, hh - .095, z - .005, z + .005), 'plain', '#050404', ink=0)


def banners(S, R):
    for k, u, c, dev in ((2, 0.40, '#5e2024', 'cross'), (4, FW - 0.42, '#26344e', 'key'), (5, 0.42, '#5e2024', 'key'), (1, FW - 0.40, '#26344e', 'cross')):
        P = lambda m, k=k: m.place(*fr(k))
        y1, y0, w = 5.35, 3.15, 0.50
        fz = lambda x, y: 0.10 + 0.022 * np.sin((x - u) * 26 + k) * np.clip((y1 - y) / 1.5, 0.15, 1) + 0.012 * np.sin(y * 3 + k)
        def f(a, b):
            x = u + (a - .5) * w
            y = y1 - b * (y1 - y0) + 0.26 * np.where(b > .85, (b - .85) / .15, 0) * (1 - np.abs(a - .5) * 2)
            return x, y, fz(x, y)
        S.add(P(thick(grid(f, 30, 40, T=lambda a, b: (b * 2.2, a * w, 0 * a)), 0.006)), 'cloth', c, None, (0, 110, 0.1, 0.16))
        G = []
        def on(poly):
            V, T = earcut([A(poly, float)])
            G.append(Mesh(np.c_[V[:, 0] + u, V[:, 1], fz(V[:, 0] + u, V[:, 1]) + 0.012], T, crease=-1))
        for s in (-1, 1):
            for j in range(12):
                q0, q1 = y1 - 0.06 - 0.155 * j, y1 - 0.06 - 0.155 * (j + 1)
                a, b = sorted((s * (w / 2 - .045), s * (w / 2 - .025)))
                on([(a, q1), (b, q1), (b, q0), (a, q0)])
        if dev == 'cross':
            on([(-.03, 4.05), (.03, 4.05), (.03, 4.45), (-.03, 4.45)]); on([(-.03, 4.45), (.03, 4.45), (.03, 4.72), (-.03, 4.72)]); on([(-.14, 4.45), (-.03, 4.45), (-.03, 4.51), (-.14, 4.51)]); on([(.03, 4.45), (.14, 4.45), (.14, 4.51), (.03, 4.51)])
        else:
            for j in range(12):
                a, b = j / 12 * 6.2832, (j + 1) / 12 * 6.2832
                on([(np.cos(a) * .10, 4.60 + np.sin(a) * .10), (np.cos(b) * .10, 4.60 + np.sin(b) * .10), (np.cos(b) * .055, 4.60 + np.sin(b) * .055), (np.cos(a) * .055, 4.60 + np.sin(a) * .055)])
            on([(-.022, 4.0), (.022, 4.0), (.022, 4.52), (-.022, 4.52)]); on([(.022, 4.0), (.12, 4.0), (.12, 4.07), (.022, 4.07)]); on([(.022, 4.14), (.10, 4.14), (.10, 4.20), (.022, 4.20)])
        S.add(P(add(G)), 'cloth', '#a08040', None, (0, 200, 0, 0.1), ink=0.7)
        pr.wood(S, P(add([tube([(u - w / 2 - .06, y1 + .01, 0.10), (u + w / 2 + .06, y1 + .01, 0.10)], 0.017, 8), tube([(u, y1 + .01, 0), (u, y1 + .01, 0.1)], 0.012, 6)])), pr.OAK)
        S.add(P(add([ball(0.028, n=10).move(u + s * (w / 2 + .075), y1 + .01, 0.10) for s in (-1, 1)])), 'brass', '#a07c3a', '#5a4226', (0.1,), shine=0.6)


def small(S, R):
    # a basket of rolled deeds by the bench, some spilt; the cat on a cushioned seat; rushes
    pr.basket(S, -2.72, 0, 4.55, 0.20, 0.28, 6, handle=False)
    for k in range(9):
        a, q = k * 2.4, 0.05 * np.sqrt(k)
        b = A((-2.72 + np.cos(a) * q, 0.05, 4.55 + np.sin(a) * q))
        pr.scroll(S, b, b + A((np.cos(a) * 0.10, 0.40 + 0.14 * R.random(), np.sin(a) * 0.08)), 0.022 + 0.01 * R.random(), k, seal=k % 3 == 0)
    pr.scroll(S, (2.05, 0.028, 5.70), (2.36, 0.028, 5.62), 0.028, 3, seal=True)
    pr.scroll(S, (2.20, 0.026, 5.86), (2.44, 0.026, 6.02), 0.026, 4)
    rr = rng(6)
    st = []
    for k in range(80):
        x, z = -2.6 + rr.random() * 5.2, 1.9 + rr.random() * 4.8
        a, l = rr.random() * 3.14, 0.06 + 0.13 * rr.random()
        st.append(tube([(x, 0.013, z), (x + np.cos(a) * l, 0.017, z + np.sin(a) * l)], 0.0021, 4))
    S.add(add(st), 'straw', '#8a7a4a', '#645632', ink=0.4)
    pr.cat(S, -0.98, 0, 2.60, 190, 1.0, ('#3a332e', '#1c1816'))
    S.flames.append(air.smoke((-1.9, 0.6, 5.0), 0.5, 3.6, '#a8a49a', 0.05, 7, 0.2))


if __name__ == '__main__':
    base.look(sys.modules[__name__], sys.argv[1:])
