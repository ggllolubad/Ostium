"""Builds things without drawing them: parts, faces, size, whether they stand on y = 0, and every error (2026-12-23).
    python3 tools/art/items3d/check.py [ids or prefixes with *]      nothing named: all, about a minute. Do this before you queue a drawing."""
import os, sys, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, shoot, kit, rulers
want, bad = sys.argv[1:] or ['*'], 0
for i in [k for k in kit.MODELS if any(k == q or (q.endswith('*') and k.startswith(q[:-1])) for q in want)]:
    t = time.time()
    try:
        b = shoot.parts(i)[1]; V = np.concatenate([p[0].V for p in b.parts]); lo = V[:, 1].min(); ok = np.isfinite(V).all(); bad += not ok
        print(f'{i:28s} {len(b.parts):3d} parts {sum(len(p[0].F) for p in b.parts):7d} faces  size {np.ptp(V, axis=0).round(3)}  floor {lo:.4f} {time.time() - t:.1f}s', '' if ok else 'NAN', '<<<' if abs(lo) > .003 else '', flush=True)
    except Exception: bad += 1; print('FAIL', i, traceback.format_exc()[-600:], flush=True)
print('bad', bad); sys.exit(bad > 0)
