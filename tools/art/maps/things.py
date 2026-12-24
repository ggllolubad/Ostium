"""things.py table | <world>: the table's boards, and what holds each map down, as solids in the rooms' own pen, seen from above"""
import sys, os, json; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), '/home/claude/ostium/art/abbey_mock/ink3']
import numpy as np, cv2
from geo import *
import geo, render, props as pr, table_cam as tc
from PIL import Image
O = os.environ.get('THINGS_O', '/home/claude/ostium/assets/art/map/worlds/'); K = 1230.; TOP = .80
CAM = tc.Cam(cx=0, cz=-.55, E=6.0, ph=1.47, FL=1, HZ=500)
def solve():
    from scipy.optimize import least_squares
    mk = lambda p: tc.Cam(cx=0, cz=p[0], E=6.0, ph=1.47, FL=p[1] * 1000, HZ=500)
    return mk(least_squares(lambda p: [mk(p).stage((0, .8, 0))[1] - 500, mk(p).scale(np.array((0, .8, 0.))) - K], [-.5, 6.4]).x)
CAM = solve(); at = lambda x, y, h=TOP: CAM.at(float(x), float(y), h)
blur = lambda a, r: cv2.GaussianBlur(a, (0, 0), r)
LD = np.array([-.62, -.50, .605]); LD /= np.linalg.norm(LD)
def lamps(S):
    S.lamp((LD[0] * 7, TOP + LD[2] * 7, -LD[1] * 7), '#ffdcae', 2.5, .22, 10, 0.0); S.lamp((2.5, 5, -1.5), '#8fa6d0', .30, .8, 5, 0.0); S.vig = 0; S.expo = 1.0; S.soot = (90, 91, 0)
P = lambda sx, sy, h=0.: np.array([*(lambda q: (q[0], TOP + h, q[2]))(at(sx, sy, TOP + h))])
def path(pts, h=.004): return [tuple(P(x, y, h)) for x, y in pts]
def drowned(S):
    # a hand bell gone green, on its side
    b = lathe([(.0001, .075), (.014, .074), (.022, .066), (.026, .045), (.030, .020), (.040, .004), (.042, .0), (.039, .0), (.027, .020), (.022, .045), (.016, .062), (.0001, .066)], 30, wear=.0008, seed=3); hd = add([tube([(0, .074, 0), (0, .085, 0)], .006, 8), lathe([(.0001, .084), (.009, .086), (.011, .100), (.009, .118), (.012, .128), (.0001, .134)], 14)]); cl = add([tube([(0, .06, 0), (.004, .012, 0)], .0022, 6), ball(.008).move(.004, .006, 0)])
    f = lambda m: m.rot('x', 90).rot('z', 0).rot('y', -38).move(*P(86, 226, .021))
    S.add(f(b), 'brass', '#56706a', '#33443f', (.6, 0, 0), shine=.10); S.add(f(hd), 'wood', '#4a3b2c', '#33291f', (.6, .4, .3, 0)); S.add(f(cl), 'iron', '#4c4a48', '#5e3a28', (.7, 26, 0))
    # sounding lead, and its line
    f = lambda m: m.rot('x', 118).rot('y', 122).move(*P(1494, 893, .024)); m = lathe([(.0001, .016), (.0105, .012), (.0135, .0), (.0195, .0), (.0200, .008), (.0150, .092), (.0100, .100), (.0100, .110), (.0001, .112)], 12, wear=.0012, seed=5, crease=.4); S.add(f(m), 'iron', '#8b949a', '#4a5458', (.05, 26, 0), shine=.35); S.add(f(lathe([(.0001, .011), (.0128, .004)], 12)), 'wax', '#c9ba86', p=(9., 0), shine=.2)      # its foot hollowed and armed with tallow, to bring up what lies on the bottom
    a = np.linspace(0, 1, 90); q = [(1499 + 44 * t + (30 - 17 * t) * 0, 893) for t in a[:3]]; 
    c = [(1512, 886), (1530, 872), (1556, 850), (1574, 858), (1570, 884), (1544, 892), (1528, 876), (1540, 856), (1566, 852), (1582, 870), (1568, 896), (1590, 910), (1640, 905)]; s_ = smooth_path([(*p, 0) for p in c], 7); S.add(tube([P(x, y, .0045 + .003 * (i / len(s_)) + .004 * (1 if 38 < i < 60 else 0)) for i, (x, y, _) in enumerate(s_)], .0036, 7), 'cloth', '#8b7f62', '#5a5240', (0, 0, 0, 0), shine=.05)
    for k, c_ in ((16, '#b0382a'), (34, '#e4dcc4'), (52, '#b0382a')): p = s_[k]; S.add(flatpl([(p[0] - 5, p[1] - 5), (p[0] + 4, p[1] - 6), (p[0] + 13, p[1] + 14), (p[0] + 6, p[1] + 11), (p[0] + 2, p[1] + 17)], .0016, .0085), 'cloth', c_, '#5a3a30', shine=.05)
def pyre(S):
    # the clerk's iron, the mark on its foot, and the mark it has left in the cloth: a flame in a ring
    def mark(x, y, r, w, th, h, col, sh, a0=0.):
        rot = lambda p: (x + r * (p[0] * np.cos(a0) - p[1] * np.sin(a0)), y + r * (p[0] * np.sin(a0) + p[1] * np.cos(a0))); q = [rot((np.cos(a), np.sin(a))) for a in np.linspace(0, 6.283, 29)[:-1]]
        S.add(sweep([tuple(P(*p, h)) for p in q], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(w, th)] * len(q), closed=True, up=(0, 1, 0)), 'iron', col, '#4a2f24', (.3, 26, 0), shine=sh); f = [rot(p) for p in smooth_path([(0, -.70, 0), (.24, -.20, 0), (.40, .18, 0), (.20, .58, 0), (-.20, .58, 0), (-.40, .18, 0), (-.18, -.08, 0)], 3, True)[:, :2]]; S.add(flatpl(f, th * 2, h - th), 'iron', col, '#4a2f24', (.3, 26, 0), shine=sh)
    mark(60, 566, 25, .0036, .0006, .0008, '#1c100b', 0., .5)
    S.add(tube([P(-90, 700, .012), P(-20, 668, .013), P(34, 645, .014)], .0068, 10), 'iron', '#5a5860', '#6a4030', (.35, 26, 0), shine=.35); S.add(beam(P(26, 649, .014), P(64, 632, .012), .012, .012, .002, .001), 'iron', '#4a484e', '#6a4030', (.3, 26, 0), shine=.3)
    mark(72, 628, 25, .0042, .0062, .0070, '#6a6068', .45, .5)
    # tallow candle, out: black wick, its spill
    x, y = 62, 172; p = P(x, y); m = lathe([(.030, 0), (.027, .002), (.022, .0055), (.0185, .012), (.0175, .034), (.0165, .046), (.013, .049), (.0075, .0465), (.0001, .045)], 26, wear=.0012, seed=8); S.add(m.move(*p), 'wax', '#b9ab88', p=(9., 0), shine=.3)
    S.add(tube([p + (0, .044, 0), p + (.001, .053, .002), p + (.006, .060, .004)], .0016, 6), 'plain', '#120e0d'); 
    for dx, dy, r in ((40, 18, .010), (30, 34, .006), (-24, 30, .008)): S.add(ball(r, r * .3, r * .85, 14, .0006, 3).move(*P(x + dx, y + dy, .001)), 'wax', '#b0a27e', p=(9., 0), shine=.3)
def silence(S):
    # stones from the shore on the hind leg
    for x, y, r, rz, sd, c in ((40, 904, .036, .027, 3, '#5a5f66'), (74, 884, .023, .018, 5, '#74767a')): S.add(roughen(ball(r, r * .62, rz, 26), .0035, 30, sd).rot('y', 25 * sd).move(*P(x, y, r * .55)), 'stone', c, '#3e434a', (0, 0, 0, 0), shine=.12)
    # a bone-hafted knife along the other side
    f = lambda m: m.rot('y', 80).move(*P(1558, 610, .006))
    S.add(f(tube([(-.062, 0, .001), (-.030, .003, 0), (0, .001, 0), (.012, 0, 0)], [.0085, .0072, .0068, .0085], 10, smooth=5)), 'plain', '#c9c0a4', '#8a7d62', shine=.3); bl = plate([(.010, -.0075), (.030, -.009), (.068, -.0068), (.094, .004), (.060, .0072), (.010, .0068)], .0026, .0009); S.add(f(bl.rot('x', 90) if False else bl_flat(bl)), 'iron', '#8e9aa4', '#54463c', (.05, 40, .5), shine=.6, gloss=20)
    for u in (-.020, -.012, .004): S.add(f(tube([(u, np.cos(t) * .0082 + .001, np.sin(t) * .0082) for t in np.linspace(0, 6.28, 13)[:-1]], .0013, 5, closed=True)), 'leather', '#4a3426', '#2e2018')
def bl_flat(m):
    v = m.V.copy(); m.V = np.stack([v[:, 0], v[:, 2] * 1. - m.V[:, 2].mean() * 0, v[:, 1]], 1); m.F = m.F[:, ::-1]; return m
def hive(S):
    # one of them, dead, as long as a hand
    f = lambda m: m.rot('y', 62).move(*P(48, 690, .0125))
    ab = [(0.0001, 0), (.004, .003), (.0125, .014), (.0150, .026), (.0125, .040), (.0065, .054), (.0001, .063)]; S.add(f(lathe(ab, 24).rot('z', 90).move(-.010, 0, 0)), 'plain', '#3b4a22', '#1c2412', shine=.8, gloss=24)
    for u, r in ((.010, .0112), (.0185, .0148), (.027, .0154), (.0355, .0140), (.044, .0110), (.052, .0070)): S.add(f(lathe([(r * .98, -.0024), (r * 1.05, 0), (r * .98, .0024)], 24, cap=False).rot('z', 90).move(-.010 - u, 0, 0)), 'plain', '#120f0c', shine=.9, gloss=30)
    S.add(f(tube([(-.071, 0, 0), (-.078, -.002, 0), (-.084, -.006, .001)], [.0018, .0011, .0004], 6)), 'plain', '#0c0a08'); S.add(f(ball(.0165, .0125, .0125, 22).move(.008, .002, 0)), 'fur', '#1b1611', '#3a3024', shine=.3); S.add(f(ball(.0085, .009, .0112, 20).move(.030, -.001, 0)), 'plain', '#191410', shine=.8, gloss=26)
    for s_ in (1, -1):
        S.add(f(ball(.0050, .0062, .0034, 14).move(.0325, .002, .0085 * s_)), 'plain', '#3a1512', shine=1., gloss=40); S.add(f(tube([(.036, .003, .003 * s_), (.045, .010, .012 * s_), (.060, .004, .020 * s_)], .0011, 5, smooth=4)), 'plain', '#0f0c0a')
        for x0, k, L_ in ((.016, .8, 1.), (.006, -.1, 1.05), (-.004, -.9, 1.25)): S.add(f(tube([(x0, -.003, .009 * s_), (x0 + k * .012, .010, .026 * s_ * L_), (x0 + k * .022, -.013, .038 * s_ * L_), (x0 + k * .038, -.015, .046 * s_ * L_)], [.0022, .0019, .0012, .0007], 6)), 'plain', '#14100c', shine=.6)
        for q in ([(.006, .006), (-.028, .030), (-.066, .044), (-.082, .036), (-.070, .022), (-.030, .008)], [(-.004, .005), (-.034, .013), (-.058, .015), (-.054, .007), (-.02, .002)]):
            o = [(a, b * s_) for a, b in smooth_path([(*p, 0) for p in q], 5, True)[:, :2]] if hasattr(smooth_path([(0, 0, 0), (1, 1, 1)], 2), 'shape') else [(a, b * s_) for a, b in q]
            m = plate(o if s_ > 0 else o[::-1], .0006); S.add(f(bl_flat(m).move(0, .010 + (.002 if len(q) > 5 else 0), 0)), 'sheet', '#a8a084', '#6e684e', (0, 0, 0, .3), shine=.5)
            S.add(f(tube([(q[0][0], .0125, q[0][1] * s_), (q[1][0], .0125, q[1][1] * s_ * 1.02), (q[2][0], .0125, q[2][1] * s_)], .0008, 5)), 'plain', '#2a2418')
    # the burnt stick he drew with: whole at one end and barked, split and charred at the other, in its own ash
    f = lambda m: m.rot('y', 10).move(*P(1590, 902, .012)); S.add(f(roughen(tube([(.090, 0, .001), (.04, .001, .002), (-.01, 0, -.001), (-.036, 0, .0)], [.0082, .0086, .0080, .0078], 9, smooth=5), .0008, 60, 4)), 'wood', '#6a5236', '#3a2c20', (.7, .2, .5, .4), shine=.15)
    S.add(f(roughen(tube([(-.026, 0, 0), (-.050, .001, 0), (-.060, 0, -.001)], [.0082, .0078, .0062], 9, smooth=4), .0011, 70, 6)), 'plain', '#1a1614', '#3c3632', shine=.35)
    for s_, L_ in ((1, .100), (-1, .088)): S.add(f(roughen(tube([(-.054, 0, .0026 * s_), (-.074, .001, .0062 * s_), (-L_, 0, .0088 * s_)], [.0050, .0036, .0008], 7, smooth=4), .0007, 80, 8 + s_)), 'plain', '#15110f', '#3c3632', shine=.4)
    r = rng(8)
    for k in range(26): a, q = r.uniform(0, 6.28), 30 * r.random() ** .7; z = r.uniform(.0012, .0042); S.add(roughen(ball(z, z * .5, z * r.uniform(.6, 1.2), 7), z * .3, 200, k).move(*P(1478 + q * 1.5 * np.cos(a), 908 + q * .6 * np.sin(a), z * .3)), 'plain', '#8d877e' if k % 3 else '#1d1916')
def rod_(pts, r, n=8, h=.004): return tube([tuple(P(x, y, q)) for x, y, q in pts], r, n, smooth=5)
def flatpl(pts, th, h=0.): 
    """a flat plate lying on the table, its outline in stage units"""
    q = [tuple(P(x, y)[[0, 2]]) for x, y in pts]; a = sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q))); m = plate(q if a > 0 else q[::-1], th, min(.0008, th * .3)); return bl_flat(m).move(0, TOP + h, 0)
def mire(S):
    # an eel hook on its ash haft; a tallow light in a clay dish
    S.add(rod_([(1500, 912, .012), (1546, 890, .013), (1600, 866, .012), (1650, 846, .012)], .0085, 9), 'wood', '#5e4a30', '#3c3224', (.7, .4, .5, .3)); S.add(rod_([(1512, 906, .013), (1478, 916, .012), (1452, 908, .011), (1444, 888, .012), (1456, 872, .016), (1470, 876, .020)], [.0062, .0056, .005, .0044, .0032, .0008], 8), 'iron', '#5c5a58', '#6a3e26', (.45, 26, 0), shine=.3)
    for q in (0, 6, 12): p = P(1510 + q, 907 - q * .5, .0125); S.add(tube([p + (0, .0095 * np.cos(a), .0095 * np.sin(a)) for a in np.linspace(0, 6.28, 13)[:-1]], .0016, 5, closed=True), 'cloth', '#8b7f62', '#5a5240', shine=.05)
    p = P(46, 676); S.add(lathe([(.0001, .001), (.030, .001), (.043, .008), (.048, .017), (.044, .018), (.034, .010), (.0001, .008)], 28, wear=.0016, seed=4).move(*p), 'stone', '#7a4e34', '#4c3324', shine=.15); m = lathe([(.022, .008), (.021, .012), (.0175, .020), (.0165, .036), (.0150, .043), (.008, .041), (.0001, .040)], 24, wear=.0014, seed=8); S.add(m.move(*p), 'wax', '#c0b27c', p=(9., 0), shine=.3); S.add(tube([p + (0, .039, 0), p + (.001, .049, .002), p + (.005, .055, .004)], .0015, 6), 'plain', '#120e0d')
def baths(S):
    # the strigil on its side: a looped grip and the hooked, hollowed blade; a towel folded in three by somebody who will not need it
    S.add(sweep([tuple(P(x, y, .009)) for x, y in ((1474, 905), (1482, 896), (1536, 878), (1546, 880), (1545, 888), (1492, 908), (1480, 912))], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(.0030, .0060)] * 7, closed=True, up=(0, 1, 0)), 'brass', '#b08a48', '#4f7a62', (.2, 0, 0), shine=.6)
    c = smooth_path([(1540, 882, 0), (1572, 868, 0), (1600, 846, 0), (1612, 816, 0), (1602, 790, 0), (1582, 780, 0)], 7)[:, :2]; n = len(c); d = np.gradient(c, axis=0); d /= np.hypot(*d.T)[:, None]; N = np.c_[-d[:, 1], d[:, 0]]; w = np.interp(np.linspace(0, 1, n), [0, .15, .6, 1], [6, 11, 11, 3.0])
    S.add(sweep([tuple(P(*p, .010)) for p in c], [(-1, -.5), (1, -.5), (1, 1), (.72, 1), (.40, .1), (-.40, .1), (-.72, 1), (-1, 1)], [(q / K, .010) for q in w], up=(0, 1, 0), crease=.3), 'brass', '#a8823e', '#4f7a62', (.22, 0, 0), shine=.75)
    # one length of cloth, folded over and over again: x goes along the fold, z across it
    R = rng(3); ox, oz = P(50, 560)[[0, 2]]; W, lay_ = .108, .0135
    def cloth(u, v):
        s = u * 3.; k = np.minimum(np.floor(s), 2); f = s - k; x = np.where(k % 2 == 0, f, 1 - f) * W - W / 2; turn = np.exp(-((f - np.round(f)) / .10) ** 2) * ((s > .5) & (s < 2.5)); up = k + np.where(turn > .02, np.sign(f - .5) * .5 * turn, 0)
        x = x + np.sign(x) * .007 * turn; z = (v - .5) * (.150 - .010 * k); h = .004 + lay_ * up + .0028 * np.sin(x * 70 + z * 34 + k * 2) + .0022 * np.sin(z * 95 + k) * (k > 1); top = np.clip(k - 1, 0, 1); a = .10 + .10 * k; x, z = x + .010 * k + .004 * np.sin(z * 60 + k), z + .003 * np.sin(x * 80 + k)
        cr = top * np.clip(f - .55, 0, 1) * np.clip(v - .55, 0, 1) * 1.5; x, z, h = x - .034 * cr, z + .040 * cr, h - .026 * cr      # one corner has slid off the pile
        return ox + x * np.cos(a) - z * np.sin(a), TOP + np.maximum(h, .003), oz + x * np.sin(a) + z * np.cos(a)
    S.add(thick(grid(cloth, 96, 40), .0030), 'cloth', '#d2c6ba', '#8a7468', (.05, 220, .2, .05), shine=.03)
    for v in (.10, .14, .90): S.add(tube([tuple(np.array([float(np.ravel(q)[0]) for q in cloth(np.array(u), np.array(v))]) + (0, .0016, 0)) for u in np.linspace(.70, .985, 26)], .0016, 5), 'cloth', '#8e2f27', '#5e211d', shine=.05)
def pits(S):
    # a pick laid down with its haft off the board; chalk, and what has been used of it
    a_, b_ = np.array([-90., 246.]), np.array([72., 176.]); S.add(tube([P(*a_, .014), P(*(a_ * .5 + b_ * .5 + (0, 3)), .013), P(*b_, .015)], [.0088, .0078, .0098], 10, smooth=5), 'wood', '#6e5233', '#3c2c1e', (.7, .3, .5, .3), shine=.2)
    d = (b_ - a_) / np.hypot(*(b_ - a_)); n = np.array([-d[1], d[0]]); c = smooth_path([(*(b_ - d * 26 + n * -66), 0), (*(b_ - d * 9 + n * -36), 0), (*(b_ - d * 3), 0), (*(b_ - d * 9 + n * 36), 0), (*(b_ - d * 28 + n * 70), 0)], 6)[:, :2]; m = len(c); w = np.interp(np.linspace(0, 1, m), [0, .42, .5, .58, 1], [.0012, .0092, .0130, .0092, .0064]); S.add(sweep([tuple(P(*p, .016)) for p in c], [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(q, min(q * 1.1, .0105)) for q in w], up=(0, 1, 0)), 'iron', '#6a6c72', '#6a4028', (.35, 26, .2), shine=.45)
    for x, y, a, L in ((1548, 612, 34, .036), (1576, 640, -58, .024), (1560, 660, 12, .012)): S.add(roughen(lathe([(.0001, 0), (.0072, .001), (.0080, .004), (.0078, L * .8), (.0060, L * .96), (.0001, L)], 12), .0009, 90, int(x)).rot('z', 90).rot('y', a).move(*P(x, y, .008)), 'stone', '#dcdad0', '#a6a59c', shine=.05)
    S.add(roughen(ball(.020, .014, .017, 20), .003, 46, 4).move(*P(1530, 652, .011)), 'stone', '#b0912c', '#6e5a1e', shine=.12)
def foundry(S):
    # tongs, and rivets that were never driven
    for s_ in (1, -1): S.add(rod_([(1660, 880 + 16 * s_, .009), (1590, 884 + 12 * s_, .009), (1530, 884 + 2 * s_, .010 + .004 * s_), (1508, 882 - 6 * s_, .010 + .003 * s_), (1484, 880 - 13 * s_, .010), (1458, 879 - 3 * s_, .010)], [.0060, .0062, .0085, .0080, .0075, .0062], 8), 'iron', '#4a4a50', '#5e3a28', (.25, 26, 0), shine=.35)
    S.add(ball(.0095, .0050, .0095, 14).move(*P(1524, 883, .020)), 'iron', '#5a5a60', '#5e3a28', (.2, 26, 0), shine=.5)
    for x, y, a, up in ((44, 566, 20, 0), (66, 590, -50, 0), (36, 602, 80, 0), (60, 548, 0, 1), (28, 580, 0, 1)):
        m = lathe([(.0001, 0), (.0052, .001), (.0052, .026), (.0100, .027), (.0096, .032), (.0055, .036), (.0001, .037)], 14); S.add((m.rot('x', 180).move(0, .037, 0) if up else m.rot('z', 90).rot('y', a)).move(*P(x, y, 0 if up else .0075)), 'brass', '#8a6c38', '#4f6a52', (.25, 0, 0), shine=.5)
def coast(S):
    # a horn lantern laid on its side, its light gone; a whelk
    L_ = .105; f = lambda m: m.rot('x', 90).rot('y', 24).move(*P(52, 560, .036)); w = .030
    S.add(f(add([lathe([(.0001, 0), (.034, 0), (.036, .004), (.034, .009), (.0001, .009)], 20), lathe([(.036, .078), (.037, .082), (.022, .100), (.010, .108), (.0001, .110)], 20)] + [beam((w * np.cos(a), .006, w * np.sin(a)), (w * np.cos(a), .080, w * np.sin(a)), .0045, .0045, .001, .0004) for a in np.arange(0, 6.2, 1.047)] + [tube([(.013 * np.cos(a), .120 + .013 * np.sin(a), 0) for a in np.linspace(0, 6.28, 15)[:-1]], .0022, 6, closed=True)])), 'iron', '#50525a', '#6a4028', (.45, 26, 0), shine=.3); S.add(f(lathe([(.0275, .009), (.0275, .078)], 24, cap=False)), 'sheet', '#a08a52', '#6a5630', (0, 0, 0, .3), shine=.5)
    t = np.linspace(0, 1, 90); r_ = .0165 * t ** 1.25 + .0005; a = t * 6.283 * 4.2; q = np.stack([.0135 * t ** 1.2 * np.cos(a), -.064 * (1 - t) ** 1.0 * -1 + 0 * t, .0135 * t ** 1.2 * np.sin(a)], 1); m = tube([tuple(v) for v in q], list(r_), 11); m2 = m.rot('x', 90).rot('y', 140).move(*P(1556, 632, .018)); S.add(m2, 'plain', '#a89a80', '#6f6450', shine=.25); S.add(ball(.0105, .0050, .0150, 16).rot('y', 30).move(*P(1536, 650, .024)), 'plain', '#5a3a2e', '#2e1c18', shine=.2)
def fleet(S):
    # the captain's glass, shut; a harpoon head and the end of its line
    f = lambda m: m.rot('z', 90).rot('y', -12).move(*P(1646, 893, .017)); S.add(f(lathe([(.0001, 0), (.0150, 0), (.0165, .003), (.0165, .010), (.0150, .012), (.0150, .078), (.0165, .080), (.0165, .086), (.0130, .088), (.0130, .112), (.0145, .114), (.0145, .120), (.0110, .122), (.0110, .140), (.0135, .143), (.0135, .150), (.0001, .150)], 26)).move(0, 0, 0), 'brass', '#8e7440', '#4f6a66', (.25, 0, 0), shine=.6); S.add(f(lathe([(.0154, .018), (.0158, .020), (.0158, .070), (.0154, .072)], 26, cap=False)), 'leather', '#3a2a24', '#1e1614')
    S.add(flatpl([(30, 500), (50, 540), (43, 543), (42, 580), (34, 580), (33, 545), (14, 552)], .0045, .004), 'iron', '#5e666e', '#6a3e28', (.3, 40, .2), shine=.45); S.add(rod_([(38, 576, .008), (40, 610, .008), (41, 640, .007)], .0062, 9), 'iron', '#52585e', '#6a3e28', (.4, 26, 0)); S.add(rod_([(41, 636, .009), (54, 652, .006), (78, 640, .006), (84, 610, .006), (70, 596, .009), (58, 616, .012), (66, 650, .006), (52, 680, .005), (20, 690, .005), (-20, 684, .005)], .0036, 7), 'cloth', '#8d8a7c', '#5c5a50', shine=.05)
def rime(S):
    # her shuttle with the madder still on it; a flake of the black glass under the ice
    f = lambda m: m.rot('y', 58).move(*P(50, 646, .010)); o = [(-.074, 0), (-.050, .011), (-.018, .017), (.018, .017), (.050, .011), (.074, 0), (.050, -.011), (.018, -.017), (-.018, -.017), (-.050, -.011)]; h = [(-.040, .0065), (.040, .0065), (.040, -.0065), (-.040, -.0065)]
    S.add(f(bl_flat(plate(o, .013, .003, [h[::-1]]))), 'wood', '#6e5434', '#46382a', (.6, .2, .4, .5), shine=.3); S.add(f(lathe([(.0001, -.036), (.0030, -.036), (.0066, -.026), (.0076, 0), (.0066, .026), (.0030, .036), (.0001, .036)], 14, crease=.2).rot('z', 90).move(0, .003, 0)), 'cloth', '#7c2e24', '#4c1c18', (0, 0, .4, .3), shine=.05); S.add(rod_([(66, 622, .010), (86, 610, .004), (92, 588, .003), (72, 576, .003), (60, 556, .003), (80, 542, .003)], .0014, 5), 'cloth', '#7c2e24', '#4c1c18', shine=.05)
    V = roughen(ball(.034, .011, .021, 11, 0, 3), .0055, 40, 9); S.add(V.rot('y', 24).move(*P(1546, 640, .010)), 'plain', '#15161a', '#2c2e36', shine=1., gloss=30); S.add(roughen(ball(.010, .004, .007, 8), .002, 80, 4).move(*P(1510, 662, .004)), 'plain', '#15161a', '#2c2e36', shine=1., gloss=30)
def barrow(S):
    # three nails drawn from a lid; rue, against the smell
    for x, y, a, L in ((48, 566, 64, .066), (74, 584, 38, .060), (34, 610, -18, .064)):
        m = add([lathe([(.0001, 0), (.0028, .010), (.0040, L), (.0001, L + .001)], 5, crease=.6), roughen(lathe([(.0001, L), (.0088, L + .001), (.0082, L + .005), (.0040, L + .008), (.0001, L + .008)], 7, crease=.6), .0006, 120, int(x))]); S.add(m.rot('z', 88).rot('y', a).move(*P(x, y, .0072)), 'iron', '#4e4a48', '#7a4226', (.7, 26, 0), shine=.2)
    r = rng(5); st, lv = [], []
    for k in range(5):
        b0 = np.array([1580., 640.]); an = 3.45 + k * .20; L = 92 + r.uniform(-14, 14); p = [tuple(P(b0[0] + np.cos(an + .1 * t) * L * t, b0[1] + np.sin(an + .1 * t) * L * t, .006 + .006 * np.sin(t * 3 + k))) for t in np.linspace(0, 1, 6)]; st.append(tube(p, .0013, 5))
        for t in np.arange(.30, 1.02, .10):
            for s_ in (-1, 1): c = b0 + np.array([np.cos(an + .1 * t), np.sin(an + .1 * t)]) * L * t; q = an + s_ * 1.0; e = c + np.array([np.cos(q), np.sin(q)]) * 9; lv.append(ball(.0050, .0014, .0030, 9).rot('y', -np.degrees(q)).move(*P(*e, .009 + .003 * r.random())))
    S.add(add(st), 'straw', '#5a5a3a', '#3c3c28', ink=.7); S.add(add(lv), 'plain', '#5a6a50', '#3a4636', shine=.1, ink=.7); S.add(rope([tuple(P(1572 + 5 * np.cos(a), 636 + 7 * np.sin(a), .008 + a * .0004)) for a in np.linspace(0, 12, 20)], .0022, 2), 'straw', '#8a7448', ink=.6)
def spire(S):
    # dividers, open at the angle they stopped at; the key that wound the great clock
    for s_, x1 in ((1, 1534), (-1, 1480)): a_, b_ = P(1530, 846, .0065), P(x1, 930, .0055); S.add(beam(a_, a_ + (b_ - a_) * .62, .0085, .0060, .0015, .0004), 'brass', '#94783c', '#4f6f60', (.2, 0, 0), shine=.6); S.add(tube([a_ + (b_ - a_) * .60, b_], [.0036, .0007], 7), 'iron', '#8e949c', '#54463c', (.05, 40, .4), shine=.6)
    S.add(lathe([(.0001, 0), (.0125, .000), (.0135, .003), (.0135, .009), (.0100, .012), (.0001, .0125)], 22).move(*P(1530, 844, .002)), 'brass', '#9c8040', '#4f6f60', (.2, 0, 0), shine=.6)
    S.add(tube([tuple(P(50 + 17 * np.cos(a), 520 + 21 * np.sin(a), .006)) for a in np.linspace(0, 6.28, 21)[:-1]], .0042, 8, closed=True), 'brass', '#8e7238', '#4f6f60', (.3, 0, 0), shine=.55); S.add(rod_([(50, 541, .006), (51, 575, .006), (52, 612, .006)], .0052, 10), 'brass', '#8e7238', '#4f6f60', (.3, 0, 0), shine=.55); [S.add(ball(.0074, .0062, .0040, 14).move(*P(50.5, y, .006)), 'brass', '#8e7238', '#4f6f60', (.3, 0, 0), shine=.55) for y in (548, 580)]; S.add(flatpl([(54, 594), (72, 593), (72, 599), (64, 599), (64, 603), (73, 603), (73, 611), (54, 612)], .0050, .0035), 'brass', '#8e7238', '#4f6f60', (.3, 0, 0), shine=.55)
def garden(S):
    # the gardener's hooked knife; poppy heads gone to seed
    S.add(flatpl([(1572, 634), (1540, 628), (1514, 610), (1500, 582), (1502, 556), (1512, 544), (1516, 566), (1526, 590), (1546, 606), (1572, 613)], .0036, .006), 'iron', '#b4bcc0', '#6a4630', (.25, 40, .4), shine=.5); S.add(tube([tuple(P(x, y, h)) for x, y, h in ((1568, 624, .010), (1590, 630, .011), (1614, 642, .011), (1636, 660, .009))], [.0082, .0098, .0100, .0088], 10, smooth=5), 'wood', '#5c4028', '#3a2a1e', (.5, .1, .4, .4), shine=.3); S.add(tube([P(1572, 625, .010) + (.0 , .0095 * np.cos(a), .0095 * np.sin(a)) for a in np.linspace(0, 6.28, 13)[:-1]], .0022, 6, closed=True), 'brass', '#8a6c38', '#4f6a52', shine=.5)
    for x, y, a, s in ((40, 600, 62, 1.), (74, 622, 84, .82), (22, 640, 40, .74)):
        m = lathe([(.0026, -.010), (.0050, -.007), (.0050, -.004), (.0098, .002), (.0140, .012), (.0128, .022), (.0080, .027), (.0116, .029), (.0120, .031), (.0001, .032)], 14, wear=.0008, seed=int(x)).scale(s); S.add(m.rot('x', -76).rot('y', a - 60).move(*P(x, y, .012 * s)), 'plain', '#8a7e56', '#5a4e36', shine=.15); d = np.array([-np.sin(np.radians(a - 60)), np.cos(np.radians(a - 60))]) * np.array([1, 1]); S.add(rod_([(x + d[0] * 9, y + d[1] * 10, .009), (x + d[0] * 50 + 4, y + d[1] * 60, .005), (x + d[0] * 92, y + d[1] * 116, .004)], .0019, 6), 'straw', '#6a6240', '#46402c')
def sky(S):
    # a feather longer than any bird's; leaf that has come off
    a_, b_ = np.array([1478., 922.]), np.array([1640., 816.]); d = (b_ - a_) / np.hypot(*(b_ - a_)); n = np.array([-d[1], d[0]]); L = np.hypot(*(b_ - a_)); bend = lambda t: a_ + d * L * t + n * 16 * np.sin(t * 2.6)
    S.add(tube([tuple(P(*bend(t), .007 + .010 * t)) for t in np.linspace(0, 1, 12)], list(np.linspace(.0024, .0007, 12)), 6), 'straw', '#c9bfa4', '#8a7e60', ink=.6); r = rng(3)
    for s_ in (1, -1):
        T = np.linspace(.24, 1, 26); w = 25 * np.sin(np.clip((T - .2) / .82, 0, 1) * np.pi) ** .55 * (1 if s_ > 0 else .72); w = w * (1 - .55 * np.isin(np.arange(26), r.choice(26, 4)))
        def f(u, v, s_=s_, w=w, T=T):
            t = .24 + .76 * u; q = np.interp(t, T, w) * v; c = a_[:, None, None] + d[:, None, None] * (L * t + q * .75) + n[:, None, None] * (16 * np.sin(t * 2.6) + s_ * q); h = .0075 + .010 * t + .003 * np.sin(v * 3) ; p = CAM.at(c[0], c[1], TOP + .008); return p[..., 0], TOP + h, p[..., 2]
        S.add(thick(grid(f, 44, 6), .0007), 'sheet', '#c6bfb2', '#8a8276', (0, 0, 0, .3), shine=.25)
    for x, y, q, a in ((48, 560, 23, .3), (78, 590, 14, 1.2), (34, 604, 12, 2.), (62, 626, 8, .8)):
        o = [(x + q * k * np.cos(b + a), y + q * k * .8 * np.sin(b + a)) for b, k in zip(np.linspace(0, 6.28, 9)[:-1], (1, .8, 1.1, .7, 1, .9, 1.15, .75))]; m = roughen(flatpl(o, .0010, .003), .0030, 60, int(x)); S.add(m, 'brass', '#b08c44', '#7a5c2a', (0, 0, 0), shine=.8, gloss=20)
WIN = dict(drowned=[(-20, 120, 200, 350), (1430, 780, 1660, 980)], pyre=[(-20, 90, 160, 240), (-120, 520, 130, 730)], silence=[(-10, 820, 150, 970), (1490, 480, 1640, 740)], hive=[(-80, 560, 180, 800), (1420, 830, 1720, 960)], mire=[(-30, 610, 130, 750), (1420, 800, 1670, 980)],
    baths=[(-60, 450, 170, 680), (1450, 750, 1650, 940)], pits=[(-120, 90, 130, 300), (1480, 570, 1630, 700)], foundry=[(-20, 510, 130, 650), (1430, 820, 1680, 950)], coast=[(-60, 460, 190, 680), (1490, 560, 1630, 700)], fleet=[(-50, 460, 130, 720), (1430, 830, 1690, 960)], rime=[(-40, 500, 140, 750), (1470, 580, 1620, 710)],
    barrow=[(-40, 520, 140, 660), (1450, 550, 1620, 720)], spire=[(0, 470, 110, 650), (1440, 810, 1580, 960)], garden=[(-60, 540, 140, 780), (1470, 510, 1670, 700)], sky=[(-10, 510, 130, 660), (1440, 770, 1680, 960)])
def world(w):
    """each of the two as its own picture with its own shadow on clear ground: <world>_<n>.webp and its place on the stage in things_<world>.json"""
    Sc = float(os.environ.get('MAP_S', 2.4)); os.makedirs(O, exist_ok=True); J = []
    for n_, win in enumerate(WIN[w]):
        win = (win[0] - 70, win[1] - 80, win[2] + 120, win[3] + 120)      # room for the long shadows
        res = []
        for full in (1, 0):
            S = tc.TableScene(CAM, 4); lamps(S); S.add(box(-1.6, 1.6, TOP - .02, TOP, -.9, 1., .001), 'plain', '#8a8a8a', ink=0, shine=0); n0 = len(S.obj)
            if full: globals()[w](S)
            x0, y0, x1, y1 = win; im = S.shot(Sc, win, spp=1., hatch=1. if full else 0); oid = np.asarray(S.g['oid']).copy(); res.append((np.asarray(im).copy(), oid >= n0, np.asarray(S.inkA).copy()))
        (a, m, ink), (b, _, _) = res; m = m.astype(np.float32); solid = np.clip(cv2.GaussianBlur(m, (0, 0), .8), 0, 1); near = np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5))), (0, 0), .8), 0, 1); al = np.maximum(solid, near * ink); lin = lambda q: np.maximum(q.mean(-1), .004) ** 2.2; r = np.clip(lin(a) / lin(b), .20, 1.) ** (1 / 1.7); free = 1 - cv2.dilate(m, np.ones((7, 7))); r = np.where(free > 0, r, cv2.GaussianBlur((r * free).astype(np.float32), (0, 0), 7) / np.maximum(cv2.GaussianBlur(free, (0, 0), 7), 1e-3)).astype(np.float32); r = cv2.GaussianBlur(r, (0, 0), 1.6); r = np.where(r > .93, 1, r / .93)
        h, w_ = m.shape; yy, xx = np.mgrid[0:h, 0:w_].astype(np.float32) / Sc; rim = blur(np.clip(m - np.roll(m, (int(1.6 * Sc), int(1.6 * Sc)), (0, 1)), 0, 1).astype(np.float32), .5 * Sc) if n_ else 0 * m; pool = (.46 if n_ else .30) + .80 / (1 + ((np.hypot(xx + x0 - 150, (yy + y0 - 130) * 1.15)) / 1500) ** 2); g = a.mean(-1, keepdims=True); c = (g + (a - g) * .80) * .92 * pool[..., None]; c = c + (rim * m * .17)[..., None] * np.array([1., .86, .64])
        T = 1 - r * (1 - al); T[T < .02] = 0; C = np.clip(c * (al / np.maximum(T, 1e-3))[..., None], 0, 1); C[T == 0] = 0; ys, xs = np.nonzero(T > .03); q = 4; X0, Y0, X1, Y1 = max(0, xs.min() - q) // 4 * 4, max(0, ys.min() - q) // 4 * 4, min(w_, xs.max() + q), min(h, ys.max() + q); X1 -= (X1 - X0) % 4; Y1 -= (Y1 - Y0) % 4
        edge = max(m[0].max(), m[-1].max(), m[:, 0].max(), m[:, -1].max()); Image.fromarray((np.dstack([C, T])[Y0:Y1, X0:X1] * 255 + .5).astype(np.uint8), 'RGBA').save(O + f'{w}_{n_}.webp', quality=94, method=6); J.append([round(float(v), 2) for v in (x0 + X0 / Sc, y0 + Y0 / Sc, (X1 - X0) / Sc, (Y1 - Y0) / Sc)]); print(w, n_, J[-1], 'CUT AT THE WINDOW' if edge else '', flush=True)
    json.dump(J, open(O + f'things_{w}.json', 'w'))
for j in (list(WIN) if sys.argv[1:] == ['all'] else sys.argv[1:]): world(j)
