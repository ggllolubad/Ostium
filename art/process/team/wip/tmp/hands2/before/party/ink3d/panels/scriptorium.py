"""The Codex on Brother Lucan's desk: the abbey's one great book. Boards in red-dyed calf with cast corners rubbed bright where hands lift
it, fifteen quires thick, its margins painted by three different hands and never finished (the right leaf's vine stops at the under-drawing).
Two ribbons and a strip of parchment mark places. In what room is left: the candle, the lead ink-well with its lid back, pens, the knife
he scrapes mistakes with, and three mussel shells of colour."""
from panels.frame import *; from book import *; from pen import Leaf
GOLDL='#a9822f'
def leftart():
    a=Leaf(624,748,3,5); g=a.g; a.rules(34,590,40,706,19.5,op=.10); a.pricks(6,40,706,19.5)
    for i in range(32): a.script(60,58+i*19.5,g.uniform(420,520),7.5,op=.035,flip=True)
    for d in (0,3.4): a.line([(27-d,27-d),(596+d*.4,26-d),(597+d*.4,718+d),(27-d,719+d),(27-d,27-d)],1.1 if d else .8,'#8a1a14' if d else GOLDL,.55,.35)
    a.vine([(12+4.5*np.sin(k*1.55),712-k*22.2) for k in range(31)],size=4.6,gold=GOLDL,every=13,w=1.5); a.vine([(20+k*24,734+6*np.sin(k*1.5)) for k in range(24)],size=5.6,gold=GOLDL,every=13,w=1.5)
    a.vine([(20+k*22,16+6*np.sin(k*1.6)) for k in range(12)],size=6,every=13,w=1.4)
    # a hare with a trumpet, in the lower margin
    X,Y=356,734; body=[(X-15,Y+2),(X-13,Y-8),(X-4,Y-11),(X+5,Y-9),(X+8,Y-15),(X+5,Y-27),(X+9,Y-28),(X+11,Y-17),(X+14,Y-28),(X+17,Y-27),(X+15,Y-15),(X+20,Y-11),(X+18,Y-7),(X+11,Y-5),(X+10,Y+4),(X+13,Y+7),(X+6,Y+7),(X+3,Y+2),(X-5,Y+3),(X-6,Y+7),(X-14,Y+7)]; a.fill(body,'#8a6a48',.9,.1); a.line(body+[body[0]],.9,op=.9,wob=.15); a.line([(X+20,Y-9),(X+34,Y-13)],1.5,GOLDL,.95,.1); a.fill([(X+33,Y-16),(X+40,Y-20),(X+41,Y-8),(X+33,Y-11)],GOLDL,.95,.1)
    return a.a
def rightart():
    a=Leaf(592,748,3,6); g=a.g; a.rules(30,560,40,706,19.5,op=.10); a.pricks(586,40,706,19.5)
    for i in range(32): a.script(54,58+i*19.5,g.uniform(400,490),7.5,op=.035,flip=True)
    for d in (0,3.4): a.line([(24-d,27-d),(570+d,26-d),(571+d,718+d),(24-d,719+d),(24-d,27-d)],1.1 if d else .8,'#8a1a14' if d else GOLDL,.55,.35)
    a.vine([(564-k*24,15+6*np.sin(k*1.5)) for k in range(23)],size=6,gold=GOLDL,every=13,w=1.4); a.vine([(34+k*23,734+5.5*np.sin(k*1.5)) for k in range(11)],size=6.5,gold=GOLDL,every=13,w=1.5)
    import mesh as M; p=M.curve(np.array([(264,737),(350,730),(440,738),(545,731)],float),90); a.line(p,1.0,'#7a6a58',.55,.3)                     # here the painter stopped: lead-point only
    for i in range(8,88,9): sd=1 if i%2 else -1; q=p[i]; a.line([q,(q[0]+6,q[1]-sd*6),(q[0]+12,q[1]-sd*7),(q[0]+13,q[1]-sd*3)],.8,'#7a6a58',.5,.2)
    for i in range(3): x=582; y=200+i*150+g.uniform(-20,20); a.line([(x-6,y),(x+3,y-1),(x+5,y+5)],1.2,'#8a1a14',.65,.2); a.line([(x+3,y-1),(x-2,y+9)],1.1,'#8a1a14',.65,.2)
    return a.a
def shell(S,col='#35506a'):
    import materials as m; n=len(S.R); u=S.UV; f=np.sin(u[:,0]*46); c=m.flat('#4b4a52',n)*(1+f*.10)[:,None]; r=u[:,1]; k=m.ss(.74,.66,r+m.fbm(S.P,1/7,1/7,1/7,2,3)*.12); q=m.hexc(col)*(1+m.fbm(S.P,1/4,1/4,1/4,2,5)*.2)[:,None]; c=m.mix(c,m.hexc('#a8a4a2'),m.ss(.8,1,r)*.5); return dict(col=m.wearing(S,c+(q-c)*k[:,None],None,None,'#b8b4b0'),h=f*.4*(1-k)+k*.5,gloss=.4*(1-k)+.15*k)
def mussel(x,y,z,ang,col,seed):
    def f(u,v):
        t=u*2*np.pi; r=v; L=30*(1+.55*np.cos(t))*.72; w=17*np.sin(t)*(1-.25*np.cos(t)); X=np.cos(t)*r*22*(1+.32*np.cos(t)); Y=np.sin(t)*r*13*(1-.18*np.cos(t)); return X,Y,-11*(1-r**2.2)+r*1.5*np.sin(t*2+seed)
    m=sheet(f,44,16,1.4); return m.rot('x',-14).rot('z',ang).move(x,y,z).setup('shell',col=col)
def build():
    s=C.Scene(); g=rnd(14); frame(s,dish='brass',corner='leaf',seed=37,tone='#4d3526',rust=.25,iron='#403c3a',title='#2f1b16')
    s.put(boards(40,60,1560,980,7,z=-92,d=20,seed=29,tones=('#4b3324','#54392a','#432d20'),worn=.9,saw=.1,step=.8,gap=1.4))
    cover(s,114,1416,110,918,z=-72,seed=13,tone='#5a1f1a',spine=782,crease=.7,worn=1,pale='#9a5140',d=15,stain=.35)
    for i in range(5): y=196+i*158; s.put(hull([(-15,-5,0,3),(15,-5,0,3),(-15,5,0,3),(15,5,0,3),(0,-3,5,3),(0,3,5,3)],8,L=8).dent(.6,9,i).move(782,y,-66).setup('leather',tone='#5a1f1a',pale='#9a5140'))
    for (x,y,a,b) in ((114,110,1,1),(1416,110,-1,1),(114,918,1,-1),(1416,918,-1,-1)): s.put(boss(x,y,-59,a,b,int(x+y),w=46,tone='#86682f'))
    block(s,782,158,138,888,n=8,z=0,depth=52,seed=71,tone='#cfc09a',age=.45,step=2.4,topargs=dict(art=leftart()[:,::-1].copy(),stain=.25,pores=.5),curl=(1,10),cock=1.3,gut=62,dip=44)
    block(s,782,1372,138,889,n=7,z=0,depth=52,seed=83,tone='#cebf98',age=.45,step=2.4,topargs=dict(art=rightart(),stain=.25,pores=.5),curl=(-1,14),cock=1.3,gut=62,dip=44)
    s.put(ribbon([(770,846,-22),(766,888,2),(760,906,-40),(752,934,-66),(758,960,-68)],15,3,'#6d1a16')); s.put(ribbon([(798,846,-20),(806,889,3),(812,908,-44),(806,936,-66),(816,962,-68)],13,7,'#33455c')); s.put(ribbon([(1120,880,-6),(1122,898,-20),(1126,920,-58)],20,9,'#bba877','vellum',.06,H=60,W=40))
    s.put(candle(116,838,34,54,12.5,seed=21,tone='#cdbb8e',tilt=-30,drip=.8,iron='#5d4b2a'))
    # the ink horn let into the desk by its brass collar; pens, knife, shells
    wl=cut(box(42,40,26,4,L=6),hull([(-8,-9,17,1.5),(9,-8,17,1.5),(8,9,17,1.5),(-9,8,17,1.5),(-8,-9,60,1.5),(9,-8,60,1.5),(8,9,60,1.5),(-9,8,60,1.5)],6),L=5).dent(1.0,12,3); s.put(wl.rot('x',26).rot('z',9).move(1442,868,-74).setup('pewter',tone='#4f5257')); s.put(box(16,16,1.5,.6).rot('x',26).rot('z',9).move(1442,858,-58).setup('ink'))
    s.put(box(40,24,4,1.6,L=6).dent(.8,10,5).rot('x',-40).rot('z',12).move(1448,838,-66).setup('pewter',tone='#5a5d62'))               # its lid, thrown back
    s.put(quill(1443,860,-50,-104,146,seed=5,tone='#a99c88',tilt=8)); s.put(quill(1398,918,-60,-8,120,seed=8,tone='#7d7060',tilt=1))
    kn=[prism([(0,-4),(34,-5),(44,0),(36,4),(0,4)],2.6,.9,2,L=5).dent(.3,8,2).setup('steel',tone='#7a7d84',rust=.1),tube(curve([(0,0,1.5),(-24,1,3),(-52,-1,3)],20),np.interp(np.linspace(0,1,20),[0,.6,1],[4.2,5.4,4.4]),9,flat=.7).dent(.4,8,4).setup('bone',tone='#a7946c')]
    for m in kn: m.rot('z',-84).move(1490,866,-64)
    s.put(kn)
    for (x,y,a,c,q) in ((1424,776,-24,'#2f4c6e',1),(1474,762,38,'#8a2a1a',2),(1466,806,196,'#5d6b2e',3)): s.put(mussel(x,y,-56,a,c,q))
    # blots and wiped pens on the desk's edge
    for i in range(16): x,y=g.uniform(1410,1500),g.uniform(740,930); r=g.uniform(.8,3); s.put(hull([(np.cos(b)*r*g.uniform(.7,1.2),np.sin(b)*r,0,.4) for b in np.arange(7)*.9],5).move(x,y,-72).setup('ink',edge=.2))
    return s
def ink(S):
    import materials as m; n=len(S.R); return dict(col=m.flat('#17151c',n),gloss=np.full(n,.7,np.float32),h=np.zeros(n,np.float32))
MATS=dict(ink=ink,shell=shell)
def main(px,out=None):
    cm=calm((186,166,570,680,.92),(812,166,566,680,.92),(575,948,452,36,1),(520,40,560,50,.6))
    return ship('scriptorium',build(),px,out,mats=MATS,calm=cm,amb=.46,lights=[dict(kind='dir',d=(-.5,-.7,1.05),i=.54,soft=6),dict(kind='pt',p=(120,830,92),r=600,i=.4,soft=8,col='#ffb052',wrap=.2)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
