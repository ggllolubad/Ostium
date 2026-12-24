"""camp_bg.py <out> <set png> <spec>: fire, blanket, company and things as one ground picture"""
import sys, json, numpy as np, cv2
from PIL import Image, ImageFilter, ImageDraw
T='/home/claude/team/tmp/spoils/'; out,bg,spec=sys.argv[1:4]; J=json.load(open(spec)); im=Image.open(bg).convert('RGB').resize((1600,1000),Image.LANCZOS); F=(800,545)
z=np.asarray(im).astype(np.float32); y,x=np.mgrid[0:1000,0:1600]; d=np.hypot((x-F[0])/520.,(y-F[1]-40)/(330. if 0 else 420.)); n=J.get('night',0); k=1-n*np.clip((d-.35)/.9,0,1); im=Image.fromarray(np.clip(z*(k[...,None]*(1-np.array([.25,.12,.0])*n*np.clip(d-.3,0,1)[...,None])),0,255).astype('uint8'))
def put(a,xy): im.paste(a,(int(round(xy[0])),int(round(xy[1]))),a)
for f in J.get('figs',[]):           # [cut-out, x of the feet, y of the feet, height, flip, strength]
    a=Image.open(f'{T}fig/{f[0]}.png').convert('RGBA'); a=a.transpose(Image.FLIP_LEFT_RIGHT) if f[4] else a; k=f[3]/a.height; a=a.resize((int(a.width*k),int(f[3])),Image.LANCZOS)
    x=np.asarray(a).astype(np.float32); g=x[...,:3].mean(-1,keepdims=True); c=g*.45+x[...,:3]*.55; H,W=a.height,a.width; X=(np.arange(W)+f[1]-W/2)[None,:]; Y=(np.arange(H)+f[2]-H)[:,None]; d=np.hypot((X-F[0])/330.,(Y-F[1]+30)/300.); L=1/(1+d**2)
    al=x[...,3]/255; n=cv2.GaussianBlur(al,(0,0),9); gx=cv2.Sobel(n,cv2.CV_32F,1,0); side=np.clip(-gx*np.sign(F[0]-f[1])*9,-.3,1)      # the rim that is turned to the fire
    lit=(.20+1.5*L*f[5])[...,None]*np.array([1.18,.84,.56])+(.13*np.array([.65,.8,1.0]))+(np.clip(side,0,1)*L*1.1)[...,None]*np.array([1.2,.72,.36]); x[...,:3]=np.clip(c*lit,0,255); a=Image.fromarray(x.astype('uint8'))
    e=Image.new('L',im.size,0); ImageDraw.Draw(e).ellipse((f[1]-W*.42,f[2]-12,f[1]+W*.42,f[2]+14),fill=215); im.paste((8,6,6),(0,0),e.filter(ImageFilter.GaussianBlur(8))); put(a,(f[1]-W/2,f[2]-H+4))
D=T+'it/'+J.get('dir','camp2')+'/'
for t in J.get('things',[]):         # [place, id, x, y]
    M=json.load(open(D+t[0]+'.json'))[t[1]]; at=t[2:4]; K=t[4] if len(t)>4 else 1; M={q:([v*K for v in w] if q in ('o','w','so','sw') else w) for q,w in M.items()}; S=Image.open(D+t[0]+'.webp').convert('RGBA'); s=Image.open(D+t[0]+'_s.webp').convert('RGB'); r=M['s']; q=np.asarray(s.crop((r[0],r[1],r[0]+r[2],r[1]+r[3])).resize((int(M['sw'][0]),int(M['sw'][1])),Image.LANCZOS)).astype(np.float32)[...,0]; b=np.concatenate([q[5:8].ravel(),q[-8:-5].ravel()]); q=np.clip(q/max(1,np.percentile(b,30)),0,1); im.paste((6,4,4),(int(at[0]+M['so'][0]),int(at[1]+M['so'][1])),Image.fromarray(((1-q)*255).astype('uint8')))
    r=M['r']; a=S.crop((r[0],r[1],r[0]+r[2],r[1]+r[3])).resize((int(M['w'][0]),int(M['w'][1])),Image.LANCZOS); put(a,(at[0]+M['o'][0],at[1]+M['o'][1]))
a=np.asarray(im).astype(np.float32); y,x=np.mgrid[0:1000,0:1600]; a*=(1-J.get('dusk',.45)*np.clip((np.hypot((x-800)/900.,(y-640)/560.)-.5),0,1)**1.3)[...,None]; Image.fromarray(np.clip(a,0,255).astype('uint8')).save(out)
