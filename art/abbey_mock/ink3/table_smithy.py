"""The smithy with Mother Hild's bench built round the anvil, and the way down onto it (2026-12-23).
The room is room_smithy.py's; here the bench goes in, what lies on it, and her hands when we stand over it. Where everything lies is read from
assets/art/hub/tables/smithy/table.json, in stage px of the table's own view: the game lays its live things on the same places (scripts/table_view.gd).
    python3 table_smithy.py look <t 0..1> out.jpg [scale] [x0 y0 x1 y1]     a draft: 0 the room, 1 the table
    python3 table_smithy.py still | room | move [first last] | things        the finals (GitHub: render 'cmd table_smithy_still python3 art/abbey_mock/ink3/table_smithy.py still')
What can be lifted or grows and shrinks (the tools with their tags, the ostia, her till) is not in the still: `things` draws each alone, like the gear (tools/art/items3d).
In the room's picture and in the pictures of the move they are where they lie."""
import json, os, sys
import numpy as np
from base import *
import base, bake, render, geo, props as pr
import table_cam as tc
import table_kit as tk
import table_folk as fk, hand_shade
import room_smithy as rs

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../tools/art/items3d'))
import kit
OUT = os.path.join(HERE, '../../../assets/art/hub/tables/smithy')
LAY = json.load(open(os.path.join(OUT, 'table.json')))
NAME, LAMPS = 'smithy', [((-1.3, 1.05, 7.0), 2.3), ((-.12, 2.05, 4.2), .9), ((-1.27, .99, 4.71), .2)]
KEEPER = dict(p=(-.12, 0, 4.95), ppm=325, flip=False)      # she stands behind her anvil, where her hands are when we look down on it
ROOM, TABLE = tc.Cam(**LAY['room']), tc.Cam(**LAY['camera'])
DZ = LAY['anvil_z']                               # how far the anvil has been brought toward us: the piece on it lies in the middle of the picture
AX, AZ0, AZ, TOP = -0.15, 4.25, 4.25 + DZ, 0.80
X0, X1, Z0_, Z1, ZR = -1.35, 1.05, 2.855, 4.75, 4.96       # the bench
B0, B1, BZ = -0.57, 0.27, LAY['bay']                    # the bay the anvil stands in
SWAP = 0.70                                       # before this moment the keeper stands in her room, after it her hands are at the anvil
STEPS = 24                                        # pictures from the room to the table, both ends counted out


def P(*q, y=TOP):
    return tk.lay(TABLE, q, y)


def rect(x, y, w, h, rot=0.0):
    c = A((x + w / 2, y + h / 2))
    r = np.radians(rot)
    M = A([[np.cos(r), np.sin(r)], [-np.sin(r), np.cos(r)]])
    return [tuple(c + A(q) @ M) for q in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]


def drop(S, x0, x1, y0, y1, z0, z1, kinds=None):
    """takes away what stands wholly inside a box of the room"""
    keep = []
    for t in S.meshes:
        V = t[0].V
        lo, hi = V.min(0), V.max(0)
        if (lo > (x0, y0, z0)).all() and (hi < (x1, y1, z1)).all():
            continue
        keep.append(t)
    S.meshes = keep


def build(over=True, things=True, down=1.0):
    """over: we stand over the table and see her hands, not her. down: 0 her hands still in the air .. 1 laid on the bench"""
    rs.KEEPER = KEEPER
    class Sc(tc.TableScene):
        def __init__(s, cam, seed=1):
            super().__init__(TABLE if over else ROOM, seed)
    rs.Scene = Sc
    ks = rs.keeper_shadow
    if over:
        rs.keeper_shadow = lambda *a, **k: None
    S = rs.build()
    rs.keeper_shadow = ks
    # what stood where the bench is now, and what lay on the anvil
    drop(S, -1.30, -0.55, -0.1, 0.9, 3.6, 4.4)
    near = lambda V: abs(V[:, 0].mean() - AX) < .45 and abs(V[:, 2].mean() - AZ0) < .45
    S.meshes = [m for m in S.meshes if not (near(m[0].V) and m[0].V[:, 1].min() > .76 and m[0].V[:, 1].max() > .862 and m[0].V[:, 1].max() < 1.1)]
    for m in S.meshes:       # the anvil and its stump come forward into the bay
        V = m[0].V; lo, hi = V.min(0), V.max(0)
        if near(V) and lo[0] > AX - .55 and hi[0] < AX + .55 and lo[2] > AZ0 - .5 and hi[2] < AZ0 + .5 and .1 < hi[1] < .90: V[:, 2] += DZ
    near_ = [m for m in S.meshes if near(m[0].V) and .60 < m[0].V[:, 1].min() and m[0].V[:, 1].max() < .90]
    for m in near_:
        m[0].T = m[0].V.copy() * 2.4      # forged, not grained
        o = S.obj[m[1]]
        if o[1][0] > .2: S.obj[m[1]] = (o[0], tuple(A(o[1]) * (.56, .52, .47)), *o[2:6], .45, *o[7:])      # its face worn and greasy: not the whitest thing here
    S.glows = [g for g in S.glows if not (abs(g[0][0] - AX) < 0.1 and abs(g[0][2] - AZ0) < 0.1)]
    S.lamps = [l for l in S.lamps if not (abs(l['p'][0] - AX) < 0.1 and abs(l['p'][2] - AZ0) < 0.1)]
    # the fire's light on the bench: as it stands over it, the eye grows used to the dark
    S.tune = []
    L_ = LAY['light']['lamps']
    for (p, c, k, r, f), k0 in ((L_[0], .9), (L_[1], .10), (L_[4], .55)):
        S.lamp(p, c, 1.0, r, 8, f)
        S.tune.append((len(S.lamps) - 1, k0, k))
    # a lantern on a chain from the beam: it hangs over the anvil, and what lies there is what it lights
    pr.lantern(S, LAY['lantern'], 3.05, k=.5, s=.85, ry=20)
    S.stains += [(-0.35, .8, 3.80, .22, .6, '#120c09'), (0.15, .8, 3.72, .16, .5, '#120c09'), (-.95, .8, 3.2, .3, .35, '#17100b'), (.7, .8, 3.05, .28, .4, '#17100b'), (.35, .8, 4.6, .3, .5, '#120c09'), (-.6, .8, 4.65, .25, .5, '#120c09'), (.95, .8, 3.0, .35, .45, '#120d0a')]
    bench(S)
    hide(S)
    blanket(S)
    middle(S)
    tray(S)
    odds(S)
    if things:
        for f in (tool('temper'), tool('socket'), tool('strip'), tool('give'), till(1), dish(5)):
            put_in(S, f)
    if over:
        hild(S, down)
    return S


def mood(S, u):
    """the room's own lamps, frame and brightness pass into the table's as the camera comes over it"""
    for i, a, b in S.tune: S.lamps[i]['k'] = a + (b - a) * u
    L = LAY['light']
    S.vig, S.focus, S.expo = .55 + (L['vig'] - .55) * u, tuple(A((-.12, .08)) * (1 - u) + A(L['focus']) * u), 1.35


def put_in(S, b):
    for m, kind, c1, c2, p, k in b.parts:
        S.add(m, kind, c1, c2, p, **k)
    for p, c, k in b.lights: S.lamp(p, c, k, .012, 4)


WD = ('#5a412a', '#443629')


def bench(S):
    """old oak four fingers thick, bolted together as a horseshoe round the anvil; its front board is a doubled beam, strapped"""
    R = rng(301)
    T = []
    n = 4
    w = (BZ - Z0_ - 0.10) / (n - 1)
    zs = [Z0_ + 0.10 + k * w for k in range(n)]
    for k in range(n - 1):
        T.append(box(X0 + (R.random() - .5) * .03, X1 + (R.random() - .5) * .03, TOP - .07, TOP + (R.random() - .5) * .004, zs[k] + .002, zs[k + 1] - .002, .008, (40, 1, 6), .005, int(R.integers(1e6)), 5))
    for a, b, m in ((X0, B0, 3), (B1, X1, 3)):
        q = (b - a) / m
        for k in range(m):
            T.append(box(a + k * q + .002, a + (k + 1) * q - .002, TOP - .07, TOP + (R.random() - .5) * .005, BZ + .002, (ZR if a == B1 else Z1) + (R.random() - .5) * .03, .008, (6, 1, 24), .005, int(R.integers(1e6)), 5, long='z'))
    # knife cuts, saw kerfs and hammer dints: years of use, thickest where the work is done
    S_ = add(T)
    r = rng(17)
    for k in range(46):
        c = A((r.random() * (X1 - X0) + X0, r.random() * (Z1 - Z0_) + Z0_)) if k > 16 else A((AX + r.normal() * .35, BZ - .12 + r.normal() * .10))
        d = np.hypot((S_.V[:, 0] - c[0]), (S_.V[:, 2] - c[1]))
        S_.V[:, 1] -= .0022 * np.exp(-(d / .016) ** 2) * (S_.V[:, 1] > TOP - .02)
    pr.wood(S, S_, WD, 0.42, 0.9, worn=0.25, shine=0.14)
    f = box(X0 - .03, X1 + .03, TOP - .10, TOP + .006, Z0_, Z0_ + .098, .012, (46, 3, 3), .006, 77, 5)
    pr.wood(S, f, ('#493421', '#3a2d23'), 0.2, 0.8, worn=0.35)
    I = []
    for x in (X0 + .07, -0.72, 0.42, X1 - .07):
        I.append(rbox(.052, .114, .118, .005, (2, 4, 4), .0012, int(x * 90) & 255).move(x, TOP - .047, Z0_ + .046))
        for q in (.018, .072):
            I.append(ball(.009, .006, .009, 9).move(x, TOP + .011, Z0_ + q))
        I.append(ball(.009, .009, .006, 9).move(x, TOP - .05, Z0_ - .014))
    pr.iron(S, add(I), 0.16)
    N = []
    for k in range(n - 1):
        for x in (X0 + .06, B0 - .10, B1 + .12, X1 - .06):
            for q in (.25, .75):
                N.append(ball(.0065, .0028, .0065, 8).move(x + (R.random() - .5) * .02, TOP + .002, zs[k] + w * q))
    for a, b in ((X0, B0), (B1, X1)):
        for k in range(3):
            for z in (BZ + .05, (ZR if a == B1 else Z1) - .06):
                N.append(ball(.0065, .0028, .0065, 8).move(a + (b - a) * (k + .5) / 3 + (R.random() - .5) * .05, TOP + .002, z + (R.random() - .5) * .02))
    pr.iron(S, add(N), 0.2, ink=.7)
    L = []
    for x in (X0 + .10, X1 - .10):
        for z in (Z0_ + .12, Z1 - .12):
            L.append(beam((x, 0, z), (x, TOP - .07, z), .11, .11, .014, .006, int(R.integers(1e6))))
    for x in (B0 - .06, B1 + .06):
        L.append(beam((x, 0, Z1 - .12), (x, TOP - .07, Z1 - .12), .10, .10, .014, .006, int(R.integers(1e6))))
    L += [beam((X0 + .1, TOP - .16, Z0_ + .12), (X1 - .1, TOP - .16, Z0_ + .12), .06, .15, .01, .005, 5), beam((X0 + .1, .16, Z0_ + .14), (X1 - .1, .16, Z0_ + .14), .07, .09, .01, .005, 6)]
    for x in (X0 + .10, X1 - .10):
        L.append(beam((x, TOP - .16, Z0_ + .12), (x, TOP - .16, Z1 - .12), .06, .15, .01, .005, 7))
    pr.wood(S, add(L), pr.OAK, 0.3)
    # a plate of old boiler iron nailed down before the anvil, where hot work is set aside
    g = LAY['slip']


def hide(S):
    """her old apron, cut open and laid flat: sixteen pockets stitched on for the company's gear, a row to a man"""
    G = LAY['gear']
    r0, r3 = G['rows'][0], G['rows'][3]
    w = G['width']
    L = [(q['at'][0] - 20, q['at'][1]) for q in G['rows']]
    ol = [(r0['at'][0] + 42, r0['at'][1] - 44), (r0['at'][0] + 200, r0['at'][1] - 40), (r0['at'][0] + w + 6, r0['at'][1] - 46), (r0['at'][0] + w + 22, r0['at'][1] + 60)]
    ol += [(q['at'][0] + w + 20 + (6, -4, 8, 4)[k], q['at'][1] + 170) for k, q in enumerate(G['rows'])]
    ol += [(r3['at'][0] + w - 20, r3['at'][1] + 206), (r3['at'][0] + w * .55, r3['at'][1] + 192), (r3['at'][0] + 60, r3['at'][1] + 208), (r3['at'][0] - 26, r3['at'][1] + 196)]
    ol += [(q['at'][0] - 26 + (4, -5, 3, 0)[k], q['at'][1] + 90) for k, q in reversed(list(enumerate(G['rows'])))]
    o = tk.ragged(P(*ol), .016, .0035, 31)
    rise = lambda x, z: .0022 * (1 + geo.fbm(np.stack([x * 5, z * 5, 0 * x], -1), 8, 2))
    m = tk.sheet(o, TOP + .004, .0035, rise, .022, 5, .004)
    S.add(m, 'leather', '#5b3b25', '#40281a', shine=.16)
    y = lambda x, z: .0075 + rise(x, z)
    # a doubled hem all round
    import shapely.geometry as sg
    q = np.asarray(sg.Polygon(o).buffer(-.013).exterior.coords)[::-1]
    S.add(tk.stitches(q, TOP, rise=y), 'straw', '#9a8558', '#6e5c3c', ink=.55)
    PK, ST = [], []
    for k, r in enumerate(G['rows']):
        for j in range(4):
            x, yy, d = r['at'][0] + j * r['cell'], r['at'][1] + G['pocket'], r['d']
            c = [(x + 1, yy + 2), (x + d - 1, yy + 1), (x + d + 1, yy + d - 8), (x + d - 9, yy + d + 1), (x + 9, yy + d + 1), (x - 1, yy + d - 8)]
            p = tk.ragged(P(*c), .012, .0015, 40 + k * 4 + j)
            PK.append(tk.sheet(p, TOP, .0016, lambda a, b: y(a, b) + .0004, .02, 60 + k * 4 + j))
            e = P((x + 5, yy + 6), (x + 5, yy + d - 9), (x + 11, yy + d - 4), (x + d - 11, yy + d - 4), (x + d - 5, yy + d - 9), (x + d - 5, yy + 6))
            ST.append(tk.stitches(e, TOP, .009, .006, .0010, rise=lambda a, b: y(a, b) + .002))
    S.add(add(PK), 'leather', '#3a2417', '#2a1a11', shine=.10)
    S.add(add(ST), 'straw', '#8a7448', '#5e4e34', ink=.5)


def blanket(S):
    """a horse blanket for the armoury: coarse grey wool, a red stripe at each end, scorched"""
    R_ = LAY['rack']['rows']
    e = lambda r: r['at'][0] + 3 * r['cell']
    ol = [(R_[0]['at'][0] - 22, R_[0]['at'][1] - 52), (e(R_[0]) + 0, R_[0]['at'][1] - 54)]
    ol += [(e(r) + 14 + (0, 5, -3, 4)[k], r['at'][1] + 80) for k, r in enumerate(R_)]
    ol += [(e(R_[3]) + 20, R_[3]['at'][1] + 166), (R_[3]['at'][0] - 8, R_[3]['at'][1] + 168)]
    ol += [(r['at'][0] - 16 + (0, 4, -4, 2)[k], r['at'][1] + 80) for k, r in reversed(list(enumerate(R_)))]
    o = tk.ragged(P(*ol), .016, .003, 71)
    f = lambda x, z: .0050 * (1 + geo.fbm(np.stack([x * 4, z * 9, 0 * x], -1), 18, 2)) + .007 * np.exp(-((z - (4.13 + .25 * (x - .7))) / .016) ** 2) * np.clip((x - .55) * 6, 0, 1)
    S.add(tk.sheet(o, TOP + .003, .004, f, .018, 6, .003), 'cloth', '#4c4438', '#37302a', (0, 330, 0, .16), shine=.05)
    y0, y1 = R_[0]['at'][1] - 47, R_[3]['at'][1] + 158
    for r_, yy in ((R_[0], y0), (R_[3], y1)):
        q = P((r_['at'][0] - 8, yy), (e(r_) + 10, yy - 1), (e(r_) + 11, yy + 6), (r_['at'][0] - 9, yy + 7))
        S.add(tk.sheet(tk.ragged(q, .016, .001, 5), TOP + .003, .001, lambda x, z: f(x, z) + .0058, .02, 8), 'cloth', '#6a2a20', '#4a1e18', (0, 330, 0, .1), shine=.04, ink=.5)
    e0, e1 = P((R_[3]['at'][0] - 5, y1 + 9), (e(R_[3]) + 17, y1 + 7))
    r, F = rng(9), []
    for t in np.linspace(0.01, .99, 60):
        c = e0 + (e1 - e0) * t; l = .022 + .012 * r.random(); s_ = (r.random() - .5) * .012
        F.append(tube([(c[0], TOP + .009, c[1] + .004), (c[0] + s_ * .4, TOP + .006, c[1] - l * .5), (c[0] + s_, TOP + .005, c[1] - l)], .0017, 5))
    S.add(add(F), 'straw', '#5a5042', '#3e362c', ink=.6)


def middle(S):
    # ---- the order: a piece of vellum under two nails, where the work on the anvil is written
    x, y, w, h = LAY['slip']
    ol = [(x + 4, y + 3), (x + w * .4, y), (x + w - 6, y + 4), (x + w, y + h * .5), (x + w - 4, y + h - 2), (x + w * .6, y + h + 2), (x + w * .28, y + h - 3), (x + 2, y + h), (x - 3, y + h * .45)]
    o = tk.ragged(P(*ol), .012, .0022, 91)
    f = lambda a, b: .0012 * (1 + geo.fbm(np.stack([a * 7, b * 7, 0 * a], -1), 28, 2))
    S.add(tk.sheet(o, TOP + .0055, .0012, f, .016, 7, .007), 'hide', '#a08a62', '#7c6644', shine=.08)
    N = []
    for q in ((x + 14, y + 12), (x + w - 15, y + 13)):
        c = P(q)[0]
        N.append(lathe([(.0001, .010), (.007, .008), (.009, .004), (.003, .002), (.003, -.004)], 9).rot('z', 8).move(c[0], TOP, c[1]))
    pr.iron(S, add(N), .2)
    # ---- a board let in across the bay before her apron, on her side of the anvil: on it a scrap of felt and the three stones she will cut
    K = LAY['stock']; z0, z1 = K['board']; bd = box(B0 + .003, B1 - .003, TOP - .030, TOP - .001, z0, z1, .006, (16, 2, 6), .004, 12, 5); pr.wood(S, bd, ('#6a4a2c', '#4c3622'), .45, .9, worn=.4, shadow=False)      # it throws no shadow: her boots stand in the lantern's light
    pr.iron(S, add([rbox(.030, .010, z1 - z0 + .014, .003, (2, 1, 4), .001, 5 + s_).move(x, TOP + .003, (z0 + z1) / 2) for s_, x in enumerate((B0 + .004, B1 - .004))] + [ball(.0055, .004, .0055, 8).move(x, TOP + .009, z) for x in (B0 + .004, B1 - .004) for z in (z0 + .03, z1 - .03)]), .25, shadow=False)
    (xa, y), (xb, _) = K['at'][0], K['at'][-1]
    q = tk.ragged(P((xa - 46, y - 20), (xb + 44, y - 22), (xb + 50, y + 22), ((xa + xb) / 2, y + 25), (xa - 50, y + 22)), .016, .003, 101)
    S.add(tk.sheet(q, TOP + .001, .003, None, .03, 9, .003), 'cloth', '#3c2a22', '#2a1c17', (0, 420, 0, .1), shine=.04)


def tray(S):
    """the rune tablet: a slab of slate with eight hollows, one for each rune there is"""
    K = LAY['tray']
    x, y, w, h = K['slab']
    ol = P((x + 6, y + 2), (x + w * .33, y - 2), (x + w * .7, y + 3), (x + w - 2, y), (x + w + 5, y + h * .55), (x + w - 5, y + h), (x + w * .5, y + h - 3), (x + 12, y + h + 1), (x, y + h * .8), (x + 3, y + h * .3), y=TOP + .03)
    o = tk.ragged(ol, .014, .003, 111)
    HO = []
    for i, (cx, cy) in enumerate(K['at']):
        d = K['d'] / 2 + 1
        a = np.linspace(0, 2 * np.pi, 25)[:-1]
        c, s = np.cos(a), np.sin(a)
        q = P(*[(cx + np.sign(u) * abs(u) ** .62 * d, cy + np.sign(v) * abs(v) ** .62 * d) for u, v in zip(c, s)], y=TOP + .03)
        HO.append(tk.ragged(q, .008, .0009, 120 + i))
    up = lambda m: m.place((0, TOP, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0))
    m = plate(o, .030, .004, holes=HO)
    roughen(m, .0010, 16, 3)
    S.add(up(m), 'stone', '#4b5058', '#3e4148', (.35, .3, 0), shine=.18, ink=.9)
    b = plate(tk.ragged(P(*[(x + 10, y + 6), (x + w - 8, y + 6), (x + w - 10, y + h - 8), (x + 14, y + h - 8)], y=TOP), .03, .001, 4), .011, .001)
    S.add(up(b), 'stone', '#23262b', '#1c1e22', (.5, .3, 0), shine=.1)


def odds(S):
    """what gathers on a smith's bench where nobody clears it, all of it at the edges and in the gaps"""
    r = rng(203)
    F = []
    def clear(sx, sy):
        for (x, y, w, h) in ((LAY['slip'][0] - 8, LAY['slip'][1] - 6, LAY['slip'][2] + 16, LAY['slip'][3] + 12), (LAY['tray']['slab'][0] - 8, LAY['tray']['slab'][1] - 6, LAY['tray']['slab'][2] + 16, LAY['tray']['slab'][3] + 12), (486, 650, 622, 150)):
            if x < sx < x + w and y < sy < y + h:
                return False
        return True
    for k in range(260):
        x, z = AX + r.normal() * .42, BZ - .08 + r.normal() * .17
        if not (X0 < x < X1 and Z0_ + .1 < z < Z1) or (B0 - .01 < x < B1 + .01 and z > BZ - .01):
            continue
        if not clear(*TABLE.stage((x, TOP, z))):
            continue
        s = .0025 + .006 * r.random() ** 2
        F.append(rbox(s * 2, .0016, s * 1.2, .0005).rot('y', r.random() * 180).move(x, TOP + .003, z))
    pr.iron(S, add(F), .15, ('#3a3b42', '#5a3626'), ink=.5)
    at = lambda sx, sy: P((sx, sy))[0]
    # a horseshoe with one nail in it, a file, a rag, a mug of small beer
    for px, a, s in (((1290, 892), 200, .050),):
        q = at(*px)
        for m in rs.horseshoe(s):
            pr.iron(S, m.rot('x', -90).rot('y', a).move(q[0], TOP + .007, q[1]), .22)
    q0, q1 = at(1168, 868), at(1246, 900)
    pr.iron(S, sweep([(q0[0], TOP + .007, q0[1]), (q1[0], TOP + .007, q1[1])], [(-.011, -.004), (.011, -.004), (.011, .004), (-.011, .004)], up=(0, 1, 0)), .05, ('#5c6068', '#4a3024'), .3)
    q2 = q0 + (q0 - q1) / np.linalg.norm(q1 - q0) * .075
    pr.wood(S, tube([(q0[0], TOP + .011, q0[1]), ((q0[0] + q2[0]) / 2, TOP + .013, (q0[1] + q2[1]) / 2), (q2[0], TOP + .011, q2[1])], [.009, .014, .010], 9), ('#8a6a44', '#66502f'), .2, 2)
    N = []
    for k in range(9):
        q = at(1360 + r.random() * 50, 868 + r.random() * 44)
        a = r.random() * 6.28
        N += [tube([(q[0], TOP + .0035, q[1]), (q[0] + np.cos(a) * .042, TOP + .0025, q[1] + np.sin(a) * .042)], [.0030, .0010], 5), rbox(.009, .006, .009, .001).move(q[0], TOP + .004, q[1])]
    pr.iron(S, add(N), .12, ink=.8)
    # a tallow stub in a pool of its own fat, by her left hand
    p, c, k, r_, f = LAY['light']['lamps'][2]
    b = kit.B(); ts_candle(b, (p[0], p[2]), TOP + .004); put_in(S, b)
    S.lamp(p, c, k, r_, 5)


def ts_candle(*a, **k):
    from table_shop import candle
    candle(*a, **k)


# ================================================================== what can be taken up, or grows and shrinks: things of their own
def tag(b, x, y, w, h, to, seed=1, hand=1.0):
    """a paper tag lying at stage (x, y, w, h), its head to the left, tied with twine to the stage point `to`: (sx, sy, height)"""
    c = 11
    q = P((x, y + h / 2 - 6), (x + c, y + 1), (x + w * .5, y), (x + w, y + 2), (x + w + 1, y + h * .5), (x + w - 1, y + h), (x + w * .5, y + h - 1), (x + c, y + h - 1), (x, y + h / 2 + 6))
    o = tk.ragged(q, .009, .0008, seed)
    f = lambda a, d: .0012 * (1 + geo.fbm(np.stack([a * 16, d * 16, 0 * a + seed], -1), 5, 2)) + .0035 * np.clip((a - q[3][0] + .018) / .018, 0, 1) ** 2
    b.add(tk.sheet(o, TOP + .006, .0011, f, .009, seed, .0016), 'hide', '#c9b588', '#a18a5e', shine=.05, ink=.85)
    h0 = P((x + 12, y + h / 2))[0]
    b.leather(ringy2((h0[0], TOP + .0105, h0[1]), .0058, .0018), ('#7a3422', '#4e2016'))
    e = P((to[0], to[1]))[0]
    m = (h0 + e) / 2 + (0, .010)
    b.cord(add([tube(smooth_path([(h0[0], TOP + .010, h0[1]), (m[0], TOP + .013 + to[2] * .4, m[1] + d), (e[0], TOP + to[2], e[1] + d * .4)], 5), .0017, 5) for d in (-.004, .006)]))


def ringy2(c, r, th):
    return kit.ringy(c, r, th)


def tool(k):
    """temper: her hand hammer; socket: drift and chisel; strip: pincers; give: a strap to hang the piece on whoever takes it"""
    b = kit.B(); T = LAY['tools']; w = T['tag']
    c = lambda dx, dy: P((T[k][0] + dx, T[k][1] + dy))[0]
    up = .004
    if k == 'temper':
        a, h = rs.hammer(.152, 'cross', .046, 5); q = c(28, 32)
        g = lambda m: m.rot('z', 90).rot('y', 3).move(q[0], TOP + .023 + up, q[1])
        b.wood(g(a), ('#8a6a44', '#5c452a'), 2, .7); b.iron(g(h), 0, ('#6c707c', '#4e3022'), .6); to = (T[k][0] + 112, T[k][1] + 32, .034)
    elif k == 'socket':
        # a cold chisel, its edge ground bright and its head beaten over, and a square punch lying beside it
        q0, q1 = c(2, 24), c(116, 14); d = q1 - q0; L_ = np.linalg.norm(d); g = lambda m, q0=q0, d=d: m.rot('y', -np.degrees(np.arctan2(d[1], d[0]))).move(q0[0], TOP, q0[1]); oc = [(np.cos(a), np.sin(a)) for a in np.radians(np.arange(22.5, 382, 45))]; I = ('#555966', '#5a3626')
        b.iron(g(sweep([(.012, .015, 0), (L_ * .60, .015, 0), (L_ * .74, .013, 0)], oc, [(.0135, .0135), (.0135, .0135), (.0160, .0105)], up=(0, 1, 0))), .10, I, .4); b.steel(g(sweep([(L_ * .74, .013, 0), (L_ * .88, .010, 0), (L_ * .97, .0075, 0)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(.0150, .0100), (.0205, .0055), (.0225, .0010)], up=(0, 1, 0))), 0, ('#c6ccd6', '#8a8e98'))
        m = ball(.0070, .0175, .0185, 13, .0026, 4).move(.008, .0165, 0); b.steel(g(m), .05, ('#9aa0ac', '#6a4a38'))
        q0, q1 = c(16, 48), c(98, 43); d = q1 - q0; L_ = np.linalg.norm(d); g = lambda m, q0=q0, d=d: m.rot('y', -np.degrees(np.arctan2(d[1], d[0]))).move(q0[0], TOP, q0[1]); sq = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        b.iron(g(sweep([(.006, .0125, 0), (L_ * .62, .0125, 0), (L_ * .95, .0075, 0)], sq, [(.0110, .0110), (.0110, .0110), (.0050, .0050)], up=(0, 1, 0))), .16, I, .4); b.steel(g(ball(.0050, .0135, .0140, 11, .0018, 6).move(.004, .0130, 0)), .05, ('#9aa0ac', '#6a4a38')); to = (T[k][0] + 74, T[k][1] + 24, .030)
    elif k == 'strip':
        q = c(46, 33); m = rs.tongs(.150, .070, 'bow', 4).rot('x', 90).rot('y', -88).scale(1.0).move(q[0], TOP + .012 + up, q[1]); b.iron(m, .06, ('#5a5e6a', '#5a3626'), .3); to = (T[k][0] + 118, T[k][1] + 24, .016)
    else:
        q = [c(*v) for v in ((118, 40), (96, 44), (70, 38), (44, 26), (22, 22), (12, 32), (22, 46), (48, 46), (66, 24), (80, 10))]
        path = smooth_path([(a_[0], TOP + .012 + up + (.006 if i > 6 else 0), a_[1]) for i, a_ in enumerate(q)], 5)
        b.leather(sweep(path, [(-.0024, -.012), (.0024, -.012), (.0024, .012), (-.0024, .012)], up=(0, 1, 0)), ('#7a4e2c', '#4e301c')); e = q[-1]
        b.brass(tube([(e[0] + dx, TOP + .022, e[1] + dz) for dx, dz in ((-.012, -.018), (.018, -.018), (.018, .018), (-.012, .018))], .0034, 6, closed=True)); to = (T[k][0] + 108, T[k][1] + 40, .018)
    tag(b, T[k][0] + w[0], T[k][1] + w[1] + 4, w[2], w[3] - 8, to, {'temper': 1, 'socket': 2, 'strip': 3, 'give': 4}[k]); return b


HEAPS = (0, 3, 8, 16, 27, 40, 56, 76, 104)
def dish(level):
    """a pewter dish at your right hand and your ostia in it"""
    b = kit.B(); q = P(tuple(LAY['dish']))[0]; y = TOP + .008
    b.add(lathe([(.0001, .003), (.052, .003), (.064, .006), (.078, .015), (.092, .019), (.097, .017), (.095, .013), (.082, .008), (.068, .001), (.0001, .0)], 48, wear=.0015, seed=3).move(q[0], y, q[1]), 'iron', '#80848c', '#56524e', (.02, 40, .25), shine=.7, gloss=12)
    tk.heap(b, q[0], y + .004, q[1], HEAPS[level], .056 + .012 * min(1, level / 8), 7, .0185, .006); return b


FILLS = (8, 12, 17, 23, 29, 36, 44, 52, 60)
def till(level):
    """Hild's own till: an oak box bound in iron, its lid thrown back; what you pay lies in it"""
    b = kit.B(); q = P(tuple(LAY['till']))[0]; cx, cz = q[0], q[1]; w, d, h, th = .108, .072, .070, .011; y = TOP + .003; W = ('#5e432a', '#3e2d1f')
    bx = [box(cx - w, cx + w, y, y + h, cz - d, cz - d + th, .003, (8, 3, 1), .0015, 3), box(cx - w, cx + w, y, y + h, cz + d - th, cz + d, .003, (8, 3, 1), .0015, 4), box(cx - w, cx - w + th, y, y + h, cz - d + th, cz + d - th, .003, (1, 3, 6), .0015, 5, long='z'), box(cx + w - th, cx + w, y, y + h, cz - d + th, cz + d - th, .003, (1, 3, 6), .0015, 6, long='z'), box(cx - w + .004, cx + w - .004, y, y + .010, cz - d + .004, cz + d - .004, .002)]
    b.wood(add(bx), W, 1.2, .5)
    lid = [box(-w - .002, w + .002, 0, .013, 0, 2 * d, .003, (8, 1, 6), .0015, 8)]; T = lambda m: m.rot('x', -38).move(cx, y + h + .002, cz + d - .002)
    b.wood(T(add(lid)), W, 1.2, .5)
    I = []
    for x in (-.066, .066):
        I += [box(cx + x - .010, cx + x + .010, y - .001, y + h + .002, cz - d - .004, cz - d, .001), T(box(x - .010, x + .010, -.004, .017, -.002, 2 * d + .003, .001)), box(cx + x - .010, cx + x + .010, y + h, y + h + .003, cz - d - .003, cz - d + th + .002, .001)] + [ball(.0038, .0038, .0024, 8).move(cx + x, y + v, cz - d - .005) for v in (.014, .036, .058)]
    I += [box(cx - .017, cx + .017, y + .028, y + .066, cz - d - .007, cz - d, .002), kit.ringy((cx, y + .032, cz - d - .010), .010, .0026, 'z', 14)]
    for s_ in (-1, 1):
        for z in (cz - d, cz + d): I.append(box(cx + s_ * w - .006, cx + s_ * w + .006, y - .001, y + h + .0025, z - .006, z + .006, .0015))
    b.iron(add(I), .16, ('#5a5d68', '#5e3a26'), .3); b.paint(box(cx - .0022, cx + .0022, y + .050, y + .060, cz - d - .0082, cz - d - .0068, .0003), '#050404')
    b.cloth(box(cx - w + th, cx + w - th, y + .008, y + .030 + .0021 * level, cz - d + th, cz + d - th, .004, (4, 1, 4), .002, 5), ('#54201a', '#341310')); tk.heap(b, cx, y + .030 + .0021 * level, cz, FILLS[level], .052, 21, .0185, 0.0); return b


THINGS = {**{'tool_' + k: (lambda k=k: tool(k)) for k in ('temper', 'socket', 'strip', 'give')}, **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: till(i)) for i in range(9)}}


# ================================================================== Mother Hild
SK = ('#a97a5c', '#8a5a44')


def hild(S, down=1.0):
    """she has come round to the anvil: a hand flat on the bench to either side of it, broad and knotted as the figure's, the leather of her apron behind the horn"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; n0 = len(S.obj)
    def arm(q, fwd, left, seed, **k):
        j0 = len(S.meshes); w = fk.hand(S, (q[0], q[1] + lift[2]), fwd, left, TOP + .006 + lift[1], SK, 1.20, bony=1.15, fat=1.12, res=.0021, **k); s = 1 if left else -1
        j1 = len(S.meshes); el = (AX + s * .52, 1.16 + lift[1] * .8, q[1] + .38 + lift[2] * .8); out = fk.forearm(S, w, el, (AX + s * .30, 1.50, 5.18), SK, (.0305, .046, .050, .062)); hand_shade.wrist(S, j0, j1, w, el, (q[0], q[1] + lift[2]), TOP + .006 + lift[1], fwd, 1.20, 1.12, (.0305, .046)); fk.strap(S, out, (.125, .175, .225)) if not left else None; fk.scars(S, out, .26 if not left else .10, seed)
    # her right (our left) on the corner of the hide, her left (our right) between the anvil and her till: her weight on both, and she looks at what you have brought
    z = P(tuple(LAY['hands'][0]))[0][1]; arm((B0 - .104, z), (-.10, -1), False, 5, curl=.30, spread=1.1, grime=1.35, burn=(.016, .0345, .046))      # whole on the bench, thumb and all
    arm(P(tuple(LAY['hands'][1]))[0] + A((.032, 0)), (.10, -1), True, 6, curl=.55, spread=.9, grime=1.35)
    S.moves = (n0, len(S.obj))
    def ap(u, v):
        x = AX + .03 + (u - .5) * np.interp(v, [0, .25, 1], [.44, .60, .72])
        z = 4.90 - .10 * np.cos((u - .5) * 2.6) + .022 * np.sin(u * 15 + 1) * np.clip(v * 1.5, 0, 1) + .014 * np.sin(u * 7 + v * 4)
        return x, 1.42 - v * 1.05, z - .03 * v
    S.add(thick(grid(ap, 70, 50), .006), 'leather', '#5a3a22', '#3c2414', shine=.2)
    r = rng(4); H_ = []
    for k in range(9): u, v = A([.12 + .76 * r.random()]), A([.42 + .4 * r.random()]); x, y, z = ap(u, v); H_.append(ball(.006 + .007 * r.random(), .008, .003, 9).move(x[0], y[0], z[0] - .006))
    S.add(add(H_), 'soot', '#0d0907', ink=.5)
    S.add(rope([(AX + .03 + (u - .5) * .62, 1.05 - .012 * np.cos((u - .5) * 3), 4.895 - .10 * np.cos((u - .5) * 2.6) - .014) for u in np.linspace(0, 1, 18)], .011, 2), 'straw', '#8e7a50', '#5e4e34')
    # her feet under it: the notched clogs of the figure, turned out, one before the other, her shins wrapped
    fk.shoe(S, (AX - .115, 4.950), -24, False, 'clog', ('#4c3222', '#2a1a11'), w=1.10, l=1.02, seed=3, shin=('wrap', '#857659', '#57492f', .62))
    fk.shoe(S, (AX + .185, 4.925), 17, True, 'clog', ('#4c3222', '#2a1a11'), w=1.10, l=1.02, seed=8, shin=('wrap', '#857659', '#57492f', .62))


# ================================================================== pictures
SC = {}
def shot(t, sc, win=(-160, -100, 1760, 1100), things=True, spp=1.0):
    over = t > SWAP; d = float(np.clip((t - SWAP) / (.93 - SWAP), 0, 1)); d = round(d * d * (3 - 2 * d), 3) if over else 1.0; k = (over, things, d)
    if k not in SC: SC.clear(); SC[k] = build(over, things, d)
    S = SC[k]; S.cam = tc.between(ROOM, TABLE, t); mood(S, float(tc.ease(t)))
    import table_shop as ts; me = sys.modules[__name__]
    if S.meshes is not None and hasattr(S, 'moves'): S.solid = np.concatenate([np.concatenate([q[0].V, q[0].V[q[0].F].mean(1)]) for q in S.meshes if S.moves[0] <= q[1] < S.moves[1]])      # for palms()
    im = S.shot(sc, win, spp=spp); im = ((ts.palms(S, me, im, .9) if over else ts.touch(S, me, im)) * 255 + .5).astype(np.uint8)      # dark where a thing, or a hand, meets the bench
    return S, im


def with_her(S, im):
    """the drawn keeper as the game shows her in this room's light (tests/keeper_still.gd took the picture), hidden by what is nearer"""
    from PIL import Image
    J = json.load(open(os.path.join(HERE, 'table_smithy_keeper.json'))); box, zk = bake.place(S, sys.modules[__name__]); x0, y0, sc, W, H = S.view; k = box[2] / J['box'][2]
    p = Image.open(os.path.join(HERE, 'table_smithy_keeper.webp')).convert('RGBA'); a = np.asarray(p, np.float32); a[..., :3] *= a[..., 3:] / 255; w, h = p.width / J['px'] * k * sc, p.height / J['px'] * k * sc
    X, Y = (box[0] - J['pad'] * k - x0) * sc, (box[1] - J['pad'] * k - y0) * sc; M = np.float32([[w / a.shape[1], 0, X], [0, h / a.shape[0], Y]]); import cv2
    L = cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), max(.01, .42 * a.shape[1] / w)), M, (W, H), flags=cv2.INTER_LINEAR); f = cv2.GaussianBlur((~bake.front_of(S, sys.modules[__name__], zk)).astype(np.float32), (0, 0), .7)[..., None]
    return np.clip(im * (1 - L[..., 3:] / 255 * f) + L[..., :3] * f, 0, 255).astype(np.uint8)


def her_outline():
    """bake.py cuts it from the rig's full.webp, where she stands otherwise than in the room"""
    from PIL import Image
    import cv2
    d = os.path.join(OUT, 'room'); R = json.load(open(os.path.join(d, 'room.json'))); J = json.load(open(os.path.join(HERE, 'table_smithy_keeper.json'))); q = 2; W, H = 1920 * q, 1200 * q; L = R['live']; k = L['box'][2] / J['box'][2]
    def lay(al, x, y, w, h): return cv2.warpAffine(al.astype(np.float32), np.float32([[w * q / al.shape[1], 0, (x + 160) * q], [0, h * q / al.shape[0], (y + 100) * q]]), (W, H), flags=cv2.INTER_AREA)
    p = np.asarray(Image.open(os.path.join(HERE, 'table_smithy_keeper.webp')))[..., 3]; h = lay(p, L['box'][0] - J['pad'] * k, L['box'][1] - J['pad'] * k, p.shape[1] / J['px'] * k, p.shape[0] / J['px'] * k)
    f = lay(np.asarray(Image.open(os.path.join(d, 'front.webp')))[..., 3], *L['front']); m = ((h > 110) & (f < 128)).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(lb, [i for i in range(1, n) if st[i][4] > 900 * q * q]).astype(np.uint8) * 255      # not the scraps of her seen under the bench
    e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, e(5 * q)); m = ((cv2.GaussianBlur(m, (0, 0), 1.6 * q) > 127) * 255).astype(np.uint8); line = np.clip(cv2.dilate(m, e(3 * q)).astype(np.float32) - m, 0, 255); halo = cv2.GaussianBlur(line, (0, 0), 4 * q)
    al = cv2.resize(np.clip(np.maximum(line, halo * 1.4), 0, 255), (1920, 1200), interpolation=cv2.INTER_AREA); o = np.zeros((1200, 1920, 4), np.uint8); o[..., :3] = 255, 236, 200; o[..., 3] = al; Image.fromarray(o).save(os.path.join(d, 'hover', 'keeper_outline.png'), optimize=True)
    c = cv2.convexHull(np.argwhere(m[::4, ::4] > 0)[:, ::-1].astype(np.int32))[:, 0]; R['hotspots']['keeper']['poly'] = [[round(float(x) * 4 / q - 160, 1), round(float(y) * 4 / q - 100, 1)] for x, y in c]; json.dump(R, open(os.path.join(d, 'room.json'), 'w'), indent=1); print('outline', len(c))


def main(a):
    from PIL import Image
    if a[0] == 'look':
        t, f, sc = float(a[1]), a[2], float(a[3]) if len(a) > 3 else .5; win = tuple(float(v) for v in a[4:8]) if len(a) > 7 else (0, 0, 1600, 1000)
        S, im = shot(t, sc, win, os.environ.get('BARE') is None, float(os.environ.get('INK3_SPP', .45)))
        if t <= SWAP: im = with_her(S, im)
        Image.fromarray(im).save(f, quality=93); print(f, im.shape)
    elif a[0] == 'still':         # wider than the room's picture: a 21:9 window sees all of it
        S, im = shot(1.0, 2.0, (-400, -125, 2000, 1125), things=False, spp=1.5); Image.fromarray(im).save(os.path.join(OUT, 'table.webp'), quality=93, method=6)
    elif a[0] == 'room':          # the room again with the bench in it, and the keeper's own files (bake.py)
        S, im = shot(0.0, 2.0, spp=1.0); d = os.path.join(OUT, 'room'); os.makedirs(d, exist_ok=True); im = Image.fromarray(im); im.save(os.path.join(d, 'room.webp'), quality=93, method=6)
        J = json.load(open(os.path.join(HERE, '../../../assets/art/hub/rooms/smithy/room.json'))); json.dump(J, open(os.path.join(d, 'room.json'), 'w')); bake.keeper_files(S, im, sys.modules[__name__], d); her_outline()
    elif a[0] == 'move':
        d = os.path.join(OUT, 'move'); os.makedirs(d, exist_ok=True); i0, i1 = (int(a[1]), int(a[2])) if len(a) > 2 else (0, STEPS)
        for i in range(i0, i1 + 1):
            t = i / STEPS; S, im = shot(t, .75)
            if t <= SWAP: im = with_her(S, im)
            if i: Image.fromarray(im).save(os.path.join(d, 'm%02d.webp' % i), quality=84, method=6)      # the first is the room's own picture
            print('frame', i, flush=True)
    elif a[0] == 'keeper':        # small and quick: her place, the lamps as she sees them and the light where she stands, for tests/keeper_still.gd
        d = a[1]; os.makedirs(d, exist_ok=True); S, im = shot(0.0, .5, spp=.4); json.dump(json.load(open(os.path.join(HERE, '../../../assets/art/hub/rooms/smithy/room.json'))), open(os.path.join(d, 'room.json'), 'w')); bake.keeper_files(S, Image.fromarray(im), sys.modules[__name__], d); light()
    elif a[0] == 'outline':       # the light round her when the pointer is on her, cut from her as the game shows her (after `room` and keeper_still.gd); a second
        her_outline()
    elif a[0] == 'flow':          # where everything goes between the pictures: geometry alone, a minute for all
        d = os.path.join(OUT, 'move'); R = {'%02d' % i: flow(i, d) for i in range(STEPS + 1)}
        json.dump(dict(steps=STEPS, reach=R), open(os.path.join(OUT, 'move.json'), 'w'))
    elif a[0] == 'things':
        import shoot
        shoot.things(LAY, THINGS, OUT)


def light():
    """data/stage/table_smithy.json: the light where she stands, measured in this room (stage.py)"""
    import stage
    me = sys.modules[__name__]; mod = type(sys)('room_table_smithy'); mod.KEEPER, mod.NAME = KEEPER, NAME; ks = rs.keeper_shadow
    def b():
        rs.keeper_shadow = lambda *a, **k: None
        try: S = build(False)
        finally: rs.keeper_shadow = ks
        mood(S, 0.0); return S
    mod.build = b; sys.modules['room_table_smithy'] = mod; o, K_, le = stage.measure('table_smithy'); json.dump(o, open(os.path.join(HERE, '../../../data/stage/table_smithy.json'), 'w')); print('light', o['sat'])


def dn_(t): d = float(np.clip((t - SWAP) / (.93 - SWAP), 0, 1)); return d * d * (3 - 2 * d)


def flow(i, d):
    """where each place of picture i goes on the way to the next one, and where it came from (stage px, a tenth of its size): the game carries the pictures along it"""
    from PIL import Image
    t = i / STEPS; over = t > SWAP
    k = (over, True, round(dn_(t), 3) if over else 1.0)
    if k not in SC: SC.clear(); SC[k] = build(*k)
    S = SC[k]; S.cam = tc.between(ROOM, TABLE, t); g = S.shot(.1, (-160, -100, 1760, 1100), only_geo=True); Z = np.asarray(g['Z']).copy(); H, W = Z.shape
    if not over:                  # the drawn keeper stands at her own depth
        box, zk = bake.place(S, sys.modules[__name__]); A_ = bake.sil(sys.modules[__name__], box, S.view)[..., 3]; Z[(A_ > .4) & (Z > zk)] = zk
    X, Y = np.meshgrid(-160 + (np.arange(W) + .5) * 10, -100 + (np.arange(H) + .5) * 10)
    P_ = np.array([S.cam['cx'], S.cam['E'], S.cam['cz']]) + S.cam.rays(X, Y).astype(float) * Z[..., None]; o = []
    hd = np.isin(np.asarray(g['oid']), np.arange(*S.moves)) if over else None; dn = lambda t_: (lambda d: d * d * (3 - 2 * d))(float(np.clip((t_ - SWAP) / (.93 - SWAP), 0, 1)))      # her hands come down while the camera goes: their places are carried along that too
    for j in (i + 1, i - 1):
        c = tc.between(ROOM, TABLE, min(max(j / STEPS, 0), 1)); q = c.toC(P_ + hd[..., None] * A((0, .34, .20)) * ((1 - dn(j / STEPS)) ** 1.5 - (1 - dn(t)) ** 1.5) if over and j / STEPS > SWAP else P_); w = np.maximum(q[..., 2], .3); o.append(np.stack([800 + c['FL'] * q[..., 0] / w - X, c['HZ'] - c['FL'] * q[..., 1] / w - Y], -1))
    v = np.concatenate(o, -1); R = max(.5, float(np.percentile(np.abs(v), 99.8))); n = np.clip(v / R * .5 + .5, 0, 1)
    im = np.concatenate([np.dstack([n[..., k], n[..., k + 1], n[..., k] * 0]) for k in (0, 2)], 1); Image.fromarray((im * 255 + .5).astype(np.uint8)).save(os.path.join(d, 'f%02d.webp' % i), lossless=True, method=6); print(i, round(R, 1), flush=True); return round(R, 3)


if __name__ == '__main__':
    main(sys.argv[1:])
