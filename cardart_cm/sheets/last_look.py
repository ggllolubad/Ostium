#!/usr/bin/env python3
# last_look.py : splits every card of the game (one version each for the Elementalist, turning through the six) into rounds of 36 for the last blind look; writes sheets/last_look.json {round:[specs]}
import json,sys,os,random,re
CM='/home/claude/cardart_cm/';sys.path.insert(0,CM+'sheets/audit');import state
E='fire frost lightning water toxin void'.split()
nc=[x for x in open(CM+'sheets/night_clean.txt').read().split() if ':' in x];B={}
for x in nc: b,k=x.split(':');B[k.split('@')[0]]=b
out=[];miss=[]
for n,k in enumerate(sorted(state.cd)):
    b=B.get(k)
    if not b: miss.append(k);continue
    v=[e for e in E if os.path.exists(f'{CM}out/{b}/_full/{k}_{e}.png')] if b=='el' else []
    s=f'{b}:{k}@{v[n%len(v)]}' if v else f'{b}:{k}'
    if not os.path.exists(f'{CM}out/{b}/_full/{s.split(":")[1].replace("@","_")}.png'): miss.append(s);continue
    out.append(s)
random.Random(1223).shuffle(out)
R={f'm{201+i//36}':out[i:i+36] for i in range(0,len(out),36)}
json.dump(R,open(CM+'sheets/last_look.json','w'),indent=0);print(len(out),'cards',len(R),'rounds','missing',miss)
