"""The people kit: heads with a skull under them, hair and beards, bare and gloved hands, cloth that hangs, boots. Units and axes as in parts.py.
Skin is material 26 (tan), 27 (fair), 28 (brown); its vertex number `wr` is blood under it (+: nose, cheeks, ears, knuckles) or stubble (-)."""
import numpy as np
from parts import *
TAN,FAIR,BROWN,DLEATH,BWOOL,HBLACK,HBROWN,HGREY,EYEW,WOOL,VELVET,WHITE,LIP,BOOTL,RAW=range(26,41)
def _lin(x,a,b): return np.clip((x-a)/(b-a),0,1)
# ====================================================================================================================== head
FACE0=dict(fem=0.,age=.35,jaw=1.,chin=1.,brow=1.,nose=1.,nose_w=1.,hump=.35,cheek=1.,hollow=.5,lips=1.,open=1.,frown=.25,mouth=0.,neck=1.,crook=0.)
class Head:
    """a head. C: the point between the eyes' level and the ears; yaw as fwd(); pitch + looks up; roll + leans to his right.
    Local axes: x out of the face, y up, z to his right (toward us when he faces right). About 100 high at sc=1, chin -50, crown +50, eyes at y -1.
    face numbers, see FACE0: fem age jaw chin brow nose nose_w hump cheek hollow lips open(eyes) frown mouth(+ up) neck crook(broken nose)"""
    def __init__(s,G,C,yaw=20.,pitch=0.,roll=0.,sc=.95,bone='head',skin=TAN,**face):
        s.G,s.C,s.sc,s.bone,s.skin=G,np.asarray(C,float),sc,bone,skin;s.f=dict(FACE0,**face);f=fwd(yaw);r=rgt(yaw);p=np.radians(pitch);u=UP
        f,u=f*np.cos(p)+u*np.sin(p),u*np.cos(p)-f*np.sin(p);q=np.radians(roll);r,u=r*np.cos(q)-u*np.sin(q),u*np.cos(q)+r*np.sin(q);s.F,s.U,s.R=f,u,r;s.A=np.stack([f,u,r]);s._w={}
    def P(s,x,y,z): x,y,z=np.broadcast_arrays(*(np.asarray(q,float) for q in (x,y,z)));return s.C+(x[...,None]*s.F+y[...,None]*s.U+z[...,None]*s.R)*s.sc
    def loc(s,p): return (np.asarray(p,float)-s.C)@s.A.T/s.sc
    # ---- the solid, local units
    def skull(s,p):
        """the bald head without its features: what hair, caps and hoods lie on"""
        f=s.f;q=np.stack([p[...,0],p[...,1],np.sqrt(p[...,2]**2+1.)],-1);E=lambda c,r:sd_ell(q,c,np.eye(3),r);fe=f['fem']
        d=E((-7,15,0),(40,35,33.5-1.5*fe));d=smin(d,E((12,14,0),(29,31,29.5-fe)),8);d=smin(d,E((-20,2,0),(26,26,28)),10)
        d=smin(d,E((16,-14,0),(22,28,24.5-2.*fe)),9);return d
    def base(s,p):
        f=s.f;fe=f['fem'];jw=f['jaw']*(1-.17*fe);q=np.stack([p[...,0],p[...,1],np.sqrt(p[...,2]**2+1.)],-1);E=lambda c,r:sd_ell(q,c,np.eye(3),r);K=lambda a,b,ra,rb=None:sd_cap(q,a,b,ra,rb)
        d=s.skull(p)
        d=smin(d,K((-2,-21,24.5*jw),(25,-42,10.5*jw),7.8,7.),9);d=smin(d,K((-3,-10,26*jw),(-2,-21,24.5*jw),7.,7.8),8)                                  # jaw
        d=smin(d,E((27,-34,0),(12.5,12,14*jw)),7);d=smin(d,E((31.5+2*f['chin'],-43.5,0),(8.-1.2*fe,7.*f['chin'],(11.5-3.5*fe)*jw)),5)      # muzzle, chin
        d=smin(d,E((21,-11.5,20.5),(12.,6.4,8.8*f['cheek'])),7)                                 # cheekbone
        d=smin(d,K((12,-10,27.),(-4,-8,29.),3.,2.5),9)                                               # its arch to the ear
        d=-smin(-d,E((25,-27,29.5),(12,11,(5.2+3*f['hollow'])*(1-.55*fe)+.01)),6)                                # hollow under it
        d=-smin(-d,E((20,14,36),(13,12,6.)),7)                                                   # temple
        b=f['brow']*(1-.6*fe);d=smin(d,K((37.5,5.4,4),(28.5,7.4,22),3.6+1.9*b,3.4+1.1*b),4.5)       # brow ridge
        for z in (1,): d=-smin(-d,E((40.,-2.2,14.4),(11.,6.8,9.2)),3.6)                              # socket
        return d
    def face(s,p,fine=True):
        f=s.f;fe=f['fem'];nl=f['nose'];z0=p[...,2]-f['crook']*np.exp(-((p[...,1]+8)/7)**2);p=np.stack([p[...,0],p[...,1],z0],-1);d=s.base(p);q=np.stack([p[...,0],p[...,1],np.sqrt(z0**2+.35)],-1);E=lambda c,r:sd_ell(q,c,np.eye(3),r);K=lambda a,b,ra,rb=None:sd_cap(q,a,b,ra,rb);nw=f['nose_w']*(1-.18*fe)
        # nose: bridge, tip, wings, nostrils
        tx=46.5+4.5*nl-1.5*fe;ty=-16.8-7*(nl-1);d=smin(d,K((36.5,3,0),(41.+.8*f['hump'],-6,0),3.4*nw,3.7*nw),4);n=K((40.5+1.6*f['hump'],-5,0),(tx-3,ty+1,0),3.5*nw,4.3*nw);n=smin(n,E((tx-3.4,ty,0),(4.9,4.2,4.6*nw)),3)
        n=smin(n,E((tx-9.5,ty-1.8,5.6*nw),(5.,3.7,3.2*nw)),2.2);n=smin(n,K((38,ty-3,0),(tx-6,ty-3,0),4.5*nw,3.4*nw),3);d=smin(d,n,2.6);d=-smin(-d,E((tx-7.2,ty-5.6,3.6*nw),(3.4,2.6,1.7*nw)),.9)
        d=-smin(-d,K((tx-13.5,ty+1.,9.2*nw),(tx-10,ty-4.2,9.1*nw),1.1,1.0),1.6)
        # the fold from the nose's wing to the mouth, deeper with years; a pouch beside the mouth
        a=f['age'];d=-smin(-d,K((36,-19.5,13.),(33.5,-31.5,17.5),.35+1.55*a,.25+1.25*a),2.2)
        # lips
        m=f['mouth'];L=f['lips']*(1+.25*fe);my=-29.;d=smin(d,K((39.6,my+2.5,0),(38.4,my+2.9,3.4),2.5*L,2.4*L),2.);d=smin(d,K((38.6,my+2.7,3.),(32.5,my+.8+2.5*m,12.),2.4*L,.9*L),2.);d=smin(d,K((39.4,my-3.,0),(33.5,my-1.5+2*m,10.5),2.9*L,1.2*L),2.2)
        d=-smin(-d,K((43.4,my-.1,0),(40.6,my+.2,5.5),.55,.55),.7);d=-smin(-d,K((40.6,my+.2,5.5),(33.6,my+.2+3*m,13.2),.6,.75),.7);d=-smin(-d,K((41.6,-23.2,0),(42.5,-25.,0),.9,1.2),1.6);d=-smin(-d,E((41.,my-8.5,0),(3.6,2.4,8)),2.5)
        # eyes: lids over a ball, cut open
        ey=s.eye(1);c=V(ey[0],ey[1],ey[2]);r=s.er;d=smin(d,E(c-V(.6,0,0),(r+1.35,r+1.1,r+2.6)),2.4)
        if a>0: d=-smin(-d,K((36.5,-9.6,8.6),(30.5,-9.0,21.),.35+.8*a,.3+.5*a),1.8)                      # bag under it
        S=q[...,2]-c[2];y=q[...,1]-c[1];t=np.clip(1-(S/6.9)**2,0,1);up=(3.1*f['open'])*t**.62+.10*S;lo=-2.2*(.55+.45*f['open'])*t**.8+.10*S
        cr=np.abs(y-(up+2.1+.4*f['open']))-.32;d=-smin(-d,np.maximum(np.maximum(cr,np.abs(S)-7.4),(c[0]+2-q[...,0])),.9)
        cut=np.maximum(np.maximum(lo-y,y-up),np.maximum(np.abs(S)-6.8,c[0]+.5-q[...,0]));d=np.maximum(d,-cut)
        # a frown between the brows, lines on the forehead and at the eyes' corners
        fr=f['frown'];d=-smin(-d,K((41.5,2.,3.6),(38.8,11,4.6),.25+1.1*fr,.2+.5*fr),1.6)
        return d
    er=6.7
    def eye(s,side): return np.array([29.4,-1.6,14.2*side])
    def necked(s,base,r=22.):
        """local distance of the neck from under the skull to `base` (world: behind the pit between the collarbones)"""
        b=s.loc(base);r=r*s.f['neck'];top=V(-13,-12,0);fe=s.f['fem']
        def fn(p):
            q=np.stack([p[...,0],p[...,1],np.sqrt(p[...,2]**2+.5)],-1);d=sd_cap(q,top,b,r*.96,r*1.10);d=smin(d,sd_cap(q,V(-7,-15,26),b+V(13,-1,4),4.6,3.8),4);d=smin(d,sd_cap(q,V(-26,-4,9),b+V(-14,-4,16),9.,12.),8)   # the cord to the collarbone, the nape's muscle
            c=lerp(V(8,-30,0),b+V(12,0,0),.45);return smin(d,sd_ell(q,V(c[0]+r*.22-14*fe,c[1],0),np.eye(3),(3.6-2*fe,6,4)),5)
        return fn,b
    def meshed(s,h=1.15,cut=None,name='face',neck=None,r=22.,**k):
        """the face as one skin; blood and stubble as vertex numbers. beard: how far a shaved beard shows (0..1)"""
        G=s.G;beard=k.pop('beard',0.);lo=V(-50,-54,-36);hi=V(58,53,36);fc=s.face
        if s.f['jaw']>1.05: lo=lo-V(0,0,6*h);hi=hi+V(0,0,6*h)   # a broad jaw went out through the side of the box: a black hole under the ear
        if neck is not None: nf_,b_=s.necked(neck,r);fc=lambda p:smin(s.face(p),nf_(p),3.);lo=np.minimum(lo,b_-V(30,0,36));hi=np.maximum(hi,b_+V(10,0,10))
        fn=fc if cut is None else (lambda p:np.maximum(fc(p),cut(p)));Vv,F,N=mesh_sdf(fn,lo,hi,h);x,y,z=Vv.T;az=np.abs(z)
        w=.42*np.exp(-((x-48)/7)**2-((y+17)/6)**2-(z/8)**2)+.24*np.exp(-((x-27)/12)**2-((y+13)/8)**2-((az-21)/9)**2)+.55*np.exp(-((x-38)/7)**2-((y+29)/3.6)**2-(z/10.5)**4)+.10*np.exp(-((y-16)/9)**2)*(x>15)
        w+=.30*np.exp(-((x-34)/6)**2-((y+1.6)/4.6)**2-((az-14)/8)**2)
        if beard: w=w-beard*s.beard_mask(Vv)*1.
        tb=-.05*np.exp(-((x-36)/7)**2-((y+1)/7)**2-((az-14)/9)**2)*(1+.6*s.f['age'])
        uv=np.stack([np.arctan2(z,x+4)*36,y],1)*s.sc;G.add(s.C+(Vv*s.sc)@s.A,F,s.skin,s.bone,N=N@s.A,uv=uv,name=name,wr=w,tb=tb+k.pop('tb',0.),lw=k.pop('lw',.95),tint=.03,rnd=.5,**k)
    def stroke(s,P,w=.8,k=-.35,mat=LIP,n=16,off=.34,fn=None,**kw):
        """a pen line in the skin (a wrinkle, the mouth's slit, a scar's edge): local points, laid on the face, swelling and thinning"""
        if w<.2: return
        Q=s.out(spline(np.asarray(P,float),n),off,fn or s.face);u=np.linspace(0,1,n);s.G.tube(s.C+(Q*s.sc)@s.A,(np.sin(u*np.pi)**.6*w+.12)*s.sc,mat,s.bone,rb=.45*s.sc,up=nrm(Q-V(-2,2,0))@s.A,m=6,lw=0,name=kw.pop('name','line'),tint=0,tb=k,**kw)
    def lines(s,brow=1.,eyes=1.,fold=1.,mouth=1.):
        """the drawn lines of a face, by its age; the slit of the mouth"""
        a=max(s.f['age']-.12,0)*1.14;m=s.f['mouth'];g=s.f['frown']
        for z in (1,-1):
            s.stroke([(41.5,-29.1,0),(39.5,-28.8,z*5.),(35.6,-29.+1.6*m,z*10.2),(32.6,-29.4+3.2*m,z*13.6)],1.05*mouth,-.42)
            if fold*a>.05: s.stroke([(38.5,-17.5,z*9.6),(36,-22,z*13.4),(33.5,-28.5,z*16.4),(31,-34,z*17.4)],.35+.9*a*fold,-.16)
            if eyes*a>.05:
                s.stroke([(37.5,-6.2,z*7.6),(36,-8.4,z*12),(33,-8.6,z*17.5)],.3+.6*a*eyes,-.12)
                for d in (-1,0,1): s.stroke([(27.5,-1.2+d*1.4,z*22.8),(24.5,-1.4+d*2.8,z*25.6),(21,-1.6+d*4.2,z*27.6)],.10+.6*a*eyes,-.10)
            if g>.25: s.stroke([(41,3.,z*3.4),(41,7.5,z*3.6),(39.5,12,z*4.8)],.2+1.*g,-.18)
        if brow*a>.05:
            for y,l,dy in ((15.5,16,1.2),(21,18,.6),(26.5,13,-.4)): s.stroke([(40,y-1.4,-l),(42,y+dy,-l*.5),(43,y-dy*.8,0),(42,y+dy,l*.55),(40,y-1.8,l)],.12+.6*a*brow,-.06,n=26)
    def brows(s,mat=HBLACK,w=1.,lift=0.,frown=None,n=13,seed=4,gap=0):
        """eyebrows of short locks. lift: raised (+); frown: how far their inner ends are drawn down"""
        r=np.random.default_rng(seed);g=s.f['frown'] if frown is None else frown
        for z in (1,-1):
            for i in range(n):
                u=i/(n-1);Z=4.6+20.*u;y=6.4+lift+4.6*np.sin(min(u*1.35,1)*np.pi*.62)-3.2*g*(1-u)**1.5-3.8*u**3+r.normal()*.35;l=(4.+3.2*np.sin(u*np.pi)+r.random()*1.4);d=nrm(V(0,.95-1.25*u,.45+.9*u));o=V(48-8*u,y-1.2,z*Z);P=np.array([o,o+d*V(1,1,z)*l*.5,o+d*V(1,1,z)*l]);P=s.out(spline(P,7),np.linspace(.2,1.0,7))
                s.lock(P,[.75*w,1.25*w,.95*w,.15],[.7,1.0,.8,.2],mat,m=6,lw=.25,grp=930,name='brow',tint=.10)
    def beard_mask(s,p,cheek=0.,soft=2.5,gap=1.):
        """1 where a beard grows: along the jaw from the ear, up to the mouth's corners, over the lip"""
        x,y,z=p[...,0],p[...,1],np.abs(p[...,2]);line=np.interp(x,[-2,5,9,14,22,31,38,60],[8,2,-12,-19,-23.5,-23.,-20.5,-20.5])+cheek;m=ss(soft,-soft,y-line)*ss(-6,1,x)
        lip=np.exp(-(((x-39)/6)**4+((y+29.+1.4*(gap-1)*2)/(4.2*gap))**4+(z/(12.5+1.5*(gap-1)))**4));soul=np.exp(-((z/9)**4+((y+37)/3.)**4))*0;nose=ss(43,47,x)*ss(-22,-19,y);return np.clip(m-lip-nose-soul,0,1)
    def eyes(s,look=(0.,0.),iris=HBROWN,itb=0.,glint=True,lash=True):
        """look: degrees to his right, up"""
        G=s.G;r=s.er
        for sd in (1,-1):
            c=s.eye(sd);G.ball(s.P(*c),r*s.sc*.985,EYEW,s.bone,ax=s.A,nu=30,nv=22,lw=0,name='eye',tint=0,tb=.04);a,b=np.radians(look[0]),np.radians(look[1]);d=V(np.cos(a)*np.cos(b),np.sin(b),np.sin(a)*np.cos(b));g=nrm(d@s.A);u=perp(s.U,g);ax=np.stack([np.cross(u,g),u,g]);o=s.P(*c)
            G.ball(o+g*(r*s.sc*.90),(3.05*s.sc,3.05*s.sc,1.2*s.sc),iris,s.bone,ax=ax,nu=26,nv=12,lw=.25,name='iris',tint=0,tb=itb);G.ball(o+g*(r*s.sc*1.03),(1.65*s.sc,1.65*s.sc,.7*s.sc),BLACK,s.bone,ax=ax,nu=18,nv=8,lw=0,name='pupil',tint=0,tb=-.6)
            if glint: G.ball(o+g*(r*s.sc*1.13)+ax[1]*1.1*s.sc-s.R*1.2*s.sc,.62*s.sc,WHITE,s.bone,nu=8,nv=6,lw=0,name='glint',tint=0,tb=.9)
            if lash:
                S=np.linspace(-6.9,7.2,18);t=np.clip(1-(S/7.2)**2,0,1);y=3.1*s.f['open']*t**.62+.10*S+.35;x=np.sqrt(np.maximum((r+1.1)**2-S**2*.62-y**2,1.));Q=s.P(c[0]+x-.1,c[1]+y,sd*(14.2+S));G.tube(Q,np.interp(np.linspace(0,1,18),[0,.25,.7,1],[.25,.62,.78,.25])*s.sc,HBLACK,s.bone,m=6,lw=.2,name='lash',tint=0,tb=-.3)
    def ears(s,ring=0,tb=0.):
        """ring: 1 a ring in his right ear, -1 left"""
        G=s.G
        for sd in (1,-1):
            a=np.radians(24);n=V(np.sin(a)*-.0+.30,.06,1.);n=nrm(n);b=nrm(V(-1,.22,.30)-n*(V(-1,.22,.30)@n));u=np.cross(n,b);u=u if u[1]>0 else -u;O=V(-6.5,-6.,31.);A=np.stack([b,u,n])
            t=lambda x,y,z=0.:O+b*x+u*y+n*z;hx=spline(np.array([t(-3.2,1.5,2.2),t(-1.8,7,3.4),t(2.8,11.6,3.8),t(8.2,9.2,4.),t(9.8,3.2,3.8),t(7.6,-4.,3.2),t(3.2,-9.6,2.6)]),14);ah=spline(np.array([t(3.6,7.2,2.6),t(5.8,2.,3.2),t(3.8,-4.4,3.),t(.4,-6.6,2.6)]),8)
            def fn(p):
                q=np.stack([p[:,0],p[:,1],p[:,2]*sd],1);d=sd_ell(q,t(3.,1.,-.4),A,(7.6,11.2,2.2))
                for P,r0,r1,k in ((hx,1.7,2.0,1.),(ah,1.3,1.4,1.2)):
                    d=smin(d,np.min([sd_cap(q,P[i],P[i+1],r0+(r1-r0)*i/len(P)) for i in range(len(P)-1)],0),k)
                d=smin(d,sd_ell(q,t(-.2,-10.2,1.6),A,(3.9,4.2,2.3)),2.);d=smin(d,sd_cap(q,t(-4.,-.5,1.5),t(-3.6,-3.6,1.8),1.9,1.6),1.5);d=-smin(-d,sd_ell(q,t(.6,-1.2,3.4),A,(3.3,4.4,3.)),1.);return smin(d,sd_cap(q,t(-4,3,-2),t(-4,-6,-3),3.,2.6),2.5)
            m=O*V(1,1,sd);Vv,F,N=mesh_sdf(fn,m-V(16,18,10),m+V(14,18,10),.75);w=.38+0*Vv[:,0];G.add(s.C+(Vv*s.sc)@s.A,F,s.skin,s.bone,N=N@s.A,name='ear',wr=w,lw=.8,tint=.03,rnd=.5,tb=tb-.02);
            if ring==sd: G.ring(s.P(*(t(-.4,-15.,2.2)*V(1,1,sd))),s.F*.35+s.R*.2,3.6*s.sc,3.6*s.sc,.85*s.sc,BRASS,s.bone,n=26,m=7,lw=.6,name='earring',tb=.1)
    def neck(s,base,r=22.,bone='head',bone2='torso',beard=0.,tb=-.06):
        """from under the jaw to `base` (world: the pit between the collarbones, a little behind); r its half width in local units"""
        G=s.G;b=s.loc(base);r=r*s.f['neck'];top=V(-9,-20,0);fe=s.f['fem'];d_=nrm(b-top)
        def fn(p):
            q=np.stack([p[:,0],p[:,1],np.sqrt(p[:,2]**2+.5)],1);d=sd_cap(q,top,b,r*.93,r*1.12);d=smin(d,sd_cap(q,V(-6,-16,27),b+V(12,-2,4),5.,4.),4)      # the cord from ear to collarbone
            c=lerp(top,b,.56);d=smin(d,sd_ell(q,V(c[0]+r*.86,c[1],0),np.eye(3),(4.5*(1-.8*fe),6,4.5)),4);return np.minimum(d,1e9)
        lo=np.minimum(top,b)-V(34,14,36);hi=np.maximum(top,b)+V(36,6,36);hi[1]=-14;Vv,F,N=mesh_sdf(lambda p:np.maximum(fn(p),p[:,1]+16),lo,hi,1.7);w=ss(-22,-50,Vv[:,1]);bb=bone if bone==bone2 else {bone:1-w,bone2:w};wr=.12-(beard*ss(-52,-40,Vv[:,1])*ss(0,10,Vv[:,0]) if beard else 0)
        G.add(s.C+(Vv*s.sc)@s.A,F,s.skin,bb,N=N@s.A,uv=np.stack([np.arctan2(Vv[:,2],Vv[:,0]+4)*24,Vv[:,1]],1)*s.sc,name='neck',wr=wr,tb=tb,lw=1.,tint=.03,rnd=.5)
    # ---- hair. Every lock is a flat tapered body that follows the skull
    def out(s,p,off,fn=None,c=None):
        """points of space moved along the ray from inside the head until they stand `off` over the solid (local)"""
        fn=fn or s.base;c=V(-2,2,0) if c is None else c;d=nrm(p-c);a=np.full(len(p),5.);b=np.full(len(p),95.);off=np.broadcast_to(off,(len(p),))
        for _ in range(24): m=(a+b)/2;ins=fn(c+d*m[:,None])<off;a=np.where(ins,m,a);b=np.where(ins,b,m)
        return c+d*((a+b)/2)[:,None]
    def lock(s,P,w,t,mat,n=None,m=9,bone=None,tb=0.,lw=.6,grp=0,tint=.16,exp=2.4,c=None,**k):
        """P local path; w half width, t half thickness (arrays along it)"""
        P=np.asarray(P,float);o=nrm(P-(V(-2,2,0) if c is None else c));u=np.linspace(0,1,len(P));w=np.interp(u,np.linspace(0,1,len(np.atleast_1d(w))),np.atleast_1d(w));t=np.interp(u,np.linspace(0,1,len(np.atleast_1d(t))),np.atleast_1d(t));s.G.tube(s.C+(P*s.sc)@s.A,w*s.sc,mat,bone or s.bone,rb=t*s.sc,up=o@s.A,m=m,exp=exp,name=k.pop('name','lock'),lw=lw,tb=tb,grp=grp,tint=tint,**k)
    def comb(s,starts,end,off,w,t,mat,n=22,bow=0.,tuck=.0,grp=910,seed=1,wob=.8,fn=None,tb=0.,end_w=.5,**k):
        """locks combed from many starts to one place (a queue's tie, a parting's end). starts (n,3) local; end (3,) or (n,3)"""
        r=np.random.default_rng(seed);starts=np.asarray(starts,float);end=np.broadcast_to(np.asarray(end,float),starts.shape);u=np.linspace(0,1,n)
        for i,(a,b) in enumerate(zip(starts,end)):
            q=lerp(a,b,u[:,None]);ph=r.random()*6;q=q+V(0,1,0)*np.sin(u*np.pi)[:,None]*bow;q=q+np.cross(nrm(b-a),nrm(lerp(a,b,.5)))*(np.sin(u*5+ph)*wob*np.sin(u*np.pi))[:,None];o=np.interp(u,[0,.10,.85,1],[-.6,off,off,off*tuck+(1-tuck)*off])+r.random()*.9
            s.lock(s.out(q,o,fn),np.array([.35,.9,1.,1.,.9,end_w])*w*(.8+.4*r.random()),np.array([.4,1,1,1,.9,.7])*t,mat,grp=grp,tb=tb+r.normal()*.05,**k)
    def cap(s,mat,edge,off=1.6,h=1.7,name='scalp',tb=-.08,fn=None,to=None,**k):
        """hair as a close body over the skull where edge(p)<0 (local signed distance of the region); strands run toward `to` (local)"""
        fn=fn or s.base;f=lambda p:np.maximum(np.maximum(fn(p)-(off(p) if callable(off) else off),-(fn(p)+3.)),edge(p));Vv,F,N=mesh_sdf(f,V(-56,-56,-44),V(56,62,44),h);to=V(-38,-14,0) if to is None else np.asarray(to,float);d=Vv-to;ax=nrm(V(0,2,0)-to);a=np.arctan2(d@V(0,0,1),d@np.cross(ax,V(0,0,1)));s.G.add(s.C+(Vv*s.sc)@s.A,F,mat,s.bone,N=N@s.A,uv=np.stack([a*30,np.linalg.norm(d,axis=1)],1),name=name,tb=tb,lw=k.pop('lw',.9),**k)
    # ---- ready growths
    def hair_edge(s,p,line=None,peak=2.5):
        """<0 where hair grows on a head: over the brow, back at the temples, round the ear, down the nape"""
        x,y,z=p[...,0],p[...,1],np.abs(p[...,2]);L=np.interp(x,[-60,-33,-18,-13,-9,3,6,12.5,14.5,19,27,36,60],[-26,-24,-15,-4,8,11,7,6,13,23,29,27,27]) if line is None else np.interp(x,*line);return (L-peak*np.exp(-(z/6)**2)*ss(20,34,x)-y)*.8
    def slick(s,mat,tie,off=1.8,n=34,w=3.4,seed=3,line=None,rows=3,tb=0.,**k):
        """hair combed hard back from the hairline to a tie at the nape (local)"""
        s.cap(mat,lambda p:s.hair_edge(p,line),off=lambda p:.4+off*ss(0,-9,s.hair_edge(p,line)),to=tie,tb=tb-.10)
        L=([-26,-24,-15,-4,8,9,-5,-6,13,23,29,27,27]);r=np.random.default_rng(seed);S=[]
        for i in range(n):   # along the hairline from temple over the brow to temple; then again from higher up
            a=(i+.5)/n*2-1;t=abs(a);sg=np.sign(a);S.append(V(*[np.interp(t,[0,.25,.45,.62,.80,1],q) for q in ([39,35,26,17,13,10.5],[26,29,27,18,13,9.5])],sg*np.interp(t,[0,.25,.45,.62,.80,1],[0,12,22,26,28,29])))
        for q in range(1,rows): S+= [lerp(p,V(-8,52,0)*V(1,1,0)+V(0,0,p[2]*.55),.33*q)+r.normal(size=3)*1.5 for p in S[:n][::2] if p[1]>12]
        S+=[V(-22,-20,z*25) for z in (1,-1)]+[V(-30,-24,z*14) for z in (1,-1)]
        s.comb(S,tie,off,w,1.15,mat,seed=seed,tb=tb,lw=.5,**k);u=np.linspace(0,1,18)
        for z in (1,-1): # over the ear and down behind it: thin strands, each from its own place at the temple
            for i in range(11):
                v=i/10;a=V(12.5-4.5*v,10.5-6.5*v,z*29.);b=V(-3-1.*v,14.5-3.2*v,z*32);c=V(-15-2*v,6.5-7.*v,z*31);d=V(-28,-1-11*v,z*24);q=spline(np.array([a,b,c,d,np.asarray(tie,float)-V(0,5*v,0)]),18);o=np.interp(u,[0,.15,.9,1],[-.2,1.3,1.8,1.2])+.5*r.random();s.lock(s.out(q,o),np.array([.3,1.1,1.5,1.6,1.4,.6])*(.75+.5*r.random()),[.4,.9,1.,1.,.9,.6],mat,m=6,lw=.34,grp=k.get('grp',910),tb=tb+r.normal()*.07,name='lock',tint=.16)
            for i in range(9): # the whisker before the ear, thinning down into the beard
                v=i/8;q=spline(np.array([(10.-5.5*v,14.-4*v,z*29.5),(8.5-4.5*v,1.,z*30.5),(8.-4.*v,-8-2*r.random(),z*30.5)]),8);s.lock(s.out(q,np.linspace(.1,.9,8)),[.3,.85,.8,.15],[.3,.7,.6,.2],mat,m=5,lw=.22,grp=920,tb=tb+r.normal()*.07,name='beard lock')
    def beard(s,mat,length=9.,point=7.,cheek=0.,thick=3.2,n=150,seed=5,grey=None,full=1.,tb=0.,lipgap=1.):
        """a beard: length of its locks on the jaw, how much longer the chin's are (point). grey: a second stuff for some locks at the chin"""
        fn=s.face;mk=lambda p:s.beard_mask(p,cheek,gap=lipgap);r=np.random.default_rng(seed)
        f=lambda p:(lambda m,d:np.maximum(np.maximum(d-.55*thick*m**.6-(.9*point*np.exp(-((p[...,0]-34)/9)**2-(p[...,2]/9)**2-((p[...,1]+47)/7)**2)*full),-(d+3)),(.12-m)*6))(mk(p),fn(p));Vv,F,N=mesh_sdf(f,V(-8,-66,-37),V(54,8,37),1.25)
        s.G.add(s.C+(Vv*s.sc)@s.A,F,mat,s.bone,N=N@s.A,uv=np.stack([np.arctan2(Vv[:,2],Vv[:,0]-12)*22,Vv[:,1]+.4*Vv[:,0]],1),name='beard',tb=tb-.12,lw=.8)
        A=[]
        for i in range(n):
            u=r.random();v=r.random()**.8;th=(u*2-1)*1.75;c=V(9+22*np.cos(th)**1. if np.cos(th)>0 else 9+16*np.cos(th),-20-26*v,np.sin(th)*27);A.append((c,abs(th),v))
        A.sort(key=lambda q:q[0][1])
        for c,t,v in A:
            q=s.out(c[None],0.,fn,V(8,-22,0))[0]
            if mk(q[None])[0]<.35: continue
            ch=np.exp(-(t/.55)**2);l=(length*(.95+.45*v)+point*ch*v)*(.75+.5*r.random());d=nrm(V(.55-.45*ch,-1.,-.10*np.sign(q[2])*(1-ch))+r.normal(size=3)*.10);P=np.array([q,q+d*l*.35,q+d*l*.7,q+d*l]);P=spline(P,9);o=np.interp(np.linspace(0,1,9),[0,.3,1],[.25,.85,1.15])*thick*(.9+.35*r.random())
            base=s.out(P[:5],o[:5],fn,V(8,-22,0));P=np.vstack([base,base[-1]+(P[5:]-P[4])+0*P[5:]]);m=grey if grey is not None and v>.42 and .2<t<.62 and r.random()<.6 else mat
            g_=m is grey;s.lock(P,np.array([.6,1.3,1.35,.9,.12])*(.6 if g_ else 1.),[.7,1.2,1.1,.8,.2],m,m=6,lw=.24,grp=920,name='beard lock',tb=tb+r.normal()*.08-(.30 if g_ else 0),c=V(8,-22,0),tint=.14)
    def moustache(s,mat,w=15.,curl=2.,thick=1.8,n=8,seed=6,tb=.10):
        """two wings from under the nose; w how far out, curl how far their tips turn up"""
        r=np.random.default_rng(seed)
        for z in (1,-1):
            for i in range(n):
                v=i/(n-1);a=V(43.5,-22.2-2.4*v,z*(1.+1.2*v));b=V(41,-24.6-3.*v,z*6.);c=V(36.,-28.6-2.2*v,z*(w*.78));e=V(32.5,-29.+curl*(1.6-.6*v)-1.2*v,z*(w+2.+curl*.7-2*v))
                P=spline(np.array([a,b,c,e]),12);o=np.interp(np.linspace(0,1,12),[0,.4,.75,1],[.8,thick*1.3,thick*1.5,thick*2.2]);Q=s.out(P,o,s.face,V(10,-24,0));Q[-3:]+=V(.0,.0,z*.5);s.lock(Q,[.7,1.9,1.7,1.0,.15],[.7,1.5,1.4,.8,.2],mat,m=7,lw=.42,grp=940+(z>0),name='moustache',tb=tb+r.normal()*.06,c=V(10,-24,0),tint=.12)
    def coif(s,mat=LINEN,ties=True,off=2.6,tb=0.):
        """a linen cap that covers the hair and the ears and ties under the chin"""
        ed=lambda p:(lambda x,y,z:(np.interp(y,[-40,-26,-14,2,14,26,34,60],[-6,2,9,13,20,27,60,80])-x+1.2*np.sin(y*.3))*-1.*.9)(p[...,0],p[...,1],np.abs(p[...,2]));low=lambda p:(-30+.25*np.abs(p[...,0]+10)*(p[...,0]<-10)-p[...,1])*.9
        cr=lambda p:.9*np.exp(-(np.sin(p[...,0]*.16+np.abs(p[...,2])*.10+p[...,1]*.05)/.35)**2)
        body=lambda p:smin(s.base(p),sd_ell(np.stack([p[...,0],p[...,1],np.abs(p[...,2])],-1),(-7,-6,31),np.eye(3),(11,14,6)),6)
        f=lambda p:np.maximum(np.maximum(body(p)-off-cr(p),-(body(p)+1.)),np.maximum(ed(p),low(p)));Vv,F,N=mesh_sdf(f,V(-60,-40,-48),V(50,62,48),1.3);d=Vv-V(-46,-10,0);s.G.add(s.C+(Vv*s.sc)@s.A,F,mat,s.bone,N=N@s.A,uv=np.stack([np.arctan2(Vv[:,2],Vv[:,1]+10)*34,Vv[:,0]],1)*s.sc,name='coif',tb=tb,lw=1.05)
        for z in (1,-1): # its turned rim, a seam over the crown, the strings
            q=spline(np.array([(-2.,-29,z*30),(8.5,-14,z*31),(12.5,2,z*31),(19.5,14,z*28),(26.5,26,z*21),(35.,33.,z*11),(38.5,34.6,0)]),30);q=s.out(q,off+.9,body);s.G.tube(s.C+(q*s.sc)@s.A,1.25*s.sc,mat,s.bone,m=7,lw=.6,name='hem',tb=tb+.10)
        q=s.out(spline(np.array([(37,34,0),(18,52,0),(-14,56,0),(-46,30,0),(-46,-8,0)]),40),off+.9,body);s.G.tube(s.C+(q*s.sc)@s.A,.8*s.sc,mat,s.bone,m=6,lw=.45,name='seam',tb=tb+.06)
        if ties:
            for z in (1,-1): q=spline(np.array([(0,-28,z*29),(8,-40,z*22),(14,-49,z*8),(16,-52,0)]),18);s.lock(q,1.7,.6,mat,name='string',lw=.7,tb=tb,exp=4,c=V(4,-10,0))
            o=V(17,-53,3)
            for d in ((8,-3,9),(-7,-5,7)): q=spline(np.array([o,o+V(*d)*.7+V(0,3,0),o+V(*d)*1.1-V(0,2,0),o+V(*d)*.35-V(0,3.5,0),o]),16);s.G.tube(s.C+(q*s.sc)@s.A,1.1*s.sc,mat,s.bone,rb=.6*s.sc,m=7,lw=.6,name='bow',tb=tb)
            for d in ((3,-17,3),(-3,-13,4)): s.G.tube(s.C+(spline(np.array([o,o+V(d[0],d[1]*.5,d[2]),o+V(*d)]),10)*s.sc)@s.A,1.2*s.sc,mat,s.bone,rb=.6*s.sc,m=7,lw=.6,name='bow',tb=tb)
    def sackhood(s,mat=BWOOL,off_=4.5,holes=True,tb=0.,slack=2.6):
        """a headsman's hood: cloth close over the whole head, sewn down the middle, two holes for the eyes; the face goes under it (draw it first). Its cape is drape()d apart"""
        nz_=lambda p:sd_cap(p,V(38,-4,0),V(45,-16,0),5.,6.)
        def fn(p):
            x,y,z=p[...,0],p[...,1],np.abs(p[...,2]);d=smin(s.skull(p),sd_ell(p,V(22,-24,0),np.eye(3),(20,30,24)),14);d=smin(d,nz_(p),8);d=smin(d,sd_cap(p,V(43,-18,0),V(36,-52,0),5.5,8.),12);d=smin(d,sd_cap(p,V(37,6,-20),V(37,6,20),5.,5.),9);d=smin(d,sd_cap(p,V(-4,-6,0),V(-14,-80,0),34,47),16);a=np.arctan2(p[...,2],x+6);lo=ss(8,-50,y);off=off_-.62*off_*np.exp(-((z-15)/13)**2-((y+1)/11)**2)*ss(10,24,x)
            f=3.4*lo*np.sin(a*8+.6*np.sin(y*.06)+1.)+.7*lo*np.sin(a*13+y*.03);g=np.abs(np.sin(y*.11+x*.05+1.5*np.sin(a*2)))**.7;fr_=ss(-12,22,x);f=f*(1-.92*fr_);g=lerp(g,.5-.5*np.cos(2*(y*.095+x*.05+.35*np.sin(a*2)+.5)),fr_);return d-off-f-slack*g*ss(4,-20,y)*.8*(1-.65*fr_)-1.6*np.sin(x*.10+z*.18+y*.04)*ss(4,30,y)-.9*np.exp(-(p[...,2]/1.2)**2)*ss(50,30,x)
        def full(p):
            d=fn(p);d=np.maximum(d,-(d+2.4));
            if holes:
                q=p-V(0,s.eye(1)[1]+.6,0);z=np.abs(p[...,2])-16.4;h=np.maximum(np.sqrt((z/10.4)**2+((q[...,1]-.20*z)/(5.2+.5*np.sin(z*1.7)))**2)-1,(20-p[...,0])*.2)*4.;d=np.maximum(d,-h)
            return np.maximum(d,-70-p[...,1])
        Vv,F,N=mesh_sdf(full,V(-70,-74,-60),V(66,66,60),1.5);s.G.add(s.C+(Vv*s.sc)@s.A,F,mat,s.bone,N=N@s.A,uv=np.stack([np.arctan2(Vv[:,2],Vv[:,0]+4)*42,Vv[:,1]],1)*s.sc,name='hood',tb=tb,lw=1.15)
        if holes: # the holes' worn rims
            a=np.linspace(0,2*np.pi,34)
            for z in (1,-1): q=s.out(np.stack([np.full(34,46.),s.eye(1)[1]+.6+5.5*np.sin(a)+.20*10.6*np.cos(a),z*(16.4+10.6*np.cos(a))],1),-.3,fn,V(5,-2,z*12.));s.G.tube(s.C+(q*s.sc)@s.A,1.05*s.sc,mat,s.bone,m=7,lw=.5,name='hem',tb=tb+.22,cap=False)
        return fn
    def cowl(s,T,mat,lining=BLACK,front=30.,deep=60.,wide=43.,high=62.,low=-58.,point=8.,seed=1,tb=0.,rim=2.2,fall=None,bone=None):
        """an open hood round the face, its rim thick and turned, the crown falling back in folds. T: the Trunk it comes down to (None: ends at `low`). front: how far its rim stands out (local x)"""
        r=np.random.default_rng(seed);j=r.random(4)*6
        def fn(U,V_,o=0.):
            a=(U*2-1)*2.62;t=V_;x=front-4*np.cos(a)+10*np.abs(np.sin(a*.5))**3-(front+deep*.93)*t**.92;w=(wide+o)*np.interp(t,[0,.15,.5,.8,1],[.93,1.,.98,.72,.10]);h=(high+o)*np.interp(t,[0,.12,.45,.8,1],[.96,1.,1.0,.80,.52]);c=np.cos(a);y=np.where(c>0,np.maximum(c,0)**.92*h,c*np.abs(low)*1.15*np.interp(t,[0,.5,1],[1.,1.05,.7]));z=np.sign(np.sin(a))*np.abs(np.sin(a))**.72*w*np.where(c<0,1.0+.10*c,1.);f=1.8*np.sin(a*5+j[0]+t*4)*t*(1-t)*4*.7+1.5*np.sin(t*15+a*2+j[1])*ss(-.2,-1,c)+2.2*np.abs(np.sin(t*9+np.abs(a)*2.4+j[2]))**.6*ss(.1,.4,t)*ss(1.,.8,t);n=1+f/np.maximum(np.hypot(w,h),8)
            return s.C+(x[...,None]*s.F+(y*n-point*t**2*3)[...,None]*s.U+(z*n)[...,None]*s.R)*s.sc
        out=lambda p:p-s.C-np.outer((p-s.C)@s.F,s.F)*.6-s.U*0
        X,_=s.G.sheet(fn,110,46,rim,mat,bone or s.bone,out=out,name='cowl',uvs=(230,120),lw=1.15,tb=tb);s.G.sheet(lambda U,V_:fn(U,V_*.98+.012,-rim-1.2),80,34,1.,lining,bone or s.bone,out=lambda p:-out(p),name='cowl lining',uvs=(230,120),lw=.6,tb=tb-.12);s.G.tube(X[0],rim*.95,mat,bone or s.bone,m=9,lw=.8,name='hem',tb=tb+.07)
        return X
    def queue(s,mat,P,w=6.,bone='hair_queue',n=9,tie=RED,seed=8,ends=9.,tb=0.):
        """a tail of hair along the path P (local) from its tie, with its ribbon"""
        r=np.random.default_rng(seed);P=spline(np.asarray(P,float),26);T=nrm(np.gradient(P,axis=0));X=nrm(np.cross(T,V(0,0,1)+0*T));Z=np.cross(X,T);u=np.linspace(0,1,26);R=w*np.interp(u,[0,.08,.3,.7,1],[.55,.8,1.,.72,.22])
        for i in range(n):
            a=2*np.pi*i/n+.3;k=.62;q=P+(X*np.cos(a+u[:,None]*1.1)+Z*np.sin(a+u[:,None]*1.1))*(R*k)[:,None];e=q[-1]+T[-1]*ends*(.3+.8*r.random())+r.normal(size=3)*1.2;q=np.vstack([q,e]);s.lock(q,np.r_[R*.62,.15],np.r_[R*.55,.15],mat,bone=bone,m=8,lw=.55,grp=950,name='queue',tb=tb+r.normal()*.07,c=P[8]+X[8]*30)
        if tie is not None:
            for d in (0.,1.9,3.8): c=P[1]+T[1]*d;s.G.ring(s.P(*c),T[1]@s.A,(w*.62+1.)*s.sc,(w*.62+1.)*s.sc,1.15*s.sc,tie,bone,n=22,m=7,lw=.6,name='tie')
            for z,l in ((1,15),(-1,11)): o=P[2]-X[2]*0+V(0,0,w*.7);q=spline(np.array([o,o+V(-2,-l*.4,3+z),o+V(-1-z*2,-l,2+z)]),10);s.G.tube(s.C+(q*s.sc)@s.A,np.array([1.,2.2,1.9])*s.sc,tie,bone,rb=.5*s.sc,up=s.R,m=8,exp=4,lw=.6,name='ribbon')
# ====================================================================================================================== hands and bare arms
def _chain(p,c,k=1.6,knot=1.10):
    d=np.min([sd_cap(p,a,b,ra,rb) for (a,ra),(b,rb) in zip(c[:-1],c[1:])],0)
    for a,r in c[1:-1]: d=smin(d,np.linalg.norm(p-a,axis=1)-r*knot,k)
    return d
def _handmesh(G,chains,thumb,palmfn,wr,ax,mat,bone,sc,nails,h=.8,creases=True,tb=0.,seams=True,far=None,knuckles=1.):
    """fingers, thumb and palm each its own solid, so that the pen runs round every finger. ax rows: toward the thumb, toward the wrist, out of the back. knuckles: how pale the skin is over them"""
    r_,w,b=ax;bare=mat in (0,TAN,FAIR,BROWN)
    for i,c in enumerate([None]+chains+[thumb]):
        fn=palmfn if c is None else (lambda p,c=c:_chain(p,c));P=np.array([a for a,_ in (c or sum(chains,[])[::4]+[thumb[0],(np.asarray(wr if far is None else far,float),0),(np.asarray(wr,float),0)])]);m=(14 if c is None else 9)*sc+2;lo,hi=P.min(0)-m,P.max(0)+m
        if c is None: lo=lo-6*sc;hi=hi+6*sc
        Vv,F,N=mesh_sdf(fn,lo,hi,h*(1.35 if c is None else 1.));wb=.10+0*Vv[:,0]
        if bare:
            for a,_ in ([q[0] for q in chains] if c is None else c[1:-1]): wb+=.32*(knuckles if c is None else 1.)*np.exp(-np.linalg.norm(Vv-a,axis=1)**2/(5*sc)**2)
        else: wb=wb*0+.12*np.sum([np.exp(-np.linalg.norm(Vv-a,axis=1)**2/(5.5*sc)**2) for a,_ in ([q[0] for q in chains] if c is None else c)],0)
        G.add(Vv,F,mat,bone,N=N,uv=np.stack([(Vv-wr)@r_,(Vv-wr)@w],1),name=('palm' if c is None else 'thumb' if i==5 else 'finger'),lw=.85,tint=.04,rnd=.5,wr=wb,tb=tb+(-.03 if c is None else 0.),grp=9700+G.B.bn.index(bone)%2 if c is None or (i==5 and bare) else 0)
        if c is None: continue
        L=c[-1][0]-c[-2][0];d=nrm(L);o=nrm(perp(c[-2][0]-lerp(c[-3][0],c[-1][0],.5),d));R=c[-1][1]
        if bare and nails: G.ball(c[-1][0]+d*R*.30+o*R*.80,(R*.62,R*.80,R*.30),FAIR if mat!=BROWN else TAN,bone,ax=np.stack([np.cross(d,o),d,o]),nu=18,nv=10,name='nail',lw=.42,tint=0,tb=.02)
        if creases: # the skin or the leather folds over every joint
            for (a,r0),(q0,_),(q1,_) in zip(c[1:-1],c[:-2],c[2:]):
                o=nrm(perp(a-lerp(q0,q1,.5),nrm(q1-q0)));s_=nrm(np.cross(nrm(q1-q0),o));t=nrm(q1-q0)
                for e in (-.26,.26): u=np.linspace(-.62,.62,9);G.tube(a+t*r0*e+np.outer(np.cos(u),o)*(r0*1.15)+np.outer(np.sin(u),s_)*(r0*1.15),np.cos(u*2.2)*.38*sc+.10,LIP if bare else BLACK,bone,m=5,lw=0,name='crease',tint=0,tb=.06 if bare else 0.)
    if not bare and seams: # three points sewn on a glove's back
        for i in range(3):
            a=lerp(chains[i][0][0],chains[i+1][0][0],.5);u=np.linspace(.12,.72,12);P=lerp(a,wr,u[:,None])*1.;lo=np.zeros(12);hi=np.full(12,30.)
            for _ in range(18): m_=(lo+hi)/2;q=palmfn(P+b*m_[:,None])<0;lo=np.where(q,m_,lo);hi=np.where(q,hi,m_)
            G.tube(P+b*(lo+.3)[:,None],np.r_[.2,np.full(10,.75),.2]*sc,mat,bone,m=6,lw=.4,name='point',tb=.10)
FING=[(-1,.97,.95),(0,1.05,1.),(-1,1.,.97),(-3.5,.84,.86)]     # first to little finger: how far back the knuckle sits, length, thickness
def grip(G,O,a,wr,back,bone,rh,sc=1.,mat=TAN,ob=0.,finger='round',thumb='over',nails=True,tb=0.,sp=9.4,R=5.1,fore=None,waist=1.,stub=22.,**k):
    """a hand shut on a hilt or a haft that runs through O. a: along it, toward the thumb; wr: the wrist's place; back: out of the hand's back; rh: the haft's radius.
    ob: degrees the haft lies aslant in the palm (a sword held in line with the arm: 25..45). finger 'over': the first finger laid over a cross-guard;
    thumb 'behind' (a hand seen from its back or its knuckles: the thumb closes the C on the far side and is not seen; Cole, 2026-12-30), 'over' (closed on the fingers: only for a hand seen
    from the palm) or 'along' (laid on the haft), 'close' (as 'behind', for a haft held nearly in line with the arm: drawn in under the first finger, or its knuckle stands out beside the hand), 'shut' (seen from the palm, held fast: the thumb lies down across the fingers and no hollow is left). fore: (elbow, radius) runs the heel of the hand on up a bare forearm so that no end of it shows; waist: how slim the wrist's end is; stub: how far the bare forearm's piece goes past the wrist (short, where the forearm itself is carried on under the hand: a long one stands out as a knob when the hand turns)"""
    O=np.asarray(O,float);wr=np.asarray(wr,float);a=nrm(a);w0=perp(wr-O,a);b=perp(perp(back,a),w0);whose(bone,a,w0,b);q=rh/sc;P=lambda x,y,z:O+(a*x+w0*y+b*z)*sc;t=np.radians(ob);ct,st=np.cos(t),np.sin(t)
    K=lambda x,y,z:P(x*ct-y*st,y*ct+x*st*.55,z)            # the palm's own frame, turned about the back
    Q=q+R;chains=[]
    for i,(bk,l,th) in enumerate(FING):
        x=(1.5-i)*sp;r=R*th;kn=K(x,2.5-bk*.6,Q+2.2);x2=x*ct*.96-(1.5 if ob else 0)*st*4
        c=[(kn,r*1.12),(P(x2+1*st*4,-(Q+.6)*l,2.2),r*1.04),(P(x2,-(Q*.72)*l,-Q*.86),r*.97),(P(x2-.6,3.2*l,-Q*1.04-.4),r*.86)]
        if i==0 and finger=='over': c=[(kn,r*1.12),(P(x+13,-(Q+1.),3.5),r*1.04),(P(x+17,-(Q-1.),-5.5),r*.95),(P(x+13,-2,-Q-1),r*.84)]
        chains.append([(np.asarray(e),f*sc) for e,f in c])
    x=1.5*sp;T0=K(x-3,27,-1)
    if thumb=='over': th=[(T0,7.6),(K(x+4.5,14,-(q+3.5)),6.4),(P(x*ct+2.5,-1,-(Q+5.8)),5.9),(P(x*ct-9,-6.5,-(Q+6.6)),5.)]
    elif thumb=='shut': th=[(K(x-5,22,-3),8.2),(K(x-3,12,-(q+6.)),7.),(P(x*ct-8,1.5,-(Q+6.4)),6.1),(P(x*ct-20,-4.5,-(Q+6.6)),5.1)]
    elif thumb=='close': th=[(K(x-9,25,-2),7.2),(K(x-6,14,-(q+3.)),6.2),(P(x*ct-7,4,-(Q+3.)),5.7),(P(x*ct-16,-1,-(Q+3.6)),4.8)]
    elif thumb=='behind': th=[(K(x-6,26,-2),7.2),(K(x+1,15,-(q+3.5)),6.2),(P(x*ct-3,6,-(Q+3.)),5.7),(P(x*ct-13,2,-(Q+3.6)),4.8)]
    else: th=[(T0,7.6),(K(x+6,13,q*.4+1),6.4),(P(x*ct+17,3.,q+4.6),5.7),(P(x*ct+29,.5,q+4.4),4.8)]
    th=[(np.asarray(e),f*sc) for e,f in th];u=nrm(wr-K(0,30,0)) if np.linalg.norm(wr-K(0,30,0))>4 else nrm(K(0,40,0)-K(0,0,0));r_=nrm(K(1,0,0)-K(0,0,0));W=wr
    kn_=k.get('knuckles',1.)   # under 1: soft and low under the skin (four hard ones stood there like studs)
    def palm(p):
        d=None
        for i,c in enumerate(chains):
            e=sd_cap(p,c[0][0]-b*1.*sc,K((1.5-i)*sp*.66,30,1.5),5.4*sc,6.6*sc);d=e if d is None else smin(d,e,4.5*sc);d=smin(d,np.linalg.norm(p-c[0][0],axis=1)-(5.9 if kn_==1 else 4.6)*sc*FING[i][2],(2. if kn_==1 else 6.)*sc)
        d=smin(d,sd_cap(p,K(-1.3*sp,8,-q*.2),K(-.9*sp,27,0),5.6*sc,7.*sc),5*sc);d=smin(d,sd_cap(p,T0,th[1][0],7.8*sc,6.2*sc),5*sc)
        for z in (-3.6,3.6): d=smin(d,sd_cap(p,K(z*1.3*waist,31,.8),W+r_*z*sc*waist,7.*sc*(.5+.5*waist),6.8*sc*(.5+.5*waist)),5*sc)
        if thumb=='shut': d=smin(d,sd_cap(p,K(-.2*sp,21,-(q*.7)),K(x-9,14,-(q+2.)),8.*sc,8.*sc),5*sc);d=smin(d,sd_cap(p,K(-1.2*sp,22,-(q*.6)),K(-1.1*sp,12,-(q+1.)),7.5*sc,6.5*sc),5*sc)   # the balls of thumb and hand meet the finger ends
        if fore is not None:
            f_=nrm(np.asarray(fore[0],float)-W)
            for z in (-3.2,3.2): d=smin(d,sd_cap(p,W+r_*z,W+f_*stub+r_*z,fore[1]*.86,fore[1]*(.86+.005*stub)),5)
        return d
    _handmesh(G,chains,th,palm,W,np.stack([r_,nrm(W-O),b]),mat,bone,sc,nails,tb=tb,far=None if fore is None else W+nrm(np.asarray(fore[0],float)-W)*(stub+2),**k);return dict(P=P,K=K,palm=palm,chains=chains,thumb=th)
def hold(E,W,a,side,ob=40.,d=38.):
    """where a haft pointing along a (toward the thumb) lies in a hand that goes on straight from its forearm E-W, and where the back of that hand looks: (O, back) for grip(). side: 1 right, -1 left; ob: how
    far aslant in the palm, 0 square, 48 the most a hand can do"""
    a=nrm(a);p=perp(nrm(np.asarray(W,float)-np.asarray(E,float)),a);t=np.radians(ob);return np.asarray(W,float)+d*(p*np.cos(t)+a*np.sin(t)),side*np.cross(a,-p)
def turnedarm(S,E,W,O,back,side):
    """what the arm must do for it, in degrees: (wrist bent out of the forearm's line, forearm turned from thumb-toward-the-shoulder: read from the back of the hand, as a haft in line with the arm says nothing). A man can: about 40; 85, and with a
    nearly straight arm, where the shoulder turns too, 150"""
    f=nrm(W-E);g=lambda u,v:float(np.degrees(np.arccos(np.clip(nrm(u)@nrm(v),-1,1))));return g(f,O-W),g(perp(back,f),side*np.cross(f,perp(S-E,f)))
def hand(G,W,m,back,side,bone,sc=1.,mat=TAN,flex=((12,18,10),)*4,spread=(8,2,-4,-11),thumb=((35,20),14,12),nails=True,tb=0.,sp=9.2,R=5.,**k):
    """a hand by its joints. W wrist, m from the wrist to the knuckles, back out of its back, side +1 right hand, -1 left. flex: three bends (degrees) a finger, first to little;
    spread: degrees toward the thumb; thumb: ((out to the side, toward the palm), bend, bend). Returns the finger ends and P(x toward the thumb, y toward the fingers, z out of the back)"""
    W=np.asarray(W,float);m=nrm(m);b=perp(back,m);r=np.cross(b,m)*side;P=lambda x,y,z:W+(r*x+m*y+b*z)*sc;chains=[]
    for i,(bk,l,th) in enumerate(FING):
        x=(1.5-i)*sp;c=[(P(x,36+bk,2.6*np.cos((i-1.2)*.8)),R*1.12*th*sc)];s=np.radians(spread[i]);d0=nrm(m*np.cos(s)+r*np.sin(s));an=0;p=c[0][0]
        for f,L,q in zip(flex[i],(17.5*l,11.*l,8.2*l),(1.03,.95,.82)): an+=np.radians(f);p=p+(d0*np.cos(an)-b*np.sin(an))*L*sc;c.append((p,R*q*th*sc))
        chains.append(c)
    (ts,tp),t1,t2=thumb;a,e=np.radians(ts),np.radians(tp);d=nrm(m*np.cos(a)*np.cos(e)+r*np.sin(a)*np.cos(e)-b*np.sin(e));p0=P(10.5,9,-3);p1=p0+d*17*sc;fl=nrm(-r*.75-b*.35+m*.35)
    d2=nrm(d*np.cos(np.radians(t1))+perp(fl,d)*np.sin(np.radians(t1)));p2=p1+d2*13*sc;d3=nrm(d2*np.cos(np.radians(t2))+perp(fl,d2)*np.sin(np.radians(t2)));th=[(p0,7.6*sc),(p1,6.2*sc),(p2,5.7*sc),(p2+d3*10*sc,4.7*sc)]
    def palm(p):
        q=None
        for i,c in enumerate(chains):
            e=sd_cap(p,c[0][0]-b*1.*sc,P((1.5-i)*sp*.66,7,0),5.4*sc,6.6*sc);q=e if q is None else smin(q,e,4.5*sc);q=smin(q,np.linalg.norm(p-c[0][0],axis=1)-5.7*sc*FING[i][2],2*sc)
        q=smin(q,sd_cap(p,P(-1.2*sp,28,-4),P(-.9*sp,9,-3),5.*sc,6.6*sc),5*sc);q=smin(q,sd_cap(p,p0,p1,7.8*sc,6.*sc),5*sc)
        for z in (-3.6,3.6): q=smin(q,sd_cap(p,P(z*1.3,6,0),P(z,-5,0),7.*sc,6.8*sc),5*sc)
        return q
    _handmesh(G,chains,th,palm,P(0,-6,0),np.stack([r,-m,b]),mat,bone,sc,nails,tb=tb,**k);return dict(P=P,palm=palm,chains=chains,thumb=th)
def whole_arm(G,S,E,W,sfx,mat=TAN,k=1.,kf=1.,l=1.,tb=0.,h=1.6,out=V(0,0,1),bare=0.,elbow=17.5,slim=0.,wrist=1.,nub=9.5):
    """a strong bare arm as one limb with one outline, from the cap of the shoulder to the wrist (after the Thornguard's): two fields that
    each end in the same full ball about the elbow, so that it stays round however far it bends or opens. k: how thick the upper arm is (1: a cap of 31, 21 above the elbow), kf the forearm; l: how long its muscles are, 1 for an upper arm of 95. bare: where the bare part begins (0..1 down the upper arm: nothing of it lies hidden in a sleeve and breaks through a fold). elbow: the radius of the ball both halves end in. slim: 0..1, how flat the muscle at the back of the upper arm lies and how small the shoulder's cap is (an arm that comes out from under a cape's hem flares there else). wrist: how thick the forearm still is at the wrist (under 1 for a hand bent back: its end stood out there like a ball). nub: how far out the elbow's point stands; 7.5 and it stays within the upper arm's round end (at 9.5 its line looks out behind that as a grey smear where the piece on top thins out)"""
    S,E,W=(np.asarray(q,float) for q in (S,E,W));T=nrm(E-S);T2=nrm(W-E);bk=nrm(-(nrm(S-E)+nrm(W-E)));fr=perp(-bk,T);o=np.cross(T,fr);o=o if o@out>0 else -o
    ax=np.stack([fr,T,o]);L=np.linalg.norm(E-S);L2=np.linalg.norm(W-E);R=lambda *q:np.array(q)*np.array([k,l*L/95.,k]);P=lambda t,x=0.,z=0.:S+T*L*t+(fr*x+o*z)*k
    u2=perp(-bk,T2);w2=np.cross(T2,u2);w2=w2 if w2@out>0 else -w2;ax2=np.stack([u2,T2,w2]);R2=lambda *q:np.array(q)*np.array([kf,l*L2/95.,kf]);Q=lambda t,x=0.,z=0.:E+T2*L2*t+(u2*x+w2*z)*kf
    re=elbow*k
    def up(p):
        d=sd_cap(p,P(-.02,0,-2),P(1.),(22.5-4.5*slim)*k,re);d=smin(d,sd_ell(p,P(.14-.04*slim,-1+4*slim,5),ax,R(32-9*slim,46-10*slim,31-6*slim)),9);d=smin(d,sd_cap(p,P(.16,-2,13),P(.46,1,10),17*k,6*k),7)
        d=smin(d,sd_ell(p,P(.52,8,2),ax,R(19.5,47,19.5)),9);d=smin(d,sd_ell(p,P(.50+.08*slim,-10+4*slim,3),ax,R(19-3*slim,46-10*slim,19)),8);d=smin(d,sd_ell(p,P(.60,-8,9),ax,R(10,26,10)),7)
        d=smin(d,sd_cap(p,P(.10,11,3),P(.80,5,2),16*k,13.*k),8);return d if not bare else np.maximum(d,(P(bare)-p)@T)
    def fo(p):
        d=sd_cap(p,E,Q(1.05),re,11.8*kf*wrist);d=smin(d,sd_ell(p,Q(.30,-5,3),ax2,R2(14.5,40,15.5)),9);d=smin(d,sd_ell(p,Q(.30,5.5,5),ax2,R2(14,40,14.5)),9)
        return smin(d,sd_cap(p,E+bk*nub*k,Q(.8,-6,1),8.5*k,3.2*kf),7)   # the elbow's point and the ridge below it belong to the forearm and turn with it
    for b,fn in (('upperarm_',up),('forearm_',fo)):
        a_,b_=(S,E) if b[0]=='u' else (E,W);Vv,F,N=mesh_sdf(fn,np.minimum(a_,b_)-62,np.maximum(a_,b_)+62,h);el=np.linalg.norm(Vv-(E+bk*17*k),axis=1);G.add(Vv,F,mat,b+sfx,N=N,uv=np.stack([(Vv-a_)@o,(Vv-a_)@nrm(b_-a_)],1),name='arm',lw=1.05,tint=.04,rnd=.5,grp=9700+G.B.bn.index('hand_'+sfx)%2,wr=.10+.30*np.exp(-(el/11)**2),tb=tb)
def bare_arm(G,S,E,W,sfx,out,mat=TAN,rs=(31,25,19,20,12.5),upper=True,fore=True,tb=0.,h=1.7,veins=True,cut=0.,crook=False,nest=0.):
    """a bare arm: shoulder cap, biceps over triceps, the elbow's point, a forearm fullest just below it. cut: ends that far before the wrist, where grip(fore=...) takes over. crook: a line where upper arm and forearm press together. nest: the upper arm's end at the elbow is so much smaller than the forearm's round one, which hides it at any bend. out: away from the body. rs: deltoid, middle of the upper arm, elbow, forearm, wrist"""
    S,E,W=(np.asarray(q,float) for q in (S,E,W));u=nrm(E-S);f=nrm(W-E);fl=nrm(S-E)+nrm(W-E);fl=perp(out,u) if np.linalg.norm(fl)<.12 else nrm(fl);iu=perp(fl,u);jf=perp(fl,f);o=np.asarray(out,float);Lu=np.linalg.norm(E-S);Lf=np.linalg.norm(W-E);d_,m_,e_,g_,w_=rs
    def up(p):
        d=sd_cap(p,S+u*4,E,m_*.92,e_*.92);d=smin(d,sd_cap(p,S+perp(o,u)*3+u*2,S+u*Lu*.42+perp(o,u)*4,d_*.93,d_*.42),9);d=smin(d,sd_ell(p,S+u*Lu*.56+iu*m_*.34,np.stack([u,iu,np.cross(u,iu)]),(Lu*.30,m_*.80,m_*.80)),6);d=smin(d,sd_ell(p,S+u*Lu*.50-iu*m_*.36,np.stack([u,iu,np.cross(u,iu)]),(Lu*.36,m_*.76,m_*.84)),6);return smin(d,np.linalg.norm(p-(E-nrm(fl)*e_*.30),axis=1)-e_*.72,5) if not nest else smin(np.maximum(d,(p-E)@u+4),np.linalg.norm(p-E,axis=1)-e_*nest,5)
    def fo(p):
        s=np.cross(f,jf);s=s if s@o>0 else -s;d=sd_cap(p,E,W-f*cut,e_*.90,w_*(.95+cut*.004));d=smin(d,sd_ell(p,E+f*Lf*.30+s*g_*.22+jf*g_*.10,np.stack([f,jf,s]),(Lf*.38,g_*.94,g_*1.0)),8);d=smin(d,sd_ell(p,E+f*Lf*.26-jf*g_*.18-s*g_*.15,np.stack([f,jf,s]),(Lf*.33,g_*.86,g_*.90)),7)
        for z in (-3.2,3.2): d=smin(d,sd_cap(p,E+f*Lf*.62+s*z,W+s*z*1.1+f*(2-cut),w_*.98,w_*(.90 if not cut else .97)),5)
        return smin(d,np.linalg.norm(p-(E-nrm(fl)*e_*.36),axis=1)-e_*.62,5) if not nest else smin(d,np.linalg.norm(p-E,axis=1)-e_,5)
    for go,fn,a,b,bone in ((upper,up,S,E,'upperarm_'+sfx),(fore,fo,E,W,'forearm_'+sfx)):
        if not go: continue
        m=max(rs)+12;Vv,F,N=mesh_sdf(fn,np.minimum(a,b)-m,np.maximum(a,b)+m,h);G.add(Vv,F,mat,bone,N=N,uv=np.stack([(Vv-a)@np.cross(nrm(b-a),iu),(Vv-a)@nrm(b-a)],1),name='arm',lw=1.05,tint=.04,rnd=.5,grp=(9704 if crook and bone[0]=='u' else 9710 if nest and bone[0]=='u' else 9712 if nest else 9700)+G.B.bn.index('hand_'+sfx)%2,wr=.10+.30*np.exp(-(np.linalg.norm(Vv-(E-nrm(fl)*e_*.8),axis=1)/11)**2),tb=tb)
    if veins and fore:
        def lay(P): # onto the forearm
            c=E+np.outer((P-E)@f,f);d=nrm(P-c);lo=np.zeros(len(P));hi=np.full(len(P),45.)
            for _ in range(16): q=(lo+hi)/2;i=fo(c+d*q[:,None])<0;lo=np.where(i,q,lo);hi=np.where(i,hi,q)
            return c+d*(lo+.45)[:,None]
        s=np.cross(f,jf);s=s if s@o>0 else -s
        for z0,z1,t0,t1 in ((.5,-.4,.30,.95),(-.6,.5,.45,.98)): t=np.linspace(0,1,14);P=E+np.outer(t0+(t1-t0)*t,f)*Lf+s*20+np.outer((z0+(z1-z0)*t+.25*np.sin(t*9+z0*5))*14,jf);G.tube(lay(P),np.sin(t*np.pi)**.5*.9+.1,mat,'forearm_'+sfx,m=6,lw=.0,name='vein',tb=tb+.03,rnd=.5,tint=.04)
    return up,fo
# ====================================================================================================================== cloth
def body_sdf(parts,k=6.):
    """a body for cloth to lie on: parts = [('cap',a,b,ra,rb) | ('ell',c,axes,r) | function(points)]; joined with softness k"""
    def fn(p):
        d=None
        for q in parts: e=q(p) if callable(q) else sd_cap(p,*q[1:]) if q[0]=='cap' else sd_ell(p,*q[1:]);d=e if d is None else smin(d,e,k)
        return d
    return fn
def drape(X,pin,body=None,lift=2.,steps=110,iters=16,g=.40,closed=False,ru=None,rv=None,bend=.10,shear=.35,damp=.965,wind=None,fric=.35,seed=1,ruffle=.25,smooth_=.7,target=None,after=None):
    """cloth let fall: X (rows, columns, 3) as it is held up; pin (rows, columns) bool: held there (or carried to `target`). The cloth's own size: ru (rows, columns) lengths between
    columns, rv (rows, columns) between rows; None = as X stands. ru larger than X makes folds. body: distance function it lies on. wind: push. closed: a tube or skirt. Folds come of themselves"""
    r=np.random.default_rng(seed);X=np.array(X,float);nv,nu=X.shape[:2];nx=lambda A:np.roll(A,-1,1)
    Lu=np.linalg.norm(nx(X)-X,axis=2) if ru is None else np.broadcast_to(ru,(nv,nu)).astype(float);Lv=np.linalg.norm(X[1:]-X[:-1],axis=2) if rv is None else np.broadcast_to(rv,(nv-1 if np.ndim(rv)==2 and np.shape(rv)[0]==nv-1 else nv,nu))[:nv-1].astype(float)
    X+=r.normal(size=X.shape)*ruffle*(~pin)[...,None];J=np.arange(nu if closed else nu-1);P0=X.copy();V_=np.zeros_like(X);w=(~pin).astype(float);T0=X.copy();E3=np.eye(3)*.7
    def con(i0,j0,i1,j1,L,k):
        a,b=X[i0,j0],X[i1,j1];d=b-a;l=np.linalg.norm(d,axis=-1)+1e-9;wa,wb=w[i0,j0],w[i1,j1];s_=wa+wb;c=(k*(l-L)/l/np.maximum(s_,1e-9)*(s_>0))[...,None]*d;X[i0,j0]=a+c*wa[...,None];X[i1,j1]=b-c*wb[...,None]
    I=np.arange(nv);sets=[]
    for o in (0,1):
        j=J[o::2]
        if closed and nu%2 and o==0: j=j[:-1] if j[-1]==nu-1 else j
        ii,jj=np.meshgrid(I,j,indexing='ij');sets.append((ii,jj,ii,(jj+1)%nu,Lu[ii,jj],1.))
        i=I[:-1][o::2];ii,jj=np.meshgrid(i,np.arange(nu),indexing='ij');sets.append((ii,jj,ii+1,jj,Lv[ii,jj],1.))
    if closed and nu%2: ii=I;jj=np.full(nv,nu-1);sets.append((ii,jj,ii,0*jj,Lu[ii,jj],1.))
    for o in (0,1):
        ii,jj=np.meshgrid(I[:-1][o::2],J,indexing='ij');D=np.hypot(Lu[ii,jj],Lv[ii,jj]);sets.append((ii,jj,ii+1,(jj+1)%nu,D,shear));sets.append((ii,(jj+1)%nu,ii+1,jj,D,shear))
    for o in range(4):
        i=I[:-2][o::4]
        if len(i): ii,jj=np.meshgrid(i,np.arange(nu),indexing='ij');sets.append((ii,jj,ii+2,jj,Lv[ii,jj]+Lv[np.minimum(ii+1,nv-2),jj],bend))
        j=np.arange(nu if closed else nu-2)[o::4]
        if closed: j=j[j<nu-(nu%4 if nu%4 else 0)] if nu%4 else j
        if len(j): ii,jj=np.meshgrid(I,j,indexing='ij');sets.append((ii,jj,ii,(jj+2)%nu,Lu[ii,jj]+Lu[ii,(jj+1)%nu],bend))
    for t in range(steps):
        q=min(1.,t/(steps*.35));tg=T0 if target is None else T0*(1-q)+target*q;fall=V(0,-g,0)+(0 if wind is None else (wind(X,t) if callable(wind) else np.asarray(wind,float)));V_=(V_+fall*w[...,None])*damp;P0=X.copy();X+=V_;X[pin]=tg[pin]
        for it in range(iters):
            for c in sets: con(*c)
            if body is not None and it%3==2 or it==iters-1 and body is not None:
                p=X.reshape(-1,3);d=body(p)-lift;h=np.nonzero((d<0)&(w.ravel()>0))[0]
                if len(h):
                    e=np.stack([body(p[h]+E3[k])-body(p[h]-E3[k]) for k in range(3)],1);n=nrm(e);q_=p[h]-n*d[h][:,None];mv=q_-P0.reshape(-1,3)[h];tm=mv-(mv*n).sum(1)[:,None]*n;p[h]=q_-tm*fric
        if after is not None: after(X)
        V_=(X-P0);sp=np.linalg.norm(V_,axis=2,keepdims=True);V_*=np.minimum(1,9./np.maximum(sp,1e-6))
    if smooth_:
        from scipy.ndimage import gaussian_filter1d as gf
        for ax,md in ((0,'nearest'),(1,'wrap' if closed else 'nearest')): Y=gf(X,smooth_,axis=ax,mode=md);X=np.where(pin[...,None],X,Y)
    return X
def press_out(P,body,lift,it=3):
    """points moved out of a body (distance function) until they stand `lift` over it"""
    P=np.array(P,float);sh=P.shape;p=P.reshape(-1,3);E3=np.eye(3)*.7
    for _ in range(it):
        d=body(p)-lift;h=np.nonzero(d<0)[0]
        if not len(h): break
        n=nrm(np.stack([body(p[h]+E3[k])-body(p[h]-E3[k]) for k in range(3)],1));p[h]-=n*d[h][:,None]
    return p.reshape(sh)
def pleat(X,out,n,depth,top=.35,seed=1,closed=False,twist=.0):
    """cloth held up in n uneven pipes: X moved in and out along `out` (rows, columns, 3); depth at the hem, top: how much of it at the held edge"""
    r=np.random.default_rng(seed);nv,nu=X.shape[:2];w=.6+.8*r.random(n);c=np.r_[0,np.cumsum(w)]/w.sum();u=np.linspace(0,1,nu,endpoint=not closed);v=np.linspace(0,1,nv)[:,None];a=.65+.7*r.random(n+1);a[-1]=a[0] if closed else a[-1]
    q=np.interp(u[None]+twist*v,np.r_[c-1,c[1:],c[1:]+1] if closed else c,np.r_[np.arange(n+1)-n,np.arange(1,n+1),np.arange(1,n+1)+n] if closed else np.arange(n+1));A=np.interp(q%n,np.arange(n+1),a);s_=np.cos(q*2*np.pi);s_=np.sign(s_)*np.abs(s_)**.8;return X+np.broadcast_to(out,X.shape)*(depth*(top+(1-top)*v**.75)*A*s_)[...,None]
def smoothgrid(X,nu,nv,closed=False):
    """the draped grid as a smooth surface fn(U,V) for Fig.sheet"""
    from scipy.ndimage import map_coordinates
    n,m=X.shape[:2];A=np.concatenate([X[:,-4:],X,X[:,:4]],1) if closed else X;o=4 if closed else 0
    if not closed: # mirrored edges pull the rim in: carry the cloth on straight beyond its own edge instead
        A=np.concatenate([2*A[:,:1]-A[:,3:0:-1],A,2*A[:,-1:]-A[:,-2:-5:-1]],1);o=3
    A=np.concatenate([2*A[:1]-A[3:0:-1],A,2*A[-1:]-A[-2:-5:-1]],0)
    def fn(U,V_): c=[V_*(n-1)+3,U*(m if closed else m-1)+o];return np.stack([map_coordinates(A[...,k],c,order=3,mode='nearest') for k in range(3)],-1)
    return fn
def cloth(G,X,th,mat,bone,out,closed=False,up=2,uvs=None,lining=None,edge=None,wrg=None,**k):
    """a draped grid drawn as a sheet with thickness; lining: the stuff of its inner side; edge: (radius, stuff) of a rolled or bound hem along the last row. bone: a name or fn(points)->{bone: weights}"""
    n,m=X.shape[:2];nu,nv=(m*up if closed else (m-1)*up+1),(n-1)*up+1;fn=smoothgrid(X,nu,nv,closed);L=np.linalg.norm(np.diff(X,axis=0),axis=2).sum(0).mean();W=np.linalg.norm(np.diff(X,axis=1),axis=2).sum(1).max();uvs=uvs or (W,L)
    u=np.linspace(0,1,nu,endpoint=not closed);v=np.linspace(0,1,nv);UU,VV=np.meshgrid(u,v,indexing='xy');P=fn(UU,VV);b=bone if isinstance(bone,str) else bone(P.reshape(-1,3));k.setdefault('name','cloth')
    if wrg is not None: q=smoothgrid(np.repeat(np.asarray(wrg,float)[...,None],3,2),nu,nv,closed)(UU,VV)[...,0].ravel();k['wr']=np.r_[q,q]
    Y,N=G.sheet(fn,nu,nv,th,mat,b,out=out,closed=closed,uvs=uvs,**k)
    if lining is not None: Q=Y-N*(th+.5);G.sheet(smoothgrid(Q[::up,::up],nu,nv,closed) if up>1 else (lambda U,V_:Q),nu,nv,.6,lining,b,out=(lambda p:-(out(p) if callable(out) else np.asarray(out,float)+0*p)),closed=closed,uvs=uvs,name=k['name']+' lining',lw=k.get('lw',1.)*.5,tb=k.get('tb',0.)-.05)
    if edge is not None: q=Y[-1];q=np.vstack([q,q[:1]]) if closed else q;G.tube(q,edge[0],edge[1],b if isinstance(b,str) else {z:np.repeat(w[-nu:],7) if len(np.shape(w)) else w for z,w in b.items()} if False else (bone if isinstance(bone,str) else max(b,key=lambda z:np.mean(b[z]))),m=7,lw=.55,name='hem',tb=.05,cap=not closed)
    return Y,N
class Trunk:
    """a body or a garment's block as rounds by height: h heights; W half breadth, D half depth, x z the middle, yaw where its front looks (as fwd). ph: 0 its front, pi/2 its right side (toward us), pi the back"""
    def __init__(s,h,W,D,x=0.,z=0.,yaw=0.,ex=2.2,Db=None):
        from scipy.interpolate import PchipInterpolator as PI
        n=len(h);g=lambda v:PI(h,np.broadcast_to(np.asarray(v,float),n));s.h=np.asarray(h,float);s.W,s.D,s.Db,s.x,s.z,s.y=g(W),g(D),g(D if Db is None else Db),g(x),g(z),g(yaw);s.ex=ex
    def c(s,h): h=np.clip(h,s.h[0],s.h[-1]);return np.stack([s.x(h),np.asarray(h,float)+0.,s.z(h)],-1)
    def pt(s,ph,h,off=0.):
        ph,h,off=np.broadcast_arrays(*(np.asarray(q,float) for q in (ph,h,off)));H=np.clip(h,s.h[0],s.h[-1]);c,q=np.cos(ph),np.sin(ph);c2=np.sign(c)*np.abs(c)**(2/s.ex);q2=np.sign(q)*np.abs(q)**(2/s.ex);a=np.radians(s.y(H));f=c2*(np.where(c>0,s.D(H),s.Db(H))+off);r=q2*(s.W(H)+off)
        return np.stack([s.x(H)+np.cos(a)*f-np.sin(a)*r,h,s.z(H)+np.sin(a)*f+np.cos(a)*r],-1)
    def ax(s,ph,h,off=0.):
        """rows: round it, up, out"""
        e=.02;t=s.pt(ph+e,h,off)-s.pt(ph-e,h,off);m=s.pt(ph,h+1.,off)-s.pt(ph,h-1.,off);n=nrm(np.cross(t,m));n=n if n@(s.pt(ph,h,off)-s.c(h))>0 else -n;u=perp(m,n);return np.stack([np.cross(u,n),u,n])
    def out(s,P): return P-s.c(P[:,1])
    def sd(s,p):
        """rough distance, for cloth to lie on (good near its sides)"""
        H=np.clip(p[:,1],s.h[0],s.h[-1]);a=np.radians(s.y(H));x=p[:,0]-s.x(H);z=p[:,2]-s.z(H);f=np.cos(a)*x+np.sin(a)*z;r=-np.sin(a)*x+np.cos(a)*z;D=np.where(f>0,s.D(H),s.Db(H));W=s.W(H);k=(np.abs(f/D)**s.ex+np.abs(r/W)**s.ex)**(1/s.ex);d=(k-1)*np.minimum(D,W);return np.maximum(d,np.abs(p[:,1]-H))
def creases(X,C,L,made,seed=1):
    """folds pressed into a tube of cloth X (rows, round, 3) with middle line C and length L, for what a fall alone does not give. made: list of
    ('bend', where 0..1, direction of the inside of the bend, depth, how many) short folds that fan out from the crook of a joint and fade on its outside;
    ('ring', from, to, depth, how many) slack folds that lie across the tube, broken and uneven (a boot's ankle, a pushed-up sleeve);
    ('pull', from, to, direction, depth, turn) a long fold drawn from one place to another, turning round the tube by `turn` radians"""
    r=np.random.default_rng(seed);nv,nu=X.shape[:2];D=X-C[:,None];R=np.linalg.norm(D,axis=2,keepdims=True);O=D/np.maximum(R,1e-6);R0=float(R.mean());s=np.linspace(0,1,nv)[:,None]*L;off=np.zeros((nv,nu));an=np.linspace(0,2*np.pi,nu,endpoint=False)
    where=lambda v,d:an[int(np.argmax(O[int(np.clip(v,0,1)*(nv-1))]@nrm(d)))];wrap_=lambda a:np.angle(np.exp(1j*a));pr=lambda x,w:-np.exp(-(x/w)**2)+.75*np.exp(-((np.abs(x)-2.1*w)/(1.15*w))**2)
    for m in made:
        if m[0]=='bend':
            _,v,d,dep,n=m;a0=where(v,d);A=wrap_(an-a0)[None]
            for i in range(n):
                k=i-(n-1)/2;s0=v*L+k*R0*.20;tilt=k*.17+r.normal()*.05;y=s-s0-tilt*np.abs(A)*R0*.9-.10*R0*np.sin(A*2+r.random()*6);l=1.75-.16*abs(k)+.3*r.random();off+=dep*(1-.13*abs(k))*pr(y,R0*.062)*ss(l,l*.35,np.abs(A))
        elif m[0]=='ring':
            _,v0,v1,dep,n=m
            for i in range(n):
                s0=L*(v0+(v1-v0)*(i+.5+.5*(r.random()-.5))/n);a0=r.random()*6.28;t=(.30+.35*r.random())*r.choice([-1,1]);l=1.1+1.5*r.random();A=wrap_(an-a0)[None];y=s-s0-t*R0*np.sin(A*.5)*1.1-.10*R0*np.sin(A*2+a0);off+=dep*(.7+.6*r.random())*pr(y,R0*(.075+.04*r.random()))*ss(l,l*.35,np.abs(A))
        elif m[0]=='pull':
            _,v0,v1,d,dep,turn=m;a0=where(v0,d);q=np.clip((s/L-v0)/(v1-v0),0,1);A=wrap_(an[None]-a0-turn*q-.12*np.sin(q*5+a0))*R0;off+=dep*pr(A,R0*(.075+.05*q))*np.sin(np.pi*np.clip((s/L-v0)/(v1-v0),0,1))**.6
    creases.off=off;return X+O*np.maximum(off,-.35*R0)[...,None]
def level(X,C):
    """cloth let fall slides along its limb: its rows brought back square to the middle line C, folds and all, so that a cut at the joint is at the joint"""
    nv,nu=X.shape[:2];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];t=np.linspace(0,s[-1],nv*6);D_=np.stack([np.interp(t,s,C[:,i]) for i in range(3)],1);o=X.copy()
    for j in range(nu):
        d=np.linalg.norm(X[:,j][:,None]-D_[None],axis=2)+.12*np.abs(s[:,None]-t[None]);a=np.maximum.accumulate(t[d.argmin(1)]);a[0]=0;a[-1]=s[-1];a=np.minimum(a,s[-1])+np.arange(nv)*1e-4
        for i in range(3): o[1:-1,j,i]=np.interp(s[1:-1],a,X[:,j,i])
    return o
def knuckle(X,C,R,i,k):
    """cloth drawn in round a joint at row i of the middle line C to k times the limb's radius R[i], free again a limb's width away"""
    a=np.linalg.norm(C-C[i],axis=1)/R[i];q=X-C[:,None];l=np.linalg.norm(q,axis=2);lim=(R[i]*(k*np.sqrt(np.clip(1-np.minimum(a,.35)**2,0,1))+.42*np.maximum(a-.35,0)))[:,None];m=np.minimum(l,lim);m=np.where(a[:,None]<2.2,m,l);k_=m/np.maximum(l,1e-6)
    from scipy.ndimage import gaussian_filter as gf2
    k_=np.minimum(gf2(k_,(5,2.5),mode=('nearest','wrap')),np.where(a[:,None]<.45,k_,1.));Y=C[:,None]+q*k_[...,None];w=ss(1.9,.6,a)[:,None,None]*ss(0,.25,a)[:,None,None];return lerp(Y,np.stack([gf2(Y[...,j],(2.5,2.),mode=('nearest','wrap')) for j in range(3)],-1),w)
def tucked(X,o,d,r):
    """cloth held within a mouth at o, of radius r, opening against d; above the mouth it may swell out again"""
    d=nrm(d);v=X-np.asarray(o,float);s=v@d;q=v-s[...,None]*d;l=np.linalg.norm(q,axis=-1);lim=np.where(s>-3,r,r+np.maximum(-3-s,0)*.9);return np.asarray(o,float)+s[...,None]*d+q*np.minimum(1,lim/np.maximum(l,1e-6))[...,None]
def on_tube(G,X,C,u,v,wu,wv,mat,bone,lift=1.4,th=1.2,seed=1,stitch=BLACK,tb=0.,name='patch',closed=True):
    """a patch sewn on a draped tube: u, v its middle (0..1 round and along), wu, wv its half sizes in the same; uneven, with coarse stitches"""
    nv,nu=X.shape[:2];f=smoothgrid(X,nu,nv,closed);r=np.random.default_rng(seed);j=r.random(4)*6
    mid=lambda V_:np.stack([np.interp(V_*(nv-1),np.arange(nv),C[:,k]) for k in range(3)],-1)
    def fn(U,V_): a=U*2-1;b=V_*2-1;uu=u+wu*(a*(1+.10*np.sin(b*2+j[0]))+.06*np.sin(b*3+j[1]));vv=v+wv*(b*(1+.10*np.sin(a*2+j[2]))+.06*np.sin(a*3+j[3]));P=f(uu,np.clip(vv,0,1));return P+nrm(P-mid(np.clip(vv,0,1)))*lift
    Y,N=G.sheet(fn,22,22,th,mat,bone,out=lambda p:p-C[np.argmin(((p[:,None]-C[None])**2).sum(2),1)],name=name,lw=.9,tb=tb,uvs=(30,30));e=[(i,0,0,1) for i in range(1,21,4)]+[(i,21,0,-1) for i in range(1,21,4)]+[(0,i,1,0) for i in range(3,21,4)]+[(21,i,-1,0) for i in range(3,21,4)]
    for i,k,di,dk in e: n=N[k,i];a=Y[k+2*dk,i+2*di]+n*1.;o=nrm(Y[k,i]-Y[k+2*dk,i+2*di]);G.tube(np.array([a,Y[k,i]+n*1.3,Y[k,i]+o*3.2+n*.2]),.75,stitch,bone,m=5,lw=.15,name='stitch',tint=0)
def sleeve(G,P,r,bones,cuts,mat,ease=1.12,slack=1.10,body=None,nu=52,nv=44,th=1.8,round_=.30,up=V(0,.02,1),steps=80,g=.30,folds=1.5,seed=1,name='sleeve',lw=1.05,grp=0,wear=0.,tuck=None,even=None,knee=None,skin=None,made=(),up2=2,joint=.985,root=0.,both=(True,True),ends=(1.,1.),over=2,wind=None,elbow=None,stop=None,**k):
    """a sleeve or a trouser leg: a tube of cloth on the bent line P (shoulder, elbow, wrist), wider (ease) and longer (slack) than the limb of radii r (along it), held at both ends and let fall,
    so that it folds at the bend and bags where it is loose. bones with cuts: where along it (0..1) one bone's piece ends and the next begins; the pieces share a group, no line between. tuck: (point, direction, radius[, rows]) of the mouth of a boot or glove it goes into: nothing of it stands wider there; rows: only so many rows before the mouth are held (a sharply bent arm). even: (from, to) along it, the cloth grows smooth: no wall where it comes off the body, no crumple in a sharp crook. knee: at the first cut the cloth stands no wider than this times the limb, so that no corner of it shows however far the joint bends (joint: the same number). skin(X, u): a last word on the grid before it is drawn, u the rows' places 0..1. joint: size of the ball put in each cut; root: size of a ball that closes the shoulder end (0 none).
    elbow: the joint's own point (one cut): each half then ends in a round of cloth about it (round_end), as wide on the outside of the bend as the other half's, so that however far one turns about the other the outside is one curve: no corner, no open mouth. Use it for every loose sleeve (RIGS: soft). stop: (joint, outside of the bend, radius) the same for the lower end of a tube of one bone (a boot's leg at the ankle)"""
    from scipy.ndimage import gaussian_filter1d as gf
    P=np.asarray(P,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,L[-1],nv);C=np.stack([np.interp(t,L,P[:,i]) for i in range(3)],1);C=np.vstack([C[:1],gf(C,nv*round_*.22,axis=0,mode='nearest')[1:-1],C[-1:]]);u=t/L[-1];R=np.interp(u,np.linspace(0,1,len(r)),r) if len(r)<4 else smooth(r,u)
    T,S_,U=frames(C,up);ph=np.linspace(0,2*np.pi,nu,endpoint=False);D=S_[:,None]*np.cos(ph)[None,:,None]+U[:,None]*np.sin(ph)[None,:,None];e=np.interp(u,[0,.12,.88,1],[ends[0],ease,ease,ends[1]]) if np.ndim(ease)==0 else np.interp(u,np.linspace(0,1,len(ease)),ease);rg=np.random.default_rng(seed);q=u[:,None]*nv*.42+.8*np.sin(ph+rg.random()*6)[None]+rg.random()*6;X=C[:,None]+D*(R*e)[:,None,None]
    ru=(2*np.pi*R*np.maximum(e,1.)/nu)[:,None]*np.ones((1,nu));rv=np.linalg.norm(np.diff(X,axis=0),axis=2)*slack;X=X+D*(folds*np.sin(q)*np.sin(np.pi*u)[:,None]**.5)[...,None]*(both[0] or both[1]);pin=np.zeros((nv,nu),bool);pin[0]=both[0];pin[-1]=both[1]
    lim=[('cap',C[i],C[min(i+4,nv-1)],R[i]*.94,R[min(i+4,nv-1)]*.94) for i in range(0,nv-1,4)];b=body_sdf(lim+(body or []),4.);X=drape(X,pin,b,lift=.8,closed=True,ru=ru,rv=rv,steps=steps,g=g,bend=.16,seed=seed,wind=wind);X=X if knee is None else level(X,C);X=creases(X,C,L[-1],made,seed);X=lerp(X,np.stack([gf(gf(X[...,i],3.5,axis=0,mode='nearest'),4.,axis=1,mode='wrap') for i in range(3)],-1),ss(*even,u)[:,None,None]) if even else X;i0=0 if tuck is None or len(tuck)<4 else max(int(np.argmin(np.linalg.norm(C-np.asarray(tuck[0],float),axis=1)))-tuck[3],0);X=X if tuck is None else np.concatenate([X[:i0],tucked(X[i0:],*tuck[:3])]);X=X if knee is None else knuckle(X,C,R,int(round(cuts[0]*(nv-1))),knee);X=X if skin is None else skin(X,u);wg=np.clip(creases.off/3.,-.6,1.)*wear if wear else None;c=[0]+[int(round(q*(nv-1))) for q in cuts]+[nv-1];grp=grp or 9800+seed
    out=lambda p:p-C[np.argmin(((p[:,None]-C[None])**2).sum(2),1)]
    if elbow is not None:
        n_=nv-1;Es=np.asarray(elbow,float);h=[(X[:c[1]+1],C[:c[1]+1],None if wg is None else wg[:c[1]+1]),(X[:c[1]-1:-1],C[:c[1]-1:-1],None if wg is None else wg[:c[1]-1:-1])];inn=nrm(sum(nrm(q[1][int(len(q[1])*.45)]-Es) for q in h)*V(1,1,0));rb=float(np.mean([outer_reach(x_,c_,Es,-inn) for x_,c_,_ in h]));G.sj=getattr(G,'sj',[])+[(Es,max(rb*1.3,float(R[c[1]])*1.7),grp)]
        for (x_,c_,w_),bn in zip(h,bones):
            Y,cp,ax_,w_=round_end(x_,c_,Es,-inn,rb,w_);kk=dict(closed=True,lw=lw,grp=grp,rnd=.5,**k);cloth(G,Y,th,mat,bn,out,up=up2,name=name,uvs=(2*np.pi*R.mean(),L[-1]*len(Y)/nv),wrg=w_,**kk);cloth(G,cp,th,mat,bn,lambda p:p-Es+ax_*rb*.25,up=2,name=name+' joint',uvs=(2*np.pi*R.mean(),rb*1.6),**kk)
        c=c[:1]
    if stop is not None:
        Es,ou,rb=np.asarray(stop[0],float),nrm(np.asarray(stop[1],float)*V(1,1,0)),float(stop[2]);G.sj=getattr(G,'sj',[])+[(Es,rb*1.5,grp)];Y,cp,ax_,w_=round_end(X,C,Es,ou,rb,wg);kk=dict(closed=True,lw=lw,grp=grp,rnd=.5,**k);cloth(G,Y,th,mat,bones[0],out,up=up2,name=name,uvs=(2*np.pi*R.mean(),L[-1]),wrg=w_,**kk);cloth(G,cp,th,mat,bones[0],lambda p:p-Es+ax_*rb*.25,up=2,name=name+' joint',uvs=(2*np.pi*R.mean(),rb*1.6),**kk)
    for i,bn in enumerate(bones if elbow is None and stop is None else ()): a=max(c[i]-(over if i else 0),0);z=min(c[i+1]+(over if i<len(bones)-1 else 0),nv-1);cloth(G,X[a:z+1],th,mat,bn,out,closed=True,up=up2,name=name,lw=lw,grp=grp,rnd=.5,uvs=(2*np.pi*R.mean(),L[-1]*(z-a)/nv),wrg=None if wg is None else wg[a:z+1],**k)
    for i,q in enumerate(c[1:-1]): G.ball(C[q],R[q]*joint,mat,bones[i],nu=30,nv=20,lw=lw,name=name+' joint',grp=grp,rnd=.5,**{z:w for z,w in k.items() if z in ('tb','tint')})   # what a bent joint would leave open
    if root: G.ball(C[1],R[1]*e[1]*root,mat,bones[0],nu=30,nv=20,lw=lw,name=name+' root',grp=grp,rnd=.5,**{z:w for z,w in k.items() if z in ('tb','tint')})   # an arm that a motion brings before the chest shows its shoulder
    return X,C
def outer_reach(X,C,E,o):
    """how far the cloth stands out from the joint E on the side o (the outside of the bend), where it passes the joint"""
    d=joint_way(C,E);q=(X.mean(1)-E)@d;i=int(np.argmin(np.abs(q)));return float(((X[i]-E)@nrm(o-(o@d)*d)).max())
def joint_way(C,E,back=60.):
    """the way a limb's middle line C comes to its joint E, in the picture's plane (there it turns)"""
    L=np.linalg.norm(C-E,axis=1);n=len(C);j=next((i for i in range(n-1,-1,-1) if L[i]>back),0);return nrm((E-C[j])*V(1,1,0))
def round_end(X,C,E,o,R,w=None,keep=.16,n=13):
    """one half of a sleeve, its rows running toward the joint E, finished as a round of cloth about E: on the outside of the bend (o) it stands R from E all the way round, as the other half does. The folds are kept to within keep*R of the joint.
    returns the half to the plane through E square to its own way, its round end (a grid of n rows), its direction, and w (numbers a row) to match"""
    from scipy.ndimage import gaussian_filter1d as gf
    d=joint_way(C,E);oo=nrm(o-(o@d)*d);s=(X.mean(1)-E)@d;ok=np.nonzero(s<-keep*R)[0];k=ok[-1] if len(ok) else 0
    while k>1 and ((X[k]-E)@d).max()>-.02*R: k-=1   # a row of a sharply bent sleeve lies aslant: none of it may stand past the joint
    q=X[k]-E;al=q@d;ro=q-al[:,None]*d;rr=np.linalg.norm(ro,axis=1);D_=ro/np.maximum(rr,1e-6)[:,None];c_=D_@oo;r0=gf(rr,len(rr)*.03,mode='wrap');r0=lerp(r0,np.full_like(r0,R),ss(.15,.85,c_));X=X.copy()
    a_=(X[:k+1]-E)@d;v_=X[:k+1]-E-a_[...,None]*d;l_=np.linalg.norm(v_,axis=2);t_=np.maximum(l_+(r0-rr)[None]*ss(-.9*max(R,24.),0,a_),r0[None]*np.sqrt(np.clip(1-(a_/R)**2,0,1))+.6*(np.abs(a_)<R));X[:k+1]+=v_/np.maximum(l_,1e-6)[...,None]*(t_-l_)[...,None]   # and it holds the other half's round end within it: at rest nothing of that looks out
    q=X[k]-E;al=q@d;ro=q-al[:,None]*d;rr=np.linalg.norm(ro,axis=1);D_=ro/np.maximum(rr,1e-6)[:,None]
    nm=max(int(round(-al.mean()/max(np.linalg.norm(np.diff(X.mean(1),axis=0),axis=1).mean(),1e-6))),2);T=np.linspace(0,1,nm+1)[1:];Y=np.concatenate([X[:k+1],np.stack([E+d*(al*(1-t))[:,None]+D_*(rr+(r0-rr)*(t*t*(3-2*t)))[:,None] for t in T])])
    cap=np.stack([E+(D_*np.cos(a)+d*np.sin(a))/np.sqrt((np.sin(a)/R)**2+(np.cos(a)/r0)**2)[:,None] for a in np.linspace(0,np.radians(88.5),n)]);return Y,cap,d,None if w is None else np.concatenate([w[:k+1],w[k:k+1]*(1-T)[:,None]])
def shadeless(G,M):
    """M['nc']: the faces that throw no shadow and close nothing in. At a joint built with elbow=, the ends of the two halves lie inside each other; each is lit as if the other were not there, or it is black when the joint opens"""
    if not getattr(G,'sj',None): return
    g=M['G'][M['obj']];m=np.zeros(len(g),bool);c=M['V'][M['F']].mean(1)
    for E,r,k in G.sj: m|=(g==k)&(np.linalg.norm((c-E)*V(1,1,.6),axis=1)<r)
    M['nc']=m
def glove_cuff(G,E,W,bone,l=34.,r0=14.,r1=24.,mat=DLEATH,th=2.4,scallop=2.5,start=.0,fringe=False,up=V(0,.02,1),tb=0.,seam=True,neat=False,**k):
    """a gauntlet's flared cuff from the wrist W back over the forearm toward E. bone: the forearm, so that the hand turns inside it. neat: no stitches where it turns from us (they stood out along its edge)"""
    E,W=np.asarray(E,float),np.asarray(W,float);d=nrm(E-W);f=perp(up,d);s=np.cross(d,f);ph=2*np.pi;c=W-d*(4+start)
    fn=lambda U,V_:c+d*((l+4+start+scallop*np.cos(U*ph*2+.6))*V_)[...,None]+(f*np.cos(U*ph)[...,None]+s*np.sin(U*ph)[...,None])*(r0+(r1-r0)*V_**1.5+.8*np.sin(U*ph*3+V_*4)*V_)[...,None]
    X,_=G.sheet(fn,56,18,th,mat,bone,out=lambda P:P-(c+np.outer((P-c)@d,d)),closed=True,name='cuff',uvs=(ph*r1,l),lw=1.05,tb=tb,wr=np.repeat(np.linspace(-.1,.35,18),56) if False else .05,**k)
    G.ball(W,(r0*.90,)*3,mat,bone,nu=24,nv=16,name='cuff joint',lw=.9,tb=tb-.10)   # the glove's wrist: closed however the hand turns
    e=X[-1];G.tube(np.vstack([e,e[:1]]),1.5,mat,bone,m=7,name='hem',lw=.5,tb=tb+.10,wr=.5,cap=False)
    if seam: q=X[-4]+nrm(X[-4]-(c+np.outer((X[-4]-c)@d,d)))*1.;[G.tube(q[[i,i+1]],.6,mat,bone,m=5,lw=.2,name='stitch',tb=tb+.35) for i in range(0,55,2) if not neat or nrm(X[-4][i]-(c+((X[-4][i]-c)@d)*d))[2]>.35]
    return X
def boot(G,K,A,yaw,sfx,out,h0=.10,r=(27,29,25,18.5,17.5),mat=LEATH,tb=-.10,cuff=26.,cuff_out=9.,foot=1.,toe_up=0.,heel=True,strap_=True,slack=1.06,seed=3,pitch=0.,made=None,fasten='strap',spring=3.5,seams=True,wear=.55,sole=DLEATH,metal=BRASS,wavy=1.,stump=58.,wing=1.,ankle_r=0.,draw_in=0.,**k):
    """a soft boot: leg of leather that slumps in creases at the ankle, foot with its instep, a shaped sole (arch, toe spring) and stacked heel, the top turned down (cuff: its depth, 0 a plain bound edge).
    K knee, A ankle, yaw where the toe looks; h0: how far down the shin it begins; pitch: heel lifted (degrees). fasten: 'strap' over the instep and under the arch, 'spur' the same with a
    butterfly of leather, 'lace' up the outside, 'buckles' round the leg, None. wear: how rubbed its creases, toe and heel are. stump: how high the foot's own piece goes up inside the leg (58; lower, 45, and nothing of it looks out behind when the ankle bends far); wing: how far the spur's butterfly rises before the shin. ankle_r: leg and foot each end in a round of this radius about the ankle (RIGS soft: shin over foot), so that no hem or heel looks out however the ankle bends; about 17. draw_in: over so many units above the ankle (45) the front of the leg narrows to that round: wider than the foot's ball, its line ran on past the ankle and stood off as a spur when the foot bent"""
    K,A=np.asarray(K,float),np.asarray(A,float);d=fwd(yaw);s=rgt(yaw);sc=foot;q=np.radians(pitch);f=d*np.cos(q)-UP*np.sin(q);u=UP*np.cos(q)+d*np.sin(q);ft='foot_'+sfx;sh='shin_'+sfx;fasten=fasten if strap_ else None
    a0=lerp(K,A,h0);B=A-u*14*sc+f*3;g=A-u*(A[1]-4) if pitch==0 else A-u*46*sc;g_=9900+G.B.bn.index(ft)%2   # g: under the ankle on the sole
    P=lambda x,y,z:g+f*x*sc+u*y*sc+s*z*sc;ax=np.stack([f,u,s]);low=lambda x:-5.2*ss(-6,44,x)+spring*np.maximum((x-56)/30,0)**2   # the sole falls from the heel's seat to the ball, and rises at the toe
    def fo(p,cap=True):
        v=(p-g)@ax.T/sc;x,y,z=v.T;y=y-low(x);v=np.stack([x,y,z],1);w=sd_ell(v,(-10,17,0),np.eye(3),(21,20,18));w=smin(w,sd_cap(v,V(-4,30,0),V(0,46,0),16.,(ankle_r-.6)/sc) if ankle_r else sd_cap(v,V(-4,40,0),V(-7+2*(58-stump)/13,stump-2,0),16.5,14.5-3.5*(58-stump)/13),10);w=smin(w,sd_cap(v,V(6,28,1),V(48,13,3),20,12.5),12);w=smin(w,sd_ell(v,(52,10,4),np.eye(3),(33,11.5,18.5)),9)
        w=w+1.7*np.sin(x*.42+z*.10)*np.exp(-((x-45)/12)**2)*ss(6,18,y)+1.6*np.sin(y*.50+x*.35)*np.exp(-((y-40)/13)**2-((x-2)/26)**2);w=np.maximum(w,3.-y);return np.maximum(w*sc,(y-stump)*sc) if cap and not ankle_r else w*sc
    def ankle(X,u_): # the shaft lies on the foot all round, then goes into it along one even line: two skins that cross here and there showed as torn flakes
        p=X.reshape(-1,3);U_=np.repeat(u_,X.shape[1]);s_=fo(p,False);e_=np.eye(3)*.6;n_=nrm(np.stack([fo(p+e_[i],False)-fo(p-e_[i],False) for i in range(3)],1));lo=np.interp(U_,[.50,.66,.82,.93,1],[-40,1.4,1.4,-4.5,-7]);hi=np.interp(U_,[.76,.82,.93,1],[60,1.4,-4.5,-7]);m_=np.clip(np.clip(s_,lo,hi)-s_,-16,16);Y=(p+n_*m_[:,None]).reshape(X.shape)
        from scipy.ndimage import gaussian_filter as gf2
        return lerp(X,np.stack([gf2(Y[...,i],(1.6,1.6),mode=('nearest','wrap')) for i in range(3)],-1),ss(.48,.62,u_)[:,None,None])
    X,C=sleeve(G,[a0,A+UP*4,B],r,(sh,),(),mat,ease=1.04,slack=slack,nu=56,nv=60,th=2.2,round_=.16,seed=seed,folds=1.,name='boot',tb=tb,steps=50,g=.4,ends=(1.02,.98),grp=g_,wear=wear,skin=None if ankle_r else ankle,stop=(A,-f,ankle_r) if ankle_r else None,made=made or (('ring',.60,.97,2.6,6),('bend',.88,f,3.0,4),('ring',.15,.55,1.3,3)),**k)
    if draw_in and ankle_r: # in the picture's plane: along the shin (t, 0 at the ankle) and before it (x)
        d_=nrm((A-K)*V(1,1,0));e_=V(-d_[1],d_[0],0);e_=e_ if e_@d>0 else -e_;B_=[p for p in G.B.P[-6:] if p['name'] in ('boot','boot joint') and p['W'][:,G.B.bn.index(sh)].mean()>.5];Q_=np.vstack([p['V'] for p in B_])-A;b_=np.linspace(-draw_in-6,2.,36);xm=np.array([(Q_@e_)[np.abs(Q_@d_-c_)<2.5].max(initial=1.) for c_ in b_])
        for p in B_: q_=p['V']-A;t=q_@d_;x=q_@e_;w_=ss(-draw_in,-4,t)*(x>0);p['V']=p['V']+e_*(x*w_*(np.minimum((ankle_r+1.)/np.interp(t,b_,xm),1.)-1))[:,None]
    ht=62 if not ankle_r else 50+ankle_r/sc;c=np.array([P(-40,-10,-34),P(96,-10,-34),P(-40,ht,34),P(96,ht,34),P(-40,ht,-34),P(96,-10,34)]);Vv,F,N=mesh_sdf(fo,c.min(0),c.max(0),1.8);v=(Vv-g)@ax.T/sc;cr=np.sin(v[:,0]*.42+v[:,2]*.10)*np.exp(-((v[:,0]-45)/12)**2)*ss(6,18,v[:,1])
    G.add(Vv,F,mat,ft,N=N,uv=np.stack([v[:,2]*sc,v[:,0]*sc],1),name='shoe',lw=1.1,tb=tb-.14*ss(12,0,v[:,1]-low(v[:,0])),wr=wear*(.85*np.exp(-((v[:,0]-76)/10)**2)+.6*np.exp(-((v[:,0]+30)/6)**2)+.7*np.clip(cr,0,1)-.5*ss(9,2,v[:,1]-low(v[:,0]))),grp=g_,rnd=.5)
    t=np.linspace(0,2*np.pi,56,endpoint=False);x=np.where(np.cos(t)>0,28+60*np.cos(t),28+61*np.cos(t));zz=np.interp(x,[-33,-22,-4,14,48,72,84,88],[8,15,16.5,14.5,22,16,8,1])*np.sign(np.sin(t))*np.abs(np.sin(t))**.55
    def slab(rings,xm,nm,tbb,m=sole): # rings: (height over the sole's line, how far out) from below up
        R=[np.array([P(min(a,xm+gr*.3),(low(a) if nm!='heel' else 0)+y,b+3*np.exp(-((a-52)/22)**2)+gr*np.sign(b)) for a,b in zip(x,zz)]) for y,gr in rings];n=len(x);Vv=np.vstack(R+[[R[0].mean(0)],[R[-1].mean(0)]]);F=[]
        for i in range(len(R)-1):
            for j in range(n): e=(j+1)%n;F+=[[i*n+j,i*n+e,(i+1)*n+e],[i*n+j,(i+1)*n+e,(i+1)*n+j]]
        for j in range(n): e=(j+1)%n;F+=[[len(R)*n,e,j],[len(R)*n+1,(len(R)-1)*n+j,(len(R)-1)*n+e]]
        F=orient(Vv-Vv.mean(0),np.array(F));vv,ff,nn,_=autosmooth(Vv,F,50);G.add(vv,ff,m,ft,N=nn,name=nm,lw=.85,tb=tbb,wr=.1)
    slab(((.6,-1.5),(1.2,.6),(4.0,1.1),(5.2,.3)),99,'sole',-.16)
    e=[P(a,low(a)+5.0,b+3*np.exp(-((a-52)/22)**2)+1.3*np.sign(b)) for a,b in zip(x,zz)]
    for j in range(0,56,2): G.tube(np.array([e[j],lerp(e[j],e[(j+1)%56],.8)]),.55,mat,ft,m=5,lw=.12,name='stitch',tb=tb+.35,tint=0)
    if heel: slab(((-4.,-1.6),(-1.6,-.9)),-6,'heel',-.26);slab(((-1.4,-.7),(1.6,.3)),-5,'heel',-.16)
    if seams: tube_seam(G,X,C,np.asarray(out,float)*.55-f,.10 if not cuff else .04,.60 if ankle_r else .80,sh,mat,tb=tb,two=True)
    T=nrm(A-K);fr=perp(np.asarray(out,float),T);sd=np.cross(T,fr)
    if cuff:
        n=64;ph=2*np.pi;rg=np.random.default_rng(seed);p1,p2=rg.random(2)*6;r0=r[0]*1.03
        def cf(U,V_): a=U*ph;w=1+wavy*(.16*np.sin(a*2+p1)+.10*np.sin(a*5+p2));h=-9*np.sin(np.minimum(V_/.22,1)*np.pi*.5)*1.+(cuff+9)*np.maximum(V_-.22,0)/.78*w;o=np.interp(V_,[0,.12,.3,1],[-1.,3.5,5.5,cuff_out])+(2.0*np.sin(a*4+p2)+1.2*np.sin(a*7+p1))*V_;return a0+T*(h)[...,None]+(fr*np.cos(a)[...,None]+sd*np.sin(a)[...,None])*(r0+o)[...,None]
        w_=np.repeat(np.interp(np.linspace(0,1,20),[0,.15,.3,.85,1],[.2,.75,.0,.0,.6]),n)*wear*1.6;Y,_=G.sheet(cf,n,20,2.2,mat,sh,out=lambda p:p-a0-np.outer((p-a0)@T,T),closed=True,name='boot top',uvs=(ph*r0,cuff),lw=1.1,tb=tb+.10,wr=np.r_[w_,w_]);e=Y[-1];G.tube(np.vstack([e,e[:1]]),1.3,mat,sh,m=7,name='hem',lw=.45,tb=tb+.2,wr=.6,cap=False)
        q=Y[-3]+nrm(Y[-3]-Y[-3].mean(0))*.9
        for i in range(0,n,2): G.tube(q[[i,(i+1)%n]],.45,mat,sh,m=5,lw=.12,name='stitch',tb=tb+.36,tint=0)
    else:
        e=X[0]+nrm(X[0]-C[0])*.6;G.tube(np.vstack([e,e[:1]]),2.,mat,sh,m=8,name='hem',lw=.7,tb=tb+.10,wr=.6,cap=False);q=X[2]+nrm(X[2]-C[2])*1.;[G.tube(q[[i,i+1]],.45,mat,sh,m=5,lw=.12,name='stitch',tb=tb+.35,tint=0) for i in range(0,55,2)]
    bs=(ft,sh)
    if fasten in ('strap','spur'): # once round: over the instep and under the arch, so that it begins and ends nowhere
        o=P(12,14+low(12),1);w=nrm(u*.80+f*.60);n=72;a=np.linspace(0,2*np.pi,n,endpoint=False);D=np.outer(np.cos(a),s)+np.outer(np.sin(a),w);R=taut(hug(G,bs,o,D,90*sc),3);q=o+D*(R+1.3)[:,None];G.tube(np.vstack([q,q[:1]]),3.9*sc,DLEATH,ft,rb=1.4,up=np.vstack([D,D[:1]]),exp=5,m=12,name='strap',lw=.8,cap=False,wr=.25)
        i=5;t_=nrm(q[i+1]-q[i-1]);n_=perp(D[i],t_);buckle(G,q[i]+n_*1.5,np.stack([t_,np.cross(n_,t_),n_]),ft,5,6,mat=metal)
        if fasten=='spur':
            from scipy.ndimage import gaussian_filter1d as gf_
            along=nrm(np.cross(s,w));along=along if along@f>0 else -along
            def wingl(U,V_): an=np.pi/2+(U-.5)*1.9;b=(V_-.5)*2;wd=(17*np.abs(np.cos((U-.5)*2.6))**.7+3.5+2.5*np.cos((U-.5)*14))*sc*np.where(b<0,wing,1.);oo=o+along*(b*wd)[...,None];D_=s*np.cos(an)[...,None]+w*np.sin(an)[...,None];R_=hug(G,bs,oo.reshape(-1,3),D_.reshape(-1,3),90*sc,skip=('strap',));R_=np.where(np.isnan(R_),np.nanmedian(R_),R_).reshape(U.shape);R_=np.maximum(gf_(gf_(R_,2.2,axis=0,mode='nearest'),2.6,axis=1,mode='nearest'),gf_(R_,.8,axis=1,mode='nearest'));return oo+D_*(R_+2.4)[...,None]
            Y,_=G.sheet(wingl,30,14,1.8,mat,ft,out=lambda p:p-o,name='cuff',lw=1.,uvs=(50,36),tb=tb+.08,wr=.12);e=np.vstack([Y[0],Y[1:,-1],Y[-1][::-1],Y[1:-1,0][::-1],Y[0][:1]]);G.tube(e,1.1,mat,ft,m=6,lw=.4,name='hem',tb=tb+.22,wr=.6);G.ball(o+w*(hug(G,(ft,),o,w[None],90)[0]+.5),(3.4,3.4,2.4),metal,ft,ax=np.stack([s,np.cross(w,s),w]),lw=.6,name='stud')
    elif fasten=='lace':
        nv,nu=X.shape[:2];fn=smoothgrid(X,nu,nv,True);k0=int(np.argmax(nrm(X[nv//2]-C[nv//2])@nrm(np.asarray(out,float)*.75+f*.65)))/nu;vv=np.linspace(.04,.74,7);da=.042;pt=lambda uu,vv_,l:(lambda q,m:q+nrm(q-m)*l)(fn(np.array([[uu%1.]]),np.array([[vv_]]))[0,0],C[int(vv_*(nv-1))])
        sl=np.array([pt(k0,x_,.6) for x_ in np.linspace(.0,.78,30)]);G.tube(sl,np.interp(np.linspace(0,1,30),[0,1],[3.4,1.4]),BLACK,sh,rb=.5,up=sl-np.stack([np.interp(np.linspace(0,.78,30)*(nv-1),np.arange(nv),C[:,j]) for j in range(3)],1),m=8,lw=.4,name='slit',tint=0,tb=.1)
        for q_ in vv:
            for sg in (1,-1): G.ball(pt(k0+sg*da,q_,1.1),1.5,metal,sh,nu=10,nv=8,lw=.35,name='eyelet')
        for q0,q1 in zip(vv[:-1],vv[1:]):
            for sg in (1,-1): G.tube(np.array([pt(k0+sg*da,q0,1.9),pt(k0,(q0+q1)/2,2.8+.5*sg),pt(k0-sg*da,q1,1.9)]),1.0,HEMP,sh,m=6,lw=.4,name='lace')
        o=pt(k0,vv[0]-.02,3.)
        for sg in (1,-1): G.tube(spline(np.array([o,o+s*sg*5+UP*3,o+s*sg*9-UP*2,o+s*sg*3-UP*2]),12),.9,HEMP,sh,m=6,lw=.4,name='lace');G.tube(spline(np.array([o,o+s*sg*3-UP*8,o+s*sg*4-UP*17]),8),.9,HEMP,sh,m=6,lw=.4,name='lace')
    elif fasten=='buckles':
        nv=len(C)
        for v_ in (.22,.48,.74):
            i=int(v_*(nv-1));Tn=nrm(C[i+1]-C[i-1]);e1=perp(np.asarray(out,float),Tn);e2=np.cross(Tn,e1);a=np.linspace(0,2*np.pi,64,endpoint=False);D=np.outer(np.cos(a),e1)+np.outer(np.sin(a),e2);tl=Tn*0;R=taut(hug(G,bs,C[i],D,70),3);q=C[i]+D*(R+1.2)[:,None]+np.outer(1.6*np.sin(a+v_*9),Tn);G.tube(np.vstack([q,q[:1]]),4.2,DLEATH,sh,rb=1.5,up=np.vstack([D,D[:1]]),exp=5,m=12,name='strap',lw=.85,cap=False,wr=.3,tb=.04)
            j=2 if e2@f>0 else 62;t_=nrm(q[(j+1)%64]-q[(j-1)%64]);n_=perp(D[j],t_);buckle(G,q[j]+n_*1.6,np.stack([t_,np.cross(n_,t_),n_]),sh,5.5,6.5,mat=metal)
    return X,C,P
def around(T,h0,h1,off,body=None,**k):
    """fn(U,V) for Fig.sheet: a band round a Trunk from height h0 to h1 (numbers or functions of the angle)"""
    f=lambda q:(q if callable(q) else (lambda a:q));return lambda U,V_:(lambda a:T.pt(a,f(h0)(a)+(f(h1)(a)-f(h0)(a))*V_,f(off)(a)))(U*2*np.pi)
# ---- loose things (Cole, 2026-12-31: everything loose dangles; no drawing is bent or stretched, a whole piece on its own bone swings)
def hang(G,bone,at,shades=False):
    """`bone` (one of the module's BONES, and in RIGS loose={bone: (parent, kind)}) hangs from the point `at` and swings by itself in the game. It throws no shadow on the rest: a shadow would stay behind when it swings away (shades: it does, all the same)"""
    if not hasattr(G,'loose'): G.loose={}
    G.loose[bone]=(np.asarray(at,float),shades)
def give(G,start,bone,names=None,end=None):
    """the pieces made since number `start` (len(G.B.P) before) go to another bone: all of them, or those called names"""
    for p in G.B.P[start:end]:
        if names is None or p['name'] in names: p['W']=np.zeros_like(p['W']);p['W'][:,G.B.bn.index(bone)]=1
def held_in(G,name,bone,piv,x,h,soft=10.,turn=33.,low=6.):
    """what of the piece(s) `name` lies hidden behind a belt or sash (below h) is drawn in to within x of the joint piv, in front: the trunk turns there, and a shirt's foot came out under the sash as a white lump when he fell. turn: how far he bows (degrees); low: how far under the joint it may then come"""
    for p in G.B.P:
        if p['name']!=name or p['W'][:,G.B.bn.index(bone)].mean()<.5: continue
        q=p['V'];d=(q-piv)[:,:2];l=np.linalg.norm(d,axis=1);k=ss(h+soft,h,q[:,1])*(d[:,0]>0);a_=np.radians(turn)-np.arctan2(d[:,1],d[:,0]);t=np.minimum(np.minimum(l,x),low/np.maximum(np.sin(np.clip(a_,1e-3,np.pi/2)),1e-3));f=1+(t/np.maximum(l,1e-6)-1)*k;p['V']=np.c_[np.asarray(piv)[:2]+d*f[:,None],q[:,2]]
def strip(G,X,bones,draw,grp=9870):
    """a hanging strip of cloth (rows from the top down, across) parted into len(bones) pieces that swing one from another. Each ends in a round about the joint, the lower one lies on top and thins out over the upper: no line and no corner. draw(rows, bone, group). returns the last bone"""
    n,m=X.shape[:2];Y=smoothgrid(X,m,n)(*np.meshgrid(np.linspace(0,1,m*3-2),np.linspace(0,1,n*3-2),indexing='xy'));mid=Y.mean(1);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(mid,axis=0),axis=1))];k=[0]+[int(np.argmin(np.abs(s-s[-1]*q/len(bones)))) for q in range(1,len(bones))]+[len(Y)-1];nar=lambda i,c,r:mid[i]+(Y[i]-mid[i])*max(1-((s[i]-s[c])/r)**2,.0009)**.5
    if not hasattr(G,'soft'): G.soft=[]
    for q,b in enumerate(bones):
        a,z=k[q],k[q+1];top=[];bot=[]
        if q: r=np.linalg.norm(Y[a][-1]-Y[a][0])/2;top=[nar(i,a,r) for i in range(a) if s[a]-s[i]<r]
        if q<len(bones)-1: r=np.linalg.norm(Y[z][-1]-Y[z][0])/2;bot=[nar(i,z,r) for i in range(z+1,len(Y)) if s[i]-s[z]<r]
        draw(np.stack(top+[Y[i] for i in range(a,z+1)]+bot),b,grp);hang(G,b,mid[a])
        if q: G.soft.append((b,bones[q-1],mid[a],nrm((mid[min(a+12,len(Y)-1)]-mid[a])*V(1,1,0)),np.linalg.norm(Y[a][-1]-Y[a][0])*.5))
    return bones[-1]
def over_again(G,name,where,bone,grp,*fades):
    """the piece called `name` once more, only where(points)<0, on another bone: a part of a cape that goes up with the arm under it, over the cape that stays. At rest the two are one; along each fade (at, way: from there into the piece, over how far) it thins out into the other"""
    p=next(q for q in reversed(G.B.P) if q['name']==name);p['grp']=grp;m=where(p['V'][p['F']].mean(1))<0;u,iv=np.unique(p['F'][m].ravel(),return_inverse=True);W=np.zeros((len(u),p['W'].shape[1]),p['W'].dtype);W[:,G.B.bn.index(bone)]=1;G.B.P.append(dict(p,F=iv.reshape(-1,3),W=W,**{q:p[q][u] for q in ('V','N','uv','tb','wr')}))
    if not hasattr(G,'soft'): G.soft=[]
    G.soft+=[(bone,None,np.asarray(at,float),nrm(np.asarray(way,float)*V(1,1,0)),float(ln),[grp]) for at,way,ln in fades]
def places(order,new,z=None):
    """layers put in later take a number just above the one before them in the order; every other keeps the number it had, by which motions put limbs between them"""
    o={};n=0;last=0.;k=0
    for name,_ in order:
        if name in new: k+=1;o[name]=round(last+.01*k,3)
        else: o[name]=(z or {}).get(name,n);last=o[name];n+=1;k=0
    return dict(o,**{q:v for q,v in (z or {}).items() if q in new})
def settle(G,M):
    """after pack() and M['J']: what rig_out.py needs of the loose pieces and soft joints; a loose piece throws no shadow"""
    shadeless(G,M);L=getattr(G,'loose',{});M['J'].update({q:p.copy() for q,(p,_) in L.items()});M['SOFT']=getattr(G,'soft',[]);b=M['W'].argmax(1)[M['F'][:,0]];still=np.isin(b,[list(M['bones']).index(q) for q,(_,k) in L.items() if not k])
    if still.any(): M['nc']=still if M.get('nc') is None else M['nc']|still
def sash(G,T,h0,h1,bone,mat=RED,off=5.,knot=2.2,tails=((118,20,0.),(88,17,.8)),body=None,wind=(-.10,0,.0),seed=2,folds=4,tilt=0.,tb=0.,fringe=0.,tail_bone=None,over=None,along=False,back=None,loose=None):
    """a long scarf wound round the waist: bunched folds that run round it, a knot at angle `knot`, tails that hang. h0 top, h1 foot. over: names of what it is tied round (a bib, an apron's edge): it lies on them all the way, whole and as broad as elsewhere. along: the pen's strokes run with its folds, not across (across they are a row of bars). back: how far it stands off behind the knot, where that is less than off. loose: for each tail its bones from the knot down: it swings by itself (hang), in as many pieces as it has bones"""
    ph=2*np.pi;r=np.random.default_rng(seed);tl=lambda a:tilt*np.cos(a-knot)
    def fn(U,V_):
        a=U*ph;v=V_+.10*np.sin(a*2+1)+.05*np.sin(a*5+2);pin=np.exp(-((np.angle(np.exp(1j*(a-knot))))/.45)**2);h=(h0+h1)/2+tl(a)+(h0-h1)*(.5-V_)*(1-.38*pin);f=np.abs(np.sin(v*np.pi*folds+.6*np.sin(a*3)));
        off_=off if back is None else lerp(off,back,ss(.3,.9,np.angle(np.exp(1j*(a-knot))))*ss(0,-.6,np.abs(np.angle(np.exp(1j*(a-knot))))-np.pi));P=T.pt(a,h,off_*np.sqrt(np.clip(1-(V_*2-1)**2*.86,0,1))+3.4*f**.6-1.)
        if over is None: return P
        from scipy.ndimage import maximum_filter as mf,gaussian_filter as gf
        Q=P.reshape(-1,3);c_=T.c(Q[:,1]);v_=(Q-c_)*V(1,0,1);l_=np.linalg.norm(v_,axis=1);r_=hug(G,('torso','pelvis'),c_,v_/l_[:,None],only=over).reshape(a.shape);k_=1.4+3.4*f**.6+3.*np.sqrt(np.clip(1-(V_*2-1)**2,0,1));md=('nearest','wrap')
        r_=gf(mf(np.fmax(r_,l_.reshape(a.shape)-k_-9.),(9,9),mode=md),(2.5,5),mode=md)+k_;return (c_+v_/l_[:,None]*np.maximum(l_,r_.ravel())[:,None]).reshape(P.shape)
    G.sheet(fn,200,44,2.,mat,bone,out=T.out,closed=True,name='sash',uvs=(300,h0-h1),lw=1.1,tb=tb,**(dict(hatch=1.5708) if along else {}))
    A=T.ax(np.array(knot),np.array((h0+h1)/2.));c=T.pt(np.array(knot),np.array((h0+h1)/2.+tl(knot)),off+4)
    def kn(p): q=(p-c)@A.T;d=sd_ell(p,c,A,(11.5,(h0-h1)*.42,8.5));return d+1.1*np.sin(q[:,1]*.75+q[:,0]*.35)
    G.sdf(kn,c-22,c+22,1.3,mat,bone,name='knot',lw=1.05,tb=tb);G.tube(spline(np.array([c+A[1]*(h0-h1)*.42-A[2]*2,c+A[1]*3+A[2]*9+A[0]*2,c-A[1]*(h0-h1)*.40+A[2]*2]),14),[6.,7.,5.],mat,bone,rb=3.,up=A[2],m=12,exp=3,name='knot',lw=.9,tb=tb+.05)
    from scipy.spatial import cKDTree
    lies=body or T.sd;before=None   # the shorter tail first, the longer over it: they never share a place
    for i,(l,w,ph0) in sorted(enumerate(tails),key=lambda q:q[1][0]):
        on=lies if before is None else (lambda p,t_=before:np.minimum(lies(p),t_.query(p)[0]-3.2))
        nu,nv=11,46;u=np.linspace(-1,1,nu);v=np.linspace(0,1,nv);sg=1 if i%2 else -1;o=c-A[1]*(h0-h1)*.22+A[2]*2.5+A[0]*sg*3.;X=np.stack([o+np.outer(u*w*.5*np.interp(t,[0,.12,.4,1],[.40,.62,1.,1.08]),A[0])-UP*l*t+A[0]*sg*t*l*.10+A[2]*(3*np.sin(t*2.)+(0 if before is None else 9*ss(0,.16,t))) for t in v]);X=pleat(X,A[2],2,3.2,.9,seed=seed+i);pin=np.zeros((nv,nu),bool);pin[0]=1;pin[1]=1
        X=drape(X,pin,on,lift=2.5,wind=wind,steps=90,g=.35,seed=seed+i,bend=.2)
        if loose: tb_=strip(G,X,loose[i],lambda Y,b,g:cloth(G,Y,1.6,mat,b,A[2],up=1,name='tail',lw=1.05,tb=tb,grp=g,rnd=.5),grp=9870+2*i)
        else: tb_=tail_bone or bone;cloth(G,X,1.6,mat,tb_,A[2],up=3,name='tail',lw=1.05,tb=tb,edge=None)
        q=smoothgrid(X,34,150)(*np.meshgrid(np.linspace(0,1,34),np.linspace(0,1,150),indexing='xy')).reshape(-1,3);before=cKDTree(np.vstack([q]+[X[-1][:,None].repeat(8,1).reshape(-1,3)-UP*np.tile(np.linspace(0,fringe+3,8),nu)[:,None]]))
        if fringe:
            e=smoothgrid(X,26,2)(np.linspace(0,1,15)[None],np.ones((1,15)))[0]
            for q in e: G.tube(np.array([q+UP*2,q-UP*fringe*.5+r.normal(size=3)*.8,q-UP*fringe*(.8+.4*r.random())+r.normal(size=3)*1.2]),[1.1,1.2,.5],mat,tb_,m=6,lw=.4,name='fringe',tb=tb+.1)
    return c
def collar(G,T,h,mat=LINEN,bone='torso',drop=20.,off=2.,flare=11.,gap=.30,point=9.,th=1.8,tb=0.,stand=8.,seed=1,edge=None,over=None,far=0.,lit=0.):
    """a shirt's collar standing round the neck and folded down over the coat: open in front by `gap` (radians), its corners drawn to points. over: a distance function it must lie on (a sleeve's top). far: 0..1 how flat its farther half and its front lie on the breast; lit: that much lighter there, where it lies in its own shade"""
    def fn(U,V_): a=gap+(2*np.pi-2*gap)*U;fr=np.exp(-(np.minimum(U,1-U)/.10)**2);b=ss(.28,.42,V_);d=np.maximum(V_-.34,0)/.66;y=h+stand*np.sin(np.minimum(V_/.34,1)*np.pi/2)-d*(drop+stand+point*fr)+1.2*np.sin(a*5+seed)*d;o=off+np.interp(V_,[0,.2,.34,.5,1],[-2.5,-.5,1.5,4.5,flare])+1.6*np.sin(a*7+seed*2)*d;q=np.maximum(ss(0,.6,-np.sin(a)),ss(.50,.85,np.cos(a)))*far;o=o-q*d*(flare*.95);y=y+q*d*point*fr*.7;P=T.pt(a,np.minimum(y,h+stand),o);return P if over is None else press_out(P,over,5.5,6)
    U_,_=np.meshgrid(np.linspace(0,1,120),np.linspace(0,1,26),indexing='xy');q=tb+lit*ss(0,.5,-np.sin(gap+(2*np.pi-2*gap)*U_)).ravel();X,_=G.sheet(fn,120,26,th,mat,bone,out=lambda P:T.out(P)+UP*6,name='collar',uvs=(170,38),lw=1.05,tb=q if lit else tb)
    if lit: t=G.B.P[-1]['tb'];t[len(t)//2:]=lit   # its under side, seen where a corner stands off, is linen in shade and no black hole
    if edge is not None: G.tube(X[-1],1.1,edge,bone,m=6,lw=.4,name='hem',tb=tb+.05)
    return X
def tunic(G,T,h0,h1,mat,bone='torso',off0=3.,off1=9.,ease=1.12,slack=1.10,n=16,depth=3.,nu=150,nv=50,seed=1,body=None,name='shirt',steps=70,open_=None,th=1.8,pin1=True,wear=0.,calm=None,bag=None,dent=None,**k):
    """a loose shirt or smock's body: cloth round a Trunk from height h0 down to h1 where a belt holds it (pin1), longer than the way there, so that it bags over the belt. calm: (angle, width) where it lies without folds; bag: (out, down, how many, how deep, angle or angles of the belt's knot and of a strap, which press it down) how it is bloused at the waist: drawn in to the body, then a bag that hangs unevenly over the belt, gathered in small folds where it is held. open_: (angle, half width, h at the foot of the opening) a neck left open"""
    from scipy.ndimage import gaussian_filter as gf2
    a=np.linspace(0,2*np.pi,nu,endpoint=False);v=np.linspace(0,1,nv);X=np.stack([T.pt(a,h0(a)+(h1-h0(a))*t if callable(h0) else h0+(h1-h0)*t,off0+(off1-off0)*np.sin(t*np.pi*.5)) for t in v]);o=nrm((X-T.c(X[...,1].ravel()).reshape(X.shape))*V(1,0,1));lu=np.linalg.norm(np.roll(X,-1,1)-X,axis=2)*(1+(ease-1)*np.sin(v*np.pi*.75+.3)[:,None]);lv=np.linalg.norm(X[1:]-X[:-1],axis=2)*slack;rg=np.random.default_rng(seed+40);w_=1. if calm is None else (1-.92*np.exp(-(np.angle(np.exp(1j*(a-calm[0])))/calm[1])**2))[None,:,None]
    X=pleat(X,o*w_,n,depth,.10,seed=seed,closed=True)
    pin=np.zeros((nv,nu),bool);pin[0]=1;pin[-1]=pin1
    X=drape(X,pin,body or T.sd,lift=1.8,closed=True,ru=lu,rv=lv,steps=steps,g=.35,bend=.15,seed=seed)
    if bag:
        out_,down,m_,dp,kn=bag;f_=sum(rg.normal()*np.sin(a*q+rg.random()*6.3)/q**.5 for q in (2,3,5,7));f_/=np.abs(f_).max();hd=np.prod([1-(.75 if j==0 else .97)*np.exp(-(np.angle(np.exp(1j*(a-q)))/.33)**2) for j,q in enumerate(np.atleast_1d(kn))],0);fd=(body or T.sd)(X.reshape(-1,3)).reshape(X.shape[:2]);w3=(ss(.30,.60,v)*ss(1.,.80,v))[:,None];X=X-o*(w3*.60*np.clip(fd-3,0,30))[...,None]
        ph=np.cumsum(.55+.9*np.convolve(np.r_[(z_:=rg.random(nu)),z_[:6]],np.ones(7)/7,'valid'));ph=ph/ph[-1]*2*np.pi*m_;am=.55+.45*np.sin(a*4+1.);ga=np.abs(np.sin(ph/2))**.8*2-1   # soft swells, narrow creases between them
        B=np.interp(v,[0,.62,.74,.84,.91,.96,1],[0,0,.35,.85,1.,.72,0])[:,None];Dn=np.interp(v,[0,.62,.78,.90,.96,1],[0,0,.30,1.,.95,0])[:,None];X=X+o*(B*out_*(1+.30*f_)*hd*(1-.55*(1-w_[0,:,0]))+B*dp*ga*am)[...,None];X[...,1]-=Dn*down*(.75+.65*f_)*hd-Dn*dp*.5*ga*am
        X=np.stack([gf2(X[...,i],(1.2,.7),mode=('nearest','wrap')) for i in range(3)],-1)
    if dent is not None: # (angle, half width, ((height, how far off the body at most), ...)): a strap that goes in under the belt presses it down there
        c_=T.c(X[...,1].ravel()).reshape(X.shape);v_=(X-c_)*V(1,0,1);l_=np.linalg.norm(v_,axis=2);an_=np.stack([np.interp(X[i,:,1],[p[0] for p in dent[2]],[p[1] for p in dent[2]]) for i in range(nv)]);b_=np.linalg.norm((T.pt(np.broadcast_to(a,l_.shape).ravel(),X[...,1].ravel(),0.)-c_.reshape(-1,3))*V(1,0,1),axis=1).reshape(l_.shape);w_d=ss(dent[1]*1.9,dent[1],np.abs(np.angle(np.exp(1j*(a-dent[0])))))[None];X=X+v_/np.maximum(l_,1e-6)[...,None]*(np.minimum(b_+an_-l_,0)*w_d)[...,None]
    q=np.linalg.norm((X-T.c(X[...,1].ravel()).reshape(X.shape))*V(1,0,1),axis=2)
    wg=np.clip((q-gf2(q,(3,5),mode=('nearest','wrap')))/2.,-.6,1.)*wear   # the ridges of its folds, faded
    if open_ is None: cloth(G,X,th,mat,bone,T.out,closed=True,name=name,wrg=wg,**k)
    else: # rolled so that the opening is the grid's edge, its two sides drawn apart
        c,w,hf=open_;i=int(round((c%(2*np.pi))/(2*np.pi)*nu));Y=np.roll(X,-i,1);Y=np.concatenate([Y,Y[:,:1]],1);n_=np.interp(Y[:,0,1],[hf,h0(np.array([c]))[0] if callable(h0) else h0],[0,1]);j=np.arange(nu+1);A=np.minimum(j,nu-j)/nu*2*np.pi;s_=np.where(j<nu/2,1,-1);shift=(w*n_[:,None]*np.exp(-(A[None]/.55)**2))*s_;an=j/nu*2*np.pi+c
        for r_ in range(nv): q=np.argsort(np.r_[an]);Y[r_]=np.stack([np.interp(an+shift[r_],an,Y[r_,:,k_]) for k_ in range(3)],1)
        w2=np.roll(wg,-i,1);w2=np.concatenate([w2,w2[:,:1]],1);cloth(G,Y,th,mat,bone,T.out,name=name,wrg=w2,**k);X=Y
    return X
def skirt(G,T,h0,h1,mat,bone='pelvis',off0=6.,flare=26.,n=14,depth=8.,top=.35,nu=170,nv=60,seed=1,body=None,wind=None,arc=None,ragged=0.,name='skirt',steps=80,g=.35,th=1.8,bias=None,wrf=None,sew=False,quiet=None,soft=0.,flush=False,hang=0.,plain=None,**k):
    """what hangs from a belt or the shoulders: a robe's, smock's or apron's skirt from height h0 to h1 (number or function of the angle). arc: (from, to) angles for an open panel (an apron, a front), None all round.
    ragged: how deep its hem is torn. bias: push of the hem, a vector. wrf(X): wear, one number a grid point; quiet: (from, to) angles where something is worn over it: it lies flat there (a third number: how much of the folds stays, .1 if not given). flush: its farther half does not look out behind the nearer one. soft: thick leather, its folds rounded by so many columns. hang: 0..1, how straight it falls below its widest place (else it draws in again under the thigh like a barrel). plain: (from, to) angles that something loose hides: there it falls plumb, without folds, and its hem goes on at the height it has beside them. (Draped over the thigh, it had tucked in under it: when the apron swung away, a broken corner lay there.) sew: hems turned and stitched on the three free sides of a panel"""
    cl=arc is None;a=np.linspace(0,2*np.pi,nu,endpoint=False) if cl else np.linspace(arc[0],arc[1],nu);v=np.linspace(0,1,nv);H=(lambda q:q(a) if callable(q) else np.full(nu,float(q)));A,B=H(h0),H(h1)
    if ragged: r=np.random.default_rng(seed+9);z=r.random(int(nu/5)+2);B=B+ragged*np.interp(np.arange(nu)/5,np.arange(len(z)),z)**1.6*(1+0*a)
    if ragged and cl: B[-6:]=lerp(B[-6:],B[0],np.linspace(0,1,6))
    X=np.stack([T.pt(a,np.maximum(A+(B-A)*t,T.h[0]) if False else A+(B-A)*t,off0+flare*t**1.1)+(0 if bias is None else np.asarray(bias,float)*t**1.4) for t in v]);o=nrm((X-T.c(X[...,1].ravel()).reshape(X.shape))*V(1,0,1))
    if quiet is not None: q=np.angle(np.exp(1j*(a-(quiet[0]+quiet[1])/2)));w_=ss((quiet[1]-quiet[0])/2+.12,(quiet[1]-quiet[0])/2-.08,np.abs(q))[None,:,None];X=X-o*w_*(off0*.45+flare*.35*v[:,None,None]);o=o*(1-(.9 if len(quiet)<3 else 1-quiet[2])*w_)
    X=pleat(X,o,n,depth,top,seed=seed,closed=cl);pin=np.zeros((nv,nu),bool);pin[0]=1
    X=drape(X,pin,body or T.sd,lift=2.2,closed=cl,steps=steps,g=g,bend=.18,seed=seed,wind=wind)
    if soft:
        from scipy.ndimage import gaussian_filter as gf2
        X=np.stack([gf2(X[...,i],(soft*.6,soft),mode=('nearest','wrap' if cl else 'nearest')) for i in range(3)],-1)
    if hang: c_=T.c(X[...,1].ravel()).reshape(X.shape);q_=((X-c_)*o).sum(2);X=X+o*((np.maximum.accumulate(q_,axis=0)-q_)*hang)[...,None]
    if plain is not None: # these columns made anew: out from the body as far as the cloth beside or above them stands, evenly down to the hem
        from scipy.ndimage import gaussian_filter as gf2
        m_=np.angle(np.exp(1j*(a-(plain[0]+plain[1])/2)));w=ss((plain[1]-plain[0])/2+.10,(plain[1]-plain[0])/2-.22,np.abs(m_));e=int(np.argmin(np.abs(np.angle(np.exp(1j*(a-plain[1]-.12))))));md='wrap' if cl else 'nearest';r_=np.linalg.norm((X-T.c(X[...,1].ravel()).reshape(X.shape))*V(1,0,1),axis=2);ty=X[0,:,1];y_=ty+(X[-1,e,1]-ty)*v[:,None];R_=np.zeros_like(y_)
        for q in range(nu): z=np.array([r_[X[:,q,1]>=yy-.5,q].max(initial=r_[0,q]) for yy in y_[:,q]]);R_[:,q]=z
        R_=gf2(R_,(3.,7.),mode=('nearest',md));c_=T.c(y_.ravel()).reshape(X.shape);q=X-T.c(X[...,1].ravel()).reshape(X.shape);ph=np.arctan2(q[...,2],q[...,0]);e0=int(np.argmin(np.abs(np.angle(np.exp(1j*(a-plain[0]+.12))))));t=np.clip(np.angle(np.exp(1j*(a-(plain[0]+plain[1])/2)))/(plain[1]-plain[0]+.24)+.5,0,1)[None];dl=np.angle(np.exp(1j*(ph[:,e]-ph[:,e0])))[:,None];dl=np.where(dl*np.sign(dl[0])<0,dl+2*np.pi*np.sign(dl[0]),dl)
        ph=ph[:,e0][:,None]+dl*t;D_=np.stack([np.cos(ph),0*ph,np.sin(ph)],-1);R_=np.maximum(R_,lerp(r_[:,e0][:,None],r_[:,e][:,None],t));X=lerp(X,c_*V(1,0,1)+UP*y_[...,None]+D_*R_[...,None],w[None,:,None])
    if flush: X[...,0]=np.maximum(X[...,0],np.array([x[z>-22].min()+.5 for x,z in zip(X[...,0],X[...,2])])[:,None])
    Y,N=cloth(G,X,th,mat,bone,T.out,closed=cl,name=name,wrg=None if wrf is None else wrf(X),**k)
    if sew:
        e=np.vstack([Y[:,0],Y[-1,1:-1],Y[::-1,-1]]);tb_=k.get('tb',0.);G.tube(e,th*.62,mat,bone,m=7,lw=.5,name='hem',tb=tb_+.10,wr=.5);i=np.vstack([Y[2:-6,5],Y[-6,5:-5],Y[2:-6,-6][::-1]]);n_=np.vstack([N[2:-6,5],N[-6,5:-5],N[2:-6,-6][::-1]])
        for j in range(0,len(i)-1,3): G.tube(i[[j,j+1]]+n_[[j,j+1]]*.5,.5,mat,bone,m=5,lw=.12,name='stitch',tb=tb_+.32)
    return X
def rolled(G,E,W,t,r,bone,mat,w=11.,n=3,up=V(0,.02,1),seed=1,tb=0.,**k):
    """a sleeve's end rolled up above the wrist: n uneven turns at t (0..1) from E to W; r the arm's radius there"""
    E,W=np.asarray(E,float),np.asarray(W,float);d=nrm(W-E);f=perp(up,d);s=np.cross(d,f);c=lerp(E,W,t);g=np.random.default_rng(seed);a=np.linspace(-np.pi,np.pi,61)   # where a turn closes looks away from us
    for i in range(n): o=c-d*(w*.72*i)+0;R=r+2.2+1.4*(1 if i==1 else .5);p=g.random()*6;P=o+(f*np.cos(a)[:,None]+s*np.sin(a)[:,None])*R+d*(1.8*np.sin(a*2+p)+1.*np.sin(a*3+p*2))[:,None];G.tube(P,w*.50,mat,bone,rb=3.6,up=P-o,m=14,exp=2.6,name='roll',lw=.9,tb=tb,cap=False,**k)
def beret(H,mat,cord=BRASS,r=60.,tilt=-13.,back=8.,h0=21.,lean=(-4.,0.),tb=0.,n=22,seed=2):
    """a soft velvet cap: gathered into a band round the brow, its crown wide and slack; tilt: degrees, lower on his left"""
    G=H.G;rg=np.random.default_rng(seed);j=rg.random(n);t=np.radians(tilt);b=np.radians(back);prof=np.array([(35.5,h0-3),(36.5,h0+4),(38.,h0+8),(47,h0+9.5),(r*.96,h0+13),(r,h0+20),(r*.93,h0+27),(r*.66,h0+32),(r*.3,h0+34.5),(.5,h0+35)]);vv=np.linspace(0,1,len(prof));from_=lambda V_:(np.interp(V_,np.linspace(0,1,60),spline(prof[:,0],60)) if False else np.interp(V_,np.linspace(0,1,80),spline(prof,80)[:,0]),np.interp(V_,np.linspace(0,1,80),spline(prof,80)[:,1]))
    def pt(a,V_):
        q,y=from_(V_);pk=ss(.22,.34,V_)*ss(.80,.45,V_);w=1+.055*pk*np.sin(a*n+1.2*np.sin(a*3))+.05*ss(.35,.55,V_)*np.sin(a*3+1)+.03*ss(.35,.6,V_)*np.sin(a*7);y=y+1.8*pk*np.cos(a*n*.5)+4.*ss(.4,.7,V_)*np.sin(a*2+.6)*ss(1.,.7,V_);e=ss(.2,.5,V_);x=q*w*np.cos(a)*1.10+lean[0]*0-1+e*lean[0];z=q*w*np.sin(a)*(.93)+e*lean[1];y0=y-h0
        z,y0=z*np.cos(t)-y0*np.sin(t),z*np.sin(t)*-1+y0*np.cos(t);x,y0=x*np.cos(b)-y0*np.sin(b),x*np.sin(b)+y0*np.cos(b);return H.P(x,y0+h0,z)
    X,_=G.sheet(lambda U,V_:pt(U*2*np.pi,V_),180,60,1.6,mat,H.bone,out=lambda p:p-H.P(-2,h0+12,0),closed=True,name='cap',uvs=(300,110),lw=1.15,tb=tb)
    a=np.linspace(0,2*np.pi,90)
    if cord is not None:
        for v,rr in ((.09,1.5),(.17,1.2)): q=pt(a,np.full(90,v));q=q+nrm(q-H.P(-2,h0,0))*1.;G.tube(q,rr*H.sc,cord,H.bone,m=8,lw=.5,name='cord',cap=False,tb=.05)
    return pt
def plume(G,P,bone,w=17.,mat=WHITE,n=70,seed=3,tb=0.,curl=1.,side=None):
    """an ostrich feather along the world path P: a quill, and soft barbs that droop from it"""
    r=np.random.default_rng(seed);P=spline(np.asarray(P,float),n);T=nrm(np.gradient(P,axis=0));S=nrm(np.cross(T,V(0,0,1)));Z=np.cross(S,T)
    for i in range(3,n):
        u=i/(n-1);l=w*np.interp(u,[0,.12,.5,.85,1],[.35,.8,1.,.85,.55])*(.85+.3*r.random())
        for sg in (1,-1):
            o=P[i]+Z[i]*r.normal()*.6;d=nrm(S[i]*sg*(1-.55*u)+T[i]*(.55+.5*u)+Z[i]*r.normal()*.25);g=V(0,-1,0)*curl;q=np.array([o,o+d*l*.4+g*l*.02,o+d*l*.78+g*l*.14,o+d*l*.98+g*l*.36]);G.tube(spline(q,8),np.array([.8,1.9,1.8,.25]),mat,bone,rb=np.array([.4,.8,.7,.2]),up=Z[i],m=6,lw=.26,grp=960,name='barb',tb=tb+r.normal()*.07-.10*(sg<0),tint=.08)
    G.tube(P,np.linspace(1.3,.5,n),BONE,bone,m=7,lw=.35,name='quill',tb=.1)
def flat(G,O,ax,outline,t,mat,bone,bevel=None,name='blade',lw=1.,**k):
    """a flat thing cut from a sheet of metal or leather: outline (n,2) in the plane of ax[0], ax[1]; t half its thickness, a number or a function of the way along ax[0] (a blade thins to its point both ways); bevel: how far in the edge is ground (units, or a function of the outline's points: safer, their order may change), None square"""
    from trimesh.creation import triangulate_polygon
    import shapely.geometry as sg
    ax=np.asarray(ax,float);pg=sg.Polygon(np.asarray(outline,float)).buffer(0);pg=max(pg.geoms,key=lambda g:g.area) if hasattr(pg,'geoms') else pg;o=np.array(sg.polygon.orient(pg).exterior.coords)[:-1];inn=None
    n=len(o);nx=np.roll(o,-1,0)-np.roll(o,1,0);nx=np.stack([-nx[:,1],nx[:,0]],1);nx/=np.maximum(np.linalg.norm(nx,axis=1,keepdims=True),1e-9);b=0. if bevel is None else bevel(o) if callable(bevel) else bevel;b=np.broadcast_to(b,(n,));i=o+nx*b[:,None];t=np.broadcast_to(t(o[:,0]) if callable(t) else t,(n,));e=np.minimum(.25,t) if bevel is not None else t
    R=[np.c_[o,-e],np.c_[o,e],np.c_[i,t],np.c_[i,-t]];Vv=np.vstack(R);F=[]
    if bevel is not None: R[0][:,2]=0;R[1][:,2]=0
    for a_,b_ in (((0,1),(1,2),(3,0)) if bevel is None else ((0,2),(3,0))):
        for j in range(n): q=(j+1)%n;F+=[[a_*n+j,a_*n+q,b_*n+q],[a_*n+j,b_*n+q,b_*n+j]]
    import mapbox_earcut as me;tr=me.triangulate_float64(i,np.array([n],np.uint32)).reshape(-1,3);e1,e2=i[tr[:,1]]-i[tr[:,0]],i[tr[:,2]]-i[tr[:,0]];c=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0];tr=np.where((c<0)[:,None],tr[:,::-1],tr);F=np.vstack([np.array(F),tr+2*n,tr[:,::-1]+3*n]);W_=Vv@ax;v,f,N,_=autosmooth(W_,orient(W_-W_.mean(0),F),24);return G.add(np.asarray(O,float)+v,f,mat,bone,N=N,uv=np.stack([v@ax[1],v@ax[0]],1),name=name,lw=lw,**k)
def seen_at(X,x,y):
    """the point of a grid (rows, columns, 3) that the picture shows at x, y (model units from the middle and from the floor): where a stain is wanted in the picture"""
    from show import DIST,HCAM
    P=X.reshape(-1,3);k=DIST/(DIST-P[:,2]);d=np.hypot(P[:,0]*k-x,HCAM+(P[:,1]-HCAM)*k-y);n=np.argsort(d)[:12];return P[n[np.argmax(P[n,2])]]
def hug(G,bones,c,D,reach=140.,skip=(),only=None):
    """how far out from the points c, along the unit directions D, the outermost thing already worn on these bones lies (nan: nothing)"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    b=[G.B.bn.index(q) for q in bones];V_=[];F=[];o=0
    for q in G.B.P:
        if q['name'] in skip or (only is not None and q['name'] not in only) or q['W'][:,b].sum(1).mean()<.4: continue
        V_.append(q['V']);F.append(q['F']+o);o+=len(q['V'])
    I=RayMeshIntersector(trimesh.Trimesh(np.vstack(V_),np.vstack(F),process=False));c=np.broadcast_to(c,D.shape);p=c+D*reach;loc,ray,_=I.intersects_location(p,-D,multiple_hits=False);r=np.full(len(D),np.nan);r[ray]=np.linalg.norm(loc-c[ray],axis=1);r[r>reach]=np.nan;return r
def taut(r,k=5,closed=True,times=3):
    """a band drawn tight over uneven ground: never under it, spanning the hollows"""
    n=len(r);r=np.where(np.isnan(r),np.nanmedian(r),r);j=np.arange(-k*2,k*2+1);w=np.exp(-(j/k)**2);R=r.copy()
    for _ in range(times): R=np.maximum(r,np.array([(R[(i+j)%n if closed else np.clip(i+j,0,n-1)]*w).sum()/w.sum() for i in range(n)]))
    return R
def belt(G,T,hh,w,bones,bone='pelvis',mat=DLEATH,lift=1.2,th=1.9,buck=1.05,metal=BRASS,size=(8,9.5),skip=(),holes=True,tb=0.,name='belt',mounts=(),lie=False,taper=1.):
    """a belt that lies on whatever is worn under it (bones: where to look), height hh(angle); taper: how much it narrows and dips where it turns from us (a thin belt with 1 ends in front like a pointed tongue: .2); buckle, holes, a stitched edge, the tongue through its keeper. lie: it leans with the slope of the cloth under it instead of standing upright"""
    n=140;a=np.linspace(0,2*np.pi,n,endpoint=False);h=hh(a);c=T.c(h);D=nrm(T.pt(a,h)-c);r=np.maximum(taut(hug(G,bones,c,D,skip=skip)),2.);
    if lie:
        e=w*.85;q=[(lambda c_:taut(hug(G,bones,c_,nrm(T.pt(a,h+s*e)-c_),skip=skip)))(T.c(h+s*e)) for s in (1,-1)];k=np.clip(np.arctan2(q[1]-q[0],2*e),0,.75);r=np.maximum((q[0]+q[1])/2,2.);P=c+D*r[:,None];D=D*np.cos(k)[:,None]+UP*np.sin(k)[:,None];P=P+D*(lift+th*.5)
    else: P=c+D*(r+lift+th*.5)[:,None]
    # it goes round him: where it turns from us it sinks to the cloth, narrows and bends down out of sight, its stitches ending before that
    q_=P[:,0]*(4200/(4200-P[:,2]));nz=ss(0,11,np.minimum(q_-q_.min(),q_.max()-q_));tw=nz;P=P-D*((1-tw)*1.4)[:,None]-UP*((1-tw)**2*3.2*taper)[:,None];W_=w*(1-.58*taper*(1-tw**.8))
    G.tube(np.vstack([P,P[:1]]),np.r_[W_,W_[:1]],mat,bone,rb=np.r_[th*(.6+.4*tw),th*(.6+.4*tw[0])],up=np.vstack([D,D[:1]]),exp=5,m=14,name=name,lw=1.05,cap=False,tb=tb,wr=.12)
    at=lambda q,o=0.:(lambda i:(P[i]+D[i]*(th+o),np.stack([nrm(P[(i+1)%n]-P[i-1]),perp(UP,D[i]),D[i]])))(int(round((q%(2*np.pi))/(2*np.pi)*n))%n)
    for s in (1,-1): # stitched edges
        for i in range(0,n,2):
            if min(nz[i],nz[(i+1)%n])<.8: continue   # nz: 0 at the picture's edge of it, 1 a hand's breadth in
            u=perp(UP,D[i]);G.tube(np.array([P[i],P[(i+1)%n]])+u*s*W_[i]*.72+D[i]*(th*.93),.5,mat,bone,m=5,lw=.12,name='stitch',tb=tb+.30)
    if buck is not None:
        q,A=at(buck,1.2);buckle(G,q,A,bone,size[0],size[1],mat=metal)
        if holes:
            for j in range(4):
                q,A=at(buck-.13-.075*j,.1)
                if abs(A[0][0])>.50: G.ball(q,(1.15,1.15,.35),BLACK,bone,ax=A,lw=.2,name='hole',tint=0)
        q,A=at(buck+.24,.8);G.tube(np.array([q+A[1]*(w+1.2),q+A[2]*1.,q-A[1]*(w+1.2)]),2.6,mat,bone,rb=1.2,up=A[2],exp=4,name='keeper',lw=.75,tb=tb+.05)
    for m in mounts:
        q,A=at(m,.4)
        if abs(A[0][0])>.50: G.ball(q,(2.7,2.7,1.7),metal,bone,ax=A,lw=.5,name='mount')
    return at
def tube_seam(G,X,C,d,v0,v1,bone,mat,tb=0.,stitch=None,two=False,lift=.5,r=.9,turn=0.,name='seam',k=None,plain=False):
    """a seam down a draped sleeve, trouser leg or boot, on the side that looks toward d: a raised welt with its stitches"""
    nv,nu=X.shape[:2];f=smoothgrid(X,nu,nv,True);i=int((v0+v1)/2*(nv-1));k=int(np.argmax(nrm(X[i]-C[i])@nrm(d)))/nu if k is None else k;n=max(int((v1-v0)*nv*1.6),12);v=np.linspace(v0,v1,n);u=(k+turn*(v-v0)/(v1-v0))%1.;mid=np.stack([np.interp(v*(nv-1),np.arange(nv),C[:,j]) for j in range(3)],1)
    P=f(u[None],v[None])[0];o=nrm(P-mid);G.tube(P+o*lift,r,mat,bone,rb=r*.8,up=o,m=7,lw=.45,name=name,tb=tb-.04,wr=.2);s=nrm(np.cross(np.gradient(P,axis=0),o))
    for sg in (() if plain else (1,-1) if two else (1,)):
        for j in range(0,n-1,2): G.tube(P[[j,j+1]]+s[[j,j+1]]*sg*(r+1.5)+o[[j,j+1]]*(lift+.15),.42,mat if stitch is None else stitch,bone,m=5,lw=.12,name='stitch',tb=tb+.32,tint=0)
    return k
# ====================================================================================================================== ink in the skin (Elementalists, 2026-12-31)
INKS=dict(fire=49,frost=50,lightning=51,water=52,toxin=53,void=54)
def inlay(G,p,fn,mat,lift=.28,sub=1,near=4.,tb=0.,name='ink'):
    """a mark IN a surface: the piece of the part p (what G.add gives back, or G.B.P[i]) where fn(points)<0, cut out along that very line and laid on it by a hair. Same group, same line weight, same bones and
    shade: it turns with the form and never stands up. fn: signed distance in units, exact near its edge. sub: how often the mesh is halved first (thin strokes: 2)"""
    D=fn(p['V']);k=np.nonzero(D[p['F']].min(1)<near)[0]
    if not len(k): return None
    u,F=np.unique(p['F'][k],return_inverse=True);F=F.reshape(-1,3);A=np.concatenate([p['V'][u],p['N'][u],p['uv'][u],p['tb'][u][:,None],p['wr'][u][:,None],p['W'][u]],1)
    for _ in range(sub):
        e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);q,i=np.unique(e,axis=0,return_inverse=True);i=i.reshape(3,-1).T+len(A);A=np.vstack([A,(A[q[:,0]]+A[q[:,1]])/2]);a,b,c=F.T;x,y,z=i.T
        F=np.vstack([np.stack(t,1) for t in ((a,x,z),(x,b,y),(z,y,c),(x,y,z))])
    D=fn(A[:,:3]);n=(D[F]<0).sum(1);O=[F[n==3]];new=[];o=len(A)
    def cut(i,j): # where the line crosses the edges i-j
        nonlocal o
        t=(D[i]/(D[i]-D[j]))[:,None];new.append(A[i]*(1-t)+A[j]*t);r=np.arange(o,o+len(i));o+=len(i);return r
    for one in (True,False):
        f=F[n==(1 if one else 2)]
        if not len(f): continue
        s=(D[f]<0) if one else (D[f]>=0);r=s.argmax(1);g=np.arange(len(f));a,b,c=f[g,r],f[g,(r+1)%3],f[g,(r+2)%3];x,y=cut(a,b),cut(a,c);O+=[np.stack([a,x,y],1)] if one else [np.stack([x,b,c],1),np.stack([x,c,y],1)]
    A=np.vstack([A]+new);F=np.vstack(O)
    if not len(F): return None
    u,F=np.unique(F,return_inverse=True);F=F.reshape(-1,3);A=A[u];N=nrm(A[:,3:6]);m=A.shape[1];bn={b:A[:,10+i] for i,b in enumerate(G.B.bn) if A[:,10+i].max()>0}
    if not p['grp']: p['grp']=8000+[id(q) for q in G.B.P].index(id(p))   # one group with what it lies in: no line between them
    return G.add(A[:,:3]+N*lift,F,mat,bn,N=N,uv=A[:,6:8],tb=A[:,8]+tb,wr=A[:,9],tint=p['tint'],lw=p['lw'],grp=p['grp'],rnd=p['rnd'],name=name)
def ink_tips(G,H,start,mats=('void','fire','lightning','water','toxin'),l=13.,seed=1,sc=1.,nails=True):
    """his mark: fingertips stained for good with the six inks. H what hand() gave back, start len(G.B.P) before it; mats: first finger to little, then the thumb; l how far up from the tip, no two alike, edge ragged"""
    r=np.random.default_rng(seed);P=[p for p in G.B.P[start:] if p['name'] in ('finger','thumb')];C=list(H['chains'])+[H['thumb']]
    for i,(p,c,m) in enumerate(zip(P,C,mats)):
        (a,_),(b,R)=c[-2],c[-1];d=nrm(b-a);L=(l if np.ndim(l)==0 else l[i])*sc*(.75+.5*r.random());j=r.random(3)*6
        f=lambda q,a=a,b=b,d=d,R=R,L=L,j=j:np.maximum(-((q-b)@d)-(L-R)+1.3*np.sin(q[:,0]*.9+q[:,2]*.7+j[0])+.8*np.sin(q[:,1]*1.3-q[:,2]*1.1+j[1]),sd_cap(q,a,b+d*R,R*2.2)-0.);inlay(G,p,f,INKS.get(m,m),tb=.03*(r.random()-.5))
    if nails:
        N_=[p for p in G.B.P[start:] if p['name']=='nail'];
        for p,m in zip(N_,mats): p['mat']=INKS.get(m,m);p['tb']=p['tb']+.10
def dome(G,S,pole,toward,R,mat,bone,reach=(1.35,1.2,1.2),th=2.2,flare=4.,long=1.12,nu=72,nv=22,rough=0.,seed=1,name='cap',out=None,**k):
    """what is worn over the ball of a shoulder: a round cap about the joint S itself, so that arm and cap never part however the arm turns. pole: out of its middle; toward: where it reaches farthest (down the arm).
    reach: how far round in radians toward the arm, to both sides, to the neck. returns the grid (rows from the middle out)"""
    p=nrm(pole);e=perp(toward,p);s=np.cross(p,e);j=np.random.default_rng(seed).random(3)*6
    def fn(U,V_): a=U*2*np.pi;c=np.cos(a);t=(np.where(c>0,reach[0]*c*c,reach[2]*c*c)+reach[1]*np.sin(a)**2)*V_;r=R+flare*V_**4+rough*(np.sin(a*3+j[0])+.6*np.sin(a*5+j[1]))*V_**2;return np.asarray(S,float)+r[...,None]*(p*np.cos(t)[...,None]+(e*(np.cos(a)*long)[...,None]+s*np.sin(a)[...,None])*np.sin(t)[...,None])
    X,_=G.sheet(fn,nu,nv,th,mat,bone,out=lambda q:q-np.asarray(S,float),closed=True,name=name,uvs=(2*np.pi*R,R*1.3),**k);return X
# ---------------------------------------------------------------------------------------------------------------------- hoods, tall hats, long hair (made for the Elementalists, 2026-12-31)
def hood(H,mat,lining=QUILT,edge=((-84,50),(-68,37),(-56,27),(-38,14),(-10,6),(18,8),(42,14),(66,20)),low=-72.,slack=6.,peak=((-30,30,0),(-66,14,0),30.,10.),turn=11.,nape=(40.,60.,-20.),folds=2.2,seed=1,tb=0.,h=1.6,bone=None,joint=None):
    """a hood worn up but pushed back: a shell over the skull with a slack peak behind, cut open round the face along `edge` ((y, x) pairs, local: how far forward its rim stands at each height), its rim
    turned back so that the lining shows as a band `turn` broad; a sewn ridge over the crown; folds that run from the throat back over the ears. It ends at `low` (local y), inside its cape's neck; or, joint=(the head's joint, radius), in a cup about that joint: however far he bows, no corner of it
    stands up out of the cape"""
    G=H.G;bone=bone or H.bone;r=np.random.default_rng(seed);j=r.random(5)*6;ey,ex=np.array(edge,float).T;f=lambda y,z=0.:np.interp(y,ey,ex)+1.5*np.sin(y*.07+j[0])*np.sign(z)
    def body(p):
        q=np.stack([p[...,0],p[...,1],np.sqrt(p[...,2]**2+1.)],-1);d=H.skull(p)-slack;d=smin(d,sd_ell(q,V(-20,14,0),np.eye(3),(42,42,40)),10);d=smin(d,sd_cap(q,V(*peak[0]),V(*peak[1]),peak[2],peak[3]),14)
        d=smin(d,sd_cap(q,V(-14,-10,0),V(nape[2],-84,0),nape[0],nape[1]),14);d=smin(d,sd_cap(q,V(-7,-44,0),V(3,-90,0),30,39),12)
        x,y,z=p[...,0],p[...,1],p[...,2];a=np.arctan2(y+58,18-x);rr=np.hypot(y+58,18-x);k=ss(20,55,rr);e=np.exp(-((x-f(y,z))/11)**2)
        w=folds*k*np.sin(a*8.5+1.1*np.sin(rr*.045+j[1])+j[2]*np.sign(z))*ss(2.7,1.7,a)+1.5*np.sin(z*.13+x*.06+j[3])*ss(20,50,y);lo=1.8*np.sin(np.arctan2(z,x+8)*7+y*.05+j[4])*ss(-20,-45,y)
        return d-w-lo-e*(3.+1.5*np.sin(y*.09+j[3]))-1.1*np.exp(-(z/1.3)**2)*ss(-10,12,y)
    low=low if joint is None else -112.;Jl=None if joint is None else H.loc(joint[0]);cut=lambda p:p[...,0]-f(p[...,1],p[...,2]);lo_,hi_=V(-98,low-3,-76),V(66,72,76)
    for t0,t1,m,nm,l,t in ((0.,2.6,mat,'hood',1.2,tb),(2.7,4.4,lining,'hood lining',.6,tb-.12)):
        def fn(p): d=body(p);d=d if Jl is None else -smin(-d,-np.where(p[...,1]<Jl[1],np.linalg.norm(p-Jl,axis=-1),np.hypot(p[...,0]-Jl[0],p[...,2])-1.3*(p[...,1]-Jl[1]))+joint[1]/H.sc,14.);return np.maximum(np.maximum(d+t0,-(d+t1)),np.maximum(cut(p)*.9,low-p[...,1]))
        Vv,F,N=mesh_sdf(fn,lo_,hi_,h);G.add(H.C+(Vv*H.sc)@H.A,F,m,bone,N=N@H.A,uv=np.stack([np.arctan2(Vv[:,2],Vv[:,0]+14)*46,Vv[:,1]],1)*H.sc,name=nm,tb=t,lw=l)
    # the rim, turned back: found on the shell itself, column by column from the throat on his left over the crown to the throat on his right
    n,m_=120,12;a=np.linspace(-3.1,3.1,n)
    def at(a,back,out):
        lo=np.full(a.shape,8.);hi=np.full(a.shape,95.);P=lambda q:np.stack([f(-6+q*np.cos(a),np.sin(a))-back,-6+q*np.cos(a),q*np.sin(a)],-1)
        for _ in range(22): m=(lo+hi)/2;i=body(P(m))<out;lo=np.where(i,m,lo);hi=np.where(i,hi,m)
        return P((lo+hi)/2)
    X=[]
    for v in np.linspace(0,1,m_): bk=np.interp(v,[0,.2,.35,1],[3.,-1.6,-1.,turn])*np.where(v>.35,1+.22*np.sin(a*3+j[0])+.12*np.sin(a*7+j[1]),1.);o=np.interp(v,[0,.2,.35,1],[-3.6,-.8,1.8,2.6]);X.append(at(a,bk,o))
    X=np.array(X);fn=smoothgrid(X,n,m_);W=lambda U,V_:H.C+(fn(U,V_)*H.sc)@H.A;G.sheet(W,n,24,1.8,lining,bone,out=lambda p:p-H.P(-14,-6,0),name='hood',uvs=(260,turn+6),lw=1.1,tb=tb+.03);return body
def loafhat(H,mat,path=((-6,20),(-9,60),(-18,98),(-38,126),(-58,136)),r=(41.5,5.),wide=.88,brim=27.,droop=(5.,9.),seed=3,tb=0.,h0=22.,tilt=-6.,sag=2.6,bone=None,top=1.,rub=0.):
    """a tall felt hat, a sugarloaf gone soft: one cone that tapers evenly along its bent middle line `path` (local x, y), dented where it bends; a brim of uneven breadth that droops (front and back, sides).
    top: how round its end is (1 a half ball, .3 blunt); rub: how worn its crown and the brim's edge are. returns pt(angle, how far out) of the brim's upper side"""
    G=H.G;bone=bone or H.bone;rg=np.random.default_rng(seed);j=rg.random(6)*6;C=spline(np.array([(x,y,0) for x,y in path],float),60);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];s/=s[-1];T=nrm(np.gradient(C,axis=0));S=np.cross(V(0,0,1),T);S=np.where((S[:,:1]<0),-S,S);t_=np.radians(tilt)
    tl=lambda p:np.stack([p[...,0]*np.cos(t_)-(p[...,1]-h0)*np.sin(t_),h0+p[...,0]*np.sin(t_)+(p[...,1]-h0)*np.cos(t_),p[...,2]],-1);W=lambda p:H.C+(tl(p)*H.sc)@H.A;I=lambda A,v:np.stack([np.interp(v,s,A[:,k]) for k in range(3)],-1)
    def crown(U,V_):
        a=U*2*np.pi;v=np.minimum(V_/.93,1);cap=np.sqrt(np.clip(1-((V_-.93)/.07)**2,0,1))*(V_>.93)+(V_<=.93);R=(r[0]+(r[1]-r[0])*v)*cap;R=R*(1+.022*np.sin(a*2+j[0]+v*3)+.018*np.sin(a*3+j[1]-v*4))+sag*np.sin(v*17+1.2*np.cos(a)+j[2])*ss(.30,.55,v)*ss(1,.85,v)*(.55-.45*np.cos(a))
        c=I(C,v)+I(T,v)*((V_>.93)*(V_-.93)/.07*r[1]*top)[...,None];return W(c+I(S,v)*(R*np.cos(a))[...,None]+V(0,0,1)*(R*wide*np.sin(a))[...,None])
    G.sheet(crown,110,90,2.4,mat,bone,out=lambda p:p-W(C[np.argmin(((p[:,None]-W(C)[None])**2).sum(2),1)]),closed=True,name='hat',uvs=(260,170),lw=1.2,tb=tb,wr=0. if not rub else np.tile(np.repeat(rub*np.interp(np.linspace(0,1,90),[0,.55,.85,.95,1],[.1,.15,.6,1.,.7]),110),2))
    def pt(a,v,o=0.):
        b=brim*(1+.10*np.sin(a*2+j[3])+.07*np.sin(a*3+j[4]));y=C[0][1]-1+3.*np.exp(-(v/.12)**2)-(droop[0]*np.cos(a)**2+droop[1]*np.sin(a)**2)*v**1.7+(3.2*np.sin(a*2+j[5])+2.*np.sin(a*3+j[0]))*v**1.5+o;q=r[0]-1.+b*v;return W(np.stack([C[0][0]+q*np.cos(a),y,q*(wide+.06*v)*np.sin(a)],-1))
    X,N=G.sheet(lambda U,V_:pt(U*2*np.pi,V_),130,26,3.6,mat,bone,out=H.U,closed=True,name='brim',uvs=(330,30),lw=1.2,tb=tb+.02,wr=0. if not rub else np.tile(np.repeat(rub*np.interp(np.linspace(0,1,26),[0,.7,1],[0,.1,.9]),130),2));return pt
def longhair(H,mat,length=(-78,-96),back=16.,n=74,w=4.2,seed=5,a0=1.18,start=20.,tb=0.,onto=None,lift=5.,far=None):
    """long hair worn loose from under a hat: heavy locks from the temples round the back, over or behind the ear, down to the shoulders. a0: where it begins, round from the face (radians); length: local y of its ends,
    at the temple and behind; back: how far it hangs back there. onto: (grid, outward(points)) of a collar or mantle that they fall over: from its neck on each lock follows it down. far: the bone of the locks on the farther side (they lie behind the neck, so in a layer before it)"""
    r=np.random.default_rng(seed);fn=H.base;Q=[]
    H.cap(mat,lambda p:np.maximum(np.maximum(p[...,1]-start-4,-30-p[...,1]),np.where(p[...,1]>-4,p[...,0]-9,p[...,0]+8)),off=2.5,tb=tb-.16)
    for lay in (0,1):
        for i in range(n):
            u=(i+r.random())/n;a=a0+(2*np.pi-2*a0)*u;k=np.abs(np.sin(a));bk=ss(a0,a0+.9,min(a,2*np.pi-a));z=np.sin(a);y1=lerp(length[0],length[1],bk)*(.86+.2*r.random());o=2.5+2.6*lay+1.2*r.random()
            p=np.array([[np.cos(a)*40-4,start,z*34],[np.cos(a)*40-5,2,z*36]]);q=H.out(p,np.array([.6,o]),fn);x2=q[1][0]-back*.35*(1-bk*.5);z2=q[1][2]*1.02;e=np.array([[x2-1,-30,z2*1.01],[x2-back*.5,(y1-30)/2,z2*.98+r.normal()*1.5],[x2-back*.8+r.normal()*2,y1,z2*.93+r.normal()*2.5]]);P=spline(np.vstack([q,e]),24)
            if onto is not None: # the way down over the collar is its own surface, column by column
                X,out=onto;w0=H.C+(e[0]*H.sc)@H.A;k_=X[0].mean(0);g=nrm((w0-k_)*V(1,0,1));h=nrm((X[2]-k_)*V(1,0,1));c_=int(np.clip(np.argmax(h@g),2,X.shape[1]-3));m_=X.shape[0];rw=(np.array([.04,.14,.25,.36])*(.75+.6*r.random())*(m_-1)).astype(int);Y=X[rw,c_];n_=nrm(np.cross(X[rw,c_+2]-X[rw,c_-2],X[np.minimum(rw+2,m_-1),c_]-X[np.maximum(rw-2,0),c_]));n_=np.where((n_*out(Y)).sum(1)[:,None]<0,-n_,n_);Y=Y+n_*(lift+1.8*lay+np.array([1.5,1.,.5,0.])[:,None]);P=spline(np.vstack([q,(Y-H.C)@H.A.T/H.sc]),24)
            H.lock(P,np.array([.8,1.,1.05,1.,.75,.12])*w*(.7+.5*r.random()),np.array([.6,1,1,1,.8,.3])*1.7,mat,m=8,lw=.42,grp=960,name='lock',bone=far if far and P[:,2].mean()<-3 else None,tb=tb+r.normal()*.07-(.12 if lay==0 else 0),c=V(-4,P[:,1].mean(),0))
def heavyfolds(X,out,n=9,depth=16.,width=.045,seed=1,closed=False,start=(0.,0.,.1,.3),drift=.03,rise=.22,at=None,top=.10):
    """few deep folds in heavy cloth, laid into a grid X (rows from where it is held down to the hem, columns, 3) without a fall: each a narrow valley between two soft swells, beginning where the cloth is held or a
    little lower, widening and deepening to the hem, uneven in place, depth and breadth. out (rows, columns, 3); width: of a valley at the hem, as a share of the breadth; at: their places (0..1), else dealt out unevenly;
    rise: how much of a valley's depth lifts the hem; top: how much of it is there at the held edge"""
    r=np.random.default_rng(seed);nv,nu=X.shape[:2];u=np.linspace(0,1,nu,endpoint=not closed)[None];v=np.linspace(0,1,nv)[:,None]
    if at is None: w=.55+.9*r.random(n);c=np.cumsum(w)/w.sum()-w/w.sum()*.5
    else: c=np.asarray(at,float);n=len(c)
    D=np.zeros((nv,nu))
    for i in range(n):
        k=depth*(.55+.75*r.random());wd=width*(.7+.7*r.random());v0=r.choice(start);d=r.normal()*drift;x=u-c[i]-d*v;x=(x+.5)%1.-.5 if closed else x;x=x/(wd*(.40+.60*v));a=np.abs(x);g=(top+(1-top)*ss(v0,min(v0+.75,1.15),v))*(v>=v0) if v0==0 else ss(v0,1.1,v)
        D+=k*g*(-np.exp(-a**1.5)+.60*np.exp(-((a-1.7)/.95)**2))
    Y=X+np.broadcast_to(out,X.shape)*D[...,None];Y[...,1]-=rise*D*v**2;heavyfolds.D=D;return Y
def overall(T,a,hs,off,body=None,lift=2.,smooth_=(1.5,2.)):
    """a grid round a Trunk: angles a (columns; or rows x columns), heights hs (rows; or rows x columns), standing off it by off, pressed out of `body` and smoothed: the plain mass of a cape, a mantle or a robe
    before its folds. Returns the grid and which way is out"""
    from scipy.ndimage import gaussian_filter as gf2
    a,hs=np.asarray(a,float),np.asarray(hs,float);A=np.broadcast_to(a,(hs.shape[0],a.shape[-1]));H=np.broadcast_to(hs if hs.ndim==2 else hs[:,None],A.shape);X=T.pt(A,H,np.broadcast_to(np.asarray(off,float),A.shape));cl=abs(A[0,-1]-A[0,0])>6.2
    if body is not None:
        for _ in range(3): X=press_out(X,body,lift,2);X=np.stack([gf2(X[...,i],smooth_,mode=('nearest','wrap' if cl else 'nearest')) for i in range(3)],-1)
        X=press_out(X,body,lift,1)
    return X,nrm((X-T.c(X[...,1].ravel()).reshape(X.shape))*V(1,0,1))
def halves(G,X,a,yaw,th,mat,near,far,out,lap=3,**k):
    """a cape or mantle (grid X, its columns at the angles a round a Trunk whose front looks at `yaw`) drawn in two pieces that part where it turns from us, each on its own bone: the farther one then has a layer behind
    the body, or its inside would lie over his breast when he moves. Same group: no line between"""
    a=np.asarray(a,float);z=np.sin(a+np.radians(yaw));cl=k.pop('closed',False);nu=len(a);k.setdefault('grp',9870)
    if not cl: # only the largest unbroken run is the near one: a corner that just turns back toward us stays with the farther half
        i=np.nonzero(z>=0)[0];g=np.split(i,np.nonzero(np.diff(i)>1)[0]+1);z=np.full(nu,-1.);z[max(g,key=len)]=1.
    i=np.nonzero(z>=0)[0];o=np.nonzero(z<0)[0]
    def run(ix): # one unbroken run of columns, also over the closing seam
        g=np.nonzero(np.diff(ix)>1)[0];ix=np.r_[ix[g[0]+1:],ix[:g[0]+1]] if len(g) and cl else ix;b,e=ix[0]-lap,ix[-1]+lap;return [q%nu for q in range(b,b+len(ix)+2*lap)] if cl else list(range(max(b,0),min(e,nu-1)+1))
    for ix,b in ((i,near),(o,far)): cloth(G,X[:,run(ix)],th,mat,b,out,**k)
def part_off(G,name,where,bone,grp):
    """the last piece called `name` cut in two along where(points)<0: that part goes to another bone (a neck, which goes down into a collar, from the head, whose beard and hair lie over it). One group, no line"""
    i=max(i for i,p in enumerate(G.B.P) if p['name']==name);p=G.B.P[i];m=where(p['V'][p['F']].mean(1))<0;W=np.zeros_like(p['W']);W[:,G.B.bn.index(bone)]=1;p['grp']=grp;out=[]
    for k,w in ((~m,p['W']),(m,W)): u,iv=np.unique(p['F'][k].ravel(),return_inverse=True);out.append(dict(p,F=iv.reshape(-1,3),W=w[u],**{q:p[q][u] for q in ('V','N','uv','tb','wr')}))
    G.B.P[i]=out[0];G.B.P.append(out[1])
def _neck_cut(G,H,cut,piv,bone,grp,over):
    """neck_apart without base: the neck cut out of the face as it is (the Catalyst, the Accumulator)"""
    p=next(q for q in reversed(G.B.P) if q['name']=='face');c=cut(H.loc(p['V'][p['F']].mean(1)));p['grp']=grp;W=np.zeros_like(p['W']);W[:,G.B.bn.index(bone)]=1;o=[]
    for k,w in ((c>=0,p['W']),(c<over,W)): u,iv=np.unique(p['F'][k].ravel(),return_inverse=True);o.append(dict(p,F=iv.reshape(-1,3),W=w[u],**{q:p[q][u] for q in ('V','N','uv','tb','wr')}))
    for q in ('V','F','W','N','uv','tb','wr'): p[q]=o[0][q]
    p=o[1];G.B.P.append(p);p['name']='neck';piv=np.asarray(piv,float);d=nrm((piv-H.C)*V(1,1,0));q=p['V']-piv;s_=q@d;l=np.linalg.norm(q,axis=1);m=np.abs(s_)<4;R=float(np.percentile(l[m],96)) if m.any() else 26.;k=(s_>0)&(l>R);p['V']=np.where(k[:,None],piv+q*(R/np.maximum(l,1e-6))[:,None],p['V']);w=ss(0,R*.35,s_)[:,None];p['N']=nrm(p['N']*(1-w)+q/np.maximum(l,1e-6)[:,None]*w)
def neck_apart(G,H,cut,piv,base=None,r=22.,bone='neck',grp=9860,over=9.,wide=27.,flare=.7):
    """the neck of a face made with meshed(neck=base, r=r) as a piece of its own: the face keeps what lies above cut(local points)=0, the neck reaches `over` further up under it. It turns with the head (rigbone neck='head') but stands before the torso in the order, so it goes down BEHIND the collar,
    and it ends in a round (wide; flare: how fast it may widen upward from there) about the head's joint piv: a neck's cut end stood up out of the collar like a horn, or a slab with a corner, when he bowed (every death). RIGS: plain=('neck','head'), and a floor for the neck, whose foot stood in the collar's dark. Without base: the older way, the neck cut out of the face itself"""
    if base is None: return _neck_cut(G,H,cut,piv,bone,grp,over)
    p=next(q for q in reversed(G.B.P) if q['name']=='face');k=cut(H.loc(p['V'][p['F']].mean(1)))>=0;p['grp']=grp;u,iv=np.unique(p['F'][k].ravel(),return_inverse=True)
    for q in ('V','W','N','uv','tb','wr'): p[q]=p[q][u]
    p['F']=iv.reshape(-1,3);fn_,b=H.necked(base,r);c=H.loc(np.asarray(piv,float));up=nrm((H.C-np.asarray(piv,float))*V(1,1,0));up=nrm(H.loc(np.asarray(piv,float)+up*50)-c);smax=lambda a,d,k_:-smin(-a,-d,k_)
    rnd=lambda p:(lambda t:np.linalg.norm(p-c-t[:,None]*up,axis=1)-wide-flare*t)(np.maximum((p-c)@up,0));f=lambda p:np.maximum(smax(smin(H.face(p),fn_(p),3.),rnd(p),7.),cut(p)-over);lo=np.minimum(V(-52,-60,-40),np.minimum(b,c)-34);hi=np.maximum(V(34,10,40),np.maximum(b,c)+34);Vv,F,N=mesh_sdf(f,lo,hi,1.5)
    G.add(H.C+(Vv*H.sc)@H.A,F,H.skin,bone,N=N@H.A,uv=np.stack([np.arctan2(Vv[:,2],Vv[:,0]+4)*36,Vv[:,1]],1)*H.sc,name='neck',tint=p['tint'],rnd=p['rnd'],lw=p['lw'],wr=.05,grp=grp)
def under_neck(H,base,bone,r=22.,top=-9.,h=1.6,**k):
    """a neck of its own, for a head that bows far (the Elementalists nod 40 degrees): it goes down behind the collar or the breast and up under the jaw. bone: a model's bone of its own that turns with the head (RIGS rigbone neck='head') and stands
    before the torso in the order, so that no end of it is ever seen; the face is then meshed() without neck. grp: one with the face and a bare breast, and there is no line at the joins"""
    fn_,b=H.necked(base,r);lo=np.minimum(V(-50,-54,-36),b-V(30,30,36));hi=np.maximum(V(30,0,36),b+V(26,10,36));Vv,F,N=mesh_sdf(lambda p:np.maximum(fn_(p),p[:,1]-top),lo,hi,h);k.setdefault('lw',.95);k.setdefault('wr',.10)
    return H.G.add(H.C+(Vv*H.sc)@H.A,F,H.skin,bone,N=N@H.A,uv=np.stack([np.arctan2(Vv[:,2],Vv[:,0]+4)*36,Vv[:,1]],1)*H.sc,name='neck',tint=.03,rnd=.5,**k)
def on_grid(X,closed=False):
    """a garment's grid (rows, columns, 3) as a surface to draw on: at(u,v)->points; frame(u,v)->(point, along the row, up the cloth, out is their cross product)"""
    f=smoothgrid(X,X.shape[1],X.shape[0],closed);at=lambda u,v:f(np.atleast_1d(np.asarray(u,float))[None],np.atleast_1d(np.asarray(v,float))[None])[0]
    def frame(u,v): e=.004;p=at(u,v)[0];a=nrm(at(u+e,v)[0]-at(u-e,v)[0]);b=at(u,v-e)[0]-at(u,v+e)[0];b=nrm(b-(b@a)*a);return p,a,b
    return at,frame
def sewn(G,piece,P,r,mat,dash=None,tb=0.,name='thread',sub=2):
    """thread or a burnt line IN a garment: P a list of paths (n,3) that lie on it (on_grid), r half its breadth (a number, or one a path); dash (stitch, gap): sewn in stitches. piece: what holds the cloth (G.B.P[i])"""
    from scipy.spatial import cKDTree
    Q=[];R=[];r=np.broadcast_to(r,len(P))
    for p,k in zip(P,r):
        p=np.asarray(p,float)
        if len(p)<2: Q.append(p);R.append(np.full(len(p),k));continue
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.arange(0,d[-1]+1e-6,.45);t=t if dash is None else t[(t%(dash[0]+dash[1]))<dash[0]];Q.append(np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1));R.append(np.full(len(t),k))
    Q=np.vstack(Q);R=np.concatenate(R);T=cKDTree(Q)
    def fn(q): d,i=T.query(q,k=min(4,len(Q)));return (d-R[i]).min(1)
    return inlay(G,piece,fn,mat,sub=sub,near=float(R.max())+7.,tb=tb,name=name,lift=.35)
SIGNS=dict( # the six courses as plain drawn signs inside a broken ring of radius 1: no letters, no eyes (Elementalists)
 fire=[[(.02,-.58),(-.42,-.28),(-.34,.12),(-.06,.62),(.08,.16),(.26,.34),(.44,-.10),(.32,-.44),(.02,-.58)],[(-.10,-.34),(.02,.0),(.14,-.34)]],
 frost=[[(0,-.6),(0,.6)],[(-.52,-.3),(.52,.3)],[(-.52,.3),(.52,-.3)],[(-.17,.50),(0,.33),(.17,.50)],[(-.17,-.50),(0,-.33),(.17,-.50)]],
 lightning=[[(.20,.64),(-.24,.10),(.16,.04),(-.18,-.60)],[(-.24,-.26),(-.18,-.60),(.14,-.44)]],
 water=[[(-.62,.22),(-.32,.38),(0,.20),(.32,.38),(.62,.22)],[(-.62,-.08),(-.32,.08),(0,-.10),(.32,.08),(.62,-.08)],[(-.36,-.40),(-.12,-.28),(.12,-.42),(.36,-.32)]],
 toxin=[[(0,.62),(-.34,.0),(-.28,-.34),(0,-.46),(.28,-.34),(.34,.0),(0,.62)],[(-.52,-.62),(-.18,-.72),(.18,-.62),(.52,-.72)]],
 void=[[(-.5,-.5),(.5,.5)],[(-.58,.06),(-.40,.40),(-.06,.58)],[(.58,-.06),(.40,-.40),(.06,-.58)]])
def sign(name,frame,R,ring=(.35,5.6),seed=0):
    """the paths of one of the six signs on a surface: frame = (middle, right, up); R its size; ring: where round it is drawn (None: none). Give them to sewn()"""
    c,a,b=frame;r=np.random.default_rng(seed);w=lambda L:np.array([c+a*x*R+b*y*R for x,y in L]);O=[w(l) if name in('frost','void') else spline(w(l),24) if len(l)>3 and name!='lightning' else w(l) for l in SIGNS[name]]
    if ring: t=np.linspace(ring[0],ring[1],50);O.append(np.array([c+(a*np.cos(q)+b*np.sin(q))*R*(1.+.03*np.sin(q*3+seed)) for q in t]))
    return O
class Skin:
    """a bare limb (or breast) as a place to draw on: at(t,a) lies on the piece itself: t along the line A-B, a round it in radians from `front` toward `side`. For runes: paths go through sewn(), so they are ink in the skin"""
    def __init__(s,G,pieces,A,B,front,side):
        from trimesh.ray.ray_pyembree import RayMeshIntersector
        import trimesh
        s.G,s.P=G,pieces;V_=[];F=[];o=0
        for p in pieces: V_.append(p['V']);F.append(p['F']+o);o+=len(p['V'])
        s.I=RayMeshIntersector(trimesh.Trimesh(np.vstack(V_),np.vstack(F),process=False));s.A,s.B=np.asarray(A,float),np.asarray(B,float);s.L=np.linalg.norm(s.B-s.A);s.T=nrm(s.B-s.A);s.f=perp(front,s.T);q=np.cross(s.T,s.f);s.s=q if q@np.asarray(side,float)>0 else -q
    def at(s,t,a):
        t,a=np.broadcast_arrays(np.atleast_1d(np.asarray(t,float)),np.asarray(a,float));c=s.A+np.outer(t*s.L,s.T);d=np.outer(np.cos(a),s.f)+np.outer(np.sin(a),s.s);loc,ray,_=s.I.intersects_location(c+d*90,-d,multiple_hits=False);r=np.full(len(t),np.nan);r[ray]=((loc-c[ray])*d[ray]).sum(1);k=np.arange(len(t));ok=np.isfinite(r);r=np.interp(k,k[ok],r[ok]) if ok.any() else np.full(len(t),20.);return c+d*r[:,None]
    def line(s,P,n=None):
        """a path given by its corners (units along, radians round), run fine"""
        P=np.asarray(P,float);l=np.r_[0,np.cumsum(np.hypot(np.diff(P[:,0]),np.diff(P[:,1])*20))];n=n or max(int(l[-1]*1.2),4);q=np.linspace(0,l[-1],n);return s.at(np.interp(q,l,P[:,0])/s.L,np.interp(q,l,P[:,1]))
    def ink(s,paths,r,mat,tb=0.,dash=None,name='ink'):
        for p in s.P if len(paths) else (): sewn(s.G,p,paths,r,mat,tb=tb,dash=dash,name=name,sub=2)
def rune_band(S,x,w,kind,mat,seed=0,tb=0.,bold=1.,a0=-np.pi,a1=np.pi,slant=0.):
    """a band of old ink round a limb S (a Skin) at x units along it, w half its breadth. kind: 'flame' a thick line with licks toward the hand, 'wave' two waves between lines, 'bolt' a thick zigzag, 'drops' a line with hanging drops,
    'frost' crossed strokes between lines, 'void' a broad dark band with a gap and three notches. Hand-made: it wavers, no two spaces alike"""
    r=np.random.default_rng(seed);j=r.random(4)*6;y=lambda a,o=0.:x+o+slant*np.cos(a)+1.1*np.sin(a*2+j[0])+.5*np.sin(a*5+j[1]);A=np.linspace(a0,a1,110);ln=lambda o,a=A:np.stack([y(a,o),a],1);thin,thick=[],[]
    def steps(n): q=np.cumsum(.7+.6*r.random(n));return a0+(a1-a0)*(q-q[0]*.5)/q[-1]
    if kind=='flame':
        thick=[ln(-w*.65)];thin=[np.array([(y(a,-w*.6),a-.09),(y(a,w*(.7+.7*r.random())),a+.10),(y(a,-w*.4),a+.13)]) for a in steps(11)]
    elif kind=='wave': thin=[ln(-w),ln(w)];q=np.linspace(a0,a1,240);thick=[np.stack([y(q,w*.42*np.sin(q*8+j[2])),q],1)]
    elif kind=='bolt': q=steps(17);thick=[np.stack([y(q,w*.75*np.where(np.arange(17)%2,1,-1)),q],1)];thin=[ln(-w*1.5)]
    elif kind=='drops': thin=[ln(-w)];thick=[np.array([(y(a,-w*.15),a),(y(a,w*(.5+.5*r.random())),a+.01)]) for a in steps(12)]
    elif kind=='frost':
        thin=[ln(-w),ln(w)]
        for a in steps(8): thin+=[np.array([(y(a,-w*.75),a-.13),(y(a,w*.75),a+.13)]),np.array([(y(a,w*.75),a-.13),(y(a,-w*.75),a+.13)])]
    elif kind=='void':
        k=np.linspace(-w*.55,w*.55,3);thick=[ln(o,np.linspace(a0+.5,a1-.35,100)) for o in k];thin=[ln(w*1.35)]
    S.ink([S.line(p) for p in thin],.85*bold,mat,tb=tb);S.ink([S.line(p) for p in thick],1.75*bold,mat,tb=tb)
def rune_sign(S,name,x,a,R,seed=0,tb=0.,bold=1.,ring=(.35,5.6),turn_=0.,mat=None):
    """one of the six signs on a limb, x units along and a radians round it"""
    c=S.at(x/S.L,a)[0];n=nrm(c-(S.A+S.T*x));u=nrm(perp(S.T,n));v=np.cross(n,u);u,v=u*np.cos(turn_)+v*np.sin(turn_),v*np.cos(turn_)-u*np.sin(turn_);P=[]
    for p in sign(name,(c,v,u),R,ring=ring,seed=seed):
        q=p-S.A;t=q@S.T;w=q-np.outer(t,S.T);P.append(S.at(t/S.L,np.arctan2(w@S.s,w@S.f)))
    S.ink(P,1.05*bold,INKS[name] if mat is None else mat,tb=tb)
def fleece(G,P,bone,r=4.4,up=None,out=None,mat=47,seed=1,closed=False,tb=0.,lw=.42,curl=3.1,grp=0):
    """the wool side of a sheepskin looking out along a cut edge: one soft roll, matted into curls of every size that lie over each other away from the hide. P the edge; up: off the surface there; out: the way the wool looks (away from the
    hide, along the surface). One body with one outline: separate tufts read as gravel, straw or thorns (all three tried)"""
    from scipy.spatial import cKDTree
    P=np.asarray(P,float);Pc=np.vstack([P,P[:1]]) if closed else P;d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Pc,axis=0),axis=1))];n=max(int(d[-1]/.62),8);m=40;t=np.linspace(0,d[-1],n,endpoint=not closed);g=np.random.default_rng(seed);wr_=lambda A:np.vstack([A,A[:1]]) if closed else A;I=lambda A:np.stack([np.interp(t,d,wr_(np.broadcast_to(np.asarray(A,float),P.shape))[:,i]) for i in range(3)],1)
    Q=I(P);U=nrm(I(up));O=I(out);O=nrm(O-(O*U).sum(1)[:,None]*U);sw=1+.16*np.sin(t*.13+g.random()*6)+.12*np.sin(t*.31+g.random()*6);sw=sw if closed else sw*np.sqrt(np.clip(np.minimum(t,t[-1]-t)/4.,.02,1));ph=np.linspace(0,2*np.pi,m,endpoint=False)
    k=int(d[-1]*2*np.pi*r/(curl*curl*1.5));ct=g.random(k)*d[-1];ca=g.random(k)*2*np.pi;cr=curl*(.62+.75*g.random(k));ch=.55+.6*g.random(k);T=cKDTree(np.c_[ct,np.cos(ca)*r,np.sin(ca)*r]);TT,PH=np.meshgrid(t,ph,indexing='ij')
    q=np.stack([TT.ravel(),np.cos(PH.ravel())*r,np.sin(PH.ravel())*r],1);w,j=T.query(q,k=6);b=np.max(ch[j]*cr[j]*np.sqrt(np.clip(1-(w/cr[j])**2,0,1)),1).reshape(TT.shape)
    R=(r*.62+b*.72)*sw[:,None];X=Q[:,None]+O[:,None]*(R*np.cos(PH)*1.12+r*.22)[...,None]+U[:,None]*(R*np.sin(PH)*.86)[...,None];F=grid_faces(n,m) if not closed else np.vstack([grid_faces(n,m),[[f for f in tr] for a in range(m) for tr in (((n-1)*m+a,(n-1)*m+(a+1)%m,(a+1)%m),((n-1)*m+a,(a+1)%m,a))]]);Vv=X.reshape(-1,3)
    f=np.cross(Vv[F[:,1]]-Vv[F[:,0]],Vv[F[:,2]]-Vv[F[:,0]]);c=np.repeat(Q,m,0)
    if (f*(Vv[F].mean(1)-c[F[:,0]])).sum()<0: F=F[:,::-1]
    G.add(Vv,F,mat,bone,uv=np.stack([PH.ravel()*r,TT.ravel()],1),name='fleece',lw=lw,grp=grp or 9880+seed%20,rnd=.5,tint=.03,tb=tb-.13+.20*np.clip(b.ravel()/(curl*.9),0,1))
def panels(G,X,out,cuts,bones,rank,th,mat,under=26,sink=6.,name='skirt',short=0.,**k):
    """a wide hem, a cape or a mantle in pieces side by side, each on a bone of its own, so that it can swing whole (Cole, 2026-12-31: what dangles is a piece of its own, nothing is bent). X the finished grid, parted at the
    columns `cuts` (first, .., last): lay them in deep folds. rank: which lies over its neighbour; the lower one runs on under it for `under` columns, `sink` below its surface. In the order the lower comes first, and stands in `whole`. short: by what share of its length (one number, or one a piece) the hidden run is shorter than the hem over it, or it hangs out below as a cut strip when that swings"""
    o=nrm(out(X.reshape(-1,3)).reshape(X.shape)*V(1,0,1));R=[]
    for i,b in enumerate(bones):
        a,z=cuts[i],cuts[i+1];c=np.arange(a,z+1);d=0.*c
        if i and rank[i-1]>rank[i]: e=np.arange(max(a-under,0),a);c=np.r_[e,c];d=np.r_[a-e,d]
        if i<len(bones)-1 and rank[i+1]>rank[i]: e=np.arange(z+1,min(z+under+1,X.shape[1]));c=np.r_[c,e];d=np.r_[d,e-z]
        X_=X[:,c]-o[:,c]*np.minimum(d*1.6,sink)[None,:,None]
        sh_=short if np.ndim(short)==0 else short[i]
        if sh_: r_=np.arange(len(X))[:,None]*(1-sh_*ss(0,2.5,d))[None];f_=np.floor(r_).astype(int).clip(0,len(X)-2);q_=(r_-f_)[...,None];j_=np.arange(len(c))[None];X_=X_[f_,j_]*(1-q_)+X_[f_+1,j_]*q_
        cloth(G,X_,th,mat,b,out,name=name,**k);R.append(next(p for p in reversed(G.B.P) if p['name']==name))
    return R
def parted(G,p,at,panels,out,over=.30,sink=4.,grp=9890,whole=()):
    """a hem that is made already (p, one of G.B.P: a coat, a mail skirt), parted into pieces side by side that swing one by one, at rest without a line between them. at(p): the angle round the body of each of its points. panels: [(bone, from, to, rank)]; what no panel
    takes stays on its own bone with rank 0. Of two neighbours the one of lower rank runs on under the other for `over` (radians), up to `sink` below it: it is the same cloth, hem and all, so nothing broken shows when they part. In the order the lower rank comes first.
    grp: a number from 9700 on, another for each stuff; None for what lies under another parted stuff, or that one gets its lines back (one number a pixel).
    whole: other parts (threads, patches, tufts) that go with the panel in whose middle they are"""
    f=np.asarray(at(p),float);F=p['F'];rel=lambda q,m:np.angle(np.exp(1j*(q-m)));fc=np.angle(np.exp(1j*f[F]).mean(1));own=np.zeros(len(F),int)-1;wide=np.abs(rel(f[F],fc[:,None])).max(1)<.5
    for i,(b,u0,u1,r) in enumerate(panels): own[np.abs(rel(fc,(u0+u1)/2))<=(u1-u0)/2]=i
    P=G.B.P;k=next(i for i,q in enumerate(P) if q is p);rk=lambda i:0 if i<0 else panels[i][3];p['grp']=p.get('grp') if grp is None else grp;new=[];ed=[(u,i,j) for i,(b,u0,u1,r) in enumerate(panels) for u,j in ((u0,-1),(u1,1))]
    def piece(i):
        m=own==i;D=np.zeros(len(f))
        for u,j,s in ed: # every edge between two pieces, from both sides
            o=[q for q in range(-1,len(panels)) if q!=j and (np.any((own==q)&(np.abs(rel(fc,u+s*.03))<.03)))];n=o[0] if o else -1;a,b=(j,n) if rk(n)<rk(j) else (n,j)   # a on top, b goes on under it
            if b==i:
                w=-s if a==j else s;x=rel(fc,u)*w;m|=(own==a)&(x>=-1e-6)&(x<over)&wide;D=np.maximum(D,np.where((rel(f,u)*w>-1e-6)&(rel(f,u)*w<over+.2),ss(0,.10,rel(f,u)*w),0))
        return m,D
    for i in range(-1,len(panels)):
        m,D=piece(i)
        if not m.any(): continue
        u,iv=np.unique(F[m].ravel(),return_inverse=True);V_=p['V'][u]-nrm(np.asarray(out(p['V'][u]),float)*V(1,0,1))*(D[u]*sink)[:,None];W=p['W'][u].copy()
        if i>=0: W[:]=0;W[:,G.B.bn.index(panels[i][0])]=1
        new.append(dict(p,F=iv.reshape(-1,3),V=V_,W=W,**{q:p[q][u] for q in ('N','uv','tb','wr')}))
    P[k:k+1]=new
    for q in whole:
        a=float(np.angle(np.exp(1j*np.asarray(at(q),float)).mean()));i=next((i for i,(b,u0,u1,r) in enumerate(panels) if abs(rel(a,(u0+u1)/2))<=(u1-u0)/2),-1)
        if i>=0: q['W']=np.zeros_like(q['W']);q['W'][:,G.B.bn.index(panels[i][0])]=1
    return new
def ankle_round(G,K,A,sfx,back=12.,slack=1.02,within=None):
    """after boot(): the lower end of the shaft made round about the ankle A, as wide behind and before as it is just above it. Its corner stood out behind like a torn flap as soon as the shin leaned over the foot (use with boot(stump=45, seams=False)). within: only so near the ankle (units): over a shin that leans far, the toe else counts as part of the ankle and is drawn into it"""
    i=G.B.bn.index('shin_'+sfx);K,A=np.asarray(K,float),np.asarray(A,float);d=nrm((A-K)*V(1,1,0));e=V(-d[1],d[0],0)
    for p in G.B.P:
        if p['name']!='boot' or p['W'][:,i].mean()<.5: continue
        q=(p['V']-A)*V(1,1,0);s=q@d;x=q@e;m=(s>-back-6)&(s<-back+4);R=[float(np.abs(x[m&(x*z>0)]).max())*slack for z in (-1,1)];r=np.hypot(np.maximum(s,0),x);w=(x/np.maximum(r,1e-6)+1)/2;L=R[0]+(R[1]-R[0])*w*w*(3-2*w);k=np.where(s>-back,np.minimum(L/np.maximum(r,1e-6),1.),1.);k=1+(k-1)*ss(-back,-back*.3,s)
        p['V']=A*V(1,1,0)+d*np.where(s>0,s*k,s)[:,None]+e*(x*k)[:,None]+p['V']*V(0,0,1);Rb=min(R)*.88
    for p in G.B.P: # and the foot's own end within it is a ball about the same point
        if p['name']!='shoe' or p['W'][:,G.B.bn.index('foot_'+sfx)].mean()<.5: continue
        q=(p['V']-A)*V(1,1,0);l=np.linalg.norm(q,axis=1);k=1+(np.minimum(Rb/np.maximum(l,1e-6),1.)-1)*ss(-9.,1.,-(q@d))*(1. if within is None else ss(within,within*.72,l));p['V']=p['V']+q*(k-1)[:,None]
def unshaded(M,bones):
    """M['nc'] also for what dangles on these bones: its shadow would stay behind on the coat, a dark patch in its shape, when it swings"""
    b=list(M['bones']);w=M['W'][M['F'][:,0]][:,[b.index(q) for q in bones]].sum(1)>.5;M['nc']=w if M.get('nc') is None else M['nc']|w
def shoulder_in(G,S,R,bone,mat,grp,name='shoulder arm',k=(1.,1.,1.),arm=None,way=None,loose=False,inner=0.,**a):
    """the round of a shoulder, on the trunk's bone: skin (or shirt) in the armhole that stays there when the arm turns. The arm's own upper end is a round about the same joint S and thins out over this one (RIGS soft_at=[('upperarm_n','torso','upperarm_n',22.)],
    one group with the arm; its name ends in 'arm', for 'mend', and a RIGS 'floor' for it keeps the armhole's shade off it): so no end of an arm is ever seen, at any angle. R: about the arm's own half width at the joint, or a hair less. arm: the arm's pieces, way: down the arm: what of its upper end stands wider than this round is drawn in, or it would lie half clear over what is beside the armhole. loose: a wide sleeve, drawn in only close about the joint (drawn in as a bare arm is, its folds were pressed into black splinters). inner: so much smaller than this round is the arm's own end: thrown back it then lies wholly on the skin and never half clear over the wool or hem round the armhole"""
    S=np.asarray(S,float);G.sj=getattr(G,'sj',[])+[(S,R*1.5,grp)]
    for p in arm or (): # behind the joint within the round; from the joint on no wider than it at first, so that the two outlines run into each other at any angle (a wide end hung over the armhole like a flap)
        if loose: q=p['V']-S;t=q@nrm(way);l=np.linalg.norm(q,axis=1);p['V']=S+q*np.where(t<R*.8,np.minimum(1.,(R-5.+.85*np.maximum(t,0))/np.maximum(l,1e-6)),1.)[:,None];continue
        w=nrm(way);q=p['V']-S;t=q@w;v=q-t[:,None]*w;l=np.linalg.norm(v,axis=1);lim=np.where(t>0,R-1.2-inner+(.40+.06*inner)*np.maximum(t-(7 if not inner else 2),0),np.sqrt(np.maximum((R-1.2-inner)**2-t**2,1.)));k_=np.minimum(1.,lim/np.maximum(l,1e-6));p['V']=S+np.maximum(t,-R*.8)[:,None]*w+v*k_[:,None]
    kw=dict(tint=.04,rnd=.5,lw=1.05,wr=.10);kw.update(a);return G.ball(S,(R*k[0],R*k[1],R*k[2]),mat,bone,nu=64,nv=44,name=name,grp=grp,**kw)
def arm_flap(G,X,S,cols,bone,mat,out,R=34.,name='flap',lift=1.2,drop=2.5,lining=None,nu=64,nv=44,full=0.,**k):
    """the part of a short cape that lies over the near arm, a piece of its own on a loose bone under the upper arm (RIGS loose={bone: ('upperarm_n','cloth',CAPE_ARM)}; the arm's layer after the cape's, this one after the arm's): cut round above like a sleeve's head, an arc of radius R
    about the shoulder's joint S, so that it lies in the same place however far the arm goes up or back; below it widens to the cape's hem. The arm always comes out from under a hem, and its top end is never seen. X: the cape's grid (rows from the neck down); cols: its columns between which the flap reaches at the hem
    (behind, in front); full: how far its front side swells out below the arc (behind, where a cape turns from us, it would fold over itself), for a sleeve that would look over them. A true seam, unlike over_again(), which fades: use it where the seam may be seen (it is one a tailor would make). returns the flap's grid, rows from the arc to the hem"""
    from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
    from scipy.ndimage import gaussian_filter as gf2
    S=np.asarray(S,float);a,b=cols;nr=X[:,min(a,b)-6 if min(a,b)>=6 else 0:max(a,b)+7].reshape(-1,3);L=LinearNDInterpolator(nr[:,:2],nr[:,2]);N_=NearestNDInterpolator(nr[:,:2],nr[:,2]);u=np.linspace(0,1,nu);v=np.linspace(0,1,nv)[:,None]
    c=a+(b-a)*u;H=np.stack([np.interp(c,np.arange(X.shape[1]),X[-1,:,i]) for i in range(3)],1);H2=np.stack([np.interp(c,np.arange(X.shape[1]),X[-4,:,i]) for i in range(3)],1);H=H+nrm(H-H2)*drop
    T=S[:2]+R*np.stack([-np.cos(np.pi*u),np.sin(np.pi*u)],1);T=T if H[0,0]<H[-1,0] else T[::-1];w=v**.9;P=T[None]*(1-w[...,None])+H[None,:,:2]*w[...,None];P[...,0]+=full*(np.sign(H[-1,0]-H[0,0])*(2*u-1)).clip(0)[None]*np.sin(np.pi*np.minimum(v*1.4,1));z=L(P[...,0],P[...,1]);z=np.where(np.isnan(z),N_(P[...,0],P[...,1]),z)
    x_,y_=((P[...,k]-P[...,k].mean())/P[...,k].std() for k in (0,1));B_=np.stack([x_**p*y_**q for p in range(5) for q in range(5-p)],-1);W_=np.ones(z.shape);W_[:,:5]=W_[:,-5:]=.15;A=np.linalg.lstsq((B_*W_[...,None]).reshape(-1,B_.shape[-1]),(z*W_).ravel(),rcond=None)[0];q=B_@A;e=np.minimum(np.linspace(0,1,nu),np.linspace(1,0,nu))
    z=q+np.clip(gf2(z-q,1.6,mode='nearest'),-5,5)*ss(0,.12,e)+3.+lift;Y=np.dstack([P,z])   # one easy swell with the cape's folds in it; toward its edges none: where a cape turns from us its own depth runs steep and the edge came out torn
    cloth(G,Y,k.pop('th',2.4),mat,bone,out,up=2,name=name,lining=lining,**k);return Y
CAPE_ARM=dict(g=.10,z=.85,max=14.,i=.2,f=8.,free=True)   # how it goes with the arm: nearly stiffly, hanging back a little
def limb_light(G,M,w=1.,flat=False):
    """after pack(): the skin or cloth of a limb within reach of a soft joint (G.sj: sleeve(elbow=), whole_arm) is lit as a plain round limb about its own bone. The elbow's point, the ridge below it and the round end turn their surface down or back there; when the arm is straight that patch lies in the middle of it and stood as a dark wedge with a hard edge
    (all four Elementalists; found by leaving out one map at a time: it was the directions of the surface, not tone, shade or openness). w: how much (cloth with folds: .8). flat: as if the limb lay in the picture's plane: where the two bones come toward us by different slants, the straight joint else showed a step of tone"""
    J=dict(M['J'],**M.get('PIV',{}));dn=dict(upperarm='forearm',forearm='hand',thigh='shin',shin='foot');names=list(M['bones']);b=M['W'].argmax(1);vo=np.zeros(len(M['V']),int);vo[M['F'].ravel()]=np.repeat(M['obj'],3);gv=M['G'][vo];N=M['N']
    for E,r,g in getattr(G,'sj',[]):
        for i,q in enumerate(names):
            if q[:-2] not in dn or dn[q[:-2]]+q[-2:] not in J or q not in J: continue
            m=np.nonzero((gv==g)&(b==i)&(np.linalg.norm((M['V']-E)*V(1,1,.6),axis=1)<r*1.5))[0]
            if not len(m): continue
            a,c=np.asarray(J[q],float),np.asarray(J[dn[q[:-2]]+q[-2:]],float)
            if flat and np.linalg.norm((c-a)[:2])<.6*np.linalg.norm(c-a): continue   # it comes at us: a flat limb's light would lie on it as one dark patch
            T=nrm(c-a);p=M['V'][m];d=p-E;s=d@T;ra=d-np.outer(s,T);T=nrm((c-a)*V(1,1,0)) if flat else T;ra=ra-np.outer(ra@T,T);l=np.linalg.norm(ra,axis=1);far=np.linalg.norm(d*V(1,1,.6),axis=1)/r;k=w*ss(1.5,.75,far)*ss(1.,4.,l)
            front=(N[m]*(ra/np.maximum(l,1e-6)[:,None])).sum(1)>-.2;k=k*front;n=N[m]*(1-k)[:,None]+ra/np.maximum(l,1e-6)[:,None]*k[:,None];N[m]=nrm(n).astype(N.dtype)
# ---- old ink as a drawing: lines laid on a body as the picture shows it (the Catalyst, 2026-12-31)
class Seen:
    """pieces (what G.add gives back) as the picture shows them: at(xy) gives the point of their nearest side under each place of the picture (units from the middle and the floor, as the game's bones are set), and which piece it is (-1: beside them).
    A line that crosses a joint is laid out in the picture, where the joint turns, once on each of the two pieces"""
    def __init__(s,pieces):
        from trimesh.ray.ray_pyembree import RayMeshIntersector
        import trimesh
        from show import DIST,HCAM
        s.P=pieces;o=0;Q=[];F=[];s.id=[]
        for i,p in enumerate(pieces): Q.append(p['V']);F.append(p['F']+o);o+=len(p['V']);s.id.append(np.full(len(p['F']),i))
        s.id=np.concatenate(s.id);s.I=RayMeshIntersector(trimesh.Trimesh(np.vstack(Q),np.vstack(F),process=False));s.c=V(0,HCAM,DIST)
    def at(s,xy):
        xy=np.asarray(xy,float);d=nrm(np.c_[xy,np.zeros(len(xy))]-s.c);loc,ray,tri=s.I.intersects_location(np.broadcast_to(s.c,d.shape),d,multiple_hits=False);P=np.full((len(xy),3),np.nan);k=np.full(len(xy),-1);P[ray]=loc;k[ray]=s.id[tri];return P,k
def picture(p):
    """a point of space as a place in the picture (Seen)"""
    from show import DIST,HCAM
    p=np.asarray(p,float);k=DIST/(DIST-p[...,2]);return np.stack([p[...,0]*k,HCAM+(p[...,1]-HCAM)*k],-1)
def brushed(G,S,strokes,mat,tb=0.,lift=.35,name='ink',sub=1):
    """strokes [(xy, r)] in ink on the pieces of a Seen: xy (n,2) in the picture, r half the breadth, a number or one a point: a brush that swells and thins. All of them one cut-out a piece. S may be (piece, fn): then xy are places on the piece itself, fn(xy) gives the points"""
    from scipy.spatial import cKDTree
    Q=[];R=[];K=[]
    for xy,r in strokes:
        xy=np.asarray(xy,float);r=np.broadcast_to(r,len(xy)).astype(float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(xy,axis=0),axis=1))];t=np.arange(0,d[-1]+1e-6,.5);q_=np.stack([np.interp(t,d,xy[:,i]) for i in (0,1)],1);P,k=(S[1](q_),np.zeros(len(q_),int)) if isinstance(S,tuple) else S.at(q_);Q.append(P);K.append(k);R.append(np.interp(t,d,r))
    Q,R,K=np.vstack(Q),np.concatenate(R),np.concatenate(K);o=[]
    for i,p in enumerate(S[:1] if isinstance(S,tuple) else S.P):
        m=K==i
        if m.sum()<3: continue
        T=cKDTree(Q[m]);r_=R[m];rm=float(r_.max())
        def fn(q): d,j=T.query(q,k=min(8,int(m.sum())),distance_upper_bound=rm+14.);j=np.minimum(j,len(r_)-1);return np.where(np.isfinite(d),d-r_[j],20.).min(1)
        o.append(inlay(G,p,fn,mat,sub=sub,near=rm+7.,tb=tb,name=name,lift=lift))
    return [q for q in o if q is not None]
def course_line(kind,xy,seed=0,bold=1.,scars=(),end=0.,amp=1.,start=0.,calm=()):
    """one of the six courses drawn along the path xy (n,2) in its own hand: strokes for brushed(). fire in flicks, water in waves, lightning in angles, frost in short barbs, toxin in drops, void a plain dark band. No two repeats alike. scars: (where 0..1, how long): the line is
    broken there; end, start: over how many units it thins out to nothing at its last and first point; calm: [(where, how wide)] in units along it: there it swings half as far, or, with a third number, that share less (a joint, where lines run close)"""
    g=np.random.default_rng(seed);xy=np.asarray(xy,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(xy,axis=0),axis=1))];L=d[-1];n=max(int(L/.8),6);t=np.linspace(0,L,n);C=np.stack([np.interp(t,d,xy[:,i]) for i in (0,1)],1);T=np.gradient(C,axis=0);T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9);N=np.stack([-T[:,1],T[:,0]],1);out=[]
    am=lambda s:amp*np.prod([1-(d_[0] if d_ else .6)*np.exp(-((s-a_)/w_)**2) for a_,w_,*d_ in calm],0) if len(calm) else amp*np.ones(np.shape(s))
    j=g.random(4)*6;I=lambda s:np.stack([np.interp(s,t,C[:,i]) for i in (0,1)],-1);In=lambda s:np.stack([np.interp(s,t,N[:,i]) for i in (0,1)],-1);It=lambda s:np.stack([np.interp(s,t,T[:,i]) for i in (0,1)],-1);pt=lambda s,o:I(s)+In(s)*np.asarray(o,float)[...,None]
    thin=lambda s:(np.clip((L-s)/end,0,1)**.7 if end else 1.)*(np.clip(s/start,0,1)**.7 if start else 1.);hurt=lambda s:np.any([np.abs(s-q*L)<l/2 for q,l in scars],0) if len(scars) else np.zeros(np.shape(s),bool)
    def line(o,r): # split at the scars
        ok=~hurt(t);k=0
        while k<n:
            if not ok[k]: k+=1;continue
            e=k
            while e+1<n and ok[e+1]: e+=1
            if e-k>2: q=np.minimum(np.arange(k,e+1)-k if k else 9,e-np.arange(k,e+1) if e<n-1 else 9);out.append((C[k:e+1]+N[k:e+1]*o[k:e+1,None],(r*thin(t))[k:e+1]*np.clip(.45+q*.25,0,1)))
            k=e+1
    way=lambda a:np.interp(t,np.arange(len(a))*L/(len(a)-1),a)
    if kind=='void': line(.5*np.sin(t*.09+j[0]),bold*2.5*(1+.16*np.sin(t*.13+j[1])+.10*np.sin(t*.37+j[2])))
    elif kind=='water':
        f=np.cumsum(.8/(18.+4.*np.sin(t*.07+j[0]))*np.ones(n))*2*np.pi;line(am(t)*3.3*np.sin(f+j[1])*(1+.2*np.sin(t*.05+j[2])),bold*2.2*(1+.30*np.cos(f*2+2*j[1]+.6)))
    elif kind=='lightning':
        s=[0.];sg=1
        while s[-1]<L: s.append(s[-1]+(8.+8.*g.random()))
        s=np.array(s[:-1]+[L]);o=np.array([(1 if i%2 else -1)*(2.6+2.8*g.random()) for i in range(len(s))])*am(s);o[0]=o[-1]=0;ln=np.interp(t,s,o);line(ln,bold*2.4*(1+.25*np.interp(t,s,g.random(len(s))*2-1)))
    elif kind=='frost':
        line(0*t,bold*1.7*(1+.15*np.sin(t*.2+j[0])));s=4.
        while s<L-3:
            if not hurt(s):
                for sg in (1,-1): l=(4.6+2.8*g.random())*float(am(s))*float(thin(s));a=pt(s,0.);b=a+It(s)*l*.75+In(s)*sg*l;out.append((np.array([a,(a+b)/2,b]),bold*np.array([1.5,1.3,.6])*max(float(thin(s)),.3)))
            s+=6.5+4.5*g.random()
    elif kind=='toxin':
        s=2.
        while s<L-3:
            l=6.+4.*g.random();r_=bold*(2.3+1.*g.random())*max(float(thin(s+l/2)),.25)
            if not hurt(s+l/2): q=np.linspace(0,1,7);out.append((pt(np.minimum(s+l*q,L),(.5*np.sin(s))+0*q),r_*np.interp(q,[0,.25,.6,1],[.75,1.,.7,.25])))
            s+=l+2.8+2.2*g.random()
    elif kind=='fire':
        line(.8*np.sin(t*.11+j[0]),bold*2.1*(1+.22*np.sin(t*.17+j[1])));s=3.+4*g.random()
        while s<L-6:
            if not hurt(s): sd=1 if g.random()<.72 else -1;l=(7.+5.*g.random())*float(am(s))*max(float(thin(s)),.3);a=pt(s,0.);w=It(s);v=In(s)*sd;q=np.linspace(0,1,8)[:,None];out.append((a+w*l*(q-.35*q**2)*1.2+v*l*(.95*q**1.2-.25*q**3),bold*np.interp(q[:,0],[0,.35,1],[2.,1.8,.3])))
            s+=7.5+7.*g.random()
    return out
def calm_face(H,n=30,name='face'):
    """the cheek, temple, jaw and skull of a face shaded as one warm mass: the way its surface looks is eased over some n**.5 units there; eyes, nose, lips and the brow's edge keep theirs. Every small swell of a cheek else took a light or dark patch of its own (camouflage)"""
    from scipy.sparse import coo_matrix,diags
    p=next(q for q in reversed(H.G.B.P) if q['name']==name);F=p['F'];k=len(p['V']);i=F[:,[0,1,2]].ravel();j=F[:,[1,2,0]].ravel();A=coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),(k,k)).tocsr();A=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    x,y,z=H.loc(p['V']).T;z=np.abs(z);keep=np.maximum.reduce([np.exp(-np.maximum(np.hypot((y+1)/9,(z-14.)/11)-.75,0)**2*9)*(x>18),np.exp(-np.maximum(np.hypot((y+20)/19,z/10.5)-.8,0)**2*9)*(x>24),np.exp(-np.maximum(np.hypot((y+30)/5,z/16)-.8,0)**2*9)*(x>24)]);w=(1-np.clip(keep,0,1))[:,None];N=p['N'].copy()
    for _ in range(n): N=N+(A@N-N)*w*.8
    p['N']=nrm(N)
def follow(G,src,where,bone,grp,*fades):
    """what is worn over a limb once more, on a loose bone under that limb (RIGS loose={bone: ('thigh_n','cloth',..)}): everything on the bone `src` (cloth, lining, hem, stitches, signs) where where(points)<0, drawn right after it. At rest the two are one; when the thigh goes far back the cloth goes with it and the leg does not stand
    out behind the skirt as if it were beside it. As over_again(), for a whole panel with what is sewn to it. fades: (at, way, length) as there; they hold for the cloth and its lining"""
    i=G.B.bn.index(src);j=G.B.bn.index(bone);gs=set()
    for p in [p for p in G.B.P if p['W'][:,i].mean()>.5]:
        m=where(p['V'][p['F']].mean(1))<0
        if not m.any(): continue
        u,iv=np.unique(p['F'][m].ravel(),return_inverse=True);W=np.zeros((len(u),p['W'].shape[1]),p['W'].dtype);W[:,j]=1;q=dict(p,F=iv.reshape(-1,3),W=W,**{z:p[z][u] for z in ('V','N','uv','tb','wr')})
        if m.mean()<.999: p['grp']=p['grp'] or grp+len(gs);q['grp']=p['grp'];gs.add(p['grp'])
        G.B.P.append(q)
    if not hasattr(G,'soft'): G.soft=[]
    G.soft+=[(bone,None,np.asarray(at,float),nrm(np.asarray(way,float)*V(1,1,0)),float(ln),sorted(gs)) for at,way,ln in fades]
def low_shoe(G,s,P,k,cloth_=RAW,leather=DLEATH,lace=HEMP,top=(29.,21.,32.),tb=0.,band=True):
    """after boot(fasten=None) and ankle_round(): the boot becomes a low turned shoe over a wrapped foot. What stands above the shoe's mouth (top: its height behind, at the sides, over the instep, in the foot's own units) is wound cloth, and so is the whole shaft; the mouth has a rolled edge, a lace drawn
    through it and tied over the instep; band: one turn of the cloth crosses the instep. P: what boot() gives back; k: len(G.B.P) before it"""
    o=P(0,0,0);ax=np.stack([P(1,0,0)-o,P(0,1,0)-o,P(0,0,1)-o]);sc=float(np.linalg.norm(ax[0]));ft='foot_'+s;Y=lambda a:np.interp(np.abs(a),[0,.5,1.2,2.2,np.pi],[top[2],top[2]-1.5,top[1]+1.5,top[1],top[0]])
    for p in G.B.P[k:]:
        if p['name']=='boot': p['mat']=cloth_;p['wr']=p['wr']*.3
    i=max(i for i,p in enumerate(G.B.P) if p['name']=='shoe' and i>=k);p=G.B.P[i];v=((p['V']-o)@ax.T/sc**2);loc=v[p['F']].mean(1);a=np.arctan2(loc[:,2],loc[:,0]+3);up=(loc[:,1]>Y(a))&(loc[:,0]<26);out=[]
    for m in (~up,up): u,iv=np.unique(p['F'][m].ravel(),return_inverse=True);out.append(dict(p,F=iv.reshape(-1,3),**{q:p[q][u] for q in ('V','N','uv','tb','wr','W')}))
    out[0]['grp']=0;out[1].update(mat=cloth_,name='wrap');out[1]['wr']=out[1]['wr']*0;G.B.P[i]=out[0];G.B.P.append(out[1])
    n=72;a=np.linspace(0,2*np.pi,n,endpoint=False);c=np.stack([P(-3,y,0) for y in Y(np.angle(np.exp(1j*a)))-.6]);D=nrm(np.outer(np.cos(a),ax[0])+np.outer(np.sin(a),ax[2]));r=taut(np.nan_to_num(hug(G,(ft,),c,D,70.,only=('shoe','wrap')),nan=16.),2);q=c+D*(r+.2)[:,None];G.tube(np.vstack([q,q[:1]]),1.7*sc,leather,ft,m=9,lw=.6,name='hem',tb=tb+.06,wr=.5,cap=False)
    q2=c-ax[1]*3.6+D*(np.nan_to_num(hug(G,(ft,),c-ax[1]*3.6,D,70.,only=('shoe',)),nan=16.)+.7)[:,None] # the lace: in and out of slits below the edge
    for j in range(0,n,6): G.tube(q2[[(j+e)%n for e in range(4)]],.95*sc,lace,ft,m=6,lw=.35,name='lace')
    e=q[0]+D[0]*2.+ax[1]*1.;z=ax[2]*(1 if (ax[2]@V(0,0,1.))>0 else -1);G.ball(e,(3.,2.4,2.8),lace,ft,name='knot',lw=.5)
    for g,l in ((1.,13.),(.35,10.)): G.tube(spline(np.array([e,e+z*5*g+ax[0]*4+ax[1]*2.5,e+z*9*g+ax[0]*l*.7-ax[1]*3,e+z*11*g+ax[0]*l-ax[1]*8]),12),[1.2,1.1,.8],lace,ft,m=6,lw=.4,name='loose end')
    if band: # over the instep and round behind the heel above the shoe
        c=P(1,34,0);w=nrm(ax[0]*.92-ax[1]*.40);D=np.outer(np.cos(a),w)+np.outer(np.sin(a),nrm(ax[2]));R=[]
        for e_ in np.linspace(-1,1,7): c_=c+nrm(np.cross(w,ax[2]))*(-e_*7.5*sc);R.append(taut(np.nan_to_num(hug(G,(ft,),c_,D,60.,only=('wrap',)),nan=15.),2)+.8*(1-e_**4))
        X=np.stack([c+nrm(np.cross(w,ax[2]))*(-e_*7.5*sc)+D*(R[j]+.5)[:,None] for j,e_ in enumerate(np.linspace(-1,1,7))]);G.sheet(lambda U,V_:X,n,7,1.8,cloth_,ft,out=lambda p:p-c,closed=True,name='bandage',uvs=(100,15),lw=.9,tint=.13,tb=tb)
def end_within(G,E,W,bone,grp,k=.07,over=9.):
    """before pack(): the round end that the piece on top (a forearm from the elbow E to the wrist W) has behind its joint is drawn in by the share k, so that it lies wholly within the end of the piece below. Where it looked out by a hair at rest it was drawn with a line, and with the arm straight that line stood as an arc in the middle of the limb"""
    i=G.B.bn.index(bone);E=np.asarray(E,float);T=nrm(np.asarray(W,float)-E)
    for p in G.B.P:
        if p['grp']!=grp or p['W'][:,i].mean()<.5: continue
        d=p['V']-E;s=d@T;p['V']=E+d*(1-k*ss(4.,-over,s))[:,None]
def worn(G,O,out,x,y,ex,ey,bones,mat,bone,lift=2.2,th=2.,nu=56,nv=16,only=None,skip=(),ease=1.6,name='plate',belly=0.,reach=90.,**k):
    """a cupped plate that lies on what is under it: seen from the middle O of a joint or limb it reaches ex radians along x and ey along y round the direction out. An elbow piece made so follows the elbow; a dish set beside it stood off like a saucer. belly: how much further its middle stands out. Returns its grid, rows from the middle to the rim"""
    from scipy.ndimage import gaussian_filter as gf2,maximum_filter as mf
    out,x,y=nrm(out),nrm(x),nrm(y);a=np.linspace(0,2*np.pi,nu,endpoint=False)[None];q=np.linspace(.03,1,nv)[:,None];D=nrm(out[None,None]+x*np.tan(q*ex*np.cos(a))[...,None]+y*np.tan(q*ey*np.sin(a))[...,None]);r=hug(G,bones,np.asarray(O,float),D.reshape(-1,3),reach,only=only,skip=skip).reshape(D.shape[:2]);r=np.where(np.isnan(r),np.nanmedian(r),r);r=gf2(mf(r,(3,5),mode=('nearest','wrap')),(ease,ease*1.6),mode=('nearest','wrap'));r[0]=r[0].mean()
    X=np.asarray(O,float)+D*(r+lift+belly*(1-q**2))[...,None];G.sheet(smoothgrid(X,nu,nv,True),nu,nv,th,mat,bone,out=lambda p:p-np.asarray(O,float),closed=True,name=name,uvs=(110,24),**k);return X
def round_soft(G,p,d,lead,w,bone,what='sash',lift=1.2,rb=1.2,a0=-62.,a1=128.,mat=LEATH,name='loop',n=40,**k):
    """as parts.over(), for a sash or another soft roll: over() goes over its top at the height of its fullest place and stands up there like a hook. Here the strap lies on the roll itself all the way round its upper edge and down behind. p: about where on it, d: outward; lead: the way up to its foot from the thing carried"""
    from scipy.ndimage import gaussian_filter1d as gf
    d=nrm(np.asarray(d,float)*V(1,0,1));p=np.asarray(p,float);f=hug(G,(bone,),p-d*40+UP*np.linspace(-9,9,7)[:,None],np.repeat(d[None],7,0),90.,only=(what,));c=p-d*40+d*(float(np.nanmax(f))-7.);a=np.radians(np.linspace(a0,a1,24));D=np.outer(np.cos(a),d)+np.outer(np.sin(a),UP);r=hug(G,(bone,),c,D,60.,only=(what,));ok=np.isfinite(r);r=np.interp(np.arange(24),np.nonzero(ok)[0],r[ok]);r=np.maximum(gf(r,2.,mode='nearest'),r)
    Q=np.vstack([np.asarray(lead,float),c+D*(r+lift)[:,None]]);P=spline(Q,n);T=nrm(np.gradient(P,axis=0));e=np.cross(UP,d);G.tube(P,w,mat,bone,rb=rb,up=nrm(np.cross(np.repeat(e[None],n,0),T))*np.sign((np.cross(e,T[n//2])@D[8]) or 1.),name=name,exp=4,m=12,**k)
def arm_cap(G,S,E,bone,mat,R=34.,long=68.,wide=43.,corner=27.,deep=38.,name='flap',seed=1,folds=1.8,nu=72,nv=56,top=(-28.,-6.),grp=9880,over=None,**k):
    """what a cape is over the near arm, as a small garment of its own (RIGS loose={bone: ('upperarm_n','cloth',CAPE_ARM)}, its layer after the arm's): it goes down the arm from the shoulder's joint S toward the elbow E like a cap sleeve, as wide as the arm and a little more, and ends in a round slack hem: no corner in it that could
    stand out as a point, whichever way the arm goes (a piece cut out of the cape itself had two: raised it was a heart with a thorn, thrown back a fin). Its top is an arc about S that thins out into the cape under it (top: from, to, along the arm): no edge there. Let the sleeve's own end thin out a little further down (G.soft), or it shows through.
    long: how far down it reaches, wide: its half breadth at the hem, corner: how round, deep: how far it stands out toward us; over: the cape's grid, which it is then lifted clear of. returns its grid (rows from the top to the hem, columns from behind to the front)"""
    S,E=np.asarray(S,float),np.asarray(E,float);d=nrm((E-S)*V(1,1,0));e=V(-d[1],d[0],0);e=e if e[0]>0 else -e;L=float(np.linalg.norm((E-S)*V(1,1,0)));j=np.random.default_rng(seed).random(5)*6
    def fn(U,V_):
        t=(U*2-1)*.997;c=np.sqrt(1-t*t);s1=long-corner*(1-(1-np.abs(t)**2.5)**.4)+1.8*np.sin(t*3.6+j[0])+1.1*np.sin(t*7.+j[1])*(1-t*t);s=-R*c+(s1+R*c)*V_;w=R+(wide-R)*ss(-6.,long-corner,s);f=ss(0.,long,s)
        z=S[2]+(E[2]-S[2])*np.clip(s,0,None)/L+deep*np.sqrt(1-(.80*t)**2)+folds*f*(np.sin(t*5.2+j[2]+.6*f)+.6*np.sin(t*9.+j[3]));return S*V(1,1,0)+d*s[...,None]+e*(t*w)[...,None]+V(0,0,1)*z[...,None]
    up=0.
    if over is not None: from scipy.spatial import cKDTree;q=smoothgrid(over,over.shape[1]*3,over.shape[0]*3)(*np.meshgrid(np.linspace(0,1,over.shape[1]*3),np.linspace(0,1,over.shape[0]*3))).reshape(-1,3);T=cKDTree(q[:,:2]);y=fn(*np.meshgrid(np.linspace(0,1,40),np.linspace(.25,1,40))).reshape(-1,3);w_,i=T.query(y[:,:2],k=8);z_=np.where(w_<3.,q[i][...,2],-1e9).max(1);up=max(float((z_-y[:,2]).max())+3.,0.)
    f0=fn;Y,_=G.sheet(lambda U,V_:f0(U,V_)+V(0,0,up),nu,nv,2.4,mat,bone,out=V(0,0,1),name=name,uvs=(wide*2.2,long+R),grp=grp,**k)
    if not hasattr(G,'soft'): G.soft=[]
    G.soft.append((bone,None,S+d*top[1],d,float(top[1]-top[0]),[grp]));return Y
def heel_block(G,P,sfx,mat=DLEATH,tb=-.10,h=6.5,x0=-37.,x1=-6.,w=16.):
    """after boot(..., heel=False), P what it gave back: one block of leather under the heel with a joint line, flat on the floor. Two thin slabs, each with its own outline, were a black ragged stack as soon as the foot turned toward us"""
    c=P((x0+x1)/2,h/2-4.2,0);f=nrm(P(1,0,0)-P(0,0,0));s=nrm(P(0,0,1)-P(0,0,0));sc=float(np.linalg.norm(P(1,0,0)-P(0,0,0)));ax=np.stack([f,UP,s]);r=(x1-x0)/2
    def fn(p): q=(p-c)@ax.T/sc;return np.maximum(np.maximum(np.where(q[:,0]<0,(np.hypot(np.minimum(q[:,0]+r-w,0),q[:,2])-w),np.abs(q[:,2])-w),np.maximum(-q[:,0]-r,q[:,0]-r)),np.abs(q[:,1])-h/2)*sc
    G.sdf(fn,c-V(30,10,30)*sc,c+V(30,10,30)*sc,1.,mat,'foot_'+sfx,name='heel',lw=.8,tb=tb)
DEEP={49:60,50:61,51:62,52:63,53:64,54:65}   # INKS in old skin -> the same dark in itself: no halo round a line, and it holds in a pale room
def round_light(G,M,S,way,R,grp):
    """after pack(): a shoulder made of two pieces of one skin (shoulder_in() on the trunk, the arm's own end) is lit as one: both take the directions of one capsule that begins at the joint S and goes down the arm. Each by its own surface, the trunk's round stood in the arm as a pale disc with a hard edge, a doll's joint"""
    S=np.asarray(S,float);T=nrm(way);vo=np.zeros(len(M['V']),int);vo[M['F'].ravel()]=np.repeat(M['obj'],3);m=np.nonzero((M['G'][vo]==grp)&(np.linalg.norm(M['V']-S,axis=1)<R*2.4))[0];d=M['V'][m]-S;s=d@T;q=d-np.outer(np.maximum(s,0),T);l=np.linalg.norm(q,axis=1);k=(ss(R*2.3,R*1.2,np.linalg.norm(d,axis=1))*ss(1.,5.,l))[:,None];M['N'][m]=nrm(M['N'][m]*(1-k)+q/np.maximum(l,1e-6)[:,None]*k).astype(M['N'].dtype)
def crook_in(G,S,E,W,bone,grp,r0,k=.35,over=46.):
    """before pack(): on the inside of the bend the lower half of a limb (elbow E to wrist W) begins no wider than the upper one ends (r0) and swells from there by k a unit: folded, that place lies in the crook; straight, the two outlines run on as one, without a step"""
    i=G.B.bn.index(bone);E=np.asarray(E,float);T=nrm((np.asarray(W,float)-E)*V(1,1,0));f=(np.asarray(S,float)-E)*V(1,1,0);f=nrm(f-(f@T)*T)
    for p in G.B.P:
        if p['grp']!=grp or p['W'][:,i].mean()<.5: continue
        d=p['V']-E;s=d@T;x=d@f;lim=r0+k*np.maximum(s,0);e=np.maximum(x-lim,0)*ss(over,over*.6,s);p['V']=p['V']-np.outer(e,f)
def tape_tie(G,L,t,bone,mat=HEMP,w=3.6,at=1.2,skip=(),tb=0.,ends=(20.,13.),wob=.010,seed=1):
    """a garter: a flat tape once round a limb L at t of its length, lying on what is there, tied with a flat reef knot at the angle `at`, its two ends hanging down, cut aslant. (Two round cords with two prongs were rubber rings)"""
    n=72;a=np.linspace(0,2*np.pi,n,endpoint=False);P,_=wrap(G,L,t+wob*np.sin(a+seed),a,bone,lift=1.2,skip=skip,width=w);c=L.c(np.full(n,t));D=nrm(P-c);G.tube(np.vstack([P,P[:1]]),w,mat,bone,rb=.9,up=np.vstack([D,D[:1]]),exp=5,m=12,name='tie',lw=.7,cap=False,tb=tb)
    i=int(at/(2*np.pi)*n)%n;o=D[i];k=P[i]+o*1.6;x=nrm(P[(i+1)%n]-P[i-1]);y=np.cross(o,x);y=y if y[1]>0 else -y
    for s in (1,-1): G.tube(spline(np.array([k-x*s*5.5-y*s*1.2,k+y*s*1.9+o*1.2,k+x*s*5.5-y*s*.4]),10),[2.,2.5,2.1],mat,bone,rb=1.2,up=o,exp=3,m=10,name='knot',lw=.55,tb=tb+.03*s)
    for s,l in zip((1,-1),ends): G.tube(spline(np.array([k+x*s*3.,k+x*s*6.5-y*3.+o*.6,k+x*s*(6.5+l*.10)-y*l*.55+o*.4,k+x*s*(5.5+l*.16)-y*l]),14),[1.8,2.6,2.7,2.3],mat,bone,rb=.7,up=o,exp=5,m=10,name='loose end',lw=.55,tb=tb-.04)
def clipped(G,p,fn,lift=0.,keep=False):
    """the piece p (one of G.B.P) cut along the very line fn(points)=0: what lies where fn<0 stays. Triangles left out whole leave a saw's edge; this does not. keep: p itself stays too, and the cut-out is given back as another piece. returns the new piece (None: nothing left)"""
    g=p['grp'];n=len(G.B.P);inlay(G,p,fn,p['mat'],lift=lift,sub=0,near=1e9,name=p['name']);p['grp']=g
    if len(G.B.P)==n: q=None
    else: q=G.B.P[-1];q['grp']=g;[q.__setitem__(k,v) for k,v in p.items() if k not in q or k in ('hatch','plain')]
    if not keep: i=next(i for i,z in enumerate(G.B.P) if z is p);G.B.P[i:i+1]=[q] if q is not None else [];(G.B.P.pop() if q is not None else None)
    return q
def arm_fold(G,p,X,S,E,bone,under,grp=9880,wide=((44.,50.),(50.,44.)),long=62.,corner=(20.,10.),fade=(6.,5.),top=(-28.,-6.),calm=.6):
    """what a cape p (one of G.B.P, its near half; X its grid) is over the near arm: cut out of the cape itself, twice. On `bone` (RIGS loose={bone: ('upperarm_n','cloth',CAPE_ARM)}, its layer after the arm's) it thins out into the cape at its top, its two sides and its corners, so at rest the two are one: one cloth, one hem, one line.
    On `under` (RIGS rigbone={under: bone}, its layer just BEFORE the cape's, in `whole`) the same cut-out with its line all round: at rest the cape hides it; where the arm carries it past the cape's edge it gives the fold its outline, with round corners. (Over a face, which lies on the cape, it cannot: there RIGS `raised` draws the edge as a shade that comes with the turn.)
    S, E: shoulder and elbow; wide: how far its sides stand from the arm's line, behind and in front, each at the joint and at `long` down the arm; the arm's sleeve must be narrower by fade+2. corner: how round, behind and in front. calm: how far the cape is lit there as if it lay flat toward us: a fold's under side else turns into a dark patch when it goes up. returns the upper piece"""
    S,E=np.asarray(S,float),np.asarray(E,float);d=nrm((E-S)*V(1,1,0))[:2];e=np.array([-d[1],d[0]]);e=e if e[0]>0 else -e;o=S[:2];H=X[-1];H=H[(H[:,2]>S[2]-12)&((H[:,:2]-o)@d>0)];ht=(H[:,:2]-o)@e;H=H[np.argsort(ht)];ht=np.sort(ht);hem=lambda t:np.array([np.interp(t,ht,H[:,k]) for k in (0,1)])
    def line(a,b,to): t=(b-a)/np.linalg.norm(b-a);n=np.array([-t[1],t[0]]);return a,(n if n@(to-a)>0 else -n)
    sides=[];C=[]
    for sg,(w0,w1),r in zip((-1,1),wide,corner):
        a,n=line(o+e*sg*w0,o+d*long+e*sg*w1,o+d*20);b,m=line(hem(sg*w1),hem(sg*w1*.3),o);sides.append((a,n));A=np.stack([n,m]);C.append((np.linalg.solve(A,np.array([n@a+r,m@b+r])),r,-nrm(n+m),A))
    def fn(q):
        w=q[:,:2]-o;s=w@d;t=w@e;f=np.max([-(q[:,:2]-a)@n for a,n in sides],0)
        for c,r,b,A in C: v=(q[:,:2]-c)@A.T;f=np.where((v<0).all(1),np.maximum(f,np.linalg.norm(q[:,:2]-c,axis=1)-r),f)
        return np.where(s<0,np.maximum(np.hypot(s/wide[0][0],t/np.where(t<0,wide[0][0],wide[1][0]))-1,f/40.)*40.,f)
    N=p['N'];w=calm*ss(16,-8,fn(p['V']))*(N[:,2]>-.15);p['N']=nrm(N*(1-w)[:,None]+V(0,.12,1)*w[:,None]);out=[]
    for b,g in ((under,grp+1),(bone,grp)): z=clipped(G,p,fn,lift=.3,keep=True);z['W']=np.zeros_like(z['W']);z['W'][:,G.B.bn.index(b)]=1;z['grp']=g;z['name']='flap';out.append(z)
    if not hasattr(G,'soft'): G.soft=[]
    V3=lambda q:V(q[0],q[1],S[2]);G.soft.append((bone,None,S+V(*d,0)*top[1],V(*d,0),float(top[1]-top[0]),[grp]))
    for (a,n),(c,r,b,A),f in zip(sides,C,fade): G.soft+=[(bone,None,V3(a+n*(1.5+f)),V(*n,0),float(f),[grp]),(bone,None,V3(c+b*(r-1.5-f)),V(*(-b),0),float(f),[grp])]
    return out[1]
