"""Sister Wenna's treatment table and the shelf over it. Every jar is a different potter's or glassblower's and holds its own thing: the
drug jar with the blue band, the pot tied down with bladder, the leech glass under its cloth, the tall green flask. Bunches dry on a cord,
each its own plant. The linen on the table has been boiled so often that the old stains are the colour of tea; the chart is pinned to it with
two of her own suture needles. At its foot: bandage rolls, a basin she has just used, saw, probe, hook and a threaded needle."""
from panels.frame import *; from book import *; from pen import Leaf
import json
CH=dict(x=660,y=386,w=540,h=526,rot=-1.2)                 # the chart's place: the game's injury marks (layout.json body) were made for it
def chartart():
    from PIL import Image
    a=Leaf(540,526,4,3); g=a.g; a.line([(24,64),(516,63)],1.5,'#7a1a14',.65,.4)
    for i in range(14): a.script(214,96+i*29,g.uniform(230,290),7.5,op=.03,flip=True)
    for x in (182,361): a.line([(x,3),(x+1,260),(x-1,523)],1.6,'#7a5a34',.16,.5)
    a.line([(3,262),(537,264)],1.6,'#7a5a34',.16,.5)
    w=np.asarray(Image.open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'woundman.png')).convert('RGBA'),np.float32)/255; al=w[...,3:]+a.a[...,3:]*(1-w[...,3:]); a.a=np.concatenate([(w[...,:3]*w[...,3:]+a.a[...,:3]*a.a[...,3:]*(1-w[...,3:]))/np.maximum(al,1e-5),al],2).astype(np.float32)
    return a.a
def linen(S):
    """boiled linen: old blood gone brown, a scorch from the iron, the crease where it was folded"""
    import materials as m; o=m.cloth(S,'#a99d86',weave=2.1,thread=.8,stain=.25,pale='#d8cdb4',dirt='#5a4a36'); x,y=S.x,S.y; P=S.P*np.float32([1,1,0]); f=m.fbm(P,1/26,1/26,1,4,41)
    c=o['col']
    for cx,cy,r,k,h in ((566,812,40,.5,'#6a3020'),(606,470,26,.34,'#71402a'),(1262,842,52,.55,'#642a1c'),(1446,888,24,.42,'#642a1c'),(330,902,34,.45,'#6a3020'),(1236,420,30,.22,'#71402a')):
        d=np.hypot(x-cx,(y-cy)*1.15)/r+f*.5; c=m.mix(c,m.hexc(h),(m.ss(1.05,.9,d)*.55+np.exp(-((d-.95)/.09)**2)*.45)*k)
    for i in range(26):
        g=rnd(i+400); cx,cy=(1262,842) if i%2 else (560,820); a=g.uniform(0,6.3); d0=g.uniform(40,90); cx+=np.cos(a)*d0; cy+=np.sin(a)*d0*.7; c=m.mix(c,m.hexc('#642a1c'),m.ss(1,.7,np.hypot(x-cx,y-cy)/g.uniform(1.2,4))*.5)
    o['col']=c; return o
def jar(s,x,prof,mat,seed,y=318,z=-22,**k):
    H=prof[-1][1]; m=lathe(prof+[(.5,H+.5)],46,cap=False).dent(k.pop('dent',.9),20,seed); s.put(m.move(x,y-H,z).setup(mat,seed=seed*7,**k)); return y-H
def cork(s,x,y,r,h=12,seed=0,z=-22): s.put(hull([(np.cos(a)*r*q,yy,np.sin(a)*r*q,1) for a in np.arange(9)*.698 for yy,q in ((-h,1.08),(5,.9))],6,L=6).dent(.8,5,seed).move(x,y,z).setup('oak',tone='#8c6b44',knots=0,ring=3))
def cover(s,x,y,r,seed,mat='leather',tone='#a3906a',cord='#6d5a3a',z=-22):
    """a skin or a cloth over the mouth, tied under the lip, its skirt standing out in pleats"""
    def f(u,v): a=u*2*np.pi; R=np.interp(v,[0,.45,.6,.72,1],[.01,r*.92,r*1.04,r*1.0,r*1.42]); w=1+.10*np.sin(a*9+seed)*np.clip(v*3-2,0,1)+.05*np.sin(a*5+2)*np.clip(v*3-2,0,1); return np.cos(a)*R*w, np.interp(v,[0,.45,.6,.72,1],[-6,-4.5,0,7,16])+1.6*np.sin(a*7+seed)*(v>.8), np.sin(a)*R*w
    s.put(sheet(f,64,22,1.0).move(x,y,z).setup(mat,tone=tone,**({'crease':.6,'fold':18} if mat=='leather' else {}))); a=np.linspace(0,2*np.pi,30,endpoint=False)
    for q in (0,2.6): s.put(tube(np.stack([np.cos(a)*r*1.05,6+q+.6*np.sin(a*3),np.sin(a)*r*1.05],1),1.4,6,closed=True).move(x,y,z).setup('rope',tone=cord,lay=2.4))
    s.put(tube(curve([(r*.3,8,r*1.05),(r*.42,16,r*1.2),(r*.3,26,r*1.15)],12),1.2,6).move(x,y,z).setup('rope',tone=cord,lay=2.4))
def label(s,x,y,r,w,h,seed,z=-22,tone='#c4b48a',turn=-.3):
    """a strip of vellum pasted round a jar of radius r standing at x, turned a little to one side"""
    a=Leaf(w,h,5,seed); 
    for i in range(int(h/8)-1): a.script(3,9+i*7.6,w-8,4.6,op=.75)
    if seed%2: a.line([(3,3.5),(w-3,3)],.8,'#8a1a14',.8,.2)
    def f(u,v): t=(u-.5)*w/r+turn; return x+np.sin(t)*(r+.8),y+v*h+np.sin(u*5+seed)*.7,z+np.cos(t)*(r+.8)
    s.put(sheet(f,14,6,.6).setup('vellum',tone=tone,W=w,H=h,age=.6,edge_px=5,art=a.a,edge=.6))
def bunch(s,x,y,kind,seed,l=62):
    """a bunch hung head down: stems tied, spreading; every plant by its own leaf"""
    g=rnd(seed); z=-34; n=dict(lavender=15,sage=9,poppy=6,mug=10,yarrow=8,garlic=5)[kind]; st=dict(lavender='#6d7048',sage='#5d6a45',poppy='#7d7450',mug='#5a5f38',yarrow='#6f6a40',garlic='#8d8050')[kind]; J=[];K=[];D=[]
    for i in range(n):
        a=(i-(n-1)/2)/n*g.uniform(.8,1.2)*1.0; L=l*g.uniform(.75,1.1); e=np.array([np.sin(a)*L*.62,L*np.cos(a*.8),g.uniform(-9,9)]); q=curve([(a*5,-9,0),(0,2,0),(e[0]*.45,e[1]*.5,e[2]*.5),tuple(e)],14); J.append(tube(q,np.linspace(1.3,.8,14),5)); d=q[-1]-q[-3]; d/=np.linalg.norm(d); nn=np.array([-d[1],d[0],0])
        if kind=='lavender': 
            for t in np.linspace(0,.42,8): c=q[-1]-d*L*t; [K.append(hull([(-2.2,0,0,.9),(2.2,.6,0,.9),(0,2.4,.6,.8)],5).move(*(c+nn*sd*1.8))) for sd in (-1,1)]
        elif kind in('sage','mug'):
            for t in np.linspace(.0,.72,6 if kind=='sage' else 7):
                c=q[int((1-t)*13)]
                for sd in (-1,1): w=(4.6 if kind=='sage' else 3.0)*g.uniform(.8,1.2); le=(15 if kind=='sage' else 12)*g.uniform(.7,1.1); u=d*.75+nn*sd*.8; u/=np.linalg.norm(u); v=np.array([-u[1],u[0],0]); P=[c+u*le*k_+v*w*s_ for k_,s_ in ((0,.1),(.3,1),(.65,.85),(1,.0),(.6,-.75),(.3,-1))]; K.append(prism([(p_[0],p_[1]) for p_ in P],1.2,.4,1).move(0,0,c[2]+g.uniform(-3,3)))
        elif kind=='poppy': K.append(hull([(*(q[-1]+d*k_+nn*w_),r_) for k_,w_,r_ in ((0,0,2.4),(5,2.5,4.6),(5,-2.5,4.6),(10,0,4),(13,3.4,1.0),(13,-3.4,1.0))],8))
        elif kind=='yarrow':
            for k_ in range(9): K.append(hull([(0,0,0,1.6),(1.5,1,0,1.5)],5).move(*(q[-1]+nn*g.uniform(-9,9)+d*g.uniform(-2,3))))
        elif kind=='garlic': K.append(hull([(*(q[-1]+d*k_+nn*w_),r_) for k_,w_,r_ in ((-3,0,1.5),(5,3,5.2),(5,-3,5.2),(9,0,5)) ],9))
    kc=dict(lavender='#5d5378',sage='#77806a',poppy='#8b7b52',mug='#59603c',yarrow='#a08c50',garlic='#b8ab90')[kind]; s.put(M.join(J).move(x,y,z).setup('oak',tone=st,knots=0,ring=2,edge=.6)); 
    for i in range(3 if kind in('sage','mug') else 1): s.put(M.join(K[i::3 if kind in('sage','mug') else 1]).move(x,y,z).setup('herb',tone=kc,edge=.55,seed=seed+i*50))
    a=np.linspace(0,6.283,16,endpoint=False)
    for q in (-1.6,1): s.put(tube(np.stack([5.4*np.cos(a),q+0*a,4*np.sin(a)],1),1.2,6,closed=True).move(x,y,z).setup('rope',tone='#9a8258',lay=2.4,edge=.7))
    s.put(tube(curve([(0,-1,0),(1,-9,0),(-1,-17,-4)],8),1.0,5).move(x,y,z).setup('rope',tone='#9a8258',lay=2.4,edge=.7))
def herb(S,tone='#5d6a45'):
    import materials as m; n=len(S.R); f=m.fbm(S.R,1/6,1/6,1/6,2,3); q=np.modf(np.abs(np.sin(np.floor(S.P[:,0]/7)*12.9+np.floor(S.P[:,1]/8)*78.2)*4375.5))[0]; c=m.flat(tone,n)*(1+f*.2+(q-.5)*.3)[:,None]; return dict(col=m.wearing(S,c,None,None,m.hexc(tone)*1.35,edge=.6),h=f*.5)
def roll(s,x,y,z,r,l,ang,seed,tone='#b5aa92',tail=True):
    g=rnd(seed); t=np.linspace(0,7*2*np.pi,150); rr=2+(r-2)*t/t[-1]; X=np.stack([rr*np.cos(t),rr*np.sin(t)],1); o=[]
    V=[];n=len(t)
    for q in (0,1): V.append(np.column_stack([np.full(n,(q-.5)*l),X[:,0],X[:,1]]))
    F=np.concatenate([np.stack([np.arange(n-1),np.arange(1,n),np.arange(1,n)+n],1),np.stack([np.arange(n-1),np.arange(1,n)+n,np.arange(n-1)+n],1)]); R=np.concatenate([np.column_stack([np.full(n,(q-.5)*l),t*r*.6,0*t]) for q in (0,1)]); m=M.Mesh(np.concatenate(V),F,R); c=lathe([(.3,-l/2+1.4),(r-1,-l/2+1.2),(r-.6,0),(r-1,l/2-1.2),(.3,l/2-1.4)],30,cap=False); c.V=c.V[:,[1,0,2]]
    for q in (m,c): q.rot('y',24).rot('x',-14).rot('z',ang).move(x,y,z); s.put(q.setup('cloth',tone=tone,weave=1.7,thread=.9,stain=.2,seed=seed*3))
    if tail: a=np.deg2rad(ang); s.put(sheet(lambda u,v:(x-np.sin(a)*r*.7+(v-.5)*l*.9*np.cos(a)+u*g.uniform(46,60)*np.cos(a+1.1),y+r*.55+(v-.5)*l*.9*np.sin(a)+u*26*np.sin(a+.9),z-r+3+2.5*np.sin(u*7+v)),30,8,.9).setup('cloth',tone=tone,weave=1.7,thread=.9,stain=.5,seed=seed*3+1))
def build():
    s=C.Scene(); g=rnd(16); frame(s,seed=67,dish='clay',corner='square',tone='#5a4836',rust=.65,iron='#3d3e42',title='#29221b')
    s.put(wall(30,70,1570,380,z=-120,course=(40,58),stone=(60,130),joint=6,depth=28,seed=81,tones=('#5a5750','#625d52','#4f4f50','#66604f'),vary=.5,irregular=.5,soot=.1))
    # the shelf on its brackets, and what stands on it
    s.put(box(1450,18,70,3,L=16).dent(1.1,40,3,2,(.3,1,1)).move(800,327,-60).setup('oak',tone='#60452e'))
    for x in (236,806,1372): s.put(prism(rough_poly([(x-9,334),(x+9,334),(x+7,352),(x+3,364),(x-5,365)],1,7,x),44,2,2,L=9).move(0,0,-90).setup('iron',tone='#36373c',rust=.6)); s.put(nail(x,344,-44,4,x))
    J=lambda *a,**k:jar(s,*a,**k)
    y=J(142,[(20,0),(25,2),(25,6),(20,10),(23,18),(27,34),(24,58),(27,78),(29,92),(26,100)],'drug',3,dent=.7); cover(s,142,y+2,24,3,'cloth','#a59c84'); 
    y=J(224,[(26,0),(30,3),(29,8),(38,18),(46,38),(45,60),(35,74),(32,77)],'pot',5,tone='#7a4f34',glaze='#4d3a26',drip=.55,H=77); cover(s,224,y+3,29,5,'leather','#a08c64')
    y=J(312,[(9,0),(11,2),(9.5,5),(9,30),(12,42),(26,62),(33,86),(33,108),(27,122),(24,124)],'glass',7,tone='#3c5a44',fill='#4a4a1e',level=.42,H=124); cork(s,312,y+1,9,11,7); label(s,312,262,33.4,32,24,7)
    for i,(dx,h,w,t) in enumerate(((0,20,62,'#6d4c30'),(4,17,54,'#7b5a3a'),(-3,15,44,'#5d4029'))): yy=318-[0,20,37][i]-h/2; s.put(box(w,h-1.5,40,2,L=10).dent(.7,20,i).move(388+dx,yy,-42).setup('oak',tone=t,knots=0)); s.put(box(w+3,4.5,43,1.4,L=10).move(388+dx,yy-h/2+3,-43).setup('oak',tone=t,knots=0)); label(s,388+dx,yy-3,400,18,9,11+i,z=-401,turn=-.02)
    y=J(474,[(30,0),(33,2),(32,5),(30,10),(31,40),(31,66),(28,72),(25,73)],'glass',9,tone='#5a6a68',fill='#38483e',level=.72,H=73); cover(s,474,y+3,31,9,'cloth','#b0a68c')             # leeches
    for i in range(5): q=np.array([474+g.uniform(-20,20),318-g.uniform(12,42),6]); s.put(tube(curve([q,q+[5,-6,1],q+[3,-14,0],q+[9,-19,-1]],14),np.interp(np.linspace(0,1,14),[0,.4,1],[1.2,3.2,1]),7).setup('coal'))
    mo=lathe([(33,0),(36,2),(33,7),(31,16),(25,30),(17,38),(21,44),(25,50),(.5,51)],44,cap=False); inn=lathe([(32,1),(27,14),(18,28),(.5,34)],44,cap=False); s.put(M.join([mo,inn]).dent(1.2,14,4).rot('x',-13).move(566,268,-18).setup('stone',tone='#5d5e60',vary=0,crack=.3,sz=.6)); s.put(tube(curve([(556,284,-14),(574,252,-12),(598,216,-16),(604,206,-17)],22),np.interp(np.linspace(0,1,22),[0,.5,.85,1],[8,5,5.4,7.5]),12).dent(.5,9,5).setup('stone',tone='#8a857a',vary=0,sz=.5))
    y=J(652,[(6,0),(8,1.5),(7,4),(6.6,24),(9,32),(19,48),(23,66),(22,86),(17,92)],'glass',12,tone='#6a4a2a',fill='#3a1c10',level=.6,H=92); cork(s,652,y+1,6.5,10,12); label(s,652,274,23.4,22,22,12)
    y=J(722,[(18,0),(22,3),(20,8),(24,16),(25,60),(24,98),(26,104),(23,108)],'drug',14,dent=.7,band=2); cover(s,722,y+3,20,14,'leather','#8f7c58')
    y=J(800,[(34,0),(38,3),(35,8),(41,14),(43,30),(40,48),(35,56)],'pot',16,tone='#8a7a60',glaze='#76704e',drip=.35,H=56); s.put(lathe([(5,-16),(8,-13),(6,-9),(14,-6),(33,-2),(38,1),(37,4)],44).dent(.7,12,16).move(800,y,-22).setup('pot',tone='#8a7a60',glaze='#76704e',drip=1,H=0,seed=4))
    s.put(hull([(x+dx,318-dy,-20+dz,6) for x,dx,dy,dz in ((884,-20,10,0),(884,20,10,4),(884,-15,40,0),(884,12,44,4))],8,L=7).dent(2.6,15,8).setup('cloth',tone='#7d6d50',weave=2.6,thread=1,stain=.6)); s.put(tube(curve([(866,272,-6),(884,277,10),(902,270,-4)],14),2.4,7).setup('rope',tone='#9a8258',lay=3.4)); s.put(hull([(872,262,-14,6),(896,258,-14,7),(884,272,-12,8)],8,L=6).dent(2,9,4).setup('cloth',tone='#7d6d50',weave=2.6,thread=1))
    y=J(962,[(12,0),(15,2),(13,5),(12.5,12),(24,24),(36,46),(38,70),(30,84),(26,86)],'pot',18,tone='#6a5a48',glaze='#33302c',drip=.75,H=86,gloss=1); cork(s,962,y+1,12,11,18); s.put(tube(curve([(948,240,-14),(928,246,-10),(930,268,-6),(940,276,-4)],18),4,8).setup('pot',tone='#6a5a48',glaze='#33302c',drip=1,H=400,gloss=1))
    y=J(1046,[(22,0),(26,2),(25,6),(22,9),(27,20),(30,44),(27,64),(29,70)],'drug',20,dent=.8,band=1); cover(s,1046,y+3,24,20,'leather','#a8946a')
    hn=curve([(1112,304,-20),(1140,288,-14),(1164,262,-14),(1172,232,-18)],30); s.put(tube(hn,np.interp(np.linspace(0,1,30),[0,.3,1],[15,12,3]),14).dent(.6,14,3).setup('bone',tone='#6d5b42')); s.put(tube(hn[:4],[16.4,16.2,15.8,15.4],14).setup('brass')); s.put(tube(hn[12:14],[11.6,11.3],14).setup('brass'))
    y=J(1226,[(17,0),(20,2),(18,6),(17,14),(29,28),(31,60),(30,92),(26,96)],'glass',22,tone='#6a3a2e',fill='#4a130c',level=.7,H=96); cork(s,1226,y+1,16,12,22); label(s,1226,264,31.4,32,26,23)
    for i,(x,yy,r,l,a) in enumerate(((1292,304,14,34,4),(1326,303,15,32,-6),(1310,279,13,34,8))): roll(s,x,yy,-14,r,l,a,30+i,tail=False)
    y=J(1408,[(24,0),(28,3),(26,8),(32,20),(35,50),(32,76),(28,82)],'pot',24,tone='#7d5f42',glaze='#2f4a50',drip=.5,H=82); cover(s,1408,y+3,26,24,'cloth','#9c927a')
    y=J(1474,[(8,0),(10,2),(8.5,5),(8,18),(20,34),(22,60),(17,68)],'glass',26,tone='#4a4a66',fill='#2c2244',level=.55,H=68); cork(s,1474,y+1,8,9,26)
    # the drying cord and the bunches
    s.put(ropeline([(80,112,-40),(420,121,-38),(800,125,-38),(1180,121,-38),(1520,110,-40)],2.4,120))
    for i,(x,k,l) in enumerate(((190,'lavender',58),(272,'sage',50),(352,'yarrow',44),(432,'mug',60),(520,'poppy',56),(604,'sage',52),(690,'lavender',50),(884,'mug',64),(960,'poppy',46),(1010,'garlic',58),(1112,'sage',62),(1182,'yarrow',58),(1286,'lavender',64),(1352,'mug',58),(1448,'poppy',60))): bunch(s,x,133-5*abs(x-800)/700,k,i*3+2,l)
    # the table: its back rail, the linen
    s.put(box(1460,30,40,4,L=17).dent(1.3,40,9,2,(.3,1,1)).move(800,372,-60).setup('oak',tone='#5a4029'))
    F_=[(112,.6),(236,.35),(566,1.0),(626,.7),(1222,.6),(1376,.3),(1490,.8)]
    def ln(u,v):
        x=74+u*1452; y=388+v*570+3*np.sin(u*23)*(1-v)**3*3; z=-52+34*np.minimum(1,v*14)+0*x
        for fx,k in F_: z=z+1.5*k*(10*np.exp(-((x-fx-18*np.sin(v*3+fx))/13)**2)-5*np.exp(-((x-fx-22-18*np.sin(v*3+fx))/11)**2))*(.35+.65*np.abs(v-.4))
        return x,y,z+3*np.exp(-((y-652)/9)**2),x,y
    s.put(sheet(ln,230,100,2).setup('linen'))
    # the chart, pinned a little crooked
    cx,cy=CH['x']+CH['w']/2,CH['y']+CH['h']/2
    def ct(u,v):
        e=np.minimum(np.minimum(u,1-u)*540,np.minimum(v,1-v)*526); o=np.exp(-(e/30)**2); q=np.clip((u+v-1.80)/.2,0,1); q2=np.clip(((1-u)+v-1.86)/.14,0,1); z=o*(3*np.sin(u*13+v*9)+2*np.sin(v*21))+30*q**2+16*q2**2+1.6*np.exp(-((u-.337)/.008)**2)-1.6*np.exp(-((u-.668)/.008)**2)+1.4*np.exp(-((v-.5)/.008)**2)
        return CH['x']+u*540-20*q**2+9*q2**2+1.5*np.sin(v*17)*(np.abs(u-.5)*2)**12,CH['y']+v*526-20*q**2-9*q2**2+1.5*np.sin(u*19)*(np.abs(v-.5)*2)**12,z+4,u*540,v*526
    s.put(sheet(ct,120,120,1.4).rot('z',CH['rot'],(cx,cy,0)).setup('vellum',tone='#cfbf94',W=540,H=526,age=.7,stain=.6,edge_px=20,art=chartart()))
    for x,y,a in ((684,402,28),(1178,394,-34)): r=np.deg2rad(a); d=np.array([np.cos(r),np.sin(r),0]); p=np.array([x,y,9.]); s.put(tube(curve([p-d*19+[0,0,-9],p-d*8+[0,0,2],p+d*8+[0,0,3],p+d*22+[0,0,-7]],16),np.linspace(1.0,1.7,16),7).setup('steel',tone='#8b8f96',rust=.05))
    # at the table's foot
    roll(s,150,904,8,17,40,-8,41); roll(s,232,912,4,13,34,14,42,'#a99d84')
    bs=lathe([(66,0),(70,1),(68,5),(54,17),(38,24),(.5,26)],56,cap=False); bi=lathe([(65,1),(52,14),(36,20),(.5,22)],56,cap=False); s.put(M.join([bs,bi]).dent(1.3,18,7).rot('x',-30).move(412,898,10).setup('pewter',tone='#6b6d6c')); w=lathe([(.5,0),(28,.2),(52,0)],50,cap=False); w.V[:,1]+=np.sin(w.V[:,0]*.21+w.V[:,2]*.13)*.7; s.put(w.rot('x',-30).move(412,903,8).setup('blood',edge=.8)); 
    s.put(sheet(lambda u,v:(470+u*58+7*np.sin(v*5),882+v*34+9*np.sin(u*4)+u*10,22-u*24+4*np.sin(u*11+v*7)+3*np.sin(v*13)),40,24,1).setup('cloth',tone='#8f7e66',weave=1.8,thread=.9,stain=1,dirt='#5a1c12'))
    # the saw, laid down with the teeth away from her hand
    bl=prism(np.array([(0,-9),(176,-7),(184,2)]+[(180-i*6.0+(0 if i%2 else 3),(9 if i%2 else 4.5)) for i in range(30)]+[(0,9)]),2.4,.6,1,L=7).dent(.4,18,3); hd=add(hull([(-6,0,3,8),(-34,2,3,9)],10),hull([(-34,2,3,9),(-56,-3,3,8),(-58,10,3,7)],10),L=6).dent(.8,10,4)
    for m,k in ((bl,('steel',dict(tone='#7b7f86',rust=.22))),(hd,('oak',dict(tone='#7d5a38',knots=0,ring=3)))): m.rot('z',166).move(1420,888,-8); s.put(m.setup(k[0],**k[1]))
    for x in (-10,-24): p=np.array([x,0]); r=np.deg2rad(166); s.put(nail(1420+p[0]*np.cos(r),888+p[0]*np.sin(r),4,3,abs(x)))
    def tool(p0,p1,tip,seed,tone='#83878f'):
        p0,p1=np.array(p0,float),np.array(p1,float); d=(p1-p0)/np.linalg.norm(p1-p0); n=np.array([-d[1],d[0],0]); L=np.linalg.norm(p1-p0); q=np.array([p0+d*L*t for t in np.linspace(0,1,30)]); s.put(tube(q,np.interp(np.linspace(0,1,30),[0,.04,.34,.38,.42,1],[2.4,4.6,4.0,5.0,2.4,1.5]),10).dent(.25,9,seed).setup('steel',tone=tone,rust=.1))
        if tip=='hook': s.put(tube(curve([p1,p1+d*9+n*1,p1+d*13+n*7,p1+d*8+n*11],14),np.linspace(1.6,.6,14),7).setup('steel',tone=tone,rust=.1))
        if tip=='spoon': s.put(hull([(*(p1+d*3),2),(*(p1+d*12+n*3),1.6),(*(p1+d*12-n*3),1.6),(*(p1+d*17),1.6)],8).setup('steel',tone=tone,rust=.1))
        if tip=='blade': s.put(prism([tuple((p1+d*k_+n*w_)[:2]) for k_,w_ in ((0,-2),(26,-6),(34,3),(20,5),(0,2.4))],2,.6,1,L=5).move(0,0,p1[2]-1).setup('steel',tone='#969aa2',rust=.05))
    tool((1476,800,-6),(1366,822,-8),'hook',3); tool((1484,826,-6),(1392,842,-8),'blade',4,'#7d8088'); tool((1470,776,-6),(1354,790,-8),'spoon',5,'#8a7a50')
    # needle, and the gut it was threaded with
    s.put(tube(curve([(1246,800,-10),(1258,788,-6),(1274,786,-6),(1286,796,-10)],16),np.linspace(.8,1.5,16),6).setup('steel',tone='#9a9ea6',rust=0)); s.put(tube(curve([(1286,796,-9),(1300,812,-12),(1282,826,-13),(1254,818,-13),(1240,834,-14),(1268,850,-14),(1300,842,-14)],50),.9,5).setup('rope',tone='#a89468',lay=2))
    return s
def drug(S,band=0,H=100):
    """a glazed drug jar: dull white, a painted band, crazed all over, chipped at the lip"""
    import materials as m; p=m.shift(S); n=len(p); y=S.R[:,1]; a=np.arctan2(S.R[:,2],S.R[:,0]); f=m.fbm(p,1/12,1/12,1/12,3,3); c=m.flat('#a59c86',n)*(1+f*.09)[:,None]; col=['#35506a','#5d6b3a','#7a3a24'][band]; t=a*28; w=5*np.sin(t*.30)
    b=(np.abs(y-20)<1.2)|(np.abs(y-24)<.7)|(np.abs(y-64)<1.2)|(np.abs(y-60)<.7); v=(np.abs(y-42-w)<1.5)|((np.hypot((t%10.5)-5.2,(y-42-w)-6*np.sign(np.sin(t*.6)))<2.6)); k=(b|v)*np.clip(.8+f*.6,0,1); c=m.mix(c,m.hexc(col),k*.85); ch=m.ss(.34,.5,m.fbm(p,1/7,1/7,1/7,3,9)-.25+(np.clip(S.curv,0,1)>.12)*.5); c=m.mix(c,m.hexc('#7d5638'),ch*.9); cr=m.ss(.10,.02,(lambda q:q[:,1]-q[:,0])(m.worley(p,1/9,1/9,1/9,5)))
    return dict(col=m.wearing(S,c,None,None,'#d8d0ba',edge=.5),h=f*.4-ch*.6,ink=cr*.16,gloss=np.full(n,.75,np.float32)*(1-ch))
def blood(S):
    import materials as m; n=len(S.R); f=m.fbm(S.R,1/22,1/22,1/22,3,3); c=m.mix(m.flat('#33110d',n),m.hexc('#54241c'),m.ss(-.2,.6,f)); return dict(col=c,gloss=np.full(n,.7,np.float32),h=f*.5,hatch=0*f)
MATS=dict(linen=linen,herb=herb,drug=drug,blood=blood)
def main(px,out=None):
    cm=calm((112,384,440,494,.9),(660,392,544,510,.9),(1184,410,304,350,.9),(575,948,452,36,1),(520,40,560,50,.6))
    return ship('infirmarium',build(),px,out,mats=MATS,calm=cm,amb=.44,lights=[dict(kind='dir',d=(-.45,-.8,.95),i=.56,soft=6)])
if __name__=='__main__': main(float(sys.argv[1]) if len(sys.argv)>1 else 1, sys.argv[2] if len(sys.argv)>2 else None)
