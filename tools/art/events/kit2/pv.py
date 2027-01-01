"""A quick look at a whole event as a place: before, and after each choice, with the stage's measures along the edge and the boxes the words will lie in.
    python3 kit2/pv.py <event id> [width of one picture, 800] [parts to show, comma between; "all" = before] [out.jpg]
About 40 seconds a picture. x, y on the picture are stage px (1600 x 1000), what places/<id>.json speaks in."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); id_ = sys.argv[1]; WD = int(sys.argv[2]) if len(sys.argv) > 2 else 800; C = json.load(open(f'{H}/../places/{id_}.json')); cx, cy, h = C['view']; U = h / 1000.; S = WD / 1600. / U
want = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] else ['all'] + list(C['things']); out = sys.argv[4] if len(sys.argv) > 4 else f'/tmp/pv/{id_}.jpg'; D = f'/tmp/pv/{id_}'; os.makedirs(D, exist_ok=True)
r = subprocess.run(['g++', '-std=c++17', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-I' + H, '-o', f'{D}/bin', id_ + '.cpp'], cwd=os.path.join(H, '../scenes'), capture_output=True, text=True)
if r.returncode: print('\n'.join(l[:300] for l in r.stderr.split('\n') if 'error' in l)[:1500]); sys.exit(1)
a = [str(round(v, 4)) for v in (cx - 800 * U, cy - 500 * U, cx + 800 * U, cy + 500 * U)]; P = []; R = H + '/../../../../'; EV = next(e for e in json.load(open(R + 'data/run.json'))['events'] if e['id'] == id_)
F = lambda f, s: ImageFont.truetype(R + 'assets/fonts/' + f, max(6, int(s * WD / 1600.)))
def wrap(d, t, f, w):
    L = ['']
    for q in t.split(): L = L[:-1] + [(L[-1] + ' ' + q).strip()] if d.textlength(L[-1] + ' ' + q, f) < w else L + [q]
    return L
def words(I, n):
    d = ImageDraw.Draw(I); k = I.width / 1600.; X, Y = C['words']['head']['at']; w = C['words']['head']['w']; o = lambda x, y, s, f, c: d.text((x * k, y * k), s, c, f, 'ma', stroke_width=1, stroke_fill=(0, 0, 0))
    o(X, Y, EV['title'], F('IMFeENsc28P.ttf', 44), (232, 192, 112)); T = EV['text'] if n == 'all' else EV['options'][C['things'][n]]['after']; [o(X, Y + 58 + 31 * i, l, F('IMFeENit28P.ttf', 27), (235, 226, 208)) for i, l in enumerate(wrap(d, T, F('IMFeENit28P.ttf', 27), w * k))]
    if n == 'all':
        for q, j in C['things'].items(): x, y = C['words'][q]['at']; o(x, y, EV['options'][j]['label'].split(' (')[0], F('IMFeENsc28P.ttf', 35), (232, 192, 112))
    d.rectangle([0, 895 * k, 700 * k, 1000 * k], outline=(120, 60, 60)); d.rectangle([1368 * k, 930 * k, 1600 * k, 990 * k], outline=(120, 60, 60))
for n in want:
    env = dict(os.environ, EV_GONE='' if n == 'all' else n, OMP_NUM_THREADS=str(os.cpu_count())); subprocess.run([f'{D}/bin', n, str(S), *a], cwd=D, env=env, check=True, stdout=subprocess.DEVNULL); subprocess.run([sys.executable, H + '/ink.py', n, n + '.png', str(S), a[0], a[1]], cwd=D, env=env, check=True, stdout=subprocess.DEVNULL)
    [os.remove(f'{D}/{n}.{e}') for e in 'grtsf' if os.path.exists(f'{D}/{n}.{e}')]; I = Image.open(f'{D}/{n}.png').convert('RGB'); d = ImageDraw.Draw(I); k = I.width / 1600.
    for x in range(0, 1600, 100): d.line([x * k, 0, x * k, 6 if x % 200 else 12], fill=(255, 255, 0)); x % 200 or d.text((x * k + 2, 8), str(x), fill=(255, 255, 0))
    for y in range(0, 1000, 100): d.line([0, y * k, 6 if y % 200 else 12, y * k], fill=(255, 255, 0)); y % 200 or d.text((10, y * k - 5), str(y), fill=(255, 255, 0))
    if n == 'all':
        words(I, n)
    else: words(I, n); d.text((60, 14), 'after: ' + n, fill=(255, 120, 90)); w = C.get('won', [800, 760]); w = w.get(n, [800, 760]) if isinstance(w, dict) else w; d.ellipse([w[0] * k - 8, w[1] * k - 8, w[0] * k + 8, w[1] * k + 8], outline=(255, 90, 60))
    P.append(I)
c = 1 if len(P) == 1 else 2; w, hh = P[0].size; G = Image.new('RGB', (w * c + 4 * (c - 1), (hh + 4) * ((len(P) + c - 1) // c)))
for i, I in enumerate(P): G.paste(I, ((i % c) * (w + 4), (i // c) * (hh + 4)))
G.save(out, quality=92); print(out, G.size)
