# python3 objmeta.py <objcut dir> : the shape of every cut-out object, for placing streams and contacts on it
# (rd/hy_objects.js): size, centroid, the extreme points left, right and top, and which side carries a spout or
# handle (the thinner far protrusion in the upper half). Writes <dir>/meta.json.
import sys, os, json
from PIL import Image
import numpy as np
d = sys.argv[1]; out = {}
for f in sorted(os.listdir(d)):
    if not f.endswith('.png'): continue
    a = np.asarray(Image.open(os.path.join(d, f)).getchannel('A')) > 40
    h, w = a.shape
    ys, xs = np.nonzero(a)
    if len(xs) == 0: continue
    cx, cy = float(xs.mean()), float(ys.mean())
    def ext(mask_rows, side):
        sub = a[mask_rows[0]:mask_rows[1]]; yy, xx = np.nonzero(sub)
        if len(xx) == 0: return None
        i = xx.argmin() if side == 'l' else xx.argmax()
        return [int(xx[i]), int(yy[i] + mask_rows[0])]
    up = (0, int(h * 0.6))
    L, Rr = ext(up, 'l'), ext(up, 'r')
    top = [int(xs[ys.argmin()]), int(ys.min())]
    # how thin is the shape near each upper extreme: a spout is a thin reach, a body edge is thick
    def thick(p):
        if p is None: return 999
        x0 = p[0]; col = a[:, max(0, x0 - 6):x0 + 7] if p[0] > cx else a[:, max(0, x0 - 6):x0 + 7]
        return int(col.any(axis=1).sum())
    tl, tr = thick(L), thick(Rr)
    reachL, reachR = cx - L[0] if L else 0, Rr[0] - cx if Rr else 0
    spout = 'r' if (tr < tl * 0.6 and reachR > reachL * 0.9) else 'l' if (tl < tr * 0.6 and reachL > reachR * 0.9) else None
    # the long axis (principal component) and which end is thinner: a blade leads with its thin end, a hammer
    # or axe with its thick one; ends are the outer 12% of the shape along the axis
    P = np.stack([xs - cx, ys - cy], 1).astype(float); ev, evec = np.linalg.eigh(np.cov(P.T)); ax = evec[:, -1]
    t = P @ ax; n = P @ np.array([-ax[1], ax[0]]); lo, hi = np.percentile(t, 2), np.percentile(t, 98)
    def width(sel): return float(np.percentile(n[sel], 95) - np.percentile(n[sel], 5)) if sel.sum() > 20 else 0.0
    wl, wh = width(t < lo + (hi - lo) * 0.12), width(t > hi - (hi - lo) * 0.12)
    axis = [round(float(ax[0]), 3), round(float(ax[1]), 3)]   # pointing toward the 'hi' end
    endHi = [round(cx + ax[0] * hi, 1), round(cy + ax[1] * hi, 1)]; endLo = [round(cx + ax[0] * lo, 1), round(cy + ax[1] * lo, 1)]
    out[f[:-4]] = dict(w=w, h=h, cx=round(cx, 1), cy=round(cy, 1), left=L, right=Rr, top=top, spout=spout, fill=round(float(a.mean()), 3),
                       axis=axis, endHi=endHi, endLo=endLo, thinHi=bool(wh < wl), elong=round(float(np.sqrt(ev[-1] / max(ev[0], 1e-6))), 2))
T = os.path.join(d, 'meta.tmp')
with open(T, 'w') as fh: json.dump(out, fh, indent=0)
os.replace(T, os.path.join(d, 'meta.json'))
print(len(out), 'objects;', sum(1 for v in out.values() if v['spout']), 'with a spout side')
