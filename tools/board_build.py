#!/usr/bin/env python3
"""Builds the design board's art library: board/img/sheets/*.jpg and board/catalog.json."""
import json, os, glob
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
A, B = R + 'assets/art/', R + 'board/'
J = lambda f: json.load(open(R + 'data/' + f + '.json'))
cards, enemies, heroes, worlds, run = (J(f) for f in ['cards', 'enemies', 'heroes', 'worlds', 'run'])
BG = (33, 23, 15)
os.makedirs(B + 'img/sheets', exist_ok=True)
sheets, items = {}, []

def figure(key, limit):
    f = R + f'data/rigs_li/{key}.json'
    if not os.path.exists(f): return None
    d = json.load(open(f)); W, H = d['canvas']; s = min(1, limit / max(W, H))
    im = Image.new('RGBA', (int(W * s) + 400, int(H * s) + 400))
    for l in sorted(d['layers'], key=lambda l: l['z']):
        p = A + f"rigs_li/{key}/{l['name']}.webp"
        if not os.path.exists(p): continue
        t = Image.open(p).convert('RGBA'); sz = l.get('size') or t.size
        t = t.resize((max(1, round(sz[0] * s)), max(1, round(sz[1] * s))), Image.LANCZOS)
        im.alpha_composite(t, (max(0, round(l['pos'][0] * s) + 200), max(0, round(l['pos'][1] * s) + 200)))
    b = im.getbbox()
    return im.crop(b) if b else None

def load(p): return Image.open(p).convert('RGBA') if os.path.exists(p) else None

def sheet(name, rows, w, h, c, r, q=82):
    """rows: (item dict, picture or None). Pictures are fitted into w x h tiles."""
    have = [x for x in rows if x[1] is not None]
    for it, t in rows:
        if t is None: items.append(it)
    for p in range(0, len(have), c * r):
        chunk = have[p:p + c * r]; key = f'{name}{p // (c * r)}'
        nr = (len(chunk) + c - 1) // c
        im = Image.new('RGB', (w * c, h * nr), BG)
        for i, (it, t) in enumerate(chunk):
            t = t.copy(); t.thumbnail((w, h), Image.LANCZOS)
            im.paste(t, (i % c * w + (w - t.width) // 2, i // c * h + (h - t.height) // 2), t)
            it['sp'] = [key, i % c, i // c]; items.append(it)
        im.save(B + f'img/sheets/{key}.jpg', quality=q)
        sheets[key] = {'w': w, 'h': h, 'c': c, 'r': nr}

def item(i, name, kind, about):
    return {'id': i, 'name': name, 'kind': kind, 'about': about, 'order': len(items) + 1}

# heroes: one file each, written beside the sheets
for k, h in heroes.items():
    for key, nm in [(k, h['name'])] + [(f'{k}__{p}', n) for p, n in h['subclasses'].items()]:
        it = item('hero-' + key, nm, 'Heroes' if key == k else 'Paths',
                  'Base calling.' if key == k else f"A path of the {h['name']}.")
        if os.path.exists(B + f'img/hero-{key}.jpg'):
            it['file'] = f'img/hero-{key}.jpg'; it['thumb'] = f'img/thumb/hero-{key}.jpg'
        items.append(it)

seen, rows = set(), []
def foe(k, where):
    if k in seen or k not in enemies: return
    seen.add(k); e = enemies[k]
    rows.append((item('foe-' + k, e['name'], 'Bosses' if e['tier'] == 'boss' else 'Foes',
                      f"{where}. {e['tier'].title()}, {e['hp']} HP."), figure(k, 480)))
for w, v in sorted(worlds.items(), key=lambda x: (x[1].get('act', 9), x[1].get('story', 99))):
    for k in v['bosses'] + v['elites'] + v['foes']: foe(k, v['name'])
for k in enemies: foe(k, 'Summons and other')
sheet('foes', rows, 480, 480, 4, 4)

order = list(heroes) + ['shared']
def clsname(c):
    if c.startswith('world_'): return 'World'
    return heroes[c]['name'] if c in heroes else c.title()
keys = sorted([k for k in cards if not k.endswith('+')],
              key=lambda k: (order.index(cards[k]['cls']) if cards[k]['cls'] in order else 99, cards[k]['name']))
rows = []
for k in keys:
    c = cards[k]
    rows.append((item('card-' + k, c['name'], 'Cards', f"{clsname(c['cls'])} card. {c.get('cost', '')} vigour. {c.get('text', '')}"),
                 load(A + f"cards/{c.get('art', k)}.jpg") or load(A + f'cards/{k}.jpg')))
sheet('cards', rows, 560, 306, 4, 6)

rows = []
for r in sorted(f[:-9] for f in os.listdir(A + 'rooms') if f.endswith('_far.webp')):
    base = None
    for suf in ['far', 'mid', 'fore']:
        t = load(A + f'rooms/{r}_{suf}.webp')
        if t is None: continue
        t = t.resize((1600, 519), Image.LANCZOS)
        if base is None: base = t
        else: base.alpha_composite(t)
    w = r.split('_')[0]
    rows.append((item('room-' + r, r.replace('_', ' ').title(), 'Rooms',
                      worlds[w]['name'] if w in worlds else 'Drowned Kingdom and other'), base))
sheet('rooms', rows, 1600, 519, 1, 5)

rows = []
for e in run['events']:
    w = e['id'].split('_')[0]
    rows.append((item('event-' + e['id'], e['title'], 'Events', (worlds[w]['name'] if w in worlds else 'General') + '. ' + e['text']),
                 load(A + f"events/{e['id']}.webp")))
sheet('events', rows, 800, 720, 3, 3)

rows = []
for kind, d in [('Relics', run['relics']), ('Gear', run['gear'])]:
    for k, v in d.items():
        rows.append((item('item-' + k, v['name'], kind, v.get('text', '')), load(A + f'icons/{k}.png')))
sheet('items', rows, 384, 384, 6, 6, 88)

# screens: the pictures kept for the store page and README
for p in sorted(glob.glob(R + 'docs/media/*.jpg')):
    n = os.path.basename(p)[:-4]; shot = n.startswith('screenshot_')
    im = Image.open(p).convert('RGB'); im.thumbnail((2000, 2000), Image.LANCZOS)
    im.save(B + f'img/sheets/screen_{n}.jpg', quality=85)
    s = im.copy(); s.thumbnail((360, 360)); s.save(B + f'img/sheets/thumb_{n}.jpg', quality=82)
    name = (n.split('_', 2)[2] if shot else n.replace('_', ' ')).title()
    it = item('screen-' + n, name, 'Windows' if shot else 'Things', 'Saved picture from docs/media. It may be older than the current build.')
    it['file'] = f'img/sheets/screen_{n}.jpg'; it['thumb'] = f'img/sheets/thumb_{n}.jpg'; items.append(it)

json.dump({'sheets': sheets, 'items': items}, open(B + 'catalog.json', 'w'), separators=(',', ':'), ensure_ascii=False)
import collections
print(collections.Counter(i['kind'] for i in items))
print('no picture:', [i['id'] for i in items if 'sp' not in i and 'file' not in i])
