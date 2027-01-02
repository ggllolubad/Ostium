"""faults.py <out.jpg> [--b] <id> ... : the places that breaks.md still has open, cut out of the pictures as they are in the game, numbered, on one sheet; prints number, state, place and words.
A-lines only, with --b the B-lines too. The fastest way to see what an event needs before its scene is opened."""
import os,re,sys
from PIL import Image,ImageDraw,ImageFont
import json
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'../../../..'); S=R+'/assets/art/events/places/'
a=sys.argv[1:]; b='--b' in a; a=[x for x in a if x!='--b']; out,ids=a[0],a[1:]
T=open(R+'/art/process/handover/events_grades/breaks.md').read(); L=[]; n=0; IM={}
def pic(i,st):
    if (i,st) not in IM:
        p=json.load(open(S+i+'/place.json')); im=Image.new('RGB',(3200,2000))
        for f,r in [('ground',p['ground'])]+([(f'after_{st}',p['after'][st])] if st in p['after'] else []):
            q=Image.open(f'{S}{i}/{f}.webp').convert('RGBA').resize((round(r[2]*2),round(r[3]*2)),Image.LANCZOS); im.paste(q,(round(r[0]*2),round(r[1]*2)),q)
        IM[i,st]=im
    return IM[i,st]
for i in ids:
    for l in re.search(r'^## '+i+r'\n(.*?)(?=^## |\Z)',T,re.S|re.M)[1].splitlines():
        m=re.match(r'- \[ \] (.*?) \| (\w+) \| (.*?) \| (.*) \| (\w+)$',l)
        if not m or (m[5]!='A' and not b): continue
        q=re.findall(r'(\d+)-(\d+), ?(\d+)-(\d+)',m[3]); st=re.split(r'[, ]',m[1])[0]; st='before' if st in('all','before') else st
        if not q: continue
        n+=1; x0,x1,y0,y1=(int(v) for v in q[0]); w=max(x1-x0,y1-y0,60)*1.5; cx,cy=(x0+x1)/2,(y0+y1)/2; x=min(max(cx-w/2,0),1600-min(w,1600)); y=min(max(cy-w/2,0),1000-min(w,1000)); w2=min(w,1000)
        c=pic(i,st).crop((int(x*2),int(y*2),int((x+w2)*2),int((y+w2)*2))).resize((420,420),Image.LANCZOS); d=ImageDraw.Draw(c); d.rectangle((0,0,34,26),fill=(0,0,0)); d.text((5,1),str(n),fill=(255,230,90),font=ImageFont.load_default(22)); L.append(c); print(n,i,m[1],'|',m[2],'|',m[3],'|',m[4])
k=min(5,max(1,len(L))); o=Image.new('RGB',(k*424,-(-len(L)//k)*424))
for j,c in enumerate(L): o.paste(c,(j%k*424,j//k*424))
o.save(out,quality=90)
