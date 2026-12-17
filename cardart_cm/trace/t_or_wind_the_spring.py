# the mainspring (or_wind_the_spring): a flat spiral of blue steel strip. Its arbor (the inner end of the spiral: the
# painted pixel nearest the silhouette's centre, the spiral turning round it) and its outer end (the stroke's free end:
# the painted pixel farthest from the arbor), with the strip's direction there (from the last few px of the stroke)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_wind_the_spring'; im = np.array(Image.open('/home/claude/ostium/build/emblem2/_objcut/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
from skimage.morphology import skeletonize
sk = skeletonize(a > 0).astype(np.uint8); nb = cv2.filter2D(sk, -1, np.ones((3, 3), np.float32)) * sk   # 2 = an end of the stroke
ey, ex = np.where(nb == 2); ys, xs = np.where(a); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
ends = sorted([[int(x), int(y)] for x, y in zip(ex, ey)], key=lambda p: np.hypot(p[0] - cx, p[1] - cy))
# the skeleton's edges are rough and leave spurs; the stroke's two real ends are the spur-free ones nearest the
# centre (the inner end, right of the centre) and the leftmost one (the free outer end, the outer turn ending at the left)
arbor = min([p for p in ends if p[0] > cx], key=lambda p: np.hypot(p[0] - cx, p[1] - cy)); outer = min(ends, key=lambda p: p[0])
sy, sx = np.where(sk); dd = np.hypot(sx - outer[0], sy - outer[1]); m = (dd > 15) & (dd < 45)
back = [float(sx[m].mean()), float(sy[m].mean())]; v = np.array(outer) - np.array(back); v = (v / np.linalg.norm(v)).round(3).tolist()
print('ends', ends)
wid = float(np.median([a[:, x].sum() for x in range(0, W, 50) if a[:, x].sum()]))
F = {'w': W, 'h': H, 'bands': [], 'regions': {}, 'lines': {}, 'points': {'arbor': arbor, 'outer': outer, 'centre': [round(cx, 1), round(cy, 1)]}, 'outdir': v}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], v)
