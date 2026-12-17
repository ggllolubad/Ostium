# the black feather (or_wring_the_bird): the quill's point (the opaque pixel furthest along the feather's long axis at its
# pale lower end), the vane's far tip, the shaft as a centre line (the pale pixels of the rachis, fitted by a line), the
# place where the vane starts on the shaft (the first row, going up from the point, where the body is wider than 30 px),
# and the whole outline (for clipping a stain to the vane).
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_wring_the_bird'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128); H, W = a.shape
ys, xs = np.where(a); P = np.stack([xs, ys], 1).astype(float); m = P.mean(0); w_, V_ = np.linalg.eigh(np.cov((P - m).T)); ax = V_[:, -1]
if ax[1] < 0: ax = -ax                                         # ax points down the feather toward the quill
t = (P - m) @ ax; tip = P[np.argmax(t)]; far = P[np.argmin(t)]
pale = a & (im[..., 0] > 190) & (im[..., 1] > 180) & (im[..., 2] > 150); py, px = np.where(pale)
# the rachis: pale pixels, fitted along ax
Q = np.stack([px, py], 1).astype(float); n = np.array([-ax[1], ax[0]]); off = (Q - m) @ n; keep = np.abs(off - np.median(off)) < 25
q = Q[keep]; tt = (q - m) @ ax; o2 = np.polyfit(tt, (q - m) @ n, 2)
def onShaft(tv): return (m + ax * tv + n * np.polyval(o2, tv)).tolist()
# the vane's start: walking up from the tip, the first place the body is wider than 30 px across the axis
vs = None
for tv in np.arange(t.max(), t.min(), -4):
    band = np.abs(t - tv) < 2; w = ((P[band] - m) @ n); 
    if band.sum() and w.max() - w.min() > 30: vs = tv; break
c, _ = cv2.findContours(a.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
F = {'w': W, 'h': H, 'bands': [], 'regions': {'feather': [[float(p[0][0]), float(p[0][1])] for p in cv2.approxPolyDP(c, 2, True)]},
     'lines': {'shaft': [onShaft(tv) for tv in np.linspace(t.max(), t.min(), 12)]},
     'points': {'point': tip.tolist(), 'far': far.tolist(), 'vane0': onShaft(vs)}, 'ax': ax.tolist()}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], ax, t.max(), vs)
