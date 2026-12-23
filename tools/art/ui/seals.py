#!/usr/bin/env python3
"""Wax seals and the portraits' oval frame (2026-12-23), drawn from height fields in the game's ink hand: one key light from
the upper left, stepped tones, an ink line that swells on the shadow side, a few pen strokes in the dark.
  assets/art/ui/seal.png, seal_hover.png, seal_off.png   a drop of red wax pressed flat in the middle: words go on it
  assets/art/ui/seal_door.png                            the same wax with the order's door struck in it: stands alone
  assets/art/ui/portrait.png                             the iron oval with a gilt lip, 200 x 240 stage px at 3x
Run: python3 tools/art/ui/seals.py ; then tools/art/portraits_from_rig.py --frame (puts the heroes in the new frame)
"""
import os
import numpy as np, cv2
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "assets", "art", "ui")
L = np.array([-.55, -.62, .56]); L /= np.linalg.norm(L)
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)

def fbm(h, w, cell, seed, o=4):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1.; tot = 0.
    for i in range(o):
        c = cell / 2 ** i; n = r.random((int(h / c) + 3, int(w / c) + 3)).astype(np.float32)
        out += cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC) * amp; tot += amp; amp *= .5
    return out / tot

def light(h, k):
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=5) * k; gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=5) * k
    n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return n

def steps(v, cuts, soft):
    """a value cut into flat tones, 0 .. 1, with edges only as soft as a brush"""
    return sum(ss(c - soft, c + soft, v) for c in cuts) / len(cuts)

def tone(t, cols):
    x = np.clip(t, 0, 1) * (len(cols) - 1); i = np.minimum(x.astype(int), len(cols) - 2); f = (x - i)[..., None]
    c = np.array(cols, np.float32); return c[i] * (1 - f) + c[i + 1] * f

def strokes(shape, mask, dark, gap, ang, seed, wd=1.0):
    """pen strokes laid where `dark` is high, each a little unsteady, thinning out toward the light"""
    H, W = shape; y, x = np.mgrid[0:H, 0:W].astype(np.float32); a = np.radians(ang)
    wob = (fbm(H, W, 26, seed) - .5) * gap * 1.1; u = (x * np.cos(a) + y * np.sin(a) + wob) / gap
    d = np.abs(u - np.round(u)) * gap; wide = wd * np.clip((dark - .25) * 1.6, 0, 1) * (.55 + .9 * fbm(H, W, 18, seed + 3))
    return (1 - ss(wide - .55, wide + .55, d)) * (wide > .22) * mask

def put(dst, rgb, a):
    a = np.clip(a, 0, 1)[..., None]; da = dst[..., 3:]; oa = a + da * (1 - a)
    dst[..., :3] = (rgb * a + dst[..., :3] * da * (1 - a)) / np.maximum(oa, 1e-5); dst[..., 3:] = oa

def save(im, name, size):
    u = (np.clip(np.dstack([im[..., 2::-1], im[..., 3]]), 0, 1) * 255 + .5).astype(np.uint8)
    pm = u.astype(np.float32); pm[..., :3] *= pm[..., 3:] / 255; pm = cv2.resize(pm, size, interpolation=cv2.INTER_AREA)
    pm[..., :3] = pm[..., :3] / np.maximum(pm[..., 3:], 1) * 255
    cv2.imwrite(os.path.join(OUT, name), np.clip(pm + .5, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9]); print("wrote", name, size)

INK = hexc("1d0d08")

def door(H, W, cx, cy, r):
    """the order's mark: a round-headed door in its arch, a cross on the leaf, a step under it"""
    m = np.zeros((H, W), np.uint8); P = lambda x, y: (int((cx + x * r) * 16), int((cy + y * r) * 16)); aa = dict(lineType=cv2.LINE_AA, shift=4)
    def arch(k, c):
        pts = [(-.44 * k, .56)] + [(-.44 * k * np.cos(t), -.10 - .44 * k * np.sin(t) * 1.12) for t in np.linspace(0, np.pi, 40)] + [(.44 * k, .56)]
        cv2.fillPoly(m, [np.array([P(*p) for p in pts], np.int32)], c, **aa)
    arch(1.32, 255); arch(1.04, 0); arch(.90, 255)
    bar = lambda x0, y0, x1, y1, c: cv2.fillPoly(m, [np.array([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], np.int32)], c, **aa)
    bar(-.055, -.38, .055, .36, 0); bar(-.25, -.16, .25, -.05, 0); bar(-.74, .60, .74, .74, 255)
    return m.astype(np.float32) / 255

def seal(name, cols, device=False, seed=5, gloss=1.):
    N = 864; y, x = np.mgrid[0:N, 0:N].astype(np.float32); cx = cy = N * .492; dx, dy = (x - cx) / N, (y - cy) / N; rr = np.hypot(dx, dy); an = np.arctan2(dy, dx)
    # the edge: wax that ran where it was pressed, a few slow lobes, one drip low on the right
    e = .415 + .017 * np.sin(an * 3 + 1.1) + .013 * np.sin(an * 5 + 4.) + .008 * np.sin(an * 8 + .4) + .034 * np.exp(-((an - .95) / .20) ** 2) + .020 * np.exp(-((an + 2.35) / .28) ** 2) + .010 * np.exp(-((an - 2.6) / .16) ** 2)
    e = e + (fbm(N, N, 90, seed) - .5) * .012; d = e - rr                     # inside distance, in pictures
    lump = fbm(N, N, 150, seed + 1) - .5; fine = fbm(N, N, 26, seed + 2) - .5
    rim = np.exp(-((d - .075) / .036) ** 2)                                    # the roll of wax the matrix pushed up
    flat = ss(.285, .268, rr)                                                  # the pressed middle, with the matrix's own edge
    h = np.sqrt(np.clip(d / .085, 0, 1)) * .55 + rim * .42 * (1 + lump * .9) - flat * .34 + .055 * np.exp(-((rr - .238) / .007) ** 2) + lump * .16 * (1 - flat) + fine * .035 * (1 - .75 * flat)
    if device: h = h + blur(door(N, N, cx, cy + N * .012, N * .200), 2.6) * .26
    n = light(blur(h, 2.2) * 46, .030); df = (n * L).sum(2); hv = L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); sp = np.clip((n * hv).sum(2), 0, 1)
    cast = blur(np.roll(np.roll(flat, 0, 0), 0, 1), 1); ao = np.clip(blur(h, 20) - h, 0, 1)
    v = df * (1 - ao * .85) + fine * .10 * (1 - .6 * flat); m = ss(0, .004, d)
    c = tone(steps(v, (.18, .40, .60, .80), .045) * .82 + v * .18, [hexc(q) for q in cols])
    c = c * (1 - .30 * ss(.52, .30, fbm(N, N, 60, seed + 9))[..., None] * (1 - v[..., None]))
    # dust in the low places and a chipped edge
    c = c * (1 - .20 * (ss(.62, .74, fbm(N, N, 14, seed + 6, 2)) * flat * .6)[..., None])
    k = strokes((N, N), m, np.clip(.98 - v * 1.25, 0, 1), 15., 128, seed + 4, 3.0); c = c * (1 - .55 * k[..., None]) + INK * .55 * k[..., None]
    g = steps(sp ** 26, (.42, .74), .06) * gloss * ss(.45, .60, fbm(N, N, 40, seed + 8) + .16); c = c + (hexc("ffd9c4") - c) * (g * .72)[..., None]
    w = .0085 + .0060 * ss(-.2, .9, (dx * .55 + dy * .62) / np.maximum(rr, 1e-3)); ln = (1 - ss(w - .0025, w, d)) * m
    c = c * (1 - ln[..., None]) + INK * ln[..., None]
    crease = ss(.10, .22, cv2.Laplacian(blur(h, 3.5), cv2.CV_32F, ksize=5) * 1.9) * m * .55; c = c * (1 - crease[..., None]) + INK * crease[..., None]
    im = np.zeros((N, N, 4), np.float32); put(im, hexc("120804"), blur(np.roll(np.roll(m, 20, 0), 13, 1), 11) * .5); put(im, c, m); save(im, name, (288, 288))

def frame():
    K = 6; W, H = 200 * K, 240 * K; y, x = np.mgrid[0:H, 0:W].astype(np.float32); X, Y = x / K - 100, y / K - 120
    def ell(a, b):                                                             # signed distance to an ellipse, near its edge
        f = np.hypot(X / a, Y / b); g = np.hypot(X / a ** 2, Y / b ** 2) / np.maximum(f, 1e-3); return (f - 1) / np.maximum(g, 1e-4)
    out, inn = -ell(95.5, 115.5), ell(82.5, 102.5); an = np.arctan2(Y / 1.2, X); t = out / (out + np.maximum(inn, 0) + 1e-4)   # 0 at the outer edge, 1 at the opening
    m = ss(0, .35, out) * ss(0, .35, inn); u = out                             # stage px in from the outer edge (band 13)
    n1 = fbm(H, W, 200, 3); n2 = fbm(H, W, 20, 4); n3 = fbm(H, W, 7, 5, 2)
    h = ss(0, 1.6, u) * 1.0 + ss(2.2, 3.4, u) * -.55 + ss(8.2, 9.2, u) * .75 + np.exp(-((u - 5.8) / 2.0) ** 2) * .5 - ss(11.6, 13., u) * .8
    rope = .5 + .5 * np.sin(an * 118 + u * 2.3); band = ss(3.4, 4.2, u) * ss(8.3, 7.5, u); h = h + rope * band * .42      # a twisted rope lies in the channel
    bx = np.zeros_like(h); hot = np.zeros_like(h)
    for k, (px, py) in enumerate(((0, -109), (0, 109), (-89, 0), (89, 0))):    # four clasps hold it: a struck lozenge on a small plate
        r_ = np.abs(X - px) / (8.2 if py else 5.8) + np.abs(Y - py) / (5.8 if py else 8.2); p = ss(1.12, .98, r_); bx = np.maximum(bx, p); f = np.clip(1 - r_ / .74, 0, 1); h = h * (1 - p) + p * (1.05 + f * 1.5); hot = np.maximum(hot, ss(.80, .70, r_))
    h = h + ((n2 - .5) * .22 + (n3 - .5) * .10) * (1 - .7 * ss(8.6, 9.4, u)); nn = light(blur(h, 2.4) * 30, .034); df = (nn * L).sum(2); hv = L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); sp = np.clip((nn * hv).sum(2), 0, 1)
    v = np.clip(df * .92 + (n1 - .5) * .26 - (X + Y) * .0009, 0, 1)
    iron = tone(steps(v, (.20, .42, .62, .80), .05) * .8 + v * .2, [hexc(q) for q in ("14110f", "25211e", "3d3936", "5d5854", "8a847c")]); gilt = tone(steps(v, (.20, .42, .62, .82), .05) * .8 + v * .2, [hexc(q) for q in ("2a1706", "5c3a10", "8f6420", "bd8f38", "e8c874")])
    g = np.maximum(ss(9.0, 9.6, u) * (1 - bx), hot); worn = ss(.66, .80, n2) * .30; c = iron * (1 - (g * (1 - worn))[..., None]) + gilt * (g * (1 - worn))[..., None]
    rust = ss(.60, .78, fbm(H, W, 60, 21)) * (1 - g) * .45; c = c * (1 - rust[..., None]) + hexc("4a2413") * (.55 + .9 * v[..., None]) * rust[..., None]
    hi = steps(sp ** 30, (.45, .76), .06) * .62 * (1 - rust); c = c + (hexc("fff0d4") - c) * hi[..., None]
    k = strokes((H, W), m, np.clip(.92 - v * 1.3, 0, 1), 11., 128, 31, 2.2); c = c * (1 - .5 * k[..., None]) + hexc("0e0907") * .5 * k[..., None]
    for lo, hi_, s_ in ((3.0, 3.5, .8), (8.3, 8.8, .9)):                       # ink where the mouldings turn
        l = ss(lo - .5, lo, u) * ss(hi_ + .5, hi_, u) * (1 - bx) * s_; c = c * (1 - l[..., None]) + INK * .7 * l[..., None]
    wo = 1.05 + .55 * ss(-.4, .9, (X * .5 + Y * .6) / 90); ln = np.maximum((1 - ss(wo - .4, wo, out)), (1 - ss(.55, .95, inn))) * m; c = c * (1 - ln[..., None]) + INK * .8 * ln[..., None]
    im = np.zeros((H, W, 4), np.float32)
    put(im, hexc("140b06"), blur(np.roll(np.roll(m, 14, 0), 9, 1), 9) * ss(.6, -.4, inn - 9) * .55 * (1 - m)); put(im, c, m); save(im, "portrait.png", (600, 720))

if __name__ == "__main__":
    RED = ("2a0503", "5d0d08", "8f1a10", "b52a1a", "d9553c")
    seal("seal.png", RED); seal("seal_hover.png", ("360704", "76140c", "ac2416", "d03a24", "ef7655"), gloss=1.25); seal("seal_off.png", ("1e1412", "3e2b27", "5d4540", "775c55", "93786f"), gloss=.35)
    seal("seal_door.png", RED, device=True); frame()
