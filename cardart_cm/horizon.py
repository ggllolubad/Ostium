#!/usr/bin/env python3
# horizon.py [files...]: cards whose art has a hard horizontal floor edge: a row where the brightness steps by more
# than 14 levels, the same way, across at least 45% of the width (a ruled horizon). Prints card, row y, share.
import sys, glob, os
import numpy as np
from PIL import Image
fs = sys.argv[1:] or glob.glob('/home/claude/ostium/assets/art/cards/*.jpg')
for p in sorted(fs):
    a = np.asarray(Image.open(p).convert('L').resize((560, 306)), dtype=np.float32)
    a = (a[:, :-2] + a[:, 1:-1] + a[:, 2:]) / 3   # a little horizontal smoothing
    d = a[3:, :] - a[:-3, :]                          # step over 3 rows
    best = (0, 0)
    for y in range(40, d.shape[0] - 8):
        up = (d[y] > 14).mean(); dn = (d[y] < -14).mean(); s = max(up, dn)
        if s > best[0]: best = (s, y + 1)
    if best[0] >= 0.45: print(f'{os.path.basename(p)[:-4]}\t{best[1]}\t{best[0]:.2f}')
