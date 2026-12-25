import sys,json;sys.path.insert(0,'/home/claude/team')
from pose import pose
from PIL import Image,ImageDraw
import os
R='/home/claude/ostium/'
def poses(k):
    d=json.load(open(R+f'data/motions/{k}.json'));B=json.load(open(R+f'data/rigs_li/{k}.json'))['bones'];out=[]
    for c in ('idle','gesture'):
        cur={};L=[]
        for q in d[c]['keys']:
            cur.update({b:[v,0,0] for b,v in q['b'].items()})
            for b,s in q.get('s',{}).items(): cur[b]=[cur.get(b,[0])[0],*s]
            L.append(dict(cur))
        miss=[b for q in d[c]['keys'] for b in q['b'] if b not in B]
        if miss: print(k,c,'NO BONE',set(miss))
        L=sorted(L,key=lambda p:-sum(abs(v[0])+abs(v[1])+abs(v[2]) for v in p.values()));out.append(L[0])
        if c=='gesture':
            for q in L[1:]:
                if any(L[0].get(b,[0])[0]*v[0]<0 for b,v in q.items()): out.append(q);break
            else: out.append({})
    return out
def spec(p,m=1): return ','.join(f"{b}={v[0]*m}:{v[1]*m}:{v[2]*m}" for b,v in p.items())
T=[]
for k in sys.argv[2:]:
    for i,p in enumerate(poses(k)):
        im=pose(k,spec(p),1.5); a=140*1.5; im=im.crop((int(a),int(a+90),int(im.width-a),int(im.height-20))); ImageDraw.Draw(im).text((8,8),k+' '+['idle','gesture','other'][i],fill='white'); T.append(im)
w=max(i.width for i in T);h=max(i.height for i in T);n=6;r=(len(T)+n-1)//n
o=Image.new('RGB',(n*w,r*h))
for i,m in enumerate(T):o.paste(m,((i%n)*w,(i//n)*h))
o.save(sys.argv[1],quality=88);print(o.size)
