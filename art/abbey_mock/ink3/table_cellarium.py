"""Godric's counter across the aisle (2026-12-24): on his side the stores, then a chalk line, and before it, one by one, what goes down with you.
See table_shop.py for the commands."""
import os, sys
from base import *
import props as pr
import table_shop as ts, table_kit as tk, table_folk as fk, room_cellarium as RM
from table_shop import kit, put_in, drop
import supplies as su, provisions as pv
NAME = 'cellarium'; T = ts.Table(NAME); LAY, TOP, P, at = T.lay, T.top, T.P, T.at
KEEPER = dict(RM.KEEPER, p=(-0.10, -.06, 4.30))      # a stooped old man: his belt is below the board, or it lies along its edge like a hem
LAMPS = RM.LAMPS + [((-.10, 1.85, 4.15), .8)]
X0, X1, Z0_, Z1 = -1.42, 1.36, 2.24, 3.94
SWAP = .68; LW = LAY['lane']; LX = LAY['lanes']; KEYS = ('food', 'light', 'medicine', 'tools')


def build(over=True, things=True, down=1.0):
    tk.SETTLE = not over
    S = ts.room_scene(sys.modules[__name__], T, over)
    drop(S, -1.9, -.75, -.1, 1.0, 2.2, 3.6); drop(S, .5, 1.75, -.1, 1.1, 3.0, 4.65); drop(S, -1.3, -.3, -.1, .6, 4.6, 5.7); drop(S, -.90, -.68, -.1, 1.9, 3.8, 4.0); drop(S, -1.9, 1.9, -.1, .06, 2.2, 4.0); drop(S, -1.35, -.55, -.1, .8, 5.9, 7.8)      # last, a sack and a pail that showed in slivers on either side of his tally post
    ts.lamps(S, sys.modules[__name__], T); S.stains += [(-.3, .8, 3.4, .30, .5, '#17100b'), (.6, .8, 2.7, .34, .45, '#17100b'), (-1.0, .8, 2.6, .3, .45, '#120d0a'), (.2, .8, 3.1, .12, .5, '#2a0f0c')]
    counter(S); stores(S); slate(S); odds(S)
    if things:
        for f in [buy(k, True) for k in KEYS]: put_in(S, f)
        for f in (purse(1), dish(5)): ts.coins(S, f, over)
        chalked(S)
    if os.environ.get('DEMO'): demo(S)
    if over: godric(S, down)
    return S


def demo(S):
    """a full order, to judge the lanes by (the game lays the pieces itself)"""
    import shoot
    for i, (k, n, own) in enumerate(zip(KEYS, (12, 9, 4, 4), (8, 6, 2, 2))):
        R_, p, W = LAY['rows'][k], LAY['places'][k], pv.WAYS[k]
        for q in range(n): id = 'one_%s_%d' % (k, q % W); c = at(LX[i] + R_['at'][0] + (q % R_['cols']) * R_['step'][0], R_['at'][1] + (q // R_['cols']) * R_['step'][1], p['y']); shoot.lay(S, id, (c[0], 0, c[1]), p['y'], p['m'] * p.get('k', {}).get(id, 1))


def chalked(S):
    """the count on his slate, as it is seen from the door: what stands there in truth the game writes when the table is near"""
    x, y, w, h = LAY['slate']; r = rng(31); L = []
    def word(sx, sy, n): L.append(tk.rule(P(*[(sx + 5.2 * i + 1.6 * r.normal(), sy + (6 if i % 2 else -5) * (.7 + .5 * r.random())) for i in range(n)]), TOP + .0148, .0014))
    word(x + 42, y + 32, 25)
    for k, n in enumerate((13, 8, 16, 15)): word(x + 20, y + 71 + 32 * k, n); word(x + w - 42, y + 71 + 32 * k, 3)
    for k, (a, n) in enumerate(((44, 20), (74, 9), (50, 17), (74, 9), (36, 23), (62, 14))): word(x + a, y + 213 + (0, 25, 61, 86, 130, 157)[k], n)
    S.add(add(L), 'plain', '#cfcaba', ink=0, shadow=False, shine=0)


def counter(S):
    """three oak planks of one tree on two casks: a door once, by the holes where its hinge was"""
    R = rng(401); T_ = []; n = 4; w = (Z1 - Z0_) / n; r = rng(9)
    for k in range(n): T_.append(box(X0 + (R.random() - .5) * .05, X1 + (R.random() - .5) * .05, TOP - .065, TOP + (R.random() - .5) * .003, Z0_ + k * w + .0022, Z0_ + (k + 1) * w - .0022, .008, (60, 1, 10), .004, int(R.integers(1e6)), 5))
    m = add(T_)
    for k in range(40): c = (r.random() * (X1 - X0) + X0, r.random() * (Z1 - Z0_) + Z0_); d = np.hypot(m.V[:, 0] - c[0], m.V[:, 2] - c[1]); m.V[:, 1] -= .0020 * np.exp(-(d / .016) ** 2) * (m.V[:, 1] > TOP - .02)
    pr.wood(S, m, ('#604a34', '#48382a'), .42, .9, worn=.08, shine=.03); f = box(X0 - .02, X1 + .02, TOP - .14, TOP + .004, Z0_ - .05, Z0_ + .002, .012, (50, 4, 1), .006, 3); pr.wood(S, f, ('#4c3825', '#3a2c1e'), .2, .8, worn=.4)
    N = [ball(.0068, .003, .0068, 8).move(x + (R.random() - .5) * .02, TOP + .002, Z0_ + (k + q) * w) for k in range(n) for x in (X0 + .07, -.42, .40, X1 - .07) for q in (.25, .75)]; pr.iron(S, add(N), .2, ink=.7)
    pr.iron(S, add([rbox(.050, .15, .062, .005, (2, 4, 3), .0012, 4 + int(x * 9)).move(x, TOP - .066, Z0_ - .024) for x in (X0 + .10, -.45, .42, X1 - .10)] + [ball(.009, .009, .006, 9).move(x, TOP - .066 + d, Z0_ - .058) for x in (X0 + .10, -.45, .42, X1 - .10) for d in (-.045, .045)]), .2)
    for x in (X0 + .42, X1 - .42): pr.barrel(S, x, 0, 3.1, .33, .735, int(x * 10) + 90)
    # chalk: the line between his side and yours, and a stroke between lane and lane
    a = np.linspace(0, 1, 120); y = LAY['line'] + 4 * np.sin(a * 5) + 1.2 * np.sin(a * 40); L = [tk.rule(P(*np.stack([LX[0] - 6 + a * (LX[-1] + LW - LX[0] + 12), y + d], 1)), TOP + .0040, r_) for d, r_ in ((0, .0030), (3.2, .0016))]
    for x in LX[1:]: b = np.linspace(0, 1, 60); L.append(tk.rule(P(*np.stack([x + 2 * np.sin(b * 9 + x), LAY['line'] + 16 + b * 334], 1)), TOP + .0040, .0014))
    S.add(add(L), 'plain', '#c9c4b2', ink=0, shadow=False)


def crate(S, c, w, d, h, col, seed=1):
    B = [box(c[0] - w, c[0] + w, TOP + .002, TOP + h, c[1] + s * d - .007, c[1] + s * d + .007, .004, (12, 3, 1), .003, seed + s) for s in (-1, 1)] + [box(c[0] + s * w - .007, c[0] + s * w + .007, TOP + .002, TOP + h, c[1] - d, c[1] + d, .004, (1, 3, 8), .003, seed + 3 + s, long='z') for s in (-1, 1)] + [box(c[0] - w, c[0] + w, TOP + .001, TOP + .012, c[1] - d, c[1] + d, .002, (6, 1, 4), .002, seed)]
    pr.wood(S, add(B), col, .4, .8, worn=.3); pr.iron(S, add([ball(.0032, .0032, .002, 7).move(c[0] + s * w, TOP + y, c[1] - d - .008) for s in (-.96, .96) for y in (h * .3, h * .7)]), .2)


def straw(S, c, w, d, y, n, seed=1, col=('#a88e54', '#6e5a34')):
    r = rng(seed); L = []
    for _ in range(n): a, l = r.random() * 3.14, .03 + .04 * r.random(); p = A((c[0] + (r.random() - .5) * 2 * w, y + .012 * r.random(), c[1] + (r.random() - .5) * 2 * d)); L.append(tube([p, p + (np.cos(a) * l * .5, .006, np.sin(a) * l * .5), p + (np.cos(a) * l, 0, np.sin(a) * l)], .0013, 4))
    S.add(add(L), 'straw', *col, ink=.4)


def stores(S):
    """what he has: more than you will take. The topmost of each is the one that comes to you (buy)"""
    r = rng(5); y = LAY['store']
    c = at(LX[0] + LW / 2, y); pr.basket(S, c[0], TOP, c[1], .172, .070, 5, handle=False); S.add(tk.sheet(tk.ragged([(c[0] + np.cos(a) * .190, c[1] + np.sin(a) * .172) for a in np.linspace(0, 6.28, 25)[:-1]], .02, .010, 4), TOP + .030, .003, lambda a, b: .046 * np.clip(np.hypot(a - c[0], b - c[1]) / .16, 0, 1.0) ** 3 - .06 * np.clip(np.hypot(a - c[0], b - c[1]) / .172 - 1.0, 0, 1), .014, 3), 'cloth', '#a89a78', '#776a50', (0, 420, 0, .25), shine=.03)
    b = kit.B(); spot = [(-.078, .030, 80), (.076, .042, 96), (.000, .072, 8), (-.070, -.060, 60), (.068, -.052, 118), (.0, -.020, 20)]
    for i, (dx, dz, a) in enumerate(spot): pv.one_loaf(b, i + (i > 2), (c[0] + dx, TOP + .034 + .010 * (i % 2), c[1] + dz), a)
    put_in(S, b)
    c = at(LX[1] + LW / 2, y); crate(S, c, .150, .098, .062, pr.WOOD, 3); b = kit.B()
    for l in range(3):
        for k in range(7 - l): su.taper(b, (c[0] + (r.random() - .5) * .024, TOP + .014 + l * .0205, c[1] - .076 + .0252 * k + .0126 * l), (r.random() - .5) * 4, .238, .0112, k + l * 9, 30 * k, 0 if k % 3 else .014)
    put_in(S, b)
    c = at(LX[2] + LW / 2, y); crate(S, c, .150, .098, .070, pr.PALE, 11); straw(S, c, .135, .085, TOP + .030, 190, 3); b = kit.B()
    for k, (dx, dz, h) in enumerate(((-.104, .046, .128), (-.036, .052, .112), (.034, .046, .132), (.102, .050, .114), (-.102, -.040, .110), (.100, -.040, .126))): su.bottle(b, (c[0] + dx, TOP + .014, c[1] + dz), h, .0260, *((pv.LIQ[k % 4][0], .66)), glass=pv.LIQ[k % 4][0], wax=pv.LIQ[k % 4][1], seed=k, tag=k % 2 == 0)
    put_in(S, b); straw(S, c, .13, .08, TOP + .052, 40, 9)
    x = LX[3]; q = P((x + 14, y - 74), (x + LW - 16, y - 78), (x + LW - 6, y + 74), (x + 6, y + 76)); S.add(tk.sheet(tk.ragged(q, .016, .003, 9), TOP + .001, .003, lambda a, b_: .003 * (1 + geo.fbm(np.stack([a * 6, b_ * 6, 0 * a], -1), 3, 2)), .014, 3, .004), 'cloth', '#6a6148', '#4a4232', (0, 320, 0, .2), shine=.04); b = kit.B()
    for i, (dy, a) in enumerate(((-50, 3), (-14, -4))): c = at(x + LW / 2 - 6, y + dy); pv.pry(b, (c[0], TOP + .005, c[1]), a, 20 + i, .92, i == 0)
    put_in(S, b)


def buy(k, there):
    """what you take hold of to buy one: the topmost of his store, and its tag. there False: he will give no more, the tag alone lies there"""
    b = kit.B(); i = KEYS.index(k); y = LAY['store']; t = LAY['tag']; c = at(LX[i] + LW / 2, y); to = (LX[i] + 40, y + 60, .05)
    if there:
        if k == 'food': pv.one_loaf(b, 0, (c[0] + .004, TOP + .092, c[1] + .002), -10)
        elif k == 'light':
            for j, z in enumerate((-.013, .013)): su.taper(b, (c[0] + .004 * j, TOP + .078, c[1] + z + .010), -7, .236, .0114, 5 + j, 0, .018)
            su.band(b, c[0], TOP + .089, .0135, .0290, .0026, 2, False)
            for m, *_ in b.parts[-1:]: m.V[:, 2] += c[1] + .010
        elif k == 'medicine': su.bottle(b, (c[0] - .002, TOP + .030, c[1] - .036), .138, .0290, '#8e1f1c', .7, seed=9, own=.24, glass='#a8322c')
        else: q = at(LX[i] + LW / 2 - 4, y + 30); pv.pry(b, (q[0], TOP + .006, q[1]), 2, 25, .95, True)
    ts.tag(b, T, LX[i] + t[0], t[1], t[2], t[3], to, i + 1); return b


def slate(S):
    """his slate, flat on the board at your left: the count of what you carry"""
    x, y, w, h = LAY['slate']; c = P((x + 10, y), (x + w - 4, y), (x + w, y + h), (x - 8, y + h)); up = lambda m: m.place((0, TOP + .004, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)); S.add(up(plate(c, .010, .001)), 'stone', '#2b3036', '#22272c', (.15, .2, 0), shine=.12); F = [beam((a[0], TOP + .012, a[1]), (b[0], TOP + .012, b[1]), .030, .020, .004, .002, i + 3) for i, (a, b) in enumerate(zip(c, np.roll(c, -1, 0)))]; pr.wood(S, add(F), pr.PALE, .4, worn=.4)
    q = at(x + w * .62, y + h + 34); S.add(tube([(q[0] - .030, TOP + .008, q[1]), (q[0] + .026, TOP + .008, q[1] + .006)], [.0070, .0080], 9), 'plain', '#d8d4c6', shine=.03); q = at(x + w * .2, y + h + 38); S.add(tk.sheet(tk.ragged([(q[0] - .05, q[1] - .03), (q[0] + .05, q[1] - .036), (q[0] + .056, q[1] + .03), (q[0] - .044, q[1] + .034)], .01, .004, 3), TOP + .001, .003, lambda a, b: .010 * (1 + geo.fbm(np.stack([a * 30, b * 30, 0 * a], -1), 7, 2)), .007, 4), 'cloth', '#7e7460', '#565040', (0, 420, 0, .5))


def odds(S):
    """what lies about: a tallow light by the slate, crumbs, a cheese rind, wax drips, the mouse's share"""
    b = kit.B(); ts.candle(b, at(*LAY['stub']), TOP, .086)
    r = rng(8); c = at(LX[0] + LW * .8, LAY['line'] - 14); su.crumbs(b, (c[0], c[1]), 16, (.05, .012), .0040, seed=4)
    for m, *_ in b.parts[-1:]: m.V[:, 1] += TOP
    put_in(S, b)


HEAPS = (0, 3, 8, 16, 27, 40, 56, 76, 104)
def dish(level):
    """a wooden trencher at your right hand and your ostia on it"""
    b = kit.B(); q = at(*LAY['dish']); y = TOP + .004; m = lathe([(.0001, .004), (.074, .004), (.088, .009), (.099, .017), (.103, .017), (.100, .008), (.088, .0005), (.0001, 0)], 48, wear=.0012, seed=6).move(q[0], y, q[1]); m.T = m.V.copy(); b.wood(m, ('#8a6238', '#5a3c20'), 2.2, .5); tk.heap(b, q[0], y + .005, q[1], HEAPS[level], .058 + .012 * min(1, level / 8), 7, .0185, .006); return b


FILLS = (8, 12, 17, 23, 29, 36, 44, 52, 60)
def purse(level):
    """the cellarer's till: the sawn-off foot of a brandy keg, hooped, its staves chalked with what he owes himself"""
    b = kit.B(); q = at(*LAY['till']); y = TOP + .003; n = 15; h = .092; r0, r1, th = .092, .104, .011; W = []; R = rng(77)
    for k in range(n):
        a0, a1 = (k + .012) / n * 2 * np.pi, (k + .988) / n * 2 * np.pi; top = h + (R.random() - .5) * .007; A_ = np.linspace(a0, a1, 6)
        for_ = lambda r, yy: [(np.cos(a) * r, yy, np.sin(a) * r) for a in A_]; V = np.array(for_(r0, 0) + for_(r1, top) + for_(r1 - th, top) + for_(r0 - th, 0)); F = []
        for u in range(5):
            for lo, hi in ((0, 6), (6, 12), (12, 18), (18, 0)): F += [(lo + u, lo + u + 1, hi + u + 1), (lo + u, hi + u + 1, hi + u)]
        F += [(0, 6, 12), (0, 12, 18), (5, 17, 11), (5, 23, 17)]; m = Mesh(V, [f[::-1] for f in F], crease=.9); m.T = np.stack([V[:, 1] * 1.0 + k, V[:, 0] * .3, V[:, 2] * .3], 1); W.append(m.one())
    b.wood(add(W).move(q[0], y, q[1]), ('#8a5e36', '#573a20'), 1.6, .45); hoop = lambda yy: lathe([(r0 + (r1 - r0) * (yy - .007) / h + .0005, yy - .007), (r0 + (r1 - r0) * (yy - .007) / h + .0032, yy - .0065), (r0 + (r1 - r0) * (yy + .007) / h + .0032, yy + .0065), (r0 + (r1 - r0) * (yy + .007) / h + .0005, yy + .007)], 48, cap=False)
    b.iron(add([hoop(.020), hoop(.068)]).move(q[0], y, q[1]), .22, ('#62656f', '#6e3e26'), .4); b.wood(lathe([(.0001, 0), (r0 - th + .001, 0)], 40).move(q[0], y + .012, q[1]), ('#4a3220', '#2e1f14'), 2, .1)
    g = lambda x, yy: (q[0] + np.sin(x) * (r0 + (r1 - r0) * yy / h + .0016), y + yy, q[1] - np.cos(x) * (r0 + (r1 - r0) * yy / h + .0016)); b.paint(add([tube([g(x, .032), g(x + .02, .056)], .0011, 4) for x in (-.30, -.22, -.14, -.06)] + [tube([g(-.36, .036), g(-.01, .052)], .0011, 4)] + [tube([g(x, .032), g(x + .02, .056)], .0011, 4) for x in (.14, .22)]), '#d6d0bc'); tk.heap(b, q[0], y + .030 + .0034 * level, q[1], FILLS[level], .052, 21, .0185, 0.0); b.wood(lathe([(.0001, 0), (r0 - th + .004, 0)], 40).move(q[0], y + .028 + .0034 * level, q[1]), ('#3a281a', '#241810'), 2, 0); return b


THINGS = {**{'buy_' + k: (lambda k=k: buy(k, True)) for k in KEYS}, **{'out_' + k: (lambda k=k: buy(k, False)) for k in KEYS}, **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: purse(i)) for i in range(9)}}


SK = ('#a8765c', '#84543f'); KN = ('#4a4640', '#2e2b28'); GREY = ('#57524a', '#38342f'); CUFF = ('#43454a', '#2b2d31')
def godric(S, down):
    n0 = len(S.obj)
    """hands in knitted mitts with the fingers out, one by the bread and one by his purse; behind them his leather apron with the candles in its pocket, the rope and the keys"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; cx = KEEPER['p'][0] + .02
    for (q, fwd, left, cu) in ((at(*LAY['hands'][0]), (.12, -1), False, .30), (at(*LAY['hands'][1]), (-.10, -1), True, .55)):
        s = 1 if left else -1; o = (q[0], q[1] + lift[2]); w = fk.hand(S, o, fwd, left, TOP + .003 + lift[1], SK, 1.17, curl=cu, spread=1.0, bony=.75, fat=1.1); fk.mitt(S, o, fwd, left, TOP + .003 + lift[1], KN, 1.17, curl=cu, spread=1.0, bony=.75, fat=1.1)
        fk.sleeve(S, w, (cx + s * .40, 1.14 + lift[1] * .8, q[1] + .36 + lift[2] * .8), (cx + s * .27, 1.48, Z1 + .58), GREY, 3 + s, turnback=CUFF)
    S.moves = (n0, len(S.obj))      # what comes down with his hands: the move's pictures are carried along it
    # his tally post stays where the figure has it, at his right hand
    pr.wood(S, box(cx - .47, cx - .37, 0, 1.75, Z1 + .36, Z1 + .44, .008, (2, 26, 2), .004, 9, long='y'), ('#6e5234', '#4a3724'), .3, worn=.4); S.add(add([tube([(cx - .455 + .012 * j, .30 + .13 * i, Z1 + .357), (cx - .450 + .012 * j, .36 + .13 * i, Z1 + .357)], .0016, 4) for i in range(10) for j in range(4 + i % 3)]), 'plain', '#cfc9b6', ink=0, shadow=False)
    # the front of him, as the figure has it: a pleated tunic, half an apron with the candles in its pocket, the cord with its two tails, the ring of keys at his hip. We look down on it: what counts hangs below the table's height
    zf = lambda x, y: Z1 + .47 - np.sqrt(max(0, 1 - ((x - cx) / np.interp(y, [.2, .9, 1.46], [.40, .33, .27])) ** 2)) * np.interp(y, [.2, .9, 1.46], [.29, .235, .19])
    def body(u, v): a = (u - .5) * 3.3; r = np.interp(v, [0, .45, 1], [.27, .33, .40]) * (1 + .055 * np.sin(u * 46 + 2 * np.sin(v * 3)) * np.clip(v * 1.9 - .5, 0, 1)); return cx + np.sin(a) * r, 1.46 - 1.26 * v, Z1 + .47 - np.cos(a) * r * .72
    S.add(thick(grid(body, 160, 60), .006), 'cloth', '#5c5952', '#3a3833', (0, 260, 0, .2), shine=.03); S.add(add([tk_knit(cx + s_ * .10, Z1 + .20, s_) for s_ in (-1, 1)]), 'cloth', '#625c4e', '#423d33', (0, 150, 0, .1), shine=.03)
    def ap(u, v): x = cx - .235 + .29 * u + .010 * np.sin(v * 5); y = 1.10 - .76 * v; z = np.array([[zf(a_, b_) for a_, b_ in zip(p_, q_)] for p_, q_ in zip(np.atleast_2d(x), np.atleast_2d(y))]); return x, y, z - .030 - .008 * np.sin(u * 17 + v * 2) * np.clip(v * 1.5, 0, 1)
    S.add(thick(grid(ap, 60, 40), .006), 'leather', '#5a3524', '#381f15', shine=.12); front = lambda x, y, o: (x, y, zf(x, y) - o)
    pk = cx - .100; S.add(add([box(pk - .066, pk + .066, .50, .64, zf(pk, .57) - .062, zf(pk, .57) - .036, .008, (5, 5, 1), .003, 3)]), 'leather', '#643d2a', '#40241a', shine=.12); S.add(add([tube([front(pk - .056, .515 + .014 * k, .0635), front(pk - .056, .523 + .014 * k, .0635)], .0014, 4) for k in range(8)] + [tube([front(pk + .056, .515 + .014 * k, .0635), front(pk + .056, .523 + .014 * k, .0635)], .0014, 4) for k in range(8)]), 'straw', '#b59d66', ink=.3)
    S.add(add([lathe([(.0110, 0), (.0115, .10), (.006, .112), (.0001, .112)], 12).rot('z', a).move(pk + x, .60, zf(pk, .6) - .050) for x, a in ((-.038, 5), (-.006, -3), (.030, 4))]), 'wax', '#d6cba4', p=(9., 0), shine=.2)
    S.add(add([rope([(cx + np.sin(a) * .345, 1.08 + .012 * np.cos(a * 2), Z1 + .47 - np.cos(a) * .345 * .77) for a in np.linspace(-1.5, 1.5, 24)], .012, 2)] + [rope(smooth_path([front(cx + .080, 1.07, .055), front(cx + .080 + .012 * k, .86, .060), front(cx + .078 + .022 * k, .62 - .05 * k, .058), front(cx + .080 + .022 * k, .50 - .05 * k, .058)], 5), .0095, 2) for k in (0, 1)] + [lathe([(.0001, .03), (.010, .028), (.013, .012), (.017, -.026), (.0001, -.026)], 12, wear=.002).move(*front(cx + .080 + .022 * k, .485 - .05 * k, .058)) for k in (0, 1)]), 'straw', '#94804f', '#665534')
    a = np.linspace(0, 6.283, 29)[:-1]; kx, ky = cx + .205, .70; kz = zf(kx, ky) - .040; pr.iron(S, tube(np.stack([kx + np.cos(a) * .046, ky + np.sin(a) * .046, kz + 0 * a], 1), .0042, 6, closed=True), 0, ('#7c808a', '#4a4c54'), .3); pr.iron(S, add([add([tube([(0, 0, 0), (0, -.095, 0)], .0048, 6), rbox(.026, .020, .005, .001).move(.012, -.086, 0), tube([(np.cos(t) * .012, .010 + np.sin(t) * .012, 0) for t in a], .0036, 5, closed=True)]).rot('z', d).move(kx + d * .0013, ky - .046, kz - .004) for d in (-30, -13, 3, 19, 34)]), .05, ('#4a4d57', '#4e3426'), .3)


def tk_knit(x, z, s): return tube(smooth_path([(x + s * .10, 1.52, z + .10), (x + s * .03, 1.36, z + .03), (x - s * .06, 1.20, z + .01), (x - s * .13, 1.12, z + .03)], 6), .070, 14)


if __name__ == '__main__': ts.main(sys.modules[__name__], sys.argv[1:])
