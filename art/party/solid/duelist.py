"""The Duelist and his paths as solids. python3 duelist.py <duelist|bladedancer|bloodletter|executioner> [px]

Who he is: a sword for hire, forty, lean and quick, with his pride in his hair and his beard. About 1580-1600.
- Rapier: swept hilt, ring and knuckle-bow over the hand, blade 0.78 m here (real ones 1.0 m), two fingers wide at most, held in line with the arm, first finger over the cross.
- Parrying dagger (left hand): straight cross with a side ring, blade 0.38 m, held high and point out behind, ready to come over the top.
- Black leather jerkin over a wool doublet: standing collar with the shirt's linen folded over it, wings at the shoulder, laced points, short skirts under the sash.
- Red sash wound twice and tied at the hip; the sword belt under it with the empty scabbard behind him.
- Half cape on the left shoulder, black, lined red. Wool breeches with a sewn patch; soft boots, their tops turned down under the knee.
Sizes (1 unit = 1/325 m). Standing straight these men are about 2.0 m, an eighth over a real man of 1.78 m, and their gear is meant to be an eighth over the real piece, within a tenth of that:
  boots 0.37 m over the sole (real 0.31 -> 0.35); rapier hilt 0.21 from block to button (0.18 -> 0.20), front quillon 0.13 (0.11 -> 0.12); parrying dagger's blade 0.39 (0.35 -> 0.40);
  frame saw 0.62 over all, blade 0.41 (0.55, 0.36 -> 0.62, 0.41); falciform knife's blade 0.33 along the back (0.26 -> 0.29, a little more so that it reads); headsman's sword: blade 0.80 long, 0.08 wide, cross 0.27 (0.82, 0.065, 0.22 -> 0.92, 0.073, 0.25).
  Not within it, on purpose: the rapier's blade is short (0.78 for 1.0) so that he fits his place in a fight, and 0.035 wide for 0.025 so that it is seen there; the headsman's grip is 0.31 for 0.28 because two gloved fists hold it.
What was wrong in the drawing: flat tubes for limbs, hilts laid on the hand, boots like gaiters, a cape of straight stripes, one dull brown for everything.
Stance: right side toward us and leading, chest turned a little away (a left arm can only then go back so far), hips more open, his face toward the foe and us."""
import sys, pickle, time
from people import *
from studio import run
buckle_=buckle
BONES=['root','pelvis','torso','head','hair_queue','upperarm_f','forearm_f','hand_f','dagger','upperarm_n','forearm_n','hand_n','rapier','hilt','hilt_f','mantle','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n','cape','neck','scabbard','sash_1','sash_2','sash_b','hank_rope','coil_rope','apron','cape_n','scabbard_2','plume','case','smock']
J0=dict(pelvis=V(12,322,0),torso=V(14,346,0),head=V(8,536,4),hair_queue=V(-18,588,8),
 upperarm_n=V(24,503,62),forearm_n=V(94,436,102),hand_n=V(160.6,402.7,109.7),rapier=V(182.6,380.7,138.7),
 upperarm_f=V(-18,503,-44),forearm_f=V(-102,528,-72),hand_f=V(-66.6,588.7,-97.3),dagger=V(-52.6,614.7,-101.3),
 thigh_n=V(26,322,26),shin_n=V(106,190,46),foot_n=V(130,50,42),thigh_f=V(-4,330,-26),shin_f=V(-52,190,-34),foot_f=V(-114,59,-52),cape=V(-35,509,-20))
J={k:v.copy() for k,v in J0.items()}
A_R=nrm(V(.770,-.638,.03)); A_D=nrm(V(-.80,.60,-.04))
CH,PV=-14.,2.     # where the chest and the hips look
TR=Trunk([296,322,346,366,400,440,475,500,515,528,540],[49,50,43,39.5,45,53,56,54,45,30,22],[39,40,35,32.5,38,43,42,37,31,25,20],x=[10,11,13,13,10,6,4,3,4,6,8],z=[0,0,0,0,0,0,0,0,0,1,2],yaw=[PV,PV,PV-2,-5,-8,-12,CH,CH,CH,CH,CH],ex=2.2)
WAYS=dict(bladedancer=(V(.88,-.47,.03),V(-.72,.69,-.04)),bloodletter=(V(.80,-.60,.03),V(-.906,-.42,.25)),executioner=(V(.671,-.683,-.287),V(.671,-.683,-.287)))   # where the two hands' blades point, if not as the Duelist's
def trunk_of(name):
    h=[296,322,346,366,400,440,475,500,515,528,540];W=[49,50,43,39.5,45,53,56,54,45,30,22];D=[39,40,35,32.5,38,43,42,37,31,25,20];x=[10,11,13,13,10,6,4,3,4,6,8];ya=[PV,PV,PV-2,-5,-8,-12,CH,CH,CH,CH,CH]
    if name=='bladedancer': x=[18,20,22,21,15,6,-1,-6,-7,-6,-4];W=[49,50,42,37.5,44,55,58,55,45,30,22];D=[39,40,33,30.5,38,47,48,40,31,25,20];ya=[4,4,2,0,-4,-8,-10,-10,-10,-10,-10]                 # breast out, shoulders back
    if name=='bloodletter': x=[8,9,10,11,14,22,32,41,48,53,58];D=[40,41,38,37,43,49,47,39,31,25,20]                # bent over his work
    if name=='executioner': W=[52,54,49,47,52,60,64,62,52,34,25];D=[42,44,41,40,45,50,49,43,35,27,22];x=[10,11,12,12,10,8,7,7,8,9,10];ya=[12,12,12,12,12,12,12,12,12,12,12]   # thick and square, turned to us
    return Trunk(h,W,D,x=x,z=[0,0,0,0,0,0,0,0,0,1,2],yaw=ya,ex=2.2)
JP=dict(duelist={},
 # upright and showy, a man who knows he is watched: his weight on the back leg, the front one long and light, toe turned out; hips forward, breast and chin up; the rapier far out, the second blade in a wide arc
 bladedancer=dict(head=V(-3,542,4),hair_queue=V(-29,596,8),upperarm_n=V(15,507,62),forearm_n=V(98,470,106),hand_n=V(172,462.2,113.8),rapier=V(194,441.2,142.8),upperarm_f=V(-29,505,-44),forearm_f=V(-118,532,-68),hand_f=V(-128,601.8,-92.9),dagger=V(-121,629.8,-96.9),thigh_n=V(34,326,26),shin_n=V(104,190,46),foot_n=V(148,68,42),thigh_f=V(4,334,-26),shin_f=V(16,190,-22),foot_f=V(-44,50,-46),cape=V(-40,509,-20)),
 # bent over his work, patient: back round, head low before him, knees bent, feet flat and close, elbows in; the knife at belly height, the saw low at his side
 bloodletter=dict(head=V(58,522,6),hair_queue=V(34,568,8),upperarm_n=V(45,486,72),forearm_n=V(64,398,100),hand_n=V(125,358,109),rapier=V(147,335,135),upperarm_f=V(8,488,-44),forearm_f=V(-54,424,-76),hand_f=V(-93,366,-98),dagger=V(-111,335,-111),thigh_n=V(24,320,28),shin_n=V(98,188,48),foot_n=V(66,50,42),thigh_f=V(-8,326,-28),shin_f=V(18,176,-32),foot_f=V(-62,50,-52)),
 executioner=dict(head=V(10,536,4),upperarm_n=V(14,491,68),forearm_n=V(73,418,73),hand_n=V(112,364,43),rapier=V(115,326,43),upperarm_f=V(4,488,-52),forearm_f=V(70,446,-3),hand_f=V(78,379,24),dagger=V(83,360,57),thigh_n=V(28,322,34),shin_n=V(92,186,60),foot_n=V(120,48,60),thigh_f=V(-8,328,-30),shin_f=V(-64,188,-44),foot_f=V(-116,46,-62)))
def blocks(G):
    """the bare masses, to judge stance and proportion"""
    G.sheet(lambda U,V_:TR.pt(U*2*np.pi,540-250*V_),80,60,2,WOOL,'torso',out=TR.out,closed=True)
    for s in 'nf':
        G.tube(np.array([J['upperarm_'+s],J['forearm_'+s]]),[24,18],WOOL,'upperarm_'+s,m=20);G.tube(np.array([J['forearm_'+s],J['hand_'+s]]),[18,13],WOOL,'forearm_'+s,m=20)
        G.tube(np.array([J['thigh_'+s],J['shin_'+s]]),[38,27],WOOL,'thigh_'+s,m=20);G.tube(np.array([J['shin_'+s],J['foot_'+s]]),[27,17],WOOL,'shin_'+s,m=20)
# ------------------------------------------------------------------------------------------------ head
HEADS=dict(duelist=dict(C=V(29,583,10),yaw=36,pitch=-4,look=(-9,-1)),bladedancer=dict(C=V(20,591,10),yaw=42,pitch=8,look=(-11,-3)),bloodletter=dict(C=V(85,556,12),yaw=38,pitch=-17,look=(-8,4)),executioner=dict(C=V(28,586,14),yaw=44,pitch=-7,look=(-7,1)))
def head(G,path):
    a=HEADS[path];H=Head(G,a['C'],a['yaw'],pitch=a['pitch'],sc=.96,age=.40,frown=.55 if path!='bladedancer' else .3,open=.84,nose=1.05,hump=.9,jaw=1.03,mouth=.35 if path=='bladedancer' else 0.);NB=(TR.c(515. if path!='bloodletter' else 523.)-H.F*(4 if path!='bloodletter' else 1),21 if path!='bloodletter' else 18.5);H.meshed(1.15 if FINE else 1.6,neck=NB[0],r=NB[1]);H.eyes(look=a['look']);H.lines(brow=1. if path!='executioner' else 0.);H.brows(lift=1.2 if path=='bladedancer' else 0.)
    if path=='executioner': return H
    bl=path=='bloodletter';NK=(-30.,.65) if bl else (-40.,.30);neck_apart(G,H,lambda q:q[:,1]+NK[1]*q[:,0]-NK[0],J['head']-UP*6 if bl else J['head'],*NB,**dict(wide=38.,flare=.5) if bl else {})   # it turns with the head, but goes down behind the collar and ends in a round about the joint: when he bows far, its end does not stand up out of it
    if path=='bloodletter': H.coif(RAW,tb=.055)
    else:
        H.ears(ring=1);T=V(-46,3,0);J['hair_queue']=H.P(-43,5,0);H.slick(HBLACK,T);q=[T,T+V(-9,-1,0),T+V(-18,-13,2),T+V(-22,-36,3),T+V(-16,-62,4),T+V(-20,-84,4)];H.queue(HBLACK,q,w=6.5)
    H.beard(HBLACK,length=5.5,point=8,n=320,grey=HGREY,cheek=-6.5,thick=2.4,lipgap=1.45);H.moustache(HBLACK,w=15.5,curl=4. if path!='bloodletter' else 0.,thick=1.6)
    if path=='bladedancer':
        beret(H,VELVET,r=56,lean=(-1.,3.));plume(G,[H.P(-6,36,44),H.P(-6,66,48),H.P(-22,94,46),H.P(-52,108,43),H.P(-82,98,40),H.P(-98,74,38)],'head',w=21,n=84)
        G.ball(H.P(-7,36,44),(5,5,3),BRASS,'head',ax=np.stack([H.F,H.U,H.R]),nu=18,nv=10,lw=.7,name='brooch')
    return H
# ------------------------------------------------------------------------------------------------ weapons
def rapier(G,O,a,wr,back,bone='rapier',L=250.,front='hilt'):
    """swept hilt of about 1590. O the middle of the grip, the frame that of the hand"""
    w=nrm(np.cross(back,a));w=w if w@(wr-O)>0 else -w;b=nrm(np.cross(a,w));b=b if b@np.asarray(back)>0 else -b;P=lambda t,y=0.,z=0.:O+a*t+w*y+b*z;FR=front;T=lambda q,r,**k:G.tube(spline(np.array([P(*x) for x in q]),k.pop('n',26)),r,k.pop('mat',STEEL),k.pop('bn',FR),m=9,up=k.pop('up',b),lw=k.pop('lw',.85),**k)
    G.tube(np.array([P(t) for t in np.linspace(-23,21,20)]),np.interp(np.linspace(0,1,20),[0,.4,1],[4.2,5.6,4.6]),DLEATH,bone,m=16,name='grip',lw=.8)
    for i in range(12): G.ring(P(-20+i*3.5),a+w*.12,5.6,5.6,.75,BRASS,bone,n=20,m=6,name='wire',lw=.3,tb=-.1)
    ax=np.stack([w,a,b]);G.ball(P(-32),(8.2,10.,8.2),STEEL,FR,ax=ax,nu=24,nv=14,name='pommel',lw=.95);G.ball(P(-42.5),(3,3.4,3),STEEL,FR,ax=ax,name='button',lw=.7);G.ring(P(-24),a,5.6,5.6,1.6,STEEL,bone,name='collar',lw=.6)
    G.sdf(lambda p:sd_box(p,P(25),ax,(6,5.2,5.),1.5),P(25)-12,P(25)+12,.9,STEEL,bone,name='block',lw=.8)
    # three things, all joined at the block: the cross, the bow that comes from it round the knuckles to the pommel, and one ring standing out over the back of the hand (reviewer: more bars are a knot of wire in a fight)
    q=25;T([(q,-4,0),(q+1,14,0),(q+2.5,27,0),(q+6,36,0)],[4.,3.5,3.1,3.6],name='cross',bn=bone);G.ball(P(q+7,38,0),4.5,STEEL,bone,ax=ax,lw=.85,name='knob')
    T([(q,-3,0),(q+2,-17,1),(q-6,-27.5,2),(-6,-28.5,2),(-24,-19,1),(-32,-6,0)],[4.,3.6,3.5,3.5,3.4,3.2],n=40,name='bow')
    T([(q,12,1),(q+3,13,15),(q+5,0,25),(q+3,-14,16),(q,-14,1)],[3.2,3.4,3.8,3.4,3.2],n=36,name='ring',up=a)
    x=np.r_[0.,18,26,np.linspace(40,L*.86,9),L*.91,L*.95,L*.98,L*1.005];h=np.r_[5.7,5.7,5.6,np.interp(np.linspace(0,1,9),[0,.6,1],[5.5,4.6,3.7]),3.1,2.2,1.3,.5];o_=np.vstack([np.c_[x,-h],[[L*1.02,0.]],np.c_[x,h][::-1]]);bv=np.r_[h*.82,0.,h[::-1]*.82] if bone!='dagger' else lambda o:np.abs(o[:,1])*.72;flat(G,P(q+4),np.stack([a,w,b]),o_,(lambda t:np.interp(t,x,h)*.12) if bone=='dagger' else lambda x:np.interp(x,[0,L*.80,L*.92,L*.98,L*1.02],[2.1,1.9,1.2,.5,.08]),STEEL,bone,bevel=bv,name='blade',lw=.95,tb=.12)
    return P
def dagger(G,O,a,wr,back,bone='dagger',L=128.):
    w=nrm(np.cross(back,a));w=w if w@(wr-O)>0 else -w;b=nrm(np.cross(a,w));b=b if b@np.asarray(back)>0 else -b;P=lambda t,y=0.,z=0.:O+a*t+w*y+b*z;ax=np.stack([w,a,b])
    G.tube(np.array([P(t) for t in np.linspace(-23,21,20)]),np.interp(np.linspace(0,1,20),[0,.45,1],[4.2,5.8,4.8]),DLEATH,bone,m=16,name='grip',lw=.8)
    for i in range(11): G.ring(P(-20+i*3.8),a+w*.12,5.7,5.7,.8,BRASS,bone,n=20,m=6,name='wire',lw=.3,tb=-.1)
    G.ball(P(-31),(8,8.4,8),STEEL,bone,ax=ax,nu=22,nv=12,name='pommel',lw=.95);G.ball(P(-40),(2.8,3,2.8),STEEL,bone,name='button',lw=.7)
    G.sdf(lambda p:sd_box(p,P(24),ax,(6,4.6,5.),1.5),P(24)-12,P(24)+12,.9,STEEL,bone,name='block',lw=.8)
    for s in (1,-1): G.tube(spline(np.array([P(24,s*4),P(24,s*20),P(27,s*34)]),16),[3.,2.5,3.],STEEL,bone,m=9,up=b,name='quillon',lw=.9);G.ball(P(27.5,s*35),4.,STEEL,bone,lw=.8,name='knob')
    G.tube(spline(np.array([P(25,12,-2),P(26,9,-14),P(27,0,-18),P(26,-9,-14),P(25,-12,-2)]),24),2.5,STEEL,bone,m=9,up=a,name='ring',lw=.8)
    t=np.linspace(0,1,40);R=np.interp(t,[0,.1,.5,.92,1],[6.6,6.8,5.4,2.6,.3]);G.tube(np.array([P(27+L*x) for x in t]),R,STEEL,bone,rb=np.interp(t,[0,.1,.6,1],[2.8,2.6,2.,.3]),up=b,m=8,exp=1.05,name='blade',lw=1.,tb=.12)
    return P
def hands(G,path):
    # the rapier hand, turned knuckles up; the dagger hand upright behind his head
    O=J['rapier'];b=perp(V(.52,.66,.52),A_R)
    if path=='bloodletter':
        grip(G,O,A_R,J['hand_n'],b,'hand_n',5.6,sc=1.08,mat=TAN,ob=40,thumb='behind',fore=(J['forearm_n'],12.5),stub=0.,waist=1.55);knife(G,O,A_R,J['hand_n'],b);O=J['dagger'];b=hold(J['forearm_f'],J['hand_f'],A_D,-1,42)[1];grip(G,O,A_D,J['hand_f'],b,'hand_f',6.2,sc=1.08,mat=TAN,ob=42,knuckles=.2,thumb='behind',stub=0.,waist=1.4,fore=(J['forearm_f'],12.));saw(G,O,A_D,J['hand_f'],b);return
    grip(G,O,A_R,J['hand_n'],b,'hand_n',5.2,sc=1.05,mat=DLEATH,ob=46,thumb='behind');rapier(G,O,A_R,J['hand_n'],b)
    O=J['dagger'];b=perp(V(.1,-.2,-1),A_D);grip(G,O,A_D,J['hand_f'],b,'hand_f',5.4,sc=1.05,mat=DLEATH);dagger(G,O,A_D,J['hand_f'],b) if path=='duelist' else rapier(G,O,A_D,J['hand_f'],b,bone='dagger',L=208.,front='hilt_f')
# ------------------------------------------------------------------------------------------------ clothes
NC=26   # channels round the jerkin
def ch(a): return np.abs(np.sin(a*NC/2))**.55
def jerkin(G,path):
    """black leather, boned in channels from shoulder to waist, rubbed along their ridges, laced down his right side"""
    top=lambda a:530-6*np.exp(-((np.abs(np.angle(np.exp(1j*a))))/.6)**2);LA=1.88;gap=lambda a,h:np.exp(-((np.angle(np.exp(1j*(a-LA))))/.055)**2)*ss(490,470,h)*ss(372,384,h)
    def fn(U,V_): a=U*2*np.pi;h=top(a)+(348-top(a))*V_;k=ss(524,500,h);return TR.pt(a,h,1.5+2.6*ch(a)*k-3.0*gap(a,h)+1.6*np.sin(h*.21+2*np.sin(a*2))*ss(396,366,h)*(.5+.5*np.sin(a*3+1)))
    U=np.linspace(0,1,260,endpoint=False);rub=(np.tile(ch(U*2*np.pi)*.95-.42,(60,1))+.25*np.linspace(0,1,60)[:,None]**3).ravel();G.sheet(fn,260,60,2.6,DLEATH,'torso',out=TR.out,closed=True,name='jerkin',uvs=(330,180),lw=1.2,wr=np.r_[rub,rub],tb=.0)
    q=lambda a,h,o:TR.pt(np.array(a),np.array(float(h)),o);hs=np.linspace(474,384,8);G.tube(np.array([q(LA,h,.6) for h in np.linspace(484,376,30)]),np.interp(np.linspace(0,1,30),[0,.15,.9,1],[.4,3.,3.,.4]),BLACK,'torso',rb=.5,up=TR.ax(np.array(LA),np.array(430.))[2],m=8,lw=.4,name='slit',tint=0)
    for h in hs:
        for sg in (1,-1): G.ball(q(LA+sg*.115,h,4.4),(1.9,1.9,1.),BRASS,'torso',ax=TR.ax(np.array(LA),np.array(h)),lw=.4,name='eyelet')
    for h0,h1 in zip(hs[:-1],hs[1:]):
        for sg in (1,-1): G.tube(np.array([q(LA+sg*.115,h0,5.2),q(LA,(h0+h1)/2,5.4+.5*sg),q(LA-sg*.115,h1,5.2)]),1.15,HEMP,'torso',m=6,lw=.45,name='lace',tb=.05)
    for sg in (1,-1): G.tube(spline(np.array([q(LA+sg*.115,384,5.2),q(LA+sg*.03,378,7.),q(LA+sg*.10,366,9.),q(LA+sg*.12,352,10.)]),10),1.1,HEMP,'torso',m=6,lw=.45,name='lace',tb=.05)
    # standing collar, and the shirt folded down over it
    G.sheet(lambda U,V_:TR.pt(U*2*np.pi,514+22*V_,2.5+1.5*V_),90,10,2.4,DLEATH,'torso',out=TR.out,closed=True,name='stand',uvs=(160,22),lw=1.);collar(G,TR,533.,RAW,drop=21,off=4,flare=15,tb=.02,gap=.35,point=8)
    # its short skirts: nine tabs, lapped, sewn to the waist under the sash, stitched along their edges
    n=9
    for i in range(n):
        a0=2*np.pi*(i-.10)/n+.2;a1=2*np.pi*(i+1.0)/n+.2;o=2.+1.6*(i%2)
        def tf(U,V_): P=TR.pt(a0+(a1-a0)*U,364-62*V_-3.5*np.sin(U*np.pi)*V_,1.6+o*V_+10*V_**1.4+1.2*np.sin(U*7+i)*V_);k=ss(.12,.45,V_)[...,None];return P*(1-k)+press_out(P,THIGHS,3.+1.6*(i%2))*k
        X,_=G.sheet(tf,24,18,2.4,DLEATH,'pelvis',out=TR.out,name='tab',uvs=(34,56),lw=1.05,wr=np.tile(np.repeat(np.interp(np.linspace(0,1,18),[0,.7,1],[-.2,.0,.55]),24),2),tint=.10);G.tube(np.vstack([X[:,0],X[-1],X[::-1,-1]]),1.2,DLEATH,'pelvis',m=6,lw=.45,name='hem',tb=.12,wr=.6)
        e=np.vstack([X[9:-2,2],X[-3,2:-2],X[9:-2,-3][::-1]]);N=nrm(TR.out(e))
        for j in range(0,len(e)-1,2): G.tube(np.array([e[j],lerp(e[j],e[j+1],.8)])+N[j]*.6,.45,DLEATH,'pelvis',m=5,lw=.12,name='stitch',tb=.36,tint=0)
def wing(G,S,E,bone,out,mat=DLEATH,r=31.,l=22.,n=7,tb=0.,span=2.1,back=9.,flare=9.,lift=4.,turn=0.):
    """a jerkin's shoulder wing: lapped tabs standing out over the top of the sleeve"""
    u=nrm(E-S);t=perp(nrm(UP*.55+np.asarray(out,float)*.90),u);s=np.cross(u,t);t,s=t*np.cos(turn)+s*np.sin(turn),s*np.cos(turn)-t*np.sin(turn);c=S-u*back
    G.tube(np.array([c-u*2+(t*np.cos(a)+s*np.sin(a))*(r+lift-1) for a in np.linspace(-span-.15,span+.15,50)]),[1.,4.4,5.,4.4,1.],mat,bone,m=10,name='roll',lw=1.,tb=tb+.06,wr=.3)
    for i in range(n):
        a0=-span+2*span*(i-.06)/n;a1=-span+2*span*(i+1.02)/n;o=1.2*(i%2)
        X,_=G.sheet(lambda U,V_:(lambda a:c+u*(l*V_*(1-.16*(np.abs(U*2-1))**3))[...,None]+(t*np.cos(a)[...,None]+s*np.sin(a)[...,None])*(r+lift+o+flare*V_**.8-3*V_**3)[...,None])(a0+(a1-a0)*U),16,10,2.2,mat,bone,out=lambda p:p-c-np.outer((p-c)@u,u),name='wing',uvs=(18,l),lw=1.,tb=tb-.10,tint=.12);G.tube(np.vstack([X[:,0],X[-1],X[::-1,-1]]),1.0,mat,bone,m=6,lw=.4,name='hem',tb=tb+.12,wr=.6)
def arms(G,path):
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];d=nrm(E-S);P_,el=near_arm(.88);X,C=sleeve(G,P_,[27,30,27.5,24,21,15,12],('upperarm_n','forearm_n'),(el,),WOOL,elbow=E,body=[lambda p:TR.sd(p)-5],wear=.5,tuck=(W-nrm(W-E)*10,nrm(W-E),14.,8),joint=.88,ease=1.08,slack=1.08,seed=5,nv=64,tb=-.20,name='sleeve',made=(('bend',el,nrm(S-E)+nrm(W-E),3.4,5),('ring',.74,.93,2.0,3),('pull',.12,.56,V(-.3,-.6,.6),2.4,.5)))
    slashes(G,X,('upperarm_n',),(.27,.54),(-.80,-.38,.06,.48),C)
    wing(G,S,E,'upperarm_n',r_c,back=-9.,r=32.5,span=1.8,turn=-.30);tube_seam(G,X,C,V(.3,-1,.5),.62,.86,'forearm_n',WOOL,tb=-.2);glove_cuff(G,E,W,'forearm_n',l=30,r0=15,r1=25)
    S,E,W=J['upperarm_f'],J['forearm_f'],J['hand_f'];d=nrm(E-S);sleeve(G,[S-d*7+r_c*6,E,lerp(E,W,.88)],[29,28,25,22,20,14.5,11.5],('upperarm_f','forearm_f'),(.58,),WOOL,elbow=E,wear=.4,tuck=(W-nrm(W-E)*10,nrm(W-E),14.,8),even=(.36,.50),round_=.50,root=.98,joint=.82,ease=1.08,slack=1.08,seed=6,nv=60,tb=-.10,name='sleeve',made=(('bend',.58,nrm(S-E)+nrm(W-E),2.,4),('ring',.72,.92,1.8,2),('pull',.15,.55,V(-.3,-.6,.6),2.2,-.5),('pull',.10,.45,V(0,.2,1),2.0,.4)))
    wing(G,S,E,'upperarm_f',-r_c,back=1.);glove_cuff(G,E,W,'forearm_f',l=27,r0=15,r1=24)
def near_arm(end):
    """the line of the near arm: only the shoulder joins the body; a hand's breadth below it the arm lies on what the body wears, its whole round outside (Cole, 2026-12-30). end: how far to the wrist.
    returns the points and where along them the elbow is"""
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];d=nrm(E-S);P=np.array([S-d*7-V(0,0,17),lerp(S,E,.27)+V(0,0,.42*(E-S)[2]),E,lerp(E,W,end)]);L=np.linalg.norm(np.diff(P,axis=0),axis=1);return P,float((L[0]+L[1])/L.sum())
def slashes(G,X,bone,vs,us,C,mat=LINEN,l=26.,w=3.9):
    """cuts in a sleeve with the shirt pulled out through them. X the sleeve's grid, vs where along (0..1) they begin and end, us: angles from the side that looks up and at us"""
    nv,nu=X.shape[:2];fn=smoothgrid(X,nu,nv,True);n=14;ref=nrm(V(-.15,.75,.65))
    i0=int(np.mean(vs)*(nv-1));D=nrm(X[i0]-C[i0]);k0=int(np.argmax(D@ref))/nu
    for a in us:
        u=k0+a/(2*np.pi)*1.25;v=np.linspace(vs[0],vs[1],n)+.012*np.sin(a*9);P=fn(np.full(n,u%1.)[None],v[None])[0];Q=fn(np.full(n,(u+.01)%1.)[None],v[None])[0];ci=np.clip((v*(nv-1)).astype(int),0,nv-1);o=nrm(P-C[ci]);e=np.sin(np.linspace(0,np.pi,n))**.7
        G.tube(P+o*.3,e*(w+1.6)+.3,BLACK,bone[0],rb=1.0,up=o,m=8,name='slash',lw=.5,tint=0);G.tube(P+o*.9,e*w+.15,mat,bone[0],rb=e*2.6+.2,up=o,m=12,name='shirt',lw=.7,tb=-.02,disp=lambda s,p:.5*np.sin(p*3+s*17))
f_c,r_c=fwd(CH),rgt(CH)
THR=[41,42,38,32,28,25,22]
def THIGHS(p):
    d=1e9
    for s,z in (('n',-5),('f',5)):
        h,k=J['thigh_'+s]+V(0,8,z),J['shin_'+s]
        for i in range(3): d=np.minimum(d,sd_cap(p,lerp(h,k,i*.25),lerp(h,k,(i+1)*.25),THR[i]*1.12,THR[i+1]*1.12))
    return d
BOOTS=dict(duelist=dict(mat=BOOTL,tb=-.13,fasten='strap',cuff=24,cuff_out=9,h0=.17,ankle_r=17.5,draw_in=45.),
 bladedancer=dict(mat=DLEATH,tb=-.13,fasten='spur',cuff=37,cuff_out=15,h0=.08,spring=5.,r=(29.5,31.5,27,18.5,16.5),ankle_r=17.,draw_in=45.),
 bloodletter=dict(mat=BOOTL,tb=-.27,fasten='lace',cuff=0,h0=.50,r=(28,26.5,22.5,19,17.5),slack=1.09,ankle_r=17.5),
 executioner=dict(mat=DLEATH,tb=-.17,fasten='buckles',cuff=0,h0=.05,r=(31,33,30,21.5,19),metal=IRON,foot=1.,ankle_r=18.5))
def legs(G,path,mat=WOOL,tb=-.07,patch=True):
    y1,y2,p1,p2=dict(bladedancer=(26,-30,16,0),bloodletter=(4,-16,0,0),executioner=(16,-38,0,0)).get(path,(-4,-24,0,10));bo=dict(BOOTS[path]);btb=bo.pop('tb');hose=path=='bloodletter'
    if path!='duelist': bo.update(stump=45.,wing=.45)
    for s,yaw,sd,ti,pt_ in (('n',y1,1,0.,p1),('f',y2,-1,-.07,p2)):
        H,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=nrm(A-K);out=V(0,0,1.)*sd;end=K+d*(75 if hose else 30);kn=float(np.linalg.norm(H+V(0,8,-sd*5)-K));kn/=kn+(75 if hose else 30);b='thigh_'+s
        X,C=sleeve(G,[H+V(0,8,-sd*5),K,end],[41,42,38,31,28,23,18] if hose else THR,(b,'shin_'+s),(kn,),mat,elbow=K,ease=1.02 if hose else 1.08,slack=1.03 if hose else 1.08,seed=7+sd,nu=64,nv=84 if hose else 72,tb=tb+ti,name='breeches',folds=2.,g=.4,steps=60,wear=.55,knee=1.07,joint=(1.03 if s=='n' else 1.08) if hose else 1.05 if path=='executioner' else .96,even=(.04,.20) if hose else None,ends=(.80,1.),tuck=(lerp(K,A,bo['h0'])-d*(9 if bo['cuff'] else 0),d,bo.get('r',(28.5,))[0]*(1.03 if bo['cuff'] else 1.0)-2.),
          made=(lambda m_:(('bend',kn-.01,V(-1,-.2,.35),1.,3),) if hose else tuple(q for q in m_ if q[0]=='pull') if path=='executioner' else m_)((('bend',kn-.01,V(-1,-.2,.35),3.0 if not hose else 1.6,5),('ring',kn-.18,kn,2.0 if not hose else .8,3),('pull',.06,.60*min(kn/.8,1),V(-.75,0,.65),4.2,.75),('pull',.10,.72*min(kn/.8,1),V(.1,0,1),3.6,.45),('pull',.05,.45,V(-.95,0,.3),3.4,.9),('pull',.30,.80*min(kn/.8,1),V(.8,0,.6),3.,-.3),('pull',.02,.35,V(.6,0,.8),3.,-.5))+((('ring',.72,.92,1.2,3),) if hose else ())))
        if path!='bladedancer': k_=tube_seam(G,X,C,V(-.35,0,1.),.10,kn,b,mat,tb=tb+ti,plain=hose)
        if path=='executioner': pass   # his boots come up over the lower seam
        elif path!='bladedancer': tube_seam(G,X,C,None,kn-.035,.99,'shin_'+s,mat,tb=tb+ti,k=k_,plain=hose)
        else: panes(G,X,C,b,s=='n',ti)
        boot(G,K,A,yaw,s,out,tb=ti+btb,seed=4+sd,pitch=pt_,**bo)

        if s=='n' and patch: on_tube(G,X,C,(np.argmax(nrm(X[42]-C[42])@nrm(V(.35,0,1)))/64.)%1,.60,.062,.075,BOOTL,b,seed=4,tb=.05)
        # the road: mud on the soles and up the boots, the knees dark with it
        f=fwd(yaw)
        for x,r,k in ((-18,26,.55),(22,30,.55),(66,26,.6)): G.stain(A*V(1,0,1)+f*x+UP*(2+max(0,(A[1]-52)*(1 if x<0 else 0))),r,.3,k,1)
        for t_,x,r in ((.62,12,7),(.78,-8,9),(.86,14,8),(.70,2,5)): G.stain(lerp(K,A,t_)+V(x,0,18*(1 if s=='n' else -.2)),r,.6,.55,1)
        if path=='duelist': G.stain(K+V(14,-4,16),17,.4,.35,1)
    if path=='bladedancer': G.sdf(lambda p:sd_ell(p,V(3,337,0),np.stack([fwd(PV),UP,rgt(PV)]),(41,21,45)),V(-52,300,-60),V(64,366,60),2.2,mat,'pelvis',name='seat',lw=1.,tb=tb)   # full in the seat, up under the sash
    G.sdf(lambda p:smin(sd_ell(p,V(9,318,0),np.stack([fwd(PV),UP,rgt(PV)]),(39,30,46)),sd_ell(p,V(4,340,0),np.eye(3),(36,24,43)),10),V(-50,280,-60),V(66,372,60),2.2,mat,'pelvis',name='seat',lw=1.,tb=tb)
def panes(G,X,C,bone,near,ti):
    """velvet cut in long panes over the thigh, white silk drawn out between them; gold braid down the outer seam"""
    nv,nu=X.shape[:2];fn=smoothgrid(X,nu,nv,True);n=26;i0=int(.32*(nv-1));k0=int(np.argmax(nrm(X[i0]-C[i0])@nrm(V(.0,0,1.))))/nu
    for a in np.linspace(-1.15,1.15,6):
        u=k0+a/(2*np.pi)*1.0;v=np.linspace(.10,.60,n)+.02*np.cos(a*3);P=fn(np.full(n,u%1.)[None],v[None])[0];ci=np.clip((v*(nv-1)).astype(int),0,nv-1);o=nrm(P-C[ci]);e=np.sin(np.linspace(0,np.pi,n))**.6
        G.tube(P+o*.2,e*4.6+.3,BLACK,bone,rb=.9,up=o,m=8,name='slash',lw=.5,tint=0);G.tube(P+o*.8,e*(3.3+.5*np.sin(v*50+a*9))+.15,WHITE,bone,rb=e*2.4+.2,up=o,m=12,name='silk',lw=.6,tb=-.10+ti,disp=lambda s,p:.5*np.sin(p*2+s*30))
        for z in (1,-1): sd=nrm(np.cross(np.gradient(P,axis=0),o));G.tube(P+o*1.1+sd*z*(e*4.6+1.2)[:,None],.75,BRASS,bone,m=6,lw=.3,name='braid',tb=-.05)
    u=(k0+2.05/(2*np.pi))%1.;v=np.linspace(.06,.77,60);P=fn(np.full(60,u)[None],v[None])[0];ci=(v*(nv-1)).astype(int);o=nrm(P-C[ci]);G.tube(P+o*.9,2.4,BRASS,bone,rb=.9,up=o,m=8,exp=3,name='braid',lw=.6,tb=-.08)
BR={}
WORN=('pelvis','thigh_n','thigh_f','torso');OFF=('sash','knot','tail','fringe','scabbard','chape','locket','hanger','lace','case','tool')
def backmost(B,d=0.):
    """the place on a belt that stands farthest back, as the picture shows it; d: so far round to his left from there (radians)"""
    q=np.linspace(2.2,4.4,111);return B(q[int(np.argmin([B(a)[0][0] for a in q]))]+d)
def scabbard(G,s0,dr,metal,L=215,w=1.,hang=V(-30,334,-46),on=None,w_=6.,sw=3.4,mid=V(-3,-2,4),wrap=()):
    """leather over wood: a mouth-locket with its rings, a stitched seam, a chape; hung by two straps from the belt. on: the belt's (point, frame): there a loop of leather goes round it, half breadth w_, and the straps come from that. sw: half breadth of the straps. wrap: places along it where a strap goes right round it over a broad locket, instead of rings: the straps then run in behind its upper edge"""
    if on is not None: b,A=on;hang=b-A[1]*1.+A[2]*1.;G.tube(np.array([b+A[1]*w_*.4-A[2]*3.4,b+A[1]*(w_+1.8)-A[2]*1.2,b+A[1]*(w_+.8)+A[2]*1.7,b+A[2]*2.3,b-A[1]*(w_+.8)+A[2]*1.7,b-A[1]*(w_+1.8)-A[2]*1.2,b-A[1]*w_*.4-A[2]*3.4]),4.2,DLEATH,'pelvis',rb=1.1,up=A[2],exp=4,m=12,name='hanger',lw=.8,tb=.03,wr=.2)
    e=nrm(np.cross(dr,V(0,0,1)));t=np.linspace(0,1,40);z=nrm(np.cross(e,dr));G.tube(np.array([s0+dr*(L*x) for x in t]),np.interp(t,[0,.05,.94,1],[8.4,7.6,5.1,3.6])*w,DLEATH,'pelvis',rb=np.interp(t,[0,1],[4.4,2.8]),m=16,exp=3,name='scabbard',lw=1.05,wr=np.r_[np.repeat(np.interp(t,[0,.8,1],[.1,.3,.6]),16),0,0],tb=-.04)
    for x in np.linspace(.12,.84,22): G.tube(np.array([s0+dr*(L*x)+z*4.2*np.sign(z[2]),s0+dr*(L*x+4)+z*4.2*np.sign(z[2])]),.5,DLEATH,'pelvis',m=5,lw=.12,name='stitch',tb=.34)
    G.tube(np.array([s0+dr*x for x in (L-27,L-12,L+1,L+6)]),np.array([6.3,5.9,4.5,1.])*w,metal,'pelvis',rb=[4.2,4,3.2,1],m=14,exp=3,name='chape',lw=.9)
    if wrap:
        G.tube(np.array([s0+dr*x for x in (-2,18)]),9.6*w,metal,'pelvis',rb=5.6,m=16,exp=3,name='locket',lw=.9);G.tube(np.array([s0+dr*x for x in (43.5,67)]),9.6*w,metal,'pelvis',rb=5.6,m=16,exp=3,name='locket',lw=.9);eu=e*np.sign(e[1]);zf=z*np.sign(z[2]);q=np.linspace(-np.pi/2,1.5*np.pi,41);cs=lambda u:np.sign(u)*np.abs(u)**(2/3)
        for x in wrap: o=np.outer(cs(np.cos(q))*(9.6*w+1.2),eu)+np.outer(cs(np.sin(q))*(5.6+1.2),zf);G.tube(s0+dr*x+o,sw if hang is not None else 5.6,DLEATH,'pelvis',rb=1.3,up=np.outer(np.cos(q),eu)+np.outer(np.sin(q)*1.6,zf),m=14,exp=5,name='loop',lw=.9,wr=.12)
        if hang is not None:
            for x in wrap: E_=spline(np.array([s0+dr*(x+1)-zf*9-eu*2,s0+dr*x+eu*(9.6*w+3)-zf*5,lerp(s0+dr*x+eu*(9.6*w+3)-zf*5,hang,.5)+mid,hang]),20);G.tube(E_,sw,DLEATH,'pelvis',rb=1.3,up=V(-.3,.5,.8),exp=4,name='hanger',lw=.8)
        return
    for a,b in ((-2,16),(50,60)): G.tube(np.array([s0+dr*x for x in (a,b)]),9.6*w,metal,'pelvis',rb=5.6,m=16,exp=3,name='locket',lw=.9);G.ring(s0+dr*(a+b)/2+e*np.sign(e[1])*(10.5*w),z,4.,4.,1.2,metal,'pelvis',n=20,m=6,lw=.5,name='hanger')
    for x in (() if hang is None else (7,55)): p=s0+dr*x+e*np.sign(e[1])*14*w;G.tube(spline(np.array([p,lerp(p,hang,.5)+mid,hang]),12),sw,DLEATH,'pelvis',rb=1.3,up=V(-.3,.5,.8),exp=4,name='hanger',lw=.8)
TAILS=(('sash_1','sash_2'),('sash_b',))   # the long tail in two, the short one whole
def waist(G,path):
    # sword belt, slung low to his left, over the skirts of the jerkin; the empty scabbard behind him
    B=belt(G,TR,lambda a:328-9*np.sin(a+.3)-3*np.cos(a*2),6.2,WORN,skip=OFF,mounts=(.45,1.62,1.9,2.6,2.85));n=len(G.B.P);h_=backmost(B,.05);s0,dr=V(-20,322,-66),nrm(V(-.60,-.80,-.02));scabbard(G,s0,dr,STEEL,on=h_,w_=6.2);give(G,n+1,'scabbard');hang(G,'scabbard',h_[0]-h_[1][1]+h_[1][2])
    lb=lambda p:np.minimum(TR.sd(p)-19*ss(350,335,p[:,1]),THIGHS(p)-13)
    sash(G,TR,373,341,'pelvis',off=7.5,knot=2.25,body=lb,tails=((150,24,0.),(112,21,.8)),wind=(-.16,0,.02),fringe=9,loose=TAILS)
def cape(G,path):
    """half a cape on his left shoulder, thrown back; black, lined with red"""
    nu,nv=64,56;u=np.linspace(0,1,nu);v=np.linspace(0,1,nv)
    top=spline(np.array([TR.pt(np.array(q),np.array(h),o) for q,h,o in ((2.16,504,6),(2.6,511,7),(3.14,514,8),(3.8,512,8),(4.3,508,10),(4.75,502,12))]),nu);hem=spline(np.array([V(-46,262,34),V(-78,236,30),V(-112,222,16),V(-146,226,2),V(-180,244,-6),V(-192,262,10),V(-180,274,26)]),nu)
    X=np.stack([lerp(top,hem,t**1.0)+V(-16*np.sin(t*np.pi)**1.2,0,0) for t in v]);o=nrm(V(-.62,.1,.78));X=pleat(X,o*(ss(0,.12,u)*(1-.85*ss(.66,.86,u)))[:,None],8,14,.25,seed=4);pin=np.zeros((nv,nu),bool);pin[0]=1
    X=drape(X,pin,TR.sd,lift=6,steps=30,g=.22,wind=(-.15,0,0),seed=3,bend=.2);wg=np.linspace(0,1,nv)[:,None]**6*-.8+0*X[...,0];cloth(G,X,2.2,BWOOL,'cape',o,lining=RED,lw=1.15,up=2,name='cape',edge=(1.4,BWOOL),wrg=wg)
    # what holds it: a clasp on his right shoulder blade and a red cord from it, round under the collar to the other corner
    A=TR.ax(np.array(2.14),np.array(500.));c=TR.pt(np.array(2.14),np.array(500.),13.);q_=np.stack([nrm(A[0]+A[1]),nrm(A[1]-A[0]),A[2]]);G.sdf(lambda p:np.maximum(sd_box(p,c,q_,(6.6,6.6,2.2),1.2),-(np.linalg.norm(p-c-A[2]*9.5,axis=1)-8.2)),c-13,c+13,.9,BRASS,'cape',name='clasp',lw=.9);[G.ball(c+q_[0]*x+q_[1]*y+A[2]*2.4,(1.5,1.5,1.2),BRASS,'cape',ax=A,name='stud',lw=.4) for x in (-4.4,4.4) for y in (-4.4,4.4)]
    q=np.linspace(2.12,-1.5,50);rope(G,TR.pt(q,502-12*np.cos(q*.9)*ss(2.1,.5,q)+9*np.exp(-((q-1.45)/.3)**2),7.+0*q),1.9,'torso',mat=RED,lw=.5)
# ------------------------------------------------------------------------------------------------ the Bladedancer: a showman of the fencing school
def SLV(p):
    P=near_arm(.9)[0];return np.minimum(sd_cap(p,P[0],P[1],30,33),sd_cap(p,P[1],P[2],33,30))
def shirt(G,path,mat=WHITE,tb=0.,blouse=(1.34,1.16)):
    bl=path=='bladedancer'
    def chest(U,V_): a=(U*2-1)*1.75;h=534-150*V_;m=np.abs(a);return TR.pt(a,h,.3+(4.6*np.exp(-((m-.60)/.36)**2-((h-474)/21)**2)-2.4*np.exp(-(a/.09)**2)*ss(400,430,h)+.9*np.sin(h*.42+m*2)*np.exp(-((m-1.)/.4)**2-((h-425)/22)**2)-1.8*np.exp(-((h-(449-9*np.cos(m*2)))/4.5)**2)*np.exp(-((m-.6)/.5)**2)-9*ss(494,480,h))*(1 if bl else 0))
    G.sheet(chest,90,60,1.,TAN,'torso',out=TR.out,name='breast',uvs=(110,120),wr=.08,lw=.8)
    top=lambda a:529-10*np.exp(-(np.angle(np.exp(1j*a))/.5)**2)
    if bl: # bloused over the sash, open to the breastbone, a slack lace across
        tunic(G,TR,top,381,mat,off0=3.5,off1=11,ease=1.18,slack=1.11,n=15,depth=3.4,seed=7,grp=9805,calm=(2.85,.55),bag=(13.,9.,26,2.4,(1.75,2.42,3.30,.02)),dent=(2.38,.15,((360,5.),(368,10.),(375,13.),(382,16.),(392,23.))),open_=(.30,.50,482),lw=1.15,tb=tb,steps=100,wear=.16)
    else: tunic(G,TR,top,350,mat,off0=3.5,off1=8,ease=1.16,slack=1.10,n=15,depth=3.0,seed=7,grp=9805,calm=(2.85,.60),open_=(0.,.20,498),lw=1.15,tb=tb,wear=.16)
    collar(G,TR,530.,mat,drop=24 if bl else 5,off=3.5,flare=15 if bl else 5.5,tb=tb+.03,gap=.50 if bl else .3,point=9 if bl else 3,stand=7,seed=3,over=SLV if bl else None,far=1. if bl else 0.,lit=.22 if bl else 0.)
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];d=nrm(E-S);e,s_=blouse;P,el=near_arm(.80 if bl else .22);eb=[.92,1.12,1.30,1.34,1.34,1.26,1.10,1.0]
    if path!='bloodletter': X,C=sleeve(G,P,[27,30,27.5,25,23,17,11.5] if bl else [28,31,28.5,25.5,23],('upperarm_n','forearm_n'),(el,),mat,elbow=E,grp=9807,body=[lambda p:TR.sd(p)-(13 if bl else 12)],joint=.88 if bl else 1.02,knee=None if bl else 1.10,root=0. if bl else 1.02,ease=eb if bl else e,slack=s_,seed=5,nv=64,tb=tb,wear=.16,even=(.42,.147),tuck=(W-nrm(W-E)*22,nrm(W-E),15.,9) if bl else (lerp(E,W,.36)-nrm(W-E)*13,nrm(W-E),21.5),made=(('bend',el-.01,nrm(S-E)+nrm(W-E),3.6,5),('pull',.05,.50,V(-.2,.7,.6),3.6,.5),('pull',.08,.58,V(-.3,-.5,.7),3.2,.6),('pull',.04,.45,V(.4,.5,.7),3.,-.3),('ring',.78,.97,2.6,4)),ends=(.92,1.),lw=1.15,g=.42,steps=80)
    # the shoulder blade under the far sleeve belongs to the back: a raised arm grows out of him there, one brought forward leaves no stump (a dozen units past his back's line, no more)
    S=J['upperarm_f']+V(0,0,16);x_=-10. if bl else 0.;rb=27. if bl else 30.;c0,c1=S+V(x_,2 if bl else 0,0),S+V(x_-5,-34,0);q1=S+V(x_+1,-78,-4);G.sdf(lambda p:smin(sd_cap(p,c0,c1,rb,17. if bl else 19.),sd_cap(p,c1,q1,17.,6.),16),np.minimum(c0,q1)-V(40,14,40),np.maximum(c0,q1)+40,2.,mat,'torso',name='shirt',lw=.5,tb=tb+.02,grp=9805,rnd=.5,wr=.05)
    S,E,W=J['upperarm_f'],J['forearm_f'],J['hand_f'];d=nrm(E-S);P=[S+d*1+r_c*5,E,lerp(E,W,.80)] if bl else [S-d*1+r_c*6,E,lerp(E,W,.26)]
    if path!='bloodletter': sleeve(G,P,[24,26.5,25,23,21,15,11.] if bl else [24,27.5,26,23,22],('upperarm_f','forearm_f'),(.60 if bl else .80,),mat,elbow=E,root=.98 if bl else .86,round_=.55 if bl else .36,joint=.55,ease=[1.05,1.2,1.3,1.22,1.15,1.15,1.05,1.0] if bl else e,slack=s_ if not bl else 1.10,seed=6,nv=60,tb=tb+.04,wear=.14,even=None if bl else (.50,.72),made=(('bend',.60 if bl else .80,nrm(S-E)+nrm(W-E),1.4 if bl else .3,3),('pull',.15,.60,V(-.3,-.6,.6),3.,-.5),('pull',.10,.5,V(0,.2,1),2.8,.4),('ring',.78,.97,2.2,3)),ends=(1.05,1.),lw=1.15,g=.42,steps=70)
def slung(G,a,h,w,mat=DLEATH,tb=0.,buck=None,lift=1.4,skip=('collar','lace','eyelet'),press=None,bone='torso',to=None,part=None,on=None):
    """a strap over his right shoulder: angles a and heights h along it; to: points it runs on to, off the body (a scabbard's ring); part: (height, bone) from there down it belongs to that bone, one piece lapped over the other (the body bends there); on: (angles, heights) from which it comes to its first point, round the side that the arm hides, so that no end of it is ever seen; it lies on what the body wears and goes over the sleeve's root"""
    n=80;t=np.linspace(0,1,n);x=np.linspace(0,1,len(a));A=smooth(np.array(a,float),t) if len(a)>2 else np.interp(t,x,a);H=smooth(np.array(h,float),t);c=TR.c(H);D=nrm(TR.pt(A,H)-c);R=hug(G,('torso','pelvis'),c,D,skip=skip+OFF);R=np.where(np.isnan(R),np.linalg.norm(TR.pt(A,H)-c,axis=1)+3,R);R=taut(R,4,False,2);P=c+D*(R+lift)[:,None];k=np.exp(-((A-1.45)/.35)**2)[:,None]
    from scipy.ndimage import gaussian_filter1d as gf
    if to is not None: c_=int(np.nonzero(P[:,1]>np.atleast_2d(to)[0][1]+9)[0][-1])-80;e_=spline(np.vstack([P[[c_-1,c_]],np.atleast_2d(to)]),30)[2:];P=np.vstack([P[:c_],e_]);A=np.r_[A[:c_],np.full(len(P)-80-c_,A[-1])]
    m_=0
    if on is not None: m_=24;q=np.linspace(0,1,m_+1)[:-1];A2=smooth(np.r_[np.array(on[0],float),a[0]],q);H2=smooth(np.r_[np.array(on[1],float),h[0]],q);c2=TR.c(H2);D2=nrm(TR.pt(A2,H2)-c2);R2=hug(G,('torso','pelvis'),c2,D2,skip=skip+OFF);R2=np.where(np.isnan(R2),np.linalg.norm(TR.pt(A2,H2)-c2,axis=1)+3,R2);P=np.vstack([c2+D2*(taut(R2,3,False,2)+lift)[:,None],P]);A=np.r_[A2,A]
    P=gf(P,2.5,axis=0,mode='nearest');n=len(P);cut=n if part is None else int(np.nonzero(P[:,1]>part[0])[0][-1]);k=np.exp(-((np.interp(np.linspace(0,1,n),np.linspace(0,1,80),A) if to is None and on is None else A)-1.45)**2/.35**2)[:,None];up=gf(TR.out(P)+UP*22*k,3,axis=0);G.tube(P[:cut+6],w,mat,bone,rb=1.6,up=up[:cut+6],exp=5,m=14,name='strap',lw=.95,tb=tb,wr=.12)
    if part is not None: P[cut-2:]+=nrm(up[cut-2:])*1.6;G.tube(P[cut-2:],w,mat,part[1],rb=1.6,up=up[cut-2:],exp=5,m=14,name='strap',lw=.95,tb=tb,wr=.12)
    T_=nrm(np.gradient(P,axis=0));u=nrm(up-(up*T_).sum(1)[:,None]*T_);s=np.cross(T_,u)
    for z in (1,-1):
        for i in range(0,n-1,2): G.tube(P[[i,i+1]]+s[[i,i+1]]*z*w*.72+u[[i,i+1]]*1.5,.5,mat,bone if part is None or i<cut-2 else part[1],m=5,lw=.12,name='stitch',tb=tb+.32,**({} if i>=m_ else dict(rnd=.5)))
    if buck is not None: i=m_+int(buck*(n-m_));buckle(G,P[i]+u[i]*1.8,np.stack([T_[i],s[i],u[i]]),bone,w*1.15,w*1.3)
    return P
def bd_arms(G,path):
    shirt(G,path)
    for s,l in (('n',21),('f',19)): glove_cuff(G,J['forearm_'+s],J['hand_'+s],'forearm_'+s,l=l+3,r0=15,r1=21.5,start=4,neat=True)
def bd_waist(G,path):
    n0=len(G.B.P);B=belt(G,TR,lambda a:322-9*np.sin(a+.3)-3*np.cos(a*2),5.8,WORN,skip=OFF+('shirt',),size=(7.5,9),mounts=(1.7,2.05,2.5));h_=backmost(B,.42);a1=len(G.B.P)+1;scabbard(G,V(-10,318,-64),nrm(V(-.62,-.78,-.02)),BRASS,w=.95,on=h_,w_=5.8,wrap=(8,55),sw=4.4);a2=len(G.B.P)
    lb=lambda p:np.minimum(TR.sd(p)-14*ss(350,335,p[:,1]),THIGHS(p)-9);sash(G,TR,374,334,'pelvis',off=17.,knot=1.75,body=lb,folds=5,tails=((190,27,0.),(140,24,.8)),wind=lambda X,t:np.stack([-.17-.10*np.sin(X[...,1]*.045+1.),0*X[...,0],.05*np.sin(X[...,1]*.05)],-1),fringe=13,loose=TAILS)
    # the strap over his shoulder carries the longer scabbard: it lies over the sash and runs on, one piece, to its locket and round it
    s0,dr=V(-28,317,-54),nrm(V(-.82,-.57,.02));e=nrm(np.cross(dr,V(0,0,1)));rg=s0+dr*55+e*np.sign(e[1])*13.;b1=len(G.B.P);scabbard(G,s0,dr,BRASS,w=.95,hang=None,wrap=(55,));b2=len(G.B.P);eu=e*np.sign(e[1])
    slung(G,[.5,1.0,1.42,1.88,2.22,2.36,2.40],[494,514,531,520,464,404,344],5.6,buck=.56,tb=-.02,on=([-.9,-.2],[452,478]),to=[TR.pt(np.array([2.40]),np.array([363.]),10.)[0],TR.pt(np.array([2.43]),np.array([352.]),4.)[0]])   # down his back and in under the sash
    q=lambda a,h,o:(lambda p:p+nrm((p-TR.c(np.array([h]))[0])*V(1,0,1))*o)(worn(G,a,h,('pelvis','thigh_f'),skip=('tail','fringe','sash','knot')));Q=spline(np.array([q(2.60,357.,-5.),q(2.63,346.,-2.),q(2.68,334.,2.6),q(2.74,324.,3.2),rg+V(15,11,5),s0+dr*54+eu*13.-V(0,0,4),s0+dr*57-eu*1.-V(0,0,9.5)]),44);up=nrm(TR.out(Q)*V(1,0,1)+V(0,14,24));z_=nrm(np.cross(e,dr));up=nrm(lerp(up,z_*np.sign(z_[2])+eu*.45,ss(.52,.80,np.linspace(0,1,len(Q)))[:,None]));G.tube(Q,5.6,DLEATH,'pelvis',rb=1.5,up=up,exp=5,m=14,name='strap',lw=.95,tb=-.02,wr=.12);T_=nrm(np.gradient(Q,axis=0));u=nrm(up-(up*T_).sum(1)[:,None]*T_);s=np.cross(T_,u)   # and out below it, in behind the scabbard; the loop goes on over its front
    for z in (1,-1):
        for i in range(8,36,2): G.tube(Q[[i,i+1]]+s[[i,i+1]]*z*4.+u[[i,i+1]]*1.4,.5,DLEATH,'pelvis',m=5,lw=.12,name='stitch',tb=.30)
    held_in(G,'shirt','torso',J['torso'],float(max(p['V'][:,0].max() for p in G.B.P if p['name']=='sash'))-J['torso'][0]-2.,374.);give(G,a1,'scabbard',end=a2);hang(G,'scabbard',h_[0]-h_[1][1]+h_[1][2]);give(G,b1,'scabbard_2',end=b2);hang(G,'scabbard_2',s0+dr*55.+eu*8.)
def bd_head(G,path):
    H=head(G,path);give(G,0,'plume',names=('barb','quill'));hang(G,'plume',H.P(-6,38,44));return H
def bd_legs(G,path): legs(G,path,mat=VELVET,tb=.0,patch=False)
# ------------------------------------------------------------------------------------------------ the Bloodletter: a barber-surgeon
def worn(G,a,h,bones=('pelvis','torso','thigh_n'),reach=170.,skip=('tail','fringe')):
    """a point on whatever is outermost at angle a, height h"""
    c=TR.c(np.array([float(h)]));D=nrm(TR.pt(np.array([a]),np.array([float(h)]))-c);r=hug(G,bones,c,D,reach,skip=skip);return c[0]+D[0]*(r[0] if r[0]==r[0] else 60.)
def edge_blood(G,at,t0,t1,r,seed=1,step=5.):
    """blood drawn along a cutting edge: one ragged run, broad in one or two places, a thread in others, torn off here and there, and a few drops inward of it. at(t,o): a point t along the edge, o in from it"""
    g=np.random.default_rng(seed);n=int((t1-t0)/(step*.36));t=np.linspace(t0,t1,n);w=np.interp(t,np.linspace(t0,t1,9),np.r_[.25,g.permutation([1.,.18,.75,.0,.45,.12,.9]),.1])**1.3
    for q,k in zip(t,w):
        if k<.05: continue
        s=(r[0]*.55+(r[1]*1.25-r[0]*.55)*k)*(.8+.4*g.random());G.stain(at(q,s*.05),s,.2+.5*g.random(),.92)
    for _ in range(4): q=t0+(t1-t0)*g.random();G.stain(at(q,r[1]*(1.5+.9*g.random())),r[0]*(.35+.35*g.random()),.6,.92)
def splash(G,c,sp,n,r,run=.8,k=.92,seed=1):
    """many small stains of uneven size about a place, so that they meet in no pattern. sp: how far they scatter, a vector"""
    g=np.random.default_rng(seed)
    for i in range(n): G.stain(np.asarray(c,float)+g.normal(size=3)*np.asarray(sp,float),r*(.35+1.1*g.random()**2),run*(.4+g.random()),k)
def saw(G,O,a,wr,back):
    """a surgeon's frame saw (Gersdorff, 1517): an iron bow over it, a narrow blade pinned at both ends, its teeth down, a turned handle"""
    w=nrm(np.cross(back,a));w=w if w[1]<0 else -w;b=nrm(np.cross(a,w));b=b if b@np.asarray(back)>0 else -b;P=lambda t,y=0.,z=0.:O+a*t+w*y+b*z;ax=np.stack([a,w,b]);bone='dagger'
    t=np.linspace(-29,24,34);G.tube(np.array([P(x) for x in t]),smooth([4.,7.6,6.4,5.8,6.4,7.4,5.2],np.linspace(0,1,34)),OAK,bone,m=20,name='handle',lw=.95);G.tube(np.array([P(20),P(31)]),5.8,IRON,bone,m=16,name='ferrule',lw=.8);G.ball(P(-30),(4.5,4.5,4.5),IRON,bone,name='cap',lw=.8)
    L=134;B=lambda x,y,z=0.:P(34+x,y,z)
    G.tube(spline(np.array([B(-6,0),B(-1,-8),B(2,-31),B(9,-41),B(36,-47),B(80,-44),B(114,-32),B(131,-13),B(134,2)]),70),np.interp(np.linspace(0,1,70),[0,.2,.5,1],[4.2,4.2,4.6,3.6]),IRON,bone,rb=2.9,up=b,exp=3.4,m=14,name='bow',lw=1.1,tb=.08)
    n=41;e=[(2,-3.6)]+[(L+2,-3.6)]+sum([[(L-L*(i)/n,5.2),(L-L*(i+.5)/n,9.2)] for i in range(n)],[])+[(0,5.2)];flat(G,P(34),ax,np.array(e),.9,STEEL,bone,name='saw blade',lw=.75,tb=.14)
    for x in (2,L): G.ball(B(x,0),(4.2,4.2,3.8),IRON,bone,ax=ax,lw=.8,name='pin',tb=.1)
    edge_blood(G,lambda t,o:B(t,8-o),22,108,(4,8),seed=5)
def knife(G,O,a,wr,back):
    """a falciform knife (about 1550): the edge on the inside of the curve, to go round a limb"""
    w=nrm(np.cross(back,a));w=w if w@(wr-O)>0 else -w;b=nrm(np.cross(a,w));b=b if b@np.asarray(back)>0 else -b;ax=np.stack([a,V(0,0,0)+nrm(perp(V(-.45,-.85,.2),a)),V(0,0,1)]);ax[2]=nrm(np.cross(ax[0],ax[1]));P=lambda t:O+a*t;bone='rapier'
    t=np.linspace(-25,26,34);G.tube(np.array([P(x) for x in t]),smooth([3.,6.4,6.,5.6,6.2,6.8,5.],np.linspace(0,1,34)),OAK,bone,m=20,name='handle',lw=.95,tb=-.12);G.tube(np.array([P(22),P(32)]),6.2,BRASS,bone,m=16,name='bolster',lw=.8)
    u=np.linspace(0,1,40);A=u*1.42;R=80;mid=np.stack([30+R*np.sin(A)*.98,R*(1-np.cos(A))],1);T=np.gradient(mid,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);N=np.stack([-T[:,1],T[:,0]],1);wd=np.interp(u,[0,.08,.55,.9,1],[6,8.,9.4,5.4,.2]);out=np.vstack([mid-N*wd[:,None],(mid+N*wd[:,None]*.9)[::-1]]);bv=np.r_[np.full(40,1.),np.full(40,5.)]*np.r_[ss(1,.8,u),ss(1,.8,u)[::-1]]
    flat(G,O,ax,out,1.7,STEEL,bone,bevel=bv,name='knife',lw=1.,tb=.10);tip=O+ax[0]*mid[-1,0]+ax[1]*mid[-1,1]
    edge_blood(G,lambda t,o:(lambda k:O+ax[0]*(mid[k,0]+N[k,0]*(wd[k]*.9-o))+ax[1]*(mid[k,1]+N[k,1]*(wd[k]*.9-o)))(int(t)),10,39,(4,8),seed=2,step=1.4)
def bl_body(G,path):
    shirt(G,path,mat=RAW,tb=-.03,blouse=(1.16,1.12))
    legs(G,path,mat=WOOL,tb=-.18,patch=False)
    n1=len(G.B.P);lb=lambda p:np.minimum(TR.sd(p)-6,THIGHS(p)-4);wg=lambda X:-.75*ss(.80,1.,np.linspace(0,1,60))[:,None]+0*X[...,0];skirt(G,TR,354,204,RAW,off0=7,flare=17,n=7,depth=3.6,seed=6,body=lb,tb=-.05,soft=5.,flush=True,ragged=5,lw=1.15,steps=70,wrf=wg,quiet=(-1.35,2.95,.75),plain=(-1.15,1.6));n2=len(G.B.P)
    # bib apron of oiled leather: breast, a strap over the shoulder and down the back, a skirt that falls over the thigh
    
    def f(a,h,o):
        X=TR.pt(a,h,o+4*np.sin(h*.05+a*3));Y=X.reshape(-1,3);c=TR.c(Y[:,1]);v=Y-c;l=np.linalg.norm(v,axis=1);r=hug(G,('torso',),c,nrm(v),only=('shirt',));r=np.where(np.isnan(r),0,r+3.4).reshape(X.shape[:2])
        from scipy.ndimage import maximum_filter as mf,gaussian_filter as gf
        r=np.maximum(gf(mf(r,5),2.5),r).ravel();return (c+nrm(v)*np.maximum(l,r)[:,None]).reshape(X.shape)
    B_,_=G.sheet(lambda U,V_:(lambda a,h:f(a,h,1.5+13.*ss(0,.55,V_)*ss(362,388,h)))(-1.25+2.55*U,lerp(476-19*ss(.93,.42,U),338.,V_)),60,40,2.4,BOOTL,'torso',out=TR.out,name='bib',uvs=(130,150),lw=1.2,tb=-.04);G.tube(np.vstack([B_[0],B_[1:,-1][B_[1:,-1,1]>371]]),1.5,BOOTL,'torso',m=7,lw=.5,name='hem',tb=.10,wr=.6)
    ap=lambda p:np.minimum(TR.sd(p)-13*ss(330,350,p[:,1]),THIGHS(p)-10);wa=lambda X:.75*np.exp(-((np.linspace(0,1,64)-.40)/.12)**2)[:,None]*np.exp(-((np.linspace(-1,1,96)-.05)/.45)**2)[None]-.7*ss(.86,1.,np.linspace(0,1,64))[:,None]+0*X[...,0]
    n3=len(G.B.P);A_=skirt(G,TR,358,172,BOOTL,off0=15,flare=22,n=2,depth=4.5,top=.12,soft=9.,seed=9,body=ap,arc=(-.05,1.70),tb=-.04,lw=1.2,th=2.2,nu=96,nv=64,name='apron',steps=120,g=.5,bias=V(20,0,8),wrf=wa,sew=True,hang=.85);n4=len(G.B.P)
    p_=slung(G,[1.15,1.20,1.42,1.90,2.35,2.75],[462,488,521,519,488,352],4.8,mat=BOOTL,tb=.0,skip=('collar','lace','eyelet'),to=[TR.pt(np.array([2.79]),np.array([338.]),5.)[0],TR.pt(np.array([2.82]),np.array([312.]),3.)[0]]);n_=nrm(TR.out(p_[5:6])[0]);G.ball(p_[5]+n_*2.4,(2.9,2.9,1.7),BRASS,'torso',ax=TR.ax(np.array(1.2),np.array(p_[5][1])),lw=.5,name='stud')   # sewn and studded to the bib's corner
    # a plain belt over the apron, close under the sash: it holds the apron on, and the case hangs from it (Cole: a hook must be hooked on something, its back hidden)
    B=belt(G,TR,lambda a:339-2.*np.cos(a-1.2)+0*a,4.9,WORN,skip=OFF+('strap',),lift=1.3,th=1.8,buck=.50,metal=IRON,size=(6.2,7.2),lie=True)
    sash(G,TR,374,346,'pelvis',over=('bib','hem','apron','strap','shirt'),back=15.,along=True,off=23.,knot=2.0,body=lambda p:np.minimum(TR.sd(p)-26,THIGHS(p)-22),tails=((92,19,0.),(66,16,.8)),wind=(-.08,0,.02),fringe=7,loose=TAILS)
    # the bib's strap, over his shoulder and down his back under the sash, is buttoned round the same belt
    q_,A=B(2.42);u_,d_=A[1],A[2];G.tube(spline(np.array([q_+u_*15.+d_*3.,q_+u_*8.+d_*2.6,q_+u_*2.+d_*1.7,q_-u_*3.6+d_*1.6,q_-u_*6.2+d_*.4,q_-u_*5.8-d_*2.6]),30),4.8,BOOTL,'pelvis',rb=1.2,up=d_,exp=5,m=14,name='strap',lw=.95,wr=.12);G.ball(q_+d_*3.,(2.6,2.6,1.6),BRASS,'pelvis',ax=A,lw=.5,name='stud')
    # the case hangs flat below it, turned as the belt is there, its back on the apron
    q_,A=B(1.20);n_=nrm(A[2]*V(1,0,1));R=np.stack([nrm(np.cross(UP,n_)),UP,n_]);R=R*np.array([[1 if R[0][0]>0 else -1],[1],[1]]);h_=q_*V(1,0,1)+UP*297.-n_*40;r_=np.nanmax(np.concatenate([hug(G,('pelvis','thigh_n'),h_+UP*np.linspace(-34,28,9)[:,None]+R[0]*s,np.repeat(n_[None],9,0),skip=OFF+('belt','stitch')) for s in (-12.,0.,12.)]));c=h_+n_*(r_+7.5);n5=len(G.B.P);case(G,c,R,B);n6=len(G.B.P)
    for a,h,sp,n,r,run,sd in ((.9,430,(9,14,5),7,13,1.3,1),(1.0,268,(16,26,5),12,13,1.5,2),(.75,214,(14,12,5),8,10,1.1,3),(1.95,262,(9,22,4),9,9,1.4,4),(2.4,236,(9,12,4),6,7,1.,5),(1.7,410,(8,16,4),5,6,1.,6)): splash(G,worn(G,a,h),sp,n,r,run,.9,sd)
    splash(G,seen_at(A_,58.,214.),(12,9,5),18,8.5,.2,.95,9)   # the middle of the great stain: left bare it was a mask with eyes
    # what swings. The apron goes with half of the thigh it lies on, so that a knee thrust forward stays under it; the case hangs by two straps, so it swings little; the shirt goes on down under the sash (he bows far, and its foot came out of it at the back)
    G.sheet(lambda U,V_:TR.pt(U*2*np.pi,362-50*V_,4.),72,12,1.6,RAW,'torso',out=TR.out,closed=True,name='shirt',lw=1.1,tb=-.03,grp=9805,rnd=.5)
    give(G,n1,'smock',end=n2);hang(G,'smock',V(8,346,0));give(G,n3,'apron',end=n4);hang(G,'apron',J['thigh_n']);give(G,n5,'case',end=n6);hang(G,'case',B(1.20)[0])
def case(G,c,R,B,q0=1.2):
    """a surgeon's belt case: stiff leather, its instruments standing in it. B: the belt it hangs from (what belt() gives back)"""
    P=lambda x,y,z:c+R[0]*x+UP*y+R[2]*z;ax=np.stack([R[0],UP,R[2]]);fn=lambda p:smin(sd_box(p,P(0,-4,0),ax,(16,29,8),6),sd_ell(p,P(0,-30,0),ax,(14,9,8)),5);G.sdf(fn,c-46,c+46,1.6,LEATH,'pelvis',name='case',lw=1.1,tb=-.12)
    t=np.linspace(0,2*np.pi,49);dr=np.outer(np.cos(t),R[0])+np.outer(np.sin(t),R[2]);o=np.broadcast_to(P(0,-14,0),dr.shape);r=np.zeros(49)
    for _ in range(40): r=r-fn(o+dr*r[:,None])*.7   # its band lies on the case all round
    G.tube(o+dr*(r+.9)[:,None],3.2,DLEATH,'pelvis',rb=1.3,up=dr,exp=5,name='band',lw=.7,cap=False);G.ball(P(0,-14,11),(3,3,2),BRASS,'pelvis',ax=ax,lw=.6,name='stud')
    for x,l,m,r in ((-9.5,8,OAK,3.),(-2.6,3.5,STEEL,2.),(4.,10,OAK,2.8),(10.2,7,STEEL,2.4)): # only their tops look out, under the belt
        G.tube(np.array([P(x,18,0),P(x,22+l*.5,.5),P(x,24+l,0)]),[r*.8,r,r*.9],m,'pelvis',m=10,name='tool',lw=.8,tb=.05)
        if x==-2.6: G.ring(P(x,27+l,0),R[2],3.6,3.6,1.2,STEEL,'pelvis',n=20,m=7,lw=.6,name='tool ring')
    qs=np.linspace(q0-.6,q0+.6,241);xs=np.array([B(q)[0][0] for q in qs])
    for x in (-13.5,13.5): # two straps sewn to the case, up over the belt's face and its top edge; behind it nothing of them is seen
        b,A=B(qs[int(np.argmin(np.abs(xs-P(x,18,10.4)[0])))]);u,d=A[1],A[2];Q=spline(np.vstack([[P(x,-2,10.3),P(x,8,10.6),P(x,18,10.4),P(x,28,9.8),lerp(P(x,28,9.8),b-u*3.6+d*1.9,.5)+R[2]*1.2],[b-u*3.6+d*1.9,b-u*1.+d*1.5,b+u*2+d*1.5,b+u*5.2+d*.9,b+u*6.1-d*1.4,b+u*4.2-d*3.4,b-u*1.-d*3.6]]),44);G.tube(Q,3.4,DLEATH,'pelvis',rb=1.1,up=R[2],exp=4,m=12,name='loop',lw=.85,wr=.2);G.ball(P(x,1.5,12.),(2.1,2.1,1.5),BRASS,'pelvis',ax=ax,lw=.45,name='stud')
def short_sleeve(G,sfx,end,mat,tb,r0=28.,r1=22.,seed=5,over=23.,near=True):
    """a shirt's sleeve rolled up over the elbow, one mass with the shoulder: it begins as the round of the shoulder itself and hangs on the bones (Cole, 2026-12-31: "why is the surgeon's arm bent at this angle?"
    The sleeve hung beside a ball of its own). end: how far down the upper arm the roll sits"""
    S,E=J['upperarm_'+sfx],J['forearm_'+sfx];d=nrm(E-S);n=float(np.linalg.norm(E-S));L=over+n*end;s=np.linspace(0,L,25);r=np.where(s<over,r0*np.sqrt(np.clip(1-(1-s/over)**2,.004,1)),np.interp(s,[over,over+n*.30,L],[r0,r0*.97,r1]))
    X,C=sleeve(G,[S-d*over,S,lerp(S,E,end)],list(r),('upperarm_'+sfx,),(),mat,ease=1.05,slack=1.045,body=[lambda p:TR.sd(p)-6] if near else None,nv=60,nu=64,seed=seed,tb=tb,wear=.16,ends=(1.,1.),folds=1.2,round_=.3,lw=1.15,g=.42,steps=70,grp=9807 if sfx=='n' else 9806,even=(.62,.80),made=(('pull',.30,.95,V(-.5,.2,.8),3.,.5),('pull',.28,.85,V(.6,.1,.7),2.6,-.4),('pull',.34,.98,V(.1,-.2,1.),2.4,.3),('ring',.66,.88,1.8,2)))
    G.ball(C[0]+d*1.5,2.6,mat,'upperarm_'+sfx,name='sleeve',lw=.2,grp=9807 if sfx=='n' else 9806,tb=tb);rolled(G,S,E,end+.045,r1-1.2,'upperarm_'+sfx,mat,w=10.5,n=3,tb=tb,seed=seed)
def bl_arms(G,path):
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];whole_arm(G,S,E,W,'n',k=.84,kf=.90,bare=.60);G.sj=[(E,30.,9700+G.B.bn.index('hand_n')%2)];short_sleeve(G,'n',.66,RAW,-.03)
    splash(G,J['rapier']+V(-2,4,12),(11,10,8),16,9,.7,.92,11);splash(G,lerp(E,W,.85)+V(2,-4,12),(12,9,8),11,8,1.0,.92,12);splash(G,lerp(E,W,.42)+V(0,-6,16),(17,8,8),13,3.6,.5,.9,17)
    S,E,W=J['upperarm_f'],J['forearm_f'],J['hand_f'];whole_arm(G,S,E,W,'f',k=.80,kf=.87,bare=.60);short_sleeve(G,'f',.66,RAW,.01,r0=27.,r1=21.,seed=6,near=False);splash(G,lerp(E,W,.95)+V(0,0,12),(8,10,6),8,6.5,1.1,.88,14);splash(G,J['dagger']+V(6,-14,14),(9,5,6),6,4.5,.9,.88,15)
# ------------------------------------------------------------------------------------------------ the Executioner: the town's headsman
def greatsword(G,O,a,L=262.,w=13.):
    """a headsman's sword (German, about 1600): broad, both edges ground, the end cut off square; long grip, pear pommel, straight cross"""
    b=nrm(perp(V(.12,.10,1.),a));y=nrm(np.cross(b,a));P=lambda t,q=0.,z=0.:O+a*t+y*q+b*z;ax=np.stack([a,y,b]);bone='rapier'
    G.tube(np.array([P(t) for t in np.linspace(-78,24,60)]),smooth([5.6,7.2,6.6,7.0,6.8,6.2],np.linspace(0,1,60)),DLEATH,bone,m=18,name='grip',lw=.95,tb=-.05,disp=lambda s,p:.5*np.sin(s*150+p))
    for t in (-76,-28,22): G.ring(P(t),a,7.4,7.4,1.8,STEEL,bone,name='collar',lw=.7)
    G.tube(np.array([P(t) for t in np.linspace(-104,-76,20)]),smooth([2.,10.,11.5,9.,6.4],np.linspace(0,1,20)),STEEL,bone,m=22,name='pommel',lw=1.05)
    G.sdf(lambda p:smin(sd_box(p,P(30),ax,(5.2,44,4.4),2.4),sd_box(p,P(30),ax,(8,10,6),2.5),4),P(30)-56,P(30)+56,1.5,IRON,bone,name='cross',lw=1.1,tb=.05)
    for s in (1,-1): G.ball(P(30,s*45),(6.4,5.2,5.6),IRON,bone,ax=ax,lw=.95,name='knob',tb=.05)
    n=[(36,w),(120,w*.99),(168,w*.98),(171,w*.80),(175,w*.97),(214,w*.96),(217,w*.84),(220,w*.95),(34+L-7,w*.93),(34+L,w*.80),(34+L+1.5,0),(34+L,-w*.80),(34+L-7,-w*.93),(196,-w*.97),(193,-w*.82),(189,-w*.98),(36,-w)];flat(G,O,ax,np.array(n,float),2.6,STEEL,bone,bevel=5.5,name='blade',lw=1.2,tb=.08)
    for s in (4.,-4.): t=np.linspace(40,190,30);G.tube(np.array([P(x,s,2.5) for x in t]),np.r_[.3,np.full(28,1.35),.3],BLACK,bone,rb=.5,up=b,m=7,name='fuller',lw=0,tb=.30,tint=0)
    edge_blood(G,lambda t,o:P(t,-w+1+o,2.),190,34+L-3,(4,10),seed=3);edge_blood(G,lambda t,o:P(t,w-1-o,2.),252,34+L-3,(3,6),seed=4,step=8)
    return P
def ex_body(G,path):
    # a thick leather jerkin, plain, its side seam and a yoke stitched; no sleeves
    def fn(U,V_): a=U*2*np.pi;h=528+(346-528)*V_;return TR.pt(a,h,3+2.6*np.sin(h*.16+2.2*np.sin(a*2+1))*ss(430,370,h)+1.6*np.sin(a*5+h*.03))
    wv=(.7*np.clip(np.sin(np.linspace(528,346,60)*.16)[:,None]*np.ones((1,150)),0,1)*np.linspace(0,1,60)[:,None]**2).ravel();X,_=G.sheet(fn,150,60,3,BOOTL,'torso',out=TR.out,closed=True,name='jerkin',uvs=(330,180),lw=1.2,tb=-.16,wr=np.r_[wv,wv])
    for k in (48,60):
        q=X[8:,k]+nrm(TR.out(X[8:,k]))*.6;G.tube(q,1.1,BOOTL,'torso',m=6,lw=.5,name='seam',tb=-.12,wr=.4)
        for i in range(0,len(q)-1,2): G.tube(q[[i,i+1]]+V(3.,0,0),.5,BOOTL,'torso',m=5,lw=.12,name='stitch',tb=.2)
    legs(G,path,mat=WOOL,tb=-.22,patch=False)
    SH=[('cap',J['shin_'+s],lerp(J['shin_'+s],J['foot_'+s],.6),43,40) for s in 'nf'];ap=lambda p:np.min([TR.sd(p)-5,THIGHS(p)-5,sd_cap(p,*SH[0][1:]),sd_cap(p,*SH[1][1:])],0);wa=lambda X:.75*np.exp(-((np.linspace(0,1,64)-.42)/.13)**2)[:,None]*np.exp(-((np.linspace(-1,1,96)-.0)/.45)**2)[None]-.8*ss(.84,1.,np.linspace(0,1,64))[:,None]+0*X[...,0]
    na=len(G.B.P);skirt(G,TR,356,lambda a:150+46*ss(.05,-.60,a),BOOTL,off0=8,flare=40,n=3,depth=5.5,top=.10,soft=9.,seed=5,body=ap,arc=(-.62,1.98),tb=-.15,lw=1.25,th=2.6,nu=96,nv=64,name='apron',steps=110,g=.45,bias=V(20,0,14),wrf=wa,sew=True);nb=len(G.B.P)
    A=belt(G,TR,lambda a:336-9*np.cos(a)-3*np.sin(a*2+.5),7.,WORN,skip=OFF+('strap','rope'),lift=1.4,buck=.92,metal=IRON,size=(10,11),mounts=())
    sash(G,TR,378,346,'pelvis',tb=.05,along=True,off=9.,knot=2.35,body=lambda p:np.minimum(TR.sd(p)-15,THIGHS(p)-14),folds=4,tails=((155,25,0.),(122,22,.8)),wind=(-.07,0,.02),fringe=10,loose=TAILS)
    # a hank of cord at the belt, hung by a loop round it
    q,R=A(1.60,1.);c=q-UP*8+R[2]*4;nh=len(G.B.P)
    for i in range(4): t=np.linspace(0,2*np.pi,40);w_=8+1.6*i;rope(G,c+np.outer(np.sin(t)*w_,R[0])+np.outer(-22+np.cos(t)*(24+1.5*i),UP)+R[2]*(1.6*i-2),2.1,'pelvis',lw=.5)
    rope(G,np.array([c+R[0]*(10*np.cos(t))+UP*(-6-1.*t)+R[2]*(6+7*np.sin(t)) for t in np.linspace(0,4*np.pi,50)]),2.1,'pelvis',lw=.5);t=np.linspace(0,2*np.pi,30);rope(G,q+np.outer(np.cos(t)*10.,UP)+np.outer(np.sin(t)*4.6,R[2])-R[2]*1.6,2.1,'pelvis',lw=.5)
    [splash(G,worn(G,a,h),sp,n,r,run,.9,sd) for a,h,sp,n,r,run,sd in ((1.0,262,(15,30,3.5),15,14,1.8,21),(1.35,214,(9,18,3.5),9,11,1.6,22),(.7,190,(12,14,3.5),7,10,1.6,23),(1.0,430,(10,14,5),6,8,1.4,24))]
    # what swings: the apron from the belt, whole (it is one hide), and the hank from the loop that goes round the belt. Given away last: the blood and the belt had to find them
    give(G,na,'apron',end=nb);hang(G,'apron',J['thigh_n']);give(G,nh,'hank_rope',end=len(G.B.P)-3);hang(G,'hank_rope',q-UP*9)
def coil(G,T2):
    """the long rope: coiled, slung on his back by two turns of itself that go over the right shoulder and across the breast"""
    n0=len(G.B.P);a=2.72;o=T2.pt(np.array(a),np.array(470.),12.)*V(1,0,1)+UP*446;R=TR.ax(np.array(a),np.array(440.));h_=TR.c(np.linspace(380,500,12));D=np.repeat(R[2][None],12,0);r=np.nanmax(hug(G,('mantle','torso'),h_,D));o=TR.c(np.array(446.))+R[2]*(r-3)
    for i in range(7): t=np.linspace(0,2*np.pi,60);g=np.random.default_rng(i);w_=25+2.2*i+g.normal();rope(G,o+np.outer(np.sin(t)*w_,R[0])+np.outer(-34+np.cos(t)*(64+3.*i+3*g.normal()),UP)+R[2]*(3.4*(i%3)+3*np.cos(t)[:,None]),3.3,'mantle',lw=.6,name='rope coil',closed=True)
    q=o+UP*16+R[2]*5;rope(G,np.array([q+R[0]*((30+1.*t)*np.cos(t))+R[2]*(11*np.sin(t))-UP*2.1*t for t in np.linspace(-.5*np.pi,5.5*np.pi,100)]),3.3,'mantle',lw=.6,name='rope coil')
    for k in (0,1): # over the shoulder
        n=60;t=np.linspace(0,1,n);A=np.interp(t,[0,.3,.55,.8,1],[2.72,2.2,1.55,.75,-.75])+.07*k;H=np.interp(t,[0,.15,.35,.55,.75,1],[458,502,527,529,508,462])-5*k;c=T2.c(H);D=nrm(T2.pt(A,H)-c+UP*18*np.exp(-((t-.45)/.16)**2)[:,None]);r=hug(G,('mantle',),c,D,skip=('rope','rope coil'));r=np.where(np.isnan(r),np.nanmedian(r),r);P=c+D*(taut(r,4,False,2)+2.6)[:,None]
        from scipy.ndimage import gaussian_filter1d as gf
        Q=gf(P,2,axis=0,mode='nearest');rope(G,Q,3.2,'mantle',lw=.6)
    give(G,n0,'coil_rope',names=('rope coil',));hang(G,'coil_rope',o+UP*18)   # the coil hangs from the two turns that hold it
def long_glove(G,E,W):
    """the headsman's left arm: a soft leather sleeve, slack, in folds, that runs into the cuff of his gauntlet"""
    d=nrm(W-E);m=perp(V(0,-1,0),d);X,C=sleeve(G,[E-d*3,lerp(E,W,.45)+m*3.5,W-d*8],[22.5,23.5,20.,14.,11.5],('forearm_f',),(),DLEATH,ease=1.05,slack=1.13,nu=56,nv=56,th=2.,round_=.3,seed=9,folds=2.2,tuck=(W-d*25,d,13.5),name='cuff',g=.4,steps=60,ends=(1.,1.),wear=.6,made=(('ring',.14,.50,4.2,3),('ring',.50,.62,2.6,2),('pull',.05,.6,V(0,.2,1),2.6,.6)))
    G.ball(E,(22.,)*3,DLEATH,'forearm_f',nu=30,nv=20,name='cuff',lw=1.,grp=9809,rnd=.5);G.ball(W+d*2.,(15.3,)*3,DLEATH,'forearm_f',nu=30,nv=20,name='cuff joint',lw=.5,tb=-.04);glove_cuff(G,E,W,'forearm_f',neat=True,l=30,r0=15.4,r1=25.,start=1)   # its wrist is closed by a ball as wide as it: no hole however the hand turns
def ex_arms(G,path):
    # bare and thick; gauntlet gloves; both hands on the long grip
    a=A_R;G_=J['rapier'];S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];whole_arm(G,S,E,W,'n',k=1.12,kf=1.12,elbow=18.6,slim=1.,bare=.15);G.sj=[(E,38.,9700+G.B.bn.index('hand_n')%2)];S2,E2,W2=J['upperarm_f'],J['forearm_f'],J['hand_f'];bare_arm(G,S2,E2,W2,'f',V(0,0,-1),rs=(33,26,18.5,19.5,14),veins=False,cut=16,nest=.86,fore=False)
    b=V(.42,.03,.91);grip(G,G_,a,W,b,'hand_n',7.,sc=1.12,mat=DLEATH,ob=48,thumb='close',tb=.0,waist=.80);glove_cuff(G,E,W,'forearm_n',neat=True,l=28,r0=15.5,r1=25,tb=.0,start=12)
    O2=G_-a*49;J['dagger']=O2;b=V(-.74,-.62,-.27);grip(G,O2,a,W2,b,'hand_f',7.,sc=1.10,mat=DLEATH,ob=14,thumb='shut',tb=.0,waist=.80);long_glove(G,E2,W2);greatsword(G,G_,a)
CAPE_N=dict(g=.12,z=.85,max=18.,i=.2,f=8.,free=True)
def ex_hood(G,path):
    H=head(G,path);H.sackhood(tb=-.12,off_=5.)
    # its cape over the shoulders, torn along the hem
    up=lambda p:np.min([sd_cap(p,J['upperarm_'+s]+V(-4,-2,0),lerp(J['upperarm_'+s],J['forearm_'+s],.62),42,37) for s in 'nf'],0);T2=Trunk([380,440,480,505,520,535,552],[80,87,89,79,60,45,40],[56,60,59,51,43,37,35],x=[8,8,8,9,12,16,20],yaw=[12]*6+[30],ex=2.1)
    skirt(G,T2,548,lambda a:438+22*np.exp(-(np.angle(np.exp(1j*(a+.75)))/.85)**2)-15*np.exp(-((a-1.72)/.34)**2),BWOOL,'mantle',name='mantle',soft=1.6,off0=3,flare=10,n=11,depth=4.6,top=.10,seed=12,body=lambda p:np.minimum(TR.sd(p)-3,up(p)),ragged=24,lw=1.2,tb=-.12,steps=90,nu=200,nv=56,wrf=lambda X:-.6*ss(.8,1.,np.linspace(0,1,56))[:,None]+0*X[...,0])
    S_=J['upperarm_n'];over_again(G,'mantle',lambda c:np.max([c[:,1]-S_[1]-46,14-c[:,2],(c-S_)@V(.54,.84,0)-27.],0),'cape_n',9880,(S_+V(24,14,0),V(-.55,-.85,0),13),*[(S_+V(np.cos(q),np.sin(q),0)*12,-V(np.cos(q),np.sin(q),0),9) for q in np.radians((100,130,160))],(S_+V(-20,0,0),V(1,.12,0),14),(S_+V(-.86,-.5,0)*35,V(.86,.5,0),8));hang(G,'cape_n',S_,shades=True);G.soft.append(('upperarm_n',None,S_+V(22.2,-3.3,0),-V(.3,.95,0),4.5,None))   # the bare arm's front corner thins out under the cape: raised, it looked over the cape's edge beside the rope as a speck of skin
    # its near half once more, over the arm: it goes up with it, a little behind, so the arm always comes out from under a hem. Behind and above the joint it is no wider than the rope is far, or it covers the rope when the arm goes back
    G.ball(V(12,553,8),(31,31,35),BWOOL,'mantle',name='mantle',lw=1.,tb=-.22);coil(G,T2)   # what stands up into the hood: when he bows, its rim lifts at the nape and there was air under it
FINE=True
PARTS=dict(bladedancer=(bd_legs,bd_arms,bd_waist,bd_head,hands),bloodletter=(bl_body,bl_arms,head,hands),executioner=(ex_body,ex_arms,ex_hood))
def make(name='duelist'):
    global TR,CH_,f_c,r_c,A_R,A_D;A_R,A_D=(nrm(q) for q in WAYS.get(name,(V(.770,-.638,.03),V(-.80,.60,-.04))));J.update({k:v.copy() for k,v in J0.items()});J.update({k:v.copy() for k,v in JP[name].items()});TR=trunk_of(name);c_=float(TR.y(490.));f_c,r_c=fwd(c_),rgt(c_);G=Fig(BONES,{'duelist':21,'bladedancer':22,'bloodletter':23,'executioner':24}[name]);T=time.time()
    for p in PARTS.get(name) or (cape,legs,jerkin,waist,arms,head,hands): p(G,name)
    M=G.B.pack();M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()};settle(G,M);M['PIV']={};M['BOX']=dict(duelist=(-235,440,-20,725),bladedancer=(-305,480,-20,825),bloodletter=(-290,280,-20,680),executioner=(-180,350,-20,690))[name];print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
_O=[('06_pelvis','pelvis'),('10_foot_f','foot_f'),('07_thigh_f','thigh_f'),('08_shin_f','shin_f'),('02_forearm_f','forearm_f'),('03_dagger','dagger'),('04_hand_f','hand_f'),('01_shoulder_f','upperarm_f'),('16_foot_n','foot_n'),('13_thigh_n','thigh_n'),('14_shin_n','shin_n'),('10_neck','neck'),('11_torso','torso'),('12_pelvis','pelvis'),('00_cape','cape'),('18_head','head'),('19_hair_queue','hair_queue'),('21_upperarm_n','upperarm_n'),('22_forearm_n','forearm_n'),('24_rapier','rapier'),('25_hand_n','hand_n'),('26_rapier','hilt')]
_NF=(('neck',),(900.,899.),.80,.0)
_R=dict(plain=('neck','head'),floor=dict(neck=_NF),hair=.10,tidy=220.,whole=('06_pelvis','05_pelvis'),rigbone=dict(hilt='rapier',neck='head'),box=(-330.,490.,-30.,830.),z={'21_upperarm_n':22,'22_forearm_n':23,'24_rapier':24,'25_hand_n':25,'26_rapier':26},
 group=dict(neck='body',dagger='far',rapier='arm',hilt='arm',cape='cape',hair_queue='body'),moves={'far':(['far'],['upperarm_f','forearm_f']),'near leg':(['near leg'],['thigh_n','shin_n']),'far leg':(['far leg'],['thigh_f','shin_f']),'body':(['body'],['upperarm_n','forearm_n','cape','torso'])},free={'far leg':1.,'near leg':.6})
def _nm(old,new): return [(dict(zip(old,new)).get(n,n),b) for n,b in _O]
_N=['21_upperarm_n','22_forearm_n','24_rapier','25_hand_n','26_rapier']
_SOFT=dict(upperarm_n=0.,forearm_n=44.,forearm_f=0.,upperarm_f=20.)
RIGS={'duelist':dict(_R,soft=dict(_SOFT,forearm_n=28.),key='duelist',order=_O),
 'bladedancer':dict(_R,soft=_SOFT,key='duelist__bladedancer',mend='breeches',floor=dict(neck=_NF,torso=(('collar',),(900.,899.),.80,.06)),rigbone=dict(hilt='rapier',hilt_f='dagger',neck='head'),group=dict(_R['group'],hilt_f='far'),z={'22_upperarm_n':23,'23_forearm_n':24,'25_rapier':25,'26_hand_n':26,'27_rapier':27,'19_hair_queue':.5},
  order=[e for q in _nm(['02_forearm_f']+_N,['02_lowerarm_f','22_upperarm_n','23_forearm_n','25_rapier','26_hand_n','27_rapier']) for e in ([q,('07_dagger','hilt_f')] if q[1]=='hand_f' else [] if q[1]=='cape' else [q])]),
 'bloodletter':dict(_R,soft=dict(upperarm_n=0.,forearm_n=15.,forearm_f=0.,upperarm_f=14.),key='duelist__bloodletter',mend=('breeches','arm'),hair=0.,feather=6.,clean=('thigh_n','thigh_f'),floor=dict(neck=_NF,shin_n=(('breeches','breeches joint','seam'),(900.,899.),.85,.14),shin_f=(('breeches','breeches joint','seam'),(900.,899.),.78,.06),torso=(('bib','hem','shirt','strap','stitch'),(395.,372.),.8,.0),smock=(('skirt',),(900.,899.),.72,.05)),free={'near leg':1.,'far leg':1.},z={'19_upperarm_n':20,'20_forearm_n':21,'24_rapier':24,'25_hand_n':25},
  order=[q for q in _nm(['01_shoulder_f','02_forearm_f']+_N,['00_shoulder_f','01_lowerarm_f','19_upperarm_n','20_forearm_n','24_rapier','25_hand_n','26_rapier']) if q[1] not in ('cape','hilt','hair_queue')]),
 'executioner':dict(_R,soft=dict(upperarm_n=0.,forearm_n=20.),key='duelist__executioner',mend=('breeches','arm'),hair=0.,feather=6.,clean=('thigh_n','thigh_f'),free={'near leg':1.,'far leg':1.},rigbone=dict(hilt='rapier',mantle='torso'),group=dict(_R['group'],mantle='body',upperarm_f='far',forearm_f='far',hand_f='arm'),z={},whole=('05_forearm_f','00_upperarm_f','05_pelvis'),lift=dict(mantle=(-4.,.8,.16)),floor=dict(upperarm_n=(('arm',),(462.,430.),.80,.02,(900.,899.)),forearm_n=(('arm',),(900.,899.),.80,.02),forearm_f=(('cuff','cuff joint'),(900.,899.),.72,.05),hand_f=(('palm','thumb'),(900.,899.),.72,.05),thigh_f=(('breeches','seam'),(900.,899.),.78,.10),thigh_n=(('breeches','breeches joint'),(262.,236.),.85,.12),shin_n=(('breeches','breeches joint'),(900.,899.),.85,.12),pelvis=(('sash',),(900.,899.),.75,.04)),leave={'15_torso':('rope coil',)},   # the coil hangs behind the arm, the rope's two turns over the mantle
 
  order=[('05_pelvis','pelvis'),('06_foot_f','foot_f'),('03_thigh_f','thigh_f'),('04_shin_f','shin_f'),('00_upperarm_f','upperarm_f'),('12_foot_n','foot_n'),('09_thigh_n','thigh_n'),('10_shin_n','shin_n'),('07_torso','torso'),('08_pelvis','pelvis'),('05_forearm_f','forearm_f'),('14_mantle','mantle'),('22_rapier','rapier'),('23_hand_f','hand_f'),('18_upperarm_n','upperarm_n'),('16_head','head'),('19_forearm_n','forearm_n'),('24_hand_n','hand_n')])}
_ANK=[('shin_n','foot_n','foot_n',12.),('shin_f','foot_f','foot_f',12.)];_KN=[('shin_n','thigh_n','shin_n',24.),('shin_f','thigh_f','shin_f',24.)]
def _into(w,after,new,whole=(),**k):
    """layers put into a figure's order: after = the layer they come just above"""
    R=RIGS[w];o=[]
    for q in R['order']: o+=[q]+(new if q[0]==after else [])
    R['order']=o;R['new']=R.get('new',())+tuple(n for n,_ in new);R['whole']=tuple(R.get('whole',()))+tuple(whole)
    for a,v in k.items(): R[a]=dict(R.get(a,{}),**v) if isinstance(v,dict) else list(R.get(a,()))+list(v)
_SASH=[('12_sash_1','sash_1'),('12_sash_2','sash_2'),('12_sash_b','sash_b'),('12_knot','pelvis')]   # the tails come out from under the knot, the short one in front
_TAILS=dict(sash_1=('pelvis','cloth'),sash_2=('sash_1','cloth',dict(g=.45,max=26.)),sash_b=('pelvis','cloth'))
RIGS['duelist']['loose']=dict(scabbard=('pelvis','stiff'),**_TAILS);RIGS['executioner']['loose']=dict(apron=('thigh_n','cloth',dict(g=.18,z=.6,max=14.,i=.4,f=5.5)),hank_rope=('pelvis','weight'),coil_rope=('torso','stiff'),cape_n=('upperarm_n','cloth',CAPE_N),**_TAILS)
_into('duelist','06_pelvis',[('06_scabbard','scabbard')],whole=('06_scabbard',),soft_at=_ANK+_KN)
_into('duelist','12_pelvis',_SASH,whole=[n for n,_ in _SASH[:3]],leave={'12_pelvis':('knot',)},pick={'12_knot':('knot',)})
_into('executioner','07_torso',[('07_apron','apron')],whole=('07_apron',),soft_at=_ANK+_KN,as_is=[q[:2] for q in _KN])
_into('executioner','08_pelvis',_SASH+[('12_hank_rope','hank_rope')],whole=[n for n,_ in _SASH[:3]]+['12_hank_rope'],leave={'08_pelvis':('knot','seat')},pick={'12_knot':('knot',)})
_into('executioner','05_forearm_f',[('13_coil_rope','coil_rope')],whole=('13_coil_rope',))
_into('executioner','18_upperarm_n',[('18_cape_n','cape_n')],solid=('14_mantle','18_upperarm_n'),clear={'18_cape_n':(.9,('rope',))},z={'16_head':16,'19_forearm_n':17,'24_hand_n':18})   # the rope lies on the cape: its near half and the arm go up before it (it was drawn once more over both, and crossed the bare arm)
RIGS['bladedancer']['loose']=dict(scabbard=('pelvis','stiff'),scabbard_2=('pelvis','stiff',dict(max=6.)),plume=('head','stiff',dict(g=.25,z=.4,max=12.,i=.8,f=2.)),**_TAILS)
RIGS['bloodletter']['loose']=dict(smock=('pelvis','cloth',dict(g=.3,z=.55,max=6.,i=.5,f=2.4)),apron=('thigh_n','cloth',dict(g=.18,z=.6,max=14.,i=.4,f=5.5)),case=('pelvis','weight',dict(g=.5,z=.5,max=5.,i=.4,f=2.5)),**_TAILS)
for _q in RIGS: RIGS[_q]['unseen']=True   # what other layers cover at rest is plain when a motion uncovers it (rig_out.unseen)
RIGS['bloodletter']['line']={'hand_f':1.4}
RIGS['bladedancer']['raised']={'01_shoulder_f':(16.,[([(-34,488),(-58,484),(-86,494)],2.6,.5),([(-36,478),(-52,472),(-72,474)],2.2,.5),([(-34,500),(-50,500),(-66,507)],2.,.42)])}   # the far sleeve when the arm goes up behind his head
for _q in ('bloodletter','executioner'): RIGS[_q]['unseen']=dict(ends=('shin_f','foot_f'))   # the far ankle, dark inside the joint
RIGS['bloodletter']['unseen']['ways']=('upperarm_n','forearm_n')
_into('bladedancer','06_pelvis',[('06_scabbard_2','scabbard_2'),('06_scabbard','scabbard')],whole=('06_scabbard','06_scabbard_2'),soft_at=_ANK+_KN,as_is=[q[:2] for q in _KN])
_into('bladedancer','12_pelvis',[_SASH[2],_SASH[0],_SASH[1],_SASH[3]],whole=[n for n,_ in _SASH[:3]],leave={'12_pelvis':('knot',)},pick={'12_knot':('knot',)})
_into('bladedancer','18_head',[('18_plume','plume'),('18_brooch','head')],whole=('18_plume',),leave={'18_head':('brooch',)},pick={'18_brooch':('brooch',)})
_into('bloodletter','11_torso',[('11_smock','smock'),('11_apron','apron')],whole=('11_smock','11_apron'),soft_at=_ANK+_KN,as_is=[q[:2] for q in _KN])
_into('bloodletter','12_pelvis',[('12_case','case')]+_SASH,whole=['12_case']+[n for n,_ in _SASH[:3]],leave={'12_pelvis':('knot','seat')},pick={'12_knot':('knot',)})
for _r in RIGS.values(): _r['z']=places(_r['order'],_r.get('new',())+('10_neck',),_r.get('z'))
if __name__=='__main__': run(make,sys.argv)
