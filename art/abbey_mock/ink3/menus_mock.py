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
        [m.rot('y', 9).move(-.012, -t + .0035, .006) for m, *_ in b.parts[1:]]; b.parts = b.parts[:2]; b.cord(tube(smooth_path([(-.098, .003, .070), (-.050, .012, .048), (-.012, .012, .058), (.026, .012, .030), (.060, .012, .040), (.098, .003, .006), (.108, .003, -.040), (.090, .003, -.082)], 7), .0026, 6), c)
        for m, *_ in b.parts: m.rot('y', ry).move(x, y, z)
        put(S, b, name); return
    b.cord(add([tube([(-w / 2 - .002, 0, 0), (-w / 2 - .002, t + .004, 0), (w / 2 + .002, t + .004, 0), (w / 2 + .002, 0, 0)], .0030, 6), tube([(0, 0, -d / 2 - .002), (0, t + .004, -d / 2 - .002), (0, t + .004, d / 2 + .002), (0, 0, d / 2 + .002)], .0030, 6), tube(smooth_path([(0, t + .006, 0), (.020, t + .016, .010), (.030, t + .006, .022), (.004, t + .006, .002), (-.022, t + .015, .012), (-.030, t + .005, .026)], 5), .0024, 5)]), c)
    for m, *_ in b.parts: m.rot('y', ry).move(x, y, z)
    put(S, b, name)


def panel(S, x, y, z, w, h, name, gilt=False, lean=14, seed=1):
    """a small painted board with an arched head in a frame, leaning on a peg behind: a ruler's likeness (the picture itself is laid on by portrait())"""
    o = lambda k: shell.arch(w - 2 * k, h - 2 * k, 'round', 14, 0, k); q = np.radians(lean); R = lambda m: m.rot('x', lean).move(x, y, z)
    S.add(R(plate(o(0), .020, .003)), 'wood', '#5a3c24', '#3a2616', (1.6, 0, .2, .4), shine=.15); S.add(R(plate(o(0), .010, .002, [o(.020)]).move(0, 0, -.014)), *(('brass', '#c09238', '#6a4a20', (.02,)) if gilt else ('wood', '#7a5634', '#4c321e', (1.6, 0, .2, .5))), shine=.5 if gilt else .2)
    inner = o(.021); P = np.c_[inner, np.full(len(inner), -.0112)]; M = Mesh(P.copy(), np.zeros((0, 3), int)); V = R(M).V; SPOTS[name] = dict(poly=S.stage(V).tolist(), size=[w - .042, h - .042]); SPOTS['_%s_z' % name] = float(S.toC(V.mean(0))[2])


def portrait(S, im, name, key, dim=1.0):
    """the ruler painted on the board: their drawn head on a dark ground, in the light that falls on the board"""
    J = json.load(open(os.path.join(ROOT, 'data/rigs_li/%s.json' % key))); t = Image.open(os.path.join(RIG, key, 'full.webp')).convert('RGBA'); fb = J['full_box']; px = t.width / fb[2]; cw, ch = J['canvas']; g = FRAMES.get(key, (.12, .08, .76, .62)); a, b = cw * g[0], ch * g[1]; w_ = cw * g[2]; P = A(SPOTS[name]['poly']); W, H_ = SPOTS[name]['size']; h_ = w_ * H_ / W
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
FRONT = tc.Cam(cx=CX, cz=8.86, E=1.98, HZ=178., FL=960., th=0.0, ph=0.0)
Z0_, Z1_ = 10.34, 11.26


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


def board(S, cx, w=1.55, z1=Z1_, worn=.10): pr.table(S, cx - w, cx + w, Z0_, z1, H, .06, 4, 4, ('#5e4028', '#3a2718'), worn=worn)


BOOT = 112.        # its sole away from us
COM = [('hunt', 'rl_rearguard_horn', .25), ('road', 'rl_spurred_boot', .21), ('purge', 'rl_drum_of_the_charge', .23), ('delve', 'rl_canary_cage', .25), ('escort', 'rl_pilgrim_badge', .20)]
SUP = [('food_2', 1.01, 10.55, .21), ('light_2', 1.33, 10.88, .17), ('fl_heal', 1.51, 10.88, .13), ('medicine', 1.15, 10.86, .14), ('tools', 1.24, 10.55, .18)]
DX = (-1.24, -.86, .66, 1.00)          # where each hero's cards lie on the board, before them
PARTY = [('elementalist', -1.82, False, ('#3f7f98', '#1f4654')), ('duelist', -1.04, False, ('#98403c', '#541e1c')), ('bulwark', 1.10, True, ('#6478a4', '#323c56')), ('vessel', 1.92, True, ('#b3a588', '#6d6248'))]


def folk(S, cx, party=PARTY, z=13.0):
    for i, (k, x, f, c) in enumerate(party):
        hero(S, k, cx + x, z + .10 * (abs(x) > 1), f, side=1 if x < 0 else -1, tag='hero_%d' % i)


def stub(S, cx, x, z, h=.15, k=.30):
    b = kit.B(); ts.candle(b, (cx + x, z), H, h, .021); put(S, b); S.lamp((cx + x, H + h + .09, z - .02), '#ffb45c', k, .02, 5, 1.2); S.glows.append(((cx + x, H + h + .05, z), .22, '#ffae58', .45))


def supplies(S, cx):
    for id, x, z, w in SUP: thing(S, id, cx + x, H, z, w, 'sup_' + id.split('_')[0])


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
    b = kit.B(); R = .075 * k; cy = H + .010; b.iron(tube([(x + np.cos(t) * R, cy, z + np.sin(t) * R) for t in np.linspace(0, 6.283, 41)[:-1]], .0052 * k, 8, closed=True), .1)
    for i, w in enumerate(ws):
        t = np.radians(-90 + (i - ws.index(chosen)) * 47); on_ = w == chosen; L = (.20 if on_ else .165) * k; g = mixk(RC.GLOW[w], on_); a = np.linspace(0, 6.283, 26)[:-1]; bow = .034 * k
        ring = plate(np.stack([np.cos(a) * bow, np.sin(a) * bow], 1), .008 * k, .002 * k, [np.stack([np.cos(a) * bow * .62, np.sin(a) * bow * .62], 1)]); P = [ring, box(-.0052 * k, .0052 * k, bow * .95, L, -.0045 * k, .0045 * k, .001), box(.004 * k, .034 * k, L - .045 * k, L - .032 * k, -.004 * k, .004 * k, .001), box(.004 * k, .028 * k, L - .016 * k, L - .003 * k, -.004 * k, .004 * k, .001)]
        f = lambda m: m.rot('x', 90).rot('y', -np.degrees(t) - 90 + 180).move(x + np.cos(t) * (R + bow * .55), cy + (.004 if on_ else -.002), z + np.sin(t) * (R + bow * .55))
        (b.brass if on_ else b.iron)(f(add(P))); b.paint(f(add([plate(A(e, float) * bow * .42, .004, .0004) for e in RC.EMB[w]])), g, ink=.5)
        V = np.concatenate([p[0].V for p in b.parts[-2:]]); s_ = S.stage(V); SPOTS['key_' + w] = [float(s_[:, 0].min()), float(s_[:, 1].min()), float(s_[:, 0].max()), float(s_[:, 1].max())]
    put(S, b)
def mixk(c, on_): return RC.mixc(c, .8 if on_ else .45)


RUL = (('drowned_king', True), ('bell_below', False), ('mother_of_brine', False)); NAMES = [q[0] for q in RUL]
def dress(S, cx, party=PARTY):
    folk(S, cx, party); supplies(S, cx)
    for i, p in enumerate(party): deck(S, cx + DX[i], H, 11.03, p[3], (-7, 4, -3, 6)[i], name='deck_%d' % i, seed=i + 2, w=.135)
    stub(S, cx, -1.44, 10.70)


def door(S):
    """way A: we stand at the table before the open door; the company stands beside it"""
    cx = CX; board(S, cx); cloth(S, cx - .82, cx + .82, Z0_ + .012, 10.79, H, ('#4a2320', '#2c1412')); dress(S, cx)
    for i, (n, id, w) in enumerate(COM): thing(S, id, cx + (i - 2) * .325, H + .006, 10.58, w * (.76 if n == 'delve' else 1), 'com_' + n, turn=BOOT if n == 'road' else None)
    for i, (k, g) in enumerate(RUL): panel(S, cx + (i - 1) * .275, H, 11.04, .195, .28, 'ruler_%d' % i, g, seed=i)
    vow(S, cx - 1.16, H, 10.62, 'vow_0', 3, s=1.5); return NAMES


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


def press(S):
    """the first descent is won: another door stands open, and what waits at its threshold"""
    cx = 1.94; board(S, cx); cloth(S, cx - .82, cx + .82, Z0_ + .012, 10.79, H, ('#4a2320', '#2c1412')); folk(S, cx)
    for i, p in enumerate(PARTY): deck(S, cx + DX[i], H, 11.03, p[3], (-7, 4, -3, 6)[i], name='deck_%d' % i, seed=i + 2, w=.135)
    thing(S, 'rl_drowned_lantern', cx, H, 11.10, .25, 'gift'); keys(S, cx - .58, 10.75, ['drowned', 'mire', 'rime', 'foundry'], 'rime', 1.0)
    for i, (n, id, w) in enumerate(COM): thing(S, id, cx - .14 + i * .225, H + .006, 10.62 + .03 * (i % 2), w * .78, 'com_' + n, turn=BOOT if n == 'road' else None)
    stub(S, cx, -1.44, 10.70, .06, .34); thing(S, 'ostia', cx - 1.12, H, 10.62, .24, 'won'); lamp_home(S, cx + 1.16, 10.66)


def lamp_home(S, x, z):
    S.lamp((x, H + .12, z - .02), '#ffb45c', .95, .03, 6, .8); S.glows.append(((x, H + .10, z), .34, '#ffa850', .40)); q = S.stage(A((x, H, z))); SPOTS['home'] = [float(q[0]) - 62, float(q[1]) - 160, float(q[0]) + 62, float(q[1]) + 22]      # the camp's own lantern is set there by the overlay


def endless(S):
    """the endless descent: no one door; fifteen lots in a bowl, the first of them drawn"""
    cx = 0.0; board(S, cx); cloth(S, cx - .82, cx + .82, Z0_ + .012, 11.02, H, ('#2c3140', '#181b26')); dress(S, cx, [(k, x + (-.12 if x < 0 else .04), f, c) for k, x, f, c in PARTY]); lots(S, cx, 10.72); thing(S, 'rl_tally_stick', cx - .62, H + .006, 10.62, .24, 'best'); vow(S, cx - 1.16, H, 10.62, 'vow_0', 3, s=1.5)


def main(a):
    n, out, sc, spp = a[0], a[1], float(a[2]) if len(a) > 2 else .5, float(a[3]) if len(a) > 3 else .45
    q = SCENES[n]; S = church(q['cam']); lights(S, q['world'], x=q.get('x')); rulers = q['f'](S) or []; im = S.shot(sc, (-160, -100, 1760, 1100) if '--wide' in a else (0, 0, 1600, 1000), spp=spp).astype(np.float32)
    for w in q.get('open', [q['world']]): im = beyond(S, im, w)
    for i, k in enumerate(rulers): im = portrait(S, im, 'ruler_%d' % i, k, 1.0 if i == 0 else .72)
    SPOTS['_cam'] = {k: float(v) for k, v in S.cam.items()}; SPOTS['_mid'] = [q.get('x') or S.cam['cx'], H, 10.8]
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(out, quality=94); json.dump(SPOTS, open(out.rsplit('.', 1)[0] + '.json', 'w'), indent=1); print(out, im.shape)
over = lambda px, sy0, sy1, z0=Z0_, z1=Z1_, cx=CX: tc.Cam(**ts.solve(H, z0, z1, sy0, sy1, px, cx))
SIX = [w for w, _ in RC.LOWER]
SCENES = dict(door=dict(cam=FRONT, f=door, world='drowned'), table=dict(cam=over(560, 985, 120), f=table, world='drowned'), pack=dict(cam=over(600, 1010, 40), f=pack, world='drowned'), press=dict(cam=tc.Cam(**dict(FRONT, cx=1.94)), f=press, world='rime', open=['rime', 'drowned', 'foundry']),
              endless=dict(cam=tc.Cam(**dict(FRONT, cx=0.0)), f=endless, world='all', x=0.0, open=SIX))
if __name__ == '__main__': main(sys.argv[1:])
