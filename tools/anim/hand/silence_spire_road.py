"""The White Silence, the Stilled Spire and the Plague Road."""
from dsl import *
import copy
RR=[R,R,R]
def swap(d,**names):
    for a,b in names.items(): d[a]=copy.deepcopy(d[b])
# ---- snow_house_builder: a block held over his head in both hands. Hand point -> aim; the block stays level while he carries it.
key='snow_house_builder'
H=lambda x,y,held=None:ik(key,'n',[x,y])+[R if held is None else held]
up=[R,R,R]
def slam(d,i,big,low):
    return clip(d,i,
      k(.3,'out',pel=(-8*big,16*big),off=-8*big,lean=-3*big,torso=-7*big,head=-6,w=up),
      k(i-.12,'io',pel=(-9*big,18*big),off=-9*big,lean=-3.5*big,torso=-8*big,head=-6,w=up,b={'block':-6}),
      k(i,'lin',pel=(16*big,46*big),off=30*big,lean=3*big,torso=24*big,head=6,w=H(92,low),b={'block':52}),
      k(i+.08,'out',pel=(16*big,58*big),off=30*big,lean=3*big,torso=30*big,head=10,w=H(100,low+22),b={'block':74}),
      k(i+.24,'io',pel=(13*big,48*big),off=26*big,lean=2*big,torso=25*big,head=8,w=H(100,low+14),b={'block':66}))
b={'base':'foe_grip_load','grips':[{'prop':'block','side':'f'}],'intents':{'Bury':'heavy','Bring It Down':'heavy','Cut a Block':'guard'},
 'strike':slam(.8,.5,.9,434),'heavy':slam(1.1,.58,1.2,440),
 'sweep':slam(1.0,.56,1.0,438),
 'guard':clip(.9,.36,k(.36,'io',pel=(-4,20),off=-6,torso=4,head=4,w=H(100,396)),k(.72,'io',pel=(-3,18),off=-5,torso=3,head=4,w=H(100,400)),fx='ward'),
 'hex':clip(.9,.5,k(.34,'out',pel=(-2,-4),torso=-6,head=-10),k(.5,'io',pel=(4,8),off=6,torso=6,head=8),k(.74,'io',pel=(3,6),off=4,torso=4,head=6),fx='hex',release=.5),
 'rouse':clip(.9,.45,k(.2,'io',pel=(0,18),torso=5,head=4),k(.45,'out',pel=(0,-6),torso=-5,head=-10),k(.75,'io',pel=(0,-4),torso=-4,head=-8),fx='buff'),
 'hit':clip(.42,None,k(.14,'snap',off=-12,lean=-2,torso=-7,head=-8),k(.5,'out',off=-5,lean=-1,torso=-2,head=-3),fx=None,still=.7),
 'hit_heavy':clip(.75,None,k(.1,'snap',pel=(-6,14),off=-24,lean=-4,torso=-12,head=-12),k(.42,'io',pel=(-2,22),off=-16,torso=8,head=10,w=H(120,240)),k(.72,'out',pel=(0,8),off=-6,torso=2),fx=None),
 'death':death(1.4,
   k(.14,'snap',pel=(-6,16),lean=-2,torso=-8,head=-12),
   k(.4,'io',pel=(0,66),lean=0,torso=6,head=12,w=H(120,250)),
   k(.62,'in',pel=(6,132),lean=2,torso=34,head=26,w=H(92,440),b={'block':80},s={'block':(20,60)}),
   k(.7,'out',pel=(6,126),lean=2,torso=32,head=24,w=H(96,452),b={'block':78},s={'block':(20,56)}),
   k(1.0,'io',pel=(8,136),lean=2,torso=40,head=30,w=H(130,478),b={'block':80},s={'block':(20,60)}))}
b['protect']=copy.deepcopy(b['guard']);dump(key,b)
# ---- silent_singers: two who sing into each other's mouths; the black breath stays between them.
def sing(d,i,big=1,fx='hex'):
    return clip(d,i,
      k(.3,'out',b={'a_torso':2*big,'a_head':5*big,'b_torso':-1*big,'b_head':-4*big},s={'void':(0,3)}),
      k(i,'io',b={'a_torso':-4*big,'a_head':-9*big,'b_torso':3*big,'b_head':8*big},s={'void':(0,-3*big)}),
      k(.76,'io',b={'a_torso':-4*big,'a_head':-10*big,'b_torso':3*big,'b_head':9*big},s={'void':(0,-6*big)}),fx=fx,release=i)
s={'base':'foe_grip_caster','intents':{'A Song No One Hears':'hex','Full Voice':'full','Rocking':'guard'},
 'hex':sing(1.1,.5),'full':sing(1.35,.54,1.5),
 'guard':clip(1.2,.4,*[k(t,'io',b={'a_torso':v,'b_torso':v,'a_head':-v*.5,'b_head':-v*.5},s={'void':(v*.7,0)}) for t,v in((.2,6),(.42,-5),(.64,5),(.84,-3))],fx='ward'),
 'hit':clip(.42,None,k(.14,'snap',off=-10,b={'a_torso':-4,'b_torso':-4,'a_head':-6,'b_head':-3},s={'void':(-8,0)}),k(.5,'out',off=-4,b={'a_torso':-1,'b_torso':-1}),fx=None,still=.7)}
swap(s,strike='hex',heavy='full',sweep='full',protect='guard',rouse='guard');s['rouse']['fx']='buff';s['death']=json.load(open(OUT+'foe_silent_singers.json'))['death'];dump('silent_singers',s)   # its death: crook_and_song.py
# ---- courier: the crop over the horse's ears
C=lambda d,i,big:clip(d,i,
   k(.3,'out',b={'torso':-10*big,'head_r':4,'neck':4},w=[-128,-140,-150],o=RR),
   k(i-.1,'io',b={'torso':-11*big,'head_r':4,'neck':5},w=[-132,-146,-158],o=RR),
   k(i,'lin',off=16*big,b={'torso':12*big,'head_r':-4,'neck':-3},w=[-34,-22,6],o=RR),
   k(i+.1,'out',off=16*big,b={'torso':14*big,'head_r':-4,'neck':-4},w=[-26,-12,26],o=RR),
   k(i+.24,'io',off=12*big,b={'torso':9*big,'head_r':-2,'neck':-3},w=[-24,-10,20],o=RR))
import os,json
o=json.load(open(OUT+'foe_courier.json'));o['weapon']='f'
o.update(strike=C(.8,.5,1),heavy=C(1.0,.56,1.25),sweep=C(1.0,.54,1.15));o['intents']['Riding Crop']='strike'
o['guard']=clip(.7,.32,k(.32,'io',off=-8,b={'torso':8,'head_r':8,'neck':-6},w=[60,-60,-80]),k(.7,'io',off=-7,b={'torso':7,'head_r':7,'neck':-5},w=[60,-60,-80]),fx='ward')
dump('courier',{a:v for a,v in o.items()})
# ---- dowser: both hands stay on the fork; the body does the work
key='dowser'
D=lambda x,y,h:ik(key,'n',[x,y],h)
F=lambda x,y,h:dict(w=D(x,y,h))
d={'base':'foe_grip_caster','dyn':{'bob':'hang'},'grips':[{'prop':'rod','side':'f'}],'wrist':60,'intents':{'The Rod Dips':'hex','The Ground Splits':'heavy','Hazel Fork':'strike'},
 'strike':clip(.7,.48,k(.32,'out',pel=(-7,4),off=-8,lean=-2,torso=-9,head=5,**F(140,262,R)),k(.38,'io',pel=(-7,4),off=-8,lean=-2,torso=-10,head=5,**F(142,262,R)),
    k(.48,'lin',pel=(14,10),off=30,lean=4,torso=8,head=-6,**F(104,262,R)),k(.72,'out',pel=(11,9),off=25,lean=3,torso=6,head=-4,**F(107,263,R))),
 'heavy':clip(1.1,.58,k(.32,'out',pel=(-4,-4),off=-4,lean=-2,torso=-10,head=-4,**F(122,252,-30)),k(.46,'io',pel=(-4,-5),off=-4,lean=-2,torso=-11,head=-5,**F(122,250,-34)),
    k(.58,'lin',pel=(10,26),off=16,lean=3,torso=18,head=8,**F(116,292,46)),k(.66,'snap',pel=(10,28),off=16,lean=3,torso=20,head=10,**F(116,294,50)),k(.8,'io',pel=(9,24),off=14,lean=2,torso=16,head=8,**F(116,292,46))),
 'hex':clip(1.1,.54,k(.26,'io',torso=-4,head=-4,**F(126,276,-6)),k(.36,'io',torso=-2,head=2,**F(124,280,12)),k(.44,'io',torso=0,head=4,**F(125,280,4)),k(.54,'snap',pel=(4,12),torso=9,head=10,**F(120,292,44)),
    k(.62,'io',pel=(4,12),torso=9,head=10,**F(121,290,36)),k(.7,'io',pel=(4,12),torso=9,head=11,**F(120,292,45)),k(.8,'io',pel=(3,9),torso=7,head=8,**F(121,290,38)),fx='hex',release=.54),
 'guard':clip(.7,.32,k(.32,'io',pel=(-5,10),off=-8,torso=2,head=6,**F(132,262,-34)),k(.7,'io',pel=(-4,9),off=-7,torso=2,head=5,**F(132,263,-32)),fx='ward'),
 'rouse':clip(1.0,.46,k(.24,'io',pel=(0,8),torso=6,head=6,**F(126,286,14)),k(.46,'out',pel=(0,-4),torso=-6,head=-8,**F(118,254,-32)),k(.74,'io',pel=(0,-3),torso=-5,head=-7,**F(118,256,-30)),fx='buff'),
 'hit_heavy':clip(.75,None,k(.1,'snap',pel=(-4,8),off=-24,lean=-5,torso=-10,head=-14),k(.45,'io',pel=(0,12),off=-16,torso=8,head=8),k(.72,'out',pel=(0,4),off=-5,torso=1),fx=None)}
swap(d,sweep='strike',protect='guard');d['sweep']['dur']=.95;dump(key,d)
# ---- hearth_grandmother: the needle always leads; the tent sinks when she dies
g=json.load(open(OUT+'foe_hearth_grandmother.json'))
swap(g,strike='needle',heavy='stitch',sweep='stitch',hex='stitch');g['heavy']['fx']=g['sweep']['fx']='melee'
g['intents'].update({'Come to Be Fitted':'rouse','Fit the Mask':'rouse'})
g['rouse']=clip(1.2,.5,k(.22,'io',torso=3,head=6),k(.5,'io',b={'torso':-3,'head':-6,'masks':-5},o=[70,8,R]),k(.62,'io',b={'masks':5},o=[70,6,R]),k(.78,'io',b={'torso':-2,'head':-4,'masks':-3},o=[72,10,R]),fx='buff')
g['protect']=clip(.9,.35,k(.35,'io',off=-6,torso=5,head=8),k(.72,'io',off=-5,torso=4,head=7),fx='ward')
g['death']=death(1.6,k(.14,'snap',b={'torso':-3,'head':-10,'masks':-8,'needle':-6}),
   k(.5,'io',sq=.95,b={'torso':8,'head':18,'masks':10,'hood':6},w=[88,60,96],o=[62,30,R]),k(.62,'io',sq=.93,b={'torso':10,'head':22,'masks':-6,'hood':8},w=[92,72,108],o=[62,30,R]),
   k(1.0,'io',sq=.88,b={'torso':14,'head':28,'masks':3,'hood':12},w=[96,84,118],o=[60,26,R]))
dump('hearth_grandmother',g)
# ---- hush_child: the cradleboard rocks, the head only turns
def cry(d,i,big=1,fx='hex'):
    return clip(d,i,k(.2,'io',b={'board':-5*big,'head':-3}),k(.36,'io',b={'board':-6*big,'head':-4,'fist':-14}),
      k(i,'snap',off=4*big,b={'board':6*big,'head':5,'fist':20}),*[k(i+.05+.06*n,'io',b={'head':5 if n%2 else -4,'fist':18 if n%2 else -8}) for n in range(4)],
      k(.86,'io',b={'board':-1*big,'head':0,'fist':0}),plant=False,fx=fx,release=i)
h=json.load(open(OUT+'foe_hush_child.json'))
h.update(hex=cry(1.2,.44),heavy=cry(1.3,.46,1.6,'melee'),strike=cry(.95,.44,1.4,'melee'),
 guard=clip(.8,.35,k(.35,'io',b={'board':-9,'head':4,'fist':22}),k(.72,'io',b={'board':-8,'head':4,'fist':20}),plant=False,fx='ward'),
 rouse=clip(1.0,.45,k(.25,'io',b={'board':5,'head':3}),k(.5,'io',b={'board':-5,'head':-4}),k(.75,'io',b={'board':4,'head':3}),plant=False,fx='buff'),
 step=clip(.45,None,k(.3,'io',b={'board':4}),k(.7,'io',b={'board':-3}),plant=False,fx=None))
h['death']=death(1.5,k(.14,'snap',b={'board':-5,'head':-6,'fist':-20}),k(.3,'io',b={'board':5,'head':6,'fist':16}),k(.62,'in',b={'board':-80,'head':-6,'fist':10,'strap':60},s={'board':(110,-24)}),
   k(.69,'out',b={'board':-75,'head':0,'fist':20,'strap':80},s={'board':(110,-30)}),k(.78,'in',b={'board':-81,'head':6,'fist':26,'strap':70},s={'board':(110,-24)}),k(1.0,'io',b={'board':-81,'head':10,'fist':34,'strap':76},s={'board':(110,-24)}),plant=False)
swap(h,sweep='heavy',protect='guard');dump('hush_child',h)
# ---- ice_fisher: jig before the face, never behind it; the lure comes up out of the hole and goes back into it
key='ice_fisher'
I=lambda x,y,h:ik(key,'n',[x,y],h)
f={'base':'foe_grip_onehand_rooted','dyn':{'line':'plumb'},'wrist':75,'intents':{'Jerk the Line':'strike','Toward the Hole':'hex','Jigging Stick':'heavy'},
 'strike':clip(.8,.42,k(.24,'io',torso=5,head=4,w=I(104,336,2)),k(.42,'snap',torso=-12,head=-6,w=I(92,262,-42)),k(.56,'io',torso=-13,head=-6,w=I(93,258,-48)),k(.78,'io',torso=-5,head=-2,w=I(100,300,-14))),
 'heavy':clip(1.0,.56,k(.32,'out',torso=-10,head=-4,w=I(98,262,-70)),k(.45,'io',torso=-11,head=-4,w=I(99,260,-76)),k(.56,'lin',off=6,torso=9,head=-3,w=I(66,286,-6)),k(.66,'out',off=6,torso=10,head=-3,w=I(66,290,0)),k(.8,'io',off=4,torso=7,head=-2,w=I(72,292,-4))),
 'hex':clip(1.1,.52,k(.2,'io',torso=2,head=3,w=I(108,322,-12)),k(.32,'io',torso=3,head=4,w=I(113,331,4)),k(.42,'io',torso=2,head=3,w=I(108,320,-14)),k(.52,'io',torso=6,head=8,w=I(112,328,0)),k(.76,'io',torso=5,head=8,w=I(110,324,-4)),fx='hex',release=.52),
 'rouse':clip(.95,.45,k(.45,'io',torso=-6,head=-9,w=I(96,282,-26)),k(.74,'io',torso=-5,head=-8,w=I(97,285,-22)),fx='buff')}
swap(f,sweep='heavy');dump(key,f)
# ---- pale_hunter: arms keep the bow and arrow together in everything he does
p=json.load(open(OUT+'foe_pale_hunter.json'))
base=json.load(open(OUT+'foe_grip_polearm.json'));sh=base.get('shoot')
if sh: 
    for a in('strike','heavy','sweep'): p[a]=copy.deepcopy(sh)
p['hit']=clip(.42,None,k(.14,'snap',off=-12,lean=-1,torso=-5,head=-7),k(.5,'out',off=-5,torso=-2,head=-2),fx=None,still=.7)
p['hit_heavy']=clip(.75,None,k(.1,'snap',pel=(-4,0),off=-22,lean=-3,torso=-10,head=-14),k(.42,'io',off=-15,torso=7,head=9),k(.72,'out',off=-5,torso=2),fx=None)
p['death']=death(1.4,k(.14,'snap',torso=-7,head=-12),k(.5,'io',pel=(4,8),off=4,lean=1,torso=14,head=18),k(.8,'in',pel=(8,14),off=8,lean=4,torso=33,head=28),k(1.0,'out',pel=(8,14),off=8,lean=4,torso=32,head=30))
dump('pale_hunter',p)
# ---- sledge_hauler: he digs in and hauls the sledge past him into them
L=json.load(open(OUT+'foe_sledge_hauler.json'));L['base']='foe_grip_load'
L['intents']={'The Sledge Swings':'swing','Slip Back':'strike','Lean into the Strap':'protect'}
L['swing']=clip(1.3,.56,k(.26,'io',pel=(-10,12),torso=9,head=-6,b={'sledge':0},s={'sledge':(-14,0)}),k(.4,'io',pel=(-12,14),torso=11,head=-7,b={'sledge':-3},s={'sledge':(-10,0)}),
   k(.56,'lin',pel=(8,8),off=-14,torso=-14,head=6,b={'sledge':6},s={'sledge':(356,-8)}),k(.64,'out',pel=(8,8),off=-14,torso=-15,head=6,b={'sledge':0},s={'sledge':(372,0)}),k(.78,'io',pel=(5,8),off=-10,torso=-8,head=3,b={'sledge':0},s={'sledge':(360,0)}))
L['strike']=clip(.8,.48,k(.32,'out',pel=(-10,8),off=-10,lean=-1,torso=-12,head=6,w=[120,40,R]),k(.4,'io',pel=(-10,8),off=-10,torso=-13,head=6,w=[124,36,R]),k(.48,'lin',pel=(18,12),off=26,torso=10,head=-6,w=[14,4,R]),k(.7,'out',pel=(14,11),off=22,torso=7,head=-4,w=[20,8,R]))
L['heavy']=copy.deepcopy(L['swing']);L['sweep']=copy.deepcopy(L['swing']);dump('sledge_hauler',L)
# ---- unspoken_bear: the drift falls
B=json.load(open(OUT+'foe_unspoken_bear.json'))
B['death']=death(1.7,k(.12,'snap',pel=(-14,10),off=-14,torso=-7,head=-14,g={'jaw':10}),
   k(.34,'io',pel=(0,120),off=0,torso=6,head=14,g={'jaw':16},w=[20,10,R],o=[-20,-10,R]),
   k(.6,'in',pel=(30,300),off=20,lean=4,torso=34,head=24,g={'jaw':24},w=[70,62,R],o=[62,58,R]),
   k(.67,'out',pel=(30,286),off=20,lean=4,torso=32,head=20,g={'jaw':20},w=[66,58,R],o=[58,54,R]),
   k(1.0,'io',pel=(34,310),off=22,lean=6,torso=44,head=26,g={'jaw':28},w=[74,50,R],o=[66,44,R]))
dump('unspoken_bear',B)
# ---- voiceless_chief: the baton commands, the near arm keeps to his side
V=json.load(open(OUT+'foe_voiceless_chief.json'))
V['intents']={'Hold the Line':'protect','An Order':'rouse','Bind the Wounds':'rouse'}
V['protect']=clip(.85,.35,k(.35,'io',pel=(-4,8),off=-8,torso=-3,head=-4,w=[-14,-58,-90],o=[70,20,R]),k(.72,'io',pel=(-3,7),off=-7,torso=-2,head=-3,w=[-12,-56,-88],o=[70,22,R]),fx='ward')
V['guard']=clip(.7,.32,k(.32,'io',pel=(-6,12),off=-10,torso=4,head=6,w=[24,-50,-80],o=[72,10,R]),k(.7,'io',pel=(-5,11),off=-8,torso=3,head=5,w=[24,-48,-78],o=[72,12,R]),fx='ward')
V['rouse']=clip(1.0,.46,k(.22,'io',pel=(0,8),torso=4,head=4,w=[30,-10,-40],o=RR),k(.46,'out',pel=(0,-6),torso=-6,head=-10,w=[-40,-72,-96],o=RR),k(.74,'io',pel=(0,-4),torso=-5,head=-8,w=[-38,-70,-92],o=RR),fx='buff')
dump('voiceless_chief',V)
# ---- ephemeris_clerk: writes on the leaf in front of him; flicks the quill over the top of his almanac
key='ephemeris_clerk'
W=lambda x,y,h=R:ik(key,'n',[x,y],h)
e={'base':'foe_grip_caster','dyn':{'inkhorn':'plumb'},'wrist':90,'intents':{'Write into the Table':'hex','Quill Flick':'strike','The Long Sums':'sums'}}
def flick(d,i,big):return clip(d,i,k(.3,'out',pel=(-5,3),off=-6*big,torso=-7*big,head=5,w=[-150,-112,-84]),k(i-.1,'io',pel=(-5,3),off=-6*big,torso=-8*big,head=5,w=[-154,-118,-96]),
   k(i,'lin',pel=(7,4),off=14*big,torso=3*big,head=-4,w=[-68,-34,-10]),k(i+.1,'out',pel=(7,4),off=14*big,torso=4*big,head=-4,w=[-62,-26,2]),k(i+.24,'io',pel=(5,3),off=10*big,torso=2*big,head=-2,w=[-66,-32,-4]),release=i)
def write(d,n,fx='hex'):
    K=[k(.16,'io',torso=5,head=7,w=W(206,226))]
    for j in range(n): K.append(k(.22+.5*j/n,'io',torso=6,head=8+(j%2)*2,w=W(202-9*(j%3),(229,219)[j%2])))
    return clip(d,.52,*K,k(.8,'io',torso=2,head=-3,w=W(212,214)),fx=fx,release=.52)
e.update(strike=flick(.75,.48,1),heavy=flick(1.0,.56,1.3),hex=write(1.1,7),sums=write(1.6,12),
 rouse=clip(.95,.45,k(.45,'io',torso=-5,head=-8,w=[-96,-88,-92]),k(.74,'io',torso=-4,head=-7,w=[-94,-86,-90]),fx='buff'),
 protect=clip(.75,.34,k(.34,'io',pel=(-4,8),off=-8,torso=5,head=10),k(.7,'io',pel=(-3,7),off=-6,torso=4,head=9),fx='ward'))
swap(e,sweep='heavy');dump(key,e)
# ---- horologist: one hand on the stick, the other on the watch
key='horologist'
o=json.load(open(OUT+f'foe_{key}.json'));o['weapon']='n'
o['intents']={'Click of the Watch':'click','Wind the Watch':'wind','Rewind':'wind','Turn Back the Hands':'wind','Escapement Spark':'strike'}
o['click']=clip(1.0,.5,k(.3,'io',torso=-3,head=5,o=[52,-66,R]),k(.42,'io',torso=-3,head=5,o=[54,-68,R]),k(.5,'snap',pel=(5,5),off=6,torso=6,head=-3,o=[22,-34,R]),k(.76,'io',pel=(4,4),off=5,torso=5,head=-2,o=[24,-36,R]),fx='hex',release=.5)
o['wind']=clip(1.2,.5,k(.2,'io',torso=2,head=6,o=[44,-60,R]),k(.34,'io',torso=3,head=8,o=[40,-70,R]),k(.46,'io',torso=2,head=7,o=[45,-60,R]),k(.58,'io',torso=3,head=8,o=[40,-70,R]),k(.72,'io',torso=-3,head=-5,o=[24,-72,R]),k(.84,'io',torso=-2,head=-4,o=[26,-70,R]),fx='buff')
swap(o,hex='click',rouse='wind')
o['protect']=clip(.8,.35,k(.35,'io',off=-8,torso=-3,head=4,o=[34,-66,R]),k(.72,'io',off=-6,torso=-2,head=3,o=[35,-66,R]),fx='ward');dump(key,o)
# ---- rodwarden: the gold tip strikes; he plants the claw
key='rodwarden'
P=lambda x,y,h:ik(key,'n',[x,y],h)
def fell(d,i,big,to):return clip(d,i,k(.32,'out',pel=(-10*big,4),off=-10*big,lean=-1,torso=-9*big,head=6,w=P(150,396,-112)),k(i-.12,'io',pel=(-11*big,4),off=-10*big,lean=-1,torso=-10*big,head=6,w=P(152,392,-118)),
   k(i,'lin',pel=(18*big,14),off=28*big,lean=2,torso=9*big,head=-6,w=P(98,452,to)),k(i+.1,'out',pel=(17*big,14),off=28*big,lean=2,torso=10*big,head=-6,w=P(98,462,to+6)),k(i+.24,'io',pel=(14*big,12),off=22*big,lean=1,torso=7*big,head=-4,w=P(100,460,to+2)))
def plant(d,i,fx,hi=1):return clip(d,i,k(.3,'out',pel=(-4,-6),torso=-6*hi,head=-8,w=P(112,400,-90)),k(i-.1,'io',pel=(-4,-7),torso=-7*hi,head=-9,w=P(112,392,-90)),k(i,'lin',pel=(6,18),off=6,torso=8*hi,head=8,w=P(112,488,-90)),k(i+.24,'io',pel=(5,14),off=5,torso=6*hi,head=6,w=P(112,492,-90)),fx=fx,release=i)
r={'base':'foe_grip_polearm','tips':{'pole':[95,226]},'planted':{'pole':[102,880]},'lift_in':['strike','heavy','sweep','shoot','plant','hex','rouse'],'wrist':90,
 'intents':{'Plant the Pole':'plant','The Strike Comes Down':'rouse','Frozen Ground':'hex','Mend the Rods':'guard'},
 'strike':fell(.85,.5,1,-8),'heavy':fell(1.1,.58,1.25,10),'plant':plant(1.0,.54,'melee',1.2),'hex':plant(1.0,.54,'hex'),
 'rouse':clip(1.2,.52,k(.3,'io',pel=(0,10),torso=4,head=2,w=P(112,470,-90)),k(.52,'snap',pel=(2,-6),torso=-8,head=-16,w=P(106,366,-86)),k(.78,'io',pel=(2,-5),torso=-7,head=-15,w=P(106,370,-88)),release=.52)}
swap(r,sweep='heavy');dump(key,r)
# ---- stopped_pilgrim: the knob of the staff strikes
key='stopped_pilgrim'
def fell(d,i,big,to):return clip(d,i,k(.32,'out',pel=(-6*big,3),off=-6*big,torso=-8*big,head=4,w=P(132,184,-124)),k(i-.12,'io',pel=(-6*big,3),off=-6*big,torso=-9*big,head=4,w=P(134,182,-132)),
   k(i,'lin',pel=(10*big,8),off=18*big,lean=2,torso=8*big,head=-4,w=P(98,214,to)),k(i+.1,'out',pel=(10*big,8),off=18*big,lean=2,torso=9*big,head=-4,w=P(98,220,to+8)),k(i+.24,'io',pel=(8*big,7),off=14*big,lean=1,torso=6*big,head=-3,w=P(100,220,to+4)))
q=json.load(open(OUT+f'foe_{key}.json'))
q.update({'tips':{'staff':[122,114]},'wrist':90,'lift_in':['strike','heavy','sweep','shoot'],'intents':{'Utterly Still':'guard','Staff Blow':'strike','Upward Stare':'stare'},
 'strike':fell(.85,.5,1,-10),'heavy':fell(1.1,.58,1.3,4),
 'stare':clip(1.3,.5,k(.5,'io',torso=-7,head=-16,o=[-64,-70,R],w=RR),k(.8,'io',torso=-7,head=-16,o=[-66,-74,R],w=RR),fx='hex',release=.5),
 'guard':clip(1.0,.3,k(.3,'io',pel=(0,2),torso=1,head=-2),k(.8,'io',pel=(0,2),torso=1,head=-2),fx='ward',still=1.0)})
swap(q,sweep='heavy',hex='stare',rouse='stare',protect='guard');q['rouse']['fx']='buff';dump(key,q)
