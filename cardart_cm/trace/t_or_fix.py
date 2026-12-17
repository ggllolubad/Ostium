# the library cut-outs carry a blot: one enclosed transparent hole about 100 px across punched through the painting
# (the background shows through it on the card). Fill each blot's hole from the paint round it (cv2.inpaint) and keep
# the patched copy in trace/or_fix/<id>.png; parts_or.js pins the patched copy when there is one. Real openings (a
# noose's loop, a padlock's shackle, the gaps between a bird's legs) are left alone: only the hole whose box is given.
import sys, numpy as np, cv2
from PIL import Image
OBJ = '/home/claude/ostium/build/emblem2/_objcut/'
BLOT = {'or_stall': [126, 698], 'or_late_blow': [427, 509], 'or_stopped_sand': [508, 349], 'or_bird_bone_ward': [115, 148],
        'or_entrails': [55, 357], 'or_ill_omen': [618, 415], 'or_knot': [188, 410], 'or_bind_fate': [101, 613]}
for k, (bx, by) in BLOT.items():
    im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4)
    i = [j for j in range(1, n) if st[j, 0] == bx and st[j, 1] == by][0]
    hole = (lab == i).astype(np.uint8); hole = cv2.dilate(hole, np.ones((7, 7), np.uint8))   # and the soft rim round it
    rgb = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2BGR); fix = cv2.inpaint(rgb, hole, 9, cv2.INPAINT_TELEA)
    # a little grain back into the patch so it is not smoother than the paint round it
    rng = np.random.default_rng(1); noise = rng.normal(0, 6, fix.shape).astype(np.int16)
    fix = np.where(hole[..., None] > 0, np.clip(fix.astype(np.int16) + noise, 0, 255), fix).astype(np.uint8)
    out = im.copy(); out[..., :3] = cv2.cvtColor(fix, cv2.COLOR_BGR2RGB); out[..., 3] = np.where(hole > 0, 255, im[..., 3])
    Image.fromarray(out).save('or_fix/' + k + '.png'); print(k, int(hole.sum()))
