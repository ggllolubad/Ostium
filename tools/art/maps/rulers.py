"""rulers.py [id ...]: every ruler as a small engraving for the maps (assets/art/map/rulers/<id>.webp): three clean tones of ink with a cut outline, a tone sheet like the
marks (R how light, A cover), inked by map_mark.gdshader in each world's own colours. Drawn from the ruler's own picture (assets/art/rigs_li/<id>/full.webp)"""
import sys, os, json, numpy as np, cv2; from PIL import Image
R = '/home/claude/ostium/'; O = R + 'assets/art/map/rulers/'; os.makedirs(O, exist_ok=True); N = 420; F32 = np.float32
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
blur = lambda a, r: cv2.GaussianBlur(a, (0, 0), r)
# what cannot be read whole is shown in part: x0 y0 x1 y1 of the picture. dark, light: the shares of the figure left in ink and in paper
ONLY = dict(cold_star=(.10, .045, .885, .705), drowned_king=(.02, .0, .98, .72), saint_unending=(.10, .0, .90, 1.), thunder_whale=(.0, .0, 1., .80), hive_queen=(.0, .0, 1., .80))
TONE = dict(cold_star=(.0, .0))
def ruler(b):
    im = Image.open(R + f'assets/art/rigs_li/{b}/full.webp').convert('RGBA'); W, H = im.size
    if b in ONLY: q = ONLY[b]; im = im.crop((int(q[0] * W), int(q[1] * H), int(q[2] * W), int(q[3] * H)))
    pad = 14; k = (N - 2 * pad) * 2 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); z = np.zeros((2 * N, 2 * N, 4), F32); a = np.asarray(im).astype(F32) / 255; y0 = 2 * N - 2 * pad - a.shape[0] if b != 'cold_star' else (2 * N - a.shape[0]) // 2; x0 = (2 * N - a.shape[1]) // 2; z[y0:y0 + a.shape[0], x0:x0 + a.shape[1]] = a
    al = z[..., 3]; g = z[..., :3] @ np.array([.3, .59, .11], F32); sat = z[..., :3].max(-1) - z[..., :3].min(-1); g = g + .10 * sat
    if b == 'cold_star':
        yy, xx = np.mgrid[0:2 * N, 0:2 * N].astype(F32); L = (z[..., :3].min(-1) < .06) & (al > .9); m = cv2.moments(np.uint8(cv2.morphologyEx(np.uint8(L), cv2.MORPH_OPEN, np.ones((25, 25)))), True); cx, cy = m['m10'] / m['m00'], m['m01'] / m['m00']; rad = np.sqrt(m['m00'] / np.pi); sc = 250 / rad; M = np.float32([[sc, 0, N - cx * sc], [0, sc, N - cy * sc]]); g = cv2.warpAffine(g, M, (2 * N, 2 * N)); d = np.hypot(xx - N, yy - N); an = np.arctan2(yy - N, xx - N); ey = sst(.16, .30, blur(g, 1.5)) * (np.abs(yy - N) < 90) * (np.abs(xx - N) < 200); t = ey * .95 + .9 * sst(3, 0, np.abs(d - 262)); cov = sst(276, 272, d)
        for i in range(26): q = i / 26 * 2 * np.pi + .05 * np.sin(i * 7.3); L_ = 318 + 66 * abs(np.sin(i * 2.1)); u = (xx - N) * np.cos(q) + (yy - N) * np.sin(q); v = np.abs(-(xx - N) * np.sin(q) + (yy - N) * np.cos(q)); cov = np.maximum(cov, sst(2, 0, v - 13 * np.clip((L_ - u) / (L_ - 285), 0, 1)) * (u > 288) * (u < L_))
        t = t * (d < 276)
    else:
        solid = np.uint8(al > .55); n, lab, st, _ = cv2.connectedComponentsWithStats(solid); keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > solid.sum() * .004]); a2 = sst(.35, .65, blur(keep.astype(F32), 1.6))
        w = np.maximum(blur(a2, 1), 1e-3); fill = lambda x, r: blur(x * a2, r) / np.maximum(blur(a2, r), 1e-3); g8 = np.uint8(np.clip(np.where(a2 > .5, g, fill(g, 8)), 0, 1) * 255)
        for _ in range(3): g8 = cv2.bilateralFilter(g8, 0, 22, 5)
        g = g8.astype(F32) / 255; big = fill(g, 60); loc = g - big      # against what is round it: a pale body still gets its folds
        v = loc + .45 * (big - big[a2 > .5].mean()); dk, lt = TONE.get(b, (.36, .24)); s = v[a2 > .5]; lo, hi = np.percentile(s, dk * 100), np.percentile(s, 100 - lt * 100); e = .014 + .06 * (hi - lo); v = blur(v, 1.7); t = .50 * sst(lo - e, lo + e, v) + .50 * sst(hi - e, hi + e, v)
        # no crumbs: specks of a tone smaller than a hand would cut are taken into what is round them
        q = np.uint8(t * 2 + .5)
        for lev in (1, 2):
            for inv in (0, 1):
                mk = np.uint8((q >= lev) != bool(inv)) * np.uint8(a2 > .5); n, lab, st, _ = cv2.connectedComponentsWithStats(mk)
                for i in np.nonzero(st[1:, 4] < 70)[0] + 1: x, y, ww, hh = st[i, :4]; sl = (slice(y, y + hh), slice(x, x + ww)); c = lab[sl] == i; q[sl][c] = lev - 1 if not inv else lev
        t = blur(q.astype(F32) / 2, 1.5); t = np.where(t < .5, .5 * sst(.12, .38, t), .5 + .5 * sst(.62, .88, t))
        rimk = cv2.dilate(np.uint8(a2 > .5) * 255, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))).astype(F32) / 255; cov = sst(.35, .65, blur(rimk, 2.)); inn = sst(.4, .8, blur(cv2.erode(np.uint8(a2 > .5) * 255, np.ones((5, 5))).astype(F32) / 255, 1.5)); t = t * inn
    o = cv2.resize(np.dstack([t * cov, cov]), (N, N), interpolation=cv2.INTER_AREA); c = o[..., 1]; r_ = np.where(c > .01, o[..., 0] / np.maximum(c, .01), 0); u = np.dstack([r_, 0 * r_, 0 * r_, c]); Image.fromarray((np.clip(u, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(O + b + '.webp', quality=88, method=6, exact=True)
if __name__ == '__main__':
    ws = json.load(open(R + 'data/worlds.json')); ws = ws.get('worlds', ws); al = [b for v in ws.values() if isinstance(v, dict) for b in (v.get('bosses') or [])]
    for b in sys.argv[1:] or al: ruler(b)
    print(len(al), sum(os.path.getsize(O + f) for f in os.listdir(O) if f.endswith('.webp')) // 1024, 'KB')
