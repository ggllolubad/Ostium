// World XII, the White Silence: THE OPEN TUNDRA. Second drawing, 2026-12-23, from its description (bg_silence_tundra.js, first edition, in git).
// The edge of the herders' winter camp, on the herd's trail: the widest and flattest place in the world. Two outlying shelters have slumped and torn, a
// piece of one is simply gone. The Grandmother's finished masks hang between two poles; a loaded sledge was left where it stopped; a cairn marks the
// trail; a reindeer has knelt in the snow and frozen so. The herd stands far off on a rise and does not move. The tracks stop in the open.
// NOTHING CASTS A SHADOW HERE, on purpose (the void has taken them).
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
#include "tundra.h"
#define SKY_ID 5
enum { SNOW = 1, WATER, TENT, POLE, SKY, DARK, MASK, STONE_, DEER, CORD, SLED, LOAD, FAR_, FHIDE, FPOLE, BONE };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.2f
#define FARZ 260.f
#define SUN_DIR V(.66f, .36f, .52f)      // the corona itself: everything is lit from its side and dark on ours, though nothing throws a shadow
#define SUN_TOP -9.f
#define SUN_SOFT 9.f
#define STEP .66f
#define GBOX -14.f, 14.f, -.8f, 5.6f, 2.4f, 26.f
#ifndef GCELL
#define GCELL .07f
#endif
static const v2 WIND = {.93f, .37f};
static const v3 T1 = {-8.1f, 0, 18.2f}, T2 = {-11.4f, 0, 20.6f};
static void setup() {}
static float groundY(float x, float z, float y) { float g = drift(x, z, y, WIND, .46f, 44) * ss(21, 8, z) * (.6f + .4f * ss(-.3f, .4f, ns(V(x * .14f, 7, z * .12f)))) + .28f * ns(V(x * .10f, 1, z * .10f)) + 1.3f * ss(24, 70, z) * ns(V(x * .035f, 4, z * .025f)); for (auto &t : {T1, T2}) { float d = len2(x - t.x, z - t.z); if (d < 5) g = fmaxf(g, .75f * sq(ss(4.0f, 1.8f, d)) * (.6f + .6f * ns(V(x * .8f, 3, z * .8f)) + .2f * ss(0, 2, x - t.x))); } g = fmaxf(g, banked(x, z, V(2.6f, 0, 13.0f), 1.6f, .14f)); g = fmaxf(g, banked(x, z, V(9.7f, 0, 17.4f), 1.6f, .34f)); g = fmaxf(g, banked(x, z, V(5.4f, 0, 21.8f), 1.4f, .28f));
  { float hx = x + 7.8f + .5f * z * .55f - 5.f + .8f * sinf(z * .35f), k = ss(1.5f, .5f, fabsf(hx)) * ss(12.6f, 12.f, z) * ss(4.5f, 5.5f, z); if (k > 0) { Vo o = voro(V(x * 3.1f, 2, z * 2.2f)); g -= .05f * k * (o.r < .75f ? ss(.30f, .2f, o.a) : 0) + .03f * k; } } return g; }
// slumped: the poles have leaned and the hide with them
static v3 slump(v3 q, float k) { q.x -= k * q.y * q.y * .16f; q.y *= 1 + .16f * k; q.z -= .10f * k * q.y; return q; }
static float hole1(v3 q) { float a = atan2f(q.x, -q.z); return tear((a + .42f) * 2.2f, q.y - 1.65f, .72f, .60f, 4.6f); }
static float cairn(v3 p) { float d = 9; const float S[][5] = {{0, .16f, .62f, .20f, .46f}, {.06f, .48f, .52f, .17f, .40f}, {-.05f, .78f, .46f, .16f, .34f}, {.04f, 1.06f, .37f, .14f, .30f}, {-.02f, 1.31f, .30f, .13f, .24f}, {.05f, 1.53f, .21f, .11f, .19f}, {.01f, 1.73f, .15f, .12f, .13f}}; int i = 0; for (auto &s : S) { v3 q = rotY(rotZ(p - V(s[0], s[1], 0), .10f * sinf(i * 2.f)), i * .9f); d = fminf(d, iceLump(q, V(s[2], s[3], s[4]), 7.f + i * 1.3f)); i++; } return d; }
static H map(v3 p) { H h = {999, 0}; int pt;
  if (VIS & 4) { if (p.z < 5.6f) { // a hide pennon on its pole at the right with the tally of beads; wind-cut drift at the left
      float g = p.y + .36f - drift(p.x + 4, p.z, p.y + .3f, {.9f, .4f}, .55f, 31) * ss(-.4f, -3.0f, p.x) - .62f * ss(-2.1f, -4.2f, p.x) - .10f * ss(2.2f, 3.6f, p.x) * (1 + ns(p * 2)); put(h, g * .6f + (p.z > 4.8f ? p.z - 4.8f : 0), 2000 + SNOW);
      put(h, cone(p, V(3.62f, -.6f, 4.2f), V(3.36f, 2.9f, 4.2f), .042f, .028f) + .006f * ns(p * V(20, 4, 20)), 2000 + FPOLE); put(h, cone(p, V(3.30f, 2.42f, 4.18f), V(3.86f, 2.38f, 4.16f), .018f, .016f), 2000 + FPOLE); v3 q = p - V(3.62f, 2.36f, 4.15f); float f; put(h, hanging(q, .21f, 1.15f, .035f, .30f, 3, f), 2000 + FHIDE); for (int i = 0; i < 8; i++) put(h, ell(p - V(3.31f + .004f * i, 2.30f - .105f * i, 4.12f), V(.020f, .034f, .014f)), 2000 + BONE); put(h, cone(p, V(3.31f, 2.40f, 4.13f), V(3.34f, 1.50f, 4.13f), .004f, .004f), 2000 + CORD); } else put(h, p.z - 5.1f, 2000 + SNOW); if (VIS == 4) return h; }
  if (VIS & 1) {
    put(h, fmaxf(p.y > 1.8f ? p.y - 1.4f : (p.y - groundY(p.x, p.z, p.y)) * .74f, p.z - 76), SNOW);
    if (p.z > 56) { float hy = 1.8f + 4.6f * (1 - fabsf(ns(V(p.x * .014f + 2, 3, p.z * .007f)))) * ss(66, 140, p.z) + .7f * ns(V(p.x * .07f, 5, p.z * .03f)); put(h, (p.y - hy + 2.f * ss(86, 62, p.z)) * .6f, FAR_); } else put(h, 60 - p.z, FAR_);
    // the herd, stopped on the rise
    if (p.z > 60 && p.z < 92 && p.x < 6 && p.x > -92) { float S = 3.4f, i = clampf(roundf(p.x / S), -26, 1), k = h1((int)i, 5); v3 c = V(i * S + 1.6f * (k - .5f), 0, 76 + 7 * h1((int)i, 6)); float hy = 1.8f + 4.6f * (1 - fabsf(ns(V(c.x * .014f + 2, 3, c.z * .007f)))) * ss(66, 140, c.z) + .7f * ns(V(c.x * .07f, 5, c.z * .03f)) - 2.f * ss(86, 62, c.z); v3 q = p - V(c.x, fmaxf(hy, groundY(c.x, fminf(c.z, 75), 0)) - .05f, c.z); if (h1((int)i, 9) > .62f) q.x = -q.x; q = rotY(q, .9f * (h1((int)i, 10) - .5f)); if (k > .3f) put(h, deer(q * (1 / 1.5f), k * 7, 0) * 1.5f, DEER); else put(h, 1.2f, DEER); } else put(h, fmaxf(fmaxf(60 - p.z, p.z - 92), fmaxf(p.x - 6, -92 - p.x)) + .5f, DEER);
    { v3 q = slump(rotY(p - T1, -.35f), .9f); float l = len2(p.x - T1.x, p.z - T1.z); if (l < 5) { float d = tent(q, 2.75f, 3.9f, 5, pt) * .75f; float ho = hole1(q); if (ho < 0 && pt == 0) { } put(h, d, pt == 1 ? POLE : pt == 2 ? DARK : TENT); } else put(h, l - 4.3f, TENT); q = slump(rotY(p - T2, .5f), 1.5f); l = len2(p.x - T2.x, p.z - T2.z); if (l < 4.6f) { float td = tent(q, 2.1f, 2.8f, 6, pt) * .7f; put(h, td, pt == 1 ? POLE : pt == 2 ? DARK : TENT); } else put(h, l - 4.f, TENT); }
    // the cord of masks
    if (p.z > 12.6f && p.z < 15.2f) { v3 a = V(-3.35f, 2.72f, 14.f), b = V(.68f, 2.70f, 14.1f); put(h, cone(p, V(-3.42f, -.2f, 14.f), V(-3.34f, 2.95f, 14.f), .05f, .034f), POLE); put(h, cone(p, V(.72f, -.2f, 14.1f), V(.66f, 2.95f, 14.1f), .05f, .034f), POLE); put(h, rope(p, a, b, .013f, .34f), CORD); float n = 7, u = (p.x - a.x) / (b.x - a.x) * n - .5f, i = clampf(roundf(u), 0, n - 1), k = (i + .5f) / n; v3 c = V(mixf(a.x, b.x, k), mixf(a.y, b.y, k) - .34f * 4 * k * (1 - k) - .04f, 14.0f); v3 q = rotZ(rotY(p - c, .6f * (h1((int)i, 23) - .5f)), .25f * (h1((int)i, 24) - .5f)) * (1 / 1.2f); float md = hideMask(q, i * 1.91f + .8f, pt) * 1.2f; put(h, md, pt ? DARK : MASK); } else put(h, fabsf(p.z - 13.9f) - 1.1f, MASK);
    { v3 q = rotY(p - V(2.35f, .06f, 13.2f), -.10f); if (len(q) < 2.2f) { put(h, boneSledge(q, pt), SLED); float l = smax(box(q - V(.15f, .58f, 0), V(.82f, .24f, .34f), .13f) - .05f * ns(p * 2.6f), -9, .1f); float rp = fabsf(fr((q.x + .05f) / .44f) - .5f) * .44f; l += .025f * ss(.03f, .0f, fabsf(rp - .22f)); put(h, l * .85f, LOAD); put(h, len2(len2(q.x - .1f, q.y - .80f) - .20f, q.z) - .014f, POLE); } else put(h, len(q) - 1.6f, SLED); }
    { v3 q = p - V(5.4f, .10f, 21.8f); if (len2(q.x, q.z) < 1.5f && q.y < 2.4f) { put(h, cairn(q * (1 / 1.12f)) * 1.12f, STONE_); put(h, smax(ell(q - V(.55f, .55f, -.35f), V(.20f, .16f, .16f)), -9, .1f), LOAD); } else put(h, fmaxf(len2(q.x, q.z) - 1.1f, q.y - 2.1f), STONE_); }
    { v3 q = rotY(p - V(9.7f, .02f, 17.4f), .25f); put(h, deer(q * (1 / 1.25f), 2, 1) * 1.25f, DEER); }
    { v3 q = rotY(p - V(-5.6f, .06f, 12.4f), .08f); put(h, cone(q, V(-1.0f, 0, 0), V(.62f, .04f, 0), .021f, .023f), POLE); put(h, fmaxf(fabsf(q.x - .80f) * .5f + fabsf(q.y - .045f) - .10f, fabsf(q.z) - .010f) * .7f, BONE); } }
  return h; }
static const Lamp LAMPS[] = {
  {{34.f, 24.f, 66.f}, {.98f, 1.f, 1.f}, 1.7f, 180, 0},        // the corona
  {{-2.f, 5.f, -3.f}, {.70f, .75f, .84f}, 1.25f, 60, 0},
};
#define NLAMP 2
static v3 sky(float x, float y) { float n = ns(V(x * .0026f, y * .012f, 6)) + .5f * ns(V(x * .007f, y * .03f, 7)) + .25f * ns(V(x * .02f, y * .07f, 8)); float q = (n * .5f + .5f) * 5; n = (floorf(q) + ss(.35f, .65f, q - floorf(q))) / 5; v3 c = mix3(V(.42f, .44f, .475f), V(.62f, .64f, .67f), n); c = mix3(c, V(.79f, .81f, .83f), .8f * ss(85, 0, y)); return coldStar(c, x, y, 350, 214, 55, .85f); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0);
  if (id0 == SKY_ID) { float z = fmaxf(-s.v.z, .05f); s.al = sky(-s.v.x / z * 652, -s.v.y / z * 652); s.sky = 1; }
  else if (s.id == SNOW || s.id == FAR_) { snowSurf(s); s.al = V(1, 1, 1) * (dot(s.al, V(.33f, .33f, .33f))) * (s.id == FAR_ ? .95f : 1.02f); s.gv = s.gv * .4f; float w = fr(dot(p, V(.93f, 0, .37f)) * 1.6f + 1.3f * ns(p * V(.6f, 0, 1.6f))); if (s.px < .02f) s.ln = fmaxf(s.ln, .22f * ss(.05f, .015f, fminf(w, 1 - w)) * ss(.0f, .4f, ns(p * V(.8f, 0, 1.4f)))); if (s.id == FAR_ && s.n.y < .85f && ns(p * .25f) > .15f) s.al = V(.45f, .46f, .49f); }
  else if (s.id == DARK) { taken(s, -1); s.wet = 0; }   // only dark, not the void
  else if (s.id == TENT) { bool one = len2(p.x - T1.x, p.z - T1.z) < 3.4f; v3 q = one ? slump(rotY(p - T1, -.35f), .9f) : slump(rotY(p - T2, .5f), 1.5f); float R = one ? 2.75f : 2.1f, H = one ? 3.9f : 2.8f, a = atan2f(q.x, -q.z); hideSurf(s, a * R * (1 - .8f * q.y / H) + (one ? 3 : 9), q.y * 1.15f, one ? 5 : 6, .34f + .5f * ss(1.1f, .2f, q.y)); if (one) taken(s, hole1(q)); }
  else if (s.id == MASK) { s.al = mix3(V(.50f, .47f, .41f), V(.72f, .69f, .62f), h1((int)floorf(p.x / .57f), 3)) * (1 + .15f * fbm(p * 7.f, 2)); }
  else if (s.id == STONE_) { s.al = V(.29f, .295f, .31f) * (1 + .3f * fbm(p * 4.f, 3)); rimed(s, .5f, no); }
  else if (s.id == DEER) { s.al = mix3(V(.34f, .32f, .29f), V(.52f, .50f, .46f), .5f + .5f * ns(p * V(6, 2, 6))); if (p.z < 40) { float f = fr(p.x * 9 + 2.f * ns(p * 5.f) + p.y * 3); s.ln = .4f * ss(.14f, .04f, fminf(f, 1 - f)) * ss(-.1f, .3f, ns(p * 3.f)); } rimed(s, .55f, no); }
  else if (s.id == POLE || s.id == FPOLE || s.id == SLED) { oldWood(s, s.id == SLED ? p.x : p.y, p.x * .8f + p.z, 5, V(.23f, .21f, .19f), V(.43f, .40f, .36f), .35f); rimed(s, .34f, no); }
  else if (s.id == LOAD) hideSurf(s, p.x * 1.4f, p.y * 1.4f + p.z, 6, .5f);
  else if (s.id == FHIDE) hideSurf(s, p.x * .8f + 2, p.y * .8f, 8, .25f);
  else if (s.id == CORD) { s.al = V(.42f, .38f, .32f); rimed(s, .3f, no); } else if (s.id == BONE) ivorySurf(s, p.x);
  s.id = id0; }
#include "main.h"
