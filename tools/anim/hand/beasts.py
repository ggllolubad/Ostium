"""Deaths of Plague Wolf, Hearth Cat, Lapdog, Kettle Crab, Brood Mother."""
from dsl import *
C=lambda dur,imp,*K,**o:clip(dur,imp,*K,**{'plant':False,'free':True,**o})
beast=json.load(open(OUT+'foe_beast.json'))
# ---- plague_wolf: a real howl
dw=json.loads(json.dumps(beast['death']))
for q,l in zip(dw['keys'],(0,0,5,-1.5,-2,-3)):q['lean']=l
dump('plague_wolf',{'base':'foe_beast','belly':92,'death':dw,'intents':{'Howl':'hex','Pack Hunt':'heavy','Plague Bite':'strike'},
 'hex':clip(1.5,.45,k(.2,'io',off=(-6,0),b={'neck':9,'head':12,'jaw':-14}),k(.42,'out',off=(-8,0),b={'spine_3':-5,'neck':-30,'head':-22,'jaw':12},g={'tail':12}),k(.72,'io',off=(-8,0),b={'spine_3':-6,'neck':-33,'head':-25,'jaw':15},g={'tail':14}),fx='hex_all',release=.42)})
# ---- hearth_cat
cat=lambda w,**o:turn('hearth_cat',[('leg_fn_1','leg_fn_2'),('leg_fn_2','leg_fn_3'),('leg_fn_3',(84,470))],w)
dc=json.loads(json.dumps(beast['death']))
for q,l in zip(dc['keys'],(0,0,5,-1,-1.5,-2)):q['lean']=l
dump('hearth_cat',{'base':'foe_beast','belly':49,'death':dc,'intents':{'Spitting Leap':'heavy','Discharging Scratch':'strike','Arch the Back':'guard'},
 'strike':clip(.8,.45,k(.26,'out',off=(-8,0),g={'head':-5,'jaw':8,'tail':10},b=cat([40,-35,10])),k(.36,'io',off=(-9,0),g={'head':-6,'jaw':10,'tail':12},b=cat([34,-46,0])),k(.45,'lin',off=(12,0),lean=1.5,g={'head':6,'jaw':22,'tail':-8},b=cat([18,14,50])),k(.56,'out',off=(12,0),lean=1.5,g={'head':7,'jaw':18,'tail':-9},b=cat([48,50,80])),k(.8,'io',off=(3,0),g={'jaw':4},b=cat([88,66,60])),lift=['leg_fn_1']),
 'guard':clip(1.0,.35,k(.32,'snap',off=(-12,0),sq=1.07,g={'head':5,'jaw':24,'tail':-7},b={'spine_2':5}),k(.75,'io',off=(-11,0),sq=1.08,g={'head':4,'jaw':28,'tail':-9},b={'spine_2':5}),fx='ward'),
 'heavy':json.load(open(OUT+'foe_hearth_cat.json'))['heavy']})   # made in fleet_rime.py
# ---- lapdog: short legs, short bites
ld={'base':'foe_beast','dyn':{'lead':'cloth'},
 'intents':{'Ankle Bite':'strike','Barking Fit':'hex','Her Dog':'guard'},
 'strike':clip(.7,.5,k(.34,'out',off=(-7,0),sq=.96,g={'head':-9,'jaw':20,'tail':8}),k(.5,'snap',off=(13,0),sq=1.02,b={'neck':14,'head':8,'jaw':26},g={'tail':-10}),k(.6,'snap',off=(12,0),b={'neck':15,'head':9,'jaw':-6}),k(.7,'io',off=(8,0),b={'neck':10,'head':-6,'jaw':-5}),k(.8,'io',off=(5,0),b={'neck':9,'head':8,'jaw':-5})),
 'heavy':C(.95,.6,k(.38,'out',off=(-10,3),sq=.92,g={'head':-10,'jaw':18,'fore':8,'hind':10}),k(.52,'lin',off=(16,-16),sq=1.03,lean=-3,g={'head':-4,'jaw':34,'fore':34,'hind':-30}),k(.6,'lin',off=(26,0),lean=2,b={'neck':14,'head':8,'jaw':30},g={'fore':12,'hind':-12}),k(.7,'out',off=(24,0),sq=.96,b={'neck':14,'head':8,'jaw':-6},g={'fore':0,'hind':0})),
 'hex':clip(1.2,.24,*[q for i in range(3) for q in (k(round(.16+.24*i,2),'out',off=(-3,0),sq=.97,b={'neck':5,'head':5,'jaw':-6}),k(round(.24+.24*i,2),'snap',off=(4,-4 if i%2 else -6),sq=1.03,b={'neck':-9,'head':-9,'jaw':30},g={'tail':(-14 if i%2 else 14)}))],fx='hex',release=.24,plant=False),
 'guard':clip(.8,.35,k(.33,'io',off=(-6,0),sq=.95,b={'neck':6,'head':-5,'jaw':14},g={'tail':-6}),k(.7,'io',off=(-5,0),sq=.96,b={'neck':5,'head':-5,'jaw':12}),fx='ward'),
 # over on her chest, legs gone from under her, head down last
 'death':death(1.4,k(.12,'snap',off=(-6,0),g={'head':-12,'jaw':20,'tail':10}),k(.42,'in',lean=5,sq=.93,b={'neck':6,'head':4,'jaw':8},g={'fore':38,'hind':-14}),k(.66,'in',lean=1,sq=.84,b={'neck':2,'head':-3,'jaw':14},g={'fore':62,'hind':-46}),k(.74,'out',lean=1,sq=.86,b={'neck':5,'head':-1,'jaw':10},g={'fore':60,'hind':-44}),k(1.0,'in',lean=0,sq=.83,b={'neck':26,'head':12,'jaw':6,'tail':28,'ear_n':16},g={'fore':64,'hind':-48}),plant=False,free=True)}
ld['sweep']=ld['strike'];ld['rouse']=dict(ld['hex'],fx='buff');ld['protect']=ld['guard']
dump('lapdog',ld)
# ---- kettle_crab: the legs let go
K='kettle_crab';o=json.load(open(OUT+f'foe_{K}.json'));B=rig(K)['bones']
def leg(n,w):
    s=f'leg_{n}';tip=B[s+'_4']['pivot'];return turn(K,[(s+'_1',s+'_2'),(s+'_2',s+'_3'),(s+'_3',s+'_4'),(s+'_4',(tip[0]+(12 if n[0]=='n' else -12),tip[1]+25))],w)
def limp(q):
    d={}
    for n,(r,l) in {'4':(166,14),'3':(168,12),'2':(172,9),'1':(174,8)}.items():
        for side in 'nf':
            c=[f'leg_{side}{n}_{i}' for i in(1,2,3,4)]
            w=[r,r-12,r-26,r+4] if side=='n' else [l,l+12,l+26,l-4]
            full=leg(side+n,w)
            for x,y in full.items():d[x]=round(y*q,1)
    return d
dn=lambda q:{**turn(K,[('claw_f_1','claw_f_2'),('claw_f_2','claw_f_3'),('claw_f_3',(60,290))],q)}
o['death']=death(1.4,k(.12,'snap',off=(-6,-3),b={'eyes':-6,**dn([-40,-62,-86])}),k(.4,'in',sq=.96,b={**limp(.55),'eyes':4,**dn([-28,-40,-50])}),k(.66,'in',sq=.93,s={'body':(0,6)},b={**limp(1.06),'eyes':9,**dn([4,8,14])}),k(.76,'out',sq=.94,s={'body':(0,5)},b={**limp(.98),'eyes':8,**dn([0,2,6])}),k(1.0,'io',sq=.93,s={'body':(0,6)},b={**limp(1.0),'eyes':10,**dn([6,12,16])}),plant=False,free=True,hide=[[.62,1.0,['43_steam_1','44_steam_2']],[.8,1.0,['28_steam_3']]])
o['heavy']=C(1.0,.6,k(.36,'out',off=(-14,0),sq=.95,b=dn([-48,-76,-112])),k(.5,'io',off=(-15,0),sq=.95,b=dn([-50,-80,-118])),k(.6,'lin',off=(26,0),lean=2,sq=1.02,b={**dn([-14,-6,10]),'claw_n_1':-6}),k(.72,'out',off=(24,0),lean=1.5,b={**dn([-10,0,18]),'claw_n_1':-4}),k(.86,'io',off=(10,0),b=dn([-30,-40,-50])))
o['floor_free']=['claw_f_1','claw_f_2','claw_f_3'];dump(K,o)
# ---- brood_mother: the great abdomen lies where it is, she goes down before it and the legs draw in
M='brood_mother'
lg={'leg_n1':(4,822),'leg_n2':(78,827),'leg_n3':(391,829),'leg_n4':(511,825),'leg_f1':(30,810),'leg_f2':(114,814),'leg_f3':(345,816),'leg_f4':(467,815)}
def legs(w):return {a:turn(M,[(a,lg[a])],[w[a]])[a] for a in w}
fang=lambda a,p=0:{'chelicera_n':a,'chelicera_f':a*.9,'palp_n':p,'palp_f':-p}
dump(M,{'base':'foe_beast','belly':70,'floor_free':list(lg)+['abdomen','eggs','brood'],'intents':{'Brood Bite':'strike','Web the Rear':'hex','Hatch':'rouse'},
 'strike':C(.85,.5,k(.32,'out',s={'body':(-12,-16),'abdomen':(8,18)},b={**fang(-46,-12),'leg_n1':-20,'leg_f1':-24}),k(.42,'io',s={'body':(-13,-18),'abdomen':(8,20)},b={**fang(-52,-14),'leg_n1':-23,'leg_f1':-27}),k(.5,'lin',s={'body':(34,8),'abdomen':(-20,-8)},b={**fang(16,8),'leg_n1':-6,'leg_f1':-8,'leg_n4':8,'leg_f4':8}),k(.62,'out',s={'body':(33,10),'abdomen':(-20,-10)},b={**fang(24,4),'leg_n1':-4,'leg_f1':-5,'leg_n4':8,'leg_f4':8}),k(.82,'io',s={'body':(10,2),'abdomen':(-6,-2)},b=fang(4))),
 'heavy':C(1.1,.58,k(.34,'out',s={'body':(-20,-34),'abdomen':(12,38)},b={**fang(-58,-16),'leg_n1':-42,'leg_f1':-48,'leg_n2':-20,'leg_f2':-26}),k(.48,'io',s={'body':(-22,-37),'abdomen':(13,41)},b={**fang(-62,-18),'leg_n1':-47,'leg_f1':-53,'leg_n2':-22,'leg_f2':-28}),k(.58,'lin',s={'body':(44,16),'abdomen':(-26,-16)},b={**fang(22,8),'leg_n1':2,'leg_f1':0,'leg_n4':10,'leg_f4':10}),k(.7,'out',s={'body':(42,18),'abdomen':(-26,-18)},b={**fang(30,4),'leg_n1':4,'leg_f1':2,'leg_n4':10,'leg_f4':10}),k(.86,'io',s={'body':(14,4),'abdomen':(-8,-4)},b=fang(6))),
 'hex':C(1.1,.5,k(.3,'io',s={'body':(6,6),'abdomen':(-2,-6)},b={'leg_n1':-14,'leg_f1':-18,**fang(-14)}),k(.5,'snap',s={'body':(-4,-10),'abdomen':(6,8)},b={'leg_n1':-44,'leg_f1':-38,'abdomen':-3,**fang(-30,-10)}),k(.74,'io',s={'body':(-2,-6),'abdomen':(4,5)},b={'leg_n1':-32,'leg_f1':-44,'abdomen':-2,**fang(-24,-8)}),fx='hex',release=.5),
 'rouse':C(1.2,.5,*[k(round(.14+.1*i,2),'io',b={'brood':(1.6 if i%2 else -1.6),'eggs':(5 if i%2 else -5),**fang(-18 if i%2 else 4,-8 if i%2 else 6)},s={'brood':(0,-7 if i%2 else 2)}) for i in range(8)],fx='buff'),
 'guard':C(.8,.35,k(.33,'snap',s={'body':(-10,14),'abdomen':(6,-14)},b={'leg_n1':-26,'leg_f1':-22,'leg_n2':-10,'leg_f2':-12,**fang(-20)}),k(.7,'io',s={'body':(-9,13),'abdomen':(6,-13)},b={'leg_n1':-24,'leg_f1':-20,'leg_n2':-9,'leg_f2':-11,**fang(-18)}),fx='ward'),
 'hit':C(.42,None,k(.15,'snap',s={'body':(-12,2),'abdomen':(7,-2)},b=fang(-24,-10)),k(.5,'out',s={'body':(-4,0),'abdomen':(2,0)},b=fang(-6)),fx=None),
 'hit_heavy':C(.8,None,k(.12,'snap',s={'body':(-24,8),'abdomen':(14,-8)},b={**fang(-44,-18),'leg_n1':-16,'leg_f1':-12}),k(.42,'io',s={'body':(-6,22),'abdomen':(4,-22)},b=fang(10,6)),k(.72,'out',s={'body':(-2,6),'abdomen':(1,-6)}),fx=None),
 'death':death(1.6,k(.1,'snap',s={'body':(-14,-10),'abdomen':(8,12)},b={**fang(-50,-20),'leg_n1':-24,'leg_f1':-30}),
   k(.36,'in',drop=1.0,s={'abdomen':(0,-70)},b={**fang(6,10),'brood':2}),k(.44,'out',drop=.92,s={'abdomen':(0,-64)},b={**fang(-6,4),'brood':-1.5}),
   k(.52,'io',drop=1.0,s={'abdomen':(0,-70),'brood':(0,8)},b=fang(4,6)),
   k(1.0,'io',drop=1.0,s={'abdomen':(0,-66),'brood':(0,20)},b={**fang(26,24),'abdomen':-1.5,**legs({'leg_n1':-16,'leg_f1':-24,'leg_n2':-34,'leg_f2':-46,'leg_n3':-138,'leg_f3':-126,'leg_n4':-158,'leg_f4':-150})}),plant=False)})
