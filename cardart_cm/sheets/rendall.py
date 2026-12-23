#!/usr/bin/env python3
# rendall.py [force]: renders every card on night_clean.txt whose picture is missing or older than its source (force: all), 8 a browser
import os,subprocess,sys,collections
CM='/home/claude/cardart_cm/';F='force' in sys.argv;d=collections.OrderedDict()
only=[a for a in sys.argv[1:] if a!='force']
for l in dict.fromkeys(open(CM+'sheets/night_clean.txt').read().split()):
    b,k=l.split(':');p=f'{CM}out/{b}/_full/{k.replace("@","_")}.png';s=f'{CM}party/cards/rd/cards_{b}/{k.split("@")[0]}__hy.js'
    if only and b not in only: continue
    if not os.path.exists(s): print('NOSRC',l);continue
    if F or not os.path.exists(p) or os.path.getmtime(p)<os.path.getmtime(s): d.setdefault(b,[]).append(k)
for b,ks in d.items():
    print(b,len(ks),flush=True)
    for i in range(0,len(ks),8):
        r=subprocess.run([CM+'sheets/rend.sh',b]+ks[i:i+8],capture_output=True,text=True,env={**os.environ,'RD_SLOTS':'3'});
        if r.stdout.strip(): print(r.stdout.strip(),flush=True)
print('done')
