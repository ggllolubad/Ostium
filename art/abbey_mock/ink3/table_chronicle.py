"""The Chronicle, open in a fight (Cole, 2026-12-31: "chronicle as a book of its own"; the game's side: scripts/chronicle_book.gd). The company's own day-book: green goatskin gone dark with hands, no iron
on it, only the long thong that ties it shut, let out over the blanket it lies on. Beside it the horn the ink is carried in and the pen. Its leaves lie where the Tips book's do, so the nets are the same.
    python3 table_chronicle.py look out.jpg [scale] [x0 y0 x1 y1] | still | nets          -> assets/art/ui/chronicle/book.webp, laid.json"""
import json, os, sys
import numpy as np
import table_tips as tt
from table_tips import *
OUT = os.path.join(HERE, '../../../assets/art/ui/chronicle')


def blanket(S):
    """a grey wool blanket folded twice and thrown over the chest: a few long soft folds, a darned place, a woven stripe at the far edge"""
    f = lambda x, z: -.004 + .0075 * np.sin(x * 8.1 + 1.7 * np.sin(z * 3.3) + .6) * np.clip((np.abs(x) - .30) * 7, 0, 1) + .0030 * np.sin(z * 9 + 2.2 * np.sin(x * 2.1)) * np.clip((np.abs(z + .0) - .36) * 9, 0, 1) + .0016 * noise(np.stack([x * 9, 0 * x, z * 9], -1), 5) + .0006 * noise(np.stack([x * 60, 0 * x, z * 60], -1), 6)
    up = lambda x: 1 + 1.6 * (lambda t: t * t * (3 - 2 * t))(np.clip((np.abs(x) - .30) / .22, 0, 1))
    g = lambda u, v: (-1.35 + 2.75 * np.asarray(u), f(-1.35 + 2.75 * np.asarray(u), -.84 + 1.68 * np.asarray(v)) * up(-1.35 + 2.75 * np.asarray(u)) - .0006, -.84 + 1.68 * np.asarray(v))
    m = grid(lambda u, v: tuple(np.stack([np.asarray(q, float).ravel() for q in np.broadcast_arrays(*g(np.ravel(u), np.ravel(v)))])), 240, 150); S.add(m, 'cloth', '#4b504c', '#2c302f', (0, 420, 0, .09), shine=.0)
    for z, c, w in ((.2235, '#6d3026', .0085), (.2345, '#8d8262', .0028), (.2120, '#8d8262', .0028)):
        m = grid(lambda u, v, z=z, w=w: tuple(np.stack([np.asarray(q, float).ravel() for q in np.broadcast_arrays(-1.35 + 2.75 * np.ravel(u), f(-1.35 + 2.75 * np.ravel(u), z + w * (np.ravel(v) - .5)) * up(-1.35 + 2.75 * np.ravel(u)) + .0006, z + w * (np.ravel(v) - .5))])), 240, 3); S.add(m, 'cloth', c, c, (0, 420, 0, .09), shine=0, shadow=False, ink=.3)


def thong(S):
    """the thong it is tied with: out from under the right board, over the wool in two slack bends, its end split and knotted"""
    q = smooth_path([(.318, .010, -.020), (.345, .009, -.024), (.385, .007, -.060), (.408, .007, -.130), (.400, .008, -.160), (.382, .008, -.184), (.366, .008, -.176)], 14); n = len(q); t = np.gradient(q, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; s = np.stack([-t[:, 2], 0 * t[:, 0], t[:, 0]], 1) * .0042
    V = np.concatenate([q - s, q + s]); i = np.arange(n - 1); S.add(thick(Mesh(V, np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]), crease=-1), .0018), 'leather', '#4a3426', '#2c1e15', shine=.08, ink=.7)
    e = q[-1]; S.add(add([ball(.0062, .0046, .0055, 12).move(*(e + (0, .001, 0))), tube(smooth_path([e, e + (-.012, -.001, .010), e + (-.024, -.002, .010)], 6), .0017, 6), tube(smooth_path([e, e + (-.012, -.001, -.008), e + (-.022, -.002, -.018)], 6), .0017, 6)]), 'leather', '#4a3426', '#2c1e15', shine=.08, ink=.7)


def horn(S):
    """the ink-horn: a calf's horn, scraped thin and pale at the point, bound with a leather loop, a wooden stopper drawn and lying by it"""
    c = P((1482, 300), y=.014)[0]; q = smooth_path([(c[0] - .030, .018, c[1] + .070), (c[0] + .004, .0175, c[1] + .030), (c[0] + .018, .0145, c[1] - .020), (c[0] + .012, .0095, c[1] - .066), (c[0] - .010, .0050, c[1] - .098)], 10); u = np.linspace(0, 1, len(q))
    r = .0190 * (1 - u) ** .8 + .0014; S.add(tube(q, r, 22), 'straw', '#6a5844', '#2c231c', shine=.34, gloss=18, ink=.9)
    k0 = len(q) - 9; S.add(tube(q[k0:], r[k0:] + .0003, 20), 'straw', '#2c211a', '#15100c', shine=.3, gloss=18, ink=.5)
    for i in (3, 5, 8, 12): S.add(tube(q[i:i + 2] * 1.0, r[i:i + 2] + .0005, 20), 'straw', '#4e3f30', '#241b15', shine=.2, ink=.5)
    d = q[0] - q[2]; d /= np.linalg.norm(d); S.add(tube(np.stack([q[0] - d * .004, q[0] + d * .004]), .0204, 22), 'leather', '#4a3426', '#2c1e15', ink=.8); S.add(ball(.0158, .0158, .0158, 22).move(*(q[0] - d * .0098)), 'plain', '#0b0908', '#0b0908', shine=.6, gloss=40, ink=.6)
    S.add(tube(smooth_path([q[3] + (0, .017, 0), q[3] + (.030, .0, .014), q[9] + (.040, -.004, -.006), q[11] + (.006, .012, 0)], 9), .0014, 6), 'leather', '#4a3426', '#2c1e15', ink=.6)
    k = P((1548, 500), y=.008)[0]; S.add(tube(np.array([(k[0] - .012, .0085, k[1]), (k[0] + .006, .0080, k[1] + .006), (k[0] + .012, .0080, k[1] + .008)]), np.array([.0070, .0080, .0105]), 14), 'wood', '#4c3927', '#30231a', shine=.05, ink=.8)


def build():
    S = Sc(CAM, 7)
    for p, c, k, r in (((-.70, .56, .42), '#ffc08a', 1.36, .12), ((.85, .8, -.55), '#93a6bb', .34, .30), ((-.05, 1.3, -.30), '#ffe6c4', .50, .30)): S.lamp(p, c, k, r, 8, .4)
    S.amb, S.expo, S.vig, S.focus = (.062, .058, .054), 1.46, .80, (-.02, 0.)
    blanket(S); horn(S); thong(S)
    tt.odds(S)
    class Q:
        def add(s, m, kind, *a, **k):
            if kind == 'hide': kind, a = 'sheet', (a[0], a[1], (0, 0, 0, .45)); k = dict(k, shine=0, ink=.5)
            if kind == 'leather': a = (a[0], tb.geo_mix(a[0], '#08100c', .2), *a[2:]); k = dict(k, shine=.06)
            S.add(m, kind, *a, **k)
    BK.put(Q(), O, c='#24362c', page=('#a69f8a', '#857c66'), brass=False, ribbon=None, clasps=False, rules=None, layers=8)
    return S


def shot(sc, win, spp=1.0): return (np.clip(build().shot(sc, win, spp=spp), 0, 1) * 255 + .5).astype(np.uint8)


if __name__ == '__main__':
    import cv2; a = sys.argv[1:]; os.makedirs(OUT, exist_ok=True)
    if a[0] == 'look':
        sc = float(a[2]) if len(a) > 2 else 1.; win = tuple(float(v) for v in a[3:7]) if len(a) > 6 else (0, 0, 1600, 1000); cv2.imwrite(a[1], shot(sc, win)[..., :3][..., ::-1])
    elif a[0] == 'nets': json.dump(dict(c=nets()), open(OUT + '/laid.json', 'w'), separators=(',', ':'))
    else:
        from PIL import Image
        Image.fromarray(shot(2., WIN, 2.)[..., :3]).save(OUT + '/book.webp', quality=92, method=6)
