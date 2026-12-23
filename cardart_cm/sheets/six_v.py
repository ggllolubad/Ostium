#!/usr/bin/env python3
# six_v.py <tag> : the Elementalist's cards whose element versions have no look since their present render, one card a picture, six versions at 560 px (the game's own size)
import sys,os,hashlib,subprocess
from PIL import Image,ImageDraw
CM='/home/claude/cardart_cm/';have=subprocess.run(['python3',CM+'sheets/elvers.py'],capture_output=True,text=True).stdout.split('\n')[0].split()
SK=set(sys.argv[2:]);ids=[]
for h in have:
    if '@' in h:
        i=h[3:].split('@')[0]
        if i not in ids and i not in SK: ids.append(i)
S=open(CM+'sheets/seen.txt','a');n=0
for i in ids:
    im=Image.new('RGB',(1126,3*312),(20,20,20));d=ImageDraw.Draw(im)
    for j,e in enumerate('fire frost lightning water toxin void'.split()):
        p=f'{CM}out/el/_full/{i}_{e}.png'
        if not os.path.exists(p): continue
        S.write(f'el:{i}@{e} '+hashlib.md5(open(p,'rb').read()).hexdigest()+'\n')
        im.paste(Image.open(p).convert('RGB').resize((560,306),Image.LANCZOS),((j%2)*566,(j//2)*312));d.text(((j%2)*566+4,(j//2)*312+3),i+' '+e,fill=(255,255,0))
    im.save(f'/tmp/pp/{sys.argv[1]}_{n}.jpg',quality=88);n+=1
print(n,*ids)
