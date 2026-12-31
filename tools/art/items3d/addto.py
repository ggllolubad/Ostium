"""Draws NEW things for every table and place where gear and relics are seen, without drawing the old ones again (2026-12-24).
    python3 tools/art/items3d/addto.py [--only smithy,almonry,guesthouse,sacristy,merchant,floor,camp,icons] [--place mid_gear,...] <ids>
For the shop tables the pictures of all things of a place lie on one sheet (shoot.py): the sheet is taken apart, the named things are drawn and put in, and it is packed anew.
A place takes a thing if its `only` names the thing's family. An id that is there already is replaced. Runs on GitHub (JOBS=4, one table a line) or here.
The new thing's sizes: `size` and `lean` in its @model, `k` of the place in the table's json."""
import json, os, subprocess, sys, tempfile
from multiprocessing import get_context
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(H + '/../../..'); sys.path.insert(0, H)
import numpy as np
from PIL import Image
import shoot, kit
TABLES = dict({k: (f'{R}/assets/art/hub/tables/{k}/table.json', f'{R}/assets/art/hub/tables/{k}/items') for k in ('smithy', 'almonry', 'guesthouse', 'sacristy')}, merchant=(f'{R}/data/merchant_table.json', f'{R}/assets/art/merchant/items'))


PLACE = sys.argv.pop(sys.argv.index('--place') + 1).split(',') if '--place' in sys.argv else []
if '--place' in sys.argv: sys.argv.remove('--place')


def job(a): J, i, pl = a; return i, shoot.quiet(shoot.shoot, J, i, pl, pl.get('px', 2.2))


def table(k, ids, pool):
    f, out = TABLES[k]; J = json.load(open(f))
    for name, pl in J['places'].items():
        if PLACE and name not in PLACE: continue
        want = [i for i in ids if (i in pl['ids'] if 'ids' in pl else i.startswith(tuple(pl.get('only', ()))))]; g = os.path.join(out, name)
        if not want or not os.path.exists(g + '.json'): continue
        M = json.load(open(g + '.json')); A, S = np.asarray(Image.open(g + '.webp').convert('RGBA')), np.asarray(Image.open(g + '_s.webp').convert('RGB')); F = np.asarray(Image.open(g + '_f.webp').convert('RGBA')) if os.path.exists(g + '_f.webp') else None; T = {}
        cut = lambda p, r: p[r[1]:r[1] + r[3], r[0]:r[0] + r[2]].copy()
        for i, w in M.items():
            if i in want: continue
            T[i] = (cut(A, w['r']), cut(S, w['s']), dict({q: w[q] for q in ('o', 'w', 'so', 'sw')}, **({'_f': cut(F, w['f'])} if 'f' in w and F is not None else {})))
        T.update(dict(pool.map(job, [(J, i, pl) for i in want], 1))); order = [i for i in (*M, *want)]; T = {i: T[i] for i in dict.fromkeys(order)}
        with tempfile.TemporaryDirectory(dir=out, prefix='.new') as d:      # whole or not at all: a stop in the middle once left half a sheet
            shoot.write(T, d, name)
            for x in sorted(os.listdir(d)): os.replace(os.path.join(d, x), os.path.join(out, x))
        print(k, name, len(want), 'new of', len(T), flush=True)


def icon(i):
    """the flat picture, 384 square: the same thing in a plain light, stood up a little more than it lies on a table"""
    import hands
    J, pl = hands.table(); up = kit.MODELS[i]['stands']; pl = dict(pl, m=.185); q = kit.MODELS[i]; size, q['size'] = q['size'], 1.0
    im, sh, w = shoot.quiet(shoot.shoot, J, i, pl, 6.0, turn=q['turn'] if up else (q['turn'] + 16 if q['turn'] > 0 else q['turn'])); q['size'] = size; p = Image.fromarray(im); p = p.crop(p.getbbox()); s = 356 / max(p.size); p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
    o = Image.new('RGBA', (384, 384)); y = (384 - p.height) // 2; m = np.zeros((384, 384), np.float32); import cv2; cv2.ellipse(m, (192, min(y + p.height - 2, 372)), (int(p.width * .30), 8), 0, 0, 360, .42, -1); m = cv2.GaussianBlur(m, (0, 0), 4.0)      # the old icons' soft shadow under them
    k = Image.fromarray(np.dstack([np.zeros((384, 384, 3), np.uint8) + (24, 18, 14), (m * 255)]).astype(np.uint8)); o = Image.alpha_composite(k, o); q_ = Image.new('RGBA', (384, 384)); q_.paste(p, ((384 - p.width) // 2, y)); o = Image.alpha_composite(o, q_); o.save(f'{R}/assets/art/icons/{i}.png'); return i


if __name__ == '__main__':
    a = sys.argv[1:]; only = a.pop(a.index('--only') + 1).split(',') if '--only' in a else [*TABLES, 'floor', 'camp', 'icons']; ids = [x for x in a if x != '--only']; bad = [i for i in ids if i not in kit.MODELS]; assert ids and not bad, bad or __doc__
    with get_context('fork').Pool(int(os.environ.get('JOBS', '1'))) as pool:
        for k in TABLES:
            if k in only: table(k, ids, pool)
        if 'icons' in only: print('icons', pool.map(icon, ids, 1), flush=True)
    if 'floor' in only: subprocess.run([sys.executable, R + '/tools/art/spoils_things.py', *ids], check=True)
    if 'camp' in only: subprocess.run([sys.executable, R + '/tools/art/camp_set.py', *['far_' + i for i in ids], *ids], check=True); subprocess.run([sys.executable, R + '/tools/art/bag_set.py', 'crumbs'], check=True)
