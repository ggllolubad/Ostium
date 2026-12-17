# the barred door (or_forestalled, patched copy): only its bar is used. The bar overhangs the door at both ends, so
# its top and bottom edges are read in the columns where nothing but the bar is opaque (x 40..70 at the left end,
# x 1296..1350 at the right end, clear of the bevelled end caps), fitted as two straight lines, and closed at the bar's measured end columns. The
# result is the bar's outline (with its ink edge), for clipping the door away; plus its centre line's two ends.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_forestalled'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
cols = list(range(40, 72, 4)) + list(range(1296, 1352, 6)); tops, bots = [], []   # clear of the bevelled end caps and the door
for x in cols: ys = np.where(a[:, x])[0]; run = np.split(ys, np.where(np.diff(ys) > 1)[0] + 1)[0]; tops.append((x, run[0])); bots.append((x, run[-1]))   # the first opaque run: the bar
ft = np.polyfit([p[0] for p in tops], [p[1] for p in tops], 1); fb = np.polyfit([p[0] for p in bots], [p[1] for p in bots], 1)
xs = np.where(a.any(0))[0]; x0, x1 = int(xs.min()), int(xs.max())
y = lambda fit, x: float(np.polyval(fit, x))
bar = [[x0, y(ft, x0)], [x1, y(ft, x1)], [x1, y(fb, x1)], [x0, y(fb, x0)]]
F = {'w': W, 'h': H, 'bands': [], 'regions': {'bar': bar}, 'lines': {'top': [[x0, y(ft, x0)], [x1, y(ft, x1)]], 'bot': [[x0, y(fb, x0)], [x1, y(fb, x1)]]},
     'points': {'L': [x0, (y(ft, x0) + y(fb, x0)) / 2], 'R': [x1, (y(ft, x1) + y(fb, x1)) / 2]}, 'thick': float((y(fb, 690) - y(ft, 690)))}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(bar, F['thick'])
