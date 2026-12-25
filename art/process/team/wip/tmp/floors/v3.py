import json
def ed(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
O='/home/claude/ostium/'
ed(O+'art/party/scenes/floors/floor.h',[
 ('{190, 60, 110, 230, 120}','{190, 60, 74, 230, 120}'),
 ('.05f * sinf(x * 7) + .035f * (v - .5f) * (1 + (i % 5 == 0) * 2.5f), (i % 7 == 0 ? .0065f : .0022f) + .0075f * w * w','.05f * sinf(x * 7) + .075f * (v - .5f) * (.6f + w) * (1 + (i % 5 == 0) * 1.6f), (i % 9 == 0 ? .0085f : .0016f) + .0080f * w * w * w'),
 ('int n = 7 + (int)(9 * RND(i, 113))','int n = 16 + (int)(16 * RND(i, 113))'),
 ('q = .0135f * sqrtf((float)j) * (1 + .3f * RND(j, 114)), k = .0065f + .0065f * RND(i * 31 + j, 115)','q = .0205f * sqrtf((float)j) * (1 + .3f * RND(j, 114)), k = .0095f + .0105f * RND(i * 31 + j, 115)')])
ed(O+'tools/art/spoils_floors.py',[
 ("    r('setup();',","    r('i < 120 && t < tmax', 'i < 340 && t < tmax'); r('t += clampf(h * .55f, .03f, .28f + t * .04f);', 't += clampf(h * .20f, .009f, .16f + t * .03f);')      # finer steps: on a flat floor the coarse ones drew bands like wood grain\n    r('setup();',")])
p=O+'art/party/scenes/floors/rooms.json'; J=json.load(open(p))
def up(k,**v): J[k].update(v)
J['hive_comb']['add'][0][1]=J['hive_comb']['add'][0][1].replace('tr *= .72f;','tr *= .62f + .38f * ss(-.15f, .25f, ns(p * 1.7f));')
up('mire_boss',mould=.55,expo=.8); up('pits_vent',expo=.72); up('rime_glacier',expo=.68,bump=0); up('fleet_boss',expo=.8,bump=0); up('sky_ruins',expo=.48); up('sky_gate',expo=.85); up('pyre_stake',expo=.8)
up('rime_breach',bump=0); up('silence_boss',bump=0)
J['throne'].setdefault('add',[]).append(J['throne__drowned_king']['add'][-1]); J['throne']['lamp']=2.6
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
