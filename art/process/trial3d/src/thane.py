"""The Barrow Thane as solids. Units: the 2D rig's own (height over ground, x from the pelvis, z toward us); he faces left."""
import numpy as np, sys, os, pickle, time
from solid import *
SKIN,RUST,PLATE,IRON,FUR,CLOAK,HOSE,LEATH,MAIL,ICE,WOOD,SILV,FROST,LICH,BONE,BLACK,FACE=range(17)
NB={'near':'n','far':'f'}
LINKS=[(8,20),(10,21),(16,27)]; SPREAD=[V(-.36,-1,.10),V(.26,-1,.16),V(-.03,-1,-.05)]
BONES=['root','pelvis','torso','head','upperarm_n','forearm_n','hand_n','upperarm_f','forearm_f','hand_f','thigh_n','shin_n','foot_n','thigh_f','shin_f','foot_f','flail','cape1','cape2','cape3','skirt']
for i,(n,r) in enumerate(LINKS): BONES+=[f'c{i}_{k}' for k in range(n)]+[f'ball{i}']
BONES+=['key0','key1','key2','key3']
rs=np.random.default_rng(77)
def FL(a): a=np.radians(a); return V(-np.sin(a),0,np.cos(a)),V(np.cos(a),0,np.sin(a))
UP=V(0,1,0)
J=dict(root=V(0,0,0),pelvis=V(0,356,0),torso=V(-1,396,0),head=V(-22,628,16),
 upperarm_n=V(50,584,44),forearm_n=V(139,484,78),hand_n=V(58,398,96),
 upperarm_f=V(-57,586,-46),forearm_f=V(-152,566,-134),hand_f=V(-190,670,-132),
 thigh_n=V(31,352,28),shin_n=V(57,199,50),foot_n=V(89,46,56),thigh_f=V(-31,352,-28),shin_f=V(-74,201,-38),foot_f=V(-93,46,-46),
 cape1=V(48,590,-58),cape2=V(66,440,-80),cape3=V(76,290,-92),skirt=V(0,372,0))
FIST=V(-202,693,-126); HAX=nrm(V(-166,34,8)); TIP=FIST+HAX*112
J['flail']=FIST
PAR=dict(pelvis='root',torso='pelvis',head='torso',upperarm_n='torso',forearm_n='upperarm_n',hand_n='forearm_n',upperarm_f='torso',forearm_f='upperarm_f',hand_f='forearm_f',thigh_n='pelvis',shin_n='thigh_n',foot_n='shin_n',thigh_f='pelvis',shin_f='thigh_f',foot_f='shin_f',flail='hand_f',cape1='torso',cape2='cape1',cape3='cape2',skirt='pelvis')
CHEST,PEL,HEAD=40,42,54
# ---- the coat as a surface: phi 0 his front, 90 his left; h height
_h=np.array([225,240,300,340,372,400,440,480,520,555,580,600]);_W=np.array([104,103,96,89,81,83,92,101,105,103,92,71]);_D=np.array([89,88,79,72,65,67,74,81,82,76,66,55]);_cx=np.array([0,0,0,0,0,-1,-2,-3,-4,-7,-10,-13]);_cz=np.array([0,0,0,0,0,0,1,1,2,4,6,8])
def yaw(h): return np.interp(h,[372,470],[PEL,CHEST])
def coat(phi,h,off=0.,ex=2.35):
    phi,h=np.broadcast_arrays(np.asarray(phi,float),np.asarray(h,float)); a=np.radians(yaw(h));W=np.interp(h,_h,_W)+off;D=np.interp(h,_h,_D)+off;c,s=np.cos(phi),np.sin(phi);c=np.sign(c)*np.abs(c)**(2/ex);s=np.sign(s)*np.abs(s)**(2/ex)
    x=np.interp(h,_h,_cx)-np.sin(a)*D*c+np.cos(a)*W*s;z=np.interp(h,_h,_cz)+np.cos(a)*D*c+np.sin(a)*W*s;return np.stack([x,h,z],-1)
def coat_n(phi,h):
    e=.01;t=coat(phi+e,h)-coat(phi-e,h);m=coat(phi,h+1)-coat(phi,h-1);n=np.cross(t,m);return nrm(n),nrm(t),nrm(m)
def bodysd(p):
    """the man under the mantle, for things that must lie on him"""
    f,l=FL(CHEST); ax=np.stack([l,UP,f])
    d=sd_ell(p,(-4,515,2),ax,(108,96,85)); d=smin(d,sd_cap(p,V(-14,570,8)-l*52,V(-14,570,8)+l*52,34,34),30); d=smin(d,sd_cap(p,(-10,560,6),(-26,650,20),44,40),22)
    d=smin(d,sd_cap(p,J['upperarm_n'],J['forearm_n'],43,37),16); return smin(d,sd_cap(p,J['upperarm_f'],J['forearm_f'],39,33),16)
def grad(fn,p,e=.6):
    return nrm(np.stack([fn(p+V(e,0,0))-fn(p-V(e,0,0)),fn(p+V(0,e,0))-fn(p-V(0,e,0)),fn(p+V(0,0,e))-fn(p-V(0,0,e))],-1))
B=Build(BONES)
# ---------- small things used everywhere
def tube(path,r,mat,bone,rb=None,m=10,up=(0,0,1),name='',**k):
    Vv,F,uv,s,ph=sweep(path,r,rb,up=up,m=m,**{q:k.pop(q) for q in ('exp','disp','cap','roll') if q in k}); return B.add(Vv,F,mat,bone,uv=uv,name=name,**k)
def ring(c,ax,ra,rb,r,mat,bone,n=28,m=8,tilt=0,rt=None,name='ring',wob=0,**k):
    """a closed strap round an axis. ra, rb the ring's half axes"""
    ax=nrm(ax);s=nrm(np.cross(ax,V(0,0,1) if abs(ax[2])<.9 else UP));u=np.cross(s,ax);t=np.linspace(0,2*np.pi,n,endpoint=False);w=1+wob*np.sin(3*t+rs.random()*6);P=c+np.outer(np.cos(t)*ra*w,s)+np.outer(np.sin(t)*rb*w,u)+np.outer(np.sin(t+tilt)*tilt*4,ax)
    T=nrm(np.roll(P,-1,0)-np.roll(P,1,0));O=nrm(P-c-((P-c)@ax)[:,None]*ax);Q=np.cross(T,O);ph=np.linspace(0,2*np.pi,m,endpoint=False);rt=rt or r
    X=P[:,None]+O[:,None]*(np.cos(ph)*rt)[None,:,None]+Q[:,None]*(np.sin(ph)*r)[None,:,None];F=[]
    for i in range(n):
        for j in range(m): a=i*m+j;b=i*m+(j+1)%m;c2=((i+1)%n)*m+j;d=((i+1)%n)*m+(j+1)%m;F+=[[a,b,d],[a,d,c2]]
    F=orient(X.reshape(-1,3)-c,np.array(F));uv=np.stack([np.repeat(t*(ra+rb)/2,m),np.tile(ph*r,n)],1);return B.add(X.reshape(-1,3),F,mat,bone,uv=uv,name=name,**k)
def ball(c,r,mat,bone,ax=None,name='rivet',nu=10,nv=7,**k):
    r=np.broadcast_to(r,3);t=np.linspace(0,np.pi,nv);p=np.linspace(0,2*np.pi,nu,endpoint=False);T,PH=np.meshgrid(t,p,indexing='ij');X=np.stack([np.sin(T)*np.cos(PH),np.cos(T),np.sin(T)*np.sin(PH)],-1).reshape(-1,3);ax=np.eye(3) if ax is None else np.asarray(ax);N=nrm(X/r)@ax;F=orient(X,grid_faces(nv,nu));return B.add(np.asarray(c)+(X*r)@ax,F,mat,bone,N=N,name=name,**k)
def icicle(p,l,r,bone,name='icicle'):
    n=7;t=np.linspace(0,1,n);k=np.maximum((1-t)**.8*(1+.12*np.sin(t*16+rs.random()*6)),.04);P=np.asarray(p,float)+np.outer(t,V((rs.random()-.5)*2.5,-l,(rs.random()-.5)*2.5));P[0,1]+=1.5
    tube(P,r*k,ICE,bone,m=7,name=name,tb=np.repeat(np.linspace(.5,.0,n),7).tolist()+[.5,0],wr=0,lw=.5,tint=.1)
def sdf(fn,lo,hi,h,mat,bone,name='',**k): Vv,F,N=mesh_sdf(fn,lo,hi,h); return B.add(Vv,F,mat,bone,N=N,name=name,**k)
def sprig(p,n,bone,size=11,name='lichen'):
    size=size*1.45
    """a cushion of pale lichen: sprays of fine forked blades from three or four roots"""
    p=np.asarray(p,float);n=nrm(n);s=nrm(np.cross(n,UP)+1e-4);u=np.cross(s,n);g=7000+(B.bn.index(bone) if isinstance(bone,str) else 99)
    for c in range(int(size/3)):
        a=rs.random()*6.28;o=p+(s*np.cos(a)*1.1+u*np.sin(a)*1.4)*rs.random()**.6*size-n*1.5
        for i in range(8):
            a=np.pi*(i/7*1.25-.12)+rs.normal()*.12;d=nrm(s*np.cos(a)+u*np.sin(a)+n*(.35+.6*rs.random()));l=size*(.42+.4*rs.random());P=o+np.outer(np.linspace(0,1,4),d*l)+np.outer(np.linspace(0,1,4)**2,UP*l*.15)
            tube(P,[1.0,1.35,1.0,.25],LICH,bone,m=4,name=name,lw=.32,grp=g,tb=np.r_[np.repeat([-.15,.1,.35,.5],4),-.1,.5])
            for k in (1,2):
                e=nrm(d+s*(rs.random()-.5)*1.9+u*(rs.random()-.3)*1.5);tube(np.array([P[k],P[k]+e*l*.22,P[k]+e*l*.38]),[.8,.95,.2],LICH,bone,m=4,name=name,lw=.32,grp=g,tb=.35)
def rime(path,ns,bone,w=6,t=3.,dens=1.,spike=11,hang=.6,name='rime'):
    """hoar frost along an edge: a crust that droops in sharp teeth, long needles standing on it"""
    P=np.asarray(path,float);ns=nrm(np.broadcast_to(ns,P.shape));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(8,int(L[-1]/1.9));q_=np.linspace(0,L[-1],n);re=lambda A:np.stack([np.interp(q_,L,A[:,k]) for k in range(A.shape[1])],1)
    bw=None if isinstance(bone,str) else {k:np.interp(q_,L,np.broadcast_to(v,len(P))) for k,v in bone.items()};P=re(P);ns=nrm(re(ns))
    T=nrm(np.gradient(P,axis=0));S=nrm(np.cross(T,ns));S*=np.sign((S@V(0,-1,.45))[:,None]+1e-6);m=7;a=np.linspace(-1,1,m);k=np.arange(n)
    tooth=np.zeros(n);x=rs.integers(1,4)
    while x<n-1:
        l=.5+rs.random();tooth[x]=l;tooth[max(0,x-1)]=max(tooth[max(0,x-1)],l*.45);tooth[x+1]=max(tooth[x+1],l*.45);x+=rs.integers(3,6)
    lo=w*(.45+hang*1.5*tooth);hi=w*(.45+.25*rs.random(n));taper=np.clip(np.minimum(k,k[::-1])/3.,.1,1)
    X=np.stack([P+S*(np.where(q>0,lo,hi)*q*taper)[:,None]+ns*(t*(1-q*q)**.5*taper+.7*(1-abs(q)))[:,None] for q in a],1);Vv=X.reshape(-1,3);F=grid_faces(n,m,False);N=tri_normals(Vv,F)
    if (N*np.repeat(ns,m,0)).sum()<0: F=F[:,::-1]
    Bk=Vv-np.repeat(ns,m,0)*1.2;F2=np.vstack([F,F[:,::-1]+len(Vv)]);uv=np.zeros((2*len(Vv),2));tb=np.tile(np.tile(.3-.85*np.clip(a*1.3-.2,0,1),n),2);B.add(np.vstack([Vv,Bk]),F2,FROST,bone if bw is None else {k:np.tile(np.repeat(v,m),2) for k,v in bw.items()},uv=uv,tb=tb,lw=.42,name=name)
    for i in range(int(L[-1]/5.5*dens)+1):
        k=rs.integers(1,n-1);d=nrm(ns[k]*.6-S[k]*(.7+rs.random()*.6)+T[k]*(rs.random()-.5)*1.5);l=spike*(.5+.9*rs.random()**2);b=bone if bw is None else {q:v[k] for q,v in bw.items()};o=P[k]-S[k]*w*.3;tube(np.array([o,o+d*l*.5,o+d*l]),[1.25,.85,.2],FROST,b,m=4,name='needle',lw=.0,tb=.6)
def hoar(P,ns,bone,n,l=9,name='hoar'):
    """loose needles of frost along an edge"""
    P=np.asarray(P,float);ns=nrm(np.broadcast_to(ns,P.shape))
    for i in range(n):
        k=rs.random()*(len(P)-1);a=int(k);p=lerp(P[a],P[a+1],k-a)+rs.normal(size=3)*2.2;q=ns[a];d=nrm(q*.9+rs.normal(size=3)*.30+UP*.25);e=l*(.5+rs.random()*1.1);b=bone if isinstance(bone,str) else {z:v[a] for z,v in bone.items()};tube(np.array([p-d*e*.3,p+d*e*.2,p+d*e*.7]),[.3,1.05,.15],FROST,b,m=4,name='needle',lw=.0,tb=.6)
# ---------- limbs of mail
def bentpath(a,b,c,n=40,round_=.22):
    t=np.linspace(0,1,n);L1=np.linalg.norm(b-a);L2=np.linalg.norm(c-b);k=L1/(L1+L2);P=np.where((t<k)[:,None],lerp(a,b,np.clip(t/k,0,1)[:,None]),lerp(b,c,np.clip((t-k)/(1-k),0,1)[:,None]))
    from scipy.ndimage import gaussian_filter1d
    return np.vstack([P[:1],gaussian_filter1d(P,n*round_*.28,axis=0,mode='nearest')[1:-1],P[-1:]]),k
def sleeve(S,E,W,torsoc,sfx,ru,rf,name):
    a=S+(torsoc-S)*.42;P,k=bentpath(a,E,lerp(E,W,.97),60);s=np.linspace(0,1,60);ks=np.linalg.norm(S-a)/(np.linalg.norm(E-a)+np.linalg.norm(W-E))
    r=np.interp(s,[0,ks*.6,ks+.05,ks+.2,k-.05,k+.06,k+.25,1],[ru*.86,ru*.98,ru*1.03,ru*.97,ru*.84,rf*1.06,rf*.9,rf*.6])
    ins=nrm(nrm(S-E)+nrm(W-E)) # inside of the elbow
    T,Sd,U=frames(P,V(0,0,1)+V(.0,.01,0))
    def disp(ss_,ph): # mail hangs in rolls that run from the elbow's fold; sags under the arm
        d=np.zeros_like(ss_);dirs=Sd[:,None]*np.cos(ph)[...,None]+U[:,None]*np.sin(ph)[...,None];iN=(dirs@ins);dn=-dirs[...,1]
        d+=2.6*np.sin((ss_-k)*78+ph*1.0)*np.exp(-((ss_-k)/.13)**2)*(.6+.6*iN);d+=2.2*np.sin(ss_*46+np.sin(ph)*1.6+1)*np.exp(-((ss_-ks-.15)/.16)**2)*.8;d+=3.6*np.clip(dn,0,1)*np.exp(-((ss_-(ks+k)/2)/.2)**2);return d
    Vv,F,uv,s1,p1=sweep(P,r,up=V(0,.01,1),m=44,disp=disp);w=ss(k-.07,k+.07,s1);t=1-ss(ks*.45,ks+.1,s1)
    B.add(Vv,F,MAIL,{'torso':t,'upperarm_'+sfx:(1-t)*(1-w),'forearm_'+sfx:w},uv=uv,name=name,lw=1.15,wr=.0,tb=-.10); return P
def splints(a,b,r0,r1,n,mat,bone,up,gap=.9,th=4.5,ph0=0,name='splint',ov=1.):
    """rounded bars laced round a limb"""
    a=np.asarray(a,float);b=np.asarray(b,float);T=nrm(b-a);S=nrm(np.cross(T,up));U=np.cross(S,T)
    for i in range(n):
        q=ph0+2*np.pi*i/n;j=(rs.random(2)-.5)*.035;t=j[0]+(1+j[1]-j[0])*np.array([0,.008,.03,.07,.2,.33,.46,.59,.72,.84,.93,.97,.992,1]);r=r0+(r1-r0)*np.clip(t,0,1)+np.sin(np.clip(t,0,1)*np.pi)*1.5;d=S*np.cos(q)+U*np.sin(q);P=a+np.outer(t,b-a)+np.outer(r,d);e=np.array([.25,.56,.86,1,1,1,1,1,1,1,1,.86,.56,.25])
        hw=np.pi*r/n*gap*e;X=[];m=9;ang=np.linspace(0,np.pi,m);side=np.cross(d,T)
        for k in range(14): X.append(P[k]+np.outer(np.cos(ang)*hw[k],side)+np.outer(np.sin(ang)**.8*th*e[k]-1,d))
        X=np.array(X);Vv=X.reshape(-1,3);F=grid_faces(14,m,False);N=tri_normals(Vv,F)
        if (N@d).sum()<0:F=F[:,::-1];N=-N
        F=np.vstack([F,[[0,k,k+1] for k in range(1,m-1)],[[13*m,13*m+k+1,13*m+k] for k in range(1,m-1)]]);uv=np.stack([np.tile(np.cos(ang)*8,14),np.repeat(t*np.linalg.norm(b-a),m)],1);B.add(Vv,F,mat,bone,N=tri_normals(Vv,F),uv=uv,name=name,hatch=np.pi/2,tint=.16,lw=.95,tb=np.tile(-.10-.22*np.abs(np.cos(ang))**2,14),wr=.03)
def hand(O,a,w,b,sfx,r,wr0,sc=1.):
    wp=np.asarray(wr0,float)
    """a fist closed on something round: a toward the first finger, w toward the wrist, b the hand's back"""
    a=nrm(a);w=nrm(w-(w@a)*a);b=nrm(b-(b@a)*a-(b@w)*w);R=6.6*sc;sp=12.2*sc;P=lambda x,y,z:O+a*x*sc+w*y*sc+b*z*sc;q=r/sc;chains=[]
    for i in range(4):
        x=(1.5-i)*sp/sc;k=[1.,1.06,1.,.86][i];rr=R*[1,1.04,1,.88][i];sag=[0,-1,0,3][i]
        chains.append([(P(x*1.02,3+sag,q+9.5),rr*1.10),(P(x,-(q+8.5)*k+sag,q+1),rr*1.02),(P(x*.99,-(q+4)*k+sag,-(q+7.5)),rr*.95),(P(x*.97,7+sag,-(q+7)),rr*.80)])
    th=[(P(17,31,1),R*1.25),(P(24,14,-(q+4)),R*1.1),(P(19,-1,-(q+15)),R*1.0),(P(5,-6,-(q+17.5)),R*.86)]
    def finger(p,c):
        d=np.full(len(p),1e9)
        for (p0,r0),(p1,r1) in zip(c[:-1],c[1:]): d=smin(d,sd_cap(p,p0,p1,r0,r1),2.2)
        for (p0,r0) in c[1:-1]: d=smin(d,np.linalg.norm(p-p0,axis=1)-r0*1.13,2.5)  # the joints are knots
        return d
    ax=np.stack([a,w,b])
    def palm(p):
        d=sd_box(p,P(0,13,q+5),ax,(24.5*sc,19*sc,7.5*sc),6*sc);d=smin(d,sd_cap(p,P(-13,24,-q*.4-1),P(-14,8,-(q+2)),9*sc,6.5*sc),6);d=smin(d,sd_cap(p,P(0,22,3),lerp(P(0,22,3),wp,.92),16*sc,13*sc),10)
        for i in range(4):
            x=(1.5-i)*sp/sc;d=smin(d,sd_cap(p,P(x*1.02,4,q+11.5),P(x*.55,34,q+4),3.1*sc,2.2*sc),2.6)   # tendons over the back
        return d
    D=[palm]+[lambda p,c=c:finger(p,c) for c in chains]+[lambda p:finger(p,th)]
    pts=np.array([x for c in chains+[th] for x,_ in c]+[wp,P(0,0,q+18)]);lo=pts.min(0)-14;hi=pts.max(0)+14
    for i,fn in enumerate(D): # each finger its own solid, so that the pen draws round it
        name='palm' if i==0 else 'thumb' if i==5 else 'finger';Vv,F,N=mesh_sdf(fn,lo,hi,1.35);tb=-.12 if i else -.14
        B.add(Vv,F,SKIN,'hand_'+sfx,N=N,uv=np.stack([(Vv-O)@a,(Vv-O)@w],1),name=name,lw=.9,tb=tb,hatch=np.pi/2,tint=.05)
        if i: # nail
            c=(chains+[th])[i-1];p0,r0=c[-1];p1,_=c[-2];d=nrm(p0-p1);out=-b if i<5 else nrm(-b*.8-w*.4);ball(p0+d*r0*.35+out*r0*.72,(r0*.50,r0*.62,r0*.32),BLACK,'hand_'+sfx,ax=np.stack([a if i<5 else np.cross(d,out),d,out]),name='nail',lw=.5,tb=.32)
def shoe(A,d,sfx):
    d=nrm(V(d[0],0,d[2]));s=np.cross(d,UP);g=V(A[0],0,A[2]);P=lambda x,y,z:g+d*x+UP*y+s*z;ax=np.stack([d,UP,s])
    def up(p):
        q=sd_ell(p,P(-12,19,0),ax,(23,22,20));q=smin(q,sd_cap(p,P(-2,44,0),P(-5,60,0),20,20),12);q=smin(q,sd_cap(p,P(8,28,0),P(52,13,1),22,13),14);q=smin(q,sd_ell(p,P(48,10,1),ax,(38,13,20)),9)
        q=q+.8*np.sin(((p-g)@d)*.35+((p-g)@s)*.12)*np.exp(-((((p-g)@d)-20)/16)**2);q=np.maximum(q,sd_ell(p,P(16,0,0),ax,(74,90,27)));return np.maximum(np.maximum(q,4-p[:,1]),p[:,1]-68)
    C=np.array([P(-46,2,-36),P(97,2,34),P(-46,2,34),P(97,2,-36)]);Vv,F,N=mesh_sdf(up,C.min(0),C.max(0)+V(0,70,0),2.0)
    k=ss(40,56,Vv[:,1]);B.add(Vv,F,LEATH,{'foot_'+sfx:1-k,'shin_'+sfx:k},N=N,uv=np.stack([(Vv-g)@d,Vv[:,1]],1),name='shoe',lw=1.1,tb=-.10-.22*ss(22,6,Vv[:,1])-.12*np.exp(-((Vv[:,1]-44)/7)**2),hatch=.2)
    tube(spline([P(83,9,1),P(66,18,1),P(46,24.5,1),P(28,34,1)],12),1.5,LEATH,'foot_'+sfx,m=5,name='seam',lw=.7,tb=-.1)
    # the sole
    t=np.linspace(0,2*np.pi,40,endpoint=False);x=np.where(np.cos(t)>0,86*np.cos(t)**1.0,35*np.cos(t));z=np.sin(t)*np.interp(x,[-35,-15,10,50,75,86],[13,19,17,21,12,5])*1.0;O=np.array([P(a,0,b*1.05+1) for a,b in zip(x,z)]);Vv=np.vstack([O,O+UP*5.5,[P(10,0,0),P(10,5.5,0)]]);n=40;F=[]
    for j in range(n): k=(j+1)%n;F+=[[j,k,n+k],[j,n+k,n+j],[2*n,k,j],[2*n+1,n+j,n+k]]
    F=orient(Vv-P(10,2,0),np.array(F));v,f,N,o=autosmooth(Vv,F);B.add(v,f,LEATH,'foot_'+sfx,N=N,name='sole',tb=-.3,lw=1.1)
    # two turns of cord and its knot
    c=lerp(A,A+UP,1);sh=nrm(J['shin_'+sfx]-A)
    for h,ti in ((55,.5),(63,-.4)): ring(P(-3.5,h,0),UP+d*.05*ti,22.5,22.5,3.1,LEATH,{'shin_'+sfx:.6,'foot_'+sfx:.4},tilt=ti,name='cord',tb=.08,wob=.02)
    tube(spline([P(17,60,8),P(21,50,9),P(24,40,6)],8),2.,LEATH,'foot_'+sfx,m=6,name='cord',tb=.1)
    P0=np.array([P(x,y-1.,-6) for x,y in ((22,41),(30,37),(38,33),(47,28.5),(56,25.5),(64,23),(72,18.5))]);rime(spline(P0,16),nrm(UP+d*.2-s*.7),'foot_'+sfx,w=4.2,t=2.2,spike=9,dens=1.1)
def leg(sfx,face):
    h,k,a=J['thigh_'+sfx],J['shin_'+sfx],J['foot_'+sfx];f,l=FL(face)
    P,kk=bentpath(h+V(0,14,0),k,a,44,.16);r=np.interp(np.linspace(0,1,44),[0,.15,kk-.05,kk+.1,kk+.25,1],[47,45,30,29,29,17])
    Vv,F,uv,s,p=sweep(P,r,up=V(.01,0,1),m=26,disp=lambda s,p:1.8*np.sin(s*60+np.sin(p)*2)*np.exp(-((s-kk)/.12)**2)+1.2*np.sin(p*5+s*9)*(s<kk));w=ss(kk-.06,kk+.06,s);B.add(Vv,F,HOSE,{'thigh_'+sfx:1-w,'shin_'+sfx:w},uv=uv,name='hose',lw=1.1,tb=-.08)
    T=nrm(a-k);g0=k+T*21;g1=a-T*18
    Vv,F,uv,s,p=sweep(np.linspace(g0-T*2,g1+T*3,12),[31,32,30.5,28,24,21],up=f,m=26);B.add(Vv,F,LEATH,'shin_'+sfx,uv=uv,name='greave',tb=-.22,lw=1.1)
    splints(g0,g1,33,21,11,PLATE,'shin_'+sfx,f,ph0=.15)
    for t,ti in ((.17,.5),(.5,-.5),(.83,.45)): r=lerp(34.5,21,t)+5.6;ring(lerp(g0,g1,t),T,r,r,3.2,LEATH,'shin_'+sfx,tilt=ti,n=34,name='strap',tb=.07,wob=.012)
    c=k+f*15+V(0,1,0);ax=np.stack([f,UP,l])  # the knee cop, dished
    def cop(p):
        q=(p-c)@ax.T;d=sd_ell(p,c,ax,(33,37,31));y=q[:,1]/35;d=d-3.2*np.exp(-(q[:,2]/3.)**2)+1.6*np.exp(-((np.abs(q[:,2])-7)/3.)**2);sh=np.maximum(d,-(d+3.4));out=np.sqrt((q[:,2]/29.5)**2+(np.where(q[:,1]<0,q[:,1]/38,q[:,1]/33))**2)-1;return np.maximum(np.maximum(sh,out*22),4-q[:,0])
    sdf(cop,c-48,c+48,1.9,IRON,{'thigh_'+sfx:.45,'shin_'+sfx:.55},name='kneecop',lw=1.2,wr=.14,tb=-.20,hatch=.3)
    for x,y in ((-19,20),(19,20),(-17,-21),(17,-21)):
        z=31*np.sqrt(max(0,1-(x/31)**2-(y/37)**2));ball(c+l*x+UP*y+f*(z+3.0),2.7,SILV,{'thigh_'+sfx:.45,'shin_'+sfx:.55},lw=.6)
    ring(c-f*8,UP*.15+f,31,34,2.6,LEATH,{'thigh_'+sfx:.45,'shin_'+sfx:.55},name='strap',tb=-.1)
# ================================================================== the man
fc,lc=FL(CHEST);fp,lp_=FL(PEL);fh,lh=FL(HEAD)
SIDE_W={'pelvis':1}
def fur_w(p):
    dn=sd_cap(p,J['upperarm_n']+V(8,-6,6),J['forearm_n'],1);df=sd_cap(p,J['upperarm_f']+V(-8,-4,-8),J['forearm_f'],1);a=.5*(1-ss(30,75,dn));b=.55*(1-ss(28,70,df));return {'torso':1-a-b,'upperarm_n':a,'upperarm_f':b}
def body():
    # the mail shirt under everything
    h=np.linspace(228,604,60);ph=np.linspace(0,2*np.pi,72,endpoint=False);H_,PH=np.meshgrid(h,ph,indexing='ij');X=coat(PH,H_,-5).reshape(-1,3);F=orient(X-V(0,400,0),grid_faces(60,72));hh=X[:,1];w=ss(372,432,hh)
    B.add(X,F,MAIL,{'pelvis':1-w,'torso':w},uv=np.stack([PH.ravel()*85,hh],1),name='shirt',tb=-.2)
    # wool under the skirt, in rags below the plates
    n=120;u=np.linspace(0,2*np.pi,n,endpoint=False);rag=np.abs(((u*n/2/np.pi)%7)/3.5-1);hem=226-15*(1-rag)*(.5+.8*rs.random(n))
    v=np.linspace(0,1,9);X=np.stack([coat(u,np.full(n,300)*(1-t)+hem*t,-3+2.5*np.sin(u*17)*t) for t in v]);Vv=X.reshape(-1,3);F=orient(Vv-V(0,260,0),grid_faces(9,n));Y=Vv-nrm(Vv*V(1,0,1))*2.4
    wt=skirt_w(np.tile(u,9),Vv[:,1]);wt={k:np.tile(q,2) for k,q in wt.items()};B.add(np.vstack([Vv,Y]),np.vstack([F,F[:,::-1]+len(Vv)]),CLOAK,wt,name='underwool',uv=np.tile(np.stack([np.tile(u*100,9),Vv[:,1]],1),(2,1)),tb=-.12)
def skirt_w(ph,h):
    ph=np.asarray(ph,float)*np.ones(np.shape(h));k=.42*(1-ss(230,335,np.asarray(h,float)));s=np.sin(ph);a=k*ss(.1,.75,s);b=k*ss(.1,.75,-s);return {'pelvis':1-a-b,'thigh_n':a,'thigh_f':b}
def lamellar():
    rows=[571-24.2*i for i in range(8)]+[362-26*i+4 for i in range(5)]
    W0=15.2
    for ri,top in enumerate(rows):
        sk=top<372;hh=(31 if top>410 else 25) if not sk else 33;ph=np.linspace(0,2*np.pi,400);C=coat(ph,top-hh*.5);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];n=int(round(L[-1]/W0));
        for i in range(n):
            s=(i+(ri%2)*.5)/n*L[-1];p=np.interp(s%L[-1],L,ph);pp=(p+np.pi)%(2*np.pi)-np.pi
            c=coat(p,top,3.2+(.7 if i%2 else 0));low=coat(p,top-hh,3.2)
            # not under the arms' roots; two plates gone where a blade came in, some lost at the hem
            if top>520 and (sd_cap(c,J['upperarm_n'],J['forearm_n'],1)<40 or sd_cap(c,J['upperarm_f'],J['forearm_f'],1)<36): continue
            if -.36<pp<.02 and 448<top<=475+3: continue
            if 1.95<pp<2.4 and 420<top<452: continue
            if top<270 and (rs.random()<.07 or .55<pp<.72): continue
            nn,tt,mm=coat_n(p,top-hh*.5);dn=nrm(low-c);out=nrm(np.cross(dn,tt));out=out if out@nn>0 else -out;x=nrm(np.cross(-dn,out))
            hang=(rs.normal()*.022);ti=np.radians(6.5+rs.random()*3.2);
            if (sk and rs.random()<.05) or (top<270 and rs.random()<.13): hang+=rs.choice([-1,1])*.38;ti+=.10
            y=-dn;y2=y*np.cos(ti)-out*np.sin(ti);o2=out*np.cos(ti)+y*np.sin(ti);y3=y2*np.cos(hang)+x*np.sin(hang);x3=x*np.cos(hang)-y2*np.sin(hang)
            Vp,Fp=plate(W0*.97*(1+.04*rs.normal()),hh*(1+.03*rs.normal()),2.2,1.5+rs.random()*.8,1.5);fl=np.interp(top-hh,_h,_W)/np.interp(top,_h,_W)-1;Vp[:,0]*=1+np.clip(fl,-.03,.12)*(-Vp[:,1]/hh)*1.1;R=np.stack([x3,y3,o2]);Vv,F,N,old=autosmooth(Vp,Fp,34);tb=np.where(Vv[:,1]>-6,-.16,np.where(Vv[:,1]>-12,-.04,.07))+np.interp(Vv[:,0],[-7,-3,0,4,7],[-.26,-.14,-.02,.02,.16])
            wr=np.interp(Vv[:,1],[-hh,-hh*.62,-hh*.3,0],[.52,.18,-.05,.06]);wt=skirt_w(p,top-15) if sk else {'torso':ss(380,430,top),'pelvis':1-ss(380,430,top)+1e-6}
            B.add(c+Vv@R,F,PLATE,{k:float(np.max(v)) for k,v in wt.items()},N=N@R,uv=Vv[:,:2]+V(p*85,top),tb=tb,wr=wr,name='plate',tint=.26,hatch=0,lw=.9)
            for sx in (-3.3,3.3): # the laces
                q=np.array([[sx,-7.4,2.6],[sx,-10.5,4.4],[sx,-13.4,4.0],[sx,-14.4,2.6]]);tube(c+q@R,[1.0,1.15,1.1,.8],BONE,{k:float(np.max(v)) for k,v in wt.items()},m=4,name='lace',lw=.34,grp=5000,tb=-.22)
    # the wound under the missing plates
    c=coat(-.17,455,-3.2);n,t,m=coat_n(-.17,455);R=np.stack([t,m,n]);q=np.array([[-3,13,0],[7,9,0],[9,-6,0],[-1,-13,0],[-9,-5,0],[-7,6,0]],float);Vv=np.vstack([q,[[0,0,-3.]]]);F=np.array([[j,(j+1)%6,6] for j in range(6)]);N=tri_normals(Vv,F)
    if N[:,2].sum()<0:F=F[:,::-1]
    B.add(c+V(0,0,0)+(Vv+V(0,0,1.2))@R,F,BLACK,'torso',name='wound',lw=.9);tube(c+(np.array([[4,8,2.4],[0,1,2.6],[-3,-7,2.4]]))@R,[.7,1.2,.6],RUST,'torso',m=5,name='wound',tb=.0,lw=0)
def belt():
    ph=np.linspace(0,2*np.pi,90,endpoint=False);sag=-3*np.cos(ph);X=[]
    prof=[(-9.5,3.5),(-10,6.5),(-8.5,8.4),(0,9.0),(8.5,8.4),(10,6.5),(9.5,3.5)]
    for y,o in prof: X.append(coat(ph,374+sag+y,o+4.))
    Vv=np.array(X).reshape(-1,3);F=orient(Vv-V(0,374,0),grid_faces(7,90));B.add(Vv,F,LEATH,'pelvis',uv=np.stack([np.tile(ph*85,7),Vv[:,1]],1),name='belt',tb=.06,lw=1.1)
    def fr(p,h,off=0): n,t,m=coat_n(p,h);return coat(p,h,off),np.stack([t,UP,nrm(n*V(1,0,1))])
    c,R=fr(.10,372,14.)   # the buckle
    def bk(p):
        q=(p-c)@R.T;a=np.maximum(np.abs(q[:,0])-14,np.abs(q[:,1])-11.5);b=np.maximum(np.abs(q[:,0]+0)-10.2,np.abs(q[:,1])-8.);d=np.maximum(np.maximum(a,-b),np.abs(q[:,2])-2.6);return np.minimum(d,sd_cap(q,V(-10,0,3),V(12,1,3.2),1.4))
    sdf(bk,c-22,c+22,1.1,SILV,'pelvis',name='buckle',lw=1.)
    for p in (-1.0,-.62,-.24,1.5,1.95,2.4,2.85,3.3,3.75,4.2,4.6,5.0): c,R=fr(p,374-3*np.cos(p),13.);ball(c,(4.6,4.6,2.4),SILV,'pelvis',ax=R,name='mount',lw=.8)
    # strap end
    c,R=fr(.17,362,11.5);L=lambda x,y,z:np.append(0,0)[0]+coat(.17+x/85,362+y,9.5+z);P=np.array([L(0,2,0),L(1,-16,3),L(1,-36,4.5),L(1,-58,5)]);tube(spline(P,12),[7.6,7.4,7,6.8],LEATH,'skirt',rb=2.2,up=R[2],name='strapend',lw=1.,exp=3);tube(spline(np.array([L(1,-53,5),L(1,-64,5.2),L(1,-75,5.4)]),9),[8,8.2,7,3.4],SILV,'skirt',rb=[3.2,3.2,3,1.6],up=R[2],name='chape',lw=1.)
    # the seax, hung at his right
    c,R=fr(-.26,374,12.5);t=.20;Rt=np.stack([R[0]*np.cos(t)+UP*np.sin(t),UP*np.cos(t)-R[0]*np.sin(t),R[2]]);L=lambda x,y,z:coat(-.26+(x*np.cos(t)+y*np.sin(t))/82,374+y*np.cos(t)-x*np.sin(t),14.5+z)
    tube(spline([L(0,-4,0),L(1,-40,1),L(0,-80,1),L(-3,-103,1)],20),[10.5,10.8,9.6,3.2],LEATH,'skirt',rb=[5,5,4.4,2],up=R[2],name='sheath',tb=.14,lw=1.15,hatch=np.pi/2)
    tube(spline([L(0,-5,0),L(.5,8,0),L(1.5,22,-.5),L(2.5,33,-1)],14),[6.6,6.2,7.,6.4],BONE,'skirt',rb=[5.2,5,5.6,5],up=R[2],name='seax',lw=1.1)
    for y in (-14,-52): ring(L(.6,y,1.5),Rt[1],6.4,11.4,1.9,RUST,'skirt',name='strap',n=20)
    ring(L(0,-5,0),Rt[1],6.8,9.5,2.0,RUST,'skirt',name='strap',n=20)
    # the keys of the household
    c,R=fr(1.13,350,17);J['key0']=J['key1']=J['key2']=J['key3']=c
    ring(c+UP*2,R[2],8.2,8.2,1.7,SILV,'skirt',n=22,m=6,name='keyring',lw=.9)
    for i,(a,l) in enumerate(((-.36,46),(-.12,54),(.12,48),(.38,42))):
        Rt=np.stack([R[0]*np.cos(a)+UP*np.sin(a),UP*np.cos(a)-R[0]*np.sin(a),R[2]]);o=c+UP*-3+R[2]*(3+i*1.6);Rt[1]=nrm(UP-R[2]*.20);Rt[1]=nrm(Rt[1]*np.cos(a)-R[0]*np.sin(a));L=lambda x,y,z=0:o+V(x,y,z)@Rt;b=f'key{i}'
        tube(np.array([L(0,-4),L(0,-l)]),[2.5,2.3],RUST,b,m=7,name='key',lw=.8);ring(L(0,-1),R[2],4.6,5,1.4,RUST,b,n=14,m=5,name='key',lw=.7)
        sg=1 if i%2 else -1;tube(np.array([L(0,-l+4),L(sg*9.5,-l+4)]),2.3,RUST,b,m=6,name='key',lw=.7);tube(np.array([L(sg*8.5,-l+2),L(sg*8.5,-l+13)]),2.,RUST,b,m=6,name='key',lw=.7);tube(np.array([L(0,-l+12),L(sg*6,-l+12)]),1.8,RUST,b,m=6,name='key',lw=.7)
HC=V(-47,694,31);RF,RS=61,53
def hp(th,h,r=1.,cen=HC):
    """a point on the helm's wall: th from his nose toward his left, h over the brow, r times the wall"""
    k=np.interp(h,[-200,0,24,44,60,72,80,86],[1,1,.965,.87,.70,.46,.25,.02]);th,h,k=np.broadcast_arrays(np.asarray(th,float),np.asarray(h,float),k);return cen+UP*h[...,None]+fh*(np.cos(th)*RF*k*r)[...,None]+lh*(np.sin(th)*RS*k*r)[...,None]
def head():
    ax=np.stack([fh,UP,lh])
    eyes=[(HC+fh*51+lh*s*20+UP*-15,s) for s in (-1,1)]
    def skull(p):
        d=sd_ell(p,HC+UP*-14-fh*2,ax,(49,60,42));d=smin(d,sd_cap(p,HC+fh*44+UP*-4,HC+fh*56+UP*-26,5,7),6)
        for e,s in eyes: d=-smin(-d,sd_ell(p,e+fh*6,ax,(15,9.5,13)),4);d=smin(d,sd_ell(p,e-fh*7,ax,(9,8.2,10.5)),1.5)
        return d
    lo=HC-V(66,76,66);hi=HC+V(66,30,66);Vv,F,N=mesh_sdf(skull,lo,hi,1.8);de=np.min([np.linalg.norm((Vv-e)@ax.T/V(1,.8,1.2),axis=1) for e,s in eyes],0);B.add(Vv,F,FACE,'head',N=N,name='face',tb=-.20*np.exp(-(de/13)**2)+.05,lw=.8)
    for e,s in eyes: # what is left of an eye: a frosted slit between two lids
        ball(e+fh*.9+UP*-1.2,(9.5,3.0,3.),LICH,'head',ax=np.stack([lh,UP,fh]),name='slit',lw=.55,tb=.12);tube(spline([e+lh*-12+fh*-1+UP*2,e+fh*3.6+UP*5.4,e+lh*12+fh*-1+UP*2.6],12),[1.,2.6,1.],FACE,'head',m=6,name='lid',lw=.8,tb=-.18)
    # the dome: four plates under the ribs, a dint in one
    th=np.linspace(0,2*np.pi,96,endpoint=False);h=np.r_[np.linspace(-2,60,20),np.linspace(64,85,8)];HH,TH=np.meshgrid(h,th,indexing='ij');X=hp(TH,HH);
    dc=hp(1.0,38);dd=np.linalg.norm((X-dc)@ax.T/V(1,.75,1.25),axis=-1);X=X-nrm(X-HC-UP*20)*(7.5*np.exp(-(dd/9)**2))[...,None];Vv=X.reshape(-1,3);F=orient(Vv-HC,grid_faces(len(h),96));ug=np.minimum(np.abs((TH%(np.pi/3))-0),np.abs(np.pi/3-(TH%(np.pi/3))))
    B.add(Vv,F,IRON,'head',uv=np.stack([TH.ravel()*58,HH.ravel()],1),tb=(-.20*np.exp(-(ug/.10)**2)).ravel(),wr=(.22*np.exp(-(HH/14)**2)).ravel(),name='helm',lw=1.3,hatch=np.pi/2-.2)
    for i in range(6): # ribs
        q=i*np.pi/3;hh=np.linspace(0,80,22);P=hp(q,hh,1.02);out=nrm(P-(HC+UP*0)-UP*((P-HC)@UP*.55)[:,None]);T=nrm(np.gradient(P,axis=0));S=nrm(np.cross(T,out));w=np.interp(hh,[0,50,80],[6.2,5.4,3.6]);pr=[(-1,-1.5),(-.95,1.6),(-.6,3.0),(0,3.5),(.6,3.0),(.95,1.6),(1,-1.5)];X=np.stack([P+S*(w*a)[:,None]+out*b for a,b in pr],1);Vv=X.reshape(-1,3);F=grid_faces(22,7,False);N=tri_normals(Vv,F)
        if (N*np.repeat(out,7,0)).sum()<0:F=F[:,::-1]
        B.add(Vv,F,RUST,'head',uv=np.stack([np.tile([a*6 for a,_ in pr],22),np.repeat(hh,7)],1),name='rib',lw=1.05,wr=.05)
        for a in (12,27,42,56): p=hp(q,a,1.02);o=nrm(p-HC-UP*a*.6);ball(p+o*3.2,2.3,SILV,'head',lw=.6)
    # brow band
    n=80;th=np.linspace(0,2*np.pi,n,endpoint=False);pr=[(-7.5,1.02),(-8,1.09),(-5,1.125),(5,1.125),(8,1.09),(7.5,1.02)];X=np.array([hp(th,a+1.5*np.cos(th)*0,b) for a,b in pr]).reshape(-1,3);F=orient(X-HC,grid_faces(6,n));B.add(X,F,RUST,'head',uv=np.stack([np.tile(th*60,6),X[:,1]],1),name='browband',lw=1.25,wr=.08)
    for q in np.arange(0,2*np.pi,.44)+.22:
        if min(q,2*np.pi-q)>.5: p=hp(q,0,1.13);ball(p,2.5,SILV,'head',lw=.6)
    # the guard: brows, rims under the eyes, a nasal
    def guard(p):
        q=(p-HC)@ax.T;th=np.arctan2(q[:,2]/RS,q[:,0]/RF);r=np.sqrt((q[:,0]/RF)**2+(q[:,2]/RS)**2);U=th*57;y=q[:,1];a=np.abs(U)
        brow=np.hypot(np.maximum(np.abs(a-20)-20,0),(y+5.5-3.2*np.exp(-((a-20)/11)**2)))-4.6; el=np.sqrt(((a-22.5)/20.5)**2+((y+15)/13.2)**2);loop=np.abs(el-1)*13-3.1;nas=np.hypot(np.maximum(np.abs(y+18)-20,0),a)-np.interp(y,[-40,-30,0],[7.2,5.4,4.4]);d2=smin(smin(brow,loop,2),nas,3)
        R=1.075+.05*np.exp(-(a/9)**2)*ss(0,-30,y)+.02*np.exp(-(a/30)**2);return np.maximum(d2,np.abs(r-R)*57-2.6)
    sdf(guard,HC+V(-82,-48,-75),HC+V(75,14,82),1.45,RUST,'head',name='guard',lw=1.15,wr=.05,tb=.05)
    for a in (-.72,-.36,.36,.72): ball(hp(a,-4.5+2.6*np.exp(-((abs(a)*57-20)/11)**2),1.145),2.1,SILV,'head',lw=.55)
    # spike
    tube(np.linspace(HC+UP*77,HC+UP*108+fh*1,10),np.array([13,13.4,11.6,9.6,8.2,6.8,5.4,4,2.6,.6]),RUST,'head',m=16,up=(0,0,1),name='spike',lw=1.2)
    ring(HC+UP*77.5,UP,14,14,2.6,RUST,'head',name='spikering',lw=1.)
    # the mail that hangs from it, over jaw and nape, on to the shoulders
    nu,nv=132,46;th=np.linspace(-np.pi,np.pi,nu,endpoint=False);v=np.linspace(0,1,nv)
    top=np.interp(np.abs(th),[0,.18,.62,.80,.98,np.pi],[-33,-28,-26,-16,-6,-6]);X=np.zeros((nv,nu,3))
    bc=V(-11,574,7)
    for i,t in enumerate(v):
        y=HC[1]+top+(566-HC[1]-top)*t;hh=y;k=ss(668,612,hh)[:,None];cen=HC*V(1,0,1)*(1-k)+(V(-24,0,14))*k;k2=ss(612,572,hh)[:,None];cen=cen*(1-k2)+V(-9,0,6)*k2
        rf=np.interp(hh,[566,580,596,612,630,650,672,690],[72,64,55,50,50,54,58.5,60.5]);rs_=np.interp(hh,[566,580,596,612,630,650,672,690],[101,84,62,51,48,49,51.5,53]);fold=ss(690,655,hh)*2.7*(np.sin(th*7+.7*np.sin(th*2)+hh*.012)+.5*np.sin(th*13+2))
        nose=9*np.exp(-(th/.34)**2)*np.exp(-((hh-661)/12)**2);jaw=3*np.exp(-(th/.6)**2)*np.exp(-((hh-634)/13)**2);r=1+fold/55;q=th-0*np.radians(HEAD-CHEST)
        a=np.radians(np.interp(hh,[575,640],[CHEST,HEAD]));f=np.stack([-np.sin(a),0*a,np.cos(a)],-1);l=np.stack([np.cos(a),0*a,np.sin(a)],-1);X[i]=cen+f*((np.cos(th)*rf*r+nose+jaw)[:,None])+l*((np.sin(th)*rs_*r)[:,None])+UP*hh[:,None]
    Vv=X.reshape(-1,3);F=orient(Vv-V(-30,630,18),grid_faces(nv,nu));w=ss(598,655,Vv[:,1]);uv=np.stack([np.tile(th*53,nv),Vv[:,1]],1);tb=-.10*np.exp(-((Vv[:,1]-606)/14)**2)
    B.add(Vv,F,MAIL,{'head':w,'torso':1-w},uv=uv,name='curtain',lw=1.2,tb=tb);g=nv//6
    Q=X[0];ring_=np.vstack([Q,Q[:1]]) # the hem wire it hangs from
    for a,b in ((-.7,.7),): 
        idx=np.where((th>a)&(th<b))[0];tube(Q[idx]+fh*1.0,1.8,RUST,'head',m=6,name='wire',lw=.7)
    # frost
    for q,h0,h1,ww in ((0.,30,74,5.),(-1.047,36,76,5.),(2.094,24,74,5.5),(1.047,58,77,4.)):
        for o in (-.13,.13): hh=np.linspace(h0+rs.random()*6,h1,14);P_=hp(q+o*np.interp(hh,[0,60,80],[1,1.2,2.2]),hh,1.03);rime(P_,nrm(P_-HC-UP*20),'head',w=ww,t=2.8,spike=11,dens=1.1,hang=.9)
    for q in (1.42,1.7,1.95,2.3): icicle(hp(q,-8,1.10),9+rs.random()*13,2.2,'head')
    P=X[6:26,int(nu*(.5-.10))];hoar(P,-P*0+nrm(fh+UP*.0),'head',16)
    sprig(X[16,int(nu*(.5+.27))],nrm(lh+fh*.2),'head',12)
def arms():
    f,l=fc,lc;SN,EN,WN=J['upperarm_n'],J['forearm_n'],J['hand_n'];SF,EF,WF=J['upperarm_f'],J['forearm_f'],J['hand_f'];tc=V(-6,560,2)
    sleeve(SN,EN,WN,tc,'n',41,33,'sleeve_n');sleeve(SF,EF,WF,tc,'f',39,31,'sleeve_f')
    for S,E,W,s in ((SN,EN,WN,'n'),(SF,EF,WF,'f')):
        T=nrm(W-E);L=np.linalg.norm(W-E);a=E+T*L*.27;b=E+T*L*.93;up=nrm(E-S)
        Vv,F,uv,_,_=sweep(np.linspace(a-T*2,b+T*2,8),[32,30,26.5,23.5,21.5],up=up,m=26);B.add(Vv,F,LEATH,'forearm_'+s,uv=uv,name='vambrace',tb=-.2,lw=1.1)
        splints(a,b,32.5,21.5,9,PLATE,'forearm_'+s,up,ph0=.2,th=5)
        for t,ti in ((.17,.5),(.80,-.4)): r=lerp(32.5,21.5,t)+6;ring(lerp(a,b,t),T,r,r,3.3,LEATH,'forearm_'+s,tilt=ti,n=34,name='strap',tb=.1,wob=.012)
        for k in range(3): p=E+V(rs.normal()*7,-31 if s=='n' else -30,rs.normal()*7)+nrm(W-E)*(k*9-4);icicle(p,15+rs.random()*20,2.6,'forearm_'+s if k else 'upperarm_'+s)
    for t in (.60,.73): p=lerp(SN,EN,t);ring(p,nrm(EN-SN),36.5,36.5,3.,SILV,'upperarm_n',n=34,name='armring',lw=.95,tilt=.3)
    # the far fist round the haft; the near one round his own belt
    w=nrm(WF+V(4,-8,0)-FIST);hand(FIST,HAX,w,V(.05,0,-1),'f',8.2,WF+V(2,-4,0),1.02)
    p=.86;c=coat(p,371,10);n,t,m=coat_n(p,371);globals()['NF']=c;w=nrm(WN-c);hand(c+nrm(n*V(1,0,1))*2,-t+UP*.42,V(.7,.66,.15),nrm(n*V(1,0,1)+V(0,.10,0)),'n',8.5,WN,1.12)
    c2=c+nrm(n*V(1,0,1))*8;tube(spline([lerp(c2,WN,.75),WN,lerp(WN,EN,.12)],10),[14,15,16,18],SKIN,{'hand_n':.6,'forearm_n':.4},m=16,name='wrist',tb=-.05);tube(spline([lerp(FIST,WF,.85),WF,lerp(WF,EF,.12)],10),[13,14,15,17],SKIN,{'hand_f':.6,'forearm_f':.4},m=16,name='wrist',tb=-.05)
def flail():
    a=HAX;u=nrm(np.cross(np.cross(a,UP),a));P=lambda x,y=0,z=0:FIST+a*x+u*y+np.cross(a,u)*z
    tube(np.linspace(P(-48),P(70),14),8.,WOOD,'flail',m=14,up=(0,0,1),name='haft',lw=1.15,exp=2.3)
    tube(np.linspace(P(-66),P(-44),8),[8.6,10.4,10.8,10.6,10.2],IRON,'flail',m=14,name='pommel',lw=1.1,tb=.02);ring(P(-39),a,10.4,10.4,3.4,LEATH,'flail',n=20,name='strap');ring(P(-34),a+u*.2,10.2,10.2,3.0,LEATH,'flail',n=20,name='strap')
    tube(np.linspace(P(58),P(108),16),np.array([9.5,12,12.4,12.0,12.8,13.0,12.4,13,13,12.2,12,11.6,11,9.5,8,5]),RUST,'flail',m=16,name='socket',lw=1.2,wr=.12,disp=lambda s,p:.8*np.sin(p*4+s*20))
    ring(TIP+a*2-UP*2,V(0,0,1)+a*.25,10.5,11.5,2.7,RUST,'flail',n=28,m=9,name='eye',lw=1.05,tb=.08)
    pt=np.linspace(56,27,14);rime(np.array([P(x,6.2,-6.2) for x in pt]),nrm(u-np.cross(a,u)*.8),'flail',w=6.5,t=3.2,spike=12,dens=1.4,hang=.9)
    for x,l in ((54,15),(43,27),(33,33),(27,14)): icicle(P(x,-7.5),l,2.8,'flail')
    X0=TIP+a*2-UP*13
    for i,(n,r) in enumerate(LINKS):
        off=[V(-3,0,5),V(4,0,2),V(0,0,-4)][i];dn=nrm(SPREAD[i]);X1=X0+off
        for k in range(n):
            c=X1+dn*(4+k*9.4);J[f'c{i}_{k}']=c-dn*4.7
            t=np.linspace(0,2*np.pi,18,endpoint=False);e=V(0,0,1) if k%2 else V(1,0,0);e=nrm(e+V(.35,0,.35)*(1 if k%2 else -1)*.6);Q=c+np.outer(np.cos(t)*4.0,e)+np.outer(np.sin(t)*7.0,dn)
            T=nrm(np.roll(Q,-1,0)-np.roll(Q,1,0));O=nrm(Q-c);Z=np.cross(T,O);p=np.linspace(0,2*np.pi,7,endpoint=False);Y=(Q[:,None]+O[:,None]*(np.cos(p)*1.75)[None,:,None]+Z[:,None]*(np.sin(p)*1.75)[None,:,None]).reshape(-1,3);F=orient(Y-c,np.array([q for ii in range(18) for j in range(7) for q in ([ii*7+j,ii*7+(j+1)%7,((ii+1)%18)*7+(j+1)%7],[ii*7+j,((ii+1)%18)*7+(j+1)%7,((ii+1)%18)*7+j])]));B.add(Y,F,RUST,f'c{i}_{k}',name='link',lw=.6,tint=.2,tb=.12)
        c=X1+dn*(4+(n-1)*9.4+7+r*.98+3);b=f'ball{i}';J[b]=c-dn*(r+9);tube(np.linspace(c-dn*(r*.80),c-dn*(r+10),5),[r*.46,r*.46,r*.42,r*.36],IRON,b,m=12,name='cap',lw=1.)
        dirs=nrm(rs.normal(size=(9,3)))
        def lump(p,c=c,r=r,dirs=dirs):
            q=p-c;d=np.linalg.norm(q,axis=1)-r;u_=nrm(q);k=-99
            for e in dirs: d=np.maximum(d,q@e-r*.93)      # ice breaks flat
            return d+.5*np.sin(q[:,0]*.33+q[:,1]*.21+i)*np.sin(q[:,2]*.31)
        sdf(lump,c-r*1.25,c+r*1.25,1.5,ICE,b,name='ice',lw=1.2,wr=1.,tint=.0,hatch=.5,tb=-.14)
        for e in ((-1,.42,.1),(1,.36,.15),(-.92,-.55,.2),(.92,-.5,.15),(0,.1,-1),(.7,.2,-.75),(-.75,-.1,-.7)): e=nrm(e);tube(np.linspace(c+e*r*.86,c+e*(r*1.48),5),[r*.19,r*.17,r*.12,r*.07,.3],IRON,b,m=8,up=(.1,.9,.3),name='spike',lw=.95)
        for k in range(5): q=k*1.3+i;icicle(c+V(np.cos(q)*r*.5,-r*.80,np.sin(q)*r*.5),r*(.55+rs.random()*.6),r*.10+.8,b)
def fur():
    nph=144;phs=np.linspace(-np.pi,np.pi,nph,endpoint=False)
    def path(p,Lg,st=3.):
        d=np.degrees(p);h=np.interp(np.abs(d),[0,12,40,75,110,180],[557,566,592,611,609,604]);f=-0
        lat=np.interp(np.abs(d),[0,40,90,180],[1,.62,.52,.62]);x=coat(p,min(h,578),2);c=V(-12,h,7);x=c+(x-c)*V(1,0,1)*lat;x[1]=h
        if abs(d)<12: x=coat(p,h,6)
        o=nrm((x-c)*V(1,0,1));P=[x]
        for i in range(int(Lg/st)):
            n=grad(bodysd,x[None])[0];g=-UP*1.+o*.75*max(0,n[1]);t=nrm(g-n*min(0,(g@n))*0-n*(g@n));vert=n[1]<.12
            x=x+(t if not vert else nrm(-UP+t*.5))*st;s=bodysd(x[None])[0]
            tgt=5+min(i*.12,4)
            if s<tgt: x=x+n*(tgt-s)
            elif not vert: x=x-n*(s-tgt)*.6
            P.append(x.copy())
        return np.array(P)
    def Ln(d): # how far the pelt hangs, by side: long over his left shoulder and down the back
        return np.interp(d,[-180,-150,-110,-75,-45,-18,-4,4,20,45,80,120,160,180],[176,160,112,92,72,60,36,40,96,140,158,166,176,176])
    paths=[path(p,Ln(np.degrees(p))+16) for p in phs]
    Lm=max(map(len,paths));PT=np.array([np.vstack([q,np.repeat(q[-1:],Lm-len(q),0)]) for q in paths])
    # the hide
    nv=26;X=np.array([[np.array([np.interp(t*(len(q)-1-6),np.arange(len(q)),q[:,k]) for k in range(3)]) for q in paths] for t in np.linspace(0,1,nv)]);Vv=X.reshape(-1,3);F=grid_faces(nv,nph);N=tri_normals(Vv,F);G=grad(bodysd,Vv)
    if (N*G).sum()<0:F=F[:,::-1];N=-N
    F=np.vstack([F,F[:,::-1]+len(Vv)]);B.add(np.vstack([Vv+N*1,Vv-N*2.5]),F,FUR,{k:np.tile(v,2) for k,v in fur_w(Vv).items()},name='hide',grp=3000,tb=-.42,uv=np.tile(np.stack([np.tile(phs*70,nv),Vv[:,1]],1),(2,1)),lw=.7)
    # the locks, from the hem upward so that each lies over the next
    def lock(pi,s0,l,w,lift,k):
        i0=int(pi)%nph;q=pi-int(pi);A=PT[i0]*(1-q)+PT[(i0+1)%nph]*q;ln=min(len(paths[i0]),len(paths[(i0+1)%nph]));m=8;t=np.linspace(0,1,m);s=np.clip((s0+t*l)/3.,0,Lm-1);P=np.stack([np.interp(s,np.arange(ln),A[:ln,c]) for c in range(3)],1);ex=np.maximum(0,s-(ln-1))*3.;G=grad(bodysd,P);T=nrm(np.gradient(P,axis=0)+1e-6*UP);P=P+np.outer(ex,nrm(-UP*1.+G[0]*.05))
        T=nrm(np.gradient(P,axis=0)+1e-9);S=nrm(np.cross(T,G));sw=np.sin(t*2.6+k*6)*w*.18*t+(k-.5)*w*.5*t**1.5
        P=P+S*sw[:,None]+G*(1.5+lift*(t**1.4*.9+.1)+3.2*np.sin(t*np.pi)**.7)[:,None]
        wd=w*.5*np.array([.8,1.0,1.08,1.0,.84,.60,.32,.04]);th=np.array([1.6,2.8,3.3,3.2,2.8,2.1,1.3,.3]);pr=[(-1,-.35),(-.62,.62),(-.12,1.),(.42,.78),(1,-.35),(0,-.5)];X=np.stack([P+S*(wd*a)[:,None]+G*(th*b)[:,None] for a,b in pr],1);Vv=X.reshape(-1,3);F=grid_faces(m,6);
        c=np.repeat(P,6,0);N=tri_normals(Vv,F)
        if (N*(Vv-c)).sum()<0:F=F[:,::-1]
        uv=np.stack([np.tile([a*w*.5 for a,_ in pr],m)+k*97,np.repeat(t*l,6)],1);tb=np.repeat(np.interp(t,[0,.25,.6,.85,1],[-.24,-.04,.10,.12,.0]),6)+(k-.5)*.12+np.tile([-.14,0,.03,0,-.14,-.3],m);B.add(Vv,F,FUR,fur_w(Vv),uv=uv,tb=tb,name='lock',grp=3000,lw=.6,tint=.34,hatch=0.)
    for row in range(8,-1,-1):
        s0=row*22.;i=0.
        while i<nph:
            p=phs[int(i)];L=Ln(np.degrees(p));q0=min(int(s0/3)+8,len(paths[int(i)])-1,len(paths[(int(i)+1)%nph])-1);r=np.linalg.norm(PT[(int(i)+1)%nph,q0]-PT[int(i),q0]);wd=rs.uniform(12,27);l=rs.uniform(62,104)
            if s0+20<L and not (abs(np.degrees(p))<5):
                end=min(s0+l,L+rs.uniform(-10,18));
                if end-s0>22: lock(i+rs.random()*.2,max(0,s0+rs.normal()*3),end-s0,wd,rs.uniform(1.5,6)+(4 if end>L-8 else 0),rs.random())
            i+=min(6.,wd*.66/max(r,.5))
    # brooch: a river stone set in tarnished silver
    c=coat(0,553,13);n,t,m=coat_n(0,553);n=nrm(n+UP*.1);R=np.stack([nrm(np.cross(UP,n)),nrm(np.cross(n,np.cross(UP,n))),n])
    def st(p): q=(p-c)@R.T;d=sd_ell(p,c,R,(21,18.5,11))-1.1*np.abs(np.sin(q[:,0]*.13+q[:,1]*.21+.6*np.sin(q[:,1]*.2)))+.5;return np.maximum(d+.5*np.sin(q[:,0]*.3+q[:,1]*.22),np.max([q@nrm(e)-k for e,k in (((.6,.5,1),14.),((-.7,.3,1),14.),((-.1,-.8,1),13.5),((.3,1,.7),15.5))],0))
    sdf(st,c-26,c+26,1.5,SILV,'torso',name='brooch',lw=1.3,hatch=.6,tb=-.12);ring(c-n*2.5,n,20.5,23,2.3,SILV,'torso',name='brooch',lw=.9,tb=-.2)
    # frost on the shoulders
    def edge(a,b,s): I=np.arange(a,b);P=PT[I%nph,s];return P+grad(bodysd,P)*8
    for a,b,s in ((nph//2+int(nph*62/360),nph//2+int(nph*128/360),6),(nph//2+int(nph*8/360),nph//2+int(nph*44/360),2),(nph//2-int(nph*50/360),nph//2-int(nph*8/360),2),(nph//2+int(nph*140/360),nph//2+int(nph*178/360),4)):
        P=edge(a,b,s);w={k:v for k,v in fur_w(P).items()};rime(P,nrm(grad(bodysd,P)+UP*.5),w,w=8,t=4.5,spike=14,dens=1.5)
    for d in (-30,24,40,52,64,78,92,104,150,170):
        i=int((d+180)/360*nph);q=paths[i][min(len(paths[i])-3,int(Ln(d)/3)+2)];icicle(q+V(0,6,0)+grad(bodysd,q[None])[0]*6,16+rs.random()*22,3.,'torso')
    for d,s in ((62,22),(-28,17),(150,30)): i=int((d+180)/360*nph);q=PT[i,s];sprig(q+grad(bodysd,q[None])[0]*9,grad(bodysd,q[None])[0],'torso',14)
def smax_(a,b,k): return np.logaddexp(a/k,b/k)*k
def cape():
    nu,nv=190,54;pr=np.random.default_rng(5);k=[pr.uniform(.8,1.3) for _ in range(12)]
    teeth=np.abs(((np.linspace(0,1,nu)*17+.35*np.sin(np.linspace(0,30,nu)))%1)*2-1);L=98+46*teeth**.9*(.6+.5*np.sin(np.linspace(0,19,nu)+1))+8*np.sin(np.linspace(0,7,nu))
    def fn(U,Vv_):
        psi=(U-.5)*2;h0=596-10*np.abs(psi)**2;h=h0+(np.interp(U,np.linspace(0,1,nu),L)-h0)*Vv_
        t=Vv_;half=lerp(96,150,ss(0,1,t)**.9);bk=lerp(54,112,t**.8);curve=lerp(38,58,t)
        am=(3.+22*t**.75);q=U*2*np.pi;fold=am*(np.sin(q*5.0+.6*np.sin(q*2)+.5*t)+.35*np.sin(q*9.3+1.3+t));fold=np.sign(fold)*np.abs(fold/am)**.8*am
        fn.t=fold/am;lat=psi*half+4*np.sin(q*5+1.5)*t;back=bk-curve*psi**2*1.05+fold*.72
        mg=np.interp(h,[420,500],[16,0]);wW=np.interp(h,_h,_W)+mg;dD=np.interp(h,_h,_D)+mg;mn_=dD*np.sqrt(np.clip(1-(lat/wW)**2,0,1))+3;b_=back+fold*.72;fold=0;back=np.where(np.abs(lat)<wW,smax_(b_,mn_,10),b_);ku=ss(500,400,h);lim=np.interp(h,_h,_W)*.93;lat=np.clip(lat,-lim,lim)*(1-ku)+lat*ku;up_=dD*np.sqrt(np.clip(1-(lat/(wW+2))**2,0,1))+2.5;back=up_*(1-ku)+back*ku
        return V(-3,0,2)+lc*lat[...,None]-fc*back[...,None]+UP*h[...,None]
    Vv,F,uv=loft(fn,nu,nv,False,2.6);ft=.16*fn.t.ravel();N=tri_normals(Vv,F);c=(uv[:,1]);o=(N*(-fc)).sum(1);n=len(Vv)//2
    if o[:n].mean()<0:F=F[:,::-1]
    h=Vv[:,1];a=ss(560,470,h);b=ss(430,330,h);w={'torso':1-ss(600,560,h),'cape1':ss(600,560,h)*(1-a),'cape2':a*(1-b),'cape3':b}
    B.add(Vv,F,CLOAK,w,uv=np.stack([uv[:,0]*290,h],1),name='cloak',lw=1.25,tb=np.tile(np.repeat([.06,.24],1),len(Vv)//2) if False else np.r_[-.05+ft,.24-ft],hatch=0.,tint=0)
    X=Vv[:n].reshape(nv,nu,3)
    for c in (1,nu-2): hoar(X[14:-2,c],nrm(-fc*.12+lc*(.55 if c>5 else -.55)-UP*1.0),{'cape2':np.linspace(1,0,nv-16),'cape3':np.linspace(0,1,nv-16)},260,13)
    for off in (3,5): hoar(X[-off,3:-3],nrm(-fc*.5+UP),'cape3',230,12);hoar(X[-off,3:-3],nrm(fc*.5+UP),'cape3',230,12)
    for i in range(3,nu-3):
        if L[i]<=L[max(0,i-6):i+7].min(): icicle(X[-1,i]+UP*3,18+rs.random()*34,3.2,'cape3')
    for i,j in ((30,150),(36,165),(44,140),(26,40),(40,60),(46,95),(33,110)): sprig(X[i,j]-fc*2,-fc,'cape2' if i<34 else 'cape3',13)
    # his left edge is what we see from the side: a turned hem
    for c in (0,nu-1): tube(X[4:,c],3.4,CLOAK,{'cape1':1-ss(0,.35,np.linspace(0,1,nv-4)).repeat(1) if False else 0,'cape2':0,'cape3':0} if False else hemw(X[4:,c],8),m=8,name='hem',lw=1.,cap=False)
def hemw(P,m):
    h=np.repeat(P[:,1],m);a=ss(560,470,h);b=ss(430,330,h);return {'torso':1-ss(600,560,h),'cape1':ss(600,560,h)*(1-a),'cape2':a*(1-b),'cape3':b}
def frostbits():
    for p in (-.75,-.3,.1,.42,.8,1.2,1.7,2.3,3.0,3.8,4.6): icicle(coat(p,232,5),14+rs.random()*16,2.9,'pelvis')
    P=np.array([coat(1.95,h,8) for h in np.linspace(350,250,14)]);hoar(P,coat_n(1.95,300)[0],'pelvis',34);P=np.array([coat(-.95,h,8) for h in np.linspace(530,470,10)]);hoar(P,coat_n(-.95,500)[0],'torso',16)
    for p,h in ((1.30,310),(-.62,515),(1.0,480),(3.3,300),(2.8,430)): n=coat_n(p,h)[0];sprig(coat(p,h,7),n,'pelvis' if h<372 else 'torso',12)
def make():
    t=time.time()
    for fn in (body,lamellar,belt,head,arms,lambda:leg('n',62),lambda:leg('f',62),lambda:shoe(J['foot_n'],V(-1,0,.30),'n'),lambda:shoe(J['foot_f'],V(-1,0,.02),'f'),flail,fur,cape,frostbits):
        n0=len(B.P);fn();print(getattr(fn,'__name__','?'),len(B.P)-n0,sum(len(p['F']) for p in B.P[n0:]),round(time.time()-t,1),flush=True)
    M=B.pack();M['J']=J;M['PAR']=PAR;return M
def bake_ao(M,n=int(os.environ.get('AO','28')),dist=130.):
    import trimesh
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    t=trimesh.Trimesh(M['V'],M['F'],process=False);I=RayMeshIntersector(t);g=np.random.default_rng(1);Vv=M['V'];N=M['N'];hit=np.zeros(len(Vv));w=0
    import embreex
    for k in range(n):
        d=nrm(g.normal(size=(len(Vv),3)))+N*1.0;d=nrm(d).astype(np.float32);o=Vv+N*.9
        q=I._scene.run(o.astype(np.float32),d,distances=np.full(len(o),dist,np.float32),query='OCCLUDED') if False else I.intersects_any(o,d)
        hit+=q
    return 1-hit/n
if __name__=='__main__':
    M=make();print('tris',len(M['F']),'verts',len(M['V']))
    t=time.time()
    try: M['ao']=bake_ao(M).astype(np.float32);print('ao',time.time()-t,M['ao'].mean())
    except Exception as e: import traceback;traceback.print_exc();M['ao']=np.ones(len(M['V']),np.float32)
    pickle.dump(M,open('../out/thane.pkl','wb'),-1)
