"""run4.py <who 21..24>: one man of merchant4, all his pictures, into ../m4. Needs g++ and the repo (tools/art/events/kit2)."""
import os, subprocess as s, sys
H = os.path.dirname(os.path.abspath(__file__)); D = '/tmp/mk/'; os.makedirs(D, exist_ok=True); sys.path.insert(0, H); w = int(sys.argv[1]); only = sys.argv[2].split(',') if len(sys.argv) > 2 else None; q = float(os.environ.get('Q', 1))
from comp4 import *; from comp4 import cam as cam_; import comp4, math
from PIL import Image
OUT = H + '/../m4/'; os.makedirs(OUT, exist_ok=True); L = {21: (-.03, 1.06), 22: (-.01, 1.07), 23: (-.01, 1.09), 24: (-.02, 1.08)}[w]; N = {21: 'M', 22: 'N', 23: 'O', 24: 'P'}[w]
s.check_call(f'g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -DWHO={w} -I{H}/../../../../../tools/art/events/kit2 -o {D}s{w} {H}/s4.cpp 2>/dev/null', shell=True)
def march(cam, S, b, dw=0):
    n = f'm{w}_{cam}_{dw}'; e = dict(os.environ, CAM=str(cam), VT='1' if cam > 1 else '0', DW=str(dw), LX=str(L[0]), LY=str(L[1])); r = s.run([f'./s{w}', n, str(S), *map(str, b)], cwd=D, env=e, capture_output=True, text=True); print(r.stderr[-200:]); s.check_call([sys.executable, H + '/ink_full.py', n, n + '.png', str(S), str(b[0]), str(b[1])], cwd=D); ids = [l for l in r.stderr.split('\n') if l.startswith('ids')][0].split(); return n, int(ids[2]), int(ids[4])
def save(a, k): Image.fromarray(a).save(OUT + f'{N}_{k}.jpg', quality=93); print(N, k, a.shape, flush=True)
FB = (330, 10, 1270, 860) if w == 23 else (400, 10, 1200, 860); go = lambda k: only is None or k in only
if go('figure'): n, *_ = march(0, 1.2 * q, FB); save(comp(n, 0, 1.2 * q, *FB), 'figure')
if go('opening'): b = (480, 80, 1120, 960); n, *_ = march(1, .9 * q, b); save(np.clip(comp(n, 1, .9 * q, *b, LX=L[0], LY=L[1], veil=.25).astype(np.float32) * 1.45, 0, 255).astype(np.uint8), 'opening')
if go('hands'): b = (250, 180, 1350, 860); n, *_ = march(2, .8 * q, b); save(np.clip(comp(n, 2, .8 * q, *b, veil=.55).astype(np.float32) * 1.15, 0, 255).astype(np.uint8), 'hands')
if go('table'):   # seen from over the table, as in the game: him alone, for laying over the game's own table
    b = (150, 0, 1450, 520); n, t, sh = march(3, 1.2 * q, b); im = np.asarray(Image.open(D + n + '.png').convert('RGB')); h = np.fromfile(D + n + '.g', dtype='<i4', count=3); g = np.memmap(D + n + '.g', dtype='<f4', mode='r', offset=12, shape=(h[1], h[0], 23)); i = np.array(g[..., 4]); v, c = np.unique(i[int(h[1] * .8):], return_counts=True); sh = v[c.argmax()]; m = ((i > t + .5) & (np.abs(i - sh) > .5)).astype(np.float32); m = cv2.GaussianBlur(cv2.resize(m, im.shape[1::-1]), (0, 0), 1.1); m = np.clip(cv2.dilate(m, np.ones((3, 3))), 0, 1); Image.fromarray(np.dstack([im, (m * 255).astype(np.uint8)])).save(OUT + f'{N}_table.webp', quality=92); print('table', im.shape)
WR = {0: 'nave', 1: os.environ.get('R1', 'baths_pool'), 2: os.environ.get('R2', 'silence_tundra')}
for dw in (0, 1, 2):
    if go(f'w{dw}'): b = (440, 20, 1140, 520); n, *_ = march(0, .8 * q, b, dw); save(comp(n, 0, .8 * q, *b, world=WR[dw], dark=.8 if dw < 2 else .72), f'w{dw}')
