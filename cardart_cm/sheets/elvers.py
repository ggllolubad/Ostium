#!/usr/bin/env python3
# elvers.py : Elementalist cards (all their element versions) whose picture is missing or was not looked at since its present render; prints those WITH a picture first line, those without second line
import os,hashlib,re,glob,json
CM='/home/claude/cardart_cm/';S=set(open(CM+'sheets/seen.txt').read().split('\n'))
cd=json.load(open('/home/claude/ostium/data/cards.json'));cd=cd if 'cards' not in cd else {x['id']:x for x in cd['cards']}
E='fire frost lightning water toxin void'.split();have=[];no=[]
for i in cd:
    if not i.startswith('el_'): continue
    f=f'{CM}party/cards/rd/cards_el/{i}__hy.js'
    if not os.path.exists(f): continue
    six=cd[i].get('cat')=='attuned' or os.path.exists(f'/home/claude/ostium/assets/art/cards/{cd[i].get("art",i)}_frost.jpg')
    for k in ([i+'@'+e for e in E] if six else [i]):
        p=f'{CM}out/el/_full/{k.replace("@","_")}.png'
        if not os.path.exists(p) or os.path.getmtime(p)<os.path.getmtime(f): no.append('el:'+k)
        elif 'el:'+k+' '+hashlib.md5(open(p,'rb').read()).hexdigest() not in S: have.append('el:'+k)
print(*have);print(*no)
