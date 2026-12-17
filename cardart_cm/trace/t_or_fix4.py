# batch 5 blots (same method as t_or_fix.py, which must not be re-run alone): the enclosed transparent hole whose box
# starts at the given corner is inpainted from the paint round it; patched copies go to or_fix/<id>.png
import numpy as np, cv2
from PIL import Image
OBJ = '/home/claude/ostium/build/emblem2/_objcut/'
BLOT = {'or_fulfil_the_omen': [607, 326], 'or_gathering_thread': [165, 482], 'or_tapestry': [679, 438], 'or_spill_the_ink': [529, 262]}
for k, (bx, by) in BLOT.items():
    im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4)
    i = [j for j in range(1, n) if st[j, 0] == bx and st[j, 1] == by][0]
    hole = (lab == i).astype(np.uint8); hole = cv2.dilate(hole, np.ones((7, 7), np.uint8))
    rgb = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2BGR); fix = cv2.inpaint(rgb, hole, 9, cv2.INPAINT_TELEA)
    rng = np.random.default_rng(1); noise = rng.normal(0, 6, fix.shape).astype(np.int16)
    fix = np.where(hole[..., None] > 0, np.clip(fix.astype(np.int16) + noise, 0, 255), fix).astype(np.uint8)
    out = im.copy(); out[..., :3] = cv2.cvtColor(fix, cv2.COLOR_BGR2RGB); out[..., 3] = np.where(hole > 0, 255, im[..., 3])
    Image.fromarray(out).save('or_fix/' + k + '.png'); print(k, int(hole.sum()))
