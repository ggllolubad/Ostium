#!/usr/bin/env python3
# ship.py: copy finished renders into the game (assets/art/cards/<art>.jpg). Sources: ship_passed.json (cards on review
# sheets) plus the interim art for cards that had none (MISSING_SRC). Cards with element variants (<art>_<elem>.jpg) are
# left alone so a card never shows new art in one element and old art in another. Prints what it did.
import json, os, glob, shutil, sys
CM = '/home/claude/cardart_cm'; G = '/home/claude/ostium'
c = json.load(open(f'{G}/data/cards.json')); L = c if isinstance(c, list) else c.get('cards', c)
cd = dict(L.items()) if isinstance(L, dict) else {x['id']: x for x in L}
# the reviewed image itself (the sheet's copy), not whatever is in out/ now
src = {k: f'{CM}/{p}' for k, p in json.load(open(f'{CM}/ship_passed_paths.json')).items()}
# re-renders reviewed after the heroes' redesign (Dec 17): {card id: render path}, these win over the sheet copies
if os.path.exists(f'{CM}/ship_rerender.json'): src.update({k: f'{CM}/{p}' for k, p in json.load(open(f'{CM}/ship_rerender.json')).items()})
src = {k: p for k, p in src.items() if os.path.exists(p)}   # sheet copies of cards already shipped are not kept on disk
ALIAS = {'blood_debt': 'blood_debt_token'}          # render id -> card id
for B in ('ey', 'ex', 'cu', 'cv'):                   # interim art for cards with no art at all
    for p in glob.glob(f'{CM}/out/{B}/*.jpg'):
        k = os.path.basename(p)[:-4]; k = ALIAS.get(k, k)
        NEWIDS = set(open(f'{CM}/ship_newids.txt').read().split()) if os.path.exists(f'{CM}/ship_newids.txt') else set()
        if k in cd and k not in src and (not os.path.exists(f"{G}/assets/art/cards/{cd[k].get('art', k)}.jpg")): src[k] = p
if len(sys.argv) > 1: src = {k: p for k, p in src.items() if k in sys.argv[1:]}   # ship.py <id>...: only these (a card still being repaired keeps an old entry in ship_rerender)
new = upd = skip = 0; skipped = []
for k, p in sorted(src.items()):
    art = cd[k].get('art', k); dst = f'{G}/assets/art/cards/{art}.jpg'
    EL = ('fire', 'water', 'frost', 'lightning', 'toxin', 'void'); vs = {e: f'{p[:-4]}_{e}.jpg' for e in EL}
    # an attuned card ships its plain picture and all six element versions together, and only when named on the command line
    if len(sys.argv) > 1 and all(os.path.exists(v) for v in vs.values()):
        for e, v in vs.items(): shutil.copy(v, f'{G}/assets/art/cards/{art}_{e}.jpg')
        shutil.copy(p, dst); upd += 1; continue
    if any(os.path.exists(f'{G}/assets/art/cards/{art}_{e}.jpg') for e in ('fire', 'water', 'frost', 'lightning', 'toxin', 'void')): skip += 1; skipped.append(k); continue   # exact element names: or_bind_fate is another card, not a variant of or_bind
    if os.path.exists(dst): upd += 1
    else: new += 1
    shutil.copy(p, dst)
print(f'new {new}, replaced {upd}, skipped (element variants) {skip}')
old = json.load(open(f'{CM}/ship_skipped.json')) if os.path.exists(f'{CM}/ship_skipped.json') else []
json.dump(sorted(set(old) | set(skipped)), open(f'{CM}/ship_skipped.json', 'w'))   # the element-variant cards still owed (Step 2)
miss = [k for k, v in cd.items() if not os.path.exists(f"{G}/assets/art/cards/{v.get('art', k)}.jpg")]
print('still missing:', len(miss))
