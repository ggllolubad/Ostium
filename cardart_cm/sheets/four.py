#!/usr/bin/env python3
# four.py <tag> B:id ...: four an image at 780 px (for cards already looked at full size in an earlier chat): /tmp/pp/<tag>_N.jpg
import sys,hashlib
from PIL import Image,ImageDraw
SEEN=open('/home/claude/cardart_cm/sheets/seen.txt','a')
t=sys.argv[1];S=[a.split(':') for a in sys.argv[2:]];W,H=780,426
for s in range(0,len(S),4):
    P=S[s:s+4];im=Image.new('RGB',(2*W+8,((len(P)+1)//2)*(H+6)),(20,20,20));d=ImageDraw.Draw(im)
    for j,(b,k) in enumerate(P):
        f=f'/home/claude/cardart_cm/out/{b}/_full/{k.replace("@","_")}.png'
        SEEN.write(b+':'+k+' '+hashlib.md5(open(f,'rb').read()).hexdigest()+'\n')
        X,Y=(j%2)*(W+8),(j//2)*(H+6);im.paste(Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS),(X,Y));d.text((X+5,Y+4),k,fill=(255,255,0))
    im.save(f'/tmp/pp/{t}_{s//4}.jpg',quality=90)
