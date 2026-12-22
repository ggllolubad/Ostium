#!/usr/bin/env python3
# versions.py <id>...: the element versions of each card on one sheet (3 across, 560 px, fire water frost / lightning toxin void): /tmp/pp/v_<id>.jpg
import sys, os; os.makedirs('/tmp/pp', exist_ok=True)
from PIL import Image, ImageDraw
for k in sys.argv[1:]:
    im = Image.new('RGB', (3 * 564, 2 * 326), (20, 20, 20)); d = ImageDraw.Draw(im)
    for i, e in enumerate(('fire', 'water', 'frost', 'lightning', 'toxin', 'void')):
        x, y = (i % 3) * 564, (i // 3) * 326; im.paste(Image.open(f'/home/claude/cardart_cm/out/el/{k}_{e}.jpg').convert('RGB'), (x, y + 18)); d.text((x + 3, y + 4), f'{k} {e}', fill=(255, 255, 0))
    im.save(f'/tmp/pp/v_{k}.jpg', quality=87)
