// World VI, the Stormwrack Coast: THE WRECKERS' STRAND. Rebuilt in real space, 2026-12-23.
// The beach under the wreckers' cliff, in the storm that never ends. Left the slate cliff, harpies' nests on its ledges and the wreckers'
// false lamp on a pole where a ship would take it for a harbour. Behind the company the wreck: her stern still planked, her middle bare
// ribs, her bow gone. The wreckers' salvage stands above the tide line. Far out on the point a lighthouse burns in the wrong place.
#include "coast.h"
enum { ROCK = 1, WATER, SEA_, SAND, PLANK, RIBW, WOODM, IRON, BRONZE, LAMPG, NEST, SKY, LAND, KELP, ROPE_, BALE, HOOP, STONE, SPAR };
#define WATER_ID 2
#define SKY_ID 12
#define NEARZ 2.4f
#define STEP .85f
#define FARZ 90.f
#define GBOX -11.f, 11.f, -.7f, 11.f, 2.6f, 25.f
#define GCELL .08f
#define SUN_DIR V(.42f, .62f, .60f)
#define SUN_TOP 16.f
#define SUN_SOFT 5.f
static const Ship WR = {5.2f, 1.75f, 3.1f};
static float wrHole(float x, float v) { float k = x * .42f + .55f - (1 - v) * .35f + .30f * ns(V(x * .9f, v * 4, 3)) + .12f * ns(V(x * 3.1f, v * 11, 5)); float bow = (x - 3.6f) * .8f; return fmaxf(k * .5f, bow > 0 ? bow : -9.f); }
static v3 toShip(v3 p) { v3 q = p - V(3.7f, -.45f, 16.2f); q = rotY(q, 2.72f); q = rotX(q, -.26f); return rotZ(q, .13f); }      // stern to the right, heeled toward us, down by the head
static float shoreZ(float x) { return 12.2f + .5f * sinf(x * .45f) + .4f * ns(V(x * .5f, 3, 0)); }
static float nearRock(v3 p) { float bL = len(V((p.x + 3.50f) * .9f, (p.y - .15f) * .62f, p.z - 3.7f)) - .84f, bR = len(V((p.x - 3.55f) * .9f, (p.y + .05f) * .8f, p.z - 3.7f)) - .72f; bL = smin(bL, len(V((p.x + 3.85f) * 1.f, (p.y - 2.3f) * .62f, p.z - 3.9f)) - .78f, .3f); return fminf(bL, bR); }
static float cliff(v3 p) { float x0 = -4.35f - .22f * (p.y) * (p.y < 6 ? 1 : 1) * .35f - .9f * ss(6, 10, p.z) + 1.5f * ss(10.5f, 13.5f, p.z) + .5f * ns(V(1, p.y * .35f, p.z * .3f)); float a = fmaxf(-(p.x - x0) * -.9f, -9.f); a = (p.x - x0) * .9f; float end = p.z - 16.f - .4f * p.y * .3f; a = fmaxf(a, end * .8f); for (float y : {2.75f, 4.2f}) a = smin(a, fmaxf((p.x - x0 - (y < 3 ? .95f : .75f)) * .9f, fmaxf(p.y - y, y - .55f - p.y + .5f * (p.x - x0))), .15f); return fmaxf(a, end * .8f); }
static void setup() {}
struct Lm { v3 b; float h, arm; }; static const Lm LM[] = {{{-4.55f, 2.8f, 9.6f}, 2.05f, .38f}, {{4.95f, 0, 6.75f}, 2.75f, -.42f}};
static void lampPost(H &h, v3 p, const Lm &l, int M = 0) { v3 q = p - l.b; if (len2(q.x, q.z) > 1.f || q.y > l.h + 1) { put(h, fmaxf(len2(q.x, q.z) - .7f, .2f), M + WOODM); return; } put(h, cone(q, V(0, -.3f, 0), V(.03f, l.h, 0), .055f, .042f) - .006f * ns(p * 9), M + WOODM); put(h, cone(q, V(.03f, l.h - .10f, 0), V(l.arm, l.h - .03f, 0), .030f, .024f), M + WOODM); put(h, cone(q, V(.03f, l.h - .42f, 0), V(l.arm * .6f, l.h - .07f, 0), .016f, .016f), M + WOODM); int k; v3 r = q - V(l.arm * .93f, l.h - .09f, 0); put(h, cone(r, V(0, 0, 0), V(0, -.06f, 0), .008f, .008f), M + IRON); float d = lantern((r + V(0, .06f, 0)) * .72f, k) / .72f; put(h, d * .9f, M + (k ? LAMPG : IRON)); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float a = nearRock(p); if (a > .8f) { put(h, a - .6f, M + ROCK); return h; } v3 q = onto(nearRock, p, a); float e, o = slateOut(q * 1.7f, .35f, e) * .5f + slateShells(q, .95f); put(h, (a - o) * .36f, M + ROCK); put(h, weed(p, V(-2.75f, .62f, 3.1f), .4f, .04f, 3), M + KELP); put(h, weed(p, V(2.95f, .45f, 3.05f), .35f, .04f, 6), M + KELP); return h; }
  if (VIS & 1) {
    float a = cliff(p); if (a > 1.5f) put(h, a - 1.05f, ROCK); else { v3 q = onto(cliff, p, a); float e, o = slateOut(q, ss(1.4f, .5f, p.y), e) + slateShells(q, 1.15f); put(h, (a - o) * .36f, ROCK); }
    if (p.x < -2.8f && p.y > 2.4f && p.y < 5.4f) { static const float N[4][4] = {{-3.95f, 2.92f, 7.6f, .42f}, {-4.55f, 4.36f, 8.3f, .5f}, {-3.25f, 2.92f, 12.4f, .5f}, {-3.6f, 4.36f, 12.9f, .5f}}; for (auto &n : N) { v3 q = p - V(n[0], n[1], n[2]); float B = len(q) - n[3] * 1.4f; if (B > .15f) { put(h, B, NEST); continue; } float r = len2(q.x, q.z), an = atan2f(q.z, q.x), k = len2(r - n[3] * .72f, q.y * 1.3f) - n[3] * .26f; for (int i = 0; i < 9; i++) { float aa = i * 2.4f, t = h1(i, (int)(n[2] * 9)); v3 c = V(cosf(aa) * n[3] * .7f, (t - .5f) * n[3] * .3f, sinf(aa) * n[3] * .7f), dd = V(-sinf(aa + .5f * t) * n[3] * .75f, (t - .4f) * .16f, cosf(aa + .5f * t) * n[3] * .75f); k = fminf(k, cone(q, c - dd, c + dd, .014f, .009f)); } put(h, k - .012f * sinf(an * 40 + q.y * 60), NEST); } }
    lampPost(h, p, LM[0]);
    // the beach: rippled sand, runnels going down to the sea, shingle at the foot of the rocks, a wrack line of weed at high water
    if (p.y > 1.4f) put(h, p.y - .9f, SAND); else { float sz = shoreZ(p.x), k = ss(-2.6f, -4.2f, p.x + .15f * (p.z - 8)) + .75f * ss(.30f, .6f, ns(V(p.x * .55f, 9, p.z * .55f))) ; float y = .020f * sinf(p.z * 11.f + 2.6f * ns(V(p.x * .7f, 1, p.z * .7f)) + p.x * 1.1f) * ss(-.2f, .3f, ns(V(p.x * .4f, 5, p.z * .4f))) + .06f * ns(V(p.x * .5f, 2, p.z * .5f)) + .014f + .30f * ss(-3.f, -4.6f, p.x) - .55f * ss(sz - 3.2f, sz + .6f, p.z) + .10f * ss(9.2f, 9.9f, p.z) * ss(11.0f, 10.1f, p.z);
      if (k > .05f && PX < .05f) { Vo o = voro(V(p.x * 5.2f, 2, p.z * 5.2f)); if (o.r < k * .8f) y += .05f * sqrtf(fmaxf(0, .24f - o.a * o.a)) * (1 + 2 * o.r); }
      float wk = ss(.20f, .02f, fabsf(p.z - 9.35f - .35f * sinf(p.x * .8f) - .25f * ns(V(p.x * 1.3f, 4, 0)))); if (wk > .02f && PX < .05f) y += .05f * wk * fabsf(ns(V(p.x * 7, 3, p.z * 11)) + .4f); put(h, (p.y - y) * .8f, SAND); if (p.z < 10.5f) put(h, p.y + .085f - (PX < .05f ? .0015f * ns(V(p.x * 3, 0, p.z * 6)) : 0), WATER); }
    // the sea
    if (p.z > 9.5f) { float b, far = ss(11, 17, p.z), y = -.24f + sea(p.x, p.z, .10f + .42f * far, {.10f, -.995f}, b); put(h, (p.y - y) * (PX < .2f ? .62f : .8f), SEA_); }
    // the wreck
    { v3 q = toShip(p); float B = len(V(q.x * .5f, q.y - 1.6f, q.z)) - 3.6f; if (B > .4f) put(h, B * .9f, PLANK); else { int k; float d = ship(q, WR, wrHole, k); put(h, d, k == 4 ? RIBW : PLANK); }
      float m = cone(q, V(-2.5f, 2.6f, 0), V(-2.75f, 9.4f, .1f), .20f, .13f); m = fmaxf(m, (q.y - 8.9f - .35f * fr(q.x * 9 + q.z * 5)) * .6f); m = fminf(m, cone(q, V(-2.7f, 6.7f, -1.25f), V(-2.62f, 6.95f, 1.5f), .085f, .06f)); put(h, m, SPAR); for (int i = 0; i < 5; i++) { float z = (i - 2) * .55f; put(h, cone(q, V(-2.68f, 6.6f, 0), V(-2.0f - .35f * fabsf((float)(i - 2)), 3.2f, z * 2.2f), .014f, .014f), ROPE_); } put(h, cone(q, V(-2.72f, 8.0f, 0), V(.9f, 2.6f, .3f), .016f, .016f), ROPE_);
      float rd = box(q - V(-5.45f, 1.5f, 0), V(.30f, 1.6f, .07f), .02f); put(h, rd, PLANK); }
    // broken frames and planks sanded in, before her
    { static const float S[7][6] = {{-1.9f, -.2f, 11.4f, -1.55f, 1.15f, 11.7f}, {-1.15f, -.2f, 11.6f, -.85f, 1.45f, 12.f}, {-.45f, -.2f, 11.5f, -.25f, .9f, 11.8f}, {-2.6f, .10f, 10.6f, .3f, .22f, 10.9f}, {1.4f, .06f, 9.9f, 3.3f, .10f, 10.5f}, {-3.0f, -.1f, 11.0f, -2.85f, .8f, 11.3f}, {.5f, -.2f, 11.9f, .7f, 1.2f, 12.2f}}; int i = 0; for (auto &s : S) { v3 A = V(s[0], s[1], s[2]), Bb = V(s[3], s[4], s[5]); float f = cone(p, A, Bb, .16f, .16f); i++; if (f > .3f) put(h, f - .05f, RIBW); else { float al; put(h, timber(p, A, Bb, i == 4 || i == 5 ? .26f : .13f, i == 4 || i == 5 ? .06f : .16f, 0, 1.6f, i * 1.7f, al) * .85f, RIBW); } } }
    // sea rocks and the point
    { v3 c[] = {V(-3.2f, -.7f, 21.f), V(-1.6f, -.8f, 23.f), V(8.4f, -.6f, 19.f)}; float R[] = {1.7f, 1.1f, 1.6f}; for (int i = 0; i < 3; i++) { v3 q = p - c[i]; float a = len(V(q.x, q.y * .8f, q.z)) - R[i]; if (a > .8f) put(h, a - .5f, ROCK); else { Bed b = strata(p - (q * (1 / fmaxf(len(q), .1f))) * a, SLATE, .3f); put(h, (a - b.out * .7f) * .38f, ROCK); } } }
    if (p.z > 40) { float x = p.x, y = 9.f * ss(4, 40, x) * (1 + .12f * ns(V(x * .12f, 1, 1))) - 2 + 2.f * ss(34, 44, x); put(h, fmaxf(p.y - y, 70 - p.z) * .5f, LAND); v3 q = p - V(62, 11.5f, 74); put(h, fmaxf(len2(q.x, q.z) - 1.2f + .05f * q.y, fabsf(q.y) - 4.f), LAND); put(h, len(V(q.x, (q.y - 4.8f) * .8f, q.z)) - 1.0f, LAMPG); } }
  if (VIS & 2) { const int M = 1000; int k;
    { static const float C[2][4] = {{-3.55f, 8.7f, .3f, 1}, {-2.80f, 9.0f, 1.1f, 2}}; for (auto &c : C) { v3 q = p - V(c[0], .50f, c[1]); if (len(q) > 1.f) { put(h, len(q) - .8f, M + WOODM); continue; } q = rotY(q, c[2]); q = rotZ(q, .05f * (c[3] - 1)); float d = cask(V(q.y, q.x, q.z), .27f, .325f, .43f, k); put(h, d * .8f, M + (k == 1 ? HOOP : WOODM)); } }
    { v3 q = rotY(p - V(-1.72f, .24f, 8.75f), .22f); float w = .012f * sinf(q.x * 17) * sinf(q.z * 15); put(h, box(q, V(.42f, .25f, .29f), .07f) - w - .02f * ns(p * 5), M + BALE); float cr = fminf(fabsf(fabsf(q.x) - .18f), fabsf(q.z)); put(h, fmaxf(fabsf(box(q, V(.435f, .265f, .305f), .07f)) - .012f, cr - .012f), M + ROPE_); }
    { v3 q = rotY(p - V(-.72f, .0f, 8.55f), -.3f); int kk; put(h, lantern((q - V(0, .56f, 0)) * .46f, kk) / .46f * .9f, M + BRONZE); }
    { v3 q = rotZ(rotY(p - V(3.75f, .20f, 8.6f), -.25f), .06f); float b = box(q, V(.52f, .20f, .28f), .02f), in = box(q - V(0, .06f, 0), V(.47f, .20f, .23f), .01f); float d = fmaxf(b, -in); v3 l = rotX(q - V(0, .19f, .27f), -1.05f); d = fminf(d, box(l - V(0, .03f, -.27f), V(.53f, .035f, .28f), .015f)); put(h, d, M + WOODM); for (float x : {-.36f, .36f}) put(h, fmaxf(fabsf(q.x - x) - .028f, fabsf(b) - .008f), M + HOOP); }
    { v3 q = rotZ(rotY(p - V(2.55f, .05f, 8.35f), .5f), 1.12f); float d = cone(q, V(0, 0, 0), V(0, .95f, 0), .032f, .026f); d = fminf(d, cone(q, V(-.24f, .86f, 0), V(.24f, .86f, 0), .022f, .022f)); float r = len2(q.x, q.y - .36f); d = fminf(d, fmaxf(fmaxf(len2(r - .38f, q.z) - .032f, q.y - .16f), -9)); for (float x : {-1.f, 1.f}) d = fminf(d, box(rotZ(q - V(x * .33f, .15f, 0), -x * .6f), V(.075f, .10f, .014f), .004f)); d = fminf(d, len2(len2(q.x, q.y - 1.02f) - .06f, q.z) - .012f); put(h, d, M + IRON); }
    lampPost(h, p, LM[1], M); }
  return h; }
static const Lamp LAMPS[] = {
  {{-4.18f, 4.62f, 9.55f}, {1, .82f, .46f}, 1.5f, 6.5f, 1},      // the false lamp on the cliff
  {{4.54f, 2.42f, 6.7f}, {1, .82f, .46f}, 1.4f, 5.5f, 0},
  {{2.f, 9.f, 22.f}, {.74f, .82f, .88f}, .9f, 40, 0},            // the break in the cloud over the sea
  {{-.5f, 4.6f, 2.6f}, {.62f, .68f, .74f}, .85f, 17, 0},
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n2 = fbm(p * 4.f, 3);
  if (s.id == SKY) { s.al = stormSky(-s.v, .55f, .16f, .75f, .22f, .55f, hex(0x2b3139), hex(0x4b545e), hex(0x7d8993)); s.sky = 1; return; }
  if (s.id == ROCK) { if (id0 >= 2000) { v3 q = onto(nearRock, p, nearRock(p)); slateSurf(s, q * 1.7f, .35f, 0, .8f); float sh = 0, y = q.y + .12f * ns(q * 1.1f); if (y < .95f) crust(q, .8f * ss(.33f, .57f, y) * ss(.95f, .76f, y) * patchy(q), sh); if (sh > 0) s.al = mix3(hex(0x757b76), hex(0xa9aaa0), sh); } else { v3 q = p.z > 17.5f ? p : onto(cliff, p, cliff(p)); slateSurf(s, q, ss(1.4f, .5f, p.y), p.z > 17.5f ? .5f : 1.15f, .9f); if (p.z < 17 && p.y > 2.6f) { float g = ss(.25f, .6f, ns(V(p.x * 3.4f, p.y * .5f, p.z * 3.4f)) + .5f * ss(.8f, .1f, fmodf(p.y, 1.45f))); s.al = mix3(s.al, hex(0xa9aca4), .5f * g * ss(.55f, .2f, fabsf(fmodf(p.y - 2.2f, 1.45f) - .1f))); } } }
  else if (s.id == SAND) { float sz = shoreZ(p.x), wet = ss(sz - 3.4f, sz - 1.4f, p.z); s.al = mix3(hex(0x6c665a), hex(0x857c69), .5f + .5f * ns(V(p.x * .6f, 1, p.z * .6f))) * (1 + .15f * n2); s.al = mix3(s.al, hex(0x474b4c), .55f * wet); s.wet = .35f + .65f * wet; s.gl = 26; float k = ss(-2.6f, -4.2f, p.x + .15f * (p.z - 8)) + .75f * ss(.30f, .6f, ns(V(p.x * .55f, 9, p.z * .55f))); Vo o = voro(V(p.x * 5.2f, 2, p.z * 5.2f)); if (k > .05f && o.r < k * .8f && o.a < .47f) { s.al = mix3(hex(0x4a5055), hex(0x8b8a80), h1((int)(o.r * 9999), 3)); s.ln = .5f * ss(.05f, .015f, fabsf(o.a - .46f)); } float wk = ss(.20f, .04f, fabsf(p.z - 9.35f - .35f * sinf(p.x * .8f) - .25f * ns(V(p.x * 1.3f, 4, 0)))); if (wk > .25f && ns(V(p.x * 7, 3, p.z * 11)) > -.35f) { s.al = mix3(hex(0x20261c), hex(0x3a3d28), .5f + .5f * ns(p * 14)); s.wet = .9f; } float ed = foamNet(p.x, p.z, .75f * ss(sz - .9f, sz - .1f, p.z)); s.al = mix3(s.al, hex(0xc9d0d0), ed); }
  else if (s.id == SEA_) { float b, y = sea(p.x, p.z, .10f + .42f * ss(11, 17, p.z), {.10f, -.995f}, b); float sz = shoreZ(p.x), fo = foamNet(p.x, p.z, sat(.85f * b + .9f * ss(sz + 1.6f, sz + .1f, p.z) - .02f * fmaxf(0, p.z - 20))); (void)y; float ship_ = ss(1.3f, .5f, len2((p.x - 3.3f) * .28f, p.z - 14.6f)); fo = fmaxf(fo, foamNet(p.x + 3, p.z, .9f * ship_)); seaSurf(s, hex(0x1d282f), hex(0x4d666a), hex(0x7f8c95), b, fo); }
  else if (s.id == PLANK || s.id == RIBW || s.id == SPAR) { if (s.id == RIBW && p.z < 12.4f && p.y < 1.6f && len(toShip(p) - V(0, 1.5f, 0)) > 6.f) woodSurf(s, p.x + p.y, p.z + p.y * .3f, hex(0x46392d), hex(0x6a5846), 0); else { v3 q = toShip(p); int k = 0; if (s.id != SPAR) ship(q, WR, wrHole, k); if (s.id == SPAR) woodSurf(s, q.y, atan2f(q.z, q.x) * .15f, hex(0x55473a), hex(0x7a6852), 0); else shipSurf(s, k, q.x, q.y, hex(0x473a30), hex(0x72604e)); float y = p.y; s.al = mix3(s.al, hex(0x2c3a30), .6f * ss(1.0f, .1f, y)); float sh = 0; if (y < 1.1f) crust(q, .75f * ss(1.1f, .6f, y) * ss(-.1f, .4f, ns(q * 1.2f)), sh); if (sh > 0) s.al = hex(0x969a90); } }
  else if (s.id == WOODM) { woodSurf(s, p.y, atan2f(p.z - 8.7f, p.x + 3.2f) * .5f + p.x, hex(0x4e4032), hex(0x776149), 0); }
  else if (s.id == IRON || s.id == HOOP) ironSurf(s); else if (s.id == BRONZE) bronzeSurf(s); else if (s.id == LAMPG) { s.al = V(1, .84f, .46f); s.em = V(.35f, .35f, .35f); } else if (s.id == NEST) { s.al = mix3(hex(0x4e463a), hex(0x80745e), .5f + .5f * ns(p * 21)); float g = fr(p.x * 23 + p.y * 31 + 3 * ns(p * 8)); s.ln = .5f * ss(.2f, .06f, fminf(g, 1 - g)); }
  else if (s.id == LAND) { s.al = mix3(hex(0x363f47), hex(0x4c565e), .5f + .5f * ns(p * .15f)); s.sky = 0; } else if (s.id == KELP) weedSurf(s); else if (s.id == ROPE_) ropeSurf(s); else if (s.id == BALE) { s.al = mix3(hex(0x6a6250), hex(0x857b64), .5f + .5f * n2); float a = fabsf(fr(p.x * 46) - .5f), b = fabsf(fr(p.y * 46) - .5f); s.ln = .16f * ss(.35f, .48f, fmaxf(a, b)); }
  else if (s.id == WATER) { s.al = hex(0x0c1116); s.wet = 1; s.gl = 160; }
  s.id = id0; }
#include "main.h"
