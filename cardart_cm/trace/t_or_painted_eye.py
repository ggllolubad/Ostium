# the painted eye (or_painted_eye, patched copy): the frame's outer quad (min-area box of the opaque body, corners
# ordered top-left, top-right, bottom-right, bottom-left), the canvas (the dark blue field, flood-filled) as a quad, the
# eye's white (pale region round the iris, flood-filled with the iris filled in) and the iris as a circle (gold ring).
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_painted_eye'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
def quad(mask):
    c, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
    q = cv2.boxPoints(cv2.minAreaRect(c)); s = q.sum(1); d = q[:, 0] - q[:, 1]
    return [q[np.argmin(s)].tolist(), q[np.argmax(d)].tolist(), q[np.argmax(s)].tolist(), q[np.argmin(d)].tolist()]
outer = quad(a)
blue = (b > r + 25) & (b > 60) & a.astype(bool); blue = cv2.morphologyEx(blue.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(blue); j = 1 + int(np.argmax(st[1:, 4])); canvas = quad(lab == j)
white = (r > 200) & (g > 195) & (b > 170) & a.astype(bool)
gold = (r > 150) & (g > 110) & (b < 110) & (r - b > 70) & a.astype(bool)
eye = (white | gold); eye = cv2.morphologyEx(eye.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(eye); j = 1 + int(np.argmax(st[1:, 4]))
c, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
eyeP = [[float(p[0][0]), float(p[0][1])] for p in cv2.approxPolyDP(c, 2, True)]
g2 = cv2.morphologyEx(gold.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(g2); j = 1 + int(np.argmax(st[1:, 4]))
c, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); (ix, iy), ir = cv2.minEnclosingCircle(max(c, key=cv2.contourArea))
F = {'w': W, 'h': H, 'bands': [], 'regions': {'outer': outer, 'canvas': canvas, 'white': eyeP}, 'lines': {},
     'points': {'iris': [float(ix), float(iy)]}, 'ir': float(ir)}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(outer, canvas, F['points'], ir, len(eyeP))
