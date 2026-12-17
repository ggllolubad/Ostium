# the whip (or_accelerate, patched copy): the handle as the body left after opening away the thin lash, its axis (a line
# fitted to it), its two ends along that axis (the butt cap's far end, and the top where the lash leaves it), and the
# handle's outline (to clip the cut-out's own lash away). The ring at the butt is a real opening and stays.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_accelerate'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
body = cv2.morphologyEx(a, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
n, lab, st, _ = cv2.connectedComponentsWithStats(body); j = 1 + int(np.argmax(st[1:, 4])); hb = (lab == j)
# keep the real ring at the butt: everything opaque below the body's lowest rows of the cap
c, _ = cv2.findContours(cv2.dilate(hb.astype(np.uint8), np.ones((9, 9), np.uint8)) & a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
ys, xs = np.where(hb); P = np.stack([xs, ys], 1).astype(float); m = P.mean(0); w_, V_ = np.linalg.eigh(np.cov((P - m).T)); ax = V_[:, -1]
if ax[1] > 0: ax = -ax                                         # ax points up the handle, from the butt to the lash
t = (P - m) @ ax; top = (m + ax * t.max()).tolist(); butt = (m + ax * t.min()).tolist()
F = {'w': W, 'h': H, 'bands': [], 'regions': {'handle': [[float(p[0][0]), float(p[0][1])] for p in cv2.approxPolyDP(c, 2, True)]}, 'lines': {'axis': [butt, top]},
     'points': {'top': top, 'butt': butt}, 'ax': ax.tolist(), 'half': float(np.percentile(np.abs((P - m) @ np.array([-ax[1], ax[0]])), 95))}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], F['half'])
