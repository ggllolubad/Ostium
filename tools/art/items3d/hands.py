"""What each calling keeps on the ground before their cards in a fight: the thing that IS their innate skill (Cole, 2026-12-23, scripts/hand_thing.gd).
Made for that place, after the heroes' own designs (assets/art/<calling>.png); seen about 75 px high, so each is stout and has an outline of its own.
The paths dress a calling differently but never change its innate, so there are nine; the Elementalist's has six, one for each course they can be attuned to.
    python3 tools/art/items3d/hands.py [calling ...]  ->  assets/art/ui/hands/<name>.webp and <name>_s.webp (its shadow, black, clear ground), things.json
Colours are drawn in a plain light, a little warm from the upper left; the game lays the room's own colour over them."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import shoot
from kit import *
from geo import *
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); OUT = R + '/assets/art/ui/hands/'
TAU = 2 * np.pi
HUE = {'fire': '#e2521f', 'frost': '#6fb4e8', 'lightning': '#f0b41e', 'water': '#2f6fc0', 'toxin': '#6cb038', 'void': '#8a5fd6'}
ORDER = ['fire', 'frost', 'lightning', 'water', 'toxin', 'void']
rb = lambda P, w, th=.0016, up=.0016: thick(grid(lambda u, v: tuple(np.moveaxis(_strip(P, w, up)[(u * 40).round().astype(int), (v * 4).round().astype(int)], -1, 0)), 40, 4), th)
def _strip(P, w, up):
    P = smooth_path(P, 12); P = np.stack([np.interp(np.linspace(0, 1, 41), np.linspace(0, 1, len(P)), P[:, i]) for i in range(3)], 1); d = np.gradient(P, axis=0); s = np.cross(d, (0, 1., 0)); s /= np.linalg.norm(s, axis=1)[:, None] + 1e-9
    w = np.interp(np.linspace(0, 1, 41), np.linspace(0, 1, np.size(w)), np.atleast_1d(w)); return np.stack([P + s * (w / 2 * v)[:, None] + A((0, up * np.cos(v * 3), 0)) for v in np.linspace(-1, 1, 5)], 1)


@model('hand_bulwark', turn=24, size=1.12)
def _(b):
    """the church door he carries, tall and dark, black iron on it and red paint run down it, with a bar laid across: Bar the Door"""
    W, D, T = .046, .128, .016; wd = ('#56341d', '#2f1c0f')
    for i in range(4): x = -W + i * W / 2; b.wood(box(x + .0008, x + W / 2 - .0008, 0, T, -D + .002 * (i % 2), D - .003 * ((i + 1) % 2), .0022, (3, 1, 16), .0010, i + 2), wd, worn=.08)
    b.wood(box(W - .001, W + .011, -.0 + .0002, T + .003, -D, D, .0024, (1, 1, 16), .0012, 8), ('#3a2213', '#201209'), worn=.08)
    blk = ('#2a2b32', '#16171b'); dull = dict(shine=.22, gloss=8)
    for z in (-.096, -.002, .096):       # strap hinges, broad at the post and tapering to a point
        b.dark(slab(sg.Polygon([(-W - .006, z - .0085), (.012, z - .0062), (.030, z + .0010), (.012, z + .0070), (-W - .006, z + .0085)]), .0052, 0, .0002, .005, 3, .0014).move(0, T - .0006, 0), blk, **dull); b.dark(ball(.0095, .0075, .0095, 12).move(-W - .004, T + .002, z), blk, **dull); b.steel(add([ball(.0026, .0020, .0026, 7).move(x, T + .0050, z) for x in (-.032, -.014, .003)]), 0, ('#8d929c', '#5c606a'))
    b.dark(box(.020, .038, T - .002, T + .0050, -.056, -.026, .002), blk, **dull); b.paint(add([ball(.0030, .0016, .0030, 10).move(.029, T + .0052, -.036), box(.0278, .0302, T + .004, T + .0062, -.048, -.037, .0004)]), '#050404')
    b.paint(add([tube([(-.030 + k * .0072, T + .0010, .058), (-.0288 + k * .0072, T + .0010, .082)], .0012, 5) for k in range(5)] + [tube([(-.035, T + .0012, .076), (.004, T + .0012, .064)], .0012, 5)]), '#d9caa0', ink=.15)
    red = '#8e1a12'; b.paint(add([slab(sg.Polygon([(-.012, -.044), (.010, -.040), (.011, -.053), (.002, -.058), (-.009, -.055)]), .0008, 0, .0002, .004, 4, .0002).move(0, T, 0)] + [tube([(x - .016, T + .0006, -.052), (x - .0154, T + .0006, z - .012)], [w, w * .45], 6) for x, z, w in ((.007, -.066, .0024), (.013, -.082, .0030), (.019, -.072, .0024), (.024, -.092, .0022))] + [ball(.0040, .0010, .0034, 9).move(.000, T + .0004, -.026), ball(.0022, .0008, .0022, 8).move(-.008, T + .0004, -.020)]), red, ink=.15)
    y = T + .012; b.wood(box(-.080, .084, T + .004, T + .022, .016, .038, .003, (16, 2, 2), .0016, 9).rot('y', -8), ('#7a5030', '#442a18'), worn=.35)
    for x in (-.032, .028): b.dark(add([box(x - .0070, x + .0070, T - .002, T + .0255, .0095, .0150, .0014), box(x - .0070, x + .0070, T - .002, T + .0255, .0392, .0448, .0014), box(x - .0070, x + .0070, T + .0215, T + .0262, .0095, .0448, .0014)]).rot('y', -8), blk, **dull)


@model('hand_duelist', turn=36, size=1.28)
def _(b):
    """rapier and parrying dagger crossed on the red sash"""
    b.cloth(rb([(-.110, .004, -.052), (-.050, .006, -.030), (.010, .005, -.050), (.062, .006, -.018), (.120, .004, -.034)], [.030, .040, .034, .040, .024], .0020, .0030), ('#b3221a', '#6e120e'), 420, 0, shine=.15)
    def sword(L, x0, w, y, gr):
        P = [(blade(L, lambda t: w * (1 - .45 * t) * min(1, (1 - t) / .10) ** .7, .0062, x0, y=y, fuller=0), 'steel')]
        P.append((rod(x0 - gr, x0 - .010, .0092, .0092, y), 'leather')); P.append((wrap(x0 - gr + .004, x0 - .014, .0098, .0034, 6, y), 'leather')); P.append((ball(.0135, n=12).move(x0 - gr - .008, y, 0), 'brass'))
        P.append((turned([(.0001, x0 - .010), (.018, x0 - .010), (.027, x0 - .002), (.029, x0 + .007), (.0265, x0 + .008), (.0001, x0 + .001)], y + .004, 26), 'cup')); P.append((tube(smooth_path([(x0 - .012, y, -.044), (x0 - .008, y, -.02), (x0 - .008, y, .02), (x0 - .012, y, .044)], 5), .0046, 8), 'cup')); P.append((add([ball(.0074, n=10).move(x0 - .012, y, s * .046) for s in (-1, 1)]), 'cup'))
        P.append((tube(smooth_path([(x0 - .010, y, .030), (x0 - .034, y + .004, .036), (x0 - gr, y + .002, .012)], 6), .0036, 7), 'cup')); return P
    for P, a, dx, dz in ((sword(.315, -.085, .0120, .020, .068), 0, 0, 0), (sword(.125, -.036, .0120, .036, .056), 74, -.004, .010)):
        for m, k in P:
            m = m.rot('y', a).move(dx, 0, dz)
            if k == 'steel': b.steel(m, 0, ('#c6ccd6', '#7c8292'))
            elif k == 'leather': b.leather(m, ('#3c2a22', '#221712'))
            elif k == 'brass': b.brass(m, .02, ('#cfa044', '#6e5024'))
            else: b.steel(m, .05, ('#a8adb8', '#6a6e78'))


@model('hand_hexweaver', turn=-12, size=1.0)
def _(b):
    """their poppet: a pale stitched head on a dark sack of a body, worn, straw coming out of it, a bone needle through it on red thread: Transference"""
    dk, oc = ('#5c4630', '#33251a'), ('#8c6e3a', '#54401f')
    for a_, c_, r0, r1 in (((-.016, .018, -.050), (-.024, .015, -.088), .0170, .0140), ((.014, .018, -.050), (.022, .014, -.080), .0165, .0150)): b.cloth(soft((a_, c_, r0, r1), seed=3), dk, 260, .5)
    b.cloth(soft(((-.026, .024, .020), (-.050, .021, .012), .0135, .0125), ((-.050, .021, .012), (-.072, .017, -.006), .0125, .0150), seed=5), oc, 260, .5); b.cloth(soft(((.026, .024, .022), (.052, .020, .026), .0135, .0150), seed=6), oc, 260, .5)      # one arm is shorter
    b.cloth(sdf(lambda p: smin(smin(s_ell(p, (0, .026, .016), (.033, .027, .030)), s_ell(p, (.001, .028, -.026), (.040, .030, .036)), .02), s_ell(p, (-.022, .020, -.044), (.020, .018, .018)), .012), (-.055, 0, -.075), (.055, .066, .06), .004), dk, 260, .6)
    b.cloth(sdf(lambda p: np.maximum(s_ell(p, (0, .029, .040), (.027, .025, .020)), .024 - p[..., 2]), (-.04, 0, .015), (.04, .06, .07), .0036), oc, 260, .4)
    for z, r, c in ((.022, .0365, '#9b7c36'), (.016, .0372, '#9b7c36'), (-.030, .0425, '#7a1c16')): b.cord(rope([(np.cos(a) * r, .026 + np.sin(a) * (.0305 if z > 0 else .0330), z + .002 * np.sin(a * 3)) for a in np.linspace(.10, np.pi - .10, 14)], .0030, 2), (c, mix(c, '#1a0e08', .5)))
    h = roughen(ball(.036, .031, .038, 26, .002, 5), .0016, 60, 3).move(.004, .032, .082); b.cloth(h, ('#c3b48c', '#7f704f'), 260, .5); Y = lambda x, z: .032 + .031 * np.sqrt(max(0, 1 - ((x - .004) / .036) ** 2 - ((z - .082) / .038) ** 2))
    for x, rr in ((-.0085, .0085), (.0175, .0078)): b.paint(ball(rr, .0022, rr * 1.06, 14).move(x, Y(x, .084) - .0004, .084), '#0d0907', shine=0)
    sg_ = lambda x0, z0, x1, z1, w=.0012: tube([(x0, Y(x0, z0) + .0005, z0), (x1, Y(x1, z1) + .0005, z1)], w, 5); b.paint(add([sg_(-.004, .066, .015, .064)] + [sg_(x, .0615, x + .001, .0690, .0010) for x in (-.001, .006, .012)] + [sg_(.004, .104, .008, .119), sg_(.0010, .107, .0100, .109, .0010), sg_(.0025, .113, .0110, .115, .0010)]), '#2a1710', ink=.3)
    st = rng(4); b.cord(add([tube([(.026 + st.uniform(-.004, .004), .046, -.020 + st.uniform(-.006, .006)), (.040 + st.uniform(-.004, .010), .058 + st.uniform(-.006, .008), -.024 + st.uniform(-.016, .016))], .0016, 5) for _ in range(9)]), ('#c4a252', '#7d6328')); b.paint(ball(.0100, .0050, .0125, 10).move(.0260, .0440, -.020), '#1c120c')
    b.cloth(slab(sg.Polygon([(-.030, -.012), (-.008, -.009), (-.007, -.031), (-.028, -.034)]), .0016, .0, .0006, .004, 3, .0006).rot('z', 14).move(.002, .0585, 0), ('#6f5a44', '#43342a'), 200, .4); b.paint(add([tube([(x, .0625 + .001 * k, z), (x + .0038, .0632 + .001 * k, z + .0008)], .0008, 4) for k, (x, z) in enumerate(((-.0315, -.016), (-.0315, -.025), (-.0085, -.014), (-.0085, -.025)))]), '#c9b88c', ink=.2)
    n0, n1 = A((-.070, .066, -.040)), A((.070, .042, .012)); b.bone(tube([n0, n0 + (n1 - n0) * .5, n1], [.0050, .0042, .0010], 9), ('#ded2b0', '#94855f')); b.bone(ball(.0066, n=10).move(*n0), ('#ded2b0', '#94855f'))
    b.leather(tube(smooth_path([tuple(n0), (-.096, .040, -.050), (-.102, .006, -.074), (-.072, .004, -.104), (-.030, .004, -.112), (.012, .004, -.100)], 7), .0027, 6), ('#a8241a', '#64120c'))


def signet(b, y, on):
    """the copper sigil disc of six stones; the one they are attuned to burns"""
    g = lambda q: q.rot('x', 8).move(0, y, -.004)
    cu = lambda q, c='#74391f': b.add(g(q), 'plain', c, None, (0, 0, 0), shine=.10, gloss=16)
    cu(lathe([(.0001, 0), (.046, 0), (.0490, .003), (.0490, .008), (.0455, .0115), (.0400, .0095), (.0001, .0095)], 44)); cu(lathe([(.0001, .0095), (.0125, .0095), (.0120, .0140), (.0001, .0150)], 24), '#8a4a28'); b.paint(g(ringy((0, .0098, 0), .0165, .0008, 'y', 30)), '#5a2a16', ink=.1)
    for i, e in enumerate(ORDER):
        a = np.pi / 2 - i * TAU / 6; x, z = np.cos(a) * .0285, np.sin(a) * .0285; lit = e == on
        b.dark(g(lathe([(.0001, .0085), (.0122, .0085), (.0122, .0108), (.0001, .0108)], 18).move(x, 0, z)), ('#3a2a22', '#241812')); m = g(ball(.0092 if not lit else .0165, .0060 if not lit else .0125, .0092 if not lit else .0165, 18).move(x, .0108, z))
        if lit: b.glow(m, HUE[e], 1.35); b.glow(g(ball(.0082, .0044, .0082, 12).move(x - .001, .0212, z + .001)), mix(HUE[e], '#ffffff', .72), 1.5); b.lights.append(((x, y + .030, z - .004), HUE[e], 1.5))
        else: b.gem(m, mix(HUE[e], '#1a1210', .66), .02, shine=.5)
    b.leather(tube(smooth_path([(0, y + .008, .044), (.012, y + .010, .062), (.040, y + .004, .070), (.064, y + .001, .058)], 6), .0030, 6), ('#3a2418', '#20120a'))
def book(on):
    def f(b):
        """the book of courses, the signet lying on it: Signet"""
        W, D, T = .066, .084, .028; c = ('#8a2f22', '#4e160e'); r = .0045
        b.leather(box(-W, W, 0, r, -D, D, .0018, (6, 1, 6), .0008, 1), c); b.leather(box(-W, W, T, T + r, -D, D, .0018, (8, 1, 8), .0010, 2), c)
        b.leather(sweep([(-W + .002, T / 2 + r / 2, z) for z in np.linspace(-D, D, 5)], [(np.cos(a), np.sin(a)) for a in np.linspace(0, TAU, 21)[:-1]], np.tile([.0090, (T + r) / 2 + .0002], (5, 1)), up=(0, 1, 0)), c)
        P = box(-W + .004, W - .005, r, T, -D + .005, D - .005, .001, (1, 6, 1), .0004, 3); P.T = np.stack([P.V[:, 0] + P.V[:, 2], P.V[:, 1] * 9, P.V[:, 2] * 0], 1); b.add(P, 'sheet', '#e0d2a8', '#a08a5a', (0, 0, 0, .5), shine=.05)
        y = T + r; b.brass(add([box(x0, x1, y - .001, y + .0026, z0, z1, .0010) for x0, x1 in ((-W + .008, -W + .024), (W - .016, W + .001)) for z0, z1 in ((-D - .001, -D + .016), (D - .016, D + .001))]), .05, ('#c99a42', '#6e4f20')); signet(b, y + .0005, on)
    return f
for e in ORDER: model('hand_elementalist_' + e, turn=-14, size=1.0)(book(e))


@model('hand_alchemist', turn=0, size=1.0, stands=True, lean=20)
def _(b):
    """his green flask on an iron trivet over a flame, a copper coil at its neck: Brew"""
    a3 = np.radians((90, 210, 330)); b.dark(ringy((0, .052, 0), .040, .0046, 'y', 34), ('#4c505a', '#2c2e36')); b.dark(add([tube(smooth_path([(np.cos(a) * .040, .054, np.sin(a) * .040), (np.cos(a) * .052, .026, np.sin(a) * .052), (np.cos(a) * .058, .0030, np.sin(a) * .058), (np.cos(a) * .068, .0030, np.sin(a) * .068)], 5), .0046, 8) for a in a3]), ('#4c505a', '#2c2e36'))
    b.stone(lathe([(.0001, 0), (.026, 0), (.030, .008), (.026, .012), (.0001, .011)], 26).move(0, 0, -.026), ('#8a6a4c', '#5a4430')); b.flame((0, .012, -.040), .062, 1.5, 2)
    c = A((0, .104, 0)); Rr = .056; b.gem(sdf(lambda p: smax(smin(np.linalg.norm((p - c) * (1, 1.12, 1), axis=-1) - (Rr - .005), s_ell(p, (0, .072, 0), (.050, .020, .050)), .02), p[..., 1] - .112 - .0024 * np.sin(p[..., 0] * 70), .003), (-.07, .040, -.07), (.07, .13, .07), .0040), '#8fd02a', .55)
    b.glass(sdf(lambda p: smin(smin(np.linalg.norm((p - c) * (1, 1.12, 1), axis=-1) - Rr, s_ell(p, (0, .074, 0), (.055, .024, .055)), .02), s_cap(p, (0, .142, 0), (0, .180, 0), .0165, .0150), .016), (-.07, .040, -.07), (.07, .197, .07), .0042), '#5f8a4e'); b.glass(ringy((0, .188, 0), .0165, .0040, 'y', 24), '#5f8a4e', .5)
    b.wood(lathe([(.0001, .180), (.0125, .180), (.0145, .208), (.0001, .210)], 16), ('#a77b4c', '#6e4b2a'))      # no bubbles: three of them are a face
    q = np.linspace(0, 1, 46); hx = [(.026 * np.cos(t * TAU * 2.6 + 2.2) + .010 * 0, .150 + .024 * t, .026 * np.sin(t * TAU * 2.6 + 2.2)) for t in q]; b.copper(tube(hx + [(.050, .176, -.010), (.078, .162, -.014), (.086, .130, -.016), (.082, .112, -.018)], .0044, 8), ('#d98a5c', '#8c4a30'))


@model('hand_oracle', turn=22, size=1.0)
def _(b):
    """the wrist hourglass on its red ribbon, the sand running bright: Hasten"""
    y = .042; w = ('#5a3a2c', '#33201a')
    for s_ in (-1, 1): b.wood(turned([(.0001, s_ * .076 - .009), (.042, s_ * .076 - .009), (.046, s_ * .076 - .004), (.046, s_ * .076 + .004), (.042, s_ * .076 + .009), (.0001, s_ * .076 + .009)], y + .004, 36), w, 3, .5)
    b.brass(add([turned([(.0040, -.068), (.0058, -.030), (.0070, 0), (.0058, .030), (.0040, .068)], 0, 10).move(0, y + .004 + np.cos(a) * .036, np.sin(a) * .036) for a in np.radians((62, 165, 256))]), .05, ('#b98c3c', '#64481f'))
    b.glow(turned([(.0001, .008), (.012, .014), (.0255, .032), (.0265, .052), (.0001, .060)], y + .002, 26), '#f2a83a', 1.05); b.glow(turned([(.0001, -.060), (.018, -.058), (.0235, -.044), (.0060, -.012), (.0026, .010), (.0001, .012)], y - .004, 24), '#f2a83a', 1.05)
    b.glass(turned([(.0001, -.067), (.026, -.065), (.0325, -.048), (.0290, -.024), (.0110, -.008), (.0058, 0), (.0110, .008), (.0290, .024), (.0325, .048), (.026, .065), (.0001, .067)], y + .004, 34), '#a8b8c4', .16)
    b.cloth(rb([(.084, .040, -.006), (.112, .020, -.018), (.112, .004, -.050), (.074, .004, -.072), (.028, .004, -.066), (-.020, .004, -.080)], [.014, .019, .021, .022, .021, .016]), ('#c0281c', '#74130d'), 500, 0, shine=.3); b.dark(ringy((.088, .038, .004), .0100, .0030, 'z', 16), ('#5a5e68', '#34363e'))


@model('hand_vessel', turn=0, size=.98, stands=True, lean=26)
def _(b):
    """a pale cup with the six inks banded round it, breath and a bead of fire standing in it: Draw Breath"""
    P = lambda y: np.interp(y, [.026, .034, .050, .070, .092, .112], [.014, .034, .052, .061, .064, .0665])
    b.add(lathe([(.0001, 0), (.036, 0), (.038, .004), (.018, .012), (.0125, .020), (.014, .026), (.034, .034), (.052, .050), (.061, .070), (.064, .092), (.0665, .112), (.0640, .1145), (.0605, .112), (.058, .092), (.050, .070), (.030, .052), (.0001, .046)], 48), 'stone', '#c4b9a2', '#7f7566', (0, .25, 0), shine=.35, gloss=16)
    # the six inks, laid on with a worn brush: broken, thick and thin, two of them strong, runs under them
    q = rng(7); C6 = {'fire': '#a8321c', 'frost': '#6f8f9f', 'lightning': '#a98438', 'water': '#2f466e', 'toxin': '#56683a', 'void': '#3f3350'}; Q = lambda a, y, o=.0008: (np.cos(a) * (P(y) + o), y, np.sin(a) * (P(y) + o))
    for i, e in enumerate(ORDER):
        y0 = .1035 - i * .0104; a = q.uniform(0, 1.2); end = a + TAU * .97
        while a < end:
            ln_ = q.uniform(.5, 1.5) if e in ('fire', 'water') else q.uniform(.22, .8); aa = np.linspace(a, min(a + ln_, end), 14); th = q.uniform(.0024, .0034) if e in ('fire', 'water') else q.uniform(.0011, .0022); wv = q.uniform(-.0012, .0012)
            b.paint(tube([Q(t, y0 + wv * np.sin((t - a) * 3), .0002) for t in aa], th * np.clip(np.minimum(np.linspace(.25, 5, 14), np.linspace(5, .15, 14)), 0, 1), 6), mix(C6[e], '#8d8474', 0 if e in ('fire', 'water') else q.uniform(.15, .45)), ink=.08)
            if e in ('fire', 'water') and q.random() < .8: t = q.uniform(a, min(a + ln_, end)); L_ = q.uniform(.012, .030); b.paint(tube([Q(t, y0, .0003), Q(t + .01, y0 - L_ * .5, .0003), Q(t + .012, max(y0 - L_, .032), .0003)], [.0016, .0011, .0015], 6), C6[e], ink=.05)
            a += ln_ + (q.uniform(.05, .16) if e in ('fire', 'water') else q.uniform(.18, .60))
    b.paint(lathe([(.0001, .070), (.040, .070), (.0530, .084), (.0588, .102), (.0578, .102), (.0001, .076)], 40), '#3a3026', ink=.1); b.gem(lathe([(.0001, .0870), (.0552, .0866), (.0001, .0874)], 40), '#7a4a14', .12)      # lamp oil, and a wick in a float of cork
    b.wood(lathe([(.0001, .0868), (.0175, .0868), (.0185, .0900), (.0165, .0935), (.0001, .0940)], 22).move(0, 0, -.004), ('#7d5a38', '#4a321e')); b.paint(tube([(0, .0935, -.004), (.0012, .1010, -.004)], [.0032, .0024], 7), '#17100c'); b.flame((0, .0975, -.006), .074, 1.15, 4, False)


@model('hand_pursuivant', turn=-34, size=1.12)
def _(b):
    """the crossbow on its side, spanned by a windlass with two cranks: Windlass"""
    y = .020; b.wood(box(-.120, .100, .004, .034, -.0125, .0125, .004, (16, 2, 2), .0012, 4), ('#7c4a28', '#4a2a18')); b.wood(box(-.150, -.100, .003, .036, -.0160, .0150, .006, (6, 2, 2), .0012, 5), ('#7c4a28', '#4a2a18'))
    P = smooth_path([(.052, y, -.108), (.078, y, -.070), (.092, y, -.030), (.094, y, 0), (.092, y, .030), (.078, y, .070), (.052, y, .108)], 6); n = len(P); t = np.linspace(-1, 1, n); b.steel(sweep(P, [(np.cos(a), np.sin(a)) for a in np.linspace(0, TAU, 13)[:-1]], np.stack([.0050 + .0050 * (1 - np.abs(t)), .0085 + .0060 * (1 - np.abs(t))], 1), up=(0, 1, 0)), .05, ('#aeb6c4', '#6c7280'))
    b.cord(add([rope([(.094 + dx, .036, dz * .016), (.082 + dx, .037, 0), (.094 + dx, .036, -dz * .016)], .0042, 2) for dx in (-.004, .004) for dz in (1, -1)]), ('#d8c99c', '#94835a')); b.cord(add([tube([(.052, y + .004, s * .107), (-.034, y + .017, s * .004)], .0052, 7) for s in (-1, 1)]), ('#e6dab4', '#a2925f'))
    b.dark(tube(smooth_path([(.100, y, -.014), (.128, y, -.020), (.138, y, 0), (.128, y, .020), (.100, y, .014)], 5), .0046, 8), ('#5a5e68', '#34363e')); b.wood(turned([(.0001, -.028), (.0150, -.028), (.0165, -.022), (.0120, -.018), (.0120, .018), (.0165, .022), (.0150, .028), (.0001, .028)], 0, 18).rot('y', 90).move(-.128, .046, 0), ('#a0703c', '#64431f'))
    b.cord(add([rope([(-.128 + np.cos(a) * .0140, .046 + np.sin(a) * .0140, z) for a in np.linspace(0, TAU, 14)], .0034, 1) for z in (-.011, -.004, .004, .011)] + [tube([(-.114, .052, s * .006), (-.036, y + .019, s * .003)], .0026, 6) for s in (-1, 1)]), ('#e6dab4', '#a2925f'))
    for s in (-1, 1): b.iron(tube([(-.128, .046, s * .026), (-.128, .046, s * .046), (-.128 - s * .034, .046 + .010, s * .050), (-.128 - s * .036, .056, s * .052)], .0074, 8), .1, ('#868c98', '#6a4028')); b.wood(tube([(-.128 - s * .034, .056, s * .050), (-.128 - s * .036, .057, s * .084)], [.0098, .0088], 10), ('#b98448', '#744c26'))


@model('hand_billman', turn=52, size=1.10)
def _(b):
    """the head of his bill on a stub of its shaft: spike, back spur and the hook: Hook"""
    y = .014; b.wood(rod(-.150, -.030, .0115, .0115, y, 12, .0, 3, .0012), ('#7a5230', '#4a301c')); b.dark(rod(-.060, .012, .0140, .0120, y, 14), ('#454954', '#292b33')); b.steel(add([ball(.0036, n=8).move(x, y + .0128, 0) for x in (-.046, -.026, -.006)])); b.cord(wrap(-.120, -.082, .0128, .0036, 6, y), ('#b99a5c', '#74602f'))
    H = outline([(-.006, -.008), (.010, -.040), (.022, -.066), (.050, -.082), (.086, -.080), (.112, -.062), (.128, -.034), (.122, -.022), (.108, -.040), (.094, -.044), (.090, -.030), (.098, -.012), (.150, -.0045), (.176, 0), (.150, .0055), (.066, .010), (.058, .020), (.050, .046), (.040, .020), (.026, .011), (-.006, .010)], .004, .0003, 3)
    b.steel(slab(sg.Polygon([(p[0], p[-1]) for p in np.asarray(H.exterior.coords if hasattr(H, 'exterior') else H)]), .011, .0010, .0004, .0036, 2, .004).move(0, y - .0055, 0), .04, ('#9aa1ae', '#7b828e')); b.add(tube(smooth_path([(.026, y + .0062, -.064), (.050, y + .0062, -.077), (.086, y + .0062, -.075), (.108, y + .0062, -.059), (.121, y + .0062, -.036)], 6), .0030, 6), 'iron', '#dfe4ec', '#b4bac6', (0, 4, .3), shine=1.4, gloss=24, ink=.1)
    b.paint(add([ball(.0062, .0012, .0044, 10).move(.112, y + .0066, -.052), ball(.0034, .0012, .0030, 8).move(.100, y + .0066, -.064)]), '#8e1712', ink=.2)


def table():
    J = json.load(open(R + '/assets/art/hub/tables/smithy/table.json')); L = J['light']; L['lamps'] = [[[-1.75, 2.2, 5.6], '#fff0d8', 3.6, .2, .16], [[1.8, 2.2, 2.6], '#a8bce0', .9, .3, .11], [[-.2, 1.72, 4.12], '#ffe6c4', 2.6, .06, 1.3], [[.4, 2.4, .8], '#dfe6f4', 1.2, .35, .11]]; L['amb'] = [.075, .076, .084]; L['expo'] = 1.02
    p = dict(J['places']['gear_n']); p.pop('px', None); p['ground'] = ['plain', '#7a7a7a', '#7a7a7a', [0, 0, 0, 0]]; return J, p


def main(which, px=6.0):
    J, pl = table(); os.makedirs(OUT, exist_ok=True); f = OUT + 'things.json'; M = json.load(open(f)) if os.path.exists(f) else {}
    for i in [k for k in shoot.kit.MODELS if k.startswith('hand_') and (not which or any(k[5:].startswith(w) for w in which))]:
        im, sh, w = shoot.quiet(shoot.shoot, J, i, pl, px) if hasattr(shoot, 'quiet') else shoot.shoot(J, i, pl, px); n = i[5:]; Image.fromarray(im).save(OUT + n + '.webp', quality=92, method=6)
        q = (255. - sh[..., 0]); hh, ww = q.shape; e = np.minimum(np.minimum(np.arange(ww), ww - 1 - np.arange(ww))[None] / (.20 * ww), np.minimum(np.arange(hh), hh - 1 - np.arange(hh))[:, None] / (.20 * hh)); e = np.clip(e, 0, 1); s = np.zeros((hh, ww, 4), np.uint8); s[..., 3] = q * e * e * (3 - 2 * e)      # a long shadow fades out before its picture ends
        Image.fromarray(s).save(OUT + n + '_s.webp', quality=80, method=6); M[n] = dict(w=w['w'], so=[round(w['so'][k] - w['o'][k], 2) for k in (0, 1)], sw=w['sw']); print(n, im.shape, M[n], flush=True)
    json.dump(M, open(f, 'w'), indent=0, sort_keys=True)


if __name__ == '__main__': main(sys.argv[1:])
