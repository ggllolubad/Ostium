"""The folk who sit in the abbey's rooms (art/party/worlds/keeper_seated2.js), drawn from their scripts into the layers the room scripts lay
down: art/abbey_mock/ink3/folk/<name>/<NN_layer>.webp on the canvas 600 x 820, --px picture px to each (3: the nearest are shown at 2.5).
    python3 art/abbey_mock/ink3/seats.py && python3 tools/art/seated_draw.py [--px 3] [--module keeper_seated2] soldier boy ...
"""
import json, os, shutil, subprocess, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); PARTY = os.path.join(ROOT, 'art/party'); A = sys.argv[1:]
def opt(n, d): return A.pop(A.index(n) + 1) if n in A else d
PX = float(opt('--px', 3)); MOD = opt('--module', 'keeper_seated2'); OUT = opt('--out', os.path.join(ROOT, 'art/abbey_mock/ink3/folk')); keys = [a for a in A if not a.startswith('--')]
for k in keys:
    subprocess.run(['node', 'render_hd.js', 'render_rig.js', 'worlds/' + MOD, k], cwd=PARTY, check=True, env=dict(os.environ, HD=str(PX), RIG_SS=str(PX)))
    d = os.path.join(PARTY, 'out/rig/worlds/%s_%s' % (MOD, k)); r = json.load(open(os.path.join(d, 'rig.json'))); (W, H), (l, t, _, _) = r['canvas'], r.get('pad') or [0] * 4; o = os.path.join(OUT, k); shutil.rmtree(o, ignore_errors=True); os.makedirs(o)
    for x in r['layers']: Image.open(os.path.join(d, x['name'] + '.png')).convert('RGBA').crop([round(v * PX) for v in (l, t, l + W, t + H)]).save(os.path.join(o, x['name'] + '.webp'), quality=94, method=6)
    print(k, [x['name'] for x in r['layers']], flush=True)
