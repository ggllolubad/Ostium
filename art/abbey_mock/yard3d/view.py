"""Look at pieces of the panorama:  view.py <scene.bin> <threads> <out.jpg> <az0> <az1> <el0> <el1> <px per radian> <samples> [<out2.jpg> ...]   (degrees)"""
import sys, subprocess, math, os, numpy as np
from PIL import Image
RAY = os.environ.get('RAY', '/home/claude/team/tmp/yard/ray')
v = sys.argv[3:]; jobs = []; args = []
for i in range(0, len(v), 7):
    out, a0, a1, e0, e1, fl, ss = v[i], *map(float, v[i + 1:i + 7]); W = round(2 * math.pi * fl); H = round(fl * 1244.5 / 760); hz = fl * 720.877 / 760; x0 = int(a0 / 360 * W); x1 = int(a1 / 360 * W); y0 = max(0, int(hz - fl * math.tan(math.radians(e1)))); y1 = min(H, int(hz - fl * math.tan(math.radians(e0))))
    if x0 < 0: x0 += W; x1 += W
    raw = out + f'.{os.getpid()}.raw'; jobs.append((out, raw, x1 - x0, y1 - y0)); args += [raw, W, H, fl, hz, x0, x1, y0, y1, int(ss), sys.argv[2]]
p = subprocess.Popen(['/home/claude/team/r', *([os.environ['LANE']] if os.environ.get('LANE') else []), RAY, sys.argv[1], *map(str, args)], stderr=subprocess.DEVNULL); p.wait()
for out, raw, w, h in jobs: a = np.fromfile(raw, np.uint8).reshape(h, w, 4); os.remove(raw); Image.fromarray(a[..., :3]).save(out, quality=92); print(out, w, h)
