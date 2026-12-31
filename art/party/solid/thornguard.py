"""The Thornguard: the Bulwark who does penance with his body. python3 thornguard.py thornguard [px]     (OUT=<dir> in the same command)

Who: a man of the garrison who holds that every blow is owed. He takes it, and what strikes him bleeds. He plays thorns: whoever hits him is hurt.
What is on him and what it is in truth:
- a great helm of about 1300 (the base's), a coarse sack drawn over it and tied at the neck with cord; a slit torn where the sight is. The flat crown, the
  brow and the ridge of the face must be felt under the cloth. Flat and round-cornered, brown: never a pointed hood.
- a crown of forged thorns, two rods twisted, set down over the sack so that it bites into the folds.
- sackcloth to the knee over quilt and mail, girdled with cord, patched, torn at the hem. The near sleeve is torn off for the penance: the arm is bare.
- a briar of iron wound round the upper arm, closed on itself; it bleeds where it bites.
- a chain crossed over breast and back, shut with a padlock; from its ring behind goes the chain to a field stone he drags.
- a scourge of knotted cords in the girdle; a barbed band above the knee; gadlings drawn out to spikes, as on the Black Prince's gauntlets.
- the door, spikes driven through it from behind and into its broken top.
What was wrong in the drawing: sack like a paper bag, arm a log, chain that hung from nothing, spikes stuck on the door's edge like a saw."""
from rough import *
from bulwark import *
import bulwark as BW
from people import give,hang,settle,parted,places
from studio import run
FIG='thornguard'
ORDER=[('00_chain','chain'),('00_stone','stone'),('01_upperarm_f','forearm_f'),('01_shoulder_f','upperarm_f'),('04_foot_f','foot_f'),('02_thigh_f','thigh_f'),('03_shin_f','shin_f'),('07_foot_n','foot_n'),('05_thigh_n','thigh_n'),('06_shin_n','shin_n'),('08_torso','torso'),('09_pelvis','pelvis'),('09_skirt_b','skirt_b'),('09_skirt_f','skirt_f'),('09_skirt_n','skirt_n'),('09_girdle','pelvis'),('09_girdle_a','girdle_a'),('09_girdle_b','girdle_b'),('09_lashes','lashes'),('09_scourge','scourge'),('09_knot','pelvis'),('11_head','head'),('12_lock','lock'),('12_chain','chain_n'),('12_door','door'),('12_rag','rag'),('13_upperarm_n','upperarm_n'),('14_torso','collar'),('15_forearm_n','forearm_n'),('16_mace','mace'),('17_hand_n','hand_n')]
NEW=('09_skirt_b','09_skirt_f','09_skirt_n','09_girdle','09_girdle_a','09_girdle_b','09_lashes','09_scourge','09_knot','12_rag','12_chain','12_lock')
_SK=dict(g=.35,z=.5,max=7.,i=.5,f=2.2);_CO=dict(g=.7,max=20.,i=.7)
RIGS={FIG:dict(unseen=dict(calm=True),plain=('pelvis','skirt_b','skirt_f','skirt_n'),soft=dict(upperarm_n=0.,forearm_n=20.),z=places(ORDER,NEW,dict({n:i for i,(n,_) in enumerate([q for q in ORDER if q[0] not in NEW][1:])},**{'00_chain':0,'00_stone':.5})),new=NEW,free={'far leg':.6},key='bulwark__thornguard',order=ORDER,whole=('13_upperarm_n','15_forearm_n','17_hand_n')+tuple(n for n in NEW if n not in ('09_girdle','09_knot','12_chain')),rigbone=dict(collar='torso',chain='pelvis',chain_n='torso'),group=dict(stone='stone',chain='stone',collar='body',chain_n='body',rag='door'),
 pick={'09_girdle':('girdle','ring'),'09_knot':('girdle knot','lashing')},leave={'09_pelvis':('girdle','ring','girdle knot','lashing')},
 loose=dict(skirt_b=('pelvis','cloth',_SK),skirt_f=('pelvis','cloth',_SK),skirt_n=('pelvis','cloth',_SK),girdle_a=('pelvis','strand',_CO),girdle_b=('pelvis','strand',_CO),scourge=('pelvis','weight',dict(g=.7,max=13.,i=.5)),lashes=('scourge','strand',dict(g=.6,max=16.,i=.7)),lock=('torso','weight',dict(g=.95,max=28.,i=.5)),rag=('door','cloth',dict(g=.6,max=24.))))}
SACK,SHIRT,TAN=QUILT,35,26
# ---- the head
HC=V(60,602,16);HY=20.;HP=np.radians(-13);FH=fwd(HY)*np.cos(HP)+UP*np.sin(HP);RH=rgt(HY);UH=np.cross(RH,FH);UH=UH if UH[1]>0 else -UH
hout=lambda P:P-HC-UH*((P-HC)@UH)[:,None]
def sh(a,h,o=0.):
    a,h=np.broadcast_arrays(np.asarray(a,float),np.asarray(h,float));k=np.interp(h,[-60,-20,14,48,66],[1.06,1.02,1.0,.93,.86]);c,q=np.cos(a),np.sin(a);rf=57*k+o;rs=48*k+o;c2=np.sign(c)*np.abs(c)**(2/2.35);q2=np.sign(q)*np.abs(q)**(2/2.35);return HC+FH*(c2*rf)[...,None]+RH*(q2*rs)[...,None]+UH*h[...,None]
def helm_under(G):
    A=lambda U:(U*2-1)*np.pi
    G.sheet(lambda U,V_:sh(A(U),-54+(61-3)*V_,0.),90,10,3,IRON,'head',out=hout,closed=True,name='lower plate',uvs=(330,60),tb=.05)
    G.sheet(lambda U,V_:sh(A(U),17+45*V_,.5),90,8,3,IRON,'head',out=hout,closed=True,name='upper plate',uvs=(330,45),tb=.05)
    G.sheet(lambda U,V_:sh(A(U),-50+108*V_,-4.),60,8,1,BLACK,'head',out=hout,closed=True,name='dark',lw=0,tint=0)
    for h,o in ((17.5,2.4),(3.8,1.6)): G.tube(sh(np.linspace(-1.02,1.02,60),np.full(60,h),o),2.2,IRON,'head',m=8,name='lip',lw=.8,tb=-.12)
    G.ball(sh(np.array(.56),np.array(10.5),-1.5),(4.6,2.8,2.),GLOW,'head',ax=np.stack([np.cross(UH,FH),UH,FH]),lw=0,name='eye',tint=0)
TIE=-76.;CROWN=33.;NKF,NKS=37.,34.
def CREASE(G):
    """the sack's soft folds get no line of their own (they broke into dashes): its normals are smoothed until no crease is sharp enough for the pen"""
    p=G.B.P[-1];F=p['F'];N=p['N'].copy();e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);e=e[(N[e[:,0]]*N[e[:,1]]).sum(1)>-.2]
    for _ in range(5):
        for k in range(3): N[:,k]=(N[:,k]+np.bincount(e[:,0],N[e[:,1],k],len(N))/np.maximum(np.bincount(e[:,0],minlength=len(N)),1))
        N=nrm(N)
    p['N']=N
def sack(G):
    r=np.random.default_rng(3);A=lambda U:(U*2-1)*np.pi
    dr=[(.95,.35,.10,5.),(1.9,1.25,.13,5.5),(2.75,2.2,.12,5.),(.18,.62,.08,3.6),(-.5,.05,.10,4.),(-1.6,-1.1,.14,4.),(2.4,1.75,.09,3.5),(1.35,.95,.07,3.2)]   # drag folds: from the crown's rim they run together toward the tie. (place above, below, width, height)
    gp=np.sort(r.uniform(-np.pi,np.pi,17))
    def off(a,h):
        o=5.2+1.3*np.sin(a*3+h*.05)+.9*np.sin(a*7-h*.09+1);t=np.clip((62-h)/140,0,1)
        for a0,a1,w,m in dr: c=a0+(a1-a0)*t**.8;d=np.abs((a-c+np.pi)%(2*np.pi)-np.pi);w_=w*(1.05-.35*t);o=o+1.25*m*np.exp(-(d/w_)**2)*ss(0,.16,t)*(1-.35*ss(.75,1.,t))-.9*np.exp(-((d-w_*2.1)/(w_*1.2))**2)*ss(.05,.3,t)
        g=sum(np.exp(-(((a-q+np.pi)%(2*np.pi)-np.pi)/(.115+.03*np.sin(i*2.)))**2)*(1+.4*np.sin(i*5.1)) for i,q in enumerate(gp));o=o+ss(-14,TIE,h)*(4.8*g-1.2)+5.5*np.exp(-((h+58)/13)**2)
        o=o+2.6*np.exp(-np.abs(a)/.13)*ss(60,40,h)*ss(-62,-40,h)   # the bar down the face
        o=o+2.2*np.exp(-((h-19)/3.4)**2)*(np.cos(a)>.2)   # the brow
        cr=CROWN+2.5*np.sin(a*2+.6);o=lerp_(o,np.minimum(o,2.4),np.exp(-((h-cr)/5.)**2))+1.6*np.exp(-((h-cr-10)/5.)**2)+2.2*np.exp(-((h-cr+11)/6.)**2)*(.6+.4*np.sin(a*9+2))
        return np.maximum(o,1.6)
    hem=np.interp(np.linspace(0,1,240),np.linspace(0,1,31),r.uniform(0,1,31)**1.4)
    def fn(U,V_):
        a=A(U);X=np.empty(U.shape+(3,));q=V_/.15;i=V_<.15
        # over the flat crown: a shallow hollow between the round corners, the cloth pulled to the back
        rq=np.sin(np.clip(q,0,1)*np.pi/2);h=62.+8*np.sqrt(np.clip(1-rq**6,0,1))-2.8*np.exp(-(rq/.55)**2)+1.6*np.sin(a*2+rq*5)*rq*(1-rq)*2;top=sh(a,np.where(i,62.,62.),0.);e=off(a,np.full(a.shape,62.));c0=HC+UH*0;P=sh(a,62.,e)-UH*62;P=c0+(P-c0)*rq[...,None]+UH*h[...,None];X[i]=P[i]
        j=(V_>=.15)&(V_<.68);t=(V_-.15)/.53;h=62+(-60-62)*t;P=sh(a,h,off(a,h));X[j]=P[j]
        # below the helm it goes in to the cord
        nk=lambda al,o,h_:HC+UH*np.asarray(h_,float)[...,None]-FH*6+FH*(np.cos(al)*(NKF+o))[...,None]+RH*(np.sin(al)*(NKS+o))[...,None]
        k=(V_>=.68)&(V_<.80);t=np.clip((V_-.68)/.12,0,1);p0=sh(a,-60.,off(a,np.full(a.shape,-60.)));g_=off(a,np.full(a.shape,TIE+4.))-5.;p1=nk(a,g_*.8,np.full(a.shape,TIE));m_=sh(a,-73.,off(a,np.full(a.shape,-70.))-1.);w=t[...,None];P=(1-w)**2*p0+2*w*(1-w)*m_+w**2*p1;X[k]=P[k]
        l=V_>=.80;t=np.clip((V_-.80)/.20,0,1);hm=np.interp(U,np.linspace(0,1,240),hem);ar_=np.exp(-((a-1.38)/.72)**2);bk_=1-ss(1.7,2.3,np.abs(a));far_=(1-ss(-.62,-.16,a))*ss(-3.0,-2.3,a);lo=trunk(a,np.full(a.shape,496.)-30*hm-10*np.cos(a-.5)+6*np.sin(a*2+1)+46*ar_+44*far_,17+12*bk_-15*far_+4.5*np.sin(a*9+1)+3*np.sin(a*17+1)-30*ar_);mi=trunk(a,546.+0*a,21+11*bk_+5*np.sin(a*9+.6)-24*ar_);w=t[...,None];P=(1-w)**2*p1+2*w*(1-w)*(mi*.7+p1*.3)+w**2*lo;X[l]=P[l]
        return X
    G.sheet(lambda U,V_:fn(U,.798+.202*V_),330,44,2.4,SACK,'torso',out=lambda P:P-(HC-UH*150)-P*0+V(0,0,0),closed=True,name='sack skirt',uvs=(420,70),lw=1.2,tb=-.05)
    nu,nv=260,130;X,_=G.sheet(lambda U,V_:fn(U,V_*.802),nu,nv,2.2,SACK,'head',out=lambda P:P-(HC-UH*10),closed=True,name='sack',uvs=(340,230),lw=1.25,tb=.03);CREASE(G);p=G.B.P[-1]
    # the slit: torn, not cut. Its faces go, front and back of the cloth
    u=np.tile(np.linspace(0,1,nu,endpoint=False),nv);v=np.repeat(np.linspace(0,1,nv),nu);a=np.tile(A(u),2);h=np.tile(62-122*(v*.802-.15)/.53,2);z=np.interp(a,np.linspace(-1.2,1.3,46),r.normal(size=46))
    in_=(a>.16)&(a<1.0)&(np.abs(h-10.3-1.2*np.sin(a*5))<(5.6+1.6*z)*np.clip(1-np.abs((a-.63)/.47),0,1)**.42);p['F']=p['F'][in_[p['F']].sum(1)<2]
    # threads across it and out of it, (no stitches over the top: edge on, they read as a piece of rope)
    for q,l in ((.30,8),(.96,15)): s=sh(np.array(q),np.array(16.),6.5);G.tube(spline([s,s-UH*l*.5+FH*1.5*np.cos(q)+RH*(1.5*np.sin(q)+1),s-UH*l+RH*(r.normal()*2)],8),.75,HEMP,'head',m=5,name='thread',lw=.4,tb=.15)
    # a patch on the cheek with great stitches
    def pat(U,V_): a=1.62+(U-.5)*.50+.03*np.sin(V_*7);h=-6-34*V_+2*np.sin(U*8);return sh(a,h,off(a,h)+2.0+.5*np.sin(U*9)*np.sin(V_*8))
    X,_=G.sheet(pat,30,26,1.6,LINEN,'head',out=hout,name='patch',uvs=(26,34),lw=.95,tb=-.16)
    for row,sg in ((X[0],1),(X[-1],-1),(X[:,0],2),(X[:,-1],-2)):
        for k in np.linspace(.12,.88,4): c=row[int(k*(len(row)-1))];d=UH*(3.4*sg) if abs(sg)==1 else np.cross(UH,nrm(hout(c[None])[0]))*(1.7*sg);n=nrm(hout(c[None])[0]);G.tube(np.array([c-d+n*.2,c+n*1.7,c+d+n*.2]),.95,HEMP,'head',m=5,name='stitch',lw=.45,tb=.12)
    # the cord at the neck, twice round, knotted, its ends down
    n=120;al=np.linspace(0,2*np.pi,n);nk=lambda a,o,h:HC+UH*h[...,None]-FH*6+FH*(np.cos(a)*(NKF+o))[...,None]+RH*(np.sin(a)*(NKS+o))[...,None]
    I=caster(G,('head','torso'),skip=('thread','stitch','smock','coat'));C0=HC+UH*TIE-FH*6
    for k in (0,1): P=nk(al,8.,TIE+3-6.4*k+1.2*np.sin(al+k*2));d=P-C0;d-=UH[None]*(d@UH)[:,None];laid(G,lie(I,P,d,1.6,back=40,sm=5,closed=True),3.6,'head',tb=.12,closed=True,name='tie')
    kn=nk(np.array(.72),np.array(13.),np.array(TIE-1.));kd=nrm(FH*np.cos(.72)+RH*np.sin(.72));G.ball(kn,(6.4,7.2,5.6),HEMP,'head',ax=np.stack([np.cross(UH,kd),UH,kd]),name='knot',lw=.9,tb=.1);G.ring(kn+kd*1.5,nrm(np.cross(UH,kd)+UH*.5),6.2,5.6,2.5,HEMP,'head',n=22,m=8,name='knot',lw=.7,tb=.12)
    for s,l in ((1,44),(-1,30)): x=np.cross(UH,kd)*s;laid(G,spline([kn+kd*2,kn+x*7+kd*7-UP*5,kn+x*9+kd*8-UP*l*.55,kn+x*7+kd*6-UP*l],20),2.7,'head',tb=.12,name='tie',fray=5,seed=s+3)
    return off
def lerp_(a,b,t): return a*(1-t)+b*t
def crown(G,off):
    """set down hard: it lies in the cloth, its ends twisted together behind"""
    a=np.linspace(-np.pi,np.pi,160);h=CROWN+2.5*np.sin(a*2+.6);P=sh(a,h,off(a,h)+2.2);o=nrm(hout(P)+UH*20);t=briar(G,P,3.6,'head',o,step=26.,l=33.,seed=5,lw=1.,tb=.06,tr=4.4)
    e=sh(np.array(2.9),np.array(CROWN),7.);c=nrm(np.cross(UH,hout(e[None])[0]));
    for k in range(5): G.ring(e+c*(k*4.4-9),c,6.6,6.6,1.9,IRON,'head',n=20,m=7,name='twist',lw=.6)
    for q in (.10,.62,1.05,1.62,2.2,-.5): G.stain(sh(np.array(q),np.array(CROWN-7.),7.),4.6,6.+3*np.sin(q*9),.9)
# ---- the body
CX,CY,CA=.70,486.,50.   # where the chains cross
def smock(G):
    r=np.random.default_rng(21);n=300;SE=347.;K=np.linspace(0,1,34);cut=r.uniform(0,1,34)**1.6;cut[-1]=cut[0]
    from scipy.interpolate import PchipInterpolator as PI;cf=PI(K,cut);fz=np.r_[r.uniform(-1,1,260)]
    tear=lambda a:sum(d*np.exp(-np.abs(((a-c+np.pi)%(2*np.pi)-np.pi)/w)**1.3) for c,w,d in ((.30,.06,52),(1.32,.05,40),(2.3,.09,34),(-.9,.08,40),(1.85,.03,20)))
    hem=lambda a:cf((a/(2*np.pi))%1)*30+2.2*np.interp((a/(2*np.pi))%1,np.linspace(0,1,260),fz)+186+tear(a)-6*np.cos(a-2.4)
    pl=[(.05,.05),(.34,.07),(.62,.05),(.98,.08),(1.22,.05),(1.58,.07),(1.9,.06),(2.3,.09),(2.75,.07),(3.4,.1),(4.0,.09),(4.7,.09),(5.3,.08),(5.8,.07)]
    def folds(a,h,sk):
        o=0.
        for i,(c,w) in enumerate(pl):
            c_=c+(.05*np.sin(i*2.4)*(h-SE)/60 if sk else .10*np.sin(i*1.7)*(h-SE)/90);d=(a-c_+np.pi)%(2*np.pi)-np.pi;w_=w*(1+(1.3 if sk else 1.1)*np.clip(np.abs(h-SE)/140,0,1));o=o+(1+.35*np.sin(i*3.3))*(np.exp(-(np.abs(d)/w_)**1.4)-.8*np.exp(-((d-w_*1.5)/(w_*.8))**2))
        return o
    def at(a,h,lift=0.):
        a,h=np.broadcast_arrays(np.asarray(a,float),np.asarray(h,float));sk=h<SE;q=np.clip((SE-h)/150,0,1);u=np.clip((h-SE)/60,0,1)
        up=12+7.5*np.exp(-((h-SE-15)/13)**2)*(.75+.35*np.sin(a*5+1))+5.*folds(a,h,False)*(1-ss(50,150,h-SE)*.8)*ss(0,14,h-SE)+2.6*np.sin(a*4+h*.035)*ss(20,80,h-SE)+2.8*ss(400,470,h)
        dn=11+13*q**.7+(7+9*q)*folds(a,h,True)*ss(0,26,SE-h)+3*np.sin(a*5+.4)*q
        up=up-8*ss(468,505,h);o=np.where(h<SE,dn,up);o=o-3.2*np.exp(-((h-SE)/6.5)**2);arm=np.exp(-((a-1.6)/.55)**2)*ss(385,440,h)   # flat under the arm
        for s_ in (1,-1): z=(h-(CY+CA*np.sin(a-CX)*s_))/7.;o=o-3.2*np.exp(-z**2)*(h>SE+30)+1.6*np.exp(-((np.abs(z)-1.9)/.8)**2)*(h>SE+30)   # the chain bites into it
        return trunk(a,h,np.maximum(o-20*arm,7.-18*arm)+lift)
    ph=2*np.pi;top=lambda a:507-10*np.exp(-(a/.55)**2)
    def upper(U,V_): # below the girdle it goes on in a round about the waist's joint: when he falls, its cut end stood out behind like a torn board
        a=U*ph;v=V_*1.2;P=at(a,top(a)+(SE-5-top(a))*np.minimum(v,1.));t=np.clip((v-1)/.2,0,1);k=np.sqrt(np.clip(1-(t*.98)**2,0,1));c=V(8,0,0);P[...,0]=c[0]+(P[...,0]-c[0])*k;P[...,2]*=k;P[...,1]-=t*58;return P
    G.sheet(upper,n,84,2.4,SHIRT,'torso',out=OUT,closed=True,name='smock',uvs=(560,204),lw=1.2,tb=-.15)
    G.sheet(lambda U,V_:(lambda a:at(a,SE+5+(hem(a)-SE-5)*V_))(U*ph),n+80,70,2.4,SHIRT,'pelvis',out=OUT,closed=True,name='smock skirt',uvs=(560,150),lw=1.2,tb=-.15)
    # threads out of the torn hem
    for i in range(34): a=r.uniform(-.5,3.0);p=at(a,hem(np.array(a))+1.);l=r.uniform(5,15);G.tube(spline([p,p-UP*l*.5+f0*r.normal()*2+r0*r.normal()*2,p-UP*l+f0*r.normal()*4],7),.8,SHIRT,'pelvis',m=5,name='thread',lw=.4,tb=.05)
    # patches, stitched
    for a0,h0,w,l,b,m,t in ((.92,296,.40,40,'pelvis',LINEN,-.20),(2.0,262,.34,34,'pelvis',HEMP,-.05)):
        X,_=G.sheet(lambda U,V_:at(a0+(U-.5)*w*(1+.1*np.sin(V_*5)),h0+(.5-V_)*l+2*np.sin(U*7+a0),2.0),26,22,1.5,m,b,out=OUT,name='patch',uvs=(w*90,l),lw=.9,tb=t)
        for row,v in ((X[0],1),(X[-1],1),(X[:,0],0),(X[:,-1],0)):
            for k in np.linspace(.14,.86,4): c=row[int(k*(len(row)-1))];R=tn(np.array(a0),np.array(float(h0)));d=(UP if v else R[0])*3.2;G.tube(np.array([c-d+R[2]*.3,c+R[2]*1.8,c+d+R[2]*.3]),1.0,BONE,b,m=5,name='stitch',lw=.45,tb=-.1)
    for a,h,q,run in ((.52,433,15,.7),(.46,430,12,1.6),(.60,428,11,2.4),(.53,424,11,1.2),(.2,300,11,2.),(1.5,240,10,1.4)): G.stain(at(np.array(a),np.array(float(h)),1.),q,run,.85)
    for a in np.linspace(-.6,2.8,8): G.stain(at(np.array(a),hem(np.array(a))+4,1.),44,.15,.8,1)
    return at
def girdle(G,at):
    """a cord with three knots in it, for the vows; the scourge hangs from it"""
    a=np.linspace(0,2*np.pi,150);bh=lambda a:347-5*np.cos(a);I=caster(G,('torso','pelvis'),skip=('thread',))
    for k in (0,1): P=trunk(a,bh(a)+4.-8.6*k+1.6*np.sin(a*1+k),14.);laid(G,lie(I,P,OUT(P),2.6,back=60,sm=6,closed=True),4.9,'pelvis',closed=True,tb=.05,name='girdle',lw=.75)
    c=lie(I,trunk(np.array([.50]),np.array([346.]),14.),OUT(trunk(np.array([.5]),np.array([346.]),0.)),6.,sm=0)[0];R=tn(np.array(.5),np.array(346.));G.ball(c,(9.5,10,7.5),HEMP,'pelvis',ax=R,name='girdle knot',lw=1.);G.ring(c+R[2]*2,nrm(R[0]+R[1]*.6),9.,8.4,3.6,HEMP,'pelvis',n=26,m=8,name='girdle knot',lw=.75,tb=.08);G.ring(c+R[2]*1.,nrm(R[0]-R[1]*.5),8.6,8.4,3.2,HEMP,'pelvis',n=26,m=8,name='girdle knot',lw=.75,tb=.03)
    for s,l in ((1,88),(-1,64)):
        k0=len(G.B.P);x=R[0]*s;P=spline([c+R[2]*4,c+x*8+R[2]*9-UP*8,at(np.array(.5+.08*s),np.array(346-l*.45),5.),at(np.array(.5+.10*s),np.array(346.-l),4.5)],40);laid(G,P,4.4,'pelvis',tb=.05,name='girdle end',lw=.7,fray=7,seed=s+9)
        for q in ((.42,.62,.82) if s>0 else (.55,.85)): p=P[int(q*39)];d=nrm(P[min(int(q*39)+1,39)]-P[int(q*39)-1]);G.ball(p,(7.,6.4,7.),HEMP,'pelvis',name='knot',lw=.9,tb=.04);G.ring(p,nrm(d+R[0]*.8),6.4,6.4,2.7,HEMP,'pelvis',n=20,m=7,name='knot',lw=.6,tb=.10)
        b='girdle_a' if s>0 else 'girdle_b';give(G,k0,b);hang(G,b,c+x*4)
def scourge(G,at):
    """a turned stock with a thong; five cords, a knot and a bit of iron in each; not clean"""
    k0=len(G.B.P);a0=1.42;R=tn(np.array(a0),np.array(330.));c=at(np.array(a0),np.array(352.),15.);d=nrm(-UP+R[0]*.10+R[2]*.04);P=lambda t:c+d*t
    G.tube(np.array([P(t) for t in np.linspace(-26,48,24)]),[7.4,5.6,5.2,5.8,5.2,6.2],OAK,'pelvis',m=14,name='stock',lw=1.1,tb=-.02)
    for t in (-26,46): G.ball(P(t),(7.8,5,7.8),OAK,'pelvis',ax=np.stack([np.cross(d,R[2]),d,R[2]]),name='stock',lw=.95)
    for t in np.linspace(26,42,5): G.ring(P(t),d,6.6,6.6,2.1,LEATH,'pelvis',n=22,m=7,name='bind',lw=.6)
    k1=len(G.B.P);r=np.random.default_rng(4)
    for i in range(5):
        x=(i-2)*1.;l=92+r.uniform(-14,18);s=P(48)+R[0]*x*2.4+R[2]*r.normal()*1.5;e=s-UP*l+R[0]*(x*10+r.normal()*3)+R[2]*14;m=lerp(s,e,.5)+R[0]*(x*2.5+r.normal()*2)+R[2]*(11+r.normal()*2);Q=spline([s,m,e],26);laid(G,Q,2.9,'pelvis',mat=LEATH,name='lash',lw=.7,tb=.06+.05*(i%2))
        for q in (12,18,25): G.ball(Q[q],(4.5,4.2,4.5),LEATH,'pelvis',name='knot',lw=.75,tb=.05)
        for q in (18,25): spike(G,Q[q],nrm(R[0]*(1 if (i+q)%2 else -1)+R[2]*.5-UP*.3),8.5,1.5,'pelvis',collar=False,lw=.6,tb=.2)
        G.stain(e,8,.6,.95)
    k2=len(G.B.P)
    for sg in (1,-1): # two turns of cord over it, crossed, made fast round the girdle: that is what it hangs by
        laid(G,spline([c+R[0]*-19-UP*sg*9-R[2]*11,c+R[0]*-11-UP*sg*6+R[2]*2,c-UP*4+R[2]*(9+1.5*sg),c+R[0]*11+UP*sg*6+R[2]*2-UP*6,c+R[0]*19+UP*sg*9-R[2]*11-UP*6],24),2.9,'pelvis',mat=LEATH,name='lashing',lw=.7,tb=.10)
    laid(G,spline([P(-20)+R[2]*4,P(-30)+R[0]*9+R[2]*7,P(-26)+R[0]*3+R[2]*9],12),2.,'pelvis',mat=LEATH,name='thong');give(G,k0,'scourge',names=('stock','bind','thong'));give(G,k1,'lashes',end=k2);hang(G,'scourge',c);hang(G,'lashes',P(46))
CUT_=40.
def chains(G,at):
    """crossed on the breast, a lock at the crossing; behind, both go into the ring that the stone hangs on"""
    I=caster(G,('torso','head'),skip=('thread','tie'));cx,cy=CX,CY
    a=np.linspace(0,2*np.pi,220)
    h=cy-CA*np.sin(a-cx);P=trunk(a,h,24.);d=OUT(P);Q=lie(I,P,d,3.4,back=70,sm=4,closed=True);Q=np.vstack([Q,Q[:1]]);chain(G,Q,'torso',r=3.1,l=12.2,w=7.6,n=np.vstack([d,d[:1]]),lw=.75,tb=.10,flat=.5)   # under the near arm
    # the other goes over the near shoulder, on the arm's own cap, and down the back: a layer of its own, drawn after the arm
    I2=caster(G,('torso','upperarm_n'),skip=('thread','tie','briar','spike','twist'));S=J['upperarm_n']+V(0,-2,13)
    K=[(trunk(np.array(q),np.array(y),14.),OUT(trunk(np.array(q),np.array(y),0.)[None])[0]) for q,y in ((-.9,432.),(-.35,446.),(.2,466.),(cx,cy))]+[(S+V(40,-2,14),nrm(V(.9,.1,.8))),(S+V(30,20,14),nrm(V(.7,.6,.7))),(S+V(10,40,6),nrm(V(.25,1,.35))),(S+V(-16,38,-2),nrm(V(-.4,1,.15))),(S+V(-42,8,-16),nrm(V(-1,.35,.1)))]+[(trunk(np.array(q),np.array(y),14.),OUT(trunk(np.array(q),np.array(y),0.)[None])[0]) for q,y in ((2.55,486.),(3.1,458.),(3.8,440.))]
    P=spline([q for q,_ in K],200);d=nrm(spline([nrm(q) for _,q in K],200));Q=lie(I2,P,d,5.4,back=60,sm=5);k0=len(G.B.P);chain(G,Q,'collar',r=3.1,l=12.2,w=7.6,n=d,lw=.75,tb=.10,flat=.5)
    for q in G.B.P[k0:]: # only what lies on top of the shoulder is over the arm; breast and back are under it, wherever it is swung
        m=q['V'].mean(0)
        if m[1]<S[1]+CUT_: q['W']=np.zeros_like(q['W']);q['W'][:,G.B.bn.index('chain_n')]=1
    p=lie(I,trunk(np.array([cx]),np.array([cy]),24.),OUT(trunk(np.array([cx]),np.array([cy]),0.)),12.,sm=0)[0];R=tn(np.array(cx),np.array(cy))
    # the lock: an iron box with a bowed shackle, a keyhole under a swinging scutcheon
    k3=len(G.B.P);c=p-UP*21+R[2]*2;G.sdf(lambda q:np.maximum(smin(sd_box(q,c,R,(15,13.5,6.5),3.5),sd_ell(q,c-UP*9,R,(13,9.5,6.4)),3),-sd_box(q,c-UP*3+R[2]*7,R,(1.9,4.6,2.4),.4)),c-24,c+24,1.1,IRON,'collar',name='padlock',lw=1.15,tb=.12)
    G.tube(np.array([c+R[0]*x+UP*(12+y)+R[2]*z for x,y,z in ((-9,-3,0),(-9.5,6,0),(-7,14,0),(0,17.5,0),(7,14,0),(9.5,6,0),(9,-3,0))]),3.0,STEEL,'collar',m=9,up=R[2],name='shackle',lw=.9,tb=.05)
    G.ball(c-UP*3+R[2]*5.4,(3.4,6.4,.8),BLACK,'collar',ax=R,name='keyhole',lw=0,tint=0);G.ball(c+UP*4.4+R[2]*6.8,(4.6,3.4,1.4),IRON,'collar',ax=R,name='scutcheon',lw=.6,tb=.2)
    for x,y in ((-11,8),(11,8),(-10,-7),(10,-7)): G.ball(c+R[0]*x+UP*y+R[2]*6.6,(1.9,1.9,1.4),STEEL,'collar',ax=R,name='rivet',lw=.45,tb=.1)
    give(G,k3,'lock');hang(G,'lock',c+UP*26);G.stain(c-UP*6+R[2]*6,8,1.,.5,1)
STONE=V(-213,0,0)
def stone(G):
    """a field stone with an iron staple leaded into it; the chain goes up to the ring at his back, taut, for he leans on it"""
    c=STONE+UP*20;r=np.random.default_rng(12);D=nrm(r.normal(size=(15,3))*V(1,.8,1));D[0]=UP;k=np.r_[29,r.uniform(.86,1.,14)*1]
    ax=np.stack([fwd(12.),UP,rgt(12.)]);s=V(49,56,42)
    def f(p):
        q=(p-c)@ax.T/s;d=np.linalg.norm(q,axis=1)-1.
        for n,h in zip(D,np.r_[.86,r_h]): d=np.maximum(d,(q@n-h)*1.)   # a few faces, as a stone breaks
        w=np.sin(p[:,0]*.21+p[:,1]*.13)*np.sin(p[:,1]*.27+p[:,2]*.17)*np.sin(p[:,2]*.23+p[:,0]*.1);return np.maximum(d*33+w*1.6,-(p[:,1]-1))
    r_h=r.uniform(.74,.92,14);G.sdf(f,c-62,c+62,2.2,WOLF,'stone',name='stone',lw=1.35,tb=-.06,hatch=.5,tint=.05)
    e=STONE+V(20,69,20);G.tube(spline([e+V(-11,-9,0),e+V(-9,7,0),e+V(0,13,0),e+V(9,6,0),e+V(11,-11,0)],16),3.6,IRON,'stone',m=9,name='staple',lw=1.,tb=.08);G.ball(e+V(-11,-6,0),(6.5,3,6.5),IRON,'stone',name='lead',lw=.7);G.ball(e+V(11,-9,0),(6.5,3,6.5),IRON,'stone',name='lead',lw=.7)
    P=spline([e+V(-1,10,2),e+V(9,7,9),e+V(20,-3,8),e+V(28,-17,0),e+V(33,-34,-14)],30);chain(G,P,'stone',r=3.5,l=13.5,w=8.4,n=V(.35,.3,1.),lw=.85,tb=.10,flat=.7)   # its last links lie over the stone's shoulder: the chain itself goes with the man (he moves, the stone does not) and runs in behind the stone there, wherever he stands
    G.stain(STONE+V(0,6,40),50,.1,.7,1);G.stain(STONE+V(24,38,34),16,1.6,.35,1);return e+V(0,11,0)
def draw_chain(G,e,to):
    """e the staple's eye, to where the ring at his back will be once he stands"""
    t=np.linspace(0,1,40);P=e+(to-e)*t[:,None]-UP*(9*4*t*(1-t))[:,None];chain(G,P,'chain',r=3.5,l=13.5,w=8.4,n=V(.35,0,1.),lw=.85,tb=.16,flat=.7)
def back_ring(G,at):
    a=2.52;R=tn(np.array(a),np.array(350.));p=at(np.array(a),np.array(350.),6.);G.ring(p+R[2]*6-UP*5,nrm(R[0]*.9+R[2]*.5),13,14.5,4.0,IRON,'pelvis',n=36,m=9,name='ring',lw=1.1,ref=UP,tb=.08)
    return p+R[2]*8-UP*18
# ---- the arm
def bare_arm(G,start):
    """one arm from the cap of the shoulder to the wrist: a single field, parted at the elbow only so that it can bend. The wire lies in grooves of its own and does not pinch it"""
    from scipy.spatial import cKDTree
    S,E=J['upperarm_n']+V(0,-2,13),J['forearm_n']+V(-2,0,2);W=V(33,390,119);T=nrm(E-S);T2=nrm(W-E);bk=nrm(-(nrm(S-E)+nrm(W-E)));fr=-bk;fr=perp(fr,T);o=np.cross(T,fr);o=o if o[2]>0 else -o   # fr: the side of the biceps, o: toward us
    ax=np.stack([fr,T,o]);L=np.linalg.norm(E-S);P=lambda t,x=0.,z=0.:S+T*L*t+fr*x+o*z
    u2=perp(UP*.8+o*.35,T2);w2=np.cross(T2,u2);w2=w2 if w2[2]>0 else -w2;ax2=np.stack([u2,T2,w2]);L2=np.linalg.norm(W-E);Q=lambda t,x=0.,z=0.:E+T2*L2*t+u2*x+w2*z
    def body(p):
        d=sd_cap(p,P(-.02,0,-2),P(.97),21.5,15.5);d=smin(d,sd_cap(p,E,Q(1.05),15.5,11.5),6)
        d=smin(d,sd_ell(p,P(.14,-1,5),ax,(31,46,31)),9);d=smin(d,sd_cap(p,P(.16,-2,13),P(.46,1,10),17,6),7)   # the cap; its middle head runs to a point half way down
        d=smin(d,sd_ell(p,P(.58,10.5,2),ax,(20,54,19.5)),9);d=smin(d,sd_ell(p,P(.50,-12,3),ax,(19,40,19)),6);d=smin(d,sd_ell(p,P(.62,-9,9),ax,(10,26,10)),5)   # biceps, the long and the outer head of the triceps
        d=smin(d,sd_cap(p,P(.10,13,3),P(.90,7.5,3),16.5,13.),8)   # the front edge in one line from the cap to the bend, through both wires
        d=smin(d,sd_cap(p,P(.80,4,8),Q(.34,6,6),7.5,9.5),6)   # the muscle that crosses the bend from the upper arm to the thumb's side: it ties the two together. One limb with one outline: long masses, soft joins; short ones made a string of sausages
        d=smin(d,sd_ell(p,Q(.27,-6,3),ax2,(13,33,14)),6);d=smin(d,sd_ell(p,Q(.27,7,6),ax2,(12.5,33,12.5)),6)
        d=smin(d,np.linalg.norm(p-(E+bk*12.5),axis=1)-8.5,6.);d=smin(d,sd_cap(p,E+bk*12,Q(.8,-7,1),5.5,3.),5)   # the elbow's point and the edge of the bone from it
        for z in (-3.,3.5): d=smin(d,sd_cap(p,Q(.60,6,z),Q(1.1,8,z*1.3),5.5,5),3.)   # two cords of the wrist
        return d
    lo,hi=np.minimum(np.minimum(S,E),W)-64,np.maximum(np.maximum(S,E),W)+64
    F=Fig(BONES,1);F.sdf(body,lo,hi,3.,SKN,'upperarm_n',name='arm');I=caster(F)
    def coil(a,b,u,w,t0,t1,n,f0_,ob=0.):
        t=np.linspace(t0,t1,200);q=f0_+np.linspace(0,n*2*np.pi,200);c=a+(b-a)*(t+ob*np.sin(q))[:,None];d=u*np.cos(q)[:,None]+w*np.sin(q)[:,None];return c+d*10,d
    LFT=1.15;P1,d1=coil(S,E,fr,o,.37,.88,1.55,1.0,.055);X=lie(I,P1,d1,LFT,back=80,sm=3)
    q=np.linspace(0,2*np.pi,120);c=S+(E-S)*(.36+.065*np.sin(q-.2))[:,None];d=fr*np.cos(q)[:,None]+o*np.sin(q)[:,None];X0=lie(I,c+d*10,d,LFT,back=80,sm=4,closed=True);X0=np.vstack([X0,X0[:1]]);d0=np.vstack([d,d[:1]])
    # veins, as low ridges of the skin
    vn_=[]
    for A_,B_,u_,w_,z in ((S,E,fr,o,((.50,.45),(.62,.75),(.76,.55),(.92,.85))),(E,W,u2,w2,((.12,1.0),(.30,1.25),(.50,.95),(.74,1.2))),(E,W,u2,w2,((.22,1.7),(.40,1.45),(.52,1.0)))):
        c=np.array([A_+(B_-A_)*t for t,_ in z]);d=np.array([u_*np.cos(p)+w_*np.sin(p) for _,p in z]);c,d=spline(c,40),nrm(spline(d,40));vn_.append(lie(I,c+d*10,d,-.7,back=70,sm=0))
    V_=cKDTree(np.vstack(vn_));Wr=np.vstack([along(q,1.) for q in (X,X0)]);K=cKDTree(Wr);r=np.random.default_rng(15)
    sc=[]   # the scourge has been over the shoulder: thin cuts, dark, open
    for (t0,p0,t1,p1,w0,bw) in ((-.01,2.15,.29,.95,1.5,.10),(.10,1.95,.20,1.45,.7,-.06),(.02,1.20,.17,1.55,.9,.08),(.17,2.35,.27,1.70,.55,.03),(.58,1.80,.70,1.30,.8,-.05)):
        t=np.linspace(0,1,30);c=S+(E-S)*(t0+(t1-t0)*t)[:,None];p=p0+(p1-p0)*t+bw*np.sin(t*np.pi)+.04*np.sin(t*9+t0*40);d=fr*np.cos(p)[:,None]+o*np.sin(p)[:,None];sc.append((lie(I,c+d*10,d,.1,back=80,sm=0),d,w0))
    Cc=cKDTree(np.vstack([q for q,_,_ in sc]))
    def skin(p):
        d=body(p);n=np.abs(d)<9
        if n.any(): e=d[n];q=p[n];e=smin(e,V_.query(q)[0]-1.5,2.2);g=1.95-K.query(q)[0];h=np.clip(.5+.5*(g-e)/1.6,0,1);e=e*(1-h)+g*h+1.6*h*(1-h);e=e+.9*np.exp(-(Cc.query(q)[0]/1.3)**2);d=d.copy();d[n]=e
        return d
    m=nrm(T-T2);cut=lambda p:(p-E)@nrm(T+T2)
    smax=lambda a,b,k:-smin(-a,-b,k)   # each half ends in a round of its own at the elbow; the web of the crook belongs to neither, or it stands off as a spur when the arm opens
    ends={'upperarm_n':lambda p:smax(np.maximum(skin(p),np.minimum(cut(p)-7,np.linalg.norm(p-E,axis=1)-27)),sd_cap(p,P(-.3),E,70,23.5),4.),'forearm_n':lambda p:smax(np.maximum(skin(p),np.minimum(-cut(p)-7,np.linalg.norm(p-E,axis=1)-27)),sd_cap(p,E,W,21.5,17.5),6.)}
    for b,fn in ends.items():
        a_,b_=(S,E) if b=='upperarm_n' else (E,W);Vv,Fc,N=mesh_sdf(fn,np.minimum(a_,b_)-58,np.maximum(a_,b_)+58,1.6);w=K.query(Vv)[0];cu=Cc.query(Vv)[0];el=np.linalg.norm(Vv-(E+bk*17),axis=1);n1=np.sin(Vv[:,0]*.083+Vv[:,1]*.061+1)*np.sin(Vv[:,1]*.11-Vv[:,2]*.07)
        red=.02+.55*np.exp(-(w/5.5)**2)+.45*np.exp(-(cu/3.)**2)+.38*np.exp(-(el/12)**2)+.10*n1;low=np.clip(-(N@UP),0,1);tb=ST_+.10*n1-.10*low-.16*np.exp(-(w/3.)**2)-.06*np.exp(-(el/14)**2)+.05*np.clip(N@UP,0,1)
        G.add(Vv,Fc,SKN,b,N=N,uv=(lambda ax_,q_:(lambda al,an:np.stack([al*.62+11*np.cos(an-.5)+3.2*np.sin(al*.13+an*1.7)+2.*np.sin(al*.047+4),an*24],1))(q_@ax_,np.arctan2(q_@o,q_@nrm(np.cross(ax_,o)))))(nrm(b_-a_),Vv-a_),name='arm',lw=1.15,grp=9750,tint=.0,rnd=.5,tb=tb,wr=np.clip(red,0,.85),hatch=1.2)
    for q,d,w0 in sc: G.tube(q-d*.1,np.sin(np.linspace(.03,.97,30)**(.7+.3*w0)*np.pi)**.7*w0+.08,38,'upperarm_n',rb=.5,up=d,m=6,name='cut',lw=0,tb=-.42,tint=0)
    tips=np.vstack([briar(G,Z,rr,b,d,step=st,l=13.5,seed=sd_,lw=.62,tb=.16,tr=2.6) for Z,d,st,sd_,b,rr in ((X,d1,21,2,'upperarm_n',2.1),(X0,d0,27,7,'upperarm_n',2.1))])
    j=30;t_=nrm(X0[j+1]-X0[j-1])
    for k in range(4): G.ring(X0[j]+d0[j]*1.+t_*(k*3.4-5),t_,4.4,4.4,1.4,IRON,'upperarm_n',n=16,m=6,name='twist',lw=.5,tb=.14)
    g=np.random.default_rng(6)
    for X_,d_,m in ((X,d1,5),(X0,d0,3)):
        z=np.nonzero((d_@V(.1,.25,1.)>.45)&(cKDTree(tips).query(X_-UP*4+d_*5)[0]>9.5))[0]   # the skin bleeds; the thorn stays steel
        for i in g.choice(z,m,replace=False): G.stain(X_[i]-UP*3+d_[i]*5,g.uniform(3.,5.),g.uniform(4,9),.95)
    for t in tips[::3]: G.stain(t,2.6,.1,.95)
    G.stain(E+bk*16+V(0,-4,10),22,.3,.75,1);G.stain(P(.98,14,12),9,.4,.8,1);G.stain(S+V(-26,-14,20),18,.4,.5,1);G.stain(P(.34,-14,20),11,.4,.45,1)
    # a short sleeve, torn off above the wire. Its end is a round of cloth about the joint itself, so that however the arm turns it sits in the armhole the same way; one long rent shows the cuts
    I=caster(G,'upperarm_n',skip=('briar','spike','twist','cut'));cu=r.uniform(0,1,30);cu[-1]=cu[0];C=J['upperarm_n'].copy()+V(0,0,11);RB=37.
    def slv(U,V_):
        p=U*2*np.pi;rent=np.exp(-np.abs((p-1.62)/.40)**2.4);e=(.17+.13*np.interp(U,np.linspace(0,1,30),cu)-.24*rent)*L+RB*1.35;l=e*V_   # l: the way along the cloth from its closed end
        q=np.clip(l/(RB*np.pi/2),0,1);th=q*np.pi/2;dn=np.maximum(l-RB*np.pi/2,0);side=fr*np.cos(p)[...,None]+o*np.sin(p)[...,None];w=ss(.15,.9,q)
        X=C+T*(-RB*np.cos(th)+dn)[...,None]+side*(RB*np.sin(th))[...,None];a=(C@T)+(-RB*np.cos(th)+dn);ax_=S+T*((X-S)@T)[...,None];Y=lie(I,(ax_+side*10).reshape(-1,3),side.reshape(-1,3),0.,back=80,sm=0).reshape(X.shape)
        rr=np.maximum(((X-ax_)*side).sum(-1),np.where(q>.55,((Y-ax_)*side).sum(-1)+2.2,0));return ax_+side*(rr+w*(1.7*np.sin(p*7+1+l*.05)+1.1*np.sin(p*13+2)))[...,None]
    G.sheet(slv,200,50,2.,SHIRT,'upperarm_n',out=lambda p:p-(C+T*12),closed=True,name='rag',uvs=(230,90),lw=1.15,tb=-.10)
    for i in range(16): u=r.random();p=slv(np.array([[u]]),np.array([[1.]]))[0,0];l=r.uniform(5,14);n=nrm(p-S-T*((p-S)@T));G.tube(spline([p,p+T*l*.5+n*1.,p+T*l+fr*r.normal()*2-n*.4],6),.75,SHIRT,'upperarm_n',m=5,name='thread',lw=.4,tb=.05)
    G.stain(slv(np.array([[.20]]),np.array([[.93]]))[0,0],12,1.2,.8)
def armhole(G):
    """the hole the sleeve was torn from: the tunic's cloth goes round the joint, frayed at the edge, a seam's stitches left in it, dark inside"""
    C=J['upperarm_n']
    for p in G.B.P: # the sack's skirt is torn away over the joint: the hole lies on the tunic, not on the sack, and the arm clear before both
        if p['name']=='sack skirt': m=p['V'][p['F']].mean(1);p['F']=p['F'][~((np.hypot(m[:,0]-C[0],m[:,1]-C[1])<50)&(m[:,2]>0))]
    I=caster(G,'torso');r=np.random.default_rng(77);n1=np.interp(np.linspace(0,1,400),np.linspace(0,1,41),np.r_[(q:=r.uniform(-1,1,40)),q[0]])
    f=lambda U,rad:C*V(1,1,0)+V(1,0,0)*(np.cos(U*2*np.pi)*rad)[...,None]+UP*(np.sin(U*2*np.pi)*rad)[...,None]
    g=np.stack(np.meshgrid(np.linspace(0,1,40,endpoint=False),np.linspace(2,40,9)),-1).reshape(-1,2);Q=f(g[:,0],g[:,1])+V(0,0,220);loc,_,_=I.intersects_location(Q,np.broadcast_to(V(0,0,-1.),Q.shape),multiple_hits=False);A_=np.c_[loc[:,:2]-C[:2],np.ones(len(loc))];co=np.linalg.lstsq(A_,loc[:,2],rcond=None)[0];co[2]+=(loc[:,2]-A_@co).max()+1.;zp=lambda P:(P[...,:2]-C[:2])@co[:2]+co[2];print('armhole plane',co.round(2))   # it stands clear of whatever is worn under it there
    ed=lambda U:36.+2.6*np.interp(U%1,np.linspace(0,1,400),n1)
    def lip(U,V_): # the torn edge, turned up a little; then the tunic's own shoulder, from the hole down on to the breast, the back and up under the sack at the neck
        c,q=np.cos(U*2*np.pi),np.sin(U*2*np.pi);A=f(U,ed(U));A[...,2]=zp(A)+2.5;M_=f(U,ed(U)+13.);M_[...,2]=zp(M_)-1.;E_=trunk(1.57-1.05*c,497+36*q,7.+3*c);w=V_[...,None];P=(1-w)**2*A+2*w*(1-w)*M_+w**2*E_
        P[...,2]+=(1.5*np.sin(U*2*np.pi*9)*(1-V_)+2.2*np.sin(U*2*np.pi*7+1)*np.sin(V_*np.pi));return P
    G.sheet(lip,220,30,2.2,SHIRT,'torso',out=V(0,0,1.),closed=True,name='armhole',uvs=(300,60),lw=1.05,tb=-.06)
    def dark(U,V_): P=f(U,ed(U)*V_*1.05);P[...,2]=zp(P);return P
    G.sheet(dark,72,8,1.,BLACK,'torso',out=V(0,0,1.),closed=True,name='armhole dark',lw=0,tint=0)
    for u in np.linspace(0,1,13)[:-1]+r.uniform(0,.05,12): # broken threads of the seam: out of the cloth, over the torn edge, into the hole
        a,b=(lip(np.array([[u]]),np.array([[v]]))[0,0] for v in (.10,.0));n=nrm((C-b)*V(1,1,0));l=r.uniform(3,7);G.tube(spline([a+V(0,0,.4),b+V(0,0,1.2),b+n*l-UP*l*.4+V(r.normal()*1.5,0,.6)],8),[.95,.9,.7,.35],HEMP,'torso',m=5,name='thread',lw=.4,tb=.05)
def gauntlet(G,s):
    """the shared gauntlet with a short cuff, so that the arm is seen, and its knuckle-studs drawn out to spikes"""
    P=G.B.P   # the shared cuff went with the forearm's plates
    E,O=J['forearm_n'],V(66,386,146);w=O+V(-33,4,-27);cuff(G,Limb(lerp(E,w,1.04),lerp(E,w,.68),nrm(UP*.5+r0*.85),UP,[17,20],[17,20]),0,1,1.,6,'forearm_n')   # the cuff goes with the forearm: on the hand it swung off it
    g=np.vstack([p['V'] for p in P[s:] if p['name']=='glove']).mean(0);k=[p['V'].mean(0) for p in P[s:] if p['name']=='gadling'];n=nrm(np.mean(k,0)-(g+V(12,0,0)))
    for c in k: spike(G,c+n*3,nrm(n+V(.25,-.1,.1)),15,3.7,'hand_n',collar=False,lw=.85,tb=.12)
def spiked_door(G):
    """spikes through it from behind, long as a hand; thicker toward the edge he strikes with; what broke in it is still there"""
    D=lambda x,y,z=0.:BW.DC+BW.DW*x+UP*y+BW.DN*z;r=np.random.default_rng(31);DN,DW=BW.DN,BW.DW
    pl=[(60,512,1),(67,446,1),(63,334,1),(68,268,1),(61,204,1),(66,88,1),(58,46,1),(26,440,0),(-22,356,0),(24,250,0),(-52,262,0),(16,160,0),(-46,150,0),(-10,66,0),(-56,448,0),(-14,505,0)]
    ax=np.stack([DW,UP,DN])
    for x,y,e in pl:
        l=(42 if e else 36)*(.72+.50*r.random());d=nrm(DN+DW*((.62 if e else -.10)+r.normal()*(.22 if e else .42))+UP*(r.normal()*(.24 if e else .42)+.06));t=spike(G,D(x,y,8.5),d,l,5.4 if e else 4.9,'door',seed=int(x+y),lw=1.,tb=.10,collar=False)
        # it came through from behind: the wood stands up in splinters round it, dark in the hole
        G.ball(D(x,y,9.7),(7.4,9.6,.7),BLACK,'door',ax=ax,name='hole',lw=0,tint=0)
        for k in range(8): q=k*.785+r.random()*.6;o=DW*np.cos(q)*6.6+UP*np.sin(q)*9;b=D(x,y,8.8)+o;m=r.uniform(5,13)*(1.5 if abs(np.sin(q))>.7 else .8);w_=nrm(UP*np.sign(np.sin(q)+.01)*1.+o*.05+DN*r.uniform(.35,.9));G.tube(np.array([b-w_*3,b+w_*m*.45,b+w_*m]),[3.,2.3,.3],OAK,'door',rb=[1.6,1.3,.3],up=DN,m=6,name='splint',lw=.55,tb=.05+.10*r.random())
        if r.random()<.5: G.stain(t-d*7,8,.8,.95)
        if r.random()<.4: G.stain(D(x,y-7,10),6,3.5,.35,1)
    for x in (-60,-22,20,60): spike(G,D(x,536,0),nrm(UP+DW*r.normal()*.16+DN*.1),36,5.4,'door',collar=False,seed=x+99,lw=1.,tb=.10)
SKN=27;ST_=-.17
def make(name=FIG):
    T=time.time();J.update({k:v.copy() for k,v in J0.items()});J.update(shin_n=V(-66,176,50),foot_n=V(-132,50,42),thigh_n=V(-22,318,34),thigh_f=V(30,318,-34),shin_f=V(100,180,-26),foot_f=V(85,54,-34))
    G=Fig(BONES+['stone','collar','chain','chain_n','skirt_b','skirt_f','skirt_n','girdle_a','girdle_b','scourge','lashes','lock','rag'],23);P=G.B.P
    BW.body(G,'base');drop_parts(G,0,keep=('coat','mail'));G.st.clear()
    at=smock(G);BW.legs(G,'base')
    s=len(P);BW.arms(G,'base');drop_parts(G,s,bones=('upperarm_n','forearm_n'));P[s:]=[p for p in P[s:] if p['name']!='loop'];k=len(G.st)   # no wrist loop: its shadow lay on the skirt like a pattern
    bare_arm(G,s);gauntlet(G,s)
    helm_under(G);off=sack(G);crown(G,off);armhole(G);chains(G,at);girdle(G,at);scourge(G,at);rg=back_ring(G,at)
    s=len(P);BW.door(G,'base');drop_parts(G,s,names=('bolt','stump'));[p.update(tb=p['tb']-.16) for p in P[s:] if p['name'] in ('plank','splinter')];spiked_door(G)
    BW.loosen(G,'rag','rag',G.rag_at)
    e=stone(G)
    # the skirt in three pieces before what stays: each turns about the girdle; its threads and patches go with it
    k=next(q for q in P if q['name']=='smock skirt');A_=lambda q:q['uv'][:,0]/560*2*np.pi if q is k else np.arctan2((q['V']-V(8,0,0))@r0,(q['V']-V(8,0,0))@f0);pv=G.B.bn.index('pelvis')
    parted(G,k,A_,[('skirt_b',1.32,2.75,1),('skirt_f',-.90,.30,2),('skirt_n',.30,1.32,3)],OUT,whole=[q for q in P if q['name'] in ('thread','patch','stitch') and q['W'][:,pv].mean()>.5])
    for b,a in (('skirt_b',2.0),('skirt_f',-.2),('skirt_n',.85)): hang(G,b,trunk(np.array(a),np.array(347.),0.)*V(.7,1,.7),shades=True)
    for q in P:
        if q['name']=='voider': q['mat']=LEATH;q['tb']=q['tb']-.22   # no scrap of mail at the back of the far knee
    for q in P: # his iron is not kept bright
        if q['mat']==STEEL and q['name'] not in ('blade','lip'): q['mat']=IRON;q['tb']=q['tb']+.05
    for sfx in 'nf':
        A=J['foot_'+sfx]
        for d,q in ((0,30),(50,34),(95,26)): G.stain(V(A[0]+d,4,A[2]),q,.2,.75,1)
        G.stain(lerp(J['shin_'+sfx],A,.8)+V(6,0,20 if sfx=='n' else 0),30,1.,.5,1)
    for q in P:
        n=G.B.bn[int(q['W'].sum(0).argmax())]
        if n in ('upperarm_f','forearm_f','hand_f'): q['tb']=q['tb']+.30
        elif n in ('thigh_f','shin_f'): q['tb']=q['tb']+.15
    # where the ring will be when he stands: the chain is made to meet it there
    SINK,LEAN=4.,8.
    draw_chain(G,e,rg-UP*SINK)
    M=G.B.pack();M['REST']=M['V'].copy();M['ST0']=G.st;M['J']={k:v.copy() for k,v in J.items()};M['J']['stone']=STONE.copy();settle(G,M);M['PIV']={};M['PIV0']=dict(mace=V(66,386,0))
    stand(M,SINK,LEAN,0.,still=('stone','chain','rag'),also=('lock','chain_n'));M['PIV']['stone']=STONE;M['BOX']=(-285,350,-26,735)
    M['ST']=np.array(G.st,np.float32);print(name,'parts',len(P),'tris',len(M['F']),'stains',len(G.st),round(time.time()-T,1),flush=True);return M
if __name__=='__main__': run(make,sys.argv)
