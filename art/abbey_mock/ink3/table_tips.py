"""The Tips book, open in a fight (2026-12-30; the game's side: scripts/tips_book.gd). The copy Brother Lucan sends along: smaller than his Codex, in plain dark calf, thumbed at the corners. It lies on the
lid of the company's chest, by a lantern that stands off to the left. A leather tongue at the fore-edge for each of its parts. The game writes the pages; nets for that go beside the picture.
    python3 table_tips.py look out.jpg [scale] [x0 y0 x1 y1]     a draft
    python3 table_tips.py still | nets                           book.webp (tongues as they rest), open.webp (each drawn out and dyed: the game shows one), laid.json, into assets/art/ui/tips"""
import json, os, sys
import numpy as np
from base import *
import render, geo, props as pr
import table_cam as tc, table_kit as tk, table_book as tb
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../tools/art/items3d'))
import kit
OUT = os.path.join(HERE, '../../../assets/art/ui/tips')
PAGE = dict(L=(104, 112, 612, 760), R=(728, 112, 612, 760)); GX = 722; TABS = 6; TAB = dict(x=1338, y=150, step=106, h=74, w=150, on=166)
PPM = 2000.; WP, HP = 616 / PPM, 768 / PPM
from scipy.optimize import least_squares
_mk = lambda p: tc.Cam(cx=(800 - GX) / PPM, cz=p[0], E=p[1], ph=1.47, FL=1900)
_e = lambda p: [_mk(p).stage(A((0., .034, HP / 2)))[1] - 112, _mk(p).stage(A((0., .034, -HP / 2)))[1] - 874]
CAM = _mk(least_squares(_e, [-.1, 1.0]).x)
P = lambda *q, y=0.0: tk.lay(CAM, q, y)
BK = tb.Open(WP, HP, .024, .024, bt=.0055, sq=.0095, seed=9); O = (0, .012, 0)
WIN = (-400, -125, 2000, 1125)


class Sc(tc.TableScene):
    def build(s): render.Scene.build(s)


def lid(S):
    """what it lies on: the lid of the company's own chest, five oak boards bound with two iron straps, carried down fifteen stairs and set on every one of them"""
    R = rng(41); r = rng(5); n = 7; z = np.linspace(-.80, .80, n + 1); T = [box(-1.30 + .01 * R.random(), 1.34 - .01 * R.random(), -.045, -.0005 + .0016 * (R.random() - .5), z[k] + .0016, z[k + 1] - .0016, .006, (70, 1, 9), .0030, int(R.integers(1e6)), 5) for k in range(n)]
    m = add(T)
    for k in range(46): c = (-1.25 + 2.5 * r.random(), -.76 + 1.52 * r.random()); d = np.hypot((m.V[:, 0] - c[0]) * .5, m.V[:, 2] - c[1]); m.V[:, 1] -= .0018 * np.exp(-(d / .012) ** 2) * (m.V[:, 1] > -.02)
    pr.wood(S, m, ('#5a4130', '#3d2b20'), .38, .9, worn=.08, shine=.02); I = []
    for x in (-.86, .995):
        I.append(box(x - .026, x + .026, -.002, .0045, -.80, .80, .003, (3, 1, 60), .0012, 9, 5, long='z')); I += [ball(.0078, .0042, .0078, 10).move(x + (R.random() - .5) * .012, .0050, q) for q in np.linspace(-.72, .72, 11)]
    S.add(add(I), 'iron', '#4a4c52', '#3a3230', shine=.12, ink=.8)


def tongue(k, on=False):
    """as Lucan makes them for the Codex: a leaf's own tongue of leather, its root under the page"""
    b = kit.B(); y = TAB['y'] + k * TAB['step']; h = TAB['h']; w = TAB['on'] if on else TAB['w'] - 4 * (k % 2); x = TAB['x'] - 40; w = w + 28; n0 = float(BK.page(1, .99, .5)[1]) + O[1] - .0062; LE = ('#7a2a1c', '#6e2419') if on else ('#5c3c28', '#543624')
    lay = lambda *q: tk.lay(CAM, q, n0); e = float(lay((x, y))[0, 0]); dens = lambda *q: lay(*[tuple(np.array(q[i]) * (1 - t) + np.array(q[(i + 1) % len(q)]) * t) for i in range(len(q)) for t in np.linspace(0, 1, 7)[:-1]]); r_ = lambda a, c: n0 - .10 * np.clip(np.abs(a - e) - .034, 0, None) + .0007 * np.sin(c * 90 + k)
    o = tk.ragged(dens((x, y + 1), (x + w - 12, y + 1), (x + w - 2, y + 11), (x + w, y + h * .5), (x + w - 2, y + h - 11), (x + w - 12, y + h - 1), (x, y + h - 1)), 0.0036, .0006, 11 + k); m = tk.sheet(o, 0.0, .0028, r_, .008, 7 + k, .0008); m.T = m.V * 1.0 + (3.7 * k + 1.3, 0, 5.1 * k + (2.2 if k == 2 else 0)); b.add(m, 'hidebare', *LE, shine=.05)
    j = 8; m = lay((x + 30, y + j), (x + w - 20, y + j), (x + w - 14, y + h * .5), (x + w - 20, y + h - j), (x + 30, y + h - j)); c = np.concatenate([np.linspace(m[i], m[i + 1], 9) for i in range(4)])
    n = len(c); Q = [tube(np.stack([c[i:i + 2, 0], r_(c[i:i + 2, 0], c[i:i + 2, 1]) + .0032, c[i:i + 2, 1]], 1) * 1.0, .0009, 5) for i in range(0, n - 1, 2)]; b.add(add(Q), 'straw', '#b48a52', '#7a5a30', ink=.2, shine=.2)
    return b


def odds(S):
    """what lies beside it: a goose quill, stripped where the fingers hold it, its vane split in a few places, the nib cut and black"""
    q = P((1556, 984), y=.012)[0]; a = np.radians(97); c, s = np.cos(a), np.sin(a); L = .108; R = rng(4); cut = np.sort(R.uniform(.35, .97, 5)); depth = R.uniform(.15, .5, 5)
    bend = lambda u: .013 * np.sin(u * 2.4); f = lambda u, v, h: (q[0] + u * c - v * s, .0055 + h, q[1] + u * s + v * c)
    def V(i, g): w = .0135 * np.sin(np.pi * np.clip((i - .0) / 1.0, 0, 1) ** .55) ** .7 * (1. if g > 0 else .62); return w * (1 - sum(d * np.exp(-((i - k) / .010) ** 2) for k, d in zip(cut + (.03 if g < 0 else 0), depth)))
    for g, c1, c2 in ((1, '#9c917a', '#7c705a'), (-1, '#b0a58c', '#8c806a')):
        m = grid(lambda u, v: tuple(np.stack([np.asarray(f(L * (.34 + .66 * i) - .016 * w, g * w * V(i, g) + bend(.34 + .66 * i), .002 + .004 * w * (1 - w))) for i, w in zip(np.ravel(u), np.ravel(v))]).T), 90, 5); S.add(m, 'plain', c1, c2, (0, 0, 0), shine=.03, ink=.8)
        B = []
        for i in np.linspace(.08, .95, 34): w = np.linspace(.08, .92, 5); B.append(tube(np.array([f(L * (.34 + .66 * i) - .016 * k, g * k * V(i, g) + bend(.34 + .66 * i), .0050) for k in w]), .00028, 3))
        S.add(add(B), 'plain', '#4a4030', ink=0, shine=0, shadow=False)
    t = np.linspace(0, .97, 30); S.add(tube(np.array([f(L * u, bend(u), .0040) for u in t]), np.interp(t, [0, .06, .3, 1], [.0012, .0024, .0022, .0008]), 8), 'straw', '#c4b48a', '#86764f', ink=.8)
    S.add(tube(np.array([f(L * u, bend(u), .0040) for u in np.linspace(-.035, .035, 7)]), np.linspace(.0004, .0021, 7), 7), 'plain', '#1a120c', ink=.6)


def ribbon(S):
    """the silk that marks the place: out of the gutter, over the foot of the leaves, and down on the oak in one bend"""
    q = smooth_path([(.0015, .0245, -HP * .30), (.0022, .0250, -HP * .46), (.004, .0238, -HP * .5 - .004), (.008, .0150, -HP * .5 - .014), (.013, .0085, -HP * .5 - .026), (.019, .0078, -HP * .5 - .042), (.018, .0078, -HP * .5 - .058)], 8); n = len(q); w = .0046; d = np.gradient(q, axis=0); s_ = np.stack([-d[:, 2], 0 * d[:, 0], d[:, 0]], 1); s_ /= np.linalg.norm(s_, axis=1, keepdims=True); V = np.concatenate([q - s_ * w, q + s_ * w]); V[[n - 1], 2] -= .004; i = np.arange(n - 1)
    S.add(thick(Mesh(V, np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]), crease=-1), .0008), 'cloth', '#86241e', '#4a1412', (0, 900, 0, .1), ink=.7, shine=.10)


def shoes(S):
    """iron at the four corners, blackened, each held by three nails: brass is for the book that stays at home"""
    x1 = .024 * .75 + WP + .0095; z1 = HP / 2 + .0095; I = []
    for d in (-1, 1):
        for z in (-1, 1):
            q = [(d * (x1 + .0014), z * (z1 + .0014)), (d * (x1 - .040), z * (z1 + .0014)), (d * (x1 - .034), z * (z1 - .008)), (d * (x1 - .008), z * (z1 - .034)), (d * (x1 + .0014), z * (z1 - .040))]
            q = q if d * z > 0 else q[::-1]; I.append(plate(q[::-1], .0070, .0006).place((0, .0125, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0))); I += [ball(.0024, .0016, .0024, 8).move(d * (x1 - a), .0190, z * (z1 - b)) for a, b in ((.006, .006), (.028, .004), (.004, .028))]
    S.add(add(I), 'iron', '#565a62', '#3c3a3c', shine=.18, ink=.7)


def build(on=None):
    S = Sc(CAM, 7)
    for p, c, k, r in (((-.70, .56, .42), '#ffc08a', 1.36, .12), ((.85, .8, -.55), '#93a6bb', .30, .30), ((-.05, 1.3, -.30), '#ffe6c4', .50, .30)): S.lamp(p, c, k, r, 8, .4)
    S.amb, S.expo, S.vig, S.focus = (.062, .058, .054), 1.46, .80, (-.02, 0.)
    lid(S); odds(S)
    class Q:
        def add(s, m, kind, *a, **k):
            if kind == 'hide': kind, a = 'sheet', (a[0], a[1], (0, 0, 0, .45)); k = dict(k, shine=0, ink=.5)
            if kind == 'leather': a = (a[0], tb.geo_mix(a[0], '#120a06', .16), *a[2:]); k = dict(k, shine=.06)
            S.add(m, kind, *a, **k)
    BK.put(Q(), O, c='#3c2418', page=('#aca38b', '#8c8066'), brass=False, ribbon=None, clasps=False, rules=None, layers=10)
    shoes(S); ribbon(S)
    for k in range(TABS):
        b = tongue(k, on == 'all')
        for m, kind, c1, c2, p, q in b.parts: S.add(m, 'plain' if kind == 'hidebare' else kind, c1, c2, p, **q)      # plain: the leather's own creases read as stains at this size
    return S


def shot(on, sc, win, spp=1.0): return (np.clip(build(on).shot(sc, win, spp=spp), 0, 1) * 255 + .5).astype(np.uint8)


def nets():
    o = []
    for k, d in (('L', -1), ('R', 1)):
        x, y, w, h = PAGE[k]; m = 20; X, Y = np.meshgrid(np.linspace(x, x + w, 25), np.linspace(y, y + h, 13)); u = np.abs(X - GX) / 616; v = 1 - (Y - 108) / 768
        a, b, c = BK.page(d, np.clip(u, .004, 1.02), v, .0014); p = CAM.stage(np.stack([a + O[0], b + O[1], c + O[2]], -1)); o.append(dict(flat=[x, y, w, h], n=[24, 12], p=np.round(p.reshape(-1), 1).tolist()))
    return o


if __name__ == '__main__':
    import cv2; a = sys.argv[1:]
    if a[0] == 'look':
        sc = float(a[2]) if len(a) > 2 else 1.; win = tuple(float(v) for v in a[3:7]) if len(a) > 6 else (0, 0, 1600, 1000); im = shot('all' if 'on' in a else None, sc, win); cv2.imwrite(a[1], im[..., :3][..., ::-1])
    elif a[0] == 'nets': os.makedirs(OUT, exist_ok=True); json.dump(dict(c=nets(), tabs=TAB), open(OUT + '/laid.json', 'w'), separators=(',', ':'))
    else:
        from PIL import Image
        Image.fromarray(shot(None, 2., WIN, 2.)[..., :3]).save(OUT + '/book.webp', quality=92, method=6)
        w = (1300, 120, 1540, 120 + TAB['step'] * TABS + 20); im = shot('all', 2., WIN, 2.)      # the whole table again, so that its light falls the same; then no more of it than each tongue and its shadow, let out softly at the edges
        x, y = [int(round((w[i] - WIN[i]) * 2)) for i in (0, 1)]; im = im[y:y + int((w[3] - w[1]) * 2), x:x + int((w[2] - w[0]) * 2), :3]; H, W_ = im.shape[:2]; Y, X = np.mgrid[0:H, 0:W_] / 2. + .25; X += w[0]; Y += w[1]; al = np.zeros((H, W_))
        for k in range(TABS):
            t = TAB['y'] + k * TAB['step']; ram = lambda d, f: np.clip(d / f, 0, 1); al = np.maximum(al, ram(Y - (t - 9), 7) * ram(t + 87 - Y, 11) * ram(X - (TAB['x'] - 19), 5) * ram(TAB['x'] - 20 + 184 - X, 9))
        Image.fromarray(np.dstack([im, (al * 255 + .5).astype(np.uint8)])).save(OUT + '/open.webp', quality=92, method=6, exact=True)
