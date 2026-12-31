"""The Accumulator: the Elementalist who carries his courses on his back. python3 accumulator.py accumulator [px]     (OUT=<dir> in the same command)

BRIEF. Lessons that matter here: 4 of section 1 and 21 (every strap, hose and hoop goes round something and arrives), 6 (shoulder cop and straps on the trunk's bone, bracers on the forearms'), 22 and 23 (far forearm comes
toward us with the book on a left palm), 1 of section 1 (a load hangs from its straps: he leans only as far as it pulls him).
New: a vessel in a pack-frame on its own bone, a hose over two joints (it ends in brass swivels that sit exactly on shoulder and elbow, so no turn can tear it), a skirt to mid shin over bent legs.
Stance: he carries what would crush another man: wide, knees bent, leaning into the straps only as far as the load needs, his head UP under the brow.
Will be named first: a hunched back (his bones come from a man bent double), or a hose or strap that parts when the vessel swings.

Who: fifty, bull neck, once a porter. Metal goes through the whole figure: riveted brass vessel, copper hose and coil, brass shoulder cops, coat hem weighted with brass plates, copper-strapped iron-shod boots.
Sizes: vessel 0.66 m high, 0.32 across (a brewer's copper of some 45 litres); pack-frame 0.95 m; book 0.29 x 0.22 x 0.07."""
import sys,time
from people import *
from studio import run
COPPER,VERDI,FLEECE,VIOLET,TWOOL=45,46,47,48,41
BONES=['root','pelvis','seat','torso','neck','head','back','hose','cap','upperarm_f','forearm_f','hand_f','thumb_f','book','upperarm_n','forearm_n','hand_n','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n','skirt']
SKN=TAN
# old pivots: head 108,466; near arm 54,481 70,377 140,437; far 90,430 94,339 140,335; near leg -23,303 -42,160 -56,36, far 24,305 56,162 86,38; back -5,489; book 157,337
J0=dict(pelvis=V(-4,304,0),torso=V(-3,341,0),head=V(101,474,6),skirt=V(-2,347,0),back=V(-5,488,-30),
 upperarm_n=V(47,482,50),forearm_n=V(72,382,86),hand_n=V(141,432,86),upperarm_f=V(92,445,-46),forearm_f=V(91,342,-62),hand_f=V(148,336,-10),book=V(163,340,12),
 thigh_n=V(-22,304,28),shin_n=V(-36,165,62),foot_n=V(-62,42,48),thigh_f=V(24,304,-26),shin_f=V(64,168,-42),foot_f=V(90,42,-40))
J={k:v.copy() for k,v in J0.items()}
CH=24.
TR=Trunk([280,304,325,342,372,405,435,460,478,492,506],[53,54,51,48,51,58,64,64,53,37,26],[43,44,42,40,43,48,50,46,38,30,23],x=[-6,-4,-2,0,9,24,40,54,65,75,87],z=[0,0,0,0,0,0,0,1,2,3,4],yaw=[10,10,11,13,16,19,22,CH,CH,CH,CH],ex=2.2,Db=[45,46,42,38,41,48,50,46,38,29,23])
f_c,r_c=fwd(CH),rgt(CH)
A_=nrm(V(.30,.954,.03));F_=perp(fwd(CH),A_);R_=np.cross(F_,A_);R_=R_ if R_[2]>0 else -R_;C0=V(-100,352,-30);RV=52.     # the vessel: its axis, toward his back, toward us, the middle of its foot, its radius
vp=lambda t,f=0.,r=0.:C0+A_*t+F_*f+R_*r
def beam(G,a,b,up,w,h,bone='back',mat=OAK,**k):
    k.setdefault('name','beam');k.setdefault('lw',1.);return G.tube(np.linspace(a,b,8),w,mat,bone,rb=h,up=up,exp=9,m=20,**k)
def vessel(G):
    t=np.array([-2,0,5,14,30,90,150,172,190,203,210,212.]);r=np.array([.3,.80,.93,.985,1.,1.,1.,.96,.80,.52,.30,.28])*RV;u=np.linspace(-2,212,60);G.tube(np.array([vp(x) for x in u]),np.interp(u,t,r),BRASS,'back',m=56,up=F_,name='vessel',lw=1.2,tb=-.10)
    for x in (16,82,150): G.ring(vp(x),A_,RV+1.2,RV+1.2,2.2,IRON,'back',n=60,m=10,rt=6.5,name='hoop',lw=.9)
    G.tube(np.array([vp(x) for x in (208,214,222,226)]),[20,20,18,16],COPPER,'back',m=28,up=F_,name='collar',lw=.95);G.tube(np.array([vp(x) for x in (224,228,238,241)]),[13,14.5,14.5,11],BRASS,'back',m=8,up=F_,name='cap',lw=.95)
    d=nrm(R_*.80+F_*.60);G.tube(np.array([vp(x)+d*(RV+1) for x in np.linspace(96,140,8)]),11,BRASS,'back',rb=4.5,up=d,exp=6,m=20,name='frame',lw=.95);G.tube(np.array([vp(x)+d*(RV+4) for x in np.linspace(101,135,8)]),5.,BLACK,'back',rb=3.,up=d,m=16,name='glass',lw=.6,tb=.15,tint=0)
    # the pack-frame: two uprights that run up past the vessel to the head post, four rails, a shelf under it with two iron stays
    for s in (1,-1): beam(G,vp(-22,RV+9,s*33),vp(284,RV+9,s*33),F_,6.5,6.);beam(G,vp(-8,RV+14,s*33),vp(-8,-RV-8,s*33),A_,7.,6.);G.tube(np.array([vp(52,RV+9,s*40),vp(47,RV+4,s*50),vp(24,10,s*57),vp(-3,-RV+6,s*55)]),2.8,IRON,'back',name='stay',lw=.8)
    for x,h in ((-20,6.),(60,5.),(172,5.),(272,7.)): beam(G,vp(x,RV+10,-46 if x>200 else -40),vp(x,RV+10,46 if x>200 else 40),A_,5.,h)
    for f in (-44,-22,0,22,44): beam(G,vp(-1.5,f,-57),vp(-1.5,f,57),A_,9.5,2.6,name='board')
    # two iron bands hold it to the uprights
    for x in (82,150):
        for s in (1,-1): G.tube(spline(np.array([vp(x,RV*.80,s*RV*.72),vp(x,RV+2,s*42),vp(x,RV+17,s*34)]),10),2.,IRON,'back',rb=5.5,up=A_*0+R_*s,name='band',lw=.8)
def swivel(G,p,bone,r=9.,h=7.):
    """a brass union that turns about the joint's own axis (z)"""
    G.tube(np.array([p,p+V(0,0,h)]),r,BRASS,bone,m=26,up=UP,name='swivel',lw=.9,tb=-.04);G.tube(np.array([p+V(0,0,h-1),p+V(0,0,h+4)]),r*.62,BRASS,bone,m=6,up=UP,name='nut',lw=.8,tb=.04)
def hose(G):
    S=J['upperarm_n']+V(0,0,39);t=vp(234);Q=spline(np.array([t,t+F_*14+A_*5+R_*4,t+F_*34-A_*2+R_*16,V(35,560,40),V(52,530,72),S+V(5,20,2),S+V(1,6,3)]),70);G.tube(Q,5.2,DLEATH,'hose',m=14,name='hose',lw=.95,tb=.05)
    for i in range(3,68,3): d=nrm(Q[i+1]-Q[i-1]);G.ring(Q[i],d,5.5,5.5,1.0,COPPER,'hose',n=20,m=6,name='wire',lw=.4)
THR=[42,44,40,34,30,27,24]
def THIGHS(p):
    d=1e9
    for s,z in (('n',-5),('f',5)):
        h,k,a=J['thigh_'+s]+V(0,8,z),J['shin_'+s],J['foot_'+s]
        for i in range(3): d=np.minimum(d,sd_cap(p,lerp(h,k,i*.25),lerp(h,k,(i+1)*.25),THR[i]*1.12,THR[i+1]*1.12))
        d=np.minimum(d,sd_cap(p,k,lerp(k,a,.45),44,43))
    return d
def legs(G):
    for s,yaw,sd,ti in (('n',24,1,0.),('f',-6,-1,-.05)):
        H,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=nrm(A-K);out=V(0,0,1.)*sd;end=K+d*46;P0=H+V(0,8,-sd*5);kn=float(np.linalg.norm(P0-K));kn/=kn+46;b='thigh_'+s
        sleeve(G,[P0,K,end],THR,(b,'shin_'+s),(kn,),WOOL,ease=1.05,slack=1.05,seed=7+sd,nu=60,nv=66,tb=ti-.22,name='breeches',folds=1.6,g=.4,steps=45,wear=.4,knee=1.07,joint=.97,ends=(.80,1.),tuck=(lerp(K,A,.30),d,27.),made=(('bend',kn-.01,V(-1,-.2,.35),2.4,4),))
        boot(G,K,A,yaw,s,out,h0=.24,r=(28.5,28.5,24.5,19.5,18.),mat=BOOTL,tb=ti-.22,cuff=0,fasten='buckles',metal=COPPER,stump=45.,seed=4+sd);legcloth(G,s,P0,K,d,ti)
    G.sdf(lambda p:sd_ell(p,V(-2,316,0),np.stack([fwd(10.),UP,rgt(10.)]),(40,34,48)),V(-60,270,-62),V(56,366,62),2.4,WOOL,'seat',name='seat',lw=1.,tb=-.2)
LEGR=[34,43,44,42,40,41,43]
def legcloth(G,s,P0,K,d,ti):
    """the skirt where a leg takes it along: the same wool round each thigh and shin, on the leg's own bones and hidden in the skirt at rest. When he strides the cloth goes with the leg instead of the leg coming out through it"""
    end=K+d*43;kn=float(np.linalg.norm(P0-K));kn/=kn+43;sleeve(G,[P0,K,end],LEGR,('thigh_'+s,'shin_'+s),(kn,),WOOL,ease=1.04,slack=1.04,seed=17+(s=='n'),nu=72,nv=60,tb=-.10+ti,name='skirt',folds=1.5,g=.4,steps=40,knee=1.05,joint=1.,ends=(.8,1.),both=(True,False),grp=9750,lw=1.15,wear=.3,made=(('pull',.10,.95,V(-.7,0,.7),4.5,.3),('pull',.10,.95,V(.2,0,1),4.5,.2),('pull',.2,.98,V(.9,0,.4),4.,-.2)));G.ball(K+d*2,(39.5,)*3,WOOL,'shin_'+s,nu=34,nv=22,lw=1.15,name='skirt joint',grp=9750,rnd=.5,tb=-.10+ti)
def skirts(G):
    lb=lambda p:np.minimum(TR.sd(p)-5,THIGHS(p)-3);skirt(G,TR,346,lambda a:112+6*np.sin(a*2+1),WOOL,'skirt',off0=5,flare=64,bias=V(12,0,0),n=7,depth=13.,top=.2,seed=6,body=lb,tb=-.10,soft=2.6,lw=1.2,th=2.6,steps=80,name='skirt',hang=.8,grp=9750,wrf=lambda X:-.8*ss(.78,1.,np.linspace(0,1,60))[:,None]+0*X[...,0])
    lb2=lambda p:np.minimum(TR.sd(p)-10,THIGHS(p)-13);skirt(G,TR,350,lambda a:176+5*np.sin(a*3),BOOTL,'skirt',off0=11,flare=57,bias=V(8,0,0),n=5,depth=11.,top=.2,seed=11,body=lb2,arc=(.30,2*np.pi-.30),tb=-.10,soft=3.,lw=1.2,th=3.,steps=90,nu=170,name='coat skirt',hang=.8)
def coat(G):
    X,_=G.sheet(lambda U,V_:(lambda a,h:TR.pt(a,h,6+2.2*np.sin(h*.10+2.2*np.sin(a*2))*ss(445,370,h)+1.2*np.sin(a*5+h*.04)))(U*2*np.pi,500+(342-500)*V_),150,60,3.,BOOTL,'torso',out=TR.out,closed=True,name='jerkin',uvs=(330,190),lw=1.2,tb=-.08)
    G.sheet(lambda U,V_:TR.pt(U*2*np.pi,488+20*V_,4.+3*V_),90,10,3.,BOOTL,'torso',out=TR.out,closed=True,name='stand',uvs=(160,22),lw=1.,tb=-.02)
    # the pack's two straps, out from the uprights, over the shoulder, down the breast, under the arm and back to the frame's foot; a third across the breast from one to the other
    for s in (1,-1):
        a=np.array([2.55,2.15,1.62,1.02,.80,.92,1.35,1.95,2.5])*s;h=np.array([474,490,498,480,448,412,386,370,362.]);t=np.linspace(0,1,70);a_,h_=smooth(a,t),smooth(h,t);c=TR.c(h_);D=nrm(TR.pt(a_,h_)-c);r=taut(hug(G,('torso',),c,D,skip=('strap',)),4,False);P=c+D*(r+2.)[:,None];G.tube(P,8.5,LEATH,'torso',rb=2.,up=D+UP*.6*np.exp(-((h_-498)/14)**2)[:,None],exp=5,m=14,name='strap',lw=.95)
    a_=np.linspace(-.84,.84,40);h_=443-5*np.cos(a_*1.8);c=TR.c(h_);D=nrm(TR.pt(a_,h_)-c);P=c+D*(taut(hug(G,('torso',),c,D,skip=()),4,False)+1.4)[:,None];G.tube(P,6.,LEATH,'torso',rb=1.8,up=D,exp=5,m=14,name='strap',lw=.9);buckle(G,P[24]+D[24]*2,np.stack([nrm(P[25]-P[23]),UP,D[24]]),'torso',7,8)
def arms(G):
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];d=nrm(E-S);P=np.array([S-d*7-V(0,0,14),lerp(S,E,.27)+V(0,0,12),E,lerp(E,W,.80)]);L=np.linalg.norm(np.diff(P,axis=0),axis=1);el=float((L[0]+L[1])/L.sum())
    sleeve(G,P,[30,33,30,26,23,18,15],('upperarm_n','forearm_n'),(el,),TWOOL,body=[lambda p:TR.sd(p)-6],wear=.4,tuck=(lerp(E,W,.52),nrm(W-E),19.,6),knee=1.,joint=.80,round_=.10,ease=1.08,slack=1.07,seed=5,nv=64,tb=-.10,name='sleeve',made=(('bend',el,nrm(S-E)+nrm(W-E),3.2,5),('pull',.12,.56,V(-.3,-.6,.6),2.4,.5)))
    S2,E2,W2=J['upperarm_f'],J['forearm_f'],J['hand_f'];sleeve(G,[S2-nrm(E2-S2)*7+r_c*6,E2,lerp(E2,W2,.80)],[30,30,27,24,22,18,15],('upperarm_f','forearm_f'),(.62,),TWOOL,wear=.4,tuck=(lerp(E2,W2,.55),nrm(W2-E2),19.,6),root=.98,knee=1.,joint=.80,round_=.10,ease=1.08,slack=1.07,seed=6,nv=60,tb=-.12,name='sleeve',made=(('bend',.62,nrm(S2-E2)+nrm(W2-E2),2.,4),))
    for s,e,w,o,k in (('n',E,W,V(0,0,1),1),('f',E2,W2,V(0,0,-1),-1)):
        ax=np.stack([perp(nrm(e-J['upperarm_'+s])-nrm(w-e),o),nrm(np.cross(o,perp(nrm(e-J['upperarm_'+s])-nrm(w-e),o))),o]);G.ball(e,(25.5,25.5,24.5),BOOTL,'forearm_'+s,ax=ax,nu=40,nv=26,lw=1.,name='elbow cap',tb=-.16,wr=.25)   # a leather cop over the elbow: the brass union sits on it, and it closes the joint at any bend
        t=nrm(w-e);q=lerp(e,w,.72);G.sdf(lambda p:sd_cap(p,q,w+t*1.5,14.5,11.6),np.minimum(q,w)-20,np.maximum(q,w)+20,1.4,SKN,'forearm_'+s,name='arm',lw=1.,tint=.04,rnd=.5,grp=9700+BONES.index('hand_'+s)%2,wr=.10)   # the wrist, from under the bracer
        n=float(np.linalg.norm(w-e));B=[lerp(e,w,q) for q in np.linspace(.42,.93,14)];G.tube(np.array(B),np.interp(np.linspace(0,1,14),[0,1],[20.5,15.5]),LEATH,'forearm_'+s,m=36,up=o,name='bracer',lw=1.,tb=-.10)
        # copper, wound close: a pipe on the casting arm, wire on the other
        r,m,q0,q1=(3.3,6.,.50,.86) if s=='n' else (1.8,9.,.56,.84);u=np.linspace(0,1,200);a=u*m*2*np.pi+1.;f1=perp(o,t);f2=np.cross(t,f1);R=np.interp(q0+(q1-q0)*u,[.42,.93],[20.5,15.5])+r*.8;G.tube(np.array([lerp(e,w,q0+(q1-q0)*x) for x in u])+(np.outer(np.cos(a),f1)+np.outer(np.sin(a),f2))*R[:,None],r,COPPER,'forearm_'+s,m=9,up=t,name='coil',lw=.7)
        # the shoulder cop is buckled to the coat and stays on the shoulder: the arm turns under it, about the middle of its round; two lames under it
        S_=J['upperarm_'+s];u_=nrm(e-S_);po=nrm(UP*.95+r_c*k*.50+f_c*.06)
        for i,(re,R0,fl) in enumerate((((1.62,1.05,.55),36.,1.5),((1.36,1.12,.70),37.3,2.),((1.10,1.15,.72),38.6,1.5))): X=dome(G,S_,po,u_,R0,BRASS,'cap' if s=='n' else 'torso',reach=re,flare=fl,long=1.05,lw=1.05,tb=-.08,name='cop');G.tube(np.vstack([X[-1],X[-1][:1]]),1.7,BRASS,'cap' if s=='n' else 'torso',m=8,name='roll',lw=.6,cap=False)
    # the hose goes on from swivel to swivel: shoulder, elbow, coil
    swivel(G,S+V(0,0,36),'cap',10.);Z=V(0,0,1.);Q=spline(np.array([S+Z*41,S+Z*44-UP*9+V(2,0,0),lerp(S,E,.5)+Z*42,E+Z*33+UP*12,E+Z*30]),40);G.tube(Q,4.4,DLEATH,'upperarm_n',m=14,name='hose',lw=.9,tb=.05)
    for i in range(6,36,3): G.ring(Q[i],nrm(Q[i+1]-Q[i-1]),4.7,4.7,.9,COPPER,'upperarm_n',n=18,m=6,name='wire',lw=.4)
    swivel(G,E+Z*26,'forearm_n',8.5);t=nrm(W-E);G.tube(spline(np.array([E+Z*31,E+Z*32+t*9,lerp(E,W,.36)+Z*27,lerp(E,W,.50)+Z*22]),18),3.4,COPPER,'forearm_n',m=12,name='pipe',lw=.85)
def hands(G):
    n=len(G.B.P);W=J['hand_n'];H=hand(G,W,nrm(V(.95,.22,-.14)),V(.10,-1,-.10),1,'hand_n',sc=1.,mat=SKN,flex=((18,28,18),(22,30,20),(26,32,22),(30,34,24)),spread=(8,2,-5,-12),thumb=((44,-12),14,18));ink_tips(G,H,n,('fire','frost','lightning','water','toxin'),seed=5);G.PALM=H['P'](0,30,-10)
    # the far palm under the book's foot: fingers up before it, thumb up behind it
    n=len(G.B.P);W=J['hand_f'];m=nrm(V(.62,.06,.78));H=hand(G,W,m,V(0,-1,0),-1,'hand_f',sc=1.02,mat=SKN,flex=((66,16,10),(70,14,10),(72,16,10),(76,18,12)),spread=(7,2,-4,-10),thumb=((78,58),6,6));ink_tips(G,H,n,('water','toxin','void','fire','frost'),seed=6)
    i,j=BONES.index('hand_f'),BONES.index('thumb_f')
    for p in G.B.P[n:]:
        c=p['V'].mean(0)
        if p['name']=='thumb' or (p['name'] in ('ink','nail','crease') and (c-W)@m<22): p['W'][:,j]=p['W'][:,i];p['W'][:,i]=0
    book(G,H['P'],m)
def book(G,P,m):
    u=nrm(V(-.10,1,-.06));n=perp(m,u);x=np.cross(u,n);ax=np.stack([x,u,n]);w,h,t=35.,47.,10.;c=P(-2,23,-9)+u*h;B=lambda a,b,d=0.:c+x*a+u*b+n*d
    for s in (1,-1): G.sdf(lambda p:sd_box(p,B(0,0,s*t),ax,(w,h,1.8),1.2),c-66,c+66,1.6,BOOTL,'book',name='board',lw=1.05,tb=-.22)
    G.sdf(lambda p:sd_box(p,B(2.5,0),ax,(w-5,h-3,t-1),1.),c-66,c+66,1.6,BONE,'book',name='pages',lw=.7);G.tube(np.array([B(-w+1,y) for y in np.linspace(-h,h,8)]),t+1.8,BOOTL,'book',rb=5.,up=x,exp=3,m=20,name='spine',lw=1.,tb=-.28)
def head(G):
    H=Head(G,V(121,526,18),yaw=30,pitch=2,sc=.97,skin=SKN,age=.62,frown=.6,open=.86,nose=1.08,nose_w=1.12,hump=.5,crook=1.2,jaw=1.14,brow=1.2,neck=1.25);H.meshed(1.5,beard=.5,grp=9702);under_neck(H,TR.c(470.)+f_c*4,'neck',grp=9702);H.eyes(look=(-4,1));H.lines();H.brows(HGREY,w=1.2);H.ears()
    ed=lambda p:(np.interp(p[...,0],[-60,-34,-16,-4,8,20,34,60],[-10,-4,3,11,15,18,21,22])-p[...,1])*.85;H.cap(LEATH,ed,off=3.2,h=1.7,name='skullcap',tb=-.06,lw=1.05)
    for z in (1,-1): # the loupes, pushed up
        o=V(33,30,z*12.);d=nrm(V(.80,.62,z*.12));H.G.tube(np.array([H.P(*(o+d*q)) for q in (0,3,13,15)]),np.array([9.,8.,9.,9.6])*H.sc,BRASS,'head',m=24,up=H.R,name='loupe',lw=.9);H.G.ball(H.P(*(o+d*15)),np.array([7.6,7.6,1.4])*H.sc,BLACK,'head',ax=np.stack([np.cross(H.R,d@H.A),H.R,d@H.A]),name='lens',lw=.5,tint=0,tb=.2)
    q=np.linspace(0,2*np.pi,70);Q=H.out(np.stack([40*np.cos(q)-7,24+9*np.cos(q)-0*q,34*np.sin(q)],1),4.6,H.skull);G.tube(H.C+(Q*H.sc)@H.A,4.*H.sc,DLEATH,'head',rb=1.6,up=H.U*.0+nrm((Q-V(-7,20,0))@H.A),exp=4,m=12,name='loupe strap',lw=.8,cap=False)
def waist(G): belt(G,TR,lambda a:344-4*np.cos(a),7.5,('torso','skirt','pelvis'),skip=('strap',),lift=1.4,buck=.45,size=(10,11))
def make(name='accumulator'):
    J.update({k:v.copy() for k,v in J0.items()});G=Fig(BONES,32);T=time.time()
    vessel(G);legs(G);skirts(G);coat(G);waist(G);arms(G);head(G);hose(G);hands(G)
    M=G.B.pack();M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()};M['PIV']={'sign':G.PALM+UP*32};M['BOX']=(-200,280,-20,670);print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
RIGS={'accumulator':dict(key='elementalist__accumulator',courses=True,seams=True,hair=0.,tidy=220.,whole=('00_back','01_upperarm_f','14_forearm_f','18_forearm_n'),rigbone=dict(hose='back',thumb_f='hand_f',cap='torso',seat='pelvis',neck='head'),group=dict(neck='body',skirt='body',cap='body',seat='body',hose='body',thumb_f='far',book='far'),free={'far leg':1.,'near leg':1.},
  order=[('00_back','back'),('01_upperarm_f','upperarm_f'),('01_pelvis','seat'),('02_foot_f','foot_f'),('04_thigh_f','thigh_f'),('05_shin_f','shin_f'),('03_foot_n','foot_n'),('07_thigh_n','thigh_n'),('08_shin_n','shin_n'),('09_skirt','skirt'),('10_neck','neck'),('11_torso','torso'),('12_pelvis','pelvis'),('13_head','head'),('14_forearm_f','forearm_f'),('14_thumb_f','thumb_f'),('15_book','book'),('16_hand_f','hand_f'),('17_upperarm_n','upperarm_n'),('19_torso','cap'),('18_forearm_n','forearm_n'),('20_hose','hose'),('23_hand_n','hand_n')])}
if __name__=='__main__': run(make,sys.argv)
