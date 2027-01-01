# reference.py [make] : the reference piece of this work. Draws two windows of passed pictures again and holds them against the kept ones in tools/art/events/reference/. A new chat runs it before new work.
#   python3 kit2/reference.py          "same" for each, or how far off it is, with both side by side in /tmp/ref_<name>.png
#   python3 kit2/reference.py make     keeps new ones: only when shared code (kit2) was changed on purpose and both were looked at
import os,subprocess as s,sys
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'../reference'); os.makedirs(R,exist_ok=True); bad=0
for id_,gone,w in (('fairy_ring','','350 400 1250 850'),('powder_cache','','500 100 1500 900')):
    n=id_+('_'+gone if gone else ''); k=f'{R}/{n}.png'; o=f'/tmp/new_{n}.png'; s.run(['bash',H+'/crop_stage.sh',id_,gone,'1',w,o],check=True,stdout=s.DEVNULL)
    if 'make' in sys.argv: Image.open(o).convert('RGB').save(k,optimize=True); print(n,'kept'); continue
    a,b=(np.asarray(Image.open(f).convert('RGB')).astype(float) for f in (k,o))
    if a.shape!=b.shape: print(n,'ANOTHER SIZE',a.shape,b.shape); bad=1; continue
    d=np.abs(a-b).mean(); far=(np.abs(a-b).max(2)>40).mean()*100; ok=d<1.5 and far<1; bad|=not ok; s.run([sys.executable,H+'/beside.py',f'/tmp/ref_{n}.png',k,o]); print(n,'same' if ok else 'NOT THE SAME','| mean %.2f of 255, %.2f%% of the points far off'%(d,far))
sys.exit(bad)
