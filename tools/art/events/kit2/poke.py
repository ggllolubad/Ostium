"""Finds what pokes through: a bit of one thing seen in the middle of another, with no step in depth between them (Cole, 2026-12-31: the physician's bag in his leg). Every event is checked with it before it counts as done.
    python3 kit2/poke.py <event id> [scale 1.6] [-- marks.jpg]        window and what is gone as in places/<id>.json (EV_GONE); prints each place in stage px, and draws them ringed"""
import json, os, subprocess, sys
import cv2, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); id_ = sys.argv[1]; out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else None; S_ = float(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2] != '--' else 1.6; f = os.path.join(H, '../places', id_ + '.json')
v = json.load(open(f))['view'] if os.path.exists(f) else [300, 270, 540]; U = v[2] / 1000.; W = [v[0] - 800 * U, v[1] - 500 * U, v[0] + 800 * U, v[1] + 500 * U]; D = '/tmp/poke'; os.makedirs(D, exist_ok=True)
KIND = 'PLAIN WOOD STONE ROCK IRON BRASS GOLD CLOTH LEATHER SKIN HAIR BONE SNOW ICE MUD WATER GLOW ROPE WAX STRAW PAPER VOID GLASS WEED'.split()
subprocess.run(['g++', '-std=c++17', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-I' + H, '-o', f'{D}/{id_}.bin', id_ + '.cpp'], cwd=os.path.join(H, '../scenes'), check=True)
subprocess.run([f'{D}/{id_}.bin', id_, str(S_), *[str(round(q, 3)) for q in W]], cwd=D, env=dict(os.environ, EV_LIST='1'), check=True, stdout=subprocess.DEVNULL)
def rd(e, dt='<f4'): h = np.fromfile(f'{D}/{id_}.{e}', '<i4', 3); return np.memmap(f'{D}/{id_}.{e}', dt, 'r', 12, (h[1], h[0], h[2]))
g = rd('g'); Z = np.array(g[..., 0]); O = np.array(rd('o')[..., 0]).round().astype(int); L = {int(q[0]): q for q in (l.split() for l in open(f'{D}/{id_}.ids'))}; k = 1000. / Z.shape[0]; G = {i: int(q[1]) for i, q in L.items()}
whole = {}; found = []
for o in np.unique(O):
    if o < 0 or L[o][2] in ('15', '16', '22', '21') or float(L[o][3]) > 1e4: continue
    n, lab, st, _ = cv2.connectedComponentsWithStats((O == o).astype(np.uint8), connectivity=8); tot = st[1:, 4].sum()
    for i in range(1, n):
        a = st[i, 4]
        if a < 10 or a > .30 * tot or a > 9000: continue                      # a stray bit of something larger
        x, y, w, h = st[i, :4]; sl = np.s_[max(0, y - 3):y + h + 3, max(0, x - 3):x + w + 3]; m = lab[sl] == i; ring = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~m; nb = O[sl][ring]; nb = nb[nb >= 0]
        if not len(nb): continue
        u, c = np.unique(nb, return_counts=True); j = u[c.argmax()]
        if c.max() < .80 * ring.sum() or G[j] == G[o] or L[j][2] in ('15', '22', '14', '12'): continue
        zi = Z[sl]; inn = cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) if a > 40 else m; d = np.median(np.abs(cv2.dilate(np.where(m, zi, 0).astype(np.float32), np.ones((3, 3), np.uint8))[ring] - zi[ring]))
        if d < .010: found.append((a, o, int(j), int((x + w / 2) * k), int((y + h / 2) * k), d))
found.sort(reverse=True); print(id_, len(found), 'places')
for a, o, j, x, y, d in found[:14]: print(f'   {a:5d} px at {x},{y}: thing {o} ({KIND[int(L[o][2])]}, ball {L[o][3]}) through thing {j} ({KIND[int(L[j][2])]}, ball {L[j][3]})')
if out:
    subprocess.run([sys.executable, H + '/ink.py', id_, id_ + '.png', str(S_), str(W[0]), str(W[1])], cwd=D, check=True, stdout=subprocess.DEVNULL); im = np.array(Image.open(f'{D}/{id_}.png').convert('RGB'))
    for a, o, j, x, y, d in found[:14]: cv2.circle(im, (int(x / k), int(y / k)), int(14 + np.sqrt(a)), (255, 60, 40), 2)
    Image.fromarray(im).save(out, quality=88)
[os.remove(f'{D}/{id_}.{e}') for e in ('g', 'r', 't', 'o', 'p', 's', 'bin') if os.path.exists(f'{D}/{id_}.{e}')]
