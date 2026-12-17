#!/usr/bin/env python3
# clean5.py (hx batch 5): fill the void hole in this batch's cut-outs with clean.py's tools (the best-matching shifted
# copy of the object's own surface, blended at the seam). lych_gate has no void hole (its gaps are real openings).
import sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from clean import fill, save
SEEDS = {'blood_on_the_poppets': (392, 665), 'old_wounds': (299, 609), 'toll_the_hour': (791, 668), 'passing_bell': (471, 669),
         'borrowed_strength': (397, 733), 'turn_the_glass': (671, 436), 'backed_with_silver': (599, 345)}
def do(id, reach=200):
    if id not in SEEDS: return False
    out, m = fill(id, SEEDS[id], grow=5, reach=reach); save(id, out); return True
if __name__ == '__main__':
    for id in sys.argv[1:]: do(id)
