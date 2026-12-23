// World XI, the Stilled Spire: THE CLOCKWORK STAIR. Second drawing, 2026-12-23, from its description (bg_spire_stair.js, first edition, in git).
// A landing in the spire's shaft: a round tower 10 m in radius whose stair winds up inside the wall to the great clock at the top. From the lower
// right it climbs behind us to the upper left and goes on over our heads (its next turn is the dark soffit at the top). The Horologist keeps his study
// on this landing: his clocks hang on the wall, every one stopped at a minute to twelve, his oil lamp hangs from the stair and is the only warm light;
// his bench stands under it. The great pendulum came to rest out of plumb, at the end of its swing. High up the shaft goes into blue dark and frost.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "surf.h"
#include "cold.h"
#include "clockwork.h"
enum { WALL = 1, WATER, FLOOR, STEP_, ROPEID, BRASS, CASE, FACE, BENCH, IRON, PANE, GLOW, ICICLE, SNOW, NICHE, WAX, FLAME, PAPER, FSOFF, FCASE, FPOST };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.4f
#define FARZ 34.f
#define SUN_DIR V(.30f, 1, -.28f)
#define SUN_TOP 4.2f
#define SUNHIT(p) sunhit(p)
#define GOBO(p) sunhit2(p)
#define SHAFT 1
#define SHAFT_Z0 4.5f
#define SHAFT_Z1 12.f
#define SUN_SOFT 6.f
#define STEP .74f
#define GBOX -10.8f, 10.8f, -.4f, 11.6f, 2.4f, 18.f
#ifndef GCELL
#define GCELL .06f
#endif
#define VOLUME
#define VOL_Z0 5.f
#define VOL_Z1 17.f
static const Round T = {0, 7.f, 10.f}; static const v3 LAMPP = {-3.05f, 4.02f, 13.6f};
static const float A0 = 1.24f, H0_ = .0f, A1 = -.62f, H1_ = 9.6f, WD = 1.55f;
struct Ck { float a, y, w, h, R; int k; }; static std::vector<Ck> CKS;
static void setup() { // the clock wall: three uneven shelves of case clocks, and round dials between them
  const float X[][6] = {{-.545f, 2.45f, .34f, .62f, .125f, 0}, {-.500f, 2.45f, .26f, .46f, .10f, 0}, {-.455f, 2.45f, .42f, .74f, .15f, 0}, {-.402f, 2.45f, .30f, .50f, .11f, 0}, {-.352f, 2.45f, .36f, .66f, .13f, 0}, {-.300f, 2.45f, .24f, .40f, .09f, 0},
    {-.530f, 3.55f, .30f, .52f, .11f, 0}, {-.480f, 3.55f, .38f, .70f, .14f, 0}, {-.425f, 3.55f, .28f, .44f, .10f, 0}, {-.365f, 3.55f, .44f, .60f, .16f, 0}, {-.31f, 3.55f, .26f, .52f, .10f, 0}, {-.215f, 2.95f, .40f, .72f, .15f, 0},
    {-.620f, 3.05f, 0, 0, .30f, 1}, {-.255f, 3.95f, 0, 0, .24f, 1}, {-.200f, 4.45f, 0, 0, .15f, 1}, {-.590f, 4.15f, 0, 0, .19f, 1}, {-.665f, 2.35f, 0, 0, .17f, 1}, {-.160f, 2.35f, 0, 0, .19f, 1}, {-.395f, 4.62f, 0, 0, .21f, 1}}; for (auto &c : X) CKS.push_back({-.40f + (c[0] + .40f) * 1.38f, 2.45f + (c[1] - 2.45f) * 1.18f, c[2] * 1.34f, c[3] * 1.28f, c[4] * 1.36f, (int)c[5]}); }
static float bench(v3 p, int &id) { v3 q = rotY(p - V(-3.9f, 0, 11.3f), .14f); id = BENCH; if (len(V(q.x * .6f, q.y - .5f, q.z)) > 1.4f) return len(V(q.x * .6f, q.y - .5f, q.z)) - 1.1f; float al, d = box(q - V(0, .86f, 0), V(1.15f, .035f, .36f), .01f); for (float x : {-1.0f, 1.0f}) for (float z : {-.28f, .28f}) d = fminf(d, box(q - V(x * (1 + .03f * (.8f - q.y)), .42f, z), V(.045f, .42f, .045f), .008f)); d = fminf(d, box(q - V(0, .22f, .28f), V(1.0f, .04f, .03f), .006f)); d = fminf(d, box(q - V(0, .72f, -.30f), V(1.05f, .09f, .02f), .006f)); (void)al; int pt; 
  auto add = [&](float e, int i) { if (e < d) { d = e; id = i; } }; { v3 w = rotX(q - V(-.42f, .915f, -.02f), 1.52f); add(wheel(w, .17f, 24, .012f, 5, .3f, pt), BRASS); w = rotX(q - V(-.10f, .91f, .10f), 1.55f); add(wheel(w, .10f, 16, .010f, 4, .1f, pt), BRASS); w = rotX(rotY(q - V(.18f, 1.02f, .16f), .5f), .18f); add(wheel(w, .14f, 20, .010f, 5, .7f, pt), BRASS); }
  add(box(q - V(.52f, 1.0f, .08f), V(.11f, .11f, .09f), .006f), CASE); add(cylY(q - V(.86f, .93f, -.05f), .035f, .035f), BRASS); { int c; float e = candle(q - V(-.80f, .895f, .02f), .20f, .024f, 2, c); add(e, c ? FLAME : WAX); add(cylY(q - V(-.80f, .90f, .02f), .055f, .008f), BRASS); } add(box(rotY(q - V(.12f, .90f, -.16f), .4f), V(.13f, .004f, .09f)), PAPER);
  { v3 b = q - V(1.55f, .16f, -.25f); float r = len2(b.x, b.z), R = .20f + .12f * (b.y + .16f); add(fmaxf(fabsf(r - R) - .014f - .008f * sinf(atan2f(b.z, b.x) * 22) * sinf(b.y * 80), fabsf(b.y) - .17f) * .7f, ROPEID); for (int i = 0; i < 4; i++) { v3 w = rotY(rotX(b - V(.09f * sinf(i * 1.9f), .10f + .05f * i, .08f * cosf(i * 2.4f)), 1.2f - .45f * i), i * 1.1f); add(wheel(w, .13f - .015f * i, 16 + i, .011f, 4 + (i & 1), i, pt), BRASS); } } return d; }
static H map(v3 p) { H h = {99, 0}; float tr, ac; int pt;
  if (VIS & 4) { if (p.z < 6.2f) { // the next turn of the stair close over us at the upper left; a long-case clock at the right, its door open, its pendulum gone; the newel at the left
      { float u = p.x + 5.2f, sl = .245f, ru = .34f; float t = u / ru, i = floorf(t), under = 2.02f + (i + .5f) * ru * sl; float x = (t - i - .5f) * ru; (void)x; float dn = under - p.y; for (float k = i - 1; k <= i + 1; k += 2) dn = fminf(dn, fmaxf(2.02f + (k + .5f) * ru * sl - p.y, fabsf((t - k - .5f)) * ru - ru * .5f)); dn = fmaxf(under - p.y, 0) == 0 ? under - p.y : dn; float d = fmaxf(dn, fabsf(p.z - 4.6f) - .85f); put(h, d * .8f, 2000 + FSOFF); if (p.y > 1.5f) put(h, icicles(p, V(-3.7f, 2.52f, 3.86f), V(1.6f, 3.82f, 3.86f), .17f, .42f, 3), 2000 + ICICLE); }
      { v3 q = rotY(p - V(3.55f, -.1f, 4.15f), -.32f); float d = box(q - V(0, .16f, .16f), V(.36f, .26f, .20f), .015f); d = fminf(d, box(q - V(0, .44f, .16f), V(.38f, .025f, .22f), .01f)); float tk = box(q - V(0, 1.05f, .16f), V(.25f, .62f, .15f), .012f), in = box(q - V(0, 1.05f, .10f), V(.17f, .52f, .15f)); d = fminf(d, fmaxf(tk, -in)); d = fminf(d, box(q - V(0, 1.70f, .16f), V(.33f, .035f, .20f), .012f)); float hd = box(q - V(0, 2.02f, .16f), V(.30f, .30f, .17f), .012f); d = fminf(d, hd); float ar = fmaxf(fmaxf(len2(q.x, q.y - 2.26f) - .33f, 2.30f - q.y), fabsf(q.z - .16f) - .19f); d = fminf(d, ar); d = fminf(d, cone(q, V(0, 2.58f, .1f), V(0, 2.72f, .1f), .035f, .008f)); put(h, d, 2000 + FCASE);
        float rm = len2(len2(q.x, q.y - 2.02f) - .235f, q.z + .012f) - .020f; put(h, rm, 2000 + BRASS); put(h, cylZ(q - V(0, 2.02f, -.005f), .23f, .012f), 2000 + FACE); v3 dr = rotY(q - V(.18f, 1.05f, -.0f), 1.9f); float dd = fmaxf(box(dr - V(-.18f, 0, 0), V(.18f, .53f, .014f), .004f), -box(dr - V(-.18f, 0, 0), V(.13f, .47f, .05f))); put(h, dd, 2000 + FCASE); put(h, cone(q, V(.05f, 1.55f, .16f), V(.05f, 1.12f, .16f), .006f, .006f), 2000 + BRASS); put(h, cylY(q - V(.05f, 1.04f, .16f), .045f, .09f, .01f), 2000 + BRASS); }
      { v3 q = p - V(-3.62f, 0, 4.4f); float d = box(q - V(0, .55f, 0), V(.15f, .75f, .15f), .02f); d = fminf(d, box(q - V(0, 1.33f, 0), V(.19f, .04f, .19f), .015f)); d = smin(d, len(q - V(0, 1.52f, 0)) - .15f, .03f); put(h, d, 2000 + FPOST); put(h, rope(p, V(-3.62f, 1.18f, 4.4f), V(-6.f, .7f, 4.8f), .03f, .1f), 2000 + ROPEID); } } else put(h, p.z - 5.7f, 2000 + FSOFF);
    if (VIS == 4) return h; }
  if (VIS & 1) { float a = rAng(T, p), w = rWall(T, p);
    float dn = 9, nic = 9; { v3 q = onWall(T, p, .335f, 0); dn = fmaxf(archRound(q.x, q.y, .62f, 1.35f), q.z - .75f); nic = fmaxf(archRound(q.x, q.y, .80f, 1.35f), fabsf(q.z) - .10f); nic = fmaxf(nic, -archRound(q.x, q.y, .62f, 1.35f)); }
    float slit = 9; { v3 q = onWall(T, p, .02f, 6.2f); slit = fmaxf(fmaxf(fabsf(q.x) - .22f - .25f * sat(q.z), fabsf(q.y) - .85f), -9.f); }
    if (w < .5f) { Block b = ashlar(a * T.R, p.y, .36f, .92f, .55f, 4); float d = fmaxf(w - b.out * 1.15f, -fminf(dn, slit)); put(h, d * .85f, WALL); } else put(h, fmaxf(w - .35f, .1f), WALL); put(h, nic, NICHE); if (w < .3f) { v3 q = onWall(T, p, .02f, 6.2f); put(h, fmaxf(q.z - .55f, -q.z + .5f) + 0 * w + fmaxf(fmaxf(fabsf(q.x) - .6f, fabsf(q.y) - 1.f), 0), GLOW); }
    Block f = paving(p.x, p.z, .95f, 1.25f, .6f, 9); put(h, (p.y - f.out * .9f) * .9f, FLOOR);
    if (w < WD + .8f && a > A1 - .1f && a < A0 + .1f) put(h, helix(T, p, A0, H0_, A1, H1_, WD, tr, ac), STEP_); else put(h, fmaxf(w - WD - .4f, .12f), STEP_);
    // the rail: a rope through iron posts on the outer ends of the treads
    if (w > .9f && w < 2.2f && a > A1 && a < A0) { float s = (a - A0) / (A1 - A0), y0 = H0_ + (H1_ - H0_) * s, ps = s * 15; float i = roundf(ps); float ai = A0 + (A1 - A0) * i / 15, yi = H0_ + (H1_ - H0_) * i / 15; v3 c = wallPoint(T, ai, yi + .1f, WD - .10f); put(h, cone(p, c, c + V(0, 1.0f, 0), .022f, .018f), IRON); float k = fabsf(ps - i) * 2; put(h, (len2(w - WD + .10f, p.y - y0 - 1.02f + .16f * (1 - sq(1 - k)) - .02f) - .020f) * .75f, ROPEID); }
    // the clocks
    if (w < 1.1f && p.y > 1.8f && p.y < 5.8f && a < .0f && a > -.95f) { for (auto &c : CKS) { v3 q = onWall(T, p, c.a, c.y); if (fabsf(q.x) > .7f || fabsf(q.y - .2f) > 1.0f) { put(h, fmaxf(fabsf(q.x) - .45f, fabsf(q.y - .3f) - .8f) + .1f, CASE); continue; } if (c.k) { float r = len2(q.x, q.y); put(h, fmaxf(fabsf(q.z + .05f) - .05f, r - c.R), FACE); put(h, len2(r - c.R, q.z + .09f) - .022f, BRASS); } else { v3 g = q - V(0, 0, -.26f); float d = caseClock(g, c.w, c.h, .22f, c.R, pt); put(h, d, pt == 1 ? FACE : CASE); } }
      for (int i = 0; i < 2; i++) { v3 q = onWall(T, p, -.42f, i ? 3.72f : 2.42f); float aa = clampf(a, i ? -.62f : -.645f, i ? -.245f : -.22f), dx = fabsf(a - aa) * T.R; put(h, fmaxf(fmaxf(dx, fabsf(p.y - (i ? 3.725f : 2.425f)) - .024f), w - .34f), BENCH); (void)q; for (int k = 0; k < 4; k++) { float ak = (i ? -.60f : -.625f) + k * .115f; v3 b = onWall(T, p, ak, i ? 3.7f : 2.4f); put(h, cone(b, V(0, -.02f, -.28f), V(0, -.26f, 0), .018f, .018f), IRON); } } } else if (a < .05f && a > -1.f) put(h, fmaxf(fmaxf(w - .95f, fmaxf(1.8f - p.y, p.y - 5.8f)), 0) + .12f, CASE);
    // the pendulum, stopped at the end of its swing
    { v3 q = p - V(2.02f, 3.02f, 11.0f); v3 top = V(.95f, 13.5f, 11.0f), bot = V(2.02f, 3.02f, 11.f), d = nrm(bot - top); v3 r = p - bot; float al = dot(r, d); v3 e = r - d * al; float ex = dot(e, V(-d.y, d.x, 0)); if (len(q) < 1.2f) { float lens = fmaxf(len(V(ex, al, p.z - 11.f - .68f)) - .86f, len(V(ex, al, p.z - 11.f + .68f)) - .86f); put(h, lens, BRASS); put(h, len2(len2(ex, al) - .50f, p.z - 11.f) - .035f, BRASS); put(h, len(V(ex, al - .56f, p.z - 11.f)) - .07f, BRASS); } else put(h, len(q) - .9f, BRASS); put(h, fmaxf(len2(ex, p.z - 11.f) - .038f, al), BRASS); put(h, fmaxf(box(V(ex, al + .95f, p.z - 11.f), V(.085f, .10f, .055f), .01f), 0) , BRASS); }
    // weights on their chains
    for (int i = 0; i < 3; i++) { v3 c = V(3.5f + .55f * i, 5.4f - .9f * (i == 1) + 1.3f * (i == 2), 12.6f + .4f * i); v3 q = p - c; float r = len2(q.x, q.z); if (r > .6f) { put(h, r - .45f, IRON); continue; } put(h, cylY(q - V(0, -.45f, 0), .16f, .45f, .03f), BRASS); put(h, chain(p, c + V(0, 8, 0), c, .07f, .014f, 0), IRON); }
    // the lamp, hung from the stair
    { v3 q = p - LAMPP; float r = len2(q.x, q.z); if (r < .8f) { put(h, fmaxf(len2(q.x, q.z) - .012f, fmaxf(-q.y + .30f, q.y - 6)), IRON); v3 b = q * (1 / 2.1f); float d = lantern(b - V(0, .15f, 0), pt) * 2.1f; put(h, d, pt == 1 ? PANE : IRON); } else put(h, r - .6f, IRON); }
    { int id; float d = bench(p, id); put(h, d, id); }
    // an empty sentry's stand by the door: his halberd left leaning, his post number
    { v3 q = p; put(h, cone(q, V(4.95f, .02f, 14.6f), V(5.35f, 2.55f, 15.55f), .022f, .02f), BENCH); v3 b = q - V(5.33f, 2.42f, 15.50f); put(h, fmaxf(fmaxf(fabsf(b.z) - .012f, fabsf(b.x + .12f) - .16f + .5f * sq(b.y)), fabsf(b.y) - .17f - .25f * b.x) * .7f, IRON); put(h, cone(q, V(5.35f, 2.55f, 15.55f), V(5.42f, 2.98f, 15.72f), .024f, .003f), IRON); }
    if (w > 1.2f && w < 1.8f && p.y > 1.5f && a > -.6f && a < .75f) { float s = (a - A0) / (A1 - A0), y = H0_ + (H1_ - H0_) * s - .12f; float u = a * 8.6f; int i = (int)floorf(u / .22f); float k = h1(i, 5), l = .10f + .55f * k * k * k; v3 q = V((fr(u / .22f) - .5f) * .22f, p.y - y, w - WD + .07f); float t = clampf(-q.y / l, 0, 1); if (k > .35f) put(h, fmaxf(len2(q.x, q.z) - .038f * powf(1 - t, 1.2f) - .002f, fmaxf(-q.y - l, q.y - .05f)) * .7f, ICICLE); } }
  return h; }
static v3 volume(v3 p, float &k) { float r = len(p - LAMPP); v3 c = mix3(V(.075f, .10f, .15f), V(.55f, .38f, .19f), expf(-r / 2.6f)); k = .016f * (1 + .6f * ns(p * V(.4f, .7f, .4f))) + .05f * expf(-r / 1.2f) + .02f * ss(5, 11, p.y); return c; }
// the night comes down the shaft through one high window, on the right half of the landing
static float sunhit2(v3 p) { float x = p.x - .30f * p.y - 3.1f, z = p.z + .28f * p.y - 7.1f; return ss(1.f, .82f, fmaxf(fabsf(x) / 2.5f, fabsf(z) / 2.0f)) * ss(.05f, .10f, fabsf(fr(x / 1.25f) - .5f) * 1.25f) * ss(.05f, .10f, fabsf(fr(z / 1.4f) - .5f) * 1.4f); }
static bool sunhit(v3 p) { return fabsf(p.x - .30f * p.y - 3.1f) < 2.6f && fabsf(p.z + .28f * p.y - 7.1f) < 2.1f; }
static float shaftat(v3 p) { return .7f + .3f * ns(p * V(.8f, .3f, .8f)); }
static const Lamp LAMPS[] = {
  {{-3.05f, 3.90f, 13.15f}, {1.f, .72f, .40f}, 6.6f, 18, 1},      // the Horologist's lamp
  {{-4.65f, 1.35f, 10.95f}, {1.f, .76f, .46f}, 1.0f, 5.f, 0},     // his candle
  {{.2f, 6.4f, 16.4f}, {.52f, .70f, .92f}, 1.3f, 9, 0},            // the slit window
  {{4.6f, 6.5f, 6.5f}, {.46f, .62f, .88f}, 2.4f, 15, 0},              // night, from the top of the shaft
  {{.5f, 3.2f, 2.0f}, {.62f, .56f, .50f}, .5f, 18, 0},              // behind us
};
#define NLAMP 5
static void face(Sf &s, float x, float y, float R) { s.al = V(.66f, .62f, .50f) * (1 + .06f * ns(s.p * 9.f)); s.al = s.al * (1 - .25f * ss(.5f, 1.f, len2(x, y) / R)); float m = dialInk(x, y, R, s.px, true, false); s.al = mix3(s.al, V(.055f, .05f, .05f), m); s.wet = .2f; float f = ss(.05f, .5f, ns(s.p * 5.f) + y / R * .7f - .25f); s.al = mix3(s.al, V(.62f, .70f, .76f), .75f * f); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float a = rAng(T, p); v3 up = V(0, 0, 0);
  if (s.id == WALL) { Block b = ashlar(a * T.R, p.y, .36f, .92f, .55f, 4); v3 q = V(a * T.R, p.y, 0); stoneSurf(s, b, q, hex(0x3b3a3d), hex(0x625e5a), hex(0x6a5646), -1, 0, -9); rimed(s, .30f + .55f * ss(4.5f, 9.5f, p.y), up); { float d = strike(V(a * T.R * .5f, p.y * .35f, 3), 1.6f), k = ss(1.0f, .2f, fabsf(a * T.R - 3.9f + .5f * ns(V(0, p.y * .5f, 0)))) * ss(2.2f, 4.5f, p.y); struck(s, d, .018f, k); } if (rWall(T, p) < -.2f) { s.al = V(.05f, .05f, .06f); s.ln = 0; } }
  else if (s.id == NICHE) { v3 q = onWall(T, p, .335f, 0); float r = q.y > 1.35f ? atan2f(q.x, q.y - 1.35f) * .7f : q.y; float f = fr(r / .30f); s.al = hex(0x67625d) * (1 + .2f * ns(p * 5)); s.ln = .8f * ss(.05f, .015f, fminf(f, 1 - f)); rimed(s, .55f, up); }
  else if (s.id == FLOOR) { Block b = paving(p.x, p.z, .95f, 1.25f, .6f, 9); stoneSurf(s, b, p, hex(0x3d3b3c), hex(0x5f5a55), hex(0x60523f), -1, 0, -9); s.wet = .2f; rimed(s, .10f + .35f * ss(6, 9.6f, len2(p.x, p.z - 7)), up); }
  else if (s.id == STEP_ || s.id == FSOFF) { s.al = mix3(hex(0x454244), hex(0x68625c), h1((int)floorf(a * 40), 3)) * (1 + .2f * fbm(p * 4.f, 3)); float n = ns(p * 2.1f); s.al = s.al * (1 + .12f * n); if (id0 < 1000 && s.n.y > .7f) s.al = s.al * 1.1f; rimed(s, id0 < 1000 ? .42f : .30f, up); }
  else if (s.id == CASE || s.id == FCASE) { v3 q = p; oldWood(s, q.y, q.x * 1.3f + q.z, floorf(a * 23), hex(0x3a261a), hex(0x6c4a2e), .4f); s.al = s.al * (.8f + .4f * h1((int)floorf(a * 22), 5)); s.wet = .3f; rimed(s, .32f, up); }
  else if (s.id == FACE) { if (id0 >= 1000) { v3 q = rotY(p - V(3.55f, -.1f, 4.15f), -.32f); face(s, q.x, q.y - 2.02f, .22f); } else { float bd = 9; const Ck *bc = 0; for (auto &c : CKS) { v3 q = onWall(T, p, c.a, c.y); float d = len2(q.x, q.y - (c.k ? 0 : c.h - c.w * .5f)) - c.R; if (d < bd) bd = d, bc = &c; } v3 q = onWall(T, p, bc->a, bc->y); face(s, q.x, q.y - (bc->k ? 0 : bc->h - bc->w * .5f), bc->R); } }
  else if (s.id == BRASS) { brassSurf(s, .5f); rimed(s, .42f, V(-.4f, 0, 0)); if (len(p - V(2.02f, 3.02f, 11)) < .7f) struck(s, strike(p + V(0, 0, 3), .45f), .010f, .9f * ss(-.1f, .4f, ns(p * 1.5f))); }
  else if (s.id == BENCH) { oldWood(s, fabsf(s.n.y) > .5f ? p.x : p.y, p.z + p.x * .2f, 3, hex(0x3d2b1d), hex(0x74563a)); rimed(s, .12f, up); }
  else if (s.id == IRON) { s.al = V(.17f, .17f, .185f) * (1 + .3f * ns(p * 9)); s.wet = .5f; rimed(s, .34f, up); }
  else if (s.id == PANE) { s.al = mix3(V(1, .86f, .52f), V(1, .66f, .28f), ss(0, .2f, fabsf(p.y - LAMPP.y + .05f))); s.em = V(.04f, .04f, .04f); }
  else if (s.id == GLOW) { s.al = V(.34f, .47f, .64f); s.em = V(.01f, .01f, .01f); }
  else if (s.id == ICICLE) icicleSurf(s);
  else if (s.id == WAX) waxSurf(s); else if (s.id == FLAME) flameSurf(s, .3f); else if (s.id == PAPER) s.al = V(.62f, .57f, .46f);
  else if (s.id == ROPEID) { ropeSurf(s); rimed(s, .45f, up); }
  else if (s.id == FPOST) { s.al = hex(0x4c494a) * (1 + .22f * fbm(p * 4.f, 3)); rimed(s, .45f, up); }
  s.id = id0; }
#include "main.h"
