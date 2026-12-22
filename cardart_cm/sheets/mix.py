#!/usr/bin/env python3
# mix.py <code:id>...: full-size renders of mixed batches, two to an image: /tmp/pp/m_<n>.jpg
import sys, os
from PIL import Image, ImageDraw
os.makedirs('/tmp/pp', exist_ok=True); S = [a.split(':') for a in sys.argv[1:]]
for n in range(0, len(S), 2):
    P = S[n:n + 2]; im = Image.new('RGB', (1120, 620 * len(P)), (20, 20, 20)); d = ImageDraw.Draw(im)
    for j, (B, k) in enumerate(P): im.paste(Image.open(f'/home/claude/cardart_cm/out/{B}/_full/{k}.png').convert('RGB'), (0, j * 620)); d.text((6, j * 620 + 4), k, fill=(255, 255, 0))
    im.save(f'/tmp/pp/m_{n // 2}.jpg', quality=86)
