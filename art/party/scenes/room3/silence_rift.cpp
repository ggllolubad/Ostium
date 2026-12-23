// World XII, the White Silence: THE RIFT EDGE. Second drawing, 2026-12-23, from its description (bg_silence_rift.js, first edition, in git).
// Polar night where the void tore the tundra open. The rift runs from beside our feet at the right away to the horizon; the land stops at a clean rim, with
// no rubble. Across it the far bank stands 3 m higher and shows its cut face the whole way: frozen soil in layers, seams of old ice, the bones of herds
// in them. The last herd stands on that rim and has not noticed; one of them is cut clean in half where the rim passes through it. A pale band of twilight
// lies along the horizon: the only light. Where the void has been in the sky there are no stars. A tusk lies half buried at the left.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
#include "tundra.h"
#define SKY_ID 5
enum { SNOW = 1, WATER, FACE, TUSK, SKY, MAM, BONES, POLE, FAR_, STONE_, SHARD, FSLED };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.2f
#define FARZ 300.f
#define SUN_DIR V(-.55f, .55f, -.40f)
#define SUN_TOP -9.f
#define SUN_SOFT 9.f
#define STEP .66f
#define GBOX -12.f, 21.f, -7.f, 7.f, 2.4f, 40.f
#ifndef GCELL
#define GCELL .10f
#endif
static const v2 WIND = {.88f, .47f}; static const float HB = 2.75f;
static void setup() {}
IN float rimN(float z) { return 5.7f * sq(ss(40.f, 92.f, z)) + 3.3f * ss(10.2f, 6.6f, z) + 2.05f + .045f * z + .30f * sinf(z * .42f + 1) + .15f * sinf(z * 1.3f) + .10f * ns(V(z * 2.1f, 1, 0)); }     // our rim
IN float rimF(float z) { return 7.4f + .075f * z + .5f * sinf(z * .22f) + .30f * sinf(z * .71f + 2) + .16f * ns(V(z * 1.3f, 5, 0)); }          // the far one
static float farTop(float x, float z) { return HB + .7f * ss(rimF(z), rimF(z) + 7, x) + .35f * ns(V(x * .15f, 2, z * .10f)) - .9f * ss(40, 130, z) + .16f * ns(V(x * .6f, 1, z * .5f)); }
static float nearTop(float x, float z, float y) { return (.02f + drift(x, z, y, WIND, .40f, 61) * (.5f + .5f * ss(-.3f, .4f, ns(V(x * .2f, 7, z * .15f))))) * ss(22, 8, z) + .25f * ns(V(x * .09f, 1, z * .09f)) + fmaxf(banked(x, z, V(-6.6f, 0, 10.8f), 1.9f, .30f), banked(x, z, V(-3.4f, 0, 11.2f), 1.0f, .14f)); }
static float wall(v3 p) { return (rimF(p.z) - p.x) * .96f; }
struct Mm { float dx, z, s, t; }; static const Mm MM[] = {{1.9f, 17.5f, 1.05f, .15f}, {2.6f, 24.5f, .92f, -.20f}, {1.6f, 31.f, .62f, .1f}, {3.1f, 41.f, .85f, .35f}, {3.5f, 58.f, .9f, .3f}};
static float mamAt(v3 p, const Mm &m, bool &iv) { float x = rimF(m.z) + m.dx; v3 q = rotY(p - V(x, farTop(x, m.z) - .06f, m.z), m.t) * (1 / m.s); float d = mammoth(q, m.z, iv) * m.s; return d; }
static float tusk(v3 p, const v3 *P, const float *R, int n) { float d = 9; for (int i = 0; i + 1 < n; i++) d = smin(d, cone(p, P[i], P[i + 1], R[i], R[i + 1]), .06f); return d; }
static H map(v3 p) { H h = {999, 0}; bool iv;
  if (VIS & 4) { if (p.z < 5.8f) { // a broken sledge runner standing in a drift at the left; at the right a snow cornice whose end was taken
      float g = p.y + .40f - drift(p.x + 4, p.z, p.y + .3f, {.9f, .4f}, .5f, 31) * ss(-.6f, -3.2f, p.x) - .62f * ss(-1.9f, -4.2f, p.x); g = fmaxf(g, p.x - 1.9f); put(h, g * .6f + (p.z > 4.8f ? p.z - 4.8f : 0), 2000 + SNOW); { v3 P[5] = {V(-3.95f, -.4f, 4.2f), V(-3.80f, .50f, 4.2f), V(-3.64f, 1.05f, 4.2f), V(-3.42f, 1.36f, 4.2f), V(-3.16f, 1.46f, 4.2f)}; float R[5] = {.036f, .034f, .032f, .030f, .024f}; put(h, tusk(p, P, R, 5), 2000 + FSLED); for (int i = 0; i < 3; i++) put(h, cone(p, V(-3.80f + .08f * i, .5f + .26f * i, 4.2f), V(-3.42f + .08f * i, .42f + .26f * i, 4.35f), .018f, .016f), 2000 + POLE); put(h, cone(p, V(-3.60f, 1.10f, 4.17f), V(-3.48f, .62f, 4.13f), .008f, .006f), 2000 + POLE); }
      float x0 = 4.12f + .20f * sinf(p.y * 2.2f + 1) + .07f * ns(V(p.y * 5, 1, p.z * 3)); float top = 1.72f + .22f * ns(V(p.x * .8f, 1, p.z * .8f)) + .16f * (p.x - 4); float c = smax(smax(x0 - p.x - .35f * ss(1.0f, 1.7f, p.y), p.y - top, .10f), fabsf(p.z - 4.4f) - .6f, .2f); put(h, (c - .02f * ns(p * 4)) * .75f, 2000 + SNOW); if (p.y > .8f && p.y < 1.6f) put(h, icicles(p, V(3.95f, 1.42f, 3.98f), V(4.9f, 1.5f, 3.98f), .13f, .3f, 4), 2000 + SHARD); } else put(h, p.z - 5.3f, 2000 + SNOW); if (VIS == 4) return h; }
  if (VIS & 1) {
    float rn = p.x - rimN(p.z), w = wall(p);
    if (p.y < 1.8f) put(h, fmaxf((p.y - nearTop(p.x, p.z, p.y)) * .74f, rn * (p.z < 12 ? .60f : .95f)), SNOW); else put(h, p.y - 1.2f, SNOW);
    if (p.z < 140) { float top = farTop(p.x, p.z), d; if (w < 1.f && w > -1) { float v = p.y + .25f * ns(V(p.z * .12f, 2, 0)) * 1.4f + .10f * ns(V(p.z * .5f, 3, 0)); float b = v / .42f; b += .5f * sinf(b * 1.3f); int i = (int)floorf(b); float f = fr(b), o = (h1(i, 3) - .5f) * .34f + .06f * (f - .5f) + .06f * ns(p * 2.4f) + .02f * ns(p * 8.f) - .05f * ss(.12f, 0, fminf(f, 1 - f)) + .25f * ss(top - .55f, top - .1f, p.y); d = fmaxf(w - o, p.y - top) * .72f; put(h, d, p.y > top - .16f ? SNOW : FACE); if (PX < .07f && p.y < top - .5f && p.y > -3.5f) { float L = 1.35f, uu = p.z / L, k = roundf(uu), q = h1((int)k, i, 9); v3 c = V(rimF(p.z) + .02f, 0, k * L + .4f * (q - .5f)); if (q > .45f) { float yy = p.y - (top - 1.0f - 2.6f * h1((int)k, 4)); v3 e = V(p.x - c.x + .06f, yy, p.z - c.z); int kind = (int)(h1((int)k, 6) * 4); float bd = kind == 0 ? bone(e, V(0, -.05f, -.45f), V(0, .10f, .45f), .06f) : kind == 1 ? len2(len2(e.y + .3f, e.z) - .42f, e.x) - .035f + (e.y < -.25f ? 1 : 0) : kind == 2 ? ell(e, V(.10f, .20f, .28f)) + .03f * ns(p * 6) : len2(len2(e.y - .2f, e.z) - .60f, e.x) - .05f * sat(.5f + e.z) + (e.y > .1f ? 1 : 0); put(h, bd * .8f, BONES); } } } else { d = fmaxf(w - .5f, p.y - top) * .8f; put(h, d, w > .4f ? FACE : SNOW); } }
    if (p.y > 1.5f && p.z > 12) { for (auto &m : MM) { float d = mamAt(p, m, iv); put(h, d, iv ? TUSK : MAM); } } else put(h, p.z <= 12 ? fmaxf(12.4f - p.z, .4f) : 1.6f - p.y + .3f, MAM);
    if (p.z > 90) { float hy = -.6f + 1.2f * ss(100, 150, p.z) + 3.f * (1 - fabsf(ns(V(p.x * .012f, 3, p.z * .006f)))) * ss(120, 200, p.z); put(h, fmaxf((p.y - hy) * .6f, rn < 3 && p.z < 140 ? -9.f : -9.f), FAR_); } else put(h, 94 - p.z, FAR_);
    { v3 P[6] = {V(-6.9f, .0f, 10.9f), V(-6.2f, .48f, 10.8f), V(-5.3f, .72f, 10.7f), V(-4.4f, .70f, 10.7f), V(-3.7f, .44f, 10.8f), V(-3.2f, .02f, 11.0f)}; float R[6] = {.17f, .165f, .15f, .125f, .095f, .05f}; put(h, tusk(p, P, R, 6) * .9f, TUSK); }
    { v3 q = rotY(p - V(-1.4f, .04f, 8.6f), .3f); put(h, cone(q, V(-.75f, 0, 0), V(.45f, .03f, 0), .020f, .022f), POLE); put(h, len2(len2(q.x - .52f, q.z - .10f) - .11f, q.y - .035f) - .018f + (q.x < .46f ? 1 : 0), POLE); } }
  return h; }
static const Lamp LAMPS[] = {
  {{-14.f, 5.f, 95.f}, {.84f, .89f, .97f}, 2.4f, 240, 0},          // the twilight, low along the horizon
  {{-5.f, 9.f, 2.f}, {.60f, .66f, .76f}, 1.5f, 70, 0},             // the snow's own grey
  {{2.f, 1.5f, 22.f}, {.62f, .68f, .78f}, .9f, 26, 0},
};
#define NLAMP 3
static v3 sky(float x, float y) { float n = ns(V(x * .003f, y * .011f, 21)) + .5f * ns(V(x * .008f, y * .03f, 22)) + .25f * ns(V(x * .022f, y * .07f, 23)); v3 c = mix3(V(.040f, .045f, .062f), V(.095f, .105f, .135f), sat(.45f + .7f * n) * ss(290, 30, y)); float band = expf(-sq((y - 6) / 38.f)) * (.55f + .45f * expf(-sq((x + 160) / 420))); float q = band * 7 + n * .4f; band = (floorf(q) + ss(.3f, .7f, q - floorf(q))) / 7 * .55f + band * .45f; c = mix3(c, V(.60f, .65f, .72f), .92f * sat(band));
  float cs = 17; int cx = (int)floorf(x / cs), cy = (int)floorf(y / cs); float hh = h1(cx, cy, 5); float t = fminf(fminf(tear((x + 330) / 100, (y - 218) / 100, 1.15f, .42f, 2), tear((x - 290) / 100, (y - 238) / 100, 1.35f, .52f, 5)), tear((x - 18) / 100, (y - 128) / 100, .75f, .20f, 8)); if (hh < .5f && y > 26 && t > 0) { float dx = x - (cx + .2f + .6f * h1(cx, cy, 6)) * cs, dy = y - (cy + .2f + .6f * h1(cx, cy, 7)) * cs, d = len2(dx, dy), r = .4f + hh * 1.5f; float st = ss(r + .4f, r * .4f, d); if (hh > .455f) st = fmaxf(st, .75f * ss(1, 0, fminf(fabsf(dx), fabsf(dy)) / .5f) * ss(6.f, 1.f, fmaxf(fabsf(dx), fabsf(dy)))); c = mix3(c, V(.88f, .92f, .98f), st * .95f); }
  auto T3 = [](float x, float y) { x += 9 * ns(V(x * .020f, y * .020f, 31)); return fminf(fminf(tear((x + 330) / 100, (y - 218) / 100, 1.25f, .30f, 2), tear((x - 290) / 100, (y - 238) / 100, 1.45f, .36f, 5)), tear((x - 18) / 100, (y - 128) / 100, .75f, .13f, 8)); };
  float j = .055f * ns(V(x * .045f, y * .045f, 33)) + .030f * ns(V(x * .13f, y * .13f, 34)) + .012f * ns(V(x * .35f, y * .35f, 35)), u = T3(x, y) + j, up = T3(x + 5, y + 9) + j; // the sky is a skin, and it has been ripped: one sees the thickness of it on one side, threads across, cracks running out from the ends
  if (u < 0) { float d = -u, wall = ss(-.005f, .035f, up - u), lay = fr(d * 34 + .8f * ns(V(x * .03f, y * .05f, 36))); v3 in = mix3(V(.135f, .115f, .190f), V(.030f, .026f, .046f), ss(.0f, .15f, d)) * (.75f + .5f * lay); c = mix3(V(.005f, .005f, .009f), in, wall * ss(.19f, .10f, d)); float th = fabsf(ns(V(x * .016f, y * .060f, 37)) + .3f * ns(V(x * .05f, y * .15f, 38))); c = mix3(c, V(.10f, .075f, .165f), .8f * ss(.030f, .006f, th) * ss(.0f, .06f, d)); if (d < .011f) c = mix3(V(.50f, .42f, .70f), c, .30f + .70f * ss(-.1f, .25f, ns(V(x * .05f, y * .05f, 39)))); }
  else { float cr = fabsf(ns(V(x * .022f, y * .034f, 41)) + .35f * ns(V(x * .07f, y * .1f, 42))); c = c * (1 - .85f * ss(.030f, .004f, cr) * ss(.24f, .02f, u)); c = c * (1 - .45f * ss(.07f, .0f, u)); } return c; }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0);
  if (id0 == SKY_ID) { float z = fmaxf(-s.v.z, .05f), x = -s.v.x / z * 652, y = -s.v.y / z * 652; s.al = y < -1 ? V(.006f, .006f, .009f) : sky(x, y); s.sky = 1; }
  else if (s.id == SNOW || s.id == FAR_) { snowSurf(s); s.al = V(.97f, 1, 1.05f) * (s.al.y * .78f); s.gv = s.gv * .3f; float w = fr(dot(p, V(.88f, 0, .47f)) * 1.6f + 1.3f * ns(p * V(.6f, 0, 1.6f))); if (s.px < .02f) s.ln = fmaxf(s.ln, .24f * ss(.05f, .015f, fminf(w, 1 - w)) * ss(.0f, .4f, ns(p * V(.8f, 0, 1.4f)))); if (id0 < 1000 && p.x < 7 && p.x > rimN(p.z) - .02f - .05f * p.y) taken(s, -1); else if (id0 < 1000 && p.x < 7 && p.z < 90) { float t = rimN(p.z) - p.x; if (t < .06f + .4f * s.px) { s.al = V(.86f, .89f, .93f); s.ln = 0; } }
    if (id0 < 1000 && p.x < 0 && p.z < 16) { // a shade's outline lying on the snow, cast by nothing
      v3 q = V(p.x + 2.2f, 0, p.z - 13.2f); float b = fminf(len2(q.x * .9f, q.z * 1.7f) - .42f, fminf(len2(q.x - .72f, q.z * 1.4f + .1f) - .17f, fminf(fabsf(q.z + .32f * q.x + .15f) * 1.6f + fmaxf(fabsf(q.x + .7f) - .55f, 0) - .07f, fabsf(q.z - .25f * q.x - .1f) * 1.6f + fmaxf(fabsf(q.x + .75f) - .5f, 0) - .07f))) + .04f * ns(p * 5.f); if (b < 0) s.al = s.al * .20f; } }
  else if (s.id == FACE) { float v = p.y + .25f * ns(V(p.z * .12f, 2, 0)) * 1.4f + .10f * ns(V(p.z * .5f, 3, 0)); float b = v / .42f; b += .5f * sinf(b * 1.3f); int i = (int)floorf(b); float f = fr(b), hh = h1(i, 5); v3 c = hh < .22f ? V(.40f, .47f, .54f) : hh < .5f ? V(.16f, .15f, .145f) : hh < .8f ? V(.235f, .22f, .205f) : V(.30f, .275f, .25f); s.al = c * (1 + .3f * fbm(p * 2.5f, 3)); if (hh < .22f) { s.wet = .8f; s.gl = 30; s.gv = V(.05f, .065f, .08f); } s.ln = .75f * ss(.07f, .02f, fminf(f, 1 - f)); float ck = fabsf(ns(V(p.z * .9f, p.y * .35f, 5))); s.ln = fmaxf(s.ln, .5f * ss(.05f, .012f, ck) * ss(.0f, .4f, ns(p * .8f))); Vo o = voro(p * 5.f); if (o.r < .16f && o.a < .28f && hh > .5f) s.al = s.al * 1.7f; float dp = ss(-.4f, -4.2f, p.y); s.al = s.al * (1 - dp); s.gv = s.gv * (1 - dp); s.wet *= 1 - dp; if (dp > .97f) taken(s, -1); }
  else if (s.id == BONES || s.id == TUSK) { ivorySurf(s, p.x + p.z); if (s.id == TUSK && p.x < 0) { rimed(s, .40f, no); } s.al = s.al * (s.id == BONES ? .9f : 1.05f); }
  else if (s.id == MAM) { float f = fr((p.x + p.z * .5f) * 5.5f + 1.6f * ns(p * V(1.5f, .5f, 1.5f))); s.al = mix3(V(.20f, .19f, .185f), V(.38f, .365f, .35f), .5f + .5f * ns(p * V(5, 1, 5))) * (.8f + .3f * f); if (s.px < .06f) s.ln = .5f * ss(.16f, .04f, fminf(f, 1 - f)) * ss(-.3f, .2f, ns(p * V(2, .8f, 2))); rimed(s, .60f, no); }
  else if (s.id == SHARD) { snowSurf(s); s.al = V(.97f, 1, 1.05f) * (s.al.y * .8f); if (s.n.y < .4f) s.al = V(.22f, .21f, .20f); }
  else if (s.id == POLE || s.id == FSLED) { oldWood(s, p.y + p.x, p.z, 5, V(.21f, .195f, .175f), V(.42f, .39f, .35f), .35f); rimed(s, .34f, no); }
  s.id = id0; }
#include "main.h"
