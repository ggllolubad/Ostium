"""Mother Hild's smithy, seen from where you stand at her anvil. Her hide apron-cloth on the left (the company's gear is written on it), the
rune slate on its brackets above, the anvil on its elm stump with the fire pan beside it, the quench tub, and the arms rack on the right.
Left to find: burn holes in the hide on the side toward the fire, a rip at its foot laced shut; six rune beds each cut by a different
hand; the stump's old band and the newer one; a child's horseshoe over the slate; the hammer whose haft she has bound with cord."""
from panels.frame import *
OB=.40
def ob(*ms):
    """seen from a little above: near things stand lower in the picture, and tops show"""
    for m in ms:
        if isinstance(m,(list,tuple)): ob(*m)
        else: m.V[:,1]+=OB*(m.V[:,2]+40)
    return ms
FL=852
def build():
    s=C.Scene(); g=rnd(5); frame(s,dish='iron',seed=3,tone='#553a27',rust=.55,fix='clamp')
    # ---- wall and floor
    s.put(wall(30,80,1570,945,z=-74,course=(44,74),stone=(58,150),joint=7,depth=32,seed=12,tones=('#4a443b','#534a3c','#43413e','#554939','#3e3c3b'),vary=.6,crack=.6,soot=.28,irregular=.8))
    fl=wall(60,-60,1540,230,z=-22,course=(62,92),stone=(90,210),joint=6,depth=24,seed=44,tones=('#4f4a45','#57504a','#46444a'),irregular=.35,bevel=5)
    for m in fl: m.V=np.stack([m.V[:,0],FL-m.V[:,2],m.V[:,1]],1).astype(np.float32); m.F=m.F[:,::-1].copy(); m.move(0,0,-60)
    fl=[m for m in fl if not (m.V[:,0].mean()<540 and m.V[:,2].mean()<78)]        # the hide hangs clear to its foot: no far flags drawn over it
    ob(fl); s.put(fl)
    # ---- the hide, rolled over a pole and laced to it
    pole=tube(curve([(104,142,12),(300,136,14),(514,144,12)],30),np.linspace(9,11,30)*(1+.06*np.sin(np.arange(30)*1.7)),12).setup('oak',tone='#6a4c30',knots=0); s.put(pole)
    for x in (128,496): s.put(tube(curve([(x,118,-34),(x,150,-10),(x,158,14),(x,146,28),(x,132,28)],18),5,9).setup('iron')); s.put(nail(x,112,-36,6,int(x)))
    H=782
    def hide(u,v):
        w0=np.interp(v,[0,.04,.2,.5,.72,.86,1],[122,118,112,116,110,120,142]); w1=np.interp(v,[0,.05,.3,.6,.8,.93,1],[500,506,508,502,508,498,470]); x=w0+(w1-w0)*u; e=np.minimum(u,1-u)
        y=140+v*H-10*np.sin(u*np.pi*3)*(v>.9)*(v-.9)*10+np.where(v>.93,(np.abs(u-.5)*2)**2*-46*(v-.93)/.07,0); side=np.exp(-(e/.055)**2)
        z=-4+17*np.sin(u*30+v*2.6)*side*(.25+.75*v)+12*np.sin(u*9.5+1+v*2.1)*(.25+.75*v)*(1+.5*np.sin(v*9))+5*np.sin(u*57)*np.exp(-v/.05)+7*np.exp(-(v/.03)**2)*2-4*v; return x,y,z,x,y
    hd=sheet(hide,110,190,3.2); hd.dent(1.0,60,3); 
    s.put(hd.setup('leather',tone='#4b301e',crease=.8,worn=.6,gloss=.12,pale='#8c643c',stain=.7))
    for i,x in enumerate(np.linspace(150,476,9)): x+=g.uniform(-7,7); s.put(tube(curve([(x-3,158,8),(x-2,148,22),(x+1,132,20),(x+3,130,4)],14),3.0,7).setup('rope',tone='#7c6540',lay=4))
    # a rip from the foot upward, drawn together with a thong
    s.put(tube(curve([(436,918,4),(431,900,5),(434,884,5),(428,862,4)],16),np.linspace(2.6,.5,16),6,flat=.4).setup('coal',edge=.4))
    for i in range(5): y=868+i*10; x=430+i*1.3; s.put(tube(curve([(x-9,y+3,2),(x-3,y+1,8),(x+4,y-2,8),(x+10,y-4,2)],10),1.7,6).setup('leather',tone='#8a6840',edge=.8))
    # ---- the rune slate on two brackets
    sl=prism(rough_poly([(548,148),(560,139),(900,137),(1046,141),(1052,158),(1050,268),(1036,284),(760,282),(600,285),(552,276)],2.4,9,7,30),26,4,3,L=12); beds=[]
    for i in range(6):
        cx=594+i*82.4; k=rnd(70+i); n=k.integers(9,13); a0=k.uniform(0,6); w,h=k.uniform(29,33),k.uniform(30,34); q=np.array([(cx+np.sign(np.cos(a))*abs(np.cos(a))**.5*w*k.uniform(.93,1.05),211+np.sign(np.sin(a))*abs(np.sin(a))**.5*h*k.uniform(.93,1.05)) for a in a0+np.arange(n)*2*np.pi/n]); b=prism(rough_poly(q,1.6,7,i,12),40,.4,1); b.V[:,:2]=(b.V[:,:2]-[cx,211])*(1+.012*(b.V[:,2:]-20))+[cx,211]; beds.append(b.move(0,0,9+k.uniform(-1.5,1.5)))
    sl=cut(sl,*beds,L=11).dent(.9,30,9); sl.crease=32; s.put(sl.move(0,0,-12).setup('slate',tone='#31353a',chalk=.6,hatch=.8))
    for x in (640,962): s.put(*strap([(x,110),(x,292)],20,z=-38,t=6,seed=int(x),nails=(.04,),tip='')); s.put(prism(rough_poly([(x-11,280),(x+11,280),(x+9,300),(x-9,301)],1,8,int(x)),58,2,2,L=9).dent(.6,10,3).move(0,0,-38).setup('iron'))
    # ---- the anvil: face, table, horn, heel, waist and feet, forged of one lump
    T=598; B=lambda x0,x1,y0,y1,z0,z1,r=4:[(x,y,z,r) for x in (x0+r,x1-r) for y in (y0+r,y1-r) for z in (z0+r,z1-r)]
    top=hull(B(-104,96,0,46,16,104,5),9); horn=hull(B(-120,-96,5,42,22,98,6)+[(-150,16,60,20),(-186,8,60,10),(-206,5,60,4.5)],10); heel=hull(B(90,142,0,20,22,98,4)+B(84,92,0,40,22,98,4),9)
    w1=hull(B(-84,84,42,54,22,98,5)+B(-46,46,82,92,32,88,6),9); w2=hull(B(-46,46,82,92,32,88,6)+B(-56,56,106,112,28,92,5),9); w3=hull(B(-56,56,106,112,28,92,5)+B(-98,98,130,146,14,106,6),9); arch=hull([(x,152,z,20) for x in (0,) for z in (-10,130)],10)
    av=cut(add(top,horn,heel,w1,w2,w3),hull(B(112,125,-20,40,44,57,1),6),arch,L=9).dent(1.1,18,4,3); av.V[:,1]-=1.6*np.sin(np.clip((av.V[:,0]+104)/200,0,1)*np.pi)*-1*(av.V[:,1]<6); av.crease=34
    s.put(*ob(av.move(796,T,0).setup('iron',tone='#3f4148',rust=.34,bright=1.0,size=24,scratch=.9)))
    # ---- the stump: elm, bark still on it low down, one old band and one new, the anvil dogged down with bent spikes
    pr=[(8,0),(76,0),(82,4),(85,14),(84,50),(88,86),(95,112),(97,114)]; st=lathe(pr,72); a=np.arctan2(st.V[:,2],st.V[:,0]); rr=1+.045*np.sin(a*3+1)+.03*np.sin(a*7+2)+.02*np.sin(a*13); st.V[:,0]*=rr; st.V[:,2]*=rr*.92; st.refine(9).dent(2.6,16,5,3,(1,.25,1)); st.rest().restswap((1,0,2))
    s.put(*ob(st.move(800,T+145,60).setup('elm')))
    for yy,t,ru,h in ((16,'#3a3a40',.75,13),):
        n=80; a=np.arange(n)*2*np.pi/n; rr=(1+.045*np.sin(a*3+1)+.03*np.sin(a*7+2)); R=(88 if yy<50 else 91)*rr; s.put(*ob(tube(np.stack([800+R*np.cos(a),T+145+yy+h/2+1.5*np.sin(a*2),60+R*.92*np.sin(a)],1),h/2,8,flat=.42,closed=True,ref=(np.cos(0),0,1)).dent(.8,12,3).setup('iron',tone=t,rust=ru)))
    for x,z in ((-104,96),(104,100)): s.put(*ob(tube(curve([(800+x*.96,T+158,z),(800+x*.98,T+138,z+3),(800+x*.93,T+128,z+2),(800+x*.8,T+127,z)],14),4,8).setup('iron',tone='#33343a')))
    # hammers on the stump's band
    def hammer(p0,p1,head,seed,cord=False,w=15,l=24):
        p0,p1=np.array(p0,float),np.array(p1,float); o=[tube(curve([p0,(p0*2+p1)/3+[1.5,0,0],(p0+2*p1)/3-[1,0,0],p1],26),np.interp(np.linspace(0,1,26),[0,.2,.7,1],[6.4,6.8,5.2,5.6]),12,flat=.8).setup('oak',tone='#8a6843',knots=0,ring=4)]; d=(p1-p0)/np.linalg.norm(p1-p0); c=p1-d*5; n=np.array([-d[1],d[0],0]); 
        h=hull([tuple(c+n*l+d*q+np.array([0,0,z]))+(3,) for q in(-w*.55,w*.55) for z in(-w*.6,w*.6)]+[tuple(c+n*4+d*q+np.array([0,0,z]))+(3,) for q in(-w*.5,w*.5) for z in(-w*.5,w*.5)],8); e=hull([tuple(c-n*l*1.1+d*0+np.array([0,0,z]))+(2.5,) for z in(-w*.55,w*.55)]+[tuple(c+n*5+d*q+np.array([0,0,z]))+(3,) for q in(-w*.5,w*.5) for z in(-w*.5,w*.5)],8)
        o.append(add(h,e,L=8).dent(.8,9,seed).setup('iron',tone='#50535b',rust=.25,bright=1.1))
        if cord: 
            for i in range(9): q=p0+(p1-p0)*(.42+i*.028); a=np.arange(16)*2*np.pi/16; f=np.stack([np.outer(np.cos(a),n)*7.6+np.outer(np.sin(a),[0,0,1])*6.8],0)[0]+q+np.outer(np.sin(a+1),d)*1.5; o.append(tube(f,2.4,7,closed=True).setup('rope',tone='#9c8557',lay=3.4))
        return o
    s.put(ob(hammer((748,T+128,130),(714,FL-14,118),None,3,cord=True,w=18,l=23))[0]); s.put(ob(hammer((884,T+142,120),(920,FL-14,112),None,8,w=14,l=19))[0])
    # ---- the fire pan: riveted plate on three legs, live coals, a blade blank heating in it
    cx,cz=1012,58; TB,BB=690,756                                     # an iron basket on three legs: bars, so the coals show through
    for yy,R in ((TB+8,60),(TB+40,53),(BB,42)): a=np.arange(60)*2*np.pi/60; s.put(*ob(tube(np.stack([cx+R*np.cos(a),0*a+yy+np.sin(a*3)*.8,cz+R*.88*np.sin(a)],1),5.2,8,flat=.45,closed=True).dent(.5,9,int(yy)).setup('iron',tone='#2f2f35',rust=.6)))
    for i in range(13):
        a=i*2*np.pi/13+.12; q=lambda R,y:(cx+R*np.cos(a),y,cz+R*.88*np.sin(a)); s.put(*ob(tube(curve([q(20,BB+7),q(42,BB+2),q(55,TB+38),q(63,TB+6),q(66+g.uniform(-1,3),TB-9-g.uniform(0,5))],22),np.interp(np.linspace(0,1,22),[0,.8,1],[4.4,4.2,2.6]),7).setup('iron',tone=('#33333a','#2c2c32')[i%2],rust=.55)))
    for a in (.62,2.5,4.5): x,z=np.cos(a)*43,np.sin(a)*38; s.put(*ob(tube(curve([(cx+x,BB-6,cz+z),(cx+x*1.08,BB+14,cz+z*1.1),(cx+x*1.16,FL-22,cz+z*1.15),(cx+x*1.55,FL-3,cz+z*1.4)],26),6,9).dent(.5,9,3).setup('iron',tone='#33333a',rust=.6)))
    for i in range(190):
        dp=g.random()**1.6; R=(56-18*dp)*np.sqrt(g.random()) if g.random()<.5 else (54-15*dp); t=g.uniform(0,6.283); q=g.uniform(7,13); hot=np.clip(.62+dp*.25-(R/64)*.25+g.normal(0,.27),.05,1); s.put(*ob(hull([(g.uniform(-1,1)*q,g.uniform(-.8,.8)*q,g.uniform(-1,1)*q,1.5) for _ in range(9)],6,L=5).move(cx+R*np.cos(t),TB+6+dp*52-13*(1-(R/58)**2)*(1-dp)+g.uniform(-4,5),cz+R*.86*np.sin(t)).setup('coal',heat=float(np.round(hot,1)),hatch=0)))
    bl=prism([(-50,-6),(60,-7),(88,-5),(92,-2.4),(128,-2),(129,2),(92,2.4),(88,5),(60,7),(-50,6)],6,2,2,L=7).dent(.6,12,4); bl.rot('x',30).rot('y',-18).rot('z',-52).move(1022,700,cz+4); s.put(*ob(bl.setup('blank')))
    rod=tube(curve([(-60,0,0),(0,1,0),(70,-2,0),(120,-1,0)],20),4.4,8).dent(.4,9,6); rod.rot('y',14).rot('z',-118).move(994,702,cz-8); s.put(*ob(rod.setup('blank')))
    # ---- the quench tub, water with the sky of the door in it, tongs over its rim
    tx,tz,th,tr=602,66,92,66; sv=15
    for i in range(sv):
        a0,a1=i*2*np.pi/sv,(i+1)*2*np.pi/sv; p=[(np.cos(a)*(tr+q),yy,np.sin(a)*(tr+q)*.9,1.2) for a in np.linspace(a0+.02,a1-.02,3) for q in(-4,4) for yy in (g.uniform(-3,3) if 0 else 0+(i*7%5)-2,th)]
        p=[(x*(1+.0011*y),y,z*(1+.0011*y),r) for x,y,z,r in p]; s.put(*ob(hull(p,5,L=12).dent(.7,20,i).restswap((1,0,2)).move(tx,FL-th,tz).setup('oak',tone=('#5a4330','#4e3a2b','#66492f')[i%3],saw=0,knots=0,wet=.1)))
    for yy in (14,66): a=np.arange(70)*2*np.pi/70; R=(tr+5.5)*(1+.0011*yy); s.put(*ob(tube(np.stack([tx+R*np.cos(a),0*a+FL-th+yy,tz+R*.9*np.sin(a)],1),7,8,flat=.3,closed=True).setup('iron',tone='#35363c',rust=.7)))
    w=lathe([(.5,0),(tr*.5,.3),(tr-3,0)],50,cap=False); w.V[:,1]+=np.sin(np.hypot(w.V[:,0]-12,w.V[:,2])*.35)*.8; w.V[:,2]*=.9; s.put(*ob(w.move(tx,FL-th+13,tz).setup('water')))
    for q in (-1,1): 
        s.put(*ob(tube(curve([(tx+20+q*3,FL-th+40,tz+20),(tx+26+q*7,FL-th-6,tz+34),(tx+31-q*1,FL-th-30,tz+30),(tx+46-q*13,FL-th-84,tz-4),(tx+54-q*15,FL-th-116,tz-22)],30),np.interp(np.linspace(0,1,30),[0,.4,.5,1],[4.6,5.2,4.2,3.4]),9).dent(.4,8,q+3).setup('iron',tone='#44464e',rust=.35,bright=.9)))
    s.put(*ob(nail(tx+31,FL-th-30,tz+35,5,4)))
    # ---- the rack: two posts, four rails let into them, sixteen hooks no two bent alike
    for i,x in enumerate((1104,1488)): s.put(plank(x-15,112,x+15,900,z=-30,d=34,seed=31+i,tone='#533825',r=4,saw=.2))
    for r in range(4):
        y=197+r*200; m=box(424,23,20,4,L=14).dent(1.1,30,60+r,2,(.4,1,1)); m.V[:,1]+=np.sin((m.V[:,0]+212)/424*np.pi)*(2.5+r%2*2); s.put(m.rot('z',(.5,-.4,.3,-.7)[r]).move(1296,y,-6).setup('oak',tone=('#6a4a30','#5d412b','#73553a','#5a3e29')[r],seed=80+r))
        for x in (1104,1488): s.put(hull([(np.cos(a)*4.5,np.sin(a)*4.5,z,1) for a in np.arange(6)*1.05 for z in(0,6)],6).move(x+g.uniform(-2,2),y,13).setup('oak',tone='#94724b',knots=0))
        for c in range(4): s.put(hook(1172+c*86.7,y+4,13,.95,r*4+c,turn=g.uniform(-9,9),tone=('#3a3b42','#34353b','#45474f')[(r+c)%3]))
    # a colt's shoe over the slate, and what lies about the floor
    def shoe(x,y,z,s_,rot): q=curve([(-13,16,0),(-16,2,0),(-9,-13,0),(0,-17,0),(9,-13,0),(16,2,0),(12,17,0)],36)*s_; return tube(q,np.interp(np.linspace(0,1,36),[0,.5,1],[3.6,5.6,3.6])*s_,8,flat=.4).dent(.4,8,2).rot('z',rot).move(x,y,z)
    s.put(shoe(1082,322,-34,1.0,8).setup('iron',tone='#57585f',rust=.7),nail(1082,307,-34,4,8))
    for i,(x,z,r) in enumerate(((700,150,40),(1100,120,100),(1215,140,-30))): s.put(*ob(shoe(0,0,0,1.1,r).rot('x',-90).move(x,FL-1,z-20).setup('iron',tone='#4a4b52',rust=.6)))
    for i in range(46): x,z=g.uniform(520,1480),g.uniform(-30,150); a=g.uniform(0,3.1); l=g.uniform(8,26); s.put(*ob(tube(np.array([(x,FL-1,z),(x+l*np.cos(a)/2,FL-3,z+l*np.sin(a)/2),(x+l*np.cos(a),FL-1,z+l*np.sin(a))]),1.1,5).setup('straw')))
    for i in range(26): x,z=g.uniform(690,1120),g.uniform(20,150); q=g.uniform(2.5,6); s.put(*ob(hull([(g.uniform(-1,1)*q,g.uniform(-.5,.3)*q,g.uniform(-1,1)*q,.8) for _ in range(7)],5).move(x,FL-2,z).setup('coal')))
    bn=[(1320,60),(1392,30)]                                        # a crate of scrap under the rack
    return s
def blank(S):
    """the blade in the fire: black at the tang, straw, then orange where the coals have it"""
    import materials as m; o=m.iron(S,'#26262b',.2,.3,.6,12); x=S.R[:,0]; k=np.clip(1-np.abs(x+4)/74,0,1)+m.fbm(S.R,1/14,1/14,1/14,2,3)*.1; o['glow']=m.mix(m.mix(np.zeros_like(o['col']),np.float32([.62,.20,.04]),m.ss(.12,.5,k)),np.float32([1,.62,.22]),m.ss(.55,1,k)); return o
def elm(S):
    """bark below, hewn wood above, rings on the top"""
    import materials as m; r=np.hypot(S.P[:,0]-800,(S.P[:,2]-60)/.92); top=m.ss(.75,.92,-S.N[:,1]); y=S.R[:,0]; a=np.arctan2(S.P[:,2]-60,S.P[:,0]-800); q=np.stack([a*90,y,r*0],1).astype(np.float32)
    f=m.fbm(q,1/9,1/46,1,3,3); fu=m.ss(.80,.97,m.ridge(q,1/15,1/60,1,2,5)); pl=m.ss(-.5,.6,m.fbm(q,1/16,1/22,1,2,7)); c=m.flat('#4a392b',len(r))*(1+f*.2+(pl-.5)*.3)[:,None]; c=m.mix(c,m.hexc('#1b130d'),fu*.7); h=pl*2.2-fu*2.5+f*.6; ink=fu*.75
    k=m.ss(16,2,y+m.fbm(q,1/18,1/18,1,2,9)*16-26); hw=m.flat('#7b5a3c',len(r))*(1+f*.12)[:,None]; c=c+(hw-c)*k[:,None]; h=h*(1-k)+k*f*.5; ink=ink*(1-k)+k*m.ss(.5,.9,f)*.3
    rr=(r+m.fbm(S.P,1/40,1,1/40,2,11)*4)/4.6; w=np.abs(rr-np.floor(rr)-.5)*2; e=m.flat('#8b6a47',len(r))*(1+m.fbm(S.P,1/9,1,1/9,2,13)*.1)[:,None]; ck=m.ss(.93,.985,1-np.abs(np.sin(a*2.5+m.fbm(S.P,1/30,1,1/30,2,15)*.6)))*(r>14); e=m.mix(e,m.hexc('#3a2618'),m.ss(.75,1,w)*.45+ck*.6); c=c+(e-c)*top[:,None]; h=h*(1-top); ink=ink*(1-top)+top*np.maximum(m.ss(.86,1,w)*.4,ck*.7)
    return dict(col=m.wearing(S,c,None,None,'#a98457',edge=.6),h=h,ink=ink)
def water(S):
    import materials as m; n=len(S.R); f=m.fbm(S.R,1/30,1/30,1/8,2,3); c=m.mix(m.flat('#1a2024',n),m.hexc('#5c6a70'),m.ss(.2,.5,f)*.6); return dict(col=c,h=f*.5,gloss=np.full(n,1.,np.float32),hatch=0*f)
def straw(S):
    import materials as m; return dict(col=m.flat('#8a7140',len(S.R)))
MATS=dict(elm=elm,blank=blank,water=water,straw=straw)
FIRE=(1012,664,120)
def main(px,out=None):
    s=build(); cm=calm((125,185,370,560,.75),(530,325,540,120,.9),(530,440,210,200,.7),(860,415,220,185,.7),(590,46,420,42,1),(1320,96,170,26,1),(575,948,452,36,1),(545,288,520,34,.8),(1110,118,380,28,.8))
    return ship('smithy',s,px,out,mats=MATS,calm=cm,amb=.36,deep=.8,lights=[dict(kind='dir',d=(-.45,-.8,.8),i=.50,soft=6),dict(kind='pt',p=FIRE,r=640,i=.85,soft=7,col='#ff8a34',wrap=.2)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
