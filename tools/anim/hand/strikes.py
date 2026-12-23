"""Weapons that strike: Fire-Setter, Court Fool, Drowned Drummer, Simmering Matron."""
from dsl import *
# ---- fire_setter: the burning log comes down; the bucket is flung after it
B=['rest','rest']
dump('fire_setter',{'base':'foe_grip_polearm','weapon':'n','dyn':{'bucket':'plumb'},
 'intents':{'The Burning Bundle':'heavy','The Bucket Thrown After':'bucket','Iron Fork':'strike'},
 'strike':clip(.7,.48,k(.32,'out',pel=(-7,5),lean=-3,torso=-7,head=2,w=[-160,-80,-20],o=B),k(.47,'lin',pel=(13,12),off=26,lean=5,torso=10,head=-4,w=[-22,6,8],o=B),k(.7,'out',pel=(11,11),off=22,lean=4,torso=8,head=-3,w=[-14,14,14],o=B)),
 'heavy':clip(1.05,.6,k(.32,'out',pel=(-9,3),lean=-5,sq=1.01,torso=-12,head=-6,w=[-125,-105,-65],o=B),k(.47,'io',pel=(-10,3),lean=-6,sq=1.01,torso=-13,head=-7,w=[-128,-110,-72],o=B),k(.59,'lin',pel=(16,20),off=34,lean=8,torso=18,head=-4,w=[8,32,38],o=B),k(.68,'out',pel=(16,21),off=34,lean=8,torso=19,head=-4,w=[8,32,33],o=B),k(.82,'io',pel=(10,13),off=24,lean=4,torso=11,head=-2,w=[-10,16,14],o=B)),
 'sweep':clip(1.0,.6,k(.4,'out',pel=(-9,8),lean=-4,torso=-15,head=2,w=[-150,-70,-40],o=B),k(.48,'io',pel=(-9,8),lean=-4,torso=-16,head=2,w=[-153,-72,-44],o=B),k(.59,'lin',pel=(12,12),off=18,lean=5,torso=15,head=-4,w=[-14,12,14],o=B),k(.8,'out',pel=(10,10),off=14,lean=3,torso=12,head=-2,w=[10,34,30],o=B)),
 'bucket':clip(.95,.55,k(.34,'out',pel=(-8,9),lean=-3,torso=-12,head=3,w=['rest','rest','rest'],o=[150,175]),k(.44,'io',pel=(-8,9),lean=-3,torso=-13,head=3,w=['rest','rest','rest'],o=[152,178]),
   k(.56,'lin',pel=(12,8),off=16,lean=5,torso=12,head=-4,w=['rest','rest','rest'],o=[5,-8],b={'bucket':-70}),k(.72,'out',pel=(10,8),off=13,lean=4,torso=10,head=-3,w=['rest','rest','rest'],o=[12,2],b={'bucket':-50}),k(.86,'io',pel=(4,4),off=5,torso=4,o=[80,90],b={'bucket':0}),fx='bolt',release=.55),
 'hex':clip(.9,.52,k(.34,'out',pel=(-2,1),torso=-5,head=-5,w=[-135,-95,-40],o=B),k(.52,'io',pel=(3,4),off=4,torso=5,head=2,w=[-112,-68,-2],o=B),k(.74,'io',pel=(1,2),torso=-2,head=-3,w=[-132,-90,-30],o=B),fx='hex',release=.52),
 'guard':clip(.7,.3,k(.3,'io',pel=(-6,12),off=-10,lean=-3,sq=.98,torso=6,head=8,w=[-100,-20,-38],o=B),k(.7,'io',pel=(-5,10),off=-8,lean=-3,torso=5,head=7,w=[-100,-20,-38],o=B),fx='ward'),
 'protect':clip(.75,.35,k(.35,'out',pel=(-5,7),off=-9,lean=-2,torso=-4,head=-4,w=[-110,-50,-24],o=B),k(.7,'io',pel=(-4,6),off=-7,lean=-2,torso=-3,head=-3,w=[-110,-50,-24],o=B),fx='ward'),
 'rouse':clip(.9,.45,k(.4,'out',pel=(0,-3),lean=-3,torso=-7,head=-12,w=[-112,-92,-55],o=B),k(.65,'io',pel=(0,-3),lean=-3,torso=-7,head=-12,w=[-110,-94,-60],o=B),fx='buff'),
 'death':death(1.3,k(.18,'snap',pel=(-4,12),off=-10,lean=-5,torso=-10,head=-14,w=[-140,-95,-40],o=B),k(.55,'io',pel=(3,48),lean=3,sq=.97,torso=16,head=18,w=[-20,20,22],o=[125,150]),
   k(.85,'in',pel=(6,74),lean=6,sq=.93,torso=34,head=28,w=[42,62,16],o=[125,150]),k(1.0,'out',pel=(6,75),lean=6,sq=.93,torso=35,head=30,w=[46,66,15],o=[125,152]))})
# ---- court_fool: never lets go of the head on its stick
M='marotte'
def fool(dur,imp,*K,**o):return clip(dur,imp,*K,**o)
dump('court_fool',{'base':'foe_grip_caster_rooted','weapon':'f','grips':[{'prop':M,'side':'n','at':[116,322]}],'floor_free':[M],
 'intents':{'The Only Joke':'joke','The Punchline':'punch','Slapstick':'strike'},
 'strike':clip(.8,.52,k(.3,'out',torso=-7,head=-8,b={M:-62},s={M:(8,-22)}),k(.42,'io',torso=-9,head=-9,b={M:-70},s={M:(6,-26)}),k(.51,'lin',torso=14,head=4,b={M:8},s={M:(62,-26)}),k(.6,'out',torso=15,head=5,b={M:20},s={M:(66,-22)}),k(.8,'io',torso=5,head=2,b={M:-6},s={M:(20,-8)})),
 'heavy':clip(1.0,.6,k(.34,'out',torso=-10,head=-10,b={M:-80},s={M:(4,-28)}),k(.48,'io',torso=-12,head=-11,b={M:-88},s={M:(0,-32)}),k(.59,'lin',torso=20,head=4,b={M:14},s={M:(72,-28)}),k(.7,'out',torso=21,head=6,b={M:26},s={M:(76,-22)}),k(.86,'io',torso=6,head=2,b={M:-4},s={M:(22,-8)})),
 'sweep':clip(1.0,.42,k(.24,'out',torso=-7,head=-6,b={M:-55},s={M:(6,-22)}),k(.41,'lin',torso=12,head=3,b={M:12},s={M:(58,-24)}),k(.56,'io',torso=-2,head=-4,b={M:-48},s={M:(30,-26)}),k(.71,'lin',torso=14,head=4,b={M:14},s={M:(64,-24)}),hits=[.42,.72]),
 'joke':clip(1.15,.5,  # the stick-head tells it: held up, wagged, he looks at it
   k(.2,'out',torso=-4,head=6,b={M:-26},s={M:(20,-24)},o=[30,-20]),k(.32,'io',torso=-4,head=8,b={M:-12},s={M:(22,-24)},o=[28,-24]),k(.44,'io',torso=-4,head=6,b={M:-28},s={M:(22,-24)},o=[28,-24]),k(.56,'io',torso=-4,head=8,b={M:-12},s={M:(22,-24)},o=[28,-24]),k(.7,'io',torso=-6,head=-10,b={M:-22},s={M:(20,-22)},o=[20,-34]),fx='hex_all',release=.5),
 'punch':clip(1.3,.6,k(.34,'io',torso=8,head=14,b={M:-8},s={M:(10,-10)}),k(.5,'io',torso=10,head=18,b={M:-4},s={M:(12,-10)}),k(.6,'snap',torso=-12,head=-24,b={M:-52},s={M:(66,-34)},o=[-10,-50]),k(.7,'io',torso=-9,head=-18,b={M:-42},s={M:(62,-32)},o=[-6,-44]),k(.8,'io',torso=-12,head=-24,b={M:-52},s={M:(66,-34)},o=[-10,-50]),fx='hex_all',release=.6),
 'guard':clip(.7,.3,k(.3,'snap',torso=9,head=9,b={M:-24},s={M:(52,-14)},o=[30,-30]),k(.7,'io',torso=8,head=8,b={M:-22},s={M:(52,-14)},o=[30,-30]),fx='ward'),
})
import json as J
d=J.load(open(OUT+'foe_court_fool.json'))
d['hex']=dict(d['joke'],fx='hex');d['rouse']=dict(d['joke'],fx='buff');d['protect']=d['guard'];dump('court_fool',d)
# ---- drowned_drummer
D='drowned_drummer'
fh=lambda:ik(D,'f',(58,190),104);fu=lambda y=0:ik(D,'f',(66,160-y),-58)
nh=lambda:ik(D,'n',(210,252),24);nu=lambda:ik(D,'n',(190,236),-62)
def beat(dur,imp,seq,fx,big=1,**o):
    K=[];n=len(seq)
    for i,(t,f,q) in enumerate(seq):
        K.append(k(t,'lin' if (f=='h' or q=='h') else 'io',torso=(2 if (f=='h' or q=='h') else -4)*big,head=(5 if (f=='h' or q=='h') else -3)*big,pel=(0,3) if (f=='h' or q=='h') else (0,0),
          o={'h':nh,'u':nu}[q](),w=fh() if f=='h' else fu(14 if big>1 else 0)))
    return clip(dur,imp,*K,fx=fx,release=imp,**o)
S=[(.14,'u','u'),(.22,'h','u'),(.30,'u','u'),(.38,'u','h'),(.46,'u','u'),(.54,'h','u'),(.62,'u','h'),(.70,'u','u'),(.78,'h','h')]
dump(D,{'base':'foe_grip_caster','weapon':'f','tips':{'stick_f':[122,72],'stick_n':[111,182]},'dyn':{'drum':'strap'},
 'intents':{'Beat to Quarters':'hex','The Crew Still Come':'roll','Stick Rap':'strike'},
 'hex':beat(1.4,.38,S,'hex_all'),'roll':beat(1.5,.5,[(.1,'u','u')]+[(round(.16+.06*i,2),'h' if i%2==0 else 'u','u' if i%2==0 else 'h') for i in range(9)]+[(.76,'u','u'),(.84,'h','h')],'buff',.7),
 'rouse':beat(1.3,.4,[(.2,'u','u'),(.4,'h','h'),(.56,'u','u'),(.72,'h','h')],'buff',1.4),
 'strike':clip(.7,.48,k(.32,'out',pel=(-6,3),lean=-2,torso=-7,head=2,w=[-35,-100,-140],o=nu()),k(.47,'lin',pel=(10,8),off=20,lean=4,torso=9,head=-4,w=[4,-10,14],o=nu()),k(.7,'out',pel=(8,7),off=16,lean=3,torso=7,head=-3,w=[14,2,30],o=nu())),
 'heavy':clip(1.0,.6,k(.32,'out',pel=(-7,3),lean=-4,torso=-10,head=2,w=[-55,-115,-155],o=nu()),k(.47,'io',pel=(-8,3),lean=-4,torso=-11,head=2,w=[-58,-118,-160],o=nu()),k(.59,'lin',pel=(13,11),off=28,lean=6,torso=12,head=-4,w=[14,0,26],o=nu()),k(.8,'out',pel=(11,9),off=23,lean=4,torso=9,head=-3,w=[28,16,42],o=nu())),
 'sweep':clip(1.0,.6,k(.4,'out',pel=(-7,5),lean=-3,torso=-12,w=[-20,-90,-130],o=nu()),k(.59,'lin',pel=(10,9),off=14,lean=4,torso=12,head=-3,w=[0,-14,0],o=[60,-10,-14]),k(.8,'out',pel=(8,7),off=11,lean=3,torso=9,w=[14,4,20],o=[70,0,4])),
 'guard':clip(.7,.3,k(.3,'io',pel=(-5,8),off=-9,lean=-2,sq=.98,torso=6,head=7,w=[42,-50,-75],o=[80,-38,-50]),k(.7,'io',pel=(-4,7),off=-7,lean=-2,torso=5,head=6,w=[42,-50,-75],o=[80,-38,-50]),fx='ward'),
 'protect':beat(.8,.4,[(.2,'u','u'),(.38,'h','u'),(.54,'u','u'),(.66,'u','h')],'ward'),
})
# ---- simmering_matron: near hand pushes the water low, far hand is the one that reaches
W='simmering_matron'
fa=[('upperarm_f','forearm_f'),('forearm_f','hand_f')];na=[('upperarm_n','forearm_n'),('forearm_n','hand_n')]
def arms(f,n,car=0):return {**turn(W,fa,f,car),**turn(W,na,n,car)}
wave=clip(1.15,.58,k(.36,'out',torso=-7,head=-4,b=arms([10,-30],[150,60],-7)),k(.46,'io',torso=-8,head=-4,b=arms([6,-34],[152,64],-8)),
  k(.58,'snap',torso=12,head=-4,b=arms([22,8],[104,22],12),s={'steam_front':(26,-12)}),k(.8,'out',torso=8,head=-2,b=arms([34,16],[112,30],8),s={'steam_front':(14,-8)}),fx='quake')
slap=lambda dur,imp,a:clip(dur,imp,k(imp-.2,'out',torso=-6*a,head=-3,b=arms([-25,-62],[133,39],-6*a)),k(imp-.1,'io',torso=-7*a,head=-3,b=arms([-28,-66],[133,39],-7*a)),k(imp,'lin',torso=13*a,head=-4,b=arms([16,12],[126,34],13*a)),k(imp+.22,'out',torso=10*a,head=-3,b=arms([28,24],[128,36],10*a)))

o=json.load(open(OUT+'foe_%s.json'%W))
o.update({'wave':wave,'sweep':dict(wave),'strike':slap(.75,.5,.8),'heavy':slap(1.0,.6,1.2)})
dump(W,o)
