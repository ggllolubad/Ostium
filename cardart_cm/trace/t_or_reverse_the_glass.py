# the armillary sphere (or_reverse_the_glass, patched copy): the outer ring of the sphere (the best-fit ellipse of the
# silhouette above the stand's neck, the axis rod opened away), its top and left points (where fists grip it), the
# stand's foot (lowest row's centre: where it stands)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_reverse_the_glass'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
wd = [(y, int(a[y].sum())) for y in range(500, 900)]; neck = min(wd, key=lambda t: t[1])[0]
sp = a.copy(); sp[neck - 40:] = 0
sp = cv2.morphologyEx(sp, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
cs, _ = cv2.findContours(sp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
(ex, ey), (ea, eb), ang = cv2.fitEllipse(c)
ring = [[round(ex + ea / 2 * np.cos(t) * np.cos(np.radians(ang)) - eb / 2 * np.sin(t) * np.sin(np.radians(ang)), 1), round(ey + ea / 2 * np.cos(t) * np.sin(np.radians(ang)) + eb / 2 * np.sin(t) * np.cos(np.radians(ang)), 1)] for t in np.linspace(0, 2 * np.pi, 72, endpoint=False)]
ys, xs = np.where(a); foot = [int(xs[ys >= ys.max() - 3].mean()), int(ys.max())]
top = min(ring, key=lambda p: p[1]); left = min(ring, key=lambda p: p[0])
F = {'w': W, 'h': H, 'bands': [], 'regions': {'ring': ring}, 'lines': {}, 'points': {'top': top, 'left': left, 'foot': foot, 'centre': [round(ex, 1), round(ey, 1)], 'neck': [int(W / 2), neck]}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], round(ea), round(eb), round(ang))
