"""Lightning is one colour everywhere (Cole, 2026-12-31): white-hot with a blue-violet edge, as on the card art. Turns the yellow of lightning into it on pictures whose own
makers are not kept or cannot be run alone, and leaves every line, shade and other colour as it was.
    python3 tools/art/lightning_violet.py          run once, from the repository's root; it refuses pictures already done (their yellow is gone)"""
import glob, json, os
import cv2, numpy as np
from PIL import Image
A = 'assets/art/'

def load(f): return np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
def lab(a): return cv2.cvtColor(a[..., :3] / 255, cv2.COLOR_RGB2LAB)

def turn(a, w):
    """yellow to blue-violet by w (0 to 1), as light and as strong as it was"""
    L = lab(a); y = np.maximum(L[..., 2], 0); out = L.copy()
    out[..., 2] = L[..., 2] - w * y * 1.62; out[..., 1] = L[..., 1] * (1 - w * .5) + w * y * .30
    r = a.copy(); r[..., :3] = np.clip(cv2.cvtColor(out, cv2.COLOR_LAB2RGB), 0, 1) * 255; return r

def yellow(a, lo=8., hi=22.):
    """how yellow a pixel is: hue from amber to lemon, and strong enough"""
    L = lab(a); h = np.degrees(np.arctan2(L[..., 2], L[..., 1])); c = np.hypot(L[..., 1], L[..., 2])
    return np.clip((c - lo) / (hi - lo), 0, 1) * np.clip((h - 58) / 8, 0, 1) * np.clip((112 - h) / 8, 0, 1) * (a[..., 3] > 0)

def save(a, f):
    im = Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8), 'RGBA')
    im.save(f, **(dict(lossless=True, method=6, exact=True) if f.endswith('.webp') else dict(optimize=True))); print(f)

def figure():
    for r in sorted(glob.glob(A + 'rigs_li/elementalist*/')):
        for f in sorted(glob.glob(r + '*__lightning.webp')):
            a = load(f); base = f.replace('__lightning', ''); d = None
            for g in [base] + [f.replace('__lightning', '__' + e) for e in ('frost', 'water', 'toxin', 'void')]:
                if os.path.exists(g) and (b := load(g)).shape == a.shape: q = np.abs(a - b)[..., :3].sum(2); d = q if d is None else np.minimum(d, q)
            w = yellow(a, 2, 7) if '_sign__' in f or d is None else np.clip((d - 10) / 26, 0, 1) * yellow(a, 3, 10)      # what only lightning lays on him
            if w.max() > .2: save(turn(a, w), f)

def boss():
    """the forked mark on the Vessel's back and at her rest: its gold ring is everyone's and stays"""
    for f in sorted(glob.glob(A + 'rigs_li/*vessel*/*_stack_lightning.webp')):
        a = load(f); h, w_ = a.shape[:2]; Y, X = np.mgrid[0:h, 0:w_]; o = np.hypot((X - (w_ - 1) / 2) / (w_ / 2), (Y - (h - 1) / 2) / (h / 2)); save(turn(a, yellow(a) * np.clip((.70 - o) / .10, 0, 1)), f)

def aim():
    """the bolt on the lock, the shield and the mark: a white heart, violet along its edge"""
    for f in sorted(glob.glob(A + 'ui/signs/aim/lightning_*.png')):
        a = load(f); L = lab(a); m = ((yellow(a, 26, 34) > .5)).astype(np.uint8); n, k, st, _ = cv2.connectedComponentsWithStats(m); m = (k == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
        full = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); D = cv2.distanceTransform(full, cv2.DIST_L2, 5); soft = cv2.GaussianBlur(full.astype(np.float32), (0, 0), .7)
        lum = L[..., 0]; ref = np.percentile(lum[full > 0], 60); sh = np.clip(lum / ref, .55, 1.18)[..., None]; heart = np.clip((D - 3.6) / 1.4, 0, 1)[..., None]
        col = (np.float32([98, 86, 222]) * (1 - heart) + np.float32([243, 240, 255]) * heart) * np.where(heart > .5, np.clip(sh, .86, 1.05), sh); w = np.clip(np.maximum(soft * 1.3 - .15, 0), 0, 1)[..., None] * (full[..., None] > 0)
        r = a.copy(); r[..., :3] = a[..., :3] * (1 - w) + np.clip(col, 0, 255) * w; e = (cv2.dilate(full, np.ones((3, 3), np.uint8)) - full) > 0; g = turn(a, yellow(a) * e); r[e] = g[e]; save(r, f)

if __name__ == '__main__': figure(); boss(); aim()
