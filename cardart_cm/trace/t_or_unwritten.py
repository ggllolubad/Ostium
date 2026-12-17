# the wax tablet (or_unwritten, patched copy): an open diptych lying at an angle, a stylus lying below it. Traced: each
# leaf's outline (the opaque body opened with a large kernel, which drops the thin stylus; the two largest parts), the
# right leaf's wax field (flood fill of the olive wax from a seed in it), and the written lines on that field (rows of
# pale scratched script) as centre lines.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_unwritten'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
op = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((41, 41), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(op); big = sorted(range(1, n), key=lambda j: -st[j, 4])[:2]; big.sort(key=lambda j: st[j, 0])
regions = {}
for nm, j in zip(['leafL', 'leafR'], big):
    c, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); c = max(c, key=cv2.contourArea)
    regions[nm] = cv2.approxPolyDP(c, 3, True)[:, 0, :].tolist()
# the wax: olive (r>g>b, mid value) inside the right leaf
r, g, b = im[..., 0], im[..., 1], im[..., 2]; wax = (lab == big[1]) & (r > 70) & (r < 150) & (g > 55) & (b < 70) & (r - b > 30)
wax = cv2.morphologyEx(wax.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n2, l2, s2, _ = cv2.connectedComponentsWithStats(wax); j = 1 + int(np.argmax(s2[1:, 4]))
c, _ = cv2.findContours((l2 == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); c = max(c, key=cv2.contourArea); regions['waxR'] = cv2.approxPolyDP(c, 3, True)[:, 0, :].tolist()
# the written lines: pale pixels inside the wax field, grouped into lines by connected components (each scratched line is one long pale stroke)
fieldm = np.zeros((H, W), np.uint8); cv2.fillPoly(fieldm, [np.array(regions['waxR'])], 1); fieldm = cv2.erode(fieldm, np.ones((15, 15), np.uint8))
pale = ((r > 125) & (g > 110) & (b > 60) & fieldm.astype(bool)).astype(np.uint8); pale = cv2.dilate(pale, np.ones((5, 5), np.uint8))
n3, l3, s3, _ = cv2.connectedComponentsWithStats(pale); lines = {}
for k in sorted([k for k in range(1, n3) if s3[k, 2] > 150], key=lambda k: s3[k, 1]):
    ys, xs = np.where(l3 == k); pts = []
    for x in range(xs.min(), xs.max() + 1, 8):
        col = ys[xs == x]
        if len(col): pts.append([int(x), int(np.median(col))])
    lines['l%d' % len(lines)] = pts
F = {'w': W, 'h': H, 'bands': [], 'regions': regions, 'lines': lines, 'points': {}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print({k: len(v) for k, v in regions.items()}, {k: (v[0], v[-1]) for k, v in lines.items()})
