"""The light where a keeper stands, measured in the room itself (2026-12-23): data/stage/abbey_<room>.json, read by scripts/stage_light.gd.
    python3 art/abbey_mock/ink3/stage.py [--sheet out.png] <room> ...       (needs what bake.py needs; the room is built, not drawn: a minute each)
The same scene, lamps, moon and shadows as the picture, asked on a small grid over the keeper's own upright plane: what light comes from the right, left, above,
below, from us and from behind, straight and off every wall and thing round about, put through the pen's own curve (kern.shade, Scene.finish), so that a grey
coat has the value a grey wall has there. The tiles are those of the fight rooms (tools/art/stage_light.py): one shader for all. After a room is baked anew, run this."""
import base64, importlib, json, os, sys, zlib
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import render, bake
OUT = os.path.join(HERE, '../../../data/stage'); NX, NY, NR = 12, 16, 256
lum = lambda c: c @ np.array([.30, .55, .15])


def measure(room):
    mod = importlib.import_module('room_' + room); ks = getattr(mod, 'keeper_shadow', None)
    # the unseen body that throws the keeper's shadow into the picture must not shade the keeper
    if ks: mod.keeper_shadow = lambda S, p, *a, **k: None if np.hypot(p[0] - mod.KEEPER['p'][0], p[2] - mod.KEEPER['p'][2]) < .5 else ks(S, p, *a, **k)
    S = mod.build(); S.build(); K = mod.KEEPER; box, zk = bake.place(S, mod); th = S.cam['th']
    right, up, away = np.array([np.cos(th), 0, -np.sin(th)]), np.array([0, 1., 0]), np.array([np.sin(th), 0, np.cos(th)])
    if abs(S.toC(np.array([S.cam['cx'], S.cam['E'], S.cam['cz']]) + away)[0]) > 1e-6: right[2], away[0] = -right[2], -away[0]
    ax = np.stack([right, -right, up, -up, -away, away]).astype(np.float32); sc = S.cam['FL'] / zk      # stage px a metre at the keeper
    X = box[0] + (np.arange(NX) + .5) / NX * box[2]; Y = box[1] + (np.arange(NY) + .5) / NY * box[3]; p0 = np.array(K['p'], float); s0 = S.stage(p0); gx, gy = np.meshgrid(X, Y)
    P = (p0 + ((gx - s0[0]) / sc)[..., None] * right + (np.maximum((s0[1] - gy) / sc, .06))[..., None] * up).reshape(-1, 3).astype(np.float32); n = len(P); rnd = np.random.default_rng(5)
    LP = [(l, l['k'] * l['c']) for l in S.lamps]; amb = np.array(S.amb)

    def direct(o, nrm=None):
        """light from every lamp and the moon at o: on a surface facing nrm, or on six"""
        E = np.zeros((len(o), 3 if nrm is not None else 18)); D = np.zeros((len(o), 3))
        src = [(l, c, j) for l, c in LP for j in range(4 if nrm is None else 1)] + ([(None, S.moonl['c'] * S.moonl['k'], j) for j in range(4 if nrm is None else 1)] if S.moonl else [])
        for l, c, j in src:
            if l is not None:
                q = rnd.standard_normal((len(o), 3)); q /= np.linalg.norm(q, axis=1)[:, None]; t = l['p'] + q * l['r'] - o; dl = np.linalg.norm(t, axis=1); t = t / np.maximum(dl, 1e-6)[:, None]; a = 1 / (1 + l['fall'] * dl * dl); sh = l['sh']
                if nrm is not None and not l['gi']: continue
            else: q = S.moonl['d'] + rnd.standard_normal((len(o), 3)) * S.moonl['ang']; t = q / np.linalg.norm(q, axis=1)[:, None]; dl = np.full(len(o), 60.); a = np.ones(len(o)); sh = True
            m = a * lum(np.asarray(c, float)) > .004; m &= (np.sum(t * nrm, 1) > 0) if nrm is not None else True; hit = np.zeros(len(o), bool)
            if sh and m.any(): hit[m] = S.occl(o[m] + t[m] * .02, t[m], dl[m] - .08)
            v = (a * ~hit * m)[:, None] * c / (4 if nrm is None else 1)
            if nrm is not None: E += v * np.maximum(np.sum(t * nrm, 1), 0)[:, None]
            else:
                nd = np.maximum((t @ ax.T + .12) / 1.12, 0); nd[:, 4] = np.where(t @ ax[5] > .1, np.maximum(t @ ax[4], 0) + .02, nd[:, 4]); E += (nd[..., None] * v[:, None]).reshape(len(o), 18)
                D += np.maximum(t @ ax[5], 0)[:, None] * lum(v)[:, None] * np.stack([t @ ax[0], t @ ax[3], np.ones(len(o))], 1)
        return (E if nrm is not None else E.reshape(-1, 6, 3)), D
    Ed, lean = direct(P)
    i = np.arange(NR); y = 1 - 2 * (i + .5) / NR; r = np.sqrt(1 - y * y); f = i * 2.39996323; d = np.stack([r * np.cos(f), y, r * np.sin(f)], 1).astype(np.float32); o = np.repeat(P, NR, 0); dd = np.tile(d, (n, 1))
    h = S.bs.run(o, dd, output=True); pr = h['primID'].astype(np.int64); bad = (pr < 0) | (h['geomID'].astype(np.int64) < 0) | (pr >= len(S.shd)); fi = S.shd[np.where(bad, 0, pr)]; tf = np.where(bad, 30, h['tfar']); hp = (o + dd * tf[:, None]).astype(np.float32)
    hn = S.fn[fi]; hn = hn * np.where(np.sum(hn * dd, 1) > 0, -1, 1)[:, None]; e2, _ = direct((hp + hn * .004).astype(np.float32), hn); al = S.oc1[S.O[fi]] * .9; rad = np.where(bad, 0, 1)[:, None] * al * (e2 + amb * 1.5)
    # behind us the room is not built: that side sees as much as the sides do
    own = ((dd @ ax[4]) > .3) & bad; rad = rad.reshape(n, NR, 3); own = own.reshape(n, NR); mean = np.where(own[..., None], 0, rad).sum(1) / np.maximum((~own).sum(1), 1)[:, None]; rad = np.where(own[..., None], mean[:, None], rad)
    # light that went from wall to wall more than once is stronger in their colour (tools/art/stage_light.py TINT)
    W = np.maximum(d @ ax.T, 0); W /= W.sum(0); G = np.einsum('nrc,rf->nfc', rad, W); E = Ed + G * 1.5 + amb * .9
    b = np.maximum(d @ ax[5] - .3, 0); l_ = lum(rad) * b; q = np.stack([(l_ * (d @ ax[0])).sum(1), (l_ * (d @ ax[3])).sum(1), l_.sum(1)], 1) / b.sum(); lean = lean + q * 1.5
    a = .55; K_ = np.clip(1 - np.exp(-(a ** 2.2) * E * S.expo * 1.35), 0, 1) ** (1 / 2.2) / a; K_ = K_.reshape(NY, NX, 6, 3); lean = lean.reshape(NY, NX, 3)
    # as in the fights: held up a little in the dark, down in the glare, and nothing past where the paint ends
    F = cv2.GaussianBlur(np.maximum(lum(K_[:, :, 4]), .05).astype(np.float32), (0, 0), 2.).astype(float); K_[:, :, :5] *= (.84 * F ** -.40)[..., None, None]; m = np.maximum(K_[:, :, :5].max(-1, keepdims=True), 1e-4); K_[:, :, :5] *= np.where(m > .7, .7 + .55 * (1 - np.exp(-(m - .7) / .55)), m) / m
    A4 = lambda c, v=1.: np.concatenate([c, np.full(c.shape[:2] + (1,), v)], -1); le = np.stack([lean[..., 0] / np.maximum(lean[..., 2], 1e-4), lean[..., 1] / np.maximum(lean[..., 2], 1e-4), 0 * lean[..., 2]], -1)
    T = np.concatenate([A4(K_[:, :, f]) for f in range(6)] + [A4(np.clip(le, -1, 1)), A4(np.zeros((NY, NX, 3)), 0.)], 0).astype('<f2')
    pic = np.clip(1 - np.exp(-np.clip(rad, 0, None) * S.expo * 1.35), 0, 1) ** (1 / 2.2); sat = float(np.mean((pic.max(-1) - pic.min(-1)) / np.maximum(pic.max(-1), .05)))
    foot = float((s0[1] - box[1]) / box[3])
    return dict(room=room, made_by='art/abbey_mock/ink3/stage.py', grid=[NX, NY], foot=round(foot, 4), ink=[round(float(v) * .8, 4) for v in render.INK], sat=round(sat, 3), tex=dict(w=NX, h=NY * 8, n=T.nbytes, z=base64.b64encode(zlib.compress(T.tobytes(), 9)).decode())), K_, le


if __name__ == '__main__':
    a = sys.argv[1:]; sh = None; rows = []
    if '--sheet' in a: i = a.index('--sheet'); sh = a[i + 1]; del a[i:i + 2]
    os.makedirs(OUT, exist_ok=True)
    for room in a:
        o, K_, le = measure(room); json.dump(o, open(os.path.join(OUT, f'abbey_{room}.json'), 'w')); print(room, 'sat', o['sat'], 'right left up down front back', np.round(K_[3:14].mean((0, 1)), 2).tolist(), 'lean', np.round(le[3:14].mean((0, 1))[:2], 2), flush=True)
        t = [cv2.resize(np.float32(np.clip(K_[:, :, f] / 1.3, 0, 1)), (180, 246), interpolation=cv2.INTER_NEAREST) for f in (1, 4, 0, 2, 3, 5)]; im = (np.concatenate(t, 1) * 255).astype(np.uint8).copy(); cv2.putText(im, room + '  left front right up down behind', (4, 14), 0, .45, (255, 0, 255), 1); rows.append(im)
    if sh: cv2.imwrite(sh, np.concatenate(rows)[..., ::-1])
