"""rulers.py [id ...]: every ruler as a small engraving for the maps (assets/art/map/rulers/<id>.webp): three clean tones of ink with a cut outline, a tone sheet like the
marks (R how light, A cover), inked by map_mark.gdshader in each world's own colours. Drawn from the ruler's own picture (assets/art/rigs_li/<id>/full.webp)"""
import sys, os, json, numpy as np, cv2; from PIL import Image
R = '/home/claude/ostium/'; O = R + 'assets/art/map/rulers/'; os.makedirs(O, exist_ok=True); N = 420; F32 = np.float32
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
blur = lambda a, r: cv2.GaussianBlur(a, (0, 0), r)
# what cannot be read whole is shown in part: x0 y0 x1 y1 of the picture. dark, light: the shares of the figure left in ink and in paper
ONLY = dict(cold_star=(.10, .045, .885, .705), drowned_king=(.02, .0, .98, .72), saint_unending=(.10, .0, .90, 1.), thunder_whale=(.0, .0, 1., .80))
def hive_queen():
    """cut by hand: her own picture is a dark wasp in a brown nest, and small nobody finds the head. The nest one flat tone, the abdomen over her in bands, the head pale with a black eye. Returns tone and cover, 2 N wide"""
    k = 2 * N / 900. * .93; t = np.zeros((2 * N, 2 * N), F32); c = np.zeros_like(t); q = lambda p: np.int32(((np.array(p, float) + (26, 42)) * k + 1.7 * np.sin(np.array(p, float)[:, ::-1] / 9. + (0, 2)) + 1.1 * np.sin(np.array(p, float) / 4.3)) * 16)      # the knife is not steady
    def sp(p, close=True, n=8):
        p = np.array(p, float); P = np.vstack([p[-1], p, p[:2]]) if close else np.vstack([p[0], p, p[-1]]); u = np.linspace(0, 1, n, endpoint=False)[:, None]; return np.vstack([.5 * (2 * P[a] + (P[a + 1] - P[a - 1]) * u + (2 * P[a - 1] - 5 * P[a] + 4 * P[a + 1] - P[a + 2]) * u ** 2 + (3 * P[a] - P[a - 1] - 3 * P[a + 1] + P[a + 2]) * u ** 3) for a in range(1, len(P) - 2)] + ([] if close else [p[-1:]]))
    def put(p, v, o=15):
        cv2.polylines(t, [q(p)], True, 0., int(o * k), cv2.LINE_AA, 4); cv2.fillPoly(c, [q(p)], 1., cv2.LINE_AA, 4); cv2.polylines(c, [q(p)], True, 1., int((o + 5) * k), cv2.LINE_AA, 4); cv2.fillPoly(t, [q(p)], float(v), cv2.LINE_AA, 4)
    ln = lambda p, v, w: cv2.polylines(t, [q(p)], False, float(v), int(w * k), cv2.LINE_AA, 4)
    def horn(p, w, v, o=13): p = sp(p, False); d = np.gradient(p, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.c_[-d[:, 1], d[:, 0]] * (np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, len(w)), w) / 2)[:, None]; put(np.vstack([p + n, (p - n)[::-1]]), v, o); return p, n
    put(sp([(300, 850), (330, 700), (372, 420), (470, 250), (560, 120), (640, 150), (690, 90), (730, 130), (752, 330), (780, 560), (800, 700), (850, 850)]), .5)      # the nest
    for y in (300, 420, 545, 670, 780): x1 = np.interp(y, [130, 850], [735, 835]); ln(sp([(x1 - 95, y + 18), (x1 - 48, y + 12), (x1 - 12, y - 8)], False), 0, 8)
    cv2.fillPoly(t, [q(sp([(360, 830), (372, 560), (470, 360), (600, 300), (690, 420), (712, 640), (700, 830)]))], 0., cv2.LINE_AA, 4)
    for p in ([(560, 420), (600, 250), (690, 150), (745, 170), (742, 260), (670, 370)], [(570, 440), (690, 330), (790, 320), (815, 370), (740, 440), (640, 470)]): put(sp(p), 1.); [ln([p[0], np.array(p[0]) * .12 + np.array(p[a]) * .88], 0, 7) for a in (2, 3, 4)]
    p, n = horn([(540, 400), (520, 250), (420, 120), (280, 75), (150, 140), (85, 280), (62, 430), (50, 530)], [84, 128, 156, 160, 138, 96, 48, 4], 1.); m = len(p)      # the abdomen, banded
    for a in np.linspace(.07, .84, 7): u = slice(int(a * m), int((a + .062) * m) + 1); b = np.vstack([p[u] + n[u], (p[u] - n[u])[::-1]]); cv2.fillPoly(t, [q(b)], 0., cv2.LINE_AA, 4)
    for pts in ([(470, 440), (380, 380), (330, 300), (318, 250)], [(460, 490), (350, 470), (270, 520), (232, 600)], [(470, 530), (390, 545), (330, 600), (300, 668)], [(590, 520), (650, 570), (668, 680), (650, 760)]): horn(pts, [46, 36, 24, 8], .5)
    put(sp([(440, 450), (480, 385), (560, 380), (610, 440), (600, 530), (540, 580), (470, 560)]), .5); cv2.fillPoly(t, [q(sp([(462, 450), (492, 408), (550, 404), (556, 430), (500, 446), (480, 480)]))], 1., cv2.LINE_AA, 4)
    for a, w in (([(420, 640), (360, 575), (285, 560), (150, 660), (70, 800)], [30, 30, 26, 20, 4]), ([(430, 700), (350, 690), (270, 700), (170, 790), (120, 880)], [26, 26, 24, 18, 4])):      # feelers: a shaft, an elbow, a lash in rings
        p, n = horn(a, w, 1.); m = len(p); [ln([p[u] + n[u], p[u] - n[u]], 0, 6) for u in range(int(m * .52), m - 2, 3)]
    for pts in ([(440, 800), (400, 850), (340, 868), (296, 846), (330, 838), (356, 806), (392, 768)], [(520, 806), (500, 862), (440, 888), (392, 872), (430, 858), (452, 826), (470, 790)]): put(sp(pts, True, 5), 1.)      # jaws like shears
    put(sp([(420, 610), (480, 580), (560, 596), (606, 660), (596, 740), (540, 806), (470, 826), (410, 800), (384, 740), (388, 666)]), 1., 18)      # the head: a long mask
    eye = sp([(486, 612), (548, 616), (584, 672), (574, 746), (530, 786), (506, 756), (528, 706), (504, 668), (478, 648)]); cv2.fillPoly(t, [q(eye)], 0., cv2.LINE_AA, 4)      # an eye like a bean, in facets, that looks at nothing
    for a in range(4): ln(sp([(520 + a * 14, 632 + a * 14), (548 + a * 8, 672 + a * 12), (544 + a * 6, 716 + a * 10)], False), .5, 4)
    for x, y in ((446, 640), (468, 622), (452, 612)): cv2.fillPoly(t, [q(sp([(x - 7, y), (x, y - 7), (x + 7, y), (x, y + 7)]))], 0., cv2.LINE_AA, 4)      # the three small eyes on the brow
    ln(sp([(398, 700), (440, 690), (486, 704)], False), 0, 6); ln(sp([(404, 772), (450, 756), (500, 776)], False), 0, 6)
    for a in range(6): ln([(408 + a * 14, 716 + a), (412 + a * 13, 744 + a)], 0, 4)
    for a in range(7): ln([(588 - a * 9, 556 - a * 2), (606 - a * 8, 520 - a * 12)], 0, 5)      # shade on her shoulder
    for a in range(9): x = 470 + a * 17; ln([(x, 590 - 14 * np.sin(a / 8 * np.pi)), (x + (a - 4) * 3, 566 - 20 * np.sin(a / 8 * np.pi))], 0, 5)      # the ruff
    return blur(t, 1.2), blur(c, 1.2)
TONE = dict(cold_star=(.0, .0))
def ruler(b):
    im = Image.open(R + f'assets/art/rigs_li/{b}/full.webp').convert('RGBA'); W, H = im.size
    if b in ONLY: q = ONLY[b]; im = im.crop((int(q[0] * W), int(q[1] * H), int(q[2] * W), int(q[3] * H)))
    pad = 14; k = (N - 2 * pad) * 2 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); z = np.zeros((2 * N, 2 * N, 4), F32); a = np.asarray(im).astype(F32) / 255; y0 = 2 * N - 2 * pad - a.shape[0] if b != 'cold_star' else (2 * N - a.shape[0]) // 2; x0 = (2 * N - a.shape[1]) // 2; z[y0:y0 + a.shape[0], x0:x0 + a.shape[1]] = a
    al = z[..., 3]; g = z[..., :3] @ np.array([.3, .59, .11], F32); sat = z[..., :3].max(-1) - z[..., :3].min(-1); g = g + .10 * sat
    if b == 'hive_queen': t, cov = hive_queen()
    elif b == 'cold_star':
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
