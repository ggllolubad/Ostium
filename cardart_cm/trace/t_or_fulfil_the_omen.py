# the shrike (or_fulfil_the_omen, patched copy): the bird alone without its perch twig and legs (the twig is brown:
# red well over blue and green over half of red; the legs are thin, removed by an opening), as one outline (the clip
# for pinning it in flight); its beak tip (the leftmost point of that outline) and the tail's far tip (rightmost)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_fulfil_the_omen'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int)
r, g, b, al = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
twig = (r > b + 25) & (g > 0.5 * r) & (g > 55)
m = ((al > 128) & ~twig).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m); k = 1 + int(np.argmax(st[1:, 4])); m = (lab == k).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
bird = [[int(p[0][0]), int(p[0][1])] for p in cv2.approxPolyDP(c, 2.0, True)]
beak = min(bird, key=lambda p: p[0]); tail = max(bird, key=lambda p: p[0])
ys, xs = np.where(m > 0); cen = [int(xs.mean()), int(ys.mean())]
F = {'w': im.shape[1], 'h': im.shape[0], 'bands': [], 'regions': {'bird': bird}, 'lines': {}, 'points': {'beak': beak, 'tail': tail, 'cen': cen}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], len(bird))
