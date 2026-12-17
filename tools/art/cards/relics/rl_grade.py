"""Relic icon finish: render each object SVG from rl_build.js, cut it out, grade it like the card art and write the icon.
For every <id>.svg in SRC: rsvg renders it at 2x, the object is cropped to its alpha, fitted into a 512 px square with
an even margin (longest side 82%, a little low so the cast shadow fits), graded inside the object only (the cards'
gritty grade: saturation 0.8, warm gamma, faint stains and paper grain), given a soft cast shadow below it, and written
as OUT/<id>.png (512) and OUT/128/<id>.png (the size the game loads today).
Usage: python3 rl_grade.py SRC OUT [id ...]"""
import os, sys, subprocess
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
only = set(sys.argv[3:])
os.makedirs(os.path.join(OUT, '128'), exist_ok=True)
S = 512


def noise(h, w, scale, seed):
    """smooth value noise in 0..1 at roughly `scale` px features"""
    rng = np.random.default_rng(seed)
    g = rng.random((max(2, h // scale + 2), max(2, w // scale + 2))).astype(np.float32)
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(im, np.float32) / 255.0


def grade(rgba, seed):
    a = rgba[..., 3:4] / 255.0
    rgb = rgba[..., :3].astype(np.float32) / 255.0
    lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True)
    rgb = lum + (rgb - lum) * 0.8                                  # saturation 0.8
    rgb = np.clip(rgb, 0, 1) ** 1.12                               # deeper shadow cores and mids (the Ironbound value range)
    rgb = np.clip((rgb - 0.5) * 1.08 + 0.5, 0, 1)                  # a touch more contrast
    rgb[..., 0] = np.clip(1.10 * rgb[..., 0] ** 0.97 + 0.01, 0, 1)  # warm gamma (grit.js gGrade)
    rgb[..., 1] = np.clip(1.05 * rgb[..., 1] ** 0.99 + 0.006, 0, 1)
    rgb[..., 2] = np.clip(0.96 * rgb[..., 2] ** 1.05 + 0.004, 0, 1)
    h, w = rgb.shape[:2]
    stain = noise(h, w, 46, seed) * 0.6 + noise(h, w, 15, seed + 1) * 0.4    # grime: darker blotches, multiplied
    st = 1 - 0.16 * np.clip((stain - 0.45) / 0.4, 0, 1)
    rgb *= st[..., None] * np.array([1.0, 0.97, 0.92])[None, None, :] ** (1 - st[..., None])
    paper = np.random.default_rng(seed + 2).normal(0, 1, (h, w)).astype(np.float32)
    paper = np.asarray(Image.fromarray(np.clip(paper * 40 + 128, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255.0 - 0.5
    rgb = np.clip(rgb + paper[..., None] * 0.045, 0, 1)   # fine grain; stronger read as sandpaper on smooth stuff (review r4)
    return np.concatenate([rgb * 255, a * 255], -1).astype(np.uint8)


for fn in sorted(os.listdir(SRC)):
    if not fn.endswith('.svg'):
        continue
    k = fn[:-4]
    if only and k not in only:
        continue
    big = os.path.join('/tmp', f'_rl_{k}.png')
    subprocess.run(['rsvg-convert', '-w', '3440', '-h', '2424', os.path.join(SRC, fn), '-o', big], check=True)
    im = Image.open(big).convert('RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    if bb[0] <= 0 or bb[1] <= 0 or bb[2] >= im.size[0] or bb[3] >= im.size[1]:
        print('WARNING: cut off by the canvas', k, bb)
    im = im.crop(bb)
    w, h = im.size
    # framing: the long side fills 84% of the square; the object is centred by its visual mass (alpha centroid) rather than
    # its box, pulled toward the box centre so a long trailing part does not push the mass off the square, then kept inside
    sc = S * 0.84 / max(w, h)
    im = im.resize((max(1, round(w * sc)), max(1, round(h * sc))), Image.LANCZOS)
    w, h = im.size
    al = np.asarray(im.getchannel('A'), np.float32); ys, xs = np.nonzero(al > 40)
    cx, cy = (xs.mean() * 0.6 + w / 2 * 0.4, ys.mean() * 0.6 + h / 2 * 0.4) if len(xs) else (w / 2, h / 2)
    x0 = int(round(S / 2 - cx)); y0 = int(round(S * 0.47 - cy))
    m = int(S * 0.04); x0 = max(m, min(S - m - w, x0)); y0 = max(m, min(int(S * 0.86) - h, y0))
    arr = grade(np.asarray(im), sum(map(ord, k)))
    obj = Image.fromarray(arr, 'RGBA')
    # the cast shadow: the object's footprint squashed onto a floor a little below it, soft, umber
    shadow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    # one soft shape, squashed from the object's own silhouette, just under its lowest point
    a = obj.getchannel('A').resize((int(w * 0.9), max(2, h // 9)))
    blob = Image.new('RGBA', a.size, (22, 14, 8, 0)); blob.putalpha(a.point(lambda v: int(v * 0.55)))
    shadow.paste(blob, (x0 + int(w * 0.05) + int(S * 0.015), min(S - a.size[1] - 40, y0 + h - a.size[1] // 3 + int(S * 0.012))), blob)   # the blur's tail must fade out inside the canvas
    shadow = shadow.filter(ImageFilter.GaussianBlur(11))
    canvas = Image.alpha_composite(Image.new('RGBA', (S, S), (0, 0, 0, 0)), shadow)
    canvas.alpha_composite(obj, (x0, y0))
    canvas.save(os.path.join(OUT, k + '.png'))
    canvas.resize((128, 128), Image.LANCZOS).save(os.path.join(OUT, '128', k + '.png'))
    os.remove(big)
    print(k, bb, (w, h))
