"""Mockup, 2026-12-30: Brother Lucan's card album as a real book on his desk, in the manner of the Chapter House ledger (table_book.py). Not in the game.
    python3 album_mock.py out.png [px]      the picture, and out.json: where the cards' corners fall on it, so that real cards can be laid there"""
import sys, json, os
sys.path.insert(0, '/home/claude/ostium/tools/art/items3d')
import numpy as np
from geo import *
import table_cam as tc, table_shop as ts, table_kit as tk, table_book as bk, props as pr, kit
from PIL import Image

TOP = .80; Z = 2.40; PW, PH = .352, .452
c = ts.solve(TOP, Z - .285, Z + .300, 985, 60, 1640); cam = tc.Cam(**c)
S = tc.TableScene(cam)
OAK = ('#5c4230', '#3e2c20')
for i, (a, b_) in enumerate(((-1.0, -.36), (-.36, .27), (.27, 1.0))): pr.wood(S, box(a + .0015, b_ - .0015, TOP - .04, TOP, 1.8, 3.2, .003, seed=3 + i), OAK, .30, .9, worn=.06)
S.lamp((-.60, TOP + .52, Z + .40), '#ffb468', 2.0, .07, 8, .55); S.lamp((.15, 1.95, Z - .5), '#ffd9a8', .95, .12, 8, .45); S.lamp((.9, 1.8, Z + .5), '#8fa4c8', .22, .2, 8, .3); S.amb = (.075, .072, .078); S.expo = 1.30

B = bk.Open(PW, PH, .030, .036, seed=2); O = (0, TOP, Z); B.put(S, O, c='#5c1f1a', ribbon='#8a1c1a', tail=.034, clasps=False, layers=10)
P = lambda d, u, v, up=.0010: tuple(np.asarray(B.page(d, u, v, up), float) + np.asarray(O))
# the index: a leather tongue for each calling and part, glued to leaves of its own, coming out of the fore-edge lower and lower
LEA = [('#6e6a66', '#46433f'), ('#3a3f46', '#24272c'), ('#4a5a6e', '#2c3846'), ('#7a5a2c', '#4c361a'), ('#38513a', '#223324'), ('#4c3a5c', '#2e2438'), ('#a8997a', '#756848'), ('#5c3a26', '#382214'), ('#6a4a2c', '#40301c'), ('#5a4632', '#382a1c'), ('#6c6250', '#433c30'), ('#2c2826', '#181514')]
n = len(LEA); TABS = []
for i, l in enumerate(LEA):
    on = i == 0; v = .955 - i * .0765; z0, z1 = Z + (v - .5) * PH, Z + (v - .5) * PH - .0285; q = .9 - .62 * i / n; x_, y_ = B.leaf(1, 1.0 if on else q, np.array(1.0)); x0 = float(x_) - .02; x1 = PW + .036 + .027 + (.013 if on else 0) + .0014 * np.sin(i * 2.3); y = TOP + float(y_) + .0004; r = .007
    pts = tk.ragged([(x0, z1), (x1 - r, z1), (x1, z1 + r), (x1, z0 - r), (x1 - r, z0), (x0, z0)], .006, .0005, 5 + i); e = float(x_)
    ri = lambda a, c, e=e: -.10 * np.clip(np.asarray(a) - e - .004, 0, None) + .0004 * np.sin(np.asarray(c) * 160)
    S.add(tk.sheet(pts, y, .0026, ri, .006, 7 + i, .0008), 'leather', *(('#8a2a20', '#561712') if on else l), shine=.12)
    ln = [(x0, z1 + .0032), (x1 - r - .001, z1 + .0032), (x1 - .0034, z1 + r + .001), (x1 - .0034, z0 - r - .001), (x1 - r - .001, z0 - .0032), (x0, z0 - .0032)]; cc = np.concatenate([np.linspace(ln[k], ln[k + 1], 10) for k in range(5)])
    S.add(tube(np.stack([cc[:, 0], y + .0030 + ri(cc[:, 0], cc[:, 1]), cc[:, 1]], 1), .00055, 4), 'brass' if on else 'plain', '#d0a24c' if on else '#b08a5c', '#7a5a28', (-.2,) if on else (0, 0, 0), ink=.1, shine=.4)
    TABS.append([(e + .012 + x1) / 2, y + .003, (z0 + z1) / 2])
# ruling, and the places of nine cards a page
R = []
for d in (-1, 1):
    for v in (.935, .925, .045, .035): R.append(('#7e1d18', bk.line(B, d, (.07, .95), (v, v), .00042)))
for cc in ('#7e1d18',): S.add(add([m for k, m in R if k == cc]).move(*O), 'plain', cc, ink=0, shine=0, shadow=False)
CW, CH = .0860, .1165; CARDS = []; r = rng(4)
KINDS = {(-1, k): 'card' for k in range(9)} | {(1, k): 'card' for k in range(9)}
for q in ((-1, 5), (1, 1), (1, 6)): KINDS[q] = 'note'
for q in ((-1, 7), (1, 4), (1, 8)): KINDS[q] = 'pencil'
for (d, k), kind in KINDS.items():
    i, j = k % 3, k // 3; u = ((i + .5) / 3 * .90 + .055); u = u if d > 0 else 1 - ((i + .5) / 3 * .90 + .045); v = .790 - j * .291; hu, hv = CW / 2 / PW, CH / 2 / PH; a = np.radians(r.normal() * .9)
    def at(su, sv, up=.0010, u=u, v=v, a=a, d=d):       # across the card, up the card (-1..1), bent as the leaf is bent under it
        x, z = su * CW / 2, sv * CH / 2; x, z = x * np.cos(a) - z * np.sin(a), x * np.sin(a) + z * np.cos(a); return np.asarray(B.page(d, np.clip(u + d * x / PW, 0, 1), v + z / PH, up), float) + np.asarray(O)
    if kind == 'card':
        U, V = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(-1, 1, 7), indexing='ij'); lift = .0010 + .0020 * np.abs(U) ** 6 * (V < 0) + .0007
        x, z = U * CW / 2, V * CH / 2; x, z = x * np.cos(a) - z * np.sin(a), x * np.sin(a) + z * np.cos(a); xx, yy, zz = B.page(d, np.clip(u + d * x / PW, 0, 1), v + z / PH, lift); G = np.stack([xx, yy, zz], -1) + np.asarray(O); m = grid(lambda s, t: tuple(np.moveaxis(G[np.clip((s * 10).round().astype(int), 0, 10), np.clip((t * 6).round().astype(int), 0, 6)], -1, 0)), 10, 6)
        S.add(thick(m, .0011), 'plain', '#b9ab8c', None, (0, 0, 0), shine=.10, ink=.9)
    elif kind == 'note':      # still to be earned: a slip folded in three and sealed
        w, h = .70, .46; pts = [at(-w, -h), at(w, -h), at(w, h), at(-w, h)]; y0 = float(np.mean([p[1] for p in pts])); pl = tk.ragged([(p[0], p[2]) for p in pts], .0022, .0007, 3 + k)
        f = lambda X, Z_, d=d: np.asarray(B.page(d, np.clip(np.abs(np.asarray(X)) / PW, 0, 1), (np.asarray(Z_) - Z) / PH + .5, 0.0)[1]) + TOP - y0
        S.add(tk.sheet(pl, y0 + .0004, .0034, lambda X, Z_: f(X, Z_) + .0006 * np.sin(np.asarray(Z_) * 300), .006, 9 + k, .0009), 'hide', '#b7a784', '#8e7c58', shine=.05, ink=.9)
        for s_ in (-.13, .17): p, q_ = at(-w, s_, .0049), at(w, s_ + .02, .0049); S.add(tube(np.linspace(p, q_, 12), .0007, 4), 'plain', '#5e4a30', ink=0, shadow=False)
        p = at(0, .02, .0052); S.add(lathe([(.0135, 0), (.0140, .0018), (.0118, .0036), (.0092, .0030), (.0001, .0032)], 22).move(*p), 'wax', '#8a1a16', None, (9., 0), shine=.6, gloss=16); g = np.linspace(0, np.pi, 11); S.add(add([tube(np.array([p + A((-.0044, .0035, -.0058)), *[p + A((-.0044 * np.cos(e), .0035, .0012 + .0052 * np.sin(e))) for e in g], p + A((.0044, .0035, -.0058))]), .0008, 5), tube([p + A((-.0062, .0035, -.0060)), p + A((.0062, .0035, -.0060))], .0009, 5), tube([p + A((0, .0035, -.0045)), p + A((0, .0035, .0030))], .0006, 5)]), 'wax', '#b8302a', None, (9., 0), shine=.5)
    else:                     # open, never carried home: Lucan's pencil outline
        L = []; g = rng(70 + k * 3 + d)
        for o_, w_ in ((0, .00062), (.022, .00040)):          # gone round twice, the second time quicker: the corners overrun and never quite meet
            q = [(-1 + o_, -1), (1, -1 + o_), (1 - o_, 1), (-1, 1 - o_), (-1 + o_, -1)]
            for e0, e1 in zip(q, q[1:]):
                e0, e1 = np.array(e0) + g.normal(size=2) * .012, np.array(e1) + g.normal(size=2) * .012; t = np.linspace(-.035 - .03 * g.random(), 1.03 + .04 * g.random(), 26); wob = np.cumsum(g.normal(size=26)) * .0022; n_ = np.array((e1 - e0)[::-1]) * (1, -1) / 2
                L.append(tube(np.array([at(*(e0 * (1 - a_) + e1 * a_ + n_ * b_), up=.0015) for a_, b_ in zip(t, wob)]), w_ * (.65 + .5 * np.sin(np.linspace(.3, 2.8, 26))), 4))
        for t in np.linspace(-.36, .50, 7): l_ = .55 + .5 * g.random(); L.append(tube(np.array([at(-.62 + w_ * l_ + .02 * np.sin(w_ * 5), t + .34 * w_ * l_, up=.0014) for w_ in np.linspace(0, 1, 9)]), .00036 * (.6 + .6 * g.random()), 4))
        S.add(add(L), 'plain', '#4c463e', ink=0, shine=0, shadow=False)
    CARDS.append(dict(kind=kind, side=d, k=k, q=[cam.stage(at(sx, sy, .0024)).tolist() for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))]))
# what lies about the book: a candle in its dish, his pencil, pen-knife, a stick of wax, and the six frame metals as tokens along the foot
b = kit.B()
ts.candle(b, (-.446, Z + .150), TOP, h=.034); ts.put_in(S, b)
def rod(a, b_, r0, n=8): return tube(np.linspace(a, b_, 10), r0, n)
S.add(rod((-.560, TOP + .0045, Z + .06), (-.495, TOP + .0045, Z - .11), .0042, 6), 'wood', '#7a5230', '#54361e', (2., 0, .1, .2), shine=.2); S.add(rod((-.495, TOP + .0045, Z - .11), (-.4925, TOP + .0045, Z - .1165), .0030, 6), 'plain', '#2a2826')
S.add(rbox(.017, .010, .085, .004).rot('y', -24).move(.545, TOP + .005, Z - .235), 'wax', '#8f1c18', None, (9., 0), shine=.6)
def sphere_(r0, c0): return lathe([(r0, 0), (r0 * .8, r0 * .55), (r0 * .4, r0 * .85), (.0001, r0 * .92)], 12).move(*c0)
COIN = ['#8d8f94', '#9a7048', '#c9ccd2', '#d0a444', '#6f8fa8', '#b8482c']; CO = []
for i, cc in enumerate(COIN):
    x = -.185 + i * .074; z = Z - PH / 2 - .0345 + .0015 * np.sin(i * 2.1); m = lathe([(.0165, 0), (.0172, .0014), (.0170, .0032), (.0160, .0041), (.0146, .0041), (.0138, .0033), (.0110, .0032), (.0075, .0033), (.0040, .0034), (.0012, .0034), (.0001, .0034)], 40, wear=.0004, seed=i + 2)
    # what is struck on each, for those who tell metals badly by colour: one nick, two, three... round a small boss
    pips = [sphere_(.0016, (.0082 * np.sin(6.283 * j / (i + 1)), .0034, .0082 * np.cos(6.283 * j / (i + 1)))) for j in range(i + 1)]
    S.add(add([m] + pips).rot('y', i * 23).move(x, TOP, z), 'brass', cc, bk.geo_mix(cc, '#1a120a', .5), (-.2,), shine=.35, gloss=10); CO.append(cam.stage((x, TOP + .004, z)).tolist())
px = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
im = S.shot(px, (0, 0, 1600, 1000), spp=1.0); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(sys.argv[1])
json.dump(dict(cards=CARDS, coins=CO, tabs=[cam.stage(t).tolist() for t in TABS], page=[[cam.stage(P(d, u, v)).tolist() for u, v in ((0.05, 1), (1, 1), (1, 0), (.05, 0))] for d in (-1, 1)], light=None), open(os.path.splitext(sys.argv[1])[0] + '.json', 'w')); print('done', im.shape)
