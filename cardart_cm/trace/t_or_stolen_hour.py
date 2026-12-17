# the pocket watch (or_stolen_hour, patched copy): the case as a circle (fitted to the outer edge of the opaque body
# round the pale dial), the dial's centre, the crown and bow on top (the opaque body above the case), and the case's own
# outline without the chain (the circle plus the crown's box), for clipping the chain away.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_stolen_hour'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
dial = a & (r > 200) & (g > 190) & (b > 160)
dial = cv2.morphologyEx(dial.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); n, lab, st, cen = cv2.connectedComponentsWithStats(dial); j = 1 + int(np.argmax(st[1:, 4]))
c, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); (dx, dy), dr = cv2.minEnclosingCircle(max(c, key=cv2.contourArea))
# the case's outer edge: walk out from the dial's centre along rays to the last opaque pixel before the chain side
rs = []
for k in range(36):
    t = k / 36 * 2 * np.pi
    if -0.6 < np.sin(t) < 0.9 and np.cos(t) > 0.3: continue      # skip the right side where the chain leaves the case
    rr = dr
    while True:
        x, y = int(dx + np.cos(t) * (rr + 1)), int(dy + np.sin(t) * (rr + 1))
        if not (0 <= x < W and 0 <= y < H) or not a[y, x]: break
        rr += 1
    if np.sin(t) > -0.85: rs.append(rr)
cr = float(np.median(rs))
# the crown and bow: the opaque body above the case's top
top = a.copy(); top[int(dy - cr + 4):, :] = False; ys, xs = np.where(top); crown = [float(xs.min()), float(ys.min()), float(xs.max()), float(dy - cr + 6)]
F = {'w': W, 'h': H, 'bands': [], 'regions': {'case': [[float(dx + np.cos(t) * (cr + 2)), float(dy + np.sin(t) * (cr + 2))] for t in np.linspace(0, 2 * np.pi, 72, endpoint=False)],
     'crown': [[crown[0] - 2, crown[1] - 2], [crown[2] + 2, crown[1] - 2], [crown[2] + 2, crown[3] + 10], [crown[0] - 2, crown[3] + 10]]}, 'lines': {},
     'points': {'c': [float(dx), float(dy)], 'bow': [float((crown[0] + crown[2]) / 2), float(crown[1] + 6)]}, 'r': cr, 'dial': float(dr)}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], cr, dr, crown)
