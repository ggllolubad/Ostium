#!/usr/bin/env python3
# export_final.py [dest]: the final export. Every card picture, element versions included, from the 1120 x 612 renders in out/<folder>/_full to 840 x 459 JPEG
# (size asked for by the 4K chat through Cole, 23 Dec: the old 560 x 306 is too coarse for a 4K screen; the game scales the picture to fit).
# Without a dest it writes to /home/claude/card_export (outside every repository, not the game). For the merge: dest = <game>/assets/art/cards.
import os,sys
from PIL import Image
CM='/home/claude/cardart_cm/';sys.path.insert(0,CM+'sheets/audit');import state
D=(sys.argv[1] if len(sys.argv)>1 else '/home/claude/card_export').rstrip('/')+'/';W,H=840,459;E='fire frost lightning water toxin void'.split()
os.makedirs(D,exist_ok=True);B={};n=0;bad=[];new=[];tot=0
for x in open(CM+'sheets/night_clean.txt').read().split():
    if ':' in x: b,k=x.split(':');B[k.split('@')[0]]=b
for k,c in sorted(state.cd.items()):
    a=c.get('art',k);b=B.get(k);jobs=[(k,a)]
    if b=='el': jobs+=[(f'{k}_{e}',f'{a}_{e}') for e in E if os.path.exists(f'{CM}out/el/_full/{k}_{e}.png')]
    for s,o in jobs:
        p=f'{CM}out/{b}/_full/{s}.png'
        if not os.path.exists(p): bad.append((o,'no render'));continue
        im=Image.open(p).convert('RGB')
        if im.size!=(1120,612): bad.append((o,im.size));continue
        if not os.path.exists('/home/claude/ostium/assets/art/cards/'+o+'.jpg'): new.append(o)
        im.resize((W,H),Image.LANCZOS).save(D+o+'.jpg',quality=90);n+=1;tot+=os.path.getsize(D+o+'.jpg')
print(n,'pictures',f'{tot/1e6:.0f} MB','to',D);print('faults:',bad);print('new names (no .import in the game yet):',new)
