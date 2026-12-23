// World II, the Rotmire: THE MOOT-HALL'S EMPTY PILES. Rebuilt in real space, 2026-12-23, from its description.
// The village landing stage at dusk. Across black water stand the stilt houses, thatch sagging and green; between them the double row of oak
// piles that carried the moot-hall, and no hall on them: the heads snapped and splayed, two pulled clean out, and a gangway that ends in the
// air with its rope ladder hanging to nothing. Behind it a wide way has been trodden through the reeds, going off into the fen.
#include "mire_things.h"
enum { DECK = 1, WATER, OAKM, THATCH, DAUB, WOODM, IRON, HORN, REED, HEAD, SKYM, CAP, DARKD, ROPEM, BASK, LAND, SKIN, STALK };
#define WATER_ID 2
#define SKY_ID 11
#define NEARZ 2.6f
#define MIDRECT 280, 250, 1110, 430
#define FARZ 150.f
#define STEP .62f
#define SUN_DIR V(-.24f, .20f, 1)
#define SUN_TOP 7.f
#define SUN_SOFT 9.f
#define GBOX -16.f, 21.f, -.9f, 7.4f, 2.8f, 26.f
#define GCELL .10f
#define VOLUME 1
#define VOL_Z0 9.f
#define VOL_Z1 100.f
#define VOL_N 36
static const float WL = -.55f;                                                         // the water below the stage
struct Hut { float x, z, w, d, f, wh, rise, turn; int s; }; static const Hut HT[] = {{-9.0f, 15.2f, 6.6f, 4.2f, 1.30f, 1.75f, 2.1f, -.16f, 3}, {7.4f, 13.8f, 6.6f, 4.2f, 1.45f, 1.95f, 2.35f, .14f, 7}, {17.4f, 19.5f, 5.6f, 4.f, 1.2f, 1.7f, 2.0f, -.1f, 9}};
static void setup() {}
struct HR { float d; int part; v3 q; float bare; };
// a house on stilts in its own space: x along the ridge, floor at y 0, front toward -Z. part 0 daub, 1 thatch, 2 timber, 3 dark, 4 posts
static HR hut(v3 p, const Hut &H_) { v3 q = rotY(p - V(H_.x, H_.f, H_.z), H_.turn); HR r = {99, 0, q, 0}; float hw = H_.w * .5f, hd = H_.d * .5f; float b = box(q - V(0, 1.2f, 0), V(hw + .8f, 3.4f, hd + .8f)); if (b > 1.f) { r.d = b - .3f; return r; } float al; q.y += .05f * sinf(q.x * .7f + H_.s); r.q = q;
  // walls, with the frame's posts and rails standing proud
  float wx = fabsf(q.x) - hw, wz = fabsf(q.z) - hd, bare; float u = wx > wz ? q.z : q.x; float w = fmaxf(fmaxf(wx, wz), fmaxf(-q.y, q.y - H_.wh - (wx > wz ? H_.rise * sat(1 - fabsf(q.z) / hd) : 0))); w -= daub(u, q.y, H_.s, bare); float dr = fmaxf(fabsf(q.x - .9f) - .42f, fabsf(q.y - .78f) - .80f), wn = fminf(fmaxf(fabsf(q.x + 1.5f) - .30f, fabsf(q.y - 1.05f) - .28f), fmaxf(fabsf(q.x - 2.45f) - .24f, fabsf(q.y - 1.05f) - .26f)); float op = q.z < 0 ? fminf(dr, wn) : 9; w = fmaxf(w, -fmaxf(op, fabsf(q.z + hd) - .22f)); r.d = w * .8f; r.bare = bare; if (q.z < 0) { float dk = fmaxf(op, fabsf(q.z + hd - .20f) - .02f); if (dk < r.d) { r.d = dk; r.part = 3; } }
  float fr1 = 9; { float gx = hw / 3.f, k = (fr(q.x / gx + .5f) - .5f) * gx; fr1 = fmaxf(fmaxf(fabsf(k) - .07f, fabsf(fabsf(q.z) - hd) - .06f), fmaxf(-q.y - .05f, q.y - H_.wh)); fr1 = fminf(fr1, fmaxf(fmaxf(fabsf(q.y - .06f) - .09f, fabsf(fabsf(q.z) - hd) - .08f), fabsf(q.x) - hw - .10f)); fr1 = fminf(fr1, fmaxf(fmaxf(fabsf(q.y - H_.wh + .05f) - .08f, fabsf(fabsf(q.z) - hd) - .07f), fabsf(q.x) - hw - .12f)); if (q.z < 0) fr1 = fminf(fr1, fmaxf(fabsf(op - .035f) - .035f, fabsf(q.z + hd) - .09f)); fr1 += .012f * ns(V(q.x * 4, q.y * 4, q.z)); } if (fr1 * .85f < r.d) { r.d = fr1 * .85f; r.part = 2; }
  // a deck before the door
  { float dk = box(q - V(.2f, -.09f, -hd - .42f), V(hw * .86f, .05f, .52f), .01f) + .02f * ss(.03f, .0f, fabsf(fr(q.x / .24f) - .5f) * .24f - .10f); dk = fminf(dk, box(q - V(0, -.14f, 0), V(hw + .16f, .10f, hd + .1f), .02f)); if (dk * .9f < r.d) { r.d = dk * .9f; r.part = 2; } }
  // thatch: thick, sagging in the middle of the ridge
  { float sag = .28f * (1 - sq(q.x / (hw + .5f))) + .10f * sinf(q.x * 1.3f + H_.s), ry = H_.wh + H_.rise - sag, ey = H_.wh - .28f; float ax = fabsf(q.z), run = hd + .55f, sl = (ry - ey) / run, c = 1 / sqrtf(1 + sl * sl); float over = (ax * sl + q.y - ry) * c; float v = (ax + (ry - q.y) * sl) * c * c * sqrtf(1 + sl * sl), th = .30f; (void)v; float vv = ax / c; Rel t = thatch(q.x, run / c - vv, H_.s + (q.z > 0)); float dd = fmaxf(fmaxf(over - t.out - .02f, -(over + th)), fmaxf(ax - run - .05f * ns(V(q.x * 5, 1, 1)), fabsf(q.x) - hw - .42f - .06f * ns(V(vv * 5, 2, q.z > 0)))); float rd = fmaxf(len2(ax * .8f, q.y - ry - .02f) - .20f - .02f * sinf(q.x * 20), fabsf(q.x) - hw - .45f); dd = smin(dd, rd, .08f); if (dd * .7f < r.d) { r.d = dd * .7f; r.part = 1; } }
  for (int i = 0; i < 4; i++) for (float z : {-hd * .82f, hd * .82f}) { float x = -hw * .9f + hw * .6f * i; v3 a = V(x + .12f * (h1(i, H_.s) - .5f), WL - H_.f - 1.f, z), bb = V(x, -.1f, z); float d = pile(q, a, bb, .11f, 0, i + H_.s); if (d < r.d) { r.d = d; r.part = 4; } } (void)al;
  return r; }
struct Pl { float x, z, h, lx, lz, sn; }; static const Pl PL[] = {{-5.2f, 19.6f, 2.0f, -.25f, 0, .5f}, {-4.9f, 22.4f, 1.5f, -.1f, .1f, .6f}, {-3.4f, 19.8f, 2.7f, .08f, 0, .4f}, {-3.0f, 22.6f, 2.1f, .1f, 0, .7f}, {-1.5f, 19.7f, 1.3f, .35f, -.2f, .8f}, {-1.0f, 22.6f, 2.4f, -.05f, 0, .5f}, {.4f, 19.9f, 2.9f, .02f, 0, .3f}, {.9f, 22.5f, 1.1f, .5f, 0, .9f}, {2.2f, 19.8f, 1.8f, .3f, 0, .6f}, {2.7f, 22.5f, 2.5f, .05f, 0, .5f}, {3.9f, 20.f, 2.4f, .5f, 0, .5f}};
static float deckY(v3 p, float &al, int &bi) { float u = p.x / .34f + .02f * sinf(p.z * .7f); int i = (int)floorf(u); bi = i; float f = (u - i - .5f) * .34f; al = p.z; float e = .17f - fabsf(f); float o = .022f * (h1(i, 2) - .5f) + .03f * (h1(i, 3) - .5f) * f / .17f + .008f * ns(V(p.x * 12, 1, p.z * 1.6f)) + .012f * ns(V(i * 3.3f, 2, p.z * .8f)); float jz = fr((p.z + 1.7f * h1(i, 5)) / 2.6f), je = fminf(jz, 1 - jz) * 2.6f; e = fminf(e, je); return mixf(-.09f, o, ss(.004f, .020f, e + .006f * ns(V(p.x * 9, 3, p.z * 9)))); }
static float deckEnd(int i) { return 9.9f + .5f * (h1(i, 9) - .5f) + (h1(i, 11) < .16f ? -1.0f * h1(i, 12) : 0); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt; float al;   // left, the boathouse's doorpost with fungus on it, its eave of thatch above with a lantern and eel baskets. Right, a mooring post, reeds
    put(h, pile(p, V(-3.62f, -.2f, 3.9f), V(-3.56f, 3.4f, 3.9f), .21f, 0, 3), M + OAKM); put(h, shelf(p - V(-3.42f, 1.75f, 3.72f), .17f, 3, 5), M + CAP); put(h, shelf(p - V(-3.66f, 1.10f, 3.70f), .12f, 2, 8), M + CAP);
    { float sl = .52f, over = (p.y - 2.62f + sl * (p.x + 2.6f) * .30f - .5f * (p.z - 4.2f) * .4f); float x = p.x, z = p.z; (void)sl; Rel t = thatch(z, p.x * .9f + 9, 4); float un = -over - .10f * fabsf(sinf(x * 9.8f)) * .4f - .05f * ns(V(x * 7, 1, z * 7)) - .02f * ns(V(x * 30, 2, z * 9)); float d = fmaxf(un, fmaxf(x + 1.75f + .10f * ns(V(z * 6, 1, 1)) + .06f * ns(V(z * 19, p.y * 5, 1)), fabsf(z - 4.1f) - .75f)); d = fmaxf(d, p.y - 3.6f); put(h, d * .7f, M + THATCH); (void)t; }
    put(h, timber(p, V(-4.6f, 2.55f, 3.9f), V(-1.95f, 2.42f, 3.95f), .15f, .16f, 0, .3f, 6, al) * .9f, M + WOODM);
    { v3 q = p - V(-2.40f, 2.35f, 3.9f); float d = lantern(q * .78f, pt) / .78f; put(h, d * .9f, M + (pt == 1 ? HORN : IRON)); }
    { static const float B[][3] = {{-2.95f, 2.36f, .46f}, {-3.22f, 2.40f, .38f}}; for (auto &b : B) { v3 q = p - V(b[0], b[1], 3.95f); float y = -q.y / b[2], R = b[2] * (.10f + .30f * ss(0, .35f, y) - .24f * ss(.45f, 1.f, y)), r = len2(q.x, q.z), a = atan2f(q.z, q.x); float d = fmaxf(fabsf(r - R + .008f * sinf(q.y * 190) * sinf(a * 11)) - .010f, fmaxf(q.y, -q.y - b[2])); put(h, d * .7f, M + BASK); put(h, rope(p, V(b[0], 2.5f, 3.95f), V(b[0], b[1] - .02f, 3.95f), .010f, 0), M + ROPEM); } }
    put(h, pile(p, V(3.62f, -.3f, 3.7f), V(3.55f, 1.55f, 3.7f), .17f, .15f, 9), M + OAKM); put(h, len2(len2((p.x - 3.57f), (p.z - 3.7f)) - .185f, p.y - 1.12f - .05f * sinf(p.x * 9)) - .024f, M + ROPEM); put(h, len2(len2((p.x - 3.57f), (p.z - 3.7f)) - .187f, p.y - 1.06f - .04f * sinf(p.x * 9 + 2)) - .024f, M + ROPEM); put(h, shelf(p - V(3.50f, .72f, 3.56f), .13f, 3, 12), M + CAP);
    { float r = reeds(p - V(3.05f, -.5f, 3.4f), .4f, 1.35f, 14, 5, .4f, pt); put(h, r, M + (pt ? HEAD : REED)); r = reeds(p - V(-3.1f, -.5f, 3.3f), .35f, 1.05f, 11, 9, .2f, pt); put(h, r, M + (pt ? HEAD : REED)); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    // the stage: planks end where they end
    if (p.y > .8f) put(h, p.z < 11.2f ? p.y - .4f : fmaxf(10.6f - p.z, .4f), DECK); else if (p.z < 11.5f) { float al; int i; float o = deckY(p, al, i), d = fmaxf((p.y - o) * .75f, fmaxf(p.z - deckEnd(i), -p.y - .09f)); put(h, d, DECK); float bm = box(V((fr(p.x / 2.6f) - .5f) * 2.6f, p.y + .22f, p.z), V(.11f, .12f, 9.7f)); put(h, fmaxf(bm, p.z - 9.6f), DECK); for (int k = -4; k < 5; k++) if (fabsf(p.x - k * 2.6f - 1.3f) < 1.4f) put(h, pile(p, V(k * 2.6f + 1.3f, -2.f, 9.55f), V(k * 2.6f + 1.32f, .30f + .45f * h1(k + 9, 3), 9.58f), .13f, .05f, k + 9), OAKM); }
    if (p.y > .3f) put(h, p.y, WATER); else put(h, p.y - WL + (PX < .05f ? .0010f * ns(V(p.x * 1.6f, 0, p.z * 4)) : 0), WATER);
    for (auto &k : HT) { HR r = hut(p, k); put(h, r.d, r.part == 0 ? DAUB : r.part == 1 ? THATCH : r.part == 2 ? WOODM : r.part == 3 ? DARKD : OAKM); }
    // the piles of the hall that is not there
    for (int i = 0; i < 11; i++) { const Pl &k = PL[i]; if (len2(p.x - k.x, p.z - k.z) > 1.6f) { put(h, fmaxf(len2(p.x - k.x, p.z - k.z) - 1.1f, p.y - k.h - .5f), OAKM); continue; } put(h, pile(p, V(k.x, WL - 1, k.z), V(k.x + k.lx, WL + k.h + .6f, k.z + k.lz), .21f, k.sn, i + 3), OAKM); }
    put(h, pile(p, V(-2.6f, WL - .05f, 17.4f), V(.9f, WL + .34f, 18.4f), .20f, .5f, 31), OAKM); put(h, pile(p, V(1.6f, WL - .3f, 17.6f), V(4.0f, WL + .55f, 18.7f), .20f, .4f, 33), OAKM);
    // the gangway that goes nowhere, from the right-hand house, its ladder
    { v3 q = p - V(3.35f, 1.40f, 13.6f); float b = box(q, V(1.75f, 2.2f, .8f)); if (b > .4f) put(h, b, WOODM); else { float t = (1.55f - q.x) / 3.f, y = q.y + .16f * t * t + .02f; float d = 9; int i = (int)floorf(q.x / .22f); float f = (q.x / .22f - i - .5f) * .22f; if (h1(i, 6) > .12f) d = box(V(f, y - .02f * h1(i, 7), q.z - .05f * (h1(i, 8) - .5f)), V(.095f, .022f, .46f), .006f); for (float z : {-.36f, .36f}) d = fminf(d, box(V(q.x, y + .08f, q.z - z), V(1.5f + .1f * z, .055f, .05f), .01f)); d = fmaxf(d, fabsf(q.x) - 1.55f); for (float x : {.9f, -.35f}) d = fminf(d, fminf(cone(q, V(x, -.1f, -.34f), V(x + .08f, .72f, -.36f), .032f, .028f), cone(q, V(x, -2.4f, -.36f), V(x, -.1f, -.34f), x > 0 ? .06f : .001f, x > 0 ? .055f : .001f))); put(h, d * .85f, WOODM); v3 a = V(-1.35f, -.12f, -.30f), e = V(-1.50f, -1.62f, -.34f); float ld = 9; for (float o : {0.f, .38f}) ld = fminf(ld, cone(q, a + V(o * .55f, 0, o), e + V(o * .55f, o * .5f, o), .014f, .013f)); for (int k = 0; k < 5; k++) { v3 m = a + (e - a) * (.14f + .19f * k); if (k == 3) continue; ld = fminf(ld, cone(q, m, m + V(.21f, .16f * (.14f + .19f * k), .38f), .017f, .016f)); } put(h, ld * .85f, ROPEM); } }
    // the far bank: reeds standing thick, but for the way that was trodden
    if (p.z > 27.f) { float way = ss(1.f, 3.2f, fabsf(p.x - .5f - .05f * (p.z - 28)) - .05f * (p.z - 28)); float top = -.25f + (1.35f + .35f * ns(V(p.x * .3f, 1, p.z * .1f)) + .25f * ns(V(p.x * 2.2f, 1, p.z * 2.2f)) + .22f * ns(V(p.x * 9.f, 1, p.z * 2.f))) * mixf(.16f, 1.f, way) * ss(28.f, 30.f, p.z + ns(V(p.x * .8f, 1, 1))); put(h, fmaxf((p.y - top) * .45f, 27.6f - p.z), REED); if (p.z > 60) { float hl = p.y - 1.5f - 1.6f * ns(V(p.x * .05f, 1, 3)) - .5f * ns(V(p.x * .3f, 1, 5)); put(h, fmaxf(hl * .6f, 105 - p.z), LAND); } } else put(h, 28.2f - p.z + .4f, REED);
    // reeds in the shallows
    { static const float R[][4] = {{-3.9f, 12.0f, 1.7f, 1}, {-12.9f, 12.6f, 1.8f, 2}, {11.6f, 12.6f, 1.8f, 4}, {-6.6f, 18.3f, 1.8f, 5}}; int pt; for (auto &r : R) { float d = reeds(p - V(r[0], WL, r[1]), .6f, r[2], 14, (int)r[3], .35f, pt); put(h, d, pt ? HEAD : REED); } } }
  if (VIS & 2) { const int M = 1000; int pt; float al;
    // on the stage: a coil of rope, a pair of eel baskets, a mooring post with the reeve's tallies on it, toadstools in the planks
    { v3 q = p - V(-4.6f, 0, 8.9f); float b = len(q) - .8f; if (b > .3f) put(h, b, M + ROPEM); else { float r = len2(q.x, q.z), a = atan2f(q.z, q.x); float d = 9; for (int i = 0; i < 4; i++) d = fminf(d, len2(r - .30f + .02f * i - .02f * sinf(a * 2 + i), q.y - .035f - .055f * i - .01f * sinf(a * 3 + i * 2)) - .030f); put(h, d + .004f * sinf(a * 60 + q.y * 80), M + ROPEM); } }
    { v3 q = p - V(-3.55f, .22f, 9.2f); q = rotY(q, .5f); float b = len(q) - .8f; if (b > .3f) put(h, b, M + BASK); else { float y = (q.x + .5f) / 1.0f, R = .10f + .16f * ss(0, .4f, y) - .10f * ss(.55f, 1.f, y), r = len2(q.y, q.z), a = atan2f(q.y, q.z); put(h, fmaxf(fabsf(r - R + .010f * sinf(q.x * 95) * sinf(a * 9)) - .012f, fabsf(q.x) - .5f) * .7f, M + BASK); } }
    { put(h, pile(p, V(3.25f, -1.f, 9.2f), V(3.35f, 1.15f, 9.2f), .13f, 0, 17), M + OAKM); for (int i = 0; i < 4; i++) { v3 q = rotZ(p - V(3.30f + .02f * (i & 1), .98f - .13f * i, 9.05f), .12f * (h1(i, 3) - .5f) * 4); put(h, box(q, V(.15f, .018f, .012f), .004f), M + WOODM); } put(h, len2(len2(p.x - 3.31f, p.z - 9.2f) - .145f, p.y - .42f) - .02f, M + ROPEM); }
    { float t = toads(p - V(1.55f, .0f, 9.0f), .14f, .15f, 6, 5, pt); put(h, t, M + (pt ? CAP : STALK)); t = toads(p - V(-1.9f, .0f, 9.4f), .10f, .11f, 4, 9, pt); put(h, t, M + (pt ? CAP : STALK)); }
    // the lantern by the right-hand door
    { v3 q = p - V(5.3f, 2.95f, 11.25f); put(h, cone(p, V(5.3f, 2.98f, 11.7f), V(5.3f, 2.98f, 11.2f), .02f, .018f), M + IRON); float d = lantern(q * .8f, pt) / .8f; put(h, d * .9f, M + (pt == 1 ? HORN : IRON)); } (void)al;
    // one of the village, in the shallows, brown as the piles
    { v3 q = rotY(p - V(-.6f, WL + .02f, 11.1f), .35f); if (len(q) < 1.2f) { float d = ell(q, V(.42f, .13f, .19f)); d = smin(d, ell(q - V(.55f, .02f, .02f), V(.13f, .10f, .10f)), .06f); d = smin(d, cone(q, V(.30f, .02f, -.16f), V(.62f, .0f, -.42f), .045f, .03f), .04f); d = smin(d, cone(q, V(-.36f, .0f, .05f), V(-.95f, -.03f, .12f), .08f, .05f), .06f); put(h, (d + .008f * ns(q * 14.f)) * .8f, M + SKIN); } else put(h, len(q) - .9f, M + SKIN); }
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .14f, p.y * .7f, p.z * .09f), 4); k = .045f * ss(1.6f, -.4f, p.y + .9f * n) * sat(.6f + 1.2f * n) * ss(11, 20, p.z) + .0026f; return mix3(V(.20f, .23f, .16f), V(.42f, .44f, .27f), ss(20, 70, p.z)); }
static const Lamp LAMPS[] = { {{5.3f, 2.78f, 11.15f}, {1.f, .70f, .36f}, 6.0f, 9.f, 1}, {{-2.40f, 2.1f, 3.75f}, {1.f, .70f, .36f}, 1.6f, 4.5f, 1}, {{-3.2f, 2.5f, 7.f}, {1.f, .72f, .40f}, 1.5f, 6.5f, 0}, {{1.2f, 2.6f, 3.6f}, {.58f, .62f, .54f}, .9f, 14, 0}, {{-4.f, 6.f, 9.f}, {.52f, .58f, .46f}, 2.2f, 22, 0} };
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Sky SK = {{.29f, .30f, .20f}, {.075f, .09f, .072f}, {.15f, .165f, .13f}, {.36f, .35f, .17f}, -.20f, .42f, .11f};
  switch (s.id) {
    case SKY_ID: fenSky(s, SK); break;
    case WATER: s.al = hex(0x14170f); s.wet = 1; s.gl = 90; break;
    case DECK: { float al; int i; deckY(p, al, i); woodSurf(s, p.z, p.x, hex(0x40372a), hex(0x827356), .34f); s.al = s.al * (.78f + .44f * h1(i, 21)); s.al = mix3(s.al, hex(0x4a5a2c), .55f * ss(.12f, .5f, ns(V(p.x * 1.1f, 2, p.z * .8f)))); s.al = mix3(s.al, hex(0x1c1812), .5f * ss(.1f, .5f, ns(V(p.x * .7f, 7, p.z * .6f)))); s.wet = .55f * ss(-.1f, .4f, ns(V(p.x * .5f, 9, p.z * .7f))) + .15f; s.gl = 26; break; }
    case THATCH: { if (id0 >= 2000) { float a = fr(p.x * 30 + 2 * ns(p * 4.f)); s.al = mix3(hex(0x453d24), hex(0x857646), .5f + .6f * ns(V(p.x * 16, p.y * 5, p.z * 5))); s.al = mix3(s.al, hex(0x5a7030), .5f * ss(.1f, .5f, ns(p * 1.8f))); s.ln = .35f * ss(.18f, .05f, fminf(a, 1 - a)) * (s.px < .012f); break; } for (auto &k : HT) { v3 q = rotY(p - V(k.x, k.f, k.z), k.turn); if (fabsf(q.x) > k.w * .5f + .8f || fabsf(q.z) > k.d * .5f + .9f) continue; q.y += .05f * sinf(q.x * .7f + k.s); float hw = k.w * .5f, hd = k.d * .5f, sag = .28f * (1 - sq(q.x / (hw + .5f))) + .10f * sinf(q.x * 1.3f + k.s), run = hd + .55f, sl = (k.wh + k.rise - sag - k.wh + .28f) / run, c = 1 / sqrtf(1 + sl * sl), v = run / c - fabsf(q.z) / c; thatchSurf(s, thatch(q.x, v, k.s + (q.z > 0)), q.x + k.s, v); } break; }
    case DAUB: { for (auto &k : HT) { HR r = hut(p, k); if (r.d > .2f) continue; float u = fabsf(s.n.x) > .7f ? r.q.z : r.q.x; daubSurf(s, u + k.s, r.q.y, r.bare); } break; }
    case WOODM: woodSurf(s, fabsf(s.n.y) > .7f ? p.z : p.y, fabsf(s.n.y) > .7f ? p.x : p.x + p.z, hex(0x382e20), hex(0x6e5e42), 0); s.al = mix3(s.al, hex(0x4c5a2c), .4f * ss(.15f, .5f, ns(p * 2.f))); break;
    case OAKM: oakSurf(s, atan2f(s.n.x, s.n.z) * .2f, p.y); if (id0 < 1000) s.al = mix3(s.al, s.al * .5f, ss(.35f, .1f, p.y - WL)); break;
    case IRON: blackIron(s, .8f); break; case HORN: s.al = hex(0xffc670); s.em = V(.05f, .05f, .05f); break;
    case REED: reedSurf(s, 0); if (p.z > 26) { float f = fr(p.x * 5 + 1.4f * ns(V(p.x * 2, p.y, 1))); s.ln = .4f * ss(.2f, .06f, fminf(f, 1 - f)); s.al = s.al * .7f; } break; case HEAD: reedSurf(s, 1); break;
    case CAP: if (id0 >= 2000) shelfSurf(s); else capSurf(s); break; case STALK: s.al = hex(0xa89c78); break;
    case DARKD: s.al = hex(0x0e0c08); break; case ROPEM: ropeSurf(s); s.al = s.al * .7f; break;
    case BASK: { float a = fr((p.x + p.z) * 24), b = fr(p.y * 26); s.al = mix3(hex(0x4c4028), hex(0x8a7850), .5f + .5f * ns(p * 14.f)); s.ln = .4f * fmaxf(ss(.2f, .08f, fminf(a, 1 - a)), ss(.2f, .08f, fminf(b, 1 - b))) * (s.px < .02f); break; }
    case LAND: s.al = hex(0x26291c); break;
    case SKIN: s.al = mix3(hex(0x34200f), hex(0x6a4426), .5f + .5f * ns(p * 18.f)); s.wet = 1; s.gl = 34; break;
  }
  s.id = id0; }
#include "main.h"
