"""Lucan's album of cards, open on his desk (Cole, 2026-12-30: "all the other books are physical books that are laid on the screen that you then click and it opens that book on the table. Can we have
it be like that?"). It is laid on the open Codex, under the same eye as the rest of the table; its twelve tongues stand out of the fore-edge, and the six tokens lie where it lay shut.
    python3 table_scriptorium_album.py look out.jpg [scale]     a draft: the desk's own picture with these things on it
    python3 table_scriptorium_album.py items                    the finals: assets/art/hub/tables/scriptorium/items/album.webp, _s, .json   (GitHub: render 'cmd scr_album python3 art/abbey_mock/ink3/table_scriptorium_album.py items')
What the game writes on it goes through the nets of table_laid.py (`album`)."""
import json, os, shutil, sys, tempfile
import table_scriptorium as X
from table_scriptorium import *
import table_book as tb
LIE = TOPN + .0045                         # the board lies on the Codex's leaves
Y0, Y1, GUT = 151, 879, 668                # the head and the foot of the leaves as they are seen: it covers the Codex it lies on
GX = float(at(GUT, 500, LIE + .02)[0]); _z = lambda y, h: float(at(GUT, y, h)[1]); T_ = .021
PH = _z(Y0, LIE + .02) - _z(Y1, LIE + .02); PW = PH * .806; ZC = (_z(Y0, LIE + .02) + _z(Y1, LIE + .02)) / 2
BK_ = tb.Open(PW, PH, T_, T_ + .003, bt=.0050, sq=.0100, seed=2); O_ = (GX, LIE, ZC)
MOR = ('#5e2a1c', '#401a12'); N = 12
TY = lambda i: 170 + i * 56              # the head of tongue i, stage px


class _Skin:
    """the leaves of the book in the skin of the Codex: stained, warm, with the lamp on it"""
    def __init__(s, b): s.b = b
    def add(s, m, kind, *a, **k): s.b.add(m, 'sheet', '#c9bfa3', '#b0a384', (0, 0, 0, .45), shine=0, ink=.9) if kind == 'hide' else s.b.add(m, kind, *a, **(dict(k, shine=.05) if kind == 'brass' else k))


def on_leaf(d, u, v, n=.0014): a, b, c = BK_.page(d, np.asarray(u, float), np.asarray(v, float), n); return float(a) + O_[0], float(b) + O_[1], float(c) + O_[2]


def open_():
    b = kit.B(); BK_.put(_Skin(b), O_, c=MOR[0], ribbon='#a8842e', tail=.020, clasps=False, layers=9); R = rng(77); G, H, L = [], [], []
    for d in (-1, 1):
        v = .012
        while v < .988:      # the fall of the leaf into the gutter, hatched
            l = .010 + .030 * R.random() ** 1.8; G.append(tube([on_leaf(d, .006 + l * t, v + .0014 * np.sin(t * 2 + v * 40), .0026) for t in (0, .3, .65, 1)], [.0006, .0006, .0004, .0001], 4)); v += .0030 + .0026 * R.random()
        H.append(add([ball(.0012, .0006, .0012, 6).move(*on_leaf(d, .988, v, .0008)) for v in np.arange(.03, .98, .0275)]))
        for u in (.075, .965): L.append(tube([on_leaf(d, u, v, .0030) for v in np.linspace(.008, .992, 90)], .00055, 4))
    b.add(add(G), 'plain', '#96845f', ink=0, shadow=False); b.add(add(H), 'plain', '#5a4630', ink=0, shadow=False); b.add(add(L), 'plain', '#a5604c', ink=0, shadow=False)
    for i in range(N): tongue_(b, i, False)
    return b


def tongue_(b, i, on):
    """glued to a leaf of its own: the later the part, the deeper in the book"""
    h = 46; y = TY(i); q = 1.0 if on else .93 - .72 * i / N; lx, ly = BK_.leaf(1, q, np.array(1.0)); x0 = GX + float(lx) - (.004 if on else .018); hy = LIE + float(ly) + (.0012 if on else -.0006); z0, z1 = _z(y + h, hy), _z(y, hy)
    x1 = float(at(1360 + (12 if on else 0) - 3 * (i % 2), y, hy)[0]); r = .0060; c = ('#7e2a1e', '#4c1510') if on else (('#5c3a28', '#3a2418'), ('#54402c', '#36281c'), ('#4e342a', '#30201a'))[i % 3]
    p = tk.ragged([(x0, z0), (x1 - r * 1.6, z0), (x1, z0 + r * 1.4), (x1 + .0006 * np.sin(i), z1 - r * 1.4), (x1 - r * 1.6, z1), (x0, z1)], .008, .0006, 31 + i); e = GX + float(lx)
    f = lambda a, k: -.055 * np.clip(np.asarray(a) - e - .006, 0, None) + .0006 * np.sin(np.asarray(k) * 110 + i); b.add(tk.sheet(p, hy, .0026, f, .008, 41 + i, .0009), 'leather', *c, shine=.10)
    g = .0030; P_ = [(e + .003, z0 + g), (x1 - r * 1.6, z0 + g), (x1 - g, z0 + r * 1.5), (x1 - g, z1 - r * 1.5), (x1 - r * 1.6, z1 - g), (e + .003, z1 - g)]; k = np.concatenate([np.linspace(P_[j], P_[j + 1], 10) for j in range(5)])
    b.add(tube(np.stack([k[:, 0], hy + .0030 + f(k[:, 0], k[:, 1]), k[:, 1]], 1), .00075, 5), 'brass' if on else 'plain', '#d0a24c' if on else '#a77a4c', '#7a5a28', (-.2,) if on else (0, 0, 0), ink=.12, shine=.5)


def tab_on(i): b = kit.B(); tongue_(b, i, True); return b


COINS = (('S', '#5e6066'), ('C', '#7c4a24'), ('U', '#8f949c'), ('R', '#a8741c'), ('X', '#3f6478'), ('L', '#86281a')); CAT = lambda i: (1428 + 84 * (i % 2), 652 + 88 * (i // 2)); CR = 28
def mark(k, r):
    """what is struck on it: a line of the die in a unit disc -> lines"""
    a = lambda t, q=1.0: (np.sin(t * 6.2832) * q, np.cos(t * 6.2832) * q); arc = lambda t0, t1, q, c=(0, 0): [(c[0] + a(t, q)[0], c[1] + a(t, q)[1]) for t in np.linspace(t0, t1, 14)]
    if k == 'S': return [[(0, -.62), (0, .62)], [(-.62, 0), (.62, 0)]]                                                                    # the plain cross of the order
    if k == 'C': return [[(0, -.66), (0, .60)]] + [[(0, y), (s * .34, y + .26)] for y in (-.36, -.08, .20) for s in (-1, 1)]                  # an ear of barley
    if k == 'U': return [arc(0, 1, .27, a(t, .34)) for t in (0, 1 / 3, 2 / 3)] + [[(0, -.10), (0, -.70)]]                                     # a trefoil
    if k == 'R': return [[(-.56, -.36), (-.60, .34), (-.26, 0), (0, .50), (.26, 0), (.60, .34), (.56, -.36), (-.56, -.36)]]                   # a crown
    if k == 'X': return [[(0, -.68), (0, -.06)], [(0, -.06), (-.46, .52)], [(0, -.06), (.46, .52)]]                                          # a road that forks
    return [arc(0, 1, .24)] + [[a(t / 8, .36), a(t / 8, .70)] for t in range(8)]                                                          # the sun


def coin(i):
    """a token struck in the frame's own metal, one die for each, so that they are told apart without their colour"""
    k, c = COINS[i]; b = kit.B(); q = at(*CAT(i), .002); r = CR / T.table.scale(O + V_ * q[1]); rr = r * (1 + .012 * np.sin(np.arange(3) * 2.1 + i)); y = .0036
    m = lathe([(r * .97, 0), (r * rr[0] / r, .0014), (r * .995, .0040), (r * .95, .0050), (r * .88, .0050), (r * .84, y), (r * .50, y), (.0001, y + .0002)], 64, wear=.0005, seed=i + 2, crease=.35)
    M_ = [tube([(px * r * .74, y + .0006, pz * r * .74) for px, pz in L], .0017, 6) for L in mark(k, r)] + [ball(.0013, .0009, .0013, 7).move(np.cos(t) * r * .77, y + .0002, np.sin(t) * r * .77) for t in np.linspace(0, 6.283, 31)[:-1]]
    put = lambda g: g.rot('y', (-7, 9, 4, -11, 6, -5)[i]).move(q[0], .0010, q[1]); b.add(put(m), 'brass', c, tb.geo_mix(c, '#1a100a', .6), (-.30,), shine=.10, gloss=9); b.add(put(add(M_)), 'brass', tb.geo_mix(c, '#f4e6c0', .30), tb.geo_mix(c, '#1a100a', .4), (-.2,), shine=.35, gloss=8, ink=.9); return b


def acurl(side):
    """the corner of the album's next leaf, as the Codex's is lifted"""
    d = 1 if side == 'r' else -1; u = .985; x, y, z = on_leaf(d, u, .012, 0); old = X.TOPN, LAY['curl']; q = T.table.stage(A([O + U * x + N_ * y + V_ * z]))[0]; X.TOPN = y + .0004; LAY['curl'] = dict(l=[float(q[0]), float(q[1])], r=[float(q[0]), float(q[1])], d=74)
    try: return X.curl(side)
    finally: X.TOPN, LAY['curl'] = old


SLIP = (728, 176, 474, 668)
def slip_():
    """Lucan's account of one card: a sheet of rag paper laid on the right-hand leaf, folded once, its corner lifting"""
    b = kit.B(); x, y, w, h = SLIP; hy = LIE + .034; g = lambda a, c: at(a, c, hy); p = A([g(x, y + 3), g(x + w * .5, y), g(x + w, y + 2), g(x + w + 2, y + h * .5), g(x + w - 1, y + h), g(x + w * .5, y + h + 2), g(x + 1, y + h - 1), g(x - 1, y + h * .5)]); m = g(x, y + h * .5)[1]
    f = lambda a, c: slip_y(a, c) ; b.add(tk.sheet(tk.ragged([tuple(q) for q in p[::-1]], .010, .0010, 23), 0.0, .0009, f, .0125, 23, .0016), 'sheet', '#cfc4a4', '#ae9f78', (0, 0, 0, .5), shine=0, ink=.9)
    b.add(tube([(a, float(slip_y(a, m)) + .0010, m + .0004 * np.sin(a * 90)) for a in np.linspace(p[0, 0] + .004, p[2, 0] - .004, 40)], .00045, 4), 'plain', '#8f8260', ink=0, shadow=False); return b
def slip_y(a, c):
    x, y, w, h = SLIP; p0, p1 = at(x, y + h, LIE + .034), at(x + w, y, LIE + .034); u, v = (np.asarray(a) - p0[0]) / (p1[0] - p0[0]), (np.asarray(c) - p0[1]) / (p1[1] - p0[1])
    return LIE + .0330 + .0035 * np.abs(v - .5) + .0040 * np.clip((u + v - 1.55) / .45, 0, 1) ** 2 + .0055 * np.clip((u + 1 - v - 1.62) / .38, 0, 1) ** 2


def note(w, h, seed):
    """a scrap folded shut and sealed with the order's wax: what is still to be earned"""
    b = kit.B(); cx, cy = 372, 500; hy = LIE + .024; p0, p1 = at(cx - w / 2, cy + h / 2, hy), at(cx + w / 2, cy - h / 2, hy); X0_, Z0, X1_, Z1 = p0[0], p0[1], p1[0], p1[1]; W, H_ = X1_ - X0_, Z1 - Z0; k = min(1.0, W / .16)
    r = rng(seed); q = [(X0_, Z0), (X0_ + W * .5, Z0 + H_ * .012), (X1_, Z0 - H_ * .01), (X1_ - W * .008, Z0 + H_ * .5), (X1_, Z1), (X0_ + W * .5, Z1 - H_ * .010), (X0_ + W * .006, Z1), (X0_ + W * .01, Z0 + H_ * .5)]
    f = lambda a, c: hy + .0040 * k + .0030 * k * np.abs((np.asarray(a) - X0_) / W - .52) + .0012 * k * np.sin(np.asarray(c) * 40 + seed); b.add(tk.sheet(tk.ragged(q, .008, .0009, seed), 0.0, .0016 * k, f, .008, seed, .0010), 'sheet', '#cdbf9c', '#ac9a74', (0, 0, 0, .5), shine=0, ink=.9)
    b.add(tube([(X0_ + W * .52 + .0005 * np.sin(z * 200), float(f(X0_ + W * .52, z)) + .0020 * k, z) for z in np.linspace(Z0 + .002, Z1 - .002, 14)], .0006 * k + .0002, 4), 'plain', '#7c6a48', ink=0, shadow=False)
    R_ = .0165 * k ** .6; sx, sz = X1_ - R_ * 1.7, Z0 + H_ * .50; y = float(f(sx, sz)) + .0016 * k; m = ball(R_, .0036, R_, 40); an = np.arctan2(m.V[:, 2], m.V[:, 0]); m.V *= (1 + .06 * np.sin(an * 3 + seed) + .045 * np.sin(an * 7 + 1))[:, None] * A((1, 0, 1)) + A((0, 1, 0)); b.add(m.move(sx, y, sz), 'food', '#8a1f16', '#54100c', (.1, 1.2), shine=.55, ink=.8)
    b.add(add([tube([(sx + a * R_ * .5, y + .0032, sz + c * R_ * .5) for a, c in L], .0009 * k ** .5, 4) for L in (((0, -1), (0, 1)), ((-1, .1), (1, .1)))]), 'food', '#a83a2c', None, (0, 1.2), shine=.4, ink=.3); return b


def shut():
    """the album as it lies shut, brought up to the reader: the cover that swings open"""
    old, X.ts.tag = X.ts.tag, lambda *a, **k: None
    try: b = X.album()
    finally: X.ts.tag = old
    b.parts = [p for p in b.parts if p[1] != 'cloth']; P_ = np.concatenate([p[0].V for p in b.parts]); lo, hi = P_.min(0), P_.max(0); x, y, w, h = LAY['album']['rect']; a = P((x, y + h), (x + w, y)); c = kit.B(); xa, za, xb, zb = a[0, 0], a[0, 1], a[1, 0], a[1, 1]
    A0, A1 = (GX + .004, _z(Y1 + 10, LIE + .05)), (GX + PW + .018, _z(Y0 - 8, LIE + .05)); sx, sz = (A1[0] - A0[0]) / (xb - xa), (A1[1] - A0[1]) / (zb - za)
    for p in b.parts:
        m = p[0]; V = m.V.copy(); V[:, 0] = A0[0] + (V[:, 0] - xa) * sx; V[:, 2] = A0[1] + (V[:, 2] - za) * sz; V[:, 1] = LIE + V[:, 1] * 1.35; m.V = V; c.parts.append((m, *p[1:]))
    return c


THINGS = {'album_open': sloped(open_), 'album_shut': sloped(shut), 'album_slip': sloped(slip_, 'page'), 'anote_0': sloped(lambda: note(128, 88, 3), 'page'), 'anote_1': sloped(lambda: note(128, 88, 8), 'page'), 'anote_2': sloped(lambda: note(372, 250, 5), 'page'), 'acurl_l': sloped(lambda: acurl('l'), 'page'), 'acurl_r': sloped(lambda: acurl('r'), 'page'), **{'atab_%d' % i: sloped(lambda i=i: tab_on(i)) for i in range(N)}, **{'acoin_%s' % c[0]: sloped(lambda i=i: coin(i)) for i, c in enumerate(COINS)}}


def net_page(side, x, y, w, h):
    """the album's flat leaf (scripts/card_album.gd) on this one"""
    def f(X_, Y_): u = (X_ - x) / w; u = .985 - u * .965 if side < 0 else .020 + u * .965; v = .985 - (Y_ - y) / h * .965; a, b, c = BK_.page(side, np.clip(u, .003, 1), v, .0012); p = np.stack([a + O_[0], b + O_[1], c + O_[2]], -1); return T.table.stage(O + p[..., 0:1] * U + p[..., 1:2] * N_ + p[..., 2:3] * V_)
    return f


def on_slope(q): h = at_h(q); y = slip_y(h[..., 0], h[..., 2]) + .0012; return T.table.stage(O + h[..., 0:1] * U + y[..., None] * N_ + h[..., 2:3] * V_)
def at_h(q): sh = q.shape[:-1]; r = np.array([(lambda p: (p[0], 0, p[1]))(at(a, b, LIE + .034)) for a, b in q.reshape(-1, 2)], float); return r.reshape(*sh, 3)


if __name__ == '__main__':
    if sys.argv[1] == 'items':
        import shoot
        X._things_ground(); X.TOPN = LIE + .0245; d = tempfile.mkdtemp(); shoot.things(T.lay, THINGS, d); o = os.path.join(T.out, 'items'); os.makedirs(o, exist_ok=True)
        for t in ('.webp', '_s.webp', '.json'): shutil.move(os.path.join(d, 'things' + t), os.path.join(o, 'album' + t))
    else:
        from PIL import Image
        S = tc_ = __import__('table_cam').TableScene(T.table); L = T.lay['light']
        for p, c, k, r, f in L['lamps']: S.lamp(p, c, k, r, 8, f)
        S.amb, S.expo, S.vig = tuple(L['amb']), L['expo'], L['vig']; desk(S); shelf(S); codex(On(S), True); odds(On(S)); stand(S)
        for k in (sys.argv[4].split(',') if len(sys.argv) > 4 else ['album_open', 'atab_2', 'acurl_l', 'acurl_r']) + ['acoin_' + c[0] for c in COINS]: ts.put_in(S, THINGS[k]())
        im = S.shot(float(sys.argv[3]) if len(sys.argv) > 3 else 1.0, (0, 0, 1600, 1000), spp=.8); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(sys.argv[2]); print(PW, PH)
