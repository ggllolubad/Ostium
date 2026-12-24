"""mk.py <scene> <room> <scale> [--cell c] [--crop x0 y0 x1 y1] : builds and draws <scene>.png with my camera"""
import re, sys, os, subprocess, json, time
D='/home/claude/ostium/art/party/scenes/room3'; H=os.path.dirname(os.path.abspath(__file__))
sc,room,S=sys.argv[1:4]; A=sys.argv[4:]
cell=A[A.index('--cell')+1] if '--cell' in A else '.09'
crop=A[A.index('--crop')+1:A.index('--crop')+5] if '--crop' in A else ['0','0','1600','1000']
prep='--prep' in A
relook='--relook' in A
W=f'{H}/{sc}'; os.makedirs(W,exist_ok=True); t0=time.time()
src=open(f'{D}/{room}.cpp').read(); src=re.sub(r'\bmap\(',"room_map(",src); src=src.replace('static void surf(Sf &s)','static void room_surf(Sf &s)').replace('#include "main.h"','')
if sc[0] in 'NO':
    fl='{{.10f, '+('.42f' if sc[0]=='N' else '1.15f')+', '+('5.62f' if sc[0]=='N' else '5.10f')+'}, {1.f, .62f, .30f}, '+os.environ.get('FIRE','7.5')+'f, 9.f, 1}, '
    src=re.sub(r'(static const Lamp LAMPS\[\] = \{)',r'\1 '+fl,src); src=re.sub(r'#define NLAMP (\d+)',lambda k:'#define NLAMP %d'%(int(k[1])+1),src)
src='#include <map>\n#include <vector>\n#include <cstring>\n#include <cstdlib>\n#include <cstdio>\n'+src+'\n#include "props.h"\n#include "mainx.h"\n'
open(f'{W}/{room}.cpp','w').write(src)
m=open(f'{D}/main.h').read(); m=m.replace('#pragma once','')
m=m.replace('static const float HZ = 300, FL = 652, CX = 740, EYE = 1.2f; static const int W0 = 1480, H0 = 480;','''#undef NEARZ
#define NEARZ CAMN
#undef GCELL
#define GCELL MYCELL
#undef SHAFT_Z0
#undef SHAFT_Z1
#define SHAFT_Z0 SHZ0
#define SHAFT_Z1 SHZ1
static const float FL = CAMF, CX = 800, HZ = 500; static const int W0 = 1600, H0 = 1000;
static v3 camrot(v3 d) { static const float cp = cosf(CAMP), sp = sinf(CAMP), cy = cosf(CAMY), sy = sinf(CAMY); v3 q = V(d.x, d.y * cp - d.z * sp, d.y * sp + d.z * cp); return V(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy); }''')
m,k=re.subn(r'v3 d = (\{\(?(?:x0|ux)[^;]*?, 1\});',r'v3 d = camrot(\1);',m); print('rays patched',k)
m=m.replace('v3 o = {0, EYE, 0};','v3 o = CAMO;')
m=m.replace('return map(V(GB[0] + x * GCELL, GB[2] + y * GCELL, GB[4] + z * GCELL)).d;','return room_map(V(GB[0] + x * GCELL, GB[2] + y * GCELL, GB[4] + z * GCELL)).d;')
m=m.replace('static inline float soft(v3 p) { float g = gridd(p); return g > -50 ? g : map(p).d; }','static inline float soft(v3 p) { float g = gridd(p); return fminf(g > -50 ? g : room_map(p).d, props(p).d); }')
m=m.replace('float g = gridd(o + d * t); if (g > GCELL * 2.6f)','float g = gridd(o + d * t); if (g > -50) g = fminf(g, props(o + d * t).d); if (g > GCELL * 2.6f)')
m=m.replace('setup();','setup(); lay(); dump(v[1]);')
m=m.replace('#include "stage_light.h"','static void stagelight(char **) {}').replace('__has_include("stage_light.h")','1')
m='static void dump(const char *o) { char n[600]; snprintf(n, 600, "%s.cards", o); FILE *f = fopen(n, "w"); fprintf(f, "cam %f %f %f %f %f 0\\n", CAMO.x, CAMO.y, CAMO.z, CAMP, CAMF); for (auto &c : CDS) fprintf(f, "%d %f %f %f  %f %f %f  %f %f %f  %f %f\\n", c.id, c.b.c.x, c.b.c.y, c.b.c.z, c.b.u.x, c.b.u.y, c.b.u.z, c.b.v.x, c.b.v.y, c.b.v.z, c.w, c.h); fclose(f); }\n'+m
open(f'{W}/mainx.h','w').write(m)
js=f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(D+'/../bg_'+room+'.js')})"
look=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout.strip().splitlines()[-1])
look.update(json.load(open(f'{H}/look_{sc}.json')) if os.path.exists(f'{H}/look_{sc}.json') else {})
json.dump(look,open(f'{W}/look.json','w'))
if prep: sys.exit()
sid={'A':'1','R':'2','B':'3','C':'4'}.get(sc.split('_')[0],{'G':'5','L':'6','S':'7','N':'8','O':'9'}.get(sc.split('_')[0],'1')); b=f'{W}/o'
env=dict(os.environ,OMP_NUM_THREADS=os.environ.get('OMP_NUM_THREADS','2'),RK3_GRID=f'{W}/grid{cell}.bin')
if not relook:
    subprocess.run(['g++','-O3','-march=native','-ffast-math','-fopenmp','-w',f'-DMYCELL={cell}f',f'-DSPOIL={sid}',*(['-DTESTROOM'] if sc[0]=='T' else []),*[a for a in A if a.startswith('-D')],'-I',W,'-I',H,'-I',D,'-o',b+'.bin',f'{W}/{room}.cpp'],check=True); print('built',round(time.time()-t0))
    # GCELL is defined by the room itself: the command line cannot win, so it is set again in mainx
    subprocess.run([b+'.bin',b,S,'01',*crop],check=True,env=env)
from PIL import Image
for g in '01': subprocess.run([sys.executable,f'{D}/ink.py',f'{b}.g{g}',f'{b}.i{g}.png',('.3' if sc[0]=='T' else '1'),g,f'{W}/look.json',*crop[:2]],check=True,env=dict(env,INK_SS='1' if sc[0]=='T' else '2',INK_RS=S))
im=Image.open(b+'.i0.png').convert('RGBA')
if os.path.exists(b+'.i1.png'):
    o=Image.open(b+'.i1.png').convert('RGBA')
    if o.size==im.size: im.alpha_composite(o)
im.convert('RGB').save(f'{H}/{sc}.png'); print('done',round(time.time()-t0))
