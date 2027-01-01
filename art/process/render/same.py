#!/usr/bin/env python3
"""same.py <pictures drawn again> <shipped pictures> <out.jpg> <name> ...: is a piece drawn again the one that is in the game? (CLAUDE.md, "Before new work, the new chat checks")
   Prints for each name its size and how far the two are apart (mean and worst of 255, on a dark ground, after both went through webp), and lays them side by side with their difference x8.
   Apart by less than 2 in the mean is the same picture: webp and the sampling's noise make about 1."""
import io, os, sys
import numpy as np
from PIL import Image
a, b, out, names = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]


def rd(d, n, squeeze):
    f = next(os.path.join(d, n + e) for e in ('.png', '.webp', '.jpg') if os.path.exists(os.path.join(d, n + e))); im = Image.open(f).convert('RGBA')
    if squeeze and not f.endswith('.webp'): q = io.BytesIO(); im.save(q, 'webp', quality=92, method=6); im = Image.open(io.BytesIO(q.getvalue())).convert('RGBA')
    g = Image.new('RGBA', im.size, (40, 34, 30, 255)); g.alpha_composite(im); return np.asarray(g.convert('RGB'), np.float32)


R = []
for n in names:
    x, y = rd(a, n, True), rd(b, n, False)
    if x.shape != y.shape: print(f'{n}: NOT THE SAME SIZE {x.shape[1]}x{x.shape[0]} and {y.shape[1]}x{y.shape[0]}'); continue
    d = np.abs(x - y); print(f'{n}: {x.shape[1]}x{x.shape[0]}, apart {d.mean():.2f} in the mean, {np.percentile(d, 99.9):.0f} at worst', '' if d.mean() < 2 else '  <- LOOK')
    r = Image.fromarray(np.hstack([x, y, np.clip(d * 8, 0, 255)]).astype(np.uint8)); R.append(r.resize((1500, max(1, round(r.height * 1500 / r.width)))))
if R:
    s = Image.new('RGB', (1500, sum(r.height for r in R))); k = 0
    for r in R: s.paste(r, (0, k)); k += r.height
    s.save(out, quality=88); print(out)
