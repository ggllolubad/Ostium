"""Stilt Hall, Last Prize, Dead Cart."""
from dsl import *
# ---- stilt_hall: the piles stand in the mud while the house moves on them
H='stilt_hall';RG=rig(H);B=RG['bones'];FT={1:(250,858),2:(480,862),3:(674,858),4:(868,846),5:(66,810),6:(345,817),7:(560,819),8:(772,814)}
P0=B['hall']['pivot']
def rot(p,o,a):c,s=math.cos(a),math.sin(a);x,y=p[0]-o[0],p[1]-o[1];return (o[0]+x*c-y*s,o[1]+x*s+y*c)
def hall(phi=0,dx=0,dy=0,foot=None,sag=None):
    """phi: authored turn (positive: front goes down); dx to the foe, dy down; foot: {pile: (forward, up)} from its place"""
    r=math.radians(-phi);b={'hall':phi};foot=foot or {}   # foes: screen turn = -authored
    for n,f in FT.items():
        A=B[f'pile_{n}_a']['pivot'];K=B[f'pile_{n}_b']['pivot'];h=rot(A,P0,r);h=(h[0]-dx,h[1]+dy)
        g=foot.get(n,(0,0));t=(f[0]-g[0],f[1]-g[1]);l1=math.dist(A,K);l2=math.dist(K,f);d=min(max(math.dist(h,t),abs(l1-l2)+2),l1+l2-.5)
        bend=1 if wr(au(K,f)-au(A,K))>0 else -1
        U=au(h,t)-bend*math.degrees(math.acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))))
        e=(h[0]-l1*math.cos(math.radians(U)),h[1]+l1*math.sin(math.radians(U)))
        a1=wr(U-au(A,K));a2=wr(au(e,t)-au(K,f));b[f'pile_{n}_a']=round(wr(a1-phi),1);b[f'pile_{n}_b']=round(wr(a2-a1),1)
    return dict(b=b,s={'hall':(dx,dy)})
def hk(t,e,phi=0,dx=0,dy=0,foot=None,b=None,s=None):
    q=hall(phi,dx,dy,foot);q['b'].update(b or {});q['s'].update(s or {});return k(t,e,**q)
C=lambda dur,imp,*K,**o:clip(dur,imp,*K,plant=False,**o)
stamp=lambda n,up,fw,dur=1.05,imp=.54:C(dur,imp,hk(imp-.2,'out',-2,-10,4,{n:(fw*.5,up)},{'thatch':.8,'ladder':5,'lantern':8}),hk(imp-.08,'io',-2.4,-12,4,{n:(fw,up*1.12)},{'thatch':1,'ladder':3,'lantern':-4}),hk(imp,'lin',3,16,20,{n:(fw,-6)},{'thatch':-1.6,'ladder':-7,'lantern':-10}),hk(imp+.09,'out',2,12,10,{n:(fw,0)},{'thatch':.8,'ladder':5,'lantern':7}),hk(imp+.26,'io',.6,5,3,{n:(fw*.4,0)},{'ladder':-2,'lantern':-3}),fx='quake')
reach=C(1.1,.5,hk(.3,'out',-2,-14,2,None,{'folk':5},{'folk':(-14,4)}),hk(.5,'snap',5,34,26,None,{'folk':-5,'ladder':-6,'lantern':-9},{'folk':(66,-8)}),hk(.62,'io',5,34,27,None,{'folk':3,'ladder':4,'lantern':6},{'folk':(70,4)}),hk(.8,'out',-1,-10,3,None,{'folk':6,'ladder':3,'lantern':4},{'folk':(10,2)}))
o=json.load(open(OUT+f'foe_{H}.json'))
o={'base':'foe_mass_rooted','floor_rotate':False,'floor_lift':False,'dyn':{},
 'intents':{'Stamp the Pile':'stamp','Wade the Mere':'wade','Shift Weight':'shift','Pulled Inside':'reach','The Household Reaches':'reach','Open the Doors':'open'},
 'idle':clip(5.0,None,hk(0.0,'io',-.5,-3,0,None,{'thatch':.2,'folk':0,'ladder':1}),hk(.5,'io',.6,4,3,None,{'thatch':-.3,'folk':1.5,'ladder':-1.5}),fx=None,loop=True,plant=False),
 'idle_dd':clip(4.0,None,hk(0.0,'io',2.5,6,26,None,{'thatch':-.8,'ladder':-2}),hk(.5,'io',3.4,9,30,None,{'thatch':-1.2,'ladder':-4}),fx=None,loop=True,plant=False),
 'stamp':stamp(1,110,46),'strike':stamp(5,95,40,.95,.52),
 'heavy':stamp(1,150,70,1.2,.58),
 'wade':C(1.4,.36,hk(.22,'out',-1.5,-8,2,{5:(40,80),3:(30,60)}),hk(.36,'lin',2,14,10,{5:(56,-4),3:(40,-4)},{'ladder':-5}),hk(.52,'io',.5,24,2,{5:(56,0),3:(40,0),1:(50,90),7:(36,60)},{'ladder':4}),hk(.66,'lin',2.6,30,12,{5:(56,0),3:(40,0),1:(66,-4),7:(44,-4)},{'ladder':-5}),hk(.84,'io',.5,14,3,{5:(24,0),3:(18,0),1:(30,0),7:(20,0)}),fx='quake',hits=[.36,.66]),
 'reach':reach,
 'open':C(1.1,.5,hk(.34,'io',1.5,8,10),hk(.5,'out',3,16,18,None,{'folk':-3,'ladder':-12},{'folk':(40,-4)}),hk(.75,'io',2.4,13,14,None,{'folk':3,'ladder':9},{'folk':(34,2)}),fx='buff'),
 'shift':C(1.3,.4,hk(.24,'io',-2,-26,8,None,{'ladder':7,'lantern':8}),hk(.44,'io',1.2,-4,34,None,{'thatch':-.8,'ladder':-5,'lantern':-6}),hk(.75,'io',1,-3,30,None,{'thatch':-.6,'ladder':-3}),fx='ward'),
 'hex':C(1.1,.5,*[hk(.14+.11*i,'io',(-1.4 if i%2 else 1.4),0,3,None,{'ladder':(8 if i%2 else -8),'lantern':(14 if i%2 else -14),'dog':(9 if i%2 else -9),'folk':(2 if i%2 else -2)}) for i in range(6)],fx='hex',release=.5),
 'hit':C(.42,None,hk(.16,'snap',-2.2,-12,2,None,{'thatch':1.4,'ladder':7}),hk(.5,'out',-.6,-4,0,None,{'thatch':-.4,'ladder':-3}),fx=None),
 'hit_heavy':C(.8,None,hk(.13,'snap',-4,-26,6,None,{'thatch':2.4,'ladder':12,'folk':6}),hk(.42,'io',2,8,16,None,{'thatch':-1.4,'ladder':-7}),hk(.72,'out',.5,2,5),fx=None),
 'step':C(.6,None,hk(.3,'out',-1,0,-2,{5:(0,30),3:(0,26)}),hk(.6,'io',1,0,4,{1:(0,26),7:(0,24)}),fx=None),
 # the fore piles buckle, it kneels, then the rest go and it sits down in the mere; the light goes out
 'death':death(2.0,hk(.1,'snap',-3,-14,4,None,{'thatch':1.5,'ladder':8}),hk(.24,'io',5,12,34,None,{'thatch':-1.5,'ladder':-6}),hk(.42,'in',14,44,96,None,{'thatch':-3,'ladder':30,'folk':-3,'lantern':-10}),hk(.5,'io',12.5,42,92,None,{'thatch':1,'ladder':27,'folk':0,'lantern':5}),
   hk(.78,'in',8,58,236,None,{'thatch':3.4,'ladder':62,'folk':4}),hk(.86,'out',7.4,58,226,None,{'thatch':2.4,'ladder':60,'folk':3}),hk(1.0,'io',7.8,58,234,None,{'thatch':3.2,'ladder':62,'folk':4}),plant=False,hide=[[.44,1.0,['22_lantern']]])}
o['sweep']=dict(o['wade']);o['guard']=dict(o['shift'],dur=1.0);o['protect']=dict(o['guard']);o['rouse']=dict(o['open']);dump(H,o)
# ---- last_prize: a wreck. Guns, anchor, boathooks, bell and the surf under her
L='last_prize'
def sh(t,e,aft=0,fore=0,b=None,s=None,sail=None):
    return k(t,e,b={'hull_aft':aft,'hull_fore':fore,**({'sail':sail} if sail is not None else {}),**(b or {})},s=s)
o=json.load(open(OUT+f'foe_{L}.json'));br=dict(o['broadside'],plant=False)
anchor=C(1.15,.54,sh(.32,'out',-1,-2,{'anchor':34,'boat':8,'bell':8},None,3),sh(.42,'io',-1,-2,{'anchor':37,'boat':5,'bell':-4},None,2),sh(.54,'lin',1.5,3.5,{'anchor':-62,'boat':-10,'bell':-12},None,-4),sh(.64,'out',1,3,{'anchor':-70,'boat':-6,'bell':8},None,-2),sh(.84,'io',0,-.5,{'anchor':16,'boat':5,'bell':-4},None,1))
drag=C(1.25,.44,sh(.26,'out',-1,-1,{'sailor_1_arm':34,'sailor_3_arm':30,'sailor_2_arm':-12}),sh(.44,'snap',1.5,2,{'sailor_1_arm':-46,'sailor_3_arm':-44,'sailor_2_arm':10,'sailor_1':-5,'sailor_3':-7},{'sailor_3':(16,0),'sailor_1':(12,0)}),sh(.54,'io',1.5,2,{'sailor_1_arm':-42,'sailor_3_arm':-38,'sailor_1':-5,'sailor_3':-7},{'sailor_3':(16,0),'sailor_1':(12,0)}),sh(.76,'io',-1.5,-1.5,{'sailor_1_arm':14,'sailor_3_arm':18,'sailor_1':5,'sailor_3':6},{'sailor_3':(-10,0),'sailor_1':(-8,0)}))
surf=C(1.4,.56,sh(.34,'io',-3,-6,{'anchor':-9,'boat':-7,'bell':14},{'hull_fore':(0,-26),'hull_aft':(0,6)},-4),sh(.44,'io',-3.4,-6.6,{'anchor':-6,'boat':-5,'bell':10},{'hull_fore':(0,-30),'hull_aft':(0,7)},-3),sh(.56,'lin',4,8,{'anchor':16,'boat':11,'bell':-22},{'hull_fore':(8,22),'hull_aft':(4,2),'sea':(0,-8)},5),sh(.7,'out',2,3,{'anchor':-9,'boat':-6,'bell':14},{'hull_fore':(4,4),'sea':(0,0)},-3),sh(.86,'io',-1,-1.5,{'anchor':5,'bell':-6},None,1),fx='quake')
bell=C(1.4,.36,*[sh(round(.2+.11*i,3),'io',(1 if i%2 else -1),(1.2 if i%2 else -1.2),{'bell':(38 if i%2 else -38)*(1-.09*i),'anchor':(3 if i%2 else -3)}) for i in range(7)],fx='hex_all',release=.31)
crew=C(1.2,.5,sh(.3,'io',0,0,{'sailor_1_arm':12,'sailor_2_arm':6,'sailor_3_arm':12},{'sailor_1':(0,12),'sailor_2':(0,10),'sailor_3':(0,12)}),sh(.5,'out',0,0,{'sailor_1_arm':-24,'sailor_2_arm':-10,'sailor_3_arm':-28},{'sailor_1':(0,-10),'sailor_2':(0,-12),'sailor_3':(0,-10)}),sh(.74,'io',0,0,{'sailor_1_arm':-16,'sailor_2_arm':-6,'sailor_3_arm':-20},{'sailor_1':(0,-8),'sailor_2':(0,-10),'sailor_3':(0,-8)}),fx='buff')
o.update({'still_base':True,'floor_rotate':False,'intents':{'Broadside':'broadside','Drag Aboard':'drag','Aboard at Last':'heavy','The Cracked Bell':'bell','Surf Over the Rail':'surf','Crew to the Rail':'crew'},
 'broadside':br,'sweep':dict(br),'drag':drag,'strike':anchor,'heavy':dict(anchor,dur=1.35),'surf':surf,'bell':bell,'hex':dict(bell,fx='hex'),'crew':crew,'rouse':dict(crew),
 'guard':C(.9,.35,sh(.35,'io',2,-2,{'boat':6,'anchor':6},{'sailor_1':(0,16),'sailor_2':(0,14),'sailor_3':(0,16)},-3),sh(.7,'io',2,-2,{'boat':-3,'anchor':-3},{'sailor_1':(0,14),'sailor_2':(0,12),'sailor_3':(0,14)},-2),fx='ward'),
 'hit':C(.45,None,sh(.16,'snap',-1.6,-2.4,{'anchor':9,'boat':6,'bell':12},None,3),sh(.5,'out',.5,.8,{'anchor':-5,'boat':-3,'bell':-8},None,-1),fx=None),
 'hit_heavy':C(.9,None,sh(.12,'snap',-3,-4.5,{'anchor':18,'boat':12,'bell':24,'sailor_1':4,'sailor_3':5},None,6),sh(.4,'io',1.6,2.2,{'anchor':-12,'boat':-7,'bell':-16},None,-3),sh(.7,'io',-.6,-.8,{'anchor':6,'boat':3,'bell':8},None,1),fx=None),
 # her back is broken already: the two halves fall apart and go under
 'death':death(2.2,sh(.1,'snap',-2,-3,{'anchor':12,'bell':22,'boat':9}),sh(.3,'io',4,-4,{'anchor':-14,'bell':-26,'boat':-8,'sailor_2':6},{'hull_aft':(-6,14),'hull_fore':(6,18)},5),
   sh(.6,'in',6,-5,{'anchor':8,'bell':16,'boat':12,'sailor_1':14,'sailor_2':18,'sailor_3':-10,'sailor_1_arm':20,'sailor_3_arm':24,'gun_3':14,'gun_2':10},{'hull_aft':(-10,44),'hull_fore':(8,46),'sail':(0,30),'boat':(0,60),'sea':(0,-6)},16),
   sh(.7,'out',5,-4,{'anchor':4,'bell':-10,'boat':20,'sailor_1':20,'sailor_2':26,'sailor_3':-14,'sailor_1_arm':30,'sailor_3_arm':36,'gun_3':18,'gun_2':14},{'hull_aft':(-10,40),'hull_fore':(8,42),'sail':(0,56),'boat':(0,110),'sea':(0,0)},22),
   sh(1.0,'io',6,-5,{'anchor':6,'bell':8,'boat':22,'sailor_1':24,'sailor_2':32,'sailor_3':-18,'sailor_1_arm':36,'sailor_3_arm':44,'gun_3':20,'gun_2':16},{'hull_aft':(-10,50),'hull_fore':(8,52),'sail':(0,64),'boat':(0,124)},24),plant=False,hide=[[.5,1.0,['23_lantern']]])})
o['protect']=dict(o['guard']);dump(L,o)
# ---- dead_cart
D='dead_cart';o=json.load(open(OUT+f'foe_{D}.json'))
def dc(t,e,heap=0,arms=None,horse=0,carter=0,b=None,s=None):
    q={'heap':heap,'neck':horse,'head':-horse*.5,'carter_torso':carter};
    if arms is not None:q.update({'arm_1':arms[0],'arm_2':arms[1],'arm_3':arms[2]})
    q.update(b or {});return k(t,e,b=q,s=s)
ARMZ=[[.2,.84,{'31_arm_1':35.1,'33_arm_2':35.2,'32_arm_3':35.3}]]
hook=lambda d:C(d,.56,*o['hook']['keys'])
UP={'upperarm_cn':-62,'forearm_cn':-10,'hand_cn':60}
o.update({'still_base':True,'intents':{"Carter's Hook":'hook','The Heap Reaches':'reach','It No Longer Waits':'reach','The Heap Spills':'spill',"The Carter's Rattle":'rattle','Raise from the Heap':'raise'},
 'reach':C(1.2,.52,dc(.3,'out',-1.5,(26,30,24),6),dc(.52,'snap',2.5,(-92,-84,-104),-8,3,None,{'arm_1':(20,-6),'arm_2':(24,-6),'arm_3':(30,-4)}),dc(.62,'io',2.5,(-76,-98,-88),-8,3,None,{'arm_1':(20,-6),'arm_2':(24,-6),'arm_3':(30,-4)}),dc(.82,'io',-1,(12,8,14),4),z=ARMZ),
 'spill':clip(1.3,.5,dc(.24,'io',-3,(18,16,14),7,-4,{'wheel_n':-6,'wheel_f':-6},{'cart':(-14,-2)}),dc(.36,'io',2,(-24,-20,-26),-4,2,{'wheel_n':-2,'wheel_f':-2},{'cart':(-6,0)}),dc(.5,'snap',7,(-64,-58,-70),-12,6,{'wheel_n':20,'wheel_f':20,'cart':1.5},{'cart':(46,0),'heap':(26,6)}),dc(.62,'out',5,(-20,-34,-16),-9,4,{'wheel_n':20,'wheel_f':20,'cart':-.6},{'cart':(46,0),'heap':(22,8)}),dc(.82,'io',-1,(10,6,8),3,0,{'wheel_n':8,'wheel_f':8},{'cart':(18,0)}),fx='quake',plant=True,z=ARMZ),
 'rattle':C(1.3,.4,*[dc(round(.2+.09*i,3),'io',(1.4 if i%2 else -1.4),((10,-8,9) if i%2 else (-9,8,-10)),(-5 if i%2 else 4),(-4 if i%2 else 2),{**UP,'hand_cn':60+(9 if i%2 else -9),'carter_head':-6},{'cart':(0,-4 if i%2 else 0)}) for i in range(7)],fx='hex_all',release=.38),
 'raise':C(1.3,.52,dc(.3,'io',-1,(8,8,8),4,2,None,{'heap':(0,8)}),dc(.52,'out',1.5,(-120,-112,-128),-6,-6,{**UP,'carter_head':-8},{'heap':(0,-10)}),dc(.76,'io',1,(-112,-120,-118),-5,-6,{**UP,'carter_head':-8},{'heap':(0,-6)}),fx='buff',z=ARMZ),
 'strike':hook(1.0),'guard':C(.9,.35,dc(.35,'io',-1.4,(6,6,6),9,14,{'carter_head':12}),dc(.7,'io',-1.2,(3,3,3),8,13,{'carter_head':11}),fx='ward'),
 'hit':C(.42,None,dc(.16,'snap',-2,(14,12,15),7,-8,{'carter_head':-9}),dc(.5,'out',-.5,(-5,-4,-5),2,-2),fx=None),
 'hit_heavy':C(.8,None,dc(.12,'snap',-4,(26,22,28),13,-15,{'carter_head':-14},{'cart':(-4,-4)}),dc(.42,'io',2,(-14,-12,-15),-6,9,{'carter_head':8}),dc(.7,'io',-.6,(5,4,5),2,1),fx=None)})
o['heavy']=dict(o['reach'],dur=1.3);o['sweep']=dict(o['spill']);o['hex']=dict(o['rattle'],fx='hex');o['rouse']=dict(o['raise']);o['protect']=dict(o['guard']);o.pop('heap',None);dump(D,o)
