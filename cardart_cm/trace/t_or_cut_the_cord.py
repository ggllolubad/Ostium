# spring shears (or_cut_the_cord, patched copy): the two cord-wrapped handles (brown wraps) as centre lines, the grip
# (the middle of both wraps: where a fist closes on them), the bow's top, each blade's root (where the steel leaves the
# wrap) and its tip (the blade's far extreme), and the crotch of the V between the open blades (where a thread is cut)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_cut_the_cord'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
r, gch, b = im[..., 0], im[..., 1], im[..., 2]
wrap = a & (r > 50) & (r - b > 30) & (r < 200) & (gch < 140)   # the brown cord (its lit turns; the dark gaps are closed below)
wrap = cv2.morphologyEx(wrap.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(wrap)
big = sorted([j for j in range(1, n) if st[j, 4] > 2000], key=lambda j: st[j, 0])[:2]
lines = {}; pts = {}
for nm, j in zip(['wL', 'wR'], big):
    ys, xs = np.where(lab == j); c = np.array([xs.mean(), ys.mean()]); X = np.stack([xs - c[0], ys - c[1]], 1); _, _, vt = np.linalg.svd(X, full_matrices=False); u = vt[0] * (1 if vt[0][1] > 0 else -1)
    t = X @ u; lines[nm] = [[float(c[0] + u[0] * t.min()), float(c[1] + u[1] * t.min())], [float(c[0] + u[0] * t.max()), float(c[1] + u[1] * t.max())]]
    pts[nm + '_mid'] = [float(c[0]), float(c[1])]
pts['grip'] = [(pts['wL_mid'][0] + pts['wR_mid'][0]) / 2, (pts['wL_mid'][1] + pts['wR_mid'][1]) / 2]
ys, xs = np.where(a); pts['bow'] = [float(xs[ys.argmin()]), float(ys.min())]
# blade tips: the extreme opaque pixel below-left (the left blade) and right (the right blade)
lo = ys > H * 0.5; i = np.argmax(ys * lo); pts['tipL'] = [float(xs[i]), float(ys[i])]
i = np.argmax(xs * lo + ys * 0.0); pts['tipR'] = [float(xs[i]), float(ys[i])]
pts['rootL'] = lines['wL'][1]; pts['rootR'] = lines['wR'][1]
# where a thread is cut: in the open V between the blades, on their bisector a little past their roots (0.22 of the way
# from the roots' middle to the tips' middle), checked to be background (between the blades)
mr = np.add(pts['rootL'], pts['rootR']) / 2; mt = np.add(pts['tipL'], pts['tipR']) / 2; cx = mr + (mt - mr) * 0.22
assert not a[int(cx[1]), int(cx[0])], 'cut point is on steel'
pts['cut'] = [float(cx[0]), float(cx[1])]
# the middle of the V (halfway out along the bisector), where the gap between the blades is wide: a thread drawn parting
# there shows on both sides of each blade
cv = mr + (mt - mr) * 0.5; assert not a[int(cv[1]), int(cv[0])], 'V middle is on steel'; pts['cutV'] = [float(cv[0]), float(cv[1])]
F = {'w': W, 'h': H, 'bands': [], 'regions': {}, 'lines': lines, 'points': pts}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F)
d = cv2.imread('or__' + id + '_dbg.jpg')
for k, q in pts.items(): cv2.circle(d, (int(q[0]), int(q[1])), 9, (0, 0, 255), 3); cv2.putText(d, k, (int(q[0]) + 10, int(q[1])), 0, 0.8, (0, 255, 255), 2)
cv2.imwrite('or__' + id + '_dbg.jpg', d); print(json.dumps(pts))
