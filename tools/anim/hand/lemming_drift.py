"""A heap that moves as a wave."""
from dsl import *
import copy,random
# ---- lemming_drift: a heap that is an animal only in its movement: a wave runs through it
B=rig('lemming_drift')['bones'];L={b:B[b]['pivot'] for b in B if b.startswith('lem_')}
G=462;x0=min(p[0] for p in L.values());x1=max(p[0] for p in L.values());y0=min(p[1] for p in L.values());rnd=random.Random(5)
J={b:(rnd.uniform(-1,1),rnd.uniform(-1,1)) for b in L}
def wave(i,front,down,turn,reach):
    """K at three moments; those near the front and high up go over the crest, the rest press after them"""
    out={}
    for b,(x,y) in L.items():
        u=1-(x-x0)/(x1-x0);h=(G-y)/(G-y0);g=max(0,u-.35)/.65
        out[b]=(front*(.18+.25*u)+reach*g*(.45+.55*h),down*(G-14-y)*g*h,turn*g*h+J[b][0]*9)
    return out
def pose(W,q,hop=0):
    return dict(s={b:(round(v[0]*q),round(v[1]*q-hop*(.5+.5*J[b][1]))) for b,v in W.items()},b={b:round(v[2]*q) for b,v in W.items()})
def pour(d,i,front,down,turn,reach,**o):
    W=wave(i,front,down,turn,reach)
    return clip(d,i,k(.3,'io',**pose(W,-.16,7)),k(i-.08,'io',**pose(W,-.2,9)),k(i,'lin',**pose(W,.86,12)),k(i+.1,'out',**pose(W,1,0)),k(i+.26,'io',**pose(W,.86,3)),plant=False,**o)
def jitter(d,n,a,fx,rel=None):
    r=random.Random(9);K=[]
    for j in range(n): K.append(k(.1+.8*j/n,'io',s={b:(r.uniform(-a,a),-abs(r.uniform(0,a*1.6))) for b in L},b={b:r.uniform(-a*1.6,a*1.6) for b in L}))
    return clip(d,.5,*K,plant=False,fx=fx,**({'release':rel} if rel else {}))
sq=lambda t,q:k(t,'io',s={b:(-(x-(x0+x1)/2)*.0-4*q,(G-y)*.1*q) for b,(x,y) in L.items()},b={b:J[b][0]*12*q for b in L})
def recoil(q):return dict(s={b:(-q*(.4+.9*(1-(x-x0)/(x1-x0)))*(1+.4*J[b][0]),-q*.35*max(0,J[b][1])) for b,(x,y) in L.items()},b={b:-q*.7*J[b][0] for b in L})
order=sorted(L,key=lambda b:L[b][0]);dead={}
for n,b in enumerate(order):
    x,y=L[b];h=(G-y)/(G-y0);tx=x0-46+(x1-x0+92)*n/(len(order)-1);ty=G-4-(n%3)*13+J[b][1]*4;dead[b]=(-(tx-x)*1.0,ty-y,(70+70*h)*(1 if J[b][0]>0 else -1)*(.35+.65*h))
D=lambda q:dict(s={b:(round(v[0]*q),round(v[1]*q)) for b,v in dead.items()},b={b:round(v[2]*q) for b,v in dead.items()})
def die(t,q,lift):
    o=D(q)
    for b in o['s']: o['s'][b]=(o['s'][b][0],o['s'][b][1]-lift*(.5+.5*J[b][1]))
    return o
S={'base':'foe_mass_rooted','intents':{'Gnaw':'strike','Pour Over':'heavy'},'sway':0.4,
 'idle':clip(2.6,None,*[k(t,'io',s={b:(1.6*math.sin(L[b][0]*.05+t*6.283),1.5*math.cos(L[b][1]*.08+L[b][0]*.03+t*6.283)) for b in L},b={b:2.6*math.sin(L[b][0]*.07-t*6.283+J[b][0]) for b in L}) for t in(0,.25,.5,.75)],fx=None,loop=True,plant=False),
 'strike':pour(.85,.5,34,.2,22,34),'heavy':pour(1.2,.58,44,.8,60,96,hide=[[.55,.92,['00_heap']]]),'hex':jitter(1.0,7,5,'hex',.5),'rouse':jitter(1.0,7,5,'buff'),
 'guard':clip(.8,.35,sq(.35,1),sq(.72,.9),plant=False,fx='ward'),
 'hit':clip(.42,None,k(.14,'snap',**recoil(9)),k(.5,'out',**recoil(3)),fx=None,plant=False,still=.7),'hit_heavy':clip(.8,None,k(.12,'snap',**recoil(22)),k(.45,'io',**recoil(-5)),k(.75,'io',**recoil(2)),fx=None,plant=False),
 'step':jitter(.5,3,3,None),
 'death':death(1.5,k(.12,'snap',**recoil(12)),k(.24,'io',**die(.24,.04,9)),k(.56,'in',**die(.5,.98,0)),k(.63,'out',**die(.6,.98,7)),k(.7,'in',**die(.7,1,0)),k(1.0,'io',**die(1,1.02,0)),plant=False,hide=[[.34,1.0,['00_heap']]])}
S['sweep']=copy.deepcopy(S['heavy']);S['protect']=copy.deepcopy(S['guard']);dump('lemming_drift',S)
