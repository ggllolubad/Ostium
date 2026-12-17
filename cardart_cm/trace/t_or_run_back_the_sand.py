# the copper funnel (or_run_back_the_sand, patched copy): the spout's tip (lowest opaque pixels' middle), the spout's
# axis (centre of each opaque row over the bottom 300 rows), the bowl's rim opening (the dark interior at the top,
# flood-filled, fitted by an ellipse), and the hook handle (the opaque body right of the bowl's top right corner; its
# loop's middle).
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_run_back_the_sand'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
ys = np.where(a.any(1))[0]; yb = ys.max(); tip = [float(np.where(a[yb - 2])[0].mean()), float(yb)]
spout = [[float(np.where(a[y])[0].mean()), float(y)] for y in range(yb - 300, yb, 30) if a[y].any()]
v = im[..., :3].mean(2); dark = a & (v < 60); dark[200:] = False
n, lab, st, _ = cv2.connectedComponentsWithStats(dark.astype(np.uint8)); j = 1 + int(np.argmax(st[1:, 4]))
c, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
(ex, ey), (ea, eb), ang = cv2.fitEllipse(c)
rim = [[float(ex + ea / 2 * np.cos(t) * np.cos(np.radians(ang)) - eb / 2 * np.sin(t) * np.sin(np.radians(ang))), float(ey + ea / 2 * np.cos(t) * np.sin(np.radians(ang)) + eb / 2 * np.sin(t) * np.cos(np.radians(ang)))] for t in np.linspace(0, 2 * np.pi, 40, endpoint=False)]
# the hook: opaque pixels right of x = 0.86 W in the top 120 rows
hk = a.copy(); hk[:, :int(W * 0.86)] = False; hk[140:] = False; hy_, hx_ = np.where(hk)
F = {'w': W, 'h': H, 'bands': [], 'regions': {'rim': rim, 'mouth': [[float(p[0][0]), float(p[0][1])] for p in cv2.approxPolyDP(c, 2, True)]}, 'lines': {'spout': spout}, 'points': {'tip': tip, 'rimC': [float(ex), float(ey)], 'hook': [float(hx_.mean()), float(hy_.mean())]}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], ea, eb, ang)
