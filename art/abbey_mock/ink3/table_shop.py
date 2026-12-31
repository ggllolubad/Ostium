"""What every keeper's table is drawn with (2026-12-23; first made in table_smithy.py). A shop's own script says what stands there:
    NAME, KEEPER, LAMPS, RM (its room script), TOP, SWAP, build(over, things, down) -> scene, mood(S, u), THINGS {name: maker of a kit.B}
and ends with  table_shop.main(sys.modules[__name__], sys.argv[1:]).   Commands:
    look t out.jpg [scale] [x0 y0 x1 y1]   a draft at the moment t of the way (0 the room, 1 the table)
    still | room | move [first last] | things | items [ids]    the finals, on GitHub:  render 'cmd cel_still python3 art/abbey_mock/ink3/table_cellarium.py still'
    flow | outline                          here, after the room; a minute and a second
    keeper <dir>                            their place, lamps and light, for tests/keeper_still.gd (run it, put its two files beside the script as table_<shop>_keeper.webp/.json), then `room` and `move`
The layout, the cameras and the light stand in assets/art/hub/tables/<shop>/table.json: the game reads the same file."""
import json, os, sys
import numpy as np
from geo import *
import base, bake, render, geo
import table_cam as tc, table_kit as tk
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../../..')
sys.path.insert(0, os.path.join(ROOT, 'tools/art/items3d'))
import kit
STEPS = 24


class Table:
    """the layout of one shop, and the way between its two cameras"""
    def __init__(s, name):
        s.out = os.path.join(ROOT, 'assets/art/hub/tables', name); s.lay = json.load(open(os.path.join(s.out, 'table.json'))); s.room, s.table = tc.Cam(**s.lay['room']), tc.Cam(**s.lay['camera']); s.top = s.lay['top']
    def P(s, *q, y=None): return tk.lay(s.table, q, s.top if y is None else y)
    def at(s, x, y, h=None): return s.P((x, y), y=h)[0]


def solve(top, z0, z1, sy0, sy1, px, cx=0.0, zm=None, FL=1800):
    """a camera that sees the near edge z0 of a table at stage height sy0, the far edge z1 at sy1, px stage px a metre in the middle"""
    from scipy.optimize import least_squares
    mk = lambda p: tc.Cam(cx=cx, cz=p[0], E=p[1], ph=p[2], FL=FL); zm = (z0 + z1) / 2 if zm is None else zm
    e = lambda p: [mk(p).stage((cx, top, z0))[1] - sy0, mk(p).stage((cx, top, z1))[1] - sy1, mk(p).scale(np.array((cx, top, zm))) - px]
    c = mk(least_squares(e, [z0 - 1.1, top + 2.2, .95]).x); return {k: round(float(v), 5) for k, v in c.items()}


def middle(a, b):
    """the camera half way, for the things' own pictures of the move"""
    return {k: round(float(v), 6) for k, v in tc.between(tc.Cam(**a), tc.Cam(**b), .5).items()}


def rect(x, y, w, h, rot=0.0):
    c = A((x + w / 2, y + h / 2)); r = np.radians(rot); M = A([[np.cos(r), np.sin(r)], [-np.sin(r), np.cos(r)]]); return [tuple(c + A(q) @ M) for q in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]


def lies(T, x, y, w, h):
    """a sheet squared to the table's edge, as the eye sees it: its far edge is shorter, its sides run to where the boards' joints run. (x, y, w, h) is about where it is seen"""
    k = lambda v: T.table.scale(T.table.at(800, v, T.top)); m = k(y + h / 2); X = lambda a, v: 800 + (a - 800) * k(v) / m; return [(X(x, y), y), (X(x + w, y), y), (X(x + w, y + h), y + h), (X(x, y + h), y + h)]


def drop(S, x0, x1, y0, y1, z0, z1):
    """takes away what stands wholly inside a box of the room"""
    k = []
    for t in S.meshes:
        lo, hi = t[0].V.min(0), t[0].V.max(0)
        if not ((lo > (x0, y0, z0)).all() and (hi < (x1, y1, z1)).all()): k.append(t)
    S.meshes = k


def put_in(S, b):
    for m, kind, c1, c2, p, k in b.parts: S.add(m, kind, c1, c2, p, **k)
    for p, c, k in b.lights: S.lamp(p, c, k, .012, 4)


def coins(S, b, over):
    """puts a dish or a till with wafers in: seen from the door they lie edge-on and a hand high, so there they are coins with a thin line and no cross, not a heap of ink"""
    if not over:
        b.parts = [(m, kind, '#cbb98a', '#86734a', p, dict(k, ink=.34, shine=0)) if c1 == '#c9bd9c' else (m, kind, c1, c2, p, k) for m, kind, c1, c2, p, k in b.parts if c1 != '#8a7548']
    put_in(S, b)


def room_scene(M, T, over):
    """the shop's room as its own script builds it, seen from either camera"""
    class Sc(tc.TableScene):
        def __init__(s, cam, seed=1): super().__init__(T.table if over else T.room, seed)
    R = M.RM; R.KEEPER = M.KEEPER; R.Scene = Sc; ks = getattr(R, 'keeper_shadow', None)
    if over or getattr(M, 'NO_SHADOW', False): R.keeper_shadow = lambda *a, **k: None
    try: return R.build()
    finally:
        if ks: R.keeper_shadow = ks


def lamps(S, M, T):
    """the table's own lamps: k0 while we are in the room, k over the table"""
    S.tune = []; n = len(S.lamps); S.dim0 = [l['k'] for l in S.lamps]
    for (p, c, k, r, f), k0 in zip(T.lay['light']['lamps'], T.lay['light']['k0']): S.lamp(p, c, 1.0, r, 8, f); S.tune.append((len(S.lamps) - 1, k0, k))


def mood(S, T, u):
    L = T.lay['light']
    for i, k in enumerate(S.dim0): S.lamps[i]['k'] = k * (1 - (1 - L.get('dim', 1.0)) * u)
    for i, a, b in S.tune: S.lamps[i]['k'] = a + (b - a) * u
    S.vig, S.focus, S.expo = L.get('vig0', .55) + (L['vig'] - L.get('vig0', .55)) * u, tuple(A(L.get('focus0', (-.12, .08))) * (1 - u) + A(L['focus']) * u), L.get('expo0', 1.35) * (1 - u) + L['expo'] * u
    if 'amb' in L: S.amb0 = getattr(S, 'amb0', tuple(S.amb)); S.amb = tuple(A(S.amb0) * (1 - u) + A(L['amb']) * u)


def down_at(M, t): d = float(np.clip((t - M.SWAP) / (.93 - M.SWAP), 0, 1)); return d * d * (3 - 2 * d)
LIFT = np.array((0, .34, .20))      # how far above the table a keeper's hands are when they first come into the picture


SC = {}
def scene(M, t, things):
    over = t > M.SWAP; d = float(np.clip((t - M.SWAP) / (.93 - M.SWAP), 0, 1)); d = round(d * d * (3 - 2 * d), 3) if over else 1.0; k = (over, things, d)
    if k not in SC: SC.clear(); SC[k] = M.build(over, things, d)
    S = SC[k]; S.cam = tc.between(M.T.room, M.T.table, t); mood(S, M.T, float(tc.ease(t))); return S


def shot(M, t, sc, win=(-160, -100, 1760, 1100), things=True, spp=1.0):
    S = scene(M, t, things)
    if S.meshes is not None and hasattr(S, 'moves'): S.solid = np.concatenate([np.concatenate([q[0].V, q[0].V[q[0].F].mean(1)]) for q in S.meshes if S.moves[0] <= q[1] < S.moves[1]])      # shot() lets the meshes go
    im = S.shot(sc, win, spp=spp); im = (touch(S, M, im) if t <= M.SWAP else palms(S, M, im)) if hasattr(M, 'X0') and hasattr(M, 'TOP') else im; return S, (im * 255 + .5).astype(np.uint8)


def palms(S, M, im, k=.80):
    """over the table: the board, and whatever lies on it, is dark under the keeper's fingers, palms and wrists (reviewer, 2026-12-24: \"the table's edge meets the hand without a trace\"). Taken from the solids
    themselves (S.moves: hands, cuffs, sleeves): a narrow dark line where they touch, a wider soft one where they are a finger's breadth above. While they come down it gathers under them"""
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    if not hasattr(S, 'solid'): return im
    q = .002; X0, Z0 = M.X0 - .1, M.Z0_ - .1; N = (int((M.Z1 - Z0 + .1) / q) + 2, int((M.X1 - X0 + .1) / q) + 2); H = np.full(N, 1.0, np.float32)
    V = S.solid; i, j = ((V[:, 2] - Z0) / q).astype(int), ((V[:, 0] - X0) / q).astype(int); g = (i >= 0) & (i < N[0]) & (j >= 0) & (j < N[1]); np.minimum.at(H, (i[g], j[g]), V[g, 1] - M.TOP)
    m = np.zeros(N, np.float32)
    for h, r, w in ((.010, .0065, .95), (.034, .015, .62), (.085, .034, .30)):
        f = H < h
        if f.any(): m = np.maximum(m, w * gaussian_filter(np.exp(-(distance_transform_edt(~f, sampling=q) / r) ** 1.5), 1.5 + r * 180))
    W = S.wpf; h = W[..., 1] - M.TOP; o = np.asarray(S.g['oid']); on = (h > -.02) & (h < .065) & (W[..., 2] < M.Z1 + .004) & ~((o >= S.moves[0]) & (o < S.moves[1])); iz, ix = np.clip(((W[..., 2] - Z0) / q).astype(int), 0, N[0] - 1), np.clip(((W[..., 0] - X0) / q).astype(int), 0, N[1] - 1)
    return im * (1 - k * (m[iz, ix] * on)[..., None].astype(np.float32) * (1, .97, .92))


def touch(S, M, im, k=.62, r=.013):
    """seen from the door the board lies almost edge-on, and what stands on it hides its own shadow: then a bottle seems to hang in the air. So the board is dark where a thing meets it. Worked out on the board
    itself (metres), from where the foot of each thing is, never from the outline in the picture: that would darken the board far behind a tall one"""
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    W = S.wpf; h = W[..., 1] - M.TOP; q = .003; on = (W[..., 0] > M.X0) & (W[..., 0] < M.X1) & (W[..., 2] > M.Z0_) & (W[..., 2] < M.Z1); N = (int((M.Z1 - M.Z0_) / q) + 2, int((M.X1 - M.X0) / q) + 2)
    iz, ix = np.clip(((W[..., 2] - M.Z0_) / q).astype(int), 0, N[0] - 1), np.clip(((W[..., 0] - M.X0) / q).astype(int), 0, N[1] - 1); foot, body = np.zeros(N, np.int32), np.zeros(N, np.int32); a = on & (h > .014) & (h < .040); b = on & (h > .024); np.add.at(foot, (iz[a], ix[a]), 1); np.add.at(body, (iz[b], ix[b]), 1)
    f = foot > 1
    if not f.any(): return im
    d, (jz, jx) = distance_transform_edt(~f, sampling=q, return_indices=True); tall = np.clip(gaussian_filter((body > 0).astype(np.float32), 4) * 3, 0, 1)[jz, jx]      # a sheet or a coin is flat and throws less
    m = gaussian_filter(np.exp(-(d / r) ** 1.3) * (.35 + .65 * tall), 1.0)[iz, ix] * (on & (h < .013) & (h > -.02)); return im * (1 - k * m[..., None].astype(np.float32) * (1, .97, .92))


def hidden(M):
    """a figure drawn with furniture of their own (Ide's case, Wenna's bench) stands at the table without it: M.HIDE names those layers of the rig, here for the drawing, in room.json (live.hide) for the game"""
    if not getattr(M, 'HIDE', None) or getattr(bake.sil, 'mine', False): return
    from PIL import Image
    def sil(mod, box, view):
        x0, y0, sc, W, H = view; k_ = 'ky_' + base.LIVE[mod.NAME]; J = json.load(open(os.path.join(ROOT, 'data/rigs_li/%s.json' % k_))); k = box[2] / J['canvas'][0] * sc; L = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for l in J['layers']:
            if l['name'] in M.HIDE or '_rim' in l['name']: continue
            im = Image.open(os.path.join(bake.RIGS, k_, l['name'] + '.webp')).convert('RGBA').resize((max(1, round(l['size'][0] * k)), max(1, round(l['size'][1] * k))), Image.LANCZOS); p = Image.new('RGBA', (W, H), (0, 0, 0, 0)); p.paste(im, (round((box[0] - x0) * sc + l['pos'][0] * k), round((box[1] - y0) * sc + l['pos'][1] * k))); L = Image.alpha_composite(L, p)
        return np.asarray(L, np.float32) / 255
    sil.mine = True; bake.sil = sil


def hide_in(M, d):
    if getattr(M, 'HIDE', None): f = os.path.join(d, 'room.json'); J = json.load(open(f)); J['live']['hide'] = M.HIDE; json.dump(J, open(f, 'w'), indent=1)


def own(M, f): return os.path.join(HERE, 'table_%s_keeper.%s' % (M.NAME, f))
def with_keeper(M, S, im):
    """the drawn keeper as the game shows them in this room's light, hidden by what is nearer"""
    from PIL import Image
    import cv2
    if not os.path.exists(own(M, 'webp')): return im
    J = json.load(open(own(M, 'json'))); box, zk = bake.place(S, M); x0, y0, sc, W, H = S.view; k = box[2] / J['box'][2]; p = Image.open(own(M, 'webp')).convert('RGBA'); a = np.asarray(p, np.float32).copy(); a[..., :3] *= a[..., 3:] / 255; w, h = p.width / J['px'] * k * sc, p.height / J['px'] * k * sc
    X, Y = (box[0] - J['pad'] * k - x0) * sc, (box[1] - J['pad'] * k - y0) * sc; L = cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), max(.01, .42 * a.shape[1] / w)), np.float32([[w / a.shape[1], 0, X], [0, h / a.shape[0], Y]]), (W, H), flags=cv2.INTER_LINEAR); f = cv2.GaussianBlur((~bake.front_of(S, M, zk)).astype(np.float32), (0, 0), .7)[..., None]
    return np.clip(im * (1 - L[..., 3:] / 255 * f) + L[..., :3] * f, 0, 255).astype(np.uint8)


def outline(M):
    """the light round them when the pointer is on them, and the shape that is clicked, cut from them as the game shows them"""
    from PIL import Image
    import cv2
    d = os.path.join(M.T.out, 'room'); R = json.load(open(os.path.join(d, 'room.json'))); J = json.load(open(own(M, 'json'))); q = 2; W, H = 1920 * q, 1200 * q; L = R['live']; k = L['box'][2] / J['box'][2]
    def lay(al, x, y, w, h): return cv2.warpAffine(al.astype(np.float32), np.float32([[w * q / al.shape[1], 0, (x + 160) * q], [0, h * q / al.shape[0], (y + 100) * q]]), (W, H), flags=cv2.INTER_AREA)
    p = np.asarray(Image.open(own(M, 'webp')).convert('RGBA'))[..., 3]; h = lay(p, L['box'][0] - J['pad'] * k, L['box'][1] - J['pad'] * k, p.shape[1] / J['px'] * k, p.shape[0] / J['px'] * k); f = lay(np.asarray(Image.open(os.path.join(d, 'front.webp')).convert('RGBA'))[..., 3], *L['front'])
    m = ((h > 110) & (f < 128)).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(lb, [i for i in range(1, n) if st[i][4] > 900 * q * q]).astype(np.uint8) * 255; e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, e(5 * q)); m = ((cv2.GaussianBlur(m, (0, 0), 1.6 * q) > 127) * 255).astype(np.uint8); line = np.clip(cv2.dilate(m, e(3 * q)).astype(np.float32) - m, 0, 255); halo = cv2.GaussianBlur(line, (0, 0), 4 * q); al = cv2.resize(np.clip(np.maximum(line, halo * 1.4), 0, 255), (1920, 1200), interpolation=cv2.INTER_AREA)
    o = np.zeros((1200, 1920, 4), np.uint8); o[..., :3] = 255, 236, 200; o[..., 3] = al; os.makedirs(os.path.join(d, 'hover'), exist_ok=True); Image.fromarray(o).save(os.path.join(d, 'hover', 'keeper_outline.png'), optimize=True)
    c = cv2.convexHull(np.argwhere(m[::4, ::4] > 0)[:, ::-1].astype(np.int32))[:, 0]; R['hotspots']['keeper']['poly'] = [[round(float(x) * 4 / q - 160, 1), round(float(y) * 4 / q - 100, 1)] for x, y in c]; json.dump(R, open(os.path.join(d, 'room.json'), 'w'), indent=1); print('outline', len(c))


def light(M):
    """data/stage/table_<shop>.json: the light where the keeper stands, measured in this room (stage.py)"""
    import stage
    n = 'table_' + M.NAME; mod = type(sys)('room_' + n); mod.KEEPER, mod.NAME = M.KEEPER, M.NAME
    def b(*a, **k):
        M.NO_SHADOW = True
        try: S = M.build(False, True, 1.0)
        finally: M.NO_SHADOW = False
        mood(S, M.T, 0.0); return S
    mod.build = b; sys.modules['room_' + n] = mod; o, K_, le = stage.measure(n); json.dump(o, open(os.path.join(ROOT, 'data/stage/%s.json' % n), 'w')); print('light', o['sat'])


def flow(M, i, d):
    """where each place of picture i goes on the way to the next one, and where it came from (stage px, a tenth of its size): the game carries the pictures along it"""
    from PIL import Image
    t = i / STEPS; S = scene(M, t, True) if t > M.SWAP or i == 0 else scene(M, t, True); g = S.shot(.1, (-160, -100, 1760, 1100), only_geo=True); Z = np.asarray(g['Z']).copy(); H, W = Z.shape
    kp = None; X, Y = np.meshgrid(-160 + (np.arange(W) + .5) * 10, -100 + (np.arange(H) + .5) * 10); S.Z = Z.copy(); S.wpf = np.array([S.cam['cx'], S.cam['E'], S.cam['cz']]) + S.cam.rays(X, Y).astype(float) * Z[..., None]
    S.Z = Z      # the seated folk are drawn, not built: their pictures move at their own depth too (seated_hands._layer), or each is seen twice on the way
    for sp in getattr(S, 'sprites', []):
        if getattr(sp, 'seat', False): sp(S, np.zeros((H, W, 3), np.float32))
    if t <= M.SWAP: box, zk = bake.place(S, M); A_ = bake.sil(M, box, S.view)[..., 3]; kp = (A_ > .4) & ~bake.front_of(S, M, zk) if 'edge' in M.KEEPER else None; Z[(A_ > .4) & (Z > zk)] = zk      # the drawn keeper stands at their own depth
    P_ = np.array([S.cam['cx'], S.cam['E'], S.cam['cz']]) + S.cam.rays(X, Y).astype(float) * Z[..., None]; o = []; hd = np.isin(np.asarray(g['oid']), np.arange(*S.moves)) if t > M.SWAP and hasattr(S, 'moves') else None
    for j in (i + 1, i - 1):
        c = tc.between(M.T.room, M.T.table, min(max(j / STEPS, 0), 1)); Q = P_
        if hd is not None and j / STEPS > M.SWAP: Q = P_ + hd[..., None] * LIFT * ((1 - down_at(M, j / STEPS)) ** 1.5 - (1 - down_at(M, t)) ** 1.5)
        q = c.toC(Q); w = np.maximum(q[..., 2], .3); o.append(np.stack([800 + c['FL'] * q[..., 0] / w - X, c['HZ'] - c['FL'] * q[..., 1] / w - Y], -1))
        if kp is not None: k0 = S.cam; S.cam = c; b2 = bake.place(S, M)[0]; S.cam = k0; o[-1][kp] = np.stack([b2[0] + (X - box[0]) * b2[2] / box[2] - X, b2[1] + (Y - box[1]) * b2[3] / box[3] - Y], -1)[kp]      # the picture goes as a whole
    v = np.concatenate(o, -1); R = max(.5, float(np.percentile(np.abs(v), 99.8))); n = np.clip(v / R * .5 + .5, 0, 1); im = np.concatenate([np.dstack([n[..., k], n[..., k + 1], n[..., k] * 0]) for k in (0, 2)], 1); Image.fromarray((im * 255 + .5).astype(np.uint8)).save(os.path.join(d, 'f%02d.webp' % i), lossless=True, method=6); return round(R, 3)


IMPORT = {'': (.92, 'true'), 'move/m': (.85, 'false'), 'move/f': (None, 'false')}
def main(M, a):
    from PIL import Image
    OUT = M.T.out; src = os.path.join(ROOT, 'assets/art/hub/rooms/%s/room.json' % M.NAME); c = a[0]; hidden(M)
    if c == 'look':
        t, f, sc = float(a[1]), a[2], float(a[3]) if len(a) > 3 else .5; win = tuple(float(v) for v in a[4:8]) if len(a) > 7 else (0, 0, 1600, 1000); S, im = shot(M, t, sc, win, os.environ.get('BARE') is None, float(os.environ.get('INK3_SPP', .45))); im = with_keeper(M, S, im) if t <= M.SWAP else im; Image.fromarray(im).save(f, quality=93); print(f, im.shape)
    elif c == 'still': S, im = shot(M, 1.0, 2.0, (-400, -125, 2000, 1125), things=False, spp=1.5); Image.fromarray(im).save(os.path.join(OUT, 'table.webp'), quality=93, method=6)
    elif c == 'room':
        S, im = shot(M, 0.0, 2.0, spp=1.0); d = os.path.join(OUT, 'room'); os.makedirs(d, exist_ok=True); im = Image.fromarray(im); im.save(os.path.join(d, 'room.webp'), quality=93, method=6); json.dump(json.load(open(src)), open(os.path.join(d, 'room.json'), 'w')); bake.keeper_files(S, im, M, d); hide_in(M, d); outline(M) if os.path.exists(own(M, 'json')) else None
    elif c == 'move':
        d = os.path.join(OUT, 'move'); os.makedirs(d, exist_ok=True); i0, i1 = (int(a[1]), int(a[2])) if len(a) > 2 else (1, STEPS)
        for i in range(max(i0, 1), i1 + 1):
            t = i / STEPS; S, im = shot(M, t, .75); im = with_keeper(M, S, im) if t <= M.SWAP else im; Image.fromarray(im).save(os.path.join(d, 'm%02d.webp' % i), quality=84, method=6); print('frame', i, flush=True)
    elif c == 'things': import shoot; shoot.things(M.T.lay, M.THINGS, OUT)
    elif c == 'items':
        import shoot
        for pl in (a[1].split(',') if len(a) > 1 else M.T.lay['places']):
            p = M.T.lay['places'][pl]; ids = [i for i in kit.MODELS if (i in p['ids'] if 'ids' in p else i.startswith(tuple(p['only'])))]; Q = {i: shoot.quiet(shoot.shoot, M.T.lay, i, p, p.get('px', 2.2)) for i in ids}; shoot.write(Q, os.path.join(OUT, 'items'), pl); print(pl, len(Q), flush=True)
    elif c == 'keeper': d = a[1]; os.makedirs(d, exist_ok=True); S, im = shot(M, 0.0, .5, spp=.4); json.dump(json.load(open(src)), open(os.path.join(d, 'room.json'), 'w')); bake.keeper_files(S, Image.fromarray(im), M, d); hide_in(M, d); light(M)
    elif c == 'outline': outline(M)
    elif c == 'flow': d = os.path.join(OUT, 'move'); os.makedirs(d, exist_ok=True); R = {'%02d' % i: flow(M, i, d) for i in range(STEPS + 1)}; json.dump(dict(steps=STEPS, reach=R), open(os.path.join(OUT, 'move.json'), 'w')); print('flow', max(R.values()))


def tag(b, T, x, y, w, h, to, seed=1, up=0.0, nail=True):
    """a paper tag lying at stage (x, y, w, h), its head to the left. Its cord is tied to something: a nail in the board just above it, or (nail=False) the thing at the stage point `to`: (sx, sy, height)"""
    c = 11; P, TOP = T.P, T.top + up; q = P((x, y + h / 2 - 6), (x + c, y + 1), (x + w * .5, y), (x + w, y + 2), (x + w + 1, y + h * .5), (x + w - 1, y + h), (x + w * .5, y + h - 1), (x + c, y + h - 1), (x, y + h / 2 + 6)); o = tk.ragged(q, .009, .0008, seed); f = lambda a, d: .0012 * (1 + geo.fbm(np.stack([a * 16, d * 16, 0 * a + seed], -1), 5, 2)) + .0035 * np.clip((a - q[3][0] + .018) / .018, 0, 1) ** 2
    b.add(tk.sheet(o, TOP + .006, .0011, f, .009, seed, .0016), 'hide', '#cdb98c', '#a68f62', shine=.05, ink=.85); h0 = P((x + 12, y + h / 2))[0]; b.leather(kit.ringy((h0[0], TOP + .0105, h0[1]), .0058, .0018), ('#7a3422', '#4e2016')); tw = ('#b39a60', '#7c673c')
    if nail:
        e = P((x + 5 + 4 * (seed % 3), y - 13))[0]; b.iron(add([ball(.0062, .0030, .0062, 10).move(e[0], TOP + .0135, e[1]), tube([(e[0], TOP, e[1]), (e[0], TOP + .012, e[1])], .0022, 6)]), .1, ('#83868f', '#5e3a26')); a = np.linspace(0, 6.283, 15); L = [tube(np.stack([e[0] + np.cos(a) * .0052, TOP + .0065 + .0016 * k + 0 * a, e[1] + np.sin(a) * .0052], 1), .0015, 5) for k in range(3)]
        b.cord(add(L + [tube(smooth_path([(h0[0] + d * .3, TOP + .0100, h0[1]), ((h0[0] + e[0]) / 2 + d, TOP + .0085, (h0[1] + e[1]) / 2 + d * .4), (e[0] + d * .8, TOP + .0080, e[1])], 5), .0016, 5) for d in (-.005, .005)]), tw); return
    e = P((to[0], to[1]))[0]; m = (h0 + e) / 2 + (0, .010); b.cord(add([tube(smooth_path([(h0[0], TOP + .010, h0[1]), (m[0], TOP + .013 + to[2] * .4, m[1] + d), (e[0], TOP + to[2], e[1] + d * .4)], 5), .0017, 5) for d in (-.004, .006)]), tw)


def candle(b, q, TOP, h=.105, r=.0172, seed=3, dish=('#74777f', '#6a3d26')):
    """the one candle of every table: a tallow stub run down over its iron dish, the flame of the things (kit.B.flame). Give the table a small lamp at its place"""
    b.iron(lathe([(.0001, 0), (.040, 0), (.046, .003), (.054, .011), (.052, .012), (.042, .006), (.0001, .005)], 32, wear=.001, seed=3).move(q[0], TOP, q[1]), .2, dish); m = lathe([(r * 1.05, 0), (r, .012), (r * .95, h * .94), (r * .76, h), (.0001, h * .95)], 24, wear=.0016, seed=5); m.T[:, 0] = m.V[:, 1]; b.wax(m.move(q[0], TOP + .005, q[1]), '#d6c69a', h, .55)
    g = rng(seed); L = []
    for k in range(5): a, l = -1.6 + (k - 2) * .8 + g.normal() * .2, h * (.3 + .45 * g.random()); c, s_ = np.cos(a), np.sin(a); L.append(tube([(q[0] + c * r * .88, TOP + h, q[1] + s_ * r * .88), (q[0] + c * r * 1.03, TOP + h - l * .4, q[1] + s_ * r * 1.03), (q[0] + c * r * 1.03, TOP + h - l, q[1] + s_ * r * 1.03)], [r * .16, r * .15, r * .25], 7))
    b.wax(add(L), '#d6c69a', h, .4); b.flame((q[0], TOP + h + .001, q[1]), .056, seed=seed); b.lights = []
