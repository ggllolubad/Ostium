"""The loot that lies on the floor after a fight (scripts/spoils_view.gd): every thing of items3d seen by the floor's camera, each a picture and its shadows, lit plainly; the game tints them with the room's light.
    python3 tools/art/spoils_things.py [ids, or families: w_ a_ t_ r_ rl_ coin_ purse_ rx_]      nothing named: all
Writes assets/art/spoils/things/<id>.webp, <id>_s.webp (red: light left at rest, green: when lifted) and things.json {id: {o, w, so, sw}} in stage px round the place it lies at (as shoot.py)."""
import json, os, sys
from multiprocessing import get_context
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'items3d'))
import shoot, spoils, rulers, kit
from PIL import Image
OUT = sys.argv.pop(sys.argv.index('--out') + 1) if '--out' in sys.argv else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets/art/spoils/things')
def clean(s, long=False):
    """the ground's own grain is no shadow: what the rim of the picture shows is full light"""
    import numpy as np
    a = np.asarray(s).astype(np.float32); h, w = a.shape[:2]
    for c in (0, 1):
        q = a[..., c]; r = np.concatenate([q[12:16, 12:-12].ravel(), q[-16:-12, 12:-12].ravel(), q[12:-12, 12:16].ravel(), q[12:-12, -16:-12].ravel()]); a[..., c] = np.clip(q * 255 / max(1, np.percentile(r, 30)), 0, 255)
    if long: x = np.minimum(np.arange(w), w - 1 - np.arange(w))[None]; y = np.minimum(np.arange(h), h - 1 - np.arange(h))[:, None]; k = np.clip(np.minimum(x, y) / 60., 0, 1)[..., None]; a[..., :2] = 255 - (255 - a[..., :2]) * k * k * (3 - 2 * k)      # a long shadow thins out before the picture ends
    return a.astype(np.uint8)


if '--out' in sys.argv: sys.argv.remove('--out')
os.makedirs(OUT, exist_ok=True)
G = ['stone', '#75767a', '#57585c', [0, .7, 0]]
J = dict(camera=dict(cx=0.0, cz=0.0, E=1.4256, HZ=500, FL=1400, th=0.0, ph=1.10), top=0.0,
         light=dict(lamps=[[[-1.1, 1.5, 1.5], '#ffffff', 2.6, .16, .16], [[1.4, 1.6, -.6], '#dfe6f2', .6, .5, .16]], amb=[.22, .23, .26], expo=1.0, vig=0.0, focus=[0, .05]))
WIDE = [('coin', .052), ('purse', .25), ('r_', .118), ('rl_', .19), ('t_', .17), ('w_', .27), ('a_', .25), ('fl_', .15), ('rx_', .55), ('', .22)]     # metres; the last for bread, candles and the like
f = os.path.join(OUT, 'things.json'); T = json.load(open(f)) if os.path.exists(f) else {}
want = sys.argv[1:] or [p for p, _ in WIDE if p]
def one(id):
    m = next(v for p, v in WIDE if id.startswith(p)); im, sh, w = shoot.quiet(shoot.shoot, J, id, dict(at=[800, 640], y=0.0, m=m, ground=G), 3.4 if id.startswith('rx_') else 2.4); sh = clean(sh, id.startswith('rx_'))      # a ruler's thing is seen from nearer at the end
    Image.fromarray(im, 'RGBA').save(os.path.join(OUT, id + '.webp'), quality=92, method=6); Image.fromarray(sh, 'RGB').save(os.path.join(OUT, id + '_s.webp'), quality=88, method=6); print(id, w['w'], flush=True); return id, w


L = [id for id in kit.MODELS if any(id == q or (q.endswith('_') and id.startswith(q)) or (len(sys.argv) < 2 and id.startswith(q)) for q in want)]
with get_context('fork').Pool(int(os.environ.get('JOBS', '1'))) as pool: T.update(dict(pool.imap_unordered(one, L)))
json.dump(T, open(f, 'w'), separators=(',', ':'), sort_keys=True)
