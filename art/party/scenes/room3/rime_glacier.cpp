// World VIII, the Sundered Rime: THE GLACIER. Second drawing, 2026-12-22, from its description (bg_rime_glacier.js, first edition, in git).
// The open ice above the hold at dusk. The glacier runs away in wind-packed snow and bare blue plates to a wall of mountains; behind their near
// ridge a fissure breathes fire, and its ash climbs in heaped clouds and leans over the right half of the sky, its underside lit from below. That is
// the room's light, with the last grey of the day against it from the left. A field of leaning ice towers stands at the right, a few at the left.
// The hold's turf roofs and its headframe stand on a rock far off. In the middle, the seeress's rune-stone: one face frosted, one charred,
// its runes still hot. The thralls have been cutting ice: a trench, sawn blocks, picks, a loaded sledge. In a swept window of clear ice before the
// stone a long body lies in the glacier, with the fire showing between its plates.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
#define SKY_ID 5
enum { SNOW = 1, WATER, SERAC, MOUNT, SKY, DECK, PLUME, RUNE, WOOD, IRON, BLOCK, TURF, CRAG, FORE_ICE, ICICLE, ROPE };
#define MIDRECT 230, 250, 1230, 420
#define NEARZ 2.2f
#define FARZ 520.f
#define SUN_DIR V(-.62f, .66f, -.22f)
#define SUN_TOP 12.f
#define SUN_SOFT 9.f
#define STEP .66f
#define GBOX -13.0f, 14.0f, -1.f, 6.f, 2.4f, 36.f
#ifndef GCELL
#define GCELL .08f
#endif
#define VOLUME
#define VOL_Z0 6.f
#define VOL_Z1 70.f
static const v3 UP = nrm(V(.16f, 1, .10f)); static const v2 WIND = {.93f, .37f};
static const v3 ROOT = {35.f, 6.f, 96.f};
struct Sr { v3 p, r; float t, lean, s; }; static std::vector<Sr> SER, BLK;
static const v3 RS = {.42f, 0, 12.6f};                          // the rune-stone
static const Puff PL[] = {{{35, 2, 96}, 5.f}, {{37, 14, 97}, 6.2f}, {{42, 24, 98}, 8.5f}, {{52, 33, 100}, 11.f}, {{70, 39, 103}, 13.f}, {{100, 43, 108}, 15.f}, {{140, 46, 112}, 17.f}};
static const Puff PL2[] = {{{52, 34, 101}, 10.f}, {{38, 41, 104}, 11.f}, {{22, 45, 108}, 10.f}, {{12, 48, 110}, 8.f}};
static float plume(v3 p) { return smin(column(p, PL, 7, 5.f), column(p, PL2, 4, 5.f), 5.f); }
static float winD(float x, float z) { return len2((x - 2.55f) / 2.05f, (z - 9.7f) / 1.05f) + .16f * ns(V(x * 1.3f, 2, z * 2.1f)) + .07f * ns(V(x * 4, 2, z * 5)); }      // the swept window: < 1 inside
static float trench(float x, float z) { float c = z - 15.2f - .05f * x - .12f * sinf(x * 1.1f); return fmaxf(fabsf(c) - .42f, fmaxf(-6.2f - x, x - 4.6f)); }
// the bare ice's own cracks: great plates. metres to the nearest one
static float plateEdge(float x, float z, float &h) { v3 q = V(x * .24f, 7, z * .19f); q = q + .22f * V(ns(q * 2.1f), 0, ns(q * 2.1f + V(9, 0, 0))); Vo o = voro(q); h = o.r; return (o.b - o.a) * 1.9f; }
static float groundY(float x, float z, float y) { float h, e = plateEdge(x, z, h), near = ss(40, 12, z); float g = .05f * ns(V(x * .12f, 0, z * .12f)) * fminf(z * .1f, 4) + (.10f * (h - .5f) - .10f * ss(.10f, .0f, e)) * ss(20, 7, z); float d = drift(x, z, y, WIND, .42f, 11) * ss(17, 6.5f, z), k = .35f + .65f * ss(-.25f, .5f, ns(V(x * .21f + 3, 1, z * .16f))); k = fmaxf(k, ss(.0f, 3.f, fabsf(x - .8f) - 3.2f)) * ss(.9f, 1.5f, winD(x, z));
  g += d * k * near + (1 - near) * .5f * ns(V(x * .15f, 5, z * .1f)); if (z < 70) { for (auto &b : BLK) if (fabsf(x - b.p.x) < 2 && fabsf(z - b.p.z) < 2) g = fmaxf(g, banked(x, z, b.p + V(.3f * b.r.x, 0, 0), b.r.x * 2.2f, b.r.y * .5f)); for (auto &b : SER) if (fabsf(x - b.p.x) < 5 && fabsf(z - b.p.z) < 5) g = fmaxf(g, banked(x, z, b.p + V(b.r.x * .5f, 0, -.2f), b.r.x * 2.4f, .30f * b.r.y)); g = fmaxf(g, banked(x, z, RS + V(.35f, 0, -.1f), 1.5f, .30f)); }
  float t = trench(x, z); if (t < .3f) g = mixf(g, -.62f - .1f * ns(V(x * 2, 0, z * 2)), ss(.06f, -.06f, t)) + .16f * ss(.35f, .08f, fabsf(t)) * (1 + ns(V(x * 3, 1, z * 3))); return g; }
static float mountY(float x, float z) { float a = (z - 150) / 60, r = 1 - fabsf(ns(V(x * .013f + 4, 1, z * .006f))), s = 1 - fabsf(ns(V(x * .035f, 5, z * .02f + 2))), t = 1 - fabsf(ns(V(x * .09f, 9, z * .05f))); float h = 34 * r * r * (.62f + .4f * ns(V(x * .012f + 1.7f, 3, 0))) + 9 * s * s * r + 3.2f * t * t * r; h *= .55f + .45f * ss(-90, -40, x) + .22f * expf(-sq((x + 62) / 26)); h -= 9 * expf(-sq((x - 32) / 24)); return h * ss(-1.f, .1f, a) * ss(1.3f, .4f, a) - 1; }
static float ridgeY(float x, float z) { float a = (z - 82) / 12; return (6.2f + 3.2f * ns(V(x * .045f, 2, 1)) + 1.6f * (1 - 2 * fabsf(ns(V(x * .13f, 4, 1)))) + .5f * ns(V(x * .5f, 4, z * .3f)) - 2.2f * expf(-sq((x - 34) / 9))) * expf(-a * a) - .6f; }
static v3 lightIn(v3 p) { float r = len(p - V(20, 9, 60)); return V(.27f, .38f, .46f) * (.45f + .55f * ss(-.6f, 3.0f, p.y)) + V(.30f, .12f, .035f) * (ss(-2, 12, p.x) * ss(-.2f, 2.f, p.y) * 60 / (r + 30)); }
static int NEARS = -1;
static float serac(v3 p, const Sr &b) { v3 q = p - b.p; q = rotY(q, b.t); q.x += b.lean * q.y; return b.s < 40 ? spireIce(q + V(0, b.r.y * .1f, 0), b.r.x, b.r.y * 1.75f, b.s) : iceLump(q - V(0, b.r.y * .8f, 0), b.r, b.s); }
static float deepIn(v3 p) { float a = -9; for (auto &b : SER) if (len(p - b.p) < b.r.y * 2.2f + 1) a = fmaxf(a, -serac(p, b)); for (auto &b : BLK) if (len(p - b.p) < 1.4f) a = fmaxf(a, -serac(p, b)); return p.z < 5 ? .25f : a > -8 ? a : .3f; }
static void setup() { ICE_LIGHT = lightIn; ICE_DEPTH = deepIn;
  const float S[][8] = {{3.4f, 0, 21, .95f, 1.7f, .9f, .4f, .16f}, {4.9f, 0, 25, 1.1f, 2.0f, 1.1f, 1.7f, -.12f}, {7.7f, 0, 20, .7f, .95f, .8f, 2.6f, .2f}, {10.0f, 0, 24, 1.4f, 2.8f, 1.3f, .9f, .10f}, {12.6f, 0, 23.5f, 1.1f, 2.0f, 1.1f, 2.2f, -.2f}, {11.6f, 0, 27, 1.6f, 3.6f, 1.4f, 3.1f, .05f}, {15.4f, 0, 28, 1.6f, 3.0f, 1.5f, .2f, .18f}, {9.7f, 0, 19, .7f, 1.0f, .8f, 1.2f, -.1f}, {2.1f, 0, 27, .9f, 1.2f, .9f, .6f, .1f},
    {-11.5f, 0, 24, 1.4f, 2.6f, 1.2f, .5f, -.14f}, {-9.6f, 0, 22, .8f, 1.4f, .8f, 1.5f, .12f}, {-13.2f, 0, 27, 1.5f, 3.3f, 1.4f, 2.3f, .1f}, {-7.6f, 0, 30, 1.1f, 1.5f, 1.f, 2.9f, .1f}, {14.6f, 0, 33, 1.8f, 3.9f, 1.6f, 1.1f, -.08f}, {4.2f, 0, 34, 1.4f, 2.4f, 1.3f, 2.f, .1f}}; int i = 0; for (auto &b : S) SER.push_back({V(b[0], b[1] - .35f * b[4], b[2]), V(b[3], b[4], b[5]), b[6], b[7], 1.f + i++});
  const float B[][8] = {{-5.2f, .0f, 13.9f, .42f, .34f, .34f, .3f, 0}, {-4.4f, .0f, 14.2f, .36f, .30f, .32f, 1.3f, 0}, {-2.9f, .28f, 13.4f, .40f, .30f, .36f, .15f, 0}, {5.2f, .0f, 13.6f, .40f, .36f, .36f, .7f, .1f}, {6.6f, .0f, 13.2f, .46f, .32f, .36f, 2.1f, 0}, {4.6f, .0f, 14.1f, .30f, .24f, .28f, 1.9f, 0}, {-1.7f, .0f, 14.4f, .34f, .28f, .3f, 2.4f, 0}}; for (auto &b : B) BLK.push_back({V(b[0], b[1] - .12f, b[2]), V(b[3], b[4], b[5]), b[6], b[7], 40.f + i++}); }
static float pickD(v3 p, v3 foot, v3 top, float turn, int &part) { part = 0; v3 d = nrm(top - foot); float h = cone(p, foot, top, .024f, .021f); v3 q = rotY(p - (top - d * .06f), turn); float x = q.x, y = q.y + .32f * x * x * 1.6f, w = .034f * (1 - .9f * sat(fabsf(x) / .34f)); float b = fmaxf(fmaxf(fabsf(y) - w, fabsf(q.z) - .022f), fabsf(x) - .34f); if (b < h) { part = 1; return b * .8f; } return h; }
static float sledge(v3 p, int &part) { part = 0; float d = 9; for (float s : {-1.f, 1.f}) { v3 q = p - V(0, 0, s * .34f); float up = q.x > .75f ? (1 - cosf(fminf((q.x - .75f) / .34f, 1.5f))) * .34f : 0; float r = box(q - V(.05f, .05f + up, 0), V(1.05f, .035f, .028f), .01f) * .8f; d = fminf(d, r); for (float x : {-.7f, 0.f, .6f}) d = fminf(d, box(q - V(x, .15f, 0), V(.03f, .10f, .026f), .006f)); }
  for (int i = 0; i < 4; i++) d = fminf(d, box(p - V(-.05f, .265f + .004f * i, -.31f + .205f * i), V(.92f + .05f * h1(i, 8), .018f, .088f), .005f)); return d; }
static H map(v3 p) { H h = {999, 0};
  if (VIS & 4) { if (p.z < 5.5f) { // near tower of old ice at the left with its snow cap, and drifted snow along the foot
      v3 q = p - V(-4.12f, -.5f, 3.9f); q.x += .05f * q.y; float d = spireIce(q, .62f, 3.75f, 3); if (d < .5f) { Year y = years(p, UP, .52f, 6); float un = .10f * ss(.42f, .05f, y.f) * (y.h > .35f) + .15f * expf(-sq((p.y - .55f) / .28f)) + .05f * (1 - ss(0, .05f, y.line)); d = (d + un - .5f * iceWall(p, UP, .52f, .75f, 6, .35f)) * .7f; } else d -= .12f; put(h, d, 2000 + FORE_ICE); float c = spireIce(q - V(0, .15f, 0), .62f, 3.75f, 3) + .055f; if (c < .3f) c = smax(c, -d + .01f, .04f) + .012f * ns(p * 6); put(h, c, 2000 + SNOW);
      put(h, (p.y - drift(p.x + 3, p.z, p.y, WIND, .3f, 5) * (.4f + .6f * ss(-1.f, -3.f, p.x)) + .16f + .10f * ss(-1.5f, 1, p.x)) * .6f + (p.z > 4.6f ? (p.z - 4.6f) * .8f : 0), 2000 + SNOW); } else put(h, p.z - 5.f, 2000 + SNOW);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.z < 70) { float g = p.y > 2.2f ? p.y - 1.3f : (p.y - groundY(p.x, p.z, p.y)) * .74f; put(h, fmaxf(g, p.z - 80), SNOW);
      if (p.z > 15 && p.z < 42) { for (auto &b : SER) { float r = len(p - b.p - V(0, b.r.y * .8f, 0)); if (r > b.r.y * 1.35f + 1.f) { put(h, r - b.r.y * 1.3f - .4f, SERAC); continue; } float d = serac(p, b); if (d < .5f) { float o = cups(p + V(b.s, 0, 0), .8f, 1.5f, .12f) + .05f * (years(p + V(0, b.s, 0), UP, .45f, b.s).h - .5f); d = (d - o) * .8f; } else d -= .2f; put(h, d, SERAC); float c = serac(p - V(-.05f, .26f, 0), b) + .085f; if (c < .4f) { c = smax(c, -d + .02f, .05f) + .02f * ns(p * 5); } put(h, c * .8f, SNOW); } } else put(h, p.z <= 15 ? fmaxf(15.f - p.z, .5f) + .2f : 9, SERAC); }
    else { put(h, (p.y - groundY(p.x, fminf(p.z, 79), p.y)) * .8f, SNOW); }
    if (p.z > 40) { put(h, (p.y - ridgeY(p.x, p.z)) * .62f, CRAG); put(h, p.z < 92 ? fmaxf(92 - p.z, 1) : (p.y - mountY(p.x, p.z)) * .5f, MOUNT); } else put(h, 45 - p.z + 6, CRAG);
    if (p.z > 66 && p.y > 1) { float a = plume(p); if (a < 9) { v3 q = a < 5 ? under(plume, p, a, .3f) : p; a = (a - rolling(q, 8.f, 3, 3)) * .62f; } else a -= 5; put(h, a, PLUME); } else put(h, 72 - p.z, PLUME);
    if (p.y > 14) { float y = 66 + .03f * (p.z - 100), a = y - p.y; if (p.z < 110) a = fmaxf(a, 5); if (a < 16) a = (a - 1.1f * rolling(V(p.x * .55f, y, p.z * .42f), 15, 7, 3)) * .55f; else a -= 11; put(h, a, DECK); } else put(h, 60 - p.y, DECK);
    // the rune-stone: a tall split slab, its left half stone under frost, its right half burnt black
    { v3 q = rotY(p - RS, .22f); if (len(V(q.x, 0, q.z)) < 1.3f && p.y < 3.4f) { float top = 2.55f + .38f * q.x - .9f * sq(q.x) + .05f * ns(p * 3); float w = .50f + .07f * sinf(q.y * 1.7f + .5f) - .05f * q.y; float d = smax(smax(fabsf(q.x + .05f * sinf(q.y * 1.3f)) - w, fabsf(q.z) - .27f - .03f * ns(p * 1.6f), .06f), q.y - top, .10f); if (d < .3f) { d -= facets(p, .42f, .07f) + .012f * ns(p * 7); float sp = fabsf(q.x - .06f - .07f * ns(V(0, q.y * 2.2f, 1)) - .03f * ns(V(0, q.y * 7, 1))); d += .11f * ss(.035f, 0, sp) + .035f * ss(.09f, 0, sp); } put(h, d * .8f, RUNE);
        v3 qs = q - V(-.02f, .07f, 0); float ts = 2.55f + .38f * qs.x - .9f * sq(qs.x), c = smax(smax(fabsf(qs.x) - w - .03f, fabsf(qs.z) - .32f, .1f), fabsf(qs.y - ts - .0f) - .06f, .05f); c = fmaxf(c, q.x - .02f + .10f * ns(p * 6)); put(h, c, SNOW); } else put(h, fmaxf(len(V(q.x, 0, q.z)) - 1.f, p.y - 3.1f), RUNE); } }
  if (VIS & 2 || (VIS & 1 && VIS & 2)) { int part;
    if (fabsf(p.x) < 9 && p.z > 11.5f && p.z < 16 && p.y < 2.5f) { for (auto &b : BLK) { float r = len(p - b.p - V(0, .2f, 0)); if (r > 1.2f) { put(h, r - .85f, 1000 + BLOCK); continue; } v3 q = rotY(p - b.p - V(0, b.r.y, 0), b.t); float d = box(q, b.r, .03f) - .03f * ns(p * 3) - .02f * facets(p, .3f, 1); put(h, d * .8f, 1000 + BLOCK); float c = box(q - V(0, .045f, 0), b.r - V(.03f, 0, .03f), .05f) + .02f * ns(p * 8); if (q.y > b.r.y * .8f) put(h, c * .8f, 1000 + SNOW); }
      float d = sledge(rotY(p - V(-2.95f, .03f, 13.4f), .12f), part); put(h, d, 1000 + WOOD); put(h, cone(p, V(-1.95f, .42f, 13.3f), V(-1.2f, .10f, 12.9f), .012f, .012f), 1000 + ROPE);
      d = pickD(p, V(-7.4f, -.1f, 14.8f), V(-7.15f, 1.02f, 14.7f), .3f, part); put(h, d, 1000 + (part ? IRON : WOOD)); d = pickD(p, V(1.55f, -.1f, 13.9f), V(1.85f, 1.0f, 13.75f), -.4f, part); put(h, d, 1000 + (part ? IRON : WOOD)); d = pickD(p, V(-3.35f, .5f, 13.0f), V(-3.75f, 1.35f, 13.05f), .5f, part); put(h, d, 1000 + (part ? IRON : WOOD)); }
    else put(h, fmaxf(fmaxf(11.4f - p.z, p.z - 16.1f), fmaxf(fabsf(p.x) - 9, p.y - 2.5f)) + .12f, 1000 + WOOD); }
  if (VIS & 1 && p.z > 40 && p.z < 70 && p.x < -5) { // the hold: turf roofs and the headframe on their rock
    v3 q = p - V(-13.5f, 0, 56); float rk = ell(q, V(9.5f, 1.9f, 4)) - .5f * ns(p * .5f) - .25f * facets(p, 1.6f, 1); put(h, rk * .7f, CRAG); for (float x : {-3.2f, 1.4f}) { v3 r = q - V(x, 1.75f, -.5f); float rf = fmaxf(fmaxf((r.y - 1.35f + .72f * fabsf(r.z)) * .8f, fabsf(r.x) - 1.75f), -r.y - .5f); put(h, rf - .08f * ns(p * 2), TURF); put(h, box(r - V(0, .3f, 0), V(1.55f, .55f, 1.1f)), WOOD); }
    v3 b = q - V(5.6f, 1.2f, 0); for (float s : {-1.f, 1.f}) { put(h, cone(b, V(s * 1.15f, 0, 0), V(s * .16f, 4.2f, 0), .12f, .10f), WOOD); } put(h, cone(b, V(-.75f, 1.6f, 0), V(.75f, 1.6f, 0), .09f, .09f), WOOD); put(h, len2(len2(b.x, b.y - 4.4f) - .42f, b.z) - .09f, WOOD); }
  return h; }
static v3 volume(v3 p, float &k) { k = 0; v3 c = {0, 0, 0}; const float S[][6] = {{-5.6f, 24.f, .35f, 1.1f, 6.5f, 1}, {-3.3f, 27.f, .35f, 1.0f, 5.5f, 2}, {4.3f, 17.5f, .3f, .8f, 4.0f, 3}, {.9f, 13.4f, .10f, .35f, 1.6f, 4}, {-9.f, 40.f, .6f, 1.9f, 9.f, 5}, {9.f, 44.f, .7f, 2.2f, 10.f, 6}};
  for (auto &s : S) { float t = steamAt(p, V(s[0], -.1f, s[1]), s[2], s[3], s[4], s[4] * .32f, s[5]); if (t > .01f) { float a = t * (.9f / s[3]) * .75f; c = c + mix3(V(.40f, .47f, .55f), V(1.02f, .46f, .14f), ss(.30f * s[4], .0f, p.y)) * a; k += a; } }
  float mist = .0045f * ss(18, 50, p.z) * ss(5.f, .5f, p.y) * (1 + .6f * ns(p * V(.12f, .4f, .1f))); c = c + mix3(V(.36f, .44f, .52f), V(.62f, .40f, .27f), ss(4, 22, p.x) * .7f) * mist; k += mist; return k > 0 ? c * (1 / k) : c; }
static const Lamp LAMPS[] = {
  {{33.f, 3.f, 86.f}, {1.f, .48f, .16f}, 5.5f, 120, 0},      // the fissure itself, under its cloud
  {{24.f, 10.f, 56.f}, {1.f, .50f, .20f}, 1.1f, 150, 0},      // the fissure's fire, over the ridge, under its own cloud
  {{.75f, .5f, 12.0f}, {1.f, .45f, .14f}, .55f, 3.2f, 0},       // the hot side of the stone
  {{-9.f, 7.f, -2.f}, {.60f, .70f, .80f}, .7f, 60, 0},         // the grey of the day behind us
};
#define NLAMP 4
// what lies in the ice under the swept window: a plated body, bent, the fire between its plates. t metres along the look
static void window(Sf &s, float w) { v3 I = -s.v, n = V(0, 1, 0); float c = -dot(n, I), e = 1 / 1.31f, k = 1 - e * e * (1 - c * c); v3 d = nrm(I * e + n * (e * c - sqrtf(k))); float t = 0, best = 9, hu_ = 0; bool hit = false; float u = 0, y = 0;
  for (int i = 0; i < 26 && t < 2.2f; i++) { v3 p = s.p + d * t; u = p.x; float cz = 9.95f + .28f * sinf(p.x * 1.5f + .4f), r = .24f * (1 - .55f * sq(fmaxf(p.x - 2.4f, 0) / 1.9f)) * (1 - .35f * sq(fmaxf(2.4f - p.x, 0) / 1.9f)); float q = len2((p.y + .34f), p.z - cz) - r - .018f * fabsf(sinf(p.x * 10.5f)); q = fmaxf(q, fmaxf(.75f - p.x, p.x - 4.45f)); best = fminf(best, q); if (q < .006f) { hit = true; y = (p.y + .34f) / r; break; } t += fmaxf(q * .7f, .02f); }
  v3 ice = seeIce(s, .8f, .95f, 4); float sh = ss(.22f, .0f, best); if (hit) { float seg = fr(u * 10.5f / 3.1416f), gap = fminf(seg, 1 - seg); float dim = expf(-t * .9f); v3 body = V(.045f, .06f, .075f) * (1.2f + 1.4f * sat(y)); float hot = ss(.12f, .02f, gap) * ss(4.3f, 2.2f, u + 0) + .0f; s.gv = (body + V(1.1f, .40f, .08f) * hot) * dim + ice * .22f; if (gap < .10f) s.ln = .35f; } else s.gv = ice * (1 - .55f * sh) * .75f + V(.55f, .20f, .04f) * (.30f * sh * ss(3.6f, 1.6f, s.p.x));
  if (!hit && best < .012f) s.ln = .6f; s.al = V(.10f, .17f, .21f); s.wet = 1; s.gl = 90; (void)w; (void)hu_; }
static void surf(Sf &s) { int id0 = s.id; bool fore = s.id >= 2000; s.id %= 1000; v3 p = s.p;
  if (s.id == SNOW) { snowSurf(s, p.z > 11 ? .55f * ss(8, 30, p.z) * ss(-4, 6, p.x) : 0); if (!fore && p.z < 60 && p.y < .5f) { float h, e = plateEdge(p.x, p.z, h), g = groundY(p.x, p.z, p.y); (void)g; float d = drift(p.x, p.z, p.y, WIND, .42f, 11) * (.35f + .65f * ss(-.25f, .5f, ns(V(p.x * .21f + 3, 1, p.z * .16f)))) + .05f * ns(p * 1.9f) + .03f * ns(p * 7.f), bare = ss(.085f, .06f, d) * ss(3.4f, 2.6f, fabsf(p.x - .8f) - .15f * p.z); float w = winD(p.x, p.z);
      if (w < 1.f) { window(s, w); s.ln = fmaxf(s.ln, .5f * ss(.05f, .01f, 1 - w)); } else if (trench(p.x, p.z) < .03f && p.y < -.03f) { iceSurf(s, p, UP, .3f, .5f, .5f, .3f, 3); s.ln = fmaxf(s.ln, .3f * ss(.04f, .01f, fabsf(fr(p.x * 5 + .3f * ns(p * 4)) - .5f) * .2f)); } else if (bare > .5f) { iceSurf(s, p, nrm(V(.42f, .3f, 1)), .62f, .8f, .55f, .0f, 3); s.al = s.al * 1.1f; float on, r = rift(V(p.x, p.z * .4f, 3), 1.6f, 5, on); on *= s.px < .02f; s.ln = fmaxf(s.ln, .7f * on * ss(.016f, .004f, r)); }
      if (s.px < .06f) s.ln = fmaxf(s.ln, .75f * ss(.03f, .008f, e) * ss(26, 15, p.z) * (w > 1)); } }
  else if (s.id == SERAC) { iceSurf(s, p, UP, .45f, 1.f, .45f, .8f, 4); if (s.n.y > .72f + .08f * ns(p * 4)) snowSurf(s); }
  else if (s.id == BLOCK) { iceSurf(s, p, UP, .3f, .5f, .45f, .5f, 7); }
  else if (s.id == FORE_ICE) { iceSurf(s, p, UP, .52f, .7f, .5f, .9f, 6); Year y = years(p, UP, .52f, 6); float gr = ss(.10f, .02f, y.line + .03f * ns(p * 7.f)) * (y.h > .4f); s.al = mix3(s.al, V(.12f, .125f, .135f), .85f * gr); s.gv = s.gv * (1 - .85f * gr); if (gr > .3f && ns(p * 38.f) > .3f) s.al = V(.24f, .24f, .24f); }
  else if (s.id == MOUNT || s.id == CRAG) { bool M = s.id == MOUNT; float f = M ? 1 : 2.2f; float st = s.n.y + .22f * ns(p * (.11f * f)) + .12f * ns(p * (.4f * f)) ; bool snow = st > (M ? .60f : .74f); s.al = snow ? V(.66f, .74f, .81f) * (1 + .06f * ns(p * .2f)) : mix3(V(.17f, .20f, .24f), V(.27f, .30f, .34f), .5f + .5f * ns(p * V(.05f, .5f, .05f) * f)); if (!M) s.al = s.al * .8f; float g = fabsf(ns(V(p.x * .12f * f, p.y * .03f, p.z * .12f * f))); if (!snow) s.ln = .4f * ss(.10f, .02f, g); if (!M) { float r = len2(p.x - 34, 0); s.gv = V(.9f, .32f, .06f) * (.55f * ss(20, 2, r) * ss(3.f, 7.5f, p.y)); } }
  else if (s.id == PLUME) { float hgt = ss(4, 34, p.y), a = plume(p), rel = ss(2.8f, -.6f, a), cr = ss(.6f, -1.6f, a); s.al = mix3(V(.26f, .225f, .22f), V(.17f, .165f, .185f), hgt) * (.8f + .35f * rel) ; float r = len(p - V(35, 2, 96)); v3 q = under(plume, p, a, .3f); float v = ns(q * .12f) + .5f * ns(q * .31f); float hot = expf(-r / 9.f) * 1.7f + .16f * expf(-r / 26.f) * ss(.1f, .8f, v + .3f); { float vl = ss(2.6f, -1.8f, a + .5f * ns(p * .25f)), un = sat(-s.n.y); s.gv = mix3(V(.62f, .17f, .035f), V(1.40f, .60f, .15f), vl) * (hot * (.30f + .85f * vl + .45f * un)); s.al = s.al * (1 - .8f * sat(hot * 1.4f)); } v3 e0 = V(plume(p + V(.3f, 0, 0)) - a, plume(p + V(0, .3f, 0)) - a, plume(p + V(0, 0, .3f)) - a); float f = fabsf(dot(nrm(e0), s.v)), th = .85f * ss(.50f, .06f, f + .20f * ns(p * .16f) + .14f * ns(p * .5f)) * ss(12.f, 26.f, p.y); v3 sk = V(.33f, .37f, .43f); s.al = s.al * (1 - th); s.gv = s.gv * (1 - th) + sk * th; s.sky = 1; (void)cr; }
  else if (s.id == DECK) { float n = ns(p * V(.02f, .02f, .008f)); s.al = mix3(V(.27f, .31f, .37f), V(.40f, .45f, .52f), .5f + .5f * n); s.gv = V(.05f, .065f, .085f) + V(.30f, .11f, .03f) * (expf(-sq((p.x - 60) / 70) - sq((p.z - 130) / 90)) * sat(-s.n.y)); float ov = ss(.02f, .42f, ns(V(p.x * .017f, 2, p.z * .010f)) + .45f * ns(V(p.x * .05f, 4, p.z * .024f)) + .2f * ns(V(p.x * .15f, 6, p.z * .06f)) - .25f * ss(-10, 60, p.x)); s.al = s.al * (1 - ov); s.gv = s.gv * (1 - ov) + mix3(V(.42f, .49f, .57f), V(.55f, .47f, .42f), ss(-20, 70, p.x)) * ov; s.sky = 1; }
  else if (s.id == SKY) { float y = p.y / fmaxf(fabsf(p.z), 1) * 652, g = expf(-sq((p.x / fmaxf(p.z, 1) * 652 - 250) / 220)); s.al = mix3(mix3(V(.50f, .55f, .60f), V(.72f, .50f, .36f), g * .8f), V(.27f, .33f, .41f), ss(10, 190, y + 18 * ns(V(p.x * .02f, p.y * .05f, 0)))); s.em = V(.01f, .01f, .01f); s.sky = 1; }
  else if (s.id == RUNE) { v3 q = rotY(p - RS, .22f); float sp = q.x - .06f - .07f * ns(V(0, q.y * 2.2f, 1)) - .03f * ns(V(0, q.y * 7, 1)); if (sp < 0) { s.al = V(.47f, .50f, .54f) * (1 + .18f * ns(p * 4) + .10f * ns(p * 15)); float fz = ss(.05f, .35f, ns(p * V(3, 1.6f, 3)) + .5f * ns(p * 9) + .35f * s.n.y + .3f * ss(1.6f, 2.6f, p.y)); s.al = mix3(s.al, V(.84f, .89f, .93f), fz); } else { s.al = V(.105f, .098f, .10f) * (1 + .4f * ns(p * 5)); s.wet = .6f; s.gl = 30; Crust c = crustPlates(p, .17f, 6); s.ln = .3f * ss(.012f, .003f, c.seam); }
    ember(s, fabsf(sp), .022f * (.8f + .5f * ns(p * 3)), ss(2.5f, .3f, p.y) * .95f);
    if (s.n.z < -.3f) { for (int side = 0; side < 2; side++) { float x = q.x - (side ? .27f : -.24f), v = (q.y - .55f) / .235f; int i = (int)floorf(v); if (i < 0 || i > 6) continue; float y = (v - i - .5f) * .235f; int c = (int)(h1(i, side, 9) * 5); float st = fabsf(x + .05f) + fmaxf(fabsf(y) - .085f, 0) * 3; auto seg = [&](v2 a, v2 b) { float dx = b.x - a.x, dy = b.y - a.y, t = sat(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)); return len2(x - a.x - dx * t, y - a.y - dy * t); };
        if (c == 0) st = fminf(st, fminf(seg({-.05f, .08f}, {.05f, .03f}), seg({-.05f, .02f}, {.05f, -.03f}))); else if (c == 1) st = fminf(seg({-.05f, .085f}, {-.05f, -.085f}), fminf(seg({-.05f, .085f}, {.05f, .02f}), seg({.05f, .02f}, {.05f, -.085f}))); else if (c == 2) st = fminf(st, fminf(seg({-.05f, 0.f}, {.05f, .08f}), seg({-.05f, 0.f}, {.05f, -.08f}))); else if (c == 3) st = fminf(seg({-.02f, .085f}, {-.02f, -.085f}), seg({-.02f, .085f}, {.05f, .025f}));   // no arms raised on both sides: that rune is a hate sign today else st = fminf(st, seg({-.05f, .04f}, {.05f, -.02f}));
        if (side) { ember(s, st, .013f, .85f * ss(2.4f, .7f, q.y)); if (q.y > 2.2f) s.ln = fmaxf(s.ln, .8f * ss(.012f, .005f, st)); } else s.ln = fmaxf(s.ln, .85f * ss(.013f, .005f, st)); } } }
  else if (s.id == WOOD) { s.al = hex(0x5d4632) * (.8f + .4f * grain(p.x, p.y + p.z, 2)); if (s.n.y > .6f && ns(p * 6) > -.2f) s.al = V(.82f, .88f, .92f); }
  else if (s.id == IRON) { s.al = hex(0x34373b) * (1 + .3f * ns(p * 14)); s.wet = .6f; if (s.n.y > .5f && ns(p * 11) > 0) s.al = V(.8f, .86f, .9f); }
  else if (s.id == TURF) { s.al = hex(0x3c3d2c); if (s.n.y > .4f && ns(p * 1.3f) > -.35f) s.al = V(.74f, .80f, .85f); }
  else if (s.id == ROPE) s.al = hex(0x8d7a5a);
  s.id = id0; }
#include "main.h"
