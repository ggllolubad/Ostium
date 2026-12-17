# the heater shield (or_woven_shield, patched copy): its face inside the iron rim (flood fill of everything that is not
# the rim's dark iron or its ink, from a seed on the planks; then its fitted outline smoothed), and the silhouette
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_woven_shield'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128
v = im[..., :3].max(-1); sat = v - im[..., :3].min(-1)
# the face: what lies inside the iron rim is plank (brown: saturated, warm) or the painted chevron (blue-grey: blue over
# red); that mask, closed over the planks' ink lines, its largest part with its holes filled, opened a little so the
# rivets' notches do not show
r_, g_, b_ = im[..., 0], im[..., 1], im[..., 2]
paint = (((sat > 34) & (r_ > b_)) | ((b_ > r_ + 8) & (v > 60))) & (im[..., 3] > 128)
m = cv2.morphologyEx(paint.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8); m = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m2 = np.zeros_like(m); cv2.drawContours(m2, cs, -1, 1, -1)
m2 = cv2.morphologyEx(m2, cv2.MORPH_OPEN, np.ones((21, 21), np.uint8)); m2 = cv2.erode(m2, np.ones((5, 5), np.uint8))
cs, _ = cv2.findContours(m2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = cv2.approxPolyDP(max(cs, key=cv2.contourArea), 2.0, True); face = [[int(p[0][0]), int(p[0][1])] for p in c]
ys, xs = np.where(a); sil = T.region(im, [450, 500], lambda im: im[..., 3] > 128)
F = {'w': im.shape[1], 'h': im.shape[0], 'bands': [], 'regions': {'face': face, 'sil': sil}, 'lines': {}, 'points': {}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F)
xs = [p[0] for p in face]; ys = [p[1] for p in face]; print(len(face), min(xs), max(xs), min(ys), max(ys))
