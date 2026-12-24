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
static float groundY(float x, float z) { float y = FLOOR_Y + .35f; for (int i = 0; i < 70; i++) { float d = room_map(V(x, y, z)).d; if (d < .0005f) break; y -= d * .8f; if (y < FLOOR_Y - .5f) break; } return y; }
// the stage pixel (sx, sy) on the ground
static v3 at(float sx, float sy) { v3 d = V((sx - 800) / CAMF, (500 - sy) / CAMF, 1); float c = cosf(CAMP), s = sinf(CAMP); d = V(d.x, d.y * c - d.z * s, d.y * s + d.z * c); return CAMO + d * ((FLOOR_Y - CAMO.y) / d.y); }
#ifdef THING
#include THING
#endif
static void lay() { VIS = 3; PX = .002f; FLOOR_Y = .6f; FLOOR_Y = groundY(FX, FZ); CAMO.y = FLOOR_Y + 1.4256f; std::vector<float> g; for (float sx = 300; sx <= 1300; sx += 125) for (float sy = 250; sy <= 850; sy += 100) { v3 p = at(sx, sy); g.push_back(groundY(p.x, p.z)); } std::sort(g.begin(), g.end()); FLOOR_Y = g[g.size() * 6 / 10]; CAMO.y = FLOOR_Y + 1.4256f;
#if LIGHT
  FLOOR_Y += .02f; return;
#endif
  for (int i = 0; i < CHIPS; i++) { v3 p = at(-400 + 2400 * RND(i, 31), -125 + 1250 * RND(i, 32)); float k = .003f + .013f * powf(RND(i, 33), 4); CHIPS_.push_back({V(p.x, groundY(p.x, p.z) + k * .3f, p.z), V(k * 1.3f, k * .6f, k), RND(i, 34) * 6, (RND(i, 35) - .5f) * .8f, 0}); }
  for (int i = 0; i < SLIVERS; i++) { v3 p = at(-400 + 2400 * RND(i, 51), -125 + 1250 * RND(i, 52)); float k = .012f + .05f * powf(RND(i, 53), 2); CHIPS_.push_back({V(p.x, groundY(p.x, p.z) + .002f, p.z), V(k, .0013f, .0012f + .0014f * RND(i, 56)), RND(i, 54) * 6, 0, 1}); }
  // blood: where he went down, what ran from it, and what flew from the blow
#ifdef THING
  thinglay(at(1240, 215)); static const float PO[][3] = {{1140, 215, .11f}, {1250, 262, .12f}, {1040, 190, .07f}, {1360, 230, .07f}, {1170, 320, .05f}, {960, 220, .035f}}; v3 b = at(1060, 240); const float A0 = 3.55f;
#else
  static const float PO[][3] = {{1005, 175, .085f}, {1085, 150, .070f}, {930, 205, .050f}, {1030, 235, .040f}, {1150, 185, .035f}, {875, 180, .022f}}; v3 b = at(990, 190); const float A0 = 3.62f;
#endif
  for (auto &q : PO) { v3 c = at(q[0], q[1]); DROPS.push_back({c.x, c.z, q[2], 1.f, 0}); } NPOOL = 6;
  for (int i = 0; i < 190; i++) { bool arc = i < 46; float a = arc ? A0 + (RND(i, 41) - .5f) * .10f : A0 - .2f + (RND(i, 41) - .5f) * 2.4f, r = arc ? .16f + .0165f * i + .02f * RND(i, 44) : .09f + .55f * powf(RND(i, 42), 1.6f), k = (.0016f + .0085f * powf(RND(i, 43), 4)) * (1.25f - .6f * r); if (arc) a += .16f * sinf(i * .09f); DROPS.push_back({b.x + cosf(a) * r, b.z + sinf(a) * r * .9f, k, 1.1f + 2.6f * r * RND(i, 44), a}); } }
static float blood(v3 p) { SOAK = 0; if (DROPS.empty()) return 0; v3 o = p; o.x += .016f * ns(V(p.x * 13, 3, p.z * 13)) + .006f * ns(V(p.x * 37, 4, p.z * 37)); o.z += .016f * ns(V(p.x * 13, 8, p.z * 13)) + .006f * ns(V(p.x * 37, 9, p.z * 37)); float d = 9, e = 9;
  for (size_t i = 0; i < DROPS.size(); i++) { auto &q = DROPS[i]; bool pool = i < NPOOL; float x = (pool ? o.x : p.x) - q.x, z = (pool ? o.z : p.z) - q.z; if (fabsf(x) + fabsf(z) > .5f) continue; float c = cosf(q.a), s = sinf(q.a), u = (x * c + z * s) / q.l, v = -x * s + z * c; float g = len2(u, v) - q.r; if (pool) d = smin(d, g, .035f); else e = fminf(e, g); }
  // it runs along the joints
  d = fminf(d, e); SOAK = .5f * ss(SOAKS, .001f, d); JOINT = d; return ss(.0014f, -.0014f, d) * (.80f + .20f * ss(-.016f, -.002f, d)); }
static H props(v3 p) { H h = {99, 0};
#if LIGHT
  put(h, (p.y - FLOOR_Y) * .9f, Q_WHITE); return h;
#endif
  if (p.y > FLOOR_Y + .6f) { put(h, p.y - FLOOR_Y - .45f, Q_CHIPM); return h; }
#ifdef THING
  thing(p, h);
#endif
  if (p.y > FLOOR_Y + .20f) put(h, p.y - FLOOR_Y - .14f, Q_CHIPM); else for (auto &c : CHIPS_) { v3 q = p - c.c; float r = len(q), R = c.h.x + .03f; if (r > R + .03f) { put(h, r - R, Q_CHIPM); continue; } float ca = cosf(c.a), sa = sinf(c.a); q = V(q.x * ca + q.z * sa, q.y + q.x * c.b * .4f, -q.x * sa + q.z * ca); if (c.k) { q.z += .004f * sinf(q.x * 40 + c.a * 9); put(h, box(q, c.h, .0008f) * .8f, Q_SLIV); continue; } put(h, box(q, c.h, c.h.y * .3f) - .22f * c.h.y * ns(q * 70), Q_CHIPM); }
  return h; }
static H map(v3 p) { H h = room_map(p); if (VIS & 1) { H q = props(p); if (q.d < h.d) h = q; } return h; }
// the rooms were drawn to be seen from six metres; from one and a half the ground needs its own grain: tooling, pits, hair cracks, grime trodden in
#ifndef PITS
#define PITS 1.f
#endif
#define PIT(q, r) ((r) > 1.02f - PITS * .42f * ss(.12f, .55f, ns((q) * 2.2f + V(1, 0, 6))))   // in patches, never spread evenly
static float grain(v3 p) { v3 q = V(p.x, 0, p.z); float a = fbm(q * 19.f, 4) * .0042f + .0011f * ns(q * 160); v3 r = V(q.x * .82f + q.z * .57f, 0, q.z * .82f - q.x * .57f); a += .0011f * sinf(r.x * 210 + 9 * ns(q * 7)) * ss(.0f, .4f, ns(q * 3.3f + V(4, 0, 4))); Vo o = voro(q * 62); if (PIT(q, o.r)) a -= .0032f * ss(.34f, .10f, o.a); return a * CLOSE; }
// how low a point lies, without the tool marks: blood gathers there
static float hollow(v3 p) { v3 q = V(p.x, 0, p.z); return ss(.10f, -.26f, fbm(q * 19.f, 4) + .25f * ns(q * 70)); }
static void closeup(Sf &s) { v3 p = s.p; if (s.n.y < .55f || s.wet < 0 || s.id == WATER_ID) return; const float e = .0022f; float g0 = grain(p), gx = (grain(p + V(e, 0, 0)) - g0) / e, gz = (grain(p + V(0, 0, e)) - g0) / e; s.n = nrm(s.n - V(gx, 0, gz) * .85f); v3 q = V(p.x, 0, p.z); float f = fbm(q * 5.f + V(3, 0, 8), 4), m = ns(q * 210);
  s.al = s.al * (1 + CLOSE * (.30f * f + .10f * m)); s.al = mix3(s.al, s.al * V(.46f, .44f, .42f), CLOSE * .75f * ss(.10f, .45f, fbm(q * 2.3f + V(9, 0, 1), 4))); s.al = mix3(s.al, s.al * V(1.28f, 1.26f, 1.20f), CLOSE * .6f * ss(.18f, .5f, fbm(q * 8.f, 3)));
  Vo o = voro(q * 62); if (PIT(q, o.r)) s.al = s.al * (1 - .5f * CLOSE * ss(.30f, .12f, o.a));
  // hair cracks: short, jagged, in a few places only
  v3 w = q * 2.4f + V(.040f * ns(q * 9) + .045f * ns(q * 31) + .022f * ns(q * 90), 0, .040f * ns(q * 9 + V(7, 0, 7)) + .045f * ns(q * 31 + V(3, 0, 1)) + .022f * ns(q * 90 + V(5, 0, 2))); Vo c = voro(V(w.x, .5f, w.z)); float cr = c.b - c.a, k = ss(.08f, .30f, ns(q * 2.6f + V(2, 0, 5))); s.ln = fmaxf(s.ln, .75f * CLOSE * k * ss(.013f * k, .003f, cr)); }
static void bleed(Sf &s, float b) { v3 k = s.al * V(.36f, .055f, .045f) + hex(0x1a0202) * .5f; s.al = mix3(s.al, k, sat(b)); s.wet = mixf(s.wet, .42f, b); s.gl = 34; }
static void surf(Sf &s) { v3 p = s.p; int id = s.id;
  if (id == Q_WHITE) { s.al = V(.8f, .8f, .8f); s.ln = 0; return; }
  if (id == Q_SLIV) s.al = mix3(hex(0x2e261b), hex(0x5e523c), .5f + .8f * ns(p * 7));
  else if (id >= Q_THING && id < 1000) {
#ifdef THING
    thingsurf(s); blood(p); float b = ss(.030f + .012f * ns(p * 30), .012f, p.y - FLOOR_Y) * ss(.03f, -.01f, JOINT); bleed(s, b);
#endif
    return; }
  else if (id == Q_CHIPM) { int v = VIS; VIS = 3; s.id = room_map(V(p.x, p.y - .03f, p.z)).id % 1000; VIS = v; room_surf(s); s.id = id; s.p = p; s.al = s.al * 1.15f; s.ln *= .3f; }
  else { room_surf(s); closeup(s); }
  if (s.n.y > .4f) { float b = blood(p), low = hollow(p), ln = s.ln; if (JOINT < .085f && ln > .3f) b = fmaxf(b, ss(.3f, .6f, ln) * ss(.085f, .02f, JOINT)); if (b > 0 || SOAK > 0) { s.al = s.al * mix3(V(1, 1, 1), V(.58f, .46f, .44f), SOAK * (1 - b)); float deep = fmaxf(low, ss(.25f, .6f, ln)); bleed(s, b * (.62f + .38f * deep)); s.al = s.al * (1 - .45f * b * deep); s.wet = s.wet * (.35f + .65f * deep); } } }
