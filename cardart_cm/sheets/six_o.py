#!/usr/bin/env python3
# six_o.py <tag> B:id... : pictures of out2/ (the full re-render), six a sheet at 560 px (the old game size)
import sys,os
from PIL import Image,ImageDraw
L=sys.argv[2:]
for n in range(0,len(L),6):
    im=Image.new('RGB',(1126,3*320),(20,20,20));d=ImageDraw.Draw(im)
    for j,x in enumerate(L[n:n+6]):
        b,k=x.split(':');im.paste(Image.open(f'/home/claude/cardart_cm/out2/{b}/_full/{k.replace("@","_")}.png').convert('RGB').resize((560,306),Image.LANCZOS),((j%2)*566,(j//2)*320+13));d.text(((j%2)*566+4,(j//2)*320),x,fill=(255,255,0))
    im.save(f'/tmp/pp/{sys.argv[1]}_{n//6}.jpg',quality=87)
print((len(L)+5)//6)
