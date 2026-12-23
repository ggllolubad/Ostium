#!/usr/bin/env python3
# two.py <tag> B:id ...: full-size renders (1120 px), two an image, one above the other: /tmp/pp/<tag>_N.jpg
import sys,hashlib
from PIL import Image,ImageDraw
SEEN=open('/home/claude/cardart_cm/sheets/seen.txt','a');FULL=open('/home/claude/cardart_cm/sheets/seen_full.txt','a')
t=sys.argv[1];S=[a.split(':') for a in sys.argv[2:]]
for s in range(0,len(S),2):
    P=S[s:s+2];im=Image.new('RGB',(1120,len(P)*618),(20,20,20));d=ImageDraw.Draw(im)
    for j,(b,k) in enumerate(P):
        SEEN.write(b+':'+k+' '+hashlib.md5(open(f'/home/claude/cardart_cm/out/{b}/_full/{k.replace("@","_")}.png','rb').read()).hexdigest()+'\n');FULL.write(b+':'+k+' '+hashlib.md5(open(f'/home/claude/cardart_cm/out/{b}/_full/{k.replace("@","_")}.png','rb').read()).hexdigest()+'\n')
        im.paste(Image.open(f'/home/claude/cardart_cm/out/{b}/_full/{k.replace("@","_")}.png').convert('RGB'),(0,j*618));d.text((5,j*618+4),k,fill=(255,255,0))
    im.save(f'/tmp/pp/{t}_{s//2}.jpg',quality=90)
