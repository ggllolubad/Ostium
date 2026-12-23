"""Venom Spider, Spire Wasps, Crucible."""
from dsl import *
C=lambda dur,imp,*K,**o:clip(dur,imp,*K,**{'plant':False,'free':True,**o})
# ---- venom_spider: hangs by her thread; she drops down it, and when she dies it parts
V='venom_spider';T={'leg_n1':(4,418),'leg_n2':(34,534),'leg_n3':(337,582),'leg_n4':(299,94),'leg_f1':(18,307),'leg_f2':(15,443),'leg_f3':(404,533),'leg_f4':(299,75)}
def L(w,car=0):return {a:turn(V,[(a,T[a])],[w[a]],car)[a] for a in w}
fang=lambda a,p=0:{'chelicera_n':a,'chelicera_f':a*.9,'palp_n':p,'palp_f':-p}
low=lambda y,x=0:{'thread':(x,y)}
fell=lambda y,x=0:{'abdomen':(x,y)}
hang={'thread':0}
bite=lambda d,imp,y,x,a=1:C(d,imp,k(imp-.24,'out',s=low(-22,-6),b={**fang(-40*a,-10),'leg_n1':-14,'leg_f1':-14,'leg_n2':-10,'leg_f2':-10,'body':-8,'thread':2}),k(imp-.12,'io',s=low(-24,-6),b={**fang(-46*a,-12),'leg_n1':-16,'leg_f1':-16,'leg_n2':-12,'leg_f2':-12,'body':-9,'thread':2}),
  k(imp,'lin',s=low(y,x),b={**fang(-8,8),'leg_n1':16,'leg_f1':14,'leg_n2':12,'leg_f2':12,'leg_n3':-10,'leg_f3':-8,'body':-26,'abdomen':-14,'thread':-5}),k(imp+.12,'out',s=low(y+4,x),b={**fang(12,4),'leg_n1':22,'leg_f1':20,'leg_n2':16,'leg_f2':14,'leg_n3':-12,'leg_f3':-10,'body':-26,'abdomen':-14,'thread':-5}),
  k(imp+.3,'io',s=low(20,4),b={**fang(0),'body':-6,'abdomen':-4,'thread':3}))
web=C(1.1,.52,k(.3,'io',b={'body':10,'abdomen':8,'leg_n4':-10,'leg_f4':-14,'web':1.5},s=low(-10)),k(.42,'io',b={'body':-8,'abdomen':-6,'leg_n4':12,'leg_f4':4,'web':-1.5},s=low(-6)),k(.52,'snap',b={'body':-24,'abdomen':-20,'leg_n1':-26,'leg_f1':-22,'leg_n2':-14,'leg_n4':-6,'leg_f4':-12,**fang(-20),'web':2,'thread':-3},s=low(14,14)),k(.76,'io',b={'body':-14,'abdomen':-10,'leg_n1':-12,'leg_f1':-10,'web':-1},s=low(8,8)),fx='hex',release=.52)
dead={'leg_n1':-66,'leg_f1':-48,'leg_n2':-84,'leg_f2':-72,'leg_n3':-108,'leg_f3':-122,'leg_n4':-140,'leg_f4':-128}
half={'leg_n1':-20,'leg_f1':-30,'leg_n2':4,'leg_f2':-6,'leg_n3':-112,'leg_f3':-128,'leg_n4':-128,'leg_f4':-124}
o={'base':'foe_beast','floor_rotate':False,'floor_lift':False,'to_top':{'08_thread':[2,60],'01_web':[2,3,'stretch']},
 'intents':{'Drop and Bite':'heavy','Web the Rear':'hex','Paralysing Bite':'strike'},
 'idle':clip(3.4,None,k(0.0,'io',s=low(-4),b={'thread':-.7,'body':-2,'leg_n1':2,'leg_f2':-3,'leg_n3':3,'web':.4}),k(.5,'io',s=low(5),b={'thread':.7,'body':2,'leg_n1':-3,'leg_f2':3,'leg_n3':-3,'web':-.4}),fx=None,loop=True,plant=False),
 'strike':bite(.85,.5,46,40),'heavy':bite(1.1,.54,64,64,1.2),'hex':web,
 'guard':C(.8,.35,k(.33,'snap',s=low(-46),b={'leg_n1':26,'leg_f1':30,'leg_n2':20,'leg_f2':24,'leg_n3':-22,'leg_f3':-26,**fang(8)}),k(.7,'io',s=low(-42),b={'leg_n1':24,'leg_f1':28,'leg_n2':18,'leg_f2':22,'leg_n3':-20,'leg_f3':-24,**fang(6)}),fx='ward'),
 'rouse':C(1.0,.45,*[k(round(.14+.1*i,2),'io',s=low(-6 if i%2 else 6),b={'leg_n1':(-9 if i%2 else 7),'leg_f1':(7 if i%2 else -9),'leg_n3':(6 if i%2 else -6),**fang(-20 if i%2 else 2,-8 if i%2 else 8)}) for i in range(7)],fx='buff'),
 'hit':C(.42,None,k(.15,'snap',b={'thread':5,'body':10,'leg_n1':10,'leg_f1':12,**fang(10)}),k(.5,'out',b={'thread':1.5,'body':3}),fx=None),
 'hit_heavy':C(.9,None,k(.12,'snap',b={'thread':10,'body':18,'leg_n1':20,'leg_f1':22,'leg_n2':12,'leg_n3':-14,**fang(14)}),k(.4,'io',b={'thread':-5,'body':-8}),k(.7,'io',b={'thread':2,'body':3}),fx=None),
 'step':C(.6,None,k(.35,'io',s=low(-14),b={'leg_n1':6,'leg_f1':-6}),k(.7,'io',s=low(4)),fx=None),
 # the thread parts: she falls on her back, the legs close over her
 'death':death(1.7,k(.1,'snap',b={'thread':3,'body':12,**fang(12),'leg_n1':14,'leg_f1':14}),k(.16,'io',b={'body':6,'leg_n1':0}),
   k(.4,'in',s=fell(456,-104),b={'thread':0,'abdomen':-84,'body':-6,**L(half,-90),**fang(-16)}),k(.47,'out',s=fell(446,-104),b={'abdomen':-80,'body':-3,**L({**half,'leg_n1':-34,'leg_n2':-8},-83),**fang(-6)}),
   k(.54,'io',s=fell(456,-104),b={'abdomen':-85,'body':-4,**L({**half,'leg_n1':-30,'leg_n2':-4},-89),**fang(-10)}),
   k(1.0,'io',s=fell(456,-104),b={'abdomen':-86,'body':-4,**L(dead,-90),**fang(20,20)}),plant=False,free=True)}
o['sweep']=dict(o['heavy']);o['protect']=dict(o['guard']);dump(V,o)
# ---- spire_wasps: they strike one by one with their stings; dying they drop out of the air
W='spire_wasps';P={1:(224,235),2:(119,214),3:(248,305),4:(162,280),5:(97,340),6:(203,374)}
fl=json.load(open(OUT+'foe_flier.json'))
def dive(i,t,dx,dy):   # out, sting under and forward, back
    b=f'wasp_{i}';return [k(round(t-.14,3),'io',s={b:(-10,-8)},b={b:10}),k(round(t,3),'lin',s={b:(dx,dy)},b={b:-48}),k(round(t+.1,3),'out',s={b:(dx*.7,dy*.4-6)},b={b:-10})]
buzz=lambda t0,t1,n=10:[k(round(t0+(t1-t0)*i/n,3),'io',b={f'wing_{j}':(17 if (i+j)%2 else -17) for j in range(1,7)}) for i in range(n+1)]
srt=lambda K:sorted(K,key=lambda x:x['t'])
WR={1:-166,2:-74,3:-108,4:-147,5:-76,6:-100}   # where each wing points
fall=[];r={1:(-14,150),2:(20,-165),3:(-26,-158),4:(8,172),5:(16,160),6:(2,-150)};g={1:474-30,2:474-22,3:474-20,4:474-30,5:474-28,6:474-26}
for i,(dx,ro) in r.items():
    WW=wr((180 if abs(wr(180-WR[i]-ro*1.06))<abs(wr(0-WR[i]-ro*1.06)) else 0)-WR[i]-ro*1.06)
    b=f'wasp_{i}';t0=.06+.07*((i*5)%6);h=g[i]-P[i][1];t1=min(.94,t0+.42*(h/240)**.5)
    fall+=[k(round(t0,3),'io',s={b:(0,-8)},b={b:-14 if ro<0 else 14,f'wing_{i}':20}),k(round(t1,3),'in',s={b:(dx,h)},b={b:ro,f'wing_{i}':WW*.9}),k(round(min(.97,t1+.05),3),'out',s={b:(dx*1.1,h-9)},b={b:ro*1.04,f'wing_{i}':WW*.85}),k(1.0 if t1>.88 else round(t1+.1,3),'in',s={b:(dx*1.15,h)},b={b:ro*1.06,f'wing_{i}':WW})]
    if t1<=.88:fall.append(k(1.0,'io',s={b:(dx*1.15,h)},b={b:ro*1.06,f'wing_{i}':WW}))
o={'base':'foe_flier','floor_rotate':False,'floor_lift':False,'intents':{'Cloud of Stings':'sweep','The Swarm Rises':'hex'},
 'strike':C(.9,.42,*srt(dive(5,.42,52,26)+dive(4,.62,74,40)+buzz(.1,.9))),
 'sweep':C(1.3,.3,*srt(dive(5,.3,54,26)+dive(4,.48,80,40)+dive(6,.66,96,-20)+dive(2,.76,40,70)+buzz(.08,.94,14)),hits=[.3,.48,.66]),
 'heavy':C(1.3,.44,*srt([k(.28,'io',off=(-14,-10)),k(.44,'snap',off=(26,8)),k(.8,'io',off=(12,2))]+dive(5,.44,50,20)+dive(4,.47,60,30)+dive(6,.5,70,-24)+dive(3,.54,60,20)+buzz(.08,.94,14))),
 'hex':C(1.2,.5,*srt([k(.32,'io',off=(0,6)),k(.52,'snap',off=(0,-26),s={'wasp_1':(-14,-14),'wasp_2':(14,-16),'wasp_3':(-20,0),'wasp_5':(22,4),'wasp_6':(-4,10)}),k(.78,'io',off=(0,-18),s={'wasp_1':(-10,-10),'wasp_2':(10,-10),'wasp_3':(-14,0),'wasp_5':(16,2),'wasp_6':(-2,6)})]+buzz(.08,.94,16)),fx='hex_all',release=.5),
 'death':death(1.6,*srt(fall),plant=False,free=True)}
dump(W,o)
# ---- crucible: hung from the roof; at the end the chains let it down on its own mould
Q='crucible';o=json.load(open(OUT+f'foe_{Q}.json'));L0=[l['name'] for l in rig(Q)['layers'] if l['bone']=='pour'];print(L0)
legs={'legs_1':0,'legs_2':0,'legs_3':0}
o.update({'to_top':{'01_chains':[-556,78]},'still_base':True,'floor_rotate':False,'floor_lift':False,
 'idle':clip(4.6,None,k(0.0,'io',b={'swing':-.5,'bar':.4,'legs_1':1.5,'legs_2':-1,'legs_3':1}),k(.5,'io',b={'swing':.5,'bar':-.4,'legs_1':-1.5,'legs_2':1,'legs_3':-1}),fx=None,loop=True,plant=False),
 'hit':C(.5,None,k(.16,'snap',b={'swing':1.4,'bar':-1.5,'legs_1':-6,'legs_2':-7,'legs_3':-6}),k(.55,'io',b={'swing':-.5,'legs_1':3,'legs_2':3,'legs_3':3}),fx=None),
 'hit_heavy':C(1.0,None,k(.14,'snap',b={'swing':3,'bar':-3,'pot':-2,'legs_1':-13,'legs_2':-15,'legs_3':-12}),k(.42,'io',b={'swing':-1.6,'bar':1.5,'legs_1':8,'legs_2':9,'legs_3':7}),k(.7,'io',b={'swing':.7,'legs_1':-3,'legs_2':-3,'legs_3':-3}),fx=None),
 'guard':dict(o['rock'],dur=1.0,plant=False),
 'death':death(1.9,k(.08,'snap',b={'swing':1.5,'bar':-2}),k(.14,'hold',b={'swing':1.5,'bar':-2}),k(.2,'in',s={'swing':(0,34)},b={'swing':-1.5,'pot':4,'legs_1':-8,'legs_2':-8,'legs_3':-8}),k(.3,'io',s={'swing':(0,30)},b={'swing':1.5,'pot':1,'legs_1':6,'legs_2':6,'legs_3':6}),
   k(.5,'in',s={'swing':(0,182),'chains':(0,40)},b={'swing':-1,'pot':-14,'bar':8,'pourer_1':-6,'pourer_2':-6,'pourer_3':-6,'legs_1':-10,'legs_2':-12,'legs_3':-10,'chains':2}),
   k(.57,'out',s={'swing':(0,174),'chains':(0,60)},b={'swing':-1,'pot':-18,'bar':4,'pourer_1':2,'pourer_2':2,'pourer_3':2,'legs_1':14,'legs_2':16,'legs_3':14,'chains':-1}),
   k(.68,'in',s={'swing':(0,184),'chains':(0,50)},b={'swing':-1,'pot':-20,'bar':9,'pourer_1':1,'pourer_2':1,'pourer_3':1,'legs_1':-6,'legs_2':-7,'legs_3':-6,'chains':1}),
   k(1.0,'io',s={'swing':(0,184),'chains':(0,50)},b={'swing':-1,'pot':-20,'bar':8,'pourer_1':3,'pourer_2':3,'pourer_3':3,'chains':0}),plant=False,free=True,hide=[[.46,1.0,L0]])})
o['strike']=dict(o['rod'],plant=False);o['heavy']=dict(o['pour'],plant=False);o['sweep']=dict(o['pour'],plant=False);o['hex']=dict(o['rock'],fx='hex');o['rouse']=dict(o['rock'],fx='buff');o['protect']=dict(o['guard'])
dump(Q,o)
