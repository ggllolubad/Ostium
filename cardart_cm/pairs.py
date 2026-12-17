#!/usr/bin/env python3
# pairs.py <B> <id>...: full-size renders two to an image (1120 x 1232), labelled, for review: /tmp/pp/<B>_<n>.jpg
import os, sys
from PIL import Image, ImageDraw
CM = '/home/claude/cardart_cm'; B = sys.argv[1]; ids = [k for k in sys.argv[2:] if os.path.exists(f'{CM}/out/{B}/_full/{k}.png')]
os.makedirs('/tmp/pp', exist_ok=True)
for n in range(0, len(ids), 2):
    im = Image.new('RGB', (1120, 1232), (20, 20, 20)); d = ImageDraw.Draw(im)
    for j, k in enumerate(ids[n:n + 2]):
        im.paste(Image.open(f'{CM}/out/{B}/_full/{k}.png').convert('RGB'), (0, j * 620)); d.text((6, j * 620 + 4), k, fill=(255, 255, 0))
    im.save(f'/tmp/pp/{B}_{n // 2:02d}.jpg', quality=86)
print(len(ids), 'cards ->', (len(ids) + 1) // 2, 'images')
