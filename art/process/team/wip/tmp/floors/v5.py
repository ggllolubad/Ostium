import json
bad=[]
def ed(p,rs):
    s=open(p).read()
    for a,b in rs:
        if s.count(a)!=1: bad.append((p[-20:],s.count(a),a[:80])); continue
        s=s.replace(a,b)
    return s
O='/home/claude/ostium/'
F=O+'art/party/scenes/floors/floor.h'
s=ed(F,[
 ('#ifndef CRACK\n','#ifndef LEAVES\n#define LEAVES 0\n#endif\n#ifndef GRASS\n#define GRASS 0\n#endif\n#ifndef ROOTS\n#define ROOTS 0\n#endif\n#ifndef HEAPS\n#define HEAPS 0\n#endif\n#ifndef PEBS\n#define PEBS 0\n#endif\n#ifndef POND\n#define POND 0\n#endif\n#ifndef SILT_\n#define SILT_ 0.f\n#endif\n#ifndef HUSKS\n#define HUSKS 0\n#endif\n#ifndef FLAGS_\n#define FLAGS_ 0\n#endif\n#ifndef CRACK\n'),
 ('// CRACK 0..1:','// LEAVES, GRASS, ROOTS, HEAPS (molehills), PEBS (wet stones), HUSKS (a grub\'s case and its threads): how many lie there; POND 1: black water with a lily pad at the right; SILT_ 0..1: loam trodden over the ground; FLAGS_ 1: a path of field stones\n// CRACK 0..1:'),
 ('Q_BONE, Q_BARN, Q_THING };','Q_BONE, Q_BARN, Q_LEAF, Q_GRASS, Q_ROOT, Q_HEAP, Q_PEB, Q_PAD, Q_HUSK, Q_SILK, Q_SILT, Q_FLAG, Q_POND, Q_THING };'),
 ('  for (int i = 0; i < BONES; i++)','  fl_strew();\n  for (int i = 0; i < BONES; i++)'),
 ('  for (int i = 0; i < NF[BLOOD]; i++) { float u = RND(i, 41), v = RND(i, 42), w = RND(i, 44);','  const int M_ = SEED * 131;      // no two rooms the same spatter\n  for (int i = 0; i < NF[BLOOD]; i++) { float u = RND(i + M_, 41), v = RND(i + M_, 42), w = RND(i + M_, 44);'),
 # prints: smaller, the heel in deeper than the toe, a crumbled rim
 ('sd * .075f, FLOOR_Y, z - sinf(g) * sd * .075f)','sd * .060f, FLOOR_Y, z - sinf(g) * sd * .060f)'),
 ('float l = (W[k][4] ? .40f : .27f)','float l = (W[k][4] ? .30f : .20f)'),
 ('i < (int)W[k][3]; i++) { float sd','i < (int)W[k][3] * 3 / 2; i++) { float sd'),
 ('float u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c;','float u = (dx * b.c - dz * b.s) * 1.42f, v = (dx * b.s + dz * b.c) * 1.42f;'),
 ('* (.78f + .22f * ss(.02f, .14f, fabsf(v - .02f))); best += in - .30f * ss(.75f, .25f, d) * ss(.05f, .22f, d);','* (.62f + .50f * ss(.02f, -.09f, v) + .10f * ns(o * 60.f) - .16f * ss(.018f, .006f, fabsf(v + .038f))); best += in - (.34f + .40f * ns(o * 48.f)) * ss(.85f, .25f, d) * ss(.03f, .20f, d);'),
 ('if (TREAD > 0) s.al = s.al * (1 - .10f * sat(fl_print(p)));','if (TREAD > 0) { s.al = s.al * (1 - .10f * sat(fl_print(p))) * (1 + .06f * ns(p * 170.f)); s.n = nrm(s.n + V(ns(p * 75.f) + .7f * ns(p * 170.f), 0, ns(p * 75.f + V(5, 0, 9)) + .7f * ns(p * 170.f + V(2, 0, 6))) * .13f); }'),
 ('static H map(v3 p) { H h = room_map(p);','''static H map(v3 p) { H h = room_map(p);
#if FLAGS_
  if (!LIGHT && p.y < FLOOR_Y + .25f && h.d < .08f) { float o = fl_flag(p); put(h, (p.y - FLOOR_Y - o) * .75f, Q_FLAG); }
#endif
  if (SILT_ > 0 && !LIGHT && p.y < FLOOR_Y + .25f && h.d < .08f) { v3 q = V(p.x + SEED * 1.37f, 0, p.z + SEED * .71f); put(h, (p.y - FLOOR_Y - SILT_ * (.050f * fbm(q * 2.1f, 4) + .004f * ns(q * 30.f)) + .006f) * .8f, Q_SILT); }
#if POND
  if (!LIGHT && p.y < FLOOR_Y + .25f && h.d < .3f) { float k = fl_pond(p), sh = .11f * ss(.10f, -.05f, k) ; h.d = smax(h.d, -k * .6f - .0f * sh, .05f); put(h, p.y - FLOOR_Y + .034f + .0006f * ns(V(p.x * 30, 0, p.z * 30)), Q_POND); }
#endif'''),
 ('static H fl_props(v3 p) { H h = {99, 0};','''static float fl_item(v3 p, int &best);
static H fl_props(v3 p) { H h = {99, 0};'''),
 ('  if (p.y < FLOOR_Y + .12f) { for (auto &b : BONE_)','  if (!ITM.empty()) { int b = -1; float d = fl_item(p, b); put(h, d, b < 0 ? Q_CHIPM : ITM[b].k); }\n  if (p.y < FLOOR_Y + .12f) { for (auto &b : BONE_)'),
 ('  else if (id == Q_BARN)','''  else if (id >= Q_LEAF && id <= Q_POND) { fl_itemsurf(s); }
  else if (id == Q_BARN)'''),
 ('static float fl_blood(v3 p) {','''FL_ITEMS
static float fl_blood(v3 p) {'''),
])
ITEMS=r'''// ---- small things strewn about, kept in a grid of 10 cm so that many cost little
struct Itm { int k; v3 c; float r, a, s; v3 p0, p1; float r0, r1; }; static std::vector<Itm> ITM; static std::vector<std::vector<int>> CELL_; static float GX_ = 0, GZ_ = 0; static int GW_ = 0, GH_ = 0;
static void fl_put(const Itm &i, v3 a, v3 b, float m) { ITM.push_back(i); int id = (int)ITM.size() - 1, n = 1 + (int)(len(b - a) / .05f); int lx = -9, lz = -9; for (int k = 0; k <= n; k++) { v3 c = a + (b - a) * (k / (float)n); for (int z = (int)floorf((c.z - m - .05f - GZ_) * 10); z <= (int)floorf((c.z + m + .05f - GZ_) * 10); z++) for (int x = (int)floorf((c.x - m - .05f - GX_) * 10); x <= (int)floorf((c.x + m + .05f - GX_) * 10); x++) if (x >= 0 && z >= 0 && x < GW_ && z < GH_) { auto &v = CELL_[z * GW_ + x]; if (v.empty() || v.back() != id) v.push_back(id); } } (void)lx; (void)lz; }
static void fl_tube(int kind, v3 a, v3 b, float r0, float r1, float s) { fl_put({kind, (a + b) * .5f, len(b - a) * .5f + r0, 0, s, a, b, r0, r1}, a, b, r0 + .01f); }
static float fl_leafh(v3 q, float L, float s, float &t) { t = q.x / (2 * L) + .5f; float y0 = (.10f + .12f * s) * q.x * q.x / L + .16f * fabsf(q.z) + .05f * L * sinf(t * 7 + s * 9); return y0; }
static float fl_item(v3 p, int &best) { best = -1; if (p.y > FLOOR_Y + .16f) return p.y - FLOOR_Y - .12f; int x = (int)floorf((p.x - GX_) * 10), z = (int)floorf((p.z - GZ_) * 10); float d = .045f; if (x < 0 || z < 0 || x >= GW_ || z >= GH_) return d;
  for (int i : CELL_[z * GW_ + x]) { const Itm &m = ITM[i]; float e = 9;
    if (m.k == Q_ROOT || m.k == Q_SILK || m.k == Q_GRASS) { v3 pa = p - m.p0, ba = m.p1 - m.p0; float h = clampf(dot(pa, ba) / dot(ba, ba), 0, 1); v3 q = pa - ba * h; float r = mixf(m.r0, m.r1, h); if (m.k == Q_ROOT) { v3 w = p * 60.f; r += r * (.16f * ns(V(p.x * 22, p.y * 60, p.z * 22)) + .07f * ns(w)); e = (len(q) - r) * .75f; } else if (m.k == Q_GRASS) e = (len2(len2(q.x, q.z), q.y * 1.4f) - r) * .7f; else e = len(q) - r; }
    else { v3 q = p - m.c; float R = len(q); if (R > m.r * 1.3f + .03f) { e = R - m.r * 1.25f; if (e < d) { d = e; best = i; } continue; } float c = cosf(m.a), s = sinf(m.a); q = V(q.x * c + q.z * s, q.y, -q.x * s + q.z * c);
      if (m.k == Q_LEAF) { float t, y0 = fl_leafh(q, m.r, m.s, t), tt = clampf(t, 0, 1), w = m.r * (.44f + .16f * m.s) * powf(fmaxf(sinf(3.1416f * powf(tt, .8f)), 0), .7f) * (1 + .10f * sinf(tt * 38 + m.s * 9)); float bl = fmaxf(fmaxf(fabsf(q.z) - w, fabsf(q.y - y0) - .0008f), fabsf(q.x) - m.r); v3 st = q - V(-m.r * 1.2f, 0, 0); e = fminf(bl, fmaxf(len2(q.y - y0, q.z) - .0010f, fabsf(q.x + m.r * 1.05f) - m.r * .25f)) * .55f; (void)st; }
      else if (m.k == Q_HEAP) { float rr = len2(q.x, q.z) / m.r + .10f * ns(p * 9.f), H = m.r * .46f * expf(-sq(rr / .52f)); Vo v = voro(p * 34.f), v2_ = voro(p * 74.f); float cl = .012f * (1 - ss(.0f, .55f, v.a)) * v.r + .005f * (1 - ss(0, .5f, v2_.a)); e = (q.y - H - cl * ss(1.0f, .55f, rr) + .035f * ss(.62f, .98f, rr)) * .5f; }
      else if (m.k == Q_PEB) { v3 u = V(q.x / 1.25f, q.y / .55f, q.z); e = (len(u) - m.r * (.78f + .10f * ns(p * 14.f + V(m.s * 9, 0, 0)))) * .5f; }
      else if (m.k == Q_PAD) { float rr = len2(q.x, q.z), an = atan2f(q.z, q.x), edge = m.r * (1 + .02f * sinf(an * 7) + .012f * sinf(an * 19)), y0 = .006f + .016f * ss(.86f, 1.f, rr / m.r) + .0015f * cosf(an * 16) * rr / m.r; e = fmaxf(fmaxf(rr - edge, fabsf(q.y - y0) - .0013f), rr * sinf(clampf(.20f - fabsf(an), -1.5f, 1.5f))) * .55f; }
      else if (m.k == Q_HUSK) { float t = q.x / m.r; float rb = m.r * .40f * sqrtf(fmaxf(.02f, 1 - .85f * t * t)) * (1 + .07f * sinf(t * 21)); v3 u = V(q.x, q.y - m.r * .20f, q.z); float o = fmaxf(len2(u.y, u.z) - rb, fabsf(q.x) - m.r * .98f), sh = fmaxf(o, -(len2(u.y, u.z) - rb + .0045f)); float cut = (u.y - m.r * (.18f - .75f * ss(-.35f, .9f, t)) - .012f * ns(p * 46.f) - .006f * ns(p * 110.f)) * .8f; e = fmaxf(sh, cut) * .6f; } }
    if (e < d) { d = e; best = i; } }
  return d; }
static float fl_flag(v3 p) { v3 q = V(p.x + SEED * .37f, 0, p.z + SEED * .71f); q.x += .03f * ns(q * 6.f); q.z += .03f * ns(q * 6.f + V(3, 0, 8)); Vo v = voro(q * 3.1f); float e = v.b - v.a + .05f * ns(q * 22.f), pt = ss(-.35f, .15f, ns(q * .9f) + .55f); return -.030f + pt * (.034f + .012f * (v.r - .5f)) * ss(.05f, .13f, e) + .0022f * ns(q * 30.f) + .0010f * ns(q * 80.f); }
static float fl_pond(v3 p) { v3 c = fl_at(1640, 60); return len2((p.x - c.x) * .72f, p.z - c.z) - .40f - .07f * ns(V(p.x * 3.1f, 1, p.z * 3.1f)) - .020f * ns(V(p.x * 11, 1, p.z * 11)); }
static void fl_strew() { v3 a = fl_at(-420, -TOP - 20), b = fl_at(2020, 1140); GX_ = a.x - .1f; v3 a2 = fl_at(2020, -TOP - 20); GZ_ = b.z - .1f; GW_ = (int)((a2.x - a.x + .3f) * 10) + 1; GH_ = (int)((a.z - b.z + .3f) * 10) + 1; CELL_.assign((size_t)GW_ * GH_, {}); auto gy = [](v3 c) { return fl_groundY(c.x, c.z); }; const int S = SEED;
  for (int i = 0; i < LEAVES; i++) { v3 c = fl_at(-400 + 2400 * RND(i + S, 201), -TOP + (1125 + TOP) * RND(i + S, 202)); if (POND && fl_pond(c) < .02f) continue; float L = .013f + .015f * RND(i, 203); c.y = gy(c) + .0025f; fl_put({Q_LEAF, c, L, RND(i + S, 204) * 6.28f, RND(i, 205)}, c, c, L * 1.4f); }
  for (int i = 0; i < GRASS; i++) { v3 c = i % 3 ? fl_at(-400 + 2400 * RND(i + S, 211), -TOP + (1125 + TOP) * RND(i + S, 212)) : fl_free(i, 211); bool mid = i % 3 != 0; float h = (mid ? .016f : .040f) * (.7f + .6f * RND(i, 213)); c.y = gy(c); int n = mid ? 4 : 9; for (int j = 0; j < n; j++) { float g = 6.28f * (j + .6f * RND(i * 11 + j, 214)) / n, l = h * (.6f + .7f * RND(i * 11 + j, 215)); v3 m = c + V(cosf(g) * l * .45f, l * .62f, sinf(g) * l * .45f), e = c + V(cosf(g) * l * 1.15f, l * (.55f - .35f * RND(j, 216)), sinf(g) * l * 1.15f); float s = RND(i * 11 + j, 217); fl_tube(Q_GRASS, c, m, .0017f, .0014f, s); fl_tube(Q_GRASS, m, e, .0014f, .0004f, s); } }
  static const float RT[][5] = {{-420, 330, .10f, .95f, .030f}, {300, -160, -.55f, .80f, .024f}, {1980, 250, 3.35f, .70f, .026f}, {-420, 860, -.12f, .62f, .020f}, {2020, 700, 2.85f, .62f, .022f}, {1150, -160, -1.1f, .45f, .017f}};      // where a root comes into the picture, which way, how far, how thick
  for (int i = 0; i < ROOTS && i < 6; i++) { v3 c = fl_at(RT[i][0], RT[i][1]); float g = RT[i][2], L = RT[i][3], r = RT[i][4]; int n = 11; v3 q = c; q.y = gy(c) + r * .1f; for (int j = 1; j <= n; j++) { float t = j / (float)n; g += .55f * (RND(i * 17 + j + S, 221) - .5f); v3 e = q + V(cosf(g), 0, sinf(g)) * (L / n); e.y = gy(e) + r * (1 - t) * (.35f * sinf(j * 1.3f + i) - .05f) - .004f * t; fl_tube(Q_ROOT, q, e, r * (1.05f - .85f * (t - 1.f / n)), r * (1.05f - .85f * t), RND(i, 222)); if (j == 4 || j == 7) { float g2 = g + (j == 4 ? .9f : -.8f), r2 = r * .42f; v3 w = q; for (int k = 0; k < 5; k++) { g2 += .5f * (RND(i * 31 + k + j, 223) - .5f); v3 z = w + V(cosf(g2), 0, sinf(g2)) * (L * .07f); z.y = gy(z) + r2 * .1f * (4 - k); fl_tube(Q_ROOT, w, z, r2 * (1 - .17f * k), r2 * (.83f - .17f * k), RND(i, 222)); w = z; } } q = e; } }
  static const float HP[][3] = {{330, 95, .190f}, {1600, 830, .150f}, {-160, 760, .125f}, {1760, 30, .13f}}; for (int i = 0; i < HEAPS && i < 4; i++) { v3 c = fl_at(HP[i][0], HP[i][1]); c.y = gy(c) - .006f; fl_put({Q_HEAP, c, HP[i][2], RND(i, 231) * 6, RND(i, 232)}, c, c, HP[i][2] * 1.3f); for (int j = 0; j < 46; j++) { float g = RND(i * 50 + j, 233) * 6.28f, R = HP[i][2] * (.75f + .9f * sq(RND(i * 50 + j, 234))), k = .0035f + .008f * powf(RND(i * 50 + j, 235), 3); v3 e = c + V(cosf(g) * R, 0, sinf(g) * R); e.y = gy(e) + k * .25f; fl_put({Q_PEB, e, k, g, 2.f + RND(j, 236)}, e, e, k * 1.4f); } }
  for (int i = 0; i < PEBS; i++) { v3 c; if (POND) { float g = 6.28f * RND(i, 241), R = .36f + .22f * RND(i, 242); v3 o = fl_at(1640, 60); c = o + V(cosf(g) * R / .72f, 0, sinf(g) * R); } else c = fl_free(i, 241); float r = .016f + .040f * sq(RND(i, 243)); c.y = gy(c) + r * .06f; fl_put({Q_PEB, c, r, 6.28f * RND(i, 244), RND(i, 245)}, c, c, r * 1.4f); }
#if POND
  { v3 c = fl_at(1560, 75); c.y = FLOOR_Y - .036f; fl_put({Q_PAD, c, .105f, 2.4f, .5f}, c, c, .13f); c = fl_at(1810, 160); c.y = FLOOR_Y - .036f; fl_put({Q_PAD, c, .070f, 4.4f, .2f}, c, c, .09f); }
#endif
  static const float HK[][4] = {{400, 90, .125f, .5f}, {1690, 600, .100f, 2.2f}, {-150, 800, .11f, -.6f}}; for (int i = 0; i < HUSKS && i < 3; i++) { v3 c = fl_at(HK[i][0], HK[i][1]); c.y = gy(c) + .010f; fl_put({Q_HUSK, c, HK[i][2], HK[i][3], RND(i, 251)}, c, c, HK[i][2] * 1.2f); for (int j = 0; j < 15; j++) { float g = 6.28f * RND(i * 20 + j, 252), R = HK[i][2] * (1.2f + 2.4f * RND(i * 20 + j, 253)); v3 e = c + V(cosf(g) * R, 0, sinf(g) * R * .8f), st = c + V(cosf(g) * HK[i][2] * .45f, .012f, sinf(g) * HK[i][2] * .35f); e.y = gy(e) + .0012f; v3 pr = st; for (int k = 1; k <= 5; k++) { float t = k / 5.f; v3 q = st + (e - st) * t; q.x += .012f * sinf(t * 7 + j); q.y = mixf(st.y, gy(q) + .0014f, sqrtf(t)); fl_tube(Q_SILK, pr, q, .0011f, .0010f, .5f); pr = q; } } } }
static void fl_itemsurf(Sf &s) { v3 p = s.p; int id = s.id;
  if (id == Q_SILT) { v3 q = V(p.x + SEED * 1.37f, 0, p.z + SEED * .71f); float n = fbm(q * 5.f, 4); s.al = mix3(hex(0x231c16), hex(0x4e4232), .5f + .7f * n) * (1 + .22f * ns(q * 60.f) + .16f * ns(q * 170.f)); s.al = mix3(s.al, hex(0x4a5a2c), .55f * ss(.12f, .40f, fbm(q * 3.3f + V(5, 0, 2), 4) + .14f * ns(q * 50.f))); s.wet = .10f; s.ln = 0; s.n = nrm(s.n + V(ns(q * 66.f), 0, ns(q * 66.f + V(3, 0, 7))) * .22f); return; }
  if (id == Q_FLAG) { v3 q = V(p.x + SEED * .37f, 0, p.z + SEED * .71f); q.x += .03f * ns(q * 6.f); q.z += .03f * ns(q * 6.f + V(3, 0, 8)); Vo v = voro(q * 3.1f); float n = fbm(q * 7.f, 4); s.al = mix3(hex(0x4c4a40), hex(0x8a8468), .25f + .5f * v.r + .5f * n) * (1 + .12f * ns(q * 90.f)); s.al = mix3(s.al, hex(0x5c6a38), .6f * ss(.10f, .38f, fbm(q * 4.f + V(2, 0, 7), 4) + .15f * ns(q * 44.f))); s.wet = .12f; s.gl = 18; return; }
  if (id == Q_POND) { float k = fl_pond(p); s.al = mix3(hex(0x0c1210), hex(0x2a3322), ss(-.10f, .02f, k)) * (1 + .3f * ns(p * 5.f)); s.wet = 1.6f; s.gl = 60; s.n = nrm(V(.05f * ns(p * 16.f), 1, .05f * ns(p * 16.f + V(4, 0, 4)))); s.gv = V(.020f, .024f, .030f) * (1 + ns(V(p.x * 2, 0, p.z * 5))); s.ln = 0; return; }
  int i = -1; fl_item(p, i); if (i < 0) return; const Itm &m = ITM[i]; v3 q = p - m.c; float c = cosf(m.a), sn = sinf(m.a); q = V(q.x * c + q.z * sn, q.y, -q.x * sn + q.z * c); s.wet = .1f; s.gl = 18; s.ln = 0;
  if (id == Q_LEAF) { static const uint32_t C[] = {0x5e4426, 0x7a5a2c, 0x3a2c1c, 0x4c5830, 0x8a6a30, 0x2e3a22}; float t = q.x / (2 * m.r) + .5f; s.al = hex(C[(int)(m.s * 599) % 6]) * (.85f + .5f * ns(p * 60.f)); s.al = mix3(s.al, s.al * .5f, .7f * ss(.25f, .5f, ns(p * 90.f + V(m.s * 9, 0, 0)))); float rib = fr(t * 7 + fabsf(q.z) / m.r * 2.2f); s.ln = fmaxf(.7f * ss(.0011f, .0004f, fabsf(q.z)), .35f * ss(.10f, .03f, fminf(rib, 1 - rib))); s.wet = .25f; }
  else if (id == Q_GRASS) s.al = mix3(hex(0x3c4a22), hex(0x9a9250), .25f + .8f * m.s) * (.7f + .5f * ss(0, .03f, p.y - FLOOR_Y));
  else if (id == Q_ROOT) { v3 ax = nrm(m.p1 - m.p0); float al = dot(p, ax), ac = dot(p, nrm(cross(ax, V(0, 1, 0)))) * 130 + 2.2f * ns(p * 14.f), f = fr(ac * .5f); s.al = mix3(hex(0x2e2219), hex(0x7a6248), .5f + .5f * ns(p * 20.f) + .25f * s.n.y) * (1 + .15f * ns(p * 90.f)); s.ln = .55f * ss(.16f, .04f, fminf(f, 1 - f)) * ss(-.25f, .2f, ns(V(al * 24, ac * .3f, 2))); s.wet = .15f; }
  else if (id == Q_HEAP) { Vo v = voro(p * 34.f); s.al = mix3(hex(0x1e1510), hex(0x5a432e), .30f + .45f * v.r + .4f * ns(p * 26.f)) * (1.1f - .5f * ss(.1f, .6f, v.a)); s.wet = .15f; }
  else if (id == Q_PEB) { bool crumb = m.s > 1.5f; s.al = crumb ? mix3(hex(0x1e1510), hex(0x54402c), .4f + .6f * ns(p * 90.f)) : mix3(hex(0x2c302e), hex(0x7a7a6e), .30f + .5f * m.s + .4f * fbm(p * 26.f, 3)); s.wet = crumb ? .1f : 1.1f; s.gl = 34; if (!crumb) s.al = mix3(s.al, hex(0x46562c), .6f * ss(.15f, .4f, ns(p * 22.f)) * ss(.3f, .9f, s.n.y)); }
  else if (id == Q_PAD) { float an = atan2f(q.z, q.x), rr = len2(q.x, q.z) / m.r, f = fr(an * 16 / 6.28318f); s.al = mix3(hex(0x35481f), hex(0x71803a), .45f + .5f * ns(p * 24.f) + .2f * rr); s.al = mix3(s.al, hex(0x6a4a26), .75f * ss(.80f, 1.f, rr + .12f * ns(p * 40.f))); s.al = mix3(s.al, hex(0x4c3a1c), .8f * ss(.36f, .5f, ns(p * 34.f))); s.ln = .4f * ss(.09f, .03f, fminf(f, 1 - f)) * ss(.1f, .3f, rr); s.wet = .9f; s.gl = 40; }
  else if (id == Q_HUSK) { float t = q.x / m.r, f = fr(t * 21 / 6.28318f); s.al = mix3(hex(0x7c6238), hex(0xc8b484), .45f + .5f * ns(p * 30.f)) * (1 + .12f * ns(p * 110.f)); s.al = mix3(s.al, hex(0x4e3c1e), .55f * ss(.2f, .5f, ns(p * 13.f + V(3, 3, 0)))); s.ln = .45f * ss(.14f, .04f, fminf(f, 1 - f)); s.wet = .5f; s.gl = 30; if (dot(s.n, V(q.x * 0, p.y - m.c.y - m.r * .2f, 0)) < 0 && s.n.y > .1f) s.al = s.al * V(.40f, .32f, .24f); }
  else if (id == Q_SILK) { s.al = hex(0xb8b4a2) * (.8f + .3f * ns(p * 40.f)); s.wet = .2f; } }
'''
s=s.replace('FL_ITEMS\n',ITEMS+'\n')
s=s.replace('static void fl_boots();\n','static void fl_boots(); static void fl_strew();\n',1)
P=O+'tools/art/spoils_floors.py'
g='''static void gild(Sf &s, float g, float w) { v3 p = s.p; float e = g + w * (.16f * ns(p * 27.f) + .10f * ns(p * 70.f)); if (e > w * 1.25f) return; float gone = ss(.30f, .37f, ns(p * 2.1f + V(7, 0, 3)) + .22f * ns(p * 9.f) + .10f * ns(p * 31.f)), worn = ss(-.10f, .42f, fbm(p * 6.f, 4) + .32f * ns(p * 24.f) + .40f * e / w - .10f), sc = fabsf(ns(V(p.x * 7 + p.z * 58, 3, p.z * 7 - p.x * 58))); v3 gr = s.al * .40f + hex(0x3a1c10) * .30f, gv = mix3(hex(0x3e2a10), hex(0xa07c38), .5f + .6f * fbm(p * 9.f, 3)); if (e < w) { s.al = mix3(mix3(gv, gr, .78f * worn), gr, gone); s.wet = mixf(1.9f * (1 - .75f * worn), .1f, gone); s.gl = 26; s.ln = .45f * ss(.06f, .015f, sc) * (1 - gone) * ss(-.1f, .3f, ns(p * 4.f)) + .55f * ss(.5f, .1f, fabsf(gone - .5f)) * (gone > .05f && gone < .95f); s.n = nrm(s.n + V(ns(p * 14.f), 0, ns(p * 14.f + V(3, 0, 9))) * .09f); } s.ln = fmaxf(s.ln, .70f * ss(.20f * w, .05f * w, fabsf(e - w)) * ss(-.40f, .10f, ns(p * 11.f))); }
static void giltSurf(Sf &s, float u'''
s2=ed(P,[
 ("'ss(.003f, .014f, e)) + .0007f * ns(V(x * 9, 2, z * 9))')]","'ss(.003f, .014f, e)) + .0007f * ns(V(x * 9, 2, z * 9))'),\n        ('sky_things.h', 'static void giltSurf(Sf &s, float u', "+repr(g)+")]       # gold let into stone, worn thin"),
 ("'mould', 'crack')","'mould', 'crack', 'silt_')"),
 ("'top', 'bones', 'barn')","'top', 'bones', 'barn', 'leaves', 'grass', 'roots', 'heaps', 'pebs', 'pond', 'husks', 'flags_')"),
 ("    r('i < 120 && t < tmax'","    r('  Sf s; s.p = o + rd * t;', '  for (int k = 0; k < 4; k++) { PX = t * pxk; t += map(o + rd * t).d * .9f; }      // right onto the ground: where the ray stopped a little short, slopes were covered with fine lines\\n  Sf s; s.p = o + rd * t;')\n    r('i < 120 && t < tmax'"),
])
J=json.load(open(O+'art/party/scenes/floors/rooms.json'))
def src(k): return open(O+f'art/party/scenes/room3/{J[k].get("room",k)}.cpp').read()
def up(k,**v): J[k].update(v)
def add(k,*e): J[k].setdefault('add',[]); J[k]['add']+=[list(x) for x in e]
import re
for k in ('sky_choir','sky_ruins','sky_throne'):
    m=re.search(r'if \(g < ([.\df]+) && ns\(p \* [.\df]+\) < [.\df]+\) giltSurf\(s, p\.x, p\.z, [.\df]+\); if \(g > [.\df]+ && g < [.\df]+\) s\.ln = [.\df]+;',src(k)); add(k,(m[0],f'gild(s, g, {m[1]});'))
add('sky_boss',('case GILT: giltSurf(s,','case GILT: if (id0 < 1000 && p.z < 9.5f && s.n.y > .6f) { float w2, c2 = chans(p.x, p.z, w2); paleSurf(s, Block{0, 9, .5f, .3f, 0, 0}, D, L); gild(s, fabsf(c2 - .3025f), .034f); break; } giltSurf(s,'))
g0=dict(close=.95,pits=.25)
up('garden_hedge',roots=6,leaves=170,grass=10,**g0); up('garden_heart',heaps=3,roots=2,leaves=20,**g0); up('garden_grove',flags_=1,grass=110,leaves=46,**g0); up('garden_walk',pond=1,pebs=34,silt_=.9,leaves=26,grass=26,**g0)
s3=src('garden_hedge'); m=re.search(r's\.ln = \.35f \* ss\(\.15f, \.05f, fminf\(f, 1 - f\)\)',s3); add('garden_hedge',(m[0],'s.ln = 0 * ss(.15f, .05f, fminf(f, 1 - f))'))
add('hive_comb',('float tr = trod(p); float o =','float tr = trod(p) * (.20f + .70f * ss(-.05f, .30f, ns(p * 1.7f))); float o ='))
for x in J['hive_comb']['add']:
    if 'tr *= .62f' in x[1]: x[1]='tr *= .20f + .70f * ss(-.05f, .30f, ns(p * 1.7f)); s.ln *= 1 - .5f * tr; s.gv = s.gv * (.6f * (1 - tr));'
up('hive_comb',close=.9,gloss=1.0)
add('hive_brood',('if (v.r > .80f) n += .07f','if (false) n += .07f'),('if (v.r > .80f && v.a < .32f) s.al','if (false) s.al')); up('hive_brood',husks=3,close=.95,pits=.3)
add('rime_boss',('int m = ice > .5f ? SNOW : CRUST;','int m = CRUST;')); add('silence_boss',('(p.y - snowH(p.x, p.z, p.y)) * .74f, SNOW)','(p.y - snowH(p.x, p.z, p.y) + .14f) * .74f, SNOW)')); add('spire_top',('bare = g - d; return fmaxf(g, d);','d -= .085f; bare = g - d; return fmaxf(g, d);'))
for k in J:
    if 'tread' in J[k]: J[k]['tread']=.017
for k,c in J.items():
    t=src(k)
    for a,b in c.get('add',[]):
        if t.count(a)!=1: bad.append((k,t.count(a),a[:70]))
        t=t.replace(a,b,1)
if bad: print(*bad,sep='\n')
else:
    open(F,'w').write(s); open(P,'w').write(s2); open(O+'art/party/scenes/floors/rooms.json','w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n'); print('ok')
