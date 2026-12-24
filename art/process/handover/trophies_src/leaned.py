"""The view leaned in over the step of a door: the three things on their cloth, a tag at each (mockups, 2026-12-24): python3 leaned.py out.jpg two|turn [scale]"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, '../inventory_src')]
from invkit import *
import table_shop as ts, rulers
TOP = 1.034; CAM = dict(cx=-.02, cz=2.32481, E=2.73395, HZ=500.0, FL=1380.0, th=0.0, ph=.8993); C = tc.Cam(**CAM); P = lambda *q, y=TOP: tk.lay(C, q, y)
STONE = ('#5e7670', '#3e5450')
def light(lit): return dict(lamps=[[[.95, 1.62, 3.95], '#ffae60', 3.1 if lit else .55, .05, 1.2], [[-.05, 2.3, 2.4], '#ffc890', 1.0 if lit else 1.25, .12, .3], [[0, 1.5, 5.2], '#6fc6cc', .85, .20, .6]], amb=[.034, .040, .046], expo=1.45, vig=.95, focus=[0, .05])
SPOT = {'rx_bell_below': (392, 470, .50), 'rx_drowned_king': (800, 456, .50), 'rx_mother_of_brine': (1196, 470, .50)}
class T_: table = C; top = TOP; P = staticmethod(lambda *q, y=None: tk.lay(C, q, TOP if y is None else y))


def ground(S):
    r = rng(5); B = []
    for i in range(-3, 4):      # the church's flags before the step
        for j in range(2): x0, z0 = i * .66 + (j % 2) * .3, 2.35 + j * .42; B.append(box(x0 + .010, x0 + .650, TOP - .30, TOP - .20 + r.normal() * .003, z0 + .010, z0 + .410, .014, (8, 1, 7), .006, int(r.integers(1e6)), 5))
    S.add(add(B), 'stone', '#5a5650', '#43403c', (.2, .8, .3), shine=.05)
    f = P((60, 838), (1540, 838)); z0 = f[0, 1]; B = []; xs = (-1.55, -.62, .40, 1.50)      # the step, three stones of the drowned door, hollowed by feet
    for a, b in zip(xs, xs[1:]): m = box(a + .004, b - .004, TOP - .22, TOP, z0, 4.62, .022, (34, 4, 34), .006, int(a * 90) & 255, 5); m.V[:, 1] -= .016 * np.exp(-(m.V[:, 0] / .5) ** 2) * (m.V[:, 1] > TOP - .02); B.append(m)
    S.add(add(B), 'stone', *STONE, (.3, .6, .5), shine=.22)
    for s in (-1, 1):           # the jambs, and what the sea has left on them
        J = [box(s * (1.02 + .02 * r.random()) - (.0 if s > 0 else .52), s * (1.02 + .02 * r.random()) + (.52 if s > 0 else 0), TOP + k * .30 + .003, TOP + (k + 1) * .30 - .003, 4.40, 4.95, .02, (6, 5, 6), .010, 20 + k + s, 5) for k in range(3)]; S.add(add(J), 'stone', *STONE, (.3, .6, .5), shine=.2)
        b = kit.B()
        for k in range(4): b.barnacles((s * (1.03 + .02 * k), TOP + .005, 4.36 - .16 * k), 6, .017, 7 + k + s)
        b.weed([(s * 1.10, TOP + .010, 4.37), (s * 1.07, TOP + .014, 4.28), (s * 1.10, TOP + .010, 4.17), (s * 1.05, TOP + .012, 4.05)], .020, 3 + s); put_in(S, b)
    g = grid(lambda u, v: ((u - .5) * 3, TOP - .10 - .5 * v, 4.62 + v * 2.5), 40, 40); g.T = g.V[:, [0, 2, 1]].copy(); S.add(g, 'water', '#16383c', '#0a1c20', shine=.9)      # behind the threshold black water begins


def cloth(S):
    q = P((214, 250), (1392, 246), (1452, 806), (152, 810)); f = lambda x, z: .0035 * (1 + geo.fbm(np.stack([x * 4, z * 5, 0 * x], -1), 9, 2)) + sum(k * np.exp(-((x - a - .012 * np.sin(z * 7 + a * 9)) / .014) ** 2) for a, k in ((-.33, .008), (.33, .009))) + .007 * np.exp(-((z - 3.45 - .01 * np.sin(x * 6)) / .014) ** 2)
    S.add(tk.sheet(tk.ragged(q, .02, .005, 11), TOP + .001, .004, f, .014, 5, .008), 'cloth', '#4a1c1a', '#2e100e', (0, 560, .2, .05), shine=.03); e = P((236, 268), (1370, 264), (1428, 788), (176, 792)); S.add(tk.rule(np.concatenate([e, e[:1]]), TOP + .0125, .0022, f), 'straw', '#a08546', '#6a5628', ink=.3)


TAGS = (('rx_bell_below', 266, 652), ('rx_drowned_king', 674, 652), ('rx_mother_of_brine', 1070, 652)); TW, TH = 252, 116
def tags(S, which):
    for k, (id, x, y) in enumerate(TAGS):
        if id not in which: continue
        b = kit.B(); ts.tag(b, T_, x, y, TW, TH, (SPOT[id][0] - 30, SPOT[id][1] + 70, .03), k + 3, .012, nail=False); put_in(S, b)


def outline(im, id, sc):
    """not yet slain: dust lies on the cloth but where the thing will stand, so its shape is there before it is"""
    x, y, m = SPOT[id]; g, o, w = cut(CAM, light(True), id, (x, y), TOP + .012, m, 1.5); a = np.zeros((1000, 1600), np.float32); q = np.asarray(g.resize((int(w[0]), int(w[1])), Image.LANCZOS), np.float32)[..., 3] / 255; X, Y = int(o[0]), int(o[1]); a[Y:Y + q.shape[0], X:X + q.shape[1]] = q
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)); a = cv2.GaussianBlur(a, (0, 0), 2.2); a = np.clip((a - .35) / .3, 0, 1); yy, xx = np.mgrid[0:1000, 0:1600]; r = rng(3); n = cv2.resize(r.random((250, 400)).astype(np.float32), (1600, 1000), interpolation=cv2.INTER_CUBIC) * .5 + cv2.resize(r.random((60, 96)).astype(np.float32), (1600, 1000), interpolation=cv2.INTER_CUBIC) * .5 + cv2.GaussianBlur(r.random((1000, 1600)).astype(np.float32), (0, 0), .9) * 1.1 - .45
    d = np.hypot((xx - x) / 205, (yy - y - 4) / 165); fade = np.clip((1.12 - d) / .5, 0, 1); n = np.clip((n - .35) * 1.5, 0, 1.2); dust = fade ** .7 * (.18 + .62 * n) * (1 - a); rim = cv2.GaussianBlur(np.abs(cv2.Laplacian(a, cv2.CV_32F, ksize=5)), (0, 0), 1.3); rim = np.clip(rim / max(rim.max(), 1e-3) * 1.4, 0, 1) * fade
    z = lambda q: cv2.resize(q.astype(np.float32), im.size, interpolation=cv2.INTER_LINEAR)[..., None]; b = np.asarray(im, np.float32); b = b * (1 - .55 * z(dust)) + np.array((176, 158, 132)) * .62 * z(dust) * .75; b = b * (1 - .30 * z(a * fade)); b = b + (np.array((206, 188, 158)) - b) * z(rim) * .17; return Image.fromarray(np.clip(b, 0, 255).astype(np.uint8))


def build(state):
    lit = state == 'turn'; S = scene(CAM, light(lit)); ground(S); cloth(S); have = list(SPOT) if lit else ['rx_bell_below', 'rx_drowned_king']
    for id in have:
        x, y, m = SPOT[id]
        if not (lit and id == 'rx_drowned_king'):      # what had run out of them has long dried
            c_ = C.at(x, y, TOP); lay(S, id, (c_[0], 0, c_[2]), TOP + .010, m, skip=[i for i in shoot.parts(id)[1].nofit])
    tags(S, have); b = kit.B(); q = C.at(1480, 330, TOP); b.iron(lathe([(.0001, 0), (.062, 0), (.074, .006), (.084, .020), (.080, .021), (.066, .008), (.0001, .006)], 32, wear=.001, seed=3).move(q[0], TOP, q[2]), .2); h, r = .20, .030; b.wax(lathe([(r * 1.1, 0), (r, .012), (r * .96, h * .6), (r * .92, h - .004), (r * .5, h), (.0001, h - .004)], 24).move(q[0], TOP + .004, q[2]), '#d6c69a', h, .5 if lit else 0)
    if lit: b.flame((q[0], TOP + h + .004, q[2]), .085, 1.2, seed=4); b.lights = []; S.glows.append(((q[0] - .06, TOP + h + .05, q[2]), .30, '#ffae58', .5))
    else: b.dark(tube([(q[0], TOP + h, q[2]), (q[0] + .003, TOP + h + .020, q[2])], .0028, 6))
    x0 = float(C.stage(A((q[0], TOP, q[2])))[0]); zc = q[2]      # it stands upright in the picture, so far out at the side the eye would see it lean
    for m, *_ in b.parts:
        want = x0 + (C.stage(A((q[0], TOP, zc)) + (m.V - (q[0], TOP, zc)) * (1, 0, 1))[:, 0] - x0)
        for _ in range(4): m.V[:, 0] -= (C.stage(m.V)[:, 0] - want) / C.scale(m.V)
    S.fire = [len(S.obj) + i for i in b.flames]
    put_in(S, b); return S


INFO = {'rx_bell_below': ('The Bell Below', 'Gunnhild, Isaut, Bede', 'on the 9th of December'), 'rx_drowned_king': ('The Drowned King', 'Gunnhild, Isaut, Bede, Thibault', 'on the 14th of December'), 'rx_mother_of_brine': ('Mother of Brine', 'Thibault, Isaut, Bede', 'on the 21st of December')}
def words(im, state, sc):
    lit = state == 'turn'; W = Words(im)
    for id, x, y in TAGS:
        if id == 'rx_mother_of_brine' and not lit: continue
        a, b, c = INFO[id]; cx = x + TW / 2 + 8
        for t, dy, z, f, col in ((a, 32, 23, 'sc', '#6e1f16'), (b, 62, 17, 'it', '#2b1d12'), (c, 86, 17, 'it', '#4a3422')): W.put(t, cx, y + dy, z, f, col, edge=0, a=1) if False else plain(W, t, cx, y + dy, z, f, col)
    if not lit: W.put('Mother of Brine', 1196, 690, 21, 'sc', '#b9ab8e'); W.put('not yet slain', 1196, 714, 18, 'it', '#b9ab8e'); W.put('two of three', 1480, 452, 18, 'it', '#b9ab8e')
    else: W.put('‹  turn it  ›', 800, 626, 22, 'it'); W.put('all three', 1480, 452, 18, 'it', GOLD)
    W.put('The Drowned Kingdom', 40, 950, 30, 'bl', CREAM, 'l'); W.link('Step back', 720, 950); return W.im


def plain(W, t, x, y, z, f, c):
    F = W.font(f, z); k = W.k
    while F.getlength(t) / k > 214: z -= .5; F = W.font(f, z)
    ImageDraw.Draw(W.im).text((x * k, y * k), t, font=F, fill=c, anchor='mm')


def main(out, state, sc):
    S = build(state); im = Image.fromarray((np.clip(S.shot(sc, (0, 0, 1600, 1000), spp=1.5 if sc > 1 else .6), 0, 1) * 255 + .5).astype(np.uint8))
    f_ = np.isin(np.asarray(S.g['oid']), getattr(S, 'fire', [])); q = np.asarray(im, np.float32).copy(); l_ = np.clip((q[f_].max(-1, keepdims=True) - 120) / 135, 0, 1) if f_.any() else 0
    if f_.any(): q[f_] = np.array((240, 118, 20)) * (1 - l_) + np.array((255, 214, 92)) * l_; im = Image.fromarray(q.astype(np.uint8))      # no green where yellow meets the dark
    if state == 'two': im = outline(im, 'rx_mother_of_brine', sc)
    else:
        im = dim(im, ((800, 470, 430, 330), (1480, 260, 120, 150), (800, 710, 170, 90)), .50); L = light(True); g, o, w = cut(CAM, L, 'rx_drowned_king', (800, 500), TOP + .30, .66, 2.4); s_ = Image.new('L', im.size, 0); z = im.width / 1600; ImageDraw.Draw(s_).ellipse(((800 - 250) * z, 520 * z, (800 + 210) * z, 700 * z), fill=150); im.paste((8, 4, 4), (0, 0), s_.filter(ImageFilter.GaussianBlur(34 * z))); im = ghost(im, (g, o, w), 0, -30, 1.0, tint=(1.12, 1.08, 1.0))
    save(words(im, state, sc), out)


if __name__ == '__main__': main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.0)
