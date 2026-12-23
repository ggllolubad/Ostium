"""shop_tex.py: assets/art/ui/shop/light.png, a soft warm pool of light for the keeper's lamp over a shop panel. The
plates, tags, slates and wafer that this file used to draw are in tools/art/ui/strips.py since 2026-12-23.
Run: python3 tools/art/shop_tex.py
"""
import os
import numpy as np
from PIL import Image

L = 512
yy, xx = np.mgrid[0:L, 0:L]
a = np.clip(1 - np.hypot(xx - L / 2, yy - L / 2) / (L / 2), 0, 1) ** 1.8
light = np.zeros((L, L, 4), np.uint8)
light[..., :3] = (255, 196, 120)
light[..., 3] = (a * 255).astype(np.uint8)
Image.fromarray(light).save(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'art', 'ui', 'shop', 'light.png'))
