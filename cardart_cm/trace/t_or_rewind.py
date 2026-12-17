# Winding Key: the brass key (or_rewind library cut-out). Traced: its outline; the bow's ring (the largest enclosed
# transparent hole: its centre and radius, and the ring's outer radius); the shaft's centre line (the thin opened part
# between the ring and the bit) as its two ends: 'neck' (where it leaves the ring) and 'tip' (the far end of the bit).
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_rewind'; im = np.array(Image.open('/home/claude/ostium/build/emblem2/_objcut/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
n, lab, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4)
holes = [j for j in range(1, n) if st[j, 0] > 0 and st[j, 1] > 0 and st[j, 0] + st[j, 2] < W and st[j, 1] + st[j, 3] < H]
print('holes', [(j, st[j].tolist()) for j in holes])
ring = max(holes, key=lambda j: st[j, 4]); ys, xs = np.where(lab == ring); c = [float(xs.mean()), float(ys.mean())]; ri = float(np.sqrt(st[ring, 4] / np.pi))
c0, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); c0 = max(c0, key=cv2.contourArea); ol = cv2.approxPolyDP(c0, 2, True)[:, 0, :].tolist()
# outer radius of the ring: the median distance of outline points near the ring
d = np.array([np.hypot(p[0] - c[0], p[1] - c[1]) for p in ol]); ro = float(np.percentile(d[d < ri * 2.2], 80))
# the far end of the key from the ring
# the shaft: the thin part (the mask less its opening with a 31 px kernel, outside the ring's outer circle); a line fit
# to it, its two ends where its pixels stop (neck at the ring, end at the bit)
op = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((31, 31), np.uint8)); thin = (a > 0) & (op == 0)
yy, xx = np.mgrid[0:H, 0:W]; thin &= np.hypot(xx - c[0], yy - c[1]) > ro + 6
n2, l2, s2, _ = cv2.connectedComponentsWithStats(thin.astype(np.uint8)); k = 1 + int(np.argmax(s2[1:, 4])); ys2, xs2 = np.where(l2 == k)
pts = np.stack([xs2, ys2], 1).astype(np.float32); vx, vy, x0, y0 = cv2.fitLine(pts, cv2.DIST_L2, 0, 0.01, 0.01).ravel()
tt = (pts[:, 0] - x0) * vx + (pts[:, 1] - y0) * vy; A = [float(x0 + vx * tt.min()), float(y0 + vy * tt.min())]; B = [float(x0 + vx * tt.max()), float(y0 + vy * tt.max())]
neck, far = (A, B) if np.hypot(A[0] - c[0], A[1] - c[1]) < np.hypot(B[0] - c[0], B[1] - c[1]) else (B, A)
F = {'w': W, 'h': H, 'bands': [], 'regions': {'key': ol}, 'lines': {'shaft': [neck, far]}, 'points': {'c': c, 'neck': neck, 'tip': far}, 'ri': ri, 'ro': ro}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(c, ri, ro, neck, far)
