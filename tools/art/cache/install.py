#!/usr/bin/env python3
"""Install the hidden cache's layers (tools/art/cache/strongbox.js -> build/cache) into assets/art/cache as WebP, with
anchors.json beside them. The bar is shown at the same scale as the box, so it is halved like the rest (all layers
are drawn at twice the size the screen shows them at its 2560-wide stage, so they stay sharp up to 4K)."""
import json, os, shutil
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
SRC, DST = os.path.join(ROOT, 'build/cache'), os.path.join(ROOT, 'assets/art/cache')
os.makedirs(DST, exist_ok=True)
for k in ['back', 'closed', 'open', 'front', 'bar']:
    im = Image.open(os.path.join(SRC, k + '.png')).convert('RGBA')
    im.save(os.path.join(DST, k + '.webp'), 'WEBP', quality=92, method=6)
    print(k, im.size, os.path.getsize(os.path.join(DST, k + '.webp')) // 1024, 'KB')
shutil.copy(os.path.join(SRC, 'anchors.json'), os.path.join(DST, 'anchors.json'))
