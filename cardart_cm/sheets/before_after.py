#!/usr/bin/env python3
# before_after.py <out dir> <render dir> <first number> <id>...: shipped art (left) against a new render (right), four cards per
# sheet at the shipped size; writes <out>/ba_NN.jpg and <out>/ba_key.json. Skips cards whose picture did not change.
import sys, json, os
from PIL import Image, ImageDraw, ImageChops, ImageStat
O, R, n0 = sys.argv[1], sys.argv[2], int(sys.argv[3]); ids = sys.argv[4:]; G = '/home/claude/ostium/'
c = json.load(open(G + 'data/cards.json')); c = c if 'bm_thrust' in c else {x['id']: x for x in (c if isinstance(c, list) else c['cards'])}
os.makedirs(O, exist_ok=True); L = []; same = []
for k in ids:
    if k not in c: continue
    a = Image.open(f"{G}assets/art/cards/{c[k].get('art', k)}.jpg").convert('RGB').resize((560, 306)); b = Image.open(f'{R}/{k}.jpg').convert('RGB')
    (L if sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) > 0.6 else same).append(k)
json.dump({str(n0 + i): k for i, k in enumerate(L)}, open(f'{O}/ba_key.json', 'w'), indent=0)
for s in range(0, len(L), 4):
    im = Image.new('RGB', (1128, 4 * 330), (20, 20, 20)); d = ImageDraw.Draw(im)
    for j, k in enumerate(L[s:s + 4]):
        y = j * 330; im.paste(Image.open(f"{G}assets/art/cards/{c[k].get('art', k)}.jpg").convert('RGB').resize((560, 306)), (0, y + 22)); im.paste(Image.open(f'{R}/{k}.jpg').convert('RGB'), (568, y + 22))
        d.text((4, y + 5), f'{n0 + s + j}. {c[k]["name"]}: now', fill=(255, 255, 0)); d.text((572, y + 5), 'new', fill=(255, 255, 0))
    im.save(f'{O}/ba_{s // 4:02d}.jpg', quality=88)
print(len(L), 'changed on', (len(L) + 3) // 4, 'sheets;', len(same), 'unchanged')
