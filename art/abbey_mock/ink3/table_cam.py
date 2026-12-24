"""A keeper's own table, seen from over it (2026-12-23, scripts/table_view.gd): the camera of the abbey's rooms, able to look down, and the
move from the room's view to the table's. The scene is the room's own: only the numbers of the camera change.
  Cam(...)      cx cz E (where the eye is), HZ (the horizon's height on the stage), FL (the lens), th (turned right), ph (looking down, radians)
  cam.at(sx, sy, y)   the point at height y that the stage pixel (sx, sy) sees: lay a table out in the picture, build it in the room
  TableScene    render.Scene with that camera
  between(a, b, t)    the camera on its way; blur(im, Z, a, b, k)  what the shutter saw between two places
"""
import numpy as np, cv2
import render


class Cam(dict):
    def __init__(s, **k):
        super().__init__(dict(cx=0.0, cz=1.25, E=1.62, HZ=500, FL=860, th=0.0, ph=0.0))
        s.update(k)

    def axes(s):
        a, b, c, d = np.cos(s['th']), np.sin(s['th']), np.cos(s['ph']), np.sin(s['ph'])
        return np.array([[a, 0, -b], [b * d, c, a * d], [b * c, -d, a * c]])      # right, up, away

    def toC(s, p):
        return (np.asarray(p, float) - (s['cx'], s['E'], s['cz'])) @ s.axes().T

    def stage(s, p):
        q = s.toC(p)
        return np.stack([800 + s['FL'] * q[..., 0] / q[..., 2], s['HZ'] - s['FL'] * q[..., 1] / q[..., 2]], -1)

    def rays(s, X, Y):
        x, y = (np.asarray(X, float) - 800) / s['FL'], -(np.asarray(Y, float) - s['HZ']) / s['FL']
        R = s.axes()
        return (x[..., None] * R[0] + y[..., None] * R[1] + R[2]).astype(np.float32)

    def at(s, sx, sy, y=0.8):
        d = s.rays(sx, sy).astype(float)
        return np.array([s['cx'], s['E'], s['cz']]) + d * ((y - s['E']) / d[..., 1])[..., None]

    def scale(s, p):
        """stage px a metre at p"""
        return s['FL'] / s.toC(p)[..., 2]


class TableScene(render.Scene):
    def __init__(s, cam, seed=1):
        super().__init__(dict(cam), seed)
        s.cam = cam if isinstance(cam, Cam) else Cam(**cam)

    def build(s):
        """once; after that only the camera changes"""
        k = ('F', 'T', 'O', 'P', 'N', 'bv')
        if not hasattr(s, 'kept'):
            super().build()
            s.kept = {q: getattr(s, q) for q in k}
        for q in k:
            setattr(s, q, s.kept[q])

    def toC(s, p): return s.cam.toC(p)
    def stage(s, p): return s.cam.stage(p)
    def rays(s, X, Y): return s.cam.rays(X, Y)


def ease(t):
    """starts gently, is quickest just past the middle, settles onto the table"""
    t = np.clip(t, 0, 1)
    return t * t * t * (t * (6 * t - 15) + 10) * 0.55 + (3 * t * t - 2 * t * t * t) * 0.45


def between(a, b, t):
    """the eye goes along a low arc: forward first, then over and down; the head turns with it"""
    u = float(ease(t))
    r = Cam(**{k: a[k] + (b[k] - a[k]) * u for k in a})
    r['FL'] = float(np.exp(np.log(a['FL']) * (1 - u) + np.log(b['FL']) * u))
    r['ph'] = float(a['ph'] + (b['ph'] - a['ph']) * (0.8 * u + 0.2 * u * u))
    return r


def blur(im, Z, view, cam, a, b, n=9):
    """im as seen from cam, smeared along the way each point goes on the picture while the camera moves from a to b"""
    x0, y0, sc, W, H = view
    g = 4
    X, Y = np.meshgrid(x0 + (np.arange(0, W, g) + 0.5) / sc, y0 + (np.arange(0, H, g) + 0.5) / sc)
    z = Z[::g, ::g]
    P = np.array([cam['cx'], cam['E'], cam['cz']]) + cam.rays(X, Y).astype(float) * z[..., None]
    def seen(c):
        q = c.toC(P)
        w = np.maximum(q[..., 2], 0.05)
        return np.stack([800 + c['FL'] * q[..., 0] / w, c['HZ'] - c['FL'] * q[..., 1] / w], -1)
    v = (seen(b) - seen(a)) * sc
    l = np.linalg.norm(v, axis=-1, keepdims=True)
    v = v * np.minimum(1, 90 * sc / np.maximum(l, 1e-6))
    v = cv2.GaussianBlur(v.astype(np.float32), (0, 0), 2.5)          # neighbours go together: no torn edges
    v = cv2.resize(v, (W, H), interpolation=cv2.INTER_LINEAR)
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    n = int(np.clip(np.ceil(float(l.max()) / 5), n, 28))
    out = np.zeros_like(im, np.float32)
    for k in range(n):
        q = (k + 0.5) / n - 0.5
        out += cv2.remap(im.astype(np.float32), gx + v[..., 0] * q, gy + v[..., 1] * q, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return out / n
