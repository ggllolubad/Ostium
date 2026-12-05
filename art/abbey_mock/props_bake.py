#!/usr/bin/env python3
"""Bake the abbey's props and animals (props_kit.js) into cropped sprites for the scenes.
    python3 art/abbey_mock/props_bake.py [only-prefix]
Writes art/party/out/props/<name>.png and manifest.json (each sprite's size, its anchor inside the crop, px per metre,
and whether it hangs from its anchor). ring.js and interior.js place them through creatures.js."""
import json, os, subprocess, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'party', 'out', 'props')
WORK = os.path.join(OUT, 'svg')
only = sys.argv[1] if len(sys.argv) > 1 else ''
os.makedirs(WORK, exist_ok=True)
subprocess.run(['node', os.path.join(HERE, 'props_kit.js'), WORK], check=True)
man = json.load(open(os.path.join(WORK, 'manifest.json')))
names = [n for n in man if n.startswith(only)]
args = []
for n in names:
    args += [os.path.join(WORK, n + '.svg'), os.path.join(WORK, n + '.png'), '1']
for i in range(0, len(args), 60):   # a few dozen per browser
    subprocess.run(['node', 'scenes/render.js'] + args[i:i + 60], cwd=os.path.join(HERE, '..', 'party'), check=True, stdout=subprocess.DEVNULL)
mpath = os.path.join(OUT, 'manifest.json')
res = json.load(open(mpath)) if os.path.exists(mpath) and only else {}
for n in names:
    im = Image.open(os.path.join(WORK, n + '.png')).convert('RGBA')
    bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    x0, y0, x1, y1 = bb[0] - 3, bb[1] - 3, bb[2] + 3, bb[3] + 3
    im.crop((x0, y0, x1, y1)).save(os.path.join(OUT, n + '.png'), optimize=True)
    m = man[n]
    res[n] = {'w': x1 - x0, 'h': y1 - y0, 'ax': m['anchor'][0] - x0, 'ay': m['anchor'][1] - y0, 'ppm': m['ppm'], 'top': m['top']}
json.dump(res, open(mpath, 'w'), indent=0)
print(len(names), 'sprites ->', OUT)

# Brother Fenn at his counter (worlds/keepers_yard.js fenn_counter): his rig's layers composed into the body, which the
# interior clips at the counter's far edge, and the forearms and hands, which lie over the counter's top
rig_dir = os.path.join(HERE, '..', 'party', 'out', 'rig', 'worlds', 'keepers_yard_fenn_counter')
if not only or only == 'fenn':
    subprocess.run(['node', 'render_rig.js', 'worlds/keepers_yard', 'fenn_counter'], cwd=os.path.join(HERE, '..', 'party'), check=True, stdout=subprocess.DEVNULL)
    rig = json.load(open(os.path.join(rig_dir, 'rig.json')))
    body = Image.new('RGBA', tuple(rig['canvas'])); arms = Image.new('RGBA', tuple(rig['canvas']))
    for l in sorted(rig['layers'], key=lambda l: l['z']):
        (arms if l['bone'].startswith(('arm', 'forearm', 'hand')) else body).alpha_composite(Image.open(os.path.join(rig_dir, l['name'] + '.png')).convert('RGBA'))
    body.save(os.path.join(rig_dir, 'body.png')); arms.save(os.path.join(rig_dir, 'arms.png'))
    print('fenn at the counter ->', rig_dir)
