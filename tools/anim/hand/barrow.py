"""Barrow King and Thane, Gibbeted Wrecker, Sexton Beetles, Gravedigger, Drowned Merchant."""
from dsl import *
RR=[R,R,R];Q=[R,R]
# ---- barrow_king: a sword as long as he is, never through his own floor
dump('barrow_king',{'base':'foe_humanoid_rooted','weapon':'n','dip':13,'kneels':True,'still_base':True,
 'intents':{'Rotting Sweep':'sweep','Royal Axe':'axe','Plague of Kings':'sweep','The Long Winter':'winter','The Plague Pours Out':'winter','Barrow Shield':'shield','Summon the Court':'summon'},
 'sweep':clip(1.15,.58,k(.34,'out',torso=-4,head=-3,w=[128,40,-52],o=Q),k(.45,'io',torso=-5,head=-3,w=[130,38,-58],o=Q),k(.57,'lin',torso=6,head=4,w=[72,14,4],o=Q),k(.72,'out',torso=6,head=4,w=[62,12,10],o=Q),k(.86,'io',torso=2,w=[96,48,8],o=Q)),
 'axe':clip(1.25,.6,k(.3,'out',torso=-5,head=-7,w=[40,-60,-96],o=Q),k(.48,'io',torso=-6,head=-8,w=[30,-70,-112],o=Q),k(.59,'lin',torso=9,head=5,w=[66,16,8],o=Q),k(.7,'out',torso=9,head=6,w=[72,22,13],o=Q),k(.86,'io',torso=3,head=1,w=[98,50,8],o=Q)),
 'winter':clip(1.2,.55,k(.35,'out',torso=-4,head=-12,w=RR),k(.55,'snap',torso=6,head=10,b={'breath':10},w=RR),k(.85,'io',torso=4,head=8,w=RR),fx='hex_all',release=.53),
 'shield':clip(1.0,.4,k(.4,'io',torso=5,head=6,w=[98,8,-68],o=[80,96]),k(.8,'io',torso=5,head=6,w=[98,6,-70],o=[80,96]),fx='ward',still=1.0),
 'summon':clip(1.1,.5,k(.45,'io',torso=-5,head=-9,w=RR,o=[-20,-30]),k(.8,'io',torso=-5,head=-9,w=RR,o=[-22,-32]),fx='buff'),
 'hit':clip(.45,None,k(.16,'snap',torso=-5,head=-9,w=[R,R,2],o=Q),k(.5,'out',torso=-2,head=-3,w=RR,o=Q),fx=None),
 'hit_heavy':clip(.85,None,k(.12,'snap',torso=-9,head=-16,w=[112,58,0],o=[60,104]),k(.42,'io',torso=7,head=9,w=[108,60,9],o=Q),k(.7,'out',torso=2,head=2,w=RR,o=Q),fx=None),
 'death':death(1.6,k(.12,'snap',torso=-9,head=-17,w=[104,50,-6]),k(.45,'io',torso=9,head=12,w=[112,72,10],o=[74,110]),k(.75,'in',torso=20,head=27,w=[106,84,12],o=[80,102]),k(.84,'out',torso=19,head=24,w=[107,83,12],o=[80,102]),k(1.0,'io',torso=21,head=30,w=[106,85,13],o=[82,102]),plant=False)})
d=json.load(open(OUT+'foe_barrow_king.json'));d['strike']=dict(d['sweep'],dur=.95);d['heavy']=d['axe'];d['hex']=dict(d['winter'],fx='hex');d['guard']=d['shield'];d['protect']=d['shield'];d['rouse']=d['summon'];dump('barrow_king',d)
# ---- barrow_thane
T='barrow_thane'
dump(T,{'base':'foe_grip_onehand','weapon':'f','wrist':40,'dyn':{'chain_1':'plumb','chain_2':'plumb','chain_3':'plumb'},
 'intents':{'Flail of Chains':'heavy','Rotting Cut':'strike','Frozen Weights':'sweep','Oath of the Barrow':'rouse'},
 'strike':clip(.8,.52,k(.34,'out',pel=(-6,5),lean=-2,torso=-7,w=[-30,-100,-150],o=Q),k(.5,'lin',pel=(10,10),off=22,lean=4,torso=9,head=-3,w=[18,8,12],o=Q),k(.72,'out',pel=(8,9),off=18,lean=3,torso=7,head=-2,w=[32,24,34],o=Q)),
 'heavy':clip(1.15,.6,k(.18,'io',torso=-5,w=[-20,-85,-130],o=Q),k(.34,'io',pel=(-8,5),lean=-4,torso=-10,w=[-50,-120,-170],o=Q),k(.48,'io',pel=(-9,5),lean=-4,torso=-11,w=[-62,-130,-190],o=Q),k(.59,'lin',pel=(15,14),off=32,lean=6,torso=14,head=-4,w=[20,12,16],o=[115,90]),k(.8,'out',pel=(12,12),off=27,lean=4,torso=11,head=-3,w=[36,34,46],o=[118,80])),
 'sweep':clip(1.1,.6,k(.38,'out',pel=(-8,7),lean=-4,torso=-13,w=[-10,-80,-140],o=Q),k(.48,'io',pel=(-8,7),lean=-4,torso=-14,w=[-12,-84,-142],o=Q),k(.59,'lin',pel=(12,11),off=18,lean=5,torso=13,head=-3,w=[-4,-14,-4],o=Q),k(.8,'out',pel=(9,9),off=14,lean=3,torso=10,w=[22,14,18],o=Q)),
 'hex':clip(.9,.55,k(.36,'out',pel=(-2,2),torso=-5,head=-7,w=[2,-84,-125],o=Q),k(.55,'snap',pel=(5,5),off=8,lean=2,torso=6,head=3,w=[-4,-44,-60],o=Q),k(.78,'out',pel=(3,3),off=5,torso=3,w=[4,-54,-92],o=Q),fx='hex',release=.55),
 'guard':clip(.7,.3,k(.3,'io',pel=(-5,9),off=-10,lean=-2,sq=.98,torso=7,head=7,w=[40,-40,-82],o=[118,20]),k(.7,'io',pel=(-4,8),off=-8,lean=-2,torso=6,head=6,w=[40,-40,-82],o=[118,20]),fx='ward'),
 'protect':clip(.75,.35,k(.35,'out',pel=(-5,6),off=-9,lean=-2,torso=-4,head=-4,w=[30,-50,-95],o=Q),k(.7,'io',pel=(-4,5),off=-7,lean=-2,torso=-3,head=-3,w=[30,-50,-95],o=Q),fx='ward'),
 'rouse':clip(1.0,.45,k(.42,'out',pel=(0,-3),lean=-3,torso=-7,head=-10,w=[-42,-76,-118],o=Q),k(.7,'io',pel=(0,-3),lean=-3,torso=-7,head=-10,w=[-44,-78,-122],o=Q),fx='buff')})
# ---- gibbeted_wrecker: he can only move as his cage lets him
G='gibbeted_wrecker'
def cg(t,e,ch=0,cage=0,body=0,head=0,tn=0,sn=0,tf=0,sf=0,**b):return k(t,e,b={'chain':ch,'cage':cage,'pelvis':body,'head':head,'thigh_n':tn,'shin_n':sn,'thigh_f':tf,'shin_f':sf,**b})
Cx=lambda d,i,*K,**o:clip(d,i,*K,**{'plant':False,'free':True,**o})
kick=Cx(1.15,.56,cg(.2,'io',-3,-2,0,0,6,8,5,8),cg(.4,'io',11,5,1.5,-3,26,34,20,30),cg(.55,'lin',-13,-7,-2,4,-58,-16,-40,-14),cg(.66,'out',-15,-7,-2,4,-50,-6,-36,-8),cg(.84,'io',7,3,1,-2,12,14,10,12))
rattle=Cx(1.2,.4,*[cg(round(.12+.09*i,2),'io',(3 if i%2 else -3),(-4 if i%2 else 4),(2.5 if i%2 else -2.5),(-4 if i%2 else 4),(9 if i%2 else -9),6,(-9 if i%2 else 9),6) for i in range(8)],fx='hex_all',release=.4)
creak=Cx(1.6,.4,cg(.2,'io',6,2,0,3,4,3,3,3),cg(.42,'io',-6,-2,0,4,-3,4,-2,4),cg(.64,'io',5,2,0,5,3,3,3,3),cg(.84,'io',-3,-1,0,3),fx='ward')
struck=Cx(1.3,.42,cg(.3,'io',4,1,0,4),cg(.42,'snap',-9,-6,-2.5,-6,-32,-18,24,30),cg(.5,'snap',7,6,2.5,5,20,26,-28,-10),cg(.58,'snap',-7,-5,-2.5,-6,-26,-12,18,26),cg(.68,'snap',5,4,2,4,14,18,-16,-6),cg(.84,'io',-3,-2),fx='quake')
dump(G,{'base':'foe_mass','still_base':True,'floor_rotate':False,'floor_lift':False,'dyn':{'chain':{'g':0,'z':1,'max':1,'i':0,'f':1},'cage':{'g':0,'z':1,'max':1,'i':0,'f':1},'lantern':'hang'},
 'intents':{'Dangling Kick':'strike','Rattle the Cage':'hex','Creak in the Wind':'guard','The Gibbet Is Struck':'struck'},
 'idle':clip(4.4,None,cg(0,'io',-1.6,-.8,0,1),cg(.5,'io',1.6,.8,0,-1,3,3,2,3),fx=None,loop=True,plant=False),
 'idle_dd':clip(5.0,None,cg(0,'io',-2.4,-1,2,9,4,5,3,5),cg(.5,'io',2.4,1,2,11,7,8,6,8),fx=None,loop=True,plant=False),
 'strike':kick,'heavy':dict(kick,dur=1.3),'sweep':dict(struck),'struck':struck,'hex':rattle,'guard':creak,'protect':creak,'rouse':dict(rattle,fx='buff'),
 'hit':Cx(.5,None,cg(.16,'snap',6,3,1,-4,10,12,8,10),cg(.55,'io',-2.5,-1,0,1),fx=None),
 'hit_heavy':Cx(1.1,None,cg(.12,'snap',13,6,2,-6,22,26,18,22),cg(.4,'io',-7,-3,-1,4,-8,4,-6,4),cg(.7,'io',4,2,0,-1),fx=None),
 'death':death(1.7,cg(.1,'snap',9,5,2,-6,18,22,14,18),cg(.34,'io',-6,-3,-1,6,-6,6,-4,6),cg(.56,'io',4,2,3,12,8,10,7,10,torso=3),cg(.78,'io',-2.5,-1,3.5,15,3,7,3,7,torso=4),cg(1.0,'io',.8,.4,3.5,16,4,8,4,8,torso=4),plant=False,free=True,hide=[[.5,1.0,['24_lantern']]])})
# ---- sexton_beetles: the heap stays; what lives in it moves
S='sexton_beetles';BT={1:(97,443),2:(112,397),3:(232,380),4:(272,414),5:(162,449),6:(216,422),8:(136,424),9:(293,451),10:(55,455),12:(235,461)}
def sw(t,e,f,hand=0,**o):   # every beetle on its own errand
    s={};b={'hand':hand}
    for i,(x,y) in BT.items():
        dx,dy,ro=f(i,x,y);s[f'beetle_{i}']=(round(dx,1),round(dy,1));b[f'beetle_{i}']=round(ro,1)
    b.update(o.get('b',{}));return k(t,e,b=b,s=s)
down=lambda q:(lambda i,x,y:(q*(26+10*(i%3)),q*(474-y-10)*(.55+.12*(i%3)),q*(14+6*(i%3))))
jit=lambda a,p:(lambda i,x,y:(a*(1 if (i+p)%2 else -1),a*.5*(1 if (i//2+p)%2 else -1),a*2.2*(1 if (i+p)%3 else -1)))
Sx=lambda d,i,*K,**o:clip(d,i,*K,**{'plant':False,**o})
pour=Sx(1.1,.55,sw(.14,'io',jit(3,0),-2),sw(.26,'io',jit(4,1),-4),sw(.38,'io',jit(3,0),-5),sw(.55,'snap',down(1.0),4),sw(.66,'io',lambda i,x,y:tuple(a+b for a,b in zip(down(1.08)(i,x,y),jit(3,1)(i,x,y))),5),sw(.84,'io',down(.4),2))
dump(S,{'base':'foe_mass_rooted','still_base':True,'floor_rotate':False,'floor_lift':False,'intents':{'Pour Over the Feet':'strike','Bury':'heavy'},
 'idle':clip(3.2,None,sw(0,'io',jit(.8,0),-1),sw(.25,'io',jit(.9,1),0),sw(.5,'io',jit(1,0),1),sw(.75,'io',jit(.8,1),0),fx=None,loop=True,plant=False),
 'strike':pour,'sweep':pour,
 'heavy':Sx(1.3,.58,sw(.2,'io',jit(3,0),-3),sw(.36,'io',lambda i,x,y:(-9-4*(i%3),-7-3*(i%2),-9),-7),sw(.46,'io',lambda i,x,y:(-11-4*(i%3),-9-3*(i%2),-11),-8),sw(.58,'snap',lambda i,x,y:(44+16*(i%3),(474-y-10)*.6-(10 if i%2 else 0),24),6),sw(.7,'io',down(1.3),7),sw(.86,'io',down(.45),3)),
 'hex':Sx(1.0,.5,*[sw(round(.12+.1*i,2),'io',jit(4,i),3 if i%2 else -3) for i in range(8)],fx='hex',release=.5),
 'guard':Sx(.8,.35,sw(.35,'io',lambda i,x,y:((x-174)*.16,(400-y)*.22,0),0),sw(.7,'io',lambda i,x,y:((x-174)*.15,(400-y)*.2,0),0),fx='ward'),
 'hit':Sx(.42,None,sw(.16,'snap',jit(5,0),-5),sw(.5,'out',jit(2,1),-1),fx=None),
 'hit_heavy':Sx(.8,None,sw(.13,'snap',lambda i,x,y:((x-174)*-.14,-8-5*(i%3),18 if i%2 else -18),-9),sw(.42,'io',jit(4,1),5),fx=None),
 'death':death(1.5,sw(.12,'snap',lambda i,x,y:((x-174)*-.1,-9,16 if i%2 else -16),-8),sw(.5,'in',lambda i,x,y:((174-x)*.42,(474-y-12)*.7,40 if i%2 else -40),14,b={'beetle_11':20,'beetle_7':16}),
   sw(.8,'in',lambda i,x,y:((174-x)*.6,(474-y-14)*1.0,(160+7*i if i%2 else -150-6*i)),36),sw(1.0,'io',lambda i,x,y:((174-x)*.62,(474-y-14)*1.0,(166+7*i if i%2 else -157-6*i)),42),plant=False)})
d=json.load(open(OUT+f'foe_{S}.json'));d['protect']=d['guard'];d['rouse']=dict(d['hex'],fx='buff');dump(S,d)
# ---- gravedigger: the boot comes down on the heap when the spade leaves it
o=json.load(open(OUT+'foe_gravedigger.json'));P=json.load(open(OUT+'foe_grip_polearm.json'))
for n in('strike','heavy','sweep','rouse','death'):
    c=json.loads(json.dumps(P[n]));c['foot_to']={'thigh_n':[-28,14]};o[n]=c
dump('gravedigger',o)
# ---- drowned_merchant: all weight and box; the coat goes with the back
M='drowned_merchant'
def mk(t,e,to,he=0,**o):return k(t,e,b={'torso':to,'head':he,'gown':round(to*.62,1)},**o)
ram=lambda d,i,a:clip(d,i,mk(i-.24,'out',-6*a,4,pel=(-10*a,8),off=-9*a,lean=-2*a),mk(i-.1,'io',-7*a,4,pel=(-12*a,9),off=-10*a,lean=-2*a),mk(i,'lin',8*a,-5,pel=(16*a,10),off=30*a,lean=4*a),mk(i+.22,'out',6*a,-4,pel=(13*a,10),off=25*a,lean=3*a))
o={'base':'foe_grip_load','intents':{'Hug the Strongbox':'guard','Shield the Goods':'protect','Ram with the Box':'strike'},
 'strike':ram(.85,.5,1),'heavy':ram(1.05,.58,1.25),'sweep':ram(1.0,.58,1.1),
 'hex':clip(.9,.5,mk(.3,'out',-5,-9,pel=(-2,2)),mk(.5,'snap',6,6,pel=(3,6),off=6,lean=1),mk(.76,'io',3,3,pel=(1,3)),fx='hex',release=.5),
 'guard':clip(.8,.32,mk(.32,'io',9,12,pel=(-5,14),off=-8,sq=.98),mk(.72,'io',8,11,pel=(-4,12),off=-7,sq=.98),fx='ward'),
 'protect':clip(.8,.35,mk(.35,'io',-5,-5,pel=(8,6),off=12,lean=-1),mk(.72,'io',-4,-4,pel=(7,5),off=10,lean=-1),fx='ward'),
 'rouse':clip(.9,.45,mk(.42,'out',-7,-12,pel=(0,-2)),mk(.68,'io',-7,-12,pel=(0,-2)),fx='buff'),
 'death':death(1.4,mk(.14,'snap',-7,-12,pel=(-4,10),off=-6,lean=-3),mk(.48,'io',7,10,pel=(3,36),lean=3,sq=.97),mk(.8,'in',15,24,pel=(6,60),lean=8,sq=.93),mk(1.0,'io',16,28,pel=(6,61),lean=8,sq=.93))}
dump(M,o)
