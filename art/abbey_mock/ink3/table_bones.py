"""Wenna's Wound Man (2026-12-24): the bones of a man standing square to the reader, drawn on a sheet like the surgeons' plates (Cole, 2026-12-02: no face, just the bones, true
proportions). He is modelled and then pressed almost flat onto the sheet, so the pen that draws the room draws him too. Measures are those of art/grim/props_ink.js woundMan: u across from the
middle, v down from the crown, 360 to the soles; w toward the reader. man(put) -> [(mesh, tone)], put(u, v, w) -> world; regions() -> what the game washes red, by body part."""
import numpy as np
from geo import *


def _bone(a, b, w, e0, e1, n=26, bow=0.0, z=0.0):
    """a long bone: a waisted shaft with two knuckles at either end"""
    a, b = A((*a, z)), A((*b, z)); t = np.linspace(0, 1, n); d = b - a; L = np.linalg.norm(d); d = d / L; s = A((d[1], -d[0], 0)); P = a + d * (t * L)[:, None] + s * (bow * np.sin(t * np.pi))[:, None]
    r = w * (.50 + .16 * np.abs(2 * t - 1) ** 2.2) + (e0 * .5 - w * .5) * np.exp(-(t / .055) ** 2) + (e1 * .5 - w * .5) * np.exp(-((1 - t) / .055) ** 2)
    m = [tube(P, r, 12)]
    for q, e in ((a, e0), (b, e1)): m += [ball(e * .34, e * .34, e * .30, 10).move(*(q + s * k * e * .27)) for k in (-1, 1)]
    return add(m).one()


def man():
    """-> [(mesh in u, v, w; colour name; ink)]: every bone its own piece"""
    o = []; bone = lambda *a, **k: o.append((_bone(*a, **k), 'bone', .8)); T_ = lambda P, r, c='bone', ink=.7, n=8: o.append((tube(smooth_path(P, 5), r, n), c, ink))
    # the spine: seven small blocks of the neck, five broad ones of the loins with their side spurs, the sacrum
    for i in range(6): o.append((add([rbox(7.4 - .3 * abs(i - 3), 2.2, 5, .8).move(0, 46.5 + i * 2.75, 0), ball(1.4, 1.0, 1.6, 7).move(0, 46.5 + i * 2.75, -3)]).one(), 'bone', .5))
    for i in range(9): o.append((rbox(6.4, 4.4, 5, 1.0).move(0, 66 + i * 7.2, 5.5), 'dim', .4))
    for i in range(5): v = 135 + i * 7.6; o.append((add([rbox(11.5 + .5 * i, 5.4, 8, 1.6).move(0, v, 0), rbox(21 - abs(i - 2) * 1.6, 1.9, 2.5, .8).move(0, v + .4, 2), ball(1.7, 2.3, 2.2, 8).move(0, v + 1, -4.4)]).one(), 'bone', .7))
    sac = lambda p: smax(s_ell(p, (0, 184, 0), (11, 15, 5)) + .0616 * np.clip(p[..., 1] - 180, 0, 99), 172 - p[..., 1], 1.0)
    o.append((sdf(sac, (-13, 170, -7), (13, 202, 7), .8), 'bone', .8)); o += [(add([ball(1.0, .9, .8, 7).move(s * (5.4 - i * .9), 177 + i * 4.4, -4.6 + .3 * i) for s in (-1, 1) for i in range(4)]), 'hole', 0)]
    # the hip bones: a flaring wing, the socket, the ring below it
    for s in (-1, 1):
        def hip(p, s=s):
            q = p * A((s, 1, 1)); x, y, z = q[..., 0], q[..., 1], q[..., 2]; d = s_ell(q, (21, 175, 2), (14.5, 13.5, 4)); d = smax(d, -s_ell(q, (17.5, 175, -4), (8.5, 7.5, 5.0)), 2.0)
            d = smin(d, s_cap(q, (17, 184, 0), (19, 194, 0), 5.4, 5.8), 3.0); ring = np.abs(np.hypot((x - 11.0) / 1.0, (y - 200) / 1.05) - 5.6) - 2.0; d = smin(d, np.maximum(ring, np.abs(z) - 2.4), 1.8); d = smin(d, s_cap(q, (13, 193, -1), (2.0, 197, -1), 2.2, 2.6), 1.6); return smax(d, 1.0 - x, .8)
        o.append((sdf(hip, (-38 if s < 0 else 0, 158, -8), (0 if s < 0 else 38, 212, 8), .8), 'bone', .9))
    # the cage: twelve ribs a side round from the spine, the upper seven to the breastbone by gristle, three to the arch, two that end short
    for i in range(12):
        v = 62 + i * 6.0; out = 20.5 + np.sin(min(i + 1.4, 11) / 11.5 * np.pi) * 14.5; drop = 10 + i * 1.55; r = 1.75 - .03 * i
        for s in (-1, 1):
            back = [(s * 3.5, v, 6), (s * out * .55, v - 1.5, 7.5), (s * out * .92, v + drop * .22, 5)]; front = [(s * out, v + drop * .52, 0), (s * out * .90, v + drop * .86, -5), (s * out * .60, v + drop + 3.0, -8.5)]
            if i > 9: T_(back + [(s * out * (.98 - .1 * (i - 10)), v + drop * .40, 2)], [*np.linspace(r, r * .6, 16)], 'dim', .55); continue
            T_(back, r * .85, 'dim', .5); T_([back[-1]] + front, r, 'bone', .8)
            e = front[-1]
            if i < 7: T_([e, (s * out * .32, e[1] + .8 - i * .9, -9.6), (s * 3.6, min(66 + i * 6.6, 107), -10)], r * .72, 'gristle', .45, 7)
            else: T_([e, (s * (13 - (i - 7) * .4), e[1] - 6, -9.5), (s * (9.0 - (i - 7) * .2), 117 + (i - 7) * 1.0, -10), (s * 4.0, 108.5, -10)], r * .66, 'gristle', .45, 7)
    st = lambda p: smin(smin(s_box(p, (0, 66, -10), (5.2, 5.0, 1.0), 1.5), s_box(p, (0, 89, -10), (3.5, 19, 1.0), 1.4), 1.2), s_cap(p, (0, 108, -10), (0, 115, -9.5), 1.6, .7), 1.2); o.append((sdf(st, (-9, 58, -14), (9, 118, -6), .6), 'bone', .9))
    # collar bones, shoulder blades behind the ribs, arms, hands
    for s in (-1, 1):
        T_([(s * 4.5, 62, -9), (s * 14, 60.2, -10), (s * 25, 56.5, -5), (s * 36, 58.5, -2)], [*np.linspace(2.1, 1.5, 8), *np.linspace(1.5, 2.2, 8)], 'bone', .9); o.append((sdf(lambda p, s=s: smax(np.maximum(np.maximum((p[..., 0] * s - 37.5) * .97 + (p[..., 1] - 62) * .22, 62.0 - p[..., 1] - (p[..., 0] * s - 24) * .10), (p[..., 1] - 104) * .80 - (p[..., 0] * s - 24) * .70), np.maximum(-(p[..., 0] * s - 17.5) - (p[..., 1] - 64) * .10, np.abs(p[..., 2] - 9) - 1.2), 1.2), (min(s * 12, s * 42), 56, 6), (max(s * 12, s * 42), 110, 12), .9), 'dim', .5))
        bone((s * 38.5, 66), (s * 43.0, 137), 5.0, 9.6, 9.0); o.append((ball(5.0, 5.0, 5.0, 14).move(s * 37.2, 65.6, 0), 'bone', .8))
        bone((s * 41.0, 141.5), (s * 41.4, 198.5), 3.0, 5.6, 3.6, bow=.5 * s); bone((s * 45.6, 142), (s * 46.6, 198.5), 3.1, 4.4, 5.8, bow=-1.0 * s)
        o.append((add([ball(1.75, 1.55, 1.7, 7, .15, i).move(s * (40.6 + (i % 4) * 2.35), 202.3 + (i // 4) * 2.9 + .5 * np.sin(i * 2.1), 0) for i in range(8)]), 'bone', .5))
        for d in range(4):
            a = A((s * (40.6 + d * 2.55), 207.5)); g = A((s * (d - 1.6) * .055, 1.0)); q = a; LL = (11.0, 7.6, 5.0, 3.4); sc = (.90, 1.0, .97, .80)[d]
            for j, l in enumerate(LL): e = q + g * l * sc; bone(tuple(q), tuple(e), 1.35 - .15 * j, 2.3 - .25 * j, 2.1 - .3 * j); q = e + g * .5
        q = A((s * 47.6, 204.5)); g = A((s * .42, 1.0)); g /= np.linalg.norm(g)
        for j, l in enumerate((8.0, 6.0, 4.4)): e = q + g * l; bone(tuple(q), tuple(e), 1.6 - .2 * j, 2.6 - .3 * j, 2.3 - .3 * j); q = e + g * .5
        # the legs: the thigh from its ball in the socket in to the knee, kneecap, shin and the thin bone beside it, ankle, foot foreshortened
        T_([(s * 17.5, 193, -1), (s * 22, 192.5, 0), (s * 25.5, 197, 0)], [3.6] * 5 + [3.1] * 5 + [3.8], 'bone', .8); o.append((ball(4.6, 4.6, 4.6, 14).move(s * 16.8, 193, -2.5), 'bone', .7)); bone((s * 25.0, 198), (s * 15.0, 281), 6.4, 8.4, 12.6); o.append((ball(4.4, 5.0, 3.0, 14).move(s * 14.8, 283, -9), 'bone', .9))
        bone((s * 14.2, 290.5), (s * 14.0, 344), 5.0, 12.0, 7.4); bone((s * 20.8, 293), (s * 19.6, 346), 2.0, 3.6, 4.2); o.append((sdf(lambda p, s=s: smin(s_ell(p, (s * 15.4, 349.5, 0), (5.0, 3.6, 4)), s_ell(p, (s * 16.6, 353.8, -2), (5.6, 3.4, 5)), 1.0), (min(s * 8, s * 25), 344, -9), (max(s * 8, s * 25), 359, 6), .7), 'bone', .8))
        for d in range(5): x0 = 12.4 + d * 2.25; bone((s * x0, 355.2), (s * (x0 - 1.8 + d * 1.75), 360.6 + .5 * np.sin(d * .9)), 1.7 - .1 * d, 2.3, 2.1); o.append((ball(1.7 - .17 * d, 1.5, 1.6, 8).move(s * (x0 - 2.2 + d * 2.0), 363.0 - .35 * d, -1), 'bone', .7))
    # the skull: brow, cheekbones, jaw with its teeth; the hollows cut angular, set in shadow
    def skull(p):
        q = p * A((1, 1, 1)); ax = np.abs(q[..., 0]); m = np.stack([ax, q[..., 1], q[..., 2]], -1); d = s_ell(q, (0, 15.5, 4), (15.6, 16.2, 14)); d = smin(d, s_box(m, (0, 25.5, -3), (9.2, 7.0, 6), 3.0), 3.4); d = smin(d, s_cap(m, (6, 28.5, -7), (13.4, 25.0, 0), 1.9, 1.6), 1.2); d = smin(d, s_cap(m, (2.5, 18.0, -9), (11.4, 18.4, -6), 1.3, 1.2), 1.4)
        d = smax(d, -s_box(m, (6.2, 22.4, -10), (3.3, 2.7, 6), 1.5), .8); d = smax(d, -(np.maximum(np.abs(q[..., 0]) - np.clip((q[..., 1] - 25.2) * .52, 0, 2.7), np.maximum(25.2 - q[..., 1], q[..., 1] - 31.0)) + np.maximum(q[..., 2] + 4, 0)), .5); return smax(d, -s_ell(m, (16.0, 17, -6), (2.6, 5, 6)), 2.0)
    o.append((sdf(skull, (-18, -2, -14), (18, 36, 19), .62), 'bone', 1.0)); o.append((add([rbox(6.4, 5.6, 1, .9).move(s * 6.3, 22.4, 1.5) for s in (-1, 1)] + [rbox(5, 5.6, 1, .6).move(0, 28.4, 1.5)]), 'hole', 0))
    jaw = lambda p: (lambda m: smin(smin(s_cap(m, (0, 43.6, -9), (7.4, 41.0, -5), 2.7, 2.3), s_cap(m, (7.4, 41.0, -5), (11.0, 29.5, 2), 2.2, 1.7), 1.4), s_box(m, (0, 39.6, -8), (5.6, 2.0, 2), .8), 1.0))(np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)); o.append((sdf(jaw, (-15, 27, -14), (15, 48, 6), .6), 'bone', 1.0))
    o.append((add([rbox(1.55 - .10 * abs(i), 2.7, 1.6, .45).move(i * 1.72, 34.0 + .10 * i * i * .3, -10 + .25 * abs(i)) for i in range(-4, 5)]), 'tooth', .5)); o.append((add([rbox(1.45 - .10 * abs(i), 2.4, 1.6, .45).move(i * 1.60, 37.1 + .06 * i * i * .3, -10 + .25 * abs(i)) for i in range(-4, 5)]), 'tooth', .5))
    return o


def strokes():
    """the graver's lines: shade down one side of every long bone, the seams of the skull, the flesh as one broken contour, the ruled box with its measures -> [(points u, v; weight)]"""
    o = []; r = rng(8)
    def side(a, b, w, s, n):
        a, b = A(a, float), A(b, float); d = b - a; L = np.linalg.norm(d); d = d / L; q = A((-d[1], d[0])) * s
        for i in range(n): t = .07 + .86 * i / (n - 1); p = a + d * L * t + q * w * .46; l = w * (.42 + .22 * r.random()); o.append(([p, p - q * l * .6 + d * l * .30, p - q * l + d * l * .70], .30))
    for s in (-1, 1):
        S = s; side((s * 38.5, 66), (s * 43, 137), 5.2, -1, 28); side((s * 41, 141.5), (s * 41.4, 198.5), 3.0, -1, 20); side((s * 45.6, 142), (s * 46.6, 198.5), 3.1, -1, 20); side((s * 25, 198), (s * 15, 281), 6.6, -1, 32); side((s * 14.2, 290.5), (s * 14, 344), 5.4, -1, 24)
        for i in range(9): t = i / 8; o.append(([(s * (14.6 - t * 5.4), 3.6 + 22 * t * .55 + t * 2), (s * (12.4 - t * 5.0), 5.4 + 22 * t * .55 + t * 2)], .30)) if s > 0 else None
        for i in range(8): o.append(([(s * (30 - i * 2.2), 167 + i * .5), (s * (28.6 - i * 1.9), 172 + i * .8)], .28))
    o += [([(-13.5, 12), (-9, 8.6), (-5, 10.4), (-1, 7.4), (3, 9.6), (8, 7.0), (13, 11)], .32), ([(0, -.4), (.8, 3), (-.5, 5.4), (.3, 8.4)], .30)]
    R_ = [(0, -4), (11, -2.6), (18.6, 5), (19.6, 18), (17.4, 30), (13.6, 42), (9.4, 48.5), (9.6, 54), (20, 56.8), (34, 54.6), (44.6, 59.6), (49.6, 72), (50.4, 104), (50.2, 138), (52.8, 166), (52.4, 196), (57.6, 214), (56.2, 232), (49, 239), (41, 238), (37.4, 224), (37.6, 203), (36.2, 168), (36.4, 140), (35.4, 104), (33.4, 96)]
    B_ = [(33.4, 96), (32.6, 122), (30.4, 142), (33.6, 160), (37.0, 180), (37.4, 206), (32.8, 246), (26.4, 280), (28.0, 306), (25.2, 336), (25.6, 350), (31, 361), (27, 367), (9.4, 367), (7.4, 356), (8.0, 330), (5.4, 306), (6.4, 282), (3.8, 250), (1.2, 214), (0, 211)]
    for q in (R_, B_):
        P = smooth_path(np.c_[A(q), np.zeros(len(q))], 7)[:, :2]; k = 0
        while k < len(P) - 3: n = int(9 + 9 * r.random()); [o.append((P[k:k + n] * A((s, 1)), .42)) for s in (-1, 1)]; k += n + (1 if r.random() < .7 else 2)
    for i in range(9): v = i * 45; o.append(([(-74, v), (-68 if i % 2 else -64, v)], .45)); o.append(([(74, v), (68 if i % 2 else 64, v)], .45))
    o += [([(-74, -10), (-74, 372)], .5), ([(74, -10), (74, 372)], .5), ([(-74, -10), (74, -10)], .5), ([(-74, 372), (74, 372)], .5), ([(-77, -13), (77, -13)], .3), ([(-77, 375), (77, 375)], .3), ([(-77, -13), (-77, 375)], .3), ([(77, -13), (77, 375)], .3)]
    return o


def regions():
    """what is washed red for each hurt, on the reader's right, where Wenna writes: {part: (middle, [(outline, closed)])} in u, v"""
    def bone(a, b, w, e0, e1):
        a, b = A(a, float), A(b, float); d = b - a; q = A((-d[1], d[0])) / np.linalg.norm(d); T = ((0, e0 * .60), (.05, e0 * .62), (.13, w * .66), (.5, w * .54), (.87, w * .66), (.95, e1 * .62), (1, e1 * .6)); return [tuple(a + d * t + q * r) for t, r in T] + [tuple(a + d * t - q * r) for t, r in T[::-1]]
    ribs = []
    for i in range(3, 9): v = 62 + i * 6.0; out = 20.5 + np.sin(min(i + 1.4, 11) / 11.5 * np.pi) * 14.5; drop = 10 + i * 1.55; ribs.append(([tuple(p[:2]) for p in smooth_path([(out * .92, v + drop * .22, 0), (out, v + drop * .52, 0), (out * .90, v + drop * .86, 0), (out * .60, v + drop + 3.0, 0)], 5)], False))
    a = np.linspace(0, 6.2832, 19)[:-1]; gut = [(9 + np.cos(t) * 13 * (1 + .10 * np.sin(3 * t + 1)), 147 + np.sin(t) * 15 * (1 + .08 * np.sin(2 * t))) for t in a]; head = [(np.cos(t) * 16.4, 15.0 + np.sin(t) * 16.4) for t in np.linspace(np.pi * .86, np.pi * 2.14, 18)] + [(12.4, 30), (11.6, 40), (7, 46), (0, 47), (-7, 46), (-11.6, 40), (-12.4, 30)]
    return {'head': ((0, 20), [(head, True)]), 'ribs': ((27, 100), ribs), 'gut': ((9, 147), [(gut, True)]), 'arm': ((43.5, 170), [(bone((41, 141.5), (41.4, 198.5), 3.0, 5.6, 3.6), True), (bone((45.6, 142), (46.6, 198.5), 3.1, 4.4, 5.8), True)]), 'leg': ((16, 338), [(bone((14.2, 290.5), (14, 344), 5.0, 12.0, 7.4), True), (bone((20.8, 293), (19.6, 346), 2.0, 3.6, 4.2), True), ([(10, 346), (21, 346), (24, 355), (27, 362), (22, 365), (10, 365), (9, 356)], True)])}
