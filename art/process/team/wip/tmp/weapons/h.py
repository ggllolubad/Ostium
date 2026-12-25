# h.py out.jpg calling [-c x0,y0,x1,y1] [-s scale] rig:weapon ... : painted layers of the figure (art/party/out/rig) with the weapon's parts in their places (weapon 'own' = as he is)
import json,sys,os,subprocess
from PIL import Image
P='/home/claude/ostium/art/party/';T='/home/claude/team/tmp/weapons/';A=sys.argv[1:];out=A.pop(0);cal=A.pop(0)
crop=None;sc=1.0
if A[0]=='-c':A.pop(0);crop=[int(v) for v in A.pop(0).split(',')]
if A[0]=='-s':A.pop(0);sc=float(A.pop(0))
M=json.load(open(T+'map.json'));mod='weapons_'+cal
held=json.loads(subprocess.run(['node','-e',f"console.log(JSON.stringify(require('{P}worlds/{mod}.js').held))"],capture_output=True,text=True,check=True,cwd=P).stdout)
im={}
def draw(k):
    if k in im: return im[k]
    if not os.environ.get('KEEP'):
        r=subprocess.run(['node','render_rig.js','worlds/'+mod,k],cwd=P,capture_output=True,text=True,env={**os.environ,'RIG_SS':'1'})
        if r.returncode: print(r.stderr[-1500:]);sys.exit(1)
        for l in r.stderr.splitlines(): print(l[:200])
    d=P+f'out/rig/worlds/{mod}_{k}/';j=json.load(open(d+'rig.json'));pl,pt=j['pad'][:2]
    im[k]=[(l['bone'],Image.open(d+l['name']+'.png').convert('RGBA'),pl,pt) for l in j['layers']];return im[k]
res=[]
for a in A:
    rig,w=a.split(':');R=json.load(open(f'/home/claude/ostium/data/rigs_li/{rig}.json'));src=R['source'].replace('rig/','',1);d=P+'out/rig/'+src+'/';j=json.load(open(d+'rig.json'));pl,pt=j['pad'][:2]
    L=[[l['z'],l['name'],l['bone'],Image.open(d+l['name']+'.png').convert('RGBA'),pl,pt] for l in j['layers']]
    if w!='own':
        spec=held[w][rig];parts=draw(spec.get('draw',w));names={l[1]:l for l in L}
        for h in spec.get('hide',[]): assert h in names,(h,list(names)); L.remove(names[h])
        for b,i,x,y in parts:
            if b not in spec or b in('top','move','hide','draw','rest'): continue
            s=spec[b]
            if s.get('thrown'): continue
            if 'when' in s and s['when'] not in os.environ.get('SHOW','drawn,bolt').split(','): 
                if 'as' in s: L.remove(names[s['as']])
                continue
            if 'at' in s: x,y=x-round(s['at'][0]),y-round(s['at'][1])
            if 'as' in s:
                n=names[s['as']]; n[3],n[4],n[5]=i,x,y
                if 'z' in s: n[0]=s['z']
            else:
                if 'z' in s: z=s['z']
                elif 'after' in s: z=max(l[0] for l in L if l[2]==s['after'])+.4
                else: z=min(l[0] for l in L if l[2]==s['before'])-.4
                L.append([z+s.get('dz',0),b,s['bone'],i,x,y])
    if w!='own':
        for l in L:
            if l[1] in spec.get('top',{}):
                y=spec['top'][l[1]]+l[5]; im2=l[3].copy(); im2.paste((0,0,0,0),(0,0,im2.width,y)); l[3]=im2
        for l in L:
            if l[2] in spec.get('move',{}): dx,dy=spec['move'][l[2]];l[4]-=round(dx);l[5]-=round(dy)
    W,H=600+400,820+200;c=Image.new('RGBA',(W,H),(112,111,108,255))
    for z,n,b,i,x,y in sorted(L,key=lambda l:l[0]):
        t=Image.new('RGBA',(W,H));t.paste(i,(200-x,150-y));c.alpha_composite(t)
    if crop: c=c.crop((crop[0]+200,crop[1]+150,crop[2]+200,crop[3]+150))
    c=c.convert('RGB');res.append(c.resize((round(c.width*sc),round(c.height*sc)),Image.LANCZOS) if sc!=1 else c)
q=Image.new('RGB',(sum(i.width for i in res),max(i.height for i in res)));x=0
for i in res:q.paste(i,(x,0));x+=i.width
q.save(T+out,quality=92);print(q.size)
