#!/usr/bin/env python3
# six.py <tag> <outdir> id ... : six cards a sheet at 900 px, /tmp/pp/<tag>_N.jpg; outdir e.g. out/{b} or out/n4/{b}, {b} = bw du bm al pv el or vs hx by the id ('hx' for ids with no known prefix)
import sys,os
from PIL import Image,ImageDraw
t,o=sys.argv[1:3];L=sys.argv[3:]
def b(i):
    p=i.split('_')[0];return {'ve':'vs','fl':'al'}.get(p,p if p in('bw','du','bm','al','pv','el','or') else 'hx')
for p in range(0,len(L),6):
    im=Image.new('RGB',(1808,3*508));d=ImageDraw.Draw(im)
    for k,i in enumerate(L[p:p+6]):
        x,y=k%2*906,k//2*508;f=o.replace('{b}',b(i))+f'/_full/{i}.png'
        if os.path.exists(f): im.paste(Image.open(f).convert('RGB').resize((900,492),Image.LANCZOS),(x,y+14))
        d.text((x+4,y+1),i,fill='yellow')
    im.save(f'/tmp/pp/{t}_{p//6}.jpg',quality=88);print(f'/tmp/pp/{t}_{p//6}.jpg')
