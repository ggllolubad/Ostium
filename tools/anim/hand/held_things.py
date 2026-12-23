"""What is held stays the right way up: Twin Seeress, Puppet Host, Skald, Frostbit Leper, Bell-Ringer."""
from dsl import *
RR=[R,R,R]
# ---- twin_seeress: fire staff far hand (reach forward), rime staff near hand. Heads lead.
def cast(a,arm_w,arm_o,d=.75,imp=.5,big=1,fx='bolt'):  # a: 'w' fire, 'o' rime
    K=dict;x={'w':arm_w,'o':arm_o}
    return clip(d,imp,
      k(.3,'out',pel=(-6*big,4),lean=-2*big,torso=-6*big,head=2,**{q:v[0] for q,v in x.items()}),
      k(imp-.1,'io',pel=(-7*big,4),lean=-2.4*big,torso=-7*big,head=2,**{q:v[0] for q,v in x.items()}),
      k(imp,'lin',pel=(10*big,8),off=12*big,lean=3*big,torso=8*big,head=-3,**{q:v[1] for q,v in x.items()}),
      k(imp+.22,'out',pel=(8*big,7),off=10*big,lean=2*big,torso=6*big,head=-2,**{q:v[2] for q,v in x.items()}),fx=fx,release=imp)
F0,F1,F2=[70,-55,-108],[22,-12,-42],[28,-8,-50]
O0,O1,O2=[118,112,-112],[52,14,-48],[58,16,-56]
seer={'base':'foe_grip_polearm','weapon':'f','tips':{'staff_fire':[143,150],'staff_frost':[492,150]},
 'planted':{'staff_fire':[176,826],'staff_frost':[455,826]},'lift_in':['strike','heavy','sweep','flame','rime','turn','mend','rouse','hex','shoot'],
 'intents':{'Flame Face':'flame','Rime Face':'rime','The Faces Turn':'turn','Two Voices':'mend'},
 'flame':cast('w',[F0,F1,F2],[RR,RR,RR]),'rime':cast('o',[RR,RR,RR],[O0,O1,O2]),
 'strike':cast('w',[F0,F1,F2],[RR,RR,RR],.68,.48),'heavy':cast('w',[F0,F1,F2],[O0,O1,O2],1.0,.58,1.4),
 'sweep':cast('o',[RR,RR,RR],[O0,O1,O2],.95,.58,1.2),
 'turn':clip(1.0,.5,  # both staves up, then their feet struck on the floor
   k(.34,'out',pel=(0,-4),torso=-5,head=-7,w=[25,-60,-92],o=[70,-20,-88]),
   k(.42,'io',pel=(0,-4),torso=-5,head=-7,w=[24,-62,-92],o=[68,-22,-88]),
   k(.5,'lin',pel=(0,12),torso=6,head=6,w=[60,-22,-90],o=[112,130,-92]),
   k(.72,'out',pel=(0,9),torso=4,head=4,w=[60,-24,-90],o=[112,132,-92]),fx='hex_all',release=.5),
 'guard':clip(.7,.3,k(.3,'io',pel=(-4,8),off=-8,torso=5,head=5,w=[62,-22,-90],o=RR),k(.7,'io',pel=(-3,7),off=-7,torso=4,head=4,w=[62,-22,-90],o=RR),fx='ward'),
 'mend':clip(.95,.48,  # the two heads leaned together before her
   k(.4,'out',pel=(0,-2),torso=-3,head=-6,w=[38,-40,-82],o=[64,2,-60]),
   k(.68,'io',pel=(0,-2),torso=-3,head=-6,w=[37,-42,-80],o=[62,0,-58]),fx='heal'),
 'death':death(1.3,
   k(.2,'snap',pel=(-3,10),lean=-3,torso=-7,head=-12),
   k(.6,'io',pel=(3,44),lean=2,sq=.97,torso=14,head=16),
   k(1.0,'in',pel=(5,70),lean=4,sq=.93,torso=26,head=26))}
seer['hex']=dict(seer['turn'],fx='hex');seer['rouse']=dict(seer['mend'],fx='buff')
seer['protect']=clip(.75,.35,k(.35,'out',pel=(-5,6),off=-8,torso=-3,head=-4,w=[50,-30,-84],o=RR),k(.7,'io',pel=(-4,5),off=-6,torso=-2,head=-3,w=[50,-30,-84],o=RR),fx='ward')
dump('twin_seeress',seer)
# ---- puppet_host: a dead man worked by what grows in him: jerks, never a clean swing. Knob of the staff leads.
P=['rest','rest']
dump('puppet_host',{'base':'foe_grip_polearm','tips':{'staff':[96,60]},'wrist':45,'planted':{'staff':[57,472]},
 'lift_in':['strike','heavy','sweep','rouse'],'intents':{'Jerking Staff':'strike','Spores':'hex','Larval Lurch':'lurch'},
 'strike':clip(.8,.52,
   k(.16,'snap',torso=-7,head=12,w=[10,-80,-120],o=P),
   k(.24,'hold',torso=-7,head=12,w=[10,-80,-120],o=P),
   k(.36,'snap',pel=(-6,4),lean=-3,torso=-13,head=-16,w=[-30,-105,-150],o=P),
   k(.44,'hold',pel=(-6,4),lean=-3,torso=-13,head=-16,w=[-30,-105,-150],o=P),
   k(.51,'lin',pel=(12,12),off=22,lean=5,torso=14,head=20,w=[28,-6,-2],o=[30,60]),
   k(.72,'out',pel=(10,11),off=19,lean=4,torso=11,head=24,w=[34,4,14],o=[36,80])),
 'heavy':clip(1.05,.6,
   k(.18,'snap',torso=-8,head=14,w=[0,-85,-125],o=P),
   k(.27,'hold',torso=-8,head=14,w=[0,-85,-125],o=P),
   k(.42,'snap',pel=(-9,4),lean=-5,torso=-16,head=-20,w=[-60,-120,-170],o=P),
   k(.5,'hold',pel=(-9,4),lean=-5,torso=-16,head=-20,w=[-60,-120,-170],o=P),
   k(.59,'lin',pel=(18,16),off=36,lean=7,torso=18,head=24,w=[34,4,16],o=[20,40]),
   k(.8,'out',pel=(14,13),off=30,lean=5,torso=14,head=28,w=[40,14,30],o=[36,80])),
 'sweep':clip(1.0,.6,
   k(.36,'snap',pel=(-8,8),lean=-4,torso=-16,head=14,w=[-10,-95,-165],o=P),
   k(.48,'hold',pel=(-8,8),lean=-4,torso=-16,head=14,w=[-10,-95,-165],o=P),
   k(.58,'lin',pel=(12,12),off=18,lean=5,torso=16,head=-12,w=[24,-4,4],o=P),
   k(.8,'out',pel=(9,10),off=14,lean=3,torso=13,head=-6,w=[50,24,40],o=P)),
 'hex':clip(1.0,.5,  # shaken from within, then the head thrown back and the spores let go
   k(.1,'snap',torso=5,head=14),k(.18,'snap',torso=-4,head=-8),k(.26,'snap',torso=6,head=16),k(.34,'snap',torso=-3,head=-6),
   k(.5,'snap',pel=(0,2),torso=-10,head=-26,o=[20,-30]),k(.76,'out',pel=(0,2),torso=-8,head=-22,o=[24,-24]),fx='hex_all',release=.5),
 'lurch':clip(.9,.5,
   k(.3,'out',pel=(-6,8),lean=-3,torso=-6,head=22,o=[80,120]),
   k(.5,'snap',pel=(16,20),off=26,lean=8,torso=22,head=-18,o=[5,-12]),
   k(.72,'out',pel=(14,18),off=22,lean=6,torso=18,head=-12,o=[20,10])),
 'guard':clip(.7,.3,k(.3,'snap',pel=(-4,8),off=-8,torso=7,head=12,o=P),k(.7,'io',pel=(-3,7),off=-6,torso=6,head=10,o=P),fx='ward'),
 'protect':clip(.75,.35,k(.35,'snap',pel=(-4,8),off=-8,torso=-5,head=12,o=[60,20]),k(.7,'io',pel=(-3,7),off=-6,torso=-4,head=10,o=[60,20]),fx='ward'),
 'rouse':clip(.95,.45,k(.2,'snap',torso=6,head=16,w=RR,o=P),k(.42,'snap',pel=(0,-3),torso=-10,head=-20,w=[0,-62,-88],o=P),k(.68,'io',pel=(0,-3),torso=-9,head=-18,w=[0,-64,-90],o=P),fx='buff')})
# ---- skald: lyre stays upright in the far arm; the near hand plays it
L=[R,R]
def strum(dur,imp,big,fx,n=2):
    K=[k(.16,'out',pel=(-2,2),torso=-4*big,head=-6*big,w=[66,-38,-40],o=[66,46])]
    t=.16;d=(imp-.16)/(2*n-1);up=0
    for i in range(2*n-1):
        t+=d;dn=i%2==0
        K.append(k(round(t,3),'snap' if dn else 'io',pel=(3*big,3) if dn else (-1,2),torso=5*big if dn else -3*big,head=4*big if dn else -8*big,
           w=[74,14,24] if dn else [62,-34,-34],o=[66,46]))
    K.append(k(.82,'out',torso=-3*big,head=-10*big,w=[40,-30,-36],o=[66,46]))
    return clip(dur,imp,*K,fx=fx,release=imp)
dump('skald',{'base':'foe_grip_caster','weapon':'n','upright':['lyre'],'dyn':{'lyre':'upright'},
 'intents':{'Another Verse':'hex','The Last Verse':'last','The Saga of the Hold':'rouse','Warding Rite':'protect'},
 'hex':strum(1.0,.5,1,'hex_all'),'last':strum(1.3,.62,1.7,'hex_all',3),
 'strike':clip(.62,.46,k(.32,'out',pel=(-6,5),lean=-2,torso=-7,w=[20,-100,-110],o=L),k(.46,'lin',pel=(9,9),off=20,lean=4,torso=9,head=-3,w=[8,-8,0],o=L),k(.7,'out',pel=(7,8),off=16,lean=3,torso=7,head=-2,w=[24,12,20],o=L)),
 'heavy':clip(.95,.6,k(.3,'out',pel=(-8,5),lean=-4,torso=-11,w=[-20,-115,-120],o=L),k(.46,'io',pel=(-9,5),lean=-4,torso=-12,w=[-24,-118,-122],o=L),k(.6,'lin',pel=(14,12),off=30,lean=6,torso=13,head=-4,w=[16,2,10],o=L),k(.8,'out',pel=(11,10),off=25,lean=4,torso=10,w=[34,24,30],o=L)),
 'sweep':clip(.95,.6,k(.4,'out',pel=(-8,7),lean=-4,torso=-13,w=[120,170,175],o=L),k(.48,'io',pel=(-8,7),lean=-4,torso=-14,w=[122,172,177],o=L),k(.6,'lin',pel=(11,10),off=16,lean=5,torso=13,w=[20,-6,-8],o=L),k(.8,'out',pel=(9,9),off=13,lean=3,torso=10,w=[-8,-40,-44],o=L)),
 'rouse':clip(1.0,.46,k(.2,'io',torso=3,head=4,w=[72,8,16],o=L),k(.46,'out',pel=(0,-3),lean=-3,torso=-9,head=-16,w=[-10,-48,-52],o=[34,4]),k(.7,'io',pel=(0,-3),lean=-3,torso=-9,head=-17,w=[-14,-52,-56],o=[33,3]),fx='buff'),
 'guard':clip(.7,.3,k(.3,'io',pel=(-5,9),off=-10,lean=-2,sq=.98,torso=7,head=7,w=[62,-55,-62],o=[60,30]),k(.7,'io',pel=(-4,8),off=-8,lean=-2,torso=6,head=6,w=[63,-53,-60],o=[60,30]),fx='ward'),
 'protect':clip(.85,.4,k(.2,'io',torso=3,w=[74,10,18],o=L),k(.42,'out',pel=(-2,3),off=-5,torso=-4,head=-6,w=[30,-22,-26],o=[60,38]),k(.7,'io',pel=(-2,3),off=-4,torso=-3,head=-5,w=[32,-20,-24],o=[60,38]),fx='ward'),
 'death':death(1.3,k(.2,'snap',pel=(-3,12),off=-8,lean=-5,torso=-8,head=-12,w=[40,-20,-10]),k(.6,'io',pel=(3,34),lean=3,sq=.96,torso=18,head=18,w=[70,50,60],o=[70,60]),
   k(1.0,'in',pel=(6,46),lean=6,sq=.92,torso=30,head=28,w=[80,75,85],o=[80,70]))})
# ---- frostbit_leper: bell hangs from the raised far hand and is rung; near hand leans on the stick
def ring(dur,imp,arm,fx,body=1):
    K=[k(.14,'out',torso=-3*body,head=-5,o=arm[0])]
    for i,(t,a) in enumerate([(.24,24),(.36,-26),(.5,26),(.62,-22),(.74,14)]):
        K.append(k(t,'io',torso=(3 if i%2 else -2)*body,head=(3 if i%2 else -4),o=[arm[1][0],arm[1][1]+(9 if i%2 else -9)],b={'bell':a,'clapper':-a*1.3}))
    return clip(dur,imp,*K,fx=fx,release=imp)
U=[-33,-49]
dump('frostbit_leper',{'base':'foe_grip_caster','weapon':'n','upright':['bell'],'dyn':{'bell':'plumb','clapper':'plumb'},'tips':{'stick':[90,481]},'planted':{'stick':[91,480]},
 'lift_in':['strike','heavy','sweep','touch'],'intents':{"Leper's Bell":'hex','Unclean Touch':'strike','The Rot Spreads':'spread'},
 'hex':ring(1.15,.4,[U,[-36,-54]],'hex_all'),
 'spread':clip(.9,.5,k(.32,'out',pel=(-3,3),torso=-6,head=-6,o=[-60,-85]),k(.5,'snap',pel=(5,6),off=8,lean=3,torso=8,head=4,o=[-4,-14],b={'bell':-20}),k(.74,'out',pel=(4,5),off=6,lean=2,torso=6,head=3,o=[-6,-18]),fx='hex',release=.5),
 'strike':clip(.7,.48,k(.32,'out',pel=(-6,5),lean=-2,torso=-6,head=4,w=[100,40,85],o=U),k(.48,'lin',pel=(10,10),off=20,lean=4,torso=8,head=-4,w=[42,-4,24],o=U),k(.72,'out',pel=(8,9),off=16,lean=3,torso=6,head=-3,w=[52,6,40],o=U)),
 'heavy':clip(1.0,.6,k(.32,'out',pel=(-8,6),lean=-3,torso=-9,head=5,w=[60,-50,-60],o=U),k(.46,'io',pel=(-9,6),lean=-3,torso=-10,head=5,w=[58,-54,-66],o=U),k(.6,'lin',pel=(14,13),off=28,lean=6,torso=12,head=-5,w=[40,2,26],o=[-20,-40]),k(.8,'out',pel=(11,11),off=23,lean=4,torso=9,head=-3,w=[52,12,46],o=[-22,-42])),
 'sweep':clip(1.0,.6,k(.4,'out',pel=(-7,7),lean=-3,torso=-10,w=[110,60,110],o=U),k(.48,'io',pel=(-7,7),lean=-3,torso=-11,w=[112,62,114],o=U),k(.6,'lin',pel=(11,11),off=16,lean=5,torso=11,head=-4,w=[44,0,24],o=U),k(.8,'out',pel=(9,9),off=12,lean=3,torso=8,w=[36,-14,-4],o=U)),
 'guard':clip(.7,.3,k(.3,'io',pel=(-4,9),off=-8,lean=-2,sq=.98,torso=7,head=9,o=[-20,-60]),k(.7,'io',pel=(-3,8),off=-7,lean=-2,torso=6,head=8,o=[-20,-60]),fx='ward'),
 'protect':clip(.75,.35,k(.35,'out',pel=(-3,4),off=-6,torso=-4,head=-5,o=[-22,-38]),k(.7,'io',pel=(-3,4),off=-5,torso=-3,head=-4,o=[-22,-38]),fx='ward'),
 'rouse':ring(1.0,.45,[U,[-52,-72]],'buff',1.3),
 'death':death(1.3,k(.2,'snap',pel=(-3,12),off=-6,lean=-4,torso=-6,head=-10,o=[-40,-60]),k(.6,'io',pel=(3,34),lean=3,sq=.96,torso=16,head=14,o=[20,30]),
   k(1.0,'in',pel=(5,48),lean=5,sq=.92,torso=26,head=22,o=[48,34]))})
# ---- bellringer: rung mouth outward from a raised arm; a blow comes over the top
O=[R,R]
dump('bellringer',{'base':'foe_grip_caster','weapon':'f','tips':{'bell':[45,60]},'dyn':{'rope_end':'plumb'},
 'intents':{'Toll':'hex','Dirge':'rouse','Bell Strike':'strike'},
 'hex':clip(1.15,.36,k(.18,'out',torso=-5,head=-5,w=[-55,-88,-72],o=O),k(.32,'io',torso=5,head=4,w=[-28,-42,-14],o=O),k(.46,'io',torso=-4,head=-4,w=[-52,-84,-66],o=O),k(.6,'io',torso=5,head=4,w=[-28,-42,-14],o=O),k(.76,'io',torso=-3,head=-3,w=[-50,-78,-56],o=O),fx='hex_all',release=.34),
 'rouse':clip(1.1,.4,k(.2,'io',torso=5,head=9,w=[-36,-62,-30],o=O),k(.42,'out',pel=(0,-2),torso=-8,head=-14,w=[-58,-84,-70],o=O),k(.56,'io',torso=-7,head=-12,w=[-50,-70,-36],o=O),k(.7,'io',torso=-8,head=-13,w=[-58,-84,-70],o=O),fx='buff'),
 'strike':clip(.7,.48,k(.32,'out',pel=(-5,4),lean=-2,torso=-7,head=2,w=[-70,-118,-120],o=O),k(.48,'lin',pel=(10,10),off=20,lean=4,torso=9,head=-3,w=[-8,4,24],o=O),k(.72,'out',pel=(8,9),off=16,lean=3,torso=7,head=-2,w=[8,20,40],o=O)),
 'heavy':clip(1.0,.6,k(.32,'out',pel=(-8,5),lean=-4,torso=-11,head=2,w=[-85,-135,-138],o=O),k(.47,'io',pel=(-9,5),lean=-4,torso=-12,head=2,w=[-88,-138,-142],o=O),k(.6,'lin',pel=(15,14),off=30,lean=6,torso=14,head=-4,w=[8,22,46],o=O),k(.8,'out',pel=(12,12),off=25,lean=4,torso=11,head=-2,w=[24,38,62],o=O)),
 'sweep':clip(1.0,.6,k(.4,'out',pel=(-7,7),lean=-4,torso=-13,w=[-50,-110,-125],o=O),k(.48,'io',pel=(-7,7),lean=-4,torso=-14,w=[-52,-113,-128],o=O),k(.6,'lin',pel=(11,11),off=16,lean=5,torso=13,head=-3,w=[-18,-6,8],o=O),k(.8,'out',pel=(9,9),off=12,lean=3,torso=10,w=[10,24,36],o=O)),
 'guard':clip(.7,.3,k(.3,'io',pel=(-5,9),off=-10,lean=-2,sq=.98,torso=7,head=8,w=[-12,-52,-34],o=O),k(.7,'io',pel=(-4,8),off=-8,lean=-2,torso=6,head=7,w=[-12,-52,-34],o=O),fx='ward'),
 'protect':clip(.75,.35,k(.35,'out',pel=(-4,5),off=-8,torso=-4,head=-5,w=[-26,-50,-22],o=O),k(.7,'io',pel=(-3,4),off=-6,torso=-3,head=-4,w=[-26,-50,-22],o=O),fx='ward'),
})
