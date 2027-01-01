"""Chosen moments of an effects film, close, three in a row.  python3 tools/anim/film/spots.py <folder>/<name> <out.png> "part of the title@frame@x,y,w,h" ...      (title and frame counted as in <name>.log; w:h = 4:3)"""
import re, sys
import cv2
import numpy as np
base = sys.argv[1]; rows = {m[1]: int(m[2]) for m in re.finditer(r"move \S+ \| (.+?) \| (\d+)", open(base + ".log", errors="ignore").read())}
c = cv2.VideoCapture(base + ".mp4"); L = []
for a in sys.argv[3:]:
    n, f, box = a.split("@"); k = [r for r in rows if n.lower() in r.lower()][0]; c.set(cv2.CAP_PROP_POS_FRAMES, rows[k] + int(f)); q = c.read()[1]
    x, y, w, h = map(int, box.split(",")); q = cv2.resize(q[y:y + h, x:x + w], (640, 480), interpolation=cv2.INTER_AREA); cv2.putText(q, f"{n} {f}", (6, 18), 0, .6, (0, 255, 255), 2); L.append(q)
while len(L) % 3: L.append(np.zeros_like(L[0]))
cv2.imwrite(sys.argv[2], np.vstack([np.hstack(L[i:i + 3]) for i in range(0, len(L), 3)]))
