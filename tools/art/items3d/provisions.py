"""What Godric lays out for a descent, one by one (the Cellarium's table): loaves, candles, tinctures, pry-bars with their keys. No two alike."""
from supplies import *
import geo

WAYS = 4
RYE = {'#9a5a26': ('#b87a40', '#7c4a24'), '#b87c3e': ('#cfa05e', '#9a6c38'), '#dbb26a': ('#ecd09a', '#d0a566'), '#cdb48a': ('#eadfc2', '#cdb68c')}      # a floured, lighter crust than the icon's
def one_loaf(b, i, at=(0, 0, 0), an=0):
    """0 a long loaf, 1 a round one cut crosswise, 2 one with its end torn off, 3 a stubby one"""
    n0 = len(b.parts)
    if i % 4 == 1: loaf(b, at, an, L=.072, H=.044, W=.066, cuts=3, torn=None, seed=11 + i)
    elif i % 4 == 2: loaf(b, at, an, L=.096, H=.044, W=.053, cuts=3, torn=.060, seed=21 + i)
    elif i % 4 == 3: loaf(b, at, an, L=.084, H=.048, W=.057, cuts=2, torn=None, seed=31 + i)
    else: loaf(b, at, an, L=.112, H=.038, W=.040, cuts=4, torn=None, seed=1 + i)
    for p in b.parts[n0:]: p[5]['shine'] = .06; p[5].pop('gloss', None)
    for j, p in enumerate(b.parts[n0:]): b.parts[n0 + j] = (p[0], p[1], *RYE.get(p[2], p[2:4]), *p[4:])      # a dry crust: no shine on it at all


def one_taper(b, i):
    """0 straight, 1 bent as it was hung warm, 2 burnt halfway once before, its wick black, 3 a little crooked. Thin, pale; their wicks look either way"""
    n0 = len(b.parts); L = (.200, .196, .118, .204)[i]; taper(b, (0, 0, 0), 0, L, .0082, i + 1, 40 * i, .018 if i != 2 else 0, ('#ddd0a6', '#e4d9b4', '#d8c99c', '#e0d4ac')[i])
    if i == 2: x = L / 2; b.wax(ball(.0052, .0062, .0078, 10, .0012, 3).move(x - .002, .0086, 0), '#cbb888', 9, 0); b.paint(tube([(x, .0088, 0), (x + .007, .0096, .001), (x + .012, .0080, .004)], [.0016, .0018, .0011], 5), '#15100c')
    k = (.004, .030, .006, -.016)[i]
    for p in b.parts[n0:]: x = p[0].V[:, 0] / L; p[0].V[:, 2] += k * (.25 - x ** 2) * 1.0
    sit(b)


def pry(b, at=(0, 0, 0), an=0, seed=1, k=1.0, keys=True):
    """a wrecking bar, one end drawn to a chisel, the other bent up and split; the abbey's skeleton keys on their ring"""
    q = rng(seed); g = lambda m: m.scale(k).rot('y', an).move(*at); c = ('#4c505b', '#6c3c26'); oc = [(np.cos(a), np.sin(a)) for a in np.radians(np.arange(22.5, 382, 45))]
    P = smooth_path([(-.150, .0105, 0), (-.06, .0105, .002), (.06, .0105, -.002), (.115, .0110, 0), (.142, .018, .003), (.154, .034, .006)], 6); m = sweep(P, oc, .0098, up=(0, 1, 0)); m.T = m.V * (.3, 1, 1); b.iron(g(m), .10 + .10 * q.random(), c, .35, ham=1.2)
    b.iron(g(sweep([(-.148, .0105, 0), (-.170, .0080, 0), (-.196, .0032, 0)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(.0095, .0092), (.0130, .0062), (.0165, .0016)], up=(0, 1, 0))), 0, ('#3a3d46', '#2c2a2c'), .1, shine=.35)
    for s_ in (-1, 1): b.iron(g(sweep(smooth_path([(.152, .032, .006 + s_ * .003), (.160, .046, .006 + s_ * .010), (.176, .058, .006 + s_ * .013)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(w, w * .8) for w in np.linspace(.0068, .0022, 11)], up=(1, 0, 0))), .1, c, .4)
    if not keys: return
    o = A((-.010, 0, -.052)); a = np.linspace(0, TAU, 29)[:-1]; h = lambda m: g(m.move(*o)); b.brass(h(tube(np.stack([np.cos(a) * .029, .0040 + .010 * np.clip(np.sin(a), 0, 1), np.sin(a) * .029], 1), .0030, 7, closed=True)), .1, ('#c29a4c', '#6e5426'))
    for j, an_ in enumerate((-24, -62, -98, -140)[:3 + seed % 2]):
        L = .054 + .010 * q.random(); w = [tube(np.stack([np.cos(a) * .0098, 0 * a, np.sin(a) * .0108], 1), .0025, 6, closed=True), tube([(.010, 0, 0), (.010 + L, 0, 0)], .0031, 8), tube([(.016, 0, 0), (.019, 0, 0)], .0048, 8), rbox(.0045, .0030, .015, .0006).move(.004 + L, 0, .0085), rbox(.0040, .0030, .011 + .004 * (j % 2), .0006).move(-.006 + L, 0, .0075), rbox(.0035, .0032, .006, .0006).move(-.001 + L, 0, .0145)]
        b.iron(h(add(w).rot('y', -an_).move(np.cos(np.radians(an_)) * .030, .0036 + .0030 * (j % 3), np.sin(np.radians(an_)) * .030)), .10, ('#b0a488', '#6e5a40') if j % 2 else ('#a2a7b4', '#6a5648'), .5)


LIQ = (('#8e1f1c', None), ('#a8661a', '#5a1a18'), ('#3d6a34', None), ('#8e1f1c', '#2c2a34'))
for i in range(WAYS):
    model('one_food_%d' % i, turn=(8, -14, -6, 16)[i])(lambda b, i=i: one_loaf(b, i))
    model('one_light_%d' % i, turn=(3, 176, -5, 183)[i], size=(1, .97, .66, .99)[i])(lambda b, i=i: one_taper(b, i))
    model('one_medicine_%d' % i, turn=(12, -8, 4, -16)[i])(lambda b, i=i: (bottle(b, (0, 0, 0), .122, .0285, LIQ[i][0], .68, lie=0, own=.2, wax=LIQ[i][1], seed=i + 2, tag=False), b.cord(add([tube(smooth_path([(-.034, .040, .010), (-.030, .044, -.012), (-.034, .012, -.036), (-.012, .003, -.050)], 5), .0015, 5)])), b.add(thick(grid(lambda u, v: (-.016 + u * .044, .0022 + .003 * np.sin(u * 3), -.062 + v * .024), 9, 5), .0011), 'sheet', '#cdbd92', '#9a865c', (0, 0, 0, .4), shine=.06), sit(b)))
    model('one_tools_%d' % i, turn=(3, -4, 5, -2)[i])(lambda b, i=i: pry(b, seed=i + 3))
