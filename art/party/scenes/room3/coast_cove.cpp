// World VI, the Stormwrack Coast: THE WRECK COVE. Rebuilt in real space, 2026-12-23.
// A sea cave at the foot of the wreckers' cliff at low water, seen from inside. The company stands on a shingle bar; between them and
// the mouth lie the eel shallows. A surge drove a ship of the Drowned Kingdom into the mouth, bow first, and there she sticks: a crowned
// woman under her bowsprit, her bronze gone green, a lantern alight on her rail where the bosun keeps his new crew. Behind her the
// storm sea and its white glare: everything in the cave is lit from there, from behind, on its edges.
#include "coast.h"
enum { ROCK = 1, WATER, SEA_, SHINGLE, PLANK, WOODM, IRON, BRONZE, LAMPG, FIGURE, SKY, KELP, ROPE_, HOOP, SPAR, DRIP, DRIFT, CANVAS };
#define WATER_ID 2
#define SKY_ID 11
#define NEARZ 2.3f
#define STEP .85f
#define FARZ 80.f
#define GBOX -9.f, 9.f, -.8f, 8.f, 2.4f, 23.f
#define GCELL .07f
#define SUN_DIR V(-.16f, .34f, 1.f)
#define SUN_TOP 10.f
#define SUN_SOFT 7.f
#define SHAFT 1
#define SHAFT_Z0 5.5f
#define SHAFT_Z1 15.f
#define SHAFT_SOFT 8
static const float SEAY = -.26f; static const Ship SH = {7.2f, 2.3f, 4.1f};
static v3 toShip(v3 p) { v3 q = p - V(8.6f, -1.15f, 18.9f); q = rotY(q, 2.86f); q = rotX(q, .13f); return rotZ(q, -.06f); }         // bow to the left and toward us, nose lifted on the rocks, heeled
// open air of the cave: a long hall, its mouth at Z 13..15
static float roofY(float x, float z) { return 5.2f + .35f * sinf(x * .8f + 1) + .11f * (z - 8) + .5f * ss(6, 3, z); }
static float air(v3 p) { float z = p.z, xl = -5.6f + .9f * ss(10, 14, z) - .8f * ss(8, 5, z), xr = 6.4f - .4f * ss(10, 14, z) + .6f * ss(8, 5, z); float a = smin(smin((p.x - xl) * .9f, (xr - p.x) * .9f, 1.8f), (roofY(p.x, z) - p.y) * .92f, 1.6f);
  if (z > 13.5f) { float wall = 14.8f - z; a = fmaxf(a, -9.f); float mouth = 1.f - powf(powf(fabsf(p.x - .5f) / 5.6f, 2.5f) + powf(fabsf(p.y - .1f) / 5.4f, 2.5f), .4f); float m = mouth * 3.6f; float cut = smin(a, fmaxf(m, wall), .5f); a = z > 16.2f + .4f * ns(V(p.x, p.y, 0)) ? fmaxf(z - 16.2f, cut) : cut; }
  return a; }
static float worn(float y) { return ss(1.6f, .8f, y); }
struct Dr { v3 a; float l, r; }; static std::vector<Dr> DRIPS;
static void setup() { for (int i = 0; i < 30; i++) { float x = -4.2f + 9.4f * h1(i, 1), z = 7.0f + 6.8f * h1(i, 2), l = .15f + .7f * powf(h1(i, 3), 2.f); DRIPS.push_back({V(x, 0, z), l, .04f + .10f * l}); } }
static float barY(float x, float z) { float e = 8.35f + .35f * sinf(x * .7f + 1) + .3f * ns(V(x * .8f, 2, 0)); return .05f * ns(V(x * .6f, 1, z * .6f)) + .015f + .28f * ss(-3.4f, -5.2f, x) + .22f * ss(4.4f, 6.f, x) - .55f * ss(e - .8f, e + 1.2f, z); }
static float stones(float x, float z, float k, float f, float &r) { Vo o = voro(V(x * f, 2, z * f)); r = o.r; return o.r < k && o.a < .48f ? sqrtf(fmaxf(0, .235f - o.a * o.a)) * (.5f + 1.0f * o.r) / f : 0; }
static float lipD(v3 p) { float sx = p.x / p.z * 652 + 740, sy = 300 - (p.y - 1.2f) / p.z * 652, X = fabsf(sx - 744) / 578, Y = sy < 400 ? (400 - sy) / 376 : 0; float e = powf(powf(X, 3.1f) + powf(Y, 3.1f), 1 / 3.1f); return (1 - e) * 330 * 3.4f / 652; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float a = fmaxf(lipD(p) * .8f, fabsf(p.z - 3.5f) - .36f); if (a > .75f) put(h, a - .5f, M + ROCK); else { v3 q = onto(lipD, p, lipD(p)); float e; put(h, (a - slateOut(q * 1.7f, .3f, e) * .42f - slateShells(q, .95f) + .04f) * .36f, M + ROCK); }
    static const float K[6][4] = {{-2.2f, 2.35f, .8f, .040f}, {-1.95f, 2.45f, .5f, .034f}, {-.7f, 2.62f, .35f, .032f}, {.9f, 2.62f, .5f, .034f}, {2.15f, 2.4f, .9f, .042f}, {2.35f, 2.3f, .55f, .036f}}; int i = 0; for (auto &k : K) put(h, weed(p, V(k[0], k[1] + .1f, 3.4f), k[2] + .1f, k[3], ++i * 2.3f), M + KELP); return h; }
  if (VIS & 1) {
    float a = air(p); if (a > 1.6f) put(h, a - 1.1f, ROCK); else { v3 q = onto(air, p, a); float e, o = slateOut(q, worn(p.y), e) + slateShells(q, 1.35f) - .34f * expf(-sq((p.y - .35f) / .35f)); put(h, (a - o) * .36f, ROCK); }
    if (p.y > 2.2f && p.y < 5.6f) for (auto &q : DRIPS) { float dx = p.x - q.a.x, dz = p.z - q.a.z, r2 = dx * dx + dz * dz; if (r2 > 1) { put(h, sqrtf(r2) - .3f, DRIP); continue; } float top = roofY(q.a.x, q.a.z) + .1f, t = (top - p.y) / q.l, d = sqrtf(r2) - q.r * (1.2f - sat(t)) * (1 + .2f * sinf(p.y * 15 + q.l * 30)); put(h, fmaxf(d, top - q.l - p.y) * .8f, DRIP); }
    if (p.y > 1.2f) put(h, p.y - .8f, SHINGLE); else { float r, y = barY(p.x, p.z), s1 = PX < .05f ? stones(p.x, p.z, .34f + .4f * ns(V(p.x * .7f, 5, p.z * .7f)), 8.5f, r) : 0, s2 = PX < .05f ? stones(p.x + 5, p.z, -.02f + .32f * ns(V(p.x * .5f, 8, p.z * .5f)), 3.6f, r) : 0; float wk = ss(.18f, .02f, fabsf(p.z - 7.75f - .3f * sinf(p.x * .8f) - .2f * ns(V(p.x * 1.3f, 4, 0)))); if (wk > .02f && PX < .05f) y += .05f * wk * fabsf(ns(V(p.x * 7, 3, p.z * 11)) + .4f); put(h, (p.y - y - fmaxf(s1, s2)) * .7f, SHINGLE); }
    // water: still in the cave, a sea outside
    if (p.z < 16.4f) { put(h, p.y - SEAY - (PX < .05f ? .0045f * ns(V(p.x * .9f, 0, p.z * 2.1f)) + .0012f * ss(14, 7, p.z) * ns(V(p.x * 3, 3, p.z * 7)) : 0), WATER); } if (p.z > 14.6f) { float b, k = ss(15.4f, 21, p.z), y = SEAY - .02f + sea(p.x, p.z, .06f + .5f * k, {.12f, -.99f}, b) * ss(14.8f, 16.5f, p.z) - .25f * ss(16.0f, 14.8f, p.z); put(h, (p.y - y) * .62f, SEA_); }
    // the ship
    { v3 q = toShip(p); float B = fmaxf(fmaxf(fabsf(q.x) - 9.f, fabsf(q.z) - 2.6f), fmaxf(q.y - 5.2f, -q.y - .3f)); if (B > .4f) put(h, B * .95f, PLANK); else { int k; put(h, ship(q, SH, nullptr, k), PLANK); }
      // the green bronze band along her side, the bowsprit, what is left of her masts, stays, a rail with stanchions
      float v = q.y / 4.4f, sh, hb = shipHB(SH, q.x, sat(v), sh); put(h, fmaxf(fmaxf(fabsf(q.y - .70f * sh) - .055f, fabsf((fabsf(q.z) - hb) * .78f - .03f) - .045f), fabsf(q.x) - 7.6f) * .8f, BRONZE);
      put(h, fmaxf(cone(q, V(5.2f, 4.0f, 0), V(11.6f, 6.6f, .1f), .22f, .10f), (q.x - 11.1f - .35f * fr(q.y * 6 + q.z * 9)) * .7f), SPAR); put(h, cone(q, V(7.9f, 1.6f, 0), V(10.9f, 6.28f, 0), .028f, .028f), ROPE_);
      put(h, fmaxf(cone(q, V(1.8f, 3.2f, 0), V(1.35f, 9.5f, -.3f), .24f, .19f), (q.y - 8.3f - .7f * fr(q.x * 3 + q.z * 4)) * .7f), SPAR); for (int i = 0; i < 6; i++) put(h, cone(q, V(1.4f, 7.9f, -.2f), V(-.4f + .75f * i, 4.55f, (i & 1 ? -1.f : 1.f) * 1.95f), .015f, .015f), ROPE_); put(h, cone(q, V(1.4f, 7.8f, -.2f), V(7.4f, 4.95f, 0), .02f, .02f), ROPE_);
      if (q.y > 4.f && q.y < 5.6f && fabsf(q.x) < 7) { float rx = (fr(q.x / .62f) - .5f) * .62f, z = (fabsf(q.z) - hb * .98f); put(h, fmaxf(len2(rx, z) - .035f, fmaxf(q.y - sh - .62f, sh - q.y - .1f)) * .85f, PLANK); put(h, len2(z, q.y - sh - .62f) - .055f, PLANK); }
      // sail rag and tackle over her side
      { float f; v3 r = V(q.x - 3.6f, q.y - 5.05f, fabsf(q.z) < 9 ? -q.z - 2.12f : 9); put(h, hanging(r, .8f, 1.9f, .09f, .5f, 3, f), CANVAS); }
      { int k; v3 r = q - V(5.9f, 5.42f, -.95f); put(h, lantern(r * .62f + V(0, .0f, 0), k) / .62f * .9f, k ? LAMPG : IRON); put(h, cone(q, V(5.9f, 4.6f, -.95f), V(5.9f, 5.5f, -.95f), .03f, .03f), IRON); }
      // the figurehead: a crowned woman, her face worn smooth, leaning out under the bowsprit
      { v3 r = rotZ(q - V(7.95f, 2.75f, 0), .52f) * (1 / 1.25f); float B2 = len(r - V(0, .55f, 0)) - 1.2f; if (B2 > .3f) put(h, B2, FIGURE); else { float y = r.y; v3 e = r; e.x -= .10f * sinf(y * 2.2f); float R = .17f + .10f * ss(.55f, -.5f, y) + .05f * expf(-sq((y - .62f) / .16f)) - .055f * expf(-sq((y - .36f) / .12f)); float a2 = atan2f(e.z, e.x); float d = fmaxf(fmaxf(len2(e.x, e.z * 1.05f) - R - .012f * sinf(a2 * 11 + y * 3) * ss(.3f, -.2f, y), y - .84f), -y - .75f) * .8f; d = smin(d, cone(r, V(.06f, .80f, 0), V(.09f, .98f, 0), .062f, .056f), .05f); d = smin(d, ell(r - V(.12f, 1.09f, 0), V(.115f, .145f, .098f)), .03f); d = smin(d, cone(r, V(.225f, 1.10f, 0), V(.245f, 1.055f, 0), .012f, .018f), .02f);
          for (float s : {-1.f, 1.f}) { d = smin(d, cone(r, V(.02f, .70f, s * .20f), V(-.10f, .30f, s * .27f), .062f, .05f), .04f); d = smin(d, ell(r - V(.17f, .52f, s * .085f), V(.075f, .08f, .075f)), .04f); d = smin(d, cone(r, V(-.10f, .30f, s * .27f), V(-.28f, .02f, s * .22f), .05f, .036f), .03f); } d = smin(d, ell(r - V(-.05f, .98f, 0), V(.13f, .24f, .115f)) - .008f * sinf(y * 40 + 6 * a2), .04f); { v3 u = r - V(-.02f, -.80f, 0); float ur = len2(u.x, u.y), ua = atan2f(u.y, u.x); d = smin(d, fmaxf(fabsf(fr(ur / .10f - ua / 6.28318f) - .5f) * .10f - .030f, fmaxf(ur - .25f, fabsf(u.z) - .15f + .3f * ur)), .05f); }   /* she ends in a carved scroll, not a saw-cut */ put(h, d * 1.25f * .8f, FIGURE);
          v3 c = r - V(.10f, 1.225f, 0); float cr = len2(c.x, c.z), ca = atan2f(c.z, c.x); put(h, fmaxf(fabsf(cr - .100f - .06f * fmaxf(c.y, 0)) - .009f, fmaxf(c.y - .030f - .030f * fabsf(sinf(ca * 4.f)), -c.y - .02f)) * 1.25f * .7f, BRONZE); } } }
    // two rocks in the shallows
    { static const float R[3][4] = {{-3.7f, -.45f, 12.4f, 1.15f}, {5.35f, -.35f, 10.6f, .75f}, {-1.4f, -.42f, 14.2f, .6f}}; for (auto &r : R) { v3 q = p - V(r[0], r[1], r[2]); float n = len(V(q.x, q.y * .55f, q.z)) - r[3]; if (n > .7f) put(h, n - .4f, ROCK); else { v3 w = V(r[0], r[1], r[2]) + q * (r[3] / fmaxf(len(V(q.x, q.y * .55f, q.z)), .1f)); float e; put(h, (n - slateOut(w * 1.4f, .5f, e) * .45f - slateShells(w, 1.2f)) * .36f, ROCK); } } } }
  if (VIS & 2) { const int M = 1000; int k;
    { v3 q = p - V(-3.0f, 2.2f, 7.3f); if (len2(q.x, q.z) > .8f) put(h, len2(q.x, q.z) - .55f, M + IRON); else { int k2; put(h, q.y < .6f ? lantern(q * .62f, k2) / .62f * .9f : 9.f, M + (q.y < .6f && k2 ? LAMPG : IRON)); put(h, len2(q.x, q.z) - .013f + (q.y < 0 ? 1 : 0), M + ROPE_); } }   // the wreckers' own lantern, let down from the roof
    { v3 q = p - V(-3.35f, .36f, 7.55f); if (len(q) > 1.f) put(h, len(q) - .8f, M + WOODM); else { q = rotZ(rotY(q, -.4f), .30f); float d = cask(V(q.y, q.x, q.z), .26f, .315f, .42f, k); put(h, d * .8f, M + (k == 1 ? HOOP : WOODM)); } }
    { v3 q = rotZ(rotY(p - V(-4.25f, .36f, 7.7f), .35f), -.10f); float b = box(q, V(.40f, .27f, .28f), .012f), g = fr(q.y * 7.4f + .5f); b += .010f * ss(.10f, .03f, fminf(g, 1 - g)); for (float x : {-.30f, .30f}) b = fminf(b, box(V(fabsf(q.x) - .30f, q.y, fabsf(q.z) - .285f), V(.045f, .28f, .018f), .004f)); put(h, b, M + WOODM); }
    { v3 q = p - V(.9f, .06f, 7.45f); float d = cone(q, V(-1.05f, .04f, .1f), V(.15f, .12f, -.05f), .075f, .06f); d = smin(d, cone(q, V(.15f, .12f, -.05f), V(.95f, .07f, .16f), .06f, .028f), .04f); d = smin(d, cone(q, V(.0f, .10f, 0), V(.42f, .42f, -.2f), .04f, .018f), .04f); d = smin(d, cone(q, V(-.55f, .06f, .05f), V(-.8f, .30f, -.16f), .035f, .014f), .04f); put(h, d - .008f * ns(V(p.x * 6, p.y * 30, p.z * 30)), M + DRIFT); }
    { put(h, cone(p, V(2.6f, .10f, 7.9f), V(4.3f, .30f, 7.35f), .022f, .018f), M + WOODM); v3 q = p - V(4.42f, .315f, 7.31f); put(h, fminf(cone(p, V(4.3f, .30f, 7.35f), V(4.62f, .34f, 7.25f), .016f, .006f), cone(p, V(4.36f, .31f, 7.33f), V(4.38f, .22f, 7.22f), .012f, .005f)), M + IRON); (void)q; } }
  return h; }
static float shaftat(v3 p) { return p.y > SEAY && p.z < 15.5f ? 1 : 0; }
static const Lamp LAMPS[] = {
  {{-1.9f, 3.0f, 15.6f}, {.76f, .86f, .88f}, 5.0f, 17, 1},      // the glare of the storm in the cave's mouth
  {{-2.9f, 1.95f, 7.0f}, {1.f, .76f, .42f}, 4.2f, 9, 1},        // the wreckers' lantern
  {{2.6f, 1.8f, 10.4f}, {.66f, .80f, .84f}, 2.6f, 12, 0},         // thrown up off the water
  {{3.3f, 4.2f, 15.6f}, {1, .80f, .44f}, 1.0f, 4.5f, 0},        // her lantern
  {{.4f, 3.4f, 3.2f}, {.60f, .68f, .72f}, .55f, 15, 0},
};
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n2 = fbm(p * 4.f, 3);
  if (s.id == SKY) { s.al = stormSky(-s.v, -.12f, .10f, .55f, .34f, .9f, hex(0x5d6b72), hex(0x869499), hex(0xb4c0c0)); s.sky = 1; return; }
  if (s.id == ROCK) { if (id0 >= 2000) { v3 q = onto(lipD, p, lipD(p)); slateSurf(s, q * 1.7f, .3f, 0, .8f); float sh = 0, y = q.y + .12f * ns(q * 1.1f); if (y < .95f) crust(q, .8f * ss(.33f, .57f, y) * ss(.95f, .76f, y) * patchy(q), sh); if (sh > 0) s.al = mix3(hex(0x757b76), hex(0xa9aaa0), sh); } else { v3 q = onto(air, p, air(p)); if (air(p) > .55f) q = p; slateSurf(s, q, worn(p.y), 1.35f, .9f); } }
  else if (s.id == DRIP) { s.al = mix3(hex(0x5a6262), hex(0x848b86), .5f + .5f * ns(p * 6)); s.wet = 1; }
  else if (s.id == SHINGLE) { float r, y = barY(p.x, p.z), a = stones(p.x, p.z, .34f + .4f * ns(V(p.x * .7f, 5, p.z * .7f)), 8.5f, r), r2, b = stones(p.x + 5, p.z, -.02f + .32f * ns(V(p.x * .5f, 8, p.z * .5f)), 3.6f, r2); (void)y; float k = b > a ? r2 : r; s.al = mix3(hex(0x3e464a), hex(0x7d7c72), h1((int)(k * 99999), 3)) * (1 + .15f * n2); if (a + b <= 0) s.al = hex(0x393f40) * (1 + .3f * n2); s.wet = .55f + .4f * ss(7.2f, 8.4f, p.z); s.gl = 24; float wk = ss(.18f, .04f, fabsf(p.z - 7.75f - .3f * sinf(p.x * .8f) - .2f * ns(V(p.x * 1.3f, 4, 0)))); if (wk > .3f && ns(V(p.x * 7, 3, p.z * 11)) > -.2f) s.al = mix3(hex(0x1e241b), hex(0x363a26), .5f + .5f * ns(p * 14)); }
  else if (s.id == WATER) { s.al = hex(0x0b1216); s.wet = 1; s.gl = 160; }
  else if (s.id == SEA_) { float b; sea(p.x, p.z, .06f + .5f * ss(15.4f, 21, p.z), {.12f, -.99f}, b); float hit = ss(2.2f, .6f, fabsf(p.z - 16.6f)); seaSurf(s, hex(0x2a383d), hex(0x62807e), hex(0x9fb0b0), b, foamNet(p.x, p.z, sat(.9f * b + .85f * hit))); }
  else if (s.id == PLANK || s.id == SPAR) { v3 q = toShip(p); int k = 0; if (s.id == SPAR) woodSurf(s, q.x + q.y, q.z, hex(0x4b3f34), hex(0x6e5d49), 0); else { ship(q, SH, nullptr, k); shipSurf(s, k, q.x, q.y, hex(0x3b3a36), hex(0x635a4a)); } s.al = mix3(s.al, hex(0x2a3a30), .6f * ss(1.6f, .2f, p.y)); float sh = 0; if (p.y < 1.3f) crust(q, .8f * ss(1.3f, .7f, p.y) * patchy(q), sh); if (sh > 0) s.al = hex(0x8f948a); }
  else if (s.id == FIGURE) { s.al = mix3(hex(0x4c4638), hex(0x7e7560), .5f + .5f * n2); float cr = fabsf(ns(V(p.x * 9, p.y * 1.3f, p.z * 9))); s.ln = .4f * ss(.05f, .01f, cr); s.al = mix3(s.al, hex(0x50665c), .5f * ss(.05f, .5f, ns(p * 2.2f))); }
  else if (s.id == BRONZE) bronzeSurf(s); else if (s.id == IRON || s.id == HOOP) ironSurf(s); else if (s.id == LAMPG) { s.al = V(1, .84f, .46f); s.em = V(.35f, .35f, .35f); } else if (s.id == KELP) weedSurf(s); else if (s.id == ROPE_) ropeSurf(s); else if (s.id == CANVAS) s.al = mix3(hex(0x77756a), hex(0x98958a), .5f + .5f * n2);
  else if (s.id == WOODM) woodSurf(s, p.x + .3f * p.y, p.y + p.z * .4f, hex(0x4a3e32), hex(0x6e5c48), 0); else if (s.id == DRIFT) { woodSurf(s, p.x, p.y + p.z, hex(0x7b776c), hex(0x9a9587), 0); }
  s.id = id0; }
#include "main.h"
