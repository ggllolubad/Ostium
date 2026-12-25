import json
O='/home/claude/ostium/'
def ed(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
ed(O+'art/party/scenes/floors/floor.h',[('ns(p * 170.f + V(2, 0, 6))) * .13f)','ns(p * 170.f + V(2, 0, 6))) * (.13f * BUMP))'),('{1760, 30, .13f}};','{1290, 60, .14f}};')])
ed(O+'tools/art/spoils_floors.py',[("        ('sky_things.h', 'static void giltSurf(","        ('hive_things.h', 'float w = ss(.15f * C, .09f * C, c.d); v3 wl', 'float w = ss(.128f * C, .110f * C, c.d + .0035f * ns(s.p * 40.f)); v3 wl'),       # comb: walls with an edge, and a lit rim\n        ('hive_things.h', 's.al = mix3(in, wl, w); s.ln = .7f * ss(.022f * C / .1f, .006f * C / .1f,', 's.al = mix3(in * (.62f + .55f * ss(.12f * C, .30f * C, c.d)), wl * (1 + .9f * ss(.024f * C, .002f * C, fabsf(c.d - .092f * C))), w); s.ln = .7f * ss(.0036f, .0010f,'),\n        ('hive_things.h', 'float wall = ss(.17f * C, .05f * C, c.d)', 'float wall = ss(.135f * C, .105f * C, c.d)'),\n        ('sky_things.h', 'static void giltSurf(")])
p=O+'art/party/scenes/floors/rooms.json'; J=json.load(open(p))
for k in ('silence_camp','silence_tundra'): J[k]['bump']=.4
J['garden_heart'].update(silt_=.7,heaps=4)
J['rime_boss']['add'].append(['ns(p * 1.3f) + .5f * ns(p * 5) > .35f) { s.al = mix3(s.al, V(.30f, .29f, .30f), .7f);','false) { s.al = mix3(s.al, V(.30f, .29f, .30f), .7f);'])
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
for k in ('rime_boss',):
    t=open(O+f'art/party/scenes/room3/{k}.cpp').read()
    for a,b in J[k]['add']: assert t.count(a)==1,a[:50]; t=t.replace(a,b)
