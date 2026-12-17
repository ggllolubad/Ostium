# Erasure redo: the LEFT leaf of the wax tablet (or_unwritten, patched copy), the one held in her hand. Traced: the
# leaf's outline (largest opened part on the left), its four corners (min-area rectangle), its wax field (the olive
# flood region inside it) and the scratched lines on that field (pale strokes) as centre lines, top to bottom.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_unwritten'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
op = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((41, 41), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(op); big = sorted(range(1, n), key=lambda j: -st[j, 4])[:2]; j = min(big, key=lambda j: st[j, 0])
c, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); c = max(c, key=cv2.contourArea)
leaf = cv2.approxPolyDP(c, 3, True)[:, 0, :].tolist(); box = cv2.boxPoints(cv2.minAreaRect(c)).tolist()
# order corners: top-left, top-right, bottom-right, bottom-left (by the sum/diff rule)
bx = np.array(box); s = bx.sum(1); d = bx[:, 0] - bx[:, 1]; corners = [bx[s.argmin()].tolist(), bx[d.argmax()].tolist(), bx[s.argmax()].tolist(), bx[d.argmin()].tolist()]
r, g, b = im[..., 0], im[..., 1], im[..., 2]; wax = (lab == j) & (r > 70) & (r < 150) & (g > 55) & (b < 70) & (r - b > 30)
wax = cv2.morphologyEx(wax.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n2, l2, s2, _ = cv2.connectedComponentsWithStats(wax); k = 1 + int(np.argmax(s2[1:, 4]))
# the dark left frame shares the wax's colour in places: open the field with a large kernel and keep its min-area box
wm = cv2.morphologyEx((l2 == k).astype(np.uint8), cv2.MORPH_OPEN, np.ones((61, 61), np.uint8))
c2, _ = cv2.findContours(wm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); c2 = max(c2, key=cv2.contourArea); waxp = np.round(cv2.boxPoints(cv2.minAreaRect(c2))).astype(int).tolist()
fieldm = np.zeros((H, W), np.uint8); cv2.fillPoly(fieldm, [np.array(waxp)], 1); fieldm = cv2.erode(fieldm, np.ones((15, 15), np.uint8))
pale = ((r > 125) & (g > 110) & (b > 60) & fieldm.astype(bool)).astype(np.uint8); pale = cv2.dilate(pale, np.ones((5, 5), np.uint8))
n3, l3, s3, _ = cv2.connectedComponentsWithStats(pale); lines = {}
for q in sorted([q for q in range(1, n3) if s3[q, 2] > 150], key=lambda q: s3[q, 1]):
    ys, xs = np.where(l3 == q); pts = []
    for x in range(xs.min(), xs.max() + 1, 8):
        col = ys[xs == x]
        if len(col): pts.append([int(x), int(np.median(col))])
    lines['l%d' % len(lines)] = pts
F = {'w': W, 'h': H, 'bands': [], 'regions': {'leaf': leaf, 'wax': waxp}, 'lines': lines, 'points': {'tl': corners[0], 'tr': corners[1], 'br': corners[2], 'bl': corners[3]}}
json.dump(F, open('or__or_unwritten2.json', 'w')); T.dbg('or__or_unwritten2', im, F); print(len(leaf), len(waxp), {k: (v[0], v[-1]) for k, v in lines.items()}, corners)
