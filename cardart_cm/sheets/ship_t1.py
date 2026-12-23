#!/usr/bin/env python3
# ship_t1.py: ship re-rendered old-template cards (out/t1, FOE2=1): the hooded foe with arms, the heroes' current looks, the new ice. Interim: they still await their redraw. args: ids to leave out
import json,os,shutil,sys
from PIL import Image
CM='/home/claude/cardart_cm/';G='/home/claude/ostium/';skip=set(sys.argv[1:])
c=json.load(open(G+'data/cards.json'));c=c if isinstance(c,list) else c.get('cards',c);cd={x['id']:x for x in c} if isinstance(c,list) else c
E=('fire','water','frost','lightning','toxin','void');n=0;ids=[]
for f in sorted(os.listdir(CM+'out/t1')):
    if not f.endswith('.jpg'): continue
    k=f[:-4];b=k;e=''
    for x in E:
        if k.endswith('_'+x) and k not in cd: b=k[:-len(x)-1];e='_'+x
    if b in skip or b not in cd: print('left',k); continue
    d=G+'assets/art/cards/'+cd[b].get('art',b)+e+'.jpg'
    if not os.path.exists(d): print('no live',k); continue
    if Image.open(CM+'out/t1/'+f).size!=(840,459): print('size',k); continue
    shutil.copy(CM+'out/t1/'+f,d);n+=1;ids.append(k)
json.dump(ids,open(CM+'sheets/interim_t1.json','w'));print(n)
