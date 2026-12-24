"""Draws the things of items3d lying on a table (2026-12-23): each as a picture with a clear ground and two shadows of its own, at rest and lifted.
    python3 tools/art/items3d/shoot.py <table.json> [--out dir] [--px 2.2] [--place a,b] <id or 'all' or family prefix w_ a_ t_ r_> ...
<table.json> says from where and in what light:
  camera  cx cz E ph FL [HZ th]        the eye, as in art/abbey_mock/ink3/table_cam.py (stage px 1600 x 1000)
  light   lamps [[x,y,z],colour,strength,radius,fall], amb, expo, vig, focus
  places  {name: {at: [sx, sy] stage px of the middle, y: height of the cloth, m: how wide a thing of size 1 is there (metres), ground: [kind, c1, c2, p]}}
Writes <out>/<place>/<id>.webp (RGBA) and <id>_s.webp (red: how much light is left on the cloth at rest, green: when it is lifted `lift` metres), and
<out>/<place>.json {id: {o: [x, y] of the picture's corner from `at`, w: [w, h], so: , sw: } in stage px, px: density}. The game lays the thing at any `at` near the place.
For another scene (the merchant, the floor after a fight) write another table.json: nothing here knows the smithy."""
import json, os, sys, time
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, gear
import cv2, render, table_cam as tc
from geo import *
INKC = (render.INK * 255).astype(np.uint8)


class Mini(tc.TableScene):
    def build(s):
        render.Scene.build(s)      # a small scene is built anew each time


def scene(J, seed=11):
    S = Mini(tc.Cam(**J['camera']), seed)
    L = J['light']
    for p, c, k, r, f in L['lamps']: S.lamp(p, c, k, r, 8, f)
    S.amb, S.expo, S.vig, S.focus, S.soot = tuple(L['amb']), L['expo'], L['vig'], tuple(L['focus']), (9, 10, 0)
    return S


def ground(S, pl, c, see=True):
    k, c1, c2, p = pl['ground']
    y = pl.get('y', .806)
    m = grid(lambda u, v: (c[0] + (u - .5) * 1.1, 0 * u + y, c[2] + (v - .5) * 1.1), 2, 2)
    m.T = m.V[:, [0, 2, 1]].copy()
    S.add(m, k, c1, c2, tuple(p), shine=.04, see=see)


_made = {}
# how fine each stuff's own marks are on a thing this small
TS = {'iron': 1.7, 'brass': 2.0, 'stone': 1.9, 'hide': 1.3, 'leather': 1.2, 'wood': .8, 'fur': 1.0}
def parts(id):
    if id not in _made:
        M = kit.MODELS[id]; b = kit.B(); M['f'](b); _made[id] = (M, b)
    return _made[id]


def lay(S, id, c, y, wide, see=True, lift=0.0, clear=True, turn=None):
    """puts the thing in the scene; returns its corners"""
    M, b = parts(id)
    V = np.concatenate([p[0].V for p in b.parts])
    a = np.radians(-(M['turn'] if turn is None else turn)); R = A([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    W = V @ R.T; lo, hi = W.min(0), W.max(0)
    s = wide * M['size'] / max(hi[0] - lo[0], (hi[2] - lo[2]) * .92, (hi[1] - lo[1]) * 1.32)
    mid = A([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); put = lambda v: (v @ R.T - mid) * s + (c[0], y + lift + .0006, c[2])
    for i, (m, kind, c1, c2, p, k) in enumerate(b.parts):
        q = m.copy(); q.V = put(m.V); q.T = m.T * TS.get(kind, .62); q.crease = m.crease
        if not clear and i in b.clear: continue
        k = dict(k); sh = k.pop('shadow', True); S.add(q, kind, c1, c2, p, see=see, shadow=sh, **k)
    for p, col, kk in b.lights if see or lift == 0 else []: S.lamp(tuple(put(A([p]))[0]), col, kk * .5, .006, 3, 9.0)
    return put(V)


def shoot(J, id, place, out, px=2.2, lift=.035, seed=11, turn=None):
    pl = J['places'][place]; cam = tc.Cam(**J['camera']); y = pl.get('y', .806); c = cam.at(*pl['at'], y); wide = pl['m']
    S = scene(J, seed); W = lay(S, id, c, y, wide, turn=turn); q = cam.stage(W); a = np.floor(q.min(0)) - 5; b = np.ceil(q.max(0)) + 5
    a, b = np.floor(a / 2) * 2, np.ceil(b / 2) * 2
    win = (*a, *b); ground(S, pl, c, see=False); n = lambda im: (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
    im = n(S.shot(px, win, spp=1.5)); cov = np.asarray(S.g['oid']) >= 0; ink = np.asarray(S.inkA)
    if parts(id)[1].clear:         # clear glass: what is in it and behind it, then the glass over that
        oid = np.asarray(S.g['oid']).copy(); gl = np.isin(oid, parts(id)[1].clear); S = scene(J, seed); lay(S, id, c, y, wide, clear=False, turn=turn); ground(S, pl, c, see=False); i2 = n(S.shot(px, win, spp=1.5)); c2 = np.asarray(S.g['oid']) >= 0
        lum = im.max(-1) / 255.; g = np.clip(.26 + .9 * np.clip(lum - .42, 0, 1), 0, 1); g = np.where(gl, np.maximum(g, ink), 1.)[..., None]
        al = np.where(gl, np.maximum(np.maximum(c2, 0) * 1., g[..., 0]), 1.); im = np.where(gl[..., None], (im * g + i2 * c2[..., None] * (1 - g)) / np.maximum(g + c2[..., None] * (1 - g), 1e-3), im); alpha = np.where(cov, al, ink)
    else: alpha = np.where(cov, 1.0, ink)
    im = np.where(cov[..., None], im, INKC).astype(np.uint8)
    d = os.path.join(out, place); os.makedirs(d, exist_ok=True); Image.fromarray(np.dstack([im, n(alpha)]), 'RGBA').save(os.path.join(d, id + '.webp'), quality=92, method=6)
    # the shadows, wider than the thing, half as dense
    mg = 34; w2 = (a[0] - mg, a[1] - mg * .6, b[0] + mg * 1.8, b[1] + mg * 1.8); sp = px / 2
    def fl(see_item, up):
        S = scene(J, seed)
        if see_item: lay(S, id, c, y, wide, see=False, lift=up, turn=turn)
        ground(S, pl, c); return S.shot(sp, w2, spp=2.0, hatch=0)
    g0, g1, g2 = fl(False, 0), fl(True, 0), fl(True, lift); k = np.array([.3, .55, .15]); s_ = lambda g: cv2.GaussianBlur((g @ k).astype(np.float32), (0, 0), .8); z = np.maximum(s_(g0), 1e-3)
    r, g = np.clip(s_(g1) / z, 0, 1), np.clip(cv2.GaussianBlur(s_(g2), (0, 0), 2.0) / z, 0, 1)
    # nothing at the rim of the picture, so no edge is ever seen
    h, w = r.shape; e = np.minimum(np.minimum(np.arange(w), w - 1 - np.arange(w))[None], np.minimum(np.arange(h), h - 1 - np.arange(h))[:, None]); e = np.clip(e / 9., 0, 1); r, g = 1 - (1 - r) * e, 1 - (1 - g) * e
    Image.fromarray(np.dstack([n(r), n(g), n(g * 0 + 1)])).save(os.path.join(d, id + '_s.webp'), quality=88, method=6)
    at = A(pl['at'], float)
    return dict(o=[float(v) for v in a - at], w=[im.shape[1] / px, im.shape[0] / px], so=[float(w2[0] - at[0]), float(w2[1] - at[1])], sw=[w / sp, h / sp])


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
    out, px, pls = opt('--out', None), float(opt('--px', 2.2)), opt('--place', None); J = json.load(open(a[0])); out = out or os.path.join(os.path.dirname(a[0]), 'items'); ids = [i for i in kit.MODELS if any(q == 'all' or i == q or (q.endswith('_') and i.startswith(q)) for q in a[1:])]
    for place in (pls.split(',') if pls else J['places']):
        f = os.path.join(out, place + '.json'); D = json.load(open(f)) if os.path.exists(f) else {}
        for id in ids:
            if J['places'][place].get('only') and not id.startswith(tuple(J['places'][place]['only'])): continue
            t = time.time(); sys.stdout = open(os.devnull, 'w')
            try: D[id] = shoot(J, id, place, out, px)
            finally: sys.stdout = sys.__stdout__
            os.makedirs(out, exist_ok=True); json.dump(D, open(f, "w"), separators=(",", ":"))
            print(place, id, round(time.time() - t, 1), 's', flush=True)
        os.makedirs(out, exist_ok=True); json.dump(D, open(f, 'w'), separators=(',', ':'))
