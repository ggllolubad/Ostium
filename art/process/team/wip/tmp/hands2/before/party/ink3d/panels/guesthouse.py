"""The Hosteller's book of guests, on the kitchen table of the guest house. A working book: limp-bound in dark calf with its tie hanging loose,
greased at the corners where every guest has turned it, one corner gnawed by mice, a torn edge sewn up. Around it what guests leave behind or
need: the keys on their bone tags, a heel of loaf with its crumbs, a child's shoe nobody came back for, the inkhorn and pen for signing."""
from panels.frame import *; from book import *; from pen import Leaf
def loaf(S):   # crust: baked dark, floured, slashed once
    import materials as m; p=m.shift(S); f=m.fbm(p,1/6,1/6,1/6,3,3); c=m.flat('#7a4a24',len(p))*(1+f*.18)[:,None]; c=m.mix(c,m.hexc('#b98a52'),m.ss(.2,.7,m.fbm(p,1/20,1/20,1/20,3,5))*.6); return dict(col=m.wearing(S,c,None,None,'#c9a06a',edge=.7,dirt='#2a160a'),h=f*1.2,ink=m.ss(.55,.8,m.fbm(p,1/4,1/4,1/4,2,7))*.3)
def crumb(S):
    import materials as m; p=m.shift(S); h=m.ss(.35,.6,m.fbm(p,1/4.5,1/4.5,1/4.5,2,7)); c=m.mix(m.flat('#c0a06c',len(p)),m.hexc('#6d4c28'),h*.7); return dict(col=c,h=-h*1.4+m.fbm(p,1/9,1/9,1/9,2,9),ink=h*.35)
def key(x,y,z,ang,l=62,seed=0,tone='#3f3f46'):
    g=rnd(seed); a=np.linspace(0,2*np.pi,30,endpoint=False); bow=tube(np.stack([12*np.cos(a)*(1+.12*np.cos(2*a+seed)),10*np.sin(a),0*a],1),2.8,8,closed=True); st=tube(np.array([(11,0,0),(l*.5,0,0),(l,0,0)]),[3.0,2.6,2.8],8)
    k=seed%3; P=[[(l-15,1),(l-3,1),(l-3,15),(l-7,15),(l-7,9),(l-10,9),(l-10,15),(l-15,15)],[(l-13,1),(l-2,1),(l-2,13),(l-13,13)],[(l-17,1),(l-2,1),(l-2,8),(l-6,8),(l-6,14),(l-13,14),(l-13,7),(l-17,7)]][k]; b=prism(P,4,.8,1).move(0,0,-2)
    return [m.dent(.35,7,seed).rot('z',ang).move(x,y,z).setup('iron',tone=tone,rust=.45,size=7,obj=None) for m in (bow,st,b)]
def tag(x,y,z,ang,w=18,l=36,seed=0,marks=2):
    m=cut(prism(rough_poly([(-w/2,4),(-w*.25,-2),(w*.25,-2),(w/2,4),(w*.46,l),(-w*.42,l-1)],1,6,seed,12),4,1.3,2),hull([(0,5,-5,2.2),(0,5,9,2.2)],7),L=6); o=[m]
    for i in range(marks): o.append(box(1.3,11,1,.4).rot('z',8*(i%2)-4).move((i-(marks-1)/2)*3.6,20,3.6))
    r=[m.setup('bone',tone='#ae9b76')]+[q.setup('coal') for q in o[1:]]
    for q in r: q.rot('z',ang).move(x,y,z)
    return r
def pagesart(seed,right=False):
    a=Leaf(585,730,3,seed); g=a.g; ox=34 if right else 0
    a.rules(28+ox,540+ox*.2,66,690,22,op=.13); a.pricks(577 if right else 9,66,690,22)
    for i in range(27): a.script(40+ox,80+i*22+g.uniform(-1,1),g.uniform(300,480),8,op=.045,flip=True)         # the other side showing through
    # hands of guests down the outer margin: crosses, a boat, a hand's outline, tallies
    X=560 if right else 14
    if not right:
        for i in range(9): y=150+i*54+g.uniform(-9,9); s_=g.uniform(4,6); a.line([(X-s_,y),(X+s_,y+g.uniform(-1,1))],1.3,op=.6); a.line([(X,y-s_*1.3),(X+g.uniform(-1,1),y+s_*1.5)],1.3,op=.6)
    else:
        for i in range(4): a.line([(X-6+i*3.6,612),(X-7+i*3.6,626)],1.1,op=.6)
        a.line([(X-11,622),(X+9,615)],1.1,op=.6); a.line([(X-10,404),(X+9,403),(X+5,411),(X-7,411),(X-10,404)],1.1,op=.55); a.line([(X,403),(X,386),(X+8,399)],1.0,op=.55)
    for _ in range(16): x,y=g.uniform(20,560),g.uniform(20,700); r=g.uniform(.6,1.7); a.fill([(x+r*np.cos(b),y+r*np.sin(b)*1.2) for b in np.arange(6)],'#2b1d12',.5,.1)
    th=(530,690) if right else (40,694)                                                                       # thumbed corners
    for _ in range(5): x,y=th[0]+g.uniform(-24,24),th[1]+g.uniform(-26,10); r=g.uniform(16,30); a.fill([(x+r*np.cos(b)*g.uniform(.8,1.1),y+r*.8*np.sin(b)) for b in np.arange(9)*.7],'#5d3f22',.10,6)
    return a.a
def build():
    s=C.Scene(); g=rnd(8); frame(s,dish='wood',seed=11,tone='#61432b',rust=.35,iron='#3d3c40',fix='patch')
    s.put(boards(40,60,1560,980,6,z=-84,d=20,seed=5,tones=('#6d4d31','#604229','#775638'),worn=1.2,saw=.25,step=1.2,gap=2))
    for i in range(60):                                       # the bread knife's marks
        x,y=(g.uniform(1410,1500),g.uniform(470,700)) if i<34 else (g.uniform(96,205),g.uniform(150,560)); a=g.normal(.5,.35); l=g.uniform(10,38); s.put(tube(np.array([(x,y,-63.6),(x+l*np.cos(a),y+l*np.sin(a),-63.6)]),.8,5).setup('coal',edge=.3))
    # the book
    cover(s,178,1422,112,890,z=-64,seed=3,tone='#3f2618',spine=800,crease=1.2,worn=1,pale='#8c623a')
    L_,R_=pagesart(1),pagesart(2,True)
    block(s,800,214,138,856,n=6,z=0,depth=44,seed=21,tone='#c9b485',age=1.0,topargs=dict(art=L_[:,::-1].copy(),stain=.8),curl=(1,16),torn=[(.33,5)],cock=2.0)
    block(s,800,1386,136,858,n=8,z=1,depth=45,seed=33,tone='#cbb789',age=1.0,topargs=dict(art=R_,stain=.7),curl=(1,34),torn=[(.045,16),(.06,13),(.03,12),(.075,9)],cock=2.2)
    for i in range(6): y=375+i*7-4; s.put(tube(curve([(219,y-2,3),(226,y+1,7),(233,y+2,3)],8),1.0,6).setup('rope',tone='#7a6440',lay=2.5))      # the tear sewn up
    s.put(ribbon([(806,842,-26),(808,866,0),(796,896,-52),(812,930,-58),(806,952,-58)],13,2,'#4b2c1c','leather',.16))                          # its tie
    s.put(ribbon([(1396,500,-52),(1420,512,-46),(1428,560,-60),(1416,622,-61),(1436,668,-61)],11,4,'#4b2c1c','leather',.16))
    # candle, on the board's end, where the game's flame burns
    s.put(candle(114,818,24,58,14,seed=4,tone='#bfa878',tilt=-30))
    # the keys: a ring on a nail in the table's edge, bone tags, one key gone from its tag
    cx,cy=1452,214; a=np.linspace(0,2*np.pi,44,endpoint=False); s.put(tube(np.stack([cx+24*np.cos(a),cy+22*np.sin(a),-55+4*np.sin(a*2)],1),2.6,8,closed=True).setup('iron',tone='#45454c',rust=.3)); s.put(nail(cx+4,cy-25,-62,6,5))
    for i,(dx,dy,an,l) in enumerate(((-18,12,112,74),(-4,20,96,88),(12,16,74,66))): r=np.deg2rad(an); s.put(key(cx+dx+np.cos(r)*8,cy+dy+np.sin(r)*8,-54+i*4,an,l,seed=i+3,tone=('#3f3f46','#4a474a','#38393f')[i]))
    for i,(dx,dy,an) in enumerate(((22,6,-38),(20,-10,-70),(-23,2,38))): r=np.deg2rad(an+90); s.put(tube(curve([(cx+dx,cy+dy,-52),(cx+dx+np.cos(r)*9,cy+dy+np.sin(r)*9,-50),(cx+dx+np.cos(r)*17,cy+dy+np.sin(r)*17,-55)],10),1.2,6).setup('rope',tone='#8d774f',lay=2.4)); s.put(tag(cx+dx+np.cos(r)*13,cy+dy+np.sin(r)*13,-59,an,seed=i+5,marks=(1,3,2)[i]))
    # the heel of a loaf, cut side to us, and its crumbs
    b=hull([(np.cos(q)*(34-6*(np.sin(q)>0)),np.sin(q)*22-4,14+8*np.abs(np.cos(q)),12) for q in np.arange(12)*.5236]+[(-14,-6,30,12),(14,-7,31,12)],16,L=6).dent(1.6,17,5); b=cut(b,M.box(200,60,120,1).rot('x',-38).move(0,38,-22),L=6)
    n=np.cross(b.V[b.F[:,1]]-b.V[b.F[:,0]],b.V[b.F[:,2]]-b.V[b.F[:,0]]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; fl=(n@np.float32([0,np.cos(np.deg2rad(38)),np.sin(np.deg2rad(38))]))>.985; c1=M.Mesh(b.V,b.F[fl],b.R); c2=M.Mesh(b.V,b.F[~fl],b.R)
    for m,k in ((c1,'crumb'),(c2,'loaf')): m.scale(1.12).rot('z',-9).move(1450,424,-62); s.put(m.setup(k,obj=9001))
    for i in range(34): x,y=1452+g.normal(0,30),480+g.normal(0,20); q=g.uniform(.8,2.6); s.put(hull([(g.uniform(-q,q),g.uniform(-q,q),g.uniform(0,q),.5) for _ in range(6)],5).move(x,y,-64).setup('crumb',edge=.5))
    # a child's shoe
    sh=add(hull([(0,0,6,7),(34,-2,6,9),(60,2,6,8),(74,6,5,6),(2,0,14,6),(40,-2,13,8),(66,4,10,6)],12),hull([(-3,0,8,8),(20,-1,8,10),(-4,0,30,7),(14,-1,28,9)],12)); sh=cut(sh,hull([(-3,0,26,4.5),(14,-1,24,6.5),(-4,0,60,6),(16,-1,60,9),(34,-2,40,3)],12),L=4.5).dent(1.3,14,6)
    sh.rot('x',38).rot('z',-64).move(142,474,-46); s.put(sh.setup('leather',tone='#54351f',crease=1.1,worn=1,fold=22)); s.put(tube(curve([(150,440,-14),(166,428,-22),(180,440,-54),(172,462,-61),(188,474,-61)],22),1.5,6).setup('leather',tone='#3a2415'))
    # inkhorn in its iron foot, a pen
    hp=curve([(1478,700,-30),(1470,740,-34),(1452,776,-40),(1428,800,-47)],34); s.put(tube(hp,np.interp(np.linspace(0,1,34),[0,.1,.6,1],[15,15,9,3]),14).dent(.5,12,3).setup('bone',tone='#4e4132')); s.put(tube(hp[:3]+[0,0,0],15.8,14).setup('brass',tone='#76602f')); s.put(hull([(1476+np.cos(b)*11,703+np.sin(b)*3-6,-30+np.sin(b)*11,1) for b in np.arange(8)*.785],6).setup('coal'))
    s.put(quill(1412,846,-54,-46,132,seed=3,tilt=4))
    # a mouse's leavings by the gnawed corner; a spilled drop or two of wax
    for x,y,r in ((168,846,7),(152,868,4),(178,832,3)): s.put(hull([(r*np.cos(b),r*.8*np.sin(b),0,1.2) for b in np.arange(8)*.785],6).move(x,y,-63).setup('wax',tone='#bfa878'))
    return s
MATS=dict(loaf=loaf,crumb=crumb)
def main(px,out=None):
    cm=calm((235,150,540,660,.92),(815,150,545,660,.92),(575,948,452,36,1),(520,40,560,50,.6))
    return ship('guesthouse',build(),px,out,mats=MATS,calm=cm,amb=.46,lights=[dict(kind='dir',d=(-.5,-.7,1.05),i=.52,soft=6),dict(kind='pt',p=(118,812,86),r=620,i=.42,soft=8,col='#ffab52',wrap=.2)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
