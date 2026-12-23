"""Modelling for ink3d. World = stage units: x right, y DOWN, z toward the viewer (z 0 = the plane the game writes on).
A Mesh carries V (points), F (triangles), R (rest points: the thing's own coordinates, which its material is grown in, so grain
and weave stay with the thing when it is bent, turned or moved), and per face a material name, an object number and a seed."""
import numpy as np, numba as nb, manifold3d as m3
from noise import fbm
f32 = np.float32
_oid = [0]

class Mesh:
    def __init__(s, V, F, R=None, UV=None):
        s.V = np.asarray(V, f32).reshape(-1,3); s.F = np.asarray(F, np.int32).reshape(-1,3)
        s.R = s.V.copy() if R is None else np.asarray(R, f32); s.UV = np.zeros((len(s.V),2),f32) if UV is None else np.asarray(UV,f32)
        s.crease = 38.0; s.mat = None; s.obj = None; s.seed = None; s.N = None; s.args = {}
    def copy(s):
        o = Mesh(s.V.copy(), s.F.copy(), s.R.copy(), s.UV.copy()); o.crease = s.crease; o.mat = s.mat; o.seed = s.seed; o.obj = s.obj; o.args = dict(s.args); return o
    # -- placing (rest coordinates do not move)
    def move(s, x=0, y=0, z=0): s.V = s.V + f32([x,y,z]); return s
    def scale(s, x, y=None, z=None): s.V = s.V*f32([x, x if y is None else y, x if z is None else z]); return s
    def rot(s, ax, deg, at=(0,0,0)):
        """turn about an axis: 'z' turns in the picture (positive = clockwise on screen), 'x' tips the top toward (+) or away, 'y' turns like a door"""
        a = np.deg2rad(deg); c, n = np.cos(a), np.sin(a); p = f32(at)
        M = {'x':[[1,0,0],[0,c,-n],[0,n,c]], 'y':[[c,0,n],[0,1,0],[-n,0,c]], 'z':[[c,-n,0],[n,c,0],[0,0,1]]}[ax]
        s.V = ((s.V-p) @ f32(M).T + p).astype(f32); return s
    def warp(s, fn): s.V = np.asarray(fn(s.V.copy()), f32); return s
    def rest(s): s.R = s.V.copy(); return s          # start the material's coordinates here
    def restmove(s, x=0, y=0, z=0): s.R = s.R + f32([x,y,z]); return s
    def restswap(s, order): s.R = s.R[:, list(order)]; return s     # e.g. (1,0,2): the grain runs down instead of across
    def refine(s, L):
        """split long edges so there is something to bend or dent"""
        for _ in range(12):
            E = np.sort(np.concatenate([s.F[:,[0,1]],s.F[:,[1,2]],s.F[:,[2,0]]]),1); d = np.linalg.norm(s.V[E[:,0]]-s.V[E[:,1]],axis=1)
            if d.max() <= L*1.45: break
            key = E[:,0].astype(np.int64)*len(s.V)+E[:,1]; u, inv = np.unique(key, return_inverse=True)
            ln = np.zeros(len(u),f32); ln[inv] = d; sp = ln > L; idx = np.full(len(u),-1,np.int64); idx[sp] = len(s.V)+np.arange(sp.sum())
            a = u[sp]//len(s.V); b = u[sp]%len(s.V)
            for k in ('V','R','UV'):
                A = getattr(s,k); setattr(s,k,np.concatenate([A,(A[a]+A[b])/2]).astype(f32))
            m = idx[inv].reshape(3,-1).T.astype(np.int32).copy(); s.F = _split(s.F, m)
        return s
    def dent(s, amp, size, seed=0, octv=3, aniso=(1,1,1)):
        """push the skin in and out by noise: hammered, chipped, hand-made. size = units per bump"""
        N = vnormals(s.V, s.F); n = fbm(s.R, aniso[0]/size, aniso[1]/size, aniso[2]/size, octv, seed)
        s.V = (s.V + N*(n*amp)[:,None]).astype(f32); return s
    def wob(s, amp, size, seed=0):
        """a slow wander of the whole thing in all three directions: nothing is ruled"""
        d = np.stack([fbm(s.V,1/size,1/size,1/size,2,seed+k*7) for k in range(3)],1); s.V = (s.V+d*amp).astype(f32); return s
    def setup(s, mat, obj=None, seed=None, **args):
        if mat == 'rope' and args.get('lay',5) < 3.3: args.setdefault('edge', .5)      # thread and cord: a full pen line would swallow them
        s.mat = mat; _oid[0] += 1; s.obj = obj if obj is not None else _oid[0]; s.seed = seed if seed is not None else (s.obj*7919)%997; s.args = args; return s

@nb.njit(cache=True)
def _split(F, m):
    out = np.empty((len(F)*4,3), np.int32); n = 0
    for i in range(len(F)):
        a,b,c = F[i]; ab,bc,ca = m[i]
        k = (ab>=0)+(bc>=0)+(ca>=0)
        if k == 0: out[n]=(a,b,c); n+=1
        elif k == 3:
            out[n]=(a,ab,ca); out[n+1]=(ab,b,bc); out[n+2]=(ca,bc,c); out[n+3]=(ab,bc,ca); n+=4
        else:
            while not ((k==1 and ab>=0) or (k==2 and ca<0)): a,b,c,ab,bc,ca = b,c,a,bc,ca,ab
            if k == 1: out[n]=(a,ab,c); out[n+1]=(ab,b,c); n+=2
            else: out[n]=(ab,b,bc); out[n+1]=(a,ab,bc); out[n+2]=(a,bc,c); n+=3
    return out[:n]

def vnormals(V, F):
    c = np.cross(V[F[:,1]]-V[F[:,0]], V[F[:,2]]-V[F[:,0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:,k], c)
    return (N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)).astype(f32)

@nb.njit(cache=True, fastmath=True)
def _corner(V, F, cosc):
    m = len(F); fn = np.empty((m,3), np.float32); ar = np.empty(m, np.float32)
    for i in range(m):
        a = V[F[i,1]]-V[F[i,0]]; b = V[F[i,2]]-V[F[i,0]]
        x = a[1]*b[2]-a[2]*b[1]; y = a[2]*b[0]-a[0]*b[2]; z = a[0]*b[1]-a[1]*b[0]; l = np.sqrt(x*x+y*y+z*z)
        ar[i] = l; l = max(l,1e-12); fn[i,0]=x/l; fn[i,1]=y/l; fn[i,2]=z/l
    cnt = np.zeros(len(V)+1, np.int32)
    for i in range(m):
        for k in range(3): cnt[F[i,k]+1] += 1
    for i in range(len(V)): cnt[i+1] += cnt[i]
    pos = cnt.copy(); inc = np.empty(m*3, np.int32)
    for i in range(m):
        for k in range(3): inc[pos[F[i,k]]] = i; pos[F[i,k]] += 1
    N = np.empty((m,3,3), np.float32)
    for i in range(m):
        for k in range(3):
            v = F[i,k]; x=0.0; y=0.0; z=0.0
            for q in range(cnt[v],cnt[v+1]):
                j = inc[q]
                if fn[i,0]*fn[j,0]+fn[i,1]*fn[j,1]+fn[i,2]*fn[j,2] > cosc: x+=fn[j,0]*ar[j]; y+=fn[j,1]*ar[j]; z+=fn[j,2]*ar[j]
            l = np.sqrt(x*x+y*y+z*z)
            if l < 1e-12: N[i,k]=fn[i]
            else: N[i,k,0]=x/l; N[i,k,1]=y/l; N[i,k,2]=z/l
    return N

def corner_normals(me): return _corner(me.V.astype(f32), me.F, f32(np.cos(np.deg2rad(me.crease))))

def join(ms):
    """several meshes as one thing (one outline round the lot)"""
    n = 0; V=[];F=[];R=[];U=[]
    for m in ms: V.append(m.V); F.append(m.F+n); R.append(m.R); U.append(m.UV); n += len(m.V)
    o = Mesh(np.concatenate(V),np.concatenate(F),np.concatenate(R),np.concatenate(U)); o.crease = ms[0].crease; return o

# ---------------------------------------------------------------- solids
def from_m3(M, L=None):
    if L: M = M.refine_to_length(L)
    q = M.to_mesh(); return Mesh(np.array(q.vert_properties)[:,:3], np.array(q.tri_verts))
def box(w, h, d, r=3, L=None, seg=8):
    """a block with rounded edges, centred on x,y, its back at z 0. r = the rounding; L = longest edge after splitting"""
    r = min(r, w/2.01, h/2.01, d/2.01); s = m3.Manifold.sphere(r, seg)
    P = [s.translate((x,y,z)) for x in (-w/2+r,w/2-r) for y in (-h/2+r,h/2-r) for z in (r,d-r)]
    return from_m3(m3.Manifold.batch_hull(P), L)
def hull(balls, seg=10, L=None):
    """the skin stretched over balls [(x,y,z,r),...]: horns, feet, pegs, lumps, wedges"""
    return from_m3(m3.Manifold.batch_hull([m3.Manifold.sphere(b[3],seg).translate(b[:3]) for b in balls]), L)
def cut(a, *bs, L=None):
    """a with the b's cut out of it (solids made here, closed)"""
    A = to_m3(a)
    for b in bs: A = A - to_m3(b)
    return from_m3(A, L)
def add(a, *bs, L=None):
    A = to_m3(a)
    for b in bs: A = A + to_m3(b)
    return from_m3(A, L)
def to_m3(me): return me if isinstance(me, m3.Manifold) else m3.Manifold(m3.Mesh(me.V.astype(f32), me.F.astype(np.uint32)))
def _nrm(p):
    d = np.roll(p,-1,0)-p; d /= np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9); n = np.stack([d[:,1],-d[:,0]],1); q = np.roll(n,1,0)+n
    q /= np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-9); k = 1/np.clip((q*n).sum(1),0.5,1); return q*k[:,None]
def prism(poly, depth, bevel=2.5, steps=3, back=False, L=None):
    """a plate cut to an outline (list of x,y), `depth` thick from z 0, its front edge rounded off by `bevel`"""
    p = np.asarray(poly, np.float64)
    if ((np.roll(p,-1,0)[:,0]-p[:,0])*(np.roll(p,-1,0)[:,1]+p[:,1])).sum() > 0: p = p[::-1]
    n = _nrm(p); rings = [(0,0.0)] + [(bevel*(1-np.cos(t)), depth-bevel*(1-np.sin(t))) for t in np.linspace(0,np.pi/2,steps+1)]
    V=[];k=len(p)
    for ins,z in rings: q = p-n*ins; V.append(np.column_stack([q,np.full(k,z)]))
    F=[]
    for r in range(len(rings)-1):
        a=np.arange(k)+r*k; b=np.roll(np.arange(k),-1)+r*k; F += [np.stack([a,b,b+k],1), np.stack([a,b+k,a+k],1)]
    top = p-n*rings[-1][0]; T = np.array(m3.triangulate([top],1e-6)); F.append(T+(len(rings)-1)*k); F.append(np.array(m3.triangulate([p],1e-6))[:,::-1])
    o = Mesh(np.concatenate(V), np.concatenate(F)); return o.refine(L) if L else o
def lathe(prof, seg=48, cap=True, squash=1.0):
    """turned things. prof = [(radius, height)...] from the top down; the axis is y (down). Rest = the solid itself."""
    p = np.array(prof, np.float64); p[[0,-1],0] = np.where(p[[0,-1],0]<1, .01, p[[0,-1],0]); k = len(p); a = np.arange(seg)*2*np.pi/seg
    V = np.stack([(p[:,0,None]*np.cos(a)).ravel(), np.repeat(p[:,1],seg), (p[:,0,None]*np.sin(a)*squash).ravel()],1)
    i = np.arange(k-1).repeat(seg)*seg; j = np.tile(np.arange(seg),k-1); jn = (j+1)%seg
    F = np.concatenate([np.stack([i+j,i+seg+jn,i+seg+j],1), np.stack([i+j,i+jn,i+seg+jn],1)])
    if cap:
        n = len(V); V = np.concatenate([V,[[0,p[0,1],0],[0,p[-1,1],0]]]); s = np.arange(seg); q = (s+1)%seg; e=(k-1)*seg
        F = np.concatenate([F, np.stack([np.full(seg,n),q,s],1), np.stack([np.full(seg,n+1),e+s,e+q],1)])
    uv = np.stack([np.tile(a*p[:,0].max(),k), np.repeat(p[:,1],seg)],1); 
    if cap: uv = np.concatenate([uv,[[0,p[0,1]],[0,p[-1,1]]]])
    return Mesh(V,F,UV=uv)
def curve(pts, n=60, closed=False):
    """a smooth line through points (any dimension)"""
    p = np.asarray(pts, np.float64); k = len(p); m = k if closed else k-1; t = np.linspace(0,m,n,endpoint=not closed); i = np.minimum(t.astype(int),m-1); u = (t-i)[:,None]
    g = (lambda j: p[j%k]) if closed else (lambda j: p[np.clip(j,0,k-1)])
    a,b,c,d = g(i-1),g(i),g(i+1),g(i+2)
    return 0.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u**2+(3*b-a-3*c+d)*u**3)
def tube(path, r, seg=12, flat=1.0, closed=False, twist=0.0, ref=(0,0,1)):
    """a rod, rope, horn or strap along a 3D path. r = number or one radius per point; flat = thickness across `ref` (a strap: 0.2).
    Rest: x along the length, y and z across, so grain and lay run with it."""
    p = np.asarray(path, np.float64); n = len(p); r = np.broadcast_to(np.asarray(r,np.float64),(n,))
    t = np.gradient(p,axis=0) if not closed else np.roll(p,-1,0)-np.roll(p,1,0); t /= np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9)
    u = np.asarray(ref,np.float64); U=[]
    for i in range(n):
        u = u-t[i]*(u@t[i])
        if np.linalg.norm(u) < 1e-3: u = np.cross(t[i],[0.3,1,0.2])
        u = u/np.linalg.norm(u); U.append(u)
    U = np.array(U); W = np.cross(t,U); s = np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]); a = np.arange(seg)*2*np.pi/seg
    A = a[None,:]+(s*twist)[:,None]; cu = np.cos(A)*flat; cw = np.sin(A)
    V = p[:,None]+r[:,None,None]*(cu[...,None]*U[:,None]+cw[...,None]*W[:,None])
    R = np.stack([np.repeat(s,seg).reshape(n,seg), r[:,None]*np.sin(a)[None], r[:,None]*np.cos(a)[None]],-1); UV = np.stack([np.repeat(s,seg), np.tile(a,n)],1)
    V = V.reshape(-1,3); R = R.reshape(-1,3); m = n if closed else n-1; i = np.arange(m).repeat(seg); j = np.tile(np.arange(seg),m); jn=(j+1)%seg; i2=(i+1)%n
    F = np.concatenate([np.stack([i*seg+j,i2*seg+jn,i2*seg+j],1), np.stack([i*seg+j,i*seg+jn,i2*seg+jn],1)])
    if not closed:
        k=len(V); V=np.concatenate([V,p[[0]],p[[-1]]]); R=np.concatenate([R,[[0,0,0]],[[s[-1],0,0]]]); UV=np.concatenate([UV,[[0,0]],[[s[-1],0]]]); q=np.arange(seg); qn=(q+1)%seg; e=(n-1)*seg
        F=np.concatenate([F,np.stack([np.full(seg,k),qn,q],1),np.stack([np.full(seg,k+1),e+q,e+qn],1)])
    o = Mesh(V,F,R,UV); x = np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); 
    if ((V[F].mean(1)-V.mean(0))*x).sum() < 0 and not closed: o.F = o.F[:,::-1].copy()
    return o
def sheet(fn, nu=60, nv=60, thick=0.0):
    """cloth, vellum, leather: fn(u,v) (arrays 0..1) -> x,y,z arrays. Rest = x,y as laid flat (pass a 6th..: fn may return x,y,z,rx,ry).
    thick > 0 gives it a back and an edge."""
    u,v = np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv)); q = fn(u,v); V = np.stack([np.broadcast_to(a,u.shape) for a in q[:3]],-1).reshape(-1,3)
    R = V.copy()
    if len(q) > 3: R = np.stack([np.broadcast_to(q[3],u.shape).ravel(),np.broadcast_to(q[4],u.shape).ravel(),np.zeros(nu*nv)],1)
    i = (np.arange(nv-1)[:,None]*nu+np.arange(nu-1)).ravel(); F = np.concatenate([np.stack([i,i+1,i+nu+1],1),np.stack([i,i+nu+1,i+nu],1)]); UV = np.stack([u.ravel(),v.ravel()],1)
    if thick:
        N = vnormals(V.astype(f32),F.astype(np.int32)); n=len(V); B=V-N*thick; e = np.concatenate([np.arange(nu),np.arange(1,nv)*nu+nu-1,(nv-1)*nu+np.arange(nu-2,-1,-1),np.arange(nv-2,0,-1)*nu]); en=np.roll(e,-1)
        F = np.concatenate([F,F[:,::-1]+n,np.stack([e,e+n,en+n],1),np.stack([e,en+n,en],1)]); V=np.concatenate([V,B]); R=np.concatenate([R,R-[0,0,thick]]); UV=np.concatenate([UV,UV])
    return Mesh(V,F,R,UV)
def field(x0, y0, x1, y1, step, fn=None):
    """a wall or table top as a grid; fn(x,y)->z"""
    nx=int((x1-x0)/step)+1; ny=int((y1-y0)/step)+1
    return sheet(lambda u,v:(x0+u*(x1-x0), y0+v*(y1-y0), fn(x0+u*(x1-x0),y0+v*(y1-y0)) if fn else u*0), nx, ny)
def rough_poly(poly, amp, step=8, seed=0, size=30):
    """an outline with its straight runs broken by hand: for prism()"""
    p=np.asarray(poly,np.float64); out=[]
    for a,b in zip(p,np.roll(p,-1,0)):
        k=max(1,int(np.linalg.norm(b-a)/step)); out+= [a+(b-a)*t for t in np.arange(k)/k]
    o=np.array(out); P=np.column_stack([o,np.full(len(o),seed*3.7)]).astype(f32); return o+np.stack([fbm(P,1/size,1/size,1,3,seed),fbm(P,1/size,1/size,1,3,seed+5)],1)*amp
