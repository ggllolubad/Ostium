"""What things are made of: numba shaders giving each point of a surface its colour, its relief, its fine ink (grain, cracks,
flaked edges) and any light of its own. Called per pixel by render.py with the point's place on its own object."""
import numpy as np
from numba import njit
from math import floor, sqrt, sin, cos, atan2, exp

KIND = {n: k for k, n in enumerate(['plain', 'stone', 'wood', 'iron', 'cloth', 'leather', 'plaster', 'ember', 'mortar', 'water', 'straw', 'painted', 'paper', 'skin',
                                    'brass', 'mail', 'emit', 'wax', 'fur', 'basket', 'book', 'sky', 'soot', 'glass', 'hide', 'food', 'sheet', 'stained'])}


@njit(cache=True, fastmath=True, inline='always')
def h3(i, j, k):
    n = (i * 374761393 + j * 668265263 + k * 1440662683) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) * 5.9604648e-08


@njit(cache=True, fastmath=True)
def vn(x, y, z):
    i, j, k = int(floor(x)), int(floor(y)), int(floor(z))
    f, g, h = x - i, y - j, z - k
    f = f * f * (3 - 2 * f)
    g = g * g * (3 - 2 * g)
    h = h * h * (3 - 2 * h)
    a = h3(i, j, k) * (1 - f) + h3(i + 1, j, k) * f
    b = h3(i, j + 1, k) * (1 - f) + h3(i + 1, j + 1, k) * f
    c = h3(i, j, k + 1) * (1 - f) + h3(i + 1, j, k + 1) * f
    d = h3(i, j + 1, k + 1) * (1 - f) + h3(i + 1, j + 1, k + 1) * f
    return ((a * (1 - g) + b * g) * (1 - h) + (c * (1 - g) + d * g) * h) * 2 - 1


@njit(cache=True, fastmath=True)
def fbm(x, y, z, o):
    r, a, t = 0.0, 1.0, 0.0
    for _ in range(o):
        r += a * vn(x, y, z)
        t += a
        a *= 0.5
        x, y, z = x * 2.03 + 7.13, y * 2.03 + 3.71, z * 2.03 + 1.37
    return r / t


@njit(cache=True, fastmath=True)
def cell(x, y, z):
    """nearest and next nearest of points strewn one to a cube: (d1, d2, which)"""
    i, j, k = int(floor(x)), int(floor(y)), int(floor(z))
    a, b, w = 9.0, 9.0, 0.0
    for di in range(-1, 2):
        for dj in range(-1, 2):
            for dk in range(-1, 2):
                p, q, r = i + di, j + dj, k + dk
                dx = p + h3(p, q, r) - x
                dy = q + h3(p + 57, q, r) - y
                dz = r + h3(p, q + 91, r) - z
                d = dx * dx + dy * dy + dz * dz
                if d < a:
                    b = a
                    a = d
                    w = h3(p, q + 13, r + 7)
                elif d < b:
                    b = d
    return sqrt(a), sqrt(b), w


@njit(cache=True, fastmath=True, inline='always')
def ss(a, b, x):
    t = (x - a) / (b - a)
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return t * t * (3 - 2 * t)


@njit(cache=True, fastmath=True)
def surf(kind, x, y, z, wy, r1, r2, c1, c2, p, px):
    """-> tone r g b, relief (m), fine-ink band, shine, own light r g b.   px: metres one pixel covers here; wy: height in the room"""
    r, g, b = c1[0], c1[1], c1[2]
    R, G, B = c2[0], c2[1], c2[2]
    h, band, sh = 0.0, 0, 1.0
    er = eg = eb = 0.0
    m = 1.0     # value
    t = 0.0     # mix to the second colour
    if kind == 1:    # stone: each its own bed and tone, mottled, pitted, a crack in some; p0 tooling, p1 speckle, p2 tone spread
        f = fbm(x * 3.1, y * 3.1, z * 3.1, 3)
        f2 = fbm(x * 17, y * 17, z * 17, 3)
        t = r2 * 0.75 + f * 0.35
        m = 1 + (r1 - 0.5) * p[2] + 0.13 * f + 0.12 * f2
        pit = vn(x * 46, y * 46, z * 46)
        if pit > 0.62 and px < 0.012:
            m *= 0.72
            h -= 0.002
        h += 0.007 * f2 + 0.012 * f
        if p[0] > 0:
            tl = sin((x * 0.8 + y * 0.6) * 95 + 5 * f)
            h += p[0] * 0.0013 * tl * (0.4 + 0.6 * ss(-0.1, 0.4, f))
        if p[1] > 0:
            s = vn(x * 90, y * 90, z * 90)
            m *= 1 + p[1] * 0.35 * (1 if s > 0.45 else -1 if s < -0.45 else 0)
        c = fbm(x * 2.3 + 40 * r1, y * 2.3, z * 2.3, 3)
        if r2 < 0.07 and abs(c) < 0.006 + px * 0.25 and f > 0.0:
            m *= 0.45
            h -= 0.006
        band = int(floor(f2 * 0.7 + f * 2.0 + 10)) if r1 > 0.5 else 0
        band = 1 if band == 11 else 0
        sh = 0.22
    elif kind == 2:  # wood: grain along x bent round knots; p0 grain scale, p1 grey weathering, p2 tone spread, p3 worn/greasy shine
        s = p[0] if p[0] > 0 else 1.0
        kx, ky = x * 1.1, (y + z * 0.7) * 5.0 * s
        d1, d2, w = cell(kx, ky, 3.0 * r1 + 5)
        kn = exp(-d1 * d1 * 26) if w < 0.33 else 0.0
        q = fbm(x * 0.9 + 9 * r1, y * 19 * s, z * 19 * s, 3) + kn * 1.7 + 0.25 * vn(x * 3.0, y * 7 * s, z * 7 * s)
        v = q * 4.2
        fr = v - floor(v)
        band = int(floor(v)) + 100
        m = 1 + (r1 - 0.5) * p[2] + 0.20 * (fr - 0.5) + 0.16 * fbm(x * 1.7, y * 4, z * 4, 2)
        st = vn(x * 6, y * 130 * s, z * 130 * s)
        if st > 0.42 and px < 0.008:
            m *= 0.80
        if kn > 0.55:
            m *= 0.55
        t = 0.5 * r2 + 0.35 * fbm(x * 0.8, y * 3, z * 3, 2) + p[1]
        h = 0.0024 * (fr - 0.5) + 0.0016 * st - 0.002 * kn
        sh = 0.6 + p[3]
    elif kind == 3:  # iron: struck all over, scale and rust; p0 rust, p1 hammer size, p2 brightness of worn places
        hs = p[1] if p[1] > 0 else 26.0
        d1, d2, w = cell(x * hs, y * hs, z * hs)
        h = 0.055 / hs * (d1 * d1)
        f = fbm(x * 9, y * 9, z * 9, 3)
        ru = ss(0.32 - p[0], 0.46 - p[0], f + 0.22 * vn(x * 44, y * 44, z * 44))
        t = ru
        m = 1 + 0.18 * (w - 0.5) + 0.2 * f + (r1 - 0.5) * 0.2
        sh = 1.35 - 1.1 * ru
        band = 1 if ru > 0.5 else 0
        if p[2] > 0:
            wv = ss(0.0, 0.5, fbm(x * 5 + 3, y * 5, z * 5, 2)) * p[2] * (1 - ru)
            m *= 1 + wv
    elif kind == 4:  # cloth: woven, worn, stained; p0 stripe spacing (m, across y), p1 weave size (threads/m), p2 spread, p3 stains
        wv = p[1] if p[1] > 0 else 260.0
        f = fbm(x * 4, y * 4, z * 4, 3)
        m = 1 + 0.16 * f + (r1 - 0.5) * p[2]
        k = 1 / wv
        fd = 1 - ss(0.25, 0.8, px / k)
        m += fd * 0.16 * (sin(x * wv * 3.14159) * sin(y * wv * 3.14159))
        h = 0.0006 * fd * sin(x * wv * 3.14159) * sin(y * wv * 3.14159) + 0.004 * f
        if p[0] > 0:
            u = y / p[0]
            u = u - floor(u)
            t = 1.0 if u < 0.22 or (0.32 < u < 0.38) else 0.0
            band = int(t)
        if p[3] > 0:
            s = fbm(x * 2.6 + 31, y * 2.6, z * 2.6, 3)
            if s > 0.62 - p[3]:
                m *= 0.76
                band += 2
        sh = 0.12
    elif kind == 5:  # leather
        f = fbm(x * 7, y * 7, z * 7, 3)
        d1, d2, w = cell(x * 95, y * 95, z * 95)
        t = 0.5 + 0.7 * f
        m = 1 + 0.22 * f + (r1 - 0.5) * 0.25
        if px < 0.006:
            h = 0.0011 * d1
        c = abs(fbm(x * 11, y * 11, z * 11, 3))
        if c < 0.03:
            m *= 0.72
        sh = 0.5
    elif kind == 6:  # plaster: limewash over limewash, damp, flaked off to the coat under it, hair cracks; p0 decay, p1 damp from the floor
        f = fbm(x * 0.9, y * 0.9, z * 0.9, 3)
        f2 = fbm(x * 5, y * 5, z * 5, 4)
        m = 1 + 0.10 * f + 0.07 * f2
        fl = f * 0.75 + f2 * 0.45 - (0.62 - p[0])
        if fl > 0:
            t = 0.85
            m *= 0.86
            h -= 0.012
            band = 2
            if fl > 0.16:
                t = 1.25
                m *= 0.74
                h -= 0.012
                band = 3
        elif f * 0.6 - f2 * 0.5 > 0.27:
            m *= 1.06
        c = abs(fbm(x * 1.5 + 9, y * 1.5, z * 1.5 + 4, 4))
        if c < 0.0035 + px * 0.16 and f > -0.2:
            m *= 0.55
        h += 0.005 * f2 + 0.01 * f
        dm = ss(p[1] + 0.5 * f, 0.0, wy) if p[1] > 0 else 0.0
        r, g, b = r * (1 - 0.35 * dm), g * (1 - 0.28 * dm), b * (1 - 0.36 * dm)
        sh = 0.1
    elif kind == 7:  # coals: black outside, ash on the ridges, the heat showing through the cracks; p0 heat
        d1, d2, w = cell(x * 30, y * 30, z * 30)
        f = fbm(x * 9, y * 9, z * 9, 3)
        e = p[0] + (r1 - 0.5) * 1.1 + 0.55 * f + 0.45 * (0.35 - (d2 - d1))
        band = int(floor(max(0.0, min(e, 1.6)) * 3.2))
        e = band / 3.2
        if e > 0.18:     # dull red, orange, yellow only at the very heart
            er = min(1.0, e * 1.1) * 0.85
            eg = max(0.0, min(0.42, (e - 0.24) * 0.34))
            eb = max(0.0, min(0.10, (e - 0.95) * 0.14))
        else:
            t = 1.0 if f > 0.28 else 0.0
        sh = 0.3
    elif kind == 8:  # mortar: sandy lime, little stones
        f = fbm(x * 6, y * 6, z * 6, 3)
        s = vn(x * 60, y * 60, z * 60)
        m = 1 + 0.2 * f + 0.14 * s
        h = 0.004 * f + 0.0015 * s
        sh = 0.05
    elif kind == 9:  # water: dark, a skin of scale
        f = fbm(x * 6, y * 6, z * 6, 3)
        h = 0.003 * fbm(x * 7, y * 7, z * 7, 2)
        t = ss(0.12, 0.2, f)
        band = 1 if f > 0.16 else 0
        sh = 2.5 - 2.0 * t
    elif kind == 10:  # straw
        s = vn(x * 6, y * 170, z * 170)
        m = 1 + 0.35 * s + (r1 - 0.5) * 0.4
        t = r2
        sh = 0.3
    elif kind == 11:  # painted boards: x, y across the thing (-1..1); p0 device, c2 its colour, p1 wear, p2 radius in m
        q = fbm(x * 0.8 + 9 * r1, y * 7 * p[2] * 3, 4.0, 3)
        d = p[0]
        on = False
        if d == 1:
            on = abs(x) < 0.15 or abs(y) < 0.15
        elif d == 2:
            on = -0.62 < y + abs(x) * 0.95 - 0.34 < -0.12
        elif d == 3:
            on = (x > 0) == (y > 0)
        elif d == 4:
            on = abs(sqrt(x * x + y * y) - 0.62) < 0.10
        elif d == 5:
            on = abs(x) < 0.09 or abs(y - 0.25) < 0.09
        t = 1.0 if on else 0.0
        band = 1 if on else 0
        w = fbm(x * 3.3, y * 3.3, 2.0, 4) + 0.35 * vn(x * 2.5, y * 26, 7.0) + 0.5 * ss(0.65, 1.0, sqrt(x * x + y * y)) - 0.15
        if w > 0.55 - p[1]:
            r, g, b = 0.20 + 0.05 * q, 0.135 + 0.035 * q, 0.085 + 0.02 * q
            t = 0.0
            band = 5
        m = 1 + 0.14 * q
        h = 0.001 * q
        sh = 0.4
    elif kind == 12:  # a written page: p0 line spacing, p1 margins as x half width, p2 y half height, p3 initial (1)
        f = fbm(x * 9, y * 9, z * 9, 3)
        m = 1 + 0.10 * f
        if p[0] > 0 and abs(x) < p[1] and abs(y) < p[2]:
            u = (y + p[2]) / p[0]
            k = floor(u)
            fr = u - k
            w = vn(x * 150, k * 3.7, r1 * 40)
            ed = p[1] * (0.96 if h3(int(k), 5, int(r1 * 999)) > 0.22 else 0.55)
            if 0.25 < fr < 0.72 and w > -0.35 and x < ed:
                fd = ss(0.0, 0.5, px / p[0])
                m *= 0.42 + 0.25 * fd
            if p[3] > 0 and x < -p[1] + 3.2 * p[0] and y > p[2] - 3.2 * p[0]:
                m = 1.0
                t = 1.0
                band = 1
        sh = 0.1
    elif kind == 13:  # skin
        f = fbm(x * 14, y * 14, z * 14, 3)
        m = 1 + 0.08 * f
        t = ss(0.1, 0.6, f) * 0.5
        sh = 0.35
    elif kind == 14:  # brass, gilt: tarnish in the hollows; p0 tarnish
        f = fbm(x * 12, y * 12, z * 12, 3)
        t = ss(0.2 - p[0], 0.5 - p[0], f)
        m = 1 + 0.12 * f
        h = 0.0012 * vn(x * 40, y * 40, z * 40)
        sh = 2.0 - 1.4 * t
        band = 1 if t > 0.5 else 0
    elif kind == 15:  # mail: rows of rings, each row lapping the next; p0 ring size
        s = p[0] if p[0] > 0 else 0.012
        k = floor(x / s)
        u = y / s + 0.5 * (int(k) & 1)
        u = u - floor(u) - 0.5
        v = x / s - k - 0.5
        d = sqrt(u * u * 3.2 + v * v * 2.2)
        fd = 1 - ss(0.35, 0.9, px / s)
        rg = 1 - ss(0.10, 0.24, abs(d - 0.56))
        f = fbm(x * 5, y * 5, z * 5, 3)
        m = (1 + 0.2 * f) * (0.86 + fd * (0.75 * rg - 0.5))
        h = 0.0035 * fd * rg
        t = ss(0.3, 0.45, f) * 0.6
        sh = 0.4 + 1.4 * rg
    elif kind == 16:  # gives its own light: p0 strength
        er, eg, eb = r * p[0], g * p[0], b * p[0]
    elif kind == 17:  # wax: glows from its flame down; p0 height of the top on the object (x), p1 glow
        k = exp(-max(0.0, p[0] - x) * 22) * p[1]
        er, eg, eb = 0.95 * k, 0.62 * k, 0.26 * k
        m = 1 + 0.08 * fbm(x * 30, y * 30, z * 30, 2)
        sh = 0.5
    elif kind == 18:  # fur, wool: strokes along x
        s = vn(x * 12, y * 120, z * 120)
        f = fbm(x * 5, y * 5, z * 5, 3)
        m = 1 + 0.28 * s + 0.2 * f
        t = r2 * 0.3 + (0.6 if f > 0.25 else 0.0)
        h = 0.002 * s
        sh = 0.2
    elif kind == 19:  # basketwork: x up, y round; p0 rod size
        s = p[0] if p[0] > 0 else 0.02
        k = floor(x / s)
        u = y / (s * 3.2)
        i = floor(u + 0.5 * (int(k) & 1))
        v = x / s - k - 0.5
        w = u + 0.5 * (int(k) & 1) - i - 0.5
        a = sqrt(max(0.0, 1 - 4 * v * v)) * (0.45 + 0.55 * cos(w * 3.14159 * 1.0))
        m = 0.45 + 0.75 * a + 0.15 * vn(x * 60, y * 9, k) + 0.12 * (h3(int(k), int(i), 3) - 0.5)
        h = 0.35 * s * a
        band = int(k) * 7 + int(i) * 3 if px < s * 0.4 else 0
        sh = 0.3
    elif kind == 20:  # a book's back: x up the spine; raised bands, a gilt line, rubbed edges
        f = fbm(x * 16, y * 16, z * 16, 3)
        m = 1 + 0.16 * f + (r1 - 0.5) * 0.5
        t = 0.35 * r2
        sh = 0.5
    elif kind == 21:  # the night outside: moonlit cloud; p0 brightness
        f = fbm(x * 1.6, y * 2.6, z * 1.6, 4)
        k = p[0] * (0.75 + 0.5 * f)
        er, eg, eb = r * k, g * k, b * k
        band = int(floor(f * 3 + 9))
    elif kind == 22:  # soot
        f = fbm(x * 5, y * 5, z * 5, 3)
        m = 1 + 0.25 * f
        t = ss(0.2, 0.5, f)
        sh = 0.4
    elif kind == 23:  # old glass, light in it: p0 its own light
        f = fbm(x * 14, y * 14, z * 14, 2)
        m = 1 + 0.25 * f
        er, eg, eb = r * p[0] * m, g * p[0] * m, b * p[0] * m
        h = 0.002 * f
        sh = 3.0
    elif kind == 24:  # parchment, hide, horn
        f = fbm(x * 6, y * 6, z * 6, 4)
        m = 1 + 0.15 * f
        t = ss(0.0, 0.5, f) * 0.6
        band = 1 if f > 0.3 else 0
        sh = 0.4
    elif kind == 25:  # food, wax seals, fruit: p0 mottling, p1 gloss
        f = fbm(x * 20, y * 20, z * 20, 3)
        m = 1 + p[0] * f + (r1 - 0.5) * 0.3
        t = ss(-0.1, 0.5, f) * 0.7 + 0.3 * r2
        sh = p[1]
    elif kind == 26:  # linen sheets
        f = fbm(x * 3, y * 3, z * 3, 3)
        m = 1 + 0.10 * f + (r1 - 0.5) * p[2]
        h = 0.006 * f
        t = ss(0.25, 0.6, f) * p[3]
        sh = 0.08
    elif kind == 27:  # stained glass: little pieces of pot metal leaded together; p0 its light, p1 pieces a metre, p2 how much red and gold
        sx, sy = x * p[1], y * p[1] * 0.8
        jx, jy = sx + 0.18 * vn(sx, sy, 3.0), sy + 0.18 * vn(sx, sy, 8.0)
        i, j = int(floor(jx + 0.5 * (int(floor(jy)) & 1))), int(floor(jy))
        a, d, e = h3(i, j, 1), h3(i, j, 2), h3(i, j, 3)
        dia = ((i >> 1) + (j >> 1)) & 1
        if a < p[2] * 0.55:
            r, g, b = 0.62, 0.035, 0.025
        elif a < p[2] * 0.85:
            r, g, b = 0.75, 0.42, 0.06
        elif a < p[2]:
            r, g, b = 0.06, 0.32, 0.10
        elif dia:
            r, g, b = 0.030, 0.065, 0.36
        else:
            r, g, b = 0.045, 0.12, 0.50
        f = 0.55 + 0.75 * d + 0.35 * vn(x * 26, y * 26, 5.0)
        band = i * 31 + j * 7
        u, v = jx + 0.5 * (j & 1) - i, jy - j
        ed = min(min(u, 1 - u), min(v, 1 - v))
        if ed < 0.07 + px * p[1] * 0.5:
            f *= 0.12
        er, eg, eb = r * f * p[0], g * f * p[0], b * f * p[0]
        r, g, b = r * 0.2, g * 0.2, b * 0.2
        R, G, B = r, g, b
        h = 0.004 * e
        sh = 1.5
    else:
        f = fbm(x * 8, y * 8, z * 8, 2)
        m = 1 + 0.10 * f + (r1 - 0.5) * p[2]
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    m = 0.05 if m < 0.05 else m
    return (r + (R - r) * t) * m, (g + (G - g) * t) * m, (b + (B - b) * t) * m, h, band, sh, er, eg, eb
