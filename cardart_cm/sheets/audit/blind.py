#!/usr/bin/env python3
# blind.py <round> <spec>...: numbered shuffled sheets (2x2, 800 px wide each) for the reviewer. spec = B:id (new render) or G:id (shipped anchor)
import sys, random, json, os
from PIL import Image, ImageDraw
CM='/home/claude/cardart_cm/'; r=sys.argv[1]; S=sys.argv[2:]; random.Random(r).shuffle(S)
json.dump({i+1:s for i,s in enumerate(S)}, open(f'/tmp/bl_key_{r}.json','w'))
c=json.load(open('/home/claude/ostium/data/cards.json')); L=c if isinstance(c,list) else c.get('cards',c); cd=L if isinstance(L,dict) else {x['id']:x for x in L}
W,H=800,437; out=[]
for s in range(0,len(S),4):
    im=Image.new('RGB',(2*W+8,2*(H+24)),(20,20,20)); d=ImageDraw.Draw(im)
    for j,x in enumerate(S[s:s+4]):
        B,k=x.split(':'); base=k.split('@')[0]; k=k.replace('@','_')   # id@course = that element's version
        p=f'/home/claude/ostium/assets/art/cards/{cd[base].get("art",base)}.jpg' if B=='G' else (f'{CM}out/{B}/_full/{k}.png' if os.path.exists(f'{CM}out/{B}/_full/{k}.png') else f'{CM}out/{B}/{k}.jpg')
        X,Y=(j%2)*(W+8),(j//2)*(H+24); im.paste(Image.open(p).convert('RGB').resize((560,306),Image.LANCZOS).resize((W,H),Image.LANCZOS),(X,Y+22)); d.text((X+4,Y+6),f'{s+j+1}. {cd[base]["name"]}',fill=(255,255,0))
    f=f'/tmp/bl/{r}_{s//4}.jpg'; im.save(f,quality=88); out.append(f)
json.dump({str(i+1):[cd[x.split(':')[1].split('@')[0]]['name'],str(cd[x.split(':')[1].split('@')[0]].get('text',''))[:160]] for i,x in enumerate(S)},open(f'/tmp/bl/{r}_text.json','w'),indent=0)
print(*out)
