"""Rough things as solids, for any figure: fur in locks, chain, twisted rope, forged thorns and spikes, rime and icicles, and where a thing lies on what is
already worn. Made with the Thornguard and the Ironwarden (2026-12-30).
  lie       points pressed on whatever is already built (from outside, along a direction): chains, cords, bands
  fur       hair on any surface fn(u,v), in broad overlapping clumps that part only at their ends (`clumps`) or in single tufts (`locks`)
  chain     welded links, each turned through the next, along a path
  laid      a cord of three strands, even steps, may taper and fray (parts.rope: the plain one)
  spike     a forged square spike with a collar; briar: two twisted rods with thorns
  frosted   a rime crust on any surface, its edge ragged; crystals: few, large, uneven, growing out of it into the wind; icicle; crust: snow on a ledge
  stand     the whole pose at once: sink, lean, bow of the head, for vertices, stains and joints"""
from parts import *
from solid import *
ICE,WHITE,HAIR,HIDE,WOLF=9,12,4,5,6
def caster(G,bones=None,skip=()):
    """what is built so far, to be asked where a ray meets it. bones: only parts that belong mostly to these"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    V_=[];F=[];o=0;ix=None if bones is None else [G.B.bn.index(b) for b in ([bones] if isinstance(bones,str) else bones)]
    for p in G.B.P:
        if p['name'] in skip or (ix is not None and p['W'][:,ix].sum(1).mean()<.4): continue
        V_.append(p['V']);F.append(p['F']+o);o+=len(p['V'])
    return RayMeshIntersector(trimesh.Trimesh(np.vstack(V_),np.vstack(F),process=False))
def lie(I,P,d,lift=2.,back=90.,sm=2.,closed=False,span=True):
    """points P pressed along -d (d: outward at each point) on the things in I. sm: how far a tight thing bridges the hollows, in points; what is missed keeps its place"""
    P=np.asarray(P,float);d=nrm(np.broadcast_to(np.asarray(d,float),P.shape));q=P+d*back;loc,ray,_=I.intersects_location(q,-d,multiple_hits=False);h=np.full(len(P),np.nan);h[ray]=((loc-P[ray])*d[ray]).sum(1)
    n=len(P);ok=np.isfinite(h)&(h>-back)
    if not ok.any(): return P+d*lift
    k=np.arange(n);h=np.interp(k,k[ok],h[ok]);r=h.copy()
    if sm>0:
        w=int(sm*3);j=np.arange(-w,w+1);g=np.exp(-(j/sm)**2);ix=(k[:,None]+j)%n if closed else np.clip(k[:,None]+j,0,n-1)
        for _ in range(3): s=(r[ix]*g).sum(1)/g.sum();r=np.maximum(h,s) if span else s
    return P+d*(r+lift)[:,None]
def along(P,step):
    """a path's points at even distance"""
    P=np.asarray(P,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(int(round(L[-1]/step)),1);t=np.linspace(0,L[-1],n+1);return np.stack([np.interp(t,L,P[:,k]) for k in range(3)],1)
# ---- fur
def locks(G,p,d,n,L,W,bone,mat=WOLF,tb=0.,parts=24,k=7,m=6,curl=.25,lift=.30,seed=0,lw=.27,name='fur',thick=.55,tint=.10,grp=7100,droop=0.,by=None,tip=.04,fork=3,spread=.62):
    """one flattened, tapering tuft a root: p root, d the way it lies, n outward (all n x 3), L length, W half width; lift: how far its middle stands off, in lengths.
    fork: strands a tuft (they part toward the tips); one group, so that ink falls between tufts only where one stands well clear of the next.
    droop: the tip's pull to the ground. The tufts are dealt out over `parts` parts (by: a number a tuft that sorts them), so that some differ in tone"""
    r=np.random.default_rng(seed);N_=len(p);p=np.asarray(p,float);n=nrm(n);d=nrm(np.asarray(d,float));d=nrm(d-n*(d*n).sum(1)[:,None]);s=np.cross(d,n);L=np.broadcast_to(L,N_)*1.;W=np.broadcast_to(W,N_)*1.;t=np.linspace(0,1,k);tb=np.broadcast_to(tb,N_);mat=np.broadcast_to(mat,N_);c=r.normal(size=N_)*curl;c2=r.normal(size=N_)*curl*.5
    if fork>1:
        j=np.tile(np.arange(fork)-(fork-1)/2,N_);q=np.repeat(np.arange(N_),fork);e=j/((fork-1)/2);h=r.random(N_*fork);p=p[q]+s[q]*(e*W[q]*spread)[:,None]-n[q]*(np.abs(e)*W[q]*.22)[:,None];d=nrm(d[q]+s[q]*(e*.10+r.normal(size=len(q))*.05)[:,None]);n=nrm(n[q]+s[q]*(e*.45)[:,None]);d=nrm(d-n*(d*n).sum(1)[:,None]);s=np.cross(d,n);L=L[q]*(1.04-.30*np.abs(e)*h-.12*h);W=W[q]*(1.22/fork**.72)*(1-.12*np.abs(e));c=c[q]+r.normal(size=len(q))*curl*.25;c2=c2[q];tb=tb[q]+r.normal(size=len(q))*.03;mat=mat[q]
        if by is not None: by=np.asarray(by,float)[q]
        if not isinstance(bone,str): bone={b:np.asarray(x)[q] for b,x in bone.items()}
        N_=len(q)
    prof=np.interp(t,[0,.10,.42,.70,.88,1],[.85,1.,.94,.66,.32,tip]);off=lift*np.interp(t,[0,.25,.6,1],[-.22,.55,1.,.80])
    X=p[:,None]+d[:,None]*(t[None]*L[:,None])[...,None]+n[:,None]*(off[None]*L[:,None])[...,None]+s[:,None]*((c[:,None]*t**2+c2[:,None]*np.sin(t*4.5))*L[:,None])[...,None]
    if droop: X[...,1]-=droop*t[None]**2*L[:,None]
    T=nrm(np.gradient(X,axis=1));S=nrm(np.cross(T,n[:,None]));U=np.cross(S,T);a=np.linspace(0,2*np.pi,m,endpoint=False);ca,sa=np.cos(a),np.sin(a)
    Vv=X[:,:,None]+S[:,:,None]*(prof[None,:,None]*W[:,None,None]*ca)[...,None]+U[:,:,None]*(prof[None,:,None]*W[:,None,None]*thick*sa)[...,None]
    uv=np.stack([np.broadcast_to(ca*W[:,None,None]*1.,(N_,k,m))+r.random(N_)[:,None,None]*90,np.broadcast_to((t[None]*L[:,None])[:,:,None],(N_,k,m))+r.random(N_)[:,None,None]*200],-1);F0=grid_faces(k,m)
    f=np.cross(Vv[0].reshape(-1,3)[F0[:,1]]-Vv[0].reshape(-1,3)[F0[:,0]],Vv[0].reshape(-1,3)[F0[:,2]]-Vv[0].reshape(-1,3)[F0[:,0]]);o=Vv[0].reshape(-1,3)[F0].mean(1)-np.repeat((X[0,:-1]+X[0,1:])/2,2*m,0);F0=F0 if (f*o).sum()>0 else F0[:,::-1]
    key=(np.asarray(by,float) if by is not None else np.arange(N_))+r.normal(size=N_)*1e-3;g=np.argsort(np.argsort(key))*parts//N_ if by is not None else r.integers(0,parts,N_);tb=np.broadcast_to(tb,N_);mt=np.broadcast_to(mat,N_)
    for q in range(parts):
        for mm in np.unique(mt):
            i=np.nonzero((g==q)&(mt==mm))[0]
            if not len(i): continue
            v=Vv[i].reshape(-1,3);F=(F0[None]+(np.arange(len(i))*k*m)[:,None,None]).reshape(-1,3);w=bone if isinstance(bone,str) else {b:np.repeat(x[i],k*m) for b,x in bone.items()}
            tt=(np.repeat(tb[i],k*m)+np.tile(np.repeat(np.interp(t,[0,.3,1],[-.17,-.02,.04]),m),len(i)))   # dark at the root, where the next lies over it
            G.add(v,F,int(mm),w,uv=uv[i].reshape(-1,2),tb=tt,lw=lw,name=name,tint=tint,grp=grp)
def clumps(G,p,d,n,L,W,bone,mat=WOLF,tb=0.,parts=6,k=12,m=13,curl=.10,lift=.12,seed=0,lw=.30,name='fur',tint=.05,grp=9001,droop=0.,by=None,teeth=(3,6),tooth=.46,dome=.34,strand=.50,narrow=.42):
    """hair as it lies on a hide: broad flat clumps, one sheet each, ribbed along by its hairs, domed across, its sides sunk under its neighbours, parted into points only at
    the end. p d n L W as `locks` (W half width). tooth: how deep the end is parted, in lengths; narrow: how much of its width it keeps at the end"""
    r=np.random.default_rng(seed);N_=len(p);p=np.asarray(p,float);n=nrm(n);d=nrm(np.asarray(d,float));d=nrm(d-n*(d*n).sum(1)[:,None]);s=np.cross(d,n);L=np.broadcast_to(L,N_)*1.;W=np.broadcast_to(W,N_)*1.;tb=np.broadcast_to(tb,N_)+r.normal(size=N_)*.055;mt=np.broadcast_to(mat,N_)   # tone, not line, tells one from the next
    t=np.linspace(0,1,k)**.85;x=np.linspace(-1,1,m);nt=r.integers(teeth[0],teeth[1]+1,N_);ph=r.random(N_)*.8;q=(x[None]*.5+.5)*nt[:,None]+ph[:,None];saw=np.abs((q%1)*2-1)   # 0 in the point, 1 in the parting
    hw=r.uniform(.45,1.,(N_,8));dep=np.take_along_axis(hw,np.clip(q.astype(int),0,7),1);end=1-tooth*(saw**1.25)*(.45+.55*dep)-.16*np.abs(x[None])**1.5*r.uniform(.4,1.4,N_)[:,None]   # how far each hair reaches
    ti=t[None,:,None]*end[:,None,:];wd=np.interp(t,[0,.18,.55,1],[.38,1.,.90,narrow]);c=r.normal(size=N_)*curl;c2=r.normal(size=N_)*curl*.5
    pinch=1-.55*ss(.70,1.,t)[None,:,None]*0;tc=(np.floor(q)+.5-ph[:,None])/nt[:,None]*2-1;xx=x[None]+(tc-x[None])*0;pull=ss(.62,1.,t)[None,:,None]*.93;xs=x[None,None]*(1-pull)+tc[:,None]*pull   # toward the points the hairs of a tooth run together
    side=xs*wd[None,:,None]*W[:,None,None]+(c[:,None,None]*ti**2+c2[:,None,None]*np.sin(ti*4.2))*L[:,None,None]
    hgt=lift*L[:,None,None]*np.interp(ti,[0,.12,.30,.6,1.],[-.62,-.10,.60,1.,.55])+dome*W[:,None,None]*(1-np.abs(x[None,None])**2.4*1.9)*(1-.45*ti)-.8*pull*saw[:,None]*2.0
    hgt=hgt+strand*np.sin(x[None,None]*9.5+ph[:,None,None]*30+1.4*np.sin(ti*3+ph[:,None,None]*9))*np.clip(1.4-ti,0,1)+strand*.6*np.sin(x[None,None]*17+ph[:,None,None]*50)
    X=p[:,None,None]+d[:,None,None]*(ti*L[:,None,None])[...,None]+s[:,None,None]*side[...,None]+n[:,None,None]*hgt[...,None]
    if droop: X[...,1]-=droop*ti**2*L[:,None,None]
    F0=grid_faces(k,m,False);uv=np.stack([x[None,None]*W[:,None,None]+r.random(N_)[:,None,None]*90+0*ti,ti*L[:,None,None]+r.random(N_)[:,None,None]*200],-1)
    key=np.asarray(by,float) if by is not None else r.random(N_);g=np.argsort(np.argsort(key))*parts//N_
    for a in range(parts):
        for mm in np.unique(mt):
            i=np.nonzero((g==a)&(mt==mm))[0]
            if not len(i): continue
            v=X[i].reshape(-1,3);F=(F0[None]+(np.arange(len(i))*k*m)[:,None,None]).reshape(-1,3);N=tri_normals(v,F);fl=(N*np.repeat(n[i],k*m,0)).sum(1)<0;N[fl]*=-1;w=bone if isinstance(bone,str) else {b:np.repeat(np.asarray(z)[i],k*m) for b,z in bone.items()}
            tt=(tb[i][:,None,None]+np.interp(ti[i],[0,.35,1],[-.07,-.01,.03])-.05*(np.abs(x[None,None])**3)-.05*saw[i][:,None]*pull).reshape(-1);G.add(v,F,int(mm),w,N=N,uv=uv[i].reshape(-1,2),tb=tt,lw=lw,name=name,tint=tint,grp=grp)
def fur(G,fn,nu,nv,L,W,bone,out,mat=WOLF,tb=0.,seed=0,jit=.42,flow=0.,down=0.,var=.28,u=(0,1),v=(0,1),weight=None,keep=None,clump=True,**k):
    """locks in rows over fn(U,V) (v runs the way the hair lies), out(P)->rough outward. L, W, tb: numbers or functions of (u,v). flow: sideways part; down: pull to the ground"""
    r=np.random.default_rng(seed);UU,VV=np.meshgrid((np.arange(nu)+.5)/nu,(np.arange(nv)+.5)/nv);UU=UU+(np.arange(nv)%2)[:,None]*.5/nu;UU=(UU+r.normal(size=UU.shape)*jit/nu*.6).ravel();VV=(VV+r.normal(size=VV.shape)*jit/nv*.6).ravel();UU=u[0]+(u[1]-u[0])*np.clip(UU,0,1);VV=v[0]+(v[1]-v[0])*np.clip(VV,0,1)
    if keep is not None: q=keep(UU,VV);UU,VV=UU[q],VV[q]
    e=.006;p=fn(UU,VV);a=fn(np.clip(UU+e,0,1),VV)-fn(np.clip(UU-e,0,1),VV);b=fn(UU,np.clip(VV+e,0,1))-fn(UU,np.clip(VV-e,0,1));n=nrm(np.cross(a,b));o=out(p) if callable(out) else np.broadcast_to(out,p.shape);n=np.where((n*o).sum(1)[:,None]<0,-n,n)
    d=nrm(b)+nrm(a)*((flow(UU,VV) if callable(flow) else flow)+.26*np.sin(p[:,0]*.041+p[:,1]*.027+p[:,2]*.033+seed)+.16*np.sin(p[:,0]*.09-p[:,1]*.06+seed*2)+r.normal(size=len(p))*.07)[:,None]-UP*down;ev=lambda x:x(UU,VV) if callable(x) else np.full(len(p),float(x));s=np.exp(r.normal(size=len(p))*var);bn=bone if isinstance(bone,str) else {q:w(UU,VV) for q,w in bone.items()}
    if k.get('by',0) is None: k['by']=np.sin(p[:,0]*.055+p[:,1]*.031+seed)+np.sin(p[:,1]*.047-p[:,2]*.05+seed*3)+r.normal(size=len(p))*.55
    (clumps if clump else locks)(G,p,d,n,ev(L)*s**.6,ev(W)*s**.5,bn,mat=mat(UU,VV,r) if callable(mat) else mat,tb=ev(tb)+r.normal(size=len(p))*.03,seed=seed+1,**k)
def comb(G,parts,bone_of,k=12,m=13):
    """hair made by clumps() sorted on to other bones, tuft by tuft: bone_of(roots) gives each tuft's bone, None: it stays where it is"""
    for p in list(parts):
        n=len(p['V'])//(k*m);b=bone_of(p['V'].reshape(n,k*m,3)[:,:m].mean(1));tf=p['F'][:,0]//(k*m);i=next(i for i,q in enumerate(G.B.P) if q is p);new=[]
        for q in sorted(set(b),key=str):
            u,iv=np.unique(p['F'][np.array([z==q for z in b])[tf]].ravel(),return_inverse=True)
            if len(u):
                W=p['W'][u].copy()
                if q is not None: W[:]=0;W[:,G.B.bn.index(q)]=1
                new.append(dict(p,F=iv.reshape(-1,3),W=W,**{z:p[z][u] for z in ('V','N','uv','tb','wr')}))
        G.B.P[i:i+1]=new
def cut_at(G,p,y,over,lower,drop=None):
    """a hanging sheet parted across at the height y: what is below goes to the bone `lower` and begins `over` higher, what is above ends `over` lower (drop: so much instead; 0 under fur, whose roots it would cover): they lie over one another"""
    drop=over if drop is None else drop
    c=p['V'][p['F']].mean(1)[:,1];i=next(i for i,q in enumerate(G.B.P) if q is p);new=[]
    for up in (0,1):
        u,iv=np.unique(p['F'][c>y-drop if up else c<y+over].ravel(),return_inverse=True);W=p['W'][u].copy()
        if not up: W[:]=0;W[:,G.B.bn.index(lower)]=1
        new.append(dict(p,F=iv.reshape(-1,3),W=W,**{z:p[z][u] for z in ('V','N','uv','tb','wr')}))
    G.B.P[i:i+1]=new
def round_foot(p,piv,near=8.):
    """what of a coat or a jack goes on under the belt, kept within a round about the waist's joint piv: cut off square, its corner stood out behind over the belt when he fell"""
    q=(p['V']-piv)[:,:2];m=np.abs(q[:,1])<near;R=np.where(q[:,0]>0,q[m,0].max(),-q[m,0].min());l=np.linalg.norm(q,axis=1);k=np.where(q[:,1]<0,np.minimum(1.,R*.985/np.maximum(l,1e-6)),1.);p['V']=np.c_[np.asarray(piv)[:2]+q*k[:,None],p['V'][:,2]]
# ---- iron: chains, thorns
def link(G,c,T,n,l,w,r,bone,mat=IRON,lw=.7,name='chain',tb=0.,m=8):
    """one welded link: T along it, n square to its face, l half length, w half width (to the middle of the wire)"""
    T=nrm(T);n=perp(n,T);s=np.cross(T,n);a=np.linspace(0,2*np.pi,23);q=np.sign(np.cos(a))*np.abs(np.cos(a))**.75;h=np.sign(np.sin(a))*np.abs(np.sin(a))**.75;P=np.asarray(c,float)+np.outer(q*l,T)+np.outer(h*w,s);G.tube(P,r,mat,bone,m=m,up=n,cap=False,lw=lw,name=name,tb=tb,tint=.10)
def chain(G,path,bone,r=2.6,l=9.5,w=6.0,n=None,mat=IRON,twist=0.,lw=.7,tb=0.,sag=0.,name='chain',first=0,flat=.62):
    """links through one another along a path. n: square to the face of every other link (outward of what it lies on); on a body they lie at a slant (flat), as links do.
    returns the links' middles"""
    P=along(path,2*(l-r*1.15));k=len(P);C=(P[1:]+P[:-1])/2;T=nrm(np.diff(P,axis=0))
    for i,(c,t) in enumerate(zip(C,T)):
        o=perp(n[min(int(i/len(C)*len(n)),len(n)-1)] if n is not None and np.ndim(n)>1 else (n if n is not None else (V(0,0,1) if abs(t[2])<.8 else UP)),t);s=np.cross(t,o);q=twist*i+(flat if (i+first)%2 else -flat if n is not None else flat+np.pi/2);link(G,c,t,o*np.cos(q)+s*np.sin(q),l,w,r,bone,mat,lw,name,tb)
    return C
def spike(G,p,d,l,r,bone,mat=IRON,collar=True,seed=0,lw=.95,tb=.06,ref=None,bend=0.,name='spike',mark=True):
    """hammered square, drawn to a point; its foot on a square rove. p where it leaves the face"""
    d=nrm(d);a=perp(ref if ref is not None else (UP if abs(d[1])<.8 else V(1,0,0)),d);b=np.cross(d,a);q=np.random.default_rng(seed+int(abs(p[0]*7+p[1]*3))).random(3);an=np.pi/4+(q[0]-.5)*.5;t=np.array([-.06,0,.30,.62,.86,1.]);w=np.array([1.,1.,.80,.50,.22,.02])*r;c=np.array([p+d*l*x+a*bend*l*x*x+b*(q[1]-.5)*.10*l*x*x for x in t]);R=np.stack([a*np.cos(an+j*np.pi/2)+b*np.sin(an+j*np.pi/2) for j in range(4)])
    Vv=(c[:,None]+R[None]*(w*1.25)[:,None,None]).reshape(-1,3);F=[]
    for i in range(len(t)-1):
        for j in range(4): e,f,g,h=i*4+j,i*4+(j+1)%4,(i+1)*4+j,(i+1)*4+(j+1)%4;F+=[[e,f,h],[e,h,g]]
    F+=[[0,2,1],[0,3,2]];F=orient(Vv-Vv.mean(0),np.array(F));v,f,N,_=autosmooth(Vv,F,30);G.add(v,f,mat,bone,N=N,uv=np.stack([v@a,v@d],1),name=name,lw=lw,tb=tb,tint=.14)
    if collar: G.sdf(lambda x:sd_box(x,p+d*r*.35,np.stack([R[0]*.7071+R[1]*.7071,R[1]*.7071-R[0]*.7071,d]),(r*1.65,r*1.65,r*.45),r*.25),p-r*3,p+r*3,max(r*.32,.8),mat,bone,name='rove',lw=lw*.8,tb=tb-.03)
    if mark: return p+d*l
def laid(G,P,r,bone,mat=HEMP,lay=5.2,lw=.62,tb=0.,name='rope',closed=False,taper=None,fray=0,seed=0,up=(0,0,1)):
    """three strands laid round each other: a cord that shows its twist. lay: length of a turn in radii"""
    P=along(P,r*.62);n=len(P);T=nrm(np.gradient(P,axis=0));u=np.empty_like(P);q=perp(up if abs(T[0]@nrm(up))<.95 else UP+.1,T[0])
    for i in range(n): q=perp(q,T[i]);u[i]=q
    s=np.cross(T,u);L=np.arange(n)*r*.62;k=np.ones(n) if taper is None else np.interp(np.linspace(0,1,n),np.linspace(0,1,len(taper)),taper)
    turns=max(1,round(L[-1]/(lay*r))) if closed else L[-1]/(lay*r)
    for j in range(3): a=L/L[-1]*turns*2*np.pi+j*2.0944;G.tube(P+(u*np.cos(a)[:,None]+s*np.sin(a)[:,None])*(r*.50*k)[:,None],r*.60*k,mat,bone,m=7,up=u,lw=lw,name=name,tb=tb+(j-1)*.03,tint=.05,cap=not closed)
    g=np.random.default_rng(seed)
    for j in range(fray): a=j*2.4;o=(u[-1]*np.cos(a)+s[-1]*np.sin(a));e=P[-1]+o*r*.4;l=r*(2.2+2.5*g.random());G.tube(np.array([e-T[-1]*r,e+T[-1]*l*.5+o*l*.18,e+T[-1]*l-UP*l*.2+o*l*.45*g.random()]),[r*.34,r*.26,r*.10],mat,bone,m=5,name='fray',lw=.45,tb=tb+.08)
    return P
def briar(G,P,r,bone,out,step=17.,l=13.,mat=IRON,seed=0,lw=.7,tb=.02,both=True,tr=None):
    """two rods twisted together, thorns set between them: out(P) the way away from what it is wound round. returns the thorns' tips"""
    P0=np.asarray(P,float);P=along(P0,r*.8);T=nrm(np.gradient(P,axis=0))
    if callable(out): o=nrm(out(P))
    elif np.ndim(out)>1: o=nrm(np.stack([np.interp(np.linspace(0,1,len(P)),(lambda l:l/l[-1])(np.r_[0,np.cumsum(np.linalg.norm(np.diff(P0,axis=0),axis=1))]),np.asarray(out)[:,k]) for k in range(3)],1))
    else: o=nrm(np.broadcast_to(out,P.shape))
    o=nrm(o-T*(o*T).sum(1)[:,None]);s=np.cross(T,o);L=np.arange(len(P))*r*.8
    for j in (0,1): a=L/(r*7.5)*2*np.pi+j*np.pi;G.tube(P+(o*np.cos(a)[:,None]+s*np.sin(a)[:,None])*r*.72,r*.80,mat,bone,m=7,up=o,lw=lw,name='briar',tb=tb+j*.05,tint=.05)
    g=np.random.default_rng(seed);tips=[];x=step*.4;i=0
    while x<L[-1]-step*.25:
        q=int(x/(r*.8));sg=1 if i%2 else -1;d=nrm(o[q]*(.55+.35*g.random())+s[q]*sg*(.75 if both else .35)+T[q]*(g.random()-.5)*.8);tips.append(spike(G,P[q]+d*r*.3,d,l*(.8+.4*g.random()),tr or r*1.15,bone,mat,collar=False,seed=i,lw=.75,bend=.12*sg));x+=step*(.8+.4*g.random());i+=1
    return np.array(tips)
# ---- cold
def needles(G,p,d,L,r,bone,mat=WHITE,name='rime',lw=.35,tb=0.,parts=4,seed=0,k=3,grp=0):
    """thin spines, one a point: four-sided, broadest a third of the way out"""
    g=np.random.default_rng(seed);N_=len(p);d=nrm(d);L=np.broadcast_to(L,N_);r=np.broadcast_to(r,N_);a=nrm(np.cross(d,g.normal(size=(N_,3))));b=np.cross(d,a);t=np.array([-.12,.30,1.]);w=np.array([.55,1.,.04]);an=np.arange(4)*np.pi/2;R=a[:,None]*np.cos(an)[None,:,None]+b[:,None]*np.sin(an)[None,:,None]
    Vv=p[:,None,None]+d[:,None,None]*(t[None,:,None]*L[:,None,None])[...,None]+R[:,None]*(w[None,:,None]*r[:,None,None])[...,None];F0=grid_faces(3,4);v0=Vv[0].reshape(-1,3);F0=orient(v0-v0.mean(0),F0);q=g.integers(0,parts,N_)
    for j in range(parts):
        i=np.nonzero(q==j)[0]
        if len(i): G.add(Vv[i].reshape(-1,3),(F0[None]+(np.arange(len(i))*12)[:,None,None]).reshape(-1,3),mat,bone,uv=np.zeros((len(i)*12,2)),name=name,lw=lw,tb=tb,tint=.12,grp=grp)
def rime(G,p,n,wind,bone,L=11.,r=1.5,per=5,spread=.35,seed=0,mats=(WHITE,ICE),grp=0,lw=.35):
    """hoar grown into the wind at the points p (n outward there): tufts of needles, thick where the wind strikes square, none in the lee"""
    g=np.random.default_rng(seed);p=np.asarray(p,float);n=nrm(np.broadcast_to(n,p.shape));w=nrm(np.asarray(wind,float));f=np.clip(n@w,0,1);k=g.random(len(p))<f**.7;p,n,f=p[k],n[k],f[k]
    if not len(p): return
    q=np.repeat(np.arange(len(p)),per);d=nrm(w*.9+n[q]*.5+g.normal(size=(len(q),3))*spread);s=np.exp(g.normal(size=len(q))*.35)*(.55+.6*f[q]);h=g.normal(size=(len(q),3))*L*.18;h-=n[q]*(h*n[q]).sum(1)[:,None];i=g.random(len(q))<.86
    for m_,j in ((mats[0],i),(mats[1],~i)): 
        if j.any(): needles(G,p[q][j]+h[j],d[j],L*s[j],r*(.7+.5*s[j]),bone,m_,seed=seed+3,grp=grp,lw=lw,tb=.16)
def frosted(G,fn,nu,nv,bone,out,h=4.,seed=0,name='rime crust',grow=.9,cover=None,lw=.55,tb=.10,grp=9101,size=(18.,16.),n=26,wind=V(1,.1,.1),L=(9,24),r=(1.9,3.6),uvs=(100,100),face=.15,spread=.30,whole=False,taper=None):
    """rime on a surface fn(U,V): one crust, thick and thin by turns, that runs out raggedly where cover(u,v) (0..1) falls off, and n crystals grown out of its thick places into the
    wind, no two alike. whole: one sheet without islands or holes, its edge ragged only along u. taper(u,v): scales the thickness (0..1). h thickness; size: how many lumps along u and v"""
    g=np.random.default_rng(seed);from scipy.ndimage import map_coordinates
    A=g.random((int(size[1])+3,int(size[0])+3));B=g.random((int(size[1]*2.6)+3,int(size[0]*2.6)+3))
    def nz_(U,V_): return map_coordinates(A,[np.clip(V_,0,1)*size[1],np.clip(U,0,1)*size[0]],order=1)*.65+map_coordinates(B,[np.clip(V_,0,1)*size[1]*2.6,np.clip(U,0,1)*size[0]*2.6],order=1)*.35
    cv=cover or (lambda u,v:1.+0*u)
    Cc=g.random((int(size[1]*6)+3,int(size[0]*6)+3))
    def off(U,V_):
        q=nz_(U,V_);z=map_coordinates(Cc,[np.clip(V_,0,1)*size[1]*6,np.clip(U,0,1)*size[0]*6],order=1)
        tp=1. if taper is None else taper(U,V_)
        if whole: e=nz_(U,0*V_+.37);e2=map_coordinates(Cc,[0*V_+3.,np.clip(U,0,1)*size[0]*6],order=1);f=cv(U,V_)-.62+.62*e+.22*(e2-.5)
        else: f=cv(U,V_)*(.42+1.05*grow*q)-.50+(z-.5)*.16
        return np.minimum(h*f*3.2,h*(.35+1.15*q+(z-.5)*.75)*tp+(.7 if whole else 0.))
    def nrml(U,V_): e=.008;a=fn(np.clip(U+e,0,1),V_)-fn(np.clip(U-e,0,1),V_);b=fn(U,np.clip(V_+e,0,1))-fn(U,np.clip(V_-e,0,1));q=nrm(np.cross(a,b));P=fn(U,V_).reshape(-1,3);o=(out(P) if callable(out) else np.broadcast_to(out,P.shape)).reshape(q.shape);return np.where((q*o).sum(-1)[...,None]<0,-q,q)
    UU,VV=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));tone=tb if not whole else tb-.30*np.exp(-np.maximum(off(UU,VV).ravel(),0)/1.6)   # thin rime is grey with what lies under it
    G.sheet(lambda U,V_:fn(U,V_)+nrml(U,V_)*np.maximum(off(U,V_),-6.)[...,None],nu,nv,1.2,WHITE,bone,out=out,name=name,uvs=uvs,lw=lw,tb=tone,tint=.03,grp=grp)
    u,v=g.random(n*30),g.random(n*30);o=off(u,v);N=nrml(u,v);w=nrm(wind);f=(N@w);i=np.nonzero((o>(h*.42 if not whole else .9))&(f>face))[0];i=i[np.argsort(-(o[i]/h+.8*f[i]+g.random(len(i))*.9))];P=fn(u,v)+N*(o*.5)[:,None];keep=[]
    for j in i: # apart from each other
        if all(np.linalg.norm(P[j]-P[q])>r[0]*2.0 for q in keep): keep.append(j)
        if len(keep)>=n: break
    if keep:
        j=np.array(keep);z=g.random(len(j))**1.8;l=L[0]+(L[1]-L[0])*z;q=r[0]+(r[1]-r[0])*z
        for k,(a,b) in enumerate(((1.,1.),(.62,.85),(.42,.7))): # each stands in a little company
            e=g.normal(size=(len(j),3));e-=N[j]*(e*N[j]).sum(1)[:,None];m=g.random(len(j))<(1.,.75,.6)[k];crystals(G,(P[j]+nrm(e)*(q*.95)[:,None]*(k>0))[m],nrm(w+N[j]*.45+g.normal(size=(len(j),3))*spread*(1+.5*k))[m],(l*a)[m],(q*b)[m],bone,seed=seed+1+k,grp=grp,lw=lw,tb=tb+.03)
def rime_band(G,base,width,bone,out,h=5.,seed=0,groups=9,wind=V(1,.2,.4),face=V(0,0,1),L=(5,28),r=(1.6,5.4),nu=420,nv=34,lw=.5,tb=.12,grp=9102,name='rime',uvs=(500,60)):
    """rime along an edge: a skin over the face next to it, thin where it starts, thick on the edge, one sheet without holes, and crystals in uneven companies on both.
    base(U,s,q): a point of the surface, s inward from the edge (in units), q 0..1 round the rim to the back. width(u): how far it creeps in; 0 where it ends"""
    from scipy.ndimage import map_coordinates
    g=np.random.default_rng(seed);N1=[g.random(k+3) for k in (17,43,120)];n1=lambda u:sum(a*map_coordinates(N,[np.clip(u,0,1)*k],order=1) for a,N,k in zip((.45,.33,.22),N1,(17,43,120)));A=g.random((9,60));B=g.random((22,170))
    lump=lambda U,V_:map_coordinates(A,[np.clip(V_,0,1)*7,np.clip(U,0,1)*57],order=3,mode='nearest')*.6+map_coordinates(B,[np.clip(V_,0,1)*20,np.clip(U,0,1)*167],order=3,mode='nearest')*.4
    w=lambda U:width(U)*(.30+1.35*n1(U));thick=lambda U:np.clip(width(U)/12.,0,1)**.8
    def raw(U,V_): return base(U,np.where(V_<.62,w(U)*(1-V_/.62),0.),np.clip((V_-.62)/.38,0,1))
    def nm(U,V_): e=.006;q=nrm(np.cross(raw(np.clip(U+e,0,1),V_)-raw(np.clip(U-e,0,1),V_),raw(U,np.clip(V_+e,0,1))-raw(U,np.clip(V_-e,0,1))+1e-6));return np.where((q*out).sum(-1)[...,None]<0,-q,q)
    rise=lambda U,V_:(.25+h*ss(.12,.78,V_)*(.48+.85*lump(U,V_)))*(1-.9*ss(.86,1.,V_))*thick(U)
    fn=lambda U,V_:raw(U,V_)+nm(U,V_)*rise(U,V_)[...,None];UU,VV=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));G.sheet(fn,nu,nv,.8,WHITE,bone,out=out,name=name,uvs=uvs,lw=.16,tb=(tb-.34*(1-ss(.0,.52,VV))+.10*(lump(UU,VV)-.5)).ravel(),tint=.02,grp=grp)
    cu=np.sort(g.random(groups*6));cu=cu[np.asarray(width(cu))>5];cu=g.permutation(cu)[:groups];wd=nrm(wind);fc=nrm(face)
    for i,c in enumerate(cu):
        big=(1.,.22,.62,.12,.85,.30,.16,.45,.10)[i%9];k=int(2+6*big+g.integers(0,3));sg=.005+.013*big;e=np.clip(g.normal(size=k),-1.6,1.6);e[0]*=.3;u=np.clip(c+e*sg,.0,1.);v=np.clip((.40 if i%3==1 else .60)+g.normal(size=k)*.11,.16,.82);P=fn(u,v);z=g.random(k)**2.2*big;z[0]=big;on=ss(.62,.42,v)[:,None];tg=nrm(fn(np.clip(u+.01,0,1),v)-fn(np.clip(u-.01,0,1),v))   # each company bursts from one root: its outer spars lean away, along the edge
        d=nrm(wd*(1-.45*on)+fc*(.25+.85*on)+tg*(e*.62+g.normal()*.30)[:,None]+g.normal(size=(k,3))*.22);crystals(G,P-d*1.,d,L[0]+(L[1]-L[0])*z,r[0]+(r[1]-r[0])*z**.8,bone,seed=seed+i*7,grp=grp,lw=lw,tb=tb+.06)
def crystals(G,p,d,L,r,bone,seed=0,grp=0,lw=.6,tb=.13,name='crystal',mat=WHITE):
    """grown spars: five-sided, widest near the middle, a slanting blunt point"""
    g=np.random.default_rng(seed)
    for c,a,l,w in zip(p,nrm(d),np.broadcast_to(L,len(p)),np.broadcast_to(r,len(p))):
        q=perp(g.normal(size=3),a);u=np.cross(a,q);t=np.array([-.15,.25,.62,1.]);z=np.array([.75,1.,.66,.10])*w;an=np.arange(5)*2*np.pi/5+g.random()*.6;rr=g.uniform(.75,1.2,5);V_=np.vstack([c+a*(l*x)+(np.outer(np.cos(an)*rr,q)+np.outer(np.sin(an)*rr,u))*y+a[None]*(np.cos(an+g.random())*w*.5*(x>.9))[:,None] for x,y in zip(t,z)]);F=np.vstack([grid_faces(4,5),[[15,16,17],[15,17,18],[15,18,19]]]);F=orient(V_-V_.mean(0),F);v,f,N,_=autosmooth(V_,F,25);G.add(v,f,mat,bone,N=N,uv=np.zeros((len(v),2)),name=name,lw=lw,tb=tb,tint=.10,grp=grp)
def snowcap(G,P,w,h,bone,out=UP,mat=WHITE,lw=.7,tb=.12,seed=0,name='snow'):
    """a low cap of snow along P: thickest where it lies level, drawn out to nothing at both ends, its edge soft"""
    g=np.random.default_rng(seed);P=along(P,2.);n=len(P);t=np.linspace(0,1,n);k=np.clip(np.sin(t*np.pi),0,1)**1.35*(1+.14*np.sin(t*11+g.random()*6)+.07*np.sin(t*23));G.tube(P+np.outer(h*.35*k,UP),np.maximum(w*np.minimum(k*1.1,1)**2.6,.1),mat,bone,rb=np.maximum(h*k**1.3,.1),up=out,m=16,exp=2.3,name=name,lw=lw,tb=tb,tint=.02)
def icicle(G,p,l,r,bone,seed=0,lw=.7,mat=ICE,lean=0.):
    """hangs plumb from p, thick at its root, a swelling or two, a blunt tip"""
    g=np.random.default_rng(seed+int(abs(p[0]*13+p[2]*5+l*3)));t=np.linspace(0,1,12);G.tube(np.array([p+UP*r*.5-UP*l*x+V(lean*l*x*x,0,0) for x in t]),r*(1.12*(1-t)**.72+.10)*(1+.13*np.sin(t*19+g.random()*6)*(1-t)),mat,bone,m=8,up=(0,0,1),name='icicle',lw=lw,tb=.16,tint=.10)
def crust(G,P,out,w,h,bone,seed=0,mat=WHITE,lw=.6,name='snow',tb=0.):
    """what lies on a ledge: a low uneven bank along P (w half its depth, h its height), broken here and there"""
    g=np.random.default_rng(seed);P=along(P,3.);n=len(P);q=np.interp(np.linspace(0,1,n),np.linspace(0,1,max(n//5,4)),g.random(max(n//5,4)));k=np.clip(q*1.5-.25,0,1)*np.sin(np.linspace(0,1,n)*np.pi)**.35
    j=k>.10;i=0
    while i<n:
        if not j[i]: i+=1;continue
        e=i
        while e<n and j[e]: e+=1
        if e-i>3: a=k[i:e]*np.sin(np.linspace(.06,.94,e-i)*np.pi)**.5;G.tube(P[i:e]+UP*(h*.45*a)[:,None],np.maximum(w*(.6+.4*a),.6),mat,bone,rb=np.maximum(h*.75*a,.4),up=UP,m=9,name=name,lw=lw,tb=tb)
        i=e
# ---- the pose
UPPER=('torso','head','upperarm_f','forearm_f','hand_f','upperarm_n','forearm_n','hand_n','mace','bedroll','back','collar')
def drop_parts(G,start,names=None,bones=None,keep=()):
    """takes out parts added since `start` by name and/or bone (a shared builder made them, this figure does not wear them)"""
    bn=G.B.bn;P=G.B.P;o=P[:start]
    for p in P[start:]:
        b=bn[int(p['W'].sum(0).argmax())];hit=(names is None or p['name'] in names) and (bones is None or b in bones) and p['name'] not in keep
        if not hit: o.append(p)
    G.B.P[:]=o
def stand(M,sink=0.,lean=0.,bow=0.,still=('stone',),neck=None,z0=315.,also=()):
    """the body sinks on its legs, leans from the hips and bows its head: for the mesh, the stains and the joints (M['PIV']). neck: where the head turns (before). also: bones of the figure's own that lean with the upper body (what hangs from the breast)"""
    b=list(M['bones']);W=M['W'];legs=[i for i,n in enumerate(b) if n.split('_')[0] in ('thigh','shin','foot','door')+tuple(still)];up=[b.index(n) for n in tuple(UPPER)+tuple(also) if n in b];hd=b.index('head');nk=np.asarray(neck if neck is not None else M['J']['head'],float)
    def rot(p,a,c): x,y=p[...,0]-c[0],p[...,1]-c[1];return np.stack([np.cos(a)*x-np.sin(a)*y+c[0],np.sin(a)*x+np.cos(a)*y+c[1],p[...,2]],-1)
    def move(p,wl,wu,wh): p=rot(p,-np.radians(bow)*wh,nk) if bow else p.copy();p[...,1]-=sink*(1-wl);k=np.where(p[...,1]<z0-5,0,wu)*ss(z0-10,z0+95,p[...,1]);return rot(p,-np.radians(lean)*k,(0.,z0)),k
    wl,wu,wh=W[:,legs].sum(1),W[:,up].sum(1),W[:,hd];Q,k=move(M['V'].astype(float),wl,wu,wh);n=M['N'].astype(float);n=rot(n,-np.radians(bow)*wh,(0.,0.));n=rot(n,-np.radians(lean)*k,(0.,0.));M['V']=Q.astype(np.float32);M['N']=n.astype(np.float32)
    f=lambda p,w:move(np.asarray(p,float)[None],np.array([w[0]]),np.array([w[1]]),np.array([w[2]]))[0][0]
    for q,p in M['J'].items():
        s=q.split('_')[0]
        if s in ('thigh','shin','foot','door') or q in still: continue
        M['PIV'][q]=f(p,(0.,1. if q in tuple(UPPER)+tuple(also) else 0.,0.))
    for q in list(M['PIV0']) if 'PIV0' in M else []: M['PIV'][q]=f(M['PIV0'][q],(0.,1.,0.))
    # a stain goes with the surface it was put on
    from scipy.spatial import cKDTree
    if len(M['ST0']): 
        T=cKDTree(M['REST']);_,i=T.query(np.array([r[1:4] for r in M['ST0']]))
        for r,j in zip(M['ST0'],i): r[1:4]=list(f(r[1:4],(wl[j],wu[j],wh[j])))
def turn_about(G,start,bones,o,deg):
    """parts added since `start` on these bones turned in the picture's plane about o (a weapon carried steeper than the shared one)"""
    a=np.radians(deg);R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
    for p in G.B.P[start:]:
        if G.B.bn[int(p['W'].sum(0).argmax())] in bones: p['V']=(p['V']-o)@R.T+o;p['N']=p['N']@R.T
    return lambda q:(np.asarray(q,float)-o)@R.T+o
