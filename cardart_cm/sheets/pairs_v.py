#!/usr/bin/env python3
# pairs_v.py <id>...: two versions.py sheets to an image: /tmp/pp/w_<n>.jpg
import sys
from PIL import Image
I = sys.argv[1:]
for n in range(0, len(I), 2):
    P = [Image.open(f'/tmp/pp/v_{k}.jpg') for k in I[n:n + 2]]; im = Image.new('RGB', (P[0].width, sum(p.height for p in P))); y = 0
    for p in P: im.paste(p, (0, y)); y += p.height
    im.save(f'/tmp/pp/w_{n // 2}.jpg', quality=86)
