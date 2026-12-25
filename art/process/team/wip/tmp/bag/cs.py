import json,sys
from PIL import Image,ImageDraw
F=json.load(open('/tmp/F.json')); L=sys.argv[2:]; im=Image.new('RGB',(1808,((len(L)+1)//2)*300))
for i,q in enumerate(L):
    D,r=q.rsplit('/',1); a=Image.open(D+'/'+r+'/ground.webp').convert('RGB'); k=a.width/2400; a=a.crop(tuple(int(v*k) for v in (400,215,2000,735))).resize((900,293),Image.LANCZOS); d=ImageDraw.Draw(a)
    for x,y in F: d.line([(x*.5625,350*.5625),(y*.5625,350*.5625)],fill=(255,50,50),width=3)
    im.paste(a,((i%2)*908,(i//2)*300)); ImageDraw.Draw(im).text(((i%2)*908+5,(i//2)*300+3),r,fill='white')
im.save(sys.argv[1],quality=90)
