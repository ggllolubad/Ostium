"""The frame every shop panel hangs in: four oak rails pegged together, iron at the corners, the title board, the alms dish and the pull ring.
The parts stand where shop_panel.gd writes (layout.json title, dish, close, and the keeper's line between the two bottom studs); wood, iron,
repairs and wear differ from panel to panel (`style`), so no two frames are the same drawing."""
import numpy as np, sys, os, cv2
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import mesh as M, core as C
from kit import *
X0,X1,Y0,Y1=40,1560,52,997            # outer edge
I=(94,102,1506,938)                   # opening
def rail(x0,y0,x1,y1,seed,inner,d=46,**k):
    """a rail with its inner arris planed off, stopped short of the joints"""
    w,h=x1-x0,y1-y0; lng=max(w,h); sh=min(w,h); m=box(lng,sh,d,4,L=None); ch=box(lng-190,16,60,1).rot('x',45 if inner<0 else -45).move(0,inner*sh/2,d-3); m=cut(m,ch,L=17).dent(1.3,42,seed,2,(.3,1,1)); m.crease=30
    if h>w: m.rot('z',90)
    return m.move((x0+x1)/2,(y0+y1)/2,0).setup('oak',seed=seed*3.7%900,**k)
def frame(S_, seed=1, tone='#5b3e29', iron='#3a3a41', rust=.45, title='#33241a', fix=None, dish='pewter', corner='spear', cramp='iron'):
    s=C.Scene(); g=rnd(seed); k=dict(tone=tone,worn=1.1,saw=.35)
    s.put(rail(X0,Y0,I[0],Y1,seed*11+1,-1,**k), rail(I[2],Y0,X1,Y1,seed*11+2,1,**k), rail(I[0]-1,Y0+2,I[2]+1,I[1],seed*11+3,1,d=43,**k), rail(I[0]-1,I[3],I[2]+1,Y1-1,seed*11+4,-1,d=43,**k))
    for cx,cy in ((67,77),(1533,960),(67,960)):                    # draw-bored pegs, each cut off by eye
        for q in (-1,1): m=hull([(np.cos(a)*5.2*g.uniform(.85,1.1),np.sin(a)*5.2,z,1.2) for a in np.arange(7)*.9 for z in (0,5+g.uniform(-1,2))],6).move(cx+q*13,cy+q*9+g.uniform(-2,2),43); s.put(m.setup('oak',tone='#8a6a45',edge=.7))
    # -- corners: a different smith's hand, or a different year, at each
    def ell_(cx,cy,sx,sy,a,b,w,seed,nails,t=5,tone=iron,rust=rust,cutoff=False):
        h=w/2; P=[(-h,-h),(a-w*.2,-h*.9),(a,-h*1.15),(a+w*.55,0),(a,h*1.15),(a-w*.2,h*.9),(h*1.5,h),(h,h*1.5),(h*.9,b-w*.2),(h*1.15,b),(0,b+w*.55),(-h*1.15,b),(-h*.9,b-w*.2)]
        if cutoff: P=[(-h,-h),(a*.55,-h),(a*.55-6,-h*.2),(a*.55+3,h*.3),(a*.55-4,h),(h*1.4,h),(h,h*1.5),(h*.9,b-w*.2),(h*1.15,b),(0,b+w*.55),(-h*1.15,b),(-h*.9,b-w*.2)]
        if corner=='square': P=[(-h,-h),(a,-h),(a,h),(h*1.3,h),(h,h*1.3),(h,b),(-h,b)]
        if corner=='leaf': P=[(-h,-h),(a*.55,-h*.8),(a*.72,-h*1.3),(a+w*.3,-h*.7),(a+w*.7,0),(a+w*.3,h*.7),(a*.72,h*1.3),(a*.55,h*.8),(h*1.5,h),(h,h*1.5),(h*.8,b*.55),(h*1.3,b*.72),(h*.7,b+w*.3),(0,b+w*.7),(-h*.7,b+w*.3),(-h*1.3,b*.72),(-h*.8,b*.55)]
        s.put(prism(rough_poly(np.array(P)*[sx,sy],1.2,9,seed,18),t,1.8,2,L=9).dent(.8,12,seed).move(cx,cy,44).setup('iron',tone=tone,rust=rust))
        for i,(u,v) in enumerate(nails): s.put(nail(cx+u*sx,cy+v*sy,48.5,5.5,seed*7+i))
    ell_(64,75,1,1,100,92,34,seed*5+1,[(0,0),(48,0),(94,1),(1,52),(0,88)]); ell_(64,969,1,-1,78,110,33,seed*5+2,[(0,0),(72,0),(0,48),(0,104)]+([(40,1)] if g.random()<.5 else []),rust=min(.9,rust+.2))
    ell_(1535,969,-1,-1,112,80,34,seed*5+3,[(0,0),(56,1),(106,0),(0,76)],cutoff=(fix=='broken'),rust=rust); ell_(1533,82,-1,1,60,96,40,seed*5+4,[(-1,46),(0,92),(56,0)])
    # -- the title board: a dark plank held by two cramps
    b=box(548,58,15,4,L=15).dent(1.3,44,seed*5+7,2,(.3,1,1)); s.put(b.move(800,65,42).setup('oak',tone=title,dark='#120c08',pale='#7a5a3c',line=.35,knots=0,hatch=.35,seed=seed*17%700,saw=.15))
    for sx in (-1,1):
        x=800+sx*262; s.put(prism(rough_poly([(-9,-36),(9,-36),(10,0),(8,36),(-9,37),(-10,2)],.9,8,seed+sx,14),6,2,2,L=8).dent(.7,10,seed+9+sx).move(x,65,56).setup('iron',tone=iron,rust=rust)); s.put(nail(x,38,61,5,seed+21*sx), nail(x+sx,92,61,5,seed+22*sx))
    # -- the alms dish on its bracket, and the tally board under it where the sum is written
    s.put(tube(curve([(1404,112,44),(1404,104,58),(1404,92,72),(1404,80,80)],16),[7]*10+[6]*6,9).setup('iron',tone=iron,rust=rust))
    s.put(box(178,31,9,3,L=12).dent(1.0,28,seed*5+8,2,(.4,1,1)).move(1404,109,62).setup('oak',tone=title,dark='#120c08',pale='#7a5a3c',line=.35,knots=0,hatch=.35,saw=.1)); s.put(nail(1324,109,70,3.6,seed+31),nail(1484,110,70,3.6,seed+32))
    # rolled lip, broad rim, a step down into the well; knocked out of true, and marked by its kind
    pr=[(.5,17.5),(30,16.6),(44,14.6),(50.5,10),(53,3.2),(55.5,1.4),(66,-1.4),(70,-4.2),(73.5,-3.6),(74,-.6),(71,1.6),(62,4),(56,13),(46,20),(.5,22)]
    d=lathe(pr,72,cap=False).refine(7).dent(1.5,24,seed*5+9); an=np.arctan2(d.V[:,2],d.V[:,0]); rr=np.hypot(d.V[:,0],d.V[:,2]); a1,a2=g.uniform(-2.6,-.4),g.uniform(.3,2.6)
    for q,k,w in ((a1,6.5,.20),(a2,-3.5,.32)): e=np.exp(-((np.angle(np.exp(1j*(an-q))))/w)**2)*np.clip((rr-50)/20,0,1); d.V[:,1]+=k*e; d.V[:,[0,2]]*=(1-.035*abs(k)/6*e)[:,None]
    d.crease=24; put=lambda m:m.rot('x',-52).move(1404,64,92); s.put(put(d).setup(*DISH[dish][:1],**DISH[dish][1]))
    n=dict(pewter=30,brass=22,wood=0,clay=0,iron=7)[dish]
    for i in range(n):                                            # punched beads (some flattened), or the rivets of a mended one
        if n>8 and g.random()<.12: continue
        q=i*2*np.pi/n+g.normal(0,.02); q_=(63 if n>8 else 60)+g.normal(0,.5); y=-.9 if n>8 else .4; m=hull([(np.cos(q)*q_+u,y+v,np.sin(q)*q_+w,.8) for u in (-1.3,1.3) for w in (-1.3,1.3) for v in (0,-1.4)],5) if n>8 else hull([(np.cos(q)*q_+u,y+v,np.sin(q)*q_+w,1) for u in (-2.2,2) for w in (-2,2.2) for v in (0,-1.6)],5); s.put(put(m).setup(DISH[dish][0],edge=.45,**DISH[dish][1]))
    if dish in('wood','clay'):                                    # nicks cut round the rim
        for i in range(24): q=i*2*np.pi/24+g.normal(0,.03); s.put(put(tube(np.array([(np.cos(q)*57.5,.6,np.sin(q)*57.5),(np.cos(q+.09)*66,-1.9,np.sin(q+.09)*66)]),.9,5)).setup('coal',edge=.25))
    # -- the pull ring, hanging from a staple in the corner plate
    a=np.arange(40)*2*np.pi/40; rr=5.4*(1+.10*np.sin(a*3+seed)); s.put(tube(np.stack([1532+26*np.sin(a),62-27*np.cos(a),60+7*np.cos(a)],1),rr,11,closed=True).setup('iron',tone='#4a4b52',rust=.2,bright=.9,size=9)); s.put(tube(curve([(1524,34,46),(1524,33,62),(1532,31,70),(1540,33,62),(1540,34,46)],20),4.2,9).setup('iron',tone=iron,rust=rust)); s.put(prism(rough_poly([(1512,22),(1552,22),(1556,50),(1532,58),(1508,50)],1,8,seed,14),6,2,2,L=8).dent(.7,10,seed).move(0,0,42).setup('iron',tone=iron,rust=rust))
    # -- the two studs the keeper's line is written between
    for x in (556,1044): s.put(nail(x,967,43,9,seed+x,flat=True))
    if fix=='patch':                                              # a new piece let into the worn left stile
        P=[(-22,-60),(20,-64),(24,0),(18,58),(-20,62)]; s.put(prism(P,4,1,2,L=10).restswap((1,0,2)).move(66,560,43.5).setup('oak',tone='#8f6d47',seed=5)); [s.put(nail(66+q[0],560+q[1],47,3.6,i+seed)) for i,q in enumerate(((-12,-50),(13,-46),(12,46),(-11,50)))]
    if fix=='lash':                                               # a split held shut with cord
        for i in range(5): y=600+i*9; s.put(tube(curve([(36,y,10),(36,y+1,46),(66,y+3,50),(98,y+2,46),(99,y,10)],24),4,9).setup('rope',tone='#8d774f',lay=5.5))
        s.put(tube(curve([(60,618,54),(74,630,58),(70,654,56),(78,676,50)],20),3.4,8).setup('rope',tone='#8d774f',lay=5))
    if fix=='clamp': s.put(*strap([(36,700),(100,702)],24,z=44,t=5,seed=seed,tone='#4b4c54',rust=.15,nails=(.2,.8),tip=''))
    for m in s: m.layer=1
    S_.extend(s)
CLIP=(66,76,1534,966)
DISH=dict(pewter=('pewter',dict(tone='#56575a',rust=.12)),wood=('oak',dict(tone='#6d4c30',knots=0,ring=5,worn=1.2)),brass=('brass',dict(tone='#7a6231')),clay=('pot',dict(tone='#7a5238',glaze='#5d6a44',H=0)),iron=('iron',dict(tone='#4a4b50',rust=.4)))
CAM=lambda y=300,D=2600: C.Flat((800,y),D)
def calm(*rects, soft=14):
    """a mask of the places the game writes on: [x,y,w,h] or (x,y,w,h,strength)"""
    m=np.zeros((1250,2400),np.float32)
    for r in rects: x,y,w,h=[int(v) for v in r[:4]]; k=r[4] if len(r)>4 else 1; q=m[y+125:y+h+125,x+400:x+w+400]; np.maximum(q,k,out=q)
    return cv2.GaussianBlur(m,(0,0),soft)
def veil(h,w):
    """the dark over the room round the frame, as the old panels had it (190..205 of 255 at the rim, thinning to 158 beside the frame)"""
    y,x=np.mgrid[0:h,0:w].astype(np.float32); u=(x/w-.5)*2; v=(y/h-.5)*2; r=np.sqrt(u*u+v*v); a=.60+.20*np.clip((r-.55)/.86,0,1)**1.2; rgb=np.zeros((h,w,3),np.float32); g=np.clip(1-r*.7,0,1)[...,None]; return rgb+g*np.float32([.045,.04,.035]),a
def ship(name, s, px, out=None, q_=90, **k):
    """render, lay on the veil, save. px 2 = 4800 x 2500 as the game wants it"""
    kw=dict(lights=[dict(kind='dir',d=(-.5,-.75,.85),i=.72,soft=5)],verbose=True,clip=CLIP); kw.update(k);
    if os.environ.get('INK3D_CROP'):                              # x,y,w,h in stage units: a close look at one part, quickly, no veil
        x,y,w,h=[int(v) for v in os.environ['INK3D_CROP'].split(',')]; c=kw.pop('cam',CAM()); c.x0,c.y0=x,y; cm=kw.pop('calm',None); cm=None if cm is None else cm[max(0,y+125):y+125+h,max(0,x+400):x+400+w]; o=C.render(s,c,w,h,px,calm=cm,**kw); C.save(out,o['rgb']); return o
    out=out or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/ui/panels',name+'.webp'); rgb,a=C.render_tiled(s,kw.pop('cam',CAM()),2400,1250,px,**kw); a=np.clip(a,0,1); h,w=a.shape
    # the frame's shadow on the room behind, then the veil under everything that is empty; in strips, to be light on memory
    q=max(1,int(px*2)); sm=cv2.resize(a,(w//q,h//q),interpolation=cv2.INTER_AREA); u=px/q; sh=cv2.resize(cv2.GaussianBlur(cv2.warpAffine(sm,np.float32([[1,0,10*u],[0,1,16*u]]),(w//q,h//q)),(0,0),14*u),(w,h),interpolation=cv2.INTER_LINEAR)*.75; vr,va=veil(h//q,w//q); vr=cv2.resize(vr,(w,h),interpolation=cv2.INTER_LINEAR); va=cv2.resize(va,(w,h),interpolation=cv2.INTER_LINEAR); im=np.empty((h,w,4),np.uint8)
    for y in range(0,h,250):
        z=slice(y,y+250); A0=a[z]; v=1-(1-va[z])*(1-sh[z]); A=A0+(1-A0)*v; c=(rgb[z]/255.*A0[...,None]+vr[z]*((1-A0)*v)[...,None])/np.maximum(A,1e-4)[...,None]; im[z]=np.clip(np.dstack([c,A])*255+.5,0,255).astype(np.uint8)
    from PIL import Image; I=Image.fromarray(im); I.save(out,quality=q_,method=4) if str(out).endswith('webp') else I.save(out)
