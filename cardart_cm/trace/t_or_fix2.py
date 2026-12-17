# the batch-3 Oracle cut-outs carry the same blot as t_or_fix.py's: a transparent hole about 100-150 px across punched
# through the painting. Enclosed holes are filled from the paint round them (cv2.inpaint), as in t_or_fix.py. Two are
# not enclosed: the horn's (or_guiding_word) bites through its upper edge, so its outline is closed first (a morphological
# close of the horn's alpha in the blot's box) and the new edge inked; the lantern's (or_starlit_ward) sits in a pane of
# glass that is itself semi-transparent (alpha about 80), so its hole is the fully clear patch in the pane and it is
# refilled at the pane's own alpha. Patched copies go to or_fix/<id>.png, which parts_or.js pins in place of the library's.
import numpy as np, cv2
from PIL import Image
OBJ = '/home/claude/ostium/build/emblem2/_objcut/'
def fill(im, hole, alpha=255, grain=6):
    rgb = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2BGR); fix = cv2.inpaint(rgb, hole, 9, cv2.INPAINT_TELEA)
    rng = np.random.default_rng(1); noise = rng.normal(0, grain, fix.shape).astype(np.int16)
    fix = np.where(hole[..., None] > 0, np.clip(fix.astype(np.int16) + noise, 0, 255), fix).astype(np.uint8)
    out = im.copy(); out[..., :3] = cv2.cvtColor(fix, cv2.COLOR_BGR2RGB); out[..., 3] = np.where(hole > 0, alpha, im[..., 3]); return out
def enclosed(k, box):
    im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4)
    i = [j for j in range(1, n) if st[j, 0] == box[0] and st[j, 1] == box[1]][0]
    hole = cv2.dilate((lab == i).astype(np.uint8), np.ones((7, 7), np.uint8))
    Image.fromarray(fill(im, hole)).save('or_fix/' + k + '.png'); print(k, int(hole.sum()))
for k, box in {'or_red_letter': [494, 229], 'or_woven_shield': [497, 259], 'or_hollow_gaze': [661, 371], 'or_unmaking': [435, 421]}.items(): enclosed(k, box)
# the lantern: the clear patch inside its glass
k = 'or_starlit_ward'; im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); z = (im[..., 3] < 10).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(z, connectivity=4); i = [j for j in range(1, n) if st[j, 0] == 185 and st[j, 1] == 522][0]
hole = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8)) & (im[..., 3] < 120).astype(np.uint8)
ring = cv2.dilate(hole, np.ones((15, 15), np.uint8)) & (1 - hole); pa = int(np.median(im[..., 3][ring > 0]))
Image.fromarray(fill(im, hole, alpha=pa, grain=3)).save('or_fix/' + k + '.png'); print(k, int(hole.sum()), 'pane alpha', pa)
# the horn: the blot is a round hole that breaks through the horn's upper edge. Its hole is the clear pixels inside an
# ellipse round it (measured: centre 948,158, 74 x 66) and below the horn's upper edge, which is carried straight across
# the bite from the edge's measured rows either side of it (x 860 and 1030); filled from the paint round it, and the
# carried edge inked like the painting's own outline
k = 'or_guiding_word'; im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8); Hh, Ww = a.shape
topAt = lambda x: int(np.where(a[:, x])[0].min()); xa, xb = 860, 1030; ya, yb = topAt(xa), topAt(xb)
yy, xx = np.mgrid[0:Hh, 0:Ww]; edgeY = ya + (yb - ya) * (xx - xa) / (xb - xa)
ell = (((xx - 948) / 74.0) ** 2 + ((yy - 158) / 66.0) ** 2) <= 1
hole = (ell & (yy >= edgeY) & (a == 0)).astype(np.uint8); hole = cv2.dilate(hole, np.ones((5, 5), np.uint8)) & (yy >= edgeY).astype(np.uint8) & ell.astype(np.uint8)
out = fill(im, hole)
ink = ((yy >= edgeY) & (yy <= edgeY + 6) & (xx > xa + 30) & (xx < xb - 30) & ell).astype(bool)
out[ink, :3] = (34, 24, 20); out[ink, 3] = 255
Image.fromarray(out).save('or_fix/' + k + '.png'); print(k, int(hole.sum()), int(ink.sum()), ya, yb)
