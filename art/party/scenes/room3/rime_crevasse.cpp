// World VIII, the Sundered Rime: THE CREVASSE. Second drawing, 2026-12-22, from its description (bg_rime_crevasse.js, first edition, in git).
// A crack the heat opened in the glacier under the hold, seen along its length from the snow bridges that fell into it. Metres: the walls stand
// 5 m either side of us and close to a slit 30 m on; they are undercut by meltwater at the foot, lean together overhead and leave a strip of
// sky. Daylight falls down the slot and stands in the ice, so the walls are lit from inside: pale at the top, deep blue at the foot. At the far
// end the vent breathes through a tongue of black glass, and its steam climbs the slot, orange at the root. A piece of the old snow bridge is
// still wedged across overhead. The miners' ladder and ropes hang from spikes, their ore bucket on its chain; the vent hounds' bed of warm ash
// and bones lies at the right.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
enum { ICE = 1, WATER, SNOW, BRIDGE, ICICLE, SKY, GLASS, ASHBED, BONE, WOOD, ROPE, IRON, BLOCK, FORE_ICE, FORE_SNOW };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.2f
#define FARZ 60.f
#define SUN_DIR V(-.16f, 1, .10f)
#define SUN_TOP 16.f
#define SUN_SOFT 7.f
#define STEP .62f
#define GBOX -8.0f, 8.0f, -.6f, 12.f, 2.4f, 34.f
#ifndef GCELL
#define GCELL .07f
#endif
#define VOLUME
#define VOL_Z0 5.f
#define VOL_Z1 28.f
static const v3 UP = nrm(V(.10f, 1, .16f)); static const float YT = .85f;
static const v3 VENT = {.05f, .6f, 23.6f};
IN float midX(float z) { return .55f * sinf(z * .21f + .3f) + .35f * sinf(z * .47f) - .15f; }
// half the width of the slot at height y, depth z
IN float halfW(float y, float z) { float w = 5.15f - 1.0f * ss(5, 11, z) - 1.75f * ss(10, 21, z) - .5f * ss(20, 26, z); w += .42f * ss(1.15f, .1f, y) - .40f * expf(-sq((y - 2.3f) / 1.1f)); return w * (1 - .050f * fmaxf(y - 2, 0) + .0011f * sq(fmaxf(y - 2, 0))); }
static float wallL(v3 p) { return (p.x - midX(p.z) + halfW(p.y, p.z)) * .93f + .30f * ns(p * .33f + V(0, 0, 3)); }
static float wallR(v3 p) { return (midX(p.z) + halfW(p.y, p.z) - p.x) * .93f + .30f * ns(p * .33f + V(7, 2, 0)); }
static float air(v3 p) { return fminf(fminf(wallL(p), wallR(p)), smax(26.6f - p.z, p.y - 13.5f, 1.f)); }
static float relief(v3 q) { float k = ss(1.4f, .2f, q.y); return iceWall(q, UP, YT, .35f + .6f * k, q.x > midX(q.z) ? 11 : 2, 1 - .45f * k); }
struct Bl { v3 p, r; float t, s; }; static std::vector<Bl> BLK;
static const v2 WIND = {.86f, -.51f};
static float floorY(float x, float z, float y) { float d = drift(x, z, y, WIND, .46f, 4), k = ss(1.0f, 4.0f, fabsf(x - midX(z) - .3f)); float h = -.12f + d * (.50f + .8f * k) - .05f * ss(.35f, .15f, fabsf(x - midX(z) - .25f * sinf(z * .9f)) - .15f) * ss(12.5f, 11, z) + .55f * sq(ss(2.6f, 5.2f, fabsf(x - midX(z)) + .12f * (z - 6))) ; if (z > 9) h += .10f * ss(9, 14, z) + .3f * ns(V(x * .5f, 3, z * .5f)) * ss(9, 13, z); for (auto &b : BLK) h = fmaxf(h, banked(x, z, b.p + V(.25f * b.r.x, 0, -.1f), b.r.x * 2.3f, b.r.y * .62f)); h -= .20f * sq(ss(1.25f, .2f, len2((x - 2.75f) / 1.25f, (z - 11.6f) / 1.6f))); return h; }
static v3 lightIn(v3 p) { float up = ss(-.5f, 9, p.y), open = ss(3, 13, p.z) * .35f + .65f; v3 day = mix3(V(.09f, .16f, .22f), V(.44f, .57f, .65f), up * (.55f + .45f * open)); float r = len(p - VENT - V(0, 1.2f, 0)); v3 fire = V(1.25f, .46f, .12f) * (1.25f * expf(-r / 4.2f)); float r2 = len(p - V(2.75f, .2f, 11.6f)); return day * (1 - .6f * expf(-r / 5)) + fire + V(.9f, .32f, .08f) * (.5f * expf(-r2 / .8f)); }
static float deepIn(v3 p) { float a = -air(p); for (auto &b : BLK) if (len(p - b.p) < 1.3f) a = fmaxf(a, .25f * b.r.x); return p.z < 5.2f || (p.y > 3.8f && a < 0) ? .35f : a; }
static void setup() { ICE_LIGHT = lightIn; ICE_DEPTH = deepIn;
  const float B[][8] = {{-3.55f, .30f, 9.6f, .62f, .50f, .5f, .5f, 1}, {-2.75f, .12f, 8.7f, .30f, .24f, .28f, 1.4f, 2}, {-4.35f, .22f, 7.6f, .45f, .42f, .4f, 2.2f, 3}, {.55f, .20f, 12.6f, .42f, .36f, .36f, .3f, 4}, {1.10f, .12f, 11.8f, .26f, .24f, .24f, 1.9f, 5}, {4.15f, .32f, 9.1f, .52f, .56f, .46f, 2.6f, 6}, {3.45f, .10f, 8.5f, .24f, .20f, .22f, .9f, 7}, {-1.5f, .25f, 16.f, .6f, .5f, .5f, 1.1f, 8}, {-2.3f, .5f, 19.f, .8f, .8f, .7f, 2.f, 9}};
  for (auto &b : B) BLK.push_back({V(b[0], b[1], b[2]), V(b[3], b[4], b[5]), b[6], b[7]}); }
// the wedged end of the old bridge, overhead: packed snow with an ice belly
static float bridge(v3 p) { float z = p.z - 10.4f - .10f * p.x, sag = .055f * sq(p.x - .4f), y = p.y - 5.35f - sag * .55f - .16f * ns(p * .9f), half = .42f + .30f * ns(V(p.x * .7f, 4, 0)) + .10f * sq(p.x) * .3f; float gap = p.x > -1.4f && p.x < .9f ? .0f : 0; (void)gap; return smax(fabsf(y) - half, fabsf(z) - 1.05f - .35f * ns(V(p.x * .8f, p.y, 2)), .35f) * .8f; }
static float ladder(v3 p, int &part) { v3 a = V(3.22f, -.1f, 9.75f), b = V(3.12f, 5.6f, 10.1f), d = nrm(b - a); float l = len(b - a), u = clampf(dot(p - a, d), 0, l), sw = .05f * sinf(u * 1.4f) + .03f * sinf(u * 3.1f); v3 q = p - a - d * u; q.x -= sw; part = 0; float f = len2(fabsf(q.x + .10f * q.z) - .21f, q.z) - .017f - .003f * sinf(u * 190); if (dot(p - a, d) > l) f = fmaxf(f, dot(p - a, d) - l);
  float s = u / .33f, i = roundf(s), h = h1((int)i, 3); if (h > .12f) { float r = len2((s - i) * .33f + .03f * (h - .5f) * q.x * 8, q.z + .012f) - .019f; r = fmaxf(r, fabsf(q.x) - .26f); if (r < f) { f = r; part = 1; } } return f * .85f; }
static float ropeD(v3 p, v3 a, float l, float r, float seed) { float y = a.y - p.y, t = sat(y / l); v3 q = V(p.x - a.x - .05f * sinf(y * 1.1f + seed), 0, p.z - a.z); float d = len(q) - r - .0035f * sinf(y * 160 + 3 * atan2f(q.z, q.x)); float k = fabsf(fr(y / .62f + seed) - .5f) * .62f; d = smin(d, len(V(q.x, k, q.z)) - r * 2.1f, .02f); return fmaxf(d, fmaxf(-y, y - l)) * .8f; (void)t; }
static float bucket(v3 p, int &part) { part = 0; float r = len2(p.x, p.z), R = .26f + .10f * p.y; float d = fmaxf(fmaxf(fabsf(r - R) - .014f, fabsf(p.y) - .24f), -9); d = fminf(d, fmaxf(r - R, fabsf(p.y + .22f) - .02f)); for (float y : {-.17f, .19f}) d = fminf(d, len2(r - (.26f + .10f * y) - .014f, fabsf(p.y - y) > .016f ? fabsf(p.y - y) - .016f : 0) - .006f); float bail = len2(len2(p.x, p.y - .20f) - .285f, p.z) - .010f; if (p.y > .18f) d = fminf(d, bail); return d; }
static float chainD(v3 p, v3 a, float l, float s) { float y = a.y - p.y; if (y < -.1f || y > l + .1f) return fmaxf(len(V(p.x - a.x, fmaxf(fmaxf(-y, y - l), 0), p.z - a.z)) - .03f, .02f); float u = y / s, i = floorf(u), v = (u - i - .5f) * s; float x = p.x - a.x, z = p.z - a.z; if ((int)i & 1) std::swap(x, z); return (len2(len2(x, fmaxf(fabsf(v) - s * .24f, 0)) - s * .30f, z) - s * .10f) * .8f; }
static float flow(v3 p) { p.z += 5; float d = 9; const float L[][5] = {{-1.1f, .2f, 27.6f, 1.05f, .9f}, {.95f, .3f, 27.2f, 1.0f, 1.15f}, {-.2f, .0f, 25.6f, 1.15f, .55f}, {.6f, -.1f, 24.0f, .95f, .42f}, {-1.2f, 1.4f, 29.f, .9f, 1.3f}, {1.35f, 1.8f, 29.2f, .95f, 1.5f}}; for (auto &l : L) d = smin(d, ell(p - V(l[0], l[1], l[2]), V(l[3], l[4], 1.3f)), .35f); float cl = fmaxf(fabsf(p.x - .02f - .10f * sinf(p.y * 2.3f)) - (.44f - .15f * p.y), p.y - 2.7f); return smax(d, -fmaxf(cl, 25.6f - p.z), .12f); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { // the near frame: the wall's broken edge at the left with its rime, the ice lip overhead, black glass at the lower right
    if (p.z < 5.f) { float e = (-3.02f - .13f * (p.z - 3) - p.x + .22f * sinf(p.y * 1.3f + 1) - .10f * p.y) * -.8f; float a = fmaxf(e, fabsf(p.z - 3.5f) - .55f); v3 q = V(p.x, p.y, p.z); float l = smax(-(p.x * -1 - 2.86f - .22f * sinf(p.y * 1.45f + .6f) - .22f * ss(1.2f, 0, p.y) + .42f * ss(1.6f, 2.7f, p.y)) * .85f, fabsf(p.z - 3.6f) - .5f, .3f); (void)a; put(h, l > .7f ? l - .45f : (l - .6f * iceWall(q, UP, .5f, .5f, 9, .5f)) * .8f, 2000 + FORE_ICE);
      float ly = 2.74f + .10f * sinf(p.x * 1.3f) + .07f * sinf(p.x * 3.7f + 1) + .14f * ss(.8f, 3, fabsf(p.x)) * -1; float lp = smax(ly - p.y, fabsf(p.z - 3.55f) - .38f, .16f); put(h, lp > .5f ? lp - .3f : (lp - .05f * ns(p * 3) - .4f * iceWall(p, UP, .4f, .6f, 3, .4f)) * .8f, 2000 + FORE_ICE);
      if (p.y > 1.7f) put(h, icicles(p, V(-2.9f, 2.70f, 3.34f), V(3.4f, 2.72f, 3.34f), .115f, .46f, 5), 2000 + ICICLE);
      float g = ell(p - V(2.75f, -.35f, 3.9f), V(1.15f, .95f, .7f)); if (g < .5f) { v3 qq = p; Crust c = crustPlates(qq, .34f, 3); g -= c.out * .8f; g *= .7f; } else g -= .2f; put(h, g, 2000 + GLASS); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    float aL = wallL(p), aR = wallR(p), a = fminf(aL, aR); if (a > 1.35f) put(h, a - .85f, ICE); else { bool L = aL < aR; v3 q = L ? onto(wallL, p, aL) : onto(wallR, p, aR); float top = p.y - 13.f - .8f * ns(V(p.x * .3f, 0, p.z * .3f)); put(h, smax(a - relief(q), 0 > top ? top * .8f : top, .2f) * .9f, ICE); }
    if (p.y < 2.2f) put(h, (p.y - floorY(p.x, p.z, p.y)) * .72f, SNOW); else put(h, p.y - 1.2f, SNOW);
    if (p.z > 17.5f) { float f = flow(p); if (f < .6f) { Crust c = crustPlates(p, .62f, 1); f = (f - c.out) * .75f; } put(h, f, GLASS); }
    float bd = bridge(p); if (bd < .5f) { bd = (bd - .06f * ns(p * 2.6f) - (PX < .04f ? .02f * ns(p * 8) : 0) - .10f * facets(p, .8f, 1)) * .8f; } else bd -= .25f; put(h, bd, BRIDGE);
    if (p.y > 3.2f && p.y < 6 && p.z > 8 && p.z < 12) { put(h, icicles(p, V(-3.6f, 5.42f, 9.55f), V(3.7f, 5.55f, 10.f), .21f, .95f, 2), ICICLE); put(h, icicles(p, V(-3.4f, 5.3f, 10.5f), V(3.6f, 5.4f, 10.9f), .26f, .8f, 8), ICICLE); }
    for (auto &b : BLK) { v3 q = p - b.p; float r = len(q); if (r > 1.5f) { put(h, r - 1.25f, BLOCK); continue; } q = rotY(rotZ(q, .3f * (h1((int)b.s) - .5f)), b.t); float d = iceLump(q, b.r, b.s), sn = iceLump(q - V(0, .055f, 0), b.r * .99f, b.s) ; put(h, d, BLOCK); if (sn < d) { h.id = h.d == d ? h.id : h.id; if (sn * 1.f < h.d) put(h, sn + .02f, BLOCK); } }
    { v3 q = p - V(2.75f, -.02f, 11.6f); float r = len2(q.x / 1.05f, q.z / 1.35f); if (r < 2) { float d = fmaxf(q.y + .02f - .10f * ss(1.05f, .4f, r) * (1 + .6f * ns(p * 3)) - .03f * fabsf(ns(p * 9)), r - 1.12f - .2f * ns(p * 1.7f)) * .7f; put(h, d, ASHBED);
        put(h, bone(q, V(-.55f, .10f, -.5f), V(-.05f, .15f, -.62f), .026f), BONE); put(h, bone(q, V(.2f, .11f, -.75f), V(.52f, .10f, -.42f), .022f), BONE); put(h, bone(q, V(-.8f, .08f, .1f), V(-.55f, .16f, .42f), .024f), BONE); for (int i = 0; i < 4; i++) { v3 c = q - V(.42f + .10f * i, .06f, .1f - .03f * i); float rb = len2(len2(c.y, c.z) - .19f + .015f * i, c.x + .25f * c.y) - .011f; put(h, fmaxf(rb, -c.y - .05f), BONE); } put(h, skull((rotY(q - V(-.18f, .10f, -.25f), .7f)) * .8f) * 1.2f, BONE); } else put(h, len(q) - 1.9f, ASHBED); }
    int part; if (fabsf(p.x - 3.25f) < .8f && fabsf(p.z - 10.0f) < .95f) { float l = ladder(p, part); put(h, l, part ? WOOD : ROPE); for (float sx : {-.21f, .21f}) put(h, cone(p, V(3.12f + sx, 5.55f, 10.0f), V(3.55f + sx, 5.72f, 10.9f), .022f, .014f), IRON); } else put(h, fmaxf(len2(p.x - 3.25f, p.z - 10.0f) - .7f, .1f), ROPE);
    if (p.x < -3) { put(h, ropeD(p, V(-4.05f, 5.5f, 8.3f), 4.4f, .019f, 0), ROPE); put(h, ropeD(p, V(-3.42f, 5.9f, 11.2f), 5.0f, .020f, 2), ROPE); }
    { v3 q = p - V(.95f, 3.75f, 13.5f); if (len2(q.x, q.z) < .7f && q.y > -.6f) { put(h, bucket(rotZ(rotY(q, .5f), .07f), part), IRON); put(h, chainD(p, V(.95f, 12, 13.5f), 7.78f, .13f), IRON); } else put(h, len(V(q.x, fmaxf(-q.y, 0), q.z)) - .5f, IRON); }
    put(h, 58 - p.z, SKY); }
  return h; }
static v3 volume(v3 p, float &k) { v3 lit = V(.50f, .64f, .74f); k = 0; float t = steamAt(p, VENT + V(0, -.4f, 1.f), 1.0f, 2.7f, 12.5f, .7f, 1); float r = len(p - VENT - V(0, .8f, 0)); if (p.z > 16) k += .55f * t; float s1 = steamAt(p, V(-1.95f, 0, 12.2f), .16f, .55f, 3.0f, .5f, 4), s2 = steamAt(p, V(2.6f, .1f, 11.8f), .5f, .8f, 2.6f, .5f, 6); k += .7f * (s1 + s2 * .55f);
  v3 c = mix3(lit * (.5f + .5f * ss(0, 9, p.y)), V(1.12f, .50f, .16f), ss(9.f, 1.f, r)); if (s2 > .02f) c = mix3(c, V(.86f, .44f, .2f), .7f * ss(1.6f, .2f, p.y)); float mist = .018f * ss(9, 22, p.z) * (1 + .7f * ns(p * V(.4f, .8f, .3f))); if (mist > 0) { c = (c * k + mix3(V(.20f, .36f, .48f), V(.6f, .75f, .83f), ss(1, 11, p.y)) * mist) * (1 / (k + mist)); k += mist; } return c; }
static const Lamp LAMPS[] = {
  {{.05f, 1.3f, 21.2f}, {1.f, .50f, .16f}, 5.5f, 22, 1},     // the vent
  {{2.75f, .75f, 11.4f}, {1.f, .46f, .15f}, .9f, 4.5f, 0},     // the hounds' bed
  {{.6f, 9.5f, 15.f}, {.72f, .88f, .97f}, 2.6f, 24, 1},       // sky caught in the slot
  {{-1.f, 3.4f, 3.2f}, {.55f, .68f, .78f}, .75f, 14, 0},      // the opening behind us
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; bool fore = s.id >= 2000; s.id %= 1000; v3 p = s.p;
  if (s.id == ICE) { bool L = wallL(p) < wallR(p); v3 q = L ? onto(wallL, p, wallL(p)) : onto(wallR, p, wallR(p)); iceSurf(s, q, UP, YT, 1.15f, .55f - .35f * ss(3, 10, p.y) + .25f * ss(1.6f, .3f, p.y), .9f, L ? 2 : 11); float soot = ss(9, 2, len(p - VENT)); s.al = mix3(s.al, V(.10f, .09f, .09f), .5f * soot * ss(-.4f, .4f, ns(p * 1.3f))); }
  else if (s.id == FORE_ICE) { iceSurf(s, p, UP, .42f, .6f, .45f, 1, 9); s.gv = s.gv * .55f; }
  else if (s.id == SNOW) { snowSurf(s, .15f + .85f * ss(9, 17, p.z)); if (p.z < 12 && s.px < .02f) { float tx = p.x - midX(p.z) - .25f * sinf(p.z * .9f), st = p.z / .62f; int i = (int)floorf(st); float fx = tx - ((i & 1) ? .13f : -.13f) - .06f * (h1(i, 3) - .5f), fz = (st - i - .5f) * .62f; float f = len2(fx / .075f, fz / .16f); if (h1(i, 5) > .18f) { s.al = s.al * mixf(1, .74f, ss(1.1f, .8f, f)); s.ln = fmaxf(s.ln, .5f * ss(.14f, .03f, fabsf(f - 1)) * (fz < .05f)); } } }
  else if (s.id == BRIDGE) { snowSurf(s, 0); float in = ss(.1f, -.5f, s.n.y); s.gv = s.gv + V(.10f, .21f, .29f) * in; Year y = years(p, V(0, 1, .1f), .16f, 3); s.ln = .4f * ss(.012f, .004f, y.line) * (s.n.y < .6f); s.al = mix3(s.al, V(.55f, .62f, .67f), .4f * ss(.03f, 0, y.line)); }
  else if (s.id == BLOCK) { if (s.n.y > .62f + .12f * ns(p * 6)) snowSurf(s); else iceSurf(s, p + V(3, 0, 3), UP, .3f, .42f, .5f, .5f, 7); }
  else if (s.id == ICICLE) icicleSurf(s);
  else if (s.id == SKY) { float y = ss(3, 26, p.y); s.al = mix3(V(.42f, .55f, .64f), V(.70f, .80f, .86f), y) * (1 + .05f * ns(p * .25f)); s.em = V(.01f, .01f, .01f); s.sky = 1; }
  else if (s.id == GLASS) { Crust c = crustPlates(p, fore ? .34f : .62f, fore ? 3 : 1); glassSurf(s, c.h); float hot = fore ? .75f * ss(.0f, .5f, ns(p * 1.6f + V(2, 0, 0)) + .3f) : ss(3.4f, 1.2f, p.y) * (.55f + .45f * ss(.9f, .3f, fabsf(p.x))); ember(s, c.seam, (fore ? .014f : .04f) * (.6f + .8f * h1((int)(c.h * 999))), fore ? hot * 1.25f * ss(-.35f, .20f, ns(p * .9f + V(4, 2, 0))) : hot * ss(-.1f, .35f, ns(p * .8f))); if (!fore && fabsf(p.x) < .75f && p.z > 22.4f && p.y < 2.8f) ember(s, .1f, 1, 1.1f - .22f * p.y); if (fore) rimed(s, .36f, V(-.3f, 0, 0)); }
  else if (s.id == ASHBED) { s.al = mix3(V(.17f, .165f, .17f), V(.34f, .33f, .33f), .5f + .5f * ns(p * 5)) * (1 + .2f * ns(p * 20)); Vo o = voro(p * 11.f); float r = len2((p.x - 2.75f) / 1.05f, (p.z - 11.6f) / 1.35f); if (o.r < .30f * ss(1, .2f, r) + .05f) ember(s, o.a, .52f, .95f * ss(1.1f, .1f, r)); }
  else if (s.id == BONE) { s.al = V(.74f, .70f, .60f) * (1 + .15f * ns(p * 12)); }
  else if (s.id == WOOD) { s.al = hex(0x6a5038) * (1 + .3f * grain(p.x, p.y, 3)); if (s.n.y > .5f) s.al = V(.85f, .9f, .93f); }
  else if (s.id == ROPE) { s.al = hex(0x8d7a5a) * (1 + .2f * ns(p * 30)); if (ns(p * V(20, 6, 20)) > .25f) s.al = V(.84f, .89f, .92f); }
  else if (s.id == IRON) { s.al = hex(0x3d3f42) * (1 + .3f * ns(p * 14)); if (ns(p * 9) > .35f) s.al = hex(0x6b4a34); if (s.n.y > .4f) s.al = V(.8f, .86f, .9f); s.wet = .5f; }
  s.id = id0; }
#include "main.h"
