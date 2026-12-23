// World XII, the White Silence: THE SILENT CAMP. Second drawing, 2026-12-23, from its description (bg_silence_camp.js, first edition, in git).
// The herders' winter camp on the tundra under the black star that took the warmth and the sound. Hide tents on crossed poles, no smoke from any; pieces
// of them are gone, cut clean. Where the fire burned there is a hole in the world, still ringed by its hearth stones, the pot frozen to its tripod over
// nothing. The Hearth Grandmother's masks hang on a cord. A carved post has lost its face. The snow is packed by wind into long lipped drifts.
// NOTHING CASTS A SHADOW HERE (the void has taken them): the light has no shadows on purpose; things are grounded by drifts and closeness only.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
#include "tundra.h"
#define SKY_ID 5
enum { SNOW = 1, WATER, TENT, POLE, SKY, DARK, MASK, STONE_, POT, CORD, POST, FISH, SLED, LOAD, FAR_, FHIDE, FPOLE, BONE };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.2f
#define FARZ 230.f
#define SUN_DIR V(.66f, .36f, .52f)      // the corona itself: everything is lit from its side and dark on ours, though nothing throws a shadow
#define SUN_TOP -9.f
#define SUN_SOFT 9.f
#define STEP .66f
#define GBOX -14.f, 15.f, -.8f, 6.2f, 2.4f, 27.f
#ifndef GCELL
#define GCELL .07f
#endif
static const v2 WIND = {.90f, .44f};
struct Tn { v3 p; float R, H, turn, s; }; static const Tn TN[] = {{{-6.9f, 0, 17.f}, 2.75f, 4.0f, -.45f, 1}, {{-11.2f, 0, 22.5f}, 2.3f, 3.3f, .3f, 2}, {{5.7f, 0, 21.f}, 2.35f, 3.5f, .35f, 3}, {{12.0f, 0, 15.6f}, 2.85f, 4.1f, .75f, 4}};
static const v3 HE = {.45f, 0, 10.6f};
static void setup() {}
static float groundY(float x, float z, float y) { float g = drift(x, z, y, WIND, .40f, 21) * ss(19, 8, z) * (.55f + .45f * ss(1.5f, 4.5f, len2(x - HE.x, (z - HE.z) * 1.3f))) + .22f * ns(V(x * .12f, 1, z * .12f)) + .9f * ss(24, 60, z) * ns(V(x * .05f, 4, z * .035f)); for (auto &t : TN) { float d = len2(x - t.p.x, z - t.p.z); if (d < t.R + 1.8f) g = fmaxf(g, .55f * sq(ss(t.R + 1.3f, t.R - .5f, d)) * (.7f + .5f * ns(V(x, 3, z)))); } g = fmaxf(g, banked(x, z, V(-7.2f, 0, 11.7f), 1.7f, .16f)); if (z < 13) { float tx = x + 1.2f + .35f * sinf(z * .8f), st = z / .66f; int i = (int)floorf(st); if (z > 5.2f && z < 9.6f) { float fx = tx - ((i & 1) ? .13f : -.13f), fz = (st - i - .5f) * .66f; g -= .055f * ss(1.05f, .75f, len2(fx / .08f, fz / .17f)); } } return g; }
static float hearthHole(float x, float z) { return tear(x - HE.x, z - HE.z, 1.15f, .78f, 3); }
static float tentHole(v3 q, const Tn &t) { float a = atan2f(q.x, -q.z), u = (a + (t.s < 1.5f ? -.62f : t.s < 3.5f ? .55f : .30f)) * t.R * .75f, v = q.y - t.H * (t.s < 1.5f ? .42f : .46f); return t.s == 2 ? 9 : tear(u, v, .46f, .58f, t.s * 2.3f); }
static H map(v3 p) { H h = {999, 0}; int pt;
  if (VIS & 4) { if (p.z < 5.6f) { // a hide stretched on its frame at the right, iced; a drift at the left
      float g = p.y + .34f - drift(p.x + 4, p.z, p.y + .3f, {.9f, .4f}, .5f, 31) * ss(-.6f, -3.2f, p.x) - .55f * ss(-2.2f, -4.2f, p.x) - .14f * ss(2.2f, 3.6f, p.x) * (1 + ns(p * 2)); put(h, g * .6f + (p.z > 4.8f ? p.z - 4.8f : 0), 2000 + SNOW);
      for (float x : {3.30f, 4.80f}) put(h, cone(p, V(x, -.5f, 4.2f), V(x + .04f, 2.45f, 4.1f), .040f, .030f) + .006f * ns(p * V(20, 4, 20)), 2000 + FPOLE); for (float y : {.45f, 2.22f}) put(h, cone(p, V(3.15f, y, 4.14f), V(4.95f, y + .05f, 4.12f), .030f, .028f), 2000 + FPOLE); v3 q = p - V(4.05f, 1.35f, 4.15f); float a = atan2f(q.y, q.x), rr = .62f + .13f * cosf(4 * a) + .05f * ns(V(cosf(a) * 4, sinf(a) * 4, 1)); float r = len2(q.x, q.y * .86f); put(h, fmaxf(fabsf(q.z - .05f * cosf(q.x * 4)) - .010f, r - rr) * .7f, 2000 + FHIDE); int i = (int)roundf(a / .5236f); float b = i * .5236f; v3 e = V(cosf(b) * .78f, sinf(b) * .92f, 0); if (r > rr - .05f) put(h, cone(q, V(cosf(b) * (rr - .04f), sinf(b) * (rr - .04f) / .86f, 0), V(clampf(e.x * 1.4f, -.74f, .74f), clampf(e.y * 1.4f, -.88f, .88f), 0), .007f, .007f), 2000 + CORD); if (p.y > 1.6f) put(h, icicles(p, V(3.25f, 2.22f, 4.10f), V(4.85f, 2.25f, 4.10f), .09f, .26f, 4), 2000 + BONE); } else put(h, p.z - 5.1f, 2000 + SNOW); if (VIS == 4) return h; }
  if (VIS & 1) {
    { float g = p.y > 1.6f ? p.y - 1.2f : (p.y - groundY(p.x, p.z, p.y)) * .74f; float ho = p.z < 13 ? hearthHole(p.x, p.z) : 9; g = fmaxf(g, -fmaxf(ho, -1.6f - p.y)); put(h, fmaxf(g, p.z - 70), SNOW); if (ho < .3f) put(h, fmaxf(p.y + 1.1f, ho - .3f), DARK); }
    if (p.z > 50) { float hy = 1.5f + 5.f * (1 - fabsf(ns(V(p.x * .02f, 3, p.z * .008f)))) * ss(60, 130, p.z) + .8f * ns(V(p.x * .09f, 5, p.z * .03f)); put(h, (p.y - hy + 2.f * ss(80, 58, p.z)) * .6f, FAR_); } else put(h, 54 - p.z, FAR_);
    for (auto &t : TN) { v3 q = rotY(p - t.p, t.turn); if (len2(q.x, q.z) > t.R + 1.4f) { put(h, len2(q.x, q.z) - t.R - .9f, TENT); continue; } float d = tent(q, t.R, t.H, t.s, pt); put(h, d, pt == 1 ? POLE : pt == 2 ? DARK : TENT); for (int i = 0; i < 9; i++) { float a = .5f + i * .62f; if (h1(i, (int)t.s, 9) < .3f) continue; v3 c = V(sinf(a) * (t.R + .12f), .06f, cosf(a) * (t.R + .12f)); if (len(q - c) < .8f) put(h, (ell(rotY(q - c, a), V(.24f, .13f, .17f)) + .03f * ns(p * 5)) * .8f, STONE_); } }
    // the cord of masks
    if (p.z > 14 && p.z < 16.2f) { v3 a = V(-4.75f, 3.15f, 15.1f), b = V(1.3f, 3.05f, 15.2f); put(h, cone(p, V(-4.8f, -.2f, 15.1f), V(-4.72f, 3.55f, 15.1f), .055f, .035f), POLE); put(h, cone(p, V(1.35f, -.2f, 15.2f), V(1.28f, 3.4f, 15.2f), .055f, .035f), POLE); put(h, rope(p, a, b, .014f, .42f), CORD); float u = (p.x - a.x) / (b.x - a.x) * 8 - .5f, i = clampf(roundf(u), 0, 7), k = (i + .5f) / 8; v3 c = V(mixf(a.x, b.x, k), mixf(a.y, b.y, k) - .42f * 4 * k * (1 - k) - .05f, 15.13f); v3 q = rotZ(rotY(p - c, .5f * (h1((int)i, 3) - .5f)), .22f * (h1((int)i, 4) - .5f)) * (1 / 1.35f); float md = hideMask(q, i * 1.37f + .4f, pt) * 1.35f; put(h, md, pt ? DARK : MASK); } else put(h, fabsf(p.z - 15.1f) - .8f, MASK);
    // the hearth that is gone: its stones, the tripod, the pot
    { v3 q = p - HE; if (len(q - V(0, .8f, 0)) < 2.4f) { for (int i = 0; i < 13; i++) { float a = i * .483f, r = 1.0f + .12f * h1(i, 5); v3 c = V(cosf(a) * r * 1.32f, .05f, sinf(a) * r * .95f); if (h1(i, 7) < .12f) continue; float d = iceLump(rotY(q - c, a), V(.17f + .06f * h1(i, 8), .12f, .13f), 3.f + i); put(h, d, STONE_); } v3 top = V(.02f, 2.15f, 0); for (int i = 0; i < 3; i++) { float a = i * 2.094f + .6f; put(h, cone(q, V(cosf(a) * 1.18f, .0f, sinf(a) * .95f), top + V(-cosf(a) * .16f, .22f, -sinf(a) * .16f), .036f, .026f), POLE); } put(h, chain(q, top, V(.02f, 1.18f, 0), .045f, .010f, 0), POT); v3 k = q - V(.02f, .92f, 0); float o = smax(ell(k, V(.34f, .30f, .34f)), k.y - .17f, .03f); o = fmaxf(o, -ell(k - V(0, .02f, 0), V(.305f, .27f, .305f))); o = fminf(o, len2(len2(k.x, k.z) - .315f, k.y - .17f) - .022f); put(h, o, POT); put(h, fmaxf(fabsf(len2(k.x, k.y - .15f) - .32f) - .010f, fmaxf(fabsf(k.z) - .010f, .15f - k.y)), POT); } else put(h, len(q - V(0, .8f, 0)) - 2.0f, POLE); }
    // the carved post whose face was taken
    { v3 q = p - V(4.35f, 0, 13.f); if (len2(q.x, q.z) < .9f) { float w = .19f - .02f * q.y * .3f; float d = box(V(q.x + .03f * q.y, q.y - 1.6f, q.z), V(w, 1.9f, w), .06f); float g = fr(q.y / .62f); d += .035f * ss(.08f, .02f, fabsf(g - .5f)) + .018f * ns(V(q.x * 6, q.y * 1.5f, q.z * 6)); d = smin(d, ell(q - V(-.08f, 3.45f, 0), V(.20f, .22f, .20f)), .08f); put(h, d * .85f, POST); } else put(h, fmaxf(len2(q.x, q.z) - .6f, p.y - 4), POST); }
    // the rack of frozen fish
    if (p.x > 7 && p.x < 11.8f && p.z > 15 && p.z < 17.4f && p.y < 3) { for (float x : {7.6f, 11.1f}) put(h, cone(p, V(x, -.2f, 16.2f), V(x + .05f, 2.1f, 16.2f), .05f, .035f), POLE); put(h, cone(p, V(7.4f, 1.95f, 16.2f), V(11.4f, 1.9f, 16.2f), .035f, .030f), POLE); float u = (p.x - 7.85f) / .31f, i = clampf(roundf(u), 0, 10); v3 q = p - V(7.85f + .31f * i, 1.62f - .06f * h1((int)i, 3), 16.2f); q = rotZ(q, .12f * (h1((int)i, 4) - .5f)); float d = ell(q, V(.055f, .23f, .035f)); d = smin(d, fmaxf(fabsf(q.z) - .008f, fmaxf(fabsf(q.x) - .02f - .25f * fmaxf(-.19f - q.y, 0) * 2, fabsf(q.y + .25f) - .05f)), .02f); put(h, d * .8f, FISH); } else put(h, fmaxf(fmaxf(7.f - p.x, p.x - 11.8f), fmaxf(fmaxf(15.f - p.z, p.z - 17.4f), p.y - 3)) + .1f, FISH);
    // the sledge, half drifted, its load lashed down
    { v3 q = rotY(p - V(-6.1f, .10f, 11.9f), .16f); if (len(q) < 2.2f) { put(h, boneSledge(q, pt), SLED); float l = smax(box(q - V(.15f, .56f, 0), V(.80f, .22f, .33f), .12f) - .04f * ns(p * 3.f), -9, .1f); float rp = fabsf(fr((q.x + .1f) / .42f) - .5f) * .42f; l += .022f * ss(.03f, .0f, fabsf(rp - .21f)); put(h, l * .85f, LOAD); } else put(h, len(q) - 1.6f, SLED); }
    { v3 q = rotY(p - V(6.4f, .04f, 9.5f), .5f); put(h, cone(q, V(-.8f, 0, 0), V(.55f, .05f, 0), .020f, .022f), POLE); put(h, fmaxf(box(rotZ(q - V(.68f, .055f, 0), .785f), V(.09f, .09f, .008f)), -9), BONE); } }
  return h; }
static const Lamp LAMPS[] = {
  {{24.f, 21.f, 62.f}, {.98f, 1.f, 1.f}, 1.7f, 160, 0},        // the corona's white light, low over the camp
  {{-2.f, 5.f, -3.f}, {.70f, .75f, .84f}, 1.25f, 60, 0},
};
#define NLAMP 2
static v3 sky(float x, float y) { float n = ns(V(x * .0032f, y * .013f, 1)) + .5f * ns(V(x * .008f, y * .03f, 2)) + .25f * ns(V(x * .02f, y * .07f, 3)); float q = (n * .5f + .5f) * 5; n = (floorf(q) + ss(.35f, .65f, q - floorf(q))) / 5; v3 c = mix3(V(.40f, .42f, .455f), V(.60f, .62f, .65f), n); c = mix3(c, V(.76f, .78f, .80f), .8f * ss(70, 0, y)); return coldStar(c, x, y, 268, 208, 57, .85f); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0);
  if (id0 == SKY_ID) { float z = fmaxf(-s.v.z, .05f); s.al = sky(-s.v.x / z * 652, -s.v.y / z * 652); s.sky = 1; }
  else if (s.id == SNOW) { snowSurf(s); s.al = V(1, 1, 1) * (dot(s.al, V(.33f, .33f, .33f))) * 1.02f; s.gv = s.gv * .4f; float w = fr(dot(p, V(.9f, 0, .44f)) * 1.7f + 1.3f * ns(p * V(.6f, 0, 1.6f))); if (s.px < .02f) s.ln = fmaxf(s.ln, .22f * ss(.05f, .015f, fminf(w, 1 - w)) * ss(.0f, .4f, ns(p * V(.8f, 0, 1.4f)))); if (id0 < 1000 && p.z < 13) { float ho = hearthHole(p.x, p.z); if (ho < .12f && (s.n.y < .7f || ho < 0)) taken(s, -1); else if (ho < .06f) taken(s, .02f); } }
  else if (s.id == DARK) { taken(s, -1); if (len2(p.x - HE.x, p.z - HE.z) > 2.2f) s.wet = 0; }   // the hearth is the void; tent doors and mask slits are only dark
  else if (s.id == TENT) { const Tn *b = TN; float bd = 99; for (auto &t : TN) { float d = len2(p.x - t.p.x, p.z - t.p.z) - t.R; if (d < bd) bd = d, b = &t; } v3 q = rotY(p - b->p, b->turn); float a = atan2f(q.x, -q.z); hideSurf(s, a * b->R * (1 - .8f * q.y / b->H) + b->s * 3, q.y * 1.15f, b->s, .30f + .5f * ss(.9f, .1f, q.y)); taken(s, tentHole(q, *b)); }
  else if (s.id == MASK) { s.al = mix3(V(.50f, .47f, .41f), V(.72f, .69f, .62f), h1((int)floorf(p.x / .75f), 3)) * (1 + .15f * fbm(p * 7.f, 2)); float st = fr(p.y * 26); s.ln = .3f * ss(.15f, .05f, fabsf(st - .5f)) * (fabsf(fr(p.x * 1.3f) - .5f) < .03f); }
  else if (s.id == STONE_) { s.al = V(.27f, .275f, .29f) * (1 + .3f * fbm(p * 4.f, 3)); rimed(s, .5f, no); }
  else if (s.id == POT) { s.al = V(.12f, .12f, .13f) * (1 + .3f * ns(p * 9)); s.wet = .3f; s.gl = 9; rimed(s, .34f, no); }
  else if (s.id == POST) { v3 q = p - V(4.35f, 0, 13.f); oldWood(s, p.y, q.x, 3, V(.27f, .25f, .23f), V(.50f, .47f, .43f)); rimed(s, .30f, no); float g = fr(q.y / .62f); s.ln = fmaxf(s.ln, .7f * ss(.05f, .02f, fabsf(fabsf(g - .5f) - .08f))); if (q.z < .05f) taken(s, tear(q.x + .10f, q.y - 2.95f, .20f, .42f, 5)); }
  else if (s.id == FISH) { s.al = V(.40f, .42f, .45f) * (1 + .3f * ns(p * V(14, 5, 14))); s.wet = .6f; rimed(s, .34f, no); }
  else if (s.id == POLE || s.id == FPOLE || s.id == SLED) { oldWood(s, s.id == SLED ? p.x : p.y, p.x * .8f + p.z, 5, V(.23f, .21f, .19f), V(.43f, .40f, .36f), .35f); rimed(s, .34f, no); }
  else if (s.id == LOAD) { hideSurf(s, p.x * 1.4f, p.y * 1.4f + p.z, 6, .5f); }
  else if (s.id == FHIDE) { hideSurf(s, p.x * .6f + 2, p.y * .6f, 8, .30f); float c = fabsf(ns(V(p.x * 2.4f, p.y * 1.6f, 4))); s.ln = fmaxf(s.ln, .3f * ss(.04f, .01f, c)); }
  else if (s.id == CORD) { s.al = V(.42f, .38f, .32f); rimed(s, .3f, no); } else if (s.id == BONE) { ivorySurf(s, p.x); }
  else if (s.id == FAR_) { snowSurf(s); s.al = V(1, 1, 1) * s.al.y * .92f; if (s.n.y < .80f && ns(p * .3f) > .1f) s.al = V(.42f, .43f, .46f); }
  s.id = id0; }
#include "main.h"
