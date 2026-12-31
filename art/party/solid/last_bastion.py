"""The Last Bastion's own things: the houndskull, the torn company coat, the bound arm, the arrows, the broken banner."""
from bulwark import *
import bulwark as BW
def houndskull(G):
    """A visored bascinet of about 1390. Skull: one piece, its point well back, falling near plumb to the nape and sloping to the brow.
    Visor: hung on side pins; its sights are slits in a raised lip; the snout is a drawn-out cone that begins under the sights and grows out of round
    cheeks in a hollow curve; a toothless mouth slit under it; breaths thick on the right cheek. Mail laced to a leather band by staples."""
    HC=V(62,578,16);yw=14.;pt=np.radians(-9);fh=fwd(yw)*np.cos(pt)+UP*np.sin(pt);rh=rgt(yw);uh=np.cross(rh,fh);uh=uh if uh[1]>0 else -uh
    X=aventail(G,HC-UP*4-fh*3,fwd(yw),rh,pts=1,rim=(46,46),tuck=(2.45,.62,24.))
    out=lambda P:P-HC-uh*((P-HC)@uh)[:,None]
    # skull: rings round an axis that leans back as it rises. front, back, side by height
    hs=np.array([-46,-30,-8,14,36,58,76,90,100,106.]);fr=np.array([43,46,48,48,42,29,13,-4,-19,-29.]);bk=np.array([47,50,53,54,53.5,52,49,44.5,38,31.]);sd=np.array([42,44.5,46.5,46.5,43,36.5,28,18.5,9.5,1.])
    from scipy.interpolate import PchipInterpolator as PI
    Fq,Bq,Sq=PI(hs,fr),PI(hs,bk),PI(hs,sd)
    LOW=.70;up_h=lambda h:np.where(np.asarray(h)>28,28+(np.asarray(h)-28)*LOW,h)   # the skull above the brow, a little lower than it was drawn (Cole, 2026-12-30: less forehead and height)
    def sk(a,h,o=0.):
        a,h=np.broadcast_arrays(np.asarray(a,float),np.asarray(h,float));f_,b_=Fq(h),Bq(h);c=(f_-b_)/2;r=(f_+b_)/2+o;w=ss(20,70,h);q=np.abs(np.abs(a)-0);ridge=3.4*(np.exp(-np.abs(a)/.20)+.8*np.exp(-(np.pi-np.abs(a))/.20))*ss(20,60,h)*(1-ss(98,106,h));return HC+fh*(c+np.cos(a)*(r+ridge))[...,None]+rh*(np.sin(a)*(Sq(h)+o))[...,None]+uh*up_h(h)[...,None]
    A=lambda U:(U*2-1)*np.pi
    tri=lambda x,y:np.clip(-np.maximum.reduce([-y*.9-x*.35-9,y*.75-x*.55-10,x+y*.12-11])/9,0,1)   # one blow, three flat sides
    dent=lambda a,h:-6.5*np.exp(-((a-1.75)/.26)**2-((h-46)/12)**2)-5*tri((a-.9)*46,h-60.)-5*np.exp(-((a-2.4)/.2)**2-((h-2)/11)**2)
    # the face opening is cut from the skull: its front edge rises to the brow
    edge=lambda a:np.where(np.abs(a)<1.32,28.-0*a,28-(28+46)*ss(1.32,1.60,np.abs(a)))
    S_,_=G.sheet(lambda U,V_:(lambda a:(lambda h:sk(a,h,dent(a,h)))(edge(a)+(106-edge(a))*V_**.92))(A(U)),200,72,3.4,STEEL,'head',out=out,closed=True,name='skull',uvs=(300,150),lw=1.3)
    G.ball(HC+uh*up_h(106.)-fh*30,(3.8,5,3.8),STEEL,'head',name='apex',lw=.9)
    G.sheet(lambda U,V_:sk((U*2-1)*1.6,-44+80*V_,-9.),40,14,2,BLACK,'head',out=out,name='dark',lw=0,tint=0)
    axs=lambda P,n:(lambda n_:np.stack([np.cross(uh,n_),uh,n_]))(perp(n,uh))
    # leather band and staples (vervelles) along the lower edge, the cord through them
    ed=np.array([sk(np.array(a),np.array(h),2.4) for a,h in [(a,-39.) for a in np.linspace(np.pi*2-1.7,1.7,36)]]);G.tube(ed,5.4,LEATH,'head',rb=1.9,up=out(ed),exp=5,m=12,name='band',lw=.85)
    P=spline(ed,30);c=[P[i] for i in range(0,30)];G.tube(P+nrm(out(P))*4.6,1.25,HEMP,'head',m=6,name='lace',lw=.5,tb=.1)
    for q in P[::1]: G.ball(q+nrm(out(q[None]))[0]*3.2,(2.5,3.0,3.0),BRASS,'head',ax=axs(q,out(q[None])[0]),lw=.55,name='vervelle')
    # ---- the visor
    snA=nrm(fh*1.0-uh*.10);sh0=-13.  # the snout's axis droops a little; it leaves the face below the sights
    def vz(a,h,o=0.):
        a,h=np.broadcast_arrays(np.asarray(a,float),np.asarray(h,float));t=(h+58)/88;R=57+4*np.sin(np.pi*np.clip(t,0,1))-5*ss(-34,-58,h)+3*ss(8,30,h);Rs=50+2.5*np.sin(np.pi*np.clip(t,0,1))-2*ss(-34,-58,h);c,q=np.cos(a),np.sin(a)
        x=q*Rs;dy=(h-sh0)/np.where(h>sh0,31.,45.);dx=x/52.;d=np.sqrt(dx**2+dy**2);g=np.clip(1-np.sqrt(d**2+.050),0,1)/(1-.2236);sn=41*g**1.0  # a blunt muzzle swelling out of the whole visor (Cole, 2026-12-30: a point read as a spike)
        P=HC+fh*(c*(R+o)-3)[...,None]+rh*(q*(Rs+o))[...,None]+uh*h[...,None];return P+snA[None]*sn[...,None] if P.ndim==2 else P+snA*sn[...,None]
    top=lambda a:27.5-2.2*np.abs(a);bot=lambda a:-60+20*ss(.6,1.6,np.abs(a));am=1.74
    def rows(lo,hi,nu,nv,name,**k):
        return G.sheet(lambda U,V_:(lambda a:vz(a,lo(a)+(hi(a)-lo(a))*V_,1.+dv(a,lo(a)+(hi(a)-lo(a))*V_)))((U*2-1)*am),nu,nv,3.0,STEEL,'head',out=lambda P:P-HC,name=name,uvs=(170,90),lw=1.3,**k)
    dv=lambda a,h:-4.5*np.exp(-((a-.92)/.14)**2-((h+30)/9)**2)-3.5*np.exp(-((a-.42)/.10)**2-((h-0)/7)**2)
    sT=lambda a:19.5-2.2*np.abs(a);sB=lambda a:13.5-2.2*np.abs(a)   # the sight, a finger wide, falling a little to the sides
    # under the sight: cheeks, snout and chin in one plate, fine enough for the point; the mouth is a slit below it
    X,_=rows(bot,sB,260,190,'visor');U_,_=G.sheet(lambda U,V_:(lambda a:vz(a,sT(a)+(top(a)-sT(a))*V_,1.)*(1-(V_*(1-.9*np.abs(U*2-1)**7))[...,None]**.8)+sk(a*1.06,31.+0*a,3.6)*(V_*(1-.9*np.abs(U*2-1)**7))[...,None]**.8)((U*2-1)*am),160,12,3.,STEEL,'head',out=lambda P:P-HC,name='visor brow',uvs=(170,12),lw=.95,tb=.10)
    G.tube(X[0],2.6,STEEL,'head',m=8,name='roll',lw=.8,tb=.06)
    for sg in (1,-1): # the raised lip round each sight
        a=np.linspace(.07,1.18,50);loop=np.vstack([vz(sg*a,sT(a)+1.4,3.6),vz(sg*a[-1:]+sg*.045,(sT(a)+sB(a))[-1:]/2,3.),vz(sg*a[::-1],sB(a[::-1])-1.4,4.4),vz(sg*a[:1]-sg*.045,(sT(a)+sB(a))[:1]/2,4.)]);loop=np.vstack([loop,loop[:1]]);G.tube(loop,2.5,STEEL,'head',m=9,name='lip',lw=.9,tb=.10)
    a=np.linspace(-.42,.42,40);Lp=vz(a,-38-3*np.cos(a*3),1.6);G.tube(Lp,np.r_[.4,np.full(38,2.1),.4],BLACK,'head',rb=1.2,up=out(Lp),m=8,name='mouth',lw=.85,tint=0);G.tube(vz(a,-42.6-3*np.cos(a*3),2.4),1.6,STEEL,'head',m=7,name='lip',lw=.6,tb=.08)
    # breaths: rows bent to the snout's flank, thick on the right, few on the left
    def hole(a,h,r=2.35):
        e=.004;p=vz(np.array(a),np.array(h),1.1);t1=vz(np.array(a+e),np.array(h),1.)-vz(np.array(a-e),np.array(h),1.);t2=vz(np.array(a),np.array(h+.4),1.)-vz(np.array(a),np.array(h-.4),1.);n=nrm(np.cross(t1,t2));n=n if n@(p-HC)>0 else -n;t1=nrm(t1);G.ball(p-n*.4,(r,r,.4),BLACK,'head',ax=np.stack([t1,np.cross(n,t1),n]),lw=.3,name='breath',tint=0,nu=14,tb=-.6);G.ring(p-n*.1,n,r+.25,r+.25,.65,STEEL,'head',n=16,m=5,lw=.2,name='burr',tb=.12)
    for i in range(6):
        h=2-9.0*i
        for j in range(8):
            a=.34+.085*(j+.5*(i%2))+.02*abs(i-2);
            if a<.98-.05*abs(i-2.5) and h>-34: hole(a,h-3.5*(a-.3))
    for a,h in ((-.6,-8),(-.72,-8),(-.6,-18),(-.72,-18)): hole(a,h)
    # the hinge: an arm riveted to the visor, its eye on a pin at the temple, the pull-pin on its chain
    pv=sk(np.array(2.02),np.array(14.),7.);pn=nrm(out(pv[None])[0]);ar=np.array([vz(np.array(a),np.array(h),5.2) for a,h in ((1.26,9),(1.38,10),(1.52,11),(1.66,12))]);ar=np.vstack([ar,pv]);ar=spline(ar,24);G.tube(ar,np.interp(np.linspace(0,1,24),[0,.12,.3,1],[2,6.5,5.4,6.6]),STEEL,'head',rb=2.3,up=out(ar),exp=4,m=14,name='arm',lw=1.05,tb=.04)
    ax=axs(pv,pn);G.ball(pv+pn*2,(9.5,9.5,3.6),STEEL,'head',ax=ax,name='eye',lw=1.05,nu=24);G.ball(pv+pn*5.6,(4.4,4.4,3.2),BRASS,'head',ax=ax,name='pin',lw=.8)
    for i in (3,8): p=ar[i];G.ball(p+nrm(out(p[None])[0])*3,(2.3,2.3,1.8),BRASS,'head',ax=axs(p,out(p[None])[0]),lw=.5,name='rivet')
    G.ball(vz(np.array(.40),np.array(16.),-9.),(4.6,2.6,2),GLOW,'head',ax=axs(pv,fh+rh*.4),lw=0,name='eye',tint=0)
    # hurt: a split in the crown sheeted with lead, a gouge over the brow
    P=np.array([sk(np.array(a),np.array(h),.35) for a,h in zip(np.linspace(1.22,1.9,14),np.linspace(84,54,14)+1.6*np.sin(np.arange(14)*1.3))]);w=np.sin(np.linspace(.03,.8,14)*np.pi)**.8*1.6+.1;G.tube(P,w,BLACK,'head',rb=.45,up=out(P),m=7,name='split',lw=0,tint=0);G.tube(P-uh*(w+.4)[:,None],w*.45+.1,STEEL,'head',rb=.5,m=6,name='split',lw=0,tb=.4,tint=0,grp=902)
    def lead(U,V_): return sk(1.92+(U-.5)*.52,70-24*V_-4*U,3.4+1.2*np.sin(np.pi*U)*np.sin(np.pi*V_))
    G.sheet(lead,22,16,1.8,IRON,'head',out=out,name='lead',uvs=(26,24),tb=.05)
    for a,h in ((1.72,66),(2.12,63),(1.72,51),(2.12,47)): p=sk(np.array(a),np.array(float(h)),6.);G.ball(p,(2.1,2.1,1.6),STEEL,'head',ax=axs(p,out(p[None])[0]),lw=.5,name='rivet')
    P=np.array([sk(np.array(a),np.array(h),1.2) for a,h in zip(np.linspace(.35,1.0,12),np.linspace(40,56,12))]);G.tube(P,np.sin(np.linspace(.06,1,12)*np.pi)*1.9+.2,BLACK,'head',rb=.9,up=out(P),m=6,name='gouge',lw=.6,tint=0)
    G.stain(vz(np.array(.80),np.array(-34.),2.),7,2.6,.85);G.stain(vz(np.array(.22),np.array(-40.),2.),8,2.,.85);G.stain(vz(np.array(.9),np.array(8.),2.),6,2.6)
def tabard(G):
    """the company's coat: linen gone the colour of the road, the abbey door on it, torn from the hem up"""
    r=np.random.default_rng(5);n=120;cut=np.interp(np.linspace(0,1,n),np.linspace(0,1,17),r.random(17))
    def at(a,h,U,lift=0.): f_=ss(372,300,h);o=23+(8.5*np.sin(a*8+1+h*.012)+3.2*np.sin(a*15+h*.03))*ss(512,440,h)*(1-.6*ss(400,370,h))+9.5*np.sin(a*4.6+(h-430)*.016+.4)*ss(508,455,h)*ss(350,385,h)+3.5*np.sin(a*10+h*.02)*ss(500,450,h)*ss(350,380,h)+3.4*np.sin(a*21+1.3*np.sin(h*.03))*np.exp(-((h-349)/30)**2)+f_*(7*np.sin(a*6.5+.4)+3*np.sin(a*13+h*.02))+6*ss(330,230,h);lo=np.interp(h,[340,372,392,440,480,520],[14,18,20.,20.,18.5,16]);o=lo+np.logaddexp(0,(o-lo)/2.2)*2.2;return trunk(a,h,o+lift)   # never into the breastplate
    an=lambda U,V_:-1.05+2.45*U+.05*np.sin(V_*9)*ss(.9,1,U)
    top=lambda a:516-18*np.exp(-(a/.5)**2);hm=lambda U:208+58*np.interp(U,np.linspace(0,1,n),cut)**1.5+26*np.exp(-((U-.63)/.035)**2)*1.6+36*np.exp(-(U/.075)**2);SEAM=lambda a:348-13*np.cos(a)   # it runs under the belt
    # two pieces, parted under the belt: the breast goes with the chest, the skirts with the hips
    def up_(U,V_): a=an(U,V_*.55);h=top(a)+(SEAM(a)-5-top(a))*V_;return at(a,h,U,-22*ss(SEAM(a)+20,SEAM(a)-6,h)*np.clip(np.cos(a),0,1))   # drawn in toward the belt in front, or its corner juts out when he leans back
    def lo_(U,V_): a=an(U,.55+.45*V_);h=SEAM(a)+4+(hm(U)-SEAM(a)-4)*V_;return at(a,h,U)
    G.sheet(up_,n,60,2.2,LINEN,'torso',out=OUT,name='tabard',uvs=(175,165),lw=1.25,tb=-.05);G.sheet(lo_,n,60,2.2,LINEN,'pelvis',out=OUT,name='tabard skirt',uvs=(175,140),lw=1.25,tb=-.05)
    # the door sewn on the breast
    def em(u,h): a=np.asarray(u)/98.*.82+.60;return at(a,np.asarray(h,float)+26,0,1.1)
    t=np.linspace(0,np.pi,24);o=np.vstack([[[-19,425-12]],[[-19,440]],np.stack([-19*np.cos(t),441+27*(1-np.abs(np.cos(t))**2.3)**.8+3*np.exp(-(np.cos(t)/.12)**2)],1),[[19,440]],[[19,425-12]],[[-19,425-12]],[[-19,425-11]]]);o=np.vstack([lerp(o[i],o[i+1],np.linspace(0,1,12 if abs(o[i]-o[i+1]).sum()>9 else 3,endpoint=False)[:,None]) for i in range(len(o)-1)]);G.tube(em(o[:,0],o[:,1]),3.6,RED,'torso',rb=.7,exp=5,up=OUT(em(o[:,0],o[:,1])),m=8,name='device',lw=.6)
    for x in (-9.5,0,9.5): h=np.linspace(414,466-abs(x)*1.25,12);G.tube(em(np.full(12,x),h),2.2,RED,'torso',rb=.7,up=OUT(em(np.full(12,x),h)),m=7,name='device',lw=.4)
    # the belt goes over it again
    bh=lambda a:352-13*np.cos(a)-3;oB=lambda a:np.interp((a+1.6)%6.2832-1.6,[-1.6,-1.15,-.9,1.35,1.62,4.6832],[17,17,33,33,18,17]);P=np.array([trunk(np.array(a),np.array(bh(a)),oB(a)) for a in np.linspace(0,2*np.pi,110)]);G.tube(P,8.2,LEATH,'pelvis',rb=2.6,up=OUT(P),exp=3.2,m=16,name='belt',lw=1.1,cap=False,tb=.03)
    for a in (-.5,-.15,.95,1.36,2.4,2.7): G.ball(trunk(np.array(a),np.array(bh(a)),oB(a)+2.6),(3.4,3.4,2.),BRASS,'pelvis',ax=tn(np.array(a),np.array(bh(a))),lw=.6,name='mount');buckle(G,trunk(np.array(.45),np.array(bh(.45)),36.8),tn(np.array(.45),np.array(bh(.45))),'pelvis',9.5,10.5)
    # mail patched on where a blade went through
    def pat(U,V_): a=.52+(U-.5)*.42;return trunk(a,292-34*V_+3*np.sin(U*8),36+3*np.sin(a*6.5+.4))
    G.sheet(pat,24,20,1.8,MAIL,'pelvis',out=OUT,name='patch',uvs=(44,36),lw=1.)
    # the abbey's door and the dagger hang from it: over its face, round its edge
    BW.hang(G,True,27.);Q_,x_,R_,a_=DAG;k0=len(G.B.P)
    for s_ in (-1,1): over(G,trunk(np.array(a_+.13*s_-.02),np.array(349.),18.),R_[2],[Q_(15)+x_*8.6*s_,Q_(10)+x_*9.4*s_+R_[2]*3],3.8,'pelvis',rb=1.6,exp=4,name='hanger',lw=.85,plumb=False)
    BW.mark(G,'dagger',k0)
    G.stain(trunk(np.array(.6),np.array(306.),30.),11,1.3,.9);G.stain(trunk(np.array(.3),np.array(218.),36.),60,.1,.7,1)
BAND=37   # clean linen torn for it, paler than the coat, so that the arm stands off the chest
def bound_arm(G):
    """the near shoulder's plates are gone: linen round the arm, wet through"""
    S,E=J['upperarm_n'],J['forearm_n'];L=Limb(S+UP*34,E,nrm(f0*.9+r0*.3),r0,[16,36,42,39,35,32],[16,36,43,39,35,32])
    n=96;ph=np.linspace(0,2*np.pi,n,endpoint=False)
    spiral(G,L,.165,.70,10,'upperarm_n',18,mat=BAND,seed=8,wob=.006,lift=.5,rb=1.1,tb=.02,tilt=.05,cross=2,xtilt=.10)
    H_=lambda t,p,l:wrap(G,L,np.full(n,t),ph,'upperarm_n',lift=l,skip=('knot','tail','loose end'),reach=170.)[0][int(p/(2*np.pi)*n)%n]
    k=H_(.40,1.25,3.5);kn=L.ax(.40,1.25)[2];G.ball(k,(8,7,5.5),BAND,'upperarm_n',ax=L.ax(.40,1.25),name='knot',lw=1.)
    k0=len(G.B.P);BW.hang_on(G,'arm_tail',k+kn*3,False)
    for s_,l in ((1,34),(-1,24)): P=spline([k+kn*2,k+kn*6+V(5*s_,-8,0),k+kn*7.5+V(9*s_,-l*.6,0),k+kn*7+V(6*s_,-l,0)],16);G.tube(P,np.linspace(3,6,16),BAND,'upperarm_n',rb=1.3,up=r0,exp=4,m=10,name='tail',lw=.9)
    BW.mark(G,'arm_tail',k0)
    G.stain(H_(.27,1.9,1.),11,1.6,.9);G.stain(H_(.52,2.0,1.),10,1.5)
def arrow(G,tip,d,l,bone,brk=False):
    d=nrm(d);P=np.array([tip+d*t for t in np.linspace(0,l,24)]);G.tube(P,2.7,OAK,bone,m=9,name='shaft',lw=.95,tb=.16)
    if brk: G.tube(np.array([tip+d*(l-1),tip+d*(l+7)+UP*2,tip+d*(l+13)-UP*2]),[2.6,1.7,.3],BONE,bone,m=6,name='break',lw=.7);return
    a=perp(UP,d);b=np.cross(d,a);e=tip+d*l;G.tube(np.array([e-d*5,e+d*2]),[2.9,3.5],BONE,bone,m=10,name='nock',lw=.7)
    for q in (-1,1): G.tube(np.array([e+d*1+a*q*2.2,e+d*7+a*q*2.9]),[1.5,1.1],BONE,bone,m=7,name='nock',lw=.55)
    for k in range(3):
        q=k*2.094+.4;o=a*np.cos(q)+b*np.sin(q);G.sheet(lambda U,V_:e-d*(6+40*U)[...,None]+o*(2+V_*(11.5*(1-U)**.55+1.2*np.sin(U*40)*(V_>.8)))[...,None],40,8,.9,LINEN,bone,out=np.cross(d,o),name='fletch',uvs=(40,12),lw=.8,tb=.05)
    for t in (4,48): G.ring(e-d*t,d,3.,3.,1.,RED,bone,n=16,m=5,name='bind',lw=.35)
def rondel(G):
    """the long dagger at his hip, where the other man has a pouch"""
    k0=len(G.B.P);a=1.86;R=tn(np.array(a),np.array(330.));c=trunk(np.array(a),np.array(326.),31.);d=nrm(-UP*.90-f0*.42+r0*.10);x=np.cross(d,R[2]);P=lambda t:c+d*t
    G.tube(np.array([P(t) for t in np.linspace(6,112,24)]),np.interp(np.linspace(0,1,24),[0,.9,1],[8.6,5.4,3.6]),LEATH,'pelvis',rb=np.interp(np.linspace(0,1,24),[0,1],[4.8,3.2]),up=R[2],m=14,name='sheath',lw=1.1,tb=-.04)
    G.tube(np.array([P(96),P(108),P(117),P(120)]),[6,5.6,4.2,1.5],BRASS,'pelvis',rb=[4.2,4,3.2,1.2],up=R[2],m=14,name='chape',lw=.95)
    for t in (14,44): G.ring(P(t),d,9.4-t*.03,6.2,2.6,BRASS,'pelvis',n=26,m=8,rt=1.5,ref=x,name='locket',lw=.8)
    for t,r in ((2,14.5),(-31,12.5)): G.ball(P(t),(r,3.,r),STEEL,'pelvis',ax=np.stack([x,d,np.cross(x,d)]),nu=34,nv=10,name='rondel',lw=1.05)
    G.tube(np.array([P(t) for t in np.linspace(-1,-29,12)]),[5.0,5.6,6.2,5.6,5.0],OAK,'pelvis',m=12,name='grip',lw=1.,tb=.05);G.ball(P(-35),(4,3.4,4),BRASS,'pelvis',name='button',lw=.7)
    BW.mark(G,'dagger',k0);global DAG;DAG=(P,x,R,a)
def shin_binding(G):
    """the lower strap of the near greave is gone: linen tied over it, and wet"""
    k,a=J['shin_n'],J['foot_n'];L=Limb(k,a,fwd(26),rgt(26),[31,32,30,26,22,22],[31,33,32,27,21.5,21.5],[30,36,38,31,22,22]);n=96;ph=np.linspace(0,2*np.pi,n,endpoint=False)
    spiral(G,L,.45,.72,7,'shin_n',14.5,skip=('knot','tail','loose end','strap','rivet','buckle'),mat=BAND,seed=3,lift=.5,rb=1.0,tilt=.030,cross=2,xtilt=.026,tight=2.6)
    P,_=wrap(G,L,np.full(n,.63),ph,'shin_n',lift=3.4,skip=('knot','tail'));q=P[int(1.25/(2*np.pi)*n)];ax=L.ax(.63,1.25);G.ball(q,(7.5,7,5),BAND,'shin_n',ax=ax,name='knot',lw=1.);G.ring(q+ax[2]*1.5,nrm(ax[0]+ax[1]*.4),6.2,5.6,2.6,BAND,'shin_n',n=22,m=8,name='knot',lw=.75)
    k0=len(G.B.P);BW.hang_on(G,'shin_tail',q+ax[2]*3,False)
    for s_,l in ((1,34),(-1,25)): # its two ends hang plumb before the plate
        T=np.array([q+ax[2]*2,q+V(5*s_,-6,0)+ax[2]*5,q+V(9*s_,-l*.55,0)+ax[2]*7,q+V(7*s_,-l,0)+ax[2]*7.5]);T=spline(T,18);G.tube(T,np.linspace(2.8,5.6,18),BAND,'shin_n',rb=1.2,up=ax[2],exp=4,m=10,name='tail',lw=.9)
    BW.mark(G,'shin_tail',k0)
    for dq,dy,rr,run,k_ in ((1.75,0,8.5,.4,.9),(1.62,5,5.5,.2,.8),(1.86,-4,6,2.6,.85),(1.55,-3,3.5,1.6,.7),(1.98,6,3.,.1,.6)): G.stain(P[int(dq/(2*np.pi)*n)]+UP*dy,rr,run,k_)   # soaked through, not a square
IRON_=STEEL
def banner(G):
    """the company's banner, its pole snapped, lashed to his back"""
    b=trunk(np.array(np.pi+.10),np.array(400.),16.);t=b+V(-26,296,0)+r0*4;d=nrm(t-b);L=np.linalg.norm(t-b);G.tube(np.array([b+d*q for q in np.linspace(-20,L,40)]),6.2,OAK,'back',m=12,name='pole',lw=1.15,tb=.06)
    for i in range(6): q=i*1.05;G.tube(np.array([t-d*4+f0*3*np.cos(q)+r0*3*np.sin(q),t+d*(7+3*i%11)+f0*4*np.cos(q)+r0*4*np.sin(q),t+d*(15+7*i%17)+f0*3*np.cos(q)+r0*3*np.sin(q)]),[3,2,.3],BONE,'back',m=6,name='splinter',lw=.75)
    x=nrm(r0*.55+V(-1,0,0)*.75);c=t-d*42+nrm(np.cross(x,UP))*(np.sign(np.cross(x,UP)[2]))*13;hw=46;G.tube(np.array([c-x*hw*1.12,c+x*hw*1.12]),4.2,OAK,'back',m=10,name='yard',lw=1.1,tb=.06);G.ring(c,nrm(d+x),8,8,2.4,HEMP,'back',n=24,m=7,name='lash',lw=.7);G.ring(c,nrm(d-x),8,8,2.4,HEMP,'back',n=24,m=7,name='lash',lw=.7)
    r=np.random.default_rng(8);n=90;tt=np.interp(np.linspace(0,1,n),np.linspace(0,1,13),r.random(13));nn=nrm(np.cross(x,UP));nn=nn if nn[2]>0 else -nn
    def cl(U,V_): l=104+46*np.interp(U,np.linspace(0,1,n),tt)-34*np.exp(-((U-.72)/.07)**2);y=-4-l*V_;w=2+(3+8*V_)*np.sin(U*11+V_*2.2+.5)+4*np.sin(U*23+1)*V_;return c+x*((U-.5)*2*hw*(1-.10*V_))[...,None]+UP*y[...,None]+nn*w[...,None]
    G.yard=c.copy();k0=len(G.B.P);X,_=G.sheet(cl,n,60,1.8,LINEN,'back',out=nn,name='banner',uvs=(92,140),lw=1.2,tb=-.14)
    for u in np.linspace(.04,.96,7): p=X[0,int(u*(n-1))];G.ring(p+UP*5,x,7,7,1.6,HEMP,'back',n=18,m=6,name='tie',lw=.5)
    f=lambda u,y:cl(np.asarray(.5+u/92.),np.asarray((y-4)/(104+46*np.interp(.5+u/92.,np.linspace(0,1,n),tt)-34*np.exp(-((.5+u/92.-.72)/.07)**2))))+nn*2.2
    t_=np.linspace(0,np.pi,22);o=np.vstack([[[-17,84]],np.stack([-17*np.cos(t_),42-23*(1-np.abs(np.cos(t_))**2.3)**.8-3*np.exp(-(np.cos(t_)/.12)**2)],1),[[17,84]],[[-17,84]]]);o=np.vstack([lerp(o[i],o[i+1],np.linspace(0,1,6,endpoint=False)[:,None]) for i in range(len(o)-1)]);G.tube(f(o[:,0],o[:,1]),2.5,RED,'back',rb=1.1,up=np.broadcast_to(nn,(len(o),3)),m=8,name='device',lw=.55)
    for u in (-8.5,0,8.5): y=np.linspace(20+abs(u)*1.4,82,12);G.tube(f(np.full(12,float(u)),y),1.4,RED,'back',rb=.9,up=np.broadcast_to(nn,(12,3)),m=7,name='device',lw=.4)
    BW.mark(G,'banner',k0);G.stain(c-UP*104+nn*4-x*14,9,2.2,.85)
    # two iron staples riveted to the back plate hold the pole: rope that went behind the arm was tied to nothing (reviewer, seen when the arm lifts)
    ab=np.pi+.10
    for h in (408,486):
        q=b+d*((h-b[1])/d[1]);n_=nrm((q-trunk(np.array(ab),np.array(float(h)),0.))*V(1,0,1));e=np.cross(UP,n_);S_=[trunk(np.array(ab+k*.17),np.array(float(h)),8.5) for k in (-1,1)];S_=S_ if (S_[0]-S_[1])@e<0 else S_[::-1]
        G.tube(spline([S_[0]-n_*3,q-e*10.5-n_*2,q-e*7.6+n_*5.2,q+n_*9.,q+e*7.6+n_*5.2,q+e*10.5-n_*2,S_[1]-n_*3],34),5.6,IRON_,'back',rb=1.9,up=UP,exp=4,m=12,name='staple',lw=.95)
        for k,s_ in ((-1,S_[0]),(1,S_[1])): f_=nrm((s_-V(8,s_[1],0))*V(1,0,1));t_=np.cross(UP,f_);G.tube(np.array([s_+t_*k_*7+f_*(.4) for k_ in (-1,1)]) if 0 else np.array([s_-e*0+t_*x_+f_*.6 for x_ in (-8,8)]),5.6,IRON_,'back',rb=1.6,up=f_,exp=5,name='foot plate',lw=.9);G.ball(s_+t_*np.sign((s_-q)@t_)*4.5+f_*2.6,(2.6,2.6,1.8),STEEL,'back',lw=.5,name='rivet')
def loose_things(G):
    BW.waist(G);BW.mail_panels(G,[('skirt_b',1.35,3.6,1)]);BW.belt_things(G,33.)
    parted(G,next(q for q in G.B.P if q['name']=='tabard skirt'),lambda q:-1.05+2.45*q['uv'][:,0]/175,[('coat_f',-1.5,.80,1),('coat_n',.80,1.8,2)],OUT,grp=9892,whole=[q for q in G.B.P if q['name']=='patch' and q['W'][:,G.B.bn.index('pelvis')].mean()>.5])
    # the skirt's upper edge thins out behind the belt, along it: when he leaned back it stood over the belt as a black torn line
    pj=lambda a,h:(lambda p:np.array([p[0],330+(p[1]-330)])*(4200/(4200-p[2]))+np.array([0,330*(1-4200/(4200-p[2]))]))(trunk(np.array(a),np.array(h),23.));p1,p2=pj(.0,344-13.),pj(.75,344-13*np.cos(.75));w_=nrm(p2-p1);w_=np.array([w_[1],-w_[0]]);w_=w_ if w_[1]<0 else -w_;e_=trunk(np.array(.0),np.array(331.),23.)-UP*BW.LBD   # (he sinks on his knees afterwards)
    if not hasattr(G,'soft'): G.soft=[]
    G.soft+=[('coat_f',None,e_,V(*w_,0),7.,None)]
    for b,a in (('coat_f',.1),('coat_n',1.1)): BW.hang_on(G,b,trunk(np.array(a),np.array(348.),0.)*V(.7,1,.7))
    BW.loosen(G,'dagger','dagger',trunk(np.array(DAG[3]),np.array(349.),18.));BW.loosen(G,'rag','rag',G.rag_at);BW.loosen(G,'wrist','wrist',G.wrist_at);BW.loosen(G,'banner','banner',G.yard)
    for b in ('arm_tail','shin_tail'): BW.loosen(G,b,b,G.loose[b][0])
def dress(G):
    houndskull(G);shin_binding(G);tabard(G);bound_arm(G);banner(G)
    for a,h,d,l in ((2.15,470.,V(-.86,.30,.40),128),(2.16,424.,V(-.90,-.04,.44),140)): # each goes in through the back plate where we can see it
        p=trunk(np.array(a),np.array(h),9.);R=tn(np.array(a),np.array(h));G.ball(p,(6.5,7.5,1.2),BLACK,'torso',ax=R,name='hole',lw=.9,tint=0,tb=-.5);G.ring(p+R[2]*.8,R[2],7.4,8.4,1.7,STEEL,'torso',n=22,m=7,name='burr',lw=.7,tb=.12);arrow(G,p-R[2]*4,d,l,'torso');G.stain(p-UP*7,7,3.,.9)
    arrow(G,V(BW.DC[0]-34,350,BW.DC[2]+38),nrm(V(.34,.38,.86)),40,'door',brk=True)
    # rope round the split door
    for y in (60,250,346):
        for k in (0,8.5): 
            t=np.linspace(0,2*np.pi,72);P=np.array([BW.DC+BW.DW*(np.sign(np.cos(q))*np.abs(np.cos(q))**.22*85)+BW.DN*(np.sign(np.sin(q))*np.abs(np.sin(q))**.35*15)+UP*(y+k+3*np.cos(q))for q in t]);rope(G,P,4.6,'door',lw=.6,closed=True,tb=.08)
        kn=BW.DC+BW.DW*18+BW.DN*18+UP*(y+4);G.ball(kn,(9.5,10,7),HEMP,'door',name='knot',lw=1.);G.ring(kn,nrm(BW.DW+UP*.5),8,8,3.8,HEMP,'door',n=24,m=8,name='knot',lw=.8)
        for s_ in (1,-1): G.tube(spline([kn,kn+BW.DW*6*s_-UP*10+BW.DN*5,kn+BW.DW*9*s_-UP*26+BW.DN*2],12),3.4,HEMP,'door',m=8,name='end',lw=.8)
