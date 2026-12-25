"""Brother Fenn's counter (2026-12-24): his goods on green baize in the middle, his flasks in straw before him, your belt and the alms note at the left,
your armoury on sacking at the right for him to buy, and his counting board, where every wafer that changes hands goes into its groove.
See table_shop.py for the commands."""
import os, sys
from base import *
import base, props as pr
import table_shop as ts, table_kit as tk, table_folk as fk, room_almonry as RM
from table_shop import kit, put_in, drop
NAME = 'almonry'; T = ts.Table(NAME); LAY, TOP, P, at = T.lay, T.top, T.P, T.at
base.LIVE[NAME] = 'fenn_table'      # drawn for this table: keeper_fenn.js atTable()
KEEPER = dict(RM.KEEPER, p=(-0.02, 0, 4.80), over=['arm', 'hand'], over_z=4.37); LAMPS = [(RM.LAMP, 2.6), ((-1.02, 1.25, 4.42), .4), ((2.6, 1.6, 4.2), .35)]
X0, X1, Z0_, Z1 = -1.46, 1.42, 2.96, 4.66
KEEPER.update(room=T.room, edge=(KEEPER['p'][0], TOP, Z1))
SWAP = .68


def build(over=True, things=True, down=1.0):
    tk.SETTLE = not over
    S = ts.room_scene(sys.modules[__name__], T, over)
    drop(S, -1.62, 1.72, -.1, 1.60, 3.80, 4.90); drop(S, -1.95, -1.25, -.1, .7, 3.1, 3.75); drop(S, -1.7, 1.66, -.1, .10, 2.4, 4.9)
    drop(S, -2.4, 2.4, 1.9, 2.95, 3.2, 3.7)      # hams and onions that hung in the camera's way
    S.glows = [g for g in S.glows if not (abs(g[0][0] + 1.24) < .1 and abs(g[0][2] - 4.22) < .15)]; S.lamps = [l for l in S.lamps if not (abs(l['p'][0] + 1.24) < .1 and abs(l['p'][2] - 4.22) < .15)]
    ts.lamps(S, sys.modules[__name__], T); S.stains += [(-.5, 1.03, 3.1, .28, .45, '#17100b'), (.4, 1.03, 4.4, .25, .5, '#120d0a'), (-1.1, 1.03, 3.4, .26, .4, '#17100b'), (-.72, 1.035, 4.36, .05, .7, '#0c0a10')]
    counter(S); cloths(S); tray(S); papers(S)
    if things:
        for f in [price(i) for i in range(5)] + [belt(2), widen(True)]: put_in(S, f)
        for f in (board(1), dish(5)): ts.coins(S, f, over)
    if os.environ.get('DEMO'): demo(S)
    if over: fenn(S, down)
    return S


def counter(S):
    """the counter itself, two trees wide: its near edge rubbed round and pale by all who leant there"""
    R = rng(501); r = rng(19); T_ = []; n = 4; w = (Z1 - Z0_) / n
    for k in range(n): T_.append(box(X0 + (R.random() - .5) * .03, X1 + (R.random() - .5) * .03, TOP - .065, TOP + (R.random() - .5) * .003, Z0_ + k * w + .002, Z0_ + (k + 1) * w - .002, .010 if k else .020, (60, 1, 10), .004, int(R.integers(1e6)), 5))
    m = add(T_)
    for k in range(36): c = (r.random() * (X1 - X0) + X0, r.random() * (Z1 - Z0_) + Z0_); d = np.hypot(m.V[:, 0] - c[0], m.V[:, 2] - c[1]); m.V[:, 1] -= .0018 * np.exp(-(d / .016) ** 2) * (m.V[:, 1] > TOP - .02)
    pr.wood(S, m, ('#6a4a30', '#4c3826'), .38, .9, worn=.12, shine=.03); f = box(X0 - .01, X1 + .01, TOP - .16, TOP - .066, Z0_ + .02, Z0_ + .06, .010, (50, 4, 1), .005, 3); pr.wood(S, f, ('#4a3626', '#3a2c20'), .3)
    B = []; x = X0 + .04
    while x < X1 - .08: u = min(.13 + .07 * R.random(), X1 - .04 - x); B.append(box(x + .002, x + u - .002, .04, TOP - .16, Z0_ + .05, Z0_ + .075, .006, (2, 10, 1), .004, int(R.integers(1e6)), 6, long='y')); x += u
    for s_, x in ((-1, X0 + .04), (1, X1 - .04)): B.append(box(x - .015, x + .015, .03, TOP - .07, Z0_ + .08, Z1 - .04, .006, (1, 10, 14), .004, 5 + s_, long='y'))
    pr.wood(S, add(B), ('#5e452e', '#4a3c2a'), .5); I = [ball(.0065, .003, .0065, 8).move(x + (R.random() - .5) * .02, TOP + .002, Z0_ + (k + q) * w) for k in range(n) for x in (X0 + .06, -.5, .5, X1 - .06) for q in (.25, .75)]
    for x in (X0 + .05, X1 - .05): I += [rbox(.10, .008, .055, .003, (4, 1, 3), .001, 7).move(x, TOP + .004, Z0_ + .03), rbox(.10, .075, .008, .003, (4, 3, 1), .001, 8).move(x, TOP - .035, Z0_ - .004)]
    pr.iron(S, add(I), .22, ink=.7)


def cloths(S):
    # green baize for what he sells, a rubbed hem, two old burns; brown sacking for what you bring him
    x, y, w, h = LAY['cloth']; f = lambda a, b: .0012 * (1 + geo.fbm(np.stack([a * 5, b * 5, 0 * a], -1), 41, 2)); S.add(tk.sheet(tk.ragged(P((x + 8, y), (x + w - 8, y - 2), (x + w + 6, y + h), (x - 4, y + h + 1)), .014, .0025, 31), TOP + .002, .003, f, .016, 5, .003), 'cloth', '#3d4a34', '#2a3426', (0, 420, 0, .16), shine=.03)
    q = P((x + 18, y + 9), (x + w - 18, y + 7), (x + w - 5, y + h - 9), (x + 7, y + h - 8)); S.add(tube(np.stack([q[:, 0], 0 * q[:, 0] + TOP + .0125, q[:, 1]], 1), .0024, 5, closed=True), 'straw', '#8e7a48', '#665632', ink=.4)
    x, y, w, h = LAY['sack']; g = lambda a, b: .0045 * (1 + geo.fbm(np.stack([a * 4, b * 9, 0 * a], -1), 47, 2)); S.add(tk.sheet(tk.ragged(P((x + 12, y), (x + w - 8, y + 1), (x + w + 8, y + h), (x - 2, y + h + 2)), .02, .005, 37), TOP + .002, .004, g, .016, 9, .003), 'cloth', '#54432f', '#3a2e22', (0, 210, 0, .22), shine=.03)
    r = rng(12); F = []; a, b = P((x - 1, y + h + 1), (x + w + 7, y + h - 1))
    for t in np.linspace(.01, .99, 44): c = a + (b - a) * t; l = .020 + .014 * r.random(); s_ = (r.random() - .5) * .014; F.append(tube([(c[0], TOP + .007, c[1] + .004), (c[0] + s_ * .4, TOP + .005, c[1] - l * .5), (c[0] + s_, TOP + .003, c[1] - l)], .0018, 5))
    S.add(add(F), 'straw', '#6a563a', '#463826', ink=.6)


def tray(S):
    """a shallow tray in four parts, straw in it: his flasks lie there"""
    F = LAY['flasks']; x, y, w, h = F['tray']; q = P((x, y), (x + w, y), (x + w, y + h), (x, y + h)); xa, xb, zb, za = q[0, 0], q[1, 0], q[0, 1], q[2, 1]; t = .008; H = .034; B = [box(xa, xb, TOP + .001, TOP + .008, za, zb, .002, (20, 1, 6), .002, 3)]
    B += [box(xa, xb, TOP + .001, TOP + H, z - t, z + t, .004, (24, 2, 1), .003, 5 + i) for i, z in enumerate((za, zb))]; n = len(F['at']); B += [box(xa + (xb - xa) * k / n - t * (.9 if k in (0, n) else .5), xa + (xb - xa) * k / n + t * (.9 if k in (0, n) else .5), TOP + .002, TOP + H * (1 if k in (0, n) else .8), za, zb, .003, (1, 2, 8), .003, 9 + k, long='z') for k in range(n + 1)]
    pr.wood(S, add(B), ('#7a5c3c', '#54402c'), .5, .9, worn=.4); r = rng(7); L = []
    for _ in range(330): a, l = r.random() * 3.14, .03 + .04 * r.random(); p = A((xa + (xb - xa) * (.03 + .94 * r.random()), TOP + .009 + .009 * r.random(), za + (zb - za) * (.10 + .80 * r.random()))); L.append(tube([p, p + (np.cos(a) * l * .5, .005, np.sin(a) * l * .5), p + (np.cos(a) * l, 0, np.sin(a) * l)], .0018, 4))
    S.add(add(L), 'straw', '#c2a668', '#8e7442', ink=.12)


def papers(S):
    # the day ledger under his hand, the ink, the candle; the alms note under two pebbles
    q = at(*LAY['ledger']); pr.openbook(S, q[0], TOP, q[1], .150, .215, 176, 5, lines=.0125); q = at(*LAY['ink']); S.add(lathe([(.026, 0), (.030, .01), (.028, .03), (.014, .038), (.016, .046), (.010, .046), (.009, .03)], 18).move(q[0], TOP, q[1]), 'food', '#3a3c40', '#24262a', (.1, 1.2), shine=.5); S.add(ball(.0088, .0012, .0088, 12).move(q[0], TOP + .044, q[1]), 'plain', '#07060a', shine=1.2)
    x, y, w, h = LAY['note']; o = tk.ragged(P((x + 8, y), (x + w - 2, y + 2), (x + w, y + h), (x, y + h - 3)), .010, .0022, 51); f = lambda a, b: .0016 * (1 + geo.fbm(np.stack([a * 9, b * 9, 0 * a], -1), 23, 2)); S.add(tk.sheet(o, TOP + .001, .0012, f, .011, 6, .010), 'hide', '#b09a6c', '#8a744c', shine=.06)
    for (sx, sy), s in (((x + 16, y + 4), 1), ((x + w - 14, y + h - 6), .8)): c = at(sx, sy); m = ball(.017 * s, .010 * s, .014 * s, 14, .002, int(sx)); m.V[:, 1] = np.maximum(m.V[:, 1] + .008, .0); S.add(m.move(c[0], TOP + .004, c[1]), 'stone', '#6e6f74', '#4c4d52', (0, .7, 0), shine=.15)
    p = LAY['light']['lamps'][1][0]; b = kit.B(); ts.candle(b, (p[0], p[2]), TOP + .002, .118, .0165); put_in(S, b)


def price(i):
    """a slip with its price, tied to what lies on the baize"""
    b = kit.B(); G = LAY['goods']; x = G['at'][i][0]; y = G['at'][i][1]; t = G['tag']; ts.tag(b, T, x + t[0], y + t[1], t[2], t[3], (x + t[0] + 30, y + 40, .02), i + 1, .006); return b


def belt(n):
    """the company's belt, n loops: a broad strap with stitched keepers a flask is thrust under"""
    b = kit.B(); K = LAY['belt']; x0, y = K['x'], K['y']; w = n * K['cell']; q = P((x0 - 14, y - 21), (x0 + w + 26, y - 23), (x0 + w + 38, y), (x0 + w + 26, y + 21), (x0 - 14, y + 23)); L = ('#6e4427', '#432816')
    b.add(tk.sheet(tk.ragged(q, .012, .0012, 5), TOP + .001, .004, lambda a, c: .0012 * (1 + geo.fbm(np.stack([a * 12, c * 12, 0 * a], -1), 3, 2)), .009, 4, .003), 'leather', *L, shine=.26)
    for k in range(n): cx = x0 + (k + .5) * K['cell']; z = P(*ts.rect(cx - 25, y - 32, 50, 64)); b.add(tk.sheet(tk.ragged(z, .010, .0010, 7 + k), TOP + .006, .003, lambda a, c: 0 * a + .001, .008, 5, .0025), 'leather', '#3c2415', '#2a190f', shine=.12); u = P(*ts.rect(cx - 21, y - 28, 42, 56)); b.cord(add(tk_stitch(u, TOP + .0115)), ('#a88f58', '#74603a'))
    c = at(x0 - 20, y); b.brass(tube([(c[0] + dx, TOP + .010, c[1] + dz) for dx, dz in ((-.026, -.036), (.018, -.036), (.018, .036), (-.026, .036))], .0042, 7, closed=True), .15); b.brass(tube([(c[0] - .024, TOP + .011, c[1]), (c[0] + .024, TOP + .014, c[1])], .0032, 6), .15); b.paint(add([ball(.0034, .0012, .0034, 8).move(at(x0 + w + 8 + 11 * k, y)[0], TOP + .0068, at(x0, y)[1]) for k in range(2)]), '#120b07'); return b


def tk_stitch(q, y, L=.009, gap=.006):
    q = np.concatenate([q, q[:1]]); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); o = []
    for s in np.arange(0, d[-1] - L, L + gap): a, b = [np.array([np.interp(v, d, q[:, 0]), y, np.interp(v, d, q[:, 1])]) for v in (s, s + L)]; o.append(tube([a, b], .0011, 4))
    return o


def widen(there):
    """a punch and a curl of new strap: another loop for the belt"""
    b = kit.B(); x, y, w, h = LAY['belt']['widen']; ts.tag(b, T, x + 44, y, w - 44, h, (x + 34, y + h / 2, .014), 7)
    if there:
        c = at(x + 6, y + 8); d = at(x + 40, y + h - 8); v = d - c; b.wood(tube([(c[0], TOP + .011, c[1]), (c[0] + v[0] * .30, TOP + .013, c[1] + v[1] * .30), (c[0] + v[0] * .52, TOP + .011, c[1] + v[1] * .52)], [.0075, .0120, .0065], 12), ('#7c4e2c', '#4e3019'), 2, .4); b.steel(tube([(c[0] + v[0] * .52, TOP + .011, c[1] + v[1] * .52), (d[0], TOP + .005, d[1])], [.0042, .0008], 8), .05)
    return b


HEAPS = (0, 3, 8, 16, 27, 40, 56, 76, 104)
def dish(level):
    """a glazed earthen saucer at your right hand and your ostia in it"""
    b = kit.B(); q = at(*LAY['dish']); y = TOP + .003; b.stone(lathe([(.0001, .004), (.060, .004), (.080, .011), (.096, .021), (.100, .020), (.094, .009), (.070, .0005), (.0001, 0)], 48, wear=.0012, seed=8).move(q[0], y, q[1]), ('#7e4a2c', '#4e2c1a'), shine=.55, gloss=20); tk.heap(b, q[0], y + .005, q[1], HEAPS[level], .054 + .012 * min(1, level / 8), 7, .0185, .008); return b


ROLLS = (9, 14, 21, 30, 41, 54, 70, 88, 108)
def board(level):
    """his counting board: eight grooves in a slab of box-wood, running toward us; the takings lean in them one behind the other, their crosses to the light"""
    b = kit.B(); q = at(*LAY['till']); hx, hz, h = .186, .098, .026; r = .0185; ng = 8; xs = [(-(ng - 1) / 2 + k) * .0440 for k in range(ng)]; y = TOP + .002; n = 181; u = np.linspace(-hx, hx, n); top = np.full(n, h)
    for x in xs: k = np.abs(u - x) < .0195; top[k] = h + .010 - np.sqrt(np.maximum(.0235 ** 2 - (u[k] - x) ** 2, 0))
    top = np.minimum(top, h); V = np.concatenate([np.stack([u, y + top, 0 * u + s * hz], 1) for s in (1, -1)] + [np.stack([u, 0 * u + y, 0 * u + s * hz], 1) for s in (1, -1)]); i = np.arange(n - 1); Q = lambda a, c, d, e: [np.stack([a, c, d], 1), np.stack([a, d, e], 1)]
    F = np.concatenate(Q(i, i + 1, i + n + 1, i + n) + Q(i + n, i + n + 1, i + 3 * n + 1, i + 3 * n) + Q(i + 1, i, i + 2 * n, i + 2 * n + 1) + [np.array([[0, n, 3 * n], [0, 3 * n, 2 * n], [n - 1, 3 * n - 1, 4 * n - 1], [n - 1, 4 * n - 1, 2 * n - 1]])]); m = Mesh(V, F, crease=.6).one(); m.T = np.stack([m.V[:, 2], m.V[:, 1], m.V[:, 0]], 1); b.wood(m.move(q[0], 0, q[1]), ('#94703e', '#664a28'), 2.0, .4)
    b.wood(add([box(q[0] - hx - .004, q[0] + hx + .004, y, y + h + .010, q[1] + s * hz - .007, q[1] + s * hz + .007, .003, (12, 2, 1), .0015, 5 + s) for s in (-1, 1)]), ('#6a4a2a', '#44301c'), 1.6, .4)
    D, C = [], []; R = rng(33); left = ROLLS[level]; per = 14
    for x in xs:
        for j in range(min(per, left)):      # the first leans on the far rail, each next on the one behind it
            d, c = tk.wafer(r, .0034); t = np.radians(47 + R.normal() * 3); nr = A((R.normal() * .05, np.sin(t), -np.cos(t))); nr /= np.linalg.norm(nr); ux = np.cross(nr, (0, 0, 1.)); ux /= np.linalg.norm(ux); uz = np.cross(ux, nr); o = (q[0] + x + R.normal() * .0008, y + .006 + r * np.cos(t) * .96, q[1] + hz - .026 - .0112 * j); a = R.random() * 360; D.append(d.rot('y', a).place(o, ux, nr, uz).one()); C.append(c.rot('y', a).place(o, ux, nr, uz))
        left -= min(per, left)
    b.add(add(D), 'plain', '#c9bd9c', '#a0926e', (0, 0, .35), shine=.22, ink=.75); b.add(add(C), 'plain', '#8a7548', '#6a5836', ink=.35, shine=.1); return b


THINGS = {**{'price_%d' % i: (lambda i=i: price(i)) for i in range(5)}, **{'belt_%d' % n: (lambda n=n: belt(n)) for n in (2, 3, 4)}, 'widen_on': lambda: widen(True), 'widen_off': lambda: widen(False), **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: board(i)) for i in range(9)}}


def demo(S):
    """some of everything laid out, to judge the places by"""
    import shoot
    def put(ids, spots, pl):
        for i, p in zip(ids, spots): c = at(*p); shoot.lay(S, i, (c[0], 0, c[1]), LAY['places'][pl].get('y', TOP + .008), LAY['places'][pl]['m'])
    put(['w_templar_hammer', 'a_thorned_mail', 't_kings_ring', 'w_stormglass_blade', 't_pearl_of_ysolde'], LAY['goods']['at'], 'good'); put(['fl_fire', 'fl_frost', 'fl_iron', 'fl_rage'], LAY['flasks']['at'], 'flask'); K = LAY['belt']; put(['fl_heal', 'fl_salts'], [(K['x'] + (k + .5) * K['cell'], K['y']) for k in range(2)], 'belt'); A_ = LAY['arm']; put(['a_hauberk', 't_grave_moss', 'w_bone_dice', 'a_oilskin', 'w_witch_skull', 'w_widowmaker'], [(A_['x'][k % 2] + A_['slant'] * (k // 2), A_['y'] + A_['row'] * (k // 2)) for k in range(6)], 'arm')


SK = ('#b07c60', '#8a5844'); HAB = ('#3e2d25', '#271c18'); FUR = ('#7c6a52', '#4c4032')
def fenn(S, down):
    """soft plump hands: one holds the quill over the ledger, the other lies by the board, where the money goes; ragged fleece at his cuffs"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; cx = KEEPER['p'][0]; n0 = len(S.obj)
    for (q, fwd, left, cu, sp) in ((at(*LAY['hands'][0]), (-.10, -1), False, .75, .55), (at(*LAY['hands'][1]), (.25, -1), True, .30, .85)):
        s = 1 if left else -1; o = (q[0], q[1] + lift[2]); w = fk.hand(S, o, fwd, left, TOP + .004 + lift[1], SK, 1.06, curl=cu, spread=sp, bony=.25, fat=1.28); e = (cx + s * .46, 1.30 + lift[1] * .8, q[1] + .30 + lift[2] * .8); fk.sleeve(S, w, e, (cx + s * .29, 1.62, Z1 + .56), HAB, 5 + s, r=(.058, .084, .105))
        d = A(e) - w; d /= np.linalg.norm(d); r = rng(8 + s); c0 = w + d * .010      # a cuff of fleece: locks, not a ring
        up = np.cross(np.cross(d, (0, 1, 0)), d); up /= np.linalg.norm(up); si = np.cross(d, up); K_ = [(c0 + d * (.017 * (k % 3) - .016 + .005 * r.normal()) + (up * np.cos(t) + si * np.sin(t)) * (.049 + .004 * r.normal()), .0135 + .005 * r.random()) for k, t in enumerate(np.linspace(0, 6.283 * 3, 57))]
        def wool(p):
            v = p - c0; al = v @ d; ra = np.linalg.norm(v - al[..., None] * d, axis=-1); o = np.maximum(np.abs(al) - .026, np.abs(ra - .048) - .011)
            for q_, rr in K_: o = smin(o, np.linalg.norm(p - q_, axis=-1) - rr, .005)
            return o + .0022 * noise(p * 150, 3)
        S.add(sdf(wool, c0 - .085, c0 + .085, .0032), 'fur', *FUR, shine=.02, ink=.75)
    # the quill between finger and thumb, its feather back over the hand
    q = at(*LAY['hands'][0]); F = A((-.10, 0, -1.)); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F); w = lambda x, y, z: A((q[0], TOP + .004, q[1])) + (X * x + F * z) * 1.06 + (0, y, 0) + lift; tip, end = w(-.054, .003, .126), w(-.104, .152, -.030)      # nib on the page, held by thumb and first finger, leaning out over the thumb
    v = end - tip; S.add(tube([tip, tip + v * .5, end], [.0009, .0024, .0014], 6), 'bone' if False else 'hide', '#d6cdb2', '#a09372', shine=.3); u = np.cross(v, (0, 1, 0)); u /= np.linalg.norm(u)
    def vane(a, b): k = .36 + .64 * a; wd = np.sin(np.clip(a, 0, 1) ** .55 * np.pi) ** .7 * .020 * (1 + .10 * np.sin(a * 60)); p = tip + v * k[..., None] + u * ((b - .4) * 2 * wd)[..., None] + np.array((0, 1, 0)) * (.006 * np.abs(b - .4) * 2)[..., None]; return p[..., 0], p[..., 1], p[..., 2]
    S.add(thick(grid(vane, 40, 7), .0010), 'sheet', '#d8d2c2', '#a8a08c', (0, 0, 0, .3), ink=.7); S.moves = (n0, len(S.obj))
    def body(a, v_): t = (a - .5) * 3.3; r = np.interp(v_, [0, .45, 1], [.30, .335, .37]) * (1 + .026 * np.sin(a * 34) * np.clip(v_ * 1.6 - .4, 0, 1)); return cx + np.sin(t) * r, 1.62 - 1.2 * v_, Z1 + .50 - np.cos(t) * r * .76
    S.add(thick(grid(body, 90, 50), .006), 'cloth', *HAB, (0, 260, 0, .2), shine=.04)
    def scap(a, v_): t = (a - .5) * .92; r = np.interp(v_, [0, .45, 1], [.306, .345, .384]) + .012; return cx + np.sin(t) * r, 1.62 - 1.2 * v_, Z1 + .50 - np.cos(t) * r * .76
    S.add(thick(grid(scap, 40, 50), .006), 'cloth', '#17171d', '#0f0f13', (0, 320, 0, .15), shine=.02); S.add(rope([(cx + np.sin(t) * .356, 1.235 + .012 * np.cos(t * 2), Z1 + .50 - np.cos(t) * .356 * .78) for t in np.linspace(-1.5, 1.5, 24)], .012, 2), 'straw', '#a89a72', '#786a48')
    S.add(add([rope([(cx + .02 + .012 * k, 1.23, Z1 + .222), (cx + .022 + .014 * k, 1.06, Z1 + .205), (cx + .018 + .020 * k, .90, Z1 + .200)], .0085, 2) for k in (0, 1.6)]), 'straw', '#a89a72', '#786a48')


if __name__ == '__main__': ts.main(sys.modules[__name__], sys.argv[1:])
