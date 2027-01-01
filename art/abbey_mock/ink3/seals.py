"""The order's seal on a card that has not been seen yet, and how it breaks (Cole, 2026-12-30: "can I see the breaking animation?"; "some waxes get a like dry brushing of a color so maybe have the rarity be dry brushed glittery stuff on it").
Red wax with a door in a ring. A brush nearly dry was dragged over it, so that metal took only on what stands up: none for a common card, copper, silver, gold for a path's, and gold on black wax for a legendary.
Pressed, it cracks from the middle, springs into pieces with a little of its metal, and they lie there. Seen from over the table (menus_home.cards).
    python3 seals.py <out dir> [finish ...] [--frames a b] [--ship]         -> seal_<finish>_<frame>.webp and seals.json in assets/art/ui/seals
    python3 seals.py merge      after finishes drawn one by one on GitHub: puts seals_<finish>.json into seals.json"""
import json, os, sys
import numpy as np, shapely, shapely.geometry as sg
from multiprocessing import get_context
from PIL import Image
import menus_mock as M
from menus_mock import *
import cv2
from kit import split
TAU = 2 * np.pi; R0 = .052; N = 20; FPS = 24; CRACK = 5
WAX = {'plain': ('#b83a2c', None), 'copper': ('#6a2418', ('#ee8a48', '#8c4218')), 'silver': ('#a02c26', ('#d4dce8', '#747d90')), 'gold': ('#98241f', ('#eab53c', '#855a16')), 'black': ('#221a22', ('#f0bd44', '#8a5e14'))}
noi = lambda P, s: geo.noise(np.asarray(P, float), s)


def streak(V, seed, an=.62):
    """how much metal the dry brush left here: long thin runs along its stroke, broken where it lifted"""
    c, s = np.cos(an), np.sin(an); a, b = V[:, 0] * c + V[:, 2] * s, -V[:, 0] * s + V[:, 2] * c; return .80 * noi(np.stack([a * 34, b * 260, 0 * a + seed], 1), 3) + .40 * noi(np.stack([a * 90, b * 520, 0 * a + 5], 1), 4) + .55 * noi(np.stack([a * 30, b * 36, 0 * a + 9], 1), 7)


def shape():
    a = np.linspace(0, TAU, 120)[:-1]; q = R0 * (1 + .045 * np.sin(a * 3 + 1) + .035 * np.sin(a * 5 + 2.2) + .015 * np.sin(a * 11)); return sg.Polygon(np.stack([np.cos(a) * q, np.sin(a) * q], 1))


def fine(m, s):
    """the same in small faces: each cut in four until no side is longer than s"""
    V, F = np.asarray(m.V, float), np.asarray(m.F)
    while True:
        L = max(np.linalg.norm(V[F[:, i]] - V[F[:, j]], axis=1).max() for i, j in ((0, 1), (1, 2), (2, 0)))
        if L < s or len(F) > 60000: break
        n = len(V); E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); U, k = np.unique(E, axis=0, return_inverse=True); k = k.reshape(-1) + n; f = len(F); a, b, c = k[:f], k[f:2 * f], k[2 * f:]; V = np.concatenate([V, V[U].mean(1)]); F = np.concatenate([np.stack(q, 1) for q in ((F[:, 0], a, c), (a, F[:, 1], b), (c, b, F[:, 2]), (a, b, c))])
    return Mesh(V, F)


def raised():
    """what stands up on it: the lip where the die pressed the wax aside, the ring, the door with its handle"""
    y = .0150; T = np.linspace(0, TAU, 361)[:-1]; out = []
    out.append(tube(np.stack([np.cos(T) * R0 * (.90 + .03 * np.sin(T * 3 + 1)), y - .0012 + .0010 * np.sin(T * 4), np.sin(T) * R0 * (.90 + .03 * np.sin(T * 3 + 1))], 1), .0052 + .0012 * np.sin(T * 5 + 1), 26, closed=True))
    out.append(tube(np.stack([np.cos(T) * R0 * .70, 0 * T + y, np.sin(T) * R0 * .70], 1), .0025, 14, closed=True))
    w, h = R0 * .335, R0 * .50; t = np.linspace(0, np.pi, 16); P = np.concatenate([[(-w, -h)], [(-w, h * .25)], np.stack([-np.cos(t) * w, h * .25 + np.sin(t) * w * 1.05], 1)[1:-1], [(w, h * .25)], [(w, -h)]]); P = np.concatenate([P, P[:1]]); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, s_[-1], 160)[:-1]; P = np.stack([np.interp(u, s_, P[:, 0]), np.interp(u, s_, P[:, 1])], 1); out.append(tube(np.stack([P[:, 0], 0 * P[:, 0] + y, P[:, 1]], 1), .0034, 14, closed=True))
    m = plate(P[::-1] * .90, .0040, .0006).rot('x', 90); m.move(0, y - .0012 - m.V[:, 1].max(), 0); m = fine(m, .0024); out.append(m)                                   # the leaf of the door itself stands up too, so that the brush takes it
    for x in (-w * .34, w * .34): zz = np.linspace(-h, h * .25 + w * .90, 44); out.append(tube(np.stack([0 * zz + x, 0 * zz + y - .0004, zz], 1), .0015, 7))          # in short lengths, as the leaf in small faces: in one length each, the crack lost them or left a hook of them
    out.append(ball(.0042, .0034, .0042, 12).move(w * .62, y + .0006, -h * .08))
    for k in range(12): an = k * TAU / 12 + .26; out.append(ball(.0021, .0018, .0021, 9).move(np.cos(an) * R0 * .800, y - .0002, np.sin(an) * R0 * .800))
    return out


def cells(seed=5):
    r = rng(seed); P = [(0.10 * R0, -.06 * R0)] + [(np.cos(t) * R0 * k, np.sin(t) * R0 * k) for t, k in [(TAU * (i + r.uniform(-.22, .22)) / 6 + .4, r.uniform(.55, .80)) for i in range(6)]] + [(np.cos(t) * R0 * .98, np.sin(t) * R0 * .98) for t in (2.9,)]; return A(P)


def build(fin, f):
    """the seal at frame f: 0 whole; to CRACK the cracks run out and gape; then its pieces are in the air, and at last they lie there"""
    wx, met = WAX[fin]; b = kit.B(); C = cells(); pg = shape(); r = rng(11); H0 = .0145
    jag = lambda V: np.stack([.0026 * noi(np.stack([V[:, 0] * 240, V[:, 1] * 240, 0 * V[:, 0] + 2], 1), 5), .0026 * noi(np.stack([V[:, 0] * 240, V[:, 1] * 240, 0 * V[:, 0] + 8], 1), 6)], 1)
    def member(i):
        def g(V): Q = V[:, [0, 2]]; Q = Q + jag(Q); d = np.linalg.norm(Q[:, None] - C[None], axis=2); return d[:, i] - np.min(np.delete(d, i, 1), 1)
        return g
    vor = shapely.voronoi_polygons(shapely.MultiPoint(C), extend_to=pg.buffer(.05)); polys = [None] * len(C)
    for p in vor.geoms:
        for i, c in enumerate(C):
            if p.contains(sg.Point(c)): polys[i] = p
    whole = f == 0; k = np.clip(f / CRACK, 0, 1); t = max(0, f - CRACK) / FPS
    for i in range(1 if whole else len(C)):
        if whole: p = pg
        else:
            p = polys[i]; e = np.asarray(p.segmentize(.0022).exterior.coords); e = e - jag(e) * 1.0; p = sg.Polygon(e).buffer(0).intersection(pg); p = p.buffer(-.00025 - .0006 * k); p = max(p.geoms, key=lambda q: q.area) if p.geom_type != 'Polygon' else p
            if p.is_empty or p.area < 2e-6: continue
        P_ = []; body = kit.slab(p, H0, dome=.0008, rough=.0007, cell=.0019, seed=3, bevel=.0034 if whole else .0016); P_.append((body, 'w'))
        for mi, m in enumerate(raised()):
            m = m.copy()
            if t > 0 and (mi == 1 or mi > 3): continue                                      # of a piece in the air only the lip and the door are left: the ring and its dots beside them read as stripes
            if not whole:
                m = split(m, member(i))[0]
                if m is None or not len(m.F): continue
            P_.append((m, 'l' if mi == 0 else 'r' if mi < 2 or mi > 6 else 'd'))
        c0 = A((*C[i], 0))[[0, 2, 1]] if not whole else A((0, 0, 0.)); d = c0 / max(np.linalg.norm(c0), 1e-6) if i else A((-.62, 0, -.78)); q_ = rng(40 + i); v = d * q_.uniform(.26, .44) + A((q_.normal() * .05, 0, q_.normal() * .05)); vy = q_.uniform(1.05, 1.45); g = 8.5; T = 2 * vy / g; spin = q_.normal(size=3) * A((260, 200, 260)); s = min(t, T); u = max(0, t - T); slide = (1 - np.exp(-u * 14)) / 14; y = vy * s - .5 * g * s * s if t < T else .010 * abs(np.sin(u * 30)) * np.exp(-u * 16)
        off = v * (s + slide * .7) + d * .0016 * k * (0 if whole else 1); fl = float(np.clip(t / T, 0, 1)); land = A((q_.uniform(-9, 9), 0, q_.uniform(-9, 9))) + (A((180, 0, 0)) if q_.random() < .60 else 0); rot = spin * s; rot = rot * (1 - fl ** 3) + land * fl ** 3 if t > 0 else A((0., 0, 0))
        lo = [None]
        def pose(m):
            m.move(*(-c0)).rot('y', float(rot[1])).rot('x', float(rot[0])).rot('z', float(rot[2])); return m
        P_ = [(pose(m), kd) for m, kd in P_]; low = min(m.V[:, 1].min() for m, _ in P_); up_ = -low if t > 0 else 0.
        for m, kd in P_:
            m.move(*(c0 + off)); m.move(0, float(max(y, 0) + up_ * (1 if t > 0 else 0)), 0); lo[0] = m
        # the metal is where the brush met something high; found on the unmoved seal, so that it goes with its piece
        for (m, kd) in P_:
            if met is None: b.wax(m, wx, 9, 0, shine=.03 if kd == 'w' else .30, ink=.8); continue
            Q = Mesh(m.V.copy(), m.F); W0 = [None]
            inv = m.V - A((0, float(max(y, 0) + up_), 0)) - (c0 + off); V0 = unrot(inv, rot) + c0; key = V0.copy(); th = (.20 if kd == 'l' else .12 if kd == 'r' else .0 if kd == 'd' else 9.) + (.22 if kd == 'l' else .30) * min(1, fl * 2)
            hi = lambda V, K=key, MV=m.V, kd=kd, th=th: metal(V, K, MV, kd, th)
            bare_, gilt = split(m, hi)
            if bare_ is not None and len(bare_.F): b.wax(bare_, wx, 9, 0, shine=.03 if kd == 'w' else .30, ink=.8)
            if gilt is not None and len(gilt.F):                                   # one metal, smooth: its light and shade are the form's own (speckles of a second tone read as sand)
                ref = m.V.copy(); dk, br = split(gilt, lambda V, K=key, MV=ref, kd=kd: aside(V, K, MV, kd)) if kd in 'lr' and t == 0 else (None, gilt)
                if br is not None and len(br.F): b.brass(br, 0, met, shine=1.9, gloss=22, ink=.35)
                if dk is not None and len(dk.F): b.brass(dk, 0, (kit.mix(met[0], met[1], .62), met[1]), shine=.5, gloss=22, ink=.2)
    b.whole = True
    if met and f > CRACK:                                                                # flakes of it that sprang off
        q_ = rng(77)
        for i in range(26): an = q_.uniform(0, TAU); v = A((np.cos(an), 0, np.sin(an))) * q_.uniform(.35, 1.25); vy = q_.uniform(.5, 1.6); T = 2 * vy / 6.; s = min(t, T); p = v * s * .8 + A((np.cos(an), 0, np.sin(an))) * R0 * .5; y = max(.0006, vy * s - 3. * s * s + .012); sz = q_.uniform(.0012, .0030); m = plate(A([(0, 0), (sz, .2 * sz), (.8 * sz, sz), (-.1 * sz, .7 * sz)]), .0004, 0).rot('x', 90 + (q_.normal() * 700 * (T - s))).rot('y', q_.uniform(0, 360)).move(*p).move(0, y, 0); b.brass(m, 0, met, shine=1.8, ink=0)
    return b


def unrot(V, rot):
    I = Mesh(np.eye(3), np.zeros((0, 3), int)); I.rot('y', float(rot[1])).rot('x', float(rot[0])).rot('z', float(rot[2])); return V @ np.linalg.inv(I.V)
def aside(V, K, MV, kd):
    """> 0 on the side of a rim that is turned to the lamp (from the left, above): the metal is darker on the other"""
    if len(V) != len(MV) or not np.allclose(V[:4], MV[:4]):
        from scipy.spatial import cKDTree; K = K[cKDTree(MV).query(V)[1]]
    a = np.arctan2(K[:, 2], K[:, 0]); r_ = np.hypot(K[:, 0], K[:, 2]) / R0; mid = .90 + .03 * np.sin(a * 3 + 1) if kd == 'l' else .70; w = .10 if kd == 'l' else .05; return np.clip((r_ - mid) / w, -1, 1) * (-.78 * np.cos(a) + .62 * np.sin(a)) + .10 + .10 * noi(np.stack([K[:, 0] * 160, K[:, 2] * 160, 0 * a], 1), 12)
def metal(V, K, MV, kd, th):
    """> 0 where the metal took. V may be new points on a cut edge: they take the nearest known place"""
    if len(V) != len(MV) or not np.allclose(V[:4], MV[:4]):
        from scipy.spatial import cKDTree; K = K[cKDTree(MV).query(V)[1]]
    st = streak(K, 1); top = np.clip((K[:, 1] - (.0150 if kd != 'w' else .0128)) / .0022, -1, 1); r_ = np.hypot(K[:, 0], K[:, 2]) / R0; return st * (.34 if kd == 'l' else .62) + (.55 * top + .48 - th if kd != 'w' else -.66 + .16 * np.clip((r_ - .62) / .3, 0, 1) + (-9 if True else 0) * (K[:, 1] < .0118))      # leaf on everything the die raised, broken where the brush lifted; of the flat wax only a fleck here and there


CAM = dict(cx=0., cz=0.); LIGHT = dict(lamps=[[[-.75, 1.9, .55], '#ffc88a', 2.2, .07, .8], [[.8, 2.0, -.5], '#aebcd8', .55, .3, .5]], amb=[.085, .08, .08], expo=1.35, vig=0.0, focus=[0, 0])
def one(a):
    fin, f, out, px = a; px = px * 1.8 if f <= CRACK else px; cam = dict(cx=0., cz=-.12, E=1.90, HZ=500., FL=2200., th=0., ph=float(np.pi / 2 - .06)); J = dict(camera=cam, light=LIGHT); c = tc.Cam(**cam); at = c.stage(A((0, 0, 0.))); b = build(fin, f); pl = dict(at=[float(at[0]), float(at[1])], y=0.0, ground=['cloth', '#5a4635', '#3b2c20', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, b, pl, px)
    im = im.astype(np.float32) / 255; h, wd = im.shape[:2]; o, sz, so, sw = w['o'], w['w'], w['so'], w['sw']; X0, Y0, X1, Y1 = so[0], so[1], so[0] + sw[0], so[1] + sw[1]; W_, H_ = int((X1 - X0) * px), int((Y1 - Y0) * px); s = cv2.resize(1 - sh[..., 0].astype(np.float32) / 255, (W_, H_), interpolation=cv2.INTER_LINEAR) * .80; A4 = np.zeros((H_, W_, 4), np.float32); A4[..., 3] = s; x, y = int(round((o[0] - X0) * px)), int(round((o[1] - Y0) * px)); q = A4[y:y + h, x:x + wd]; hh, ww = q.shape[:2]; i = im[:hh, :ww]; al = i[..., 3:] + q[..., 3:] * (1 - i[..., 3:]); q[..., :3] = i[..., :3] * i[..., 3:] / np.maximum(al, 1e-4); q[..., 3:] = al
    ys, xs = np.nonzero(A4[..., 3] > .01); a0, b0, a1, b1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; Image.fromarray((np.clip(A4[b0:b1, a0:a1], 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(out, 'seal_%s_%02d.webp' % (fin, f)), quality=80, method=6, alpha_quality=80)
    return '%s_%02d' % (fin, f), [round((X0 + a0 / px) / UNIT, 4), round((Y0 + b0 / px) / UNIT, 4), round((a1 - a0) / px / UNIT, 4), round((b1 - b0) / px / UNIT, 4)]
UNIT = 2200. / 1.90 * R0          # stage px of the seal's radius there: the rectangles in seals.json are in radii of the seal, so that the game sets it at any size


if __name__ == '__main__':
    if sys.argv[1] == 'merge':                                   # drawn finish by finish on GitHub: their parts of seals.json put together
        D_ = os.path.join(ROOT, 'assets/art/ui/seals'); J = json.load(open(D_ + '/seals.json'))
        for q in WAX:
            f_ = D_ + '/seals_%s.json' % q
            if os.path.exists(f_): J['rect'].update(json.load(open(f_))['rect']); os.remove(f_)
        json.dump(J, open(D_ + '/seals.json', 'w'), separators=(',', ':')); print('merged', len(J['rect'])); sys.exit()
    a = sys.argv[1:]; out = a[0]; fins = [q for q in a[1:] if q in WAX] or list(WAX); fr = list(range(N)); px = 2.0
    if '--frames' in a: i = a.index('--frames'); fr = [int(v) for v in a[i + 1].split(',')]
    if '--ship' in a: out = os.path.join(ROOT, 'assets/art/ui/seals')
    os.makedirs(out, exist_ok=True)
    with get_context('spawn').Pool(4) as p: J = dict(p.map(one, [(q, f, out, px) for q in fins for f in fr], 1))
    fj = os.path.join(out, 'seals%s.json' % ('_' + fins[0] if len(fins) == 1 else '')); json.dump(dict(n=N, fps=FPS, crack=CRACK, rect=J), open(fj, 'w'), separators=(',', ':')); print('drawn', len(J))
