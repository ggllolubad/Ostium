"""The floors of the fight rooms as seen after a fight (scripts/spoils_view.gd): every room3 room has its own, from its own scene, by a second camera that looks down (art/party/scenes/floors).
    python3 tools/art/spoils_floors.py --spots <room> ...      where that room's floor is flattest and dry (seconds)
    python3 tools/art/spoils_floors.py [--draft] [--rays 1.0] [--out dir] <room> ...
Writes assets/art/spoils/<room>/floor.webp (3840 x 2000, the stage and 400 px round it at the sides, 125 above and below), light.png (how a white card is lit there, 480 x 250) and floor.json
{eye: height of the ground, at: the spot, dir: which way shadows fall there}. What differs from room to room stands in floors/rooms.json. A room that is changed must be drawn again here too."""
import glob, json, os, re, subprocess, sys, tempfile, time, zlib
import cv2, numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); S3 = os.path.join(R, 'art/party/scenes/room3'); FL = os.path.join(R, 'art/party/scenes/floors')
A = sys.argv[1:]; opt = lambda k, d: (A.pop(A.index(k) + 1), A.remove(k))[0] if k in A else d
SPOTS = '--spots' in A; DRAFT = '--draft' in A; A = [a for a in A if a not in ('--draft', '--spots')]; RAYS = float(opt('--rays', .5 if DRAFT else 1.0)); OUT = opt('--out', os.path.join(R, 'assets/art/spoils')); PX = 1.0 if DRAFT else 1.6
# the ground's height, and from where the light comes: every lamp and the sun, as strong as they are on the spot
WHERE = '''static void where(const char *o) { char n[700]; snprintf(n, 700, "%s.where", o); FILE *f = fopen(n, "w"); VIS = 3; v3 q = V(FX, FLOOR_Y + .05f, FZ), D = {0, 0, 0}; v3 L = nrm(SUN_DIR);
  if (SUNHIT(q)) D = D + L * (1.6f * L.y * GOBO(q)); for (int i = 0; i < NLAMP; i++) { const Lamp &l = LAMPS[i]; v3 d = l.p - q; float r = len(d); d = d * (1 / r); if (r > l.r || d.y < 0) continue; D = D + d * (d.y * l.I * sq(1 - sq(r / l.r)) / (1 + sq(r / l.r * 3))); }
  D = nrm(D + V(0, .02f, 0)); fprintf(f, "%f %f %f %f", FLOOR_Y, D.x, D.y, D.z); fclose(f); }
'''
CROP = [-400, -125, 2000, 1125]
# some of the rooms' materials were made for six metres and show flat shapes from one and a half: header, what stands there, what the floor's camera gets
NEAR = [('cold.h', 'if (s.px < .008f && ns(p * 60.f) > .62f) s.al = s.al * .82f;', 's.al = s.al * (1 + .05f * ns(p * 95.f) + .05f * ns(p * 230.f));'),      # snow: loose dashes; now its grain
        ('mire_things.h', 's.al = s.al * (.82f + .36f * k.r); s.ln = .26f * ss(.10f, .02f, k.b - k.a) * (s.px < .014f) * ss(-.1f, .3f, ns(p * 2.f));',       # moss: flat shards; now soft cushions
         'k = voro(p * 31.f + V(1.1f * ns(p * 7.f), 0, 1.1f * ns(p * 7.f + V(4, 0, 9)))); s.al = s.al * (1.08f - .30f * ss(.12f, .62f, k.a)) * (.92f + .16f * k.r) * (1 + .20f * ns(p * 120.f) + .14f * ns(p * 260.f)); s.n = nrm(s.n + V(ns(p * 60.f), 0, ns(p * 60.f + V(9, 0, 4))) * .28f);'),
        ('stone.h', 'float e = fminf(ez, ex) + (.010f + .012f * wear) * ns(V(x * 6, 3, z * 6));',       # flags like cushions, with wavy joints; now flat, straight, their edges chipped
         'float e = fminf(ez, ex) + .0035f * ns(V(x * 3, 3, z * 3)) - .030f * wear * ss(.30f, .66f, ns(V(x * 7.3f, 3, z * 7.3f)) + .25f * ns(V(x * 29, 5, z * 29))) - .004f * wear * fabsf(ns(V(x * 37, 1, z * 37)));'),
        ('stone.h', 'ss(.004f, .028f, e)) + .003f * ns(V(x * 9, 2, z * 9))', 'ss(.003f, .014f, e)) + .0007f * ns(V(x * 9, 2, z * 9))'),
        ('hive_things.h', 'float w = ss(.15f * C, .09f * C, c.d); v3 wl', 'float w = ss(.128f * C, .110f * C, c.d + .0035f * ns(s.p * 40.f)); v3 wl'),       # comb: walls with an edge, and a lit rim
        ('hive_things.h', 's.al = mix3(in, wl, w); s.ln = .7f * ss(.022f * C / .1f, .006f * C / .1f,', 's.al = mix3(in * (.62f + .55f * ss(.12f * C, .30f * C, c.d)), wl * (1 + .9f * ss(.024f * C, .002f * C, fabsf(c.d - .092f * C))), w); s.ln = .7f * ss(.0036f, .0010f,'),
        ('hive_things.h', 'float wall = ss(.17f * C, .05f * C, c.d)', 'float wall = ss(.135f * C, .105f * C, c.d)'),
        ('sky_things.h', 'static void giltSurf(Sf &s, float u', 'static void gild(Sf &s, float g, float w) { v3 p = s.p; float e = g + w * (.16f * ns(p * 27.f) + .10f * ns(p * 70.f)); if (e > w * 1.25f) return; float gone = ss(.30f, .37f, ns(p * 2.1f + V(7, 0, 3)) + .22f * ns(p * 9.f) + .10f * ns(p * 31.f)), worn = ss(-.10f, .42f, fbm(p * 6.f, 4) + .32f * ns(p * 24.f) + .40f * e / w - .10f), sc = fabsf(ns(V(p.x * 7 + p.z * 58, 3, p.z * 7 - p.x * 58))); v3 gr = s.al * .40f + hex(0x3a1c10) * .30f, gv = mix3(hex(0x3e2a10), hex(0xa07c38), .5f + .6f * fbm(p * 9.f, 3)); if (e < w) { s.al = mix3(mix3(gv, gr, .78f * worn), gr, gone); s.wet = mixf(1.9f * (1 - .75f * worn), .1f, gone); s.gl = gone < .5f ? 26.5f : 26; s.ln = .45f * ss(.06f, .015f, sc) * (1 - gone) * ss(-.1f, .3f, ns(p * 4.f)) + .55f * ss(.5f, .1f, fabsf(gone - .5f)) * (gone > .05f && gone < .95f); s.n = nrm(s.n + V(ns(p * 14.f), 0, ns(p * 14.f + V(3, 0, 9))) * .09f); } s.ln = fmaxf(s.ln, .70f * ss(.20f * w, .05f * w, fabsf(e - w)) * ss(-.40f, .10f, ns(p * 11.f))); }\nstatic void giltSurf(Sf &s, float u')]       # gold let into stone, worn thin


def engine():
    """room3/main.h with another camera, the finer ground and small things in every shadow"""
    m = open(os.path.join(S3, 'main.h')).read().replace('#pragma once', '')
    def r(a, b):
        nonlocal m
        assert a in m, 'room3/main.h has changed: ' + a[:60]
        m = m.replace(a, b)
    r('static const float HZ = 300, FL = 652, CX = 740, EYE = 1.2f; static const int W0 = 1480, H0 = 480;', '''#undef NEARZ
#define NEARZ CAMN
#undef GCELL
#define GCELL MYCELL
#undef SHAFT_Z0
#undef SHAFT_Z1
#undef SHAFT
#define SHAFT 0
#define SHAFT_Z0 .1f
#define SHAFT_Z1 1.7f
static const float FL = CAMF, CX = 800, HZ = 500; static const int W0 = 1600, H0 = 1000;
static v3 camrot(v3 d) { static const float c = cosf(CAMP), s = sinf(CAMP); return V(d.x, d.y * c - d.z * s, d.y * s + d.z * c); }
''' + WHERE)
    m, k = re.subn(r'v3 d = (\{\(?(?:x0|ux)[^;]*?, 1\});', r'v3 d = camrot(\1);', m); assert k >= 3
    r('v3 o = {0, EYE, 0};', 'v3 o = CAMO;')
    r('return map(V(GB[0] + x * GCELL, GB[2] + y * GCELL, GB[4] + z * GCELL)).d;', 'return room_map(V(GB[0] + x * GCELL, GB[2] + y * GCELL, GB[4] + z * GCELL)).d;')
    r('static inline float soft(v3 p) { float g = gridd(p); return g > -50 ? g : map(p).d; }', 'static inline float soft(v3 p) { float g = gridd(p); return fminf(g > -50 ? g : room_map(p).d, fl_props(p).d); }')
    r('float g = gridd(o + d * t); if (g > GCELL * 2.6f)', 'float g = gridd(o + d * t); if (g > -50) g = fminf(g, fl_props(o + d * t).d); if (g > GCELL * 2.6f)')
    r('  Sf s; s.p = o + rd * t;', '  for (int k = 0; k < 4; k++) { PX = t * pxk; t += map(o + rd * t).d * .9f; }      // right onto the ground: where the ray stopped a little short, slopes were covered with fine lines\n  Sf s; s.p = o + rd * t;')
    r('i < 120 && t < tmax', 'i < 340 && t < tmax'); r('t += clampf(h * .55f, .03f, .28f + t * .04f);', 't += clampf(h * .20f, .009f, .16f + t * .03f);')      # finer steps: on a flat floor the coarse ones drew bands like wood grain
    r('setup();', 'setup(); if (getenv("SPOTS")) { fl_spots(); return 0; } fl_lay(); where(v[1]);')
    r('__has_include("stage_light.h")', '1'); r('#include "stage_light.h"', 'static void stagelight(char **) {}')
    return m


def conf(key): return json.load(open(os.path.join(FL, 'rooms.json'))).get(key, {})


def look(room, light, room_key):
    js = f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(os.path.abspath(os.path.join(S3, '..', f'bg_{room}.js')))})"
    L = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]); L.update(vig=0.0, streaks=None, shaftk=.3 * min(1, L.get('shaftk', 2.6) / 2.6), volk=L.get('volk', 1) * .25, smooth=.62, soft=.46)   # tones run into one another: up close their broken edges read as dots
    if (x := conf(room_key).get('expo')): L.update(sunk=L.get('sunk', 1.5) * x, lampk=L.get('lampk', 1.25) * x, fillk=L.get('fillk', .2) * x, ambk=L.get('ambk', .42) * x ** .62)   # the whole room's light, up or down
    if conf(room_key).get('tread'): L['hatch'] = [2.3, 0]       # the pen's strokes in the half-dark read as a printed plate on snow
    if g := conf(room_key).get('ground'): L['ground'] = [*L.get('ground', []), *g]      # ids that lie into one another without a line
    L['sat'] = conf(room_key).get('sat', L.get('sat', 1.0))
    if light: L.update(shaftk=0, hatch=[2.3, 0], smooth=1.0, edge=0, line=[0, 0])
    return L


def draw(key, W, light):
    c = conf(key); room = c.get('room', key); f = lambda v: f'{float(v)}f'; b = os.path.join(W, 'l' if light else 'f'); cell = '.12' if DRAFT or light else '.08'
    s = open(os.path.join(S3, room + '.cpp')).read(); crop = [str(v) for v in (CROP[0], -c.get('top', 125), *CROP[2:])]
    for cut in c.get('cut', []): assert cut in s, room + ': rooms.json cuts what is not there: ' + cut; s = s.replace(cut, '')
    for old, new in c.get('add', []): assert old in s, room + ': rooms.json adds to what is not there: ' + old; s = s.replace(old, new, 1)
    if 'lamp' in c or ('top' in c and 'add' not in c):       # a ruler's thing lies in the best light: one soft lamp more, over it
        x, z = c['at']; s, k = re.subn(r'(static const Lamp LAMPS\[\] = \{)', lambda m: m[1] + '\n  {{%.2ff, 1.6f, %.2ff}, {.92f, .90f, .86f}, %.2ff, 2.6f, 1},' % (x - .42, z + .18, c.get('lamp', 2.6)), s); assert k == 1, room + ': no lamps to add to'
        s, k = re.subn(r'#define NLAMP (\d+)', lambda m: '#define NLAMP %d' % (int(m[1]) + 1), s); assert k == 1
    s = re.sub(r'\bmap\(', 'room_map(', s).replace('static void surf(Sf &s)', 'static void room_surf(Sf &s)').replace('#include "main.h"', '')
    v = dict(MYCELL=f(cell), LIGHT=int(light), SEED=zlib.crc32(key.encode()) % 97, FX=f(c.get('at', [1.22, 5.62])[0]), FZ=f(c.get('at', [1.22, 5.62])[1]))
    v.update({k.upper(): c[k] for k in ('slivers', 'chips', 'blood', 'top', 'bones', 'barn', 'leaves', 'grass', 'roots', 'heaps', 'pebs', 'pond', 'husks', 'flags_', 'crumbs') if k in c}); v.update({k.upper(): f(c[k]) for k in ('close', 'soaks', 'pits', 'turn', 'size', 'wet', 'sink', 'gloss', 'tread', 'bump', 'puddle', 'mould', 'crack', 'silt_') if k in c})
    if 'clothid' in c: v['CLOTHID'] = c['clothid']
    if 'thing' in c and not light: v['THING'] = f'"{c["thing"]}"'
    V = ''.join(f'#undef {k}\n#define {k} {x}\n' for k, x in v.items())     # after the room's own words, which may be the same
    open(b + '.cpp', 'w').write('#include <map>\n#include <vector>\n#include <algorithm>\n#include <cstring>\n#include <cstdlib>\n#include <cstdio>\n' + s + '\n' + V + f'\n#include "floor.h"\n#include "eng.h"\n'); open(os.path.join(W, 'eng.h'), 'w').write(engine())
    for h in glob.glob(os.path.join(S3, '*.h')):       # the room's headers, beside it: they read each other from there
        t = open(h).read()
        for n, old, new in NEAR:
            if n == os.path.basename(h): assert old in t, n + ' has changed: ' + old[:60]; t = t.replace(old, new, 1)
        open(os.path.join(W, os.path.basename(h)), 'w').write(t)
    subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-w', '-I', W, '-I', FL, '-I', S3, '-o', b + '.bin', b + '.cpp'], check=True)
    if SPOTS:
        print(room, subprocess.run([b + '.bin', b, '1', '0'], capture_output=True, text=True, env=dict(os.environ, SPOTS='1')).stdout.strip().replace('\n', '  '), flush=True); return None
    rays, px = (.16, .5) if light else (RAYS, PX if DRAFT or 'top' not in c else 2.0);   # a ruler's floor is seen from nearer at the end
    json.dump(look(room, light, key), open(b + '.json', 'w')); env = dict(os.environ, RK3_GRID=os.path.join(W, f'grid{cell}'))
    env.setdefault('OMP_NUM_THREADS', '2'); subprocess.run([b + '.bin', b, str(rays), '01', *crop], check=True, env=env)
    im = None
    for g in '01':
        o = f'{b}.i{g}.png'; subprocess.run([sys.executable, os.path.join(S3, 'ink.py'), f'{b}.g{g}', o, str(px), g, b + '.json', *crop[:2]], check=True, env=dict(env, INK_SS='1' if light else '2', INK_RS=str(rays)))
        q = cv2.imread(o, cv2.IMREAD_UNCHANGED); im = q if im is None else np.where(q[..., 3:] > 0, q[..., :3] * (q[..., 3:] / 255.) + im * (1 - q[..., 3:] / 255.), im) if q.shape == im.shape[:2] + (4,) else im
        os.remove(f'{b}.g{g}.g')
    return im.astype(np.uint8), [float(v) for v in open(b + '.where').read().split()], c


for room in A:
    t = time.time(); D = os.path.join(OUT, room); SPOTS or os.makedirs(D, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as W:
        if SPOTS:
            try: draw(room, W, True)
            except subprocess.CalledProcessError: print(room, 'does not compile', flush=True)
            continue
        im, w, c = draw(room, W, False); cv2.imwrite(os.path.join(D, 'floor.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 90])
        li, _, _ = draw(room, W, True); li = cv2.GaussianBlur(cv2.resize(li, (480, round(480 * li.shape[0] / li.shape[1])), interpolation=cv2.INTER_AREA).astype(np.float32), (0, 0), 7); cv2.imwrite(os.path.join(D, 'light.png'), np.clip(li / 178. * 255, 0, 255).astype(np.uint8))
        k = 1 / max(w[2], .45); json.dump({'at': c.get('at', [1.22, 5.62]), 'ground': round(w[0], 4), 'dir': [round(-w[1] * k, 3), round(-w[3] * k, 3)], 'ruler': 'thing' in c, 'rect': [-400, -c.get('top', 125), 2400, 1125 + c.get('top', 125)]}, open(os.path.join(D, 'floor.json'), 'w'))
    print(room, im.shape, 'light', li.mean(), 'from', w, round(time.time() - t), 's', flush=True)
