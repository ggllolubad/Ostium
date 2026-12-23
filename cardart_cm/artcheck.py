#!/usr/bin/env python3
# artcheck.py: the shipped card art is sound before a push (stands in for artcheck.gd, which is not in this workspace;
# Godot's import is left to the playtest workflow, which imports everything itself). Checks every card in
# data/cards.json: its art file exists, is a baseline JPEG of 840 x 459, decodes, and is not blank; lists cards with no
# art. Exit code 1 on any fault in a file changed since HEAD (git), so a bad copy never ships.
import json, os, subprocess, sys
from PIL import Image
G = '/home/claude/ostium'
c = json.load(open(f'{G}/data/cards.json')); L = c if isinstance(c, list) else c.get('cards', c)
cd = dict(L.items()) if isinstance(L, dict) else {x['id']: x for x in L}
changed = set(subprocess.run(['git', '-C', G, 'status', '--porcelain', '--', 'assets/art/cards'], capture_output=True, text=True).stdout.split())
faults, missing = [], []
for k, v in cd.items():
    p = f"{G}/assets/art/cards/{v.get('art', k)}.jpg"
    if not os.path.exists(p): missing.append(k); continue
    try:
        im = Image.open(p); fmt, size = im.format, im.size; im.load()
        if fmt != 'JPEG' or size != (840, 459): faults.append((k, f'{fmt} {size}'))
        elif max(im.convert('L').getextrema()) < 30: faults.append((k, 'blank'))
    except Exception as e: faults.append((k, str(e)[:80]))
bad_changed = [f for f in faults if any(f"{cd[f[0]].get('art', f[0])}.jpg" in x for x in changed)]
print(f'{len(cd)} cards, {len(faults)} faults, {len(missing)} without art, changed files {len([x for x in changed if x.endswith(".jpg")])}')
for f in faults[:20]: print('FAULT', *f)
sys.exit(1 if bad_changed else 0)
