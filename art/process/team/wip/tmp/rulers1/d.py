"""d.py out.jpg id [px] [turns]: floor view large plus sides as a trophy"""
import sys; sys.path.insert(0,'/home/claude/ostium/tools/art/items3d'); sys.argv, a = [sys.argv[0]], sys.argv[1:]
import os; os.environ.setdefault('OMP_NUM_THREADS','2')
import sheet as sh, shoot, numpy as np, time
sh.FG = ['plain', '#75767a', '#57585c', [0, 0, 0]]
from PIL import Image
i=a[1]; px=float(a[2]) if len(a)>2 else 1.6; T=[float(x) for x in a[3].split(',')] if len(a)>3 else [0,90,180,270]
t=time.time(); r=sh.on_floor((i,px)); 
if isinstance(r[1],str): print(r[1][-900:]); sys.exit(1)
f=r[1]; W=f.width; s=[]
for k in T:
    im,_,w=shoot.quiet(shoot.shoot,sh.RJ,i,dict(at=[800,640],y=0.0,m=.55,ground=sh.FG),px*.6,turn=k); q=Image.fromarray(im); c=Image.new('RGB',(q.width+16,q.height+16),(92,90,88)); c.paste(q,(8,8),q); s.append(c)
h=max([c.height for c in s] or [0]); 
o=Image.new('RGB',(max(W,sum(c.width for c in s)),f.height+h),(92,90,88)); o.paste(f,(0,0)); x=0
for c in s: o.paste(c,(x,f.height)); x+=c.width
o.save(a[0],quality=90); print(o.size, round(time.time()-t,1),'s')
