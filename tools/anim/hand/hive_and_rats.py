"""Mantis Duelist, Hive Queen, Rat King."""
from dsl import *
# ---- mantis_duelist: rest coxa 49, femur -82, tibia 69/75; neck (prothorax) carries both arms
M='mantis_duelist'
def claw(s,q,car=0):return turn(M,[(f'coxa_{s}',f'femur_{s}'),(f'femur_{s}',f'tibia_{s}'),(f'tibia_{s}',(70,320) if s=='n' else (16,380))],q,car)
FOLD=[49,-82,78];WIND=[74,-104,86];HIT=[4,-6,22];CLOSE=[14,-38,112];HALF=[52,-78,84]
def m(t,e,neck,n,f,head=0,ab=0,**o):
    return k(t,e,b={'prothorax':neck,'head':head,'abdomen':ab,'wings':ab,**claw('n',n,neck),**claw('f',f,neck)},**o)
double=lambda d,a=1:clip(d,.36,m(.24,'out',-9*a,WIND,FOLD,5,-3),m(.35,'lin',13*a,HIT,WIND,-9,3),m(.45,'out',10*a,CLOSE,WIND,-7,2),m(.6,'lin',15*a,HALF,HIT,-10,3),m(.72,'out',12*a,FOLD,CLOSE,-8,2),m(.86,'io',3,FOLD,FOLD,-2),hits=[.36,.61],plant=False)
bow=[58,-70,92]
dump(M,{'base':'foe_beast','floor_free':['tibia_n','tibia_f','abdomen','wings'],'floor_lift':False,
 'intents':{'Double Scythe':'double','Lunge':'heavy','Paralysing Strike':'strike','Praying Stance':'guard'},
 'double':double(1.05),'sweep':double(1.05,1.1),
 'strike':clip(.8,.5,m(.3,'out',-10,WIND,WIND,6,-4),m(.4,'io',-11,WIND,WIND,6,-4),m(.49,'lin',14,HIT,[20,-2,30],-10,3),m(.6,'out',16,CLOSE,[28,-30,115],-12,3),m(.78,'io',12,CLOSE,[30,-34,118],4,2),plant=False),
 'heavy':clip(1.0,.6,m(.32,'out',-12,WIND,WIND,7,-6,off=(-16,6),sq=.95),m(.46,'io',-13,WIND,WIND,7,-6,off=(-18,7),sq=.94),m(.55,'lin',8,WIND,WIND,-4,4,off=(26,-26),sq=1.02),m(.6,'lin',18,HIT,[12,0,28],-12,6,off=(46,-6)),m(.68,'out',18,CLOSE,[24,-28,115],-12,5,off=(48,0),sq=.97),m(.82,'out',10,FOLD,FOLD,-6,2,off=(34,0)),plant=False),
 # the salute: both blades raised, crossed before the face, and the bow
 'guard':clip(1.0,.42,m(.2,'out',-7,[30,-88,-60],[30,-88,-60],-4,-3),m(.42,'io',4,bow,bow,10,0),m(.62,'io',16,[64,-58,96],[62,-60,98],16,4),m(.8,'io',12,[62,-62,94],[60,-64,96],12,3),fx='ward',plant=False),
 'hex':clip(1.0,.5,m(.34,'out',-8,[34,-96,-40],[36,-94,-36],-6,-3),m(.5,'snap',5,[18,-52,40],[20,-50,44],6,2),m(.64,'io',-2,[26,-70,10],[28,-68,14],-3),m(.78,'io',4,[20,-56,36],[22,-54,40],4),fx='hex',release=.5,plant=False),
 'hit':clip(.42,None,m(.14,'snap',-9,HALF,HALF,-8,-3,off=(-12,0)),m(.45,'out',-3,FOLD,FOLD,-3,-1,off=(-5,0)),fx=None,still=.7,plant=False),
 'hit_heavy':clip(.75,None,m(.1,'snap',-15,[40,-110,60],[44,-106,64],-12,-6,off=(-22,0),sq=.97),m(.45,'io',8,FOLD,FOLD,10,2,off=(-15,0)),m(.72,'out',2,FOLD,FOLD,2,off=(-5,0)),fx=None,plant=False),
 'belly':178,
 'death':death(1.5,m(.14,'snap',-12,[20,-100,30],[24,-96,34],-14,-4,off=(-8,0)),m(.42,'io',14,[52,-50,120],[50,-52,122],12,16,drop=.45),
   m(.74,'in',58,[60,18,150],[58,14,152],16,38,drop=1.0),m(.86,'out',66,[64,14,164],[62,10,166],14,40,drop=.97),m(1.0,'io',70,[60,8,170],[58,4,172],20,41,drop=1.0),plant=False),
})
d=json.load(open(OUT+f'foe_{M}.json'));d['protect']=d['guard'];d['rouse']=dict(d['hex'],fx='buff');dump(M,d)
# ---- hive_queen: the sting does the killing; the stump never moves
Q='hive_queen'
def tail(a,b,c,s,**o):return dict({'abdomen_1':a,'abdomen_2':b,'abdomen_3':c,'sting':s},**o)
def sting(dur,imp,a=1,**o):
    return clip(dur,imp,k(imp-.2,'out',b=tail(-9*a,-5*a,8*a,10,head=-6,wing_n=14,wing_f=-10)),k(imp-.1,'io',b=tail(-10*a,-6*a,10*a,12,head=-7,wing_n=-12,wing_f=10)),
      k(imp-.01,'lin',b=tail(17*a,8*a,-38*a,-22,head=4,wing_n=16,wing_f=-12)),k(imp+.1,'out',b=tail(18*a,8*a,-42*a,-26,head=5,wing_n=-8,wing_f=8)),k(imp+.24,'io',b=tail(8*a,4*a,-14*a,-8,head=2)),fx='pierce',plant=False,**o)
o=json.load(open(OUT+f'foe_{Q}.json'))
dr=dict(o['drone'])
o.update({'still_base':True,'sting':sting(1.0,.52),'strike':sting(.85,.5,.8),'heavy':sting(1.15,.56,1.15),
 'sweep':clip(1.2,.34,k(.2,'out',b=tail(-8,-5,8,10)),k(.33,'lin',b=tail(15,7,-34,-20,head=4)),k(.48,'io',b=tail(-4,-3,4,4,head=-3)),k(.62,'lin',b=tail(18,8,-42,-24,head=5)),k(.8,'io',b=tail(6,3,-10,-6)),hits=[.34,.63],fx='pierce',plant=False),
 'guard':clip(.8,.35,k(.35,'io',b=tail(9,5,7,12,head=9,leg_n1=9,leg_n2=8,leg_n3=6,wing_n=-16,wing_f=-12)),k(.7,'io',b=tail(8,5,6,11,head=8,leg_n1=8,leg_n2=7,leg_n3=5,wing_n=-14,wing_f=-10)),fx='ward',plant=False),
 'rouse':clip(1.2,.5,k(.3,'io',b=tail(-3,2,3,2,head=-8,mandible_n=10,mandible_f=-10,antenna_n=-6,antenna_f=5)),k(.5,'io',b=tail(3,-3,-3,-2,head=5,mandible_n=-4,mandible_f=4,antenna_n=5,antenna_f=-5)),k(.7,'io',b=tail(-2,2,3,2,head=-7,mandible_n=9,mandible_f=-9)),fx='heal',plant=False),
 'hit':clip(.42,None,k(.16,'snap',b=tail(-4,-3,-3,-5,body=-1.5,head=-7,leg_n1=-5,leg_n2=-4)),k(.5,'out',b=tail(-1,-1,-1,-1,body=-.4,head=-2)),fx=None,plant=False),
 'hit_heavy':clip(.75,None,k(.13,'snap',b=tail(-8,-5,-6,-9,body=-3,head=-13,leg_n1=-9,leg_n2=-8,leg_n3=-6)),k(.45,'io',b=tail(3,2,4,4,body=1,head=6)),fx=None,plant=False),
 'death':death(1.6,k(.14,'snap',b=tail(-10,-6,-10,-14,body=-3,head=-16,wing_n=20,wing_f=14)),k(.45,'io',b=tail(14,16,10,10,body=2,head=10,wing_n=-20,wing_f=-16),s={'body':(0,20)}),
   k(.85,'in',b=tail(34,34,16,18,body=5,head=26,wing_n=-52,wing_f=-46,leg_n1=22,leg_n2=26,leg_n3=30,mandible_n=8),s={'body':(8,60)}),k(1.0,'out',b=tail(36,37,18,20,body=5,head=29,wing_n=-58,wing_f=-52,leg_n1=24,leg_n2=28,leg_n3=33,mandible_n=9),s={'body':(8,64)}),plant=False)})
o['hex']=dict(dr);o['protect']=dict(o['guard']);dump(Q,o)
# ---- rat_king: rats leave the heap, one after another
K4=['front_1','front_2','front_3','front_4']
R0={x:(0,0) for x in K4}
def leap(who,t0,t1,dx,dy,rot):   # crouch, arc, land, scramble back
    m=(t0+t1)/2
    return [k(round(t0-.1,3),'io',s={who:(-14,8)},b={who:3}),k(round(m,3),'lin',s={who:(dx*.6,-dy)},b={who:-rot}),k(round(t1,3),'lin',s={who:(dx,0)},b={who:rot*.5}),k(round(t1+.1,3),'out',s={who:(dx*.94,2)},b={who:0})]
heave=lambda t,e,x,c,sq=None:k(t,e,s={'mass_front':(x,-abs(x)*.12)},b={'crest':c,'core':-c*.5},**({'sq':sq} if sq else {}))
o=json.load(open(OUT+'foe_rat_king.json'))
mv=lambda dur,imp,*K,**q:clip(dur,imp,*sorted(K,key=lambda x:x['t']),plant=False,**q)
o.update({'intents':{'The Living Pour Over':'pour','Bury the Front':'bury','The Knot':'knot','Roll Forward':'roll','The Seethe':'seethe','Cold Plague':'seethe','Call the Carrion':'call'},
 'strike':mv(.9,.5,heave(.26,'io',-8,-2),*leap('front_1',.3,.5,276,176,17),heave(.5,'out',14,3)),
 'knot':mv(1.3,.4,heave(.2,'io',-8,-2),*leap('front_1',.22,.4,290,176,17),*leap('front_3',.46,.64,246,202,20),heave(.45,'out',14,3),heave(.7,'io',8,2),hits=[.4,.64]),
 'heavy':mv(1.1,.56,heave(.34,'out',-20,-6),*leap('front_1',.38,.56,304,230,20),*leap('front_3',.34,.52,218,162,18),heave(.56,'snap',46,9),heave(.74,'out',36,6)),
 'bury':mv(1.3,.58,heave(.3,'out',-24,-7),*leap('front_1',.36,.54,261,162,14),*leap('front_3',.4,.58,276,256,20),heave(.46,'io',-26,-8),heave(.58,'snap',70,13),heave(.76,'out',58,10),fx='quake'),
 'sweep':mv(1.3,.42,heave(.2,'out',-14,-4),*leap('front_3',.24,.42,232,202,20),*leap('front_1',.36,.54,290,189,17),*leap('front_2',.5,.7,130,122,-10),heave(.46,'out',30,6),heave(.7,'io',18,3),hits=[.42,.54,.7]),
 'pour':mv(1.4,.42,heave(.2,'out',-14,-4),*leap('front_3',.24,.42,246,202,20),*leap('front_1',.38,.56,304,202,17),*leap('front_2',.52,.72,160,135,-10),heave(.44,'out',34,7),heave(.72,'io',30,5),hits=[.42,.56,.72]),
 'roll':mv(1.2,.45,k(.3,'io',s={'crest':(36,10),'mass_front':(-10,0)},b={'crest':9,'core':14}),k(.5,'io',s={'crest':(60,34),'mass_front':(26,-6)},b={'crest':15,'core':40}),k(.75,'io',s={'crest':(30,16),'mass_front':(18,-2)},b={'crest':8,'core':22}),fx='ward'),
 'seethe':mv(1.3,.5,*[k(.12+.1*i,'io',b={'crest':(4 if i%2 else -4),'core':(-9 if i%2 else 9)},s={'front_1':(0,-10 if i%2 else 0),'front_2':(0,0 if i%2 else -10),'front_3':(6 if i%2 else -6,-12 if i%2 else 0),'front_4':(-6 if i%2 else 6,0 if i%2 else -12),'mass_front':(5 if i%2 else -5,0)}) for i in range(8)],fx='hex_all',release=.5),
 'call':mv(1.2,.5,k(.3,'io',s={'crest':(0,12)},b={'core':12}),k(.5,'out',s={'crest':(0,-34),'front_1':(20,-14),'front_2':(-20,-14)},b={'core':-16,'front_1':-9,'front_2':9}),k(.75,'io',s={'crest':(0,-28),'front_1':(18,-12),'front_2':(-18,-12)},b={'core':-10,'front_1':-8,'front_2':8}),fx='buff'),
 'guard':mv(.8,.35,k(.35,'io',s={'mass_front':(-18,4),'crest':(0,22),'front_1':(-16,0),'front_3':(-20,0),'front_2':(14,0),'front_4':(18,0)}),k(.7,'io',s={'mass_front':(-16,4),'crest':(0,20),'front_1':(-14,0),'front_3':(-18,0),'front_2':(12,0),'front_4':(16,0)}),fx='ward')})
o['death']=death(1.5,k(.14,'snap',s={'crest':(0,-18)},b={'core':-10}),k(.5,'in',sq=.93,s={'crest':(20,90),'mass_front':(30,0),'front_1':(60,0),'front_3':(80,0),'front_2':(-50,0),'front_4':(-70,0)},b={'crest':4,'core':34}),k(1.0,'io',sq=.82,s={'crest':(34,170),'mass_front':(46,0),'front_1':(110,0),'front_3':(150,0),'front_2':(-90,0),'front_4':(-130,0)},b={'crest':7,'core':70}),plant=False)
o['hex']=dict(o['seethe'],fx='hex');o['rouse']=dict(o['call']);o['protect']=dict(o['guard']);dump('rat_king',o)
