"""Materials and pens for the interface's own things (2026-12-23): paper, vellum, dyed cloth, iron, slate, wood, wax, in
the ink hand of the shop panels and the chart sheet: a black outline that swells and thins, cel tones, short hatching on
the side away from the light, wear at the edges. One light, from the upper left. Everything is drawn at D px per stage px
(4K needs 2.4), so nothing is enlarged on a 3840-wide screen.
"""
import os
import numpy as np, cv2, cairocffi as cairo
from scipy.ndimage import gaussian_filter, distance_transform_edt

D = 2.5
ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "assets", "art", "ui")
INK = (0.085, 0.058, 0.040)

def px(v): return int(round(v * D))   # D is read at the call: marks.py draws at other densities
def col(h): return np.array([int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)], np.float32)

# ---------------------------------------------------------------- noise, seamless at its edges
def grain(h, w, sy, sx, seed):
    n = np.random.default_rng(seed).standard_normal((h, w)).astype(np.float32)
    n = gaussian_filter(n, (sy, sx), mode="wrap")
    return (n - n.mean()) / (n.std() + 1e-6)

def fbm(h, w, s, octv, seed):
    """about -1..1, seamless; s: the largest blot in px"""
    out = np.zeros((h, w), np.float32); a = 1.0; t = 0.0
    for k in range(octv):
        out += a * grain(h, w, max(s / 2 ** k, 0.6), max(s / 2 ** k, 0.6), seed + 17 * k); t += a * a; a *= 0.55
    return out / np.sqrt(t) * 0.5

def wob(n, step, wave, seed):
    """a hand's tremor along n points `step` stage px apart: smooth, mean 0, sd 1"""
    r = np.random.default_rng(seed).standard_normal(n + 64)
    r = gaussian_filter(r, max(wave / step / 2.0, 0.5), mode="wrap")[:n]
    return (r - r.mean()) / (r.std() + 1e-6)

# ---------------------------------------------------------------- pens
class Pen:
    """draws into one alpha plane, in stage px"""
    def __init__(self, w, h):
        self.w, self.h = px(w), px(h)
        self.s = cairo.ImageSurface(cairo.FORMAT_A8, self.w, self.h)
        self.c = cairo.Context(self.s); self.c.scale(D, D)
        self.c.set_line_cap(cairo.LINE_CAP_ROUND); self.c.set_line_join(cairo.LINE_JOIN_ROUND)
    def get(self):
        self.s.flush()
        st = self.s.get_stride()
        return np.frombuffer(self.s.get_data(), np.uint8).reshape(self.h, st)[:, :self.w].astype(np.float32) / 255.0
    def poly(self, pts, a=1.0):
        c = self.c; c.new_path(); c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        c.close_path(); c.set_source_rgba(0, 0, 0, a); c.fill(); return self
    def circle(self, x, y, r, a=1.0):
        c = self.c; c.new_path(); c.arc(x, y, r, 0, 6.2832); c.set_source_rgba(0, 0, 0, a); c.fill(); return self
    def line(self, pts, w=1.3, seed=1, amp=0.25, vary=0.35, a=1.0, taper=False, closed=False, even=None):
        """an inked line through pts: it trembles by amp and swells by vary; even=(start, period): at those places along it
        it has its plain width and no tremor, so a picture of it can be cut there"""
        P = np.array(pts, float)
        if closed: P = np.vstack([P, P[:1]])
        seg = np.hypot(*np.diff(P, axis=0).T); L = np.concatenate([[0], np.cumsum(seg)])
        if L[-1] < 1e-6: return self
        n = max(3, int(L[-1] / 0.8)); t = np.linspace(0, L[-1], n)
        x = np.interp(t, L, P[:, 0]); y = np.interp(t, L, P[:, 1])
        dx, dy = np.gradient(x), np.gradient(y); q = np.hypot(dx, dy) + 1e-6; nx, ny = -dy / q, dx / q
        o = wob(n, L[-1] / n, 16, seed) * amp
        ends = np.clip(np.minimum(t, L[-1] - t) / 6.0, 0, 1) if not closed else 1.0
        z = 1.0 if even is None else np.clip(np.abs(np.sin(np.pi * (t - even[0]) / even[1])) * 1.7, 0, 1)
        x, y = x + nx * o * ends * z, y + ny * o * ends * z
        W = w * (1 + z * (vary * 0.6 * wob(n, L[-1] / n, 22, seed + 5) + vary * 0.3 * wob(n, L[-1] / n, 4, seed + 9)))
        if taper: W = W * np.clip(np.minimum(t / (L[-1] * 0.25 + 0.01), (L[-1] - t) / (L[-1] * 0.6 + 0.01)), 0.12, 1)
        W = np.clip(W, 0.12, None) / 2
        a1 = np.stack([x + nx * W, y + ny * W], 1); a2 = np.stack([x - nx * W, y - ny * W], 1)[::-1]
        return self.poly(np.vstack([a1, a2]), a)

def blur(m, s): return cv2.GaussianBlur(m, (0, 0), s) if s > 0.3 else m

def shift(m, dx, dy):
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(m, M, (m.shape[1], m.shape[0]))

class Pic:
    """straight-alpha RGBA picture, stage w x h"""
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.rgb = np.zeros((px(h), px(w), 3), np.float32); self.a = np.zeros((px(h), px(w)), np.float32)
    def pen(self): return Pen(self.w, self.h)
    def over(self, rgb, m):
        m = np.clip(m, 0, 1); rgb = np.asarray(rgb, np.float32)
        out = m + self.a * (1 - m)
        self.rgb = (rgb * m[..., None] + self.rgb * (self.a * (1 - m))[..., None]) / np.maximum(out, 1e-5)[..., None]
        self.a = out; return self
    def mul(self, k, m=None):
        k = np.asarray(k, np.float32)
        if k.ndim == 2: k = k[..., None]
        self.rgb = self.rgb * (k if m is None else 1 + (k - 1) * m[..., None]); return self
    def ink(self, m, a=0.94, c=INK): return self.over(np.array(c, np.float32), m * a)
    def save(self, rel):
        f = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(f), exist_ok=True)
        # a picture's empty pixels carry its edge colour, so no dark rim is filtered in
        im = np.dstack([np.clip(self.rgb, 0, 1), np.clip(self.a, 0, 1)])
        u = (im * 255 + 0.5).astype(np.uint8)
        cv2.imwrite(f, cv2.cvtColor(u, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 7]); print("wrote", rel, u.shape[1], u.shape[0]); return self

# ---------------------------------------------------------------- solids
def rim(mask):
    """depth inside a shape in stage px, and how much each place faces the light (-1..1) near its edge"""
    d = distance_transform_edt(np.pad(mask, 1) > 0.5)[1:-1, 1:-1].astype(np.float32) / D
    s = blur(d, 1.2 * D)
    gy, gx = np.gradient(s); q = np.hypot(gx, gy) + 1e-6
    face = (gx * 0.6 + gy * 0.8) / q     # depth grows away from an edge: positive where the edge looks up and left
    return d, np.clip(face, -1, 1)

def bevel(pic, mask, d, face, hi=0.16, lo=0.3, w=1.4, wl=2.6):
    """the thickness of an edge: a lit lip above and left, a shaded one below and right"""
    e1 = np.exp(-np.maximum(d - 0.5, 0) / w); e2 = np.exp(-np.maximum(d - 0.5, 0) / wl)
    k = 1 + hi * e1 * np.clip(face, 0, 1) - lo * e2 * np.clip(-face, 0, 1)
    pic.rgb = pic.rgb * (1 + (k - 1) * mask)[..., None]

def hatch(pen, x0, y0, x1, y1, n, lx, ly, seed, w=0.7, a=0.6):
    """n short strokes from points spread along (x0,y0)-(x1,y1), each running (lx, ly)"""
    r = np.random.default_rng(seed)
    for i in range(n):
        t = (i + 0.5 + r.uniform(-0.28, 0.28)) / n; k = r.uniform(0.55, 1.15)
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        pen.line([(x, y), (x + lx * k * 0.5 + r.uniform(-.2, .2), y + ly * k * 0.5), (x + lx * k, y + ly * k)], w * r.uniform(0.7, 1.2), seed * 31 + i, 0.12, 0.3, a, taper=True)
    return pen

# ---------------------------------------------------------------- materials: rgb of h x w px
def paper(h, w, seed, base="e8d9b6"):
    b = col(base)
    v = 0.028 * fbm(h, w, 46 * D, 3, seed) * 2 + 0.009 * grain(h, w, 0.7, 9, seed + 3) + 0.009 * grain(h, w, 9, 0.7, seed + 4) + 0.012 * grain(h, w, 0.8, 0.8, seed + 5)
    warm = fbm(h, w, 30 * D, 2, seed + 8)
    rgb = b[None, None] * (1 + v[..., None] * np.array([0.85, 1.0, 1.35], np.float32))      # darker is browner
    rgb = rgb * (1 + warm[..., None] * np.array([0.008, -0.002, -0.026], np.float32))
    s = grain(h, w, 1.1, 1.1, seed + 21); sp = np.clip((s - 3.5) * 1.6, 0, 1)    # fly specks
    return rgb * (1 - 0.38 * sp[..., None] * np.array([0.7, 0.9, 1.0], np.float32))

def repeat(a, n, start, per):
    """an n x n picture that repeats a's first per x per px from `start` on, so a frame's edge meets itself"""
    i = (np.arange(n) - start) % per
    return a[i][:, i]

def cloth(h, w, seed, base="8d1a14"):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    weave = 0.5 + 0.5 * np.sin(x * 2 * np.pi / 3.0) * np.sin(y * 2 * np.pi / 3.0)
    v = 0.13 * fbm(h, w, 20 * D, 4, seed) + 0.05 * grain(h, w, 0.8, 5, seed + 2) + 0.035 * grain(h, w, 5, 0.8, seed + 3) + 0.05 * (weave - 0.5)
    rub = np.clip(fbm(h, w, 7 * D, 4, seed + 7) - 0.35, 0, 1) - 0.5 * np.clip(-fbm(h, w, 12 * D, 3, seed + 12) - 0.4, 0, 1)
    rgb = col(base)[None, None] * (1 + v)[..., None]
    return rgb + rub[..., None] * np.array([0.10, 0.05, 0.035], np.float32)

def leather(h, w, seed, base="4a2a1a"):
    peb = grain(h, w, 0.42 * D, 0.42 * D, seed + 3); gy, gx = np.gradient(peb); v = np.clip(-(gx + gy) * 0.5, -0.5, 0.6)
    cr = grain(h, w, 0.7 * D, 5 * D, seed + 4); cr = np.clip(-cr - 1.5, 0, 1)      # creases
    rub = np.clip(fbm(h, w, 12 * D, 4, seed + 8) - 0.25, 0, 1)
    rgb = col(base)[None, None] * (1 + 0.20 * v + 0.16 * fbm(h, w, 26 * D, 4, seed + 5) - 0.35 * cr)[..., None]
    return rgb + rub[..., None] * np.array([0.10, 0.062, 0.036], np.float32)

def iron(h, w, seed, base="4b4f5a", rust=0.5):
    v = 0.10 * fbm(h, w, 9 * D, 4, seed) + 0.03 * grain(h, w, 0.7, 6, seed + 3) + 0.03 * grain(h, w, 0.8, 0.8, seed + 4)
    dent = fbm(h, w, 6 * D, 2, seed + 11); gy, gx = np.gradient(blur(dent, 1.5 * D)); v += np.clip(-(gx + gy) * 6, -0.1, 0.12)
    rgb = col(base)[None, None] * (1 + v)[..., None]
    r = fbm(h, w, 6 * D, 5, seed + 31); k = 0.72 * np.clip((r - (0.72 - rust * 0.35)) * 3.4, 0, 1) * (0.75 + 0.25 * grain(h, w, 1, 1, seed + 32).clip(-1, 1))
    ru = col("7d4326")[None, None] * (1 + 0.28 * fbm(h, w, 3 * D, 3, seed + 33))[..., None]
    return rgb * (1 - 0.8 * k[..., None]) + ru * 0.8 * k[..., None]

def slate(h, w, seed, base="3d4750"):
    v = 0.09 * fbm(h, w, 30 * D, 4, seed) + 0.05 * grain(h, w, 1.2, 14, seed + 3) + 0.025 * grain(h, w, 0.8, 0.8, seed + 4)
    chalk = np.clip(fbm(h, w, 26 * D, 3, seed + 9) - 0.1, 0, 1) * (0.6 + 0.4 * grain(h, w, 0.9, 7, seed + 10).clip(-1, 1))
    return col(base)[None, None] * (1 + v)[..., None] + 0.075 * chalk[..., None]

def wood(h, w, seed, base="7a5434", along=True):
    g = grain(h, w, 1.2, 40, seed) if along else grain(h, w, 40, 1.2, seed)
    g2 = grain(h, w, 3.5, 90, seed + 1) if along else grain(h, w, 90, 3.5, seed + 1)
    dark = np.clip(-g2 - 0.7, 0, 1)
    return col(base)[None, None] * (1 + 0.08 * g + 0.09 * g2 - 0.28 * dark)[..., None]
