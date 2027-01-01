"""The Elementalist and the Prismatic as solids. python3 elementalist.py <elementalist|prismatic> [px]

BRIEF. What matters here: (1) whose hand is it (rule 23): his right lies open, palm up, thumb on our side; his left goes under the book or round the staff, its thumb beyond. (2) the near arm lies on
the body, forearm three quarters of the upper arm (2, 22): the old pivots gave the far arm half of that, so it now comes forward out of the picture (z). (3) cloth starts where it is held; few deep folds.
(4) what hangs goes round something drawn (21). (5) stances and men apart (19): no friar, no stock wizard (director). Fur, ice, blades, blood: not for them. New: a long coat open in front, on its own bone, legs that show in it.
Stances. Elementalist: braced against his own fire: feet wide, the trunk back over the rear leg, chest up, eyes past his raised hand to the foe; the coat's corner hitched up off the forward leg.
         Prismatic: measures the sky before he brings it down: upright, breast open, chin lifted, one foot forward, the staff planted ahead.
Named first by a stranger, I expect: the hitched corner of the coat, or the seam where a sleeve bends.

Elementalist: forty-five, a magician of the trenches. Soot-brown travelling coat of heavy wool, crossed over and belted, its near front corner drawn up under the belt; hood and shoulder cape of oiled leather in one
 garment, lined dark red; broad studded belt; six stoppered vials of ink in a leather rack that hangs on it (0.10 m high); brass pomander; book 0.24 x 0.19 x 0.075 m, iron corners, strap and clasp, chained to the
 leather bracer of the arm that carries it; satchel with papers; wool breeches, linen wound round the shins, nailed ankle boots. The six signs sewn round the hem. A burn on the cheekbone.
Prismatic: sixty, long and hard in the face, shaved, thin grey hair behind the ears. Felt sugarloaf of about 1600 (crown 0.26 m over the brim, narrow brim), rusty with age, brass roundels on its band. Midnight mantle to
 the calves with constellations in pale thread, shoulder collar and standing neck, closed with a brass astrolabe. Under it a fitted dark coat to the calf, a row of small buttons; tall buckled boots; a brass quadrant with
 its plumb line at the belt. Staff 2.0 m, iron ferrule, armillary sphere 0.20 m: meridian, colure, horizon, zodiac.
Sizes: 1 unit = 1/325 m, gear about an eighth over the real piece as with the Duelists. No light, no flame: the course burns later over the open palm (base) or in the sphere's empty heart (Prismatic): M['PIV']['sign']."""
import sys, time
from people import *
from studio import run
from scipy.ndimage import gaussian_filter as gf2
TWOOL,MIDN,DCOAT,DRED,THREAD,VIOLET=55,56,57,58,43,48
BONES=['root','neckband','seat','pelvis','torso','head','nape','upperarm_f','forearm_f','hand_f','thumb_f','book','staff','upperarm_n','forearm_n','hand_n','cape','cape_n','cape_u','cape_f','back','back_f','satchel','skirt','skirt_f','skirt_g','coat_a','coat_b','coat_c','coat_l','coat_f','skirt_h','mant_a','mant_b','mant_c','rack','pomander','quadrant','plumb','thigh_f','shin_f','foot_f','thigh_n','shin_n','foot_n']
JP=dict(
 elementalist=dict(pelvis=V(-10,300,0),torso=V(-10,340,0),head=V(18,524,0),upperarm_n=V(-14,495,50),forearm_n=V(43,396,80),hand_n=V(99,474,86),upperarm_f=V(41,487,-48),forearm_f=V(78,362,-86),hand_f=V(119,380,-2),
  thigh_n=V(-31,296,26),shin_n=V(-26,160,66),foot_n=V(-86,38,44),thigh_f=V(20,302,-24),shin_f=V(80,170,-34),foot_f=V(110,40,-30),skirt=V(-10,347,0),satchel=V(-66,316,40)),
 prismatic=dict(pelvis=V(-4,304,0),torso=V(-6,340,0),head=V(28,534,0),upperarm_n=V(-2,505,52),forearm_n=V(42,398,68),hand_n=V(92,446,108),upperarm_f=V(52,490,-52),forearm_f=V(76,376,-76),hand_f=V(134,378,-10),
  thigh_n=V(-20,304,26),shin_n=V(-15,162,38),foot_n=V(-27,46,36),thigh_f=V(18,306,-24),shin_f=V(42,164,-32),foot_f=V(56,48,-34),skirt=V(-6,347,0),back=V(-47,480,0)))
J={};COATS={};PIVS={};SK=('skirt','skirt_f','skirt_g','skirt_h','coat_a','coat_b','coat_c');DARK=-.10
def trunk_of(name):
    h=[290,320,350,380,410,445,480,505,520,533,546]
    if name=='elementalist': return Trunk(h,[50,49,46,48,52,57,59,54,45,31,23],[42,41,39,40,43,48,47,38,31,25,20],x=[-8,-8,-7,-5,-2,3,8,11,12,13,13],z=[0]*11,yaw=[12,13,16,21,27,33,36,36,36,36,36],ex=2.2)
    return Trunk(h,[46,46,45,46,51,58,62,56,46,31,23],[39,39,38,39,43,49,49,39,31,25,20],x=[-6,-5,-2,1,6,13,19,21,22,23,24],z=[0]*11,yaw=[12,12,14,17,21,26,28,28,28,28,28],ex=2.2)
def coat_of(name):
    """the coat's skirt as rounds"""
    if name=='elementalist': h=[96,150,205,258,310,356];a,b,w=[-124,-108,-90,-74,-57,-43],[116,108,95,78,57,38],[86,80,72,64,55,47]
    else: h=[90,150,200,250,310,356];a,b,w=[-69,-63,-57,-50,-43,-39],[92,87,78,63,46,38],[66,62,58,53,48,45]
    a,b=np.array(a,float),np.array(b,float);return Trunk(h,w,(b-a)/2,x=(a+b)/2,z=[0]*6,yaw=[4,5,7,10,13,15],ex=2.3)
def near_arm(end):
    """the line of the near arm, after duelist.py: only the shoulder joins the body; a hand's breadth below it the arm lies on what he wears. Returns the points and where along them the elbow is"""
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];d=nrm(E-S);P=np.array([S-d*7-V(0,0,17),lerp(S,E,.27)+V(0,0,.42*(E-S)[2]),E,lerp(E,W,end)]);L=np.linalg.norm(np.diff(P,axis=0),axis=1);return P,float((L[0]+L[1])/L.sum())
def LEGS(p,k=1.):
    d=1e9;a_,b_=(44,33) if name_=='elementalist' else (36,32)
    for s in 'nf':
        h,q,a=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=np.minimum(d,np.minimum(sd_cap(p,h,q,a_*k,b_*k),sd_cap(p,q,a,32*k,26*k)))
    return d
def without(G,name,bone,where):
    """the pieces `name` of this bone lose their faces where where(points)<0"""
    i=G.B.bn.index(bone)
    for p in G.B.P:
        if p['name'] in (name,name+' lining') and p['W'][:,i].mean()>.5: k=where(p['V'][p['F']].mean(1))>=0;u,iv=np.unique(p['F'][k].ravel(),return_inverse=True);p['F']=iv.reshape(-1,3);[p.__setitem__(q,p[q][u]) for q in ('V','N','uv','W','tb','wr')]
def last(G,name,bone): b=G.B.bn.index(bone);return [p for p in G.B.P if p['name']==name and p['W'][:,b].mean()>.5][-1]
def soft(X,a=1.2,b=.8,closed=False): return np.stack([gf2(X[...,i],(a,b),mode=('nearest','wrap' if closed else 'nearest')) for i in range(3)],-1)
def hemmed(G,X,bone,mat,row=-3,out=None,step=3.4,tb=.30,cols=None,lift=1.9):
    """running stitches along a hem, on the garment's own grid"""
    at,_=on_grid(X);n=X.shape[1];v=1+row/(X.shape[0]-1);L=np.linalg.norm(np.diff(X[row],axis=0),axis=1).sum();m=int(L/step);u=np.linspace(.02,.98,m) if cols is None else np.linspace(*cols,m);P=at(u,np.full(m,v));o=nrm(out(P)*V(1,.2,1))
    for i in range(0,m-1,2):
        if o[i][2]>-.1: G.tube(P[[i,i+1]]+o[[i,i+1]]*lift,.55,mat,bone,m=5,lw=.12,name='stitch',tb=tb,tint=0)
# ------------------------------------------------------------------------------------------------ legs and coat
YAW=dict(elementalist=dict(n=28,f=-8),prismatic=dict(n=26,f=-20))
def legs(G,name):
    be=name=='elementalist';mat,tb=(DCOAT,.04) if be else (44,.0);THR=[39,40,36,31,28,25.5,24] if be else [32,34,32.5,30,27.5,25.5,24]
    for s,yaw,sd,ti in (('n',YAW[name]['n'],1,0.),('f',YAW[name]['f'],-1,.04)):
        H_,K,A=J['thigh_'+s],J['shin_'+s],J['foot_'+s];d=nrm(A-K);dn=36. if be else 60.;end=K+d*dn;kn=float(np.linalg.norm(H_-K));kn/=kn+dn;b='thigh_'+s
        X,C=sleeve(G,[H_+V(0,8,-sd*5),K,end],THR,(b,'shin_'+s),(kn,),mat,elbow=K,ease=1.07,slack=1.08,seed=7+sd,nu=60,nv=64,tb=tb+ti,name='breeches',folds=1.8,g=.4,steps=55,wear=.5,knee=1.07,joint=1.0,grp=9841+(s=='n'),ends=(.80,1.),tuck=(K+d*(24 if be else 46),d,25.5 if be else 24.),
          made=(('bend',kn-.01,V(-1,-.2,.35),2.8,4),('ring',kn-.18,kn,1.8,3),('pull',.06,.60,V(-.75,0,.65),3.6,.75),('pull',.10,.72,V(.1,0,1),3.2,.45),('pull',.30,.80,V(.8,0,.6),2.8,-.3)))
        G.stain(K+V(12,-4,14*sd),17,.4,.45,1) if be else None
        for p in [p for p in G.B.P if be and p['name'].startswith('breeches') and p['W'][:,G.B.bn.index('shin_'+s)].mean()>.5]: # behind the knee its edge has no line: it stood up over the bandage's corner as a tick
            m=((p['V'][p['F']].mean(1)-K)@perp(V(-1,0,0),d)>4);out=[]
            for k_,w_ in ((~m,p['lw']),(m,0.)): u,iv=np.unique(p['F'][k_].ravel(),return_inverse=True);out.append(dict(p,F=iv.reshape(-1,3),lw=w_,**{q:p[q][u] for q in ('V','N','uv','W','tb','wr')}))
            i_=next(i for i,q in enumerate(G.B.P) if q is p);G.B.P[i_:i_+1]=[q for q in out if len(q['F'])]
        if be:
            G.tube(np.array([lerp(K,A,t) for t in np.linspace(.10,.76,13)]),[21.5,24.5,23,20.5,17.5],HEMP,'shin_'+s,m=30,name='wrap',grp=9830+(s=='n'),tb=-.05);L=Limb(K,A,V(1,.1,0),V(0,0,1),[25,24,17],[25,24,17]);spiral(G,L,.13,.74,6,'shin_'+s,19,mat=HEMP,start=-np.pi/2,tilt=.035,cross=2,xtilt=.05,seed=3+sd,lift=.9,tight=.0,tb=.06+ti,skip=('knot','tail','loose end','breeches'))
            P=boot(G,K,A,yaw,s,V(0,0,sd),h0=.70,r=(20.5,20,19.5,18.5,17.5),mat=BOOTL,tb=-.10-.03*(s=='f'),cuff=0,seed=4+sd,fasten=None,ankle_r=17.,metal=IRON,wear=.7,seams=False,heel=False,spring=2.)[2];heel_block(G,P,s,tb=-.06)
            for x,z in ((9,19),(24,20),(37,23.5),(49,26),(61,25.5),(72,20.5),(81,12)): G.ball(P(x,2.6-5.2*ss(-6,44,x)+3.5*max((x-56)/30,0)**2,z+3*np.exp(-((x-52)/22)**2)-1.),(1.7,1.7,1.7),IRON,'foot_'+s,nu=10,nv=8,lw=.35,name='nail')   # nailed: he walks on wet stone
        else: boot(G,K,A,yaw,s,V(0,0,sd),h0=.36,r=(27.5,25.5,22,18.5,17.5),mat=DLEATH,tb=.02-.03*(s=='f'),cuff=0,seed=4+sd,fasten='lace' if s=='n' else None,ankle_r=17.,metal=BRASS,wear=.65,seams=False)
        f=fwd(yaw)
        for x,r_,k in ((-18,24,.6),(22,30,.6),(66,26,.65)): G.stain(A*V(1,0,1)+f*x+UP*2,r_,.3,k,1)
        for t_,x,r_ in ((.66,12,8),(.80,-8,10),(.88,14,9)): G.stain(lerp(K,A,t_)+V(x,0,18*sd),r_,.6,.55,1)
    G.sdf(lambda p:smin(sd_ell(p,V(0,318,0),np.stack([fwd(12),UP,rgt(12)]),(38,30,45)),sd_ell(p,V(-2,338,0),np.eye(3),(34,22,40)),10),V(-56,280,-60),V(60,366,60),2.6,mat,'seat',name='seat',lw=1.,tb=tb)
def body(G,name):
    be=name=='elementalist'
    if be:
        mat,tb=TWOOL,0.;G.sdf(lambda p:smin(sd_cap(p,TR.c(np.array(512.)),TR.c(np.array(526.)),24,22),sd_ell(p,TR.c(np.array(502.)),np.stack([f_c,UP,r_c]),(34,20,46)),8),V(-50,465,-70),V(100,535,70),2.6,mat,'torso',name='yoke',lw=.6,grp=9805,tb=tb)
        X=tunic(G,TR,lambda a:526-10*np.exp(-(np.angle(np.exp(1j*a))/.5)**2),350,mat,off0=3.5,off1=7,ease=1.05,slack=1.05,n=7,depth=3.,seed=7,grp=9805,lw=1.15,steps=60,nu=130,nv=40,calm=(2.9,.5),bag=(6.,6.,16,1.4,(1.0,)),tb=tb,wear=.3)
        for p in G.B.P: # its foot goes in under the belt, and stays there
            if p['name']=='shirt': c=TR.c(p['V'][:,1]);p['V']=c+(p['V']-c)*(1-.12*ss(362,352,p['V'][:,1]))[:,None]*V(1,0,1)+0*UP;p['V'][:,1]=c[:,1]
        # it is crossed over: the near front's edge runs slantwise down to the belt, bound and sewn
        t=np.linspace(0,1,50);a=lerp(.62,.10,t);h=lerp(500,356,t);c=TR.c(h);D=nrm(TR.pt(a,h)-c);R=taut(hug(G,('torso',),c,D),4,False,2);P=c+D*(R+.8)[:,None];G.tube(P,3.6,mat,'torso',rb=1.5,up=D,exp=4,m=12,name='hem',lw=.9,tb=tb+.06,wr=.3)
        for i in range(0,49,2): e=nrm(np.cross(D[i],P[min(i+1,49)]-P[i-1 if i else 0]));G.tube(P[[i,i+1]]+D[[i,i+1]]*.4-e*6*np.sign(e[0])*1.,.55,mat,'torso',m=5,lw=.12,name='stitch',tb=.1,tint=0)
        return
    mat,tb=DCOAT,0.   # cut close, padded over the breast, closed with small buttons
    def fn(U,V_): a=U*2*np.pi;h=526-8*np.exp(-(np.angle(np.exp(1j*a))/.5)**2)-(526-351)*V_;w=np.angle(np.exp(1j*(a-.30)));return TR.pt(a,h,2.6+1.5*np.sin(h*.17+2.2*np.sin(a*2+1))*ss(415,362,h)*(.6+.4*np.sin(a*3))+1.3*np.sin(a*4+h*.02)-1.7*np.exp(-(np.abs(w)/.035)**2)+3.2*ss(392,352,h))
    X,_=G.sheet(fn,180,60,2.8,mat,'torso',out=TR.out,closed=True,name='jerkin',uvs=(330,180),lw=1.15,tb=tb)
    G.sheet(lambda U,V_:TR.pt(U*2*np.pi,510+24*V_,2.2+1.5*V_),80,10,2.4,mat,'torso',out=TR.out,closed=True,name='stand',uvs=(160,24),lw=1.,tb=tb)
    for h in np.arange(502,352,-13.5): button(G,TR,.30-.0,h,5.6,'torso')
    for a0,a1,h0,h1 in ((1.75,1.35,500,352),): # the side seam
        t=np.linspace(0,1,40);A=lerp(a0,a1,t);h=lerp(h0,h1,t);P=TR.pt(A,h,4.4);G.tube(P,1.,mat,'torso',m=6,lw=.45,name='seam',tb=tb-.05)
def button(G,T,a,h,off,bone,r=3.): G.ball(T.pt(np.array(a),np.array(float(h)),off),(r,r,r*.62),BRASS,bone,ax=T.ax(np.array(a),np.array(float(h))),nu=14,nv=8,lw=.55,name='button',tb=-.08)
def skirts(G,name):
    """the coat below the belt: open in front, on its own bone, in two layers that part where it turns from us, so that the forward leg stands between them"""
    be=name=='elementalist';nu,nv=190,60;a0,a1=(.10,2*np.pi-.62) if be else (.36,2*np.pi+.34);u=np.linspace(0,1,nu);a=a0+(a1-a0)*u;v=np.linspace(0,1,nv)[:,None]
    if be: t=np.clip((1.55-a)/(1.55-a0),0,1);hem=112+6*np.sin(a*2+.7)+3*np.sin(a*5+1)+(206*t**1.12);mat,tb,lin,ltb=TWOOL,0.,DRED,-.03
    else: hem=128+4*np.sin(a*2+.5)+2*np.sin(a*5+1)+16*np.exp(-((a-a0)/.12)**2);mat,tb,lin,ltb=DCOAT,0.,VIOLET,-.18;t=0*a
    H=354+(hem-354)*v;spread=(0 if be else .08)*np.exp(-((a-a0)/.35)**2);A=np.broadcast_to(a,H.shape)+spread*v;fw=0*a if be else ss(2*np.pi-.35,2*np.pi+.1,a);A=A-fw*.10*v**1.5
    X,o=overall(TS,A,H,3+3*v,body=lambda p:LEGS(p,.90),lift=4.,smooth_=(2.,3.))
    X=heavyfolds(X,o,10,19. if be else 15.,.036 if be else .034,seed=6 if be else 9,top=.12 if be else .06,drift=.012,at=(.19,.262,.35,.445,.50,.585,.68,.79,.90,.96) if be else (.12,.205,.30,.39,.47,.55,.64),start=(0.,0.,.12) if be else (.10,.16,.22));D_=heavyfolds.D
    if be: # where the corner is drawn up the cloth hangs in swags across, deepest near the tuck
        s=v*(1+.25*t);X=X+o*((5.5*np.sin(s*13+a*2.2)*ss(0,.2,v)*(1-.4*v))*t**.8)[...,None]
    X[3:]=soft(press_out(X[3:],lambda p:LEGS(p,.92),3.));X=X-o*(fw*7.)[None,:,None]
    if not be: X[3:]=soft(press_out(X[3:],lambda p:LEGS(p,.98),4.),.8,.6)
    COATS['skirt']=X;n0=len(G.B.P)
    ed=nrm(X[:,0]-X[:,2])*1.1
    if be: # three pieces side by side, parted in its two deepest folds; what is behind them hangs still
        iN=int(np.nonzero(np.sin(a+np.radians(8))>=0)[0][-1])+3;c1,c2=round(.262*(nu-1)),round(.35*(nu-1));panels(G,X,TS.out,(0,c1,c2,iN,nu-1),('coat_a','coat_b','coat_c','skirt_f'),(1,0,1,0),3.2,mat,under=40,up=2,lw=1.2,lining=lin,tb=tb)
        for b_,q in (('coat_a',.13),('coat_b',.30),('coat_c',.46)): PIVS[b_]=X[0,round(q*(nu-1))]-UP*4
        P=X[:,0]+ed+nrm(TS.out(X[:,0]))*-.6;bt=lambda i,j:X[-1,i:j]+o[-1,i:j]*.3
        for q,b_ in ((np.vstack([P,bt(1,c1+1)]),'coat_a'),(bt(c1,c2+1),'coat_b'),(bt(c2,102),'coat_c')): G.tube(q,2.3,mat,b_,m=10,lw=.7,name='hem',tb=tb+.08,wr=.5)
        for b_,q in (('coat_a',(.02,.258)),('coat_b',(.268,.344)),('coat_c',(.356,.52))): hemmed(G,X,b_,mat,row=-3,out=TS.out,tb=-.02,cols=q)
    else:
        iN=int(np.nonzero(np.sin(a+np.radians(8))<0)[0][0])+2;iG=int(np.argmin(np.abs(a-(2*np.pi-1.15))));panels(G,X,TS.out,(0,iN,iG),('skirt','skirt_f'),(1,0),3.2,mat,up=2,lw=1.2,lining=lin,tb=tb);P=X[:,0]+ed+nrm(TS.out(X[:,0]))*-.6;G.tube(P,2.3,mat,'skirt',m=10,lw=.7,name='hem',tb=tb+.08,wr=.5);hemmed(G,X,'skirt',mat,row=-3,out=TS.out,tb=-.02,cols=(.02,.52))
        # its other front hangs from the far thigh and goes forward with it, the knee always under it; it runs on under the near front as far as the side
        j=int(np.argmin(np.abs(a-1.75)));q_=np.arange(1,j);Xu=X[:,q_]-o[:,q_]*np.minimum(q_*1.2,6.)[None,:,None];Xu=Xu+(Xu[:1]-Xu)*(.05*ss(0,8,q_.astype(float)))[None,:,None];XF=X[:,iG-3:];XG=np.concatenate([XF,Xu],1);cloth(G,XG,3.2,mat,'skirt_g',TS.out,up=2,lw=1.2,tb=tb,name='skirt',grp=9893);hemmed(G,XG,'skirt_g',mat,row=-3,out=TS.out,tb=-.02,cols=(.02,.5))
        cloth(G,XG[:10]-np.concatenate([o[:,iG-3:],o[:,q_]],1)[:10]*6.,3.2,mat,'skirt_h',TS.out,up=2,lw=1.2,tb=tb,name='skirt',grp=9893);H_=J['thigh_f'];PIVS['skirt_g']=H_.copy();hem_=lambda q:148.5+12*(1-np.sqrt(np.clip(1-(np.maximum(q[:,0]-76,0)/14.)**2,0,1)))-q[:,1];ic=G.B.bn.index('skirt_g');[clipped(G,z,(lambda q:hem_(q)+2.) if z['name']=='stitch' else hem_) for z in [z for z in G.B.P if z['W'][:,ic].mean()>.5]]   # what stays under the belt when it goes
        from scipy.spatial import cKDTree
        w_=np.clip(D_/9.,-.5,1.)*.75-.9*ss(.84,1.,v)+.5*np.exp(-((v-.50)/.12)**2)*np.exp(-((u[None]-.16)/.05)**2);t_=cKDTree(X.reshape(-1,3))   # rubbed on the ridges and over the knee, dirty at the hem
        for p in G.B.P[n0:]:
            if p['name']=='skirt': p['wr']=w_.ravel()[t_.query(p['V'])[1]]
        at,_=on_grid(X);q=np.linspace(0,1,70);P=at(np.full(70,.252)+.004*np.sin(q*5),.02+.95*q);n_=nrm(TS.out(P));G.tube(P+n_*.8,1.2,mat,'skirt',m=6,lw=.55,name='seam',tb=.02);s_=nrm(np.cross(np.gradient(P,axis=0),n_));[G.tube(P[[k,k+1]]+n_[[k,k+1]]*1.+s_[[k,k+1]]*3.4,.55,THREAD,'skirt',m=5,lw=.12,name='stitch',tb=-.30,tint=0) for k in range(2,67,2)]   # the side seam
    if not be: iS=G.B.bn.index('skirt');G.B.P[:]=[p for p in G.B.P if not (p['name']=='skirt lining' and p['W'][:,iS].mean()>.5)]   # it came through the cloth in the deep folds
    for p in G.B.P[n0:]:
        if p['name']=='skirt lining': p['tb']=p['tb']+(ltb-tb)
    if be:
        H_=J['thigh_n'];follow(G,'coat_c',lambda c:c[:,1]-H_[1]-4,'coat_l',9890,(H_-UP*16,-UP,18));PIVS['coat_l']=H_.copy()   # goes back with the thigh under it
        H_=J['thigh_f'];follow(G,'skirt_f',lambda c:np.maximum(np.maximum(c[:,1]-H_[1]-38,-48-c[:,0]),(c[:,0]-28)*1.1+c[:,1]-318),'coat_f',9895);without(G,'skirt','skirt_f',lambda c:np.maximum(24-c[:,0],c[:,1]-400));PIVS['coat_f']=H_.copy();leg_=lambda q:q[:,0]-np.where(q[:,1]>170,32+(302-q[:,1])*.4545,92-(170-q[:,1])*.38);ic=G.B.bn.index('coat_f');[clipped(G,z,leg_) for z in [z for z in G.B.P if z['W'][:,ic].mean()>.5]]   # and its other front with the far one
        at,fr=on_grid(X);N_=('fire','frost','lightning','water','toxin','void')   # sewn all round by the man himself, one for each course, no two at a height
        for i,(n,c_) in enumerate(zip(N_,((51,236),(23,164),(-26,140),(-80,138),(-111,143),(37,200)))):
            d_=np.hypot(X[:,:102,0]-c_[0],X[:,:102,1]-c_[1])-X[:,:102,2]*.05;c=X[:,:102].reshape(-1,3)[d_.argmin()];b_=last(G,'skirt',('coat_a','coat_a','coat_b','coat_l','coat_l','coat_a')[i]);F_=facing(X,V(c_[0],c_[1],c[2]),14.+1.2*np.sin(i*3+1) if i<3 else 12.5 if n=='void' else 11.,n,i)
            if n=='void': sewn(G,b_,F_[:1],1.2,INKS[n],dash=(5.5,.9),name='sign',tb=.16);sewn(G,b_,F_[1:],.8,INKS[n],name='sign',tb=.16)   # a narrow solid wedge, point down: neither a ball (an eye was read in it) nor a letter
            else: z_=sewn(G,b_,F_,(1.12,1.35,1.9,.92,1.12)[i] if n!='lightning' else [2.5]*(len(F_)-1)+[1.9],INKS[n],dash=None if n=='lightning' else (5.5,.9),name='sign',tb=.04)
            if n=='lightning': sewn(G,z_,[taper_(q,3.) for q in F_[:-1]],1.05,WHITE_HOT,name='heart',tb=.06)
        q=np.linspace(.03,.53,160);L_=np.linalg.norm(np.diff(X,axis=0),axis=2).sum(0);[sewn(G,last(G,'skirt',b_),[at(q,1-45/np.interp(q,u,L_))],.75,HEMP,dash=(5,3.5),tb=-.05) for b_ in ('coat_a','coat_b','coat_l')]
        for x,y,z,r_,k in ((-106,112,40,30,.75),(-66,108,70,30,.7),(-22,110,84,32,.75),(20,118,84,26,.7),(-92,142,50,16,.45),(-34,146,80,18,.45)): G.stain(V(x,y,z),r_,.2,k,1)
        for a_,h_,r_,k in ((.98,128,13,.85),(.80,142,10,.75),(1.16,120,12,.8),(.66,158,7,.6),(1.06,150,8,.55),(.88,164,5,.45)): G.stain(TS.pt(np.array(a_),np.array(float(h_)),6.),r_,.1,k,2)   # singed from the hem upward
        patch(G,X,.305,.52,.027,.070,'coat_b',BOOTL,seed=4,tb=-.34)
    else:
        for h in np.arange(330,250,-14.): button(G,TS,.36+.16*(354-h)/226+.11,h,8.,'skirt')
        for x,y,z,r_,k in ((-70,126,40,20,.6),(-20,126,70,24,.6),(30,128,70,20,.55)): G.stain(V(x,y,z),r_,.2,k,1)
def nrm_path(c,R,q): return np.array([np.asarray(c,float)+V(x*R,y*R,0) for x,y in q])
def facing(X,c,R,name,seed,ring=(.35,5.6),span=.56):
    """the paths of a sign as seen from in front, laid back onto the grid X: on the side of a fold it keeps its shape"""
    from scipy.spatial import cKDTree
    f=smoothgrid(X,X.shape[1],X.shape[0]);U,V_=np.meshgrid(np.linspace(0,span,900),np.linspace(.35 if span<1 else 0,1,420));P=f(U,V_).reshape(-1,3);d=np.hypot(P[:,0]-c[0],P[:,1]-c[1])<R*1.6;P=P[d&(P[:,2]>c[2]-34)];out=[];t=cKDTree(P[:,:2])
    P_=sign(name,(np.asarray(c,float),V(1,0,0),V(0,1,0)),R,ring=ring,seed=seed);P_=P_[-1:]+[nrm_path(c,R,((x,.60),(x*.12,-.66))) for x in np.linspace(-.27,.27,11)]+[nrm_path(c,R,((-.27,.60),(.27,.60)))] if name=='void' else P_[:1]+P_[2:] if name=='fire' else [nrm_path(c,R,((.26,.62),(-.24,.02),(.12,.08),(-.20,-.62))),P_[-1]] if name=='lightning' else P_   # void is a wedge and fire one flame: else a Z and an M were read in them
    for p in P_:
        l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];q=np.linspace(0,l[-1],max(int(l[-1]),4));p=np.stack([np.interp(q,l,p[:,k]) for k in range(3)],1);w,i=t.query(p[:,:2],k=8);z=np.where(w<2.5,P[i][...,2],-1e9).max(1);ok=z>-1e8
        if ok.sum()>1: out.append(np.c_[p[ok][:,:2],z[ok]])
    return out
def patch(G,X,u,v,wu,wv,bone,mat,seed=1,tb=0.):
    """a patch sewn on a garment's grid, uneven, with coarse stitches over its edge"""
    at,_=on_grid(X);f=smoothgrid(X,X.shape[1],X.shape[0]);j=np.random.default_rng(seed).random(4)*6
    def fn(U,V_): a=U*2-1;b=V_*2-1;uu=u+wu*(a*(1+.10*np.sin(b*2+j[0]))+.06*np.sin(b*3+j[1]));vv=v+wv*(b*(1+.10*np.sin(a*2+j[2]))+.06*np.sin(a*3+j[3]));return f(uu,vv)
    Q=fn(*np.meshgrid(np.linspace(0,1,20),np.linspace(0,1,20)));n=nrm(np.cross(Q[10,12]-Q[10,8],Q[8,10]-Q[12,10]));n=n if n[2]>0 else -n;Y,N=G.sheet(lambda U,V_:fn(U,V_)+n*2.6,20,20,1.2,mat,bone,out=n,name='patch',lw=.9,tb=tb,uvs=(30,30))
    for i,k,di,dk in [(i,0,0,1) for i in range(1,19,3)]+[(i,19,0,-1) for i in range(1,19,3)]+[(0,i,1,0) for i in range(2,19,3)]+[(19,i,-1,0) for i in range(2,19,3)]: a=Y[k+2*dk,i+2*di];o=nrm(Y[k,i]-a);G.tube(np.array([a+n,Y[k,i]+n*1.3,Y[k,i]+o*3.4-n*1.]),.75,BLACK,bone,m=5,lw=.15,name='stitch',tint=0)
# ------------------------------------------------------------------------------------------------ arms
def turnback(G,E,W,t0,t1,r0,r1,bone,mat,lin=DRED,seed=1,tb=0.,sag_=3.5,rag=1.):
    """a sleeve's end turned back over itself: one deep cuff that shows the lining, its mouth open round the arm. t0 its loose edge up the arm, t1 the fold nearest the hand"""
    d=nrm(W-E);L=np.linalg.norm(W-E);f=perp(V(0,.02,1),d);s=np.cross(d,f);rg=np.random.default_rng(seed);p=rg.random(4)*6;q=np.array([0,.22,.34,.42,1.])   # inside, up to the fold, round it, back along the outside
    def fn(U,V_):
        a=U*2*np.pi;t=np.interp(V_,q,[t1-.16,t1-.015,t1+.01,t1-.01,t0]);R=np.interp(V_,q,[r1-6,r1-3,r1,r1+3,r0+6.5]);w=np.interp(V_,q,[0,.4,.6,1,1]);sag=sag_*w*np.cos(a-np.arctan2(-s[1],-f[1]))
        c=E+d*(L*t+(2.5*np.sin(a*2+p[0])+1.6*np.sin(a*3+p[1]))*w*rag)[...,None];return c+(f*np.cos(a)[...,None]+s*np.sin(a)[...,None])*(R+sag+(1.3*np.sin(a*4+p[2])+.8*np.sin(a*7+p[3]))*w*rag)[...,None]
    X,_=G.sheet(fn,80,34,2.,lin,bone,out=lambda P:P-E-np.outer((P-E)@d,d),closed=True,name='cuff',uvs=(150,40),lw=1.1,tb=tb);e=X[-1];G.tube(np.vstack([e,e[:1]]),1.5,mat,bone,m=7,name='hem',lw=.5,tb=.05,cap=False);return X
def arms(G,name):
    S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];S2,E2,W2=J['upperarm_f'],J['forearm_f'],J['hand_f'];d2=nrm(E2-S2);b=nrm(S-E)+nrm(W-E);b2=nrm(S2-E2)+nrm(W2-E2)
    if name=='elementalist':
        mat,tb=TWOOL,0.;whole_arm(G,S,E,W,'n',k=.90,kf=.96,bare=.58);end_within(G,E,W,'forearm_n',9700+G.B.bn.index('hand_n')%2);G.sj=getattr(G,'sj',[])+[(E,32.,9700+G.B.bn.index('hand_n')%2)];over=22.;d=nrm(E-S);n=float(np.linalg.norm(E-S));end=.60;L=over+n*end;s=np.linspace(0,L,25);r=np.where(s<over,31*np.sqrt(np.clip(1-(1-s/over)**2,.004,1)),np.interp(s,[over,over+n*.30,L],[31,30.5,28]))   # sleeve turned back above the elbow: the arm that burns is bare from there
        sleeve(G,[S-d*over,S,lerp(S,E,end)],list(r),('upperarm_n',),(),mat,ease=1.08,slack=1.07,body=[lambda p:TR.sd(p)-6],nv=54,nu=60,seed=5,tb=tb,wear=.3,ends=(1.,1.),folds=1.4,round_=.3,lw=1.15,g=.42,steps=60,th=2.4,grp=9807,even=(.62,.80),made=(('pull',.30,.95,V(-.5,.2,.8),3.2,.5),('pull',.28,.85,V(.6,.1,.7),2.8,-.4),('ring',.60,.92,2.4,2)))
        turnback(G,S,E,.42,.74,28.,29.5,'upperarm_n',mat,seed=3,rag=1.3)
        for t,z,y,r_,k in ((.62,34,0,8,.8),(.56,31,14,10,.7),(.50,36,-6,6,.6)): G.stain(lerp(S,E,t)+V(6,y,z),r_,.1,k,2)   # scorched at the mouth
        G.tube(np.array([lerp(E2,W2,t) for t in (.78,.92,1.03)]),[13.6,11.6,11.],TAN,'forearm_f',rb=[12.6,10.6,10.],m=26,name='wrist',lw=.6,grp=8991,tint=.04)   # not 'arm': the mend at the elbow took its colour onto the sleeve
        sleeve(G,[S2-d2*4+r_c*6,E2,lerp(E2,W2,.90)],[28,29,27.5,24.5,21,16.5,14.5],('upperarm_f','forearm_f'),(.56,),mat,elbow=E2,root=.98,round_=.42,joint=1.08,knee=1.10,ease=1.08,slack=1.06,seed=6,nv=60,tb=tb+.06,lw=1.15,g=.42,steps=60,th=2.4,over=4,ends=(1.05,1.03),made=(('bend',.56,b2,2.,3),('ring',.70,.88,1.4,2),('pull',.15,.55,V(-.3,-.6,.6),3.,-.5)))
        end_within(G,E2,W2,'forearm_f',9806,k=.12);turnback(G,E2,W2,.72,.965,15.5,14.6,'forearm_f',mat,lin=mat,seed=4,tb=.10,sag_=.8,rag=.5);return   # a narrow cuff, close round the wrist
    mat,tb=DCOAT,0.;P,el=near_arm(.88);d=nrm(E-S);over=24.;P=np.vstack([P[0]-d*over,P]);l=np.linalg.norm(np.diff(P,axis=0),axis=1);LL=l.sum();el=float(l[:3].sum()/LL);q=np.linspace(0,LL,30);RR=np.where(q<over,26*np.sqrt(np.clip(1-(1-q/over)**2,.004,1)),np.interp(q,np.array([over,over+30,over+60,l[:3].sum(),l[:3].sum()+30,LL]),[25.5,27.5,27.,25.,24.5,20.]))
    for e,w,q in ((E,W,'n'),(E2,W2,'f')): G.tube(np.array([lerp(e,w,t) for t in (.80,.92,1.03)]),[14.,12.5,11.8],FAIR,'forearm_'+q,rb=[12.5,11.2,10.6],m=26,name='arm',lw=1.,grp=9700+G.B.bn.index('hand_'+q)%2,tint=.04)
    sleeve(G,P,list(RR),('upperarm_n','forearm_n'),(el,),mat,elbow=E,grp=9807,body=[lambda p:TR.sd(p)-5],joint=1.0,knee=1.16,ease=1.07,slack=1.03,seed=5,nv=74,tb=tb,ends=(1.,1.03),lw=1.15,g=.30,steps=60,th=2.2,over=4,wear=.35,made=(('ring',.80,.94,1.6,2),('pull',.14,.50,V(-.2,.7,.6),2.6,.5),('pull',.16,.5,V(-.3,-.5,.7),2.,.6)))
    end_within(G,E,W,'forearm_n',9807);turnback(G,E,W,.60,.93,20.5,18.5,'forearm_n',mat,seed=3,lin=DCOAT,tb=.04,sag_=1.2,rag=.6)
    sleeve(G,[S2-d2*4+r_c*6,E2,lerp(E2,W2,.88)],[28,29,27,24,21.5,18.5,16.5],('upperarm_f','forearm_f'),(.57,),mat,elbow=E2,root=.98,round_=.42,joint=1.08,knee=1.10,ease=1.08,slack=1.08,seed=6,nv=60,tb=tb+.06,lw=1.15,g=.42,steps=60,th=2.2,over=4,ends=(1.05,1.03),made=(('bend',.57,b2,2.2,3),('ring',.74,.92,1.8,2),('pull',.15,.55,V(-.3,-.6,.6),3.,-.5)))
    end_within(G,E2,W2,'forearm_f',9806,k=.12);turnback(G,E2,W2,.58,.92,18.5,17.5,'forearm_f',mat,seed=4,lin=DCOAT,tb=.08,sag_=1.2,rag=.6)
def stained(G,H,n,mats,l,seed,clean=None):
    """ink_tips(), dulled: years old, the skin's own warmth in it; one finger nearly worn clean; the nails only a tint"""
    rootless(G,n);k=len(G.B.P);ink_tips(G,H,n,mats=mats,l=l*.72,seed=seed,nails=False);q=[p for p in G.B.P[k:] if p['name']=='ink']
    for i,p in enumerate(q): p['tb']=p['tb']-.36-.06*np.sin(i*2.1+seed);p['wr']=p['wr']*0
    for i,(p,(c,m)) in enumerate(zip(q,zip(list(H['chains'])+[H['thumb']],mats))): # along lightning's finger runs its heart
        if m=='lightning' and i!=clean: (a,_),(b,R)=c[-2],c[-1];d=nrm(b-a);s=nrm(np.cross(d,V(0,0,1)));t=p['V']@d;t0,t1=t.min(),t.max();z=inlay(G,p,lambda v:np.maximum(np.abs((v-b)@s-.16*R*np.sin(v@d*1.1+seed))-.30*R*ss(t0+.5,t0+3.5,v@d)*ss(t1-.2,t1-2.5,v@d),.1-nrm_z(v,b,d,s)),WHITE_HOT,tb=p['tb'][0]+.60,name='heart',lift=.3)
    if clean is not None: G.B.P[:]=[p for p in G.B.P if p is not q[clean]]   # this one has worn off
    for p in G.B.P[n:k]:
        if p['name']=='nail': p['tb']=p['tb']-.22
WHITE_HOT=69
def taper_(q,k):
    """a path cut short by k units at both ends: the heart stays inside its edge"""
    l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(k,l[-1]-k,max(int(l[-1]),6));return np.stack([np.interp(t,l,q[:,i]) for i in range(3)],1)
def nrm_z(v,b,d,s):
    """how far v lies on the side of a finger that is turned to us"""
    n=np.cross(s,d);n=n if n[2]>0 else -n;return (v-b)@n
def rootless(G,k):
    """fingers and palm of the hand made since piece k in one group: no line cuts across their roots; between the fingers it stays, by the depth"""
    q=G.B.P[k:];g=next(p['grp'] for p in q if p['name']=='palm')
    for p in q:
        if p['name'] in ('finger','thumb'): p['grp']=g
def hand_open(G,name):
    be=name=='elementalist';n=len(G.B.P);W=J['hand_n'];m=nrm(V(.93,.20,.22) if be else V(.62,.22,.75));H=hand(G,W,m,V(.10,-1,-.06),1,'hand_n',sc=1.06,mat=TAN if be else FAIR,flex=((4,34,28),(0,30,28),(6,36,30),(16,44,34)) if be else ((16,30,22),(12,26,20),(18,28,22),(26,32,24)),spread=(15,4,-8,-21) if be else (9,2,-5,-13),thumb=((46,26),18,16) if be else ((38,30),16,14));stained(G,H,n,mats=('fire','lightning','frost','void','water') if be else ('void','frost','toxin','lightning','fire'),l=9.,seed=2 if be else 5,clean=3 if be else 2);return H
# ------------------------------------------------------------------------------------------------ the base
def head_base(G,name):
    H=Head(G,V(28,575,8),46,pitch=2,sc=.96,skin=TAN,age=.55,frown=.75,open=.70,nose=1.06,nose_w=1.22,hump=1.1,crook=2.2,jaw=1.16,chin=1.05,brow=1.35,cheek=1.02,hollow=.05,lips=.9);H.meshed(1.15 if FINE else 1.6,grp=9702);calm_face(H,110);under_neck(H,J['head'],'nape',grp=9702);H.eyes(look=(-20,-1));H.lines(eyes=0.);[H.stroke([(37.5,-6.2,z*7.6),(36,-8.4,z*12),(33,-8.6,z*17.5)],.55,-.12) for z in (1,-1)];[H.stroke(q_,w_,-.12,off=.6) for q_,w_ in (([(29,-2.4,21.6),(25.5,-4.2,25.),(21,-7.6,27.6)],.60),([(28.6,-.9,21.9),(25.4,.2,25.2),(22.6,.6,26.8)],.42))];H.brows(HBROWN,w=1.25,lift=-.8)
    # hair: thick, pushed back by the heat of his own work, some of it burnt short
    H.cap(HBROWN,lambda p:H.hair_edge(p,peak=5.),off=lambda p:1.+(1.2+3.6*ss(-4,14,p[...,0]))*ss(0,-10,H.hair_edge(p)),to=(-44,20,0));r=np.random.default_rng(4);F=[]
    for i in range(56):
        a=(i+.5)/56*2-1;t=abs(a);q=V(*[np.interp(t,[0,.25,.45,.62,.80,1],z) for z in ([41,36,27,18,14,11],[28,30,28,19,14,9])],np.sign(a)*np.interp(t,[0,.25,.45,.62,.80,1],[0,12,22,26,28,29.5]));F.append(q+V(0,r.random()*5*(t<.5),0))
    F+=[q+V(-9-6*r.random(),7+4*r.random(),0)*(1 if abs(q[2])<20 else .4) for q in F[8:48]];u=np.linspace(0,1,14)
    for q in F: l=.32+.2*r.random();e=lerp(q,V(-40,34+14*r.random(),q[2]*.5+r.normal()*6),l);p=lerp(q,e,u[:,None])+V(0,1,0)*np.outer(np.sin(u*np.pi)*3,1).ravel()[:,None];H.lock(H.out(p,np.interp(u,[0,.25,.75,1],[-1.8,3.4,3.6,2.5])),np.array([.12,1.5,2.4,1.7,.15]),np.array([.2,1.2,1.8,1.,.2]),HBROWN,m=7,lw=.30,grp=910,name='lock',tb=.02+r.normal()*.07)
    for z,y in ((9,31),(13,30),(-3,31)): # a few fall forward again
        q=np.array([(36,y+6,z),(43,y+1,z*1.1),(44.5,y-8,z*1.2),(41.5,y-15-3*r.random(),z*1.45)]);H.lock(H.out(spline(q,12),np.linspace(2.5,1.2,12)),[1.6,1.7,1.1,.12],[1.2,1.1,.7,.15],HBROWN,m=7,lw=.42,grp=911,name='lock',tb=.03)
    H.beard(HBROWN,length=11.,point=3.,n=120,grey=None,cheek=-6.5,thick=2.6,lipgap=1.4);H.moustache(HBROWN,w=14.5,curl=-1.,thick=1.5,tb=-.04)
    G.stain(H.P(34,17,12),9,.2,.35,2)   # soot on the brow
    hood(H,BOOTL,DRED,edge=((-92,64),(-76,54),(-67,40),(-59,28),(-38,14),(-10,6),(18,8),(42,14),(66,20)),peak=((-32,30,0),(-66,8,0),31.,13.),tb=-.22,joint=(J['head'],44.),nape=(38.,41.,-12.))
    for p in G.B.P:
        if p['name']=='hood' and p['mat']==BOOTL: p['wr']=p['wr']-.35
    return H
def on_fold(G,n0,S,d,half=36.):
    """the stitches made since piece n0 once more on the cape's fold over the arm, those within it: the hem's line runs on when it lifts"""
    e=V(-d[1],d[0],0);e=e if e[0]>0 else -e
    for p in G.B.P[n0:]:
        q=p['V'].mean(0)-S
        if abs(q@e)<half and q@d>0: z=dict(p,W=np.zeros_like(p['W']));z['W'][:,G.B.bn.index('cape_n')]=1;G.B.P.append(z)
def cape_base(G,name):
    Q=near_arm(.3)[0];up=lambda p:np.min([sd_cap(p,J['upperarm_f']+V(-2,-2,0),lerp(J['upperarm_f'],J['forearm_f'],.6),40,38),sd_cap(p,Q[0],Q[1],40,42),sd_cap(p,Q[1],lerp(Q[1],Q[2],.6),42,41)],0);x=lambda h:float(TR.x(h));h=[410,440,475,500,518,534,550]
    T2=Trunk(h,[84,88,88,78,60,47,42],[58,60,58,50,43,38,35],x=[x(410)+2,x(440)+2,x(475),x(500),x(518)+1,x(534)+2,x(546)+3],yaw=[36]*7,ex=2.1)
    nu,nv=150,36;a=np.linspace(0,2*np.pi,nu,endpoint=False);v=np.linspace(0,1,nv)[:,None];t=529-15*np.exp(-(np.angle(np.exp(1j*(a-.1)))/.7)**2);rg=np.random.default_rng(3);z=rg.random(40);tear=9*np.interp(np.arange(nu)/nu*39,np.arange(40),z)**3;H=t+(437+9*np.sin(a*2+2.)+4*np.sin(a*3)+tear-t)*v
    X,o=overall(T2,a,H,3+12*v**1.3,body=lambda p:np.minimum(TR.sd(p)-7,up(p)),lift=2.5);X=heavyfolds(X,o,8,7.5,.045,seed=12,closed=True,top=.05,start=(.1,.2,.35),at=(.03,.13,.21,.30,.54,.66,.78,.90));wg=np.linspace(0,1,nv)[:,None]**5*.4+.12*np.exp(-((np.linspace(0,1,nv)[:,None]-.32)/.16)**2)*np.exp(-(np.angle(np.exp(1j*(a-1.7)))/.6)**2)[None]+0*X[...,0]-.35
    halves(G,X,a,36,3.4,BOOTL,'cape','cape_f',T2.out,closed=True,up=2,name='mantle',lw=1.2,lining=DRED,tb=-.22);p=last(G,'mantle','cape');at,fr=on_grid(X,True);S=J['upperarm_n'];d_a=nrm((J['forearm_n']-S)*V(1,1,0));PIVS['cape_n']=S.copy();G.soft=getattr(G,'soft',[])+[('upperarm_n',None,S+d_a*30,d_a,14.,[9807])]
    G.ball(TR.c(np.array(526.))+V(-6,2,0),(31,26,34),BOOTL,'cape_f',name='mantle',lw=1.,tb=-.30)   # what stands up into the hood: when he bows its rim lifts at the nape
    for q in G.B.P:
        if q['name']=='mantle lining': q['tb']=q['tb']+.18
    from scipy.spatial import cKDTree
    i=cKDTree(X.reshape(-1,3)).query(p['V'])[1];p['wr']=wg.ravel()[i];pf=arm_fold(G,p,X,S,J['forearm_n'],'cape_n','cape_u',wide=((46.,50.),(52.,36.)),corner=(22.,8.),fade=(6.,4.))
    n0=len(G.B.P);hemmed(G,X,'cape',BOOTL,row=-3,out=T2.out,tb=.14,cols=(.0,.42),lift=1.2);on_fold(G,n0,S,d_a)
    PIVS['cape']=TR.c(np.array(526.))+V(-2,0,0);PIVS['cape_f']=PIVS['cape'].copy()
    for a_,h_,r_,k in ((2.3,452,18,.35),): G.stain(T2.pt(np.array(a_),np.array(float(h_)),14.),r_,.2,k,2)
def bookhand(G,name):
    """he carries the book upright against his ribs: it stands in his hand, which goes on straight from the forearm under it; four fingers come up over the cover toward us, the thumb lies beyond"""
    W,E=J['hand_f'],J['forearm_f'];n=nrm((W-E)*V(1,0,1)*V(.8,1,1));a=np.cross(UP,n);a=a if a[0]>0 else -a;t,l=np.radians(12),np.radians(7)   # its head leans back to his shoulder and a little out: the hand is turned with it
    u=UP*np.cos(t)-a*np.sin(t);a=a*np.cos(t)+UP*np.sin(t);n2=n*np.cos(l)-u*np.sin(l);u=u*np.cos(l)+n*np.sin(l);sc=1.06
    k=len(G.B.P);H=hand(G,W,n2,-u,-1,'hand_f',sc=sc,mat=TAN,flex=((44,42,8),(36,52,8),(42,46,12),(54,40,14)),spread=(10,3,-4,-13),thumb=((22,52),8,8),tb=.03);stained(G,H,k,mats=('toxin','water','void','frost','lightning'),l=9.,seed=7,clean=2)
    for p in G.B.P[k:]:
        if p['name']=='thumb' or (p['name'] in('nail','crease','ink') and np.min(np.linalg.norm(p['V'].mean(0)-np.array([q for q,_ in H['thumb']]),axis=1))<9): p['W'][:]=0;p['W'][:,G.B.bn.index('thumb_f')]=1   # it lies beyond the book: a layer of its own, drawn before it
    th,wd,hg=24.,62.,80.;c=W+n2*(28.5*sc)+u*(7.5*sc+hg/2)-a*5;part_off(G,'palm',lambda p:np.maximum((c-u*hg/2-p)@u+.8,(p-c)@n2),'thumb_f',9700+G.B.bn.index('hand_f')%2);[q.__setitem__('grp',8990) for q in G.B.P[k:] if q['W'][:,G.B.bn.index('thumb_f')].mean()>.5 and q['name'] in ('palm','thumb')];   # the ball of the thumb stands up beyond the book
    book(G,c,np.stack([a,u,n2]),wd,hg,th);J['book']=c.copy()
def book(G,c,ax,wd,hg,th,bone='book'):
    """two boards in leather with iron corners, five raised bands on the spine (on the side that shows), pages a little in from the edge, a strap round it with a clasp, a boss of six small studs in the middle"""
    a,u,n=ax;hd=np.sign(np.linalg.det(ax));box=lambda q,h,rd=1.:(lambda p:sd_box(p,q,ax,h,rd));lo,hi=c-62,c+62
    for z in (1,-1): G.sdf(lambda p:box(c+n*z*(th/2-1.7),(wd/2,hg/2,1.9),1.2)(p)+.35*np.sin(p@u*.5+3)*.3,lo,hi,1.3,BOOTL,bone,name='board',lw=1.1,tb=.0,wr=-.2)
    G.sdf(box(c+a*1.5,(wd/2-4,hg/2-3.4,th/2-3.2),.6),lo,hi,1.3,RAW,bone,name='pages',lw=.8,tb=.20)
    for x in np.linspace(-th/2+4.4,th/2-4.4,6): # the leaves' edges, at the head and the foot
        for y in (1,-1): G.tube(np.array([c+n*x+u*y*(hg/2-3.1)+a*q for q in np.linspace(-wd/2+8,wd/2-3,8)]),.42,RAW,bone,m=5,lw=.15,name='leaf',tb=-.35,tint=0)
    t=np.linspace(-np.pi/2,np.pi/2,18);G.sheet(lambda U,V_:c-a*(wd/2-3+6.5*np.cos((U-.5)*np.pi))[...,None]+n*((th/2)*np.sin((U-.5)*np.pi))[...,None]+u*((V_-.5)*hg)[...,None],18,24,1.6,BOOTL,bone,out=-a,name='spine',lw=1.1,tb=.0)
    for y in (-.36,-.18,0,.18,.36): G.tube(np.vstack([[c-a*(wd/2-10)-n*(th/2-4)+u*y*hg],[c-a*(wd/2-3+7.2*np.cos(q))+n*(th/2+.4)*np.sin(q)+u*y*hg for q in t],[c-a*(wd/2-10)+n*(th/2-4)+u*y*hg]]),1.7,BOOTL,bone,m=8,lw=.6,name='band ',tb=-.04)
    for x in (1,-1):
        for y in (1,-1): # iron corners, bent round the board's edge, a nail in each
            q=c+a*x*wd/2+u*y*hg/2+n*th/2;P=np.array([[0,0],[15,0],[13,5],[5,13],[0,15]],float);flat(G,q+n*.6,np.stack([-a*x,-u*y,n*(1 if x*y*hd>0 else -1)]),P,.9,IRON,bone,name='corner',lw=.8,tb=.02);G.ball(q-a*x*5-u*y*5+n*2.,(1.9,1.9,1.2),IRON,bone,ax=ax,nu=12,nv=8,lw=.4,name='rivet')
    q=np.linspace(0,2*np.pi,61);cs=lambda w:np.sign(w)*np.abs(w)**.28;o=c+u*4;P=o+np.outer(cs(np.cos(q))*(wd/2+4.),a)+np.outer(cs(np.sin(q))*(th/2+1.6),n);G.tube(P,4.6,DLEATH,bone,rb=1.3,up=nrm(P-o),exp=5,m=12,name='strap',lw=.9,cap=False,wr=.2)
    G.sdf(lambda p:np.maximum(box(o+n*(th/2+3.)+a*13,(7.5,7.,1.6),1.)(p),-(np.linalg.norm(((p-o)@ax.T-np.array([15.,0,th/2+3.]))[:,:2],axis=1)-1.6)),lo,hi,.8,BRASS,bone,name='clasp',lw=.85,tb=-.08)
    for k in range(6): w=k*np.pi/3+.3;G.ball(o-a*9+(a*np.cos(w)+u*np.sin(w))*(11.5)+n*(th/2+.9),(1.9,1.9,1.2),BRASS,bone,ax=ax,nu=12,nv=8,lw=.45,name='stud',tb=-.1) if abs(np.sin(w))*11.5>6 else None
def gear(G,name):
    """broad studded belt; on it the rack of six ink vials, the pomander, the satchel on its strap"""
    at=belt(G,TR,lambda a:346-4*np.cos(a-.4)-2*np.sin(a*2),9.,('torso',)+SK,lift=1.4,th=2.2,buck=.84,size=(10.5,12.),metal=BRASS,mat=DLEATH,tb=.06,mounts=(1.12,1.29,1.46,1.63,1.80,1.97,2.14,2.31),skip=('corner','stitch'))
    # vials: a strap of leather hangs from the belt by three loops; each vial stands in a loop of it, cork up
    a=np.linspace(.92,1.98,60);h=316.-3*np.cos((a-1.4)*2);c=TS.c(h);D=nrm(TS.pt(a,h)-c);R=taut(hug(G,SK+('pelvis',),c,D,skip=('stitch','mount','corner','sign')),4,False,2);P=c+D*(R+2.6)[:,None];G.tube(P,8.,BOOTL,'rack',rb=1.5,up=D,exp=5,m=12,name='rack',lw=.95,tb=-.10,wr=.3)
    for k in [int(np.argmin(np.abs(P[:,0]-x))) for x in P[0][0]+2-(P[0][0]-P[-1][0]+4)*np.array([.34,.61,.88])]: q=P[k]+D[k]*1.8;over(G,q*V(1,0,1)+UP*346,D[k],[q-UP*1-D[k]*1.4,q+UP*8],3.4,'pelvis',name='loop',lw=.8,plumb=False);G.ball(q-UP*3+D[k]*1.5,(2.2,2.2,1.4),BRASS,'rack',ax=np.stack([np.cross(UP,D[k]),UP,D[k]]),lw=.45,name='rivet')
    for i,(n,k) in enumerate(zip(('fire','frost','lightning','water','toxin','void'),[int(np.argmin(np.abs(P[:,0]-x))) for x in P[0][0]+2-(P[0][0]-P[-1][0]+4)*np.array([.06,.24,.41,.60,.77,.94])])):
        q=P[k]+D[k]*7.4;w=[.0,.11,-.07,.05,-.12,.06][i];ax=nrm(UP+np.cross(UP,D[k])*w);f=lambda y:q+ax*y;l=[-3,5,-5,4,-7,0][i]   # five are left of six: one is drunk dry, one has cracked and is stopped with wax
        if n!='void':
            dry=n=='water';G.tube(np.array([f(y) for y in (-19-l,-17.5-l,-14-l,6-l,9-l,11.5-l,13.5-l)]),[3.4,5.2,5.8,5.8,4.6,2.9,3.1],ICE_ if dry else INKS[n],'rack',m=18,name='vial',lw=.85,grp=8600+i,tb=-.62 if dry else -.42 if n!='lightning' else -.34)
            if n=='lightning': e_=np.cross(UP,D[k]);sewn(G,G.B.P[-1],[np.array([f(y)+D[k]*5.7+e_*x for y,x in zip(np.interp(np.arange(0,4.01,.1),range(5),(7.-l,1.5-l,-1.-l,-9.-l,-16.-l)),np.interp(np.arange(0,4.01,.1),range(5),(1.6,-1.7,1.5,-1.3,.5)))])],1.05,WHITE_HOT,name='heart',tb=.34)   # it stands in the glass as it strikes
            G.tube(np.array([f(4-l-(6 if n=='fire' else 0)),f(9-l),f(11.5-l),f(14-l)]),[5.9,4.7,3.1,3.4],ICE_,'rack',m=18,name='glass',lw=.6,tb=-.45)
            if dry: G.tube(np.array([f(y) for y in (-19.2-l,-17.6-l,-15.5-l,-14.6-l)]),[3.5,5.3,5.9,5.95],INKS[n],'rack',m=18,name='vial',lw=.85,grp=8600+i,tb=-.30)
            if n=='toxin': G.tube(np.array([f(9.5-l),f(12-l),f(17-l),f(20-l)]),[4.6,4.9,4.2,2.],RAW,'rack',m=16,name='wax',lw=.7,tb=-.18);e_=np.cross(UP,D[k]);G.tube(np.array([f(6-l)+D[k]*5.6+e_*2,f(0-l)+D[k]*6.+e_*-1.,f(-5-l)+D[k]*6.+e_*1.5,f(-9-l)+D[k]*5.8]),.6,WHITE,'rack',m=5,lw=0,name='mark',tint=0,tb=-.1)
            else: G.tube(np.array([f(13-l),f(18.5-l+i%2)]),[2.6,3.3],HEMP,'rack',m=12,name='cork',lw=.6,tb=.05)
        t=np.linspace(-2.2,2.2,24);e=np.cross(UP,D[k]);G.tube(np.array([P[k]+D[k]*(6.6+6.6*np.cos(z))+e*7.0*np.sin(z)-UP*1 for z in t]),4.6,BOOTL,'rack',rb=1.1,up=np.array([D[k]*np.cos(z)+e*np.sin(z) for z in t]),exp=5,m=10,name='holder',lw=.75,tb=-.04,wr=.3)
    # pomander: a pierced brass ball on a cord round the belt
    q,A=at(.40,1.);n_=V(0,0,1.);b=q*V(1,0,1)-n_*40+UP*292;b=b+n_*(np.nanmax(hug(G,SK+('pelvis',),b+UP*np.linspace(-10,10,5)[:,None],np.repeat(n_[None],5,0),skip=('belt','stitch','rack','vial','glass','cork','holder')))+12.);k_=V(b[0],333.,b[2]);over(G,q,A[2],[k_-UP*2.,k_+UP*4.],1.7,'pelvis',mat=DLEATH,name='thong',rb=1.2,plumb=False,lw=.6);G.ball(k_-UP*1.5,(3.2,3.,3.),DLEATH,'pelvis',nu=14,nv=10,name='thong',lw=.6);[G.tube(np.array([k_-UP*2+V(x*.3,0,.6),lerp(k_,b,.4)+V(x,0,.5),b+UP*14+V(x*.4,0,0)]),1.05,DLEATH,'pomander',m=7,lw=.45,name='cord') for x in (-1.6,1.6)];G.ball(b,10.2,BLACK,'pomander',nu=30,nv=20,name='pomander',lw=1.,tb=.10);G.ring(b+UP*13,A[0],3.4,3.4,1.1,BRASS,'pomander',n=20,m=7,name='ring',lw=.5);PIVS['pomander']=k_-UP*2;PIVS['rack']=P[30]*V(1,0,1)+UP*344
    # a cage of eight upright ribs from pole to pole, a cap above and below, one stone at its foot: nothing across it that could be a mouth, nothing on it that could be an eye
    for z in range(8): w=z*np.pi/8+.11;G.ring(b,V(np.cos(w),0,np.sin(w)),11.,11.,1.05,BRASS,'pomander',n=44,m=7,name='rib',lw=.4,tb=-.04)
    for sg in (1,-1): G.ball(b+UP*sg*9.6,(5.6,2.6,5.6),BRASS,'pomander',nu=20,nv=10,name='cap',lw=.6,tb=-.08)
    G.ball(b-UP*13.6,(2.9,3.4,2.9),INKS['fire'],'pomander',nu=14,nv=10,name='stone',lw=.55,tint=0,tb=.05)
ICE_=12
def satchel(G,name):
    q=TS.pt(np.array(2.28),np.array(262.),19.);A=TS.ax(np.array(2.28),np.array(262.));o=nrm(A[2]*V(1,0,1)*V(1,1,1.6));r=np.cross(UP,o);r=r if r[0]>0 else -r;ax=np.stack([r,UP,o]);G.sdf(lambda p:sd_box(p,q,ax,(37,31,12),7)+.8*np.sin(p@r*.16+p@UP*.09),q-62,q+62,2.,BOOTL,'satchel',name='bag',lw=1.15,tb=-.24,wr=-.2)
    F=lambda U,V_:q+r*((U*2-1)*39)[...,None]+UP*(33-38*V_+6*np.abs(U*2-1)**3*V_+1.2*np.sin(U*7))[...,None]+o*(13.4+2.5*np.sin(V_*np.pi)+.8*np.sin(U*9+V_*3))[...,None];X,_=G.sheet(F,34,16,2.4,BOOTL,'satchel',out=o,name='flap',lw=1.1,tb=-.15,wr=-.15);e=np.vstack([X[:,0],X[-1],X[::-1,-1]]);[G.tube(e[[k,k+1]]*1.+nrm(q-e[k])*4+o*1.6,.55,HEMP,'satchel',m=5,lw=.12,name='stitch',tb=-.1,tint=0) for k in range(2,len(e)-3,2)]
    for x in (0.,): t=q+r*x+o*16.6;G.tube(np.array([t+UP*8,t-UP*4,t-UP*14]),4.,DLEATH,'satchel',rb=1.2,up=o,exp=5,m=12,name='tongue',lw=.8);buckle(G,t-UP*8+o*1.4,np.stack([-UP,r,o]),'satchel',5,6,mat=IRON)
    for x,l,z in ((-24,22,-3),(-12,30,-6),(1,25,-4)): b=q+r*x+UP*22+o*z;d=nrm(UP+r*(-.12+x*.004));G.tube(np.array([b,b+d*l]),5.4,RAW,'satchel',m=16,name='paper',lw=.8,tb=-.05);G.ring(b+d*l,d,3.2,3.2,.7,RAW,'satchel',n=20,m=6,name='roll',lw=.4,tb=-.2);G.ring(b+d*l*.72,d,5.9,5.9,1.,RED,'satchel',n=24,m=6,name='ribbon',lw=.4,tb=-.1)
    a=np.linspace(2.62,-1.0,70);s=(2.62-a)/3.62;h=352+165*np.minimum(s/.86,1)**.9;c=TR.c(h);D=nrm(TR.pt(a,h)-c);R=taut(hug(G,('torso','pelvis'),c,D,skip=('stitch','rack','vial','glass','cork','holder','loop','mount')),4,False,2);P=c+D*(R+2)[:,None];G.tube(P,5.,DLEATH,'torso',rb=1.5,up=D,exp=5,m=12,name='strap',lw=.95,tb=.02,wr=.2);p0=P[0]+D[0]*2.6;G.ring(p0-UP*2,D[0],8.,7.,1.6,IRON,'satchel',n=30,m=8,name='ring',lw=.7);PIVS['satchel']=p0-UP*1
    for x in (-32,32): t=q+r*x+UP*26+o*2;G.tube(spline(np.array([t-UP*8+o*8,t+UP*10+o*2,lerp(t,p0,.6)+o*4,p0-UP*7+o*2.,p0-UP*3-o*2.5]),24),4.,DLEATH,'satchel',rb=1.4,up=o,exp=5,m=12,name='strap',lw=.9,wr=.2);G.ball(t-UP*5+o*11.6,(2.3,2.3,1.4),IRON,'satchel',ax=ax,lw=.45,name='rivet')
# ------------------------------------------------------------------------------------------------ the Prismatic
def head_pris(G,name):
    H=Head(G,V(43,592,8),32,pitch=9,sc=.98,skin=FAIR,age=.95,frown=.45,open=.74,nose=1.24,nose_w=.86,hump=1.7,jaw=.93,chin=1.32,brow=1.15,cheek=1.0,hollow=.15,lips=.62,mouth=-.35);H.meshed(1.15 if FINE else 1.6,grp=9702,beard=.10);calm_face(H,110);under_neck(H,J['head'],'nape',grp=9702,r=20.);H.eyes(look=(-6,0),iris=HGREY,itb=-.1);H.lines(brow=.6,eyes=0.);[H.stroke([(37.5,-6.2,z*7.6),(36,-8.4,z*12),(33,-8.6,z*17.5)],.5,-.12) for z in (1,-1)];[H.stroke(q_,w_,-.12,off=.6) for q_,w_ in (([(28.8,-3.4,21.4),(26.4,-5.4,24.),(23.2,-9.,26.)],.44),([(28.4,-1.2,22.),(25.6,-1.4,25.),(22.4,-2.8,27.)],.34))];H.brows(HGREY,w=1.1,lift=.4);H.ears()
    thinhair(H,HGREY);T=loafhat(H,DLEATH,path=((-2.5,21),(-3.5,51),(-6.5,82),(-13,107),(-24,124)),r=(47.5,5.5),wide=.86,brim=22.,droop=(2.,5.),sag=1.1,tilt=-7.,top=1.,rub=.75,seed=5,tb=-.10);hatband(H,T)
    for x,y,z,r_,k in ((-22,122,10,26,.75),(-2,108,24,18,.6),(-34,96,22,20,.5),(20,60,30,14,.35),(-40,30,34,16,.4)): G.stain(H.P(x,y,z),r_,.5,k,1)   # gone rusty where rain and sun had it
    G.sdf(lambda p:smin(np.maximum(np.abs(sd_ell(p,H.P(-16+0,86,33),np.stack([H.F,H.U,H.R]),(13,10,5))),9.)*0+9.,9.+0*p[:,0],1.),H.P(0,0,0)-3,H.P(0,0,0)+3,2.,FELT,'head',name='none') if 0 else None
    return H
def hatband(H,T):
    """a broad band of dark ribbon round the crown's foot, small brass roundels on it, uneven steps"""
    G=H.G;a=np.linspace(0,2*np.pi,90);C=H.P(-6,34,0);D=[];P=[]
    for q in a: P.append(H.P(-3+48*np.cos(q),31+1.5*np.cos(q+.4)+7*np.cos(q)*-.12,47.5*.86*np.sin(q)))
    P=np.array(P);D=nrm(P-C);R=taut(np.nan_to_num(hug(G,('head',),C,D,only=('hat',)),nan=44.),4);P=C+D*(R+1.)[:,None];G.tube(P,7.2,BLACK,'head',rb=1.3,up=D,exp=5,m=12,name='hatband',lw=.9,cap=False,tb=.35)
    for q in (.22,.88,1.42,2.16,2.72,-.45): i=int((q%(2*np.pi))/(2*np.pi)*89);x=nrm(P[(i+1)%89]-P[i-1]);A=np.stack([x,np.cross(D[i],x),D[i]]);c=P[i]+D[i]*1.6;G.ball(c,(3.7,3.7,2.4),BRASS,'head',ax=A*np.array([[1],[1],[1]]),nu=20,nv=10,lw=.6,name='roundel',tb=-.12)
def thinhair(H,mat,seed=6):
    """thin grey hair to the jaw, combed back over the ear and tucked behind it; the ear stands free"""
    r=np.random.default_rng(seed);H.cap(mat,lambda p:np.maximum(p[...,1]-24,np.maximum(np.where(p[...,1]>4,p[...,0]+7.-.25*(p[...,1]-4),p[...,0]+13),-30-p[...,1])),off=1.6,tb=-.10);u=np.linspace(0,1,18)
    for z in (1,-1):
        for i in range(30): # from the temple, over the ear, down behind it
            v=i/29;a=V(10-20*v,21,z*(29-1*v));b=V(-3-16*v,12-1*v,z*31.5);c=V(-15-11*v,1,z*(31-3*v));d=V(-17-12*v+r.normal(),-20,z*(29.5-6*v));e=V(-15-13*v+r.normal()*2,-22-24*v**1.3-6*r.random(),z*(29-8*v)+r.normal()*1.5);q=spline(np.array([a,b,c,d,e]),18);o=np.interp(u,[0,.15,.6,1],[.2,1.6,2.6,3.2])+.8*r.random();H.lock(np.vstack([H.out(q[:12],o[:12]),q[12:]+(H.out(q[11:12],o[11:12])-q[11:12])]),np.array([.7,1.6,1.7,1.4,.9,.45,.1])*(.7+.5*r.random()),[.5,.9,1.,1.,.8,.2],mat,m=7,lw=.36,grp=960,name='lock',tb=r.normal()*.08)
    for z in (1,-1):
        for i in range(9): v=i/8;q=spline(np.array([(9-9*v,23,z*28),(6-8*v,12,z*29.5),(3.5-6*v,1-3*v,z*30.5),(1.5-4*v,-9-7*r.random()+4*v,z*30.)]),14);H.lock(H.out(q,np.linspace(.9,1.7,14)),np.array([1.3,1.5,1.2,.8,.12]),[.8,.9,.7,.5,.15],mat,m=7,lw=.30,grp=961,name='lock',tb=r.normal()*.07)   # thin before the ear, tapering
    for i in range(34): t=(i+.5)/34*2-1;a=V(-34,20,t*24);e=V(-36+4*abs(t)+r.normal()*2,-53+24*abs(t)**1.4+5*r.random(),t*(24-5*(1-abs(t))));q=spline(np.array([a,V(-42,2,t*24),V(-39,-22,t*24),e]),16);H.lock(H.out(q,np.interp(np.linspace(0,1,16),[0,.2,1],[.3,2.4,4.]) if 0 else np.linspace(.6,3.5,16)),np.array([.8,2.,2.,1.5,.8,.1]),[.6,1.,1.,.8,.5,.15],mat,m=7,lw=.36,grp=960,name='lock',tb=r.normal()*.08-.03)
def mantle(G,name):
    """midnight wool from the shoulders to the calves; its near edge goes down behind the arm"""
    nu,nv=130,70;u=np.linspace(0,1,nu);v=np.linspace(0,1,nv)[:,None];x=lambda h:float(TR.x(h));A0=1.40+.42*ss(0,.22,v)-.32*ss(.15,1,v);A1=4.95-.45*ss(0,.25,v);A=A0+(A1-A0)*u;H=512-(512-108-7*np.sin(u*8))*v
    TM=Trunk([90,200,300,400,470,500,515,530],[104,96,86,78,71,62,53,40],[70,64,56,50,45,42,36,28],Db=[126,112,97,77,57,44,36,28],x=[-22,-18,-12,2,16,20,21,22],yaw=[16,18,21,25,28,28,28,28],ex=2.1)
    X,o=overall(TM,A,H,2.+0*A,body=lambda p:np.minimum(TR.sd(p)-6,TS.sd(p)-12),lift=3.,smooth_=(2.,2.));X=heavyfolds(X,o,8,20.,.05,seed=5,at=(.265,.33,.43,.57,.68,.82,.93),drift=.008,top=.10,start=(0.,0.,.1))
    # its near edge is turned back on itself: the lining shows there as a long uneven band
    k=9;e=X[:,:1]+(X[:,:1]-X[:,1:k+1])*-1.;w=(.35+.65*ss(0,.5,v)+.25*np.sin(v*9));e=X[:,:1]+(X[:,1:k+1]-X[:,:1])*w[...,None]+o[:,1:k+1]*(5.5*np.sin(np.linspace(.3,1.,k)*np.pi*.6))[None,:,None];cloth(G,e,2.6,VIOLET,'mant_b',TM.out,up=2,name='mantle lining',lw=1.1,tb=-.28)
    iN=int(np.nonzero(np.sin(A[-1]+np.radians(16))>=0)[0][-1])+3;c1,c2=round(.075*(nu-1)),round(.265*(nu-1));kw=dict(lining=VIOLET,lw=1.2,up=2,tb=DARK);panels(G,X,TM.out,(0,c2,iN,nu-1),('mant_b','mant_c','back_f'),(2,1,0),3.4,MIDN,under=34,name='mantle',**kw)
    for b_,q in (('mant_b',.14),('mant_c',.33)): PIVS[b_]=X[1,round(q*(nu-1))].copy()
    stars_xy(G,X,last(G,'mantle','mant_b'),((((-80,372),(-88,342),(-81,312),(-94,286)),((0,1),(1,2),(2,3))),(((-86,222),(-100,203),(-94,172),(-110,156),(-83,158)),((0,1),(1,2),(2,3),(2,4)))),((-76,404),(-97,316),(-101,250),(-83,252),(-113,196),(-103,130),(-88,134)))
    [hemmed(G,X,b_,THREAD,row=-4,out=TM.out,tb=-.12,cols=q) for b_,q in (('mant_b',(.012,.258)),('mant_c',(.273,.40)))];[G.stain(V(x,y,z),q,.2,k,1) for x,y,z,q,k in ((-96,112,60,26,.55),(-60,112,84,24,.5),(-120,116,20,20,.5))];return X
def stars(G,X,p,groups,loose=()):
    """constellations sewn in pale thread: few and uneven; dots of several sizes, thin lines that stop short of them"""
    at,fr=on_grid(X);r=np.random.default_rng(3);D=[];R=[];Ln=[]
    for pts,ed in groups:
        S_=[1.9+1.7*r.random() for _ in pts]
        for q,z in zip(pts,S_): D.append(at(*q));R.append(z)
        for i,j in ed: d=np.linalg.norm(at(*pts[i])-at(*pts[j]));t=np.linspace((S_[i]+3)/d,1-(S_[j]+3)/d,40);Ln.append(at(lerp(pts[i][0],pts[j][0],t),lerp(pts[i][1],pts[j][1],t)))
    for q in loose: D.append(at(*q));R.append(1.1+.6*r.random())
    sewn(G,p,Ln,.8,THREAD,dash=(6,1.6),tb=-.02);sewn(G,p,D,R,THREAD,tb=.10,name='star')
    for q,z in zip(D,R): # the largest have four long stitches
        if z>2.9: c,a,b=q[0],V(1,0,0),V(0,1,0);sewn(G,p,[np.array([c-w*z*2.1,c+w*z*2.1]) for w in (nrm(a+b*.3),nrm(b-a*.3))],.5,THREAD,name='star')
def stars_xy(G,X,p,groups,loose=()):
    """constellations placed as we see them (x, y) and laid back onto the mantle's grid; as stars()"""
    from scipy.spatial import cKDTree
    f=smoothgrid(X,X.shape[1],X.shape[0]);Q=f(*np.meshgrid(np.linspace(0,.5,700),np.linspace(.1,1,900))).reshape(-1,3);t=cKDTree(Q[:,:2])
    def at(q): q=np.atleast_2d(np.asarray(q,float));w,i=t.query(q,k=10);z=np.where(w<w[:,:1]+2.,Q[i][...,2],-1e9);return Q[i[np.arange(len(q)),z.argmax(1)]]
    r=np.random.default_rng(3);D=[];R=[];Ln=[]
    for pts,ed in groups:
        S_=[1.8+1.7*r.random() for _ in pts];pts=np.array(pts,float)
        for q,z in zip(pts,S_): D.append(at(q));R.append(z)
        for i,j in ed: d=np.linalg.norm(pts[i]-pts[j]);Ln.append(at(lerp(pts[i],pts[j],np.linspace((S_[i]+3)/d,1-(S_[j]+3)/d,40)[:,None])))
    for q in loose: D.append(at(q));R.append(1.1+.6*r.random())
    sewn(G,p,Ln,.8,THREAD,dash=(6,1.6),tb=-.02);sewn(G,p,D,R,THREAD,tb=.10,name='star')
def collar_pris(G,name):
    Q=near_arm(.3)[0];up=lambda p:np.min([sd_cap(p,J['upperarm_f']+V(-2,-2,0),lerp(J['upperarm_f'],J['forearm_f'],.35),36,35),sd_cap(p,Q[0],Q[1],33,36),sd_cap(p,Q[1],Q[2],36,36)],0);x=lambda h:float(TR.x(h))
    T2=Trunk([440,470,495,515,532,548],[84,86,78,57,42,37],[58,58,50,40,34,31],Db=[52,50,43,34,31,30],x=[x(440),x(470),x(495),x(515),x(532),x(546)],yaw=[28]*6,ex=2.1)
    # its two edges meet at the breast under the clasp, and part from there down
    nu,nv=140,34;v=np.linspace(0,1,nv)[:,None];g0=.03+.62*ss(.18,1.,v)**.9;u=np.linspace(0,1,nu);a=g0+(2*np.pi-2*g0)*u;pt_=np.exp(-(np.minimum(u,1-u)/.03)**2);H=531-19*np.exp(-(np.minimum(u,1-u)/.10)**2)+(452-6*pt_+1.5*np.sin(u*13)-531)*v
    X,o=overall(T2,a,H,3+9*v**1.3,body=lambda p:np.minimum(TR.sd(p)-10,up(p)),lift=2.5);X=heavyfolds(X,o,7,8.,.045,seed=14,top=.05,start=(.1,.25,.35),at=(.10,.19,.28,.60,.70,.80,.90),drift=.01);halves(G,X,a[-1],28,3.2,MIDN,'cape','cape_f',T2.out,up=2,name='mantle',lw=1.2,lining=VIOLET,tb=DARK);S=J['upperarm_n'];d_a=nrm((J['forearm_n']-S)*V(1,1,0));PIVS['cape_n']=S.copy();G.soft=getattr(G,'soft',[])+[('upperarm_n',None,S+d_a*26,d_a,14.,[9807])];arm_fold(G,last(G,'mantle','cape'),X,S,J['forearm_n'],'cape_n','cape_u',wide=((46.,48.),(47.,42.)),long=52.,corner=(18.,10.),fade=(6.,5.))
    p=last(G,'flap','cape_n');stars_xy(G,X,p,((((-13,466),(0,477),(0,497),(28,502)),((0,1),(1,2),(2,3))),),((41,488),(-19,485),(26,475)));n0=len(G.B.P);hemmed(G,X,'cape',THREAD,row=-3,out=T2.out,tb=-.12,cols=(.002,.42),lift=1.2);on_fold(G,n0,S,d_a)
    # standing neck of the same stuff, stiff, open a little in front
    T3=Trunk([500,520,540,560],[50,39,33.5,33],[38,33,30,30],x=[x(500),x(515)+1,x(530)+3,x(540)+3],yaw=[28]*4,ex=2.1);f=lambda U,V_:(lambda q:T3.pt(q,515-9*np.exp(-(np.minimum(U,1-U)/.12)**2)+(47-19*np.exp(-(np.minimum(U,1-U)/.16)**2)+1.2*np.sin(q*3))*V_,4.6+4.*V_**2))(.10+(2*np.pi-.20)*U)
    Y,_=G.sheet(f,110,14,3.,MIDN,'neckband',out=T3.out,name='stand',uvs=(190,30),lw=1.1,tb=DARK+.04);G.tube(np.vstack([Y[:,0],Y[-1],Y[::-1,-1]]),1.5,MIDN,'neckband',m=7,lw=.6,name='hem',tb=DARK+.12)
    # the clasp: two oblong plates of brass, each riveted through its edge of the cloth, held together by a bar pushed down through their knuckles
    c=T2.pt(np.array(.05),np.array(503.),9.);A=T2.ax(np.array(.05),np.array(503.));n=nrm(A[2]+V(-.15,0,.45));A=np.stack([nrm(np.cross(UP,n)),perp(UP,n),n]);D_=lambda x,y,z:c+A[0]*x+A[1]*y+A[2]*z
    for sg in (1,-1):
        G.sdf(lambda p:sd_box(p,D_(sg*9.5,0,-.4),A,(7.2,8.,1.5),1.6),D_(sg*9.5,0,0)-16,D_(sg*9.5,0,0)+16,1.,BRASS,'cape',name='clasp',lw=.85,tb=-.14)
        for y in (-5,5): G.ball(D_(sg*13.2,y,1.2),(1.6,1.6,1.1),BRASS,'cape',ax=A,nu=12,nv=8,name='rivet',lw=.4)
        G.tube(np.array([D_(sg*6.,0,1.3),D_(sg*11.,0,1.3)]),.7,BLACK,'cape',m=6,lw=0,name='mark',tint=0)
    for y in (-6,0,6): G.tube(np.array([D_(0,y-2.2,.8),D_(0,y+2.2,.8)]),2.9,BRASS,'cape',m=14,name='knuckle',lw=.6,tb=-.08)
    G.tube(np.array([D_(0,-12.5,1.),D_(0,12.5,1.)]),1.5,BRASS,'cape',m=10,name='bar',lw=.55,tb=.02);G.ball(D_(0,13.,1.),2.7,BRASS,'cape',nu=14,nv=10,name='knob',lw=.55)
def staffhand(G,name):
    W,E=J['hand_f'],J['forearm_f'];a=nrm(V(-.022,1,0));O,back=hold(E,W,a,-1,ob=14,d=36);n0=len(G.B.P);H_=grip(G,O,a,W,back,'hand_f',7.,sc=1.06,mat=FAIR,ob=14,thumb='over',tb=.03);ink_grip(G,n0,H_);b=O-a*(O[1]-2)/a[1];top=O+a*(642-O[1])/a[1]
    t=np.linspace(0,1,40);G.tube(np.array([lerp(b,top,x) for x in t]),np.interp(t,[0,.55,1],[7.2,6.2,6.8]),OAK,'staff',m=16,name='staff',lw=1.1,tb=-.2);G.tube(np.array([b,b+a*26]),[7.,9.4],STEEL,'staff',m=16,name='ferrule',lw=.9,tb=-.30)
    c=top+a*38;armillary(G,c,a,33.,'staff');J['sphere']=c
def ink_grip(G,n0,H): stained(G,H,n0,mats=('lightning','fire','water','void','toxin'),l=9.,seed=9,clean=1)
def armillary(G,c,a,R,bone):
    """rings of brass joined at the poles; its heart is empty"""
    f=perp(V(.35,0,.94),a);e=np.cross(a,f);p=nrm(a*np.cos(.82)+f*np.sin(.82))   # the meridian stands on the staff and faces us; the horizon hangs in it by two pins and is tipped, so that nothing crosses the heart
    G.ring(c,f,R,R,2.9,BRASS,bone,n=70,rt=1.6,name='meridian',lw=.95,tb=-.06);G.ring(c,p,R-3.,R-3.,5.,BRASS,bone,n=80,rt=1.1,name='horizon',lw=.85)
    w=nrm(a*np.cos(.40)+e*np.sin(.40));z=nrm(w*np.cos(.62)+f*np.sin(.62));h=nrm(np.cross(z,f));G.ring(c,z,R-9.6,R-9.6,1.1,BRASS,bone,n=60,rt=1.7,name='zodiac',lw=.65,tb=-.14)
    for sg in (1,-1): G.ball(c+e*sg*(R),3.2,BRASS,bone,nu=14,nv=10,name='pin',lw=.6);G.tube(np.array([c+h*sg*(R-10.),c+h*sg*(R+.5)]),1.3,BRASS,bone,m=8,name='pin',lw=.45);G.ball(c+h*sg*(R-9.6),2.3,BRASS,bone,nu=12,nv=8,name='pin',lw=.5)
    s=nrm(np.cross(p,f))
    for k in range(24): w=k*np.pi/12;q=c+(s*np.cos(w)+np.cross(p,s)*np.sin(w))*(R-1.);o=nrm(q-c);G.tube(np.array([q-o*(3.2 if k%3 else 5.5)+p*1.2,q+o*2.+p*1.2]),.35,BLACK,bone,m=5,lw=0,name='mark',tint=0)   # the horizon is divided
    G.ball(c+a*(R+4),4.4,BRASS,bone,name='finial',lw=.8);G.tube(np.array([c-a*(R+12),c-a*(R+7),c-a*(R+3),c-a*(R-1)]),[7.6,8.8,6.2,4.6],BRASS,bone,m=18,name='socket',lw=.9,tb=-.08);G.ring(c-a*(R+11),a,8.,8.,1.5,BRASS,bone,n=30,m=7,name='socket',lw=.6)
def gear_pris(G,name):
    """a narrow belt; from it a brass quadrant, its plumb line hanging true"""
    at=belt(G,TR,lambda a:348-4*np.cos(a-.4),6.,('torso',)+SK,lift=1.,taper=.45,buck=1.02,skip=('button','stitch'),tb=.02,mounts=(1.75,1.95));q,A=at(1.30,1.);n=nrm(A[2]*V(1,0,1));r=np.cross(UP,n);r=r if r[0]>0 else -r;b=q*V(1,0,1)+n*3+UP*322
    z=np.nanmax(hug(G,SK+('pelvis',),b-n*50+(UP*np.linspace(-34,6,9)[:,None,None]+r*np.array([-24.,-12,0,12,24])[None,:,None]).reshape(-1,3),np.repeat(n[None],45,0),skip=('belt','stitch','button')));b=b-n*50+n*(z+3.8);w=np.linspace(0,np.pi/2,26);R=34.;t=nrm(-UP*np.cos(.62)+r*np.sin(.62));e=np.cross(n,t)*1.;e=e if e@r<0 else e
    O=np.vstack([[[0,0]],np.c_[np.cos(w-np.pi/4),np.sin(w-np.pi/4)]*R]);hole=np.c_[np.cos(w[::-1]-np.pi/4),np.sin(w[::-1]-np.pi/4)]*(R-9);d=-UP;x=r
    P=np.vstack([[[-4,0]],np.c_[np.cos(w-np.pi/4),np.sin(w-np.pi/4)]*R]);flat(G,b,np.stack([d,x,n if np.cross(d,x)@n>0 else -n]),P,1.3,BRASS,'quadrant',name='quadrant',lw=1.,tb=-.26)
    for z,g_ in enumerate(np.linspace(.10,np.pi/2-.10,13)+.012*np.sin(np.arange(13)*2.7)): y=g_-np.pi/4;c_=np.cos(y)*d+np.sin(y)*x;G.tube(np.array([b+c_*(R-(2.4 if z%4 else 4.2))+n*1.5,b+c_*(R-.6)+n*1.5]),.28,BLACK,'quadrant',m=5,lw=0,name='mark',tint=0)
    e_=nrm(d*np.cos(np.pi/4)-x*np.sin(np.pi/4));f_=nrm(-d*np.sin(np.pi/4)-x*np.cos(np.pi/4))
    for q_ in (9.,R-5.): G.sdf(lambda p:sd_box(p,b+e_*q_+f_*2.4+n*1.,np.stack([e_,f_,n]),(1.7,3.4,1.5),.5),b+e_*q_-8,b+e_*q_+8,.7,BRASS,'quadrant',name='sight',lw=.5,tb=-.05)
    for sg in (1,-1): G.tube(np.array([b+(d*np.cos(np.pi/4)+x*sg*np.sin(np.pi/4))*4+n*1.6,b+(d*np.cos(np.pi/4)+x*sg*np.sin(np.pi/4))*(R-1)+n*1.6]),1.5,BRASS,'quadrant',rb=.7,up=n,m=8,name='edge',lw=.4,tb=.0)
    PIVS['quadrant']=q.copy()
    G.ring(b-d*3.,n,4.2,4.2,1.2,BRASS,'quadrant',n=22,m=7,name='ring',lw=.55);over(G,q,A[2],[b-d*13-n*1.5,b-d*6-n*1.7,b-d*3.6+n*.2,b-d*6+n*2.2,b-d*13+n*2.4],2.6,'quadrant',name='loop',lw=.75,plumb=False);G.tube(np.array([b+n*2.6,b+d*43+n*3.4]),.55,HEMP,'quadrant',m=6,lw=.35,name='line',tb=.1);G.tube(np.array([b+d*(41+y)+n*3.4 for y in (0,3,8,12)]),[1.,3.3,2.4,.3],BRASS,'quadrant',m=12,name='plumb',lw=.6)
FINE=True
PARTS=dict(elementalist=(legs,body,skirts,gear,arms,satchel,cape_base,bookhand,head_base),prismatic=(legs,body,skirts,gear_pris,arms,mantle,collar_pris,staffhand,head_pris))
# each thing's own shade, drawn by lot when it is made (solid.py add, rnd): a piece more or less before it gives all that follow another one, and a violet lining went near black. Held as graded in round 3.
LOT={'elementalist':{('board','book'):(.127,.272),('pages','book'):(.009,),('scalp','head'):(.037,),('beard','head'):(.184,),('hood','head'):(.14,.712),('hood lining','head'):(.045,)},
 'prismatic':{('skirt','skirt_h'):(.668,),('belt','pelvis'):(.917,),('cuff','forearm_n'):(.891,),('cuff','forearm_f'):(.201,),('mantle lining','mant_b'):(.814,.835),('mantle','mant_b'):(.619,),('mantle','mant_c'):(.127,),('mantle lining','mant_c'):(.298,),('mantle','back_f'):(.954,),('mantle lining','back_f'):(0.,),('mantle','cape'):(.823,),('flap','cape_n'):(.823,),('flap','cape_u'):(.823,),('mantle lining','cape'):(.74,),('mantle lining','cape_f'):(.194,),('stand','neckband'):(.937,),('clasp','cape'):(.833,.409),('scalp','head'):(.762,),('brim','head'):(.913,)}}
def lots(M,name):
    """M's things get the shades of LOT, in the order they were made"""
    nm=np.asarray(M['name']).astype(str);bn=[str(q) for q in M['bones']];o,i=np.unique(M['obj'],return_index=True);w=M['W'][M['F'][i,0]].argmax(1);seen={}
    for k,j in zip(o,w):
        q=(nm[k],bn[j]);v=LOT.get(name,{}).get(q)
        if v: n=seen.get(q,0);seen[q]=n+1;M['OB'][k][0]=v[min(n,len(v)-1)]
    for q in LOT.get(name,{}):
        if q not in seen: print('no such thing any more:',q)
def make(name='elementalist'):
    global TR,TS,f_c,r_c,name_;name_=name;PIVS.clear();J.clear();J.update({k:v.copy() for k,v in JP[name].items()});TR,TS=trunk_of(name),coat_of(name);YW=36 if name=='elementalist' else 28;f_c,r_c=fwd(YW),rgt(YW);G=Fig(BONES,31 if name=='elementalist' else 32);T=time.time()
    for p in PARTS[name]: p(G,name)
    P=hand_open(G,name)['P'];G.sj+=[(J['foot_'+q]+fwd(YAW[name][q])*13+UP*4,30.,9900+G.B.bn.index('foot_'+q)%2) for q in 'nf'];G.sj+=[(J['hand_'+q],21.,9700+G.B.bn.index('hand_'+q)%2) for q in 'nf']
    for p in G.B.P:
        if p['mat'] in (TAN,FAIR) or p['name'].endswith('lining') or p['mat'] in (VIOLET,DRED): p['plain']=1   # no weather's brown patches
    M=G.B.pack();shadeless(G,M);M['ST0']=G.st;M['ST']=np.array(G.st or [[0,0,-900,0,1,0,0,0]],np.float32);M['J']={k:v.copy() for k,v in J.items()};M['SOFT']=getattr(G,'soft',[])
    lots(M,name)
    M['PIV']={'sign':P(0,38,0)*V(1,0,1)+UP*(P(0,38,0)[1]+36) if name=='elementalist' else J['sphere']};M['PIV'].update({k:v.copy() for k,v in PIVS.items()});M['J'].setdefault('book',J['hand_f']);limb_light(G,M,flat=True);unshaded(M,[q for q in RIGS[name]['loose'] ]+(['satchel'] if name=='elementalist' else ['cape','cape_f'])+['cape_u']);M['nc']|=np.isin(np.asarray(M['name']).astype(str)[M['obj']],('button',));M['BOX']=dict(elementalist=(-190,250,-20,680),prismatic=(-200,250,-20,765))[name];print(name,'tris',len(M['F']),round(time.time()-T,1),flush=True);return M
_ANK=[('shin_n','foot_n','foot_n',12.),('shin_f','foot_f','foot_f',12.)];_KN=[('shin_n','thigh_n','shin_n',24.),('shin_f','thigh_f','shin_f',24.)]
_FL={p+q:(('sleeve','sleeve joint','arm','cuff'),(-900.,-901.),.93,0.,(900.,899.)) for p in ('upperarm_','forearm_') for q in 'nf'};_FL['skirt_g']=_FL['skirt_h']=(('skirt','hem'),(900.,899.),.72,.0);_FL['book']=(('board','pages','spine','band '),(900.,899.),.62,.05);_FL['skirt_f']=_FL['coat_f']=(('skirt lining',),(900.,899.),1.,-.24);_FL.update({q:(('mantle lining',),(900.,899.),1.,-.20) for q in ('back_f','mant_b','mant_c')});_FL.update({'shin_'+q:(('boot','boot joint'),(82.,64.),.85,.04) for q in 'nf'})   # the crook of an elbow, and the leg of a boot where it stands in the shoe, are not left in the dark they had at rest
HEAVY=dict(g=.30,z=.62,max=14.,i=.5,f=2.4)   # soaked wool to the shins: it lags a little and hangs again
_R=dict(courses=True,seams=True,hair=0.,feather=6.,mend=('sleeve','arm','breeches'),free={'near leg':.8,'far leg':.8,'far':1.,'body':.5},moves={'far':(['far'],['upperarm_f','forearm_f']),'near leg':(['near leg'],['thigh_n','shin_n']),'far leg':(['far leg'],['thigh_f','shin_f'])},tidy=220.,box=(-330.,390.,-30.,830.))
_CAP_H=[(-26,0),(-20,-34),(2,-54),(30,-58),(48,-50),(62,-36),(66,0),(64,26),(56,39),(40,48),(14,49),(-10,42),(-24,20),(-26,0)]   # with the cape's own hem: its corners lie outside the sleeve
_CAP=[(-26,0),(-20,-34),(6,-48),(40,-48),(60,-30),(66,0),(60,26),(46,42),(20,48),(-10,42),(-24,20),(-26,0)]   # the cape's fold over the near arm: units down the arm, units across it
RIGS={'elementalist':dict(_R,key='elementalist',soft=dict(upperarm_n=0.,forearm_n=20.,upperarm_f=0.,forearm_f=20.),crook=dict(forearm_n=13.,forearm_f=13.),soft_at=_ANK+_KN,as_is=[q[:2] for q in _KN],floor=_FL,plain=('nape','head'),loose=dict(coat_a=('skirt','cloth',dict(HEAVY,i=.4,max=10.)),coat_b=('skirt','cloth',dict(HEAVY,max=9.)),coat_c=('skirt','cloth',dict(HEAVY,i=.5,max=9.)),coat_l=('thigh_n','cloth',dict(g=.6,z=.8,max=16.,i=.2,f=6.)),coat_f=('thigh_f','cloth',dict(g=.12,z=.85,max=6.,i=.1,f=8.)),cape=('torso','stiff'),cape_n=('upperarm_n','cloth',dict(CAPE_ARM,max=8.)),cape_f=('torso','stiff'),rack=('pelvis','stiff',dict(max=5.)),pomander=('pelvis','weight',dict(max=24.))),unseen=dict(only=('cape_n','cape_u')),lifted=dict(cape='13_torso',fold='19_cape_n',under='13_cape_u',arm='19_upperarm_n',strip='19_cape_h',bone='cape_n',cap=_CAP_H,inset=4.5,hem=(26.,38.),round=12.,cut=(50.,-44.,1.,.9,8.)),rigbone=dict(cape_u='cape_n',seat='pelvis',thumb_f='hand_f',nape='head',skirt_f='skirt'),group=dict(seat='body',nape='body',cape='body',cape_f='body',satchel='body',skirt='body',skirt_f='body',coat_f='body',cape_n='arm',cape_u='arm',book='far',thumb_f='far'),whole=('03_thigh_n','03_shin_n','04_skirt_a','04_skirt_b','04_skirt_c','04_skirt_l','00_torso','07_rack','07_pomander','01_forearm_f','19_upperarm_n','19_cape_n','13_cape_u','20_forearm_n'),
  order=[('00_torso','cape_f'),('00_skirt','skirt_f'),('00_skirt_b','coat_f'),('02_pelvis','seat'),('02_foot_f','foot_f'),('02_thigh_f','thigh_f'),('02_shin_f','shin_f'),('00_upperarm_f','upperarm_f'),('01_forearm_f','forearm_f'),('15_hand_f','thumb_f'),('16_book','book'),('17_hand_f','hand_f'),('03_foot_n','foot_n'),('03_thigh_n','thigh_n'),('03_shin_n','shin_n'),('04_skirt_b','coat_b'),('04_skirt_a','coat_a'),('04_skirt_c','coat_c'),('04_skirt_l','coat_l'),('05_head','nape'),('05_torso','torso'),('06_pelvis','pelvis'),('07_rack','rack'),('07_pomander','pomander'),('08_satchel','satchel'),('14_head','head'),('13_cape_u','cape_u'),('13_torso','cape'),('19_upperarm_n','upperarm_n'),('19_cape_n','cape_n'),('20_forearm_n','forearm_n'),('24_hand_n','hand_n')]),
 'prismatic':dict(_R,key='elementalist__prismatic',soft=dict(upperarm_n=0.,forearm_n=24.,upperarm_f=0.,forearm_f=20.),crook=dict(forearm_n=13.,forearm_f=13.),soft_at=_ANK+_KN,as_is=[q[:2] for q in _KN],floor=_FL,plain=('nape','head'),loose=dict(skirt_g=('thigh_f','cloth',dict(g=.15,z=.85,max=8.,i=.1,f=8.)),mant_b=('back','cloth',HEAVY),mant_c=('back','cloth',HEAVY),cape_n=('upperarm_n','cloth',dict(CAPE_ARM,max=8.)),quadrant=('pelvis','weight',dict(max=14.)),),unseen=dict(only=('upperarm_n','cape_n','cape_u'),dash=dict(upperarm_n=30.)),opened={'12_upperarm_n':[(44.,439.,19.)]},lifted=dict(cape='13_torso',fold='12_cape_n',under='13_cape_u',arm='12_upperarm_n',strip='12_cape_h',bone='torso',own=True,cap=_CAP,inset=8.,round=17.,front=((45,37),(85,43)),rear=-50.),rigbone=dict(cape_u='cape_n',seat='pelvis',nape='head',cape='torso',cape_f='torso',neckband='torso',back_f='back',staff='hand_f',skirt_f='skirt',skirt_h='skirt'),group=dict(seat='body',nape='body',cape='body',cape_n='arm',cape_u='arm',neckband='body',cape_f='body',back='body',back_f='body',skirt='body',skirt_f='body',skirt_g='far leg',skirt_h='body',staff='far'),whole=('02_thigh_n','02_shin_n','04_skirt','03_skirt','13_back_b','13_back_c','07_quadrant','03_skirt_b','09_forearm_f','12_upperarm_n','12_cape_n','13_cape_u','15_forearm_n'),
  order=[('00_back','back_f'),('00_skirt','skirt_f'),('00_upperarm_f','upperarm_f'),('00_torso','cape_f'),('01_pelvis','seat'),('01_foot_f','foot_f'),('01_thigh_f','thigh_f'),('01_shin_f','shin_f'),('09_forearm_f','forearm_f'),('16_staff','staff'),('11_hand_f','hand_f'),('02_foot_n','foot_n'),('02_thigh_n','thigh_n'),('02_shin_n','shin_n'),('03_skirt_b','skirt_h'),('03_skirt','skirt_g'),('04_skirt','skirt'),('05_torso','torso'),('06_pelvis','pelvis'),('07_quadrant','quadrant'),('13_back_c','mant_c'),('13_back_b','mant_b'),('13_head','nape'),('13_neckband','neckband'),('13_cape_u','cape_u'),('13_torso','cape'),('14_head','head'),('12_upperarm_n','upperarm_n'),('12_cape_n','cape_n'),('15_forearm_n','forearm_n'),('17_hand_n','hand_n')])}
if __name__=='__main__': run(make,sys.argv)
