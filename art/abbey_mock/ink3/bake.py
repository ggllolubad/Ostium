"""Bakes the abbey's rooms for the game (2026-12-22, in place of room_bake.py): the room drawn at 3840 x 2400 from its solids,
what stands in front of the keeper, the keeper's click shape and hover rim, the lamps their live figure is lit by.
    INK3_DEPS=<folder with embreex, shapely, mapbox_earcut> python3 art/abbey_mock/ink3/bake.py <room> [scale]
Needs: pip install --target <folder> --no-deps embreex shapely mapbox_earcut; numba, opencv, scipy, scikit-image, pillow.
The keepers come from assets/art/rigs_li/ky_*/full.webp: after they are redrawn, run  bake.py --keepers <room>  (no new
drawing of the room: it reads the depth kept in the room's cache if it is there, else draws again)."""
import json, os, sys, importlib
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render, base, geo
ROOT = os.path.join(HERE, '..', '..', '..')
OUT = os.path.join(ROOT, 'assets/art/hub/rooms')
RIGS = os.path.join(ROOT, 'assets/art/rigs_li')
CACHE = os.environ.get('INK3_CACHE', '/home/claude/team/tmp/abbeyrooms/cache')
OX, OY = render.OX, render.OY


def place(S, mod):
    """the keeper's picture (human canvas 600 x 820, ground 790) standing at its point in the room, as room.js placed it"""
    k = mod.KEEPER
    if 'edge' in k:      # their hands lie on a board: while the camera goes in and over (table_shop.py), the picture is held to the far edge of it, or the hands hang behind the table. From the door it is the same as below
        R, e = k['room'], k['edge']
        s0 = R['FL'] / R.toC(k['p'])[2] / k.get('ppm', 325)
        c = (R.stage(e) - R.stage(k['p'])) / s0 + (300, 790)      # where the edge crosses the picture
        sc = s0 * (S.cam['FL'] / S.toC(e)[2]) / (R['FL'] / R.toC(e)[2])
        a = S.stage(e) - c * sc
        return [float(a[0]), float(a[1]), 600 * sc, 820 * sc], float(S.toC((k['p'][0], e[1], k['p'][2]))[2])
    q = S.toC(k['p'])
    p = S.stage(k['p'])
    sc = S.cam['FL'] / q[2] / k.get('ppm', 325)
    return [p[0] - 300 * sc, p[1] - 790 * sc, 600 * sc, 820 * sc], float(q[2])


def sil(mod, box, view):
    """the keeper's picture laid on the room's pixels: RGBA float"""
    x0, y0, sc, W, H = view
    im = Image.open(os.path.join(RIGS, 'ky_' + base.LIVE[mod.NAME], 'full.webp')).convert('RGBA')
    if mod.KEEPER.get('flip'):
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = im.resize((max(1, round(box[2] * sc)), max(1, round(box[3] * sc))), Image.LANCZOS)
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    L.paste(im, (round((box[0] - x0) * sc), round((box[1] - y0) * sc)))
    return np.asarray(L, np.float32) / 255


def front_of(S, mod, zk):
    """what stands between us and the keeper: anything nearer, the floor aside"""
    Z, wp = S.Z, S.wpf
    f = (Z < zk - mod.KEEPER.get('bias', 0.0)) & (wp[..., 1] > 0.035)
    ov = mod.KEEPER.get('over')
    if ov:           # forearms and hands that lie on the counter in front of the body come over it
        J = json.load(open(os.path.join(ROOT, 'data/rigs_li/ky_%s.json' % base.LIVE[mod.NAME])))
        box, _ = place(S, mod)
        x0, y0, sc, W, H = S.view
        k = box[2] / J['canvas'][0] * sc
        L = Image.new('L', (W, H), 0)
        for l in J['layers']:
            if any(o in l['name'] for o in ov):
                im = Image.open(os.path.join(RIGS, 'ky_' + base.LIVE[mod.NAME], l['name'] + '.webp')).convert('RGBA').getchannel('A')
                im = im.resize((max(1, round(l['size'][0] * k)), max(1, round(l['size'][1] * k))), Image.LANCZOS)
                M = Image.new('L', (W, H), 0)
                M.paste(im, (round((box[0] - x0) * sc + l['pos'][0] * k), round((box[1] - y0) * sc + l['pos'][1] * k)))
                L = Image.fromarray(np.maximum(np.asarray(L), np.asarray(M)))
        m = np.asarray(L.filter(ImageFilter.MaxFilter(int(3 * sc) * 2 + 1))) > (60 if 'over_z' not in mod.KEEPER else 8)
        if 'over_t' in mod.KEEPER: m = np.asarray(L.filter(ImageFilter.MaxFilter(3))) > mod.KEEPER['over_t']      # only the limb itself, not the drawn shadow round it (Sacristy: a scrap of sleeve showed under her palm)
        f = f & ~m if 'over_z' not in mod.KEEPER else np.where(m, f & (Z < S.toC((mod.KEEPER['p'][0], mod.KEEPER.get('edge', (0, 0, 0))[1], mod.KEEPER['over_z']))[2]), f)      # over_z: how far from us the arms lie; what stands nearer than that covers them
    return f


def with_keeper(S, im, mod):
    box, zk = place(S, mod)
    A = sil(mod, box, S.view)
    f = front_of(S, mod, zk)
    a = A[..., 3] * ~f
    c = A[..., :3] / np.maximum(A[..., 3:], 1e-3) if False else A[..., :3]
    o = np.asarray(im, np.float32) / 255
    o = o * (1 - a[..., None]) + c * mod.KEEPER.get('tint', 0.72) * a[..., None]
    return Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8))


def hull(pts):
    from scipy.spatial import ConvexHull
    p = np.asarray(pts, float)
    return p[ConvexHull(p).vertices].tolist()


def outline(mask):
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
    mask = np.asarray(m, np.float32) / 255
    line = np.clip(np.asarray(m.filter(ImageFilter.MaxFilter(7)), np.float32) / 255 - mask, 0, 1)
    halo = np.asarray(Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
    a = np.clip(np.maximum(line, halo * 1.4), 0, 1)
    rgba = np.zeros(mask.shape + (4,), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 255, 236, 200
    rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba)


def lamps_of(S, mod):
    p = np.asarray(mod.KEEPER['p'], float) + (0, 1.1, 0)
    cc = S.toC(p)
    out = []
    for l, k in mod.LAMPS:
        lc = S.toC(l)
        d = np.array([lc[0] - cc[0], -(lc[1] - cc[1]), -(lc[2] - cc[2])])
        dd = float(np.linalg.norm(d))
        s = S.stage(l) if lc[2] > 0.3 else None
        out.append(dict(at=[round(float(s[0]), 1), round(float(s[1]), 1)] if s is not None else None, dir=[round(float(v / dd), 3) for v in d], dist=round(dd, 2), reach=round(k / (1 + dd * dd * 0.11), 3)))
    return out


def keeper_files(S, im, mod, d):
    box, zk = place(S, mod)
    x0, y0, sc, W, H = S.view
    A = sil(mod, box, S.view)[..., 3]
    f = front_of(S, mod, zk)
    vis = A * ~f
    bx0, by0 = max(0, int((box[0] - x0) * sc) - 8), max(0, int((box[1] - y0) * sc) - 8)
    bx1, by1 = min(W, int((box[0] + box[2] - x0) * sc) + 8), min(H, int((box[1] + box[3] - y0) * sc) + 8)
    fa = np.asarray(Image.fromarray((f * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6 * sc)))[by0:by1, bx0:bx1]
    Image.fromarray(np.dstack([np.asarray(im)[by0:by1, bx0:bx1], fa]), 'RGBA').save(os.path.join(d, 'front.webp'), quality=94, method=6)
    m = np.clip(S.vigA[by0:by1, bx0:bx1] * mod.KEEPER.get('mult', 0.95), 0, 1)
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize(((bx1 - bx0) // 4, (by1 - by0) // 4), Image.BILINEAR))
    c = np.asarray(mod.KEEPER.get('wash', (1, 1, 1)))
    Image.fromarray(np.clip(m[..., None] * c, 0, 255).astype(np.uint8)).save(os.path.join(d, 'mult.png'), optimize=True)
    v = np.asarray(Image.fromarray((vis * 255).astype(np.uint8)).resize((render.SW, render.SH), Image.BILINEAR), np.float32) / 255
    v = (v > 0.5).astype(np.float32)
    os.makedirs(os.path.join(d, 'hover'), exist_ok=True)
    outline(v).save(os.path.join(d, 'hover', 'keeper_outline.png'), optimize=True)
    ys, xs = np.nonzero(v[::2, ::2])
    poly = [[round(x * 2 - OX, 1), round(y * 2 - OY, 1)] for x, y in hull(np.stack([xs, ys], 1))]
    fb = [round(bx0 / sc + x0, 2), round(by0 / sc + y0, 2), round((bx1 - bx0) / sc, 2), round((by1 - by0) / sc, 2)]
    J = json.load(open(os.path.join(d, 'room.json')))
    J['hotspots']['keeper']['poly'] = poly
    J['live'] = {'rig': 'ky_' + base.LIVE[mod.NAME], 'box': [round(v_, 2) for v_ in box], 'flip': bool(mod.KEEPER.get('flip')), 'front': fb, 'mult': fb, 'lamps': lamps_of(S, mod)}
    J['size'], J['pic_scale'] = [render.SW, render.SH], round(W / render.SW, 4) if W % render.SW else W // render.SW
    json.dump(J, open(os.path.join(d, 'room.json'), 'w'), indent=1)


def main(args):
    redo = '--keepers' in args
    args = [a for a in args if a != '--keepers']
    room, sc = args[0], float(args[1]) if len(args) > 1 else 2.0
    mod = importlib.import_module('room_' + room)
    d = os.path.join(OUT, room)
    c = os.path.join(CACHE, room + '.npz')
    if redo and os.path.exists(c):
        z = np.load(c)
        S = render.Scene({}, 1)
        S.cam = json.loads(str(z['cam']))
        S.view, S.Z, S.vigA = tuple(z['view'].tolist()), z['Z'].astype(np.float32), z['vig'].astype(np.float32)
        S.view = (S.view[0], S.view[1], S.view[2], int(S.view[3]), int(S.view[4]))
        S.wpf = np.zeros(S.Z.shape + (3,), np.float32)
        S.wpf[..., 1] = z['Y']
        im = Image.open(os.path.join(d, 'room.webp')).convert('RGB')
    else:
        S = mod.build()
        im = S.shot(sc)
        im = Image.fromarray((im * 255 + 0.5).astype(np.uint8))
        os.makedirs(CACHE, exist_ok=True)
        np.savez_compressed(c, cam=json.dumps(S.cam), view=np.array(S.view, float), Z=S.Z.astype(np.float16), vig=S.vigA.astype(np.float16), Y=S.wpf[..., 1].astype(np.float16))
        if hasattr(mod, 'bake'):
            return mod.bake(S, im, d)
        im.save(os.path.join(d, 'room.webp'), quality=93, method=6)
    keeper_files(S, im, mod, d)
    with_keeper(S, im, mod).resize((1920, 1200), Image.LANCZOS).save(os.path.join(CACHE, room + '_seen.jpg'), quality=92)
    print('baked', room, im.size)
    if hasattr(mod, 'KEEPER'):      # the light at the keeper's place, measured in the same room (stage.py)
        import subprocess
        subprocess.run([sys.executable, os.path.join(HERE, 'stage.py'), room])


if __name__ == '__main__':
    main(sys.argv[1:])
