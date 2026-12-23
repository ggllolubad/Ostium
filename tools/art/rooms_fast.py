#!/usr/bin/env python3
"""rooms_fast.py <room> [march scale 2.6]: a room at game density (3.5) for half the rays. The facts are marched at 2.6, brought up to 3.5 point by point
(smooth inside one surface, never across an edge), and the pen draws at 3.5. Writes assets/art/rooms and data/rooms/<room>.json like rooms_render.py, without Chromium."""
import sys, os, json, subprocess as s, time, re
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = '/home/claude/ostium/'; SC = R + 'art/party/scenes/'; room = sys.argv[1]; ms = float(sys.argv[2]) if len(sys.argv) > 2 else 2.6; S = 3.5
T = os.environ.get('FT', '/home/claude/team/tmp/rooms_fast/') ; os.makedirs(T, exist_ok=True); b = T + room; crop = sys.argv[3:7]; t0 = time.time()
js = f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(SC + 'bg_' + room + '.js')})"
open(b + '.look.json', 'w').write(s.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])
s.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-w', '-o', b + '.bin', SC + 'room3/' + room + '.cpp'], check=True)
s.run([b + '.bin', b, str(ms), '012', *crop], check=True, stdout=s.DEVNULL); t1 = time.time()
def up(f):
    if not os.path.exists(f): return
    h = np.fromfile(f, '<i4', 3); w, hh, n = map(int, h); G = np.memmap(f, '<f4', 'r', 12, (hh, w, n))
    W, H = (round((float(crop[2]) - float(crop[0])) * S), round((float(crop[3]) - float(crop[1])) * S)) if crop else (round(1480 * S), round(480 * S))
    with open(f + '.n', 'wb') as o:
        np.array([W, H, n], '<i4').tofile(o)
        X = (np.arange(W) + .5) * w / W - .5; x0 = np.clip(np.floor(X).astype(int), 0, w - 2); fx = np.clip(X - x0, 0, 1).astype('f4')[None, :, None]; nx = np.clip(np.rint(X).astype(int), 0, w - 1)
        for y in range(0, H, 120):
            Y = (np.arange(y, min(H, y + 120)) + .5) * hh / H - .5; y0 = np.clip(np.floor(Y).astype(int), 0, hh - 2); fy = np.clip(Y - y0, 0, 1).astype('f4')[:, None, None]; ny = np.clip(np.rint(Y).astype(int), 0, hh - 1)
            a0, a1 = y0[0], y0[-1] + 2; C = np.array(G[a0:a1]); r = y0 - a0; A, B, D, E = C[r][:, x0], C[r][:, x0 + 1], C[r + 1][:, x0], C[r + 1][:, x0 + 1]; N = C[np.clip(ny - a0, 0, len(C) - 1)][:, nx]
            zs = np.stack([A[..., 0], B[..., 0], D[..., 0], E[..., 0]], -1); same = (A[..., 4] == B[..., 4]) & (A[..., 4] == D[..., 4]) & (A[..., 4] == E[..., 4]) & (zs.max(-1) - zs.min(-1) < .015 * zs.max(-1)) & ((A[..., 1:4] * E[..., 1:4]).sum(-1) > .8) & ((B[..., 1:4] * D[..., 1:4]).sum(-1) > .8)
            L = (A * (1 - fx) + B * fx) * (1 - fy) + (D * (1 - fx) + E * fx) * fy; L[..., 4] = N[..., 4]; np.where(same[..., None], L, N).astype('<f4').tofile(o)
    del G; os.replace(f + '.n', f)
env = dict(os.environ)
DST = R + 'assets/art/rooms/' if not crop else T
for g in '012':
    for e in 'gr': up(f'{b}.g{g}.{e}')
for g, l in zip('012', ('far', 'mid', 'fore')):
    for go in range(4):   # OpenCV 5's remap fails now and then for no reason of ours: the march took twenty minutes, so try the pen again
        if not s.run([sys.executable, SC + 'room3/ink.py', f'{b}.g{g}', f'{b}.i{g}.png', str(S), g, b + '.look.json', *crop[:2]], stdout=s.DEVNULL, env=env).returncode: break
    else: sys.exit('ink failed: ' + room)
    im = Image.open(f'{b}.i{g}.png'); im = im.convert('RGB' if l == 'far' else 'RGBA'); im.save(f'{DST}{room}_{l}.webp', quality=88, method=5)
for f in os.listdir(T):
    if f.startswith(room + '.') and not f.endswith('.webp'): os.remove(T + f)
if not crop:
    src = open(SC + f'bg_{room}.js').read(); m = re.search(r'boss: (\{[^}]*\})', src); boss = json.loads(re.sub(r"(\w+):", r'"\1":', m[1]).replace("'", '"')) if m else None
    p = R + f'data/rooms/{room}.json'; d = json.load(open(p)); 
    if boss: d['boss_stage'] = dict(d.get('boss_stage', {}), **boss)
    open(p, 'w').write(json.dumps(d, indent=1))
    s.run([sys.executable, R + 'tools/art/room_lights.py', room], check=True, cwd=R)
print(f'{room}: march {t1 - t0:.0f}s, rest {time.time() - t1:.0f}s')
