"""The abbey's charter, spread on the chapter table over the green baize. One calf's whole skin: the neck still shows in its top edge,
the spine as a faint band down the middle, a hole the parchmenter could not close stitched round in green silk. Its foot is folded up
twice and seven seals hang from it on tags and plaited cords, no two of a shape: the founder's great round, a bishop's pointed oval, a knight's
shield, one broken across and mended with thread, one tag from which the seal was cut."""
from panels.frame import *; from book import *; from pen import Leaf
RED='#8a1a14'
def art():
    W,H=1284,714; a=Leaf(W,H,2.4,9); g=a.g; a.rules(44,W-44,60,640,20,op=.07)
    for d in (0,4): a.line([(30-d,28-d),(W-30+d,26-d),(W-29+d,703+d*.5),(31-d,705+d*.5),(30-d,28-d)],1.4 if d else .8,RED if d else '#6a4a2a',.5,.5)
    a.line([(638,84),(637,300),(639,640)],1.0,RED,.35,.5)
    for i in range(29): a.script(70,70+i*20,g.uniform(420,520),7.5,op=.03,flip=True); a.script(690,70+i*20,g.uniform(420,520),7.5,op=.03,flip=True)
    a.vine([(16,650),(12,520),(18,390),(12,260),(17,130),(14,30)],col='#6a4a2a',leaf=(RED,'#4f5a34','#6a4a2a'),size=9,every=17,w=1.4)
    for i in range(4): x=W-15; y=130+i*140+g.uniform(-18,18); a.line([(x-7,y+5),(x,y-5),(x+7,y+5),(x-8,y-1),(x+8,y-1),(x-7,y+5)],1.1,'#3a2614',.6,.2)     # witnesses' marks
    for f in (238,476): a.line([(4,f+g.uniform(-2,2)),(420,f+2),(860,f-2),(W-4,f+1)],2.2,'#7a5a34',.16,.6); a.line([(4,f+3),(W-4,f+4)],1.2,'#fff4d8',.22,.6)          # where it was folded for a hundred years
    return a.a
def seal(x,y,z,shape,sx,sy,col,seed,dev):
    """wax pressed in a matrix: a lip squeezed out round the print, the device standing up inside it"""
    g=rnd(seed); n=34; a=np.arange(n)*2*np.pi/n
    if shape=='round': P=np.stack([np.cos(a)*sx,np.sin(a)*sy],1)
    elif shape=='vesica': P=np.stack([np.sign(np.cos(a))*np.abs(np.cos(a))**1.25*sx,np.sign(np.sin(a))*np.abs(np.sin(a))**.86*sy],1)
    elif shape=='shield': P=M.curve(np.array([(-sx,-sy*.86),(0,-sy*.92),(sx,-sy*.86),(sx*.98,0),(sx*.55,sy*.7),(0,sy),(-sx*.55,sy*.7),(-sx*.98,0)],float),n,closed=True)
    elif shape=='broken': P=M.curve(np.array([(-sx,-2),(-sx*.7,-sy*.7),(0,-sy),(sx*.72,-sy*.66),(sx,0),(sx*.6,sy*.25),(sx*.2,sy*.1),(-sx*.1,sy*.42),(-sx*.5,sy*.3),(-sx*.86,sy*.44)],float),n,closed=True)
    P=P*(1+.055*g.normal(0,1,(n,1))*np.array([1,1])); o=[]; b=prism(rough_poly(P,1.6,5,seed,11),11,4.4,3,L=5).dent(1.0,9,seed); q=P*.70
    ring=tube(np.column_stack([q*1.05,np.full(n,10.4)]),1.7,7,closed=True) if shape!='broken' else None; o.append(b); 
    if ring is not None: o.append(ring)
    B=lambda *p:tube(np.array([(u,v,11) for u,v in p],float)*[1,1,1],2.1,7,flat=.8)
    r=sy*.5
    if dev=='church': o+=[B((-r*.7,r*.7),(-r*.7,-r*.1),(-r*.4,-r*.5),(-r*.1,-r*.1),(-r*.1,r*.7)),B((-r*.1,-r*.1),(r*.8,-r*.1),(r*.8,r*.7)),B((-r,r*.75),(r,r*.75)),B((-r*.4,-r*.5),(-r*.4,-r*.95))]
    if dev=='crozier': o+=[B((-r*.05,r*1.25),(0,-r*.4)),M.join([tube(np.column_stack([M.curve(np.array([(0,-r*.4),(r*.05,-r*1.0),(r*.42,-r*.95),(r*.36,-r*.6)],float),16),np.full(16,11.)]),1.9,7)]),B((-r*.4,r*.3),(r*.4,r*.25))]
    if dev=='bend': o+=[B((-r*.95,-r*.9),(r*.7,r*.62)),B((-r*.4,-r*1.05),(r*.95,r*.2))]
    if dev=='key': o+=[B((0,-r*.2),(0,r)),B((0,r),(r*.45,r)),B((0,r*.55),(r*.35,r*.55)),B((-r*.35,-r*.6),(0,-r*.2),(r*.35,-r*.6),(0,-r),(-r*.35,-r*.6))]
    if dev=='boat': o+=[B((-r,r*.1),(-r*.6,r*.6),(r*.6,r*.6),(r,r*.1)),B((0,r*.6),(0,-r*.9)),B((0,-r*.8),(r*.6,0),(0,0))]
    if dev=='sheaf': o+=[B((-r*.6,-r*.9),(0,r*.1),(-r*.5,r*.9)),B((r*.6,-r*.9),(0,r*.1),(r*.5,r*.9)),B((0,-r),(0,r)),B((-r*.4,r*.1),(r*.4,r*.1))]
    for m in o: m.rot('z',g.uniform(-9,9)).move(x,y,z)
    ob_=b; return [m.setup('wax',tone=col,gloss=.6,seed=seed*3,edge=.8) for m in o]
def build():
    s=C.Scene(); g=rnd(31); frame(s,dish='pewter',corner='leaf',seed=51,tone='#4a3324',rust=.2,iron='#3b3a3e',title='#241812',fix=None)
    s.put(boards(40,60,1560,980,4,z=-70,d=20,seed=37,tones=('#4a3222','#523828'),worn=1,saw=0,step=.5,gap=1))
    # the baize: laid on by somebody in a hurry, its hem frayed, one fold not smoothed out
    def bz(u,v): x=70+u*1460; y=112+v*828+5*np.sin(u*9)*(v>.96); return x,y,-46+7*np.exp(-((y-(870+14*np.sin(u*5)))/9)**2)+5*np.exp(-((x-(1482+10*np.sin(v*6)))/8)**2)+4*np.exp(-((x-(118-9*np.sin(v*7)))/8)**2)+1.6*np.sin(u*31+v*9)*np.exp(-np.minimum(v,1-v)*9),x,y
    s.put(sheet(bz,170,110,2.4).setup('cloth',tone='#2f3a2b',weave=2.0,thread=.7,stain=.6,pale='#6f7a5a',dirt='#15160f'))
    X0,X1,Y0,Y1=158,1442,134,848; A=art()
    # the skin
    def sk(u,v):
        neck=9*np.exp(-((u-.5)/.16)**2); tb=np.where(v<.5,(1-v*2)**8,0); x=X0+u*(X1-X0)+(5*np.sin(v*11)+2.5*np.sin(v*27))*((np.abs(u-.5)*2)**9)*np.sign(u-.5); y=Y0+v*(Y1-Y0)+(4*np.sin(u*8+1)+2*np.sin(u*23)-neck)*tb
        e=np.minimum(np.minimum(u,1-u)*(X1-X0),v*(Y1-Y0)); o=np.exp(-(e/46)**2); z=-26+26*np.exp(-0*u)+o*(5*np.sin(v*15+u*9)+3*np.sin(u*37)); z=z+2.2*np.exp(-((v-.334)/.012)**2)+2.2*np.exp(-((v-.669)/.012)**2)
        c=np.clip((u+(1-v)-1.80)/.20,0,1); z=z+40*c**2; x=x-30*c**2; y=y+30*c**2; c=np.clip(((1-u)+(1-v)-1.88)/.12,0,1); z=z+18*c**2; x=x+10*c**2; y=y+10*c**2; return x,y,z,x-X0,y-Y0
    s.put(sheet(sk,190,120,1.6).setup('vellum',tone='#cdbb8d',age=.85,pores=.4,stain=.6,W=X1-X0,H=Y1-Y0,art=A,edge_px=30))
    # its foot, folded up twice (the plica), a tag of itself through each slit
    def pl(u,v): x=X0+3+u*(X1-X0-6); y=847+v*25+1.8*np.sin(u*13)+1.0*np.sin(u*41); return x,y,3+6*np.sin(np.clip(v,0,1)*np.pi)**.7+1.4*np.sin(u*21),x,y
    s.put(sheet(pl,170,14,2).setup('vellum',tone='#bfab7c',age=.6,stain=1,W=1280,H=60)); s.put(sheet(lambda u,v:(X0+6+u*(X1-X0-14),868+v*7+1.4*np.sin(u*17+1),v*0-2+1.2*np.sin(u*29)),150,5,2).setup('vellum',tone='#b8a473',age=.7,W=1280,H=60))
    # seven tags; six seals
    D=[(300,'round',29,29,'#6d1712','church','tag'),(463,'shield',25,28,'#5b1a14','bend','cord'),(633,'vesica',21,31,'#37452a','crozier','tag'),(800,'round',31,31,'#75191a','boat','cord2'),(967,'broken',29,30,'#5a3a1c','sheaf','tag'),(1131,None,0,0,'','','cut'),(1300,'vesica',20,31,'#46202f','key','cord')]
    for i,(x,sh,sx,sy,col,dev,tg) in enumerate(D):
        y=904+g.uniform(-3,2); yy=y-sy*.6
        if tg in('tag','cut'):
            e=(yy if tg=='tag' else 902); q=[(x-1,857,10),(x+1,868,11),(x+g.uniform(-3,3),879,-10),(x+g.uniform(-4,4),e,-26)]; m=tube(curve(q,26),7.5,8,flat=.12); s.put(m.setup('vellum',tone='#c3b080',H=60,W=30,age=.6)); 
        else:
            c=['#7d6a3a','#5e1a16'] if tg=='cord' else ['#35506a','#8d7c4e']; t=np.linspace(0,1,40); base=curve([(x,857,10),(x,868,11),(x+g.uniform(-4,4),878,-10),(x,yy,-28)],40)
            for k in range(2): w=np.sin(t*24+k*np.pi)*3.4; s.put(tube(base+np.stack([w,0*w,np.cos(t*24+k*np.pi)*2.2],1),2.5,8).setup('rope',tone=c[k],lay=3.2))
        s.put(box(15,2.2,1.6,.6).move(x,856,8).setup('coal',edge=.6))
        if sh: s.put(seal(x,y,-42,sh,sx,sy,col,i*7+3,dev))
        if sh=='broken': [s.put(tube(curve([(x-18+j*12,y+4,-28),(x-15+j*12,y+12,-29),(x-17+j*12,y+20,-34)],8),.9,5).setup('rope',tone='#b3a27e',lay=2)) for j in range(3)]
    # crumbs of old wax below the broken one and the cut tag
    for i in range(18): x,y=g.normal(975,24),g.normal(914,6); q=g.uniform(1,3); s.put(hull([(g.uniform(-q,q),g.uniform(-q,q),g.uniform(0,q),.5) for _ in range(6)],5).move(x,min(y+12,934),-42).setup('wax',tone='#5a3a1c',edge=.5))
    # two candles, not a pair: one burnt lower and mended with a paper wedge
    s.put(candle(120,844,36,48,11,seed=31,tone='#cbbb90',tilt=-30,iron='#6a5630')); s.put(candle(1480,844,36,62,9.6,seed=44,tone='#c6b488',tilt=-30,drip=1.7,iron='#4a4640'))
    # what holds the corners flat: a lead weight and the Prior's penner on its cord
    s.put(hull([(np.cos(b)*17,np.sin(b)*15,0,2) for b in np.arange(8)*.785]+[(np.cos(b)*12,np.sin(b)*11,17,2) for b in np.arange(8)*.785+.2],8,L=6).dent(1.3,11,5).move(170,156,3).setup('iron',tone='#5a5b5e',rust=.05,bright=.5,size=9)); s.put(tube(curve([(170,152,20),(168,142,29),(174,138,26),(174,148,20)],14),1.8,7).setup('iron',tone='#4a4b50'))
    # a split the parchmenter closed with green silk before he scraped the skin
    for i in range(9): y=486+i*10.6; x=1426+2.2*np.sin(i*.7); s.put(tube(curve([(x-5,y+2,1),(x-1,y,3.6),(x+5,y-3,1.2)],8),1.15,6).setup('rope',tone='#4c6a46',lay=2.2,edge=.28))
    s.put(tube(np.array([(1426+2.2*np.sin(i*.35),482+i*3.7,2.2) for i in range(27)]),.6,5).setup('coal',edge=.3))
    return s
def main(px,out=None):
    cm=calm((196,170,600,650,.92),(812,170,602,650,.92),(575,948,452,36,1),(520,40,560,50,.6))
    return ship('chapter',build(),px,out,calm=cm,amb=.46,lights=[dict(kind='dir',d=(-.5,-.7,1.05),i=.54,soft=6),dict(kind='pt',p=(124,836,92),r=560,i=.36,soft=8,col='#ffb052',wrap=.2),dict(kind='pt',p=(1476,836,92),r=560,i=.36,soft=8,col='#ffb052',wrap=.2)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
