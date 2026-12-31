# full.py <tile width> <out.jpg> ids... : full-size pictures as the game puts them together (stage 1600x1000): before, then after each choice, one event a row
import sys,json
from PIL import Image,ImageDraw,ImageFont
import os; S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/events/places/'); W=int(sys.argv[1]); H=W*5//8; U=W/1600; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',max(14,W//45))
def put(o,im,r):
    q=im.convert('RGBA').resize((round(r[2]*U),round(r[3]*U)),Image.LANCZOS); o.paste(q,(round(r[0]*U),round(r[1]*U)),q)
rows=[]
for i in sys.argv[3:]:
    p=json.load(open(S+i+'/place.json')); base=Image.new('RGB',(W,H)); put(base,Image.open(S+i+'/ground.webp'),p['ground']); r=[('before',base)]
    for n,b in p['after'].items(): o=base.copy(); put(o,Image.open(S+i+f'/after_{n}.webp'),b); r.append(('after: '+n,o))
    rows.append((i,r))
n=max(len(r) for _,r in rows); out=Image.new('RGB',(W*n,H*len(rows)),(12,12,14)); d=ImageDraw.Draw(out)
for y,(i,r) in enumerate(rows):
    for x,(t,im) in enumerate(r): out.paste(im,(x*W,y*H)); d.text((x*W+10,y*H+8),(i+'  ' if x==0 else '')+t,font=F,fill=(255,240,200),stroke_width=2,stroke_fill=(0,0,0))
out.save(sys.argv[2],quality=92)
