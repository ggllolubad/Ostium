static float RND(int i, int j) { return h1(i * 7 + 3, j * 13 + 5, 77); }
static void coinAt(float x, float y, float z, int i, float tilt = .10f) { float a = RND(i, 1) * 6.28f, t = tilt * RND(i, 2), b = RND(i, 3) * 6.28f; v3 n = nrm(V(sinf(t) * cosf(b), cosf(t), sinf(t) * sinf(b))); v3 u = nrm(cross(V(sinf(a), 0, cosf(a)), n)); COINS.push_back({V(x, y + .003f + .02f * sinf(t), z), u, cross(n, u), n}); }
static void clothSurf(Sf &); static void chestSurf(Sf &); static float blood(v3 p); static void lay(); static void scene(v3 p, H &h);
#define SKYNO -7
#if SPOIL == 8 || SPOIL == 9
// ---------------------------------------------------------------- the camp: one fire, one blanket. 8 as you come to it, 9 leaning over the blanket
static const v3 K = {.10f, 0, 4.25f};
#if SPOIL == 8
#define CAMP .25f
#define CAMF 1150.f
#define CAMN .5f
static const v3 CAMO = {.10f, 1.30f, 1.60f};
static const v3 FI = {.10f, 0, 5.62f};
#define CHX 1.58f
#define CHZ .96f
#else
#define CAMP 1.10f
#define CAMF 1400.f
#define CAMN .4f
static const v3 CAMO = {.10f, 1.4256f, 3.40f};
static const v3 FI = {.10f, 0, 5.05f};
#define CHX 1.25f
#define CHZ .62f
#endif
#define CAMY 0.f
#define SHZ0 4.f
#define SHZ1 13.f
static float flame_(v3 p, float h, float r, float seed) { float t = p.y / h; if (t < -.15f || t > 1.1f) return fmaxf(len(V(p.x, p.y - h * .5f, p.z)) - h * .62f, .03f); t = clampf(t, 0, 1); float cx = r * (1.1f * t * sinf(t * 4.6f + seed)), cz = r * .5f * t * sinf(t * 5.2f + seed * 2); float w = r * (1.15f * sqrtf(fmaxf(t, 0) + .06f) * powf(fmaxf(1 - t, 0), .85f) * 1.9f + .02f); return (len2(p.x - cx, p.z - cz) - w) * .55f; }
static float clothY(float x, float z) { float X = x - K.x, Z = z - K.z; return .020f + .010f * ns(V(X * 3.1f, 4, Z * 3.4f)) + .012f * powf(fabsf(sinf(X * 2.3f + 1.4f * Z + .8f * ns(V(X, 7, Z * 2)))), 9) + .008f * powf(fabsf(sinf(Z * 3.7f - .9f * X + 1)), 11); }
static float JOINT = 9, SOAK = 0, FLY_ = 0;
#ifndef WATER_ID
#define WATER_ID -1
#endif
#define RUB Q_CHIPM
static float blood(v3 p) { return 0; }
static const v3 ST[] = {{-.30f, 0, -.10f}, {-.20f, 0, -.24f}, {-.02f, 0, -.31f}, {.17f, 0, -.27f}, {.30f, 0, -.12f}, {.32f, 0, .08f}, {.20f, 0, .24f}, {-.02f, 0, .30f}, {-.22f, 0, .24f}, {-.32f, 0, .08f}};
static void lay() {}
static void scene(v3 p, H &h) { if (p.y > .85f) { put(h, p.y - .6f, Q_LINEN_); return; }
  float X = fabsf(p.x - K.x) - CHX - .04f * ns(V(p.z * 3, 1, 1)), Z = fabsf(p.z - K.z) - CHZ - .03f * ns(V(p.x * 3, 2, 1)), e = fmaxf(X, Z); if (p.y > .25f || e > .3f) put(h, fmaxf(p.y - .15f, e > .3f ? e - .1f : -9), Q_LINEN_); else { put(h, fmaxf(fabsf(p.y - clothY(p.x, p.z)) - .006f, e) * .6f, Q_LINEN_);
    float fz = fabsf(p.x - K.x) - CHX; if (fz > -.02f && fz < .10f && fabsf(p.z - K.z) < CHZ) { float c = fr(p.z * 26) - .5f; put(h, fmaxf(len2(c / 26, p.y - .010f - .006f * sinf(p.z * 80)) - .0045f, fz - .07f - .02f * h1((int)floorf(p.z * 26), 3)) * .7f, Q_CORD); } }
  v3 q = p - FI; float B = len(q - V(0, .15f, 0)); if (B > .75f) { put(h, B - .55f, Q_CHWOOD); return; }
  for (int i = 0; i < 10; i++) { v3 s = q - ST[i] - V(0, .035f, 0); float r = len(s); if (r > .16f) { put(h, r - .11f, Q_STEELP); continue; } s = rotY(s, i * 1.7f); put(h, (box(s, V(.075f, .052f, .058f), .03f) - .010f * ns(s * 22 + V(i, 0, 0))) * .8f, Q_STEELP); }
  static const v3 LG[][2] = {{{-.24f, .03f, -.10f}, {.16f, .10f, .10f}}, {{.24f, .03f, -.08f}, {-.14f, .11f, .10f}}, {{-.05f, .03f, .24f}, {.05f, .12f, -.12f}}, {{.10f, .03f, -.22f}, {-.03f, .14f, .12f}}}; for (auto &l : LG) put(h, (cone(q, l[0], l[1], .036f, .030f) - .005f * ns(q * 30)) * .8f, Q_CHWOOD);
  put(h, (q.y - .028f * ss(.28f, .0f, len2(q.x, q.z)) - .012f * ns(q * 26)) * .7f + 9 * ss(.24f, .27f, len2(q.x, q.z)), Q_EMBER);
  static const float FL_[][5] = {{.01f, .02f, .46f, .046f, 1}, {-.08f, .02f, .34f, .040f, 2.4f}, {.09f, .0f, .37f, .040f, 4.1f}, {.05f, -.08f, .25f, .032f, 5.5f}, {-.04f, -.06f, .21f, .030f, 7.2f}, {-.14f, -.02f, .20f, .028f, 9.1f}, {.15f, -.03f, .17f, .026f, .3f}}; for (auto &f : FL_) put(h, flame_(q - V(f[0], .05f, f[1]), f[2], f[3], f[4]), Q_FLAME); }
static void clothSurf(Sf &s) { v3 p = s.p; float X = p.x - K.x, Z = p.z - K.z; s.al = mix3(hex(0x5e4d3a), hex(0x82705a), .5f + .7f * fbm(p * 5.f, 3)); float st = fabsf(fabsf(X) - (CHX - .24f)); if (st < .06f) s.al = mix3(s.al, hex(0x5c211c), .8f); if (fabsf(st - .085f) < .009f) s.al = mix3(s.al, hex(0x2c2c30), .7f); s.al = mix3(s.al, hex(0x3b2c1e), .55f * ss(.25f, .5f, ns(V(X * 2.1f, 3, Z * 2.6f)))); float a = fabsf(fr(X * 190) - .5f), b = fabsf(fr(Z * 190) - .5f); float w = ss(.0024f, .0010f, s.px); s.al = s.al * (1 - w * (.12f * ss(.3f, .1f, a) + .12f * ss(.3f, .1f, b))); s.al = s.al * (1 + .10f * ns(p * 150)); float px = X * .94f + Z * .34f + .62f, pz = Z * .94f - X * .34f - .28f, pt = fmaxf(fabsf(px) - .17f, fabsf(pz) - .13f); if (pt < 0) s.al = mix3(s.al, hex(0x4a4a46) * (1 + .2f * fbm(p * 20.f, 2)), .8f); s.ln = .7f * ss(.004f, .001f, fabsf(pt + .012f)) * (fr((px + pz) * 34) > .45f); s.wet = 0; }
static void chestSurf(Sf &s) { float d = len(s.p - FI - V(0, .06f, 0)); s.al = mix3(hex(0x1a1412), hex(0x5a4028), ss(.10f, .30f, d)); if (d < .20f) s.em = hex(0xff5a18) * (.8f * ss(.20f, .05f, d) * ss(-.1f, .5f, ns(s.p * 40))); }
#elif SPOIL == 5 || SPOIL == 6 || SPOIL == 7
#define RUB Q_CHIPM
#ifndef FX
#define FX 1.22f
#define FZ 5.62f
#endif
static const v3 F = {FX, 0, FZ};
#define CAMP 1.10f
#define CAMY 0.f
#define CAMF 1400.f
#define CAMN .5f
static const v3 CAMO = {F.x, 1.6f * .891f, F.z - 1.6f * .454f};
#define SHZ0 .1f
#define SHZ1 1.7f
struct Chip { v3 c, h; float a, b; int k; }; static std::vector<Chip> CHIPS_; static size_t NPOOL = 0;
static float JOINT = 9; struct Drop { float x, z, r, l, a; }; static std::vector<Drop> DROPS; static Bs PB; static float FLY_ = 0;
static float groundY(float x, float z) { float y = .3f; for (int i = 0; i < 60; i++) { float d = room_map(V(x, y, z)).d; if (d < .0005f) break; y -= d * .8f; } return y; }
// the stage pixel (sx, sy) on the floor, from the middle of the picture
static v3 at(float sx, float sy, float y = 0) { v3 d = V((sx - 800) / CAMF, (500 - sy) / CAMF, 1); float c = cosf(CAMP), s = sinf(CAMP); d = V(d.x, d.y * c - d.z * s, d.y * s + d.z * c); return CAMO + d * ((y - CAMO.y) / d.y); }
#ifdef CROWN
#include "crown.h"
#endif
static void lay() { VIS = 3; PX = .002f; float m = 0; int n = 0; for (float sx = 300; sx <= 1300; sx += 200) for (float sy = 250; sy <= 850; sy += 150) { v3 p = at(sx, sy); m += groundY(p.x, p.z); n++; } FLY_ = m / n; printf("floor %f\n", FLY_);
#if SPOIL == 6
  for (float sx = -400; sx <= 2000; sx += 100) for (float sy = -100; sy <= 1100; sy += 100) { v3 p = at(sx, sy, FLY_); float g = groundY(p.x, p.z); if (g < FLY_ + .12f) FLY_ = fmaxf(FLY_, g); }
#endif
#if SPOIL != 6
  for (int i = 0; i < 90; i++) { v3 p = at(-400 + 2400 * RND(i, 31), -125 + 1250 * RND(i, 32), FLY_); float k = .003f + .013f * powf(RND(i, 33), 4); CHIPS_.push_back({V(p.x, groundY(p.x, p.z) + k * .3f, p.z), V(k * 1.3f, k * .6f, k), RND(i, 34) * 6, (RND(i, 35) - .5f) * .8f, 0}); }
#ifdef SLIVERS   // splinters and straw
  for (int i = 0; i < SLIVERS; i++) { v3 p = at(-400 + 2400 * RND(i, 51), -125 + 1250 * RND(i, 52), FLY_); float k = .02f + .07f * powf(RND(i, 53), 2); CHIPS_.push_back({V(p.x, groundY(p.x, p.z) + .004f, p.z), V(k, .0022f, .0022f + .003f * RND(i, 56)), RND(i, 54) * 6, 0, 1}); }
#endif
  // blood: where he went down, what ran from it, and what flew from the blow
#ifdef CROWN
  crownlay(at(700, 330, FLY_)); static const float PO[][3] = {{600, 330, .11f}, {720, 380, .12f}, {500, 300, .07f}, {820, 340, .07f}, {640, 440, .05f}, {900, 380, .035f}};
#else
  static const float PO[][3] = {{1005, 175, .085f}, {1085, 150, .070f}, {930, 205, .050f}, {1030, 235, .040f}, {1150, 185, .035f}, {875, 180, .022f}}; 
#endif
  for (auto &q : PO) { v3 b = at(q[0], q[1], FLY_); DROPS.push_back({b.x, b.z, q[2], 1.f, 0}); } NPOOL = 6;
  
#ifdef CROWN
  v3 b = at(760, 380, FLY_); float A0 = -.55f;
#else
  v3 b = at(990, 190, FLY_); float A0 = 3.62f;
#endif
  for (int i = 0; i < 190; i++) { bool arc = i < 46; float a = arc ? A0 + (RND(i, 41) - .5f) * .10f : A0 - .2f + (RND(i, 41) - .5f) * 2.4f, r = arc ? .16f + .0165f * i + .02f * RND(i, 44) : .09f + .55f * powf(RND(i, 42), 1.6f), k = (.0016f + .0085f * powf(RND(i, 43), 4)) * (1.25f - .6f * r); if (arc) a += .16f * sinf(i * .09f); DROPS.push_back({b.x + cosf(a) * r, b.z + sinf(a) * r * .9f, k, 1.1f + 2.6f * r * RND(i, 44), a}); }
#endif
#if SPOIL == 7
  { v3 p = at(120, 560, FLY_); PB = {{p.x, FLY_ + .004f, p.z}, {.80f, 0, -.60f}, {.60f, 0, .80f}, {0, 1, 0}}; }
  for (int i = 0; i < 22; i++) { float t = i / 21.f, sx = 205 + 130 * t + 95 * (RND(i, 5) - .5f), sy = 668 + 120 * t + 110 * (RND(i, 6) - .5f); if (sx > 320 && sy < 745) sy += 70; v3 p = at(sx, sy, FLY_); int lift = i < 9 ? i % 3 : 0; coinAt(p.x, groundY(p.x, p.z) + lift * .005f, p.z, i, .25f); }
#endif
}
static float SOAK = 0;                                                      // the damp rim round it, for surf
static float blood(v3 p) { SOAK = 0; if (DROPS.empty()) return 0; v3 o = p; o.x += .016f * ns(V(p.x * 13, 3, p.z * 13)) + .006f * ns(V(p.x * 37, 4, p.z * 37)); o.z += .016f * ns(V(p.x * 13, 8, p.z * 13)) + .006f * ns(V(p.x * 37, 9, p.z * 37)); float d = 9, e = 9;
  for (size_t i = 0; i < DROPS.size(); i++) { auto &q = DROPS[i]; bool pool = i < NPOOL; float x = (pool ? o.x : p.x) - q.x, z = (pool ? o.z : p.z) - q.z; if (fabsf(x) + fabsf(z) > .5f) continue; float c = cosf(q.a), s = sinf(q.a), u = (x * c + z * s) / q.l, v = -x * s + z * c; float g = len2(u, v) - q.r; if (pool) d = smin(d, g, .035f); else e = fminf(e, g); }
  // it runs along the joints
  d = fminf(d, e); SOAK = .5f * ss(.016f, .001f, d); JOINT = d; return ss(.0014f, -.0014f, d) * (.80f + .20f * ss(-.016f, -.002f, d)); }
static void scene(v3 p, H &h) {
#if SPOIL == 6
  put(h, (p.y - FLY_ - .012f) * .9f, Q_CARD); return;
#endif
  if (p.y > FLY_ + .6f) { put(h, p.y - FLY_ - .45f, Q_LEATHER); return; }
#ifdef CROWN
  crown(p, h);
#endif
#if SPOIL == 7
  int part; float d = purse(p, PB, .84f, part); put(h, d, part ? Q_CORD : Q_LEATHER);
#endif
  if (p.y > FLY_ + .14f) put(h, p.y - FLY_ - .10f, Q_STEELP); else for (auto &c : CHIPS_) { v3 q = p - c.c; float r = len(q), R = c.h.x + .03f; if (r > R + .03f) { put(h, r - R, RUB); continue; } float ca = cosf(c.a), sa = sinf(c.a); q = V(q.x * ca + q.z * sa, q.y + q.x * c.b * .4f, -q.x * sa + q.z * ca); if (c.k) { q.z += .004f * sinf(q.x * 40 + c.a * 9); put(h, box(q, c.h, .0012f) * .8f, Q_SLIV); continue; } put(h, box(q, c.h, c.h.y * .3f) - .22f * c.h.y * ns(q * 70), RUB); } }
static void clothSurf(Sf &s) {} static void chestSurf(Sf &s) {}
#elif SPOIL == 1 || SPOIL == 2
static float JOINT = 9, SOAK = 0;
#ifdef TESTROOM
#define RUB Q_STEELP
#else
#define RUB FLOOR
#endif
// ---------------------------------------------------------------- A, R: straight down to the flags where they fell
#if SPOIL == 1
static const v3 F = {1.22f, 0, 5.62f};
#else
static const v3 F = {1.05f, 0, 5.5f};
#endif
#define CAMP 1.10f
#define CAMY 0.f
#define CAMF 1400.f
#define CAMN .5f
static const v3 CAMO = {F.x, 1.6f * .891f, F.z - 1.6f * .454f};
#define SHZ0 .1f
#define SHZ1 1.7f
static const Bs PB = {{F.x - .73f, .004f, F.z - .20f}, {.93f, 0, -.36f}, {.36f, 0, .93f}, {0, 1, 0}};
static float GY_ = 0;
static float groundY(float x, float z) { float y = .3f; for (int i = 0; i < 60; i++) { float d = room_map(V(x, y, z)).d; if (d < .0005f) break; y -= d * .8f; } return y; }
static float topY(const Bs &b, float w, float h) { float m = -1; for (int i = -1; i < 2; i++) for (int j = -2; j < 3; j++) { v3 q = b.c + b.u * (i * w * .5f) + b.v * (j * h * .25f); m = fmaxf(m, groundY(q.x, q.z)); } return m; }
static void put_card(float x, float z, float a, float w, float h, int id, float th) { Bs b = flat(F.x + x, 0, F.z + z, a); b.c.y = topY(b, w, h) + th + .004f; CDS.push_back({b, w, h, id}); }
struct Chip { v3 c, h; float a, b; }; static std::vector<Chip> CHIPS_;
static void lay() { VIS = 3; PX = .002f; for (int i = 0; i < 46; i++) { float x = -.95f + 1.95f * RND(i, 31), z = -.55f + 1.15f * RND(i, 32), k = .005f + .014f * powf(RND(i, 33), 3); if (x > -.50f && x < .90f && z > -.22f && z < .42f) continue; CHIPS_.push_back({V(F.x + x, groundY(F.x + x, F.z + z) + k * .3f, F.z + z), V(k * 1.3f, k * .6f, k), RND(i, 34) * 6, (RND(i, 35) - .5f) * .8f}); }
#if SPOIL == 1
  float X[3] = {-.285f, .075f, .435f}, Z[3] = {.065f, .085f, .055f}, A[3] = {.07f, -.035f, -.085f};
  for (int i = 0; i < 3; i++) put_card(X[i], Z[i], A[i], .335f, .454f, Q_CARD, .003f);
  put_card(.775f, .26f, -.12f, .172f, .233f, Q_BACK, .016f); put_card(.785f, -.06f, .16f, .172f, .233f, Q_BACK, .016f);
  for (int i = 0; i < 22; i++) { float t = i / 21.f, x = -.50f + .46f * powf(t, .8f) + .05f * (RND(i, 5) - .5f), z = -.30f - .03f * t + (.08f + .02f * t) * (RND(i, 6) - .5f) * 2; int lift = i < 9 ? i % 3 : 0; coinAt(F.x + x, groundY(F.x + x, F.z + z) + lift * .005f, F.z + z, i, .25f); }
#else
  for (int s = 0; s < 6; s++) { float x = -.60f + .062f * (s % 3) + .012f * RND(s, 8), z = -.02f + .060f * (s / 3) + .01f * RND(s, 9) + .02f * (s % 3), y = groundY(F.x + x, F.z + z); for (int k = 0; k < 10; k++) coinAt(F.x + x + .004f * (RND(s * 20 + k, 3) - .5f), y + k * .0062f, F.z + z + .004f * (RND(s * 20 + k, 4) - .5f), s * 20 + k + 300, .02f); }
  for (int i = 0; i < 46; i++) { float t = i / 45.f, x = -.50f + .50f * powf(t, .9f) + .05f * (RND(i, 5) - .5f), z = -.27f - .07f * t + (.12f + .05f * t) * (RND(i, 6) - .5f) * 2; int lift = i < 20 ? i % 4 : 0; coinAt(F.x + x, groundY(F.x + x, F.z + z) + lift * .005f, F.z + z, i, .3f); }
#endif
}
static float blood(v3 p) { float x = p.x - F.x, z = p.z - F.z, w = .10f * ns(V(p.x * 5, 1, p.z * 5)) + .035f * ns(V(p.x * 19, 2, p.z * 19));
#if SPOIL == 1
  float a = len2((x - .30f) / 1.5f, z - .50f) - .24f, b = len2(x - .255f - .05f * sinf(z * 9), fmaxf(fabsf(z - .15f) - .30f, 0)) - .028f, c = len2(x + .25f, (z - .40f) * 1.6f) - .05f;
#else
  float a = len2((x - .15f) / 1.8f, z - .52f) - .22f, b = len2(x + .22f - .04f * sinf(z * 11), fmaxf(fabsf(z - .20f) - .2f, 0)) - .022f, c = len2(x - .5f, (z - .30f) * 1.4f) - .06f;
#endif
  float d = fminf(fminf(a, b), c) + w; return ss(.012f, -.012f, d) * (.75f + .25f * ss(0, -.08f, d)); }
static void scene(v3 p, H &h) { if (p.y > .6f) { put(h, p.y - .4f, Q_LEATHER); return; } int part; float d = purse(p, PB, .92f, part); put(h, d, part ? Q_CORD : Q_LEATHER);
  if (p.y > .12f) put(h, p.y - .08f, Q_STEELP); else for (auto &c : CHIPS_) { v3 q = p - c.c; float r = len(q); if (r > .09f) { put(h, r - .06f, 5); continue; } float ca = cosf(c.a), sa = sinf(c.a); q = V(q.x * ca + q.z * sa, q.y + q.x * c.b * .4f, -q.x * sa + q.z * ca); put(h, box(q, c.h, c.h.y * .3f) - .1f * c.h.y * ns(q * 90), RUB); }
}
static void clothSurf(Sf &s) {} static void chestSurf(Sf &s) {}
#elif SPOIL == 3
// ---------------------------------------------------------------- B: the company sits down round a cloth
#define CAMP .25f
#define CAMY 0.f
#define CAMF 1150.f
#define CAMN .7f
static const v3 CAMO = {.10f, 1.30f, 1.60f};
#define SHZ0 4.f
#define SHZ1 13.f
static const v3 K = {.10f, 0, 4.25f};                         // the cloth's middle
static const Bs PB = {{K.x - 1.22f, .035f, K.z - .40f}, {.90f, 0, -.44f}, {.44f, 0, .90f}, {0, 1, 0}};
static float clothY(float x, float z) { float X = x - K.x, Z = z - K.z; return .020f + .010f * ns(V(X * 3.1f, 4, Z * 3.4f)) + .014f * powf(fabsf(sinf(X * 2.3f + 1.4f * Z + .8f * ns(V(X, 7, Z * 2)))), 9) + .010f * powf(fabsf(sinf(Z * 3.7f - .9f * X + 1)), 11); }
static float blood(v3 p) { float x = p.x - 2.2f, z = p.z - 5.9f; return ss(.02f, -.02f, len2(x * .7f, z) - .35f + .2f * ns(V(p.x * 3, 1, p.z * 3))); }
static void lay() { float X[3] = {-.49f, .0f, .49f}, A[3] = {-.06f, .012f, .07f}; for (int i = 0; i < 3; i++) CDS.push_back({lean(K.x + X[i], .035f + .298f * .883f, 3.33f + .298f * .469f, A[i], .488f), .44f, .596f, Q_CARD});
  float P[3] = {-1.30f, -.47f, .44f}; for (int i = 0; i < 3; i++) CDS.push_back({flat(K.x + P[i], .045f, K.z + .62f, (RND(i, 9) - .5f) * .5f), .24f, .325f, Q_BACK});
  COINR = .026f; for (int i = 0; i < 47; i++) { float t = i / 46.f, x = -1.02f + .16f * t + .16f * (RND(i, 5) - .5f), z = -.52f - .30f * t + (.10f + .06f * t) * (RND(i, 6) - .5f) * 2; int lift = i < 26 ? i % 4 : i % 2; coinAt(K.x + x, clothY(K.x + x, K.z + z) + lift * .0065f + .002f, K.z + z, i, .3f); } }
static void scene(v3 p, H &h) { if (p.y > .8f) { put(h, p.y - .6f, Q_LINEN_); return; } int part; put(h, purse(p, PB, 1.05f, part), part ? Q_CORD : Q_LEATHER);
  float X = fabsf(p.x - K.x) - 1.62f - .05f * ns(V(p.z * 3, 1, 1)), Z = fabsf(p.z - K.z) - .98f - .05f * ns(V(p.x * 3, 2, 1)), e = fmaxf(X, Z); if (p.y > .25f || e > .3f) put(h, fmaxf(p.y - .15f, e > .3f ? e - .1f : -9), Q_LINEN_); else put(h, fmaxf(fabsf(p.y - clothY(p.x, p.z)) - .006f, e) * .6f, Q_LINEN_);
  // the bedroll the cards lean on, two straps round it
  { v3 q = p - V(K.x, .035f + .115f, 3.33f + .21f); float r = len2(q.y, q.z), a = atan2f(q.y, q.z), end = fabsf(q.x) - .80f; float d = r > .3f ? r - .2f : fmaxf(r - .115f - .006f * ns(V(q.x * 5, a * 2, 1)) - .004f * sinf(q.x * 40 + 3 * ns(q * 4)), end - .02f * sinf(r * 160 + a)); for (float sx : {-.62f, .62f}) { float s = fmaxf(fabsf(q.x - sx) - .020f, fabsf(r - .118f) - .008f); if (r < .3f && s < d) { put(h, s * .8f, Q_LEATHER); } } put(h, d * .7f, Q_VELVET); } }
static void clothSurf(Sf &s) { v3 p = s.p; float X = p.x - K.x, Z = p.z - K.z; s.al = mix3(hex(0x6c5f48), hex(0x8f8060), .5f + .7f * fbm(p * 5.f, 3)); float st = fabsf(fabsf(X) - 1.30f); if (st < .05f) s.al = mix3(s.al, hex(0x5c211c), .8f); if (fabsf(st - .075f) < .008f) s.al = mix3(s.al, hex(0x2c2c30), .7f); s.al = mix3(s.al, hex(0x3b2c1e), .6f * ss(.25f, .5f, ns(V(X * 2.1f, 3, Z * 2.6f)))); s.ln = .22f * ss(.35f, .1f, fabsf(fr(Z * 60) - .5f)) * ss(.0f, .4f, ns(p * 3)); s.wet = 0; }
static void chestSurf(Sf &s) {}
#elif SPOIL == 4
// ---------------------------------------------------------------- C: the strongbox
static const float CZ = 5.1f, CXX = .35f; static float GY_ = 0;
#define CAMP .50f
#define CAMY 0.f
#define CAMF 1500.f
#define CAMN .3f
static const v3 CAMO = {CXX, -.27f + .43f + .145f + 1.58f * .479f, CZ + .20f - 1.58f * .878f};
#define SHZ0 4.f
#define SHZ1 13.f
static const float BW = .53f, BH = .215f, BD = .28f, BACKT = .30f; // half sizes of the box, how far the lid lies back
static Bs LID; 
static float blood(v3 p) { return ss(.02f, -.02f, len2(p.x - CXX - .95f, (p.z - CZ - .5f) * .8f) - .16f + .13f * ns(V(p.x * 5, 1, p.z * 5)) + .04f * ns(V(p.x * 19, 1, p.z * 19))); }
static void lay() { VIS = 3; PX = .002f; float y = .8f; for (int i = 0; i < 80; i++) { float d = room_map(V(CXX, y, CZ)).d; if (d < .001f) break; y -= d * .8f; } GY_ = y - .03f; printf("ground %f\n", GY_);
  LID = lean(CXX, GY_ + BH * 2, CZ + BD, 0, BACKT); for (int i = 0; i < 3; i++) { float x = (i - 1) * .318f; v3 c = LID.c + LID.u * x + LID.v * .285f + LID.n * .014f; float a = (RND(i, 4) - .5f) * .05f; Bs b = {c, LID.u * cosf(a) + LID.v * sinf(a), LID.v * cosf(a) - LID.u * sinf(a), LID.n}; CDS.push_back({b, .285f, .386f, Q_CARD}); }
  COINR = .021f; for (int i = 0; i < 120; i++) { float x = -.485f + .29f * RND(i, 5), z = -.235f + .44f * RND(i, 6), k = 1 - sq((x + .34f) / .17f) * .6f - sq(z / .24f) * .5f; coinAt(CXX + x, GY_ + BH * 2 - .115f + .055f * k * (.3f + .7f * RND(i, 7)), CZ + z, i, .5f); } }
static float bands(v3 q, float w) { return fminf(fabsf(fabsf(q.x) - w * .62f) - .026f, fabsf(fabsf(q.x) - w + .02f) - .026f); }
static void scene(v3 p, H &h) { v3 q = p - V(CXX, GY_ + BH, CZ); float B = box(q - V(0, .25f, .15f), V(.60f, .55f, .55f)); if (B > .2f) { put(h, B, Q_CHWOOD); return; }
  float o = box(q, V(BW, BH, BD), .008f), in = box(q - V(0, .1f + .0f, 0), V(BW - .028f, BH, BD - .028f)); float fl = q.y - (BH - .12f); in = fmaxf(in, -(q.y - BH + .125f)); float d = fmaxf(o, -in); for (float x : {-.175f, .165f}) d = fminf(d, box(q - V(x, BH - .075f, 0), V(.007f, .06f, BD - .02f), .002f));
  put(h, d * .9f, Q_CHWOOD); float bd = bands(q, BW); float ir = fmaxf(fmaxf(o - .006f, bd), -box(q - V(0, .2f, 0), V(BW - .03f, BH + .2f, BD - .03f))); put(h, ir * .8f, Q_CHIRON); put(h, fmaxf(fmaxf(o - .005f, fabsf(q.y - BH + .012f) - .012f), -box(q - V(0, .2f, 0), V(BW - .024f, BH + .2f, BD - .024f))) * .8f, Q_CHIRON);
  if (q.x > -.17f && fabsf(q.x) < BW - .028f && fabsf(q.z) < BD - .028f) put(h, (q.y - (BH - .118f) - .006f * ns(V(p.x * 16, 1, p.z * 16))) * .7f, Q_VELVET);
  { v3 k = q - V(0, BH * .55f, -BD - .006f); float hs = box(k, V(.05f, .062f, .008f), .004f); hs = fmaxf(hs, -fmaxf(len2(k.x, k.y - .008f) - .011f, -9)); hs = fmaxf(hs, -box(k + V(0, .012f, 0), V(.005f, .02f, .03f))); put(h, hs, Q_CHIRON); }
  { v3 l = loc(p, LID); l.y -= .30f; float sh = box(l + V(0, 0, .035f), V(BW, .30f, .045f), .01f), iv = box(l - V(0, 0, .03f), V(BW - .035f, .265f, .035f)); float e = fmaxf(sh, -iv); put(h, e * .9f, Q_CHWOOD); put(h, box(l + V(0, 0, .002f), V(BW - .034f, .266f, .005f)) * .9f - .0015f * ns(V(p.x * 20, p.y * 20, 1)), Q_LEATHER); float b2 = fmaxf(fmaxf(sh - .006f, bands(l, BW)), -box(l - V(0, 0, .03f), V(BW - .03f, .27f, .06f))); put(h, b2 * .8f, Q_CHIRON);
    for (auto &c : CDS) { v3 m = loc(p, c.b); float cx = c.w * .5f - fabsf(m.x), cy = c.h * .5f - fabsf(m.y), t = fmaxf(fmaxf(cx + cy - .042f, -fminf(cx, cy) - .012f), fabsf(m.z - .006f) - .003f); put(h, t * .7f, Q_VELVET); } } }
static void clothSurf(Sf &s) {}
static void chestSurf(Sf &s) { v3 l = loc(s.p, LID); bool lid = l.y > .0f && l.z > -.1f && s.p.y > GY_ + BH * 2 + .01f; float al = s.p.x, ac = lid ? l.y : s.p.y + s.p.z * .7f; woodSurf(s, al, ac, hex(0x4a3524), hex(0x785a3a), .11f); }
#endif
