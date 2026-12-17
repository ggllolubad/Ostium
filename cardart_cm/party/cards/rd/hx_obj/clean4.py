#!/usr/bin/env python3
# clean4.py (hx batch 4): fill the void hole in this batch's cut-outs with clean.py's tools (the best-matching shifted
# copy of the object's own surface, blended at the seam).
import sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from clean import fill, save
def do(id):
    if id == 'hedge_charm': out, m = fill(id, (380, 843), grow=5)
    else: return False
    save(id, out); return True
if __name__ == '__main__':
    for id in sys.argv[1:]: do(id)
