"""The things of the menus' mockups that lie in the camp's and the floor's own scenes (2026-12-30, handover/immersive_menus.md): the waystone with its lantern before it, a vow, the knife that strikes a card,
the hammer that makes one better, and what three talents look like as things.
    python3 menus_things.py <out dir> [name ...]       writes <name>.png (clear ground), <name>_s.png (red: the light left on the ground) and things.json {name: {at, o, w, so, sw}} in stage px (shoot.py)"""
import json, os, sys
from multiprocessing import get_context
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..')); sys.path[:0] = [HERE, os.path.join(ROOT, 'tools/art/items3d')]
from geo import *
import geo, table_cam as tc, kit, shoot, menus_mock as mm, room_church as RC
from kit import split
A = np.array
FAR = dict(cx=0.0, cz=0.0, E=1.30, HZ=395.0, FL=1150.0, th=0.0, ph=.25); NEAR = dict(cx=0.0, cz=2.12, E=1.4256, HZ=500.0, FL=1400.0, th=0.0, ph=1.10)
MID = (0.0, 2.87)            # what the near eye looks at: x, z
LAMP = dict(camera=FAR, light=dict(lamps=[[[-.3, 1.25, 1.5], '#ffcf9a', .95, .10, .5], [[0, .34, 3.86], '#ffa254', 1.35, .05, .8], [[-1.6, 2.6, 2.2], '#9fb8c8', .95, .30, .3], [[0, 1.9, 2.4], '#ffc48a', .55, .15, .4]], amb=[.045, .055, .065], expo=1.35, vig=0.0, focus=[0, 0]))
OVER = dict(camera=NEAR, light=dict(lamps=[[[-.5, 1.6, 3.95], '#ffb068', 2.6, .10, .50], [[.7, 1.8, 2.4], '#ffd0a0', .85, .20, .4]], amb=[.07, .07, .075], expo=1.32, vig=0.0, focus=[0, 0]))


def waystone():
    """a standing stone with a rounded head, older than the abbey: a door cut in its face, the signs of the worlds behind them round it, a tally below; wax on its shoulders"""
    b = kit.B(); w, h, d = .56, 1.22, .20; z = 4.42; n = 26; a = np.linspace(0, np.pi, n); top = np.stack([np.cos(a) * w / 2 * (1 + .03 * np.sin(a * 3)), h - w / 2 * .82 + np.sin(a) * w / 2 * .82], 1); O = np.concatenate([[(-w / 2 - .035, -.03), (w / 2 + .045, -.03)], [(w / 2 + .030, .26), (w / 2 + .012, .5), (w / 2 - .006, .72)], top + np.stack([.016 * np.sin(a * 5 + 1), .020 * np.sin(a * 4) - .035 * np.exp(-((a - .75) / .16) ** 2)], 1), [(-w / 2 + .010, .62), (-w / 2 - .018, .40), (-w / 2 - .020, .2)]])
    dr = np.concatenate([[(-.085, .52), (.085, .52)], np.stack([np.cos(a) * .085, .76 + np.sin(a) * .10], 1)]); m = plate(O, d, .020, [dr]); m = roughen(geo.subdivide(m, .035) if hasattr(geo, 'subdivide') else m, .007, 7, 3, 3) or m
    f = lambda q: q.rot('y', 5).move(0, 0, z); b.stone(f(m), ('#7f8480', '#575c5c'))
    fr = 0.; cut = lambda P, c='#1c1d20', y=.008: b.paint(f(plate(A(P, float), .003, .0004).move(0, 0, -fr - y)), c, ink=.5)
    arch = lambda k: np.concatenate([[(-.085 - k, .52 - k), (.085 + k, .52 - k)], np.stack([np.cos(a) * (.085 + k), .76 + np.sin(a) * (.10 + k)], 1)])
    b.stone(f(plate(arch(.030), .022, .005, [arch(.004)]).move(0, 0, -fr - .012)), ('#8c918c', '#62686a')); b.wood(f(add([plate(A([(x, .515), (x + .040, .515), (x + .040, .87), (x, .87)], float), .02, .004).move(0, 0, .085) for x in (-.086, -.043, .003, .046)])), ('#4a3626', '#2c1f16'), 2.0, .3); b.iron(f(add([box(-.085, .085, y, y + .016, .078, .086, .002) for y in (.58, .74)])), .3); b.glow(f(plate(A([(-.0035, .52), (.0035, .52), (.0035, .86), (-.0035, .86)]), .004, .0003).move(0, 0, .083)), '#ffb45c', 1.3, ink=.2)
    for i, (k, on) in enumerate((('drowned', 1), ('mire', 1), ('rime', 1), ('foundry', 0), ('hive', 0))):        # the signs of the worlds behind them are gilt, those to come only cut
        t = np.radians(200 - i * 55); p = (np.cos(t) * .198, .735 + np.sin(t) * .285); E = RC.EMB.get(k) or list(RC.EMB.values())[i]; q = add([plate(A(e, float) * .040, .004, .0006) for e in E]).move(p[0], p[1], -fr - .009); (b.brass(f(q), 0) if on else b.paint(f(q), '#3c4042', ink=.4))
    for i in range(26):                                                                  # a stroke for every room
        x = -.150 + (i % 13) * .0245 + (.006 if i % 5 == 4 else 0); y = .43 - .062 * (i // 13); cut([(x - .003, y - .020), (x + .003, y - .021), (x + .004, y + .019), (x - .002, y + .021)], y=.009)
    for P, r_ in (([(.19, 1.02), (.150, .93), (.165, .86), (.135, .80)], .0026), ([(-.27, .30), (-.19, .27), (-.12, .29), (-.05, .24), (.03, .25)], .0030), ([(.28, .22), (.21, .18), (.17, .11)], .0026)): b.paint(f(tube(smooth_path([(x, y, -fr - .006) for x, y in P], 5), r_, 5)), '#26282a', ink=.2)
    r = rng(14)
    for i in range(90):                                                                  # moss at its foot and in the lee of its shoulder
        x, y = (r.uniform(-.30, .30), abs(r.normal()) * .055) if i < 62 else (-.215 + r.normal() * .022, .98 + r.normal() * .06); q = r.uniform(.008, .022); b.add(f(ball(q, q * .7, q * .4, 8, .002, i).move(x, y + .01, -fr - .004)), 'plain', ('#59653e', '#4a5636', '#6b7348')[i % 3], None, (0, 0, 0), shine=.02, ink=.35)
    r = rng(4)
    yt = lambda x: float(max(q[1] for q in top if abs(q[0] - x) < .035)) - .010
    for x, y, zz, hh in ((-.150, yt(-.150), .07, .060), (-.085, yt(-.085), .11, .038)): b.wax(f(lathe([(.0001, 0), (.021, 0), (.019, hh * .5), (.017, hh), (.0001, hh)], 16, wear=.002, seed=int(hh * 900)).move(x, y, zz)), '#cbb98e', y + hh, .6); b.flame(tuple(f(Mesh(A([[x, y + hh + .004, zz]]), np.zeros((0, 3), int))).V[0]), .045)
    for i in range(9): q = r.uniform(.03, .07); x = r.uniform(-.36, .36); b.stone(roughen(ball(q, q * .6, q * .8, 14, .004, i, .3), .006, 14, i, 2).move(x, q * .3, z - .13 - r.uniform(0, .06) + abs(x) * .2), ('#6c706e', '#4a4e4e'))
    return b


def knife_b(k=1.0):
    """a strong plain knife: point at (0, 0, 0), standing on it; its flat side toward us"""
    b = kit.B(); L = .235; P = [(.0035, 0), (.0062, .016), (.0110, .046), (.0160, .088), (.0190, .130), (.0195, L), (-.0125, L), (-.0125, .118), (-.0098, .078), (-.0058, .040), (-.0008, .012)]; bl = plate(A(P, float), .0056, .0024); bl.T = bl.V.copy(); b.steel(bl, .06, ('#c4cad6', '#7a4a2c'), shine=1.2); b.dark(plate(A([(.0125, .096), (.0145, .130), (.0150, L - .006), (.0095, L - .006), (.0088, .104)], float), .0064, .0006), ('#8d94a2', '#6a7080'))
    b.brass(box(-.034, .038, L, L + .013, -.0105, .0105, .003), .1); H = np.linspace(L + .013, L + .150, 16); b.wood(tube(np.stack([.003 + 0 * H, H, 0 * H], 1), np.interp(H, [H[0], H[3], H[8], H[-1]], [.0125, .0150, .0165, .0140]), 16), ('#6e4222', '#3e2412'), 2.4, .5); b.cord(add([ringy_((.003, y, 0), .0168, .0022) for y in np.arange(L + .045, L + .105, .0050)]), ('#5c4a30', '#3a2e1e')); b.brass(ball(.0185, .014, .0185, 18).move(.003, L + .160, 0), .1); return b
def ringy_(c, r, th): return tube([(c[0] + np.cos(t) * r, c[1], c[2] + np.sin(t) * r) for t in np.linspace(0, 6.283, 20)], th, 6)
def turn(b, f):
    for m, *_ in b.parts: f(m)
    return b
def knife(sunk=.020, cut=True, lean=(-24, 34)):
    b = knife_b(); turn(b, lambda m: m.move(0, -sunk, 0)); turn(b, lambda m: m.rot('z', lean[0]).rot('x', lean[1]))
    V = np.concatenate([p[0].V for p in b.parts]); s = 1 if V[:, 2].max() > -V[:, 2].min() else -1
    if s < 0: turn(b, lambda m: m.rot('x', -2 * lean[1]))
    if cut: b.parts = [(split(m, lambda V: V[..., 1])[1] if m.V[:, 1].min() < 0 else m, *q) for m, *q in b.parts]; b.parts = [p for p in b.parts if len(p[0].V)]
    return turn(b, lambda m: m.move(MID[0], .012, MID[1]))


def hammer(an):
    """the smith's hammer about its grip: an 0 lies on the card, more: raised"""
    b = kit.B(); L = .40; H = np.linspace(-.05, L + .02, 22); b.wood(tube(np.stack([-H, 0 * H + .043, 0 * H], 1), np.interp(H, [H[0], .02, .16, L], [.0175, .0200, .0150, .0150]), 16), ('#9a6a3a', '#5a381c'), 2.6, .5); b.leather(tube(np.stack([-H[1:9], 0 * H[1:9] + .043, 0 * H[1:9]], 1), .0212, 16), ('#4a2c1c', '#2c1810'))
    hd = box(-L - .036, -L + .036, 0, .100, -.034, .034, .010, (5, 7, 5), .0016, 3); b.iron(hd, .12, bright=.4); b.steel(box(-L - .041, -L + .041, -.002, .014, -.039, .039, .005), .05); b.iron(box(-L - .028, -L + .028, .098, .150, -.026, .026, .012, (4, 4, 4), .001, 5), .15, bright=.4); b.dark(box(-L - .006, -L + .006, .030, .056, -.0345, .0345, .001))
    k = 1.28; [setattr(m, 'V', m.V * k) for m, *_ in b.parts]; L *= k; turn(b, lambda m: m.rot('z', -an)); V = b.parts[2][0].V
    if an and V[:, 1].mean() < .05: turn(b, lambda m: m.rot('z', 2 * an))
    return turn(b, lambda m: m.rot('y', 24).move(MID[0] + L * np.cos(np.radians(24)), .012, MID[1] - L * np.sin(np.radians(24)) - .01))


def whet():
    b = kit.B(); b.wood(box(-.150, .150, 0, .022, -.055, .055, .004, (12, 1, 4), .0008, 3), ('#7a5230', '#4a2f1a')); b.stone(box(-.125, .125, .022, .050, -.036, .036, .004, (14, 2, 5), .0008, 4), ('#8b9a92', '#5f6d66'), shine=.35); k = knife_b(); turn(k, lambda m: m.rot('z', 90).rot('x', -84).rot('y', 13)); V = np.concatenate([p[0].V for p in k.parts]); turn(k, lambda m: m.move(-V[:, 0].mean() - .10, .052 - V[:, 1].min(), -V[:, 2].mean())); b.parts += k.parts; return turn(b, lambda m: m.rot('y', 6).move(MID[0], .003, MID[1]))
def rope():
    b = kit.B(); P = [(np.cos(t) * (.112 - .0045 * (t / 6.283) * (k := 1) + .004 * np.sin(t * 3)), .018 + .0245 * (t / 6.283) + .003 * np.sin(t * 5), np.sin(t) * (.100 + .004 * np.cos(t * 2))) for t in np.linspace(0, 6.283 * 3.6, 220)]; P = [(.215, .016, -.095), (.170, .016, -.085), (.135, .017, -.050)] + P; P = A(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.cross(T, (0, 1, 0)); N /= np.linalg.norm(N, axis=1)[:, None]; B_ = np.cross(N, T); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    u = np.linspace(0, s[-1], 1500); I = lambda Q: np.stack([np.interp(u, s, Q[:, i]) for i in range(3)], 1); P, N, B_ = I(P), I(N), I(B_)
    for i in range(3): p = u / .058 * 6.283 + i * 2.094; b.cord(tube(P + N * (np.cos(p) * .0088)[:, None] + B_ * (np.sin(p) * .0088)[:, None], .0098, 7), (('#a08a5c', '#6b5836'), ('#94804f', '#605032'), ('#a99466', '#70603c'))[i])
    return turn(b, lambda m: m.rot('y', -12).move(MID[0], .003, MID[1]))
def book():
    b = kit.B(); W, D, T = .150, .205, .030; b.leather(add([box(s * .004 if s > 0 else -W - .008, W + .008 if s > 0 else -.004, 0, .006, -D / 2 - .007, D / 2 + .007, .002) for s in (-1, 1)]), ('#6a3222', '#3c1a12'))
    for s in (-1, 1):
        y = lambda u: .006 + T * (.62 + .38 * np.sin(np.clip(u * 1.25 + .10, 0, 1) * np.pi)) * (1 - .30 * u); f = lambda u, v: (s * (.002 + u * W), y(u), (v - .5) * D); g = grid(f, 26, 4); g.F = g.F if s > 0 else g.F[:, ::-1]; e = np.linspace(0, 1, 26); O = np.concatenate([np.stack([s * (.002 + e * W), y(e)], 1), [(s * (.002 + W), .006), (s * .002, .006)]]); O = O if s < 0 else O[::-1]; pg = plate(O, D, .0008).move(0, 0, -D / 2); b.add(pg, 'sheet', '#d9caa0', '#a8946a', (0, 0, 0, .3), shine=.05)
        r = rng(5 + s); L = []
        for k in range(13):
            z = D / 2 - .022 - k * .0132; x1 = .94 if k % 5 != 4 else r.uniform(.4, .7); e = np.linspace(.12, x1 - r.uniform(0, .05), 20)
            if s < 0 and k < 4: e = np.linspace(.12 if k > 9 else .42, .92, 14)
            L.append(tube(np.stack([s * (.002 + e * W), y(e) + .0010, z + .0012 * np.sin(e * 90 + k)], 1), .0011, 4))
        b.paint(add(L), '#4a3a2c', ink=.0)
    q = plate(A(RC.EMB['drowned'][0], float) * .022, .001, .0002).rot('x', 90).move(-.040, .006 + T * .93, D / 2 - .042); b.paint(q, '#9c2f22', ink=.4); b.cloth(tube([(.0, .038, .09), (.004, .040, 0), (.002, .030, -.106), (.012, .006, -.135), (.020, .004, -.165)], .0042, 5), ('#8a2a22', '#541814'))
    return turn(b, lambda m: m.rot('y', 8).move(MID[0], .003, MID[1]))


def vow3(i):
    """a vow: the order's wax on two strips of linen, pressed to a shard of slate that leans on a stone; one stroke in the wax for a light vow, two for a hard one, three for a grievous one, and its wax is darker"""
    b = kit.B(); r = rng(31 + i); w, h = (.105, .115, .125)[i], (.25, .27, .29)[i]; O = A([(-w - .01, 0), (w + .012, 0), (w, h * .55), (w * .72, h * .93), (w * .10, h), (-w * .66, h * .90), (-w * 1.02, h * .60)]) + r.normal(size=(7, 2)) * .005; b.stone(plate(O, .022, .006), ('#5b626c', '#3c4149'))
    c = ('#b0352a', '#8e2520', '#54161a')[i]; R = (.052, .058, .066)[i]; y = h * .62
    for s in (-1, 1): P = [(s * .006, 0), (s * .046, .002), (s * .062, -.115 - .01 * i), (s * .046, -.104), (s * .028, -.122 - .01 * i)]; b.cloth(plate(A(P) + (0, y - .02), .003, .0006).move(0, 0, -.004 - .0015 * (s > 0)), ('#b9a986', '#7c6c50'))
    a = np.linspace(0, 6.283, 48)[:-1]; q = R * (1 + .07 * np.sin(a * 3 + i * 2) + .04 * np.sin(a * 7 + i)); b.wax(plate(np.stack([np.cos(a) * q, np.sin(a) * q + y], 1), .013, .005).move(0, 0, -.016), c, 9, 0, shine=.30); k = np.linspace(0, 6.283, 33)[:-1]; b.wax(tube(np.stack([np.cos(k) * R * .72, np.sin(k) * R * .72 + y, 0 * k - .017], 1), .0030, 6, closed=True), c, 9, 0, shine=.30)
    b.paint(add([plate(A([(x - .0045, y - R * .42), (x + .0045, y - R * .46), (x + .0055, y + R * .44), (x - .0035, y + R * .40)]), .003, .0004).move(0, 0, -.0185) for x in A(((0,), (-.013, .013), (-.021, 0, .021))[i])]), '#2a0a08', ink=.4)
    turn(b, lambda m: m.rot('x', 24 if i < 9 else 0)); V = np.concatenate([p[0].V for p in b.parts])
    if V[V[:, 1] > .15][:, 2].mean() < 0: turn(b, lambda m: m.rot('x', -48))
    b.stone(roughen(ball(.075, .050, .055, 18, .004, i, .3), .006, 14, i, 2).move(.02, .035, .115), ('#6c706e', '#4a4e4e')); return turn(b, lambda m: m.rot('y', (9, -4, 7)[i]).move((-.62, 0, .62)[i], .014, 2.80))
TAB = {}
GX = (-.65, -.01, .52, .76)          # where the gifts lie before the vows
def wax(b, X, Y, R_, seal, z=0.):
    """the order's seal, its face toward -z: a door in a ring, and in the door one stroke for a light vow, two for a hard one, three for a grievous one, whose wax is the darkest"""
    c = ('#b83a2c', '#94241f', '#571419')[seal]; a = np.linspace(0, 6.283, 90)[:-1]; q = R_ * (1 + .055 * np.sin(a * 3 + seal * 2) + .035 * np.sin(a * 7 + seal) + .02 * np.sin(a * 12)); put = lambda m: b.wax(m.move(X, Y, z), c, 9, 0, shine=.22)
    put(plate(np.stack([np.cos(a) * q, np.sin(a) * q], 1), .015, .0065).move(0, 0, -.021)); put(tube([(np.cos(t) * R_ * .74, np.sin(t) * R_ * .74, -.0205) for t in np.linspace(0, 6.283, 41)[:-1]], .0034, 7, closed=True)); [put(ball(.0060, .0085, .0034, 10).move(np.cos(t) * R_ * 1.02, np.sin(t) * R_ * 1.02, -.014)) for t in (3.9, 5.3)]
    t = np.linspace(0, np.pi, 14); w_, h_ = R_ * .72, R_ * 1.02; P = np.concatenate([[(-w_ / 2, -h_ * .45), (w_ / 2, -h_ * .45)], np.stack([np.cos(t) * w_ / 2, h_ * .55 - w_ / 2 + np.sin(t) * w_ / 2], 1)]); put(tube(np.c_[P, np.full(16, -.0212)], .0024, 6, closed=True)); [put(tube([(v, -R_ * .40, -.0214), (v, R_ * .22, -.0214)], .0026, 6)) for v in A(((0,), (-.0085, .0085), (-.0125, 0, .0125))[seal]) * R_ / .066]


VX = (-.80, 0.0, .80)
def writ(i):
    """a vow written out, not yet sworn: a leaf of rag paper that was folded in three and will not lie flat, its lower edge torn, held by the order's wax on two ends of linen"""
    b = kit.B(); r = rng(40 + i); w, d = .70, .55; x, z = VX[i], 2.60; O = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; P = tk.ragged(O, .012, .0022, 50 + i)
    lo = P[:, 1] < -d / 2 + .012; P[lo, 1] += np.abs(geo.fbm(np.stack([P[lo, 0] * 26, 0 * P[lo, 0] + i, 0 * P[lo, 0]], -1), 5 + i, 3)) * .030
    def rise(u, v): f = sum(k * np.exp(-((v - c - .012 * np.sin(u * 5 + i)) / .010) ** 2) for c, k in ((-.088, .0030), (.040, .0032))); e = np.maximum(np.abs(u) / (w / 2), 0) ** 6 * (.022 + .010 * np.sin(v * 9 + i)) + (np.maximum(np.abs(v) / (d / 2), 0) ** 7) * .014; return f + e + .0022 * geo.fbm(np.stack([u * 9, v * 9, 0 * u + i], -1), 8, 3)
    b.add(tk.sheet(P, 0, .0016, rise, .009, 5 + i, .001), 'sheet', '#d9c9a0', '#a48f63', (0, 0, 0, .55), shine=.04)
    for s_, a_, l_ in ((-1, 9, .150), (1, -13, .128)):
        W_ = .0190; m = grid(lambda p, q: ((q - .5) * 2 * W_, .016 + .004 * np.sin(p * 8 + s_) + .002 * (s_ > 0), -p * l_), 18, 6); m = m if True else m; m2 = m.copy(); m2.F = m2.F[:, ::-1]; m2.V = m2.V + (0, .0016, 0); g_ = lambda q: q.rot('y', a_).move(s_ * .014, 0, -d / 2 + .030); b.cloth(add([g_(m), g_(m2)]), ('#cbbb96', '#8b7a5a'), 700, .1); b.cord(g_(add([tube([(q, .017, -l_ + .002), (q + r.normal() * .003, .008, -l_ - r.uniform(.006, .016))], .0009, 4) for q in np.linspace(-W_, W_, 8)])), ('#cbbb96', '#8b7a5a'))
    k = kit.B(); wax(k, 0, 0, (.058, .062, .067)[i], i)
    for q in k.parts: q[0].rot('x', 90); V = q[0].V
    up = np.concatenate([q[0].V for q in k.parts]); s_ = 1 if abs(up[:, 1].max()) > abs(up[:, 1].min()) else -1
    for q in k.parts: (q[0].rot('x', 180) if s_ < 0 else 0); q[0].move(0, .008, -d / 2 + .030)
    f_ = lambda m: m.rot('y', (4, -2, -5)[i]).move(x, .014, z); TAB['vow_%d' % i] = f_(Mesh(A([[-w * .45, .012, d * .43], [w * .45, .012, d * .43], [w * .45, .012, -d * .16], [-w * .45, .012, -d * .16]]), np.zeros((0, 3), int))).V.tolist(); b.parts += k.parts; return turn(b, f_)


def sign():
    """the board that hangs in from above on two chains, as in the church: where we are"""
    b = kit.B(); w, h, x, y, z = .86, .215, -1.45, 1.285, 3.0; b.wood(roughen(box(-w / 2, w / 2, 0, h, 0, .026, .006, (14, 4, 1), .0010, 5), .0012, 30, 3), ('#5c4029', '#38260f'), 2.2, .5); [b.iron(box(s * w * .43 - .012, s * w * .43 + .012, -.004, h + .004, -.004, .030, .002), .3) for s in (-1, 1)]
    for s in (-1, 1): b.iron(chain((s * w * .43, h + .004, .013), (s * w * .43, h + .6, .013), .034, .0045, 0, 3), .3)
    f = lambda m: m.rot('x', -14).move(x, y, z); a = w * .40; TAB['sign'] = f(Mesh(A([[-a, h - .012, -.001], [a, h - .012, -.001], [a, .012, -.001], [-a, .012, -.001]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)


def spread():
    """a hero's own cloth, spread wide, its hem sewn in pale thread, two seams dividing the three steps of the path; at its left a bedroll in straps, for the cards to lean on"""
    b = kit.B(); x0, x1, z0, z1 = -1.24, 1.29, 1.76, 2.56; c = ('#51638f', '#2f3b5a'); P = tk.ragged([(x0 + .05, z0), (x1 + .05, z0), (x1, z1), (x0, z1)], .03, .006, 9)
    fo = lambda u, v: .0045 * (1 + geo.fbm(np.stack([u * 4, v * 6, 0 * u], -1), 4, 3)) + sum(k * np.exp(-((u - a - s_ * (v - 2.15)) / w_) ** 2) * (.4 + .6 * np.abs(np.sin(v * 3 + a))) for a, s_, k, w_ in ((-.52, .15, .012, .020), (.10, -.10, .010, .018), (.92, .12, .011, .022), (1.24, -.2, .010, .018)))
    b.cloth(tk.sheet(P, .014, .004, fo, .020, 3, .003), c, 560, .12); mid = P.mean(0); H_ = np.concatenate([P, P[:1]]); H_ = mid + (H_ - mid) * (1 - .034 / np.maximum(np.abs(H_ - mid).max(1), .3))[:, None]; b.cord(tk.stitches(H_, .019, .022, .012, .0020, rise=fo), ('#c9b88c', '#8c7a52'))
    for x in STEP[1:]: b.cord(tk.stitches(A([(x - .195, z0 + .12), (x - .200, z1 - .12)]), .019, .016, .012, .0017, rise=fo), ('#c9b88c', '#8c7a52'))
    L = np.linspace(-1.20, -.06, 40); R_ = .104 + .004 * np.sin(L * 31) + .003 * np.sin(L * 13) - sum(.018 * np.exp(-((L - q) / .045) ** 2) for q in (-1.00, -.27)) - .02 * np.exp(-((L + 1.20) / .03) ** 2) - .02 * np.exp(-((L + .06) / .03) ** 2); b.cloth(roughen(tube(np.stack([L, 0 * L + .112, 0 * L + 2.325], 1), R_, 30), .0035, 16, 3, 2), ('#7a3428', '#471c16'), 420, .0); [b.cloth(tube(np.stack([np.linspace(q - .016, q + .016, 7), 0 * np.linspace(0, 1, 7) + .112, 0 * np.linspace(0, 1, 7) + 2.325], 1), .1045, 30), ('#cdbb8e', '#8d7a52'), 420, 0) for q in (-1.11, -.86, -.41, -.16)]
    for x in (-1.205, -.055): b.cloth(tube([(x + .001 * np.cos(t), .112 + np.sin(t) * .088 * (1 - t / 26), 2.325 + np.cos(t) * .088 * (1 - t / 26)) for t in np.linspace(0, 22, 150)], .0042, 5), ('#8c4434', '#522218'))
    for x in (-1.00, -.27): b.leather(tube([(x + .004 * np.sin(t), .112 + np.sin(t) * .0925, 2.325 + np.cos(t) * .0925) for t in np.linspace(0, 6.283, 40)[:-1]], .0085, 7, closed=True), ('#6a4128', '#3c2416')); b.brass(tube([(x - .013, .197, 2.283), (x + .013, .197, 2.283), (x + .013, .180, 2.262), (x - .013, .180, 2.262)], .0030, 6, closed=True), .1)
    return b
STEP = (.22, .66, 1.10)
import table_kit as tk
T = dict(waystone=(LAMP, waystone), knife=(OVER, knife), whet=(OVER, whet), rope=(OVER, rope), book=(OVER, book)); T.update({'vow_%d' % i: (LAMP, lambda i=i: writ(i)) for i in range(3)}); T.update({'gift_%d' % i: (LAMP, q) for i, q in enumerate(('purse_open', 'rl_tidestone', 'rl_black_pearl', 'rl_saints_finger'))}); T.update({'spread': (LAMP, spread), 'sign': (LAMP, sign)}); T.update({'knife_up': (OVER, lambda: knife(0, False))}); T.update({'hammer_%d' % a: (OVER, lambda a=a: hammer(a)) for a in (0, 8, 20, 36, 54, 72)})


def one(a):
    out, n = a; J, f = T[n]
    if isinstance(f, str):                                                                # a thing the game has, drawn for this place at its full fineness
        import spoils
        s = tc.Cam(**J['camera']).stage(A((GX[int(n[-1])], .014, 2.02))); pl = dict(at=[float(s[0]), float(s[1])], y=.014, m=(.27, .24, .215, .235)[int(n[-1])], ground=['cloth', '#5a4635', '#3b2c20', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, f, pl, 3.2); import cv2; sh = np.clip(cv2.GaussianBlur(sh, (0, 0), 3).astype(float) / .88, 0, 255).astype(np.uint8); Image.fromarray(im).save(os.path.join(out, n + '.png')); Image.fromarray(sh).save(os.path.join(out, n + '_s.png')); w['at'] = pl['at']; return n, w
    b = f(); V = np.concatenate([p[0].V for p in b.parts]); at = (0.0, .0, 4.42) if n == 'waystone' else (MID[0], .012, MID[1]) if n.startswith(('knife', 'hammer')) else (float(V[:, 0].mean()), .012, float(V[:, 2].mean())); s = tc.Cam(**J['camera']).stage(A(at)); pl = dict(at=[float(s[0]), float(s[1])], y=at[1], ground=['cloth', '#5a4635', '#3b2c20', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, b, pl, 3.2 if n[:3] in ('way', 'vow', 'spr', 'sig') else 2.4)
    Image.fromarray(im).save(os.path.join(out, n + '.png')); Image.fromarray(sh).save(os.path.join(out, n + '_s.png')); w['at'] = pl['at']; w['m'] = list(at); w['face'] = TAB.get(n); return n, w


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); ns = sys.argv[2:] or list(T); f = os.path.join(out, 'things.json'); D = json.load(open(f)) if os.path.exists(f) else {}
    with get_context('spawn').Pool(min(4, len(ns))) as p:
        for n, w in p.imap_unordered(one, [(out, n) for n in ns]): D[n] = w; print(n, w['w'], flush=True); json.dump(D, open(f, 'w'), indent=1)
