import json
p='/home/claude/ostium/tools/art/spoils_floors.py'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
i=s.index("NEAR = [("); j=s.index("\n\n",i)
s=s[:i]+'''NEAR = [('cold.h', 'if (s.px < .008f && ns(p * 60.f) > .62f) s.al = s.al * .82f;', 's.al = s.al * (1 + .05f * ns(p * 95.f) + .05f * ns(p * 230.f));'),      # snow: loose dashes; now its grain
        ('mire_things.h', 's.al = s.al * (.82f + .36f * k.r); s.ln = .26f * ss(.10f, .02f, k.b - k.a) * (s.px < .014f) * ss(-.1f, .3f, ns(p * 2.f));',       # moss: flat shards; now soft cushions
         'k = voro(p * 31.f + V(1.1f * ns(p * 7.f), 0, 1.1f * ns(p * 7.f + V(4, 0, 9)))); s.al = s.al * (1.08f - .30f * ss(.12f, .62f, k.a)) * (.92f + .16f * k.r) * (1 + .20f * ns(p * 120.f) + .14f * ns(p * 260.f)); s.n = nrm(s.n + V(ns(p * 60.f), 0, ns(p * 60.f + V(9, 0, 4))) * .28f);'),
        ('stone.h', 'float e = fminf(ez, ex) + (.010f + .012f * wear) * ns(V(x * 6, 3, z * 6));',       # flags like cushions, with wavy joints; now flat, straight, their edges chipped
         'float e = fminf(ez, ex) + .0035f * ns(V(x * 3, 3, z * 3)) - .030f * wear * ss(.30f, .66f, ns(V(x * 7.3f, 3, z * 7.3f)) + .25f * ns(V(x * 29, 5, z * 29))) - .004f * wear * fabsf(ns(V(x * 37, 1, z * 37)));'),
        ('stone.h', 'ss(.004f, .028f, e)) + .003f * ns(V(x * 9, 2, z * 9))', 'ss(.003f, .014f, e)) + .0007f * ns(V(x * 9, 2, z * 9))')]'''+s[j:]
r("'gloss', 'tread')","'gloss', 'tread', 'bump', 'puddle', 'mould')")
r("('slivers', 'chips', 'blood', 'top')","('slivers', 'chips', 'blood', 'top', 'bones', 'barn')")
r("    if light: L.update(","    L['sat'] = conf(room_key).get('sat', L.get('sat', 1.0))\n    if light: L.update(")
r("t = t.replace(old, new)","t = t.replace(old, new, 1)")
open(p,'w').write(s)
p='/home/claude/ostium/art/party/scenes/floors/rooms.json'; J=json.load(open(p))
def add(k,*e): J[k].setdefault('add',[]); J[k]['add']+=[list(x) for x in e]
def up(k,**v): J[k].update(v)
for k in ('foundry_mould','foundry_boss','foundry_roof'): up(k,bump=0,pits=0)
for k in ('foundry_mould','foundry_boss'): up(k,close=.5)
add('baths_pool',('f.h > .62f ? hex(0x7c5654) : hex(0x94807a), f.h > .62f ? hex(0xa07068) : hex(0xc4b0a6)','f.h > .62f ? hex(0x746a66) : hex(0x9c9690), f.h > .62f ? hex(0x9c928c) : hex(0xd0ccc4)'),('if (f.h2 > .4f) s.ln','if (false) s.ln'))
up('baths_pool',puddle=1,sat=.62,gloss=.7)
add('brine_grotto',('barnacle(s, V(p.x, 0, p.z), .8f * ss(-.35f, .45f, p.x) * ss(.05f, .45f, ns(p * 1.5f)));','')); up('brine_grotto',barn=6)
up('stair',expo=.62); up('ossuary',bones=26); up('barrow_tomb',mould=.9); up('fleet_ice',expo=.5,bump=0)
up('silence_shrine',expo=1.7); up('pits_boss',expo=1.6); up('garden_boss',expo=1.9); up('spire_top',expo=.48)
J['hive_comb']['add'][0][1]='s.ln *= 1 - .5f * tr; s.gv = s.gv * (1 - tr); tr *= .72f;'; add('hive_comb',('p.z, .27f, 8), .27f, 1.35f)','p.z, .27f, 8), .27f, .80f)')); up('hive_comb',expo=1.3)
add('garden_heart',('4.2f, 11, 1}','4.2f, 11, 0}'),('3.9f, 11, 1}','3.9f, 11, 0}'),('2.6f, 7, 1}','2.6f, 7, 0}'))
add('silence_boss',('s.al = V(1, 1, 1) * s.al.y * 1.0f; s.gv = s.gv * .4f;','s.al = V(1, 1, 1) * s.al.y * 1.0f; s.gv = s.gv * .4f; s.al = s.al * mixf(.34f, 1.f, ss(.002f, .060f, p.y + .020f * ns(p * 9.f) + .016f * ns(p * 38.f)));'))
add('throne__drowned_king',('s.wet = .35f; s.gl = 8; }','s.wet = .35f; s.gl = 8; { float w = ss(-.05f, .40f, fbm(p * 1.7f + V(3, 0, 1), 4)), th = fr(p.z * 95.f), tu = fr(p.x * 80.f); s.al = mix3(s.al, s.al * V(.42f, .44f, .52f), .8f * w); s.al = mix3(s.al, hex(0x5a5a50), .60f * ss(.16f, .42f, fbm(p * 3.1f + V(9, 0, 4), 4))); s.al = s.al * (1 - .16f * ss(.3f, .05f, fminf(th, 1 - th)) - .12f * ss(.3f, .05f, fminf(tu, 1 - tu))); } }'))
for k in J['throne__drowned_king']['add']: pass
up('coast_cliffs',expo=.85)
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
