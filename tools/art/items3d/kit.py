"""The things of the game as solids (2026-12-23): builder and shared makers. See README.md.
A model is a function f(B) that adds its parts to B, lying as it would lie on a table: x to the right, z away from us, y up, resting on y = 0.
Model it at any size: shoot.py brings it to the size asked for. Everything is a little stout, as the icons are: it is seen small."""
import os, sys
INK3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'art', 'abbey_mock', 'ink3')
sys.path.insert(0, INK3)
import numpy as np
from geo import *
import geo, props as pr, table_kit as tk
import shapely, shapely.geometry as sg

MODELS = {}
BODY = {}                 # piece -> the body it was cut from (split)
_sweep, _tube = geo.sweep, geo.tube


def _round(m, r):
    """geo.sweep measures its marks round the unit section: a thin bar got a hundred lines along it and iron looked like wood. Here they are as long as the bar is thick"""
    if m is not None and len(m.V): k = float(np.mean(r)) if r is not None else 1.0; m.T[:, 1] *= k
    return m
def sweep(P, sec, scale=None, *a, **k): return _round(_sweep(P, sec, scale, *a, **k), scale)
def tube(P, r, n=9, closed=False, smooth=0, **k): return _round(_tube(P, r, n, closed, smooth, **k), r)


def model(id, turn=0.0, size=1.0, stands=False, lean=0.0):
    """turn: how it is laid (degrees); size: against the others (1 = as wide as a place on the table allows); laid.py has the last word on both
    lean: a tall thing is drawn as if tipped back by so many degrees, so that its name-giving side is seen from above; its shadow stays that of the upright thing"""
    def d(f):
        MODELS[id] = dict(f=f, turn=turn, size=size, stands=stands, lean=lean)
        return f
    return d


def tone(c, sat=1.0, val=1.0, hue=None, k=0.0):
    """a colour made duller, darker, or drawn k of the way to a hue (degrees)"""
    import colorsys
    r, g, b_ = (int(c.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)); h, s, v = colorsys.rgb_to_hsv(r, g, b_)
    if hue is not None and s > .08: h = h + (((hue / 360 - h) + .5) % 1 - .5) * k
    return '#%02x%02x%02x' % tuple(int(round(np.clip(q, 0, 1) * 255)) for q in colorsys.hsv_to_rgb(h % 1, min(s * sat, 1), min(v * val, 1)))


def mix(a, b, t): return '#%02x%02x%02x' % tuple(int(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t)) for i in (1, 3, 5))


class B:
    """collects parts; the same call names as props.py, without a scene"""
    def __init__(s):
        s.parts, s.clear, s.lights, s.flames, s.nofit, s.body, s.whole = [], [], [], [], [], {}, False      # flames: which parts are fire (shoot.py --flames gives them a picture of their own); nofit: parts that do not count when the thing is brought to size

    def add(s, m, kind='plain', c1='#808080', c2=None, p=(0, 0, 0, 0), **k):
        if m is not None and len(m.F):
            if kind == 'glass' and not k.pop('solid', False) and p[0] >= .10: m = s._level(m, c1, p, k)
            s.parts.append((m, kind, c1, c2, p, k))

    def _level(s, m, c, p, k):
        """a filling with a flat top: a leaned flat surface mirrors the lamp and turned every liquid to cream. The top gets the liquid's own colour, a step lighter, without gloss, and a thin bright rim"""
        V, F = m.V, m.F; n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); a = np.linalg.norm(n, axis=1); up = n[:, 1] / np.maximum(a, 1e-12); y = V[:, 1][F]; hi = V[:, 1].max(); t = (np.abs(up) > .995) & (y.min(1) > hi - 1e-3 * max(np.ptp(V[:, 1]), 1e-6) - 1e-5)
        if a[t].sum() < .10 * a.sum() or t.all(): return m
        T = Mesh(V.copy(), F[t], crease=.9); e = np.concatenate([F[t][:, [0, 1]], F[t][:, [1, 2]], F[t][:, [2, 0]]]); q = np.round(V, 6); _, w = np.unique(q, axis=0, return_inverse=True); w = w.ravel(); ew = np.sort(w[e], 1); u, i0, cnt = np.unique(ew, axis=0, return_index=True, return_counts=True); R = np.ptp(V[np.unique(F[t])][:, [0, 2]], axis=0).max() / 2; E = [e[i] for i, z in zip(i0, cnt) if z == 1 and np.linalg.norm(V[e[i][0]] - V[e[i][1]]) > 1e-6]
        s.parts.append((T, 'plain', mix(c, '#ffffff', .16), None, (0, 0, 0), dict(shine=0, ink=.4)))
        if E: s.parts.append((add([tube([V[i] * (.985, 1, .985) + V[np.unique(F[t])].mean(0) * (.015, 0, .015) + (0, R * .010, 0), V[j] * (.985, 1, .985) + V[np.unique(F[t])].mean(0) * (.015, 0, .015) + (0, R * .010, 0)], R * .030, 4) for i, j in E]), 'plain', mix(c, '#ffffff', .52), None, (0, 0, 0), dict(shine=0, ink=0)))
        g = Mesh(V.copy(), F[~t], crease=m.crease); g.T = m.T if m.T is not None else g.T; return g

    # ---- what they are made of
    def iron(s, m, rust=0.0, c=('#6a6e78', '#6a3d26'), bright=.35, **k): s.add(m, 'iron', c[0], tone(c[1], .66, .74), (rust or -.4, k.pop('ham', 6), bright), **{'shine': .7, 'gloss': 12, **k})
    def steel(s, m, rust=0.0, c=('#a4aab6', '#7a4a2c'), **k): s.add(m, 'iron', c[0], tone(c[1], .66, .74), (rust or -.4, k.pop('ham', 4), .3), **{'shine': 1.1, 'gloss': 20, **k})
    def dark(s, m, c=('#3c3e48', '#26262e'), **k): s.add(m, 'iron', c[0], c[1], (0, k.pop('ham', 5), .35), **{'shine': .9, 'gloss': 16, **k})
    def brass(s, m, t=.1, c=('#a8803a', '#5a4a2c'), **k): s.add(m, 'brass', c[0], mix(c[1], c[0], .5), (t * .6 - .32,), **{'shine': .9, 'gloss': 12, **k})      # one colour, one long light: even flecks are camouflage
    def copper(s, m, c=('#d88a66', '#8c4a38'), **k): s.add(m, 'brass', c[0], mix(c[1], c[0], .4), (-.3,), **{'shine': 1.0, 'gloss': 14, **k})
    def verdigris(s, m, t=.3, c=('#94763a', '#4f7566'), **k): 
        """brass the sea has had: green low down and in a few places that run together, clean where hands and sand rub it"""
        V = m.V; lo, hi = V[:, 1].min(), V[:, 1].max(); R = max(np.ptp(V, axis=0).max(), 1e-6); q = lambda v: noise(v * 2.6 / R + 3.1, 5) + .35 * noise(v * 9 / R, 6) + .55 * ((lo + hi) / 2 - v[:, 1]) / max(hi - lo, 1e-6) - (.62 - t)
        a, g = split(m, q); s.brass(a, .1, (c[0], mix(c[0], '#3a2a14', .5)), **k) if a is not None else None
        if g is not None: s.add(g, 'stone', c[1], mix(c[1], '#20302a', .4), (0, .3, 0), **{**k, 'shine': .12, 'ink': k.get('ink', 1.0) * .45})

    def patina(s, m, t=.25, c=('#c0903a', '#5f8676'), seed=3, **k):
        """gold or brass that lay in the sea and was worn again: green only in the hollows, inside a band, underneath, in pits, over the part t of it, its edge soft"""
        from scipy.spatial import cKDTree
        V, F = m.V, m.F; fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); a = np.linalg.norm(fn, axis=1); ce = V[F].mean(1); fn = fn / np.maximum(a, 1e-12)[:, None]; mid = (V.max(0) + V.min(0)) / 2; R = max(np.ptp(V, axis=0).max(), 1e-6); T = cKDTree(ce); o = 1 if (np.sum(fn * (ce - mid), 1) * a).sum() > 0 else -1
        def q(v): j = T.query(v, k=4)[1]; n_ = fn[j].mean(1) * o; d = mid - v; d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; return .55 * np.sum(n_ * d, 1) - .35 * n_[:, 1] + .75 * noise(v * 7 / R, seed) + .45 * noise(v * 21 / R, seed + 1)
        f = q(ce); i = np.argsort(-f); th = f[i][np.searchsorted(np.cumsum(a[i]) / a.sum(), t).clip(0, len(i) - 1)]; g_, rest = split(m, lambda v: th - q(v)); h_, met = split(rest, lambda v: th - .10 - q(v)) if rest is not None else (None, None)
        s.brass(met, 0, (c[0], mix(c[0], '#3a2a14', .5)), **k) if met is not None else None; s.add(h_, 'stone', mix(c[0], c[1], .55), mix(mix(c[0], c[1], .55), '#20302a', .35), (0, .3, 0), shine=.3, ink=0) if h_ is not None else None; s.add(g_, 'stone', c[1], mix(c[1], '#20302a', .4), (0, .3, 0), shine=.12, ink=.12) if g_ is not None else None

    def wood(s, m, c=('#80573010'[:7], '#5a3e26'), gs=2.0, worn=.4, **k): s.add(m, 'wood', tone(c[0], .66, 1.0, 34, .5), tone(c[1], .62, .95, 34, .5), (gs, 0, .15, worn), **{'shine': .2, **k})
    def leather(s, m, c=('#6a4128', '#452818'), **k): s.add(m, 'leather', tone(c[0], .80, .90), tone(c[1], .80, .84), **{'shine': .24, **k})
    def cloth(s, m, c=('#8a7a5c', '#5e5240'), w=420, stain=.15, **k): s.add(m, 'cloth', c[0], c[1], (0, w * 2.4, 0, stain), **{'shine': .05, **k})
    def bone(s, m, c=('#c9bd9a', '#8a7a58'), **k): s.add(m, 'hide', c[0], c[1], **{'shine': .22, 'gloss': 10, **k})
    def cord(s, m, c=('#94804f', '#665534'), **k): s.add(m, 'straw', c[0], c[1], **{'shine': .08, 'ink': .8, **k})
    def stone(s, m, c=('#75767a', '#57585c'), **k): s.add(m, 'stone', c[0], c[1], (0, .7, 0), **{'shine': .12, **k})
    def wax(s, m, c='#c9b88c', top=9.0, lit=0.0, **k): s.add(m, 'wax', c, None, (top, lit), **{'shine': .45, 'gloss': 14, **k})
    def gem(s, m, c='#1f7f74', own=.05, **k): s.add(m, 'glass', c, None, (own,), solid=True, **{'shine': 1.4, 'gloss': 26, **k})
    def paint(s, m, c, **k): s.add(m, 'plain', c, None, (0, 0, 0), **{'shine': .12, 'ink': .6, **k})
    def glow(s, m, c, p=1.6, **k): s.add(m, 'emit', c, None, (p,), **{'shine': 0, 'shadow': False, 'ink': .5, **k})
    def fire(s, m, c, p=1.6, **k): s.flames.append(len(s.parts)); s.glow(m, c, p, **k)      # a flame of another shape or colour
    def glass(s, m, c='#6f8a86', body=.26, **k):
        """clear glass: what lies under it shows through (shoot.py gives it half its body; its ink and its lights stay whole)"""
        s.clear.append(len(s.parts)); s.body[len(s.parts)] = body      # body: how much it hides (.26 clear, .9 sooted)
        s.add(m, 'glass', c, None, (k.pop('own', .03),), solid=True, **{'shine': 2.0, 'gloss': 30, 'shadow': False, **k})

    def flame(s, p, h=.05, w=1.0, seed=1, wick=True, cols=('#c8380a', '#ff8418', '#ffd873')):
        """a small fire on its wick: p is where the wick leaves the wax. No outline: skin, body and heart lie before one another along our line of sight; no two alike.
        On a layer of its own (shoot.py --flames); it does not count when the thing is brought to size"""
        q = rng(seed * 7 + 3); bx, bz, tw = q.uniform(-.24, .24), q.uniform(-.06, .06), q.uniform(-1, 1); eye = A((0, .60, -.80)); n0 = len(s.parts)
        def tongue(hh, r, dx=0.0, dy=0.0, lean=1.0):
            m = lathe([(.0001, 0), (.055, .02), (.150, .12), (.200, .27), (.182, .42), (.125, .60), (.066, .78), (.024, .92), (.0001, 1.0)], 20, crease=-1); t = m.V[:, 1].copy(); m.V[:, 2] *= .8; m.V[:, [0, 2]] *= r; m.V[:, 0] += (bx * lean * t ** 1.8 + .050 * np.sin(t * 5 + tw * 3) * t) + dx * np.sin(np.clip(t * 1.3, 0, 1) * np.pi / 2); m.V[:, 2] += bz * t ** 2; m.V[:, 1] += dy * (1 - t); m.V[:, :] *= hh * A((w, 1, w)); return m.move(*p)
        s.fire(tongue(h, 1.0), cols[0], 1.15, ink=0)
        if q.random() < .75: s.fire(tongue(h * .52, .62, .17 * (1 if bx < 0 else -1), .10, -.7).move(*(eye * h * .02)), cols[0], 1.15, ink=0)
        s.fire(tongue(h * .80, .74).move(*(eye * h * .17 * w)), cols[1], 1.35, ink=0); s.fire(tongue(h * .50, .50).move(*(eye * h * .30 * w)), cols[2], 1.7, ink=0); s.nofit += list(range(n0, len(s.parts)))
        if wick: s.nofit.append(len(s.parts)); s.flames.append(len(s.parts)); s.paint(tube(A([p, A(p) + (.0006, h * .12, 0), A(p) + (.0022, h * .22, 0)]) + eye * h * .31 * w - (0, h * .10, 0), [.0022, .0020, .0012], 6), '#1a0d08', ink=0, shadow=False)
        s.lights.append(((p[0], p[1] + h * .5, p[2]), cols[1] if cols[0] != '#c8380a' else '#ffb060', .26))

    # ---- loose stuff: salt, ash, sand, earth, and what is spilled wet
    def grains(s, P, w, h, c=('#efede6', '#bdb8ac'), n=60, r=.0016, seed=1, kind='sheet', ragged=.32, wild=2.2):
        """a run or a heap of something loose along P: highest in the middle, its edge broken, grains thrown wide, hardly any line. w: half width (one number or one a point)"""
        P = smooth_path(A(P), 8) if len(P) > 1 else np.repeat(A(P), 9, 0) + np.stack([np.linspace(-.25, .25, 9) * w, np.zeros(9), np.zeros(9)], 1); q = rng(seed); ww = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, np.size(w)), np.atleast_1d(w)); L = P[:, [0, 2]]; lo, hi = L.min(0) - ww.max() * 1.7, L.max(0) + ww.max() * 1.7; ce = max(ww.max() * .085, (hi - lo).max() / 110)
        gx, gz = np.meshgrid(np.arange(lo[0], hi[0], ce), np.arange(lo[1], hi[1], ce), indexing='ij'); X = np.stack([gx, 0 * gx, gz], -1); d = np.full(gx.shape, 9.)
        for (x, z), wi in zip(L, ww): d = np.minimum(d, np.hypot(gx - x, gz - z) / wi)
        k = 1 - d - ragged * (.7 * noise(X * 1.6 / ww.max(), seed) + .5 * noise(X * 5 / ww.max(), seed + 1) + .3 * noise(X * 12 / ww.max(), seed + 2)); Y = h * np.clip(k, 0, 1) ** .9 * (1 + .22 * noise(X * 7 / ww.max(), seed + 3)) + ce * .10 * noise(X * 1.1 / ce, seed + 4); V = np.stack([gx, np.maximum(Y, .0002), gz], -1); I = np.arange(gx.size).reshape(gx.shape); a, b_, c_, d_ = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel(); F = np.concatenate([np.stack([a, b_, c_], 1), np.stack([a, c_, d_], 1)]); F = F[(k.ravel()[F] > 0).all(1)]
        if len(F): u = np.unique(F); re = np.zeros(gx.size, int); re[u] = np.arange(len(u)); s.add(Mesh(V.reshape(-1, 3)[u], re[F], crease=.2), kind, *c, (0, .5, 0, .4), shine=.08, ink=.10)
        G = []
        for _ in range(n): i = q.integers(len(P)); e = q.random() * 6.283; rr = ww[i] * (.75 + wild * .5 * q.random() ** 2.2); t = r * q.uniform(.55, 1.35); G.append(rbox(t * 1.7, t * 1.5, t * 1.6, t * .3).rot('y', q.random() * 90).move(P[i, 0] + np.cos(e) * rr, t * .7, P[i, 2] + np.sin(e) * rr))
        s.nofit.append(len(s.parts)); s.add(add(G), kind, *c, (0, .5, 0, .2), shine=.10, ink=.18)

    def pool(s, at, r, c='#4a6a70', seed=1, own=.06, kind='glass', runs=()):
        """something wet spilled on the table: thin, flat, its edge its own, with one bent light on it and no hard line. runs: ((x, z), radius) more of it"""
        q = rng(seed); ph = q.random(4) * 6
        def f(x, z):
            d = np.hypot((x - at[0]) / r[0], (z - at[1]) / r[1]) - 1
            for (x1, z1), r1 in runs: d = smin(d, np.hypot(x - x1, z - z1) / r1 - 1, .5)
            return d + .10 * np.sin(np.arctan2(z - at[1], x - at[0]) * 3 + ph[0]) + .06 * np.sin(np.arctan2(z - at[1], x - at[0]) * 5 + ph[1])
        R = max(r[0], r[1]) * 1.6 + max([abs(x1 - at[0]) + abs(z1 - at[1]) + r1 for (x1, z1), r1 in runs] or [0]); g = np.linspace(-R, R, int(np.clip(R / .0010, 90, 260))); gx, gz = np.meshgrid(at[0] + g, at[1] + g, indexing='ij'); k = -f(gx, gz); V = np.stack([gx, .0004 + .0022 * (1 - np.exp(-np.maximum(k, 0) * 5)), gz], -1); I = np.arange(gx.size).reshape(gx.shape); a, b_, c_, d_ = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel(); F = np.concatenate([np.stack([a, b_, c_], 1), np.stack([a, c_, d_], 1)]); m, _ = split(Mesh(V.reshape(-1, 3), F, crease=.1), lambda v: f(v[:, 0], v[:, 2]))
        s.nofit.append(len(s.parts)); s.add(m, kind, c, None, (own,), shine=1.0, gloss=26, ink=.30); t = np.linspace(.35, .95, 14) * np.pi; s.nofit.append(len(s.parts)); s.glow(tube(np.stack([at[0] + np.cos(t) * r[0] * .66, 0 * t + .0030, at[1] + np.sin(t) * r[1] * .62], 1), np.sin(np.linspace(.1, 3.04, 14)) * r[1] * .05, 5), '#cfe2e6', .5, ink=0)

    # ---- seaweed and barnacles: what the sea leaves on things
    def weed(s, P, w=.012, seed=1, c=('#3f5a30', '#26391f')):
        P = smooth_path(P, 6)
        n = len(P); r = rng(seed)
        t = np.linspace(0, 1, n)
        d = np.gradient(P, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]
        si = np.cross(d, (0, 1.0, 0)); si /= np.maximum(np.linalg.norm(si, axis=1), 1e-9)[:, None]
        ww = w * (1 - .75 * t ** 2) * (1 + .35 * np.sin(t * 26 + r.random() * 6))
        g = np.stack([P + si * (v * ww)[:, None] + A((0, .0025 + .0035 * np.cos(v * 2 + 0), 0)) for v in (-1, -.4, .4, 1)], 1)
        m = grid(lambda u, v: tuple(np.moveaxis(g[np.clip((u * (n - 1)).round().astype(int), 0, n - 1), np.clip((v * 3).round().astype(int), 0, 3)], -1, 0)), n - 1, 3)
        s.add(thick(m, .0022), 'hide', c[0], c[1], shine=.5, gloss=14)

    def barnacles(s, at, n=4, r=.010, seed=1):
        """a crust of them: small ridged tents, shut, all sizes, no hollow in the middle (a pale ring round a dark hole reads as an eye)"""
        q = rng(seed); L = []
        for k in range(n * 3):
            a = k * 2.4 + q.random(); d = r * .62 * np.sqrt(k)
            k_ = r * (.30 + .42 * q.random() ** 1.5)
            m = lathe([(k_, 0), (k_ * .74, k_ * .42), (k_ * .40, k_ * .80), (.0001, k_ * .92)], 9, cap=False, crease=.9)
            m.V[:, [0, 2]] *= (1 + .16 * np.cos(np.arctan2(m.V[:, 2], m.V[:, 0]) * 5))[:, None]
            L.append(m.rot('x', q.normal() * 14).rot('z', q.normal() * 14).move(at[0] + np.cos(a) * d * 1.25, at[1] - k_ * .15, at[2] + np.sin(a) * d * .8))
        s.bone(add(L), ('#b4b09e', '#7e7a68'), ink=.75)


def split(m, f):
    """cuts a mesh cleanly along f(points) = 0 -> (where f < 0, where f > 0): two stuffs on one body (crust and crumb, rind and cheese)"""
    V, F, T = m.V, m.F, m.T; s = f(V); s = np.where(np.abs(s) < 1e-7, 1e-7, s); g = s[F] > 0; n = g.sum(1); out = []
    def cut(tri):                     # turned so that the corner alone on its side comes first
        q = g[tri]; lone = np.where(q.sum(1) == 1, q.argmax(1), (~q).argmax(1)); f_ = F[tri]; i = np.arange(len(tri)); return f_[i, lone], f_[i, (lone + 1) % 3], f_[i, (lone + 2) % 3]
    tri = np.where((n == 1) | (n == 2))[0]; a, b, c = cut(tri); N = len(V); e = np.concatenate([np.stack([a, b], 1), np.stack([a, c], 1)]); k = np.sort(e, 1); u, inv = np.unique(k[:, 0] * N + k[:, 1], return_inverse=True); i, j = u // N, u % N
    t = (s[i] / (s[i] - s[j]))[:, None]; V2 = np.concatenate([V, V[i] + (V[j] - V[i]) * t]); T2 = np.concatenate([T, T[i] + (T[j] - T[i]) * t]); ab, ac = N + inv[:len(a)], N + inv[len(a):]; pos = s[a] > 0
    for side in (False, True):
        w = pos == side; Q = np.concatenate([F[n == (3 if side else 0)], np.stack([a, ab, ac], 1)[w], np.stack([ab, b, c], 1)[~w], np.stack([ab, c, ac], 1)[~w]]); used = np.unique(Q); re = np.zeros(len(V2), int); re[used] = np.arange(len(used))
        out.append(Mesh(V2[used], re[Q], T2[used], crease=m.crease).one() if len(Q) else None)
    if len(m.P):                      # they stay one body: shoot.py draws no line between them if the thing says b.whole
        g = BODY.get(int(m.P[0]), int(m.P[0]))
        for o in out:
            if o is not None: BODY[int(o.P[0])] = g
    return out


# ---- makers along the x axis (hafts, grips, blades): built round the axis at height y
def rod(x0, x1, r0, r1=None, y=None, n=12, bend=0.0, seed=1, wear=0.0):
    r1 = r0 if r1 is None else r1
    y = max(r0, r1) if y is None else y
    t = np.linspace(0, 1, 12)
    P = np.stack([x0 + (x1 - x0) * t, 0 * t + y, bend * np.sin(t * np.pi)], 1)
    m = tube(P, r0 + (r1 - r0) * t, n)
    if wear: roughen(m, wear, 60, seed)
    m.T = np.stack([m.V[:, 0], m.V[:, 1] - y, m.V[:, 2]], 1)
    return m


def turned(prof, y, n=20, **k):
    """turned round the x axis: prof is (radius, x)"""
    return lathe(prof, n, **k).rot('z', -90).move(0, y, 0)


def wrap(x0, x1, r, th=.004, turns=8, y=None, n=9):
    """a thong wound round a grip"""
    y = r if y is None else y
    t = np.linspace(0, 1, turns * 14)
    a = t * turns * 2 * np.pi
    P = np.stack([x0 + (x1 - x0) * t, y + np.cos(a) * r, np.sin(a) * r], 1)
    return tube(P, th, 6)


def blade(L, width, th=.006, x0=0.0, curve=None, notch=(), n=60, y=None, fuller=.0, wave=0.0, seed=1):
    """a double or single edged blade from x0 along x, lying on its flat. width(t) half width; curve(t) sideways; notch: (t, depth, wide) bites out of an edge"""
    t = np.linspace(0, 1, n)
    w = np.maximum(np.array([width(a) for a in t]), .0004)
    c = np.zeros(n) if curve is None else np.array([curve(a) for a in t])
    lo, hi = -w + c, w + c
    for q, d, wd in notch:
        k = np.exp(-((t - abs(q)) / wd) ** 4) * d
        if q > 0: hi = hi - k
        else: lo = lo + k
    y = th if y is None else y
    h = th * (1 - .45 * t) * np.minimum(1, w / w.max() * 2.2)
    x = x0 + t * L
    V, F = [], []
    fr = [(0, 0), (.30, 1), (.5, 1 - fuller), (.70, 1), (1, 0), (.70, -.9), (.5, -.9), (.30, -.9)]
    for i in range(n):
        for u, v in fr:
            V.append((x[i], y + v * h[i], lo[i] + (hi[i] - lo[i]) * u))
    k = len(fr)
    for i in range(n - 1):
        for j in range(k):
            a, b = i * k + j, i * k + (j + 1) % k
            F += [(a, b, b + k), (a, b + k, a + k)]
    m = Mesh(V, F, crease=.93)
    return m.one()


def ringy(c, r, th, axis='y', n=22, sq=1.0):
    a = np.linspace(0, 2 * np.pi, n + 1)[:-1]
    P = np.stack([np.cos(a) * r, 0 * a, np.sin(a) * r * sq], 1)
    m = tube(P, th, 7, closed=True)
    if axis == 'x': m.rot('z', 90)
    if axis == 'z': m.rot('x', 90)
    return m.move(*c)


def links(P, size=.012, th=.003, seed=1):
    """a chain lying along P: every other link on its edge"""
    P = smooth_path(P, 8)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    st = size * 1.35
    L = []
    for k, s_ in enumerate(np.arange(0, d[-1], st)):
        c = np.array([np.interp(s_, d, P[:, i]) for i in range(3)]); e = np.array([np.interp(min(s_ + st, d[-1]), d, P[:, i]) for i in range(3)])
        v = e - c
        an = np.degrees(np.arctan2(-v[2], v[0]))
        a = np.linspace(0, 6.2832, 15)[:-1]
        q = np.stack([np.cos(a) * size, 0 * a, np.sin(a) * size * .58], 1)
        m = tube(q, th, 6, closed=True)
        m.rot('x', 8 if k % 2 == 0 else 62)
        L.append(m.rot('y', an).move(c[0], max(c[1], th * 1.05 + (size * .45 if k % 2 else 0)), c[2]))
    return add(L)


def outline(pts, step=.012, amp=.0012, seed=1, smooth=True):
    return tk.ragged(pts, step, amp, seed) if smooth else np.asarray(pts, float)


def puff(poly, h, y=0.0, cell=.009, seed=1, edge=.35, folds=None, th=.002, hole=None):
    """a garment or a bag lying flat: a skin over an outline (x, z), full in the middle, falling to the table at its rim. folds(x, z) -> more height"""
    pg = sg.Polygon(poly).buffer(0)
    R = np.sqrt(pg.area / np.pi)
    ext = pg.exterior
    def rise(x, z):
        d = shapely.distance(ext, shapely.points(np.stack([x, z], -1)))
        k = np.clip(d / (R * edge), 0, 1)
        r = h * np.maximum(1 - (1 - k) ** 2, 0) ** .82
        if folds is not None: r = r + folds(x, z) * np.clip(k * 2.2, 0, 1)
        return np.maximum(r, 0)
    m = tk.sheet(poly, y, th, rise, cell, seed)
    m.crease = .35
    return m, rise


def on(rise, y=0.0, up=.002):
    """height of a skin at a point, for what is sewn or lies on it"""
    return lambda x, z: y + float(rise(np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float)))[0]) + up


def strip_on(f, P, w, th=.003, n=6):
    """a strap or a patch edge lying over a skin along (x, z) points"""
    P = np.asarray(P, float)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    t = np.linspace(0, d[-1], max(4, int(d[-1] / .008)))
    q = np.stack([np.interp(t, d, P[:, 0]), np.interp(t, d, P[:, 1])], 1)
    v = np.gradient(q, axis=0); v /= np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]
    s = np.stack([-v[:, 1], v[:, 0]], 1)
    U = np.linspace(-1, 1, 5)
    V = [[(q[i, 0] + s[i, 0] * u * w / 2, f(q[i, 0] + s[i, 0] * u * w / 2, q[i, 1] + s[i, 1] * u * w / 2) + th, q[i, 1] + s[i, 1] * u * w / 2) for u in U] for i in range(len(q))]
    V = np.array(V)
    n0, n1 = V.shape[:2]
    F = []
    for i in range(n0 - 1):
        for j in range(n1 - 1):
            a, b, c, e = i * n1 + j, i * n1 + j + 1, (i + 1) * n1 + j + 1, (i + 1) * n1 + j
            F += [(a, b, c), (a, c, e)]
    T = np.array([[(t[i], u * w / 2, 0) for u in U] for i in range(n0)]).reshape(-1, 3)
    m = Mesh(V.reshape(-1, 3), F, T, crease=.4)
    fn = np.cross(m.V[m.F[0, 1]] - m.V[m.F[0, 0]], m.V[m.F[0, 2]] - m.V[m.F[0, 0]])
    if fn[1] < 0: m.F = m.F[:, ::-1]
    return thick(m, th).one()


def buckle(c, y, s=.012, an=0, th=.0026):
    P = [(-s, 0, -s * .8), (s * .8, 0, -s * .8), (s * .8, 0, s * .8), (-s, 0, s * .8)]
    return add([tube(P, th, 6, closed=True), tube([(-s, 0, 0), (s * .7, .001, 0)], th * .7, 5)]).rot('y', an).move(c[0], y + th, c[1])


def slab(pg, h, dome=0.0, rough=.0012, cell=.006, seed=1, bevel=.010):
    """a cut stone: outline and sunk marks from a shapely polygon with holes; its face a little domed, worn round at the rim, sharp at the marks"""
    from scipy.spatial import Delaunay
    rings = [np.asarray(pg.exterior.coords)[:-1]] + [np.asarray(i.coords)[:-1] for i in pg.interiors]
    dn = lambda q: np.asarray(sg.LinearRing(q).segmentize(cell).coords)[:-1]
    rings = [dn(q) for q in rings]; bd = np.concatenate(rings)
    x0, z0, x1, z1 = pg.bounds; gx, gz = np.meshgrid(np.arange(x0, x1, cell), np.arange(z0, z1, cell)); r = rng(seed)
    q = np.stack([gx.ravel(), gz.ravel()], 1) + r.normal(size=(gx.size, 2)) * cell * .16; q = q[shapely.contains_xy(pg.buffer(-cell * .5), q[:, 0], q[:, 1])]
    V = np.concatenate([bd, q]); T = Delaunay(V).simplices; c = V[T].mean(1); T = T[shapely.contains_xy(pg, c[:, 0], c[:, 1])]
    d = shapely.distance(pg.exterior, shapely.points(V)); k = np.clip(d / bevel, 0, 1); R = np.sqrt(pg.area / np.pi)
    y = h - bevel * .9 * (1 - np.sqrt(1 - (1 - k) ** 2)) + dome * np.clip(d / R, 0, 1) ** .7 + rough * 1.6 * geo.fbm(np.stack([V[:, 0] * 42, V[:, 1] * 42, 0 * d + seed], 1), seed, 3)
    a = V[T]; cr = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); T = np.where((cr > 0)[:, None], T[:, ::-1], T)
    n = len(V); F = [T]; o = 0
    for j, q in enumerate(rings):
        i = np.arange(len(q)) + o; w = np.roll(i, -1); F += [np.stack([i, w, w + n], 1), np.stack([i, w + n, i + n], 1)]; o += len(q)
    m = Mesh(np.concatenate([np.stack([V[:, 0], y, V[:, 1]], 1), np.stack([V[:, 0], 0 * y, V[:, 1]], 1)]), np.concatenate(F), crease=.55)
    f = np.concatenate(F[1:]); 
    return m.one()


def curl2(P, r0, r1): P = smooth_path(P, 6); return tube(P, np.linspace(r0, r1, len(P)), 7)


def surfy(f, lo, hi, res, k=2.0):
    m = sdf(f, lo, hi, res); m.T = m.V * k; return m


def soft(*limbs, k=.01, res=.0034, lump=.0012, seed=1):
    """stuffed cloth: capsules (a, b, ra, rb) run together, closed and round at every end"""
    P = np.array([p for l in limbs for p in l[:2]]); r = max(max(l[2], l[3]) for l in limbs)
    def f(p):
        d = np.full(p.shape[:-1], 9.0)
        for a, b_, ra, rb in limbs: d = smin(d, s_cap(p, a, b_, ra, rb), k)
        return d + lump * noise(p * 55, seed)
    return sdf(f, P.min(0) - r * 1.3, P.max(0) + r * 1.3, res)
