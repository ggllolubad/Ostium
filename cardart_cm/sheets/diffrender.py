#!/usr/bin/env python3
# diffrender.py <new render dir> <B>: which cards of <new>/_full differ from out/<B>/_full, and where (largest box)
import sys,glob,os
from PIL import Image,ImageChops
new,b=sys.argv[1:3]
for f in sorted(glob.glob(new+'/_full/*.png')):
    i=os.path.basename(f);o=f'/home/claude/cardart_cm/out/{b}/_full/{i}'
    if not os.path.exists(o): print(i,'NO OLD');continue
    d=ImageChops.difference(Image.open(f).convert('L').resize((560,306)),Image.open(o).convert('L').resize((560,306))).point(lambda v:255 if v>40 else 0);n=sum(1 for v in d.getdata() if v)
    if n>25: print(i[:-4],n,[2*v for v in d.getbbox()])
