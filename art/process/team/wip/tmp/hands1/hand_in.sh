#!/bin/bash
# hand_in.sh batchname key... : sheets for the reviewer
N=$1; shift; T=/home/claude/team/tmp/hands1; P=/home/claude/team/review/pics; cd $T; mkdir -p hr
for k in "$@"; do nice python3 /home/claude/ostium/art/process/team/hands_sheet.py hr --single --tile 640 $k >/dev/null 2>&1; done
python3 - $N "$@" <<'Y'
import sys
from PIL import Image,ImageDraw
n,ks=sys.argv[1],sys.argv[2:];T='/home/claude/team/tmp/hands1/';P='/home/claude/team/review/pics/';R='/home/claude/ostium/assets/art/rigs_li/'
I=[]
for k in ks:
    i=Image.open(T+f'hr/{k}.jpg');I+=[i.crop((x,0,min(x+1280,i.width),640)) for x in range(0,i.width,1280)]
    f=Image.open(R+k+'/full.webp').convert('RGBA');g=Image.new('RGBA',f.size,'#96948e');g.alpha_composite(f);g.convert('RGB').save(P+f'hands1_{k}.jpg',quality=92)
for p in range(0,len(I),8):
    J=I[p:p+8];S=Image.new('RGB',(2570,-(-len(J)//2)*646),'#222')
    for a,i in enumerate(J): S.paste(i,(a%2*1290,a//2*646))
    S.save(P+f'hands1_{n}_{p//8+1}.jpg',quality=90);print(P+f'hands1_{n}_{p//8+1}.jpg',S.size)
Y
