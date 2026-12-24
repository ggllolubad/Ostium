// floors/floor.h: the ground where the foes fell, looked down on (2026-12-23). tools/art/spoils_floors.py puts it at the foot of any room3 room: the room's own ground and lamps, a second
// camera, and what a fight leaves: chips, splinters, blood soaked in; LIGHT 1 draws a white card instead of the ground: how that place lights what lies there.
// The room's file is read with map -> room_map and surf -> room_surf. Settings (rooms.json): FX FZ the spot, metres; CLOSE how much grain the ground gets; SLIVERS, CHIPS how many; SOAKS how far blood
// spreads at its rim; THING the ruler's (its file, thing(), thinglay(), thingsurf()).
#pragma once
#ifndef CLOSE
#define CLOSE 1.f
#endif
#ifndef SLIVERS
#define SLIVERS 0
#endif
#ifndef CHIPS
#define CHIPS 90
#endif
#ifndef SOAKS
#define SOAKS .016f
#endif
// TOP: how far above the stage the picture reaches, stage px (a ruler's floor reaches higher: the view is lifted to his thing). BLOOD 0..4: the shape of the splash, TURN and SIZE of it;
// WET 0..1: thinned and carried off by water; SINK: how deep it melts into snow, metres
#ifndef TOP
#define TOP 125
#endif
#ifndef BLOOD
#define BLOOD 0
#endif
#ifndef TURN
#define TURN 0.f
#endif
#ifndef SIZE
#define SIZE 1.f
#endif
#ifndef WET
#define WET 0.f
#endif
#ifndef SINK
#define SINK 0.f
#endif
// GLOSS 0..1: how much of the room's wet shine is left (from above a wet floor is one white glare); TREAD: how deep the company's boots went in, metres (snow); SEED: every room its own chips
// LEAVES, GRASS, ROOTS, HEAPS (molehills), PEBS (wet stones), HUSKS (a grub's case and its threads): how many lie there; POND 1: black water with a lily pad at the right; SILT_ 0..1: loam trodden over the ground (green only where GRASS grows, blades hang over its edge); CRUMBS: loose crumbs of it; FLAGS_ 1: a path of field stones
// CRACK 0..1: hair cracks (none in snow, wood, moss, iron); CLOTHID: a stuff that never cracks nor has pits (the carpet)
// BUMP 0..1: how rough the ground is to the light (0: iron, ice); PUDDLE: water stands in the joints; BONES, BARN: how many small bones, clumps of barnacles; MOULD 0..1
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
#ifndef LEAVES
#define LEAVES 0
#endif
#ifndef GRASS
#define GRASS 0
#endif
#ifndef ROOTS
#define ROOTS 0
#endif
#ifndef HEAPS
#define HEAPS 0
#endif
#ifndef PEBS
#define PEBS 0
#endif
#ifndef POND
#define POND 0
#endif
#ifndef SILT_
#define SILT_ 0.f
#endif
#ifndef HUSKS
#define HUSKS 0
#endif
#ifndef FLAGS_
#define FLAGS_ 0
#endif
#ifndef CRUMBS
#define CRUMBS 0
#endif
#ifndef CRACK
#define CRACK 1.f
#endif
#ifndef CLOTHID
#define CLOTHID -1
#endif
#ifndef MOULD
#define MOULD 0.f
#endif
#ifndef TREAD
#define TREAD 0.f
#endif
#ifndef SEED
#define SEED 0
#endif
#ifndef WATER_ID
#define WATER_ID -1
#endif
#define CAMP 1.10f
#define CAMF 1400.f
#define CAMN .4f
enum { Q_WHITE = 900, Q_CHIPM, Q_SLIV, Q_BONE, Q_BARN, Q_LEAF, Q_GRASS, Q_ROOT, Q_HEAP, Q_PEB, Q_PAD, Q_HUSK, Q_SILK, Q_SILT, Q_FLAG, Q_POND, Q_THING };
static float RND(int i, int j) { return h1(i * 7 + 3, j * 13 + 5, 77); }
static float FLOOR_Y = 0;                                               // how high the ground lies there
static v3 CAMO = {FX, 1.4256f, FZ - .7264f};                            // the eye: 1.6 m off, looking down 63 degrees
struct Chip { v3 c, h; float a, b; int k; }; static std::vector<Chip> CHIPS_; struct Drop { float x, z, r, l, a; }; static std::vector<Drop> DROPS; static size_t NPOOL = 0;
static thread_local float JOINT = 9, SOAK = 0;
static float fl_groundY(float x, float z) { float y = FLOOR_Y + .35f; for (int i = 0; i < 70; i++) { float d = room_map(V(x, y, z)).d; if (d < .0005f) break; y -= d * .8f; if (y < FLOOR_Y - .5f) break; } return y; }
// the stage pixel (sx, sy) on the ground
static v3 fl_at(float sx, float sy) { v3 d = V((sx - 800) / CAMF, (500 - sy) / CAMF, 1); float c = cosf(CAMP), s = sinf(CAMP); d = V(d.x, d.y * c - d.z * s, d.y * s + d.z * c); return CAMO + d * ((FLOOR_Y - CAMO.y) / d.y); }
#ifdef THING
#include THING
#endif
static void fl_boots(); static void fl_strew();
static float fl_silt(v3 p) { v3 q = V(p.x + SEED * 1.37f, 0, p.z + SEED * .71f); Vo v = voro(q * 30.f + V(.8f * ns(q * 9.f), 0, .8f * ns(q * 9.f + V(4, 0, 1)))), w = voro(q * 78.f); return SILT_ * (.050f * fbm(q * 2.1f, 4) + .003f * ns(q * 30.f)) - .010f + .011f * (1 - ss(.05f, .60f, v.a)) * v.r + .0045f * (1 - ss(0, .5f, w.a)) * w.r; }
struct Bone { v3 a, b; float r, k; }; static std::vector<Bone> BONE_; struct Barn { v3 c; float r, h, a; }; static std::vector<Barn> BARN_; static v3 BL0 = {0, 0, 0};
// where on the ground nothing will be laid: the picture's rim, between the cards' places and the purse; k counts, j tells one use from another
static v3 fl_free(int k, int j) { static const float R[][4] = {{250, 10, 480, 190}, {1230, 0, 330, 180}, {-330, 60, 330, 300}, {240, 730, 240, 130}, {1120, 730, 90, 60}, {1620, 200, 330, 600}, {-330, 520, 270, 420}}; const float *q = R[k % 7]; return fl_at(q[0] + q[2] * RND(k + SEED * 17, j), q[1] + q[3] * RND(k + SEED * 17, j + 1)); }
static void fl_lay() { VIS = 3; PX = .002f; FLOOR_Y = .6f; FLOOR_Y = fl_groundY(FX, FZ); CAMO.y = FLOOR_Y + 1.4256f; std::vector<float> g; for (float sx = 300; sx <= 1300; sx += 125) for (float sy = 250; sy <= 850; sy += 100) { v3 p = fl_at(sx, sy); g.push_back(fl_groundY(p.x, p.z)); } std::sort(g.begin(), g.end()); FLOOR_Y = g[g.size() * 6 / 10]; CAMO.y = FLOOR_Y + 1.4256f;
#if LIGHT
  FLOOR_Y += .02f; return;
#endif
  if (TREAD > 0) fl_boots();
  for (int i = 0; i < CHIPS; i++) { v3 p = fl_at(-400 + 2400 * RND(i + SEED * 131, 31), -TOP + (1125 + TOP) * RND(i + SEED * 131, 32)); float k = .003f + .013f * powf(RND(i + SEED * 131, 33), 4); CHIPS_.push_back({V(p.x, fl_groundY(p.x, p.z) + k * .3f, p.z), V(k * 1.3f, k * .6f, k), RND(i + SEED * 131, 34) * 6, (RND(i + SEED * 131, 35) - .5f) * .8f, 0}); }
  for (int i = 0; i < SLIVERS; i++) { v3 p = fl_at(-400 + 2400 * RND(i + SEED * 131, 51), -TOP + (1125 + TOP) * RND(i + SEED * 131, 52)); float k = .012f + .05f * powf(RND(i + SEED * 131, 53), 2); CHIPS_.push_back({V(p.x, fl_groundY(p.x, p.z) + .002f, p.z), V(k, .0013f, .0012f + .0014f * RND(i + SEED * 131, 56)), RND(i + SEED * 131, 54) * 6, 0, 1}); }
  fl_strew();
  for (int i = 0; i < BONES; i++) { v3 c = fl_free(i, 101); float t = RND(i + SEED, 103) * 6.28f, l = i % 5 == 0 ? .085f : .022f + .020f * RND(i, 104), r = i % 5 == 0 ? .0095f : .0052f + .003f * RND(i, 105), y = fl_groundY(c.x, c.z) + r * .7f; v3 d = V(cosf(t) * l, .004f * (RND(i, 106) - .5f), sinf(t) * l); BONE_.push_back({V(c.x, y, c.z) - d, V(c.x, y, c.z) + d, r, i % 3 == 1 ? .2f : 1.f}); }
  for (int i = 0; i < BARN; i++) { v3 c = fl_free(i, 111); int n = 16 + (int)(16 * RND(i, 113)); for (int j = 0; j < n; j++) { float a = 2.4f * j, q = .0165f * sqrtf((float)j) * (1 + .3f * RND(j, 114)), k = .0095f + .0105f * RND(i * 31 + j, 115); v3 e = V(c.x + cosf(a) * q * 1.7f, 0, c.z + sinf(a) * q); e.y = fl_groundY(e.x, e.z); BARN_.push_back({e, k, k * (.8f + .5f * RND(j, 116)), 6.28f * RND(j, 117)}); } }
  // blood, laid round one place in metres (x right, z away), turned and sized: 0 a pool and one long arc, 1 dragged away, 2 a trail of drops that ends in a pool, 3 a wide fine spray, 4 two pools and a run between them
#if TOP > 125
  v3 b = fl_at(806, 250);
#ifdef THING
  thinglay(fl_at(890, 213));
#endif
#else
  v3 b = fl_at(1000 + 70 * (RND(BLOOD, 80) - .5f), 185);
#endif
  BL0 = b;
  static const float SH[5][8][3] = {
    {{0, 0, .085f}, {.075f, .020f, .070f}, {-.075f, -.025f, .050f}, {.030f, -.055f, .040f}, {.15f, -.005f, .035f}, {-.13f, 0, .022f}, {0, 0, 0}, {0, 0, 0}},
    {{.10f, .03f, .080f}, {.02f, .010f, .058f}, {-.07f, -.012f, .050f}, {-.16f, -.030f, .044f}, {-.25f, -.040f, .036f}, {-.33f, -.036f, .026f}, {-.40f, -.026f, .016f}, {.16f, .07f, .040f}},
    {{.12f, .02f, .062f}, {.17f, -.02f, .045f}, {.08f, -.03f, .035f}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}},
    {{.02f, .02f, .045f}, {-.03f, .05f, .030f}, {.07f, .06f, .026f}, {.10f, 0, .018f}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}},
    {{.13f, .04f, .075f}, {.19f, .00f, .050f}, {-.13f, -.03f, .058f}, {-.18f, .01f, .036f}, {.03f, .015f, .018f}, {-.04f, -.008f, .016f}, {.07f, .06f, .030f}, {0, 0, 0}}};
  float ct = cosf(TURN), st = sinf(TURN); auto drop = [&](float x, float z, float r, float l, float a) { x *= SIZE; z *= SIZE; DROPS.push_back({b.x + x * ct - z * st, b.z + (x * st + z * ct) * .92f, r * SIZE, l, a + TURN}); };
  for (auto &q : SH[BLOOD]) if (q[2] > 0) { drop(q[0], q[1], q[2], 1.f, 0); NPOOL++; }
  if (BLOOD == 1) for (int i = 0; i < 22; i++) { float u = i / 21.f, x = .10f - .48f * u; drop(x, .026f - .060f * u + .020f * (RND(i, 48) - .5f), (.068f - .040f * u) * (.75f + .5f * RND(i, 49)), 1.f, 0); NPOOL++; }     // dragged: one smear, not beads
  auto fine = [&](int i, float R) { return (.0016f + .0085f * powf(RND(i, 43), 4)) * (1.25f - .6f * R); };
  const int NF[5] = {190, 60, 74, 230, 120};
  const int M_ = SEED * 131;      // no two rooms the same spatter
  for (int i = 0; i < NF[BLOOD]; i++) { float u = RND(i + M_, 41), v = RND(i + M_, 42), w = RND(i + M_, 44);
    if (BLOOD == 0) { bool arc = i < 46; float a = arc ? 3.62f + (u - .5f) * .10f + .16f * sinf(i * .09f) : 3.42f + (u - .5f) * 2.4f, R = arc ? .16f + .0165f * i + .02f * w : .09f + .55f * powf(v, 1.6f); drop(cosf(a) * R, sinf(a) * R, fine(i, R), 1.1f + 2.6f * R * w, a); }
    else if (BLOOD == 1) { bool lane = i < 34; if (lane) { float x = -.42f + .50f * u; drop(x, -.03f + .10f * (v - .5f), .0016f + .0035f * w, 5.f + 9.f * w, .06f); } else { float a = .9f + (u - .5f) * 2.6f, R = .10f + .26f * v; drop(.10f + cosf(a) * R, .03f + sinf(a) * R, fine(i, R), 1.2f + R * w, a); } }
    else if (BLOOD == 2) { float x = .10f - .92f * powf(u, .85f); drop(x, .05f * sinf(x * 7) + .075f * (v - .5f) * (.6f + w) * (1 + (i % 5 == 0) * 1.6f), (i % 9 == 0 ? .0085f : .0016f) + .0080f * w * w * w, 1.f + .35f * w, 6.28f * v); }
    else if (BLOOD == 3) { float a = 3.7f + (u + RND(i, 45) + RND(i, 46) - 1.5f) * 1.7f, R = .06f + .60f * powf(v, 1.7f); drop(cosf(a) * R, sinf(a) * R, fine(i, R) * .85f, 1.05f + 1.7f * R * w, a); }
    else { float a = 6.28f * u, R = .06f + .24f * v * v; float o = i & 1 ? .14f : -.14f; drop(o + cosf(a) * R, .02f + sinf(a) * R, fine(i, R) * .8f, 1.f + w * .5f, a); } } }
// ---- small things strewn about, kept in a grid of 10 cm so that many cost little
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
  for (int i = 0; i < GRASS; i++) { v3 c = i % 3 ? fl_at(-400 + 2400 * RND(i + S, 211), -TOP + (1125 + TOP) * RND(i + S, 212)) : fl_free(i, 211); bool mid = i % 3 != 0; if (SILT_ > 0 && i % 4) { bool ok = false; for (int t = 0; t < 14 && !ok; t++) { c = fl_at(-400 + 2400 * RND(i * 17 + t + S, 218), -TOP + (1125 + TOP) * RND(i * 17 + t + S, 219)); float d = fl_silt(c) - (fl_groundY(c.x, c.z) - FLOOR_Y); ok = d > -.004f && d < .010f; } if (!ok) continue; } float h = (mid ? .020f : .040f) * (.7f + .6f * RND(i, 213)); c.y = gy(c); int n = mid ? 7 : 15; for (int j = 0; j < n; j++) { float g = 6.28f * (j + .6f * RND(i * 11 + j, 214)) / n, l = h * (.6f + .7f * RND(i * 11 + j, 215)); v3 m = c + V(cosf(g) * l * .45f, l * .62f, sinf(g) * l * .45f), e = c + V(cosf(g) * l * 1.15f, l * (.55f - .35f * RND(j, 216)), sinf(g) * l * 1.15f); float s = RND(i * 11 + j, 217); fl_tube(Q_GRASS, c, m, .0017f, .0014f, s); fl_tube(Q_GRASS, m, e, .0014f, .0004f, s); } }
  for (int i = 0; i < CRUMBS; i++) { v3 c = fl_at(-400 + 2400 * RND(i + S, 261), -TOP + (1125 + TOP) * RND(i + S, 262)); float k = .0016f + .0085f * powf(RND(i, 263), 5); c.y = gy(c) + k * .25f; fl_put({Q_PEB, c, k, 6.28f * RND(i, 264), 2.f + RND(i, 265)}, c, c, k * 1.4f); }
  static const float RT[][5] = {{-420, 300, .06f, 1.05f, .034f}, {260, -160, -.50f, .85f, .027f}, {1990, 230, 3.30f, .85f, .030f}, {-420, 880, -.02f, .80f, .024f}, {2020, 760, 2.95f, .80f, .026f}, {1130, -160, -.95f, .50f, .020f}};      // where a root comes into the picture, which way, how far, how thick
  for (int i = 0; i < ROOTS && i < 6; i++) { v3 c = fl_at(RT[i][0], RT[i][1]); float g = RT[i][2], L = RT[i][3], r = RT[i][4]; int n = 11; v3 q = c; q.y = gy(c) + r * .5f; for (int j = 1; j <= n; j++) { float t = j / (float)n; g += .55f * (RND(i * 17 + j + S, 221) - .5f); v3 e = q + V(cosf(g), 0, sinf(g)) * (L / n); e.y = gy(e) + r * (1 - .7f * t) * (.45f + .30f * sinf(j * 1.3f + i)); fl_tube(Q_ROOT, q, e, r * (1.05f - .85f * (t - 1.f / n)), r * (1.05f - .85f * t), RND(i, 222)); if (j == 4 || j == 7) { float g2 = g + (j == 4 ? .9f : -.8f), r2 = r * .42f; v3 w = q; for (int k = 0; k < 5; k++) { g2 += .5f * (RND(i * 31 + k + j, 223) - .5f); v3 z = w + V(cosf(g2), 0, sinf(g2)) * (L * .07f); z.y = gy(z) + r2 * .1f * (4 - k); fl_tube(Q_ROOT, w, z, r2 * (1 - .17f * k), r2 * (.83f - .17f * k), RND(i, 222)); w = z; } } q = e; } }
  static const float HP[][3] = {{330, 95, .190f}, {1600, 830, .150f}, {-160, 760, .125f}, {1290, 60, .14f}}; for (int i = 0; i < HEAPS && i < 4; i++) { v3 c = fl_at(HP[i][0], HP[i][1]); c.y = gy(c) - .006f; fl_put({Q_HEAP, c, HP[i][2], RND(i, 231) * 6, RND(i, 232)}, c, c, HP[i][2] * 1.3f); for (int j = 0; j < 46; j++) { float g = RND(i * 50 + j, 233) * 6.28f, R = HP[i][2] * (.75f + .9f * sq(RND(i * 50 + j, 234))), k = .0035f + .008f * powf(RND(i * 50 + j, 235), 3); v3 e = c + V(cosf(g) * R, 0, sinf(g) * R); e.y = gy(e) + k * .25f; fl_put({Q_PEB, e, k, g, 2.f + RND(j, 236)}, e, e, k * 1.4f); } }
  for (int i = 0; i < PEBS; i++) { v3 c; if (POND) { float g = 6.28f * RND(i, 241), R = .36f + .22f * RND(i, 242); v3 o = fl_at(1640, 60); c = o + V(cosf(g) * R / .72f, 0, sinf(g) * R); } else c = fl_free(i, 241); float r = .016f + .040f * sq(RND(i, 243)); c.y = gy(c) + r * .06f; fl_put({Q_PEB, c, r, 6.28f * RND(i, 244), RND(i, 245)}, c, c, r * 1.4f); }
#if POND
  { v3 c = fl_at(1560, 75); c.y = FLOOR_Y - .036f; fl_put({Q_PAD, c, .105f, 2.4f, .5f}, c, c, .13f); c = fl_at(1810, 160); c.y = FLOOR_Y - .036f; fl_put({Q_PAD, c, .070f, 4.4f, .2f}, c, c, .09f); }
#endif
  static const float HK[][4] = {{400, 110, .185f, .5f}, {1640, 860, .150f, 2.5f}, {-60, 760, .15f, -.6f}}; for (int i = 0; i < HUSKS && i < 3; i++) { v3 c = fl_at(HK[i][0], HK[i][1]); c.y = gy(c) + .010f; fl_put({Q_HUSK, c, HK[i][2], HK[i][3], RND(i, 251)}, c, c, HK[i][2] * 1.2f); for (int j = 0; j < 15; j++) { float g = 6.28f * RND(i * 20 + j, 252), R = HK[i][2] * (1.2f + 2.4f * RND(i * 20 + j, 253)); v3 e = c + V(cosf(g) * R, 0, sinf(g) * R * .8f), st = c + V(cosf(g) * HK[i][2] * .45f, .012f, sinf(g) * HK[i][2] * .35f); e.y = gy(e) + .0040f; v3 pr = st; for (int k = 1; k <= 5; k++) { float t = k / 5.f; v3 q = st + (e - st) * t; q.x += .012f * sinf(t * 7 + j); q.y = mixf(st.y, gy(q) + .0040f, sqrtf(t)); fl_tube(Q_SILK, pr, q, .0015f, .0013f, .5f); pr = q; } } } }
static void fl_itemsurf(Sf &s) { v3 p = s.p; int id = s.id;
  if (id == Q_SILT) { v3 q = V(p.x + SEED * 1.37f, 0, p.z + SEED * .71f); float n = fbm(q * 5.f, 4); s.al = mix3(hex(0x231c16), hex(0x4e4232), .5f + .7f * n) * (1 + .22f * ns(q * 60.f) + .16f * ns(q * 170.f)); Vo v = voro(q * 30.f + V(.8f * ns(q * 9.f), 0, .8f * ns(q * 9.f + V(4, 0, 1)))); s.al = s.al * (.80f + .45f * v.r) * (1.08f - .45f * ss(.25f, .70f, v.a)); if (GRASS > 0) s.al = mix3(s.al, hex(0x4a5a2c), .40f * ss(.12f, .40f, fbm(q * 3.3f + V(5, 0, 2), 4) + .30f * ns(q * 50.f))); s.wet = .10f; s.ln = .55f * ss(.10f, .02f, v.b - v.a) * (v.r > .45f) * ss(-.1f, .3f, ns(q * 14.f)); s.n = nrm(s.n + V(ns(q * 66.f), 0, ns(q * 66.f + V(3, 0, 7))) * .22f); return; }
  if (id == Q_FLAG) { v3 q = V(p.x + SEED * .37f, 0, p.z + SEED * .71f); q.x += .03f * ns(q * 6.f); q.z += .03f * ns(q * 6.f + V(3, 0, 8)); Vo v = voro(q * 3.1f); float n = fbm(q * 7.f, 4); s.al = mix3(hex(0x4c4a40), hex(0x8a8468), .25f + .5f * v.r + .5f * n) * (1 + .12f * ns(q * 90.f)); s.al = mix3(s.al, hex(0x5c6a38), .6f * ss(.10f, .38f, fbm(q * 4.f + V(2, 0, 7), 4) + .15f * ns(q * 44.f))); s.wet = .12f; s.gl = 18; return; }
  if (id == Q_POND) { float k = fl_pond(p); s.al = mix3(hex(0x0c1210), hex(0x2a3322), ss(-.10f, .02f, k)) * (1 + .3f * ns(p * 5.f)); s.wet = 1.6f; s.gl = 60; s.n = nrm(V(.05f * ns(p * 16.f), 1, .05f * ns(p * 16.f + V(4, 0, 4)))); s.gv = V(.020f, .024f, .030f) * (1 + ns(V(p.x * 2, 0, p.z * 5))); s.ln = 0; return; }
  int i = -1; fl_item(p, i); if (i < 0) return; const Itm &m = ITM[i]; v3 q = p - m.c; float c = cosf(m.a), sn = sinf(m.a); q = V(q.x * c + q.z * sn, q.y, -q.x * sn + q.z * c); s.wet = .1f; s.gl = 18; s.ln = 0;
  if (id == Q_LEAF) { static const uint32_t C[] = {0x5e4426, 0x7a5a2c, 0x3a2c1c, 0x4c5830, 0x8a6a30, 0x2e3a22}; float t = q.x / (2 * m.r) + .5f; s.al = hex(C[(int)(m.s * 599) % 6]) * (.85f + .5f * ns(p * 60.f)); s.al = mix3(s.al, s.al * .5f, .7f * ss(.25f, .5f, ns(p * 90.f + V(m.s * 9, 0, 0)))); float rib = fr(t * 7 + fabsf(q.z) / m.r * 2.2f); s.ln = fmaxf(.7f * ss(.0011f, .0004f, fabsf(q.z)), .35f * ss(.10f, .03f, fminf(rib, 1 - rib))); s.wet = .25f; }
  else if (id == Q_GRASS) s.al = mix3(hex(0x34451e), hex(0x7f8640), .15f + .8f * m.s) * (.7f + .5f * ss(0, .03f, p.y - FLOOR_Y));
  else if (id == Q_ROOT) { v3 ax = nrm(m.p1 - m.p0); float al = dot(p, ax), ac = dot(p, nrm(cross(ax, V(0, 1, 0)))) * 130 + 2.2f * ns(p * 14.f), f = fr(ac * .5f); s.al = mix3(hex(0x2e2219), hex(0x7a6248), .5f + .5f * ns(p * 20.f) + .25f * s.n.y) * (1 + .15f * ns(p * 90.f)); s.ln = .55f * ss(.16f, .04f, fminf(f, 1 - f)) * ss(-.25f, .2f, ns(V(al * 24, ac * .3f, 2))); s.wet = .15f; }
  else if (id == Q_HEAP) { Vo v = voro(p * 34.f); s.al = mix3(hex(0x1e1510), hex(0x5a432e), .30f + .45f * v.r + .4f * ns(p * 26.f)) * (1.1f - .5f * ss(.1f, .6f, v.a)); s.wet = .15f; }
  else if (id == Q_PEB) { bool crumb = m.s > 1.5f; s.al = crumb ? mix3(hex(0x1e1510), hex(0x54402c), .4f + .6f * ns(p * 90.f)) : mix3(hex(0x2c302e), hex(0x7a7a6e), .30f + .5f * m.s + .4f * fbm(p * 26.f, 3)); s.wet = crumb ? .1f : .5f; s.gl = 34; if (!crumb) s.al = mix3(s.al, hex(0x46562c), .6f * ss(.15f, .4f, ns(p * 22.f)) * ss(.3f, .9f, s.n.y)); }
  else if (id == Q_PAD) { float an = atan2f(q.z, q.x), rr = len2(q.x, q.z) / m.r, f = fr(an * 16 / 6.28318f); s.al = mix3(hex(0x35481f), hex(0x71803a), .45f + .5f * ns(p * 24.f) + .2f * rr); s.al = mix3(s.al, hex(0x6a4a26), .75f * ss(.80f, 1.f, rr + .12f * ns(p * 40.f))); s.al = mix3(s.al, hex(0x4c3a1c), .8f * ss(.36f, .5f, ns(p * 34.f))); s.ln = .4f * ss(.09f, .03f, fminf(f, 1 - f)) * ss(.1f, .3f, rr); s.wet = .9f; s.gl = 40; }
  else if (id == Q_HUSK) { float t = q.x / m.r, f = fr(t * 21 / 6.28318f); s.al = mix3(hex(0x7c6238), hex(0xc8b484), .45f + .5f * ns(p * 30.f)) * (1 + .12f * ns(p * 110.f)); s.al = mix3(s.al, hex(0x4e3c1e), .55f * ss(.2f, .5f, ns(p * 13.f + V(3, 3, 0)))); s.ln = .45f * ss(.14f, .04f, fminf(f, 1 - f)); s.wet = .5f; s.gl = 30; if (dot(s.n, V(q.x * 0, p.y - m.c.y - m.r * .2f, 0)) < 0 && s.n.y > .1f) s.al = s.al * V(.40f, .32f, .24f); }
  else if (id == Q_SILK) { s.al = hex(0xb8b4a2) * (.8f + .3f * ns(p * 40.f)); s.wet = .2f; } }

static float fl_blood(v3 p) { SOAK = 0; if (DROPS.empty()) return 0; v3 o = p; o.x += .016f * ns(V(p.x * 13, 3, p.z * 13)) + .006f * ns(V(p.x * 37, 4, p.z * 37)); o.z += .016f * ns(V(p.x * 13, 8, p.z * 13)) + .006f * ns(V(p.x * 37, 9, p.z * 37)); float d = 9, e = 9;
  for (size_t i = 0; i < DROPS.size(); i++) { auto &q = DROPS[i]; bool pool = i < NPOOL; float x = (pool ? o.x : p.x) - q.x, z = (pool ? o.z : p.z) - q.z; if (fabsf(x) + fabsf(z) > .5f) continue; float c = cosf(q.a), s = sinf(q.a), u = (x * c + z * s) / q.l, v = -x * s + z * c; float g = len2(u, v) - q.r; if (pool) d = smin(d, g, .035f); else e = fminf(e, g); }
  // it runs along the joints
  float so = fmaxf(ss(SOAKS + .03f * WET, .001f, d), .8f * ss(.004f + .16f * SOAKS, .0005f, e)); d = fminf(d, e); SOAK = (.5f - .2f * WET) * so; JOINT = d; float k = ss(.0014f + .009f * WET, -.0014f - .006f * WET, d) * (.60f + .40f * ss(-.003f, -.024f, d) + .30f * ss(-.0045f, -.0015f, d) * ss(.001f, -.0015f, d)) * (.88f + .12f * ns(p * 15.f));      // thin at the rim, a dark line where it dried
#if BLOOD == 1
  { float ct = cosf(TURN), st = sinf(TURN), dx = p.x - BL0.x, dz = p.z - BL0.z, u = dx * ct + dz * st, v = -dx * st + dz * ct; k *= 1 - .85f * ss(-.02f, -.30f * SIZE, u) * ss(-.10f, .32f, ns(V(u * 2.2f, 7, v * 85.f)) + .4f * ns(V(u * 7.f, 2, v * 160.f))); }      // the smear runs dry
#endif
  return k * (1 - WET * (.38f + .34f * ss(-.35f, .45f, ns(V(p.x * 5 + p.z * 2, 6, p.z * 9))))); }
static float fl_item(v3 p, int &best);
static H fl_props(v3 p) { H h = {99, 0};
#if LIGHT
  put(h, (p.y - FLOOR_Y) * .9f, Q_WHITE); return h;
#endif
  if (p.y > FLOOR_Y + .6f) { put(h, p.y - FLOOR_Y - .45f, Q_CHIPM); return h; }
#ifdef THING
  thing(p, h);
#endif
  if (!ITM.empty()) { int b = -1; float d = fl_item(p, b); put(h, d, b < 0 ? Q_CHIPM : ITM[b].k); }
  if (p.y < FLOOR_Y + .12f) { for (auto &b : BONE_) { v3 m = (b.a + b.b) * .5f; float R = len(b.b - b.a) * .5f + b.r * 2.2f, r = len(p - m); if (r > R + .03f) { put(h, r - R, Q_BONE); continue; } v3 ab = b.b - b.a; float t = clampf(dot(p - b.a, ab) / dot(ab, ab), 0, 1), w = b.r * (.62f + .10f * sinf(t * 9)), d = len(p - (b.a + ab * t)) - w; v3 sd = nrm(cross(ab, V(0, 1, 0))) * (b.r * .62f); for (int e = 0; e < 2; e++) { v3 c = e ? b.b : b.a; float kr = b.r * (e ? .95f * b.k : .85f); if (kr > .002f) { d = smin(d, len(p - c - sd) - kr, b.r * .6f); d = smin(d, len(p - c + sd) - kr * .85f, b.r * .6f); } } put(h, (d + .0006f * ns(p * 90.f)) * .85f, Q_BONE); }
    for (auto &b : BARN_) { v3 q = p - b.c; float R = len(q), M = b.r * 1.6f; if (R > M + .02f) { put(h, R - M, Q_BARN); continue; } float an = atan2f(q.z, q.x), rr = len2(q.x, q.z), t = sat(q.y / b.h), ri = 1 + .10f * sinf(an * 6 + b.a) + .05f * sinf(an * 13); float d = fmaxf(rr - b.r * ri * (1 - .52f * t), q.y - b.h); float ca = cosf(b.a), sa = sinf(b.a), u = q.x * ca + q.z * sa, v = -q.x * sa + q.z * ca; d = fmaxf(d, -(len2(u / 1.5f, v) - b.r * .24f + .5f * fmaxf(0, b.h * .4f - q.y))); put(h, d * .6f, Q_BARN); } }
  if (p.y > FLOOR_Y + .20f) put(h, p.y - FLOOR_Y - .14f, Q_CHIPM); else for (auto &c : CHIPS_) { v3 q = p - c.c; float r = len(q), R = c.h.x + .03f; if (r > R + .03f) { put(h, r - R, Q_CHIPM); continue; } float ca = cosf(c.a), sa = sinf(c.a); q = V(q.x * ca + q.z * sa, q.y + q.x * c.b * .4f, -q.x * sa + q.z * ca); if (c.k) { q.z += .004f * sinf(q.x * 40 + c.a * 9); put(h, box(q, c.h, .0008f) * .8f, Q_SLIV); continue; } { float g = c.a * 5, w = cosf(g) * .8f, u = sinf(g) * .8f; put(h, fmaxf(fmaxf(box(q, c.h, c.h.y * .15f), (q.x * w + q.z * u + q.y * .6f) - c.h.x * .55f), (-q.x * u + q.z * w * .8f + q.y * .4f) - c.h.z * .70f) - .16f * c.h.y * ns(q * 90), Q_CHIPM); } }
  return h; }
// boot prints round the place where things will lie, never under it: screen x, y, heading (radians from away), left or right
struct Boot { float x, z, c, s; }; static std::vector<Boot> BOOTS;
static void fl_boots() { static const float W[][5] = {{-330, 940, .50f, 6, 1}, {1290, 230, -1.05f, 5, 1}, {180, -70, 1.75f, 3, 1}, {1420, 1100, -.12f, 8, 0}, {640, 40, 2.7f, 1, 0}};     // where a walk begins, its heading, steps, whether it is straight
  for (int k = 0; k < 5; k++) { v3 a = fl_at(W[k][0], W[k][1]); float g = W[k][2] + .5f * (RND(SEED, 60 + k) - .5f), x = a.x, z = a.z; for (int i = 0; i < (int)W[k][3] * 3 / 2; i++) { float sd = i & 1 ? 1.f : -1.f, t = g + sd * .16f + .22f * (RND(i + SEED, 70 + k) - .5f); { v3 b = V(x + cosf(g) * sd * .060f, FLOOR_Y, z - sinf(g) * sd * .060f), d = b - CAMO; float c = cosf(CAMP), q = sinf(CAMP), y1 = d.y * c + d.z * q, z1 = -d.y * q + d.z * c, sx = 800 + CAMF * d.x / z1, sy = 500 - CAMF * y1 / z1; if (!(sx > 270 && sx < 1350 && sy > 270 && sy < 880) && !(TOP > 125 && sx > 500 && sx < 1110 && sy > -60 && sy < 320)) BOOTS.push_back({b.x, b.z, cosf(t), sinf(t)}); } float l = (W[k][4] ? .30f : .20f) + .08f * (RND(i + SEED, 90 + k) - .5f); x += sinf(g) * l; z += cosf(g) * l; g += .16f * (RND(i + SEED, 80 + k) - .5f); } } }
static float fl_print(v3 p) { float best = 0; v3 o = p; p.x += .007f * ns(o * 21.f); p.z += .007f * ns(o * 21.f + V(4, 0, 9)); for (auto &b : BOOTS) { float dx = p.x - b.x, dz = p.z - b.z; if (fabsf(dx) + fabsf(dz) > .30f) continue; float u = (dx * b.c - dz * b.s) * 1.42f, v = (dx * b.s + dz * b.c) * 1.42f; float d = smin(smin(len2((u - .003f) / .050f, (v - .046f) / .088f) - 1, len2(u / .041f, (v + .086f) / .050f) - 1, .5f), len2(u / .039f, (v + .02f) / .11f) - 1, .3f); float in = ss(.16f, -.30f, d) * (.62f + .50f * ss(.02f, -.09f, v) + .10f * ns(o * 60.f) - .16f * ss(.018f, .006f, fabsf(v + .038f))); best += in - (.34f + .40f * ns(o * 48.f)) * ss(.85f, .25f, d) * ss(.03f, .20f, d); } return clampf(best, -.35f, 1.1f); }
static H map(v3 p) { H h = room_map(p);
#if FLAGS_
  if (!LIGHT && p.y < FLOOR_Y + .25f && h.d < .08f) { float o = fl_flag(p); put(h, (p.y - FLOOR_Y - o) * .75f, Q_FLAG); }
#endif
  if (SILT_ > 0 && !LIGHT && p.y < FLOOR_Y + .25f && h.d < .08f) put(h, (p.y - FLOOR_Y - fl_silt(p)) * .55f, Q_SILT);
#if POND
  if (!LIGHT && p.y < FLOOR_Y + .25f && h.d < .3f) { float k = fl_pond(p), sh = .11f * ss(.10f, -.05f, k) ; h.d = smax(h.d, -k * .6f - .0f * sh, .05f); put(h, p.y - FLOOR_Y + .034f + .0006f * ns(V(p.x * 30, 0, p.z * 30)), Q_POND); }
#endif
  if (SINK > 0 && !LIGHT && h.id < 900 && p.y < FLOOR_Y + .25f && h.d < .05f) { fl_blood(p); h.d += SINK * ss(.012f, -.016f, JOINT); h.d *= .8f; } if (TREAD > 0 && !LIGHT && h.id < 900 && p.y < FLOOR_Y + .25f && h.d < .06f) h.d = (h.d + TREAD * fl_print(p)) * .8f; if (VIS & 1) { H q = fl_props(p); if (q.d < h.d) h = q; } return h; }
// SPOTS=1 in the environment: no picture, but the best places of this room's stage, "spot x z score | share that sticks out, share of water, height"
static void fl_spots() { VIS = 3; PX = .004f; auto gy = [](float x, float z, int &id) { float y = 1.3f; for (int i = 0; i < 90; i++) { H h = room_map(V(x, y, z)); id = h.id % 1000; if (h.d < .001f) break; y -= h.d * .8f; if (y < -1) break; } return y; };
  struct C { float x, z, s, a, w, y; }; std::vector<C> L; CAMO = {0, 1.4256f, -.7264f}; FLOOR_Y = 0; std::vector<v3> g; for (float sx = -60; sx <= 1660; sx += 86) for (float sy = 20; sy <= 1000; sy += 82) g.push_back(fl_at(sx, sy));
  for (float X = -.6f; X <= 2.9f; X += .175f) for (float Z = 4.9f; Z <= 6.7f; Z += .15f) { std::vector<float> h, o; float w = 0; int id; for (auto &q : g) { h.push_back(gy(X + q.x, Z + q.z, id)); w += id == WATER_ID; } o = h; std::sort(o.begin(), o.end()); float m = o[o.size() / 2], bad = 0, sum = 0; for (size_t i = 0; i < g.size(); i++) { float c = .35f + expf(-(sq(g[i].x / .55f) + sq((g[i].z + .05f) / .34f))), d = fabsf(h[i] - m); sum += c; bad += c * (ss(.012f, .05f, d) * .35f + ss(.05f, .14f, d) * .65f); } bad /= sum; w /= g.size(); L.push_back({X, Z, bad + .55f * w + .012f * fabsf(X - 1.1f) + .02f * fabsf(Z - 5.6f) + (m > .4f ? 1.f : 0.f), bad, w, m}); }
  std::sort(L.begin(), L.end(), [](const C &a, const C &b) { return a.s < b.s; }); std::vector<C> K; for (auto &c : L) { bool n = true; for (auto &k : K) if (fabsf(k.x - c.x) + fabsf(k.z - c.z) < .5f) n = false; if (n) K.push_back(c); if (K.size() == 3) break; } for (auto &c : K) printf("spot %.2f %.2f %.3f | %.2f %.2f %.2f\n", c.x, c.z, c.s, c.a, c.w, c.y); }
// the rooms were drawn to be seen from six metres; from one and a half the ground needs its own grain: tooling, pits, hair cracks, grime trodden in
#ifndef PITS
#define PITS 1.f
#endif
#define PIT(q, r) ((r) > 1.02f - PITS * .42f * ss(.12f, .55f, ns((q) * 2.2f + V(1, 0, 6))))   // in patches, never spread evenly
#define OWN(p) V((p).x + SEED * 1.37f, 0, (p).z + SEED * .71f)      // every room its own cracks and stains
static float fl_grain(v3 p) { v3 q = OWN(p); float a = fbm(q * 9.f, 3) * .0030f + .00030f * ns(q * 120.f); Vo o = voro(q * 62); if (PIT(q, o.r)) a -= .0032f * ss(.34f, .10f, o.a); return a * CLOSE * BUMP; }
// how low a point lies, without the tool marks: blood gathers there
static float fl_hollow(v3 p) { v3 q = OWN(p); return ss(.10f, -.26f, fbm(q * 19.f, 4) + .25f * ns(q * 70)); }
static void fl_closeup(Sf &s) { v3 p = s.p; if (s.n.y < .55f || s.wet < 0 || s.id == WATER_ID) return; const float e = .0022f; float g0 = fl_grain(p), gx = (fl_grain(p + V(e, 0, 0)) - g0) / e, gz = (fl_grain(p + V(0, 0, e)) - g0) / e; s.n = nrm(s.n - V(gx, 0, gz) * .85f); v3 q = OWN(p); float f = fbm(q * 5.f + V(3, 0, 8), 4), m = ns(q * 210);
  s.al = s.al * (1 + CLOSE * (.30f * f + .10f * m)); s.al = mix3(s.al, s.al * V(.62f, .60f, .58f), CLOSE * .55f * ss(.08f, .75f, fbm(q * 2.3f + V(9, 0, 1), 4))); s.al = mix3(s.al, s.al * V(1.28f, 1.26f, 1.20f), CLOSE * .6f * ss(.18f, .5f, fbm(q * 8.f, 3)));
  if (s.id == CLOTHID) return;
  Vo o = voro(q * 62); if (PIT(q, o.r)) s.al = s.al * (1 - .5f * CLOSE * ss(.30f, .12f, o.a));
  // hair cracks: short, jagged, in a few places only
  v3 w = q * 2.4f + V(.040f * ns(q * 9) + .045f * ns(q * 31) + .022f * ns(q * 90), 0, .040f * ns(q * 9 + V(7, 0, 7)) + .045f * ns(q * 31 + V(3, 0, 1)) + .022f * ns(q * 90 + V(5, 0, 2))); Vo c = voro(V(w.x, .5f, w.z)); float cr = c.b - c.a, k = ss(.08f, .30f, ns(q * 2.6f + V(2, 0, 5))); if (s.gl != 26.5f) s.ln = fmaxf(s.ln, .75f * CRACK * CLOSE * k * ss(.013f * k, .003f, cr)); }
static void fl_bleed(Sf &s, float b) { v3 k = s.al * V(.36f, .055f, .045f) + hex(0x1a0202) * .5f; s.al = mix3(s.al, k, sat(b)); s.wet = mixf(s.wet, .42f, b); s.gl = 34; s.gv = s.gv * (1 - .92f * sat(b)); }
static void surf(Sf &s) { v3 p = s.p; int id = s.id;
  if (id == Q_WHITE) { s.al = V(.8f, .8f, .8f); s.ln = 0; return; }
  if (id == Q_SLIV) s.al = mix3(hex(0x2e261b), hex(0x5e523c), .5f + .8f * ns(p * 7));
  else if (id == Q_BONE) { s.al = mix3(hex(0x5e5138), hex(0xb7ab8a), .55f + .5f * ns(p * 24.f)) * (1 + .18f * ns(p * 120.f)); s.wet = .1f; float g = fr((p.x + p.z) * 160 + 2 * ns(p * 40.f)); s.ln = .25f * ss(.12f, .04f, fminf(g, 1 - g)) * ss(.1f, .4f, ns(p * 30.f)); return; }
  else if (id >= Q_LEAF && id <= Q_POND) { fl_itemsurf(s); }
  else if (id == Q_BARN) { s.al = mix3(hex(0x5c625a), hex(0xb4b3a0), .5f + .4f * ns(p * 60.f) + .3f * (s.n.y - .5f)); s.wet = .1f; return; }
  else if (id >= Q_THING && id < 1000) {
#ifdef THING
    thingsurf(s); fl_blood(p); float b = ss(.030f + .012f * ns(p * 30), .012f, p.y - FLOOR_Y) * ss(.03f, -.01f, JOINT); fl_bleed(s, b);
#endif
    return; }
  else if (id == Q_CHIPM) { int v = VIS; VIS = 3; s.id = room_map(V(p.x, p.y - .03f, p.z)).id % 1000; VIS = v; room_surf(s); s.id = id; s.p = p; s.wet *= GLOSS; s.gv = V(0, 0, 0); s.em = V(0, 0, 0); s.ln *= .3f; }
  else { room_surf(s); if (id != WATER_ID && s.wet > 0) s.wet *= GLOSS; fl_closeup(s);
    if (MOULD > 0 && id != WATER_ID) { v3 q = OWN(p); float f = fbm(q * 2.1f, 4) + .16f * ns(q * 26.f) + .10f * ns(q * 90.f), m = MOULD * ss(.10f, .34f, f), h = ns(q * 48.f) + .6f * ns(q * 130.f); s.al = mix3(s.al, mix3(hex(0x2b3325), hex(0xa3ab8c), sat(.30f + .55f * ss(.16f, .5f, f) + .35f * h)), .85f * m); s.ln *= 1 - .7f * m; s.wet *= 1 - m; s.n = nrm(s.n + V(ns(q * 70.f), 0, ns(q * 70.f + V(3, 0, 8))) * (.35f * m)); }
    if (PUDDLE > 0 && id != WATER_ID) { float k = PUDDLE * ss(-.004f, -.011f, p.y - FLOOR_Y + .004f * ns(p * 3.f)); s.al = mix3(s.al, s.al * .40f + V(.012f, .022f, .026f), k); s.wet = mixf(s.wet, .9f, k); s.gl = mixf(s.gl, 90, k); s.ln *= 1 - k; s.n = nrm(mix3(s.n, V(0, 1, 0), k)); } if (TREAD > 0) { s.al = s.al * (1 - .10f * sat(fl_print(p))) * (1 + .06f * ns(p * 170.f)); s.n = nrm(s.n + V(ns(p * 75.f) + .7f * ns(p * 170.f), 0, ns(p * 75.f + V(5, 0, 9)) + .7f * ns(p * 170.f + V(2, 0, 6))) * (.13f * BUMP)); } }
  if (s.n.y > (TREAD > 0 || SINK > 0 ? -.5f : .4f)) { float b = fl_blood(p), low = fl_hollow(p), ln = s.ln, dry = SINK > 0 || TREAD > 0 ? 1.f : ss(-.085f, -.055f, p.y - FLOOR_Y); b *= dry; SOAK *= dry; if (JOINT < .085f && ln > .3f) b = fmaxf(b, ss(.3f, .6f, ln) * ss(.085f, .02f, JOINT)); if (b > 0 || SOAK > 0) { if (id == WATER_ID) s.al = s.al * (1 - .93f * sat(s.wet)); s.al = s.al * mix3(V(1, 1, 1), V(.58f, .46f, .44f), SOAK * (1 - b)); float deep = fmaxf(low, ss(.25f, .6f, ln)); fl_bleed(s, b * (.62f + .38f * deep)); s.al = s.al * (1 - .45f * b * deep); if (id == WATER_ID) s.al = s.al + hex(0x4a0a0a) * (.8f * b); s.wet = s.wet * (.35f + .65f * deep); } } }
