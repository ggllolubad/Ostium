import json
O='/home/claude/ostium/'
def ed(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(p[-20:],s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
F=O+'art/party/scenes/floors/floor.h'
ed(F,[
 ('#ifndef CRACK\n#define CRACK 1.f','#ifndef CRUMBS\n#define CRUMBS 0\n#endif\n#ifndef CRACK\n#define CRACK 1.f'),
 ('SILT_ 0..1: loam trodden over the ground;','SILT_ 0..1: loam trodden over the ground (green only where GRASS grows, blades hang over its edge); CRUMBS: loose crumbs of it;'),
 # crumbly loam, one height for map, grass and crumbs
 ('static void fl_boots(); static void fl_strew();\n','''static void fl_boots(); static void fl_strew();
static float fl_silt(v3 p) { v3 q = V(p.x + SEED * 1.37f, 0, p.z + SEED * .71f); Vo v = voro(q * 30.f + V(.8f * ns(q * 9.f), 0, .8f * ns(q * 9.f + V(4, 0, 1)))), w = voro(q * 78.f); return SILT_ * (.050f * fbm(q * 2.1f, 4) + .003f * ns(q * 30.f)) - .010f + .011f * (1 - ss(.05f, .60f, v.a)) * v.r + .0045f * (1 - ss(0, .5f, w.a)) * w.r; }
'''),
 ('{ v3 q = V(p.x + SEED * 1.37f, 0, p.z + SEED * .71f); put(h, (p.y - FLOOR_Y - SILT_ * (.050f * fbm(q * 2.1f, 4) + .004f * ns(q * 30.f)) + .006f) * .8f, Q_SILT); }','put(h, (p.y - FLOOR_Y - fl_silt(p)) * .55f, Q_SILT);'),
 ('s.al = mix3(s.al, hex(0x4a5a2c), .55f * ss(.12f, .40f, fbm(q * 3.3f + V(5, 0, 2), 4) + .14f * ns(q * 50.f))); s.wet = .10f; s.ln = 0;','Vo v = voro(q * 30.f + V(.8f * ns(q * 9.f), 0, .8f * ns(q * 9.f + V(4, 0, 1)))); s.al = s.al * (.80f + .45f * v.r) * (1.08f - .45f * ss(.25f, .70f, v.a)); if (GRASS > 0) s.al = mix3(s.al, hex(0x4a5a2c), .40f * ss(.12f, .40f, fbm(q * 3.3f + V(5, 0, 2), 4) + .30f * ns(q * 50.f))); s.wet = .10f; s.ln = .55f * ss(.10f, .02f, v.b - v.a) * (v.r > .45f) * ss(-.1f, .3f, ns(q * 14.f));'),
 ('float h = (mid ? .016f : .040f) * (.7f + .6f * RND(i, 213));','if (SILT_ > 0 && i % 4) { bool ok = false; for (int t = 0; t < 14 && !ok; t++) { c = fl_at(-400 + 2400 * RND(i * 17 + t + S, 218), -TOP + (1125 + TOP) * RND(i * 17 + t + S, 219)); float d = fl_silt(c) - (fl_groundY(c.x, c.z) - FLOOR_Y); ok = d > -.004f && d < .010f; } if (!ok) continue; } float h = (mid ? .020f : .040f) * (.7f + .6f * RND(i, 213));'),
 ('  static const float RT[][5]','  for (int i = 0; i < CRUMBS; i++) { v3 c = fl_at(-400 + 2400 * RND(i + S, 261), -TOP + (1125 + TOP) * RND(i + S, 262)); float k = .0016f + .0085f * powf(RND(i, 263), 5); c.y = gy(c) + k * .25f; fl_put({Q_PEB, c, k, 6.28f * RND(i, 264), 2.f + RND(i, 265)}, c, c, k * 1.4f); }\n  static const float RT[][5]'),
 ('s.wet = crumb ? .1f : 1.1f;','s.wet = crumb ? .1f : .5f;'),
 # blood lies in the hollow of a print, on its walls too
 ('  if (s.n.y > .4f) { float b = fl_blood(p)','  if (s.n.y > (TREAD > 0 || SINK > 0 ? -.5f : .4f)) { float b = fl_blood(p)'),
 ('s.ln = fmaxf(s.ln, .75f * CRACK * CLOSE * k *','if (s.gl != 26.5f) s.ln = fmaxf(s.ln, .75f * CRACK * CLOSE * k *'),      # gold does not crackle
])
ed(O+'tools/art/spoils_floors.py',[
 ("    L['sat'] = conf(","    if conf(room_key).get('tread'): L['hatch'] = [2.3, 0]       # the pen's strokes in the half-dark read as a printed plate on snow\n    if g := conf(room_key).get('ground'): L['ground'] = [*L.get('ground', []), *g]      # ids that lie into one another without a line\n    L['sat'] = conf("),
 ("'husks', 'flags_')","'husks', 'flags_', 'crumbs')"),
 ("s.gl = 26; s.ln = .45f * ss(.06f, .015f, sc)","s.gl = gone < .5f ? 26.5f : 26; s.ln = .45f * ss(.06f, .015f, sc)")])
s=open(F).read(); i=s.index('enum { Q_WHITE = 900'); names=[x.split('=')[0].strip() for x in s[i+6:s.index('}',i)].split(',')]; SILT=900+names.index('Q_SILT'); print('Q_SILT',SILT)
p=O+'art/party/scenes/floors/rooms.json'; J=json.load(open(p))
J['garden_heart'].update(crumbs=520,grass=150,leaves=26,ground=[SILT,1]); J['hive_brood'].update(crumbs=620,silt_=.9,ground=[SILT,1]); J['garden_walk'].update(grass=130,crumbs=120,ground=[SILT])
J['mire_boss'].update(grass=60)
J['garden_grove'].setdefault('add',[]).append(['.035f * fabsf(ns(V(x * 9, 3, z * 9)))','.008f * fabsf(ns(V(x * 9, 3, z * 9)))'])
J['silence_boss']['add']+=[['Vo v = voro(V(x * sc + .10f * ns(p * 2.6f), seed, z * sc * .8f)); float e = (v.b - v.a) * .5f / sc,','auto at = [&](float X, float Z) { return voro(V(X * sc + .10f * ns(V(X, p.y, Z) * 2.6f), seed, Z * sc * .8f)); }; Vo v = at(x, z); float e0 = v.b - v.a; Vo vx = at(x + .004f, z), vz = at(x, z + .004f); float e = e0 / fmaxf(len2((vx.b - vx.a - e0) / .004f, (vz.b - vz.a - e0) / .004f), .15f * sc),'],
 ['sheet(.34f, 1, .016f, .30f, .95f); sheet(.95f, 5, .008f, .10f, .60f);','sheet(.55f, 1, .0042f, .10f, .95f); sheet(1.45f, 5, .0024f, .035f, .75f);'],
 ['float ln = ss(w + s.px * .8f, w * .3f, e) * (.65f + .35f * ns(p * 9.f));','float ln = ss(w + s.px * .5f, w * .5f, e) * (.65f + .35f * ns(p * 9.f)) * (v.r > .42f ? 1.f : .25f);'],
 ['(.30f + .35f * ss(-.2f, .5f, ns(V(x * 7, seed, z * 1.6f))))','(.10f + .30f * ss(-.1f, .4f, ns(V(x * 26, seed, z * 9.f)) + .5f * ns(V(x * 70, seed, z * 40.f))))']]
for k,c in J.items():
    t=open(O+f'art/party/scenes/room3/{c.get("room",k)}.cpp').read()
    for a,b in c.get('add',[]):
        assert t.count(a)==1,(k,t.count(a),a[:70]); t=t.replace(a,b,1)
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
# the view: twelve more floors live, a stronger breath under the loot's lines
p=O+'scripts/spoils_view.gd'; s=open(p).read(); i=s.index('const SEEN := ['); j=s.index(']',i)+1
no={'silence_camp','silence_tundra','silence_boss','garden_heart','hive_brood','hive_road','rime_breach'}
L=[k for k in J if k not in no]; assert len(L)==62,len(L)
s=s[:i]+'const SEEN := [\n'+',\n'.join('	'+', '.join('"%s"'%k for k in L[a:a+9]) for a in range(0,len(L),9))+']'+s[j:]
a='Vector2(400, 190) if big else Vector2(330, 140), 0.88)'; assert s.count(a)==1
s=s.replace(a,'Vector2(430, 200) if big else Vector2(350, 150), 0.96)'); open(p,'w').write(s); print(len(L))
