"""An event as a place (Cole, 2026-12-30: "clickable objects/ body parts that let you decide for events"): one scene seen over the whole stage, every part of it that is a choice cut out, and what each choice leaves behind.
    python3 kit2/place.py <event id> [px: picture points for a stage px, 2.4 for the game] [out dir]
The scene marks its parts with part("name", ...) and says with GONE("name") what is different once that was chosen (kit.h). places/<id>.json: view [middle x, middle y, height of the stage, all in 600x540 units]; things: part -> which option
it is; words: where each is written, `at` its upper middle in stage px, laid on the ground there (`ground`) or standing. -> ground.webp, after_<part>.webp, lit_<part>.webp (to be ADDED), hit.png (who is where, a quarter of the stage), place.json"""
import json, os, subprocess, sys
import cv2, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); id_ = sys.argv[1]; PX = float(sys.argv[2]) if len(sys.argv) > 2 else 2.4; OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(H, '../../../../assets/art/events/places', id_); os.makedirs(OUT, exist_ok=True)
C = json.load(open(os.path.join(H, '../places', id_ + '.json'))); WIN = (-160, -100, 1760, 1100); cx, cy, h = C['view']; U = h / 1000.; D = os.environ.get('EV_TMP', '/tmp/places/' + id_); os.makedirs(D, exist_ok=True)
to_u = lambda x, y: (cx + (x - 800) * U, cy + (y - 500) * U); W_, H_ = int(1920 * PX), int(1200 * PX); S = PX / U
subprocess.run(['g++', '-std=c++17', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-I' + H, '-o', f'{D}/bin', id_ + '.cpp'], cwd=os.path.join(H, '../scenes'), check=True)


def draw(gone, win):
    """win in stage px"""
    n = gone or 'all'; f = f'{D}/{n}.png'
    if not (os.path.exists(f) and os.environ.get('EV_KEEP')):
        a = [str(round(v, 4)) for v in (*to_u(*win[:2]), *to_u(*win[2:]))]; env = dict(os.environ, EV_GONE=gone); env.setdefault('OMP_NUM_THREADS', str(os.cpu_count()))
        subprocess.run([f'{D}/bin', n, str(S), *a], cwd=D, env=env, check=True); subprocess.run([sys.executable, H + '/ink.py', n, n + '.png', str(S), a[0], a[1]], cwd=D, env=env, check=True); [os.remove(f'{D}/{n}.{e}') for e in 'grtsf' if os.path.exists(f'{D}/{n}.{e}')]
    return np.asarray(Image.open(f).convert('RGB'))


def parts(n='all'):
    h_ = np.fromfile(f'{D}/{n}.p', '<i4', 3); m = np.fromfile(f'{D}/{n}.p', '<f4', offset=12).reshape(h_[1], h_[0]); L = open(f'{D}/{n}.parts').read().split('\n'); cam = np.array(L[0].split()[1:], float); return m.round().astype(int), L[1:-1], cam


save = lambda a, n, q=87: Image.fromarray(a).save(f'{OUT}/{n}.webp', quality=q, method=6)
G = draw('', WIN); save(G, 'ground'); m, names, cam = parts(); J = dict(ground=[WIN[0], WIN[1], 1920, 1200], things={}, after={}, lit={}, said={}); im = G.astype(np.float32) / 255; HH, WW = m.shape; k = G.shape[1] / 1920.; m = cv2.resize(m.astype(np.uint8), (G.shape[1], G.shape[0]), interpolation=cv2.INTER_NEAREST)
hit = np.zeros((1200 // 4, 1920 // 4), np.uint8); far = np.full(hit.shape, 1e9, np.float32)


def soft(d, reach): d = cv2.dilate(cv2.morphologyEx(d.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), np.ones((int(reach * 2) + 1,) * 2, np.uint8)).astype(np.float32); return np.clip(cv2.GaussianBlur(d, (0, 0), reach / 2.2), 0, 1)
def cut(a, al, n, px=1.):
    """the part of a that counts, on a grid of 24"""
    ys, xs = np.where(al > .01); x0, x1, y0, y1 = xs.min() // 24 * 24, min((xs.max() // 24 + 1) * 24, a.shape[1]), ys.min() // 24 * 24, min((ys.max() // 24 + 1) * 24, a.shape[0]); q = a[y0:y1, x0:x1]
    if px != 1: q = cv2.resize(q, None, fx=px, fy=px, interpolation=cv2.INTER_AREA)
    save(q, n); return [round(float(v), 2) for v in (x0 / k + WIN[0], y0 / k + WIN[1], (x1 - x0) / k, (y1 - y0) / k)]


for i, (n, opt) in enumerate(C['things'].items()):
    a = (m == names.index(n)).astype(np.float32); assert a.sum() > 50, n + ' is not to be seen'; J['things'][n] = opt; a_ = cv2.GaussianBlur(a, (0, 0), .6 * k / 2.4)
    near = cv2.GaussianBlur(a_, (0, 0), 22 * k); e = np.clip(a_ - cv2.GaussianBlur(np.roll(a_, (int(3 * k), int(4 * k)), (0, 1)), (0, 0), 2. * k), 0, 1)[..., None]
    lit = im * (.95 * a_ + .22 * near)[..., None] * np.clip(1 - im.max(2, keepdims=True), 0, 1) ** .8 + np.array([1., .62, .28], np.float32) * e * (.14 + im) * .9; lit = np.clip(np.minimum(lit, 1 - im), 0, 1); J['lit'][n] = cut((lit * 255 + .5).astype(np.uint8), np.where(lit.max(2) > .014, 1., 0.), 'lit_' + n, .6)
    s = cv2.resize(a, hit.shape[::-1], interpolation=cv2.INTER_AREA) > .3; dt = cv2.distanceTransform((~s).astype(np.uint8), cv2.DIST_L2, 5); w = (dt < 5) & (dt < far); hit[w] = i + 1; far = np.minimum(far, dt); ys, xs = np.where(s); J.setdefault('box', {})[n] = [int(xs.min() * 4 - 160), int(ys.min() * 4 - 100), int((xs.max() - xs.min() + 1) * 4), int((ys.max() - ys.min() + 1) * 4)]
    B = draw(n, WIN); Df = np.abs(B.astype(np.int16) - G).max(2); d = soft(Df > 7, 5 * k); thin = np.clip(cv2.GaussianBlur(cv2.dilate((Df > 20).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .5 * k) * 1.6, 0, 1); wide = np.clip(cv2.GaussianBlur(Df.astype(np.float32), (0, 0), 7 * k) - 1.1, 0, 1); al = np.maximum(np.maximum(d, thin), cv2.GaussianBlur(cv2.dilate(wide, np.ones((9, 9), np.uint8)), (0, 0), 8 * k))  # (rain that is no longer there and the last of a lamp's halo count too: rain stood in a dry sky, and where a glow ended there was a ring)
    if (al > .5).mean() > .72: al[:] = 1;  # the light has changed all over: the whole picture
    al = al * 1.; J['after'][n] = cut(np.dstack([B, (al * 255).astype(np.uint8)]), al, 'after_' + n)
Image.fromarray(hit).save(OUT + '/hit.png'); J['order'] = list(C['things']); J['won'] = C.get('won', [800, 760]); J['won_name'] = C.get('won_name', 62); J['tint'] = C.get('tint', 'f0ebe6'); J['won_big'] = C.get('won_big', .82); J.update({k_: C[k_] for k_ in ('won_clip',) if k_ in C})
# ---- where the words lie
e, R, F = cam[:3], cam[3:12].reshape(3, 3), cam[12]
def see(p): q = R @ (np.asarray(p, float) - e); u = 300 + F * q[0] / q[2]; v = 270 - F * q[1] / q[2]; return (u - cx) / U + 800, (v - cy) / U + 500
def ground(x, y): u, v = to_u(x, y); d = R.T @ np.array([(u - 300) / F, (270 - v) / F, 1.]); return e + d * ((.004 - e[1]) / d[1])
yy = 0.
for n, w in C['words'].items():
    X, Y = w['at']; W, Hh = w['w'], w['h']; K = w.get('k', 1.); nx, ny = 8, 4; P = []
    if w.get('ground'):
        o = ground(X, Y); r = np.radians(w.get('yaw', 0)); right = np.array([R[0][0], 0, R[0][2]]); right /= np.linalg.norm(right); fwd = np.cross(right, [0, 1, 0]); fwd = fwd * np.sign(fwd @ np.array([R[2][0], 0, R[2][2]])); u = right * np.cos(r) + fwd * np.sin(r); v = -fwd * np.cos(r) + right * np.sin(r)
        mu = 1 / (np.hypot(*(np.array(see(o + right * .05)) - see(o))) / .05) * K; mv = 1 / (np.hypot(*(np.array(see(o - fwd * .05)) - see(o))) / .05) * K * w.get('low', .90)
        for j in range(ny + 1):
            for i in range(nx + 1): P += [round(float(c), 1) for c in see(o + u * (i / nx - .5) * W * mu + v * (j / ny) * Hh * mv)]
    else:
        r = np.radians(w.get('yaw', 0))
        for j in range(ny + 1):
            for i in range(nx + 1): a, b = (i / nx - .5) * W * K, j / ny * Hh * K; P += [round(float(X + a * np.cos(r) + b * np.sin(r)), 1), round(float(Y - a * np.sin(r) + b * np.cos(r)), 1)]
    J['said'][n] = {'flat': [round(X - W / 2.), round(Y), W, Hh], 'n': [nx, ny], 'p': P}
json.dump(J, open(OUT + '/place.json', 'w')); print({f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in sorted(os.listdir(OUT)) if not f.endswith('.import')})
