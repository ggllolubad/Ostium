# batch 8 blots (same method as t_or_fix5.py; safe to run alone): the enclosed transparent hole whose box starts at the
# given corner is inpainted from the paint round it; patched copies go to or_fix/<id>.png. The omen stone's own bored
# hole is painted (opaque) and is left alone; only the blot beside it is filled.
import numpy as np, cv2
from PIL import Image
OBJ = '/home/claude/ostium/build/emblem2/_objcut/'
def fill(im, hole, grain=6):
    rgb = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2BGR); fix = cv2.inpaint(rgb, hole, 9, cv2.INPAINT_TELEA)
    rng = np.random.default_rng(1); noise = rng.normal(0, grain, fix.shape).astype(np.int16)
    fix = np.where(hole[..., None] > 0, np.clip(fix.astype(np.int16) + noise, 0, 255), fix).astype(np.uint8)
    out = im.copy(); out[..., :3] = cv2.cvtColor(fix, cv2.COLOR_BGR2RGB); out[..., 3] = np.where(hole > 0, 255, im[..., 3]); return out
BLOT = {'or_accelerate': [133, 587], 'or_painted_eye': [737, 554], 'or_stopped_clock': [158, 876], 'or_clock_face': [641, 601], 'or_run_back_the_sand': [446, 210], 'or_knucklebone_charm': [365, 830]}
for k, (bx, by) in BLOT.items():
    im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4)
    i = [j for j in range(1, n) if st[j, 0] == bx and st[j, 1] == by][0]
    hole = cv2.dilate((lab == i).astype(np.uint8), np.ones((7, 7), np.uint8))
    Image.fromarray(fill(im, hole)).save('or_fix/' + k + '.png'); print(k, int(hole.sum()))
# the pendulum's bob is a sunburst round its centre (136, 918): a hub ringed in brown (radius 19..27), rays every 24
# degrees from radius 27 out to 60 or 84 by turns, an outer ring at 106. The blot (right of the hub) is inpainted for the
# brass, then the three rays it ate (at 342, 6 and 30 degrees, lengths measured from their neighbours across the hub)
# and the hub's ring are drawn back in the ray colour (sampled, 108 79 34), only inside the blot
k = 'or_stopped_clock'; im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4); i = [j for j in range(1, n) if st[j, 0] == 158 and st[j, 1] == 876][0]
hole = cv2.dilate((lab == i).astype(np.uint8), np.ones((9, 9), np.uint8)); out = fill(im, hole, 4)
ink = out[..., :3].copy(); col = (108, 79, 34); S = 8   # drawn at 8x subpixel precision
cv2.circle(ink, (136 * S, 918 * S), 22 * S, col, 5, cv2.LINE_AA, 3)
for ang, L in [(342, 82), (6, 60), (30, 84)]:
    t = np.radians(ang); p0 = (int((136 + 27 * np.cos(t)) * S), int((918 + 27 * np.sin(t)) * S)); p1 = (int((136 + L * np.cos(t)) * S), int((918 + L * np.sin(t)) * S))
    cv2.line(ink, p0, p1, col, 4, cv2.LINE_AA, 3)
m = hole > 0; out[m, :3] = ink[m]
Image.fromarray(out).save('or_fix/' + k + '.png'); print(k, 'rays redrawn', int(m.sum()))
# the feather's blot is not enclosed: it bites a notch into the right edge of the vane (box x 390..520, y 320..430). The
# notch is the part of the feather's convex hull there that is not painted; it is inpainted from the vane round it (the
# barbs' stripes carry over as a blur, then the vane's own grain is added back)
k = 'or_wring_the_bird'; im = np.array(Image.open(OBJ + k + '.png').convert('RGBA')); a = (im[..., 3] > 128).astype(np.uint8)
c, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); hull = np.zeros_like(a); cv2.fillPoly(hull, [cv2.convexHull(max(c, key=cv2.contourArea))], 1)
box = np.zeros_like(a); box[320:432, 380:525] = 1; hole = ((hull > 0) & (a == 0) & (box > 0)).astype(np.uint8); hole = cv2.dilate(hole, np.ones((5, 5), np.uint8)) & box
Image.fromarray(fill(im, hole, 10)).save('or_fix/' + k + '.png'); print(k, int(hole.sum()))
