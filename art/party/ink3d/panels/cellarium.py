"""Godric's store cupboard: four bays, one to each kind of goods, and the slate he reckons on. The company's goods are set out by the game on the
three shelves of each bay; on the top shelf stands Godric's own stock. He built it from what there was: every bay is backed with different
boards (a church door's, a barrel's staves, plain deal, a ship's strakes with the trenail holes plugged). The bread bay has a mouse; the
candle bay is black above and waxed below; the flask bay is lined with sacking; the tool bay's shelf was mended with a horseshoe."""
from panels.frame import *; from book import *; from pen import Leaf
from panels.infirmarium import cork, cover as skin, roll
LW=265; SY=(426,566,706)
def crust(S,tone='#7a4824'):
    import materials as m; p=m.shift(S); f=m.fbm(p,1/7,1/7,1/7,3,3); fl=m.ss(.1,.6,m.fbm(p,1/16,1/16,1/16,3,5)+S.N[:,1]*-.35); c=m.flat(tone,len(p))*(1+f*.2)[:,None]; c=m.mix(c,m.hexc('#c0a37a'),fl*.5); c=m.mix(c,m.hexc('#2c160b'),m.ss(-.1,-.7,-S.N[:,1])*.4); return dict(col=m.wearing(S,c,None,None,'#c99d62',edge=.8,dirt='#24120a'),h=f*1.1,ink=m.ss(.5,.8,m.fbm(p,1/4,1/4,1/4,2,7))*.3)
def crumb(S):
    import materials as m; p=m.shift(S); h=m.ss(.3,.6,m.fbm(p,1/3.6,1/3.6,1/3.6,2,7)); return dict(col=m.mix(m.flat('#b8976a',len(p)),m.hexc('#6d4c28'),h*.7),h=-h*1.2,ink=h*.3)
def bread(s,x,y,z,w,seed,rot=0):
    g=rnd(seed); b=hull([(-w*.42,-2,0,w*.15),(w*.42,-2,0,w*.15),(-w*.22,-w*.13,0,w*.21),(w*.2,-w*.14,0,w*.22),(0,-w*.05,w*.13,w*.2),(0,-w*.05,-w*.13,w*.2)],16,L=6).dent(1.8,16,seed); b.V[:,1]=np.minimum(b.V[:,1],w*.10+b.V[:,1]*.06); o=[b.setup('crust',tone=('#7a4824','#6b3e20','#86542c')[seed%3])]
    for i in range(g.integers(2,4)): t=(i-1)*w*.26; o.append(hull([(t-w*.09,-w*.27,w*.09,1.4),(t+w*.02,-w*.31,w*.16,2.6),(t+w*.11,-w*.24,w*.24,1.4)],8,L=4).dent(.6,5,seed+i).setup('crumb',edge=.7))
    for m in o: m.rot('z',rot).move(x,y-w*.10,z)
    s.put(o)
def bay(s,k,g):
    x0=120+k*LW; a,b=x0+16,x0+LW-16; c=x0+LW/2; bz=-86
    if k==0: s.put(boards(a-6,118,b+6,812,3,z=bz,d=10,seed=60,vert=True,tones=('#59402a','#654930','#4f3825'),worn=.6,saw=.3)); s.put(*strap([(a-2,352),(c+30,354)],22,z=bz+10,seed=3,rust=.8,nails=(.1,.5,.86)))                       # part of an old door
    if k==1: s.put(boards(a-6,118,b+6,812,11,z=bz,d=10,seed=64,vert=True,tones=('#5d4530','#694f38','#523d2b','#6d543b'),worn=.6,saw=0,gap=1,soot=.1))
    if k==2:
        s.put(boards(a-6,118,b+6,812,9,z=bz-4,d=8,seed=68,tones=('#6a553c',),worn=.6)); s.put(sheet(lambda u,v:(a-4+u*(b-a+8),120+v*596+5*np.sin(u*9),bz+15+4*np.sin(u*17+v*3)*(.4+v)+3*np.sin(u*41+v*9)*v,u*233,v*596),70,120,1.4).setup('cloth',tone='#5d513c',weave=3.4,thread=1.2,stain=.8)); 
        for i in range(8): s.put(nail(a+6+i*(b-a-12)/7,127+g.uniform(-3,3),bz+10,4,i+600))
    if k==3:
        s.put(boards(a-6,118,b+6,812,7,z=bz,d=12,seed=72,tones=('#4a3b2e','#55432f','#433830'),worn=.7,saw=0,gap=3,step=3))
        for i in range(12): s.put(hull([(np.cos(q)*4,np.sin(q)*4,z,.8) for q in np.arange(6)*1.05 for z in (0,2)],6).move(a+14+(i*53)%(b-a-24),150+(i*97)%620,bz+11).setup('oak',tone='#7a6248',knots=0,edge=.6))
    # cheeks and shelves let into them
    for x,sd in ((x0+9,1),(x0+LW-9,2)): s.put(plank(x-11,112,x+11,906,z=-88,d=92,seed=k*10+sd,tone=('#5d432c','#664a31','#573f2c','#604a36')[k],r=3))
    for i,y in enumerate((268,)+SY):
        w=b-a+6; m=box(w,12 if i else 10,80,2.4,L=13).dent(.9,34,k*5+i,2,(.3,1,1)); m.V[:,1]+=np.sin((m.V[:,0]/w+.5)*np.pi)*(1.2+(k*7+i*5)%3*.9); s.put(m.move(c,y+6,-84).setup('oak',tone=('#6d5036','#785a3c','#63482f','#70583f')[(k+i)%4],seed=k*13+i,saw=.2))
        if i and (k+i)%2: s.put(nail(a+4,y+7,-3,3.6,k*9+i)); s.put(nail(b-4,y+8,-3,3.6,k*9+i+50))
    # the locker under it, where the count and Godric's price tags hang
    s.put(boards(a-2,734,b+2,906,2 if k%2 else 3,z=-22,d=16,seed=90+k,tones=(('#4f3a28','#573f2b','#4a3828','#51402f')[k],),worn=.8,saw=.25,step=.6)); 
    [s.put(*strap([(x,740),(x,806)],13,z=-6,t=3.5,seed=k*4+i,rust=.6,nails=(.12,.7),r=3.4,tip='')) for i,x in enumerate((a+14,b-14)) if (k,i)!=(2,1)]
    if k==2: [s.put(tube(curve([(b-22,762+i*5,-6),(b-14,760+i*5,-3),(b-5,763+i*5,-6)],10),1.7,6).setup('leather',tone='#6b4a2e')) for i in range(4)]     # one hinge is leather
def build():
    s=C.Scene(); g=rnd(41); frame(s,seed=79,dish='iron',tone='#5f452e',rust=.75,iron='#3a3a3f',fix='clamp',corner='square',title='#2b1f16')
    s.put(boards(40,60,1560,980,6,z=-100,d=8,seed=55,tones=('#4a3524','#543d2a'),worn=.6))
    for k in range(4): bay(s,k,g)
    s.put(plank(104,99,1190,120,z=-90,d=100,seed=7,tone='#6a4d33')); s.put(plank(104,906,1190,936,z=-90,d=104,seed=8,tone='#4b3626'))
    c=[120+LW*(k+.5) for k in range(4)]; T=268
    # bread: three rounds and a broken one, the mouse's hole, its tail
    bread(s,c[0]-46,T,-46,80,3,-2); bread(s,c[0]+36,T,-40,88,4,3); bread(s,c[0]-6,T-34,-42,78,5,-5); 
    s.put(prism(rough_poly([(c[0]+44,719),(c[0]+45,707),(c[0]+53,699),(c[0]+62,704),(c[0]+65,719)],1.6,5,3,9),6,.4,1).move(0,-12,-80).setup('coal',edge=.8)); s.put(tube(curve([(c[0]+56,704,-72),(c[0]+62,703,-40),(c[0]+74,705,-22),(c[0]+88,702,-8),(c[0]+97,704,-4)],30),np.linspace(2.2,.6,30),6).setup('leather',tone='#8a6a5c'))
    for i in range(16): s.put(hull([(g.uniform(-2,2),g.uniform(-1.4,1.4),g.uniform(-2,2),.5) for _ in range(6)],5).move(c[0]+g.uniform(-90,96),[T,426,566,706][i%4]-2,-8+g.uniform(-20,2)).setup('crumb',edge=.5))
    # candles: tied in tens by the wick, and hung as they were dipped
    def cnd(x,y,z,h,r,sd,tn): m=lathe([(1,0),(r*.7,1),(r,5),(r*1.05,h*.5),(r*1.1,h-2),(r*.8,h),(.4,h)],18,cap=False).dent(.5,12,sd); return [m.move(x,y-h,z).setup('wax',tone=tn,seed=sd),tube(curve([(x,y-h+1,z),(x+1,y-h-6,z),(x-1,y-h-12,z)],6),.8,5).setup('rope',tone='#b8a684',lay=2)]
    for i in range(7): s.put(cnd(c[1]-54+i*13.5+g.uniform(-1,1),T,-44+(i%2)*13,76+g.uniform(-7,5),6.8,i+20,('#b7a679','#c2b184','#ad9b6c')[i%3]))
    for q in (0,3.4): s.put(tube(curve([(c[1]-62,T-30+q,-40),(c[1]-54,T-29+q,-25),(c[1]-14,T-28+q,-23),(c[1]+30,T-29+q,-25),(c[1]+36,T-31+q,-40)],30),1.6,6).setup('rope',tone='#7d6a48',lay=2.6))
    st=tube(np.array([(c[1]+40,146,-40),(c[1]+100,150,-38)]),3.4,8).setup('oak',tone='#7a5c3e',knots=0,ring=3); s.put(st); 
    for i in range(5): x=c[1]+46+i*11.5; h=66+g.uniform(-9,9); m=lathe([(1.2,0),(2.6,8),(4.6,h*.6),(5.6,h-6),(3.4,h),(.4,h+1)],14,cap=False).dent(.5,11,i); s.put(m.move(x,156,-38).setup('wax',tone='#b3a274',seed=i+40)); s.put(tube(np.array([(x,144,-38),(x,157,-38)]),.9,5).setup('rope',tone='#b8a684',lay=2))
    for y in SY: 
        for i in range(3): x=c[1]+g.uniform(-90,90); l=g.uniform(8,20); s.put(tube(curve([(x,y+1,-6),(x+.5,y+2,-2.5),(x+1,y+l,-2.4)],10),np.interp(np.linspace(0,1,10),[0,.8,1],[2.6,1.8,2.6]),7).setup('wax',tone='#b3a274'))
    # flasks: stoneware, glass, a leather costrel
    m=lathe([(6,0),(8,1.5),(7,4),(7,16),(16,30),(22,48),(22,82),(18,90),(.5,91)],36,cap=False).dent(.8,14,6); s.put(m.move(c[2]-58,T-91,-44).setup('glass',tone='#3b5a48',fill='#27331e',level=.6,H=91)); cork(s,c[2]-58,T-90,6.5,10,31,-44)
    m=lathe([(8,0),(11,2),(9,5),(9,14),(24,28),(31,50),(30,74),(24,84),(.5,85)],38,cap=False).dent(1,16,7); s.put(m.move(c[2]+2,T-85,-36).setup('pot',tone='#76604a',glaze='#54452f',drip=.45,H=85)); skin(s,c[2]+2,T-83,10,32,'leather','#9c875e',z=-36)
    cs=hull([(-22,-18,0,16),(22,-18,0,16),(-16,-46,0,13),(16,-46,0,13),(0,-60,0,8)],14,L=7).dent(1.6,16,8); s.put(cs.move(c[2]+68,T-2,-40).setup('leather',tone='#54351f',crease=1.1,worn=1)); s.put(tube(curve([(c[2]+46,T-46,-28),(c[2]+50,T-88,-26),(c[2]+74,T-104,-30),(c[2]+92,T-80,-28),(c[2]+90,T-46,-28)],30),2.6,7,flat=.4).setup('leather',tone='#6b482c')); cork(s,c[2]+68,T-68,6,9,33,-40)
    # tools: a coil of rope, a bar, a lantern with horn panes, a hatchet head-down
    for i in range(5): a=np.linspace(0,2*np.pi,46,endpoint=False); s.put(tube(np.stack([c[3]-62+(33-i*.6)*np.cos(a)+g.uniform(-1.5,1.5),T-7-i*7.4+1.5*np.sin(a*2+i)+5*np.sin(a),-48+26*np.sin(a)],1),4.4,8,closed=True).setup('rope',tone='#8f7a52',lay=6))
    s.put(tube(curve([(c[3]-30,T-30,-22),(c[3]-24,T-14,-10),(c[3]-26,T+14,-3),(c[3]-20,T+34,-3)],20),4.2,8).setup('rope',tone='#8f7a52',lay=6))
    L_=c[3]+22; [s.put(box(38,5,38,2,L=8).dent(.5,9,i).move(L_,T-3-q,-62).setup('iron',tone='#3a3a40',rust=.6)) for i,q in enumerate((0,58))]; s.put(hull([(L_-17,T-64,-60,1.5),(L_+17,T-64,-60,1.5),(L_-17,T-64,-27,1.5),(L_+17,T-64,-27,1.5),(L_,T-84,-43,4)],8,L=7).dent(.7,9,3).setup('iron',tone='#3a3a40',rust=.7)); s.put(box(30,52,28,1.5,L=9).move(L_,T-33,-58).setup('horn'))
    for x in (-16,16): s.put(tube(np.array([(L_+x,T-6,-27),(L_+x,T-62,-27)]),2.2,7).setup('iron',tone='#3a3a40',rust=.6)); 
    s.put(tube(np.array([(L_,T-6,-28),(L_+.6,T-62,-28)]),1.5,7).setup('iron',tone='#3a3a40')); a=np.linspace(0,np.pi,16); s.put(tube(np.stack([L_+11*np.cos(a),T-86-11*np.sin(a),-43+0*a],1),1.8,7).setup('iron',tone='#3a3a40'))
    hf=tube(curve([(c[3]+94,T-4,-30),(c[3]+84,T-50,-40),(c[3]+76,T-100,-52)],24),np.interp(np.linspace(0,1,24),[0,.2,1],[5.4,4.2,3.8]),9,flat=.7).setup('oak',tone='#86643f',knots=0,ring=3); s.put(hf); hd=add(hull([(-8,-7,0,3),(-8,7,0,3),(8,-7,0,3),(8,7,0,3)],8),hull([(7,-6,0,2.6),(7,6,0,2.6),(30,-15,0,.8),(31,13,0,.8)],8),L=6).dent(.6,8,2); s.put(hd.rot('z',10).move(c[3]+78,T-92,-48).setup('steel',tone='#60646c',rust=.35))
    # the mended shelf in the tool bay
    q=curve([(-15,0,0),(-14,14,0),(0,22,0),(14,14,0),(15,0,0)],26); s.put(tube(q,np.interp(np.linspace(0,1,26),[0,.5,1],[3,4.4,3]),8,flat=.4).move(c[3]-40,565,-2).setup('iron',tone='#54555c',rust=.7)); [s.put(nail(c[3]-40+dx,565+dy,.5,2.6,i)) for i,(dx,dy) in enumerate(((-14.5,7),(14.5,7)))]
    # the slate in its frame, hung on a thong, the chalk tied to it
    A=slateart(); s.put(sheet(lambda u,v:(1206+u*268,162+v*724,-24+1.5*np.sin(u*3+v*5)),60,120,8).setup('slate',tone='#2a3036',chalk=.5,art=A))
    F=dict(z=-30,d=26,worn=1.1,saw=.2); s.put(plank(1190,146,1218,900,seed=61,tone='#73532f',**F),plank(1462,146,1492,900,seed=62,tone='#6d4f33',**F),plank(1186,142,1496,170,seed=63,tone='#785736',z=-30,d=30,worn=1.1),plank(1184,880,1498,906,seed=64,tone='#664a30',z=-30,d=48,worn=1.1))
    for x,y in ((1204,157),(1478,157),(1204,893),(1478,893)): s.put(hull([(np.cos(q)*4.6,np.sin(q)*4.6,z,1) for q in np.arange(6)*1.05 for z in (0,4)],6).move(x,y,2 if y<500 else 18).setup('oak',tone='#94724b',knots=0))
    s.put(ropeline([(1300,146,-2),(1318,126,-8),(1341,112,-12),(1364,126,-8),(1384,146,-2)],2.6,40),nail(1341,110,-14,6,9))
    s.put(hull([(-15,0,0,4.6),(15,1,0,4)],9,L=4).dent(.9,6,4).move(1416,873,6).setup('chalk')); s.put(hull([(-6,0,0,4),(5,1,0,3.4)],8,L=4).dent(.9,6,5).move(1444,874,4).setup('chalk')); s.put(tube(curve([(1426,872,8),(1440,862,10),(1460,840,8),(1470,800,2),(1472,760,0)],34),1.1,6).setup('rope',tone='#9a8258',lay=2.2))
    s.put(hull([(np.cos(q)*13,np.sin(q)*7,z,3) for q in np.arange(7)*.9 for z in (0,9)],8,L=5).dent(1.6,8,6).move(1246,872,2).setup('cloth',tone='#777468',weave=2,thread=1,stain=.6))          # his wiping rag
    return s
def slateart():
    a=Leaf(268,724,4,8); g=a.g; W='#c9cac2'
    def gate(x,y,h,op): 
        for i in range(4): a.line([(x+i*7+g.uniform(-1,1),y+g.uniform(-2,2)),(x+i*7+g.uniform(-2,2),y+h+g.uniform(-2,2))],1.7,W,op,.5)
        a.line([(x-6,y+h-3),(x+27,y+4)],1.7,W,op,.5)
    for r in range(6):
        for c in range(4):
            if g.random()<.78: gate(30+c*56+g.uniform(-3,3),424+r*42+g.uniform(-4,4),22,g.uniform(.10,.50))
    for i in range(3): a.line([(28+i*9,676),(27+i*9,698)],1.7,W,.55,.5)
    # a loaf, a candle, a flask, a hook: his heads for the four counts; and the prior, unkindly
    a.line([(214,672),(222,662),(238,662),(246,673),(214,674)],1.5,W,.4,.4); a.fill([(60,392),(250,380),(262,404),(80,410)],W,.10,8); a.fill([(20,560),(120,548),(150,590),(30,600)],W,.07,12); a.fill([(24,14),(180,20),(240,40),(40,50)],W,.05,14)
    a.line([(20,408),(128,406),(250,409)],1.6,W,.42,.6)
    return a.a
def chalk(S):
    import materials as m; p=m.shift(S); return dict(col=m.wearing(S,m.flat('#c6c4ba',len(p))*(1+m.fbm(p,1/4,1/4,1/4,2,3)*.1)[:,None],None,None,'#eeeae0'),h=m.fbm(p,1/3,1/3,1/3,2,5)*.4)
def horn(S):
    import materials as m; p=m.shift(S); f=m.fbm(p,1/9,1/30,1/9,3,3); return dict(col=m.mix(m.flat('#8a6a38',len(p)),m.hexc('#4a3418'),m.ss(-.3,.6,f)),h=f*.4,gloss=np.full(len(p),.5,np.float32))
MATS=dict(crust=crust,crumb=crumb,chalk=chalk,horn=horn)
def main(px,out=None):
    rs=[(120+k*LW+18,812,LW-36,34,.9) for k in range(4)]+[(120+k*LW+20,104,LW-40,28,.8) for k in range(4)]+[(120+k*LW+92,282,80,44,.9) for k in range(4)]
    cm=calm(*rs,(1222,180,236,350,.9),(575,948,452,36,1),(520,40,560,50,.6))
    return ship('cellarium',build(),px,out,mats=MATS,calm=cm,amb=.44,lights=[dict(kind='dir',d=(-.35,-.62,1.1),i=.56,soft=7)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
