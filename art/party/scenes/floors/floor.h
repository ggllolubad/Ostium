// floors/floor.h: the ground where the foes fell, looked down on (2026-12-23). tools/art/spoils_floors.py puts it at the foot of any room3 room: the room's own ground and lamps, a second
// camera, and what a fight leaves: chips, splinters, blood soaked in; for a ruler, one thing of theirs. LIGHT 1 draws a white card instead of the ground: how that place lights what lies there.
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
#ifndef GLOSS
#define GLOSS 1.f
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
enum { Q_WHITE = 900, Q_CHIPM, Q_SLIV, Q_THING };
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
static void fl_boots();
static void fl_lay() { VIS = 3; PX = .002f; FLOOR_Y = .6f; FLOOR_Y = fl_groundY(FX, FZ); CAMO.y = FLOOR_Y + 1.4256f; std::vector<float> g; for (float sx = 300; sx <= 1300; sx += 125) for (float sy = 250; sy <= 850; sy += 100) { v3 p = fl_at(sx, sy); g.push_back(fl_groundY(p.x, p.z)); } std::sort(g.begin(), g.end()); FLOOR_Y = g[g.size() * 6 / 10]; CAMO.y = FLOOR_Y + 1.4256f;
#if LIGHT
  FLOOR_Y += .02f; return;
#endif
  if (TREAD > 0) fl_boots();
  for (int i = 0; i < CHIPS; i++) { v3 p = fl_at(-400 + 2400 * RND(i + SEED * 131, 31), -TOP + (1125 + TOP) * RND(i + SEED * 131, 32)); float k = .003f + .013f * powf(RND(i + SEED * 131, 33), 4); CHIPS_.push_back({V(p.x, fl_groundY(p.x, p.z) + k * .3f, p.z), V(k * 1.3f, k * .6f, k), RND(i + SEED * 131, 34) * 6, (RND(i + SEED * 131, 35) - .5f) * .8f, 0}); }
  for (int i = 0; i < SLIVERS; i++) { v3 p = fl_at(-400 + 2400 * RND(i + SEED * 131, 51), -TOP + (1125 + TOP) * RND(i + SEED * 131, 52)); float k = .012f + .05f * powf(RND(i + SEED * 131, 53), 2); CHIPS_.push_back({V(p.x, fl_groundY(p.x, p.z) + .002f, p.z), V(k, .0013f, .0012f + .0014f * RND(i + SEED * 131, 56)), RND(i + SEED * 131, 54) * 6, 0, 1}); }
  // blood, laid round one place in metres (x right, z away), turned and sized: 0 a pool and one long arc, 1 dragged away, 2 a trail of drops that ends in a pool, 3 a wide fine spray, 4 two pools and a run between them
#if TOP > 125
  v3 b = fl_at(806, 250);
#ifdef THING
  thinglay(fl_at(890, 213));
#endif
#else
  v3 b = fl_at(1000 + 70 * (RND(BLOOD, 80) - .5f), 185);
#endif
  static const float SH[5][8][3] = {
    {{0, 0, .085f}, {.075f, .020f, .070f}, {-.075f, -.025f, .050f}, {.030f, -.055f, .040f}, {.15f, -.005f, .035f}, {-.13f, 0, .022f}, {0, 0, 0}, {0, 0, 0}},
    {{.10f, .03f, .080f}, {.02f, .010f, .058f}, {-.07f, -.012f, .050f}, {-.16f, -.030f, .044f}, {-.25f, -.040f, .036f}, {-.33f, -.036f, .026f}, {-.40f, -.026f, .016f}, {.16f, .07f, .040f}},
    {{.12f, .02f, .062f}, {.17f, -.02f, .045f}, {.08f, -.03f, .035f}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}},
    {{.02f, .02f, .045f}, {-.03f, .05f, .030f}, {.07f, .06f, .026f}, {.10f, 0, .018f}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}, {0, 0, 0}},
    {{.13f, .04f, .075f}, {.19f, .00f, .050f}, {-.13f, -.03f, .058f}, {-.18f, .01f, .036f}, {.03f, .015f, .018f}, {-.04f, -.008f, .016f}, {.07f, .06f, .030f}, {0, 0, 0}}};
  float ct = cosf(TURN), st = sinf(TURN); auto drop = [&](float x, float z, float r, float l, float a) { x *= SIZE; z *= SIZE; DROPS.push_back({b.x + x * ct - z * st, b.z + (x * st + z * ct) * .92f, r * SIZE, l, a + TURN}); };
  for (auto &q : SH[BLOOD]) if (q[2] > 0) { drop(q[0], q[1], q[2], 1.f, 0); NPOOL++; }
  auto fine = [&](int i, float R) { return (.0016f + .0085f * powf(RND(i, 43), 4)) * (1.25f - .6f * R); };
  const int NF[5] = {190, 60, 110, 230, 120};
  for (int i = 0; i < NF[BLOOD]; i++) { float u = RND(i, 41), v = RND(i, 42), w = RND(i, 44);
    if (BLOOD == 0) { bool arc = i < 46; float a = arc ? 3.62f + (u - .5f) * .10f + .16f * sinf(i * .09f) : 3.42f + (u - .5f) * 2.4f, R = arc ? .16f + .0165f * i + .02f * w : .09f + .55f * powf(v, 1.6f); drop(cosf(a) * R, sinf(a) * R, fine(i, R), 1.1f + 2.6f * R * w, a); }
    else if (BLOOD == 1) { bool lane = i < 34; if (lane) { float x = -.42f + .50f * u; drop(x, -.03f + .10f * (v - .5f), .0016f + .0035f * w, 5.f + 9.f * w, .06f); } else { float a = .9f + (u - .5f) * 2.6f, R = .10f + .26f * v; drop(.10f + cosf(a) * R, .03f + sinf(a) * R, fine(i, R), 1.2f + R * w, a); } }
    else if (BLOOD == 2) { float x = .10f - .92f * powf(u, .85f); drop(x, .05f * sinf(x * 7) + .035f * (v - .5f) * (1 + (i % 5 == 0) * 2.5f), (i % 7 == 0 ? .0065f : .0022f) + .0075f * w * w, 1.f + .35f * w, 6.28f * v); }
    else if (BLOOD == 3) { float a = 3.7f + (u + RND(i, 45) + RND(i, 46) - 1.5f) * 1.7f, R = .06f + .60f * powf(v, 1.7f); drop(cosf(a) * R, sinf(a) * R, fine(i, R) * .85f, 1.05f + 1.7f * R * w, a); }
    else { float a = 6.28f * u, R = .06f + .24f * v * v; float o = i & 1 ? .14f : -.14f; drop(o + cosf(a) * R, .02f + sinf(a) * R, fine(i, R) * .8f, 1.f + w * .5f, a); } } }
static float fl_blood(v3 p) { SOAK = 0; if (DROPS.empty()) return 0; v3 o = p; o.x += .016f * ns(V(p.x * 13, 3, p.z * 13)) + .006f * ns(V(p.x * 37, 4, p.z * 37)); o.z += .016f * ns(V(p.x * 13, 8, p.z * 13)) + .006f * ns(V(p.x * 37, 9, p.z * 37)); float d = 9, e = 9;
  for (size_t i = 0; i < DROPS.size(); i++) { auto &q = DROPS[i]; bool pool = i < NPOOL; float x = (pool ? o.x : p.x) - q.x, z = (pool ? o.z : p.z) - q.z; if (fabsf(x) + fabsf(z) > .5f) continue; float c = cosf(q.a), s = sinf(q.a), u = (x * c + z * s) / q.l, v = -x * s + z * c; float g = len2(u, v) - q.r; if (pool) d = smin(d, g, .035f); else e = fminf(e, g); }
  // it runs along the joints
  float so = fmaxf(ss(SOAKS + .03f * WET, .001f, d), .8f * ss(.004f + .16f * SOAKS, .0005f, e)); d = fminf(d, e); SOAK = (.5f - .2f * WET) * so; JOINT = d; float k = ss(.0014f + .009f * WET, -.0014f - .006f * WET, d) * (.80f + .20f * ss(-.016f, -.002f, d)); return k * (1 - WET * (.38f + .34f * ss(-.35f, .45f, ns(V(p.x * 5 + p.z * 2, 6, p.z * 9))))); }
static H fl_props(v3 p) { H h = {99, 0};
#if LIGHT
  put(h, (p.y - FLOOR_Y) * .9f, Q_WHITE); return h;
#endif
  if (p.y > FLOOR_Y + .6f) { put(h, p.y - FLOOR_Y - .45f, Q_CHIPM); return h; }
#ifdef THING
  thing(p, h);
#endif
  if (p.y > FLOOR_Y + .20f) put(h, p.y - FLOOR_Y - .14f, Q_CHIPM); else for (auto &c : CHIPS_) { v3 q = p - c.c; float r = len(q), R = c.h.x + .03f; if (r > R + .03f) { put(h, r - R, Q_CHIPM); continue; } float ca = cosf(c.a), sa = sinf(c.a); q = V(q.x * ca + q.z * sa, q.y + q.x * c.b * .4f, -q.x * sa + q.z * ca); if (c.k) { q.z += .004f * sinf(q.x * 40 + c.a * 9); put(h, box(q, c.h, .0008f) * .8f, Q_SLIV); continue; } put(h, box(q, c.h, c.h.y * .3f) - .22f * c.h.y * ns(q * 70), Q_CHIPM); }
  return h; }
// boot prints round the place where things will lie, never under it: screen x, y, heading (radians from away), left or right
struct Boot { float x, z, c, s; }; static std::vector<Boot> BOOTS;
static void fl_boots() { static const float W[][5] = {{-330, 940, .50f, 6, 1}, {1290, 230, -1.05f, 5, 1}, {260, -60, 1.9f, 5, 1}, {1420, 1100, -.12f, 8, 0}, {620, 60, 2.7f, 2, 0}};     // where a walk begins, its heading, steps, whether it is straight
  for (int k = 0; k < 5; k++) { v3 a = fl_at(W[k][0], W[k][1]); float g = W[k][2] + .5f * (RND(SEED, 60 + k) - .5f), x = a.x, z = a.z; for (int i = 0; i < (int)W[k][3]; i++) { float sd = i & 1 ? 1.f : -1.f, t = g + sd * .16f + .22f * (RND(i + SEED, 70 + k) - .5f); { v3 b = V(x + cosf(g) * sd * .075f, FLOOR_Y, z - sinf(g) * sd * .075f), d = b - CAMO; float c = cosf(CAMP), q = sinf(CAMP), y1 = d.y * c + d.z * q, z1 = -d.y * q + d.z * c, sx = 800 + CAMF * d.x / z1, sy = 500 - CAMF * y1 / z1; if (!(sx > 270 && sx < 1350 && sy > 270 && sy < 880) && !(TOP > 125 && sx > 500 && sx < 1110 && sy > -60 && sy < 320)) BOOTS.push_back({b.x, b.z, cosf(t), sinf(t)}); } float l = (W[k][4] ? .40f : .27f) + .08f * (RND(i + SEED, 90 + k) - .5f); x += sinf(g) * l; z += cosf(g) * l; g += .16f * (RND(i + SEED, 80 + k) - .5f); } } }
static float fl_print(v3 p) { float best = 0; v3 o = p; p.x += .007f * ns(o * 21.f); p.z += .007f * ns(o * 21.f + V(4, 0, 9)); for (auto &b : BOOTS) { float dx = p.x - b.x, dz = p.z - b.z; if (fabsf(dx) + fabsf(dz) > .30f) continue; float u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; float d = smin(smin(len2((u - .004f) / .049f, (v - .050f) / .084f) - 1, len2(u / .036f, (v + .088f) / .046f) - 1, .5f), len2(u / .033f, (v + .02f) / .11f) - 1, .25f); float in = ss(.16f, -.30f, d) * (.78f + .22f * ss(.02f, .14f, fabsf(v - .02f))); best += in - .30f * ss(.75f, .25f, d) * ss(.05f, .22f, d); } return clampf(best, -.35f, 1.1f); }
static H map(v3 p) { H h = room_map(p); if (SINK > 0 && !LIGHT && h.id < 900 && p.y < FLOOR_Y + .25f && h.d < .05f) { fl_blood(p); h.d += SINK * ss(.012f, -.016f, JOINT); h.d *= .8f; } if (TREAD > 0 && !LIGHT && h.id < 900 && p.y < FLOOR_Y + .25f && h.d < .06f) h.d = (h.d + TREAD * fl_print(p)) * .8f; if (VIS & 1) { H q = fl_props(p); if (q.d < h.d) h = q; } return h; }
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
static float fl_grain(v3 p) { v3 q = V(p.x, 0, p.z); float a = fbm(q * 19.f, 4) * .0042f + .0011f * ns(q * 160); v3 r = V(q.x * .82f + q.z * .57f, 0, q.z * .82f - q.x * .57f); if (PITS > 0) a += .0011f * sinf(r.x * 210 + 9 * ns(q * 7)) * ss(.0f, .4f, ns(q * 3.3f + V(4, 0, 4))); Vo o = voro(q * 62); if (PIT(q, o.r)) a -= .0032f * ss(.34f, .10f, o.a); return a * CLOSE; }
// how low a point lies, without the tool marks: blood gathers there
static float fl_hollow(v3 p) { v3 q = V(p.x, 0, p.z); return ss(.10f, -.26f, fbm(q * 19.f, 4) + .25f * ns(q * 70)); }
static void fl_closeup(Sf &s) { v3 p = s.p; if (s.n.y < .55f || s.wet < 0 || s.id == WATER_ID) return; const float e = .0022f; float g0 = fl_grain(p), gx = (fl_grain(p + V(e, 0, 0)) - g0) / e, gz = (fl_grain(p + V(0, 0, e)) - g0) / e; s.n = nrm(s.n - V(gx, 0, gz) * .85f); v3 q = V(p.x, 0, p.z); float f = fbm(q * 5.f + V(3, 0, 8), 4), m = ns(q * 210);
  s.al = s.al * (1 + CLOSE * (.30f * f + .10f * m)); s.al = mix3(s.al, s.al * V(.62f, .60f, .58f), CLOSE * .55f * ss(.08f, .75f, fbm(q * 2.3f + V(9, 0, 1), 4))); s.al = mix3(s.al, s.al * V(1.28f, 1.26f, 1.20f), CLOSE * .6f * ss(.18f, .5f, fbm(q * 8.f, 3)));
  Vo o = voro(q * 62); if (PIT(q, o.r)) s.al = s.al * (1 - .5f * CLOSE * ss(.30f, .12f, o.a));
  // hair cracks: short, jagged, in a few places only
  v3 w = q * 2.4f + V(.040f * ns(q * 9) + .045f * ns(q * 31) + .022f * ns(q * 90), 0, .040f * ns(q * 9 + V(7, 0, 7)) + .045f * ns(q * 31 + V(3, 0, 1)) + .022f * ns(q * 90 + V(5, 0, 2))); Vo c = voro(V(w.x, .5f, w.z)); float cr = c.b - c.a, k = ss(.08f, .30f, ns(q * 2.6f + V(2, 0, 5))); s.ln = fmaxf(s.ln, .75f * CLOSE * k * ss(.013f * k, .003f, cr)); }
static void fl_bleed(Sf &s, float b) { v3 k = s.al * V(.36f, .055f, .045f) + hex(0x1a0202) * .5f; s.al = mix3(s.al, k, sat(b)); s.wet = mixf(s.wet, .42f, b); s.gl = 34; }
static void surf(Sf &s) { v3 p = s.p; int id = s.id;
  if (id == Q_WHITE) { s.al = V(.8f, .8f, .8f); s.ln = 0; return; }
  if (id == Q_SLIV) s.al = mix3(hex(0x2e261b), hex(0x5e523c), .5f + .8f * ns(p * 7));
  else if (id >= Q_THING && id < 1000) {
#ifdef THING
    thingsurf(s); fl_blood(p); float b = ss(.030f + .012f * ns(p * 30), .012f, p.y - FLOOR_Y) * ss(.03f, -.01f, JOINT); fl_bleed(s, b);
#endif
    return; }
  else if (id == Q_CHIPM) { int v = VIS; VIS = 3; s.id = room_map(V(p.x, p.y - .03f, p.z)).id % 1000; VIS = v; room_surf(s); s.id = id; s.p = p; s.al = s.al * 1.15f; s.ln *= .3f; }
  else { room_surf(s); if (id != WATER_ID && s.wet > 0) s.wet *= GLOSS; fl_closeup(s); if (TREAD > 0) s.al = s.al * (1 - .10f * sat(fl_print(p))); }
  if (s.n.y > .4f) { float b = fl_blood(p), low = fl_hollow(p), ln = s.ln; if (JOINT < .085f && ln > .3f) b = fmaxf(b, ss(.3f, .6f, ln) * ss(.085f, .02f, JOINT)); if (b > 0 || SOAK > 0) { if (id == WATER_ID) s.al = s.al * (1 - .93f * sat(s.wet)); s.al = s.al * mix3(V(1, 1, 1), V(.58f, .46f, .44f), SOAK * (1 - b)); float deep = fmaxf(low, ss(.25f, .6f, ln)); fl_bleed(s, b * (.62f + .38f * deep)); s.al = s.al * (1 - .45f * b * deep); s.wet = s.wet * (.35f + .65f * deep); } } }
