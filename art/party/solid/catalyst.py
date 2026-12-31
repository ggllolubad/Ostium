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
BONES=['root','pelvis','seat','torso','neck','head','upperarm_f','forearm_f','hand_f','upperarm_n','forearm_n','hand_n','cap','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n','skirt','tail_a','tail_a2','tail_b','tail_b2','horn']
SKN=FAIR
# old pivots: head 31,528; near arm -13,498 64,424 122,504; far 50,492 102,392 183,416; legs near -23,304 -49,160 -56,36, far 24,304 84,168 86,38
J0=dict(pelvis=V(-4,304,0),torso=V(-3,340,0),head=V(30,532,2),skirt=V(-3,347,0),
 upperarm_n=V(-18,497,46),forearm_n=V(64,421,92),hand_n=V(116,496,80),upperarm_f=V(55,493,-42),forearm_f=V(102,392,-60),hand_f=V(182,418,-32),
 thigh_n=V(-22,304,26),shin_n=V(-45,162,42),foot_n=V(-60,42,38),thigh_f=V(22,304,-24),shin_f=V(80,170,-30),foot_f=V(88,42,-36))
J={k:v.copy() for k,v in J0.items()}
CH=40.
TR=Trunk([286,304,322,342,366,400,440,475,500,516,530,542],[47,48,48,45,46,54,64,69,66,54,38,28],[38,39,38,36,37,44,51,55,48,37,29,24],x=[0,0,0,0,2,8,14,18,19,20,24,28],z=0,yaw=[14,14,15,18,22,30,37,CH,CH,CH,CH,CH],ex=2.2,Db=[41,42,40,35,36,43,52,54,47,36,29,24])
f_c,r_c=fwd(CH),rgt(CH)
OUTN=nrm(V(-.25,.2,1.))
def head(G):
    H=Head(G,V(50,584,10),yaw=30,pitch=5,sc=.96,skin=SKN,age=.22,frown=.62,open=.80,nose=.96,nose_w=1.30,hump=.25,crook=-1.9,jaw=1.17,chin=1.08,brow=1.42,cheek=1.05,hollow=.30,lips=1.12,mouth=-.15,neck=1.22);H.meshed(1.15,grp=9702,beard=.62,lw=.95,neck=TR.c(508.)+f_c*3,r=24.);neck_apart(G,H,lambda q:q[:,1]+.30*q[:,0]+38,J['head'],grp=9702);H.eyes(look=(-6,0),iris=HGREY,itb=-.05);H.lines(brow=.7,eyes=.5);H.brows(HBLACK,w=1.15,lift=-.8);H.ears(ring=1);return H
def breast(a,h):
    """muscle under the skin: how far it stands off the trunk"""
    m=np.abs(a);pec=10.*np.exp(-((m-.60)/.44)**2-((h-476)/25)**2)-2.8*np.exp(-((h-(447-6*np.cos(m*2)))/5.)**2)*np.exp(-((m-.6)/.5)**2);mid=-3.*np.exp(-(a/.085)**2)*ss(380,400,h)*ss(512,494,h)
    ab=2.2*np.exp(-((m-.24)/.17)**2)*ss(446,430,h)*(1+.5*np.sin((h-352)*2*np.pi/29));rib=.9*np.sin(h*.36+m*3)*np.exp(-((m-.95)/.35)**2-((h-425)/20)**2);nav=-3.*np.exp(-(a/.06)**2-((h-378)/4.)**2);col=2.8*np.exp(-((h-(506+9*m))/4.)**2)*ss(.10,.25,m)*ss(1.3,.9,m)
    return 1.+pec+mid+ab+rib+nav+col
E0=lambda h:np.interp(h,[340,372,410,460,505,535],[.50,.54,.60,.70,.80,1.0]);E1=lambda h:np.interp(h,[340,372,410,460,505,535],[.32,.40,.50,.62,.78,1.0])
def jk(a,h,o=0.):
    m=np.abs(np.angle(np.exp(1j*a)));return TR.pt(a,h,8.6+o+1.7*np.sin(h*.10+2.2*np.sin(a*2))*ss(440,380,h)*(.6+.4*np.sin(a*3))+np.maximum(breast(np.angle(np.exp(1j*a)),h),0)*np.exp(-(m/1.6)**4)*1.05)
def trunk(G):
    G.sheet(lambda U,V_:(lambda a,h:TR.pt(a,h,breast(a,h)))((U*2-1)*1.9,540-196*V_),200,150,1.,SKN,'torso',out=TR.out,name='breast',uvs=(190,196),wr=.10,lw=.95,grp=9702,rnd=.5,tint=.04);G.BREAST=G.B.P[-1]
    # the jerkin: sheepskin, wool side in, open in front, its foot under the sash; no sleeves: the hide is cut away round the shoulder and the wool looks out all along the cut
    top=lambda a:533.
    def fn(U,V_): h=532+(346-532)*V_;a=E0(h)+(2*np.pi-E0(h)-E1(h))*U;return jk(a,h)
    nu,nv=170,80;w_=np.zeros((nv,nu));w_[:,:3]=.6;w_[:,-3:]=.6;w_+=.30*np.exp(-((np.linspace(532,346,nv)[:,None]-372)/14)**2);X,_=G.sheet(fn,nu,nv,3.,BOOTL,'torso',out=TR.out,name='jerkin',uvs=(330,186),lw=1.15,tb=-.10,wr=np.r_[w_.ravel(),w_.ravel()]);jp=G.B.P[-1];G.JK=X
    full=G.B.P[-1]['F'];hug_=G.B.P[-1]['V']
    for s,sg in (('n',1),('f',-1)):
        S=J['upperarm_'+s];ax=r_c*sg;t=np.linspace(0,2*np.pi,72,endpoint=False);a_,b_,u_=31.,42.,27.;c=S-UP*2+np.outer(np.cos(t)*a_,f_c)+np.outer(np.where(np.sin(t)>0,np.sin(t)*u_,np.sin(t)*b_),UP);jf=jp['F'];jp['F']=full;R=hug(G,('torso',),c-ax*45,np.repeat(ax[None],72,0),only=('jerkin',),reach=130.);jp['F']=jf
        R=taut(np.where(np.isnan(R),np.nanmin(R),R),2,True,2);P=c-ax*45+ax*(R-1.)[:,None];o_=nrm(S-UP*2-c);up=nrm(ax-o_*.35);q=nrm(P-S);R2=np.nan_to_num(hug(G,('upperarm_'+s,),S,q,90.),nan=0.);l_=np.linalg.norm(P-S,axis=1);P=P+q*np.clip(taut(np.maximum(R2+4.5-l_,0),2),0,16)[:,None]
        q=jp['V'][jp['F']].mean(1)-S;x,y,z=q@f_c,q[:,1]+2,q@ax;m=(np.hypot(x/(a_+4),np.where(y>0,y/u_,y/b_))<1)&(z>-40)&(z<70);jp['F']=jp['F'][~m];kw=dict(r=4.6,tb=-.07)
        if s=='f': fleece(G,P,'torso',up=up,out=o_,seed=4,closed=True,**kw);continue
        up_=(np.sin(t)>.66)&(t<2.05);i=np.nonzero(up_)[0];o=np.nonzero(~up_)[0];o=np.r_[o[o>i[-1]],o[o<i[0]]];o=np.r_[i[-1],o,i[0]];fleece(G,P[o],'torso',up=up[o],out=o_[o],seed=3,**kw)
        # over the top of the shoulder hide and wool lie on the arm: a layer of their own, drawn after it
        k_=np.linspace(i[0],i[-1],40);E_=np.stack([np.interp(k_,np.arange(72),P[:,j]) for j in range(3)],-1);c_=S-r_c*4;d_=nrm(E_-c_);R_=np.nan_to_num(hug(G,('upperarm_n',),c_,d_,90.),nan=0.);E_=c_+d_*np.maximum(np.linalg.norm(E_-c_,axis=1)+3,R_+2.6)[:,None];b=TR.pt(np.linspace(1.02,2.35,40),529.+0*k_,9.5)
        G.sheet(lambda U,V_:np.stack([np.interp(U,np.linspace(0,1,40),E_[:,j])*(1-V_)+np.interp(U,np.linspace(0,1,40),b[:,j])*V_ for j in range(3)],-1)+(UP*4+ax*3)*(np.sin(V_*np.pi))[...,None],40,10,3.,BOOTL,'cap',out=UP+ax*.5,name='jerkin',lw=1.05,tb=-.10,uvs=(60,20),wr=.35);fleece(G,E_,'cap',up=nrm(np.broadcast_to(UP+ax*.7,E_.shape)),out=np.broadcast_to(ax-UP*.8,E_.shape),seed=5,**kw)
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
    for s,k,kf,out in (('n',.98,1.10,V(0,0,1)),('f',.98,1.08,V(0,0,-1))): whole_arm(G,J['upperarm_'+s],J['forearm_'+s],J['hand_'+s],s,mat=SKN,k=k,kf=kf,out=out,h=1.4,elbow=16.8)
    G.sj=[(J['forearm_'+s],38.,9700+BONES.index('hand_'+s)%2) for s in 'nf']
def under_wrist(G):
    """the forearm goes on a little under the hand, so that its faded end is never at the wrist's own edge"""
    for s in 'nf':
        E,W=J['forearm_'+s],J['hand_'+s];m=nrm(V(.95,.22,-.16) if s=='n' else V(.95,.16,.20));a=lerp(E,W,.90);b=W+m*5;G.sdf(lambda p:smin(sd_cap(p,a,W,9.5,9.),sd_cap(p,W,b,9.,7.5),4),np.minimum(a,b)-16,np.maximum(a,b)+16,1.3,SKN,'forearm_'+s,name='arm',lw=1.,tint=.04,rnd=.5,grp=9700+BONES.index('hand_'+s)%2,wr=.10)
def stained(G,H,n,mats,l,seed,fade=()):
    """the mark all four carry: only the last joint, dull, years old, some fingers nearly worn clean"""
    k=len(G.B.P);ink_tips(G,H,n,mats=mats,l=l,seed=seed,nails=False);q=[p for p in G.B.P[k:] if p['name']=='ink']
    for i,p in enumerate(q): p['tb']=p['tb']-.31-.05*np.sin(i*2.1+seed);p['wr']=p['wr']*0
    for i in sorted(fade,reverse=True): r=q[i];c=r['V'].mean(0);G.B.P.remove(r)
    for p in G.B.P[n:k]:
        if p['name']=='nail': p['tb']=p['tb']-.22
def eased(p,c,r0,r1,n=60):
    """the hollow between two sinews in a palm eased away about c: seen from the side it drew a dotted line"""
    from scipy.sparse import coo_matrix,diags
    F=p['F'];k=len(p['V']);i=F[:,[0,1,2]].ravel();j=F[:,[1,2,0]].ravel();A=coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),(k,k)).tocsr();A=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;w=ss(r1,r0,np.linalg.norm((p['V']-c)*V(1,1,.5),axis=1))[:,None];X,N=p['V'].copy(),p['N'].copy()
    for _ in range(n): X=X+(A@X-X)*w*.6;N=N+(A@N-N)*w*.6
    p['V'],p['N']=X,nrm(N)
def hands(G):
    n=len(G.B.P);W=J['hand_n'];FL=((16,26,18),(20,30,20),(24,32,22),(28,34,24));H=hand(G,W,nrm(V(.95,.22,-.16)),V(.12,-1,-.10),1,'hand_n',sc=1.06,mat=SKN,flex=FL,spread=(9,2,-5,-13),thumb=((46,14),14,16));stained(G,H,n,('fire','frost','lightning','water','toxin'),(8.,3.6,7.,5.,8.),2)
    G.PALM=H['P'](0,30,-10);G.HN=H
    n=len(G.B.P);W=J['hand_f'];H=hand(G,W,nrm(V(.95,.16,.20)),V(.08,-1,-.42),-1,'hand_f',sc=1.06,mat=SKN,flex=((10,18,14),(12,20,16),(15,24,18),(20,28,20)),spread=(10,2,-6,-14),thumb=((50,-10),10,14));stained(G,H,n,('water','toxin','void','fire','frost'),(7.5,5.,8.,3.6,6.),3);m=nrm(V(.95,.16,.20));G.B.P[n:]=[p for p in G.B.P[n:] if p['name']!='crease' or (p['V'].mean(0)-W)@m>52];eased([p for p in G.B.P[n:] if p['name']=='palm'][0],V(203,427,-10),9.,16.);G.HF=H
THR=[27,35,36,32,29,26,23]
def THIGHS(p):
    d=1e9
    for s,z in (('n',-5),('f',5)):
        h,k=J['thigh_'+s]+V(0,10,z),J['shin_'+s]
        for i in range(3): d=np.minimum(d,sd_cap(p,lerp(h,k,i*.25),lerp(h,k,(i+1)*.25),THR[i]*1.08,THR[i+1]*1.08))
    return d
def legs(G):
    for s,yaw,sd,ti in (('n',22,1,0.),('f',-10,-1,.03)):
        H,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=nrm(A-K);out=V(0,0,1.)*sd;end=K+d*34;P0=H+V(2 if s=='n' else -3,24,-sd*7);kn=float(np.linalg.norm(P0-K));kn/=kn+34;b='thigh_'+s
        X,C=sleeve(G,[P0,K,end],THR,(b,'shin_'+s),(kn,),TWOOL,ease=1.05,slack=1.08,seed=7+sd,nu=64,nv=76,tb=ti,name='breeches',folds=1.6,g=.4,steps=60,wear=.5,knee=1.06,elbow=K,joint=1.,ends=(.80,1.),tuck=(K+d*22,d,25.),grp=9841+(s=='n'),
          made=(('bend',kn-.01,V(-1,-.2,.35),2.6,4),('ring',kn-.16,kn,2.0,3),('pull',.06,.60,V(-.75,0,.65),3.6,.6),('pull',.10,.70,V(.1,0,1),3.2,.4),('pull',.30,.80,V(.8,0,.6),3.,-.3)))
        tube_seam(G,X,C,V(-.45,0,.9),.08,kn-.03,b,TWOOL,tb=ti,plain=True)
        if s=='n': on_tube(G,X,C,(np.argmax(nrm(X[52]-C[52])@nrm(V(.45,0,1)))/64.)%1,.70,.075,.075,HEMP,b,seed=4,tb=-.12)
        r=[24.,26.,23.5,18.,15.,14.5];sleeve(G,[K+d*14,lerp(K,A,.55),A+UP*2],r,('shin_'+s,),(),RAW,ease=1.02,slack=1.01,nu=48,nv=40,seed=2,name='wrap',tb=ti-.20,folds=.3,steps=20,grp=9900+(s=='n'));boot(G,K,A,yaw,s,out,h0=.74,r=(20,19.5,19,18.5,17.5),mat=DLEATH,tb=ti-.02,cuff=0,fasten='strap',stump=45.,metal=IRON,wear=.7,seed=4+sd,seams=False);ankle_round(G,K,A,s)
        L=Limb(K,A,V(1,0,.2),V(0,0,1.),[25,26,20,16],[25,26,20,16]);spiral(G,L,.13,.84,8,'shin_'+s,21.,mat=RAW,tilt=.045,cross=2,xtilt=-.05,seed=5+sd,tb=ti-.14,skip=('knot','tail','breeches','breeches joint'))
        for q in (.115,.155):
            a=np.linspace(0,2*np.pi,60);P,_=wrap(G,L,q+.012*np.sin(a+1),a,'shin_'+s,lift=1.3);G.tube(P,2.6,HEMP,'shin_'+s,m=8,name='tie',lw=.6,cap=False)
        k=1.25 if s=='n' else 1.0;c=P[int(k/(2*np.pi)*59)];n_=nrm(c-L.c(np.array(.155)));e=nrm(np.cross(UP,n_));G.ball(c+n_*1.5,(4.2,3.6,3.2),HEMP,'shin_'+s,name='knot',lw=.6) # the cord's knot and its two ends
        for z,l in ((1,19),(-1,13)): G.tube(spline(np.array([c+n_*2.5,c+e*z*4+n_*4.5-UP*4,c+e*z*(5+l*.1)+n_*3.5-UP*l]),10),[1.9,1.8,1.3],HEMP,'shin_'+s,m=7,name='loose end',lw=.5)
        f=fwd(yaw);G.stain(K+V(16,-4,12*sd),16,.4,.5,1)
        for x,r_,k in ((-18,24,.6),(22,30,.6),(66,26,.65)): G.stain(A*V(1,0,1)+f*x+UP*2,r_,.3,k,1)
        for t_,x,r_ in ((.52,14,7),(.66,-10,9),(.78,8,11),(.86,-6,12)): G.stain(lerp(K,A,t_)+V(x,0,18*sd),r_,.6,.5,1)
    G.sdf(lambda p:smin(sd_ell(p,V(-2,314,0),np.stack([fwd(14.),UP,rgt(14.)]),(37,32,44)),sd_ell(p,V(-2,336,0),np.eye(3),(34,24,41)),10),V(-60,270,-62),V(56,366,62),2.2,TWOOL,'seat',name='seat',lw=1.)
def tails(G,c,lb):
    """the sash's two ends. Each is a chain of two pieces, parted under a fold that lies across it: the upper hangs from the knot, the lower from behind the fold's edge, narrower there, so that no corner of it comes out when it swings"""
    from scipy.spatial import cKDTree
    A=TR.ax(np.array(1.02),np.array(348.));before=None;r=np.random.default_rng(4)
    for q,l,w,ph0,sg,cut,sl in (('tail_b',86,21,.8,-1,.40,2.2),('tail_a',114,24,0.,1,.52,-2.6)):
        on=lb if before is None else (lambda p,t_=before:np.minimum(lb(p),t_.query(p)[0]-4.2));nu,nv=11,46;u=np.linspace(-1,1,nu);v=np.linspace(0,1,nv);o=c-A[1]*8+A[2]*2.5+A[0]*sg*3.
        X=np.stack([o+np.outer(u*w*.5*np.interp(t,[0,.12,.4,1],[.40,.62,1.,1.08]),A[0])-UP*l*t+A[0]*sg*t*l*.10+A[2]*(3*np.sin(t*2.)+(0 if before is None else 9*ss(0,.16,t))) for t in v]);X=pleat(X,A[2],2,3.2,.9,seed=4+(sg<0));pin=np.zeros((nv,nu),bool);pin[:2]=1
        X=drape(X,pin,on,lift=2.5,wind=(.03,0,.03),steps=90,g=.35,seed=4+(sg<0),bend=.2);k=int(cut*(nv-1));i=np.arange(nv,dtype=float);n=A[2]
        a=X[:k+1].copy();a+=(n*3.4)*np.exp(-((i[:k+1]-(k-2.2))/2.6)**2)[:,None,None];a[-1]-=n*2.2;a[...,1]+=(sl*u)[None]*ss(k-7,k,i[:k+1])[:,None]
        j=max(k-7,2);b=X[j:].copy();m=b.mean(1)[:,None];ib=i[j:];b=m+(b-m)*np.interp(ib,[k-7,k-1,k+1],[.66,.90,1.])[:,None,None]-n*(2.4*ss(k+7,k-1,ib))[:,None,None]
        for g,bn in ((b,q+'2'),(a,q)): cloth(G,g,1.6,VIOLET,bn,n,up=3,name='tail',lw=1.05,tb=.02,edge=None)
        G.PIV[q]=X[1].mean(0);G.PIV[q+'2']=X[k-1].mean(0)
        f=smoothgrid(X,26,2)(np.linspace(0,1,15)[None],np.ones((1,15)))[0]
        for p in f: G.tube(np.array([p+UP*2,p-UP*4+r.normal(size=3)*.8,p-UP*8*(.8+.4*r.random())+r.normal(size=3)*1.2]),[1.1,1.2,.5],VIOLET,q+'2',m=6,lw=.4,name='fringe',tb=.12)
        g=smoothgrid(X,34,150)(*np.meshgrid(np.linspace(0,1,34),np.linspace(0,1,150),indexing='xy')).reshape(-1,3);before=cKDTree(np.vstack([g]+[X[-1][:,None].repeat(8,1).reshape(-1,3)-UP*np.tile(np.linspace(0,11,8),nu)[:,None]]))
def waist(G):
    lb=lambda p:np.minimum(TR.sd(p)-13,THIGHS(p)-9);k=len(G.B.P);c_=sash(G,TR,366,330,'pelvis',mat=VIOLET,off=11.5,knot=1.02,body=lb,folds=4,tails=(),wind=(.03,0,.03),tb=.02,seed=4);tails(G,c_,lb)
    kn=[p for p in G.B.P[k:] if p['name']=='knot'][-1];y=kn['V'][:,1];w_=ss(y.max()-7,y.max()-1,y)[:,None];kn['V']=kn['V']+(kn['V'][y>y.max()-3].mean(0)-kn['V'])*w_*.92*V(1,.5,1)-TR.ax(np.array(1.02),np.array(348.))[2]*5*w_   # the turn's upper end goes in behind the knot
    for p in G.B.P[k:]: # washed out: sun, sweat and ink have been at it for years
        p['wr']=p['wr']+.55
        if p['name']=='tail' and p['W'][:,[BONES.index('tail_a2'),BONES.index('tail_b2')]].sum(1).mean()>.5: y=p['V'][:,1];p['wr']=p['wr']-.95*ss(y.min()+34,y.min(),y)
    # through the sash: the brush he draws with and the knife that sets the ink; the sash holds both, their middles are behind it
    def stick(a,lean,up_,dn): p=TR.pt(np.array(a),np.array(348.),11.);A=TR.ax(np.array(a),np.array(348.));o=nrm(A[2]*V(1,0,1));d=nrm(UP+A[0]*lean);return (lambda t,x=0.,z=0.:p+d*t+np.cross(o,d)*x+o*(z-6.+(5.5 if t>0 else 2.5)*min(abs(t)/18.,1.35)**2)),d,o
    f,d,o=stick(1.42,-.16,0,0);G.tube(np.array([f(t) for t in (-20,-10,0,10,20,34,46,52)]),[2.6,2.8,3.,3.1,3.2,3.,2.6,2.8],OAK,'pelvis',m=12,name='brush',lw=.8,tb=.05);G.tube(np.array([f(t) for t in (50,53,62)]),[3.3,3.6,3.6],COPPER,'pelvis',m=14,name='ferrule',lw=.7);G.tube(np.array([f(t) for t in (61,68,76,85)]),[3.8,5.2,4.2,.4],HBLACK,'pelvis',m=14,name='bristle',lw=.7,tb=.05)
    f,d,o=stick(1.78,.12,0,0);G.tube(np.array([f(t) for t in (14,24,34,48,53)]),[3.2,3.8,3.4,4.3,3.],BONE,'pelvis',rb=2.8,up=o,m=14,name='grip',lw=.85,tb=-.14)
    for t in (24,29,34): G.ring(f(t),d,3.7,3.2,.7,INKS['void'],'pelvis',n=20,m=6,name='ring',lw=.3)
    G.tube(np.array([f(t) for t in (16,19)]),4.3,BRASS,'pelvis',rb=3.4,up=o,m=14,name='ferrule',lw=.7,tb=-.1);G.tube(np.array([f(t,0,2.) for t in (-17.5,-24,-34,-42)]),[3.8,3.6,2.4,.3],STEEL,'pelvis',rb=1.,up=o,m=8,exp=1.4,name='blade',lw=.8)
    # the horn of ink: cord round the sash, from one rim ring and the other; a wooden plug
    A=TR.ax(np.array(1.98),np.array(330.));o=nrm(A[2]*V(1,0,1));e=np.cross(UP,o);c=TR.pt(np.array(1.98),np.array(300.),0.)*V(1,0,1)+UP*300;r=np.nanmax(hug(G,('pelvis','seat','thigh_n'),c+UP*np.linspace(-26,16,8)[:,None]-o*30,np.repeat(o[None],8,0),skip=('fringe',)))-30;c=c+o*(r+9.)
    t=np.linspace(0,1,26);P=spline(np.array([c+UP*13-e*17,c+UP*2-e*11,c-UP*10+e*1,c-UP*13+e*16,c-UP*7+e*29]),26);G.tube(P,np.interp(t,[0,.3,.7,1],[9.2,7.6,4.6,1.6]),BONE,'horn',m=20,name='horn',lw=.95,tb=-.13)
    d=nrm(P[0]-P[1]);G.tube(np.array([P[0]-d*2,P[0]+d*2.5]),9.9,BRASS,'horn',m=24,name='rim',lw=.8,tb=-.14);G.tube(np.array([P[0]+d*2,P[0]+d*7]),[7.4,5.6],OAK,'horn',m=18,name='plug',lw=.7);G.ball(P[0]+d*9,(3.,3.,3.4),OAK,'horn',lw=.6,name='plug');G.ring(P[16],nrm(P[17]-P[15]),6.2,6.2,1.3,BRASS,'horn',n=22,m=7,name='rim',lw=.55,tb=-.14);G.ball(P[-1],(2.4,2.4,2.4),BRASS,'horn',lw=.5,name='rim')
    # both cords go up to one ring; a loop over the sash holds that, so it swings from one place
    b=c*V(1,0,1)+UP*341+e*3.;R=b+o*(np.nanmax(hug(G,('pelvis',),b+UP*np.linspace(-8,6,7)[:,None]-o*30,np.repeat(o[None],7,0),only=('sash','knot')))-30+2.6);G.ring(R,o,4.6,4.6,1.2,BRASS,'horn',n=22,m=7,name='rim',lw=.5,tb=-.14);G.PIV['horn']=R+UP*3
    for i in (1,16): a_=P[i]+UP*(9.9 if i==1 else 6.)+o*1.;G.tube(spline(np.array([P[i]-UP*2+o*(10. if i==1 else 6.4),a_+o*2,lerp(a_,R,.55)+o*2.2,R-UP*3.6+o*1.4,R-UP*4.6-o*.6]),20),1.3,HEMP,'horn',m=7,name='cord',lw=.6)
    over(G,b*V(1,0,1)+UP*348,o,[R+UP*3.4-o*1.4,R+UP*4.6+o*1.2,R+UP*11+o*1.],2.,'horn',rb=1.2,what='sash',mat=LEATH,name='loop',plumb=False,lw=.65,n=40)
    for x,y,r_ in ((-3,-3,5),(4,-22,4),(-8,-34,3.4)): G.stain(c+e*x+UP*y+o*2,r_,1.8,.8,2)
class Ink(Skin):
    """tattoo ink of many ages: it has run a little under the skin (a dull rim round every line); fade: nearly gone, a shade in the skin; fresh: cut again not long ago, sharp"""
    age_=0.
    def ink(s,paths,r,mat,tb=0.,dash=None,name='ink'):
        for p in s.P if len(paths) else (): inked(s.G,p,paths,r,mat,tb,s.age_)
def inked(G,p,paths,r,mat,tb=0.,age_=0.):
    if age_>=0: k=len(G.B.P);sewn(G,p,paths,np.asarray(r)+(.95 if age_<1 else .3),SKN,tb=-.115 if age_<1 else -.07,name='old ink',sub=2);[q.update(V=q['V']-q['N']*.16,wr=q['wr']*0+.12) for q in G.B.P[k:]]
    sewn(G,p,paths,r if age_<1 else np.asarray(r)*.42,mat,tb=tb-(.04 if age_<0 else 0.)+.12*(age_>=1),name='ink',sub=2)
def runes(G):
    """old ink in the skin, made over years by the man himself: bold and close at the hands, thin toward the shoulder; all six courses; no two bands alike"""
    P=lambda b:[q for q in G.B.P if q['name']=='arm' and q['W'][:,BONES.index(b)].mean()>.5];V1=V(0,0,1.)
    E,W=J['forearm_n'],J['hand_n'];S=Ink(G,P('forearm_n'),E,W,V1,V(1,0,0));L=S.L
    S.age_=-1;rune_band(S,L*.86,4.4,'flame',INKS['fire'],1,tb=-.12,bold=1.15);S.age_=0;rune_band(S,L*.685,5.2,'void',INKS['void'],2,tb=-.10,bold=1.35,slant=1.5);rune_band(S,L*.53,5.,'wave',INKS['water'],3,tb=-.08,bold=1.0,slant=-1.5)
    S.ink([S.line([(L*.47,.55),(L*.36,-.05),(L*.38,.42),(L*.22,-.25),(L*.25,.28),(L*.10,-.35)])],1.7,INKS['lightning'],tb=-.10);S.ink([S.line([(L*(.44-.06*k),1.0-.02*k),(L*(.41-.06*k),1.22)]) for k in range(4)]+[S.line([(L*(.33-.07*k),-.62),(L*(.30-.07*k),-.85)]) for k in range(3)],1.1,INKS['lightning'],tb=-.10)   # a bolt runs down it: small ringed signs read as letters here
    E,W=J['forearm_f'],J['hand_f'];S=Ink(G,P('forearm_f'),E,W,V1,V(0,1,0));L=S.L
    rune_band(S,L*.83,4.6,'bolt',INKS['lightning'],5,tb=-.16,bold=1.15);rune_band(S,L*.66,4.8,'drops',INKS['toxin'],6,tb=-.08,bold=1.3);rune_band(S,L*.49,5.2,'flame',INKS['fire'],7,tb=-.10,bold=1.15);S.age_=1;S.ink([S.line([(L*.25+8*np.cos(q)*z,.15+.42*np.sin(q)*z) for z in (-1,1)]) for q in (.1,1.15,2.2)],1.35,INKS['frost'],tb=-.20)
    A,E=J['upperarm_n'],J['forearm_n'];S=Ink(G,P('upperarm_n'),A,E,V1,V(1,0,0));L=S.L
    rune_band(S,L*.70,5.,'drops',INKS['toxin'],9,tb=-.08,bold=1.25,slant=2.);rune_band(S,L*.55,5.4,'bolt',INKS['fire'],10,tb=-.02,bold=1.05,slant=-1.);S.age_=1;rune_sign(S,'water',L*.29,-.30,13.,11,tb=-.05,bold=1.15,turn_=-.5)
    S.ink([S.line([(L*.43,-.5),(L*.40,.3),(L*.41,.9)]),S.line([(L*.46,-.2),(L*.455,.5)])],.8,INKS['frost'],tb=-.10)
    A,E=J['upperarm_f'],J['forearm_f'];S=Ink(G,P('upperarm_f'),A,E,V1,V(1,0,0));L=S.L;rune_band(S,L*.62,5.,'void',INKS['void'],12,tb=-.06,bold=1.2);S.age_=1;rune_band(S,L*.42,4.6,'wave',INKS['water'],13,tb=.0,bold=.95)
    # the ward on his breast: six spokes, a broken ring, one course at the end of each spoke; lines run into it from both shoulders and down the breastbone
    b=G.BREAST;pt=lambda a,h:TR.pt(np.asarray(a,float),np.asarray(h,float),breast(np.asarray(a,float),np.asarray(h,float)));a0,h0,R=.12,487.,25.
    def loc(x,y): # flat units round the middle, laid on the breast
        x,y=np.asarray(x,float),np.asarray(y,float);h=h0+y;return pt(a0+x/52.,h)
    fine=lambda P:(lambda P,l:np.stack([np.interp(np.linspace(0,l[-1],max(int(l[-1]*1.5),5)),l,P[:,k]) for k in range(2)],1))(np.asarray(P,float),np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.asarray(P,float),axis=0),axis=1))]);put=lambda Q,r,m,tb=0.,g=0:inked(G,b,[loc(*fine(q).T) for q in Q],r,INKS[m],tb,g)
    q=np.linspace(.25,2*np.pi-.15,70);cs=lambda r_,t:np.stack([r_*np.cos(t),r_*np.sin(t)],1);put([cs(R*.98,q)],2.0,'fire',-.12,-1);put([cs(R*.52,np.linspace(-1.2,4.4,50))],1.0,'fire',-.04);th=[np.pi/2+k*np.pi/3+.05*np.sin(k*3) for k in range(6)];put([[(np.cos(t)*R*.16,np.sin(t)*R*.16),(np.cos(t)*R*1.18,np.sin(t)*R*1.18)] for t in th],1.35,'fire',-.10)
    for k,(t,m) in enumerate(zip(th,('lightning','toxin','void','water','frost','fire'))): c=np.array([np.cos(t),np.sin(t)])*R*1.36;put([c+np.array([(0,3.4),(3,0),(0,-3.4),(-3,0),(0,3.4)])],1.5,m,-.12)
    ln=lambda a,h,r_,m,tb=0.,g=0:inked(G,b,[pt(*fine(np.c_[np.asarray(a)*52,h]).T*np.array([1/52.,1.])[:,None])],r_,INKS[m],tb,g)
    ln([.70,.95,1.25],[500,506,502],1.2,'fire',-.05);ln([.72,1.0,1.3],[491,494,489],.8,'water');ln([-.45,-.75,-1.1],[499,505,500],1.2,'fire',-.05);ln([.02,.03,.0],[450,420,392],1.25,'void',-.05)
    for h,m,w,y in ((440,'water',11,5.),(421,'lightning',7.5,-6.),(402,'toxin',9.5,4.)): ln([.02-w/52.,.02,.02+w/52.],[h+y,h,h+y*.8],1.5,m,-.14)   # three plain angles, wide apart: rungs on a line were a sewn wound
    # scalp and temple: a band he shaves clean every week, three small marks over the ear; the old burn beside it
    H=G.H;fc=[p for p in G.B.P if p['name']=='face'][0];w3=lambda P:H.C+(H.out(np.asarray(P,float),0.,H.face)*H.sc)@H.A;q=np.linspace(-2.75,2.75,170);hb=lambda t,o:np.stack([-8+46*np.cos(t)*np.ones_like(t),22+o+9*np.cos(t)+1.2*np.sin(t*4),38*np.sin(t)],1)
    sewn(G,fc,[w3(hb(q,8.))],1.9,INKS['void'],tb=-.10,name='ink');sewn(G,fc,[w3(hb(q,1.))],.9,INKS['void'],tb=-.02,name='ink');g=np.random.default_rng(3);tk=np.cumsum(.16+.16*g.random(22))-2.5;sewn(G,fc,[w3(hb(np.array([t,t+.02]),np.array([1.5,7.5]))) for t in tk],1.0,INKS['void'],tb=-.06,name='ink')
    sewn(G,fc,[w3([(12,45,z),(4,50,z),(-6,51,z)]) for z in (9,)],1.1,INKS['water'],tb=-.05,name='ink')
    q=lambda P,x,y,R_:[w3(np.array([(x+a*R_,y+b*R_,31.) for a,b in l])) for l in P]   # a frost star, bold enough to read, and three drops behind it, nearly gone: signs, never strokes that make a letter
    inked(G,fc,q(SIGNS['frost'][:3],15,10,8.5),.75,INKS['frost'],-.12,-1);inked(G,fc,q([[(0,.5),(0,-.5)]],1,18,4.5)+q([[(0,.5),(0,-.5)]],-6,17,4.)+q([[(0,.5),(0,-.5)]],8,17.5,3.6),1.3,INKS['toxin'],-.08,0)
    j=lambda p:(lambda q:np.sqrt(((q[:,0]+22)/15)**2+((q[:,1]-4)/12)**2)-1+.22*np.sin(q[:,0]*.55+q[:,1]*.3)+.16*np.sin(q[:,1]*.8-q[:,0]*.35))((p-H.C)@H.A.T/H.sc)*9+np.where((p-H.C)@H.R>8,0,40)
    k=inlay(G,fc,j,SKN,sub=3,name='scar',lift=.4);k['wr']=np.full(len(k['V']),.34);k['tb']=k['tb']-.05+.09*np.sin(k['V'][:,0]*.5+1.5*np.sin(k['V'][:,1]*.35))
def trimmed(G):
    """what of the shoulder strap lies behind the arm goes: its layer is drawn over the arm's, and its dark under side would show there"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    a=[p for p in G.B.P if p['name']=='arm' and p['W'][:,BONES.index('upperarm_n')].mean()>.5][0];I=RayMeshIntersector(trimesh.Trimesh(a['V'],a['F'],process=False));k=BONES.index('cap')
    for p in G.B.P:
        if p['W'][:,k].mean()<.5: continue
        c=p['V'][p['F']].mean(1);p['F']=p['F'][~I.intersects_any(c+V(0,0,.6),np.broadcast_to(V(0,0,1.),c.shape))]
def behind_arm(G):
    """the wool round the armhole goes on behind the arm, and never comes out through it"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    a=[p for p in G.B.P if p['name']=='arm' and p['W'][:,BONES.index('upperarm_n')].mean()>.5][0];I=RayMeshIntersector(trimesh.Trimesh(a['V'],a['F'],process=False));k=BONES.index('torso')
    for p in G.B.P:
        if p['name']!='fleece' or p['W'][:,k].mean()<.5: continue
        o=p['V']*V(1,1,0)+V(0,0,400);loc,ray,_=I.intersects_location(o,np.broadcast_to(V(0,0,-1.),o.shape),multiple_hits=False);z=np.full(len(o),1e9);z[ray]=loc[:,2]-5;p['V']=p['V'].copy();p['V'][:,2]=np.minimum(p['V'][:,2],z)
def age(G):
    """ink of ten years: sunk, duller than the day it was cut, thin in places where the skin is used"""
    for i,p in enumerate(q for q in G.B.P if q['name']=='ink' and q['mat'] in INKS.values() and q['tb'].mean()>-.21): x,y,z=p['V'].T;p['tb']=p['tb']-.15+.17*np.sin(x*.13+y*.09+i)*np.sin(y*.17-z*.11+i*2);p['wr']=p['wr']*0
def make(name='catalyst'):
    J.update({k:v.copy() for k,v in J0.items()});G=Fig(BONES,31);G.PIV={};T=time.time()
    legs(G);arms(G);trunk(G);waist(G);G.H=head(G);hands(G)
    runes(G);age(G);trimmed(G);behind_arm(G);under_wrist(G)
    M=G.B.pack();shadeless(G,M);unshaded(M,('horn','tail_a','tail_a2'));M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()};M['PIV']={'sign':G.PALM+UP*32,**G.PIV};M['BOX']=(-150,300,-20,660);print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
RIGS={'catalyst':dict(key='elementalist__catalyst',courses=True,seams=True,hair=0.,tidy=220.,mend=('breeches','arm'),feather=4.,soft=dict(upperarm_n=0.,forearm_n=20.,upperarm_f=0.,forearm_f=20.),plain=('neck','head'),one=('neck','head','torso'),crook=dict(forearm_n=7.,forearm_f=7.),floor={q:(('tail',),(900.,899.),.45,.05) for q in ('tail_a','tail_a2','tail_b','tail_b2')},loose=dict(tail_a=('pelvis','cloth'),tail_a2=('tail_a','cloth'),tail_b=('pelvis','cloth'),tail_b2=('tail_b','cloth'),horn=('pelvis','chain')),whole=('10_tail_b2','10_tail_b','10_tail_a2','10_tail_a','10_horn','16_upperarm_n','06_pelvis','00_upperarm_f','14_forearm_f','19_forearm_n'),rigbone=dict(cap='torso',neck='head',seat='pelvis'),group=dict(cap='body',skirt='body',neck='body',seat='body'),free={'far leg':1.,'near leg':1.,'far':.35},moves={'near leg':(['near leg'],['thigh_n','shin_n']),'far leg':(['far leg'],['thigh_f','shin_f']),'far':(['far'],['upperarm_f','forearm_f'])},
  order=[('06_pelvis','seat'),('00_upperarm_f','upperarm_f'),('02_foot_f','foot_f'),('04_thigh_f','thigh_f'),('05_shin_f','shin_f'),('03_foot_n','foot_n'),('07_thigh_n','thigh_n'),('08_shin_n','shin_n'),('09_neck','neck'),('11_torso','torso'),('10_tail_b2','tail_b2'),('10_tail_b','tail_b'),('10_tail_a2','tail_a2'),('10_tail_a','tail_a'),('10_pelvis','pelvis'),('10_horn','horn'),('13_head','head'),('14_forearm_f','forearm_f'),('15_hand_f','hand_f'),('16_upperarm_n','upperarm_n'),('18_torso','cap'),('19_forearm_n','forearm_n'),('21_hand_n','hand_n')])}
if __name__=='__main__': run(make,sys.argv)
