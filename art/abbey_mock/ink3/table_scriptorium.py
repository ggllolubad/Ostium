"""Brother Lucan's writing desk (2026-12-24): a real slope with a level shelf along its head, where he stands and works; on the slope, chained to a rod, the Codex lies open: a giant of a book, oak
boards in red leather wider than its leaves, the leaves springing out of the gutter, a leather tongue at the fore-edge for each of its parts (those already turned past lie at the left, as in any
book). Beside it, against the ledge, the Album shut; your ostia on a little stand made level on the slope. Everything on the slope is built flat, x across, y out of the wood, z up it, and
then laid on it (`lay_on`). See table_shop.py for the commands; the places are made by table_scriptorium_lay.py."""
import os, sys
from base import *
import props as pr
import hand_shade, table_shop as ts, table_kit as tk, table_folk as fk, room_scriptorium as RM
from table_shop import kit, drop
NAME = 'scriptorium'; T = ts.Table(NAME); LAY = T.lay; SL = LAY['slope']
KEEPER = dict(p=(-.36, 0, 4.42), ppm=325, flip=False, over=['forearm_f', 'hand_f', 'knife', 'forearm_n', 'hand_n']); LAMPS = [(RM.CORONA, 1.3), ((-.1, 2.3, 3.7), .45), ((-.85, 1.2, 3.95), .22)]
HIDE = ['00_desk']                 # the little desk he has in the yard's drawing: here he stands at this one
SWAP = .68; X0, X1 = -1.08, 1.08
_a = np.radians(SL['deg']); U, N_, V_ = A((1., 0, 0)), A((0, np.cos(_a), -np.sin(_a))), A((0, np.sin(_a), np.cos(_a))); O = A((0, SL['y0'], SL['z0'])); LEN = SL['len']
SY, SZ = (O + V_ * LEN)[1] + .012, (O + V_ * LEN)[2]; SD = .25      # the shelf: its height, its near edge, its depth
OAK = ('#66482f', '#4a3626')


class _Cam:
    """the picture's points on the slope, in the slope's own measure: x across, height out of it, z up it"""
    def __init__(s, c): s.c = c
    def at(s, sx, sy, h=0.0):
        d = s.c.rays(np.asarray(sx, float), np.asarray(sy, float)).astype(float); e = A((s.c['cx'], s.c['E'], s.c['cz'])); o = O + N_ * h; p = e + d * (((o - e) @ N_) / (d @ N_))[..., None]; q = p - O
        return np.stack([q[..., 0], 0 * q[..., 0] + h, q @ V_], -1)
class _Flat:
    """what table_shop.tag wants of a table, for the slope: it is flat there, at height `top`"""
    def __init__(s, top=0.0): s.top = top; s.table = _Cam(T.table)
    def P(s, *q, y=None): return tk.lay(s.table, q, s.top if y is None else y)
    def at(s, x, y, h=None): return s.P((x, y), y=h)[0]
D = _Flat(); P, at = D.P, D.at
BOARD = .014; TOPN = .058; BK = LAY['book']; _q = lambda x, y: at(x, y, TOPN); GX = float(_q(BK['gutter'], 500)[0]); ZB, ZT = float(_q(BK['gutter'], BK['y1'])[1]), float(_q(BK['gutter'], BK['y0'])[1]); WL, WR = GX - float(_q(BK['x0'], 500)[0]), float(_q(BK['x1'], 500)[0]) - GX; HB = ZT - ZB
#          # the boards' thickness; how high the leaves lie


def lay_on(m): return m.place(O, U, N_, V_)
class On:
    """a scene (or a kit.B) that lays on the slope what it is given"""
    def __init__(s, S): s.S = S
    def add(s, m, *a, **k): s.S.add(lay_on(m), *a, **k)
def put_flat(S, b):
    for m, kind, c1, c2, p, k in b.parts: S.add(lay_on(m), kind, c1, c2, p, **k)
def sloped(f, ground='slope'):
    """a thing for the game: built flat, handed over lying on the slope"""
    def g():
        b = f()
        for i, q in enumerate(b.parts): b.parts[i] = (lay_on(q[0]), *q[1:])
        b.lies = ground; return b
    return g


def build(over=True, things=True, down=1.0):
    S = ts.room_scene(sys.modules[__name__], T, over)
    drop(S, -1.3, 1.3, -.1, 1.9, 2.4, 4.75); drop(S, .7, 1.25, -.1, 1.1, 3.8, 4.4); S.lamps = [l for l in S.lamps if not (abs(l['p'][0] - .98) < .02 and abs(l['p'][2] - 4.0) < .02)]
    ts.lamps(S, sys.modules[__name__], T)
    desk(S); shelf(S); codex(On(S), over); odds(On(S)); stand(S)
    w = 1.0 if not over else 1 - down
    if w > .02: written(On(S), w)
    if things:
        for f in [tongue(k, 'on' if k == 0 else 'r') for k in range(6)] + [album(), curl('r'), limning(0)]: put_flat(S, f)
        for f in (dish(5), till(1)): ts.put_in(S, f)
    if over: lucan(S, down)
    return S


def desk(S):
    """four wide boards laid across, cleated at the ends; under them a cupboard on turned legs, as his small one in the yard is made"""
    s = On(S); R = rng(811); r = rng(23); n = 4; w = LEN / n; Q = []
    for k in range(n): Q.append(box(X0 + (R.random() - .5) * .004, X1 + (R.random() - .5) * .004, -.034, (R.random() - .5) * .0016, k * w + .0012, (k + 1) * w - .0012, .005, (60, 1, 10), .0024, int(R.integers(1e6)), 5))
    m = add(Q)
    for k in range(30): c = (r.random() * (X1 - X0) + X0, r.random() * LEN); d = np.hypot(m.V[:, 0] - c[0], m.V[:, 2] - c[1]); m.V[:, 1] -= .0016 * np.exp(-(d / .012) ** 2) * (m.V[:, 1] > -.02)
    pr.wood(s, m, ('#6a4a31', '#4a3425'), .36, .9, worn=.10, shine=.03)
    # the ledge the books stand on, rounded by forearms; its pegs
    led = box(X0 - .012, X1 + .012, -.040, .036, -.034, -.003, .009, (60, 3, 2), .0024, 7, 6); pr.wood(s, led, ('#5c3f29', '#40291c'), .3, .9, worn=.22, shine=.05); pr.wood(s, add([lathe([(.0001, 0), (.006, 0), (.0062, .003), (.0001, .004)], 10).move(x, .0355, -.0185) for x in np.linspace(X0 + .07, X1 - .07, 9)]), ('#7a5a3a', '#4a3424'), .3)
    # cleats across the ends, with their nails
    pr.wood(s, add([box(x - .030, x + .030, -.001, .010, .004, LEN - .004, .005, (2, 1, 30), .002, 31 + int(x > 0), long='z') for x in (X0 + .034, X1 - .034)]), ('#5e412b', '#422c1e'), .3, worn=.15)
    pr.iron(S, lay_on(add([ball(.0062, .0030, .0062, 8).move(x + q, .0105, z) for x in (X0 + .034, X1 - .034) for q, z in ((-.012, .06), (.012, .20), (-.012, .34), (.012, .50), (-.012, .66), (.012, .80), (-.012, .93))])), .25, ink=.7)
    # the cupboard: front with three framed panels, the middle one a door on straps; cheeks that follow the slope
    y1, y0, zf = SL['y0'] - .050, .20, SL['z0'] + .035; F = [box(X0 + .02, X1 - .02, a, b, zf - .004, zf + .030, .006, (40, 1, 1), .003, 41 + i) for i, (a, b) in enumerate(((y1 - .055, y1 + .01), (y0, y0 + .07)))]; xs = (X0 + .02, -.40, .40, X1 - .09)
    F += [box(x, x + .07, y0, y1, zf - .006, zf + .030, .006, (1, 8, 1), .003, 51 + i, long='y') for i, x in enumerate((X0 + .02, -.40, .33, X1 - .09))]; F += [box(a + .07, b, y0 + .06, y1 - .05, zf + .012, zf + .022, .004, (8, 8, 1), .003, 61 + i, long='y') for i, (a, b) in enumerate(zip((X0 + .02, -.40, .33), (-.40, .33, X1 - .09)))]
    pr.wood(S, add(F), ('#563b27', '#3c281b'), .34, worn=.2)
    ck = [(SL['z0'] + .03, y0), (SZ + SD - .02, y0), (SZ + SD - .02, SY - .04), (SZ, SY - .05), (SL['z0'] + .03, SL['y0'] - .045)]
    pr.wood(S, add([plate(ck, .026, .003).place((x, 0, 0), (0, 0, 1), (0, 1, 0), (1, 0, 0)) for x in (X0 + .03, X1 - .056)] + [box(X0 + .03, X1 - .03, y0, SY - .05, SZ + SD - .045, SZ + SD - .02, .006, (30, 8, 1), .003, 71)]), ('#523824', '#38261a'), .34)
    L = [lathe([(.036, 0), (.036, .035), (.020, .055), (.030, .085), (.032, .12), (.022, .15), (.034, .165), (.034, .21)], 16).move(x, 0, z) for x in (X0 + .07, X1 - .07) for z in (SL['z0'] + .07, SZ + SD - .07)]; pr.wood(S, add(L), ('#5a3e29', '#3e2a1c'), .3, worn=.3)
    I = []
    for y in (y0 + .10, y1 - .10): I.append(plate([(0, -.012), (.17, -.010), (.21, -.022), (.235, 0), (.21, .022), (.17, .010), (0, .012)], .005, .0012).move(-.335, y, zf - .008)); I += [ball(.0052, .0052, .004, 8).move(-.335 + q, y, zf - .009) for q in (.02, .08, .14)]
    pr.iron(S, add(I + [rbox(.055, .075, .008, .004).move(.285, (y0 + y1) / 2 + .03, zf - .004)]), .2, ink=.8); S.add(box(.281, .289, (y0 + y1) / 2 + .012, (y0 + y1) / 2 + .036, zf - .0095, zf - .007, .0005), 'plain', '#07060a', ink=.2)


def shelf(S):
    """the level shelf at the head of the slope: the rod the Codex is chained to, his candle, ink, sand, the copy he works at"""
    R = rng(91); pr.wood(S, add([box(X0 - .02, X1 + .02, SY - .034, SY, SZ - .008, SZ + SD / 2 - .001, .008, (60, 1, 4), .0024, 5, 5), box(X0 - .02, X1 + .02, SY - .034, SY + .0006, SZ + SD / 2 + .001, SZ + SD + .01, .008, (60, 1, 4), .0024, 6, 5)]), ('#65462e', '#472f20'), .34, .9, worn=.12, shine=.03)
    # the rod, on three stirrups, just under the shelf's lip
    e = On(S); rod = [(X0 + .10, .026, LEN - .022), (X1 - .10, .026, LEN - .022)]; pr.iron(S, lay_on(add([tube(rod, .0062, 9)] + [ball(.0105, n=9).move(*q) for q in rod] + [sweep(np.stack([0 * t + x, .004 + np.sin(t) * .031, LEN - .022 + np.cos(t) * .016], 1), [(-.007, -.002), (.007, -.002), (.007, .002), (-.007, .002)], up=(1, 0, 0)) for x in (X0 + .16, .42, X1 - .16) for t in [np.linspace(-.1, np.pi + .1, 12)]])), .15, ink=.8)
    c = LAY['light']['lamps'][1][0]; b = kit.B(); ts.candle(b, (c[0], c[2]), SY, .076, .0180); ts.put_in(S, b)
    # the Codex's chain: off its staple, over the rod, along the shelf to a ring let into the wood
    x = GX - WL - .040 + .20; p0 = O + U * x + N_ * .020 + V_ * (ZT + .036); K = smooth_path([p0, O + U * (x + .004) + N_ * .040 + V_ * (LEN - .022), (x + .014, SY + .008, SZ + .012), (x + .050, SY + .006, SZ + .045), (x + .105, SY + .006, SZ + .040), (x + .145, SY + .006, SZ + .075), (x + .150, SY + .010, SZ + .115)], 3); pr.iron(S, add([chain(a, b_, .030, .0040, .0) for a, b_ in zip(K[:-1:2], K[2::2])]), .15, ink=.8); pr.iron(S, add([tube([(x + .150 + np.cos(a) * .014, SY + .006 + .004 * np.sin(a), SZ + .127 + np.sin(a) * .014) for a in np.linspace(0, 6.283, 17)], .0032, 7, closed=True), lathe([(.0001, 0), (.012, 0), (.010, .004), (.0001, .006)], 12).move(x + .150, SY, SZ + .141)]), .2, ink=.8)
    # ink in a horn set through the shelf, a second quill in it; the sand caster; red in a mussel shell
    x, z = -.46, SZ + .10; S.add(lathe([(.0001, .001), (.026, .001), (.031, .010), (.030, .030), (.020, .040), (.015, .043), (.0165, .052), (.0115, .053), (.0105, .040)], 22).move(x, SY, z), 'food', '#3c3f45', '#23262b', (.1, 1.2), shine=.55); S.add(ball(.0104, .0012, .0104, 12).move(x, SY + .046, z), 'plain', '#07060a', shine=1.2)
    x2 = -.62; S.add(lathe([(.020, 0), (.024, .004), (.021, .020), (.026, .044), (.028, .050), (.022, .051), (.0001, .047)], 20).move(x2, SY, z + .02), 'wood', '#7c5a38', '#54391f', (2, 0, .2, .4), shine=.2); S.add(add([ball(.0018, .0006, .0018, 6).move(x2 + np.cos(a) * r_, SY + .0498, z + .02 + np.sin(a) * r_) for r_, n_ in ((.007, 6), (.014, 11)) for a in np.arange(n_) * 6.283 / n_]), 'plain', '#1a120c', ink=0)
    copy_desk(S)


def canvas_at(x, y, z):
    """the room's point at depth z that the camera sees where his drawing has (x, y) on its canvas: what he touches is built to the hand that touches it"""
    c = T.room; k = A(KEEPER['p'], float); q = k + ((x - 300) / 325, (790 - y) / 325, 0); e = A((c['cx'], c['E'], c['cz'])); d = q - e; return e + d * ((z - e[2]) / d[2])


def copy_desk(S):
    """his own small desk set on the shelf, turned to where he stands. Its near edge runs under his hands as the one in his drawing does (keeper_lucan.js slope()), the board leans a little toward us, the leaf lies on it"""
    za, D, tau = SZ + .070, .225, np.radians(17); a, b = canvas_at(392, 402, za), canvas_at(566, 337.3, za); u = b - a; L_ = np.linalg.norm(u); u /= L_; w = A((0, np.sin(tau), np.cos(tau))); w -= u * (w @ u); w /= np.linalg.norm(w); nn = np.cross(w, u)
    lo = lambda t, v: a + u * (L_ * t) + w * (D * v) - nn * .016; xa, xb = lo(.07, .06)[0], lo(.95, .06)[0]; P_ = []
    for v in (.06, .90): p, q = lo(.07, v), lo(.95, v); P_.append(plate([(xa, SY), (xb, SY), (xb, q[1]), (xa, p[1])], .013, .002).move(0, 0, p[2]))
    pr.wood(S, add(P_ + [box(xb - .013, xb, SY + .002, lo(.95, .06)[1] - .004, lo(0, .06)[2] + .012, lo(0, .90)[2] + .004, .003, (1, 5, 3), .002, 81, long='y')]), ('#6e4e34', '#4c3423'), .3); p, q = lo(.07, .06), lo(.95, .06)
    pr.wood(S, plate([(xa + .045, SY + .030), (xb - .045, SY + .030), (xb - .045, q[1] - .055), (xa + .045, p[1] - .030)], .005, .002).move(0, 0, p[2] - .004), ('#5c402a', '#3e2a1c'), .3)
    fr = lambda m: m.place(a, u, nn, w); pr.wood(S, fr(box(-.014, L_ + .006, -.016, -.002, 0, D, .004, (8, 1, 4), .002, 83)), ('#74533a', '#523a27'), .3, worn=.2); pr.wood(S, fr(box(-.020, -.006, -.016, .014, 0, D, .003, (1, 1, 4), .002, 84, long='z')), ('#5e412b', '#422c1e'), .3)
    S.add(fr(tk.sheet(tk.ragged([(.012, .016), (L_ - .012, .014), (L_ - .014, D - .012), (.014, D - .014)], .012, .0014, 7), .0002, .0010, lambda a_, c: .004 * (a_ / L_) ** 2, .02, 3, .003)), 'paper', '#c2b38a', '#7a1e18', (.0125, .055, .12, 0), shine=.05)
    # his hands and the near forearm, unseen: their shadow lies on the leaf
    H = [canvas_at(x, y, za + .09) for x, y in ((440, 366), (462, 372), (478, 356), (500, 350), (530, 334))]; S.add(add([ball(.034, .020, .034, 10).move(*h) for h in H] + [tube([tuple(canvas_at(330, 414, za + .12)), tuple(H[0])], [.05, .034], 9)]), 'plain', see=False)


# ================================================================== the Codex
def height(a, w):
    """how high the topmost leaf lies, a metres from the gutter: up steeply out of the sewing, then level, falling a little to the fore-edge"""
    a = np.clip(np.asarray(a, float), 0, None); return BOARD + .010 + (TOPN - BOARD - .010) * (1 - np.exp(-(a / .022) ** 1.2)) + .0035 * np.exp(-((a - .11) / .07) ** 2) - .006 * np.clip(a / w, 0, 1.2) ** 3
def rise(x, z):
    w = np.where(x < GX, WL, WR); return height(np.abs(x - GX), w) + .0011 * geo.fbm(np.stack([x * 4, z * 4, 0 * x], -1), 61, 2) * np.clip(np.abs(x - GX) / .08, 0, 1)
LEAF = ('#b3a88c', '#9c8f70')


def codex(S, near=True):
    R = rng(5); q = .040; ox0, ox1, oz0, oz1 = GX - WL - q, GX + WR + q, ZB - .031, ZT + .031
    # the boards, red leather over oak; blind lines round them; between them the hollow back with its raised bands, seen at head and tail
    bd = [box(ox0, GX - .022, .001, BOARD, oz0, oz1, .0045, (24, 1, 30), .0009, 3, long='z'), box(GX + .022, ox1, .001, BOARD, oz0, oz1, .0045, (24, 1, 30), .0009, 4, long='z')]
    LE = ('#5e221c', '#3a1512'); S.add(add(bd), 'leather', *LE, shine=.10)
    S.add(grid(lambda u, v: (GX - .030 + .060 * u, .0025 + .0125 * np.sin(u * np.pi), oz0 + .002 + (oz1 - oz0 - .004) * v), 12, 40).one(), 'leather', *LE, shine=.12)
    for z in (oz0 + .0045, oz1 - .0045): S.add(add([tube([(a, BOARD + .0002, z), (b, BOARD + .0002, z)], .0009, 4) for a, b in ((ox0 + .02, GX - .04), (GX + .04, ox1 - .02))]), 'plain', '#2a0e0b', ink=0)
    # brass at the four corners, a boss on each, and the staple of its chain
    C = []
    for cx, cz, sx, sz in ((ox0, oz0, 1, 1), (ox1, oz0, -1, 1), (ox0, oz1, 1, -1), (ox1, oz1, -1, -1)):
        o = [(-.003, -.003), (.085, -.003), (.080, .008), (.055, .013), (.040, .022), (.022, .040), (.013, .055), (.008, .080), (-.003, .085)]; C.append(plate([(cx + a * sx, cz + b * sz) for a, b in o], .0022, .0006).place((0, BOARD + .0022, 0), (1, 0, 0), (0, 0, 1), (0, -1, 0))); C += [ball(.0024, .0018, .0024, 8).move(cx + a * sx, BOARD + .0026, cz + b * sz) for a, b in ((.070, .0035), (.0035, .070), (.010, .010))]
        C.append(add([box(min(cx - .004 * sx, cx + .001 * sx), max(cx - .004 * sx, cx + .001 * sx), 0, BOARD + .002, min(cz, cz + .08 * sz), max(cz, cz + .08 * sz), .001), box(min(cx, cx + .08 * sx), max(cx, cx + .08 * sx), 0, BOARD + .002, min(cz - .004 * sz, cz + .001 * sz), max(cz - .004 * sz, cz + .001 * sz), .001)]))
    S.add(add(C), 'brass', '#a07a38', '#5a4522', (-.05,), shine=.06, gloss=9)
    # the leaves: gatherings whose edges step out one under another, none quite in line with the next
    for s, w in ((-1, WL), (1, WR)):
        for k in range(7):
            t = (k + 1) / 7; n = TOPN - .0055 - (TOPN - .006 - BOARD - .003) * t; e = .0018 + .0230 * t ** 1.1; f = .0024 * (k + 1); ph = R.random(4) * 6
            def edge(u, v, s=s, w=w, n=n, e=e, ph=ph, k=k): z = ZB - f + (HB + 2 * f) * v; return GX + s * (w - .055 + (.055 + e + .0009 * np.sin(z * 21 + ph[0]) + .0006 * np.sin(z * 67 + ph[1])) * u), n - .0045 * u ** 2 + .0008 * np.sin(z * 15 + ph[2]) * u, z
            S.add(thick(grid(edge, 6, 60), .0042).one(), 'hide', *(('#a8976c', '#83704a') if k % 2 else ('#b7a67c', '#917e56')), shine=.05, ink=.42)
            def foot(u, v, s=s, w=w, n=n, ph=ph, k=k, top=0): a = .010 + (w - .012) * u; h = np.minimum(height(a, w) - .0045 - .0042 * k, n + .004); z = (ZB - .0024 * (k + 1) - .0005 * np.sin(a * 31 + ph[3])) if not top else (ZT + .0024 * (k + 1) + .0005 * np.sin(a * 27 + ph[1])); return GX + s * a, np.maximum(h, BOARD), z + (.03 if not top else -.03) * v
            for top in (0, 1): S.add(thick(grid(lambda u, v, foot=foot, top=top: foot(u, v, top=top), 60, 3), .0036).one(), 'hide', *(('#a8976c', '#83704a') if k % 2 else ('#b7a67c', '#917e56')), shine=.05, ink=.42)
    # the two open pages: one skin each, from the sewing to the edge
    for s, w, sd in ((-1, WL, 11), (1, WR, 17)):
        x = lambda a: GX + s * a; o = tk.ragged([(x(.0015), ZB + .001), (x(w * .5), ZB), (x(w), ZB + .001), (x(w + .001), ZB + HB * .5), (x(w), ZT), (x(w * .5), ZT - .001), (x(.0015), ZT)], .012, .0010, sd); S.add(tk.sheet(o, 0.0, .0010, rise, .0125, sd, .0016), 'sheet', *LEAF, (0, 0, 0, .45), shine=0, ink=.9)
    # the sewing in the gutter, and the headbands, red and undyed thread over a cord
    S.add(add([tube([(GX - .003, float(height(.003, WL)) + .001, z), (GX, float(height(0, WL)) + .0005, z + .004), (GX + .003, float(height(.003, WL)) + .001, z + .008)], .0009, 4) for z in np.arange(ZB + .05, ZT - .05, .031)]), 'straw', '#8a7a56', '#5e5136', ink=.2)
    for z in (ZB - .0035, ZT + .0035):
        t = np.linspace(-1, 1, 23); c = np.stack([GX + t * .034, .016 + .026 * np.abs(t) ** .8, 0 * t + z], 1); S.add(tube(c, .0042, 8), 'straw', '#b7a67c', '#8c7a54', ink=.8); S.add(add([tube(c[i:i + 2] + (0, .0004, 0), .0046, 8) for i in range(0, 22, 3)]), 'straw', '#8a2a1e', '#5a1812', ink=.5)
    ribbons(S); ornament(S, near)
    # its chain, from the staple on the left board up to the rod
    S.add(add([rbox(.030, .006, .020, .002).move(ox0 + .20, BOARD + .003, oz1 - .004)]), 'iron', '#565b66', '#5e3a26', (.1, 26, .2), shine=.5); 


def ribbons(S):
    """two silk markers sewn in at the head: down the gutter, out at the foot, over the ledge"""
    for x, c, l, sd in ((-.0045, ('#8c2420', '#541412'), .078, 1), (.0050, ('#2f4c70', '#1b2d46'), .060, 2)):
        g = float(height(0, WL)); K = [(GX + x * .3, g + .012, ZT - .002), (GX + x * .8, g + .006, ZT - .06), (GX + x, g + .005, ZB + HB * .5), (GX + x * 1.6, g + .008, ZB + .05), (GX + x * 2.6, g + .010, ZB + .002), (GX + x * 4.2, .038, ZB - .020), (GX + x * 5.4, .0385, -.012), (GX + x * 5.8, .036, -.034), (GX + x * 6.2, .016, -.0415), (GX + x * 6.8, -l * .55, -.043)]
        Q = smooth_path(K, 9); S.add(sweep(Q, [(-.0052, -.0005), (.0052, -.0005), (.0052, .0005), (-.0052, .0005)], up=(0, 1, 0)), 'cloth', *c, (0, 900, 0, .1), shine=.22, gloss=8, ink=.7)


def _on(x, z, n=.0014): return x, float(rise(A([x]), A([z]))[0]) + n + .0020, z
def ornament(S, near=True):
    """what the limner did before the scribe came: red ruling, prickings, a vine up two margins, and a hare in it"""
    def line(a, b, c, r, wob=.0004):
        t = np.linspace(0, 1, 40); q = [_on(a[0] + (b[0] - a[0]) * k + wob * np.sin(k * 23 + a[0] * 9), a[1] + (b[1] - a[1]) * k + wob * np.sin(k * 31 + a[1] * 7), .0010 + (.0007 if a[1] == b[1] else 0)) for k in t]; S.add(tube(q, r, 4), 'plain', c, ink=0, shadow=False)
    for (x, y, w, h), s in ((LAY['left'], -1), (LAY['right'], 1)):
        a, b = at(x - 9, y - 8, .055), at(x + w + 9, y + h + 6, .055)
        for xx in (a[0], b[0]): line((xx, ZB + .004), (xx, ZT - .004), '#a5604c', .00055)
        for zz in (a[1], b[1]): line((GX + s * .045, zz), (GX + s * (WL - .004), zz), '#a5604c', .00055)
        S.add(add([ball(.0013, .0006, .0013, 6).move(*_on(GX + s * (WL - .0075), z, .0008)) for z in np.arange(b[1] + .01, a[1], .0245)]), 'plain', '#5a4630', ink=0, shadow=False)
    R = rng(77); G = []      # the fall of the leaf into the gutter, hatched
    for sd in (-1, 1) if near else ():      # from the door these run together into a black seam
        z = ZB + .012
        while z < ZT - .012:
            a0, l = .004, .005 + .017 * R.random() ** 1.8; G.append(tube([_on(GX + sd * (a0 + l * t), z + .0012 * np.sin(t * 2 + z * 40), .0004) for t in (0, .3, .65, 1)], [.0006, .0006, .0004, .0001], 4)); z += .0026 + .0022 * R.random()
    if G: S.add(add(G), 'plain', '#96845f', ink=0, shadow=False)


IVY = (('#55643c', '#39556e'), ('#5c6a34', '#8a6a2a'), ('#39556e', '#6a4a62'), ('#4a4a44', '#7a3226'), ('#55643c', '#8a4a2a'), ('#39556e', '#55643c'))
def vine(S, Kx, seed, cols, dens=.030):
    """a stem along Kx with ivy at both sides and a berry here and there"""
    r = rng(seed); Q = smooth_path([(a, 0, b) for a, b in Kx], 14); q = [_on(a, b, .0012) for a, _, b in Q]; S.add(tube(q, .0011, 5), 'plain', '#5a5636', ink=0, shadow=False); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); G, H, B = [], [], []
    for i, t in enumerate(np.arange(.01, d[-1], dens)):
        c = A([np.interp(t, d, Q[:, k]) for k in (0, 2)]); c2 = A([np.interp(t + .004, d, Q[:, k]) for k in (0, 2)]); v = (c2 - c) / max(np.linalg.norm(c2 - c), 1e-9); sd = 1 if i % 2 else -1; n = A((-v[1], v[0])) * sd; l = .0085 + .003 * r.random(); e = c + n * l + v * l * .5
        S.add(tube([_on(*c, .0012), _on(*((c + e) / 2 + v * .002), .0014), _on(*e, .0013)], .0007, 4), 'plain', '#4a4a30', ink=0, shadow=False)
        if (i + seed) % 5 == 3: B.append(ball(.0031, .0012, .0031, 10).move(*_on(*e, .0012)))
        else:      # an ivy leaf: three lobes
            an = np.degrees(np.arctan2(n[0] + v[0] * .5, n[1] + v[1] * .5)); o = [(0, -.0030), (.0040, -.0042), (.0066, -.0006), (.0042, .0016), (.0030, .0058), (0, .0092), (-.0030, .0058), (-.0042, .0016), (-.0066, -.0006), (-.0040, -.0042)]; k = 1.25 + .5 * r.random(); m = plate([(a * k, b * k) for a, b in o], .0006).place((0, 0, 0), (1, 0, 0), (0, 0, 1), (0, -1, 0)).rot('y', an); (G if i % 3 else H).append(m.move(*_on(*e, .0016)))
    S.add(add(G), 'plain', cols[0], ink=.35, shadow=False); S.add(add(H), 'plain', cols[1], ink=.35, shadow=False); S.add(add(B), 'plain', '#a03424', ink=.35, shadow=False) if B else None


def limning(k, part=None):
    """each part of the Codex has its own corner of ivy and its own beast at the foot of a page. part: a, b the two sprigs, c the beast (each its own picture for the game, or the sheet grows to the size of the book)"""
    b = kit.B(); xl, xr = GX - WL + .019, GX + WR - .021; T_, B_ = ZT, ZB; sv = lambda x, d, z0, n: [(x + d * (.006 if i % 2 else -.004), z0 + i * .085 * n) for i in range(5)]
    P_ = (([(xl + .012, T_ - .012), (xl + .001, T_ - .10), (xl + .007, T_ - .24), (xl - .001, T_ - .38), (xl + .006, T_ - .52)], [(xl + .045, T_ - .015), (xl + .11, T_ - .011), (xl + .185, T_ - .015)]),
          ([(xr - .001, B_ + .14), (xr - .007, B_ + .28), (xr + .001, B_ + .40)], [(xr - .40, B_ + .016), (xr - .28, B_ + .021), (xr - .15, B_ + .015)]),
          ([(xr - .010, T_ - .012), (xr + .001, T_ - .09), (xr - .006, T_ - .20), (xr + .001, T_ - .31)], [(xr - .05, T_ - .014), (xr - .12, T_ - .011), (xr - .20, T_ - .015)]),
          ([(xl + .010, B_ + .012), (xl + .001, B_ + .10), (xl + .007, B_ + .22), (xl, B_ + .34)], [(xl + .05, B_ + .016), (xl + .15, B_ + .021), (xl + .26, B_ + .015)]),
          ([(xl + .002, T_ - .30), (xl - .003, T_ - .40), (xl + .005, T_ - .52), (xl - .001, T_ - .62)], [(xr - .30, B_ + .016), (xr - .18, B_ + .021), (xr - .05, B_ + .015)]),
          ([(xl + .002, B_ + .16), (xl + .007, B_ + .28), (xl - .001, B_ + .40), (xl + .005, B_ + .50)], [(xl + .24, B_ + .016), (xl + .36, B_ + .021), (xl + .48, B_ + .015)]))[k]
    for i, q in enumerate(P_):
        if part in (None, 'ab'[i]): vine(b, q, 3 + 2 * k + i, IVY[k])
    if part in (None, 'c'): beast(b, k)
    return b


# each beast: where it stands (stage px), then parts: (outline or line, colour, height, ink); px, y up
BEASTS = (
    ((470, 868), [([(0, 6), (3, 9), (8, 12), (14, 13), (20, 12), (25, 13), (28, 16), (25, 22), (20, 27), (22, 28), (28, 23), (31, 18), (34, 17), (31, 24), (33, 25), (37, 17), (41, 14), (43, 11), (40, 9), (35, 8), (33, 6), (38, 3), (44, 1), (43, -1), (36, 0), (29, 4), (21, 4), (14, 3), (8, 0), (-1, -3), (-7, -4), (-7, -2), (-1, 0), (3, 3), (0, 3), (-3, 5), (-2, 7)], '#8c6a46', 0, .55), ([(37.2, 13.2), (38.6, 13.8), (39, 12.8), (37.8, 12.4)], '#20140c', 2, 0), ([(41, 9.4), (58, 17), (58.4, 16), (41.4, 8.4)], '#d8ceb0', 2, .3), ([(24, 2.6), (30, 4), (42, 9), (41, 10), (33, 9.5), (27, 6.5)], '#d8ceb0', 1, .3)]),
    ((770, 874), [([(-6, 9), (10, 10.5), (18, 10), (24, 6), (30, 8), (34, 13), (36, 18), (39, 20.4), (45, 19.6), (40, 23.2), (36, 25), (31, 24), (28, 20), (19, 18), (8, 14)], '#23262e', 0, .5), ([(23, 7.5), (29, 9), (32, 14), (28, 16), (23, 12)], '#d8ceb0', 1, .2), ([(10, 12), (20, 12.4), (26, 16), (19, 17)], '#33506a', 1, .2), ([(35, 21.8), (36, 22.8), (37, 21.8), (36, 21)], '#d8ceb0', 2, 0), 'l', [(26, 7), (25, 1), (29, 0)], [(29, 8), (30, 1), (34, 0)], ([(45, 22), (47, 22.6), (49.4, 21.6), (50, 19), (48.6, 16.8), (46, 16.6), (44.4, 18.4)], '#cdbf98', 2, .5)]),
    ((300, 874), [([(-4, 11), (4, 16), (12, 17), (18, 15), (26, 16), (34, 17), (37, 21), (38, 25.5), (41, 22), (44, 21), (51, 16.5), (46, 14.6), (42, 13), (40, 9), (43, 3), (45, 0), (41, 0), (37, 7), (33, 9), (27, 9), (24, 5), (21, 2), (19, 0), (15.5, 0), (17, 4), (18, 9), (12, 11), (4, 8), (-3, 8)], '#a35a2c', 0, .55), ([(-4, 11), (1.5, 14), (3, 9), (-3, 8)], '#d8ceb0', 1, .2), ([(33, 9.4), (38, 8.4), (42, 13), (47, 15), (42, 16), (37, 13.5)], '#d8ceb0', 1, .1), ([(42.6, 18.6), (43.8, 19), (44, 18), (43, 17.6)], '#20140c', 2, 0), ([(49.6, 17), (51, 16.5), (50, 15.9)], '#20140c', 2, 0), 'l', [(30, 9), (31, 4), (30, 0), (33, 0)], [(22, 9), (27, 4), (29, 0), (32, 0)]]),
    ((1060, 874), [([(6, 1), (14, 1), (18, 6), (19, 14), (17, 19), (18, 25.5), (13.6, 23), (10, 23.4), (6.4, 23), (2, 25.5), (3, 19), (1, 14), (2, 6)], '#7a6242', 0, .55), ([(6.4, 3), (13.6, 3), (15.6, 8), (14.6, 14), (10, 15.4), (5.4, 14), (4.4, 8)], '#c0ab82', 1, .15), ([(4.4, 20.6), (10, 21.6), (15.6, 20.6), (15, 16.6), (10, 15), (5, 16.6)], '#a48c64', 1, .15), ([(9.2, 17.6), (10.8, 17.6), (10, 15)], '#2a1c10', 2, 0), 'l', [(5.6, 18.6), (7.2, 17.8), (8.6, 18.6)], [(11.4, 18.6), (12.8, 17.8), (14.4, 18.6)], [(7, 12), (7.6, 11)], [(10, 11.6), (10, 10.4)], [(13, 12), (12.4, 11)], [(8.4, 8.6), (8.6, 7.4)], [(11.6, 8.6), (11.4, 7.4)], [(7, 1), (6.4, -1)], [(13, 1), (13.6, -1)], [(-8, -1), (30, -1.4)]]),
    ((560, 874), [([(0, 4), (3, 12), (9, 18), (18, 20), (27, 17), (32, 11), (32, 2), (6, 1)], '#5a4836', 0, .5), ([(28, 13), (33, 10.6), (38, 7), (43, 4.4), (42, 3), (36, 1.6), (29, 1.6), (27, 7)], '#a58a66', 1, .4), ([(35, 7.4), (36.2, 7.8), (36.4, 6.8), (35.4, 6.4)], '#20140c', 2, 0), ([(42, 5), (44, 4.6), (43, 3)], '#20140c', 2, 0), 'l', *[[(18 + np.cos(a) * r0, 5 + np.sin(a) * r0 * .82), (18 + np.cos(a + .16) * (r0 + 5.5), 5 + np.sin(a + .16) * (r0 + 5.5) * .84)] for r0, n in ((7, 7), (13, 10)) for a in np.linspace(.35, 2.9, n)], [(10, 1), (10, -1)], [(28, 1), (28, -1)], ([(12, 18.6), (12.6, 22.6), (16, 24), (19.4, 22.4), (19.8, 19), (16, 17.6)], '#a03424', 2, .5)]),
    ((960, 874), [([(4, 0), (20, 0), (21, 6), (24, 11), (30, 14), (34, 13.4), (34, 16.6), (28, 17.6), (22, 16), (22, 19), (24, 22), (23.6, 27.6), (20, 25), (16, 25), (12.6, 27.6), (12.6, 22), (12, 18.6), (8, 14), (5, 8), (1, 8), (-4, 13), (-7, 12), (-3, 5.6), (2, 2)], '#3a332e', 0, .5), ([(17, 6), (20, 9), (20, 15), (16.6, 16), (14.6, 12)], '#cbbd98', 1, .1), 'l', [(15, 21.6), (16.4, 20.8), (17.6, 21.6)], [(19.6, 21.6), (21, 20.8), (22.2, 21.6)], ([(17.8, 19.4), (19.4, 19.4), (18.6, 18.4)], '#a05a4a', 2, 0)]))
def beast(S, k):
    (sx, sy), P_ = BEASTS[k]; q = at(sx, sy, TOPN); u = 1 / 800.; hgt = float(rise(A([q[0]]), A([q[1]]))[0]) + .0030; put = lambda m, n: m.place((q[0], hgt + .0006 * n, q[1]), (1, 0, 0), (0, 0, 1), (0, -1, 0))
    for p in P_:
        if p == 'l': continue
        if isinstance(p, tuple) and isinstance(p[1], str): o, c, n, i = p; o = A(o, float) * u; o = smooth_path(np.c_[o, 0 * o[:, 0]], 3, closed=True)[:, :2] if len(o) > 6 else o; S.add(put(plate(o, .0004), n), 'plain', c, ink=i, shadow=False)
        else: o = A(p, float) * u; S.add(put(tube(np.c_[o, 0 * o[:, 0]], .00062, 5), 3), 'plain', '#1e140c' if k not in (4,) else '#2a2018', ink=0, shadow=False)


def written(S, w):
    """the writing as it is seen from the door, word by word; near the desk the game writes the real words, and these are gone"""
    c = mix_(LEAF[0], '#4a3420', .72 * w); rd = mix_(LEAF[0], '#8a2a1e', .72 * w); r = rng(3); L, H = [], []
    def words(x0, x1, y, th, out):
        x = x0
        while x < x1 - 12:
            l = min(8 + 30 * r.random() ** 1.3, x1 - x); p, q = at(x, y, TOPN), at(x + l, y, TOPN); n = max(3, int(l / 5)); out.append(tube([_on(p[0] + (q[0] - p[0]) * t, p[1] + .0016 * (r.random() - .5), .0002) for t in np.linspace(0, 1, n)], th, 4)); x += l + 5 + 4 * r.random()
    x, y, wd, h = LAY['left']; words(x + wd * .30, x + wd * .70, y + 24, .0048, H)
    for k in range(14): words(x + 14, x + wd * (.40 + .22 * r.random()), y + 82 + k * 40, .0024, L); words(x + wd - 100 - 40 * r.random(), x + wd - 30, y + 82 + k * 40, .0016, L)
    x, y, wd, h = LAY['right']; words(x + wd * .24, x + wd * .76, y + 24, .0048, H); words(x + wd * .2, x + wd * .8, y + 58, .0024, L)
    for k in range(8): words(x + wd * .52, x + wd - 16 - 40 * r.random(), y + 92 + k * 25, .0018, L)
    for k in range(12): words(x + 16, x + wd - (14 + 26 * r.random() if k % 4 != 3 else 220), y + 312 + k * 25, .0018, L)
    S.add(add(L), 'plain', c, ink=0, shadow=False); S.add(add(H), 'plain', rd, ink=0, shadow=False)


def mix_(a, b, t): p = [int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t for i in (1, 3, 5)]; return '#%02x%02x%02x' % tuple(int(round(v)) for v in p)


# ================================================================== what the game moves
def tongue(k, how):
    """the index: a leather tongue glued to a leaf of its own, coming out from between the others: the page lies over its root. r: not yet turned to; on: the part that lies open, drawn out further and gilt; l: turned past, at the left"""
    b = kit.B(); t = LAY['tabs']; y, h = t['y'][k], t['h']; left = how == 'l'; w = t['on'] if how == 'on' else (t['wl'] if left else t['w'] - 3 * (k % 2)); x = BK['x0'] if left else BK['x1']; d = -1 if left else 1; j = 7 if how != 'on' else 9; L = ('#5a3a28', '#3a2418') if how != 'on' else ('#74281c', '#451510'); n0 = TOPN - .011
    e = float(_q(x, y)[0]); r_ = lambda a, c: n0 - .16 * np.clip(np.abs(a - e) - .016, 0, None) + .0006 * np.sin(c * 90 + k); PQ = lambda *q: tk.lay(D.table, q, n0)
    o = tk.ragged(PQ((x - d * .8, y + 1), (x + d * (w - 18), y), (x + d * (w - 5), y + 7), (x + d * w, y + h * .5), (x + d * (w - 5), y + h - 7), (x + d * (w - 18), y + h), (x - d * .8, y + h - 1)), .010, .0007, 11 + k); b.add(tk.sheet(o, 0.0, .0028, r_, .009, 7 + k, .0008), 'leather', *L, shine=.05)
    m = PQ((x - d * 2, y + j), (x + d * (w - 19), y + j - 1), (x + d * (w - 11), y + h * .5), (x + d * (w - 19), y + h - j + 1), (x - d * 2, y + h - j)); c = np.concatenate([np.linspace(m[i], m[i + 1], 8) for i in range(4)]); ln = np.stack([c[:, 0], r_(c[:, 0], c[:, 1]) + .0030, c[:, 1]], 1)
    b.add(tube(ln, .0010, 5), 'brass' if how == 'on' else 'plain', '#c89a48' if how == 'on' else '#a5683c', '#7a5a28', (-.2,) if how == 'on' else (0, 0, 0), ink=.15, shine=.5)
    for i, (wd, f) in enumerate(((13, .42), (7, .22))):      # what the page's edge throws on it, darker toward the root
        z = np.linspace(y + 1.5, y + h - 1.5, 26); g = [x + d * (wd + 1.6 * np.sin(q * .21 + i * 2) + .8 * np.sin(q * .63 + k)) for q in z]; q = np.concatenate([PQ(*[(x - d * .8, v) for v in z]), PQ(*list(zip(g, z)))[::-1]]); V = np.stack([q[:, 0], r_(q[:, 0], q[:, 1]) + .0044 + .0004 * i, q[:, 1]], 1); n = len(z); a = np.arange(n - 1); b.add(Mesh(V, np.concatenate([np.stack([a, a + 1, 2 * n - 2 - a], 1), np.stack([a, 2 * n - 2 - a, 2 * n - 1 - a], 1)])).one(), 'plain', mix_('#120a06', L[0], f), ink=0, shine=0, shadow=False)
    p0, p1 = _q(x - d * 4, y - 3), _q(x + d * .4, y + h + 3); b.add(box(min(p0[0], p1[0]), max(p0[0], p1[0]), TOPN - .0002, TOPN + .0024, min(p0[1], p1[1]), max(p0[1], p1[1]), .0002, (1, 1, 8)), 'sheet', *LEAF, (0, 0, 0, .45), shine=0, ink=0, shadow=False)      # the edge of the page over it
    q = [_q(x + d * (.2 + .5 * np.sin(v * .3)), v) for v in np.linspace(y - 3, y + h + 3, 14)]; b.add(tube([(a[0], TOPN + .0026, a[1]) for a in q], .0007, 4), 'plain', '#2a1c12', ink=0, shadow=False); return b


def album():
    """the Album, shut: morocco gone brown at the edges, gilt corners and a clasp, its ribbon hanging out"""
    b = kit.B(); x, y, w, h = LAY['album']['rect']; q = P((x, y + h), (x + w, y)); x0, z0, x1, z1 = q[0, 0], q[0, 1], q[1, 0], q[1, 1]; t = .046; LE = ('#5c2a1c', '#401a12'); sp = .012
    b.add(add([box(x0, x1, 0, .005, z0, z1, .002, (8, 1, 10), .0006, 3, long='z'), box(x0 + .001, x1, t - .006, t, z0, z1, .0032, (10, 1, 12), .0008, 4, long='z')]), 'leather', *LE, shine=.04)
    b.add(add([box(x0 + .012, x1 - .0055 - .0006 * k, .005 + .0058 * k, .0105 + .0058 * k, z0 + .005 + .0004 * (k % 3), z1 - .005, .0012, (1, 1, 8), .0005, 20 + k) for k in range(6)]), 'hide', '#b3a278', '#8a7850', ink=.45)
    b.add(grid(lambda u, v: (x0 + .010 - .0135 * np.sin(u * np.pi) ** .7, .001 + (t - .002) * u, z0 + (z1 - z0) * v), 12, 24).one(), 'leather', *LE, shine=.14); b.add(add([tube([(x0 + .012 - .0165 * np.sin(u * np.pi) ** .7, .001 + (t - .001) * u, z0 + (z1 - z0) * v) for u in np.linspace(.12, 1, 10)], .0030, 6) for v in (.13, .37, .63, .87)]), 'leather', *LE, shine=.16)
    f = lambda a, c: (x0 + sp + (x1 - x0 - sp) * a, t + .0006, z0 + (z1 - z0) * c); R_ = lambda e: [f(e, e * .8), f(1 - e, e * .8), f(1 - e, 1 - e * .8), f(e, 1 - e * .8)]
    for e, r in ((.09, .0010), (.12, .0006)): c = A(R_(e) + R_(e)[:1]); b.add(tube(np.concatenate([np.linspace(c[i], c[i + 1], 6) for i in range(4)]), r, 4), 'brass', '#b88c40', '#6e5226', (-.1,), ink=.1, shine=.5)
    m = A(f(.5, .56)); g = [(0, .040), (.010, .014), (.030, 0), (.010, -.014), (0, -.040), (-.010, -.014), (-.030, 0), (-.010, .014)]; b.add(tube([(m[0] + a, m[1], m[2] + c) for a, c in g], .0011, 5, closed=True), 'brass', '#b88c40', '#6e5226', (-.1,), ink=.15, shine=.5); b.add(ball(.0085, .0032, .0085, 14).move(*m), 'brass', '#b88c40', '#6e5226', (-.1,), shine=.8)
    C = []
    for cx, cz, sx, sz in ((x1, z0, -1, 1), (x1, z1, -1, -1)): C.append(plate([(cx + a * sx, cz + c * sz) for a, c in ((-.002, -.002), (.040, -.002), (.030, .008), (.017, .012), (.012, .017), (.008, .030), (-.002, .040))], .0018, .0005).place((0, t + .0018, 0), (1, 0, 0), (0, 0, 1), (0, -1, 0)))
    zc = (z0 + z1) / 2; C.append(box(x1 - .034, x1 + .003, t - .001, t + .003, zc - .010, zc + .010, .001)); C.append(box(x1 - .001, x1 + .003, .004, t + .002, zc - .010, zc + .010, .001)); b.add(add(C), 'brass', '#a8813c', '#5a4522', (-.05,), shine=.06, gloss=9)
    r = smooth_path([(x0 + .06, .020, z0 + .02), (x0 + .062, .018, z0 - .004), (x0 + .066, .030, -.008), (x0 + .069, .038, -.018), (x0 + .072, .030, -.0365), (x0 + .076, -.020, -.040)], 7); b.add(sweep(r, [(-.0045, -.0005), (.0045, -.0005), (.0045, .0005), (-.0045, .0005)], up=(0, 1, 0)), 'cloth', '#b08a34', '#6e5420', (0, 900, 0, .1), shine=.2, ink=.7)
    a = LAY['album']['tag']; F = _Flat(t + .0004); ts.tag(b, F, *a, (a[0] - 6, a[1] - 14, .004), 3, nail=False); return b


def curl(side):
    """the corner of the next leaf, lifted by a thumb that was here before: what is turned"""
    b = kit.B(); c = LAY['curl']; s = 1 if side == 'r' else -1; q = at(*c[side], .055); d = c['d'] / 800; x0 = q[0] - s * d; z0 = q[1]
    # the leaf's corner folded over the line from (x0, z0) to (x0 + d, z0 + d)
    def f(u, v):          # u along the fold, v from the fold to the tip
        ax, az = x0 + s * d * u, z0 + d * u; k = np.minimum(u, 1 - u) * 2 * v; nx, nz = -s * .7071, .7071; r = d * .7071 * k; return ax + nx * r * .82, TOPN + .0015 + .030 * np.sin(np.clip(k, 0, 1) * 2.3) * 1.0, az + nz * r * .82
    b.add(thick(grid(f, 26, 14), .0008).one(), 'hide', '#cfc39e', '#b0a27a', shine=.06, ink=.9)
    b.add(Mesh([(x0, TOPN - .0015, z0), (x0 + s * d, TOPN - .0015, z0), (x0 + s * d, TOPN - .0015, z0 + d)], [[0, 1, 2]]), 'hide', '#a3936a', '#7e6c48', shine=.04, ink=.6); return b


def slip(i):
    """a slip of Lucan's, tucked under the thread of the page: what he will do for a price, or for nothing"""
    b = kit.B(); F = _Flat(TOPN + .001); a = LAY['slip']; ts.tag(b, F, *a, (a[0] - 10, a[1] + 10, .004), 5 + i, nail=False); return b


HEAPS = (0, 3, 8, 16, 27, 40, 56, 76, 104)
def _stand_at(): q = at(LAY['dish'][0], LAY['dish'][1] + 60); return float(q[0]), float(q[1])
SW, SDP = .200, .185
def _lvl(): x, v = _stand_at(); return O + U * x + V_ * v, (O + V_ * (v + SDP / np.cos(_a)))[1] + .004      # foot of its near edge on the slope, height of its level top
def stand(S):
    """a small stand cut to the slope so that its top is level: a dish slides off anything else"""
    f, y = _lvl(); x, z = f[0], f[2]; h = SW / 2; ck = [(z, f[1]), (z + SDP, y - .010), (z, y - .010)]
    pr.wood(S, add([plate(ck, .014, .002).place((x + s * (h - .010) - .007, 0, 0), (0, 0, 1), (0, 1, 0), (1, 0, 0)) for s in (-1, 1)] + [box(x - h + .004, x + h - .004, y - .030, y - .010, z + .002, z + .012, .003, (6, 1, 1), .002, 5)]), ('#5e412b', '#422c1e'), .3)
    pr.wood(S, box(x - h - .006, x + h + .006, y - .012, y, z - .010, z + SDP, .004, (8, 1, 6), .0018, 9), ('#74523a', '#523925'), .3, worn=.12)
def dish(level):
    """pewter, dented; your ostia"""
    b = kit.B(); f, y = _lvl(); c = (f[0], y + .001, f[2] + SDP * .48); b.add(lathe([(.0001, .003), (.052, .003), (.060, .006), (.0655, .0125), (.068, .0140), (.086, .0150), (.0895, .0165), (.0915, .0150), (.090, .012), (.070, .008), (.058, .001), (.0001, 0)], 56, wear=.0008, seed=8, crease=.35).move(*c), 'iron', '#8d8f92', '#6b655c', (-.5, 30, .10), shine=.25, gloss=8); tk.heap(b, c[0], c[1] + .003, c[2], HEAPS[level], .050 + .010 * min(1, level / 8), 7, .0180, .006); b.lies = 'stand'; return b


def till(level):
    """his pounce box, long out of pounce: what is paid for a study goes in"""
    b = kit.B(); q = T.table.at(*LAY['till'], SY); x, z = q[0], q[2]; w, d, h, t = .15, .10, .042, .007; y = SY + .001; b.wood(add([box(x - w / 2, x + w / 2, y, y + .006, z - d / 2, z + d / 2, .002, (6, 1, 4), .001, 3)] + [box(x - w / 2, x + w / 2, y, y + h, z + s * d / 2 - t / 2, z + s * d / 2 + t / 2, .002, (8, 2, 1), .0012, 5 + s) for s in (-1, 1)] + [box(x + s * w / 2 - t / 2, x + s * w / 2 + t / 2, y, y + h, z - d / 2, z + d / 2, .002, (1, 2, 5), .0012, 9 + s, long='z') for s in (-1, 1)]), ('#7c5a38', '#543a22'), 2.0, .3)
    b.brass(add([box(x + a * w / 2 - .007, x + a * w / 2 + .007, y + .002, y + h + .0012, z + c * d / 2 - .007, z + c * d / 2 + .007, .001) for a in (-1, 1) for c in (-1, 1)]), .2); tk.heap(b, x, y + .006, z, (2, 5, 9, 14, 20, 27, 35, 44, 54)[level], .040, 5, .0165, 0); b.lies = 'shelf'; return b


THINGS = {**{'tab_%d_%s' % (k, h): sloped(lambda k=k, h=h: tongue(k, h), 'slope') for k in range(6) for h in ('r', 'on', 'l')}, 'album': sloped(album), **{'limning_%d%s' % (k, q): sloped(lambda k=k, q=q: limning(k, q), 'page') for k in range(6) for q in 'abc'}, 'curl_l': sloped(lambda: curl('l'), 'page'), 'curl_r': sloped(lambda: curl('r'), 'page'), 'slip_0': sloped(lambda: slip(0), 'page'), 'slip_1': sloped(lambda: slip(1), 'page'),
          **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: till(i)) for i in range(9)}}


def odds(S):
    """a tray let into the slope: quills, the penknife, colours in shells; and the cat's opinion of wet ink"""
    x, y, w, h = 1386, 394, 164, 178; q = P((x, y + h), (x + w, y)); x0, z0, x1, z1 = q[0, 0], q[0, 1], q[1, 0], q[1, 1]; t = .008
    pr.wood(S, add([box(x0, x1, .0005, .003, z0, z1, .001, (6, 1, 6), .0006, 3)] + [box(a, b, .0005, .018, c, d, .003, (4, 1, 4), .0014, i, long=l) for i, (a, b, c, d, l) in enumerate(((x0, x1, z0 - t, z0, 'x'), (x0, x1, z1, z1 + t, 'x'), (x0 - t, x0, z0 - t, z1 + t, 'z'), (x1, x1 + t, z0 - t, z1 + t, 'z'), (x0, x1, z0 + .072, z0 + .078, 'x')))]), ('#5a3e29', '#3c291b'), .3, worn=.2)
    for i, (a, b, c, d) in enumerate(((x0 + .012, z0 + .095, x1 - .010, z0 + .110), (x1 - .012, z0 + .150, x0 + .016, z0 + .136), (x0 + .010, z0 + .176, x1 - .016, z0 + .190))): feather(S, (a, .007, b), (c, .012, d), i)
    # the penknife: horn scales, a short blade
    k0, k1, k2 = A((x0 + .018, .009, z0 + .212)), A((x0 + .098, .009, z0 + .216)), A((x1 - .014, .008, z0 + .212)); S.add(tube([k0, (k0 + k1) / 2, k1], [.0052, .0066, .0050], 10), 'hide', '#5a4028', '#38261a', shine=.4)
    v = k2 - k1; S.add(plate([(0, -.0052), (.8 * v[0], -.0050), (v[0], .0010), (.7 * v[0], .0052), (0, .0052)], .0016, .0005).place(k1, (1, 0, 0), (0, 0, 1), (0, 1, 0)), 'iron', '#a4aab6', '#7a5a48', (-.3, 20, .3), shine=1.0)
    for i, c in enumerate(('#a82c1a', '#24508e', '#c09428')): shell_(S, x0 + .034 + i * .066, z0 + .036, c, 20 + i * 50)
    ink = '#211913'      # paw prints: up the left of the desk, fainter each step
    for i, (sx, sy, an, f) in enumerate(((8, 846, 8, 1.), (52, 792, 14, .9), (22, 716, 4, .75), (62, 660, 12, .6), (30, 584, 2, .45), (66, 530, 10, .3))):
        q = at(sx, sy); c = mix_('#5c412b', ink, f); G = [ball(.0085, .0004, .0070, 12, .0006, i)] + [ball(.0040, .0004, .0050, 8).move((j - 1.5) * .0072, 0, .0125 - .0022 * abs(j - 1.5) ** 1.5) for j in range(4)]; S.add(add(G).rot('y', an).move(q[0], .0012, q[1]), 'plain', c, ink=0, shadow=False)


def feather(S, a, b, i):
    a, b = A(a), A(b); v = b - a; u = np.cross(v, (0, 1., 0)); u /= np.linalg.norm(u); S.add(tube([a, a + v * .5 + (0, .002, 0), b], [.0011, .0024, .0010], 6), 'hide', '#d2c6a4', '#a0926c', shine=.3, ink=.6); wd = (.0150, .0125, .0165)[i]
    def f(p, q): k = .30 + .70 * p; w = wd * np.clip(p / .10, 0, 1) ** .6 * np.clip((1 - p) / .55, 0, 1) ** .55 * (.92 + .08 * np.sin(p * 9 + i)) * np.where((np.abs(p - .38 - .11 * i) < .022) & (q > .45), .55, 1); c = a + v * k[..., None] + u * ((q - .42) * 2 * w)[..., None] + A((0, 1., 0)) * (.003 + .003 * np.abs(q - .42) * 2)[..., None]; return c[..., 0], c[..., 1], c[..., 2]
    S.add(add([tube([a + v * k, a + v * (k + .02) + (0, .0062, 0), a + v * 1.0 + (0, .004, 0)], [.0011, .0010, .0004], 5) for k in (.3,)]), 'hide', '#8e7c58', ink=0); S.add(thick(grid(f, 60, 7), .0008), 'sheet', *(('#cfc8b6', '#9a9280'), ('#8a7c68', '#5a4e40'), ('#c3bda8', '#8e8672'))[i], (0, 0, 0, .3), ink=.7)


def shell_(S, x, z, c, ry):
    m = thick(grid(lambda u, v: (.028 * v * np.cos(u * 6.2832), .010 * v ** 2 + .003, .020 * v * np.sin(u * 6.2832) * (1 - .35 * np.cos(u * 6.2832))), 26, 6), .0018); S.add(m.rot('y', ry).move(x, .003, z), 'food', '#3a3c4c', '#66647a', (.3, 1.4), shine=.6); S.add(grid(lambda u, v: (.021 * v * np.cos(u * 6.2832), .009 + .002 * (1 - v), .0145 * v * np.sin(u * 6.2832)), 20, 3).rot('y', ry).move(x, .003, z), 'food', c, None, (.15, 1.2), shine=.6, ink=.7)


SK = ('#a67a62', '#7e5644'); HAB = ('#4a4a48', '#2f2f30'); LIN = ('#a89c80', '#7e7358')
def inked(S, o, fwd, left, y, cu, sp):
    """a writer's hand: black in the skin of thumb and first two fingers of the one, of every finger end of the other"""
    F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F) * (-1 if left else 1); f, J, T_ = fk.hand_f(cu, sp, 1.0, .84); r = rng(9 + left)
    tips = [(T_[3], .0155), (J[0][3], .0165), (J[1][3], .0140)] if not left else [(J[i][3], (.0120, .0150, .0125, .0100)[i]) for i in range(4)] + [(T_[3], .0110)]; more = [((J[0][2] + J[0][1]) / 2, .0065), (A((-.030, .034, .040)), .0045), (T_[2] + (.002, .006, 0), .0060)] if not left else [((J[1][1] + J[1][2]) / 2, .0050), (A((.012, .034, .070)), .0036)]
    for c, rad in tips + more:
        c = A(c, float); g = lambda p: smax(f(p) - .0007, np.linalg.norm(p - c, axis=-1) - rad + .0062 * noise(p * 260, 7), .0004)
        m = sdf(g, c - rad - .004, c + rad + .004, .0011)
        if len(m.F): S.add(m.scale(1.04).place((o[0], y, o[1]), X, (0, 1, 0), F), 'skin', '#5c463c', '#3c2d27', shine=.08, ink=0)


def cuff(S, w, e, seed):
    """the mouth of the writing sleeve: a hem, and what has dripped on it"""
    d = (e - w) / np.linalg.norm(e - w); up = np.cross(np.cross(d, (0, 1, 0)), d); up /= np.linalg.norm(up); si = np.cross(d, up); r = rng(seed); a = np.linspace(0, 6.283, 41)[:-1]; ring = lambda t, R: np.array([w - d * .012 + d * t + (up * np.cos(k) + si * np.sin(k)) * R for k in a])
    S.add(tube(ring(.001, .0425), .0030, 7, closed=True), 'cloth', '#b8ac8e', '#8a7e62', (0, 700, 0, .2), shine=.04, ink=.8); G = []
    for _ in range(16): k, t = (r.random() - .5) * 2.4, .004 + .075 * r.random() ** 1.3; R = .0435 + .13 * t * .8; z = .0016 + .0040 * r.random() ** 2; c = w - d * .012 + d * t + (up * np.cos(k) + si * np.sin(k)) * R; n = up * np.cos(k) + si * np.sin(k); G.append(ball(z, .0010, z * (1 + .8 * r.random()), 9).place(c, np.cross(n, d), n, d))
    S.add(add(G), 'plain', '#1d1613', ink=0, shadow=False)


def lucan(S, down):
    """long dry hands: one writes on the leaf at the shelf, the other lies flat to hold it; ink in the grain of every finger. Linen over-sleeves, spattered, tied at the elbow over grey wool"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; cx = .15; n0 = len(S.obj); h0 = [T.table.at(*q, SY) for q in LAY['hands']]
    old = fk.hand_f
    def writes(cu, *a):      # the writing hand (the one drawn up): the quill between thumb and first finger, the thumb's end laid over it
        f, J, T_ = old(cu, *a)
        if cu > .6: J[0] = (J[0][0], A((-.0440, .046, .110)), A((-.0500, .031, .138)), A((-.0530, .0135, .154)), J[0][4], J[0][5]); T_[:] = [A((-.024, .0195, .010)), A((-.058, .0230, .042)), A((-.0790, .0290, .082)), A((-.0665, .0300, .1180))]
        return f, J, T_
    fk.hand_f = writes
    for (q, fwd, left, cu, sp) in ((h0[0], (-.30, -1), False, .85, .5), (h0[1], (.20, -1), True, .22, 1.0)):
        s = 1 if left else -1; o = (q[0], q[2] + lift[2]); w = fk.hand(S, o, fwd, left, SY + .003 + lift[1], SK, 1.04, curl=cu, spread=sp, bony=1.0, fat=.84, nails=('#4c3b33', '#2c211c')); inked(S, o, fwd, left, SY + .003 + lift[1], cu, sp); hand_shade.under(S, o, fwd, left, SY, 1.04, cu, sp, 1.0, .84, .62 * down ** 2)
        F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F); w2 = w + F * .050 + (0, .001, 0); e = A((cx + s * .40, 1.26 + lift[1] * .8, q[2] + .27 + lift[2] * .8)); fk.sleeve(S, w2, e, (cx + s * .28, 1.55, SZ + SD + .46), LIN, 5 + s, r=(.041, .056, .084)); cuff(S, w2, e, 4 + s)
    S.moves = (n0, len(S.obj)); fk.hand_f = old
    # the quill: its shaft between thumb and first finger, its feather back over the hand
    q = h0[0]; F = A((-.30, 0, -1.)); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F); w = lambda x, y, z: A((q[0], SY + .003, q[2])) + (X * x + F * z) * 1.04 + (0, y, 0) + lift; tip, end = w(-.0670, .0010, .172), w(-.0290, .1000, -.092); v = end - tip; S.add(tube([tip, tip + v * .5, end], [.0012, .0033, .0016], 7), 'hide', '#d6cdb2', '#a09372', shine=.3); S.add(tube([tip, tip + v * .06], [.0011, .0017], 6), 'plain', '#17110d', ink=0); u = np.cross(v, (0, 1, 0)); u /= np.linalg.norm(u)
    def vane(a, b): k = .50 + .50 * a; wd = np.sin(np.clip(a, 0, 1) ** .55 * np.pi) ** .7 * .019 * (1 + .10 * np.sin(a * 60)); p = tip + v * k[..., None] + u * ((b - .4) * 2 * wd)[..., None] + np.array((0, 1, 0)) * (.006 * np.abs(b - .4) * 2)[..., None]; return p[..., 0], p[..., 1], p[..., 2]
    S.add(thick(grid(vane, 40, 7), .0010), 'sheet', '#d8d2c2', '#a8a08c', (0, 0, 0, .3), ink=.7); S.moves = (n0, len(S.obj))
    def body(a, v_): t = (a - .5) * 3.3; r = np.interp(v_, [0, .45, 1], [.25, .27, .32]) * (1 + .030 * np.sin(a * 34) * np.clip(v_ * 1.6 - .4, 0, 1)); return cx + np.sin(t) * r, 1.58 - 1.2 * v_, SZ + SD + .42 - np.cos(t) * r * .8
    S.add(thick(grid(body, 90, 50), .006), 'cloth', *HAB, (0, 260, 0, .2), shine=.04)


def _things_ground():
    """the shadows of what lies on a slope fall on a slope"""
    import shoot
    now = {}; old = shoot.shoot
    def shot(J, id, pl, *a, **k): now['lies'] = getattr(id, 'lies', 'slope'); return old(J, id, pl, *a, **k)
    def ground(S, pl, c, see=True):
        l = now['lies']; k, c1, c2, p = pl['ground']
        if l in ('slope', 'page'): m = lay_on(grid(lambda u, v: (X0 + (X1 - X0) * u, 0 * u + (.0005 if l == 'slope' else TOPN - .001), -.0 + (LEN) * v), 2, 2))
        elif l == 'stand': f, y = _lvl(); m = grid(lambda u, v: (f[0] + (u - .5) * (SW + .012), 0 * u + y, f[2] - .010 + (SDP + .010) * v), 2, 2)
        else: m = grid(lambda u, v: (X0 + (X1 - X0) * u, 0 * u + SY, SZ + SD * v), 2, 2)
        m.T = m.V[:, [0, 2, 1]].copy(); S.add(m, k, c1, c2, tuple(p), shine=.04, see=see)
    shoot.shoot, shoot.ground = shot, ground


if __name__ == '__main__':
    if sys.argv[1] == 'things': _things_ground()
    ts.main(sys.modules[__name__], sys.argv[1:])
