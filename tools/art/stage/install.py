#!/usr/bin/env python3
"""Install the bespoke stops' ground (tools/art/stage/ground.js -> build/stage/ground.png) as assets/art/stage/ground.webp.
Cole (2026-12-16): the floor must not stop abruptly round the stop's object, as if it sat in a void; it carries on, the
rest of it blurred and obscured. So the ground is kept sharp only in a flat ellipse where the stop's object stands (the
middle, low down), and goes out of focus and darker away from it: the far ground, the sides, the corners."""
import os
from PIL import Image, ImageFilter, ImageDraw, ImageChops
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
im = Image.open(os.path.join(ROOT, 'build/stage/ground.png')).convert('RGB')
W, H = im.size
soft = im.filter(ImageFilter.GaussianBlur(9))
# the in-focus ellipse round where the object stands, feathered wide
m = Image.new('L', (W, H), 0)
ImageDraw.Draw(m).ellipse([W * 0.16, H * 0.52, W * 0.84, H * 1.06], fill=255)
m = m.filter(ImageFilter.GaussianBlur(W * 0.07))
out = Image.composite(im, soft, m)
# and darker away from it, so the ground fades rather than ending
dark = Image.new('RGB', (W, H), (8, 6, 5))
m2 = Image.new('L', (W, H), 0)
ImageDraw.Draw(m2).ellipse([W * 0.02, H * 0.36, W * 0.98, H * 1.2], fill=255)
m2 = m2.filter(ImageFilter.GaussianBlur(W * 0.09))
out = Image.composite(out, Image.blend(out, dark, 0.5), m2)
os.makedirs(os.path.join(ROOT, 'assets/art/stage'), exist_ok=True)
out.save(os.path.join(ROOT, 'assets/art/stage/ground.webp'), 'WEBP', quality=90, method=6)
out.resize((W // 2, H // 2)).save('/tmp/ground_final.jpg', quality=88)
