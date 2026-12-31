"""Armour, cloth and wood as solids, for heroes. Units: the 2D rig's own: x from the pelvis (screen right +), y over the ground, z toward us.
A figure facing right looks along +x; its right side is the near one."""
import numpy as np, os
from solid import *
SKIN,MAIL,LEATH,WOOD,BONE,BLACK=0,8,7,10,14,15
STEEL,IRON,QUILT,LINEN,RED,OAK,BRASS,GLOW,HEMP=17,18,19,20,21,22,23,24,25
UP=V(0,1,0)
def fwd(a): a=np.radians(a); return V(np.cos(a),0,np.sin(a))
def rgt(a): a=np.radians(a); return V(-np.sin(a),0,np.cos(a))
def knots(v,s): v=np.atleast_1d(np.asarray(v,float)); return np.interp(s,np.linspace(0,1,len(v)),v) if len(v)<3 else smooth(v,s)
def smooth(v,s):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(np.linspace(0,1,len(v)),v)(np.clip(s,0,1))
def perp(a,t): a=np.asarray(a,float); return nrm(a-(a@t)*t)
class Fig:
    def __init__(s,bones,seed=1): s.B=Build(bones); s.r=np.random.default_rng(seed); s.st=[]
    def stain(s,p,r,run=0.,k=1.,kind=0): s.st.append([kind,*p,r,run,k,0])
    def add(s,*a,**k): return s.B.add(*a,**k)
    # ---- simple bodies
    def tube(s,path,r,mat,bone,rb=None,m=10,up=(0,0,1),**k):
        sw={q:k.pop(q) for q in ('exp','disp','cap','roll') if q in k}; Vv,F,uv,_,_=sweep(path,r,rb,up=up,m=m,**sw); return s.add(Vv,F,mat,bone,uv=uv,**k)
    def ball(s,c,r,mat,bone,ax=None,nu=12,nv=8,**k):
        r=np.broadcast_to(r,3);T,PH=np.meshgrid(np.linspace(0,np.pi,nv),np.linspace(0,2*np.pi,nu,endpoint=False),indexing='ij');X=np.stack([np.sin(T)*np.cos(PH),np.cos(T),np.sin(T)*np.sin(PH)],-1).reshape(-1,3);ax=np.eye(3) if ax is None else np.asarray(ax);F=orient(X,grid_faces(nv,nu))
        if np.linalg.det(ax)<0:F=F[:,::-1]
        return s.add(np.asarray(c,float)+(X*r)@ax,F,mat,bone,N=nrm(X/r)@ax,uv=(X*r)[:,:2],**k)
    def ring(s,c,ax,ra,rb,r,mat,bone,n=32,m=8,rt=None,ref=None,a0=0,a1=2*np.pi,**k):
        ax=nrm(ax);q=perp(ref if ref is not None else ((0,0,1) if abs(ax[2])<.9 else UP),ax);u=np.cross(q,ax);t=np.linspace(a0,a1,n);P=np.asarray(c,float)+np.outer(np.cos(t)*ra,q)+np.outer(np.sin(t)*rb,u);return s.tube(P,r,mat,bone,rb=rt or r,m=m,up=ax,cap=a1-a0<6.28,**k)
    def sdf(s,fn,lo,hi,h,mat,bone,**k): Vv,F,N=mesh_sdf(fn,lo,hi,h); return s.add(Vv,F,mat,bone,N=N,**k)
    # ---- a sheet with thickness. fn(U,V)->points; out(points)->rough outward direction
    def sheet(s,fn,nu,nv,th,mat,bone,out=None,closed=False,uvs=(1,1),**k):
        u=np.linspace(0,1,nu,endpoint=not closed);v=np.linspace(0,1,nv);UU,VV=np.meshgrid(u,v,indexing='xy');X=fn(UU,VV).reshape(-1,3);F=grid_faces(nv,nu,closed);N=tri_normals(X,F)
        if (N*(out(X) if callable(out) else out)).sum()<0: F=F[:,::-1];N=-N
        n=len(X);Y=X-N*th;e=[]
        def rim(a,b): e.extend([[a,b,b+n],[a,b+n,a+n]])
        fl=(F[0,0]==grid_faces(nv,nu,closed)[0,0]) and (F[0]==grid_faces(nv,nu,closed)[0]).all()
        for j in range(nu if closed else nu-1):
            a,b=j,(j+1)%nu; rim(*((b,a) if fl else (a,b))); a+= (nv-1)*nu;b+=(nv-1)*nu; rim(*((a,b) if fl else (b,a)))
        if not closed:
            for i in range(nv-1): a,b=i*nu,(i+1)*nu; rim(*((a,b) if fl else (b,a))); a+=nu-1;b+=nu-1; rim(*((b,a) if fl else (a,b)))
        uv=np.tile(np.stack([UU.ravel()*uvs[0],VV.ravel()*uvs[1]],1),(2,1))
        rimV=np.vstack([X,Y]);NN=np.vstack([N,-N]);Vv=np.vstack([rimV]);tb=k.pop('tb',0);tb=np.r_[np.broadcast_to(tb,n),np.broadcast_to(tb,n)-.25]
        s.add(Vv,np.vstack([F,F[:,::-1]+n,np.array(e)]),mat,bone if isinstance(bone,str) else {b:np.tile(np.broadcast_to(w,n),2) for b,w in bone.items()},N=NN,uv=uv,tb=tb,**k)
        return X.reshape(nv,nu,3),N.reshape(nv,nu,3)
class Limb:
    """a limb as a surface: s along it, phi round it from its front toward the side that is given"""
    def __init__(s,a,b,front,side,rf,rs,rb=None,keel=0,kw=.22,path=None,ex=2.):
        s.a=np.asarray(a,float);s.b=np.asarray(b,float);s.T=nrm(s.b-s.a);s.L=np.linalg.norm(s.b-s.a);s.F=perp(front,s.T);S=np.cross(s.T,s.F);s.S=S if S@np.asarray(side,float)>0 else -S;s.rf,s.rs,s.rb,s.keel,s.kw,s.ex=rf,rs,rb if rb is not None else rf,keel,kw,ex
    def c(s,t): t=np.asarray(t,float);return s.a+t[...,None]*(s.b-s.a)
    def pt(s,t,ph,off=0.):
        t,ph=np.broadcast_arrays(np.asarray(t,float),np.asarray(ph,float));c,q=np.cos(ph),np.sin(ph);c2=np.sign(c)*np.abs(c)**(2/s.ex);q2=np.sign(q)*np.abs(q)**(2/s.ex)
        rf=np.where(c>=0,knots(s.rf,t),knots(s.rb,t))+off+s.keel*np.exp(-np.abs(ph)/s.kw);return s.c(t)+s.F*(c2*rf)[...,None]+s.S*(q2*(knots(s.rs,t)+off))[...,None]
    def nor(s,t,ph,off=0.):
        e=.02;d=s.pt(t,ph+e,off)-s.pt(t,ph-e,off);m=s.pt(t+e,ph,off)-s.pt(t-e,ph,off);n=nrm(np.cross(d,m));return n if n@(s.pt(t,ph,off)-s.c(t))>0 else -n
    def ax(s,t,ph,off=0.): n=s.nor(t,ph,off);m=perp(s.T,n);return np.stack([np.cross(n,m),m,n])
def plate(G,L,s0,s1,p0,p1,off,bone,mat=STEEL,th=3.,nu=56,nv=22,prof=None,cut0=None,cut1=None,roll0=0,roll1=0,rolls=0,dents=(),lw=1.,**k):
    """a steel plate on a limb: from s0 to s1 along it and p0 to p1 round it. prof(v) lifts it, cut0/cut1(u) move its ends, roll: a turned edge's thickness"""
    def fn(U,V_):
        a=s0+(cut0(U) if cut0 else 0);b=s1+(cut1(U) if cut1 else 0);t=a+(b-a)*V_;ph=p0+(p1-p0)*U;o=off+(prof(V_) if prof else 0)
        for (du,dv,r,d) in dents: o=o-d*np.exp(-(((U-du)/r)**2+((V_-dv)/(r*1.2))**2))
        return L.pt(t,ph,o)
    X,N=G.sheet(fn,nu,nv,th,mat,bone,out=lambda P:P-L.c(np.clip(((P-L.a)@L.T)/L.L,-5,5)),uvs=(abs(p1-p0)*float(np.mean(knots(L.rs,np.array([.5])))),abs(s1-s0)*L.L),lw=lw,**k)
    for r,row in ((roll0,X[0]),(roll1,X[-1])):
        if r: G.tube(row,r,mat,bone,m=8,lw=lw*.8,name='roll',tb=.06)
    if rolls:
        for c in (X[:,0],X[:,-1]): G.tube(c,rolls,mat,bone,m=8,lw=lw*.8,name='roll',tb=.05)
    return X,N
def rivet(G,L,t,ph,off,bone,r=2.6,mat=STEEL): G.ball(L.pt(t,ph,off),(r,r,r*.62),mat,bone,ax=L.ax(t,ph,off),lw=.55,name='rivet',tb=.05)
def buckle(G,c,ax,bone,w=8,h=9,mat=BRASS):
    """ax rows: along the strap, across it, out"""
    x,y,z=ax;P=[c+x*a*w+y*b*h+z*2 for a,b in ((-1,-1),(1,-1),(1,1),(-1,1),(-1,-1))];Q=np.vstack([lerp(P[i],P[i+1],np.linspace(0,1,6,endpoint=False)[:,None]) for i in range(4)]+[P[0][None]]);G.tube(Q,1.7,mat,bone,m=6,up=z,lw=.7,name='buckle');G.tube(np.array([c-x*w+z*2.6,c+x*w*.9+z*3.4]),1.2,mat,bone,m=6,up=z,lw=.5,name='buckle')
def strap(G,L,t,p0,p1,off,bone,w=6.,tilt=0.,buck=None,mat=LEATH,th=2.):
    n=40;ph=np.linspace(p0,p1,n);tt=t+tilt*np.linspace(-.5,.5,n);oa=np.broadcast_to(np.asarray(off,float),n);P=L.pt(tt,ph,oa+1.2);G.tube(P,w*.5+1,mat,bone,rb=th,m=12,up=L.pt(tt,ph,oa+5)-P,exp=5,lw=.85,name='strap',tb=.02)
    for q in (.075,.925): i=q*(n-1);j=int(i);G.ball(P[j]+L.ax(tt[j],ph[j],oa[j])[2]*(th+.5),(2.2,2.2,1.4),BRASS,bone,ax=L.ax(tt[j],ph[j],oa[j]),lw=.5,name='rivet',tb=.04)   # riveted to the plate, or it ends on nothing (ends.py)
    if buck is not None: a=L.ax(t,buck,off);buckle(G,L.pt(np.array(t+tilt*((buck-p0)/(p1-p0)-.5)),buck,off+3.),a,bone,w*.75,w*.85)
def knee(G,k,dA,dB,front,side,r,bones,wing=True,sc=1.,lames=2,keel=5,mat=STEEL,wrap=0.):
    """a joint's plate: a cop that sits on the bend and looks where the joint points, lames over and under it, a wing on the outside.
    dA, dB: the directions of the two bones away from the joint"""
    dA,dB=nrm(dA),nrm(dB);f=nrm(front);S=np.asarray(side,float);H=30*sc
    ax=nrm(dB-dA);f=perp(f,ax);sd=np.cross(ax,f);sd=sd if sd@S>0 else -sd
    def cen(t): t=np.asarray(t,float);w=ss(-.35,.35,t);return k+(dA*(-t*H)[...,None])*(1-w)[...,None]+(dB*(t*H)[...,None])*w[...,None]
    def surf(t,ph,o): 
        dome=np.sqrt(np.clip(1-(t/1.16)**2,0,1));rf=r*.72+r*.56*dome+keel*np.exp(-np.abs(ph)/.20)*(.3+.7*dome);rs=r*.92+r*.17*dome;return cen(t)+f*(np.cos(ph)*(rf+o))[...,None]+sd*(np.sin(ph)*(rs+o))[...,None]
    out=lambda P:P-cen(np.clip((P-k)@ax/H,-2,2))
    def lame(t0,t1,o,p,bone,nm='lame'): 
        X,_=G.sheet(lambda U,V_:surf(t0+(t1-t0)*V_+.10*np.sign(t1)*(np.abs(U-.5)*2)**2*0,(U*2-1)*p,o),46,9,2.4,mat,bone,out=out,lw=.95,name=nm,uvs=(80,20));return X
    b={bones[0]:.5,bones[1]:.5}
    for i in range(lames,0,-1):
        o=-1.-i*1.6;lame(-.72-i*.34,-.40-i*.30,o,1.62+wrap-.04*i,bones[0]);lame(.72+i*.34,.40+i*.30,o,1.62+wrap-.04*i,bones[1])
        for q in (-1.35,1.35): 
            for t,bb in ((-.86-i*.30,bones[0]),(.86+i*.30,bones[1])): p=surf(np.array(t),np.array(q),o+1.5);G.ball(p,(2.2,2.2,2.2),mat,bb,lw=.5,name='rivet')
    X=lame(-.92,.92,2.2,1.70+wrap,b,'cop')
    for row in (X[0],X[-1]): G.tube(row,np.interp(np.linspace(0,1,len(row)),[0,.12,.88,1],[.4,2,2,.4]),mat,b,m=8,lw=.75,name='roll',tb=.06)
    if wing:
        c=k+sd*(r*1.10+3)+f*r*.34;W=r*.92
        def wf(U,V_):
            a=U*2*np.pi;R=W*(.80+.17*np.cos(2*a)+.10*np.cos(a+np.pi));R=R*(1-.22*np.exp(-((np.abs(a-np.pi))/.30)**2));q=V_*R;z=8*(1-V_**2)-3.5*V_**6*0+2.6*np.exp(-((np.sin(a)*V_)/.13)**2)*(1-V_)*1.0+5.*V_**2*ss(.0,.9,-np.cos(a));return c+f*(np.cos(a)*q)[...,None]*1.0-ax*(np.sin(a)*q)[...,None]+sd*z[...,None]
        X,_=G.sheet(wf,64,10,2.4,mat,b,out=sd,closed=True,lw=1.05,name='wing',uvs=(120,30));G.tube(np.vstack([X[-1],X[-1][:1]]),1.9,mat,b,m=8,lw=.8,name='roll',tb=.06)
        G.ball(c+sd*11.2,(6.2,6.2,4.2),mat,b,ax=np.stack([f,ax,sd]),nu=28,nv=14,lw=.85,name='boss',tb=.05,grp=777)
        for a in (.0,2.35,-2.35): q=c+f*np.cos(a)*W*.52-ax*np.sin(a)*W*.52+sd*6.2;G.ball(q,(2.2,2.2,1.6),BRASS,b,ax=np.stack([f,ax,sd]),lw=.5,name='rivet')
    return surf
def sabaton(G,A,yaw,bone,shin,sc=1.,seed=0,near=True):
    d=fwd(yaw);s=rgt(yaw);g=V(A[0],0,A[2]);xs=np.array([-36,-26,-10,10,30,55,80,98,112.])*sc;ht=np.array([14,34,50,50,39,29,21,14,5.])*sc;hw=np.array([11,18,23,25,27,30,26,17,4.])*sc
    from scipy.interpolate import PchipInterpolator as PI
    Hh,Wd=PI(xs,ht),PI(xs,hw)
    def surf(x,ps,o=0.): return g+d*x[...,None]+UP*(4+np.sin(ps)**.9*(Hh(x)+o))[...,None]+s*(np.sign(np.cos(ps))*np.abs(np.cos(ps))**.8*(Wd(x)+o))[...,None]
    out=lambda P:P-(g+UP*8+d*((P-g)@d)[:,None])
    # the leather shoe in it, and its sole
    G.sheet(lambda U,V_:surf(xs[0]+(xs[-1]-xs[0])*V_,U*np.pi,-3.),30,40,2,LEATH,bone,out=out,name='shoe',lw=1.,tb=-.2)
    t=np.linspace(0,1,60);X=np.linspace(xs[0]-2,xs[-1]+1,60);P=np.array([g+d*x+UP*3.4 for x in X]);G.tube(P,Wd(np.clip(X,xs[0],xs[-1]))+2.5,LEATH,bone,rb=4.2,up=UP,m=16,exp=5,name='sole',tb=-.28,lw=1.1)
    # heel, then the lames from the ankle to the toe, each over the next one down
    st=[-38,-6]; G.sheet(lambda U,V_:surf(sc*(st[0]+2+(st[1]-st[0])*V_),U*np.pi*1.0,0.6),40,12,2.4,STEEL,bone,out=out,name='heel',lw=1.,uvs=(90,30))
    ed=[108,86,69,53,37,21,4,-12]
    for i in range(7):
        x1,x0=ed[i]*sc,(ed[i+1]-5)*sc
        o=lambda U,V_,i=i:1.2+i*.95+1.8*V_
        def fn(U,V_,x0=x0,x1=x1,o=o): ps=np.pi*(.02+.96*U);bow=9*sc*(1-np.sin(ps));return surf(np.clip(x0+(x1-x0)*V_-bow*(1 if x1<100*sc else .2),xs[0],xs[-1]-1),ps,o(U,V_))
        X_,_=G.sheet(fn,44,9,2.2,STEEL,bone,out=out,name='lame',lw=1.,uvs=(80,18))
        G.tube(X_[-1],1.25,STEEL,bone,m=6,lw=.45,name='roll',tb=.08)
        q=X_[4,3 if near else 40];G.ball(q,2.,BRASS,bone,lw=.45,name='rivet')
    G.ball(g+d*(xs[-1]-7*sc)+UP*8,(13*sc,7*sc,9*sc),STEEL,bone,ax=np.stack([d,UP,s]),name='toe',lw=1.)
def whose(bone,a,w,b):
    """is it the hand of its arm? a: along the haft toward the thumb, w: from the haft to the wrist, b: out of the back of the hand. (a x w).b is above 0 for a right hand, below for a left; `_n` is always
    his right, `_f` his left (Cole, 2026-12-31: "He has 2 right hands")"""
    s={'_n':1,'_f':-1}.get(bone[-2:],0);q=float(np.cross(a,w)@b)
    if s*q<0: raise ValueError(f"{bone}: this is a {'right' if q>0 else 'left'} hand on his {'right' if s>0 else 'left'} arm. With the thumb that way along the haft and the back of the hand where you want it, the wrist lies on the wrong side of the haft: move the wrist across, turn the back round, or point the thumb the other way")
def fist(G,O,a,wr,back,bone,rh,sc=1.,mat=STEEL):
    """a gauntlet shut on a haft. a: along the haft toward the thumb and first finger; wr: the wrist; back: out of the hand's back (a wish: which of the two it can be follows from the arm, see whose())"""
    O=np.asarray(O,float);a=nrm(a);w=perp(np.asarray(wr,float)-O,a);b=perp(perp(back,a),w);whose(bone,a,w,b);P=lambda x,y,z:O+(a*x+w*y+b*z)*sc;R=7.4;q=rh/sc;sp=14.2
    # glove leather filling the palm
    ax=np.stack([a,w,b]);G.sdf(lambda p:smin(sd_box(p,P(0,15,q+3),ax,(25*sc,18*sc,7*sc),7*sc),sd_cap(p,P(0,26,0),lerp(P(0,26,2),np.asarray(wr,float),.9),15*sc,14*sc),6),O-60*sc,O+60*sc+0*sc,2.2,LEATH,bone,name='glove',lw=.9,tb=-.15)
    for i in range(4):
        x=(1.5-i)*sp;k=[.97,1.05,1.,.88][i];ch=[P(x,1,q+12.5),P(x,-(q+7.5)*k,q+3.),P(x*.98,-(q+5.)*k,-(q+3.5)),P(x*.96,2,-(q+8)),P(x*.95,11,-(q+5))]
        G.tube(spline(np.array(ch),26),R*.86*sc*k,LEATH,bone,m=12,up=a,name='finger',lw=.7,tb=-.12)
        for j in range(3): # a plate on every joint of the finger, overlapping toward the tip
            p0,p1=ch[j],ch[j+1];m0=lerp(p0,p1,-.10);m1=lerp(p0,p1,.98);dd=nrm(p1-p0);o=perp(lerp(p0,p1,.5)-P(x,0,0),dd);n=9
            def fn(U,V_,m0=m0,m1=m1,o=o,dd=dd,k=k): an=(U-.5)*np.pi*1.05;rr=(R+3.6+1.3*np.exp(-((V_-.08)/.16)**2)-1.2*V_)*sc*k;return m0+(m1-m0)*V_[...,None]+(o*np.cos(an)[...,None]+a*(.60*np.sin(an))[...,None])*rr[...,None]
            X,_=G.sheet(fn,18,n,1.6*sc,mat,bone,out=o,name='fplate',lw=1.05,uvs=(18,16),tint=.16)
        tp=ch[2];td=nrm(ch[3]-ch[2]);G.ball(tp+td*2*sc,(6.6*sc*k,7.6*sc,7.6*sc),mat,bone,ax=np.stack([a,td,np.cross(a,td)]),name='tip',lw=.95,tb=-.04)
        kn=P(x,-1.5,q+16.5-14*(1-min(k,1)));G.ball(kn,(6.3*sc*k,5.6*sc,5.4*sc),mat,bone,ax=ax,name='gadling',lw=.8,tb=.05)
    # thumb: it closes the C from the other side of the haft and lies over the fingertips, so whoever sees the back of the hand never sees it (Cole, 2026-12-30: a thumb laid over the haft on
    # the fingers' side is no grip a hand can hold)
    th=[P(14,25,-1),P(20,15,-(q+7)),P(15,1,-(q+13)),P(5,-8,-(q+15))];G.tube(spline(np.array(th),18),[9.2*sc,8.6*sc,8.*sc,7.2*sc],mat,bone,m=12,up=a,name='thumb',lw=.9,tb=-.10)
    # the back of the hand: one domed plate from the knuckles to the wrist, a raised line for each tendon
    def bk(U,V_):
        x=(U-.5)*2;wd=lerp(31.5,25,V_)*1.0;y=5.5+33.5*V_;z=q+16.5+7.5*np.cos(x*1.2)-1.5*V_+3.2*np.sin(V_*np.pi)*np.cos(x*1.3)+1.3*np.cos(x*wd/sp*2*np.pi+np.pi)*(1-V_)**1.2-17*np.abs(x)**5;return P(0,0,0)+(a*(x*wd)[...,None]+w*y[...,None]+b*z[...,None])*sc
    X,_=G.sheet(bk,40,16,2.2*sc,mat,bone,out=b,name='metacarpal',lw=1.05,uvs=(60,34));G.tube(X[0],1.5*sc,mat,bone,m=6,lw=.6,name='roll',tb=.06)
    return P
def cuff(G,L,s0,s1,off0,off1,bone,mat=STEEL): # bone: the forearm's, never the hand's, or it swings off the arm when a wrist turns
    X,_=plate(G,L,s0,s1,-np.pi*.98,np.pi*.98,off0,bone,mat,prof=lambda v:(off1-off0)*v**1.6,nu=60,nv=16,roll1=2.0,name='cuff',lw=1.05);return X

def face(G,p,d,what='belt'):
    """where the outer face of the last piece so named lies at p, looked at along -d: the point of its middle, its upper and its lower edge"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    q=[q for q in G.B.P if q['name']==what][-1];I=RayMeshIntersector(trimesh.Trimesh(q['V'],q['F'],process=False));d=nrm(np.asarray(d,float)*V(1,0,1));o=V(*p)+UP*np.linspace(-30,30,241)[:,None]+d*60;loc,ray,_=I.intersects_location(o,np.broadcast_to(-d,o.shape),multiple_hits=False);z=(loc-V(*p))@d;ok=z>z.max()-14;m=loc[ok];return m[np.argmin(np.abs(m[:,1]-(m[:,1].max()+m[:,1].min())/2))],m[:,1].max(),m[:,1].min()
def over(G,p,d,lead,w,bone,rb=1.3,what='belt',mat=LEATH,name='loop',plumb=True,n=30,**k):
    """what hangs from a belt goes round it: lead is the way up from the thing carried; from there on over the belt's face, round its top edge and down behind, where the belt hides it. p: about where on the belt, d: outward there. The belt (the last piece named so) must be built already, and is looked for, not guessed. Cole and the reviewer, 2026-12-30: three straps on nothing, hook ends showing"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    q=[q for q in G.B.P if q['name']==what][-1];I=RayMeshIntersector(trimesh.Trimesh(q['V'],q['F'],process=False));d=nrm(np.asarray(d,float)*V(1,0,1));hs=np.linspace(-30,30,241);p=V(*p);e=np.cross(UP,d);lead=np.asarray(lead,float)
    for _ in range(3 if plumb and abs(e[0])>.35 else 0): # hung plumb: on the belt it stands straight above what it carries, as we see it
        o=p+d*60+UP*hs[:,None];loc,ray,_=I.intersects_location(o,np.broadcast_to(-d,o.shape),multiple_hits=False);p=p+e*(lead[-1][0]-np.median(loc[:,0]))/e[0]
    o=p+UP*hs[:,None]+d*60
    loc,ray,_=I.intersects_location(o,np.broadcast_to(-d,o.shape),multiple_hits=False);assert len(ray)>8,('no',what,'where a strap should go over it',name,p)
    z=np.full(241,np.nan);z[ray]=(loc-o[ray])@d+60;ok=np.isfinite(z)&(z>np.nanmax(z)-14);top,bot=hs[ok].max(),hs[ok].min();H=top-bot;zm=np.nanmax(np.where(ok,z,np.nan))
    f=lambda y,out:p+UP*y+d*(np.interp(y,hs[ok],z[ok])+out);t=rb+.5
    Q=np.vstack([lead,[f(bot+.12*H,t),f(bot+.5*H,t),f(top-.16*H,t),p+UP*(top+rb*.4)+d*(zm+.3),p+UP*(top+rb+.5)+d*(zm-3.),p+UP*(top-1.)+d*(zm-6.4),p+UP*(top-.5*H)+d*(zm-7.2)]])
    G.tube(spline(Q,n),w,mat,bone,rb=rb,up=d,name=name,**k)
def wrap(G,L,t,ph,bone,lift=2.,skip=(),smooth_=5,reach=140.,width=0.):
    """where a band tied round a limb really lies: over whatever is already worn there (plates, straps, buckles), found by looking inward from outside.
    A band drawn at a guessed distance cuts into the plate (Cole, 2026-12-30: the Last Bastion's shin). t, ph: along and round, arrays; returns points"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    V_=[];F=[];o=0;i=G.B.bn.index(bone)
    for p in G.B.P:
        if p['name'] in skip or p['W'][:,i].mean()<.4: continue
        V_.append(p['V']);F.append(p['F']+o);o+=len(p['V'])
    I=RayMeshIntersector(trimesh.Trimesh(np.vstack(V_),np.vstack(F),process=False));t,ph=np.broadcast_arrays(np.asarray(t,float),np.asarray(ph,float));c=L.c(t);d=nrm(L.pt(t,ph)-c);q=c+d*reach
    r=np.linalg.norm(L.pt(t,ph)-c,axis=-1)
    for e in ((0.,) if not width else (0.,-width*.42,width*.42)): # a broad band must clear what lies under its edges too
        c_=c+L.T*e;loc,ray,_=I.intersects_location(c_+d*reach,-d,multiple_hits=False);r[ray]=np.maximum(r[ray],np.linalg.norm(loc-c_[ray],axis=1))
    # cloth pulled tight spans the hollows between two high places: never under what is there, and smooth
    n=len(r);k=np.arange(-smooth_*2,smooth_*2+1);w=np.exp(-(k/smooth_)**2);R=r.copy()
    for _ in range(3): R=np.maximum(r,np.array([(R[(j+k)%n]*w).sum()/w.sum() for j in range(n)]))
    return c+d*(R+lift)[...,None],R

def rope(G,path,r,bone,mat=HEMP,pitch=None,strands=3,lw=.7,closed=False,**k):
    """laid rope: strands that turn round each other. path is made even in steps first"""
    P=np.asarray(path,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];pitch=pitch or r*7.;n=max(int(d[-1]/(r*.55)),12);t=np.linspace(0,d[-1],n);P=np.stack([np.interp(t,d,P[:,i]) for i in range(3)],1)
    if closed: pitch=d[-1]/max(round(d[-1]/pitch),1)
    T=nrm(np.gradient(P,axis=0));u=perp_rows(T);v=np.cross(T,u);k.setdefault('name','rope')
    for i in range(strands):
        a=2*np.pi*(t/pitch+i/strands);G.tube(P+(u*np.cos(a)[:,None]+v*np.sin(a)[:,None])*r*.50,r*.60,mat,bone,m=8,lw=lw,cap=not closed,**k)
def perp_rows(T):
    """for each direction a steady normal, carried along the path so that it does not jump"""
    u=np.zeros_like(T);a=perp(V(0,1,0) if abs(T[0][1])<.9 else V(1,0,0),T[0])
    for i,t in enumerate(T): a=nrm(a-(a@t)*t);u[i]=a
    return u
def spiral(G,L,t0,t1,turns,bone,w,mat=LINEN,start=-np.pi/2,lift=.9,rb=1.3,wob=.012,skip=('knot','tail','loose end'),seed=0,tilt=0.,cross=0,xtilt=None,tight=1.,**k):
    """tilt: how much higher (share of the limb) a turn lies on the side of L.X than on the other; cross: the last so many turns run the other way over the rest.
    a bandage wound round a limb in one piece from t0 to t1: every turn lies half over the one before, its ends tucked under on the far side"""
    n=80;r=np.random.default_rng(seed)
    for i in range(int(np.ceil(turns))):
        ph=np.linspace(0,2*np.pi,n);f=(i+ph/(2*np.pi))/turns;t=t0+(t1-t0)*f+wob*np.sin(ph*2+i*1.3+seed)+.35*(t1-t0)/turns*np.sin(ph+.4)*(.6+.4*(i%2))+tilt*np.cos(ph+start);t=np.where(i>=np.ceil(turns)-cross,t0+(t1-t0)*(.28+.44*(i-np.ceil(turns)+cross+.5)/max(cross,1))-(tilt if xtilt is None else xtilt)*np.cos(ph+start),t);
        # the cloth itself: seven lines across it, each lying on what is under that very line, so its lower edge hugs the limb instead of standing off like a hoop
        wd=w*.5*(1+.07*np.sin(ph*3+i*2))*(np.interp(ph,[0,1.6],[.3,1]) if i==0 else np.interp(ph,[4.4,6.28],[1,.3]) if i==int(np.ceil(turns))-1 else 1)
        E_=np.linspace(-1,1,7);R=[];C=[];D_=None
        for e in E_:
            te=t+e*wd/L.L;P,_=wrap(G,L,te,ph+start,bone,lift=lift,skip=skip,reach=170.);c=L.c(te);C.append(c);R.append(np.linalg.norm(P-c,axis=1));D_=nrm(P-c)
        R=np.array(R);R=np.maximum(R,np.array([np.mean(R[max(j-1,0):j+2],0) for j in range(7)]));R+=rb*(1-np.abs(E_)**4)[:,None]*.6;R[:2]-=np.array([4.,1.4])[:,None]*tight*(1. if i==0 else .6 if i>=np.ceil(turns)-cross else 0.);   # the topmost edges are drawn in tight: standing off they open like a collar
        X=np.array(C)+D_[None]*R[...,None]
        G.sheet(lambda U,V_,X=X:X,n,7,rb*1.7,mat,bone,out=lambda p:p-L.c(((p-L.a)@L.T)/L.L),name='bandage',uvs=(2*np.pi*35,w),lw=.95,tint=.13,**k)
