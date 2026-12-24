"""Contact sheets: each thing beside its old icon, on the smithy's leather and light (2026-12-23).
    python3 tools/art/items3d/sheet.py <out folder> [--px 6.9] [--n 12] [--cols 3] [--wide 2100] [--table] <ids or prefixes with *> ...
--floor: the rulers' things (rx_*) as the floor's camera sees them after a fight (tools/art/spoils_things.py), each beside its ruler's figure.
--round [--sides 24]: every thing named seen from 24 sides (a trophy to be turned), by a camera at eye height above a shelf (40 degrees): <out>/<id>_<k>.webp, all of one size, clear ground, and <out>/<id>_strip.jpg to look at.
--table: instead <out>/table.jpg, each thing as large as it lies on a table at 4K, on dark cloth and on a dark stone floor.
Writes <out>/<k>.jpg, n things a sheet, and <out>/<k>_game.jpg, the same at the size of the game. --px: picture points a stage point (2.3 = the game at 4K; 6.9 = three times that).
On GitHub: a line `cmd <name> python3 tools/art/items3d/sheet.py /tmp/shots/<name> ...` in art/process/render/queue.txt; it comes home as art/process/shots/<name>/."""
import json, os, sys, traceback
from multiprocessing import Pool
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..'); sys.path.insert(0, os.path.join(R, 'tools/art/items3d'))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import shoot, kit, rulers
J = json.load(open(R + '/assets/art/hub/tables/smithy/table.json')); PL = dict(J['places']['gear_n']); PL.pop('px', None); BG = (88, 68, 50)
D_ = {k: json.load(open(f'{R}/data/{k}.json')) for k in ('run', 'cards')}; NAMES = {k: v['name'] for g in (D_['run']['relics'], D_['run']['gear'], D_['run']['runes'], D_['cards'].get('cards', D_['cards'])) for k, v in g.items() if isinstance(v, dict) and 'name' in v}
NAMES.update({'food': 'Bread', 'food_2': 'Bread, a few', 'food_3': 'Bread, plenty', 'light': 'Candles', 'light_2': 'Candles, a few', 'light_3': 'Candles, plenty', 'medicine': 'Tinctures', 'medicine_2': 'Tinctures, a few', 'medicine_3': 'Tinctures, plenty', 'tools': 'Tools', 'tools_2': 'Tools, a few', 'tools_3': 'Tools, plenty', 'ostia': 'Ostia', 'cull': 'Cull'})


def cell(a):
    """one thing on the leather, its shadow under it, its icon beside it"""
    i, px = a
    try: im, sh, w = shoot.quiet(shoot.shoot, J, i, PL, px)
    except Exception: return i, traceback.format_exc()
    s = int(150 * px); c = np.zeros((s, s, 3)) + BG; S = Image.fromarray(sh[..., 0]).resize((int(w['sw'][0] * px), int(w['sw'][1] * px))); ox, oy = s // 2 - int((w['o'][0] + w['w'][0] / 2) * px), s // 2 - int((w['o'][1] + w['w'][1] / 2) * px)
    L = Image.new('L', (s, s), 255); L.paste(S, (ox + int(w['so'][0] * px), oy + int(w['so'][1] * px))); c = Image.fromarray((c * (np.asarray(L)[..., None] / 255.)).astype(np.uint8)); p = Image.fromarray(im); c.paste(p, (ox + int(w['o'][0] * px), oy + int(w['o'][1] * px)), p)
    d = Image.new('RGB', (s * 3 // 2, s), BG); d.paste(c, (s // 2, 0)); f = f'{R}/assets/art/icons/{i}.png'
    if os.path.exists(f): q = Image.open(f).convert('RGBA'); q.thumbnail((s // 2 - 8, s // 2 - 8)); d.paste(q, (4, s // 4), q)
    ImageDraw.Draw(d).text((8, 6), NAMES.get(i, i), fill=(236, 222, 190), font=ImageFont.truetype(R + '/assets/fonts/IMFeENsc28P.ttf', max(11, int(s * .055)))); return i, d


def bed(k, px, s=132):
    """a bare patch of dark cloth or of a dark stone floor, drawn in the same light"""
    p = dict(PL, ground=dict(cloth=['cloth', '#322a38', '#211b26', [0, 620, 0, .2]], stone=['stone', '#41444b', '#2a2c32', [0, .7, 0, 0]])[k]); S = shoot.scene(J); cam = shoot.tc.Cam(**J['camera']); y = p.get('y', .808); c = cam.at(*p['at'], y); at = cam.stage(c); shoot.ground(S, p, c); im = shoot.quiet(S.shot, px, (at[0] - s / 2, at[1] - s / 2, at[0] + s / 2, at[1] + s / 2)); return np.clip(im, 0, 1)


def on_table(a):
    """one thing as large as it lies on a table (4K points), on both beds"""
    i, beds, px = a; im, sh, w = shoot.quiet(shoot.shoot, J, i, PL, px); o = []
    for g in beds:
        c = g.copy(); s = c.shape[0]; L = np.ones((s, s, 1), np.float32); S = np.asarray(Image.fromarray(sh[..., 0]).resize((int(w['sw'][0] * px), int(w['sw'][1] * px)))) / 255.; ox, oy = s // 2 - int((w['o'][0] + w['w'][0] / 2) * px), s // 2 - int((w['o'][1] + w['w'][1] / 2) * px)
        x, y = ox + int(w['so'][0] * px), oy + int(w['so'][1] * px); x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + S.shape[1], s), min(y + S.shape[0], s); L[y0:y1, x0:x1, 0] = S[y0 - y:y1 - y, x0 - x:x1 - x]; q = Image.fromarray((c * L * 255).astype(np.uint8)); p = Image.fromarray(im); q.paste(p, (ox + int(w['o'][0] * px), oy + int(w['o'][1] * px)), p); o.append(q)
    ImageDraw.Draw(o[0]).text((5, 3), NAMES.get(i, i), fill=(236, 222, 190), font=ImageFont.truetype(R + '/assets/fonts/IMFeENsc28P.ttf', 15)); return o


FJ = dict(camera=dict(cx=0.0, cz=0.0, E=1.4256, HZ=500, FL=1400, th=0.0, ph=1.10), top=0.0, light=dict(lamps=[[[-1.1, 1.5, 1.5], '#ffffff', 2.6, .16, .16], [[1.4, 1.6, -.6], '#dfe6f2', .6, .5, .16]], amb=[.22, .23, .26], expo=1.0, vig=0.0, focus=[0, .05]))      # the floor of a fight, as in spoils_things.py
FG = ['stone', '#75767a', '#57585c', [0, .7, 0]]


def on_floor(a):
    """a ruler's thing where it fell, on the grey stone, its ruler beside it"""
    i, px = a
    try: im, sh, w = shoot.quiet(shoot.shoot, FJ, i, dict(at=[800, 640], y=0.0, m=.55, ground=FG), px)
    except Exception: return i, traceback.format_exc()
    W, H = int(640 * px), int(520 * px); c = np.zeros((H, W, 3)) + (112, 111, 110); q = np.random.default_rng(3); g = np.asarray(Image.fromarray((q.random((H // 9 + 1, W // 9 + 1)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255. - .5; c = c * (1 + .10 * g[..., None]); r = sh[..., 0].astype(np.float32); e = np.concatenate([r[12:16].ravel(), r[-16:-12].ravel(), r[:, 12:16].ravel(), r[:, -16:-12].ravel()]); r = np.clip(r * 255 / max(1, np.percentile(e, 30)), 0, 255).astype(np.uint8)
    S = Image.fromarray(r).resize((int(w['sw'][0] * px), int(w['sw'][1] * px))); ox, oy = W // 2 - int((w['o'][0] + w['w'][0] / 2) * px), H // 2 - int((w['o'][1] + w['w'][1] / 2) * px); L = Image.new('L', (W, H), 255); L.paste(S, (ox + int(w['so'][0] * px), oy + int(w['so'][1] * px))); c = Image.fromarray((np.clip(c, 0, 255) * (np.asarray(L)[..., None] / 255.)).astype(np.uint8)); p = Image.fromarray(im); c.paste(p, (ox + int(w['o'][0] * px), oy + int(w['o'][1] * px)), p)
    d = Image.new('RGB', (W + W // 2, H), (92, 90, 88)); d.paste(c, (W // 2, 0)); f = f'{R}/assets/art/rigs_li/{i[3:]}/full.webp'
    if os.path.exists(f): q = Image.open(f).convert('RGBA'); q = q.crop(q.getbbox()); q.thumbnail((W // 2 - 12, H - 40)); d.paste(q, ((W // 2 - q.width) // 2, H - q.height - 6), q)
    ImageDraw.Draw(d).text((8, 6), i[3:].replace('_', ' ').title(), fill=(236, 222, 190), font=ImageFont.truetype(R + '/assets/fonts/IMFeENsc28P.ttf', max(11, int(H * .055)))); return i, d


RJ = dict(FJ, camera=dict(FJ['camera'], ph=.70, E=1.05))      # a lower eye than on the floor, for a thing on a shelf


def one_side(a):
    """one of the 24 sides: the picture and where it lies from the thing's middle"""
    i, k, px, turn = a; im, sh, w = shoot.quiet(shoot.shoot, RJ, i, dict(at=[800, 640], y=0.0, m=.55, ground=FG), px, turn=turn); return i, k, im, w


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
    px, n, cols, wide, out = float(opt('--px', 6.9)), int(opt('--n', 12)), int(opt('--cols', 3)), int(opt('--wide', 2100)), a[0]; os.makedirs(out, exist_ok=True); ids = [k for k in kit.MODELS if any(k == q or (q.endswith('*') and k.startswith(q[:-1])) for q in a[1:])]; C = []
    if '--round' in a:
        SIDES = int(opt('--sides', 24))      # fewer for a quick look
        with Pool(int(os.environ.get('ITEMS_JOBS', os.cpu_count()))) as P: G = P.map(one_side, [(i, k, px, k * 360.0 / SIDES) for i in ids for k in range(SIDES)], chunksize=1)
        for i in ids:
            V = [(k, im, w) for j, k, im, w in G if j == i]; x0, y0 = min(w['o'][0] for *_, w in V), min(w['o'][1] for *_, w in V); x1, y1 = max(w['o'][0] + w['w'][0] for *_, w in V), max(w['o'][1] + w['w'][1] for *_, w in V); W, H = int((x1 - x0) * px) + 2, int((y1 - y0) * px) + 2; strip = Image.new('RGB', (min(8, SIDES) * 320, -(-SIDES // 8) * int(320 * H / W)), (92, 90, 88))
            for k, im, w in V: q = Image.new('RGBA', (W, H)); q.paste(Image.fromarray(im), (int((w['o'][0] - x0) * px), int((w['o'][1] - y0) * px))); q.save(f'{out}/{i}_{k:02d}.webp', quality=88, method=6); t = q.resize((320, int(320 * H / W)), Image.LANCZOS); strip.paste(t, (k % 8 * 320, k // 8 * t.height), t)
            strip.save(f'{out}/{i}_strip.jpg', quality=88)
        sys.exit()
    fn = on_floor if '--floor' in a else cell
    if '--table' in a:
        beds = [bed(k, 2.3) for k in ('cloth', 'stone')]
        with Pool(int(os.environ.get('ITEMS_JOBS', os.cpu_count()))) as P: C = P.map(on_table, [(i, beds, 2.3) for i in ids], chunksize=1)
        h = beds[0].shape[0]; m = min(6, len(C) * 2); o = Image.new('RGB', (m * h, -(-len(C) * 2 // m) * h)); [o.paste(q, ((2 * k + j) % m * h, (2 * k + j) // m * h)) for k, c in enumerate(C) for j, q in enumerate(c)]; o.save(out + '/table.jpg', quality=92); sys.exit()
    with Pool(int(os.environ.get('ITEMS_JOBS', os.cpu_count()))) as P:
        for i, c in P.imap(fn, [(i, px) for i in ids]): print(i, 'ok' if not isinstance(c, str) else 'FAIL\n' + c, flush=True); C += [c] if not isinstance(c, str) else []
    for k in range(0, len(C), n):
        G = C[k:k + n]; w, h = G[0].size; m = min(cols, len(G)); o = Image.new('RGB', (m * w, -(-len(G) // m) * h), BG); [o.paste(c, (j % m * w, j // m * h)) for j, c in enumerate(G)]
        q = o.resize((wide, int(o.height * wide / o.width)), Image.LANCZOS) if o.width > wide else o; q.save(f'{out}/{k // n}.jpg', quality=90); o.save(f'{out}/{k // n}_full.jpg', quality=88); o.resize((int(o.width * .77 / px), int(o.height * .77 / px)), Image.LANCZOS).save(f'{out}/{k // n}_game.jpg', quality=94)
