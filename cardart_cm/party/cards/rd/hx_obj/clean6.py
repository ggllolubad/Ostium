#!/usr/bin/env python3
# clean6.py (hx batch 6): fill the void hole in this batch's cut-outs with clean.py's tools (the best-matching shifted
# copy of the object's own surface, blended at the seam). witching_hour: only the hole in the dial (the ring and the
# chain links are real openings); scapegoat: only the hole in the skull's face (the horn curls are real openings).
# bell_book_candle has no void hole (its gap cuts the snuffer's shaft in two; the card draws its own snuffer).
import sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from clean import fill, save
SEEDS = {'pact_of_bones': (125, 193), 'sin_eater': (484, 430), 'deaths_ledger': (1225, 219), 'witching_hour': (364, 831),
         'scapegoat': (693, 550)}
def do(id, reach=200):
    if id not in SEEDS: return False
    out, m = fill(id, SEEDS[id], grow=5, reach=reach); save(id, out); return True
if __name__ == '__main__':
    for id in sys.argv[1:]: do(id)
# witching_hour: the dial's old hands (and the ticks the fill copied into the middle) are lifted out, so the card can
# set its own hands at midnight: dark marks inside the tick ring are inpainted from the face round them.
def bare_dial(c=(241, 760), r=150):
    import numpy as np, cv2
    from PIL import Image
    p = OUT_ + 'witching_hour.png'; a = np.array(Image.open(p).convert('RGBA')); lum = a[..., :3].astype(int).mean(2)
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; inner = (xx - c[0]) ** 2 + (yy - c[1]) ** 2 < r * r
    m = ((lum < 150) & inner).astype(np.uint8); m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    a[..., :3] = cv2.inpaint(np.ascontiguousarray(a[..., :3]), m, 9, cv2.INPAINT_TELEA); Image.fromarray(a).save(p)
OUT_ = __import__('os').path.dirname(__file__) + '/'
if __name__ == '__main__' and 'witching_hour' in sys.argv[1:]: bare_dial()
