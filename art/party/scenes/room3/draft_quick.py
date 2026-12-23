#!/usr/bin/env python3
"""q.py <room> [--scale .6] [--groups 01,2] [--crop x0 y0 x1 y1] [--relook] [--cell .14] [--tag t]: a draft through the quick lane, in steps under 60 s. Crop pictures go to <room>_<tag>.png"""
import sys, os, subprocess as s, json, time
from PIL import Image
A = sys.argv[1:]
def opt(n, k, d):
    if n not in A: return d
    i = A.index(n); v = A[i+1:i+1+k]; del A[i:i+1+k]; return v if k > 1 else v[0] if k else True
scale, groups, crop, relook, cell, tag, wide = opt('--scale',1,'.6'), opt('--groups',1,'01,2'), opt('--crop',4,[]), opt('--relook',0,False), opt('--cell',1,'.11'), opt('--tag',1,''), opt('--slow',0,False)
R = '/home/claude/ostium/art/party/scenes/'; T = os.environ.get('ROOM_TMP', '/home/claude/team/tmp/rooms/') + '/'; os.makedirs(T, exist_ok=True); room = A[0]; b = T + room + ('_' + tag if tag else ''); Q = ['/home/claude/team/r'] + ([] if wide else ['--quick'])
def run(*c, **k):
    r = s.run([*Q, *c], capture_output=True, text=True, **k)
    if r.returncode: print('FAILED', c[0], c[-1], (r.stderr or r.stdout)[-1500:]); sys.exit(1)
    return r.stdout
t = time.time(); env = dict(os.environ, OMP_NUM_THREADS='1')
js = f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(R + 'bg_' + room + '.js')})"
open(b + '.look.json', 'w').write(s.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])
bn = T + room + cell + '.bin'; src = R + 'room3/' + room + '.cpp'; deps = [src] + [R + 'room3/' + f for f in ('main.h', 'march.h', 'cold.h', 'stone.h', 'surf.h', 'things.h', 'brine_things.h')]
if not relook and (not os.path.exists(bn) or os.path.getmtime(bn) < max(map(os.path.getmtime, deps))): run('g++', '-O2', '-march=native', '-ffast-math', '-fopenmp', '-w', f'-DGCELL={cell}f', '-o', bn, src)
env['RK3_GRID'] = bn[:-4] + '.grid'
if not relook:
    if not os.path.exists(env['RK3_GRID']) or os.path.getmtime(env['RK3_GRID']) < os.path.getmtime(bn): run('bash', '-c', f"rm -f {env['RK3_GRID']}; {bn} x 1 b", env=env)
    import numpy as np
    from concurrent.futures import ThreadPoolExecutor
    x0, y0, x1, y1 = map(float, crop) if crop else (0, 0, 1480, 480); n = max(1, round((x1 - x0) * (y1 - y0) * float(scale) ** 2 / 45000 + .3)); q = 1 / float(scale) if float(scale) < .5 else 2; w = (x1 - x0) / n; xs = [x0 + round(w * i / 20) * 20 for i in range(n)] + [x1]
    def tile(i): run(bn, f'{b}.t{i}', scale, groups.replace(',', ''), xs[i], y0, xs[i + 1], y1, env=env) if 0 else s_run(i)
    def s_run(i): run(bn, f'{b}.t{i}', scale, groups.replace(',', ''), str(xs[i]), str(y0), str(xs[i + 1]), str(y1), env=env)
    with ThreadPoolExecutor(2) as ex: list(ex.map(tile, range(n)))
    for g in groups.replace(',', ''):
        for e in ('g', 'r', 's', 'v'):
            f = [f'{b}.t{i}.g{g}.{e}' for i in range(n)]
            if not os.path.exists(f[0]): continue
            P = []
            for x in f: h = np.fromfile(x, '<i4', 3); P.append(np.fromfile(x, '<f4', offset=12).reshape(h[1], h[0], h[2])); os.remove(x)
            M = np.concatenate(P, 1)
            with open(f'{b}.g{g}.{e}', 'wb') as o: np.array([M.shape[1], M.shape[0], M.shape[2]], '<i4').tofile(o); M.tofile(o)
    t1 = time.time()
gs = groups.replace(',', '')
run('bash', '-c', ' && '.join(f"python3 {R}room3/ink.py {b}.g{g} {b}.i{g}.png {scale} {g} {b}.look.json {' '.join(crop[:2])}" for g in gs), env=env)
im = Image.open(b + '.i0.png').convert('RGBA')
for g in '12':
    if os.path.exists(f'{b}.i{g}.png'):
        o = Image.open(f'{b}.i{g}.png').convert('RGBA')
        if o.size == im.size: im.alpha_composite(o)
im.convert('RGB').save(b + '.png'); print(b + '.png', im.size, f'{time.time() - t:.0f}s')
