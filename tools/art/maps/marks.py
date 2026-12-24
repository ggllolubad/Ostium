"""marks.py [outdir]: the marks of the new maps as tone sheets (R how light, G how red, B washed black, A cover), for map_mark.gdshader to ink in each world's own colours;
three clouds for the rooms nobody has scouted; the blots the marks stand on; the rubbed ground round them"""
import sys; from lk2 import *
D = sys.argv[1] if len(sys.argv) > 1 else R0 + 'assets/art/map/marks'; os.makedirs(D, exist_ok=True); N = 256
def save(a, n): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{D}/{n}.webp', lossless=True, quality=80, method=6, exact=True)
for n in 'boss camp combat elite event hidden merchant shrine start waypoint compass pennant forge'.split():
    ic = np.asarray(Image.open(R0 + f'assets/art/map/ink_{n}.png').convert('RGBA').resize((640, 640), Image.LANCZOS)).astype(F32) / 255; c, a = ic[..., :3], ic[..., 3]; red = np.clip((c[..., 0] - np.maximum(c[..., 1], c[..., 2])) * 3.2 - .42, 0, 1); lu = c @ np.array([.3, .59, .11], F32); t = np.clip((lu - .13) / .74, 0, 1); t = np.where(red > .4, np.clip(.45 + .8 * lu, 0, 1), t); w = np.zeros_like(a)
    if n in ('event', 'merchant'):      # solid blacks: the raven's body, the scales' arms
        k = np.uint8((lu < .3) & (a > .5) & (red < .2)); q = 17 if n == 'event' else 7; big = cv2.dilate(cv2.morphologyEx(k, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (q, q))), np.ones((5, 5))) & k; big = cv2.erode(big, np.ones((5, 5) if n == 'event' else (3, 3))); w = blur(big.astype(F32), 1.4)
        if n == 'merchant': g = np.clip(blur(cv2.dilate(a, np.ones((3, 3)), iterations=4), 1.5), 0, 1); w = np.maximum(w, (g - a).clip(0, 1)); a = np.maximum(a, g)
    o = np.dstack([t, red, w, a]); m = o.copy(); m[..., :3] *= a[..., None]; m = cv2.resize(m, (N, N), interpolation=cv2.INTER_AREA); al = m[..., 3:]; rgb = np.where(al > .004, m[..., :3] / np.maximum(al, .004), 0)
    # colour runs on under the clear part, so nothing dark creeps in at the edge
    f = al > .5; near = cv2.distanceTransformWithLabels(np.uint8(~f[..., 0]), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]; ys, xs = np.nonzero(f[..., 0]); tb = np.zeros((near.max() + 1, 3), F32); tb[near[ys, xs]] = rgb[ys, xs]; rgb = np.where(f, rgb, tb[near]); save(np.dstack([rgb, al]), n)
# clouds: a low bank, two banks, a torn one; greyer than any room that is known
for i in range(3):
    s = Sheet(0, 0, 100, 100, 5.12, 40 + i); l = L(s, 5 + i, .9)
    P = [[(8, 62), (14, 52), (24, 50), (28, 40), (42, 36), (54, 42), (60, 34), (74, 38), (78, 49), (90, 52), (93, 62)], [(16, 50), (20, 41), (32, 40), (40, 31), (54, 32), (60, 42), (72, 40), (80, 50)], [(6, 58), (18, 50), (30, 52), (40, 42), (56, 46), (66, 40), (80, 48), (94, 54)]][i]
    body = np.vstack([spline(P, 6), spline([P[-1], (P[-1][0] - 14, P[-1][1] + 5), (50, P[-1][1] + 4), (P[0][0] + 12, P[0][1] + 5), P[0]], 5)]); l.form(body, 3.6, 1); [l.cv(q, 2.2, .9) for q in ([[(30, 52), (36, 46), (44, 48)], [(58, 50), (66, 46), (72, 50)]] if i == 0 else [[(36, 44), (44, 40), (50, 44)]] if i == 1 else [[(44, 53), (52, 50), (60, 53)]])]
    if i == 1: b2 = np.vstack([spline([(24, 74), (32, 65), (46, 67), (56, 60), (70, 64), (82, 72), (88, 75)], 6), [(70, 79), (40, 79)]]); l.form(b2, 3.4, 1)
    [l.ln(q, 2.6, 1, .5, .9) for q in ([[(18, 74), (60, 75)], [(48, 82), (84, 81)]] if i == 0 else [[(40, 88), (70, 87)]] if i == 1 else [[(10, 68), (50, 69)], [(40, 76), (88, 75)], [(24, 84), (58, 84)]])]
    a = np.clip(np.maximum(l.P.a, l.t), 0, 1); t = np.clip(1 - l.P.a, 0, 1) * .62; o = np.dstack([t * a, 0 * a, 0 * a, a]); o = cv2.resize(o, (N, N), interpolation=cv2.INTER_AREA); al = o[..., 3:]; save(np.dstack([np.where(al > .004, o[..., :3] / np.maximum(al, .004), .3), al]), f'cloud{i + 1}')
# blots: ink laid with the side of a brush, three of them
yy, xx = np.mgrid[0:512, 0:512].astype(F32); 
for i in range(3):
    n = lambda c, sd, o=3: noise(512, 512, c, sd + i * 31, o); an = np.arctan2(yy - 256, xx - 256); d = np.hypot(xx - 256, yy - 256); r = 196 + 9 * np.sin(an * 2 + i * 2) + 6 * np.sin(an * 3 + i) + 22 * (n(46, 3) - .5) + 12 * (n(12, 4) - .5); a = sst(3, -3, d - r); br = n((130, 5), 5, 2); a *= 1 - .8 * sst(.60, .74, br) * sst(r * .80, r, d); a *= .90 + .10 * n(60, 6)
    for k in range(5): q = rng(i * 10 + k).uniform(0, 6.28); rr = 214 + rng(i * 10 + k + 5).uniform(0, 22); a = np.maximum(a, sst(1.5, -1.5, np.hypot(xx - 256 - rr * np.cos(q), yy - 256 - rr * np.sin(q)) - rng(i + k).uniform(1.5, 5)))
    a = cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA); save(np.dstack([np.ones((N, N, 3), F32), a]), f'blot{i + 1}')
n = noise(512, 512, 60, 9, 4); n2 = noise(512, 512, (60, 4), 10, 2); d = np.hypot(xx - 256, yy - 256) / 256 + .20 * (n - .5); a = sst(.98, .52, d) * (.86 + .28 * (n2 - .5)); save(np.dstack([np.ones((N, N, 3), F32), cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA)]), 'rub')
# one long stroke of a flat brush, for words on a light map: full at the left, running dry at the right
W_, H_ = 1600, 72; yy, xx = np.mgrid[0:H_, 0:W_].astype(F32); n = lambda c, sd, o=3: noise(W_, H_, c, sd, o); top = 7 + 7 * (n((120, 30), 51) - .5) + 4 * (n((14, 9), 52) - .5); bot = H_ - 7 + 7 * (n((150, 30), 53) - .5) + 4 * (n((14, 9), 54) - .5); a = sst(-1, 1.5, yy - top) * sst(-1, 1.5, bot - yy); hair = n((260, 2.4), 55, 2); lft = 16 + 26 * (n((40, 5), 56, 2) - .3); rgt = W_ - 20 - 60 * n((60, 3), 57, 2); a *= sst(-2, 3, xx - lft) * sst(-3, 5, rgt - xx); a *= 1 - .75 * sst(.60, .76, hair) * sst(W_ * .80, W_, xx); a *= .90 + .10 * n((90, 8), 58); save(np.dstack([np.ones((H_, W_, 3), F32), a]), 'stroke')
# where the company stands: its lantern, lit. The only mark in its own colours, so that no world's ink and no red of a choice can be taken for it
s = Sheet(0, 0, 100, 100, 5.12, 77); l = L(s, 9, .7); yy, xx = np.mgrid[0:512, 0:512].astype(F32) / 5.12; an = np.arctan2(yy - 50, xx - 50); d = np.hypot(xx - 50, yy - 50) + .9 * np.sin(an * 3 + 1) + .5 * np.sin(an * 5) + 1.4 * (noise(512, 512, 40, 81, 3) - .5)
rim = sst(45.5, 44.5, d); disc = sst(39.6, 38.8, d); br = noise(512, 512, (70, 9), 82, 3) - .5; lit = np.clip(np.hypot(xx - 50, (yy - 53) * 1.05) / 40 + .22 * br, 0, 1)[..., None]
C = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F32) / 255
col = C('fffbe2') * (1 - sst(.10, .42, lit)) + C('ffdf78') * sst(.10, .42, lit); col = col * (1 - sst(.45, .98, lit)) + C('f0a21e') * sst(.45, .98, lit)
for q in ([(50, 24), (44, 17), (50, 10.5), (56, 17), (50, 24)],): l.cv(q, 3.2, 1)
l.blk(np.array([(45.5, 22), (54.5, 22), (56, 27), (64, 35), (65, 39), (35, 39), (36, 35), (44, 27)])); l.blk(np.array([(33, 71), (67, 71), (70, 76), (70, 81), (30, 81), (30, 76)]))
[l.ln([(x0, 38), (x1, 72)], w, 1, .9, .9) for x0, x1, w in ((37.5, 35.5, 4.4), (62.5, 64.5, 4.4))]; [l.ln([(q, 39), (q - (50 - q) * .15, 71)], 1.5, 1, .9, .9) for q in (44.5, 55.5)]; l.ln([(37, 46), (63, 46)], 1.5, 1, .9, .9)
fl = spline([(50, 45), (55, 55), (55.5, 62), (50, 67), (44.5, 62), (45.5, 56), (50, 45)], 8); fm = np.zeros((512, 512), np.uint8); cv2.fillPoly(fm, [np.int32(fl * 5.12)], 255); fm = blur(fm.astype(F32) / 255, 1.2)[..., None]; col = col * (1 - fm) + C('e8620f') * fm; fm = np.zeros((512, 512), np.uint8); cv2.fillPoly(fm, [np.int32((fl * (.56, .60) + (22, 25.6)) * 5.12)], 255); fm = blur(fm.astype(F32) / 255, 1.2)[..., None]; col = col * (1 - fm) + C('fff6c8') * fm
for k in range(9):
    q = 2.62 + k * .485 + .05 * (k % 2)
    if abs(np.sin(q)) < .93 or np.sin(q) < 0: l.ln([(50 + 30 * np.cos(q), 52 + 28 * np.sin(q)), (50 + (35.5 + k % 2) * np.cos(q), 52 + (33 + k % 2) * np.sin(q))], 1.8, .75, .2, .9)
ink = np.clip(l.P.a, 0, 1)[..., None]
def put(col, name): col = col * disc[..., None] + C('1a110a') * (1 - disc[..., None]); o = np.dstack([col * rim[..., None], rim]); o = cv2.resize(o, (N, N), interpolation=cv2.INTER_AREA); al = o[..., 3:]; save(np.dstack([np.where(al > .004, o[..., :3] / np.maximum(al, .004), C('1a110a')), al]), name)
# on a dark map a lit disc would outshine the choices: there only the lantern burns, its ironwork caught by the flame, on a disc as dark as the other rooms
fa = np.zeros((512, 512), np.uint8); cv2.fillPoly(fa, [np.int32(fl * 5.12)], 255); fa = blur(fa.astype(F32) / 255, 1.2)[..., None]; r_ = np.hypot(xx - 50, (yy - 57))[..., None]; pane = (sst(36.5, 38, xx) * sst(63.5, 62, xx) * sst(38, 40, yy) * sst(72, 70, yy))[..., None]
dk = np.broadcast_to(C('17110c'), col.shape); dk = dk + (C('6b4416') - C('17110c')) * np.exp(-(r_ / 17) ** 2); dk = dk * (1 - pane) + (C('c98a2e') * np.exp(-(r_ / 15) ** 2) + C('4a2f12') * (1 - np.exp(-(r_ / 15) ** 2))) * pane; dk = dk * (1 - ink) + (C('d9a24a') * np.exp(-(r_ / 34) ** 2) + C('8a6530') * (1 - np.exp(-(r_ / 34) ** 2))) * ink; dk = dk * (1 - fa) + C('ffd978') * fa; edge = (np.exp(-((d - 41.2) / 1.0) ** 2) * (.75 + .5 * br))[..., None]; dk = dk * (1 - edge) + C('a8742c') * edge
o = np.dstack([dk * rim[..., None], rim]); o = cv2.resize(o.astype(F32), (N, N), interpolation=cv2.INTER_AREA); al = o[..., 3:]; save(np.dstack([np.where(al > .004, o[..., :3] / np.maximum(al, .004), C('1a110a')), al]), 'here_dark')
put(col * (1 - ink) + C('1a110a') * ink, 'here')
T = sorted(os.listdir(D)); im = Image.new('RGB', (7 * 200, 3 * 200), (120, 40, 40))
for i, f in enumerate(x for x in T if x.endswith('.webp')): q = Image.open(f'{D}/{f}').resize((196, 196)); im.paste(q, ((i % 7) * 200, (i // 7) * 200), q)
im.save('/tmp/marks.jpg'); print(len(T))
