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


def stones():
    r = rng(12); out = []
    for i in range(11):
        a = i / 11 * 2 * np.pi + r.normal() * .06; q = .335 + r.normal() * .012; w, h, d = r.uniform(.150, .190), r.uniform(.088, .128), r.uniform(.105, .130)
        m = ball(w / 2, h / 2, d / 2, 24, .010, 60 + i, .30); roughen(m, .020, 8, 70 + i, 2); roughen(m, .0022, 46, 90 + i, 2); m.crease = .55; m = m.rot('y', -np.degrees(a) + 90 + r.normal() * 8).rot('x', r.normal() * 5).move(np.cos(a) * q, h * .40, np.sin(a) * q); out.append((np.sin(a), m, i))
    return out


def hearth(b, part):
    r = rng(5)
    if part == 'back':
        P = [((np.cos(a) * k, np.sin(a) * k)) for a in np.linspace(0, 2 * np.pi, 40)[:-1] for k in (.27 + .02 * np.sin(a * 5),)]
        b.add(tk.sheet(A(P), .004, .012, lambda x, z: .030 * np.exp(-(x * x + z * z) / .03) + .008 * geo.fbm(np.stack([x * 30, 0 * x, z * 30], -1), 3, 3), .012, 4, .01), 'stone', '#3a3634', '#1e1b1a', (0, .9, 0), shine=0, ink=.5)      # ash
        for (x0, y0, z0), (x1, y1, z1), r0 in (((-.27, .03, -.08), (.14, .125, .06), .034), ((.26, .03, -.10), (-.12, .130, .05), .031), ((-.12, .03, .22), (.05, .150, -.05), .030), ((.15, .03, .20), (-.02, .165, -.04), .028), ((-.02, .035, -.25), (.02, .14, .06), .032)):
            P = smooth_path([(x0, y0, z0), ((x0 + x1) / 2, (y0 + y1) / 2 + .006, (z0 + z1) / 2 + .008), (x1, y1, z1)], 9); m = tube(P, np.linspace(r0, r0 * .82, len(P)), 13); roughen(m, .007, 16, int(abs(x0) * 900) + 3, 3); u = lambda v: np.hypot(v[..., 0], v[..., 2]) - .165 + .03 * np.sin(v[..., 0] * 60)
            f = split(m, u); b.add(f[0], 'wood', '#241a16', '#0f0b0a', (2.0, 0, .3, .2), shine=.10, ink=.8); b.wood(f[1], ('#5a4632', '#3c2c1e'))
        L = []
        for i in range(34): a, q, k = r.uniform(0, 6.28), .19 * np.sqrt(r.random()), r.uniform(.010, .021); m = ball(k * 1.3, k * .8, k, 8, .003, i); L.append(m.move(np.cos(a) * q, .030 + .035 * np.exp(-q * q / .02) + k * .4, np.sin(a) * q))
        b.glow(add(L[:16]), '#ff7a24', 1.5); b.glow(add(L[16:27]), '#e8480f', 1.1); b.add(add(L[27:]), 'stone', '#2a2422', '#161211', (0, .6, 0), shine=0)
    for s, m, i in stones():
        if (s > -.30) == (part == 'back'): c = (('#6d6a66', '#47433f'), ('#5f5e60', '#3e3c3e'), ('#756c60', '#4c443b'))[i % 3]; b.add(m, 'stone', c[0], c[1], (0, .9, 0), shine=.10)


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
    P = [(-.235, .010, -.085), (-.262, .012, -.135), (-.215, .012, -.170), (-.165, .012, -.145), (-.175, .010, -.095)]; m = kit.puff(tk.ragged(A([(-.27, -.17), (-.14, -.18), (-.12, -.09), (-.25, -.075)]), .02, .004, 3), .020, 0, .008, 3)[0]; b.cloth(m, ('#8c7f64', '#5e5442'), stain=.6)      # an oily rag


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
    c = turned([(.0001, -.040), (.020, -.040), (.020, .012), (.0001, .018)], 0, 16).rot('z', 90).move(0, .070, 0); b.wax(c, '#e8cf98')


# everything the company can carry, seen from where the eye sits (for the inventory): far_<id>, lying a little propped up as in the approved picture
CARRY = {'w_': .345, 'a_': .315, 't_': .262, 'r_': .115, 'rl_': .13, 'fl_': .125}
def carried():
    import gear, relics, relics_iron, relics_wild, relics_holy, relics_craft, supplies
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
    else: q = rect(-.74, NEAR['cz'] + .34, .74, NEAR['cz'] + 1.25)
    S.add(tk.sheet(tk.ragged(q, .02, .005, x), .019, .005, g, .02, 7, .005), 'cloth', '#a8a29a', '#77716a', (0, 620, .2, .06), shine=.02); mid = q.mean(0); P = q * .95 + mid * .05; S.add(tk.stitches(np.concatenate([P, P[:1]]), .0245, .014, .012, .0016, rise=g), 'straw', '#8c867c', '#5e5850', ink=.6)


# id, stage px of its middle, metres wide, propped up toward us
PLACES = {'bedroll': (396, 716, .50, 0), 'rl_field_kettle': (668, 706, .335, 0), 'whetstone': (936, 726, .42, -10), 'tools_3': (1206, 728, .36, -12), 'food': (172, 850, .19, -8), 'food_2': (172, 850, .23, -8), 'food_3': (172, 850, .26, -8), 'tools': (1428, 806, .17, -10),
          'medicine_3': (800, 722, .40, -8), 'anvil': (520, 706, .34, 0), 'cull': (1078, 728, .33, -12), 'rl_wreckers_lantern': (1330, 716, .25, 0), 'satchel': (258, 726, .33, 0), 'r_wrath': (418, 772, .085, -12), 'r_iron': (468, 790, .085, -12), 'purse_open': (1470, 850, .20, 0), 'medicine': (1428, 800, .15, 0)}


# the same, seen as one leans over the blanket: near_<id>
OVER = {'near_medicine': (480, 420, .30, 0), 'near_fl_salts': (806, 420, .20, 0), 'near_splint': (1132, 420, .34, 0), 'near_purse_open': (150, 470, .25, 0), 'near_anvil': (1330, 640, .34, 0)}


def one(id):
    x, y, m, t = {**PLACES, **OVER, **(carried() if id.startswith('far_') else {})}[id]; J = dict(camera=FAR, light=LIGHT) if id in PLACES or id.startswith('far_') else dict(camera=NEAR, light=LNEAR); im, sh, w = shoot.quiet(shoot.shoot, J, id if id in PLACES else id.split('_', 1)[1], dict(at=[x, y], y=.016, m=m, tilt=t, ground=['plain', '#8a7a66', None, [0, 0, 0]]), 2.4 * PX / 2)
    im, sh = (np.asarray(Image.fromarray(q).resize((q.shape[1] * 2 // 3, q.shape[0] * 2 // 3), Image.LANCZOS)) for q in (im, sh)) if id.startswith('far_') else (im, sh)
    save(im, id + '.webp', 92); Image.fromarray(sh, 'RGB').save(os.path.join(OUT, id + '_s.webp'), quality=88, method=5); print(id, w['w'], flush=True); return id, dict({k: w[k] for k in ('o', 'w', 'so', 'sw')}, at=[x, y])


def flat(job):
    k, view, x = job; cam, L = (FAR, LIGHT) if view == 'far' else (NEAR, LNEAR); win = (-400, -126, 2000, 1210) if view == 'far' else (-400, -126, 2000, 1126); S = scene(cam, L)
    if k == 'blanket': blanket(S, Z1 if view == 'far' else 3.74, x or BX, .98 if x else Z0); name = 'blanket_' + ('wide' if x else view)
    else: cloth(S, view, x); name = 'cloth_' + (str(SEATS.index(x)) if view == 'far' else 'near'); win = (x - 240, 500, x + 240, 860) if view == 'far' else win
    p, r = crop(cut_out(S, PX, win), win, PX); save(p, name + '.webp'); print(name, r, flush=True); return name, r


def ring(part):
    name = part if part == 'lantern' else 'hearth_' + part; wide = .44 if part == 'lantern' else .84
    J = dict(camera=FAR, light=dict(LIGHT, lamps=[[[0, .24, 4.02], '#ff9040', .75, .12, 2.2], [[0, 1.6, 3.4], '#ffb070', .9, .2, .5], [[0, 1.7, .3], '#ffd0a0', .30, .15, .3]])); c = tc.Cam(**FAR).stage(A(FIRE)); im, sh, w = shoot.quiet(shoot.shoot, J, name, dict(at=[float(c[0]), float(c[1])], y=0.0, m=wide, ground=['plain', '#8a7a66', None, [0, 0, 0]]), 2.4 * PX / 2)
    save(im, name + '.webp', 92); Image.fromarray(sh, 'RGB').save(os.path.join(OUT, name + '_s.webp'), quality=88, method=5); print(part, w, flush=True); return name, dict({k: w[k] for k in ('o', 'w', 'so', 'sw')}, at=[round(float(v), 2) for v in c])


if __name__ == '__main__':
    f = os.path.join(OUT, 'set.json'); T = json.load(open(f)) if os.path.exists(f) else {}; T.update(far=FAR, near=NEAR, fire=FIRE); want = ARGS or ['blanket', 'hearth', 'lantern', 'cloths', 'things', 'carried']; n = int(os.environ.get('JOBS', '1'))
    flats = ([('blanket', v, x) for v, x in (('far', 0), ('near', 0), ('far', 2.14))] if 'blanket' in want else []) + ([('cloth', 'far', x) for x in SEATS] + [('cloth', 'near', 0)] if 'cloths' in want else []); ids = [i for i in (*PLACES, *OVER) if i in want or 'things' in want] + (sorted(i for i in carried() if 'carried' in want or i in want) if any(i.startswith(('far_', 'carried')) for i in want) else [])
    with get_context('fork').Pool(n) as p:
        T.update(dict(p.map(flat, flats, 1))); T.update(dict(p.map(ring, (['back', 'front'] if 'hearth' in want else []) + (['lantern'] if 'lantern' in want else []), 1))); T.update(dict(p.map(one, ids, 1)))
    json.dump(T, open(f, 'w'), separators=(',', ':'), sort_keys=True)
