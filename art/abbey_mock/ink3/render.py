"""Build it real, then ink it (2026-12-22): the abbey's rooms as solid geometry, lit by their own fires and the moon with
real shadows and bounced light, then drawn in the Living Ink manner: cel tones, an ink line on every edge (heavy where a thing
stands clear of what is behind it, fine where stones and boards meet), crosshatching in the dark, grit.
  S = Scene(cam=..., seed=...);  S.add(mesh, 'wood', (r, g, b), ...);  S.lamp(...);  S.moon(...);  S.shot(scale) -> picture
Stage px are those of art/abbey_mock/room.js: a 1600 x 1000 stage drawn 160 / 100 px past each side (1920 x 1200).
"""
import os
import time
import numpy as np
import cv2
from numba import njit
import geo
from tex import surf, KIND, fbm, vn, ss
from embreex import rtcore_scene as _rs, mesh_construction as _mc
from math import floor, sqrt, exp, log, sin, cos

OX, OY, SW, SH = 160, 100, 1920, 1200
INK = np.array([0.050, 0.036, 0.040])
_t0 = [time.time()]


def big(shape, dt=np.float32):
    """a full-size layer kept in a file, not in memory: a 4K room in many layers would otherwise need 1.6 GB of its own"""
    import mmap, tempfile
    n = int(np.prod(shape)) * np.dtype(dt).itemsize
    f = tempfile.TemporaryFile(dir=os.environ.get('INK3_TMP'))
    f.truncate(n)
    return np.frombuffer(mmap.mmap(f.fileno(), n), dt).reshape(shape)


def tick(s):
    import resource
    t = time.time()
    print('  %-10s %5.1fs  %4d MB at most' % (s, t - _t0[0], resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024), flush=True)
    _t0[0] = t


def col(c):
    if isinstance(c, str):
        c = c.lstrip('#')
        return tuple((int(c[i:i + 2], 16) / 255.0) ** 2.2 for i in (0, 2, 4))
    return tuple(c)


class Scene:
    def __init__(s, cam, seed=1):
        c = dict(cx=0.0, cz=1.25, E=1.62, HZ=505, FL=860, th=0.0)
        c.update(cam)
        s.cam = c
        s.meshes, s.obj, s.tags = [], [], ['']
        s.lamps, s.moonl, s.fogs, s.flames, s.after = [], None, [], [], []
        s.amb = (0.02, 0.024, 0.034)
        s.seed = seed
        s.expo = 1.0
        s.smoke = None
        s.vig = 0.55
        s.glows = []        # (place, reach, colour, strength): light caught in the air
        s.soot = (9, 10, 0)  # smoke-blackening of walls and timber: from this height, full by that, how much
        s.sprites = []      # drawn figures standing in the room (figure())
        s.stains = []       # (x, y, z, radius, how much, colour): dirt, scorch, trodden ways

    def add(s, m, kind='plain', c1='#808080', c2=None, p=(0, 0, 0, 0), tag='', ink=1.0, shine=0.3, gloss=14, shadow=True, see=True, soft=False):
        """soft: no ink inside (cloth that only wants its outline)"""
        if m is None or not len(m.F):
            return
        c1 = col(c1)
        c2 = tuple(v * 0.55 for v in c1) if c2 is None else col(c2)
        if tag not in s.tags:
            s.tags.append(tag)
        p = tuple(p) + (0,) * (4 - len(p))
        s.meshes.append((m, len(s.obj), shadow, see))
        s.obj.append((KIND[kind], c1, c2, p, s.tags.index(tag), ink, shine, gloss))

    def lamp(s, p, c, k, r=0.05, n=6, fall=0.11, shadow=True, gi=True):
        s.lamps.append(dict(p=np.array(p, float), c=np.array(col(c)), k=k, r=r, n=n, fall=fall, sh=shadow, gi=gi))

    def moon(s, d, c='#a8b8e0', k=1.0, ang=0.012, n=6, box=None, haze=0.05, tint=None):
        """tint: x of a wall of stained windows the light comes through, so it falls coloured"""
        d = np.array(d, float)
        s.moonl = dict(d=-d / np.linalg.norm(d), c=np.array(col(c)), k=k, ang=ang, n=n, haze=haze, box=box, tint=tint)

    # ---- the camera of the old rooms, so everything keeps its place
    def toC(s, p):
        c = s.cam
        p = np.asarray(p, float)
        dx, dz = p[..., 0] - c['cx'], p[..., 2] - c['cz']
        a, b = np.cos(c['th']), np.sin(c['th'])
        return np.stack([dx * a - dz * b, p[..., 1] - c['E'], dx * b + dz * a], -1)

    def stage(s, p):
        q = s.toC(p)
        return np.stack([800 + s.cam['FL'] * q[..., 0] / q[..., 2], s.cam['HZ'] - s.cam['FL'] * q[..., 1] / q[..., 2]], -1)

    def rays(s, X, Y):
        c = s.cam
        x, y = (X - 800) / c['FL'], -(Y - c['HZ']) / c['FL']
        a, b = np.cos(c['th']), np.sin(c['th'])
        return np.stack([x * a + b, y, -x * b + a], -1).astype(np.float32)

    def build(s):
        ms = s.meshes
        nv = np.cumsum([0] + [len(m.V) for m, *_ in ms])
        V = np.concatenate([m.V for m, *_ in ms])
        T = np.concatenate([m.T for m, *_ in ms]).astype(np.float32)
        F = np.concatenate([m.F + k for (m, *_), k in zip(ms, nv)])
        O = np.concatenate([np.full(len(m.F), i, np.int32) for m, i, *_ in ms])
        P = np.concatenate([m.P for m, *_ in ms]).astype(np.int32)
        cr = np.concatenate([np.full(len(m.F), m.crease, np.float32) for m, *_ in ms])
        sh = np.concatenate([np.full(len(m.F), bool(a)) for m, _, a, _ in ms])
        se = np.concatenate([np.full(len(m.F), bool(a)) for m, _, _, a in ms])
        ms = s.meshes = None       # their numbers are all in the arrays now
        s.F, s.T, s.O, s.P = F.astype(np.int32), T, O, P
        s.N = corner_normals(V, F, cr).astype(np.float32)
        tri = V.astype(np.float32)[F]
        del V, F
        s.vis, s.shd = np.nonzero(se)[0].astype(np.int32), np.nonzero(sh)[0].astype(np.int32)
        s.bv = _rs.EmbreeScene()
        _mc.TriangleMesh(s.bv, tri[s.vis])
        s.bs = _rs.EmbreeScene()
        _mc.TriangleMesh(s.bs, tri[s.shd])
        s.fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]).astype(np.float32)
        s.fn /= np.maximum(np.linalg.norm(s.fn, axis=1), 1e-12)[:, None]
        o = s.obj
        s.ok = np.array([a[0] for a in o], np.int32)
        s.oc1 = np.array([a[1] for a in o], np.float32)
        s.oc2 = np.array([a[2] for a in o], np.float32)
        s.op = np.array([a[3] for a in o], np.float32)
        s.ot = np.array([a[4] for a in o], np.int32)
        s.oi = np.array([a[5] for a in o], np.float32)
        s.osh = np.array([[a[6], a[7]] for a in o], np.float32)
        print('  %d objects, %d triangles' % (len(o), len(tri)))
        tick('build')

    def occl(s, o, d, dist):
        """True where the way from o along d is blocked before dist"""
        return s.bs.run(np.ascontiguousarray(o, np.float32), np.ascontiguousarray(d, np.float32), dists=np.ascontiguousarray(dist, np.float32), query='OCCLUDED') >= 0

    def shot(s, scale=1.0, window=None, spp=1.0, cel=0.62, hatch=1.0, only_geo=False):
        """window: (x0, y0, x1, y1) in stage px, for a close look at one part"""
        s.build()
        x0, y0, x1, y1 = window or (-OX, -OY, -OX + SW, -OY + SH)
        W, H = int(round((x1 - x0) * scale)), int(round((y1 - y0) * scale))
        W, H = W // 4 * 4, H // 4 * 4
        X = x0 + (np.arange(W) + 0.5) / scale
        Y = y0 + (np.arange(H) + 0.5) / scale
        cam = np.array([s.cam['cx'], s.cam['E'], s.cam['cz']], np.float32)
        s.view = (x0, y0, scale, W, H)
        # ---- what each pixel sees
        prim, Z, N, L = big((H, W), np.int32), big((H, W)), big((H, W, 3)), big((H, W, 3))
        for a in range(0, H, 200):
            b = min(H, a + 200)
            gx, gy = np.meshgrid(X, Y[a:b])
            d = s.rays(gx.ravel(), gy.ravel())
            o = np.broadcast_to(cam, d.shape).astype(np.float32)
            h = s.bv.run(o, d, output=True)
            pr = h['primID'].astype(np.int64)
            pr = np.where((pr < 0) | (h['geomID'].astype(np.int64) < 0) | (pr >= len(s.vis)), -1, pr)
            fi = np.where(pr >= 0, s.vis[np.maximum(pr, 0)], -1)
            n, l = interp(fi.astype(np.int32), h['u'].astype(np.float32), h['v'].astype(np.float32), s.F, s.N, s.T, d)
            prim[a:b] = fi.reshape(b - a, W)
            Z[a:b] = np.where(fi >= 0, h['tfar'], 60).reshape(b - a, W)
            N[a:b] = n.reshape(b - a, W, 3)
            L[a:b] = l.reshape(b - a, W, 3)
        tick('see')
        dirs = lambda gx, gy: s.rays(gx, gy)
        oid, pid, tg = big((H, W), np.int32), big((H, W), np.int32), big((H, W), np.int16)
        for a in range(0, H, 200):
            q, m = prim[a:a + 200], prim[a:a + 200] >= 0
            q = np.maximum(q, 0)
            oid[a:a + 200] = np.where(m, s.O[q], -1)
            pid[a:a + 200] = np.where(m, s.P[q], -1)
            tg[a:a + 200] = np.where(m, s.ot[s.O[q]], 0)
        gx, gy = np.broadcast_to(X, (H, W)), np.broadcast_to(Y[:, None], (H, W))
        s.g = dict(prim=prim, Z=Z, oid=oid, pid=pid, tag=tg)
        if only_geo:
            return s.g
        s.bv = s.N = s.T = s.F = None
        # ---- light, at half and quarter size (it is smooth), then laid back on the drawing
        k1 = 2 if scale > 0.8 else 1
        k2 = 4 if scale > 0.8 else 2
        rnd = np.random.default_rng(s.seed)

        def low(k):
            sl = (slice(k // 2, None, k), slice(k // 2, None, k))
            gX, gY = gx[sl], gy[sl]
            z = Z[sl]
            d = s.rays(gX.ravel(), gY.ravel())
            wp = cam + d * z.ravel()[:, None]
            fi = prim[sl].ravel()
            n = N[sl].reshape(-1, 3)
            g = s.fn[np.maximum(fi, 0)]
            g = g * np.where(np.sum(g * d, 1) > 0, -1, 1)[:, None]
            return z.shape, wp.astype(np.float32), n, g, fi, z
        (h1, w1), wp1, n1, g1, f1, z1 = low(k1)
        nl = len(s.lamps) + (1 if s.moonl else 0)
        vis = big((h1 * w1, nl))
        eps = 0.004
        org = wp1 + g1 * eps
        ok = f1 >= 0
        for i, Lm in enumerate(s.lamps):
            if not Lm['sh']:
                vis[:, i] = 1
                continue
            ns = max(1, int(Lm['n'] * spp))
            for j in range(ns):
                # a point on the light's ball, stirred per pixel so the edge of the shadow is soft
                q = rnd.standard_normal((len(org), 3), np.float32)
                q /= np.linalg.norm(q, axis=1)[:, None]
                t = (Lm['p'] + q * Lm['r']).astype(np.float32) - org
                dl = np.linalg.norm(t, axis=1)
                t /= dl[:, None]
                face = np.sum(t * g1, 1) > 0
                m = ok & face
                hit = np.ones(len(org), bool)
                hit[m] = s.occl(org[m], t[m], dl[m] - 0.02)
                vis[:, i] += ~hit
            vis[:, i] /= ns
        if s.moonl:
            Mn = s.moonl
            ns = max(1, int(Mn['n'] * spp))
            for j in range(ns):
                q = np.float32(Mn['d']) + rnd.standard_normal((len(org), 3), np.float32) * np.float32(Mn['ang'])
                q = (q / np.linalg.norm(q, axis=1)[:, None]).astype(np.float32)
                m = ok & (np.sum(q * g1, 1) > 0)
                hit = np.ones(len(org), bool)
                hit[m] = s.occl(org[m], q[m], np.full(m.sum(), 60, np.float32))
                vis[:, -1] += ~hit
            vis[:, -1] /= ns
        vis = vis.reshape(h1, w1, nl)
        N1, W1 = n1.reshape(h1, w1, 3), wp1.reshape(h1, w1, 3)
        for c in range(0, nl, 6):       # a few lamps at a time
            v = np.ascontiguousarray(vis[..., c:c + 6])
            for r in (1, 2):
                v = smooth(v, N1, W1, z1, r, 0.25)
            vis[..., c:c + 6] = v
        del v, org, q
        tick('shadows')
        # one bounce: what the rays that leave each place find, and how brightly that is lit
        (h2, w2), wp2, n2, g2, f2, z2 = low(k2)
        gi = np.zeros((len(wp2), 4), np.float32)
        ns = max(6, int(20 * spp))
        ns1 = int(np.ceil(np.sqrt(ns)))
        org = (wp2 + g2 * eps).astype(np.float32)
        lam = s.lamps
        LP = [(l, l['k'] * l['c']) for l in lam if l['gi']]
        ok = f2 >= 0
        alb = s.oc1[s.O] * 0.9
        em = np.where(s.ok[s.O] == KIND['ember'], 1, 0)
        for j in range(ns):
            u1 = ((j % ns1) + rnd.random(len(org))) / ns1
            u2 = ((j // ns1) + rnd.random(len(org))) / max(1, int(np.ceil(ns / ns1)))
            d = hemi(n2, u1.astype(np.float32), u2.astype(np.float32))
            d *= np.where(np.sum(d * g2, 1) < 0, -1, 1)[:, None]
            h = s.bs.run(org, d, output=True)
            pr = h['primID'].astype(np.int64)
            bad = (pr < 0) | (h['geomID'].astype(np.int64) < 0) | (pr >= len(s.shd)) | ~ok
            fi = s.shd[np.where(bad, 0, pr)]
            tf = np.where(bad, 30, h['tfar'])
            gi[:, 3] += np.clip(tf / 0.7, 0, 1) ** 0.6
            hp = org + d * tf[:, None]
            hn = s.fn[fi]
            hn = hn * np.where(np.sum(hn * d, 1) > 0, -1, 1)[:, None]
            E = np.zeros((len(org), 3), np.float32)
            # each ray asks one lamp only, the louder ones oftener
            if LP:
                pw = np.array([l['k'] for l, _ in LP])
                pw = pw / pw.sum()
                pick = rnd.choice(len(LP), len(org), p=pw)
                P_ = np.array([l['p'] for l, _ in LP], np.float32)[pick]
                C_ = np.array([c for _, c in LP], np.float32)[pick] / pw[pick][:, None]
                fa = np.array([l['fall'] for l, _ in LP], np.float32)[pick]
                t = P_ - hp
                dl = np.linalg.norm(t, axis=1)
                t /= np.maximum(dl, 1e-6)[:, None]
                nd = np.sum(t * hn, 1)
                m = (nd > 0) & ~bad
                hit = np.ones(len(org), bool)
                hit[m] = s.occl(hp[m] + hn[m] * eps, t[m], dl[m] - 0.05)
                E += np.where(hit, 0, nd / (1 + fa * dl * dl))[:, None] * C_
            if s.moonl:
                q = np.broadcast_to(Mn['d'], hp.shape).astype(np.float32)
                nd = np.sum(q * hn, 1)
                m = (nd > 0) & ~bad
                hit = np.ones(len(org), bool)
                hit[m] = s.occl(hp[m] + hn[m] * eps, q[m], np.full(m.sum(), 60, np.float32))
                E += np.where(hit, 0, nd)[:, None] * Mn['c'] * Mn['k']
            gi[:, :3] += np.where(bad, 0, 1)[:, None] * alb[fi] * (E + np.array(s.amb) * 1.5)
        gi /= ns
        gi = gi.reshape(h2, w2, 4)
        N2, W2 = n2.reshape(h2, w2, 3), wp2.reshape(h2, w2, 3)
        for r in (1, 2, 4):
            gi = smooth(gi, N2, W2, z2, r, 0.45)
        tick('bounce')
        # ---- the drawing itself
        wpf = big((H, W, 3))
        for a in range(0, H, 400):
            b = min(H, a + 400)
            wpf[a:b] = cam + s.rays(gx[a:b], gy[a:b]) * Z[a:b, :, None]
        LA = np.array([[*l['p'], *(l['c'] * l['k']), l['fall'], 0] for l in lam] or np.zeros((0, 8)), np.float32).reshape(-1, 8)
        MO = np.array([*(s.moonl['d']), *(s.moonl['c'] * s.moonl['k'])] if s.moonl else [0, 1, 0, 0, 0, 0], np.float32)
        MO = np.append(MO, np.float32(s.moonl['tint'] if s.moonl and s.moonl.get('tint') is not None else 999)).astype(np.float32)
        px = 1 / (s.cam['FL'] * scale)
        soot = np.array(s.soot, np.float32)
        stn = np.array([[*q[:5], *col(q[5])] for q in s.stains] or np.zeros((0, 8)), np.float32).reshape(-1, 8)
        out, band, lum = big((H, W, 3)), big((H, W), np.int32), big((H, W))
        for a in range(0, H, 240):       # in strips, so a big picture with many lights still fits in memory
            b = min(H, a + 240)
            a0, b0 = max(0, a - 1), min(H, b + 1)
            vF = upsample(vis, N1, W1, k1, N, wpf, a0, b0)
            gF = upsample(gi, N2, W2, k2, N, wpf, a0, b0)
            q = slice(a0, b0)
            o_, b_, l_ = shade(oid[q], pid[q], Z[q], N[q], L[q], wpf[q], vF, gF, s.ok, s.oc1, s.oc2, s.op, s.osh, soot, stn, LA, MO, 1 if s.moonl else 0, np.array(s.amb, np.float32), cam, px, cel, s.expo, a0)
            out[a:b], band[a:b], lum[a:b] = o_[a - a0:a - a0 + b - a], b_[a - a0:a - a0 + b - a], l_[a - a0:a - a0 + b - a]
        del vF, gF, L, vis, gi
        tick('shade')
        ln = ink_edges(oid, pid, Z, N, wpf, band, s.oi, s.ok, lum, px)
        alpha, fine = ink_draw(ln, Z, scale, s.seed)
        out = hatch_draw(out, lum, oid, s.ok, scale, hatch)
        del ln, band, N
        for al, st in ((fine, 0.72), (alpha, 0.95)):
            for a in range(0, H, 400):
                k = (al[a:a + 400] * st)[..., None].astype(np.float32)
                out[a:a + 400] = out[a:a + 400] * (1 - k) + k * (INK ** 2.2).astype(np.float32)
        tick('ink')
        s.Z, s.wpf, s.lum, s.px = Z, wpf, lum, px
        s.inkA = np.maximum(alpha, fine * 0.75)
        import air
        for f in s.sprites + s.flames + [air.glow(*g) for g in s.glows]:
            f(s, out)
        if s.moonl and s.moonl['haze'] > 0:
            s.shafts(out)
        for f in s.fogs:
            f(s, out)
        tick('air')
        img = s.finish(out)
        tick('finish')
        return img

    def figure(s, path, p, ppm=325, canvas=(600, 820), ground=790, cx=None, flip=False, light=(1, 1, 1), tag=None, bias=0.0):
        """a drawn figure (its picture on a canvas of so many px, ppm to the metre) standing at p, facing us; hidden by what is
        nearer; light: how the room lights it"""
        from PIL import Image
        def f(S, out):
            x0, y0, sc, W, H = S.view
            q, a = S.toC(p), S.stage(p)
            k = S.cam['FL'] / q[2] / ppm * sc
            im = Image.open(path).convert('RGBA')
            if flip:
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            w, h = max(1, round(canvas[0] * k)), max(1, round(canvas[1] * k))
            im = np.asarray(im.resize((w, h), Image.LANCZOS), np.float32) / 255
            X, Y = round((a[0] - x0) * sc - (cx or canvas[0] / 2) * k), round((a[1] - y0) * sc - ground * k)
            i0, i1, j0, j1 = max(0, X), min(W, X + w), max(0, Y), min(H, Y + h)
            if i1 <= i0 or j1 <= j0:
                return
            im = im[j0 - Y:j1 - Y, i0 - X:i1 - X]
            al = im[..., 3] * (S.Z[j0:j1, i0:i1] > q[2] - 0.02 - bias)
            c = np.clip(im[..., :3], 0, 1) ** 2.2 * np.array(light) * 0.85
            o = out[j0:j1, i0:i1]
            o *= (1 - al)[..., None]
            o += c * al[..., None]
            m = al > 0.5
            S.Z[j0:j1, i0:i1][m] = q[2] - bias
            if tag is not None:
                S.figs = getattr(S, 'figs', {})
                S.figs[tag] = (j0, i0, m)
        s.sprites.append(f)

    def shafts(s, out):
        """moonlight standing in the room's dust: how much of each line of sight lies in it"""
        x0, y0, sc, W, H = s.view
        Mn = s.moonl
        k = max(2, int(round(5 * sc)))
        gx, gy = np.meshgrid(x0 + (np.arange(k // 2, W, k) + 0.5) / sc, y0 + (np.arange(k // 2, H, k) + 0.5) / sc)
        z = cv2.erode(s.Z, np.ones((3, 3)))[k // 2::k, k // 2::k].ravel()
        d = s.rays(gx.ravel(), gy.ravel())
        cam = np.array([s.cam['cx'], s.cam['E'], s.cam['cz']], np.float32)
        n = 22
        rnd = np.random.default_rng(4)
        ac = np.zeros(len(z), np.float32)
        zf = np.minimum(z, 14)
        for j in range(n):
            t = (j + rnd.random(len(z))) / n * zf
            p = (cam + d * t[:, None]).astype(np.float32)
            q = Mn['d'] + rnd.normal(size=(len(z), 3)) * Mn['ang'] * 2.5
            q = (q / np.linalg.norm(q, axis=1)[:, None]).astype(np.float32)
            free = ~s.occl(p, q, np.full(len(z), 40, np.float32))
            if Mn['box']:      # only the room's own air
                bb = Mn['box']
                free &= (p[:, 0] > bb[0]) & (p[:, 0] < bb[1]) & (p[:, 2] < bb[2])
            du = 0.75 + 0.5 * geo.fbm(p * 1.5 + 5, 3, 2)
            ac += free * du * zf / n
        ac = ac.reshape(gx.shape)
        ac = cv2.bilateralFilter(ac.astype(np.float32), 9, 0.9, 5)
        ac = cv2.GaussianBlur(ac, (0, 0), 2.2)
        ac = cv2.resize(ac, (W, H), interpolation=cv2.INTER_CUBIC)
        a = 1 - np.exp(-np.maximum(ac, 0) * Mn['haze'])
        out += a[..., None] * (Mn['c'] * Mn['k'] * 0.62 - out * 0.35)
        s.shaftA = a

    def finish(s, c):
        x0, y0, sc, W, H = s.view
        gx, gy = ((x0 + np.arange(W) / sc - 800) / 960).astype(np.float32)[None], ((y0 + np.arange(H) / sc - 500) / 600).astype(np.float32)[:, None]
        fx, fy = getattr(s, 'focus', (0, 0.05))
        r = np.random.default_rng(s.seed + 9)
        g = cv2.GaussianBlur(r.standard_normal((H, W), dtype=np.float32), (0, 0), 0.45 * max(sc, 1)) * np.float32(0.75 * max(sc, 1))
        s.vigA = np.empty((H, W), np.float32)
        for a in range(0, H, 300):
            q = slice(a, a + 300)
            x = 1 - np.exp(-np.maximum(c[q], 0) * s.expo * 1.35)
            x = np.clip(x, 0, 1) ** (1 / 2.2)
            # the corners falling into the dark, the lit heart of the room left alone
            v = np.clip(np.hypot((gx - fx) * 0.86, gy[q] - fy) - 0.42, 0, 1)
            s.vigA[q] = 1 - s.vig * v ** 1.35
            x *= s.vigA[q][..., None]
            # grit: fine grain and a few specks, as on the figures
            x += (g[q] * (0.012 + 0.022 * x.mean(-1)))[..., None]
            c[q] = np.clip(x, 0, 1)
        return c


@njit(cache=True)
def corner_normals(V, F, cr):
    nf, nv = len(F), len(V)
    # weld by place: hash of rounded corner
    key = np.empty(nv, np.int64)
    for i in range(nv):
        a, b, c = int(floor(V[i, 0] * 20000 + 0.5)), int(floor(V[i, 1] * 20000 + 0.5)), int(floor(V[i, 2] * 20000 + 0.5))
        key[i] = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
    od = np.argsort(key)
    w = np.empty(nv, np.int64)
    k = -1
    last = 0
    for i in range(nv):
        if i == 0 or key[od[i]] != last:
            k += 1
            last = key[od[i]]
        w[od[i]] = k
    nw = k + 1
    fn = np.empty((nf, 3))
    cnt = np.zeros(nw + 1, np.int64)
    for i in range(nf):
        a, b, c = V[F[i, 0]], V[F[i, 1]], V[F[i, 2]]
        ux, uy, uz = b[0] - a[0], b[1] - a[1], b[2] - a[2]
        vx, vy, vz = c[0] - a[0], c[1] - a[1], c[2] - a[2]
        fn[i, 0], fn[i, 1], fn[i, 2] = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
        for j in range(3):
            cnt[w[F[i, j]] + 1] += 1
    for i in range(nw):
        cnt[i + 1] += cnt[i]
    pos = cnt.copy()
    lst = np.empty(nf * 3, np.int64)
    for i in range(nf):
        for j in range(3):
            q = w[F[i, j]]
            lst[pos[q]] = i
            pos[q] += 1
    N = np.empty((nf, 3, 3))
    for i in range(nf):
        li = sqrt(fn[i, 0] ** 2 + fn[i, 1] ** 2 + fn[i, 2] ** 2) + 1e-30
        for j in range(3):
            q = w[F[i, j]]
            x = y = z = 0.0
            for e in range(cnt[q], cnt[q + 1]):
                f = lst[e]
                lf = sqrt(fn[f, 0] ** 2 + fn[f, 1] ** 2 + fn[f, 2] ** 2) + 1e-30
                d = (fn[i, 0] * fn[f, 0] + fn[i, 1] * fn[f, 1] + fn[i, 2] * fn[f, 2]) / li / lf
                if d >= cr[i]:
                    x += fn[f, 0]
                    y += fn[f, 1]
                    z += fn[f, 2]
            l = sqrt(x * x + y * y + z * z)
            if l < 1e-20:
                x, y, z, l = fn[i, 0], fn[i, 1], fn[i, 2], li
            N[i, j, 0], N[i, j, 1], N[i, j, 2] = x / l, y / l, z / l
    return N


@njit(cache=True, fastmath=True)
def interp(fi, u, v, F, N, T, d):
    n = len(fi)
    a = np.zeros((n, 3), np.float32)
    b = np.zeros((n, 3), np.float32)
    for i in range(n):
        f = fi[i]
        if f < 0:
            continue
        w0 = 1 - u[i] - v[i]
        l = 0.0
        for k in range(3):
            a[i, k] = N[f, 0, k] * w0 + N[f, 1, k] * u[i] + N[f, 2, k] * v[i]
            b[i, k] = T[F[f, 0], k] * w0 + T[F[f, 1], k] * u[i] + T[F[f, 2], k] * v[i]
            l += a[i, k] ** 2
        l = sqrt(l) + 1e-12
        if a[i, 0] * d[i, 0] + a[i, 1] * d[i, 1] + a[i, 2] * d[i, 2] > 0:
            l = -l
        for k in range(3):
            a[i, k] /= l
    return a, b


@njit(cache=True, fastmath=True)
def hemi(N, u1, u2):
    out = np.empty_like(N)
    for i in range(len(N)):
        r, p = sqrt(u1[i]), 6.2831853 * u2[i]
        x, y, z = r * cos(p), r * sin(p), sqrt(max(0.0, 1 - u1[i]))
        a, b, c = N[i]
        if abs(a) > 0.7:
            tx, ty, tz = -c, 0.0, a
        else:
            tx, ty, tz = 0.0, c, -b
        l = sqrt(tx * tx + ty * ty + tz * tz) + 1e-9
        tx, ty, tz = tx / l, ty / l, tz / l
        bx, by, bz = b * tz - c * ty, c * tx - a * tz, a * ty - b * tx
        out[i, 0] = tx * x + bx * y + a * z
        out[i, 1] = ty * x + by * y + b * z
        out[i, 2] = tz * x + bz * y + c * z
    return out


@njit(cache=True, fastmath=True)
def smooth(I, N, W, Z, st, sig):
    """an edge-keeping blur: neighbours count by how nearly they lie on the same surface"""
    H, Wd, C = I.shape
    O = np.empty_like(I)
    k = (0.0625, 0.25, 0.375, 0.25, 0.0625)
    acc = np.empty(C, np.float32)
    for y in range(H):
        for x in range(Wd):
            t = 0.0
            acc[:] = 0
            sc = 0.02 + 0.012 * Z[y, x]
            for j in range(-2, 3):
                yy = y + j * st
                if yy < 0 or yy >= H:
                    continue
                for i in range(-2, 3):
                    xx = x + i * st
                    if xx < 0 or xx >= Wd:
                        continue
                    nd = N[y, x, 0] * N[yy, xx, 0] + N[y, x, 1] * N[yy, xx, 1] + N[y, x, 2] * N[yy, xx, 2]
                    if nd < 0.55:
                        continue
                    pd = abs(N[y, x, 0] * (W[yy, xx, 0] - W[y, x, 0]) + N[y, x, 1] * (W[yy, xx, 1] - W[y, x, 1]) + N[y, x, 2] * (W[yy, xx, 2] - W[y, x, 2]))
                    w = k[j + 2] * k[i + 2] * nd ** 8 * exp(-(pd / sc) ** 2)
                    t += w
                    for c in range(C):
                        acc[c] += w * I[yy, xx, c]
            if t > 1e-6:
                for c in range(C):
                    O[y, x, c] = acc[c] / t
            else:
                O[y, x] = I[y, x]
    return O


@njit(cache=True, fastmath=True)
def upsample(I, N1, W1, k, N, W, ya, yb):
    h, w, C = I.shape
    Wd = N.shape[1]
    O = np.zeros((yb - ya, Wd, C), np.float32)
    for y in range(ya, yb):
        fy = (y - k // 2) / k
        j0 = int(floor(fy))
        for x in range(Wd):
            fx = (x - k // 2) / k
            i0 = int(floor(fx))
            t = 0.0
            for j in range(j0 - 1, j0 + 3):
                if j < 0 or j >= h:
                    continue
                for i in range(i0 - 1, i0 + 3):
                    if i < 0 or i >= w:
                        continue
                    nd = N[y, x, 0] * N1[j, i, 0] + N[y, x, 1] * N1[j, i, 1] + N[y, x, 2] * N1[j, i, 2]
                    pd = abs(N[y, x, 0] * (W1[j, i, 0] - W[y, x, 0]) + N[y, x, 1] * (W1[j, i, 1] - W[y, x, 1]) + N[y, x, 2] * (W1[j, i, 2] - W[y, x, 2]))
                    dx, dy = fx - i, fy - j
                    wt = exp(-(dx * dx + dy * dy) * 1.1) * (1e-5 + max(0.0, nd) ** 6 * exp(-(pd * 45) ** 2))
                    t += wt
                    for c in range(C):
                        O[y - ya, x, c] += wt * I[j, i, c]
            if t > 0:
                for c in range(C):
                    O[y - ya, x, c] /= t
    return O


@njit(cache=True, fastmath=True, inline='always')
def _hash1(p, k):
    n = (p * 2654435761 + k * 40503) & 0xffffffff
    n = ((n ^ (n >> 15)) * 2246822519) & 0xffffffff
    return ((n ^ (n >> 13)) & 0xffffff) * 5.9604648e-08


@njit(cache=True, fastmath=True)
def shade(oid, pid, Z, N, T, WP, vis, gi, ok, oc1, oc2, op, osh, soot, stn, LA, MO, hasm, amb, cam, px, cel, expo, yoff):
    H, W = oid.shape
    out = np.zeros((H, W, 3), np.float32)
    band = np.zeros((H, W), np.int32)
    lum = np.zeros((H, W), np.float32)
    rel = np.zeros((H, W), np.float32)
    al = np.zeros((H, W, 3), np.float32)
    em = np.zeros((H, W, 3), np.float32)
    sh = np.zeros((H, W), np.float32)
    nl = len(LA)
    for y in range(H):
        for x in range(W):
            o = oid[y, x]
            if o < 0:
                continue
            p = pid[y, x]
            r1, r2 = _hash1(p, 1), _hash1(p, 2)
            r, g, b, h, bd, s, er, eg, eb = surf(ok[o], float(T[y, x, 0]), float(T[y, x, 1]), float(T[y, x, 2]), float(WP[y, x, 1]), r1, r2, oc1[o], oc2[o], op[o], float(Z[y, x] * px))
            kd = ok[o]
            if kd == 1 or kd == 8 or kd == 2 or kd == 6:
                wx, wy, wz = WP[y, x, 0], WP[y, x, 1], WP[y, x, 2]
                nq = 9.0
                if soot[2] > 0:
                    nq = fbm(wx * 1.3, wy * 1.3, wz * 1.3, 3)
                    f = 1 - soot[2] * ss(soot[0], soot[1], wy + 0.7 * nq)
                    r, g, b = r * f, g * f, b * f
                for q in range(len(stn)):
                    d = sqrt((wx - stn[q, 0]) ** 2 + (wy - stn[q, 1]) ** 2 + (wz - stn[q, 2]) ** 2) / stn[q, 3]
                    if d < 1.4:
                        if nq == 9.0:
                            nq = fbm(wx * 1.3, wy * 1.3, wz * 1.3, 3)
                        f = stn[q, 4] * (1 - ss(0.35, 1.0, d + 0.4 * nq))
                        r, g, b = r + (stn[q, 5] - r) * f, g + (stn[q, 6] - g) * f, b + (stn[q, 7] - b) * f
            al[y, x, 0], al[y, x, 1], al[y, x, 2] = r, g, b
            em[y, x, 0], em[y, x, 1], em[y, x, 2] = er, eg, eb
            rel[y, x], band[y, x], sh[y, x] = h, bd, s
    for y in range(H):
        ya, yb = max(0, y - 1), min(H - 1, y + 1)
        for x in range(W):
            o = oid[y, x]
            if o < 0:
                continue
            p = pid[y, x]
            nx, ny, nz = N[y, x, 0], N[y, x, 1], N[y, x, 2]
            # the relief of the surface tilts it (Mikkelsen's bump from the picture's own differences)
            xa, xb = max(0, x - 1), min(W - 1, x + 1)
            if pid[y, xa] != p: xa = x
            if pid[y, xb] != p: xb = x
            y1, y2 = ya, yb
            if pid[y1, x] != p: y1 = y
            if pid[y2, x] != p: y2 = y
            if xb > xa and y2 > y1:
                ax, ay, az = WP[y, xb, 0] - WP[y, xa, 0], WP[y, xb, 1] - WP[y, xa, 1], WP[y, xb, 2] - WP[y, xa, 2]
                bx, by, bz = WP[y2, x, 0] - WP[y1, x, 0], WP[y2, x, 1] - WP[y1, x, 1], WP[y2, x, 2] - WP[y1, x, 2]
                r1x, r1y, r1z = by * nz - bz * ny, bz * nx - bx * nz, bx * ny - by * nx
                r2x, r2y, r2z = ny * az - nz * ay, nz * ax - nx * az, nx * ay - ny * ax
                det = ax * r1x + ay * r1y + az * r1z
                dhx, dhy = rel[y, xb] - rel[y, xa], rel[y2, x] - rel[y1, x]
                sg = 1.0 if det > 0 else -1.0
                gx, gy, gz = sg * (dhx * r1x + dhy * r2x), sg * (dhx * r1y + dhy * r2y), sg * (dhx * r1z + dhy * r2z)
                ad = abs(det) + 1e-12
                q = sqrt(gx * gx + gy * gy + gz * gz) / ad
                lim = 0.75 / max(q, 0.75)
                nx, ny, nz = ad * nx - gx * lim, ad * ny - gy * lim, ad * nz - gz * lim
                l = sqrt(nx * nx + ny * ny + nz * nz) + 1e-20
                nx, ny, nz = nx / l, ny / l, nz / l
            vx, vy, vz = cam[0] - WP[y, x, 0], cam[1] - WP[y, x, 1], cam[2] - WP[y, x, 2]
            l = sqrt(vx * vx + vy * vy + vz * vz)
            vx, vy, vz = vx / l, vy / l, vz / l
            ao = gi[y, x, 3]
            ao = ao * ao * 0.6 + ao * 0.4
            er, eg, eb = (gi[y, x, 0] * 1.5 + amb[0]) * ao, (gi[y, x, 1] * 1.5 + amb[1]) * ao, (gi[y, x, 2] * 1.5 + amb[2]) * ao
            sr = sg_ = sb = 0.0
            ks, gl = osh[o, 0] * sh[y, x], osh[o, 1]
            for i in range(nl + hasm):
                v = vis[y, x, i]
                if v < 0.003:
                    continue
                if i < nl:
                    lx, ly, lz = LA[i, 0] - WP[y, x, 0], LA[i, 1] - WP[y, x, 1], LA[i, 2] - WP[y, x, 2]
                    d2 = lx * lx + ly * ly + lz * lz
                    l = sqrt(d2) + 1e-6
                    lx, ly, lz = lx / l, ly / l, lz / l
                    a = v / (1 + LA[i, 6] * d2)
                    cr, cg, cb = LA[i, 3] * a, LA[i, 4] * a, LA[i, 5] * a
                else:
                    lx, ly, lz = MO[0], MO[1], MO[2]
                    cr, cg, cb = MO[3] * v, MO[4] * v, MO[5] * v
                    if MO[6] < 900:      # back along the beam to the glass it came through
                        t = (MO[6] - WP[y, x, 0]) / MO[0]
                        gu, gv = WP[y, x, 2] + MO[2] * t, WP[y, x, 1] + MO[1] * t
                        a = vn(gu * 5.5, gv * 4.5, 2.0) * 0.6 + vn(gu * 13, gv * 11, 6.0) * 0.4
                        k = ss(0.05, 0.22, a)
                        q = ss(-0.10, -0.28, a)
                        cr *= 0.40 + 1.5 * k + 0.5 * q
                        cg *= 0.55 - 0.25 * k + 0.35 * q
                        cb *= 1.25 - 0.95 * k - 0.6 * q
                nd = nx * lx + ny * ly + nz * lz
                nd = (nd + 0.12) / 1.12
                if nd <= 0:
                    continue
                er += cr * nd
                eg += cg * nd
                eb += cb * nd
                if ks > 0:
                    hx, hy, hz = lx + vx, ly + vy, lz + vz
                    l = sqrt(hx * hx + hy * hy + hz * hz) + 1e-9
                    k = max(0.0, (nx * hx + ny * hy + nz * hz) / l) ** (gl * 4)
                    k = (0.35 * k + 0.65 * ss(0.30, 0.42, k)) * ks
                    sr += cr * k
                    sg_ += cg * k
                    sb += cb * k
            # cel: the light falls in steps, their edges a little ragged
            e = (er * 0.35 + eg * 0.5 + eb * 0.15) * expo + 1e-6
            nse = 0.16 * vn(x * px * 900, (y + yoff) * px * 900, 1.5) + 0.10 * vn(x * px * 3200, (y + yoff) * px * 3200, 4.5)
            q = log(e / 0.012) / 0.62 + nse
            k = floor(q)
            f = q - k
            f = ss(0.40, 0.60, f)
            q2 = (k + f - nse) * 0.62
            e2 = 0.012 * exp(q2)
            f = cel * e2 / e + (1 - cel)
            er, eg, eb = er * f, eg * f, eb * f
            lum[y, x] = e
            out[y, x, 0] = al[y, x, 0] * er + sr + em[y, x, 0]
            out[y, x, 1] = al[y, x, 1] * eg + sg_ + em[y, x, 1]
            out[y, x, 2] = al[y, x, 2] * eb + sb + em[y, x, 2]
    return out, band, lum


@njit(cache=True, fastmath=True)
def ink_edges(oid, pid, Z, N, P, band, oi, ok, lum, px):
    """per pixel the weight of the line that starts there, stage px: [heavy outlines and joints, fine marks]"""
    H, W = oid.shape
    E = np.zeros((2, H, W), np.float32)
    for y in range(H - 1):
        for x in range(W - 1):
            for k in range(2):
                y2, x2 = (y, x + 1) if k == 0 else (y + 1, x)
                a, b = oid[y, x], oid[y2, x2]
                if a < 0 and b < 0:
                    continue
                za, zb = Z[y, x], Z[y2, x2]
                z = min(za, zb)
                near = za <= zb
                w = 0.0
                c = 0
                if a < 0 or b < 0:
                    w = 2.0
                else:
                    dx, dy, dz = P[y2, x2, 0] - P[y, x, 0], P[y2, x2, 1] - P[y, x, 1], P[y2, x2, 2] - P[y, x, 2]
                    d1 = abs(N[y, x, 0] * dx + N[y, x, 1] * dy + N[y, x, 2] * dz)
                    d2 = abs(N[y2, x2, 0] * dx + N[y2, x2, 1] * dy + N[y2, x2, 2] * dz)
                    d = min(d1, d2)
                    j = d - 1.5 * z * px
                    if abs(za - zb) < 0.004 + z * px * 2:
                        j = 0.0
                    if j > 0.006:
                        w = 0.75 + min(1.0, j / 0.10) * 0.65 + min(1.0, j / 0.6) * 0.55
                        if a == b and pid[y, x] == pid[y2, x2]:
                            w *= 0.72
                    elif a != b:
                        w = 0.95
                    elif pid[y, x] != pid[y2, x2]:
                        w = 0.72
                    else:
                        nd = N[y, x, 0] * N[y2, x2, 0] + N[y, x, 1] * N[y2, x2, 1] + N[y, x, 2] * N[y2, x2, 2]
                        if nd < 0.80:
                            w = 0.62
                        elif band[y, x] != band[y2, x2] and z * px < 0.02:
                            c = 1
                            w = 0.36
                o = a if (near and a >= 0) or b < 0 else b
                w *= oi[o]
                if w <= 0:
                    continue
                w *= 1.0 / (1 + 0.055 * z) * 1.28
                if near:
                    E[c, y, x] = max(E[c, y, x], w)
                else:
                    E[c, y2, x2] = max(E[c, y2, x2], w)
    return E


def ink_draw(E, Z, sc, seed):
    H, W = Z.shape
    r = np.random.default_rng(seed)
    # the hand's pressure along the line, and its tremble
    def nz(f, k=1):
        g = r.normal(size=(int(H / sc / f) + 3, int(W / sc / f) + 3)).astype(np.float32)
        return cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC)
    pr = 1 + 0.17 * nz(26) + 0.10 * nz(7)
    out = []
    for c in range(2):
        m = E[c] > 0
        d, lab = cv2.distanceTransformWithLabels((~m).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        lut = np.zeros(lab.max() + 1, np.float32)
        lut[lab[m]] = E[c][m]
        w = lut[lab] * pr * sc * (1.0 if c == 0 else 1.0)
        a = np.clip(w / 2 + 0.5 - d + (0.55 if c == 0 else 0.35), 0, 1) if sc > 0.8 else np.clip(w / 2 + 0.45 - d, 0, 1)
        if c == 1:
            a *= np.clip(0.55 + 0.5 * nz(11), 0, 1)
        out.append(a.astype(np.float32))
    jx, jy = nz(9) * 0.32 * sc + nz(3.2) * 0.22 * sc, nz(9) * 0.32 * sc + nz(3.2) * 0.22 * sc
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    return [cv2.remap(a, gx + jx, gy + jy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for a in out]


def hatch_draw(out, lum, oid, ok, sc, amt):
    """crosshatching where the light gives out, one way first, then across"""
    H, W = lum.shape
    y, x = np.mgrid[0:H, 0:W].astype(np.float32) / sc
    r = np.random.default_rng(3)
    g = cv2.resize(r.normal(size=(H // int(24 * max(sc, 1)) + 3, W // int(24 * max(sc, 1)) + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    def ln(a, sp, wd):
        u = (x * np.cos(a) + y * np.sin(a) + g * 0.7) / sp
        u = np.abs(u - np.floor(u) - 0.5) * sp
        return np.clip((wd / 2 - u) * sc + 0.5, 0, 1)
    l = np.log(np.maximum(lum, 1e-5))
    st = lambda a, b: np.clip((np.log(b) - l) / (np.log(b) - np.log(a)), 0, 1)
    k = (ok[np.maximum(oid, 0)] != KIND['emit']) & (ok[np.maximum(oid, 0)] != KIND['sky'])
    h = np.maximum(ln(0.80, 4.6, 1.0) * st(0.035, 0.075) * 0.36, ln(-0.80, 4.6, 1.0) * st(0.014, 0.034) * 0.36) * amt * k
    out *= (1 - h)[..., None].astype(np.float32)
    return out


def save(img, f, q=92):
    from PIL import Image
    im = Image.fromarray((img * 255 + 0.5).astype(np.uint8))
    im.save(f, quality=q)
    return im
