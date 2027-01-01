"""see_cover.py <folder of things> <out.jpg> [--k 1] [--bg 58524c] <thing> <cover> [<thing> <cover> ...]: stop_things.py's covers (snow, ash, moss) laid over their thing as the game lays them"""
import json, os, sys
from PIL import Image
a = sys.argv[1:]; k = float(a.pop(a.index('--k') + 1)) if '--k' in a else 1.; bg = a.pop(a.index('--bg') + 1) if '--bg' in a else '58524c'; a = [x for x in a if x[:2] != '--']; d, out, ns = a[0], a[1], a[2:]; D = json.load(open(os.path.join(d, 'things.json'))); S = []
ext = '.png' if os.path.exists(os.path.join(d, ns[0] + '.png')) else '.webp'
for n, c in zip(ns[::2], ns[1::2]):
    w, v = D[n], D[c]; i = Image.open(os.path.join(d, n + ext)).convert('RGBA'); j = Image.open(os.path.join(d, c + ext)).convert('RGBA'); px = i.width / w['w'][0]; x0, y0 = [min(w['o'][t], v['o'][t]) - 20 for t in (0, 1)]; x1, y1 = [max(w['o'][t] + w['w'][t], v['o'][t] + v['w'][t]) + 20 for t in (0, 1)]; g = Image.new('RGBA', (round((x1 - x0) * px), round((y1 - y0) * px)), '#' + bg)
    g.alpha_composite(i, (round((w['o'][0] - x0) * px), round((w['o'][1] - y0) * px))); g.alpha_composite(j, (round((v['o'][0] - x0) * px), round((v['o'][1] - y0) * px))); S.append(g.convert('RGB').resize((round(g.width * k), round(g.height * k))))
R = Image.new('RGB', (sum(s.width for s in S), max(s.height for s in S)), '#222'); x = 0
for s in S: R.paste(s, (x, R.height - s.height)); x += s.width
R.save(out, quality=90); print(out, R.size)
