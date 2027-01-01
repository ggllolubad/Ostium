"""What every camp has (scripts/camp_view.gd), the same in every world: the blanket, the ring of stones with its logs, each hero's own cloth, and the things that lie on the blanket. The ground under them is
the place's own (camp_rooms.py). Built with the shop tables' kit, in two cameras: `far` as one sits at the fire, `near` leaning over the blanket.
    python3 tools/art/camp_set.py [--px 2.0] [--out dir] blanket hearth cloths things [ids]        nothing named: all
Metres: x right, y up, z away; the fire burns at (0, 0, 4.02), the eye sits at (0, 1.30, 0). Writes assets/art/camp/set/: blanket_far.webp, blanket_near.webp (the stage and what a wide window shows round it),
hearth_back.webp, hearth_front.webp (the fire burns between the two), cloth_<n>.webp (n 0..3 the four seats from the left, `near` the one leaned over; pale: the game gives it the hero's colour),
<id>.webp and <id>_s.webp for the things (shoot.py's three layers) and set.json: where each lies in stage px, and both cameras."""
import json, os, sys
import numpy as np, cv2
from multiprocessing import get_context
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); sys.path[:0] = [os.path.join(R, 'art/abbey_mock/ink3'), os.path.join(R, 'tools/art/items3d')]
from geo import *
import geo, render, table_cam as tc, table_kit as tk, kit, shoot, spoils
from kit import model, turned, split
A = np.array; ARGS = sys.argv[1:]; opt = lambda k, d: (ARGS.pop(ARGS.index(k) + 1), ARGS.remove(k))[0] if k in ARGS else d
PX = float(opt('--px', 2.0)); OUT = opt('--out', os.path.join(R, 'assets/art/camp/set')); os.makedirs(OUT, exist_ok=True)
FAR = dict(cx=0.0, cz=0.0, E=1.30, HZ=395.0, FL=1150.0, th=0.0, ph=.25); NEAR = dict(cx=0.0, cz=2.12, E=1.4256, HZ=500.0, FL=1400.0, th=0.0, ph=1.10); FIRE = (0.0, 0.0, 4.02)
LIGHT = dict(lamps=[[[0, .46, 3.80], '#ff9a4a', 2.1, .10, .9], [[0, 1.9, 2.9], '#ffb572', 1.35, .12, .5], [[0, 1.7, .3], '#ffd0a0', .42, .15, .3]], amb=[.040, .043, .050], expo=1.35, vig=0.0, focus=[0, 0])
LNEAR = dict(lamps=[[[0, .80, 3.95], '#ff9a4a', 3.4, .14, .60], [[.5, 1.7, 2.2], '#ffc890', .95, .20, .4]], amb=[.055, .056, .060], expo=1.30, vig=0.0, focus=[0, 0])
W2 = lambda s, a: (lambda x, z: a * (1 + geo.fbm(np.stack([x * 4, z * 5, 0 * x], -1), s, 2)))
BX, Z0, Z1 = 1.60, 1.40, 3.56          # the blanket: half its width, its near and far edge


class Set(tc.TableScene):
    def build(s): render.Scene.build(s)
    def shot(s, *a, **k): shoot._now[0] = s; return super().shot(*a, **k)


def scene(cam, L, seed=5):
    S = Set(tc.Cam(**cam), seed)
    for p, c, k, r, f in L['lamps']: S.lamp(p, c, k, r, 8, f)
    S.amb, S.expo, S.vig, S.focus, S.soot = tuple(L['amb']), L['expo'], L['vig'], tuple(L['focus']), (9, 10, 0); return S


def rise(x, z):
    """how it lies: long soft folds pulled from the corners, a few sharp ones where somebody sat, trodden flat in the middle"""
    f = W2(9, .005)(x, z)
    for a, b, k, w in ((-1.02, .10, .026, .034), (-.33, -.07, .014, .044), (.62, .12, .020, .034), (1.22, -.09, .024, .030)): f = f + k * np.exp(-((x - a - b * (z - 2.4) - .035 * np.sin(z * 4 + a * 9)) / w) ** 2) * (.35 + .65 * np.abs(np.sin(z * 1.7 + a * 3)))
    for a, b, k, w in ((1.86, .05, .020, .034), (3.12, -.04, .019, .038)): f = f + k * np.exp(-((z - a - b * x - .03 * np.sin(x * 3 + a)) / w) ** 2) * (.3 + .7 * np.abs(np.sin(x * 1.3 + a)))
    return f


def rect(x0, z0, x1, z1): return A([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], float)


def blanket(S, Z1=Z1, BX=BX, Z0=Z0):
    wd = BX - 1.60
    lo, hi = ('#5a4635', '#3b2c20'), ('#4f1d18', '#32110f')
    S.add(tk.sheet(tk.ragged(rect(-BX, Z0, BX, Z1), .03, .012, 11), .002, .009, rise, .026, 5, .012), 'cloth', *lo, (0, 520, .3, .10), shine=.02)
    for s in (-1, 1):      # woven bands across both ends, dark threads beside them
        for a, w, c in ((q_ + wd, w_, c_) for q_, w_, c_ in ((1.235, .070, hi), (1.125, .012, ('#26211f', '#161312')), (1.345, .012, ('#26211f', '#161312')), (1.045, .022, ('#7d6a48', '#544630')))):
            z = np.arange(Z0 + .010, Z1 - .006, .024); q = rng(int(a * 90) + 7 * s); n = lambda: np.cumsum(q.normal(size=len(z))) * .0007; S.add(tk.sheet(np.concatenate([np.stack([s * a - w + n(), z], 1), np.stack([s * a + w + n(), z], 1)[::-1]]), .0128, .0014, rise, .026, 6), 'cloth', *c, (0, 520, .3, .08), shine=.02, ink=.45)
        L = [tk.sheet(A([(s * (1.235 + wd) - .034, z), (s * (1.235 + wd), z - .043), (s * (1.235 + wd) + .034, z), (s * (1.235 + wd), z + .043)]), .0185, .0010, rise, .02, 3) for z in np.arange(Z0 + .12, Z1 - .08, .152)]; S.add(add(L), 'cloth', '#94804f', '#665534', (0, 520, .3, .10), shine=.02, ink=.4)      # lozenges woven into the band
        r = rng(40 + s); L = []      # its fringe: knotted cords, some gone
        for z in np.arange(Z0 + .03, Z1 - .02, .034):
            if r.random() < .07: continue
            l = r.uniform(.055, .105); q = r.normal() * .016; P = [(s * (BX - .015), .016, z), (s * (BX + l * .4), .013, z + q * .4), (s * (BX + l), .006, z + q)]; L.append(tube(smooth_path(P, 4), np.linspace(.0062, .0040, 9), 6)); L.append(ball(.0085, n=8).move(s * (BX + l * .38), .014, z + q * .4))
        S.add(add(L), 'straw', '#8a7550', '#5c4c34', shine=.04, ink=.7)
    for q, c, sd in (((-1.00, 2.98, -.56, 3.27), ('#66543c', '#46382a'), 3),):      # patches, sewn on
        P = tk.ragged(rect(*q) @ A([[1, .07], [-.05, 1]]) + (0, .02), .03, .004, sd); S.add(tk.sheet(P, .0135, .0018, rise, .02, sd), 'cloth', *c, (0, 640, .2, .12), shine=.02); mid = P.mean(0); S.add(tk.stitches(np.concatenate([P, P[:1]]) * .93 + mid * .07, .0172, .020, .013, .0021, rise=rise), 'straw', '#a9966a', '#7a6a48', ink=.7)
    for x, z, a, l in ():      # darns
        S.add(tk.stitches(A([(x - np.cos(a) * l / 2, z - np.sin(a) * l / 2), (x + np.cos(a) * l / 2, z + np.sin(a) * l / 2)]), .0165, .012, .008, .0018, rise=rise), 'straw', '#8a7a58', '#5a4c34', ink=.6)


GAPS = (-2.62, -.52)            # where the two great logs run out between the stones
def stones():
    """field stones: round once, broken by the frost and by the fire: flat faces, two split open; black on the side of the fire"""
    r = rng(12); out = []
    for i in range(12):
        a = -np.pi + (i + .5) / 12 * 2 * np.pi + r.normal() * .05
        if min(abs(np.angle(np.exp(1j * (a - g)))) for g in GAPS) < .20: continue
        q = .338 + r.normal() * .012; w, h, d = r.uniform(.135, .185), r.uniform(.092, .138), r.uniform(.105, .130); m = ball(w / 2, h / 2, d / 2, 30, .012, 60 + i, .30); V = m.V; fresh = None
        for k in range(6 + (i % 4 == 1)):      # faces struck off
            n = r.normal(size=3) * (1, .8, 1) + (0, .30, 0) + .55 * A((np.cos(a), 0, np.sin(a))); n /= np.linalg.norm(n); c = np.abs(n) @ (w / 2, h / 2, d / 2) * (r.uniform(.44, .66) if k < 6 else .24); t = V @ n - c; V = V - np.maximum(t, 0)[:, None] * n
            if k == 6: fresh = (n, c)
        m.V = V; roughen(m, .0055, 15, 70 + i, 3); roughen(m, .0018, 60, 90 + i, 2); m.crease = .82; ry, rx = -np.degrees(a) + 90 + r.normal() * 10, r.normal() * 5; m = m.rot('y', ry).rot('x', rx).move(np.cos(a) * q, h * .36, np.sin(a) * q); out.append((np.sin(a), m, i, fresh is not None))
    return out


def charred(b, a, c, r0, seed, side=1):
    """a log burnt from the middle: grey bark at its end, black scales further in, and the fire still in its cracks"""
    r = rng(seed); a, c = A(a, float), A(c, float); P = smooth_path([a, (a + c) / 2 + (0, .010, 0), c], 12); m = tube(P, np.linspace(r0, r0 * .78, len(P)), 18); roughen(m, .0062, 17, seed, 3); L = np.linalg.norm(c - a); D = (c - a) / L; u = lambda V: (V - a) @ D / L
    f = split(m, lambda V: .30 + .05 * np.sin(V[..., 0] * 70 + V[..., 1] * 90) - u(V)); b.wood(f[1], ('#6a543c', '#43311f')) ; b.add(f[0], 'wood', '#2a201c', '#100c0b', (3.0, 0, .5, .3), shine=.14, ink=.7)
    X = np.cross(D, (0, 1, 0)); X /= np.linalg.norm(X); Y = np.cross(X, D); at = lambda t, w, k=1.0: a + (c - a) * t + (0, .010 * np.sin(t * np.pi), 0) + (X * np.cos(w) + Y * np.sin(w)) * (r0 * (1 - .22 * t) * k)
    hot, dull = [], []
    for i in range(9):      # round the log and a little along it, as wood cracks when it burns
        t = .34 + .60 * (i + r.random() * .6) / 9; w = r.uniform(.2, 1.6) if side > 0 else r.uniform(1.5, 2.9); n = r.integers(4, 7); q = [at(t + .014 * r.normal() + .010 * k * r.choice((-1, 1)), w + .30 * k, 1.015) for k in range(n)]; (hot if t > .55 else dull).append(tube(A(q), np.interp(np.arange(n), [0, n / 2, n - 1], [.0008, .0042 if t > .55 else .0026, .0008]), 5))
    for i in range(4): t = r.uniform(.45, .8); w = r.uniform(.4, 1.5) if side > 0 else r.uniform(1.6, 2.7); hot.append(tube(A([at(t + .035 * k, w + .10 * r.normal(), 1.012) for k in range(4)]), [.0006, .0030, .0030, .0006], 5))
    b.glow(add(hot), '#ff8226', 1.5, ink=0); dull and b.glow(add(dull), '#c8380c', 1.0, ink=0)
    e = turned([(.0001, 0), (r0 * .92, 0), (r0 * .92, .004), (.0001, .006)], 0, 18).rot('z', 0); del e      # (its sawn end is the tube's own)


def coals(b, n, hot, R0, seed, front=False):
    r = rng(seed); G = [[], [], [], []]
    for i in range(n):
        a = r.uniform(-np.pi, 0) if front else r.uniform(0, 6.28); q = R0 * np.sqrt(r.random()); k = r.uniform(.009, .022); m = ball(k * 1.3, k * .8, k, 9, .002, seed + i); V = m.V
        for _ in range(4): nn = r.normal(size=3); nn /= np.linalg.norm(nn); V = V - np.maximum(V @ nn - k * .72, 0)[:, None] * nn
        m.V = V; m.crease = .9; G[0 if i < n * hot * .5 else 1 if i < n * hot else 2 if i % 3 else 3].append(m.rot('y', r.uniform(0, 360)).move(np.cos(a) * q, .026 + .030 * np.exp(-q * q / .02) + k * .4, np.sin(a) * q))
    b.glow(add(G[0]), '#ff8a2c', 1.5); b.glow(add(G[1]), '#d8440e', 1.05); b.add(add(G[2]), 'stone', '#2a2422', '#141010', (0, .6, 0), shine=0); b.add(add(G[3]), 'stone', '#8c857a', '#5e5850', (0, .6, 0), shine=0)


def hearth(b, part):
    b.add(add([ball(.004, .002, .004, 6).move(x, .002, z) for x in (-.50, .50) for z in (-.42, .42)]), 'stone', '#2a2422', '#161211', (0, .6, 0), shine=0)      # four crumbs: both halves are measured by them, so that they fit together
    if part == 'back':
        P = [((np.cos(a) * k, np.sin(a) * k)) for a in np.linspace(0, 2 * np.pi, 60)[:-1] for k in (.262 + .014 * np.sin(a * 5) + .010 * np.sin(a * 13),)]
        b.add(tk.sheet(A(P), .001, .003, lambda x, z: .026 * np.exp(-(x * x + z * z) / .03) + .007 * geo.fbm(np.stack([x * 30, 0 * x, z * 30], -1), 3, 3), .012, 4, .002), 'stone', '#5a5550', '#2a2624', (0, .9, 0), shine=0, ink=.12)      # ash, white where it lies loose
        coals(b, 46, .55, .23, 300); charred(b, (.16, .035, .27), (-.06, .16, -.02), .036, 5, -1); charred(b, (-.20, .035, .22), (.05, .19, -.01), .033, 6); charred(b, (.02, .04, .10), (.10, .15, .02), .026, 9)
    else:
        coals(b, 30, .7, .20, 500, True); charred(b, (-.475, .050, -.255), (.105, .165, .030), .043, 7, -1); charred(b, (.455, .048, -.245), (-.120, .150, -.020), .040, 8, 1); charred(b, (-.075, .035, -.235), (.02, .115, .03), .027, 11)
    for sn, m, i, fresh in stones():
        if (sn > -.12) == (part == 'back'):
            c = (('#77736d', '#4c4844'), ('#66656a', '#424044'), ('#7e7466', '#50483e'))[i % 3]; f = split(m, lambda V: .335 + .022 * np.sin(V[..., 1] * 80 + V[..., 0] * 40) - np.hypot(V[..., 0], V[..., 2]))      # soot where the fire looks at it
            b.add(f[0], 'stone', *(c if not fresh else ('#968c7c', '#6a6256')), (0, .9, 0), shine=.10); b.add(f[1], 'stone', '#3a3230', '#1a1514', (0, .9, 0), shine=.05)


@model('hearth_back')
def _hb(b): hearth(b, 'back')
@model('hearth_front')
def _hf(b): hearth(b, 'front')


@model('bedroll', turn=9)
def bedroll(b):
    m = turned([(.0001, -.31), (.080, -.31), (.098, -.292), (.103, -.20), (.097, -.17), (.103, -.12), (.106, 0), (.103, .12), (.097, .17), (.103, .20), (.098, .292), (.080, .31), (.0001, .31)], .100, 38); roughen(m, .0065, 15, 3, 3); b.cloth(m, ('#6b2f28', '#43201c'), stain=.25)
    for x in (-.245, .245): b.cloth(turned([(.1045, x - .011), (.1055, x - .008), (.1055, x + .008), (.1045, x + .011)], .100, 34), ('#8c7a54', '#5e5038'))      # its woven stripe
    for s in (-1, 1):
        t = np.linspace(0, 1, 80); a = t * 4.4 * 2 * np.pi; r = .010 + .072 * t; b.cord(tube(np.stack([0 * t + s * (.311 + .004 * np.cos(a * .5)), .100 + np.cos(a) * r, np.sin(a) * r], 1), .0044, 6), ('#532923', '#2c1714'))
        q = s * .17; b.leather(turned([(.1035, q - .016), (.1105, q - .014), (.1105, q + .014), (.1035, q + .016)], .100, 34), ('#5a3a22', '#38220f')); b.brass(kit.buckle((q, 0, -.030), .214, .021), .2)
        P = [(q + .004, .205, -.055), (q + .008, .165, -.100), (q + .012, .100, -.119), (q + .016, .052, -.112)]; b.leather(tube(smooth_path(P, 6), .0068, 6), ('#5a3a22', '#38220f'))


@model('whetstone', turn=-14)
def whetstone(b):
    m = rbox(.30, .046, .092, .007, (18, 3, 6), .004, 3); m.V[:, 1] -= .010 * np.exp(-(m.V[:, 0] / .10) ** 2) * (m.V[:, 1] > 0); roughen(m, .0012, 40, 4); b.add(m.move(0, .047, 0), 'stone', '#7e8a8c', '#59646a', (0, .5, 0), shine=.35)
    b.wood(rbox(.35, .026, .118, .006, (8, 1, 3), .003, 5).move(0, .013, 0), ('#5e4228', '#3e2b1b')); [b.wood(rbox(.016, .030, .118, .004).move(x, .037, 0), ('#6a4a2c', '#46301c')) for x in (-.162, .162)]
    L = [q.rot('z', 4).rot('y', -31).move(-.150, .072, -.095) for q in blade_()]; b.steel(L[0], .04); b.dark(L[1]); b.leather(L[2], ('#4a2c1c', '#2c1a10')); b.brass(L[3], .1)


def blade_():
    from kit import blade
    m = blade(.30, lambda t: .0150 * (1 - .45 * t) * min(1, (1 - t) / .16) ** .8, .0062, .075, y=0.0, fuller=.35); g = rbox(.013, .013, .088, .004, (1, 1, 4)).move(.072, 0, 0); h = tube(smooth_path([(-.050, 0, 0), (0, .001, 0), (.066, 0, 0)], 6), .0115, 10); p = ball(.017, n=12).move(-.060, 0, 0); return [m, g, h, p]


@model('anvil', turn=-16)
def anvil(b):
    b.wood(lathe([(.0001, 0), (.128, 0), (.124, .03), (.116, .15), (.0001, .15)], 26, .006, 4), ('#6a4a2c', '#46301c')); b.dark(lathe([(.1225, .040), (.1275, .042), (.1262, .064), (.1210, .066)], 28)); b.dark(lathe([(.1175, .118), (.1225, .120), (.1212, .138), (.1160, .140)], 28))
    q = lambda P, z0, z1: A(P)
    prof = [(-.070, .150), (.070, .150), (.062, .172), (.034, .184), (.030, .204), (.044, .222), (.088, .232), (.090, .272), (-.104, .272), (-.104, .240), (-.046, .226), (-.030, .204), (-.034, .184), (-.062, .172)]
    m = plate(A(prof), .078, .007); m.V = m.V[:, [0, 1, 2]] if np.ptp(m.V[:, 2]) < .1 else m.V[:, [0, 2, 1]]; m.V[:, 2] -= (m.V[:, 2].max() + m.V[:, 2].min()) / 2; w = np.clip((.19 - np.abs(m.V[:, 1] - .345) * 1.0) / .19, .6, 1); roughen(m, .0016, 24, 5); b.iron(m, .12, bright=.65)
    h = tube(smooth_path([(.086, .252, 0), (.140, .255, 0), (.196, .266, 0)], 7), np.linspace(.0205, .004, 15), 14); h.V[:, 2] *= 1.45; b.iron(h, .12, bright=.65); b.dark(rbox(.014, .003, .014, .001).move(-.080, .273, .008))
    # her hammer over the face, a stone waiting on it
    P = [(-.13, .292, -.105), (-.04, .290, -.045), (.05, .288, .016)]; b.wood(tube(smooth_path(P, 6), .0095, 9), ('#7a5a36', '#523a22')); m = rbox(.038, .040, .092, .006, (2, 2, 4)); b.steel(m.rot('y', 34).move(.058, .292, .022), .10)


@model('satchel_shut', turn=8)
def satchel_shut(b):
    pg = [(-.150, -.095), (.150, -.095), (.162, -.02), (.150, .095), (-.150, .095), (-.162, -.02)]; m = kit.puff(kit.outline(A(pg), .012, .002, 3), .110, 0, .010, 4, .30)[0]; b.leather(m, ('#6e4526', '#452818')); g = lambda x, z: .5 * (0 * x) + .112
    f = kit.puff(kit.outline(A([(-.156, -.098), (-.146, .02), (.146, .02), (.156, -.098), (.120, -.118), (-.120, -.118)]), .012, .002, 5), .030, .098, .010, 6, .5)[0]; b.leather(f, ('#7d5230', '#50301c'))
    for x in (-.075, .075): P = [(x, .134, .015), (x, .136, -.05), (x, .116, -.105), (x, .060, -.130), (x, .040, -.128)]; b.leather(sweep(smooth_path(P, 6), rbox(.026, .005, .001, .001).V[:4, :2] * 0 + A([(-.013, -.003), (.013, -.003), (.013, .003), (-.013, .003)])), ('#4a2c18', '#2e1a0e')); b.brass(kit.buckle((x, 0, -.108), .112, .016), .2)
    P = [(-.155, .075, .03), (-.215, .040, -.02), (-.235, .012, -.10), (-.170, .010, -.165), (-.050, .010, -.185), (.060, .010, -.170), (.130, .012, -.150)]; b.leather(tube(smooth_path(P, 9), .0085, 7), ('#5a3a22', '#38220f'))
    b.cloth(kit.puff(kit.outline(A([(.02, .03), (.13, .03), (.14, .10), (.03, .105)]), .010, .002, 8), .030, .100, .010, 9)[0], ('#8c7f64', '#5e5442')); r = tube(smooth_path([(-.12, .118, .07), (.0, .125, .078), (.05, .118, .075)], 6), .016, 12); b.cloth(r, ('#cbb88e', '#8e7a54'))      # a map's end looks out


@model('splint', turn=-24)
def splint(b):
    for z, a, l, sd in ((-.034, 1.5, .37, 3), (.036, -2.0, .35, 7)):      # two slats, whittled
        m = rbox(l, .013, .040, .005, (16, 2, 4), .006, sd); roughen(m, .0018, 26, sd); b.wood(m.rot('y', a).move(.004 * sd - .02, .012, z), ('#9a7a4c', '#6c5232'), worn=.7)
    for x, w, a in ((-.092, .046, 8), (.014, .050, -5), (.104, .042, 6)):      # linen round both
        t = np.linspace(0, 2 * np.pi, 30); pr = [(.0635 * np.sign(np.cos(q)) * abs(np.cos(q)) ** .55, .0135 + .0125 * np.sign(np.sin(q)) * abs(np.sin(q)) ** .7) for q in t[:-1]]
        for k in range(3):
            o = (k - 1) * w * .31; P = [(x + o + np.radians(a) * z * .9, y + .0016 * k + .0010, z) for z, y in pr]; m = sweep(A(P), A([(-w * .20, -.0011), (w * .20, -.0011), (w * .20, .0011), (-w * .20, .0011)]), closed=True, up=(1, 0, 0)); roughen(m, .0010, 60, k + int(abs(x) * 500), 2); b.cloth(m, ('#d8ccae', '#9c8f70'), w=700, stain=.12)
    P = [(.110, .030, .03), (.128, .024, .068), (.150, .010, .104), (.186, .004, .124), (.232, .003, .118)]; m = sweep(smooth_path(P, 9), A([(-.014, -.001), (.014, -.001), (.014, .001), (-.014, .001)])); b.cloth(m, ('#d8ccae', '#9c8f70'), w=700)      # its loose end
    b.wood(turned([(.0001, -.034), (.020, -.034), (.020, -.027), (.010, -.024), (.010, .024), (.020, .027), (.020, .034), (.0001, .034)], .020, 20).rot('y', 62).move(-.105, 0, .118), ('#6a4a2c', '#46301c')); b.cord(turned([(.0105, -.024), (.0175, -.021), (.0180, .0), (.0175, .021), (.0105, .024)], .020, 22).rot('y', 62).move(-.105, 0, .118), ('#3c3a36', '#22201e'))
    P = [(-.092, .036, .124), (-.050, .018, .142), (-.010, .004, .120), (.030, .003, .136), (.052, .004, .118)]; b.cord(tube(smooth_path(P, 9), .0014, 5), ('#3c3a36', '#22201e')); t = np.linspace(-1.15, 1.15, 18); b.steel(tube(np.stack([.078 + .034 * np.sin(t), .0045 + 0 * t, .150 - .034 * np.cos(t)], -1), np.linspace(.0030, .0008, 18), 7), 0)      # thread and a curved needle


@model('satchel', turn=-10)
def satchel(b):
    """the satchel the game's coins and cards go into (inventory_src/satchel_mesh.py), as a solid, standing open"""
    D = np.load(os.path.join(R, 'art/process/handover/inventory_src/satchel.npz')); m = tube(smooth_path([(-.09, .115, .01), (-.02, .128, -.005), (.05, .118, .012)], 8), .030, 14); roughen(m, .006, 24, 3); b.cloth(m, ('#7a6c52', '#54472f'))
    for i, n in enumerate(D['names']):
        mat, tone = str(n).split('|'); V = D['V%d' % i].astype(float); m = Mesh(V, D['F%d' % i], crease=.5); m.T = V.copy() * 1.2; kind = {'leather': 'leather', 'rope': 'straw', 'iron': 'iron'}[mat]; c = kit.tone(tone, 1.2, 1.1); b.add(m.one(), kind, c, kit.tone(c, .62), (0, 26, .4) if mat == 'iron' else (0, 0, 0), shine=.22, ink=.45 if mat == 'rope' else .9)


class _As:
    """what the rooms' props are built into, taken for a thing's parts"""
    def __init__(s, b): s.b, s.glows = b, []
    def add(s, *a, **k): s.b.add(*a, **k)
    def lamp(s, *a, **k): pass


@model('lantern', stands=True, turn=0)
def lantern(b):
    """their lantern, set down in the middle where no fire is lit (inv_B5). Its light is laid on in the game"""
    import props; props.lantern(_As(b), (0, .150, 0), .335, k=0, s=.86, ry=16)
    b.parts = [(m, 'emit', '#f29038', None, (1.05,), dict(shine=0, shadow=False, ink=.6)) if kind == 'glass' else (m, kind, c1, c2, p, k) for i, (m, kind, c1, c2, p, k) in enumerate(b.parts) if i != 2]      # 2: the chain it would hang from
    t = np.linspace(0, 2 * np.pi, 30)[:-1]; w = .088 * .86; fl = [(np.sin(q) * .020 * (1 - .45 * np.cos(q)), .150 - .052 + .040 * (1 - np.cos(q)) * (1.0 + .12 * np.sin(q))) for q in t]      # the flame seen through the horn
    for k, (col, z) in enumerate((('#ffc868', 1.0), ('#fff0c4', .55))):
        q = plate([(x * z, (y - .100) * z + .102) for x, y in fl], .0012).move(0, 0, -w * (1.03 + .02 * k)); b.glow(add([q.copy().rot('y', 90 * a + 16) for a in range(4)]), col, 1.2, ink=0)


@model('lamp', stands=True, turn=0)
def lamp(b): lantern(b)


@model('socket', turn=0)
def socket(b):
    """an empty setting for a rune: an iron frame riveted on, four claws open, a bed of dark felt"""
    w, h, k = .040, .050, .009; b.cloth(rbox(w * 1.7, .004, h * 1.7, .001).move(0, .003, 0), ('#1c1614', '#120e0d'))
    b.iron(add([rbox(2 * w + k, .012, k, .003, (6, 1, 1), .001, 3).move(0, .008, s_ * h) for s_ in (-1, 1)] + [rbox(k, .012, 2 * h - k, .003, (1, 1, 6), .001, 5).move(s_ * w, .008, 0) for s_ in (-1, 1)]), .1, bright=.7)
    for x in (-1, 1):
        for z in (-1, 1): b.brass(tube(smooth_path([(x * (w + .004), .012, z * (h + .004)), (x * (w - .002), .021, z * (h - .002)), (x * (w - .012), .019, z * (h - .014))], 5), np.linspace(.0052, .0022, 11), 8), .1); b.dark(ball(.0042, .0030, .0042, 9).move(x * (w + .001), .016, 0))


@model('nothing', turn=0)
def nothing(b):
    """a place where something could lie: a line of stitches in the cloth"""
    t = np.linspace(0, 2 * np.pi, 70)[:-1]; q = np.stack([np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .7 * .10, np.sign(np.sin(t)) * np.abs(np.sin(t)) ** .7 * .12], 1); b.cord(tk.stitches(np.concatenate([q, q[:1]]), .001, .013, .009, .0016), ('#b0a68e', '#7a725e'), ink=.4)


@model('brigandine_open', turn=-5)
def brigandine_open(b):
    """the shop's brigandine with its neck seen into: linen lining inside the back, a turned collar round it, instead of a black hole"""
    import gear
    was, gear.neck = gear.neck, lambda *a, **k: None
    try: kit.MODELS['a_brigandine']['f'](b)
    finally: gear.neck = was
    a = np.linspace(0, 2 * np.pi, 41)[:-1]; E = lambda k, z=0: [(np.cos(q) * .033 * k, .110 + z + np.sin(q) * .019 * k) for q in a]; b.cloth(tk.sheet(A(E(1.0)), .024, .002, lambda x, z: -.010 * np.exp(-((z - .098) / .010) ** 2) + .0012 * np.sin(x * 420), .005, 4), ('#b3a07a', '#6e6046'), w=700, stain=.3)
    b.dark(plate([(x, z - .0105) for x, z in E(.62)], .0008).place((0, .0262, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)), c=('#3a2c22', '#241a14'), shine=0); b.leather(tube([(x, .030 + .006 * (z > .110), z) for x, z in E(1.02)], .0028, 8, closed=True), ('#6a4a32', '#3e2a1a')); b.cord(tk.stitches(A(E(1.02) + E(1.02)[:1]), .0365, .006, .005, .0008), ('#c9b98c', '#8a7a58'), ink=.3)


# everything the company can carry, seen from where the eye sits (for the inventory): far_<id>, lying a little propped up as in the approved picture
CARRY = {'w_': .345, 'a_': .315, 't_': .262, 'r_': .115, 'rl_': .13, 'fl_': .125}
def carried():
    import gear, relics, relics_iron, relics_wild, relics_holy, relics_craft, supplies, callings
    return {'far_' + i: (800, 620, next(CARRY[p] for p in sorted(CARRY, key=len, reverse=True) if i.startswith(p)), -16) for i in kit.MODELS if i.startswith(tuple(CARRY))}


def cut_out(S, px, win, spp=1.5):
    im = (np.clip(S.shot(px, win, spp=spp), 0, 1) * 255 + .5).astype(np.uint8); cov = np.asarray(S.g['oid']) >= 0; ink = np.asarray(S.inkA); al = np.where(cov, 1., ink)
    return np.dstack([np.where(cov[..., None], im, (render.INK * 255).astype(np.uint8)), (al * 255).astype(np.uint8)]).astype(np.uint8)


def save(p, name, q=90): Image.fromarray(p, 'RGBA' if p.shape[2] == 4 else 'RGB').save(os.path.join(OUT, name), quality=q, method=5)


def crop(p, win, px):
    ys, xs = np.nonzero(p[..., 3] > 4); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; return p[y0:y1, x0:x1], [round(float(v), 2) for v in (win[0] + x0 / px, win[1] + y0 / px, (x1 - x0) / px, (y1 - y0) / px)]


SEATS = (194, 548, 1052, 1406)
def cloth(S, view, x):
    C = S.cam; g = lambda a, b: rise(a, b) * .8 + .002
    if view == 'far': q = tk.lay(C, [(x - 160, 540), (x + 160, 540), (x + 172, 812), (x - 172, 812)], 0.0)
    else: q = rect(-.74, NEAR['cz'] + .425, .74, NEAR['cz'] + 1.25)
    S.add(tk.sheet(tk.ragged(q, .02, .005, x), .019, .005, g, .02, 7, .005), 'cloth', '#a8a29a', '#77716a', (0, 620, .2, .06), shine=.02); mid = q.mean(0); P = q * .95 + mid * .05; S.add(tk.stitches(np.concatenate([P, P[:1]]), .0245, .014, .012, .0016, rise=g), 'straw', '#8c867c', '#5e5850', ink=.6)


def deck_cloth(S):
    """the same cloth spread wide under a deck that is laid out (leaned over): it was carried folded, the creases stay; a hem sewn in pale thread, a woven band inside it"""
    C = S.cam; q = tk.lay(C, [(72, 858), (1528, 858), (1508, 158), (92, 158)], 0.0); x0, x1, z0, z1 = q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max(); w, d, cx, cz = x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2; R_ = lambda t, k: np.exp(-(t / k) ** 2)
    g = lambda a, b: rise(a, b) * .8 + .002 + .0062 * R_(a - cx - .008 * np.sin(b * 11), .008) + .0050 * R_(a - cx + w * .25 + .006 * np.sin(b * 9), .008) + .0050 * R_(a - cx - w * .25 + .005 * np.sin(b * 8 + 1), .008) + .0056 * R_(b - cz - .006 * np.sin(a * 7), .008)
    S.add(tk.sheet(tk.ragged(q, .02, .0045, 3), .019, .005, g, .012, 7, .004), 'cloth', '#a8a29a', '#6f6962', (0, 620, .25, .10), shine=.02); mid = q.mean(0); half = np.abs(q - mid).max(0)
    for k, r, c, st in ((.020, .0017, ('#cfc6b4', '#8a8272'), (.016, .009)), (.046, .0011, ('#3c3834', '#262320'), (.010, .002)), (.062, .0011, ('#3c3834', '#262320'), (.010, .002)), (.054, .0016, ('#d8cfba', '#938a76'), (.022, .016))):
        P = mid + (q - mid) * (1 - k / half); S.add(tk.stitches(np.concatenate([P, P[:1]]), .0250, st[0], st[1], r, rise=g), 'straw', *c, ink=.5)


# id, stage px of its middle, metres wide, propped up toward us
PLACES = {'bedroll': (396, 716, .50, 0), 'rl_field_kettle': (668, 706, .335, 0), 'whetstone': (936, 726, .42, -10), 'tools_3': (1206, 728, .36, -12), 'food': (172, 850, .19, -8), 'food_2': (172, 850, .23, -8), 'food_3': (172, 850, .26, -8), 'tools': (1428, 806, .17, -10),
          'medicine_3': (800, 722, .40, -8), 'anvil': (520, 706, .34, 0), 'cull': (1078, 728, .33, -12), 'lamp': (1330, 704, .42, 0), 'satchel': (258, 726, .33, 0), 'r_wrath': (418, 772, .085, -12), 'r_iron': (468, 790, .085, -12), 'purse_open': (1470, 850, .20, 0), 'medicine': (1428, 800, .15, 0)}


# the same, seen as one leans over the blanket: near_<id>
OVER = {'near_medicine': (480, 420, .30, 0), 'near_fl_salts': (806, 420, .20, 0), 'near_splint': (1132, 420, .34, 0), 'near_purse_open': (150, 470, .25, 0), 'near_socket': (800, 420, .078, 0), 'near_nothing': (800, 420, .26, 0), 'near_brigandine_open': (800, 420, .27, 0), 'near_anvil': (1330, 640, .34, 0)}


def one(id):
    x, y, m, t = {**PLACES, **OVER, **(carried() if id.startswith('far_') else {})}[id]; J = dict(camera=FAR, light=LIGHT) if id in PLACES or id.startswith('far_') else dict(camera=NEAR, light=LNEAR); im, sh, w = shoot.quiet(shoot.shoot, J, id if id in PLACES else id.split('_', 1)[1], dict(at=[x, y], y=.016, m=m, tilt=t, ground=['plain', '#8a7a66', None, [0, 0, 0]]), 2.4 * PX / 2)
    im, sh = (np.asarray(Image.fromarray(q).resize((q.shape[1] * 2 // 3, q.shape[0] * 2 // 3), Image.LANCZOS)) for q in (im, sh)) if id.startswith('far_') else (im, sh)
    save(im, id + '.webp', 92); Image.fromarray(sh, 'RGB').save(os.path.join(OUT, id + '_s.webp'), quality=88, method=5); print(id, w['w'], flush=True); return id, dict({k: w[k] for k in ('o', 'w', 'so', 'sw')}, at=[x, y])


def flat(job):
    k, view, x = job; cam, L = (FAR, LIGHT) if view == 'far' else (NEAR, LNEAR); win = (-400, -126, 2000, 1210) if view == 'far' else (-400, -126, 2000, 1126); S = scene(cam, L)
    if k == 'deck': deck_cloth(S); name = 'cloth_deck'
    elif k == 'blanket': blanket(S, Z1 if view == 'far' else 3.74, x or BX, .98 if x else Z0); name = 'blanket_' + ('wide' if x else view)
    else: cloth(S, view, x); name = 'cloth_' + (str(SEATS.index(x)) if view == 'far' else 'near'); win = (x - 240, 500, x + 240, 860) if view == 'far' else win
    p, r = crop(cut_out(S, PX, win), win, PX); save(p, name + '.webp'); print(name, r, flush=True); return name, r


def ring(part):
    name = part if part == 'lantern' else 'hearth_' + part; wide = .44 if part == 'lantern' else 1.0
    J = dict(camera=FAR, light=dict(LIGHT, lamps=[[[0, .20, 4.00], '#ff8a38', 1.5, .10, 2.6], [[0, 1.6, 3.4], '#ffb070', .9, .2, .5], [[0, 1.7, .3], '#ffd0a0', .30, .15, .3]])); c = tc.Cam(**FAR).stage(A(FIRE)); im, sh, w = shoot.quiet(shoot.shoot, J, name, dict(at=[float(c[0]), float(c[1])], y=0.0, m=wide, ground=['plain', '#8a7a66', None, [0, 0, 0]]), 2.4 * PX / 2)
    if part != 'lantern': im = np.array(im); nl, lb, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 8).astype(np.uint8)); im[np.isin(lb, [i for i in range(1, nl) if st[i, 4] < .02 * st[1:, 4].max()])] = 0      # the four crumbs have done their work
    save(im, name + '.webp', 92); Image.fromarray(sh, 'RGB').save(os.path.join(OUT, name + '_s.webp'), quality=88, method=5); print(part, w, flush=True); return name, dict({k: w[k] for k in ('o', 'w', 'so', 'sw')}, at=[round(float(v), 2) for v in c])


if __name__ == '__main__':
    f = os.path.join(OUT, 'set.json'); T = json.load(open(f)) if os.path.exists(f) else {}; T.update(far=FAR, near=NEAR, fire=FIRE); want = ARGS or ['blanket', 'hearth', 'lantern', 'cloths', 'things', 'carried']; n = int(os.environ.get('JOBS', '1'))
    flats = ([('blanket', v, x) for v, x in (('far', 0), ('near', 0), ('far', 2.14))] if 'blanket' in want else []) + ([('cloth', 'far', x) for x in SEATS] + [('cloth', 'near', 0)] if 'cloths' in want else []) + ([('deck', 'near', 0)] if 'cloths' in want or 'deck' in want else []); ids = [i for i in (*PLACES, *OVER) if i in want or 'things' in want] + (sorted(i for i in carried() if 'carried' in want or i in want) if any(i.startswith(('far_', 'carried')) for i in want) else [])
    with get_context('fork').Pool(n) as p:
        T.update(dict(p.map(flat, flats, 1))); T.update(dict(p.map(ring, (['back', 'front'] if 'hearth' in want else []) + (['lantern'] if 'lantern' in want else []), 1))); T.update(dict(p.map(one, ids, 1)))
    json.dump(T, open(f, 'w'), separators=(',', ':'), sort_keys=True)
