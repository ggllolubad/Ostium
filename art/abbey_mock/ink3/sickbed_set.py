"""What the game shows of The Empty Sickbed (scripts/sickbed_view.gd): assets/art/events/sickbed.
    python3 sickbed_set.py [--from dir]      draws sickbed.py six times (about ten minutes on two cores), or takes the drawings kept in dir
ground: the place with all that can be taken gone. near_ab: the flags before the bed with the bottle (a) and the salve (b) there or not; so the shadows of what is left are always right. stuff: what is in
the chest. lit_*: the light that comes to a thing pointed at, to be ADDED to the picture. place.json: where these lie, what can be pressed, and the nets the words are laid through (scripts/laid_ink.gd)."""
import json, os, subprocess, sys
import cv2, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../../assets/art/events/sickbed'); PX, WIN = 2.4, (-160, -100, 1760, 1100)
kept = sys.argv[sys.argv.index('--from') + 1] if '--from' in sys.argv else None; D = kept or '/tmp/sickbed'; os.makedirs(D, exist_ok=True); os.makedirs(OUT, exist_ok=True)
NEAR, STUFF = (800, 640, 1760, 960), (1150, 560, 1470, 730)


def draw(name, gone, ids=False):
    if kept and os.path.exists(f'{D}/{name}.png'): return
    e = dict(os.environ, WAY_HZ='372', WAY_WIN=','.join(map(str, WIN)), WAY_GONE=gone); e.update({'WAY_IDS': f'{D}/ids.npz'} if ids else {}); subprocess.run([sys.executable, 'sickbed.py', f'{D}/{name}.png', str(PX)], cwd=H, env=e, check=True, stdout=subprocess.DEVNULL); print(name, flush=True)


draw('all', '', True); draw('11', 'stuff'); draw('10', 'salve,stuff'); draw('01', 'bottle,stuff'); draw('00', 'bottle,salve,stuff')
load = lambda n: np.asarray(Image.open(f'{D}/{n}.png').convert('RGB')); px = lambda r: tuple(int(round((v - WIN[i % 2]) * PX)) for i, v in enumerate(r)); cut = lambda a, r: a[px(r)[1]:px(r)[3], px(r)[0]:px(r)[2]]
save = lambda a, n, q=93: Image.fromarray(a).save(f'{OUT}/{n}.webp', quality=q, method=6)
J = {'ground': [WIN[0], WIN[1], WIN[2] - WIN[0], WIN[3] - WIN[1]], 'near': [NEAR[0], NEAR[1], NEAR[2] - NEAR[0], NEAR[3] - NEAR[1]], 'stuff': [STUFF[0], STUFF[1], STUFF[2] - STUFF[0], STUFF[3] - STUFF[1]], 'lit': {}}
G = load('00'); save(G, 'ground')


def soft(a, b, reach=9):
    """how much of a differs from b, as a soft-edged cover: outside it nothing is drawn twice"""
    d = (np.abs(a.astype(np.int16) - b).max(2) > 3).astype(np.uint8); d = cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); d = cv2.dilate(d, np.ones((reach * 2 + 1,) * 2, np.uint8)).astype(np.float32); return (np.clip(cv2.GaussianBlur(d, (0, 0), reach / 2.2), 0, 1) * 255).astype(np.uint8)


for n in ('11', '10', '01'): a, g = cut(load(n), NEAR), cut(G, NEAR); save(np.dstack([a, soft(a, g)]), 'near_' + n)
a, g = cut(load('all'), STUFF), cut(load('11'), STUFF); save(np.dstack([a, soft(a, g)]), 'stuff')
# ---- the light brought to a thing
im = load('all').astype(np.float32) / 255; ids = np.load(f'{D}/ids.npz'); k = PX
for n in ('bottle', 'salve', 'bed', 'chest'):
    m = ids[n].astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), .6); near = cv2.GaussianBlur(m, (0, 0), 26 * k); e = np.clip(m - cv2.GaussianBlur(np.roll(m, (int(3 * k), int(4 * k)), (0, 1)), (0, 0), 2.0 * k), 0, 1)[..., None]
    lit = im * (.80 * m + .30 * near)[..., None] * np.clip(1 - im.max(2, keepdims=True), 0, 1) ** .8 + np.array([1., .62, .28], np.float32) * e * (.12 + im) * .8; lit = np.clip(np.minimum(lit, 1 - im), 0, 1)
    ys, xs = np.where(lit.max(2) > .012); x0, x1, y0, y1 = xs.min() // 24 * 24, min((xs.max() // 24 + 1) * 24, im.shape[1]), ys.min() // 24 * 24, min((ys.max() // 24 + 1) * 24, im.shape[0]); q = lit[y0:y1, x0:x1]; f = np.ones(q.shape[:2], np.float32)
    for ax in (0, 1): r = np.minimum(np.arange(q.shape[ax]), np.arange(q.shape[ax])[::-1]) / 24.; r = np.clip(r, 0, 1); f *= r[:, None] if ax == 0 else r[None, :]
    if x1 >= im.shape[1]: f[:, -24:] = f[:, -25:-24]
    q = cv2.resize(q * f[..., None], ((x1 - x0) * 2 // 3, (y1 - y0) * 2 // 3), interpolation=cv2.INTER_AREA); save((q * 255 + .5).astype(np.uint8), 'lit_' + n, 92); J['lit'][n] = [round(float(v), 2) for v in (x0 / k + WIN[0], y0 / k + WIN[1], (x1 - x0) / k, (y1 - y0) / k)]
# ---- the words' places: each is written flat in its own rectangle of the sheet and seen lying on the thing it is written on
import table_cam as tc
cam = tc.Cam(cx=0, cz=-.42, E=1.62, HZ=372, FL=1640, th=0., ph=.262); A = lambda *a: np.array(a, float); turn = lambda d: (A(np.cos(np.radians(d)), 0, -np.sin(np.radians(d))), A(-np.sin(np.radians(d)), 0, -np.cos(np.radians(d)))); CO = A(1.18, .012, 2.84); CU, CV = turn(-17.)
def net(flat, o, u, v, mu, mv, nx=8, ny=4):
    """flat: x, y, w, h; o: where the middle of its upper edge lies; along u and down v; metres for a stage px each way"""
    x, y, w, h = flat; p = [cam.stage(o + u * (i / nx - .5) * w * mu + v * j / ny * h * mv) for j in range(ny + 1) for i in range(nx + 1)]; return {'flat': list(flat), 'n': [nx, ny], 'p': [round(float(c), 1) for q in p for c in q]}
J['nets'] = {'wall': net((600, 20, 520, 190), A(.505, 1.33, 5.80), A(1, 0, 0), A(0, -1, 0), 1 / 264., 1 / 264.), 'bed': net((120, 480, 380, 76), A(-1.035, .290, 3.470), *turn(5.), .00240, .00420), 'chest': net((1180, 500, 300, 64), CO + A(0, .318, 0) + CU * .004 - CV * .276, CU, CV, .00236, .00400),
             'bottle': net((720, 890, 300, 84), A(.125, .014, 2.098), *turn(2.5), .00171, .00330), 'salve': net((1050, 890, 300, 84), A(.640, .014, 2.098), *turn(-2.5), .00171, .00330)}
json.dump(J, open(OUT + '/place.json', 'w')); print({k_: os.path.getsize(f'{OUT}/{k_}') // 1024 for k_ in sorted(os.listdir(OUT))})
