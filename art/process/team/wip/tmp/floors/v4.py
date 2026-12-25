import json
def ed(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
O='/home/claude/ostium/'
ed(O+'art/party/scenes/floors/floor.h',[
 ('#ifndef MOULD\n','#ifndef CRACK\n#define CRACK 1.f\n#endif\n#ifndef CLOTHID\n#define CLOTHID -1\n#endif\n#ifndef MOULD\n'),
 ('// BUMP 0..1:','// CRACK 0..1: hair cracks (none in snow, wood, moss, iron); CLOTHID: a stuff that never cracks nor has pits (the carpet)\n// BUMP 0..1:'),
 ('  Vo o = voro(q * 62); if (PIT(q, o.r)) s.al = s.al','  if (s.id == CLOTHID) return;\n  Vo o = voro(q * 62); if (PIT(q, o.r)) s.al = s.al'),
 ('s.ln = fmaxf(s.ln, .75f * CLOSE * k *','s.ln = fmaxf(s.ln, .75f * CRACK * CLOSE * k *'),
 ('s.wet = mixf(s.wet, .42f, b); s.gl = 34;','s.wet = mixf(s.wet, .42f, b); s.gl = 34; s.gv = s.gv * (1 - .92f * sat(b));'),
 ('q = .0205f * sqrtf','q = .0165f * sqrtf')])
ed(O+'tools/art/spoils_floors.py',[("'puddle', 'mould')","'puddle', 'mould', 'crack')"),("    if 'thing' in c and not light:","    if 'clothid' in c: v['CLOTHID'] = c['clothid']\n    if 'thing' in c and not light:")])
p=O+'art/party/scenes/floors/rooms.json'; J=json.load(open(p))
R=set()
def up(*ks,**v):
    for k in ks: J[k].update(v); R.add(k)
def add(k,*e): J[k].setdefault('add',[]); J[k]['add']+=[list(x) for x in e]; R.add(k)
up('rime_crevasse','silence_boss','silence_camp','silence_rift','silence_shrine','silence_tundra','fleet_deck','fleet_hold','mire_hut','spire_boss','garden_boss','garden_grove','garden_hedge','garden_walk','mire_bog','mire_drown','foundry_boss','foundry_floor','foundry_mould','foundry_roof','hive_brood','hive_comb','barrow_mound',crack=0)
up('garden_heart','mire_boss','hive_road',crack=.35)
up('fleet_ice','fleet_boss','rime_glacier','rime_breach')       # blood is red on ice too
up('throne','throne__drowned_king',clothid='CARPET')
add('garden_heart',('fur(s, .7f * ss(.38f, .55f, ns(p * .9f + V(1, 4, 6))));',''))
up('rime_boss',expo=2.7); up('foundry_mould',at=[1.15,4.9]); up('foundry_floor',bump=0,gloss=.35); up('spire_dome',at=[1.67,5.65],expo=1.3); up('brine_grotto'); up('silence_shrine',expo=2.0)
for x in J['silence_boss']['add']:
    if 'mixf(.34f' in x[1]: x[1]=x[1][:x[1].index('s.al = s.al * mixf')]+'s.al = s.al * mixf(.45f, 1.f, ss(-.012f, .034f, p.y + .006f * ns(p * 9.f) + .004f * ns(p * 60.f)));'
s=open(O+'art/party/scenes/room3/garden_walk.cpp').read()
import re
for k in ('garden_walk','garden_hedge'):
    s=open(O+f'art/party/scenes/room3/{k}.cpp').read(); m=set(re.findall(r'float e, t = petals\(p\.x, p\.z, [-.\df]+, e\);',s)); print(k,m)
    for x in m: add(k,(x,x.replace('petals(','0 * petals(')))
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
open('/home/claude/team/tmp/floors/v4.txt','w').write(' '.join(k for k in J if k in R)); print(len(R))
