// World VII, the Icebound Fleet: WHERE IT ROSE (boss room, the Leviathan in the Ice). Rebuilt in real space, 2026-12-23.
// The heart of the battle, where it broke up through the sea and the sea froze round it. Right: the crater, plates of sea ice as thick as a
// man heaved up on edge round black water. A ship of the line was caught on the crater's rim and lies rolled and pitched, bow in the
// air. Overhead the storm is black; one tear of low cold sun is open under the cloud, just behind the place where the thing's head
// will be, and rims everything white. Every crack in the ice under the company runs back to there.
#include "fleet.h"
enum { SNOW = 1, WATER, PLATE, HULL, RIG, FARS, SKY, BLOCK, WOODM, ROPE_, ICICLE, IRON, WALLI };
#define WATER_ID 2
#define SKY_ID 7
#define NEARZ 2.4f
#define STEP .8f
#define FARZ 130.f
#define GBOX -14.f, 15.f, -1.f, 15.f, 2.6f, 27.f
#define GCELL .105f
#define SUN_DIR V(.33f, .30f, 1.f)
#define SUN_TOP 20.f
#define SUN_SOFT 7.f
static const v3 CR = {3.9f, 0, 12.6f};                                          // the middle of the crater
static const Ship SA = {8.2f, 2.5f, 4.5f};
static v3 toA(v3 p) { v3 q = p - V(-2.6f, -.75f, 19.4f); q = rotY(q, .22f); q = rotZ(q, -.17f); return rotX(q, -.30f); }
struct Pl { v3 p, r; float yaw, tip, s; }; static std::vector<Pl> PL; struct Bk { v3 p, r; float t, s; }; static std::vector<Bk> BLK;
static v3 lightIn(v3 p) { float d = len2(p.x - 7.2f, p.z - 19.f); return V(.36f, .58f, .70f) * (.24f + .62f * expf(-sq(d / 8.5f))); }
static void setup() { ICE_LIGHT = lightIn;
  for (int i = 0; i < 26; i++) { float a = 2.55f + 4.9f * (i + .6f * h1(i, 1)) / 26, R = 3.5f + 1.5f * h1(i, 2) + (i & 1 ? 1.6f : 0), h = 1.1f + 1.7f * h1(i, 3) + (i & 1 ? 1.1f : 0); float x = CR.x + cosf(a) * R * 1.25f, z = CR.z + sinf(a) * R * .95f; if (z < 11.2f && x < CR.x + 3.6f) continue; h *= 1.15f; PL.push_back({V(x, h * .34f, z), V(.55f + .75f * h1(i, 4), h * .5f, .13f + .12f * h1(i, 5)), 1.5708f - a + .5f * (h1(i, 6) - .5f), .30f + .45f * h1(i, 7), i * 1.3f}); }
  for (int i = 0; i < 26; i++) { float a = 2.3f + 5.2f * h1(i, 11), R = 3.0f + 3.6f * h1(i, 12), s = .18f + .42f * h1(i, 13) * h1(i, 14); float x = CR.x + cosf(a) * R * 1.3f, z = CR.z + sinf(a) * R; if (z < 8.8f && x < 3.4f) z += 2.6f; BLK.push_back({V(x, s * .5f, z), V(s, s * (.7f + .6f * h1(i, 15)), s * .8f), 6.28f * h1(i, 16), i * 2.1f}); } }
static float water(float x, float z) { float a = atan2f(z - CR.z, x - CR.x); return len2((x - CR.x) / 1.25f, z - CR.z) - 2.75f - .35f * sinf(a * 3 + 1) - .25f * sinf(a * 7) - .3f * ns(V(x, 1, z)); }
// the cracks: rays from the crater, forked, wide near it
static float crack(float x, float z, float &w) { float dx = x - CR.x, dz = z - CR.z, r = len2(dx, dz) + .001f, a = atan2f(dz, dx) + .16f * ns(V(x * .55f, 2, z * .55f)) + .05f * ns(V(x * 1.9f, 5, z * 1.9f)); float c = a * 11 / 6.28318f + .3f, k = roundf(c), h = h1((int)k, 7); float d = fabsf(c - k) * 6.28318f / 11 * r; float c2 = a * 23 / 6.28318f + .1f, k2 = roundf(c2); float d2 = r > 4.2f + 2 * h1((int)k2, 9) ? fabsf(c2 - k2) * 6.28318f / 23 * r : 9; w = (.05f + .17f * ss(8.5f, 3.5f, r)) * (h < .25f ? .3f : 1); float e = d - w, e2 = d2 - w * .30f; return fminf(e, e2); }
static const v2 WIND = {.90f, -.44f};
static float ground(float x, float z, float y, float &ck) { float w; ck = crack(x, z, w); float dx = x - CR.x, dz = z - CR.z, r = len2(dx, dz), a = atan2f(dz, dx); int sec = (int)floorf((a + .16f * ns(V(x * .55f, 2, z * .55f)) + .05f * ns(V(x * 1.9f, 5, z * 1.9f))) * 11 / 6.28318f + .3f + .5f); float up = .16f * (h1(sec, 21) - .4f) * ss(9.5f, 4.f, r); float bare = ss(-.2f, .3f, ns(V(x * .33f, 9, z * .42f))); return up + drift(x, z, y, WIND, .26f, 5) * (1 - .9f * bare) + banked(x, z, V(-6.5f, 0, 15.5f), 5.f, .8f) + banked(x, z, V(-3.6f, 0, 8.9f), 1.6f, .2f) + .04f * ns(V(x * .4f, 0, z * .4f)) - .02f; }
static float sideWall(v3 p) { float L = (p.x + 3.05f + .10f * p.y * p.y * .4f - .25f * ns(V(1, p.y * .8f, p.z * .8f))), R = (3.30f - p.x + .16f * p.y - .25f * ns(V(4, p.y * .7f, p.z * .8f))); return fminf(L, R) * .9f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; if (p.z > 5.f) { put(h, p.z - 4.5f, M + WALLI); return h; } float a = fmaxf(sideWall(p), fabsf(p.z - 3.7f) - .5f); if (a > .5f) put(h, a - .3f, M + WALLI); else { v3 q = onto(sideWall, p, sideWall(p)); put(h, (a - iceWall(q, nrm(V(.2f, .9f, .2f)), .42f, .1f, 6, .55f) * .6f) * .6f, M + WALLI); }  put(h, rope(p, V(-2.75f, 2.4f, 3.3f), V(-2.7f, .05f, 3.3f), .024f, .0f), M + ROPE_); return h; }
  if (VIS & 1) {
    if (p.y > 2.6f) put(h, p.y - 1.9f, SNOW); else { float ck, g = ground(p.x, p.z, p.y, ck), wa = water(p.x, p.z); float d = (p.y - g) * .7f; d = smax(d, -wa * .8f, .05f); d = smax(d, -ck * .75f, .025f); put(h, d, SNOW); if (wa < 1.2f || ck < .5f) put(h, p.y + .34f - (PX < .05f ? .0016f * ns(V(p.x * 2, 0, p.z * 4)) : 0), WATER); if (wa < .9f || ck < .3f) { Vo c = voro(V(p.x * 1.25f + .2f * ns(p * 1.7f), 0, p.z * 1.7f)); float fl = (.10f - (c.b - c.a) * .5f) * .7f + (c.r < .22f ? .5f : 0); put(h, fmaxf(fabsf(p.y + .325f + .02f * (c.r - .5f)) - .04f, fl) * .7f, BLOCK); } }   /* it has begun to skin over: pans of new ice, black water only in the joints */
    for (auto &b : PL) { v3 q = p - b.p; float r = len(q), R = fmaxf(b.r.x, b.r.y) * 1.25f; if (r > R + .6f) { put(h, r - R - .1f, PLATE); continue; } q = rotX(rotY(q, b.yaw), b.tip); float br = .22f * ns(V(q.x * 1.6f + b.s, q.y * 1.6f, 1)) + .10f * ns(V(q.x * 4.5f, q.y * 4.5f + b.s, 2)); float d = fmaxf(box(q, b.r, .03f), fmaxf(fabsf(q.x) - b.r.x * .92f - br, q.y - b.r.y * .88f - br)); if (r < R + .2f) d -= .012f * ns(q * 4.f) + .03f * ns(V(q.x * .9f, q.y * .9f, b.s)); put(h, d * .75f, PLATE); put(h, fmaxf(box(q - V(0, b.r.y * .86f + br, 0), V(b.r.x * .86f, .05f, b.r.z + .02f), .05f), -9) * .7f - .02f * ns(p * 5), SNOW); }
    if (p.y < 2.4f) for (auto &b : BLK) { v3 q = p - b.p; float r = len(q), R = fmaxf(b.r.x, b.r.y); if (r > R * 1.9f + .3f) { put(h, r - R * 1.5f, BLOCK); continue; } put(h, iceLump(rotZ(rotY(q, b.t), .7f * (h1((int)(b.s * 9), 1) - .5f)), b.r, b.s), BLOCK); }
    { v3 q = toA(p); float B = fmaxf(fmaxf(fabsf(q.x) - 10.f, fabsf(q.z) - 2.8f), fmaxf(q.y - 6.2f, -q.y - .3f)); int k; if (B > .6f) put(h, B * .95f, HULL); else put(h, ship(q, SA, nullptr, k), HULL); if (q.y > 3.f) put(h, rigging(q, SA, 13.5f, 5, k) * .85f, RIG); else put(h, 3.6f - q.y + .2f, RIG); if (B < 1.5f) for (float w : {.60f, .80f}) put(h, waleIce(q, SA, w, -7.4f, 6.4f, .17f, .85f, w * 7), ICICLE); }
    // a boat on her back in the snow, a spar with its rigging frozen in
    { v3 q = p - V(-3.55f, .24f, 8.7f); if (len(q) > 2.3f) put(h, len(q) - 2.f, WOODM); else { q = rotZ(rotY(q, -.22f), -.06f); float t = q.x / 1.6f, w = .54f * sqrtf(fmaxf(0, 1 - powf(fabsf(t), 2.4f))), k = len2(q.z / fmaxf(w, .02f), fmaxf(q.y, 0) / (.50f * (1 - .38f * t * t) * powf(fmaxf(.02f, 1 - powf(fabsf(t), 5.f)), .6f))); float d = fmaxf((k - 1) * .38f * fminf(1, w * 2 + .2f), fmaxf(fabsf(q.x) - 1.63f, -q.y - .3f)); float st = fr(atan2f(q.y, fabsf(q.z)) * 5.2f); d += .010f * ss(.12f, .02f, st); float hl = len2(q.x - .45f, q.z + .22f) - .20f - .08f * ns(q * 6); d = fmaxf(d, -hl * .6f); d = fminf(d, box(q - V(0, .51f * (1 - .38f * t * t) * powf(fmaxf(.02f, 1 - powf(fabsf(t), 5.f)), .6f), 0), V(1.55f, .045f, .03f), .01f) * .5f); put(h, d * .8f, WOODM); } }
    put(h, cone(p, V(-1.6f, .12f, 9.6f), V(2.0f, .20f, 9.05f), .085f, .06f) - .006f * ns(p * 7), WOODM); put(h, rope(p, V(.6f, .2f, 9.25f), V(-.35f, .06f, 8.4f), .018f, .03f), ROPE_);
    if (p.z > 40) for (int i = 0; i < 6; i++) { v3 q = p - V(-36.f + 11.f * i + 4 * h1(i, 1) + (i > 3 ? 14 : 0), -1.2f, 62.f + 12 * h1(i, 3)); static const Ship T = {8.5f, 2.5f, 5.f}; if (fabsf(q.x) > 14) { put(h, fabsf(q.x) - 12.5f, FARS); continue; } q = rotX(q, .12f * (h1(i, 5) - .5f)); int k; put(h, fminf(ship(q, T, nullptr, k), rigging(q, T, 15.f, i + 31, k)) * .8f, FARS); } }
  if (VIS & 2) { const int M = 1000; { v3 q = p - V(-1.05f, .27f, 7.9f); int k; if (len(q) > .8f) put(h, len(q) - .6f, M + WOODM); else put(h, cask(rotZ(rotY(q, .4f), .1f), .21f, .255f, .33f, k) * .8f, M + (k == 1 ? IRON : WOODM)); }
    { v3 A = V(-.35f, -.05f, 7.95f), B = V(.10f, 1.35f, 8.15f); put(h, cone(p, A, B, .022f, .018f), M + WOODM); put(h, cone(p, B, B + V(.08f, .26f, .04f), .012f, .009f), M + IRON); v3 w = p - B - V(.085f, .29f, .045f); put(h, fmaxf(fabsf(w.z) - .010f, fmaxf(fabsf(w.x) * 1.5f + w.y - .11f, -w.y - .07f + fabsf(w.x) * .9f)) * .7f, M + IRON); } }      // a harpoon somebody left standing in the ice
  return h; }
static const Lamp LAMPS[] = { {{7.f, 3.4f, 21.f}, {.84f, .90f, .94f}, 3.4f, 22, 1}, {{4.2f, 1.0f, 11.6f}, {.44f, .66f, .78f}, .9f, 8, 0}, {{-2.f, 4.4f, 2.8f}, {.46f, .54f, .64f}, .75f, 18, 0} };
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; int k = 0;
  if (s.id == SKY) { v3 d = -s.v; s.al = stormSky(d, .34f, .17f, .32f, .11f, 2.2f, hex(0x0f141b), hex(0x1f2832), hex(0x46535f)); float v = d.y / d.z; s.al = mix3(s.al, hex(0x3a4753), .5f * ss(.10f, .0f, v)); s.sky = 1; return; }
  if (s.id == SNOW) { snowSurf(s); if (p.y < 1.f && p.z > 4) { float ck; ground(p.x, p.z, p.y, ck); float wa = water(p.x, p.z), bare = ss(-.2f, .3f, ns(V(p.x * .33f, 9, p.z * .42f))); if (s.n.y < .6f && (ck < .08f || wa < .1f)) iceSurf(s, p, V(0, 1, 0), .3f, .5f, .45f, .2f, 3); else if (bare > .5f + .12f * ns(p * 3) && p.y < .5f) { iceSurf(s, p, nrm(V(.42f, .3f, 1)), .7f, .9f, .6f, 0, 3); s.al = mix3(s.al, V(.46f, .54f, .60f), .45f * ss(.0f, .5f, ns(p * 1.4f) + .4f * ns(V(p.x * 2, 1, p.z * 9)))); } s.ln = fmaxf(s.ln, .6f * ss(.03f, .008f, fabsf(ck))); } }
  else if (s.id == WATER) { s.al = hex(0x04080c); s.wet = 1; s.gl = 160; } else if (s.id == PLATE) { iceSurf(s, p, nrm(V(.3f, .6f, .7f)), .34f, .8f, .35f, .8f, 5); s.gv = s.gv * .55f; s.al = mix3(s.al, V(.46f, .53f, .58f), .45f); } else if (s.id == WALLI) { v3 q = onto(sideWall, p, sideWall(p)); iceSurf(s, q, nrm(V(.2f, .9f, .2f)), .42f, .9f, .6f, .6f, 6); s.al = mix3(s.al, V(.30f, .35f, .40f), .5f) * .8f; s.gv = s.gv * .35f; }
  else if (s.id == HULL) { v3 q = toA(p); ship(q, SA, nullptr, k); blackShip(s, k, q.x, q.y, .5f); if (k == 0 && fabsf(q.y / 4.5f - .70f) < .075f) s.al = mix3(s.al, hex(0x7d8284), .4f * (ns(p * 2.3f) > -.3f)); if (q.y < 1.6f && k == 0) s.al = mix3(s.al, hex(0x4e5a54), .4f); }
  else if (s.id == RIG) { rigging(toA(p), SA, 13.5f, 5, k); rigSurf(s, k, .5f); } else if (s.id == BLOCK) { iceSurf(s, p, V(.1f, 1, 0), .3f, .5f, .45f, .75f, 7); if (s.n.y > .75f) snowSurf(s); } else if (s.id == ICICLE) { icicleSurf(s); s.gv = s.gv * .5f; } else if (s.id == FARS) { s.al = hex(0x171d25); s.wet = 0; }
  else if (s.id == WOODM) { woodSurf(s, p.x + .2f * p.y, p.y * 1.3f + p.z, hex(0x302e2d), hex(0x5a534e), 0); rimed(s, .5f + .5f * ss(.35f, .7f, s.n.y), WINDY); } else if (s.id == IRON) { ironSurf(s); rimed(s, .3f, WINDY); } else if (s.id == ROPE_) { s.al = hex(0x5b6671); rimed(s, .6f, WINDY); }
  s.id = id0; }
#include "main.h"
