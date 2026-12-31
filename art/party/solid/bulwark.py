"""The Bulwark and his paths as solids. python3 bulwark.py <base|last_bastion> [px]"""
import sys, pickle, time
from parts import *
from studio import ao,middle,shoot,run
from people import parted,places,settle
_BELT=('belt','mount','buckle');_FAULD=('fauld','roll','rivet');_SK=dict(g=.35,z=.5,max=7.,i=.5,f=2.2)   # _SK: heavy, mail over quilting
_PLAIN=('pelvis','skirt_b','skirt_f','skirt_n','coat_f','coat_n')
_LOOSE=dict(tongue=('pelvis','stiff',dict(max=12.)),badge=('pelvis','weight',dict(max=24.)),wrist=('mace','strand',dict(g=.8,max=60.)),rag=('door','cloth',dict(g=.6,max=24.)))
def _rig(order,new,z=None,**k): return dict(unseen=True,plain=_PLAIN,order=order,new=new,z=places(order,new,z),free={'far leg':.6},whole=tuple(n for n in new if n not in ('09_belt','09_fauld')),group=dict(rag='door',wrist='arm',**k.pop('group',{})),pick=dict({'09_belt':_BELT,'09_fauld':_FAULD},**k.pop('pick',{})),leave=dict({'09_pelvis':_BELT+_FAULD},**k.pop('leave',{})),**k)
RIGS={'base':_rig([('00_upperarm_f','forearm_f'),('00_shoulder_f','upperarm_f'),('03_foot_f','foot_f'),('01_thigh_f','thigh_f'),('02_shin_f','shin_f'),('06_foot_n','foot_n'),('04_thigh_n','thigh_n'),('05_shin_n','shin_n'),('07_bedroll','bedroll'),('08_torso','torso'),('09_pelvis','pelvis'),
  ('09_skirt_b','skirt_b'),('09_skirt_f','skirt_f'),('09_skirt_n','skirt_n'),('09_fauld','pelvis'),('09_tongue','tongue'),('09_belt','pelvis'),('09_badge','badge'),('09_pouch','pouch'),('11_head','head'),('12_door','door'),('12_rag','rag'),('13_upperarm_n','upperarm_n'),('14_forearm_n','forearm_n'),('15_mace','mace'),('15_wrist','wrist'),('16_hand_n','hand_n')],
  ('09_skirt_b','09_skirt_f','09_skirt_n','09_fauld','09_tongue','09_belt','09_badge','09_pouch','12_rag','15_wrist'),key='bulwark',loose=dict(_LOOSE,skirt_b=('pelvis','cloth',_SK),skirt_f=('pelvis','cloth',_SK),skirt_n=('pelvis','cloth',_SK),pouch=('pelvis','weight',dict(g=.7,max=12.,i=.45)))),
 'last_bastion':_rig([('01_upperarm_f','forearm_f'),('01_shoulder_f','upperarm_f'),('04_foot_f','foot_f'),('02_thigh_f','thigh_f'),('03_shin_f','shin_f'),('07_foot_n','foot_n'),('05_thigh_n','thigh_n'),('06_shin_n','shin_n'),('06_tail','shin_tail'),('00_banner','back'),('00_cloth','banner'),('08_torso','torso'),('09_pelvis','pelvis'),
  ('09_skirt_b','skirt_b'),('09_fauld','pelvis'),('09_coat_f','coat_f'),('09_coat_n','coat_n'),('09_tongue','tongue'),('09_belt','pelvis'),('09_badge','badge'),('09_dagger','dagger'),('11_head','head'),('12_door','door'),('12_rag','rag'),('13_upperarm_n','upperarm_n'),('13_tail','arm_tail'),('15_forearm_n','forearm_n'),('16_mace','mace'),('16_wrist','wrist'),('17_hand_n','hand_n')],
  ('06_tail','00_cloth','09_skirt_b','09_fauld','09_coat_f','09_coat_n','09_tongue','09_belt','09_badge','09_dagger','12_rag','13_tail','16_wrist'),key='bulwark__last_bastion',rigbone=dict(back='torso'),group=dict(arm_tail='arm',shin_tail='near leg'),
  loose=dict(_LOOSE,skirt_b=('pelvis','cloth',_SK),coat_f=('pelvis','cloth',dict(g=.45,z=.45,max=9.)),coat_n=('pelvis','cloth',dict(g=.45,z=.45,max=9.)),dagger=('pelvis','stiff',dict(g=.5,max=10.)),banner=('torso','cloth',dict(g=.45,max=6.)),arm_tail=('upperarm_n','strand',dict(g=.7,max=60.)),shin_tail=('shin_n','strand',dict(g=.8,max=40.))))}
BONES=['root','pelvis','torso','head','upperarm_f','forearm_f','hand_f','upperarm_n','forearm_n','hand_n','mace','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n','door','bedroll','back','skirt_b','skirt_f','skirt_n','coat_f','coat_n','tongue','badge','pouch','dagger','rag','wrist','banner','arm_tail','shin_tail']
J=dict(pelvis=V(0,320,0),torso=V(0,346,0),head=V(52,546,10),upperarm_n=V(-20,516,74),forearm_n=V(-46,408,124),hand_n=V(36,392,120),upperarm_f=V(66,502,-48),forearm_f=V(128,420,-70),hand_f=V(176,384,-34),
 thigh_n=V(-22,322,34),shin_n=V(-58,172,50),foot_n=V(-122,50,40),thigh_f=V(30,322,-34),shin_f=V(98,178,-26),foot_f=V(106,54,-34))
J0={k:v.copy() for k,v in J.items()}
YAW=32.; f0,r0=fwd(YAW),rgt(YAW)
_h=np.array([200,232,300,335,372,410,450,490,518,540,556.]);_W=np.array([126,118,97,88,84,92,101,98,86,60,44.]);_D=np.array([112,106,88,78,73,80,88,85,72,52,42.]);_x=np.array([10,8,2,0,2,5,10,16,22,30,38.])
def trunk(ph,h,off=0.,ex=2.25):
    ph,h=np.broadcast_arrays(np.asarray(ph,float),np.asarray(h,float));W=np.interp(h,_h,_W)+off;D=np.interp(h,_h,_D)+off;c,q=np.cos(ph),np.sin(ph);c=np.sign(c)*np.abs(c)**(2/ex);q=np.sign(q)*np.abs(q)**(2/ex)
    return V(1,0,0)*np.interp(h,_h,_x)[...,None]+UP*h[...,None]+f0*(D*c)[...,None]+r0*(W*q)[...,None]
def tn(ph,h):
    e=.02;t=trunk(ph+e,h)-trunk(ph-e,h);m=trunk(ph,h+1)-trunk(ph,h-1);n=nrm(np.cross(t,m));p=trunk(ph,h)-V(np.interp(h,_h,_x),h,0);n=n if n@p>0 else -n;m=perp(UP,n);return np.stack([np.cross(m,n)*(1 if np.cross(m,n)@nrm(t)>0 else -1),m,n])
OUT=lambda P:(P-V(8,0,0))*V(1,0,1)
def body(G,path):
    LB=path=='last_bastion'
    # the quilted coat under all of it, its hem below the mail
    ph=2*np.pi
    def coat(U,V_): a=U*ph;h=560-(560-232-5*np.sin(a*3+.6)-3.5*np.sin(a*7+2)+7*np.exp(-((a-.95)/.05)**2)-42*ss(1.55,1.95,a)*(1-ss(4.6,5.1,a))-22*ss(4.8,5.2,a)*(1-ss(5.9,6.26,a)))*V_;return trunk(a,h,-7+3.0*np.abs(np.sin(a*13))**.6+4*np.sin(a*5+1)*ss(330,230,h))
    G.sheet(coat,220,60,4,QUILT,'torso',out=OUT,closed=True,name='coat',uvs=(560,346),tb=-.08)
    # mail to the thigh, hanging in folds over the legs, its hem cut in points
    r_=np.random.default_rng(41 if not LB else 43);w_=np.cumsum(r_.uniform(.6,1.5,15));w_=np.r_[0,w_/w_[-1]];hx_=np.sort(np.r_[w_,(w_[1:]+w_[:-1])/2]);hy_=np.zeros(len(hx_));hy_[1::2]=r_.uniform(9,25,15);hy_[::2]=r_.uniform(0,5,16);hy_[-1]=hy_[0]   # dags of the mail, no two alike
    def mail(U,V_):
        a=U*ph;q=np.interp(U,hx_,hy_);hem=254-q+34*ss(*((1.95,2.25) if LB else (2.3,2.65)),a)*(1-ss(4.6,5.1,a));h=346-(346-hem)*V_;w=ss(330,240,h);return trunk(a,h,3+w*(7*np.sin(a*4+.8)+3.5*np.sin(a*9+2)))-UP*(5*np.cos(a-1.4)*w)[...,None]
    X,_=G.sheet(mail,340,46,3,MAIL,'pelvis',out=OUT,closed=True,name='mail',uvs=(620,112),lw=1.1,tb=.10)
    # backplate and breastplate: one globe each, the breast with its ridge and a stop-rib under the throat
    def bp(U,V_):
        a=(U*2-1)*1.60;top=512-34*np.exp(-(a/.62)**2)*0-30*np.exp(-(a/.55)**2)+6*np.exp(-((np.abs(a)-.85)/.25)**2)-40*ss(1.05,1.6,np.abs(a));bot=372-7*np.cos(a);h=top+(bot-top)*V_
        t=(h-372)/140;o=5+15*np.clip(np.sin(np.pi*np.clip(t*1.02+.02,0,1)),0,1)**.8*np.cos(a*.62)+5.5*np.exp(-np.abs(a)/.13)*np.clip(t*3,0,1)
        o=o-5*np.exp(-((a+.35)/.14)**2-((h-410)/13.)**2)
        # one blow of an axe's corner: a flat three-sided dent with sharp edges (round ones read as an eye; reviewer, 2026-12-30)
        x_=(a-.60)*70;y_=h-440.;e_=np.maximum.reduce([-y_*.9-x_*.35-9,y_*.75-x_*.55-10,x_*1.0+y_*.12-11]);o=o-5.5*np.clip(-e_/9,0,1)
        return trunk(a,h,o)
    def bk(U,V_): a=np.pi+(U*2-1)*1.62;tp=514-46*ss(.85,1.5,np.abs(a-np.pi));h=tp+(372-tp)*V_;t=(h-372)/150;return trunk(a,h,3+7*np.sin(np.pi*np.clip(t,0,1))-3*np.exp(-np.abs(a-np.pi)/.12))
    G.sheet(bk,80,40,3.4,STEEL,'torso',out=OUT,name='back',uvs=(290,150))
    X,_=G.sheet(bp,130,60,3.6,STEEL,'torso',out=OUT,name='breast',uvs=(300,140),lw=1.25);
    for row in (X[0],X[:,0],X[:,-1]): G.tube(row,3.0,STEEL,'torso',m=8,name='roll',tb=.06,lw=.8)
    V1=np.array([trunk(a,494-28*np.exp(-(a/.5)**2)+5*np.exp(-((np.abs(a)-.85)/.22)**2)-34*ss(1.05,1.58,np.abs(a)),11+8*np.cos(a*.62)) for a in np.linspace(-1.56,1.56,60)]);G.tube(V1,2.7,STEEL,'torso',m=8,name='rib',tb=.05,lw=.8)
    # side straps
    for h in (404,440):
        P=np.array([trunk(np.array(a),np.array(h-2.*k),14.5) for k,a in enumerate(np.linspace(1.42,1.86,12))]);[G.ball(P[i]+tn(np.array(1.6),np.array(h))[2]*2.2,(2.3,2.3,1.5),BRASS,'torso',ax=tn(np.array(1.6),np.array(h)),lw=.5,name='rivet') for i in (1,10)];G.tube(P,5.6,LEATH,'torso',rb=2,up=P*0+r0,exp=5,name='strap',lw=.8);buckle(G,trunk(np.array(1.60),np.array(h-8.),18.),tn(np.array(1.6),np.array(h)),'torso',5.5,6.5)
    # the fauld: four hoops, each over the next, riveted to leathers
    for i in range(3,-1,-1):
        y1=378-i*21;y0=y1-26;ar=lambda a,i=i:-(3+2.4*i)*np.cos(a)+(5*i*.35)*np.cos(2*a)
        def hoop(U,V_,y0=y0,y1=y1,ar=ar): a=U*ph;h=y1+(y0-y1)*V_+ar(a);return trunk(a,h,8.5-1.2*(3-i)*0+2.0*V_+(3-i)*.9)
        X,_=G.sheet(hoop,150,8,2.8,STEEL,'pelvis',out=OUT,closed=True,name='fauld',uvs=(560,26),tint=.12,lw=1.05);G.tube(np.vstack([X[-1],X[-1][:1]]),1.5,STEEL,'pelvis',m=6,lw=.5,name='roll',tb=.07)
        for a in (-.75,.0,.75,1.55,2.3): h=y1-13+ar(np.array(a));G.ball(trunk(np.array(a),np.array(h),10.4+(3-i)*.9),(2.5,2.5,1.9),BRASS,'pelvis',ax=tn(np.array(a),h),lw=.5,name='rivet')
    # the belt on the hips, its buckle, pouch, keys, and the door-badge of the abbey
    bh=lambda a:349-13*np.cos(a)-3
    P=np.array([trunk(np.array(a),np.array(bh(a)),15.-2.5*np.cos(a-2.2)) for a in np.linspace(0,2*np.pi,90)]);G.tube(P,8.5,LEATH,'pelvis',rb=2.6,up=(P-V(0,0,0))*V(1,0,1),exp=3.2,m=16,name='belt',lw=1.1,cap=False,tb=.03)
    if LB: G.B.P.pop()
    a=.42;LB or buckle(G,trunk(np.array(a),np.array(bh(a)),20.),tn(np.array(a),np.array(bh(a))),'pelvis',10,11.5)
    for a in (() if LB else (-.35,-.1,.9,1.36,2.35,2.65,2.95)): G.ball(trunk(np.array(a),np.array(bh(a)),18.2-2.5*np.cos(a-2.2)),(3.4,3.4,2.),BRASS,'pelvis',ax=tn(np.array(a),np.array(bh(a))),lw=.6,name='mount')
    # (the belt's hanging end is made in hang(), when the belt is on)
    if LB: import last_bastion as LBm;LBm.rondel(G)
    else: pouch(G)
    badge_(G,27. if LB else 0.)
    if not LB: hang(G)
def mark(G,name,k0):
    """remembers the pieces made since k0 under a name, so that a figure can hang them on a bone of their own (loosen)"""
    G.__dict__.setdefault('sets',{}).setdefault(name,[]).extend(G.B.P[k0:])
def loosen(G,name,bone,at,shades=False):
    from people import hang as hang_
    for q in G.sets.get(name,()): q['W']=np.zeros_like(q['W']);q['W'][:,G.B.bn.index(bone)]=1
    hang_(G,bone,at,shades)
BELT_AT=dict(pouch=(1.72,346.),badge=(1.12,346.),tongue=(.60,344.))   # where they go over or under the belt
def belt_things(G,off=15.):
    """pouch, badge and the belt's end, each on a bone of its own, hung from the belt"""
    for q,(a,h) in BELT_AT.items():
        if G.sets.get(q): loosen(G,q,q,trunk(np.array(a),np.array(h),off))
PH,PO=311.,29.   # low enough that its two loops are seen to go over the belt
def hang(G,LB=False,dz=0.):
    """what goes over the belt, once the belt is on: the pouch's two loops, the cord of the abbey's door"""
    k0=len(G.B.P)
    if not LB:
        a=1.72;R=tn(np.array(a),np.array(320.));c=trunk(np.array(a),np.array(PH),PO)
        for x in (-10.5,10.5): over(G,c+R[0]*x+UP*36-R[2]*8,R[2],[c+R[0]*x+UP*13+R[2]*8,c+R[0]*x+UP*22+R[2]*6],4.7,'pelvis',rb=1.6,exp=4,lw=.8,tb=.04)
    mark(G,'pouch',k0);k0=len(G.B.P);tongue(G);mark(G,'tongue',k0);k0=len(G.B.P)
    a=1.12;R=tn(np.array(a),np.array(300.));c=trunk(np.array(a),np.array(292.),20.+dz)
    for x in (-3.4,3.4): over(G,trunk(np.array(a+.01*x),np.array(346.),18.+dz),R[2],[c+UP*13.5+R[2]*1.6+R[0]*x*.12,c+UP*17+R[2]*2.4+R[0]*x*.35,c+UP*30+R[2]*3+R[0]*x*.8],1.35,'pelvis',rb=1.35,m=7,lw=.6,name='cord')
    mark(G,'badge',k0)
def tongue(G,c0=.60):
    """the long end of the belt, once through the buckle: tucked in behind the belt, it hangs out from under it (its cut end lay on the belt's face)"""
    h0=346-13*np.cos(c0);R=tn(np.array(c0),np.array(h0));zf,top,bot=face(G,trunk(np.array(c0),np.array(h0),18.),R[2]);d=nrm(R[2]*V(1,0,1));e=np.cross(UP,d);e=e if e[0]>0 else -e
    from rough import caster,lie
    L=lambda x,y,z:zf*V(1,0,1)+UP*(bot+y)+d*z+e*x;I=caster(G,('pelvis','torso'),skip=('belt','loop','cord','badge','mount','buckle','tongue','chape'));Q=np.array([L(.8,-6,0.),L(1.6,-14,0.),L(2.4,-24,0.),L(3.4,-34,0.),L(5,-46,0.),L(5.4,-52,0.)]);Q=lie(I,Q,d,3.2,back=40,sm=1.2)   # down over the plates, or the coat, whatever is there
    G.tube(spline(np.vstack([[L(0,9,-6.6),L(.3,3,-5.6)],Q[:5]]),30),6.,LEATH,'pelvis',rb=2.1,up=d,exp=5,name='tongue',lw=.9);T_=nrm(Q[4]-Q[3]);G.tube(np.array([Q[4]+T_*x_+d*.3 for x_ in (-6.,-5.,2.,6.5,8.)]),[6.3,6.7,6.7,4.6,2.2],BRASS,'pelvis',rb=[2.5,2.8,2.8,2.4,1.4],up=d,exp=4,m=18,lw=.8,name='chape')   # a flat cap no wider than the strap
def pouch(G):
    k0=len(G.B.P);R=tn(np.array(1.72),np.array(320.));c=trunk(np.array(1.72),np.array(PH),PO);
    G.sdf(lambda p:smin(sd_box(p,c+UP*2,R,(19,23,9),8),sd_ell(p,c-UP*13+R[2]*3,R,(22,17,13)),7),c-44,c+44,1.8,LEATH,'pelvis',name='pouch',lw=1.1,tb=-.08)
    def flap(U,V_): x=(U-.5)*2;y=22-(30+7*np.cos(x*1.5))*V_;z=11.5+3.6*np.sin(V_*2.6)*np.cos(x*1.1)-4*np.abs(x)**5;return c+(R[0]*(x*21)[...,None]+UP*y[...,None]+R[2]*z[...,None])
    X,_=G.sheet(flap,26,16,2.4,LEATH,'pelvis',out=R[2],name='flap',uvs=(42,36),tb=.10,lw=1.);G.tube(X[-1],1.4,LEATH,'pelvis',m=6,name='roll',lw=.5,tb=.12);G.tube(np.array([c+UP*8+R[2]*16,c-UP*13+R[2]*18.5,c-UP*21+R[2]*18]),3.6,LEATH,'pelvis',rb=1.6,up=R[2],exp=4,name='tab',lw=.8,tb=-.05);G.ball(c-UP*12+R[2]*20.5,(3.2,3.2,2.2),BRASS,'pelvis',ax=R,lw=.7,name='stud');mark(G,'pouch',k0)
def badge_(G,dz):
    bh=lambda a:349-13*np.cos(a)-3
    # the badge: a small iron door on a cord
    k0=len(G.B.P);a=1.12;R=tn(np.array(a),np.array(300.));c=trunk(np.array(a),np.array(292.),20.+dz);t=np.linspace(0,np.pi,14);o=np.vstack([[[-9,-14],[9,-14]],np.stack([9*np.cos(t),6+9*np.sin(t)],1)]);
    def badge(p): q=(p-c)@R.T;b=np.maximum(np.maximum(np.abs(q[:,0])-9.5,-q[:,1]-14),np.where(q[:,1]>5,np.hypot(q[:,0],q[:,1]-5)-9.5,-9));i=np.maximum(np.maximum(np.abs(q[:,0])-5.6,-q[:,1]-10),np.where(q[:,1]>5,np.hypot(q[:,0],q[:,1]-5)-5.6,-9));return np.minimum(np.maximum(np.maximum(b,-i),np.abs(q[:,2])-2.6),np.maximum(b,np.abs(q[:,2]+.6)-1.2))
    G.sdf(badge,c-20,c+20,.9,BRASS,'pelvis',name='badge',lw=.95);G.ball(c+R[2]*2.4-UP*2+R[0]*2.5,(1.5,1.5,1.2),STEEL,'pelvis',ax=R,lw=.5,name='stud');mark(G,'badge',k0)
def legs(G,path):
    LB=path=='last_bastion'
    for sfx,yaw,side,near in (('f',4,r0*-1,False),('n',26,None,True)):
        h,k,a=J['thigh_'+sfx],J['shin_'+sfx],J['foot_'+sfx];f=fwd(yaw);sd=rgt(yaw) if near else -rgt(yaw);bT,bS,bF='thigh_'+sfx,'shin_'+sfx,'foot_'+sfx
        LT=Limb(h+V(0,6,0),k,f,sd,[50,49,45,37,31],[46,46,42,35,31],[50,48,42,34,29]);LS=Limb(k,a,f,sd,[31,32,30,26,22,22],[31,33,32,27,21.5,21.5],[30,36,38,31,22,22])
        for L,b,s0,s1 in ((LT,bT,0,1.02),(LS,bS,-.04,1.02)): G.sheet(lambda U,V_:L.pt(s0+(s1-s0)*V_,U*2*np.pi,-3+1.8*np.abs(np.sin(U*np.pi*9))**.7),110,34,3,QUILT,b,out=lambda P:P-L.c(((P-L.a)@L.T)/L.L),closed=True,name='hose',uvs=(230,150),tb=-.12)
        # cuisse: front and outside of the thigh, a stop-rib at its top, buckled behind. The far one's foot goes in under the knee's lames: its corner stood off as a spike when the knee bent
        LT.keel=3.;LT.kw=.16;X,_=plate(G,LT,.30,.90,*((-1.75,2.0) if near else (-2.75,1.6)),3.5,bT,prof=(lambda v:3.5*np.sin(np.pi*v)) if near else (lambda v:3.5*np.sin(np.pi*v)-7.5*ss(.62,1.,v)),cut0=lambda u:-.10*np.exp(-((u-.62)/.25)**2),roll0=2.4,rolls=1.6,dents=((.62,.55,.09,5),),name='cuisse',lw=1.2)
        G.tube(np.array([LT.pt(np.array(.45),np.array(q),7.6) for q in np.linspace(-1.5 if near else -2.5,1.75,34)]),1.9,STEEL,bT,m=8,name='rib',lw=.6,tb=.05);
        for t in (.52,.74):
            if near: k1=len(G.B.P)
            if near: strap(G,LT,t,1.86,3.6,np.interp(np.linspace(1.86,3.6,40),[1.86,2.06,2.5],[3.5,3.2,-2.4]),bT,w=6)   # its buckle is behind the thigh, out of sight
            if near and path=='base' and t<.6: del G.B.P[k1:]   # the Bulwark's upper one lay under his mail, and its rivet stood out as a black tuft when the leg went forward (made and taken away: what is made after it keeps its tint)
        LT.keel=0
        # greave: two halves shut round the calf, a ridge down the shin, flared over the foot
        plate(G,LS,.10 if near else .20,.93,np.pi-1.45,np.pi+1.45,2.6,bS,prof=lambda v:5*v**7,roll1=1.8,name='greave back',tb=-.05)
        LS.keel=4.5;LS.kw=.17;plate(G,LS,.09 if near else .20,.95,-1.72,1.72,4.2,bS,prof=lambda v:6*v**8+1.5*(1-v)**6,cut1=lambda u:-.05*np.exp(-((u-.5)/.12)**2),roll1=2.2,rolls=1.4,nu=70,nv=34,dents=((.68,.40,.07,4),(.36,.62,.06,3)),name='greave',lw=1.2);LS.keel=0
        for t in ((.30,.70) if not (LB and near) else (.30,)): strap(G,LS,t,*((1.15,2.75) if near else (-2.75,-1.15)),5.2,bS,w=6.5,buck=1.62 if near else -1.62,tilt=.02)
        for t in (.22,.80): rivet(G,LS,t,1.55,5.5,bS,2.2,BRASS)
        k0=len(G.B.P);knee(G,k+f*4,h-k,a-k,f,sd,34.,(bT,bS),wing=near,sc=1.12 if near else 1.25,keel=6 if near else 9,wrap=0 if near else .62,lames=2)
        for q in G.B.P[k0:]: # the far knee's upper lames go with the cop: on the thigh their edge stood off it like a spike when he bent
            if not near and q['name'] in ('lame','rivet'): q['W']=np.zeros_like(q['W']);q['W'][:,G.B.bn.index(bS)]=1
        if not near: G.ball(k-f*4,(33,40,31),MAIL,bS,nu=60,nv=44,name='voider',lw=.9)
        G.tube(np.array([k+f*3-f*np.cos(q)*37+rgt(yaw)*np.sin(q)*36 for q in np.linspace(-1.5,1.5,24)]),3.6,LEATH,bS,rb=1.8,up=UP*0+f,exp=5,name='kneestrap',lw=.85)
        sabaton(G,a,yaw,bF,bS,.84,near=near)   # near the real size, as the mace and the Ironwarden's cone (Cole, 2026-12-30, shown both)
def aventail(G,HC,fh,rh,pts=13,rim=(50,47),under=None,tuck=None):
    """the mail that hangs from the helm over the shoulders. tuck: (angle, how wide, how much) where its hem is shorter"""
    ph=2*np.pi
    def fn(U,V_):
        a=U*ph;q=np.abs(((U*pts)%1)*2-1);top=HC-UP*30+fh*(np.cos(a)*rim[0])[...,None]+rh*(np.sin(a)*rim[1])[...,None];al=a+np.radians(0)
        tk=0. if tuck is None else tuck[2]*np.exp(-(np.angle(np.exp(1j*(al-tuck[0])))/tuck[1])**2)
        low=trunk(al,505-4*np.cos(al)-13*q*1.+tk,17+4*np.sin(al*3+1)-13*np.exp(-((al-2.55)/.55)**2)+15*np.exp(-((np.abs(np.sin(al))-1)/.5)**2)*0);m=trunk(al,532+0*al,14);w=V_[...,None]
        X=(1-w)**2*top+2*w*(1-w)*(m*.62+top*.38)+w**2*low
        if under is not None: # (rim height, half width in front, at the side): within the rim it stays under the rim
            y,rf,rs=under;d=X-HC;r=np.sqrt((d@nrm(fh)/rf)**2+(d@nrm(rh)/rs)**2);lim=HC[1]+y+ (d@nrm(fh))*np.tan(np.radians(-10))-40*np.maximum(r-1.10,0)*0;X[...,1]=np.where(r<1.13,np.minimum(X[...,1],np.where(V_<.10,1e9,lim)),X[...,1])
        return X
    X,_=G.sheet(fn,300,52,3,MAIL,'head',out=lambda P:P-HC*V(1,0,1)-P*V(0,1,0)+UP*20,closed=True,name='aventail',uvs=(420,104),lw=1.15,tb=.08);return X
# the Last Bastion's pole is stapled to the back plate, so its layer goes with the torso: on the bedroll's bone, which motions sway, the staples hung in the air
def waist(G):
    """the quilted coat is two pieces, parted under the belt: whole on the chest, its skirt swung out before and behind when he bowed"""
    from rough import cut_at,round_foot
    p=next(q for q in G.B.P if q['name']=='coat');i=next(i for i,q in enumerate(G.B.P) if q is p);cut_at(G,p,340.,10.,'pelvis');round_foot(G.B.P[i+1],J['torso'])
def mail_panels(G,pn):
    parted(G,next(q for q in G.B.P if q['name']=='mail'),lambda q:q['uv'][:,0]/620*2*np.pi,pn,OUT)
    for b,u,w,_ in pn: a=np.clip((u+w)/2,-.2,2.);hang_on(G,b,trunk(np.array(a),np.array(346.),0.)*V(.7,1,.7))
def hang_on(G,b,at,shades=True):
    from people import hang as h_
    h_(G,b,at,shades)
def loose_base(G): waist(G);mail_panels(G,[('skirt_b',1.35,3.6,1),('skirt_f',-1.70,.35,2),('skirt_n',.35,1.35,3)]);belt_things(G);loosen(G,'rag','rag',G.rag_at);loosen(G,'wrist','wrist',G.wrist_at)
def greathelm(G):
    HC=V(64,592,16);yw=18.;pt=np.radians(-10);fh=fwd(yw)*np.cos(pt)+UP*np.sin(pt);rh=rgt(yw);uh=np.cross(rh,fh);uh=uh if uh[1]>0 else -uh
    aventail(G,HC-UP*8,fwd(yw),rh,rim=(41,36),under=(-50,60,52),tuck=(2.45,.62,26.))
    def sh(a,h,o=0.):
        k=np.interp(h,[-60,-20,14,48,66],[1.06,1.02,1.0,.93,.86]);c,q=np.cos(a),np.sin(a);rf=(57+o)*k;rs=(48+o)*k;pr=6*np.exp(-np.abs(a)/.22);c2=np.sign(c)*np.abs(c)**(2/2.35);q2=np.sign(q)*np.abs(q)**(2/2.35);return HC+fh*(c2*rf+pr*(c>0))[...,None]+rh*(q2*rs)[...,None]+uh*np.asarray(h,float)[...,None]
    A=lambda U:(U*2-1)*np.pi;out=lambda P:P-HC-uh*((P-HC)@uh)[:,None]
    _b=G.ball;Bl=lambda c,r,m,b,ax=None,**k:_b(c,r,m,b,ax=ax,**k) if ax is None or k.get('name')!='rivet' or ax[2][2]>.40 else None
    fr=lambda a:1-ss(1.12,1.34,np.abs(a))
    dent=lambda a,h:-6.5*np.clip(-np.maximum.reduce([-(h-36)*.9-(a-1.62)*18-8,(h-36)*.75-(a-1.62)*28-9,(a-1.62)*50+(h-36)*.12-10])/7,0,1)-5*np.exp(-((a-.95)/.2)**2-((h+36)/11)**2)
    G.sheet(lambda U,V_:sh(A(U),-52+108*V_,-3.8+1.15*dent(A(U),-52+108*V_)),200,60,1.,BLACK,'head',out=out,closed=True,name='dark',lw=0,tint=0)
    # lower plate, the upper shut over it behind, the sight left between them in front
    X,_=G.sheet(lambda U,V_:(lambda a,h:sh(a,h,dent(a,h)))(A(U),(-54-12*np.exp(-(A(U)/.75)**2))*(1-V_)+(12-5*fr(A(U)))*V_),150,34,3.4,STEEL,'head',out=out,closed=True,name='lower plate',uvs=(330,72),lw=1.25);G.tube(np.vstack([X[0],X[0][:1]]),3.0,STEEL,'head',m=8,name='roll',lw=.8,tb=.05)
    G.sheet(lambda U,V_:(lambda a,h:sh(a,h,3.2+dent(a,h)))(A(U),(5+12*fr(A(U)))*(1-V_)+62*V_),150,30,3.4,STEEL,'head',out=out,closed=True,name='upper plate',uvs=(330,54),lw=1.25,tb=.02)
    G.sheet(lambda U,V_:HC+uh*62+(sh(A(U),0*U+62.,3.2)-HC-uh*62)*V_[...,None]+uh*(7*np.sqrt(np.clip(1-V_**2,0,1)))[...,None],90,14,3,STEEL,'head',out=uh,closed=True,name='crown',uvs=(300,50),lw=1.1,tb=.08);
    X=np.array([sh(np.array(a),np.array(62.),4.) for a in np.linspace(0,2*np.pi,90)]);G.tube(X,2.6,STEEL,'head',m=8,name='roll',lw=.8,tb=.08)
    axs=lambda a,h:(lambda n:np.stack([np.cross(uh,n),uh,n]))(perp(out(sh(np.array([a]),np.array([h])))[0],uh))
    # lips of the sight, and the cross that holds the plates: iron, riveted
    for h,o in ((17.5,5.4),(6.4,2.2)): G.tube(sh(np.linspace(-1.14,1.14,60),np.full(60,h),o),2.6,STEEL,'head',m=8,name='lip',lw=.85,tb=.08)
    def bar(U,V_): return sh((U-.5)*.30*(1+.9*np.exp(-((V_-.0)/.05)**2)+.9*np.exp(-((V_-1)/.05)**2)),-60+122*V_,6.4+1.6*np.cos((U-.5)*3))
    G.sheet(bar,18,60,3,BRASS,'head',out=fh,name='bar',uvs=(20,130),lw=1.05,tb=.16)
    for sgn in (1,-1):
        G.sheet(lambda U,V_:sh(sgn*(.12+1.18*U),(24.5+6*(V_-.5)*2*(1+.8*np.exp(-((U-1)/.05)**2))),6.6+1.1*np.cos((V_-.5)*3)),60,8,2.6,BRASS,'head',out=out,name='bar',uvs=(60,12),lw=1.,tb=-.04)
        for a in (.38,.72,1.06): Bl(sh(np.array(sgn*a),np.array(24.5),8.6),(2.4,2.4,1.5),STEEL,'head',ax=axs(sgn*a,24.5),lw=.55,name='rivet',tb=.1)
    for h in (-52,-36,-18,38,54): Bl(sh(np.array(0.),np.array(float(h)),8.6),(2.8,2.8,2.),STEEL,'head',ax=axs(0,h),lw=.55,name='rivet',tb=.1)
    for a in np.r_[np.linspace(1.5,2*np.pi-1.5,11)]: Bl(sh(np.array(a),np.array(12.),5.),(2.7,2.7,2.),STEEL,'head',ax=axs(a,12.),lw=.55,name='rivet',tb=.05)
    for a in np.linspace(.3,2*np.pi-.3,14): Bl(sh(np.array(a),np.array(55.),4.6),(2.4,2.4,1.8),STEEL,'head',ax=axs(a,55.),lw=.5,name='rivet',tb=.05)
    # breaths on his right side: rows of punched holes, a cross among them
    for i in range(5):
        for j in range(5-(i%2)):
            a=.36+.135*(j+.5*(i%2));h=-9-9.5*i; Bl(sh(np.array(a),np.array(h),.2),(2.7,3.1,.35),BLACK,'head',ax=axs(a,h),lw=.35,name='breath',tint=0,tb=-.6);G.ring(sh(np.array(a),np.array(h),.5),axs(a,h)[2],2.9,3.3,.7,STEEL,'head',n=16,m=5,lw=.2,name='burr',tb=.12)
    Bl(sh(np.array(.56),np.array(11.),-3.5),(4.0,2.4,2.),GLOW,'head',ax=axs(.56,11.),lw=0,name='eye',tint=0)
    # the old cut on the cheek, clear of the sight and the breaths (through them it read as a slip of the pen)
    P=np.array([sh(np.array(a),np.array(h),.35) for a,h in zip(np.linspace(1.62,1.16,16),np.linspace(-6,-34,16))]);w=np.sin(np.linspace(.04,1,16)*np.pi)**.8*1.7+.1;G.tube(P,w,BLACK,'head',rb=.45,up=out(P),m=6,name='cut',lw=0,tint=0);G.tube(P-uh*(w+.5)[:,None],w*.5+.1,STEEL,'head',rb=.6,m=6,name='cut',lw=0,tb=.42,tint=0,grp=901)
    G.stain(sh(np.array(.40),np.array(-42.),3.),10,1.8,.85);G.stain(sh(np.array(1.5),np.array(-50.),3.),9,1.5);G.stain(sh(np.array(.75),np.array(-4.),3.),6,2.)
def arms(G,path):
    LB=path=='last_bastion'
    S,E,Wn=J['upperarm_n'],J['forearm_n'],J['hand_n'];side=r0;up=nrm(E-S)
    LU=Limb(S,E,nrm(f0*.9+r0*.3),r0,[41,40,36,32,29],[40,39,36,32,29]);LF=Limb(E,Wn,nrm(UP*.5+r0*.85),nrm(UP*.85-r0*.5),[30,31,29,24,21],[29,30,28,24,21])
    # quilted sleeve, mail in the armpit
    for L,b in ((LU,'upperarm_n'),(LF,'forearm_n')): G.sheet(lambda U,V_:L.pt(-.03+1.05*V_,U*2*np.pi,-3+2*np.abs(np.sin(U*np.pi*8))**.7),100,34,3,QUILT,b,out=lambda P:P-L.c(((P-L.a)@L.T)/L.L),closed=True,name='sleeve',uvs=(210,110),tb=-.12)
    G.ball(S+V(2,-4,-2),(44,46,40),MAIL,'upperarm_n',nu=60,nv=40,name='voider',lw=1.,tb=-.05)
    # rerebrace and vambrace
    plate(G,LU,.42,.86,-2.9,2.9,3.4,'upperarm_n',prof=lambda v:1.5*np.sin(np.pi*v),roll0=2,roll1=2,name='rerebrace',nu=64);
    LF.keel=2.5;LF.kw=.14;plate(G,LF,.12,.86,-2.95,2.95,3.6,'forearm_n',prof=lambda v:2.5*np.sin(np.pi*v**.8),roll0=2,roll1=1.8,nu=70,nv=26,dents=((.58,.5,.07,3.5),),name='vambrace',lw=1.15);LF.keel=0
    for t in (.30,.64): strap(G,LF,t,-1.5,-.35,5.6,'forearm_n',w=5.5,buck=-.95)
    knee(G,E-nrm(nrm(S-E)+nrm(Wn-E))*4,S-E,Wn-E,-nrm(nrm(S-E)+nrm(Wn-E)),nrm(r0+f0*.25),28.,('upperarm_n','forearm_n'),wing=True,lames=1,keel=6)
    # the shoulder: a dome over the joint, four lames down the arm, each under the one above
    ot=nrm(r0*.9+UP*.42-f0*.05);ax=-up;fr=perp(f0,ax);sd=np.cross(ax,fr);sd=sd if sd@r0>0 else -sd
    def cap(t,p,o,rr=1.): # t from the top of the shoulder down the arm
        th=np.clip(t,0,1)*np.pi/2;R=(50+o)*rr;ra=np.where(t<=1,np.sin(th),1.)*R;hh=np.where(t<=1,np.cos(th)*(44+o),-(t-1)*78);return S+V(-2,-8,2)+ax*hh[...,None]+sd*(np.cos(p)*ra)[...,None]+fr*(np.sin(p)*ra*1.02)[...,None]
    oo=lambda P:P-(S-UP*26+r0*-14)
    if not LB:
        for i in range(4,0,-1):
            t0,t1=.98+(i-1)*.205,1.27+(i-1)*.205;o0=1.5-(i-1)*2.6
            X,_=G.sheet(lambda U,V_:cap(t0+(t1-t0)*V_,(U*2-1)*(2.05-.07*i),o0+2.0*V_),64,8,2.6,STEEL,'upperarm_n',out=oo,name='lame',uvs=(200,20),tint=.12,lw=1.05);G.tube(X[-1],1.6,STEEL,'upperarm_n',m=6,name='roll',lw=.5,tb=.07)
            if i==4 and getattr(G,'lame_on',False): # the lowest runs on round behind the arm and ends out of sight: with the arm up its cut end stood out as a black hook
                m0,m1=len(G.B.P)-2,2.05-.07*i;G.B.P[m0]['grp']=9871;G.B.P[m0+1]['grp']=9872;X,_=G.sheet(lambda U,V_:cap(t0+(t1-t0)*V_,-m1-U*.95,o0+2.0*V_),30,8,2.6,STEEL,'upperarm_n',out=oo,name='lame',uvs=(46,20),tint=G.B.P[m0]['tint'],lw=1.05,grp=9871,rnd=G.B.P[m0]['rnd']);G.tube(X[-1],1.6,STEEL,'upperarm_n',m=6,name='roll',lw=.5,tb=.07,grp=9872,rnd=G.B.P[m0+1]['rnd'])
            for p in (-1.45,.0,1.45): q=cap(np.array(t0+(t1-t0)*.55),np.array(p),o0+3.);n=nrm(sd*np.cos(p)+fr*np.sin(p));G.ball(q,(2.4,2.4,2.4),BRASS,'upperarm_n',lw=.5,name='rivet')
        X,_=G.sheet(lambda U,V_:cap(.02+1.06*V_,(U*2-1)*np.pi*.9*(1-.12*V_),5+2.2*np.exp(-np.abs(U*2-1)/.05)*np.clip(V_*2,0,1)-6*np.exp(-((U-.66)/.06)**2-((V_-.62)/.13)**2)),90,30,3.2,STEEL,'upperarm_n',out=oo,name='pauldron',uvs=(230,80),lw=1.3);G.tube(X[-1],2.8,STEEL,'upperarm_n',m=8,name='roll',lw=.75,tb=.06)
        G.tube(np.array([cap(np.array(.80),np.array(p),6.5) for p in np.linspace(-2.2,2.2,40)]),2.0,STEEL,'upperarm_n',m=8,name='rib',lw=.55,tb=.05)
        G.stain(cap(np.array(.95),np.array(.75),6.),11,2.2,.85);G.stain(cap(np.array(1.5),np.array(.95),3.),6,2.,.85)
    # the mace and the hand on it
    O=V(66,386,146);M=O+.84*(V(142,214,-58) if not LB else V(192,142,-70));a=nrm(M-O);P=lambda t:O+a*t;Lm=np.linalg.norm(M-O)
    G.tube(np.array([P(t) for t in np.linspace(-46,Lm+4,40)]),[7.6,7.4,7.2,7.0],OAK,'mace',m=14,name='haft',lw=1.15,disp=lambda s,p:.6*np.sin(s*31+np.sin(p)*2))
    for i in range(17): t=-38+i*5.6;G.ring(P(t),a+UP*.18,8.6,8.6,2.7,LEATH,'mace',n=24,m=6,name='wrap',lw=.6)
    G.ball(P(-50),(10,8,10),IRON,'mace',ax=np.stack([np.cross(a,UP),a,np.cross(np.cross(a,UP),a)]),name='pommel',lw=1.)
    ux=nrm(np.cross(a,V(0,0,1)));uz=np.cross(ux,a)
    for t,r in ((Lm-50,10.5),(Lm-40,9.5),(Lm+30,11)): G.ring(P(t),a,r,r,3.4,IRON,'mace',n=26,m=8,name='collar',lw=.9)
    G.tube(np.array([P(t) for t in np.linspace(Lm-46,Lm+34,14)]),[9.5,11.5,12,10.5],IRON,'mace',m=16,name='socket',lw=1.,tb=.1);
    pr=np.array([(-38,9.8),(-30,11.5),(-20,16),(-11,25),(-4,38),(1,46),(5,44),(8,33),(14,23),(22,17),(31,11.)])*np.array([.86,.78]);k=len(pr)   # a flange: hollow up from the socket to a beak, hollow down to the crown
    for i in range(6): # six, one of them edge on to us, so that the gaps between them are seen
        an=np.pi/6+np.pi/3*i;d=ux*np.cos(an)+uz*np.sin(an);n=np.cross(a,d);rows=[(lambda f,t:np.array([P(Lm+x)+d*(7+(r-7)*f)+n*t*(1-.25*abs(x)/37) for x,r in pr]))(f,t) for f,t in ((0,3.6),(.72,2.6),(1,.45),(1,-.45),(.72,-2.6),(0,-3.6))];Vv=np.vstack(rows);R_=len(rows);F=[]
        for r_ in range(R_):
            for j in range(k-1): p0,p1=r_*k+j,r_*k+j+1;q0,q1=((r_+1)%R_)*k+j,((r_+1)%R_)*k+j+1;F+=[[p0,p1,q1],[p0,q1,q0]]
        for e in (0,k-1): F+=[[e,(q)*k+e,(q+1)*k+e] if e==0 else [e,(q+1)*k+e,q*k+e] for q in range(1,R_-1)]
        F=orient(Vv-Vv.mean(0),np.array(F));v,fc,N,_=autosmooth(Vv,F,16);G.add(v,fc,STEEL,'mace',N=N,uv=np.stack([v@a,v@d],1),name='flange',lw=1.05,tb=.20,wr=.05,tint=.2,grp=8800+i)
    G.ball(P(Lm+37),(8,9,8),IRON,'mace',ax=np.stack([ux,a,uz]),name='finial',lw=.9)
    G.stain(M+V(6,10,30),13,.5);G.stain(M+V(-16,-14,20),8,1.6)
    k0=len(G.B.P);G.wrist_at=P(-43)
    G.tube(spline([P(-40)+V(0,-4,4),P(-52)+V(-14,-18,6),P(-52)+V(-10,-40,4),P(-46)+V(6,-22,8),P(-38)+V(4,-4,6)],24),1.7,LEATH,'mace',m=6,name='loop',lw=.7);mark(G,'wrist',k0)
    fist(G,O,a,O+V(-33,4,-27),V(-.44,.17,.88),'hand_n',9.6,sc=.98);LC=Limb(lerp(E,Wn,.62),lerp(E,O,.93),nrm(UP*.5+r0*.85),nrm(UP*.85-r0*.5),[23,24,26],[23,24,25]);cuff(G,Limb(lerp(E,O+V(-33,4,-27),1.04),lerp(E,O+V(-33,4,-27),.50),nrm(UP*.5+r0*.85),UP,[22,24],[22,24]),0,1,1.,13,'forearm_n')
    # the far arm, in the door's straps
    S,E,W=J['upperarm_f'],J['forearm_f'],J['hand_f'];L1=Limb(S,E,UP,r0,[38,34,30],[38,34,30]);L2=Limb(E,W,UP,r0,[29,27,22],[29,27,22])
    for L,b in ((L1,'upperarm_f'),(L2,'forearm_f')): G.sheet(lambda U,V_:L.pt(-.05+1.1*V_,U*2*np.pi,-2),50,20,3,QUILT,b,out=lambda P:P-L.c(((P-L.a)@L.T)/L.L),closed=True,name='sleeve',tb=-.15);plate(G,L,.15,.9,-3,3,3,b,roll0=2,roll1=2,name='far plate',tb=-.1)
    knee(G,E,S-E,W-E,-nrm(nrm(S-E)+nrm(W-E)),r0,26.,('upperarm_f','forearm_f'),wing=False,lames=1,keel=5)
    en=DC-DN*13-DW*52+UP*(402 if not LB else 384);G.tube(spline([en+UP*30,en+UP*14-DN*17,en-UP*14-DN*19,en-UP*34],24),9,LEATH,'door',rb=2.4,up=DN,exp=5,name='enarme',lw=1.)
    for i in range(3): G.sheet(lambda U,V_:L1.pt(-.12+i*.16+.24*V_,(U-.5)*5,9-2*i+2*V_),40,8,2.6,STEEL,'upperarm_f',out=lambda P:P-L1.c(((P-L1.a)@L1.T)/L1.L),name='lame',tb=-.05)
# the door faces the enemies, turned to us only so far that its hinges and lock still show (Cole, 2026-12-30; 0 would face us, 90 them)
DYAW=62.;DW=nrm(V(np.cos(np.radians(DYAW)),0,-np.sin(np.radians(DYAW))));DN=nrm(V(np.sin(np.radians(DYAW)),0,np.cos(np.radians(DYAW))));DC=V(197,0,2)
def door(G,path):
    LB=path=='last_bastion';D=lambda x,y,z=0.:DC+DW*np.asarray(x,float)[...,None]+UP*np.asarray(y,float)[...,None]+DN*np.asarray(z,float)[...,None];ax=np.stack([DW,UP,DN]);w=162;n=4;r=G.r;tops=[541,546,539,544] if not LB else [434,426,470,488]
    for i in range(n):
        x=-w/2+w/n*(i+.5);hw=w/n/2-.9;top=tops[i];m=56;ys=np.r_[np.linspace(2,top-10,m),top-5,top-1.5,top];sd=r.random(3)*9
        G.tube(np.array([D(x+.7*np.sin(y*.013+sd[0]),y,0) for y in ys]),np.r_[np.full(m,hw),hw-.6,hw-2,hw-5],OAK,'door',rb=np.r_[np.full(m,9.5),9,8,5.5],up=DN,m=44,exp=9,name='plank',lw=1.15,tint=.24,disp=lambda s,p:.9*np.sin(s*37+sd[1]+2*np.sin(p))*np.abs(np.sin(s*9+sd[2])),rnd=.15+.22*i)
        # splinters where the top was hewn off
        for q in np.linspace(-hw+3,hw-3,7): l=(5+r.random()*11)*(1 if not LB else 1.9);G.tube(np.array([D(x+q,top-7,r.normal()*3),D(x+q+r.normal()*1.5,top+l*.4,0),D(x+q+r.normal()*3,top+l,0)]),[4.2,3,.5],OAK,'door',rb=[5.5,3.5,.5],up=DN,m=7,name='splinter',lw=.75,tb=.12)
    for x in (-w/2+22,w/2-22): pass
    for y in ((70,300,500) if not LB else (70,300,414)): G.tube(np.array([D(-w/2+6,y,-14),D(w/2-6,y,-14)]),12,OAK,'door',rb=5,up=DN,exp=8,m=20,name='ledge',tb=-.2)
    # iron on the foot and up the leading edge
    def shoe(U,V_): a=(U-.5)*2;return D(a*(w/2+2.5),2+20*V_+2.5*np.sin(a*9)*V_,11.5)
    G.sheet(shoe,50,8,2.6,IRON,'door',out=DN,name='kick',uvs=(160,20),lw=1.05)
    for x in np.linspace(-w/2+9,w/2-9,8): G.ball(D(x,12,13.5),(3,3,2.2),IRON,'door',ax=ax,lw=.6,name='nail',tb=.1)
    # three strap hinges, forged: a barrel, a tapering strap, a split leaf at the end
    for k,y in enumerate((118,296,462) if not LB else (118,296,420)):
        if LB and k==1: x1=10
        else: x1=w/2-16
        xs=np.linspace(-w/2-3,x1,40);t=(xs-xs[0])/(xs[-1]-xs[0]);dy=1.2*np.sin(xs*.05+k)
        G.tube(np.array([D(x,y+d,12.6) for x,d in zip(xs,dy)]),10.5-4.6*t,IRON,'door',rb=3.0,up=DN,exp=5,m=16,name='hinge',lw=1.15,tb=-.02)
        if x1>20:
            for sg in (1,-1): G.tube(spline([D(x1-6,y,13),D(x1+4,y+sg*5,13),D(x1+9,y+sg*13,13),D(x1+2,y+sg*18,13),D(x1-4,y+sg*14,13)],16),[4.4,4,3.4,2.6,1.6],IRON,'door',rb=2.4,up=DN,m=9,name='leaf',lw=.95)
            G.tube(np.array([D(x1-4,y,13),D(x1+6,y,13.4),D(x1+15,y,12.5)]),[5,5.6,.8],IRON,'door',rb=[3,2.6,.8],up=DN,m=9,name='leaf',lw=.95)
        G.tube(np.array([D(-w/2-7,y-13,6),D(-w/2-7,y+13,6)]),7.4,IRON,'door',m=16,name='barrel',lw=1.1);
        for h in (-13,13): G.ball(D(-w/2-7,y+h,6),(5,3.5,5),IRON,'door',name='pin',lw=.8)
        for x in np.linspace(-w/2+14,x1-12,5): G.ball(D(x,y+1.2*np.sin(x*.05+k),16),(3.5,3.5,2.6),IRON,'door',ax=ax,lw=.65,name='nail',tb=.14)
        for x in (-30,14): G.stain(D(x,y-12,9),11,2.2,.30,1)
    # lock plate, ring and its rose
    def lk(p): q=(p-D(-w/2+24,205,11))@ax.T;d=np.maximum(np.maximum(np.abs(q[:,0])-13+1.5*np.cos(q[:,1]*.16),np.abs(q[:,1])-27),np.abs(q[:,2])-2.6);h=np.minimum(np.hypot(q[:,0],q[:,1]-4)-4.2,np.maximum(np.abs(q[:,0])-2-.10*(4-q[:,1]),np.maximum(q[:,1]-4,-q[:,1]-11)));return np.maximum(d,-h)
    c=D(-w/2+24,205,11);G.sdf(lk,c-32,c+32,1.1,IRON,'door',name='lock',lw=1.1);G.tube(np.array([D(-w/2+24,192,9.8),D(-w/2+24,216,9.8)]),7,BLACK,'door',rb=.7,up=DN,name='keyhole',lw=0,tint=0)
    for x,y in ((-10,22),(10,22),(-10,-22),(10,-22)): G.ball(D(-w/2+24+x,205+y,14),(2.4,2.4,1.8),IRON,'door',ax=ax,lw=.5,name='nail',tb=.1)
    c=D(38,386,11);a=np.linspace(0,2*np.pi,33);G.sheet(lambda U,V_:c+(DW*np.cos(U*6.283)[...,None]+UP*np.sin(U*6.283)[...,None])*((17+2.6*np.cos(U*6.283*6))*V_)[...,None]+DN*(4.5*(1-V_**2)+1)[...,None],60,8,2.4,IRON,'door',out=DN,closed=True,name='rose',uvs=(90,18),lw=1.05)
    G.tube(np.array([c+DN*2,c+DN*12]),5.4,IRON,'door',m=12,name='eye',lw=.9);G.ring(c+DN*10-UP*21,nrm(DN+UP*.10),20,22,3.5,IRON,'door',n=44,m=10,name='ring',lw=1.1,ref=DW)
    # the red strip, knotted on the ring
    kx=c+DN*13-UP*42+DW*3;G.ball(kx,(8,8.5,6.5),RED,'door',ax=ax,name='knot',lw=1.);G.ring(kx,nrm(DW+UP*.3),7,7,3.0,RED,'door',n=22,m=8,name='turn',lw=.8)
    G.rag_at=kx.copy();k0=len(G.B.P)
    for dx,l,ph in ((4,132,0.),(-8,84,2.)):
        def rib(U,V_): x=(U-.5)*(15+4*np.sin(V_*3));y=-6-l*V_-4*np.abs(U-.5)*2*ss(.93,1,V_)*3;return kx+DW*(dx*V_**.6+x+5*np.sin(V_*5+ph))[...,None]+UP*y[...,None]+DN*(1+3.5*np.sin(V_*7+U*4+ph)+3*np.sin(U*6.28))[...,None]
        G.sheet(rib,16,60,1.4,RED,'door',out=DN,name='strip',uvs=(15,l),lw=1.05)
    mark(G,'rag',k0)
    # the tally of kills, cut with a knife; gouges; a bolt's stump
    y=418 if not LB else 374
    # few strokes, wide apart, no two alike: on a door turned to the enemies a crowd of them runs into a black comb
    for x,u_,v_,s in ((-60,17,-12,1.6),(-43,14,-17,-.8),(-27,19,-11,.9),(-10,13,-15,-1.8),(17,16,-14,1.2),(35,12,-18,-.6),(None,0,0,0)):
        A_,B_=((-70,-9),(1,8)) if x is None else ((x+s,u_),(x-s,v_))
        t=np.linspace(0,1,12);Q=lambda o,z:np.array([D(A_[0]+(B_[0]-A_[0])*q+o+.7*np.sin(q*5+u_),y+A_[1]+(B_[1]-A_[1])*q,z) for q in t]);w_=1.7*np.sin(np.pi*(.10+.86*t))**.6
        G.tube(Q(0,9.6),w_,BLACK,'door',rb=.8,up=DN,m=6,name='tally',lw=.3,tint=0);G.tube(Q(2.0,9.7),w_*.5,OAK,'door',rb=.6,m=5,name='tally',lw=0,tb=.42,tint=0)
    for x,y,l,an in ((-8,250,34,-1.0),(48,170,46,-.8),(-50,350,24,.5),(20,520 if not LB else 330,30,-.5),(-20,60,26,.3)):
        d=DW*np.cos(an)+UP*np.sin(an);e=DW*-np.sin(an)+UP*np.cos(an);t=np.linspace(-1,1,14);P=np.array([D(x,y,9.7)+d*q*l/2 for q in t]);w_=(np.sqrt(1-t**2)*1.5+.15)*(1+.5*np.sin(t*9+x));P=P+e*(1.1*np.sin(t*3+y))[:,None];G.tube(P,w_,BLACK,'door',rb=.5,up=DN,m=8,name='gouge',lw=.35,tint=0);pass
    b=D(-28,476 if not LB else 396,8);d=nrm(-DW*.45+UP*.42+DN*.8);G.tube(np.array([b,b+d*36]),3.1,OAK,'door',m=9,name='bolt',lw=.95,tb=.1);G.tube(np.array([b+d*34,b+d*41+UP*1.5,b+d*46-UP*1]),[3,1.8,.4],BONE,'door',m=6,name='stump',lw=.7)
    # his hand has been down it, wet
    for i,(x,y) in enumerate(((2,322),(11,329),(20,330),(29,325))): G.stain(D(x,y-22,10),8.5,5.5+i%2)
    G.stain(D(15,290,10),17,2.4);G.stain(D(-34,250,10),9,2.);G.stain(D(-14,170,10),7,1.5);G.stain(D(52,100,10),13,1.);G.stain(D(-20,18,10),60,.1,.8,1);G.stain(D(45,14,10),55,.1,.8,1)
def bedroll(G):
    # the strap it hangs by: from the roll over the near shoulder, across the breastplate, to the far hip
    n_=60;a_=np.linspace(1.35,-1.15,n_);h_=np.interp(a_[::-1],[-1.15,-.3,.4,1.35],[392,428,468,530])[::-1];P=np.array([trunk(np.array(a),np.array(h),20.5+3*np.cos(a*.8)) for a,h in zip(a_,h_)]);G.tube(P,6.4,LEATH,'torso',rb=1.9,up=OUT(P),exp=4,m=14,name='sling',lw=.95,tb=.05,cap=False);k_=27;buckle(G,P[k_]+nrm(OUT(P[k_:k_+1]))[0]*2,(lambda T,o:np.stack([T,np.cross(o,T),o]))(nrm(P[k_+1]-P[k_-1]),nrm(OUT(P[k_:k_+1]))[0]),'torso',7,8)
    c=trunk(np.array(np.pi+.05),np.array(548.),30.);d=nrm(r0*.80+UP*.34-f0*.25);G.tube(np.array([c+d*t for t in np.linspace(-62,62,40)]),29,QUILT,'bedroll',m=44,name='roll',lw=1.25,disp=lambda s,p:1.6*np.sin(p*3+s*4)-4.5*(np.exp(-((s-.24)/.03)**2)+np.exp(-((s-.76)/.03)**2)),tb=-.02,hatch=1.2)
    e=c+d*62.5;ax1=perp(UP,d);ax2=np.cross(d,ax1);t=np.linspace(0,4.6*np.pi,120);G.tube(e+np.outer(np.cos(t)*(3+t/14.5*24),ax1)+np.outer(np.sin(t)*(3+t/14.5*24),ax2),2.4,QUILT,'bedroll',m=7,name='turns',lw=.9,tb=.12)
    for t in (-32,32): 
        for k in (0,5.5): G.ring(c+d*(t+k),d,27.5,27.5,2.9,HEMP,'bedroll',n=40,m=8,name='rope',lw=.8,tb=.1)
def drop(M,d):
    b=list(M['bones']);up=[i for i,n in enumerate(b) if n.split('_')[0] not in ('thigh','shin','foot','door','rag')];w=M['W'][:,up].sum(1);M['V'][:,1]-=d*w
    for r in M['ST0']:
        if r[2]>230 and r[1]<125: r[2]-=d
def lean(M,deg,LO=315.):
    """the upper body turned about the hips"""
    w=M['W'][:,[list(M['bones']).index(b) for b in ('torso','head','upperarm_f','forearm_f','hand_f','upperarm_n','forearm_n','hand_n','mace','bedroll','back','wrist','banner','arm_tail')]].sum(1);w=np.where(M['V'][:,1]<310,0,w);a=-np.radians(deg)*w*ss(305,410,M['V'][:,1]);c,q=np.cos(a),np.sin(a);o=np.array([0,315.])
    for k,z in (('V',o),('N',np.zeros(2))): x,y=M[k][:,0]-z[0],M[k][:,1]-z[1];M[k]=np.stack([c*x-q*y+z[0],q*x+c*y+z[1],M[k][:,2]],1).astype(np.float32)
    a=-np.radians(deg)
    for r in M['ST0']:
        if r[2]>380 and r[1]<125: x,y=r[1]-o[0],r[2]-o[1];r[1],r[2]=np.cos(a)*x-np.sin(a)*y+o[0],np.sin(a)*x+np.cos(a)*y+o[1]
def ragged(n,r,lo,hi): return lo+(hi-lo)*r.random(n)
LBD,LBL=30.,11.   # the last man stands lower and bowed over his door
def make(path='base'):
    global G
    J.update({k:v.copy() for k,v in J0.items()})
    if path=='last_bastion': J.update(thigh_n=V(-22,292,34),shin_n=V(-26,160,64),foot_n=V(-142,50,44),thigh_f=V(30,292,-34),shin_f=V(122,180,-26),foot_f=V(94,54,-34))
    G=Fig(BONES,{'base':11,'last_bastion':71}[path]);T=time.time();parts=[lambda:body(G,path),lambda:legs(G,path),lambda:arms(G,path),lambda:door(G,path)]
    if path=='base': parts+=[lambda:greathelm(G),lambda:bedroll(G)]
    else:
        import last_bastion as LBm; parts+=[lambda:LBm.dress(G)]
    for p in parts: p()
    for sfx in 'nf':
        A=J['foot_'+sfx]
        for d,q in ((0,30),(50,34),(95,26)): G.stain(V(A[0]+d,4,A[2]),q,.2,.75,1)
        G.stain(lerp(J['shin_'+sfx],A,.8)+V(6,0,20 if sfx=='n' else 0),30,1.,.5,1)
    for q in G.B.P:
        w=q['W'].sum(0);n=G.B.bn[int(w.argmax())]
        if n in ('upperarm_f','forearm_f','hand_f'): q['tb']=q['tb']+.30
        elif n in ('thigh_f','shin_f'): q['tb']=q['tb']+(.27 if q['name'] in ('cop','lame') else .16)
    loose_base(G) if path=='base' else LBm.loose_things(G)
    M=G.B.pack();M['ST0']=G.st;M['J']={k:v.copy() for k,v in J.items()};settle(G,M);M['PIV']={}
    if path=='last_bastion': # where his joints are once he has sunk and leaned (drop, lean below)
        for k,p in M['J'].items():
            p=p.copy()
            if k.split('_')[0] not in ('thigh','shin','foot','door','rag'): p[1]-=LBD
            if k in ('wrist','banner','arm_tail','torso','head','upperarm_f','forearm_f','hand_f','upperarm_n','forearm_n','hand_n'): a_=-np.radians(LBL)*ss(305,410,p[1]);x_,y_=p[0],p[1]-315;p[0],p[1]=np.cos(a_)*x_-np.sin(a_)*y_,np.sin(a_)*x_+np.cos(a_)*y_+315
            M['PIV'][k]=p
    O_=V(66,386,0) if path=='base' else None
    if O_ is None: y_=386-LBD-315;a_=-np.radians(LBL)*ss(305,410,386-LBD);O_=V(np.cos(a_)*66-np.sin(a_)*y_,np.sin(a_)*66+np.cos(a_)*y_+315,0)
    M['PIV']['mace']=O_;M['BOX']=(-235,360,-26,735)
    drop(M,LBD) or lean(M,LBL) if path=='last_bastion' else None;M['ST']=np.array(G.st,np.float32);print(path,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
if __name__=='__main__': run(make,sys.argv)
