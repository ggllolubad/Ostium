"""ink3d: real geometry, real light, then ink. See README.md.
render(scene, cam, W, H, px, lights) -> dict of buffers with 'rgb' (0..1). Everything is numpy + numba; no browser, no GPU."""
import numpy as np, numba as nb, cv2, time
from mesh import corner_normals
from noise import vn, fbm, img_noise, ss
f32 = np.float32; PAR = dict(parallel=True, cache=True, fastmath=True)
def hexc(h): h=h.lstrip('#'); return f32([int(h[i:i+2],16)/255 for i in (0,2,4)])
def unit(v): v=np.asarray(v,np.float64); return f32(v/np.linalg.norm(v))

# ---------------------------------------------------------------- cameras
class Flat:
    """A panel's camera: looks straight at the plane z 0 from `eye` (x,y stage units, D units away). Whatever lies ON z 0 lands exactly at
    its stage x,y; nearer things grow a little and show the side turned to the eye. Put eye y high to see the tops of things."""
    def __init__(s, eye=(800,300), D=2600, x0=-400, y0=-125): s.e=f32([eye[0],eye[1],D]); s.x0=x0; s.y0=y0
    def project(s, V, px):
        w = (s.e[2]-V[:,2])/s.e[2]; x = s.e[0]+(V[:,0]-s.e[0])/w; y = s.e[1]+(V[:,1]-s.e[1])/w
        return (x-s.x0)*px, (y-s.y0)*px, 1/w
    def eyepos(s): return s.e
    def foot(s, iw): return 1/iw          # world units per stage unit
class Persp:
    """A room's camera. eye, look: world points (y down). fov: degrees across the picture's width. W,H stage units of the picture."""
    def __init__(s, eye, look, fov=60, W=1600, H=1000, shift=(0,0)):
        s.eye=f32(eye); f=unit(np.subtract(look,eye)); r=np.cross(f,[0,-1,0]); r/=np.linalg.norm(r); r=-r if r[0]<0 else r; d=np.cross(f,r); d=-d if d[1]<0 else d
        s.M=f32([r,d,f]); s.f=W/2/np.tan(np.deg2rad(fov/2)); s.c=(W/2+shift[0],H/2+shift[1]); s.x0=0; s.y0=0
    def project(s, V, px):
        q=(V-s.eye)@s.M.T; w=q[:,2]/s.f; iw=np.where(w>1e-6,1/np.maximum(w,1e-6),-1); return (s.c[0]+q[:,0]*iw)*px,(s.c[1]+q[:,1]*iw)*px,iw
    def eyepos(s): return s.eye
    def foot(s, iw): return 1/iw

# ---------------------------------------------------------------- raster
@nb.njit(**PAR)
def raster(X, Y, W, F, h, w, bands, lay, clip):
    """nearest = largest W (1/depth). returns triangle number (-1 none) and W.
    lay: per triangle 0 = stays inside clip (x0,y0,x1,y1 pixels), else drawn in front of every lower layer"""
    tid = np.full((h,w),-1,np.int32); zb = np.full((h,w),-1e30,np.float32); bh = (h+bands-1)//bands
    for b in nb.prange(bands):
        y0b=b*bh; y1b=min(h,y0b+bh)
        for t in range(F.shape[0]):
            a,c,d=F[t,0],F[t,1],F[t,2]
            ya=Y[a];yc=Y[c];yd=Y[d]; lo=min(ya,yc,yd); hi=max(ya,yc,yd)
            if hi<y0b or lo>=y1b: continue
            wa=W[a];wc=W[c];wd=W[d]
            if wa<=-1e29 or wc<=-1e29 or wd<=-1e29: continue
            xa=X[a];xc=X[c];xd=X[d]; ar=(xc-xa)*(yd-ya)-(xd-xa)*(yc-ya)
            if abs(ar)<1e-9: continue
            L=lay[t] if lay.shape[0]>1 else 0; cx0=0;cy0=0;cx1=w;cy1=h
            if L==0 and lay.shape[0]>1: cx0=clip[0];cy0=clip[1];cx1=clip[2];cy1=clip[3]
            x0=max(cx0,int(np.floor(min(xa,xc,xd)-0.5))); x1=min(cx1-1,int(np.ceil(max(xa,xc,xd)-0.5)))
            y0=max(cy0,y0b,int(np.floor(lo-0.5))); y1=min(cy1-1,y1b-1,int(np.ceil(hi-0.5))); ia=1/ar; add=L*50.0
            for y in range(y0,y1+1):
                py=y+0.5
                for x in range(x0,x1+1):
                    p=x+0.5; b1=((p-xa)*(yd-ya)-(xd-xa)*(py-ya))*ia; b2=((xc-xa)*(py-ya)-(p-xa)*(yc-ya))*ia; b0=1-b1-b2
                    if b0>=-1e-5 and b1>=-1e-5 and b2>=-1e-5:
                        z=b0*wa+b1*wc+b2*wd+add
                        if z>zb[y,x]: zb[y,x]=z; tid[y,x]=t
    return tid, zb
@nb.njit(**PAR)
def resolve(tid, X, Y, W, F, V, CN, R, UV, eye):
    h,w=tid.shape; P=np.zeros((h,w,3),np.float32); N=np.zeros((h,w,3),np.float32); Q=np.zeros((h,w,3),np.float32); U=np.zeros((h,w,2),np.float32)
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            t=tid[y,x]
            if t<0: continue
            a,c,d=F[t,0],F[t,1],F[t,2]; xa=X[a];ya=Y[a]; ar=(X[c]-xa)*(Y[d]-ya)-(X[d]-xa)*(Y[c]-ya); p=x+0.5;q=y+0.5
            b1=((p-xa)*(Y[d]-ya)-(X[d]-xa)*(q-ya))/ar; b2=((X[c]-xa)*(q-ya)-(p-xa)*(Y[c]-ya))/ar; b0=1-b1-b2
            b0*=W[a];b1*=W[c];b2*=W[d]; s=1/(b0+b1+b2); b0*=s;b1*=s;b2*=s; v=0.0; n0=0.0
            for k in range(3):
                P[y,x,k]=b0*V[a,k]+b1*V[c,k]+b2*V[d,k]; N[y,x,k]=b0*CN[t,0,k]+b1*CN[t,1,k]+b2*CN[t,2,k]; Q[y,x,k]=b0*R[a,k]+b1*R[c,k]+b2*R[d,k]
                v+=N[y,x,k]*(eye[k]-P[y,x,k]); n0+=N[y,x,k]**2
            for k in range(2): U[y,x,k]=b0*UV[a,k]+b1*UV[c,k]+b2*UV[d,k]
            n0=(1.0 if v>=0 else -1.0)/max(np.sqrt(n0),1e-9)
            for k in range(3): N[y,x,k]*=n0
    return P,N,Q,U
@nb.njit(**PAR)
def _lookup(P, N, M, o, sc, zb, bias, soft, taps, out, tid):
    """fraction of light reaching each point. M rows: light's x, y, toward-light"""
    h,w=tid.shape; sh,sw=zb.shape
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            if tid[y,x]<0: continue
            px=P[y,x,0]+N[y,x,0]*bias; py=P[y,x,1]+N[y,x,1]*bias; pz=P[y,x,2]+N[y,x,2]*bias
            u=(M[0,0]*px+M[0,1]*py+M[0,2]*pz-o[0])*sc; v=(M[1,0]*px+M[1,1]*py+M[1,2]*pz-o[1])*sc; d=M[2,0]*px+M[2,1]*py+M[2,2]*pz; s=0.0
            for k in range(taps):
                a=k*2.39996; r=np.sqrt((k+0.5)/taps)*soft*sc if taps>1 else 0.0
                i=int(u+np.cos(a)*r); j=int(v+np.sin(a)*r)
                if i<0 or j<0 or i>=sw or j>=sh or zb[j,i]<=d+bias*0.7: s+=1
            out[y,x]=s/taps
_L0=np.zeros(1,np.int8); _C0=np.zeros(4,np.int64)
def dirmap(V, F, L, res, bands=8):
    L=unit(L); a=np.cross([0,1,0] if abs(L[1])<0.9 else [1,0,0],L); a/=np.linalg.norm(a); b=np.cross(L,a); M=f32([a,b,L]); q=V@M.T
    o=q[:,:2].min(0)-1; e=q[:,:2].max(0)+1; sc=f32(res/max(e-o)); h,w=int((e-o)[1]*sc)+2,int((e-o)[0]*sc)+2
    _,zb=raster((q[:,0]-o[0])*sc,(q[:,1]-o[1])*sc,q[:,2],F,h,w,bands,_L0,_C0); return M,f32(o),sc,zb
@nb.njit(**PAR)
def _ptlook(P,N,p,M,f,zb,bias,soft,taps,out,tid):
    h,w=tid.shape; s2=zb.shape[0]; c=s2/2
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            if tid[y,x]<0: continue
            q0=P[y,x,0]+N[y,x,0]*bias-p[0];q1=P[y,x,1]+N[y,x,1]*bias-p[1];q2=P[y,x,2]+N[y,x,2]*bias-p[2]; best=-1;bw=0.0
            for k in range(6):
                wz=M[k,2,0]*q0+M[k,2,1]*q1+M[k,2,2]*q2
                if wz>bw: bw=wz;best=k
            if best<0: continue
            m=M[best]; u=(m[0,0]*q0+m[0,1]*q1+m[0,2]*q2)/bw*f+c; v=(m[1,0]*q0+m[1,1]*q1+m[1,2]*q2)/bw*f+c; iw=1/bw; s=0.0
            for k in range(taps):
                a=k*2.39996; r=np.sqrt((k+0.5)/taps)*soft/bw*f; i=int(u+np.cos(a)*r); j=int(v+np.sin(a)*r)
                if i<0 or j<0 or i>=s2 or j>=s2 or zb[best,j,i]<=1/(bw-bias): s+=1
            out[y,x]=s/taps
def ptmap(V,F,p,res):
    """six-sided shadow map round a point light"""
    ax=[([0,0,-1],[0,1,0],[1,0,0]),([0,0,1],[0,1,0],[-1,0,0]),([1,0,0],[0,0,-1],[0,1,0]),([1,0,0],[0,0,1],[0,-1,0]),([1,0,0],[0,1,0],[0,0,1]),([-1,0,0],[0,1,0],[0,0,-1])]
    M=f32(ax); f=res/2; Z=[]
    for k in range(6):
        q=(V-f32(p))@M[k].T; T=F[(q[F[:,0],2]>0.5)|(q[F[:,1],2]>0.5)|(q[F[:,2],2]>0.5)]; Vq,Tq=_clipnear(q.astype(f32),T,0.5); w=1/Vq[:,2]
        _,zb=raster(Vq[:,0]*w*f+res/2,Vq[:,1]*w*f+res/2,w,Tq,res,res,8,_L0,_C0); Z.append(np.maximum(zb,0))
    return M,f32(f),np.stack(Z)
@nb.njit(cache=True)
def _clip(V,F,n):
    O=np.empty((len(F)*2,3,3),np.float32); I=np.empty((len(F)*2,3,3),np.float32); src=np.empty(len(F)*2,np.int32); c=0
    for t in range(len(F)):
        poly=np.empty((5,3),np.float32); bc=np.empty((5,3),np.float32); k=0
        for i in range(3):
            a=V[F[t,i]]; b=V[F[t,(i+1)%3]]
            if a[2]>=n:
                poly[k]=a; bc[k]=0; bc[k,i]=1; k+=1
            if (a[2]>=n)!=(b[2]>=n):
                u=(n-a[2])/(b[2]-a[2]); poly[k]=a+(b-a)*u; poly[k,2]=n; bc[k]=0; bc[k,i]=1-u; bc[k,(i+1)%3]=u; k+=1
        for i in range(1,k-1):
            O[c,0]=poly[0];O[c,1]=poly[i];O[c,2]=poly[i+1];I[c,0]=bc[0];I[c,1]=bc[i];I[c,2]=bc[i+1];src[c]=t;c+=1
    return O[:c],I[:c],src[:c]
def _clipnear(q,T,n):
    ok=(q[T,2]>=n).all(1)
    if ok.all(): return np.maximum(q,[-1e30,-1e30,1e-6]).astype(f32),T
    O,_,_=_clip(q,T[~ok].astype(np.int32),n); V=np.concatenate([q,O.reshape(-1,3)]); G=np.concatenate([T[ok],np.arange(len(O)*3).reshape(-1,3)+len(q)]).astype(np.int32); V=V.copy(); V[:,2]=np.maximum(V[:,2],1e-6); return V.astype(f32),G

# ---------------------------------------------------------------- screen space helpers
@nb.njit(**PAR)
def _bump(P,N,H,obj,out):
    h,w=obj.shape
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            for k in range(3): out[y,x,k]=N[y,x,k]
            o=obj[y,x]
            if o<0: continue
            xa=x-1 if x>0 and obj[y,x-1]==o else x; xb=x+1 if x<w-1 and obj[y,x+1]==o else x; ya=y-1 if y>0 and obj[y-1,x]==o else y; yb=y+1 if y<h-1 and obj[y+1,x]==o else y
            if xa==xb or ya==yb: continue
            hx=H[y,xb]-H[y,xa]; hy=H[yb,x]-H[ya,x]
            if hx==0 and hy==0: continue
            a0=P[y,xb,0]-P[y,xa,0];a1=P[y,xb,1]-P[y,xa,1];a2=P[y,xb,2]-P[y,xa,2]; b0=P[yb,x,0]-P[ya,x,0];b1=P[yb,x,1]-P[ya,x,1];b2=P[yb,x,2]-P[ya,x,2]
            n0=N[y,x,0];n1=N[y,x,1];n2=N[y,x,2]
            r0=b1*n2-b2*n1;r1=b2*n0-b0*n2;r2=b0*n1-b1*n0; s0=n1*a2-n2*a1;s1=n2*a0-n0*a2;s2=n0*a1-n1*a0; det=a0*r0+a1*r1+a2*r2
            sg=1.0 if det>0 else -1.0; ad=abs(det)
            if ad<1e-9: continue
            q0=ad*n0-sg*(hx*r0+hy*s0);q1=ad*n1-sg*(hx*r1+hy*s1);q2=ad*n2-sg*(hx*r2+hy*s2); l=1/max(np.sqrt(q0*q0+q1*q1+q2*q2),1e-12)
            out[y,x,0]=q0*l;out[y,x,1]=q1*l;out[y,x,2]=q2*l
@nb.njit(**PAR)
def _cavity(P,N,tid,r,fp,px,out):
    """near dark: how much stands up around a point within r units (corners, cracks, under edges), 0..1"""
    h,w=tid.shape
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            if tid[y,x]<0: continue
            s=0.0; R=r*px; rw=r*fp[y,x]
            for k in range(14):
                a=k*2.39996+((x*3+y*5)&3)*0.4; q=np.sqrt((k+0.7)/14)*R; i=int(x+np.cos(a)*q); j=int(y+np.sin(a)*q)
                if i<0 or j<0 or i>=w or j>=h or tid[j,i]<0: continue
                d0=P[j,i,0]-P[y,x,0];d1=P[j,i,1]-P[y,x,1];d2=P[j,i,2]-P[y,x,2]; l=np.sqrt(d0*d0+d1*d1+d2*d2)+1e-6; c=(d0*N[y,x,0]+d1*N[y,x,1]+d2*N[y,x,2])/l
                if c>0.12: s+=c*min(1.0,1.5*rw/l) if l<rw*3 else c*rw*1.5/l
            out[y,x]=min(1.0,s/14*2.2)
@nb.njit(**PAR)
def _curv(N,obj,r,out):
    """+ on a convex edge (worn, chipped, catching light), - in a crease"""
    h,w=obj.shape
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            o=obj[y,x]
            if o<0: continue
            xa=x-r if x>=r and obj[y,x-r]==o else x; xb=x+r if x<w-r and obj[y,x+r]==o else x; ya=y-r if y>=r and obj[y-r,x]==o else y; yb=y+r if y<h-r and obj[y+r,x]==o else y
            out[y,x]=N[y,xb,0]-N[y,xa,0]+N[yb,x,1]-N[ya,x,1]
@nb.njit(**PAR)
def _edges(P,N,obj,sub,tid,fp,crease,E):
    """E[0] outline between things, E[1] a fold or step within one thing, E[2] corners and drawn joints; value = weight"""
    h,w=obj.shape
    for y_ in nb.prange(h-1):
        y=np.int64(y_)
        for x in range(w-1):
            for q in range(2):
                j=y+(q==1); i=x+(q==0); a=obj[y,x]; b=obj[j,i]
                if a==b and a<0: continue
                if a<0 or b<0: E[0,y,x]=255; continue
                d0=P[j,i,0]-P[y,x,0];d1=P[j,i,1]-P[y,x,1];d2=P[j,i,2]-P[y,x,2]; t=1.2*fp[y,x]
                da=abs(d0*N[y,x,0]+d1*N[y,x,1]+d2*N[y,x,2]); db=abs(d0*N[j,i,0]+d1*N[j,i,1]+d2*N[j,i,2]); g=max(da,db); c=N[y,x,0]*N[j,i,0]+N[y,x,1]*N[j,i,1]+N[y,x,2]*N[j,i,2]
                if a!=b: E[0,y,x]=max(E[0,y,x],np.uint8(min(255,150+g/fp[y,x]*14)))
                elif min(da,db)>t: E[1,y,x]=max(E[1,y,x],np.uint8(min(255,110+g/fp[y,x]*14)))
                if a==b and (c<crease or sub[y,x]!=sub[j,i]): E[2,y,x]=200
# ---------------------------------------------------------------- tones
@nb.njit(**PAR)
def _tone(alb,t,T,soft,cont,shT,keyT,deep,tid,out):
    h,w=tid.shape
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            if tid[y,x]<0: continue
            v=t[y,x]; l=0.0
            for k in range(4):
                u=(v-T[k]+soft)/(2*soft); u=0.0 if u<0 else (1.0 if u>1 else u); l+=u*u*(3-2*u)
            l=l*(1-cont)+cont*(0.0 if v<0 else (1.0 if v>1 else v))*4
            for k in range(3):
                b=alb[y,x,k]; c0=(b*0.42+(shT[k]-b*0.42)*0.55)*deep; c1=b*0.62+(shT[k]-b*0.62)*0.42; c2=b*0.93; c3=b+(keyT[k]-b)*0.09; c4=b+(keyT[k]-b)*0.3
                if l<1: c=c0+(c1-c0)*l
                elif l<2: c=c1+(c2-c1)*(l-1)
                elif l<3: c=c2+(c3-c2)*(l-2)
                else: c=c3+(c4-c3)*(l-3)
                out[y,x,k]=c
@nb.njit(**PAR)
def _hatch(P,N,t,fp,tid,sp,wd,t1,t2,amt,calm,seed,out):
    """strokes where planes cut the surface, so they bend over it as a pen would follow it"""
    h,w=tid.shape; D=np.array([[0.70,0.62,0.52],[-0.66,0.70,0.42]],np.float32)
    for k in range(2): D[k]/=np.sqrt((D[k]**2).sum())
    for y_ in nb.prange(h):
        y=np.int64(y_)
        for x in range(w):
            if tid[y,x]<0: continue
            v=t[y,x]; m=0.0
            if v>=t1 or amt[y,x]<=0: continue
            g=2.0**np.floor(np.log2(max(fp[y,x],1e-6))+0.5); wob=vn(P[y,x,0]*0.05/g,P[y,x,1]*0.05/g,P[y,x,2]*0.05/g,seed)*1.1
            for k in range(2):
                lim=t1 if k==0 else t2
                if v>=lim: continue
                dn=D[k,0]*N[y,x,0]+D[k,1]*N[y,x,1]+D[k,2]*N[y,x,2]; s=np.sqrt(max(1-dn*dn,0.0))
                if s<0.3: continue
                ph=(D[k,0]*P[y,x,0]+D[k,1]*P[y,x,1]+D[k,2]*P[y,x,2])/(sp*g)+wob; n=np.floor(ph); fr=abs(ph-n-0.5)*sp*g/s/fp[y,x]
                br=vn(P[y,x,0]*0.045/g+n*3.1,P[y,x,1]*0.045/g,P[y,x,2]*0.045/g+n*1.7,seed+5)
                ww=wd*min(1.0,0.35+(lim-v)/lim*1.6)*(0.55+0.9*br); u=(ww+0.35-fr)/0.7; u=0.0 if u<0 else (1.0 if u>1 else u)
                m=max(m,u*min(1.0,(s-0.3)*4)*(1.0 if br>0.2 else br*5))
            out[y,x]=m*amt[y,x]*(1-calm[y,x])

# ---------------------------------------------------------------- the picture
class Surf: pass
class Scene(list):
    def put(s, *ms):
        for m in ms:
            if isinstance(m,(list,tuple)): s.put(*m)
            else: s.append(m)
        return ms[0] if len(ms)==1 else ms
KEY=dict(kind='dir', d=(-0.55,-0.72,0.75), i=0.72, soft=5)
MAPS=None                     # render_tiled keeps the light's maps here from one piece to the next
def kept(key, fn):
    if MAPS is None: return fn()
    if key not in MAPS: MAPS[key]=fn()
    return MAPS[key]
def render(scene, cam, W, H, px=1.0, lights=(KEY,), mats=None, amb=0.42, up=(0,-1,0.5), ao_n=40, ao_res=1100, sh_res=4096, crease=0.80, seed=3, bg=None,
           T=(0.17,0.36,0.66,0.92), soft=0.022, cont=0.22, shadowTint='#1d1a2a', keyTint='#fff1d6', deep=0.85, hatch=(5.2,0.62,0.40,0.24), hatchInk=0.6,
           line=(1.7,1.1,0.7), ink='#14100c', calm=None, clip=None, wob=1.5, grit=0.045, exposure=1.0, post=None, verbose=True, keep=False):
    """scene: Meshes with setup(). lights: dicts
        dir: d (toward the light), i, soft, [col]       pt: p, r (reach), i, soft, [col]
      a light with `col` paints its colour on what it reaches (fire, window, candle), in its own steps of tone; without, it is the key.
    T: tone steps (deep | shade | base | lit | bright). calm: H x W (0..1 at 1 unit per pixel, any size) where the game writes: no hatching, grit or wobble of tone there."""
    import materials as M_, os
    if os.environ.get('INK3D_DRAFT'): ao_n,ao_res,sh_res=12,600,1100      # quick looks
    t0=time.time(); say=lambda *a: verbose and print(f'  {time.time()-t0:6.1f}s',*a,flush=True)
    V=[];F=[];R=[];UV=[];CN=[];fo=[];fg=[];fs=[];fl=[];n=0; groups=[]; gk={}
    for m in scene:
        k=(m.mat,repr(sorted(m.args.items(),key=lambda a:a[0])) if not any(isinstance(v,np.ndarray) for v in m.args.values()) else id(m)); 
        if k not in gk: gk[k]=len(groups); groups.append((m.mat,m.args))
        V.append(m.V);R.append(m.R);UV.append(m.UV);F.append(m.F+n);n+=len(m.V);CN.append(corner_normals(m)); q=len(m.F); fo.append(np.full(q,m.obj,np.int32));fg.append(np.full(q,gk[k],np.int16));fs.append(np.full(q,m.seed,f32)); fl.append(np.full(q,getattr(m,'layer',0),np.int8))
    V,R,UV,CN,fs=[np.concatenate(a).astype(f32) for a in (V,R,UV,CN,fs)]; F=np.concatenate(F).astype(np.int32); fo=np.concatenate(fo); fg=np.concatenate(fg); fl=np.concatenate(fl)
    for mat,args in groups:                          # try every material on eight points first: a wrong argument should fail now, not in two minutes
        S=Surf(); r=np.random.default_rng(1).random((8,3)).astype(f32); S.P=r*90;S.R=r*60;S.N=r;S.UV=r[:,:2].copy();S.seed=S.ao=S.cav=S.curv=S.fp=S.x=S.y=np.ones(8,f32);S.obj=np.ones(8,np.int32);S.px=px;S.args=args; ar={k:v for k,v in args.items() if k not in('edge','hatch','lamp')}; ((mats or {}).get(mat) or getattr(M_,mat))(S,**ar)
    say(f'{len(scene)} meshes, {len(F)} triangles'); h,w=int(round(H*px)),int(round(W*px)); eye=cam.eyepos(); Vr,Fr,CNr,Rr,UVr,fsrc=V,F,CN,R,UV,None
    if isinstance(cam,Persp):                    # cut away what is behind the lens
        q=(V-cam.eye)@cam.M.T; bad=(q[F,2]<4).any(1)
        if bad.any():
            q2=np.column_stack([q[:,0],q[:,1],q[:,2]]).astype(f32); O,B,src=_clip(q2,F[bad],4.0); bi=np.where(bad)[0][src]; T3=F[bi]; mixv=lambda A:np.einsum('nij,njk->nik',B,A[T3]).reshape(-1,A.shape[1])
            Vr=np.concatenate([V,mixv(V)]).astype(f32);Rr=np.concatenate([R,mixv(R)]).astype(f32);UVr=np.concatenate([UV,mixv(UV)]).astype(f32); c2=np.einsum('nij,njk->nik',B,CN[bi])
            Fr=np.concatenate([F[~bad],np.arange(len(O)*3).reshape(-1,3)+len(V)]).astype(np.int32); CNr=np.concatenate([CN[~bad],c2]).astype(f32); fsrc=np.concatenate([np.where(~bad)[0],bi])
    X,Y,Z=[a.astype(f32) for a in cam.project(Vr,px)]; cp=np.array([0,0,w,h] if clip is None else [(clip[0]-cam.x0)*px,(clip[1]-cam.y0)*px,(clip[2]-cam.x0)*px,(clip[3]-cam.y0)*px],np.int64); cp=np.clip(cp,0,[w,h,w,h]).astype(np.int64); fl=fl[fsrc] if fsrc is not None else fl
    tid,zb=raster(X,Y,Z,Fr,h,w,16,fl if len(fl)>1 else np.zeros(2,np.int8),cp); zb=np.where(tid>=0,zb-50.0*fl[np.where(tid>=0,tid,0)],zb); say('seen')
    P,N,Q,U=resolve(tid,X,Y,Z,Fr,Vr,CNr,Rr,UVr,eye); hit=tid>=0; ti=np.where(hit,tid,0); ti=fsrc[ti] if fsrc is not None else ti
    top=np.where(hit,fl[tid*hit] if fsrc is None else fl[tid*hit],0); two=bool((top>0).any()) and bool((top==0).any()); F1=F[(np.concatenate([np.full(len(m.F),getattr(m,'layer',0)) for m in scene])>0)] if two else None; obj=np.where(hit,fo[ti],-1).astype(np.int32); grp=np.where(hit,fg[ti],-1).astype(np.int16); sd=fs[ti]; fp=np.where(hit,cam.foot(np.maximum(zb,1e-9)),1).astype(f32); del ti
    if len(groups)==0: raise SystemExit('empty scene')
    cav=np.zeros((h,w),f32); _cavity(P,N,tid,9.0,fp,f32(px),cav); curv=np.zeros((h,w),f32); _curv(N,obj,max(1,int(round(1.3*px))),curv)
    # -- open sky above each point, from many sides (small maps, half size)
    hs=max(1,int(px*1.6+0.5)); tl=tid[::hs,::hs]; tl0=np.where(top[::hs,::hs]==0,tl,-1).astype(np.int32); tl1=np.where(top[::hs,::hs]>0,tl,-1).astype(np.int32); Pl=np.ascontiguousarray(P[::hs,::hs]); Nl=np.ascontiguousarray(N[::hs,::hs]); ao=np.zeros(tl.shape,f32); wt=np.zeros(tl.shape,f32); one=np.zeros(tl.shape,f32); upv=unit(up)
    for k in range(ao_n):
        z=(k+0.5)/ao_n; a=k*2.39996
        if isinstance(cam,Persp): z=2*z-1
        r=np.sqrt(1-z*z); d=f32([r*np.cos(a),r*np.sin(a),z]); one[:]=0; Mx,o,sc,zz=kept(('ao',k,0),lambda:dirmap(V,F,d,ao_res,2)); _lookup(Pl,Nl,Mx,o,sc,zz,f32(2.2/sc),f32(0),1,one,tl0)
        if two: Mx,o,sc,zz=kept(('ao',k,1),lambda:dirmap(V,F1,d,ao_res,2)); _lookup(Pl,Nl,Mx,o,sc,zz,f32(2.2/sc),f32(0),1,one,tl1)
        c=np.maximum(Nl@d,0)*(0.55+0.45*max(0,float(d@upv))); ao+=one*c; wt+=c
    ao=cv2.resize(cv2.GaussianBlur(ao/np.maximum(wt,1e-6),(0,0),1.0),(w,h),interpolation=cv2.INTER_LINEAR); say('open sky'); del Pl,Nl,one,wt
    # -- what each thing is made of
    alb=np.zeros((h,w,3),f32); Hh=np.zeros((h,w),f32); mark=np.zeros((h,w),f32); gloss=np.zeros((h,w),f32); glow=np.zeros((h,w,3),f32); sub=np.zeros((h,w),np.int32); ew=np.ones((h,w),f32); ha=np.ones((h,w),f32); lmp=np.ones((h,w),f32)
    order=np.argsort(grp.ravel(),kind='stable'); gs=grp.ravel()[order]; yx=None
    for g,(mat,args) in enumerate(groups):
        a,b=np.searchsorted(gs,[g,g+1]); 
        if a==b: continue
        ix=np.sort(order[a:b]); S=Surf(); S.P=P.reshape(-1,3)[ix]; S.N=N.reshape(-1,3)[ix]; S.R=Q.reshape(-1,3)[ix]; S.UV=U.reshape(-1,2)[ix]; S.seed=sd.ravel()[ix]; S.ao=ao.ravel()[ix]; S.cav=cav.ravel()[ix]; S.curv=curv.ravel()[ix]; S.obj=obj.ravel()[ix]; S.fp=fp.ravel()[ix]; S.px=px
        S.x=(ix%w)/px+cam.x0; S.y=(ix//w)/px+cam.y0; ar=dict(args); e_=ar.pop('edge',1.0); hh_=ar.pop('hatch',1.0); lm_=ar.pop('lamp',1.0); fn=(mats or {}).get(mat) or getattr(M_,mat); o=fn(S,**ar)
        alb.reshape(-1,3)[ix]=o['col']; ew.ravel()[ix]=e_; lmp.ravel()[ix]=lm_; ha.ravel()[ix]=hh_*o.get('hatch',1.0)
        for k,A in (('h',Hh),('ink',mark),('gloss',gloss),('sub',sub)):
            if k in o: A.ravel()[ix]=o[k]
        if 'glow' in o: glow.reshape(-1,3)[ix]=o['glow']
    del order,gs,Q,U,sd; say('materials',len(groups))
    N2=np.empty_like(N); _bump(P,N,Hh,obj,N2)
    # -- light
    t=amb*(0.25+0.75*ao)*(1-0.55*cav); vdir=(eye-P); vdir/=np.maximum(np.linalg.norm(vdir,axis=2,keepdims=True),1e-6); cl=[]
    for iL,L in enumerate(lights):
        vis=np.ones((h,w),f32); lsoft=L.get('soft',5)
        if L['kind']=='dir':
            l=unit(L['d']); 
            if L.get('cast',True): Mx,o,sc,zz=kept(('sh',iL,0),lambda:dirmap(V,F,l,sh_res)); _lookup(P,N,Mx,o,sc,zz,f32(1.6/sc),f32(lsoft),12,vis,tid if not two else np.where(top==0,tid,-1).astype(np.int32))
            if two and L.get('cast',True): Mx,o,sc,zz=kept(('sh',iL,1),lambda:dirmap(V,F1,l,sh_res)); _lookup(P,N,Mx,o,sc,zz,f32(1.6/sc),f32(lsoft),12,vis,np.where(top>0,tid,-1).astype(np.int32))
            nd=N2@l; k=np.maximum(nd,0)*vis; hv=vdir+l
        else:
            p=f32(L['p']); d=p-P; dl=np.linalg.norm(d,axis=2); d/=np.maximum(dl,1e-6)[...,None]
            if L.get('cast',True): Mx,ff,zz=kept(('pt',iL),lambda:ptmap(V,F,p,min(2048,sh_res))); _ptlook(P,N,p,Mx,ff,zz,f32(L.get('bias',1.5)),f32(lsoft),12,vis,tid)
            nd=np.einsum('ijk,ijk->ij',N2,d); wr=L.get('wrap',0.15); k=np.clip((nd+wr)/(1+wr),0,1)*vis*np.clip(1-(dl/L['r'])**2,0,1)**2/(1+(dl/(L['r']*0.35))**2)*1.6; hv=vdir+d
        hv/=np.maximum(np.linalg.norm(hv,axis=2,keepdims=True),1e-6); sp=np.maximum(np.einsum('ijk,ijk->ij',N2,hv),0)**38*vis*gloss*(nd>0)
        if L.get('col') is None: t+=(k+sp*1.3)*L['i']
        else: cl.append(((k*L['i']+sp*L['i']*1.0)*lmp,hexc(L['col'])))
        del vis,hv,sp
    t*=exposure; say('light'); del vdir,N2,gloss,cav,curv,ao
    jit=fbm(P.reshape(-1,3),1/26,1/26,1/26,3,seed).reshape(h,w)*0.035; cm=np.zeros((h,w),f32)
    if calm is not None: cm=cv2.resize(calm.astype(f32),(w,h),interpolation=cv2.INTER_LINEAR)
    t2=t+jit*(1-cm); rgb=np.zeros((h,w,3),f32); _tone(alb,t2,f32(T),f32(soft),f32(cont),hexc(shadowTint),hexc(keyTint),f32(deep),tid,rgb); tl=t2.copy()
    for k,c in cl:
        k=k+jit*np.minimum(1,k*8); lv=0.34*ss(0.07-soft,0.07+soft,k)+0.33*ss(0.25-soft,0.25+soft,k)+0.33*ss(0.55-soft,0.55+soft,k); lv=(lv*(1-cont)+cont*np.clip(k,0,1)); lv=(lv*(1-cm)+cm*0.42*(1-np.exp(-1.5*np.maximum(k-jit*np.minimum(1,k*8),0))))[...,None]; rgb=rgb*(1+lv*(c*1.45-0.25))+lv*c*(0.03+0.12*alb); tl=np.maximum(tl,k*0.9)
        del k,lv
    cl=bool(cl); del alb,jit
    if cl: rgb=np.where(rgb>0.74,0.74+0.26*np.tanh((rgb-0.74)/0.26*0.75),rgb).astype(f32)      # pale things near a flame keep their drawing
    # -- pen
    hm=np.zeros((h,w),f32); _hatch(P,N,np.maximum(t2,tl*0.8),fp,tid,f32(hatch[0]),f32(hatch[1]),f32(hatch[2]),f32(hatch[3]),ha,cm,seed,hm); inkc=hexc(ink)
    rgb+=(inkc-rgb)*(hm*hatchInk)[...,None]; rgb+=(inkc-rgb)*np.clip(mark,0,1)[...,None]; say('hatching'); del hm,mark,t2,t,ha,lmp
    E=np.zeros((3,h,w),np.uint8); _edges(P,N,obj,sub,tid,fp,f32(crease),E); del sub,fp,tid
    if not keep and post is None: del P,N
    la=np.zeros((h,w),f32); mod=1+0.42*img_noise(h,w,46,seed+1,2,px)+0.18*img_noise(h,w,9,seed+2,2,px); sha=np.clip(1.25-tl*0.75,0.55,1.3)
    for k in (1,2): n=cv2.blur((E[k]>0).astype(np.uint8)*49,(7,7)); E[k][n<5]=0        # lone specks are noise, not drawing
    for k in range(3):
        if not E[k].any(): continue
        d,lab=cv2.distanceTransformWithLabels((E[k]==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); vv=np.zeros(lab.max()+1,f32); m=E[k]>0; vv[lab[m]]=E[k][m]/255*(np.minimum(ew[m],1.6)); r=line[k]*px*vv[lab]*mod*sha
        if k==2: r=np.where(img_noise(h,w,30,seed+9,2,px)>0.62,0,r)
        la=np.maximum(la,np.clip(r-d+0.75,0,1)*(1,0.95,0.8)[k]*(vv[lab]>0)); del d,lab
    rgb+=(inkc-rgb)*la[...,None]; rgb+=glow; del la,glow,mod,sha,E,ew; say('outlines')
    out={'hit':hit,'obj':obj,'t':tl,'P':P,'N':N} if keep else {'hit':hit}
    if post is not None: rgb=post(rgb,dict(hit=hit,obj=obj,P=P,N=N,t=tl,px=px,cam=cam))
    # -- the hand: everything trembles a little, and the paper has a tooth
    if wob:
        gx,gy=np.meshgrid(np.arange(w,dtype=f32),np.arange(h,dtype=f32)); a=wob*px; k=(1-0.8*cm)
        gx+=(img_noise(h,w,38,seed+21,2,px)*0.75+img_noise(h,w,6.5,seed+23,2,px)*0.42)*a*k; gy+=(img_noise(h,w,38,seed+22,2,px)*0.75+img_noise(h,w,6.5,seed+24,2,px)*0.42)*a*k
        rgb=cv2.remap(rgb,gx,gy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); out['hit']=cv2.remap(hit.astype(f32),gx,gy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if grit:
        r=np.random.default_rng(seed); g=r.standard_normal((h,w),dtype=f32); g2=cv2.resize(r.standard_normal((int(h/px/1.6)+1,int(w/px/1.6)+1)).astype(f32),(w,h),interpolation=cv2.INTER_LINEAR); g=(g*0.45+g2*0.9)*(1-0.55*cm)
        rgb=rgb*(1+g[...,None]*grit)+g[...,None]*grit*0.10
    out['rgb']=np.clip(rgb,0,1); import resource; say('done',w,h,'peak %.1f GB'%(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6)); return out
def render_tiled(scene, cam, W, H, px, calm=None, nx=4, ny=2, lap=24, **k):
    """the same picture in pieces, laid over each other by `lap` units and faded together: about 1 GB at 4800 x 2500 instead of 3.
    Returns uint8 rgb and the float32 mask of what is not empty."""
    global MAPS
    import noise; MAPS={}; h,w=int(round(H*px)),int(round(W*px)); out=np.zeros((h,w,3),np.float16); hit=np.zeros((h,w),f32); ws=np.zeros((h,w),np.float16); X0,Y0=cam.x0,cam.y0; cx=getattr(cam,'c',None); v=k.pop('verbose',True)
    sx,sy=calm is not None and calm.shape[1]/W, calm is not None and calm.shape[0]/H
    for j in range(ny):
        for i in range(nx):
            x0,x1=max(0,W*i//nx-lap),min(W,W*(i+1)//nx+lap); y0,y1=max(0,H*j//ny-lap),min(H,H*(j+1)//ny+lap); cam.x0,cam.y0=X0+x0,Y0+y0; noise.ORG[:]=[int(x0*px),int(y0*px)]
            c=None if calm is None else calm[int(y0*sy):int(y1*sy),int(x0*sx):int(x1*sx)]; o=render(scene,cam,x1-x0,y1-y0,px,calm=c,verbose=v and i+j==0,**k); r_=o['rgb']; hh,ww=r_.shape[:2]
            rmp=lambda n,a,b:np.minimum(np.clip((np.arange(n)+.5)/(2*lap*px),0,1) if a else np.ones(n),np.clip((n-np.arange(n)-.5)/(2*lap*px),0,1) if b else np.ones(n)); m=(rmp(hh,j>0,j<ny-1)[:,None]*rmp(ww,i>0,i<nx-1)[None]).astype(f32)
            a,b=int(round(y0*px)),int(round(x0*px)); out[a:a+hh,b:b+ww]+=(r_*m[...,None]).astype(np.float16); hit[a:a+hh,b:b+ww]+=o['hit'].astype(f32)*m; ws[a:a+hh,b:b+ww]+=m.astype(np.float16); del o,r_,m
            if v: print(f'  piece {j*nx+i+1} of {nx*ny}',flush=True)
    MAPS=None; noise.ORG[:]=[0,0]; cam.x0,cam.y0=X0,Y0; rgb=np.empty((h,w,3),np.uint8)
    for y in range(0,h,250): q=np.maximum(ws[y:y+250].astype(f32),1e-3); rgb[y:y+250]=np.clip(out[y:y+250].astype(f32)/q[...,None]*255+.5,0,255).astype(np.uint8); hit[y:y+250]/=q
    import resource; print('  peak %.1f GB'%(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6)); return rgb,hit
def save(path, rgb, a=None, q=90):
    from PIL import Image
    i=(np.clip(rgb,0,1)*255+0.5).astype(np.uint8)
    if a is not None: i=np.dstack([i,(np.clip(a,0,1)*255+0.5).astype(np.uint8)])
    im=Image.fromarray(i); im.save(path,quality=q,method=4) if str(path).endswith('webp') else im.save(path)
