# Clinker: the brass reservoir's mouth (the dark opening at its top, inside its inked rim), its foot line, measured from
# the cut-out's pixels: per column, the far rim = the silhouette's top plus the ink's thickness, the near rim = where the
# lit brass lip starts below the dark opening; an ellipse is fitted through both. Output trace/ey__el_brass_reservoir.json
import json, numpy as np, cv2, trace as T
id = 'el_brass_reservoir'; im = T.load(id); lum = im[..., :3].mean(axis=2); A = im[..., 3] > 200
# the mouth's span: the columns where the silhouette's top is the rim (within 40 px of its highest point)
tops = {x: np.where(A[:, x])[0].min() for x in range(150, 520) if A[:, x].any()}; t0 = min(tops.values())
span = [x for x, t in tops.items() if t < t0 + 40]; xl, xr = min(span), max(span); cx = (xl + xr) / 2
# its far rim: the top in the middle plus the ink; its near rim: the bright lip's top below the middle (lit side)
far = tops[int(cx)] + 10; y = far + 20; xm = int(cx - 30)
while y < far + 120 and lum[y, xm] < 120: y += 1
near = y; cy = (far + near) / 2; rx = (xr - xl) / 2 - 10; ry = (near - far) / 2
ell = [[round(cx + rx * np.cos(2 * np.pi * i / 48), 1), round(cy + ry * np.sin(2 * np.pi * i / 48), 1)] for i in range(48)]
pts = [[int(xl), int(t0)], [int(xr), int(t0)], [int(cx), int(far)], [int(xm), int(near)]]; ell = [[float(a), float(b)] for a, b in ell]
ys, xs = np.where(A); foot = [[int(x), int(ys[xs == x].max())] for x in range(160, 660, 12) if (xs == x).any()]
F = {'w': im.shape[1], 'h': im.shape[0], 'bands': [], 'regions': {'mouth_e': ell}, 'lines': {'foot': foot, 'rimpts': pts}}
json.dump(F, open('ey__' + id + '.json', 'w')); T.dbg('ey__' + id, im, F); print(ell[0], ell[12], ell[24], ell[36], foot[0], foot[-1])
