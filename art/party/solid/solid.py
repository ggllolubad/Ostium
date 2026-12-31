"""Solids for figures: every part a mesh with its own number, stuff, ink weight and bones."""
import numpy as np
from skimage import measure
rng=np.random.default_rng(904)
def nrm(a): a=np.asarray(a,float); return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def V(*a): return np.array(a,float)
def lerp(a,b,t): return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def spline(P,n=60,closed=False):
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float)
    if closed: P=np.vstack([P,P[:1]])
    t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5+1e-6)]
    if len(P)==2: return lerp(P[0],P[1],np.linspace(0,1,n)[:,None])
    c=CubicSpline(t,P,bc_type='periodic' if closed else 'natural'); return c(np.linspace(0,t[-1],n))
def tri_normals(Vv,F):
    n=np.cross(Vv[F[:,1]]-Vv[F[:,0]],Vv[F[:,2]]-Vv[F[:,0]]); N=np.zeros_like(Vv)
    for k in range(3): np.add.at(N,F[:,k],n)
    return nrm(N)
def autosmooth(Vv,F,ang=40):
    """normals that break at sharp edges: corners split. returns V,F,N,index of the old vertex"""
    fn=np.cross(Vv[F[:,1]]-Vv[F[:,0]],Vv[F[:,2]]-Vv[F[:,0]]); A=np.linalg.norm(fn,axis=1); fu=fn/np.maximum(A[:,None],1e-9)
    ct=np.cos(np.radians(ang)); inc=[[] for _ in range(len(Vv))]
    for i,t in enumerate(F):
        for v in t: inc[v].append(i)
    nV=[];nN=[];old=[];nF=F.copy(); 
    for v,l in enumerate(inc):
        done={}
        for i in l:
            n=sum((fn[j] for j in l if fu[j]@fu[i]>ct),np.zeros(3)); n=n/max(np.linalg.norm(n),1e-9); k=tuple(np.round(n,3))
            if k not in done: done[k]=len(nV); nV.append(Vv[v]); nN.append(n); old.append(v)
            for c in range(3):
                if F[i,c]==v: nF[i,c]=done[k]
    return np.array(nV),nF,np.array(nN),np.array(old)
class Build:
    def __init__(s,bones): s.bn=list(bones); s.P=[]; s.nv=0
    def add(s,Vv,F,mat,bone,N=None,uv=None,tb=0,wr=0,tint=.10,hatch=0.,lw=1.,grp=0,rnd=None,name='',depth=0):
        Vv=np.asarray(Vv,float);F=np.asarray(F,int); n=len(Vv)
        if N is None: N=tri_normals(Vv,F)
        if uv is None: uv=np.stack([Vv[:,0]+Vv[:,2],Vv[:,1]],1)
        W=np.zeros((n,len(s.bn)),np.float32)
        if isinstance(bone,str): W[:,s.bn.index(bone)]=1
        else:
            for b,w in bone.items(): W[:,s.bn.index(b)]+=np.broadcast_to(w,n)
            W/=np.maximum(W.sum(1,keepdims=True),1e-6)
        s.P.append(dict(V=Vv,F=F,N=N,uv=np.asarray(uv,float),W=W,mat=mat,tb=np.broadcast_to(tb,n).astype(float),wr=np.broadcast_to(wr,n).astype(float),tint=tint,hatch=hatch,lw=lw,grp=grp,rnd=rng.random() if rnd is None else rnd,name=name)); return s.P[-1]
    def pack(s):
        o=0;Vs=[];Fs=[];Ns=[];uv=[];W=[];tb=[];wr=[];ob=[];mt=[];OB=[];LW=[];G=[];nm=[]
        for i,p in enumerate(s.P):
            Vs.append(p['V']);Fs.append(p['F']+o);Ns.append(p['N']);uv.append(p['uv']);W.append(p['W']);tb.append(p['tb']);wr.append(p['wr']);o+=len(p['V'])
            ob.append(np.full(len(p['F']),i));mt.append(np.full(len(p['F']),p['mat'])); OB.append([p['rnd'],p['tint'],p['hatch'],p.get('plain',0)]);LW.append(p['lw']);G.append(p['grp'] if p['grp'] else 100000+i);nm.append(p['name'])
        return dict(V=np.vstack(Vs).astype(np.float32),F=np.vstack(Fs).astype(np.int32),N=np.vstack(Ns).astype(np.float32),uv=np.vstack(uv).astype(np.float32),W=np.vstack(W),tb=np.concatenate(tb).astype(np.float32),wr=np.concatenate(wr).astype(np.float32),obj=np.concatenate(ob).astype(np.int32),mat=np.concatenate(mt).astype(np.int32),OB=np.array(OB,np.float32),LW=np.array(LW,np.float32),G=np.array(G,np.int32),name=np.array(nm),bones=np.array(s.bn))
def grid_faces(n,m,wrap=True):
    F=[]
    for i in range(n-1):
        for j in range(m if wrap else m-1):
            a=i*m+j;b=i*m+(j+1)%m;c=(i+1)*m+j;d=(i+1)*m+(j+1)%m;F+=[[a,b,d],[a,d,c]]
    return np.array(F)
def frames(P,up):
    T=nrm(np.gradient(P,axis=0)); up=np.broadcast_to(np.asarray(up,float),P.shape); S=nrm(np.cross(T,up)); U=np.cross(S,T); return T,S,U
def sweep(path,ra,rb=None,up=(0,0,1),m=20,n=None,exp=2.,disp=None,cap=True,ph=0,roll=None):
    """a body along a path: ra across (side), rb along up. exp 2 round, more squarer. disp(s,phi)-> added radius. returns V,F,uv,s,phi"""
    P=np.asarray(path,float); n=len(P); s=np.linspace(0,1,n); ra=np.interp(s,np.linspace(0,1,len(np.atleast_1d(ra))),np.atleast_1d(ra)); rb=ra if rb is None else np.interp(s,np.linspace(0,1,len(np.atleast_1d(rb))),np.atleast_1d(rb))
    T,S,U=frames(P,up); 
    if roll is not None: c,q=np.cos(roll)[:,None],np.sin(roll)[:,None]; S,U=S*c+U*q,U*c-S*q
    ph=np.linspace(0,2*np.pi,m,endpoint=False)+ph; c,q=np.cos(ph),np.sin(ph); cx=np.sign(c)*np.abs(c)**(2/exp); sx=np.sign(q)*np.abs(q)**(2/exp)
    SS,PH=np.meshgrid(s,ph,indexing='ij'); D=0 if disp is None else disp(SS,PH)
    k=np.ones_like(SS)+ (D/np.maximum((ra[:,None]+rb[:,None])/2,1e-6) if disp is not None else 0)
    X=P[:,None]+S[:,None]*(ra[:,None]*cx*k)[...,None]+U[:,None]*(rb[:,None]*sx*k)[...,None]
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; r0=(ra.mean()+rb.mean())/2
    uv=np.stack([PH*r0,np.broadcast_to(L[:,None],SS.shape)],-1).reshape(-1,2); Vv=X.reshape(-1,3); F=grid_faces(n,m); s1=SS.ravel();p1=PH.ravel()
    f=np.cross(Vv[F[:,1]]-Vv[F[:,0]],Vv[F[:,2]]-Vv[F[:,0]]);o=Vv[F].mean(1)-np.repeat(P[:-1]*.5+P[1:]*.5,2*m,0)
    if (f*o).sum()<0: F=F[:,::-1]
    if cap:
        a=len(Vv);Vv=np.vstack([Vv,P[0],P[-1]]);uv=np.vstack([uv,[0,0],[0,L[-1]]]);s1=np.r_[s1,0,1];p1=np.r_[p1,0,0]
        for q,row,t in ((a,0,-T[0]),(a+1,n-1,T[-1])):
            C=np.array([[q,row*m+j,row*m+(j+1)%m] for j in range(m)]);g=np.cross(Vv[C[:,1]]-Vv[C[:,0]],Vv[C[:,2]]-Vv[C[:,0]])
            F=np.vstack([F,C if (g@t).sum()>0 else C[:,::-1]])
    return Vv,F,uv,s1,p1
def orient(Vv,F):
    """outward faces for a closed body"""
    c=Vv[F]; vol=np.einsum('ij,ij->i',c[:,0],np.cross(c[:,1],c[:,2])).sum(); return F if vol>0 else F[:,::-1]
def seam(Vv,F,uv,m,n,per):
    """uv seam fix for wrapped sweeps: faces over the seam get their own column"""
    return Vv,F,uv
def loft(fn,nu,nv,closed_u=False,th=0.):
    """sheet fn(u,v)->xyz (arrays); th>0 gives it a back and rims. returns V,F,(u,v)"""
    u=np.linspace(0,1,nu,endpoint=not closed_u);v=np.linspace(0,1,nv);UU,VV=np.meshgrid(u,v,indexing='xy');X=fn(UU,VV).reshape(-1,3);F=grid_faces(nv,nu,closed_u)
    if th==0: return X,F,np.stack([UU.ravel(),VV.ravel()],1)
    N=tri_normals(X,F);n=len(X);Y=X-N*th;F2=np.vstack([F,F[:,::-1]+n]);e=[]
    def rim(a,b): e.extend([[a,a+n,b+n],[a,b+n,b]])
    rows=[[j,(j+1)%nu] for j in range(nu if closed_u else nu-1)]
    for a,b in rows: rim(b,a); rim((nv-1)*nu+a,(nv-1)*nu+b)
    if not closed_u:
        for i in range(nv-1): rim(i*nu,(i+1)*nu); rim((i+1)*nu+nu-1,i*nu+nu-1)
    return np.vstack([X,Y]),np.vstack([F2,np.array(e)]),np.tile(np.stack([UU.ravel(),VV.ravel()],1),(2,1))
# ---- distance fields
def sd_cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=np.asarray(a,float);b=np.asarray(b,float);d=b-a;t=np.clip(((p-a)@d)/max(d@d,1e-9),0,1);return np.linalg.norm(p-(a+t[...,None]*d),axis=-1)-(ra+(rb-ra)*t)
def sd_ell(p,c,ax,r):
    q=(p-np.asarray(c,float))@np.asarray(ax,float).T/np.asarray(r,float); k=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/np.asarray(r,float),axis=-1); return k*(k-1)/np.maximum(g,1e-6)
def sd_box(p,c,ax,h,rd=0):
    q=np.abs((p-np.asarray(c,float))@np.asarray(ax,float).T)-(np.asarray(h,float)-rd); return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-rd
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def mesh_sdf(fn,lo,hi,h):
    lo=np.asarray(lo,float);hi=np.asarray(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1; ax=[lo[i]+h*np.arange(n[i]) for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1);D=fn(G.reshape(-1,3)).reshape(n)
    Vv,F,_,_=measure.marching_cubes(D,0.,spacing=(h,)*3);Vv=Vv+lo; e=.35*h; N=np.stack([fn(Vv+V(e,0,0))-fn(Vv-V(e,0,0)),fn(Vv+V(0,e,0))-fn(Vv-V(0,e,0)),fn(Vv+V(0,0,e))-fn(Vv-V(0,0,e))],1);N=nrm(N)
    f=np.cross(Vv[F[:,1]]-Vv[F[:,0]],Vv[F[:,2]]-Vv[F[:,0]]); 
    if (f*N[F[:,0]]).sum()<0: F=F[:,::-1]
    return Vv,F,N
def plate(w,h,t,bulge=1.2,r=2.):
    """a lamella: x across, y down (0 at the top), z out; rounded foot, chamfered rim, a little bulged"""
    o=[(-w/2,0),(w/2,0),(w/2,-h+r*1.2),(w/2-r,-h),(-w/2+r,-h),(-w/2,-h+r*1.2)]; o=np.array(o); c=V(0,-h/2); inn=np.array([[p[0]-np.sign(p[0])*1.1,p[1]+(-1.0 if p[1]>-1 else 1.1 if p[1]<-h+.1 else .2)] for p in o]); n=len(o)
    mid=np.array([[0,-1.0,t+bulge],[0,-h+1.1,t+bulge]]); Vv=np.vstack([np.c_[o,np.zeros(n)],np.c_[o,np.full(n,t*.5)],np.c_[inn,np.full(n,t)],mid]);F=[]
    for j in range(n):
        k=(j+1)%n
        for a in (0,1): F+=[[a*n+j,(a+1)*n+k,a*n+k],[a*n+j,(a+1)*n+j,(a+1)*n+k]]
    a=2*n;T,Bm=3*n,3*n+1; F+=[[a+1,T,a+0]][:0]
    F+=[[a+0,Bm,T],[a+5,Bm,a+0],[a+4,Bm,a+5],[a+4,a+3,Bm],[a+1,T,Bm],[a+1,Bm,a+2],[a+2,Bm,a+3],[a+0,T,a+1]]
    F=np.array(F); f=np.cross(Vv[F[:,1]]-Vv[F[:,0]],Vv[F[:,2]]-Vv[F[:,0]]);cen=Vv[F].mean(1)-V(0,-h/2,t*.3);F=np.where((f*cen).sum(1)[:,None]<0,F[:,::-1],F); return Vv,F
