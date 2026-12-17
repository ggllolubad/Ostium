#!/usr/bin/env python3
# dif.py <B> <id>...: how far each re-render (out/<B>/<id>.jpg, 560 x 306) is from the art in the game: mean absolute
# difference and the share of pixels that moved by more than 40 levels. Unchanged cards need no review or shipping.
import json, sys, os
import numpy as np
from PIL import Image
CM = '/home/claude/cardart_cm'; G = '/home/claude/ostium'
c = json.load(open(f'{G}/data/cards.json')); L = c if isinstance(c, list) else c.get('cards', c)
cd = dict(L.items()) if isinstance(L, dict) else {x['id']: x for x in L}
B = sys.argv[1]
for k in sys.argv[2:]:
    n = f'{CM}/out/{B}/{k}.jpg'; o = f"{G}/assets/art/cards/{cd.get(k, {}).get('art', k)}.jpg"
    if not os.path.exists(n): print(f'{k}\tNORENDER'); continue
    if not os.path.exists(o): print(f'{k}\tNOART'); continue
    a = np.asarray(Image.open(n).convert('L'), dtype=np.int16); b = np.asarray(Image.open(o).convert('L'), dtype=np.int16)
    d = np.abs(a - b); print(f'{k}\t{d.mean():.1f}\t{(d > 40).mean() * 100:.1f}%')
