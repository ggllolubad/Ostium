# the omen stone (or_knucklebone_charm, patched copy): the stone's body without the cord above it (opaque rows below
# where the width first passes 60 px), its bored hole (the dark region inside it, flood-filled), and the top of the stone
# straight under the cord (where it would hang from).
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_knucklebone_charm'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
wid = a.sum(1); y0 = int(np.where(wid > 60)[0][0]); cordx = float(np.where(a[y0 - 10])[0].mean())
body = a.copy(); body[:y0 - 2] = False
c, _ = cv2.findContours(body.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
outline = [[float(p[0][0]), float(p[0][1])] for p in cv2.approxPolyDP(c, 2, True)]
v = im[..., :3].mean(2); dark = (v < 50) & body; dark = cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(dark); j = 1 + int(np.argmax(st[1:, 4]))
hc = [float(cen[j][0]), float(cen[j][1])]
F = {'w': W, 'h': H, 'bands': [], 'regions': {'stone': outline}, 'lines': {}, 'points': {'top': [cordx, float(y0)], 'hole': hc}, 'holeR': float(np.sqrt(st[j, 4] / np.pi))}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], F['holeR'], y0, len(outline))
