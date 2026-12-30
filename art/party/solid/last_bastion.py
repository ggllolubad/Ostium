"""The Last Bastion's own things: the houndskull, the torn company coat, the bound arm, the arrows, the broken banner."""
from bulwark import *
import bulwark as BW
def houndskull(G):
    """A visored bascinet of about 1390. Skull: one piece, its point well back, falling near plumb to the nape and sloping to the brow.
    Visor: hung on side pins; its sights are slits in a raised lip; the snout is a drawn-out cone that begins under the sights and grows out of round
    cheeks in a hollow curve; a toothless mouth slit under it; breaths thick on the right cheek. Mail laced to a leather band by staples."""
    HC=V(62,578,16);yw=14.;pt=np.radians(-6);fh=fwd(yw)*np.cos(pt)+UP*np.sin(pt);rh=rgt(yw);uh=np.cross(rh,fh);uh=uh if uh[1]>0 else -uh
    X=aventail(G,HC-UP*4-fh*3,fwd(yw),rh,pts=1,rim=(46,46))
    out=lambda P:P-HC-uh*((P-HC)@uh)[:,None]
    # skull: rings round an axis that leans back as it rises. front, back, side by height
    hs=np.array([-46,-30,-8,14,36,58,76,90,100,106.]);fr=np.array([43,46,48,48,42,29,13,-4,-19,-29.]);bk=np.array([47,50,53,54,53.5,52,49,44.5,38,31.]);sd=np.array([42,44.5,46.5,46.5,43,36.5,28,18.5,9.5,1.])
    from scipy.interpolate import PchipInterpolator as PI
    Fq,Bq,Sq=PI(hs,fr),PI(hs,bk),PI(hs,sd)
    def sk(a,h,o=0.):
        a,h=np.broadcast_arrays(np.asarray(a,float),np.asarray(h,float));f_,b_=Fq(h),Bq(h);c=(f_-b_)/2;r=(f_+b_)/2+o;w=ss(20,70,h);q=np.abs(np.abs(a)-0);ridge=3.4*(np.exp(-np.abs(a)/.20)+.8*np.exp(-(np.pi-np.abs(a))/.20))*ss(20,60,h)*(1-ss(98,106,h));return HC+fh*(c+np.cos(a)*(r+ridge))[...,None]+rh*(np.sin(a)*(Sq(h)+o))[...,None]+uh*h[...,None]
    A=lambda U:(U*2-1)*np.pi
    dent=lambda a,h:-6.5*np.exp(-((a-1.75)/.26)**2-((h-46)/12)**2)-5*np.exp(-((a-.9)/.24)**2-((h-60)/10)**2)-5*np.exp(-((a-2.4)/.2)**2-((h-2)/11)**2)
    # the face opening is cut from the skull: its front edge rises to the brow
    edge=lambda a:np.where(np.abs(a)<1.32,28.-0*a,28-(28+46)*ss(1.32,1.60,np.abs(a)))
    S_,_=G.sheet(lambda U,V_:(lambda a:(lambda h:sk(a,h,dent(a,h)))(edge(a)+(106-edge(a))*V_**.92))(A(U)),200,72,3.4,STEEL,'head',out=out,closed=True,name='skull',uvs=(300,150),lw=1.3)
    G.ball(HC+uh*106-fh*30,(3.8,5,3.8),STEEL,'head',name='apex',lw=.9)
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
    X,_=rows(bot,sB,260,190,'visor');U_,_=G.sheet(lambda U,V_:(lambda a:vz(a,sT(a)+(top(a)-sT(a))*V_,1.)*(1-V_[...,None]**.8)+sk(a*1.06,31.+0*a,3.6)*V_[...,None]**.8)((U*2-1)*am),160,12,3.,STEEL,'head',out=lambda P:P-HC,name='visor brow',uvs=(170,12),lw=.95,tb=.10)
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
            if a<.98-.05*abs(i-2.5) and h>-44: hole(a,h-3.5*(a-.3))
    for a,h in ((-.6,-8),(-.72,-8),(-.6,-18),(-.72,-18)): hole(a,h)
    # the hinge: an arm riveted to the visor, its eye on a pin at the temple, the pull-pin on its chain
    pv=sk(np.array(2.02),np.array(14.),7.);pn=nrm(out(pv[None])[0]);ar=np.array([vz(np.array(a),np.array(h),5.2) for a,h in ((1.26,9),(1.38,10),(1.52,11),(1.66,12))]);ar=np.vstack([ar,pv]);ar=spline(ar,24);G.tube(ar,np.interp(np.linspace(0,1,24),[0,.12,.3,1],[2,6.5,5.4,6.6]),STEEL,'head',rb=2.3,up=out(ar),exp=4,m=14,name='arm',lw=1.05,tb=.04)
    ax=axs(pv,pn);G.ball(pv+pn*2,(9.5,9.5,3.6),STEEL,'head',ax=ax,name='eye',lw=1.05,nu=24);G.ball(pv+pn*5.6,(4.4,4.4,3.2),BRASS,'head',ax=ax,name='pin',lw=.8)
    for i in (3,8): p=ar[i];G.ball(p+nrm(out(p[None])[0])*3,(2.3,2.3,1.8),BRASS,'head',ax=axs(p,out(p[None])[0]),lw=.5,name='rivet')
    st=sk(np.array(2.62),np.array(8.),4.);G.ball(st,(3.2,3.6,3.),BRASS,'head',ax=axs(st,out(st[None])[0]),lw=.6,name='staple');mid=lerp(pv+pn*6,st,.5)-UP*13+pn*3;ch=spline(np.array([pv+pn*7-UP*3,lerp(pv+pn*7,mid,.6)-UP*5,mid,lerp(st,mid,.6)-UP*3,st+nrm(out(st[None])[0])*2-UP*2]),8)
    for i,p in enumerate(ch): d=nrm(ch[min(i+1,7)]-ch[max(i-1,0)]);G.ring(p,nrm(pn+(uh*.9 if i%2 else 0*uh)),2.6,3.4,.85,STEEL,'head',n=14,m=5,lw=.35,name='chain',ref=d)
    G.ball(vz(np.array(.40),np.array(16.),-9.),(4.6,2.6,2),GLOW,'head',ax=axs(pv,fh+rh*.4),lw=0,name='eye',tint=0)
    # hurt: a split in the crown sheeted with lead, a gouge over the brow
    P=np.array([sk(np.array(a),np.array(h),1.) for a,h in zip(np.linspace(1.15,1.9,14)+.05*np.sin(np.arange(14)*2.2),np.linspace(86,52,14))]);w=np.sin(np.linspace(.06,1,14)*np.pi)**.7*2.6+.2;G.tube(P,w,BLACK,'head',rb=1.,up=out(P),m=7,name='split',lw=.8,tint=0)
    def lead(U,V_): return sk(1.92+(U-.5)*.52,70-24*V_-4*U,3.4+1.2*np.sin(np.pi*U)*np.sin(np.pi*V_))
    G.sheet(lead,22,16,1.8,IRON,'head',out=out,name='lead',uvs=(26,24),tb=.05)
    for a,h in ((1.72,66),(2.12,63),(1.72,51),(2.12,47)): p=sk(np.array(a),np.array(float(h)),6.);G.ball(p,(2.1,2.1,1.6),STEEL,'head',ax=axs(p,out(p[None])[0]),lw=.5,name='rivet')
    P=np.array([sk(np.array(a),np.array(h),1.2) for a,h in zip(np.linspace(.35,1.0,12),np.linspace(40,56,12))]);G.tube(P,np.sin(np.linspace(.06,1,12)*np.pi)*1.9+.2,BLACK,'head',rb=.9,up=out(P),m=6,name='gouge',lw=.6,tint=0)
    G.stain(vz(np.array(.80),np.array(-34.),2.),7,2.6,.85);G.stain(vz(np.array(.22),np.array(-40.),2.),8,2.,.85);G.stain(vz(np.array(.9),np.array(8.),2.),6,2.6)
def tabard(G):
    """the company's coat: linen gone the colour of the road, the abbey door on it, torn from the hem up"""
    r=np.random.default_rng(5);n=120;cut=np.interp(np.linspace(0,1,n),np.linspace(0,1,17),r.random(17))
    def at(a,h,U,lift=0.): f_=ss(372,300,h);o=23+(8.5*np.sin(a*8+1+h*.012)+3.2*np.sin(a*15+h*.03))*ss(512,440,h)*(1-.6*ss(400,370,h))+f_*(7*np.sin(a*6.5+.4)+3*np.sin(a*13+h*.02))+6*ss(330,230,h);lo=np.interp(h,[340,372,392,440,480,520],[14,19,21.5,21.5,20,17]);o=lo+np.logaddexp(0,(o-lo)/2.2)*2.2;return trunk(a,h,o+lift)   # never into the breastplate
    an=lambda U,V_:-1.05+2.45*U+.05*np.sin(V_*9)*ss(.9,1,U)
    top=lambda a:516-18*np.exp(-(a/.5)**2);hm=lambda U:208+58*np.interp(U,np.linspace(0,1,n),cut)**1.5+26*np.exp(-((U-.63)/.035)**2)*1.6;SEAM=349.
    # two pieces, parted under the belt: the breast goes with the chest, the skirts with the hips
    def up_(U,V_): a=an(U,V_*.55);h=top(a)+(SEAM-6-top(a))*V_;return at(a,h,U)
    def lo_(U,V_): a=an(U,.55+.45*V_);h=SEAM+4+(hm(U)-SEAM-4)*V_;return at(a,h,U)
    G.sheet(up_,n,60,2.2,LINEN,'torso',out=OUT,name='tabard',uvs=(175,165),lw=1.25,tb=-.05);G.sheet(lo_,n,60,2.2,LINEN,'pelvis',out=OUT,name='tabard skirt',uvs=(175,140),lw=1.25,tb=-.05)
    # the door sewn on the breast
    def em(u,h): a=np.asarray(u)/98.*.82+.60;return at(a,np.asarray(h,float)+26,0,2.4)
    t=np.linspace(0,np.pi,24);o=np.vstack([[[-19,425-12]],[[-19,425]],np.stack([-19*np.cos(t),438+22*np.sin(t)],1),[[19,425]],[[19,425-12]],[[-19,425-12]],[[-19,425-11]]]);o=np.vstack([lerp(o[i],o[i+1],np.linspace(0,1,12 if abs(o[i]-o[i+1]).sum()>9 else 3,endpoint=False)[:,None]) for i in range(len(o)-1)]);G.tube(em(o[:,0],o[:,1]),2.5,RED,'torso',rb=1.,up=OUT(em(o[:,0],o[:,1])),m=8,name='device',lw=.6)
    for x in (-8,8): h=np.linspace(414,455,12);G.tube(em(np.full(12,x),h),1.4,RED,'torso',rb=.9,up=r0,m=7,name='device',lw=.4)
    # the belt goes over it again
    bh=lambda a:350-5*np.cos(a)-3;oB=lambda a:np.interp((a+1.6)%6.2832-1.6,[-1.6,-1.15,-.9,1.35,1.62,4.6832],[17,17,33,33,18,17]);P=np.array([trunk(np.array(a),np.array(bh(a)),oB(a)) for a in np.linspace(0,2*np.pi,110)]);G.tube(P,8.2,LEATH,'pelvis',rb=2.6,up=OUT(P),exp=5,m=14,name='belt',lw=1.1,cap=False,tb=.03)
    for a in (-.5,-.15,.95,1.25,2.1,2.4,2.7): G.ball(trunk(np.array(a),np.array(bh(a)),oB(a)+2.6),(3.4,3.4,2.),BRASS,'pelvis',ax=tn(np.array(a),np.array(bh(a))),lw=.6,name='mount');buckle(G,trunk(np.array(.45),np.array(bh(.45)),36.8),tn(np.array(.45),np.array(bh(.45))),'pelvis',9.5,10.5)
    # mail patched on where a blade went through
    def pat(U,V_): a=.52+(U-.5)*.42;return trunk(a,292-34*V_+3*np.sin(U*8),36+3*np.sin(a*6.5+.4))
    G.sheet(pat,24,20,1.8,MAIL,'pelvis',out=OUT,name='patch',uvs=(44,36),lw=1.)
    G.stain(trunk(np.array(.6),np.array(300.),30.),12,2.4,.9);G.stain(trunk(np.array(.3),np.array(218.),36.),60,.1,.7,1)
def bound_arm(G):
    """the near shoulder's plates are gone: linen round the arm, wet through"""
    S,E=J['upperarm_n'],J['forearm_n'];L=Limb(S+UP*30,E,nrm(f0*.9+r0*.3),r0,[34,45,44,38,33],[34,45,44,38,33])
    n=96;ph=np.linspace(0,2*np.pi,n,endpoint=False)
    for i in range(10): # turn over turn, down the arm, each lying on the one before
        t=.03+i*.072+(.11 if i%2 else -.07)*(1-.4*(i>7))*np.sin(ph+.6);P,_=wrap(G,L,t,ph,'upperarm_n',lift=1.3,skip=('knot','tail','loose end'),reach=170.);P=np.vstack([P,P[:2]]);up=P-L.c(np.r_[t,t[:2]]);q=np.r_[ph,ph[:2]];G.tube(P,9.6*(1+.10*np.sin(q*2+i))*(.85 if i>7 else 1),LINEN,'upperarm_n',rb=1.8,up=up,exp=3,m=14,name='bandage',lw=1.,tint=.14,tb=.02,cap=False)
    H_=lambda t,p,l:wrap(G,L,np.full(n,t),ph,'upperarm_n',lift=l,skip=('knot','tail','loose end'),reach=170.)[0][int(p/(2*np.pi)*n)%n]
    k=H_(.36,1.35,3.);G.ball(k,(8,7,5.5),LINEN,'upperarm_n',ax=L.ax(.36,1.35),name='knot',lw=1.)
    q=H_(.66,1.0,2.5);G.sheet(lambda U,V_:q+r0*(2+3*np.sin(V_*6))[...,None]+f0*((U-.5)*(12-3*V_)+6*np.sin(V_*4))[...,None]-UP*(V_*46+3*np.sin(U*8)*V_)[...,None],14,30,1.4,LINEN,'upperarm_n',out=r0,name='loose end',uvs=(12,46),lw=1.)
    for s_,l in ((1,34),(-1,24)): P=spline([k,k+V(5*s_,-9,6),k+V(8*s_,-l*.6,4),k+V(4*s_,-l,3)],16);G.tube(P,np.linspace(3,6,16),LINEN,'upperarm_n',rb=1.3,up=r0,exp=4,m=10,name='tail',lw=.9)
    G.stain(H_(.22,1.5,1.),13,2.2,.9);G.stain(H_(.5,1.9,1.),12,1.5)
def arrow(G,tip,d,l,bone,brk=False):
    d=nrm(d);P=np.array([tip+d*t for t in np.linspace(0,l,24)]);G.tube(P,2.7,OAK,bone,m=9,name='shaft',lw=.95,tb=.16)
    if brk: G.tube(np.array([tip+d*(l-1),tip+d*(l+7)+UP*2,tip+d*(l+13)-UP*2]),[2.6,1.7,.3],BONE,bone,m=6,name='break',lw=.7);return
    a=perp(UP,d);b=np.cross(d,a);e=tip+d*l;G.ball(e,(3.4,3.4,4),BONE,bone,name='nock',lw=.7)
    for k in range(3):
        q=k*2.094+.4;o=a*np.cos(q)+b*np.sin(q);G.sheet(lambda U,V_:e-d*(6+40*U)[...,None]+o*(2+V_*(11.5*(1-U)**.55+1.2*np.sin(U*40)*(V_>.8)))[...,None],40,8,.9,LINEN,bone,out=np.cross(d,o),name='fletch',uvs=(40,12),lw=.8,tb=.05)
    for t in (4,48): G.ring(e-d*t,d,3.,3.,1.,RED,bone,n=16,m=5,name='bind',lw=.35)
def rondel(G):
    """the long dagger at his hip, where the other man has a pouch"""
    a=1.86;R=tn(np.array(a),np.array(330.));c=trunk(np.array(a),np.array(352.),30.);d=nrm(-UP*.93-f0*.30+r0*.12);x=np.cross(d,R[2]);P=lambda t:c+d*t
    G.tube(np.array([P(t) for t in np.linspace(6,112,24)]),np.interp(np.linspace(0,1,24),[0,.9,1],[8.6,5.4,3.6]),LEATH,'pelvis',rb=np.interp(np.linspace(0,1,24),[0,1],[4.8,3.2]),up=R[2],m=14,name='sheath',lw=1.1,tb=-.04)
    G.tube(np.array([P(96),P(108),P(117),P(120)]),[6,5.6,4.2,1.5],BRASS,'pelvis',rb=[4.2,4,3.2,1.2],up=R[2],m=14,name='chape',lw=.95)
    for t in (14,44): G.ring(P(t),d,9.4-t*.03,6.2,2.6,BRASS,'pelvis',n=26,m=8,rt=1.5,ref=x,name='locket',lw=.8)
    for t,r in ((2,14.5),(-39,13.5)): G.ball(P(t),(r,3.,r),STEEL,'pelvis',ax=np.stack([x,d,np.cross(x,d)]),nu=34,nv=10,name='rondel',lw=1.05)
    G.tube(np.array([P(t) for t in np.linspace(-1,-37,12)]),[5.2,5.8,6.4,5.8,5.2],OAK,'pelvis',m=12,name='grip',lw=1.,tb=.05);G.ball(P(-43),(4,3.4,4),BRASS,'pelvis',name='button',lw=.7)
    for s_ in (-1,1): G.tube(spline([trunk(np.array(a+.14*s_),np.array(346.),19.),P(16)+x*7*s_+R[2]*2,P(16)+x*8*s_-R[2]*2],10),3.4,LEATH,'pelvis',rb=1.6,up=R[2],exp=4,name='hanger',lw=.85)
def shin_binding(G):
    """the lower strap of the near greave is gone: linen tied over it, and wet"""
    k,a=J['shin_n'],J['foot_n'];L=Limb(k,a,fwd(26),rgt(26),[31,32,30,26,22,22],[31,33,32,27,21.5,21.5],[30,36,38,31,22,22]);n=96;ph=np.linspace(0,2*np.pi,n,endpoint=False)
    for i in range(5): # each turn lies on the plate, and on the turn before it
        t=.50+i*.062+(.045 if i%2 else -.035)*np.sin(ph+.5);P,_=wrap(G,L,t,ph,'shin_n',lift=1.4,skip=('knot','tail'));P=np.vstack([P,P[:2]]);up=P-L.c(np.r_[t,t[:2]]);q=np.r_[ph,ph[:2]];G.tube(P,7.6*(1+.10*np.sin(q*2+i)),LINEN,'shin_n',rb=1.7,up=up,exp=3,m=14,name='binding',lw=1.,tint=.14,cap=False)
    P,_=wrap(G,L,np.full(n,.63),ph,'shin_n',lift=3.4,skip=('knot','tail'));q=P[int(1.25/(2*np.pi)*n)];ax=L.ax(.63,1.25);G.ball(q,(7.5,7,5),LINEN,'shin_n',ax=ax,name='knot',lw=1.);G.ring(q+ax[2]*1.5,nrm(ax[0]+ax[1]*.4),6.2,5.6,2.6,LINEN,'shin_n',n=22,m=8,name='knot',lw=.75)
    for s_,l in ((1,34),(-1,25)): # its two ends hang plumb before the plate
        T=np.array([q+ax[2]*2,q+V(5*s_,-6,0)+ax[2]*5,q+V(9*s_,-l*.55,0)+ax[2]*7,q+V(7*s_,-l,0)+ax[2]*7.5]);T=spline(T,18);G.tube(T,np.linspace(2.8,5.6,18),LINEN,'shin_n',rb=1.2,up=ax[2],exp=4,m=10,name='tail',lw=.9)
    G.stain(P[int(1.75/(2*np.pi)*n)],12,1.8,.9)
def banner(G):
    """the company's banner, its pole snapped, lashed to his back"""
    b=trunk(np.array(np.pi+.10),np.array(400.),16.);t=b+V(-26,296,0)+r0*4;d=nrm(t-b);L=np.linalg.norm(t-b);G.tube(np.array([b+d*q for q in np.linspace(-20,L,40)]),6.2,OAK,'back',m=12,name='pole',lw=1.15,tb=.06)
    for i in range(6): q=i*1.05;G.tube(np.array([t-d*4+f0*3*np.cos(q)+r0*3*np.sin(q),t+d*(7+3*i%11)+f0*4*np.cos(q)+r0*4*np.sin(q),t+d*(15+7*i%17)+f0*3*np.cos(q)+r0*3*np.sin(q)]),[3,2,.3],BONE,'back',m=6,name='splinter',lw=.75)
    x=nrm(r0*.55+V(-1,0,0)*.75);c=t-d*42+nrm(np.cross(x,UP))*(np.sign(np.cross(x,UP)[2]))*13;hw=46;G.tube(np.array([c-x*hw*1.12,c+x*hw*1.12]),4.2,OAK,'back',m=10,name='yard',lw=1.1,tb=.06);G.ring(c,nrm(d+x),8,8,2.4,HEMP,'back',n=24,m=7,name='lash',lw=.7);G.ring(c,nrm(d-x),8,8,2.4,HEMP,'back',n=24,m=7,name='lash',lw=.7)
    r=np.random.default_rng(8);n=90;tt=np.interp(np.linspace(0,1,n),np.linspace(0,1,13),r.random(13));nn=nrm(np.cross(x,UP));nn=nn if nn[2]>0 else -nn
    def cl(U,V_): l=104+46*np.interp(U,np.linspace(0,1,n),tt)-34*np.exp(-((U-.72)/.07)**2);y=-4-l*V_;w=2+(3+8*V_)*np.sin(U*11+V_*2.2+.5)+4*np.sin(U*23+1)*V_;return c+x*((U-.5)*2*hw*(1-.10*V_))[...,None]+UP*y[...,None]+nn*w[...,None]
    X,_=G.sheet(cl,n,60,1.8,LINEN,'back',out=nn,name='banner',uvs=(92,140),lw=1.2,tb=-.14)
    for u in np.linspace(.04,.96,7): p=X[0,int(u*(n-1))];G.ring(p+UP*5,x,7,7,1.6,HEMP,'back',n=18,m=6,name='tie',lw=.5)
    f=lambda u,y:cl(np.asarray(.5+u/92.),np.asarray((y-4)/(104+46*np.interp(.5+u/92.,np.linspace(0,1,n),tt)-34*np.exp(-((.5+u/92.-.72)/.07)**2))))+nn*2.2
    t_=np.linspace(0,np.pi,22);o=np.vstack([[[-17,84]],np.stack([-17*np.cos(t_),46-20*np.sin(t_)],1),[[17,84]],[[-17,84]]]);o=np.vstack([lerp(o[i],o[i+1],np.linspace(0,1,6,endpoint=False)[:,None]) for i in range(len(o)-1)]);G.tube(f(o[:,0],o[:,1]),2.5,RED,'back',rb=1.1,up=np.broadcast_to(nn,(len(o),3)),m=8,name='device',lw=.55)
    for u in (-6,6): y=np.linspace(32,82,12);G.tube(f(np.full(12,float(u)),y),1.4,RED,'back',rb=.9,up=np.broadcast_to(nn,(12,3)),m=7,name='device',lw=.4)
    G.stain(c-UP*104+nn*4-x*14,9,2.2,.85)
    for h in (420,500): P=np.array([trunk(np.array(a),np.array(h+12*np.cos(a)),13.) for a in np.linspace(np.pi-.5,np.pi+.7,16)]);G.tube(P,4,HEMP,'back',m=8,name='cord',lw=.8)
def dress(G):
    houndskull(G);shin_binding(G);tabard(G);bound_arm(G);banner(G)
    for a,h,d,l in ((2.15,470.,V(-.86,.30,.40),128),(2.16,424.,V(-.90,-.04,.44),140)): # each goes in through the back plate where we can see it
        p=trunk(np.array(a),np.array(h),9.);R=tn(np.array(a),np.array(h));G.ball(p,(6.5,7.5,1.2),BLACK,'torso',ax=R,name='hole',lw=.9,tint=0,tb=-.5);G.ring(p+R[2]*.8,R[2],7.4,8.4,1.7,STEEL,'torso',n=22,m=7,name='burr',lw=.7,tb=.12);arrow(G,p-R[2]*4,d,l,'torso');G.stain(p-UP*7,7,3.,.9)
    arrow(G,V(BW.DC[0]-34,350,BW.DC[2]+38),nrm(V(.34,.38,.86)),40,'door',brk=True)
    # rope round the split door
    for y in (60,250,346):
        for k in (0,8.5): 
            t=np.linspace(0,2*np.pi,72);P=np.array([BW.DC+BW.DW*(np.sign(np.cos(q))*np.abs(np.cos(q))**.22*85)+BW.DN*(np.sign(np.sin(q))*np.abs(np.sin(q))**.35*15)+UP*(y+k+3*np.cos(q))for q in t]);G.tube(P,4.0,HEMP,'door',m=9,name='rope',lw=.95,cap=False,tb=.08)
        kn=BW.DC+BW.DW*18+BW.DN*18+UP*(y+4);G.ball(kn,(9.5,10,7),HEMP,'door',name='knot',lw=1.);G.ring(kn,nrm(BW.DW+UP*.5),8,8,3.8,HEMP,'door',n=24,m=8,name='knot',lw=.8)
        for s_ in (1,-1): G.tube(spline([kn,kn+BW.DW*6*s_-UP*10+BW.DN*5,kn+BW.DW*9*s_-UP*26+BW.DN*2],12),3.4,HEMP,'door',m=8,name='end',lw=.8)
