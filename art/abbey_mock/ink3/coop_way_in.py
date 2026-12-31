"""The way from the stars to a friend's yard, as a clip (2026-12-26): the title, Play Together, down before the gate, a knock, the gate opens, in, the sign comes down.
    python3 coop_way_in.py <layers dir (coop_signs.py --show ...)> <game stills dir> <out.mp4> [--still t ...]"""
import subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import coop_signs_words as cw
L, F, OUT = sys.argv[1:4]; STILL = [float(t) for t in sys.argv[5:]]; W, H, FPS = 1600, 1000, 30
pre = lambda im: (lambda a: np.dstack([a[..., 2::-1] * (a[..., 3:] / 255.), a[..., 3:]]).round().astype(np.uint8))(np.asarray(im.convert('RGBA')).astype(np.float32))      # BGR, premultiplied
bg = lambda n: cv2.imread(f'{F}/{n}.png')
title, hover, sky, yard0, yard = (bg(n) for n in ('title', 'title_hover', 'sky', 'pan_7', 'yard'))
wall, door, bar = (pre(cw.lay(f'{L}/L_{n}.png', n, False)) for n in ('wall', 'door', 'bar')); sign = pre(cw.lay(f'{L}/guest.png'))
WIN = dict(wall=(-160, -860, 1.6), door=(500, 440, 2.0), bar=(540, 550, 2.0)); ZW = 1000 / 455 + .086; HZ = 470
blank = Image.new('RGBA', (W, H)); import json; J = json.load(open(f'{L}/L_wall.json'))
def words(f):
    J2 = dict(J, window=[0, 0, W, H], px=1, words=f); json.dump(J2, open('/tmp/_w.json', 'w')); return pre(cw.lay('/tmp/_w.png', None, None, blank))
gold = words([w for w in J['words'] if w.get('gold')]); say = lambda t, y=905: words([dict(text=t, box=[300, y, 1300, y + 44], size=28, font='it', gold=1, layer='x')])
S1, S2, S3 = say('You have knocked. Waiting for Nell to let you in...', 880), say('Nell opens the gate.', 880), say('Cole comes through the gate.', 740)
ss = lambda a, b, t: (lambda x: x * x * (3 - 2 * x))(min(1, max(0, (t - a) / (b - a)))); es = lambda x: .5 - .5 * np.cos(np.pi * min(1, max(0, x)))


def over(dst, src, M, k=1.0, clip=None, dark=1.0):
    """src (premultiplied) through the 2x3 or 3x3 matrix onto dst"""
    f = cv2.warpPerspective if M.shape[0] == 3 else cv2.warpAffine; sc = np.sqrt(abs(np.linalg.det(M[:2, :2]))); im = src
    if sc < .55: im = cv2.resize(src, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); M = M @ np.diag([2., 2., 1.])
    w = f(im, M.astype(np.float64), (W, H), flags=cv2.INTER_LINEAR if sc > .9 else cv2.INTER_AREA)
    if clip: w[:, :int(clip)] = 0
    a = w[..., 3:].astype(np.uint16); a = (a * int(k * 256)) >> 8; c = (w[..., :3].astype(np.uint16) * int(k * dark * 256)) >> 8; dst[:] = np.minimum(255, c + ((dst.astype(np.uint16) * (255 - a) + 127) // 255)).astype(np.uint8)


def flat(dst, src, k): over(dst, src, np.float64([[1, 0, 0], [0, 1, 0]]), k) if k > .004 else None


def glove(dst, p, down=0.0):
    """the pointer, small: a plain arrow"""
    s = 1 - .14 * down; P = (np.array([(0, 0), (0, 25), (6, 19.5), (10.5, 29), (14.5, 27), (10, 18), (18, 18)]) * s + p); q = (P * 16).astype(np.int32); cv2.fillPoly(dst, [q], (232, 240, 246), cv2.LINE_AA, 4); cv2.polylines(dst, [q], True, (12, 14, 20), 2, cv2.LINE_AA, 4)


def way(P, t):
    for (t0, a), (t1, b) in zip(P, P[1:]):
        if t <= t1: k = ss(t0, t1, t); return np.array(a) * (1 - k) + np.array(b) * k
    return np.array(P[-1][1], float)


def gate(dst, t, off=0.0, d=0.0, E=0.0):
    """the gate at time t; off: how far below the picture it still is; d: how far we have walked in; E: how much lower our eye is (metres)"""
    s = ZW / (ZW - d); g = lambda z: 1000 / max(z - d, 1e-3)
    pt = lambda x, y, z: ((800 + x * g(z)), HZ - (y - E) * g(z)); u = 1000 / ZW; ox = lambda sx: (sx - 800) / u; oy = lambda sy: (HZ - sy) / u
    a = es((t - 9.25) / 1.75) * np.radians(101); hung = es((t - 8.45) / .75)
    if a > 0 and ZW - d > .10:
        k = min(1, .62 + (s - 1) * .16); y = cv2.resize(yard0, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else yard0; h, w = y.shape[:2]; x0 = (W - w) // 2; dst[H - h:, x0:x0 + w] = y; dst[:H - h, x0:x0 + w] = cv2.GaussianBlur(y[:1], (81, 1), 0)
    if a > 0 and ZW - d > .10 or a == 0:
        x0, y0, px = WIN['door']; h, w = door.shape[:2]; zd = ZW + .03; W2 = 238 / u - .006; m = (800 - x0) * px
        for sd in (-1, 1):
            half = door.copy(); half[:, int(m):] = 0 if sd < 0 else half[:, int(m):]; half[:, :int(m)] = 0 if sd > 0 else half[:, :int(m)]
            zf = ZW - .0; f = lambda sx, sy: (sd * W2 + (ox(sx) - sd * W2) * np.cos(a), oy(sy), zd + abs(ox(sx) - sd * W2) * np.sin(a) - .03 * (1 - np.sin(a)))
            sx = [566, 800] if sd < 0 else [800, 1034]; C = [(x, y) for x in sx for y in (442, 1098)]
            Q = [f(*c) for c in C]
            if min(q[2] for q in Q) - d < .08: continue
            M = cv2.getPerspectiveTransform(np.float32([((x - x0) * px, (y - y0) * px) for x, y in C]), np.float32([np.array(pt(*q)) + (0, off) for q in Q])); over(dst, half, M, 1.0, None, 1 - .45 * np.sin(min(a, np.pi / 2)))
        if hung < 1: x0, y0, px = WIN['bar']; over(dst, bar, np.float64([[1 / px, 0, x0 - 500 * hung], [0, 1 / px, y0 + off]]), 1.0, 566 if hung else None)
    if ZW - d > .03:
        x0, y0, px = WIN['wall']; k = s / px; over(dst, wall, np.float64([[k, 0, 800 + (x0 - 800) * s], [0, k, HZ + (y0 - HZ) * s + E * g(ZW) + off]]))


def frame(t):
    if t < 1.95: im = (title if t < 1.15 else hover).copy()
    else:
        k = ss(1.95, 2.5, t); im = cv2.addWeighted(hover, 1 - k, sky, k, 0) if k < 1 else sky.copy()
    o = es((t - 2.15) / 2.9); off = 1760 * (1 - o)
    if 2.15 < t < 12.75:
        if o > 0 and t < 5.2: z = 1.0 + .0 * o; im = cv2.warpAffine(im, np.float64([[1, 0, 0], [0, 1, -190 * o]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
        push = es((t - 10.35) / 2.4) ** 1.15 if t > 10.35 else 0; d = push * (ZW + .02)
        if t > 9.2: im[:] = (30, 16, 12)
        if push >= .985: im = yard0.copy()
        else: gate(im, t, off, d, -.86 * push ** .8)
        flat(im, gold, ss(4.7, 5.2, t) * (1 - ss(8.3, 8.7, t)))
        if t > 6.75: flat(im, S1, ss(6.75, 7.0, t) * (1 - ss(8.1, 8.3, t))); flat(im, S2, ss(8.3, 8.5, t) * (1 - ss(9.6, 9.9, t)))
    elif t >= 12.75:
        k = ss(12.75, 13.3, t); im = cv2.addWeighted(yard0, 1 - k, yard, k, 0)
        u = t - 13.15
        if u > 0:
            y = -560 * (np.exp(-3.4 * u) * np.cos(6.6 * u) if u > .238 else 1 - .5 * (1 - 0) * 2 * (u / .238) ** 2 * (1 - 0) + .0) if False else -600 * max(0, 1 - (u / .46) ** 2) if u < .46 else 13 * np.exp(-4.2 * (u - .46)) * np.sin(15 * (u - .46))
            r = np.radians(1.5) * np.exp(-.9 * u) * np.sin(3.3 * u) + np.radians(.35) * np.sin(1.2 * u); c, s = np.cos(r), np.sin(r); px = 2.0; wx, wy = -10, 0; M = np.float64([[c, -s, 170 - c * 170 - s * 600], [s, c, -600 - s * 170 + c * 600 + y], [0, 0, 1]]) @ np.float64([[1 / px, 0, wx + 14], [0, 1 / px, wy], [0, 0, 1]]); over(im, sign, M[:2])
        flat(im, S3, ss(14.1, 14.4, t) * (1 - ss(16.6, 17.1, t)))
    if t < 2.4: glove(im, way([(0, (980, 700)), (.35, (980, 700)), (1.3, (232, 450)), (1.9, (232, 450))], t), 1 if 1.72 < t < 1.9 else 0)
    if 5.1 < t < 8.4: glove(im, way([(5.1, (700, 700)), (5.4, (700, 700)), (6.35, (344, 280))], t), 1 if 6.5 < t < 6.68 else 0)
    return im


if STILL: [cv2.imwrite(f'{OUT}_{t:05.2f}.jpg', frame(t), [1, 90]) for t in STILL]
else:
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT + '.part.mp4'], stdin=subprocess.PIPE)
    for i in range(int(17.6 * FPS)): p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0; import os; os.rename(OUT + '.part.mp4', OUT)
