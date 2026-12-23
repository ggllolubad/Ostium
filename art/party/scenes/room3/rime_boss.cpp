// World VIII, the Sundered Rime: THE RIVEN GLACIER (boss room, the Riven Jarl). Second drawing, 2026-12-22, from its description
// (bg_rime_boss.js, first edition, in git). Night, where the jarl's hall fell and the glacier tore in two. Fire at the left, ice at the right, as he is.
// The split runs away from us to X 17, Z 60: its left wall a cliff of black glass where the fire came up and froze, its right wall white glacier
// ice leaning in, broken into towers at the top. The gulf between them glows from far below, and out of its far end a column of ash and fire climbs
// into the night and spreads: the light of the room, straight behind the jarl. We stand at the brink: black crust at the left with what is left of
// the hall (burnt posts, rafters fallen across them, the hold's standard), wind-packed snow at the right; a crack runs from the brink between our feet.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
#define SKY_ID 7
enum { CRUST = 1, WATER, SNOW, BGLASS, ICE, PLUME, SKY, CHARP, CLOTHID, FAR_, GULF, BLOCK, IRON, FGLASS, FICE, ICICLE, SHIELD, MELT };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.2f
#define FARZ 260.f
#define SUN_DIR V(.50f, .80f, -.45f)
#define SUN_TOP 14.f
#define SUN_SOFT 8.f
#define STEP .66f
#define GBOX -13.f, 20.f, -3.f, 13.f, 2.4f, 40.f
#ifndef GCELL
#define GCELL .10f
#endif
#define VOLUME
#define VOL_Z0 6.f
#define VOL_Z1 90.f
static const v3 UP = nrm(V(-.14f, 1, .08f)); static const v2 WIND = {-.80f, .60f};
IN float gulfX(float z) { return 4.9f + .235f * (z - 12) + .5f * sinf(z * .23f + 1); }           // the middle of the split
IN float gulfW(float z) { return (2.9f + .5f * sinf(z * .31f)) * ss(11.6f, 15.5f, z) + .02f * fmaxf(z - 15, 0); }                 // half its width
static float crackX(float z) { return 4.35f + .10f * (11.8f - z) * (11.8f - z) * .16f + .32f * sinf(z * 1.3f) + .10f * sinf(z * 3.9f); }
static float crackD(v3 p, float &w) { float z = p.z; w = 0; if (z > 13.5f || z < 2.4f) return 9; w = .10f + .16f * ss(7, 12.4f, z) + .03f * sinf(z * 5); float d = fabsf(p.x - crackX(z)) + .05f * ns(p * 3.f); float b = fabsf(p.x - crackX(8.9f) + 1.15f * (8.9f - z) * (1 + .1f * ns(V(z * 2, 0, 0)))) * .66f; if (z < 8.9f && z > 6.6f && b < d) { d = b; w *= .55f * ss(6.6f, 7.8f, z) + .1f; } return d; }
static float gulfD(v3 p) { return (gulfW(p.z) - fabsf(p.x - gulfX(p.z)) - .35f * ns(V(p.x * .7f, p.y * .4f, p.z * .7f)) - .12f * ns(p * 2.f)) * .9f; }   // > 0 in the gulf
// the cliffs. cL: distance to the black one (< 0 inside); cR: the white one
static float cL(v3 p) { float z = p.z, xr = gulfX(z) - gulfW(z) - .35f - .16f * p.y * ss(9, 0, p.y - 3) + .5f * ns(p * .3f), top = 11.5f - .10f * (z - 17) + 1.6f * ns(V(p.x * .4f, 1, z * .3f)) - .55f * fmaxf(xr - p.x - 1.4f, 0) , fr0 = 16.2f + .30f * (gulfX(16) - 2.2f - p.x) + .5f * ns(p * .35f); return smax(smax(p.x - xr, p.y - top, .5f), smax(fr0 - z, z - 60, 1.f), .7f) * .9f; }
static float cR(v3 p) { float z = p.z, xl = gulfX(z) + gulfW(z) + 1.0f + 2.1f * ss(26, 13, z) - .13f * fmaxf(p.y - 1.5f, 0) + .5f * ns(p * .3f + V(5, 0, 0)), top = 9.4f - .02f * (z - 14) + 2.1f * ns(V(p.x * .5f, 1, z * .4f)) , fr0 = 13.4f + .16f * (p.x - 7) + .5f * ns(p * .3f); return smax(smax(xl - p.x, p.y - top, .4f), smax(fr0 - z, z - 62, 1.f), .7f) * .88f; }
static const Puff PL[] = {{{17.5f, -2, 66}, 3.2f}, {{17.8f, 6, 66}, 3.4f}, {{19.2f, 13, 66.5f}, 4.4f}, {{22.f, 20, 67}, 6.0f}, {{27.f, 26, 69}, 8.f}, {{36.f, 30, 71}, 9.5f}, {{52.f, 33, 74}, 11.f}};
static const Puff PL2[] = {{{21.f, 19, 68}, 5.f}, {{11.f, 23.5f, 71}, 6.0f}, {{-3.f, 26.5f, 75}, 6.5f}, {{-18.f, 28, 79}, 6.f}, {{-38.f, 30, 84}, 5.f}};
static float plume(v3 p) { return smin(column(p, PL, 7, 3.f), column(p, PL2, 5, 3.f), 4.f); }
struct Bl { v3 p, r; float t, s; }; static std::vector<Bl> BLK, OBS;
static float iceSide(float x, float z) { return ss(-.35f, .35f, x - crackX(fminf(z, 13)) + .25f * ns(V(x * 2, 1, z * 2))); }
static float groundY(float x, float z, float y, float &ice) { ice = iceSide(x, z); v3 q = V(x, 0, z); Crust c = crustPlates(V(x, .3f, z * 1.15f), 1.25f, 7); float calm = ss(7.f, 8.2f, z) * ss(14.f, 11.5f, z) * ss(3.2f, 1.6f, x); float F = ss(9.6f, 8.0f, z); /* where we stand the crust froze flat, in one piece, cracked but not heaved */ float g = mixf(c.out * (1.15f - .75f * calm), -.05f + .035f * (c.h - .5f) - .035f * ss(.035f, .008f, c.seam), F) + .10f * (1 - .72f * F) * ropy(V(x, 0, z), nrm(V(.5f, 0, 1)), .42f) * ss(.05f, .25f, c.seam) + .12f * (1 - .6f * F) * ns(q * .4f); g += .5f * ss(-6.5f, -10, x) * (1 + ns(q * .8f)); if (ice > .01f) { float d = -.04f + drift(x, z, y, WIND, .36f, 6) + .35f * sq(ss(7, 11, x)); for (auto &b : BLK) d = fmaxf(d, banked(x, z, b.p + V(-.3f * b.r.x, 0, 0), b.r.x * 2.4f, b.r.y * .6f)); d += .35f * sq(ss(2.2f, 0, cR(V(x, .8f, z)))); g = mixf(g, d, ice); } return g; }
static v3 lightIn(v3 p) { float r = len(p - V(12.f, 1, 34)); v3 fire = V(1.15f, .42f, .10f) * (1.0f * expf(-gulfD(p) * -1.1f) * ss(3.5f, -1.5f, p.y) + .35f * expf(-r / 14.f)); v3 moon = V(.42f, .62f, .78f) * (.42f + .58f * ss(-1, 9, p.y)); float w, d = crackD(p, w); if (w > 0) fire = fire + V(1.1f, .40f, .09f) * (.7f * expf(-d / .16f)); return moon + fire; }
static float deepIn(v3 p) { float a = -cR(p); for (auto &b : BLK) if (len(p - b.p) < 1.8f) a = fmaxf(a, .3f * b.r.x); return p.z < 5.5f ? .2f : a; }
static void setup() { ICE_LIGHT = lightIn; ICE_DEPTH = deepIn;
  const float B[][8] = {{6.1f, .3f, 12.2f, .6f, .62f, .5f, .4f, 1}, {7.2f, .15f, 11.4f, .4f, .34f, .36f, 1.4f, 2}, {5.4f, .10f, 11.2f, .26f, .22f, .24f, 2.4f, 3}, {8.6f, .4f, 12.6f, .8f, .8f, .7f, 2.f, 4}, {9.7f, .2f, 11.3f, .5f, .45f, .5f, .9f, 5}}; for (auto &b : B) BLK.push_back({V(b[0], b[1], b[2]), V(b[3], b[4], b[5]), b[6], b[7]});
  const float O[][8] = {{4.7f, .12f, 9.6f, .30f, .24f, .28f, .5f, 11}, {6.3f, .14f, 9.9f, .34f, .28f, .3f, 1.5f, 12}, {1.7f, .2f, 13.4f, .5f, .4f, .4f, 2.5f, 13}}; for (auto &b : O) OBS.push_back({V(b[0], b[1], b[2]), V(b[3], b[4], b[5]), b[6], b[7]}); }
struct Tm { v3 a, b; float w, sa, sb; };
static const Tm TMS[] = {{{-7.2f, -.3f, 11.6f}, {-7.1f, 3.5f, 11.7f}, .34f, 0, 1.4f}, {{-5.0f, -.3f, 11.3f}, {-5.05f, 2.3f, 11.4f}, .34f, 0, 1.6f}, {{-2.75f, -.3f, 11.2f}, {-2.6f, 3.15f, 11.25f}, .34f, 0, 1.2f}, {{-6.9f, -.3f, 14.9f}, {-6.95f, 2.6f, 15.f}, .34f, 0, 1.5f}, {{-3.9f, -.3f, 15.0f}, {-3.8f, 3.9f, 15.0f}, .34f, 0, 1.f}, {{-1.0f, -.3f, 14.8f}, {-1.1f, 2.2f, 14.9f}, .34f, 0, 1.7f},
  {{-7.6f, 3.1f, 11.95f}, {-2.1f, .15f, 11.9f}, .24f, .6f, .8f}, {{-2.45f, 2.7f, 11.5f}, {.45f, -.02f, 12.4f}, .24f, .7f, .4f}, {{-6.6f, .2f, 12.4f}, {-3.3f, 2.5f, 14.7f}, .22f, .3f, .9f}, {{-4.6f, 3.1f, 15.2f}, {-.6f, .1f, 14.3f}, .22f, .9f, .5f}, {{-9.4f, .1f, 12.6f}, {-6.7f, 2.0f, 12.0f}, .22f, .4f, .7f}, {{-6.2f, .12f, 10.0f}, {-3.7f, .20f, 9.6f}, .26f, 1.2f, .7f}};
static float ruin(v3 p, float &al, int &id) { float d = 9; if (p.x > 2 || p.x < -11 || p.z > 17 || p.z < 8.5f || p.y > 5) return fmaxf(fmaxf(p.x - 1.2f, -10.2f - p.x), fmaxf(fmaxf(p.z - 16.2f, 9.2f - p.z), p.y - 4.4f)) + .2f; int i = 0; for (auto &t : TMS) { v3 m = (t.a + t.b) * .5f; float r = len(t.b - t.a) * .5f + .6f, l = len(p - m); float a, e = l > r + .8f ? l - r : timber(p, t.a, t.b, t.w, t.w, t.sa, t.sb, i * 1.7f, a); if (e < d) { d = e; al = a; id = i; } i++; } return d; }
static float banner(v3 p, float &f) { v3 q = p - V(-3.38f, 2.52f, 4.32f); f = 0; float u = q.x / 1.25f, sg = -.10f * u * u - .06f * u; float n = .11f * sinf(q.x * 5.2f - .6f) * ss(0, .6f, u) + .05f * sinf(q.x * 11 + q.y * 3) * ss(.1f, .8f, u); f = n; float hgt = .36f + .02f * sinf(q.x * 9), y = q.y - sg; float tear = 1.05f + .20f * ns(V(q.y * 7, 1, 0)) + .12f * ns(V(q.y * 19, 2, 0)) - .30f * expf(-sq((y + .05f) / .07f)); float d = fmaxf(fmaxf(fabsf(q.z - n) - .009f, fabsf(y) - hgt + .035f * fmaxf(ns(V(q.x * 9, 3, y > 0)), 0)), fmaxf(-q.x, q.x - tear)); float hole = .10f - .10f * ns(V(q.x * 9, q.y * 7, 2)) - len2((q.x - .86f) * 1.9f - .5f * (y - .05f), (y - .10f) * .55f); return fmaxf(d, hole) * .55f; }
static H map(v3 p) { H h = {999, 0}; float al, ice; int id;
  if (VIS & 4) { // the hold's burnt standard at the left, a swell of black crust along the foot, a broken lip of ice at the lower right
    if (p.z < 5.6f) { v3 a = V(-3.42f, -.6f, 4.3f), b = V(-3.36f, 2.98f, 4.3f); put(h, cone(p, a, b, .040f, .032f) + .006f * ns(p * V(20, 4, 20)), 2000 + CHARP); float f; put(h, banner(p, f), 2000 + CLOTHID); put(h, cone(p, V(-3.44f, 2.90f, 4.32f), V(-2.25f, 2.86f, 4.34f), .020f, .016f), 2000 + CHARP); put(h, cone(p, V(-3.36f, 2.95f, 4.3f), V(-3.36f, 3.2f, 4.3f), .045f, .004f), 2000 + IRON);
      float g = p.y + .72f - .42f * ss(-1.6f, -4.f, p.x) + .20f * ns(V(p.x * .9f, 0, p.z)); if (g < .5f) { Crust c = crustPlates(p, .40f, 5); g = (g - c.out * .8f) * .7f; } g = fmaxf(g, fmaxf(p.z - 4.6f, p.x + .6f)); put(h, g, 2000 + FGLASS);
      for (int i = 0; i < 4; i++) { v3 c = V(1.55f + .62f * i, -.62f + .10f * h1(i, 3), 3.9f + .2f * h1(i, 4)); v3 q = rotZ(rotY(p - c, i * 1.3f), .25f * (h1(i, 5) - .5f)); put(h, iceLump(q, V(.24f + .1f * h1(i, 6), .42f + .16f * h1(i, 7), .22f), 20 + i), 2000 + FICE); } } else put(h, p.z - 5.f, 2000 + FGLASS);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.z < 70 && p.y < 3) { float g = p.y - groundY(p.x, p.z, p.y, ice), gd = gulfD(p), w, cd = crackD(p, w); float hole = p.z > 10 ? gd : -9; if (w > 0) hole = fmaxf(hole, fminf(w - cd, p.y + 1.4f)); g = fmaxf(g * .72f, hole * .8f); int m = ice > .5f ? SNOW : CRUST; put(h, g, hole > -.05f && p.y < groundY(p.x, p.z, p.y, ice) - .10f ? GULF : m); put(h, p.y + 2.6f, GULF); } else put(h, p.y > 3 ? p.y - 2.f : p.y + 2.6f, CRUST);
    if (p.z > 11 && p.z < 66) { float a = cL(p); if (a < 1.2f) { v3 q = onto(cL, p, a); float col = cups(V(q.x + q.z * .5f, q.y * .15f, q.z * .5f), .85f, 3.f, .30f) + .22f * ropy(q, nrm(V(.15f, 1, .1f)), .9f) + facets(q, 1.3f, .35f) + facets(q + V(4, 1, 2), 3.1f, 1.15f); a = (a - col - .05f * ns(q * 2.f)) * .72f; } else a -= .55f; put(h, a, BGLASS);
      a = cR(p); if (a < 1.4f) { v3 q = onto(cR, p, a); a = (a - iceWall(q, UP, .95f, .22f, 4, 1.05f)) * .75f; } else a -= .75f; put(h, a, ICE); { float b = cR(p - V(0, .5f, 0)) + .12f; if (b < .6f && p.y > 6) put(h, (b - .12f * ns(p * 1.6f)) * .8f, SNOW); } } else put(h, p.z < 12 ? 12.4f - p.z : 5, ICE);
    for (auto *L : {&BLK, &OBS}) for (auto &b : *L) { v3 q = p - b.p; float r = len(q); if (r > 1.8f) { put(h, r - 1.4f, BLOCK); continue; } q = rotY(q, b.t); put(h, iceLump(q, b.r, b.s), b.s > 10 ? FGLASS : BLOCK); if (b.s < 10) put(h, iceLump(q - V(0, .07f, 0), b.r * .98f, b.s) + .015f, SNOW); }
    put(h, ruin(p, al, id) * .9f, CHARP);
    if (p.x < 1 && p.z < 12.5f && p.z > 8 && p.y < 1) { v3 q = p - V(-1.5f, .18f, 10.6f); q = rotX(rotY(q, .5f), 1.25f); float r = len2(q.x, q.y); float d = fmaxf(fmaxf(r - .40f, fabsf(q.z + .1f * r * r) - .016f), q.x * .7f + q.y - .16f - .05f * ns(q * 9)); d = fminf(d, ell(q, V(.08f, .08f, .06f))); put(h, d * .85f, SHIELD); }
    if (p.x > 8 && p.y > 4) (void)0;
    if (p.z > 40) { if (p.y > -4) { float a = plume(p); if (a < 6) { v3 q = a < 3.5f ? under(plume, p, a, .3f) : p; a = (a - rolling(q, 5.4f, 5, 3)) * .62f; } else a -= 3.4f; put(h, a, PLUME); } float hy = 5.5f + 5.f * (1 - fabsf(ns(V(p.x * .035f, 3, 1)))) + 1.6f * ns(V(p.x * .15f, 3, 2)); put(h, fmaxf((p.y - hy) * .6f, 105 - p.z), FAR_); } else put(h, 46 - p.z, PLUME);
    }
  return h; }
static v3 volume(v3 p, float &k) { k = 0; v3 c = {0, 0, 0}; auto add = [&](v3 col, float a) { if (a > .0005f) { c = c + col * a; k += a; } }; v3 fire = V(1.15f, .50f, .13f), smoke = V(.17f, .15f, .16f);
  if (p.z > 11) { float gx = p.x - gulfX(p.z), gw = gulfW(p.z), in = ss(gw + .6f + .10f * p.y, gw * .3f, fabsf(gx)); float n = sat(.55f + 1.3f * fbm(V(p.x * .35f, p.y * .28f - 2, p.z * .22f), 3)); float up = ss(5.0f, -.5f, p.y); add(mix3(smoke * 1.4f, fire, ss(5.5f, .0f, p.y) * (.55f + .45f * ss(14, 40, p.z))), (.030f + .075f * n) * in * up); }
  const float S[][5] = {{-6.0f, 13.2f, .25f, .8f, 3.6f}, {-1.7f, 13.0f, .3f, .9f, 4.2f}, {-8.5f, 17.f, .4f, 1.3f, 5.f}, {.6f, 16.f, .3f, 1.f, 4.5f}}; int i = 0; for (auto &s : S) { float t = steamAt(p, V(s[0], .0f, s[1]), s[2], s[3], s[4], .9f, i++ + 2.f); add(mix3(V(.21f, .19f, .20f), fire * .8f, ss(1.2f, 0, p.y)), t * .5f); }
  float w, cd = p.y < 1.5f ? crackD(p, w) : 9; if (cd < .5f && w > .05f) add(mix3(V(.45f, .47f, .52f), fire, ss(.7f, 0, p.y)), .5f * ss(.5f, .05f, cd - .15f * ns(p * 2.f)) * ss(1.3f, 0, p.y) * sat(.3f + ns(p * V(1.6f, 1, 1.6f))));
  return k > 0 ? c * (1 / k) : c; }
static const Lamp LAMPS[] = {
  {{14.5f, 1.f, 52.f}, {1.f, .52f, .19f}, 7.5f, 80, 0},        // the fire far down the split
  {{16.f, 7.f, 57.f}, {1.f, .48f, .17f}, 3.2f, 60, 0},          // the burning column's own light on its cloud
  {{4.6f, -.5f, 14.6f}, {1.f, .47f, .15f}, 3.2f, 13, 1},        // the gulf at the brink
  {{1.9f, 4.2f, 14.4f}, {1.f, .50f, .18f}, 3.4f, 13, 0},         // the lava fall on the black cliff, on the glass beside it
  {{4.4f, .10f, 8.4f}, {1.f, .44f, .13f}, .8f, 3.6f, 0},        // the crack
  {{4.f, 6.f, -1.f}, {.46f, .58f, .72f}, .8f, 32, 0},            // night behind us
};
#define NLAMP 6
static void surf(Sf &s) { int id0 = s.id; bool fore = s.id >= 2000; s.id %= 1000; v3 p = s.p; float ice = 0;
  if (s.id == CRUST) { Crust c = crustPlates(V(p.x, .3f, p.z * 1.15f), 1.25f, 7); glassSurf(s, c.h); s.al = s.al * 1.15f; float near = ss(8.f, 1.5f, fabsf(p.x - 3.3f)) + .25f; float calm = ss(6.6f, 8.0f, p.z) * ss(14.5f, 12.f, p.z) * ss(2.6f, .8f, p.x); float hot = near * (1 - .8f * calm) * ss(-.15f, .45f, ns(p * .55f + V(2, 0, 0)) + .4f * ns(p * 1.7f)); float F = ss(9.6f, 8.0f, p.z); ember(s, c.seam, mixf(.045f, .013f, F) * (.5f + h1((int)(c.h * 999))), hot * (1 - .35f * F)); if (F > 0) { s.ln = fmaxf(s.ln, .7f * F * ss(.022f, .006f, c.seam)); float r = fr(ropy(V(p.x, 0, p.z), nrm(V(.5f, 0, 1)), .42f) * 5); if (s.px < .02f) s.ln = fmaxf(s.ln, .22f * F * ss(.12f, .03f, fminf(r, 1 - r))); } if (s.n.y > .75f && ns(p * 1.3f) + .5f * ns(p * 5) > .35f) { s.al = mix3(s.al, V(.30f, .29f, .30f), .7f); s.wet = .1f; } }
  else if (s.id == SNOW) { snowSurf(s, .35f * ss(1.5f, -.5f, p.x - crackX(fminf(p.z, 13)))); float w, d = crackD(p, w); if (w > 0) s.gv = s.gv + V(.75f, .25f, .05f) * (.55f * ss(w + .35f, w, d)); if (gulfD(p) > -1.2f && p.z > 10.5f && p.z < 40) s.gv = s.gv + V(.6f, .2f, .04f) * (.4f * ss(-1.2f, 0, gulfD(p))); (void)ice; }
  else if (s.id == GULF) { float dep = ss(-.05f, -1.2f, p.y); bool ic = p.x > (p.z > 12.5f ? gulfX(p.z) : crackX(p.z)); if (p.y < -2.3f) { s.al = V(1, .62f, .2f); s.em = V(.05f, .05f, .05f); } else { if (ic) { iceSurf(s, p, UP, .5f, .7f, .5f, 0, 4); } else { glassSurf(s, .5f); s.gv = V(0, 0, 0); } s.gv = s.gv * .6f + V(1.05f, .37f, .07f) * (.10f + .9f * dep) * (.8f + .3f * ns(p * 3)); } }
  else if (s.id == BGLASS) { v3 q = onto(cL, p, cL(p)); Crust c = crustPlates(q, 1.5f, 3); glassSurf(s, c.h); float edge = ss(2.2f, .2f, gulfX(p.z) - gulfW(p.z) - p.x - .16f * p.y); float run = fabsf(ns(V(q.x * .42f + q.z * .3f, q.y * .11f, 4)) + .22f * ns(V(q.x * 1.2f, q.y * .5f, q.z))) * 1.4f; float hot = (.45f + .65f * edge) * ss(-.35f, .25f, ns(q * .35f) + .3f * ss(7, 0, p.y)); ember(s, run, .075f, hot * 1.05f); { float far_ = gulfX(p.z) - gulfW(p.z) - p.x, kf = sat(dot(s.n, nrm(V(.93f, -.12f, -.35f)))), km = sat(dot(s.n, nrm(V(-.45f, .62f, -.64f)))), lv = ss(1.5f, .1f, fabsf(p.x - 1.9f - .1f * p.y)); s.gv = s.gv + V(.62f, .215f, .045f) * (kf * kf * kf * (.18f + .82f * expf(-fmaxf(far_, 0) / 3.2f))) + V(.30f, .10f, .02f) * (lv * sat(.4f + dot(s.n, V(1.9f - p.x > 0 ? .8f : -.8f, 0, -.6f)))) + V(.050f, .085f, .125f) * (km * km * 1.3f); }   /* glass keeps no colour of its own: each plane shows the fire of the split or the night */ if (s.n.y > .7f && p.y > 5) { s.al = V(.26f, .26f, .28f); } }
  else if (s.id == ICE) { iceSurf(s, onto(cR, p, cR(p)), UP, .95f, 1.4f, .42f, .95f, 4); }
  else if (s.id == BLOCK) { iceSurf(s, p, UP, .3f, .55f, .5f, .5f, 7); } else if (s.id == FICE) { iceSurf(s, p, UP, .3f, .45f, .4f, .8f, 8); }
  else if (s.id == FGLASS) { Crust c = crustPlates(p, .40f, 5); glassSurf(s, c.h); ember(s, c.seam, .018f, (fore ? .8f : .7f) * ss(-.1f, .4f, ns(p * 1.4f))); }
  else if (s.id == PLUME) { float a = plume(p), r = len(p - V(17.5f, 0, 66)), hg = ss(4, 30, p.y); s.al = mix3(V(.24f, .19f, .175f), V(.135f, .125f, .145f), hg) * (.75f + .4f * ss(2.f, -.4f, a)); v3 q = under(plume, p, a, .3f); float v = ns(q * .17f) + .5f * ns(q * .45f); float hot = expf(-r / 7.5f) * 2.2f + .30f * expf(-r / 17.f) * ss(-.1f, .7f, v + .2f); { float vl = ss(1.7f, -1.2f, a + .35f * ns(p * .35f)), un = sat(-s.n.y); s.gv = mix3(V(.62f, .17f, .035f), V(1.45f, .66f, .18f), vl) * (hot * (.30f + .85f * vl + .45f * un)); s.al = s.al * (1 - .8f * sat(hot * 1.4f)); } v3 e0 = V(plume(p + V(.3f, 0, 0)) - a, plume(p + V(0, .3f, 0)) - a, plume(p + V(0, 0, .3f)) - a); float f = fabsf(dot(nrm(e0), s.v)), th = .85f * ss(.50f, .06f, f + .20f * ns(p * .2f) + .14f * ns(p * .7f)) * ss(6.f, 18.f, p.y); s.al = s.al * (1 - th); s.gv = s.gv * (1 - th) + V(.11f, .09f, .10f) * th; s.sky = 1; }
  else if (s.id == FAR_) { bool sn = s.n.y > .72f + .15f * ns(p * .2f); s.al = sn ? V(.34f, .40f, .48f) : V(.10f, .12f, .15f); s.gv = V(.35f, .13f, .03f) * expf(-sq((p.x - 28) / 22)); s.sky = .3f; }
  else if (s.id == SKY) { float zz = fmaxf(p.z, 1), y = p.y / zz * 652, x = p.x / zz * 652; float g = expf(-sq((x - 190) / 330)) * ss(330, 0, y); s.al = mix3(V(.060f, .082f, .125f), V(.36f, .16f, .08f), g * .75f) * (1 + .15f * ns(V(x * .012f, y * .03f, 3))); s.sky = 1; float cs = 17; int cx = (int)floorf(x / cs), cy = (int)floorf(y / cs); float h = h1(cx, cy, 5); if (h < .20f && y > 25) { float dx = x - (cx + .2f + .6f * h1(cx, cy, 6)) * cs, dy = y - (cy + .2f + .6f * h1(cx, cy, 7)) * cs, r = .28f + 2.0f * h * h * 9 * .35f; float k = ss(r + .35f, r * .4f, len2(dx, dy)); s.al = mix3(s.al, V(.72f, .78f, .86f) * (.45f + 2.5f * h), k * (1 - g)); } }
  else if (s.id == CHARP) { float al = p.y; int id = 0; if (!fore) ruin(p, al, id); v3 q = V(al, fore ? p.x : dot(p, nrm(V(.6f, .8f, 0))), p.z); charWood(s, q, .75f * ss(-.1f, .5f, ns(p * .8f + V(1, 0, 3)))); if (s.n.y > .6f && ns(p * 3) > -.1f && !fore) { s.al = V(.34f, .33f, .34f); s.em = V(0, 0, 0); s.wet = 0; } }
  else if (s.id == CLOTHID) { v3 q = p - V(-3.38f, 2.52f, 4.32f); float u = q.x / 1.25f, y = q.y + .10f * u * u + .06f * u, tear = 1.05f + .20f * ns(V(q.y * 7, 1, 0)) + .12f * ns(V(q.y * 19, 2, 0)) - .30f * expf(-sq((y + .05f) / .07f)), e = fminf(tear - q.x, fminf(.36f - fabsf(y), len2((q.x - .86f) * 1.9f - .5f * (y - .05f), (y - .10f) * .55f) - .10f + .10f * ns(V(q.x * 9, q.y * 7, 2)))); float weave = .06f * ns(p * V(60, 9, 9)); s.al = V(.23f, .215f, .22f) * (1 + weave + .25f * ns(p * 4)); float r = len2(q.x - .42f, (y + .02f) * 1.05f); bool mark = false; (void)r; if (fabsf(q.x - .42f - .10f * y) < .020f && y > -.26f && y < .20f) mark = true; { float hx = q.x - .44f; if (fabsf(hx) < .23f && fabsf(y - .17f + 1.5f * hx * hx) < .034f * (1.05f - fabsf(hx) / .23f)) mark = true; } if (y < -.12f && fabsf(y + .27f - .16f * (1 - fabsf(fr((q.x + .08f) / .22f) - .5f) * 2)) < .014f && fabsf(q.x - .42f) < .3f) mark = true; if (mark) s.al = V(.46f, .47f, .48f) * (1 + .2f * ns(p * 20)); s.al = s.al * (.35f + .65f * ss(.02f, .16f, e + .04f * ns(p * 9))); if (e < .016f + .010f * ns(p * 14)) { s.al = V(1, .52f, .14f); s.em = V(.02f, .02f, .02f); } }
  else if (s.id == IRON) { s.al = V(.16f, .16f, .17f); s.wet = .7f; }
  else if (s.id == SHIELD) { s.al = V(.14f, .13f, .13f) * (1 + .4f * ns(p * 9)); s.wet = .4f; float f = fr(p.x / .1f); s.ln = .6f * ss(.08f, .02f, fminf(f, 1 - f)); }
  else if (s.id == MELT) { float n = ns(V(p.x * 9, p.y * 1.2f, p.z * 9)); s.al = V(.50f, .52f, .54f); s.wet = 1; s.gl = 40; s.gv = mix3(V(.34f, .44f, .50f), V(1.05f, .52f, .18f), ss(6.5f, .5f, p.y)) * (.55f + .4f * n); s.sky = 2; }
  else if (s.id == ICICLE) icicleSurf(s);
  s.id = id0; }
#include "main.h"
