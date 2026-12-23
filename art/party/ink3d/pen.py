"""Ink and paint on a leaf or a slate: an RGBA picture (0..1) to hand to vellum(art=...) or slate(art=...). Units = stage units of the leaf."""
import numpy as np, cv2
from core import hexc
class Leaf:
    def __init__(s, w, h, k=3, seed=0): s.w,s.h,s.k=w,h,k; s.a=np.zeros((int(h*k),int(w*k),4),np.float32); s.g=np.random.default_rng(seed)
    def _lay(s, m, col, op):
        c=hexc(col); a=s.a; m=m*op; na=m+a[...,3]*(1-m); a[...,:3]=(c*m[...,None]+a[...,:3]*(a[...,3]*(1-m))[...,None])/np.maximum(na,1e-6)[...,None]; a[...,3]=na
    def line(s, pts, w=1.0, col='#2b1d12', op=.8, wob=.5, press=.35, closed=False):
        """one stroke of a pen: it trembles, and swells and thins"""
        p=np.asarray(pts,float); 
        if closed: p=np.vstack([p,p[:1]])
        d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]); n=max(2,int(d[-1]/2.2)); t=np.linspace(0,d[-1],n); q=np.stack([np.interp(t,d,p[:,i]) for i in (0,1)],1)
        if wob: nz=s.g.normal(0,1,(n,2)); ker=np.ones(9)/9; q+=np.stack([np.convolve(nz[:,i],ker,'same')[:n] for i in (0,1)],1)*wob*1.6
        ww=w*(1+press*np.sin(np.linspace(0,s.g.uniform(3,9),n)+s.g.uniform(0,6))); x0,y0=np.maximum((q.min(0)-w*2-2)*s.k,0).astype(int); x1,y1=np.minimum((q.max(0)+w*2+2)*s.k,[s.a.shape[1],s.a.shape[0]]).astype(int)
        if x1<=x0 or y1<=y0: return s
        m=np.zeros((y1-y0,x1-x0),np.uint8); Q=((q*s.k-[x0,y0])*16).astype(np.int32)
        for i in range(n-1): cv2.line(m,tuple(int(v) for v in Q[i]),tuple(int(v) for v in Q[i+1]),255,max(1,int(round((ww[i])*s.k))),cv2.LINE_AA,4)
        sub=s.a[y0:y1,x0:x1]; t_=Leaf.__new__(Leaf); t_.a=sub; Leaf._lay(t_,m.astype(np.float32)/255,col,op); return s
    def fill(s, pts, col, op=.8, soft=.4):
        P=np.asarray(pts,float); pad=soft*3+2; x0,y0=np.maximum((P.min(0)-pad)*s.k,0).astype(int); x1,y1=np.minimum((P.max(0)+pad)*s.k,[s.a.shape[1],s.a.shape[0]]).astype(int)
        if x1-x0<2 or y1-y0<2: return s
        m=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillPoly(m,[((P*s.k-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255
        if soft: m=cv2.GaussianBlur(m,(0,0),soft*s.k)
        n=cv2.resize(s.g.random((max(2,int((y1-y0)/s.k/14)),max(2,int((x1-x0)/s.k/14)))).astype(np.float32),(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC); t=Leaf.__new__(Leaf); t.a=s.a[y0:y1,x0:x1]; Leaf._lay(t,m*(.72+.4*n),col,op); return s
    def rules(s, x0, x1, y0, y1, step, col='#8a5a3a', op=.22, w=.6, vert=()):
        y=y0
        while y<=y1: s.line([(x0+s.g.uniform(-3,2),y+s.g.uniform(-.5,.5)),(x1+s.g.uniform(-2,4),y+s.g.uniform(-.5,.5))],w,col,op*s.g.uniform(.6,1.2),.25); y+=step
        for x in vert: s.line([(x,y0-14),(x+s.g.uniform(-1,1),y1+12)],w*1.2,col,op*1.5,.3)
        return s
    def pricks(s, x, y0, y1, step, op=.5):
        y=y0
        while y<=y1: s.line([(x+s.g.uniform(-.8,.8),y),(x+s.g.uniform(-.8,.8)+1.6,y+.4)],1.1,'#3a2614',op,0); y+=step
        return s
    def script(s, x, y, w, size=9, col='#3a2614', op=.6, dens=1.0, flip=False):
        """a line of close black minims that reads as writing at a glance and as nothing when read"""
        g=s.g; X=x; end=x+w; k=s.k; y0=max(0,int((y-size*2.4)*k)); y1=min(s.a.shape[0],int((y+size*1.4)*k)); m=np.zeros((max(1,y1-y0),s.a.shape[1]),np.uint8)
        def ln(q,wd): p=(np.asarray([((2*x+w-a) if flip else a,b) for a,b in q])*k-[0,y0])*16; cv2.polylines(m,[p.astype(np.int32)],False,255,max(1,int(round(wd*k*g.uniform(.8,1.2)))),cv2.LINE_AA,4)
        while X<end-size*2:
            for _ in range(g.integers(2,8)):
                r=g.random(); h=size*(1 if r<.7 else 1.9); up=r>.85; X+=size*g.uniform(.34,.5); ln([(X,y-(h if up else size)),(X+size*.06,y-size*.3),(X-size*.02,y+(0 if up or r<.7 else size*.8))],size*.17)
                if g.random()<.6: ln([(X,y-size*g.choice([.05,.95])),(X+size*.4,y-size*g.choice([.12,.8]))],size*.10)
                if X>end-size: break
            X+=size*g.uniform(.6,1.0)
        t=Leaf.__new__(Leaf); t.a=s.a[y0:y1]; Leaf._lay(t,m.astype(np.float32)/255,col,op); return s
    def vine(s, pts, col='#4a5a34', leaf=('#7c2a1c','#35506a','#5a6a34'), w=1.8, size=9, op=.8, gold=None, every=17):
        """a scrolling stem with curled shoots and leaves alternating off it"""
        import mesh as M; p=M.curve(np.asarray(pts,float),int(len(pts)*30)); s.line(p,w,col,op,.3); d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True); acc=0; side=1
        for i in range(1,len(p)):
            acc+=np.linalg.norm(p[i]-p[i-1])
            if acc>every*s.g.uniform(.8,1.25):
                acc=0; side=-side; n=np.array([-d[i,1],d[i,0]])*side; z=size*s.g.uniform(.8,1.3); a=np.linspace(0,1,14)[:,None]; th=a*4.0*side; sp=p[i]+z*1.25*(n*np.sin(np.minimum(a*2.2,1.57))+0)*(1)+z*.55*np.concatenate([np.sin(th)*side*0+a*d[i,0]*1.4,a*d[i,1]*1.4],1); s.line(sp,w*.65,col,op,.15)
                e=sp[-1]; c=leaf[s.g.integers(len(leaf))]; u=n*.6+d[i]*.8; u/=np.linalg.norm(u); v=np.array([-u[1],u[0]]); L=z*s.g.uniform(.75,1.1); lf=[e,e+u*L*.35+v*L*.42,e+u*L*.7+v*L*.25,e+u*L*1.25,e+u*L*.65-v*L*.32,e+u*L*.3-v*L*.38]; s.fill(lf,c,op,.2); s.line(lf+[lf[0]],w*.4,'#2a1a10',op,.15); s.line([e,e+u*L*1.0],w*.3,'#2a1a10',op*.7,.1)
                if gold and s.g.random()<.55: q=p[i]-n*size*.55; r=size*.2; k=s.g.uniform(0,1.5); s.fill([q+r*np.array([np.cos(k+b),np.sin(k+b)*.9]) for b in (0,1.3,2.5,3.8,5.1)],gold,.95,.1)
        return s
