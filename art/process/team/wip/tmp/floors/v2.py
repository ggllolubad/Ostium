p='/home/claude/ostium/art/party/scenes/floors/floor.h'; s=open(p).read(); bad=[]
def r(a,b,n=1):
    global s
    if s.count(a)!=n: bad.append((s.count(a),a[:90])); return
    s=s.replace(a,b)
r('''#ifndef GLOSS
#define GLOSS 1.f
#endif''','''// BUMP 0..1: how rough the ground is to the light (0: iron, ice); PUDDLE: water stands in the joints; BONES, BARN: how many small bones, clumps of barnacles; MOULD 0..1
#ifndef GLOSS
#define GLOSS .45f
#endif
#ifndef BUMP
#define BUMP 1.f
#endif
#ifndef PUDDLE
#define PUDDLE 0.f
#endif
#ifndef BONES
#define BONES 0
#endif
#ifndef BARN
#define BARN 0
#endif
#ifndef MOULD
#define MOULD 0.f
#endif''')
r('enum { Q_WHITE = 900, Q_CHIPM, Q_SLIV, Q_THING };','enum { Q_WHITE = 900, Q_CHIPM, Q_SLIV, Q_BONE, Q_BARN, Q_THING };')
r('static void fl_boots();\n','''static void fl_boots();
struct Bone { v3 a, b; float r, k; }; static std::vector<Bone> BONE_; struct Barn { v3 c; float r, h, a; }; static std::vector<Barn> BARN_; static v3 BL0 = {0, 0, 0};
// where on the ground nothing will be laid: the picture's rim, between the cards' places and the purse; k counts, j tells one use from another
static v3 fl_free(int k, int j) { static const float R[][4] = {{250, 10, 480, 190}, {1230, 0, 330, 180}, {-330, 60, 330, 300}, {240, 730, 240, 130}, {1120, 730, 90, 60}, {1620, 200, 330, 600}, {-330, 520, 270, 420}}; const float *q = R[k % 7]; return fl_at(q[0] + q[2] * RND(k + SEED * 17, j), q[1] + q[3] * RND(k + SEED * 17, j + 1)); }
''')
r('  // blood, laid round one place in metres','''  for (int i = 0; i < BONES; i++) { v3 c = fl_free(i, 101); float t = RND(i + SEED, 103) * 6.28f, l = i % 5 == 0 ? .085f : .022f + .020f * RND(i, 104), r = i % 5 == 0 ? .0095f : .0052f + .003f * RND(i, 105), y = fl_groundY(c.x, c.z) + r * .7f; v3 d = V(cosf(t) * l, .004f * (RND(i, 106) - .5f), sinf(t) * l); BONE_.push_back({V(c.x, y, c.z) - d, V(c.x, y, c.z) + d, r, i % 3 == 1 ? .2f : 1.f}); }
  for (int i = 0; i < BARN; i++) { v3 c = fl_free(i, 111); int n = 7 + (int)(9 * RND(i, 113)); for (int j = 0; j < n; j++) { float a = 2.4f * j, q = .0135f * sqrtf((float)j) * (1 + .3f * RND(j, 114)), k = .0065f + .0065f * RND(i * 31 + j, 115); v3 e = V(c.x + cosf(a) * q * 1.7f, 0, c.z + sinf(a) * q); e.y = fl_groundY(e.x, e.z); BARN_.push_back({e, k, k * (.8f + .5f * RND(j, 116)), 6.28f * RND(j, 117)}); } }
  // blood, laid round one place in metres''')
r('  static const float SH[5][8][3] = {','  BL0 = b;\n  static const float SH[5][8][3] = {')
r('''drop(q[0], q[1], q[2], 1.f, 0); NPOOL++; }
''','''drop(q[0], q[1], q[2], 1.f, 0); NPOOL++; }
  if (BLOOD == 1) for (int i = 0; i < 22; i++) { float u = i / 21.f, x = .10f - .48f * u; drop(x, .026f - .060f * u + .020f * (RND(i, 48) - .5f), (.068f - .040f * u) * (.75f + .5f * RND(i, 49)), 1.f, 0); NPOOL++; }     // dragged: one smear, not beads
''')
r('* (.80f + .20f * ss(-.016f, -.002f, d)); return k','''* (.60f + .40f * ss(-.003f, -.024f, d) + .30f * ss(-.0045f, -.0015f, d) * ss(.001f, -.0015f, d)) * (.88f + .12f * ns(p * 15.f));      // thin at the rim, a dark line where it dried
#if BLOOD == 1
  { float ct = cosf(TURN), st = sinf(TURN), dx = p.x - BL0.x, dz = p.z - BL0.z, u = dx * ct + dz * st, v = -dx * st + dz * ct; k *= 1 - .85f * ss(-.02f, -.30f * SIZE, u) * ss(-.10f, .32f, ns(V(u * 2.2f, 7, v * 85.f)) + .4f * ns(V(u * 7.f, 2, v * 160.f))); }      // the smear runs dry
#endif
  return k''')
r('v3 q = V(p.x, 0, p.z); float a = fbm(q * 19.f, 4) * .0042f + .0011f * ns(q * 160); v3 r = V(q.x * .82f + q.z * .57f, 0, q.z * .82f - q.x * .57f); if (PITS > 0) a += .0011f * sinf(r.x * 210 + 9 * ns(q * 7)) * ss(.0f, .4f, ns(q * 3.3f + V(4, 0, 4)));','v3 q = OWN(p); float a = fbm(q * 9.f, 3) * .0030f + .00030f * ns(q * 120.f);')      # no tool marks: where light grazed them they were worms
r('return a * CLOSE; }','return a * CLOSE * BUMP; }')
r('static float fl_grain(v3 p)','#define OWN(p) V((p).x + SEED * 1.37f, 0, (p).z + SEED * .71f)      // every room its own cracks and stains\nstatic float fl_grain(v3 p)')
r('v3 q = V(p.x, 0, p.z); return ss(.10f','v3 q = OWN(p); return ss(.10f')
r('* .85f); v3 q = V(p.x, 0, p.z); float f','* .85f); v3 q = OWN(p); float f')
r('else { room_surf(s); if (id != WATER_ID && s.wet > 0) s.wet *= GLOSS; fl_closeup(s);','''else { room_surf(s); if (id != WATER_ID && s.wet > 0) s.wet *= GLOSS; fl_closeup(s);
    if (MOULD > 0 && id != WATER_ID) { v3 q = OWN(p); float f = fbm(q * 2.1f, 4) + .16f * ns(q * 26.f) + .10f * ns(q * 90.f), m = MOULD * ss(.10f, .34f, f), h = ns(q * 48.f) + .6f * ns(q * 130.f); s.al = mix3(s.al, mix3(hex(0x2b3325), hex(0xa3ab8c), sat(.30f + .55f * ss(.16f, .5f, f) + .35f * h)), .85f * m); s.ln *= 1 - .7f * m; s.wet *= 1 - m; s.n = nrm(s.n + V(ns(q * 70.f), 0, ns(q * 70.f + V(3, 0, 8))) * (.35f * m)); }
    if (PUDDLE > 0 && id != WATER_ID) { float k = PUDDLE * ss(-.004f, -.011f, p.y - FLOOR_Y + .004f * ns(p * 3.f)); s.al = mix3(s.al, s.al * .40f + V(.012f, .022f, .026f), k); s.wet = mixf(s.wet, .9f, k); s.gl = mixf(s.gl, 90, k); s.ln *= 1 - k; s.n = nrm(mix3(s.n, V(0, 1, 0), k)); }''')
r('  else if (id >= Q_THING','''  else if (id == Q_BONE) { s.al = mix3(hex(0x5e5138), hex(0xb7ab8a), .55f + .5f * ns(p * 24.f)) * (1 + .18f * ns(p * 120.f)); s.wet = .1f; float g = fr((p.x + p.z) * 160 + 2 * ns(p * 40.f)); s.ln = .25f * ss(.12f, .04f, fminf(g, 1 - g)) * ss(.1f, .4f, ns(p * 30.f)); return; }
  else if (id == Q_BARN) { s.al = mix3(hex(0x5c625a), hex(0xb4b3a0), .5f + .4f * ns(p * 60.f) + .3f * (s.n.y - .5f)); s.wet = .1f; return; }
  else if (id >= Q_THING''')
r('s.id = id; s.p = p; s.al = s.al * 1.15f;','s.id = id; s.p = p; s.wet *= GLOSS; s.gv = V(0, 0, 0); s.em = V(0, 0, 0);')
r('put(h, box(q, c.h, c.h.y * .3f) - .22f * c.h.y * ns(q * 70), Q_CHIPM);','{ float g = c.a * 5, w = cosf(g) * .8f, u = sinf(g) * .8f; put(h, fmaxf(fmaxf(box(q, c.h, c.h.y * .15f), (q.x * w + q.z * u + q.y * .6f) - c.h.x * .55f), (-q.x * u + q.z * w * .8f + q.y * .4f) - c.h.z * .70f) - .16f * c.h.y * ns(q * 90), Q_CHIPM); }')
r('  if (p.y > FLOOR_Y + .20f) put(h, p.y - FLOOR_Y - .14f, Q_CHIPM);','''  if (p.y < FLOOR_Y + .12f) { for (auto &b : BONE_) { v3 m = (b.a + b.b) * .5f; float R = len(b.b - b.a) * .5f + b.r * 2.2f, r = len(p - m); if (r > R + .03f) { put(h, r - R, Q_BONE); continue; } v3 ab = b.b - b.a; float t = clampf(dot(p - b.a, ab) / dot(ab, ab), 0, 1), w = b.r * (.62f + .10f * sinf(t * 9)), d = len(p - (b.a + ab * t)) - w; v3 sd = nrm(cross(ab, V(0, 1, 0))) * (b.r * .62f); for (int e = 0; e < 2; e++) { v3 c = e ? b.b : b.a; float kr = b.r * (e ? .95f * b.k : .85f); if (kr > .002f) { d = smin(d, len(p - c - sd) - kr, b.r * .6f); d = smin(d, len(p - c + sd) - kr * .85f, b.r * .6f); } } put(h, (d + .0006f * ns(p * 90.f)) * .85f, Q_BONE); }
    for (auto &b : BARN_) { v3 q = p - b.c; float R = len(q), M = b.r * 1.6f; if (R > M + .02f) { put(h, R - M, Q_BARN); continue; } float an = atan2f(q.z, q.x), rr = len2(q.x, q.z), t = sat(q.y / b.h), ri = 1 + .10f * sinf(an * 6 + b.a) + .05f * sinf(an * 13); float d = fmaxf(rr - b.r * ri * (1 - .52f * t), q.y - b.h); float ca = cosf(b.a), sa = sinf(b.a), u = q.x * ca + q.z * sa, v = -q.x * sa + q.z * ca; d = fmaxf(d, -(len2(u / 1.5f, v) - b.r * .24f + .5f * fmaxf(0, b.h * .4f - q.y))); put(h, d * .6f, Q_BARN); } }
  if (p.y > FLOOR_Y + .20f) put(h, p.y - FLOOR_Y - .14f, Q_CHIPM);''')
r('float b = fl_blood(p), low = fl_hollow(p), ln = s.ln;','float b = fl_blood(p), low = fl_hollow(p), ln = s.ln, dry = SINK > 0 || TREAD > 0 ? 1.f : ss(-.085f, -.055f, p.y - FLOOR_Y); b *= dry; SOAK *= dry;')
r('{260, -60, 1.9f, 5, 1}, ','{180, -70, 1.75f, 3, 1}, '); r('{620, 60, 2.7f, 2, 0}','{640, 40, 2.7f, 1, 0}')      # fewer steps in one knot
r('smin(len2((u - .004f) / .049f, (v - .050f) / .084f) - 1, len2(u / .036f, (v + .088f) / .046f) - 1, .5f), len2(u / .033f, (v + .02f) / .11f) - 1, .25f)','smin(len2((u - .003f) / .050f, (v - .046f) / .088f) - 1, len2(u / .041f, (v + .086f) / .050f) - 1, .5f), len2(u / .039f, (v + .02f) / .11f) - 1, .3f)')
if bad: print('NOT FOUND', bad)
else: open(p,'w').write(s); print('ok')
