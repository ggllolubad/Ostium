"""see_things.py <folder of things> <out.jpg> [--k 1.5] [--bg 58524c] <name> ...: the things of menus_things.py / stop_things.py side by side on a plain ground with their shadow under them, k picture px for one of theirs, for a look before they go into the game"""
import json, os, sys
import numpy as np
from PIL import Image
a = sys.argv[1:]; k = float(a.pop(a.index('--k') + 1)) if '--k' in a else 1.; bg = a.pop(a.index('--bg') + 1) if '--bg' in a else '58524c'; a = [x for x in a if x[:2] != '--']; d, out, ns = a[0], a[1], a[2:]
D = json.load(open(os.path.join(d, 'things.json'))); ext = '.png' if os.path.exists(os.path.join(d, ns[0] + '.png')) else '.webp'; S = []
for n in ns:
    w = D[n]; im = Image.open(os.path.join(d, n + ext)).convert('RGBA'); px = im.width / w['w'][0]; sh = Image.open(os.path.join(d, n + '_s' + ext)).convert('RGB').getchannel(0).resize([round(v * px) for v in w['sw']]); W, H = sh.size; g = Image.new('RGB', (W, H), tuple(int(bg[i:i + 2], 16) for i in (0, 2, 4)))
    g = Image.fromarray((np.asarray(g) * (np.asarray(sh, np.float32) / 255)[..., None]).astype(np.uint8)).convert('RGBA'); g.alpha_composite(im, (max(0, round((w['o'][0] - w['so'][0]) * px)), max(0, round((w['o'][1] - w['so'][1]) * px)))); S.append(g.convert('RGB').resize((round(W * k), round(H * k))))
R = Image.new('RGB', (sum(s.width for s in S), max(s.height for s in S)), '#222'); x = 0
for s in S: R.paste(s, (x, R.height - s.height)); x += s.width
R.save(out, quality=90); print(out, R.size)
