"""The places a company camps in (scripts/camp_view.gd): fight rooms of every world seen by someone who sits at the fire, drawn from the rooms' own scenes with a fire on their ground as a lamp (art/party/scenes/camp).
    python3 tools/art/camp_rooms.py [--draft] [--rays 1.0] [--px 2.0] [--out dir] <room> ...        'all': every place named in art/party/scenes/camp/places.json
Writes assets/art/camp/<room>/ground.webp (the stage's x -400..2000, y -125..1210 with the fire's foot at 800, 440), fire.png (small: red = how much of a place's light is left when the fire is at half) and
place.json {amb: the room's own light on a white card before the fire, without it; ground: height; rect}. What differs from room to room stands in places.json. A room that is changed must be drawn again here too."""
import glob, json, os, re, subprocess, sys, tempfile, time, zlib
import cv2, numpy as np
ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spoils_floors as F
R, S3 = F.R, F.S3; CH = os.path.join(R, 'art/party/scenes/camp'); A = ARGS; opt = lambda k, d: (A.pop(A.index(k) + 1), A.remove(k))[0] if k in A else d
DRAFT = '--draft' in A; A = [a for a in A if a != '--draft']; RAYS = float(opt('--rays', .34 if DRAFT else 1.15)); PX = float(opt('--px', .5 if DRAFT else 2.0)); OUT = opt('--out', os.path.join(R, 'assets/art/camp'))
PL = json.load(open(os.path.join(CH, 'places.json'))); UP = 105; CROP = [-400, -125 + UP, 2000, 1210 + UP]


def engine():
    m = F.engine(); return m.replace('fl_props(p).d', '99.f').replace('fl_props(o + d * t).d', '99.f').replace('t += clampf(h * .20f, .009f, .16f + t * .03f);', 't += clampf(h * .4f, .02f, .22f + t * .04f);')


def look(room, c):
    js = f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(os.path.abspath(os.path.join(S3, '..', f'bg_{room}.js')))})"
    L = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]); n = c.get('night', .55)      # evening: the room's own light down, the fire's not
    L.update(vig=0.0, sunk=L.get('sunk', 1.5) * n, fillk=L.get('fillk', .2) * n, ambk=L.get('ambk', .42) * n ** .7, shaftk=L.get('shaftk', 2.6) * n * .6, volk=L.get('volk', 1) * .5); L.update(c.get('look', {})); return L


def draw(room, W):
    c = PL.get(room, {}); f = lambda v: f'{float(v)}f'; b = os.path.join(W, 'c'); x, z = c.get('at', F.conf(room).get('at', [.1, 5.62]))
    s = open(os.path.join(S3, room + '.cpp')).read()
    if c.get('floor'): c = dict(c, cut=c.get('cut', []) + F.conf(room).get('cut', []), add=c.get('add', []) + F.conf(room).get('add', []))      # what the floors after a fight mended in this room
    for cut in c.get('cut', []): assert cut in s, room + ': cuts what is not there: ' + cut; s = s.replace(cut, '')
    for old, new in c.get('add', []): assert old in s, room + ': adds to what is not there: ' + old; s = s.replace(old, new, 1)
    s, k = re.subn(r'static const Lamp LAMPS\[\] = \{', 'static Lamp LAMPS[] = {\n  {{%.2ff, .46f, %.2ff}, {1.f, .60f, .28f}, 7.5f, 9.f, 1},' % (x, z), s); assert k == 1, room + ': no lamps to add to'
    s, k = re.subn(r'#define NLAMP (\d+)', lambda m: '#define NLAMP %d' % (int(m[1]) + 1), s); assert k == 1
    s = re.sub(r'\bmap\(', 'room_map(', s).replace('static void surf(Sf &s)', 'static void room_surf(Sf &s)').replace('#include "main.h"', '')
    open(os.path.join(W, 'eng.h'), 'w').write(engine())
    for h in glob.glob(os.path.join(S3, '*.h')):
        t = open(h).read()
        for n, old, new in F.NEAR:
            if n == os.path.basename(h) and (n == 'cold.h' or c.get('floor')): t = t.replace(old, new, 1)
        for n, old, new in c.get('heads', []):
            if n == os.path.basename(h): assert old in t, n + ' has changed: ' + old; t = t.replace(old, new, 1)
        open(os.path.join(W, os.path.basename(h)), 'w').write(t)
    env = dict(os.environ); env.setdefault('OMP_NUM_THREADS', '2'); lk = look(room, c); ims = {}; fire = c.get('fire', 5.0)
    # MIDRECT is where the middle layer lies in the fight's picture; from the fire it lies elsewhere, and things were cut off along that rectangle or missing
    for name, light, fr, rays, px in (('pic', 0, fire, RAYS, PX), ('full', 1, fire, .16, .25), ('half', 1, fire * .5, .16, .25), ('none', 1, 0, .16, .25)):
        v = dict(MYCELL='.12f' if DRAFT or light else '.08f', LIGHT=light, FX=f(x), FZ=f(z)); v.update({k.upper(): (c[k] if k == 'clear' else f(c[k])) for k in ('soot', 'clear', 'clearh', 'gloss_', 'loam') if k in c}); o = f'{b}{light}'
        if not os.path.exists(o + '.bin'):
            V = '#undef MIDRECT\n' + ''.join(f'#undef {k}\n#define {k} {q}\n' for k, q in v.items())
            open(o + '.cpp', 'w').write('#include <map>\n#include <vector>\n#include <algorithm>\n#include <cstring>\n#include <cstdlib>\n#include <cstdio>\n' + s + '\n' + V + f'\n#ifdef SKY_ID\n#define SKYNO SKY_ID\n#else\n#define SKYNO -7\n#endif\n#include "camp.h"\n#include "eng.h"\n')
            subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-w', '-I', W, '-I', CH, '-I', S3, '-o', o + '.bin', o + '.cpp'], check=True)
        e = dict(env, RK3_GRID=os.path.join(W, f'grid{light}'), FIRE=str(fr)); e.update({'FLY': str(c['fly'])} if 'fly' in c else {}); r = subprocess.run([o + '.bin', o, str(rays), '01', *map(str, CROP)], check=True, env=e, capture_output=True, text=True)
        if name == 'pic': gr = [float(q) for q in re.findall(r'-?[\d.]+', re.search(r'ground .*', r.stdout)[0])]
        L = dict(lk) if not light else dict(lk, shaftk=0, hatch=[2.3, 0], smooth=1.0, edge=0, line=[0, 0]); json.dump(L, open(o + '.json', 'w')); im = None
        for g in '01':
            q = f'{o}.i{g}.png'; subprocess.run([sys.executable, os.path.join(S3, 'ink.py'), f'{o}.g{g}', q, str(px), g, o + '.json', *map(str, CROP[:2])], check=True, env=dict(e, INK_SS='1' if light or DRAFT else '2', INK_RS=str(rays)), stdout=subprocess.DEVNULL)
            a = cv2.imread(q, cv2.IMREAD_UNCHANGED); im = a if im is None else np.where(a[..., 3:] > 0, a[..., :3] * (a[..., 3:] / 255.) + im * (1 - a[..., 3:] / 255.), im) if a.shape == im.shape[:2] + (4,) else im
        ims[name] = im[..., :3].astype(np.float32)
    return ims, gr, c


def finish(ims, c):
    """the corners go dark, as far from the fire as they are; the fire's share as a small picture"""
    im = ims['pic']; h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = CROP[0] + x / w * 2400; y = CROP[1] - UP + y / h * (CROP[3] - CROP[1])
    d = np.hypot((x - 800) / 1000, (y - 420) / 640); n = c.get('fall', .55); im = im * (1 - n * np.clip((d - .45) / .9, 0, 1) ** 1.2)[..., None]
    g = lambda n: cv2.GaussianBlur(ims[n], (0, 0), 5).mean(-1) + 2; q = np.clip(g('half') / g('full'), .4, 1)
    H, W = ims['none'].shape[:2]; a = ims['none'][int(H * .45):int(H * .80), int(W * .22):int(W * .78)].reshape(-1, 3).mean(0)[::-1] / 49.
    return np.clip(im, 0, 255).astype(np.uint8), cv2.resize(q, (480, 267), interpolation=cv2.INTER_AREA), [round(float(v), 3) for v in a]


if __name__ == '__main__':
    for room in (list(PL) if A == ['all'] else A):
        t = time.time(); D = os.path.join(OUT, room); os.makedirs(D, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as W:
            try: ims, gr, c = draw(room, W)
            except Exception as e:
                print(room, 'FAILED', str(e)[-300:], (getattr(e, 'stderr', '') or '')[-600:], flush=True); continue
        im, q, amb = finish(ims, c); cv2.imwrite(os.path.join(D, 'ground.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 88]); cv2.imwrite(os.path.join(D, 'fire.png'), (q * 255).astype(np.uint8))
        json.dump(dict(amb=amb, ground=gr, rect=[-400, -125, 2400, 1335]), open(os.path.join(D, 'place.json'), 'w')); print(room, im.shape, 'amb', amb, 'ground', gr, round(time.time() - t), 's', flush=True)
