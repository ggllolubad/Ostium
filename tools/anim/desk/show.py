"""show.py <n> foe foe ... : n stills of every clip of each, all on one sheet -> $DESK/p/h.png. The quickest look; no physics, no ground line, no effects."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
import sys,json,subprocess,os
S=DESK
from PIL import Image
n=int(sys.argv[1]); rows=[]
for k in sys.argv[2:]:
    j=json.load(open(f'data/rigs_li/{k}.json')); w,h=j['canvas']; d=json.load(open(f'data/motions/foe_{k}.json'))
    for c in dict.fromkeys(d['intents'].values()):
        o=f'{S}/p/s_{k}_{c}.png'; x0=-int(w*.25); sc=round(150/(h*1.1),4)
        subprocess.run(['python3','tools/anim/pose.py',o,k,'foe_'+k,c,str(n),f'{x0},{-int(h*.06)},{int(w*1.0)},{int(h*1.04)}',str(sc)],capture_output=True)
        rows.append(Image.open(o).convert('RGB'))
half=(len(rows)+1)//2; cols=[rows[:half],rows[half:]]
W=[max([r.size[0] for r in c] or [0]) for c in cols]; H=max(sum(r.size[1] for r in c) for c in cols)
o=Image.new('RGB',(sum(W)+10,H)); x=0
for c,wd in zip(cols,W):
    y=0
    for r in c: o.paste(r,(x,y)); y+=r.size[1]
    x+=wd+10
o.save(S+'/p/h.png'); print(o.size)
