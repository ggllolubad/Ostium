"""The wandering merchant, drawn in two passes (man.h). man.py <view 0 figure|1 opening|2 over the table> <scale> x0 y0 x1 y1 <out prefix>
-> <out>_base.png (RGBA: him in the light of the room), <out>_light.png (what the light of his door does, white), <out>_glow.png (R the gap of the door, G behind the ribs, B in the hood)"""
import os, subprocess as s, sys
import numpy as np, cv2
H = os.path.dirname(os.path.abspath(__file__)); D = os.environ.get('MK_D', '/tmp/mk/'); os.makedirs(D, exist_ok=True)
def build(): b = D + 'man'; src = max(os.path.getmtime(os.path.join(H, f)) for f in os.listdir(H) if f.endswith(('.h', '.cpp'))); (os.path.exists(b) and os.path.getmtime(b) > src) or s.check_call(f'g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -I{H}/../events/kit2 -o {b} {H}/man.cpp', shell=True, stderr=s.DEVNULL)
def march(view, S, b, p, tag, **env):
    n = f'{tag}_{p}'; r = s.run([D + 'man', n, str(S), *map(str, b)], cwd=D, env=dict(os.environ, CAM=str(view), VT='1' if view == 2 else '0', PASS=str(p), **env), capture_output=True, text=True); L = [l for l in r.stderr.split('\n') if l.startswith('ids')][0].split(); ids = {L[i]: int(L[i + 1]) for i in range(1, len(L), 2)}
    s.check_call([sys.executable, H + '/ink_full.py', n, n + '.png', str(S), str(b[0]), str(b[1])], cwd=D, stdout=s.DEVNULL); im = cv2.imread(D + n + '.png')[..., ::-1]; q = np.fromfile(D + n + '.g', dtype='<i4', count=3); g = np.memmap(D + n + '.g', dtype='<f4', mode='r', offset=12, shape=(q[1], q[0], 23)); i = np.rint(np.array(g[..., 4])).astype(int) - 1; return im, i, ids, n
def soft(m, wh, r=1.0): return np.clip(cv2.GaussianBlur(cv2.resize(m.astype(np.float32), wh, interpolation=cv2.INTER_LINEAR), (0, 0), r), 0, 1)
def draw(view, S, b, out, **env):
    build(); tag = f'm{os.getpid()}_{view}'; im, i, ids, n0 = march(view, S, b, 0, tag, **env); wh = im.shape[1::-1]; a = soft(i > ids['table'], wh); g = np.dstack([soft(i == ids[k], wh, .8) for k in ('gap', 'ribs', 'hood')]); lt, *_, n1 = march(view, S, b, 1, tag, **env)
    cv2.imwrite(out + '_base.png', np.dstack([im[..., ::-1], (a * 255).astype(np.uint8)])); cv2.imwrite(out + '_light.png', lt[..., ::-1]); cv2.imwrite(out + '_glow.png', (g[..., ::-1] * 255).astype(np.uint8))
    for n in (n0, n1): [os.remove(D + n + e) for e in ('.g', '.r', '.t', '.png', '.look.json') if os.path.exists(D + n + e)]
if __name__ == '__main__': a = sys.argv[1:]; draw(int(a[0]), float(a[1]), tuple(map(float, a[2:6])), a[6])
