"""Contact sheets: each thing beside its old icon, on the smithy's leather and light (2026-12-23).
    python3 tools/art/items3d/sheet.py <out folder> [--px 6.9] [--n 12] [--cols 3] [--wide 2100] <ids or prefixes with *> ...
Writes <out>/<k>.jpg, n things a sheet, and <out>/<k>_game.jpg, the same at the size of the game. --px: picture points a stage point (2.3 = the game at 4K; 6.9 = three times that).
On GitHub: a line `cmd <name> python3 tools/art/items3d/sheet.py /tmp/shots/<name> ...` in art/process/render/queue.txt; it comes home as art/process/shots/<name>/."""
import json, os, sys, traceback
from multiprocessing import Pool
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..'); sys.path.insert(0, os.path.join(R, 'tools/art/items3d'))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import shoot, kit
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


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
    px, n, cols, wide, out = float(opt('--px', 6.9)), int(opt('--n', 12)), int(opt('--cols', 3)), int(opt('--wide', 2100)), a[0]; os.makedirs(out, exist_ok=True); ids = [k for k in kit.MODELS if any(k == q or (q.endswith('*') and k.startswith(q[:-1])) for q in a[1:])]; C = []
    with Pool(int(os.environ.get('ITEMS_JOBS', os.cpu_count()))) as P:
        for i, c in P.imap(cell, [(i, px) for i in ids]): print(i, 'ok' if not isinstance(c, str) else 'FAIL\n' + c, flush=True); C += [c] if not isinstance(c, str) else []
    for k in range(0, len(C), n):
        G = C[k:k + n]; w, h = G[0].size; m = min(cols, len(G)); o = Image.new('RGB', (m * w, -(-len(G) // m) * h), BG); [o.paste(c, (j % m * w, j // m * h)) for j, c in enumerate(G)]
        q = o.resize((wide, int(o.height * wide / o.width)), Image.LANCZOS) if o.width > wide else o; q.save(f'{out}/{k // n}.jpg', quality=90); o.save(f'{out}/{k // n}_full.jpg', quality=88); o.resize((int(o.width * .77 / px), int(o.height * .77 / px)), Image.LANCZOS).save(f'{out}/{k // n}_game.jpg', quality=94)
