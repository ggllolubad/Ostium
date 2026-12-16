#!/usr/bin/env python3
"""Install the bespoke stops' ground (tools/art/stage/ground.js -> build/stage/ground.png) as assets/art/stage/ground.webp."""
import os
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
os.makedirs(os.path.join(ROOT, 'assets/art/stage'), exist_ok=True)
Image.open(os.path.join(ROOT, 'build/stage/ground.png')).convert('RGB').save(os.path.join(ROOT, 'assets/art/stage/ground.webp'), 'WEBP', quality=90, method=6)
