"""The great door in the middle of the church, able to open (Cole, 2026-12-30: it is endless mode's; "the shackles falling off, then the door opening", behind it a swirl, "because it's random where you're going"; once it is open the swirl sucks in what fell, lock and chains, and that is how they go).
The stone, oak, iron and frost are room_church.sealed_door's; here the lock, the chains and the two leaves can each be set.
    put(open=0..1, lock=dict(...), chains=[[points] ...])     before RC.build(): the church is built with this door
It is told in two shots (2027-01-01): NEAR, before the lock, a gloved hand with the key (frames n_*), then, as the lock has sprung, the whole door (frames u_*).
    game: python3 great_door.py ship <near|wide> <first> <last> [scale] [spp]      as the game shows it, 24 pictures a second; near has NN frames, wide N
    look: python3 great_door.py one <near|wide> <frame> out.png [scale] [x0,y0,x1,y1]
What is behind it is left clear (tag opens_great): the game lays its swirl there (shaders/door_swirl.gdshader)."""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/art/items3d')]
from geo import *
import geo, shell, base, props as pr, table_cam as tc, room_church as RC
A = np.array; RZ = RC.RZ; LINK, TH = .135, .017
DEEP = -8.                     # how far in what is taken can still be seen
ENDS = [((-.98, 2.36), (.98, .62)), ((.98, 2.36), (-.98, .62)), ((-1.0, 1.48), (1.0, 1.44))]


def links(P, seed=0, size=None, tail=False):
    """a chain through these points, one link between each two (geo.chain, for a chain that hangs or lies as it likes)"""
    P = A(P, float); w = LINK * .34; q = np.linspace(0, 2 * np.pi, 33 if SET['near'] else 15)[:-1]; r = rng(seed); out = []
    loop = np.stack([np.clip(np.cos(q) * 1.5, -1, 1) * (LINK / 2 - w * .4) + np.cos(q) * w * .4, np.sin(q) * w, 0 * q], 1)
    for k in range(len(P) - 1):
        g = 1. if size is None else float(size[k]); an_ = (r.random() - .5) * .5 * (0 if tail and k > len(P) - 4 else 1)
        if g < .04: continue
        c = (P[k] + P[k + 1]) / 2; d = P[k + 1] - P[k]; d /= max(np.linalg.norm(d), 1e-6); s = np.cross(d, (.13, .2, 1.)); s /= max(np.linalg.norm(s), 1e-6); s2 = np.cross(d, s); an = ((len(P) - 1 - k) % 2 if tail else k % 2) * np.pi / 2 + an_; u = s * np.cos(an) + s2 * np.sin(an); out.append(sweep(c + (loop[:, :1] * d + loop[:, 1:2] * u) * g, circle(14 if SET['near'] else 6), TH * g, closed=True)); out[-1].T = out[-1].V.copy()
    return add(out) if out else None


LOCK = (0, 1.30, .165)         # where the lock hangs; its shackle, from there: two legs and a bow, the chains' last links round it
SH = [(-.088, .08, 0), (-.088, .20, 0), (-.062, .262, 0), (0, .290, 0), (.062, .262, 0), (.088, .20, 0), (.088, .08, 0)]
HOOK = [((-.030, .283), .0), ((.086, .150), .030), ((.030, .283), .0), ((-.086, .150), .030), ((-.082, .222), -.004), ((.082, .222), -.004)]      # where on the shackle each half hangs (ENDS in order, left before right), and how far forward
SAG = (.030, .115, .030, .100, .075, .060)
def hung(i):
    """half a chain, from its ring in the stone to the shackle: pulled straight by the lock's weight above it, slack below"""
    a = A((*ENDS[i // 2][i % 2], .125)); h, dz = HOOK[i]; b = A((LOCK[0] + h[0], LOCK[1] + h[1], LOCK[2] + dz)); d = a - b; d /= np.linalg.norm(d); b = b - d * .020; L = np.linalg.norm(a - b); n = int(round(L * (1 + SAG[i] ** 2 * 2.5) / (LINK * .72))); t = np.linspace(0, 1, n + 1); P = a + (b - a) * t[:, None]; P[:, 1] -= SAG[i] * L * 4 * t * (1 - t); return P


def padlock(up=0.):
    """the lock: (iron, its rim and rivets, the plate round the keyhole, the keyhole). A shield of iron a hand thick with a raised rim; the shackle springs `up` metres and swings aside when it is open"""
    u = np.linspace(0, 1, 17); side = np.stack([.152 * np.cos(u * np.pi / 2) ** .62, -.030 - .165 * np.sin(u * np.pi / 2) ** 1.25], 1); O = np.concatenate([[(-.118, .128), (.118, .128), (.152, .094)], side, (side * (-1, 1))[::-1][1:], [(-.152, .094)]]); c = A((0, -.02)); f = lambda m: m.scale(1, 1, -1)      # plate() looks to -z: its front turned to us
    O = resample_(O, 60); body = f(plate(O, .104, .012).move(0, 0, -.052)); back = f(plate(c + (O - c) * 1.03, .020, .004).move(0, 0, .036)); rim = f(plate(c + (O - c) * 1.05, .030, .007, [c + (O - c) * .80]).move(0, 0, -.064)); q = c + (O - c) * .925
    riv = [ball(.0095, .0095, .0075, 12).move(*q[k], .065) for k in range(2, 60, 5)]; sh = tube(smooth_path(SH, 7), .0215, 14); col = [lathe([(.034, 0), (.036, .008), (.034, .020), (.024, .024)], 20).move(s * .088, .126, 0) for s in (-1, 1)]
    if up: sh.move(-.088, up, 0).rot('y', -min(1, up / .05) * 38).move(.088, 0, 0)
    E = A([(0, .066), (.032, .044), (.037, .002), (.029, -.054), (0, -.100), (-.029, -.054), (-.037, .002), (-.032, .044)]); E = smooth_path(E, 5, True); esc = f(plate(E, .012, .003).move(0, 0, -.0625)); a = np.linspace(-2.1, 2.1 + np.pi * 0, 15); hole = f(plate(np.concatenate([np.stack([np.sin(a) * .0125, np.cos(a) * .0125 + .012], 1), [(.0075, -.060), (-.0075, -.060)]]), .002).move(0, 0, -.0638))
    sh.T = sh.V.copy(); return add([body, back, sh]), add([rim, *riv, *col]), add([esc, *[ball(.0042, .0042, .003, 8).move(x, y, .0625) for x, y in ((0, .050), (0, -.084))]]), hole
def resample_(P, n):
    P = np.concatenate([P, P[:1]]); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); q = np.linspace(0, s[-1], n + 1)[:-1]; return np.stack([np.interp(q, s, P[:, i]) for i in (0, 1)], 1)


SET = dict(open=0., lock=None, chains=None, key=None, arm=None, bolts=True, bits=None, near=False)
def door(S, R, o):
    """the stones take their tone from the number each part is given as it is made (geo._pid): the door's own parts are numbered apart, so that what is built after it keeps the same numbers whatever hangs, swings or is gone from it. Before this every frame of the film had its walls toned anew, and they flickered (Cole, 2026-12-30)"""
    was = geo._pid[0]; geo._pid[0] = 900000
    try: _door(S, R, o)
    finally: geo._pid[0] = was
def _door(S, R, o):
    F = RC.face_place(); P = lambda m: m.place(*F); th = SET['open']
    m = shell.dressing(o, .36, 77, .10, .22, .42, sill=False, joint=.012, bevel=.03); roughen(m, .008, 5, 4); S.add(P(m), 'stone', '#4a4c56', '#3a3c46', (.5, .4, .5))
    hinge_ = lambda m, s: P(m.move(-s * .80, 0, .22).rot('y', -s * 97 * th).move(s * .80, 0, -.22)) if th else P(m)
    for s in (-1, 1):                                                                    # the two leaves, each on its hinge in the jamb
        B, I = [], []; hinge = lambda m, s=s: P(m.move(-s * .80, 0, .22).rot('y', -s * 97 * th).move(s * .80, 0, -.22)) if th else P(m)
        for k in range(4):
            a, b = s * (.006 + k * .2), s * (.196 + k * .2); x0, x1 = min(a, b), max(a, b); h = 2.95 - (max(abs(a), abs(b)) / .8) ** 1.7 * 1.12 + .05; q = box(x0 + .003, x1 - .003, .02, h, -.30, -.22, .010, (4, 14, 1), .006, k * 7 + s + 5, long='y'); up = np.clip((q.V[:, 1] - 1.2) / (h - 1.2), 0, 1); q.V[:, 1] += up * (3.00 - (np.clip(np.abs(q.V[:, 0]), 0, .8) / .8) ** 1.7 * 1.12 - h); B.append(q)      # its head cut to the arch
        for y in (.42, 1.30, 2.12):
            I.append(plate([(.02, -.045), (.60, -.045), (.70, -.09), (.77, 0), (.70, .09), (.60, .045), (.02, .045)], .016, .004).scale(s, 1, -1).move(0, y, -.20)); I += [ball(.020, .020, .014, 8).move(s * (.09 + .115 * k), y, -.198) for k in range(6)]
        S.add(hinge(add(B)), 'wood', '#2c2320', '#201c1e', (1, 0., .5, .1)); pr.iron(S, hinge(add(I)), .1, ('#42444e', '#3e3432'), .3)
    if th: S.add(P(add([box(-1.7, 1.7, -.6, 4.4, DEEP - .02, DEEP), *[box(s_ * 1.25 - .01, s_ * 1.25 + .01, -.6, 4.4, DEEP, -1.14) for s_ in (-1, 1)], box(-1.25, 1.25, 3.4, 3.42, DEEP, -1.14), box(-1.25, 1.25, -.05, -.03, DEEP, -1.14)])), 'plain', '#000000', tag='opens_great', ink=0, shadow=False); S.add(P(sill_floor()), 'stone', '#4c4e5c', '#363846', (.5, .4, .5))
    else:
        S.add(P(sill_floor()), 'stone', '#4c4e5c', '#363846', (.5, .4, .5))
        S.add(P(box(-.9, .9, 0, 3.0, -.40, -.32)), 'plain', '#0a0c10', ink=0); ys = np.linspace(.03, 2.94, 90); w_ = .0016 + .0052 * np.clip(noise(np.stack([ys * 3.1, 0 * ys, 0 * ys], -1), 4) * .5 + .5 + .25 * np.sin(ys * 2.1), 0, 1) ** 1.6 * (1 - .6 * np.abs(ys / 1.5 - 1) ** 2); S.add(P(add([plate(np.concatenate([np.stack([-w_, ys], 1), np.stack([w_ * .8, ys], 1)[::-1]]), .006).move(0, 0, -.230), box(-.80, .80, .008, .018, -.235, -.225)])), 'emit', SET.get('seam', '#9ad0ff'), p=(SET.get('glow', 1.3),), shadow=False, ink=0)
    C = [links(p, k, None, True) if not isinstance(p, tuple) else links(p[0], k, p[1], True) for k, p in enumerate(SET['chains'] if SET['chains'] is not None else [hung(k) for k in range(6)])]; C = [c for c in C if c is not None]
    for i_, e in enumerate([q for ab in ENDS for q in ab] if SET['bolts'] else []):
        C += [lathe([(.052, 0), (.055, .012), (.030, .020), (.018, .03)], 12).rot('x', 90).move(*e, .098)]
        if SET.get('torn') and SET['torn'][i_]: C += [tube([(e[0] - .004, e[1] - .002, .120), (e[0] + .010, e[1] - .016, .148)], .0105, 6)]; continue      # the ring has gone with its chain, its pin is snapped
        C += [tube([(e[0] + np.cos(q) * .042, e[1] + np.sin(q) * .042, .135) for q in np.linspace(0, 6.28, 13)[:-1]], .011, 6, closed=True)]; C[-1].T = C[-1].V.copy()
    if C: pr.iron(S, P(add(C)), .12, ('#5a5c66', '#54392c'), .4, ink=.75, hs=26) if not SET['near'] else S.add(P(add(C)), 'iron', '#666a76', '#4c3a30', (.05, 5, .55), shine=.55, gloss=11, ink=.8)
    L = SET['lock'] or dict(at=LOCK, rot=(0, 0, 0), up=0.)
    if L != 'gone':
        g = lambda m: P(m.scale(*(L.get('k', 1.),) * 3).rot('z', L.get('roll', 0.)).rot('x', L['rot'][0]).rot('z', L['rot'][1]).rot('y', L['rot'][2]).move(*L['at'])); body, rim, esc, hole = padlock(L['up']); # the warm lamp before the whole door would make it bronze: it is colder there
        c_ = (('#4c4e58', '#4a3628'), ('#6a6c76', '#54402e')) if SET['near'] else (('#434a5c', '#3c3434'), ('#5e6678', '#443a38')); pr.iron(S, g(body), .10, c_[0], .45); pr.iron(S, g(rim), .04, c_[1], .8); S.add(g(esc), 'brass', '#b98a3a', '#5e4420', (.0,), shine=.9, gloss=12); S.add(g(hole), 'plain', '#050406', ink=.5)
        if SET['key'] is not None: great_key(S, g, *SET['key'])
    if SET['arm']: SET['arm'](S, P)
    if SET.get('bits'): S.add(P(add(SET['bits'])), 'glass', '#b0cce4', p=(.14,), shine=.9, ink=.7)
    frost(S, P, th, hinge_)


def sill_floor():
    """the flags inside the doorway: laid to where the floor is torn off, no two reaching equally far"""
    r = rng(12); out = []; xs = [-1.0, -.56, -.20, .17, .52, 1.0]
    for i in range(5):
        z = .02
        for j, l in enumerate((.42, .46, .5) if i % 2 else (.60, .44, .4)):
            e = z - l * (1 if j < 2 else r.uniform(.15, .75)); u = np.linspace(0, 1, 9); x0, x1 = xs[i] + .006, xs[i + 1] - .006; edge = [(x0 + (x1 - x0) * k, e + .006 + (0 if j < 2 else r.uniform(-.05, .05))) for k in u]
            m = plate([(x0, z - .006), *edge, (x1, z - .006)], .06, .006); m.V = np.stack([m.V[:, 0], .012 - m.V[:, 2] + .006 * r.random(), m.V[:, 1]], 1); m.F = m.F if np.linalg.det(A([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)) > 0 else m.F[:, ::-1]; out.append(m); z = e
    return add(out)


def frost(S, P, th, hinge):
    rr = rng(77); fr, ic, lf = [], [], {-1: [], 1: []}
    def fern(q, a, l, g, w, deep):                                                       # a stem that bends, barbs off it on both sides, shorter toward its tip; some barbs have barbs
        n = max(3, int(l / .016)); bend = rr.normal() * 1.1; p = A(q, float); out = []; st = l / n
        for i in range(n):
            a_ = a + bend * i / n; e = p + A((np.cos(a_), np.sin(a_))) * st; k = 1 - i / n; nx = A((-np.sin(a_), np.cos(a_))) * w * (.35 + .65 * k); out.append(Mesh([(*(p - nx), g), (*(p + nx), g), (*(e + nx * .8), g + .002), (*(e - nx * .8), g + .002), (*((p + e) / 2), g + .004 + w * .8)], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], crease=-1)); p = e
            if deep and i and rr.random() < .9:
                for s_ in (-1, 1): out += fern(p, a_ + s_ * (.75 + .25 * rr.random()), l * .46 * k * (.6 + .6 * rr.random()), g, w * .62, deep - 1)
        return out
    def on(q): return (.105 if abs(q[0]) > .80 or q[1] > 2.95 - (min(abs(q[0]), .8) / .8) ** 1.7 * 1.12 else -.205)
    for k in range(64):
        an = rr.random() * np.pi; d = .84 + abs(rr.normal()) * .16; q = A((-np.cos(an) * d, max(.03, np.sin(an) * 2.9 * (.62 + .4 * d)))); up_ = False
        if rr.random() < .45: q = A(((rr.random() - .5) * 2.2, .03 + abs(rr.normal()) * .05)); up_ = True
        g = on(q); F_ = []; a0 = np.pi / 2 if up_ else np.arctan2(1.3 - q[1], -q[0]) + np.pi * (g > 0) * (rr.random() < .5); big = .04 + .10 * rr.random() ** 2.2
        for j in range(1 + int(rr.integers(3))): F_ += fern(q, a0 + rr.normal() * 1.1, big * (.4 + .9 * rr.random()), g, .0034, 2 if big > .09 else 1)
        for j in range(int(rr.integers(5))): e = q + rr.normal(size=2) * .03; r_ = .003 + .005 * rr.random(); F_.append(ball(r_, r_, .003, 6).move(*e, g))
        if g > 0: fr += F_
        else: lf[1 if q[0] > 0 else -1] += F_                                            # what grew on the leaves goes with them
    fm = add(fr); fm.one(); S.add(P(fm), 'plain', '#748aa2', '#5c7189', shine=.25, ink=0)
    for s_, F_ in lf.items(): fm = add(F_); fm.one(); S.add(hinge(fm, s_), 'plain', '#748aa2', '#5c7189', shine=.25, ink=0)
    for k in range(0 if SET['near'] else 15): x = (k / 14 - .5) * 1.5; yt = 2.95 - (abs(x) / .8) ** 1.7 * 1.12; l = .08 + .26 * rr.random() ** 2; ic.append(lathe([(.0001, -l), (.007, -l * .6), (.018, 0), (.0001, .01)], 7).move(x, yt, -.05 + .05 * rr.random()))
    if ic: S.add(P(add(ic)), 'glass', '#b0cce4', p=(.14,), shine=.9, ink=.7)      # (so near, one hung before a jamb with nothing over it)
    RC.ice(S)
    k = add([plate([(-.15, 0), (-.07, .055), (0, .07), (.07, .055), (.15, 0), (.07, -.055), (0, -.07), (-.07, -.055)], .02, .006).scale(1, 1, -1).move(0, 3.13, .118), ball(.032, .032, .02, 12).move(0, 3.13, .118)]); S.add(P(k), 'stone', '#787c88', '#565a66', (.2, .4, 0))
    c, u = SET.get('light', ('#a8d4ff', 1.)); S.lamp((0, .35, RZ - .35), c, .55 * u, .12, 4, .7); S.lamp((0, 2.2, RZ - .45), c, .28 * u, .12, 3, .7); S.glows.append(((0, 1.35, RZ - .3), .8, SET.get('air', '#7ab0e8'), .06))


SWIRL = '#8f7dff'
def put(**k): SET.update(dict(open=0., lock=None, chains=None, key=None, bolts=True, bits=None, near=False, air='#7ab0e8', light=('#a8d4ff', 1.), glow=1.3, seam='#9ad0ff', torn=None)); SET.update(k); RC.sealed_door = door
def opened(**k): put(**{**dict(open=1., lock='gone', chains=[], air=SWIRL, light=(SWIRL, 1.6)), **k})


# ================================================================== the unlocking
FPS = 12; B0, SPRING, FALL, OPEN, SHUT, PULL, END = 17, 17, 22, 40, 63, 49, 88; N = (END - B0) * 2; NN = 72        # in twelfths of a second (beats); two pictures to each. The whole door is seen from B0 on, its lock already sprung
#         # the key comes and turns; the lock springs and drops; the chains fall; the leaves open (wide at SHUT); from PULL on the swirl draws in what lies there
_sim = None
def simulate():
    """six half chains: let go in the middle when the lock springs, they swing down on their rings; the rings' pins give one after another and they pile up on the step"""
    global _sim
    if _sim: return _sim
    H, L0 = [], []
    H = [hung(k) for k in range(6)]
    O = [h.copy() for h in H]; r = rng(3); fr = []; dt = 1 / (FPS * 20); seg = [np.linalg.norm(np.diff(h, axis=0), axis=1) for h in H]; let = [.55, .72, .95, .62, .84, 1.02]
    for f in range(PULL + 1 - SPRING):
        for sub in range(20):
            if sub % 10 == 0: fr.append([h.copy() for h in H])
            t = f / FPS + sub * dt
            if t < 3 / FPS: continue                                                    # the lock first
            for i, h in enumerate(H):
                pin = t < let[i] + 3 / FPS; v = (h - O[i]) * A((.9915, .9985, .992)); O[i] = h.copy(); h += v + A((0, -9.8, 0)) * dt * dt
                for it in range(14):
                    if pin: h[0] = O[i][0] if False else A((*ENDS[i // 2][i % 2], .135)) + (0, -.04, 0)
                    d = h[1:] - h[:-1]; l = np.linalg.norm(d, axis=1); e_ = np.maximum(l - seg[i], 0) + np.minimum(l - seg[i] * .62, 0); c = d * (e_ / np.maximum(l, 1e-6) * .5)[:, None]; h[:-1] += c; h[1:] -= c            # a chain is pulled, never pushed: let go, it folds up where it falls
                    h[:, 0] = np.clip(h[:, 0], -1.30, 1.30)                     # they fall before their own door, not over its neighbours
                    h[:, 2] = np.clip(h[:, 2], .115 + .02 * (np.arange(len(h)) % 2), .75); lo = h[:, 1] < .045; h[lo, 1] = .045
                    if lo.any(): O[i][lo] = h[lo] - (h[lo] - O[i][lo]) * A((.25, 0, .25)); push = r.normal(size=(lo.sum(), 3)) * A((.0005, 0, .0005)); h[lo] += push; h[lo, 2] += np.where(h[lo, 2] < .16, .0010 * r.random(lo.sum()), 0)
    _sim = fr; return fr
def lie(): return simulate()[2 * (PULL - SPRING)]
EYE = lambda z: A((0, 1.55 + .11 * (4.25 - z) / 4.25, z))          # the middle of the swirl as it is seen from CAM, so deep in
FADE = lambda z: float(np.clip((z - DEEP + 1.2) / 3.4, 0, 1)) ** .8            # and how much is left of a thing there
def way(p0, w, a0, turns=1.15, r0=.46):
    """the way in: along the floor to the sill, off it, and round and round into the eye. w 0..1"""
    p0 = A(p0, float); s = 1 if p0[0] >= 0 else -1; q = A((.30 * s, .42, .02)); c = .34
    if w < c:
        t = w / c; t = t * t * (1.6 - .6 * t); m = A((p0[0] * .62 + .30 * s * .38, .10, .30)); return p0 * (1 - t) ** 2 + m * 2 * t * (1 - t) + q * t * t
    t = (w - c) / (1 - c); z = .02 + (DEEP + .3) * (.35 * t + .65 * t ** 1.8); e = EYE(z); b = np.arctan2(q[1] - EYE(.02)[1], q[0]); R0 = np.hypot(q[0], q[1] - EYE(.02)[1]); an = b + turns * 2 * np.pi * t ** .8; R = R0 * (1 - t) ** .55 * (1 + .35 * t); return A((e[0] + np.cos(an) * R, e[1] + np.sin(an) * R, z))
_pul = None
WHEN = [6, 3, 10, 8, 14, 12]; LONG = 19          # when each chain is taken, in frames after PULL, and how long its first link is under way
def pulled():
    """from PULL on: each half chain is taken by one end, whipped over the sill and drawn into the eye, the rest of it after it; [(points, size of each link)] of every frame"""
    global _pul
    if _pul: return _pul
    H = [h.copy() for h in lie()]; H = [h if abs(h[0][0]) < abs(h[-1][0]) else h[::-1].copy() for h in H]; O = [h.copy() for h in H]; seg = [np.linalg.norm(np.diff(h, axis=0), axis=1) for h in H]; seg = [np.maximum(q, LINK * .60) for q in seg]; P0 = [h[0].copy() for h in H]; r = rng(8); fr = []; dt = 1 / (FPS * 20)
    for f in range(END - PULL):
        for sub in range(20):
            if sub % 10 == 0: fr.append([(h.copy(), [FADE((h[k, 2] + h[k + 1, 2]) / 2) for k in range(len(h) - 1)]) for h in H])
            t = f + sub / 20
            for i, h in enumerate(H):
                w = (t - WHEN[i]) / LONG
                if w < 0:
                    if w > -.35: j = r.integers(len(h)); h[j] += r.normal(size=3) * .0009 * (1 + w / .35); h[:, 1] = np.maximum(h[:, 1], .045)             # it stirs before it goes
                    O[i] = h.copy(); continue
                v = (h - O[i]) * .990; O[i] = h.copy(); inn = h[:, 2] < .10; a = np.where(inn[:, None], (EYE(0) - h) * A((2., 2., 0)) + A((0, 0, -14.)), A((0, -5., -3.) if 1 else 0)); a[inn] += np.stack([-(h[inn, 1] - 1.6), h[inn, 0], 0 * h[inn, 0]], 1) * 9; h += v + a * dt * dt
                for it in range(16):
                    h[0] = way(P0[i], min(w, 1.), 0) if w < 1 else h[0] + A((0, 0, -.02))
                    d = h[1:] - h[:-1]; l = np.linalg.norm(d, axis=1); e_ = np.maximum(l - seg[i], 0) + np.minimum(l - seg[i] * .62, 0); c = d * (e_ / np.maximum(l, 1e-6) * .5)[:, None]; h[:-1] += c; h[1:] -= c
                    door = (h[:, 2] < .16) & (h[:, 2] > -1.05); h[door, 0] = np.clip(h[door, 0], -.66, .66); out_ = h[:, 2] >= .16; h[out_, 1] = np.maximum(h[out_, 1], .045); h[door, 1] = np.maximum(h[door, 1], .06); near = out_ & (np.abs(h[:, 0]) > .70); h[near, 2] = np.maximum(h[near, 2], .17)
    _pul = fr; return fr
def splinters(t):
    """ice off the sill and the leaves that goes in with them; t: frames after PULL"""
    r = rng(21); out = []
    for k in range(46):
        t0 = r.uniform(0, 22); L = r.uniform(9, 15); p = A((r.choice((-1, 1)) * r.uniform(.05, 1.15), .03, r.uniform(.15, .75))); sz = r.uniform(.028, .066); sp = r.normal(size=3) * 60; tu = r.uniform(.7, 1.6); w = (t - t0) / L
        if not 0 < w < 1: continue
        q = way(p, w, 0, tu); m = plate(A([(0, sz), (sz * .30, 0), (0, -sz * .9), (-sz * .26, .1 * sz)]) * max(.05, FADE(q[2])), sz * .22 * max(.05, FADE(q[2])), 0); out.append(m.rot('x', float(sp[0] * w * 6)).rot('y', float(sp[1] * w * 6)).rot('z', float(sp[2] * w * 6)).move(*q))
    return out


KL = .36
IN = A((.62, -.62, .46))
def great_key(S, g, d, turn, held=False, far=0.):
    """the great key in the lock's hole: a fourfold bow, two collars, a thick shank, a bit with a cross cut in it. d how far it still has to go in, turn in degrees; g: where the lock is; held: the bow lies in a fist"""
    a = np.linspace(0, 2 * np.pi, 72)[:-1]; R_ = .040 * (1 + .24 * np.cos(a * 4)) * (.62 if held else 1); O = np.stack([R_ * np.cos(a) * .9, R_ * np.sin(a)], 1); z1 = KL - .078 - .046          # along the key: its tip at -.078 when it is home, the middle of its bow at z1 + .046
    bow = plate(O, .016, .004, [O * .58]).move(0, 0, -.008).rot('y', 90).move(0, 0, z1 + .046 - (0 if not held else .012)); sh = lathe([(.0001, -.080), (.0080, -.080), (.0096, -.076), (.0096, z1 - .052), (.0150, z1 - .050), (.0168, z1 - .044), (.0150, z1 - .038), (.0104, z1 - .036), (.0104, z1 - .026), (.0160, z1 - .024), (.0178, z1 - .016), (.0150, z1 - .008), (.0100, z1 - .004), (.0100, z1 + .012), (.0001, z1 + .012)], 20).rot('x', 90)
    sh.V[:, 1] *= -1 if sh.V[:, 2].max() < .1 else 1; sh.V[:, 2] *= 1 if sh.V[:, 2].max() > .1 else -1
    b0, b1, y0, y1 = -.070, -.018, -.066, -.004; c = (b0 + b1) / 2; e = .0035; B_ = [(b0, y1), (b0, y0), (c - .010, y0), (c - .010, y0 + .012), (c - .003, y0 + .012), (c - .003, y0), (b1, y0), (b1, y0 + .020), (b1 - .010, y0 + .020), (b1 - .010, y0 + .028), (b1, y0 + .028), (b1, y1)]; X_ = [(c - e, -.018), (c - e, -.026), (c - .013, -.026), (c - .013, -.033), (c - e, -.033), (c - e, -.044), (c + e, -.044), (c + e, -.033), (c + .013, -.033), (c + .013, -.026), (c + e, -.026), (c + e, -.018)]
    bit = plate(A(B_), .0095, .0016, [A(X_)]).move(0, 0, -.00475).rot('y', -90)
    for m in (bow, sh, bit): S.add(g(m.rot('z', turn).move(0, .012, .052 + d).move(*(IN * far))), 'brass', '#e0b048', '#7a5620', (.0,), shine=1.1, gloss=12, ink=.95)
def grip(op):
    """a right hand on the bow of a key: the bow between the thumb (toward us) and the side of the first finger, the others curled under. Origin: the middle of the bow; x right, y up, z to the wrist. op: 0 it holds, 1 it has let go"""
    o = lambda p, q: A(p, float) + A(q, float) * op
    F = [([(.037, .026, .042), o((.035, .018, -.014), (.012, .010, -.006)), o((.021, .002, -.030), (.022, .010, -.018)), o((.0125, -.014, -.016), (.030, .006, -.030))], .0112),
         ([(.042, .003, .042), o((.041, -.009, -.014), (.008, .004, -.006)), o((.024, -.027, -.022), (.016, .004, -.014)), o((.0125, -.036, .004), (.022, .002, -.026))], .0114),
         ([(.040, -.018, .047), (.038, -.034, -.004), o((.022, -.049, -.008), (.010, .0, -.010)), o((.012, -.053, .018), (.014, -.002, -.018))], .0108), ([(.034, -.037, .054), (.031, -.055, .012), o((.017, -.064, .010), (.006, 0, -.008)), o((.009, -.064, .032), (.008, -.002, -.012))], .0094)]
    T_ = [(.008, -.006, .092), (-.010, .018, .056), o((-.0205, .024, .022), (-.012, .006, .004)), o((-.0135, .009, -.008), (-.030, .012, .012))]; rt = (.0175, .0150, .0132, .0112)
    def f(p):
        d = smin(s_ell(p, (.030, -.010, .074), (.0255, .043, .044)), s_cap(p, (.034, .024, .050), (.032, -.036, .060), .0165, .0140), .012); d = smin(d, s_cap(p, (.018, -.012, .100), (.020, -.020, .158), .0290, .0285), .020)
        for P, r in F:
            q = np.full(p.shape[:-1], 9.0)
            for u, v, a, b in zip(P[:-1], P[1:], (r * 1.12, r * 1.02, r * .96), (r * 1.04, r * .97, r * .90)): q = smin(q, s_cap(p, u, v, a, b), .004)
            d = smin(d, q, .0042)
        q = np.full(p.shape[:-1], 9.0)
        for k in range(3): q = smin(q, s_cap(p, T_[k], T_[k + 1], rt[k], rt[k + 1]), .006)
        d = smin(d, q, .007); d = smin(d, s_cap(p, (.010, -.004, .096), (.026, .014, .060), .017, .015), .014)
        return d - .0018                                                                       # the glove's own thickness
    return f, F, T_
def arm(d, turn, away=0., far=0., op=0.):
    """a gloved hand with the great key, the sleeve going off down and to the right: whoever stands there and looks. turn: degrees, it goes with the key; away: metres drawn back after; op: how far it has let go"""
    import table_kit as tk
    def f(S, P):
        sc = 1.18; c0 = A((LOCK[0], LOCK[1] + .012, LOCK[2] + .052 + d + KL - .078)) + A((.62, -.62, .62)) * away + IN * far; el = A((.37, 1.00, 1.00)) + A((.50, -.55, .45)) * away + IN * far * .8
        g, F, T_ = grip(op); tl = np.radians(7); lay = lambda m: m.scale(sc).rot('x', 12).rot('z', turn).move(*c0); m = sdf(g, (-.060, -.085, -.070), (.075, .060, .165), .0021); S.add(P(lay(m)), 'leather', '#4b4145', '#383034', shine=.07, gloss=6, ink=.95)
        def seam(a, b, up, r_, n=7):                                                                 # stitches down the back of a finger
            a, b, up = A(a), A(b), A(up, float); return [tube([a + (b - a) * (k + .15) / n + up * r_, a + (b - a) * (k + .65) / n + up * r_], .0009, 5) for k in range(n)]
        St = []
        for P_, r in F[:3]: St += seam(P_[0], P_[1], (.95, .25, 0), r * 1.16 + .0020, 8)
        St += seam(T_[1], T_[2], (-.92, .38, 0), .0166, 7); S.add(P(lay(add(St))), 'straw', '#a8926a', '#74623f', ink=.3)
        w = lay(Mesh(A([[.0195, -.018, .140]]), np.zeros((0, 3), int))).V[0]; B = type('B', (), {})(); B.add = lambda m, *a, **k: S.add(P(m), *a, **k); sh = el + A((.85, .04, .52)); c = el - w; c /= np.linalg.norm(c); tk.sleeve(B, w + c * .072, el, sh, ('#5c4a52', '#3a2e38'), 4, (.056, .080, .120))
        a = np.linspace(0, 2 * np.pi, 41)[:-1]; s_ = np.cross(c, (0, 1, 0)); s_ /= np.linalg.norm(s_); u_ = np.cross(s_, c); ring = lambda o, r_: [w + c * o + (s_ * np.sin(k)) * r_ + u_ * np.cos(k) * r_ * (.84 if np.cos(k) > 0 else 1.15) for k in a]
        q_ = np.linspace(0, 1, 15); W_ = [tuple(w + c * (-.050 + .150 * k)) for k in q_]; R_ = np.interp(q_, [0, .18, .36, .62, 1], [.0385, .0410, .0480, .0640, .0850]) * (1 + .018 * np.sin(q_ * 17))
        cf = tube(W_, R_, 30); roughen(cf, .0022, 14, 6, 3); cf.T = cf.V.copy(); S.add(P(cf), 'leather', '#4b4145', '#383034', shine=.10, gloss=6, ink=.95)                                     # the glove's own cuff, wide, over the sleeve's end: however the hand turns, nothing is open there
        ring = lambda o, r_: [w + c * o + (s_ * np.sin(k)) * r_ + u_ * np.cos(k) * r_ for k in a]
        S.add(P(tube(ring(.100, .0852), .0050, 8, closed=True)), 'leather', '#6a4a30', '#4a321f', shine=.2, ink=.8); S.add(P(tube(ring(-.006, .0440), .0046, 8, closed=True)), 'leather', '#6a4a30', '#4a321f', shine=.2, ink=.8)
        S.add(P(add([tube([tuple(ring(.088, .0822)[k]), tuple(ring(.088, .0822)[(k + 1) % 40])], .0011, 5) for k in range(0, 40, 2)])), 'straw', '#a8926a', '#74623f', ink=.3)
    return f


def geo_mix(a, b, t): return '#%02x%02x%02x' % tuple(int(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t)) for i in (1, 3, 5))
ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
def near_state(n):
    """the near shot, in pictures (24 a second): the key comes, finds the hole, goes in, turns; the shackle springs; the hand lets go"""
    n = n - 10; far = (1 - ease((n + 10) / 19.)) ** 1.15; d = .30 * (1 - ease(n / 15.)) + .088 - .088 * ease((n - 18) / 9.); turn = -90 * ease((n - 32) / 11.) - (3 * np.sin((n - 32) * 1.1) if 30 < n < 34 else 0); up = .055 * min(1, max(0, (n - 43) / 2.)) + (.006 * np.sin((n - 45) * 2.2) * np.exp(-(n - 45) * .5) if n > 45 else 0); op = ease((n - 46) / 5.); aw = 1.15 * ease((n - 49) / 22.) ** 1.25; q = dict(lock=dict(at=LOCK, rot=(0, (1.6 * np.sin((n - 43) * 1.3) * np.exp(-(n - 43) * .22) if n > 43 else 0) + (.5 * np.sin((n - 27) * 2) * np.exp(-(n - 27) * .5) if 27 < n < 43 else 0), 0), up=up), key=(d, turn, False, far), arm=arm(d, turn, aw, far, op), glow=1.3, seam='#9ad0ff')
    if n > 27: q['bits'] = chips(n - 27, 9, 5) + (chips(n - 43, 22, 6) if n > 43 else [])
    return q
def chips(t, k, seed):
    """ice that the turning key and the springing shackle break off the lock"""
    r = rng(seed); out = []; t = t / 24
    for i in range(k): p = A((r.uniform(-.14, .14), LOCK[1] + r.uniform(-.05, .28), LOCK[2] + .07)); v = A((r.normal() * .35, r.uniform(0, .6), r.uniform(.1, .6))); q = p + v * t + A((0, -4.9, 0)) * t * t; z = r.uniform(.004, .013); out.append(plate([(0, z), (z * .5, 0), (0, -z), (-z * .6, .1 * z)], z * .4, 0).rot('x', float(r.uniform(0, 360) + 500 * t)).rot('z', float(r.uniform(0, 360) + 300 * t)).move(*q))
    return out
REST = .147         # how high the middle of the lock is when it lies on its side, leaning back, its key against the floor's snow
def state(f):
    """the whole door, f in beats"""
    q = dict()
    s = max(min(f, PULL) - SPRING, 1.); up = .055; t = max(0, s - 2) / FPS; y = LOCK[1] - 4.9 * t * t; z = LOCK[2] + .55 * t; T = (2 * (LOCK[1] - REST) / 9.8) ** .5
    floor = REST; yy = max(y, floor); bounce = 0 if t < T else .07 * abs(np.sin((t - T) * 11)) * np.exp(-(t - T) * 8); tl = min(t / T, 1); roll = 0 if t < T else 9 * np.sin((t - T) * 11) * np.exp(-(t - T) * 8)                # it lands on its back, the key still in it
    at = (.10 * tl, yy + bounce, min(z, LOCK[2] + .27) + .10 * tl); rot = (-74 * tl + roll, 0, -14 * tl); turn_ = 74 * tl
    let_ = [.55, .72, .95, .62, .84, 1.02]; q['torn'] = [(min(f, PULL) - SPRING) / FPS >= l_ + 3 / FPS for l_ in let_]
    q['lock'] = dict(at=at, rot=rot, up=up, roll=turn_); q['key'] = (0., -90.); q['chains'] = simulate()[int(round(2 * max(0, min(f, PULL) - SPRING)))] if f < PULL else pulled()[int(round(2 * (f - PULL)))]
    if f >= PULL:                                                                        # the lock goes first: it skids to the sill, is off the floor, and tumbles in
        w = (f - PULL) / 17.
        if w >= 1: q['lock'] = 'gone'
        else: a_ = way(at, w, 0, .95); a_[1] = max(a_[1], REST + .06 * min(1, w * 3)) if a_[2] > -1.2 else a_[1]; q['lock'] = dict(at=tuple(a_), rot=(-74 - 300 * w ** 2.2, 200 * w ** 2.0, -14 - 120 * w), roll=turn_, up=up, k=FADE(a_[2]))
        q['bits'] = splinters(f - PULL)
    v = min(1, max(0, f - FALL) / 14.); q['glow'] = 1.3 + 1.2 * v; q['seam'] = RC.mixc('#9ad0ff', 1 - .15 * v); m_ = float(ease((f - OPEN + 7) / 12.))      # the light behind it turns from the frost's to the swirl's before it opens, not at one stroke
    o_ = float(ease((f - OPEN + 1) / (SHUT - OPEN + 1.)) ** 1.15) if f >= OPEN else 0.; q['light'] = (geo_mix('#a8d4ff', SWIRL, m_), 1. - .35 * m_ + 1.1 * o_); q['air'] = geo_mix('#7ab0e8', SWIRL, m_); q['swirl'] = o_
    if f >= OPEN: q['open'] = o_
    return q
CAM = tc.Cam(cx=0., cz=9.75, E=1.55, HZ=520., FL=960., th=0., ph=0.)
NCAM = tc.Cam(cx=-.50, cz=14.0 - 1.42, E=1.70, HZ=490., FL=1230., th=np.arctan2(.55, 1.26), ph=.235)
def wicks_():
    """where the candles of the last scene burn on the stage: x, y, how high a flame, stage px"""
    return [[*(round(float(v), 1) for v in CAM.stage(A(p, float))), round(float(h * CAM.scale(A(p, float))), 1)] for p, h in WICKS if p[1] < 1. and p[2] > RZ - 2.5]
def near_scene(n, bare=False):
    """bare: the lock as it hangs, no key and no hand: what the near frames are laid over"""
    import menus_mock as mm
    q_ = near_state(n); geo._pid[0] = 1
    if bare: q_ = dict(lock=dict(at=LOCK, rot=(0, 0, 0), up=0.), glow=1.3, seam='#9ad0ff')
    put(near=True, **q_); S = mm.church(NCAM); S.moonl = None; S.gone = [(-1.6, 1.6, -.1, 2.2, RZ - 2.6, RZ - .95)]
    S.lamps = [l for l in S.lamps if not (abs(abs(l['p'][0]) - 1.06) < .1 and 1.2 < l['p'][1] < 1.6)]; S.glows = []; S.lamps = [l for l in S.lamps if abs(l['p'][0]) < 1.3 and l['p'][2] > RZ - 1.]
    S.lamp((-.75, 2.05, RZ - 1.35), '#ffc48a', 1.0, .06, 8, .42); S.lamp((.95, 1.75, RZ - 1.0), '#ffb060', .20, .06, 6, .7); S.lamp((.25, .5, RZ - .75), '#7fb4ff', .16, .06, 6, .7); S.amb = (.016, .019, .030); S.expo, S.vig, S.focus = 1.42, .8, (0, .04); return S
WICKS = []
def scene(f):
    import menus_mock as mm
    f = B0 + f / 2; q_ = state(f); geo._pid[0] = 1; put(**q_); WICKS.clear(); fl = pr.flame; pr.flame = lambda S, p, h=.04, *a, **k: WICKS.append((tuple(p), float(h)))      # the game sets its own flames, that burn
    try: S = mm.church(CAM)
    finally: pr.flame = fl
    o = SET['open']; S.moonl = None                    # whatever state() makes of its own is made before the count begins
    S.lamps = [l for l in S.lamps if not (abs(abs(l['p'][0]) - 1.06) < .1 and 1.2 < l['p'][1] < 1.6)]; S.glows = [q for q in S.glows if not (abs(q[0][0]) < 1.6 and q[0][1] > .8 and q[0][2] < RZ - 1.2 and q[0][1] < 2)]; S.gone = [(-1.6, 1.6, -.1, 2.2, RZ - 2.0, RZ - 1.25)]
    S.lamp((-1.5, 2.3, RZ - 3.2), '#ffc48a', 1.5, .10, 8, .42); S.lamp((1.7, .5, RZ - 1.9), '#ffb060', .6, .06, 6, .7); S.amb = (.013, .016, .026); S.expo, S.vig, S.focus = 1.42, .8, (0, .04)
    if o:
        o_ = o ** .5; S.lamp((0, 1.0, RZ + .30), '#cdbcff', 4.5 * o_ * (1 - .7 * o), .2, 5, .8, False); S.lamp((0, 2.3, RZ + .30), '#cdbcff', 3.5 * o_ * (1 - .7 * o), .2, 5, .8, False); S.lamp((0, 1.7, RZ - 1.3), '#b9a4ff', 1.5 * o_ * (1 - .6 * o), .3, 7, .5)            # (these throw no shadows: the jambs' would leave the inner boards black) the leaves' faces and edges as they swing
        for z_, y_, k_ in ((.55, .75, 1.3), (.9, 2.2, 1.6), (2.2, 1.6, 7.), (4.6, 1.6, 9.)): S.lamp((0, y_, RZ + z_), '#cdbcff', k_ * o, .2, 5, .8, False)            # what is drawn in is lit from before it, all the way down; and the floor inside the doorway
    if o: S.lamp((0, 1.4, RZ - .5), SWIRL, 2.3 * o, .5, 8, .30); S.lamp((0, 2.1, RZ - .05), '#c9b8ff', 1.3 * o, .3, 9, .8); S.lamp((.4, 1.3, RZ + 2.6), '#b9a4ff', 2.0 * o, .3, 8, .8)
    return S
def clear(S, sc, win, spp):
    """the picture, and how much of it is there: nothing in the doorway"""
    import cv2; im = S.shot(sc, win, spp=spp); ids = {t: i for i, t in enumerate(S.tags)}; op = S.g['tag'] == ids.get('opens_great', -9); return np.clip(im, 0, 1), 1 - cv2.GaussianBlur(op.astype(np.float32), (0, 0), .6)
def apart(im, still, sc):
    """only where a frame differs from the still it is laid over, with a soft rim: most of a frame is not stored twice"""
    import cv2; d = cv2.GaussianBlur(np.abs(im - still).max(-1).astype(np.float32), (0, 0), 1.2); m = (d > .020).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); k = int(9 * sc) | 1; return cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))).astype(np.float32), (0, 0), 2.2 * sc)
def save(im, al, path, q=84): im = im * (al[..., None] > .002); Image.fromarray((np.dstack([im, al]) * 255 + .5).astype(np.uint8), 'RGBA').save(path, quality=q, method=6, alpha_quality=92); print(os.path.basename(path), os.path.getsize(path), flush=True)


WINDOW = (390, 130, 1210, 960); WIDE = (-400, -125, 2000, 1125); NWIN = (430, 180, 2000, 1124); STILL = 20          # up to this picture of the whole door nothing but the lock and the chains has moved
def ship(which, f0, f1, sc=1.25, spp=.6):
    """the two shots for the game (scripts/great_door.gd): of each the stills that fill the screen, and of every frame the part that moves, its rim melting into them; the doorway clear -> assets/art/ui/setting_out/unlock"""
    O = os.path.join(HERE, '../../../assets/art/ui/setting_out/unlock'); os.makedirs(O, exist_ok=True); near = which == 'near'; win = NWIN if near else WINDOW; n_ = NN if near else N; f1 = min(f1, n_)
    if near:
        still = clear(near_scene(0, True), sc, win, spp)[0]
        if f0 == 0: im, al = clear(near_scene(0, True), sc, WIDE, spp); save(im, al, os.path.join(O, 'near.webp'), 88)
    else:
        still = clear(scene(0), sc, win, spp)[0] if f0 < STILL else None
        if f0 == 0: im, al = clear(scene(0), sc, WIDE, spp); save(im, al, os.path.join(O, 'first.webp'), 88)
        if f1 == n_: im, al = clear(scene(n_ - 1), sc, WIDE, spp); save(im, al, os.path.join(O, 'last.webp'), 88)
    for f in range(f0, f1):
        im, al = clear(near_scene(f) if near else scene(f), sc, win, spp); h, w = al.shape; y, x = np.mgrid[:h, :w]
        if near: al = apart(im, still, sc) * np.clip(np.minimum(x, y) / (30 * sc), 0, 1)
        else:
            d = np.minimum(np.minimum(x, w - 1 - x) / 1.7, np.minimum(y, h - 1 - y)) / (46 * sc); e = np.clip(d, 0, 1); al = al * e * e * (3 - 2 * e)
            if f < STILL: al = al * apart(im, still, sc)
        save(im, al, os.path.join(O, ('n_%02d' if near else 'u_%03d') % f + '.webp'))
    if near and os.path.exists(os.path.join(O, 'unlock.json')): return          # the wide shot's jobs write it: they know where the candles burn
    b = lambda w: [w[0], w[1], w[2] - w[0], w[3] - w[1]]; k = lambda v: (v - B0) * 2
    json.dump(dict(fps=24, near=NN, n=N, nbox=b(NWIN), box=b(WINDOW), swirl=[632, 232, 336, 572], into=37, turn=43, spring=53, fall=k(FALL), open=k(OPEN), wide=k(SHUT), pull=k(PULL), **(dict(wicks=wicks_()) if WICKS else {})), open(os.path.join(O, 'unlock.json'), 'w'))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'ship': ship(a[1], int(a[2]), int(a[3]), *(float(v) for v in a[4:6]))
    else:
        S = near_scene(int(a[2])) if a[1] == 'near' else scene(int(a[2])); im, al = clear(S, float(a[4]) if len(a) > 4 else 1., tuple(float(v) for v in a[5].split(',')) if len(a) > 5 else (0, 0, 1600, 1000), .5); Image.fromarray(((im * al[..., None] + (1 - al[..., None]) * (.45, .2, .6)) * 255).astype(np.uint8)).save(a[3])
