"""kit2/ink.py: draws what main.h saw in the house style (from the fight rooms' room3/ink.py).
    python3 ink.py <prefix> <out.png> <scale: 1 = 600x540> [x0 y0]
In: <prefix>.g what the camera sees, .r what mirrors show, .t what is seen through ice, glass or water, .s the thick air, .look.json.
Every width is in 600x540 units, so the picture is the same at any scale."""
import json, os, sys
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
    out = np.where(G[..., 18:19] > 0, al * (1 + G[..., 18:19]), out)
    return out, t2


def hatch(G, t, L, S, x0, y0):
    """pen strokes in the half-dark, turned with the surface"""
    h, w = t.shape; X, Y = np.meshgrid(np.arange(w, dtype=np.float32) + x0, np.arange(h, dtype=np.float32) + y0)
    gap = L["hatch"][0] * S; jit = noise(t.shape, x0, y0, 9 * S, 11) * .55 + noise(t.shape, x0, y0, 40 * S, 12) * 1.2
    nx, ny = G[..., 1], G[..., 2]
    def st(ang, k=1.0):
        p = (X * np.cos(ang) + Y * np.sin(ang)) / (gap * k) + jit; f = np.abs(p - np.floor(p) - .5) * 2   # 1 at a stroke's middle
        return ss(1 - .62, 1 - .30, f)
    top = ny > .72; left = ~top & (nx > .35); right = ~top & (nx < -.35)
    a = np.where(top, st(1.45), np.where(left, st(.95), np.where(right, st(2.2), st(.78)))); b = np.where(top, st(1.05), np.where(left, st(2.3), np.where(right, st(.85), st(2.36))))
    fade = noise(t.shape, x0, y0, 14 * S, 13) * .10
    k1, k2 = L["hatchat"]; H = a * ss(k1 + .08, k1 - .10, t + fade) * .8; H = np.maximum(H, b * ss(k2 + .06, k2 - .08, t + fade))
    return H * L["hatch"][1]


def lines(G, L, S, x0, y0):
    """ink (0..1) and pale worn edges (0..1)"""
    Z = np.where(G[..., 4] > 0, G[..., 0], 60).astype(np.float32); iz = 1 / Z; n = cv2.GaussianBlur(np.ascontiguousarray(G[..., 1:4]), (0, 0), max(.35, .26 * S)); id_ = G[..., 4]
    h = max(1, int(round(.3 * S))); J = np.zeros(Z.shape, np.float32); cvx = np.zeros(Z.shape, np.float32); cnc = np.zeros(Z.shape, np.float32)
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
    wv = 1 + .38 * noise(Z.shape, x0, y0, 7 * S, 21) + .3 * noise(Z.shape, x0, y0, 26 * S, 22)
    lo, hi = L["line"]; ink = np.zeros(Z.shape, np.float32)
    for m, wd, op in ((e1, lo, .8), (e2, (lo + hi) / 2, .95), (e3, hi, 1)):
        d = near(m); wpx = np.maximum(wd * S * zf * wv * .5, .55); ink = np.maximum(ink, op * np.clip(wpx + .5 - d, 0, 1))
    c = (cnc > .10) & (J <= .055); d = near(cv2.erode(c.astype(np.uint8), np.ones((2, 2))) > 0) if S > 2 else near(c)
    ink = np.maximum(ink, .62 * np.clip(np.maximum(lo * .55 * S * zf * wv * .5, .4) + .5 - d, 0, 1) * ss(-.9, -.1, noise(Z.shape, x0, y0, 20 * S, 23)))
    ink = ink * np.where((G[..., 15] > 0) & (e2 == 0), .45, 1); ink = np.maximum(ink, G[..., 16] * .85) * np.where(cv2.dilate(G[..., 18], np.ones((3, 3))) > .3, .25, 1)
    pale = ss(.10, .5, cvx) * (J < .2); pale = cv2.GaussianBlur(pale, (0, 0), max(.3, .22 * S)) * ss(-.7, .3, noise(Z.shape, x0, y0, 12 * S, 24))
    return ink, np.clip(pale * 1.3, 0, 1)


def draw(G, L, S, x0, y0):
    G = np.asarray(G, np.float32); col, t = tone(G, L, S, x0, y0); H = hatch(G, t, L, S, x0, y0) * (G[..., 18] <= 0); ink, pale = lines(G, L, S, x0, y0); I = rgb(L["ink"])
    grit = noise(t.shape, x0, y0, max(1, .34 * S), 31) * .5 + noise(t.shape, x0, y0, max(1, .9 * S), 32) * .5
    col = col * (1 + .10 * grit[..., None])
    col = col + pale[..., None] * L["edge"] * (.05 + col * .9) * (.35 + t[..., None])
    col = col * (1 - H[..., None]) + I * H[..., None]
    z0, z1 = L["airz"]; k = np.clip((G[..., 0] - z0) / (z1 - z0), 0, 1) ** .8 * L["airk"]
    ink = ink * (1 - k * .75)
    col = col * (1 - ink[..., None]) + I * ink[..., None]
    col = col * (1 - k[..., None]) + rgb(L["air"]) * k[..., None]
    return col



def main():
    pre, out, S = sys.argv[1], sys.argv[2], float(sys.argv[3]); X0, Y0 = (float(sys.argv[4]), float(sys.argv[5])) if len(sys.argv) > 5 else (0, 0)
    L = dict(LOOK, **json.load(open(pre + ".look.json"))); G, R, T, A = [read(pre + k) for k in (".g", ".r", ".t", ".s")]
    H, W = G.shape[:2]; img = np.zeros((H, W, 3), np.uint8); TS, M = 1000, int(24 * S); ox, oy = int(X0 * S), int(Y0 * S)
    if A is not None: A = cv2.GaussianBlur(np.array(A), (0, 0), 1.3)
    for ty in range(0, H, TS):
        for tx in range(0, W, TS):
            y0, y1, x0, x1 = max(0, ty - M), min(H, ty + TS + M), max(0, tx - M), min(W, tx + TS + M); sl = (slice(y0, y1), slice(x0, x1)); g = np.array(G[sl]); px, py = x0 + ox, y0 + oy
            c = draw(g, L, S, px, py); c = np.where(g[..., 4:5] > 0, c, rgb(L["bg"]))
            for buf, ch, lk in ((T, 20, .8), (R, 15, .55)):   # what is seen through it, then what it mirrors
                if buf is None or not (g[..., ch] > 0).any(): continue
                b = np.array(buf[sl]); has = b[..., 4:5] > 0; r = draw(b, dict(L, line=[L["line"][0] * lk, L["line"][1] * lk], hatch=[L["hatch"][0], L["hatch"][1] * lk]), S, px, py); r = np.where(has, r, rgb(L["bg"] if ch == 20 else L["air"]))
                inkk = lines(g, L, S, px, py)[0][..., None]; k = g[..., ch:ch + 1] * (1 - inkk)
                if ch == 20: c = c * (1 - k) + r * (.35 + .65 * g[..., 5:8] / np.maximum(g[..., 5:8].max(-1, keepdims=True), .05)) * k + c * k * .25
                else: c = c * (1 - k * .6) + np.clip((r - .03) * 1.2, 0, 1) * k
                sp = g[..., 14] * g[..., 17]; c = c + (ss(.12, .3, sp) * .5 * L["sheen"])[..., None] * k
            Yu = (np.arange(y0, y1, dtype=np.float32)[:, None] + oy) / S; Xu = (np.arange(x0, x1, dtype=np.float32)[None] + ox) / S
            if A is not None:
                aq = A.shape[1] * S / G.shape[1]; mx, my = np.meshgrid((np.arange(x0, x1, dtype=np.float32) + .5) / S * aq - .5, (np.arange(y0, y1, dtype=np.float32) + .5) / S * aq - .5); a = cv2.remap(A, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
                al = np.clip(a[..., 3], 0, 1); ga = cv2.GaussianBlur(np.hypot(cv2.Sobel(al, cv2.CV_32F, 1, 0, scale=.125), cv2.Sobel(al, cv2.CV_32F, 0, 1, scale=.125)), (0, 0), 2 * S); q = al * 6 + (noise(al.shape, px, py, 6 * S, 41) * .35 + noise(al.shape, px, py, 2.2 * S, 42) * .15) * np.clip(4 * S * 6 * ga / .35, 0, 1); st = (np.floor(q) + ss(.25, .75, q - np.floor(q))) / 6; k = np.where(al > .004, ((1 - L["airq"]) * al + L["airq"] * np.clip(st, 0, 1)) / np.maximum(al, .004), 0)[..., None]
                c = c * (1 - np.clip(al[..., None] * k, 0, 1)) + np.clip(a[..., :3], 0, 1.5) * k
            rr = np.hypot(Xu / 300 - 1, Yu / 270 - 1); c = c * L["expose"] * (1 - L["vig"] * ss(.55, 1.45, rr))[..., None]
            m = c.mean(-1, keepdims=True); c = np.clip(m + (c - m) * L["sat"], 0, 1)
            sy, sx = slice(ty - y0, min(H, ty + TS) - y0), slice(tx - x0, min(W, tx + TS) - x0); img[ty:min(H, ty + TS), tx:min(W, tx + TS)] = (c[sy, sx][..., ::-1] * 255 + .5).astype(np.uint8)
    cv2.imwrite(out, img, [cv2.IMWRITE_PNG_COMPRESSION, 3]); print("inked", out, W, H)


main()
