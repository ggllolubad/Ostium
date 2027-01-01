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
    """a standing stone with a rounded head, older than the abbey, on a plinth of two slabs: a door cut in its face, the signs of the worlds behind them round it, a tally below; candles somebody set at its foot (the covers of snow, ash and moss come from stop_things.py)"""
    b = kit.B(); w, h, d = .56, 1.14, .34; z = 4.42; Y_ = .125; n = 26; a = np.linspace(0, np.pi, n); top = np.stack([np.cos(a) * w / 2 * (1 + .03 * np.sin(a * 3)), h - w / 2 * .82 + np.sin(a) * w / 2 * .82], 1); O = np.concatenate([[(-w / 2 - .035, -.03), (w / 2 + .045, -.03)], [(w / 2 + .030, .26), (w / 2 + .012, .5), (w / 2 - .006, .72)], top + np.stack([.016 * np.sin(a * 5 + 1), .020 * np.sin(a * 4) - .035 * np.exp(-((a - .75) / .16) ** 2)], 1), [(-w / 2 + .010, .62), (-w / 2 - .018, .40), (-w / 2 - .020, .2)]])
    dr = np.concatenate([[(-.085, .52), (.085, .52)], np.stack([np.cos(a) * .085, .76 + np.sin(a) * .10], 1)]); m = plate(O, d, .020, [dr]); m = roughen(geo.subdivide(m, .035) if hasattr(geo, 'subdivide') else m, .007, 7, 3, 3) or m
    f = lambda q: q.rot('y', -17).move(0, Y_, z); b.stone(f(m), ('#868780', '#5b5d59'))
    for x0, x1, y0, y1, z0, z1, k_ in ((-.50, .16, 0, .062, -.40, .24, 3), (.166, .52, 0, .058, -.38, .24, 4), (-.41, .43, .060, .128, -.30, .22, 5)): b.stone(roughen(box(x0, x1, y0, y1, z0, z1, .012, (10, 3, 8), .006, k_), .0045, 13, k_, 3).rot('y', -17).move(0, 0, z), (('#7a7c78', '#525450'), ('#73767a', '#4c5054'), ('#83827a', '#5a5952'))[k_ - 3])
    fr = 0.; cut = lambda P, c='#1c1d20', y=.008: b.paint(f(plate(A(P, float), .003, .0004).move(0, 0, -fr - y)), c, ink=.5)
    arch = lambda k: np.concatenate([[(-.085 - k, .52 - k), (.085 + k, .52 - k)], np.stack([np.cos(a) * (.085 + k), .76 + np.sin(a) * (.10 + k)], 1)])
    b.stone(f(plate(arch(.030), .022, .005, [arch(.004)]).move(0, 0, -fr - .012)), ('#8c918c', '#62686a')); b.wood(f(add([plate(A([(x, .515), (x + .040, .515), (x + .040, .87), (x, .87)], float), .02, .004).move(0, 0, .085) for x in (-.086, -.043, .003, .046)])), ('#4a3626', '#2c1f16'), 2.0, .3); b.iron(f(add([box(-.085, .085, y, y + .016, .078, .086, .002) for y in (.58, .74)])), .3); b.glow(f(plate(A([(-.0035, .52), (.0035, .52), (.0035, .86), (-.0035, .86)]), .004, .0003).move(0, 0, .083)), '#ffb45c', 1.3, ink=.2)
    for i, (k, on) in enumerate((('drowned', 1), ('mire', 1), ('rime', 1), ('foundry', 0), ('hive', 0))):        # the signs of the worlds behind them are gilt, those to come only cut
        t = np.radians(200 - i * 55); p = (np.cos(t) * .198, .735 + np.sin(t) * .285); E = RC.EMB.get(k) or list(RC.EMB.values())[i]; q = add([plate(A(e, float) * .040, .004, .0006) for e in E]).move(p[0], p[1], -fr - .009); b.dark(f(add([plate(A(e, float) * .0475, .003, .0006) for e in E]).move(p[0] + .0022, p[1] - .0022, -fr - .0062))); (b.brass(f(q.move(0, 0, .0030)), 0) if on else b.paint(f(q.move(0, 0, .0032)), '#5b5e5c', ink=.5))      # each lies sunk in its own cut, whose upper edge throws a shadow into it
    for i in range(26):                                                                  # a stroke for every room
        x = -.150 + (i % 13) * .0245 + (.006 if i % 5 == 4 else 0); y = .43 - .062 * (i // 13); cut([(x - .003, y - .020), (x + .003, y - .021), (x + .004, y + .019), (x - .002, y + .021)], y=.009)
    for P, r_ in (([(.19, 1.02), (.150, .93), (.165, .86), (.135, .80)], .0026), ([(-.27, .30), (-.19, .27), (-.12, .29), (-.05, .24), (.03, .25)], .0030), ([(.28, .22), (.21, .18), (.17, .11)], .0026)): (lambda Q_: b.paint(f(tube(Q_ + .0045 * np.stack([np.sin(np.arange(len(Q_)) * 2.1), np.cos(np.arange(len(Q_)) * 1.7), 0 * Q_[:, 0]], 1), np.linspace(r_ * 1.5, r_ * .25, len(Q_)) * (1 + .45 * np.sin(np.arange(len(Q_)) * 2.7)), 5)), '#26282a', ink=.2))(smooth_path([(x, y, -fr - .006) for x, y in P], 5))
    # a finger post beside it: where the roads go. By itself the stone was taken for a grave (round 4)
    W_ = ('#6a4a2e', '#3c2817'); Yp = np.linspace(-.02, 1.56, 18); pole = tube(np.stack([.008 * np.sin(Yp * 4), Yp, 0 * Yp], 1), .021 + .0022 * np.sin(Yp * 9), 9); pole.T = pole.V[:, [1, 0, 2]].copy(); b.wood(pole.rot('z', 3).move(-.50, 0, z + .16), W_, 2.0, .6)
    for y_, l_, d_, t_ in ((1.425, .44, 1, -4), (1.22, .34, -1, 4)):
        q_ = plate(A([(-.07, -.046), (l_ - .07, -.050), (l_ + .01, -.002), (l_ - .07, .046), (-.07, .050)], float), .020, .004); q_ = roughen(q_, .0018, 30, 3); q_.T = q_.V.copy()
        g_ = lambda m: (m.rot('y', 180) if d_ < 0 else m).rot('z', t_).rot('y', -9).move(-.50 - .004 * y_, y_, z + .125); b.wood(g_(q_), W_, 2.0, .5); b.iron(g_(add([ball(.0085, .0085, .006, 8).move(x__, 0, -d_ * .013) for x__ in (-.016, .020)])), .4)
    for x, zz, hh, k_ in ((-.345, -.255, .085, 1), (-.270, -.285, .050, 2), (.355, -.265, .066, 3)):                                  # stubs of candle on the plinth's edge, each in what has run from it
        q_ = Mesh(A([[x, .126, zz]]), np.zeros((0, 3), int)).rot('y', -17).move(0, 0, z).V[0]; b.wax(roughen(ball(.040, .006, .032, 14, .002, k_).move(q_[0], q_[1] + .002, q_[2]), .002, 40, k_), '#cdbd93', 9, 0, ink=.5)
        b.wax(lathe([(.0001, 0), (.0215, 0), (.0200, hh * .5), (.0190, hh - .004), (.0150, hh), (.007, hh - .004), (.0001, hh - .005)], 18, wear=.0022, seed=30 + k_).move(*q_), '#d6c69c', q_[1] + hh - .03, .6); b.dark(tube([(q_[0], q_[1] + hh - .005, q_[2]), (q_[0] + .002, q_[1] + hh + .012, q_[2])], .0017, 5)); b.flame((q_[0] + .002, q_[1] + hh + .010, q_[2]), .046, seed=k_, wick=False)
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
    b = kit.B(); L = .40; H = np.linspace(-.05, L + .02, 22); grip_ = tube(np.stack([-H, 0 * H + .043, 0 * H], 1), np.interp(H, [H[0], .02, .16, L], [.0175, .0200, .0150, .0150]), 16); grip_.T = grip_.V.copy(); b.wood(grip_, ('#9a6a3a', '#5a381c'), 2.6, .5); b.leather(tube(np.stack([-H[1:9], 0 * H[1:9] + .043, 0 * H[1:9]], 1), .0212, 16), ('#4a2c1c', '#2c1810'))
    hd = box(-L - .036, -L + .036, 0, .100, -.034, .034, .010, (5, 7, 5), .0016, 3); b.iron(hd, .12, bright=.4); b.steel(box(-L - .041, -L + .041, -.002, .014, -.039, .039, .005), .05); b.iron(box(-L - .028, -L + .028, .098, .150, -.026, .026, .012, (4, 4, 4), .001, 5), .15, bright=.4); b.dark(box(-L - .006, -L + .006, .030, .056, -.0345, .0345, .001))
    k = 1.28; [setattr(m, 'V', m.V * k) for m, *_ in b.parts]; L *= k; turn(b, lambda m: m.rot('z', -an)); V = b.parts[2][0].V
    if an and V[:, 1].mean() < .05: turn(b, lambda m: m.rot('z', 2 * an))
    return turn(b, lambda m: m.rot('y', 24).move(MID[0] + L * np.cos(np.radians(24)), .012, MID[1] - L * np.sin(np.radians(24)) - .01))


def hammer_lie():
    """the same hammer put down beside the deck: on its side, so that face, head and peen are all seen"""
    b = hammer(0); m0 = (MID[0], .012, MID[1]); turn(b, lambda m: m.move(-m0[0], -m0[1], -m0[2]).rot('y', -24).rot('x', 90).rot('y', 24)); lo = min(p[0].V[:, 1].min() for p in b.parts); return turn(b, lambda m: m.move(m0[0], m0[1] + .002 - lo, m0[2]))


def book():
    """an open book, for the tome (the one a level gives is in talent_things.py)"""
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


def slip_of(i, w, d, tab):
    """a stiff slip of paper on the ground: its corners lifted, one of them turned over, each a little other than the next"""
    b = kit.B(); r = rng(31 + i); P = tk.ragged([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], .009, .0018, 121 + 7 * i); h = r.uniform(.006, .020, 4); c = r.uniform(-.25, .25) * w
    ris = lambda u, v: .0032 * (1 + geo.fbm(np.stack([u * 14, v * 14, 0 * u + i], -1), 5 + i, 3)) + .0040 * np.exp(-((u - c - .1 * v) / .007) ** 2) + sum(h[k] * np.clip(a * u / (w / 2) + e * v / (d / 2) - 1.15, 0, 1) ** 1.4 * 2.2 for k, (a, e) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))))
    b.add(tk.sheet(P, .003, .0034, ris, .007, 5 + i, .0016), 'sheet', '#dccca4', '#8f7a52', (0, 0, 0, .6), shine=.04); f = lambda m: m.rot('y', (-2.5, 1.5, 3.)[i % 3]).move(MID[0], .0135, MID[1]); a, e = w * .47, d * .45; TAB[tab] = f(Mesh(A([[-a, .006, e], [a, .006, e], [a, .006, -e], [-a, .006, -e]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)


def note():
    """a slip of paper on the ground, for a name and a line under it"""
    b = kit.B(); w, d = .335, .120; r = rng(3); P = tk.ragged([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], .012, .0014, 21); ris = lambda u, v: .0030 * (1 + np.sin(u * 17 + 1)) * np.clip(np.abs(u) / (w / 2) - .4, 0, 1) + .006 * np.clip(np.abs(u) / (w / 2) + np.abs(v) / (d / 2) - 1.45, 0, 1); b.add(tk.sheet(P, .002, .0014, ris, .009, 5, .001), 'sheet', '#dccca4', '#a69064', (0, 0, 0, .5), shine=.04); f = lambda m: m.rot('y', -1.5).move(MID[0], .0135, MID[1])
    a, e = w * .47, d * .45; TAB['note'] = f(Mesh(A([[-a, .004, e], [a, .004, e], [a, .004, -e], [-a, .004, -e]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)
def curl(d, face=46., near=.115, wrap=400., lip=58., far=.26):
    """a writ that was rolled and has been let go (Cole, 2026-12-30: "edges curl upward", "the far edge curled up so that the text faces the player more"): along its length s (-d/2 is the foot, by us) it lies on the ground, climbs toward the far end until it leans `face` degrees to us, and there still keeps `far` of its
    old roll, turned over toward us; the foot lifts in a short lip. -> bend(mesh), which takes anything laid on the flat sheet (x, height over it, s) to its place on the curl, and at(x, s), a point of its face"""
    n = 4000; s = np.linspace(-d / 2 - .4, d / 2 + .02, n); t = np.zeros(n); sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); a0, a1 = -d * .16, d / 2 - far
    t += np.radians(face) * sm((s - a0) / (a1 - a0)); t += np.radians(wrap) * np.clip((s - a1) / far, 0, 1) ** 1.22; t -= np.radians(lip) * np.clip((-d / 2 + near - s) / near, 0, 1.0) ** 1.3; o = np.clip((-d / 2 - s) / .045, 0, 1); t = np.where(s < -d / 2, np.radians(-lip) + np.radians(lip + 62) * o - np.radians(62) * sm((-d / 2 - s - .060) / .05), t)      # what hangs out over the foot falls to the ground before it
    i0 = np.argmin(np.abs(s)); ds = s[1] - s[0]; Z = np.cumsum(np.cos(t)) * ds; Y = np.cumsum(np.sin(t)) * ds; Z -= Z[i0]; Y -= Y[i0]; k = s > -d / 2; Y -= Y[k].min(); Y = np.where(s < -d / 2, np.maximum(Y, .001), Y)
    def to(V):
        V = A(V, float); q = V[..., 2]; th = np.interp(q, s, t); return np.stack([V[..., 0], np.interp(q, s, Y) + V[..., 1] * np.cos(th), np.interp(q, s, Z) - V[..., 1] * np.sin(th)], -1)
    def bend(m): m.V = to(m.V); return m
    return bend, to
def lines(to, f_, x0, x1, s0, s1, up=.006, rows=12):
    """the face that words are laid on, as WrittenOn.net wants it: rows of nine points in metres, the far row first"""
    return f_(Mesh(to(A([[x0 + (x1 - x0) * i / 8, up, s0 + (s1 - s0) * j / rows] for j in range(rows + 1) for i in range(9)])), np.zeros((0, 3), int))).V.round(5).tolist()
def square(face, cam, quad):
    """a page that lies low and far to one side is pulled out at its near outer corner by the eye that sees it, and reads as stretched (Cole, 2026-12-30). -> f(mesh), which moves it over the table, every point at its own height, until the four corners of its face (rows of nine, as `lines` gives them) stand at `quad` on the stage: far left, far right, near right, near left"""
    F = A(face)[[0, 8, -1, -9]]; to = A([cam.at(A(float(x)), A(float(y)), h) for (x, y), h in zip(quad, F[:, 1])]); M_ = []; b = []
    for (x, _, z), q in zip(F, to): M_ += [[x, z, 1, 0, 0, 0, -q[0] * x, -q[0] * z], [0, 0, 0, x, z, 1, -q[2] * x, -q[2] * z]]; b += [q[0], q[2]]
    h = np.append(np.linalg.solve(A(M_), A(b)), 1.).reshape(3, 3)
    def f(m): p = np.stack([m.V[:, 0], m.V[:, 2], 1 + 0 * m.V[:, 0]], -1) @ h.T; m.V = np.stack([p[:, 0] / p[:, 2], m.V[:, 1], p[:, 1] / p[:, 2]], -1); return m
    return f
def even(to, f_, x0, x1, s0, s1, cam, k=.85, up=.006, rows=12):
    """`lines`, but with its rows spread as the eye sees them: on a curl the foot lies flat and would squash what is written there"""
    s = np.linspace(s0, s1, 400); y = cam.stage(f_(Mesh(to(np.stack([0 * s + (x0 + x1) / 2, 0 * s + up, s], -1)), np.zeros((0, 3), int))).V)[:, 1]; t = np.linspace(0, 1, 400); q = (1 - k) * t + k * (y - y[0]) / (y[-1] - y[0]); S_ = np.interp(np.linspace(0, 1, rows + 1), q, s)
    return f_(Mesh(to(A([[x0 + (x1 - x0) * i / 8, up, v] for v in S_ for i in range(9)])), np.zeros((0, 3), int))).V.round(5).tolist()
def aside(f, g): return lambda m: g(f(m))
def charter():
    """a writ: a broad skin that was folded and will not lie flat, a bar of red penwork down its left side and a line of it across, its foot torn, the order's great seal hung from it on two ends of linen. What the path is gets written on it"""
    b = kit.B(); r = rng(77); w, d, x, z = 1.30, 1.14, .660, 2.040; O = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; P = tk.ragged(O, .016, .0032, 57); lo = P[:, 1] < -d / 2 + .014; P[lo, 1] += np.abs(geo.fbm(np.stack([P[lo, 0] * 19, 0 * P[lo, 0] + 3, 0 * P[lo, 0]], -1), 9, 3)) * .034
    def rise(u, v):
        f = sum(k * np.exp(-((v - c - .010 * np.sin(u * 4 + c * 9)) / .011) ** 2) for c, k in ((-.17, .0042), (.18, .0046))) + .0036 * np.exp(-((u - .02 - .008 * np.sin(v * 7)) / .011) ** 2)
        return f + (np.abs(u) / (w / 2)) ** 7 * (.040 + .014 * np.sin(v * 7 + 1)) + (np.clip(v / (d / 2), 0, 1) ** 9) * .046 + (np.clip(-v / (d / 2), 0, 1) ** 9) * .012 + .0040 * (geo.fbm(np.stack([u * 6, v * 6, 0 * u + 4], -1), 8, 3))
    b.add(tk.sheet(P, 0, .0020, rise, .010, 9, .0012), 'sheet', '#ddcda3', '#a68f60', (0, 0, 0, .75), shine=.04)
    on = lambda L, rad, c, ink=.0: b.paint(add([tube(np.stack([q[:, 0], rise(q[:, 0], q[:, 1]) + .0052, q[:, 1]], 1), rad, 5) for q in L]), c, ink=ink)
    S_ = lambda P_, n=8: smooth_path([(p[0], 0, p[1]) for p in P_], n)[:, [0, 2]]
    X0, X1 = -w / 2 + .150, w / 2 - .070; E = lambda a, b_, v: np.stack([np.linspace(a, b_, 60), np.full(60, v) + .0008 * np.sin(np.linspace(0, 30, 60) + v * 90)], 1)
    bar = X0 - .055; on([np.stack([bar + k + .0030 * np.sin(np.linspace(0, 11, 70)), np.linspace(-.430, .330, 70)], 1) for k in (0, .012)], .0026, '#8e2a20'); L = []
    for i, v in enumerate(np.linspace(-.39, .28, 9)):                                                                                                      # penwork: a curl to either side of the bar, a drop in its eye
        s_ = 1 if i % 2 else -1; q = np.linspace(0, 1, 26); th = q * 7.2; rr = .034 * (1 - q * .82); cx = bar + .006 + s_ * .034; L.append(np.stack([cx - s_ * np.cos(th) * rr, v + np.sin(th) * rr * .95], 1))
    on(L, .0021, '#8e2a20'); on([S_([(bar + .006, .330), (bar - .012, .352), (bar + .030, .366), (bar + .110, .356), (bar + .20, .366), (bar + .30, .358)]), S_([(bar + .006, -.430), (bar - .014, -.452), (bar + .024, -.470), (bar + .10, -.458), (bar + .17, -.470)])], .0017, '#8e2a20')
    b.paint(add([ball(.0052, .0020, .0052, 8).move(bar + .006 + (1 if i % 2 else -1) * .034, float(rise(A([bar]), A([v]))[0]) + .005, v) for i, v in enumerate(np.linspace(-.39, .28, 9))]), '#8e2a20', ink=0)
    m_ = -.060; on([S_([(X0 + .02, m_), (X0 + .16, m_ + .008), (X0 + .30, m_ - .006), (X0 + .46, m_ + .010), (X0 + .52, m_ + .024), (X0 + .57, m_), (X0 + .52, m_ - .022), (X0 + .47, m_ + .002), (X0 + .60, m_ + .006), (X0 + .80, m_ - .004), (X1 - .05, m_ + .004)], 10)], .0022, '#8e2a20')
    sx = w / 2 - .245
    stamped(b, sx, -d / 2 + .150, .078, 1)
    bend, to = curl(d, face=48.); turn(b, bend); f_ = lambda m: m.rot('y', -1.6).move(x, .016, z); cam = tc.Cam(**FAR); f_ = aside(f_, square(lines(to, f_, X0, X1, .315, -.440), cam, ((880, 606), (1386, 636), (1408, 934), (872, 906)))); TAB['charter'] = even(to, f_, X0, X1, .315, -.440, cam); return turn(b, f_)
def name(i):
    """a board that stands on its own feet before each who stands there, a sheet of paper nailed to it: a name, and what they do. Upright and turned to us, so that it is read as a page is (Cole, 2026-12-30: lying on the ground they were too hard to read)"""
    b = kit.B(); w, h, x, z = .84, .262, (-1.13, 0., 1.13)[i], 2.97; y0 = .038; r = rng(70 + i)
    for k in range(2): v0, v1 = (y0, y0 + h * .505) if k == 0 else (y0 + h * .515, y0 + h); b.wood(roughen(box(-w / 2 - .006 * r.random(), w / 2 + .006 * r.random(), v0, v1, 0, .022, .005, (16, 4, 1), .0010, 5 + k + 3 * i), .0012, 30, 3), ('#5c4029', '#38260f'), 2.2, .5)       # two planks
    for s_ in (-1, 1): b.wood(box(s_ * w * .36 - .017, s_ * w * .36 + .017, 0, y0 + h * .96, .022, .044, .003, (2, 8, 1), .001, 9 + s_), ('#4a3220', '#2c1c0e'), 2.2, .4); b.wood(box(s_ * w * .36 - .021, s_ * w * .36 + .021, -.004, .030, -.026, .115, .004, (2, 3, 6), .001, 11 + s_), ('#4a3220', '#2c1c0e'), 2.2, .4)      # battens and feet
    pw, ph = w - .075, h - .034; P = tk.ragged([(-pw / 2, 0), (pw / 2, 0), (pw / 2, ph), (-pw / 2, ph)], .011, .0018, 90 + i); ris = lambda u, v: .0016 * (1 + geo.fbm(np.stack([u * 8, v * 8, 0 * u + i], -1), 6, 3)) + .010 * np.clip(np.abs(u) / (pw / 2) + np.abs(v - ph / 2) / (ph / 2) - 1.62, 0, 1)
    q = tk.sheet(P, .001, .0014, ris, .009, 20 + i, .001); V = q.V.copy(); q.V = np.stack([V[:, 0], V[:, 2] + y0 + .017, -V[:, 1] - .0015], 1); n_ = np.cross(q.V[q.F[:, 1]] - q.V[q.F[:, 0]], q.V[q.F[:, 2]] - q.V[q.F[:, 0]])
    b.add(q, 'sheet', '#dccca4', '#a69064', (0, 0, 0, .5), shine=.04); b.iron(add([ball(.0068, .0068, .0040, 10).move(sx * (pw / 2 - .020), y0 + .017 + (ph - .018 if up_ else .018), -.006) for sx in (-1, 1) for up_ in (0, 1)]), .25)
    f = lambda m: m.rot('x', -9).rot('y', (3, 0, -3)[i]).move(x, .012, z); a = pw * .47
    TAB['name_%d' % i] = f(Mesh(A([[-a, y0 + .017 + ph - .012, -.004], [a, y0 + .017 + ph - .012, -.004], [a, y0 + .017 + .012, -.004], [-a, y0 + .017 + .012, -.004]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)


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
def pattee(r):
    """the order's cross as one outline, its arms a little broader where they meet the rim. The same cross stands on every Ostia. (A door in a ring read as an eye or a mouth, seen so flat: round 4)"""
    k, e = r * .125, r * .215; q = [(k, k), (e, r), (-e, r)]; return np.concatenate([A(q, float) @ A([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]]) for t in np.arange(4) * np.pi / 2])


def wax(b, X, Y, R_, seal, z=0.):
    """the order's seal, its face toward -z: its cross from rim to rim; a grievous vow's wax is the darkest"""
    c = ('#b83a2c', '#94241f', '#571419')[seal]; a = np.linspace(0, 6.283, 90)[:-1]; q = R_ * (1 + .055 * np.sin(a * 3 + seal * 2) + .035 * np.sin(a * 7 + seal) + .02 * np.sin(a * 12)); put = lambda m: b.wax(m.move(X, Y, z), c, 9, 0, shine=.22)
    put(plate(np.stack([np.cos(a) * q, np.sin(a) * q], 1), .015, .0065).move(0, 0, -.021)); put(tube([(np.cos(t) * R_ * .74, np.sin(t) * R_ * .74, -.0205) for t in np.linspace(0, 6.283, 41)[:-1]], .0034, 7, closed=True)); [put(ball(.0060, .0085, .0034, 10).move(np.cos(t) * R_ * 1.02, np.sin(t) * R_ * 1.02, -.014)) for t in (3.9, 5.3)]
    put(plate(pattee(R_ * .76), .0070, .0026).move(0, 0, -.0205))


def stamped(b, x, s_, R_, seal, up=.0022):
    """the order's wax pressed on a sheet that lies flat (x, its length s): a round of wax run out a little, a thick rim, and in it the order's cross standing up. (It had hung on two ends of linen: reviewers saw a little man with two legs)"""
    c = ('#b83a2c', '#96251f', '#641820')[seal]; a = np.linspace(0, 6.283, 90)[:-1]; r = rng(60 + seal); q = R_ * (1.02 + .060 * np.sin(a * 2 + seal * 2) + .040 * np.sin(a * 3 + seal) + .018 * np.sin(a * 9)); put = lambda m, sh=.20, k=1.: b.wax(m.move(x, up, s_), c, 9, 0, shine=sh, ink=k)
    put(plate(np.stack([np.cos(a) * q, np.sin(a) * q], 1)[::-1], .0085, .0040).rot('x', 90).move(0, .0085, 0)); T = np.linspace(0, 6.283, 61)[:-1]; put(tube(np.stack([np.cos(T) * R_ * .86, 0 * T + .0100 + .0010 * np.sin(T * 4 + seal), np.sin(T) * R_ * .86], 1), .0062 + .0012 * np.sin(T * 5 + 1), 12, closed=True), .34)
    put(plate(pattee(R_ * .80)[::-1], .0062, .0026).rot('x', 90).rot('y', 8).move(0, .0140, 0), .34)


VX = (-.84, 0.0, .84)
def writ(i):
    """a vow written out, not yet sworn, and what is given for it on the same leaf: a sheet of rag paper that was folded and will not lie flat, a stroke of red penwork across its middle; above it the vow, below it the bargain, which lies there on the paper; at the foot the order's wax on two ends of linen"""
    b = kit.B(); r = rng(40 + i); w, d = .735, 1.14; x, z = VX[i], 2.300; O = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; P = tk.ragged(O, .012, .0022, 50 + i)
    lo = P[:, 1] < -d / 2 + .012; P[lo, 1] += np.abs(geo.fbm(np.stack([P[lo, 0] * 26, 0 * P[lo, 0] + i, 0 * P[lo, 0]], -1), 5 + i, 3)) * .030
    def rise(u, v): f = sum(k * np.exp(-((v - c - .012 * np.sin(u * 5 + i)) / .010) ** 2) for c, k in ((-.20, .0032), (.215, .0034))) + .0028 * np.exp(-((u - .015 - .006 * np.sin(v * 8 + i)) / .010) ** 2); e = np.maximum(np.abs(u) / (w / 2), 0) ** 6 * (.020 + .010 * np.sin(v * 9 + i)) + (np.maximum(np.abs(v) / (d / 2), 0) ** 9) * .016; return f + e + .0022 * geo.fbm(np.stack([u * 9, v * 9, 0 * u + i], -1), 8, 3)
    b.add(tk.sheet(P, 0, .0016, rise, .009, 5 + i, .001), 'sheet', '#d9c9a0', '#a48f63', (0, 0, 0, .55), shine=.04)
    S_ = lambda Q, n=10: smooth_path([(p[0], 0, p[1]) for p in Q], n)[:, [0, 2]]; m_ = .010; Q = S_([(-.300, m_), (-.20, m_ + .006), (-.09, m_ - .004), (-.045, m_ + .016), (0, m_), (.045, m_ - .016), (.09, m_ + .004), (.20, m_ - .006), (.300, m_)]); Q2 = S_([(-.09, m_ - .004), (-.045, m_ - .018), (0, m_), (.045, m_ + .018), (.09, m_ + .004)])
    b.paint(add([tube(np.stack([q[:, 0], rise(q[:, 0], q[:, 1]) + .0042, q[:, 1]], 1), .0026, 5) for q in (Q, Q2)]), '#8e2a20', ink=0)
    stamped(b, -w * .315, -d / 2 + .158, (.050, .052, .054)[i], i)
    bend, to = curl(d, face=50.); turn(b, bend); f_ = lambda m: m.rot('y', (2.5, -1, -2.5)[i]).move(x, .014, z)
    cam = tc.Cam(**FAR); f_ = aside(f_, square(lines(to, f_, -w * .455, w * .455, d / 2 - .262, -.372), cam, VOWS if i == 0 else mirror(VOWS, 1) if i == 2 else ((655, 572), (945, 572), (956, 802), (644, 802))))
    TAB['vow_%d' % i] = even(to, f_, -w * .455, w * .455, d / 2 - .300, .042, cam); FACE2['vow_%d' % i] = even(to, f_, -w * .455 + .220, w * .470, -.016, -.480, cam); return turn(b, f_)
FACE2 = {}
VOWS = ((286, 580), (574, 562), (592, 797), (278, 815))          # as FALL: the left vow's face, the right one its mirror


def knife_lie():
    """the knife that strikes a card, put down beside the deck"""
    b = knife_b(); turn(b, lambda m: m.rot('z', 90).rot('x', 90)); V = np.concatenate([p[0].V for p in b.parts]); lo = V.min(0); c = (V.min(0) + V.max(0)) / 2; return turn(b, lambda m: m.move(-c[0], .014 - lo[1], -c[2]).rot('y', 24).move(MID[0], 0, MID[1]))


def heading():
    """a long strip of paper laid along the head of the blanket: what is done here, written large"""
    b = kit.B(); w, d = 1.30, .150; r = rng(8); P = tk.ragged([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], .010, .0016, 210); ris = lambda u, v: .012 * np.clip(np.abs(u) / (w / 2) - .86, 0, 1) * 5 + .0020 * (1 + geo.fbm(np.stack([u * 8, v * 9, 0 * u], -1), 6, 3)) + sum(.0036 * np.exp(-((u - c - .1 * v) / .008) ** 2) for c in (-.31, .02, .34)); b.add(tk.sheet(P, .002, .0014, ris, .009, 9, .001), 'sheet', '#d9caa1', '#a08a5e', (0, 0, 0, .5), shine=.04)
    for s_, x_, z_, k_ in ((-1, .016, .034, .030), (1, .012, -.030, .034), (1, .020, .046, .021)): b.stone(roughen(ball(k_, k_ * .46, k_ * .80, 20, .002, int(k_ * 999), .2), k_ * .07, 30, 5, 2).rot('y', k_ * 2000).move(s_ * (w / 2 - x_), .012 + k_ * .30, z_), ('#7f817d', '#55585a'))      # held down by three flat pebbles: nothing is nailed to a blanket or a floor
    f = lambda m: m.rot('y', .4).move(MID[0], .0135, MID[1]); a, e = w * .465, d * .46; TAB['heading'] = f(Mesh(A([[-a, .004, e], [a, .004, e], [a, .004, -e], [-a, .004, -e]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)


def tome():
    """a legend each: the book of deeds, lying open on the blanket before the lantern"""
    b = book(); return turn(b, lambda m: m.move(-MID[0], 0, -MID[1]).rot('y', -6).scale(1.15, 1.15, 1.15).move(0, .012, 2.02))


def sign():
    """the board that hangs in from above on two chains, as in the church: where we are"""
    b = kit.B(); w, h, x, y, z = .86, .215, -1.45, 1.285, 3.0; b.wood(roughen(box(-w / 2, w / 2, 0, h, 0, .026, .006, (14, 4, 1), .0010, 5), .0012, 30, 3), ('#5c4029', '#38260f'), 2.2, .5); [b.iron(box(s * w * .43 - .012, s * w * .43 + .012, -.004, h + .004, -.004, .030, .002), .3) for s in (-1, 1)]
    for s in (-1, 1): b.iron(chain((s * w * .43, h + .004, .013), (s * w * .43, h + .6, .013), .034, .0045, 0, 3), .3)
    f = lambda m: m.rot('x', -14).move(x, y, z); a = w * .40; TAB['sign'] = f(Mesh(A([[-a, h - .012, -.001], [a, h - .012, -.001], [a, .012, -.001], [-a, .012, -.001]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)


def spread():
    """a hero's own cloth, spread wide, its hem sewn in pale thread, at its left a bedroll in straps, for the cards to lean on"""
    b = kit.B(); x0, x1, z0, z1 = -1.24, 1.29, 1.76, 2.56; c = ('#51638f', '#2f3b5a'); P = tk.ragged([(x0 + .05, z0), (x1 + .05, z0), (x1, z1), (x0, z1)], .03, .006, 9)
    fo = lambda u, v: .0045 * (1 + geo.fbm(np.stack([u * 4, v * 6, 0 * u], -1), 4, 3)) + sum(k * np.exp(-((u - a - s_ * (v - 2.15)) / w_) ** 2) * (.4 + .6 * np.abs(np.sin(v * 3 + a))) for a, s_, k, w_ in ((-.52, .15, .012, .020), (.10, -.10, .010, .018), (.92, .12, .011, .022), (1.24, -.2, .010, .018)))
    b.cloth(tk.sheet(P, .014, .004, fo, .020, 3, .003), c, 560, .12); mid = P.mean(0); H_ = np.concatenate([P, P[:1]]); H_ = mid + (H_ - mid) * (1 - .034 / np.maximum(np.abs(H_ - mid).max(1), .3))[:, None]; b.cord(tk.stitches(H_, .019, .022, .012, .0020, rise=fo), ('#c9b88c', '#8c7a52'))
    L = np.linspace(-1.15, -.12, 40); R_ = .104 + .004 * np.sin(L * 31) + .003 * np.sin(L * 13) - sum(.018 * np.exp(-((L - q) / .045) ** 2) for q in (-1.00, -.27)) - .02 * np.exp(-((L + 1.15) / .03) ** 2) - .02 * np.exp(-((L + .12) / .03) ** 2); b.cloth(roughen(tube(np.stack([L, 0 * L + .112, 0 * L + 2.325], 1), R_, 30), .0035, 16, 3, 2), ('#7a3428', '#471c16'), 420, .0); [b.cloth(tube(np.stack([np.linspace(q - .016, q + .016, 7), 0 * np.linspace(0, 1, 7) + .112, 0 * np.linspace(0, 1, 7) + 2.325], 1), .1045, 30), ('#cdbb8e', '#8d7a52'), 420, 0) for q in (-1.11, -.86, -.41, -.16)]
    for x in (-1.155, -.115): b.cloth(tube([(x + .001 * np.cos(t), .112 + np.sin(t) * .088 * (1 - t / 26), 2.325 + np.cos(t) * .088 * (1 - t / 26)) for t in np.linspace(0, 22, 150)], .0042, 5), ('#8c4434', '#522218'))
    for x in (-1.00, -.27): b.leather(tube([(x + .004 * np.sin(t), .112 + np.sin(t) * .0925, 2.325 + np.cos(t) * .0925) for t in np.linspace(0, 6.283, 40)[:-1]], .0085, 7, closed=True), ('#6a4128', '#3c2416')); b.brass(tube([(x - .013, .197, 2.283), (x + .013, .197, 2.283), (x + .013, .180, 2.262), (x - .013, .180, 2.262)], .0030, 6, closed=True), .1)
    return b
FALL = ((140, 695), (572, 642), (605, 870), (152, 929))          # where the corners of the left page's face stand on the stage; the right one is its mirror
def mirror(q, i): return q if i == 0 else tuple((1600 - q[j][0], q[j][1]) for j in (1, 0, 3, 2))
def page(i):
    """a page on the blanket, unrolled, turned to whoever stands before it (Cole, 2026-12-30: "rotate the pages more toward the center"): what comes home of those who fell, and what it opens"""
    b = kit.B(); r = rng(140 + i); far = .20; w, d = .92, .68; d2 = d + far; O = [(-w / 2, -d2 / 2), (w / 2, -d2 / 2), (w / 2, d2 / 2), (-w / 2, d2 / 2)]; P = tk.ragged(O, .013, .0024, 150 + i); rise = lambda u, v: .0022 * (1 + geo.fbm(np.stack([u * 8, v * 8, 0 * u + i], -1), 6, 3)) + .0034 * np.exp(-((v - .03 - .008 * np.sin(u * 7 + i)) / .010) ** 2); b.add(tk.sheet(P, 0, .0017, rise, .009, 5 + i, .001), 'sheet', '#d9c9a0', '#a48f63', (0, 0, 0, .55), shine=.04)
    stamped(b, w * .385, -d2 / 2 + .100, .050, 1)
    bend, to = curl(d2, face=48., near=.10, lip=54., far=far); turn(b, bend); f = lambda m: m.rot('y', (-14, 14)[i]).move((-.82, .82)[i], .014, 2.005); q = (d2 / 2 - far - .030, -d2 / 2 + .055); f = aside(f, square(lines(to, f, -w * .455, w * .455, *q), tc.Cam(**FAR), mirror(FALL, i))); TAB['fall_%d' % i] = even(to, f, -w * .455, w * .455, *q, tc.Cam(**FAR)); return turn(b, f)
CARRY = 'bulwark duelist elementalist_fire elementalist_frost elementalist_lightning elementalist_water elementalist_toxin elementalist_void oracle hexweaver alchemist billman pursuivant vessel'.split()
WX = (-1.02, -.34, .34, 1.02)
def taper(i, lit):
    """one candle for each of them, on the blanket's far edge: it burns, and it is out"""
    b = kit.B(); h = (.135, .175, .120, .155)[i]; b.brass(lathe([(.0001, .003), (.040, .003), (.054, .012), (.058, .013), (.050, .004), (.036, 0), (.0001, 0)], 40, wear=.001, seed=3 + i), .16); b.wax(lathe([(.0001, .006), (.0250, .006), (.0230, h * .5), (.0225, h - .006), (.0190, h), (.011, h - .004), (.0001, h - .005)], 30, wear=.0022, seed=6 + i), '#d9c9a0', h - .03 if lit else 9, .6 if lit else 0)
    for a_, l_ in ((-1.9, .07), (-1.2, .10), (-.6, .05), (-2.6, .045)): l_ = min(l_, h - .03); Y = np.linspace(h - .003, h - l_, 9); b.wax(tube([(np.cos(a_) * .0238, y, np.sin(a_) * .0238) for y in Y], np.interp(np.linspace(0, 1, 9), [0, .2, 1], [.0018, .0034, .0056]), 7), '#e0d0a6', h - .03 if lit else 9, .6 if lit else 0, ink=.55)
    b.dark(tube([(0, h - .006, 0), (.001, h + .008, 0), (.004, h + .016, 0)], .0020, 6))
    if lit: b.flame((.002, h + .012, 0), .062)
    return turn(b, lambda m: m.move(WX[i] + .235, .014, 2.90))
def tent(i):
    """a name on a folded card before each candle"""
    b = kit.B(); w, h = .40, .150; an = 26; P = tk.ragged([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], .009, .0016, 170 + i); bow = lambda u, v: .004 * np.sin(u / w * 3.1 + i) * (v / h) + .007 * np.clip(np.abs(u) / (w / 2) + np.abs(v / h - .5) * 2 - 1.6, 0, 1); q = tk.sheet(P, .0005, .0018, bow, .010, 20 + i, .001); V = q.V.copy(); q.V = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); b.add(q, 'sheet', '#dccca4', '#a69064', (0, 0, 0, .5), shine=.04); t = np.radians(an); top = (h * np.cos(t), h * np.sin(t)); turn(b, lambda m: m.rot('x', an)); bk = grid(lambda u, v: ((u - .5) * w * .985, top[0] * (1 - v), top[1] + .005 + v * h * .58), 10, 4); bk2 = bk.copy(); bk2.F = bk2.F[:, ::-1]; bk2.V = bk2.V + (0, .0014, .0008); b.add(add([bk, bk2]), 'sheet', '#a69064', '#7c6a48', (0, 0, 0, .3), shine=.03)
    f = lambda m: m.rot('y', (-5, -2, 2, 5)[i]).move(WX[i] - .02, .014, 2.80); a = w * .465; TAB['tent_%d' % i] = f(Mesh(A([[-a, h * .95, -.0034], [a, h * .95, -.0034], [a, h * .05, -.0034], [-a, h * .05, -.0034]]), np.zeros((0, 3), int)).rot('x', an)).V.tolist(); return turn(b, f)
def below():
    """a slip by what stays down there"""
    b = kit.B(); w, d = .50, .125; P = tk.ragged([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], .010, .0018, 191); ris = lambda u, v: .0030 * (1 + geo.fbm(np.stack([u * 12, v * 12, 0 * u], -1), 5, 3)) + .010 * np.clip(np.abs(u) / (w / 2) + np.abs(v) / (d / 2) - 1.4, 0, 1); b.add(tk.sheet(P, .002, .0018, ris, .008, 9, .001), 'sheet', '#dccca4', '#a69064', (0, 0, 0, .5), shine=.04); f = lambda m: m.rot('y', 1.5).move(0, .014, 1.72); a, e = w * .47, d * .45; TAB['below'] = f(Mesh(A([[-a, .006, e], [a, .006, e], [a, .006, -e], [-a, .006, -e]]), np.zeros((0, 3), int))).V.tolist(); return turn(b, f)
def held():
    """a page held up to the eye, to be read at leisure: rolled at its head and at its foot"""
    b = kit.B(); w, d, far = .86, .98, .14; d2 = d + 2 * far; O = [(-w / 2, -d2 / 2), (w / 2, -d2 / 2), (w / 2, d2 / 2), (-w / 2, d2 / 2)]; P = tk.ragged(O, .012, .0022, 210); rise = lambda u, v: .0020 * (1 + geo.fbm(np.stack([u * 7, v * 7, 0 * u], -1), 6, 3)) + sum(.0030 * np.exp(-((v - c - .006 * np.sin(u * 7 + c * 9)) / .009) ** 2) for c in (-.17, .16)); b.add(tk.sheet(P, 0, .0017, rise, .008, 7, .001), 'sheet', '#dccca2', '#a48f63', (0, 0, 0, .6), shine=.04)
    s = np.linspace(-d2 / 2, d2 / 2, 4000); e = np.clip((np.abs(s) - d / 2) / far, 0, 1) ** 1.2 * np.radians(330) * np.sign(s) + .16 * s / (d / 2); Z = np.cumsum(np.cos(e)) * (s[1] - s[0]); Y = np.cumsum(np.sin(e)) * (s[1] - s[0]); m0 = len(s) // 2; Z -= Z[m0]; Y -= Y[m0]
    def bend(m): V = m.V; q = V[:, 2]; th = np.interp(q, s, e); m.V = np.stack([V[:, 0], np.interp(q, s, Y) + V[:, 1] * np.cos(th), np.interp(q, s, Z) - V[:, 1] * np.sin(th)], 1); return m
    turn(b, bend); f = lambda m: m.move(MID[0], .06, MID[1]); a = w * .44; g = Mesh(A([[-a + 2 * a * i / 8, .005, d * .455 - d * .91 * j / 12] for j in range(13) for i in range(9)]), np.zeros((0, 3), int)); TAB['held'] = f(bend(g)).V.round(5).tolist(); return turn(b, f)
STEP = (.22, .66, 1.10)
import table_kit as tk
T = dict(waystone=(LAMP, waystone), knife=(OVER, knife)); T.update({'vow_%d' % i: (LAMP, lambda i=i: writ(i)) for i in range(3)}); T.update({'gift_%d' % i: (LAMP, q) for i, q in enumerate(('purse_open', 'rl_tidestone', 'rl_black_pearl', 'rl_saints_finger'))}); T.update({'spread': (LAMP, spread), 'sign': (LAMP, sign), 'charter': (LAMP, charter), 'name_0': (LAMP, lambda: name(0)), 'name_1': (LAMP, lambda: name(1)), 'name_2': (LAMP, lambda: name(2)), 'note': (OVER, note)}); T.update({'fall_%d' % i: (LAMP, lambda i=i: page(i)) for i in (0, 1)}); T.update({'lit_%d' % i: (LAMP, lambda i=i: taper(i, True)) for i in range(4)}); T.update({'out_%d' % i: (LAMP, lambda i=i: taper(i, False)) for i in range(4)}); T.update({'tent_%d' % i: (LAMP, lambda i=i: tent(i)) for i in range(4)}); T['below'] = (LAMP, below); T.update({'carry_' + k: (LAMP, 'hand_' + k) for k in CARRY}); T['held'] = (OVER, held); T['tome'] = (LAMP, tome); import talent_things as TT; T.update({n: (OVER, lambda f=f: turn(f(), lambda m: m.move(MID[0], .0135, MID[1]))) for n, f in TT.ALL.items()}); T['heading'] = (OVER, heading); T.update({'slip_%d' % i: (OVER, lambda i=i: slip_of(i, .335, .128, 'slip_%d' % i)) for i in range(3)}); T['tag'] = (OVER, lambda: slip_of(4, .205, .060, 'tag')); T['count'] = (OVER, lambda: slip_of(5, .070, .052, 'count')); T['knife_lie'] = (OVER, knife_lie); T['hammer_lie'] = (OVER, hammer_lie); T.update({'knife_up': (OVER, lambda: knife(0, False))}); T.update({'hammer_%d' % a: (OVER, lambda a=a: hammer(a)) for a in range(0, 88, 4)})      # every four degrees: with six positions it jumped from one to the next (round 4)


def one(a):
    out, n = a; J, f = T[n]
    if isinstance(f, str) and n.startswith('carry_'):                                     # what each calling carries, dropped on the blanket
        import hands, menus_set as MS; at = tc.Cam(**J['camera']).stage(A((0., .014, 2.22))); pl = dict(at=[float(at[0]), float(at[1])], y=.014, m=.34, ground=['cloth', '#5a4635', '#3b2c20', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, f, pl, 3.0); import cv2; sh = np.clip(cv2.GaussianBlur(sh, (0, 0), 3).astype(float) / .88, 0, 255).astype(np.uint8); Image.fromarray(im).save(os.path.join(out, n + '.png')); Image.fromarray(sh).save(os.path.join(out, n + '_s.png')); w['at'] = pl['at']; w['m'] = [0., .014, 2.22]; return n, w
    if isinstance(f, str):                                                                # a thing the game has, drawn for this place at its full fineness
        import spoils
        s = tc.Cam(**J['camera']).stage(A((GX[int(n[-1])], .014, 2.02))); pl = dict(at=[float(s[0]), float(s[1])], y=.014, m=(.27, .24, .215, .235)[int(n[-1])], ground=['cloth', '#5a4635', '#3b2c20', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, f, pl, 3.2); import cv2; sh = np.clip(cv2.GaussianBlur(sh, (0, 0), 3).astype(float) / .88, 0, 255).astype(np.uint8); Image.fromarray(im).save(os.path.join(out, n + '.png')); Image.fromarray(sh).save(os.path.join(out, n + '_s.png')); w['at'] = pl['at']; return n, w
    b = f(); V = np.concatenate([p[0].V for p in b.parts]); at = (0.0, .0, 4.42) if n == 'waystone' else (MID[0], .012, MID[1]) if n.startswith(('knife', 'hammer')) else (float(V[:, 0].mean()), .012, float(V[:, 2].mean())); s = tc.Cam(**J['camera']).stage(A(at)); pl = dict(at=[float(s[0]), float(s[1])], y=at[1], ground=['cloth', '#5a4635', '#3b2c20', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, b, pl, 3.2 if n[:3] in ('way', 'vow', 'spr', 'sig', 'cha', 'nam', 'owe', 'tom', 'fal', 'ten', 'bel', 'lit', 'out') else 2.4)
    if n[:4] in ('char', 'name', 'spre', 'fall', 'tent', 'belo', 'held', 'note', 'sign', 'head', 'vow_', 'slip', 'tag', 'coun'): import cv2; sh = np.clip(cv2.GaussianBlur(cv2.medianBlur(sh, 5), (0, 0), 3).astype(float) / .88, 0, 255).astype(np.uint8)      # broad flat sheets: the light under their edge is grainy
    Image.fromarray(im).save(os.path.join(out, n + '.png')); Image.fromarray(sh).save(os.path.join(out, n + '_s.png')); w['at'] = pl['at']; w['m'] = list(at); w['face'] = TAB.get(n); w['face2'] = FACE2.get(n); return n, w


def ship(src, names):
    """into the game: assets/art/ui/page (scripts/written_on.gd)"""
    D = os.path.join(ROOT, 'assets/art/ui/page'); os.makedirs(D, exist_ok=True); T_ = json.load(open(os.path.join(src, 'things.json'))); f = os.path.join(D, 'things.json'); O = json.load(open(f)) if os.path.exists(f) else {}
    for n in names: Image.open(os.path.join(src, n + '.png')).save(os.path.join(D, n + '.webp'), quality=92, method=6); Image.open(os.path.join(src, n + '_s.png')).convert('RGB').save(os.path.join(D, n + '_s.webp'), quality=90, method=6); O[n] = {k: T_[n][k] for k in ('o', 'w', 'so', 'sw', 'at', 'm', 'face', 'face2') if T_[n].get(k) is not None}
    json.dump(O, open(f, 'w'), separators=(',', ':'))
PAGE = 'sign spread charter name_0 name_1 name_2 note whet rope shield cuirass mark book still_light quick waystone vow_0 vow_1 vow_2 tome heading knife_lie hammer_0 hammer_lie slip_0 slip_1 slip_2 tag count fall_0 fall_1 lit_0 lit_1 lit_2 lit_3 out_0 out_1 out_2 out_3 tent_0 tent_1 tent_2 tent_3 below held'.split()


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); ns = [a for a in sys.argv[2:] if a[:2] != '--'] or list(T); f = os.path.join(out, 'things.json'); D = json.load(open(f)) if os.path.exists(f) else {}
    with get_context('spawn').Pool(min(4, len(ns))) as p:
        for n, w in p.imap_unordered(one, [(out, n) for n in ns]): D[n] = w; print(n, w['w'], flush=True); json.dump(D, open(f, 'w'), indent=1)
    if '--fate' in sys.argv:                                                              # the blow itself (scripts/card_fate.gd): hammer_<angle>, knife, knife_up
        F_ = os.path.join(ROOT, 'assets/art/ui/fate'); J = json.load(open(F_ + '/fate.json'))
        for n in ns: Image.open(os.path.join(out, n + '.png')).save(os.path.join(F_, n + '.webp'), quality=92, method=6); Image.open(os.path.join(out, n + '_s.png')).convert('RGB').save(os.path.join(F_, n + '_s.webp'), quality=90, method=6); J[n] = {k: D[n][k] for k in J.get(n, D[n]) if k in D[n]}
        json.dump(J, open(F_ + '/fate.json', 'w'), separators=(',', ':'))
    if '--ship' in sys.argv: ship(out, [n for n in ns if n in PAGE or n.startswith('carry_')])
