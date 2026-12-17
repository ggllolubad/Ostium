# the page of script (or_red_letter, patched copy): the written lines (rows of dark ink between the margins), each as its
# own centre line (per column, the middle of the ink within the line's band), the page's outline corners, and the
# patch (the blot was here: the red line is laid across it)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_red_letter'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
ink = (im[..., 0] < 90) & (im[..., 1] < 80) & a
x0, x1 = 120, 800; prof = ink[:, x0:x1].sum(1)
rows = []; y = 40
while y < H - 120:
    if prof[y] > 25:
        y2 = y
        while y2 < H and prof[y2] > 4: y2 += 1
        if y2 - y > 3: rows.append((y, y2))
        y = y2 + 4
    else: y += 1
lines = {}
for k, (ya, yb) in enumerate(rows):
    c = (ya + yb) // 2; pts = []
    for x in range(x0 - 60, x1 + 80, 10):
        col = np.where(ink[max(0, c - 22):c + 22, x])[0]
        if len(col): pts.append([x, int(c - 22 + np.median(col))])
    if len(pts) > 20: lines['l%d' % k] = pts
ys, xs = np.where(a); corners = {'tl': [int(xs.min()), int(ys.min())], 'br': [int(xs.max()), int(ys.max())]}
F = {'w': W, 'h': H, 'bands': [], 'regions': {}, 'lines': lines, 'points': dict(corners, patch=[581, 313])}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(len(lines), [(k, v[0][1]) for k, v in lines.items()])
