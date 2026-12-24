"""The wandering merchant, drawn in two passes (man.h). man.py <view 0 figure|1 opening|2 over the table> <scale> x0 y0 x1 y1 <out prefix>
-> <out>_base.png (RGBA: him in the light of the room), <out>_light.png (what the light of his door does, white), <out>_glow.png (R the gap of the door, G behind the ribs, B in the hood), <out>_front.png (R what lies before the table: hands and cuffs, G their shadow on it)"""
import os, subprocess as s, sys
import numpy as np, cv2
H = os.path.dirname(os.path.abspath(__file__)); D = os.environ.get('MK_D', '/tmp/mk/'); os.makedirs(D, exist_ok=True)
def build(): b = D + 'man'; src = max(os.path.getmtime(os.path.join(H, f)) for f in os.listdir(H) if f.endswith(('.h', '.cpp'))); (os.path.exists(b) and os.path.getmtime(b) > src) or s.check_call(f'g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -I{H}/../events/kit2 -o {b} {H}/man.cpp', shell=True, stderr=s.DEVNULL)
def march(view, S, b, p, tag, **env):
    n = f'{tag}_{p}'; r = s.run([D + 'man', n, str(S), *map(str, b)], cwd=D, env=dict(os.environ, CAM=str(view), VT='1' if view == 2 else '0', PASS=str(p), **env), capture_output=True, text=True); L = [l for l in r.stderr.split('\n') if l.startswith('ids')][0]; fr = [int(q) for q in L.split('|')[1].split()]; L = L.split('|')[0].split(); ids = {L[i]: int(L[i + 1]) for i in range(1, len(L), 2)}; ids['front'] = fr; ids['finger'] = [[float(q) for q in l.split()[1:]] for l in r.stderr.split('\n') if l.startswith('finger')]; ids['hang'] = [[float(q) for q in l.split()[1:]] for l in r.stderr.split('\n') if l.startswith('hang')]
    s.check_call([sys.executable, H + '/ink_full.py', n, n + '.png', str(S), str(b[0]), str(b[1])], cwd=D, stdout=s.DEVNULL); im = cv2.imread(D + n + '.png')[..., ::-1]; q = np.fromfile(D + n + '.g', dtype='<i4', count=3); g = np.memmap(D + n + '.g', dtype='<f4', mode='r', offset=12, shape=(q[1], q[0], 23)); i = np.rint(np.array(g[..., 4])).astype(int) - 1; return im, i, ids, n
def soft(m, wh, r=1.0): return np.clip(cv2.GaussianBlur(cv2.resize(m.astype(np.float32), wh, interpolation=cv2.INTER_LINEAR), (0, 0), r), 0, 1)
WORLDS = 'drowned rime foundry baths pits pyre spire fleet barrow silence coast hive sky mire garden'.split()      # the order of dress.h and shaders/merchant_man.gdshader
def dress(S, b, out, which=None):
    """what each world leaves on the frame of his door: <out>_<world>.png, <out>_<world>_light.png"""
    build()
    for k, w in enumerate(WORLDS):
        if which and w not in which: continue
        im, i, ids, n0 = march(0, S, b, 0, f'd{k}', DRESS=str(k)); m = soft((i >= ids['dress']) & (i < ids['dressend']), im.shape[1::-1]); lt, *_, n1 = march(0, S, b, 1, f'd{k}', DRESS=str(k)); cv2.imwrite(f'{out}_{w}.png', np.dstack([im[..., ::-1], (m * 255).astype(np.uint8)])); cv2.imwrite(f'{out}_{w}_light.png', lt[..., ::-1])
        for n in (n0, n1): [os.remove(D + n + e) for e in ('.g', '.r', '.t', '.png', '.look.json') if os.path.exists(D + n + e)]
def draw(view, S, b, out, **env):
    build(); tag = f'm{os.getpid()}_{view}'; im, i, ids, n0 = march(view, S, b, 0, tag, **env); wh = im.shape[1::-1]; a = soft(i > ids['table'], wh); g = np.dstack([soft(i == ids[k], wh, .8) for k in ('gap', 'ribs', 'hood')]); f = soft(np.isin(i, ids['front']), wh); assert all((i == q).any() for q in ids['front'][:1]), 'his hands are not in the front'; k = S; tb = soft((i >= 0) & (i <= ids['table']) | np.isin(i, ids['front']), wh, 2.0); sw = np.zeros(i.shape, np.float32)
    for a0, a1, hx, hy in ids['hang']: m = (i >= a0) & (i < a1); yy = (np.arange(i.shape[0]) / i.shape[0] * (b[3] - b[1]) + b[1] - hy)[:, None]; sw = np.maximum(sw, m * np.clip(yy / 30, 0, 1))
    sw = cv2.dilate(sw.astype(np.float32), np.ones((int(5 * S) | 1,) * 2)); sw = soft(sw, wh, 2.0 * S); sh = lambda dx, dy, r: cv2.GaussianBlur(np.roll(f, (int(dy * k), int(dx * k)), (0, 1)), (0, 0), r * k); shade = np.maximum(.66 * sh(4, 7, 5), .50 * sh(7, 26, 24)) if view == 2 else np.maximum(.66 * sh(2, 3, 3), .5 * sh(3, 7, 9)); shade = shade * tb; lt, *_, n1 = march(view, S, b, 1, tag, **env)
    cv2.imwrite(out + '_base.png', np.dstack([im[..., ::-1], (a * 255).astype(np.uint8)])); cv2.imwrite(out + '_front.png', (np.dstack([sw, shade, f]) * 255).astype(np.uint8)); cv2.imwrite(out + '_light.png', lt[..., ::-1]); cv2.imwrite(out + '_glow.png', (g[..., ::-1] * 255).astype(np.uint8))
    for n in (n0, n1): [os.remove(D + n + e) for e in ('.g', '.r', '.t', '.png', '.look.json') if os.path.exists(D + n + e)]
    return ids
OUT = os.path.join(H, '../../../assets/art/merchant/man'); TLIFT = 102      # over the table he is drawn at 50 degrees, the table at 62: his hands are brought to the same place
VIEWS = dict(fig=(0, (330, 60, 1270, 760), 125), table=(2, (150, -60, 1450, 560), -TLIFT)); DOOR = (680, 70, 1080, 400)
def final(what, S=1.2):
    """into assets/art/merchant/man: fig | table | dress. Rects are stage px; the openings' places are parts of the picture (middle, half size)"""
    import json; from PIL import Image
    os.makedirs(OUT, exist_ok=True); W = lambda a, n, q=90: Image.fromarray(a).save(os.path.join(OUT, n + '.webp'), quality=q, method=6)
    if what == 'dress':
        t = D + 'dress'; dress(S, DOOR, t); [W(cv2.cvtColor(cv2.imread(f'{t}_{w}.png', -1), cv2.COLOR_BGRA2RGBA), f'dress_{w}') or W((cv2.imread(f'{t}_{w}_light.png')[..., ::-1] * .5).astype(np.uint8), f'dress_{w}_l', 84) for w in WORLDS]; J = dict(rect=[DOOR[0], DOOR[1] + 125, DOOR[2] - DOOR[0], DOOR[3] - DOOR[1]])
    else:
        v, b, dy = VIEWS[what]; t = D + what; ids = draw(v, S, b, t); W(cv2.cvtColor(cv2.imread(t + '_base.png', -1), cv2.COLOR_BGRA2RGBA), what); W(cv2.imread(t + '_light.png')[..., ::-1], what + '_l', 86); g = cv2.imread(t + '_glow.png')[..., ::-1]; f = cv2.imread(t + '_front.png')[..., ::-1]; W(np.ascontiguousarray(g), what + '_g', 92); W(np.ascontiguousarray(f), what + '_f', 92); J = dict(rect=[b[0], b[1] + dy, b[2] - b[0], b[3] - b[1]], fingers=[[round((q - b[k % 2]) / (b[2 + k % 2] - b[k % 2]), 5) for k, q in enumerate(f)] for f in ids['finger']]); hh, ww = g.shape[:2]
        for k, n in enumerate(('gap', 'ribs', 'hood')): y, x = np.nonzero(g[..., k] > 90); J[n] = [round(float(q), 4) for q in ((x.min() + x.max()) / 2 / ww, (y.min() + y.max()) / 2 / hh, (x.max() - x.min()) / 2 / ww, (y.max() - y.min()) / 2 / hh)] if len(x) > 60 else [0.5, -1.0, 0.1, 0.1]
    json.dump(J, open(os.path.join(OUT, what + '.json'), 'w')); print(what, J)
if __name__ == '__main__' and sys.argv[1] == 'final': final(sys.argv[2])
if __name__ == '__main__' and sys.argv[1] != 'final': a = sys.argv[1:]; dress(float(a[1]), tuple(map(float, a[2:6])), a[6], a[7:]) if a[0] == 'dress' else draw(int(a[0]), float(a[1]), tuple(map(float, a[2:6])), a[6])
