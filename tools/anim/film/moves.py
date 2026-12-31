"""Sheets out of a film of moves (film.sh foes): one row a move, so many frames across it.  python3 tools/anim/film/moves.py film.mp4 film.log out.png <cols> <scale> [foe] [x0,y0,x1,y1] [move part]"""
import re, sys
import cv2
import numpy as np
film, log, out, cols, sc = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), float(sys.argv[5])
foe = sys.argv[6] if len(sys.argv) > 6 and sys.argv[6] != "-" else ""
box = [int(v) for v in sys.argv[7].split(",")] if len(sys.argv) > 7 and sys.argv[7] != "-" else [0, 0, 1600, 1000]
part = sys.argv[8].lower() if len(sys.argv) > 8 else ""
rows = []
for l in open(log, errors="ignore"):
    m = re.match(r"move (\S+) \| (.+?) \| (\d+) \| (\d+)", l)
    if m and (not foe or m[1] == foe) and part in m[2].lower(): rows.append((m[1], m[2], int(m[3]), int(m[4])))
cap = cv2.VideoCapture(film); k_ = cap.get(3) / 1600; box = [int(v * k_) for v in box]; sc /= k_; n = int(cap.get(7)); sheet = []
want = {}
for i, (k, mv, a, b) in enumerate(rows):
    for j in range(cols): want.setdefault(min(n - 1, int(a + (b - a) * j / max(1, cols - 1))), []).append((i, j))
pics = {}
f = 0
last = max(want) if want else -1
while f <= last:
    ok = cap.grab()
    if not ok: break
    if f in want:
        im = cv2.resize(cap.retrieve()[1][box[1]:box[3], box[0]:box[2]], None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
        for i, j in want[f]:
            p = im.copy(); cv2.putText(p, f"{rows[i][1][:20]} {f}" if j == 0 else str(f), (3, 12), 0, .4, (0, 255, 255), 1); pics[i, j] = p
    f += 1
if not pics: sys.exit("no such move in the log")
z = np.zeros_like(next(iter(pics.values())))
cv2.imwrite(out, np.vstack([np.hstack([pics.get((i, j), z) for j in range(cols)]) for i in range(len(rows))]))
print(len(rows), "moves;", "; ".join(f"{r[1]} {(r[3] - r[2]) / 30:.1f}s" for r in rows))
