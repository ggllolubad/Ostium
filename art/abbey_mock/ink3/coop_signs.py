"""Co-op's signs and screens as solids (2026-12-26): the hanging company sign of the abbey yard (two ways, A and B), the
gate you stand before under "Play Together" (C) and the board of house rules (D).
    python3 coop_signs.py <a|b|c|d> <out.png> [--px 2.4] [--n 4] [--show wall|door|bar]      (--show: one layer of the gate on clear ground, for the way in)
Everything is laid out in stage px on one plane that stands square to the eye, so that names and numbers, which the game
writes itself, are never aslant; boards, irons and chains stand before and behind that plane and show their sides.
<out>.json says where the game's words go. The sign has a clear ground (RGBA)."""
import json, sys
import numpy as np
from base import *
import geo, shell, props as pr

OAKS = [('#86623c', '#6c4e31'), ('#6a4c31', '#543c28'), ('#94703f', '#775833'), ('#6b5a48', '#57493b')]      # two near tones each: names have to be read on them
PALE_ = ('#b39a6c', '#87704a')
IRON_ = ('#5c5f6a', '#5a3a28')
BRASS_ = ('#b08a42', '#6a5530')


class Plane:
    """a scene seen square on: pt(sx, sy, out) is the point `out` metres before the plane at that stage pixel"""
    def __init__(s, U, FL, HZ, seed):
        s.U, s.Z, s.HZ = U, FL / U, HZ
        s.S = Scene(dict(cx=0.0, cz=0.0, E=0.0, HZ=HZ, FL=FL), seed)
        s.words = []; s.layer = 'wall'; s.show = None; s.skip = set()      # show: only this layer is seen, the others still cast their shadows; skip: layers that are not there at all
        add_ = s.S.add; s.S.add = lambda m, *a, **k: None if s.layer in s.skip else add_(m, *a, **{**k, 'see': k.get('see', True) and (s.show is None or s.show == s.layer)})

    def m(s, px): return px / s.U
    def pt(s, sx, sy, out=0.0): return np.array([(sx - 800) / s.U, (s.HZ - sy) / s.U, s.Z - out])
    def poly(s, P): return [((x - 800) / s.U, (s.HZ - y) / s.U) for x, y in P]
    def word(s, text, box, size, font='sc', **k): s.words.append(dict(text=text, box=[round(float(v), 1) for v in box], size=size, font=font, layer=s.layer, **k))


def plank(G, x0, y0, x1, y1, th=.05, out=0.0, c=OAKS[0], seed=1, wear=.0035, tilt=0.0, worn=.5, grey=.04, r=.007, along='x', bow=.0):
    """a board whose face stands at the plane + out; its grain along x, its edges knocked about"""
    w, h = G.m(x1 - x0), G.m(y1 - y0)
    if along == 'x': m = rbox(w, h, th, r, (max(3, int(w / .05)), max(2, int(h / .04)), 1), wear, seed, 13, chips=2)
    else:
        m = rbox(h, w, th, r, (max(3, int(h / .05)), max(2, int(w / .04)), 1), wear, seed, 13, chips=2); V = m.V.copy(); m.V[:, 0], m.V[:, 1] = -V[:, 1], V[:, 0]
    if bow: m.V[:, 2] += bow * (m.V[:, 0] / (w / 2)) ** 2
    if tilt: m.rot('z', tilt)
    c_ = G.pt((x0 + x1) / 2, (y0 + y1) / 2, out); m.move(c_[0], c_[1], c_[2] + th / 2)
    G.S.add(m, 'wood', c[0], c[1], (1.15, grey, .16, worn * .5), shine=.14)
    return m


def shaped(G, P, th=.05, out=0.0, c=OAKS[0], seed=1, bevel=.006, holes=(), kind='wood', p=(1.15, .05, .12, .25), **k):
    m = (holed(G.poly(P), [G.poly(h) for h in holes], th, bevel) if holes else plate(G.poly(P), th, bevel)); m.T = m.V.copy() + rng(seed).random(3) * 9
    m.move(0, 0, G.Z - out); G.S.add(m, kind, c[0], c[1], p, **{'shine': .14, **k}); return m


def sharp(m): m.crease = .9995; return m      # a flat plate: no light smeared over its triangles


def iron(G, m, rust=.06, c=IRON_, **k): G.S.add(m, 'iron', c[0], c[1], (rust, 9, .35), **{'shine': .6, 'gloss': 12, **k})
def brass(G, m, **k): G.S.add(m, 'plain', '#a47a36', None, (0, 0, 0), **{'shine': .5, 'gloss': 10, **k})      # rubbed smooth: the game's brass has marks that read as wood on a small flat thing


def nail(G, x, y, out, r=4.0, seed=1):
    m = lathe([(.0001, .55), (.45, .5), (.85, .25), (1, 0), (1, -.4)], 9, crease=.4).scale(G.m(r)).rot('x', -90); m.move(*G.pt(x, y, out)); iron(G, m, .1)


def strap(G, x0, y0, x1, y1, out, seed=1, nails=(), gilt=False):
    m = rbox(G.m(x1 - x0), G.m(y1 - y0), .011, .003, (4, max(4, int((y1 - y0) / 8)), 1), .0016, seed, 34, chips=2); c = G.pt((x0 + x1) / 2, (y0 + y1) / 2, out); m.move(c[0], c[1], c[2]); G.S.add(m, 'plain', '#8d6a16', None, (0, 0, 0), shine=.55, gloss=12) if gilt else iron(G, m, .16, ('#4a4c55', '#5a3a28'), shine=.16)
    for x, y in nails: nail(G, x, y, out + .003, 3.2)


def eye(G, x, y, r=6.0, out=.0, th=1.7, turn=0):
    a = np.linspace(0, 2 * np.pi, 13)[:-1]; m = tube(np.stack([np.cos(a) * G.m(r), np.sin(a) * G.m(r), 0 * a], 1), G.m(th), 7, closed=True)
    if turn: m.rot('y', turn)
    iron(G, m.move(*G.pt(x, y, out)), .08)


def links(G, x, y0, y1, out=-.02, link=15.0, th=2.0, seed=1):
    iron(G, chain(tuple(G.pt(x, y0, out)), tuple(G.pt(x, y1, out)), G.m(link), G.m(th), seed=seed), -.4, ('#5a5d66', '#5a5d66'))


def lamp(G, x, y, out, size=1.0, k=1.0, top=None, seed=1, reach=.5, ry=20):
    """an iron lantern with horn panes, its flame seen in it: the light everything here is seen by"""
    S = G.S; p = G.pt(x, y, out); w, h = G.m(15 * size), G.m(46 * size); P = []
    for a in (-1, 1):
        for b in (-1, 1): P.append(beam((a * w, -h * .5, b * w), (a * w * .92, h * .5, b * w * .92), w * .17, w * .17, .001, .0004))
    for yy, hh in ((-h * .5, .30), (0, .10), (h * .5, .24)):
        for a in (-1, 1): P += [beam((-w, yy, a * w), (w, yy, a * w), w * .14, w * hh, .001, .0004), beam((a * w, yy, -w), (a * w, yy, w), w * .14, w * hh, .001, .0004)]
    P.append(rbox(2.7 * w, w * .22, 2.7 * w, .001).move(0, -h * .5 - w * .2, 0))
    e = w * 1.42; P.append(lathe([(e * 1.22, h * .5), (e * 1.26, h * .55), (e * .8, h * .74), (e * .34, h * .90), (e * .30, h * 1.0), (e * .38, h * 1.03), (e * .08, h * 1.12)], 4, crease=.9).rot('y', 45))
    a = np.linspace(0, 2 * np.pi, 13)[:-1]; P.append(tube(np.stack([np.cos(a) * w * .42, h * 1.18 + np.sin(a) * w * .42, 0 * a], 1), w * .085, 6, closed=True))
    m = add(P).rot('y', ry).move(*p); m.T += 3; iron(G, m, .05, shadow=False)
    q = [plate([(-w * .92, -h * .48), (w * .92, -h * .48), (w * .86, h * .48), (-w * .86, h * .48)], .0012).move(0, 0, -w * .96).rot('y', 90 * i) for i in range(4)]
    S.add(add(q).rot('y', ry).move(*p), 'glass', '#f0a848', p=(1.5,), shadow=False, ink=.6)
    if top is not None: links(G, x, top, y - 46 * size * 1.2, out, 11 * size, 1.5 * size, seed)
    S.lamp(tuple(p), '#ffc080', k, .012, 8, reach); S.glows.append((tuple(p), .5 * size * 400 / G.U, '#ffa850', .20))


def key(G, x, y, out, L=60, turn=0, gilt=False):
    """an iron key hung by its bow from a nail at (x, y): whoever has it can come in"""
    w = L * .20; a = np.linspace(0, 2 * np.pi, 15)[:-1]; f = lambda px, py, o=0: G.pt(x + px, y + py, out + o); P = []
    P.append(tube([f(np.cos(q) * w, w * 1.0 + np.sin(q) * w * .86) for q in a], G.m(L * .040), 7, closed=True))
    P.append(tube([f(0, w * 1.85), f(0, L * .95)], G.m(L * .046), 8)); P.append(tube([f(-L * .07, w * 2.15), f(L * .07, w * 2.15)], G.m(L * .05), 8))
    for q, l in ((.70, .20), (.86, .24)): P.append(rbox(G.m(L * l), G.m(L * .085), G.m(L * .05), .0008).move(*f(L * l / 2, L * q)))
    (brass if gilt else iron)(G, add(P)); nail(G, x, y, out + G.m(L * .03), L * .062)


def ringlet(G, x, y, r, out):
    """an iron ring let into a board, for a hero's likeness"""
    a = G.m(r); iron(G, lathe([(a * .97, .0), (a * 1.0, .006), (a * 1.13, .0075), (a * 1.24, .004), (a * 1.27, -.004)], 30, crease=.5).rot('x', -90).move(*G.pt(x, y, out)), .04, shine=.8)
    G.S.add(lathe([(.0001, .0008), (a, .0008), (a, -.002)], 30).rot('x', -90).move(*G.pt(x, y, out)), 'plain', '#16110d', ink=.2, shine=0)


TOP = -420      # everything hangs from above the screen (Cole, 2026-12-26): no post, which would end in mid-air on a wider screen. In the game the chain is laid again and again upwards, so a taller one is no trouble either


def light_yard(G, k=1.0):
    S = G.S; S.amb = (.075, .078, .100); S.expo = 1.75; S.vig = 0; S.soot = (90, 100, 0)
    S.moon((.55, -.62, .80), '#93a8e0', .36 * k, .03, 8, haze=0)
    S.lamp(tuple(G.pt(420, 330, 1.5)), '#ffb878', .85 * k, .15, 6, .25, gi=True)      # the yard's own lanterns and windows, from below to the right


PEOPLE = [('Cole', 'in the church', ['vessel', 'bulwark'], True), ('Nell', 'at the Smithy', ['oracle'], False), ('Brother Odo', 'in the garth', ['duelist'], False), (None, 'a place is free', [], False)]


GUEST = dict(tag='Nell#0412', gate='Private gate  ·  2 of 4', people=[('Nell', 'in the garth', ['hexweaver', 'bulwark'], True), ('Cole', 'at the gate', ['vessel'], False), (None, 'two places are free', [], False)], tags=((86, 254, 'Leave the abbey'),))


def sign_a(px, n=4, who=None, parts=(None, ())):
    """A: a ladder of planks, one a player, hung from chains under a carved head; it is as long as the company is"""
    G = Plane(400, 1400, 700, 5); light_yard(G); G.show, G.skip = parts; G.layer = 'head'
    L, R = 34, 306
    for x in (70, 270): links(G, x, TOP, 80, -.004, 17, 2.5, x)
    head = [(L, 92), (L + 26, 88), (L + 44, 74), (L + 80, 70), (L + 104, 60), (170, 54), (R - 104, 60), (R - 80, 70), (R - 44, 74), (R - 26, 88), (R, 92), (R, 176), (R - 12, 186), (L + 12, 186), (L, 176)]
    inn = [(170 + (x - 170) * .915, 122 + (y - 122) * .84) for x, y in head]
    shaped(G, head, .040, 0, OAKS[1], 3, .005)
    shaped(G, head, .016, .014, OAKS[0], 4, .005, [inn])
    for x, y in ((L + 11, 102), (R - 11, 102), (L + 11, 174), (R - 11, 174)): nail(G, x, y, .016, 4.2)
    for x in (70, 270): eye(G, x, 84, 6, .0, 2.0, 70)
    plank(G, 72, 124, 268, 154, .012, .013, PALE_, 9, .0012, -.4, .2, .0, .003)
    for x in (80, 260): nail(G, x, 139, .014, 3.0)
    G.word('The Company', (60, 80, 280, 120), 33, 'bl'); who = who or dict(tag='Cole#4821', gate='Private gate  ·  3 of 4', people=PEOPLE, tags=((L, 164, 'House rules'), (176, R, 'Close the gate'))); G.word(who['tag'], (84, 124, 256, 154), 25, 'sc', pale=1); G.word(who['gate'], (52, 155, 288, 181), 20, 'it', light=1)
    y = 210; H = H0 = 64; gap = 23
    for i, (nm, at, heroes, host) in enumerate(who['people'][:n]):
        G.layer = f'p{i}' if nm else 'free'; tl = (-.5, .6, -.3, .5)[i]
        for x in (42, 298): eye(G, x, y - gap - (6 if i else 12), 5.5, .002, 1.8, 0); links(G, x, y - gap - (3 if i else 9), y + 1, -.002, 13, 1.9, i + x); eye(G, x, y + 3, 5.5, .010, 1.8, 60)
        if nm:
            plank(G, L + 4, y, R - 4, y + H, .042, .002 + .004 * (i % 2), (OAKS[0], OAKS[2], OAKS[0])[i], 20 + i, .004, tl, .6)
            for x0, x1 in ((L + 1, L + 15), (R - 15, R - 1)): strap(G, x0, y - 2, x1, y + H + 2, .008 + .004 * (i % 2), i, [((x0 + x1) / 2, y + 13), ((x0 + x1) / 2, y + H - 13)], host)
            w = 0
            ly = G.layer; G.layer = 'ring'; sh = 0
            for j, h in enumerate(heroes[::-1]): ringlet(G, R - 40 - sh - j * 40, y + H / 2, 16.5, .004 + .004 * (i % 2)); G.word('@' + h, (R - 56.5 - sh - j * 40, y + H / 2 - 16.5, R - 23.5 - sh - j * 40, y + H / 2 + 16.5), 33, 'face'); w = 40 * (j + 1) + sh
            G.layer = ly; G.word(nm, (L + 24, y + 5, R - 24 - w, y + 38), 27, 'sc', left=1); G.word(at, (L + 24, y + 35, R - 24 - w, y + 61), 20, 'it', left=1, light=1)
        else:      # a free place: only the bare lath the next plank will hang from
            plank(G, L + 4, y, R - 4, y + 38, .040, .0, OAKS[1], 40, .004, tl, .3, .12); [strap(G, x0, y - 2, x0 + 14, y + 40, .006, i, [(x0 + 7, y + 19)]) for x0 in (L + 1, R - 15)]; G.word(at, (L + 24, y, R - 24, y + 38), 20, 'it', faint=1); H = 38
        y += H + gap
    y += 4
    for (x0, x1, t) in who['tags']:
        G.layer = 'tag%d' % x0
        for x in (x0 + 18, x1 - 18): links(G, x, y - gap - 10, y + 6, -.014, 11, 1.6, x)
        c = 9; P = [(x0 + c, y), (x1 - c, y), (x1, y + c), (x1, y + 42 - c), (x1 - c, y + 42), (x0 + c, y + 42), (x0, y + 42 - c), (x0, y + c)]
        shaped(G, P, .026, .004, OAKS[2], x0, .005); G.word(t, (x0 + 6, y, x1 - 6, y + 42), 20, 'sc')
    if G.show == 'slip':
        G.layer = 'slip'; yy = 40
        for x in (42, 298): links(G, x, TOP, yy + 1, -.002, 13, 1.9, x); eye(G, x, yy + 3, 5.5, .010, 1.8, 60)
        plank(G, L + 4, yy, R - 4, yy + H0, .042, .004, OAKS[2], 27, .004, .4, .6)
        for x0, x1 in ((L + 1, L + 15), (R - 15, R - 1)): strap(G, x0, yy - 2, x1, yy + H0 + 2, .012, 7, [((x0 + x1) / 2, yy + 13), ((x0 + x1) / 2, yy + H0 - 13)])
    G.layer = 'lantern'; lamp(G, 374, 116, .10, 1.0, .66, TOP, 4, 3.2)
    return G, (-10, 0, 424, y + 60)


def sign_b(px, n=4):
    """B: one tall board under a little shingled roof, like a wayside shrine; every place has its groove, and a player's slat is slid into it"""
    G = Plane(400, 1400, 700, 6); light_yard(G); L, R = 36, 304
    for x in (118, 222): links(G, x, TOP, 52, .045, 17, 2.5, x); eye(G, x, 57, 7, .045, 2.2, 75)
    bot = 522
    for k, (a, b) in enumerate(((L + 8, 104), (105, 172), (173, 238), (239, R - 8))): plank(G, a, 96, b, bot, .022, -.012, OAKS[(k + 1) % 4], 50 + k, .002, 0, .3, .2, .003, along='y')
    for x0, x1 in ((L, L + 18), (R - 18, R)): plank(G, x0, 84, x1, bot + 10, .060, .022, OAKS[1], int(x0) + 3, .004, 0, .4, .15, .006, along='y')
    plank(G, L - 6, bot - 4, R + 6, bot + 18, .070, .030, OAKS[0], 61, .004, 0, .5)
    # the roof: two slopes of split shingles, a ridge, barge boards
    q = rng(4)
    for s in (-1, 1):
        for row in range(5):
            for k in range(4):
                a = 2 + row * 28; b = a + 36; ax, bx = 170 + s * a, 170 + s * min(b, 146); ay, by = 40 + a * .42, 40 + min(b, 146) * .42; out = .105 - .052 * k + q.normal() * .002
                m = rbox(np.hypot(G.m(bx - ax), G.m(by - ay)), .010, .050, .002, (2, 1, 2), .0016, int(q.integers(1e6)), 30); m.rot('z', -s * np.degrees(np.arctan(.42)) + q.normal() * .8); c = G.pt((ax + bx) / 2, (ay + by) / 2 - 5 + row * -.6, out); G.S.add(m.move(*c), 'wood', *(('#5a5048', '#3a342e') if q.random() < .5 else ('#66553f', '#42372a')), (2.0, .4, .2, .2), shine=.12)
        shaped(G, [(170, 44), (170 + s * 143, 44 + 143 * .42), (170 + s * 143, 44 + 143 * .42 + 15), (170, 61)], .016, .128, OAKS[0], 70 + s, .003)
    shaped(G, [(L + 14, 98), (170, 48), (R - 14, 98), (R - 14, 220), (L + 14, 220)], .020, .004, OAKS[1], 77, .003)
    plank(G, 72, 160, 268, 192, .012, .012, PALE_, 9, .0012, .3, .2, .0, .003)
    for x in (80, 260): nail(G, x, 176, .013, 3.0)
    G.word('The Company', (60, 112, 280, 154), 34, 'bl'); G.word('Cole#4821', (84, 160, 256, 192), 25, 'sc', pale=1); G.word('Private gate  ·  3 of 4', (52, 192, 288, 219), 20, 'it', light=1)
    y, H = 224, 66
    for i, (nm, at, heroes, host) in enumerate(PEOPLE):
        plank(G, L + 16, y + H - 1, R - 16, y + H + 7, .034, .014, OAKS[1], 90 + i, .002, 0, .4, .1, .003)
        if i < n and nm:
            plank(G, L + 20, y + 4, R - 20, y + H - 2, .020, .008, OAKS[(i * 2) % 4 if i else 2], 80 + i, .003, (-.25, .3, -.2, .3)[i], .7, .05, .004)
            w = 0
            for j, h in enumerate(heroes[::-1]): ringlet(G, R - 46 - j * 40, y + H / 2, 16.5, .009); G.word('@' + h, (R - 62.5 - j * 40, y + H / 2 - 16.5, R - 29.5 - j * 40, y + H / 2 + 16.5), 33, 'face'); w = 40 * (j + 1)
            G.word(nm, (L + 32, y + 6, R - 28 - w, y + 38), 26, 'sc', left=1); G.word(at, (L + 32, y + 35, R - 28 - w, y + 61), 20, 'it', left=1, light=1)
        else: plank(G, L + 20, y + 20, R - 20, y + H - 16, .010, .000, OAKS[3], 88, .002, 0, .3, .1, .003); G.word('a place is free', (L + 24, y + 20, R - 24, y + H - 16), 20, 'it', faint=1)
        y += H + 7
    y = bot + 40
    for (x0, x1, t) in ((L, 164, 'House rules'), (176, R, 'Close the gate')):
        for x in (x0 + 18, x1 - 18): links(G, x, bot + 14, y + 6, -.004, 11, 1.6, x)
        c = 9; P = [(x0 + c, y), (x1 - c, y), (x1, y + c), (x1, y + 42 - c), (x1 - c, y + 42), (x0 + c, y + 42), (x0, y + 42 - c), (x0, y + c)]
        shaped(G, P, .026, .010, OAKS[2], x0, .005); G.word(t, (x0 + 6, y, x1 - 6, y + 42), 20, 'sc')
    lamp(G, 374, 150, .10, 1.0, .66, TOP, 4, 3.2)
    return G, (-10, 0, 424, y + 60)


# ================================================================== C: before the gate
def at(G, sx, sy, out):
    """the point `out` before the plane that is SEEN at that stage pixel"""
    k = (G.Z - out) / G.Z; return np.array([(sx - 800) / G.U * k, (G.HZ - sy) / G.U * k, G.Z - out])


def gate_wall(G, zw, opening=None, seed=31, deep=.05):
    W, H, y0 = 9.6, 4.2, -2.1; hs = [opening + (W / 2, -y0)] if opening is not None else ()
    k_ = .72; st, bd = shell.masonry(W / k_, H / k_, 'grey', seed, holes=[h / k_ for h in hs]); st.V *= k_; bd.V *= k_; bd.V[:, 2] = np.maximum(bd.V[:, 2], -deep); o = (-W / 2, y0, zw); n = (0, 0, -1)
    G.S.add(shell.on(st, o, (1, 0, 0), (0, 1, 0), n), 'stone', '#6d675d', '#58534c', (.5, .5, .8)); G.S.add(shell.on(bd, o, (1, 0, 0), (0, 1, 0), n), 'mortar', '#3b362f', ink=.6)


def wall_lamp(G, x, y0, y, size, k, seed=1, reach=1.1, out=.13, layer=None):
    """a lantern on a short iron arm: its plate is bolted to the wall at y0, the arm comes out toward us and carries the hook"""
    back = G.Z - G.zw + .036; strap(G, x - 9, y0 - 12, x + 9, y0 + 62, back + .012, seed, [(x, y0 - 3), (x, y0 + 52)])
    q = lambda sy, o: tuple(np.array(G.pt(x, sy, 0)) * (1, 1, 0) + (0, 0, G.Z - o)); iron(G, tube([q(y0 + 34, back + .01), q(y0 + 22, back + .06), q(y0 + 2, out - .02), q(y0 + 4, out + .004), q(y0 + 13, out + .006)], .0085, 9, smooth=5), .08)
    was = G.layer; G.layer = layer or was; lamp(G, x, y, out, size, k, y0 + 6, seed, reach, 24); G.layer = was      # what sways, for the game, is a layer of its own


def light_c(G, k=1.0):
    S = G.S; S.amb = (.052, .054, .070); S.expo = 1.75; S.vig = .55; S.focus = (0, .10); S.soot = (90, 100, 0)
    S.moon((.35, -.75, .6), '#8fa4dc', .20, .05, 6, haze=0)
    S.lamp(tuple(G.pt(800, 760, 1.25)), '#ffb878', .58 * k, .20, 6, .35)      # the porter's own light, at our back


COMPANIONS = [('Nell#0412', 'in the abbey  ·  2 of 4', 'Knock'), ('Bram#2207', 'below  ·  3 of 4', 'Knock'), ('Sister Agnes#7750', 'in the abbey  ·  1 of 4', 'Walk in'), ('Odo#9913', 'gate shut', ''), ('Wat#3086', 'gate shut', '')]
OPEN = [('Hob the Lesser#5521', 'in the abbey  ·  1 of 4', 'Walk in'), ('Marrow#0093', 'in the abbey  ·  3 of 4', 'Walk in'), ('Bertram#1108', 'in the abbey  ·  2 of 4', 'Walk in'), ('Tamsin#8840', 'below, no newcomers', ''), ('Father Gorse#6612', 'full  ·  4 of 4', '')]


def rack(G, x0, x1, title, rows, seed):
    """a rack of oak bolted to the wall, a tally on hooks for every gate; a key hangs by the ones that will open"""
    y0, y1 = 128, 756
    for k, x in enumerate(np.linspace(x0 + 6, x1 - 6, 6)[:-1]): plank(G, x, y0 + 40, x + (x1 - x0 - 12) / 5 - 2, y1 - 8, .020, -.042, OAKS[1], seed + k, .003, 0, .3, .12, .004, along='y')
    for a, b in ((x0 - 4, x0 + 22), (x1 - 22, x1 + 4)): plank(G, a, y0 + 30, b, y1, .062, .000, OAKS[0], seed + int(a), .004, 0, .5, .05, .007, along='y')
    for x in (x0 + 46, x1 - 46):      # it stands on two iron brackets in the wall and is held back by two straps over its head
        iron(G, beam(tuple(G.pt(x, y1 + 25, .045)), tuple(G.pt(x, y1 + 25, -.07)), .030, .010, .002, .001), .1); iron(G, tube([G.pt(x, y1 + 27, .035), G.pt(x, y1 + 40, -.01), G.pt(x, y1 + 66, -.060)], .008, 8, smooth=4), .1); strap(G, x - 8, y1 + 22, x + 8, y1 + 74, -.042, seed, [(x, y1 + 66)])
    plank(G, x0 - 14, y1 - 12, x1 + 14, y1 + 20, .072, .008, OAKS[0], seed + 11, .005, 0, .5)
    c = (x0 + x1) / 2; P = [(x0 - 14, y0 + 16), (x0 + 30, y0 + 10), (c - 110, y0 - 4), (c, y0 - 18), (c + 110, y0 - 4), (x1 - 30, y0 + 10), (x1 + 14, y0 + 16), (x1 + 14, y0 + 62), (x0 - 14, y0 + 62)]
    shaped(G, P, .052, .012, OAKS[2], seed + 12, .007); [nail(G, x, y0 + 40, .013, 6) for x in (x0 + 8, x1 - 8)]
    for x in (x0 + 46, x1 - 46): strap(G, x - 8, y0 - 34, x + 8, y0 + 12, -.042, seed, [(x, y0 - 24)]); strap(G, x - 8, y0 + 4, x + 8, y0 + 30, .016, seed, [(x, y0 + 22)])
    G.word(title, (x0, y0 + 2, x1, y0 + 58), 38, 'bl'); y = y0 + 86; q = rng(seed)
    for i, (nm, st, go) in enumerate(rows):
        a, b = x0 + 34, x1 - 34; H = 82; t = q.normal() * .3
        G.layer = 'wall'; [nail(G, x, y - 13, -.018, 5) for x in (a + 26, b - 26)]; G.layer = f'tally{seed // 100}{i}'
        for x in (a + 26, b - 26): eye(G, x, y - 7, 6.5, -.004, 1.9, 0); eye(G, x, y + 5, 6, .004, 1.8, 65)      # a nail in the rack, a ring on it, the staple of the tally
        lit = bool(go); plank(G, a, y, b, y + H, .030, .002, OAKS[2] if lit else OAKS[3], seed + 30 + i, .004, t, .6, .02 if lit else .35)
        if lit: key(G, b - 34, y + 12, .012, 60, gilt=True)
        G.word(nm, (a + 40, y + 6, b - 64, y + 46), 27, 'sc', left=1, faint=int(not lit)); G.word(st, (a + 22, y + 45, b - (150 if go else 20), y + 76), 19, 'it', left=1, faint=int(not lit))
        if go: G.word(go, (b - 168, y + 45, b - 62, y + 76), 21, 'sc', right=1, press=1)
        y += H + 25
    G.layer = 'wall'


def gate(px, show=None, skip=()):
    """C: the abbey gate from outside, shut. Bolted to the wall on its left the rack of your companions, on its right the open abbeys; nailed to the fixed boards over the doors your own name; the bar you draw to open it"""
    G = Plane(455, 1000, 470, 8); G.show = show; G.skip = set(skip); S = G.S; zw = G.zw = G.Z + .086; u = 1000 / zw; my = lambda sy: (470 - sy) / u; G.layer = 'wall'
    W2, spring = 238 / u, my(214); ho = shell.arch(2 * W2, my(128) + 2.02, 'segment', 26, 0, -2.02); gate_wall(G, zw, ho)
    fr = shell.dressing(ho, .105, 6, .035, .05, .26, sill=False, bevel=.014); S.add(fr.place((0, 0, zw), (1, 0, 0), (0, 1, 0), (0, 0, -1)), 'stone', '#8a8272', '#6f685c', (.4, .5, .5))
    yk = my(128); ks = plate([(-.070, yk - .016), (.070, yk - .016), (.098, yk + .118), (-.098, yk + .118)], .12, .012).move(0, 0, zw - .058); roughen(ks, .002, 9, 4); ks.T = ks.V.copy(); S.add(ks, 'stone', '#948b7a', '#776f62', (.4, .5, .5))      # the keystone
    q = rng(77); yt = 2.1; C = []      # the wall's head, seen when the view comes down from the stars: a weathering course, merlons and their caps
    for k in range(17): x = -4.6 + k * .58; C.append(box(x + .006, x + .574, yt - .05, yt + .07, zw - .10, zw + .5, .014, (4, 1, 3), .005, 300 + k))
    for k in range(9):
        x = -4.55 + k * 1.08
        for j in range(2):
            for i in range(2 - j % 2): w = .68 / (2 - j % 2); C.append(box(x + i * w + .005, x + (i + 1) * w - .005, yt + .07 + j * .25, yt + .315 + j * .25, zw - .015 + q.normal() * .006, zw + .42, .016, (3, 2, 2), .007, 400 + k * 9 + j * 3 + i))
        C.append(box(x - .05, x + .73, yt + .57, yt + .64, zw - .07, zw + .48, .014, (5, 1, 3), .005, 500 + k))
    m = add(C); m.T = m.V.copy(); S.add(m, 'stone', '#6d675d', '#58534c', (.4, .5, .6))
    import shapely.geometry as sg
    A_ = sg.Polygon(ho).buffer(.02); zt = zw + .012; q = rng(12); e = np.linspace(-W2 - .01, W2 + .01, 8); top = my(458)
    def upright(k, lo, hi, z, sd):
        p = A_.intersection(sg.box(e[k] + .003, lo, e[k + 1] - .003, hi)); P = np.array(p.exterior.coords)[:-1][::-1]; m = plate(P, .05, .005); m.T = m.V[:, [1, 0, 2]].copy() + q.random(3) * 9; roughen(m, .0014, 14, sd); S.add(m.move(0, 0, z + q.normal() * .002), 'wood', *OAKS[(k * 3 + 1) % 4 if k % 4 else 1], (1.2, .10, .2, .2), shine=.12)
    for k in range(7): upright(k, top - .02, 2, zt, k)      # the head of the gate, boarded up for good
    plank(G, 800 - 238 * G.U / u * u / G.U + 1, 456, 1037, 486, .085, -.040, OAKS[0], 33, .004, 0, .5, .05, .006)      # the transom, let into the jambs
    # your own board, nailed flat to those boards
    L, R = 596, 1004; P = [(L, 228), (R, 228), (R, 432), (R - 12, 444), (L + 12, 444), (L, 432)]; shaped(G, P, .034, -.036, OAKS[1], 40, .006); inn = [(800 + (x - 800) * .955, 336 + (y - 336) * .915) for x, y in P]; shaped(G, P, .014, -.024, OAKS[0], 41, .005, [inn])
    for x in (L + 10, R - 10): [nail(G, x, y, -.022, 6) for y in (240, 420)]
    G.word('Companions find you as', (L, 236, R, 262), 18, 'it'); G.word('Cole#4821', (L, 258, R, 304), 38, 'sc')
    G.word('Your name', (L + 24, 308, 712, 346), 22, 'sc', left=1); plank(G, 716, 308, R - 24, 346, .012, -.024, PALE_, 42, .0012, 0, .2, 0, .003); G.word('Cole', (728, 308, R - 36, 346), 26, 'sc', pale=1)
    for x0, x1, t, on, G.layer in ((L + 24, 734, 'Private', 1, 'priv1'), (742, 866, 'Open to all', 0, 'all0'), (874, R - 24, 'House rules', 2, 'b_rules')) + (((L + 24, 734, '', 0, 'priv0'), (742, 866, '', 1, 'all1')) if show else ()):
        plank(G, x0, 356, x1, 394, .018, -.012 if on else -.030, OAKS[2] if on else OAKS[3], x0, .003, 0, .6, 0 if on else .3); G.word(t, (x0 + 12, 356, x1 - 12, 394), 19, 'sc', faint=int(not on))
        if on == 1: [nail(G, x, 375, -.011, 4) for x in (x0 + 9, x1 - 9)]
    G.layer = 'wall'; G.word('Only who knows your tag finds you, and you let each one in.', (L + 22, 398, R - 22, 428), 17, 'it')
    G.layer = 'door'; e = np.linspace(-W2 + .006, W2 - .006, 9); zd = zw + .030      # the leaves: upright oak, the joint of the two in the middle
    for k in range(8): upright(k, -2.1, my(490), zd, 60 + k)
    for sy in (518, 900):
        y = my(sy)
        for s_ in (-1, 1):
            w = W2 - .012; t = np.linspace(0, 1, 9); P = [(s_ * w, y - .030)] + [(s_ * (w - .04 - v * (w - .12)), y - .030 + .012 * v) for v in t] + [(s_ * .035, y)] + [(s_ * (w - .04 - v * (w - .12)), y + .030 - .012 * v) for v in t[::-1]] + [(s_ * w, y + .030)]
            iron(G, sharp(plate(P, .010, .003).move(0, 0, zd - .010)), .12, ('#4a4c55', '#5a3a28'), shine=.14)
            for v in np.linspace(.10, w - .05, 4): iron(G, lathe([(.0001, .005), (.005, .004), (.009, .002), (.010, 0)], 9).rot('x', -90).move(s_ * v, y, zd - .011), .1)
    for x in (622, 978):      # the irons that hold the bar
        strap(G, x - 13, 556, x + 13, 668, G.Z - zd + .014, x, [(x, 565), (x, 659)]); iron(G, beam(tuple(G.pt(x, 655, -.09)), tuple(G.pt(x, 655, .030)), .055, .014, .003, .001), .1)
        G.layer = 'door' if show == 'door' else 'hook'; strap(G, x - 13, 618, x + 13, 660, .036, x); G.layer = 'door'      # its lip, before the bar
    if show == 'say':      # what the gate has to tell you: a plank on two chains from those irons
        G.layer = 'say'
        for x in (622, 978): eye(G, x, 664, 6.5, .020, 2.1, 0); links(G, x, 668, 706, .012, 15, 2.2, x); eye(G, x, 709, 6, .012, 2.0, 60)
        plank(G, 588, 710, 1012, 786, .034, .014, OAKS[1], 58, .004, 0, .5)
    G.layer = 'bar'; plank(G, 570, 578, 1030, 646, .070, .018, OAKS[2], 49, .006, 0, .8, 0, .014); G.word('Open the gate', (640, 578, 960, 646), 42, 'bl', press=1)
    G.layer = 'wall'; light_c(G)
    for x in (536, 1064): wall_lamp(G, x, 40, 204, 1.0, .68, x, layer=f'lamp{int(x > 800)}')
    rack(G, 36, 466, 'Companions', COMPANIONS, 100); rack(G, 1134, 1564, 'Open abbeys', OPEN, 200)
    def under(L, R, sd):      # hangs from two rings under the rack's sill
        G.layer = 'wall'; [eye(G, x, 780, 7, .012, 2.1, 0) for x in (L + 34, R - 34)]; G.layer = f'under{int(L > 800)}'
        for x in (L + 34, R - 34): links(G, x, 784, 828, .012, 16, 2.3, x); eye(G, x, 829, 6, .012, 2.0, 60)
        plank(G, L, 830, R, 938, .032, .016, OAKS[1], sd, .005, 0, .5)
    under(40, 462, 51); G.word('Knock by name tag', (40, 834, 462, 866), 20, 'it')
    plank(G, 62, 868, 322, 920, .012, .028, PALE_, 52, .0014, 0, .2, 0, .003); G.word('Nell#0412', (78, 868, 312, 920), 27, 'sc', pale=1, left=1); G.layer = 'b_knock'; plank(G, 334, 866, 442, 922, .024, .036, OAKS[2], 53, .003, 0, .6); G.word('Knock', (334, 866, 442, 922), 26, 'sc', press=1)
    under(1138, 1560, 54); G.word('Two abbeys take you in now', (1138, 834, 1560, 866), 20, 'it'); 
    for a, b, t, G.layer in ((1160, 1340, 'Look again', 'b_look'), (1358, 1538, 'Leave', 'b_leave')): plank(G, a, 868, b, 920, .024, .034, OAKS[2], int(a), .003, 0, .6); G.word(t, (a, 868, b, 920), 25, 'sc', press=1)
    G.layer = 'wall'
    P = [(622, -2), (642, -8), (958, -8), (978, -2), (978, 46), (958, 52), (642, 52), (622, 46)]; shaped(G, P, .040, -.060, OAKS[2], 71, .006)
    for x in (638, 962): strap(G, x - 7, -13, x + 7, 57, -.046, x, [(x, -5), (x, 50)])
    G.word('Play Together', (650, 6, 950, 56), 38, 'bl', gold=1)
    return G, (0, 0, 1600, 1000) if show is None else dict(wall=(-160, -860, 1760, 1100), door=(500, 440, 1100, 1100), bar=(540, 550, 1060, 670)).get(show, (0, 0, 1600, 1000))


# ================================================================== D: the house rules
RULES = [('Your gate', 'Who can find it', ('Private', 'Open to all'), 0), ('Guests spend the abbey\'s Ostia', 'Hiring, buying and upgrades in the abbey', ('No', 'Yes'), 1), ('Guests dismiss heroes and sell gear', 'What cannot be undone', ('No', 'Yes'), 0), ('Guests spend gold at the merchant', 'During a descent', ('No', 'Yes'), 1),
         ('Companions walk straight in', 'Without your being asked', ('No', 'Yes'), 1), ('Newcomers join mid-descent', 'At the next crossroads', ('No', 'Yes'), 0)]


def bolt(G, x0, x1, y, on):
    """a door bolt on its plate: shot to the left or to the right"""
    strap(G, x0, y - 17, x1, y + 17, .010, 1, [(x0 + 8, y - 9), (x0 + 8, y + 9), (x1 - 8, y - 9), (x1 - 8, y + 9)])
    w = (x1 - x0); a, b = (x0 + w * .42, x1 - 18) if on else (x0 + 18, x0 + w * .58); t = np.linspace(0, 1, 14); rr = G.m(8.5) * np.clip(np.minimum(t, 1 - t) * 14 + .72, 0, 1)
    brass(G, tube([G.pt(a + (b - a) * v, y, .030) for v in t], rr, 14), shine=.55); k = b - 16 if on else a + 16; brass(G, lathe([(.0001, .040), (.009, .039), (.0145, .033), (.0145, .029), (.009, .022), (.006, .016), (.006, 0)], 16).rot('x', -90).move(*G.pt(k, y, .036)), shine=.55)
    for x in (x0 + w * .30, x1 - w * .30):      # the staples it runs in: bent bars, driven through the plate
        t = np.linspace(-.16, np.pi + .16, 13); iron(G, tube([G.pt(x, y + np.cos(q) * 15.5, .008 + np.sin(q) * .046) for q in t], .0058, 9), .05, ('#5a5d68', '#5a3a28'), shine=.5); [nail(G, x, y + v, .015, 3.4) for v in (-15.5, 15.5)]


def rules(px, show=None, skip=()):
    """D: the board of house rules, a bolt to every line; under it the players, each with a tally that sends them home"""
    G = Plane(455, 1000, 470, 9); G.show = show; G.skip = set(skip); G.zw = G.Z + .090; gate_wall(G, G.zw, None, 77); light_c(G); L, R = 420, 1180; D = 44
    for x in (330, 1270): wall_lamp(G, x, 92, 290, 1.6, .85, x, layer=f'lamp{int(x > 800)}')
    for x in (520, 1080): strap(G, x - 11, 6, x + 11, 50, G.Z - G.zw + .048, x, [(x, 14)]); iron(G, tube([G.pt(x, 40, -.05), G.pt(x, 46, -.02), G.pt(x, 40, .004), G.pt(x, 30, .008)], .009, 9, smooth=5), .08); G.layer = 'board'; links(G, x, 40, 84 + D, .0, 20, 2.9, x); eye(G, x, 88 + D, 8, .004, 2.4, 60); G.layer = 'wall'
    G.layer = 'board'
    P = [(x, y + D) for x, y in [(L, 92), (L + 80, 82), (680, 72), (800, 50), (920, 72), (R - 80, 82), (R, 92), (R, 716), (R - 16, 730), (L + 16, 730), (L, 716)]]; shaped(G, P, .05, 0, OAKS[1], 40, .007)
    inn = [(800 + (x - 800) * .965, 398 + D + (y - 398 - D) * .955) for x, y in P]; shaped(G, P, .02, .018, OAKS[0], 41, .006, [inn])
    for x in (L + 13, R - 13): [nail(G, x, y + D, .019, 6) for y in (112, 400, 704)]
    G.word('House Rules', (L, 72 + D, R, 136 + D), 46, 'bl'); y = 146 + D
    G.word('Players, you included', (L + 44, y, 860, y + 34), 25, 'sc', left=1); G.word('The abbey holds four at most', (L + 44, y + 32, 860, y + 58), 17, 'it', left=1)
    for i, t in enumerate('234'): x = 934 + i * 72; on = t == '4'; G.layer = 'tile%d%d' % (on, i); plank(G, x, y + 6, x + 58, y + 54, .022, .030 if on else .008, OAKS[2] if on else OAKS[3], 60 + i, .003, 0, .6, 0 if on else .3); G.layer = 'board'; G.word(t, (x, y + 1, x + 58, y + 47), 28, 'sc', faint=1 - on)
    y += 80
    for i, (t, u, (a, b), on) in enumerate(RULES):
        plank(G, L + 40, y - 10, R - 40, y - 6, .008, .004, OAKS[3], 70 + i, .001, 0, .2, .2, .002)
        G.word(t, (L + 44, y, 860, y + 34), 25, 'sc', left=1); G.word(u, (L + 44, y + 32, 860, y + 58), 17, 'it', left=1); G.layer = 'bolt%d%d' % (on, i); bolt(G, 916, 1040, y + 30, on); G.layer = 'board'
        G.word(a, (820, y + 12, 904, y + 48), 22, 'sc', faint=on, right=1); G.word(b, (1052, y + 12, 1152, y + 48), 21, 'sc', faint=1 - on, left=1); y += 82
    y = 760 + D
    for i, (nm, at_) in enumerate((('Nell#0412', 'at the Smithy'), ('Brother Odo#9913', 'in the garth'), ('Bram#2207', 'at the Almonry'))):
        x0 = L + 2 + i * 255; x1 = x0 + 246; G.layer = f'guest{i}'
        for x in (x0 + 30, x1 - 30): eye(G, x, 731 + D, 7, .004, 2.1, 0); links(G, x, 735 + D, y + 6, -.012, 14, 2.1, x)
        plank(G, x0, y + 4, x1, y + 96, .036, .003, OAKS[2], 90 + i, .004, (-.3, .3, -.2)[i], .6); G.word(nm, (x0 + 18, y + 10, x1 - 16, y + 48), 25, 'sc', left=1); G.word(at_, (x0 + 18, y + 52, x1 - 126, y + 84), 19, 'it', left=1)
        G.layer = f'home{i}'; plank(G, x1 - 122, y + 50, x1 - 14, y + 87, .014, .016, OAKS[1], 95 + i, .002, 0, .4); G.word('Send home', (x1 - 116, y + 50, x1 - 20, y + 87), 19, 'sc', press=1)
    G.layer = 'wall'; back = G.Z - G.zw + .048      # done: a plank of its own on the wall, on two chains from one iron
    strap(G, 1277, 508, 1299, 566, back, 5, [(1288, 518)]); iron(G, tube([G.pt(1288, 552, -.05), G.pt(1288, 560, -.02), G.pt(1288, 552, .004), G.pt(1288, 542, .008)], .009, 9, smooth=5), .08)
    G.layer = 'b_done'; [iron(G, chain(tuple(G.pt(1288 + k * 4, 553, .002)), tuple(G.pt(1288 + k * 56, 622, .002)), G.m(15), G.m(2.2), seed=3 + k), .1) or eye(G, 1288 + k * 57, 627, 6.5, .004, 2.1, 60) for k in (-1, 1)]
    plank(G, 1214, 622, 1362, 684, .036, -.004, OAKS[2], 99, .004, 0, .6); G.word('Done', (1214, 624, 1362, 686), 32, 'sc', press=1); G.layer = 'wall'; return G, (0, 0, 1600, 1000)


def parts(out, only=None):
    """everything the game lays together itself, each on clear ground: <out>/<name>.webp and <out>/parts.json {name: [x, y, w, h] in stage px}"""
    from PIL import Image
    import os
    px = 2.4; os.makedirs(out, exist_ok=True); J = {}; T = [f'tally{r}{i}' for r in (1, 2) for i in range(5)]; tog = ['priv0', 'all1']; full = (-400, -100, 2000, 1100); hung = ('lamp0', 'lamp1', 'under0', 'under1')
    def one(name, f, show, win, shadow=0, clip=True, px=px, melt=0):
        if only and name not in only: return      # `only`: these alone, their places in a json of their own
        G, _ = f(show); im = G.S.shot(px, win, spp=1.5); v = (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8); cov = np.asarray(G.S.g['oid']) >= 0; ink = np.asarray(G.S.inkA)
        a = np.where(cov, 1.0, ink); v = np.where(cov[..., None], v, (INK * 255).astype(np.uint8)).astype(np.uint8); x0, y0 = win[:2]
        if shadow:      # its own soft shadow on what it lies on, away from the lamps
            k = cv2.GaussianBlur(np.pad(a.astype(np.float32), 0), (0, 0), shadow * px * .8); k = np.roll(k, int(shadow * px), 0); k[:int(shadow * px)] = 0; k = k * .55 * (1 - a); t = np.maximum(a + k, 1e-4); v = (v * (a / t)[..., None] + np.array([8, 5, 4]) * (k / t)[..., None]).astype(np.uint8); a = a + k
        if melt: a = a * np.clip((a.shape[0] - np.arange(a.shape[0]) - 1) / (melt * px), 0, 1)[:, None]      # its lower edge fades over what lies below
        if clip: Y, X = np.nonzero(a > .01); y1, y2, x1, x2 = Y.min(), Y.max() + 1, X.min(), X.max() + 1; v, a = v[y1:y2, x1:x2], a[y1:y2, x1:x2]; x0, y0 = x0 + x1 / px, y0 + y1 / px
        A8 = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8); (Image.fromarray(v) if A8.min() == 255 else Image.fromarray(np.dstack([v, A8]))).save(f'{out}/{name}.webp', quality=92, method=5)
        J[name] = [round(float(q), 2) for q in (x0, y0, a.shape[1] / px, a.shape[0] / px)]; json.dump(J, open(f'{out}/parts{"_" + only[0] if only else ""}.json', 'w'), indent=0); print(name, J[name], flush=True)
    g = lambda *skip: (lambda show: gate(px, show, skip))
    one('gate_wall', g(*T, *tog, 'bar', *hung, 'b_knock', 'b_look', 'b_leave'), 'wall', full, clip=False); one('gate_crest', g(*T, *tog, 'bar', *hung), 'wall', (-400, -860, 2000, 0), clip=False, px=1.2, melt=100)
    one('gate_door', g('bar', *T, *tog), 'door', (560, 470, 1040, 1100), clip=False); one('gate_bar', g(*T, *tog, 'hook'), 'bar', (540, 550, 1060, 690), 5); one('gate_hook', g(*T, *tog, 'bar'), 'hook', (560, 600, 1040, 690), 3); one('gate_say', g(*T, *tog, 'bar'), 'say', (560, 640, 1040, 810), 4)
    for k in (1, 2):      # a set for each rack: the lantern stands on its own side of them
        for n, l in (('tally_lit0', 0), ('tally_lit1', 1), ('tally_lit2', 2), ('tally_dim0', 3), ('tally_dim1', 4)): one(n + '_r' * (k - 1), g(*[t for t in T if t != f'tally{k}{l}'], *tog, 'bar'), f'tally{k}{l}', (40 + 1098 * (k - 1), 180, 470 + 1098 * (k - 1), 760), 4)
    for n, sk in (('priv1', tog), ('all0', tog), ('priv0', ('priv1', 'all0')), ('all1', ('priv1', 'all0')), ('b_rules', tog), ('b_knock', tog), ('b_look', tog), ('b_leave', tog)): one(n, g(*T, *sk), n, (560, 330, 1040, 420) if n[0] != 'b' or n == 'b_rules' else (300, 840, 1580, 950), 3)
    for n in hung: one('gate_' + n, g(*T, *tog, 'bar', 'b_knock', 'b_look', 'b_leave'), n, (0, 0, 1600, 1000), 0 if n[0] == 'l' else 5)
    B = [f'bolt{o}{i}' for o in (0, 1) for i in range(6)] + [f'tile{o}{i}' for o in (0, 1) for i in range(3)] + [f'{k}{i}' for k in ('guest', 'home') for i in range(3)]; q = lambda *skip: (lambda show: rules(px, show, skip))
    one('rules_wall', q(*B, 'b_done', 'board', 'lamp0', 'lamp1'), 'wall', full, clip=False); one('rules_board', q(*B, 'b_done'), 'board', (380, 0, 1220, 830), 9); [one('rules_' + n, q(*B, 'b_done'), n, (0, 0, 1600, 1000)) for n in ('lamp0', 'lamp1')]
    for n, l in (('bolt0', 'bolt02'), ('bolt1', 'bolt11'), ('tile0', 'tile01'), ('tile1', 'tile12'), ('guest', 'guest1'), ('home', 'home1'), ('b_done', 'b_done')): one(n, q(*[b for b in B if b != l]), l, (640, 120, 1420, 940), 0 if n == 'b_done' else 3)
    a = lambda n=4, who=None, *skip: (lambda show: sign_a(px, n, who, (show, set(skip)))); w = (-10, -420, 430, 700)
    for n in ('head', 'p0', 'p1', 'p2', 'free', 'lantern'): one('sign_' + n, a(4, None, 'ring'), n, w)
    one('sign_slip', a(4, None, 'ring', 'head', 'p0', 'p1', 'p2', 'free', 'tag34', 'tag176'), 'slip', w)
    one('sign_tag_l', a(), 'tag34', w); one('sign_tag_r', a(), 'tag176', w); one('sign_tag', a(4, GUEST), 'tag86', w); one('sign_ring', a(4, None), 'ring', (240, 300, 306, 364))


def draw(which, out, px=2.4, n=4, show=None):
    from PIL import Image
    G, win = (sign_a(px, n, GUEST if show == 'guest' else None) if which == 'a' else sign_b(px, n)) if which in 'ab' else gate(px, show) if which == 'c' else rules(px)
    im = G.S.shot(px, win, spp=1.5); v = (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
    if which in 'ab' or show:
        cov = np.asarray(G.S.g['oid']) >= 0; ink = np.asarray(G.S.inkA); v = np.dstack([np.where(cov[..., None], v, (INK * 255).astype(np.uint8)).astype(np.uint8), (np.where(cov, 1.0, ink) * 255 + .5).astype(np.uint8)])
    Image.fromarray(v).save(out); json.dump(dict(cream=int(which in 'cd'), window=[float(q) for q in win], px=px, words=G.words), open(out.rsplit('.', 1)[0] + '.json', 'w'), indent=0)


if __name__ == '__main__' and sys.argv[1] == 'parts': parts(sys.argv[2], sys.argv[3:] or None)
elif __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
    px, n, show = float(opt('--px', 2.4)), int(opt('--n', 4)), opt('--show', None); draw(a[0], a[1], px, n, show)
