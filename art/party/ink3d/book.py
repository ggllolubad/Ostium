"""Open books as things: boards, turned-in leather, a block of real leaves that step and cockle, a gutter, ribbons, clasps."""
import numpy as np, mesh as M
from kit import *
def leaf(xs, xe, y0, y1, z, seed, gut=46, dip=30, cock=2.0, curl=None, wav=2.0, torn=None, nu=70, nv=80, thick=.9, tilt=0.0):
    """one leaf from the spine xs out to its edge xe. Flat at height z where it is written on, falling into the gutter at the spine;
    curl=(corner -1|1, height): the outer top (-1) or bottom (1) corner has lifted. torn: list of (v, depth) bites in the outer edge"""
    g=rnd(seed); a,b,c,d,e=g.uniform(0,6,5); W=xe-xs; sg=np.sign(W); hs=[(t[0],t[1],g.uniform(.6,1.4)) for t in (torn or [])]
    def f(u,v):
        edge=wav*(np.sin(v*9+a)*.45+np.sin(v*23+b)*.3+np.sin(v*41+c)*.18)
        for vt,dp,q in hs: edge=edge-dp*np.exp(-np.abs((v-vt)/.012/q)**1.3)
        x=xs+sg*u*(np.abs(W)+edge); dist=np.abs(x-xs); o=np.minimum(np.minimum(1-u,1)*np.abs(W),np.minimum(v,1-v)*(y1-y0)); out=np.exp(-(o/42)**2)
        zz=z-dip*np.exp(-(dist/gut)**1.4)+5*np.exp(-((dist-gut*2.2)/(gut*1.3))**2)+cock*out*(np.sin(v*13+d)+.6*np.sin(u*11+v*5+e))+cock*.35*np.sin(u*5+v*7+a)+tilt*u; y=y0+v*(y1-y0)+wav*.7*(np.sin(u*7+b)+.4*np.sin(u*19+c))*(np.abs(v-.5)*2)**4*np.where(v<.5,-1,1)
        if curl: q=np.clip((u+(v if curl[0]>0 else 1-v)-1.72)/.28,0,1); zz=zz+curl[1]*q**2; x=x-sg*q**2*curl[1]*.8; y=y-curl[0]*q**2*curl[1]*.8
        return x,y,zz,(x-xs),y-y0
    return sheet(f,nu,nv,thick)
def block(s, xs, xe, y0, y1, n=7, z=0, depth=46, seed=0, step=2.7, tone='#cdb98c', top=None, topargs=None, gut=62, dip=42, age=.6, **k):
    """the leaves on one side of the spine, top one last. Lower leaves stand out a little further, none of them evenly"""
    g=rnd(seed); sg=np.sign(xe-xs)
    for i in range(n,-1,-1):
        o=i*step*g.uniform(.85,1.15)+g.normal(0,.5); q=i*step*.95+g.normal(0,.5); zi=z-depth*i/n; kw=dict(k) if i==0 else {}
        m=leaf(xs,xe+sg*o*(i>0),y0-q*(i>0)*.6,y1+q*(i>0),zi,seed*50+i,gut=gut+i*2.0,dip=dip*(1-i/n*.75),cock=kw.pop('cock',1.4) if i==0 else g.uniform(.4,1.5),wav=kw.pop('wav',1.8) if i==0 else g.uniform(1,2.6),nu=90 if i==0 else 46,nv=110 if i==0 else 56,**kw)
        a=dict(tone=tone,W=abs(xe-xs),H=y1-y0,age=age if i==0 else age*1.2,edge=.6 if i==0 else .42,gutter=1.0)
        if i==0 and topargs: a.update(topargs)
        s.put(m.setup('vellum',seed=seed*3+i,**a))
def cover(s, x0, x1, y0, y1, z=-62, seed=0, mat='leather', tone='#4a2a1c', d=13, spine=None, r=6, bevel=5, **k):
    """the boards under the leaves, leather drawn over wood; spine = x where they meet"""
    P=lambda a,b:rough_poly([(a,y0),(b,y0),(b,y1),(a,y1)],1.2,12,seed+int(a)%7,40)
    for i,(a,b) in enumerate(((x0,spine-9),(spine+9,x1))): s.put(prism(P(a,b),d,bevel,3,L=14).dent(1.0,30,seed+i).move(0,0,z).setup(mat,tone=tone,seed=seed*5+i,**k))
    s.put(box(34,y1-y0-6,d*.7,4,L=12).dent(1,24,seed).move(spine,(y0+y1)/2,z-2).setup(mat,tone=tone,seed=seed*5+3,**k))
def boss(x,y,z,sx,sy,seed=0,w=44,mat='brass',tone='#7d6230',**k):
    """a corner piece: a shaped plate turned over the board's corner with a struck lump in it (sx,sy point into the board)"""
    P=np.array([(-3,-3),(w,-3),(w*.92,w*.16),(w*.62,w*.24),(w*.5,w*.5),(w*.24,w*.62),(w*.16,w*.92),(-3,w)]); m=prism(rough_poly(P*[sx,sy],.8,6,seed,12),4,1.5,2,L=6).dent(.5,8,seed).move(x,y,z); g=rnd(seed)
    b=hull([(np.cos(a)*w*.13,np.sin(a)*w*.13,0,1) for a in np.arange(6)*1.047]+[(g.uniform(-1,1),g.uniform(-1,1),w*.15,2)],7).move(x+sx*w*.27,y+sy*w*.27,z+3); b.crease=22
    return [m.setup(mat,tone=tone,**k),b.setup(mat,tone=tone,**k),nail(x+sx*w*.72,y+sy*w*.08,z+4,2.6,seed),nail(x+sx*w*.08,y+sy*w*.72,z+4,2.6,seed+1)]
def ribbon(pts,w,seed=0,tone='#5e1a16',mat='cloth',flat=.12,**k):
    p=curve(pts,46); return tube(p,w/2,10,flat=flat,ref=(0,0,1)).dent(.5,14,seed).setup(mat,tone=tone,**({'weave':1.6} if mat=='cloth' else {}),**k)
def quill(x,y,z,ang,l=150,seed=0,tone='#b9ae98',tilt=6):
    """a goose feather, half its barbs stripped, its nib black"""
    g=rnd(seed); q=curve([(0,0,0),(l*.35,-3,0),(l*.7,-9,0),(l,-20,0)],50); sh=tube(q,np.interp(np.linspace(0,1,50),[0,.05,.4,1],[.7,1.9,1.7,.6]),8).setup('bone',tone='#a8987c'); o=[sh]
    for side in (1,-1):
        t0=.34 if side>0 else .5; P=[];n=40
        for i in range(n): t=t0+(1-t0)*i/(n-1); c=q[int(t*49)]; w=np.sin(np.clip((t-t0)/(1-t0),0,1)**.6*np.pi*.93)*(13 if side>0 else 7)*(1-(g.random()<.10)*g.uniform(.3,.8)); P.append((c[0]+w*.9,c[1]+side*w))
        base=[(q[int((t0+(1-t0)*i/(n-1))*49)][0],q[int((t0+(1-t0)*i/(n-1))*49)][1]) for i in range(n)]; V=np.array([(b[0],b[1],.6) for b in base]+[(p_[0],p_[1],2.2) for p_ in P]); F=np.concatenate([[(i,i+1,n+i+1),(i,n+i+1,n+i)] for i in range(n-1)]); m=M.Mesh(V,F); o.append(m.setup('feather',tone=tone))
    nib=hull([(0,0,0,.7),(12,-.6,0,2.0)],8).setup('coal'); o.append(nib)
    for m in o: m.rot('y',-tilt).rot('z',ang).move(x,y,z)
    return o
def candle(x,y,z=30,h=70,r=14,seed=0,tone='#c4b184',tilt=-28,drip=1.0,flame=1.0,dish=True,iron='#3a3a40'):
    """a tallow candle seen from a little above. (x,y) is where the FLAME stands: the game burns its own light there (shop_panel AMB)"""
    g=rnd(seed); o=[]; top=[(1,3),(r*.55,2.5),(r*.9,0),(r,3)]; body=[(r*(1+.04*g.normal()),t) for t in np.linspace(8,h,9)]; m=lathe(top+body,30).dent(.7,10,seed); a=np.arctan2(m.V[:,2],m.V[:,0]); m.V[:,1]+=np.where(m.V[:,1]<4,3.2*np.sin(a*2+seed),0); o.append(m.setup('wax',tone=tone))
    for i in range(int(6*drip)):
        t=g.uniform(-.2,3.3); l=g.uniform(.25,.9)*h; p=[(np.cos(t)*r*.98,2+g.uniform(0,3),np.sin(t)*r*.98),(np.cos(t)*r*1.08,l*.5,np.sin(t)*r*1.08),(np.cos(t+.1)*r*1.1,l,np.sin(t+.1)*r*1.1)]; o.append(tube(curve(p,14),np.interp(np.linspace(0,1,14),[0,.5,.9,1],[1.6,2.0,3.4,2.2]),7).setup('wax',tone=tone))
    o.append(tube(curve([(0,3,0),(.6,-3,0),(1.6,-8,0)],8),.9,6).setup('coal'))
    if dish: d=lathe([(6,h-6),(r+3,h-6),(r+4,h-2),(r+5,h+3),(r*2.1,h+6),(r*2.7,h+1),(r*2.8,h+3),(r*2.2,h+10),(4,h+12)],40,cap=False).dent(.8,14,seed+3); o.append(d.setup('iron',tone=iron,rust=.6)); pool=lathe([(.5,h-2),(r*1.35,h-1),(r*1.75,h+4)],30,cap=False).dent(1.4,9,seed); o.append(pool.setup('wax',tone=tone))
    for m in o: m.rot('x',tilt); m.args['lamp']=.3          # so near its own flame it would burn out
    if flame: f=tube(np.array([(0,2,0),(.4,-3,0),(0,-9,0),(-.8,-16,0),(-1.2,-24,0),(-.8,-31,0)])*flame,np.array([1.2,4.0,5.2,3.8,1.9,.3])*flame,12); f.UV=np.stack([f.V[:,0],np.clip(np.abs(f.V[:,0])/(5*flame)+np.clip(-f.V[:,1]/40/flame,0,1)*.5,0,1)],1); f.crease=80; o.append(f.setup('flame',edge=0,hatch=0))
    for m in o: m.move(x,y+12*flame,z)
    if flame:                                                     # the eye sees near things a little further out: put the seen flame, not the built one, on (x,y)
        c=(o[-1].V.max(0)+o[-1].V.min(0))/2; w=1-c[2]/2600; 
        for m in o: m.move(800+(x-800)*w-c[0],300+(y-300)*w-c[1])
    return o
