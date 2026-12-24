"""The wandering merchant's table, seen from over it (2026-12-23; the game's side: scripts/merchant_table.gd). Trestle boards that have been carried far, and over
them the dark cloth he sells from. Everything stands alone on a clear ground: the world he sits in lies under it in the game, and lights it.
Where things lie is read from data/merchant_table.json (stage px of this view). What he sells comes from tools/art/items3d.
    python3 table_merchant.py look out.jpg [scale] [x0 y0 x1 y1]      a draft on a dark floor, with purse, box and tags
    python3 table_merchant.py still | light | things [name ..]          the finals, into assets/art/merchant   (GitHub: render 'cmd merchant_still python3 art/abbey_mock/ink3/table_merchant.py still')"""
import json, os, sys
import numpy as np
from base import *
import render, geo, props as pr
import table_cam as tc
import table_kit as tk
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../tools/art/items3d'))
import kit
LAY = json.load(open(os.path.join(HERE, '../../../data/merchant_table.json')))
OUT = os.path.join(HERE, '../../../assets/art/merchant')
CAM = tc.Cam(**LAY['camera'])
TOP = LAY['top']
X0, X1, Z0, Z1 = -.93, .94, 2.955, 3.74                    # the boards
WD = ('#3e2f22', '#2a211a')


def P(*q, y=TOP): return tk.lay(CAM, q, y)


class Sc(tc.TableScene):
    def build(s): render.Scene.build(s)


def scene():
    S = Sc(tc.Cam(**LAY['camera']), 7); L = LAY['light']
    for p, c, k, r, f in L['lamps']: S.lamp(p, c, k, r, 8, f)
    S.amb, S.expo, S.vig, S.focus, S.soot = tuple(L['amb']), L['expo'], L['vig'], tuple(L['focus']), (9, 10, 0)
    return S


# the cloth: it follows the boards, sags into the gaps between them, and has been folded into eight so long that the folds stay
C0 = [(-.735, 3.01), (-.36, 2.992), (.02, 3.004), (.40, 2.990), (.745, 3.012), (.758, 3.30), (.742, 3.55), (.752, 3.805), (.35, 3.825), (-.1, 3.812), (-.5, 3.830), (-.748, 3.808), (-.738, 3.53), (-.752, 3.28)]
def rise(x, z):
    q = np.stack([x, z, 0 * x], -1)
    h = .0050 * (1 + geo.fbm(q * (5, 7, 1), 8, 2)) + .0016 * (1 + geo.fbm(q * (16, 5, 1), 3, 2))
    for a, w, k in ((-.372, .0080, .0085), (.004, .0110, .0050), (.379, .0080, .0080)): h = h + k * np.exp(-((x - a - .006 * np.sin(z * 9)) / w) ** 2)
    for a, w, k in ((3.235, .0080, .0070), (3.505, .0080, .0085)): h = h + k * np.exp(-((z - a - .005 * np.sin(x * 7)) / w) ** 2)
    far_ = np.clip((z - 3.63) / .16, 0, 1)                  # toward him it is no longer laid out: it goes up into what he wears
    return h + far_ ** 1.5 * (.028 + .020 * np.sin(x * 13 + 1.2 * np.sin(x * 5)) + .012 * np.sin(x * 31 + z * 9))


def boards(S):
    R = rng(41); T = []; zs = np.linspace(Z0, Z1, 6)
    for k in range(5):
        T.append(box(X0 + (R.random() - .5) * .06, X1 + (R.random() - .5) * .07, TOP - .038, TOP + (R.random() - .5) * .004, zs[k] + .003, zs[k + 1] - .003, .009, (46, 1, 7), .006, int(R.integers(1e6)), 5))
    m = add(T); r = rng(5)
    for k in range(34):                                     # cuts and burns at the ends, where the cloth does not reach
        c = A(((X0 + .03 + r.random() * .15) if r.random() < .5 else (X1 - .03 - r.random() * .15), Z0 + r.random() * (Z1 - Z0))); d = np.hypot((m.V[:, 0] - c[0]) * .5, m.V[:, 2] - c[1]); m.V[:, 1] -= .0022 * np.exp(-(d / .012) ** 2) * (m.V[:, 1] > TOP - .02)
    pr.wood(S, m, WD, .42, .9, worn=.3, shine=.10)
    B = [box(x - .045, x + .045, TOP - .075, TOP - .038, Z0 + .03, Z1 - .03, .008, (2, 1, 20), .004, 9, 5, long='z') for x in (X0 + .22, X1 - .22)]
    pr.wood(S, add(B), WD, .3, .8, worn=.2)
    N = []
    for x in (X0 + .10, X1 - .10):
        for k in range(5):
            for q in (.28, .74): N.append(ball(.0062, .0028, .0062, 8).move(x + (R.random() - .5) * .03, TOP + .002, zs[k] + (zs[k + 1] - zs[k]) * q))
    pr.iron(S, add(N), .5, ink=.7)
    L = [beam((sx * .74, TOP - .07, z0), (sx * .80, 0, z1), .07, .07, .012, .006, int(R.integers(1e6))) for sx in (-1, 1) for z0, z1 in ((Z0 + .12, Z0 - .06), (Z1 - .12, Z1 + .1))]
    pr.wood(S, add(L), WD, .3)


def wear(im, cov, cam, win, px):
    """what fifteen worlds have left on the cloth and the boards: tide marks, rings of cups, the print of coins, wax, a tally in chalk, scratches. Laid on by the place on the table, so it is the same from every eye"""
    import cv2
    h, w = im.shape[:2]; X, Y = np.meshgrid(win[0] + (np.arange(w) + .5) / px, win[1] + (np.arange(h) + .5) / px); d = cam.rays(X, Y).astype(np.float64); t = (TOP + .009 - cam['E']) / np.minimum(d[..., 1], -1e-4); x = cam['cx'] + d[..., 0] * t; z = cam['cz'] + d[..., 2] * t; ok = (t > 0) & (np.abs(x) < 1.02) & (z > 2.93) & (z < 3.96)
    import shapely.geometry as sg; q = np.stack([x, z, 0 * x], -1); f = lambda k, s, o: geo.fbm((q * k).reshape(-1, 3), s, o).reshape(h, w); C = np.asarray(C0); lo, hi = np.interp(z, C[[0, 13, 12, 11]][:, 1], C[[0, 13, 12, 11]][:, 0]), np.interp(z, C[[4, 5, 6, 7]][:, 1], C[[4, 5, 6, 7]][:, 0]); on = np.clip(np.minimum(np.minimum(x - lo, hi - x), z - 3.0) / .012, 0, 1)
    n0, n1, n2 = f(6, 71, 3), f(23, 72, 2), f(90, 73, 2); m = np.ones((h, w, 3)); a = np.zeros((h, w)); col = np.zeros((h, w, 3)); hexc = lambda c: A([int(c[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    def put_(k, c): nonlocal a, col; k = np.clip(k, 0, 1); col = col * (1 - k[..., None]) + hexc(c) * k[..., None]; a = 1 - (1 - a) * (1 - k)
    m *= 1 + .16 * (n0 * on)[..., None] + .05 * n2[..., None]
    for cx, cz, r, k in ((-.50, 3.62, .115, .30), (.30, 3.40, .150, .22), (.62, 3.16, .085, .28), (-.17, 3.12, .070, .26), (-.62, 3.10, .060, .20)):      # something was spilt and dried
        e = np.hypot(x - cx, (z - cz) * 1.1) + .022 * n1 + .030 * n0 - r; m *= 1 - (on * k * (.22 * (1 / (1 + np.exp(np.clip(e / .006, -30, 30)))) + .62 * np.exp(-(e / .0035) ** 2)))[..., None]
    for cx, cz, r in ((-.245, 3.640, .034), (-.215, 3.605, .034), (.545, 3.50, .030)): e = np.abs(np.hypot(x - cx, z - cz) - r); m *= 1 - (on * .34 * np.exp(-(e / .0022) ** 2) * np.clip(.55 + 1.2 * n0, .1, 1))[..., None]     # a cup stood here
    zl, zh = np.interp(x, C[:5, 0], C[:5, 1]), 3.810; ds = [x - lo, hi - x, z - zl, zh - z]; e_ = np.min(ds, 0) + .0012 * n1; side = np.argmin(ds, 0); run = np.where(side < 2, z, x)      # a woven border, from the days when it was somebody's good cloth
    band = lambda c, w: np.clip((w - np.abs(e_ - c)) / .0008 + .5, 0, 1); thr = np.clip(.62 + .9 * n2 + .5 * n0, .12, 1)
    put_(band(.0385, .0026) * thr * .62, '#7a3e2c'); put_(band(.0725, .0026) * thr * .62, '#7a3e2c'); put_(band(.0330, .0010) * thr * .5, '#8a7a4c'); put_(band(.0780, .0010) * thr * .5, '#8a7a4c')
    u = (run % .052) / .052 - .5; v = (e_ - .0555) / .026; dm = np.abs(np.abs(u) + np.abs(v) * .62 - .30); put_((np.abs(v) < .5) * np.clip((.055 - dm) / .02 + .5, 0, 1) * thr * .55, '#8a7a4c'); put_((np.abs(v) < .5) * np.clip((.045 - np.abs(np.abs(u) - .5)) / .02 + .5, 0, 1) * (np.abs(v) < .22) * thr * .5, '#7a3e2c')
    R = rng(91)
    for k in range(26):                                     # coins, pressed into the nap where he counts and where you do
        cx, cz = ((.36 + .10 * R.random(), 3.60 + .11 * R.random()) if k < 12 else (.29 + .20 * R.random(), 3.06 + .10 * R.random())); e = np.abs(np.hypot(x - cx, z - cz) - .0165); g = R.random() * 6.28; m *= 1 + (on * .30 * np.exp(-(e / .0011) ** 2) * np.clip(np.cos(np.arctan2(z - cz, x - cx) - g) + .35, 0, 1))[..., None]
    for k in range(9):                                      # his tally, in chalk, half rubbed out
        x0, z0 = .520 + .0115 * (k % 5 if k % 5 < 4 else 1.5) + .066 * (k // 5), 3.415; s = .42 if k % 5 == 4 else .06 * np.sin(k * 3); u = np.clip((z - z0) / .034, 0, 1); e = np.abs(x - x0 - (s * .10 if k % 5 == 4 else s * .034) * (u - .5)) + np.maximum(np.abs(z - z0 - .017) - .017, 0); put_(on * .50 * np.exp(-(e / .0016) ** 2) * np.clip(.7 + 1.4 * n2, 0, 1), '#b8b09c')
    for cx, cz, r in ((-.385, 3.575, .0065), (-.372, 3.592, .0040), (-.402, 3.560, .0030), (.02, 3.655, .0050), (.033, 3.648, .0030)): e = np.hypot(x - cx, z - cz) - r * (1 + .3 * n1); put_(on * .80 / (1 + np.exp(np.clip(e / .0007, -30, 30))), '#a89870'); m *= 1 - (on * .35 * np.exp(-(np.maximum(e, 0) / .0016) ** 2))[..., None]     # wax
    # the threads show where the folds have rubbed
    for v, c in ((x, -.372), (x, .004), (x, .379), (z, 3.235), (z, 3.505)): m *= 1 + (on * .30 * np.exp(-((v - c - .006 * n0) / .0045) ** 2) * np.clip(.3 + 1.6 * n1, 0, 1))[..., None]
    wd = 1 - np.clip(np.minimum(np.minimum(x - lo, hi - x), z - 2.99) / .004, 0, 1)
    for k in range(46):                                     # the boards: knives, nails, whatever was dragged over them
        x0 = (-.93 + .20 * R.random()) if R.random() < .5 else (.74 + .20 * R.random()); z0 = 2.96 + .85 * R.random(); g = (R.random() - .5) * 1.6; L = .02 + .07 * R.random(); u = (x - x0) * np.cos(g) + (z - z0) * np.sin(g); v = -(x - x0) * np.sin(g) + (z - z0) * np.cos(g); e = np.abs(v + .08 * u * u / L) + np.maximum(np.abs(u) - L / 2, 0); m *= 1 + (wd * (.55 if k % 3 else -.45) * np.exp(-(e / .0009) ** 2))[..., None]
    m *= 1 + (wd * .22 * np.clip(n1 + .2, -1, 1))[..., None]
    k = (ok & cov)[..., None]; lum = np.clip(im.mean(-1, keepdims=True) * 4.6 + .02, 0, 1); return np.where(k, np.clip(im * m, 0, 1) * (1 - a[..., None]) + col * lum, im)


def keepsakes(S):
    """what he has not put a price on: a key, a raven's feather, a tooth on a thread"""
    def at(px, a):
        q = P(px)[0]; c, s = np.cos(a), np.sin(a); g = np.linspace(-.05, .05, 9); X, Z = np.meshgrid(q[0] + g, q[1] + g); y = TOP + .0085 + float(np.max(rise(X.ravel(), Z.ravel()))); return lambda u, v, h=0: (q[0] + u * c - v * s, y + h, q[1] + u * s + v * c)
    k = at((506, 258), .5); r = [k(-.030 + .0105 * np.cos(t), .0085 * np.sin(t), .003) for t in np.linspace(0, 6.283, 15)]
    S.add(add([tube(r, .0021, 7), tube([k(-.0195, 0, .003), k(.030, 0, .003)], .0022, 7), tube([k(.028, 0, .003), k(.028, .0105, .003)], .0020, 6), tube([k(.0215, 0, .003), k(.0215, .0080, .003)], .0020, 6)]), 'iron', '#8a867c', '#6a4a30', shine=.35)
    f = at((752, 262), -.95); t = np.linspace(0, 1, 30); L = .135; bend = lambda u: .014 * np.sin(u * 2.2); V = lambda u: .0165 * np.sin(np.pi * np.clip(u, 0, 1) ** .62) ** .8
    for sgn, c1, c2 in ((1, '#12141c', '#0a0c12'), (-1, '#1b1f2b', '#10131c')):
        g = grid(lambda u, v: tuple(np.stack([np.asarray(f(L * (.16 + .84 * a) - .010 * b, sgn * b * V(a) * (1 - .16 * (np.sin(a * 61) > .86)) + bend(a), .0022 + .0030 * b * (1 - b) * 2 + .004 * a * a)) for a, b in zip(np.ravel(u), np.ravel(v))]).T), 60, 5); S.add(g, 'plain', c1, c2, (0, 0, 0), shine=.25, ink=.8)
    S.add(tube([f(L * u, bend((u - .16) / .84), .0036 + .004 * u * u) for u in t[:28]], .0009, 6), 'straw', '#4a4840', '#2c2a26', ink=.6)
    o = at((1092, 352), 1.9); S.add(tube([o(-.014, 0, .004), o(-.004, .001, .0045), o(.006, .004, .004), o(.015, .010, .003)], [.0052, .0050, .0036, .0008], 9), 'bone' if 'bone' in getattr(render, 'KINDS', ()) else 'plain', '#b4a684', '#7c6c4c', shine=.3)
    S.add(tube([o(-.013, -.005, .004), o(-.020, -.012, .001), o(-.030, -.010, .001), o(-.040, -.020, .001), o(-.052, -.012, .001), o(-.050, .004, .001), o(-.034, .008, .001), o(-.018, .007, .002), o(-.013, .005, .004)], .0010, 6), 'straw', '#6a4a34', '#4a3424', ink=.6)


def crumbs(S):
    keepsakes(S)
    R = rng(33); K, T_, W_ = [], [], []
    for k in range(30): c = (-.70 + .15 * R.random(), 3.70 + .10 * R.random()) if k < 22 else (-.45 + .5 * R.random(), 3.35 + .3 * R.random()); r = .0016 + .0028 * R.random(); K.append(ball(r, r * .7, r, 6).move(c[0], TOP + .012 + r * .4, c[1]))
    S.add(add(K), 'plain', '#a07c4a', '#7a5a32', (0, 0, 0), shine=.05, ink=.4)
    for k in range(9): x, z, g = -.6 + 1.25 * R.random(), 3.1 + .7 * R.random(), R.random() * 6.28; L = .012 + .02 * R.random(); T_.append(tube([(x, TOP + .012, z), (x + L * np.cos(g), TOP + .0135, z + L * np.sin(g)), (x + L * 1.3 * np.cos(g + .9), TOP + .012, z + L * 1.3 * np.sin(g + .9))], .0009, 5))
    S.add(add(T_), 'straw', '#6a6048', '#4a4232', ink=.5)


def cloth(S):
    o = tk.ragged(C0, .012, .0050, 23)
    S.add(tk.sheet(o, TOP + .003, .0042, rise, .012, 6, .004), 'cloth', '#1f2128', '#14151a', (0, 330, 0, .06), shine=.04)
    import shapely.geometry as sg
    y = lambda x, z: rise(x, z) + .0052; q = np.asarray(sg.Polygon(o).buffer(-.017).exterior.coords)[::-1]
    S.add(tk.stitches(q, TOP + .003, .011, .007, .0010, rise=y), 'straw', '#5a5548', '#3c3930', ink=.5)
    # darned, patched and burnt: what a cloth looks like that has lain on the ground of fifteen worlds
    for k, (px, w, h, a, c) in enumerate((((214, 746), 62, 52, 6, ('#2a2620', '#1e1b17')), ((1452, 690), 54, 66, -9, ('#271f25', '#1b161a')), ((846, 936), 88, 34, 3, ('#22282a', '#181c1e')))):
        z = P(px)[0]; s = CAM.scale((z[0], TOP, z[1])); w, h, a = w / s, h / s, np.radians(a); M = A([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
        R_ = tk.ragged([tuple(z + A(q) @ M) for q in ((-w, -h), (w, -h), (w, h), (-w, h))], .012, .0030, 50 + k); f = lambda x, z_: rise(x, z_) + .0012
        S.add(tk.sheet(R_, TOP + .005, .0022, f, .010, 60 + k, .001), 'cloth', *c, (0, 260, 0, .15), shine=.04)
        e = np.asarray(sg.Polygon(R_).buffer(-.004).exterior.coords)[::-1]; S.add(tk.stitches(e, TOP + .005, .008, .006, .0011, rise=lambda x, z_: f(x, z_) + .0026), 'straw', '#7a6c4c', '#5a4e36', ink=.5)
    r = rng(12); F = []                                      # its near hem has come undone into threads
    for k in range(70):
        x = -.72 + 1.45 * r.random(); z = 3.0 + .006 * np.sin(x * 20); l = .010 + .020 * r.random(); s = (r.random() - .5) * .014
        F.append(tube([(x, TOP + .006, z + .006), (x + s * .4, TOP + .005, z - l * .5), (x + s, TOP + .004, z - l)], .0011, 5))
    S.add(add(F), 'straw', '#4a463c', '#35322b', ink=.5)


# ================================================================== what grows and shrinks, and what words are written on
def put(b, id, at, s, ry=0):
    """one of the shared library's things, set into another"""
    o = kit.B(); kit.MODELS[id]['f'](o)
    for m, kind, c1, c2, p, k in o.parts:
        q = m.copy().rot('y', ry); q.V = q.V * s + A(at); q.T = m.T * .62; q.crease = m.crease; b.parts.append((q, kind, c1, c2, p, k))


def gold(b, x, y, z, n, rad, seed=1, r=.0165, bowl=0.0, sx=1.0):
    """n coins dropped one on another inside a round of radius rad"""
    import spoils
    R, th, g = rng(seed), .0034, .004; N = int(2 * (rad * max(sx, 1) + r * 2) / g) + 1; ax = (np.arange(N) - N // 2) * g; gx, gz = np.meshgrid(ax, ax, indexing='ij'); H = np.zeros((N, N))
    if bowl: H += bowl * np.clip(np.hypot(gx / sx, gz) / rad, 0, 1.2) ** 3
    D = [[], []]
    for k in range(n):
        best = None
        for t in range(6):
            a, q = R.random() * 6.2832, rad * np.sqrt(R.random()) * (.55 if k > n * .6 else 1.0); px, pz = np.cos(a) * q * sx, np.sin(a) * q; m = (gx - px) ** 2 + (gz - pz) ** 2 < (r * .92) ** 2
            if best is None or H[m].max() < best[0]: best = (H[m].max(), px, pz, m)
        _, px, pz, m = best; A_ = np.stack([gx[m] - px, gz[m] - pz, np.ones(m.sum())], 1); s = np.linalg.lstsq(A_, H[m], rcond=None)[0]; sl = np.clip(s[:2], -.35, .35) * .7; lift = np.max(H[m] - A_[:, 0] * sl[0] - A_[:, 1] * sl[1])
        nrm = A((-sl[0], 1, -sl[1])); nrm /= np.linalg.norm(nrm); ux = np.cross(nrm, (0, 0, 1)); ux /= np.linalg.norm(ux); uz = np.cross(ux, nrm); a = R.random() * 360
        for q, L in zip(spoils.coin(r, th, 40 + k), D): L.append(q.rot('y', a).place((x + px, y + lift, z + pz), ux, nrm, uz))
        H[m] = np.maximum(H[m], lift + A_[:, 0] * sl[0] + A_[:, 1] * sl[1] + th)
    if n: b.brass(add([q.one() for q in D[0]]), .06, ('#a87c2c', '#6c4e1c'), gloss=14, shine=.42); b.brass(add(D[1]), .06, ('#bd9040', '#7e6026'), gloss=14, shine=.42)


HEAPS = (0, 3, 7, 13, 21, 31, 44, 60, 80)
def purse(i):
    import spoils
    b = kit.B(); q = P(tuple(LAY['purse']))[0]; y = TOP + .013; put(b, 'purse_open', (q[0] - .057, y, q[1] + .004), .331, 8)
    gold(b, q[0] + .0534 + .0037 * i, y, q[1] - .002, HEAPS[i], .0175 + .0034 * i, 7, r=.0152, sx=1.22); return b


FILLS = (2, 5, 9, 14, 20, 27, 35, 44, 54)
def box_(i):
    """his own: an alms box with the lock broken off, bound in iron, its lid thrown back. What you pay lies in it"""
    b = kit.B(); q = P(tuple(LAY['box']))[0]; w, d, h, th = .080, .056, .054, .008; y = TOP + .013; W = ('#3f3026', '#2a211b'); n0 = 0
    T = lambda m: m.rot('y', -14).move(q[0], 0, q[1]); I = []
    bx = [box(-w, w, y, y + h, -d, -d + th, .003, (8, 3, 1), .0018, 3), box(-w, w, y, y + h, d - th, d, .003, (8, 3, 1), .0018, 4), box(-w, -w + th, y, y + h, -d + th, d - th, .003, (1, 3, 6), .0018, 5, long='z'), box(w - th, w, y, y + h, -d + th, d - th, .003, (1, 3, 6), .0018, 6, long='z')]
    b.wood(T(add(bx)), W, 1.2, .35); L = lambda m: T(m.rot('x', -34).move(0, y + h + .002, d - .002)); b.wood(L(box(-w - .002, w + .002, 0, .012, 0, 2 * d, .003, (8, 1, 6), .0018, 8)), W, 1.2, .35)
    for x in (-.048, .048): I += [T(box(x - .009, x + .009, y - .001, y + h + .002, -d - .004, -d, .001)), L(box(x - .009, x + .009, -.004, .016, -.002, 2 * d + .003, .001)), T(box(x - .009, x + .009, y + h, y + h + .003, -d - .003, -d + th + .002, .001))] + [T(ball(.0036, .0036, .0024, 8).move(x, y + v, -d - .005)) for v in (.010, .028, .046)]
    for s in (-1, 1):
        for z in (-d, d): I.append(T(box(s * w - .006, s * w + .006, y - .001, y + h + .0025, z - .006, z + .006, .0015)))
    I += [T(box(-.015, .015, y + .016, y + .044, -d - .006, -d, .002))]; b.iron(add(I), .45, ('#4c5058', '#5a3826'), .3); b.paint(T(add([box(-.011, .008, y + .022, y + .040, -d - .0075, -d - .0058, .0003).rot('z', 0)])), '#060505')       # where the lock was
    b.paint(T(box(-w + th, w - th, y + .004, y + .006, -d + th, d - th, .0005)), '#08080a', ink=0); lv = .012 + .0024 * i; b.cloth(T(box(-w + th, w - th, y + .005, y + lv, -d + th, d - th, .004, (4, 1, 4), .002, 5)), ('#1a1a20', '#101014')); gold(b, q[0], y + lv, q[1], FILLS[i], .034, 21, sx=1.35); return b


def anvil():
    """a field anvil, small enough to carry, and the hammer that goes with it"""
    b = kit.B(); q = P(tuple(LAY['upgrade']['at']))[0]; y = TOP + .013; T = lambda m: m.rot('y', 164).move(q[0], y, q[1]); c = ('#3e424c', '#3e2a1e')
    b.iron(T(add([box(-.052, .052, 0, .015, -.034, .034, .005, (3, 1, 2), .001, 1), box(-.030, .030, .013, .042, -.019, .019, .008, (2, 2, 2), .001, 2), box(-.052, .044, .040, .064, -.023, .023, .004, (4, 1, 2), .001, 3), tube([(.040, .053, 0), (.070, .055, 0), (.108, .062, 0)], [.021, .015, .003], 14)])), .10, c, .5)
    b.iron(T(box(-.050, .042, .0635, .0655, -.021, .021, .0006)), .05, ('#6a6f7a', '#4e3424'), .4); b.paint(T(box(-.044, -.034, .065, .0662, -.005, .005, .0002)), '#0a0908')
    H = lambda m: m.rot('y', 32).move(q[0] + .012, y + .076, q[1] - .004); b.wood(H(tube([(-.105, -.004, 0), (-.03, 0, 0), (.036, 0, 0)], [.0068, .0056, .0062], 9)), ('#8a6a44', '#5c452a'), 2, .7)
    b.iron(H(add([box(.024, .046, -.011, .011, -.030, .012, .003), box(.027, .043, -.009, .009, -.046, -.028, .004)])), .05, ('#4c505a', '#402a1e'), .5); return b


SCR = {'find': (166, 50, 2), 'find2': (142, 50, 2), 'supply': (134, 54, 3), 'strip': (152, 26, 3), 'price': (86, 30, 4), 'line': (186, 31, 3), 'sum': (102, 40, 1), 'wide': (124, 48, 2)}
def scrap(name, i):
    """a torn slip of rag paper to write on, at the size it is shown"""
    w, h, _ = SCR[name]; b = kit.B(); at = A((800, 560)); r = rng(700 + 13 * i + sum(map(ord, name))); e = lambda: (r.random() - .5) * 3.2
    ol = [(-w / 2 + e(), -h / 2 + e())] + [(-w / 2 + w * k / 6, -h / 2 + e()) for k in range(1, 6)] + [(w / 2 + e(), -h / 2 + e()), (w / 2 + e(), 0), (w / 2 + e(), h / 2 + e())] + [(w / 2 - w * k / 6, h / 2 + e()) for k in range(1, 6)] + [(-w / 2 + e(), h / 2 + e()), (-w / 2 + e(), 0)]
    o = tk.ragged(P(*[tuple(at + A(q)) for q in ol], y=TOP + .013), .007, .0010, int(r.integers(1e6))); f = lambda x, z: .0014 * (1 + geo.fbm(np.stack([x * 13, z * 13, 0 * x + i], -1), 5, 2))
    b.add(tk.sheet(o, TOP + .0135, .0010, f, .008, i, .0022), 'hide', '#cdba8e', '#a68f62', shine=.04, ink=.85); return b


THINGS = {**{'purse_%d' % i: (lambda i=i: purse(i)) for i in range(9)}, **{'box_%d' % i: (lambda i=i: box_(i)) for i in range(9)}, 'anvil': anvil, **{'%s_%d' % (n, i): (lambda n=n, i=i: scrap(n, i)) for n in SCR for i in range(SCR[n][2])}}


def lay_all(b, S):
    for m, kind, c1, c2, p, k in b.parts: S.add(m, kind, c1, c2, p, **k)


def main(a):
    from PIL import Image
    n = lambda im: (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8); INKC = (render.INK * 255).astype(np.uint8); os.makedirs(OUT, exist_ok=True); W = LAY['wide']; win = (W[0], W[1], W[0] + W[2], W[1] + W[3])
    if a[0] == 'look':
        S = scene(); boards(S); cloth(S); crumbs(S)
        sc = float(a[2]) if len(a) > 2 else .6; w = tuple(map(float, a[3:7])) if len(a) > 6 else (0, 0, 1600, 1000); im = S.shot(sc, w, spp=1.0); im = wear(im, np.asarray(S.g['oid']) >= 0, CAM, w, sc); Image.fromarray(n(im)).save(a[1], quality=93)
    elif a[0] == 'still':
        S = scene(); boards(S); cloth(S); crumbs(S); im = S.shot(2.4, win, spp=1.5); im = n(wear(im, np.asarray(S.g['oid']) >= 0, CAM, win, 2.4)); cov = np.asarray(S.g['oid']) >= 0; ink = np.asarray(S.inkA); al = np.where(cov, 1., ink); Image.fromarray(np.dstack([np.where(cov[..., None], im, INKC), n(al)])).save(os.path.join(OUT, 'table.webp'), quality=90, method=6); print('still', im.shape)
    elif a[0] == 'arrive':         # the same table, as you come up to it
        S = scene(); S.cam = tc.Cam(**LAY['room']); S.expo *= 1.4; boards(S); cloth(S); crumbs(S); w = LAY['arrive']; win = (w[0], w[1], w[0] + w[2], w[1] + w[3]); im = S.shot(2.4, win, spp=1.5); im = n(wear(im, np.asarray(S.g['oid']) >= 0, S.cam, win, 2.4)); cov = np.asarray(S.g['oid']) >= 0; ink = np.asarray(S.inkA); Image.fromarray(np.dstack([np.where(cov[..., None], im, INKC), n(np.where(cov, 1., ink))])).save(os.path.join(OUT, 'arrive.webp'), quality=90, method=6); print('arrive', im.shape)
    elif a[0] == 'light':          # how the lamps light a white card anywhere on the table (scripts/card_lie.gd)
        S = scene(); m = grid(lambda u, v: (-2.2 + 4.4 * u, 0 * u + TOP + .014, 2.2 + 2.6 * v), 2, 2); m.T = m.V[:, [0, 2, 1]].copy(); S.add(m, 'plain', '#ffffff', '#ffffff', (0, 0, 0), shine=0, ink=0); im = S.shot(.1, win, spp=3.0, hatch=0); import cv2; Image.fromarray(n(cv2.GaussianBlur(np.asarray(im, np.float32), (0, 0), 3))).save(os.path.join(OUT, 'light.png')); print('light', im.shape, im.mean((0, 1)))
    elif a[0] == 'things':
        import shoot
        if len(a) == 2 and a[1] in ('room', 'mid'):      # the heaps, the box and the anvil from the camera's other places
            T = {k: f for k, f in THINGS.items() if k.startswith(('purse_', 'box_', 'anvil'))}; J = dict(LAY, camera=LAY[a[1]]); D = os.path.join(OUT, 'items'); shoot.things(J, T, D, px=2.4 if a[1] == 'room' else 1.7); [os.replace(os.path.join(D, 'things' + e), os.path.join(D, a[1] + '_things' + e)) for e in ('.webp', '_s.webp', '.json')]; return
        T = {k: f for k, f in THINGS.items() if len(a) == 1 or any(k.startswith(q) for q in a[1:])}; shoot.things(LAY, T, OUT if len(a) == 1 else a.pop())


if __name__ == '__main__': main(sys.argv[1:])
