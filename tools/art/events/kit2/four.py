"""four.py <out.jpg> <id> [states ...] : every state of one event as the game puts it together, two across, each 1100 px wide: large enough to read, small enough for one look. The step between full.py and near.py: look at this first, then near.py where something is odd."""
import json,os,sys
from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/events/places/'); out,i=sys.argv[1:3]; p=json.load(open(S+i+'/place.json')); st=sys.argv[3:] or ['before',*p['after']]; W,H=1100,688
def pic(s):
    b=Image.new('RGB',(3200,2000))
    for f,r in [('ground',p['ground'])]+([(f'after_{s}',p['after'][s])] if s!='before' else []):
        q=Image.open(f'{S}{i}/{f}.webp').convert('RGBA').resize((round(r[2]*2),round(r[3]*2)),Image.LANCZOS); b.paste(q,(round(r[0]*2),round(r[1]*2)),q)
    return b.resize((W,H),Image.LANCZOS)
o=Image.new('RGB',(W*min(2,len(st)),-(-len(st)//2)*H))
for k,s in enumerate(st): o.paste(pic(s),(k%2*W,k//2*H))
o.save(out,quality=92); print(out,o.size,st,'one px here is',round(1600/W,3),'stage px')
