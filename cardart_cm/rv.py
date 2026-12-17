#!/usr/bin/env python3
# rv.py <B> <id>...: one review image per card for a re-render check: the new render at full size (1120 x 612) above,
# the art now in the game at its own size (560 x 306) below left, the card's name and text below right.
# Writes /tmp/rv/<id>.jpg.
import json, os, sys, textwrap
from PIL import Image, ImageDraw
CM = '/home/claude/cardart_cm'; G = '/home/claude/ostium'
c = json.load(open(f'{G}/data/cards.json')); L = c if isinstance(c, list) else c.get('cards', c)
cd = dict(L.items()) if isinstance(L, dict) else {x['id']: x for x in L}
B = sys.argv[1]; os.makedirs('/tmp/rv', exist_ok=True)
for k in sys.argv[2:]:
    new = f'{CM}/out/{B}/_full/{k}.png'
    if not os.path.exists(new): print('no render', k); continue
    im = Image.new('RGB', (1120, 612 + 316), (24, 24, 24)); im.paste(Image.open(new).convert('RGB'), (0, 0))
    v = cd.get(k, {}); old = f"{G}/assets/art/cards/{v.get('art', k)}.jpg"
    if os.path.exists(old): im.paste(Image.open(old).convert('RGB'), (0, 622))
    d = ImageDraw.Draw(im); y = 628
    for line in [f"{k}  ({v.get('name', '?')})"] + textwrap.wrap(str(v.get('text', '')), 60):
        d.text((572, y), line, fill=(230, 230, 230)); y += 14
    im.save(f'/tmp/rv/{k}.jpg', quality=84)
