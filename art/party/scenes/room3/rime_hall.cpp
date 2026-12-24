// World VIII, the Sundered Rime: THE JARL'S HALL. Second drawing, 2026-12-22, from its description (bg_rime_hall.js, first edition, in git).
// The mead-hall of the hold, looking down its length. Two rows of carved posts (X +-4.6, one every 3.6 m) carry the roof on tie-beams, curved
// braces, an arcade plate and rafters; plank walls stand at X +-8 with sleeping benches along them. The long hearth burns down the middle with the
// cauldron on its chain: the room's light. The floor split when the fire came up: the crack runs the hall's length left of the hearth. Left of it the
// hall froze: rime, icicles, a tapestry stiff as a door, and a hole in the roof where the snow broke through. Right of it the hall burned: posts scaled
// with char, fire still in the seams, a tapestry gone but for its rod. At the far end the great doors are one sheet of black glass, cracked with fire.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
enum { FLOOR = 1, WATER, POST, BEAM, ROOF, WALL, BENCH, KERB, LOG, FLAME, POT, CHAIN, GATE, CLOTHID, SNOW, ICICLE, SKY, SHIELD, CASK, CASKI, BOARD, ASH, HORN, ROD, FPOST, FBEAM };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.6f
#define FARZ 46.f
#define SUN_DIR V(-.34f, 1, .06f)
#define SUN_TOP 11.f
#define SUN_SOFT 14.f
#define SUNHIT(p) sunhit(p)
#define GOBO(p) ragged(p)
#define STEP .74f
#define GBOX -8.4f, 8.4f, -.7f, 10.2f, 2.6f, 34.f
#ifndef GCELL
#define GCELL .07f
#endif
#define SHAFT 1
#define SHAFT_Z0 13.f
#define SHAFT_Z1 20.f
#define VOLUME
#define VOL_Z0 6.f
#define VOL_Z1 33.f
static const float Z0 = 8.6f, DZ = 3.6f, PXX = 4.6f, WX = 8.f, WY = 3.4f, SL = .8f, GZ = 33.f;
static bool sunhit(v3 p) { float k = 7.f - p.y; if (k < -1) return true; float x = p.x - .34f * k, z = p.z + .06f * k; return x > -5.7f && x < -2.3f && z > 13.9f && z < 18.3f; }
// the hole is where the snow broke through: no box
static float ragged(v3 p) { float k = 7.f - p.y, x = (p.x - .34f * k + 4.f) / 1.7f, z = (p.z + .06f * k - 16.1f) / 2.2f; return ss(1.0f, .55f, len2(x, z) * .92f + .34f * ns(V(x * 1.6f, 1, z * 1.6f)) + .14f * ns(V(x * 4.5f, 1, z * 4.5f))); }
static float shaftat(v3 p) { return p.y > 0 ? .50f + .55f * ns(V((p.x + .34f * p.y) * 2.1f, 1, p.z * 2.1f)) : 0; }
static float splitX(float z) { return -2.35f + .30f * sinf(z * .55f + 1) + .13f * sinf(z * 1.7f) + .05f * sinf(z * 5.1f); }
static float splitD(float x, float z) { float w = .26f + .09f * sinf(z * 1.1f + 2) + .05f * sinf(z * 3.9f), d = fabsf(x - splitX(z)) - w; d += .05f * ns(V(x * 4, 0, z * 4)); float b = fabsf(x - splitX(z) - (z - 10.6f) * .52f) - .07f; if (z > 10.4f && z < 13.2f && x > splitX(z)) d = fminf(d, b + .10f * ss(11.8f, 13.2f, z)); return d; }
static float burn(v3 p) { return ss(-.9f, 2.6f, p.x + 1.5f * ns(p * V(.7f, .8f, .5f)) + .5f * ns(p * 2.3f)); }
static float frost(v3 p) { return ss(.9f, -2.6f, p.x + 1.4f * ns(p * V(.7f, .8f, .5f) + V(8, 0, 0)) + .5f * ns(p * 2.1f)); }
static v3 lightIn(v3 p) { return V(.50f, .66f, .78f) * .62f + V(.7f, .28f, .07f) * expf(-len(p - V(0, 1.4f, 12.5f)) / 6.f); }
static void setup() { ICE_LIGHT = lightIn; }
static int bayOf(float z) { return (int)clampf(roundf((z - Z0) / DZ), 0, 6); }
// a carved post. q: from its foot's middle; sx +1 or -1: which row
static float postD(v3 q, float bay, float &gap) { gap = 9; float w = .285f - .010f * q.y * .5f; float d = box(V(q.x, q.y - 3.05f, q.z), V(w, 3.1f, w), .05f); if (d > .25f) return d - .09f;
  float swell = .045f * expf(-sq((q.y - .62f) / .09f)) + .055f * expf(-sq((q.y - 2.72f) / .07f)) + .045f * expf(-sq((q.y - 2.95f) / .05f)) + .035f * expf(-sq((q.y - .80f) / .05f)); d -= swell;
  if (q.y > .92f && q.y < 2.62f && PX < .05f) { float u = fabsf(q.z) > fabsf(q.x) ? q.x : q.z; float g, r = interlace(u, q.y + bay * .7f, .56f, .034f, g); if (fabsf(u) < .245f) { d += .030f - r; gap = g; } }
  d += .006f * ns(V(q.x * 9, q.y * 1.2f, q.z * 9 + bay)) + .012f * ss(.04f, 0, fabsf(ns(V(q.x * 3 + bay * 3, q.y * .4f, q.z * 3)))); return d; }
static float beamBox(v3 p, v3 c, v3 b, float seed) { float d = box(p - c, b, .035f); if (d < .1f) d += .010f * ns(V(p.x * 1.3f + seed, p.y * 9, p.z * 9)) + .006f * ns(p * 14.f); return d; }
static float timbers(v3 p, float &gap, int &kind) { int i = bayOf(p.z); float zc = Z0 + DZ * i, qz = p.z - zc, ax = fabsf(p.x); kind = 0; float d = postD(V(p.x - (p.x > 0 ? PXX : -PXX), p.y, qz), i + (p.x > 0 ? 10 : 0), gap); float g = 9; (void)g;
  auto add = [&](float e) { if (e < d) { d = e; kind = 1; gap = 9; } };
  float hb = .235f, sag = .05f * (1 - sq(p.x / 5)) * (i == 1 ? 2.2f : 1); add(beamBox(p, V(0, 4.36f - sag, zc), V(5.35f, hb, .22f), i));                                       // tie-beam, tired in the middle
  add(beamBox(V(ax, p.y, p.z), V(6.4f, 3.30f, zc), V(1.75f, .15f, .15f), i + 20));                                                                                    // to the wall
  add(fmaxf(fmaxf(fabsf(len2(ax - 2.95f, p.y - 2.72f) - 1.40f - .05f * sinf(p.y * 3)) - .125f, fabsf(qz) - .10f), fmaxf(2.9f - ax, 2.7f - p.y)) + .008f * ns(p * 9));               // braces
  add(beamBox(p, V(0, 7.0f, zc), V(.17f, 2.5f, .15f), i + 30));                                                                                                       // king post
  { float t = (ax - 1.0f) / 2.2f; v3 a = V(.15f, 6.9f, zc), b = V(2.6f, 4.55f, zc); (void)t; v3 pa = V(ax, p.y, p.z) - a, ba = b - a; float h = sat(dot(pa, ba) / dot(ba, ba)); v3 r = pa - ba * h; add(fmaxf(len2(r.x, r.y) - .11f, fabsf(r.z) - .10f)); }   // struts
  float rp = (WY + (WX - ax) * SL - p.y) / 1.2806f; add(fmaxf(fmaxf(fabsf(rp - .24f) - .17f, fabsf(qz) - .13f), WY - .3f - p.y));                                               // principal rafters
  add(beamBox(V(ax, p.y, p.z), V(PXX, 5.92f, 19), V(.19f, .17f, 14), 40)); add(beamBox(V(ax, p.y, p.z), V(WX - .15f, WY - .05f, 19), V(.2f, .16f, 14), 41));                     // plates along the hall
  float cz = fr(p.z / .9f) * .9f - .45f; if (!(p.x < -2.2f && p.x > -5.6f && p.z > 14.f && p.z < 18.f && h1((int)floorf(p.z / .9f), 5) < .75f)) add(fmaxf(fmaxf(fabsf(rp - .10f) - .06f, fabsf(cz) - .055f), WY - .2f - p.y));
  return d; }
static float roof(v3 p) { float ax = fabsf(p.x), rp = (WY + (WX - ax) * SL - p.y) / 1.2806f; float along = (ax * SL * SL + 0) , row = fr((ax * 1.2806f) / .34f); (void)along; float d = fabsf(rp + .06f + .018f * row) - .06f; if (p.x < 0) { float hx = p.x + 4.0f, hz = p.z - 16.05f; float hole = fmaxf(fabsf(hx) - 1.45f, fabsf(hz) - 1.8f) + .28f * ns(V(p.x * 1.3f, 0, p.z * 1.7f)) + .25f * (h1((int)floorf(ax * 1.2806f / .34f), (int)floorf(p.z / 1.4f), 3) - .5f); d = fmaxf(d, -hole); } return d * .85f; }
static float gateArch(float x, float y) { return archRound(x, y, 3.1f, 3.0f); }
static float cauldron(v3 p) { float r = len2(p.x, p.z); float o = smax(ell(p, V(.46f, .40f, .46f)), p.y - .20f, .03f); float in = ell(p - V(0, .03f, 0), V(.42f, .36f, .42f)); float d = fmaxf(o, -in); d = fminf(d, len2(r - .43f, p.y - .20f) - .030f); for (int i = 0; i < 3; i++) { float a = 2.0944f * i + .5f; d = smin(d, cone(p, V(cosf(a) * .26f, -.3f, sinf(a) * .26f), V(cosf(a) * .33f, -.50f, sinf(a) * .33f), .035f, .022f), .03f); } return d; }
static float logs(v3 p, float &al) { float d = 9; const float L[][7] = {{-.55f, .12f, 11.5f, .45f, .16f, 11.95f, .075f}, {.5f, .10f, 11.45f, -.35f, .22f, 12.2f, .085f}, {-.6f, .11f, 12.6f, .55f, .20f, 12.3f, .08f}, {-.4f, .22f, 13.1f, .5f, .12f, 13.8f, .09f}, {.5f, .20f, 13.2f, -.5f, .12f, 14.1f, .08f}, {-.5f, .12f, 14.8f, .5f, .22f, 14.6f, .09f}, {.45f, .12f, 15.2f, -.4f, .2f, 15.9f, .08f}}; for (auto &l : L) { v3 a = V(l[0], l[1], l[2]), b = V(l[3], l[4], l[5]); float e = cone(p, a, b, l[6], l[6] * .85f) + .012f * ns(p * 11); if (e < d) { d = e; al = dot(p - a, nrm(b - a)); } } return d; }
static float shield(v3 p, float seed, float &r) { r = len2(p.x, p.y); float d = fmaxf(r - .43f, fabsf(p.z + .10f * r * r) - .017f); d = fminf(d, len2(r - .425f, p.z + .10f * r * r) - .020f); d = fminf(d, ell(p - V(0, 0, -.02f), V(.095f, .095f, .075f))); return d; (void)seed; }
static H map(v3 p) { H h = {99, 0}; float g; int k;
  if (VIS & 4) { // the near truss: post and brace at the left under rime, post and brace at the right burnt, the tie-beam over us
    if (p.z < 5.4f) { float ax = fabsf(p.x), q = p.z - 4.4f; float d = beamBox(p, V(0, 3.16f - .03f * (1 - sq(p.x / 4)), 4.4f), V(4.6f, .23f, .2f), 7); d = fminf(d, beamBox(V(ax, p.y, p.z), V(4.02f, 1.2f, 4.4f), V(.31f, 2.4f, .3f), 9)); d = fminf(d, fmaxf(fmaxf(fabsf(len2(ax - 2.75f, p.y - 2.02f) - .97f) - .11f, fabsf(q) - .10f), fmaxf(2.7f - ax, 2.f - p.y)) + .008f * ns(p * 9)); put(h, d, 2000 + FBEAM);
      if (p.y > 2.f && p.x < 1.2f) put(h, icicles(p, V(-3.6f, 2.95f, 4.25f), V(-.2f, 2.93f, 4.25f), .12f, .36f, 4), 2000 + ICICLE);
      float al, t = timber(p, V(1.9f, .02f, 3.5f), V(4.6f, .62f, 3.9f), .30f, .30f, 1, 0, 3, al); put(h, t * .8f, 2000 + BOARD); } else put(h, p.z - 4.7f, 2000 + FBEAM);
    if (VIS == 4) return h; }
  if (VIS & 1) { float d = timbers(p, g, k); put(h, d, k ? BEAM : POST);
    if (p.y > 3) put(h, roof(p), ROOF); else put(h, 3.5f - p.y, ROOF);
    float ax = fabsf(p.x); { float pl = fr(p.z / .31f), w = WX - ax; if (w < .3f) w += .010f * h1((int)floorf(p.z / .31f), p.x > 0) + .014f * ss(.05f, 0, fminf(pl, 1 - pl)); put(h, w - .02f, WALL); }
    { v3 q = p - V(5.35f, 0, 8.7f); if (len(q) > 1.9f) put(h, len(q) - 1.5f, LOG); else { float ht2, b = cone(q, V(-.95f, .10f, -.25f), V(.95f, .26f, .20f), .13f, .11f); b = fminf(b, cone(q, V(-.35f, .09f, .35f), V(.55f, .34f, -.35f), .10f, .09f)); b = fminf(b, cone(q, V(.70f, .1f, -.4f), V(-.55f, .12f, .05f), .08f, .07f)); put(h, (b + .02f * ns(p * 9.f)) * .8f, LOG); put(h, fire(q - V(.05f, .16f, 0), .42f, .20f, .85f, 7, 2.7f, ht2), FLAME); } }   // rafters that came down on the burnt side and have not gone out
    { float b = box(V(ax - 7.25f, p.y - .25f, p.z - 21), V(.85f, .25f, 13.4f), .02f); if (b < .12f) { float bz = fr(p.z / 1.7f); b += .012f * ss(.02f, .0f, fminf(bz, 1 - bz)) + .008f * ns(p * 5); } put(h, b, BENCH); }
    // floor: flags, split open; the crack's sides go down to the fire
    if (p.y < .6f) { float s = splitD(p.x, p.z), y = 0; Block b = paving(p.x, p.z, .74f, 1.0f, .85f, 4); y = b.out + .09f * ss(.35f, .0f, s) * (h1(b.row, b.col, 8) - .25f); float sn = 0; { float r = len2((p.x + 3.5f) / 1.5f, (p.z - 16.3f) / 2.0f); sn = .75f * sq(ss(1.25f, .0f, r)) + .10f * ss(1.6f, .8f, r) + .05f * ns(p * 2.4f) * ss(1.5f, .9f, r); } float f = p.y - y; f = fmaxf(f, -(fmaxf(s, -.62f - p.y) + .06f * ns(p * 6))); put(h, f * .7f, FLOOR); if (sn > .02f) put(h, (p.y - sn) * .7f, SNOW); } else put(h, p.y - .35f, FLOOR);
    // the hearth
    if (ax < 1.8f && p.z > 10 && p.z < 17.5f && p.y < 3.2f) { float kx = fabsf(p.x) - .92f, kz = fabsf(p.z - 13.7f) - 2.75f; float u = ax > .8f && kz < 0 ? p.z : p.x, st = fr(u / .52f + .1f), hh = h1((int)floorf(u / .52f + .1f), ax > .8f && kz < 0 ? 1 + (p.x > 0) : 5); float ring = fmaxf(fmaxf(kx, kz), -fmaxf(kx + .30f, kz + .30f)); float kb = fmaxf(ring, p.y - .22f - .05f * hh); kb = fmaxf(kb, -.02f + .0f) ; kb = smax(ring, p.y - .20f - .06f * hh, .04f) + .035f * ss(.06f, 0, fminf(st, 1 - st)) + .015f * ns(p * 5); put(h, kb * .85f, KERB); put(h, fmaxf(p.y - .19f - .05f * ns(p * 2.2f) - .02f * ns(p * 9), fmaxf(kx, kz) + .16f) * .8f, ASH);
      float al; put(h, logs(p - V(0, .13f, 0), al) * .9f, LOG); float ht; put(h, fire(p - V(.02f, .20f, 11.95f), .60f, .22f, .95f, 8, 1.3f, ht), FLAME); put(h, fire(p - V(.0f, .20f, 13.7f), .52f, .55f, 1.35f, 9, 4.1f, ht), FLAME);
      put(h, cauldron(p - V(.12f, 1.12f, 12.2f)), POT); { v3 q = p - V(.12f, 1.32f, 12.2f); put(h, fmaxf(fabsf(len2(q.x, q.y) - .44f) - .012f, fmaxf(fabsf(q.z) - .012f, -q.y)), CHAIN); } } else put(h, fmaxf(fmaxf(ax - 1.6f, fabsf(p.z - 13.7f) - 3.5f), p.y - 3.0f) + .1f, KERB);
    { v3 q = p - V(.12f, 0, 12.2f); if (len2(q.x, q.z) < .5f) { if (p.y > 1.7f && p.y < 4.2f) { float y = 4.2f - p.y, s = .105f, u = y / s, i = floorf(u), v = (u - i - .5f) * s; float x = q.x, z = q.z; if ((int)i & 1) std::swap(x, z); put(h, (len2(len2(x, fmaxf(fabsf(v) - s * .26f, 0)) - s * .30f, z) - s * .11f) * .8f, CHAIN); } } else put(h, len2(q.x, q.z) - .35f, CHAIN); }
    // the far gable and its doors of glass
    { float w = GZ - p.z; if (w < 1.2f) { float ga = gateArch(p.x, p.y); float pl = fr(p.x / .42f); float wall = w + .03f * ss(.06f, 0, fminf(pl, 1 - pl)); wall = fmaxf(wall, -ga); put(h, wall, WALL); float rim = fmaxf(fabsf(ga - .16f) - .19f, w - .28f); put(h, rim, BEAM); v3 q = p; Crust c = crustPlates(q, 1.6f, 9); put(h, fmaxf(w + .10f - c.out * 1.3f - .16f * ns(V(p.x * 1.6f, p.y * .5f, 0)), ga - .05f) * .75f, GATE); } else put(h, w - .7f, WALL); }
    // hangings: at the left a tapestry frozen stiff, at the right a rod with what is left
    if (p.x < -6.6f && p.z > 9 && p.z < 13.6f) { v3 q = V(p.z - 11.0f, p.y - 2.78f, -(p.x + 7.72f)); float f; put(h, hanging(q, 1.25f, 1.95f, .05f, .10f, 2, f), CLOTHID); put(h, cylX(q - V(0, .02f, 0), .035f, 1.45f), ROD); if (p.y < 2.5f) put(h, icicles(p, V(-7.70f, .93f, 9.85f), V(-7.70f, .91f, 12.2f), .16f, .34f, 6), ICICLE); }
    if (p.x > 6.6f && p.z > 9 && p.z < 13.8f) { v3 q = V(p.z - 11.2f, p.y - 2.78f, p.x - 7.72f); float f; put(h, fmaxf(hanging(q, 1.25f, 1.0f, .05f, .9f, 5, f), -(fabsf(q.x + .35f) - .22f)) , CLOTHID); put(h, cylX(q - V(0, .02f, 0), .035f, 1.45f), ROD); }
    if (p.y > 3.f && p.y < 4.6f && p.x < 1.3f) { int i = bayOf(p.z); float z = Z0 + DZ * i; put(h, icicles(p, V(-4.2f, i == 1 ? 4.09f : 4.105f, z - .11f), V(.6f, i == 1 ? 4.015f : 4.075f, z - .11f), .19f, .74f - .05f * i, 10 + i), ICICLE); }
    // shields on the posts' inner faces and fronts
    for (int i = 0; i < 4; i++) for (int s = -1; s < 2; s += 2) { v3 q = p - V(s * PXX, 2.0f + .05f * (i & 1), Z0 + DZ * i - .36f); if (fabsf(q.x) > .7f || fabsf(q.y) > .7f || fabsf(q.z) > .6f) { put(h, fmaxf(fabsf(q.x), fmaxf(fabsf(q.y), fabsf(q.z))) - .48f, SHIELD); continue; } float r; q = rotX(q, .10f); q = rotZ(q, i * .7f + s); float e = shield(q, i, r); if (s > 0) e = fmaxf(e, q.y * .8f + q.x * .5f - .08f - .10f * ns(q * 9)); else if (i == 1) e = fmaxf(e, q.x * .9f - q.y * .3f - .22f - .08f * ns(q * 8)); if (s < 0 && i == 2) { put(h, .12f + fabsf(e), SHIELD); continue; } put(h, e * .9f, SHIELD); }
    { int part; v3 q = rotY(p - V(-4.0f, .34f, 11.3f), .42f); if (len(q) < 1.3f) { float e = cask(q, .27f, .34f, .46f, part); put(h, e * .9f, part == 1 ? CASKI : CASK); } else put(h, len(q) - .9f, CASK); }
    if (p.x > 2.4f && p.y < 1.3f && p.z > 9.4f && p.z < 13) { v3 q = rotZ(rotY(p - V(4.0f, .20f, 10.9f), -.16f), .06f); float e = box(q - V(-.1f, .0f, 0), V(1.15f, .17f, .035f), .012f); for (float x : {-.95f, .6f}) e = fminf(e, box(q - V(x, .02f, .22f), V(.035f, .13f, .20f), .01f)); put(h, e, BOARD); v3 r = p - V(2.7f, .05f, 11.3f); float a = atan2f(r.z, r.x); (void)a; }
    if (p.x < -2.8f && p.x > -4.2f && p.z < 10.6f && p.z > 9 && p.y < .5f) { v3 q = rotY(p - V(-3.4f, .07f, 9.7f), .5f); float t = clampf((q.x + .22f) / .44f, 0, 1), y = .10f * t * t; put(h, (len2(q.y - y, q.z) - mixf(.055f, .008f, t) + .0f) < 0 ? -.001f : fmaxf(len2(q.y - y, q.z) - mixf(.055f, .008f, t), fabsf(q.x) - .22f) * .8f, HORN); }
    if (p.y > 6) put(h, 24 - p.y, SKY); if (p.x < 0 && p.y > 4) put(h, p.x + 26, SKY); }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(p * V(.35f, .8f, .22f) + V(0, -1.3f, 0), 3), ax = fabsf(p.x); float under = ss(4.2f, 8.2f, p.y + 1.6f * n); k = .085f * under * (1 + 1.2f * n); float st = steamAt(p, V(.1f, .7f, 13.f), .5f, 1.9f, 8.5f, .6f, 3); k += .20f * st; float sp = splitX(p.z); float s2 = ss(.7f, .1f, fabsf(p.x - sp - .2f * p.y * ns(V(p.z * .8f, p.y, 1)))) * ss(1.7f, 0, p.y) * sat(.2f + 1.3f * fbm(V(p.x * 1.6f, p.y * 1.2f, p.z * .9f), 2)); k += .16f * s2; k += .006f;
  float r = len(p - V(0, 1.6f, 13)); v3 c = mix3(V(.16f, .135f, .125f), V(.80f, .36f, .12f), expf(-r / 5.2f)) ; c = mix3(c, V(.24f, .29f, .35f), .75f * ss(-.5f, -5.f, p.x) * ss(2, 7, r)); (void)ax; return c * (.75f + .5f * ss(-.3f, .4f, n)); }
static const Lamp LAMPS[] = {
  {{-.25f, .62f, 11.25f}, {1.f, .62f, .27f}, 2.7f, 20, 1},   // the hearth's near end
  {{.0f, 1.3f, 14.4f}, {1.f, .60f, .25f}, 3.2f, 22, 1},    // its middle
  {{5.1f, .85f, 8.3f}, {1.f, .58f, .24f}, 3.4f, 12, 1},     // the fallen rafters, still burning, on the burnt side
  {{-2.35f, -.10f, 7.4f}, {1.f, .44f, .13f}, .9f, 4.2f, 0}, // the split, near and farther
  {{-2.3f, -.05f, 19.f}, {1.f, .46f, .15f}, 1.2f, 6.f, 0},
  {{0.f, 2.8f, 31.0f}, {1.f, .45f, .14f}, 2.4f, 12, 0},     // the glass doors
  {{-3.5f, 3.4f, 2.4f}, {.46f, .60f, .74f}, 1.0f, 13, 0},   // the winter behind us, on the left
  {{-7.0f, 3.0f, 14.f}, {.42f, .58f, .74f}, .8f, 9, 0},
};
#define NLAMP 8
static void timberSurf(Sf &s, float u, float v, float seed, float gap) { float b = burn(s.p), f = frost(s.p); v3 dark = hex(0x3a2a1e), pale = hex(0x6d5238); if (b > .55f + .2f * ns(s.p * 3)) { float heat = ss(.60f, .95f, b) * ss(-.25f, .35f, ns(s.p * .7f + V(3, 1, 0)) + .3f * (s.n.y < -.3f)); charWood(s, V(u, v, seed * .37f), heat); } else { oldWood(s, u, v, seed, dark, pale); s.al = s.al * mixf(1, .45f, ss(.25f, .6f, b)); } if (gap < .5f && s.px < .03f) s.ln = fmaxf(s.ln, .8f * ss(.009f, .002f, gap)); if (f > .02f) rimed(s, f * .95f, V(.35f, 0, -.6f)); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; int i = bayOf(p.z);
  if (s.id == POST) { float gap; v3 q = V(p.x - (p.x > 0 ? PXX : -PXX), p.y, p.z - Z0 - DZ * i); postD(q, i + (p.x > 0 ? 10 : 0), gap); timberSurf(s, p.y, fabsf(s.n.x) > fabsf(s.n.z) ? q.z + .3f : q.x, i * 3 + (p.x > 0), gap); }
  else if (s.id == BEAM) { bool lng = fabsf(fabsf(p.x) - PXX) < .3f && p.y > 5.6f; timberSurf(s, lng ? p.z : fabsf(p.x) < .25f && p.y > 4.7f ? p.y : p.x, fabsf(s.n.y) > .6f ? p.z : (fabsf(p.x) < .25f && p.y > 4.7f ? p.x : p.y), i * 5 + 1, 9); }
  else if (s.id == FBEAM) { bool post = fabsf(p.x) > 3.6f && p.y < 2.9f; timberSurf(s, post ? p.y : p.x, post ? p.x : p.y + p.z, 3, 9); }
  else if (s.id == ROOF) { float ax = fabsf(p.x) * 1.2806f, r = ax / .34f; int row = (int)floorf(r); float f = fr(r), c = p.z / 1.9f + h1(row, 4), fc = fr(c); oldWood(s, p.z, ax, row, hex(0x2a1f18), hex(0x4f3b2a), .35f); s.al = s.al * (.75f + .5f * h1(row, (int)floorf(c), 2)); s.ln = fmaxf(s.ln, .8f * fmaxf(ss(.05f, .015f, fminf(f, 1 - f)), ss(.012f, .003f, fminf(fc, 1 - fc)))); s.al = s.al * mixf(1, .55f, burn(p)); rimed(s, frost(p) * .7f, V(0, -.5f, 0)); }
  else if (s.id == WALL) { bool end = p.z > GZ - .3f; float u = end ? p.x : p.z, W = end ? .42f : .31f; int c = (int)floorf(u / W); float f = fr(u / W); oldWood(s, p.y, u, c, hex(0x33261c), hex(0x5e4630)); s.al = s.al * (.78f + .4f * h1(c, 3)); s.ln = fmaxf(s.ln, .9f * ss(.045f, .015f, fminf(f, 1 - f))); float b = burn(p); if (b > .6f && ns(V(p.y * .7f, 2, u * .8f)) > .15f - .5f * (b - .6f)) charWood(s, V(p.y, u, 0), .55f * ss(.1f, .6f, ns(V(p.y * .6f, 7, u * .7f)))); rimed(s, frost(p) * (.45f + .4f * ss(1.4f, .5f, p.y)), V(0, 0, 0)); }
  else if (s.id == BENCH) { timberSurf(s, p.z, s.n.y > .5f ? p.x : p.y, p.x > 0 ? 8 : 6, 9); }
  else if (s.id == FLOOR) { float d = splitD(p.x, p.z); Block b = paving(p.x, p.z, .74f, 1.0f, .85f, 4); s.al = mix3(hex(0x3f4042), hex(0x63625f), b.h) * (1 + .16f * ns(p * 3) + .10f * ns(p * 11)); s.ln = .85f * ss(.016f, .004f, b.edge); float cr = fabsf(ns(V(p.x * .9f + b.h * 9, b.h2 * 9, p.z * .9f))); if (b.h2 > .45f) s.ln = fmaxf(s.ln, .7f * ss(.03f, .008f, cr)); s.wet = .25f; s.gl = 26;
    if (p.y < -.05f && d < .06f) { s.al = V(.07f, .06f, .06f); float dep = ss(-.05f, -.5f, p.y); float cool = ss(-.05f, .35f, ns(V(p.x * 3.2f, 3, p.z * 2.1f)) + .4f * ns(p * 7)); s.ln = 0; ember(s, p.y < -.45f ? .25f + .9f * cool : 1.05f - .75f * dep + .3f * ns(p * 5), 1, .55f + .6f * dep); }
    else { s.al = s.al * mixf(1, .55f, burn(p) * .8f); s.al = mix3(s.al, V(.10f, .09f, .09f), .7f * ss(.28f, .02f, d)); if (d < .16f) s.gv = V(.75f, .24f, .05f) * (.5f * ss(.16f, .0f, d)); float f = frost(p) * ss(.05f, .5f, d); float ic = ss(.18f, .24f, ns(V(p.x * .55f, 6, p.z * .8f)) + .15f * ns(p * 3)) * ss(.4f, .8f, f); if (ic > .5f) { s.al = mix3(s.al * .7f, V(.44f, .55f, .62f), .55f); s.wet = 1; s.gl = 80; s.gv = V(.03f, .06f, .08f); } else rimed(s, f * .55f, V(0, 0, 0)); if (len2(p.x, (p.z - 13.7f) * .35f) < 1.6f) s.al = s.al * .7f; } }
  else if (s.id == KERB) { s.al = mix3(hex(0x3d3835), hex(0x5f5750), .5f + .5f * ns(p * 2)) * (1 + .2f * ns(p * 9)); s.al = s.al * (.55f + .45f * ss(.8f, 1.1f, fabsf(p.x))); }
  else if (s.id == ASH) { s.al = mix3(V(.12f, .11f, .11f), V(.36f, .34f, .33f), .5f + .5f * ns(p * 6)); Crust c = crustPlates(p, .075f, 3); s.ln = fmaxf(s.ln, .5f * ss(.006f, .001f, c.seam)); if (c.h < .6f) ember(s, .25f + .5f * ns(p * 17.f), 1, .95f); }
  else if (s.id == LOG) { float al = 0; logs(p - V(0, .13f, 0), al); charWood(s, V(al, p.y, p.z), .95f); }
  else if (s.id == FLAME) flameSurf(s, sat((p.y - .20f) / (p.z < 12.8f ? 1.0f : 1.4f)));
  else if (s.id == POT || s.id == CHAIN) { s.al = V(.115f, .108f, .11f) * (1 + .35f * ns(p * 11)); s.wet = .22f; s.gl = 7; }
  else if (s.id == GATE) { Crust c = crustPlates(p, 1.6f, 9); glassSurf(s, c.h); float hot = ss(7.4f, .5f, p.y) * ss(-.42f, .30f, ns(p * .75f + V(2, 5, 0)) + .25f * ns(p * 2.f)); ember(s, c.seam, .055f, 1.05f * hot); if (fabsf(p.x) < .05f + .03f * ns(V(0, p.y * 3, 1))) ember(s, fabsf(p.x), .07f, 1.0f); }
  else if (s.id == CLOTHID) { bool L = p.x < 0; float u = p.z - 11.f, v = 2.78f - p.y; if (L) { s.al = hex(0x46525c); float b1 = fr(v / .65f), m = fabsf(fr(u / .5f + .25f * ((int)floorf(v / .65f) & 1)) - .5f) * .5f; if (b1 < .16f) s.al = hex(0x857348); else if (b1 > .3f && b1 < .86f && m < .10f * (1 - fabsf(b1 - .58f) * 2.6f) + .03f) s.al = hex(0x8c8f8c); s.ln = .5f * ss(.012f, .004f, fabsf(fr(u / .035f) - .5f) * .035f) * .3f; rimed(s, .85f, V(0, 0, 0)); s.wet = .5f; s.gl = 40; } else { s.al = hex(0x5a2f26) * (.55f + .3f * ns(p * 5)); if (v > .45f + .2f * ns(p * 4)) { s.al = V(.05f, .045f, .045f); } } }
  else if (s.id == SNOW) snowSurf(s, .1f); else if (s.id == ICICLE) { icicleSurf(s); s.al = s.al * .8f; }
  else if (s.id == SKY) { s.al = V(.20f, .27f, .35f); s.em = V(.01f, .01f, .01f); s.sky = 1; }
  else if (s.id == SHIELD) { int n = (int)clampf(roundf((p.z + .36f - Z0) / DZ), 0, 6), sd = p.x > 0 ? 1 : -1; v3 q = p - V(sd * PXX, 2.0f + .05f * (n & 1), Z0 + DZ * n - .36f); q = rotZ(rotX(q, .10f), n * .7f + sd); float r = len2(q.x, q.y), a = atan2f(q.y, q.x) + r * 2.2f; bool pale = n == 1 ? (fabsf(q.x) < .07f || fabsf(q.y) < .07f) : n == 3 ? false : fr(a / 1.5708f) < .5f; if (r < .10f || r > .405f) { s.al = V(.24f, .24f, .25f) * (1 + .3f * ns(p * 15)); s.wet = .8f; } else { oldWood(s, q.y, q.x, n, pale ? hex(0x7c7460) : hex(0x2c3a44), pale ? hex(0xa09779) : hex(0x44545c)); float pk = fr(q.x / .11f); s.ln = fmaxf(s.ln, .6f * ss(.05f, .02f, fminf(pk, 1 - pk))); float ct = fabsf(q.y - .6f * q.x - .12f + .3f * (n & 1)); if (ct < .012f && r > .16f && q.x > 0) { s.al = hex(0xb69c70); s.ln = .5f; } } if (sd > 0) { float b = burn(p); if (b > .5f) charWood(s, q, .6f * ss(.05f, .3f, q.y * .8f + q.x * .5f + .2f)); } else rimed(s, .55f, V(.3f, 0, -.4f)); }
  else if (s.id == CASK || s.id == CASKI) { v3 q = rotY(p - V(-4.0f, .34f, 11.3f), .42f); if (s.id == CASKI) { s.al = V(.18f, .17f, .17f); s.wet = .6f; } else { oldWood(s, q.x, atan2f(q.z, q.y) * .3f, 5, hex(0x4a3524), hex(0x7a5a3a)); float st = fr(atan2f(q.z, q.y) * 18 / 6.28318f); s.ln = fmaxf(s.ln, .85f * ss(.09f, .03f, fminf(st, 1 - st))); } rimed(s, .7f, V(0, 0, 0)); }
  else if (s.id == BOARD) { timberSurf(s, p.x, p.y + p.z, 7, 9); }
  else if (s.id == HORN) { s.al = hex(0x9b8a68) * (1 + .3f * ns(p * 14)); s.wet = .5f; }
  else if (s.id == ROD) s.al = hex(0x3b342c);
  s.id = id0; }
#include "main.h"
