#!/usr/bin/env python3
# clean2.py (hx batch 2, second helper): fill the void hole in the cut-outs this batch uses, with clean.py's tools.
# The hole is filled by the best-matching translated copy of the object's own surface (fill); where a straight seam or
# outline crossed the hole it is redrawn from the seam's visible ends on both sides.
import sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, __import__('os').path.dirname(__file__))
from clean import fill, save, stroke, hole, OBJ, EL
def seam(out, m, pts, w, col):
    # redraw a line only where it crosses the (grown) hole
    lay = np.zeros(m.shape, np.uint8); q = (np.array(pts, np.float32) * 8).astype(np.int32).reshape(-1, 1, 2)
    cv2.polylines(lay, [q], False, 255, w, cv2.LINE_AA, 3); al = (lay.astype(np.float32) / 255) * (cv2.dilate(m, EL(3)) > 0)
    for c in range(3): out[..., c] = (out[..., c] * (1 - al) + col[c] * al).astype(np.uint8)
def paste(id, seed, grow=5, ok=None):
    # a straight copy (no gradient blend) of the best-matching shifted surface, feathered at the seam: for a surface
    # that repeats exactly along one direction (a pipe along its length), where a blend would smear the stripes
    from clean import best_shift
    im = np.array(Image.open(OBJ + id + '.png').convert('RGBA')); m = hole(im[..., 3], seed, grow); e, dx, dy = best_shift(im, m, ok=ok); print(id, 'paste', dx, dy, round(e, 1))
    src = np.roll(np.roll(im, -dy, axis=0), -dx, axis=1); al = cv2.GaussianBlur((cv2.dilate(m, EL(2)) > 0).astype(np.float32), (0, 0), 1.5)[..., None]
    out = (im * (1 - al) + src * al).astype(np.uint8); return out, m
def do(id):
    if id == 'knell':
        # the right wall of the cote: grey boards; copy from the same wall straight above or below (boards run across)
        out, m = fill(id, (631, 652), grow=5, ok=lambda dx, dy: abs(dx) <= 6 and min(abs(dy - 268), abs(dy + 268), abs(dy - 134), abs(dy + 134)) <= 4)
    elif id == 'dirge':
        # a pipe: the same pipe further along its own length matches it exactly
        out, m = paste(id, (337, 415), grow=5, ok=lambda dx, dy: abs(dx - dy * 0.175) <= 6 and abs(dy) > 90)
    elif id == 'mirror_shard':
        out, m = fill(id, (386, 470), grow=6)
        stroke(out, [(340, 436), (347, 486), (355, 540)], 5, (236, 240, 238))   # the crack, carried across the hole
    elif id == 'martyrs_pin':
        out, m = fill(id, (110, 292), grow=4, shift=(84, -8))   # the clean tan palm beside it, its top outline at the same height
    else: return False
    save(id, out); return True
if __name__ == '__main__':
    for id in sys.argv[1:]: do(id)
