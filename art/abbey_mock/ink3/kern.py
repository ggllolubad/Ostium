"""render.py's inner loops, compiled (numba). Kept by themselves: a change to render.py then does not mean compiling them again."""
import numpy as np
from numba import njit
from tex import surf, KIND, fbm, vn, ss
from math import floor, sqrt, exp, log, sin, cos


@njit(cache=True)
def corner_normals(V, F, cr):
    nf, nv = len(F), len(V)
    # weld by place: hash of rounded corner
    key = np.empty(nv, np.int64)
    for i in range(nv):
        a, b, c = int(floor(V[i, 0] * 20000 + 0.5)), int(floor(V[i, 1] * 20000 + 0.5)), int(floor(V[i, 2] * 20000 + 0.5))
        key[i] = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
    od = np.argsort(key)
    w = np.empty(nv, np.int64)
    k = -1
    last = 0
    for i in range(nv):
        if i == 0 or key[od[i]] != last:
            k += 1
            last = key[od[i]]
        w[od[i]] = k
    nw = k + 1
    fn = np.empty((nf, 3))
    cnt = np.zeros(nw + 1, np.int64)
    for i in range(nf):
        a, b, c = V[F[i, 0]], V[F[i, 1]], V[F[i, 2]]
        ux, uy, uz = b[0] - a[0], b[1] - a[1], b[2] - a[2]
        vx, vy, vz = c[0] - a[0], c[1] - a[1], c[2] - a[2]
        fn[i, 0], fn[i, 1], fn[i, 2] = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
        for j in range(3):
            cnt[w[F[i, j]] + 1] += 1
    for i in range(nw):
        cnt[i + 1] += cnt[i]
    pos = cnt.copy()
    lst = np.empty(nf * 3, np.int64)
    for i in range(nf):
        for j in range(3):
            q = w[F[i, j]]
            lst[pos[q]] = i
            pos[q] += 1
    N = np.empty((nf, 3, 3))
    for i in range(nf):
        li = sqrt(fn[i, 0] ** 2 + fn[i, 1] ** 2 + fn[i, 2] ** 2) + 1e-30
        for j in range(3):
            q = w[F[i, j]]
            x = y = z = 0.0
            for e in range(cnt[q], cnt[q + 1]):
                f = lst[e]
                lf = sqrt(fn[f, 0] ** 2 + fn[f, 1] ** 2 + fn[f, 2] ** 2) + 1e-30
                d = (fn[i, 0] * fn[f, 0] + fn[i, 1] * fn[f, 1] + fn[i, 2] * fn[f, 2]) / li / lf
                if d >= cr[i]:
                    x += fn[f, 0]
                    y += fn[f, 1]
                    z += fn[f, 2]
            l = sqrt(x * x + y * y + z * z)
            if l < 1e-20:
                x, y, z, l = fn[i, 0], fn[i, 1], fn[i, 2], li
            N[i, j, 0], N[i, j, 1], N[i, j, 2] = x / l, y / l, z / l
    return N


@njit(cache=True, fastmath=True)
def interp(fi, u, v, F, N, T, d):
    n = len(fi)
    a = np.zeros((n, 3), np.float32)
    b = np.zeros((n, 3), np.float32)
    for i in range(n):
        f = fi[i]
        if f < 0:
            continue
        w0 = 1 - u[i] - v[i]
        l = 0.0
        for k in range(3):
            a[i, k] = N[f, 0, k] * w0 + N[f, 1, k] * u[i] + N[f, 2, k] * v[i]
            b[i, k] = T[F[f, 0], k] * w0 + T[F[f, 1], k] * u[i] + T[F[f, 2], k] * v[i]
            l += a[i, k] ** 2
        l = sqrt(l) + 1e-12
        if a[i, 0] * d[i, 0] + a[i, 1] * d[i, 1] + a[i, 2] * d[i, 2] > 0:
            l = -l
        for k in range(3):
            a[i, k] /= l
    return a, b


@njit(cache=True, fastmath=True)
def hemi(N, u1, u2):
    out = np.empty_like(N)
    for i in range(len(N)):
        r, p = sqrt(u1[i]), 6.2831853 * u2[i]
        x, y, z = r * cos(p), r * sin(p), sqrt(max(0.0, 1 - u1[i]))
        a, b, c = N[i]
        if abs(a) > 0.7:
            tx, ty, tz = -c, 0.0, a
        else:
            tx, ty, tz = 0.0, c, -b
        l = sqrt(tx * tx + ty * ty + tz * tz) + 1e-9
        tx, ty, tz = tx / l, ty / l, tz / l
        bx, by, bz = b * tz - c * ty, c * tx - a * tz, a * ty - b * tx
        out[i, 0] = tx * x + bx * y + a * z
        out[i, 1] = ty * x + by * y + b * z
        out[i, 2] = tz * x + bz * y + c * z
    return out


@njit(cache=True, fastmath=True)
def smooth(I, N, W, Z, st, sig):
    """an edge-keeping blur: neighbours count by how nearly they lie on the same surface"""
    H, Wd, C = I.shape
    O = np.empty_like(I)
    k = (0.0625, 0.25, 0.375, 0.25, 0.0625)
    acc = np.empty(C, np.float32)
    for y in range(H):
        for x in range(Wd):
            t = 0.0
            acc[:] = 0
            sc = 0.02 + 0.012 * Z[y, x]
            for j in range(-2, 3):
                yy = y + j * st
                if yy < 0 or yy >= H:
                    continue
                for i in range(-2, 3):
                    xx = x + i * st
                    if xx < 0 or xx >= Wd:
                        continue
                    nd = N[y, x, 0] * N[yy, xx, 0] + N[y, x, 1] * N[yy, xx, 1] + N[y, x, 2] * N[yy, xx, 2]
                    if nd < 0.55:
                        continue
                    pd = abs(N[y, x, 0] * (W[yy, xx, 0] - W[y, x, 0]) + N[y, x, 1] * (W[yy, xx, 1] - W[y, x, 1]) + N[y, x, 2] * (W[yy, xx, 2] - W[y, x, 2]))
                    w = k[j + 2] * k[i + 2] * nd ** 8 * exp(-(pd / sc) ** 2)
                    t += w
                    for c in range(C):
                        acc[c] += w * I[yy, xx, c]
            if t > 1e-6:
                for c in range(C):
                    O[y, x, c] = acc[c] / t
            else:
                O[y, x] = I[y, x]
    return O


@njit(cache=True, fastmath=True)
def upsample(I, N1, W1, k, N, W, ya, yb):
    h, w, C = I.shape
    Wd = N.shape[1]
    O = np.zeros((yb - ya, Wd, C), np.float32)
    for y in range(ya, yb):
        fy = (y - k // 2) / k
        j0 = int(floor(fy))
        for x in range(Wd):
            fx = (x - k // 2) / k
            i0 = int(floor(fx))
            t = 0.0
            for j in range(j0 - 1, j0 + 3):
                if j < 0 or j >= h:
                    continue
                for i in range(i0 - 1, i0 + 3):
                    if i < 0 or i >= w:
                        continue
                    nd = N[y, x, 0] * N1[j, i, 0] + N[y, x, 1] * N1[j, i, 1] + N[y, x, 2] * N1[j, i, 2]
                    pd = abs(N[y, x, 0] * (W1[j, i, 0] - W[y, x, 0]) + N[y, x, 1] * (W1[j, i, 1] - W[y, x, 1]) + N[y, x, 2] * (W1[j, i, 2] - W[y, x, 2]))
                    dx, dy = fx - i, fy - j
                    wt = exp(-(dx * dx + dy * dy) * 1.1) * (1e-5 + max(0.0, nd) ** 6 * exp(-(pd * 45) ** 2))
                    t += wt
                    for c in range(C):
                        O[y - ya, x, c] += wt * I[j, i, c]
            if t > 0:
                for c in range(C):
                    O[y - ya, x, c] /= t
    return O


@njit(cache=True, fastmath=True, inline='always')
def _hash1(p, k):
    n = (p * 2654435761 + k * 40503) & 0xffffffff
    n = ((n ^ (n >> 15)) * 2246822519) & 0xffffffff
    return ((n ^ (n >> 13)) & 0xffffff) * 5.9604648e-08


@njit(cache=True, fastmath=True)
def shade(oid, pid, Z, N, T, WP, vis, gi, ok, oc1, oc2, op, osh, soot, stn, LA, MO, hasm, amb, cam, px, cel, expo, yoff):
    H, W = oid.shape
    out = np.zeros((H, W, 3), np.float32)
    band = np.zeros((H, W), np.int32)
    lum = np.zeros((H, W), np.float32)
    rel = np.zeros((H, W), np.float32)
    al = np.zeros((H, W, 3), np.float32)
    em = np.zeros((H, W, 3), np.float32)
    sh = np.zeros((H, W), np.float32)
    nl = len(LA)
    for y in range(H):
        for x in range(W):
            o = oid[y, x]
            if o < 0:
                continue
            p = pid[y, x]
            r1, r2 = _hash1(p, 1), _hash1(p, 2)
            r, g, b, h, bd, s, er, eg, eb = surf(ok[o], float(T[y, x, 0]), float(T[y, x, 1]), float(T[y, x, 2]), float(WP[y, x, 1]), r1, r2, oc1[o], oc2[o], op[o], float(Z[y, x] * px))
            kd = ok[o]
            if kd == 1 or kd == 8 or kd == 2 or kd == 6:
                wx, wy, wz = WP[y, x, 0], WP[y, x, 1], WP[y, x, 2]
                nq = 9.0
                if soot[2] > 0:
                    nq = fbm(wx * 1.3, wy * 1.3, wz * 1.3, 3)
                    f = 1 - soot[2] * ss(soot[0], soot[1], wy + 0.7 * nq)
                    r, g, b = r * f, g * f, b * f
                for q in range(len(stn)):
                    d = sqrt((wx - stn[q, 0]) ** 2 + (wy - stn[q, 1]) ** 2 + (wz - stn[q, 2]) ** 2) / stn[q, 3]
                    if d < 1.4:
                        if nq == 9.0:
                            nq = fbm(wx * 1.3, wy * 1.3, wz * 1.3, 3)
                        f = stn[q, 4] * (1 - ss(0.35, 1.0, d + 0.4 * nq))
                        r, g, b = r + (stn[q, 5] - r) * f, g + (stn[q, 6] - g) * f, b + (stn[q, 7] - b) * f
            al[y, x, 0], al[y, x, 1], al[y, x, 2] = r, g, b
            em[y, x, 0], em[y, x, 1], em[y, x, 2] = er, eg, eb
            rel[y, x], band[y, x], sh[y, x] = h, bd, s
    for y in range(H):
        ya, yb = max(0, y - 1), min(H - 1, y + 1)
        for x in range(W):
            o = oid[y, x]
            if o < 0:
                continue
            p = pid[y, x]
            nx, ny, nz = N[y, x, 0], N[y, x, 1], N[y, x, 2]
            # the relief of the surface tilts it (Mikkelsen's bump from the picture's own differences)
            xa, xb = max(0, x - 1), min(W - 1, x + 1)
            if pid[y, xa] != p: xa = x
            if pid[y, xb] != p: xb = x
            y1, y2 = ya, yb
            if pid[y1, x] != p: y1 = y
            if pid[y2, x] != p: y2 = y
            if xb > xa and y2 > y1:
                ax, ay, az = WP[y, xb, 0] - WP[y, xa, 0], WP[y, xb, 1] - WP[y, xa, 1], WP[y, xb, 2] - WP[y, xa, 2]
                bx, by, bz = WP[y2, x, 0] - WP[y1, x, 0], WP[y2, x, 1] - WP[y1, x, 1], WP[y2, x, 2] - WP[y1, x, 2]
                r1x, r1y, r1z = by * nz - bz * ny, bz * nx - bx * nz, bx * ny - by * nx
                r2x, r2y, r2z = ny * az - nz * ay, nz * ax - nx * az, nx * ay - ny * ax
                det = ax * r1x + ay * r1y + az * r1z
                dhx, dhy = rel[y, xb] - rel[y, xa], rel[y2, x] - rel[y1, x]
                sg = 1.0 if det > 0 else -1.0
                gx, gy, gz = sg * (dhx * r1x + dhy * r2x), sg * (dhx * r1y + dhy * r2y), sg * (dhx * r1z + dhy * r2z)
                ad = abs(det) + 1e-12
                q = sqrt(gx * gx + gy * gy + gz * gz) / ad
                lim = 0.75 / max(q, 0.75)
                nx, ny, nz = ad * nx - gx * lim, ad * ny - gy * lim, ad * nz - gz * lim
                l = sqrt(nx * nx + ny * ny + nz * nz) + 1e-20
                nx, ny, nz = nx / l, ny / l, nz / l
            vx, vy, vz = cam[0] - WP[y, x, 0], cam[1] - WP[y, x, 1], cam[2] - WP[y, x, 2]
            l = sqrt(vx * vx + vy * vy + vz * vz)
            vx, vy, vz = vx / l, vy / l, vz / l
            ao = gi[y, x, 3]
            ao = ao * ao * 0.6 + ao * 0.4
            er, eg, eb = (gi[y, x, 0] * 1.5 + amb[0]) * ao, (gi[y, x, 1] * 1.5 + amb[1]) * ao, (gi[y, x, 2] * 1.5 + amb[2]) * ao
            sr = sg_ = sb = 0.0
            ks, gl = osh[o, 0] * sh[y, x], osh[o, 1]
            for i in range(nl + hasm):
                v = vis[y, x, i]
                if v < 0.003:
                    continue
                if i < nl:
                    lx, ly, lz = LA[i, 0] - WP[y, x, 0], LA[i, 1] - WP[y, x, 1], LA[i, 2] - WP[y, x, 2]
                    d2 = lx * lx + ly * ly + lz * lz
                    l = sqrt(d2) + 1e-6
                    lx, ly, lz = lx / l, ly / l, lz / l
                    a = v / (1 + LA[i, 6] * d2)
                    cr, cg, cb = LA[i, 3] * a, LA[i, 4] * a, LA[i, 5] * a
                else:
                    lx, ly, lz = MO[0], MO[1], MO[2]
                    cr, cg, cb = MO[3] * v, MO[4] * v, MO[5] * v
                    if MO[6] < 900:      # back along the beam to the glass it came through
                        t = (MO[6] - WP[y, x, 0]) / MO[0]
                        gu, gv = WP[y, x, 2] + MO[2] * t, WP[y, x, 1] + MO[1] * t
                        a = vn(gu * 5.5, gv * 4.5, 2.0) * 0.6 + vn(gu * 13, gv * 11, 6.0) * 0.4
                        k = ss(-0.12, 0.42, a)      # far from its glass the colour has run together: no hard edge anywhere
                        q = ss(-0.02, -0.46, a)
                        cr *= 0.40 + 1.5 * k + 0.5 * q
                        cg *= 0.55 - 0.25 * k + 0.35 * q
                        cb *= 1.25 - 0.95 * k - 0.6 * q
                nd = nx * lx + ny * ly + nz * lz
                nd = (nd + 0.12) / 1.12
                if nd <= 0:
                    continue
                er += cr * nd
                eg += cg * nd
                eb += cb * nd
                if ks > 0:
                    hx, hy, hz = lx + vx, ly + vy, lz + vz
                    l = sqrt(hx * hx + hy * hy + hz * hz) + 1e-9
                    k = max(0.0, (nx * hx + ny * hy + nz * hz) / l) ** (gl * 4)
                    k = (0.35 * k + 0.65 * ss(0.30, 0.42, k)) * ks
                    sr += cr * k
                    sg_ += cg * k
                    sb += cb * k
            # cel: the light falls in steps, their edges a little ragged
            e = (er * 0.35 + eg * 0.5 + eb * 0.15) * expo + 1e-6
            nse = 0.16 * vn(x * px * 900, (y + yoff) * px * 900, 1.5) + 0.10 * vn(x * px * 3200, (y + yoff) * px * 3200, 4.5)
            q = log(e / 0.012) / 0.62 + nse
            k = floor(q)
            f = q - k
            f = ss(0.40, 0.60, f)
            q2 = (k + f - nse) * 0.62
            e2 = 0.012 * exp(q2)
            f = cel * e2 / e + (1 - cel)
            er, eg, eb = er * f, eg * f, eb * f
            lum[y, x] = e
            out[y, x, 0] = al[y, x, 0] * er + sr + em[y, x, 0]
            out[y, x, 1] = al[y, x, 1] * eg + sg_ + em[y, x, 1]
            out[y, x, 2] = al[y, x, 2] * eb + sb + em[y, x, 2]
    return out, band, lum


@njit(cache=True, fastmath=True)
def ink_edges(oid, pid, Z, N, P, band, oi, ok, lum, px):
    """per pixel the weight of the line that starts there, stage px: [heavy outlines and joints, fine marks]"""
    H, W = oid.shape
    E = np.zeros((2, H, W), np.float32)
    for y in range(H - 1):
        for x in range(W - 1):
            for k in range(2):
                y2, x2 = (y, x + 1) if k == 0 else (y + 1, x)
                a, b = oid[y, x], oid[y2, x2]
                if a < 0 and b < 0:
                    continue
                za, zb = Z[y, x], Z[y2, x2]
                z = min(za, zb)
                near = za <= zb
                w = 0.0
                c = 0
                if a < 0 or b < 0:
                    w = 2.0
                else:
                    dx, dy, dz = P[y2, x2, 0] - P[y, x, 0], P[y2, x2, 1] - P[y, x, 1], P[y2, x2, 2] - P[y, x, 2]
                    d1 = abs(N[y, x, 0] * dx + N[y, x, 1] * dy + N[y, x, 2] * dz)
                    d2 = abs(N[y2, x2, 0] * dx + N[y2, x2, 1] * dy + N[y2, x2, 2] * dz)
                    d = min(d1, d2)
                    j = d - 1.5 * z * px
                    if abs(za - zb) < 0.004 + z * px * 2:
                        j = 0.0
                    if j > 0.006:
                        w = 0.75 + min(1.0, j / 0.10) * 0.65 + min(1.0, j / 0.6) * 0.55
                        if a == b and pid[y, x] == pid[y2, x2]:
                            w *= 0.72
                    elif a != b:
                        w = 0.95
                    elif pid[y, x] != pid[y2, x2]:
                        w = 0.72
                    else:
                        nd = N[y, x, 0] * N[y2, x2, 0] + N[y, x, 1] * N[y2, x2, 1] + N[y, x, 2] * N[y2, x2, 2]
                        if nd < 0.80:
                            w = 0.62
                        elif band[y, x] != band[y2, x2] and z * px < 0.02:
                            c = 1
                            w = 0.36
                o = a if (near and a >= 0) or b < 0 else b
                w *= oi[o]
                if w <= 0:
                    continue
                w *= 1.0 / (1 + 0.055 * z) * 1.28
                if near:
                    E[c, y, x] = max(E[c, y, x], w)
                else:
                    E[c, y2, x2] = max(E[c, y2, x2], w)
    return E
