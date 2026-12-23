// World XI, the Stilled Spire: THE CLOCK CHAMBER (boss room, the Last Hour). Second drawing, 2026-12-23, from its description (bg_spire_boss.js, first
// edition, in git). The crown of the spire, behind the great outer dial the whole plain could read. The dial fills the far wall at the right: a round of
// frosted glass 13 m across in an iron frame, seen from behind, its numerals turned over, the night's light standing in it and falling through it down
// the floor toward us, with the shadow of every bar and of the two hands at one minute to twelve. At the left the hour bell hangs in its oak frame, its
// hammer drawn back and frozen there; behind it the going train stands in its iron bed, and the long shaft runs from it to the dial's arbor.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "surf.h"
#include "cold.h"
#include "clockwork.h"
#define SKY_ID 9
enum { WALL = 1, WATER, FLOOR, FRAME, BELL, IRON, BRASS, RING, VOIDN, SKYN = 9, GLAZE, ICICLE, SNOW, WOOD, ROPEID, GLASSID, SAND, FTIE, FPOST, LGLOW };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.4f
#define FARZ 40.f
#define SUN_DIR V(.36f, .42f, 1.f)
#define SUN_TOP 60.f
#define SUN_SOFT 26.f
#define SUNHIT(p) sunhit(p)
#define STEP .76f
#define GBOX -9.5f, 17.f, -.4f, 11.f, 2.4f, 18.6f
#ifndef GCELL
#define GCELL .06f
#endif
#define SHAFT 1
#define SHAFT_Z0 4.5f
#define SHAFT_Z1 16.4f
static const float DX = 9.3f, DY = 5.05f, DR = 6.3f, ZW = 16.6f;
static bool sunhit(v3 p) { float t = ZW - p.z; if (t < 0) return false; return len2(p.x + .36f * t - DX, p.y + .42f * t - DY) < DR + .1f; }
static float shaftat(v3 p) { return p.y > 0 ? .34f * (.8f + .5f * ns(p * V(.6f, .8f, .5f))) : 0; }
static void setup() {}
// the iron of the dial, in its own plane: rings, twelve strong bars, sixty glazing bars outside, numerals (turned over), the hands beyond the glass
static float dialIron(v3 p, int &hand) { hand = 0; float x = p.x - DX, y = p.y - DY, z = p.z - ZW, r = len2(x, y), a = atan2f(-x, y); if (r > DR + .4f || fabsf(z) > .9f) return fmaxf(fmaxf(r - DR - .2f, fabsf(z) - .6f), .1f); float d = 9; for (float q : {.985f, .78f, .60f, .30f}) d = fminf(d, len2(r - DR * q, z) - (q > .9f ? .10f : .052f));
  auto bar = [&](float n, float r0, float r1, float w) { float s = 6.28318f / n, t = (fabsf(fr(a / s + .5f) - .5f)) * s * r; return fmaxf(fmaxf(len2(t, z) - w, r - DR * r1), DR * r0 - r); }; d = fminf(d, bar(12, .10f, .985f, .046f)); d = fminf(d, bar(24, .60f, .985f, .026f));
  // numerals between the outer rings, cast iron
  { int h = ((int)roundf(a / 6.28318f * 12) % 12 + 12) % 12; float da = a - roundf(a / 6.28318f * 12) / 12 * 6.28318f, u = da * r, v = r - DR * .69f; static const char *N[12] = {"XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"}; const char *c = N[h]; int n = (int)strlen(c); float cw = .34f, x0 = -(n - 1) * cw * .5f; if (fabsf(v) < .55f && n) for (int i = 0; i < n; i++) { float q = u - x0 - i * cw, k = v / .46f, e = 9; if (c[i] == 'I') e = fabsf(q) - .055f; else if (c[i] == 'X') e = fminf(fabsf(q - k * .13f) - .055f, fabsf(q + k * .13f) - .028f); else { float w = .13f * (k + 1) * .5f; e = fminf(fabsf(q - w) - .028f, fabsf(q + w) - .055f); } float sf = fmaxf(fabsf(v) - .46f, (fabsf(fabsf(v) - .45f) < .03f ? fabsf(q) - .15f : 9)); e = fminf(fmaxf(e, fabsf(v) - .46f), sf > 8 ? 9 : sf); d = fminf(d, fmaxf(e, fabsf(z) - .05f)); } }
  float hz = z - .42f; auto hd = [&](float ang, float L, float w) { float hx = -x * cosf(ang) - y * sinf(ang), hy = -x * sinf(ang) + y * cosf(ang); float ww = w * (1 - .72f * sat(hy / L)) + w * 1.1f * expf(-sq((hy - L * .66f) / (.07f * L))); float e = fmaxf(fmaxf(fabsf(hx) - ww, fabsf(hz) - .05f), fmaxf(-hy - .9f, hy - L)); return e * .9f; }; float hh = fminf(hd(-6.28318f / 60, DR * .93f, .24f), hd(-6.28318f / 720, DR * .58f, .34f)); if (hh < d) { d = hh; hand = 1; }
  d = fminf(d, fmaxf(r - .62f, fabsf(z) - .16f)); return d; }
static float frameD(v3 p, float &al, float &sd) { float d = 9; if (p.x < -8.4f || p.x > .6f || p.z < 7.6f || p.z > 12.6f) return fmaxf(fmaxf(p.x - .2f, -8.f - p.x), fmaxf(8.f - p.z, p.z - 12.2f)) + .15f; int i = 0; auto T = [&](v3 a, v3 b, float w) { v3 m = (a + b) * .5f; float r = len(b - a) * .5f + w, l = len(p - m); i++; if (l > r + .6f) { d = fminf(d, l - r); return; } float x, e = timber(p, a, b, w, w, 0, 0, i * 1.3f, x); if (e < d) { d = e; al = x; sd = i; } };
  for (float z : {8.6f, 11.6f}) { T(V(-6.75f, 0, z), V(-6.62f, 7.4f, z), .46f); T(V(-1.55f, 0, z), V(-1.68f, 7.4f, z), .46f); T(V(-7.3f, 6.85f, z), V(-1.0f, 6.85f, z), .44f); T(V(-6.5f, 4.7f, z), V(-4.95f, 6.7f, z), .26f); T(V(-1.8f, 4.7f, z), V(-3.35f, 6.7f, z), .26f); T(V(-7.4f, .12f, z), V(-.9f, .12f, z), .36f); }
  for (float x : {-6.7f, -1.6f}) { T(V(x, .3f, 8.4f), V(x, .3f, 11.8f), .3f); T(V(x, 2.6f, 8.8f), V(x, 4.6f, 11.4f), .22f); } T(V(-4.15f, 6.95f, 8.2f), V(-4.15f, 6.95f, 12.f), .50f); return d; }
static float bellBig(v3 p) { v3 q = p - V(-4.15f, 6.55f, 10.1f); float r = len(q + V(0, 1.6f, 0)); if (r > 2.6f) return r - 2.3f; float d = bell(q, 3.05f), y = -q.y; for (float yy : {.98f, 1.12f, 2.45f, 2.58f}) d -= .016f * ss(.05f, 0, fabsf(y - yy)); float cr = 9; for (int i = 0; i < 3; i++) { float a = i * 1.047f; v3 c = rotY(q, a); cr = fminf(cr, len2(len2(c.x, c.y - .10f) - .26f, c.z) - .055f); } return fminf(d, cr); }
struct Wh { v3 p; float R; int n; float th; int sp; }; static const Wh WS[] = {{{-5.75f, 3.35f, 13.0f}, 1.10f, 40, .07f, 6}, {{-4.05f, 2.75f, 13.15f}, .62f, 24, .06f, 5}, {{-2.75f, 3.45f, 13.0f}, .92f, 34, .07f, 6}, {{-1.10f, 3.05f, 13.15f}, .74f, 28, .06f, 5}, {{-3.35f, 4.62f, 13.2f}, .44f, 16, .05f, 4}, {{-4.65f, 4.55f, 13.05f}, .56f, 22, .05f, 5}};
static H map(v3 p) { H h = {99, 0}; if (p.z > ZW + 1.2f) return {fmaxf(.3f, p.z - ZW - .9f), WALL};   // out in the night: nothing there
  float al, sd; int pt;
  if (VIS & 4) { if (p.z < 5.6f) { float x; put(h, timber(p, V(-6, 3.08f, 4.1f), V(6, 3.14f, 4.1f), .42f, .44f, 0, 0, 2, x), 2000 + FTIE); put(h, timber(p, V(-3.72f, -1, 4.1f), V(-3.66f, 3.4f, 4.1f), .44f, .44f, 0, 0, 5, x), 2000 + FPOST); put(h, timber(p, V(-3.5f, 1.75f, 4.1f), V(-2.35f, 2.85f, 4.1f), .22f, .24f, 0, 0, 7, x), 2000 + FPOST); for (float y : {.9f, 2.35f}) put(h, box(p - V(-3.69f, y, 4.1f), V(.24f, .045f, .24f), .01f), 2000 + IRON); if (p.y > 2) put(h, icicles(p, V(-3.3f, 2.89f, 4.02f), V(4.2f, 2.93f, 4.02f), .15f, .42f, 6), 2000 + ICICLE);
      put(h, rope(p, V(3.02f, 3.0f, 4.3f), V(3.10f, .55f, 4.25f), .026f, .0f), 2000 + ROPEID); put(h, ell(p - V(3.10f, .58f, 4.25f), V(.05f, .13f, .05f)), 2000 + ROPEID); } else put(h, p.z - 5.2f, 2000 + FTIE); if (VIS == 4) return h; }
  if (VIS & 1) {
    // the far wall, with the round of the dial cut through it in dressed stone; the side walls
    { float w = ZW - p.z, r = len2(p.x - DX, p.y - DY); if (w < .6f) { Block b = ashlar(p.x, p.y, .42f, 1.05f, .6f, 3); float a = atan2f(p.x - DX, p.y - DY); Block v = voussoir(a * (DR + .4f), r - DR - .05f, .85f, 1.05f, .5f, 4); float ring = r < DR + .93f ? 1 : 0; float o = ring > 0 ? v.out + .13f : b.out * 1.1f; float d = fmaxf(w - o, fmaxf(DR + .05f - r, w - .5f > 9 ? 9 : -9.f)); d = fmaxf(d, -w - 1.1f); put(h, d * .85f, ring > 0 ? RING : WALL); } else put(h, w - .4f, WALL); }
    { float w = p.x + 9.0f; if (w < .5f) { Block b = ashlar(p.z, p.y, .42f, 1.05f, .6f, 7); put(h, (w - b.out * 1.1f) * .85f, WALL); } else put(h, w - .35f, WALL); put(h, 16.8f - p.x, WALL); }
    { float di = dialIron(p, pt); put(h, di, pt ? VOIDN : GLAZE); }
    { float bd = fr(p.x / .44f), i = floorf(p.x / .44f), z0 = p.z + 7 * h1((int)i, 3), e = fminf(bd, 1 - bd) * .44f, je = fabsf(fr(z0 / 4.2f) - .5f) * 4.2f; je = 2.1f - je; float f = p.y - .012f * h1((int)i, 5) * 2 + .018f * ss(.018f, 0, fminf(e, je)) + .010f * sq((bd - .5f) * 2) - .006f * ns(V(p.x * 9, 0, p.z * .8f)); put(h, f, FLOOR); }
    { v3 q = p - V(-5.35f, 2.75f, 8.3f); if (len2(q.x, q.z) > .8f) put(h, len2(q.x, q.z) - .55f, IRON); else { int k; put(h, q.y < .6f ? lantern(q * .6f, k) / .6f * .9f : 9.f, q.y < .6f && k ? LGLOW : IRON); put(h, cone(q, V(0, .02f, 0), V(0, 7.f, 0), .014f, .014f), IRON); } }   // somebody hung a lantern by the bell, and it burns still
    put(h, frameD(p, al, sd) * .9f, FRAME); put(h, bellBig(p) * .9f, BELL);
    // the hammer, drawn back from the bell's lip and frozen there
    if (p.x > -3.2f && p.x < -.6f && p.y > 3 && p.y < 7 && p.z < 11.4f) { put(h, cone(p, V(-1.75f, 5.9f, 10.1f), V(-1.95f, 3.95f, 10.1f), .055f, .06f), IRON); put(h, cylX(rotZ(p - V(-1.97f, 3.86f, 10.1f), .10f), .17f, .26f, .03f), IRON); put(h, cylZ(p - V(-1.75f, 5.9f, 10.1f), .10f, .5f), IRON); put(h, rope(p, V(-1.62f, 5.6f, 10.0f), V(-.9f, 3.2f, 12.6f), .014f, .05f), ROPEID); }
    // the going train in its bed
    if (p.x > -8 && p.x < .8f && p.z > 11.9f && p.z < 14.6f && p.y < 6.4f) { for (auto &w : WS) { v3 q = p - w.p; float r = len(V(q.x, q.y, 0)); if (r > w.R + .5f) { put(h, r - w.R - .25f, BRASS); continue; } put(h, wheel(q, w.R, w.n, w.th, w.sp, w.R * 5, pt), BRASS); put(h, cylZ(q, .05f, .85f), IRON); }
      for (float z : {12.45f, 13.75f}) { put(h, box(V(p.x + 3.4f, fabsf(p.y - 3.35f) - 1.95f, p.z - z), V(3.9f, .09f, .06f), .01f), IRON); for (float x : {-7.2f, -4.75f, -2.05f, .4f}) { put(h, box(p - V(x, 2.65f, z), V(.075f, 2.68f, .055f), .01f), IRON); put(h, box(p - V(x, .05f, z), V(.20f, .05f, .16f), .01f), IRON); } } } else put(h, fmaxf(fmaxf(fmaxf(p.x - .8f, -8.f - p.x), fmaxf(11.9f - p.z, p.z - 14.6f)), p.y - 6.4f) + .12f, IRON);
    { v3 a = V(-1.10f, 3.05f, 13.6f), b = V(DX - .3f, DY - .02f, 15.7f); float d = cone(p, a, b, .055f, .055f); float t = dot(p - a, nrm(b - a)); v3 c = a + nrm(b - a) * t; (void)c; for (float u : {2.6f, 6.4f, 9.4f}) d = fminf(d, fmaxf(cone(p, a, b, .13f, .13f), fabsf(t - u) - .11f)); put(h, d, IRON); v3 q = p - V(DX, DY, 15.85f); put(h, wheel(q, .85f, 30, .07f, 6, 0, pt), BRASS); put(h, cylZ(p - V(DX, DY, 16.2f), .14f, .7f), IRON); for (float u : {4.4f}) { v3 s = a + nrm(b - a) * u; put(h, cone(p, V(s.x, 0, s.z), V(s.x, s.y - .1f, s.z), .07f, .05f), IRON); put(h, box(p - V(s.x, .06f, s.z), V(.22f, .06f, .22f), .01f), IRON); } }
    // a spare wheel leant against the frame's post; an hourglass on its side; the ladder to the bell
    if (p.y < 1.9f && p.z < 9 && p.x < -.4f && p.x > -3.6f) { v3 q = p - V(-1.95f, .70f, 8.02f); q = rotX(rotY(q, .10f), -.30f); put(h, wheel(q, .72f, 28, .055f, 6, .4f, pt), BRASS); }
    { v3 q = rotY(p - V(3.55f, .115f, 9.9f), .35f); if (len(q) < .6f) { float r = len2(q.y, q.z), ax = fabsf(q.x); put(h, fmaxf(r - .115f, fabsf(ax - .205f) - .014f), WOOD); float g = r - .075f * sqrtf(fmaxf(.02f, 1 - sq((ax - .10f) / .105f))) - .006f; put(h, fmaxf(g, ax - .195f), GLASSID); for (int i = 0; i < 3; i++) { float a = i * 2.094f + .5f; put(h, cone(q, V(-.2f, .095f * cosf(a), .095f * sinf(a)), V(.2f, .095f * cosf(a), .095f * sinf(a)), .009f, .009f), WOOD); } } else put(h, len(q) - .4f, WOOD); }
    { v3 a = V(-8.1f, 0, 13.f), b = V(-7.75f, 7.6f, 15.0f), d = nrm(b - a); if (p.x < -7.f) { float u = clampf(dot(p - a, d), 0, 8), s = u / .36f, i = roundf(s); v3 q = p - a - d * u; float f = len2(fabsf(q.x) - .27f, len2(q.y, q.z)) - .038f; f = fminf(f, fmaxf(len2((s - i) * .36f, len2(q.y, q.z)) - .024f, fabsf(q.x) - .27f)); put(h, f, WOOD); } else put(h, p.x + 7.15f, WOOD); }
    if (p.y > 5.6f && p.z < 12) { put(h, icicles(p, V(-7.1f, 6.67f, 8.5f), V(-1.1f, 6.67f, 8.5f), .22f, .6f, 9), ICICLE); }
    if (p.x > 2 && p.z > 14) put(h, icicles(p, V(DX - 4.8f, DY + 4.12f, 16.3f), V(DX + 4.8f, DY + 4.12f, 16.3f), .34f, .0f + .5f, 4), ICICLE);
    // snow blown in along the foot of the glass
    put(h, p.y - .55f * sq(ss(1.9f, 0, ZW - p.z - .15f)) * ss(6.6f, 3.f, fabsf(p.x - DX)) * (.7f + .5f * ns(V(p.x * .8f, 1, p.z))) + .02f, SNOW); }
  return h; }
static const Lamp LAMPS[] = {
  {{9.0f, 4.6f, 14.6f}, {.72f, .86f, .96f}, 3.4f, 19, 1},      // the glass, as one great soft light
  {{-1.f, 5.6f, 3.f}, {.44f, .50f, .60f}, 1.25f, 22, 0},          // behind us
  {{-5.2f, 2.45f, 8.0f}, {1.f, .72f, .40f}, 4.4f, 11, 1},         // the stairhead's far lamp, below at the left
};
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0);
  if (id0 == SKY_ID) { // the panes: frosted glass with the night behind it. s.v gives the look; find the glass
    float t = (ZW + .05f) / fmaxf(-s.v.z, .05f); v3 g = V(-s.v.x * t, 1.2f - s.v.y * t, ZW); float x = g.x - DX, y = g.y - DY, r = len2(x, y) / DR, a = atan2f(x, y); int ia = (int)floorf(a / 6.28318f * (r > .6f ? 24 : 12)), ir = r > .78f ? 3 : r > .60f ? 2 : r > .30f ? 1 : 0; float hp = h1(ia, ir, 3); float moon = expf(-sq(len2(x + 1.6f, y - 1.9f) / 2.9f)); v3 c = mix3(V(.42f, .56f, .66f), V(.86f, .95f, .98f), .35f + .65f * moon); c = mix3(c, V(.50f, .78f, .70f), .35f * ss(.1f, .6f, ns(V(x * .22f + y * .1f, y * .5f, 3)))); c = c * (.86f + .20f * hp);
    float fz = ns(V(x * .8f, y * .8f, hp * 9)) + .5f * ns(V(x * 2.6f, y * 2.6f, 1)) + .25f * ns(V(x * 8, y * 8, 2)); float ed = r * .55f - .25f; c = mix3(c, V(.93f, .97f, .99f), .45f * ss(.0f, .12f, fz + ed)); c = c * (1 - .16f * ss(.10f, .02f, fabsf(fz + ed)));   // rime grown over the panes, thick at the rim
    if (hp > .93f) { c = c * .62f; } float fern = fabsf(ns(V(x * 1.7f, y * 1.7f, 5)) + .4f * ns(V(x * 5, y * 5, 7))); s.ln = .22f * ss(.05f, .01f, fern); s.al = c * .97f; s.sky = 1; }
  else if (s.id == WALL) { bool side = p.x < -8.3f; v3 q = V(side ? p.z : p.x, p.y, side ? 7 : 0); Block b = ashlar(q.x, q.y, .42f, 1.05f, .6f, side ? 7 : 3); stoneSurf(s, b, q, hex(0x35363c), hex(0x55565b), hex(0x4f4a46), -1, 0, -9); rimed(s, .42f, no); { float d = strike(V(p.x * .4f, p.y * .4f, 1), 1.5f), k = ss(1.6f, .2f, fabsf(p.x - 1.2f - .4f * ns(V(0, p.y * .4f, 0)))) * (p.z > 16 ? 1 : 0); struck(s, d, .02f, k); } }
  else if (s.id == RING) { float a = atan2f(p.x - DX, p.y - DY); Block v = voussoir(a * (DR + .4f), len2(p.x - DX, p.y - DY) - DR - .05f, .85f, 1.05f, .5f, 4); stoneSurf(s, v, p, hex(0x474a50), hex(0x6d6f72), hex(0x5a5650), -1, 0, -9); rimed(s, .55f, no); }
  else if (s.id == FLOOR) { int i = (int)floorf(p.x / .44f); float bd = fr(p.x / .44f), z0 = p.z + 7 * h1(i, 3), je = 2.1f - fabsf(fr(z0 / 4.2f) - .5f) * 4.2f; oldWood(s, p.z, p.x, i, hex(0x33302f), hex(0x5b544c), .4f); s.al = s.al * (.8f + .4f * h1(i, (int)floorf(z0 / 4.2f), 4)); s.ln = fmaxf(s.ln, .9f * fmaxf(ss(.045f, .015f, fminf(bd, 1 - bd)), ss(.02f, .006f, je))); s.wet = .55f; s.gl = 22; for (float w : {.25f, .75f}) { float nx = (bd - w) * .44f, nz = fabsf(je - .10f); if (len2(nx, nz) < .014f) s.al = V(.08f, .08f, .09f); } rimed(s, .10f + .35f * ss(10, 15.5f, p.z), no); }
  else if (s.id == FRAME || s.id == FTIE || s.id == FPOST) { float al = p.y, sd = 1; if (s.id == FRAME) frameD(p, al, sd); else if (s.id == FTIE) al = p.x; v3 n = s.n; oldWood(s, al, fabsf(n.y) > .6f ? p.z : p.x * .7f + p.y * .5f + p.z * .4f, sd, hex(0x33261c), hex(0x65482f), .45f); s.wet = .3f; rimed(s, .40f, no); }
  else if (s.id == LGLOW) { s.al = V(1.f, .80f, .46f); s.em = V(.3f, .3f, .3f); }
  else if (s.id == BELL) { v3 q = p - V(-4.15f, 6.55f, 10.1f); bronzeHot(s, .5f); s.al = s.al * V(.80f, .86f, .82f); float y = -q.y, a = atan2f(q.x, -q.z), u = a * 1.2f; if (y > 1.0f && y < 1.11f) { float f = fr(u / .11f); s.ln = .6f * ss(.16f, .06f, fabsf(f - .5f)) * (h1((int)floorf(u / .11f), 3) > .2f); } struck(s, strike(V(u, y, 3), .75f), .014f, ss(.9f, .1f, fabsf(u - .5f - .2f * sinf(y * 3)))); rimed(s, .34f, no); }
  else if (s.id == BRASS) { brassSurf(s, .45f); struck(s, strike(p, .6f), .010f, .8f * ss(.1f, .5f, ns(p * .9f))); rimed(s, .40f, no); }
  else if (s.id == IRON || s.id == GLAZE || s.id == VOIDN) { s.al = V(.12f, .125f, .14f) * (1 + .3f * ns(p * 6)); s.wet = .6f; s.gl = 18; if (s.id != VOIDN) rimed(s, .30f, no); }
  else if (s.id == SNOW) snowSurf(s); else if (s.id == ICICLE) icicleSurf(s);
  else if (s.id == WOOD) { oldWood(s, p.y + p.x, p.z, 3, hex(0x3d2b1d), hex(0x74563a)); rimed(s, .3f, no); }
  else if (s.id == GLASSID) { v3 q = rotY(p - V(3.55f, .115f, 9.9f), .35f); s.al = q.y < -.02f || fabsf(q.y) + fabsf(q.z) < .012f ? V(.62f, .54f, .38f) : V(.30f, .38f, .42f); s.wet = 1; s.gl = 60; }
  else if (s.id == ROPEID) { ropeSurf(s); rimed(s, .4f, no); }
  s.id = id0; }
#include "main.h"
