"""Names the thing at a point of a picture: its number, kind, size and middle (to find a stray plate or square).
    python3 kit2/what.py <event id> "X,Y" ["X,Y" ...]        window and states as poke.py; EV_GONE=a,b for a later state"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); id_ = sys.argv[1]; f = os.path.join(H, '../places', id_ + '.json'); S_ = .5
v = json.load(open(f))['view'] if os.path.exists(f) else [300, 270, 540]; U = v[2] / 1000.; W = [v[0] - 800 * U, v[1] - 500 * U, v[0] + 800 * U, v[1] + 500 * U]; D = '/tmp/what'; os.makedirs(D, exist_ok=True)
subprocess.run(['g++', '-std=c++17', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-I' + H, '-o', f'{D}/{id_}.bin', id_ + '.cpp'], cwd=os.path.join(H, '../scenes'), check=True)
subprocess.run([f'{D}/{id_}.bin', id_, str(S_), *[str(round(q, 3)) for q in W]], cwd=D, env=dict(os.environ, EV_LIST='1'), check=True, stdout=subprocess.DEVNULL)
def rd(e, dt='<f4'): h = np.fromfile(f'{D}/{id_}.{e}', '<i4', 3); return np.memmap(f'{D}/{id_}.{e}', dt, 'r', 12, (h[1], h[0], h[2]))
g = rd('g'); O = rd('o')[..., 0]; L = {int(l.split()[0]): l.strip() for l in open(f'{D}/{id_}.ids')}; k = 1000. / g.shape[0]
for a in sys.argv[2:]:
    x, y = (int(float(q) / k) for q in a.split(',')); o = int(round(float(O[y, x]))); print(a, 'object', o, '| depth %.2f' % g[y, x, 0], '|', L.get(o, 'nothing'))
