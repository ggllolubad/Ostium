import json,sys
from PIL import Image,ImageDraw
L=json.load(open(sys.argv[1]));R=[]
for r in L:
    I=[(Image.open(p).convert('RGB'),t) for p,t in r];w=sum(i.width+4 for i,_ in I);o=Image.new('RGB',(w,I[0][0].height+4),(20,20,20));x=0
    for i,t in I: ImageDraw.Draw(i).text((4,2),t,fill=(0,0,0));o.paste(i,(x,0));x+=i.width+4
    R.append(o)
rows=[];MW=1900
for r in R:
    for q in rows:
        if sum(z.width for z in q)+r.width<=MW: q.append(r);break
    else: rows.append([r])
W=max(sum(r.width for r in q) for q in rows);H=sum(max(r.height for r in q) for q in rows);o=Image.new('RGB',(W,H),(20,20,20));y=0
for q in rows:
    x=0
    for r in q:o.paste(r,(x,y));x+=r.width
    y+=max(r.height for r in q)
o.save(sys.argv[2],quality=90)
