"""What things are made of. Each takes S (the seen points of a thing: S.R rest coordinates in the thing's own units, S.P world, S.N, S.UV,
S.seed, S.ao open sky 0..1, S.cav closeness of a corner 0..1, S.curv + on worn edges, S.x S.y stage position) and returns
col (n,3), and if wanted h (relief in units: it is lit), ink (0..1 pen marks), gloss, sub (a number that changes across a drawn joint), glow."""
import numpy as np
from noise import fbm, ridge, worley, ss
from core import hexc
f32 = np.float32
def mix(a, b, t): return a+(b-a)*np.clip(t,0,1)[...,None]
def flat(c, n): return np.broadcast_to(hexc(c) if isinstance(c,str) else f32(c),(n,3)).astype(f32).copy()
def shift(S, k=1.0):
    """the same stuff, another piece of it: rest coordinates pushed far off by the thing's seed"""
    return S.R*k + np.stack([S.seed*37.13, S.seed*11.7, S.seed*5.31],1).astype(f32)
def wearing(S, c, h, ink, light, dirt='#17120e', edge=1.0, grime=1.0):
    """every material: corners gather dirt, edges are rubbed pale"""
    n = fbm(S.P,.09,.09,.09,3,77); c = mix(c, hexc(dirt), grime*np.clip(S.cav*1.15+(1-S.ao)*.35-.12+n*.12,0,.8)); c = mix(c, light if not isinstance(light,str) else hexc(light), edge*ss(.10,.5,S.curv*(1+n*.9))*.62); return c

def oak(S, tone='#6b4a2e', dark='#2c1c12', pale='#a98457', saw=0.5, ring=7.0, line=0.75, worn=1.0, wet=0.0, soot=0.0, knots=1.0):
    """sawn or cloven timber; the grain runs along rest x"""
    p = shift(S); n=len(p); c=flat(tone,n); r1=np.modf(np.abs(np.sin(S.seed*12.9898)*43758.5))[0]; r2=np.modf(np.abs(np.sin(S.seed*78.233)*24634.6))[0]
    c*=(1+(r1-.5)*.22)[:,None]
    # knots: here and there a branch went through the board; the grain parts round it like water round a post (never a closed ring: that is an eye)
    w=worley(p*f32([1,1,0]),1/230,1/62,1,11,.7); on=(w[:,2]>.76)*knots; kx=w[:,3]*230; ky=w[:,4]*62; kd=np.sqrt((kx*.42)**2+ky**2); kr=ss(5.5,2.5,np.sqrt((kx*.5)**2+(ky*1.25)**2)+fbm(p,1/5,1/5,1/5,2,12)*2)*on
    # rings: cylinders round the tree's heart, which lies somewhere under the board, wandering along it
    y=S.R[:,1]+(r1-.5)*70-np.sign(ky)*np.exp(-(kd/17)**2)*on*11+fbm(p,1/230,1/90,1/90,2,3)*13; z=S.R[:,2]+26+r2*46+fbm(p,1/260,1/90,1/90,2,9)*15; r=np.sqrt(y*y+z*z)/ring+fbm(p,1/75,1/22,1/22,2,5)*.35
    f=r-np.floor(r); idx=np.floor(r); a=np.modf(np.abs(np.sin(idx*12.9898+S.seed)*43758.5))[0]
    c=mix(c,hexc(dark),(f**3)*.40*(.35+.9*a)); c=mix(c,hexc(pale),ss(.3,0,f)*.22*a)
    st=fbm(p,1/80,1/1.5,1/1.5,2,21); c*=(1+st*.10)[:,None]; big=fbm(p,1/150,1/40,1/40,3,31); c=mix(c,hexc(dark),np.clip(big,0,1)*.28); c=mix(c,hexc(pale),np.clip(-big,0,1)*.13)
    # pen: the late wood of the stronger rings, long broken strokes; checks that opened as it dried
    br=fbm(p,1/60,1/9,1/9,2,41); s1=fbm(p,1/110,1/3.6,1/3.6,2,43); d=np.minimum(f,1-f)*ring; wd=.38+.75*np.clip(br+a*.6,0,1)
    ink=np.clip(wd+.3-d,0,1)*np.clip(.25+br*.9+a*.75,0,1)*line*.72; ink=np.maximum(ink,ss(.42,.62,s1)*.34*line); ck=ss(.955,.985,ridge(p,1/260,1/11,1/11,2,51))*ss(.12,.5,fbm(p,1/90,1/30,1/30,2,55)); ink=np.maximum(ink,ck*.9)
    ink=np.maximum(ink*(1-kr),kr*ss(.1,.5,fbm(p,1/16,1/2.2,1/2.2,2,14))*.8); c=mix(c,hexc('#2a180e'),kr*.6)
    h=-ink*.5-(f**4)*.30+st*.12-ck*.8
    if saw: s=np.sin((p[:,0]+p[:,1]*.16+fbm(p,1/50,1/50,1/50,1,61)*3)*1.25); m=ss(0,.6,fbm(p,1/110,1/45,1/45,2,63))*saw; h+=s*.16*m; c*=(1-np.clip(s,0,1)*.10*m)[:,None]
    if soot: c=mix(c,hexc('#120e0c'),soot*np.clip(.6+big*.5,0,1))
    c=wearing(S,c,h,ink,pale,edge=worn); return dict(col=c,h=h,ink=ink,gloss=np.full(n,.06+wet,f32))
def iron(S, tone='#3b3c43', rust=0.5, bright=0.5, facet=1.0, size=15, scratch=.5):
    """wrought: hammer facets, rust where wet sits, edges rubbed bright"""
    p=shift(S); n=len(p); w=worley(p,1/size,1/size,1/size,5,.95); g=np.stack([np.sin(w[:,2]*77),np.sin(w[:,2]*131+1),np.sin(w[:,2]*191+2)],1); h=(w[:,3:6]*g).sum(1)*size*.055*facet+fbm(p,1/5,1/5,1/5,2,7)*.12
    c=flat(tone,n)*(1+(w[:,2]-.5)*.16*facet+fbm(p,1/28,1/28,1/28,3,9)*.12)[:,None]; ru=fbm(p,1/22,1/22,1/22,4,13); m=ss(.25-rust*.5,.75-rust*.35,ru+S.cav*.5+(1-S.ao)*.2)*min(1,rust*1.6)
    k=fbm(p,1/2.4,1/2.4,1/2.4,2,15); c=mix(c,hexc('#6a3c22')*(1+k*.22)[:,None]+f32([.05,.0,-.02])*np.clip(ru,0,1)[:,None],m*.72); h+=m*k*.22; pit=ss(.55,.9,fbm(p,1/3.2,1/3.2,1/3.2,1,17))*m; 
    # scratches: straight, fine, a few directions, thickest where the thing is used
    s=np.zeros(n,f32)
    for q,(u,v) in enumerate(((.95,.31),(.55,-.83),(.99,-.1))): e=np.stack([p[:,0]*u+p[:,1]*v,p[:,1]*u-p[:,0]*v+p[:,2]*.7,p[:,2]*0+q*9],1).astype(f32); s=np.maximum(s,ss(.80,.92,fbm(e,1/46,1/1.5,1,1,19+q)))
    s*=ss(-.1,.5,fbm(p,1/40,1/40,1/40,2,23))*scratch; c=mix(c,hexc('#9aa0aa'),s*.45*(1-m)); c=wearing(S,c,h,None,'#8b92a0',edge=bright*(1-m*.5))
    return dict(col=c,h=h,ink=pit*.45,gloss=np.clip(.55*(1-m)*bright*1.6,0,1))
def steel(S, tone='#6f747c', rust=.12, **k): k.setdefault('size',26); k.setdefault('facet',.5); k.setdefault('bright',.9); return iron(S,tone,rust,**k)
def brass(S, tone='#8a6a2c', rust=0, bright=.9, facet=.6, size=11):
    o=iron(S,tone,0,.4,facet,size,.3); p=shift(S); v=ss(.1,.7,fbm(p,1/16,1/16,1/16,3,33)+S.cav*.9); o['col']=mix(o['col'],hexc('#3f4a34'),v*.45); o['col']=mix(o['col'],hexc('#d8b56a'),ss(.1,.5,S.curv)*.6*bright); o['gloss']=np.full(len(p),.7*bright,f32); return o
def gilt(S, tone='#b08a35', **k): return brass(S,tone,bright=1.2,**k)
def pewter(S, tone='#7d7f7c', **k): k.setdefault('rust',.05); return iron(S,tone,**{**dict(size=18,facet=.35,bright=.8),**k})
def stone(S, tone='#6d6353', vary=.5, soot=0.0, warm='#7a5f42', cool='#5b5f64', crack=.6, moss=0.0, sz=1.0):
    """dressed or field stone. Colour differs by the thing's seed; for a whole wall as one mesh use `masonry`"""
    p=shift(S); return _stone(S,p,S.seed,tone,vary,soot,warm,cool,crack,moss,sz)
def _stone(S,p,sd,tone,vary,soot,warm,cool,crack,moss,sz):
    n=len(p); a=np.modf(np.abs(np.sin(sd*12.9898)*43758.5))[0]; b=np.modf(np.abs(np.sin(sd*78.233)*24634.6))[0]; c=flat(tone,n)*(1+(a-.5)*.55*vary)[:,None]; c=mix(c,hexc(warm),np.clip(b*2-1,0,1)*vary*.8); c=mix(c,hexc(cool),np.clip(1-b*2,0,1)*vary*.8)
    big=fbm(p,1/(34*sz),1/(22*sz),1/(34*sz),4,3); fine=fbm(p,1/(4.2*sz),1/(4.2*sz),1/(4.2*sz),3,5); c*=(1+big*.17+fine*.07)[:,None]; h=big*1.1*sz+fine*.38*sz; bed=fbm(p,1/(80*sz),1/(5*sz),1/(60*sz),2,7); h+=bed*.35*sz; c*=(1+bed*.06)[:,None]
    pit=ss(.60,.72,fbm(p,1/(3.4*sz),1/(3.4*sz),1/(3.4*sz),2,9))*ss(-.2,.5,fbm(p,1/(40*sz),1/(40*sz),1/(40*sz),2,10)); h-=pit*.6*sz; an=np.modf(np.abs(np.sin(sd*3.17)*999))[0]*np.pi; e=np.stack([(p[:,0]*np.cos(an)+p[:,1]*np.sin(an)),(p[:,1]*np.cos(an)-p[:,0]*np.sin(an)),p[:,2]],1).astype(f32); cr=ss(.945,.985,ridge(e,1/(260*sz),1/(52*sz),1/(75*sz),3,11))*ss(.1,.45,fbm(p,1/(70*sz),1/(70*sz),1/(90*sz),1,13))*crack; h-=cr*.9*sz; ink=np.maximum(cr*.8,pit*.42)
    tick=ss(.90,.97,ridge(p,1/(26*sz),1/(10*sz),1/20,1,15))*ss(.25,.6,fbm(p,1/(30*sz),1/(30*sz),1/30,2,17)); ink=np.maximum(ink,tick*.42)
    if moss: m=ss(.1,.6,fbm(p,1/30,1/30,1/30,4,19)+S.cav*.7)*moss; c=mix(c,hexc('#4a5230'),m*.75); h+=m*fine*.6
    if soot: c=mix(c,hexc('#15110f'),np.clip(soot,0,1)*np.clip(.75+big*.6,0,1) if np.isscalar(soot) else soot)
    c=wearing(S,c,h,ink,'#a39a86',edge=.8,grime=1.1); return dict(col=c,h=h,ink=ink,gloss=np.full(n,.05,f32))
def mortar(S, tone='#4e4538'): p=shift(S); f=fbm(p,1/5,1/5,1/5,3,3); g=ss(.4,.7,fbm(p,1/2.6,1/2.6,1/2.6,2,5)); c=flat(tone,len(p))*(1+f*.16)[:,None]; c=mix(c,hexc('#8a8270'),g*.35); return dict(col=wearing(S,c,None,None,'#7d7462',edge=.4),h=f*.8+g*.3,ink=ss(.5,.8,-f)*.35)
def leather(S, tone='#5d3b22', worn=.7, crease=.7, gloss=.25, fold=60, pale='#a57b4d', stain=.5):
    p=shift(S); n=len(p); big=fbm(p,1/90,1/90,1/90,4,3); f=fbm(p,1/2.6,1/2.6,1/2.6,2,5); c=flat(tone,n)*(1+big*.18+f*.05)[:,None]; r=np.zeros(n,f32)                      # creases: short, bent, crowding where the skin was folded; never a ring
    for q,(u,v) in enumerate(((.92,.39),(.80,-.60),(.30,.95))): e=np.stack([p[:,0]*u+p[:,1]*v,p[:,1]*u-p[:,0]*v+fbm(p,1/45,1/45,1/45,2,60+q)*13,p[:,2]*0+q*9],1).astype(f32); r=np.maximum(r,ss(.66,.84,fbm(e,1/fold/.7,1/2.7,1,1,7+q))*(.5+.5*(q==0)))
    r*=ss(-.05,.5,fbm(p,1/90,1/90,1/90,2,9))*crease; c=mix(c,hexc(pale),np.clip(-big,0,1)*worn*.22)
    st=ss(.25,.7,fbm(p,1/42,1/42,1/42,4,11))*stain; c=mix(c,hexc('#21140c'),st*.5); sc=ss(.95,.985,ridge(p,1/70,1/18,1/40,1,13))*ss(.1,.5,fbm(p,1/50,1/50,1/50,2,15))*worn; c=mix(c,hexc(pale),sc*.5)
    c=wearing(S,c,None,None,pale,edge=worn,grime=.9); return dict(col=c,h=-r*.7+f*.09+big*1.2,ink=r*.36,gloss=np.full(n,gloss,f32)*np.clip(1-st,0,1))
def rope(S, tone='#9a8258', lay=5.0, r=4.0):
    """along a tube(): strands laid over the round"""
    s=S.UV[:,0]; a=S.UV[:,1]; ph=s/lay+a*3/(2*np.pi); f=ph-np.floor(ph); d=np.minimum(f,1-f); fib=fbm(np.stack([s*.2,a*8+s*.9,s*0+S.seed],1).astype(f32),1,1,1,2,3); c=flat(tone,len(s))*(1+fib*.14)[:,None]; c=mix(c,hexc('#4a3a24'),ss(.22,.02,d)*.6)
    return dict(col=wearing(S,c,None,None,'#c9b487',edge=.3),h=np.sqrt(np.clip(d*2,0,1))*1.4,ink=ss(.14,.03,d)*.6)
def cloth(S, tone='#8d7f66', weave=2.4, thread=.5, stain=.4, pale='#c9bda0', dirt='#3a2e22'):
    p=shift(S); n=len(p); x=p[:,0]/weave; y=p[:,1]/weave; o=(np.floor(x)+np.floor(y))%2; fx=np.abs(x-np.floor(x)-.5)*2; fy=np.abs(y-np.floor(y)-.5)*2; k=np.where(o>0,1-fx**2*.8,1-fy**2*.8); sl=fbm(p,1/60,1/2.4,1,2,3)+fbm(p,1/2.4,1/60,1,2,5); c=flat(tone,n)*(1+(k-.7)*.16*thread+sl*.05)[:,None]
    st=ss(.2,.8,fbm(p,1/70,1/70,1/70,4,7))*stain; c=mix(c,hexc(dirt),st*.4); return dict(col=wearing(S,c,None,None,pale,edge=.5,grime=.8),h=k*.22*thread+sl*.12,ink=np.zeros(n,f32))
def vellum(S, tone='#cdb98c', age=.5, pores=.6, stain=.4, edge_px=26, W=600, H=600, gutter=0.0, art=None):
    """skin, limed and scraped. UV 0..1 over the leaf (W x H units) browns it toward its edges. art: RGBA picture laid on by UV"""
    p=shift(S); n=len(p); big=fbm(p,1/150,1/150,1/150,4,3); f=fbm(p,1/9,1/9,1/9,3,5); c=flat(tone,n)*(1+big*.055+f*.018)[:,None]; u,v=S.UV[:,0],S.UV[:,1]; d=np.minimum(np.minimum(u,1-u)*W,np.minimum(v,1-v)*H)+f*7+big*9
    c=mix(c,hexc('#8f6d3e'),(ss(edge_px*2.6,0,d)*.42+ss(edge_px*.7,0,d)*.4)*age); st=ss(.46,.74,fbm(p,1/170,1/170,1/170,4,17)); rim=np.exp(-((st-.12)/.09)**2)*(st>.005); c=mix(c,hexc('#9c7a48'),(st*.26+rim*.16)*stain)
    po=ss(.60,.78,fbm(p,1/2.3,1/2.3,1/2.3,1,7))*ss(.05,.6,fbm(p,1/80,1/80,1/80,3,9)); c=mix(c,hexc('#8a6a42'),po*.45*pores)
    if gutter: x=np.abs(S.R[:,0]); c=mix(c,hexc('#3a2616'),gutter*(np.exp(-(x/15)**1.3)*.75+np.exp(-(x/52)**1.6)*.34)); c=mix(c,hexc('#efe0ba'),gutter*np.exp(-((x-96)/34)**2)*.10)
    ink=np.zeros(n,f32); o=dict(h=f*.10+big*.8-po*.12,ink=ink,gloss=np.full(n,.04,f32))
    if art is not None: a=sample(art,u,v); c=c+(a[:,:3]-c)*(a[:,3:]*(1-np.clip(f*.25+.05,0,.5))[:,None])
    o['col']=wearing(S,c,None,None,'#e8dcbc',edge=.45,grime=.7,dirt='#3b2a18'); return o
def pages(S, tone='#bfa877', t=2.1):
    """the cut edges of many leaves; rest z (or the axis across the leaves) counts them"""
    p=shift(S); n=len(p); z=(p[:,2]+fbm(p,1/60,1/60,0,2,3)*.9)/t; i=np.floor(z); f=z-i; a=np.modf(np.abs(np.sin(i*12.98)*43758.5))[0]; d=np.minimum(f,1-f)*t; c=flat(tone,n)*(.78+a*.36)[:,None]; ink=np.clip(1-d/.55,0,1)*(.25+.6*(a>.45))*np.clip(.6+fbm(p,1/40,1/40,1/40,2,5),0,1); return dict(col=wearing(S,c,None,None,'#dcc99c',edge=.4),h=-ink*.6+a*.7,ink=ink*.75)
def bone(S, tone='#b9a888'): p=shift(S); f=fbm(p,1/8,1/2.5,1/8,3,3); b=fbm(p,1/30,1/30,1/30,3,5); c=mix(flat(tone,len(p))*(1+f*.06)[:,None],hexc('#6b5236'),np.clip(b,0,1)*.45); cr=ss(.955,.99,ridge(p,1/60,1/16,1/30,2,7))*.7; return dict(col=wearing(S,c,None,None,'#e2d8bf'),h=f*.2-cr*.4,ink=cr*.7,gloss=np.full(len(p),.2,f32))
def wax(S, tone='#c9b68a', gloss=.5): p=shift(S); b=fbm(p,1/14,1/14,1/14,3,3); c=flat(tone,len(p))*(1+b*.08)[:,None]; return dict(col=wearing(S,c,None,None,'#f0e4c4',edge=.6,grime=.5,dirt='#5a4426'),h=b*.4,gloss=np.full(len(p),gloss,f32))
def pot(S, tone='#6c5136', glaze='#4b5a3a', drip=.5, H=80, gloss=.6):
    """thrown and dipped: throwing rings, a glaze that ran and stopped"""
    p=shift(S); n=len(p); y=S.R[:,1]; e=fbm(p,1/16,1/60,1/16,3,3)*14; g=ss(-2,2,(H*drip+e)-y); ri=np.sin(y*1.35+fbm(p,1/40,1/40,1/40,2,5)*2); c=flat(tone,n)*(1+ri*.05+fbm(p,1/5,1/5,1/5,3,7)*.08)[:,None]; gl=flat(glaze,n)*(1+fbm(p,1/12,1/22,1/12,3,9)*.2)[:,None]; c=c+(gl-c)*g[:,None]; ln=g*(1-g)*4; sp=ss(.62,.8,fbm(p,1/3,1/3,1/3,1,11)); c=mix(c,hexc('#231a12'),sp*.35); return dict(col=wearing(S,c,None,None,'#b59a6e',edge=.7),h=ri*.22+g*.6,ink=ln*.35,gloss=g*gloss+.05)
def glass(S, tone='#3d5a45', fill=None, level=.5, H=80):
    p=shift(S); n=len(p); c=flat(tone,n); b=fbm(p,1/18,1/26,1/18,2,3); c*=(1+b*.18)[:,None]; rim=1-np.abs(S.N[:,2]); c=mix(c,hexc('#101410'),ss(.35,.95,rim)*.55)
    if fill: k=ss(1.2,-1.2,H*(1-level)-S.R[:,1]); c=c+(hexc(fill)-c)*(k*.72)[:,None]
    bu=ss(.84,.93,fbm(p,1/1.7,1/2.4,1/1.7,1,5))*ss(-.1,.6,fbm(p,1/24,1/24,1/24,2,6)); c=mix(c,hexc('#a9b8a4'),bu*.22); sm=ss(.1,.8,fbm(p,1/34,1/20,1/34,3,8)); c=mix(c,hexc('#8f8f7c'),sm*.16); return dict(col=c,h=b*.6,ink=bu*.0,gloss=np.full(n,1.0,f32))
def slate(S, tone='#2d3135', chalk=.3, art=None):
    p=shift(S); n=len(p); b=fbm(p,1/160,1/40,1/60,4,3); f=fbm(p,1/5,1/3,1/5,3,5); c=flat(tone,n)*(1+b*.13+f*.05)[:,None]; sm=ss(.05,.8,fbm(p,1/110,1/46,1/80,3,7))*chalk; c=mix(c,hexc('#8b9092'),sm*.28); s=ss(.95,.985,ridge(p,1/90,1/14,1/40,1,9))*ss(.1,.5,fbm(p,1/60,1/60,1/60,2,11)); c=mix(c,hexc('#59616a'),s*.5)
    if art is not None: a=sample(art,S.UV[:,0],S.UV[:,1]); c=c+(a[:,:3]-c)*(a[:,3:]*np.clip(.75+f*.8,0,1)[:,None])
    return dict(col=wearing(S,c,None,None,'#7b858d',edge=.7),h=b*.7+f*.2-s*.2,ink=np.zeros(n,f32),gloss=np.full(n,.12,f32))
def coal(S, heat=0.0, tone='#1d1a1b'):
    """heat 0..1: how deep it glows (in its cracks and on its underside, orange, never red)"""
    p=shift(S); n=len(p); f=fbm(p,1/7,1/7,1/7,3,3); w=worley(p,1/8,1/8,1/8,5); g=np.stack([np.sin(w[:,2]*77),np.sin(w[:,2]*131),np.sin(w[:,2]*191)],1); h=(w[:,3:6]*g).sum(1)*1.6+f*.3; c=flat(tone,n)*(1+(w[:,2]-.5)*.4)[:,None]; o=dict(col=c,h=h,ink=np.zeros(n,f32),gloss=np.full(n,.5*(1-heat),f32))
    if heat: k=np.clip(heat*1.5-.35+fbm(p,1/13,1/13,1/13,3,7)*.55+S.cav*.5*heat-ss(.0,.5,S.curv)*.25,0,1); a=hexc('#7a2c0c')*0; e=mix(mix(np.zeros((n,3),f32),f32([.70,.24,.05]),ss(.0,.45,k)),f32([1.0,.72,.30]),ss(.5,1.0,k)); o['glow']=e; ash=ss(.2,.7,f+.2)*(1-ss(.3,.6,k)); o['col']=mix(c,hexc('#6d655f'),ash*.55*heat)
    return o
def flame(S, tone='#ffb450'): n=len(S.R); v=S.UV[:,1]; return dict(col=flat('#000000',n),glow=mix(flat('#fff0c0',n),hexc('#d9701c'),v),hatch=0*v)
def fur(S, tone='#5a4a3a', long=14): p=shift(S); f=fbm(p,1/long,1/1.6,1/1.6,2,3); b=fbm(p,1/40,1/14,1/14,3,5); c=flat(tone,len(p))*(1+f*.22+b*.15)[:,None]; return dict(col=wearing(S,c,None,None,'#9a8468'),h=f*.8,ink=ss(.35,.8,-f)*.5)
def paint(S, tone='#6d2a20', under='oak', chip=.5, **k):
    """old paint over timber, flaked where it is rubbed"""
    import materials as M; o=getattr(M,under)(S,**k); p=shift(S); f=fbm(p,1/26,1/9,1/9,4,71); m=ss(-.25-.4*(1-chip),-.12-.4*(1-chip),f-S.curv*1.2*chip); c=flat(tone,len(p))*(1+fbm(p,1/30,1/30,1/30,3,73)*.13)[:,None]; c=wearing(S,c,None,None,'#a8886a',edge=.25); o['col']=o['col']+(c-o['col'])*m[:,None]; o['h']=o['h']*(1-.6*m)+m*.5; o['ink']=np.maximum(o['ink']*(1-m*.8),m*(1-m)*4*.55); return o
def velvet(S, tone='#4a1420', pale=None): p=shift(S); n=len(p); b=fbm(p,1/26,1/26,1/26,4,3); f=fbm(p,1/3,1/3,1/3,2,5); r=1-np.abs(S.N[:,2]); c=flat(tone,n)*(1+b*.22+f*.05)[:,None]; pale=hexc(tone)*1.65+f32([.05,.04,.03]) if pale is None else hexc(pale); c=mix(c,pale,ss(.45,.95,r)*.30); wr=ss(.35,.8,b)*.3; c=mix(c,hexc('#5d3a34'),wr*.4); return dict(col=wearing(S,c,None,None,pale,edge=.25,grime=.8),h=b*.8+f*.12,ink=np.zeros(n,f32))
def sample(img, u, v):
    h,w=img.shape[:2]; x=np.clip(u*w-.5,0,w-1.001); y=np.clip(v*h-.5,0,h-1.001); i=x.astype(np.int32); j=y.astype(np.int32); a=(x-i)[:,None].astype(f32); b=(y-j)[:,None].astype(f32); i1=np.minimum(i+1,w-1); j1=np.minimum(j+1,h-1)
    return (img[j,i]*(1-a)+img[j,i1]*a)*(1-b)+(img[j1,i]*(1-a)+img[j1,i1]*a)*b
def feather(S, tone='#b9ae98'): x=S.R[:,0]; y=S.R[:,1]; q=(x-np.abs(y)*1.2)/2.0; f=np.abs(q-np.floor(q)-.5)*2; b=fbm(S.R,1/20,1/8,1,2,3); c=flat(tone,len(x))*(1+b*.18)[:,None]; return dict(col=mix(c,hexc('#5a4c3c'),ss(.75,1,f)*.45),h=f*.3,ink=ss(.88,1,f)*.35)
