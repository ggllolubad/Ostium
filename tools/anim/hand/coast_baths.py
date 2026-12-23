"""Ship-Breaker, Strigil Master, Mother of Brine, Leech Barber, Wind-Seller."""
from dsl import *
RR=[R,R,R];Q=[R,R]
# ---- ship_breaker: near hand has the oak knee on his shoulder, far hand the crowbar
S='ship_breaker'
dump(S,{'base':'foe_grip_onehand','weapon':'f','tips':{'crowbar':[4,345],'knee':[330,130]},
 'intents':{'Crowbar':'strike','Oak Knee':'heavy','Strip the Hull':'pry'},
 'strike':clip(.75,.5,k(.32,'out',pel=(-6,6),lean=-2,torso=-7,head=3,w=[100,20,-60],o=RR),k(.49,'lin',pel=(12,11),off=24,lean=5,torso=9,head=-4,w=[28,12,2],o=RR),k(.72,'out',pel=(10,10),off=20,lean=4,torso=7,head=-3,w=[36,24,18],o=RR)),
 'pry':clip(1.0,.42,k(.24,'out',pel=(8,12),off=16,lean=4,torso=10,head=-4,w=[42,34,22],o=RR),k(.34,'io',pel=(9,13),off=17,lean=4,torso=11,head=-4,w=[40,32,26],o=RR),k(.5,'snap',pel=(-6,8),off=6,lean=-3,torso=-6,head=6,w=[58,26,-44],o=RR),k(.76,'out',pel=(-4,7),off=4,lean=-2,torso=-4,head=4,w=[60,34,-34],o=RR)),
 # the knee comes off the shoulder, over the top, down
 'heavy':clip(1.25,.6,k(.2,'io',pel=(-4,12),torso=4,head=6,o=[112,-8,-128],w=[60,66,20]),k(.42,'out',pel=(-10,4),lean=-5,torso=-11,head=4,o=[-30,-104,-132],w=[70,80,40]),k(.5,'io',pel=(-11,4),lean=-6,torso=-12,head=4,o=[-34,-110,-138],w=[72,84,44]),
   k(.59,'lin',pel=(18,20),off=34,lean=8,torso=18,head=-6,o=[18,-2,-8],w=[86,100,60]),k(.68,'out',pel=(18,22),off=34,lean=8,torso=20,head=-6,o=[26,8,6],w=[88,102,62]),k(.86,'io',pel=(4,10),off=12,lean=1,torso=4,o=[84,-30,-104],w=[64,76,30])),
 'sweep':clip(1.0,.58,k(.38,'out',pel=(-9,9),lean=-4,torso=-13,head=3,w=[96,16,-66],o=RR),k(.47,'io',pel=(-9,9),lean=-4,torso=-14,head=3,w=[98,14,-70],o=RR),k(.58,'lin',pel=(13,12),off=20,lean=5,torso=13,head=-4,w=[22,4,-4],o=RR),k(.8,'out',pel=(10,10),off=15,lean=3,torso=10,head=-2,w=[44,40,30],o=RR)),
 'hex':clip(.95,.52,k(.34,'out',pel=(-2,2),torso=-5,head=-7,w=[66,22,-36],o=RR),k(.52,'snap',pel=(4,8),off=5,torso=6,head=5,w=[48,44,8],o=RR),k(.76,'io',pel=(2,5),torso=3,w=[52,58,14],o=RR),fx='hex',release=.52),
 'guard':clip(.75,.32,k(.32,'io',pel=(-6,14),off=-10,lean=-2,sq=.98,torso=8,head=10,w=[66,-14,-72],o=RR),k(.7,'io',pel=(-5,12),off=-8,lean=-2,torso=7,head=9,w=[66,-14,-72],o=RR),fx='ward'),
 'protect':clip(.75,.35,k(.35,'out',pel=(-5,8),off=-9,lean=-2,torso=-4,head=-4,w=[58,0,-58],o=RR),k(.7,'io',pel=(-4,7),off=-7,lean=-2,torso=-3,head=-3,w=[58,0,-58],o=RR),fx='ward'),
 'rouse':clip(.95,.45,k(.4,'out',pel=(0,-3),lean=-3,torso=-7,head=-11,w=[-6,-58,-84],o=RR),k(.66,'io',pel=(0,-3),lean=-3,torso=-7,head=-11,w=[-8,-62,-88],o=RR),fx='buff'),
 'death':death(1.5,k(.14,'snap',pel=(-4,12),off=-8,lean=-4,torso=-7,head=-12,o=RR,w=[70,60,30]),k(.45,'io',pel=(2,44),lean=2,sq=.98,torso=12,head=14,o=[104,-10,-126],w=[72,80,24]),k(.75,'in',pel=(6,78),lean=5,sq=.95,torso=24,head=24,o=[96,30,-150],w=[82,88,10]),k(1.0,'io',pel=(6,80),lean=5,sq=.95,torso=26,head=28,o=[96,34,-152],w=[84,90,8]))})
# ---- strigil_master: the elbow stays low, his face free; the blade leads
o=json.load(open(OUT+'foe_strigil_master.json'))
o.update({'intents':{'Long Scrape':'heavy','Boiled Hands':'hands','Raking Scrape':'sweep','Oil Down':'guard'},
 'strike':clip(.75,.5,k(.32,'out',pel=(-7,6),lean=-2,torso=-7,head=3,w=[78,-46,-78],o=Q),k(.49,'lin',pel=(12,10),off=22,lean=4,torso=8,head=-6,w=[44,4,2],o=Q),k(.72,'out',pel=(10,9),off=18,lean=3,torso=6,head=-4,w=[56,14,20],o=Q)),
 'heavy':clip(1.15,.56,k(.34,'out',pel=(-9,5),lean=-4,torso=-11,head=4,w=[66,-60,-104],o=Q),k(.45,'io',pel=(-10,5),lean=-4,torso=-12,head=4,w=[64,-64,-110],o=Q),k(.55,'lin',pel=(16,14),off=30,lean=6,torso=13,head=-9,w=[40,-2,0],o=Q),k(.72,'io',pel=(8,14),off=22,lean=4,torso=9,head=-6,w=[62,20,34],o=Q),k(.86,'io',pel=(0,8),off=8,torso=2,w=[60,-10,-10],o=Q)),
 'sweep':clip(1.05,.58,k(.38,'out',pel=(-9,9),lean=-4,torso=-12,head=4,w=[80,-36,-60],o=Q),k(.47,'io',pel=(-9,9),lean=-4,torso=-13,head=4,w=[80,-40,-66],o=Q),k(.58,'lin',pel=(12,12),off=18,lean=5,torso=12,head=-8,w=[48,-4,-12],o=Q),k(.8,'out',pel=(10,10),off=14,lean=3,torso=9,head=-5,w=[62,30,36],o=Q)),
 'hands':clip(.95,.54,k(.32,'out',pel=(-8,7),lean=-3,torso=-9,head=4,w=RR,o=[110,-10]),k(.43,'io',pel=(-9,7),lean=-3,torso=-10,head=4,w=RR,o=[114,-12]),k(.54,'lin',pel=(16,12),off=28,lean=6,torso=12,head=-8,w=[58,-40,-60],o=[12,4]),k(.74,'out',pel=(13,11),off=23,lean=4,torso=9,head=-6,w=[56,-44,-60],o=[24,14])),
 'rouse':clip(.9,.45,k(.4,'out',pel=(0,-3),lean=-3,torso=-6,head=-10,w=[34,-68,-84],o=Q),k(.66,'io',pel=(0,-3),lean=-3,torso=-6,head=-10,w=[33,-71,-88],o=Q),fx='buff')})
dump('strigil_master',o)
# ---- mother_of_brine: the near arm closes from the elbow, the puffed sleeve hardly turns
M='mother_of_brine';fa=[('upperarm_f','forearm_f'),('forearm_f','hand_f')];na=[('upperarm_n','forearm_n'),('forearm_n','hand_n')]
def ar(f,n,car=0):return {**turn(M,fa,f,car),**turn(M,na,n,car)}
o=json.load(open(OUT+f'foe_{M}.json'))
emb=lambda d,i:clip(d,i,k(i-.2,'out',torso=-4,head=-6,b=ar([-6,-62],[142,-164],-4)),k(i-.08,'io',torso=-5,head=-6,b=ar([-10,-68],[144,-168],-5)),k(i,'snap',torso=9,head=5,b=ar([28,2],[108,52],9)),k(i+.2,'out',torso=8,head=6,b=ar([36,10],[104,40],8)),plant=False)
o.update({'embrace':emb(1.15,.58),'heavy':emb(1.15,.58),'sweep':emb(1.05,.56),'strike':emb(.9,.52)})
dump(M,o)
# ---- leech_barber: he folds at the knees, not in the coat
o=json.load(open(OUT+'foe_leech_barber.json'))
o['death']=death(1.4,k(.14,'snap',pel=(-4,10),off=-7,lean=-4,torso=-6,head=-12,w=[40,-24],o=[24,-30]),k(.48,'io',pel=(2,40),lean=2,sq=.98,torso=6,head=14,w=[62,30],o=[52,24]),k(.8,'in',pel=(4,66),lean=5,sq=.95,torso=12,head=26,w=[76,58],o=[70,50]),k(1.0,'io',pel=(4,68),lean=5,sq=.95,torso=13,head=30,w=[78,60],o=[72,54]))
o['intents']={'Leech Cure':'sweep','Razor':'strike'}
dump('leech_barber',o)
# ---- wind_seller: he sells from the rock and the rock does not move; both hands keep the cord
W='wind_seller'
def ws(t,e,to,he,up,fo,cd,**o):return k(t,e,torso=to,head=he,w=[up,fo,cd],**o)
Wx=lambda d,i,*K,**o:clip(d,i,*K,**{'plant':True,**o})
whip=lambda d,i,a:Wx(d,i,ws(i-.24,'out',-8*a,5,70,-52,-112,pel=(-10*a,4)),ws(i-.1,'io',-9*a,5,68,-58,-124,pel=(-12*a,4)),ws(i-.01,'lin',9*a,-5,54,-4,-18,pel=(12*a,12)),ws(i+.1,'out',10*a,-5,62,8,8,pel=(12*a,13)),ws(i+.26,'io',4*a,0,76,-6,-40,pel=(4,6)))
gust=Wx(1.2,.5,ws(.16,'io',-3,3,80,-24,-92),ws(.3,'io',2,-2,76,-20,-58),ws(.42,'io',-5,4,72,-34,-104,pel=(-5,3)),ws(.52,'snap',6,-6,66,-16,-44,pel=(8,8)),ws(.76,'io',4,-4,70,-14,-52,pel=(5,6)),fx='quake')
knot=Wx(1.2,.5,ws(.2,'io',5,9,88,-6,-66,pel=(0,5)),ws(.34,'io',6,12,92,0,-62,pel=(0,7)),ws(.5,'snap',-7,-10,66,-38,-86,pel=(-5,-2)),ws(.74,'io',-5,-8,68,-34,-82,pel=(-3,-1)),fx='quake',release=.5)
o={'base':'foe_humanoid','weapon':'n','no_lean':True,'grips':[{'prop':'cord','side':'f'}],'tips':{'cord':[100,-380]},'floor_rotate':False,'floor_lift':False,'floor_free':['cord'],
 'intents':{'Offshore Gust':'gust','Onshore Gust':'gust','Knotted Cord':'heavy','The Third Knot':'knot','A Bolt on the Rank':'knot','Bird-Bone Whistle':'rouse'},
 'strike':whip(.85,.5,1),'heavy':whip(1.05,.56,1.2),'sweep':whip(1.0,.56,1.1),'gust':gust,'knot':knot,'hex':dict(knot,fx='hex'),
 'rouse':Wx(1.1,.45,ws(.4,'out',-6,-13,74,-30,-80,pel=(0,-3)),ws(.7,'io',-6,-14,74,-32,-82,pel=(0,-3)),fx='buff'),
 'guard':Wx(.8,.33,ws(.33,'io',9,9,82,-24,-84,pel=(-4,14)),ws(.72,'io',8,8,82,-24,-84,pel=(-4,12)),fx='ward'),
 'hit':Wx(.42,None,ws(.15,'snap',-6,-8,80,-22,-80,pel=(-7,3)),ws(.5,'out',-2,-3,R,R,R,pel=(-2,1)),fx=None),
 'hit_heavy':Wx(.8,None,ws(.12,'snap',-10,-14,74,-32,-90,pel=(-12,8)),ws(.42,'io',7,8,86,-10,-68,pel=(-4,14)),ws(.72,'out',2,2,R,R,R,pel=(0,5)),fx=None),
 'step':Wx(.5,None,k(.3,'io',torso=2,pel=(4,3)),k(.65,'io',torso=-1,pel=(-2,1)),fx=None),
 'death':death(1.5,ws(.14,'snap',-8,-13,76,-30,-88,pel=(-7,8)),ws(.46,'io',9,12,88,0,-66,pel=(0,60)),ws(.78,'in',20,24,96,24,-40,pel=(4,118),sq=.98),ws(1.0,'io',22,28,98,28,-34,pel=(4,122),sq=.98))}
o['protect']=dict(o['guard']);dump(W,o)
