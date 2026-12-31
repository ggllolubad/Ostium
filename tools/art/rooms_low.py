#!/usr/bin/env python3
"""rooms_low.py <room> ...: the floor below a fight room's picture: the same scene, camera and light drawn on downward, rows 468..624 of a picture that ends at 480 (3.5 px a row).
    assets/art/rooms/<room>_low.webp       5180 x 546, opaque: far and mid
    assets/art/rooms/<room>_lowfore.webp   the same size, transparent: only where the near frame reaches below row 480
Rows 468..480 repeat the picture and turn from it into the new floor, so the join can be hard or soft. Half the usual rays: it lies under the cards and a shade.
Draw it again whenever the room itself is drawn again. --test: also writes a picture of the join to $FT/<room>_join.jpg"""
import json, os, subprocess as s, sys, time
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from room_look import lk
Image.MAX_IMAGE_PIXELS = None
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + '/'; SC = R + 'art/party/scenes/'; ART = R + 'assets/art/rooms/'
T = os.environ.get('FT', '/home/claude/team/tmp/rooms_low/'); os.makedirs(T, exist_ok=True)
S, RAYS, TOP, A, JOIN, END = 3.5, 2.5, 440, 468, 480, 624   # the pen needs some rows above what is kept; rays a unit; first row drawn, first kept, where the picture ends, last
SOFT = 'silence_boss silence_rift silence_camp silence_tundra rime_glacier'.split()   # near snow that lies lower than the floor behind it: it melts into the ground below the join
DEF = os.environ.get('RK3_DEF', '-DUNITE=1').split()   # the middle things and the near frame take the room's light (room3/unite.h)
RAG = 'spire_dome spire_orrery'.split()   # a pole or chains near us: the foot ends unevenly
SOFTX = {'silence_boss': '700'}   # only what lies right of this melts: the bone arch at the left stands
px = lambda v: int(round(v * S)); ov = px(JOIN) - px(A)


def ink(b, g):
    for go in range(4):   # OpenCV's remap fails now and then for no reason of ours
        if not s.run([sys.executable, SC + 'room3/ink.py', f'{b}.g{g}', f'{b}.i{g}.png', str(S), str(g), b + '.look.json', '0', str(TOP)], stdout=s.DEVNULL, env=dict(os.environ, INK_SS='2', INK_RS=str(RAYS), INK_FAR=ART + os.path.basename(b) + '_far.webp')).returncode: break
    else: sys.exit('ink failed: ' + b)
    return np.array(Image.open(f'{b}.i{g}.png').convert('RGBA' if g else 'RGB'))[px(A - TOP):px(END - TOP)].astype(np.float32)


def settle(new, old, w, reach):
    """new continues old: what differs in tone over the shared rows (glow from above, a haze) is carried on and dies away over `reach` rows; within the shared rows old turns into new. w: how solid both are there"""
    sg = 12 * S; W = w.sum(0); d = ((old[..., :3] - new[:ov, :, :3]) * w[..., None]).sum(0); k = lambda v: cv2.GaussianBlur(v.astype(np.float32).reshape(1, new.shape[1], -1), (0, 0), sg, borderType=cv2.BORDER_REPLICATE).reshape(new.shape[1], -1)
    d = k(d) / np.maximum(k(W), 1e-2) * np.clip(k(W) / (ov * .02), 0, 1); y = np.arange(new.shape[0], dtype=np.float32)
    new[..., :3] = np.clip(new[..., :3] + d[None] * np.exp(-np.maximum(y - ov, 0) / (reach * S))[:, None, None], 0, 255)
    t = np.clip((np.arange(ov) + .5) / ov, 0, 1); t = (t * t * (3 - 2 * t))[:, None, None]; new[:ov] = old * (1 - t) + new[:ov] * t; return new


def low(room, test):
    t0 = time.time(); b = T + room
    js = f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(SC + 'bg_' + room + '.js')})"
    look = json.loads(s.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]); look['bloom'] = look['streaks'] = None   # the glow comes from what stands above: settle() carries it on
    json.dump(look, open(b + '.look.json', 'w'))
    s.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-w', *DEF, *(['-DRAGFOOT=1'] if room in RAG else []), '-DLOWVIEW', '-o', b + '.bin', SC + 'room3/' + room + '.cpp'], check=True)
    s.run([b + '.bin', b, str(RAYS), '02', '0', str(TOP), '1480', str(END)], check=True, stdout=s.DEVNULL, env=dict(os.environ, RK3_LOOK=lk(look), **({'LOWSOFT': b + '.deep', **({'LOWSOFTX': SOFTX[room]} if room in SOFTX else {})} if room in SOFT else {}))); t1 = time.time()
    cut = lambda l: np.array(Image.open(f'{ART}{room}_{l}.webp').convert('RGBA').crop((0, px(A), 5180, px(JOIN)))).astype(np.float32)
    far, mid, fore = cut('far')[..., :3], cut('mid'), cut('fore'); a = mid[..., 3:] / 255; old = far * (1 - a) + mid[..., :3] * a
    f = ink(b, 2)
    if room in SOFT:
        d = np.fromfile(b + '.deep', np.float32); x = np.arange(len(d)) / RAYS; k = lambda v, sg: cv2.GaussianBlur(v.astype(np.float32).reshape(1, -1), (0, 0), sg * RAYS, borderType=cv2.BORDER_REPLICATE)[0]
        near = cv2.dilate((d > 0).astype(np.uint8).reshape(1, -1), np.ones((1, int(70 * RAYS) | 1), np.uint8))[0]; wob = k(np.random.RandomState(7).randn(len(d)), 22); wob /= np.abs(wob).max()
        m = np.clip(k(d, 9) / .12, 0, 1); reach = JOIN + 2 + m * (38 + 16 * wob); reach, near, solid = [np.interp((np.arange(5180) + .5) / S, x, v) for v in (reach, near, (d > 0) * 1.)]
        y = A + (np.arange(f.shape[0]) + .5)[:, None] / S; t = np.clip((y - JOIN) / (reach[None] - JOIN), 0, 1); melt = 1 - t * t * (3 - 2 * t); f[..., 3] *= np.where(near[None] > .01, melt, 1)
    f[:ov, :, 3] = np.where(np.arange(ov)[:, None] < ov * .7, fore[..., 3], f[:ov, :, 3]); al = f[..., 3]; has = (al[ov:] > 60).sum() > 400
    n = settle(ink(b, 0), old, np.clip(1 - a[..., 0], .02, 1), 70)
    if has:
        f = settle(f, np.dstack([fore[..., :3], al[:ov]]), (fore[..., 3] > 250) * (al[:ov] > 250) * 1., 70); f[..., 3] = al
        sm = cv2.resize(al / 255, None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA); sh = cv2.GaussianBlur(sm, (0, 0), 3.2); sh = np.maximum(sh, 1.15 * cv2.GaussianBlur(np.roll(sm, 2, 0), (0, 0), 1.6)); sh = cv2.resize(sh, (n.shape[1], n.shape[0]), interpolation=cv2.INTER_LINEAR)
        n *= 1 - .62 * (np.clip(sh, 0, 1) * np.clip((np.arange(n.shape[0]) - ov) / (9 * S), 0, 1)[:, None])[..., None]   # the shade a near thing lays about its foot
        Image.fromarray((f + .5).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{ART}{room}_lowfore.webp', quality=86, method=5)
    elif os.path.exists(f'{ART}{room}_lowfore.webp'): os.remove(f'{ART}{room}_lowfore.webp')
    Image.fromarray((n + .5).clip(0, 255).astype(np.uint8)).save(f'{ART}{room}_low.webp', quality=86, method=5)
    for x in os.listdir(T):
        if x.startswith(room + '.'): os.remove(T + x)
    if test:
        j = lambda l, box: Image.open(f'{ART}{room}_{l}.webp').convert('RGBA').crop(box); o = Image.new('RGBA', (5180, px(END) - px(300)))
        for l in ('far', 'mid', 'fore'): q = j(l, (0, px(300), 5180, px(JOIN))); o.alpha_composite(q)
        for l in ('low', 'lowfore') if has else ('low',): o.alpha_composite(j(l, (0, ov, 5180, px(END) - px(A))), (0, px(JOIN) - px(300)))
        o.convert('RGB').save(f'{T}{room}_join.jpg', quality=90)
    print(f'{room}: low{" and lowfore" if has else ""}, march {t1 - t0:.0f}s, rest {time.time() - t1:.0f}s', flush=True)


if __name__ == '__main__':
    A_ = [x for x in sys.argv[1:] if not x.startswith('--')]
    for r in A_: low(r, '--test' in sys.argv)
