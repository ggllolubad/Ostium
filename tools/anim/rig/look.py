"""A sheet of the rig's pictures: python3 tools/anim/rig/look.py /tmp/ostium_rig/<room> x0 y0 x1 y1 <scale> <columns> out.png <picture> <picture> ...      (the painting's units, 1480 x 624)"""
import sys, cv2, numpy as np
d, x0, y0, x1, y1, sc, cols, out = sys.argv[1], *map(float, sys.argv[2:7]), int(sys.argv[7]), sys.argv[8]; t = []
for i in map(int, sys.argv[9:]):
    im = cv2.imread(f"{d}/{i:03d}.jpg")[int(y0):int(y1), int(x0):int(x1)]; im = cv2.resize(im, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC); cv2.putText(im, str(i), (4, 16), 0, .5, (0, 255, 255), 1); t.append(im)
while len(t) % cols: t.append(t[0] * 0)
cv2.imwrite(out, np.vstack([np.hstack(t[i:i + cols]) for i in range(0, len(t), cols)]))
