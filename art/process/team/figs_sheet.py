"""figs_sheet.py out.jpg key [key ...] [--h 520] [--cols 5]: figures side by side on the grading grey"""
import os, sys
from PIL import Image, ImageDraw
A = sys.argv[1:]; g = lambda n, d: int(A.pop(A.index(n) + 1)) if n in A else d; H = g('--h', 520); C = g('--cols', 5); A = [a for a in A if not a.startswith('--')]; R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..') + '/assets/art/rigs_li/'
W = int(H * .95); K = A[1:]; o = Image.new('RGB', (C * W, -(-len(K) // C) * (H + 22)), (112, 111, 108)); d = ImageDraw.Draw(o)
for i, k in enumerate(K):
    im = Image.open(R + k + '/full.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); q = min(H / im.height, W / im.width); im = im.resize((max(1, int(im.width * q)), max(1, int(im.height * q))), Image.LANCZOS); x, y = i % C * W, i // C * (H + 22)
    o.paste(im, (x + (W - im.width) // 2, y + H - im.height + 20), im); d.text((x + 6, y + 4), k, fill=(255, 240, 200))
o.save(A[0], quality=90)
