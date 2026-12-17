#!/usr/bin/env python3
# clean3.py (hx batch 3): fill the void hole in the cut-outs of this batch with clean.py's tools. Glass (the two
# mirrors) is filled by inpainting every channel (the card paints its own glass over it anyway); the shell and the hand
# take the best-matching shifted copy of their own surface.
import sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, __import__('os').path.dirname(__file__))
from clean import fill, save, hole, OBJ
def glass(id, seed, grow=6):
    im = np.array(Image.open(OBJ + id + '.png').convert('RGBA')); m = hole(im[..., 3], seed, grow); out = im.copy()
    for c in range(4): out[..., c] = cv2.inpaint(np.ascontiguousarray(im[..., c]), m, 11, cv2.INPAINT_TELEA)
    out[m == 0] = im[m == 0]; out[m > 0, 3] = 255; return out
def do(id):
    if id == 'cracked_glass': out = glass(id, (437, 411))
    elif id == 'mirror_mirror': out = glass(id, (427, 511))
    elif id == 'echoing_hex': out, m = fill(id, (665, 441), grow=5)
    elif id == 'hand_it_back': out, m = fill(id, (251, 458), grow=4)
    else: return False
    save(id, out); return True
if __name__ == '__main__':
    for id in sys.argv[1:]: do(id)
