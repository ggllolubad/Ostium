# the breastplate (or_unmaking, patched copy): its silhouette's left and right edge at every 10 px of height (so the
# unravelled rows can run edge to edge), the neck opening's lowest point at the top centre (where it sits at a foe's
# collar), and the silhouette
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_unmaking'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
rows = []
for y in range(0, H, 10):
    xs = np.where(a[y])[0]
    if len(xs) > 20: rows.append([y, int(xs.min()), int(xs.max())])
cx = W // 2; col = np.where(a[:, cx - 20:cx + 20].any(1))[0]; neck = [cx, int(col.min())]
sil = T.region(im, [cx, H // 2], lambda im: im[..., 3] > 128)
F = {'w': W, 'h': H, 'bands': [], 'regions': {'sil': sil}, 'lines': {'left': [[r[1], r[0]] for r in rows], 'right': [[r[2], r[0]] for r in rows]}, 'points': {'neck': neck}, 'rows': rows}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(neck, rows[0], rows[len(rows)//2], rows[-1])
