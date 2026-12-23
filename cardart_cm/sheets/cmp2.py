#!/usr/bin/env python3
# cmp2.py : compares every picture in out2/ with out/ (real changes only)
import glob,os
from PIL import Image,ImageChops
CM='/home/claude/cardart_cm/';q=lambda f:Image.open(f).convert('L').resize((373,204),Image.BOX);n=0
for z in sorted(glob.glob(CM+'out2/*/_full/*.png')):
    a=z.replace('/out2/','/out/');n+=1
    if not os.path.exists(a): print('NEW',z[len(CM)+5:]);continue
    t=sum(ImageChops.difference(q(a),q(z)).histogram()[20:])
    if t>12: print('DIFF',z.split('/')[-3]+':'+os.path.basename(z)[:-4],t)
print(n,'compared')
