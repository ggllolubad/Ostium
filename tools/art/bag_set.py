"""What only the company's belongings need (scripts/bag_view.gd), beside what tools/art/camp_set.py draws for camp and inventory both: the belt with one to five loops, the dark cloth the relics lie on,
candles and coins as the eye at the fire sees them, and an empty place sewn on a hero's cloth.
    python3 tools/art/bag_set.py [--px 2.0] [--out dir] [names]        nothing named: all
Same cameras, same light as camp_set.py. Stage px are the scene's own (the inventory shows everything 85 higher, CampScene.lift). Writes into assets/art/camp/set/: bag_*.webp, far_light.webp, far_coins_gold.webp,
far_nothing.webp and their shadows, and bag.json, which bag_view.gd lays beside set.json."""
import json, os, sys
import numpy as np
from multiprocessing import get_context
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import camp_set as cs
from camp_set import A, tk, kit, tube, model, geo, shoot, OUT, PX, FAR, LIGHT, scene, cut_out, crop, save, rise
UP = 85


def lay(S, q, y=0.0): return tk.lay(S.cam, [(a, b + UP) for a, b in q], y)


def belt(n, x0=84, y=780, cell=88, u=.80):
    """a broad strap with n loops sewn on: a flask is thrust under each. Its buckle at the left, its tongue at the right; holes, stitches, a crease where it has been worn"""
    S = scene(FAR, LIGHT); T = .012; w = n * cell; v = cell / 78; g = lambda a, c: .0016 * (1 + geo.fbm(np.stack([a * 12, c * 12, 0 * a], -1), 3, 2)) + .006 * np.exp(-((a - x_[0]) / .02) ** 2)
    mid = lay(S, [(x0 + w + 2, y)]); x_ = (float(np.asarray(mid)[0][0]),)
    q = lay(S, [(x0 - 14 * v, y - 24 * u), (x0 + w + 20 * v, y - 26 * u), (x0 + w + 38 * v, y), (x0 + w + 20 * v, y + 24 * u), (x0 - 14 * v, y + 26 * u)])
    S.add(tk.sheet(tk.ragged(q, .012, .0012, 5), T, .006, g, .009, 4, .003), 'leather', '#75492a', '#472a18', shine=.26)
    for s in (-1, 1): e = lay(S, [(x0 - 10 * v, y + s * 19 * u), (x0 + w + 18 * v, y + s * 19 * u)]); S.add(tk.stitches(A(e), T + .009, .013, .009, .0012, rise=g), 'straw', '#a58d5c', '#6a5836', ink=.3)
    for i in range(n):
        cx = x0 + (i + .5) * cell; q = lay(S, [(cx - 27 * v, y - 37 * u), (cx + 27 * v, y - 37 * u), (cx + 27 * v, y + 37 * u), (cx - 27 * v, y + 37 * u)])
        S.add(tk.sheet(tk.ragged(q, .010, .001, 7 + i), T + .009, .004, lambda a, c: 0 * a + .001, .008, 5, .0025), 'leather', '#3f2616', '#2b1a10', shine=.14); m = q.mean(0); r = q * .88 + m * .12
        S.add(tk.stitches(np.concatenate([r, r[:1]]), T + .015, .012, .008, .0011), 'straw', '#8d774c', '#5a4a2c', ink=.3)
    b = kit.B(); P = lambda *z: lay(S, z); q = P((x0 - 40 * v, y - 29 * u), (x0 - 8 * v, y - 29 * u), (x0 - 8 * v, y + 29 * u), (x0 - 40 * v, y + 29 * u)); b.brass(tube([(z[0], T + .012, z[1]) for z in q], .0052, 8, closed=True), .15)
    q = P((x0 - 10 * v, y), (x0 - 42 * v, y + 2 * u)); b.iron(tube([(q[0][0], T + .016, q[0][1]), (q[1][0], T + .020, q[1][1])], .0036, 7), .2)
    for i in range(3): q = P((x0 + w + (4 + 9 * i) * v, y)); b.dark(cs.ball(.0042, .0016, .0042, 9).move(q[0][0], T + .0085, q[0][1]))
    for m, kind, c1, c2, p, k in b.parts: k = dict(k); k.pop('shadow', None); S.add(m, kind, c1, c2, p, **k) if p is not None else S.add(m, kind, c1, c2, **k)
    return S


def relics():
    """the dark cloth the relics lie on"""
    S = scene(FAR, LIGHT); g = lambda a, b: rise(a, b) * .8 + .002; q = lay(S, [(1214, 742), (1566, 740), (1590, 944), (1218, 946)])
    S.add(tk.sheet(tk.ragged(q, .02, .004, 51), .019, .004, g, .02, 8, .005), 'cloth', '#3a3340', '#241f2a', (0, 620, .2, .06), shine=.02); m = q.mean(0); P = q * .955 + m * .045
    S.add(tk.stitches(np.concatenate([P, P[:1]]), .0235, .014, .012, .0015, rise=g), 'straw', '#8d7a58', '#5a4c34', ink=.3); return S


FLATS = {**{'bag_belt_%d' % n: (lambda n=n, c=c: belt(n, cell=c), (20, 720, 470, 850)) for n, c in ((1, 88), (2, 88), (3, 88), (4, 74), (5, 64))}, 'bag_relics': (relics, (1190, 715, 1610, 975))}
SPOTS = {'satchel_full': (800, 641, .33, 0), 'light': (100, 870, .20, -10), 'coins_gold': (400, 955, .085, 0), 'nothing': (800, 580, .0, 0)}


@model('light_bag', turn=20)
def _l(b): kit.MODELS['light_2']['f'](b)


@model('satchel_full', turn=-10)
def _full(b):
    """the open satchel with things in it: a rolled shirt, a coil of rope and a bottle's neck look over its edge"""
    kit.MODELS['satchel']['f'](b); r = cs.roughen; sp = cs.smooth_path
    m = tube(sp([(-.115, .150, .020), (-.030, .172, .010), (.052, .158, .022)], 8), .036, 16); r(m, .006, 24, 3); b.cloth(m, ('#a8987a', '#75674c'))
    for x in (-.075, .005): t = np.linspace(0, 2 * np.pi, 22); b.cord(tube([(x, .162 + .012 * (x > 0) + np.cos(q) * .038, .014 + np.sin(q) * .038) for q in t], .0036, 6), ('#5a3a22', '#38220f'))
    t = np.linspace(0, 4.2 * 2 * np.pi, 120); b.cord(tube(np.stack([.098 + np.cos(t) * .034, .158 + .010 * np.sin(t * .5) + t * .0009, .016 + np.sin(t) * .026], 1), .0072, 7), ('#a88c58', '#6e5834'))


def flat(k):
    f, w = FLATS[k]; win = (w[0], w[1] + UP, w[2], w[3] + UP); p, r = crop(cut_out(f(), PX, win), win, PX); save(p, k + '.webp', 92); print(k, r, flush=True); return k, r


def spot(k):
    x, y, m, t = SPOTS[k]; y += UP
    if k == 'nothing':      # a line of stitches in the cloth, as wide as a thing
        S = scene(FAR, LIGHT); a = np.linspace(0, 2 * np.pi, 70)[:-1]; q = tk.lay(S.cam, [(x + np.sign(np.cos(v)) * abs(np.cos(v)) ** .75 * 60, y + np.sign(np.sin(v)) * abs(np.sin(v)) ** .75 * 40) for v in a], 0.0)
        S.add(tk.stitches(np.concatenate([q, q[:1]]), .004, .017, .012, .0022), 'straw', '#d8c593', '#a08a5a', ink=.25); win = (x - 80, y - 60, x + 80, y + 60); p, r = crop(cut_out(S, PX, win), win, PX); save(p, 'far_nothing.webp', 92)
        Image.new('RGB', (8, 8), (0, 0, 0)).save(os.path.join(OUT, 'far_nothing_s.webp')); return 'far_nothing', dict(o=[round(r[0] - x, 2), round(r[1] - y, 2)], w=r[2:], so=[-4, -4], sw=[8, 8], at=[x, y])
    J = dict(camera=FAR, light=LIGHT); im, sh, w = shoot.quiet(shoot.shoot, J, 'light_bag' if k == 'light' else k, dict(at=[x, y], y=.016, m=m, tilt=t, ground=['plain', '#8a7a66', None, [0, 0, 0]]), 2.4 * PX / 2); n = 'far_' + k
    save(im, n + '.webp', 92); Image.fromarray(sh, 'RGB').save(os.path.join(OUT, n + '_s.webp'), quality=88, method=5); print(n, w['w'], flush=True); return n, dict({q: w[q] for q in ('o', 'w', 'so', 'sw')}, at=[x, y])


def crumbs():
    """above the far edge of the ground a shadow picture holds specks (rays that missed it): they hung in the air over lantern, satchel and skull. Wiped, in every shadow of the set; the shadow proper is left as it is"""
    import glob
    for f in sorted(glob.glob(os.path.join(OUT, '*_s.webp'))):
        a = np.asarray(Image.open(f).convert('RGB')); d = 255 - a[..., 0].astype(int); n = (d > 14).sum(1); mid = int((d * np.arange(len(d))[:, None]).sum() / max(d.sum(), 1)); y = int(np.argmax(np.where(np.arange(len(d)) >= mid - 8, n, 0)))
        while y > 2 and not (n[y - 3:y] < 4).all(): y -= 1
        if y <= 3 or (d[:y] > 45).sum() < 6: continue      # a soft edge is no speck
        b = a.copy(); b[:y] = 255; Image.fromarray(b, 'RGB').save(f, quality=92, method=5); print('crumbs', os.path.basename(f), y, 'of', len(d), flush=True)


if __name__ == '__main__':
    if cs.ARGS == ['crumbs']: crumbs(); sys.exit()
    import supplies, spoils  # noqa: F401  their models
    f = os.path.join(OUT, 'bag.json'); T = json.load(open(f)) if os.path.exists(f) else {}; want = cs.ARGS or [*FLATS, *SPOTS]
    with get_context('fork').Pool(int(os.environ.get('JOBS', '1'))) as p: T.update(dict(p.map(flat, [k for k in FLATS if k in want], 1))); T.update(dict(p.map(spot, [k for k in SPOTS if k in want], 1)))
    json.dump(T, open(f, 'w'), separators=(',', ':'), sort_keys=True)
