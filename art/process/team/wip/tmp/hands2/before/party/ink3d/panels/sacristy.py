"""Sister Ide's relic case, standing open on the sacristy table with the altar cloth before it. Fifteen niches along the top for the Teeth of
the worlds, each arch cut to its own pattern and lined with what was to hand; eighteen compartments under them, each with its own
cushion: velvet, faded silk, a scrap of a bishop's cope, one of plain sacking for a relic too poor for better. The case is gilded because what
lies in it is holy, and the gilding has gone where four hundred years of hands have opened it."""
from panels.frame import *; from book import *; from pen import Leaf
CX,CY,CW,CH_=140,292,220,476/3
def gildwood(S,tone='#a37b2e',rub=.5):
    """gold leaf on red bole on oak: leaf in the hollows, bole where it is handled, wood where it is worn"""
    import materials as m; o=m.oak(S,'#5a3d26',knots=0,ring=4,worn=.4); p=m.shift(S); f=m.fbm(p,1/22,1/9,1/9,4,71); w=f+S.curv*1.5*rub; g=m.ss(.34,.18,w-.12+(1-rub)*.0); b=m.ss(.62,.44,w); q=m.fbm(p,1/5,1/5,1/5,2,73); c=o['col']; c=c+(m.hexc('#6d2a1a')*(1+q*.12)[:,None]-c)*b[:,None]; lf=m.hexc(tone)*(1+q*.13+m.fbm(p,1/40,1/40,1/40,2,75)*.16)[:,None]; c=c+(lf-c)*g[:,None]; lap=(np.abs(np.modf(np.abs(p[:,0])/27)[0]-.5)<.02)*g; c=m.mix(c,m.hexc('#6b4e1c'),lap*.6)
    o.update(col=m.wearing(S,c,None,None,'#d9b866',edge=.45*(1-rub*.3),grime=1.1,dirt='#1a100a'),h=o['h']*(1-b)+g*.4,ink=o['ink']*(1-b*.85),gloss=g*.7); return o
def cushion(s,x,y,w,h,d,seed,mat,**k):
    """a stuffed square lying back against the case: full in the middle, drawn in at the corners, each corner its tassel or the stump of one"""
    g=rnd(seed); sag=g.uniform(.6,1.2); tas=k.pop('tassel','#8a7138'); 
    def f(u,v):
        a,b=u*2-1,v*2-1; p=(1-np.abs(a)**3.2)*(1-np.abs(b)**3.2); X=a*w/2*(1-.09*(1-np.abs(b))**1.0*0-.075*np.cos(b*np.pi/2)**2*np.abs(a)); Y=b*h/2*(1-.12*np.cos(a*np.pi/2)**2*np.abs(b)); z=d*p**.55-4.5*sag*np.exp(-(a/.33)**2-((b-.1)/.5)**2)+1.6*np.sin(a*9+b*4+seed)*(1-p)
        for k,(ca,cb) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):             # the stuffing pulls creases out of each corner
            dx,dy=(a-ca)*w/2,(b-cb)*h/2; q=np.arctan2(dy*-cb,dx*-ca); r_=np.hypot(dx,dy); z=z+2.3*np.sin(q*(11+k%3*3)+seed*k)*np.exp(-((r_-17)/15)**2)
        z=z-3.2*sag*np.exp(-((a*1.0+.12*np.sin(b*5+seed))/.055)**2)*np.exp(-(b/.62)**4)*(seed%3==0)-2.6*np.exp(-((b-.05-.18*a*np.cos(seed))/.10)**2)*np.exp(-(a/.45)**4)*(seed%3!=0); return X,Y,z
    m=sheet(f,84,48,2); r=g.uniform(-7,7); tl=g.uniform(16,38); T=lambda q:q.rot('x',tl).rot('z',r).move(x,y,-34); s.put(T(m).setup(mat,seed=seed*9,**k))
    e=np.array([(-1,-1),(0,-1),(1,-1),(1,0),(1,1),(0,1),(-1,1),(-1,0)],float); t=np.linspace(0,1,80,endpoint=False)*4; pts=[]
    for q in t: i=int(q)*2; u=q-int(q); a=e[i]*(1-u)+e[(i+2)%8]*u; pts.append(f(np.array((a[0]+1)/2),np.array((a[1]+1)/2)))
    P=np.array([[float(c) for c in p_] for p_ in pts]); s.put(T(tube(P,1.9,7,closed=True)).setup('rope',tone=tas,lay=2.8,edge=.8))
    for i,(a,b) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):
        if g.random()<.18: continue
        q=np.array([a*w/2,b*h/2,1.]); dr=np.array([a*.8,b*.5+.35,0]); L=g.uniform(8,12); s.put(T(hull([(*q,2.4),(*(q+dr*4),3.0)],8)).setup('rope',tone=tas,lay=2)); 
        for j in range(4): e2=q+dr*(4+L)+np.array([(j-1.5)*1.8*(abs(b)),(j-1.5)*1.6*(abs(a)*.6),0]); s.put(T(tube(np.array([q+dr*4,(q+dr*4+e2)/2+[0,.6,1],e2]),1.0,5)).setup('rope',tone=tas,lay=2,edge=.5))
def arch(x0,x1,y0,y1,kind,n=14):
    w=(x1-x0)/2; c=(x0+x1)/2; t=np.linspace(np.pi,0,n)
    if kind=='round': A=[(c+w*np.cos(q),y0+w*.62-w*.62*np.sin(q)) for q in t]
    elif kind=='point': A=[(x0,y0+w*.8)]+[(x0+w*(1-np.cos(q))*1.0,y0+w*.8-w*.8*np.sin(q)) for q in np.linspace(.2,1.35,7)]+[(c,y0-1)]+[(x1-w*(1-np.cos(q)),y0+w*.8-w*.8*np.sin(q)) for q in np.linspace(1.35,.2,7)]+[(x1,y0+w*.8)]
    elif kind=='trefoil': A=[(x0,y0+w*.72)]+[(x0+w*.42-w*.42*np.cos(q),y0+w*.62-w*.36*np.sin(q)) for q in np.linspace(.2,2.0,6)]+[(c-w*.46*np.cos(q),y0+w*.30-w*.32*np.sin(q)) for q in np.linspace(.35,np.pi-.35,8)]+[(x1-w*.42+w*.42*np.cos(q),y0+w*.62-w*.36*np.sin(q)) for q in np.linspace(2.0,.2,6)]+[(x1,y0+w*.72)]
    else: A=[(x0,y0+w*.5),(x0+w*.5,y0+w*.1),(c,y0),(x1-w*.5,y0+w*.1),(x1,y0+w*.5)]
    return A+[(x1,y1),(x0,y1)]
def build():
    s=C.Scene(); g=rnd(61); frame(s,seed=97,dish='brass',corner='leaf',tone='#4a3222',rust=.15,iron='#443f3a',title='#2b1a14')
    s.put(boards(40,60,1560,980,5,z=-110,d=10,seed=77,tones=('#3f2c1f','#483224'),worn=.6))
    # ---- the row of niches: one long board pierced fifteen times
    bd=box(1424,146,40,4).move(801,186,0); K=('round','trefoil','point','round','flat','point','trefoil','round','point','trefoil','flat','round','point','round','trefoil'); cuts=[]; rims=[]
    for i in range(15):
        x=150+i*1300/15; q=rough_poly(arch(x+4,x+70,139,238,K[i]),.9,7,i,16); cuts.append(prism(q,90,.2,1).move(0,0,-20)); rims.append(np.array(q))
    s.put(cut(bd,*cuts,L=13).dent(.9,34,6,2,(.4,1,1)).move(0,0,-54).setup('oak',tone='#5c3f29',saw=.05,knots=.4))
    lin=[('velvet','#4a1522'),('velvet','#2c3247'),('velvet','#3f1a1c'),('cloth','#4b4636'),('velvet','#4a1522'),('velvet','#26382e'),('velvet','#51202a'),('leather','#46301f'),('velvet','#3a1626'),('velvet','#2c3247'),('velvet','#4a1522'),('cloth','#54382a'),('velvet','#26382e'),('velvet','#451722'),('velvet','#33203c')]
    for i in range(15):
        x=150+i*1300/15; s.put(sheet(lambda u,v:(x-2+u*78,130+v*114,-86+5*np.sin(u*9+i)+3*np.sin(v*7+u*4+i)),22,26,1).setup(lin[i][0],tone=lin[i][1])); P=rims[i]; k=max(range(len(P)),key=lambda j:P[j,1]+P[j,0]*.001); U=P[P[:,1]<232]; c_=P.mean(0); U=c_+(U-c_)*1.035; o_=np.argsort(np.arctan2(U[:,0]-c_[0],-(U[:,1]-c_[1]))); U=U[o_]
        s.put(tube(np.column_stack([U,np.full(len(U),-13.)]),2.5,7).dent(.4,9,i).setup('gildwood',tone='#9c752b',rub=(.35,.7,.5,.9,.4)[i%5])); 
        s.put(box(72,7,30,2,L=8).dent(.6,14,i+3).move(x+37,240,-72).setup('oak',tone='#6a4a30',knots=0))
    a0=lambda x,y,sd:[tube(np.array([(x,y,-60),(x+np.cos(q)*r,y+np.sin(q)*r*.8,-62)]),.45,4).setup('web',edge=.12,hatch=0) for q,r in ((.1,24),(.5,30),(.95,27),(1.4,22))]+[tube(curve([(x+np.cos(q)*r,y+np.sin(q)*r*.8,-61) for q in (.1,.5,.95,1.4)],10),.35,4).setup('web',edge=.1,hatch=0) for r in (9,15,20)]
    s.put(a0(150+3*86.67+6,146,1)); s.put(a0(150+9*86.67+6,152,2))
    s.put(tube(curve([(585,236,-44),(592,222,-46),(588,206,-50),(596,192,-52)],16),1.0,5).setup('oak',tone='#5d5a38',knots=0)); s.put(hull([(596,190,-52,3.4),(601,186,-50,3),(592,185,-51,3),(597,181,-50,2.6)],7).dent(.8,4,3).setup('velvet',tone='#5a2024'))                                                   # a dry rose somebody left for the sixth
    # ---- the gilt sill between
    s.put(box(1370,17,52,4,L=12).dent(.8,26,8,2,(.3,1,1)).move(800,256,-44).setup('gildwood',rub=.6)); 
    # ---- the case: outer walls, shelves, uprights
    kw=dict(tone='#54371f',saw=0,knots=.5); s.put(plank(118,272,141,786,z=-96,d=112,seed=3,**kw),plank(1459,272,1482,786,z=-96,d=112,seed=4,**kw),plank(118,268,1482,293,z=-96,d=112,seed=5,**kw),plank(116,766,1484,790,z=-96,d=118,seed=6,**kw))
    stuff=[('velvet',dict(tone='#48151a')),('velvet',dict(tone='#46161e')),('cope',dict()),('velvet',dict(tone='#51201f')),('silk',dict(tone='#5a4a30')),('velvet',dict(tone='#2b364c')),('velvet',dict(tone='#4a171d')),('sack',dict()),('velvet',dict(tone='#2f4638')),('silk',dict(tone='#5a3f4e')),('velvet',dict(tone='#4e191b')),('velvet',dict(tone='#40141a')),('velvet',dict(tone='#3a2a4a')),('velvet',dict(tone='#4b1815')),('silk',dict(tone='#5f5238')),('velvet',dict(tone='#46161e')),('cope2',dict()),('velvet',dict(tone='#4a1c1c'))]
    for r in range(3):
        for c in range(6):
            i=r*6+c; x,y=CX+c*CW,CY+r*CH_; s.put(sheet(lambda u,v:(x+u*CW,y+v*CH_,-90+3*np.sin(u*7+i)+3.5*np.sin(u*3+v*6+i*2)+2*np.sin(v*17+i)),30,24,1).setup('velvet',tone=('#33101a','#2d0f18','#38131c','#2b1420')[(i*7)%4],hatch=.6))
            mt,a=stuff[i]; cushion(s,x+CW/2+g.uniform(-6,6),y+68,g.uniform(118,158),g.uniform(52,70),g.uniform(14,25),i+5,mt,tassel=('#8a7138','#6d5f42','#7a2c22','#8a7138','#4f4a3a')[i%5],**a)
    for r in (1,2): y=CY+r*CH_; s.put(box(1320,11,66,3,L=12).dent(.7,30,r,2,(.3,1,1)).move(800,y,-92).setup('oak',tone='#5f4028',saw=0)); s.put(tube(np.array([(142+k*12.2,y+.8*np.sin(k*.8),-24) for k in range(109)],float),3.6,8,flat=.6).dent(.4,13,r).setup('gildwood',rub=.75))
    for c in range(1,6): x=CX+c*CW; s.put(plank(x-6,292,x+6,768,z=-92,d=62,seed=20+c,tone='#5f4028',saw=0,knots=0)); s.put(tube(np.array([(x+.8*np.sin(k*.9+c),294+k*12.1,-27) for k in range(40)],float),3.6,8,flat=.6).dent(.4,13,c+5).setup('gildwood',rub=(.5,.9,.6,.95,.7)[c-1]))
    for c in range(1,6):
        for r in (1,2):
            x,y=CX+c*CW,CY+r*CH_; k=(c*3+r)%5
            if k==0: s.put(nail(x,y,-21,5,c+r*9)); continue                                      # one lost, a nail in its place
            P=[(np.cos(q)*(8.5 if j%2==0 else 4.6),np.sin(q)*(8.5 if j%2==0 else 4.6)) for j,q in enumerate(np.arange(8)*np.pi/4+(k%2)*np.pi/4)]; s.put(prism(rough_poly(P,.4,4,c+r,7),4,1.6,2,L=4).move(x,y,-22).setup('gildwood',rub=.4))
    for x,y in ((129,300),(129,758),(1471,300),(1471,758)): s.put(boss(x+(12 if x<800 else -12)*-1,y+(-28 if y<500 else 28),16,1 if x<800 else -1,1 if y<500 else -1,int(x+y),w=34,tone='#80622c'))
    for x in (300,1300): s.put(prism(rough_poly([(x-22,770),(x+22,770),(x+17,798),(x,808),(x-17,798)],1,7,x),5,1.6,2,L=7).dent(.5,8,3).move(0,0,20).setup('brass',tone='#80622c')); s.put(nail(x-12,778,25,3,x),nail(x+12,778,25,3,x+1))
    # ---- the altar cloth, drawn up to the foot of the case and falling over the table's edge
    A=hem()
    def cl(u,v):
        x=118+u*1364+8*np.sin(v*3)*(u-.5); y=799+v*137+3*np.sin(u*17)*(1-v)+2.5*np.sin(u*31+1)*v; fo=6*np.sin(u*44+2*np.sin(u*9))*np.clip((v-.72)/.28,0,1); z=-14+20*np.exp(-(v/.05)**2)*0-26*np.clip((v-.74)/.26,0,1)**2+fo+3*np.sin(u*13+v*5)*(.3+.7*np.abs(u-.5)*2)+4*np.exp(-((x-1212-30*v)/7)**2)+4*np.exp(-((x-402+22*v)/7)**2); return x,y,z,u*1364,v*137
    s.put(sheet(cl,260,40,2).setup('altar',art=A))
    for i in range(112): x=128+i*12.05; l=g.uniform(10,15); s.put(tube(curve([(x,929,-30+4*np.sin(i)),(x+g.uniform(-1.5,1.5),936,-27),(x+g.uniform(-2.5,2.5),936+l,-29)],7),3.1,6,flat=.5).setup('rope',tone=('#a89a7c','#b5a78a')[i%2],lay=5,edge=.42))
    return s
def hem():
    a=Leaf(1364,137,3,4); g=a.g
    for y,w in ((95,1.7),(113,1.7)): a.line([(4,y),(1360,y+g.uniform(-1,1))],w,'#8a1a14',.8,.4)
    for i in range(75):                                    # crosses and barley ears by turns, counted-thread work, some of it unpicked
        x=14+i*18.1; 
        if g.random()<.06: continue
        if i%3: a.line([(x-4,104),(x+4,104)],1.7,'#8a1a14',.8,.2); a.line([(x,99.5),(x,109)],1.7,'#8a1a14',.8,.2)
        else:
            a.line([(x,110),(x,98)],1.3,'#8a1a14',.8,.2)
            for q in (0,4,8): a.line([(x-4,98+q),(x,101+q),(x+4,98+q)],1.2,'#8a1a14',.8,.1)
    for x in (341,682,1023): a.line([(x,4),(x+2,135)],2.4,'#6a5a42',.16,.5); a.line([(x+3,4),(x+5,135)],1.6,'#ffffff',.2,.5)
    return a.a
def altar(S,art=None):
    import materials as m; o=m.cloth(S,'#b0a48b',weave=1.9,thread=.7,stain=.2,pale='#ddd2b8',dirt='#6a5a42'); q=m.sample(art,S.UV[:,0],S.UV[:,1]); o['col']=o['col']+(q[:,:3]-o['col'])*q[:,3:]; o['h']=o['h']+q[:,3]*.5; return o
def silk(S,tone='#5a4a30'):
    import materials as m; o=m.cloth(S,tone,weave=1.1,thread=.3,stain=.6,pale='#b8a884',dirt='#2a2016'); p=m.shift(S); f=m.ss(.35,.6,m.fbm(p,1/2.2,1/40,1,2,9)); o['col']=m.mix(o['col'],m.hexc('#a8946a'),f*.25); o['gloss']=np.full(len(p),.35,np.float32); return o
def _cope(S,a,b,g_):
    import materials as m; o=m.velvet(S,a); x,y=S.R[:,0],S.R[:,1]; u=x/21; v=y/21; i=np.floor(u+v); j=np.floor(u-v); fu=(u+v)-i-.5; fv=(u-v)-j-.5; d=np.maximum(np.abs(fu),np.abs(fv)); p=m.shift(S); w=np.clip(.75+m.fbm(p,1/14,1/14,1/14,3,5)*.8,0,1); k=((d>.40)|((np.abs(fu)+np.abs(fv)<.20)))*w; o['col']=m.mix(o['col'],m.hexc(g_),k*.8); o['h']=o['h']+k*.5; o['ink']=((np.abs(d-.40)<.03)*w*.35).astype(np.float32); return o
def cope(S): return _cope(S,'#4a1824','','#8f6d2e')
def cope2(S): return _cope(S,'#2f3a4a','','#85703c')
def sack(S):
    import materials as m; return m.cloth(S,'#6f6046',weave=3.2,thread=1.3,stain=.6)
def web(S):
    import materials as m; return dict(col=m.flat('#8c857c',len(S.R)))
MATS=dict(gildwood=gildwood,altar=altar,silk=silk,cope=cope,cope2=cope2,sack=sack,web=web)
def main(px,out=None):
    rs=[(CX+c*CW+8,CY+r*CH_+101,CW-16,48,.9) for r in range(3) for c in range(6)]
    cm=calm(*rs,(150,838,1300,88,.85),(575,948,452,36,1),(520,40,560,50,.6),soft=8)
    return ship('sacristy',build(),px,out,mats=MATS,calm=cm,amb=.40,lights=[dict(kind='dir',d=(-.4,-.72,1.0),i=.58,soft=6)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
