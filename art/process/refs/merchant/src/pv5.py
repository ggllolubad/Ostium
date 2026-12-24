"""draft of m5: puts the passes together in the colour of a world. pv5.py <prefix> <out.jpg> [hex]"""
import cv2, numpy as np, sys
p = sys.argv[1]; c = np.float32([int((sys.argv[3] if len(sys.argv) > 3 else 'a2e0c8')[i:i + 2], 16) for i in (4, 2, 0)]) / 255; R = lambda q: cv2.imread(p + q, -1).astype(np.float32) / 255; b, l, g = R('_base.png'), R('_light.png'), R('_glow.png'); im = b[..., :3] * b[..., 3:] + .10 * (1 - b[..., 3:]); im = 1 - (1 - im) * (1 - np.clip(l * c * 1.3, 0, 1)); hh, ww = g.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]
def ball(m, a=.8, lo=.12): q = m > .3; q.any() or 0; y, x = np.nonzero(q); cy, cx, sy, sx = (y.mean(), x.mean(), y.std() * 1.7, x.std() * 1.7) if len(y) else (0, 0, 1, 1); return lo + a * np.exp(-((xx - cx) / sx) ** 2 - ((yy - cy) / sy) ** 2)
for k, f in ((2, .9), (1, ball(g[..., 1])), (0, 0.0)): im = im * (1 - g[..., k:k + 1]) + g[..., k:k + 1] * c * (f if np.isscalar(f) else f[..., None])
cv2.imwrite(sys.argv[2], (np.clip(im, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
