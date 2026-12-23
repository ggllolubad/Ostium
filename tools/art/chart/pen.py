"""A quill: strokes with swelling and tremor, laid into one ink sheet; a thing in front wipes the ink behind it first."""
import numpy as np, cv2
class Pen:
    def __init__(s, W, H, S, seed=1): s.W, s.H, s.S = W, H, S; s.a = np.zeros((H, W), np.float32); s.r = np.random.default_rng(seed); s.red = np.zeros((H, W), np.float32)
    def wob(s, p, amp=.5, step=5.):
        """resample a line and give it the hand's tremor (stage units)"""
        p = np.asarray(p, float); d = np.hypot(*np.diff(p, axis=0).T); L = np.r_[0, np.cumsum(d)]
        if L[-1] < 1e-6: return p
        n = max(3, int(L[-1] / step) + 1); t = np.linspace(0, L[-1], n); q = np.c_[np.interp(t, L, p[:, 0]), np.interp(t, L, p[:, 1])]; k = s.r.normal(0, amp, q.shape); k = (k + np.roll(k, 1, 0) + np.roll(k, -1, 0)) / 1.9; e = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 2)[:, None]
        return q + k * e
    def curve(s, p, n=8):
        p = np.asarray(p, float); P = np.vstack([p[0], p, p[-1]]); o = []
        for i in range(1, len(P) - 2):
            a, b, c, d = P[i - 1:i + 3]
            for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        o.append(P[-2]); return np.array(o)
    def line(s, p, w=1.1, k=.85, amp=.35, taper=.5, closed=False, red=False, step=5.):
        p = np.asarray(p, float)
        if closed: p = np.vstack([p, p[:1]])
        q = s.wob(p, amp, step) if amp else p
        if len(q) < 2: return
        t = np.gradient(q, axis=0); t /= np.maximum(1e-6, np.hypot(*t.T))[:, None]; nr = np.c_[-t[:, 1], t[:, 0]]; u = np.linspace(0, 1, len(q)); pr = np.minimum(1, np.minimum(u, 1 - u) * 7 + (1 - taper)) if not closed else np.ones(len(q)); sw = 1 + .28 * np.sin(u * s.r.uniform(5, 14) + s.r.uniform(0, 6)); ww = (w * .5 * pr * sw)[:, None]; poly = np.vstack([q + nr * ww, (q - nr * ww)[::-1]]); s.fill(poly, k, red)
    def fill(s, poly, k=.85, red=False, max_=True):
        P = np.asarray(poly) * s.S; x0, y0 = np.floor(P.min(0)).astype(int) - 2; x1, y1 = np.ceil(P.max(0)).astype(int) + 3; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(s.W, x1), min(s.H, y1)
        if x1 <= x0 or y1 <= y0: return
        m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round((P - [x0, y0]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); t = (s.red if red else s.a)[y0:y1, x0:x1]; np.maximum(t, m.astype(np.float32) / 255 * k, out=t)
    def wipe(s, poly):
        P = np.asarray(poly) * s.S; x0, y0 = np.floor(P.min(0)).astype(int) - 2; x1, y1 = np.ceil(P.max(0)).astype(int) + 3; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(s.W, x1), min(s.H, y1)
        if x1 <= x0 or y1 <= y0: return
        m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round((P - [x0, y0]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        for L in (s.a, s.red): L[y0:y1, x0:x1] *= 1 - m.astype(np.float32) / 255
    def hatch(s, a, b, dirv, L, n, w=.6, k=.6, fall=None):
        """n strokes standing on the line a-b, each along dirv, L long (fall: length against position)"""
        a, b, d = map(np.asarray, (a, b, dirv))
        for i in range(n):
            u = (i + .5 + s.r.uniform(-.25, .25)) / n; p = a + (b - a) * u; l = L * (fall(u) if fall else 1) * s.r.uniform(.75, 1.1)
            if l > .6: s.line([p, p + d * l], w, k * s.r.uniform(.75, 1), .12, .9, step=3.)
