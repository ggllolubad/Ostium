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
X0, X1, Z0, Z1 = -.93, .94, 2.955, 3.83                    # the boards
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
C0 = [(-.735, 3.01), (-.36, 2.992), (.02, 3.004), (.40, 2.990), (.745, 3.012), (.758, 3.30), (.742, 3.60), (.752, 3.90), (.35, 3.92), (-.1, 3.91), (-.5, 3.925), (-.748, 3.90), (-.738, 3.55), (-.752, 3.28)]
def rise(x, z):
    q = np.stack([x, z, 0 * x], -1)
    h = .0050 * (1 + geo.fbm(q * (5, 7, 1), 8, 2)) + .0016 * (1 + geo.fbm(q * (16, 5, 1), 3, 2))
    for a, w, k in ((-.372, .0080, .0085), (.004, .0080, .0100), (.379, .0080, .0080)): h = h + k * np.exp(-((x - a - .006 * np.sin(z * 9)) / w) ** 2)
    for a, w, k in ((3.235, .0080, .0070), (3.505, .0080, .0085)): h = h + k * np.exp(-((z - a - .005 * np.sin(x * 7)) / w) ** 2)
    far_ = np.clip((z - 3.70) / .16, 0, 1)                  # toward him it is no longer laid out: it goes up into what he wears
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
    b = kit.B(); q = P(tuple(LAY['purse']))[0]; y = TOP + .013; put(b, 'purse_open', (q[0] - .062, y, q[1] + .004), .40, 8)
    gold(b, q[0] + .062 + .004 * i, y, q[1] - .004, HEAPS[i], .020 + .0045 * i, 7, sx=1.18); return b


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


SCR = {'find': (166, 50, 2), 'find2': (142, 50, 2), 'supply': (134, 54, 3), 'strip': (152, 26, 3), 'price': (86, 30, 4), 'line': (186, 31, 3), 'purse': (102, 40, 1), 'wide': (124, 48, 2)}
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
        S = scene(); boards(S); cloth(S)
        for f in (purse(5), box_(3), anvil()): lay_all(f, S)
        sc = float(a[2]) if len(a) > 2 else .6; w = tuple(map(float, a[3:7])) if len(a) > 6 else (0, 0, 1600, 1000); im = S.shot(sc, w, spp=1.0); Image.fromarray(n(im)).save(a[1], quality=93)
    elif a[0] == 'still':
        S = scene(); boards(S); cloth(S); im = n(S.shot(2.4, win, spp=1.5)); cov = np.asarray(S.g['oid']) >= 0; ink = np.asarray(S.inkA); al = np.where(cov, 1., ink); Image.fromarray(np.dstack([np.where(cov[..., None], im, INKC), n(al)])).save(os.path.join(OUT, 'table.webp'), quality=90, method=6); print('still', im.shape)
    elif a[0] == 'light':          # how the lamps light a white card anywhere on the table (scripts/card_lie.gd)
        S = scene(); m = grid(lambda u, v: (-2.2 + 4.4 * u, 0 * u + TOP + .014, 2.2 + 2.6 * v), 2, 2); m.T = m.V[:, [0, 2, 1]].copy(); S.add(m, 'plain', '#ffffff', '#ffffff', (0, 0, 0), shine=0, ink=0); im = S.shot(.1, win, spp=3.0, hatch=0); import cv2; Image.fromarray(n(cv2.GaussianBlur(np.asarray(im, np.float32), (0, 0), 3))).save(os.path.join(OUT, 'light.png')); print('light', im.shape, im.mean((0, 1)))
    elif a[0] == 'things':
        import shoot
        T = {k: f for k, f in THINGS.items() if len(a) == 1 or any(k.startswith(q) for q in a[1:])}; shoot.things(LAY, T, OUT if len(a) == 1 else a.pop())


if __name__ == '__main__': main(sys.argv[1:])
