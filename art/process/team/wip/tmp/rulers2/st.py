import sys,glob,os
from PIL import Image
s=sys.argv[1]; F=sorted(glob.glob(f'/home/claude/ostium/art/process/shots/{s}/*strip.jpg')); L=[Image.open(f) for f in F]; print([os.path.basename(f)[3:-10] for f in F],L[0].size)
R=[L[i:i+2] for i in range(0,len(L),2)]; H=[max(q.height for q in r) for r in R]; d=Image.new('RGB',(2560,sum(H))); y=0
for r,h in zip(R,H):
    for j,q in enumerate(r): d.paste(q,(j*1280,y))
    y+=h
d.save(f'/home/claude/team/tmp/rulers2/{s}.jpg',quality=88)
for f in glob.glob(f'/home/claude/ostium/art/process/shots/{s}/*.webp'): os.remove(f)
