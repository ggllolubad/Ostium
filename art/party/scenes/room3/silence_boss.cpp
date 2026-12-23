// World XII, the White Silence: THE STILL LAKE (boss room, the Cold Star). Second drawing, 2026-12-23, from its description (bg_silence_boss.js, in git).
// The frozen lake below the winter camp, black and smooth as a mirror from our feet to the far shore. At the left the clan's dance ring: whale-jaw arches
// set up on the ice, bone charms and strips of hide tied to them, the great drum lying where it fell with a piece of its skin gone. The star has drunk
// the light out of the sky; what light there is stands low along the far shore. Rings of hoar frost have grown on the ice at the right, round the
// place it hangs over. Fishing holes, a fish spear, a string of frozen fish. Nothing here casts a shadow, on purpose.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
#include "tundra.h"
#define SKY_ID 5
#define WATER_ID 2
enum { SNOW = 1, WATER, ARCH, CHARM, SKY, DARK, DRUM, SKIN, TENT, FISH, POLE, CORD, FROST, FARCH };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.2f
#define FARZ 240.f
#define SUN_DIR V(.35f, .75f, -.45f)
#define SUN_TOP -9.f
#define SUN_SOFT 9.f
#define STEP .70f
#define GBOX -14.f, 14.f, -.6f, 7.2f, 2.4f, 26.f
#ifndef GCELL
#define GCELL .08f
#endif
static const v3 RC = {5.6f, 0, 13.0f};                 // where it hangs
struct Aj { v3 p; float w, h, t, s; }; static const Aj AJ[] = {{{-7.6f, 0, 14.6f}, 1.35f, 4.7f, .25f, 1}, {{-6.1f, 0, 13.0f}, 1.10f, 4.0f, -.30f, 2}, {{-9.6f, 0, 19.f}, 1.2f, 4.1f, .5f, 3}, {{-1.7f, 0, 14.2f}, 1.30f, 4.6f, .10f, 4}, {{1.15f, 0, 18.4f}, 1.15f, 4.2f, -.25f, 5}};
static void setup() {}
static float frostH(float x, float z) { float r = len2(x - RC.x, z - RC.z), a = atan2f(z - RC.z, x - RC.x), h = -1; for (int i = 0; i < 5; i++) { float R = 2.0f + 1.35f * i + .10f * sinf(a * 3 + i * 2), w = (.10f + .035f * i) * (1 + .6f * ns(V(cosf(a) * 9, sinf(a) * 9, i))); h = fmaxf(h, w - fabsf(r - R) + .06f * ns(V(x * 9, i, z * 9)) - .12f * ss(.1f, .5f, ns(V(cosf(a) * 2.2f, sinf(a) * 2.2f, i + 3.f)))); } return h; }
static float snowH(float x, float z, float y) { float n = ns(V(x * .22f, 1, z * .5f)) + .4f * ns(V(x * .9f, 2, z * 1.6f)); float k = ss(.20f, .55f, n) * ss(34, 16, z) * ss(5.f, 7.f, len2(x - RC.x, (z - RC.z) * 1.2f)); k = fmaxf(k, ss(44, 60, z)); for (auto &a : AJ) { float d = fminf(len2(x - a.p.x - a.w * cosf(a.t), z - a.p.z + a.w * sinf(a.t)), len2(x - a.p.x + a.w * cosf(a.t), z - a.p.z - a.w * sinf(a.t))); k = fmaxf(k, 1.3f * ss(1.3f, .2f, d)); } return k * (.05f + drift(x, z, y, {.9f, .44f}, .16f, 8)) - .02f * (1 - sat(k)) - (k < .02f ? .05f : 0); }
static H map(v3 p) { H h = {999, 0}; int pt;
  if (VIS & 4) { if (p.z < 5.8f) { // the foot of the nearest arch at the left with what was tied to it; a low drift at the right
      v3 q = rotY(p - V(-5.05f, -.4f, 4.4f), .10f); float d = jawArch(q * (1 / 1.35f), 1.15f, 3.6f, 1) * 1.35f; put(h, d, 2000 + FARCH); for (int i = 0; i < 9; i++) put(h, ell(p - V(-3.46f + .012f * sinf(i * 2.f), 1.95f - .115f * i, 4.12f), V(.026f, .038f, .022f)), 2000 + CHARM); put(h, cone(p, V(-3.47f, 2.05f, 4.13f), V(-3.45f, .95f, 4.13f), .005f, .005f), 2000 + CORD); { v3 m = p - V(-3.30f, 1.62f, 4.10f); float md = hideMask(m * (1 / .85f), 2.2f, pt) * .85f; put(h, md, pt ? 2000 + DARK : 2000 + SKIN); } put(h, (len2(fmaxf(fabsf(p.y - 2.02f - .3f * (p.x + 3.6f)) - .05f, 0), fmaxf(len2(p.x + 3.62f, p.z - 4.4f) - .25f, 0)) - .012f), 2000 + CORD);
      put(h, (p.y + .42f - .34f * ss(1.6f, 4.2f, p.x) - .30f * ss(-2.4f, -4.f, p.x) - .10f * ns(V(p.x * 1.1f, 0, p.z))) * .7f + (p.z > 4.9f ? p.z - 4.9f : 0), 2000 + SNOW); } else put(h, p.z - 5.3f, 2000 + SNOW); if (VIS == 4) return h; }
  if (VIS & 1) {
    float hole = 9; for (auto &c : {V(4.2f, 0, 17.5f), V(8.3f, 0, 20.f), V(-.6f, 0, 20.5f)}) hole = fminf(hole, tear(p.x - c.x, p.z - c.z, .62f, .50f, c.x));
    put(h, fmaxf(p.y, -fmaxf(hole, -.5f - p.y)), WATER); if (hole < .3f) { put(h, fmaxf(p.y + .10f, hole - .1f), DARK); put(h, fmaxf(fabsf(hole - .08f) - .05f, fabsf(p.y) - .035f) * .8f, SNOW); }
    if (p.z < 62) put(h, p.y > 1.2f ? p.y - .9f : (p.y - snowH(p.x, p.z, p.y)) * .74f, SNOW); 
    if (p.z > 60) { float hy = 1.3f * ss(66, 74, p.z) + 3.4f * ss(80, 130, p.z) * (.7f + .5f * ns(V(p.x * .018f, 2, 1))) + .5f * ns(V(p.x * .08f, 5, p.z * .04f)); put(h, (p.y - hy + .4f) * .6f, SNOW); } else put(h, 63.5f - p.z, SNOW);
    if (p.z > 66 && p.z < 90 && p.x < -10 && p.x > -62) { const float X[][3] = {{-46, 78, 1}, {-40, 80, 2}, {-33, 77, 3}, {-24, 82, 4}}; for (auto &t : X) { v3 q = p - V(t[0], .9f, t[1]); if (len2(q.x, q.z) < 4) put(h, tent(q, 2.6f, 4.f, t[2], pt), TENT); else put(h, len2(q.x, q.z) - 3.4f, TENT); } } else put(h, fmaxf(fmaxf(66 - p.z, p.z - 90), fmaxf(p.x + 10, -62 - p.x)) + .4f, TENT);
    for (auto &a : AJ) { v3 q = rotY(p - a.p, a.t); if (fabsf(q.x) > a.w + .9f || fabsf(q.z) > 1.f || q.y > a.h + .6f) { put(h, fmaxf(fmaxf(fabsf(q.x) - a.w - .5f, fabsf(q.z) - .7f), q.y - a.h - .35f), ARCH); continue; } put(h, jawArch(q, a.w, a.h, a.s), ARCH);
      for (int i = 0; i < 5; i++) { float k = h1(i, (int)a.s, 2), sd = i & 1 ? 1 : -1, y = a.h * (.45f + .42f * k), x = sd * a.w * sqrtf(1 - sq(y / a.h)) * .92f, l = .25f + .5f * h1(i, (int)a.s, 3); put(h, cone(q, V(x, y, -.12f), V(x, y - l, -.14f), .006f, .006f), CORD); if (i % 3 == 0) put(h, ell(q - V(x, y - l - .07f, -.14f), V(.045f, .085f, .03f)), CHARM); else if (i % 3 == 1) { v3 f = q - V(x, y - l, -.14f); put(h, fmaxf(fmaxf(fabsf(f.z - .03f * sinf(f.y * 9)) - .006f, fabsf(f.x) - .045f), fmaxf(f.y - .02f, -f.y - .42f)) * .7f, SKIN); } else for (int j = 0; j < 3; j++) put(h, len(q - V(x, y - l - .06f * j, -.14f)) - .026f, CHARM); } }
    // the great drum, on its side against the ice, a piece of its skin gone
    { v3 q = p - V(-4.15f, .30f, 10.4f); if (len(q) < 1.6f) { q = rotX(rotY(q, .35f), .30f); float r = len2(q.x, q.z); put(h, fmaxf(fabsf(r - .86f) - .025f, fabsf(q.y) - .20f), DRUM); put(h, fmaxf(r - .85f, fabsf(q.y - .19f) - .012f), SKIN); put(h, len2(r - .875f, q.y - .17f) - .022f, CORD); float a = atan2f(q.z, q.x) * 14 / 6.28318f, f = fabsf(fr(a) - .5f) * 6.28318f / 14 * .89f; put(h, len2(f - .06f * (q.y + .2f) / .4f, r - .895f) - .009f + (fabsf(q.y) > .2f ? 1 : 0), CORD); } else put(h, len(q) - 1.2f, DRUM); v3 b = p - V(-2.7f, .05f, 10.2f); put(h, cone(b, V(-.35f, 0, .05f), V(.30f, .03f, -.05f), .016f, .018f), POLE); put(h, ell(b - V(.38f, .035f, -.06f), V(.11f, .06f, .06f)), SKIN); }
    { v3 a = V(1.1f, .03f, 11.6f), b = V(3.5f, .04f, 11.1f); put(h, cone(p, a, b, .020f, .018f), POLE); for (float s : {-1.f, 0.f, 1.f}) put(h, cone(p, b, b + V(.30f, .0f, s * .07f - .06f), .012f, .004f), CHARM); }
    { v3 q = p - V(3.6f, .045f, 9.6f); float i = clampf(roundf(q.x / .34f), 0, 4); v3 f = rotY(q - V(i * .34f, 0, .05f * sinf(i * 3)), 1.4f + .3f * sinf(i * 2.f)); float d = ell(f, V(.17f, .035f, .055f)); d = smin(d, fmaxf(fabsf(f.y) - .008f, fmaxf(fabsf(f.x + .20f) - .045f, fabsf(f.z) - .05f)), .02f); put(h, d * .8f, FISH); put(h, cone(q, V(-.2f, .02f, .03f), V(1.6f, .02f, .02f), .006f, .006f), CORD); } }
  return h; }
static const Lamp LAMPS[] = {
  {{16.f, 7.f, 50.f}, {.86f, .90f, .96f}, 3.0f, 130, 0},          // the light left along the far shore
  {{6.f, 7.f, 9.f}, {.80f, .84f, .92f}, 1.1f, 26, 0},             // the corona's place over the ice
  {{-6.f, 5.f, -1.f}, {.56f, .60f, .68f}, .8f, 40, 0},
};
#define NLAMP 3
static v3 sky(float x, float y) { float n = ns(V(x * .003f, y * .010f, 11)) + .5f * ns(V(x * .008f, y * .026f, 12)) + .25f * ns(V(x * .022f, y * .06f, 13)); v3 c = mix3(V(.055f, .06f, .075f), V(.12f, .13f, .155f), sat(.5f + .7f * n)); float band = expf(-fmaxf(y, 0) / 42.f); c = mix3(c, V(.74f, .77f, .82f), .92f * sat(1.15f * band) * (.75f + .35f * expf(-sq((x - 210) / 330)))); float q = band * 6 + n * .5f; c = c * (1 + .05f * (fr(q) < .5f ? 1 : -1) * band); float cs = 19; int cx = (int)floorf(x / cs), cy = (int)floorf(y / cs); float hh = h1(cx, cy, 5), gone = ns(V(x * .006f, y * .012f, 4)); if (hh < .42f && y > 34 && gone > -.35f) { float dx = x - (cx + .2f + .6f * h1(cx, cy, 6)) * cs, dy = y - (cy + .2f + .6f * h1(cx, cy, 7)) * cs, d = len2(dx, dy), r = .4f + hh * 1.7f; float st = ss(r + .4f, r * .4f, d); if (hh > .37f) st = fmaxf(st, .7f * ss(1, 0, fminf(fabsf(dx), fabsf(dy)) / .5f) * ss(5.f, 1.f, fmaxf(fabsf(dx), fabsf(dy)))); c = mix3(c, V(.86f, .90f, .96f), st * .9f); } return c; }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0);
  if (id0 == SKY_ID) { float z = -s.v.z, az = fmaxf(fabsf(z), .05f); s.al = sky(-s.v.x / az * 652, -s.v.y / az * 652); s.sky = 1; }
  else if (s.id == WATER) { // a yard of clear black ice: it mirrors, but cracks stand in it like sheets of glass, bubbles froze as they rose, frost lies on it. wet: how much of the mirror is left
    float x = p.x + .25f * ns(p * V(.7f, 1, .7f)), z = p.z + .25f * ns(p * V(.7f, 1, .7f) + V(9, 0, 0)), k = 0; v3 c = V(.80f, .85f, .92f);
    auto sheet = [&](float sc, float seed, float w, float dep, float a) { Vo v = voro(V(x * sc + .10f * ns(p * 2.6f), seed, z * sc * .8f)); float e = (v.b - v.a) * .5f / sc, on = ss(-.25f, .15f, ns(V(x * .45f, seed, z * .45f))); float ln = ss(w + s.px * .8f, w * .3f, e) * (.65f + .35f * ns(p * 9.f)); float d = dep * (.4f + 1.1f * fr(v.r * 7.3f)); float veil = fr(v.r * 13.7f) > .45f ? ss(d, 0, e) * (.30f + .35f * ss(-.2f, .5f, ns(V(x * 7, seed, z * 1.6f)))) : 0; k = fmaxf(k, a * on * fmaxf(ln, veil)); };
    sheet(.34f, 1, .016f, .30f, .95f); sheet(.95f, 5, .008f, .10f, .60f);
    { Vo b = voro(V(x * 5.5f, 3, z * 5.5f)); float g = ss(.10f, .40f, ns(V(x * .8f, 8, z * .8f))); if (b.r < .5f * g) k = fmaxf(k, .55f * ss(.30f * b.r + .10f, .30f * b.r + .04f, b.a)); }
    { float f = ns(V(x * .5f, 4, z * .9f)) + .45f * ns(V(x * 1.9f, 4, z * 3.f)) + .25f * ns(p * 8.f) + .16f * ns(p * 31.f); k = fmaxf(k, .60f * ss(.28f, .75f, f)); }
    k = mixf(.16f, k, ss(22.f, 8.5f, s.Z)); { float rf = frostH(p.x, p.z), an = atan2f(p.z - RC.z, p.x - RC.x), rr = len2(p.x - RC.x, p.z - RC.z), fern = ns(V(an * rr * 5.f, 2, rr * 1.6f)) + .5f * ns(V(an * rr * 13.f, 2, rr * 4.f)); k = fmaxf(k, (.95f - .25f * ss(12.f, 24.f, s.Z)) * ss(-.05f, .07f, rf + .06f * fern + .035f * ns(p * 13.f)) * (.80f + .3f * fern)); }   /* hoar grown outward in ferns, in the surface, with no edge to it */ s.al = c; s.wet = 1 - sat(k); s.gl = 90; }
  else if (s.id == SNOW) { snowSurf(s); s.al = V(1, 1, 1) * s.al.y * 1.0f; s.gv = s.gv * .4f; }
  else if (s.id == FROST) { s.al = V(.74f, .77f, .81f) * (1 + .2f * ns(p * 30.f)); s.gv = V(.05f, .055f, .065f); float f = fr(atan2f(p.z - RC.z, p.x - RC.x) * len2(p.x - RC.x, p.z - RC.z) * 9 + 2 * ns(p * 6.f)); s.ln = .35f * ss(.16f, .05f, fminf(f, 1 - f)) * (s.px < .02f); }
  else if (s.id == DARK) { taken(s, -1); if (id0 >= 2000) s.wet = 0; }
  else if (s.id == ARCH || s.id == FARCH) { ivorySurf(s, p.y); s.al = s.al * mixf(1.0f, 1.35f, ss(0, 3, p.y)); rimed(s, .42f, no); }
  else if (s.id == CHARM) ivorySurf(s, p.x + p.y); else if (s.id == TENT) { s.al = V(.42f, .40f, .37f); rimed(s, .5f, no); }
  else if (s.id == SKIN) { hideSurf(s, p.x * .7f, p.z * .7f + p.y * .5f, 4, .18f); if (id0 < 1000 && p.y < 1.4f && len(p - V(-4.15f, .30f, 10.4f)) < 1.2f) { v3 q = rotX(rotY(p - V(-4.15f, .30f, 10.4f), .35f), .30f); s.ln = 0; float r = len2(q.x, q.z), m = fminf(fabsf(r - .62f), fabsf(len2(q.x + .1f, q.z) - .22f)); s.al = V(.56f, .53f, .47f) * (1 + .15f * fbm(p * 4.f, 3)); if (m < .014f) s.al = V(.18f, .16f, .15f); taken(s, tear(q.x - .30f, q.z + .12f, .34f, .30f, 2)); } }
  else if (s.id == DRUM || s.id == POLE) { oldWood(s, p.x, p.y, 3, V(.22f, .20f, .18f), V(.42f, .39f, .35f)); rimed(s, .3f, no); }
  else if (s.id == FISH) { s.al = V(.42f, .44f, .47f) * (1 + .3f * ns(p * 14.f)); s.wet = .6f; v3 q = p - V(3.6f, .045f, 9.6f); float i = clampf(roundf(q.x / .34f), 0, 4); if (len2(q.x - i * .34f, q.z - .05f * sinf(i * 3)) < .030f) taken(s, -1); rimed(s, .25f, no); }
  else if (s.id == CORD) { s.al = V(.40f, .36f, .31f); }
  s.id = id0; }
#include "main.h"
