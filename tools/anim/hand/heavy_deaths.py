"""Deaths of the heavy ones and of the crews."""
from dsl import *
import copy,os
def load(k,base='foe_beast'):
    p=OUT+f'foe_{k}.json';return json.load(open(p)) if os.path.exists(p) else {'base':base}
def P(*K,dur=1.6,**o):return death(dur,*K,**o)
def crewed(c,n):
    "a rig of n figures: the player adds a clip's shifts once for the whole and once a figure, so they are written that much smaller; whatever moved is held to the end"
    last={}
    for q in c['keys']:
        for a in q.get('s',{}): q['s'][a]=[round(v/(n+1),2) for v in q['s'][a]]
        for ch in('b','s'):
            for a,v in q.get(ch,{}).items(): last.setdefault(ch,{})[a]=(q['t'],v)
    end=c['keys'][-1]
    for ch,D in last.items():
        for a,(t,v) in D.items():
            if t<1: end.setdefault(ch,{})[a]=v
    return c
# ---- walrus_brute: the great front comes down, chin to the ice, flippers slide out from under it
w=load('walrus_brute','foe_coil')
def wal(q,j=0):return dict(b={'body':5*q,'chest':12*q,'neck':27*q,'head':(20+j)*q,'flipper_fn':-30*q,'flipper_ff':-40*q,'flipper_fn_2':4*q,'tail':-8*q},s={'flipper_ff':(6*q,-22*q),'flipper_fn':(6*q,-16*q),'body':(0,10*q)})
w['death']=P(k(.13,'snap',off=-8,b={'chest':-4,'neck':-5,'head':-12}),k(.3,'io',b={'chest':6,'neck':2,'head':4,'flipper_fn':-6,'flipper_ff':-6}),
  k(.62,'in',sq=.96,**wal(1)),k(.69,'out',sq=.98,**wal(.93)),k(.77,'in',sq=.96,**wal(1)),k(1.0,'io',sq=.95,**wal(1.02,5)),plant=False)
dump('walrus_brute',w)
# ---- ice_edge_orca: fin and flukes fall slack
o=load('ice_edge_orca')
o['death']=P(k(.13,'snap',off=-8,b={'head':-9,'tail':10,'fin':-3},g={'jaw':12}),k(.24,'io',b={'tail':-16,'head':3},g={'jaw':2}),k(.36,'io',b={'tail':6,'head':-5},g={'jaw':10}),
  k(.66,'in',sq=.93,b={'head':9,'tail':-7,'fin':-34,'flipper_n':-16,'flipper_f':-14},g={'jaw':16},s={'fin':(-16,26)}),k(.74,'out',sq=.945,b={'head':7,'tail':-4,'fin':-30},g={'jaw':11}),
  k(1.0,'io',sq=.92,b={'head':10,'tail':-8,'fin':-46,'flipper_n':-18,'flipper_f':-16},g={'jaw':15},s={'fin':(-22,34)}),plant=False)
dump('ice_edge_orca',o)
# ---- college_tortoise: draws in its head for good, the shell settles on the floor
c=load('college_tortoise');c['belly']=34
c['death']=P(k(.12,'snap',off=-8,g={'head':-9,'jaw':14,'tail':10}),k(.36,'io',drop=.3,b={'neck':2,'head':4},s={'neck':(4,0)}),
  k(.6,'in',drop=1,b={'neck':8,'head':-2},s={'neck':(-46,4)},g={'tail_fall':.6}),k(.68,'out',drop=.92,b={'neck':8,'head':-2},s={'neck':(-50,4)},g={'tail_fall':.7}),
  k(1.0,'in',drop=1,b={'neck':8,'head':4},s={'neck':(-56,6)},g={'tail_fall':1}),z=[[.42,1,{'12_head':6.4}]])
dump('college_tortoise',c)
# ---- the_shrouds: the web lets go of its dead, one after another
S=load('the_shrouds');B=rig('the_shrouds')['bones']
fall={'m4':(.16,92,1012),'m2':(.24,-84,1016),'m1':(.3,-96,1000),'m3':(.38,74,1020),'m7':(.46,-82,990),'m5':(.54,86,1000)}
tr={}
K=[k(.1,'snap',b={'web':-1.2}),k(.18,'io',b={'web':.8}),k(.3,'io',b={'web':-.6}),k(.45,'io',b={'web':.3})]
for m,(t,a,y) in fall.items():
    dy=y-B[f'{m}_pelvis']['pivot'][1];d=.12+.1*(dy/700)**.5;dx={'m2':90,'m7':-14}.get(m,0)
    L={f'{m}_upperarm_n':-20 if a>0 else 30,f'{m}_upperarm_f':14 if a>0 else -24,f'{m}_head':12 if a>0 else -14}
    K+= [k(t,'io',b={f'{m}_pelvis':0},s={f'{m}_pelvis':(0,0)}),k(t+d,'in',b={f'{m}_pelvis':a*.86,**L},s={f'{m}_pelvis':(dx*.8,dy)}),
         k(t+d+.05,'out',b={f'{m}_pelvis':a*.94},s={f'{m}_pelvis':(dx*.9,dy-16)}),k(t+d+.1,'in',b={f'{m}_pelvis':a},s={f'{m}_pelvis':(dx,dy)})]
K+=[k(.6,'io',b={'m6_head':4,'yard':0,'m6_torso':0}),k(.8,'in',b={'yard':5,'m6_head':26,'m6_torso':12}),k(.86,'out',b={'yard':3.6}),k(1.0,'io',b={'yard':4.6,'m6_head':30,'m6_torso':16})]
S['death']=crewed(P(*sorted(K,key=lambda q:q['t']),dur=2.6,plant=False,free=True),7);dump('the_shrouds',S)
# ---- the_broadside: the guns' crews drop where they stand, the ports fall shut, the man on the ladder lets go
D=load('the_broadside')
g=lambda q,f=1:{x:v*q for i in(1,2,3,4) for x,v in{f'g{i}_torso':(30,38,34,26)[i-1],f'g{i}_head':26,f'g{i}_upperarm_n':(40,34,46,60)[i-1],f'g{i}_upperarm_f':(36,30,40,56)[i-1]}.items()}
D['death']=crewed(P(k(.1,'snap',b={'hull':-.8}),k(.2,'io',b={'hull':.6,**g(-.15)}),k(.24,'io',b={'b_pelvis':0},s={'b_pelvis':(0,0)}),
  k(.44,'in',b={'b_pelvis':-80,'b_head':-20,'b_upperarm_n':40,'b_upperarm_f':-30,**g(.8)},s={'b_pelvis':(26,380)}),k(.49,'out',b={'b_pelvis':-86},s={'b_pelvis':(26,362)}),k(.55,'in',b={'b_pelvis':-92,**g(1)},s={'b_pelvis':(26,384)}),
  k(.62,'io',b={'anchor':0,'net':0,'gun_1':0,'gun_2':0,'gun_3':0,'gun_4':0,'gun_5':0}),
  k(.76,'in',b={'hull':1.6,'anchor':-9,'net':-5,'gun_1':13,'gun_2':10,'gun_3':12,'gun_4':12,'gun_5':10,**g(1.05)}),k(.84,'out',b={'hull':1.2,'anchor':5,'net':2,'gun_1':10,'gun_2':7}),
  k(1.0,'io',b={'hull':1.5,'anchor':-2,'net':-2,'gun_1':12,'gun_2':9,'gun_3':11,'gun_4':11,'gun_5':9,**g(1.1)}),dur=2.4,plant=False,free=True),5)
dump('the_broadside',D)
# ---- capstan_gang: they hang on the bars, then slide off them
G=load('capstan_gang')
def gang(q):
    b={};s={}
    for m,f,(dx,dy) in(('g1',-1,(10,92)),('g3',-1,(10,96)),('g2',1,(-14,86)),('g4',1,(-12,74))):
        b.update({f'{m}_torso':f*26*q,f'{m}_head':f*24*q});s[f'{m}_pelvis']=(dx*q,dy*q)
    b.update(fd_torso=30*q,fd_head=26*q);s['fd_pelvis']=(6*q,4*q);return dict(b=b,s=s)
def t(q,**x):
    d=gang(q);d['b'].update(x);return d
G['death']=crewed(P(k(.12,'snap',**t(-.12,drum=0)),k(.4,'io',**t(.3)),k(.68,'in',**t(1)),k(.74,'out',**t(.94)),k(1.0,'io',**t(1.05)),dur=1.8,plant=True),5);dump('capstan_gang',G)
# ---- owner: hangs dead from his own cage: the beam gives, he swings, the lamp goes over
O=load('owner')
O['death']=P(k(.12,'snap',torso=-4,head=-14,w=[96,84,R]),k(.26,'in',b={'torso':3,'head':10},s={'hips':(0,30)}),k(.31,'out',s={'hips':(0,20)}),k(.36,'in',s={'hips':(0,30)}),
  k(.46,'io',b={'torso':-7,'head':-8}),k(.62,'io',b={'torso':5,'head':16}),k(.78,'io',b={'torso':-3,'head':18}),k(1.0,'io',b={'torso':1.5,'head':30},s={'hips':(0,32)}),dur=2.0,plant=False)
for q in O['death']['keys']: q.pop('aim',None)
dump('owner',O)
# ---- salamander: lies down along his slab, tail still
s=load('salamander');s['belly']=14
s['death']=P(k(.12,'snap',off=-6,g={'head':-13,'jaw':14}),k(.36,'io',drop=.4,b={'tail_1':-3,'tail_2':4},g={'head':2,'jaw':5}),k(.6,'in',drop=1,b={'tail_1':0,'tail_2':0},g={'head':10,'jaw':10}),
  k(.67,'out',drop=.85,g={'head':7,'jaw':7}),k(1.0,'in',drop=1,b={'tail_1':1},g={'head':20,'jaw':12}));dump('salamander',s)
# ---- dray_horse: comes down from his rear onto his knees and over; the broken shaft hangs from its ring
h=load('dray_horse');h['dyn']={'shaft':'plumb'}
def hd(q,**x):
    b={'spine_1':34*q,'spine_2':10*q,'neck':26*q,'head':16*q,'leg_fn_1':-30*q,'leg_fn_2':44*q,'leg_ff_1':-26*q,'leg_ff_2':50*q,'tail':-26*q};b.update(x);return b
h['death']=P(k(.12,'snap',off=-10,b={'neck':-8,'head':-12},g={'jaw':12}),k(.3,'io',b=hd(.12),s={'spine_1':(0,10)},g={'jaw':4}),
  k(.58,'in',b=hd(1),s={'spine_1':(-40,112)},g={'jaw':16}),k(.65,'out',b=hd(.94),s={'spine_1':(-40,100)},g={'jaw':10}),k(1.0,'io',b=hd(1.05,head=30),s={'spine_1':(-42,118)},g={'jaw':16}))
dump('dray_horse',h)
# ---- void_mammoth: trample = he rears his front and stamps; dies on his knees, then his belly
m=load('void_mammoth');m['belly']=150;m['floor_free']=['spine_1','spine_2','neck','head','trunk_1','trunk_2','trunk_3','tusk_n','tusk_f','ear']
def tramp(d,i,big):
    up={'spine_1':-9*big,'neck':4*big,'leg_fn_1':-22*big,'leg_fn_2':40*big,'leg_fn_3':-14*big,'leg_ff_1':-14*big,'leg_ff_2':30*big,'leg_ff_3':-10*big,'trunk_1':-30*big,'trunk_2':-24*big}
    dn={'spine_1':3*big,'neck':4*big,'leg_fn_1':0,'leg_fn_2':0,'leg_fn_3':0,'leg_ff_1':0,'leg_ff_2':0,'leg_ff_3':0,'trunk_1':10*big,'trunk_2':8*big}
    return clip(d,i,k(.34,'out',off=-14,b=up),k(i-.1,'io',off=-14,b={a:v*1.06 for a,v in up.items()}),k(i,'lin',off=26,sq=.98,b=dn),k(i+.1,'out',off=26,b=dict(dn,spine_1=0)),k(i+.24,'io',off=18,b={a:v*.4 for a,v in dn.items()}),lift=['leg_fn_1','leg_ff_1'])
m['heavy']=tramp(1.15,.58,1);m['intents']={'Trample':'heavy','Tusk':'strike','Trunk Swing':'sweep','Trumpet of the Void':'hex'}
m['death']=P(k(.1,'snap',off=-10,b={'neck':-6,'trunk_1':-20},g={'jaw':8}),k(.3,'io',drop=.22,lean=2,b={'neck':2,'head':-6,'trunk_1':-14,'trunk_2':-12}),
  k(.58,'in',drop=1,b={'spine_1':4,'neck':0,'head':-22,'trunk_1':-12,'trunk_2':-16,'trunk_3':10,'tail':4}),k(.65,'out',drop=.93,b={'spine_1':3.4,'neck':0,'head':-20,'trunk_1':-10,'trunk_2':-14}),
  k(.74,'in',drop=1,b={'neck':0,'head':-22}),k(1.0,'io',drop=1.02,b={'spine_1':4.4,'neck':1,'head':-22,'trunk_1':-12,'trunk_2':-16,'trunk_3':14,'tail':6}),dur=2.0);dump('void_mammoth',m)
# ---- gear_spider: strikes with the needle leg he holds up; runs down when he dies
q=load('gear_spider')
A=lambda u,l:turn('gear_spider',[('leg_n1_1','leg_n1_2'),('leg_n1_2',(25,365))],[u,l])
def needle(d,i,big,fx='melee'):
    return clip(d,i,k(.32,'out',off=-6*big,b={'body':-4*big,**A(-88,-34)}),k(i-.1,'io',off=-6*big,b={'body':-4.6*big,**A(-94,-40)}),k(i,'lin',off=16*big,b={'body':4*big,**A(-22,34)}),k(i+.12,'out',off=16*big,b={'body':4.4*big,**A(-16,44)}),k(i+.26,'io',off=11*big,b={'body':2*big,**A(-34,30)}),fx=fx,lift=['leg_n1_1'],release=i)
q.update(strike=needle(.8,.5,1),heavy=needle(1.05,.58,1.4),sweep=needle(1.0,.56,1.2),hex=needle(1.0,.52,.8,'hex'))
tips={'n1':(25,365),'n2':(127,475),'n3':(250,474),'n4':(330,472),'f1':(30,468),'f2':(65,470),'f3':(195,470),'f4':(285,468)}
end={'n1':(16,6),'n2':(24,8),'n3':(154,172),'n4':(160,176),'f1':(12,16),'f2':(20,12),'f3':(146,166),'f4':(152,170)}
def down(f):
    b={}
    for l,(u,v) in end.items():
        full=turn('gear_spider',[(f'leg_{l}_1',f'leg_{l}_2'),(f'leg_{l}_2',tips[l])],[u,v])
        b.update({x:round(y*f,1) for x,y in full.items()})
    return b
q['death']=P(k(.1,'snap',off=-8,b={'body':-4}),k(.18,'io',b={'body':2,'leg_f3_1':8,'leg_n2_1':-8}),k(.26,'io',b={'body':-2,'leg_f3_1':-6,'leg_n2_1':8}),k(.36,'io',s={'body':(0,-4)},b={'body':0,**down(.12)}),
  k(.62,'in',s={'body':(0,2)},b={'body':0,'head':10,**down(1)}),k(.69,'out',s={'body':(0,-4)},b={'body':2,**down(.93)}),k(1.0,'io',s={'body':(0,2)},b={'body':0,'head':14,'mandibles':10,**down(1)}),dur=1.8,plant=False,free=True);dump('gear_spider',q)
