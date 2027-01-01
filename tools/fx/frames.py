"""Frames of an effect's sheet side by side on grey, to look at.  python3 tools/fx/frames.py <out.png> <sheet>:<columns>:<rows>:<f,f,f...> ...      (sheet: a name in assets/fx or a path)"""
import os, sys, cv2, numpy as np
rows = []
for a in sys.argv[2:]:
    n, gx, gy, idx = a.split(":"); gx, gy = int(gx), int(gy); im = cv2.imread(n if os.path.exists(n) else f"assets/fx/{n}.png", -1); h, W = im.shape[:2]; cw, ch = W // gx, h // gy; out = []
    for i in map(int, idx.split(",")):
        c = im[(i // gx) * ch:(i // gx + 1) * ch, (i % gx) * cw:(i % gx + 1) * cw].astype(float); k = c[..., 3:] / 255; s = (c[..., 2] * .3 + c[..., 1] * .7)[..., None]
        q = np.ascontiguousarray((s * k + 40 * (1 - k)).repeat(3, 2).astype(np.uint8)); q = cv2.resize(q, (240, 240 * ch // cw), interpolation=cv2.INTER_AREA); cv2.putText(q, str(i), (4, 14), 0, .45, (0, 255, 255), 1); out.append(q)
    rows.append(np.hstack(out))
w = max(r.shape[1] for r in rows); cv2.imwrite(sys.argv[1], np.vstack([np.pad(r, ((0, 4), (0, w - r.shape[1]), (0, 0))) for r in rows]))
