"""The two stops of a descent that stood on a black stage (2027-01-01, handover/immersive_menus.md): the wayside shrine with its font, and the hidden strongbox. They stand now where the company sits down with its lantern,
in a room of the world they are in, like the waystone; what is offered there and what is found lies on the blanket before them.
    python3 stop_things.py <out dir> [name ...] [--px 2.2] [--ship]      writes <name>.png, <name>_s.png and things.json as menus_things.py does; --ship: into assets/art/ui/stop (webp, things.json)
Metres, seen by the eye at the camp's fire (menus_things.FAR): x right, y up, z away; the blanket's far edge is at z 3.1.
States of one thing are whole pictures of the same place, so the game lays one over the other: shrine / shrine_lit, font / font_red / font_eyes, chest / chest_open. Flames are left out of the shrine's pictures (their light is in them):
the game sets `wick` on every place of things.json `marks.wicks`."""
import json, os, sys
from multiprocessing import get_context
import numpy as np, cv2
from PIL import Image
import menus_things as MT
from menus_things import FAR, LAMP, turn, tc, kit, shoot, geo, tk, RC
from geo import *
A = np.array; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
SX, SZ = .13, 4.16           # where the shrine stands
FX, FZ = -.70, 3.90          # the font before it, at its left
CX_, CZ = -.02, 4.24           # the strongbox
TAB, MARKS = {}, {}
GREY = [('#85857f', '#5d5d58'), ('#7a7d7c', '#545856'), ('#8d8a80', '#625f57'), ('#74777a', '#4f5256')]


def near(*lamps, amb=None):
    """the camp's light, and what burns on the thing itself"""
    L = dict(LAMP['light']); L['lamps'] = [list(l) for l in L['lamps']] + [list(l) for l in lamps]
    if amb: L['amb'] = amb
    return dict(camera=FAR, light=L)


def moss(b, P, seed, k=(.005, .012), n=6):
    """tufts of moss: each a huddle of small ragged bits in three greens near to one another, pressed to what it grows on"""
    r = rng(seed); G = [[], [], []]
    for p in P:
        for j in range(n):
            c = r.uniform(*k); G[int(r.integers(3))].append(roughen(ball(c * r.uniform(.9, 1.7), c * .55, c * r.uniform(.8, 1.3), 8, .002, int(r.integers(999))), c * .30, 90, int(r.integers(99)), 2).move(p[0] + r.normal() * .016, p[1] + abs(r.normal()) * .002, p[2] + r.normal() * .010))
    for g, c in zip(G, ('#3e4630', '#353d2a', '#4b5338')):
        if g: b.add(add(g), 'plain', c, None, (0, 0, 0), shine=.02, ink=.18)


def rock(k, seed):
    """a stone broken from a wall: flat faces, sharp edges, no two alike"""
    from scipy.spatial import ConvexHull
    r = rng(seed); P = r.normal(size=(15, 3)); P /= np.linalg.norm(P, axis=1)[:, None]; P = P * k * A([1, r.uniform(.60, .85), r.uniform(.75, .95)]) * r.uniform(.82, 1.08, (15, 1)); h = ConvexHull(P); F = h.simplices.copy(); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); f = (n * h.equations[:, :3]).sum(1) < 0; F[f] = F[f][:, ::-1]
    return roughen(geo.subdivide(Mesh(P, F, crease=.93), k * .5), k * .035, 3 / k, seed, 2) if hasattr(geo, 'subdivide') else Mesh(P, F, crease=.93)


def upright(m):
    """the same for a pole that stands"""
    m.T = m.V[:, [1, 0, 2]].copy(); return m


def along(m):
    """wood whose grain runs along x"""
    m.T = m.V.copy(); return m


WEAR = dict(snow=dict(c=('#dfe8f1', '#a9bacd'), t=.034, cut=.10, foot=.070, shine=.10), ash=dict(c=('#57504b', '#2f2b2a'), t=.020, cut=.30, foot=.050, shine=.02), moss=dict(c=('#47552f', '#2c3820'), t=.010, cut=.56, foot=.022, shine=.02))
def wear(b, kind, seed=5, g=.0065):
    """what the world it stands in has laid on its stones: snow, ash or moss. Seen from above, every level place (and what slopes gently) gets a cover that swells from nothing at its rim; round the foot a drift. Only on stone, and nothing under a roof"""
    import trimesh; from scipy import ndimage as nd; K = WEAR[kind]; V, F, O, n, ok = [], [], [], 0, []
    for i, p in enumerate(b.parts): V.append(p[0].V); F.append(p[0].F + n); n += len(p[0].V); O.append(np.full(len(p[0].F), i)); ok.append(p[1] == 'stone' and i >= getattr(b, 'laid_from', 0))
    V, F, O, ok = np.concatenate(V), np.concatenate(F), np.concatenate(O), A(ok); m = trimesh.Trimesh(V, F, process=False); lo, hi = V[O_ := np.isin(np.arange(len(V)), np.unique(F[ok[O]]))].min(0) - .10, V[O_].max(0) + .10
    X, Z = np.meshgrid(np.arange(lo[0], hi[0], g), np.arange(lo[2], hi[2], g)); o = np.stack([X.ravel(), 0 * X.ravel() + hi[1] + 1, Z.ravel()], 1); t = m.ray.intersects_first(o, np.tile([0., -1., 0.], (len(o), 1))); hit = t >= 0; fn = m.face_normals; H = np.zeros(len(o))
    q = V[F[np.maximum(t, 0)][:, 0]]; nn = fn[np.maximum(t, 0)]; H[hit] = (q[:, 1] - ((o[:, 0] - q[:, 0]) * nn[:, 0] + (o[:, 2] - q[:, 2]) * nn[:, 2]) / np.where(np.abs(nn[:, 1]) < .05, .05, nn[:, 1]))[hit]; H = H.reshape(X.shape); on = hit.reshape(X.shape); good = (np.where(hit, ok[O[np.maximum(t, 0)]], True)).reshape(X.shape)
    P = np.stack([X, 0 * X + seed, Z], -1); N = geo.fbm((P * 7).reshape(-1, 3), seed, 3).reshape(X.shape); N = (N - N.min()) / np.ptp(N); N2 = geo.fbm((P * 34).reshape(-1, 3), seed + 1, 3).reshape(X.shape); N2 = (N2 - N2.min()) / np.ptp(N2); jump = np.maximum(nd.maximum_filter(H, 3) - H, H - nd.minimum_filter(H, 3)); d0 = nd.distance_transform_edt(~on) * g
    T = np.where(on, K['t'] * (.45 + 1.0 * N2), K['foot'] * np.exp(-d0 / .032) * (.35 + 1.1 * N2) - .010); v = good & (jump < .021) & (np.where(on, N * .55 + N2 * .45, 1) > K['cut']) & (T > 0); lb, k = nd.label(v); sz = np.bincount(lb.ravel()); v &= sz[lb] > 40
    e = np.clip(nd.distance_transform_edt(v) * g / (.030 if kind != 'moss' else .016), 0, 1); Y = H + T * np.sin(e * np.pi / 2) ** .8 - .0015; ix = np.cumsum(v.ravel()).reshape(v.shape) - 1; w = v[:-1, :-1] & v[1:, :-1] & v[:-1, 1:] & v[1:, 1:]; a_, b_, c_, d_ = ix[:-1, :-1][w], ix[:-1, 1:][w], ix[1:, :-1][w], ix[1:, 1:][w]
    M = Mesh(np.stack([X[v], Y[v], Z[v]], 1), np.concatenate([np.stack([a_, c_, b_], 1), np.stack([b_, c_, d_], 1)])); b.add(M, 'plain', K['c'][0], K['c'][1], (0, 0, 0), shine=K['shine'], ink=.55); return b


def block(x0, x1, y0, y1, z0, z1, s, r=.010): return roughen(box(x0, x1, y0, y1, z0, z1, r, (max(2, int((x1 - x0) / .05)), max(2, int((y1 - y0) / .05)), 3), .004, s, 11), .0035, 16, s, 3)


def courses(b, x0, x1, z0, z1, hs, seed, y=0., gap=.006, wide=(.10, .20)):
    """a wall laid of stones, every one its own: no two of a length, each a little forward or back"""
    r = rng(seed)
    for k, h in enumerate(hs):
        x = x0
        while x < x1 - .02:
            w = float(r.uniform(*wide)); w = x1 - x if x1 - x - w < wide[0] * .7 else w; e = float(r.normal() * .005); b.stone(block(x + gap / 2, x + w - gap / 2, y + gap / 2, y + h - gap / 2, z0 + e, z1, int(seed * 100 + k * 17 + len(b.parts)), .009), GREY[int(r.integers(4))]); x += w
        y += h
    return y


def wicks():
    """candles on the sill and the step: x, y of the foot, z, height, burning before anyone prays"""
    return [(-.215, .452, -.085, .085, 1), (-.150, .452, -.120, .050, 0), (-.085, .452, -.100, .115, 1), (.095, .452, -.115, .060, 1), (.150, .452, -.085, .100, 0), (.212, .452, -.110, .072, 1), (-.270, .160, -.330, .060, 0), (-.205, .160, -.350, .095, 1), (.245, .160, -.345, .080, 0)]


def saint(b):
    """the saint with no face: a robed figure, its hands laid together, its cowl drawn forward over nothing"""
    fold = lambda p: .0105 * np.sin(np.arctan2(p[..., 0], -p[..., 2] + .02) * 13 + p[..., 1] * 5) * np.clip((.46 - p[..., 1]) * 4, 0, 1)
    def body(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; t = np.clip(y / .50, 0, 1); rx = .118 - .030 * t + .020 * np.clip((.06 - y) / .06, 0, 1); rz = .080 - .016 * t
        d = (np.sqrt((x / rx) ** 2 + (z / rz) ** 2) - 1) * np.minimum(rx, rz); d = smax(d, y - .47, .05); d = smin(d, s_ell(p, (0, .455, .004), (.112, .050, .066)), .035) + fold(p); return smax(d, -y, .004)
    def arms(p):      # wide sleeves, cut straight at the hem
        q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = smin(s_cap(q, (.100, .440, -.006), (.112, .315, -.050), .036, .034), s_cap(q, (.112, .315, -.050), (.022, .372, -.098), .034, .021), .018)
        hang = smax(s_cap(q, (.094, .330, -.052), (.082, .225, -.060), .026, .036), .246 - p[..., 1] + .10 * (q[..., 0] - .08), .003); return smin(d, hang, .022) + .0030 * np.sin(q[..., 0] * 190 + p[..., 1] * 30) * np.clip((.345 - p[..., 1]) * 20, 0, 1)
    head = lambda p: smin(s_ell(p, (0, .548, -.006), (.050, .064, .056)), s_cap(p, (0, .470, .004), (0, .53, .0), .034, .030), .02)
    def hood(p):
        d = np.abs(s_ell(p, (0, .556, -.004), (.070, .084, .082))) - .009; d = smax(d, -(p[..., 2] + .052 + .05 * np.abs(p[..., 0]) - .22 * np.clip(p[..., 1] - .600, 0, 1)), .010); d = smin(d, smax(np.abs(s_ell(p, (0, .462, .004), (.100, .052, .076))) - .007, p[..., 1] - .500, .01), .018); return d
    def hand(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = s_cap(q, (.012, .372, -.100), (.0095, .436, -.106), .0135, .0105); d = smin(d, s_cap(q, (.0085, .430, -.106), (.0060, .476, -.100), .0098, .0058), .008); return smin(d, s_cap(q, (.014, .388, -.108), (.008, .424, -.121), .0066, .0050), .005)
    lock = lambda p: .0034 * np.sin(p[..., 0] * 300 + 4 * np.sin(p[..., 1] * 60)) * np.sin(p[..., 1] * 120 + 1)
    beard = lambda p: smin(s_ell(p, (0, .506, -.052), (.040, .040, .026)), s_ell(p, (0, .470, -.058), (.022, .036, .017)), .014) + lock(p)
    ax_ = A([.62, .78]); ax_ = ax_ / np.linalg.norm(ax_); groove = lambda p: .0060 * np.abs(np.sin((p[..., 0] * ax_[0] + p[..., 1] * ax_[1]) * 200 + 1.6 * np.sin(p[..., 0] * 70))) + .0016 * np.sin(p[..., 0] * 260 - p[..., 1] * 210)
    struck = lambda p: smax(smax((p @ A([.10, -.12, 1.])) + .040 + groove(p), .522 - p[..., 1], .001), p[..., 1] - .640, .001)      # the face is hewn away with a chisel, stroke beside stroke, from the brow to the mouth; hair and beard still stand round it
    whole = lambda p: np.minimum(head(p), beard(p))
    c = ('#a2967c', '#6c624d'); up = lambda m: m.move(0, .455, .060)
    L = [(sdf(body, (-.16, -.004, -.12), (.16, .53, .12), .006), c), (sdf(arms, (-.17, .19, -.15), (.17, .49, .05), .0055), c), (sdf(hood, (-.11, .39, -.09), (.11, .66, .10), .0050), c), (sdf(hand, (-.04, .345, -.14), (.04, .49, -.07), .0030), ('#b3a68a', '#7c7159'))]
    b.add(up(sdf(lambda p: s_ell(p, (0, .548, .004), (.060, .074, .064)), (-.07, .46, -.07), (.07, .63, .08), .004)), 'plain', '#080605', None, (0, 0, 0), shine=0, ink=0)      # the cowl is empty: nothing but dark in it (hair and a hewn face read as a ball of yarn: round 4)
    for m, k in L: b.stone(up(m), k)
    a = np.linspace(0, 6.283, 49)[:-1]; b.brass(up(plate(np.stack([np.cos(a) * .118, np.sin(a) * .118], 1), .012, .003, [np.stack([np.cos(a) * .096, np.sin(a) * .096], 1)]).move(0, .562, .060)), .5, ('#a8843c', '#5b4a2a'))
    for i in range(12): t = i / 12 * 6.283 + .13; b.brass(up(plate(A([(-.006, .116), (.006, .116), (.0015, .148 if i % 2 else .166), (-.0015, .148 if i % 2 else .166)]), .007, .001).rot('z', np.degrees(t)).move(0, .562, .064)), .5, ('#a8843c', '#5b4a2a'))


def shrine(lit=False):
    b = kit.B(); r = rng(8)
    courses(b, -.50, .50, -.40, .42, (.080,), 3, 0., wide=(.16, .30)); courses(b, -.41, .41, -.255, .36, (.078,), 4, .080, wide=(.14, .26))       # two steps
    y = courses(b, -.335, .335, -.160, .32, (.085, .095, .085), 5, .158)                                                                                   # the body below the sill
    b.stone(block(-.375, .375, y, y + .040, -.215, .30, 61, .012), GREY[2]); y0 = y + .032 - .001; sill = y + .040
    for s_ in (-1, 1): courses(b, *sorted((s_ * .340, s_ * .225)), -.155, .30, (.100, .090, .105, .095, .088), 6 + s_, sill, wide=(.09, .13))
    b.stone(roughen(box(-.24, .24, sill, sill + .80, .165, .22, .006, (8, 12, 1), .004, 71), .005, 9, 7, 3), ('#4f4e4a', '#35342f'))                   # the back of the niche, black with smoke
    yc = sill + .478; R0, R1 = .224, .322; n = 11
    for i in range(n):                                                                                                                              # the arch: eleven wedges, the keystone a little proud
        a0, a1 = [np.pi * (i + k) / n for k in (.035, .965)]; P = [(np.cos(t) * R, yc + np.sin(t) * R * .92) for t, R in ((a0, R0), (a0, R1), ((a0 + a1) / 2, R1 * 1.008), (a1, R1), (a1, R0), ((a0 + a1) / 2, R0 * .995))]
        m = plate(A(P), .30, .010); b.stone(roughen(m, .0032, 17, 80 + i, 3).move(0, 0, -.172 - (.018 if i == n // 2 else .004 * r.random())), GREY[int(r.integers(4))])
    top = yc + R1 * .92
    for s_ in (-1, 1): b.stone(roughen(plate(A([(s_ * .335, yc - .02), (s_ * .335, top + .012), (s_ * .03, top + .012)] + [(s_ * np.cos(t) * .328, yc + np.sin(t) * .328 * .92) for t in np.linspace(1.5, .05, 9)])[::s_], .26, .006), .003, 15, 90 + s_, 3).move(0, 0, -.140), GREY[1])      # the spandrels
    G = A([(-.400, top + .012), (.400, top + .012), (.018, top + .222), (-.018, top + .222)]); b.stone(roughen(plate(G, .40, .010), .004, 10, 95, 3).move(0, 0, -.160), GREY[0])                                                     # the gable
    b.stone(roughen(plate(np.stack([np.cos(np.linspace(0, 6.283, 9)[:-1] + .39) * .052, top + .095 + np.sin(np.linspace(0, 6.283, 9)[:-1] + .39) * .052], 1), .02, .004, [np.stack([np.cos(np.linspace(0, 6.283, 9)[:-1] + .39) * .034, top + .095 + np.sin(np.linspace(0, 6.283, 9)[:-1] + .39) * .034], 1)]), .001, 20, 3).move(0, 0, -.172), GREY[2])
    sl = np.arctan2(.210, .382); q = rng(21)                                                                                                                          # the roof: split stone slates, four rows a side, some slipped, one gone
    for s_ in (-1, 1):
        for k in range(4):
            u0 = .002 + k * .112; z = -.235
            while z < .29:
                w = float(q.uniform(.085, .135)); l = .150; e = float(q.normal() * .008); sk = float(q.normal() * 2.6)
                if not (s_ == 1 and k == 2 and abs(z + .02) < .06):
                    m = roughen(box(0, l, 0, .016, 0, w - .006, .004, (4, 1, 3), .003, int(q.integers(9999)), 14), .0028, 22, int(q.integers(99)), 3).rot('y', sk).rot('z', -np.degrees(sl) + 2.5).move((u0 + e) * np.cos(sl), .240 - (u0 + e) * np.sin(sl) + .006, z)
                    if s_ < 0: m.V[:, 0] *= -1; m.F = m.F[:, ::-1]
                    b.stone(m.move(0, top + .004, 0), [('#6d7374', '#484d50'), ('#62696c', '#41464a'), ('#787a74', '#50524c')][int(q.integers(3))])
                z += w
    b.stone(roughen(box(-.034, .034, top + .232, top + .262, -.245, .30, .012, (1, 1, 10), .004, 31), .003, 16, 9, 3), GREY[1])                                 # ridge, and its cross leaning
    X = roughen(add([box(-.019, .019, 0, .190, -.016, .016, .005, (1, 5, 1), .002, 3), box(-.066, .058, .102, .138, -.015, .015, .005, (4, 1, 1), .002, 4)]), .0025, 24, 5, 3).rot('z', 7); b.stone(X.move(.004, top + .255, -.13), GREY[2])
    saint(b)
    W = []
    for i, (x, y_, z, h, on_) in enumerate(wicks()):                                                                                                                  # the candles, and what has run from them over the sill's edge
        y1 = sill if y_ > .3 else .158; q = lit or on_; b.wax(lathe([(.0001, 0), (.0175, 0), (.0165, h * .5), (.0158, h - .004), (.0125, h), (.006, h - .004), (.0001, h - .005)], 18, wear=.0022, seed=40 + i).move(x, y1, z), ('#d6c69c', '#cdbb90', '#dccfa8')[i % 3], y1 + h - .03 if q else 9, .55 if q else 0)
        b.dark(tube([(x, y1 + h - .006, z), (x + .001, y1 + h + .010, z), (x + .003, y1 + h + .015, z)], .0016, 5)); W.append([x + .003, y1 + h + .012, z, int(on_)])
        for a_ in (-1.9, -1.1): l_ = h * (.55 + .4 * r.random()); Y = np.linspace(h - .003, h - l_, 7); b.wax(tube([(x + np.cos(a_) * .0168, y1 + v, z + np.sin(a_) * .0168) for v in Y], np.interp(np.linspace(0, 1, 7), [0, .25, 1], [.0014, .0026, .0042]), 6), '#dccfa8', 9, .3 if q else 0, ink=.5)
        if y_ > .3: b.wax(roughen(ball(.032, .006, .024, 14, .002, i).move(x, y1 + .002, z - .006), .002, 40, i), '#cdbd93', 9, 0, ink=.5)
    for k, l_, dx, w_ in ((0, .125, -.012, .0060), (1, .050, .006, .0048), (1, .088, -.016, .0042), (3, .070, .008, .0054), (4, .034, -.006, .0050), (5, .140, .010, .0064)):                    # what has run from the candles' feet, over the ledge and down its face: each from its own candle, no two of a length
        x, _, z, _, _ = wicks()[k]; P = smooth_path(A([(x, sill + .006, z - .010), (x + dx * .5, sill + .0045, (z - .2175) / 2), (x + dx, sill + .004, -.2120), (x + dx, sill - .006, -.2195), (x + dx * 1.1, sill - l_ * .5, -.2200), (x + dx * 1.15, sill - l_, -.2190)]), 5); b.wax(tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .35, .55, .90, 1], [.016, w_ * 1.5, w_ * .95, w_ * .8, w_ * 1.45]), 9), '#d2c298', 9, .16, ink=.55)
    d = lathe([(.0001, .004), (.040, .005), (.056, .014), (.060, .015), (.050, .003), (.0001, 0)], 30, wear=.001, seed=5).move(.0, sill, -.150); b.brass(d, .4); MARKS_ = []
    for i, (x, z, k) in enumerate(((-.026, .004, 0), (.024, .008, 0), (.0, -.016, 0), (-.004, .020, 0), (-.012, -.002, 1), (.014, -.004, 1), (.002, .010, 1), (.001, .0, 2)) if lit else ((-.018, .004, 0), (.016, -.008, 0))): b.brass(lathe([(.0001, 0), (.0185, 0), (.0190, .0024), (.0185, .0048), (.0001, .0052)], 18).rot('x', r.uniform(-9, 2)).rot('z', r.uniform(-7, 7)).move(x, sill + .008 + k * .0060, -.150 + z), 0, ('#f4c556', '#b5842f') if lit else ('#d0a040', '#7b5a24'), ink=.45)
    c = [(.398, .0, -.300), (.352, .62, -.225)]; b.wood(upright(roughen(tube(A([c[0], [(p + q_) / 2 + .004 for p, q_ in zip(*c)], c[1]]), [.0135, .0125, .0130], 9), .0016, 30, 3)), ('#6b4a2c', '#402a18'), 2.2, .4); b.wood(along(roughen(tube(smooth_path(A([(.278, .628, -.232), (.350, .640, -.226), (.424, .628, -.220)]), 4), .0145, 9), .0015, 30, 4)), ('#6b4a2c', '#402a18'), 2.2, .4)      # a crutch somebody no longer needed
    for i in range(7): k = r.uniform(.020, .050); x = (-1 if i % 2 else 1) * r.uniform(.40, .62); b.stone(rock(k, 40 + i).move(x, k * .45, -.40 - r.uniform(-.1, .10)), GREY[i % 4])
    f = lambda m: m.scale(.94).rot('y', -4).move(SX, 0, SZ); W_ = f(Mesh(A([w[:3] for w in W]), np.zeros((0, 3), int))).V; cam = tc.Cam(**FAR)
    MARKS['shrine'] = dict(wicks=[[*map(float, cam.stage(p)), float(cam.scale(p)), w[3]] for p, w in zip(W_, W)], dish=[float(v) for v in cam.stage(f(Mesh(A([[0, sill + .01, -.15]]), np.zeros((0, 3), int))).V[0])], saint=[float(v) for v in cam.stage(f(Mesh(A([[0, sill + .30, 0.]]), np.zeros((0, 3), int))).V[0])])
    return turn(b, f)


def font(state=''):
    """a font of eight sides on its foot, the water black in it. red: blood has been poured into the water; eyes: something looks back"""
    b = kit.B(); oct_ = lambda P, s, c: b.stone(roughen(lathe(P, 8, crease=.5).rot('y', 22.5), .0040, 13, s, 3), c)
    oct_([(.0001, 0), (.215, 0), (.212, .062), (.196, .070), (.0001, .070)], 1, GREY[1]); oct_([(.0001, .070), (.160, .070), (.152, .112), (.120, .124), (.0001, .124)], 2, GREY[0]); oct_([(.0001, .12), (.082, .12), (.070, .18), (.068, .285), (.090, .330), (.0001, .335)], 3, GREY[2])
    oct_([(.0001, .33), (.088, .33), (.168, .395), (.232, .452), (.240, .470), (.240, .548), (.232, .556), (.188, .556), (.182, .548), (.172, .490), (.0001, .480)], 4, GREY[0])
    a = np.linspace(0, 6.283, 9)[:-1] + np.radians(22.5)
    q_ = np.linspace(0, np.pi, 9); arch_ = lambda w, h: A([(-w, 0)] + [(-np.cos(v) * w, h + np.sin(v) * w * 1.3) for v in q_] + [(w, 0)])[::-1]
    for i in range(8):                                                                                                                                       # a door with a pointed head cut in every side
        g = lambda m: m.rot('y', 45 * i).move(-np.sin(np.radians(45 * i)) * .2290, .474, -np.cos(np.radians(45 * i)) * .2290); b.stone(g(plate(arch_(.034, .034), .010, .003, [arch_(.024, .034).copy() + (0, .003)])), GREY[3]); b.paint(g(plate(arch_(.024, .034) + (0, .003), .003, .0003).move(0, 0, .002)), '#37383a', ink=.3)
    red = state == 'red'; y = .532; W_ = np.stack([np.cos(a) * .181, np.sin(a) * .181], 1); w = plate(W_, .004, .0005).rot('x', 90).move(0, y, 0); b.add(w, 'plain', '#5e1410' if red else '#16211f', None, (0, 0, 0), shine=1.5, gloss=34, ink=.5)
    for k, (rr, c) in enumerate(((.150, '#7c1f18' if red else '#25393a'), (.108, '#8f2a20' if red else '#314a4b'))): t = np.linspace(.25 + k, 2.2 + k, 20); b.paint(tube(np.stack([np.cos(t) * rr, 0 * t + y + .0012, np.sin(t) * rr * .96], 1), .0016, 5), c, ink=0)       # a ring or two that is still going out
    if red:
        for t_, l_ in ((-.62, .085), (-1.28, .050)):                                                                                                    # two runs over the lip, thin, each ending in a bead
            e = lambda y_, k: (np.cos(t_) * k, y_, np.sin(t_) * k); k_ = .2405 * np.cos(np.pi / 8) / np.cos((t_ + np.pi * 2) % (np.pi / 4) - np.pi / 8); P_ = smooth_path(A([e(.5575, k_ * .86), e(.5575, k_ * .965), e(.545, k_ * 1.012), e(.520, k_ * 1.012), e(.548 - l_, k_ * 1.010)]), 5); b.add(tube(P_, np.interp(np.linspace(0, 1, len(P_)), [0, .2, .85, 1], [.0012, .0026, .0022, .0042]), 7), 'plain', '#7d1510', None, (0, 0, 0), shine=.9, gloss=20, ink=.15)
    if state == 'eyes':                                                                                                          # it has been looked into: a cold light stands far down in it and does not go out again (two eyes there read as a cartoon's: round 4)
        b.glow(plate(W_ * .97, .002, .0003).rot('x', 90).move(0, y + .0028, 0), '#1d4a44', .60, ink=0)
        for k_, (R_, c_, p_) in enumerate(((.134, '#2a655c', .70), (.092, '#438a7a', .78))): t = np.linspace(0, 6.283, 50)[:-1]; b.glow(plate(np.stack([np.cos(t) * R_ * (1 + .07 * np.sin(t * 3 + k_) + .04 * np.sin(t * 7 + k_ * 2)), np.sin(t) * R_ * (1 + .07 * np.sin(t * 3 + k_) + .05 * np.sin(t * 5))], 1), .002, .0003).rot('x', 90).move(.004 * k_, y + .0042 + .0012 * k_, 0), c_, p_, ink=0)
        for a0, a1, R_ in ((.3, 2.0, .150), (2.6, 4.4, .140), (4.9, 6.0, .156)): t = np.linspace(a0, a1, 18); b.glow(tube(np.stack([np.cos(t) * R_, 0 * t + y + .007, np.sin(t) * R_ * .97], 1), .0018, 5), '#8fd6c0', .8, ink=0)
    f = lambda m: m.rot('y', 9).move(FX, 0, FZ); p = f(Mesh(A([[.03, .86, -.06], [.03, .78, -.06], [.03, .66, -.06], [.03, y, -.06], [0, y, 0]]), np.zeros((0, 3), int))).V; MARKS['font'] = dict(run=[[float(v) for v in tc.Cam(**FAR).stage(q)] for q in p]); return turn(b, f)


def bowl():
    """the clay bowl of the offering, tipped over the font, what was in it running over its lip"""
    b = kit.B(); g = lambda m: m.rot('z', 62).rot('y', 9).move(FX - .080, .900, FZ - .050); b.add(g(lathe([(.0001, .010), (.045, .012), (.078, .036), (.090, .060), (.096, .061), (.088, .030), (.052, .0), (.0001, 0)], 34, wear=.003, seed=2)), 'hide', '#8d5b3c', '#5a3622', shine=.16)
    e = g(Mesh(A([[-.093, .0605, 0.], [-.070, .030, 0.]]), np.zeros((0, 3), int))).V; P = smooth_path(A([e[1], e[0] + (0, .004, 0), e[0] + (-.006, -.030, 0), e[0] + (-.008, -.120, 0), (e[0][0] - .008, .534, e[0][2])]), 8); b.add(tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .25, .5, 1], [.012, .0085, .0060, .0042]), 9), 'plain', '#7d1510', None, (0, 0, 0), shine=1.0, gloss=22, ink=.3); MARKS['bowl'] = dict(falls=[float(v) for v in tc.Cam(**FAR).stage(A([[e[0][0] - .008, .534, e[0][2]]]))[0]]); return b


AX = (-.80, .0, .80)
def ask(i):
    """what each thing one may do there costs or asks for, in a thing: a lancet over a clay bowl; the kneeler's cushion with an iron dipper of the black water; three coins before a stub and a tinder box"""
    b = kit.B(); r = rng(30 + i); z = 2.37
    if i == 0:
        b.cloth(tk.sheet(tk.ragged([(-.13, -.075), (.12, -.085), (.13, .070), (-.12, .080)], .010, .0024, 5), .001, .002, lambda p, q: .006 * (1 + np.sin(p * 40 + q * 23)), .010, 3, .004), ('#b9ab8a', '#7d7155'), 620, .35); b.paint(add([ball(k, .0022, k * .8, 12, .002, j_).move(x, .020 + .006 * np.sin(x * 40 + z_ * 23), z_) for j_, (x, z_, k) in enumerate(((.078, -.050, .011), (.098, -.036, .006), (.064, -.066, .005), (.088, -.064, .004)))]), '#6d1712', ink=.2)
        b.add(lathe([(.0001, .010), (.045, .012), (.078, .036), (.090, .060), (.096, .061), (.088, .030), (.052, .0), (.0001, 0)], 34, wear=.003, seed=2).move(-.01, .012, .02), 'hide', '#8d5b3c', '#5a3622', shine=.16); b.add(lathe([(.0001, 0), (.062, 0), (.062, .002), (.0001, .002)], 26).move(-.01, .034, .02), 'plain', '#5a1510', None, (0, 0, 0), shine=1.2, gloss=24, ink=.3)
        k = lambda m: m.rot('y', 24).rot('z', 7).move(.012, .078, -.030); b.steel(k(plate(A([(-.115, -.0085), (-.030, -.0095), (-.030, .0095), (-.100, .0085), (-.118, .002)]), .003, .0010).rot('x', 90))); b.bone(k(tube(A([(-.032, 0, 0), (.030, .002, 0), (.100, 0, 0)]), [.0095, .0110, .0085], 10)), ('#cbbd98', '#85775a')); b.brass(k(tube(A([(-.040, 0, 0), (-.026, 0, 0)]), .0112, 10)), 0)
    if i == 1:      # a basin of the black water
        b.stone(roughen(lathe([(.0001, 0), (.066, 0), (.074, .012), (.100, .040), (.116, .066), (.114, .074), (.100, .073), (.092, .058), (.0001, .050)], 10, crease=.5), .0022, 20, 3, 3), GREY[0]); w_ = np.linspace(0, 6.283, 41)[:-1]; b.add(plate(np.stack([np.cos(w_) * .0955, np.sin(w_) * .0955], 1), .003, .0004).rot('x', 90).move(0, .062, 0), 'plain', '#1b2c2a', None, (0, 0, 0), shine=1.6, gloss=32, ink=.4); b.glow(plate(np.stack([np.cos(w_) * .0935, np.sin(w_) * .0935], 1), .0008, .0001).rot('x', 90).move(0, .0640, 0), '#132b28', .55, ink=0)
        for k_, (R_, a0, a1, c_) in enumerate(((.076, .2, 2.6, '#35504c'), (.074, 3.3, 5.6, '#2c4441'), (.050, 1.0, 4.4, '#4a6a62'), (.049, 5.0, 6.6, '#3a5650'), (.026, 0., 6.283, '#668a7e'))): t = np.linspace(a0, a1, 30); b.paint(tube(np.stack([np.cos(t) * R_, 0 * t + .0658, np.sin(t) * R_], 1), .0013, 5), c_, ink=0)      # rings that go out from the middle, as if something had just sunk there
        b.glow(plate(np.stack([np.cos(w_) * .012 + .030, np.sin(w_) * .0055 + .034], 1), .001, .0002).rot('x', 90).move(0, .0662, 0), '#ffc27a', .8, ink=0)      # the lantern, small in it
    if i in (2, 4):      # 4: once they have prayed: the coins are in the saint's dish
        b.brass(lathe([(.0001, .003), (.040, .003), (.054, .012), (.058, .013), (.050, .004), (.036, 0), (.0001, 0)], 36, wear=.001, seed=3).move(-.045, 0, .030), .2); b.wax(lathe([(.0001, .004), (.0225, .004), (.0210, .040), (.0205, .070), (.016, .075), (.008, .070), (.0001, .069)], 26, wear=.002, seed=6).move(-.045, 0, .030), '#d9c9a0', 9, 0); b.dark(tube([(-.045, .068, .030), (-.044, .082, .030), (-.041, .090, .030)], .0019, 6))
        for a_, l_ in ((-2.0, .045), (-1.2, .060)): Y = np.linspace(.072, .072 - l_, 7); b.wax(tube([(-.045 + np.cos(a_) * .0215, y, .030 + np.sin(a_) * .0215) for y in Y], np.interp(np.linspace(0, 1, 7), [0, .25, 1], [.0016, .0030, .0050]), 7), '#e0d0a6', 9, 0, ink=.55)
        for k, (x, y, z_, t) in enumerate(((.048, .0, -.020, 2), (.078, .0045, .004, -5), (.062, .0085, -.010, 8), (.112, .0, -.030, -3), (.020, .0, -.050, 4), (.095, .0, .040, 0)) if i == 2 else ()): b.brass(lathe([(.0001, 0), (.0225, 0), (.0230, .0022), (.0225, .0044), (.019, .0046), (.018, .0038), (.0001, .0038)], 28, wear=.0008, seed=k).rot('z', t).move(x, y, z_), 0, ('#d2a545', '#7e5c22')); b.brass(add([box(-.0022, .0022, 0, .0012, -.010, .010, .0004), box(-.007, .007, 0, .0012, -.0022, .0022, .0004)]).rot('y', 30 * k).rot('z', t).move(x, y + .0040, z_), 0, ('#e0b75a', '#8a6628'))
    if i == 3:      # the strongbox: what it takes to open it
        # the crowbar: a six-sided bar beaten by hand, its one end drawn out flat and split into a claw that turns up, the other hammered to a wedge. (A round tube with a stub read as a bent pipe: round 4)
        c_ = lambda m: m.rot('y', 9).move(.0, .0, -.030); X_ = np.linspace(-.150, .150, 26); w_ = .0125 + .0011 * geo.fbm(np.stack([X_ * 30, 0 * X_, 0 * X_ + 3], -1), 5, 3); b.iron(c_(roughen(along(tube(np.stack([X_, 0 * X_ + .0145, .0016 * np.sin(X_ * 21)], 1), w_, 6)), .0012, 60, 4)), .16, ('#5d6069', '#54382a'), bright=.34)
        up_ = lambda m: (setattr(m, 'V', m.V + np.stack([0 * m.V[:, 0], np.clip(-.150 - m.V[:, 0], 0, 1) ** 2 * 5.2, 0 * m.V[:, 0]], 1)), m)[1]
        CL = A([(-.140, -.0115), (-.165, -.0160), (-.190, -.0240), (-.232, -.0285), (-.240, -.0225), (-.222, -.0100), (-.190, -.0008), (-.190, .0008), (-.222, .0100), (-.240, .0225), (-.232, .0285), (-.190, .0240), (-.165, .0160), (-.140, .0115)]); q_ = plate(CL, .0105, .0030).rot('x', 90); b.iron(c_(up_(geo.subdivide(q_, .012) if hasattr(geo, 'subdivide') else q_).move(0, .0185, 0)), .08, ('#8d919b', '#5a4236'), bright=.75)
        b.iron(c_(plate(A([(.140, .006), (.140, .0265), (.170, .0215), (.198, .0085), (.198, .0045)]), .031, .0020).move(0, 0, -.0155)), .10, ('#878b95', '#5a4236'), bright=.65)
        h_ = lambda m: m.rot('y', -22).move(.030, .0, .052); H = np.linspace(-.150, .120, 18); b.wood(h_(along(tube(np.stack([H, 0 * H + .024, 0 * H], 1), np.interp(H, [-.15, -.10, .12], [.0125, .0135, .0105]), 12))), ('#9a6a3a', '#5a381c'), 2.6, .5); b.iron(h_(box(.100, .140, .0, .050, -.046, .040, .006, (3, 3, 6), .001, 5)), .18, ('#777a84', '#4b3a30'), bright=.5); b.iron(h_(box(.103, .137, .003, .047, .040, .052, .004, (2, 2, 2), .0006, 6)), .1, ('#9094a0', '#5a4a40'), bright=.6)
    pl = lambda m: m.scale(1.55).move(0. if i == 3 else AX[min(i, 2)], .014, z)
    if i in (2, 4): w_ = pl(Mesh(A([[-.041, .088, .030]]), np.zeros((0, 3), int))).V[0]; MARKS['ask_%d' % i] = dict(wick=[*map(float, tc.Cam(**FAR).stage(w_)), float(tc.Cam(**FAR).scale(w_)) * 1.25])
    return turn(b, pl)


def card(i, w=.68, h=.235, x=None, z=1.87):
    """a place card before it: what it is, and what it costs"""
    b = kit.B(); an = 30; x = AX[i] if x is None else x; P = tk.ragged([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], .010, .0017, 270 + i); bow = lambda u, v: .004 * np.sin(u / w * 3.1 + i) * (v / h) + .008 * np.clip(np.abs(u) / (w / 2) + np.abs(v / h - .5) * 2 - 1.6, 0, 1)
    q = tk.sheet(P, .0005, .0018, bow, .010, 20 + i, .001); V = q.V.copy(); q.V = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); b.add(q, 'sheet', '#dccca4', '#a69064', (0, 0, 0, .5), shine=.04); t = np.radians(an); top = (h * np.cos(t), h * np.sin(t)); turn(b, lambda m: m.rot('x', an))
    bk = grid(lambda u, v: ((u - .5) * w * .985, top[0] * (1 - v), top[1] + .005 + v * h * .58), 10, 4); bk2 = bk.copy(); bk2.F = bk2.F[:, ::-1]; bk2.V = bk2.V + (0, .0014, .0008); b.add(add([bk, bk2]), 'sheet', '#a69064', '#7c6a48', (0, 0, 0, .3), shine=.03)
    f = lambda m: m.rot('y', (4, 0, -4, 0, 0)[i]).move(x, .014, z); a = w * .470; TAB['card_%d' % i if i < 3 else ('won', 'wons')[i - 3]] = f(Mesh(A([[-a, h * .955, -.0034], [a, h * .955, -.0034], [a, h * .045, -.0034], [-a, h * .045, -.0034]]), np.zeros((0, 3), int)).rot('x', an)).V.tolist(); return turn(b, f)


# ------------------------------------------------------------------ the strongbox
K_ = .78      # a box two can carry
def chest(open_=False, full=True):
    """a strongbox of oak in iron, the company has dug it out from under a fall of stones, out of a hollow in an old wall. Shut: its padlock rusted, pitch in every seam; open: the lid thrown back on its hinges, the hasp torn, coin and cloth inside"""
    b = kit.B(); r = rng(77); W, D, H = .62, .36, .40; OAK = [('#6f4a2a', '#432a16'), ('#674427', '#3d2613'), ('#77512f', '#4a301a')]; I_ = lambda m, rust=.45: b.iron(m, rust, ('#4e4f55', '#54392b'))
    for s_, z in ((0, -D), (1, D)):                                                                                      # front and back: four boards, pitch between them
        for k in range(4): y0 = .030 + k * .093; b.wood(roughen(box(-W, W, y0, y0 + .089, z - .018, z + .018, .007, (22, 3, 1), .004, 5 + k + 9 * s_), .0022, 24, k + 3, 3), OAK[(k + s_) % 3], 2.0, .6)
    for s_ in (-1, 1):
        for k in range(4): y0 = .030 + k * .093; b.wood(roughen(box(s_ * W - .018, s_ * W + .018, y0, y0 + .089, -D + .01, D - .01, .007, (1, 3, 12), .004, 25 + k), .0022, 24, k + 7, 3), OAK[(k + 1) % 3], 2.0, .6)
    b.wood(box(-W + .02, W - .02, .02, .045, -D + .02, D - .02, .004), OAK[1], 2.0, .5); b.paint(add([box(-W * .99, W * .99, .030 + k * .093 - .004, .030 + k * .093 + .003, -D - .0165, -D - .012, .001) for k in range(1, 4)]), '#0f0b09', ink=.3)
    L = lambda m: m
    def studs(P, n=.0105): I_(add([ball(n, n, n * .7, 10).move(*p) for p in P]), .3)
    for x in (-.40, .0, .40):                                                                                             # bands down the front
        if x: I_(roughen(box(x - .034, x + .034, .018, .405, -D - .028, -D - .016, .004, (2, 10, 1), .003, 3), .0022, 30, 5, 2)); studs([(x + q, y, -D - .029) for y in (.060, .155, .250, .345) for q in (-.018, .018)])
    for s_ in (-1, 1):                                                                                                    # corners, feet
        I_(roughen(box(s_ * W - (.060 if s_ > 0 else .022), s_ * W + (.022 if s_ > 0 else .060), .010, .405, -D - .026, -D - .014, .004, (2, 10, 1), .003, 6), .0022, 30, 5, 2)); I_(box(s_ * (W + .016) - .006, s_ * (W + .016) + .006, .010, .405, -D - .024, -D + .060, .003)); studs([(s_ * (W - .018), y, -D - .027) for y in (.050, .130, .210, .290, .370)])
        I_(box(s_ * W - .07, s_ * W + .07, .0, .030, -D - .035, -D + .05, .006, (3, 1, 2), .003, 8))
    n = 9; R, HL = D + .012, .285
    def arc(t): return -np.cos(t) * R, np.sin(t) * HL
    pv = (0, .405, D + .005); back = (lambda m: m.move(-pv[0], -pv[1], -pv[2]).rot('x', 97).move(*pv)) if open_ else (lambda m: m)
    for k in range(n):                                                                                                       # the lid: nine staves round its curve
        t0, t1 = np.pi * k / n, np.pi * (k + 1) / n; (z0, y0), (z1, y1) = arc(t0 + .012), arc(t1 - .012); Q = A([(z0, y0), (z1, y1), (z1 * .93, y1 * .91), (z0 * .93, y0 * .91)]); m = plate(Q, 2 * W, .005); V = m.V.copy(); m.V = np.stack([V[:, 2] - W, V[:, 1] + .408, V[:, 0]], 1); m.F = m.F[:, ::-1]; b.wood(back(roughen(along(m), .0026, 20, k + 50, 3)), OAK[k % 3], 2.0, .7)
    for s_ in (-1, 1): E = A([arc(t) for t in np.linspace(0, np.pi, 22)]); m = plate(E * (.965, .955), .026, .004); V = m.V.copy(); m.V = np.stack([V[:, 2] + s_ * (W - .013) - .013, V[:, 1] + .408, V[:, 0]], 1); m.F = m.F[:, ::-1]; b.wood(back(roughen(m, .002, 20, 60 + s_, 3)), OAK[1], 2.0, .6)
    def band(x, w, th=.012, c=.45):
        T_ = np.linspace(.0, np.pi, 30); P = A([arc(t) for t in T_]) * 1.022; m = grid(lambda u, v: (x + (v - .5) * w, np.interp(u, np.linspace(0, 1, 30), P[:, 1]) + .408, np.interp(u, np.linspace(0, 1, 30), P[:, 0])), 40, 2); m = thick(m, th); I_(back(roughen(m, .002, 26, int(x * 50) + 60, 2)), c)
        studs_ = [(x, .408 + np.sin(t) * HL * 1.062, -np.cos(t) * R * 1.062) for t in np.linspace(.22, np.pi - .22, 9)]; I_(back(add([ball(.0115, .0115, .0115, 10).move(*p) for p in studs_])), .3)
    [band(x, .070) for x in (-.40, .40)]; [band(s_ * (W - .022), .052) for s_ in (-1, 1)]
    I_(back(box(-W - .004, W + .004, .402, .424, -R * 1.03 - .010, -R * 1.03 + .004, .004, (16, 1, 1), .003, 9))); I_(box(-W - .004, W + .004, .378, .400, -D - .030, -D - .018, .004, (16, 1, 1), .003, 10))                # the rim where they meet
    if not open_:
        I_(roughen(add([box(-.040, .040, .395, .520, -R * 1.03 - .018, -R * 1.03 - .006, .004), box(-.040, .040, .250, .410, -D - .046, -D - .034, .004)]), .002, 30, 4, 2), .7); I_(tube(smooth_path(A([(-.030, .300, -D - .040), (-.030, .285, -D - .072), (.030, .285, -D - .072), (.030, .300, -D - .040)]), 4), .0075, 8), .6)
        pl = lambda m: m.rot('z', -5).move(.004, .165, -D - .078); I_(pl(roughen(plate(A([(-.062, .0), (-.050, -.016), (.050, -.016), (.062, .0), (.062, .074), (.050, .088), (-.050, .088), (-.062, .074)]), .034, .007), .0022, 26, 6, 2)), .85); I_(pl(tube(smooth_path(A([(-.036, .084, .017), (-.036, .135, .017), (0, .162, .017), (.036, .135, .017), (.036, .084, .017)]), 5), .0090, 9)), .6); b.paint(pl(add([lathe([(.0001, 0), (.0105, 0), (.0105, .003), (.0001, .003)], 16).rot('x', 90).move(0, .046, -.001), plate(A([(-.0045, .012), (.0045, .012), (.0025, .044), (-.0025, .044)]), .003, .0004).move(0, 0, -.003)])), '#0c0a0a', ink=.3)
    else:
        I_(roughen(box(-.040, .040, .250, .372, -D - .046, -D - .034, .004), .002, 30, 4, 2), .55); studs([(x, y, -D - .047) for x in (-.026, .026) for y in (.264, .356)]); I_(tube(smooth_path(A([(-.022, .300, -D - .044), (-.022, .290, -D - .078), (.022, .290, -D - .078), (.022, .300, -D - .044)]), 4), .0075, 8), .4)      # the staple on its plate, and the lock still hanging in it, its bow sprung
        pl = lambda m: m.scale(.80).rot('z', -9).move(.012, .152, -D - .082); I_(pl(roughen(plate(A([(-.062, .0), (-.050, -.016), (.050, -.016), (.062, .0), (.062, .074), (.050, .088), (-.050, .088), (-.062, .074)]), .034, .007), .0022, 26, 6, 2)), .85); I_(pl(tube(smooth_path(A([(-.036, .084, .017), (-.036, .150, .017), (-.004, .182, .017), (.030, .160, .012), (.040, .124, .002)]), 5), .0100, 9)), .4); b.paint(pl(add([lathe([(.0001, 0), (.0105, 0), (.0105, .003), (.0001, .003)], 16).rot('x', 90).move(0, .046, -.001), plate(A([(-.0045, .012), (.0045, .012), (.0025, .044), (-.0025, .044)]), .003, .0004).move(0, 0, -.003)])), '#0c0a0a', ink=.3)
        I_(back(roughen(add([box(-.036, .036, .402, .520, -R * 1.03 - .018, -R * 1.03 - .006, .004)]), .002, 30, 4, 2)), .6)                                       # the hasp, gone up with the lid
        I_(tube(A([(-W + .03, .412, D - .030), (W - .03, .412, D - .030)]), .0095, 9), .3); [I_(tube(A([(x - .055, .412, D - .030), (x + .055, .412, D - .030)]), .0165, 10), .45) for x in (-.40, 0., .40)]                   # the rod the lid turns on, its three knuckles
        for x in (-.40, .0, .40):                                                                                            # and the straps that go up inside the lid from them
            T_ = np.linspace(np.pi * .985, np.pi * .52, 16); P = A([arc(t) for t in T_]) * .885; u_ = np.linspace(0, 1, 16); m = grid(lambda u, v: (x + (v - .5) * .050, np.interp(u, u_, P[:, 1]) + .408, np.interp(u, u_, P[:, 0])), 20, 2); I_(back(roughen(thick(m, .010), .002, 26, int(x * 50) + 90, 2)), .5); I_(back(add([ball(.0105, .0105, .0105, 10).move(x, .408 + np.sin(t) * HL * .862, -np.cos(t) * R * .862) for t in np.linspace(np.pi * .93, np.pi * .58, 4)])), .3)
        def chain_(p, q, sag, n):
            t = np.linspace(0, 1, n + 1); P = A(p) + (A(q) - A(p)) * t[:, None]; P[:, 1] -= sag * 4 * t * (1 - t); o = []; c_ = np.linspace(0, 2 * np.pi, 15)[:-1]; l = np.linalg.norm(np.diff(P, axis=0), axis=1).mean() * 1.42
            for k in range(n):
                d = P[k + 1] - P[k]; d /= np.linalg.norm(d); s = np.cross(d, (1., .05, .1)); s /= np.linalg.norm(s); s2 = np.cross(d, s); u = s if k % 2 else s2; L_ = np.clip(np.cos(c_) * 1.5, -1, 1)[:, None] * l * .36 * d + np.cos(c_)[:, None] * l * .10 * d + np.sin(c_)[:, None] * l * .27 * u; m = tube((P[k] + P[k + 1]) / 2 + L_, l * .085, 7, closed=True); m.T = m.V.copy(); o.append(m)
            return add(o)
        for s_ in (-1, 1): I_(chain_((s_ * (W - .035), .392, .02), tuple(back(Mesh(A([[s_ * (W - .060), .408 + HL * .70, -R * .50]]), np.zeros((0, 3), int))).V[0]), .030, 11), .25)                                        # a chain at each side holds the lid
        bed = lambda x, z: .352 - .060 * np.exp(-((x - .05) / .30) ** 2 - ((z + .02) / .20) ** 2) + .018 * np.abs(np.sin(x * 9 + 2.4 * np.sin(z * 5) + 1)) ** .6 + .010 * np.sin(z * 15 + x * 17) + .030 * np.clip(np.abs(x) / W - .6, 0, 1); b.cloth(grid(lambda u, v: ((u - .5) * 2 * (W - .025), bed((u - .5) * 2 * (W - .025), (v - .5) * 2 * (D - .025)), (v - .5) * 2 * (D - .025)), 70, 44), ('#6c2f2c', '#341515'), 420, .3)      # the old red blanket it was bedded in, a hollow pressed into it (sacking read as sand)
        hm = lambda u, v: ((u - .5) * .62 - .16 + .012 * np.sin(v * 5 + u * 9), np.interp(v, [0, .22, .38, 1], [.395, .416, .404, .250]) + .006 * np.sin(u * 25) * v - .020 * v * np.sin(u * 7 + 1), np.interp(v, [0, .22, .38, 1], [-D + .06, -D - .004, -D - .036, -D - .045]) - .009 * (1 + np.sin(u * 27 + v)) * v); g_ = grid(hm, 50, 16); g2_ = g_.copy(); g2_.F = g2_.F[:, ::-1]; g2_.V = g2_.V + (0, 0, .004); b.cloth(add([g_, g2_]), ('#6c2f2c', '#341515'), 420, .3)      # and a corner of it hangs out over the front
        uu = np.linspace(0, 1, 60); b.cord(tube(np.stack(hm(uu, 0 * uu + .93), 1) + (0, 0, -.004), .0030, 5), ('#b9a06a', '#6e5a34'))
        if full:
            h_ = lambda x, z: bed(x, z) + .105 * np.exp(-((x - .05) / .19) ** 2 - ((z + .0) / .15) ** 2)
            for i in range(330):                                                                                                     # the gold, a few handfuls, every coin its own
                x, z = .05 + r.normal() * .150, -.02 + r.normal() * .105; x, z = np.clip(x, -W + .06, W - .06), np.clip(z, -D + .05, D - .06); k = r.uniform(.0215, .0270); b.brass(lathe([(.0001, 0), (k, 0), (k * 1.02, .0022), (k, .0044), (k * .80, .0044), (k * .78, .0034), (.0001, .0034)], 16).rot('x', r.normal() * 18 - 14).rot('z', r.normal() * 16).move(x, h_(x, z) + r.uniform(.002, .012), z), 0, (('#f0c258', '#96702a'), ('#dfae48', '#845e22'), ('#f6d68a', '#a88238'))[int(r.choice(3, p=[.5, .33, .17]))])
    turn(b, lambda m: m.scale(K_)); b.laid_from = len(b.parts); W *= K_; D *= K_; q = rng(9)
    # the hollow in the wall: a stub of it at each side, its back, and what fell
    def stub(x0, x1, z0, z1, hs, seed):
        y = .0
        for k, h in enumerate(hs): cut_ = .05 * k * (seed % 2); courses(b, x0 + (cut_ if x0 < 0 else 0), x1 - (cut_ if x0 > 0 else 0), z0, z1, (h,), seed * 7 + k, y, wide=(.09, .19)); y += h
    stub(-.86, -W - .075, .06, .46, (.115, .105, .120, .100, .110), 3); stub(W + .070, .84, .08, .46, (.110, .120, .095), 5); stub(-W - .07, W + .07, .56, .68, (.115, .105, .120, .100), 8); b.wood(roughen(box(-.44, .44, -.044, .044, -.05, .05, .012, (14, 2, 2), .010, 4), .006, 12, 8, 3).rot('z', 31).rot('y', 20).move(.60, .25, .06), ('#5d4630', '#36271a'), 2.2, .7)                        # its lintel, come down
    H_ = lambda x, z: .30 * np.exp(-((x + W + .20) / .16) ** 2 - ((z - .02) / .24) ** 2) + .17 * np.exp(-((x - W - .22) / .15) ** 2 - ((z - .0) / .20) ** 2)
    for i in range(120):
        L_ = i % 3 < 2; x = (-W - .20 if L_ else W + .22) + q.normal() * .125; z = q.normal() * .17 - .03; k = q.uniform(.038, .105) * (1 if i % 4 else .55); x = min(x, -W - .015 - k) if L_ else max(x, W + .015 + k); b.stone(rock(k, 100 + i).move(x, max(k * .42, H_(x, z) - k * .25), z), GREY[i % 4])
    for i in range(15): k = q.uniform(.014, .034); b.stone(rock(k, 300 + i).move(q.uniform(-W - .3, W + .3), k * .45, -D - q.uniform(.06, .22)), GREY[i % 4])
    f = lambda m: m.rot('y', 7).move(CX_, 0, CZ); cam = tc.Cam(**FAR); p = f(Mesh(A([[.0, .40 * K_, -D - .03], [0, .36 * K_, 0.]]), np.zeros((0, 3), int))).V; MARKS['chest'] = dict(seam=[float(v) for v in cam.stage(p[0])], mouth=[float(v) for v in cam.stage(p[1])]); return turn(b, f)


def at_steps(P, s):
    """points along a line, one every s metres"""
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); q = np.arange(0, L[-1], s); return np.stack([np.interp(q, L, P[:, i]) for i in range(3)], 1)


def bar():
    """the iron bar that opens it: its claw in the seam, the rest toward us and to the left"""
    b = kit.B(); P = smooth_path(A([(.016, -.004, .012), (-.010, .004, -.018), (-.060, .0, -.050), (-.34, -.085, -.16), (-.66, -.185, -.28)]), 7); b.iron(tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .04, .10, 1], [.004, .011, .0145, .0150]), 8), .35); p = A(MARKS_CHEST()); return turn(b, lambda m: m.scale(K_).rot('y', 7).move(*p))
def MARKS_CHEST(): return Mesh(A([[-.16, .404, -.395]]) * K_, np.zeros((0, 3), int)).rot('y', 7).move(CX_, 0, CZ).V[0]


def go():
    """the way on, as on the church's table: a red ribbon with its two ends cut to a swallow's tail, sewn along both edges in gold; it lies over the near edge of the blanket, turned a little to the eye"""
    b = kit.B(); W, D = .47, .085; O = [(-W, -D), (W, -D), (W - .050, 0), (W, D), (-W, D), (-W + .050, 0)]; P = tk.ragged(O, .012, .0010, 77); rise = lambda u, v: .0045 * (1 + np.sin(u * 17 + 1)) * np.clip(np.abs(u) / W - .55, 0, 1) * 2 + .0024 * np.sin(u * 9 + v * 14) + .0024
    b.cloth(tk.sheet(P, .001, .0030, rise, .010, 4, .001), ('#8e2a22', '#541512'), 620, .06, shine=.14)
    for s in (-1, 1): b.cord(tk.stitches(A([(-W + .065, s * D * .80), (W - .065, s * D * .80)]), .0070, .016, .009, .0017, rise=rise), ('#d8ac48', '#7e5c22'))
    f = lambda m: m.rot('x', -26).move(0, .052, 1.86); a, e = W * .84, D * .74; TAB['go'] = f(Mesh(A([[-a, .010, e], [a, .010, e], [a, .010, -e], [-a, .010, -e]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)


def purse():
    """the company's purse set down on the blanket: a leather bag, its neck slack, gold looking out of it, two coins before it"""
    b = kit.B(); f = lambda p: smin(s_ell(p, (0, .048, 0), (.082, .052, .070)), smax(np.abs(s_cap(p, (0, .088, 0), (.004, .128, -.006), .040, .052)) - .0035, np.maximum(p[..., 1] - .124, .078 - p[..., 1]), .004), .016) + .0042 * np.sin(np.arctan2(p[..., 2], p[..., 0]) * 12) * np.clip((p[..., 1] - .045) * 16, 0, 1)
    b.leather(kit.surfy(lambda p: kit.smax(f(p), -p[..., 1] + .0006, .002), (-.10, -.002, -.09), (.10, .135, .09), .0032, 1), ('#a8764a', '#6b4526')); t = np.linspace(0, 6.283, 40); b.cord(tube(np.stack([np.cos(t) * .0455, .092 + .002 * np.sin(t * 3), np.sin(t) * .0455], 1), .0042, 7), ('#d2bd86', '#8a7446')); b.cord(tube(smooth_path(A([(.030, .092, -.036), (.062, .070, -.060), (.078, .030, -.082), (.100, .006, -.088)]), 5), .0036, 6), ('#d2bd86', '#8a7446'))
    r = rng(6); c = lambda m, *p: m.rot('x', r.normal() * 16 - 14).rot('z', r.normal() * 14).move(*p); d = lambda: lathe([(.0001, 0), (.0195, 0), (.0200, .0022), (.0195, .0044), (.016, .0046), (.015, .0038), (.0001, .0038)], 24, wear=.0006)
    for k in range(11): q = r.uniform(0, 6.28); s = r.uniform(0, .030); b.brass(c(d(), np.cos(q) * s, .110 + r.uniform(0, .012), np.sin(q) * s - .004), 0, ('#dcae49', '#835f22'))
    for x, z, q in ((-.085, -.085, 0), (-.050, -.105, 5)): b.brass(d().rot('z', q).move(x, .0 + .003 * (q > 0), z), 0, ('#d2a545', '#7e5c22'))
    return turn(b, lambda m: m.scale(1.25).move(1.22, .014, 2.62))


def coins():
    """a handful of gold out of the box, as it was set down"""
    b = kit.B(); r = rng(41)
    for i, (x, z, n) in enumerate(((-.040, .030, 6), (.022, .038, 4), (.060, -.006, 7), (.005, -.016, 3), (-.072, -.030, 2), (-.010, -.060, 1), (.100, -.050, 1), (.050, -.072, 1), (-.110, .012, 1))):
        for k in range(n): c = lambda m: m.rot('z', r.normal() * 1.2 + (16 if n == 1 and i % 2 else 0)).move(x + r.normal() * .0022, k * .0062 + (.005 if n == 1 and i % 2 else 0), z + r.normal() * .0022); q = ('#d2a545', '#7e5c22') if (i + k) % 4 else ('#c4963a', '#6c4c1c'); b.brass(c(lathe([(.0001, 0), (.0265, 0), (.0272, .0028), (.0265, .0056), (.0225, .0058), (.0215, .0048), (.0001, .0048)], 30, wear=.0009, seed=i * 9 + k)), 0, q)
        b.brass(add([box(-.0026, .0026, 0, .0014, -.012, .012, .0004), box(-.0085, .0085, 0, .0014, -.0026, .0026, .0004)]).rot('y', 37 * i).rot('z', 16 if n == 1 and i % 2 else 0).move(x, n * .0062 + (.0050 if n == 1 and i % 2 else 0) - .0008, z), 0, ('#e6c063', '#8f6b2a'))
    return turn(b, lambda m: m.scale(1.30).move(0, .014, 2.40))


def rune(k):
    """one of the smithy's eight stones (tools/art/items3d/runes.py), stood against its own wrapping so that its mark is seen"""
    import runes; b = kit.B(); kit.MODELS['r_' + k]['f'](b); turn(b, lambda m: m.scale(1.9).rot('x', -34).move(0, .128 * (1.0 if k != 'haste' else .86), .0)); o = kit.B()
    o.cloth(tk.sheet(tk.ragged([(-.20, -.13), (.19, -.14), (.20, .16), (-.18, .15)], .014, .003, 6), .001, .003, lambda p, q: .010 * (1 + np.sin(p * 26 + q * 17)) * np.clip(np.hypot(p, q) * 6, 0, 1) + .085 * np.exp(-(p / .15) ** 2 - ((q - .085) / .070) ** 2), .008, 3, .004), ('#6e5a44', '#3f3226'), 620, .3); o.parts += b.parts; return turn(o, lambda m: m.move(0, .014, 2.40))


def wick():
    """one flame, for every candle of the shrine: its foot at the middle below"""
    b = kit.B(); b.flame((0, 0, 0), .060, seed=5, wick=False); return turn(b, lambda m: m.move(0, .30, 3.55))


N1 = [[SX - .15, .62, SZ - .20], '#ffb262', .62, .05, 2.6]; N2 = [[SX + .16, .60, SZ - .20], '#ffb262', .55, .05, 2.6]; N3 = [[SX, .70, SZ - .34], '#ffbe78', .40, .10, 1.2]; AMB = [.062, .068, .078]
LIT, ALL = near(*[[l[0], l[1], l[2] * .72, l[3], l[4]] for l in (N1, N2, N3)], amb=AMB), near(*[[l[0], l[1], l[2] * 1.45, l[3], l[4]] for l in (N1, N2, N3)], amb=AMB); PLAIN = near([[-.9, 1.5, 2.3], '#ffe2c0', .62, .12, .5], amb=AMB); GOLD = near([[-.9, 1.5, 2.3], '#ffe2c0', .62, .12, .5], [[CX_ + .22, .80, CZ - .24], '#ffe0a0', .55, .10, 2.4], amb=AMB)
T = dict(shrine=(LIT, shrine), shrine_lit=(ALL, lambda: shrine(True)), font=(PLAIN, font), font_red=(PLAIN, lambda: font('red')), font_eyes=(PLAIN, lambda: font('eyes')), chest=(PLAIN, chest), chest_open=(GOLD, lambda: chest(True)), chest_bare=(PLAIN, lambda: chest(True, False)), bar=(PLAIN, bar), bowl=(PLAIN, bowl), wick=(LAMP, wick))
T.update({'ask_%d' % i: (LAMP, lambda i=i: ask(i)) for i in range(5)}); T.update({'card_%d' % i: (LAMP, lambda i=i: card(i)) for i in range(3)}); T['go'] = (LAMP, go); T['coins'] = (LAMP, coins); T['purse'] = (LAMP, purse); T['won'] = (LAMP, lambda: card(3, 1.12, .235, 0., 1.87)); T['wons'] = (LAMP, lambda: card(4, .80, .235, 0., 1.87)); T.update({'r_' + k: (LAMP, lambda k=k: rune(k)) for k in ('iron', 'blood', 'wrath', 'eye', 'salt', 'ward', 'thorn', 'haste')})
WAY = near([[-.46, .36, 4.02], '#ffb262', .42, .05, 3.2], [[.44, .32, 4.02], '#ffb262', .26, .05, 3.2], amb=AMB); T['waystone'] = (WAY, MT.waystone)
for n_ in ('shrine', 'font', 'chest', 'chest_bare', 'waystone'): T.update({n_ + '_' + k: (T[n_][0], (lambda f=T[n_][1], k=k: wear(f(), k)), n_) for k in WEAR})      # a cover of its own for each: only what it changes, laid over the thing in any state
SAME = dict(shrine_lit='shrine', font_red='font', font_eyes='font', chest_open='chest', chest_bare='chest')


def over(n, im, at, px):
    """only the cover itself, with its own line round it, to be laid over the bare thing: found by drawing it once more in a colour nothing here has"""
    J, f = T[n][:2]; b = f(); m, k, c1, c2, p, o = b.parts[-1]; b.parts[-1] = (m, k, '#ff00ff', '#ff00ff', p, o); i2 = shoot.quiet(shoot.shoot, J, b, at, px)[0]; d = np.abs(im[..., :3].astype(int) - i2[..., :3]).max(-1) > 22
    m = cv2.dilate(d.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)) if px >= 1.8 else np.ones((3, 3), np.uint8)).astype(np.float32); o = im.copy(); o[..., 3] = (im[..., 3] * cv2.GaussianBlur(m, (0, 0), .5)).astype(np.uint8); return o


def cast(sh, w, sp):
    """the thing stands on open ground: round its foot the ground is dark, and away from the lantern at its right its shadow falls to the left and toward us (the flat lamp of the picture leaves it only under the thing itself)"""
    pad = int(70 * sp); f = 1 - np.pad(sh[..., 0], pad, constant_values=255) / 255.; f = np.where(f > .25, f, 0).astype(np.float32); f /= max(f.max(), .01); o = f * .80
    for k, (sx, sy, a) in ((7, (-3, 2, .62)), (17, (-14, 3, .50)), (34, (-34, 5, .38))): q = cv2.GaussianBlur(f, (0, 0), k * sp, sigmaY=k * sp * .34); q = cv2.warpAffine(q, np.float32([[1, 0, sx * sp], [0, 1, sy * sp]]), q.shape[::-1]); o = np.maximum(o, 0) + a * q * (1 - o)
    e = np.minimum.outer(np.minimum(np.arange(o.shape[0]), np.arange(o.shape[0])[::-1]), np.full(o.shape[1], 1e9)); e = np.minimum(e, np.minimum(np.arange(o.shape[1]), np.arange(o.shape[1])[::-1])[None]); o *= np.clip(e / (12 * sp), 0, 1); r = ((1 - np.clip(o, 0, .9)) * 255).astype(np.uint8); w['so'] = [round(v - 70, 2) for v in w['so']]; w['sw'] = [round(v + 140, 2) for v in w['sw']]; return np.dstack([r, r, 0 * r + 255])


def one(a):
    out, n, px = a; J, f = T[n][:2]; b = f(); V = np.concatenate([p[0].V for p in b.parts]); at = {'sh': (SX, 0, SZ), 'fo': (FX, 0, FZ), 'ch': (CX_, 0, CZ), 'wi': (0, .30, 3.55), 'ba': tuple(MARKS_CHEST()), 'bo': (FX, 0, FZ), 'wa': (0, 0, 4.42)}.get(n[:2], (float(V[:, 0].mean()), .012, float(V[:, 2].mean()))) if n[:2] != 'wo' else (0., .012, float(V[:, 2].mean()))
    s = tc.Cam(**FAR).stage(A(at, float)); pl = dict(at=[float(s[0]), float(s[1])], y=float(at[1]), ground=['cloth', '#5a4635', '#3b2c20', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, b, pl, px)
    if len(T[n]) > 2: im = over(n, im, pl, px)
    k = 5 if n[:3] in ('ask', 'go', 'coi', 'pur') or n[:2] == 'r_' else 9; sh = np.clip(cv2.GaussianBlur(cv2.medianBlur(sh, k), (0, 0), k * .6).astype(float) / .90, 0, 255).astype(np.uint8)
    if n[:2] in ('sh', 'fo', 'ch', 'wa'): sh = cast(sh, w, px / 2)
    Image.fromarray(im).save(os.path.join(out, n + '.png')); Image.fromarray(sh).save(os.path.join(out, n + '_s.png')); w['at'] = pl['at']; w['m'] = [float(v) for v in at]; w['face'] = TAB.get(n); w['marks'] = MARKS.get(SAME.get(n, n if len(T[n]) < 3 else '')); return n, w


def ship(src, names):
    D = os.path.join(ROOT, 'assets/art/ui/stop'); os.makedirs(D, exist_ok=True); T_ = json.load(open(os.path.join(src, 'things.json'))); f = os.path.join(D, 'things.json'); O = json.load(open(f)) if os.path.exists(f) else {}
    for n in names: Image.open(os.path.join(src, n + '.png')).save(os.path.join(D, n + '.webp'), quality=92, method=6); Image.open(os.path.join(src, n + '_s.png')).convert('RGB').save(os.path.join(D, n + '_s.webp'), quality=90, method=6); O[n] = {k: v for k, v in T_[n].items() if v is not None}
    json.dump(O, open(f, 'w'), separators=(',', ':'))


if __name__ == '__main__':
    av = sys.argv[1:]; px = float(av.pop(av.index('--px') + 1)) if '--px' in av else 3.2; out = av[0]; os.makedirs(out, exist_ok=True); ns = [a for a in av[1:] if a[:2] != '--'] or list(T); f = os.path.join(out, 'things.json'); D = json.load(open(f)) if os.path.exists(f) else {}
    with get_context('spawn').Pool(min(4, len(ns))) as p:
        for n, w in p.imap_unordered(one, [(out, n, px) for n in ns]): D[n] = w; print(n, w['w'], flush=True); json.dump(D, open(f, 'w'), indent=1)
    if '--ship' in av: ship(out, ns)
