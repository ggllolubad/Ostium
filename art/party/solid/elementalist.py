"""The Elementalist and the Prismatic as solids. python3 elementalist.py <elementalist|prismatic> [px]

BRIEF. What matters here: (1) whose hand is it (rule 23): his right lies open, palm up, thumb on our side; his left goes under the book or round the staff, its thumb beyond. (2) the near arm lies on
the body, forearm three quarters of the upper arm (2, 22): the old pivots gave the far arm half of that, so it now comes forward out of the picture (z). (3) cloth starts where it is held; few deep folds.
(4) what hangs goes round something drawn (21). (5) stances apart as black shapes (19). Fur, ice, blades, blood: not for them. New: a robe to the floor on its own bone, with the legs inside it.
Stances. Elementalist: braced against his own fire: feet wide, weight on the back leg, chest up, head back a little, eyes past his raised hand to the foe.
         Prismatic: measures the sky before he brings it down: upright, breast open, chin lifted, one foot forward, the staff planted ahead.
Named first by a stranger, I expect: the robe as a stiff bell, or a leg that comes through it in a stride.

Who they are. Base: forty-five, weathered, a man of the road: grey-brown travelling robe of heavy wool, hood and shoulder cape in one garment, leather belt, book of 0.24 x 0.19 x 0.075 m carried upright on the left hand,
satchel on a strap. Prismatic: sixty, broad, straight: felt sugarloaf hat (0.30 m over the brow, its brim 0.36 across), midnight mantle to the calves with a deep collar, staff 2.1 m, armillary sphere 0.20 m across.
Sizes: 1 unit = 1/325 m, gear about an eighth over the real piece as with the Duelists. No light, no flame: the course burns later over the open palm (base) or in the sphere's empty heart (Prismatic): M['PIV']['sign']."""
import sys, time
from people import *
from studio import run
TWOOL,MIDN,THREAD,FELT=41,42,43,44
BONES=['root','pelvis','torso','head','nape','upperarm_f','forearm_f','hand_f','thumb_f','book','staff','upperarm_n','forearm_n','hand_n','cape','cape_f','back','back_f','satchel','skirt','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n']
# joints: x and y are the rig's; what was moved from the old drawing stands in the report of the rough stage
JP=dict(
 elementalist=dict(pelvis=V(-4,304,0),torso=V(-6,340,0),head=V(40,524,0),upperarm_n=V(4,498,50),forearm_n=V(47,395,78),hand_n=V(98,474,84),upperarm_f=V(56,484,-50),forearm_f=V(76,370,-74),hand_f=V(120,374,-2),
  thigh_n=V(-23,302,26),shin_n=V(-46,160,40),foot_n=V(-62,36,36),thigh_f=V(24,306,-24),shin_f=V(62,162,-32),foot_f=V(94,38,-30),skirt=V(-6,347,0),satchel=V(-60,316,40)),
 prismatic=dict(pelvis=V(-4,304,0),torso=V(-6,340,0),head=V(28,534,0),upperarm_n=V(-2,505,52),forearm_n=V(42,398,68),hand_n=V(92,446,108),upperarm_f=V(52,490,-52),forearm_f=V(76,376,-76),hand_f=V(134,378,-10),
  thigh_n=V(-23,302,26),shin_n=V(-34,160,38),foot_n=V(-48,36,34),thigh_f=V(24,306,-24),shin_f=V(60,162,-30),foot_f=V(92,38,-30),skirt=V(-6,347,0),back=V(-47,480,0)))
J={};COLLAR=[None]
def trunk_of(name):
    h=[290,320,350,380,410,445,480,505,520,533,546]
    if name=='elementalist': return Trunk(h,[50,49,46,48,52,57,59,54,45,31,23],[42,41,39,40,43,47,46,38,31,25,20],x=[-7,-5,-1,4,9,16,22,25,27,29,31],z=[0]*11,yaw=[14,14,16,19,22,26,28,28,28,28,28],ex=2.2)
    return Trunk(h,[49,48,45,47,52,58,61,56,46,31,23],[41,40,38,39,43,49,48,39,31,25,20],x=[-6,-5,-2,1,6,13,19,21,22,23,24],z=[0]*11,yaw=[12,12,14,17,21,26,28,28,28,28,28],ex=2.2)
def robe_of(name):
    """the robe's skirt as rounds: it falls straight from belly and seat and stands round both feet"""
    h=[24,100,180,250,310,356]
    if name=='elementalist': a,b,w=[-104,-98,-86,-71,-55,-42],[134,124,106,83,58,40],[86,83,75,64,54,47]
    else: a,b,w=[-86,-82,-74,-64,-52,-42],[126,117,100,78,54,38],[86,83,76,66,54,46]
    a,b=np.array(a,float),np.array(b,float);return Trunk(h,w,(b-a)/2,x=(a+b)/2,z=[0]*6,yaw=[4,5,7,10,13,15],ex=2.3)
def near_arm(end):
    """the line of the near arm, after duelist.py: only the shoulder joins the body; a hand's breadth below it the arm lies on what he wears. Returns the points and where along them the elbow is"""
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];d=nrm(E-S);P=np.array([S-d*7-V(0,0,17),lerp(S,E,.27)+V(0,0,.42*(E-S)[2]),E,lerp(E,W,end)]);L=np.linalg.norm(np.diff(P,axis=0),axis=1);return P,float((L[0]+L[1])/L.sum())
def LEGS(p):
    d=1e9
    for s in 'nf':
        h,k,a=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=np.minimum(d,np.minimum(sd_cap(p,h,k,44,36),sd_cap(p,k,a,36,36)))
    return d
# ------------------------------------------------------------------------------------------------ body and robe
def legs(G,name):
    """hose and low boots: hidden at rest but for the feet, there when the robe lifts"""
    for s,yaw,sd in (('n',12,1),('f',-14,-1)):
        H,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];g=9820+(s=='n')
        # each leg carries its own length of the robe inside the skirt: a stride pushes it out before or behind the rest, and it is cloth that shows there, not a leg
        n,m=30,48;t=np.linspace(0,1,n);d=lambda q,p:1.4*np.sin(p*7+q*3+sd)*ss(.1,.8,q)+2.*np.sin(p*4+1.)*q;mat=TWOOL if name=='elementalist' else WOOL
        G.tube(np.array([lerp(H,K,q) for q in np.linspace(.12,1,14)]),[40,39,37,35,34],mat,'thigh_'+s,m=32,name='robe',grp=9824+(s=='n'),tb=-.10);G.ball(K,34,mat,'shin_'+s,nu=32,nv=20,name='robe',grp=9824+(s=='n'),tb=-.10)
        e=lerp(K,A,(K[1]-52)/(K[1]-A[1]));G.tube(np.array([lerp(K,e,q) for q in t]),[34,32,31,31,31.5],mat,'shin_'+s,m=m,disp=d,name='robe',grp=9824+(s=='n'),tb=-.10)
        G.tube(np.array([lerp(K,A,t) for t in np.linspace(0,.8,14)]),[25,26,24.5,20],WOOL,'shin_'+s,m=28,name='hose',grp=g,tb=-.1)
        boot(G,K,A,yaw,s,V(0,0,sd),h0=.40,r=(25,25,22,18.5,17.5),mat=BOOTL,tb=-.16-.05*(s=='f'),cuff=0,seed=4+sd,fasten=None,stump=45.,foot=1.)
def robe(G,name):
    mat=TWOOL if name=='elementalist' else WOOL
    G.sdf(lambda p:smin(sd_cap(p,TR.c(np.array(516.)),TR.c(np.array(536.))+V(2,0,0),24,21),sd_ell(p,TR.c(np.array(505.)),np.stack([f_c,UP,r_c]),(34,20,46)),8),V(-50,470,-70),V(100,545,70),2.4,mat,'torso',name='yoke',lw=.6,grp=9805)
    tunic(G,TR,lambda a:530-10*np.exp(-(np.angle(np.exp(1j*a))/.5)**2),350,mat,off0=3.5,off1=7,ease=1.08,slack=1.06,n=8,depth=3.4,seed=7,grp=9805,lw=1.15,steps=80,calm=(2.9,.5),bag=(9.,7.,18,2.2,(1.0,)))
    be=name=='elementalist';nu,nv=180,56;a=np.linspace(0,2*np.pi,nu,endpoint=False);hem=(46 if be else 44)+5*np.sin(a*2+.7)+3*np.sin(a*5+1);v=np.linspace(0,1,nv)[:,None];H=354+(hem-354)*v
    X,o=overall(TS,a,H,3+3*v,body=LEGS,lift=6.,smooth_=(2.,3.));X=heavyfolds(X,o,11,25.,.036,seed=6 if be else 9,closed=True,top=.13,at=(.02,.10,.165,.235,.305,.40,.47,.56,.68,.80,.91) if be else (.04,.115,.19,.265,.33,.42,.50,.60,.71,.81,.92),start=(0.,0.,.12));X[3:]=overall_soft(press_out(X[3:],LEGS,5.));cloth(G,X,3.2,mat,'skirt',TS.out,closed=True,up=2,name='skirt',lw=1.2,lining=QUILT if 0 else None);return X
def overall_soft(X):
    from scipy.ndimage import gaussian_filter as gf2
    return np.stack([gf2(X[...,i],(1.2,.8),mode=('nearest','wrap')) for i in range(3)],-1)
def sleeves(G,name):
    mat=TWOOL if name=='elementalist' else WOOL;be=name=='elementalist'
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];whole_arm(G,S,E,W,'n',k=.90,kf=.96,bare=.62,elbow=15.5)
    P,el=near_arm(.30);b=nrm(S-E)+nrm(W-E)
    sleeve(G,P,[29,32,30,27.5,26],('upperarm_n','forearm_n'),(el,),mat,grp=9807,body=[lambda p:TR.sd(p)-6],joint=1.02,knee=1.10,root=1.02,ease=1.14,slack=1.12,seed=5,nv=64,tb=-.02,even=(.42,.147),ends=(.92,1.05),lw=1.15,g=.42,steps=80,th=2.4,
        made=(('bend',el-.01,b,3.6,4),('pull',.05,.55,V(-.2,.7,.6),3.8,.5),('pull',.08,.6,V(-.3,-.5,.7),3.2,.6)))
    G.ball(E,27.5 if be else 29.5,mat,'forearm_n',nu=40,nv=28,name='sleeve joint',grp=9807,rnd=.5,lw=1.15,tb=-.02);turnback(G,E,W,.14,.42,27.,30.,'forearm_n',mat,seed=3)   # the elbow is a full round that goes with the forearm: the sleeve stays shut however he bends it
    S,E,W=J['upperarm_f'],J['forearm_f'],J['hand_f'];whole_arm(G,S,E,W,'f',k=.88,kf=.94,bare=.75,elbow=14.5);d=nrm(E-S);b=nrm(S-E)+nrm(W-E)
    sleeve(G,[S-d*4+r_c*6,E,lerp(E,W,.74)],[28,29,27.5,24,22,21,20.5],('upperarm_f','forearm_f'),(.60,),mat,root=.98,round_=.42,joint=1.0,knee=1.10,ease=1.10,slack=1.10,seed=6,nv=60,tb=.04,lw=1.15,g=.42,steps=70,th=2.4,ends=(1.05,1.05),
        made=(('bend',.60,b,2.2,3),('pull',.15,.60,V(-.3,-.6,.6),3.,-.5)))
    G.ball(E,28.,mat,'forearm_f',nu=40,nv=28,name='sleeve joint',grp=9806,rnd=.5,lw=1.15,tb=.04);turnback(G,E,W,.56,.80,22.5,25.,'forearm_f',mat,seed=4)
def turnback(G,E,W,t0,t1,r0,r1,bone,mat,lin=QUILT,seed=1):
    """a wide sleeve's end turned back over itself: one deep cuff that shows the lining, its mouth open round the arm. t0 its loose edge up the arm, t1 the fold nearest the hand"""
    d=nrm(W-E);L=np.linalg.norm(W-E);f=perp(V(0,.02,1),d);s=np.cross(d,f);rg=np.random.default_rng(seed);p=rg.random(4)*6;q=np.array([0,.22,.34,.42,1.])   # inside, up to the fold, round it, back along the outside
    def fn(U,V_):
        a=U*2*np.pi;t=np.interp(V_,q,[t1-.16,t1-.015,t1+.01,t1-.01,t0]);R=np.interp(V_,q,[r1-6,r1-3,r1,r1+3,r0+6.5]);w=np.interp(V_,q,[0,.4,.6,1,1]);sag=3.5*w*np.cos(a-np.arctan2(-s[1],-f[1]))
        c=E+d*(L*t+(2.5*np.sin(a*2+p[0])+1.6*np.sin(a*3+p[1]))*w)[...,None];return c+(f*np.cos(a)[...,None]+s*np.sin(a)[...,None])*(R+sag+(1.3*np.sin(a*4+p[2])+.8*np.sin(a*7+p[3]))*w)[...,None]
    X,_=G.sheet(fn,72,30,2.,lin,bone,out=lambda P:P-E-np.outer((P-E)@d,d),closed=True,name='cuff',uvs=(150,40),lw=1.1,tb=-.02);return X
def hand_open(G):
    W=J['hand_n'];be=name_=='elementalist';m=nrm(V(.93,.20,.22) if be else V(.62,.22,.75));H=hand(G,W,m,V(.10,-1,-.06),1,'hand_n',sc=1.08,mat=TAN,flex=((16,30,22),(12,26,20),(16,28,22),(24,32,24)),spread=(9,2,-5,-13),thumb=((38,30),16,14))
    return H,m
# ------------------------------------------------------------------------------------------------ the base
def head_base(G,name):
    H=Head(G,V(48,578,8),36,pitch=9,sc=.96,age=.55,frown=.5,open=.85,nose=1.08,hump=.8,jaw=1.05,hollow=.7);H.meshed(1.15 if FINE else 1.6,neck=TR.c(512.)-H.F*2,r=21);H.eyes(look=(-9,-6));H.lines();H.brows(HBROWN)
    H.cap(HBROWN,lambda p:H.hair_edge(p));H.beard(HBROWN,length=4.5,point=1.5,n=300,grey=HGREY,cheek=-6.5,thick=2.2,lipgap=1.4);H.moustache(HBROWN,w=14,curl=0.,thick=1.5);hood(H,TWOOL,QUILT,peak=((-34,30,0),(-78,4,0),32.,15.));return H
def cape_base(G,name):
    Q=near_arm(.3)[0];up=lambda p:np.min([sd_cap(p,J['upperarm_f']+V(-2,-2,0),lerp(J['upperarm_f'],J['forearm_f'],.6),40,38),sd_cap(p,Q[0],Q[1],40,42),sd_cap(p,Q[1],Q[2],42,41)],0);x=lambda h:float(TR.x(h));h=[410,440,475,500,518,534,550]
    T2=Trunk(h,[84,88,88,78,60,47,42],[58,60,58,50,43,38,35],x=[x(410)+2,x(440)+2,x(475),x(500),x(518)+1,x(534)+2,x(546)+3],yaw=[28]*7,ex=2.1)
    nu,nv=140,34;a=np.linspace(0,2*np.pi,nu,endpoint=False);v=np.linspace(0,1,nv)[:,None];t=531-15*np.exp(-(np.angle(np.exp(1j*(a-.1)))/.7)**2);H=t+(434+10*np.sin(a*2+2.)+5*np.sin(a*3)-t)*v
    X,o=overall(T2,a,H,3+12*v**1.3,body=lambda p:np.minimum(TR.sd(p)-7,up(p)),lift=2.5);X=heavyfolds(X,o,9,9.,.045,seed=12,closed=True,top=.05,start=(0.,.1,.2,.35),at=(.03,.12,.20,.28,.36,.54,.66,.78,.90));halves(G,X,a,28,3.,TWOOL,'cape','cape_f',T2.out,closed=True,up=2,name='mantle',lw=1.2,lining=QUILT)
def bookhand(G,name):
    W,E=J['hand_f'],J['forearm_f'];n=nrm((W-E)*V(1,0,1));a=np.cross(UP,n);a=a if a[0]>0 else -a;t,l=np.radians(13),np.radians(9)   # the book leans with its head toward him and a little out, on the fingers: the hand is turned with it
    u=UP*np.cos(t)-a*np.sin(t);a=a*np.cos(t)+UP*np.sin(t);n2=n*np.cos(l)-u*np.sin(l);u=u*np.cos(l)+n*np.sin(l);sc=1.08
    k=len(G.B.P);H=hand(G,W,n2,-u,-1,'hand_f',sc=sc,mat=TAN,flex=((8,78,12),(6,80,12),(8,78,14),(12,76,14)),spread=(7,2,-3,-8),thumb=((22,52),8,8),tb=.03)
    for p in G.B.P[k:]:
        if p['name']=='thumb' or (p['name'] in('nail','crease') and np.min(np.linalg.norm(p['V'].mean(0)-np.array([q for q,_ in H['thumb']]),axis=1))<9): p['W'][:]=0;p['W'][:,G.B.bn.index('thumb_f')]=1   # it lies beyond the book: a layer of its own, drawn before it
    th,wd,hg=24.,62.,80.;c=W+n2*(38*sc)+u*(7.5*sc+hg/2);part_off(G,'palm',lambda p:np.maximum((c-u*hg/2-p)@u+.8,(p-c)@n2),'thumb_f',9700+G.B.bn.index('hand_f')%2);   # the ball of the thumb stands up beyond the book
    G.sdf(lambda p:sd_box(p,c,np.stack([a,u,n2]),(wd/2,hg/2,th/2),2.5),c-70,c+70,2.,LEATH,'book',name='book',lw=1.15,tb=-.05);J['book']=c.copy()
def satchel(G,name):
    q=TS.pt(np.array(2.05),np.array(262.),22.);A=TS.ax(np.array(2.05),np.array(262.));o=nrm(A[2]*V(1,0,1));r=np.cross(UP,o);r=r if r[0]>0 else -r;ax=np.stack([r,UP,o]);G.sdf(lambda p:sd_box(p,q,ax,(43,34,13),7),q-70,q+70,2.2,BOOTL,'satchel',name='bag',lw=1.15)
    G.sheet(lambda U,V_:q+r*((U*2-1)*45)[...,None]+UP*(35-40*V_+5*np.abs(U*2-1)**3*V_)[...,None]+o*(14.5+2.5*np.sin(V_*np.pi))[...,None],30,14,2.4,BOOTL,'satchel',out=o,name='flap',lw=1.1,tb=.05)
    a=np.linspace(2.5,-1.0,60);s=(2.5-a)/3.5;h=350+165*np.minimum(s/.86,1)**.9;c=TR.c(h);D=nrm(TR.pt(a,h)-c);R=taut(hug(G,('torso',),c,D),4,False,2);P=c+D*(R+2)[:,None];G.tube(P,5.,BOOTL,'torso',rb=1.5,up=D,exp=5,m=12,name='strap',lw=.95)
    for x in (-36,36): t=q+r*x+UP*32+o*6;G.tube(spline(np.array([t,lerp(t,P[2],.5)+o*5,P[2]+D[2]*2]),16),4.4,BOOTL,'satchel',rb=1.4,up=o,exp=5,m=12,name='strap',lw=.9)
# ------------------------------------------------------------------------------------------------ the Prismatic
def head_pris(G,name):
    H=Head(G,V(43,592,8),32,pitch=9,sc=.96,age=.8,frown=.3,open=.85,nose=1.1,hump=1.,jaw=1.05,hollow=.8);H.meshed(1.15 if FINE else 1.6,neck=TR.c(518.)-H.F*2,r=21);H.eyes(look=(-6,2));H.lines();H.brows(HGREY);H.ears()
    H.beard(HGREY,length=3.,point=2,n=300,cheek=-6.5,thick=1.8,lipgap=1.4);H.moustache(HGREY,w=13,curl=0.,thick=1.4);part_off(G,'face',lambda p:(lambda q:q[:,1]+.35*q[:,0]+42)(H.loc(p)),'nape',9860);longhair(H,HGREY,onto=COLLAR[0],far='nape',n=80);loafhat(H,FELT,r=(47.,5.),wide=.86,tb=-.05);return H
def mantle(G,name):
    """midnight wool from the shoulders to the calves; its near edge goes down behind the arm"""
    nu,nv=130,70;u=np.linspace(0,1,nu);v=np.linspace(0,1,nv)[:,None];x=lambda h:float(TR.x(h));A0=1.40+.42*ss(0,.22,v)-.32*ss(.15,1,v);A1=4.95-.45*ss(0,.25,v);A=A0+(A1-A0)*u;H=512-(512-108-7*np.sin(u*8))*v
    TM=Trunk([90,200,300,400,470,500,515,530],[104,96,86,78,71,62,53,40],[70,64,56,50,45,42,36,28],Db=[126,112,97,77,57,44,36,28],x=[-22,-18,-12,2,16,20,21,22],yaw=[16,18,21,25,28,28,28,28],ex=2.1)
    X,o=overall(TM,A,H,2.+0*A,body=lambda p:np.minimum(TR.sd(p)-6,TS.sd(p)-16),lift=3.,smooth_=(2.,2.));X=heavyfolds(X,o,8,20.,.05,seed=5,at=(.10,.20,.33,.43,.57,.68,.82,.93),top=.10,start=(0.,0.,.1))
    # its near edge is turned back on itself: the lining shows there as a long uneven band
    k=9;e=X[:,:1]+(X[:,:1]-X[:,1:k+1])*-1.;w=(.35+.65*ss(0,.5,v)+.25*np.sin(v*9));e=X[:,:1]+(X[:,1:k+1]-X[:,:1])*w[...,None]+o[:,1:k+1]*(5.5*np.sin(np.linspace(.3,1.,k)*np.pi*.6))[None,:,None];cloth(G,e,2.6,QUILT,'back',TM.out,up=2,name='mantle lining',lw=1.1)
    halves(G,X,A[-1],16,3.4,MIDN,'back','back_f',TM.out,lining=QUILT,lw=1.2,up=2,name='mantle',tb=-.26,grp=9871);return X
def collar_pris(G,name):
    Q=near_arm(.3)[0];up=lambda p:np.min([sd_cap(p,J['upperarm_f']+V(-2,-2,0),lerp(J['upperarm_f'],J['forearm_f'],.35),39,37),sd_cap(p,Q[0],Q[1],39,41),sd_cap(p,Q[1],Q[2],41,41)],0);x=lambda h:float(TR.x(h))
    T2=Trunk([440,470,495,515,532,548],[84,86,80,61,43,37],[58,58,51,43,34,31],x=[x(440),x(470),x(495),x(515),x(532),x(546)],yaw=[28]*6,ex=2.1)
    nu,nv=130,30;a=np.linspace(.50,2*np.pi-.42,nu);v=np.linspace(0,1,nv)[:,None];pt_=np.exp(-(np.minimum(a-.5,2*np.pi-.42-a)/.20)**2);H=541+(472-20*pt_+5*np.sin(a*3)-541)*v
    X,o=overall(T2,a,H,3+9*v**1.3,body=lambda p:np.minimum(TR.sd(p)-10,up(p)),lift=2.5);X=heavyfolds(X,o,6,6.,.05,seed=14,top=.05,start=(.1,.25,.35));halves(G,X,a,28,3.2,MIDN,'cape','cape_f',T2.out,up=2,name='mantle',lw=1.2,lining=QUILT,tb=-.26);COLLAR[:]=[(X,T2.out)];return X
def staffhand(G,name):
    W,E=J['hand_f'],J['forearm_f'];a=nrm(V(.018,1,0));O,back=hold(E,W,a,-1,ob=14,d=36);grip(G,O,a,W,back,'hand_f',7.,sc=1.08,mat=TAN,ob=14,thumb='over',tb=.03);b=O-a*(O[1]-2)/a[1];top=O+a*(642-O[1])/a[1]
    t=np.linspace(0,1,40);G.tube(np.array([lerp(b,top,x) for x in t]),np.interp(t,[0,.55,1],[7.2,6.2,6.8]),OAK,'staff',m=16,name='staff',lw=1.1,tb=-.2);G.tube(np.array([b,b+a*26]),[7.,9.4],IRON,'staff',m=16,name='ferrule',lw=.9)
    c=top+a*38;armillary(G,c,a,33.,'staff');J['sphere']=c
def armillary(G,c,a,R,bone):
    """rings of brass joined at the poles; its heart is empty"""
    p=nrm(a+V(.10,0,.34));f=perp(V(.45,0,.9),p);s=np.cross(p,f)   # the sphere's own pole leans toward us, so that its level rings open to the eye
    G.ring(c,f,R,R,2.9,BRASS,bone,n=60,rt=1.5,name='meridian',lw=.9);G.ring(c,s,R-3,R-3,1.5,BRASS,bone,n=60,rt=1.5,name='colure',lw=.8);G.ring(c,p,R+1.,R+1.,3.,BRASS,bone,n=60,rt=1.4,name='horizon',lw=.9)
    z=nrm(p*np.cos(.42)+f*np.sin(.42)+s*.16);G.ring(c,z,R-5,R-5,1.1,BRASS,bone,n=60,rt=3.2,name='zodiac',lw=.9)
    G.ball(c+a*(R+4),4.6,BRASS,bone,name='finial',lw=.8);G.tube(np.array([c-a*(R+7),c-a*(R-1)]),[8.6,5.],BRASS,bone,m=16,name='socket',lw=.9)
def waist(G,name):
    belt(G,TR,lambda a:348-5*np.cos(a-.4),6.6,('torso','skirt'),lift=1.3,buck=.75,lie=False)
FINE=False   # True from the detail stage on
PARTS=dict(elementalist=(legs,robe,waist,sleeves,satchel,cape_base,bookhand,head_base),prismatic=(legs,robe,waist,sleeves,mantle,collar_pris,staffhand,head_pris))
def make(name='elementalist'):
    global TR,TS,f_c,r_c,name_;name_=name;J.clear();J.update({k:v.copy() for k,v in JP[name].items()});TR,TS=trunk_of(name),robe_of(name);f_c,r_c=fwd(28),rgt(28);G=Fig(BONES,31 if name=='elementalist' else 32);T=time.time()
    for p in PARTS[name]: p(G,name)
    H,m=hand_open(G);P=H['P'];M=G.B.pack();M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()}
    M['PIV']={'sign':P(0,38,0)*V(1,0,1)+UP*(P(0,38,0)[1]+36) if name=='elementalist' else J['sphere']};M['J'].setdefault('book',J['hand_f']);M['BOX']=dict(elementalist=(-190,250,-20,680),prismatic=(-200,250,-20,765))[name];print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
_LEG=(('robe',),(900.,899.),.78,.06)
_R=dict(courses=True,hair=0.,feather=6.,mend='sleeve',free={'near leg':1.,'far leg':1.},floor=dict(thigh_n=_LEG,thigh_f=_LEG,shin_n=_LEG,shin_f=_LEG),tidy=220.,box=(-330.,390.,-30.,830.))
RIGS={'elementalist':dict(_R,key='elementalist',rigbone=dict(cape='torso',cape_f='torso',thumb_f='hand_f'),group=dict(cape='body',cape_f='body',satchel='body',skirt='body',book='far',thumb_f='far'),whole=('04_skirt','03_shin_n','01_shin_f'),
  order=[('00_torso','cape_f'),('00_upperarm_f','upperarm_f'),('01_forearm_f','forearm_f'),('02_thigh_f','thigh_f'),('01_shin_f','shin_f'),('02_foot_f','foot_f'),('02_thigh_n','thigh_n'),('03_shin_n','shin_n'),('03_foot_n','foot_n'),('04_skirt','skirt'),('05_torso','torso'),('06_pelvis','pelvis'),('08_satchel','satchel'),('15_hand_f','thumb_f'),('16_book','book'),('17_hand_f','hand_f'),('19_upperarm_n','upperarm_n'),('14_head','head'),('13_torso','cape'),('20_forearm_n','forearm_n'),('24_hand_n','hand_n')]),
 'prismatic':dict(_R,key='elementalist__prismatic',rigbone=dict(nape='head',cape='torso',cape_f='torso',back_f='back',staff='hand_f'),group=dict(nape='body',cape='body',cape_f='body',back='body',back_f='body',skirt='body',staff='far'),whole=('04_skirt','02_shin_n','01_shin_f'),
  order=[('00_back','back_f'),('00_upperarm_f','upperarm_f'),('00_torso','cape_f'),('09_forearm_f','forearm_f'),('01_thigh_f','thigh_f'),('01_shin_f','shin_f'),('01_foot_f','foot_f'),('02_thigh_n','thigh_n'),('02_shin_n','shin_n'),('02_foot_n','foot_n'),('04_skirt','skirt'),('05_torso','torso'),('06_pelvis','pelvis'),('13_back','back'),('16_staff','staff'),('11_hand_f','hand_f'),('12_upperarm_n','upperarm_n'),('13_head','nape'),('13_torso','cape'),('14_head','head'),('15_forearm_n','forearm_n'),('17_hand_n','hand_n')])}
if __name__=='__main__': run(make,sys.argv)
