"""Fire and smoke for the fight's effects, from a real fluid simulation (2026-12-30; Cole: "the elements looking more like a realistic thing of that").
A small 3D solver (curl-free projection by FFT, MacCormack advection, vorticity confinement), looked through from the side and packed as picture sheets
for shaders/fx_fire.gdshader and shaders/fx_smoke.gdshader. Usage: python3 tools/fx/gas_sim.py [name ...]   (writes assets/fx/<name>.png)
Fire sheets: R how bright (square root), G how hot, B smoke's thickness. Smoke sheets: R lit from the right, G lit from above, B lit from the left, A how thick."""
import sys, os, time, math, numpy as np, scipy.fft as sf, cv2
from numba import njit, prange
OUT = os.environ.get('FX_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'fx')      # FX_OUT=<folder>: a trial, not into the game

@njit(parallel=True, fastmath=True, cache=True)
def sample_back(f, u, v, w, dt, lo, hi):
    nz, ny, nx = f.shape
    o = np.empty_like(f)
    for k in prange(nz):
        for j in range(ny):
            for i in range(nx):
                x = i - dt * u[k, j, i]; y = j - dt * v[k, j, i]; z = k - dt * w[k, j, i]
                z = min(max(z, 0.0), nz - 1.001)
                x0 = int(math.floor(x)); y0 = int(math.floor(y)); z0 = int(z)
                fx = x - x0; fy = y - y0; fz = z - z0
                i0 = x0 % nx; i1 = (x0 + 1) % nx; j0 = y0 % ny; j1 = (y0 + 1) % ny; k1 = z0 + 1
                a = f[z0, j0, i0]; b = f[z0, j0, i1]; c = f[z0, j1, i0]; d = f[z0, j1, i1]
                e = f[k1, j0, i0]; g = f[k1, j0, i1]; h = f[k1, j1, i0]; l = f[k1, j1, i1]
                o[k, j, i] = ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy) * (1 - fz) + ((e * (1 - fx) + g * fx) * (1 - fy) + (h * (1 - fx) + l * fx) * fy) * fz
                lo[k, j, i] = min(a, b, c, d, e, g, h, l); hi[k, j, i] = max(a, b, c, d, e, g, h, l)
    return o

def advect(f, u, v, w, dt):
    lo = np.empty_like(f); hi = np.empty_like(f); t1 = np.empty_like(f); t2 = np.empty_like(f)
    a = sample_back(f, u, v, w, dt, lo, hi)
    b = sample_back(a, u, v, w, -dt, t1, t2)
    return np.clip(a + 0.5 * (f - b), lo, hi)

class Gas:
    def __init__(s, nx, ny, nz, seed=1):
        s.n = (nz, ny, nx); z = np.zeros(s.n, np.float32)
        s.u, s.v, s.w, s.Y, s.S = z.copy(), z.copy(), z.copy(), z.copy(), z.copy()      # velocity (cells a frame), what is left to burn, smoke
        kz, ky, kx = np.meshgrid(sf.fftfreq(nz) * 2 * np.pi, sf.fftfreq(ny) * 2 * np.pi, sf.rfftfreq(nx) * 2 * np.pi, indexing='ij')
        s.k = [np.where(abs(q) > 3.1, 0, q).astype(np.float32) for q in (kx, ky, kz)]
        s.soft = np.exp(-6.0 * ((kx ** 2 + ky ** 2 + kz ** 2) / 9.87) ** 3).astype(np.float32)      # nothing finer than the grid can carry
        k2 = s.k[0] ** 2 + s.k[1] ** 2 + s.k[2] ** 2; k2[k2 < 1e-9] = 1e9; s.k2 = k2
        s.Z, s.Yy, s.X = np.meshgrid(np.arange(nz), np.arange(ny) - ny / 2 + 0.5, np.arange(nx) - nx / 2 + 0.5, indexing='ij', sparse=True)
        s.rng = np.random.default_rng(seed); s.t = 0.0; s.V = 0.0      # V: a wind that blows up through the whole box
        s.sponge = (np.clip((nz - 1 - s.Z) / (0.10 * nz), 0, 1) * np.clip((s.Z + 1) / 3.0, 0, 1)).astype(np.float32)
        s.wall = (np.clip((nx / 2 - 1 - abs(s.X)) / 6.0, 0, 1) * np.clip((ny / 2 - 1 - abs(s.Yy)) / 6.0, 0, 1)).astype(np.float32)
    def noise(s, cell, t):      # smooth noise that changes with time, for a source that is never even
        out = np.zeros(s.n, np.float32); r = np.random.default_rng(77)
        for q in range(7):
            k = r.normal(size=3) / cell * 1.6; ph, om = r.uniform(0, 6.28), r.normal() * 0.7
            out += np.sin(k[0] * s.X + k[1] * s.Yy + k[2] * s.Z + ph + om * t)
        return out / 3.0
    def project(s, div=None):
        U = [sf.rfftn(q, workers=2) for q in (s.u, s.v, s.w)]
        d = s.k[0] * U[0] + s.k[1] * U[1] + s.k[2] * U[2]
        if div is not None: d = d + 1j * sf.rfftn(div, workers=2)
        d /= s.k2
        s.u, s.v, s.w = [sf.irfftn((U[i] - s.k[i] * d) * s.soft, s=s.n, workers=2).astype(np.float32) for i in range(3)]
    def curl_force(s, eps, dt):
        g = lambda f, a: 0.5 * (np.roll(f, -1, a) - np.roll(f, 1, a))
        ox = g(s.w, 1) - g(s.v, 0); oy = g(s.u, 0) - g(s.w, 2); oz = g(s.v, 2) - g(s.u, 1)
        m = np.sqrt(ox * ox + oy * oy + oz * oz); nx, ny, nz = g(m, 2), g(m, 1), g(m, 0)
        l = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-5; nx /= l; ny /= l; nz /= l
        s.u += eps * dt * (ny * oz - nz * oy); s.v += eps * dt * (nz * ox - nx * oz); s.w += eps * dt * (nx * oy - ny * ox)
    def step(s, dt, heat_up=1.0, burn=0.06, smoke=0.5, curl=0.25, fade=0.0, div=None, sink=0.0, wind=(0, 0, 0), drag=0.0):
        T = hot(s.Y)
        s.w += dt * (heat_up * T - sink * s.S)
        s.u += dt * wind[0] * (s.S + T > 0.02); s.w += dt * wind[2]
        s.curl_force(curl, dt)
        if drag: k = math.exp(-drag * dt); s.u *= k; s.v *= k; s.w *= k
        s.u *= s.sponge * s.wall; s.v *= s.sponge * s.wall; s.w = s.V + (s.w - s.V) * s.sponge * s.wall
        s.project(div)
        u, v, w = s.u, s.v, s.w
        s.u, s.v, s.w = advect(u, u, v, w, dt), advect(v, u, v, w, dt), advect(w, u, v, w, dt)
        s.Y = np.maximum(advect(s.Y, u, v, w, dt) - burn * dt, 0.0)
        s.S = np.maximum(advect(s.S, u, v, w, dt), 0.0) * math.exp(-fade * dt) * s.sponge * s.wall
        s.S += dt * smoke * ((s.Y > 0.0) & (s.Y < 0.22))      # what has nearly burnt out smokes
        s.Y *= s.sponge; s.t += dt

def hot(Y):      # heat over what is left to burn: cold and unlit at the wick, hottest soon after, dying away
    return (np.clip(Y / 0.9, 0, 1) ** 0.8).astype(np.float32)

def look_fire(s, up):      # light added up through the depth, smoke in front of it taking some away
    T = hot(s.Y); e = np.where(s.Y > 0.004, T ** 2.4 * np.clip(s.Y * 14, 0, 1), 0) * up
    a = np.exp(-np.cumsum(s.S, axis=1) * 0.05)
    I = (e * a).sum(1); H = (e * a * T).sum(1) / np.maximum(I, 1e-6); D = s.S.sum(1)
    return I[::-1], H[::-1], D[::-1]

def look_folds(s, thick, soot=0.06):      # a fire one cannot see through: what is seen is its skin, hot where it is torn open, dark in the folds (2027-01-01: added up through the depth a burst was one flat yellow ball)
    T = hot(s.Y); f = np.clip(s.Y * 9, 0, 1); k = (f * thick + s.S * soot).astype(np.float32)
    see = np.exp(-(np.cumsum(k, axis=1) - k)); w = see * (1 - np.exp(-k)); fl = f * thick / np.maximum(k, 1e-6)
    I = (w * fl * T ** 2.6).sum(1); H = (w * fl * T).sum(1) / np.maximum((w * fl).sum(1), 1e-5)
    D = s.S.sum(1); return I[::-1], H[::-1], D[::-1]

def look_smoke(s, thick):
    D = s.S * thick
    def lit(ax, rev):
        q = np.flip(D, ax) if rev else D
        c = np.cumsum(q, axis=ax) - q * 0.5
        return np.exp(-(np.flip(c, ax) if rev else c) * 0.55)
    see = np.exp(-(np.cumsum(D, axis=1) - D * 0.5)); a = 1 - np.exp(-D.sum(1)); w = D * see; n = np.maximum(w.sum(1), 1e-6)
    R, L, U = [(w * q).sum(1) / n for q in (lit(2, True), lit(2, False), lit(0, True))]
    return [q[::-1] for q in (R, U, L, a)]

def sheet(name, frames, cols, size, loop=0):
    """frames: lists of channels in 0..1; loop: how many of the first frames are laid over the last to close the ring."""
    fr = [np.dstack([cv2.resize(np.asarray(c, np.float32), size, interpolation=cv2.INTER_CUBIC if size[0] > c.shape[1] else cv2.INTER_AREA) for c in f]) for f in frames]
    if loop:
        n = len(fr) - loop
        fr = [fr[i] if i >= loop else fr[i] * (i / loop) + fr[n + i] * (1 - i / loop) for i in range(n)]
    rows = -(-len(fr) // cols); W, H = size
    im = np.zeros((rows * H, cols * W, fr[0].shape[2]), np.float32)
    for i, f in enumerate(fr): im[i // cols * H:(i // cols + 1) * H, i % cols * W:(i % cols + 1) * W] = f
    im = (np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8)
    os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, name + '.png')
    cv2.imwrite(p, im[..., ::-1] if im.shape[2] == 3 else im[..., [2, 1, 0, 3]]); print(name, len(fr), 'frames', im.shape, os.path.getsize(p) // 1024, 'KB', flush=True)

def pack(I, H, D, gain, dg=0.05): return [np.sqrt(np.clip(I * gain, 0, 1)), H, np.clip(1 - np.exp(-D * dg), 0, 1)]

def hold():      # a fire that stands in a palm
    s = Gas(88, 88, 176, 3); fr = []; sub = 2
    for f in range(34 + 48 + 14):
        for q in range(sub):
            n = s.noise(15.0, s.t * 1.1); r = np.sqrt(s.X ** 2 + s.Yy ** 2 + ((s.Z - 15) * 1.8) ** 2)
            src = np.clip((13.0 + 4.5 * n - r) / 3.0, 0, 1).astype(np.float32); s.Y = np.maximum(s.Y, src)
            s.step(1.0 / sub, heat_up=0.60, burn=0.040, smoke=0.05, curl=0.10, fade=0.05, div=src * 0.05)
        if f >= 34: I, H, D = look_fire(s, 0.10); fr.append(pack(I, H, D, 0.75)); 
        if f % 20 == 0: print(f, float(s.w.max()), float(I.max()) if f >= 34 else '', flush=True)
    sheet('fire_hold', fr, 8, (128, 256), 14)

def comet():      # fire thrown: a burning body with the air tearing it back (up is behind it)
    s = Gas(80, 80, 200, 5); s.V = 7.0; s.w += s.V; fr = []; sub = 3
    for f in range(30 + 24 + 10):
        for q in range(sub):
            n = s.noise(10.0, s.t * 2.2); r = np.sqrt(s.X ** 2 + s.Yy ** 2 + ((s.Z - 24) * 1.1) ** 2)
            src = np.clip((14.0 + 6.0 * n - r) / 3.0, 0, 1).astype(np.float32); s.Y = np.maximum(s.Y, src)
            k = 0.5 * src; s.w = s.w * (1 - k) + k * 1.0      # the body itself holds the wind up
            s.u += src * s.noise(7.0, s.t * 3.0 + 9) * 1.6; s.v += src * s.noise(7.0, s.t * 3.0 + 40) * 1.6
            s.step(1.0 / sub, heat_up=0.35, burn=0.046, smoke=0.14, curl=0.22, fade=0.02, div=src * 0.05)
        if f >= 30: I, H, D = look_folds(s, 0.15); fr.append(pack(I, H, D, 1.2))
    sheet('fire_comet', fr, 8, (128, 320), 10)

def stir(s, where, much):      # it does not go out as a ball: jets and rolls from the start
    for i, q in enumerate(('u', 'v', 'w')): setattr(s, q, (getattr(s, q) + where * much * (s.noise(11.0, 20.0 + 13 * i) + 0.6 * s.noise(6.0, 90.0 + 17 * i))).astype(np.float32))

def burst(name='fire_burst', thick=0.16, gain=1.25, roll=5.0, way=2.2, curl=0.26):      # fire breaking on something, thrown from the left: it swells, rolls over itself, tears and goes to smoke
    s = Gas(136, 136, 152, 8); fr = []; sub = 2
    n = s.noise(13.0, 0.0) * 0.8 + s.noise(7.0, 5.0) * 0.6; r = np.sqrt((s.X * 0.8) ** 2 + s.Yy ** 2 + (s.Z - 44) ** 2)
    s.Y = np.clip((11 + 11 * n - r) / 3.5, 0, 1).astype(np.float32); stir(s, r < 28, roll); s.u += (r < 26) * way * (1 + n); s.w += (r < 26) * 1.2 * n
    for f in range(36):
        for q in range(sub):
            push = 2.1 * math.exp(-f / 1.6)
            s.step(1.0 / sub, heat_up=0.42, burn=0.029 + 0.0004 * f, smoke=0.28, curl=curl, fade=0.015, drag=0.03, div=(np.clip(s.Y * 2, 0, 1) * push * np.clip(1 + 1.5 * n, 0.05, 3.4)).astype(np.float32))
        I, H, D = look_folds(s, thick); fr.append(pack(I, H, D, gain, 0.035))
    sheet(name, fr, 8, (240, 268))

def puff():      # smoke, steam, cold breath: thrown out all round, then hanging and thinning
    s = Gas(136, 112, 136, 12); fr = []; sub = 2
    n = s.noise(12.0, 0.0) * 0.6 + s.noise(6.0, 5.0) * 0.4; r = np.sqrt(s.X ** 2 + s.Yy ** 2 + (s.Z - 52) ** 2)
    s.S = np.clip((12 + 8 * n - r) / 4.0, 0, 1).astype(np.float32); stir(s, r < 26, 5.0)
    for f in range(32):
        for q in range(sub):
            push = 2.2 * math.exp(-f / 1.5)
            s.w += (0.10 / sub) * np.clip(s.S, 0, 1)
            s.step(1.0 / sub, smoke=0, curl=0.14, fade=0.022, drag=0.035, div=(np.clip(s.S * 2, 0, 1) * push * np.clip(1 + 1.1 * n, 0.1, 3)).astype(np.float32))
        fr.append(look_smoke(s, 0.10 * max(0.35, 1.0 / (1 + f * 0.10))))
    sheet('smoke_puff', fr, 8, (208, 208))

def fall():      # a heavy vapour that pours down and creeps: cold off ice, fumes off venom
    s = Gas(104, 72, 176, 15); fr = []; sub = 2
    for f in range(44 + 40 + 12):
        for q in range(sub):
            n = s.noise(12.0, s.t * 0.7); r = np.sqrt(s.X ** 2 * 0.55 + s.Yy ** 2 + ((s.Z - 146) * 1.5) ** 2)
            src = np.clip((11.0 + 7 * n - r) / 4.0, 0, 1).astype(np.float32); s.S = np.maximum(s.S, src * 0.8)
            s.step(1.0 / sub, smoke=0, curl=0.10, fade=0.030, sink=0.11, drag=0.03)
        if f >= 44: fr.append(look_smoke(s, 0.07))
    sheet('vapour_fall', fr, 8, (128, 216), 12)

def bed():      # a fire on a bed of logs or coals (2026-12-31): it burns now here, now there; tongues die and spring up elsewhere, so nothing in it keeps its place
    s = Gas(152, 72, 176, 21); fr = []; sub = 2; r = np.random.default_rng(5); n_ = 10
    px = np.linspace(-44, 44, n_) + r.uniform(-5, 5, n_); py = r.uniform(-13, 13, n_); ra = r.uniform(6.5, 10.5, n_) * (1.18 - 0.42 * (px / 52) ** 2); w = r.uniform(0.050, 0.105, n_); ph = r.uniform(0, 6.28, n_)
    for f in range(30 + 96 + 16):
        for q in range(sub):
            n = s.noise(11.0, s.t * 1.0); src = np.zeros(s.n, np.float32)
            for i in range(n_):
                a = np.clip(0.74 + 0.66 * math.sin(w[i] * s.t + ph[i]) + 0.25 * math.sin(2.7 * w[i] * s.t + ph[i] * 3), 0, 1.15)
                if a < 0.12: continue
                x = px[i] + 7 * math.sin(0.043 * s.t + ph[i] * 2); d = np.sqrt((s.X - x) ** 2 + (s.Yy - py[i]) ** 2 + ((s.Z - 9) * 2.0) ** 2); src = np.maximum(src, np.clip((ra[i] * a + 3.6 * n - d) / 2.4, 0, 1))
            src = src.astype(np.float32); s.Y = np.maximum(s.Y, src * 0.95)
            s.step(1.0 / sub, heat_up=0.60, burn=0.036, smoke=0.05, curl=0.17, fade=0.05, div=src * 0.040)
        if f >= 30: I, H, D = look_fire(s, 0.12); fr.append(pack(I, H, D, 0.75))
        if f % 20 == 0: print(f, float(s.w.max()), flush=True)
    sheet('fire_bed', [[c[14:170, 8:144] for c in q] for q in fr], 12, (204, 234), 16)

JOBS = {'bed': bed, 'hold': hold, 'comet': comet, 'burst': burst, 'puff': puff, 'fall': fall}
if __name__ == '__main__':
    for n in sys.argv[1:] or JOBS: t = time.time(); JOBS[n](); print(n, round(time.time() - t), 's')
