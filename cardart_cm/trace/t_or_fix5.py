# batch 6 blots (same method as t_or_fix.py, which must not be re-run alone): the enclosed transparent hole whose box
# starts at the given corner is inpainted from the paint round it; patched copies go to or_fix/<id>.png.
# The shears' blot is not enclosed: it bites the right edge of the left blade (rows 625..728). The blade's edge is
# carried straight across the bite from its measured rows either side (x 394 at y 600, x 422 at y 730): each bitten row
# is copied from an unbitten row of the same blade, shifted along the blade's slope.
import numpy as np, cv2
from PIL import Image
OBJ = '/home/claude/ostium/build/emblem2/_objcut/'
def fill(im, hole, grain=6):
    rgb = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2BGR); fix = cv2.inpaint(rgb, hole, 9, cv2.INPAINT_TELEA)
    rng = np.random.default_rng(1); noise = rng.normal(0, grain, fix.shape).astype(np.int16)
    fix = np.where(hole[..., None] > 0, np.clip(fix.astype(np.int16) + noise, 0, 255), fix).astype(np.uint8)
    out = im.copy(); out[..., :3] = cv2.cvtColor(fix, cv2.COLOR_BGR2RGB); out[..., 3] = np.where(hole > 0, 255, im[..., 3]); return out
BLOT = {'or_quiet_hour': [217, 431], 'or_unwritten': [1048, 537], 'or_stolen_hour': [376, 396], 'or_forestalled': [803, 425], 'or_collapse': [199, 315]}
for k, (bx, by) in BLOT.items():
    im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4)
    i = [j for j in range(1, n) if st[j, 0] == bx and st[j, 1] == by][0]
    hole = cv2.dilate((lab == i).astype(np.uint8), np.ones((7, 7), np.uint8))
    Image.fromarray(fill(im, hole)).save('or_fix/' + k + '.png'); print(k, int(hole.sum()))
k = 'or_cut_the_cord'; im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); out = im.copy()
# each bitten row is rebuilt from an unbitten row of the same blade below it (row 740), shifted along the blade's slope
# (28 px across per 130 down), only its outer 20 px (the other blade overlaps it further in): the blade is a straight
# strip there, so its face, light and inked edge carry over
for y in range(618, 734):
    dx = (740 - y) * 28 / 130
    xe = 394 + (y - 600) * 28 / 130
    for x in range(int(xe - 20), int(xe + 12)):
        xs = x + dx; x0 = int(xs); t = xs - x0
        out[y, x] = np.round(im[740, x0] * (1 - t) + im[740, x0 + 1] * t).astype(np.uint8)
Image.fromarray(out).save('or_fix/' + k + '.png'); print(k, 'rebuilt rows 618..733')
# the tablet's own stylus (lying across the foot of its right leaf) is taken out of the patched copy: the card draws the
# Oracle's stylus in her fist, and two styluses would read as two tools. Its thin body is what a large opening drops
# from the cut-out; where it lies over the leaf it is filled from the leaf round it, elsewhere made clear.
k = 'or_unwritten'; im = np.array(Image.open('or_fix/' + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
op = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((41, 41), np.uint8)); thin = cv2.dilate(a & (1 - op), np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(thin); j = 1 + int(np.argmax(st[1:, 4]))   # the stylus's free end: the biggest thin part
# its whole length (over the leaf too): the straight line fitted to that free end, out to its far tip (the traced pale
# stylus line ends at x 1404, y 992), 15 px either side
ys, xs = np.where(lab == j); c = np.array([xs.mean(), ys.mean()]); _, _, vt = np.linalg.svd(np.stack([xs - c[0], ys - c[1]], 1), full_matrices=False); u = vt[0] if vt[0][0] > 0 else -vt[0]
H2, W2 = a.shape; YY, XX = np.mgrid[0:H2, 0:W2]; t = (XX - c[0]) * u[0] + (YY - c[1]) * u[1]; dist = np.abs((XX - c[0]) * u[1] - (YY - c[1]) * u[0])
t0 = ((xs - c[0]) * u[0] + (ys - c[1]) * u[1]).min() - 4; t1 = (1418 - c[0]) * u[0] + (988 - c[1]) * u[1]
stl = ((dist < 15) & (t > t0) & (t < t1) & (a > 0)).astype(np.uint8)
# the leaf under it: the opened body, grown back to its own edge
leaf = cv2.dilate(op, np.ones((9, 9), np.uint8)) & a
over = stl & leaf; out = fill(im, cv2.dilate(over, np.ones((5, 5), np.uint8)), grain=5); out[..., 3] = np.where((stl > 0) & (leaf == 0), 0, out[..., 3])
Image.fromarray(out).save('or_fix/' + k + '.png'); print(k, 'stylus removed', int(stl.sum()), int(over.sum()))
