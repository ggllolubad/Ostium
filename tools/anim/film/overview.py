"""Many effects on one picture, for a first look: a row each, eight moments of it.  python3 tools/anim/film/overview.py <folder>/<name> [box=x0,y0,x1,y1] [at=3,8,13,18,24,31,40,52] [only=part] [w=320]  ->  <folder>/<name>_1.png ..."""
import re, sys
import cv2
import numpy as np
base = sys.argv[1]; o = dict(a.split("=", 1) for a in sys.argv[2:]); at = [int(v) for v in o.get("at", "3,8,13,18,24,31,40,52").split(",")]; W = int(o.get("w", 320))
rows = [(m[1], int(m[2]), int(m[3])) for m in re.finditer(r"move \S+ \| (.+?) \| (\d+) \| (\d+)", open(base + ".log", errors="ignore").read()) if o.get("only", "").lower() in m[1].lower()]
x0, y0, x1, y1 = [int(v) for v in o.get("box", "0,0,1600,1000").split(",")]; want = {}
for i, (n, a, b) in enumerate(rows):
    for j, k in enumerate(at):
        want.setdefault(min(a + k, b - 1), []).append((i, j))
c = cv2.VideoCapture(base + ".mp4"); im = {}; f = 0
while want and f <= max(want):
    if not c.grab(): break
    if f in want:
        q0 = c.retrieve()[1][y0:y1, x0:x1]; q0 = cv2.resize(q0, (W, int(W * (y1 - y0) / (x1 - x0))), interpolation=cv2.INTER_AREA)
        for i, j in want[f]: q = q0.copy(); cv2.putText(q, rows[i][0] if j == 0 else str(f - rows[i][1]), (4, 14), 0, .45, (0, 255, 255), 1); im[i, j] = q
    f += 1
z = np.zeros_like(next(iter(im.values())))
for p in range(0, len(rows), 8):
    out = f"{base}_{p // 8 + 1}.png"; cv2.imwrite(out, np.vstack([np.hstack([im.get((i, j), z) for j in range(len(at))]) for i in range(p, min(len(rows), p + 8))])); print(out)
