"""The company's satchel (scripts/ui_feel.gd), modelled in leather and drawn in twelve frames: carried in on its strap, set down, the flap thrown
open, something dropped in and the leather giving under it, the flap falling shut. Boiled hide with real thickness: a front and a back joined by
a gusset, piped and stitched seams, a suede-lined flap, one strap to an iron buckle, a shoulder strap on two rings.
  assets/art/ui/feel/bag.webp        4 x 3 frames of 340 x 392 stage units at 2 px to the unit (FRAMES below)
  assets/art/ui/feel/bag_front.webp  the same grid, only what stands in FRONT of a thing dropped in (front hide, buckle)
python3 panels/satchel.py [outdir] [px] [frame ...]      the ground is y 0, x 0 the middle; ORIGIN is where that lies in a frame"""
import os,sys; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np, cv2, core as C, mesh as M
from kit import *
W,H=340,392; ORIGIN=(166,330); HW,BH,D=98.,118.,76.; L=164.
# name: flap open 0..1 at its root, the same at its tip (it lags), shoulder strap (0 slack .. 1 carried), give of the leather
FRAMES=[('carried',0,0,1,0),('set down',.00,.05,.45,.35),('shut',0,0,0,0),('lifting',.20,.02,0,0),('half',.52,.18,0,0),('thrown',.92,.55,0,0),('over',1.08,1.05,0,0),('open',1,1,0,0),
        ('gives',1,.96,0,1),('falling',.55,.80,0,.35),('nearly',.16,.42,0,.1),('shut, puffed',.03,.09,0,-.35)]
HIDE='#5a3820'; DARK='#3b2415'; LINE='#7d5c3c'; THREAD='#b9986a'

def outline(t):
    """down the left side, round the foot and up the right: t 0..1 -> x, y"""
    r=30.; a=BH-r; b=np.pi/2*r; c=2*(HW-r); n=2*a+2*b+c; s=np.asarray(t)*n; x=np.empty_like(s); y=np.empty_like(s)
    k=s<a; x[k]=-HW; y[k]=-BH+s[k]
    k=(s>=a)&(s<a+b); q=(s[k]-a)/r; x[k]=-HW+r-r*np.cos(q); y[k]=-r+r*np.sin(q)
    k=(s>=a+b)&(s<a+b+c); x[k]=-HW+r+s[k]-a-b; y[k]=0
    k=(s>=a+b+c)&(s<n-a); q=(s[k]-a-b-c)/r; x[k]=HW-r+r*np.sin(q); y[k]=-r+r*np.cos(q)
    k=s>=n-a; x[k]=HW; y[k]=-r-(s[k]-(n-a))
    return x*(1+.035*np.sin(np.clip(-y/BH,0,1)*np.pi)),y

def build(root,tip,carry,give):
    s=C.Scene(); M._oid[0]=400                # the same hide, creases and all, in every frame
    def half(y): return np.where(y>-30,HW-30+np.sqrt(np.maximum(900-(np.maximum(y,-30)+30)**2,0)),HW)*(1+.035*np.sin(np.clip(-y/BH,0,1)*np.pi))
    def zf(x,y):
        q=np.clip(1-(x/np.maximum(half(y),1))**2,0,1); v=np.clip(-y/BH,0,1); fold=2.6*np.sin(x*.055+1.3+v*2)*np.exp(-((v-.25)/.28)**2)+2.*np.sin(x*.09-v*3)*np.exp(-((v-.9)/.2)**2)
        return D/2+q**.6*(11+17*np.sin(np.clip(v*1.12,0,1)*np.pi)**.8+give*9*np.exp(-((v-.38)/.3)**2))+fold*q
    def rim(x): return -BH+(5+5*max(give,0))*np.clip(1-(x/HW)**2,0,1)+1.2*np.sin(x*.07)
    def front(u,v):
        y=rim((2*u-1)*HW)*(1-v)**1.; y=np.where(v>.999,-.01,y); x=(2*u-1)*half(y); return x,y,zf(x,y),x,y
    F=[]
    f=sheet(lambda u,v:front(u,1-(1-v)**1.5),64,56,4.5).setup('leather',tone=HIDE,gloss=.12,worn=.9,crease=.8,fold=44); F.append(f)
    b=sheet(lambda u,v:(lambda y:((2*u-1)*half(y),y,-D/2-2*np.sin(u*np.pi)-3*v*0,(2*u-1)*HW+400,y))(np.where(v>.999,-.01,-BH*(1-v))),40,40,-4).setup('leather',tone='#2c1c12',worn=.2,crease=.5)
    def gus(u,v): x,y=outline(u); k=np.sin(v*np.pi)*(7+3*max(give,0)*-1)*np.clip(-y/40,0,1); return x-np.sign(x)*k,y,D/2+3-(D+3)*v,u*420,v*D+300
    s.put(b,sheet(gus,90,14,3.5).setup('leather',tone=DARK,worn=.7,crease=.9,fold=30))
    # seams: a rolled edge, then a row of stitches inside it
    t=np.linspace(.0,1,110); x,y=outline(t); k=np.clip(1-3.5/np.maximum(np.hypot(x,y+BH/2),1),0,1); F.append(tube(np.stack([x,np.minimum(y,-2.5),zf(x*.985,y)+1.0],1),3.2,8).setup('leather',tone='#6e4a2b',worn=1,crease=0,edge=.7))
    F.append(tube(np.stack([np.linspace(-HW,HW,50),rim(np.linspace(-HW,HW,50))-1,zf(np.linspace(-HW,HW,50)*.99,np.full(50,-BH))-1.5],1),3.6,8).setup('leather',tone='#7a5532',worn=1,crease=0,edge=.7))
    def stitches(P,obj,step=9.,ln=5.2,r=1.15):
        d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]); o=[]
        for a in np.arange(4,d[-1]-ln,step): q=np.stack([[np.interp(a+e,d,P[:,i]) for i in range(3)] for e in (0,ln/2,ln)]); o.append(tube(q,r,5))
        return join(o).setup('rope',tone=THREAD,lay=2.2,r=1.2,edge=.35,hatch=0)
    x,y=outline(np.linspace(.03,.97,200)); xi=x*.905; yi=-9+(y+0)*.93; F.append(stitches(np.stack([xi,yi,zf(xi,yi)+1.2],1),None))
    # the buckle and its keeper, sewn to the front
    by=-36.; bz=float(zf(np.array([0.]),np.array([by]))[0]); q=[(-17,-13),(17,-13),(17,13),(-17,13)]; P=[]
    for i,(a,c) in enumerate(q): n=q[(i+1)%4]; P+= [(a+(n[0]-a)*e,by+c+(n[1]-c)*e,bz+8.5) for e in (.12,.5,.88)]
    F.append(tube([(-17,by,bz+9),(0,by+.6,bz+11.5),(15,by,bz+9)],1.7,7).setup('iron',tone='#6b6e76',rust=.2,bright=1.2)); F.append(tube(curve(P,40,True),3.1,8,closed=True).setup('iron',tone='#5d6068',rust=.25,bright=1.2,size=8)); base=sheet(lambda u,v:((u-.5)*21,by-26+v*52,zf((u-.5)*21,by-26+v*52)+3.2),8,14,3).setup('leather',tone=DARK,worn=.8,crease=.2); F.append(base)
    # -- the flap: its line in profile, by the angle it leaves each point at (0 forward over the mouth, 90 down the front, -90 up)
    n=70; S=np.linspace(0,L+44,n); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    shut=-86+74*sm(9,27,S)+16*sm(24,80,S)+88*sm(86,124,S)+2*sm(124,L,S); open_=-88-40*sm(10,55,S)-62*sm(55,L,S)
    w=np.clip(S/L,0,1); o=root+(tip-root)*w**.8; th=np.deg2rad(shut+(open_-shut)*o+14*(root-tip)*np.sin(w*np.pi)); 
    dz,dy=np.cos(th),np.sin(th); ds=S[1]-S[0]; z=-D/2-6+np.concatenate([[0],np.cumsum((dz[1:]+dz[:-1])/2)])*ds; yy=-BH+9+np.concatenate([[0],np.cumsum((dy[1:]+dy[:-1])/2)])*ds
    lift=np.clip(1-abs(o)*4,0,1)
    zz=np.maximum(z,-1e9)
    def at(x,s_,off=0.):
        a=np.interp(s_,S,z); c=np.interp(s_,S,yy); t_=np.interp(s_,S,th); dome=4.5*np.clip(1-(x/HW)**2,0,1)*np.sin(np.clip(s_/L,0,1)*np.pi)+1.6*np.sin(x*.05+s_*.04); f_=off+dome-0; yo=c-np.cos(t_)*f_; zo=a+np.sin(t_)*f_
        # lying shut it rests on the front hide, never in it
        in_=np.clip((s_-78)/34,0,1)*np.clip((.3-np.interp(s_,S,o))/.12,0,1)*np.clip((yo+BH+16)/10,0,1); fr=zf(np.clip(x,-HW*.98,HW*.98),np.clip(yo,-BH*.97,-2))+4.5+off; zo=zo+in_*(np.maximum(zo,fr)-zo); return x,yo,zo
    fw=lambda s_:(HW+5)-np.where(s_>L-34,34-np.sqrt(np.maximum(34**2-(s_-L+34)**2,0)),0)
    def skin(off): return lambda u,v:(lambda s_:at((2*u-1)*fw(s_),s_,off)+((2*u-1)*HW+900,s_))(L*(1-(1-v)**1.35))
    s.put(sheet(skin(0.),48,64,3.2).setup('leather',tone='#5e3b22',gloss=.13,worn=1.,crease=.9,fold=52), sheet(skin(-3.6),48,64,1.2).setup('leather',tone=LINE,worn=.3,crease=.25,gloss=.02,stain=.8))
    e=np.linspace(0,1,150); 
    def rim2(ins): 
        a=np.linspace(6,L-34,40); b=np.linspace(0,np.pi/2,16)[1:]; R=34-ins; lx=np.concatenate([np.full(40,HW+5-ins),HW+5-34+R*np.cos(b)]); ls=np.concatenate([a,L-34+R*np.sin(b)]); return np.concatenate([-lx,np.linspace(-(HW-29),HW-29,40)[1:-1],lx[::-1]]),np.concatenate([ls,np.full(38,L-ins),ls[::-1]])
    a,c=rim2(.5); s.put(tube(np.stack(at(a,c,-1.4),1),3.0,8).setup('leather',tone='#7a5532',worn=1.1,crease=0,edge=.7)); a,c=rim2(10.); s.put(stitches(np.stack(at(a,c,1.0),1),None))
    # its strap: sewn on near the fold, its tongue free past the edge
    ss_=np.linspace(88,L+42,40); hw=np.interp(ss_,[88,L+32,L+42],[11,10.5,5]); mid=np.stack(at(ss_*0,ss_,3.4),1); 
    st=sheet(lambda u,v:tuple(np.interp(v,np.linspace(0,1,40),mid[:,i])+(0 if i else (2*u-1)*np.interp(v,np.linspace(0,1,40),hw)) for i in range(3))+((2*u-1)*11+1500,v*118),8,44,-3).setup('leather',tone='#4a2c18',worn=1.1,crease=.3); s.put(st)
    # -- the shoulder strap on its two rings
    for q in (-1,1):
        c0=np.array([q*(HW-1),-BH+9,-4.]); s.put(tube([(c0[0]+q*3,c0[1]-7,c0[2]),(c0[0]+q*2,c0[1]+18,c0[2])],7,8,flat=.3,ref=(1,0,0)).setup('leather',tone='#6a4526',worn=1,crease=0)); a=np.linspace(0,6.283,20,endpoint=False)
        s.put(tube(np.stack([c0[0]+q*6+0*a,c0[1]-11+7*np.sin(a),c0[2]+7*np.cos(a)],1),1.9,7,closed=True).setup('iron',tone='#666a72',rust=.2,bright=1.1))
    A=np.array([(-HW-6,-BH-1,-7),(-HW*.80,-BH-66,-6),(-HW*.42,-BH-124,-6),(0,-BH-150,-6),(HW*.42,-BH-124,-6),(HW*.80,-BH-66,-6),(HW+6,-BH-1,-7)],float)
    B=np.array([(-HW-6,-BH-1,-7),(-HW-27,-BH+4,-12),(-HW-34,-46,-24),(0,-3,-84),(HW+32,-58,-24),(HW+30,-22,-46),(HW+24,-BH+22,-14),(HW+6,-BH-1,-7)],float); G=np.array([(-HW-6,-BH-1,-7),(-HW-26,-BH-26,-20),(-HW*.7,-BH-44,-52),(0,-BH-34,-70),(HW*.7,-BH-40,-52),(HW+28,-BH-20,-20),(HW+6,-BH-1,-7)],float)
    B_=np.delete(B,5,0) if carry>0 else B      # (the slack strap lies with one more turn in it)
    P=A*(carry*2-1)+G*(2-2*carry) if carry>.5 else (G*(carry*2)+B_*(1-2*carry) if carry>0 else B.copy())
    if carry<.02: P[3]=(0,-3,-84); P=np.insert(P,3,(-HW-6,-4,-60),0); P=np.insert(P,5,(HW+6,-6,-76),0)
    s.put(tube(curve(P,90),4.6,10,flat=.82,ref=(0,-.4,1)).setup('leather',tone='#4f301b',worn=1.1,crease=.5,fold=20))
    fs=set()
    for m in F: s.put(m); fs.add(m.obj)
    return s,fs

def shot(i,px):
    n,root,tip,carry,give=FRAMES[i]; s,fs=build(root,tip,carry,give); K={}
    def grab(rgb,o): K['front']=np.isin(o['obj'],list(fs)); return rgb
    cam=C.Persp((250,-345,590),(0,-BH*.62,0),2*np.degrees(np.arctan(W/2/726.)),W,H); a,b,_=cam.project(np.float32([[0,0,0]]),1); cam.c=(cam.c[0]+ORIGIN[0]-float(a[0]),cam.c[1]+ORIGIN[1]-float(b[0]))
    if i==7: print('mouth',[np.round(float(v[0]),1) for v in cam.project(np.float32([[0,-BH,0]]),1)[:2]],'flap top',[np.round(float(v[0]),1) for v in cam.project(np.float32([[0,-BH-70,-60]]),1)[:2]])
    o=C.render(s,cam,W,H,px,lights=[dict(kind='dir',d=(-.55,-.80,.62),i=.80,soft=4),dict(kind='pt',p=(-260,-240,260),r=620,i=.26,col='#ffb56a',soft=6)],amb=.36,line=(1.6,1.0,.6),hatch=(4.4,.6,.38,.22),wob=0,ao_res=500,sh_res=1536,ao_n=28,verbose=False,post=grab)
    a=(o['hit']>0).astype(np.float32); return o['rgb'],a,K['front'].astype(np.float32)*a

def main(out,px=4,only=None):
    k=px//2; cw,ch=W*2,H*2; T=np.zeros((ch*3,cw*4,4),np.float32); U=T.copy()
    for i in (only or range(12)):
        rgb,a,f=shot(i,px); y,x=np.mgrid[0:H*px,0:W*px]/px
        # what it throws on the page behind it, down and to the right; and the ground's own shadow when it stands
        sh=np.zeros_like(a); g=np.zeros_like(a); g[9*px:,11*px:]=a[:-9*px,:-11*px]; g=cv2.GaussianBlur(g,(0,0),7*px)*.42; stand=1-max(0,FRAMES[i][3]-.4)*1.6
        gr=np.exp(-(np.maximum(np.hypot((x-ORIGIN[0]-6)/(HW*1.25),(y-ORIGIN[1]+12)/26)-.72,0)/.30)**2)*.62*stand; sh=np.maximum(g*np.clip((ORIGIN[1]+34-y)/30,0,1),gr)
        def small(c,al): p=np.dstack([c*al[...,None],al]); return cv2.resize(p,(cw,ch),interpolation=cv2.INTER_AREA)
        A=a+(1-a)*sh; p=small(rgb*(a/np.maximum(A,1e-4))[...,None]+np.float32([.05,.03,.02])*(1-a/np.maximum(A,1e-4))[...,None],A); q=small(rgb,f)
        r,c=divmod(i,4); T[r*ch:(r+1)*ch,c*cw:(c+1)*cw]=p; U[r*ch:(r+1)*ch,c*cw:(c+1)*cw]=q; print('frame',i,FRAMES[i][0],flush=True)
    os.makedirs(out,exist_ok=True)
    for n,p in (('bag.webp',T),('bag_front.webp',U)): C.save(f'{out}/{n}',p[...,:3]/np.maximum(p[...,3:],1e-4),p[...,3])
if __name__=='__main__':
    a=sys.argv[1:]; main(a[0] if a else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/ui/feel'),int(a[1]) if len(a)>1 else 4,[int(q) for q in a[2:]] or None)
