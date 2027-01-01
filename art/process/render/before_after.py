#!/usr/bin/env python3
"""before_after.py <before folder> <after folder> <out.jpg> <picture> [<picture> ...] [--w 900]: pictures of two runs of menus_all.sh side by side, one row each, for showing what a batch changed. <picture>: path inside both folders without its ending; `a=b` when it has another name after"""
import os, sys
from PIL import Image, ImageDraw
a = sys.argv[1:]; w = int((a.pop(a.index('--w') + 1), a.remove('--w'))[0]) if '--w' in a else 900; A, B, out, L = a[0], a[1], a[2], a[3:]
def get(d, n):
    p = next((f'{d}/{n}{e}' for e in ('.jpg', '.png') if os.path.exists(f'{d}/{n}{e}')), None)
    if not p: print('missing', d, n); return Image.new('RGB', (w, w * 10 // 16), '#300')
    im = Image.open(p).convert('RGB'); return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
R = [(get(A, n.split('=')[0]), get(B, n.split('=')[-1])) for n in L]; H = sum(max(x.height, y.height) + 8 for x, y in R) + 34; S = Image.new('RGB', (w * 2 + 8, H), '#111'); d = ImageDraw.Draw(S); d.text((8, 8), 'before', fill='#fff', font_size=20); d.text((w + 16, 8), 'after', fill='#fff', font_size=20); y = 34
for p, q in R: S.paste(p, (0, y)); S.paste(q, (w + 8, y)); y += max(p.height, q.height) + 8
S.save(out, quality=90); print(out, S.size)
