"""kit2/ink.py: draws what main.h saw in the house style (from the fight rooms' room3/ink.py).
    python3 ink.py <prefix> <out.png> <scale: 1 = 600x540> [x0 y0]
In: <prefix>.g what the camera sees, .r what mirrors show, .t what is seen through ice, glass or water, .s the thick air, .look.json.
Every width is in 600x540 units, so the picture is the same at any scale.
The pen draws at twice the picture's scale and is brought down at the end (INK_SS), so its edges are smooth; the facts are brought up by up.c."""
import ctypes, json, os, subprocess, sys, tempfile
import numpy as np, cv2
cv2.setNumThreads(int(os.environ.get("OMP_NUM_THREADS", "2")))
LOOK = dict(
    ink="#0b0908", shadow="#141a24", air="#22282c", airz=[9, 30], airk=.5, sun="#dfeeea", sunk=1.5, lampk=1.25, fill="#6b7c88", fillk=.2, amb="#3a4048", ambk=.42,
    steps=5, soft=.22, smooth=.25, gamma=.62, hatch=[3.4, .36], hatchat=[.34, .13], line=[.75, 1.75], edge=.5, near=2.6,
    vig=.35, sat=1.0, sheen=.6, airq=.5, expose=1.0, bg="#0a0a0c")


def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def read(f):
    if not os.path.exists(f): return None
    h = np.fromfile(f, "<i4", 3)
    return np.memmap(f, "<f4", "r", 12, (h[1], h[0], h[2]))


def _lib():
    here = os.path.dirname(os.path.abspath(__file__)); so = os.path.join(tempfile.gettempdir(), f"kit2_up_{int(os.path.getmtime(os.path.join(here, 'up.c')))}.so")
    if not os.path.exists(so): subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-shared", "-fPIC", "-o", so + str(os.getpid()), os.path.join(here, "up.c"), "-lm"], check=True); os.replace(so + str(os.getpid()), so)
    return ctypes.CDLL(so)


class Up:
    """facts marched at rs rays per unit, read as if they had been marched at the pen's own scale S: G[y0:y1, x0:x1]"""
    def __init__(s, raw, rs, S, X0, Y0, cf):
        s.raw, s.rs, s.o, s.cf = raw, rs, (X0, Y0), cf; s.shape = (int(round(raw.shape[0] * S / rs)), int(round(raw.shape[1] * S / rs)), raw.shape[2]); s.lib = _lib()

    def __getitem__(s, k):
        y, x = k[0], k[1]; y0, y1, _ = y.indices(s.shape[0]); x0, x1, _ = x.indices(s.shape[1]); H, W, n = s.shape; h, w = s.raw.shape[:2]
        a, b = max(0, int(y0 * h / H) - 3), min(h, int(y1 * h / H) + 4); R = np.ascontiguousarray(s.raw[a:b]); out = np.empty((y1 - y0, x1 - x0, n), np.float32); f = ctypes.c_float
        s.lib.up(R.ctypes.data_as(ctypes.c_void_p), w, b - a, n, W, H, x0, y0, x1 - x0, y1 - y0, f(s.rs), f(s.o[0]), f(s.o[1]), out.ctypes.data_as(ctypes.c_void_p), h, a, f(s.cf))
        return out


_N = {}
def noise(shape, x0, y0, cell, seed):
    """smooth noise -1..1, the same at the same place of the picture whatever tile is being drawn; cell in pixels"""
    k = (seed, 401)
    if k not in _N: _N[k] = np.random.default_rng(seed).random((401, 401), np.float32) * 2 - 1
    h, w = shape
    xs = ((np.arange(w, dtype=np.float32) + x0) / cell) % 400; ys = ((np.arange(h, dtype=np.float32) + y0) / cell) % 400
    mx, my = np.meshgrid(xs, ys)
    return cv2.remap(_N[k], mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)


def sh(a, dx, dy):
    return cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0]), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)


def near(mask):
    """distance in pixels to the nearest marked pixel"""
    if not mask.any(): return np.full(mask.shape, 1e4, np.float32)
    return cv2.distanceTransform((~mask).astype(np.uint8), cv2.DIST_L2, 5)


def tone(G, L, S, x0, y0, mirror=False):
    """colour of every point, before lines"""
    sh_ = G.shape[:2]; Z = G[..., 0]; ao = G[..., 13]; al = G[..., 5:8]
    wob = noise(sh_, x0, y0, 6 * S, 3) * .55 + noise(sh_, x0, y0, 2.4 * S, 4) * .16
    lum = L["sunk"] * G[..., 8] + L["lampk"] * G[..., 9]
    lit = np.clip(lum + L["fillk"] * G[..., 19] * (.35 + .65 * ao), 0, 4) * (.45 + .55 * ao)
    t = np.clip(lit, 0, 1.25) ** L["gamma"]
    N = L["steps"]
    # the edge of a tone may stray about 3 units, no more: on evenly lit ground a fixed raggedness breaks up into camouflage
    tb = cv2.GaussianBlur(t, (0, 0), max(.8, 1.2 * S)); gr = cv2.GaussianBlur(np.hypot(cv2.Sobel(tb, cv2.CV_32F, 1, 0, scale=.125), cv2.Sobel(tb, cv2.CV_32F, 0, 1, scale=.125)), (0, 0), max(.8, 1.2 * S))
    wob = wob * np.clip(3 * S * N * gr / .16, 0, 1)
    q = t * N + wob * .3; f = q - np.floor(q)
    cel = (np.floor(q) + ss(.5 - L["soft"], .5 + L["soft"], f)) / N
    t2 = np.clip(cel * (1 - L["smooth"]) + t * L["smooth"], 0, 1.3)
    # the light's own colour: sun and lamps by their share, the weak fill for the rest
    w = np.stack([L["sunk"] * G[..., 8], L["lampk"] * G[..., 9], np.full(sh_, .05, np.float32)], -1); w /= w.sum(-1, keepdims=True)
    col = w[..., :1] * rgb(L["sun"]) + w[..., 1:2] * G[..., 10:13] + w[..., 2:] * rgb(L["fill"])
    out = al * (rgb(L["amb"]) * L["ambk"] * (.35 + .65 * ao[..., None]) + col * t2[..., None] * 1.55)
    out = out + (rgb(L["shadow"]) * .30) * (1 - np.clip(t2, 0, 1))[..., None] ** 2 * (al.mean(-1, keepdims=True) > .02)
    sp = G[..., 14] * G[..., 17]; sp = ss(.10, .22, sp + wob * .05) * .55 + ss(.35, .5, sp + wob * .06) * .6
    out = out + sp[..., None] * L["sheen"] * col
    # own light: a little of it only lifts the shading, a lot of it stands for it; the least trace (under .01) marks a sky, which is not lit at all
    em = G[..., 18:19]; k = np.where(G[..., 21:22] < -.5, 1, ss(.25, .55, em)); out = np.where(em > 0, (out + al * em * 1.4) * (1 - k) + al * (1 + em) * k, out)
    return out, t2


def along(v, vx, vy, step, n):
    """v drawn out along the way (vx, vy) to 2^n steps each side: grains become strokes that follow it"""
    h, w = v.shape; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    for i in range(n):
        d = step * 2 ** i; v = .5 * (cv2.remap(v, X + vx * d, Y + vy * d, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) + cv2.remap(v, X - vx * d, Y - vy * d, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT))
    return v


def hatch(G, t, L, S, x0, y0):
    """pen strokes in the half-dark: short, tapering, closer together the darker it is. On what is round they go round it, on what is flat they keep one slant"""
    if t.min() > L["hatchat"][0] + .12: return np.zeros(t.shape, np.float32)
    q = max(1, int(round(S / 2))); n = cv2.GaussianBlur(np.ascontiguousarray(G[..., 1:4]), (0, 0), 2.2 * S); nx, ny = n[..., 0], n[..., 1]
    e = max(1, int(1.5 * S)); bend = sum(np.abs(sh(n[..., i], dx, dy) - sh(n[..., i], -dx, -dy)) for i in range(3) for dx, dy in ((e, 0), (0, e)))
    w = ss(.02, .09, cv2.GaussianBlur(bend, (0, 0), 2 * S)); top = ny > .72
    base = np.where(top, .16, np.where(nx > .35, 2.52, np.where(nx < -.35, .62, 2.36))).astype(np.float32) + noise(t.shape, x0, y0, 60 * S, 12) * .14   # the slant on flat things
    th = np.arctan2(-ny, nx) + .22; m = np.hypot(nx, ny); w = w * ss(.06, .3, m)
    c2 = np.cos(2 * base) * (1 - w) + np.cos(2 * th) * w; s2 = np.sin(2 * base) * (1 - w) + np.sin(2 * th) * w
    c2, s2 = cv2.GaussianBlur(c2, (0, 0), 1.5 * S), cv2.GaussianBlur(s2, (0, 0), 1.5 * S); a = .5 * np.arctan2(s2, c2)
    k1, k2 = L["hatchat"]; g = L["hatch"][0] / 3.4; H = 0; tt = t + noise(t.shape, x0, y0, 14 * S, 13) * .05
    for ang, seed, k, amp in ((0, 14, k1, .9), (1.05, 15, k2, 1)):
        if (tt < k + .1).any():
            v = along(noise(t.shape, x0, y0, .95 * S * g, seed), np.cos(a + ang), np.sin(a + ang), .5 * S, 4); v = v / .115   # .115: its spread after five doublings
            lim = 1.75 - 2.0 * ss(k + .10, k - .22, tt); H = np.maximum(H, amp * ss(lim, lim + .55, v) * ss(k + .10, k - .02, tt))
    return H * L["hatch"][1] * np.maximum(G[..., 21], 0)


def lines(G, L, S, x0, y0, SS=1):
    """ink (0..1) and pale worn edges (0..1)"""
    Z = np.where(G[..., 4] > 0, G[..., 0], 60).astype(np.float32); iz = 1 / Z; n = cv2.GaussianBlur(np.ascontiguousarray(G[..., 1:4]), (0, 0), max(.35, .26 * S)); id_ = G[..., 4]
    OS = S / SS; h = SS * max(1, int(round(.3 * OS))); J = np.zeros(Z.shape, np.float32); cvx = np.zeros(Z.shape, np.float32); cnc = np.zeros(Z.shape, np.float32)
    for dx, dy in ((h, 0), (0, h)):
        a, b = sh(iz, dx, dy), sh(iz, -dx, -dy); J = np.maximum(J, np.abs(a + b - 2 * iz) * Z)
        na, nb = sh(n, dx, dy), sh(n, -dx, -dy); d = (nb - na); ang = 1 - (na * nb).sum(-1)      # nb is the surface on the right (or below)
        s = d[..., 0] if dx else -d[..., 1]                                                      # normals opening outward: an outer edge
        cvx = np.maximum(cvx, np.where(s > 0, ang, 0)); cnc = np.maximum(cnc, np.where(s <= 0, ang, 0))
    idj = np.zeros(Z.shape, bool)
    for dx, dy in ((1, 0), (0, 1)): idj |= sh(id_, dx, dy) != id_
    zf = np.clip((L["near"] / cv2.erode(Z, np.ones((3, 3)))) ** .6, .5, 1.5)
    # a thing's outline is drawn by where it ends, and heavier the bigger the drop behind it
    e1 = (J > .012) | idj; e2 = J > .055; e3 = J > .22
    # a thing thinner than its own two outlines gets thinner, paler ones: chains, twigs, threads stay what they are instead of turning into black crumbs
    di = cv2.distanceTransform((~(idj | (J > .055))).astype(np.uint8), cv2.DIST_L2, 5); thin = np.ones(Z.shape, np.float32)
    for r_, k_ in ((2.2, .72), (1.3, .45)):
        r = r_ * S * .5; e = int(np.ceil(r)) + 1; core = (di >= r).astype(np.uint8); K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * e + 1, 2 * e + 1)); bits = cv2.dilate(core, K) == 0
        bits = cv2.dilate(bits.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=max(1, int(round(.5 * S)))) > 0; thin = np.where(bits, k_, thin)
    thin = cv2.GaussianBlur(thin, (0, 0), .5 * S); pen = cv2.erode(np.ascontiguousarray(np.maximum(G[..., 22], 0)), np.ones((3, 3), np.uint8), iterations=max(1, int(round(1.5 * S)))) if (G[..., 22] < .99).any() else 1
    pen = np.where(G[..., 4] > 0, pen, 1) if np.ndim(pen) else 1
    wv = 1 + .38 * noise(Z.shape, x0, y0, 7 * S, 21) + .3 * noise(Z.shape, x0, y0, 26 * S, 22)
    lo, hi = L["line"]; ink = np.zeros(Z.shape, np.float32)
    for m, wd, op in ((e1, lo, .8), (e2, (lo + hi) / 2, .95), (e3, hi, 1)):
        d = near(m); wpx = np.maximum(wd * S * zf * wv * .5 * thin, .55 * SS * thin); ink = np.maximum(ink, op * (.45 + .55 * thin) * np.clip(wpx + .5 - d, 0, 1))
    c = (cnc > .10) & (J <= .055); d = near(cv2.erode(c.astype(np.uint8), np.ones((2, 2))) > 0) if OS > 2 else near(c)
    ink = np.maximum(ink, .62 * np.clip(np.maximum(lo * .55 * S * zf * wv * .5, .4 * SS) + .5 - d, 0, 1) * ss(-.9, -.1, noise(Z.shape, x0, y0, 20 * S, 23)))
    ink = ink * pen * np.where((G[..., 15] > 0) & (e2 == 0), .45, 1); ink = np.maximum(ink, G[..., 16] * .85) * np.where(cv2.dilate(G[..., 18], np.ones((3, 3))) > .3, .25, 1)
    pale = ss(.10, .5, cvx) * (J < .2); pale = cv2.GaussianBlur(pale, (0, 0), max(.3, .22 * S)) * ss(-.7, .3, noise(Z.shape, x0, y0, 12 * S, 24))
    if np.ndim(pen): pale = pale * ss(.0, .12, pen)   # where a thing is told to have no outline it has no worn edge either: that came out in dashes
    return ink, np.clip(pale * 1.3, 0, 1)


def smooth_air(A, AZ):
    """the grain taken out of the air, but not across a step in depth: air in front of a pole is not the air behind it"""
    s = np.zeros_like(A); w = np.zeros(AZ.shape, np.float32)
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            k = np.exp(-(dx * dx + dy * dy) / 3.4) * np.exp(-np.abs(sh(AZ, dx, dy) - AZ) / .06); w += k; s += sh(A, dx, dy) * k[..., None]
    return s / w[..., None]


def lift_air(A, AZ, mx, my, zq):
    """the air brought up to the picture's size: each point takes from those of the four beside it that look as deep as it does"""
    H, W = AZ.shape; x0, y0 = np.floor(mx).astype(np.int32), np.floor(my).astype(np.int32); fx, fy = mx - x0, my - y0; s = 0; w = 0
    for j in (-1, 0, 1, 2):
        for i in (-1, 0, 1, 2):
            y, x = np.clip(y0 + j, 0, H - 1), np.clip(x0 + i, 0, W - 1); k = np.maximum(1 - np.abs(fx - i) / 2, 0) * np.maximum(1 - np.abs(fy - j) / 2, 0) * (np.exp(-np.abs(AZ[y, x] - zq) / .06) + 1e-4); w = w + k; s = s + A[y, x] * k[..., None]
    return (s / w[..., None]).astype(np.float32)


def draw(G, L, S, x0, y0, SS=1):
    G = np.asarray(G, np.float32); col, t = tone(G, L, S, x0, y0); H = hatch(G, t, L, S, x0, y0) * ss(.4, .1, G[..., 18]); ink, pale = lines(G, L, S, x0, y0, SS); I = rgb(L["ink"])
    grit = noise(t.shape, x0, y0, max(SS, .34 * S), 31) * .5 + noise(t.shape, x0, y0, max(SS, .9 * S), 32) * .5
    col = col * (1 + .10 * grit[..., None])
    col = col + pale[..., None] * L["edge"] * (.05 + col * .9) * (.35 + t[..., None])
    col = col * (1 - H[..., None]) + I * H[..., None]
    z0, z1 = L["airz"]; k = np.clip((G[..., 0] - z0) / (z1 - z0), 0, 1) ** .8 * L["airk"]
    ink = ink * (1 - k * .75)
    col = col * (1 - ink[..., None]) + I * ink[..., None]
    col = col * (1 - k[..., None]) + rgb(L["air"]) * k[..., None]
    return col



FIRE = [np.float32([[0, .50, .10, .05], [.16, .74, .20, .05], [.42, .94, .42, .09], [.80, 1.0, .62, .18], [1.35, 1.0, .80, .38], [2.4, 1.0, .91, .62]]),       # heat, colour: wood
        np.float32([[0, .10, .12, .45], [.16, .14, .22, .66], [.45, .24, .42, .88], [.90, .46, .66, .98], [1.6, .74, .88, 1.0], [2.6, .90, .97, 1.0]])]      # sulphur


def burn(c, FI, x0, y0, x1, y1, SS, S, px, py):
    """fire: how much heat a ray went through (main.h) as colour, in soft steps like everything else, see-through at its edge and foot, with a thin dark red line where it ends"""
    H, W = FI.shape[:2]; mx, my = np.meshgrid((np.arange(x0, x1, dtype=np.float32) + .5) / SS - .5, (np.arange(y0, y1, dtype=np.float32) + .5) / SS - .5); a, b = max(0, int(y0 / SS) - 3), min(H, int(y1 / SS) + 4)
    for i in (0, 1):
        f = np.ascontiguousarray(FI[a:b, :, i])
        if f.max() < .02: continue
        h = np.maximum(cv2.remap(f, mx, my - a, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), 0); w = noise(h.shape, px, py, 7 * S, 51) * .10 + noise(h.shape, px, py, 2.6 * S, 52) * .05; h2 = h * (1 + w)
        q = np.log1p(h2 * 3) * 3.2; q = np.floor(q) + ss(.22, .78, q - np.floor(q)); hb = .35 * h2 + .65 * (np.expm1(q / 3.2) / 3); R = FIRE[i]; col = np.stack([np.interp(hb, R[:, 0], R[:, 1 + j]) for j in range(3)], -1).astype(np.float32)
        al = (ss(.035, .55, h2) * .93)[..., None]; g = cv2.GaussianBlur(h, (0, 0), max(.6, .5 * S)); gr = np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0, scale=.125), cv2.Sobel(g, cv2.CV_32F, 0, 1, scale=.125)) + 1e-5
        ln = np.exp(-np.square((g - .11) / gr / max(.8, .42 * S))) * ss(.012, .06, gr * S) * .7 * ss(.08, .30, cv2.GaussianBlur(h, (0, 0), 3 * S)); c = c * (1 - al) + (col + c * .10) * al; c = c + (np.float32([.30, .10, .02]) if i == 0 else np.float32([.03, .08, .28])) * cv2.GaussianBlur(np.minimum(h, 1.2), (0, 0), 7 * S)[..., None] * (1 - al) * .55
        c = c * (1 - .42 * ln[..., None]) + np.float32([.34, .07, .03] if i == 0 else [.05, .05, .30]) * (.42 * ln[..., None])
    return c


def main():
    pre, out, S = sys.argv[1], sys.argv[2], float(sys.argv[3]); X0, Y0 = (float(sys.argv[4]), float(sys.argv[5])) if len(sys.argv) > 5 else (0, 0)
    L = dict(LOOK, **json.load(open(pre + ".look.json"))); G, R, T, A, FI = [read(pre + k) for k in (".g", ".r", ".t", ".s", ".f")]
    G = np.array(G)   # a single ray that slipped into a crack no wider than itself makes a row of black dots: it takes the facts of the surface round it
    Zf = np.where(G[..., 4] > 0, G[..., 0], 1e3).astype(np.float32); nb = [np.roll(Zf, d, (0, 1)) for d in ((-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1))]
    deep = sum((n < Zf * .985 - .002).astype(np.int8) for n in nb) >= 6; deep[0] = deep[-1] = False; deep[:, 0] = deep[:, -1] = False
    for (dy, dx) in ((0, -1), (-1, 0), (0, 1), (1, 0)):
        y, x = np.nonzero(deep); ok = (~deep[y + dy, x + dx]) & (Zf[y + dy, x + dx] < Zf[y, x] * .985 - .002); y, x = y[ok], x[ok]; G[y, x] = G[y + dy, x + dx]; deep[y, x] = False
    SS = int(os.environ.get("INK_SS", "2")); OS = S; S = S * SS; cf = L["camf"]; w0, h0 = G.shape[1], G.shape[0]; aqs = A.shape[1] * OS / w0 if A is not None else 1
    gl = G[..., 22] < 0; BL = None   # lightning and the like (pen -1) throws a glow of its own round it, drawn at half size
    if gl.any():
        k = max(1, int(round(OS))); b = cv2.resize(np.where(gl[..., None], G[..., 5:8], 0).astype(np.float32), (w0 // k + 1, h0 // k + 1), interpolation=cv2.INTER_AREA); BL = sum(cv2.GaussianBlur(b, (0, 0), r) * w for r, w in ((2, .9), (7, .9), (24, 1.1))) * np.float32([.72, .84, 1.15])
    G, R, T = [None if b is None else Up(b, OS, S, X0, Y0, cf) for b in (G, R, T)]
    H, W = G.shape[:2]; img = np.zeros((H, W, 3), np.uint8); TS, M = 1200, int(24 * S); ox, oy = int(X0 * S), int(Y0 * S)
    if A is not None: A = np.array(A); AZ = np.log(np.maximum(A[..., 4], 1e-3)); zmax = float(A[..., 4].max()); A = smooth_air(A[..., :4], AZ)
    for ty in range(0, H, TS):
        for tx in range(0, W, TS):
            y0, y1, x0, x1 = max(0, ty - M), min(H, ty + TS + M), max(0, tx - M), min(W, tx + TS + M); sl = (slice(y0, y1), slice(x0, x1)); g = np.array(G[sl]); px, py = x0 + ox, y0 + oy
            c = draw(g, L, S, px, py, SS); c = np.where(g[..., 4:5] > 0, c, rgb(L["bg"]))
            for buf, ch, lk in ((T, 20, .8), (R, 15, .55)):   # what is seen through it, then what it mirrors
                if buf is None or not (g[..., ch] > 0).any(): continue
                b = np.array(buf[sl]); has = b[..., 4:5] > 0; r = draw(b, dict(L, line=[L["line"][0] * lk, L["line"][1] * lk], hatch=[L["hatch"][0], L["hatch"][1] * lk]), S, px, py, SS); r = np.where(has, r, rgb(L["bg"] if ch == 20 else L["air"]))
                inkk = lines(g, L, S, px, py, SS)[0][..., None]; k = g[..., ch:ch + 1] * (1 - inkk)
                if ch == 20 and (b[..., 18] > .3).any():   # a flame behind glass is still the brightest thing there, and the glass round it takes its light
                    lt = ss(.25, .55, b[..., 18]) * has[..., 0]; r = r * (1 + .95 * lt[..., None]); r = r + cv2.GaussianBlur(lt[..., None] * b[..., 5:8], (0, 0), 5 * S).reshape(r.shape) * .8
                if ch == 20: c = c * (1 - k) + r * (.35 + .65 * g[..., 5:8] / np.maximum(g[..., 5:8].max(-1, keepdims=True), .05)) * k + c * k * .25
                else: c = c * (1 - k * .6) + np.clip((r - .03) * 1.2, 0, 1) * k
                sp = g[..., 14] * g[..., 17]; c = c + (ss(.12, .3, sp) * .5 * L["sheen"])[..., None] * k
            Yu = (np.arange(y0, y1, dtype=np.float32)[:, None] + oy) / S; Xu = (np.arange(x0, x1, dtype=np.float32)[None] + ox) / S
            if A is not None:
                aq = aqs; mx, my = np.meshgrid((np.arange(x0, x1, dtype=np.float32) + .5) / S * aq - .5, (np.arange(y0, y1, dtype=np.float32) + .5) / S * aq - .5); zq = np.where(g[..., 4] > 0, g[..., 0], 1e3)
                if T is not None: b = np.array(T[sl]); zq = np.where(g[..., 20] > 0, np.where(b[..., 4] > 0, b[..., 0], 1e3), zq)
                a = lift_air(A, AZ, mx, my, np.log(np.clip(zq, 1e-3, zmax)))
                al = np.clip(a[..., 3], 0, 1); ga = np.hypot(cv2.Sobel(al, cv2.CV_32F, 1, 0, scale=.125), cv2.Sobel(al, cv2.CV_32F, 0, 1, scale=.125))
                # where the air changes because something nearer stands before it, its tones must not go ragged: that left soot-like dots all along poles and chains
                lz = np.log(np.clip(zq, 1e-3, zmax)).astype(np.float32); fl = (cv2.dilate(lz, np.ones((3, 3))) - cv2.erode(lz, np.ones((3, 3))) < .05).astype(np.float32); fl = cv2.erode(fl, np.ones((3, 3)), iterations=max(1, int(round(S)))); ga = cv2.GaussianBlur(ga * fl, (0, 0), 2 * S) / np.maximum(cv2.GaussianBlur(fl, (0, 0), 2 * S), .15); q = al * 6 + (noise(al.shape, px, py, 6 * S, 41) * .35 + noise(al.shape, px, py, 2.2 * S, 42) * .15) * np.clip(4 * S * 6 * ga / .35, 0, 1); st = (np.floor(q) + ss(.25, .75, q - np.floor(q))) / 6; k = np.where(al > .004, ((1 - L["airq"]) * al + L["airq"] * np.clip(st, 0, 1)) / np.maximum(al, .004), 0)[..., None]
                c = c * (1 - np.clip(al[..., None] * k, 0, 1)) + np.clip(a[..., :3], 0, 1.5) * k
            if FI is not None: c = burn(c, FI, x0, y0, x1, y1, SS, S, px, py)
            if BL is not None: kx = BL.shape[1] / G.shape[1]; mx, my = np.meshgrid((np.arange(x0, x1, dtype=np.float32) + .5) * kx - .5, (np.arange(y0, y1, dtype=np.float32) + .5) * BL.shape[0] / G.shape[0] - .5); bl = cv2.remap(BL, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); c = c + bl * (1 - np.clip(c, 0, 1) * .6)
            rr = np.hypot(Xu / 300 - 1, Yu / 270 - 1); c = c * L["expose"] * (1 - L["vig"] * ss(.55, 1.45, rr))[..., None]
            m = c.mean(-1, keepdims=True); c = np.clip(m + (c - m) * L["sat"], 0, 1)
            sy, sx = slice(ty - y0, min(H, ty + TS) - y0), slice(tx - x0, min(W, tx + TS) - x0); img[ty:min(H, ty + TS), tx:min(W, tx + TS)] = (c[sy, sx][..., ::-1] * 255 + .5).astype(np.uint8)
    if SS > 1: img = cv2.resize(img, (w0, h0), interpolation=cv2.INTER_AREA)
    cv2.imwrite(out, img, [cv2.IMWRITE_PNG_COMPRESSION, 3]); print("inked", out, w0, h0)


main()
