#!/usr/bin/env python3
"""The Icebound Fleet, the Sundered Rime and some of the Barrow, Spire and Foundry: fleet_rime.py [key ...] (all when none is named)."""
# what was made better afterwards, in heavy_deaths.py and by hand: left as it is in the file
LATER={"capstan_gang":["death"],"college_tortoise":["belly","death"],"ice_edge_orca":["death","guard","protect"],"walrus_brute":["death","guard","protect"],"the_broadside":["death"],"the_shrouds":["death"]}
import json,sys,os
from dsl import late
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','data','motions',''); J=lambda k:json.load(open(R+f'foe_{k}.json')); OUT={}
def K(t,e,pel=None,off=0,lean=0,sq=None,b=None,w=None,o=None,g=None,**x):
    k={'t':t,'e':e}
    if pel:k['pel']=list(pel)
    if off:k['off']=list(off) if isinstance(off,(tuple,list)) else [off,0]
    if lean:k['lean']=lean
    if sq:k['sq']=sq
    if b:k['b']=b
    a={}
    if w:a['w']=list(w)
    if o:a['o']=list(o)
    if a:k['aim']=a
    if g:k['g']=g
    k.update(x);return k
def C(dur,imp,fx,*ks,**x):
    d={'dur':dur,'fx':fx,'still':.9,'plant':True,**x}
    if imp:d['impact']=imp
    d['keys']=list(ks);return d
def th(t,h=0):return {'torso':t,'head':h}
def man(s,w,O=None,k=1.0,death=None,bend=1.0,go=1.0):
    """a man who keeps the other arm as drawn: w {clip:[aims]}; s size against a 492 sheet"""
    p=lambda x,y:[round(x*s*k),round(y*s*k)];B=lambda t,h=0:th(round(t*bend,1),h);D={}
    q=lambda c,i:(w[c][i] if c in w else None)
    D['strike']=C(.7,.47,'melee',K(.32,'out',p(-7,5),-6,-2,b=B(-6,3),w=q('strike',0)),K(.47,'lin',p(12,10),26,4,b=B(9,-3),w=q('strike',1)),K(.72,'out',p(9,9),20,3,b=B(7,-2),w=q('strike',2)))
    D['heavy']=C(1.0,.6,'melee',K(.32,'out',p(-9,4),-8,-4,b=B(-10,-2),w=q('heavy',0)),K(.47,'io',p(-10,4),-8,-4,b=B(-11,-2),w=q('heavy',0)),K(.6,'lin',p(15,16),36,6,b=B(15,-4),w=q('heavy',1)),K(.8,'out',p(11,13),28,4,b=B(12,-3),w=q('heavy',2)))
    D['sweep']=C(1.0,.6,'melee',K(.4,'out',p(-8,8),-6,-3,b=B(-12,2),w=q('sweep',0)),K(.48,'io',p(-8,8),-6,-3,b=B(-13,2),w=q('sweep',0)),K(.6,'lin',p(12,11),20,4,b=B(12,-3),w=q('sweep',1)),K(.8,'out',p(9,9),15,3,b=B(9,-2),w=q('sweep',2)))
    D['hex']=C(.9,.52,'hex',K(.34,'out',p(-2,1),b=B(-5,-6),w=q('hex',0)),K(.52,'io',p(4,4),4,b=B(5,2),w=q('hex',1)),K(.76,'io',p(2,2),b=B(1,-1),w=q('hex',1)),release=.52)
    D['guard']=C(.7,.3,'ward',K(.3,'io',p(-6,12),-10,-2,b=B(5,7),w=q('guard',0)),K(.7,'io',p(-5,10),-8,-2,b=B(4,6),w=q('guard',0)))
    D['protect']=C(.75,.35,'ward',K(.35,'out',p(-5,8),-9,-2,b=B(-3,-3),w=q('guard',0)),K(.7,'io',p(-4,7),-7,-2,b=B(-2,-2),w=q('guard',0)))
    D['rouse']=C(.9,.45,'buff',K(.4,'out',p(0,-2),0,-2,b=B(-6,-9),w=q('rouse',0)),K(.66,'io',p(0,-2),0,-2,b=B(-6,-9),w=q('rouse',0)))
    y,T,H,wd,od=death or (68,24,24,[100,80,95],None)
    D['death']=C(1.4,None,None,K(.16,'snap',p(-4,8),-10,-4,b=th(-9,-12)),K(.5,'io',[round(2*s),round(y*.62*s)],-4,0,b=th(T*.5,H*.5),w=wd and [v if v=='rest' else round(v*.9) for v in wd],o=od),K(.86,'in',[round(6*s),round(y*s)],0,0,b=th(T,H),w=wd,o=od),K(1.,'out',[round(6*s),round((y-3)*s)],0,0,b=th(T-1,H-1),w=wd,o=od),hold=True);D['death'].pop('fx');D['death']['still']=1
    for c,a,t in(('hit',-10,.42),('hit_heavy',-20,.75)):
        D[c]=C(t,None,None,K(.12,'snap',p(-3,5 if a>-15 else 9),a,a/3,.98,b=B(a*.5,a*.6)),K(.45,'out',p(-1,3 if a>-15 else 8),a*.5,a/8,b=B(a*.1,a*.1)));D[c].pop('fx');D[c]['still']=.8
    if go!=1:
        for c,d in D.items():
            for q in d['keys']:
                if 'off' in q: q['off'][0]=round(q['off'][0]*go)
    return D
def put(k,opts,D=None,keep=()):
    d={**opts}
    if keep:
        o=J(k); d={**o,**opts}
    d.update(D or {});OUT[k]=d
for x in ():pass
OLD=lambda k:os.path.exists(R+f'foe_{k}.json')
# ---- Icebound Fleet
put('frost_selkie',{'base':'foe_grip_unarmed','weapon':'n','kneels':True},man(1.3,{'strike':[[-30,-60],[12,-6],[28,14]],'heavy':[[-70,-95],[20,12],[38,26]],'sweep':[[60,-10],[8,-10],[0,-24]],'hex':[[-10,-45],[12,-14]],'guard':[[18,-62]],'rouse':[[-40,-75]]},k=.3,bend=.8,go=.12,death=(26,30,20,[70,48],None)))
put('galley_cook',{'base':'foe_grip_onehand','weapon':'n','dyn':{'kettle':'plumb'}},man(1,{'strike':[[60,-70,-80],[20,-6,12],[42,18,36]],'heavy':[[-60,-120,-130],[34,14,36],[52,32,58]],'sweep':[[130,60,60],[40,2,4],[20,-24,-24]],'hex':[[40,-60,-60],[36,-20,-14]],'guard':[[60,-50,-62]],'rouse':[[-10,-80,-80]]},death=(66,22,24,[96,70,80],[44,-4])))
put('sailmaker',{'base':'foe_grip_onehand','weapon':'f','dyn':{}},man(1,{'strike':[[100,40,'rest'],[40,4,'rest'],[56,18,'rest']],'heavy':[[60,-40,'rest'],[34,8,'rest'],[52,24,'rest']],'sweep':[[110,30,'rest'],[44,2,'rest'],[34,-10,'rest']],'hex':[[66,-20,'rest'],[60,0,'rest']],'guard':[[88,-10,'rest']],'rouse':[[50,-40,'rest']]},death=(62,28,22,[104,84,'rest'],None)))
put('icewed_captain',{'base':'foe_grip_onehand','weapon':'n','no_lean':True},man(1.6,{'strike':[[70,-60,-70],[40,0,4],[56,20,26]],'heavy':[[-20,-110,-120],[36,12,24],[56,30,44]],'sweep':[[128,70,60],[50,4,2],[30,-20,-20]],'hex':[[50,-50,-60],[46,-14,-14]],'guard':[[66,-30,-58]],'rouse':[[10,-70,-86]]},k=.45,bend=.45,death=(84,22,24,[96,60,58],[84,70])))
put('ships_surgeon',{'base':'foe_grip_onehand','weapon':'n'},man(1.6,{'strike':[[190,-118,-28],[242,-6,30],[250,10,42]],'heavy':[[182,-128,-40],[262,14,50],[272,32,62]],'sweep':[[186,-120,-20],[240,-8,4],[232,-28,-10]],'hex':[[186,-104,-12],[200,-80,2]],'guard':[[196,-70,20]],'rouse':[[186,-100,-30]]},death=(66,26,24,[104,90,96],None)))
put('deck_hand',{'base':'foe_grip_onehand','weapon':'n'},{'death':man(1,{},death=(72,26,24,[100,74,84],[96,80]))['death']})
put('fleet_marine',{'base':'foe_grip_twohand'},{'death':man(1.6 if False else 1,{},death=(46,24,24,None,None))['death']})
put('frozen_whaler',{'base':'foe_grip_polearm'},{'death':man(1.6,{},death=(50,26,22,[60,36,22],None))['death']})
# ---- Sundered Rime
put('mead_bearer',{'base':'foe_grip_load'},man(1,{},bend=1,death=(70,20,24,None,None)))
put('jotun_thane',{'base':'foe_grip_onehand','weapon':'n'},man(1.6,{'strike':[[84,-30,-52],[72,14,16],[80,30,40]],'heavy':[[40,-70,-92],[62,14,24],[74,34,50]],'sweep':[[122,66,84],[66,4,0],[52,-20,-22]],'hex':[['rest']*3,['rest']*3],'guard':[[74,-6,-56]],'rouse':[[60,-46,-70]]},death=(76,18,22,[100,62,34],[84,78])))
D=OUT['jotun_thane']
for i,a in enumerate(([-20,-50],[20,-6],[20,-6])):D['hex']['keys'][i]['aim']['o']=a
# ---- Hollow Barrow
put('barrow_mason',{'base':'foe_grip_onehand','weapon':'f'},man(1.25,{'strike':[[-20,-80,-110],[10,-12,-20],[36,14,18]],'heavy':[[-80,-125,-140],[24,8,14],[52,30,42]],'sweep':[[120,50,-10],[20,-8,-14],[2,-30,-40]],'hex':[[20,-60,-88],[24,-30,-60]],'guard':[[70,-40,-80]],'rouse':[[-50,-80,-96]]},death=(70,22,24,[100,70,30],None)))
put('the_swollen',{'base':'foe_grip_onehand','weapon':'f'},man(1,{'strike':[[-30,-90,-110],[8,-10,-4],[38,20,30]],'heavy':[[-90,-130,-145],[26,10,24],[56,36,56]],'sweep':[[128,90,110],[16,-6,-4],[-6,-30,-34]],'hex':[[30,-50,-70],[30,-20,-36]],'guard':[[70,-30,-66]],'rouse':[[-50,-84,-92]]},death=(42,20,22,[100,76,40],None)))
put('rot_witch',{'base':'foe_grip_unarmed','weapon':'n','dyn':{'bowl':'upright'}},man(1.6,{'strike':[[122,-60],[44,-22],[50,-4]],'heavy':[[96,-100],[28,-26],[30,-2]],'sweep':[[130,-40],[48,-10],[36,-30]],'hex':[[92,-66],[74,-36]],'guard':[[104,-40]],'rouse':[[80,-80]]},k=.7,bend=.5,death=(66,10,12,[112,70],None)))
for i,q in enumerate((.96,.84,.85)):OUT['rot_witch']['death']['keys'][i+1]['sq']=q;OUT['the_swollen']['death']['keys'][i+1]['sq']=(.97,.92,.925)[i]
# ---- beasts
def beast(k,s=1,dive=None,**o):
    put(k,{'base':'foe_beast',**o})
ONLY=sys.argv[1:]
JW=lambda **g:g
def B2(w1,h1,f1=None,off=(-14,34,24),dur=(.72,.98),jaw=True,hexb=None,guard=None,rouse=None,h2=None,offh=(-18,46,32)):
    """strikes of a thing that bows with named bones: w1 windup turns, h1 the blow, half of it after"""
    hv=h2 or {k:round(v*1.35,1) for k,v in h1.items()}; half=lambda d,m=.6:{k:round(v*m,1) for k,v in d.items()}; j=lambda v:({'jaw':v} if jaw else None); D={}
    D['strike']=C(dur[0],.5,'melee',K(.36,'out',None,off[0],0,b=w1,g=j(-4)),K(.5,'snap',None,off[1],0,b=h1,g=j(24)),K(.76,'out',None,off[2],0,b=half(h1),g=j(6)))
    D['heavy']=C(dur[1],.6,'melee',K(.36,'out',None,offh[0],0,b={k:round(v*1.3,1) for k,v in w1.items()},g=j(-6)),K(.46,'io',None,offh[0],0,b={k:round(v*1.4,1) for k,v in w1.items()},g=j(2)),K(.6,'snap',None,offh[1],0,b=hv,g=j(30)),K(.8,'out',None,offh[2],0,b=half(hv),g=j(8)))
    D['sweep']=C(dur[1],.56,'melee',K(.36,'out',None,off[0],0,b=w1,g=j(4)),K(.56,'snap',None,off[1],0,b=h1,g=j(22)),K(.8,'out',None,off[2],0,b=half(h1),g=j(6)))
    hx=hexb or half(w1,.9); D['hex']=C(1.0,.5,'hex',K(.36,'out',b=hx,g=j(18)),K(.7,'io',b=hx,g=j(26)),release=.5)
    gd=guard or half(h1,.5); D['guard']=C(.8,.32,'ward',K(.32,'io',None,-10,0,sq=.985,b=gd),K(.74,'io',None,-8,0,sq=.985,b=gd)); D['protect']=json.loads(json.dumps(D['guard']))
    rs=rouse or half(w1,1.1); D['rouse']=C(1.0,.45,'buff',K(.4,'out',b=rs,g=j(22)),K(.7,'io',b=rs,g=j(26)))
    return D
def DIE(*ks,dur=1.4):
    d=C(dur,None,None,*ks,hold=True);d.pop('fx');d['still']=1;return d
mul=lambda d,m:{k:round(v*m,1) for k,v in d.items()}
def fall(back,end,sq=(1,1),jaw=None,off=(-8,0),s=None,dur=1.4,**x):
    j=lambda v:({'jaw':v} if jaw else None); S=lambda m:({'s':{k:[round(a*m) for a in v] for k,v in s.items()}} if s else {})
    return DIE(K(.16,'snap',None,off[0],0,b=back,g=j(12)),K(.52,'in',None,off[0]*.5,0,sq=1-(1-sq[1])*.5,b=mul(end,.45),g=j(6),**S(.4)),K(.84,'in',None,off[1],0,sq=sq[1],b=end,g=j(jaw),**S(1)),K(1.,'out',None,off[1],0,sq=sq[1]+.005,b=mul(end,.97),g=j(jaw),**S(.985)),dur=dur)
# --- the sea beasts
D=B2({'neck':-7,'head':-8},{'neck':8,'head':9},off=(-10,30,20),offh=(-14,34,24),jaw=False); D['death']=fall({'neck':-6,'head':-9},{'neck':13,'head':19,'tail':-6},sq=(1,.9)); put('walrus_brute',{'base':'foe_coil'},D)
D=B2({'head':-7,'fin':3,'tail':4},{'head':8,'fin':-3,'tail':-5},off=(-14,44,30),offh=(-20,58,40)); D['death']=fall({'head':-8,'tail':8},{'head':13,'fin':16,'tail':-14,'flipper_n':8,'flipper_f':8},sq=(1,.93),jaw=12); put('ice_edge_orca',{'base':'foe_coil'},D)
e={'seg_1':12,'seg_2':12,'seg_3':14,'seg_4':16,'seg_5':10,'head':-12}; D={'death':fall({'seg_2':-3,'seg_4':-4,'head':-10},{**e,'tail_1':10,'tail_2':16,'tail_3':22},jaw=16,off=(0,0),dur=1.6)}; put('ice_eel',{'base':'foe_coil_rooted'},D)
e={f'seg_{i}':v for i,v in zip(range(1,9),(0,10,11,11,11,9,8,6))}; D=B2({'seg_3':-4,'seg_5':-4,'seg_7':-5,'head':-6},{'seg_2':5,'seg_3':6,'seg_4':6,'seg_5':6,'seg_6':5,'seg_7':3,'head':-6},off=(0,0,0),offh=(0,0,0),jaw=False); put('fissure_worm',{'base':'foe_coil_rooted'},{**D,'death':fall({'seg_3':-3,'seg_5':-3,'seg_7':-4},{**e,'head':4},off=(0,0),dur=1.6)})
D=B2({'swarm_1':-3},{'swarm_1':3},off=(0,0,0),offh=(0,0,0),jaw=False)
for c in ('strike','heavy','sweep'):
    n=len(D[c]['keys'])
    for i,q in enumerate(D[c]['keys']): v=(-1 if i<n-2 else 1 if i==n-2 else .6)*(1.4 if c=='heavy' else 1); q['s']={'swarm_1':[round((6 if v<0 else 14)*v),-4 if v>0 else 0],'swarm_2':[round((8 if v<0 else 26)*v),-9 if v>0 else 0],'swarm_3':[round((8 if v<0 else 24)*v),0]}; q['sq']=.97 if v<0 else 1.03
D['death']=fall({},{'swarm_1':3},sq=(1,.8),off=(0,0)); put('sea_lice',{'base':'foe_mass_rooted'},D)
# --- fliers that land
put('rime_gulls',{'base':'foe_flier'},{'death':DIE(K(.16,'snap',None,-8,0,s={'gull_1':[-6,-6],'gull_2':[6,-10],'gull_3':[-8,-8],'gull_4':[8,-4]},g={'wing':-30}),K(.5,'in',s={'gull_1':[4,72],'gull_2':[8,108],'gull_3':[22,120],'gull_4':[6,40]},b={'gull_1':-14,'gull_2':-16,'gull_3':24,'gull_4':-20},g={'wing':-46}),K(.78,'in',s={'gull_1':[-6,108],'gull_2':[34,238],'gull_3':[56,315],'gull_4':[8,62]},b={'gull_1':-16,'gull_2':-26,'gull_3':28,'gull_4':-28},g={'wing':-58}),K(.86,'out',s={'gull_1':[-6,104],'gull_2':[36,228],'gull_3':[60,304],'gull_4':[8,60]},b={'gull_1':-17,'gull_2':-30,'gull_3':31,'gull_4':-28},g={'wing':-52}),K(1.,'in',s={'gull_1':[-6,109],'gull_2':[37,239],'gull_3':[62,316],'gull_4':[8,63]},b={'gull_1':-17,'gull_2':-30,'gull_3':32,'gull_4':-30},g={'wing':-60}),dur=1.5)})
OUT['rime_gulls']['death']['plant']=False
d=DIE(K(.18,'snap',None,(-10,-12),0,b={'body':-10},g={'wing':-24}),K(.5,'in',None,(4,70),0,b={'body':10},g={'wing':30}),K(.8,'in',None,(10,178),0,b={'body':20,'head':14,'abdomen':-12},g={'wing':58}),K(.88,'out',None,(10,172),0,b={'body':19,'head':12,'abdomen':-12},g={'wing':50}),K(1.,'in',None,(10,179),0,b={'body':20,'head':16,'abdomen':-13},g={'wing':60}),dur=1.5); d['off_floor']=True; d['plant']=False; put('aurora_moth',{'base':'foe_flier'},{'death':d})
# --- beasts on legs: the heavy blow stays on the ground
def bheavy(b1,b2,off=(-22,52,38),lean=(-1.5,1.8),jaw=30,dur=.98): return C(dur,.6,'melee',K(.4,'out',None,off[0],lean[0],sq=.96,b=b1,g={'jaw':-6,'tail':14}),K(.6,'snap',None,off[1],lean[1],sq=1.02,b=b2,g={'jaw':jaw,'tail':-16}),K(.8,'out',None,off[2],lean[1]*.5,b=mul(b2,.6),g={'jaw':8,'tail':-6}))
def bdie(dr=1.,head=0,neck=0,jaw=12,lean=(4,-1),fore=0): return DIE(K(0,'lin'),K(.13,'snap',None,-8,0,g={'head':-9,'jaw':14,'tail':10}),K(.42,'in',None,2,lean[0],b={'head':head*.2},g={'jaw':6,'tail_fall':.35},drop=.55*dr),K(.68,'in',None,4,lean[1],b={'head':head*.4,'neck':neck*.5},g={'jaw':jaw,'tail_fall':.85},drop=dr),K(.76,'out',None,4,lean[1],b={'head':head*.5,'neck':neck*.6},g={'jaw':jaw*.7,'tail_fall':.95},drop=dr*.95),K(1.,'in',None,4,lean[1],b={'head':head,'neck':neck},g={'jaw':jaw,'tail_fall':1},drop=dr),dur=1.5)
put('hearth_cat',{},{'heavy':bheavy({'neck':-8,'head':-6} if 0 else {'head':-10},{'head':10},off=(-20,40,28))},keep=1)
put('glacier_wolverine',{'base':'foe_beast','belly':27},{'heavy':bheavy({'neck':-7,'head':-6},{'neck':8,'head':8}),'death':bdie(1,3,2,jaw=2)})
put('white_bear',{'base':'foe_beast','belly':120},{'heavy':bheavy({'neck':-6,'head':-6},{'neck':7,'head':8}),'death':{**bdie(1,14,9,lean=(2,0)),'lift':['leg_fn_1']}}); [q.setdefault('b',{}).update(leg_fn_1=v) for q,v in zip(OUT['white_bear']['death']['keys'][2:],(-9,-17,-16,-17))]
D=B2({'head':-9},{'head':11},off=(-14,46,32),offh=(-18,48,34),jaw=False); D['death']=bdie(1,10,0,lean=(2,0)); [q.setdefault('b',{}).update(trace=v) for q,v in zip(D['death']['keys'][2:],(6,12,11,12))]; D['hit_heavy']=C(.75,None,None,K(.12,'snap',None,-16,-1,b={'head':-9}),K(.45,'out',None,-8,0,b={'head':3})); D['hit_heavy'].pop('fx'); put('musk_ox',{'base':'foe_beast','belly':96},D)
put('college_tortoise',{'base':'foe_beast','belly':13},{'heavy':bheavy({'neck':14,'head':8},{'neck':-6,'head':-4},off=(-8,26,18),lean=(0,0)),'death':bdie(1,14,14,lean=(0,0))})
# --- big things that stay where they are
D={'guard':C(.8,.32,'ward',K(.32,'io',None,0,0,b=th(3,5),o=[70,-10]),K(.74,'io',None,0,0,b=th(3,5),o=[70,-10])),'death':DIE(K(.16,'snap',b=th(-3,-8)),K(.5,'io',b=th(3,12),w=[62,-10,-48],o=[86,60]),K(.86,'in',b=th(7,24),w=[64,-2,-30],o=[92,80]),K(1.,'out',b=th(6,23),w=[64,-2,-31],o=[92,80])),'hit_heavy':C(.75,None,None,K(.12,'snap',b=th(-4,-9)),K(.45,'out',b=th(1,3)))}; D['hit_heavy'].pop('fx'); D['protect']=json.loads(json.dumps(D['guard'])); put('riven_jarl',{},D,keep=1)
D=B2({'torso':2,'head':-6},{'torso':-3,'head':7},off=(0,0,0),offh=(0,0,0),jaw=False); put('ore_hauler',{},D,keep=1)
put('sleeper_under_the_hold',{'dyn':{'bucket':'plumb'}},{'death':DIE(K(.18,'snap',b={'upperarm':3,'forearm':-6,'hand':-8}),K(.5,'in',b={'upperarm':-6,'forearm':10,'hand':6,'head':2}),K(.84,'in',b={'upperarm':-16,'forearm':22,'hand':16,'head':5}),K(1.,'out',b={'upperarm':-15,'forearm':21,'hand':14,'head':5}),dur=1.8)},keep=1)
put('great_refractor',{},{'death':DIE(K(.18,'snap',b={'tube':2,'torso':-6,'head':-10}),K(.5,'in',[0,20],b={'tube':-3,'torso':10,'head':14}),K(.8,'in',[0,34],b={'tube':-9,'counterweight':6,'torso':22,'head':22},aim={'o':[84,70],'w':[92,80,'rest']}),K(.88,'out',[0,33],b={'tube':-7.5,'counterweight':4,'torso':21,'head':20},aim={'o':[86,74],'w':[94,82,'rest']}),K(1.,'in',[0,34],b={'tube':-9,'counterweight':5,'torso':22,'head':22},aim={'o':[86,74],'w':[94,82,'rest']}),dur=1.7)},keep=1)
put('leviathan_ice',{},{'death':fall({'skull':-2,'jaw':14},{'skull':5,'jaw':8,'lure':20},s={'skull':[4,20],'back':[0,14]},sq=(1,.97),off=(0,0),dur=1.9)},keep=1)
put('the_broadside',{},{'death':fall({'hull':-.8},{'hull':2.6,'anchor':-6,'net':-3,**{f'g{i}_head':16 for i in range(1,8)}},off=(0,0),dur=1.9)},keep=1)
put('the_shrouds',{},{'death':fall({'web':-.5},{**{f'm{i}_head':16 for i in (2,3,4,5,6,7,1)}},s={},off=(0,0),dur=1.9)},keep=1)
g=['g1','g2','g3','g4']
def turn(a,h): return {**{f'{x}_head':h for x in g},**{f'{x}_torso':a for x in g},'fd_torso':a,'fd_head':h}
D={'strike':C(.75,.5,'melee',K(.36,'out',None,-10,0,b=turn(-1,-5)),K(.5,'snap',None,20,0,b=turn(1.5,6)),K(.76,'out',None,12,0,b=turn(1,3))),'death':fall(turn(-1,-8),{**{f'{x}_head':26 for x in g},'fd_head':24,'fd_torso':5,**{f'{x}_torso':3 for x in g}},s={},sq=(1,.97),off=(0,0),dur=1.6)}
D['heavy']=json.loads(json.dumps(D['strike'])); D['heavy']['dur']=1.; D['sweep']=json.loads(json.dumps(D['heavy'])); D['hex']=C(.95,.5,'hex',K(.36,'out',b=turn(-1,-8)),K(.7,'io',b=turn(-1,-9)),release=.5); D['rouse']=C(1.,.45,'buff',K(.4,'out',b=turn(-1.5,-9)),K(.7,'io',b=turn(-1.5,-9))); D['guard']=C(.75,.3,'ward',K(.3,'io',None,-8,0,b=turn(1.5,8)),K(.7,'io',None,-6,0,b=turn(1.5,8))); D['protect']=json.loads(json.dumps(D['guard']))
for c,a,t in (('hit',-8,.42),('hit_heavy',-16,.75)): D[c]=C(t,None,None,K(.12,'snap',None,a,0,b=turn(-1.5,a*.6)),K(.45,'out',None,a*.4,0)); D[c].pop('fx')
put('capstan_gang',{'base':'foe_grip_load_rooted'},D)

put('pit_adder',{'base':'foe_coil_rooted'},{'death':fall({'neck_1':-4,'neck_2':-5,'head':-10},{'neck_1':24,'neck_2':26,'neck_3':18,'head':-30},jaw=10,off=(0,0),dur=1.5)})

# the men on the yard go where the yard goes: it shifts, it does not turn
for c in ('yard','icicles','haul'):
    for q in OUT['the_shrouds'][c]['keys']:
        q.get('b',{}).pop('yard',None); v=q.get('s',{}).get('yard')
        if v: q['s'].update(m1_pelvis=v,m2_pelvis=v)
for k,d in OUT.items():
    if ONLY and k not in ONLY:continue
    if k in LATER: d.update({c:v for c,v in J(k).items() if c in LATER[k]})
    json.dump(d,open(R+f'foe_{k}.json','w',newline='\n'),separators=(', ',': '));late(k);print(k,end=' ')
print()
