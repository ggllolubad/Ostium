"""Fire, glow, smoke, sparks: what has no edge of its own. All of it stands at a real depth, so nearer things hide it."""
import numpy as np, cv2
from numba import njit
from math import floor, sqrt, exp, sin
from tex import fbm, vn, ss
from render import col


@njit(cache=True, fastmath=True)
def _fire(D, cam, bx, Z, tg, seed, out, cl, st):
    """walk each line of sight through the box over the coals and gather how much flame it crosses. The flame is a crowd of
    tongues, each rooted in the coals, swaying, drawn out to a tip that curls; torn at their edges by the draught"""
    H, W = Z.shape
    y0, y1 = bx[2], bx[3]
    for j in range(H):
        for i in range(W):
            d = D[j, i]
            t0, t1 = 0.0, float(Z[j, i])
            for a in range(3):
                lo, hi = bx[2 * a], bx[2 * a + 1]
                if abs(d[a]) < 1e-9:
                    if cam[a] < lo or cam[a] > hi:
                        t1 = -1.0
                    continue
                u, v = (lo - cam[a]) / d[a], (hi - cam[a]) / d[a]
                if u > v:
                    u, v = v, u
                t0, t1 = max(t0, u), min(t1, v)
            if t1 <= t0:
                continue
            n = 22
            s = 0.0
            hh = 0.0
            dt = (t1 - t0) / n
            for k in range(n):
                t = t0 + (k + 0.5) * dt
                x, y, z = cam[0] + d[0] * t, cam[1] + d[1] * t, cam[2] + d[2] * t
                nx = vn(x * 7 + seed, y * 4.2, z * 7)
                nz = vn(x * 15 + seed, y * 9 + 5, z * 15)
                x += (0.022 * nx + 0.010 * nz) * (0.4 + 2.2 * (y - y0) / (y1 - y0))
                q = 0.0
                for m in range(len(tg)):
                    e = (y - tg[m, 6]) / tg[m, 2]
                    if e < -0.12 or e >= 1:
                        continue
                    ee = max(e, 0.0)
                    cx = tg[m, 0] + tg[m, 4] * ee * ee + 0.35 * tg[m, 3] * sin(tg[m, 5] + ee * 5.0) * ee
                    w = tg[m, 3] * (0.55 + 0.9 * ee) * (1 - ee) ** 0.85 * 1.28 if e >= 0 else tg[m, 3] * 0.55 * (1 + e / 0.12)
                    if w <= 0:
                        continue
                    r = ((x - cx) ** 2 + ((z - tg[m, 1]) * 0.8) ** 2) / (w * w)
                    if r < 1:
                        q += (1 - r) * (1 - 0.45 * ee)
                if q > 0:
                    q = min(q, 1.8) * (1 + 0.5 * nz)
                    s += q * dt
                    hh += q * dt * (y - y0) / (y1 - y0)
            v = s * st
            if v <= 0.004:
                continue
            e = hh / max(s, 1e-9)
            v = v * (1.25 - 0.9 * e)
            al = ss(0.045, 0.075, v)
            k1, k2, k3 = ss(0.17, 0.20, v), ss(0.46, 0.50, v), ss(0.90, 0.97, v)
            for c in range(3):
                f = cl[0, c]
                f = f + (cl[1, c] - f) * k1
                f = f + (cl[2, c] - f) * k2
                f = f + (cl[3, c] - f) * k3
                op = al * (0.80 + 0.20 * k1)
                out[j, i, c] = out[j, i, c] * (1 - op) + f * op


FIRECOL = np.array([col('#b03a12'), col('#f07a1e'), col('#ffb23c'), col('#ffe49a')]) * np.array([[0.55], [0.85], [1.25], [1.9]])


def fire(bx, seed=3.0, strength=6.0, n=16, h=(0.25, 0.75), w=(0.05, 0.10), focus=0.5):
    """tongues over the coals of the box bx (x0 x1 y0 y1 z0 z1), tallest about `focus` of its width"""
    bx = tuple(float(v) for v in bx)
    R = np.random.default_rng(int(seed * 7))
    T = []
    for k in range(n):
        u = (k + 0.5 + (R.random() - 0.5) * 0.7) / n
        m = np.exp(-((u - focus) / 0.30) ** 2)
        hh = (h[0] + (h[1] - h[0]) * m * (0.55 + 0.6 * R.random())) * (0.55 if R.random() < 0.25 else 1.0)
        ww = (w[0] + (w[1] - w[0]) * R.random()) * (0.75 + 0.5 * m)
        T.append((bx[0] + (0.08 + 0.84 * u) * (bx[1] - bx[0]), bx[4] + (0.25 + 0.5 * R.random()) * (bx[5] - bx[4]), hh, ww, (R.random() - 0.5) * 0.22 * hh + (focus - u) * 0.18, R.random() * 6.28, bx[2]))
        if R.random() < 0.35 * m:        # a scrap torn off the top
            T.append((T[-1][0] + T[-1][4] * 1.2, T[-1][1], hh * 0.28, ww * 0.38, 0.02, R.random() * 6, bx[2] + hh * 1.02))
    T = np.array(T)
    def f(S, out):
        x0, y0, sc, W, H = S.view
        c = np.array([S.stage((a, b, d)) for a in bx[:2] for b in bx[2:4] for d in bx[4:]])
        i0, i1 = max(0, int((c[:, 0].min() - x0) * sc)), min(W, int((c[:, 0].max() - x0) * sc) + 1)
        j0, j1 = max(0, int((c[:, 1].min() - y0) * sc)), min(H, int((c[:, 1].max() - y0) * sc) + 1)
        if i1 <= i0 or j1 <= j0:
            return
        gx, gy = np.meshgrid(x0 + (np.arange(i0, i1) + 0.5) / sc, y0 + (np.arange(j0, j1) + 0.5) / sc)
        D = S.rays(gx, gy).astype(np.float64)
        o = out[j0:j1, i0:i1].copy()
        _fire(D, np.array([S.cam['cx'], S.cam['E'], S.cam['cz']], float), np.array(bx), S.Z[j0:j1, i0:i1], T, float(seed), o, FIRECOL, float(strength))
        out[j0:j1, i0:i1] = o
    return f


def glow(p, r, c, k):
    """light caught in the air round a flame"""
    def f(S, out):
        x0, y0, sc, W, H = S.view
        q = S.toC(p)
        if q[2] < 0.3:
            return
        a = S.stage(p)
        cx, cy, R = (a[0] - x0) * sc, (a[1] - y0) * sc, r * S.cam['FL'] / q[2] * sc
        i0, i1, j0, j1 = max(0, int(cx - R)), min(W, int(cx + R)), max(0, int(cy - R)), min(H, int(cy + R))
        if i1 <= i0 or j1 <= j0:
            return
        gx, gy = np.meshgrid(np.arange(i0, i1), np.arange(j0, j1))
        d = np.hypot(gx - cx, gy - cy) / R
        g = np.clip(1 - d, 0, 1) ** 2.4 + 1.1 * np.clip(1 - d * 4.2, 0, 1) ** 2
        z = np.clip((S.Z[j0:j1, i0:i1] - q[2] + r * 0.45) / (r * 0.7), 0, 1)
        out[j0:j1, i0:i1] += (g * z * k)[..., None] * np.array(col(c))
    return f


def sparks(bx, n=40, seed=1, up=1.0, size=1.0):
    def f(S, out):
        x0, y0, sc, W, H = S.view
        R = np.random.default_rng(seed)
        for k in range(n):
            t = R.random() ** 1.6
            p = np.array([bx[0] + R.random() * (bx[1] - bx[0]), bx[2] + t * (bx[3] - bx[2]), bx[4] + R.random() * (bx[5] - bx[4])])
            v = np.array([(R.random() - 0.5) * 0.05, 0.012 + 0.03 * R.random() * up, 0])
            a, b = S.stage(p), S.stage(p + v)
            z = S.toC(p)[2]
            a, b = (a - (x0, y0)) * sc, (b - (x0, y0)) * sc
            i, j = int(a[0]), int(a[1])
            if not (3 < i < W - 3 and 3 < j < H - 3) or S.Z[j, i] < z:
                continue
            r0, r1 = [int(v_) for v_ in (min(a[0], b[0]) - 4 * sc, min(a[1], b[1]) - 4 * sc)], [int(v_) for v_ in (max(a[0], b[0]) + 4 * sc, max(a[1], b[1]) + 4 * sc)]
            r0, r1 = np.maximum(r0, 0), np.minimum(r1, (W, H))
            if r1[0] <= r0[0] or r1[1] <= r0[1]:
                continue
            gx, gy = np.meshgrid(np.arange(r0[0], r1[0]), np.arange(r0[1], r1[1]))
            ab = b - a
            u = np.clip(((gx - a[0]) * ab[0] + (gy - a[1]) * ab[1]) / max(ab @ ab, 1e-6), 0, 1)
            d = np.hypot(gx - a[0] - u * ab[0], gy - a[1] - u * ab[1]) / sc
            w = (0.45 + 0.45 * R.random()) * size
            m = np.clip((w - d) * sc + 0.5, 0, 1)
            h = np.exp(-(d / (w * 2.2)) ** 2) * 0.35
            c = np.array(col('#ffd27a' if R.random() < 0.6 else '#ff9a3c')) * 2.0 * (1 - 0.6 * t)
            o = out[r0[1]:r1[1], r0[0]:r1[0]]
            o += (m + h)[..., None] * c
    return f


def smoke(p, w, h, c='#8a8a90', k=0.25, seed=1, drift=0.15, curl=1.0):
    """a thin rising breath of smoke or steam from p: rolls that thin and break"""
    def f(S, out):
        x0, y0, sc, W, H = S.view
        q = S.toC(p)
        s = S.cam['FL'] / q[2]
        a = S.stage(p)
        X0, X1 = a[0] - w * 2.2 * s, a[0] + (w * 2.2 + abs(drift) * h) * s
        Y0, Y1 = a[1] - h * s, a[1] + 0.05 * s
        i0, i1, j0, j1 = max(0, int((X0 - x0) * sc)), min(W, int((X1 - x0) * sc)), max(0, int((Y0 - y0) * sc)), min(H, int((Y1 - y0) * sc))
        if i1 <= i0 or j1 <= j0:
            return
        gx, gy = np.meshgrid((x0 + np.arange(i0, i1) / sc - a[0]) / s, (a[1] - y0 - np.arange(j0, j1) / sc) / s)
        t = np.clip(gy / h, 0, 1)
        import geo
        q3 = lambda f_, o: np.stack([gx * f_ + o, gy * f_ * 0.55, 0 * gx + seed], -1)
        sw = 0.5 * geo.fbm(q3(2.2 / w * 0.3, 1.0), seed, 2) * w * curl * (0.4 + 2.2 * t)
        x = gx - drift * h * t ** 1.4 - sw
        wd = w * (0.35 + 1.4 * t)
        b = np.exp(-(x / wd) ** 2 * 1.6)
        n = geo.fbm(q3(1.6 / w * 0.45, 7.0) + np.stack([sw / w * 1.3, 0 * sw, 0 * sw], -1), seed + 5, 4)
        d = np.clip(b * (0.62 + 1.5 * n), 0, 1) * np.clip(t * 7, 0, 1) * (1 - t) ** 1.1
        d = np.clip(d, 0, 1)
        z = np.clip((S.Z[j0:j1, i0:i1] - q[2] + 0.1) / 0.2, 0, 1)
        o = out[j0:j1, i0:i1]
        al = (d * k * z)[..., None]
        o *= 1 - al
        o += al * np.array(col(c))
    return f
