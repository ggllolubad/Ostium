"""The low stone table in the church's nave where the slain rulers' things lie (Cole, 2026-12-24, 15:40: "clearly too large to be read as an altar"): fifteen sunk places in the
order of the doors, nine behind and six before, the sealed door among the six. Never call it an altar in anything a player reads. First drawn in art/process/handover/trophies_src.
room_church.py builds it into the nave (`shrine`); this script draws the rest of what the game lays on it (scripts/shrine_view.gd reads the same numbers from shrine.json):
    python3 shrine.py numbers            shrine.json: the plane of the top, the places, the cameras (needs no drawing)
    python3 shrine.py church [sc]        what lies in the places as seen from the church: things, outlines, lit candles, dark signs, rings (after  bake.py church)
    python3 shrine.py mid|top [sc]       the same from half way and from over the table; top also writes table.webp
    python3 shrine.py near <world> [sc]  one place near, with paper tags on its three things
    python3 shrine.py move i0 i1 | flow  the camera's way from the church to the table (scripts/table_move.gd)
    python3 shrine.py turn <ruler>...    each thing from 24 sides, to be turned in the hand
    python3 shrine.py draft church|top|near:<world> out.jpg [sc] [full] [lit]    a quick look at the solids, nothing written
    then  python3 table_imports.py church   for the .import files
Every one of them is a job for GitHub: render 'cmd shr_top python3 art/abbey_mock/ink3/shrine.py top'"""
import json, os, sys
import numpy as np, cv2
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..')); sys.path[:0] = [HERE, os.path.join(ROOT, 'tools/art/items3d')]
from geo import *
import geo, shell, render, props as pr, table_cam as tc, table_kit as tk
A = np.array; OUT = os.path.join(ROOT, 'assets/art/hub/tables/church')
PAL = ('#7d7a76', '#5f5c59')
W, D, Z0, H0, SL = 2.84, 1.40, 6.0, .34, np.radians(12)      # wide, deep along the slope, where its near edge stands, how high that is, how far the top leans
SN, CS = np.sin(SL), np.cos(SL); SILL, HEAD, SIDE = .125, .035, .034; DEEP = .046      # the sill before each opening, the stone behind and beside it, how deep the cloth lies
on = lambda x, v, t=0.0: A((x, H0 + v * SN - t * CS, Z0 + v * CS + t * SN))      # a place on the top: x across, v up the slope, t down into the stone
flat = lambda m: m.place(on(0, 0), (1, 0, 0), (0, SN, CS), (0, -CS, SN))
def rc(): import room_church; return room_church
def rows(): R = rc(); return [w for w, _ in R.UPPER], [w for w, _ in R.LOWER]


def tiles():
    """world -> (middle x, near edge v, width, depth)"""
    up, low = rows(); o = {}; a = (W - .14) / 9; v1, v2, v3 = .06, .735, D - .055; b = .385; c = W - .14 - 6 * b
    for i, w in enumerate(up): o[w] = (-W / 2 + .07 + (i + .5) * a, v2, a, v3 - v2)
    for i, w in enumerate(low): o[w] = ((-W / 2 + .07 + (i + .5) * b) if i < 3 else (c / 2 + (i - 2.5) * b), v1, b, v2 - v1)
    o['sealed'] = (0.0, v1, c, v2 - v1); return o


CLOTH = {'far': ('#93302a', '#5e1d1a'), 'top': ('#451a18', '#2c100e')}      # from the church it lies in the dark: the same red needs more there
GRAIN = dict(drowned=(.30, .10, .5), rime=(0, .05, .7), baths=(0, .16, .3), pits=(.45, .30, .5), pyre=(.10, .02, .3), spire=(.25, .06, .6), barrow=(.55, .20, .6), silence=(0, .02, .2), coast=(.15, .34, .5), hive=(.05, .12, .7), sky=(.10, .05, .5), mire=(.40, .22, .6), garden=(.20, .14, .6))
def calm(c, k=.36):
    q = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; g = .3 * q[0] + .55 * q[1] + .15 * q[2]; return '#%02x%02x%02x' % tuple(int(v * (1 - k) + g * f * k) for v, f in zip(q, (1.04, 1.0, .94)))
def shade_of(a, b, k): f = lambda c: A([int(c[i:i + 2], 16) for i in (1, 3, 5)]); return '#%02x%02x%02x' % tuple(int(v) for v in f(a) * (1 - k) + f(b) * k)
def cloth_at(u): return tuple(shade_of(a, b, u) for a, b in zip(CLOTH['far'], CLOTH['top']))


def hole(q, kind, k=1.0): x, v, w, d = q; return shell.arch(w - 2 * SIDE * k, d - (SILL + HEAD) * k, kind, 14, x, v + SILL * k)
def shape(w): return rc().SHAPE.get(w, 'segment')


def place_tile(S, w, q, put, k=1.0, cloth=CLOTH['top'], cloth_t=.050):
    """one place: a frame of its door's stone with an opening of its door's shape, red cloth sunk in it, its door's sign on the sill"""
    RC = rc(); x, v, a, d = q; st = tuple(calm(c) for c in (RC.STONE[w] if w in RC.STONE else ('#4a4c56', '#3a3c46'))); h = hole(q, shape(w), k); r_ = [(x - a / 2 + .0025, v + .0025), (x + a / 2 - .0025, v + .0025), (x + a / 2 - .0025, v + d - .0025), (x - a / 2 + .0025, v + d - .0025)]
    S.add(put(roughen(plate(r_, .10 * k, .004 * k, [h]), .0012 * k, 14 / k, int(abs(x) * 70 / k) + int(abs(v) * 9))), *(('wood', *st, (1.4, .2, .4, .1)) if w == 'fleet' else (('iron', *st, (.16, 16, .2)) if w == 'foundry' else ('stone', *st, GRAIN.get(w, (.2, .1, .5))))), tag='cell_' + w)
    if w == 'sealed':
        n = 7; e = a - 2 * SIDE * k; B = [box(x - e / 2 + i * e / n + .001, x - e / 2 + (i + 1) * e / n - .001, v + (SILL - .01) * k, v + d - HEAD * k, .045 * k, .06 * k, .003 * k) for i in range(n)]; pr.wood(S, put(add(B)), ('#2c2320', '#201c1e'), .5); y0, y1 = v + (SILL + .05) * k, v + d - .16 * k
        pr.iron(S, put(add([chain((x - e * .44, p, .036 * k), (x + e * .44, q_, .036 * k), .040 * k, .0050 * k, 0, i) for i, (p, q_) in enumerate(((y0, y1), (y1, y0)))] + [rbox(.075 * k, .075 * k, .03 * k, .008 * k).move(x, (y0 + y1) / 2, .030 * k)])), .15); return
    m = tk.sheet(tk.ragged([(px, -py) for px, py in h], .03 * k, .0006, 5), 0, .003 * k, lambda p, r: .0016 * k * (1 + geo.fbm(np.stack([p * 9 / k, r * 11 / k, 0 * p], -1), 41, 2)), .022 * k, 5); V = m.V.copy(); m.V = np.stack([V[:, 0], -V[:, 2], cloth_t * k - V[:, 1]], 1); S.add(put(m), 'cloth', *cloth, (0, 560, .2, .05), shine=.03, tag='cloth_' + w)
    S.add(put(add([plate(A(p, float) * .033 * k, .007 * k, .002 * k) for p in RC.EMB[w]]).move(x, v + .080 * k, -.004 * k)), 'plain', RC.mixc(RC.GLOW[w], .72), None, ink=.6, tag='sign_' + w)      # lit as at an open door; the game darkens it at one still shut


def body(S):
    z1 = Z0 + D * CS; back = H0 + D * SN; e = W / 2 - .035
    step = box(-e, e, 0, .10, Z0 - .10, z1 + .06, .022, (46, 2, 24), .006, 3)      # the step, hollowed by the knees of those who came here
    step.V[:, 1] -= .022 * sum(np.exp(-((step.V[:, 0] - q) / .17) ** 2 - ((step.V[:, 2] - Z0 + .05) / .06) ** 2) for q in (-1.02, -.40, .36, .98)) * (step.V[:, 1] > .06); S.add(step, 'stone', *PAL, (.2, .5, .5))
    core = plate([(Z0 + .07, .09), (z1 - .06, .09), (z1 - .06, back - .10), (Z0 + .07, H0 - .085)], W - .16, .008); V = core.V.copy(); core.V = np.stack([V[:, 2] - (W - .16) / 2, V[:, 1], V[:, 0]], 1); core.F = core.F[:, ::-1]; S.add(core, 'stone', *PAL, (.2, .5, .5))
    rim = plate([(-W / 2, 0), (W / 2, 0), (W / 2, D), (-W / 2, D)], .105, .012, [[(-W / 2 + .07, .06), (W / 2 - .07, .06), (W / 2 - .07, D - .055), (-W / 2 + .07, D - .055)]]); S.add(flat(roughen(rim, .003, 7, 4)), 'stone', '#8a8681', '#6d6a66', (.2, .4, .4), tag='rim')
    S.add(flat(box(-W / 2 + .03, W / 2 - .03, .03, D - .03, .10, .115, .002)), 'stone', *PAL)
    y0, y1 = .115, H0 - .115; n = 15; e = (W - .30) / n; A_ = [shell.arch(e * .66, (y1 - y0) * .86, 'pointed', 10, -W / 2 + .15 + (i + .5) * e, y0 + .008) for i in range(n)]      # the front: a row of small blind arches, one for each door
    f = plate([(-W / 2 + .06, y0 - .02), (W / 2 - .06, y0 - .02), (W / 2 - .06, y1 + .012), (-W / 2 + .06, y1 + .012)], .035, .003, A_); S.add(f.move(0, 0, Z0 + .040), 'stone', *PAL, (.2, .4, .5), tag='front')


def candle_at(w): x, v, a, d = tiles()[w]; return (x, .030) if v < .5 else (x, D - .0275)      # under the middle of its own stone, below its sign; behind: over the point of its arch
def stub(S, c, lit, k=1.2, up=0.0, tag=''):
    """one world's candle, short and used. up: how far it is drawn upright in a picture seen from above (1), where the eye would see it lean out"""
    import kit
    b = kit.B(); x, y, z = c[0], c[1] - .004, c[2]; r = .017; b.iron(lathe([(.0001, 0), (.030, 0), (.036, .006), (.031, .005), (.0001, .003)], 20).move(x, y, z), .2); b.wax(lathe([(r * 1.1, 0), (r, .006), (r * .94, .042), (r * .5, .045), (.0001, .042)], 18).move(x, y, z), '#cdbb8c', .045, .5 if lit else 0)
    if lit: b.flame((x, y + .044, z), .050, 1.2); b.lights = []; S.lamp((x, y + (.044 + .066) * k, z - .02), '#ffb45c', .12 * k, .03, 5, 1.6); S.glows.append(((x, y + .06 * k, z), .15 * k, '#ffae58', .5))
    else: b.dark(tube([(x, y + .042, z), (x + .006, y + .056, z + .002)], .0019, 5))
    b.wax(add([tube(smooth_path([(x + r * .8, y + .043, z - r * .5), (x + r * 1.05, y + .034, z - r * .62), (x + r * 1.10, y + .012, z - r * .66)], 4), .0042, 6), ball(.0060, .0070, .0050, 9).move(x + r * 1.10, y + .010, z - r * .66)]), '#cdbb8c', .045, 0)
    for m, *_ in b.parts: m.V = (m.V - (x, y, z)) * k + (x, y, z)
    if up:
        C = getattr(S, 'over', S.cam); x0 = float(C.stage(A((x, y, z)))[0])
        for m, *_ in b.parts:
            was = m.V[:, 0].copy(); want = x0 + C.stage(A((x, y, z)) + (m.V - (x, y, z)) * (1, 0, 1))[:, 0] - x0
            for _ in range(4): m.V[:, 0] -= (C.stage(m.V)[:, 0] - want) / C.scale(m.V)
            m.V[:, 0] = was + (m.V[:, 0] - was) * up
    for m, kind, c1, c2, p, kk in b.parts: S.add(m, kind, c1, c2, p, **dict(kk, tag=tag))


def shrine(S, u=0.0, lit=False):
    """the table, empty: u 0 as the church sees it, 1 from over it"""
    body(S)
    for w, q in tiles().items():
        place_tile(S, w, q, flat, 1.0, cloth_at(u))
        if w != 'sealed': stub(S, on(*candle_at(w)), lit, up=u, tag='candle_' + w)


# ------------------------------------------------------------------ the cameras and the light
def room_cam():      # room_church.build's own
    return dict(cx=-0.05, cz=2.5, E=1.65, HZ=600.0, FL=780.0, th=float(0.045 * np.sin(0.6)), ph=0.0)
_p, _d = .94, 2.92
TOPCAM = dict(cx=0.0, cz=float(Z0 + D / 2 * CS + .02 - _d * np.cos(_p)), E=float(H0 + D / 2 * SN + _d * np.sin(_p)), HZ=430.0, FL=1380.0, th=0.0, ph=_p)
TOPL = dict(lamps=[[[-.6, 2.7, 6.9], '#ffc48c', 3.3, .08, .55], [[.7, 2.5, 5.0], '#ffd2a0', .9, .15, .30], [[2.4, 2.4, 8.4], '#8fa4d4', .5, .3, .2]], amb=(.034, .036, .046), expo=1.45, vig=.80, focus=(0, .02 - .07 * 5 / 3))
WIDE = (-400, -125, 2000, 1125); GAME = (-160, -100, 1760, 1100)
def way(t): return tc.between(tc.Cam(**room_cam()), tc.Cam(**TOPCAM), t)


def ways_worn(S):
    for s in (-1, 1): S.stains += [(s * (2.25 + .15 * np.sin(i)), 0, 4.4 + .75 * i, .50, .46, '#94897a') for i in range(12)]      # the way everybody goes: left and right of it, worn pale


def nave(t, lit=False, things=None):
    """the church on the way to the table: its own lights go down as the table's come up. At the end only what can be seen from there is built"""
    RC = rc(); u = float(tc.ease(t)); cam = way(t); keep = RC.Scene
    if t >= 1:
        S = tc.TableScene(cam, 1111); S.over = tc.Cam(**TOPCAM); RC.floor_(S, rng(3)); RC.piers(S, rng(3)); S.lamps, S.glows = [], []; ways_worn(S)
        shrine(S, 1.0, lit); n0 = 0; S.moonl = None
    else:
        class Sc(tc.TableScene):
            def __init__(s, c, seed=1): super().__init__(cam, seed); s.over = tc.Cam(**TOPCAM); s.up = u; s.lit = lit
        RC.Scene = Sc
        try: S = RC.build()
        finally: RC.Scene = keep
        n0 = len(S.lamps); S.moonl['k'] *= (1 - u); S.moonl['haze'] *= (1 - u)
        own = [i for i, l in enumerate(S.lamps) if l['n'] == 5 and abs(l['fall'] - 1.6) < 1e-6]      # the candles on the table keep their light
        for i, l in enumerate(S.lamps): l['k'] *= 1 if i in own else (1 - u)
    if things: things(S, u)
    for p, c, k, r, f in TOPL['lamps']: S.lamp(p, c, k * max(u, 1e-3), r, 8, f)
    mix = lambda a, b: a * (1 - u) + b * u; S.expo, S.vig = mix(1.25, TOPL['expo']), mix(.72, TOPL['vig']); S.focus = (0.0, mix(-.02, TOPL['focus'][1])); S.amb = tuple(mix(a, b) for a, b in zip((.0045, .006, .013), TOPL['amb']))
    def fin(c, S=S): p = render.Scene.finish(S, c); return p if u >= 1 else (RC.deepen(p.copy()) * (1 - u) + p * u if u > 0 else RC.deepen(p))
    S.finish = fin; return S


def shot(S, sc, win, spp=1.0): return (np.clip(S.shot(sc, win, spp=spp), 0, 1) * 255 + .5).astype(np.uint8)


# ------------------------------------------------------------------ what lies in the places
def rulers_of(w): return [c['ruler'] for c in json.load(open(os.path.join(ROOT, 'data/commissions.json')))[w]]
def models():
    import kit, shoot, rulers
    return kit, shoot


class Bare:
    """a scene that only collects what would be put in it"""
    def __init__(s, cam): s.V = []; s.cam = cam; s.obj = []
    def add(s, m, *a, **k): s.V.append(m.V); s.obj.append(0)
    def lamp(s, *a, **k): pass


def pts_of(cam, id, c, y, m, tilt=0.0):
    kit, shoot = models(); B = Bare(cam); shoot.lay(B, id, c, y, m, tilt=tilt, skip=list(shoot.parts(id)[1].nofit)); V = np.concatenate(B.V); return V[::max(1, len(V) // 6000)]


SPOT = ((0, .66), (-.26, .25), (.26, .25))      # of an opening: the first ruler's thing behind in the arch, the two others before it
def lie(cam, w, i):
    """where a ruler's thing lies on the real table, made small enough to lie wholly on its own cloth and to be seen wholly inside its opening: (id, floor point, height, size)"""
    import shapely.geometry as sg, shapely
    q = tiles()[w]; x, v, a, d = q; wd, h = a - 2 * SIDE, d - SILL - HEAD; px, py = SPOT[i]; x, v = x + px * wd, v + SILL + (py - .10) * h; id = 'rx_' + rulers_of(w)[i]; H = hole(q, shape(w)); inn = sg.Polygon(H).buffer(-.004); see = sg.Polygon(cam.stage(A([on(*p) for p in H]))).buffer(-2.0); m = wd * (.80 if i == 0 else .60); mx, mv = q[0], q[1] + SILL + h * .5; ux = uv = 0.0
    for n in range(40):
        c = on(x + ux, v + .10 * wd + uv, DEEP); y = on(x, v + uv - m * .22, .040)[1]; V = pts_of(cam, id, (c[0], 0, c[2]), y, m, -12); f = A([V[:, 0], (V[:, 1] - H0) * SN + (V[:, 2] - Z0) * CS]).T; s = cam.stage(V); o1 = ~shapely.contains_xy(inn, f[:, 0], f[:, 1]); o2 = ~shapely.contains_xy(see, s[:, 0], s[:, 1])
        if not o1.any() and not o2.any(): break
        out = f[o1 | o2].mean(0); ux += float(np.clip((mx - out[0]) * .05, -.004, .004)); uv += float(np.clip((mv - out[1]) * .05, -.004, .004)); m *= .985
    return id, (c[0], 0, c[2]), y, m


def lay_real(S, cam, i, spots=None):
    kit, shoot = models()
    for w in tiles():
        if w == 'sealed': continue
        id, c, y, m = lie(cam, w, i); n = len(S.obj); shoot.lay(S, id, c, y, m, tilt=-12, skip=list(shoot.parts(id)[1].nofit)); S.stains.append((c[0], y, c[2], m * .36, .55, '#140505')); S.obj[n:] = [(*o[:5], o[5] * .32, o[6], o[7]) for o in S.obj[n:]]; S.own = getattr(S, 'own', []) + list(range(n, len(S.obj))); print('  lies', w, i, id, round(m, 3), flush=True)


# ---- small pictures of things, drawn large and laid in: at their own size the pen would make blots of them
LF = dict(lamps=[[[-.9, 1.7, -1.0], '#ffe6cc', 2.1, .08, .35], [[1.0, 1.6, -1.2], '#e8ecf4', .9, .1, .35]], amb=[.05, .05, .058], expo=1.5, vig=0.0, focus=[0, 0]); CUT = {}
FAR = dict(cx=0.0, cz=-3.0, E=1.65, HZ=500.0, FL=1500.0, th=0.0, ph=.41); HIGH = dict(cx=0.0, cz=-1.155, E=2.6, HZ=500.0, FL=1500.0, th=0.0, ph=1.06)
def cut(cam, light, id, at, y, m, px=2.0):
    kit, shoot = models(); im, sh, w = shoot.quiet(shoot.shoot, dict(camera=cam, light=light), id, dict(at=list(at), y=y, m=m, ground=['plain', '#4a3c2a', None, [0, 0, 0]]), px); return Image.fromarray(im), (at[0] + w['o'][0], at[1] + w['o'][1]), w['w']
def shape_of(id, cam):
    k = (id, cam['ph'])
    if k not in CUT: q, _, _ = cut(cam, LF, id, (800, 640), 0, .60, 1.6); CUT[k] = q.crop(q.getbbox())
    return CUT[k]


def cloth_mask(S): tg = A([str(t).startswith('cloth_') for t in S.tags]); o = np.asarray(S.g['oid']); return (o >= 0) & tg[S.ot[np.maximum(o, 0)]]
def tag_mask(S, name): o = np.asarray(S.g['oid']); return (o >= 0) & (S.ot[np.maximum(o, 0)] == (S.tags.index(name) if name in S.tags else -1))
def size_in(S, q, p, size, tall, sc): a = S.stage(A(p)); k = S.cam['FL'] / S.toC(A(p))[2] * size / max(q.width, q.height * tall) * sc; return a, max(2, round(q.width * k)), max(2, round(q.height * k))


def lay_dust(S, im, win, sc, id, p, size, camf, tall, faint):
    """the empty place: the shape of what is missing, on the cloth and never on the stone round it"""
    cl = S.clothm; q = shape_of(id, camf)
    for _ in range(12):      # smaller until it lies in the cloth
        a, w, h = size_in(S, q, p, size, tall, sc); X, Y = round((a[0] - win[0]) * sc - w / 2), round((a[1] - win[1]) * sc - h + 2 * sc); m = np.asarray(q.resize((w, h), Image.LANCZOS), np.float32)[..., 3] / 255; c = cl[Y:Y + h, X:X + w]
        if c.shape == m.shape and ((m > .5) & ~c).sum() < .012 * (m > .5).sum(): break
        size *= .95
    m = np.pad(m, 4); hh, ww = m.shape; box_ = cl[Y - 4:Y - 4 + hh, X - 4:X - 4 + ww].astype(np.float32); m = m * cv2.erode(box_, np.ones((3, 3), np.uint8)); rim = np.clip(cv2.dilate(m, np.ones((3, 3), np.uint8)) - cv2.erode(m, np.ones((3, 3), np.uint8)), 0, 1); im.paste((196, 180, 152), (X - 4, Y - 4), Image.fromarray(np.clip((rim * .55 + m * .16) * faint * 255, 0, 255).astype(np.uint8)))


def lay_small(S, im, win, sc, id, p, size, camf, tall, bright):
    q = shape_of(id, camf); a, w, h = size_in(S, q, p, size, tall, sc); X, Y = (a[0] - win[0]) * sc - w / 2, (a[1] - win[1]) * sc - h + 2 * sc
    e = np.asarray(q.resize((w, h), Image.LANCZOS), np.float32).copy(); l = np.asarray(im.crop((int(X - w * .3), int(Y), int(X + w * 1.3), int(Y + h * 1.2))), np.float32).mean(); e[..., :3] = np.clip(e[..., :3] * np.clip(.80 + l / 170, .95, 1.45) * bright, 0, 255)
    g = cv2.GaussianBlur(e[..., 3], (0, 0), max(.6, w * .02)); rim = np.clip(cv2.Sobel(g, cv2.CV_32F, 0, 1) / 160 - cv2.Sobel(g, cv2.CV_32F, 1, 0) / 260, 0, 1)[..., None]; e[..., :3] = np.clip(e[..., :3] + rim * A((92, 62, 30)), 0, 255)      # a warm edge from the candles
    s_ = Image.new('L', im.size, 0); from PIL import ImageDraw; ImageDraw.Draw(s_).ellipse((X + w * .02, Y + h - 3 * sc, X + w * .98, Y + h + 2 * sc), fill=170); im.paste((6, 4, 4), (0, 0), s_.filter(ImageFilter.GaussianBlur(1.4 * sc))); q = Image.fromarray(e.astype(np.uint8)); im.paste(q, (round(X), round(Y)), q); S.smask[max(0, round(Y)):round(Y) + h, max(0, round(X)):round(X) + w] |= np.asarray(q)[..., 3] > 60


def far_spot(w, i):
    """from the church the sill hides the near strip of the cloth: the things lie behind it"""
    x, v, a, d = tiles()[w]; wd, h = a - 2 * SIDE, d - SILL - HEAD; return tuple(on(x + SPOT[i][0] * wd, v + SILL + (.115 if i else .60 * h), DEEP)), wd * (.80 if i == 0 else .60) * .84


# ------------------------------------------------------------------ from whole pictures to the pieces the game lays down
def sheet_of(P, f, q=92, width=2048):
    """packs {name: rgba} into one picture and says where each lies"""
    ks = sorted(P, key=lambda k: -P[k].shape[0]); x = y = row = 0; o = {}; wmax = max([width] + [P[k].shape[1] + 8 for k in ks])
    for k in ks:
        h, w = P[k].shape[:2]
        if x + w + 4 > wmax: x, y, row = 0, y + row + 4, 0
        o[k] = [x + 2, y + 2, w, h]; x += w + 4; row = max(row, h)
    im = np.zeros(((y + row + 7) // 4 * 4, (wmax + 3) // 4 * 4, 4), np.uint8)
    for k in ks: a, b, w, h = o[k]; im[b:b + h, a:a + w] = P[k]
    Image.fromarray(im).save(f, quality=q, method=6, exact=True); return o


def piece(E, X, zone, sc, soft=2.2, thr=9, grow=3.0, own=None, cloth=None):
    """what differs between two pictures inside a zone: the second one's own points, its edge soft. own, cloth: only what belongs to the thing: itself, and the shadow round it on the cloth (the stone
    about it is lit a shade otherwise in every picture)"""
    d = np.abs(X.astype(np.int16) - E.astype(np.int16)).max(-1).astype(np.float32); m = (cv2.GaussianBlur(d, (0, 0), .8 * sc) > thr) & zone
    if own is not None:
        m = (m & cloth) | (own & zone); n, lb = cv2.connectedComponents(cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8))); hit = np.zeros(n, bool); hit[np.unique(lb[own & zone])] = True; hit[0] = False; m &= hit[lb]
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); r = max(1, int(grow * sc)) * 2 + 1; m = cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((r, r), np.uint8)), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r)))
    if not m.any(): return None
    al = np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), soft * sc * .5) * 1.0, 0, 1) * cv2.GaussianBlur(zone.astype(np.float32), (0, 0), .6 * sc); return np.dstack([X, (al * 255 + .5).astype(np.uint8)])


def own_mask(S, sc): m = np.isin(np.asarray(S.g['oid']), getattr(S, 'own', [])).astype(np.uint8); return cv2.dilate(m, np.ones((max(1, int(1.2 * sc)) | 1,) * 2, np.uint8)) > 0
def add_all(P, Q, M):
    """pieces that may lie over one another: none lays bare cloth or its shadow over another's thing. Q: {name: (piece, which of the three)}, M: the three things' own points"""
    for name, (a, i) in Q.items():
        if a is not None:
            for j in range(3):
                if j != i: a[..., 3][M[j] & ~M[i]] = 0
        P.add(name, a)


def cropped(a, al=None, pad=2):
    al = a[..., 3] if al is None else al; ys, xs = np.nonzero(al > 2); y0, y1, x0, x1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + pad + 1), max(0, xs.min() - pad), min(a.shape[1], xs.max() + pad + 1); return a[y0:y1, x0:x1], (x0, y0)


class Pieces:
    def __init__(s, win, sc): s.P, s.at, s.win, s.sc = {}, {}, win, sc
    def add(s, name, a):
        if a is None or not (a[..., 3] > 2).any(): print('  nothing for', name, flush=True); return
        a, (x, y) = cropped(a); s.P[name] = a; s.at[name] = [x / s.sc + s.win[0], y / s.sc + s.win[1], a.shape[1] / s.sc, a.shape[0] / s.sc]
    def write(s, view, **more):
        os.makedirs(OUT, exist_ok=True); o = sheet_of(s.P, os.path.join(OUT, view + '_bits.webp'), 94); json.dump(dict(more, bits={k: dict(r=o[k], at=[round(float(v), 2) for v in s.at[k]]) for k in sorted(o)}), open(os.path.join(OUT, view + '.json'), 'w')); print('pieces', view, len(o), flush=True)


def poly_mask(P, win, sc, shp, grow=0.0):
    m = np.zeros(shp[:2], np.uint8); cv2.fillPoly(m, [np.round((A(P) - win[:2]) * sc).astype(np.int32)], 1)
    if grow: k = int(abs(grow) * sc) * 2 + 1; m = (cv2.dilate if grow > 0 else cv2.erode)(m, np.ones((k, k), np.uint8))
    return m > 0


def zones(cam_stage, win, sc, shp):
    """world -> where its things may be seen: its opening, and what stands up over the back of it"""
    o = {}
    for w, q in tiles().items():
        if w != 'sealed': x, v, a, d = q; o[w] = poly_mask([cam_stage(on(x + sx * a / 2, v + e)) for sx, e in ((-1, .06), (1, .06), (1, d), (-1, d))], win, sc, shp)
    return o


def signs(P, S, main=None):
    """the sign of a door still shut lies dark: a shade over it"""
    for w in tiles():
        m = tag_mask(S, 'sign_' + w) if w not in ('sealed', main) else None
        if m is not None and m.any(): a = cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .5 * P.sc); q = np.zeros((*m.shape, 4), np.uint8); q[..., :3] = 14, 11, 12; q[..., 3] = a * 150; P.add('e:' + w, q)


def rings(P, S):
    """light round a place: the outline of what is seen of its stone"""
    sc = P.sc; k = lambda n: np.ones((max(1, int(n * sc)) | 1,) * 2, np.uint8)
    for w in tiles():
        if w == 'sealed': continue
        a = tag_mask(S, 'cell_' + w).astype(np.uint8); a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, k(3)); ct, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); a = cv2.drawContours(a * 0, [max(ct, key=cv2.contourArea)], -1, 1, -1)
        e = (cv2.dilate(a, k(2.6)) - cv2.erode(a, k(.6))).astype(np.float32); e = np.clip(cv2.GaussianBlur(e, (0, 0), .5 * sc) + .55 * cv2.GaussianBlur(e, (0, 0), 3.2 * sc) + .16 * a, 0, 1); r = np.zeros((*a.shape, 4), np.uint8); r[..., :3] = 255, 199, 102; r[..., 3] = e * 235; P.add('r:' + w, r)


def candles(P, E, L, SL_, spots_, win, sc, reach):
    """a burning candle in two pieces: f: itself, its flame and wax, laid over the cold one; c: the light it throws, to be added. SL_: the scene of L; spots_: world -> its flame on the stage"""
    wax = np.zeros(E.shape[:2], bool)
    for w in spots_:
        m = cv2.dilate(tag_mask(SL_, 'candle_' + w).astype(np.uint8), np.ones((int(1.6 * sc) | 1,) * 2, np.uint8)); wax |= m > 0
        if m.any(): P.add('f:' + w, np.dstack([L, (np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), .45 * sc) * 1.15, 0, 1) * 255).astype(np.uint8)]))
    d = np.clip(L.astype(np.int16) - E.astype(np.int16), 0, 255).astype(np.uint8); H, Wd = d.shape[:2]; yy, xx = np.mgrid[0:H, 0:Wd]; at = {w: (A(q) - win[:2]) * sc for w, q in spots_.items()}; d = np.where(wax[..., None], cv2.GaussianBlur(np.where(wax[..., None], 0, d), (0, 0), 3 * sc), d).astype(np.uint8)
    near = np.full((H, Wd), 1e9, np.float32); who = np.zeros((H, Wd), np.int16); ws = list(at)
    for i, w in enumerate(ws): r = np.hypot(xx - at[w][0], yy - at[w][1]).astype(np.float32); n = r < near; near[n] = r[n]; who[n] = i
    for i, w in enumerate(ws):      # each keeps what is nearest to it; the seam between two is soft
        own = cv2.GaussianBlur((who == i).astype(np.float32), (0, 0), 5 * sc); r = np.hypot(xx - at[w][0], yy - at[w][1]); k = np.clip((reach * sc - r) / (reach * sc * .5), 0, 1); k = k * k * (3 - 2 * k) * own; q = np.zeros((H, Wd, 4), np.uint8); q[..., :3] = (d * k[..., None]).astype(np.uint8); m = q[..., :3].max(-1) > 1; q[..., 3] = 255 * m
        if m.any(): a, (x, y) = cropped(q); a = a.copy(); a[..., 3] = 255; P.P['c:' + w] = a; P.at['c:' + w] = [x / sc + win[0], y / sc + win[1], a.shape[1] / sc, a.shape[0] / sc]


def flames(stage): return {w: stage(on(*candle_at(w)) + (0, .055, 0)) for w in tiles() if w != 'sealed'}


def far_files(sc=2.0):
    """from the church"""
    S = nave_church(); E = shot(S, sc, GAME); S.clothm = cloth_mask(S); P = Pieces(GAME, sc); Z = zones(S.stage, GAME, sc, E.shape); signs(P, S); rings(P, S); base = Image.fromarray(E); ws = [w for w in tiles() if w != 'sealed']
    Q, M = {}, []
    for i in range(3):
        a, b = base.copy(), base.copy(); S.smask = np.zeros(E.shape[:2], bool)
        for w in ws: p, m = far_spot(w, i); id = 'rx_' + rulers_of(w)[i]; lay_small(S, a, GAME, sc, id, p, m, FAR, 1.45, .92); lay_dust(S, b, GAME, sc, id, p, m, FAR, 1.45, .75)
        for w in ws: r = rulers_of(w)[i]; z = cv2.dilate(Z[w].astype(np.uint8), np.ones((int(3 * sc) | 1,) * 2, np.uint8)) > 0; Q['t:' + r] = (piece(E, np.asarray(a), z, sc, 1.2, 5, 1.2), i); P.add('o:' + r, piece(E, np.asarray(b), Z[w], sc, .8, 3, .8))
        M.append(S.smask)
    add_all(P, Q, M)
    hv = np.isin(S.ot[np.maximum(np.asarray(S.g['oid']), 0)], [i for i, t in enumerate(S.tags) if t.startswith(('cell_', 'cloth_', 'sign_', 'candle_')) or t in ('rim', 'front')]) & (np.asarray(S.g['oid']) >= 0)
    import bake; lo = cv2.resize(hv.astype(np.float32), (render.SW, render.SH), interpolation=cv2.INTER_AREA); m = (lo > .5).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); ct, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = cv2.drawContours(m * 0, [max(ct, key=cv2.contourArea)], -1, 1, -1); q = np.asarray(bake.outline(m.astype(np.float32))); q = cv2.resize(q, (E.shape[1], E.shape[0]), interpolation=cv2.INTER_LINEAR); P.add('hover', q)
    S = nave_church(True); L = shot(S, sc, GAME); candles(P, E, L, S, flames(S.stage), GAME, sc, 46); P.write('church')


def nave_church(lit=False):
    RC = rc(); keep = RC.Scene
    class Sc(keep):
        def __init__(s, c, seed=1): super().__init__(c, seed); s.lit = lit
    RC.Scene = Sc
    try: return RC.build()
    finally: RC.Scene = keep


def over_files(t, view, sc, win, spp=1.0):
    """from half way, or from over the table"""
    S = nave(t); E = shot(S, sc, win, spp); S.clothm = cloth_mask(S); P = Pieces(win, sc); cam = way(t); Z = zones(cam.stage, win, sc, E.shape); signs(P, S); ws = [w for w in tiles() if w != 'sealed']
    if view == 'top': rings(P, S); os.makedirs(OUT, exist_ok=True); Image.fromarray(E).save(os.path.join(OUT, 'table.webp'), quality=93, method=6)
    base = Image.fromarray(E); camf = dict(HIGH) if t >= 1 else dict(cx=0.0, cz=-3.42 * np.cos(.95), E=3.42 * np.sin(.95) - .1, HZ=500.0, FL=1500.0, th=0.0, ph=.88)
    for i in range(3):
        b = base.copy()
        for w in ws: x, v, a, d = tiles()[w]; wd, h = a - 2 * SIDE, d - SILL - HEAD; m = wd * (.80 if i == 0 else .60); lay_dust(S, b, win, sc, 'rx_' + rulers_of(w)[i], tuple(on(x + SPOT[i][0] * wd, v + SILL + (SPOT[i][1] - .10) * h, DEEP)), m * .84, camf, 1.05, .70)
        for w in ws: P.add('o:' + rulers_of(w)[i], piece(E, np.asarray(b), Z[w], sc, .8, 3, .8))
    Q, M = {}, []
    for i in range(3):
        T = nave(t, False, lambda S_, u: lay_real(S_, cam, i)); X = shot(T, sc, win, spp); M.append(own_mask(T, sc)); del T
        for w in ws: Q['t:' + rulers_of(w)[i]] = (piece(E, X, Z[w], sc, own=M[i], cloth=S.clothm), i)
        print('things', view, i, flush=True)
    add_all(P, Q, M)
    S = nave(t, True); L = shot(S, sc, win, spp); candles(P, E, L, S, flames(cam.stage), win, sc, 105 if t >= 1 else 70); P.write(view)


# ------------------------------------------------------------------ one place, near
KN = 3.65; TOP = 1.034; NZ = 2.70; NCAM = dict(cx=-.02, cz=2.32481, E=2.73395, HZ=500.0, FL=1380.0, th=0.0, ph=.8993)
def near_light(lit): return dict(lamps=[[[.95, 1.62, 3.95], '#ffae60', 2.6 if lit else .55, .05, 1.2], [[-.05, 2.3, 2.4], '#ffc890', 1.0 * 1.55 if lit else 1.25 * 1.55 * .72, .12, .3], [[0, 1.5, 5.2], '#6fc6cc', .35, .20, .6]], amb=(.034, .040, .046), expo=1.45, vig=.95, focus=(0, .05))
def near_k(w): q = tiles()[w]; return KN * tiles()['drowned'][3] / q[3]
def near_off(w): return SILL * (KN - near_k(w))      # both rows' openings begin at the same height of the picture
def to_near(w): x, v, _, _ = tiles()[w]; k = near_k(w); f = near_off(w); return lambda p, e: ((p - x) * k, (e - v) * k + f)
def put_near(m): return m.place((0, TOP, NZ), (1, 0, 0), (0, 0, 1), (0, -1, 0))
def low(w): return TOP - .24 / KN * near_k(w)      # where the red cloth lies
def near_candle(w, o): x, v, a, d = tiles()[o]; return to_near(w)(x + a / 2 - .55 * SIDE, v + d * .655)      # near to, it stands at the right shoulder of its stone, where its light falls on the things


class Turned:
    """takes a piece of the real table and lays it, larger and level, where the near picture has it"""
    def __init__(s, S, w): s.S = S; s.w = w; s.k = near_k(w); s.x, s.v = tiles()[w][:2]; s.f = near_off(w)
    def add(s, m, *a, **k):
        P = m.V; v = (P[:, 1] - H0) * SN + (P[:, 2] - Z0) * CS; t = -((P[:, 1] - H0) * CS - (P[:, 2] - Z0) * SN); q = m.copy(); q.V = np.stack([(P[:, 0] - s.x) * s.k, TOP - t * s.k, NZ + (v - s.v) * s.k + s.f], 1); q.T = m.T * s.k; q.crease = m.crease; s.S.add(q, *a, **k)
    def lamp(s, *a, **k): pass


def near_scene(w, lit=False, warm=None):
    """lit: the candles burn; warm: the place itself lies in their light"""
    S = tc.TableScene(tc.Cam(**NCAM), 5); L = near_light(lit if warm is None else warm); S.soot = (9, 10, 0); S.stains = []; S.over = S.cam
    for p, c, k, r, f in L['lamps']: S.lamp(p, c, k, r, 8, f)
    S.amb, S.expo, S.vig, S.focus = L['amb'], L['expo'], L['vig'], L['focus']; k = near_k(w); g = to_near(w); T = Turned(S, w); keep = globals()['place_tile']
    n = len(S.lamps); body(T); rc().floor_(T, rng(3)); S.lamps = S.lamps[:n]
    for o, q in tiles().items():
        x, v = g(q[0], q[1]); r = (x, v, q[2] * k, q[3] * k)
        if abs(x) - r[2] / 2 > 2.6 or v > 4.2 or v + r[3] < -1.2: continue
        place_tile(S, o, r, put_near, k, CLOTH['top'], (TOP - low(w) + .036) / k)
        if o != 'sealed': cx, cv = near_candle(w, o); stub(S, (cx, TOP + .004, NZ + cv), lit, 2.2 * k / KN, 1.0, 'candle_' + o)
    return S


def near_hole(w, o=None): q = tiles()[o or w]; k = near_k(w); x, v = to_near(w)(q[0], q[1]); return hole((x, v, q[2] * k, q[3] * k), shape(o or w), k)
LAYOUT = (((806, 250), (330, 214)), ((628, 572), (272, 206)), ((984, 572), (290, 206)))      # the middle of each thing and what it may take up, in the lower row's opening
TAGS = ((716, 366), (500, 698), (848, 698)); TAG = (256, 100)
def near_lie(w, i, o=None):
    """size and place of a thing in the near picture of w; o: a neighbour's"""
    import shapely.geometry as sg, shapely
    cam = tc.Cam(**NCAM); o = o or w; H = near_hole(w, o); L = low(w); at3 = lambda h, y: A([(p[0], y, NZ + p[1]) for p in h]); see = sg.Polygon(cam.stage(at3(H, TOP))).buffer(-5); inn = sg.Polygon(H).buffer(-.012); id = 'rx_' + rulers_of(o)[i]; r = 1.0 if o in rows()[1] else .80
    if o == w:
        (sx, sy), (bw, bh) = LAYOUT[i]; at = (806 + (sx - 806) * r, sy); bw *= .5 + r / 2
        if i == 0: bw = 330 * max(r, .86)
    else:
        b = A(H); x0, x1 = b[:, 0].min(), b[:, 0].max(); v0, v1 = b[:, 1].min(), b[:, 1].max(); p = cam.stage(A((x0 + (x1 - x0) * (.5 + SPOT[i][0]), L, NZ + v0 + (v1 - v0) * SPOT[i][1]))); at = tuple(p); z = float(cam.scale(A((x0, L, NZ + v0 + (v1 - v0) * SPOT[i][1])))); bw, bh = (x1 - x0) * z * (.52 if i == 0 else .41), (v1 - v0) * z * .27
    m = .6; c = cam.at(*at, L); dx = dy = 0.0
    for n in range(60):
        c = cam.at(at[0] + dx, at[1] + dy, L); V = pts_of(cam, id, (c[0], 0, c[2]), L, m); s = cam.stage(V); lo, hi = s.min(0), s.max(0); k = min(bw / (hi[0] - lo[0]), bh / (hi[1] - lo[1]))
        if n < 6: m *= k; dx += at[0] - (lo[0] + hi[0]) / 2; dy += at[1] - (lo[1] + hi[1]) / 2; continue
        o1 = ~shapely.contains_xy(inn, V[:, 0], V[:, 2] - NZ); o2 = ~shapely.contains_xy(see, s[:, 0], s[:, 1])
        if not o1.any() and not o2.any(): break
        e = s[o1 | o2].mean(0); dx += float(np.clip((806 if o == w else at[0]) - e[0], -3, 3)) * .5; dy += float(np.clip(at[1] - e[1], -3, 3)) * .5; m *= .985
    return id, (c[0], 0, c[2]), L, m, (*lo, *(hi - lo))


def near_tag(w, i):
    r = 1.0 if w in rows()[1] else .80; x, y = TAGS[i]; tw = TAG[0] if r == 1 else 236; c = 806 + (x + TAG[0] / 2 - 806) * r
    return (c - tw / 2, y, tw, TAG[1])


def tie(cam, id, c, y, m, t):
    """where a tag's cord is tied: a stout place of the thing itself, near the tag's head, never the bare cloth beside it"""
    s = cam.stage(pts_of(cam, id, c, y, m)); g = 6.0; lo = s.min(0) - 12; n = np.ceil((s.max(0) - lo) / g).astype(int) + 4; H = np.zeros((n[1], n[0]), np.uint8); q = ((s - lo) / g).astype(int); H[q[:, 1], q[:, 0]] = 1; H = cv2.morphologyEx(H, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); D_ = cv2.distanceTransform(H, cv2.DIST_L2, 3)
    yy, xx = np.mgrid[0:H.shape[0], 0:H.shape[1]]; X, Y = lo[0] + (xx + .5) * g, lo[1] + (yy + .5) * g; k = np.hypot(X - (t[0] + 62), Y - (t[1] - 70)) - 16 * np.minimum(D_, 3) + 1e6 * (D_ < min(1.9, D_.max())) + 1e3 * (Y > t[1] - 18); j = np.unravel_index(np.argmin(k), k.shape); return (float(X[j]), float(Y[j]), .035)


def neighbours(w): cam = tc.Cam(**NCAM); return [o for o in tiles() if o not in ('sealed', w) and (lambda s: s[:, 0].max() > -380 and s[:, 0].min() < 1980 and s[:, 1].max() > -110 and s[:, 1].min() < 1110)(cam.stage(A([(p[0], low(w), NZ + p[1]) for p in near_hole(w, o)])))]
def near_things(S, w, i, thing=True, tag=True):
    import table_shop as ts
    kit, shoot = models(); R = {}
    for o in [w] + neighbours(w):
        id, c, y, m, box_ = near_lie(w, i, o); c = A(c); R[o] = box_; n = len(S.obj)
        if thing: shoot.lay(S, id, c, y, m, skip=list(shoot.parts(id)[1].nofit)); S.stains.append((c[0], y, c[2], m * .34, .72, '#120404')); S.own = getattr(S, 'own', []) + list(range(n, len(S.obj))); print('  near', w, o, id, round(m, 3), [round(float(v)) for v in box_], flush=True)
        if o != w or not tag: continue
        n = len(S.obj)
        b = kit.B(); L = low(w); C = S.cam; T = type('T', (), dict(table=C, top=L, P=staticmethod(lambda *q, y=None: tk.lay(C, q, L if y is None else y)))); t = near_tag(w, i); ts.tag(b, T, *t, tie(C, id, c, y, m, t), i + 3, .010, nail=False); ts.put_in(S, b); S.own = getattr(S, 'own', []) + list(range(n, len(S.obj)))
    return R


def dust_near(S, w, i, sc, win, n_=None):
    """not yet slain: dust lies on the cloth but where the thing will lie, so its shape is there before it is (without small holes: ringed with light they would look back at us). A clear layer of its own: where two meet they lie over one another"""
    n_ = n_ or w; id, c, y, m, _ = near_lie(w, i, n_); cam = S.cam; at = cam.stage(A((c[0], y, c[2]))); g, o, sz = cut(NCAM, near_light(True), id, at, y + .012, m, 1.5); a = np.zeros((1000, 1600), np.float32); q = np.asarray(g.resize((int(sz[0]), int(sz[1])), Image.LANCZOS), np.float32)[..., 3] / 255; X, Y = int(o[0]), int(o[1]); y0, x0 = max(0, Y), max(0, X); q = q[y0 - Y:, x0 - X:]; q = q[:max(0, 1000 - y0), :max(0, 1600 - x0)]; a[y0:y0 + q.shape[0], x0:x0 + q.shape[1]] = q
    x, y_ = o[0] + sz[0] / 2, o[1] + sz[1] / 2; a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)); ct, hi = cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); [cv2.drawContours(a, ct, j, 1.0, -1) for j in range(len(ct)) if hi[0][j][3] >= 0 and cv2.contourArea(ct[j]) < 2600]; a = cv2.GaussianBlur(a, (0, 0), 2.2); a = np.clip((a - .35) / .3, 0, 1); yy, xx = np.mgrid[0:1000, 0:1600]; r = rng(3 + i); n = cv2.resize(r.random((250, 400)).astype(np.float32), (1600, 1000), interpolation=cv2.INTER_CUBIC) * .5 + cv2.resize(r.random((60, 96)).astype(np.float32), (1600, 1000), interpolation=cv2.INTER_CUBIC) * .5
    n = n + cv2.GaussianBlur(r.random((1000, 1600)).astype(np.float32) - .5, (0, 0), 1.2) * 1.2; d = np.hypot((xx - x) / (sz[0] * .5 + 62), (yy - y_) / (sz[1] * .5 + 56)); fade = np.clip((1.12 - d) / .5, 0, 1); n = np.clip((n - .35) * 1.5, 0, 1.2); dust = fade ** .7 * (.18 + .62 * n) * (1 - a); rim = cv2.GaussianBlur(np.abs(cv2.Laplacian(a, cv2.CV_32F, ksize=5)), (0, 0), 1.3); rim = np.clip(rim / max(rim.max(), 1e-3) * 1.4, 0, 1) * fade
    H, Wd = S.g['oid'].shape; M = np.float32([[sc, 0, -win[0] * sc], [0, sc, -win[1] * sc]]); z = lambda q: cv2.warpAffine(q.astype(np.float32), M, (Wd, H), flags=cv2.INTER_LINEAR)[..., None]; cl = cv2.GaussianBlur(cv2.erode(tag_mask(S, 'cloth_' + n_).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0 * sc)[..., None]
    al, col_ = np.zeros((H, Wd, 1), np.float32), np.zeros((H, Wd, 3), np.float32)
    for k, c_ in ((.55 * z(dust), A((176, 158, 132)) * .845), (.30 * z(a * fade), A((0, 0, 0))), (.17 * z(rim), A((206, 188, 158)))): k = k * cl; col_ = col_ * (1 - k) + c_ * k; al = al * (1 - k) + k      # dust, the darker cloth that was covered, the light edge between
    return np.dstack([np.clip(col_ / np.maximum(al, 1e-3), 0, 255), al * 255 + .5]).astype(np.uint8), (x, y_ + sz[1] / 2)


def dusts(P, S, w, i, sc, win, nb):
    o, m = dust_near(S, w, i, sc, win); P.add('o:' + rulers_of(w)[i], o)
    for q in nb:
        b_ = near_lie(w, i, q)[4]
        if b_[0] + b_[2] > 20 and b_[0] < 1580 and b_[1] + b_[3] > 20 and b_[1] < 980: P.add('o:' + rulers_of(q)[i], dust_near(S, w, i, sc, win, q)[0])
    return [round(float(v), 1) for v in m]


def dust_again(w, sc=2.0):
    """only the dust of a near picture, into the pieces that are there"""
    f = os.path.join(OUT, 'near_%s' % w); J = json.load(open(f + '.json')); im = np.asarray(Image.open(f + '_bits.webp').convert('RGBA')); P = Pieces(WIDE, sc); S = near_scene(w); S.shot(sc, WIDE, only_geo=True)
    for k, b in J['bits'].items():
        if k[0] != 'o': x, y, ww, h = b['r']; P.P[k] = im[y:y + h, x:x + ww].copy(); P.at[k] = b['at']
    J['miss'] = [dusts(P, S, w, i, sc, WIDE, neighbours(w)) for i in range(3)]; del J['bits']; P.write('near_' + w, **J)


def near_files(w, sc=2.0, spp=1.0):
    win = WIDE; S = near_scene(w); E = shot(S, sc, win, spp); S.clothm = cloth_mask(S); P = Pieces(win, sc); signs(P, S, w); Image.fromarray(E).save(os.path.join(OUT, 'near_%s.webp' % w), quality=91, method=6); cam = S.cam; nb = neighbours(w); info = dict(world=w, k=near_k(w), tags=[near_tag(w, i) for i in range(3)], boxes=[], miss=[])
    Z = {o: poly_mask(cam.stage(A([(p[0], TOP, NZ + p[1]) for p in (lambda q: [(q[:, 0].min() - .05, q[:, 1].min()), (q[:, 0].max() + .05, q[:, 1].min()), (q[:, 0].max() + .05, q[:, 1].max() + .10), (q[:, 0].min() - .05, q[:, 1].max() + .10)])(A(near_hole(w, o)))])), win, sc, E.shape) for o in [w] + nb}
    kit, shoot = models(); Q, M = {}, []
    for i in range(3):
        info['miss'].append(dusts(P, S, w, i, sc, win, nb))
        T = near_scene(w); R = near_things(T, w, i); X = shot(T, sc, win, spp); M.append(own_mask(T, sc)); del T; info['boxes'].append([round(float(v), 1) for v in R[w]])
        for q in [w] + nb: Q['t:' + rulers_of(q)[i]] = (piece(E, X, Z[q], sc, own=M[i], cloth=S.clothm), i)
    add_all(P, Q, M); T = near_scene(w); [near_things(T, w, i, thing=False) for i in range(3)]; X = shot(T, sc, win, spp); tags = own_mask(T, sc); del T      # the tags alone, for when a thing is in the hand
    for i in range(3): t = near_tag(w, i); k = tie(cam, *(lambda q: (q[0], A(q[1]), q[2], q[3]))(near_lie(w, i)), t); P.add('g:' + rulers_of(w)[i], piece(E, X, poly_mask([(t[0] - 14, t[1] - 4), (t[0] + t[2] + 16, t[1] - 4), (t[0] + t[2] + 16, t[1] + t[3] + 18), (t[0] - 14, t[1] + t[3] + 18)], win, sc, E.shape) | poly_mask([(k[0] - 16, k[1] - 14), (k[0] + 16, k[1] - 14), (max(t[0] + 40, k[0] + 16), t[1] + 6), (min(t[0] - 6, k[0] - 16), t[1] + 6)], win, sc, E.shape), sc, own=tags, cloth=S.clothm))
    L = shot(near_scene(w, False, True), sc, win, spp); f = lambda a: cv2.resize(cv2.GaussianBlur(a.astype(np.float32) + 3, (0, 0), 14 * sc), (300, 156), interpolation=cv2.INTER_AREA); r = np.clip(f(L) / f(E), 0, 2.5); Image.fromarray((r / 2.5 * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, 'near_%s_lit.png' % w), optimize=True)
    C_ = near_scene(w, True, False); C = shot(C_, sc, win, spp); candles(P, E, C, C_, {q: cam.stage(A((near_candle(w, q)[0], TOP + .12, NZ + near_candle(w, q)[1]))) for q in [w] + nb}, win, sc, 150)
    P.write('near_' + w, **info)


# ------------------------------------------------------------------ the way there
def move(i0, i1, sc=.75):
    d = os.path.join(OUT, 'move'); os.makedirs(d, exist_ok=True)
    for i in range(max(1, i0), i1 + 1):
        S = nave(i / 24); im = shot(S, sc, GAME); o = np.asarray(S.g['oid']); t = A([str(q).startswith('opens_') for q in S.tags]); op = ((o >= 0) & t[S.ot[np.maximum(o, 0)]]).astype(np.uint8)
        if op.any(): im = np.dstack([im, 255 - cv2.GaussianBlur(op * 255, (0, 0), .5)])      # the living views stand behind the doorways on the way, too
        Image.fromarray(im).save(os.path.join(d, 'm%02d.webp' % i), quality=84, method=6, exact=True); print('frame', i, bool(op.any()), flush=True); del S


def flow():
    d = os.path.join(OUT, 'move'); os.makedirs(d, exist_ok=True); R = {}
    S = nave(.5)
    for i in range(25):
        S.cam = way(i / 24); g = S.shot(.1, GAME, only_geo=True); Z = np.asarray(g['Z']); H, Wd = Z.shape; X, Y = np.meshgrid(-160 + (np.arange(Wd) + .5) * 10, -100 + (np.arange(H) + .5) * 10); P_ = A([S.cam['cx'], S.cam['E'], S.cam['cz']]) + S.cam.rays(X, Y).astype(float) * Z[..., None]; o = []
        for j in (i + 1, i - 1): c = way(min(max(j / 24, 0), 1)); q = c.toC(P_); w = np.maximum(q[..., 2], .3); o.append(np.stack([800 + c['FL'] * q[..., 0] / w - X, c['HZ'] - c['FL'] * q[..., 1] / w - Y], -1))
        v = np.concatenate(o, -1); r = max(.5, float(np.percentile(np.abs(v), 99.8))); n = np.clip(v / r * .5 + .5, 0, 1); im = np.concatenate([np.dstack([n[..., k], n[..., k + 1], n[..., k] * 0]) for k in (0, 2)], 1); Image.fromarray((im * 255 + .5).astype(np.uint8)).save(os.path.join(d, 'f%02d.webp' % i), lossless=True, method=6); R['%02d' % i] = r
    json.dump(dict(steps=24, reach=R), open(os.path.join(OUT, 'move.json'), 'w')); print('flow', max(R.values()))


TCAM = dict(cx=0.0, cz=0.0, E=1.12, HZ=500.0, FL=1400.0, th=0.0, ph=.74); TL = dict(lamps=[[[1.15, 1.25, .75], '#ffbe78', 2.0, .06, .5], [[-.55, 1.6, -.1], '#ffd8a8', 1.25, .12, .3], [[-.7, .9, 2.4], '#7fa6c8', .7, .2, .5]], amb=[.060, .062, .072], expo=1.4, vig=0.0, focus=[0, 0]); SIDES = 24
def one_side(a):
    r, k = a; kit, shoot = models(); M, b = shoot.parts('rx_' + r)
    mid = np.concatenate([p[0].V for j, p in enumerate(b.parts) if j not in b.nofit]).mean(0)
    for i in b.nofit:      # what ran out of it stays on the floor it lay on: one crumb inside the thing is left of it (all its corners in one point would take hours)
        m = b.parts[i][0]
        if len(m.F) > 1: m.V = mid + np.eye(3) * 1e-5; m.T = m.V.copy(); m.F = np.array([[0, 1, 2]]); m.P = m.P[:1]
    im, sh, w = shoot.quiet(shoot.shoot, dict(camera=TCAM, light=TL), 'rx_' + r, dict(at=[800, 560], y=0.0, m=.55, ground=['plain', '#4a2420', None, [0, 0, 0]]), 1.5, turn=M['turn'] + k * 360.0 / SIDES); return k, im, w
def turn(ids):
    from multiprocessing import Pool
    d = os.path.join(OUT, 'turn'); os.makedirs(d, exist_ok=True)
    for r in ids:
        with Pool(int(os.environ.get('ITEMS_JOBS', os.cpu_count()))) as P: V = P.map(one_side, [(r, k) for k in range(SIDES)], chunksize=1)
        x0, y0 = min(w['o'][0] for *_, w in V), min(w['o'][1] for *_, w in V); x1, y1 = max(w['o'][0] + w['w'][0] for *_, w in V), max(w['o'][1] + w['w'][1] for *_, w in V); x1, x0 = max(x1, -x0), min(x0, -x1); px = 1.5; Wd, H = int((x1 - x0) * px) // 4 * 4 + 4, int((y1 - y0) * px) // 4 * 4 + 4
        im = Image.new('RGBA', (Wd * 6, H * 4))
        for k, q, w in V: c = Image.new('RGBA', (Wd, H)); c.paste(Image.fromarray(q), (int((w['o'][0] - x0) * px), int((w['o'][1] - y0) * px))); im.paste(c, (k % 6 * Wd, k // 6 * H))
        s = min(1.0, 700.0 / Wd, 620.0 / H); im = im.resize((round(Wd * s) // 4 * 4 * 6, round(H * s) // 4 * 4 * 4), Image.LANCZOS) if s < 1 else im; im.save(os.path.join(d, r + '.webp'), quality=88, method=6); print('turn', r, im.size, os.path.getsize(os.path.join(d, r + '.webp')) // 1024, 'KB', flush=True)


def numbers():
    os.makedirs(OUT, exist_ok=True); r = lambda q: {k: round(float(v), 6) for k, v in q.items()}; ts_ = tiles(); C = way(0.0); T = way(1.0); quad = lambda c, q: [[round(float(v), 1) for v in c.stage(on(q[0] + sx * q[2] / 2, q[1] + e))] for sx, e in ((-1, 0), (1, 0), (1, q[3]), (-1, q[3]))]
    J = dict(shop='church', camera=r(TOPCAM), room=r(room_cam()), mid=r(way(.5)), top=H0, places={}, near=r(NCAM), plane=dict(W=W, D=D, Z0=Z0, H0=H0, SL=round(float(SL), 6)), near_at=dict(TOP=TOP, NZ=NZ), wall=dict(z=rc().RZ),
             tiles={w: dict(q=[round(float(v), 5) for v in q], k=round(near_k(w), 5) if w != 'sealed' else 0, off=round(near_off(w), 5) if w != 'sealed' else 0, church=quad(C, q), top=quad(T, q), name=[round(float(v), 1) for v in T.stage(on(q[0], q[1] + .030))], candle=[round(float(v), 5) for v in (candle_at(w) if w != 'sealed' else (0, 0))]) for w, q in ts_.items()}, rulers={w: rulers_of(w) for w in ts_ if w != 'sealed'})
    J['outline'] = [[round(float(v), 1) for v in C.stage(p)] for p in (A((-W / 2, .09, Z0 + .04)), A((W / 2, .09, Z0 + .04)), on(W / 2, 0), on(W / 2, D), on(-W / 2, D), on(-W / 2, 0))]
    json.dump(J, open(os.path.join(OUT, 'table.json'), 'w'), indent=1); print('numbers', J['outline'])


def draft(what, f, sc=.5, *a):
    """a quick look at the solids themselves, nothing written: church | top | near:<world>, with all things (i = 0 1 2) in"""
    w = what.split(':'); lit = 'lit' in a; full = 'full' in a
    if w[0] == 'near':
        S = near_scene(w[1], lit)
        if full: [near_things(S, w[1], i) for i in range(3)]
        im = shot(S, sc, (0, 0, 1600, 1000), .5)
    elif w[0] == 'top': S = nave(1.0, lit, (lambda S_, u: [lay_real(S_, way(1.0), i) for i in range(3)]) if full else None); im = shot(S, sc, (0, 0, 1600, 1000), .5)
    else: S = nave_church(lit); im = shot(S, sc, (300, 480, 1300, 1000), .5)
    Image.fromarray(im).save(f, quality=92); print('saved', f)


if __name__ == '__main__':
    a = sys.argv[1:]; c = a[0]; os.makedirs(OUT, exist_ok=True)
    if c == 'numbers': numbers()
    elif c == 'church': far_files(float(a[1]) if len(a) > 1 else 2.0)
    elif c == 'mid': over_files(.5, 'mid', float(a[1]) if len(a) > 1 else 1.5, GAME)
    elif c == 'top': over_files(1.0, 'top', float(a[1]) if len(a) > 1 else 2.0, WIDE, 1.0)
    elif c == 'near': near_files(a[1], float(a[2]) if len(a) > 2 else 2.0)
    elif c == 'dust': [dust_again(w) for w in a[1:]]
    elif c == 'move': move(int(a[1]), int(a[2]))
    elif c == 'flow': flow()
    elif c == 'turn': turn(a[1:] or [r for w in tiles() if w != 'sealed' for r in rulers_of(w)])
    elif c == 'draft': draft(a[1], a[2], float(a[3]) if len(a) > 3 else .5, *a[4:])
