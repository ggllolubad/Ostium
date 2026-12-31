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
        far = np.abs(s.p).max(1) < 260; s.p, s.v = s.p[far], s.v[far]; n = len(s.p); s.v[:, 2] -= s.grav * dt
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

def look(w, size, org, ppu, up, p=None, soft=1.0):
    p = w.p if p is None else p; near = gaussian_near(w)
    W, HH = size[0] * up, size[1] * up; x = (org[0] + p[:, 0] * ppu) * up; z = (org[1] - p[:, 2] * ppu) * up
    d = splat(x.astype(np.float32), z.astype(np.float32), 1.0, (near * ppu * up).astype(np.float32), W, HH)      # how many deep
    e = 0.45; a = np.clip((d - e) / 0.5, 0, 1)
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

PULL, THICK = 600.0, 0.20
def splash(name='water_splash', seed=3, size=(320, 320), body=(12, 17, 36), lift=8.0, up=12.0, big=1.25, soft=1.9, pull=None, thick=None, frames=30):
    """Water thrown from the left breaks on somebody."""
    b = big; p = lattice(lambda g: (g[:, 0] / (33 * b)) ** 2 + (g[:, 1] / (11 * b)) ** 2 + (g[:, 2] / (12 * b)) ** 2 < 1 + 0.55 * bumps(g, 11.0 * b, seed + 50)[:, 0], (int(46 * b), int(17 * b), int(18 * b)), seed)
    v = bumps(p, 12.0 * b, seed) * 11.0 * b + np.array([165 * b, 0, up * b]) + np.array([1.1, 0, 0]) * p[:, :1]; w = Water(p + np.array([-47 * b, 0, lift * b]), v)
    w.solids = [(np.array([12, 0, -10], np.float32) * b, np.array(body, np.float32) * b, 0)]; w.grav = 250.0 * b; fr = []; sub = 14; F = 1 / 30
    print(name, len(p), 'drops', flush=True)
    for f in range(3):
        for q in range(sub): w.step(F / sub, pull or PULL, thick or THICK)
    for f in range(frames):
        for q in range(sub): w.step(F / sub, pull or PULL, thick or THICK)
        fr.append(look(w, size, (size[0] * 0.46, size[1] * 0.58), 1.62 / b, 2, None, soft))
    sheet(name, fr, 6, size)

def gout(name='water_gout', b=1.2, pull=500.0, thick=0.22, soft=1.6):      # flung from a hand, flying to the right; the picture goes along with its front
    p = lattice(lambda g: (g[:, 0] / (20 * b)) ** 2 + (g[:, 1] / (12 * b)) ** 2 + (g[:, 2] / (12 * b)) ** 2 < 1 + 0.45 * bumps(g, 9.0 * b, 61)[:, 0], (int(26 * b), int(15 * b), int(15 * b)), 4)
    v = bumps(p, 11.0 * b, 8) * 16.0 * b + np.stack([p[:, 0] * 6.0 - 20, p[:, 1] * -2.2, p[:, 2] * -2.2], 1); w = Water(p, v); w.grav = 60.0; fr = []; sub = 14; size = (420, 150)
    print('gout', len(p), flush=True)
    for f in range(16):
        for q in range(sub): w.step(1 / 30 / sub, pull, thick)
        x = np.quantile(w.p[:, 0], 0.985); fr.append(look(w, size, (385, 70), 2.0 / b, 2, w.p - np.array([x, 0, 0], np.float32), soft))
    sheet(name, fr, 4, size)

def crown():      # a handful of it comes down on stone
    p = lattice(lambda g: (g ** 2).sum(1) < 8.5 ** 2 * (1 + 0.3 * np.sin(g[:, 0] * 0.5)), (11, 11, 11), 2)
    w = Water(p + np.array([0, 0, 10]), bumps(p, 5.0, 3) * 7.0 + np.array([14, 0, -150])); w.floor = 0.0; w.grav = 260.0; fr = []; sub = 14; size = (180, 96)
    print('crown', len(p), flush=True)
    for f in range(18):
        for q in range(sub): w.step(1 / 30 / sub, PULL, THICK)
        fr.append(look(w, size, (90, 78), 2.0, 2, w.p + np.stack([0 * w.p[:, 0], 0 * w.p[:, 0], -0.28 * w.p[:, 1]], 1)))
    sheet('water_crown', fr, 6, size)

def spurt():      # out of a wound, the way the weapon went: a thin sheet that tears into threads and drops
    p = lattice(lambda g: (g[:, 0] / 22) ** 2 + (g[:, 1] / 5) ** 2 + (g[:, 2] / 7) ** 2 < 1 + 0.5 * bumps(g, 6.0, 71)[:, 0], (26, 8, 11), 6); n = len(p)
    u = np.clip((p[:, 0] + 22) / 44, 0, 1); b = bumps(p, 7.0, 72)      # the front of it is fastest: it is drawn out long
    v = np.stack([60 + 470 * u ** 1.2 + b[:, 0] * 50, b[:, 1] * 40 + p[:, 1] * 6, b[:, 2] * 62 + p[:, 2] * 24 * (0.3 + u) + 70], 1); w = Water(p, v); w.grav = 520.0; fr = []; sub = 14; size = (260, 200)
    print('spurt', n, flush=True)
    for f in range(22):
        for q in range(sub): w.step(1 / 30 / sub, 500.0, 0.20)
        fr.append(look(w, size, (40, 90), 1.0, 2))
    sheet('blood_spurt', fr, 6, size)

JOBS = {'spurt': spurt, 'venom': lambda: splash('venom_splash', 5, (260, 260), up=30.0, big=0.72, soft=1.3, pull=1500.0, thick=0.55), 'splash': lambda: splash(big=1.02, soft=1.3, pull=1450.0, thick=0.42), 'splash_b': lambda: splash('water_splash_b', 11, lift=-2.0, up=46.0, big=1.02, soft=1.3, pull=1450.0, thick=0.40), 'gout': lambda: gout('water_gout', 0.95, 1250.0, 0.42, 1.2), 'venom_gout': lambda: gout('venom_gout', 0.72, 1300.0, 0.5, 1.2), 'crown': crown}
if __name__ == '__main__':
    for n in sys.argv[1:] or JOBS: t = time.time(); JOBS[n](); print(n, round(time.time() - t), 's')
