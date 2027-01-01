"""The Accumulator: the Elementalist who carries his courses on his back. python3 accumulator.py accumulator [px]     (OUT=<dir> in the same command)

BRIEF. Lessons that matter here: 4 of section 1 and 21 (every strap, hose and hoop goes round something and arrives), 6 (shoulder cop and straps on the trunk's bone, bracers on the forearms'), 22 and 23 (far forearm comes
toward us with the book on a left palm), 1 of section 1 (a load hangs from its straps: he leans only as far as it pulls him).
New: a vessel in a pack-frame on its own bone, a hose over two joints (it ends in brass swivels that sit exactly on shoulder and elbow, so no turn can tear it), a skirt to mid shin over bent legs.
Stance: he carries what would crush another man: wide, knees bent, leaning into the straps only as far as the load needs, his head UP under the brow.
Will be named first (by a stranger): a hunched back (his bones come from a man bent double), or a hose or strap that parts when the vessel swings.

Who: fifty, bull neck, once a porter. Metal goes through the whole figure: riveted brass vessel, copper hose and coil, brass shoulder cops, coat hem weighted with brass plates, copper-strapped iron-shod boots.
Sizes: vessel 0.66 m high, 0.32 across (a brewer's copper of some 45 litres); pack-frame 0.95 m; book 0.29 x 0.22 x 0.07."""
import sys,time
from people import *
from studio import run
from show import DIST,HCAM
COPPER,VERDI,FLEECE,VIOLET,TWOOL,DWOOL=45,46,47,48,41,57
BONES=['root','pelvis','seat','torso','neck','head','back','hose','cap','upperarm_f','forearm_f','hand_f','thumb_f','book','upperarm_n','forearm_n','hand_n','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n','skirt','skirt_n','skirt_f','coat_a','coat_b','flask','key']
SKN=TAN
# old pivots: head 108,466; near arm 54,481 70,377 140,437; far 90,430 94,339 140,335; near leg -23,303 -42,160 -56,36, far 24,305 56,162 86,38; back -5,489; book 157,337
J0=dict(pelvis=V(-4,304,0),torso=V(-3,341,0),head=V(98,484,4),skirt=V(-2,347,0),back=V(-5,488,-30),
 upperarm_n=V(47,482,50),forearm_n=V(72,382,86),hand_n=V(141,432,86),upperarm_f=V(92,445,-46),forearm_f=V(91,342,-62),hand_f=V(148,336,-10),book=V(163,340,12),
 thigh_n=V(-24,300,30),shin_n=V(-16,164,48),foot_n=V(-74,42,40),thigh_f=V(28,300,-28),shin_f=V(92,172,-38),foot_f=V(96,42,-44))   # he stands under his load: short, broad, both knees bent, feet flat and turned out
J={k:v.copy() for k,v in J0.items()}
CH=24.
TR=Trunk([280,304,325,342,372,405,435,460,478,492,506],[53,54,51,48,51,58,64,64,53,37,26],[43,44,42,40,43,48,50,46,38,30,23],x=[-6,-4,-2,0,9,24,40,54,65,75,87],z=[0,0,0,0,0,0,0,1,2,3,4],yaw=[10,10,11,13,16,19,22,CH,CH,CH,CH],ex=2.2,Db=[45,46,42,38,41,48,50,46,38,29,23])
f_c,r_c=fwd(CH),rgt(CH)
A_=nrm(V(.30,.954,.03));F_=perp(fwd(CH),A_);R_=np.cross(F_,A_);R_=R_ if R_[2]>0 else -R_;C0=V(-100,352,-30);RV=52.     # the vessel: its axis, toward his back, toward us, the middle of its foot, its radius
vp=lambda t,f=0.,r=0.:C0+A_*t+F_*f+R_*r
def beam(G,a,b,up,w,h,bone='back',mat=OAK,**k):
    k.setdefault('name','beam');k.setdefault('lw',1.);return G.tube(np.linspace(a,b,8),w,mat,bone,rb=h,up=up,exp=9,m=20,**k)
def vr(t,ph):
    """the vessel's skin: three courses of sheet lapped over each other, a hammered shoulder, dents with an edge to them"""
    r=np.interp(t,[-2,0,5,14,30,90,150,172,190,203,210,212.],np.array([.3,.80,.93,.985,1.,1.,1.,.96,.80,.52,.30,.28])*RV);r=r+1.3*((t>16)&(t<82))+.0*t+1.1*((t>150)&(t<176))+.35*np.sin(ph*9+t*.21)*np.sin(t*.33+ph*4)*(t>150)
    for t0,p0,a,b,d,sl in ((56,2.45,26,8,5.,.7),(122,2.8,17,6,3.8,-.5),(42,1.30,20,5.5,3.2,.9),(188,1.9,16,7,3.2,-.8)): y=t-t0;x=np.angle(np.exp(1j*(ph-p0)))*RV;q=x*np.cos(sl)+y*np.sin(sl);w=y*np.cos(sl)-x*np.sin(sl);r=r-d*np.clip(1-np.abs(q)/a,0,1)**.8*np.clip(1-np.abs(w)/b*(1.5 if d>4 else 1.2),0,1)   # knocked against a doorpost: a fold with an edge, never a round hollow (it was an eye)
    return r
def vs(t,ph,o=0.): t,ph=np.broadcast_arrays(np.asarray(t,float),np.asarray(ph,float));r=vr(t,ph)+o;return C0+A_*t[...,None]+F_*(np.cos(ph)*r)[...,None]+R_*(np.sin(ph)*r)[...,None]
def va(t,ph): n=nrm(F_*np.cos(ph)+R_*np.sin(ph));return np.stack([np.cross(A_,n),A_,n])
def lash(G,c,ax,w,h,n=4,r=1.7,bone='back'):
    """cord wound round a square beam: ax its rows along it, across, out"""
    q=np.linspace(0,2*np.pi,41);cs=lambda u:np.sign(u)*np.abs(u)**.35
    for i in range(n): G.tube(c+ax[0]*((i-(n-1)/2)*r*2.05)+np.outer(cs(np.cos(q))*(w+r*.7),ax[1])+np.outer(cs(np.sin(q))*(h+r*.7),ax[2])+np.outer(np.sin(q)*r*.5,ax[0]),r,HEMP,bone,m=8,name='lashing',lw=.5,cap=False,tb=.03*(i%2))
def vessel(G):
    X,_=G.sheet(lambda U,V_:vs(-2+214*V_,U*2*np.pi),150,190,3.,BRASS,'back',out=lambda p:p-C0-np.outer((p-C0)@A_,A_),closed=True,name='vessel',uvs=(330,214),lw=1.2,tb=-.16);vp_=G.B.P[-1];g=np.random.default_rng(8)
    # brass gone green: it runs down from under every hoop and from the shoulder's seam, never even
    tp=lambda p:((p-C0)@A_,np.arctan2((p-C0)@R_,(p-C0)@F_)%(2*np.pi));dr=[(t0,a_,w_,l_) for t0,l0,n_ in ((204,34,15),(144,42,11),(76,36,10),(12,7,8)) for a_,w_,l_ in zip(np.cumsum(.5+g.random(n_))/n_*2*np.pi+g.random(),1.4+3.2*g.random(n_)**1.5,l0*(.15+.85*g.random(n_)**1.6))]
    def green(p): # it has run down from the seams: each run a narrow tongue, broad where it starts, a round drop at its foot
        t,a=tp(p);o=np.full(len(t),30.)
        for t0,a_,w_,l_ in dr: x=np.angle(np.exp(1j*(a-a_)))*RV+1.2*np.sin(t*.23+a_*5);y=np.clip((t0-t)/l_,0,1);d=np.hypot(x,np.maximum(np.maximum(t-t0,(t0-l_)-t),0))-w_*(1.5*np.exp(-(y*l_/5.)**2)+.55+.45*np.exp(-((y-1)*l_/3.5)**2));o=smin(o,d,2.5)
        return o+.5*np.sin(p[:,0]*.9+p[:,1]*.5)*np.sin(p[:,1]*.7-p[:,2])
    inlay(G,vp_,green,VERDI,sub=2,near=9.,tb=-.10,name='patina',lift=.35)
    riv=lambda t,a,r=2.1,m=BRASS,o=0.:G.ball(vs(np.array(float(t)),np.array(float(a)),o),(r,r,r*.62),m,'back',ax=va(t,a),nu=12,nv=7,lw=.45,name='rivet',tb=-.06)
    for t0,t1,a in ((24,76,2.28),(90,143,1.32),(90,143,3.35),(24,76,.75)): # lapped seams, a row of rivets along each
        t=np.linspace(t0-2,t1+2,30);G.tube(vs(t,a+0*t,.7),4.6,BRASS,'back',rb=1.1,up=va(t0,a)[2],exp=5,m=12,name='seam',lw=.7,tb=-.12)
        for z in np.arange(t0+2,t1,8.2): riv(z+g.normal()*.5,a+g.normal()*.004,o=1.6)
    for a in np.arange(.1,6.2,.165): riv(172,a+g.normal()*.01,1.9)
    q=np.linspace(0,2*np.pi,90);G.tube(vs(176.+0*q,q,.6),2.,BRASS,'back',rb=1.,up=nrm(vs(176.+0*q,q)-vp(176)),m=8,name='seam',lw=.6,tb=-.10,cap=False)
    # where it once burst: a plate of pewter soldered on, crooked, the solder run out round it
    pt=lambda U,V_:vs(102+25*V_+4*U-2+1.2*np.sin(U*5),1.93+(U-.5)*.60+.05*V_,2.2);Y,N=G.sheet(pt,26,26,1.6,COPPER,'back',out=va(116,1.95)[2],name='patch',lw=.95,tb=-.30,wr=.3);e=np.vstack([Y[0],Y[1:,-1],Y[-1][::-1][1:],Y[1:-1,0][::-1]]);G.tube(np.vstack([e,e[:1]]),1.4*(1+.5*np.sin(np.linspace(0,60,len(e)+1))),IRON,'back',rb=1.2,up=va(116,1.95)[2],m=9,name='solder',lw=.5,tb=-.05,cap=False)
    for U,V_ in ((.12,.14),(.88,.12),(.9,.86),(.1,.88),(.5,.08)): G.ball(pt(np.array(U),np.array(V_))+va(116,1.95)[2]*.6,(2.2,2.2,1.4),IRON,'back',ax=va(116,1.95),nu=12,nv=7,lw=.45,name='rivet')
    for x in (16,82,150): # iron hoops, each drawn shut by a bolt through two lugs
        G.ring(vp(x),A_,RV+2.2,RV+2.2,2.2,IRON,'back',n=70,m=10,rt=6.,name='hoop',lw=.9);a=1.72;c=vs(np.array(float(x)),np.array(a),3.);ax=va(x,a)
        for s in (1,-1): G.sdf(lambda p:sd_box(p,c+ax[0]*s*6+ax[2]*4,ax,(2.2,6.4,6.),1.2),c-20,c+20,1.1,IRON,'back',name='lug',lw=.75)
        G.tube(np.array([c-ax[0]*14+ax[2]*5,c+ax[0]*14+ax[2]*5]),2.,STEEL,'back',m=10,up=ax[2],name='bolt',lw=.6);G.tube(np.array([c+ax[0]*9+ax[2]*5,c+ax[0]*12.5+ax[2]*5]),4.,STEEL,'back',m=6,up=ax[2],name='nut',lw=.6)
        for b in (.35,1.05,2.5,3.2,3.9): riv(x,b,2.3,IRON,2.6)
    G.tube(np.array([vp(x) for x in (206,211,214,222,226)]),[21,21,19,18,15.5],COPPER,'back',m=30,up=F_,name='collar',lw=.95,tb=-.06);G.tube(np.array([vp(x) for x in (224,227,238,241)]),[13,14.5,14.5,11],BRASS,'back',m=8,up=F_,name='cap',lw=.95,tb=-.12)
    for k in range(8): a=k*np.pi/4+.2;G.ball(vp(215)+(F_*np.cos(a)+R_*np.sin(a))*19.,2.,BRASS,'back',nu=10,nv=7,lw=.4,name='rivet')
    G.tube(np.array([vp(240),vp(250)]),3.,BRASS,'back',m=12,up=F_,name='stem',lw=.7);G.ring(vp(250),A_,12.5,12.5,2.1,IRON,'back',n=34,m=9,name='wheel',lw=.8) # the hand wheel that opens it
    for k in range(3): a=k*np.pi/3+.35;b=F_*np.cos(a)+R_*np.sin(a);G.tube(np.array([vp(250)-b*12.5,vp(250)+b*12.5]),1.7,IRON,'back',m=8,name='spoke',lw=.6)
    G.ball(vp(251),(3.6,3.6,3.6),IRON,'back',lw=.6,name='nut')
    # a cock low on its side, to let the dregs out; what dripped from it has stained the boards
    a=2.62;ax=va(36,a);c=vs(np.array(36.),np.array(a));f=lambda x,y=0.:c+ax[2]*x+A_*y;G.tube(np.array([f(-2),f(3)]),7.5,COPPER,'back',m=20,up=A_,name='flange',lw=.8);G.tube(np.array([f(2),f(15)]),3.6,COPPER,'back',m=14,up=A_,name='spout',lw=.8);G.ball(f(16),(5.4,5.4,5.4),BRASS,'back',lw=.8,name='tap',tb=-.1);G.tube(np.array([f(16,-3),f(17,-10),f(17,-15)]),[3.2,3.,3.6],COPPER,'back',m=14,up=ax[0],name='spout',lw=.75);G.tube(np.array([f(16,4),f(16,11)]),1.8,BRASS,'back',m=9,name='stem',lw=.6);G.tube(np.array([f(16,11)-ax[0]*8,f(16,11.5),f(16,11)+ax[0]*8]),[2.6,1.8,2.6],BRASS,'back',m=10,name='key',lw=.7,tb=-.05)
    d=nrm(R_*.80+F_*.60);u_=np.cross(A_,d);G.tube(np.array([vp(x)+d*(RV+2) for x in np.linspace(94,142,8)]),12.,BRASS,'back',rb=5.,up=d,exp=6,m=20,name='frame',lw=.95,tb=-.10);G.tube(np.array([vp(x)+d*(RV+5) for x in np.linspace(102,134,8)]),5.6,BLACK,'back',rb=3.2,up=d,m=16,name='glass',lw=.6,tb=.15,tint=0)
    G.tube(np.array([vp(x)+d*(RV+7.6)+u_*1.6 for x in np.linspace(103,117,6)]),1.5,INKS['water'],'back',rb=.6,up=d,m=8,name='level',lw=0,tb=-.30,tint=0)
    for x in (97,139):
        for s in (1,-1): G.ball(vp(x)+d*(RV+7.2)+u_*s*7.6,(1.9,1.9,1.2),IRON,'back',ax=np.stack([u_,A_,d]),nu=10,nv=7,lw=.4,name='screw')
    for t,a_,r_,k in ((60,2.2,26,.35),(25,2.7,22,.6),(18,1.6,20,.5),(130,2.9,18,.3),(195,1.5,18,.3)): G.stain(vs(np.array(float(t)),np.array(a_)),r_,.8,k,1 if t<40 else 2)
    frame(G)
def frame(G):
    # the pack-frame: two uprights that run up past the vessel to the head post, four rails, a shelf under it with two iron stays
    for s in (1,-1): beam(G,vp(-22,RV+9,s*33),vp(284,RV+9,s*33),F_,6.5,6.);beam(G,vp(-8,RV+14,s*33),vp(-8,-RV-8,s*33),A_,7.,6.);G.tube(np.array([vp(52,RV+9,s*40),vp(47,RV+4,s*50),vp(24,10,s*57),vp(-3,-RV+6,s*55)]),2.8,IRON,'back',name='stay',lw=.8)
    for x,h in ((-20,6.),(60,5.),(172,5.),(272,7.)): beam(G,vp(x,RV+10,-46 if x>200 else -40),vp(x,RV+10,46 if x>200 else 40),A_,5.,h)
    for f in (-44,-22,0,22,44): beam(G,vp(-1.5,f,-57),vp(-1.5,f,57),A_,10.95,2.6,name='board')
    # two iron bands hold it to the uprights
    for x in (82,150):
        for s in (1,-1): G.tube(spline(np.array([vp(x,RV*.80,s*RV*.72),vp(x,RV+1,s*42.5),vp(x,RV+10,s*42.5),vp(x,RV+17.5,s*39),vp(x,RV+18,s*30),vp(x,RV+13,s*24)]),24),2.,IRON,'back',rb=5.5,up=A_*0+R_*s,name='band',lw=.8)
    B=np.stack([A_,R_,F_])
    for x in (60,172):
        for s in (1,-1): lash(G,vp(x+(9 if x==60 else -9),RV+9.5,s*33),B,7.,6.8,5)
    G.tube(np.array([vp(272,RV+10,z) for z in np.linspace(-15,15,8)]),[7.6,8.6,8.6,7.6],DLEATH,'back',rb=[9.,10.,10.,9.],up=A_,exp=3,m=18,name='pad',lw=.9,wr=.35)
    for z in (-13,13): lash(G,vp(272,RV+10,z),np.stack([R_,A_,F_]),9.,7.8,2,1.4)
    for s in (1,-1): # oak pegs through the joints, end grain on the beams' tops
        for x in (272,-20): G.tube(np.array([vp(x,RV+2,s*33),vp(x,RV+18.5,s*33)]),2.4,OAK,'back',m=10,name='peg',lw=.6,tb=.10)
    for s in (1,-1): lash(G,vp(27,RV+9.5,s*33),B,7.,6.8,6,1.9)   # here the straps' lower ends go round the uprights, bound fast
    # the shelf's edge: an iron strip nailed on, and the cord's end that hangs from the lashing
    for f in (-52,-30,-8,14,36): G.ball(vp(-1,f,58.5),(1.8,1.8,1.8),IRON,'back',nu=10,nv=7,lw=.4,name='nail')
def swivel(G,p,bone,r=9.,h=7.):
    """a brass union that turns about the joint's own axis (z)"""
    G.tube(np.array([p,p+V(0,0,h)]),r,BRASS,bone,m=26,up=UP,name='swivel',lw=.9,tb=-.04);G.tube(np.array([p+V(0,0,h-1),p+V(0,0,h+4)]),r*.62,BRASS,bone,m=6,up=UP,name='nut',lw=.8,tb=.04)
def hose(G):
    S=J['upperarm_n']+V(0,0,39);t=vp(234);Q=spline(np.array([t,t+F_*14+A_*5+R_*4,t+F_*34-A_*2+R_*16,V(35,560,40),V(52,530,72),S+V(5,20,2),S+V(1,6,3)]),70);G.tube(Q,5.2,DLEATH,'hose',m=14,name='hose',lw=.95,tb=.05)
    for i in range(3,68,3): d=nrm(Q[i+1]-Q[i-1]);G.ring(Q[i],d,5.5,5.5,1.0,COPPER,'hose',n=20,m=6,name='wire',lw=.4)
THR=[37,38,35,31,28,26,24]
def THIGHS(p):
    d=1e9
    for s,z in (('n',-5),('f',5)):
        h,k,a=J['thigh_'+s]+V(0,8,z),J['shin_'+s],J['foot_'+s]
        for i in range(3): d=np.minimum(d,sd_cap(p,lerp(h,k,i*.25),lerp(h,k,(i+1)*.25),THR[i]*1.12,THR[i+1]*1.12))
        d=np.minimum(d,sd_cap(p,k,lerp(k,a,.45),44,43))
    return d
def legs(G):
    for s,yaw,sd,ti in (('n',38,1,0.),('f',-16,-1,.03)):
        H,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=nrm(A-K);out=V(0,0,1.)*sd;end=K+d*46;P0=H+V(0,8,-sd*5);kn=float(np.linalg.norm(P0-K));kn/=kn+46;b='thigh_'+s
        sleeve(G,[P0,K,end],THR,(b,'shin_'+s),(kn,),DWOOL,ease=1.05,slack=1.05,seed=7+sd,nu=60,nv=66,tb=ti,name='breeches',folds=1.6,g=.4,steps=45,wear=.4,knee=1.07,elbow=K,joint=.97,ends=(.80,1.),tuck=(lerp(K,A,.30),d,27.),grp=9841+(s=='n'),made=(('bend',kn-.01,V(-1,-.2,.35),2.4,4),))
        k=len(G.B.P);X,C,P=boot(G,K,A,yaw,s,out,h0=.24,r=(28.5,28.5,24.5,19.5,18.),mat=BOOTL,tb=ti-.14,cuff=0,fasten='buckles',metal=BRASS,stump=45.,seed=4+sd,wear=.8,seams=False,foot=1.05,heel=False,spring=2.);heel_block(G,P,s,tb=-.06);tube_seam(G,X,C,V(-.35,0,1.),.10,.80,'shin_'+s,BOOTL,tb=ti-.14,two=True);ankle_round(G,K,A,s,within=42.)
        for p in G.B.P[k:]: # the bands round the leg are copper, bent on cold
            if p['name']=='strap': p['mat']=COPPER;p['tb']=p['tb']-.10;p['wr']=p['wr']*0
        ironshod(G,s,P,k);f=fwd(yaw)
        for x,r_,k_ in ((-18,26,.6),(22,30,.6),(66,24,.5)): G.stain(A*V(1,0,1)+f*x+UP*2,r_,.3,k_,1)
        for t_,x,r_ in ((.62,12,8),(.74,-9,10),(.86,8,13)): G.stain(lerp(K,A,t_)+V(x,0,18*sd),r_,.6,.55,1)
    G.sdf(lambda p:sd_ell(p,V(-2,316,0),np.stack([fwd(10.),UP,rgt(10.)]),(40,34,48)),V(-60,270,-62),V(56,366,62),2.4,DWOOL,'seat',name='seat',lw=1.)
def ironshod(G,s,P,k):
    """a cap of iron over the toe and a plate round the heel, nailed to the sole; found on the shoe itself"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    sh=[p for p in G.B.P[k:] if p['name']=='shoe'][0];I=RayMeshIntersector(trimesh.Trimesh(sh['V'],sh['F'],process=False));o=P(0,0,0);ax=np.stack([P(1,0,0)-o,P(0,1,0)-o,P(0,0,1)-o])
    def on(c,D,lift):
        sh_=D.shape;c=np.broadcast_to(c,sh_).reshape(-1,3);D=nrm(D.reshape(-1,3));loc,ray,_=I.intersects_location(c+D*70,-D,multiple_hits=False);r=np.full(len(D),np.nan);r[ray]=((loc-c[ray])*D[ray]).sum(1);r=r.reshape(sh_[:-1])
        from scipy.ndimage import gaussian_filter as gf2
        r=np.where(np.isnan(r),np.nanmedian(r),r);r=np.maximum(gf2(r,1.2,mode='nearest'),r);return c.reshape(sh_)+D.reshape(sh_)*(r+lift)[...,None]
    nl=float(np.linalg.norm(ax[0]));lx=lambda p:((p-o)@ax[0])/nl**2;lz=lambda p:((p-o)@ax[2])/nl**2;ly=lambda p:((p-o)@ax[1])/nl**2;cp=inlay(G,sh,lambda p:np.maximum(57.5+1.6*np.cos(lz(p)*.16)-lx(p),(2.2-ly(p))*.8)*nl,IRON,sub=1,near=6.,lift=1.5,tb=-.14,name='toecap');cp['grp']=0;cp['lw']=1.;cp['wr']=cp['wr']*0+.1   # the cap is the shoe's own toe in iron: closed to its point
    b=np.linspace(-1.42,1.42,40);c=np.broadcast_to(o+ax[0]*58.6+ax[1]*4.,(40,3));D=np.outer(np.cos(b),ax[1])+np.outer(np.sin(b),ax[2]);X=on(c,D,2.1);G.tube(X,1.35,IRON,'foot_'+s,m=8,name='roll',lw=.5,tb=.06)
    for i in (6,15,25,34): G.ball(X[i]+ax[0]*4.6+D[i]*-.2,(1.8,1.8,1.5),IRON,'foot_'+s,nu=10,nv=7,name='rivet',lw=.4,tb=.05)
    x=np.linspace(0,2*np.pi,72,endpoint=False);X_=np.where(np.cos(x)>0,28+61.5*np.cos(x),28+62.5*np.cos(x));z_=(np.interp(X_,[-33,-22,-4,14,48,72,84,88],[8,15,16.5,14.5,22,16,8,1])+2.6)*np.sign(np.sin(x))*np.abs(np.sin(x))**.55;lo=-5.2*ss(-6,44,X_)+2.*np.maximum((X_-56)/30,0)**2;Q=np.array([P(a,l+2.9,b+3*np.exp(-((a-52)/22)**2)) for a,l,b in zip(X_,lo,z_)]);o_=nrm((Q-Q.mean(0))*V(1,0,1));G.tube(np.vstack([Q,Q[:1]]),2.7,IRON,'foot_'+s,rb=.9,up=np.vstack([o_,o_[:1]]),exp=5,m=10,name='welt iron',lw=.8,cap=False,tb=-.04)
    for i in range(3,72,7): G.ball(Q[i]+o_[i]*.9,(1.5,1.5,1.5),IRON,'foot_'+s,nu=9,nv=6,name='nail',lw=.35,tb=.08)
    def heel(U,V_): b=np.pi/2+(U-.5)*np.pi*-1.25;b=np.pi+(U-.5)*2.9;D=ax[0]*np.cos(b)[...,None]+ax[2]*np.sin(b)[...,None];c=np.stack([-10+0*U,5+13*V_*(1-.25*np.abs(U*2-1)**2),0*U],-1)@ax+o;return on(c,D,1.4)
    Y,_=G.sheet(heel,34,10,1.6,IRON,'foot_'+s,out=lambda p:p-P(-8,8,0),name='heelplate',lw=.95,uvs=(50,14),tb=.02)
    for i in (5,13,21,29): n=nrm((Y[5,i]-P(-10,10,0)));G.ball(Y[5,i]+n*.5,(1.7,1.7,1.7),IRON,'foot_'+s,nu=10,nv=7,name='rivet',lw=.4,tb=.05)
TS=Trunk([90,150,220,280,304,325,350],[93,92,89,78,64,55,50],[104,102,92,72,55,47,43],x=[4,2,0,-4,-4,-2,0],z=0,yaw=[8,8,9,10,10,11,13],ex=2.15,Db=[92,88,78,62,52,45,41])
def clear_of(G,X,bones,lift):
    """a grid round TS moved outward until it stands clear of the cloth (name 'skirt') already hung on these bones: what stood outside it threw its shadow on it in the export, a black panel"""
    from scipy.ndimage import gaussian_filter as gf2,maximum_filter as mf
    c=TS.c(X[...,1].ravel());v=(X.reshape(-1,3)-c)*V(1,0,1);l=np.linalg.norm(v,axis=1);R=np.nan_to_num(hug(G,bones,c,v/l[:,None],160.,only=('skirt',)),nan=0.).reshape(X.shape[:2]);R=gf2(mf(R,(7,7)),(3.,2.5),mode='nearest');return (c+v/l[:,None]*np.maximum(l.reshape(R.shape),R+lift).ravel()[:,None]).reshape(X.shape)
def slim(X,o):
    """a grid round TS held in at the top, so that it comes out from under the belt all round and never beside it"""
    c=TS.c(X[...,1].ravel()).reshape(X.shape);q=(X-c)*V(1,0,1);l=np.linalg.norm(q,axis=2);an=np.arctan2(q[...,2],q[...,0]);yw=np.radians(TS.y(np.clip(X[...,1],TS.h[0],TS.h[-1])));b=np.linalg.norm((TS.pt((an-yw).ravel(),np.full(an.size,346.),0.)-TS.c(np.full(an.size,346.)))*V(1,0,1),axis=1).reshape(l.shape);lim=b+o+np.maximum(347.-X[...,1],0)*.62;return c+q*np.minimum(1.,lim/np.maximum(l,1e-6))[...,None]
def skirts(G):
    # the skirt of dark wool: few deep folds from the belt, heavy at the hem
    nu,nv=170,56;a=np.linspace(0,2*np.pi,nu,endpoint=False);v=np.linspace(0,1,nv)[:,None];hem=112+6*np.sin(a*2+1)+2*np.sin(a*5);H=346+(hem-346)*v;X,o=overall(TS,a,H,3+2*v,body=lambda p:THIGHS(p)-3,lift=2.,smooth_=(2.,3.));X=X+V(10,0,2)*(v**1.3)[...,None];X=slim(X,3.)
    from scipy.ndimage import gaussian_filter as gf2
    X0_=X.copy()
    X=heavyfolds(X,o,6,21.,.040,seed=5,closed=True,top=.10,at=(.20,.385,.47,.60,.74,.86),start=(0.,0.,.1));X=heavyfolds(X,o,2,5.,.055,seed=8,closed=True,top=.0,at=(.965,.065),start=(.1,))   # in front two slack swells and no crease: a fold's line stood there as a stroke that belonged to nothing when the apron swung off it
    D_=((X-X0_)*o).sum(2);u_=a/(2*np.pi);X=X+o*((gf2(D_,(1.,11.),mode=('nearest','wrap'))-D_)*np.exp(-((u_-.37)/.075)**4)[None])[...,None]   # behind on his near side the fold is a slack swell: its step was drawn as two lone dashes under the coat
    q=((X-TS.c(X[...,1].ravel()).reshape(X.shape))*o).sum(2);w_=ss(.25,.7,np.cos(a+.35))[None];X=X+o*((np.maximum.accumulate(q,axis=0)-q)*w_)[...,None];cloth(G,X,2.8,DWOOL,'skirt',TS.out,closed=True,up=2,name='skirt',lw=1.2,grp=9760,tb=np.repeat(.30*ss(.95,.45,np.linspace(0,1,2*nv-1)),2*nu),wrg=-.55*ss(.80,1.,v)+0*X[...,0]);e=X[-1]+o[-1]*.3;G.tube(np.vstack([e,e[:1]]),2.,DWOOL,'skirt',m=8,name='hem',lw=.7,tb=.08,cap=False)
    # its hinder part a second time on the near thigh, its front on the far one, each under the skirt that stays: when he strides the cloth goes with the leg and the leg comes out from under a hem
    for w,bn in ((lambda p:p[:,0]-32.,'skirt_n'),):
        for nm in ('skirt','hem'): over_again(G,nm,w,bn,9760 if nm=='skirt' else 9761);G.B.P[-1]['name']=nm+' leg'
    G.PIV.update(skirt_n=J['thigh_n'].copy(),skirt_f=J['thigh_f'].copy())
    for x,z,r_,k in ((-78,30,34,.7),(-44,52,28,.65),(-8,62,34,.7),(34,58,30,.7),(70,30,30,.65)): G.stain(V(x,108,z),r_,.2,k,1)
    # the coat's leather below the belt, open in front, its hem weighted all round with small plates of brass so that no wind lifts it
    a0,a1=.34,2*np.pi-.40;nu,nv=200,54;a=np.linspace(a0,a1,nu);v=np.linspace(0,1,nv)[:,None];hem=182+4*np.sin(a*3)+10*np.exp(-((a-a0)/.16)**2);tp=350-13*ss(0,.5,-np.sin(a));H=tp+(hem-tp)*v;   # lower on his far side: it looked out over the belt when he leaned
    Y,o=overall(TS,a,H,8+3*v-7*ss(0,.5,-np.sin(a))[None]*ss(.16,.02,v),lift=0.);Y=Y+V(7,0,3)*(v**1.3)[...,None];Y=heavyfolds(Y,o,6,10.,.05,seed=9,top=.10,at=(.10,.21,.33,.47,.64,.84),start=(0.,.05,.15));Y=slim(clear_of(G,Y,('skirt',),4.),6.)
    w=.45*np.exp(-(np.minimum(np.abs(a-a0),np.abs(a-a1))/.05)**2)[None]+.5*ss(.93,1.,v)-.25*ss(.55,.8,v)*ss(1.,.9,v);cuts=(0,int(.205*nu),int(.468*nu),nu-1);PB=('coat_a','coat_b','skirt');RK=(2,1,0);UN=34;panels(G,Y,TS.out,cuts,PB,RK,3.,BOOTL,under=UN,sink=2.4,short=(0.,.16,.05),name='coat panel',lw=1.2,up=2,tb=-.02)
    for q,m in (('coat_a',cuts[1]//2),('coat_b',(cuts[1]+cuts[2])//2)): G.PIV[q]=Y[0,m]*V(1,0,1)+UP*345
    at,fr=on_grid(Y);L=np.linalg.norm(np.diff(Y[-4],axis=0),axis=1).sum();g=np.random.default_rng(5);u=.008;i=0;oo=nrm(TS.out(Y.reshape(-1,3)).reshape(Y.shape)*V(1,0,1))[-5];cu=[q/(nu-1) for q in cuts]
    def plates(u,u1,bn,d0): # its own plates, and the run of them that goes on under the piece beside it. Whatever sheet was left over: no two of a size, in groups of one to three, bare holes where one was torn off
      while u<u1:
          for j in range(g.integers(1,4)):
              w_=(15.+15.*g.random()**1.4)/L;h_=13.+8.*g.random()
              if u+w_>u1: u=u1;break
              c,x,y=fr(u+w_/2,1-(h_/2+2.)/170);c=c-oo[min(int((u+w_/2)*(nu-1)),nu-1)]*(min(abs(u+w_/2-d0)*(nu-1)*1.6,6.) if d0 is not None else 0.);n=np.cross(x,y);n=n if n@TS.out(c[None])[0]>0 else -n;bent=g.random()<.16 and d0 is None;tl=g.normal()*.05+(.30 if bent else 0.);x,y=x*np.cos(tl)+y*np.sin(tl),y*np.cos(tl)-x*np.sin(tl);A=np.stack([x,y,n]);b=.5*w_*L-.7;m_=g.choice([BRASS,BRASS,BRASS,COPPER,IRON])
              if n[2]>.20:
                  G.sheet(lambda U,V_:c+n*(2.6+1.0*(1-(U*2-1)**2)+(5.*np.clip(U+V_-1.35,0,1)**1.3 if bent else 0.))[...,None]+x*((U*2-1)*b)[...,None]+y*((V_-.5)*h_)[...,None],11,11,1.3,m_,bn,out=n,name='plate',lw=.8,tb=-.12+g.normal()*.07,wr=.3*g.random())
                  for q in ((-.72,.36),(.72,.36),(-.72,-.36),(.72,-.36)) if w_*L>21 else ((0,.36),(0,-.36)):
                      if not (bent and q[0]>0): G.ball(c+x*q[0]*b+n*3.4+y*h_*q[1],(1.5,1.5,1.),IRON if m_!=IRON else BRASS,bn,ax=A,nu=10,nv=6,lw=.35,name='rivet',tb=.1)
              u+=w_+1.2/L
          k=(5.+26.*g.random())/L
          if k*L>15 and u+k<u1:
              for q in (.34,.66): c,x,y=fr(u+k*q,1-10./170);n=np.cross(x,y);n=n if n@TS.out(c[None])[0]>0 else -n;(G.ball(c+n*1.4,(1.3,1.3,.4),BLACK,bn,ax=np.stack([x,y,n]),nu=10,nv=6,lw=.3,name='hole') if n[2]>.2 and d0 is None else None)
          u+=k
    plates(.008,cu[1]-.012,'coat_a',None);plates(cu[1]+.002,cu[2]-.010,'coat_b',None);plates(cu[2]+.002,.985,'skirt',None)
    for e,bn in ((Y[:,0],'coat_a'),(Y[:,-1],'skirt'),(Y[:,cuts[1]],'coat_a'),(Y[:,cuts[2]],'coat_b')): G.tube(e+nrm(TS.out(e))*.6,1.8,BOOTL,bn,m=8,name='hem',lw=.6,tb=.06,wr=.5)
    seam_(G,at,np.stack([np.linspace(.175,.165,60),np.linspace(.03,.86,60)],1),TS.out,'coat_a')
    sq=lambda U,V_:at((.312+.058*(U-.5)+.006*(V_-.5)).ravel(),(.47+.17*(V_-.5)).ravel()).reshape(U.shape+(3,));patch(G,sq,TS.out,'coat_b',BOOTL,tb=-.13)
    # the robe's front with the coat's far edge on it is one piece on the far thigh, over the robe: when he steps the cloth goes with the leg by half. What stays behind it is drawn in, so that there is one front and never a second hump beside it
    follow(G,'skirt',lambda p:4.-p[:,0],'skirt_f',9765,(V(14,230,0),V(1,0,0),10.));i=BONES.index('skirt')
    for p in G.B.P:
        if p['W'][:,i].mean()<.5: continue
        if p['name'] in ('skirt','hem') and p['V'][:,2].max()>40: x,y=p['V'][:,0],p['V'][:,1];xl=np.interp(y,[112,300,350],[80,60,48]);xm=np.interp(y,[100,200,300,350],[128,124,92,60]);p['V']=p['V'].copy();p['V'][:,0]=np.where(x>40,40+(x-40)*(xl-40)/(np.maximum(xm,xl+1)-40),x)
        else: p['F']=p['F'][p['V'][p['F']].mean(1)[:,0]<30]
    import solid as _s
    st_=_s.rng.bit_generator.state;far_apron(G);_s.rng.bit_generator.state=st_   # its pieces take their chance tints apart, so that every piece made after them keeps the one it had
    for a_,h_,r_,k in ((1.5,250,24,.35),(2.4,225,26,.4),(1.1,205,18,.35),(1.9,320,16,.3)): G.stain(TS.pt(np.array(a_),np.array(float(h_)),18.),r_,.9,k,1 if h_<240 else 2)
def far_apron(G):
    """the far half of the apron as one sees it past its edge: a hand's breadth of leather lying on the robe's front, on the same bone as that, a round lower corner, plates at the hem; it ends in the robe's own outline. (Its bare edge alone was a stick down the robe, in the death a cane.) Laid out in the picture, each point carried back along the line of sight onto the robe"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    from scipy.ndimage import gaussian_filter as gf2
    i=BONES.index('skirt_f');a_=BONES.index('coat_a')
    for p in G.B.P:
        if p['W'][:,i].mean()>.5 and p['mat']!=DWOOL: p['F']=p['F'][:0]
    eye=V(0,HCAM,DIST);pic=lambda v:(lambda k:np.stack([v[:,0]*k,HCAM+(v[:,1]-HCAM)*k],1))(DIST/(DIST-v[:,2]))
    R=[p for p in G.B.P if p['W'][:,i].mean()>.5 and p['name']=='skirt' and len(p['F'])][-1];I=RayMeshIntersector(trimesh.Trimesh(R['V'],R['F'],process=False));hs=np.arange(170.,356.,6.)
    def rim(v): q=pic(v);r=np.array([q[np.abs(q[:,1]-h)<5.,0].max() if (np.abs(q[:,1]-h)<5.).any() else np.nan for h in hs]);ok=~np.isnan(r);return gf2(np.interp(hs,hs[ok],r[ok]),1.2,mode='nearest')
    C=[p for p in G.B.P if p['W'][:,a_].mean()>.5 and p['name']=='coat panel'][-1];far,near=rim(R['V'][np.unique(R['F'])]),rim(C['V']);f=lambda h:np.interp(h,hs,far);e=lambda h:f(h)-.80*np.maximum(f(h)-np.interp(h,hs,near),4.)
    r=12.;nu,nv=34,90;v=np.linspace(0,1,nv)**.8;u=np.linspace(0,1,nu);hem=lambda u:187.+7.*u**2;S=np.zeros((nv,nu,2))
    for j,q in enumerate(v):
        h=348+(hem(u)-348)*q;d=h[0]-hem(0.);x0=e(h[0])+(r-np.sqrt(max(r*r-(r-d)**2,0.)) if d<r else 0.);x1=f(h[-1]);S[j]=np.stack([x0+(x1+.5-x0)*u,h],1)
    def back(s,up=0.): # picture -> on the robe, `up` towards us
        s=np.asarray(s,float).reshape(-1,2);c=np.c_[np.minimum(s[:,0],f(s[:,1])-1.4),s[:,1],0*s[:,0]];D=nrm(c-eye);loc,ray,_=I.intersects_location(np.broadcast_to(eye,c.shape),D,multiple_hits=False);z=np.full(len(s),np.nan);z[ray]=loc[:,2];return z
    Z=back(S).reshape(nv,nu);k_=np.arange(nu);Z=np.array([np.interp(k_,k_[~np.isnan(q)],q[~np.isnan(q)]) if (~np.isnan(q)).any() else q*0 for q in Z]);Z=np.maximum(gf2(Z,(3.,2.),mode='nearest'),Z)
    from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
    lz=NearestNDInterpolator(S.reshape(-1,2),Z.ravel());ln=LinearNDInterpolator(S.reshape(-1,2),Z.ravel())
    def at(s,up=0.): s=np.asarray(s,float);q=s.reshape(-1,2);z=ln(q);z=np.where(np.isnan(z),lz(q),z)+up;k=(DIST-z)/DIST;return np.stack([q[:,0]*k,HCAM+(q[:,1]-HCAM)*k,z],1).reshape(s.shape[:-1]+(3,))
    k_=ss(178.,200.,R['V'][:,1])*ss(-30.,-4.,R['V'][:,0]*DIST/(DIST-R['V'][:,2])-f(R['V'][:,1]));R['V']=R['V']-np.outer(k_*6.,V(1,0,0))   # under the leather the robe stands back a little: one outline there and not two
    X=at(S,3.4);w_=.5*ss(.90,1.,v)[:,None]+.35*np.exp(-(u/.10)**2)[None]-.2*ss(.5,.8,v)[:,None]*ss(1.,.9,v)[:,None];toward=lambda p:V(.35,.05,1.)+0*p
    cloth(G,X,2.,BOOTL,'skirt_f',toward,name='coat panel',lw=1.2,up=2,tb=-.02,wrg=w_)
    b_=np.vstack([S[:,0],S[-1,1:-3]]);G.tube(gf2(at(b_,4.6),(1.2,0),mode='nearest'),1.7,BOOTL,'skirt_f',m=8,name='hem',lw=.6,tb=.06,wr=.5)
    x0=e(192.)+7.
    for x,wd,ht,m_,tb in ((x0,12.,14.,BRASS,-.14),(x0+13.2,7.,9.5,COPPER,-.10)): # two of its plates, lying flat; what would stand past the outline is bent back with the leather
        bt=lambda x_:hem(np.clip((x_-x0)/(f(192.)-x0),0,1))+3.2
        pl=lambda a,b:(lambda h:np.stack([np.minimum(x+wd*a,f(h)-2.2-(1-a)*1.5),h],-1))(bt(x+wd*a)+ht*b)
        G.sheet(lambda U,V_:at(pl(U,1-V_),6.),9,9,1.3,m_,'skirt_f',out=toward,name='plate',lw=.8,tb=tb,wr=.2)
        for a,b in (((.16,.16),(.84,.16),(.16,.84),(.80,.84)) if wd>10 else ((.45,.2),(.45,.8))): G.ball(at(pl(np.array(a),np.array(b)),7.4),(1.3,1.3,1.),IRON,'skirt_f',nu=10,nv=6,lw=.35,name='rivet',tb=.1)
def seam_(G,at,uv,out,bone,mat=BOOTL,tb=-.10,two=True):
    P=at(uv[:,0],uv[:,1]);o=nrm(out(P)*V(1,.2,1));G.tube(P+o*.7,1.2,mat,bone,rb=.9,up=o,m=7,lw=.5,name='seam',tb=tb,wr=.4);s=nrm(np.cross(np.gradient(P,axis=0),o))
    for sg in ((1,-1) if two else (1,)):
        for i in range(0,len(P)-1,2): G.tube(P[[i,i+1]]+s[[i,i+1]]*sg*3.+o[[i,i+1]]*.8,.55,HEMP,bone,m=5,lw=.12,name='stitch',tb=-.10,tint=0)
def patch(G,fn,out,bone,mat,tb=0.,lift=2.2):
    """a patch sewn on: fn(U,V) on the garment"""
    def f(U,V_): P=fn(U,V_);return P+nrm(out(P.reshape(-1,3)).reshape(P.shape)*V(1,.2,1))*lift
    Y,N=G.sheet(f,20,20,1.5,mat,bone,out=out,name='patch',lw=.9,tb=tb,uvs=(30,30),wr=.3)
    for i,k,di,dk in [(i,0,0,1) for i in range(1,19,3)]+[(i,19,0,-1) for i in range(2,19,3)]+[(0,i,1,0) for i in range(2,19,4)]+[(19,i,-1,0) for i in range(1,19,4)]: q=Y[k+2*dk,i+2*di];n=N[k,i];o=nrm(Y[k,i]-q);G.tube(np.array([q+n,Y[k,i]+n*1.3,Y[k,i]+o*3.4-n*.8]),.75,HEMP,bone,m=5,lw=.18,name='stitch',tint=0,tb=-.05)
def coat(G):
    cf=lambda a,h,o=0.:TR.pt(a,h,6+o+2.2*np.sin(h*.10+2.2*np.sin(a*2))*ss(445,370,h)+1.2*np.sin(a*5+h*.04));w=np.angle
    def fn(U,V_): a=.02+U*2*np.pi;h=502+(342-502)*V_;lap=np.angle(np.exp(1j*(a-.02)));return cf(a,h,1.8*ss(-.02,.02,lap)*ss(.5,.0,lap))
    nu,nv=180,64;wv=(.30*np.linspace(0,1,nv)[:,None]**3+.35*np.exp(-(np.abs(np.angle(np.exp(1j*np.linspace(0,2*np.pi,nu,endpoint=False))))/.05)**2)[None]+0*np.zeros((nv,nu))).ravel();G.sheet(fn,nu,nv,3.,BOOTL,'torso',out=TR.out,closed=True,name='jerkin',uvs=(330,190),lw=1.2,tb=-.02,wr=np.r_[wv,wv])
    st_=lambda U,V_:(lambda a:TR.pt(a,486+(21-8*np.exp(-(np.angle(np.exp(1j*a))/.6)**2)+13*ss(1.2,2.6,np.abs(np.angle(np.exp(1j*a)))))*V_,5.+(5+2.5*ss(1.2,2.6,np.abs(np.angle(np.exp(1j*a)))))*V_**1.5+.8*np.sin(a*4)*V_))(.10+(2*np.pi-.20)*U)
    def stand(U,V_): # it stands clear of his neck all round, or the neck came out through it when he bowed
        P=st_(U,V_);q=P.reshape(-1,3);c=TR.c(np.minimum(q[:,1],506.))*V(1,0,1)+q*V(0,1,0);v=q-c;l=np.linalg.norm(v,axis=1);R=np.nan_to_num(hug(G,('neck',),c,v/l[:,None],only=('neck',)),nan=0.).reshape(U.shape)
        from scipy.ndimage import gaussian_filter as gf2,maximum_filter as mf
        R=gf2(mf(R,(5,5)),2.,mode='nearest');return (c+v/l[:,None]*(l+np.clip(np.where(R.ravel()>1,R.ravel()+3.4+2.*V_.ravel()-l,0),0,8.)*ss(1.0,1.9,np.abs(np.angle(np.exp(1j*(.10+(2*np.pi-.20)*U.ravel()))))))[:,None]).reshape(P.shape)
    X,_=G.sheet(stand,100,16,3.,BOOTL,'torso',out=TR.out,name='stand',uvs=(160,22),lw=1.,tb=-.10,wr=.1);G.tube(X[-1],1.6,BOOTL,'torso',m=8,name='hem',lw=.6,tb=.04,wr=.6)
    for h in (459,427,409,391,373,357): A=TR.ax(np.array(.12),np.array(float(h)));G.ball(cf(np.array(.12),np.array(float(h)),3.6),(3.6,3.6,2.),BRASS,'torso',ax=A,nu=16,nv=9,lw=.6,name='button',tb=-.12)
    at=lambda u,v:cf(np.asarray(u,float),np.asarray(v,float),.4);seam_(G,at,np.stack([np.linspace(1.92,1.66,60),np.linspace(452,352,60)],1),TR.out,'torso');seam_(G,at,np.stack([np.linspace(1.9,3.3,60),np.linspace(470,462,60)],1),TR.out,'torso',two=False)
    pk=lambda t,a,z:vp(t,RV+16+z,a) # the frame's side toward his back
    for s in (1,-1): # the pack's straps: each buckled round its upright under the upper rail, over the shoulder, down the breast, under the arm and round the upright's foot
        a=(np.array([2.62,2.40,1.85,1.05,.74,.72,.90,1.35,1.95,2.45,2.75]) if s>0 else np.array([2.62,2.15,1.62,1.02,.80,.86,.92,1.35,1.95,2.45,2.75]))*s;h=np.array([470,490,502,500,480,452,416,389,378,374,372.]) if s>0 else np.array([470,490,499,482,449,430,412,388,378,374,372.]);t=np.linspace(0,1,90);a_,h_=smooth(a,t),smooth(h,t);c=TR.c(h_);D=nrm(TR.pt(a_,h_)-c);r=taut(np.nan_to_num(hug(G,('torso',),c,D,skip=('strap','button','stitch')),nan=30.),4,False);P=c+D*(r+2.2)[:,None];up=D+UP*.6*np.exp(-((h_-499)/14)**2)[:,None]
        u0,u1=pk(153,s*33,-1.),pk(27,s*33,-1.);P=np.vstack([spline(np.array([u0,lerp(u0,P[4],.5)+D[4]*2,P[4]]),10)[:-1],P[4:-4],spline(np.array([P[-4],lerp(P[-4],u1,.5)+D[-4]*2,u1]),10)[1:]]);up=np.vstack([np.repeat(up[4:5],9,0),up[4:-4],np.repeat(up[-4:-3],9,0)])
        from scipy.ndimage import gaussian_filter1d as gf
        P=gf(P,1.5,axis=0,mode='nearest');G.tube(P,8.5,LEATH,'torso',rb=2.,up=up,exp=5,m=14,name='strap',lw=.95,wr=.2);T=nrm(np.gradient(P,axis=0));u=nrm(up-(up*T).sum(1)[:,None]*T);x=np.cross(T,u)
        for z in (1,-1):
            for i in range(10,len(P)-10,2): G.tube(P[[i,i+1]]+x[[i,i+1]]*z*6.4+u[[i,i+1]]*2.,.55,HEMP,'torso',m=5,lw=.12,name='stitch',tb=-.08,tint=0)
        i=int(.43*len(P));buckle(G,P[i]+u[i]*2.4,np.stack([T[i],x[i],u[i]]),'torso',8.5,10.5);G.tube(np.array([P[i+6]+x[i+6]*10+u[i+6],P[i+6]+u[i+6]*3.4,P[i+6]-x[i+6]*10+u[i+6]]),2.8,LEATH,'torso',rb=1.2,up=u[i+6],exp=4,name='keeper',lw=.7)
        j=int(.66*len(P)) # mended where it wore through: a second piece laid over and sewn
        G.tube(P[j-5:j+6]+u[j-5:j+6]*2.,9.,DLEATH,'torso',rb=1.4,up=u[j-5:j+6],exp=6,m=12,name='mend',lw=.85,wr=.3,tb=.05)
        for z in (-5,5):
            for q in (-6,-2,2,6): G.tube(np.array([P[j+z]+x[j+z]*q+T[j+z]*np.sign(z)*2.2+u[j+z]*2.6,P[j+z]+x[j+z]*q-T[j+z]*np.sign(z)*2.+u[j+z]*3.8]),.8,HEMP,'torso',m=5,lw=.2,name='stitch',tint=0)
        for t0 in (150,): q=np.linspace(0,2*np.pi,41);cs=lambda w:np.sign(w)*np.abs(w)**.35;G.tube(vp(t0,RV+9,s*33)+np.outer(cs(np.cos(q))*10.8,F_)+np.outer(cs(np.sin(q))*9.6,R_),9.5,LEATH,'back',rb=1.8,up=np.outer(np.cos(q),F_)+np.outer(np.sin(q),R_),exp=5,m=12,name='loop',lw=.9,cap=False,wr=.2)
    a_=np.linspace(-.86,.86,44);h_=443-5*np.cos(a_*1.8);c=TR.c(h_);D=nrm(TR.pt(a_,h_)-c);P=c+D*(taut(hug(G,('torso',),c,D,skip=('buckle','stitch','button')),4,False)+1.4)[:,None];G.tube(P,6.,LEATH,'torso',rb=1.8,up=D,exp=5,m=14,name='strap',lw=.9);buckle(G,P[27]+D[27]*2,np.stack([nrm(P[28]-P[26]),UP,D[27]]),'torso',7,8)
    for i in (1,42): G.ball(P[i]+D[i]*2.,(2.6,2.6,1.6),BRASS,'torso',ax=TR.ax(np.array(a_[i]),np.array(h_[i])),nu=12,nv=8,lw=.5,name='rivet')
    for a_,h_,r_,k in ((1.5,420,22,.35),(1.0,395,18,.35),(2.0,365,20,.4),(.6,470,14,.4)): G.stain(TR.pt(np.array(a_),np.array(float(h_)),8.),r_,1.,k,2)
n_len=lambda a,b:float(np.linalg.norm(b-a))
def elbow_cup(G,s0,e,w,o,s):
    """a round cup of copper on the outside of the elbow, like a small bowl; two leather laces go from it right round the arm just below the joint and cross behind it"""
    cr=nrm(nrm(s0-e)+nrm(w-e));o_=o;po=nrm(o_*.62-cr*.78);x_=perp(nrm(w-e)-nrm(s0-e),po);y_=np.cross(po,x_);sk=('sleeve','sleeve joint');bs=('forearm_'+s,'upperarm_'+s)
    X_=worn(G,e,po,x_,y_,.88,.70,bs,COPPER,'forearm_'+s,lift=2.4,only=sk,belly=1.6,name='elbow',lw=1.05,tb=-.14,wr=.25);G.tube(np.vstack([X_[-1],X_[-1][:1]]),1.7,COPPER,'forearm_'+s,m=9,name='roll',lw=.6,cap=False,tb=-.02);cu=X_[0].mean(0);rc=17.;ry=.8
    for q in range(3,56,8): n_=nrm(X_[12,q]-e);G.ball(X_[12,q]+n_*.7,(1.7,1.7,1.1),BRASS,'forearm_'+s,ax=np.stack([perp(x_,n_),np.cross(n_,perp(x_,n_)),n_]),nu=10,nv=7,lw=.4,name='rivet')
    t=nrm(w-e);u1=perp(po,t);u2=np.cross(t,u1);u2=u2 if u2@cr>0 else -u2
    for k_ in (1,-1): # a lace: a ring round the forearm just below the joint, leaning; the two cross on the inside of the arm
        a=np.linspace(0,2*np.pi,72,endpoint=False);c=e+t*13.+np.outer(np.cos(a)*7.*k_,t);D=np.outer(np.cos(a),u1)+np.outer(np.sin(a),u2);r_=taut(np.nan_to_num(hug(G,('forearm_'+s,),c,D,80.,only=sk),nan=24.),3);Q=c+D*(r_+1.3+(1.6 if k_<0 else 0.)*np.exp(-((a-np.pi/2)/.5)**2))[:,None];Q=np.where((np.linalg.norm((Q-cu)@np.stack([x_,y_/ry]).T,axis=1)<rc-3)[:,None]&((Q-e)@po>0)[:,None],Q-po*4.,Q);G.tube(np.vstack([Q,Q[:1]]),2.9,LEATH,'forearm_'+s,rb=1.1,up=np.vstack([D,D[:1]]),exp=5,m=12,name='thong',lw=.75,cap=False,wr=.25)
def armhole(G,S,E):
    """the coat has no sleeves: the shirt's comes out of its armhole. The shirt's shoulder stays there on the trunk, the sleeve's upper end is a round about the same joint and thins out over it"""
    shoulder_in(G,S,33.,'torso',TWOOL,9807,name='shoulder sleeve',arm=[p for p in G.B.P if p['name'].startswith('sleeve') and p['W'][:,BONES.index('upperarm_n')].mean()>.5],way=(E-S)*V(1,1,0),loose=True,tint=.10,wr=0.,tb=-.16)
    q=np.linspace(0,2*np.pi,72,endpoint=False);u=np.outer(np.cos(q),f_c)+np.outer(np.sin(q),UP)
    for rh,k in ((34.5,0),(41.,1)):
        o=S+u*rh-r_c*60;R=hug(G,('torso',),o,np.repeat(r_c[None],72,0),only=('jerkin',),reach=140.);R=taut(np.where(np.isnan(R),np.nanmin(R),R),2);P=o+r_c*(R+(.8 if not k else .9))[:,None]
        if not k: G.tube(np.vstack([P,P[:1]]),2.7,BOOTL,'torso',rb=2.2,up=r_c,m=10,name='hem',lw=.75,tb=.04,wr=.5,cap=False)
        else: [G.tube(P[[i,i+1]],.6,HEMP,'torso',m=5,lw=.15,name='stitch',tb=-.08,tint=0) for i in range(0,71,2) if u[i,1]<.35]   # not under the brass: there they hung in the air when he bowed
def arms(G):
    sleeves(G);end_within(G,J['forearm_n'],J['hand_n'],'forearm_n',9807);end_within(G,J['forearm_f'],J['hand_f'],'forearm_f',9806,k=.12);arm_gear(G)
def sleeves(G):
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];S2,E2,W2=J['upperarm_f'],J['forearm_f'],J['hand_f'];b=nrm(S-E)+nrm(W-E);b2=nrm(S2-E2)+nrm(W2-E2);d=nrm(E-S);d2=nrm(E2-S2);over=24.
    # one sleeve from the round of the shoulder to the bracer's mouth, cut at the elbow only so that it can bend
    P=np.array([S-d*over-V(0,0,3),S+V(0,0,2),lerp(S,E,.35)+V(0,0,8),E,lerp(E,W,.60)]);l=np.linalg.norm(np.diff(P,axis=0),axis=1);LL=l.sum();el=float(l[:3].sum()/LL);q=np.linspace(0,LL,30);RR=np.where(q<over,32*np.sqrt(np.clip(1-(1-q/over)**2,.004,1)),np.interp(q,np.array([over,over+30,over+60,l[:3].sum(),l[:3].sum()+25,LL]),[32,33,30.5,25.,24.,21.]))
    sleeve(G,P,list(RR),('upperarm_n','forearm_n'),(el,),TWOOL,elbow=E,grp=9807,body=[lambda p:TR.sd(p)-7],joint=1.,knee=1.10,ease=1.06,slack=1.03,seed=5,nv=74,tb=-.04,ends=(1.,1.),lw=1.15,g=.42,steps=70,th=2.2,over=1,wear=.4,made=(('ring',.72,.88,1.2,2),('pull',.14,.55,V(-.2,.7,.6),3.4,.5),('pull',.16,.6,V(-.3,-.5,.7),2.8,.6)))
    sleeve(G,[S2-d2*4+r_c*6,E2,lerp(E2,W2,.60)],[30,31,29,26,24.5,23,21.5],('upperarm_f','forearm_f'),(.68,),TWOOL,elbow=E2,grp=9806,root=.98,round_=.42,joint=1.06,knee=1.08,ease=1.07,slack=1.06,seed=6,nv=60,tb=.0,lw=1.15,g=.42,steps=60,th=2.2,over=4,ends=(1.05,1.),wear=.4,made=(('bend',.68,b2,.9,3),('pull',.15,.60,V(-.3,-.6,.6),3.,-.5)))
def arm_gear(G):
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];S2,E2,W2=J['upperarm_f'],J['forearm_f'],J['hand_f']
    for s,s0,e,w,o,k in (('n',S,E,W,V(0,0,1),1),('f',S2,E2,W2,V(0,0,-1),-1)):
        t=nrm(w-e);q=lerp(e,w,.72 if s=='f' else .80);G.sdf(lambda p:sd_cap(p,q,w+t*1.5,14.5 if s=='f' else 13.,12.2),np.minimum(q,w)-20,np.maximum(q,w)+20,1.4,SKN,'forearm_f' if s=='f' else 'hand_n',name='arm',lw=1.,tint=.04,rnd=.5,grp=9700+BONES.index('hand_'+s)%2,wr=.10)   # the wrist, from under the bracer
        L=Limb(e,w,o,V(0,1,0),[24,21.5,16.5],[24,21.5,16.5]);X,_=plate(G,L,.44,.93,-np.pi*.995,np.pi*.995,2.2,'forearm_'+s,LEATH,th=3.,nu=60,nv=20,prof=lambda v:1.8*(v-.45)**2*4,roll0=1.8,roll1=1.8,name='bracer',lw=1.05,tb=-.12,wr=.3)
        # copper, wound close: a pipe on the casting arm, wire on the other; its ends are bent in under the leather's edge
        r,m,q0,q1=(3.3,5.,.535,.845) if s=='n' else (2.8,6.,.545,.85);u=np.linspace(0,1,220);a=u*m*2*np.pi+1.;f1=perp(o,t);f2=np.cross(t,f1);R=np.interp(q0+(q1-q0)*u,[.44,.93],[21.8,17.2])+2.4+r*.9-(r*2.6)*ss(.985,1.,u)-(r*2.6)*ss(.015,0.,u);G.tube(np.array([lerp(e,w,q0+(q1-q0)*x) for x in u])+(np.outer(np.cos(a),f1)+np.outer(np.sin(a),f2))*R[:,None],r,COPPER,'forearm_'+s,m=9,up=t,name='coil',lw=.7,tb=-.06 if s=='n' else .0)
        if s=='n': elbow_cup(G,s0,e,w,o,s)
        # a cup of brass over the shoulder, strapped to the harness; the arm turns under it, and two lames ride on the sleeve below and go with it
        S_=J['upperarm_'+s];u_=nrm(e-S_);po=nrm(UP*.95+r_c*k*.46+f_c*.06);bn='cap' if s=='n' else 'torso';X=dome(G,S_,po,u_,38.5,BRASS,bn,reach=(1.02,1.14,.86),flare=1.5,long=1.03,lw=1.05,tb=-.27,name='cop',wr=.25);G.tube(np.vstack([X[-1],X[-1][:1]]),1.7,BRASS,bn,m=8,name='roll',lw=.6,cap=False,tb=-.14);g=np.random.default_rng(3+k)
        for j in range(3,72,9): n=nrm(X[-3,j]-S_);G.ball(X[-3,j]+n*.9,(2.,2.,1.4),IRON,bn,ax=np.stack([perp(t,n),np.cross(n,perp(t,n)),n]),nu=11,nv=7,lw=.42,name='rivet')
        tp=[p for p in G.B.P if p['name']=='cop'][-1];inlay(G,tp,lambda p:np.linalg.norm((p-S_)@np.stack([u_,np.cross(u_,po)]).T-np.array([14.,6.]),axis=1)-7-4*np.sin(p[:,0]*.4)-3*np.sin(p[:,1]*.55+p[:,2]*.3),VERDI,sub=2,tb=-.22,name='patina',lift=.35)
        if s=='n':
            armhole(G,S_,e);LL_=Limb(S_,e,V(0,0,1.),V(1,0,0),[34.5,35.5,33.,29.5],[34.5,35.5,33.,29.5])
            for i,(t0,t1,of) in enumerate(((.24,.47,1.6),(.05,.31,4.6))): # the lower one first, the upper lies over it
                T_,Ph=np.meshgrid(np.linspace(t0,t1,14),np.linspace(-1.75,1.75,54),indexing='ij');T_=T_+np.linspace(0,1,14)[:,None]*.05*np.cos(Ph*.9)**2;c_=LL_.c(T_);D_=nrm(LL_.pt(T_,Ph,0.)-c_);R_=hug(G,('upperarm_n',),c_.reshape(-1,3),D_.reshape(-1,3),90.,only=('sleeve',)).reshape(T_.shape);R_=np.where(np.isnan(R_),np.nanmedian(R_),R_);from scipy.ndimage import gaussian_filter as gf2,maximum_filter as mf;R_=np.maximum(gf2(mf(R_,(7,9)),(3.,4.),mode='nearest'),R_);Y=c_+D_*(R_+of+1.4*np.sin(np.linspace(0,1,14)*np.pi)[:,None])[...,None]
                G.sheet(smoothgrid(Y,54,14),54,14,2.2,BRASS,'upperarm_n',out=lambda p:p-LL_.c(((p-LL_.a)@LL_.T)/LL_.L),name='lame',uvs=(120,26),lw=1.,tb=-.25+.03*i,wr=.25);G.tube(Y[-1],1.6,BRASS,'upperarm_n',m=8,name='roll',lw=.6,tb=-.10)
                for U_ in (3,13,26,40,50): n=nrm(Y[-3,U_]-LL_.c(np.array((t0+t1)/2)));G.ball(Y[-3,U_]+n*.8,(1.9,1.9,1.3),IRON,'upperarm_n',ax=np.stack([perp(t,n),np.cross(n,perp(t,n)),n]),nu=10,nv=7,lw=.4,name='rivet')
            a=np.linspace(1.30,.76,24);h_=np.linspace(493.,459.,24);c=TR.c(h_);D=nrm(TR.pt(a,h_)-c);R_=taut(np.nan_to_num(hug(G,('torso',),c,D,skip=('stitch','button','buckle','keeper')),nan=30.),2,False);P_=c+D*(R_+1.6)[:,None];G.tube(P_,5.2,LEATH,'cap',rb=1.5,up=D,exp=5,m=12,name='strap',lw=.8,wr=.2);q=np.gradient(P_,axis=0)[13];buckle(G,P_[13]+D[13]*1.4,np.stack([nrm(q),nrm(np.cross(D[13],q)),D[13]]),'cap',5.,6.);G.ball(P_[-2]+D[-2]*2.,(2.2,2.2,1.5),BRASS,'cap',ax=TR.ax(np.array(a[-2]),np.array(h_[-2])),nu=11,nv=7,lw=.45,name='rivet')   # to the pack's strap
    # the hose goes on from swivel to swivel: shoulder, elbow, coil
    swivel(G,S+V(0,0,37),'cap',10.);Z=V(0,0,1.);ez=float(np.nanmax(hug(G,('forearm_n',),E,V(0,0,1.)[None],80.,only=('sleeve','sleeve joint','elbow'))));Q=spline(np.array([S+Z*42,S+Z*45-UP*9+V(2,0,0),lerp(S,E,.5)+Z*44,E+Z*(ez+11)+UP*12,E+Z*(ez+8)]),40);G.tube(Q,4.4,DLEATH,'upperarm_n',m=14,name='hose',lw=.9,tb=.05)
    for i in range(6,36,3): G.ring(Q[i],nrm(Q[i+1]-Q[i-1]),4.7,4.7,.9,COPPER,'upperarm_n',n=18,m=6,name='wire',lw=.4)
    swivel(G,E+Z*(ez+2),'forearm_n',8.5);t=nrm(W-E);G.tube(spline(np.array([E+Z*(ez+8),E+Z*(ez+9)+t*9,lerp(E,W,.36)+Z*(ez+6),lerp(E,W,.545)+Z*24.5,lerp(E,W,.575)+Z*24]),18),3.4,COPPER,'forearm_n',m=12,name='pipe',lw=.85,tb=-.05)
    for t_,x,y_,r_,k in ((.72,4,4,9,.45),(.86,2,8,6,.40),(1.12,4,2,6,.18)): G.stain(lerp(E,W,t_)+V(x,y_,18),r_,.3,k,2)   # scorched where he casts
def hot_finger(G,q,H,mats,seed):
    """along the fingertip that lightning stained runs its near white heart (69), its blue-violet left standing on both sides"""
    for p,c,m in zip(q,list(H['chains'])+[H['thumb']],mats):
        if m!='lightning': continue
        (a,_),(b,R)=c[-2],c[-1];d=nrm(b-a);s=nrm(np.cross(d,V(0,0,1)));n=np.cross(s,d);n=n if n[2]>0 else -n;t=p['V']@d;t0,t1=t.min(),t.max()
        inlay(G,p,lambda v:np.maximum(np.abs((v-b)@s-.16*R*np.sin(v@d*1.1+seed))-.40*R*ss(t0+.3,t0+3.,v@d)*ss(t1-.2,t1-2.5,v@d),.1-(v-b)@n),69,tb=.25,name='heart',lift=.3)
def stained(G,H,n,mats,l,seed,fade=()):
    """the mark all four carry: only the last joint, dull, years old, some fingers nearly worn clean"""
    k=len(G.B.P);ink_tips(G,H,n,mats=mats,l=l,seed=seed,nails=False);q=[p for p in G.B.P[k:] if p['name']=='ink']
    for i,p in enumerate(q): p['tb']=p['tb']-.31-.05*np.sin(i*2.1+seed);p['wr']=p['wr']*0
    hot_finger(G,q,H,mats,seed)
    for p in G.B.P[n:k]:
        if p['name']=='nail': p['tb']=p['tb']-.22
def one_skin(G,n,bone):
    """fingers and palm of one group: between them only what lies apart in depth has a line (a hard line ran across the finger roots like a glove's seam)"""
    for p in G.B.P[n:]:
        if p['name']=='finger': p['grp']=9700+BONES.index(bone)%2
def hands(G):
    n=len(G.B.P);W=J['hand_n'];H=hand(G,W,nrm(V(.95,.22,-.14)),V(.10,-1,-.10),1,'hand_n',sc=1.06,mat=SKN,flex=((18,28,18),(24,34,22),(30,36,24),(34,36,26)),spread=(8,2,-5,-12),thumb=((40,24),16,18));one_skin(G,n,'hand_n');stained(G,H,n,('lightning','fire','void','frost','water'),(7.,8.,4.,7.5,5.),5);G.PALM=H['P'](0,30,-10)
    # the far palm under the book's foot: fingers up before it, thumb up behind it
    n=len(G.B.P);W=J['hand_f'];m=nrm(V(.62,.06,.78));m1=nrm(V(.80,-.02,.60));H=hand(G,W,m1,V(0,-1,0),-1,'hand_f',sc=1.06,mat=SKN,flex=((56,24,16),(64,34,20),(70,30,20),(78,36,24)),spread=(13,3,-7,-18),thumb=((78,58),6,6));stained(G,H,n,('water','toxin','fire','void','frost'),(6.,7.5,3.6,7.,5.),6)
    i,j=BONES.index('hand_f'),BONES.index('thumb_f')
    for p in G.B.P[n:]:
        c=p['V'].mean(0)
        if p['name']=='thumb' or (p['name'] in ('ink','nail','crease') and (c-W)@m1<22): p['W'][:,j]=p['W'][:,i];p['W'][:,i]=0
    b_=perp(V(0,-1,0),m);r_=np.cross(b_,m)*-1;book(G,lambda x,y,z:W+(r_*x+m*y+b_*z)*1.06,m)
def book(G,P,m,bone='book'):
    """a ledger of charges: two boards in dark leather, brass corners and a brass bar down the spine's edge, four raised bands, a strap with a hook, a gauge scale scratched on the front"""
    u=nrm(V(-.10,1,-.06));n=perp(m,u);a=np.cross(u,n);a=a if a[0]>0 else -a;n=np.cross(a,u);ax=np.stack([a,u,n]);wd,hg,th=70.,92.,25.;c=P(-2,23,-9)+u*hg/2;box=lambda q,h,rd=1.:(lambda p:sd_box(p,q,ax,h,rd));lo,hi=c-66,c+66
    for z in (1,-1): G.sdf(lambda p:box(c+n*z*(th/2-1.7),(wd/2,hg/2,1.9),1.2)(p)+.35*np.sin(p@u*.5+3)*.3,lo,hi,1.3,DLEATH,bone,name='board',lw=1.1,tb=.02,wr=-.1)
    G.sdf(box(c+a*1.5,(wd/2-4,hg/2-3.4,th/2-3.2),.6),lo,hi,1.3,RAW,bone,name='pages',lw=.8,tb=-.12)
    for x in np.linspace(-th/2+4.4,th/2-4.4,6):
        for y in (1,-1): G.tube(np.array([c+n*x+u*y*(hg/2-3.1)+a*q for q in np.linspace(-wd/2+8,wd/2-3,8)]),.42,RAW,bone,m=5,lw=.15,name='leaf',tb=-.35,tint=0)
    t=np.linspace(-np.pi/2,np.pi/2,18);G.sheet(lambda U,V_:c-a*(wd/2-3+6.5*np.cos((U-.5)*np.pi))[...,None]+n*((th/2)*np.sin((U-.5)*np.pi))[...,None]+u*((V_-.5)*hg)[...,None],18,24,1.6,DLEATH,bone,out=-a,name='spine',lw=1.1,tb=.02)
    for y in (-.34,-.12,.12,.34): G.tube(np.vstack([[c-a*(wd/2-10)-n*(th/2-4)+u*y*hg],[c-a*(wd/2-3+7.2*np.cos(q))+n*(th/2+.4)*np.sin(q)+u*y*hg for q in t],[c-a*(wd/2-10)+n*(th/2-4)+u*y*hg]]),1.7,DLEATH,bone,m=8,lw=.6,name='rib',tb=-.05)
    for x in (1,-1):
        for y in (1,-1):
            q=c+a*x*wd/2+u*y*hg/2+n*th/2;Pp=np.array([[0,0],[18,0],[15,5],[7,8],[5,15],[0,18]],float);flat(G,q+n*.6,np.stack([-a*x,-u*y,n*(1 if x*y>0 else -1)]),Pp,.9,BRASS,bone,name='corner',lw=.8,tb=-.14)
            for i,j in ((4,4),(12,2.6),(2.6,12)): G.ball(q-a*x*i-u*y*j+n*2.,(1.5,1.5,1.),IRON,bone,ax=ax,nu=10,nv=7,lw=.35,name='rivet')
    q=np.linspace(0,2*np.pi,61);cs=lambda w:np.sign(w)*np.abs(w)**.28;o=c+u*9;Q=o+np.outer(cs(np.cos(q))*(wd/2+4.),a)+np.outer(cs(np.sin(q))*(th/2+1.6),n);G.tube(Q,4.6,LEATH,bone,rb=1.3,up=nrm(Q-o),exp=5,m=12,name='strap',lw=.9,cap=False,wr=.2)
    G.sdf(lambda p:np.maximum(box(o+n*(th/2+3.)+a*13,(7.5,7.,1.6),1.)(p),-(np.linalg.norm(((p-o)@ax.T-np.array([15.,0,th/2+3.]))[:,:2],axis=1)-1.6)),lo,hi,.8,BRASS,bone,name='clasp',lw=.85,tb=-.10)
NAPE=([-180,-150,-90,-10,20,35,45,55,78],[90,40,33,33,37,38,41,47,90])   # how far behind the head's joint his nape and the cloth on it may reach, by the angle (0 straight back, 90 up): in the bow it is one slack line from the cap to the brass
def sweatcloth(G,H):
    """a knotted cloth against the sweat, wound twice round his bull neck, down over his collar: when he bows under the load there is cloth there and no plank of skin. It turns with the head, its foot goes down behind the collar"""
    b=TR.c(474.)+f_c*4;T=nrm(H.P(-12,-22,0)-b);fw=perp(f_c,T);rt=np.cross(T,fw);rt=rt if rt[2]>0 else -rt;L_=float(np.linalg.norm(H.P(-12,-22,0)-b));n,m=110,30;a=np.linspace(0,2*np.pi,n,endpoint=False);v=np.linspace(0,1,m);X=[]
    for q in v: k_=np.cos(a);lo=np.interp(k_,[-1,-.3,.5,1],[.10,.26,.34,.30]);hi=np.interp(k_,[-1,-.3,.3,1],[.54,.80,.92,.74]);t=L_*(lo+(hi-lo)*q+.02*np.sin(a*3+1));c=b+np.outer(t,T);D=np.outer(np.cos(a),fw)+np.outer(np.sin(a),rt);R=taut(np.nan_to_num(np.fmin(hug(G,('neck','torso','head'),c,D,80.,only=('neck','stand','face')),39.+3*ss(.2,-.6,np.cos(a))+9*(1-q)**2),nan=0.),3);w=q+.07*np.sin(a*2+1.)+.03*np.sin(a*5);R=np.maximum(R,np.minimum(X_R*.985,R+7.)) if X else R;X_R=R;X.append(c+D*(np.clip(R,24,54)+1.+(3.4*np.abs(np.sin(np.pi*4*w))**.7*(.12+.88*ss(-.15,.65,np.cos(a)))+1.2)*np.sqrt(np.clip(1-(2*q-1)**4,0,1)))[:,None])
    from scipy.ndimage import gaussian_filter as gf2
    X=np.array(X);X=np.stack([gf2(X[...,i],(.6,1.6),mode=('nearest','wrap')) for i in range(3)],-1);G.sheet(smoothgrid(X,n,m,True),n,m,2.,WOOL,'head',out=lambda p:p-b-np.outer((p-b)@T,T),closed=True,name='sash',uvs=(230,34),lw=1.,tb=-.02,wr=-.10,hatch=1.5708)
    q=G.B.P[-1];q['plain']=-1.;pv=J['head'];d=q['V']-pv;l=np.linalg.norm(d[:,:2],axis=1);an=np.degrees(np.arctan2(d[:,1],-d[:,0]));lim=np.interp(an,NAPE[0],NAPE[1]);k_=np.minimum(1.,lim/np.maximum(l,1e-6));q['V']=pv+d*np.c_[k_,k_,np.ones(len(k_))]   # behind and below a round about the head's joint: however far he bows, no corner of it stands up
    from trimesh.ray.ray_pyembree import RayMeshIntersector   # what of it lies behind the neck goes: its layer is drawn over the neck's
    import trimesh
    q=G.B.P[-1];nk=next(p for p in reversed(G.B.P) if p['name']=='neck');I=RayMeshIntersector(trimesh.Trimesh(nk['V'],nk['F'],process=False));z=q['V'][q['F']].mean(1);q['F']=q['F'][~I.intersects_any(z+V(0,0,.8),np.broadcast_to(V(0,0,1.),z.shape))]
    i=int(.115*n);k=X[int(m*.30),i];o=nrm(k-b-((k-b)@T)*T);e=nrm(np.cross(T,o));G.ball(k+o*3.5,(6.6,7.4,5.4),WOOL,'head',ax=np.stack([e,T,o]),name='knot',lw=.9,tb=-.14,wr=-.2);r=np.random.default_rng(2)
    for g,l,w in ((1,27,5.4),(-1,20,4.6)): P=spline(np.array([k+o*4,k+o*8+e*g*5-UP*3,k+o*8.5+e*g*8-UP*l*.55,k+o*7+e*g*9.5-UP*l]),14);G.tube(P,np.interp(np.linspace(0,1,14),[0,.25,1],[2.4,w*.8,w]),WOOL,'head',rb=1.3,up=o,exp=4,m=12,name='tail',lw=.85,tb=-.15,wr=-.3)
def nape(G):
    q=next(p for p in reversed(G.B.P) if p['name']=='neck');d=q['V']-J['head'];l=np.linalg.norm(d[:,:2],axis=1);an=np.degrees(np.arctan2(d[:,1],-d[:,0]));k=np.minimum(1.,(np.interp(an,NAPE[0],NAPE[1])-3.)/np.maximum(l,1e-6));q['V']=J['head']+d*np.c_[k,k,np.ones(len(k))]
def lips(H):
    """what the moustache leaves to be seen of the mouth is skin, no red notch"""
    p=next(q for q in reversed(H.G.B.P) if q['name']=='face');x,y,z=H.loc(p['V']).T;p['wr']=p['wr']-np.maximum(p['wr'],0)*np.exp(-((y+30)/8)**4-((x-36)/12)**4)
    # between the wing of the nose, the moustache and the cheek the skin lies even, turned as the cheek is, and a little lit: the fold there, its line and the moustache's shade together were an open red mouth
    m=(np.exp(-((y+27.5)/8.5)**4-((x-32)/9.5)**4)*(np.abs(z)>4))[:,None];n=nrm(V(.35,.05,0)+np.outer(np.sign(z),V(0,0,1)))@H.A;p['N']=nrm(p['N']*(1-.85*m)+n*.85*m);p['tb']=p['tb']+.04*m[:,0]
def head(G):
    H=Head(G,V(114,536,14),yaw=30,pitch=4,sc=.97,skin=SKN,age=.80,frown=.45,open=.78,nose=1.12,nose_w=1.45,hump=-.1,crook=.4,jaw=1.24,chin=.92,brow=1.05,cheek=1.08,hollow=.15,lips=1.05,mouth=.15,neck=1.42);H.meshed(1.15,beard=.42,neck=TR.c(474.)+f_c*4,r=25.);neck_apart(G,H,lambda q:q[:,1]+.30*q[:,0]+38-1.*np.maximum(-5-q[:,0],0),J['head'],TR.c(474.)+f_c*4,25.);nape(G);calm_face(H,60);H.eyes(look=(-5,1),iris=HBROWN);k_=len(G.B.P);H.lines(eyes=0.,mouth=0.);G.B.P[k_:]=[p for p in G.B.P[k_:] if H.loc(p['V'].mean(0))[1]>-15];[H.stroke([(27.5,y0,z*23.),(23,y1,z*26.3),(17.5,y2,z*28.4)],.55,-.05,off=.6) for z in (1,-1) for y0,y1,y2 in ((-1.,1.2,4.6),(-3.2,-4.6,-5.4))];lips(H);H.brows(HGREY,w=1.55,lift=.6,n=15);H.ears(tb=-.02)
    # a heavy grey moustache that hides the upper lip; the fringe of his hair below the cap
    r=np.random.default_rng(3)
    for z in (1,-1): # two wings that part under the nose, lie on the upper lip and come down past the mouth's corners; nothing of them stands out before the lip (it did, and was a tongue)
        for i in range(15 if z>0 else 7):
            v=i/14;q=spline(np.array([(44.5-1.2*v,-21.8-1.2*v,z*(.8+2.2*v)),(41.5-1.*v,-25.2-1.6*v,z*(6.2+1.2*v)),(36.8,-28.8-2.2*v,z*(12.2+.6*v)),(33.2,-34.5-2.6*v-1.5*r.random(),z*(15.4+2.2*v)),(31.2+1.6*v,-38.-3.*v-2.5*r.random(),z*(15.4+3.*v))]),14);H.lock(H.out(q,np.interp(np.linspace(0,1,14),[0,.3,.75,1],[.6,2.6+.8*v,2.9,1.5])*(1. if z>0 else .45),H.face,V(10,-28,0)),[.9,2.3,2.7,2.,.3],[.7,1.4,1.5,1.1,.3],HGREY,m=7,lw=.30,grp=940+(z>0),name='moustache',tb=.0+r.normal()*.07-.06*v,c=V(10,-28,0),tint=.10)
        for i in range(12): v=i/11;q=np.array([(-14-10*v,3-3*v,z*(31-3*v)),(-17-10*v,-7-2*v,z*(30-3*v)),(-19-9*v,-16-3*r.random(),z*(27-3*v))]);H.lock(H.out(spline(q,8),np.linspace(1.2,2.2,8)),[1.,1.5,1.2,.3],[.7,1,.8,.3],HGREY,m=6,lw=.28,grp=921,tb=-.10+r.normal()*.07,name='lock')   # the fringe below the cap
    # the skullcap: six gores of leather sewn together, a band round its foot
    ed=lambda p:(np.interp(p[...,0],[-60,-34,-16,-4,8,20,34,60],[-10,-4,3,11,15,18,21,22])-p[...,1])*.85;H.cap(DLEATH,ed,off=lambda p:3.0+.7*np.abs(np.sin(np.arctan2(p[...,2],p[...,0]+8)*3))**.5*1.2,h=1.5,name='skullcap',tb=.02,lw=1.05)
    for k in range(6):
        w=k*np.pi/3+.52;q=np.array([(-8+np.cos(w)*rr,yy,np.sin(w)*rr*.9) for rr,yy in ((2,60),(18,55),(32,42),(40,26),(42,12))]);Q=H.out(spline(q,40),4.3,H.skull);b=(np.interp(Q[:,0],[-60,-34,-16,-4,8,20,34,60],[-10,-4,3,11,15,18,21,22])<Q[:,1]-3);Q=Q[b]
        if len(Q)>6:
            Pw=H.C+(Q*H.sc)@H.A;G.tube(Pw,.9,DLEATH,'head',m=6,lw=.4,name='seam',tb=-.12);o=nrm((Q-V(-7,15,0))@H.A);x=nrm(np.cross(np.gradient(Pw,axis=0),o))
            for sg in (1,-1): [G.tube(Pw[[i,i+1]]+x[[i,i+1]]*sg*2.2+o[[i,i+1]]*.3,.45,HEMP,'head',m=5,lw=.1,name='stitch',tb=-.12,tint=0) for i in range(0,len(Pw)-1,2)]
    G.ball(H.P(*H.out(V(-8,60,0)[None],4.8,H.skull)[0]),(4.,2.6,4.),BRASS,'head',ax=np.stack([H.F,H.U,H.R]),name='button',lw=.6,tb=-.1)
    for z in (1,-1): # the loupes, pushed up: brass barrels with a milled ring, dark glass
        o=V(33,29,z*12.);d=nrm(V(.80,.62,z*.12));w=lambda q:H.P(*(o+d*q));G.tube(np.array([w(q) for q in (0,3,5,12,14,16)]),np.array([9.4,8.6,7.8,7.8,9.4,9.6])*H.sc,BRASS,'head',m=26,up=H.R,name='loupe',lw=.9,tb=-.10);G.ring(w(4),d@H.A,8.8*H.sc,8.8*H.sc,1.1,COPPER,'head',n=26,m=7,name='rim',lw=.5);G.ball(w(16),np.array([7.6,7.6,1.4])*H.sc,BLACK,'head',ax=np.stack([np.cross(H.R,d@H.A),H.R,d@H.A]),name='lens',lw=.5,tint=0,tb=.2)
    G.tube(np.array([H.P(37,31,-5),H.P(39,32.5,0),H.P(37,31,5)]),2.,BRASS,'head',m=8,name='bridge',lw=.55,tb=-.1)
    q=np.linspace(0,2*np.pi,70);Q=H.out(np.stack([40*np.cos(q)-7,24+9*np.cos(q),34*np.sin(q)],1),5.4,H.skull);U_=nrm((Q-V(-7,20,0))@H.A);Pw=H.C+(Q*H.sc)@H.A;G.tube(Pw,4.*H.sc,LEATH,'head',rb=1.5,up=U_,exp=4,m=12,name='loupe strap',lw=.8,cap=False,wr=.2);i=26;T=nrm(Pw[i+1]-Pw[i-1]);buckle(G,Pw[i]+U_[i]*1.6,np.stack([T,np.cross(U_[i],T),U_[i]]),'head',4.2,4.8)
    G.H=H
def hose(G):
    S=J['upperarm_n']+V(0,0,40);t=vp(234);Q=spline(np.array([t+F_*8,t+F_*20+A_*5+R_*4,t+F_*36-A_*2+R_*16,V(35,560,40),V(52,530,72),S+V(5,20,2),S+V(1,6,3)]),70);G.tube(Q,5.2,DLEATH,'hose',m=14,name='hose',lw=.95,tb=.05);G.tube(Q[:7],[7.,7.,6.4],BRASS,'hose',m=8,up=A_,name='union',lw=.8,tb=-.1);G.tube(Q[-7:-2],6.6,COPPER,'hose',m=16,name='ferrule',lw=.7)
    for i in range(9,62,3): d=nrm(Q[i+1]-Q[i-1]);G.ring(Q[i],d,5.5,5.5,1.0,COPPER,'hose',n=20,m=6,name='wire',lw=.4,tb=-.06)
    i=33;d=nrm(Q[i+4]-Q[i-4]);[G.ring(Q[i+k],nrm(Q[i+k+1]-Q[i+k-1]),6.3,6.3,1.3,HEMP,'hose',n=20,m=7,name='bind',lw=.45,tb=.04) for k in range(-3,5)]   # mended with waxed cord
WORN=('torso','skirt','coat_a','coat_b','pelvis')
def waist(G):
    B=belt(G,TR,lambda a:344-4*np.cos(a),8.5,WORN,skip=('strap','stitch','plate','rivet','button','patch','buckle'),lift=1.6,th=2.2,buck=.45,size=(10.5,12.),mat=DLEATH,tb=.04,mounts=(.95,1.9,2.2,2.5))
    front=lambda a,h,sk=('cord','loop'):(lambda c,n:c+n*(np.nanmax(hug(G,('skirt','coat_a','coat_b','pelvis'),c+UP*np.linspace(-20,14,7)[:,None]-n*30,np.repeat(n[None],7,0),skip=sk+('belt','stitch','mount')))-30))(TR.pt(np.array(a),np.array(330.),0.)*V(1,0,1)+UP*h,nrm(TR.ax(np.array(a),np.array(330.))[2]*V(1,0,1)))
    # a small copper flask in a net of its own coil, corked and wired: a charge for the road
    a=1.12;n=nrm(TR.ax(np.array(a),np.array(330.))[2]*V(1,0,1));e=np.cross(UP,n);c=front(a,292.)+n*15.;t=np.array([-22,-21,-15,-4,7,13,17,24,26]);r=np.array([3,9,14.6,16.5,13.5,8.6,6.2,6.,7.4]);y=np.linspace(-22,26,40);G.tube(np.array([c+UP*z for z in y]),np.interp(y,t,r),COPPER,'flask',m=30,up=n,name='flask',lw=1.,tb=-.14)
    G.tube(np.array([c+UP*24,c+UP*31]),[5.,5.8],OAK,'flask',m=14,name='cork',lw=.7,tb=.05);u=np.linspace(0,1,150);w=u*5*2*np.pi;z=-16+30*u;R=np.interp(z,t,r)+1.3;G.tube(c+np.outer(np.cos(w)*R,n)+np.outer(np.sin(w)*R,e)+np.outer(z,UP),1.35,BRASS,'flask',m=7,name='coil',lw=.45,tb=-.08)
    ring=c+UP*21;G.ring(ring,UP,7.4,7.4,1.5,IRON,'flask',n=26,m=8,name='ring',lw=.55);b=ring*V(1,0,1)+UP*330;R=b+n*(np.nanmax(hug(G,('pelvis',),b+UP*np.linspace(2,14,7)[:,None]-n*30,np.repeat(n[None],7,0),only=('belt',)))-30+3.2);G.ring(R,n,5.6,5.6,1.5,IRON,'flask',n=26,m=8,name='ring',lw=.55)
    for g in (1,-1): G.tube(spline(np.array([ring+e*g*8.2-UP*2+n*1.,ring+e*g*8.4+UP*6+n*1.8,lerp(ring,R,.62)+e*g*5.+n*2.6,R-UP*4.6+e*g*1.6+n*1.6,R-UP*5.4-n*1.]),16),2.5,LEATH,'flask',rb=1.1,up=n,exp=4,m=10,name='loop',lw=.7,wr=.2);G.ball(ring+e*g*8.3-UP*1+n*2.4,(1.8,1.8,1.2),BRASS,'flask',ax=np.stack([e,UP,n]),nu=10,nv=7,lw=.4,name='rivet')
    over(G,b*V(1,0,1)+UP*342,n,[R+UP*4.4-n*1.6,R+UP*5.8+n*1.2,R+UP*12+n*1.],4.2,'pelvis',mat=LEATH,name='loop',lw=.75,plumb=False);G.PIV['flask']=R+UP*4
    # behind it the hammer he shuts rivets with: its head lies across a loop of leather, the shaft hangs down through it
    a=1.62;n=nrm(TR.ax(np.array(a),np.array(330.))[2]*V(1,0,1));e=np.cross(UP,n);c=front(a,292.)+n*6.;f=lambda x,y,z=0.:c+e*x+UP*y+n*z;G.tube(np.array([f(.8*np.sin(y_*.05),y_) for y_ in np.linspace(-52,26,18)]),np.interp(np.linspace(0,1,18),[0,.08,.3,.7,1],[3.4,4.6,4.1,3.1,3.2]),OAK,'key',rb=3.,up=n,m=14,name='shaft',lw=.9,tb=.05)
    G.sdf(lambda p:(lambda q:np.minimum(smin(sd_box(p,f(0,23),np.stack([e,UP,n]),(8.5,5.6,5.6),1.2),sd_cap(p,f(7,23),f(20,23),5.0,5.8),1.5),np.maximum(sd_cap(p,f(-7,23),f(-23,21.5),5.4,1.6),np.abs(q[:,2])-5.)))((p-c)@np.stack([e,UP,n]).T),f(0,23)-32,f(0,23)+32,.9,IRON,'key',name='hammer',lw=.95,tb=.04);G.tube(np.array([f(18,23),f(21.5,23)]),6.6,IRON,'key',m=20,name='hammer',lw=.6,tb=.08)
    for x in (-5.5,5.5): G.tube(spline(np.array([f(x,52,-1.),f(x*1.1,38,4.5),f(x*1.05,24,7.6),f(x*.9,14,6.6),f(x*.4,10.5,5.)]),16),2.4,LEATH,'key',rb=1.1,up=n,exp=4,m=10,name='loop',lw=.7,wr=.2)
    G.tube(np.array([f(-6.5,10.5,4.8),f(0,9.6,5.6),f(6.5,10.5,4.8)]),2.6,LEATH,'key',rb=1.1,up=n,exp=4,name='loop',lw=.7,wr=.2);q=f(0,46);over(G,q*V(1,0,1)+UP*342,n,[f(0,34,2.),f(0,42,4.),f(0,49,3.4)],8.6,'pelvis',mat=LEATH,name='loop',lw=.85,plumb=False);G.PIV['key']=c*V(1,0,1)+UP*338
def make(name='accumulator'):
    J.update({k:v.copy() for k,v in J0.items()});G=Fig(BONES,32);G.PIV={};T=time.time()
    vessel(G);legs(G);skirts(G);head(G);coat(G);sweatcloth(G,G.H);waist(G);arms(G);hose(G);hands(G)
    for p in G.B.P:
        if p['mat'] in (SKN,*INKS.values()): p['plain']=1.
        elif p['name'] in ('sleeve','sleeve joint','shoulder sleeve'): p['plain']=-1.
    M=G.B.pack();shadeless(G,M);unshaded(M,('key','flask','coat_a','coat_b','skirt_n','skirt_f'));M['nc']=M['nc']|np.isin(M['obj'],[i for i,q in enumerate(M['name']) if q=='moustache']);M['SOFT']=G.soft;M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()};limb_light(G,M,flat=True);M['PIV']={'sign':G.PALM+UP*32,**G.PIV};M['BOX']=(-200,280,-20,670);print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
RIGS={'accumulator':dict(unseen=dict(calm=True,ways=('upperarm_f','forearm_f')),key='elementalist__accumulator',courses=True,seams=True,hair=0.,tidy=220.,mend=('sleeve','skirt'),feather=6.,soft_at=[('upperarm_n','torso','upperarm_n',22.),('shin_n','foot_n','foot_n',10.),('shin_f','foot_f','foot_f',10.)],spare={('upperarm_n','torso'):50.,('forearm_n','upperarm_n'):34.,('forearm_f','upperarm_f'):40.},soft=dict(upperarm_n=0.,forearm_n=24.,upperarm_f=0.,forearm_f=16.),plain=('neck','head'),one=('neck','head'),crook=dict(forearm_n=7.,forearm_f=26.),floor=dict(head=(('sash',),(900.,899.),.55,.0),torso=(('shoulder sleeve',),(900.,899.),.50,.0),upperarm_n=(('sleeve','sleeve joint'),(900.,899.),.55,.02),neck=(('neck','sash'),(900.,899.),.80,.0),coat_b=(('coat panel','plate'),(900.,899.),.62,.13),skirt=(('coat panel','plate','skirt','hem'),(900.,899.),.55,.09),skirt_n=(('skirt leg','hem leg'),(900.,899.),.55,.09),skirt_f=(('coat panel','plate','skirt','hem'),(900.,899.),.55,.09),forearm_f=(('sleeve','sleeve joint'),(900.,899.),.60,.0),upperarm_f=(('sleeve','sleeve joint'),(900.,899.),.62,.03)),loose=dict(skirt_n=('thigh_n','cloth',dict(g=.2,max=4.,i=.15,z=.6)),skirt_f=('thigh_f','cloth',dict(g=.10,max=40.,i=.03,z=.6)),coat_a=('skirt','cloth',dict(g=.75,max=13.,i=.5)),coat_b=('skirt','cloth',dict(g=.75,max=11.,i=.45)),flask=('pelvis','weight'),key=('pelvis','chain',dict(max=22.))),whole=('13_head','09_skirt_f','08_skirt_n','09_skirt','09_skirt_b','09_skirt_a','12_flask','12_key','00_back','01_upperarm_f','14_forearm_f','18_forearm_n','14_thumb_f','15_book','16_hand_f'),rigbone=dict(hose='back',thumb_f='hand_f',cap='torso',seat='pelvis',neck='head'),group=dict(neck='body',skirt='body',cap='body',seat='body',hose='body',thumb_f='far',book='far',upperarm_f='far up'),free={'far leg':1.,'near leg':1.,'far':.35,'far up':.35},moves={'near leg':(['near leg'],['thigh_n','shin_n']),'far leg':(['far leg'],['thigh_f','shin_f']),'far':(['far'],['upperarm_f','forearm_f']),'far up':(['far up'],['upperarm_f','forearm_f'])},
  order=[('00_back','back'),('01_pelvis','seat'),('02_foot_f','foot_f'),('04_thigh_f','thigh_f'),('05_shin_f','shin_f'),('01_upperarm_f','upperarm_f'),('14_forearm_f','forearm_f'),('14_thumb_f','thumb_f'),('15_book','book'),('16_hand_f','hand_f'),('03_foot_n','foot_n'),('07_thigh_n','thigh_n'),('08_shin_n','shin_n'),('08_skirt_n','skirt_n'),('09_skirt','skirt'),('09_skirt_f','skirt_f'),('09_skirt_b','coat_b'),('09_skirt_a','coat_a'),('10_neck','neck'),('11_torso','torso'),('12_pelvis','pelvis'),('12_key','key'),('12_flask','flask'),('13_head','head'),('17_upperarm_n','upperarm_n'),('19_torso','cap'),('23_hand_n','hand_n'),('18_forearm_n','forearm_n'),('20_hose','hose')])}
if __name__=='__main__': run(make,sys.argv)
