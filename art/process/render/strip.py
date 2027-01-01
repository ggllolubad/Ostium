#!/usr/bin/env python3
"""strip.py <folder> <name> <out.jpg> <from> <to> <step> [--crop x0,y0,x1,y1] [--cols 6] [--w 480]: frames <name>_0000.jpg ... of a film side by side with their numbers, for looking at a movement"""
import os, sys
from PIL import Image, ImageDraw
a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
crop, cols, w = opt('--crop', ''), int(opt('--cols', 6)), int(opt('--w', 400)); d, n, out, f0, f1, st = a[0], a[1], a[2], *map(int, a[3:6]); S = []
for i in range(f0, f1 + 1, st):
    p = os.path.join(d, f'{n}_{i:04d}.jpg')
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB'); im = im.crop([int(v) for v in crop.split(',')]) if crop else im; im = im.resize((w, round(im.height * w / im.width))); ImageDraw.Draw(im).text((6, 4), str(i), fill='#fff', stroke_width=2, stroke_fill='#000'); S.append(im)
h = S[0].height; R = Image.new('RGB', (w * cols, h * -(-len(S) // cols)))
for i, im in enumerate(S): R.paste(im, (i % cols * w, i // cols * h))
R.save(out, quality=88); print(out, R.size, len(S))
