# the brass dial (or_clock_face, patched copy): its outline as a circle fitted to the opaque body (centre, radius), and
# the radius of the numeral ring (the median distance from the centre of the dark numeral strokes between 0.55 and 0.85
# of the radius), so the empty seat of the missing numeral is drawn on that ring.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_clock_face'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
c, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); (cx, cy), r = cv2.minEnclosingCircle(max(c, key=cv2.contourArea))
v = im[..., :3].mean(2); ys, xs = np.where((v < 60) & (a > 0)); d = np.hypot(xs - cx, ys - cy); ring = d[(d > 0.55 * r) & (d < 0.85 * r)]
F = {'w': W, 'h': H, 'bands': [], 'regions': {}, 'lines': {}, 'points': {'c': [float(cx), float(cy)]}, 'r': float(r), 'ring': float(np.median(ring))}
json.dump(F, open('or__' + id + '.json', 'w')); print(F)
