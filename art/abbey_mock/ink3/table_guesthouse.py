"""The Hosteller's board (2026-12-24): a small oak board across the end of the hall. In the middle his guest book lies open; over it, one for each stranger at the gate, their letters;
at the left his key-board, a hook to a bed: the key hangs there while the bed is free, the guest's own slip when it is taken; at the right a cloth for what the chosen guest wears.
See table_shop.py for the commands, table_guesthouse_lay.py for the layout, table_book.py for the book."""
import os, sys
from base import *
import props as pr
import table_shop as ts, table_kit as tk, table_folk as fk, table_book as tb, room_guesthouse as RM
from table_shop import kit, put_in, drop
NAME = 'guesthouse'; T = ts.Table(NAME); LAY, TOP, P = T.lay, T.top, T.P
def at(x, y): q = T.at(x, y); return A((q[0], TOP, q[1]))
X0, X1, Z0_, Z1 = LAY['board']; CX = (X0 + X1) / 2
KEEPER = dict(RM.KEEPER, p=(CX - .02, 0, Z1 + .20)); LAMPS = [(RM.FIRE, 2.6), ((-0.1, 1.15, 3.5), .9), ((1.58, 1.06, 4.5), .7), ((-2.6, 3.0, 7.6), .6)]
SWAP = .68
_fo = ts.bake.front_of      # a drawn guest nearer than he is hides him too, also where only the floor is behind the guest
ts.bake.front_of = lambda S, M, zk: _fo(S, M, zk) | ((S.Z < zk) & (S.toC(S.wpf.astype(float))[..., 2] - S.Z > .06))
OAK_ = ('#5e432b', '#443222')


def build(over=True, things=True, down=1.0):
    RM.FOLK = not over; S = ts.room_scene(sys.modules[__name__], T, over)
    drop(S, 1.40, 3.19, -.1, 1.70, 3.45, 4.80)      # the sack and the staff that stood where the board goes
    for t in S.meshes:      # the cloaks hang closer to the wall
        lo, hi = t[0].V.min(0), t[0].V.max(0)
        if lo[0] > 2.78 and hi[0] < 3.3 and lo[2] > 3.4 and hi[2] < 5.8 and lo[1] > .3: t[0].V[:, 0] += .055
    S.lamps = [l for l in S.lamps if not (abs(l['p'][0] - 2.05) < .02 and abs(l['p'][2] - 4.86) < .02)]
    ts.lamps(S, sys.modules[__name__], T); S.stains += [(CX - .3, TOP, Z0_ + .1, .2, .4, '#17100b'), (CX + .36, TOP, Z1 - .12, .12, .4, '#120d0a'), (1.6, TOP, 4.5, .13, .5, '#120c08')]
    board(S); lantern(S) if over else None; book(S); cloth(S); supper(S); rack(S)
    if things:
        for f in [slip(k) for k in range(3)] + [key(k) for k in range(3, 6)] + [written()] + [letter(i) for i in range(3)] + [price(i) for i in range(3)] + [tag('take'), tag('away'), box_(1), dish(5)]: put_in(S, f)
    if os.environ.get('DEMO'): demo(S)
    if over: S.sprites = []; hosteller(S, down)      # from above a drawn guest would lie flat
    return S


def board(S):
    """three oak planks on a trestle, a batten across each end, the near edge rubbed round"""
    R = rng(77); r = rng(23); n = 3; w = (Z1 - Z0_) / n; T_ = []
    for k in range(n): T_.append(box(X0 + (R.random() - .5) * .012, X1 + (R.random() - .5) * .012, TOP - .045, TOP + (R.random() - .5) * .002, Z0_ + k * w + .0014, Z0_ + (k + 1) * w - .0014, .007 if k else .015, (60, 1, 14), .0028, int(R.integers(1e6)), 6))
    m = add(T_)
    for k in range(26): c = (r.random() * (X1 - X0) + X0, r.random() * (Z1 - Z0_) + Z0_); d = np.hypot(m.V[:, 0] - c[0], m.V[:, 2] - c[1]); m.V[:, 1] -= .0014 * np.exp(-(d / .012) ** 2) * (m.V[:, 1] > TOP - .02)
    pr.wood(S, m, OAK_, .34, 1.3, worn=.10, shine=.025); f = box(X0 - .004, X1 + .004, TOP - .12, TOP - .046, Z0_ + .02, Z0_ + .05, .008, (40, 4, 1), .004, 3); pr.wood(S, f, ('#46331f', '#38291c'), .3)
    L = []
    for x in (X0 + .16, X1 - .16): L += [beam((x, .03, Z0_ + .06), (x, TOP - .11, Z0_ + .20), .06, .06, .009, .004, 4), beam((x, .03, Z1 - .06), (x, TOP - .11, Z1 - .20), .06, .06, .009, .004, 5), box(x - .035, x + .035, TOP - .115, TOP - .046, Z0_ + .06, Z1 - .06, .008, (1, 2, 12), .003, 6, long='z')]
    L.append(beam((X0 + .16, .28, CZ_()), (X1 - .16, .28, CZ_()), .045, .08, .009, .004, 8)); pr.wood(S, add(L), pr.WOOD, .4); I = []
    for x in (X0 + .16, X1 - .16): I += [ball(.0050, .0022, .0050, 8).move(x + (R.random() - .5) * .02, TOP + .0012, Z0_ + (k + q) * w) for k in range(n) for q in (.22, .78)]
    pr.iron(S, add(I), .22, ink=.7)
    # names cut into it by those who waited: four tally strokes, a cross, an A
    c = at(1236, 905); G = [tube([(c[0] + a, TOP + .0006, c[2] + b) for a, b in q], .0013, 4) for q in ([(0, 0), (.001, .024)], [(.008, .001), (.009, .024)], [(.016, 0), (.016, .025)], [(-.004, .008), (.022, .017)])]; S.add(add(G), 'plain', '#1a100a', ink=0, shadow=False)


def CZ_(): return (Z0_ + Z1) / 2


def lantern(S):
    """his own lantern, set down at the far corner: horn panes in iron, the ring on top"""
    q = at(*LAY['lantern']); x, z = q[0], q[2]; I = [lathe([(.0001, 0), (.052, 0), (.055, .006), (.052, .020), (.046, .024), (.0001, .024)], 24), lathe([(.050, .150), (.056, .156), (.050, .166), (.030, .190), (.014, .204), (.012, .214), (.0001, .216)], 24, cap=False)]
    for k in range(6): a = k * np.pi / 3 + .3; I.append(tube([(np.cos(a) * .046, .020, np.sin(a) * .046), (np.cos(a) * .046, .154, np.sin(a) * .046)], .0036, 6))
    I += [tube([(np.cos(a) * .0475, .086, np.sin(a) * .0475) for a in np.linspace(0, 6.283, 25)[:-1]], .0028, 5, closed=True), tube([(np.cos(a) * .030, .236 + np.sin(a) * .028, 0) for a in np.linspace(-.9, 4.04, 20)], .0036, 7)]
    up = lambda m: m.rot('z', -8).rot('x', 5).move(x, TOP + .003, z)      # it stands at the picture's edge: a little toward the middle, or it seems to fall outward
    pr.iron(S, up(add(I).rot('y', 20)), .18, ('#4c4f58', '#5a3826'), .2)
    S.add(up(lathe([(.044, .022), (.044, .152)], 24, cap=False)), 'emit', '#c8702a', p=(.62,), shadow=False, ink=.4); fl = lambda r, h, o_, c, k: S.add(up(lathe([(.0001, 0), (r * .75, h * .12), (r, h * .30), (r * .62, h * .62), (.0001, h)], 14, cap=False).scale(1, 1, .25).rot('y', 0).move(0, .044, -.0452 - o_)), 'emit', c, p=(k,), shadow=False, ink=0); fl(.0150, .066, 0, '#ff9a3a', 1.0); fl(.0085, .040, .0012, '#ffe08a', 1.25); S.add(up(lathe([(.0095, .022), (.0090, .044)], 12, cap=False).scale(1, 1, .25).move(0, 0, -.0452)), 'emit', '#e8c890', p=(.7,), shadow=False, ink=.3)
    S.glows.append(((x, TOP + .10, z), .42, '#ffa850', .20))


def book(S):
    B = LAY['book']; q = at(*B['at']); tb.Open(B['w'], B['h'], B['tl'], B['tr'], seed=4).put(S, (q[0], TOP + .001, q[2]), c='#54321e', ribbon='#46562f', tail=.030, clasps=False, rules=(.085, .945, .075, .895, 0)); S.stains += [(q[0] - .30, TOP + .03, q[2] - .20, .07, .35, '#7a6238'), (q[0] + .33, TOP + .04, q[2] + .19, .06, .3, '#7a6238'), (q[0], TOP + .03, q[2], .045, .5, '#4a3620')]


def written():
    B = LAY['book']; q = at(*B['at']); b = kit.B(); k = tb.Open(B['w'], B['h'], B['tl'], B['tr'], seed=4); L = [(-1, .26, .80, .925, .0026, '#7a2018'), (1, .42, .86, .915, .0026, '#7a2018')]
    for i in range(3): v = .845 - .098 * i; L += [(-1, .13, .22, v - .012 - .013 * j, .0048, '#3c3a3c') for j in range(3)] + [(-1, .24, .50 + .10 * (i % 2), v, .0019, '#3a2a1e'), (-1, .24, .56, v - .040, .0011, '#6a5642'), (-1, .74, .88, v, .0011, '#7a5a2c')]
    for j in range(14): L.append((1, .13, .30, .905 - .0165 * j, .0056, '#38373a'))
    L += [(1, .43, .74, .82, .0017, '#3a2a1e'), (1, .43, .60, .775, .0012, '#6a5642'), (1, .43, .84, .73, .0014, '#6a5642')] + [(1, .12, e, v, .0014, '#4a3828') for e, v in ((.88, .60), (.84, .555), (.30, .51), (.52, .34), (.46, .18))]
    tb.scribble(b, k, (q[0], TOP + .001, q[2]), L); return b


def cloth(S):
    """a plaid travelling-cloth for what the guest wears"""
    x, y, w, h = LAY['cloth']; f = lambda a, b: .0016 * (1 + geo.fbm(np.stack([a * 9, b * 9, 0 * a], -1), 47, 2)) + .0022 * np.exp(-((a - P((x + w * .5, y))[0][0]) / .006) ** 2); S.add(tk.sheet(tk.ragged(P((x + 5, y), (x + w - 12, y + 2), (x + w + 2, y + h), (x - 4, y + h + 2)), .012, .002, 37), TOP + .001, .0024, f, .010, 9, .002), 'cloth', '#4e4a3e', '#5e3428', (.034, 520, 0, .18), shine=.03)
    r = rng(12); F = []; a, b = P((x - 3, y + h + 1), (x + w + 1, y + h + 1))
    for t in np.linspace(.01, .99, 40): c = a + (b - a) * t; l = .010 + .007 * r.random(); s_ = (r.random() - .5) * .007; F.append(tube([(c[0], TOP + .004, c[1] + .002), (c[0] + s_ * .4, TOP + .003, c[1] - l * .5), (c[0] + s_, TOP + .002, c[1] - l)], .0010, 5))
    S.add(add(F), 'straw', '#6a5a40', '#4a3a28', ink=.6)


def supper(S):
    """what he gives to whoever comes in wet: a heel of bread and small ale"""
    q = at(*LAY['mug']); g = add([lathe([(.0001, .003), (.026, 0), (.029, .004), (.034, .022), (.035, .044), (.030, .066), (.031, .074), (.0335, .077), (.032, .079), (.029, .076), (.0275, .066), (.0275, .058)], 36, wear=.0009, seed=4, cap=False), tube([(.031, .064, 0), (.050, .066, 0), (.058, .050, 0), (.050, .028, 0), (.033, .020, 0)], [.0052, .0058, .0056, .0050, .0040], 9, smooth=5)]).rot('y', -38); S.add(g.move(q[0], TOP + .001, q[2]), 'food', '#5e4a34', '#3e3022', (.2, 1.2), shine=.35, ink=.9); S.add(lathe([(.0285, .058), (.016, .0595), (.0001, .0590)], 26, wear=.0010, cap=False).move(q[0], TOP + .001, q[2]), 'food', '#9a8450', '#6e5630', (.3, .8), ink=.6, shine=.3)
    q = at(*LAY['bread']); f = lambda p: smax(smin(s_ell(p, (0, .020, 0), (.046, .027, .034)), s_ell(p, (-.012, .024, .002), (.036, .026, .030)), .01) + .0016 * noise(p * 90, 3), p[..., 0] - .026 - .004 * noise(p * 150, 5), .002); m = sdf(f, (-.06, -.004, -.05), (.05, .06, .05), .0022).rot('z', 38).rot('y', 52); n = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; cr = n @ A((np.cos(np.radians(38)) * np.cos(np.radians(52)), np.sin(np.radians(38)), -np.cos(np.radians(38)) * np.sin(np.radians(52)))) > .75
    for k, c in ((~cr, ('#6a452a', '#43291a')), (cr, ('#d2c096', '#b09a6c'))): g = Mesh(m.V.copy(), m.F[k], crease=-1); g.T = m.T.copy(); S.add(g.move(q[0], TOP + .001, q[2]), 'food', *c, (.25, 1.6), shine=.04, ink=.6)
    r = rng(4); S.add(add([ball(.0014 + .0016 * r.random(), n=6).move(q[0] + .045 + r.normal() * .014, TOP + .002, q[2] - .015 + r.normal() * .014) for _ in range(12)]), 'food', '#a88a5c', '#7e5e38', ink=.4)


# ---------------------------------------------------------------- the key-board
RK = LAY['rack']; RO = at(*RK['at']); RA = np.radians(RK['tilt']); RV, RN = A((0, np.sin(RA), np.cos(RA))), A((0, np.cos(RA), -np.sin(RA)))
def on_rack(m): return m.place((RO[0], TOP + .012, RO[2]), (1, 0, 0), RN, RV)      # its own metres: x across, y off it, z up the slope
def hook_at(k): return (k % 2 - .5) * RK['cell'][0], RK['h'] - RK['top'] - (k // 2) * RK['cell'][1]


def rack(S):
    w, h = RK['w'], RK['h']; put = lambda m: on_rack(m); R = rng(3); B = [box(-w / 2 + w * k / 3 + .0008, -w / 2 + w * (k + 1) / 3 - .0008, -.012, 0, -.004, h, .003, (4, 1, 16), .0014, 30 + k, long='z') for k in range(3)]
    pr.wood(S, put(add(B)), ('#5e4229', '#453120'), .5, 1.6, worn=.08); pr.wood(S, put(add([box(-w / 2 - .006, w / 2 + .006, -.002, .008, z0, z0 + .016, .003, (12, 1, 1), .0014, 40 + k) for k, z0 in enumerate((-.004, h - .014))])), ('#4e3622', '#3a2818'), .3, 1.6)
    pr.wood(S, box(RO[0] - w / 2 + .02, RO[0] + w / 2 - .02, TOP, TOP + h * np.sin(RA) - .006, RO[2] + h * np.cos(RA) - .024, RO[2] + h * np.cos(RA) - .008, .003, (8, 6, 1), .002, 9), ('#4e3622', '#3a2818'), .3, 1.6)
    I = []
    for k in range(6): x, z = hook_at(k); I += [put(tube(smooth_path([(x, 0, z), (x, .010, z - .001), (x, .016, z + .003), (x, .017, z + .010)], 5), [.0022] * 16, 7)), put(ball(.0044, .0014, .0044, 9).move(x, .0006, z))]
    pr.iron(S, add(I), .1, ('#6a6d76', '#5e3a26'), .4)
    # a number burnt in beside each hook; the two lowest are bored but have no hook yet
    G = []
    for k in range(8):
        x, z = hook_at(k); x -= .044; z -= .004; n = k + 1; q = []
        if n >= 5: q += [[(-.006, .005), (0, -.006)], [(0, -.006), (.006, .005)]]; n -= 5
        for j in range(n if n < 4 else 1): d = .009 + .0055 * j if len(q) or j or k < 4 else 0; d = (.010 if k >= 4 else 0) + .0055 * j; q.append([(d, .005), (d, -.006)])
        if n == 4: q += [[(.005, .005), (.010, -.006)], [(.010, -.006), (.015, .005)]]
        G += [tube([(x + a, .0005, z + b) for a, b in s_], .0011, 4) for s_ in q]
    S.add(put(add(G)), 'plain', '#20120a', ink=0, shadow=False); S.add(put(add([lathe([(.0030, .0006), (.0001, .0002)], 10, cap=False).move(*[(a, 0, b) for a, b in [hook_at(k)]][0]) for k in (6, 7)])), 'plain', '#0d0806', ink=.4, shadow=False)


def key(k):
    """an iron key on hook k; no two alike in bow, length, bit or wear"""
    b = kit.B(); x, z = hook_at(k); r = rng(60 + k); L = .040 + .010 * r.random(); a = (r.random() - .5) * 13; I = []; bow = k % 4; q = np.linspace(0, 2 * np.pi, 27)[:-1]
    if k >= 6: I2 = on_rack(tube(smooth_path([(x, 0, z), (x, .010, z - .001), (x, .016, z + .003), (x, .017, z + .010)], 5), [.0022] * 16, 7)); b.iron(I2, .1, ('#6a6d76', '#5e3a26'))
    if bow == 0: I.append(tube([(np.cos(t) * .0105, 0, -.0105 + np.sin(t) * .0105) for t in q], .0029, 6, closed=True))
    if bow == 1: I += [tube([(np.cos(t) * .0068 + dx, 0, dz + np.sin(t) * .0068) for t in q], .0025, 6, closed=True) for dx, dz in ((0, -.0065), (-.0085, -.0165), (.0085, -.0165))]
    if bow == 2: I.append(tube([(np.sign(np.cos(t)) * abs(np.cos(t)) ** .7 * .0135, 0, -.0100 + np.sin(t) * .0100 - .004 * np.exp(-(np.cos(t) / .25) ** 2) * (np.sin(t) > 0)) for t in q], .0030, 6, closed=True))
    if bow == 3: I.append(tube([(np.cos(t) * .0110 * (1 + .25 * np.sin(t)), 0, -.0115 + np.sin(t) * .0115) for t in np.linspace(0, 2 * np.pi, 5)[:-1] + np.pi / 4], .0030, 6, closed=True))
    y0 = -.022 if bow != 1 else -.024; I += [tube([(0, 0, y0 + .002), (0, 0, y0 - L)], [.0033, .0029], 8), lathe([(.0024, -.0018), (.0042, 0), (.0024, .0018)], 10, cap=False).rot('x', 90).move(0, 0, y0 - .004)]
    e = y0 - L; w = .012 + .003 * r.random(); s_ = 1 if k % 3 else -1; I += [rbox(w, .0030, .0050, .0006).move(s_ * w / 2, 0, e + .003), rbox(w * .8, .0030, .0036, .0006).move(s_ * w * .4, 0, e + .0105)] + ([rbox(.0040, .0030, .0110, .0006).move(s_ * (w - .002), 0, e + .006)] if k % 2 else [])
    b.iron(on_rack(add(I).scale(1.16, 1.5, 1.10).rot('y', a).move(x, .0135, z + .012)), .16 if k % 3 == 0 else .04, (('#7c7f88', '#6e4028'), ('#5e616a', '#5a3826'), ('#8a7440', '#5a4426'), ('#6c6f78', '#5e3a26'))[k % 4] if False else (('#7a7d86', '#6e4028'), ('#5c5f68', '#5a3826'), ('#6c6f78', '#5e3a26'))[k % 3])
    # a wooden fob on a thong, so that no guest walks off with it
    fx = x + (-.017 if s_ > 0 else .017); L_ = [tube(smooth_path([(x + d, .0135, z + .001), ((x + fx) / 2 + d, .010, z - .016), (fx + d * .5, .006, z - .030)], 4), .0008, 4) for d in (-.0012, .0012)]; b.cord(on_rack(add(L_)), ('#8a744a', '#5e4e34')); b.wood(on_rack(rbox(.0125, .0050, .024, .0022, (2, 1, 3), .0006, k).rot('y', a * 1.4 + 6).move(fx, .0048, z - .042)), (('#7e5c38', '#5a4028'), ('#5e4428', '#463220'), ('#8a6c48', '#664e34'))[k % 3], 3, .4)
    return b


def slip(k):
    """the guest's own slip on the hook of their bed: the game writes the name"""
    b = kit.B(); x, z = hook_at(k); r = rng(90 + k); w, h = .114, .040; a = (r.random() - .5) * 4; p = [(-w / 2 + .008, 0), (w / 2 - .008, .001), (w / 2, -.010), (w / 2 - .001, -h), (-w / 2 + .001, -h + .001), (-w / 2, -.010)]
    m = tk.sheet(tk.ragged(A(p), .006, .0007, 70 + k), 0, .0009, lambda u, v: .0014 * (1 + geo.fbm(np.stack([u * 40, v * 40, 0 * u + k], -1), 5, 2)) + .0030 * np.clip((abs(u) - w * .34) / (w * .16), 0, 1) ** 2, .006, 5 + k, .0010)
    if k >= 6: b.iron(on_rack(tube(smooth_path([(x, 0, z), (x, .010, z - .001), (x, .016, z + .003), (x, .017, z + .010)], 5), [.0022] * 16, 7)), .1, ('#6a6d76', '#5e3a26'))
    b.add(on_rack(m.rot('y', a).move(x, .0030, z - .012)), 'hide', *(('#a4977a', '#867650'), ('#ac9c76', '#8a7852'), ('#9a8e74', '#7c6c4c'))[k % 3], shine=.04, ink=.85)
    b.cord(on_rack(add([tube(smooth_path([(x + d * 5, .0052, z - .017), (x + d * 3, .012, z - .004), (x + d, .0165, z + .003)], 4), .0009, 4) for d in (-.0014, .0014)])), ('#7a2a22', '#4e1a14') if k % 2 else ('#8a744a', '#5e4e34')); return b


# ---------------------------------------------------------------- letters, tags, money
def letter_cut(i, q):
    """the outline of each: a turned-over corner, a torn side, one that is whole"""
    u, v = (q[1] - q[0]) / np.linalg.norm(q[1] - q[0]), (q[3] - q[0]) / np.linalg.norm(q[3] - q[0])
    if i == 0: return np.array([q[0], q[1] - u * .024, q[1] + v * .019, q[2], q[3]])
    if i == 1: r = rng(12); return np.array([q[0], q[1]] + [q[1] + (q[2] - q[1]) * t - u * (.004 + .008 * r.random() + .006 * np.sin(t * 7)) for t in np.linspace(.12, .90, 9)] + [q[2] - u * .012, q[3]])
    return q


def letter(i):
    """a stranger's letter, opened: folded in three and once across, its seal broken, one corner wet, no two hands alike"""
    b = kit.B(); G = LAY['letters']; x, y = G['at'][i]; w, h = G['size']; a = (-1.6, .7, 1.9)[i]; q = P(*ts.rect(x - w / 2, y - h / 2, w, h, a)); q0 = q; q = letter_cut(i, q); o = tk.ragged(q, (.008, .004, .006)[i], (.0011, .0008, .0016)[i], 21 + i); q = q0; c = q.mean(0); u = (q[1] - q[0]) / np.linalg.norm(q[1] - q[0]); v = A((-u[1], u[0])); W = np.linalg.norm(q[1] - q[0]); H = np.linalg.norm(q[3] - q[0])
    def f(X, Z): s, t = (X - c[0]) * u[0] + (Z - c[1]) * u[1], (X - c[0]) * v[0] + (Z - c[1]) * v[1]; z = 0 * s + .0010; z = z + .0030 * np.exp(-np.abs(t - H * .17) / .005) + .0024 * np.exp(-np.abs(t + H * .17) / .004) + .0018 * np.exp(-np.abs(s - W * .04) / .004); return z + .0060 * np.clip((np.abs(t) - H * .36) / (H * .14), 0, 1) ** 2 * (.6 + .4 * np.sin(s * 30 + i)) + .0010 * geo.fbm(np.stack([s * 40, t * 40, 0 * s + i], -1), 5, 2)
    b.add(tk.sheet(o, TOP + .0012, .0009, f, .0065, 8 + i, .0012), 'hide', *(('#a99c80', '#8a7a58'), ('#9e9276', '#7e7050'), ('#b0a07c', '#8c7a54'))[i], shine=.04, ink=.9)
    col = ('#7a1e18', '#33472c', '#5c4a26')[i]; e = c - u * W * (.355, .37, .34)[i] - v * H * (.365, .35, .38)[i]; r = rng(i + 3); t = np.linspace(0, 2 * np.pi, 40, endpoint=False); ed = 1 + .07 * np.sin(t * 2 + i) + .05 * np.sin(t * 3 + 2 * i) + .03 * np.sin(t * 5)
    m = lathe([(.0001, .0026), (.0066, .0026), (.0078, .0042), (.0104, .0044), (.0126, .0024), (.0134, 0)], 40, cap=False); an = np.arctan2(m.V[:, 2], m.V[:, 0]); k = np.interp(an, np.append(t, 2 * np.pi) - np.pi, np.append(ed, ed[0])); m.V[:, 0] *= k; m.V[:, 2] *= k; b.wax(m.move(e[0], TOP + .0034, e[1]), col, .01, 0, shine=.2, gloss=8)
    b.wax(tube([(e[0] - .004, TOP + .0064, e[1] - .001), (e[0] + .0045, TOP + .0064, e[1] + .0015)], .0009, 5) if i != 1 else add([tube([(e[0], TOP + .0064, e[1] - .004), (e[0], TOP + .0064, e[1] + .004)], .0009, 5), tube([(e[0] - .003, TOP + .0064, e[1] + .001), (e[0] + .003, TOP + .0064, e[1] + .001)], .0009, 5)]), col, .01, 0, shine=.3)
    if i == 0:      # one corner turned over: its back is paler
        k = q0[1]; d1, d2 = -u * .024, -v * .019; tri = A([k + d1, k + d2, k + d1 + d2 * .92]); b.add(tk.sheet(tk.ragged(tri, .004, .0003, 3), TOP + .0052, .0008, lambda X, Z: 0 * X + .0006, .005, 3, .0006), 'hide', '#c2b494', '#a3936e', shine=.04, ink=.9)
    if i == 2:      # somebody set a wet cup on it: part of a ring
        a_ = np.linspace(.4, 3.5, 40); z = c + u * W * .33 - v * H * .02; b.add(tube(np.stack([z[0] + np.cos(a_) * .021, TOP + .0032 + 0 * a_, z[1] + np.sin(a_) * .021], 1), .0011 + .0006 * np.sin(a_ * 5), 4), 'plain', '#7f6a48', ink=0, shine=0, shadow=False)
    return b


def price(i):
    G = LAY['letters']; x, y = G['at'][i]; t = G['tag']; b = kit.B(); small(b, x + t[0], y + t[1], t[2], t[3], i + 1, .011); return b


def small(b, x, y, w, h, seed, up=0.0):
    """a paper tag with a pin through its head: smaller than table_shop.tag, whose nail is made for the wide tables"""
    TP = TOP + up; q = P((x, y + h / 2 - 7), (x + 10, y + 1), (x + w * .5, y), (x + w, y + 2), (x + w + 1, y + h * .5), (x + w - 1, y + h), (x + w * .5, y + h - 1), (x + 10, y + h - 1), (x, y + h / 2 + 7)); o = tk.ragged(q, .005, .0005, seed); x1 = q[3][0]
    b.add(tk.sheet(o, TP + .002, .0009, lambda a, d: .0008 * (1 + geo.fbm(np.stack([a * 30, d * 30, 0 * a + seed], -1), 5, 2)) + .0022 * np.clip((a - x1 + .012) / .012, 0, 1) ** 2, .005, seed, .0010), 'hide', '#c0ad82', '#988257', shine=.05, ink=.85)
    e = P((x + 13, y + h / 2))[0]; b.leather(kit.ringy((e[0], TP + .0050, e[1]), .0036, .0011), ('#7a3422', '#4e2016')); b.iron(add([ball(.0032, .0017, .0032, 10).move(e[0], TP + .0078, e[1]), tube([(e[0], TOP, e[1]), (e[0], TP + .0074, e[1])], .0011, 6)]), .1, ('#83868f', '#5e3a26'))


def tag(n):
    """a slip tied by a thread to the fringe of the cloth over it"""
    b = kit.B(); x, y, w, h = LAY['tags'][n]; small(b, x, y, w, h, {'take': 12, 'away': 17}[n]); a, e = P((x + 13, y + h / 2))[0], P((x + 18, LAY['cloth'][1] + LAY['cloth'][3] + 8) if n == 'take' else (x + 20, LAY['tags']['take'][1] + LAY['tags']['take'][3] - 4))[0]; m = (a + e) / 2 + (.004 if n == 'take' else -.003, 0)
    b.cord(add([tube(smooth_path([(a[0] + d, TOP + .0062, a[1]), (m[0] + d * 2, TOP + .0048, m[1]), (e[0] + d, TOP + .0052, e[1])], 6), .0009, 5) for d in (-.0012, .0012)] + [ball(.0030, .0022, .0030, 8).move(e[0], TOP + .0056, e[1])]), ('#8a744a', '#5e4e34')); return b


HEAPS = (0, 3, 7, 14, 24, 36, 50, 68, 90)
def dish(level):
    """a turned wooden bowl, cracked and stitched with wire, and your ostia in it"""
    b = kit.B(); q = at(*LAY['dish']); y = TOP + .002; b.wood(lathe([(.0001, .004), (.034, .004), (.048, .010), (.058, .019), (.0605, .018), (.056, .007), (.040, .0005), (.0001, 0)], 48, wear=.0010, seed=8).move(q[0], y, q[2]), ('#6e4a2c', '#4c3220'), 3, .3); tk.heap(b, q[0], y + .0045, q[2], HEAPS[level], .033 + .008 * min(1, level / 8), 7, .0118, .006)
    b.iron(add([tube([(q[0] + .049 + .001 * k, y + .0135 + .0016 * (k % 2), q[2] - .012 + .007 * k), (q[0] + .054, y + .0175, q[2] - .010 + .007 * k)], .0009, 5) for k in range(4)]), .1, ('#83868f', '#5e3a26')); return b


TILL = (4, 9, 15, 23, 32, 43, 56, 72, 92)
def box_(level):
    """his cash-box: oak bound with iron, the lid thrown back, the takings of the house loose in it"""
    b = kit.B(); q = at(*LAY['till']); w, d, h, t = .164, .104, .046, .007; x, z, y = q[0], q[2], TOP + .001; W = [box(x - w / 2, x + w / 2, y, y + .006, z - d / 2, z + d / 2, .002, (10, 1, 6), .001, 3), box(x - w / 2, x + w / 2, y, y + h, z - d / 2, z - d / 2 + t, .002, (10, 3, 1), .001, 4), box(x - w / 2, x + w / 2, y, y + h, z + d / 2 - t, z + d / 2, .002, (10, 3, 1), .001, 5)] + [box(x + s * (w / 2 - t / 2) - t / 2, x + s * (w / 2 - t / 2) + t / 2, y, y + h, z - d / 2 + t, z + d / 2 - t, .002, (1, 3, 6), .001, 6, long='z') for s in (-1, 1)]
    lid = lambda m: m.rot('x', 26).move(x, y + h, z + d / 2 + .003); W2 = [lid(box(-w / 2, w / 2, .0, .008, 0, d, .002, (10, 1, 6), .001, 7)) if False else lid(box(-w / 2, w / 2, 0, .008, 0, d, .002, (10, 1, 6), .001, 7))]
    b.wood(add(W), ('#5e4228', '#42301e'), 3, .3); b.wood(add(W2), ('#654829', '#48341f'), 3, .3); I = []
    for s in (-1, 1): a = x + s * w * .31; I += [box(a - .006, a + .006, y - .0005, y + h + .001, z - d / 2 - .0016, z - d / 2 + .001, .0006), box(a - .006, a + .006, y + h - .001, y + h + .0016, z - d / 2 - .0012, z - d / 2 + t, .0006), lid(box(s * w * .31 - .006, s * w * .31 + .006, -.0016, .0002, 0, d, .0006))] + [ball(.0020, .0020, .0012, 7).move(a, y + v, z - d / 2 - .002) for v in (.010, .034)]
    I += [rbox(.022, .024, .003, .0012).move(x, y + h - .016, z - d / 2 - .0014), lid(tube([(-.004, -.002, d - .006), (-.004, -.003, d + .012), (.004, -.003, d + .012), (.004, -.002, d - .006)], .0016, 5))]; b.iron(add(I), .12, ('#6a6d76', '#5e3a26')); b.paint(box(x - .0012, x + .0012, y + h - .022, y + h - .012, z - d / 2 - .0036, z - d / 2 - .0028), '#050404', ink=0)
    n = TILL[level]; tk.heap(b, x - .020, y + .006, z - .002, n * 3 // 5, .036, 5, .0118, .003); tk.heap(b, x + .036, y + .006, z + .004, n - n * 3 // 5, .028, 9, .0118, .003); return b


THINGS = {**{'key_%d' % i: (lambda i=i: key(i)) for i in range(8)}, **{'slip_%d' % i: (lambda i=i: slip(i)) for i in range(8)}, **{'letter_%d' % i: (lambda i=i: letter(i)) for i in range(3)}, **{'price_%d' % i: (lambda i=i: price(i)) for i in range(3)}, 'take': lambda: tag('take'), 'away': lambda: tag('away'), **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: box_(i)) for i in range(9)}}


def demo(S):
    import shoot
    for i, p in zip(['w_templar_hammer', 'a_hauberk', 't_pearl_of_ysolde', 't_grave_moss'], LAY['gear']['at']): c = at(*p); shoot.lay(S, i, (c[0], 0, c[2]), LAY['places']['gear']['y'], LAY['places']['gear']['m'])


SK = ('#b98870', '#93604e'); GREY = ('#4c4f52', '#33353a'); KNIT = ('#54565a', '#3a3c42')
def wrist(S, h_, w, el, o, fwd, left):
    """hand and forearm are two solids: over the place where they meet lies one skin, or the pen draws the seam as a line across the wrist"""
    F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F); o, w, el = A(o, float), A(w, float), A(el, float); a, b = o + F * -.055 + (0, .024, 0), o + F * .010 + (0, .0205, 0); d = (el - w) / np.linalg.norm(el - w); c = w + (el - w) * .35
    f = lambda p: smin(s_cap(p, a, b, .0276, .0266), s_cap(p, w - d * .012, c, .0268, .0388), .026) - np.maximum(.0012 * (1 - (((p - w) @ d - .012) / .046) ** 2), -.004)      # it stands a hair over both and sinks into them at its ends
    m = sdf(f, np.minimum(w, w + d * .1) - .06, np.maximum(w, w + d * .1) + .06, .0028); m.P[:] = h_[0].P[0]; S.meshes.append((m, h_[1], *h_[2:]))


def hosteller(S, down):
    """sleeves shoved up over the elbow, wide forearms; he leans on the board with both hands. A linen half-apron and two rings of keys at his belt, as the figure has them"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; cx = KEEPER['p'][0]; n0 = len(S.obj)
    for i, (fwd, left, cu, sp) in enumerate((((.16, -1), False, .34, .95), ((-.20, -1), True, .46, .85))):
        s = 1 if left else -1; q = at(*LAY['hands'][i]); j0 = len(S.meshes); w = fk.hand(S, (q[0], q[2] + lift[2]), fwd, left, TOP + .003 + lift[1], SK, 1.0, curl=cu, spread=sp, bony=.85, fat=1.08); el = A((cx + s * .43, 1.13 + lift[1] * .8, q[2] + .27 + lift[2] * .8)); sh = A((cx + s * .24, 1.44, Z1 + .42)); j1 = len(S.meshes); fk.forearm(S, w, el, sh, SK, (.0268, .043, .047, .060)); h_, fa = S.meshes[j0], S.meshes[j1]; fa[0].P[:] = h_[0].P[0]; h_[0].P[:] = h_[0].P[0]; S.meshes[j1] = (fa[0], h_[1], *fa[2:])
        wrist(S, h_, w, el, (q[0], TOP + .003 + lift[1], q[2] + lift[2]), fwd, left)
        # the knit sleeve in three thick rolls above the elbow
        d = sh - el; d /= np.linalg.norm(d); u = np.cross(d, (0, 0, 1)); u /= np.linalg.norm(u); v = np.cross(d, u); R_ = [tube([el + d * (.012 + .028 * k) + (u * np.cos(a) + v * np.sin(a)) * (.055 + .003 * k + .002 * np.sin(a * 3 + k)) for a in np.linspace(0, 6.283, 31)[:-1]], .0165, 10, closed=True) for k in range(3)]; S.add(add(R_), 'cloth', *KNIT, (0, 170, 0, .15), shine=.03)
        f = lambda a, t: tuple((el + d * (.08 + .30 * t[..., None]) + (u * np.cos(a * 6.283)[..., None] + v * np.sin(a * 6.283)[..., None]) * (.070 + .022 * t + .005 * np.sin(a * 25 + t * 9))[..., None])[..., j] for j in range(3)); S.add(thick(grid(f, 40, 14, wrapu=True), .004), 'cloth', *GREY, (0, 260, 0, .2), shine=.03)
    S.moves = (n0, len(S.obj)); zc = Z1 + .32
    def body(u, v): a = (u - .5) * 3.3; r = np.interp(v, [0, .34, .40, 1], [.255, .235, .245, .33]) * (1 + .040 * np.sin(u * 40 + 2 * np.sin(v * 3)) * np.clip(v * 1.9 - .6, 0, 1)); return cx + np.sin(a) * r, 1.42 - 1.0 * v, zc - np.cos(a) * r * .72
    S.add(thick(grid(body, 140, 60), .005), 'cloth', *GREY, (0, 260, 0, .2), shine=.03); zf = lambda x, y: zc - np.sqrt(max(0, 1 - ((x - cx) / np.interp(y, [.42, 1.02, 1.08], [.33, .245, .235])) ** 2)) * np.interp(y, [.42, 1.02, 1.08], [.33, .245, .235]) * .72
    def ap(u, v): x = cx + (u - .5) * (.27 + .05 * v) + .006 * np.sin(v * 6); y = 1.055 - .56 * v - .05 * np.sin(u * np.pi) * v; z = np.array([[zf(a_, b_) for a_, b_ in zip(p_, q_)] for p_, q_ in zip(np.atleast_2d(x), np.atleast_2d(y))]); return x, y, z - .012 - .010 * (1 + np.sin(u * 26 + 1.5 * np.sin(v * 3))) * np.clip(v * 1.8, .12, 1)
    S.add(thick(grid(ap, 90, 40), .004), 'cloth', '#8a8370', '#67614f', (0, 300, 0, .3), shine=.03)
    S.add(sweep([(cx + np.sin(a) * .262, 1.055, zc - np.cos(a) * .262 * .72) for a in np.linspace(-1.6, 1.6, 26)], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(.003, .019)] * 26, up=(0, 1, 0)), 'leather', '#3a2618', '#24170e', shine=.2)
    pr.iron(S, tube([(cx + .040 + a, 1.055 + c, zf(cx + .04, 1.055) - .024) for a, c in ((-.018, -.024), (.018, -.024), (.018, .024), (-.018, .024))], .0042, 7, closed=True), 0, ('#7c808a', '#4a4c54'), .3)
    a = np.linspace(0, 6.283, 29)[:-1]
    for kx, ky, n in ((cx - .165, .93, 5), (cx + .180, .90, 1)):
        kz = zf(kx, ky) - .050; S.add(add([rbox(.020, .10, .006, .002).move(kx, ky + .085, kz + .012)]), 'leather', '#4e3220', '#33200f', shine=.2); pr.iron(S, tube(np.stack([kx + np.cos(a) * .034, ky + np.sin(a) * .034, kz + 0 * a], 1), .0036, 6, closed=True), 0, ('#7c808a', '#4a4c54'), .3); s_ = 1.0 if n > 1 else 1.7
        pr.iron(S, add([add([tube([(0, 0, 0), (0, -.085 * s_, 0)], .0040 * s_, 6), rbox(.020 * s_, .018 * s_, .005, .001).move(.010 * s_, -.076 * s_, 0), tube([(np.cos(t) * .010 * s_, .008 + np.sin(t) * .010 * s_, 0) for t in a], .0030 * s_, 5, closed=True)]).rot('z', d).move(kx + d * .0010, ky - .034, kz - .004) for d in (np.linspace(-26, 28, n) if n > 1 else [3])]), .10, ('#4a4d57', '#4e3426'), .3)
    for s_, z, yw in ((-1, .30, -16), (1, .26, 14)): fk.shoe(S, (cx + s_ * .115, Z1 + z - .05), yw, s_ > 0, 'boot', ('#3e2a1c', '#281a10'), seed=4 + s_, shin=('hose', '#3e4146', '#2c2e34', .44))


if __name__ == '__main__': ts.main(sys.modules[__name__], sys.argv[1:])
