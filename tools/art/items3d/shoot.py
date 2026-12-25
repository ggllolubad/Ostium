"""Draws the things of items3d lying on a table (2026-12-23): each as a picture with a clear ground and two shadows of its own, at rest and lifted.
    python3 tools/art/items3d/shoot.py <table.json> [--out dir] [--px 2.2] [--place a,b] <id or 'all' or family prefix w_ a_ t_ r_> ...
<table.json> says from where and in what light:
  camera  cx cz E ph FL [HZ th]        the eye, as in art/abbey_mock/ink3/table_cam.py (stage px 1600 x 1000)
  light   lamps [[x,y,z],colour,strength,radius,fall], amb, expo, vig, focus
  places  {name: {at: [sx, sy] stage px of the middle, y: height of the cloth, m: how wide a thing of size 1 is there (metres), ground: [kind, c1, c2, p]}}
          k: {id or its beginning: larger or smaller than m says}; tilt: propped up toward us (degrees); patch: four corners [x, y, z] of what it lies on, when that is small; drape: [[id beginnings], [x, z], [x, z]] hangs over the edge between two points
          a place may be seen from another camera (cam: its name in the file) at the same spot of the table (of: [sx, sy] in the first camera's view)
Writes a sheet a place: <out>/<place>.webp (RGBA), <place>_s.webp (red: how much light is left on the cloth at rest, green: when it is lifted `lift` metres), and
<place>.json {id: {r: rect in the sheet, s: rect in the shadows' sheet, o: [x, y] of the picture's corner from the place's middle, w: [w, h], so, sw: the same for the shadow, in stage px}}.
The game lays the thing at any spot near the place.
For another scene (the merchant, the floor after a fight) write another table.json: nothing here knows the smithy."""
import json, os, sys, time
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, gear, relics, relics_iron, supplies, relics_wild, relics_holy, relics_craft, callings, laid
import cv2, render, table_cam as tc
from geo import *
INKC = (render.INK * 255).astype(np.uint8)


_edges, _now = render.ink_edges, [None]


def edges(oid, pid, Z, N, P, band, oi, ok, lum, px):
    """render's lines, but the pieces one body was cut into (kit.split) count as that one body"""
    G = getattr(_now[0], 'grp', None)
    if G:
        rep, best = np.arange(oid.max() + 2, dtype=np.int32), {}
        for o, g in G.items(): best[g] = o if g not in best or oi[o] > oi[best[g]] else best[g]
        for o, g in G.items():
            if o < len(rep): rep[o] = best[g]
        on = np.isin(oid, list(G)); oid = np.where(oid >= 0, rep[np.maximum(oid, 0)], oid).astype(oid.dtype); pid = np.where(on, -7, pid).astype(pid.dtype)
    return _edges(oid, pid, Z, N, P, band, oi, ok, lum, px)
render.ink_edges = edges


class Mini(tc.TableScene):
    def shot(s, *a, **k):
        _now[0] = s; return super().shot(*a, **k)

    def build(s):
        render.Scene.build(s)      # a small scene is built anew each time


def scene(J, seed=11, cam='camera'):
    S = Mini(tc.Cam(**J[cam]), seed)
    L = J['light']
    for p, c, k, r, f in L['lamps']: S.lamp(p, c, k, r, 8, f)
    S.amb, S.expo, S.vig, S.focus, S.soot = tuple(L['amb']), L['expo'], L['vig'], tuple(L['focus']), (9, 10, 0)
    return S


def ground(S, pl, c, see=True):
    k, c1, c2, p = pl['ground']
    y = pl.get('y', .806)
    m = grid(lambda u, v: (c[0] + (u - .5) * 1.1, 0 * u + y, c[2] + (v - .5) * 1.1), 2, 2)
    if 'patch' in pl: a, b, d, e = A(pl['patch']); m = grid(lambda u, v: tuple(np.moveaxis((a + (b - a) * u[..., None]) * (1 - v[..., None]) + (e + (d - e) * u[..., None]) * v[..., None], -1, 0)), 12, 6); up = np.cross(m.V[m.F[0, 1]] - m.V[m.F[0, 0]], m.V[m.F[0, 2]] - m.V[m.F[0, 0]])[1]; m.F = m.F if up > 0 else m.F[:, ::-1]      # only as large as what it lies on
    m.T = m.V[:, [0, 2, 1]].copy()
    S.add(m, k, c1, c2, tuple(p), shine=.04, see=see)


_made = {}
# how fine each stuff's own marks are on a thing this small
TS = {'iron': 1.7, 'brass': 2.0, 'stone': 1.9, 'hide': 1.3, 'leather': 1.2, 'wood': .8, 'fur': 1.0}
def parts(id):
    if id not in _made:
        M = kit.MODELS[id]; b = kit.B(); M['f'](b); _made[id] = (M, b)
    return _made[id]


def over_edge(v, y, p, q, H=0., r=.016, fall=78):
    """what lies past the line p-q (world x, z) bends round it and hangs down: a coat over an anvil"""
    p, q = A(p), A(q); d = (q - p) / np.linalg.norm(q - p); n = A((d[1], -d[0])); n = n if n[1] < 0 else -n      # toward us
    t = (v[:, [0, 2]] - p) @ n; h = v[:, 1] - y; e = np.maximum(t, 0); m = np.radians(fall); R = r + .8 * H; a = np.minimum(e / R, m); rest = np.maximum(e - R * m, 0)      # measured along its upper side: a thick coat is pressed together below, not torn open above
    f = r * np.sin(a) + rest * np.cos(m) + h * np.sin(a); g = -(r * (1 - np.cos(a)) + rest * np.sin(m)) + h * np.cos(a); o = v.copy(); k = t > 0
    o[k, 1] = y + g[k]; s = np.where(k, f - e, 0); o[:, 0] += n[0] * s; o[:, 2] += n[1] * s; return o


def lay(S, id, c, y, wide, see=True, lift=0.0, clear=True, turn=None, skip=(), foot=False, tilt=0.0, drape=None):
    """puts the thing in the scene; returns its corners. id may be a kit.B built where it lies, in the scene's own metres"""
    if isinstance(id, kit.B):
        for i, (m, kind, c1, c2, p, k) in enumerate(id.parts):
            q = m.copy(); q.V = m.V + (0, lift, 0); k = dict(k); sh = k.pop('shadow', True); S.add(q, kind, c1, c2, p, see=see, shadow=sh, **k)
        return np.concatenate([p[0].V for p in id.parts])
    M, b = parts(id)
    V = np.concatenate([p[0].V for i, p in enumerate(b.parts) if i not in b.nofit])
    a = np.radians(-(M['turn'] if turn is None else turn)); R = A([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    if tilt: q = np.radians(tilt); R = A([[1, 0, 0], [0, np.cos(q), -np.sin(q)], [0, np.sin(q), np.cos(q)]]) @ R
    W = V @ R.T; lo, hi = W.min(0), W.max(0)
    s = wide * M['size'] / max(hi[0] - lo[0], (hi[2] - lo[2]) * 1.06, (hi[1] - lo[1]) * 1.32)
    mid = A([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); le = np.radians(M.get('lean', 0) if see or foot else 0); Q = A([[1, 0, 0], [0, np.cos(le), -np.sin(le)], [0, np.sin(le), np.cos(le)]]); ft = W[(W[:, 1] - lo[1]) * s < .0065][:, 2]; sink = max(0., (mid[2] - ft.min()) * s) * np.sin(le)      # tipped back, the front of its foot rose off the table and the thing hovered over its own shadow (reviewer, 2026-12-24): let down until that edge touches again
    bend = (lambda v: over_edge(v, y + lift, *drape, H=(hi[1] - lo[1]) * s)) if drape else (lambda v: v); put = lambda v: bend(((v @ R.T - mid) * s) @ Q.T + (c[0], y + lift + .0006 - sink, c[2]))      # leaned back only for the eye, never for the shadow
    if foot: return [(put(m.V), (m.V @ R.T - mid)[:, 1] * s, m.F, i in b.clear) for i, (m, *_) in enumerate(b.parts) if i not in b.nofit]
    whole = (hi[0] - lo[0]) * max(hi[2] - lo[2], (hi[1] - lo[1]) * .8)
    for i, (m, kind, c1, c2, p, k) in enumerate(b.parts):
        q = m.copy(); q.V = put(m.V); q.T = m.T * TS.get(kind, .62); q.crease = m.crease
        if not clear and i in b.clear or i in skip: continue
        if k.get('cast') and see: continue      # a part that is only there for the shadow (kit: cast=True): it joins a high thing's shadow to its foot
        k = dict(k); k.pop('cast', None); sh = k.pop('shadow', True); T = m.V[m.F]; ar = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1).sum() / 8 / whole; k['ink'] = k.get('ink', 1.0) * float(np.clip(.52 + .48 * (ar / .10) ** .7, 0, 1)); S.add(q, kind, c1, c2, p, see=see, shadow=sh, **k); g_ = {kit.BODY.get(int(u)) for u in np.unique(m.P)} if b.whole else set()      # a crumb has not the line of a chest
        if len(g_) == 1 and None not in g_: S.grp = getattr(S, 'grp', {}); S.grp[len(S.obj) - 1] = g_.pop()
    for p, col, kk in b.lights if see or lift == 0 else []: S.lamp(tuple(put(A([p]))[0]), col, kk * .5, .006, 3, 9.0)
    return put(np.concatenate([p[0].V for p in b.parts]))


def lifted(im, k):
    """a place far from the lamp: the thing itself a little lighter than the light there gives, its ink and brightest spots as they are (the smithy's leather, 2026-12-24)"""
    im = im.copy(); c = im[..., :3] / 255.; im[..., :3] = ((1 - (1 - c) ** k) * 255 + .5).astype(np.uint8); return im


def shoot(J, id, pl, px=2.2, lift=.035, seed=11, turn=None, flames=False):
    """-> picture RGBA, shadows RG, where they lie (stage px from the place's middle)"""
    ck = pl.get('cam', 'camera'); cam = tc.Cam(**J[ck]); y = pl.get('y', .808); px = pl.get('px', px)
    c = tc.Cam(**J['camera']).at(*pl['of'], y) if 'of' in pl else cam.at(*pl['at'], y); at = cam.stage(c); wide = pl.get('m', 1); fit = max((k for k in pl.get('k', {}) if isinstance(id, str) and id.startswith(k)), key=len, default=None); wide *= pl['k'][fit] if fit else 1
    more = dict(tilt=pl.get('tilt', 0.0)); more.update(drape=pl['drape'][1:]) if 'drape' in pl and isinstance(id, str) and id.startswith(tuple(pl['drape'][0])) else None
    new = lambda: scene(J, seed, ck); clear = [] if isinstance(id, kit.B) else parts(id)[1].clear
    S = new(); W = lay(S, id, c, y, wide, turn=turn, **more); q = cam.stage(W); a = np.floor(q.min(0)) - 5; b = np.ceil(q.max(0)) + 5
    a, b = np.floor(a / 2) * 2, np.ceil(b / 2) * 2
    win = (*a, *b); ground(S, pl, c, see=False); n = lambda im: (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
    im = n(S.shot(px, win, spp=1.5)); cov = np.asarray(S.g['oid']) >= 0; ink = np.asarray(S.inkA); first = np.asarray(S.g['oid']).copy()
    if clear:                      # clear glass: what is in it and behind it, then the glass over that
        oid = np.asarray(S.g['oid']).copy(); gl = np.isin(oid, clear); S = new(); lay(S, id, c, y, wide, clear=False, turn=turn, **more); ground(S, pl, c, see=False); i2 = n(S.shot(px, win, spp=1.5)); c2 = np.asarray(S.g['oid']) >= 0
        lum = im.max(-1) / 255.; bd = np.full(oid.max() + 2, .26); [bd.__setitem__(i, v) for i, v in parts(id)[1].body.items() if i < len(bd)]; g = np.clip(bd[np.maximum(oid, 0)] + .9 * np.clip(lum - .42, 0, 1), 0, 1); g = np.where(gl, np.maximum(g, ink), 1.)[..., None]
        al = np.where(gl, np.maximum(np.maximum(c2, 0) * 1., g[..., 0]), 1.); im = np.where(gl[..., None], (im * g + i2 * c2[..., None] * (1 - g)) / np.maximum(g + c2[..., None] * (1 - g), 1e-3), im); alpha = np.where(cov, al, ink)
    else: alpha = np.where(cov, 1.0, ink)
    im = np.dstack([np.where(cov[..., None], im, INKC).astype(np.uint8), n(alpha)])
    fire = [] if isinstance(id, kit.B) or not flames else parts(id)[1].flames
    if fire:                       # the fire on a picture of its own; the thing again without it (its light stays), clear glass whole
        o1 = np.asarray(first); on = np.isin(o1, fire); S = new(); lay(S, id, c, y, wide, turn=turn, skip=fire, **more); ground(S, pl, c, see=False); i3 = n(S.shot(px, win, spp=1.5)); c3 = np.asarray(S.g['oid']) >= 0; k3 = np.asarray(S.inkA)
        near = cv2.dilate(on.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; fl_ = np.dstack([im[..., :3], np.where(near, im[..., 3], 0).astype(np.uint8)]); im = np.where(near[..., None], np.dstack([np.where(c3[..., None], i3, INKC).astype(np.uint8), n(np.where(c3, 1.0, k3))]), im)
    # the shadows, wider than the thing, half as dense
    mg = 34 if ck == 'camera' else 16; w2 = (a[0] - mg, a[1] - mg * .6, b[0] + mg * 1.8, b[1] + mg * 1.8); sp = px / 2
    def fl(see_item, up):
        S = new()
        if see_item: lay(S, id, c, y, wide, see=False, lift=up, turn=turn, **more)
        ground(S, pl, c); return S.shot(sp, w2, spp=2.0, hatch=0)
    g0, g1, g2 = fl(False, 0), fl(True, 0), fl(True, lift); k = np.array([.3, .55, .15]); s_ = lambda g: cv2.GaussianBlur((g @ k).astype(np.float32), (0, 0), .8); z = np.maximum(s_(g0), 1e-3)
    r, g = np.clip(s_(g1) / z, 0, 1), np.clip(cv2.GaussianBlur(s_(g2), (0, 0), 2.0) / z, 0, 1)
    if 'patch' in pl: on = cv2.erode((z > .02).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; soft_ = cv2.GaussianBlur(on.astype(np.float32), (0, 0), 1.2); r, g = 1 - (1 - r) * soft_ * on, 1 - (1 - g) * soft_ * on
    # the ground's own grain is no shadow: what most of the rim shows is full light
    for q in (r, g): e = np.concatenate([q[2:6, 6:-6].ravel(), q[-6:-2, 6:-6].ravel(), q[6:-6, 2:6].ravel(), q[6:-6, -6:-2].ravel()]); q[:] = np.clip(q / np.clip(np.percentile(e, 30), .7, 1), 0, 1)
    see_ = cv2.warpAffine(cov.astype(np.uint8) * 255, np.float32([[sp / px, 0, (a[0] - w2[0]) * sp], [0, sp / px, (a[1] - w2[1]) * sp]]), r.shape[::-1]) > 40; near = cv2.dilate(see_.astype(np.uint8), np.ones((2 * int(6 * sp) + 1,) * 2, np.uint8)) > 0
    for q in (r, g): nl, lb = cv2.connectedComponents((q < .965).astype(np.uint8)); own = np.zeros(nl, bool); own[np.unique(lb[near])] = True; own[0] = True; stray = cv2.dilate((~own[lb]).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; q[stray & ~near] = 1
    # where it touches: a tight dark line under every foot, whatever the lamps do
    if not isinstance(id, kit.B):
        M_, Mg = np.zeros(r.shape, np.uint8), np.zeros(r.shape, np.uint8); tr = lambda P: ((cam.stage(P) - (w2[0], w2[1])) * sp * 16).astype(np.int32)
        for P, hh, F, gl_ in lay(new(), id, c, y, wide, turn=turn, foot=True, **more):
            T = F[hh[F].max(1) < .0065]
            if len(T): cv2.fillPoly(Mg if gl_ else M_, list(tr(P[T].reshape(-1, 3)).reshape(-1, 3, 2)), 255, shift=4)
        if Mg.any(): M_ = np.maximum(M_, cv2.subtract(Mg, cv2.erode(Mg, np.ones((3, 3), np.uint8))))      # under clear glass the table is seen: only its edge is dark
        la = max(J['light']['lamps'], key=lambda l: l[2])[0]; v = A(c) - la; v[1] = 0; v = v / max(np.linalg.norm(v), 1e-6) * .02; u = tr(A([c + v]))[0] - tr(A([c]))[0]; u = u / max(np.linalg.norm(u), 1e-6)      # which way its shadow falls: the lit side keeps a clean edge
        sh_ = lambda q, k: cv2.warpAffine(q, np.float32([[1, 0, u[0] * k * sp], [0, 1, u[1] * k * sp]]), q.shape[::-1]); d = cv2.dilate(M_, np.ones((3, 3), np.uint8)).astype(np.float32) / 255; r = r * (1 - .62 * cv2.GaussianBlur(sh_(d, 1.8), (0, 0), .8 * sp)) * (1 - .30 * cv2.GaussianBlur(sh_(d, 5.0), (0, 0), 2.6 * sp))
    # nothing at the rim of the picture, so no edge is ever seen
    h, w = r.shape; e = np.minimum(np.minimum(np.arange(w), w - 1 - np.arange(w))[None], np.minimum(np.arange(h), h - 1 - np.arange(h))[:, None]); e = np.clip(e / 9., 0, 1); r, g = 1 - (1 - r) * e, 1 - (1 - g) * e
    if pl.get('lift'): im = lifted(im, pl['lift'])
    return im, np.dstack([n(r), n(g), n(g * 0 + 1)]), dict(({'_f': fl_} if fire else {}), o=[round(float(v), 2) for v in a - at], w=[round(im.shape[1] / px, 2), round(im.shape[0] / px, 2)], so=[round(float(w2[0] - at[0]), 2), round(float(w2[1] - at[1]), 2)], sw=[round(w / sp, 2), round(h / sp, 2)])


def pack(P, f, pad=3, mode='RGBA'):
    """pictures {name: array} on one sheet (shelves, tallest first) -> {name: [x, y, w, h]}"""
    W = max(256, int(np.ceil(np.sqrt(sum((p.shape[0] + pad) * (p.shape[1] + pad) for p in P.values()) * 1.12) / 64) * 64), max(p.shape[1] for p in P.values()) + 2 * pad)
    def high(W):      # how tall the sheet comes out at this width: the best of a few is taken
        x = y = pad; hh = 0
        for h, w in sorted((p.shape[:2] for p in P.values()), key=lambda q: -q[0]):
            if x + w + pad > W: x, y, hh = pad, y + hh + pad, 0
            x += w + pad; hh = max(hh, h)
        return y + hh + pad
    W = min((int(W * k / 4) * 4 for k in np.linspace(1, 1.35, 15)), key=lambda w: w * high(w) if max(w, high(w)) <= 8192 else 1e12); x = y = pad; hh = 0; R = {}
    for k in sorted(P, key=lambda k: -P[k].shape[0]):
        h, w = P[k].shape[:2]
        if x + w + pad > W: x, y, hh = pad, y + hh + pad, 0
        R[k] = [x, y, w, h]; x += w + pad; hh = max(hh, h)
    o = np.zeros((int(np.ceil((y + hh + pad) / 4) * 4), W, 4 if mode == 'RGBA' else 3), np.uint8)
    if mode != 'RGBA': o[:] = 255
    for k, (x, y, w, h) in R.items(): o[y:y + h, x:x + w] = P[k]
    Image.fromarray(o, mode).save(f, quality=90, method=6); return R


def write(T, out, name):
    """T: {id: (picture, shadows, where)} -> <out>/<name>.webp, <name>_s.webp, <name>.json {id: {r: rect in the sheet, s: rect in the shadows' sheet, o, w, so, sw}}"""
    os.makedirs(out, exist_ok=True); R, Q = pack({k: v[0] for k, v in T.items()}, os.path.join(out, name + '.webp')), pack({k: v[1] for k, v in T.items()}, os.path.join(out, name + '_s.webp'), mode='RGB')
    F = {k: v[2].pop('_f') for k, v in T.items() if '_f' in v[2]}; F = pack(F, os.path.join(out, name + '_f.webp')) if F else {}
    json.dump({k: dict(v[2], r=R[k], s=Q[k], **({'f': F[k]} if k in F else {})) for k, v in T.items()}, open(os.path.join(out, name + '.json'), 'w'), separators=(',', ':'))


def quiet(f, *a, **k):
    sys.stdout = open(os.devnull, 'w')
    try: return f(*a, **k)
    finally: sys.stdout = sys.__stdout__


def things(J, T, out, px=2.2):
    """what a table has of its own (tools, heaps, a till): T {name: function giving a kit.B built where it lies}"""
    D = {}
    for k, f in T.items():
        t = time.time(); pl = dict(at=[0, 0], y=J['top'] + .004, ground=['plain', '#5a412a', None, [0, 0, 0]]); b = f(); V = np.concatenate([p[0].V for p in b.parts]); q = tc.Cam(**J['camera']).stage(np.array([(V[:, 0].min() + V[:, 0].max()) / 2, pl['y'], (V[:, 2].min() + V[:, 2].max()) / 2])); pl['at'] = [float(q[0]), float(q[1])]
        im, sh, w = quiet(shoot, J, b, pl, px); w['at'] = [round(v, 2) for v in pl['at']]; D[k] = (im, sh, w); print(k, round(time.time() - t, 1), 's', flush=True)
    write(D, out, 'things')


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
    out, px, pls = opt('--out', None), float(opt('--px', 2.2)), opt('--place', None); fl = '--flames' in a; a = [x for x in a if x != '--flames']; J = json.load(open(a[0])); out = out or os.path.join(os.path.dirname(a[0]), 'items'); ids = [i for i in kit.MODELS if any(q == 'all' or i == q or (q.endswith('_') and i.startswith(q)) for q in a[1:])]
    for place in (pls.split(',') if pls else J['places']):
        pl = J['places'][place]; T = {}
        for id in ids:
            if pl.get('only') and not id.startswith(tuple(pl['only'])): continue
            t = time.time(); T[id] = quiet(shoot, J, id, pl, px, flames=fl); print(place, id, round(time.time() - t, 1), 's', flush=True)
        if T: write(T, out, place)
