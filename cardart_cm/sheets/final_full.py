#!/usr/bin/env python3
# final.py : cards on sheets/night_clean.txt whose present render the director has not looked at (sheets/seen_full.txt: id, md5 of every render put on a two.py sheet)
import hashlib,os
S=set(open('/home/claude/cardart_cm/sheets/seen_full.txt').read().split('\n')) if os.path.exists('/home/claude/cardart_cm/sheets/seen_full.txt') else set()
o=[]
for l in dict.fromkeys(open('/home/claude/cardart_cm/sheets/night_clean.txt').read().split()):
    b,k=l.split(':');p=f'/home/claude/cardart_cm/out/{b}/_full/{k.replace("@","_")}.png'
    if not os.path.exists(p) or l+' '+hashlib.md5(open(p,'rb').read()).hexdigest() not in S: o.append(l)
print(len(o));print(*o)
