"""Water for the fight's effects, from a real particle simulation (2026-12-30; Cole: "make water actually look like water being splashed instead of blue goo").
Position-based fluid with the pull of the water's own skin (Akinci's cohesion): a body of water is flung, breaks on a figure or on the floor, and tears into sheets,
cords and drops by itself. Looked at from the side; shaders/fx_water.gdshader bends the room behind through it.
Usage: python3 tools/fx/water_sim.py [name ...]   (writes assets/fx/<name>.png). R, G which way the surface leans (0.5 none), B how thick, A where there is any."""
import sys, os, time, math, numpy as np, cv2
from numba import njit, prange
from scipy.ndimage import gaussian_filter
from gas_sim import OUT
H = 2.5; H2 = H * H      # reach of a particle, in particle spacings

@njit(parallel=True, fastmath=True, cache=True)
def neighbours(p, lo, dims, start, order, cell, NB, cnt):
    for a in prange(len(p)):
        c = 0; x, y, z = p[a, 0], p[a, 1], p[a, 2]
        i0 = int((x - lo[0]) / H); j0 = int((y - lo[1]) / H); k0 = int((z - lo[2]) / H)
        for k in range(max(0, k0 - 1), min(dims[2], k0 + 2)):
            for j in range(max(0, j0 - 1), min(dims[1], j0 + 2)):
                for i in range(max(0, i0 - 1), min(dims[0], i0 + 2)):
                    q = i + dims[0] * (j + dims[1] * k)
                    for s in range(start[q], start[q + 1]):
                        b = order[s]
                        if b != a:
                            dx = x - p[b, 0]; dy = y - p[b, 1]; dz = z - p[b, 2]
                            if dx * dx + dy * dy + dz * dz < H2 and c < NB.shape[1]: NB[a, c] = b; c += 1
        cnt[a] = c

def sort_cells(p):
    lo = p.min(0) - 0.01; dims = np.minimum(((p.max(0) - lo) / H).astype(np.int64) + 1, 4000)
    c = ((p - lo) / H).astype(np.int64); q = c[:, 0] + dims[0] * (c[:, 1] + dims[1] * c[:, 2])
    order = np.argsort(q, kind='stable'); start = np.zeros(int(dims.prod()) + 1, np.int64)
    n = np.bincount(q, minlength=int(dims.prod())); start[1:] = np.cumsum(n)
    return lo.astype(np.float32), dims, start, order

@njit(parallel=True, fastmath=True, cache=True)
def solve(p, NB, cnt, rho0, lam, dp):
    n = len(p)
    for a in prange(n):
        r = 1.0; gx = gy = gz = 0.0; g2 = 0.0      # W(0) = 1, W = (1 - r2/h2)^3
        for s in range(cnt[a]):
            b = NB[a, s]; dx = p[a, 0] - p[b, 0]; dy = p[a, 1] - p[b, 1]; dz = p[a, 2] - p[b, 2]
            q = 1.0 - (dx * dx + dy * dy + dz * dz) / H2
            if q > 0:
                r += q * q * q; w = -6.0 * q * q / H2 / rho0
                gx += w * dx; gy += w * dy; gz += w * dz; g2 += w * w * (dx * dx + dy * dy + dz * dz)
        C = r / rho0 - 1.0
        lam[a] = -max(C, 0.0) / (g2 + gx * gx + gy * gy + gz * gz + 0.02)
    for a in prange(n):
        x = y = z = 0.0
        for s in range(cnt[a]):
            b = NB[a, s]; dx = p[a, 0] - p[b, 0]; dy = p[a, 1] - p[b, 1]; dz = p[a, 2] - p[b, 2]
            q = 1.0 - (dx * dx + dy * dy + dz * dz) / H2
            if q > 0:
                w = -6.0 * q * q / H2 / rho0 * (lam[a] + lam[b]); x += w * dx; y += w * dy; z += w * dz
        dp[a, 0] = x; dp[a, 1] = y; dp[a, 2] = z
    for a in prange(n):
        for i in range(3): p[a, i] += min(max(dp[a, i], -0.25), 0.25)

@njit(parallel=True, fastmath=True, cache=True)
def skin(p, v, NB, cnt, dt, pull, visc, out):
    for a in prange(len(p)):
        x = y = z = 0.0; ux = uy = uz = 0.0; wt = 0.0; nx = ny = nz = 0.0
        for s in range(cnt[a]):
            b = NB[a, s]; dx = p[a, 0] - p[b, 0]; dy = p[a, 1] - p[b, 1]; dz = p[a, 2] - p[b, 2]
            r = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6; k = r / H
            c = (1 - k) ** 3 * k ** 3 * 64.0      # pulls at a middle distance, pushes when close
            if k < 0.5: c = 2 * c - 1.0 * (1 - 2 * k)
            x -= c * dx / r; y -= c * dy / r; z -= c * dz / r
            w = (1 - k) ** 2; wt += w; ux += w * (v[b, 0] - v[a, 0]); uy += w * (v[b, 1] - v[a, 1]); uz += w * (v[b, 2] - v[a, 2])
        wt = max(wt, 1.0)
        out[a, 0] = v[a, 0] + dt * pull * x + visc * ux / wt; out[a, 1] = v[a, 1] + dt * pull * y + visc * uy / wt; out[a, 2] = v[a, 2] + dt * pull * z + visc * uz / wt

@njit(parallel=True, fastmath=True, cache=True)
def splat(x, z, m, rad, W, HH):
    parts = 2; d = np.zeros((parts, HH, W), np.float32)
    for t in prange(parts):
        for i in range(t, len(x), parts):
            r = rad[i]; n = int(r) + 1; cx = x[i]; cz = z[i]; ix = int(cx); iz = int(cz)
            if ix < -n or iz < -n or ix >= W + n or iz >= HH + n: continue
            for b in range(max(0, iz - n), min(HH, iz + n + 1)):
                for a in range(max(0, ix - n), min(W, ix + n + 1)):
                    q = ((a + 0.5 - cx) ** 2 + (b + 0.5 - cz) ** 2) / (r * r)
                    if q < 1.0: d[t, b, a] += m * (1 - q) ** 1.5
    return d[0] + d[1]

def lattice(inside, box, seed=0):
    g = np.stack(np.meshgrid(*[np.arange(-b, b + 0.01, 1.0) for b in box], indexing='ij'), -1).reshape(-1, 3)
    g = g[inside(g)]; return (g + np.random.default_rng(seed).uniform(-0.2, 0.2, g.shape)).astype(np.float32)

_g = np.stack(np.meshgrid(*[np.arange(-3, 4)] * 3), -1).reshape(-1, 3); RHO = float((np.clip(1 - (_g ** 2).sum(1) / H2, 0, 1) ** 3).sum()) * 0.98

class Water:
    def __init__(s, p, v): s.p, s.v = p.astype(np.float32), v.astype(np.float32); s.solids = []; s.floor = None; s.grav = 0.0
    def step(s, dt, pull=1.0, visc=0.02, it=3):
        far = np.abs(s.p).max(1) < 520; s.p, s.v = s.p[far], s.v[far]; n = len(s.p); s.v[:, 2] -= s.grav * dt
        x = s.p + s.v * dt; lo, dims, start, order = sort_cells(x)
        NB = np.empty((n, 90), np.int32); cnt = np.empty(n, np.int32); neighbours(x, lo, dims, start, order, 0, NB, cnt)
        lam = np.empty(n, np.float32); dp = np.empty((n, 3), np.float32)
        for i in range(it): solve(x, NB, cnt, RHO, lam, dp); s.hold(x)
        v = (x - s.p) / dt; out = np.empty_like(v); skin(x, v, NB, cnt, dt, pull, visc, out); s.p, s.v, s.c = x, out, cnt
    def hold(s, x):
        for c, r, grip in s.solids:      # rounded bodies
            q = (x - c) / r; l = np.sqrt((q * q).sum(1)); w = l < 1
            if w.any(): x[w] = c + q[w] / np.maximum(l[w], 1e-3)[:, None] * r
        if s.floor is not None: x[:, 2] = np.maximum(x[:, 2], s.floor)

def gaussian_near(w):      # a drop by itself is small and never the size of its neighbour; what is in the body of it runs together
    k = np.clip(w.c / 26.0, 0, 1); return (0.62 + 1.25 * k ** 0.6) * (1 + (1 - k) * 0.45 * np.sin(np.arange(len(k)) * 12.9898) ** 3)

def look(w, size, org, ppu, up, p=None, soft=1.0, film=0.0):
    """film: how far a torn skin of it still hangs together (2027-01-01: drawn grain by grain a thin sheet was a net of worms and beads)."""
    p = w.p if p is None else p; near = gaussian_near(w)
    if film > 0: near = near * np.clip(0.42 + w.c / 16.0, 0, 1)      # what flies by itself is fine spray; the drops one sees are drawn by the game (Elements.Drops)
    W, HH = size[0] * up, size[1] * up; x = (org[0] + p[:, 0] * ppu) * up; z = (org[1] - p[:, 2] * ppu) * up
    d = splat(x.astype(np.float32), z.astype(np.float32), 1.0, (near * ppu * up).astype(np.float32), W, HH)      # how many deep
    e = 0.45
    if film > 0:
        g = gaussian_filter(d, film * ppu * up); wide = gaussian_filter(d, 2.6 * film * ppu * up); k = np.clip((wide - 0.50) / 0.5, 0, 1)      # only where there is a body of it round about
        d = d * (1 - 0.6 * k) + np.maximum(d * 0.6, g * 1.15) * k
    a = np.clip((d - e) / 0.5, 0, 1)
    h = np.sqrt(np.maximum(d - e * 0.6, 0)) * 1.5 * ppu * up
    g1 = gaussian_filter(h, 0.62 * soft * ppu * up); g2 = gaussian_filter(h, 1.7 * soft * ppu * up)
    gx = np.gradient(g1, axis=1) * 0.7 + np.gradient(g2, axis=1) * 0.7; gy = np.gradient(g1, axis=0) * 0.7 + np.gradient(g2, axis=0) * 0.7
    k = 1 / np.sqrt(1 + gx * gx + gy * gy)
    return [np.clip(0.5 - 0.5 * gx * k, 0, 1), np.clip(0.5 - 0.5 * gy * k, 0, 1), 1 - np.exp(-d * 0.055), a]

def sheet(name, frames, cols, size):
    W, HH = size; rows = -(-len(frames) // cols); im = np.zeros((rows * HH, cols * W, 4), np.float32); im[..., :2] = 0.5
    for i, f in enumerate(frames):
        a = f[3]; q = np.dstack([cv2.resize(((c - o) * a).astype(np.float32), size, interpolation=cv2.INTER_AREA) for c, o in zip(f, (0.5, 0.5, 0, 0))]); aa = cv2.resize(a.astype(np.float32), size, interpolation=cv2.INTER_AREA)
        q = q / np.maximum(aa, 0.03)[..., None]; q[..., :2] += 0.5; q[..., 3] = aa
        im[i // cols * HH:(i // cols + 1) * HH, i % cols * W:(i % cols + 1) * W] = q
    im = (np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8); p = os.path.join(OUT, name + '.png')
    cv2.imwrite(p, im[..., [2, 1, 0, 3]]); print(name, len(frames), im.shape, os.path.getsize(p) // 1024, 'KB', flush=True)

def bumps(p, cell, seed, n=24):
    r = np.random.default_rng(seed); o = np.zeros((len(p), 3), np.float32)
    for i in range(n):
        k = r.normal(size=3) / cell; o += np.sin(p @ k + r.uniform(0, 6.28))[:, None] * r.normal(size=3)
    return o / math.sqrt(n)

def strands(way, n, long, fat, apart, seed, knots=(0.31, 0.5)):      # a throw of liquid is never one lump: several ropes of it side by side, each of its own length, bent, thick here and thin there
    r = np.random.default_rng(seed); P = [(r.uniform(-.5, .5) * long * 0.7, r.uniform(-1, 1) * apart * .6, r.uniform(-1, 1) * apart, long * r.uniform(.35, .75), fat * r.uniform(.55, 1.15), r.uniform(0, 6.28)) for _ in range(n)]
    def inside(g):
        o = np.zeros(len(g), bool)
        for x, y, z, l, f, a in P:
            u = (g[:, 0] - x) / l; rad = f * np.sqrt(np.clip(1 - u * u, 0, 1)) * (0.72 + knots[1] * np.sin(g[:, 0] * knots[0] + a)); c = 3.2 * np.sin(g[:, 0] * 0.10 + a)
            o |= (np.abs(u) < 1) & ((g[:, 1] - y) ** 2 + (g[:, 2] - z - c) ** 2 < np.maximum(rad, 0.9) ** 2)
        return o
    return inside, (int(long * 1.15), int(apart * .6 + fat * 2), int(apart + fat * 2 + 4))

PULL, THICK = 600.0, 0.20
def someone(b):      # who it breaks on: head, shoulders, belly, legs (one smooth post gave it an edge like cut glass)
    return [(np.array(c, np.float32) * b, np.array(r, np.float32) * b, 0) for c, r in (((6, 0, 36), (9, 9, 11)), ((15, 0, 14), (14, 18, 17)), ((10, 0, -12), (15, 16, 17)), ((8, 7, -44), (8, 8, 24)), ((15, -7, -44), (8, 8, 24)))]

def splash(name='water_splash', seed=3, size=(320, 320), lift=8.0, up=12.0, big=1.25, soft=1.9, pull=None, thick=None, frames=30, fast=165.0, late=3, tear=11.0, start=-47.0, fan=1.1, ropes=None, grav=560.0, film=1.0):
    """What was thrown from the left, as it arrives, breaks on somebody, runs round him and falls to the floor."""
    b = big; q = strands(1, *ropes, seed + 7); p = lattice(q[0], q[1], seed)
    v = bumps(p, 12.0 * b, seed) * tear * b + np.array([fast * b, 0, up * b]) + np.array([fan, 0, 0]) * p[:, :1]; w = Water(p + np.array([start * b, 0, lift * b]), v)
    w.solids = someone(b); w.grav = 90.0 * b; fr = []; sub = 14; F = 1 / 30
    print(name, len(p), 'drops', flush=True)
    for f in range(late):
        for q in range(sub): w.step(F / sub, pull or PULL, thick or THICK)
    for f in range(frames):
        w.grav = grav * b * min(1.0, 0.3 + f / 12)      # (it is still carried by its throw at first)
        for q in range(sub): w.step(F / sub, pull or PULL, thick or THICK)
        fr.append(look(w, size, (size[0] * 0.38, size[1] * 0.50), size[0] * 0.0044 / b, 2, None, soft, film))
    sheet(name, fr, 6, size)

def gout(name='water_gout', b=1.2, pull=500.0, thick=0.22, soft=1.6, seed=12, film=1.0, draw=5.0):      # flung from a hand, flying to the right; the picture goes along with its front. One long body of it, thick in front, drawn out behind
    q = strands(1, 7, 26 * b, 4.4 * b, 5.0 * b, seed, (0.14 / b, 0.20)); p = lattice(q[0], q[1], 4); u = p[:, 0] / (24 * b)
    v = bumps(p, 10.0 * b, 8) * 9.0 * b + np.stack([p[:, 0] * draw, p[:, 1] * -(2.5 + 2.0 * u), p[:, 2] * -(2.5 + 2.0 * u)], 1); w = Water(p, v); w.grav = 40.0; fr = []; sub = 14; size = (420, 150)
    print(name, len(p), flush=True)
    for f in range(16):
        for q in range(sub): w.step(1 / 30 / sub, pull, thick)
        x = np.quantile(w.p[:, 0], 0.995); fr.append(look(w, size, (385, 70), 2.0 / b, 2, w.p - np.array([x, 0, 0], np.float32), soft, film))
    sheet(name, fr, 4, size)

def drown(name='water_drown', b=1.35, size=(300, 400)):
    """A weight of water comes down on somebody from above, breaks on his head and shoulders, runs down him, and is drawn together at his feet and away through the floor."""
    p = lattice(lambda g: (g[:, 0] / (17 * b)) ** 2 + (g[:, 1] / (10 * b)) ** 2 + (np.abs(g[:, 2]) / (50 * b)) ** 3 < 0.62 + 0.95 * bumps(g * np.array([1, 1, 0.16]), 6.0 * b, 77)[:, 0], (int(30 * b), int(20 * b), int(66 * b)), 9) + np.array([9 * b, 0, 0], np.float32)
    p[:, 2] += 62 * b - p[:, 2].min(); v = bumps(p * np.array([1, 1, 0.22], np.float32), 6.5 * b, 5) * np.array([46, 30, 95], np.float32) * b + np.array([0, 0, -430.0 * b]); w = Water(p, v); w.solids = someone(b); w.grav = 430.0 * b; fr = []; sub = 14; lo = -66 * b
    print(name, len(p), flush=True)
    for f in range(30):
        for i in range(sub):
            w.step(1 / 30 / sub, 800.0, 0.22)
            k = np.clip((lo + 16 * b - w.p[:, 2]) / (16 * b), 0, 1)[:, None]; c = np.array([10 * b, 0], np.float32) - w.p[:, :2]      # near the floor it is pulled in
            w.v[:, :2] += k * (c * 34.0 - w.v[:, :2] * 5.0) / 30 / sub; r = np.hypot(c[:, 0], c[:, 1])
            on = (w.p[:, 2] < lo) & (r > 17 * b); w.p[on, 2] = lo; w.v[on, 2] = np.maximum(w.v[on, 2], 0); live = w.p[:, 2] > lo - 10 * b; w.p, w.v, w.c = w.p[live], w.v[live], w.c[live]
            if len(w.p) < 60: break
        if len(w.p) < 60: break
        fr.append(look(w, size, (size[0] * 0.5 - 10 * 1.75, size[1] * 0.60), 1.75 / b, 2, w.p + np.stack([0 * w.p[:, 0], 0 * w.p[:, 0], -0.28 * w.p[:, 1]], 1), 2.4, 1.6))
    while len(fr) < 30: fr.append([0 * c for c in fr[-1]])
    sheet(name, fr, 6, size)

def crown():      # a handful of it comes down on stone
    p = lattice(lambda g: (g ** 2).sum(1) < 8.5 ** 2 * (1 + 0.3 * np.sin(g[:, 0] * 0.5)), (11, 11, 11), 2)
    w = Water(p + np.array([0, 0, 10]), bumps(p, 5.0, 3) * 7.0 + np.array([14, 0, -150])); w.floor = 0.0; w.grav = 260.0; fr = []; sub = 14; size = (180, 96)
    print('crown', len(p), flush=True)
    for f in range(18):
        for q in range(sub): w.step(1 / 30 / sub, PULL, THICK)
        fr.append(look(w, size, (90, 78), 2.0, 2, w.p + np.stack([0 * w.p[:, 0], 0 * w.p[:, 0], -0.28 * w.p[:, 1]], 1)))
    sheet('water_crown', fr, 6, size)

def spurt(name='blood_spurt', b=2.0, film=1.5, seed=12):      # out of a wound, the way the weapon went: one throw of it, torn into tongues and then drops as it falls
    q = strands(1, 6, 26 * b, 3.6 * b, 5.0 * b, seed, (0.31, 0.5) if seed == 12 else (0.13 / b, 0.25)); p = lattice(q[0], q[1], 6); n = len(p)
    u = np.clip((p[:, 0] + 24 * b) / (48 * b), 0, 1); k = bumps(p, 10.0 * b, 72)      # the front of it is fastest: it is drawn out long
    v = b * np.stack([70 + 400 * u ** 1.1 + k[:, 0] * 30, k[:, 1] * 30 + p[:, 1] / b * 6, k[:, 2] * 44 + p[:, 2] / b * 15 * (0.3 + u) + 84], 1); w = Water(p, v); w.grav = 540.0 * b; fr = []; sub = 14; size = (260, 200)
    print(name, n, flush=True)
    for f in range(22):
        for q in range(sub): w.step(1 / 30 / sub, 1300.0, 0.34)
        fr.append(look(w, size, (40, 90), 1.15 / b, 2, None, 2.2, film))
    sheet(name, fr, 6, size)

def rise(name='water_rise', b=1.5, size=(320, 320)):
    """It is thrown up out of the floor in a sheet between two people, hangs there, tears, and comes down."""
    p = lattice(lambda g: (np.abs(g[:, 0]) / (30 * b)) ** 2.5 + (np.abs(g[:, 1]) / (6.5 * b)) ** 2 + (np.abs(g[:, 2]) / (19 * b)) ** 4 < 1 + 0.55 * bumps(g, 7.0 * b, 91)[:, 0], (int(40 * b), int(11 * b), int(24 * b)), 13)
    x = p[:, 0] / (30 * b); h = (p[:, 2] + 15 * b) / (30 * b); k = bumps(p, 8.0 * b, 21); tall = (1 - 0.20 * x * x) * (0.90 + 0.13 * np.sin(x * 6.1 + 2.2) + 0.10 * np.sin(x * 13.7 + 0.6) + 0.08 * np.sin(x * 23.0 + p[:, 1] / b))
    v = b * np.stack([x * 70 + 40 * h + k[:, 0] * 46, k[:, 1] * 40, (170 + 250 * np.clip(h, 0, 1.2)) * tall + k[:, 2] * 52], 1); p[:, 2] += -84 * b; w = Water(p, v); w.grav = 940.0 * b; fr = []; sub = 14; lo = -62 * b
    print(name, len(p), flush=True)
    for f in range(32):
        for q in range(sub):
            w.step(1 / 30 / sub, 620.0, 0.13); live = (w.p[:, 2] > lo) | (w.v[:, 2] > 0); w.p, w.v, w.c = w.p[live], w.v[live], w.c[live]
            if len(w.p) < 60: break
        if len(w.p) < 60: break
        q = w.p[:, 2] > lo; keep = w.p; c = w.c; w.p, w.c = w.p[q], w.c[q]
        if f > 0: fr.append(look(w, size, (size[0] * 0.5, size[1] * 0.55), 1.9 / b, 2, None, 2.5, 2.1))
        w.p, w.c = keep, c
    while len(fr) < 30: fr.append([0 * c for c in fr[-1]])
    sheet(name, fr[:30], 6, size)

JOBS = {'spurt': spurt, 'spurt_b': lambda: spurt('water_spurt', 2.0, 1.9, 47),      # (2027-01-01: a long thrown jet, smooth and with few holes; before, a fist of it that stood whole for a third of a second)
        # (2027-01-01, second time: it starts as what was thrown arrives, no longer than that, breaks on a body with a head and a belly, hangs together as a skin, and is on the floor at the end)
        'venom': lambda: splash('venom_splash', 5, (320, 320), lift=6, up=60.0, big=1.8, soft=2.2, pull=1500.0, thick=0.40, fast=300.0, tear=30.0, start=-42.0, fan=2.0, late=1, ropes=(6, 56, 11, 18), grav=430., film=2.0),
        'splash': lambda: splash('water_splash', 3, lift=6, up=70.0, big=2.0, soft=2.4, pull=700.0, thick=0.16, fast=300.0, tear=34.0, start=-42.0, fan=2.4, late=1, ropes=(8, 58, 13, 20), grav=430., film=1.6),
        'splash_b': lambda: splash('water_splash_b', 11, lift=10, up=100.0, big=2.0, soft=2.4, pull=650.0, thick=0.14, fast=310.0, tear=38.0, start=-42.0, fan=2.5, late=1, ropes=(8, 58, 12.5, 21), grav=430., film=1.6),
        'gout': lambda: gout('water_gout', 2.2, 900.0, 0.30, 2.4, 12, 1.5, 7.0), 'venom_gout': lambda: gout('venom_gout', 1.9, 1500.0, 0.46, 2.4, 21, 2.0, 6.0), 'crown': crown, 'drown': drown, 'rise': rise}
if __name__ == '__main__':
    for n in sys.argv[1:] or JOBS: t = time.time(); JOBS[n](); print(n, round(time.time() - t), 's')
