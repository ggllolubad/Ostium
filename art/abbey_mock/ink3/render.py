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
from kern import corner_normals, interp, hemi, smooth, upsample, shade, ink_edges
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
        k1 = int(os.environ.get('INK3_K', 3)) if scale > 1.4 else 2 if scale > 0.8 else 1
        k2 = k1 * 2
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
            # only what it can light to any purpose: past that it fades out and no ray is spent on it
            al = Lm['k'] / (1 + Lm['fall'] * np.sum((Lm['p'].astype(np.float32) - org) ** 2, 1))
            fade = np.clip((al - 0.018) / 0.022, 0, 1).astype(np.float32)
            near = ok & (al > 0.018)
            for j in range(ns):
                # a point on the light's ball, stirred per pixel so the edge of the shadow is soft
                q = rnd.standard_normal((len(org), 3), np.float32)
                q /= np.linalg.norm(q, axis=1)[:, None]
                t = (Lm['p'] + q * Lm['r']).astype(np.float32) - org
                dl = np.linalg.norm(t, axis=1)
                t /= dl[:, None]
                face = np.sum(t * g1, 1) > 0
                m = near & face
                hit = np.ones(len(org), bool)
                hit[m] = s.occl(org[m], t[m], dl[m] - 0.02)
                vis[:, i] += ~hit
            vis[:, i] *= fade / ns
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
