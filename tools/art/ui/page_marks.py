"""The marks and small drawings on the pages of the Tips book, as a scribe would put them there: a goose quill's line, broken and swelling, a thin wash of pigment that does not quite meet it, shade laid in strokes.
They are drawn after the shapes the game already uses for the courses and states (assets/art/icons), so that a player knows each at once.
    python3 tools/art/ui/page_marks.py            writes assets/art/ui/tips/marks/*.png (240 px, clear ground, ink meant to lie on vellum)"""
import glob, os
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt, binary_opening, binary_dilation, binary_erosion, binary_fill_holes, label, map_coordinates
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); OUT = R + '/assets/art/ui/tips/marks'; N = 480
INK = np.array([52, 32, 18.]) / 255
PIG = dict(fire=(172, 62, 34), frost=(38, 96, 158), lightning=(188, 140, 40), water=(28, 78, 132), toxin=(76, 118, 38), void=(76, 54, 104))


def noise(n, s, seed): a = gaussian_filter(np.random.default_rng(seed).normal(size=(n, n)), s); return a / a.std()
def wob(m, k, s, seed):
    """the hand's unsteadiness"""
    y, x = np.mgrid[0:N, 0:N].astype(float); return map_coordinates(m.astype(float), [y + k * noise(N, s, seed), x + k * noise(N, s, seed + 1)], order=1, mode='constant')
def lay(o, col, a): a = np.clip(a, 0, 1)[..., None]; A0 = o[..., 3:]; o[..., :3] = np.where(A0 + a > 0, (np.asarray(col) * a + o[..., :3] * A0 * (1 - a)) / np.maximum(a + A0 * (1 - a), 1e-6), 0); o[..., 3:] = a + A0 * (1 - a)
def sd(m): return distance_transform_edt(m) - distance_transform_edt(~m)
def line(d, w, seed):
    """a pen line along d = 0: it swells and thins, and here and there the ink gave out"""
    t = w * (1 + .34 * np.clip(noise(N, 26, seed), -1.6, 1.6)); a = np.clip((t - np.abs(d)) / 1.5 + .5, 0, 1); return a * np.clip(1.04 - .30 * np.clip(noise(N, 3, seed + 3) - 1.1, 0, 1) - .25 * np.clip(noise(N, 40, seed + 5) - .9, 0, 1), 0, 1)
def strokes(tone, seed, gap=11., ang=.95, w=1.25):
    """shade in strokes: the darker, the closer they stand and the thicker they are"""
    y, x = np.mgrid[0:N, 0:N].astype(float); v = -x * np.sin(ang) + y * np.cos(ang) + 1.6 * noise(N, 34, seed); u = np.abs((v / gap) % 1 - .5) * gap; u = gap / 2 - u; h = w * (.55 + 1.2 * tone) * (tone > .05); return np.clip((h - np.abs(gap / 2 - np.abs((v % gap) - gap / 2))) / 1.1 + .5, 0, 1) * (tone > .05)


def course(e, seed):
    im = np.asarray(Image.open(R + f'/assets/art/icons/e_{e}.png').convert('RGBA').resize((N, N), Image.LANCZOS)).astype(float) / 255; y, x = np.mgrid[0:N, 0:N]; r = np.hypot(x - N * .497, y - N * .50) / N; c = im[..., :3]; mx, mn = c.max(-1), c.min(-1); sat = (mx - mn) / np.maximum(mx, .01); hue = cv2.cvtColor((c * 255).astype(np.uint8), cv2.COLOR_RGB2HSV)[..., 0].astype(float) * 2
    if e == 'void':
        dark = (mx < .16) & (r < .33); purple = (np.abs(hue - 265) < 30) & (sat > .3) & (r < .42); m = dark | purple
        m = binary_opening(gaussian_filter(m.astype(float), 1.6) > .5, iterations=1)
    else:
        lo, hi = dict(fire=(0, 42), frost=(185, 235), lightning=(38, 60), water=(185, 235), toxin=(62, 140))[e]; m = (hue >= lo) & (hue <= hi) & (sat > (.55 if e in ('fire', 'lightning') else .30)) & (mx > .30) & (r < .335); m = gaussian_filter(m.astype(float), 1.4) > .5
    if e == 'lightning': m = binary_erosion(binary_dilation(m, iterations=9), iterations=9)
    if e == 'frost': m |= r < .062
    if e == 'toxin':      # three ringed leaves, their heart and one plain stem
        H = np.array([N * .5, N * .42]); m = np.hypot(x - H[0], y - H[1]) < N * .050
        for a in (-90, 28, 152): q = H + N * .118 * np.array([np.cos(np.radians(a)), np.sin(np.radians(a))]); rr = np.hypot(x - q[0], y - q[1]); m = m | ((rr < N * .092) & (rr > N * .046))
        t = np.clip((y - H[1]) / (N * .27), 0, 1); m = m | ((np.abs(x - H[0] - N * .045 * t ** 2) < N * (.017 + .008 * t)) & (y > H[1]) & (y < H[1] + N * .27))
    l, n = label(m); s = np.bincount(l.ravel()); s[0] = 0; m = np.isin(l, np.where(s > (400 if e != 'void' else 260))[0])
    if e in ('fire', 'water', 'lightning'): m = binary_fill_holes(m)
    ys, xs = np.where(m); cy, cx = (ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2; k = max(np.ptp(ys), np.ptp(xs)) / (N * .80)       # as large as the sheet allows
    Y, X = np.mgrid[0:N, 0:N].astype(float); m = map_coordinates(gaussian_filter(m.astype(float), 1.2), [cy + (Y - N / 2) * k, cx + (X - N / 2) * k], order=1) > .5
    m = wob(m, 3.2, 20, seed) > .5; d = sd(m); o = np.zeros((N, N, 4)); p = np.array(PIG[e]) / 255
    g = .60 + .035 * noise(N, 7, seed + 9) + .13 * noise(N, 46, seed + 10); off = np.roll(d, (5, -4), (0, 1)); body = np.clip(off / 3 + .5, 0, 1); pool = np.exp(-(off / 5.) ** 2) * (off > -1)      # the wash: put down a little beside the line, darker where it dried last
    lay(o, p, body * np.clip(g, .32, .84) + body * pool * .28)
    if e == 'fire':      # an inner tongue left lighter, licked up by three strokes
        q = np.clip(1.5 - 1.5 * (((X - N * .50) / 74) ** 2 + ((Y - N * .70) / (96 - 22 * (Y > N * .70))) ** 2), 0, 1); o[..., :3] = o[..., :3] * (1 - q[..., None] * .75) + np.array([206, 146, 56.]) / 255 * q[..., None] * .75
    if e == 'void': lay(o, np.array([26, 18, 30.]) / 255, np.clip((d - 9) / 5, 0, 1) * (.86 + .06 * noise(N, 4, 5)))
    sh = np.clip((np.roll(d, (-26, -26), (0, 1)) < 0) * 1.0, 0, 1) * (d > 3) * .34 if e not in ('frost', 'void', 'toxin') else 0 * d
    lay(o, INK, strokes(gaussian_filter(sh, 3), seed + 30, 10) * (d > 2) * .85)
    lay(o, INK, line(d, 4.6 if e != 'frost' else 3.6, seed + 20) * .95); return o


def void(seed=171):
    """the course of the Void: a hole gone through the leaf, its rim torn, cracks running out from it all round (as a scribe draws nothing at all)"""
    y, x = np.mgrid[0:N, 0:N].astype(float); u, v = x - N / 2, y - N / 2; r = np.hypot(u, v); a = np.arctan2(v, u); R_ = np.random.default_rng(seed); o = np.zeros((N, N, 4)); p = np.array(PIG['void']) / 255
    k = 9; T = np.sort((np.arange(k) + .30 * R_.uniform(-1, 1, k)) * 2 * np.pi / k); rad = np.zeros_like(a); t = (a - T[0]) % (2 * np.pi); th = np.append((T - T[0]), 2 * np.pi); amp = np.where(np.arange(k) % 2 == 0, R_.uniform(74, 104, k), R_.uniform(30, 52, k))
    for i in range(k):      # each crack is wide where it leaves the hole and runs out to a point, a little bent
        m = (t >= th[i]) & (t < th[i + 1]); f = (t[m] - th[i]) / (th[i + 1] - th[i]); q = r[m] / 200; rad[m] = 96 + amp[i] * np.exp(-f * (3.2 + 5 * q)) + amp[(i + 1) % k] * np.exp(-(1 - f) * (3.2 + 5 * q)) - 14 * np.sin(np.pi * f)
    d = map_coordinates(rad - r, [y + 4 * noise(N, 13, seed), x + 4 * noise(N, 13, seed + 1)], order=1, mode='nearest')
    out = np.clip((d + 26) / 3 + .5, 0, 1); inn = np.clip(d / 3 + .5, 0, 1)
    lay(o, np.array([128, 104, 158.]) / 255, out * .62 * (.9 + .12 * noise(N, 24, 3))); lay(o, INK, strokes(np.where((d > -26) & (d < 0) & (x + y > N * .93), .55, 0.), seed + 6, 9., -.7) * .9)      # the torn rim, its shade in strokes
    lay(o, np.array([40, 27, 48.]) / 255, inn * (.86 + .05 * noise(N, 18, 5))); lay(o, np.array([12, 7, 14.]) / 255, inn * strokes(np.clip((d - 6) / 60, 0, 1) * .9, seed + 8, 9., .8) * .9)
    lay(o, INK, line(d + 26, 3.6, seed + 9)); lay(o, INK, line(d, 3.0, seed + 10))
    return o


def thing(n, seed, keep=.42, src=None):
    """a thing: its own outline gone over with the pen, its shade in strokes, its colour a breath of wash"""
    im = np.asarray((src or Image.open(R + f'/assets/art/icons/{n}.png')).convert('RGBA').resize((N, N), Image.LANCZOS)).astype(float) / 255; a = im[..., 3]; c = im[..., :3]; l = (c * (.3, .56, .14)).sum(-1); solid = a > .80       # the soft shadow it stood on is left out
    solid = binary_opening(solid, iterations=2); d = sd(wob(solid, 2.2, 22, seed) > .5); L = wob(np.where(solid, l, 1), 2.2, 22, seed); o = np.zeros((N, N, 4)); body = np.clip(d / 2 + .5, 0, 1)
    hs = cv2.cvtColor((c * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(float); sat = hs[..., 1] / 255; w = np.stack([wob(np.where(solid, c[..., i], .75), 2.2, 22, seed) for i in range(3)], -1); w = np.clip(w ** .8 * (1.0, .93, .80), 0, 1)
    lay(o, w, body * np.clip(gaussian_filter(np.where(solid, sat, 0), 6) * 1.1, .10, .62) * (.9 + .14 * noise(N, 6, seed + 7)))
    B = gaussian_filter(L, 5); lay(o, INK, strokes(np.clip((.46 - B) / .42, 0, 1), seed + 11, 9.) * body * .80); lay(o, INK, strokes(np.clip((.22 - B) / .2, 0, 1), seed + 12, 9., -.75) * body * .75)
    pen = np.clip((.150 - gaussian_filter(L, .9)) / .06, 0, 1) * body; thin = pen * (gaussian_filter(L, 7) > .16); lay(o, INK, np.maximum(thin * .92, pen * .72)); lay(o, INK, line(d, 3.2, seed + 13) * .95); return o


def sign(e, how, seed):
    """a foe's sign: its shape drawn as a scribe draws a shield, a lock, a broken ring; in it the course's own mark"""
    im = np.asarray(Image.open(R + f'/assets/art/ui/signs/aim/{e}_{how}.png').convert('RGBA')).astype(float) / 255; h, w = im.shape[:2]; k = N * .90 / max(h, w); q = cv2.resize(im, (int(w * k), int(h * k)), interpolation=cv2.INTER_AREA); a = np.zeros((N, N)); y0, x0 = (N - q.shape[0]) // 2, (N - q.shape[1]) // 2; a[y0:y0 + q.shape[0], x0:x0 + q.shape[1]] = q[..., 3]
    m = wob(a > .55, 2.6, 22, seed) > .5; full = binary_fill_holes(m); d = sd(m); o = np.zeros((N, N, 4)); y, x = np.mgrid[0:N, 0:N]; c = dict(weak=(150, 44, 30), resist=(120, 98, 66), immune=(104, 98, 92))[how]; r_ = np.hypot(x - N / 2, y - N / 2)
    if how == 'weak': ring = m & (r_ > N * .285); lay(o, np.array(c) / 255, gaussian_filter(ring * 1., 1) * .62 * (.9 + .12 * noise(N, 30, seed))); e_ = sd(ring)
    else: e_ = d; lay(o, np.array(c) / 255, gaussian_filter(m * 1., 1) * (.34 if how == 'resist' else .48) * (.9 + .14 * noise(N, 30, seed)))
    body = e_ > 0; lay(o, INK, strokes(np.where(body & (x - y * .2 > N * .52), .30, 0.), seed + 3, 10.) * .85); lay(o, INK, line(e_, 4.4, seed + 1))
    if how == 'resist': lay(o, INK, line(d - 22, 2.0, seed + 2) * .9)
    cy = N * (.50 if how == 'weak' else .46 if how == 'resist' else .665); s_ = int(N * (.46 if how == 'weak' else .48 if how == 'resist' else .40) * (1.35 if e == 'physical' else 1)); g = Image.open(f'{OUT}/{"e_" + e if e != "physical" else "blade"}.png').convert('RGBA').resize((s_, s_), Image.LANCZOS); g = np.asarray(g).astype(float) / 255; Y, X = int(cy - s_ / 2), (N - s_) // 2; z = np.zeros((N, N, 4)); z[Y:Y + s_, X:X + s_] = g
    pad = gaussian_filter((np.hypot(x - N / 2, y - cy) < s_ * .50 / (1.35 if e == 'physical' else 1)) * 1., .8); lay(o, np.array([206, 188, 146.]) / 255, pad * (full * 1.) * (.80 if how != 'weak' else 0)); lay(o, INK, line(s_ * .50 / (1.35 if e == 'physical' else 1) - np.hypot(x - N / 2, y - cy) + 1.6 * noise(N, 20, seed + 4), 2.4, seed + 5) * (.9 if how != 'weak' else 0)); lay(o, z[..., :3], z[..., 3]); return o


def blade():
    """for physical hits: a plain sword, point up to the right"""
    y, x = np.mgrid[0:N, 0:N].astype(float); u = ((x - N / 2) - (y - N / 2)) / 1.4142; v = ((x - N / 2) + (y - N / 2)) / 1.4142; tip = np.clip((205 - u) / 60, 0, 1)
    b = (np.abs(v) < 17 * tip) & (u > -92) & (u < 205); g = (np.abs(u + 98) < 10) & (np.abs(v) < 66); h = (np.abs(v) < 10) & (u < -98) & (u > -168); p_ = np.hypot(u + 180, v) < 20; m = wob(b | g | h | p_, 2.4, 20, 61) > .5; d = sd(m); o = np.zeros((N, N, 4))
    lay(o, np.array([150, 146, 136.]) / 255, (m & b) * .7); lay(o, np.array([128, 84, 44.]) / 255, (m & ~b) * .7); lay(o, INK, strokes(np.where(m & (v > 2), .4, 0.), 66, 9., -.2) * .8); lay(o, INK, line(d, 4.6, 62)); return o


THINGS = ['s_block', 's_armor', 's_ward', 's_might', 's_vulnerable', 's_freeze', 's_focus', 's_bleed', 's_doom', 's_mark', 's_momentum']
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); A_ = []
    for i, e in enumerate(PIG): A_.append(('e_' + e, void() if e == 'void' else course(e, 100 + 17 * i)))
    for i, n in enumerate(THINGS): A_.append((n, thing(n, 400 + 19 * i)))
    save = lambda n, o: Image.fromarray((np.clip(o, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').resize((240, 240), Image.LANCZOS).save(f'{OUT}/{n}.png')
    A_.append(('blade', blade()))
    for n, o in A_: save(n, o)
    for i, (e, h) in enumerate([(e, h) for e in ('fire', 'physical') for h in ('weak', 'resist', 'immune')]): A_.append((f'sign_{e}_{h}', sign(e, h, 700 + 13 * i)))
    sheet = Image.new('RGB', (6 * 200, 5 * 200), (186, 165, 122))
    for i, (n, o) in enumerate(A_):
        p = Image.fromarray((np.clip(o, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').resize((240, 240), Image.LANCZOS); p.save(f'{OUT}/{n}.png'); q = p.resize((180, 180)); sheet.paste(q, (10 + (i % 6) * 200, 10 + (i // 6) * 200), q)
    sheet.save('/tmp/marks.jpg', quality=92)
