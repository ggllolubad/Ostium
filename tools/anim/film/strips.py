"""One picture an effect out of a film of film.sh effects / foes: cut to where something happens, a frame in every `step`, as large as a picture can be looked at (2500 px across).
python3 tools/anim/film/strips.py <folder>/<name> [step=3] [cols=5] [only=part of a name] [size=1000,900 | box=x0,y0,x1,y1 | whole=1] [from=frame] [to=frame]      ->  <folder>/<name>/<nn>_<what>.png
from, to: counted from the effect's first frame (step=1 from=10 to=30: each picture round a blow)."""
import os, re, sys
import cv2
import numpy as np
base = sys.argv[1]; o = dict(a.split("=", 1) for a in sys.argv[2:]); step = int(o.get("step", 3)); cols = int(o.get("cols", 5)); part = o.get("only", "").lower()
rows = [(m[1], m[2], int(m[3]), int(m[4])) for m in (re.match(r"move (\S+) \| (.+?) \| (\d+) \| (\d+)", l) for l in open(base + ".log", errors="ignore")) if m]
os.makedirs(base, exist_ok=True); cap = cv2.VideoCapture(base + ".mp4"); f = -1; W = int(cap.get(3))
for i, (who, what, a, b) in enumerate(rows):
    if part and part not in what.lower(): continue
    a_, b_ = a + int(o.get("from", 0)), min(b, a + int(o["to"])) if "to" in o else b
    if f >= a: cap.release(); cap = cv2.VideoCapture(base + ".mp4"); f = -1
    im = []
    while f < b_:
        if f + 1 < a_: ok = cap.grab()
        else:
            ok, q = cap.read(); im.append(q) if ok else None
        f += 1
        if not ok: break
    if not im: continue
    if "box" in o: x0, y0, x1, y1 = [int(v) for v in o["box"].split(",")]
    elif o.get("whole"): x0, y0, x1, y1 = 150, 130, 1450, 860
    else:      # round where most of it happens: brighter, darker or otherwise coloured than at the start, for two frames at least
        s = [cv2.resize(q, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA).astype(np.int16) for q in im]
        d = np.sort(np.stack([np.abs(q - s[0]).max(2) for q in s]), 0)[-3 if len(s) > 3 else -1].astype(np.float32); d[:22] = 0; d[int(d.shape[0] * .84):] = 0; d[d < 30] = 0
        w, h = [int(v) for v in o.get("size", "1000,900").split(",")]; g = cv2.boxFilter(d, -1, (w // 8, h // 8), normalize=False, borderType=cv2.BORDER_CONSTANT); cy, cx = np.unravel_index(int(g.argmax()), g.shape)
        x0, y0 = max(0, min(W - w, int(cx) * 8 - w // 2)), max(0, int(cy) * 8 - h // 2); x1, y1 = x0 + w, y0 + h
    k = min(1.0, 2500 / cols / (x1 - x0)) if (x1 - x0) * cols > 2500 else min(2.0, 2500 / cols / (x1 - x0)); pic = []
    for j in range(0, len(im), step):
        q = cv2.resize(im[j][y0:y1, x0:x1], None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); cv2.putText(q, str(a_ + j - a), (5, 18), 0, .55, (0, 255, 255), 2); pic.append(q)
    while len(pic) % cols: pic.append(np.zeros_like(pic[0]))
    n = re.sub(r"[^A-Za-z0-9_+-]+", "_", what).strip("_"); out = f"{base}/{i:02d}_{who}_{n}{o.get('tag', '')}.png"
    cv2.imwrite(out, np.vstack([np.hstack(pic[q:q + cols]) for q in range(0, len(pic), cols)])); print(out, f"{x0},{y0},{x1},{y1}", "x%.2f" % k)
