"""The Ironwarden: the Bulwark who held the northern gate. python3 ironwarden.py ironwarden [px]     (OUT=<dir> in the same command)

Who: a warden of a gate in the snow, who stood there until the frost had him too, and stands still. He plays frost and block: he does not go to you.
What is on him and what it is in truth:
- a tall conical helm of the Baltic and Rus' kind, about 1300: plates riveted under straps, a deep brow band, a bar for the nose; an iron rim below the sight,
  and from it a curtain of mail over the whole face down to the breast. The beard comes out under it and is frozen.
- a cuirass of iron lamellae laced with thongs, over a coat of hide edged with fur; the base's mail and belt.
- a wolf's hide with the hair out, from the shoulders to the calf, a ruff of it at the neck, held by a chain between two iron bars.
- fur round the shins, hair down, bound crosswise with thongs; plates on thigh, knee and foot like the others of the garrison.
- the gate's own wicket: a door with a round top, its rim shod with iron, its hinges frozen.
- rime. The wind comes from the front (+x): needles grow into it on that side only, a little snow lies on ledges, icicles hang plumb.
What was wrong in the drawing: fur in flakes like camouflage, a helm like a tent, beads of cotton for frost."""
from rough import *
from bulwark import *
import bulwark as BW
from people import hang,settle,parted,places
from studio import run
FIG='ironwarden'
ORDER=[('00_cloak','pelt_tail'),('00_pelt','pelt'),('01_upperarm_f','forearm_f'),('01_shoulder_f','upperarm_f'),('04_foot_f','foot_f'),('02_thigh_f','thigh_f'),('03_shin_f','shin_f'),('07_foot_n','foot_n'),('05_thigh_n','thigh_n'),('06_shin_n','shin_n'),('08_torso','torso'),('09_pelvis','pelvis'),('09_skirt_b','skirt_b'),('09_skirt_f','skirt_f'),('09_skirt_n','skirt_n'),('09_tongue','tongue'),('09_belt','pelvis'),('09_badge','badge'),('09_pouch','pouch'),('11_head','head'),('11_ruff_f','ruff_f'),('12_door','door'),('12_rag','rag'),('13_upperarm_n','upperarm_n'),('13_mantle','mantle'),('14_torso','collar'),('15_forearm_n','forearm_n'),('16_mace','mace'),('16_wrist','wrist'),('17_hand_n','hand_n')]
NEW=('00_pelt','09_skirt_b','09_skirt_f','09_skirt_n','09_tongue','09_belt','09_badge','09_pouch','11_ruff_f','12_rag','13_mantle','16_wrist');_BL=('belt','mount','buckle')
_SK=dict(g=.35,z=.5,max=7.,i=.5,f=2.2)   # heavy: mail over a hide
RIGS={FIG:dict(unseen=dict(calm=True,by={'torso':('mantle','ruff_f','collar','pelt','head')}),floor=dict(pelt=(('cloak fur',),(352.,322.),.85,.08)),plain=('pelvis','skirt_b','skirt_f','skirt_n'),free={'far leg':.6},key='bulwark__ironwarden',order=ORDER,new=NEW,z=places(ORDER,NEW),whole=('15_forearm_n','17_hand_n','09_skirt_b','09_skirt_f','09_skirt_n','09_tongue','09_badge','09_pouch','12_rag','16_wrist','00_cloak'),rigbone=dict(collar='torso',ruff_f='torso',mantle='torso'),group=dict(collar='body',mantle='body',ruff_f='body',rag='door',wrist='arm'),pick={'09_belt':_BL},leave={'09_pelvis':_BL},
 loose=dict(pelt=('torso','cloth',dict(g=.4,z=.5,max=9.,i=.5,f=1.8)),pelt_tail=('pelt','cloth',dict(g=.55,z=.42,max=20.)),skirt_b=('pelvis','cloth',_SK),skirt_f=('pelvis','cloth',_SK),skirt_n=('pelvis','cloth',_SK),tongue=('pelvis','stiff',dict(max=12.)),badge=('pelvis','weight',dict(max=24.)),pouch=('pelvis','weight',dict(g=.7,max=12.,i=.45)),wrist=('mace','strand',dict(g=.8,max=60.)),rag=('door','cloth',dict(g=.6,max=24.))))}
GREY,TAWNY,HIDEL=33,32,29
WIND=nrm(V(1.,.16,.30))
# ---- the head
HC=V(52,596,14);HY=22.;HP=np.radians(-3);FH=fwd(HY)*np.cos(HP)+UP*np.sin(HP);RH=rgt(HY);UH=np.cross(RH,FH);UH=UH if UH[1]>0 else -UH
hout=lambda P:P-HC-UH*((P-HC)@UH)[:,None]
from scipy.interpolate import PchipInterpolator as PI
_rk=PI([-90,-20,0,22,48,76,100,118,130,137],[.98,1.,1.,.97,.83,.60,.375,.20,.115,.07])
def sh(a,h,o=0.):
    a,h=np.broadcast_arrays(np.asarray(a,float),np.asarray(h,float));k=_rk(h);return HC+FH*(np.cos(a)*(54*k+o))[...,None]+RH*(np.sin(a)*(49*k+o))[...,None]+UH*np.where(h>20,20+(h-20)*.80,h)[...,None]
axs=lambda a,h:(lambda n:np.stack([np.cross(UH,n),UH,n]))(nrm(hout(sh(np.array([a]),np.array([h])))[0]))
def helm(G):
    A=lambda U:(U*2-1)*np.pi;seams=np.array([.42,.42+np.pi/2,.42+np.pi,.42-np.pi/2])
    dent=lambda a,h:-5*np.exp(-np.abs((a-1.55+.012*(h-46))/.17)**1.5-((h-46)/20)**2)-4.5*np.exp(-((a-2.5)/.3)**2-((h-40)/12)**2)
    def shell(U,V_): a=A(U);h=6+131*V_;q=np.abs((a-.42+np.pi/4)%(np.pi/2)-np.pi/4);return sh(a,h,dent(a,h)+2.2*np.sin(np.clip(q/(np.pi/4),0,1)*np.pi/2)**.8*ss(0,20,h)*ss(137,100,h))
    G.sheet(shell,220,70,3.2,STEEL,'head',out=hout,closed=True,name='cone',uvs=(300,150),lw=1.3)
    for s in seams: # a strap over each join, broad at the foot, riveted
        h=np.linspace(12,128,40);P=sh(np.full(40,s),h,2.2);G.tube(P,np.interp(h,[12,40,128],[8.5,6.,2.6]),STEEL,'head',rb=1.9,up=hout(P)+UH*30,exp=5,m=14,name='strap',lw=.95,tb=-.10)
        for q in (24,44,64,84,103): G.ball(sh(np.array(s),np.array(float(q)),4.2),(2.7,2.7,2.),STEEL,'head',ax=axs(s,q),lw=.55,name='rivet',tb=.08)
    # the finial: a socket and a stub of spike
    G.tube(np.array([HC+UH*(20+(h-20)*.80) for h in (122,128,134,138,142,152,160)]),[8.4,7.6,6.4,8.2,5.4,3.6,.8],IRON,'head',m=16,name='finial',lw=1.05,tb=.06)
    # the brow band
    G.sheet(lambda U,V_:sh(A(U),-5+22*V_,3.6+1.*np.sin(V_*np.pi)),130,8,3.,IRON,'head',out=hout,closed=True,name='brow band',uvs=(330,22),lw=1.15,tb=.03)
    for h in (-4.4,16.6): P=sh(np.linspace(0,2*np.pi,110),np.full(110,h),4.2);G.tube(P,1.8,IRON,'head',m=7,name='roll',lw=.6,tb=.10)
    for a in np.linspace(0,2*np.pi,16,endpoint=False): G.ball(sh(np.array(a),np.array(6.),5.2),(2.9,2.9,2.1),STEEL,'head',ax=axs(a,6.),lw=.55,name='rivet',tb=.08)
    # the sight: dark, the rim under it, the bar of the nose from band to rim and on to the lip
    G.sheet(lambda U,V_:sh(A(U),-90+100*V_,-5.+4.6*np.exp(-((-90+100*V_+11)/9)**4)),80,40,1,BLACK,'head',out=hout,closed=True,name='dark',lw=0,tint=0)
    a=np.r_[np.linspace(-1.5,1.5,70)];rm=-18.5-1.5*np.cos(a*2)+9*ss(1.12,1.5,np.abs(a));P=sh(a,rm,3.2);G.tube(P,4.2,IRON,'head',rb=2.4,up=hout(P),exp=4,m=12,name='rim',lw=1.05,tb=.08)
    for s in (-1,1): G.ball(sh(np.array(s*1.44),np.array(-6.),6.),(4.,4.4,2.8),STEEL,'head',ax=axs(s*1.44,-6.),lw=.8,name='rivet',tb=.05)
    h=np.linspace(14,-38,30);P=sh(np.zeros(30),h,5.6+3.4*np.clip((8-h)/40,0,1));G.tube(P,np.interp(h,[-38,-32,-14,14],[2.,7.2,5.2,6.4]),STEEL,'head',rb=2.4,up=np.tile(FH,(30,1)),exp=4,m=12,name='nasal',lw=1.05,tb=.06)
    for q in (9.,-1.): G.ball(sh(np.array(0.),np.array(q),8.8),(2.4,2.4,1.8),STEEL,'head',ax=axs(0,q),lw=.5,name='rivet',tb=.1)
    G.ball(sh(np.array(.60),np.array(-11.),-1.5),(4.4,2.7,2.),GLOW,'head',ax=axs(.6,-11.),lw=0,name='eye',tint=0)
def curtain(G):
    """hung from the rim before the face and from the band behind; it lies on the beard and on the shoulders"""
    ph=2*np.pi;r=np.random.default_rng(8);hm=r.uniform(-1,1,40)
    def fn(U,V_):
        a=U*ph;c=np.cos((a+np.pi)%ph-np.pi);a_=np.abs((a+np.pi)%ph-np.pi);top=np.where(a_<1.5,-20-1.5*np.cos(a_*2)+9*ss(1.12,1.5,a_),-6.);bot=-88+15*np.exp(-(a_/.95)**2)+1.8*np.interp(U,np.linspace(0,1,40),hm)
        h=top+(bot-top)*V_;f=ss(.25,1,V_);o=1.2+3*np.sin(np.pi*np.clip(V_*1.1,0,1))*(a_<1.3)+f*(6+9*(1-ss(0,1.7,a_)))+f*(3.4*np.sin(a*7+.5+V_)+1.8*np.sin(a*12));return sh(a,np.maximum(h,-88),o)+UH*np.minimum(h+88,0)[...,None]
    X,_=G.sheet(fn,260,60,3,MAIL,'head',out=hout,closed=True,name='curtain',uvs=(400,84),lw=1.2,tb=.06)
    a=np.linspace(0,ph,220);return fn
def beard(G):
    """a man's beard, paler than the pelt and of the same hand: full under the mail, its clumps falling to a blunt point on the breast"""
    r=np.random.default_rng(14);n=70;a=np.clip(r.normal(size=n)*.46+.34,-.55,1.35);lay=r.random(n);root=sh(a,-62-14*lay,3+12*lay);nn=nrm(FH*np.cos(a)[:,None]+RH*np.sin(a)[:,None]+UP*.25);d=nrm(-UP+nn*.42-(RH*(a-.38)[:,None]+0)*.34+RH*(.16*np.sin(a*5+1))[:,None]);L=(62-26*np.abs(a-.38)**1.3)*(.72+.34*r.random(n))
    clumps(G,root,d,nn,L,10.5,'head',mat=GREY,tb=.09+.05*lay,parts=3,by=lay,curl=.15,lift=.13,seed=5,name='beard',grp=9002,droop=.10)
# ---- the body
def lamellar(G):
    """rows of plates, each row hung over the next, laced through"""
    r=np.random.default_rng(6);rows=[504,473,442,411,380]
    G.sheet(lambda U,V_:trunk(U*2*np.pi,520-236*V_,4.-9*ss(365,350,520-236*V_)-16*np.exp(-((U*2*np.pi-1.5)/.66)**2)),90,30,2.5,HIDEL,'torso',out=OUT,closed=True,name='jack',uvs=(540,160),tb=-.1)
    for i,h in enumerate(rows):
        n=23;q=(i%2)*.5
        for j in range(n):
            a=(j+q)/n*2*np.pi
            if 2.6<a<4.4: continue
            o=17.-(8. if i==0 else 0.)-1.2*max(i-3,0)*2+(j%2)*.9-20.*np.exp(-((a-1.5)/.66)**2);c=trunk(np.array(a),np.array(h+17.),o+2.8);R=tn(np.array(a),np.array(float(h)));w=np.linalg.norm(trunk(np.array(a+.5/n*6.283),np.array(float(h)),o)-trunk(np.array(a-.5/n*6.283),np.array(float(h)),o))*1.02;z=nrm(R[2]+UP*.13);y=perp(UP,z);x=np.cross(y,z)
            def lam(U,V_): q=(U-.5)*2;V_=V_*1.14;e=1-.30*np.clip((np.abs(q)-.35)/.65,0,1)**2*ss(.72,1.,V_);return c+x*(q*w*.5*(1-.10*ss(.80,1.,V_)))[...,None]-y*(35*V_*e)[...,None]+z*(1.6+1.9*np.cos(q*1.35)+2.2*V_**2)[...,None]
            G.sheet(lam,7,9,1.8,STEEL,'torso',out=z,name='lamella',uvs=(w,34),lw=.85,tint=.06,tb=.26-.16*(i==4))
            for s in (-1,1): p=c-y*12+x*s*w*.22+z*3.6;G.tube(np.array([p+y*4-z*.8,p+z*.8,p-y*4-z*.8]),1.45,LEATH,'torso',m=6,up=z,name='lace',lw=.45,tb=.12)
def belt(G):
    a=np.linspace(0,2*np.pi,160);h=347.-9*np.cos(a-.55)+4;P=trunk(a,h-3,10.);I=caster(G,('pelvis','torso'),skip=('lace','pouch','flap','tab','stud','loop','badge','cord','tongue','chape','buckle'));X=lie(I,P,OUT(P),2.6,back=60,sm=8,closed=True);G.tube(X,8.2,LEATH,'pelvis',rb=2.4,up=OUT(P)+UP*0,exp=3.2,m=16,name='belt',lw=1.05,cap=False,tb=np.repeat(.03-.20*ss(.2,-.6,np.r_[nrm(OUT(P))[:,2]]),16))
    for i in (12,46,54,62,70,78): d=OUT(P)[i];n=nrm(d);G.ball(X[i]+n*2.6,(3.4,3.4,2.),BRASS,'pelvis',ax=np.stack([np.cross(UP,n),UP,n]),lw=.6,name='mount')
def coat(G):
    """hide with the hair in, a hand of it turned out at the hem"""
    r=np.random.default_rng(16);hem=lambda a:221-7*np.cos(a-2.6)+5*np.sin(a*3+1)+50*np.exp(-((a-1.25)/.46)**2)
    def cf(U,V_): a=U*2*np.pi;h=352+(hem(a)-352)*V_;q=ss(268,215,h);return trunk(a,h,-6+4*q+(4*np.sin(a*6+.4)+2.5*np.sin(a*13))*q)
    G.sheet(cf,240,44,3.,HIDEL,'pelvis',out=OUT,closed=True,name='coat',uvs=(560,140),lw=1.15,tb=.05)
    fur(G,cf,66,4,37,9.,'pelvis',OUT,mat=GREY,tb=-.06,seed=3,v=(.74,.97),parts=3,by=None,curl=.12,lift=.045,droop=.30,down=1.6,name='hem',var=.30,tooth=.5)
    return cf
def cloak(G):
    """the wolf: from the shoulders to the calf, the wind drawing it back. Hide inside, hair outside, grizzled above, tawny below"""
    r=np.random.default_rng(9);cut=np.interp(np.linspace(0,1,200),np.linspace(0,1,15),r.uniform(0,1,15))
    def cl(U,V_,lift=0.):
        a0=1.72+2.85*U;hm=213+150*ss(.33,.60,U)+16*np.interp(U,np.linspace(0,1,200),cut)+120*np.clip(.22-U,0,1)**1.1;h=548+(hm-548)*V_;t=np.clip((548-h)/440,0,1);a=a0+(2.38-a0)*.50*ss(.45,1.02,t)*(U<2);hh=np.maximum(h,300);o=16+8*ss(0,.12,t)+30*t+(3+9*t)*np.sin(a*5.2+.8+t*.8)+3*np.sin(a*11+2)*t
        P=trunk(a,hh,o+lift);P[...,1]=h;P[...,0]-=64*t**1.7*(1+.12*np.sin(a*3+t*3));P[...,2]+=-10*t;return P
    G.sheet(cl,120,60,3.4,GREY,'pelt',out=lambda P:(P-V(10,0,0)+V(64,0,0)*np.clip((548-P[:,1:2])/440,0,1)**1.7)*V(1,0,1),name='cloak',uvs=(330,440),lw=1.2,tb=-.22)
    o=lambda P:(P-V(10,0,0)+V(64,0,0)*np.clip((548-P[:,1:2])/440,0,1)**1.7)*V(1,0,1)
    mt=lambda u,v,g:np.where(v+g.normal(size=len(v))*.17+.06*np.sin(u*15)<.60,GREY,TAWNY)
    fur(G,cl,27,19,lambda u,v:76-6*v,lambda u,v:14.5-4.5*v**2,'pelt',o,mat=mt,tb=lambda u,v:-.07-.05*np.sin(u*17+v*3)+.05*(v>.6)-.10*ss(.75,1.,v),seed=11,parts=3,by=None,curl=.11,lift=.10,down=.05,name='cloak fur',var=.24,jit=.42)
    return cl
def ruff(G):
    """the shoulders of the hide, doubled over: long hair, and the clasp before it. It lies on the hide of the near arm, and is drawn after it"""
    I=caster(G,('torso','upperarm_n','mantle'),skip=('mantle',))
    def rf(U,V_):
        a=.62+(2*np.pi-1.35)*U;t=V_;h=554-14*np.cos(a)-(40+10*np.sin(a)**2)*t**1.3;P=trunk(a,np.minimum(h,552.),2+30*np.sin(np.clip(t*1.15+.12,0,1)*np.pi/2)+2*np.sin(a*7))+UP*np.maximum(h-552,0)[...,None]
        d=nrm(OUT(P)*np.array([1.,1,1])+UP*60.);sh_=P.shape;Q=lie(I,P.reshape(-1,3),d.reshape(-1,3),7.,back=110,sm=0).reshape(sh_);g=((Q-P)*d).sum(-1);return P+d*(np.clip(g,0,46)*(.12+.88*ss(.05,.60,V_)))[...,None]
    G.sheet(lambda U,V_:rf(.055+.89*U,V_*(.62-.30*np.exp(-(U/.05)**2)-.30*np.exp(-((1-U)/.05)**2))),110,14,3,GREY,'collar',out=lambda P:P-V(20,480,0),name='ruff hide',uvs=(400,60),lw=1.,tb=-.1)
    fur(G,rf,46,6,lambda u,v:46-16*ss(.62,.72,u)-20*ss(.24,.34,u)*(1-ss(.62,.72,u)),lambda u,v:12.,'collar',lambda P:P-V(20,480,0),mat=GREY,tb=lambda u,v:-.05+.04*np.sin(u*23),seed=21,parts=3,by=None,curl=.13,lift=.13,down=.16,name='ruff',v=(.03,.80),u=(.02,.98),var=.2,flow=lambda u,v:-.5*np.exp(-(u/.07)**2)+.5*np.exp(-((1-u)/.07)**2))
    return rf
def toggle(G,rf):
    """the hide is held by one thing: a tine of antler through two loops of thong, big enough for a gloved hand"""
    I=caster(G,('torso','collar','head'),skip=('lace','icicle','clasp'));a0,h0=.50,474.
    c=lie(I,trunk(np.array([a0]),np.array([h0]),30.),OUT(trunk(np.array([a0]),np.array([h0]),0.)),11.,back=70,sm=0)[0];R=tn(np.array(a0),np.array(h0));x=nrm(R[1]*.93+R[0]*.36);x=x if x[1]>0 else -x;z=R[2];y=np.cross(z,x);y=y if y[0]>0 else -y
    t=np.linspace(-1,1,26);P=c+np.outer(t*29,x)+np.outer(-3.5*t**2,y)+np.outer(-2*t**2,z);G.tube(P,np.interp(t,[-1,-.93,-.5,-.12,0,.12,.55,.9,1],[4.,6.4,7.8,7.2,6.,7.,6.6,4.4,1.6]),BONE,'collar',m=16,up=z,name='toggle',lw=1.15,tb=.20,disp=lambda s,p:.45*np.sin(p*4+s*7))
    for sg in (-1,1): # a loop from each edge of the hide, doubled, that goes round its waist
        a1=a0+(.46 if sg>0 else -1.30);e=lie(I,trunk(np.array([a1]),np.array([h0+18]),30.),OUT(trunk(np.array([a1]),np.array([h0]),0.)),1.,back=70,sm=0)[0]
        far=[] if sg>0 else [lie(I,trunk(np.array([q_]),np.array([h_]),30.),OUT(trunk(np.array([q_]),np.array([h0]),0.)),l_,back=80,sm=0)[0] for q_,h_,l_ in ((-1.95,h0+44,-6.),(-1.55,h0+38,-2.),(-1.15,h0+28,2.))]   # on round the far shoulder, into the fur: leaning back shows it
        for k in (-1,1):
            Q=spline([q_+x*k*3 for q_ in far]+[e+x*k*3,(lerp(e,c,.55)+z*3+x*k*4) if sg>0 else lie(I,trunk(np.array([.02]),np.array([h0+7.]),30.),OUT(trunk(np.array([.02]),np.array([h0]),0.)),4.,back=70,sm=0)[0]+x*k*3.6,c+y*sg*9+x*k*3.6+z*2,c+x*k*2.6+z*8.6,c-y*sg*8.5+x*k*2.6+z*1],26);laid(G,Q,3.1,'collar',mat=LEATH,name='loop',lw=.75,tb=.16)
def shoulder(G):
    """the hide over the near shoulder: it stays with the body: the arm comes out from under it (turned with the arm it was a second pelt)"""
    S,E=J['upperarm_n'],J['forearm_n'];up=nrm(E-S);ax=-up;fr=perp(f0,ax);sd=np.cross(ax,fr);sd=sd if sd@r0>0 else -sd;r=np.random.default_rng(3)
    def cap(U,V_):
        p=(U*2-1)*2.75;t=.04+(1.02+.06*np.sin(p*3+1))*V_;th=np.clip(t,0,1)*np.pi/2;R=56+3*np.sin(p*4);ra=np.where(t<=1,np.sin(th),1.)*R+7*np.clip(t-1,0,1);hh=np.where(t<=1,np.cos(th)*48,-(t-1)*76);return S+V(-2,-6,2)+ax*hh[...,None]+sd*(np.cos(p)*ra)[...,None]+fr*(np.sin(p)*ra)[...,None]
    o=lambda P:P-(S-UP*26+r0*-14);G.sheet(cap,90,26,3,GREY,'mantle',out=o,name='mantle hide',uvs=(260,90),lw=1.1,tb=-.1)
    fur(G,cap,25,6,48.,12.5,'mantle',o,mat=GREY,tb=lambda u,v:-.09+.05*np.sin(u*19+v*5),seed=31,parts=3,by=None,curl=.12,lift=.11,down=.10,name='mantle',v=(.0,.84),var=.2)
    return cap
def leg_wraps(G,s):
    """hair down, bound crosswise from the ankle, tied under the knee"""
    P=G.B.P;bn=G.B.bn;o=P[:s];last=''
    for p in P[s:]: # the shared legs without their greaves
        b=bn[int(p['W'].sum(0).argmax())];n=p['name']
        if n not in ('roll','rivet'): last=n
        if b.startswith('shin') and last in ('greave','greave back','strap','buckle'): continue
        o.append(p)
    P[:]=o
    for sfx,yaw,near in (('f',4,False),('n',26,True)):
        k,a=J['shin_'+sfx],J['foot_'+sfx];f=fwd(yaw);sd=rgt(yaw) if near else -rgt(yaw);b='shin_'+sfx;L=Limb(k,a,f,sd,[38,42,41,37,32,33],[38,42,42,37,32,33],[40,47,48,41,33,33]);side=rgt(yaw)
        out=lambda P:P-L.c(((P-L.a)@L.T)/L.L);fn=lambda U,V_:L.pt(.16+.80*V_,U*2*np.pi,-3.+2*np.sin(U*31))
        G.sheet(fn,60,16,3,TAWNY,b,out=out,closed=True,name='wrap hide',uvs=(230,120),lw=1.,tb=-.1)
        fur(G,fn,19,7,34.,10.,b,out,mat=TAWNY,tb=lambda u,v:.05+.05*np.sin(u*25+v*6),seed=41+near,parts=3,by=None,curl=.10,lift=.10,down=.05,name='wrap fur',v=(.0,.88),var=.2)
        I=caster(G,b,skip=('cop','wing','lame'));dr=lambda t,q:L.pt(t,q,10.)
        def thong(t,q,nm='thong',closed=False,w=4.2): Pp=dr(t,q);d=Pp-L.c(t);X=lie(I,Pp,d,-.4,back=60,sm=5,closed=closed);G.tube(np.vstack([X,X[:1]]) if closed else X,w,LEATH,b,rb=1.5,up=np.vstack([d,d[:1]]) if closed else d,exp=4,m=10,name=nm,lw=.95,tb=.14,cap=not closed)
        q=np.linspace(0,2*np.pi,90)
        for t in (.225,.90): thong(np.full(90,t)+.01*np.sin(q*2),q,closed=True)
        for sg in (1,-1): z=np.linspace(0,1,240);thong(.90-.665*z,sg*(z*2.5*2*np.pi)+np.pi)
        # the knot under the knee, its ends
        if near:
            Q=dr(np.array([.225]),np.array([1.15]));d=Q-L.c(np.array([.225]));p=lie(I,Q,d,4.,back=60,sm=0)[0];n=nrm(d[0]);G.ball(p,(6.4,6.,4.8),LEATH,b,name='knot',lw=.9,tb=-.02)
            for s_,l in ((1,26),(-1,19)): x=np.cross(UP,n)*s_;G.tube(spline([p+n*2,p+x*5+n*4-UP*4,p+x*7+n*5-UP*l],10),[2.6,3.,2.6],LEATH,b,rb=1.3,up=n,exp=4,m=9,name='end',lw=.8)
# ---- the wicket
SPR=466.;RIS=82.
archT=lambda x:SPR+RIS*np.sqrt(np.clip(1-(np.asarray(x,float)/83.)**2,0,1))
def wicket(G):
    D=lambda x,y,z=0.:BW.DC+BW.DW*np.asarray(x,float)[...,None]+UP*np.asarray(y,float)[...,None]+BW.DN*np.asarray(z,float)[...,None];DN,DW=BW.DN,BW.DW;s=len(G.B.P);k=len(G.st);BW.door(G,'base');drop_parts(G,s,names=('plank','splinter','bolt','stump','gouge'));r=np.random.default_rng(17);w=162;n=4
    for i in range(n):
        x=-w/2+w/n*(i+.5);hw=w/n/2-.9;m=64;ys=np.linspace(2,540,m);q=r.random(3)*9;G.tube(np.array([D(x+.6*np.sin(y*.013+q[0]),y,0) for y in ys]),hw,WOOD,'door',rb=9.5,up=DN,m=44,exp=9,name='plank',lw=1.15,tint=.14,tb=-.07,disp=lambda s,p:.9*np.sin(s*37+q[1]+2*np.sin(p))*np.abs(np.sin(s*9+q[2])),rnd=.15+.22*i)
        p=G.B.P[-1];xl=(p['V']-BW.DC)@DW;y=p['V'][:,1];p['V'][:,1]=np.where(y>380,380+(y-380)*(archT(np.clip(xl,-82,82))-4-380)/160.,y);p['N']=tri_normals(p['V'],p['F'])
    # the iron shoe over the arch, nailed
    x=83*np.sin(np.linspace(-np.pi/2,np.pi/2,90));P=np.vstack([D(-83,np.linspace(424,462,8),0.),D(x,archT(x),0.),D(83,np.linspace(462,424,8),0.)]);c=D(0,430,0);G.tube(P,12.8,IRON,'door',rb=2.8,up=P-c,exp=5,m=16,name='shoe',lw=1.15,tb=.02)
    for t in np.linspace(-1.35,1.35,9)[:6]: x_=74*np.sin(t);y_=SPR+(RIS-9)*np.cos(t);G.ball(D(x_,y_,10.5),(3.2,3.2,2.4),IRON,'door',ax=np.stack([DW,UP,DN]),lw=.6,name='nail',tb=.12)
    # ---- rime on the side of the wind: one crust round the edge, from the foot to the crown, crystals out of it; and what hangs
    g=np.random.default_rng(23);bd=np.vstack([np.stack([np.full(60,81.),np.linspace(14,SPR,60)],1),np.stack([82*np.cos(np.linspace(0,1.9,60)),SPR+RIS*np.sin(np.linspace(0,1.9,60))],1)[1:]]);Lb=np.r_[0,np.cumsum(np.linalg.norm(np.diff(bd,axis=0),axis=1))];Lb/=Lb[-1];cn=np.array([0,SPR])
    def edge(U,s_,q): # U along the edge, s_ in from it over the boards (their grain is felt), q round the rim
        px,py=np.interp(U,Lb,bd[:,0]),np.interp(U,Lb,bd[:,1]);dy=np.maximum(py-SPR,0);nx,ny=np.where(py>SPR,px/82.,1.),dy/RIS;l=np.hypot(nx,ny);nx,ny=nx/l,ny/l;o=3.3*ss(0,.12,q)-s_;x_=px+nx*o;return D(x_,py+ny*o,10.9+2.6*ss(9,0,s_)-.55*np.sin(x_*1.55+1.3*np.sin(py*.03))*(s_>.5)-24*np.clip((q-.12)/.88,0,1))
    rime_band(G,edge,lambda u:21*ss(.03,.34,u)*(1-ss(.70,.96,u))*(.72+.28*np.sin(u*19+1)),'door',nrm(DW*.8+DN*.6+UP*.1),h=5.4,seed=4,groups=9,wind=nrm(DW+UP*.30+DN*.25),face=DN,L=(5,31),r=(1.7,6.),uvs=(540,60))
    q=np.linspace(-42,70,90);snowcap(G,D(q,archT(q)+2.6,0.),15.,3.6,'door',seed=3,tb=-.06,lw=.5)
    for y0,x1 in ((118,58),(296,58),(462,58)):
        xs=np.linspace(-78,x1,50);tt=(xs+84)/(x1+84);crust(G,D(xs,y0+10.2-4.6*tt,13.5),None,3.6,5.2,'door',seed=y0,lw=.7)
        for x_ in g.uniform(-70,60,6): icicle(G,D(x_,y0-9+4*(x_+80)/160,13.5),g.uniform(12,34),g.uniform(2.6,4.2),'door',seed=int(x_*3))
    for x_ in (28,36,45): icicle(G,D(x_,346,20),g.uniform(12,24),3.,'door',seed=int(x_))
    for x_ in (-31,-22): icicle(G,D(-81+24+x_+27,178,13),g.uniform(9,17),2.6,'door',seed=int(x_)+60)
def frost(G,rf,cap):
    """on the man: the helm's windward side is crusted from the band to the spike, and the band has its icicles. Nothing on what is warm"""
    g=np.random.default_rng(5);fn=lambda U,V_:sh(-1.5+2.1*U,-4+128*V_,3.2)
    frosted(G,fn,90,90,'head',hout,h=5.,seed=9,size=(9.,14.),n=15,wind=nrm(WIND+UP*.30),L=(7,24),r=(2.2,4.6),cover=lambda u,v:np.exp(-((u-.45)/.27)**2)*(1.02-.25*v),face=.35,lw=.55)
    a=np.linspace(-1.2,1.3,60);crust(G,sh(a,np.full(60,18.5),4.5),None,3.2,4.4,'head',seed=8,lw=.65)
    for a_,l in ((-.75,9),(-.30,16),(.30,9),(.74,19),(1.12,11)): icicle(G,sh(np.array(a_),np.array(-21.5),5.),l,2.6,'head',seed=int(a_*50)+80)
def loose_things(G):
    P=G.B.P;ang=lambda v,c=V(8,0,0):np.arctan2((v-c)@r0,(v-c)@f0);far=lambda v:(np.abs(np.angle(np.exp(1j*(ang(v,V(20,0,0))+.95))))<1.25)
    # the ruff: round the far shoulder it is a layer of its own
    comb(G,[q for q in P if q['name']=='ruff'],lambda v:['ruff_f' if x else None for x in far(v)])
    p=next(q for q in P if q['name']=='ruff hide');c=p['V'][p['F']].mean(1);m=far(c);i=next(i for i,q in enumerate(P) if q is p);new=[]
    for k_,b in ((~m,None),(m,'ruff_f')):
        u,iv=np.unique(p['F'][k_].ravel(),return_inverse=True);W=p['W'][u].copy()
        if b: W[:]=0;W[:,G.B.bn.index(b)]=1
        new.append(dict(p,F=iv.reshape(-1,3),W=W,**{z:p[z][u] for z in ('V','N','uv','tb','wr')}))
    P[i:i+1]=new
    # the wolf's hide: the tail swings from the back
    Y=326.;cut_at(G,next(q for q in P if q['name']=='cloak'),Y,20.,'pelt_tail',0.);comb(G,[q for q in P if q['name']=='cloak fur'],lambda v:['pelt_tail' if y<Y else None for y in v[:,1]])
    z=np.vstack([q['V'] for q in P if q['name']=='cloak']);z=z[np.abs(z[:,1]-Y)<8].mean(0);hang(G,'pelt',V(-24,524,0),shades=True);hang(G,'pelt_tail',z+UP*8,shades=True)
    # mail, hide and hem in three pieces side by side
    pn=[('skirt_b',1.35,3.6,1),('skirt_f',-1.70,.35,2),('skirt_n',.35,1.35,3)]
    p2=[('skirt_b',1.26,3.6,1),('skirt_f',-1.70,.44,2),('skirt_n',.44,1.26,3)]   # hide and hem end a little within the mail's edge: where they looked out beside it, it got a line
    parted(G,next(q for q in P if q['name']=='coat'),lambda q:q['uv'][:,0]/560*2*np.pi,p2,OUT,grp=None);parted(G,next(q for q in P if q['name']=='mail'),lambda q:q['uv'][:,0]/620*2*np.pi,pn,OUT)
    comb(G,[q for q in P if q['name']=='hem'],lambda v:[next((b for b,u,w,_ in p2 if u<=x<w or u<=x+2*np.pi<w),None) for x in ang(v)])
    for b,a in (('skirt_b',2.0),('skirt_f',-.2),('skirt_n',.85)): hang(G,b,trunk(np.array(a),np.array(346.),0.)*V(.7,1,.7),shades=True)
    BW.belt_things(G);BW.loosen(G,'rag','rag',G.rag_at);BW.loosen(G,'wrist','wrist',G.wrist_at)
def make(name=FIG):
    T=time.time();J.update({k:v.copy() for k,v in J0.items()});J['upperarm_n']=J['upperarm_n']+V(0,0,19);J['forearm_n']=J['forearm_n']+V(0,0,6);J.update(thigh_n=V(-22,322,34),shin_n=V(-34,178,52),foot_n=V(-70,50,44),thigh_f=V(30,322,-34),shin_f=V(88,182,-26),foot_f=V(85,54,-34))
    G=Fig(BONES+['collar','mantle','ruff_f','pelt','pelt_tail','skirt_b','skirt_f','skirt_n','tongue','badge','pouch','rag','wrist'],37);P=G.B.P
    BW.body(G,'base');drop_parts(G,0,names=('coat','back','breast','rib','patch','fauld','strap')) 
    G.st.clear()
    # what of the shared body belonged to those plates
    P[:]=[p for p in P if not (p['name'] in ('roll','rivet','buckle') and (G.B.bn[int(p['W'].sum(0).argmax())]=='torso' or p['name'] in ('roll','rivet') and p['mat'] in (STEEL,BRASS)))]
    P[:]=[p for p in P if p['name'] not in ('belt','mount')];lamellar(G);[round_foot(q,J['torso']) for q in P if q['name']=='jack'];coat(G);belt(G);P[:]=[p for p in P if p['name'] not in ('loop','cord','tongue','chape')];BW.hang(G);cl=cloak(G);
    s=len(P);BW.legs(G,'base');leg_wraps(G,s)
    for q in P[s:]:
        if q['name'] in ('wing','boss') and q['mat']==STEEL: q['mat']=IRON;q['tb']=q['tb']+.04   # quiet: bright, it was an eye in the fight
    s=len(P);k=len(G.st);G.lame_in=True;BW.arms(G,'base');P[s:]=[p for p in P[s:] if not (p['name'] in ('pauldron','rib'))];del G.st[k:];cap=shoulder(G);rf=ruff(G)
    turn=turn_about(G,s,('mace','hand_n'),V(66,386,146),9.)
    helm(G);curtain(G);beard(G);k=len(P);toggle(G,rf)
    for q in P[k:]: q['W']=np.zeros_like(q['W']);q['W'][:,G.B.bn.index('ruff_f')]=1   # the clasp and the far half of the ruff lie before the breast, behind the door
    G.wrist_at=turn(G.wrist_at);wicket(G);frost(G,rf,cap);loose_things(G)
    for sfx in 'nf':
        A=J['foot_'+sfx]
        for d,q in ((0,30),(50,34),(95,26)): G.stain(V(A[0]+d,4,A[2]),q,.2,.5,1)
    for q in P:
        if q['name']=='voider' and q['mat']==MAIL and G.B.bn[int(q['W'].sum(0).argmax())]=='shin_f': q['mat']=LEATH;q['tb']=q['tb']-.22
        n=G.B.bn[int(q['W'].sum(0).argmax())]
        if n in ('upperarm_f','forearm_f','hand_f'): q['tb']=q['tb']+.30
        elif n in ('thigh_f','shin_f'): q['tb']=q['tb']+.15
    M=G.B.pack();M['REST']=M['V'].copy();M['ST0']=G.st;M['J']={k:v.copy() for k,v in J.items()};settle(G,M);M['PIV']={};M['PIV0']=dict(mace=V(66,386,0))
    stand(M,0.,-2.,0.,still=('stone','rag'),also=('mantle','pelt','pelt_tail','ruff_f','wrist'));M['BOX']=(-265,350,-26,790)
    M['ST']=np.array(G.st,np.float32);print(name,'parts',len(P),'tris',len(M['F']),'stains',len(G.st),round(time.time()-T,1),flush=True);return M
if __name__=='__main__': run(make,sys.argv)
