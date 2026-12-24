"""check.py [world ...] [-d dir]: may a map be shipped? The reviewer's measured limits (2026-12-23), on the bare sheet as the game lays it, at 1920 x 1200, where rooms and roads lie:
  noise   middle value of the standard deviation of lightness in 40 px windows, at most 6
  lines   share of the ground that stands out from what is round it by more than 8 L at a road's width, at most 5 %
  road    contrast of an unscouted road (its colour at the game's alpha) with the ground round it, at least 3 : 1
Exits with 1 when a map fails. The Rime's pale half is woven of fine even threads: its noise may be 13 (the reviewer's own exception)."""
import sys, os, json, numpy as np, cv2; from PIL import Image
R = '/home/claude/ostium/'; J = json.load(open(R + 'data/world_maps.json'))['worlds']; NOISE = {'rime': 13.}; ALPHA = .85
def lab(c): c = np.clip(c, 0, 1).astype(np.float32); return cv2.cvtColor(c, cv2.COLOR_RGB2LAB)
def lum(c): c = np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4); return c @ np.array([.2126, .7152, .0722])
hx = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def look(w, d):
    r = json.load(open(f'{d}/{w}.json')) if os.path.exists(f'{d}/{w}.json') else J[w]['rect']; s = 1.2; t = np.asarray(Image.open(f'{d}/{w}.webp').convert('RGBA').resize((int(r[2] * s), int(r[3] * s)), Image.LANCZOS)).astype(np.float32) / 255; im = np.full((1200, 1920, 3), .12, np.float32); P = np.pad(im, ((120, 120), (120, 120), (0, 0))); x, y = int(r[0] * s) + 120, int(r[1] * s) + 120; q = P[y:y + t.shape[0], x:x + t.shape[1]]; t = t[:q.shape[0], :q.shape[1]]; q[:] = q * (1 - t[..., 3:]) + t[..., :3] * t[..., 3:]; im = P[120:-120, 120:-120]
    f = im[270:960, 240:1640]; L = lab(f)[..., 0]; sd = np.median([L[a:a + 40, b:b + 40].std() for a in range(0, 650, 20) for b in range(0, 1360, 20)]); ln = (np.abs(cv2.GaussianBlur(L, (0, 0), 1.) - cv2.medianBlur(L.astype(np.uint8), 31)) > 8).mean() * 100
    g = cv2.GaussianBlur(f, (0, 0), 7)[::12, ::12]; k = J[w]; gx = (240 + np.arange(0, 1400, 12)) / s; gy = (270 + np.arange(0, 690, 12)) / s; c = np.broadcast_to(hx(k['road']), g.shape).copy()
    if 'burn' in k: m = gx[None] > np.interp(gy, [b[0] for b in k['burn']], [b[1] for b in k['burn']])[:, None]; c[m] = hx(k['other']['road'])
    for b in k.get('bands', []): c[(gx[None] > b[0]) & (gx[None] < b[2]) & (gy[:, None] > b[1]) & (gy[:, None] < b[3])] = hx(k['other']['road'])
    a, b = lum(c * ALPHA + g * (1 - ALPHA)), lum(g); cr = (np.maximum(a, b) + .05) / (np.minimum(a, b) + .05); return sd, ln, float(np.percentile(cr, 25))
if __name__ == '__main__':
    a = sys.argv[1:]; d = R + 'assets/art/map/worlds'
    if '-d' in a: i = a.index('-d'); d = a[i + 1]; del a[i:i + 2]
    bad = 0
    for w in a or J: sd, ln, cr = look(w, d); ok = sd <= NOISE.get(w, 6.) and ln <= 5. and cr >= 3.; bad += not ok; print(f'{"ok  " if ok else "FAIL"} {w:9} noise {sd:4.1f}  lines {ln:4.1f} %  road {cr:4.1f} : 1')
    sys.exit(bad > 0)
