# sheet.py outdir what key... : pose sheets without a display. what = std | all | clip:frame:frame,clip...   env H=tile height, MG=other scripts dir, SUF=suffix
import sys,json,os,subprocess as s,numpy as np
from PIL import Image,ImageDraw
D='/home/claude/team/tmp/motionB/mini/';R='/home/claude/ostium/'
out,what,keys=os.path.abspath(sys.argv[1]),sys.argv[2],sys.argv[3:];os.makedirs(out,exist_ok=True)
s.run(['bash',D+'sync.sh'],check=True)
G='/home/claude/godot/Godot_v4.3-stable_linux.x86_64'
r=s.run([G,'--headless','--path',D,'--script','res://dump.gd','--',out,what,*keys],capture_output=True,text=True)
print('\n'.join(l for l in (r.stdout+r.stderr).split('\n') if l and not l.startswith(('Godot','OpenGL')) )[:3000])
H=int(os.environ.get('H',420))
for k in keys:
    d=json.load(open(f'{out}/{k}.json'));rg=json.load(open(R+f'data/rigs_li/{k}.json'));Ls={l['name']:l for l in rg['layers']}
    W0,H0=d['canvas'];ink=rg.get('ink',[0,0,W0,H0]);g=d['ground'];S=min(H*.70/(g-ink[1]),H*.80/ink[2]);im={}
    for n,l in Ls.items():
        i=Image.open(R+f'assets/art/rigs_li/{k}/{n}.webp').convert('RGBA');sp=R+f'assets/art/rigs_li/{k}/{n}_s.webp'
        a=np.asarray(i).astype(np.float32)
        if os.path.exists(sp):
            m=np.asarray(Image.open(sp).convert('RGB').resize(i.size)).astype(np.float32)/255;a=a.copy();a[...,:3]=np.clip(a[...,:3]*(m[...,2:]*1.5),0,255)
        i=Image.fromarray(a.astype(np.uint8));z=S*l['size'][0]/i.width
        if z<.6: i=i.resize((max(1,round(i.width*z*1.5)),max(1,round(i.height*z*1.5))),Image.LANCZOS)
        im[n]=(i,l['size'][0]/i.width,l['size'][1]/i.height,l['pos'])
    T=[]
    ox=H*.55-(ink[0]+ink[2]/2)*S;oy=H*.86-g*S
    for p in d['poses']:
        t=Image.new('RGBA',(int(H*1.1),H),(122,120,116,255));dr=ImageDraw.Draw(t);dr.line([(0,H*.86),(H*1.1,H*.86)],fill=(80,78,74,255))
        for L in p['L']:
            n,a,b,c,e,x,y=L
            if n not in im: continue
            i,sx,sy,(px,py)=im[n]
            A=(S*a*sx,S*c*sy,S*(a*px+c*py+x)+ox);C=(S*b*sx,S*e*sy,S*(b*px+e*py+y)+oy);dt=A[0]*C[1]-A[1]*C[0]
            if abs(dt)<1e-9: continue
            inv=(C[1]/dt,-A[1]/dt,(A[1]*C[2]-C[1]*A[2])/dt,-C[0]/dt,A[0]/dt,(C[0]*A[2]-A[0]*C[2])/dt)
            t.alpha_composite(i.transform(t.size,Image.AFFINE,inv,Image.BILINEAR))
        ImageDraw.Draw(t).text((6,4),p['n'],fill=(255,255,255,255));T.append(t.convert('RGB'))
    c=int(os.environ.get('C',5));o=Image.new('RGB',(T[0].width*c,H*((len(T)+c-1)//c)))
    for i,t in enumerate(T): o.paste(t,(i%c*t.width,i//c*H))
    o.save(f"{out}/{k}{os.environ.get('SUF','')}.jpg",quality=88);print(k,o.size,d['set'])
