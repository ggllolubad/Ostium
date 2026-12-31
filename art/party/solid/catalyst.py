"""The Catalyst: the Elementalist who has written the courses into himself. python3 catalyst.py catalyst [px]     (OUT=<dir> in the same command)

BRIEF. Lessons that matter here: 5 and 22 (bare arms: one limb, one outline, bones in the flesh), 23 (near hand right, thumb to us; far hand left, thumb away), 2 (arm on the body, not in it), 4 of section 1
(sash ends, wrap ends, jerkin's edges end somewhere), 8 (a rune must be no eye, letter or face).
New: ink IN the skin (people.inlay: a cut-out of the skin's own mesh), a bare breast under an open jerkin, two open hands.
Stance: he opens himself to it: upright, breast out, weight on the back leg, both hands out and open, the far one lower and further forward, palm up.
Will be named first: runes that look like stickers or raised ribbons.

Who: thirty-five, strong, head shaved. Sleeveless jerkin of brown sheepskin, wool side in, seen at its edges; faded violet sash; wool breeches; footwraps to the knee; low shoes.
What was wrong in the drawing: hunched, thin arms, tattoos like coloured bracelets, light in the face."""
import sys,time
from people import *
from studio import run
COPPER,VERDI,FLEECE,VIOLET,TWOOL=45,46,47,48,41
BONES=['root','pelvis','seat','torso','neck','head','upperarm_f','forearm_f','hand_f','upperarm_n','forearm_n','hand_n','cap','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n','skirt']
SKN=FAIR
# old pivots: head 31,528; near arm -13,498 64,424 122,504; far 50,492 102,392 183,416; legs near -23,304 -49,160 -56,36, far 24,304 84,168 86,38
J0=dict(pelvis=V(-4,304,0),torso=V(-3,340,0),head=V(30,530,2),skirt=V(-3,347,0),
 upperarm_n=V(-18,499,40),forearm_n=V(66,428,86),hand_n=V(116,498,74),upperarm_f=V(55,493,-38),forearm_f=V(102,392,-58),hand_f=V(182,418,-34),
 thigh_n=V(-22,304,26),shin_n=V(-45,162,42),foot_n=V(-60,42,38),thigh_f=V(22,304,-24),shin_f=V(80,170,-30),foot_f=V(88,42,-36))
J={k:v.copy() for k,v in J0.items()}
CH=40.
TR=Trunk([286,304,322,342,366,400,440,475,500,516,530,542],[50,51,50,45,43,49,57,61,59,48,31,23],[40,41,39,35,34,40,46,49,43,33,25,20],x=[0,0,0,0,2,8,14,18,19,20,24,28],z=0,yaw=[14,14,15,18,22,30,37,CH,CH,CH,CH,CH],ex=2.2,Db=[43,44,41,34,33,39,47,49,43,32,25,20])
f_c,r_c=fwd(CH),rgt(CH)
def head(G):
    H=Head(G,V(50,580,10),yaw=30,pitch=4,sc=.96,skin=SKN,age=.18,frown=.42,open=.92,nose=1.04,hump=.7,jaw=1.08,brow=1.1,neck=1.08);H.meshed(1.5,grp=9702,beard=.35,lw=.95);under_neck(H,TR.c(508.)+f_c*3,'neck',grp=9702);H.eyes(look=(-6,0));H.lines(brow=.8);H.brows(HBROWN);H.ears();return H
def breast(a,h):
    """muscle under the skin: how far it stands off the trunk"""
    m=np.abs(a);pec=8.*np.exp(-((m-.62)/.42)**2-((h-472)/24)**2)-2.2*np.exp(-((h-(446-6*np.cos(m*2)))/5.)**2)*np.exp(-((m-.6)/.5)**2);mid=-2.6*np.exp(-(a/.085)**2)*ss(380,400,h)*ss(512,494,h)
    ab=1.8*np.exp(-((m-.24)/.17)**2)*ss(446,430,h)*(1+.5*np.sin((h-352)*2*np.pi/29));rib=.8*np.sin(h*.36+m*3)*np.exp(-((m-.95)/.35)**2-((h-425)/20)**2);nav=-3.*np.exp(-(a/.06)**2-((h-378)/4.)**2);col=2.6*np.exp(-((h-(505+9*m))/4.)**2)*ss(.10,.25,m)*ss(1.3,.9,m)
    return 1.+pec+mid+ab+rib+nav+col
def trunk(G):
    X,_=G.sheet(lambda U,V_:(lambda a,h:TR.pt(a,h,breast(a,h)))((U*2-1)*1.9,540-196*V_),170,120,1.,SKN,'torso',out=TR.out,name='breast',uvs=(190,196),wr=.10,lw=.95,grp=9702,rnd=.5,tint=.04);G.BREAST=G.B.P[-1]
    # the jerkin: sheepskin, wool side in, open in front, its foot under the sash. gap: the half width of the opening
    e0=lambda h:np.interp(h,[340,372,410,460,505,535],[.52,.56,.62,.70,.78,1.0]);e1=lambda h:np.interp(h,[340,372,410,460,505,535],[.30,.34,.42,.52,.66,.95])
    def fn(U,V_,o=0.): h=532+(346-532)*V_-0*U;a=e0(h)+(2*np.pi-e0(h)-e1(h))*U;return TR.pt(a,h,6.8+o+1.6*np.sin(h*.10+2.2*np.sin(a*2))*ss(440,380,h)+breast(a,h)*np.exp(-(np.minimum(np.abs(a),np.abs(a-2*np.pi))/1.45)**4)*1.05)
    X,_=G.sheet(fn,150,56,3.,BOOTL,'torso',out=TR.out,name='jerkin',uvs=(330,186),lw=1.15,tb=-.12)
    for c in (X[:,0],X[:,-1],X[0]): G.tube(c,5.,FLEECE,'torso',rb=3.4,up=TR.out(c),m=10,name='fleece',lw=.8)
    for s,bn,sg in (('n','cap',1),('f','torso',-1)):
        S=J['upperarm_'+s];d=nrm(J['forearm_'+s]-S);Y=dome(G,S,nrm(UP*.85+r_c*sg*.55-f_c*.1),d*.6+r_c*sg*.5-UP*.5,39.,BOOTL,bn,reach=(1.05,1.70,1.05),flare=1.,long=1.05,rough=2.,lw=1.1,tb=-.10,seed=3+sg);e=np.vstack([Y[-1],Y[-1][:1]]);G.tube(e,3.8,FLEECE,bn,rb=3.,up=e-S,m=10,name='fleece',lw=.8,cap=False)
def arms(G):
    for s,k,kf,out in (('n',.84,.95,V(0,0,1)),('f',.82,.92,V(0,0,-1))): whole_arm(G,J['upperarm_'+s],J['forearm_'+s],J['hand_'+s],s,mat=SKN,k=k,kf=kf,out=out)
def hands(G):
    n=len(G.B.P);W=J['hand_n'];FL=((16,26,18),(20,30,20),(24,32,22),(28,34,24));H=hand(G,W,nrm(V(.95,.22,-.16)),V(.12,-1,-.10),1,'hand_n',sc=.98,mat=SKN,flex=FL,spread=(9,2,-5,-13),thumb=((48,-14),12,16));ink_tips(G,H,n,('fire','frost','lightning','water','toxin'),seed=2)
    G.PALM=H['P'](0,30,-10)
    n=len(G.B.P);W=J['hand_f'];H=hand(G,W,nrm(V(.95,.16,.20)),V(.08,-1,-.42),-1,'hand_f',sc=.98,mat=SKN,flex=((10,18,14),(12,20,16),(15,24,18),(20,28,20)),spread=(10,2,-6,-14),thumb=((50,-10),10,14));ink_tips(G,H,n,('water','toxin','void','fire','frost'),seed=3)
THR=[30,39,38.5,33,29,26,23]
def THIGHS(p):
    d=1e9
    for s,z in (('n',-5),('f',5)):
        h,k=J['thigh_'+s]+V(0,10,z),J['shin_'+s]
        for i in range(3): d=np.minimum(d,sd_cap(p,lerp(h,k,i*.25),lerp(h,k,(i+1)*.25),THR[i]*1.12,THR[i+1]*1.12))
    return d
def legs(G):
    for s,yaw,sd,ti in (('n',22,1,0.),('f',-10,-1,-.05)):
        H,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=nrm(A-K);out=V(0,0,1.)*sd;end=K+d*32;P0=H+V(0,26,-sd*8);kn=float(np.linalg.norm(P0-K));kn/=kn+32;b='thigh_'+s
        X,C=sleeve(G,[P0,K,end],THR,(b,'shin_'+s),(kn,),TWOOL,ease=1.10,slack=1.09,seed=7+sd,nu=64,nv=72,tb=ti,name='breeches',folds=2.,g=.4,steps=60,wear=.5,knee=1.07,joint=.97,ends=(.80,1.),tuck=(K+d*18,d,25.),
          made=(('bend',kn-.01,V(-1,-.2,.35),2.6,4),('ring',kn-.16,kn,2.0,3),('pull',.06,.60,V(-.75,0,.65),4.,.6),('pull',.10,.70,V(.1,0,1),3.4,.4),('pull',.30,.80,V(.8,0,.6),3.,-.3)))
        # the leg under the wraps, the wraps, the low shoe
        r=[24.,26.,23.5,18.,15.,14.5];sleeve(G,[K+d*14,lerp(K,A,.55),A+UP*2],r,('shin_'+s,),(),RAW,ease=1.02,slack=1.01,nu=48,nv=40,seed=2,name='wrap',tb=ti-.12,folds=.3,steps=20,grp=9900+(s=='n'));boot(G,K,A,yaw,s,out,h0=.80,r=(17.5,18,18,17.5,17.),mat=DLEATH,tb=ti-.05,cuff=0,fasten=None,stump=44.,seams=False,wear=.6,seed=4+sd)
        G.ball(K+d*1.,(27.5,)*3,TWOOL,'shin_'+s,nu=34,nv=22,lw=1.,name='breeches joint',grp=9807+sd,rnd=.5,tb=ti)   # the knee's own round in the shin's piece: no look into the open cloth
        L=Limb(K,A,V(1,0,.2),V(0,0,1.),[25,26,20,16],[25,26,20,16]);spiral(G,L,.13,.86,9,'shin_'+s,21.,mat=RAW,tilt=.045,cross=2,xtilt=-.05,seed=5+sd,tb=ti-.04,skip=('knot','tail','breeches','breeches joint'))
        for q in (.115,.155):
            a=np.linspace(0,2*np.pi,60);P,_=wrap(G,L,q+.012*np.sin(a+1),a,'shin_'+s,lift=1.3);G.tube(P,2.6,HEMP,'shin_'+s,m=8,name='tie',lw=.6,cap=False)
    G.sdf(lambda p:smin(sd_ell(p,V(-2,312,0),np.stack([fwd(14.),UP,rgt(14.)]),(41,34,48)),sd_ell(p,V(-2,336,0),np.eye(3),(36,24,43)),10),V(-60,270,-62),V(56,366,62),2.2,TWOOL,'seat',name='seat',lw=1.)
def waist(G):
    lb=lambda p:np.minimum(TR.sd(p)-13,THIGHS(p)-9);sash(G,TR,364,326,'pelvis',mat=VIOLET,off=9.,knot=1.15,body=lb,folds=4,tails=((112,24,0.),(84,21,.8)),wind=(.03,0,.03),fringe=8)
def runes(G):
    """a trial of the ink: a band with ticks round the near forearm, a six-spoked ward on the breast"""
    E,W=J['forearm_n'],J['hand_n'];T=nrm(W-E);L=np.linalg.norm(W-E);o=perp(V(0,0,1),T);u=np.cross(T,o);p=[q for q in G.B.P if q['name']=='arm' and q['W'][:,BONES.index('forearm_n')].mean()>.5][0]
    def band(t0,w,n):
        def fn(q): x=(q-E)@T;a=np.arctan2((q-E)@u,(q-E)@o);y=x-t0*L-1.2*np.sin(a*2+1);b=np.minimum(np.abs(y-w)-1.15,np.abs(y+w)-.9);k=((a/(2*np.pi)*n)%1-.5)*2*np.pi*16/n;t=np.maximum(np.abs(k+y*.25)-.9,np.abs(y)-w);return np.minimum(b,t)
        return fn
    inlay(G,p,band(.52,6.5,11),INKS['water'],sub=2);inlay(G,p,band(.74,4.,15),INKS['fire'],sub=2)
    q=G.BREAST;n=len(q['V'])//2;a0,h0=.22,488.;c=TR.pt(np.array(a0),np.array(h0),6.);ax=TR.ax(np.array(a0),np.array(h0))
    def ward(p):
        d=(p-c)@ax.T;x,y=d[:,0]*1.02,d[:,1];r=np.hypot(x,y);a=np.arctan2(y,x)+.12;k=np.angle(np.exp(1j*6*a))/6;s=np.maximum(np.abs(r*np.sin(k))-1.1,np.maximum(5.-r,r-29.));g=np.minimum(np.abs(r-20.)-1.2,s);k2=np.angle(np.exp(1j*6*(a+np.pi/6)))/6;g=np.minimum(g,np.hypot(r*np.cos(k2)-26.,r*np.sin(k2))-1.9)
        line=np.maximum(np.abs(x-.6*np.sin(y*.2))-1.2,np.maximum(y+30,-y-78));return np.maximum(np.minimum(g,line),40-(p-TR.c(p[:,1]))@f_c-0*r+(-30))
    inlay(G,q,ward,INKS['fire'],sub=2)
def make(name='catalyst'):
    J.update({k:v.copy() for k,v in J0.items()});G=Fig(BONES,31);T=time.time()
    legs(G);trunk(G);waist(G);arms(G);head(G);hands(G);runes(G)
    M=G.B.pack();M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()};M['PIV']={'sign':G.PALM+UP*32};M['BOX']=(-150,300,-20,660);print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
RIGS={'catalyst':dict(key='elementalist__catalyst',courses=True,seams=True,hair=0.,tidy=220.,mend='breeches',feather=6.,whole=('06_pelvis','00_upperarm_f','14_forearm_f','19_forearm_n'),rigbone=dict(cap='torso',neck='head',seat='pelvis'),group=dict(cap='body',skirt='body',neck='body',seat='body'),free={'far leg':1.,'near leg':1.},
  order=[('06_pelvis','seat'),('00_upperarm_f','upperarm_f'),('02_foot_f','foot_f'),('04_thigh_f','thigh_f'),('05_shin_f','shin_f'),('03_foot_n','foot_n'),('07_thigh_n','thigh_n'),('08_shin_n','shin_n'),('09_neck','neck'),('11_torso','torso'),('10_pelvis','pelvis'),('13_head','head'),('14_forearm_f','forearm_f'),('15_hand_f','hand_f'),('16_upperarm_n','upperarm_n'),('18_torso','cap'),('19_forearm_n','forearm_n'),('21_hand_n','hand_n')])}
if __name__=='__main__': run(make,sys.argv)
