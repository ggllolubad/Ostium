"""Mends finished sheets without drawing them again (2026-12-24, the reviewer's faults):   python3 tools/art/items3d/soften.py
  1. no shadow ends in a straight cut: it fades out over the margin round the thing (shoot.py does the same for new ones now);
  2. a thing that stands on a foot (FEET) has a dark line under the foot, joined to the shadow it throws;
  3. the trophies on the stone table, near and leaned in, lie on their cloth with a shadow; outlines of what is missing are quieter than what is there.
A sheet that has been through it says so ("soft" / "grounded") and is left alone."""
import glob, json, os
import numpy as np, cv2
from PIL import Image
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..'); T = R + '/assets/art/hub/tables/'
FEET = {T + 'almonry/items/' + p: ('w_empty_monstrance', 'w_brass_alembic') for p in ('good', 'mid_good', 'room_good')}
step = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def fade(s, d):
    """s the shadow's picture (light left, 0..1, any channels), d its numbers"""
    H, W = s.shape[:2]; kx, ky = W / d['sw'][0], H / d['sw'][1]; L, T_ = d['o'][0] - d['so'][0], d['o'][1] - d['so'][1]; Ri, B = d['sw'][0] - L - d['w'][0], d['sw'][1] - T_ - d['w'][1]; x, y = (np.arange(W) + .5) / kx, (np.arange(H) + .5) / ky; f = lambda q: max(4.0, .85 * q)
    e = np.minimum(step(x / f(L)), step((d['sw'][0] - x) / f(Ri)))[None] * np.minimum(step(y / f(T_)), step((d['sw'][1] - y) / f(B)))[:, None]; return 1 - (1 - s) * e[..., None]
def foot(s, a, d):
    H, W = s.shape[:2]; kx, ky = W / d['sw'][0], H / d['sw'][1]; m = np.zeros((H, W), np.float32); q = cv2.resize(a, (max(1, round(d['w'][0] * kx)), max(1, round(d['w'][1] * ky))), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x, y = round((d['o'][0] - d['so'][0]) * kx), round((d['o'][1] - d['so'][1]) * ky); m[y:y + q.shape[0], x:x + q.shape[1]] = q[:H - y, :W - x]; bot = np.flatnonzero((m > .5).any(1)).max(); m[:max(0, int(bot - .13 * d['w'][1] * ky))] = 0; o = np.zeros_like(m)
    for dn, bl, k in ((2.0, 1.4, .70), (5.5, 3.2, .50), (11, 6.0, .34)): z = cv2.GaussianBlur(cv2.warpAffine(m, np.float32([[1, 0, dn * .3 * kx], [0, 1, dn * ky]]), (W, H)), (0, 0), bl * kx); o = 1 - (1 - o) * (1 - k * np.clip(z * 1.3, 0, 1))
    s = s.copy(); s[..., 0] *= 1 - o; s[..., 1] *= 1 - .35 * o; return s
def sheets():
    n = 0
    for f in sorted(glob.glob(T + '*/items/*.json') + glob.glob(R + '/assets/art/merchant/items/*.json')):
        J = json.load(open(f)); g = f[:-5]
        if not os.path.exists(g + '_s.webp') or J.get('soft'): continue
        a, S = np.asarray(Image.open(g + '.webp').convert('RGBA'))[..., 3], np.asarray(Image.open(g + '_s.webp').convert('RGB')).astype(np.float32) / 255
        for i, d in J.items():
            if not isinstance(d, dict) or 's' not in d or 'sw' not in d: continue
            x, y, w, h = d['s']; s = S[y:y + h, x:x + w]; s[..., :2] = fade(s[..., :2], d)
            if i in FEET.get(g, ()): u, v, ww, hh = d['r']; s[..., :2] = foot(s[..., :2], a[v:v + hh, u:u + ww], d)
        Image.fromarray((S * 255 + .5).clip(0, 255).astype(np.uint8)).save(g + '_s.webp', quality=92, method=6); n += 1; yield g
    print('sheets', n)
def things():
    f = R + '/assets/art/spoils/things/things.json'; J = json.load(open(f)); n = 0
    for i, d in J.items():
        p = f'{os.path.dirname(f)}/{i}_s.webp'
        if not isinstance(d, dict) or 'sw' not in d or not os.path.exists(p): continue
        s = np.asarray(Image.open(p).convert('RGB')).astype(np.float32) / 255; s = s.copy(); s[..., :2] = fade(s[..., :2], d); Image.fromarray((s * 255 + .5).clip(0, 255).astype(np.uint8)).save(p, quality=92, method=6); n += 1
    print('things', n)
def table():
    import sys; sys.path[:0] = [R + '/art/abbey_mock/ink3']; os.chdir(R + '/art/abbey_mock/ink3'); import shrine as sh
    for f in sorted(glob.glob(T + 'church/*.json')):
        v = os.path.basename(f)[:-5]; J = json.load(open(f))
        if 'bits' not in J or J.get('grounded'): continue
        near = v.startswith('near_'); im = np.asarray(Image.open(f[:-5] + '_bits.webp').convert('RGBA')); k0 = next(iter(J['bits'].values())); sc = k0['r'][2] / k0['at'][2]; P = sh.Pieces((0, 0), sc)
        for k, b in J['bits'].items():
            x, y, w, h = b['r']; p = im[y:y + h, x:x + w].copy(); at = list(b['at'])
            if k[0] == 't' and v != 'church':
                dx, dy, bl, al = (4, 9, 6, .62) if near else (1.5, 3.4, 2.4, .5); g = int((dy + 3 * bl) * sc); q = np.pad(p, ((g, g), (g, g), (0, 0))); a = q[..., 3].astype(np.float32) / 255; z = al * cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, dx * sc], [0, 1, dy * sc]]), a.shape[::-1]), (0, 0), bl * sc)
                z = np.maximum(z, .5 * cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, dx * .3 * sc], [0, 1, dy * .25 * sc]]), a.shape[::-1]), (0, 0), bl * .28 * sc)); A2 = a + z * (1 - a); rgb = (q[..., :3] * a[..., None] + np.float32([14, 5, 4]) * (z * (1 - a))[..., None]) / np.maximum(A2, 1e-3)[..., None]; p = np.dstack([rgb, A2 * 255]).clip(0, 255).astype(np.uint8); at = [at[0] - g / sc, at[1] - g / sc, at[2] + 2 * g / sc, at[3] + 2 * g / sc]
            if k[0] == 'o' and not near: p[..., 3] = (p[..., 3] * .62).astype(np.uint8)
            P.P[k] = p; P.at[k] = at
        del J['bits']; J['grounded'] = True; P.write(v, **J)
if __name__ == '__main__': L = list(sheets()); things(); table()
