"""comp4.py <who> <cam> <scale of march> x0 y0 x1 y1 <out> [dark=1]: a portrait over its room"""
import os, sys, math, numpy as np, cv2
from PIL import Image
D=os.environ.get('MK_D','/tmp/mk/'); R='/home/claude/ostium/assets/art/rooms/'; F0=800/math.tan(math.radians(30.5)); _far={}
def cam(m,LX=0,LY=1.15):
    if m==0: return np.array([0,1.30,.72]),np.array([0,1.30,2.]),61
    if m==1: return np.array([0,1.32,2.35]),np.array([LX,LY,3.86]),32
    return np.array([0,1.62,2.92]),np.array([0,.775,3.70]),47
def far(world):
    if world not in _far:
        a=np.asarray(Image.open(R+world+'_far.webp').convert('RGB')).astype(np.float32)
        try: m=np.asarray(Image.open(R+world+'_mid.webp').convert('RGBA').resize((a.shape[1],a.shape[0]))).astype(np.float32); a=a*(1-m[...,3:]/255)+m[...,:3]*m[...,3:]/255
        except Exception: pass
        _far[world]=a
    return _far[world]
def comp(tag,m,S,x0,y0,x1,y1,world='nave',LX=0,LY=1.15,dark=.8,veil=None,ex=1.):
    im=np.asarray(Image.open(D+tag+'.png').convert('RGB')).astype(np.float32); H,W=im.shape[:2]; q=np.fromfile(D+tag+'.g',dtype='<i4',count=3); g=np.memmap(D+tag+'.g',dtype='<f4',mode='r',offset=12,shape=(q[1],q[0],23)); a=cv2.GaussianBlur(cv2.resize((np.array(g[...,4])>0).astype(np.float32),(W,H)),(0,0),1.0)[...,None]; Z=cv2.resize(np.array(g[...,0]),(W,H))
    e,l,fov=cam(m,LX,LY); z=(l-e)/np.linalg.norm(l-e); xa=np.cross([0,1,0],z); xa/=np.linalg.norm(xa); ya=np.cross(z,xa); f=800/math.tan(math.radians(fov/2)); k=W/(x1-x0); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=(x0+(xx+.5)/k-800)/f; Y=(500-y0-(yy+.5)/k)/f; d=X[...,None]*xa+Y[...,None]*ya+z; dz=np.maximum(d[...,2],.05)
    A=far(world); s=A.shape[0]/1000.; mx=(1541.5+d[...,0]/dz*F0)*s; my=(625-d[...,1]/dz*F0)*s; bg=cv2.remap(A,mx.astype(np.float32),np.clip(my,0,960*s).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); bg*=np.clip(1-(my/s-840)/150,.16,1)[...,None]; bg=cv2.GaussianBlur(bg,(0,0),.9*k)*dark; im=255*(1-np.exp(-im/255*ex*1.35))/(1-math.exp(-1.35)) if ex>1 else im; out=bg*(1-a)+im*a
    # where he ends and the dark begins: it rises off the ground behind the table and lies in his lap
    P=e+d*Z[...,None]; r=np.random.default_rng(3); n=sum(w*cv2.resize(r.random((H//int(c*k)+3,W//int(c*k)+3),np.float32),(W,H),interpolation=cv2.INTER_CUBIC) for c,w in ((95,.5),(38,.3),(15,.2)))
    v=np.clip((1.02-P[...,1]+.42*(n-.5))/.26,0,1)*np.clip((P[...,2]-(3.66 if m!=2 else 3.76))/.08,0,1)*(np.abs(P[...,0])<1.3)*np.clip((4.9-P[...,2])/.3,0,1); v=v*(.80 if veil is None else veil)*a[...,0]; out=out*(1-v[...,None])+np.float32([8,8,11])*v[...,None]
    if m==0: c=((xx/k+x0-800)/520)**2+((yy/k+y0-520)/440)**2; out*=np.clip(1.06-.30*c,.45,1.03)[...,None]
    return np.clip(out,0,255).astype(np.uint8)
