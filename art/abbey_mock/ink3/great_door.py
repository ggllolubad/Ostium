"""The great door in the middle of the church, able to open (Cole, 2026-12-30: it is endless mode's; "the shackles falling off, then the door opening", behind it a swirl, "because it's random where you're going").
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
ENDS = [((-.98, 2.36), (.98, .62)), ((.98, 2.36), (-.98, .62)), ((-1.0, 1.48), (1.0, 1.44))]


def links(P, seed=0):
    """a chain through these points, one link between each two (geo.chain, for a chain that hangs or lies as it likes)"""
    P = A(P, float); w = LINK * .34; q = np.linspace(0, 2 * np.pi, 15)[:-1]; r = rng(seed); out = []
    loop = np.stack([np.clip(np.cos(q) * 1.5, -1, 1) * (LINK / 2 - w * .4) + np.cos(q) * w * .4, np.sin(q) * w, 0 * q], 1)
    for k in range(len(P) - 1):
        c = (P[k] + P[k + 1]) / 2; d = P[k + 1] - P[k]; d /= max(np.linalg.norm(d), 1e-6); s = np.cross(d, (.13, .2, 1.)); s /= max(np.linalg.norm(s), 1e-6); s2 = np.cross(d, s); an = (k % 2) * np.pi / 2 + (r.random() - .5) * .5; u = s * np.cos(an) + s2 * np.sin(an); out.append(sweep(c + loop[:, :1] * d + loop[:, 1:2] * u, circle(6), TH, closed=True))
    return add(out)


def hung(k):
    a, b = ENDS[k]; a, b = A((*a, .125)), A((*b, .125)); sag = .045 + .02 * k; n = int(np.linalg.norm(b - a) * (1 + sag) / (LINK * .72)); t = np.linspace(0, 1, n + 1); P = a + (b - a) * t[:, None]; P[:, 1] -= sag * np.linalg.norm(b - a) * 4 * t * (1 - t); return P


def padlock(turned=0., up=0.):
    """the lock (body, shackle): the shackle springs `up` metres and swings aside when it is open"""
    body = rbox(.30, .27, .10, .03, (4, 4, 2), .003, 5); band = box(-.15, .15, -.012, .012, -.056, .056, .004); sh = tube([(-.09, .12, 0), (-.09, .22, 0), (0, .29, 0), (.09, .22, 0), (.09, .12, 0)], .022, 8, smooth=5)
    if up: sh.move(.09, up, 0).rot('y', min(1, up / .05) * 55).move(-.09, 0, 0)
    return add([body, band, sh])


SET = dict(open=0., lock=None, chains=None, key=None, bolts=True)
def door(S, R, o):
    """the stones take their tone from the number each part is given as it is made (geo._pid): the door's own parts are numbered apart, so that what is built after it keeps the same numbers whatever hangs, swings or is gone from it. Before this every frame of the film had its walls toned anew, and they flickered (Cole, 2026-12-30)"""
    was = geo._pid[0]; geo._pid[0] = 900000
    try: _door(S, R, o)
    finally: geo._pid[0] = was
def _door(S, R, o):
    F = RC.face_place(); P = lambda m: m.place(*F); th = SET['open']
    m = shell.dressing(o, .36, 77, .10, .22, .42, sill=False, joint=.012, bevel=.03); roughen(m, .008, 5, 4); S.add(P(m), 'stone', '#4a4c56', '#3a3c46', (.5, .4, .5))
    for s in (-1, 1):                                                                    # the two leaves, each on its hinge in the jamb
        B, I = [], []; hinge = lambda m, s=s: P(m.move(-s * .80, 0, .22).rot('y', -s * 97 * th).move(s * .80, 0, -.22)) if th else P(m)
        for k in range(4):
            a, b = s * (.006 + k * .2), s * (.196 + k * .2); x0, x1 = min(a, b), max(a, b); h = 2.95 - (max(abs(a), abs(b)) / .8) ** 1.7 * 1.12 + .05; q = box(x0 + .003, x1 - .003, .02, h, -.30, -.22, .010, (4, 14, 1), .006, k * 7 + s + 5, long='y'); up = np.clip((q.V[:, 1] - 1.2) / (h - 1.2), 0, 1); q.V[:, 1] += up * (3.00 - (np.clip(np.abs(q.V[:, 0]), 0, .8) / .8) ** 1.7 * 1.12 - h); B.append(q)      # its head cut to the arch
        for y in (.42, 1.30, 2.12):
            I.append(plate([(.02, -.045), (.60, -.045), (.70, -.09), (.77, 0), (.70, .09), (.60, .045), (.02, .045)], .016, .004).scale(s, 1, -1).move(0, y, -.20)); I += [ball(.020, .020, .014, 8).move(s * (.09 + .115 * k), y, -.198) for k in range(6)]
        S.add(hinge(add(B)), 'wood', '#2c2320', '#201c1e', (1, 0., .5, .1)); pr.iron(S, hinge(add(I)), .1, ('#42444e', '#3e3432'), .3)
    if th: S.add(P(box(-1.6, 1.6, -.02, 3.2, -1.16, -1.14)), 'plain', '#000000', tag='opens_great', ink=0, shadow=False); S.add(P(box(-1.0, 1.0, -.03, .012, -1.14, .02)), 'stone', '#3c3f48', '#2a2c34', (.5, .4, .5))
    else:
        S.add(P(box(-.9, .9, 0, 3.0, -.40, -.32)), 'plain', '#0a0c10', ink=0); S.add(P(add([box(-.0045, .0045, .03, 2.94, -.235, -.225), box(-.80, .80, .008, .022, -.235, -.225)])), 'emit', SET.get('seam', '#9ad0ff'), p=(SET.get('glow', 1.3),), shadow=False, ink=0)
    C = [links(p, k) for k, p in enumerate(SET['chains'] if SET['chains'] is not None else [hung(k) for k in range(3)])]
    for e in [q for ab in ENDS for q in ab] if SET['bolts'] else []: C += [lathe([(.052, 0), (.055, .012), (.030, .020), (.018, .03)], 12).rot('x', 90).move(*e, .098), tube([(e[0] + np.cos(q) * .042, e[1] + np.sin(q) * .042, .135) for q in np.linspace(0, 6.28, 13)[:-1]], .011, 6, closed=True)]
    if C: pr.iron(S, P(add(C)), .12, ('#5a5c66', '#54392c'), .4, ink=.75)
    L = SET['lock'] or dict(at=(0, 1.30, .16), rot=(0, 0), up=0.)
    if L != 'gone':
        g = lambda m: P(m.rot('x', L['rot'][0]).rot('z', L['rot'][1]).move(*L['at'])); pr.iron(S, g(padlock(0, L['up'])), .1, ('#565862', '#4e3828'), .5); S.add(g(add([lathe([(.016, 0), (.016, .004), (.0001, .004)], 10).rot('x', 90).move(0, .01, .052), box(-.006, .006, -.038, .01, .050, .055, .001)])), 'plain', '#060506')
    if SET['key']: SET['key'](S, P)
    frost(S, P, th)


def frost(S, P, th):
    rr = rng(77); fr, ic = [], []
    for k in range(150):
        an = rr.random() * np.pi; d = .80 + abs(rr.normal()) * .13; q = A((-np.cos(an) * d, max(.03, np.sin(an) * 2.9 * (.62 + .4 * d))))
        if rr.random() < .42: q = A(((rr.random() - .5) * 2.1, .02 + abs(rr.normal()) * .16))
        g = .105 if abs(q[0]) > .80 or q[1] > 2.7 else -.205; l = .04 + .075 * rr.random(); a0 = rr.random() * 6.28; F_ = []
        for j in range(3 + int(rr.integers(3))): a = a0 + (j - 2) * .38; e = q + A((np.cos(a), np.sin(a))) * l * (.6 + .5 * rr.random()); nx = A((-np.sin(a), np.cos(a))) * l * .10; m = (q + e) / 2; F_.append(Mesh([(*q, g), (*(m + nx), g + .012), (*e, g + .003), (*(m - nx), g + .012)], [[0, 1, 2], [0, 2, 3]], crease=-1))
        if g > 0 or not th: fr += F_                                                     # what grew on the leaves has cracked off
    fm = add(fr); fm.one(); S.add(P(fm), 'sheet', '#7e98b4', '#5f7c9e', (0, 0, 0, .7), shine=.6, ink=.45)
    for k in range(15): x = (k / 14 - .5) * 1.5; yt = 2.95 - (abs(x) / .8) ** 1.7 * 1.12; l = .08 + .26 * rr.random() ** 2; ic.append(lathe([(.0001, -l), (.007, -l * .6), (.018, 0), (.0001, .01)], 7).move(x, yt, -.05 + .05 * rr.random()))
    S.add(P(add(ic)), 'glass', '#b0cce4', p=(.14,), shine=.9, ink=.7)
    S.add(grid(lambda u, v: ((u - .5) * 2.7, .006 + .022 * np.sin(np.pi * u) * np.sin(np.pi * v) * (1 + .7 * noise(np.stack([u * 14, v * 9, 0 * u], -1), 2)) - .012 * ((2 * u - 1) ** 2 + (2 * v - 1) ** 2 > .72 + .3 * noise(np.stack([u * 6, v * 5, 0 * u + 3], -1), 5)) * 2, RZ - .95 + v * 1.0), 44, 26), 'sheet', '#74889e', '#566f8c', (0, 0, 0, .7), shine=.5, ink=.35)
    k = add([plate([(-.15, 0), (-.07, .055), (0, .07), (.07, .055), (.15, 0), (.07, -.055), (0, -.07), (-.07, -.055)], .02, .006).scale(1, 1, -1).move(0, 3.13, .118), ball(.032, .032, .02, 12).move(0, 3.13, .118)]); S.add(P(k), 'stone', '#787c88', '#565a66', (.2, .4, 0))
    c, u = SET.get('light', ('#a8d4ff', 1.)); S.lamp((0, .35, RZ - .35), c, .55 * u, .12, 4, .7); S.lamp((0, 2.2, RZ - .45), c, .28 * u, .12, 3, .7); S.glows.append(((0, 1.35, RZ - .3), .8, '#7ab0e8', .06))


SWIRL = '#8f7dff'
def put(**k): SET.update(dict(open=0., lock=None, chains=None, key=None, bolts=True, light=('#a8d4ff', 1.), glow=1.3, seam='#9ad0ff')); SET.update(k); RC.sealed_door = door
def opened(**k): put(**{**dict(open=1., lock='gone', chains=lie(), light=(SWIRL, 1.6)), **k})


# ================================================================== the unlocking
FPS = 12; KEY, SPRING, FALL, OPEN = 0, 17, 22, 40; N = 66          # the key comes and turns; the lock springs and drops; the chains fall; the leaves open
_sim = None
def simulate():
    """six half chains: let go in the middle when the lock springs, they swing down on their rings; the rings' pins give one after another and they pile up on the step"""
    global _sim
    if _sim: return _sim
    H, L0 = [], []
    for k in range(3): P = hung(k); m = len(P) // 2; H += [P[:m + 1].copy(), P[m:][::-1].copy()]
    O = [h.copy() for h in H]; r = rng(3); fr = []; dt = 1 / (FPS * 20); seg = [np.linalg.norm(np.diff(h, axis=0), axis=1) for h in H]; let = [.55, .72, .95, .62, .84, 1.02]
    for f in range(N - SPRING):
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


def state(f):
    ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); q = dict()
    if f < SPRING:
        q['key'] = bow_key(1.15 * (1 - ease(f / 8.)) + .13 - .245 * ease((f - 8) / 3.5), 100 * ease((f - 12.) / 3.5))
    else:
        s = f - SPRING; up = .055 * min(1, s / 1.) ; t = max(0, s - 2) / FPS; y = 1.30 - 4.9 * t * t; z = .16 + .55 * t
        floor = .15; yy = max(y, floor); bounce = 0 if y > floor else .10 * abs(np.sin((t - .485) * 9)) * np.exp(-(t - .485) * 7); tl = min(t / .485, 1)
        q['lock'] = dict(at=(.10 * tl, yy + bounce, min(z, .16 + .27) + .10 * tl), rot=(-70 * tl, 24 * tl), up=up); q['key'] = None
        q['chains'] = simulate()[min(s, N - SPRING - 1)]
    if f >= OPEN: q['open'] = float(ease((f - OPEN + 1) / (N - OPEN - 1.)) ** 1.15); q['light'] = (SWIRL, .3 + 1.5 * q['open'])
    elif f >= FALL: v = min(1, (f - FALL) / 14.); q['glow'] = 1.3 + 1.2 * v; q['seam'] = RC.mixc('#9ad0ff', 1 - .15 * v)
    return q
CAM = tc.Cam(cx=0., cz=9.75, E=1.55, HZ=520., FL=960., th=0., ph=0.)
def scene(f):
    import menus_mock as mm
    geo._pid[0] = 1; put(**state(f)); S = mm.church(CAM); o = SET['open']; S.moonl = None
    S.lamps = [l for l in S.lamps if not (abs(abs(l['p'][0]) - 1.06) < .1 and 1.2 < l['p'][1] < 1.6)]; S.glows = [q for q in S.glows if not (abs(q[0][0]) < 1.6 and q[0][1] > .8 and q[0][2] < RZ - 1.2 and q[0][1] < 2)]; S.gone = [(-1.6, 1.6, -.1, 2.2, RZ - 2.0, RZ - 1.25)]
    S.lamp((-1.5, 2.3, RZ - 3.2), '#ffc48a', 1.5, .10, 8, .42); S.lamp((1.7, .5, RZ - 1.9), '#ffb060', .6, .06, 6, .7); S.amb = (.013, .016, .026); S.expo, S.vig, S.focus = 1.42, .8, (0, .04)
    if o: S.lamp((0, 1.4, RZ - .5), SWIRL, 2.3 * o, .5, 8, .30)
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
            if win is WINDOW: h, w = al.shape; m = 46 * sc; y, x = np.mgrid[:h, :w]; d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / m; e = np.clip(d, 0, 1); al = al * e * e * (3 - 2 * e)
            Image.fromarray((np.dstack([np.clip(im, 0, 1), al]) * 255 + .5).astype(np.uint8), 'RGBA').save(os.path.join(O, nm + '.webp'), quality=86, method=6, alpha_quality=95); print(nm, os.path.getsize(os.path.join(O, nm + '.webp')), flush=True)
    if f1 >= N: json.dump(dict(n=N, fps=FPS, box=[WINDOW[0], WINDOW[1], WINDOW[2] - WINDOW[0], WINDOW[3] - WINDOW[1]], swirl=[632, 232, 336, 572], spring=SPRING, fall=FALL, open=OPEN), open(os.path.join(O, 'unlock.json'), 'w'))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'ship': ship(int(a[1]), int(a[2]), *(float(v) for v in a[3:5])); sys.exit()
    if a[0] == 'one': frame(int(a[1]), a[2], float(a[3]) if len(a) > 3 else 1.)
    else:
        os.makedirs(a[1], exist_ok=True); f0, f1 = (int(a[2]), int(a[3])) if len(a) > 3 else (0, N)
        for f in range(f0, f1): frame(f, os.path.join(a[1], 'f_%03d.png' % f), float(os.environ.get('SC', 1.))); print(f, flush=True)
