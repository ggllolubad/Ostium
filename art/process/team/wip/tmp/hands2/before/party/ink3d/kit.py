"""Things made with mesh.py that more than one picture needs: nails, straps, walls, the shop panels' frame."""
import numpy as np, mesh as M
from mesh import box,hull,cut,add,prism,lathe,tube,curve,sheet,field,rough_poly,join
def rnd(seed): return np.random.default_rng(int(abs(seed*1000)+(seed<0)))
def nail(x,y,z,r=5,seed=0,tone='#34353b',flat=False):
    """a forged rose-head: four or five struck facets, never a disc"""
    g=rnd(seed); k=g.integers(4,6); a0=g.uniform(0,6); P=[(np.cos(a0+i*2*np.pi/k)*r*g.uniform(.85,1.1),np.sin(a0+i*2*np.pi/k)*r*g.uniform(.85,1.1),.3,.8) for i in range(k)]+[(g.uniform(-1,1),g.uniform(-1,1),r*(.25 if flat else .55),1)]
    m=hull(P,6).move(x,y,z); m.crease=20; return m.setup('iron',tone=tone,size=5,rust=.35)
def strap(pts,w,z=0,t=5,seed=0,tone='#3b3c43',rust=.5,nails=(),r=5,tip='spear',obj=None,bright=.5):
    """an iron band along a line of points (x,y), its ends drawn out; nails = places 0..1 along it"""
    p=curve(np.asarray(pts,float),24) if len(pts)>2 else np.linspace(pts[0],pts[1],24); d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True); n=np.stack([-d[:,1],d[:,0]],1); hw=np.full(24,w/2.0)
    g=rnd(seed); hw*=1+g.uniform(-.06,.06,24); L=[p+n*hw[:,None],(p-n*hw[:,None])[::-1]]
    ends=lambda c,dr,nn:[c+nn*w*.62+dr*w*.25, c+nn*w*.42+dr*w*.7, c+dr*w*1.25, c-nn*w*.42+dr*w*.7, c-nn*w*.62+dr*w*.25] if tip=='spear' else [c+nn*w*.3+dr*w*.18,c-nn*w*.3+dr*w*.18]
    poly=np.concatenate([L[0],ends(p[-1],d[-1],n[-1]),L[1],ends(p[0],-d[0],-n[0])]); o=[prism(poly,t,1.6,2,L=9).dent(.7,11,seed).move(0,0,z).setup('iron',tone=tone,rust=rust,bright=bright)]
    if obj: o[0].obj=obj
    for i,q in enumerate(nails): c=p[int(q*23)]; o.append(nail(c[0],c[1],z+t-.6,r,seed*31+i))
    return o
def plank(x0,y0,x1,y1,z=0,d=14,seed=0,r=2.5,mat='oak',dent=.9,L=16,**k):
    """a board between two corners; the grain runs along its longer side"""
    w,h=x1-x0,y1-y0; m=box(max(w,h),min(w,h),d,r,L=L).dent(dent,34,seed,2,(.35,1,1)); 
    if h>w: m.rot('z',90)
    return m.move((x0+x1)/2,(y0+y1)/2,z).setup(mat,seed=seed*7.31%911,**k)
def boards(x0,y0,x1,y1,n,z=0,d=14,seed=0,gap=1.5,vert=False,vary=.12,step=1.5,tones=('#6b4a2e',),**k):
    """a boarded table top or wall: n boards of different widths, not one the same height"""
    g=rnd(seed); w=g.uniform(.75,1.3,n); w=np.concatenate([[0],np.cumsum(w/w.sum())]); o=[]
    for i in range(n):
        a,b=w[i],w[i+1]; q=(x0+(x1-x0)*a+gap/2,y0,x0+(x1-x0)*b-gap/2,y1) if vert else (x0,y0+(y1-y0)*a+gap/2,x1,y0+(y1-y0)*b-gap/2); o.append(plank(*q,z=z+g.uniform(-step,step),d=d,seed=seed*13+i,tone=tones[g.integers(len(tones))],**k))
    return o
def wall(x0,y0,x1,y1,z=-40,course=(46,70),stone=(60,150),joint=5,depth=30,seed=0,rough=6,bevel=9,irregular=.5,mat='stone',**k):
    """rubble brought to courses: every stone its own outline and height, corners knocked off, small ones packed between; mortar behind"""
    g=rnd(seed); o=[field(x0,y0,x1,y1,9,lambda x,y:x*0+z+depth*.68).setup('mortar',seed=seed)]; y=y0; tn=k.pop('tones',('#6d6353',))
    while y<y1:
        h=g.uniform(*course); h=min(h,y1-y+8) if y1-y>course[0]*.6 else y1-y+8; x=x0-g.uniform(0,stone[0])
        while x<x1:
            w=g.uniform(*stone)*(1.0 if h<course[1]*.9 else 1.15); parts=[(y,y+h)] if g.random()>.16*irregular*2 or h<course[1]*.7 else [(y,y+h*g.uniform(.4,.6))]; 
            if len(parts)==1 and g.random()<.12: parts=[(y,y+h)]
            elif len(parts)==1 and parts[0][1]<y+h-1: parts.append((parts[0][1],y+h))
            for a,b in parts:
                j=joint/2; q=irregular*(b-a)*.16; X0,X1,Y0,Y1=x+j,x+w-j,a+j,b-j; u=lambda:g.uniform(0,1)
                c=[(X0+q*u(),Y0+q*u()*.7),(X0+(X1-X0)*g.uniform(.3,.7),Y0+q*u()*.5),(X1-q*u(),Y0+q*u()*.7),(X1-q*u()*.5,(Y0+Y1)/2),(X1-q*u(),Y1-q*u()*.7),(X0+(X1-X0)*g.uniform(.3,.7),Y1-q*u()*.5),(X0+q*u(),Y1-q*u()*.7),(X0+q*u()*.5,(Y0+Y1)/2)]
                if g.random()<.4*irregular+.1: i=[0,2,4,6][g.integers(4)]; e=np.array(c[i]); s=min(w,b-a)*g.uniform(.12,.3); m=np.array([(X0+X1)/2,(Y0+Y1)/2]); sg=np.sign(m-e); c[i:i+1]=[tuple(e+[0,sg[1]*s]),tuple(e+[sg[0]*s,0])] if i in(0,4) else [tuple(e+[sg[0]*s,0]),tuple(e+[0,sg[1]*s])]
                d=depth*g.uniform(.75,1.15); sd=int(g.integers(1,99999)); 
                try: m=prism(rough_poly(c,rough*.35,9,sd,26),d,min(bevel*g.uniform(.7,1.2),(b-a-joint)*.27),3,L=11).dent(rough*.42,30,sd).move(0,0,z)
                except Exception: continue
                m.V[:,2]+=((m.V[:,0]-x-w/2)*g.uniform(-.05,.05)+(m.V[:,1]-(a+b)/2)*g.uniform(-.09,.09))*(m.V[:,2]>z+3); m.R=m.V.copy(); o.append(m.setup(mat,seed=sd%997,tone=tn[g.integers(len(tn))],**k))
            x+=w
        y+=h
    return o
def ropeline(pts,r=3.4,n=90,tone='#9a8258',seg=10): return tube(curve(pts,n),r,seg).setup('rope',tone=tone,lay=r*1.35)
def hook(x,y,z=0,s=1.0,seed=0,turn=0,yaw=40,tone='#34353b'):
    """a forged wall hook: a leaf nailed to the timber, a stem that comes out and curls up"""
    g=rnd(seed); q=curve([(0,-14,3),(0,2,4),(0,13,8),(g.uniform(-1,1),20,15),(0,17,22),(0,9,24)],26)*[s,s,s]; rr=np.interp(np.linspace(0,1,26),[0,.35,.9,1],[3.4,3.0,2.2,1.4])*s; t=tube(q,rr,9).rot('y',yaw)
    lf=prism(np.array([(-5,-15),(0,-24),(5,-15),(4,-4),(-4,-4)])*s,3,1.2,2,L=6); o=[join([lf,t]).rot('z',turn).move(x,y,z).setup('iron',tone=tone,rust=.4), nail(x,y-13*s,z+3*s,3.2*s,seed)]; return o
