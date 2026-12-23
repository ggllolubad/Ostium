"""The Strand-Wife, her drowned man dragged on the floor."""
from dsl import *
# strand_wife: near hand (rings) strikes, far hand hauls. Rest: near upper 57, fore -16; far arm hangs back
H=[R,R]
def punch(dur,imp,big):
    a=1.25 if big else 1
    return clip(dur,imp,
      k(.3,'out',pel=(-8*a,6),off=-8,lean=-3*a,torso=-8*a,head=4,w=[150,-25,-15],o=H),
      k(imp-.12,'io',pel=(-10*a,7),off=-9,lean=-3.5*a,torso=-9*a,head=4,w=[155,-30,-18],o=H),
      k(imp,'lin',pel=(16*a,12),off=26*a,lean=5*a,torso=12*a,head=-6,w=[14,2,0],o=H),
      k(imp+.2,'out',pel=(13*a,11),off=22*a,lean=4*a,torso=9*a,head=-4,w=[26,10,10],o=H))
dump('strand_wife',{'base':'foe_grip_onehand','weapon':'n','hauls':{'hook':'corpse'},
 'intents':{'Ringed Fist':'strike','Heavy Fist':'heavy','Boat Hook':'haul','Go Through the Pockets':'rifle'},
 'strike':punch(.68,.46,False),'heavy':punch(1.0,.58,True),
 'sweep':clip(1.0,.6,  # a flat backhand with the rings
   k(.36,'out',pel=(-8,8),lean=-3,torso=-14,head=6,w=[120,170,175],o=H),
   k(.47,'io',pel=(-9,8),lean=-3,torso=-15,head=6,w=[122,172,178],o=H),
   k(.6,'lin',pel=(14,12),off=20,lean=5,torso=14,head=-4,w=[25,-8,-12],o=H),
   k(.8,'out',pel=(11,10),off=16,lean=3,torso=11,head=-2,w=[-5,-40,-45],o=H)),
 'haul':clip(1.05,.5,  # reaches out, takes hold, leans back with her whole weight
   k(.3,'out',pel=(12,8),off=16,lean=5,torso=12,head=-6,w=[20,-4,0],o=H),
   k(.42,'io',pel=(13,9),off=17,lean=5,torso=12,head=-6,w=[18,-4,6],o=H),
   k(.56,'snap',pel=(-16,14),off=-6,lean=-5,torso=-12,head=8,w=[110,-10,-20],o=H),
   k(.8,'out',pel=(-12,12),off=-4,lean=-4,torso=-9,head=6,w=[112,-14,-22],o=H)),
 'rifle':clip(.95,.4,  # a quick hand into a coat, twice
   k(.18,'out',pel=(-4,6),torso=-4,w=[80,-10,-10],o=H),
   k(.4,'snap',pel=(10,14),off=22,lean=4,torso=16,head=-8,w=[30,20,30],o=H),
   k(.52,'io',pel=(8,14),off=20,lean=4,torso=14,head=-8,w=[55,10,20],o=H),
   k(.64,'snap',pel=(10,15),off=22,lean=4,torso=17,head=-8,w=[32,28,40],o=H),
   k(.84,'out',pel=(0,8),off=6,torso=2,head=8,w=[70,-60,-70],o=H)),
 'hex':clip(.85,.55,
   k(.38,'out',pel=(-2,3),torso=-5,head=-8,w=[70,-50,-60],o=H),
   k(.55,'snap',pel=(6,6),off=8,lean=3,torso=5,head=-4,w=[30,-12,-8],o=H),
   k(.78,'out',pel=(4,5),off=5,torso=3,w=[36,-6,0],o=H),fx='hex',release=.55),
 'guard':clip(.7,.3,
   k(.3,'io',pel=(-6,12),off=-10,lean=-2,sq=.98,torso=8,head=8,w=[60,-70,-80],o=H),
   k(.7,'io',pel=(-5,10),off=-9,lean=-2,torso=7,head=7,w=[62,-68,-78],o=H),fx='ward'),
 'protect':clip(.75,.35,
   k(.35,'out',pel=(-6,8),off=-10,lean=-2,torso=-4,head=-4,w=[48,-20,-60],o=H),
   k(.7,'io',pel=(-5,6),off=-8,lean=-2,torso=-3,head=-3,w=[50,-18,-58],o=H),fx='ward'),
 'rouse':clip(.9,.45,
   k(.4,'out',pel=(0,-2),lean=-3,torso=-8,head=-12,w=[-15,-65,-75],o=H),
   k(.65,'io',pel=(0,-2),lean=-3,torso=-8,head=-12,w=[-18,-68,-78],o=H),fx='buff'),
 'death':death(1.3,
   k(.18,'snap',pel=(-4,12),off=-8,lean=-4,torso=-6,head=-12,w=[60,10,10],o=H),
   k(.5,'io',pel=(2,46),lean=3,sq=.97,torso=16,head=14,w=[70,60,70],o=H),
   k(.85,'in',pel=(4,72),lean=6,sq=.94,torso=34,head=26,w=[80,82,85],o=[R,120]),
   k(1.0,'out',pel=(4,74),lean=6,sq=.94,torso=36,head=28,w=[82,84,88],o=[R,122])),
})
