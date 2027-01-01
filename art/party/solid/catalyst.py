"""The Catalyst: the Elementalist who has written the courses into himself. python3 catalyst.py catalyst [px]     (OUT=<dir> in the same command)

BRIEF. Lessons that matter here: 5 and 22 (bare arms: one limb, one outline, bones in the flesh), 23 (near hand right, thumb to us; far hand left, thumb away), 2 (arm on the body, not in it), 4 of section 1
(sash ends, wrap ends, jerkin's edges end somewhere), 7 and 8 (runes made by hand over years: no even pattern, no eye, letter or face).
New: ink IN the skin (people.inlay, sewn, Skin, rune_band, rune_sign: a cut-out of the skin's own mesh), a bare breast and shoulder in an open sleeveless jerkin, two open hands.
Stance: he opens himself to it: upright, breast out, weight on the back leg, both hands out and open, the far one lower and further forward, palm up.
Will be named first: runes that look like stickers or bracelets.

Who: thirty-five, strong, head shaved, nose broken once. Every course he mastered he cut into himself, the first ones faded. Sleeveless jerkin of sheepskin, wool side in, seen at its edges; a faded violet sash, in it the brush
and the knife he does it with, under it a small horn of ink on a cord; wool breeches with a patched knee; footwraps to the knee; low shoes.
Sizes (1 unit = 1/325 m, an eighth over real): horn 0.15 m along its curve, brush 0.26, knife 0.24 with its grip; shoe 0.36.
What was wrong in the drawing: hunched, thin arms, tattoos like coloured bracelets, light in the face."""
import sys,time
from people import *
from studio import run
COPPER,VERDI,FLEECE,VIOLET,TWOOL=45,46,47,59,41
BONES=['root','pelvis','seat','torso','neck','head','upperarm_f','forearm_f','hand_f','upperarm_n','forearm_n','hand_n','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n','skirt','tail_a','tail_a2','tail_a3','tail_b','tail_b2','horn']
SKN=TAN
# old pivots: head 31,528; near arm -13,498 64,424 122,504; far 50,492 102,392 183,416; legs near -23,304 -49,160 -56,36, far 24,304 84,168 86,38
J0=dict(pelvis=V(-4,304,0),torso=V(-3,340,0),head=V(30,532,2),skirt=V(-3,347,0),
 upperarm_n=V(-18,497,46),forearm_n=V(64,421,92),hand_n=V(116,496,80),upperarm_f=V(55,493,-42),forearm_f=V(102,392,-60),hand_f=V(182,418,-32),
 thigh_n=V(-24,304,26),shin_n=V(-32,166,44),foot_n=V(-52,40,34),thigh_f=V(18,304,-24),shin_f=V(72,174,-26),foot_f=V(68,41,-34))   # weight on the back leg, its knee a little bent; the front foot stands light and flat close before it
J={k:v.copy() for k,v in J0.items()}
CH=40.
TR=Trunk([286,304,322,342,366,400,440,475,500,516,530,542],[47,48,48,45,46,54,64,69,66,54,38,28],[38,39,38,36,37,44,51,55,48,37,29,24],x=[0,0,0,0,2,8,14,18,19,20,24,28],z=0,yaw=[14,14,15,18,22,30,37,CH,CH,CH,CH,CH],ex=2.2,Db=[41,42,40,35,36,43,52,54,47,36,29,24])
f_c,r_c=fwd(CH),rgt(CH)
OUTN=nrm(V(-.25,.2,1.))
def head(G):
    H=Head(G,V(50,584,10),yaw=30,pitch=5,sc=.96,skin=SKN,age=.22,frown=.62,open=.80,nose=.96,nose_w=1.30,hump=.25,crook=-1.9,jaw=1.17,chin=1.08,brow=1.42,cheek=1.05,hollow=.30,lips=1.12,mouth=-.15,neck=1.22);H.meshed(1.15,grp=9702,beard=.62,lw=.95,neck=TR.c(508.)+f_c*3,r=24.);neck_apart(G,H,lambda q:q[:,1]+.30*q[:,0]+38,J['head'],TR.c(508.)+f_c*3,24.,grp=9702);calm_face(H,40);H.eyes(look=(-6,0),iris=HGREY,itb=-.05);H.lines(brow=.7,eyes=.5);H.brows(HBLACK,w=1.15,lift=-.8);G.B.P[:]=[p for p in G.B.P if p['name'] not in ('brow','line') or H.loc(p['V'].mean(0))[2]>-1 or H.loc(p['V'].mean(0))[1]<-4];H.ears(ring=1);G.B.P[:]=[p for p in G.B.P if p['name']!='line' or H.loc(p['V'])[:,1].max()<4.5 or H.loc(p['V'].mean(0))[1]<-4];return H
def breast(a,h):
    """muscle under the skin: how far it stands off the trunk"""
    m=np.abs(a);pec=10.*np.exp(-((m-.60)/.44)**2-((h-476)/25)**2)-2.8*np.exp(-((h-(447-6*np.cos(m*2)))/5.)**2)*np.exp(-((m-.6)/.5)**2);mid=-3.*np.exp(-(a/.085)**2)*ss(380,400,h)*ss(512,494,h)
    ab=2.2*np.exp(-((m-.24)/.17)**2)*ss(446,430,h)*(1+.5*np.sin((h-352)*2*np.pi/29));rib=.9*np.sin(h*.36+m*3)*np.exp(-((m-.95)/.35)**2-((h-425)/20)**2);nav=-3.*np.exp(-(a/.06)**2-((h-378)/4.)**2);col=2.8*np.exp(-((h-(506+9*m))/4.)**2)*ss(.10,.25,m)*ss(1.3,.9,m)
    return 1.+pec+mid+ab+rib+nav+col
E0=lambda h:np.interp(h,[340,372,410,460,505,535],[.50,.54,.60,.70,.80,1.0]);E1=lambda h:np.interp(h,[340,372,410,460,505,535],[.66,.70,.74,.78,.86,1.02])
def jk(a,h,o=0.):
    e=np.angle(np.exp(1j*a));m=np.abs(e);return TR.pt(a,h,8.6+o-5.4*np.where(e<0,ss(.75,.12,m-E1(h)),ss(.30,.05,m-E0(h)))+1.7*np.sin(h*.10+2.2*np.sin(a*2))*ss(440,380,h)*(.6+.4*np.sin(a*3))+np.maximum(breast(np.angle(np.exp(1j*a)),h),0)*np.exp(-(m/1.6)**4)*1.05)
def trunk(G):
    G.sheet(lambda U,V_:(lambda a,h:TR.pt(a,h,breast(a,h)))((U*2-1)*1.9,540-196*V_),200,150,1.,SKN,'torso',out=TR.out,name='breast',uvs=(190,196),wr=.10,lw=.95,grp=9702,rnd=.5,tint=.04);G.BREAST=G.B.P[-1]
    # the jerkin: sheepskin, wool side in, open in front, its foot under the sash; no sleeves: the hide is cut away round the shoulder and the wool looks out all along the cut
    top=lambda a:533.
    def fn(U,V_): h=532+(346-532)*V_;a=E0(h)+(2*np.pi-E0(h)-E1(h))*U;return jk(a,h)
    nu,nv=170,80;w_=np.zeros((nv,nu));w_[:,:3]=.6;w_[:,-3:]=.6;w_+=.30*np.exp(-((np.linspace(532,346,nv)[:,None]-372)/14)**2);X,_=G.sheet(fn,nu,nv,3.,BOOTL,'torso',out=TR.out,name='jerkin',uvs=(330,186),lw=1.15,tb=-.10,wr=np.r_[w_.ravel(),w_.ravel()]);jp=G.B.P[-1];G.JK=X
    full=G.B.P[-1]['F'];hug_=G.B.P[-1]['V']
    for s,sg in (('n',1),('f',-1)):
        S=J['upperarm_'+s];ax=r_c*sg;t=np.linspace(0,2*np.pi,72,endpoint=False);a_,b_,u_=(36.,37.,35.) if s=='n' else (31.,42.,27.);c=S-UP*2+np.outer(np.cos(t)*a_,f_c)+np.outer(np.where(np.sin(t)>0,np.sin(t)*u_,np.sin(t)*b_),UP);jf=jp['F'];jp['F']=full;R=hug(G,('torso',),c-ax*45,np.repeat(ax[None],72,0),only=('jerkin',),reach=130.);jp['F']=jf
        R=taut(np.where(np.isnan(R),np.nanmin(R),R),2,True,2);P=c-ax*45+ax*(R-1.)[:,None];o_=nrm(S-UP*2-c);up=nrm(ax-o_*.35);q=nrm(P-S);R2=np.nan_to_num(hug(G,('upperarm_'+s,),S,q,90.),nan=0.)*(s=='f');l_=np.linalg.norm(P-S,axis=1);P=P+q*np.clip(taut(np.maximum(R2+4.5-l_,0),2),0,16)[:,None]
        q=jp['V'][jp['F']].mean(1)-S;x,y,z=q@f_c,q[:,1]+2,q@ax;m=(np.hypot(x/(a_+4),np.where(y>0,y/u_,y/b_))<1)&(z>-40)&(z<70);jp['F']=jp['F'][~m];kw=dict(r=4.6,tb=-.07)
        if s=='n': w=nrm(perp(J['forearm_n']-S,r_c));P=P-ax*(13.*ss(.25,.75,nrm(P-S)@w))[:,None]   # under the arm the wool lies back against his ribs
        if s=='n': fleece(G,P,'torso',up=up,out=o_,seed=3,closed=True,**kw);shoulder_in(G,S,31.,'torso',SKN,9700+BONES.index('hand_n')%2,arm=[p for p in G.B.P if p['name']=='arm' and p['W'][:,BONES.index('upperarm_n')].mean()>.5],way=(J['forearm_n']-S)*V(1,1,0),inner=4.)
        if s=='n': # what one sees of his chest between the shoulder and the edge of the hide is the hide's inside: as skin it was a pink notch under the raised arm and a scrap behind it when the arm goes back
            p=G.BREAST;c_=p['V'][p['F']].mean(1)-S;m=(np.hypot(c_[:,0],np.where(c_[:,1]>0,c_[:,1],c_[:,1]*.80))<37.5)&(c_[:,2]>-20);u,iv=np.unique(p['F'][m].ravel(),return_inverse=True);jp['grp']=9790
            G.B.P.append(dict(p,F=iv.reshape(-1,3),name='lining',mat=BOOTL,grp=9790,**{q_:p[q_][u] for q_ in ('V','N','uv','W')},tb=p['tb'][u]*0-.20,wr=p['wr'][u]*0,plain=-1.));p['F']=p['F'][~m]
    for j,c in enumerate((X[2:-2,0],X[2:-2,-1],X[0])): sd_=nrm((X[2:-2,0]-X[2:-2,6]) if j==0 else (X[2:-2,-1]-X[2:-2,-7])) if j<2 else np.broadcast_to(UP,c.shape);fleece(G,c,'torso',r=4.8 if j<2 else 4.2,up=TR.out(c)*V(1,.2,1),out=sd_,seed=11+j)
    # seams: down the side, a yoke across the back; two horn toggles on the near edge, their loops torn off the other
    def seam(a,h):
        P=np.array([jk(np.array(x),np.array(y),1.) for x,y in zip(a,h)]);G.tube(P,1.1,BOOTL,'torso',m=6,lw=.5,name='seam',tb=-.16,wr=.4);o=nrm(TR.out(P));s=nrm(np.cross(np.gradient(P,axis=0),o))
        for sg in (1,-1):
            for i in range(0,len(P)-1,2): G.tube(P[[i,i+1]]+s[[i,i+1]]*sg*2.8+o[[i,i+1]]*.4,.6,HEMP,'torso',m=5,lw=.12,name='stitch',tb=-.10,tint=0)
    h=np.linspace(446,366,44);seam(np.linspace(1.72,1.60,44),h);h=np.linspace(478,474,40);seam(np.linspace(2.05,3.2,40),h)
    for h in (398.,424.): a=float(E0(np.array(h)))+.17;p=jk(np.array(a),np.array(h),4.);A=TR.ax(np.array(a),np.array(h));x=A[0]*.92+A[1]*.3;G.tube(np.array([p-x*8.5,p-x*4,p+x*4,p+x*8.5]),[1.5,2.7,2.6,1.4],OAK,'torso',m=10,name='toggle',lw=.75,tb=.05);G.tube(spline(np.array([p+A[2]*-3+A[1]*3,p+A[2]*3.2+A[1]*1.5,p+A[2]*2.6-A[1]*3,p+A[2]*.5-A[1]*13]),14),1.2,HEMP,'torso',m=6,name='loose end',lw=.45)
    a=np.array([1.30,1.62,1.60,1.27]);hh=np.array([440,443,411,408.]) # a patch, sewn on with cord
    def pf(U,V_): x=(a[0]*(1-U)+a[1]*U)*(1-V_)+(a[3]*(1-U)+a[2]*U)*V_;y=(hh[0]*(1-U)+hh[1]*U)*(1-V_)+(hh[3]*(1-U)+hh[2]*U)*V_;return jk(x,y+1.2*np.sin(U*8),2.2)
    Y,N=G.sheet(pf,20,20,1.6,DLEATH,'torso',out=TR.out,name='patch',lw=.9,tb=.10,uvs=(30,30),wr=.3)
    for i,k,di,dk in [(i,0,0,1) for i in range(1,19,3)]+[(i,19,0,-1) for i in range(2,19,3)]+[(0,i,1,0) for i in range(2,19,4)]+[(19,i,-1,0) for i in range(1,19,4)]: q=Y[k+2*dk,i+2*di];n=N[k,i];o=nrm(Y[k,i]-q);G.tube(np.array([q+n,Y[k,i]+n*1.3,Y[k,i]+o*3.4-n*.6]),.8,HEMP,'torso',m=5,lw=.2,name='stitch',tint=0,tb=-.05)
    for a_,h_,r_,k in ((1.9,440,20,.4),(1.35,360,22,.5),(2.4,500,18,.35)): G.stain(jk(np.array(a_),np.array(float(h_))),r_,.8,k,1)
def arms(G):
    for s,k,kf,out in (('n',.98,1.10,V(0,0,1)),('f',.98,1.08,V(0,0,-1))): whole_arm(G,J['upperarm_'+s],J['forearm_'+s],J['hand_'+s],s,mat=SKN,k=k,kf=kf,out=out,h=1.4,elbow=16.8,wrist=.80 if s=='n' else .9,nub=7.4);end_within(G,J['forearm_'+s],J['hand_'+s],'forearm_'+s,9700+BONES.index('hand_'+s)%2,k=.10);crook_in(G,J['upperarm_'+s],J['forearm_'+s],J['hand_'+s],'forearm_'+s,9700+BONES.index('hand_'+s)%2,15.5)
    G.sj=getattr(G,'sj',[])+[(J['forearm_'+s],38.,9700+BONES.index('hand_'+s)%2) for s in 'nf']+[(J['hand_'+s],20.,9700+BONES.index('hand_'+s)%2) for s in 'nf']
def under_wrist(G):
    """the forearm goes on a little under the hand, so that its faded end is never at the wrist's own edge"""
    for s in 'nf':
        E,W=J['forearm_'+s],J['hand_'+s];m=nrm(V(.93,.34,-.16) if s=='n' else V(.95,.16,.20));a=lerp(E,W,.90);b=W+m*5;G.sdf(lambda p:smin(sd_cap(p,a,W,8.8,8.4),sd_cap(p,W,b,8.4,7.5),4),np.minimum(a,b)-16,np.maximum(a,b)+16,1.3,SKN,'forearm_'+s,name='arm',lw=1.,tint=.04,rnd=.5,grp=9700+BONES.index('hand_'+s)%2,wr=.10)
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
    for i in sorted(fade,reverse=True): r=q[i];c=r['V'].mean(0);G.B.P.remove(r)
    for p in G.B.P[n:k]:
        if p['name']=='nail': p['tb']=p['tb']-.22
def eased(p,c,r0,r1,n=60):
    """the hollow between two sinews in a palm eased away about c: seen from the side it drew a dotted line"""
    from scipy.sparse import coo_matrix,diags
    F=p['F'];k=len(p['V']);i=F[:,[0,1,2]].ravel();j=F[:,[1,2,0]].ravel();A=coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),(k,k)).tocsr();A=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;w=ss(r1,r0,np.linalg.norm((p['V']-c)*V(1,1,.5),axis=1))[:,None];X,N=p['V'].copy(),p['N'].copy()
    for _ in range(n): X=X+(A@X-X)*w*.6;N=N+(A@N-N)*w*.6
    p['V'],p['N']=X,nrm(N)
def one_skin(G,n,bone):
    """fingers and palm of one group: between them only what lies apart in depth has a line; else a hard line ran straight across the finger roots like a glove's seam"""
    for p in G.B.P[n:]:
        if p['name']=='finger': p['grp']=9700+BONES.index(bone)%2
def hands(G):
    n=len(G.B.P);W=J['hand_n'];FL=((16,26,18),(20,30,20),(24,32,22),(28,34,24));H=hand(G,W,nrm(V(.93,.34,-.16)),V(.12,-1,-.10),1,'hand_n',sc=1.06,mat=SKN,flex=FL,spread=(9,2,-5,-13),thumb=((46,14),14,16));one_skin(G,n,'hand_n');stained(G,H,n,('fire','frost','lightning','water','toxin'),(8.,3.6,7.,5.,8.),2)
    G.PALM=H['P'](0,30,-10);G.HN=H
    n=len(G.B.P);W=J['hand_f'];H=hand(G,W,nrm(V(.95,.16,.20)),V(.05,-1,-.72),-1,'hand_f',sc=1.06,mat=SKN,flex=((8,14,10),(16,22,14),(22,28,18),(12,20,14)),spread=(15,4,-6,-20),thumb=((50,22),16,20));one_skin(G,n,'hand_f');stained(G,H,n,('frost','water','toxin','void','fire'),(7.5,5.,8.,6.5,6.),3);m=nrm(V(.95,.16,.20));G.B.P[n:]=[p for p in G.B.P[n:] if p['name']!='crease' or (p['V'].mean(0)-W)@m>52];eased([p for p in G.B.P[n:] if p['name']=='palm'][0],V(203,427,-10),9.,16.);G.HF=H
THR=[27,35,36,32,29,26,23]
def THIGHS(p):
    d=1e9
    for s,z in (('n',-5),('f',5)):
        h,k=J['thigh_'+s]+V(0,10,z),J['shin_'+s]
        for i in range(3): d=np.minimum(d,sd_cap(p,lerp(h,k,i*.25),lerp(h,k,(i+1)*.25),THR[i]*1.08,THR[i+1]*1.08))
    return d
def legs(G):
    for s,yaw,sd,ti in (('n',36,1,0.),('f',2,-1,.03)):
        H,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=nrm(A-K);out=V(0,0,1.)*sd;end=K+d*34;P0=H+V(2 if s=='n' else -3,24,-sd*7);kn=float(np.linalg.norm(P0-K));kn/=kn+34;b='thigh_'+s
        X,C=sleeve(G,[P0,K,end],THR,(b,'shin_'+s),(kn,),TWOOL,ease=1.05,slack=1.08,seed=7+sd,nu=64,nv=76,tb=ti,name='breeches',folds=1.6,g=.4,steps=60,wear=.10,knee=1.06,elbow=K,joint=1.,ends=(.80,1.),tuck=(K+d*22,d,25.),grp=9841+(s=='n'),
          made=(('bend',kn-.01,V(-1,-.2,.35),2.6,4),('ring',kn-.16,kn,2.0,3),('pull',.06,.60,V(-.75,0,.65),3.6,.6),('pull',.10,.70,V(.1,0,1),3.2,.4),('pull',.30,.80,V(.8,0,.6),3.,-.3)))
        if s=='n': on_tube(G,X,C,(np.argmax(nrm(X[52]-C[52])@nrm(V(.45,0,1)))/64.)%1,.70,.075,.075,HEMP,b,seed=4,tb=-.12)
        r=[24.,26.,23.5,18.,15.,14.];sleeve(G,[K+d*14,lerp(K,A,.55),A+UP*2],r,('shin_'+s,),(),RAW,ease=1.02,slack=1.01,nu=48,nv=40,seed=2,name='wrap',tb=ti-.05,folds=.3,steps=20,grp=9900+(s=='n'));k_=len(G.B.P);X,C,P=boot(G,K,A,yaw,s,out,h0=.60,r=(18.5,17.5,16.5,15.5,15.5),mat=DLEATH,tb=ti-.02,cuff=0,fasten=None,strap_=False,stump=45.,heel=False,wear=.7,seed=4+sd,seams=False,foot=.98);ankle_round(G,K,A,s)
        for p in G.B.P[k_:]:
            if p['name'] in ('hem','stitch') and p['W'][:,BONES.index('shin_'+s)].mean()>.5: p['F']=p['F'][:0]   # the shaft is cloth here, it has no sewn mouth
        low_shoe(G,s,P,k_,tb=ti-.06,band=False);G.sj=getattr(G,'sj',[])+[(A,24.,9900+BONES.index('foot_'+s)%2)]
        L=Limb(K,A,V(1,0,.2),V(0,0,1.),[25,26,20,16],[25,26,20,16]);spiral(G,L,.075,1.16,8,'shin_'+s,20.,mat=RAW,tilt=.06,cross=3,xtilt=-.07,seed=5+sd,tb=ti-.10,lift=.6,skip=('knot','tail','breeches','breeches joint','hem','stitch'))
        tape_tie(G,L,.092,'shin_'+s,at=1.25 if s=='n' else 1.0,seed=3+sd,ends=(21.,13.) if s=='n' else (14.,20.))
        for p in G.B.P: # the wrap's foot ends a little narrower than the stocking in the shoe: in a deep bend its rear corner stood out of the heel
            if p['W'][:,BONES.index('shin_'+s)].mean()>.5: q=p['V']-A;t_=q@nrm(K-A);p['V']=A+q-(q-np.outer(t_,nrm(K-A)))*(.13*ss(20.,3.,t_))[:,None]
        f=fwd(yaw)
        for x,r_,k in ((-18,24,.6),(22,30,.6),(66,26,.65)): G.stain(A*V(1,0,1)+f*x+UP*2,r_,.3,k,1)
        for t_,x,r_ in ((.52,14,7),(.66,-10,9),(.78,8,11),(.86,-6,12)): G.stain(lerp(K,A,t_)+V(x,0,18*sd),r_,.6,.5,1)
    G.sdf(lambda p:smin(sd_ell(p,V(-2,314,0),np.stack([fwd(14.),UP,rgt(14.)]),(37,32,44)),sd_ell(p,V(-2,336,0),np.eye(3),(34,24,41)),10),V(-60,270,-62),V(56,366,62),2.2,TWOOL,'seat',name='seat',lw=1.)
def tails(G,c,lb):
    """the sash's two ends. Each is a chain of three pieces that end in rounds about one joint (strip): no line between them and no corner when they swing"""
    from scipy.spatial import cKDTree
    A=TR.ax(np.array(1.02),np.array(348.));before=None;r=np.random.default_rng(4)
    for q,l,w,ph0,sg,cut,sl in (('tail_b',86,21,.8,-1,.40,2.2),('tail_a',114,24,0.,1,.52,-2.6)):
        on=lb if before is None else (lambda p,t_=before:np.minimum(lb(p),t_.query(p)[0]-4.2));nu,nv=11,46;u=np.linspace(-1,1,nu);v=np.linspace(0,1,nv);o=c-A[1]*8+A[2]*2.5+A[0]*sg*3.
        X=np.stack([o+np.outer(u*w*.5*np.interp(t,[0,.12,.4,1],[.40,.62,1.,1.08]),A[0])-UP*l*t+A[0]*sg*t*l*.10+A[2]*(3*np.sin(t*2.)+(0 if before is None else 9*ss(0,.16,t))) for t in v]);X=pleat(X,A[2],2,3.2,.9,seed=4+(sg<0));pin=np.zeros((nv,nu),bool);pin[:2]=1
        X=drape(X,pin,on,lift=2.5,wind=(.03,0,.03),steps=90,g=.35,seed=4+(sg<0),bend=.2);n=A[2]
        B_=(q,q+'2') if q=='tail_b' else (q,q+'2',q+'3');strip(G,X,B_,lambda Y,b_,g_:cloth(G,Y,1.6,VIOLET,b_,n,up=1,name='tail',lw=1.05,tb=.02,grp=g_,rnd=.5),grp=9870+2*(sg>0))
        for b_ in B_: G.PIV[b_]=G.loose[b_][0]
        f=smoothgrid(X,26,2)(np.linspace(0,1,15)[None],np.ones((1,15)))[0]
        for p in f: G.tube(np.array([p+UP*2,p-UP*4+r.normal(size=3)*.8,p-UP*8*(.8+.4*r.random())+r.normal(size=3)*1.2]),[1.1,1.2,.5],VIOLET,B_[-1],m=6,lw=.4,name='fringe',tb=.12)
        g=smoothgrid(X,34,150)(*np.meshgrid(np.linspace(0,1,34),np.linspace(0,1,150),indexing='xy')).reshape(-1,3);before=cKDTree(np.vstack([g]+[X[-1][:,None].repeat(8,1).reshape(-1,3)-UP*np.tile(np.linspace(0,11,8),nu)[:,None]]))
def waist(G):
    lb=lambda p:np.minimum(TR.sd(p)-13,THIGHS(p)-9);k=len(G.B.P);c_=sash(G,TR,366,330,'pelvis',mat=VIOLET,off=11.5,knot=1.02,body=lb,folds=4,tails=(),wind=(.03,0,.03),tb=.02,seed=4,along=True);tails(G,c_,lb)
    kn=[p for p in G.B.P[k:] if p['name']=='knot'][-1];y=kn['V'][:,1];w_=ss(y.max()-7,y.max()-1,y)[:,None];kn['V']=kn['V']+(kn['V'][y>y.max()-3].mean(0)-kn['V'])*w_*.92*V(1,.5,1)-TR.ax(np.array(1.02),np.array(348.))[2]*5*w_   # the turn's upper end goes in behind the knot
    for p in G.B.P[k:]: # washed out: sun, sweat and ink have been at it for years
        p['wr']=p['wr']+.55
        if p['name']=='tail' and p['W'][:,[BONES.index('tail_a3'),BONES.index('tail_b2')]].sum(1).mean()>.5: y=p['V'][:,1];p['wr']=p['wr']-.95*ss(y.min()+34,y.min(),y)
    # through the sash: the brush he draws with and the knife that sets the ink; the sash holds both, their middles are behind it
    def stick(a,lean,up_,dn): p=TR.pt(np.array(a),np.array(348.),11.);A=TR.ax(np.array(a),np.array(348.));o=nrm(A[2]*V(1,0,1));d=nrm(UP+A[0]*lean);return (lambda t,x=0.,z=0.:p+d*t+np.cross(o,d)*x+o*(z-6.+(5.5 if t>0 else 2.5)*min(abs(t)/18.,1.35)**2)),d,o
    f,d,o=stick(1.26,-.16,0,0);G.tube(np.array([f(t) for t in (-20,-10,0,10,20,34,46,52)]),[2.6,2.8,3.,3.1,3.2,3.,2.6,2.8],OAK,'pelvis',m=12,name='brush',lw=.8,tb=.05);G.tube(np.array([f(t) for t in (50,53,62)]),[3.3,3.6,3.6],COPPER,'pelvis',m=14,name='ferrule',lw=.7);G.tube(np.array([f(t) for t in (61,68,76,85)]),[3.8,5.2,4.2,.4],HBLACK,'pelvis',m=14,name='bristle',lw=.7,tb=.05)
    f,d,o=stick(1.50,.10,0,0);G.tube(np.array([f(t) for t in (14,24,34,48,53)]),[3.2,3.8,3.4,4.3,3.],BONE,'pelvis',rb=2.8,up=o,m=14,name='grip',lw=.85,tb=-.14)
    for t in (24,29,34): G.ring(f(t),d,3.7,3.2,.7,INKS['void'],'pelvis',n=20,m=6,name='ring',lw=.3)
    G.tube(np.array([f(t) for t in (16,19)]),4.3,BRASS,'pelvis',rb=3.4,up=o,m=14,name='ferrule',lw=.7,tb=-.1)
    # the horn of ink: cord round the sash, from one rim ring and the other; a wooden plug
    A=TR.ax(np.array(1.98),np.array(330.));o=nrm(A[2]*V(1,0,1));e=np.cross(UP,o);c=TR.pt(np.array(1.98),np.array(300.),0.)*V(1,0,1)+UP*300;r=np.nanmax(hug(G,('pelvis','seat','thigh_n'),c+UP*np.linspace(-26,16,8)[:,None]-o*30,np.repeat(o[None],8,0),skip=('fringe',)))-30;c=c+o*(r+9.)
    t=np.linspace(0,1,26);P=spline(np.array([c+UP*13-e*17,c+UP*2-e*11,c-UP*10+e*1,c-UP*13+e*16,c-UP*7+e*29]),26);G.tube(P,np.interp(t,[0,.3,.7,1],[9.2,7.6,4.6,1.6]),BONE,'horn',m=20,name='horn',lw=.95,tb=-.13)
    d=nrm(P[0]-P[1]);G.tube(np.array([P[0]-d*2,P[0]+d*2.5]),9.9,BRASS,'horn',m=24,name='rim',lw=.8,tb=-.14);G.tube(np.array([P[0]+d*2,P[0]+d*7]),[7.4,5.6],OAK,'horn',m=18,name='plug',lw=.7);G.ball(P[0]+d*9,(3.,3.,3.4),OAK,'horn',lw=.6,name='plug');G.ring(P[16],nrm(P[17]-P[15]),6.2,6.2,1.3,BRASS,'horn',n=22,m=7,name='rim',lw=.55,tb=-.14);G.ball(P[-1],(2.4,2.4,2.4),BRASS,'horn',lw=.5,name='rim')
    # both cords go up to one ring; a loop over the sash holds that, so it swings from one place
    b=c*V(1,0,1)+UP*341+e*3.;R=b+o*(np.nanmax(hug(G,('pelvis',),b+UP*np.linspace(-8,6,7)[:,None]-o*30,np.repeat(o[None],7,0),only=('sash','knot')))-30+2.6);G.ring(R,o,4.6,4.6,1.2,BRASS,'horn',n=22,m=7,name='rim',lw=.5,tb=-.14);G.PIV['horn']=R+UP*3
    for i in (1,16): a_=P[i]+UP*(9.9 if i==1 else 6.)+o*1.;rope(G,spline(np.array([P[i]-UP*2+o*(10. if i==1 else 6.4),a_+o*2,lerp(a_,R,.35)+o*2.2-UP*(5.5 if i==1 else 1.)+e*(1. if i==1 else 2.),lerp(a_,R,.75)+o*2.2-UP*(4. if i==1 else 0.),R-UP*3.6+o*1.4,R-UP*4.6-o*.6]),26),1.75,'horn',name='cord',lw=.4,strands=2)
    round_soft(G,b*V(1,0,1)+UP*350,o,[R+UP*3.2-o*1.4,R+UP*4.4+o*1.],2.6,'pelvis',lw=.65)
def frame2(A,B,out):
    """a limb in the picture: at(t units along from A, o units aside toward `out`), its length, its way and its side"""
    a,b=picture(A),picture(B);L=float(np.linalg.norm(b-a));u=(b-a)/L;n=np.array([-u[1],u[0]]);n=n if n@np.asarray(out,float)[:2]>0 else -n;return (lambda t,o:a+np.multiply.outer(np.asarray(t,float),u)+np.multiply.outer(np.asarray(o,float),n)),L,u,n
def run_(P,n=60): return spline(np.asarray(P,float),n)
def conduits(G,s,H,lines,seed):
    """the drawing on one arm: a line of its course from each stained fingertip back over the finger and the hand, through the band at the wrist, round the forearm and up over the front of the shoulder, where it goes under the jerkin to the ward. It is laid out in the
    picture, about the joints: at the elbow each line keeps its distance from the turning point on both halves, on the outside of the bend, in a bow about it on the lower piece; so it meets itself at every bend. lines: (course, finger (4 the thumb), how it goes on the hand, at the wrist, on the forearm, at the elbow; its way on the upper arm as (part of it, aside), .., bold, scars)"""
    S,E,W=(J[q+s] for q in ('upperarm_','forearm_','hand_'));bo=-(nrm(S-E)+nrm(W-E));fo,Lf,uf,nf=frame2(E,W,bo);up,Lu,uu,nu=frame2(E,S,bo);E2=picture(E);ii=BONES.index
    pc=lambda n,b:[p for p in G.B.P if p['name']==n and p['W'][:,ii(b)].mean()>.5];fore=Seen(pc('arm','forearm_'+s));uppr=Seen(pc('arm','upperarm_'+s));palm=Seen(pc('palm','hand_'+s));fing=pc('finger','hand_'+s)+pc('thumb','hand_'+s);ch=list(H['chains'])+[H['thumb']]
    ha,Lh,uh,nh=frame2(W,H['P'](0,36,0),bo)
    for q,(c,f,hand_,wr_,mid,el,ua,bold,scars) in enumerate(lines):
        k=dict(seed=seed+q*7,bold=bold);put=lambda S_,P_,**a:inked(G,S_,c,P_,.35+.12*q,**a)
        C=[picture(p) for p,_ in ch[f]];put(Seen([fing[f]]),run_(C[::-1],40),**dict(k,bold=bold*.55),amp=.5)   # finger, hand, forearm, upper arm: each piece's line begins on the one before it, and there it swings hardly at all: one line
        put(palm,run_([fo(Lf-7,wr_),fo(Lf-1,wr_)]+[ha(x,o) for x,o in hand_]+([C[0],C[1]] if len(hand_)<3 else []),60),**dict(k,bold=bold*.85,seed=seed+q*7+1),amp=.6,calm=((6.,13.,.97),))
        rho=2*abs(el)+6;ps=np.linspace(2/rho,15./rho,6);cc=E2+nf*(el-rho);tail=[cc+rho*(nf*np.cos(x)-uf*np.sin(x)) for x in ps] if el>1.5 else []
        P=run_([fo(Lf+9,wr_),fo(Lf+2,wr_)]+[fo(Lf*x,o) for x,o in mid]+[fo(Lf*.12,el),fo(0.,el)]+([fo(-8.,el)] if el<-1 else tail),90);l=float(np.linalg.norm(np.diff(P,axis=0),axis=1).sum());put(fore,P,scars=scars,calm=((9.,15.,.97),(l-(12. if tail else 0.),14.,.95)),**k)
        for w_,g_ in scars: # an old cut across the line, healed pale: there it is broken, nowhere else
            cl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];i_=int(np.clip(np.searchsorted(cl,w_*cl[-1]),3,len(P)-4));m=P[i_];t_=nrm(P[i_+3]-P[i_-3]);n_=nrm(np.array([-t_[1],t_[0]])+t_*.45);x=np.linspace(-1,1,20);brushed(G,fore,[(m+np.outer(x*6.5,n_)+np.outer(1.2*x**2,t_),1.3*(1-x**2)**.5+.15)],SKN,tb=.06,lift=.5,name='scar')
        bow=[E2+el*(nu*np.cos(x)-uu*np.sin(x)) for x in np.radians(np.linspace(112,8,9))] if el>1.5 else [up(-7.,el),up(0.,el)] if el<-1 else [E2]   # el below nought: on the inside of the bend both halves keep that distance, straight they are one line, bent they meet in the crook
        P=run_(bow+([up(0.,el)][:len(bow)-1] if el>-1 else [])+[up(Lu*x,o) for x,o in ua],90);put(uppr,P,calm=((12. if el>1.5 else 0.,16.,.95),),**k)
TBI=dict(fire=-.20,frost=-.42,lightning=-.44,water=-.26,toxin=-.26,void=-.36)
def inked(G,S_,c,P,lift=.35,**a):
    """one line of a course, as old ink: darker or paler by the year it was cut; lightning has a pale heart in its dark edge"""
    o=brushed(G,S_,course_line(c,P,**a),INKS[c],tb=TBI[c],lift=lift)
    for i,p in enumerate(o): x,y,z=p['V'].T;p['tb']=p['tb']+.09*np.sin(x*.11+y*.08+i+a.get('seed',0))*np.sin(y*.13-z*.09+i*2);p['wr']=p['wr']*0
    if c=='lightning': brushed(G,S_,course_line(c,P,**dict(a,bold=a.get('bold',1.)*.39)),69,tb=.18,lift=lift+.06,sub=2,name='heart')   # near white (Cole), and broad enough to be white at fight size
FLAME=[spline(np.array(q,float),16) for q in ([(-.50,-.50),(-.66,-.12),(-.42,.22),(-.52,.52)],[(-.04,-.62),(-.20,-.10),(.10,.30),(.0,.86)],[(.44,-.50),(.34,-.16),(.60,.12),(.46,.40)])]   # three licks side by side: the closed sign read as a letter B on his breast
def runes(G):
    """old ink in the skin, made over years by the man himself; every course has its own hand"""
    conduits(G,'n',G.HN,(('lightning',2,((10,-7),(22,-8)),-5.5,((.72,-7.5),(.45,-10),(.25,-9)),-8.,((.16,-9),(.34,-14),(.50,-34)),1.40,()),
                         ('fire',0,((12,2),(24,4)),0.,((.75,.5),(.5,1.),(.28,2.5)),4.5,((.22,5),(.46,-7),(.68,-34)),1.1,()),
                         ('water',3,((10,5.5),(22,8),(34,14)),5.,((.74,6.5),(.48,10.5),(.28,12.5)),12.5,((.25,13.5),(.52,7),(.76,-12),(.90,-36)),1.1,((.50,6.),))),3)
    conduits(G,'f',G.HF,(('frost',0,((10,-5),(22,-6)),-5.5,((.75,-9),(.5,-10),(.25,-6)),0.,((.2,-4),(.5,-8),(.95,-4)),1.15,()),
                         ('void',3,((14,6),(26,9)),6.,((.75,7.5),(.5,10.5),(.28,12.5)),12.5,((.25,13),(.55,12),(.95,10)),1.1,((.46,6.),)),
                         ('toxin',2,((12,0),(24,1)),0.,((.75,0),(.5,2),(.28,5)),6.,((.25,5),(.55,2),(.95,2)),1.15,())),40)
    # the ward on his breast: six spokes, a course in each, that meet in the middle; round them a broken ring; where a line comes in stands its sign
    pt=lambda a,h:TR.pt(np.asarray(a,float),np.asarray(h,float),breast(np.asarray(a,float),np.asarray(h,float)));a0,h0,R=.03,484.,20.;C_=picture(pt(a0,h0));S2=Seen([G.BREAST]);S_=S2;S2.at0=S2.at;S2.at=lambda xy:S2.at0(C_+np.asarray(xy)*np.array([.86,1.]))   # x to the picture's right; a little narrower than high, as his breast is turned
    pol=lambda r_,t:np.array([r_*np.cos(t),r_*np.sin(t)]);far_={120:(-40,40),180:(-46,8),240:(-36,-40),60:(40,40),0:(46,6),300:(36,-40)}
    for i,(c,d) in enumerate((('lightning',120),('fire',180),('water',240),('frost',60),('toxin',0),('void',300))):
        t=np.radians(d+5*np.sin(i*2.3));z=np.linspace(1.04,0.,24);w=1.2*np.sin(z*5+i)*z*(1-z)*4;m=pol(1.,t);n=np.array([-m[1],m[0]]);brushed(G,S_,[(np.outer(z*R,m)+np.outer(w,n),2.*(1+.18*np.sin(z*9+i*2))*np.interp(z,[0,.12,1],[.5,1,1]))],INKS[c],tb=TBI[c],lift=.40+.01*i)
        if c=='lightning': brushed(G,S_,[(np.outer(z*R,m)+np.outer(w,n),1.05*np.interp(z,[0,.12,1],[.5,1,1]))],69,tb=.18,lift=.47,name='heart',sub=2)
        e=np.array(far_[d],float);q=pol(R*1.03,t);inked(G,S_,c,run_([e,(e+q)/2+m[::-1]*2,q],30),.42+.02*i,seed=70+i,bold=1.0,amp=.7);b_=np.radians(d-30);brushed(G,S_,[(pol(R*1.72,b_)+np.asarray(l)*8.4,1.0) for l in (SIGNS[c] if c!='fire' else FLAME)],INKS[c],tb=TBI[c],lift=.42)
    for x0,x1 in ((-1.35,.62),(.74,2.60),(2.70,4.80)): x=np.linspace(x0,x1,60);brushed(G,S_,[(np.stack([R*np.cos(x),R*np.sin(x)],1)*(1+.03*np.sin(x*3+.5)+.012*np.sin(x*11))[:,None],2.6*(1+.12*np.sin(x*5))*np.clip(np.minimum(x-x0,x1-x)*12+.5,0,1))],INKS['void'],tb=-.44,lift=.38)
    inked(G,S_,'void',run_([(0,-R-24),(1.5,-62),(-.5,-84),(0,-104)],60),.36,seed=81,bold=.85,end=46.,scars=())
    # scalp: one dark band he shaves clean every week, whole from the nape round the brow, thinning out at both ends. The face stays bare: a star on the temple was a second eye, strokes on the band its lashes
    H=G.H;fc=[p for p in G.B.P if p['name']=='face'][0];w3=lambda P:H.C+(H.out(np.asarray(P,float),0.,H.face)*H.sc)@H.A;hb=lambda xy:w3(np.stack([-8+46*np.cos(xy[:,0]/40),27+8*np.cos(xy[:,0]/40)+xy[:,1],38*np.sin(xy[:,0]/40)],1));x=np.linspace(-98.,96.,260)
    brushed(G,(fc,hb),[(np.stack([x,1.8*np.sin(x*.05+1)+.8*np.sin(x*.13)],1),(2.3+.6*np.sin(x*.07)+.3*np.sin(x*.19))*np.clip(np.minimum(x+98,96-x)/34+.12,0,1)**.8)],INKS['void'],tb=-.32)
def make(name='catalyst'):
    J.update({k:v.copy() for k,v in J0.items()});G=Fig(BONES,31);G.PIV={};T=time.time()
    legs(G);arms(G);trunk(G);waist(G);G.H=head(G);hands(G)
    runes(G);under_wrist(G)
    for p in G.B.P:
        if p['mat'] in (SKN,*INKS.values()): p['plain']=1.
        if p['mat']==SKN: p['mat']=66;p['tb']=p['tb']-.10
        elif p['mat'] in DEEP and p['tb'].mean()<0: p['mat']=DEEP[p['mat']];p['tb']=np.clip(p['tb'],-.12,.12)-.06   # the ink is dark in itself (people.DEEP)
        elif p['mat'] in (RAW,FLEECE): p['mat']=67;p['plain']=-1.   # wraps and wool grey with wear: a pale nave lit them white
        elif p['name'] in ('breeches','breeches joint','seat'): p['plain']=-.5
    M=G.B.pack();shadeless(G,M);unshaded(M,('horn',)+TAILS);M['SOFT']=G.soft;M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()};limb_light(G,M,flat=True);round_light(G,M,J['upperarm_n'],(J['forearm_n']-J['upperarm_n'])*V(1,1,0),31.,9700+BONES.index('hand_n')%2);M['PIV']={'sign':G.PALM+UP*32,**G.PIV};M['BOX']=(-150,300,-20,660);print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
TAILS=('tail_b','tail_b2','tail_a','tail_a2','tail_a3')
RIGS={'catalyst':dict(unseen=dict(calm=True),key='elementalist__catalyst',courses=True,seams=True,hair=0.,tidy=220.,mend=('breeches','arm'),feather=4.,soft=dict(upperarm_n=0.,forearm_n=8.,upperarm_f=0.,forearm_f=8.),soft_at=[('upperarm_n','torso','upperarm_n',9.),('shin_n','foot_n','foot_n',5.),('shin_f','foot_f','foot_f',10.),('shin_n','thigh_n','shin_n',16.),('shin_f','thigh_f','shin_f',16.)],as_is=(('shin_n','thigh_n'),('shin_f','thigh_f')),plain=('neck','head'),one=('neck','head','torso'),crook=dict(forearm_n=4.,forearm_f=1.,upperarm_n=22.),spare={('upperarm_n','torso'):46.},floor={**{q:(('breeches','breeches joint'),(900.,899.),.66,.0) for q in ('shin_n','shin_f')},**{q:(('breeches','breeches joint'),(206.,182.),.66,.0) for q in ('thigh_n','thigh_f')},'torso':(('shoulder arm',),(900.,899.),.80,.0),'upperarm_n':(('arm','ink'),(900.,899.),.68,.0),'forearm_n':(('arm','ink'),(900.,899.),.55,.0),'forearm_f':(('arm','ink'),(900.,899.),.58,.0),'upperarm_f':(('arm','ink'),(900.,899.),.50,.0),'hand_n':(('palm','ink'),(900.,899.),.50,.0),'hand_f':(('palm','ink'),(900.,899.),.50,.0),'neck':(('neck',),(900.,899.),.65,.0),**{q:(('tail',),(900.,899.),.45,.05) for q in TAILS}},loose=dict(tail_a=('pelvis','cloth',dict(g=.75,max=20.)),tail_a2=('tail_a','cloth',dict(max=12.)),tail_a3=('tail_a2','cloth',dict(max=12.)),tail_b=('tail_a','stiff',dict(g=.3,max=4.)),tail_b2=('tail_a2','stiff',dict(g=.3,max=4.)),horn=('pelvis','chain',dict(max=24.))),whole=(*('10_'+q for q in TAILS),'10_horn','16_upperarm_n','06_pelvis','00_upperarm_f','14_forearm_f','19_forearm_n'),rigbone=dict(neck='head',seat='pelvis'),group=dict(skirt='body',neck='body',seat='body'),free={'far leg':1.,'near leg':1.,'far':.35,'arm':.75},moves={'near leg':(['near leg'],['thigh_n','shin_n']),'far leg':(['far leg'],['thigh_f','shin_f']),'far':(['far'],['upperarm_f','forearm_f'])},
  order=[('06_pelvis','seat'),('02_foot_f','foot_f'),('04_thigh_f','thigh_f'),('05_shin_f','shin_f'),('00_upperarm_f','upperarm_f'),('14_forearm_f','forearm_f'),('15_hand_f','hand_f'),('03_foot_n','foot_n'),('07_thigh_n','thigh_n'),('08_shin_n','shin_n'),('09_neck','neck'),('11_torso','torso'),*(('10_'+q,q) for q in TAILS),('10_pelvis','pelvis'),('10_horn','horn'),('13_head','head'),('16_upperarm_n','upperarm_n'),('19_forearm_n','forearm_n'),('21_hand_n','hand_n')])}
if __name__=='__main__': run(make,sys.argv)
