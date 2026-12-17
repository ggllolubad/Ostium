#!/usr/bin/env python3
# make_sheet.py <batch> <title> <calling label>: builds sheets/<batch>/index.html + img/ (now_*.jpg, new_*.jpg)
import json, sys, os, shutil, html
CM = '/home/claude/cardart_cm'
B, title, label = sys.argv[1], sys.argv[2], sys.argv[3]
ideas = json.load(open(f'{CM}/sheets/ideas_{B}.json'))
cards = json.load(open('/home/claude/ostium/data/cards.json'))
RAR = {'K': 'Kit', 'C': 'Common', 'U': 'Uncommon', 'R': 'Rare', 'X': 'Relic', 'L': 'Legendary', 'B': 'Basic'}
order = {'K': 0, 'B': 0, 'C': 1, 'U': 2, 'R': 3, 'X': 4, 'L': 5}
skip = set(os.environ.get('SKIP', '').split(','))
ids = sorted((k for k in ideas if k not in skip), key=lambda k: (order.get(cards[k].get('rarity'), 9), cards[k]['name']))
D = f'{CM}/sheets/{B}'; os.makedirs(f'{D}/img', exist_ok=True)
for k in ids:
    shutil.copy(f"/home/claude/ostium/assets/art/cards/{cards[k].get('art', k)}.jpg", f'{D}/img/now_{k}.jpg')
    shutil.copy(f'{CM}/out/{B}/{k}.jpg', f'{D}/img/new_{k}.jpg')
rows = [{'id': k, 'name': cards[k]['name'], 'rar': RAR.get(cards[k].get('rarity'), ''), 'text': cards[k].get('text', ''), 'idea': ideas[k]} for k in ids]
tpl = open(f'{CM}/sheets/template.html').read()
out = tpl.replace('__TITLE__', html.escape(title)).replace('__LABEL__', html.escape(label)).replace('__N__', str(len(rows))).replace('__ROWS__', json.dumps(rows))
open(f'{D}/index.html', 'w').write(out)
print(D, len(rows))
