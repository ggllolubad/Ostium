#!/usr/bin/env python3
# view.py <tag> B:id ...: 780 px renders, two across, six an image: /tmp/pp/<tag>_N.jpg
import sys
from PIL import Image,ImageDraw
t=sys.argv[1];S=[a.split(':') for a in sys.argv[2:]]
for s in range(0,len(S),6):
    P=S[s:s+6];im=Image.new('RGB',(1568,-(-len(P)//2)*432),(20,20,20));d=ImageDraw.Draw(im)
    for j,(b,k) in enumerate(P):
        x,y=(j%2)*786,(j//2)*432;im.paste(Image.open(f'/home/claude/cardart_cm/out/{b}/_full/{k.replace("@","_")}.png').convert('RGB').resize((782,428),3),(x,y));d.text((x+5,y+4),k,fill=(255,255,0))
    im.save(f'/tmp/pp/{t}_{s//6}.jpg',quality=88)
