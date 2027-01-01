#!/usr/bin/env python3
"""rooms_fast.py <room> [march scale 2.6]: a room at game density (3.5) for half the rays. The facts are marched at 2.6 and the pen draws at 7 (room3/up.c
brings them up: smooth inside one surface, a smooth border between two), then the picture is brought down to 3.5: no stepped edges. Writes assets/art/rooms and data/rooms/<room>.json like rooms_render.py, without Chromium."""
import sys, os, json, subprocess as s, time, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from room_look import lk
Image.MAX_IMAGE_PIXELS = None
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + '/'; SC = R + 'art/party/scenes/'; room = sys.argv[1]; ms = float(sys.argv[2]) if len(sys.argv) > 2 else 2.6; S = 3.5
DEF = os.environ.get('RK3_DEF', '-DUNITE=1').split()   # the middle things and the near frame take the room's light (room3/unite.h)
T = os.environ.get('FT', '/home/claude/team/tmp/rooms_fast/') ; os.makedirs(T, exist_ok=True); b = T + room; crop = sys.argv[3:7]; t0 = time.time()
js = f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(SC + 'bg_' + room + '.js')})"
_lk = json.loads(s.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]); _wx = bool(_lk.get('streaks')); _lk['streaks'] = None; json.dump(_lk, open(b + '.look.json', 'w'))   # rain, snow, dust and sparks are not painted in: the game lets them fall (room_weather.py)
s.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-w', *DEF, '-I', SC + 'room3', '-o', b + '.bin', os.environ.get('RK3_SRC', SC + 'room3/' + room + '.cpp')], check=True)
s.run([b + '.bin', b, str(ms), '012', *crop], check=True, stdout=s.DEVNULL, env=dict(os.environ, RK3_LOOK=lk(json.load(open(b + '.look.json'))))); t1 = time.time()
env = dict(os.environ, INK_SS='2', INK_RS=str(ms))   # since 2026-12-23 the pen brings the facts up itself, tile by tile, at twice the scale: smooth edges
DST = R + 'assets/art/rooms/' if not crop else T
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
    s.run([sys.executable, R + 'tools/art/stage_light.py', room], cwd=R)   # the light where the fighters stand, measured in the same scene (10 s)
if not crop:
    if _wx:
        import hashlib; mk = R + 'tools/art/room_weather_done.json'; dn = json.load(open(mk)) if os.path.exists(mk) else {}; dn[room] = hashlib.md5(open(f'{DST}{room}_far.webp', 'rb').read()).hexdigest(); json.dump(dn, open(mk, 'w'), indent=0, sort_keys=True)
    if os.path.exists(R + f'data/rooms/{room}_move.json'): s.run([sys.executable, R + 'tools/art/room_move.py', room], cwd=R)   # what moves in it
print(f'{room}: march {t1 - t0:.0f}s, rest {time.time() - t1:.0f}s')
