"""The yard into the game:  python3 art/abbey_mock/yard3d/bake.py <work dir> [scale 2.4] [samples 2]
Builds the scene, draws the whole round in strips, and writes assets/art/hub/ring/: yard_0.webp + yard_1.webp (the strip in two halves
with a few wrapped columns either side), yard_mask.png (each house in its colour, for the hover) and yard.json (the houses' plaque
points, the lamps, ways and keepers the living yard reads, the seven saints' heads). 2.4 is one panorama pixel to one pixel of a 4K screen
at the middle of the view. Needs g++, numpy, scipy, scikit-image, shapely, mapbox_earcut, pillow."""
import sys, os, json, math, subprocess, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../../..'); OUT = os.path.join(ROOT, 'assets/art/hub/ring')
PAL = {1: ('church', (255, 0, 0)), 3: ('sacristy', (0, 255, 0)), 4: ('chapter', (0, 0, 255)), 5: ('guesthouse', (255, 255, 0)), 6: ('infirmarium', (255, 0, 255)), 7: ('smithy', (0, 255, 255)), 8: ('almonry', (255, 128, 0)), 9: ('cellarium', (128, 0, 255)), 2: ('scriptorium', (0, 255, 128)), 10: ('gate', (128, 128, 128))}
def main(work, sc=2.4, ss=2):
    os.makedirs(work, exist_ok=True); ray = os.path.join(work, 'ray'); scene = os.path.join(work, 'yard.bin'); q = lambda *c: subprocess.run([*os.environ.get('QUEUE', '').split(), *map(str, c)], check=True)
    subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-pthread', os.path.join(HERE, 'ray.cpp'), '-o', ray], check=True)
    if '--keep' not in sys.argv: q(sys.executable, os.path.join(HERE, 'yard.py'), scene)
    fl = 760 * sc; W = round(2 * math.pi * fl); W += W % 2; H = int(1244.5 * sc); hz = 720.877 * sc; N = 12; cuts = [round(W * k / N) for k in range(N + 1)]; full = []
    for k in range(N):
        raw = os.path.join(work, f'strip_{k}.raw')
        if not ('--resume' in sys.argv and os.path.exists(raw)): q(ray, scene, raw + '.t', W, H, fl, hz, cuts[k], cuts[k + 1], 0, H, ss, 2); os.replace(raw + '.t', raw)
        full.append(np.fromfile(raw, np.uint8).reshape(H, cuts[k + 1] - cuts[k], 4)); print('strip', k, flush=True)
    a = np.concatenate(full, 1); rgb = a[..., :3]; Image.fromarray(rgb).save(os.path.join(work, 'yard.png')); half, pad = W // 2, 8
    for i, x0 in enumerate((0, half)): Image.fromarray(rgb[:, np.arange(x0 - pad, x0 + half + pad) % W]).save(os.path.join(OUT, f'yard_{i}.webp'), quality=93, method=6)
    mw, mh = 4776, 1244; ys = ((np.arange(mh) + .5) / mh * H).astype(int); xs = ((np.arange(mw) + .5) / mw * W).astype(int); ids = a[..., 3][ys][:, xs]; m = np.zeros((mh, mw, 3), np.uint8)
    for k, (_, c) in PAL.items(): m[ids == k] = c
    Image.fromarray(m).save(os.path.join(OUT, 'yard_mask.png'), optimize=True)
    info = json.load(open(scene + '.json')); lay = json.load(open(os.path.join(HERE, 'layout.json'))); life = lay['life']; life['keepers'] = list(lay['keepers'].values()); life['warm'] += [[round(v, 2) for v in w] for w in info['warm']]; at = lambda p: (math.atan2(p[0], p[2]), hz - fl * (p[1] - 2.4) / math.hypot(p[0], p[2]))
    meta = {'fl': fl, 'hz': hz, 'width': W, 'height': H, 'views': 16, 'split': {'half': half, 'pad': pad}, 'life': life, 'saints': [[round(v, 5) for v in at(p)] for p in info['saints']], 'buildings': {n: dict(zip(('az', 'v'), at(info['anchors'][n])), colour=list(c)) for n, c in PAL.values()}}
    json.dump(meta, open(os.path.join(OUT, 'yard.json'), 'w'), indent=1); print('wrote', W, 'x', H)
if __name__ == '__main__': v = [x for x in sys.argv[1:] if not x.startswith('--')]; main(v[0], float(v[1]) if len(v) > 1 else 2.4, int(v[2]) if len(v) > 2 else 2)
