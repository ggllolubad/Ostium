#!/usr/bin/env python3
"""Install the shrine's layers and sprites (tools/art/shrine/shrine.js -> build/shrine) into assets/art/shrine as WebP,
with anchors.json beside them."""
import os, shutil
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
SRC, DST = os.path.join(ROOT, 'build/shrine'), os.path.join(ROOT, 'assets/art/shrine')
os.makedirs(DST, exist_ok=True)
for k in ['back', 'shrine', 'font', 'water', 'water_red', 'eyes', 'spike_red', 'front', 'flame', 'drop', 'ring']:
    im = Image.open(os.path.join(SRC, k + '.png')).convert('RGBA')
    im.save(os.path.join(DST, k + '.webp'), 'WEBP', quality=92, method=6)
    print(k, im.size, os.path.getsize(os.path.join(DST, k + '.webp')) // 1024, 'KB')
shutil.copy(os.path.join(SRC, 'anchors.json'), os.path.join(DST, 'anchors.json'))
