"""table.py: writes data/world_maps.json: every map's inks, how it opens, and where its pictures lie (from assets/art/map/worlds/*.json, which it then removes)"""
import json, os
R = '/home/claude/ostium/'; W = R + 'assets/art/map/worlds/'; F = R + 'data/world_maps.json'; old = json.load(open(F)) if os.path.exists(F) else {}
C = lambda s: dict(zip('ink fill red redt road text halo rub wash roll'.split(), s.split()))
# ink: the blot under a mark, its dark lines. fill: its faces. red: rings, crowns, the pennant. redt: red words. road, text. halo: the thin edge round every stroke. rub: the ground rubbed back round a mark. wash: solid blacks on a blot. roll: the paper's edge
P = dict(
 drowned='101a1e ece9d6 ff7a4c ffa27c f3f0dc f3efdf 0c161a 1a2c30 93a99e 5d7276', mire='17160d efe7c4 ff6f3c ffa070 f0e8bf f2ebcb 14140b 24210f a59a62 7a6a44', baths='2a1210 f6eee6 c4101a 98101a 2a1210 2a1210 efe4da e6d8cd b08a80 c9b8ae',
 pits='0f1114 ecebe0 ff6a40 ff9a78 f3f2ea f3f2ea 0e1013 1e2127 9a9c9c 3c4148', foundry='140e0a f4e8c8 b80f10 7c0c0c 120d0a 120d0a f0d8a0 d8b878 b09a68 a08048', coast='101418 f0ecde ff6844 ffa080 f1eee0 f3f0e4 0e1418 25323a 9aa6aa 8d9498',
 fleet='101a20 f4f7f5 c4121c a4121c 0f171c 0f171c eaf3f6 dce8ec 90a4ac bcd0d8', rime='17181c f0ece2 c81c1a a01816 17181c 15161a e6e3da d2cfc6 9a9890 a8a49a', barrow='14181a eef0ea ff8048 ffa478 f4f6f2 f4f6f2 0f1416 2a3134 9aa39c 6d7376',
 hive='17130e f4ecd6 b41412 8c0e0d 16120d 16120d efe6d0 e0d8c2 a09478 b0a488', spire='0a1020 e9eef0 ff7e4e ffa884 ecf2f4 eef3f5 070c18 0e1626 86a4b0 8a7a58', silence='16181d f7f7f4 c4111e a50f1a 15171c 14161b f4f6f7 eef1f1 9aa0a6 a8a7a0',
 pyre='1a0e0b ece5d9 b60d16 84090f 1d0f0b 1b0e0a e2dbd0 d6cfc3 a0968a a59d90', garden='12170b f0eed0 ff5e50 ffa090 f0efcc f2f1d4 0d1207 1b2410 a8b078 6a7444', sky='140d10 f8ecc8 b00c14 780a10 120c10 120c10 f2d894 dcb868 b89a60 5a3a28')
LIGHT = 'baths foundry fleet rime hive silence pyre sky'.split(); OPEN = dict(baths='wipe', pits='wipe', fleet='wipe', sky='turn', foundry='turn')
FILM = dict(baths=['e8e4e0', 'b8aca6'], pits=['8a8478', '4c4a46'], fleet=['f4fafc', 'b4ccd6'])
BURN = [[y, round(1010 + 46 * __import__('math').sin(y / 74.) + 30 * __import__('math').sin(y / 31. + 1) - (y - 500) * .16, 1)] for y in range(100, 921, 20)]
SHIFT = dict(baths=[(-30, 78), (0, 0)], coast=[(-80, 60), (0, 10)], foundry=[(-15, 0), (0, 32)], pits=[(0, 0), (28, 40)], barrow=[(0, 0), (0, 70)], garden=[(0, 0), (-20, -210)], mire=[(-16, -10), (16, 4)], spire=[(0, 0), (42, 8)], hive=[(0, -62), (0, 0)], fleet=[(-8, 0), (0, 0)])      # clear of the marks, the ruler's name and the key
out = {'wipe': [[60, 250], [780, 190], [1540, 240], [1500, 400], [800, 420], [70, 440], [110, 610], [820, 600], [1540, 620], [1480, 800], [760, 810], [60, 800]], 'worlds': {}}
for w, p in P.items():
    d = C(p); d['light'] = w in LIGHT; d['open'] = OPEN.get(w, 'unroll'); o = old.get('worlds', {}).get(w, {})
    if w in FILM: d['film'] = FILM[w]
    if w == 'coast': d['bands'] = [[514, 100, 606, 916], [26, 468, 1580, 556], [0, 100, 76, 916]]; d['other'] = C('121417 f0ecde c4121a 98121a 111316 101214 dcdcd2 c6c6ba 9aa2a4 8d9498')   # the pale cross of the ensign
    if w == 'rime': d['burn'] = BURN; d['other'] = {k: v for k, v in C('0f0c0b f0ece2 ff6a40 ff9468 efe6d8 f2e9dc 0f0c0a 1f1916 9a9890 3c322b').items()}
    for k, f in (('rect', w), ('things', 'things_' + w)):
        q = W + f + '.json'; d[k] = json.load(open(q)) if os.path.exists(q) else o.get(k, []); 
        if os.path.exists(q):
            os.remove(q)
            if k == 'things': d[k] = [[r[0] + a, r[1] + b, r[2], r[3]] for r, (a, b) in zip(d[k], SHIFT.get(w, [(0, 0)] * 2))]
    out['worlds'][w] = d
# where each ruler's darks end and lights begin, so that every one comes out in three tones of ink (map_figure.gdshader)
import numpy as np; from PIL import Image; R = os.path.dirname(F) + '/../'; out['rulers'] = {}
for w, v in json.load(open(R + 'data/worlds.json')).get('worlds', json.load(open(R + 'data/worlds.json'))).items():
    for b in (v.get('bosses') or []) if isinstance(v, dict) else []:
        q = R + f'assets/art/rigs_li/{b}/full.webp'
        if os.path.exists(q): im = Image.open(q).convert('RGBA'); im.thumbnail((300, 300)); z = np.asarray(im).astype(float) / 255; g = (z[..., :3] @ [.3, .59, .11])[z[..., 3] > .6]; lo, hi = max(.06, np.percentile(g, 34)), np.percentile(g, 72); out['rulers'][b] = [round(float(lo), 3), round(float(max(hi, lo + .05)), 3)]
json.dump(out, open(F, 'w'), indent=1); print(len(out['worlds']), [w for w, d in out['worlds'].items() if not d['rect'] or len(d['things']) != 2])
