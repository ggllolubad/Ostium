"""Mockups of the menus that were parchment (2026-12-30, handover/immersive_menus.md): setting out before the open door, the same table seen from over it, the company's decks, the waystone of the endless descent.
    python3 menus_mock.py <scene> out.jpg [scale] [spp]       scenes: door table deck press endless waystone
Real solids in the church as room_church.py builds it. Beside the picture it writes out.json: where each thing stands on the stage, for the words the game lays on (tests/menus_mock.gd)."""
import json, os, sys
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..')); sys.path[:0] = [HERE, os.path.join(ROOT, 'tools/art/items3d')]
from geo import *
import geo, shell, render, base, props as pr, table_cam as tc, table_kit as tk, table_shop as ts
import kit, shoot, hands, room_church as RC
A = np.array; RIG = os.path.join(ROOT, 'assets/art/rigs_li'); EASE = os.environ.get('EASE', '/home/claude/mk/ease')      # tests/ease_still.gd
SPOTS = {}
CX, RZ, H = -1.94, RC.RZ, .80


def church(cam, world='drowned', seed=1111):
    """the church round this camera, without the Abbot and the stone table's things"""
    ks, sh = RC.keeper_shadow, RC.shrine.shrine
    class Sc(tc.TableScene):
        def __init__(s, c, seed=1): super().__init__(cam, seed)
        def figure(s, *a, **k): pass
        def build(s):
            for q in getattr(s, 'gone', []): ts.drop(s, *q)
            super().build()
    keep = RC.Scene; RC.Scene, RC.keeper_shadow, RC.shrine.shrine = Sc, lambda *a, **k: None, lambda *a, **k: None
    try: S = RC.build()
    finally: RC.Scene, RC.keeper_shadow, RC.shrine.shrine = keep, ks, sh
    return S


def lum(c): return c @ np.float32([.30, .55, .15])
def hero(S, key, x, z, flip=False, warm=(1.0, .74, .46), cool=(.40, .62, .70), side=1, k=(.62, 1.0, .55), tag=''):
    """a hero as the fights draw them, in this room's light: warm from the table before them, the door's colour along the edge that faces it (side: 1 it stands to their right), dark toward the ground"""
    p = (x, 0, z); base.keeper_shadow(S, p, 1.8, .30)
    im = Image.open(os.path.join(EASE, key + '.png')).convert('RGBA'); im = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
    a = np.asarray(im, np.float32) / 255; al = a[..., 3]; b = cv2.GaussianBlur(al, (0, 0), 9); gx = cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=3)
    rim = np.clip(-gx * side * 9, 0, 1); rim = np.clip(rim * 1.5, 0, 1) ** .8; hgt = np.linspace(0, 1, a.shape[0])[:, None] * np.ones_like(al)
    L = k[0] * A(warm)[None, None] * (.55 + .55 * np.sin(np.clip(hgt, 0, 1) * np.pi * .9))[..., None] + k[1] * A(cool)[None, None] * rim[..., None] + k[2] * A((.30, .34, .44))[None, None]
    c = np.clip(a[..., :3] ** 2.2 * L, 0, 4)
    def f(S, out):
        x0, y0, sc, W, H_ = S.view; q, s_ = S.toC(A(p, float)), S.stage(A(p, float)); g = S.cam['FL'] / q[2] / 325 * sc; w, h = round(a.shape[1] * g), round(a.shape[0] * g); it = cv2.INTER_AREA if g < 1 else cv2.INTER_CUBIC
        A_ = np.clip(cv2.resize(al, (w, h), interpolation=it), 0, 1); C = cv2.resize(c.astype(np.float32) * al[..., None], (w, h), interpolation=it); X, Y = round((s_[0] - x0) * sc - w / 2), round((s_[1] - y0) * sc - 771 * g)
        i0, i1, j0, j1 = max(0, X), min(W, X + w), max(0, Y), min(H_, Y + h)
        if i1 <= i0 or j1 <= j0: return
        vis = S.Z[j0:j1, i0:i1] > q[2] - .03; al_ = A_[j0 - Y:j1 - Y, i0 - X:i1 - X] * vis; o = out[j0:j1, i0:i1]; o *= (1 - al_)[..., None]; o += np.clip(C[j0 - Y:j1 - Y, i0 - X:i1 - X], 0, None) * vis[..., None]; S.Z[j0:j1, i0:i1][al_ > .5] = q[2]
        if not hasattr(S, 'men'): S.men = np.zeros((H_, W), np.float32)
        S.men[j0:j1, i0:i1] = np.maximum(S.men[j0:j1, i0:i1], al_)
    S.sprites.append(f); t = S.stage(A((x, 1.9, z))); g = S.stage(A((x, 0, z))); SPOTS[tag or key] = [float(t[0]), float(t[1]), float(g[1])]


def thing(S, id, x, y, z, w, name=None, turn=None, tilt=0.0):
    kit.MODELS[id]['lean'] = 0      # some models tip back for the camp's low eye; on a table that sank their front edge into the wood (Cole, 2026-12-30: the drum)
    V = shoot.lay(S, id, (x, y, z), y, w, turn=turn, tilt=tilt, foot=False); q = S.stage(V); SPOTS[name or id] = [float(q[:, 0].min()), float(q[:, 1].min()), float(q[:, 0].max()), float(q[:, 1].max())]
    if name: SPOTS[name] = SPOTS[name]


def put(S, b, name=None):
    ts.put_in(S, b)
    if name: q = S.stage(np.concatenate([p[0].V for p in b.parts])); SPOTS[name] = [float(q[:, 0].min()), float(q[:, 1].min()), float(q[:, 0].max()), float(q[:, 1].max())]


def cloth(S, x0, x1, z0, z1, y, c, seed=3, edge=.012):
    P = tk.ragged([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], .03, .0016, seed); f = lambda a, b: .0022 * (1 + geo.fbm(np.stack([a * 5, b * 7, 0 * a + seed], -1), 9, 3))
    S.add(tk.sheet(P, y, .003, f, .02, seed, edge), 'cloth', c[0], c[1], (0, 520, .2, .0), shine=.03)


def deck(S, x, y, z, c, ry=0.0, n=12, w=.115, name=None, seed=1, tied=True):
    """a hero's cards, tied with a cord in their colour"""
    b = kit.B(); d = w * 1.42; r = rng(seed); L = []
    for i in range(n): m = box(-w / 2, w / 2, i * .0034, i * .0034 + .0030, -d / 2, d / 2, .0012); L.append(m.rot('y', float(r.normal() * 1.3)).move(float(r.normal() * .0009), 0, float(r.normal() * .0009)))
    t = n * .0034; b.add(add(L), 'hide', '#cbb98c', '#8d7a52', shine=.08, ink=.7); b.leather(box(-w / 2 + .002, w / 2 - .002, t, t + .0028, -d / 2 + .002, d / 2 - .002, .001), (RC.mixc(c[0], .62), RC.mixc(c[1], .62))); b.brass(add([tube([(-w * .34, t + .0034, -d * .38), (w * .34, t + .0034, -d * .38), (w * .34, t + .0034, d * .38), (-w * .34, t + .0034, d * .38), (-w * .34, t + .0034, -d * .38)], .0011, 5), tube([(np.cos(a) * w * .16, t + .0036, np.sin(a) * w * .16) for a in np.linspace(0, 6.283, 17)], .0013, 5)]))
    if not tied:                                                                         # untied: its cover laid beside it, the cord thrown over
        [m.rot('y', 9).move(-.012, -t + .0035, .006) for m, *_ in b.parts[1:]]; b.parts = b.parts[:3]; b.cord(tube(smooth_path([(-.098, .003, .070), (-.050, .012, .048), (-.012, .012, .058), (.026, .012, .030), (.060, .012, .040), (.098, .003, .006), (.108, .003, -.040), (.090, .003, -.082)], 7), .0026, 6), c)
        for m, *_ in b.parts: m.rot('y', ry).move(x, y, z)
        put(S, b, name); return
    b.cord(add([tube([(-w / 2 - .002, 0, 0), (-w / 2 - .002, t + .004, 0), (w / 2 + .002, t + .004, 0), (w / 2 + .002, 0, 0)], .0030, 6), tube([(0, 0, -d / 2 - .002), (0, t + .004, -d / 2 - .002), (0, t + .004, d / 2 + .002), (0, 0, d / 2 + .002)], .0030, 6), tube(smooth_path([(0, t + .006, 0), (.020, t + .016, .010), (.030, t + .006, .022), (.004, t + .006, .002), (-.022, t + .015, .012), (-.030, t + .005, .026)], 5), .0024, 5)]), c)
    for m, *_ in b.parts: m.rot('y', ry).move(x, y, z)
    put(S, b, name)


FACE = {}          # the four corners, in metres, of what the overlay writes on: paper, brass, cloth
def face(name, V): FACE[name] = A(V, float).tolist(); q = S_[0].stage(A(V, float)); SPOTS[name] = [float(q[:, 0].min()), float(q[:, 1].min()), float(q[:, 0].max()), float(q[:, 1].max())]
S_ = [None]
def panel(S, x, y, z, w, h, name, gilt=False, lean=11, seed=1, ry=0.):
    """a ruler's likeness: a painted board with an arched head in a deep frame, standing in the slot of a heavy foot on the table; a plate for the name on the foot (the picture itself is laid on by portrait())"""
    S_[0] = S; o = lambda k: shell.arch(w - 2 * k, h - 2 * k, 'round', 16, 0, k); U = lambda m: m.rot('y', ry).move(x, y, z); R = lambda m: U(m.rot('x', lean).move(0, .030, .006)); fr = ('brass', '#c09238', '#6a4a20', (.02,)) if gilt else ('wood', '#7a5634', '#4c321e', (1.6, 0, .2, .5)); sh = .5 if gilt else .2
    S.add(R(plate(o(0), .030, .003)), 'wood', '#5a3c24', '#3a2616', (1.6, 0, .2, .4), shine=.15); S.add(R(plate(o(0), .022, .004, [o(.022)]).move(0, 0, -.026)), *fr, shine=sh); S.add(R(plate(o(.018), .012, .002, [o(.026)]).move(0, 0, -.020)), *fr, shine=sh)
    f = w * .70; S.add(U(add([box(-f, f, 0, .020, -.062, .060, .004, (6, 1, 3), .0008, seed), box(-f * .93, f * .93, .018, .046, -.040, .042, .005, (6, 1, 3), .0008, seed + 3)])), 'wood', '#5e4028', '#38250f', (1.6, 0, .25, .5), shine=.18)
    pl = lambda m: U(m.rot('x', 24).move(0, .020, -.0615)); S.add(pl(plate(A([(-f * .96, 0), (f * .96, 0), (f * .96, .046), (-f * .96, .046)]), .004, .001).move(0, 0, -.002)), 'brass', '#caa04a' if gilt else '#a08450', '#6a4a20', (.05,), shine=.35)
    k = f * .94; face('plate_' + name[-1], pl(Mesh(A([[-k, .045, -.0026], [k, .045, -.0026], [k, .001, -.0026], [-k, .001, -.0026]]), np.zeros((0, 3), int))).V)
    inner = o(.024); P = np.c_[inner, np.full(len(inner), -.0112)]; V = R(Mesh(P.copy(), np.zeros((0, 3), int))).V; SPOTS[name] = dict(poly=S.stage(V).tolist(), arch=[[round(float(a / (w - .048) + .5), 4), round(float(1 - (b - inner[:, 1].min()) / (h - .048)), 4)] for a, b in inner], size=[w - .048, h - .048]); SPOTS['_%s_z' % name] = float(S.toC(V.mean(0))[2])


def slip(S, name, x, z, w, d, ry=0., seed=1, c=('#d8c8a0', '#a28d62'), y=None):
    """a slip of rag paper that lies there, its corners lifting a little: words are written on it"""
    S_[0] = S; y = (H if y is None else y) + .0055; P = tk.ragged([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], .012, .0013, 60 + seed); r = rng(seed); k = r.uniform(.004, .010, 4)
    rise = lambda u, v: sum(k[i] * np.clip((a * u / (w / 2) + b * v / (d / 2)) - 1.25, 0, 1) ** 1.5 * 3 for i, (a, b) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1)))) + .0008 * np.sin(u * 40 + seed)
    b = kit.B(); b.add(tk.sheet(P, .0005, .0012, rise, .010, seed, .001), 'sheet', c[0], c[1], (0, 0, 0, .5), shine=.04); f = lambda m: m.rot('y', ry).move(x, y, z); [f(m) for m, *_ in b.parts]; put(S, b); a, e = w / 2 * .95, d / 2 * .92
    face(name, f(Mesh(A([[-a, .0022, e], [a, .0022, e], [a, .0022, -e], [-a, .0022, -e]]), np.zeros((0, 3), int))).V)


def placecard(S, name, x, z, w, d, ry=0., seed=1, c=('#d8c8a0', '#a28d62'), y=None):
    """a place card in slip()'s stead: a strip of stiff paper folded over and stood up, its face turned to the eye, so that what is on it is read as a page is and not lying down (Cole, 2026-12-30, of the paths' names; the review's first point of all these tables)"""
    S_[0] = S; y = (H if y is None else y) + .0008; two = d > .08; h = .124 if d > .15 else .094 if two else .073 if d > .065 else .056 if d > .055 else .050; w = w * (1.24 if d > .15 else 1.10 if two else 1.08 if d > .055 else 1.12); an = 30; r = rng(seed + 300)
    P = tk.ragged([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], .006, .0011, 160 + seed); bow = lambda u, v: .0030 * np.sin(u / w * 3.1 + seed) * (v / h) + .0050 * np.clip(np.abs(u) / (w / 2) + np.abs(v / h - .5) * 2 - 1.55, 0, 1)
    b = kit.B(); q = tk.sheet(P, .0005, .0014, bow, .008, seed, .001); V = q.V.copy(); q.V = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); b.add(q, 'sheet', c[0], c[1], (0, 0, 0, .45), shine=.04)
    lean = lambda m: m.rot('x', an); [lean(m) for m, *_ in b.parts]; t = np.radians(an); top = (h * np.cos(t), h * np.sin(t)); k = h * .92                             # the leaf behind it, folded down from its upper edge
    bk = grid(lambda u, v: ((u - .5) * w * .985, top[0] * (1 - v), top[1] + .004 + v * k * .62), 10, 4); bk2 = bk.copy(); bk2.F = bk2.F[:, ::-1]; bk2.V = bk2.V + (0, .0012, .0006); b.add(add([bk, bk2]), 'sheet', c[1], '#7c6a48', (0, 0, 0, .3), shine=.03)
    f = lambda m: m.rot('y', ry * .8).move(x, y, z - d * .20); [f(m) for m, *_ in b.parts]; put(S, b); a = w / 2 * .94
    face(name, f(lean(Mesh(A([[-a, h * .955, -.0028], [a, h * .955, -.0028], [a, h * .045, -.0028], [-a, h * .045, -.0028]]), np.zeros((0, 3), int)))).V)


def ribbon(S, x, z, w=.50, d=.105, c=('#8e2a22', '#541512')):
    """the red ribbon the way on is written on: it runs out from under the cushion, its two ends cut to a swallow's tail"""
    S_[0] = S; W, D = w / 2, d / 2; O = [(-W, -D), (W, -D), (W - .035, 0), (W, D), (-W, D), (-W + .035, 0)]; P = tk.ragged(O, .010, .0008, 77); rise = lambda u, v: .0030 * (1 + np.sin(u * 19 + 1)) * np.clip(np.abs(u) / W - .55, 0, 1) * 2 + .0016 * np.sin(u * 9) ** 2
    b = kit.B(); b.cloth(tk.sheet(P, .001, .0022, rise, .008, 4, .001), c, 760, .04, shine=.14)
    for s in (-1, 1): b.cord(tk.stitches(A([(-W + .05, s * D * .80), (W - .05, s * D * .80)]), .0052, .011, .006, .0011, rise=rise), ('#d8ac48', '#7e5c22'))
    [m.move(x, H + .006, z) for m, *_ in b.parts]; put(S, b); a, e = W * .84, D * .78; face('begin', [[x - a, H + .0115, z + e], [x + a, H + .0115, z + e], [x + a, H + .0115, z - e], [x - a, H + .0115, z - e]])


def hanging(S, x, y, z, w=.86, h=.215):
    """the board that hangs in from above on two chains: where we are"""
    S_[0] = S; b = kit.B(); b.wood(roughen(box(-w / 2, w / 2, 0, h, 0, .026, .006, (14, 4, 1), .0010, 5), .0012, 30, 3), ('#5c4029', '#38260f'), 2.2, .5); [b.iron(box(s * w * .43 - .012, s * w * .43 + .012, -.004, h + .004, -.004, .030, .002), .3) for s in (-1, 1)]
    for s in (-1, 1): b.iron(chain((s * w * .43, h + .004, .013), (s * w * .43, h + .9, .013), .034, .0045, 0, 3), .3)
    [m.move(x, y, z) for m, *_ in b.parts]; put(S, b); a = w * .40; face('sign', [[x - a, y + h - .012, z - .001], [x + a, y + h - .012, z - .001], [x + a, y + .012, z - .001], [x - a, y + .012, z - .001]])


def portrait(S, im, name, key, dim=1.0):
    """the ruler painted on the board: their drawn head on a dark ground, in the light that falls on the board"""
    J = json.load(open(os.path.join(ROOT, 'data/rigs_li/%s.json' % key))); t = Image.open(os.path.join(RIG, key, 'full.webp')).convert('RGBA'); fb = J['full_box']; px = t.width / fb[2]; cw, ch = J['canvas']; g = FRAMES.get(key, (.12, .08, .76, .62)); a, b = cw * g[0], ch * g[1]; w_ = cw * g[2]; P = A(SPOTS[name]['poly']); W, H_ = SPOTS[name]['size']; h_ = w_ * H_ / W; b = min(b, fb[1] + fb[3] * .97 - h_)      # never past where the figure ends
    c = t.crop([round(v) for v in ((a - fb[0]) * px, (b - fb[1]) * px, (a + w_ - fb[0]) * px, (b + h_ - fb[1]) * px)]); bg = Image.new('RGBA', c.size, (44, 30, 22, 255)); bg.alpha_composite(c); p = np.asarray(bg.convert('RGB'), np.float32) / 255; x0, y0, sc, W0, H0 = S.view
    # the board's own outline runs (left foot, right foot, up the arch): its box gives the warp
    lo = P[np.argmax(P[:, 1] - P[:, 0] * .2)]; ys, xs = P[:, 1], P[:, 0]; q = np.float32([[(xs.min() - x0) * sc, (ys.min() - y0) * sc], [(xs.max() - x0) * sc, (ys.min() - y0) * sc], [(xs.max() - x0) * sc, (ys.max() - y0) * sc], [(xs.min() - x0) * sc, (ys.max() - y0) * sc]])
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [p.shape[1], 0], [p.shape[1], p.shape[0]], [0, p.shape[0]]]), q); p = cv2.GaussianBlur(p, (0, 0), max(.01, .4 * p.shape[1] / (q[1, 0] - q[0, 0]))); w = cv2.warpPerspective(p, M, (W0, H0), flags=cv2.INTER_LINEAR); m = np.zeros((H0, W0), np.uint8); cv2.fillPoly(m, [np.round((P - (x0, y0)) * sc * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = cv2.GaussianBlur(m, (0, 0), .6 * sc).astype(np.float32) / 255
    e = cv2.erode((m > .5).astype(np.uint8), np.ones((3, 3)), iterations=max(1, int(4 * sc))).astype(np.float32); e = cv2.GaussianBlur(e, (0, 0), 3 * sc); w = w * (.45 + .55 * e[..., None]) * A((1.0, .90, .74), np.float32) * dim; m = m * (S.Z > SPOTS['_%s_z' % name] - .06); return im * (1 - m[..., None]) + w * m[..., None]
FRAMES = dict(drowned_king=(.22, -.17, .56, .5), bell_below=(.05, -.05, .9, .7), mother_of_brine=(.12, .0, .76, .62))


def beyond(S, im, world, room=None, dim=.95):
    """the world seen through its open door"""
    ids = {t: i for i, t in enumerate(S.tags)}; op = S.g['tag'] == ids.get('opens_' + world, -9)
    if not op.any(): return im
    op = cv2.GaussianBlur(op.astype(np.float32), (0, 0), .5); ys, xs = np.nonzero(op > .5); a, b, c, d = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; r = room or json.load(open(os.path.join(ROOT, 'data/worlds.json')))[world]['rooms'][0]; v = Image.open(os.path.join(ROOT, 'assets/art/rooms/%s_far.webp' % r)).convert('RGB'); z = (d - b) * 1.12 / v.height; v = np.asarray(v.resize((round(v.width * z), round(v.height * z)), Image.LANCZOS), np.float32) / 255; o = (v.shape[1] - (c - a)) // 2; w = np.zeros_like(im); w[b:d, a:c] = v[:d - b, o:o + c - a]
    ds = cv2.distanceTransform((op > .5).astype(np.uint8), cv2.DIST_L2, 5) / S.view[2]; men = 1 - getattr(S, 'men', 0 * op); op = op * men; k = op * (1 - .62 * np.exp(-ds / 6)); return im * (1 - op[..., None]) + np.clip(w * dim, 0, 1) * k[..., None]


# ================================================================== the scenes
FRONT = tc.Cam(cx=CX, cz=8.86, E=2.10, HZ=104., FL=960., th=0.0, ph=0.0)
Z0_, Z1_ = 10.22, 11.50


def lights(S, world, glow=1.5, table=1.0, x=None):
    g = RC.GLOW.get(world, '#000000'); x = dict(RC.LOWER).get(world, 0) if x is None else x
    if world == 'all':
        for w, q in RC.LOWER: S.lamp((q, 1.25, RZ - .25), RC.GLOW[w], .80, .3, 6, .35)
        glow = 0.0
    if S.cam['ph'] > .3: S.moonl = None
    S.lamp((x, 1.25, RZ - .25), g, glow, .35, 8, .28); S.lamp((x, .5, RZ - .9), g, glow * .35, .3, 6, .5)
    S.lamp((x - .10, H + 1.05, 10.40), '#ffbe78', 1.05 * table, .07, 8, .50); S.lamp((x + 1.2, 1.9, 9.6), '#ffcf98', .34 * table, .2, 5, .4)
    S.glows.append(((x, 1.3, RZ - .3), 1.0, g, .10)); S.amb = (.012, .015, .024); S.expo, S.vig, S.focus = 1.38, .70, (0, .06)
    S.gone = [(-1.6, 1.6, -.1, 2.2, RZ - 2.0, RZ - 1.25)]                              # the two branched candlesticks: heroes stand there
    S.lamps = [l for l in S.lamps if not (abs(abs(l['p'][0]) - 1.06) < .1 and 1.2 < l['p'][1] < 1.6)]; S.glows = [q for q in S.glows if not (abs(q[0][0]) < 1.6 and q[0][1] > .8 and q[0][2] < RZ - 1.2 and q[0][1] < 2)]


def board(S, cx, w=1.55, z1=Z1_, worn=.10): pr.table(S, cx - w, cx + w, Z0_, z1, H, .06, 5, 4, ('#5e4028', '#3a2718'), worn=worn)


COM = [('hunt', 'com_hunt', .235), ('road', 'com_road', .225), ('purge', 'com_purge', .225), ('delve', 'com_delve', .225), ('escort', 'com_escort', .225)]        # things of their own (commission_things.py), no relic a player can own
SUP = [('food_2', .785, 10.655, .146), ('light_2', 1.015, 10.662, .148), ('fl_heal', 1.240, 10.632, .100), ('tools', .760, 10.428, .176), ('medicine', 1.010, 10.428, .135)]      # clear of the last names' vials, which lie behind them
SN = [(0, -.098), (0, -.103), (0, -.098), (-.01, -.105), (0, -.100)]
DX = (-1.425, -.98, .97, 1.38)          # where each hero's cards lie on the board, before them: their name, their nerves and the deck's name are written under it
PARTY = [('elementalist', -1.82, False, ('#3f7f98', '#1f4654')), ('duelist', -1.04, False, ('#98403c', '#541e1c')), ('bulwark', 1.10, True, ('#6478a4', '#323c56')), ('vessel', 1.92, True, ('#b3a588', '#6d6248'))]


def folk(S, cx, party=PARTY, z=13.0):
    for i, (k, x, f, c) in enumerate(party):
        hero(S, k, cx + x, z + .10 * (abs(x) > 1), f, side=1 if x < 0 else -1, tag='hero_%d' % i)


def stub(S, cx, x, z, h=.15, k=.30):
    b = kit.B(); ts.candle(b, (cx + x, z), H, h, .021); put(S, b); S.lamp((cx + x, H + h + .09, z - .02), '#ffb45c', k, .02, 5, 1.2); S.glows.append(((cx + x, H + h + .05, z), .22, '#ffae58', .45))


def flask_b(x, y, z):
    """a flask of the infirmary's red cordial, standing: round glass, a cork tied down, a scrap of a label. (The belt's own flask lies on its side: seen from here it read as a ham)"""
    b = kit.B(); b.add(lathe([(.0001, 0), (.026, 0), (.036, .010), (.041, .030), (.036, .052), (.020, .068), (.0135, .078), (.0001, .078)], 34), 'plain', '#9c1c16', '#4e0b0a', (0, 0, 0), shine=1.3, gloss=26); b.add(lathe([(.0125, .077), (.0115, .104), (.0165, .108), (.0165, .114), (.0110, .115), (.0001, .115)], 26), 'plain', '#9fb0a2', '#5d6f66', (0, 0, 0), shine=1.2, gloss=24)
    b.wood(lathe([(.0001, .110), (.0105, .111), (.0120, .132), (.0100, .136), (.0001, .136)], 20), ('#b08a58', '#6e5232'), 2.4, .3); t = np.linspace(0, 6.283, 30)[:-1]; b.cord(tube(np.stack([np.cos(t) * .0135, .099 + .001 * np.sin(t * 3), np.sin(t) * .0135], 1), .0026, 6, closed=True), ('#cdb98a', '#83704a'))
    g = grid(lambda u, v: (np.sin((u - .5) * 1.5) * .0418, .018 + v * .024, -np.cos((u - .5) * 1.5) * .0418), 14, 3); g2 = g.copy(); g2.F = g2.F[:, ::-1]; b.add(add([g, g2]), 'sheet', '#d8c69c', '#a08a5e', (0, 0, 0, .5), shine=.05); b.paint(add([box(-.010, .010, .028, .0315, -.0432, -.0426, .0003), box(-.0017, .0017, .020, .0395, -.0432, -.0426, .0003)]), '#8e2a20', ink=0)
    for m, *_ in b.parts: m.V = m.V * .80; m.rot('y', 14).move(x, y, z)            # no taller than keeps its cork clear of the last name's bar
    return b
def supplies(S, cx):
    for i, (id, x, z, w) in enumerate(SUP): n = id.split('_')[0]; (put(S, flask_b(cx + x, H, z), 'sup_fl') if n == 'fl' else thing(S, id, cx + x, H, z, w, 'sup_' + n)); slip(S, 'note_' + n, cx + x + SN[i][0], z + SN[i][1], .195, .056, (3, -3, 4, -2, 2)[i], 30 + i)


def vow(S, x, y, z, name, seed=1, c='#8a1f1a', s=1.0): put(S, vow_b(x, y, z, seed, c, s), name)
def vow_b(x, y, z, seed=1, c='#8a1f1a', s=1.0):
    """a vow sworn: a strip of linen folded over, held by the order's red wax"""
    b = kit.B(); r = rng(seed); L = [[(-.012, 0), (.012, 0), (.020, -.085), (.008, -.078), (-.004, -.088)], [(-.012, 0), (.012, 0), (-.012, -.082), (-.024, -.090), (-.036, -.078)]]
    for i, P in enumerate(L): b.cloth(tk.sheet(tk.ragged([(p * s, q * s) for p, q in P], .006, .0008, seed + i), .001 + .002 * i, .0014, lambda p, q: .003 * np.sin(q * 90 + i) ** 2, .006, seed, .002), ('#a8987a', '#6e6048'))
    a = np.linspace(0, 6.283, 40)[:-1]; R = .026 * s * (1 + .10 * np.sin(a * 3 + seed) + .06 * np.sin(a * 7 + seed * 2)); m = plate(np.stack([np.cos(a) * R, np.sin(a) * R], 1), .007 * s, .003 * s).rot('x', -90).move(0, .0075 * s, 0); b.wax(m, c, 9, 0, shine=.35)
    b.wax(add([tube([(np.cos(t) * .017 * s, .0125 * s, np.sin(t) * .017 * s) for t in np.linspace(0, 6.283, 25)], .0018 * s, 5), tube([(0, .0125 * s, -.010 * s), (0, .0125 * s, .010 * s)], .0022 * s, 5), tube([(-.007 * s, .0125 * s, .003 * s), (.007 * s, .0125 * s, .003 * s)], .0022 * s, 5)]), c, 9, 0, shine=.7)
    q = float(r.uniform(-14, 14)); [m.rot('y', q).move(x, y, z) for m, *_ in b.parts]; return b


def lots(S, cx, z, drawn=None):
    """fifteen lots of bone, each with the sign of a door burnt into it, in and about a wooden bowl"""
    b = kit.B(); r = rng(5); b.wood(lathe([(.0001, .010), (.075, .012), (.125, .040), (.150, .085), (.158, .086), (.134, .034), (.080, .0), (.0001, 0)], 44, wear=.002, seed=3).move(cx, H + .006, z), ('#6e4c2e', '#43301e'), 2.0)
    ws = [w for w, _ in RC.UPPER] + [w for w, _ in RC.LOWER]; P = [(np.cos(t) * .066, .040 + .006 * (i % 3), np.sin(t) * .066 * .9) for i, t in enumerate(np.linspace(0, 6.283, 8)[:-1])] + [(.0, .052, .0)] + [(-.27, .002, -.035), (-.235, .002, .075), (.255, .002, .065), (.225, .002, -.075), (.335, .002, .0), (-.345, .002, .035), (.0, .002, -.215)]
    for i, (w, p) in enumerate(zip(ws, P)):
        q = float(r.uniform(-30, 30)); k = .036 if i < 14 else .046; tl = float(r.uniform(-14, 14)) if i < 8 else 0.; f = lambda m: m.rot('x', -90 + (tl + 6 if i < 8 else 0)).rot('y', q).move(cx + p[0], H + .010 + p[1], z + p[2])
        a = np.linspace(0, 6.283, 26)[:-1]; b.bone(f(plate(np.stack([np.cos(a) * k * (1 + .03 * np.sin(a * 3 + i)), np.sin(a) * k], 1), .010, .003))); b.paint(f(add([plate(A(e, float) * k * (.50 if i < 14 else .02), .0012, .0002) for e in RC.EMB[w]]).move(0, 0, .0102)), '#7a2a1e' if i == 14 else '#3a2418', ink=.3); b.paint(f(add([plate(A(e, float) * k * (.62 if i < 14 else .02), .0012, .0002) for e in RC.EMB[w]]).move(0, 0, -.0012)), '#7a2a1e' if i == 14 else '#3a2418', ink=.3)
        if i == 14: V = b.parts[-3][0].V; s_ = S.stage(V); SPOTS['lot'] = [float(s_[:, 0].min()), float(s_[:, 1].min()), float(s_[:, 0].max()), float(s_[:, 1].max())]
    put(S, b, 'lots')


def keys(S, x, z, ws, chosen, k=1.0):
    """a ring of iron with a key for every open door, each bow cut with its door's sign; the chosen one laid straight, toward us"""
    b = kit.B(); R = .075 * k; cy = H + .010; ring_ = tube([(x + np.cos(t) * R, cy, z + np.sin(t) * R) for t in np.linspace(0, 6.283, 41)[:-1]], .0062 * k, 8, closed=True); b.iron(ring_, .1); q_ = S.stage(ring_.V); SPOTS['key_ring'] = [float(q_[:, 0].min()), float(q_[:, 1].min()), float(q_[:, 0].max()), float(q_[:, 1].max())]
    for i, w in enumerate(ws):
        t = np.radians(-90 + (i - (ws.index(chosen) if chosen else 1)) * 47); on_ = w == chosen; L = (.20 if on_ else .165) * k; g = mixk(RC.GLOW[w], on_); a = np.linspace(0, 6.283, 26)[:-1]; bow = .034 * k
        ring = plate(np.stack([np.cos(a) * bow, np.sin(a) * bow], 1), .008 * k, .002 * k, [np.stack([np.cos(a) * bow * .62, np.sin(a) * bow * .62], 1)]); P = [ring, box(-.0052 * k, .0052 * k, bow * .95, L, -.0045 * k, .0045 * k, .001), box(.004 * k, .034 * k, L - .045 * k, L - .032 * k, -.004 * k, .004 * k, .001), box(.004 * k, .028 * k, L - .016 * k, L - .003 * k, -.004 * k, .004 * k, .001)]
        f = lambda m: m.rot('x', 90).rot('y', -np.degrees(t) - 90 + 180).move(x + np.cos(t) * (R + bow * .55), cy + (.004 if on_ else -.002), z + np.sin(t) * (R + bow * .55))
        (b.brass if on_ else b.iron)(f(add(P))); b.paint(f(add([plate(A(e, float) * bow * .42, .004, .0004) for e in RC.EMB[w]])), g, ink=.5)
        V = np.concatenate([p[0].V for p in b.parts[-2:]]); s_ = S.stage(V); SPOTS['key_' + w] = [float(s_[:, 0].min()), float(s_[:, 1].min()), float(s_[:, 0].max()), float(s_[:, 1].max())]
    put(S, b)
def mixk(c, on_): return RC.mixc(c, .8 if on_ else .45)


RUL = (('drowned_king', True), ('bell_below', False), ('mother_of_brine', False)); NAMES = [q[0] for q in RUL]
def dress(S, cx, party=PARTY, sup=True):
    folk(S, cx, party); supplies(S, cx) if sup else None
    for i, p in enumerate(party): hero_place(S, cx, i, p)
    stub(S, cx, -1.28, 10.50)
    slates(S, cx - .98, 10.60)


def sworn(x, y, z, ry=7):
    """the vow sworn for this descent: a small writ, folded twice and laid open, the order's seal large at its foot"""
    import menus_things as MT
    b = kit.B(); w, d = .215, .190; r = rng(9); P = tk.ragged([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], .010, .0018, 33); rise = lambda u, v: .0020 * (1 + geo.fbm(np.stack([u * 14, v * 14, 0 * u], -1), 6, 3)) + .0062 * np.exp(-((v - .020) / .007) ** 2) + .020 * np.clip((v - .045) / .05, 0, 1) ** 2 + .006 * np.clip(np.abs(u) / (w / 2) * 2 - 1.3, 0, 1)
    b.add(tk.sheet(P, .001, .0016, rise, .007, 8, .001), 'sheet', '#dccca2', '#a48f63', (0, 0, 0, .6), shine=.04); W_ = [(-.078, .078, .066), (-.078, .066, .049), (-.078, .078, .032), (-.078, .020, .005), (-.078, .012, -.012)]
    b.paint(add([tube([(x0 + (x1 - x0) * t, float(rise(A([x0 + (x1 - x0) * t]), A([v]))[0]) + .0042 + 0 * t, v + .0012 * np.sin(t * 40 + v * 90)) for t in np.linspace(0, 1, 30)], .0013, 4) for x0, x1, v in W_]), '#4a3020', ink=0); MT.stamped(b, .046, -.040, .036, 1, .0045)
    for m, *_ in b.parts: m.rot('y', ry).move(x, y, z)
    return b
def slates(S, x, z): put(S, sworn(x + .02, H, z + .012), 'vow_0'); slip(S, 'slip_vow', x + .01, z - .190, .225, .085, 3, 9)      # the vow sworn for this descent: the order's wax on two strips of linen


def pillow(S, x, z, w=.32, c=('#2c4470', '#16233e')):
    """a small stuffed cushion, corded and tasselled in gold, pressed down a little in the middle by what lies on it -> the height it lies at"""
    b = kit.B(); k = w / .172
    def f(p):
        x_, y, z_ = p[..., 0], p[..., 1] - .028, p[..., 2]; u, v = np.abs(x_) / .078, np.abs(z_) / .056; r = np.maximum(u, v); pin = 1 - .13 * np.clip(1 - np.minimum(u, v) * 1.15, 0, 1); h = .027 * np.sqrt(np.clip(1 - np.clip(r / pin, 0, 1) ** 2.8, 0, 1)) + .0022; dent = .0070 * np.exp(-(z_ / .020) ** 2 - (x_ / .060) ** 4) * (y > 0)
        e = np.maximum(np.abs(x_) - .078 * pin, np.abs(z_) - .056 * pin); pl = .0016 * np.sin(np.arctan2(z_, x_) * 21 + 1) * np.clip(r - .45, 0, 1) * 2 + .0012 * np.sin(x_ * 150 + z_ * 60) * np.exp(-(z_ / .03) ** 2) * (y > 0); return kit.smax(np.abs(y) - h + dent, e, .007) + pl
    b.cloth(kit.surfy(lambda p: kit.smax(f(p), -p[..., 1] + .0004, .002), (-.090, -.002, -.068), (.090, .064, .068), .0030, 1), c, 900, .06, shine=.34, gloss=9)
    g = ('#d8ac48', '#7e5c22'); C = smooth_path([(-.077, .028, -.055), (0, .0265, -.0500), (.077, .028, -.055), (.0700, .0265, 0), (.077, .028, .055), (0, .0265, .0500), (-.077, .028, .055), (-.0700, .0265, 0), (-.077, .028, -.055)], 9)
    b.cord(add([tube(C + .0016 * np.stack([np.cos(np.arange(len(C)) * 1.25 + q), np.sin(np.arange(len(C)) * 1.25 + q), 0 * C[:, 0]], 1), .0024, 6) for q in (0, 3.14)]), g)
    for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        a, d = sx * .081, sz * .058; r = rng(3); b.cord(ball(.0070, .0066, .0070, 12).move(a, .024, d), g); b.cord(add([tube([(a, .021, d), (a + sx * .008 + r.normal() * .003, .010, d + sz * .007 + r.normal() * .003), (a + sx * .015 + r.normal() * .005, .0014, d + sz * .013 + r.normal() * .005)], [.0022, .0020, .0011], 5) for _ in range(11)]), g)
    for m, *_ in b.parts: m.V = m.V * k; m.move(x, H, z)
    put(S, b, 'pillow'); return H + .0535 * k


def great_key(S, x, y, z, world=None, L=.235, ry=8, name='go'):
    """the key of a door: a fourfold bow with the door's sign in it, a collar, a long shank, a bit cut with wards; bright where hands have held it"""
    b = kit.B(); a = np.linspace(0, 6.283, 90)[:-1]; R = .036 * (1 + .22 * np.cos(a * 4)); O = np.stack([np.cos(a) * R, np.sin(a) * R], 1); br = lambda m: b.brass(m, 0, ('#e6b94e', '#8a6424'), shine=1.15)
    br(plate(O, .0090, .0026, [O * .66])); [br(ball(.0062, .0062, .0062, 12).move(np.cos(t) * .0455, np.sin(t) * .0455, .0045)) for t in (1.571, 3.1416, 4.712)]
    if world: b.brass(add([plate(A(e, float) * .0215, .0050, .0008).rot('z', 90).move(0, 0, .002) for e in RC.EMB[world]]), 0, ('#e6b94e', '#8a6424'))
    X = np.linspace(.040, L - .040, 24); br(tube(np.stack([X, 0 * X, 0 * X + .0045], 1), np.where(X < .066, .0082 - .0024 * np.abs(np.sin((X - .040) * 240)), np.where(X > L - .052, .0066, .0050)), 14)); br(ball(.0066, .0066, .0066, 12).move(L - .036, 0, .0045))
    x0 = L - .092; B_ = [(x0, -.003), (x0, -.040), (x0 + .010, -.040), (x0 + .010, -.026), (x0 + .016, -.026), (x0 + .016, -.046), (x0 + .028, -.046), (x0 + .028, -.030), (x0 + .034, -.030), (x0 + .034, -.040), (x0 + .044, -.040), (x0 + .044, -.003)]; br(plate(A(B_), .0068, .0014).move(0, 0, .0011))
    for m, *_ in b.parts: m.V = m.V * (1, 1.25, 1.25); m.rot('x', 90).move(-L * .42, 0, 0).rot('y', ry).rot('x', KT).move(x, y + .003, z)
    put(S, b, name)


KT = -10.
def begin(S, cx, z=10.50, world=None): ribbon(S, cx, 10.318); y = pillow(S, cx, z); great_key(S, cx, y + .002, z - .050, world)


def hero_place(S, cx, i, p): deck(S, cx + DX[i], H, 11.17, p[3], (-7, 4, -3, 6)[i], name='deck_%d' % i, seed=i + 2, w=.135); slip(S, 'slip_%d' % i, cx + DX[i] * .985, 10.925, .245, .180, (3, -2, 2, -3)[i], i + 1)
def commissions(S, cx, z=10.84):
    import commission_things
    cloth(S, cx - .67, cx + .67, z - .165, z + .14, H, ('#4a2320', '#2c1412'))
    for i, (n, id, w) in enumerate(COM): thing(S, id, cx + (i - 2) * .268, H + .006, z + .030 + (.040 if slip is placecard else 0), w, 'com_' + n); slip(S, 'tag_' + n, cx + (i - 2) * .268 + (-.01, 0, 0, .012, 0)[i], z - .108, .232, .070, (2, -2, 1, -1, 3)[i], 20 + i, y=H + .006)      # room for a second line: what the Prior pays for it


def where(S, cx): hanging(S, cx - 1.29, 2.015, 11.0); S.lamp((cx - 1.1, 2.25, 10.1), '#ffcf9a', .34, .1, 5, .5)


def door(S):
    """we stand at the table before the open door; the company stands beside it. In the middle of the table the key lies on its cushion: take it, and the descent begins"""
    cx = CX; board(S, cx); dress(S, cx); commissions(S, cx); begin(S, cx, world='drowned'); where(S, cx)
    for i, (k, g) in enumerate(RUL): panel(S, cx + (i - 1) * .335, H, 11.205, .228, .325, 'ruler_%d' % i, g, seed=i, ry=(i - 1) * -9)
    return NAMES


def table(S):
    """way B: the same table seen from over it, as at the keepers'; the door's light falls over its far edge"""
    cx = CX; board(S, cx, 1.62, 11.62, 0.); P = lambda x, y: S.cam.at(x, y, H); T = S.cam
    a, b_ = P(462, 790), P(1138, 520); cloth(S, a[0], b_[0], a[2], b_[2], H, ('#4a2320', '#2c1412'))
    for i, (n, id, w) in enumerate(COM): p = P(800 + (i - 2) * 137, 640); thing(S, id, p[0], H + .006, p[2], w * (.80 if n != 'delve' else .64), 'com_' + n)
    for i, (k, g) in enumerate(RUL): p = P(800 + (i - 1) * 196, 402); panel(S, p[0], H + .012, p[2], .235, .31, 'ruler_%d' % i, g, 58, i)
    for i, (k, x, f, c) in enumerate(PARTY):
        y = 262 + i * 172; p, q = P(66, y + 66), P(436, y - 82); cloth(S, p[0], q[0], p[2], q[2], H, tuple(RC.mixc(v, .55) for v in c), 5 + i, .008); p = P(366, y); deck(S, p[0], H + .005, p[2], c, (-7, 4, -3, 6)[i], name='deck_%d' % i, seed=i + 2, w=.105)
        p = P(118, y); hid = 'rl_ash_cross' if k == 'vessel' else 'hand_' + k if 'hand_' + k in kit.MODELS else 'w_ash_staff'; thing(S, hid, p[0], H + .005, p[2], .135, 'hero_%d' % i)
    for id, x, y, w in (('food_2', 1262, 280, .23), ('light_2', 1470, 280, .19), ('medicine', 1262, 470, .18), ('tools', 1470, 470, .20), ('fl_heal', 1262, 650, .14)): p = P(x, y); thing(S, id, p[0], H, p[2], w, 'sup_' + id.split('_')[0])
    p = P(1470, 640); vow(S, p[0], H, p[2], 'vow_0', 3, s=1.5); p = P(800, 826); thing(S, 'rl_rusted_gate_key', p[0], H, p[2], .23, 'go', turn=0); p = P(1080, 230); return NAMES


def pack(S):
    """a hero's starting decks: the tied packs, and the chosen one untied on their cloth"""
    cx = CX; board(S, cx, 1.62, 11.62, 0.); P = lambda x, y: S.cam.at(x, y, H); a, b_ = P(372, 850), P(1540, 150); cloth(S, a[0], b_[0], a[2], b_[2], H, ('#3a4662', '#222a3c'), 9, .010)
    for i, c in enumerate((('#9a8a62', '#5a4e34'), ('#6478a4', '#323c56'), ('#7d8f9c', '#42505a'), ('#7a4a34', '#432618'))): p = P(196, 250 + i * 176); deck(S, p[0], H, p[2], c, (-5, 6, -4, 5)[i], name='pack_%d' % i, seed=i + 5, w=.125 if i else .14, tied=i != 1, n=12 if i != 1 else 1)


def wafers(S, n, x, z, seed=4):
    """so many Ostia, every one of them there: in stacks as a hand sets them down, the last few beside"""
    b = kit.B(); r = rng(seed); R0, h = .0300, .0082; left, stacks = int(np.ceil(n ** .90 * .62)), []                     # a wafer is seen as a wafer: thick enough that its edge shows, so there are fewer of them than were won, and more the more it was
    while left > 0: k = min(left, int(r.integers(2, 7) + min(5, n // 70)) if n > 24 else int(r.integers(1, 4))); stacks.append(k); left -= k
    stacks.sort(reverse=True); P = []                                                   # the tall ones at the back and in the middle, the rest round them
    P = [((i + .5 * (j % 2)) * .0660, j * .0600) for i in range(-9, 10) for j in range(-6, 7)]; P = sorted(P, key=lambda q: (q[0] * .80) ** 2 + (q[1] * 1.25) ** 2 + .0001 * q[0])[:len(stacks)]; order = sorted(range(len(P)), key=lambda i: -P[i][1] + .35 * abs(P[i][0])); a = np.linspace(0, 6.283, 53)[:-1]; W, C, G = [], [], []
    for k, i in zip(stacks, order):
        px, pz = P[i][0] + r.normal() * .003, P[i][1] + r.normal() * .003; lx, lz = r.normal(size=2) * .0011
        for j in range(k):
            q = R0 * (1 + .020 * np.sign(np.sin(a * 13))); m = plate(np.stack([np.cos(a) * q, np.sin(a) * q], 1), h * .94, .0011).rot('x', 90).rot('y', float(r.uniform(0, 360))); dx, dz = px + lx * j + r.normal() * .0026, pz + lz * j + r.normal() * .0026; m.move(x + dx, H + h * (j + 1), z + dz); W.append(m)
        top = H + h * k; ry = float(r.uniform(-50, 50)); e = [box(-.0032, .0032, 0, .0013, -.0185, .0185, .0003), box(-.0185, .0185, 0, .0013, -.0032, .0032, .0003)]; C.append(add(e).rot('y', ry).move(x + dx, top, z + dz)); G.append(tube([(x + dx + np.cos(t) * .0240, top + .0002, z + dz + np.sin(t) * .0240) for t in np.linspace(0, 6.283, 31)[:-1]], .0008, 4, closed=True))
    b.add(add(W), 'food', '#f8eecf', '#dcc796', (.06, .3), shine=.16, ink=.62); b.add(add(C), 'food', '#a5854e', '#86683a', (.1, .3), shine=.05, ink=.5); b.add(add(G), 'food', '#b0925c', '#8a6e40', (.1, .3), shine=.05, ink=.3)
    for i in range(min(9, 2 + n // 30)): t = r.uniform(3.6, 5.8); q = .031 * np.sqrt(len(stacks)) + r.uniform(.035, .075); b.add(ball(.0042, .0022, .0036, 8).move(x + np.cos(t) * q * 1.2, H + .002, z + np.sin(t) * q * .8), 'food', '#e2d2a8', '#b89c66', (.1, .3), ink=.6)
    put(S, b, 'won')


WON = int(os.environ.get('WON', 148))
def press(S):
    """the first descent is won: another door stands open, its key on the cushion; what was won lies stacked on the table, and the lantern is the way home"""
    cx = 1.94; board(S, cx); folk(S, cx); commissions(S, cx); begin(S, cx, world='rime'); stub(S, cx, -1.30, 10.46, .06, .34)
    for i, p in enumerate(PARTY): hero_place(S, cx, i, p)
    where(S, cx); thing(S, 'rl_drowned_lantern', cx, H, 11.24, .26, 'gift'); slip(S, 'slip_gift', cx + .30, 11.205, .31, .130, -2, 51); slip(S, 'slip_won', cx - .96, 10.375, .24, .095, 2, 52); slip(S, 'slip_doors', cx - .50, 10.345, .21, .058, -3, 53); slip(S, 'slip_home', cx + 1.06, 10.345, .24, .095, -2, 54); keys(S, cx - .52, 10.55, ['drowned', 'mire', 'foundry'], None, .80); wafers(S, WON, cx - .96, 10.545); lamp_home(S, cx + 1.13, 10.445)


def lamp_home(S, x, z):
    S.lamp((x, H + .12, z - .02), '#ffb45c', .95, .03, 6, .8); S.glows.append(((x, H + .10, z), .34, '#ffa850', .40)); q = S.stage(A((x, H, z))); SPOTS['home'] = [float(q[0]) - 62, float(q[1]) - 160, float(q[0]) + 62, float(q[1]) + 22]      # the camp's own lantern is set there by the overlay


EX = 2.62
def standing(S, cx, z, world):
    """the door that stands in no wall: a stone arch on its own sledge in the nave, propped with beams, its leaf thrown open; what lies behind it changes"""
    w, h = .98, 1.98; o = shell.arch(w + .46, h + .23, 'round', 22); i = shell.arch(w, h, 'round', 22); st = ('#686c70', '#45484c'); r = rng(8)
    T = [np.r_[0, 0]]; n = 13
    J = lambda q, k: q + 0 * k
    P, Q = [], []                                                                        # cut stones round the opening, each a little out of line
    for s_ in (-1, 1):
        y = .10
        while y < h - w / 2 - .02: dy = min(float(r.uniform(.20, .33)), h - w / 2 - y); a_, b_ = sorted((s_ * w / 2, s_ * (w / 2 + .23 + r.normal() * .012))); P.append(roughen(box(a_, b_, y + .004, y + dy - .004, r.normal() * .008, .30, .016, (4, 5, 4)), .004, 11, len(P), 2)); y += dy
    for k in range(n):
        a0, a1 = np.pi * k / n + .010, np.pi * (k + 1) / n - .010; t = np.linspace(a0, a1, 6); ro = w / 2 + .24 + (.07 if k == n // 2 else r.normal() * .010); ri = w / 2; pg = np.concatenate([np.stack([np.cos(t) * ro, np.sin(t) * ro], 1), np.stack([np.cos(t[::-1]) * ri, np.sin(t[::-1]) * ri], 1)]) + (0, h - w / 2); P.append(plate(pg, .30, .014).move(0, 0, float(r.normal() * .008) - (.02 if k == n // 2 else 0)))
    f = lambda m: m.move(cx, 0, z)
    for j, m in enumerate(P): S.add(f(m), 'stone', RC.mixc(st[0], float(r.uniform(.90, 1.10))), st[1], (0, .8, 0), shine=.06)
    wd = ('#5f452c', '#38271a')
    for m in [box(-.98, .98, 0, .12, -.10, .02, .012), box(-.98, .98, 0, .12, .28, .40, .012)] + [box(s_ * .90 - .07, s_ * .90 + .07, .02, .10, -.30, .62, .010) for s_ in (-1, 1)]: S.add(f(m), 'wood', *wd, (1.6, 0, .3, .5), shine=.1)
    for s_ in (-1, 1): S.add(f(tube([(s_ * .94, .08, .10), (s_ * .66, 1.42, .16)], .042, 9)), 'wood', *wd, (1.6, 0, .3, .5), shine=.1); S.add(f(add([ringy_(s_ * .70, 1.24, .15, .052), ringy_(s_ * .90, .22, .11, .052)])), 'straw', '#94804f', '#5e4e30', ink=.8)
    S.add(f(plate(shell.arch(w * 1.04, h * 1.02, 'round', 22), .01).move(0, 0, .29)), 'plain', '#000000', tag='opens_' + world, ink=0, shadow=False)
    # the leaf, thrown open toward us on its left side
    L = []; lw = w / 6
    for k in range(6): x0 = k * lw; xm = x0 + lw / 2 - w / 2; top = h - w / 2 + np.sqrt(max((w / 2) ** 2 - (abs(xm) + lw * .36) ** 2, .002)); L.append(box(x0 + .003, x0 + lw - .003, .125, top, 0, .045, .006, (2, 10, 1)))
    hinge = lambda m: f(m.rot('y', 99).move(-w / 2 + .012, 0, .02)); D = hinge(add(L)); V = D.V
    if V[:, 2].mean() > z + .02: hinge = lambda m: f(m.rot('y', -99).move(-w / 2 + .012, 0, .02)); D = hinge(add([q for q in [box(k * lw + .003, (k + 1) * lw - .003, .125, h - w / 2 + np.sqrt(max((w / 2) ** 2 - (abs(k * lw + lw / 2 - w / 2) + lw * .36) ** 2, .002)), 0, .045, .006, (2, 10, 1)) for k in range(6)]]))
    S.add(D, 'wood', '#5a4634', '#33261a', (2.2, 0, .3, .5), shine=.12); S.add(hinge(add([box(.0, w * .94, y, y + .055, -.012, .057, .005) for y in (.42, 1.30)] + [ball(.016, .016, .010, 10).move(x, y + .027, -.014) for y in (.42, 1.30) for x in np.linspace(.08, w * .88, 6)])), 'iron', '#5a5e68', '#4a2e20', (.2, 6, .3), shine=.6)
    q = S.stage(A((cx, h * .5, z))); SPOTS['standing'] = [float(q[0]), float(q[1])]
def ringy_(x, y, z, r): return add([tube([(x + np.cos(t) * r, y + o + .010 * np.sin(t), z + np.sin(t) * r) for t in np.linspace(0, 6.283, 20)], .009, 6) for o in (-.018, 0, .018)])


def road(S, x0, x1, z, best=3):
    """the endless road as it is told: a strip of linen half unrolled, a small door for every world and a small waystone after it; the rest of the strip is still on its roll"""
    cloth(S, x0, x1, z - .125, z + .175, H, ('#a39472', '#6f6248'), 7, .004); b = kit.B(); r = rng(6); y = H + .0045; f = lambda t: z - .006 + .020 * np.sin((t - x0) * 5.2)
    q_ = np.linspace(z - .122, z + .172, 9); b.cloth(tube(np.stack([0 * q_ + x1, 0 * q_ + H + .036, q_], 1), .036, 30), ('#b9aa86', '#83745a')); b.paint(tube([(x1 + np.cos(t) * (.032 - t * .0011), H + .036 + np.sin(t) * (.032 - t * .0011), z - .1235) for t in np.linspace(0, 20, 130)], .0012, 4), '#5c4e36', ink=0); b.wood(tube([(x1, H + .036, z - .150), (x1, H + .036, z + .200)], .0085, 12), ('#6a4428', '#3e2614')); [b.wood(ball(.015, .015, .012, 14).move(x1, H + .036, q), ('#6a4428', '#3e2614')) for q in (z - .155, z + .206)]
    T = np.arange(x0 + .03, x1 - .05, .030); b.paint(add([box(t, t + .017, y, y + .0012, -.0028, .0028, .0004).rot('y', 0).move(0, 0, float(f(t))) for t in T]), '#6d2a20', ink=.0)
    n = 4; X = np.linspace(x0 + .10, x1 - .20, n * 2 - 1); a = np.linspace(0, np.pi, 14); arch = lambda w, h, k=0.: np.concatenate([[(-w / 2 - k, 0), (w / 2 + k, 0)], np.stack([np.cos(a) * (w / 2 + k), h - w / 2 + np.sin(a) * (w / 2 + k)], 1)])
    for i, x in enumerate(X):
        zz = float(f(x)) + .010; g = lambda m, ry=float(r.uniform(-7, 7)): m.rot('y', ry).move(x, y, zz)
        if i % 2 == 0:                                                                   # a world
            w_, h_ = .074, .128; lit = i == 0; b.stone(g(plate(arch(w_, h_, .021), .040, .004, [arch(w_, h_) + (0, .014)])), ('#8d8b85', '#5e5b57')); b.stone(g(box(-.066, .066, 0, .010, -.012, .052, .003)), ('#7d7b76', '#54524e'))
            if lit: b.glow(g(plate(arch(w_ * 1.16, h_ * 1.10), .003).move(0, 0, .034)), '#33246e', .55, ink=.2); [b.glow(g(tube([(np.cos(t + k_ * 2.094) * .0066 * t ** 1.25, .066 + np.sin(t + k_ * 2.094) * .0092 * t ** 1.25, .030) for t in np.linspace(.35, 4.6, 26)], np.linspace(.0012, .0062, 26), 6)), c_, p_, ink=.25) for k_, c_, p_ in ((0, '#a48cff', .95), (1, '#5f8fd0', .85), (2, '#c07a5a', .80))]; S.lamp((x, H + .07, zz - .06), '#8f7dff', .16, .02, 4, 2.6)      # what turns behind the great door, small: a flat violet square in a round arch before (round 4)
            else:
                lf_ = lambda u0, u1: A([(u0, .0)] + [(u1, .0)] + [(u_, h_ - w_ / 2 + (max(0, (w_ / 2) ** 2 - u_ ** 2)) ** .5) for u_ in np.linspace(u1, u0, 5)])
                for q_ in range(3): e0 = -w_ / 2 + w_ / 3 * q_; m_ = plate(lf_(e0 + .0008, e0 + w_ / 3 - .0008), .008, .0012).move(0, 0, .012); m_.T = m_.V[:, [1, 0, 2]].copy(); b.wood(g(m_), ('#7c5636', '#46301c'), 2.0, .3)      # three upright boards
                b.iron(g(add([plate(A([(-w_ * .50, q - .0042), (w_ * .18, q - .0036), (w_ * .30, q), (w_ * .18, q + .0036), (-w_ * .50, q + .0042)]), .003, .0006).move(0, 0, .0095) for q in (.032, .078)])), .2); b.iron(g(tube([(w_ * .30 + np.cos(t) * .0062, .052 + np.sin(t) * .0062, .0085) for t in np.linspace(0, 6.283, 15)[:-1]], .0015, 5, closed=True)), .1)      # two strap hinges, a ring
        else:                                                                            # a waystone, a light on its shoulder
            O = [(-.031, 0), (.033, 0), (.029, .062), (.020, .083), (.002, .091), (-.018, .084), (-.028, .060)]; b.stone(g(roughen(plate(A(O), .024, .004), .0010, 60, i, 2)), ('#a8a9a2', '#70726e')); b.paint(g(add([plate(A([(q, .030), (q + .0028, .030), (q + .0028, .042), (q, .042)]), .001).move(0, 0, -.0022) for q in np.linspace(-.016, .012, 5)] + [plate(arch(.016, .022) + (0, .050), .001).move(0, 0, -.0022)])), '#2a2826', ink=0); b.flame(tuple(g(Mesh(A([[.012, .088, .010]]), np.zeros((0, 3), int))).V[0]), .026)
        q = S.stage(A((x, H, zz - .03))); SPOTS['road_%d' % i] = [float(q[0]), float(q[1])]
    put(S, b, 'road'); S_[0] = S; [face('road_%d' % i, [[X[j] - .10, H + .0065, z - .040], [X[j] + .10, H + .0065, z - .040], [X[j] + .10, H + .0065, z - .110], [X[j] - .10, H + .0065, z - .110]]) for i, j in ((q, q) for q in range(7))]; placecard(S, 'road_best', (x0 + x1) / 2 - .50, z - .315, .40, .064, 2, 44)      # how far anyone has come, on a card of its own beside the cushion; a flag at the third stone said nothing (round 4)
def tk_flag(x, y, z): g = grid(lambda u, v: (x + u * .052, y - v * (.040 - .0 * u) - .004 * np.sin(u * 5), z + .008 * np.sin(u * 6.5)), 14, 6); g2 = g.copy(); g2.F = g2.F[:, ::-1]; g2.V = g2.V + (0, 0, .0012); return add([g, g2])


def dusk(S, k=.12):
    """the wall and its doors fall into the dark, so that what stands before them stands free"""
    for l in S.lamps:
        if l['p'][2] > RZ - 1.1: l['k'] = l['k'] * k
    S.glows = [q for q in S.glows if not (q[0][2] > RZ - .8)]
def endless(S):
    """the endless descent: the great door in the middle stands open on whatever comes; its chains and its lock lie where they fell. On the table the road is laid out, world and waystone and world, and the key lies on its cushion"""
    cx = 0.; board(S, cx); where(S, cx); S.lamp((cx, 1.5, RZ - .6), '#8f7dff', 1.5, .5, 8, .35); dress(S, cx, [(k, x + {'duelist': -.12, 'elementalist': -.06, 'bulwark': .14, 'vessel': .10}[k], f, c) for k, x, f, c in PARTY]); road(S, cx - .62, cx + .60, 10.94); begin(S, cx)
ENDLESS = 'spire'


def main(a):
    n, out, sc, spp = a[0], a[1], float(a[2]) if len(a) > 2 else .5, float(a[3]) if len(a) > 3 else .45
    q = SCENES[n]; (__import__('great_door').opened() if n == 'endless' else None); S = church(q['cam']); lights(S, q['world'], x=q.get('x')); rulers = q['f'](S) or []; im = S.shot(sc, (-160, -100, 1760, 1100) if '--wide' in a else (0, 0, 1600, 1000), spp=spp).astype(np.float32)
    for w in q.get('open', [q['world']]): im = beyond(S, im, w)
    for i, k in enumerate(rulers): im = portrait(S, im, 'ruler_%d' % i, k, 1.0 if i == 0 else .72)
    SPOTS['_cam'] = {k: float(v) for k, v in S.cam.items()}; SPOTS['_mid'] = [q.get('x') or S.cam['cx'], H, 10.8]
    if n == 'endless':                                                                   # the doorway is left clear: the swirl turns behind it
        op = S.g['tag'] == {t: i for i, t in enumerate(S.tags)}['opens_great']; op = op * (1 - getattr(S, 'men', 0 * op)); ys, xs = np.nonzero(op > .5); sc_ = im.shape[1] / 1600; SPOTS['swirl'] = [float(xs.min() / sc_), float(ys.min() / sc_), float(xs.max() / sc_), float(ys.max() / sc_)]; Image.fromarray((np.dstack([np.clip(im, 0, 1), 1 - cv2.GaussianBlur(op.astype(np.float32), (0, 0), .5)]) * 255 + .5).astype(np.uint8), 'RGBA').save(out.replace('.jpg', '.png'))
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(out, quality=94); SPOTS['_face'] = FACE; json.dump(SPOTS, open(out.rsplit('.', 1)[0] + '.json', 'w'), indent=1); print(out, im.shape)
over = lambda px, sy0, sy1, z0=Z0_, z1=Z1_, cx=CX: tc.Cam(**ts.solve(H, z0, z1, sy0, sy1, px, cx))
SIX = [w for w, _ in RC.LOWER]
SCENES = dict(door=dict(cam=FRONT, f=door, world='drowned'), table=dict(cam=over(560, 985, 120), f=table, world='drowned'), pack=dict(cam=over(600, 1010, 40), f=pack, world='drowned'), press=dict(cam=tc.Cam(**dict(FRONT, cx=1.94)), f=press, world='rime', open=['rime', 'drowned', 'foundry']),
              endless=dict(cam=tc.Cam(**dict(FRONT, cx=0.)), f=endless, world='great', x=0., open=[]))
if __name__ == '__main__': main(sys.argv[1:])
