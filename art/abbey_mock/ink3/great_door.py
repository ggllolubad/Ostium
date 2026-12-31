"""The great door in the middle of the church, able to open (Cole, 2026-12-30: it is endless mode's; "the shackles falling off, then the door opening", behind it a swirl, "because it's random where you're going"; once it is open the swirl sucks in what fell, lock and chains, and that is how they go).
The stone, oak, iron and frost are room_church.sealed_door's; here the lock, the chains and the two leaves can each be set.
    put(open=0..1, lock=dict(...), chains=[[points] ...])     before RC.build(): the church is built with this door
    game: python3 great_door.py ship <first> <last> [scale] [spp]      the same as the game shows it
    film: python3 great_door.py film <dir> [first last]       the unlocking, frame by frame (12 a second); python3 great_door.py one <frame> out.jpg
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


def links(P, seed=0, size=None):
    """a chain through these points, one link between each two (geo.chain, for a chain that hangs or lies as it likes)"""
    P = A(P, float); w = LINK * .34; q = np.linspace(0, 2 * np.pi, 15)[:-1]; r = rng(seed); out = []
    loop = np.stack([np.clip(np.cos(q) * 1.5, -1, 1) * (LINK / 2 - w * .4) + np.cos(q) * w * .4, np.sin(q) * w, 0 * q], 1)
    for k in range(len(P) - 1):
        g = 1. if size is None else float(size[k]); an_ = (r.random() - .5) * .5
        if g < .04: continue
        c = (P[k] + P[k + 1]) / 2; d = P[k + 1] - P[k]; d /= max(np.linalg.norm(d), 1e-6); s = np.cross(d, (.13, .2, 1.)); s /= max(np.linalg.norm(s), 1e-6); s2 = np.cross(d, s); an = (k % 2) * np.pi / 2 + an_; u = s * np.cos(an) + s2 * np.sin(an); out.append(sweep(c + (loop[:, :1] * d + loop[:, 1:2] * u) * g, circle(6), TH * g, closed=True))
    return add(out) if out else None


def hung(k):
    a, b = ENDS[k]; a, b = A((*a, .125)), A((*b, .125)); sag = .045 + .02 * k; n = int(np.linalg.norm(b - a) * (1 + sag) / (LINK * .72)); t = np.linspace(0, 1, n + 1); P = a + (b - a) * t[:, None]; P[:, 1] -= sag * np.linalg.norm(b - a) * 4 * t * (1 - t); return P


def padlock(turned=0., up=0.):
    """the lock (body, shackle): the shackle springs `up` metres and swings aside when it is open"""
    body = rbox(.30, .27, .10, .03, (4, 4, 2), .003, 5); band = box(-.15, .15, -.012, .012, -.056, .056, .004); sh = tube([(-.09, .12, 0), (-.09, .22, 0), (0, .29, 0), (.09, .22, 0), (.09, .12, 0)], .022, 8, smooth=5)
    if up: sh.move(.09, up, 0).rot('y', min(1, up / .05) * 55).move(-.09, 0, 0)
    return add([body, band, sh])


SET = dict(open=0., lock=None, chains=None, key=None, bolts=True, bits=None)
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
    if th: S.add(P(add([box(-1.7, 1.7, -.6, 4.4, DEEP - .02, DEEP), *[box(s_ * 1.25 - .01, s_ * 1.25 + .01, -.6, 4.4, DEEP, -1.14) for s_ in (-1, 1)], box(-1.25, 1.25, 3.4, 3.42, DEEP, -1.14), box(-1.25, 1.25, -.05, -.03, DEEP, -1.14)])), 'plain', '#000000', tag='opens_great', ink=0, shadow=False); S.add(P(box(-1.0, 1.0, -.03, .012, -1.14, .02)), 'stone', '#3c3f48', '#2a2c34', (.5, .4, .5))
    else:
        S.add(P(box(-.9, .9, 0, 3.0, -.40, -.32)), 'plain', '#0a0c10', ink=0); S.add(P(add([box(-.0045, .0045, .03, 2.94, -.235, -.225), box(-.80, .80, .008, .022, -.235, -.225)])), 'emit', SET.get('seam', '#9ad0ff'), p=(SET.get('glow', 1.3),), shadow=False, ink=0)
    C = [links(p, k) if not isinstance(p, tuple) else links(p[0], k, p[1]) for k, p in enumerate(SET['chains'] if SET['chains'] is not None else [hung(k) for k in range(3)])]; C = [c for c in C if c is not None]
    for e in [q for ab in ENDS for q in ab] if SET['bolts'] else []: C += [lathe([(.052, 0), (.055, .012), (.030, .020), (.018, .03)], 12).rot('x', 90).move(*e, .098), tube([(e[0] + np.cos(q) * .042, e[1] + np.sin(q) * .042, .135) for q in np.linspace(0, 6.28, 13)[:-1]], .011, 6, closed=True)]
    if C: pr.iron(S, P(add(C)), .12, ('#5a5c66', '#54392c'), .4, ink=.75)
    L = SET['lock'] or dict(at=(0, 1.30, .16), rot=(0, 0), up=0.)
    if L != 'gone':
        g = lambda m: P(m.scale(*(L.get('k', 1.),) * 3).rot('x', L['rot'][0]).rot('z', L['rot'][1]).move(*L['at'])); pr.iron(S, g(padlock(0, L['up'])), .1, ('#565862', '#4e3828'), .5); S.add(g(add([lathe([(.016, 0), (.016, .004), (.0001, .004)], 10).rot('x', 90).move(0, .01, .052), box(-.006, .006, -.038, .01, .050, .055, .001)])), 'plain', '#060506')
    if SET['key']: SET['key'](S, P)
    if SET.get('bits'): S.add(P(add(SET['bits'])), 'glass', '#b0cce4', p=(.14,), shine=.9, ink=.7)
    frost(S, P, th, hinge_)


def frost(S, P, th, hinge):
    rr = rng(77); fr, ic, lf = [], [], {-1: [], 1: []}
    for k in range(150):
        an = rr.random() * np.pi; d = .80 + abs(rr.normal()) * .13; q = A((-np.cos(an) * d, max(.03, np.sin(an) * 2.9 * (.62 + .4 * d))))
        if rr.random() < .42: q = A(((rr.random() - .5) * 2.1, .02 + abs(rr.normal()) * .16))
        g = .105 if abs(q[0]) > .80 or q[1] > 2.7 else -.205; l = .04 + .075 * rr.random(); a0 = rr.random() * 6.28; F_ = []
        for j in range(3 + int(rr.integers(3))): a = a0 + (j - 2) * .38; e = q + A((np.cos(a), np.sin(a))) * l * (.6 + .5 * rr.random()); nx = A((-np.sin(a), np.cos(a))) * l * .10; m = (q + e) / 2; F_.append(Mesh([(*q, g), (*(m + nx), g + .012), (*e, g + .003), (*(m - nx), g + .012)], [[0, 1, 2], [0, 2, 3]], crease=-1))
        if g > 0: fr += F_
        else: lf[1 if q[0] > 0 else -1] += F_                                            # what grew on the leaves goes with them
    fm = add(fr); fm.one(); S.add(P(fm), 'sheet', '#7e98b4', '#5f7c9e', (0, 0, 0, .7), shine=.6, ink=.45)
    for s_, F_ in lf.items(): fm = add(F_); fm.one(); S.add(hinge(fm, s_), 'sheet', '#7e98b4', '#5f7c9e', (0, 0, 0, .7), shine=.6, ink=.45)
    for k in range(15): x = (k / 14 - .5) * 1.5; yt = 2.95 - (abs(x) / .8) ** 1.7 * 1.12; l = .08 + .26 * rr.random() ** 2; ic.append(lathe([(.0001, -l), (.007, -l * .6), (.018, 0), (.0001, .01)], 7).move(x, yt, -.05 + .05 * rr.random()))
    S.add(P(add(ic)), 'glass', '#b0cce4', p=(.14,), shine=.9, ink=.7)
    S.add(grid(lambda u, v: ((u - .5) * 2.7, .006 + .022 * np.sin(np.pi * u) * np.sin(np.pi * v) * (1 + .7 * noise(np.stack([u * 14, v * 9, 0 * u], -1), 2)) - .012 * ((2 * u - 1) ** 2 + (2 * v - 1) ** 2 > .72 + .3 * noise(np.stack([u * 6, v * 5, 0 * u + 3], -1), 5)) * 2, RZ - .95 + v * 1.0), 44, 26), 'sheet', '#74889e', '#566f8c', (0, 0, 0, .7), shine=.5, ink=.35)
    k = add([plate([(-.15, 0), (-.07, .055), (0, .07), (.07, .055), (.15, 0), (.07, -.055), (0, -.07), (-.07, -.055)], .02, .006).scale(1, 1, -1).move(0, 3.13, .118), ball(.032, .032, .02, 12).move(0, 3.13, .118)]); S.add(P(k), 'stone', '#787c88', '#565a66', (.2, .4, 0))
    c, u = SET.get('light', ('#a8d4ff', 1.)); S.lamp((0, .35, RZ - .35), c, .55 * u, .12, 4, .7); S.lamp((0, 2.2, RZ - .45), c, .28 * u, .12, 3, .7); S.glows.append(((0, 1.35, RZ - .3), .8, SET.get('air', '#7ab0e8'), .06))


SWIRL = '#8f7dff'
def put(**k): SET.update(dict(open=0., lock=None, chains=None, key=None, bolts=True, bits=None, air='#7ab0e8', light=('#a8d4ff', 1.), glow=1.3, seam='#9ad0ff')); SET.update(k); RC.sealed_door = door
def opened(**k): put(**{**dict(open=1., lock='gone', chains=[], air=SWIRL, light=(SWIRL, 1.6)), **k})


# ================================================================== the unlocking
FPS = 12; KEY, SPRING, FALL, OPEN, SHUT, PULL = 0, 17, 22, 40, 63, 49; N = 88          # the key comes and turns; the lock springs and drops; the chains fall; the leaves open (wide at SHUT); from PULL on the swirl draws in what lies there
_sim = None
def simulate():
    """six half chains: let go in the middle when the lock springs, they swing down on their rings; the rings' pins give one after another and they pile up on the step"""
    global _sim
    if _sim: return _sim
    H, L0 = [], []
    for k in range(3): P = hung(k); m = len(P) // 2; H += [P[:m + 1].copy(), P[m:][::-1].copy()]
    O = [h.copy() for h in H]; r = rng(3); fr = []; dt = 1 / (FPS * 20); seg = [np.linalg.norm(np.diff(h, axis=0), axis=1) for h in H]; let = [.55, .72, .95, .62, .84, 1.02]
    for f in range(PULL + 1 - SPRING):
        fr.append([h.copy() for h in H])
        for sub in range(20):
            t = f / FPS + sub * dt
            if t < 3 / FPS: continue                                                    # the lock first
            for i, h in enumerate(H):
                pin = t < let[i] + 3 / FPS; v = (h - O[i]) * .9985; O[i] = h.copy(); h += v + A((0, -9.8, 0)) * dt * dt
                for it in range(14):
                    if pin: h[0] = O[i][0] if False else A((*ENDS[i // 2][i % 2], .135)) + (0, -.04, 0)
                    d = h[1:] - h[:-1]; l = np.linalg.norm(d, axis=1); c = d * ((l - seg[i]) / np.maximum(l, 1e-6) * .5)[:, None]; h[:-1] += c; h[1:] -= c
                    h[:, 0] = np.clip(h[:, 0], -1.30, 1.30)                     # they fall before their own door, not over its neighbours
                    h[:, 2] = np.clip(h[:, 2], .115 + .02 * (np.arange(len(h)) % 2), .75); lo = h[:, 1] < .045; h[lo, 1] = .045
                    if lo.any(): O[i][lo] = h[lo] - (h[lo] - O[i][lo]) * A((.25, 0, .25)); push = r.normal(size=(lo.sum(), 3)) * A((.0005, 0, .0005)); h[lo] += push; h[lo, 2] += np.where(h[lo, 2] < .16, .0010 * r.random(lo.sum()), 0)
    _sim = fr; return fr
def lie(): return simulate()[-1]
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
    for f in range(N - PULL):
        fr.append([(h.copy(), [FADE((h[k, 2] + h[k + 1, 2]) / 2) for k in range(len(h) - 1)]) for h in H])
        for sub in range(20):
            t = f + sub / 20
            for i, h in enumerate(H):
                w = (t - WHEN[i]) / LONG
                if w < 0:
                    if w > -.35: j = r.integers(len(h)); h[j] += r.normal(size=3) * .0009 * (1 + w / .35); h[:, 1] = np.maximum(h[:, 1], .045)             # it stirs before it goes
                    O[i] = h.copy(); continue
                v = (h - O[i]) * .990; O[i] = h.copy(); inn = h[:, 2] < .10; a = np.where(inn[:, None], (EYE(0) - h) * A((2., 2., 0)) + A((0, 0, -14.)), A((0, -5., -3.) if 1 else 0)); a[inn] += np.stack([-(h[inn, 1] - 1.6), h[inn, 0], 0 * h[inn, 0]], 1) * 9; h += v + a * dt * dt
                for it in range(16):
                    h[0] = way(P0[i], min(w, 1.), 0) if w < 1 else h[0] + A((0, 0, -.02))
                    d = h[1:] - h[:-1]; l = np.linalg.norm(d, axis=1); c = d * ((l - seg[i]) / np.maximum(l, 1e-6) * .5)[:, None]; h[:-1] += c; h[1:] -= c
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


def bow_key(d, turn, k=1.9, ax=(.46, -.40, .79)):
    """the great key, its bit toward the lock, its bow toward us and down to the right; d: how far out of the keyhole along its own line, turn: degrees"""
    import menus_mock as mm, kit
    ax = A(ax) / np.linalg.norm(ax); sd = np.cross(ax, (0, 1, 0)); sd /= np.linalg.norm(sd); up = np.cross(sd, ax); q = np.radians(turn); sd, up = sd * np.cos(q) + up * np.sin(q), up * np.cos(q) - sd * np.sin(q)
    def f(S, P):
        L = .27; got = []; keep = mm.put, mm.KT; mm.put = lambda S_, b_, name=None: got.append(b_); mm.KT = 0.
        try: mm.great_key(S, 0, 0, 0, None, L=L, ry=0)
        finally: mm.put, mm.KT = keep
        for m, kd, c1, c2, p, kw in got[0].parts:
            u, w, v = L * .58 - m.V[:, 0], m.V[:, 1], m.V[:, 2]; m.V = A((0, 1.305, .205)) + ax * (d - .045 * k) + ((u * k)[:, None] * ax + (v * k)[:, None] * up + (w * k)[:, None] * sd); m.F = m.F if np.dot(np.cross(ax, up), sd) * -1 > 0 else m.F[:, ::-1]; kw = dict(kw); S.add(P(m), kd, c1, c2, p, **kw)
    return f


def geo_mix(a, b, t): return '#%02x%02x%02x' % tuple(int(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t)) for i in (1, 3, 5))
def state(f):
    ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); q = dict()
    if f < SPRING:
        q['key'] = bow_key(1.15 * (1 - ease(f / 8.)) + .13 - .245 * ease((f - 8) / 3.5), 100 * ease((f - 12.) / 3.5))
    else:
        s = min(f, PULL) - SPRING; up = .055 * min(1, s / 1.) ; t = max(0, s - 2) / FPS; y = 1.30 - 4.9 * t * t; z = .16 + .55 * t
        floor = .15; yy = max(y, floor); bounce = 0 if y > floor else .10 * abs(np.sin((t - .485) * 9)) * np.exp(-(t - .485) * 7); tl = min(t / .485, 1)
        q['lock'] = dict(at=(.10 * tl, yy + bounce, min(z, .16 + .27) + .10 * tl), rot=(-70 * tl, 24 * tl), up=up); q['key'] = None
        q['chains'] = simulate()[s] if f < PULL else pulled()[f - PULL]
        if f >= PULL:                                                                    # the lock goes first: it skids to the sill, is off the floor, and tumbles in
            w = (f - PULL) / 17.; at0 = q['lock']['at']
            if w >= 1: q['lock'] = 'gone'
            else: a_ = way(at0, w, 0, .95); a_[1] = max(a_[1], .15) if a_[2] > .1 else a_[1]; q['lock'] = dict(at=tuple(a_), rot=(-70 - 420 * w ** 2.2, 24 + 330 * w ** 2.0), up=up, k=FADE(a_[2]))
            q['bits'] = splinters(f - PULL)
    v = min(1, max(0, f - FALL) / 14.); q['glow'] = 1.3 + 1.2 * v; q['seam'] = RC.mixc('#9ad0ff', 1 - .15 * v); m_ = float(ease((f - OPEN + 7) / 12.))      # the light behind it turns from the frost's to the swirl's before it opens, not at one stroke
    o_ = float(ease((f - OPEN + 1) / (SHUT - OPEN + 1.)) ** 1.15) if f >= OPEN else 0.; q['light'] = (geo_mix('#a8d4ff', SWIRL, m_), 1. - .35 * m_ + 1.1 * o_); q['air'] = geo_mix('#7ab0e8', SWIRL, m_); q['swirl'] = o_
    if f >= OPEN: q['open'] = o_
    return q
CAM = tc.Cam(cx=0., cz=9.75, E=1.55, HZ=520., FL=960., th=0., ph=0.)
def scene(f):
    import menus_mock as mm
    q_ = state(f); geo._pid[0] = 1; put(**q_); S = mm.church(CAM); o = SET['open']; S.moonl = None                    # whatever state() makes of its own is made before the count begins
    S.lamps = [l for l in S.lamps if not (abs(abs(l['p'][0]) - 1.06) < .1 and 1.2 < l['p'][1] < 1.6)]; S.glows = [q for q in S.glows if not (abs(q[0][0]) < 1.6 and q[0][1] > .8 and q[0][2] < RZ - 1.2 and q[0][1] < 2)]; S.gone = [(-1.6, 1.6, -.1, 2.2, RZ - 2.0, RZ - 1.25)]
    S.lamp((-1.5, 2.3, RZ - 3.2), '#ffc48a', 1.5, .10, 8, .42); S.lamp((1.7, .5, RZ - 1.9), '#ffb060', .6, .06, 6, .7); S.amb = (.013, .016, .026); S.expo, S.vig, S.focus = 1.42, .8, (0, .04)
    if o: S.lamp((0, 1.4, RZ - .5), SWIRL, 2.3 * o, .5, 8, .30); S.lamp((0, 2.1, RZ - .05), '#c9b8ff', 1.3 * o, .3, 9, .8); S.lamp((.4, 1.3, RZ + 2.6), '#b9a4ff', 2.0 * o, .3, 8, .8)
    return S
def frame(f, out, sc=1., win=(0, 0, 1600, 1000), spp=.5):
    S = scene(f); im = S.shot(sc, win, spp=spp); ids = {t: i for i, t in enumerate(S.tags)}; op = S.g['tag'] == ids.get('opens_great', -9); import cv2; a = 1 - cv2.GaussianBlur(op.astype(np.float32), (0, 0), .6); Image.fromarray((np.dstack([np.clip(im, 0, 1), a]) * 255 + .5).astype(np.uint8), 'RGBA').save(out)


WINDOW = (390, 130, 1210, 960); WIDE = (-400, -125, 2000, 1125)
def ship(f0, f1, sc=1.5, spp=.6):
    """the film for the game (scripts/great_door.gd): the first and the last picture whole, and of every frame the part round the door, its rim melting into them; the doorway clear -> assets/art/ui/setting_out/unlock"""
    import cv2; O = os.path.join(HERE, '../../../assets/art/ui/setting_out/unlock'); os.makedirs(O, exist_ok=True)
    for f in range(f0, f1):
        for nm, win in (('u_%02d' % f, WINDOW), *([('first', WIDE)] if f == 0 else []), *([('last', WIDE)] if f == N - 1 else [])):
            S = scene(f); im = S.shot(sc, win, spp=spp); ids = {t: i for i, t in enumerate(S.tags)}; op = S.g['tag'] == ids.get('opens_great', -9); al = 1 - cv2.GaussianBlur(op.astype(np.float32), (0, 0), .6)
            if win is WINDOW: h, w = al.shape; m = 46 * sc; y, x = np.mgrid[:h, :w]; d = np.minimum(np.minimum(x, w - 1 - x) / 1.7, np.minimum(y, h - 1 - y)) / m; e = np.clip(d, 0, 1); al = al * e * e * (3 - 2 * e)
            Image.fromarray((np.dstack([np.clip(im, 0, 1), al]) * 255 + .5).astype(np.uint8), 'RGBA').save(os.path.join(O, nm + '.webp'), quality=86, method=6, alpha_quality=95); print(nm, os.path.getsize(os.path.join(O, nm + '.webp')), flush=True)
    if f1 >= N: json.dump(dict(n=N, fps=FPS, box=[WINDOW[0], WINDOW[1], WINDOW[2] - WINDOW[0], WINDOW[3] - WINDOW[1]], swirl=[632, 232, 336, 572], spring=SPRING, fall=FALL, open=OPEN, wide=SHUT, pull=PULL), open(os.path.join(O, 'unlock.json'), 'w'))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'ship': ship(int(a[1]), int(a[2]), *(float(v) for v in a[3:5])); sys.exit()
    if a[0] == 'one': frame(int(a[1]), a[2], float(a[3]) if len(a) > 3 else 1.)
    else:
        os.makedirs(a[1], exist_ok=True); f0, f1 = (int(a[2]), int(a[3])) if len(a) > 3 else (0, N)
        for f in range(f0, f1): frame(f, os.path.join(a[1], 'f_%03d.png' % f), float(os.environ.get('SC', 1.))); print(f, flush=True)
