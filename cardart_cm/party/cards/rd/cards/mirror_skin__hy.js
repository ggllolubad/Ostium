'use strict';
// Mirrored Cowl (hybrid): the cowl stands guard; a foe's cleaver breaks on the ward round it. Touch-up 2026-12-09
// (docs/design/art-renames-03.md): the green hood carries a silvered sheen, a mirror's polish over the cloth, so it
// reads as the mirrored cowl. The sheen is laid on the object's own cut (rd/objcut.js) as mirror_skin_silver.
const fs = require('fs'), { execFileSync } = require('child_process');
const hy = require('../hy');
const OBJ = '/home/claude/ostium/build/emblem2/_objcut';
module.exports = () => {
  const src = OBJ + '/mirror_skin.png', dst = OBJ + '/mirror_skin_silver.png';
  // the sheen: every green-hued pixel of the cloth pulled toward silver, most along a diagonal band from the upper left
  // (the light), with a thin bright streak where the polish catches it
  execFileSync('python3', ['-c', `
import numpy as np
from PIL import Image
im = np.asarray(Image.open('${src}').convert('RGBA')).astype(np.float32) / 255
rgb, a = im[..., :3], im[..., 3:]
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
green = np.clip((g - np.maximum(r, b)) * 40, 0, 1)[..., None] * (a > 0.5)
H, W = r.shape; yy, xx = np.mgrid[0:H, 0:W]
d = (xx / W + yy / H)
band = np.exp(-((d - 0.62) / 0.16) ** 2)[..., None]
streak = np.exp(-((d - 0.56) / 0.025) ** 2)[..., None]
lum = rgb.mean(axis=2, keepdims=True)
silver = np.clip(lum * 0.55 + 0.38 + 0.25 * band, 0, 1) * np.array([0.92, 0.96, 1.0])
out = rgb * (1 - green * (0.35 + 0.45 * band)) + silver * green * (0.35 + 0.45 * band)
out = np.clip(out + green * streak * 0.5, 0, 1)
Image.fromarray((np.concatenate([out, a], axis=2) * 255).astype(np.uint8), 'RGBA').save('${dst}')
`]);
  const C = hy.card('mirror_skin', { land: [560, 300] });
  hy.V.ward(C, 'mirror_skin_silver', { at: [480, 320], h: 450, rot: -3, R: 290 });
  return C.svg();
};
