# the tapestry (or_tapestry, patched copy): the green field inside the red border (the green pixels' largest component,
# its outer contour, so the woven stripes and the pale shape inside it are part of it: the field is repainted on the
# card), the hanging rod's two ends (leftmost and rightmost painted pixels in the rod's rows: where it rests on pegs),
# and the left edge of the hanging (leftmost painted pixel per row: where a thread drawn out of it leaves)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_tapestry'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int)
r, g, b, al = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
gm = ((al > 128) & (g > r + 12) & (g > b)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(gm, connectivity=4); k = 1 + int(np.argmax(st[1:, 4]))
cs, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
field = [[int(p[0][0]), int(p[0][1])] for p in cv2.approxPolyDP(c, 3.0, True)]
a = al > 128; ys = np.where(a.any(1))[0]; y0 = int(ys.min())
rodrows = a[y0:y0 + 30]; xs = np.where(rodrows.any(0))[0]
rodL = [int(xs.min()), int(y0 + np.where(rodrows[:, xs.min()])[0].mean())]; rodR = [int(xs.max()), int(y0 + np.where(rodrows[:, xs.max()])[0].mean())]
left = []
for y in range(y0 + 40, int(ys.max()) - 40, 12):
    c2 = np.where(a[y])[0]
    if len(c2): left.append([int(c2.min()), y])
F = {'w': im.shape[1], 'h': im.shape[0], 'bands': [], 'regions': {'field': field}, 'lines': {'left': left}, 'points': {'rodL': rodL, 'rodR': rodR}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F)
fx = [p[0] for p in field]; fy = [p[1] for p in field]; print(F['points'], 'field box', min(fx), min(fy), max(fx), max(fy), len(field))
