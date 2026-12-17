#!/usr/bin/env python3
# make_sheet_ex.py: the exhaust set's review sheet (new cards: no current art). Merges ideas_ex.json and ideas_ey.json.
# SKIP=id,id leaves cards off. Rows come from exhaust_cards.json (name, calling, what it does).
import json, os, shutil, html
from PIL import Image, ImageDraw
CM = '/home/claude/cardart_cm'
info = json.load(open(f'{CM}/sheets/exhaust_cards.json')); skip = set(os.environ.get('SKIP', '').split(','))
D = f'{CM}/sheets/exh'; os.makedirs(f'{D}/img', exist_ok=True)
ph = Image.new('RGB', (560, 306), (38, 34, 30)); d = ImageDraw.Draw(ph); d.text((214, 146), 'New card: no current art', fill=(150, 140, 125)); ph.save(f'{D}/img/now_new.jpg', quality=80)
rows = []
order = list(info)
for B in ('ex', 'ey'):
    p = f'{CM}/sheets/ideas_{B}.json'
    if not os.path.exists(p): continue
    for k, idea in json.load(open(p)).items():
        if k in skip or k not in info or not os.path.exists(f'{CM}/out/{B}/{k}.jpg'): continue
        shutil.copy(f'{CM}/out/{B}/{k}.jpg', f'{D}/img/new_{k}.jpg'); shutil.copy(f'{D}/img/now_new.jpg', f'{D}/img/now_{k}.jpg')
        rows.append({'id': k, 'name': info[k]['name'], 'rar': info[k]['cls'].capitalize(), 'text': info[k]['does'], 'idea': idea})
rows.sort(key=lambda r: order.index(r['id']))
tpl = open(f'{CM}/sheets/template.html').read()
out = tpl.replace('__TITLE__', 'Exhaust set card art').replace('__LABEL__', 'Exhaust set').replace('__N__', str(len(rows))).replace('__ROWS__', json.dumps(rows))
open(f'{D}/index.html', 'w').write(out); print(D, len(rows))
