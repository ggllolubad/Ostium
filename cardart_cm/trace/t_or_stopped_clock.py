# the pendulum (or_stopped_clock): the rod as a centre line (per row, the middle of the opaque run, from the top down to
# where the bob widens), the bob as a circle fitted to its widest rows, and the finial knob under it.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_stopped_clock'; im = T.load(id); a = im[..., 3] > 128; H, W = a.shape
wid = a.sum(1); rows = np.where(wid > 0)[0]
rod = []; y0 = None
for y in rows:
    xs = np.where(a[y])[0]
    if wid[y] > 30: y0 = y; break
    rod.append([float(xs.mean()), float(y)])
# the bob: rows from y0 down, the case disc is the big blob
bob = a.copy(); bob[:y0, :] = False
n, lab, st, cen = cv2.connectedComponentsWithStats(bob.astype(np.uint8)); j = 1 + int(np.argmax(st[1:, 4]))
c, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
# fit the disc to the widest part (rows where the width is within 85% of the max)
ys, xs = np.where(lab == j); wy = np.bincount(ys - ys.min()); big = np.where(wy > 0.8 * wy.max())[0] + ys.min()
cy = float(big.mean()); half = wy.max() / 2; cx = float(xs[(ys > big.min()) & (ys < big.max())].mean())
outline = [[float(p[0][0]), float(p[0][1])] for p in c[::6]]
F = {'w': W, 'h': H, 'bands': [], 'regions': {'bob': outline}, 'lines': {'rod': rod[::20] + [rod[-1]]},
     'points': {'top': rod[0], 'neck': rod[-1], 'c': [cx, cy], 'foot': [float(xs[ys == ys.max()].mean()), float(ys.max())]}, 'r': float(half)}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], F['r'], len(rod), H, W)
