"""The title's lettering and its rule, drawn at three pixels to a stage pixel (sharp on a 4K screen):
    python3 art/abbey_mock/yard3d/title_art.py      -> assets/art/hub/title_word.webp, title_rule.webp
The name in the game's own blackletter, cut and gilded like the house boards in the yard: a pen outline, a bevel lit from the moon's side
in flat tones, hatching in the shade, the leaf worn through where hands have been."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../../..'); OUT = os.path.join(ROOT, 'assets/art/hub'); K = 3
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); hx = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def noise(h, w, s, seed, asp=1.0): n = gf(np.random.default_rng(seed).random((h, w)), (s, s * asp)); return (n - n.mean()) / n.std()
def engrave(M, bev, line, seed, cols=('54402a', '94744a', 'cbb07a', 'f0e3c2'), glow=26):
    """M: a mask (0..1) at K px a stage px, oversampled twice"""
    h, w = M.shape; ins = M > .5; d = edt(ins); o = edt(~ins); n1, n2, n3 = noise(h, w, 9 * K, seed), noise(h, w, 2.2 * K, seed + 1), noise(h, w, .8, seed + 2); ds = gf(np.minimum(d, bev), 1.2 * K * .5); gy, gx = np.gradient(ds); face = np.clip(d / bev, 0, 1)
    lit = (gx * -.45 + gy * .90) * -1; lit = -(gx * .50 + gy * -.86) if False else (gx * .42 + gy * .91); lit = lit * (face < .999) * 1.0   # light from above and a little to the left... the slope rises inward, so an upper edge has gy > 0
    t = .60 + .62 * lit + .05 * n1 + .035 * n2 + .10 * (.5 - np.linspace(0, 1, h)[:, None]) * 1.6; c = [hx(q) for q in cols]; C = np.empty((h, w, 3)); C[:] = c[0]
    for a, q in zip((.36, .55, .80), c[1:]): C = C + (q - C) * ss(a - .02, a + .02, t)[..., None]
    y, x = np.mgrid[:h, :w]; q = (x * .72 + y) / (4.4 * K * 2) + .25 * n1; f = np.abs(q - np.floor(q) - .5); C *= 1 - .34 * ((1 - ss(.10, .20, f)) * ss(.62, .40, t))[..., None]; e = np.abs(d - bev); C *= 1 - .38 * ((1 - ss(.4 * K, 1.0 * K, e)) * ss(-1.2, .3, n2))[..., None]
    wear = ss(1.35, 1.75, n1 * .75 + n2 * .75); C = C + (np.array([.27, .16, .10]) - C) * (wear * .78)[..., None]; pit = ss(2.35, 2.7, n3); C *= 1 - .4 * pit[..., None]; C *= 1 + .035 * n3[..., None]
    L = line * (1 + .22 * n1 + .15 * n2); ink = np.array([.055, .036, .028]); inner = 1 - ss(L * .30 - 1, L * .30 + 1, d); C = C + (ink - C) * inner[..., None]; aout = 1 - ss(L - 1.2, L + 1.2, o); A = np.maximum(ss(.2, .8, M), aout); C = np.where((o > 0)[..., None], ink, C)
    g = np.exp(-np.clip(o - L, 0, None) / glow) * .62; A2 = A + (1 - A) * g; C = (C * A[..., None] + np.array([.02, .014, .012]) * ((1 - A) * g)[..., None]) / np.maximum(A2, 1e-4)[..., None]; return Image.fromarray((np.clip(np.dstack([C, A2]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
def word():
    S = K * 2; f = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts/UnifrakturMaguntia-Book.ttf'), 158 * S); W, H = 620 * S, 230 * S; im = Image.new('L', (W, H)); ImageDraw.Draw(im).text((40 * S, 168 * S), 'Ostium', font=f, fill=255, anchor='ls'); r = np.random.default_rng(4); M = gf(np.asarray(im) / 255., 1.6); M = (M + .045 * noise(H, W, 3.0 * K, 7) > .5).astype(float); M = gf(M, 1.0)
    engrave(M, 7.5 * S, 3.2 * S, 3).resize((620 * K, 230 * K), Image.LANCZOS).save(os.path.join(OUT, 'title_word.webp'), quality=95, method=6, exact=True)
def rule():
    """a penman's rule: two lines that swell and thin, a leaf and a curl at either end of a lozenge"""
    S = K * 2; W, H = 340 * S, 30 * S; im = Image.new('L', (W, H)); d = ImageDraw.Draw(im); cy = H / 2; P = lambda pts, w: [d.ellipse([x - w(i / len(pts)) / 2, y - w(i / len(pts)) / 2, x + w(i / len(pts)) / 2, y + w(i / len(pts)) / 2], fill=255) for i, (x, y) in enumerate(pts)]
    for s in (-1, 1):
        X = lambda u: W / 2 + s * u * S; t = np.linspace(0, 1, 900); P([(X(22 + 134 * q), cy + 1.1 * S * np.sin(q * 7) * (1 - q)) for q in t], lambda q: S * (1.5 + 2.2 * np.sin(np.pi * min(1, q * 1.15 + .02)) ** 2 * (1 - q * .5))); P([(X(28 + 30 * q), cy - S * (5.6 * np.sin(q * np.pi) ** .8)) for q in t], lambda q: S * (1.0 + 2.0 * np.sin(np.pi * q))); P([(X(60 + 4.6 * np.cos(a) * (1 - .12 * a)), cy - S * (3.2 - 4.4 * np.sin(a) * (1 - .12 * a)) * 1) for a in np.linspace(3.2, 8.6, 700)], lambda q: S * (2.1 - 1.0 * q)); d.polygon([(X(15), cy), (X(19), cy - 2.6 * S), (X(24), cy), (X(19), cy + 2.6 * S)], fill=255)
    d.polygon([(W / 2, cy - 8.5 * S), (W / 2 + 8.5 * S, cy), (W / 2, cy + 8.5 * S), (W / 2 - 8.5 * S, cy)], fill=255); M = gf(np.asarray(im) / 255., 1.4); engrave(M, 4.2 * S, 1.5 * S, 9, glow=10).resize((340 * K, 30 * K), Image.LANCZOS).save(os.path.join(OUT, 'title_rule.webp'), quality=95, method=6, exact=True)
word(); rule()
