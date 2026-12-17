# the lantern (or_starlit_ward, patched copy): the ring's inner top (where it hangs from a fist: the topmost clear pixel
# inside the ring's hole), the glass (the semi-transparent pane pixels, alpha 40..140, as one region with the frame bars
# closed over), and the silhouette's lowest row (its foot)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_starlit_ward'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); al = im[..., 3]
z = (al < 10).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(z, connectivity=4)
i = [j for j in range(1, n) if st[j, 0] == 390 and st[j, 1] == 35][0]; ys, xs = np.where(lab == i); top = [int(np.median(xs[ys == ys.min()])), int(ys.min())]
glass = ((al > 40) & (al < 140)).astype(np.uint8); glass = cv2.morphologyEx(glass, cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(glass, 8); g = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = cv2.approxPolyDP(max(cs, key=cv2.contourArea), 2.0, True); pane = [[int(p[0][0]), int(p[0][1])] for p in c]
yy, xx = np.where(al > 128); foot = [int(xx[yy == yy.max()].mean()), int(yy.max())]
F = {'w': im.shape[1], 'h': im.shape[0], 'bands': [], 'regions': {'pane': pane}, 'lines': {}, 'points': {'ring': top, 'foot': foot}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], len(pane))
