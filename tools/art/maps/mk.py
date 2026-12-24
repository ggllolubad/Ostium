"""mk: maps as things. A sheet of some stuff is a relief (stage units of height), a colour, a shine, a light of its own and an outline;
it is lit by one lamp from the upper left with cast shadow, then inked at its edges. Stage units, 1600 x 1000; S = px a unit."""
import sys, numpy as np, cv2, json, os
from numba import njit
from PIL import Image, ImageDraw, ImageFont
sys.path[:0] = ['/home/claude/ostium/tools/art/chart']
from paper import noise, sst, hexc
from pen import Pen
import glyphs as G
R0 = '/home/claude/ostium/'
F32 = np.float32
def rng(s): return np.random.default_rng(s)
def mix(a, b, t):
    t = t[..., None] if np.ndim(t) == 2 else t
    return a + (b - a) * t
def blur(a, s): 
    if s < .3: return a
    if s > 12:      # wide blurs at a quarter the size
        h, w = a.shape[:2]; q = cv2.resize(a, (max(2, w // 4), max(2, h // 4)), interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q, (0, 0), s / 4), (w, h), interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(a, (0, 0), s)
def shift(a, dx, dy, v=0): return cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), a.shape[1::-1], flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT if v is not None else cv2.BORDER_REPLICATE, borderValue=v or 0)
class Sheet:
    def __init__(s, x0, y0, w, h, S, seed=1):
        s.x0, s.y0, s.w, s.h_, s.S, s.seed = x0, y0, w, h, S, seed
        s.W, s.H = int(round(w * S)), int(round(h * S))
        s.X, s.Y = np.meshgrid(np.arange(s.W, dtype=F32) / S + x0, np.arange(s.H, dtype=F32) / S + y0)
        s.h = np.zeros((s.H, s.W), F32); s.al = np.ones((s.H, s.W), F32); s.gl = np.zeros((s.H, s.W), F32); s.col = np.zeros((s.H, s.W, 3), F32); s.em = None; s.line = np.zeros((s.H, s.W), F32); s.th = 2.5; s.side = hexc(0x2a2018); s.flat = np.zeros((s.H, s.W), F32)
    def n(s, cell, sd=0, o=3, g=.5):
        c = tuple(v * s.S for v in cell) if isinstance(cell, tuple) else cell * s.S
        return noise(s.W, s.H, c, s.seed * 131 + sd, o, g)
    def poly(s, P, k=1., blur_=0):
        """an outline in stage units -> mask"""
        m = np.zeros((s.H, s.W), np.uint8); q = (np.asarray(P, float) - (s.x0, s.y0)) * s.S
        cv2.fillPoly(m, [np.round(q * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        return m.astype(F32) / 255 * k
    def edge(s, al=None):
        """distance to the rim from inside, stage units"""
        al = s.al if al is None else al
        m = (al > .5).astype(np.uint8); m[0] = m[-1] = 0; m[:, 0] = m[:, -1] = 0
        return cv2.distanceTransform(m, cv2.DIST_L2, 5) / s.S
    def pen(s, sd=1): 
        P = Pen(s.W, s.H, s.S, sd); P.off = (s.x0, s.y0)
        for nm in ('fill', 'wipe'):
            f = getattr(P, nm)
            setattr(P, nm, (lambda f: lambda poly, *a, **k: f(np.asarray(poly, float) - P.off, *a, **k))(f))
        return P
LD = np.array([-.62, -.50, .605]); LD /= np.linalg.norm(LD)      # toward the lamp
LAMP = (150, 130)
def light(s, shade=1., spec=1., amb=.40, cel=.35, ink=1., rim=True, fall=1500, sh=1.0):
    S = s.S; h = s.h; e = s.al
    gy, gx = np.gradient(blur(h, .45 * S / 1.2)); gx *= S; gy *= S
    inv = 1 / np.sqrt(1 + gx * gx + gy * gy); nl = np.clip((-gx * LD[0] - gy * LD[1] + LD[2]) * inv, 0, 2) / LD[2]
    # cast shadow over the relief
    sd = np.zeros_like(h); tan = LD[2] / np.hypot(LD[0], LD[1]); u = LD[:2] / np.hypot(*LD[:2])
    for d in (1., 2, 3.2, 5, 7.5, 11, 16):
        q = shift(h, -u[0] * d * S, -u[1] * d * S, None) - h - d * tan * .62; sd = np.maximum(sd, np.clip(q / (.35 + d * .10), 0, 1))
    sd = blur(sd, .5 * S) * sh
    ao = np.clip((blur(h, 3 * S) - h) * .16, 0, .5) + np.clip((blur(h, 12 * S) - h) * .07, 0, .4)
    lam = nl * (1 - .78 * sd); k = np.clip(lam, 0, 1.7)
    ks = np.where(k < .55, .34, np.where(k < .86, .70, np.where(k < 1.18, 1.0, 1.25))); ks = blur(ks.astype(F32), .5 * S)
    k = k * (1 - cel) + ks * cel
    d = np.hypot(s.X - LAMP[0], (s.Y - LAMP[1]) * 1.15); pool = 1 / (1 + (d / fall) ** 2)
    pool = .30 + .80 * pool
    L = (k * shade + (1 - shade))[..., None] * np.array([1.05, .985, .88], F32) * (1 - amb) + amb * np.array([.88, .97, 1.10], F32)
    c = s.col * L * (1 - np.clip(ao, 0, .75))[..., None] * pool[..., None]
    if spec and s.gl.max() > 0:
        # a narrow glint where the slope faces between lamp and eye
        hv = LD + np.array([0, 0, 1.]); hv /= np.linalg.norm(hv); nh = np.clip((-gx * hv[0] - gy * hv[1] + hv[2]) * inv, 0, 1); base = hv[2] ** 40
        sp = np.clip(nh ** 40 - base * .55, 0, 1) * s.gl * (1 - sd) * pool; sp = .5 * sp + .5 * sst(.28, .42, sp) * .6; c = c + sp[..., None] * np.array([1.0, .93, .80], F32) * spec
    # the pen: where the relief breaks, and what the stuff itself asks for
    hb = blur(h, .5 * S); g2 = np.hypot(*np.gradient(hb)) * S; ln = sst(1.6, 3.2, g2) * .75 * ink; ln = np.maximum(ln, s.line)
    c = c * (1 - ln[..., None]) + np.array([.075, .055, .055], F32) * ln[..., None]
    if s.em is not None: c = c + s.em
    s.out = c; s.pool = pool
    if rim:
        w = 1.25 * S; m = (e > .5).astype(np.uint8); ds = cv2.distanceTransform(m, cv2.DIST_L2, 5); lw = w * (.55 + .9 * s.n(40, 991, 2)); r = np.clip(lw - ds + .5, 0, 1) * .85; s.out = s.out * (1 - r[..., None]) + np.array([.07, .05, .05], F32) * r[..., None]
    return s.out
OF0 = 0
def lay(im, s, th=None, reach=1., soft=1., lift=None):
    """put a lit sheet on the table picture im (float, stage 0 0 at px 0 0, S px a unit): its side, its shadow. lift: how far each part stands off the wood"""
    S = s.S; th = s.th if th is None else th; x, y = int(round(s.x0 * S)), int(round(s.y0 * S)); H, W = im.shape[:2]; pad = int(40 * S)
    A = np.zeros((s.H + 2 * pad, s.W + 2 * pad), F32); A[pad:-pad, pad:-pad] = s.al
    sh = np.zeros_like(A)
    for k, a in ((1., .55), (2.2, .35), (4.5, .22)): sh = np.maximum(sh, blur(shift(A, (th + 1.5) * k * .9 * reach * S, (th + 1.5) * k * .75 * reach * S), (1. + 1.6 * k * soft) * S) * a * 1.35)
    side = np.zeros_like(A)
    for k in np.linspace(.15, 1, max(2, int(th * S))): side = np.maximum(side, shift(A, th * .55 * k * S, th * .7 * k * S))
    def cut(a):
        X0, Y0 = x - pad, y - pad; ax0, ay0 = max(0, -X0), max(0, -Y0); ax1, ay1 = min(a.shape[1], W - X0), min(a.shape[0], H - Y0)
        return a[ay0:ay1, ax0:ax1], (slice(Y0 + ay0, Y0 + ay1), slice(X0 + ax0, X0 + ax1))
    a, sl = cut(sh); im[sl] *= (1 - np.clip(a, 0, .9))[..., None]
    a, sl = cut(side); im[sl] = im[sl] * (1 - a[..., None]) + s.side * a[..., None]
    O = np.zeros(A.shape + (3,), F32); O[pad:-pad, pad:-pad] = s.out; a, sl = cut(A); o, _ = cut(O); im[sl] = im[sl] * (1 - a[..., None]) + o * a[..., None]
    return im
# ---- shapes for edges
def outline(pts, amp=2, step=6, sd=1, close=True, rough=.4):
    P = np.asarray(pts, float); Q = np.vstack([P, P[:1]]) if close else P; L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; n = max(8, int(L[-1] / step)); t = np.linspace(0, L[-1], n, endpoint=not close); q = np.c_[np.interp(t, L, Q[:, 0]), np.interp(t, L, Q[:, 1])]; r = rng(sd)
    k = sum(a * np.interp((np.arange(n) / n * f) % f, np.arange(f + 1), np.r_[(v := r.normal(0, 1, (f, 2)))[:, 0], v[0, 0]])[:, None] * np.array([[1, 0]]) + a * np.interp((np.arange(n) / n * f) % f, np.arange(f + 1), np.r_[v[:, 1], v[0, 1]])[:, None] * np.array([[0, 1]]) for f, a in ((max(3, n // 24), 1), (max(4, n // 8), .5), (max(5, n // 3), rough)))
    return q + k * amp
def spline(p, n=8, close=False):
    p = np.asarray(p, float); P = np.vstack([p[-1], p, p[:2]]) if close else np.vstack([p[0], p, p[-1]]); o = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not close: o.append(P[-2])
    return np.array(o)
@njit(cache=True, fastmath=True)
def cells(X, Y, cx, cy, seed):
    """nearest strewn point: d1, d2, id, and the place of that point"""
    H, W = X.shape; A = np.empty((H, W), np.float32); B = np.empty((H, W), np.float32); I = np.empty((H, W), np.float32); U = np.empty((H, W), np.float32); V = np.empty((H, W), np.float32)
    def hh(i, j, k):
        n = (i * 374761393 + j * 668265263 + k * 1440662683 + seed * 982451653) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffffff) * 5.9604648e-08
    for y in range(H):
        for x in range(W):
            u, v = X[y, x] / cx, Y[y, x] / cy; i, j = int(np.floor(u)), int(np.floor(v)); a = b = 99.; w = 0.; pu = pv = 0.
            for di in range(-1, 2):
                for dj in range(-1, 2):
                    p, q = i + di, j + dj; ax, ay = p + .15 + .7 * hh(p, q, 1), q + .15 + .7 * hh(p, q, 2); d = (ax - u) ** 2 + (ay - v) ** 2
                    if d < a: b = a; a = d; w = hh(p, q, 3); pu = ax * cx; pv = ay * cy
                    elif d < b: b = d
            A[y, x] = a ** .5; B[y, x] = b ** .5; I[y, x] = w; U[y, x] = pu; V[y, x] = pv
    return A, B, I, U, V
@njit(cache=True, fastmath=True)
def fans(X, Y, cx, cy, seed):
    """mouthfuls laid one over the last: every place belongs to the topmost of the round-headed strips that reach it -> id, its centre, how far to its rim (0 the rim)"""
    H, W = X.shape; I = np.zeros((H, W), np.float32); U = np.zeros((H, W), np.float32); V = np.zeros((H, W), np.float32); E = np.zeros((H, W), np.float32)
    def hh(i, j, k):
        n = (i * 374761393 + j * 668265263 + k * 1440662683 + seed * 982451653) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffffff) * 5.9604648e-08
    for y in range(H):
        for x in range(W):
            i, j = int(np.floor(X[y, x] / cx)), int(np.floor(Y[y, x] / cy)); best = -1e9; e1 = 0.
            for di in range(-2, 3):
                for dj in range(-2, 3):
                    p, q = i + di, j + dj; ax, ay = (p + hh(p, q, 1)) * cx, (q + hh(p, q, 2)) * cy; th = (hh(p, q, 4) - .5) * 1.3; dx, dy = X[y, x] - ax, Y[y, x] - ay; u = dx * np.cos(th) + dy * np.sin(th); v = -dx * np.sin(th) + dy * np.cos(th); R = 1.02 + .3 * hh(p, q, 5); d = np.sqrt((u / (cx * R)) ** 2 + (v / (cy * R * .92)) ** 2)
                    if d < 1.:
                        pr = q * .6 + hh(p, q, 6)
                        if pr > best: best = pr; e1 = 1 - d; I[y, x] = hh(p, q, 3); U[y, x] = ax; V[y, x] = ay
            E[y, x] = e1
    return I, U, V, E
def hsh(a, k=1.): v = np.sin(a * 12.9898 * k + k * 4.1414) * 43758.5453; return (v - np.floor(v)).astype(F32)
# ---- what the game lays on top
IC = {}
def icon(name, px):
    k = (name, px)
    if k not in IC: IC[k] = np.asarray(Image.open(R0 + 'assets/art/map/ink_%s.png' % name).convert('RGBA').resize((px, px), Image.LANCZOS)).astype(F32) / 255
    return IC[k]
def tint(ic, pal):
    """the three tones of a mark (its ink, its light, its red) in this world's own"""
    c, a = ic[..., :3], ic[..., 3:]; red = np.clip((c[..., 0] - np.maximum(c[..., 1], c[..., 2])) * 3.2 - .42, 0, 1)[..., None]; lum = (c @ np.array([.3, .59, .11], F32))[..., None]; t = np.clip((lum - .13) / .74, 0, 1)
    return np.dstack([(hexc(pal['ink']) * (1 - t) + hexc(pal['fill']) * t) * (1 - red) + hexc(pal['red']) * red * np.clip(.55 + .9 * lum, .5, 1.15), a])
def put(im, ic, cx, cy, S, a=1., halo=None, hw=2.):
    h, w = ic.shape[:2]; x, y = int(round(cx * S - w / 2)), int(round(cy * S - h / 2)); p = int(8 * S); al = ic[..., 3]
    if halo is not None:
        A = np.pad(al, p); g = np.clip(blur(cv2.dilate(A, np.ones((3, 3)), iterations=max(1, int(hw * S))), .7 * S), 0, 1); sl = (slice(max(0, y - p), y + h + p), slice(max(0, x - p), x + w + p)); g = g[:im[sl].shape[0], :im[sl].shape[1], None] * a; im[sl] = im[sl] * (1 - g) + hexc(halo) * g
    sl = (slice(y, y + h), slice(x, x + w)); q = im[sl]; ic = ic[:q.shape[0], :q.shape[1]]; k = ic[..., 3:] * a; im[sl] = q * (1 - k) + ic[..., :3] * k
def font(f, px): return ImageFont.truetype(R0 + 'assets/fonts/' + {'sc': 'IMFeENsc28P.ttf', 'it': 'IMFeENit28P.ttf', 'rm': 'IMFeENrm28P.ttf', 'bl': 'UnifrakturMaguntia-Book.ttf'}[f], px)
def text(im, t, cx, y, size, f, c, S, a=1., halo=None, left=False, hw=1.5, hk=.8):
    """a line of the game's lettering; y = middle"""
    F = font(f, int(round(size * S))); w = F.getlength(t); W, H = int(w + 24 * S), int(size * S * 2); m = Image.new('L', (W, H)); ImageDraw.Draw(m).text((12 * S if left else W / 2, H / 2), t, 255, F, 'lm' if left else 'mm'); m = np.asarray(m).astype(F32) / 255
    x = int(round(cx * S - (12 * S if left else W / 2))); y = int(round(y * S - H / 2)); sl = (slice(y, y + H), slice(x, x + W)); q = im[sl]
    if halo is not None: g = np.clip(blur(cv2.dilate(m, np.ones((3, 3)), iterations=max(1, int(hw * S))), .8 * S), 0, 1)[..., None] * hk; q = q * (1 - g) + hexc(halo) * g
    k = m[..., None] * a; im[sl] = q * (1 - k) + hexc(c) * k; return w / S
def road(a, b, sd):
    r = rng(abs(hash(sd)) % 2 ** 32); d = b - a; L = np.hypot(*d); nr = np.array([-d[1], d[0]]) / L; c = (a + b) / 2 + nr * r.uniform(-.12, .12) * L; t0 = 34 / L; t = (t0 + (1 - 2 * t0) * np.arange(23) / 22)[:, None]; p = a + (c - a) * t; q = c + (b - c) * t; return p + (q - p) * t + r.uniform(-1.1, 1.1, (23, 2))
def dashes(p, on, off):
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; o = []; x = 0
    while x < L[-1]: e = min(L[-1], x + on); t = np.linspace(x, e, 5); o.append(np.c_[np.interp(t, L, p[:, 0]), np.interp(t, L, p[:, 1])]); x += on + off
    return o
import zlib
def hash(s): return zlib.crc32(s.encode())
OF = np.array([40., -60.])      # a map is drawn on a sheet of the table from stage (-40, 60)
def quiet(s, low=.55):
    """the land speaks at the rim and lowers its voice behind the rooms (columns x 150..1450, rows y 235..770)"""
    dx = np.maximum(np.maximum(118 - s.X, s.X - 1492), 0) / 34; dy = np.maximum(np.maximum(262 - s.Y, s.Y - 762), 0) / 26; q = np.clip(np.hypot(dx, dy), 0, 1); q = np.maximum(q, sst(1312, 1340, s.X) * sst(644, 676, s.Y)); return (low + (1 - low) * q * q * (3 - 2 * q)).astype(F32)

def fld(s):
    """1 where rooms and roads lie, 0 at the rim; it wanders and has no edge to see"""
    if getattr(s, '_f', None) is None:
        n = s.n(150, 901, 3) - .5; m = s.n(150, 902, 3) - .5; dx = np.maximum(np.maximum(190 + 70 * n - s.X, s.X - 1440 - 60 * m), 0) / 105; dy = np.maximum(np.maximum(286 + 30 * m - s.Y, s.Y - 748 - 30 * n), 0) / 66; s._f = (1 - sst(0, 1, np.hypot(dx, dy))).astype(F32)
    return s._f
def hold(s, a, k, r=60, mid=None):
    """the stuff's own noise brought down to k of itself inside the room field; mid: what it settles to"""
    m = blur(a, r * s.S) if mid is None else mid; f = (1 - (1 - k) * fld(s)); f = f[..., None] if np.ndim(a) == 3 else f; return m + (a - m) * f
