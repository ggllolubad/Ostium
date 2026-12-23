"""Brother Fenn's ledger on the almonry counter. A tall account book in bare oak boards with a strap and a pin; its columns ruled in red by a
man with no ruler but the edge of his scales. Fenn has kept the old grain tallies between the leaves. About it: the hand scales laid down
with corn still in one pan, a leather bag of split tallies, a salt block with a scoop taken out of it, a purse with the day's wafers,
two flasks from the Alchemists, a sack that has started to run."""
from panels.frame import *; from book import *; from pen import Leaf
def pageart(seed,right=False):
    a=Leaf(600,730,3,seed); g=a.g
    if right: V=[74,414,548]; T=22
    else: V=[36,104,470,546]; T=22
    for i in range(28): a.script(50,84+i*22+g.uniform(-1,1),g.uniform(260,500),8,op=.04,flip=True)
    a.rules(24,574,72,694,T,op=.12)
    for x in V: a.line([(x+g.uniform(-1,1),26),(x+g.uniform(-1.5,1.5),g.uniform(698,712))],1.2,'#8a1a14',.42,.4); 
    a.line([(V[-1]+4,30),(V[-1]+5,706)],.7,'#8a1a14',.3,.4)
    X=(568 if right else 16)
    for i in range(7 if right else 9):                        # his count, five to a gate, down the margin
        y=110+i*62+g.uniform(-10,10); k=g.integers(3,6)
        for j in range(min(k,4)): a.line([(X-7+j*4.2,y-7+g.uniform(-1,1)),(X-8+j*4.2,y+7+g.uniform(-1,1))],1.2,op=.6)
        if k>4: a.line([(X-11,y+5),(X+9,y-5)],1.2,op=.6)
    for _ in range(5 if right else 3): x=g.uniform(60,540); y=g.uniform(40,690); a.fill([(x+r*np.cos(b),y+r*np.sin(b)) for b,r in zip(np.arange(8)*.785,g.uniform(1,3.2,8))],'#2b1d12',.5,.15)
    q=(500,700) if right else (90,700)
    for _ in range(4): x,y=q[0]+g.uniform(-60,60),q[1]+g.uniform(-10,8); r=g.uniform(16,30); a.fill([(x+r*np.cos(b),y+r*.7*np.sin(b)) for b in np.arange(9)*.7],'#5d3f22',.10,6)
    return a.a
def corn(S):
    import materials as m; n=len(S.R); return dict(col=m.wearing(S,m.flat('#b08a4a',n)*(1+m.fbm(S.P,1/5,1/5,1/5,2,3)*.25)[:,None],None,None,'#d8b878',edge=.5),h=S.R[:,0]*0)
def salt(S):
    import materials as m; p=m.shift(S); w=m.worley(p,1/9,1/9,1/9,3); c=m.flat('#a9a49a',len(p))*(1+(w[:,2]-.5)*.22+m.fbm(p,1/22,1/22,1/22,3,5)*.1)[:,None]; c=m.mix(c,m.hexc('#8a7066'),m.ss(.2,.7,m.fbm(p,1/30,1/30,1/30,3,9))*.5); return dict(col=m.wearing(S,c,None,None,'#e8e4da'),h=(w[:,3:6]@np.float32([.6,.3,.7]))*3,gloss=np.full(len(p),.5,np.float32),ink=m.ss(.12,.02,w[:,1]-w[:,0])*.3)
def grains(s,cx,cy,z,sx,sy,n,seed,dome=0):
    g=rnd(seed)
    for i in range(n):
        x,y=g.normal(0,.5),g.normal(0,.5); r=min(1,np.hypot(x,y)); a=g.uniform(0,3.1); q=g.uniform(2.0,2.9); s.put(hull([(np.cos(a)*q,np.sin(a)*q,0,1.0),(-np.cos(a)*q,-np.sin(a)*q,0,1.2),(0,0,.6,1.5)],6).move(cx+x*sx,cy+y*sy,z+dome*(1-r*r)+g.uniform(0,2)).setup('corn',seed=i%23,edge=.22))
def wafer(x,y,z,seed,t=10):
    g=rnd(seed); m=lathe([(.4,0),(12,0),(13,1),(13,2.6),(12,3.4),(.4,3.4)],26).dent(.35,7,seed); m.rot('x',90); m.rot('x',g.uniform(-t,t)).rot('y',g.uniform(-t,t)); m.move(x,y,z); o=[m.setup('bone',tone='#b3a27e')]
    return o
def flask(x,y,z,ang,s_=1.0,tone='#3f5a4c',fill='#6d2a1c',seed=0):
    H=96; b=lathe([(5,0),(7.5,1),(7,4),(6.4,6),(6.2,22),(10,30),(22,42),(29,58),(30,72),(25,84),(16,89),(.5,86)],36).scale(s_).dent(.6,18,seed); b.R=b.V/s_; c=hull([(np.cos(a)*5,yy,np.sin(a)*5,1) for a in np.arange(7)*.9 for yy in (-9,3)],6).scale(s_).dent(.6,5,seed); w=[tube(np.stack([7.2*s_*np.cos(a),(4+i*1.7)*s_+0*a,7.2*s_*np.sin(a)],1),1.0*s_,6,closed=True) for i,a in enumerate([np.linspace(0,6.283,24,endpoint=False)]*3)]
    o=[b.setup('glass',tone=tone,fill=fill,level=.62,H=H),c.setup('oak',tone='#8c6b44',knots=0,ring=3)]+[q.setup('rope',tone='#8d774f',lay=2) for q in w]
    for q in o: q.rot('x',-22).rot('z',ang).move(x,y,z)
    return o
def build():
    s=C.Scene(); g=rnd(4); frame(s,dish='pewter',corner='square',seed=23,tone='#5e4a34',rust=.6,iron='#393a3e',title='#2c2119',fix='lash')
    s.put(boards(40,60,1560,980,5,z=-84,d=20,seed=17,tones=('#5d4730','#6a5338','#54412d'),worn=1.3,saw=.4,step=1.4,gap=2.4))
    # the ledger
    cover(s,186,1412,108,894,z=-64,seed=9,mat='oak',tone='#7b5c3b',spine=800,worn=1.3,saw=.2)
    s.put(plank(772,121,828,875,z=-50,d=8,seed=6,mat='leather',tone='#5a3a24'))
    for y in (232,498,764): s.put(tube(curve([(700,y,-52),(770,y+1,-46),(830,y-1,-46),(900,y,-52)],20),7,9,flat=.4).setup('leather',tone='#6b4a2e'))
    L_,R_=pageart(3),pageart(4,True)
    block(s,800,216,140,852,n=8,z=0,depth=46,seed=41,tone='#c8b88e',age=.8,topargs=dict(art=L_[:,::-1].copy(),stain=.9),curl=(1,12),cock=1.6)
    block(s,800,1384,137,855,n=6,z=0,depth=45,seed=57,tone='#c6b58a',age=.9,topargs=dict(art=R_,stain=1.1),curl=(-1,24),cock=2.4,torn=[(.62,6),(.93,12),(.945,9)])
    for (x,y,l,a,t) in ((560,862,54,96,'#8f7a52'),(612,866,40,84,'#7d6a48'),(1066,866,48,92,'#93805a')): s.put(tube(np.array([(x,y-22,-14),(x+np.cos(np.deg2rad(a))*l*.5,y,-20),(x+np.cos(np.deg2rad(a))*l,y-22+l,-30)]),4.4,7,flat=.45).dent(.5,8,int(x)).setup('oak',tone=t,knots=0,ring=3))   # tallies kept as markers
    s.put(*strap([(1416,496),(1448,500)],22,z=-52,t=4,seed=3,nails=(.45,),tip='',tone='#4a4a4e')); s.put(ribbon([(1330,498,-58),(1410,497,-50),(1434,502,-58),(1458,520,-60),(1470,560,-61),(1458,600,-61)],20,7,'#5b3a22','leather',.18))
    # the candle by the wall end, its flame where the game lights it
    s.put(candle(146,302,26,74,15,seed=9,tone='#c2b189',tilt=-30,drip=1.6))
    # hand scales, laid down
    bm=tube(curve([(-74,2,0),(-40,-3,0),(0,-5,0),(40,-3,0),(74,2,0)],34),np.interp(np.linspace(0,1,34),[0,.5,1],[2.2,4.6,2.2]),9); s.put(bm.rot('z',-68).move(150,652,-52).setup('brass',tone='#77602f')); s.put(hull([(0,0,0,2.2),(26,2,0,1.2)],8).rot('z',22).move(150,652,-48).setup('iron')); 
    e0=np.array([150+np.cos(np.deg2rad(-68))*74,652+np.sin(np.deg2rad(-68))*74]); e1=np.array([150-np.cos(np.deg2rad(-68))*74,652-np.sin(np.deg2rad(-68))*74])
    def pan(x,y,e,seed,up=True):
        p=lathe([(.4,9),(16,8),(27,3),(33,-2),(34.5,-3),(35,-1),(30,6),(18,12),(.4,13.4)] if up else [(.4,-13),(18,-11.4),(30,-5),(35,2),(34,3),(28,-2),(17,-7),(.4,-8.6)],40,cap=False).dent(1.0,14,seed); p.rot('x',62 if not up else -66); s.put(p.move(x,y,-46).setup('brass',tone='#846a36'))
        for b in (.4,2.5,4.6): q=(x+np.cos(b)*33,y+np.sin(b)*31,-46); s.put(tube(curve([q,((q[0]+e[0])/2+g.uniform(-7,7),(q[1]+e[1])/2+g.uniform(-6,6),-58),(e[0],e[1],-52)],22),.95,6).setup('rope',tone='#7b6844',lay=2.4))
    pan(146,524,e0,1); pan(148,794,e1,2,False); grains(s,146,526,-42,34,30,70,5,7)
    for i,(x,y,r) in enumerate(((112,596,9),(124,618,7),(108,634,5.5))): s.put(hull([(np.cos(a)*r,np.sin(a)*r,z,1.2) for a in np.arange(6)*1.047+i for z in (0,r*.9)],6).move(x,y,-62).setup('brass',tone='#6d5a30'))
    # the salt block
    sb=cut(box(84,62,44,7,L=9),hull([(16,8,48,20),(36,22,50,14)],12),L=7).dent(2.6,17,3); s.put(sb.rot('z',12).move(1450,214,-64).setup('salt')); 
    for i in range(26): x,y=1462+g.normal(0,22),262+g.normal(0,11); q=g.uniform(1,3.4); s.put(hull([(g.uniform(-q,q),g.uniform(-q,q),g.uniform(0,q),.5) for _ in range(6)],5).move(x,y,-64).setup('salt',edge=.5))
    # two flasks, one lying on the other's neck
    s.put(flask(1444,338,-36,-7,1.0,'#43604f','#5b2317',1)); s.put(flask(1482,474,-34,173,.86,'#4a5668','#4a5a2c',2))
    # the purse and the day's wafers
    b=hull([(0,0,10,22),(-20,8,8,15),(22,10,9,16),(2,-24,12,8)],14,L=7).dent(3.2,17,2); b.V[:,2]*=.9; s.put(b.move(1452,690,-60).setup('leather',tone='#5d3e26',crease=1.2,fold=20)); a=np.linspace(0,6.283,26,endpoint=False); s.put(tube(np.stack([1454+11*np.cos(a),664+4*np.sin(a),-46+9*np.sin(a)],1),2,7,closed=True).setup('rope',tone='#8d774f',lay=3)); 
    mth=lathe([(9,0),(13,-6),(17,-10),(15,-10.5),(8,-3)],30,cap=False).dent(1.6,8,3); s.put(mth.rot('x',-32).move(1454,660,-44).setup('leather',tone='#6b482c',crease=1))
    for i,(x,y,z) in enumerate(((1424,738,-62),(1444,752,-61),(1468,741,-62),(1436,764,-58),(1462,768,-62),(1486,756,-62),(1450,745,-57),(1478,786,-62))): s.put(wafer(x,y,z,i+3,9))
    # the sack that has started to run, corner of it only, under the frame's lower right
    sk=hull([(0,0,20,46),(60,-10,24,50),(70,60,20,50),(-10,66,14,40)],18,L=9).dent(5,30,5).dent(1.2,9,6); s.put(sk.move(1482,884,-70).setup('cloth',tone='#7c6b4e',weave=3.2,thread=1.1,stain=.8)); grains(s,1404,908,-63,48,18,90,8,3)
    for x,y in ((268,908),(330,915),(700,906)): s.put(hull([(g.uniform(-4,4),g.uniform(-3,3),1,1) for _ in range(5)],5).move(x,y,-64).setup('corn'))
    return s
MATS=dict(corn=corn,salt=salt)
def main(px,out=None):
    cm=calm((235,150,540,660,.92),(815,150,545,660,.92),(575,948,452,36,1),(520,40,560,50,.6))
    return ship('almonry',build(),px,out,mats=MATS,calm=cm,amb=.46,lights=[dict(kind='dir',d=(-.5,-.7,1.05),i=.52,soft=6),dict(kind='pt',p=(150,296,90),r=640,i=.42,soft=8,col='#ffab52',wrap=.2)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
