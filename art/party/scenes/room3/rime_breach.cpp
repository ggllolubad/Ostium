// World VIII, the Sundered Rime: THE BREACH. Second drawing, 2026-12-22, from its description (bg_rime_breach.js, first edition, in git).
// The hold's deepest working: a hall quarried into the glacier, where the miners broke into fire coming up. We stand in its middle and look at the far
// face, 20 m off and 10 m high, cut in benches and banded with the years of the ice. Three galleries were driven into it 5 m up; a timber walk on
// brackets joins them, with a ladder down. At the left the headframe stands over the old shaft, daylight coming down on it from the hoist-way
// above and firelight up from below. At the right the fire broke out of an upper gallery, poured down the face and froze to black glass with the
// heat still in its cracks. From it the great crack runs left across the ice, glowing at the root, white at the tip. Rails run from the shaft
// to a tipped ore cart in the middle of the floor.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
enum { ICE = 1, WATER, FLOOR, WOOD, IRON, ICICLE, GLASS, ORE, SNOW, HOLLOW, CHAIN, ROOFICE, BLOCK, FPROP, SKY, HOT, LANT, PANE, HIDE };
#define MIDRECT 560, 280, 960, 420
#define NEARZ 2.2f
#define FARZ 44.f
#define SUN_DIR V(-.12f, 1, -.34f)
#define SUN_TOP 14.f
#define SUN_SOFT 7.f
#define SUNHIT(p) sunhit(p)
#define STEP .66f
#define GBOX -15.f, 14.5f, -.8f, 11.6f, 2.4f, 27.f
#ifndef GCELL
#define GCELL .08f
#endif
#define SHAFT 1
#define SHAFT_Z0 12.f
#define SHAFT_Z1 21.f
#define VOLUME
#define VOL_Z0 6.f
#define VOL_Z1 24.f
static const v3 UP = nrm(V(-.09f, 1, .10f)); static const float YT = 1.05f;
static const v3 HF = {-8.6f, 0, 16.6f};                 // the headframe over its shaft
static const v3 CART = {.65f, 0, 11.4f};
static bool sunhit(v3 p) { float k = 11.f - p.y; if (k < 0) return true; float x = p.x - .12f * k, z = p.z - .34f * k; return sq((x + 9.2f) / 2.5f) + sq((z - 14.2f) / 2.1f) < 1.2f + .5f * ns(V(x, 3, z)); }
static float shaftat(v3 p) { return p.y > 0 ? .5f + .35f * ns(p * V(1.f, .3f, 1.f)) : 0; }
// the quarried face: in benches, each cut a little deeper than the one above it; it bays in at the left and the right
static float face(v3 p) { float bench = 0; bench += .55f * ss(3.95f, 4.25f, p.y) + .35f * ss(8.2f, 8.5f, p.y); float bay = 20.6f - .035f * sq(p.x) * .9f + .5f * sinf(p.x * .42f + 1) ; return (bay + bench + .32f * ns(p * .28f) - .5f * ss(1.6f, .0f, p.y) * -1 - p.z) * .94f; }
static float adit(v3 p, v3 c, float &rim, float k = 1) { p = c + (p - c) * (1 / k); v3 q = p - c; float in = fmaxf(fmaxf(fabsf(q.x) - .82f + .05f * q.y, fabsf(q.y - 1.05f) - 1.05f), fabsf(q.z - 1.2f) - 2.6f); rim = 9; if (len(q) < 3) { for (float s : {-1.f, 1.f}) rim = fminf(rim, box(q - V(s * .93f, 1.0f, -.25f), V(.13f, 1.12f, .15f), .02f)); rim = fminf(rim, box(rotZ(q - V(0, 2.26f, -.28f), .025f * sinf(c.x)), V(1.36f, .16f, .18f), .02f)); for (float z : {1.1f, 2.3f}) { for (float s : {-1.f, 1.f}) rim = fminf(rim, box(q - V(s * .74f, 1.0f, z), V(.09f, 1.1f, .09f), .02f)); rim = fminf(rim, box(q - V(0, 1.98f, z), V(.85f, .10f, .10f), .02f)); } } return in; }
static const v3 AD[3] = {{-6.2f, 4.62f, 19.55f}, {-2.75f, 4.70f, 21.2f}, {4.0f, 4.85f, 21.0f}};
// the great crack: a broken line over the face, x from 7 back to -4
static float crackY(float x) { float t = (x - 7) / -11.5f; return 4.2f - 1.1f * sinf(t * 3.0f) * 1.f + 4.6f * t * t + .42f * ns(V(x * .8f, 3, 0)) + .22f * (fabsf(fr(x * .62f) - .5f) * 4 - 1) + .10f * ns(V(x * 3.4f, 5, 0)); }
static float crackD(v3 q, float &w) { float t = (7.6f - q.x) / 11.8f; if (t < -.1f || t > 1.05f) { w = 0; return 9; } w = .24f * powf(1 - sat(t), .7f) + .03f; float d = fabsf(q.y - crackY(q.x)) * .72f; float b = fabsf(q.y - crackY(2.2f) - .9f * (2.2f - q.x) - .2f * ns(V(q.x * 2, 1, 1))) * .74f; if (q.x < 2.2f && q.x > .4f && b < d && q.y < crackY(q.x)) { d = b; w *= .5f; } b = fabsf(q.y - crackY(4.4f) + 1.1f * (4.4f - q.x) - .2f * ns(V(q.x * 2, 7, 1))) * .67f; if (q.x < 4.4f && q.x > 2.9f && b < d) { d = b; w *= .55f; } return d; }
static float relief(v3 q) { float pk = 0; if (PX < .06f) { float u = q.x * 1.9f + .35f * ns(q), f = fr(u); pk = -.022f * ss(.09f, .03f, fabsf(f - .5f)) * ss(.30f, .5f, ns(V(floorf(u) * 3.1f, q.y * .75f, 2))); } return iceWall(q, UP, YT, .30f + .5f * ss(1.5f, .3f, q.y), 6, .85f) + pk; }
// the flow: out of the upper gallery, down the face, spreading on the floor
static float flow(v3 p) { if (p.x < 2 || p.z < 8.5f) return fmaxf(2.4f - p.x, 9.f - p.z) + .4f; float d = 9; const float L[][6] = {{8.0f, 7.4f, 18.9f, 1.45f, 1.0f, 1.7f}, {7.7f, 6.2f, 18.2f, 1.30f, 1.3f, .95f}, {7.2f, 4.7f, 18.0f, 1.25f, 1.6f, .95f}, {7.5f, 2.7f, 17.7f, 1.95f, 1.7f, 1.35f}, {6.7f, 1.0f, 17.4f, 2.0f, 1.3f, 1.6f}, {9.4f, .8f, 17.6f, 1.9f, 1.2f, 1.6f}, {8.0f, .25f, 16.2f, 2.6f, .75f, 1.9f}, {6.2f, .1f, 15.2f, 1.9f, .45f, 1.5f}, {9.8f, .1f, 15.4f, 1.8f, .5f, 1.5f}, {9.5f, 6.4f, 18.3f, .62f, .95f, .6f}, {9.95f, 4.6f, 17.9f, .55f, 1.3f, .55f}, {10.2f, 2.6f, 17.6f, .70f, 1.4f, .7f}, {4.9f, .02f, 13.4f, 1.4f, .30f, 1.0f}, {7.7f, .02f, 13.6f, 1.5f, .34f, 1.0f}}; for (auto &l : L) d = smin(d, ell(p - V(l[0], l[1], l[2]), V(l[3], l[4], l[5])), .7f); return d; }
static float roofD(v3 p) { float h = 10.1f - .020f * sq(p.x - 1) + .5f * sinf(p.x * .35f) + .4f * ns(p * .3f) + .10f * (p.z - 14) * -.4f; float hole = sqrtf(sq((p.x + 9.2f) / 2.3f) + sq((p.z - 14.4f) / 2.0f)) - 1; float d = h - p.y; return smax(d, -hole * 1.9f - .2f * ns(p * .9f), .5f) * .9f; }
static float air(v3 p) { return fminf(face(p), fminf((p.x + 14.2f) * .95f, (14.0f - p.x) * .95f)); }
static v3 lightIn(v3 p) { float dayl = expf(-len2(p.x + 9.2f, (p.z - 15) * .7f) / 6.f); v3 c = mix3(V(.105f, .20f, .28f), V(.58f, .80f, .93f), dayl) * (.55f + .55f * ss(-1, 9, p.y)); float w, d = crackD(p, w); float r = len2(p.x - 7.8f, (p.z - 18.4f)) + .3f * fmaxf(p.y - 8.5f, 0); c = c + V(1.2f, .42f, .09f) * (.95f * expf(-d / .55f) * ss(.03f, .16f, w) + .75f * expf(-fmaxf(r - 1.8f, 0) / 1.7f)); for (auto &a : AD) c = c + V(1.0f, .36f, .08f) * (.55f * expf(-fmaxf(len(p - a - V(0, 1, 0)) - .9f, 0) / .5f)); return c + V(.9f, .32f, .07f) * (.45f * expf(-len(p - HF) / 1.4f)); }
static float deepIn(v3 p) { return p.z < 5.5f ? .22f : p.z < 15 ? .25f : fmaxf(-air(p), -face(p)); }
static void setup() { ICE_LIGHT = lightIn; ICE_DEPTH = deepIn; }
static float pole(v3 p, v3 a, v3 b, float r, float seed) { float d = cone(p, a, b, r, r * .9f); return d < .1f ? d + .010f * ns(p * V(7, 1.5f, 7) + V(seed, 0, 0)) : d; }
static float headframe(v3 p, int &iron) { iron = 0; v3 q = p - HF; float r = fmaxf(len2(q.x, q.z) - 3.6f, q.y - 9.8f); if (r > .8f) return r - .3f; float d = 9; auto add = [&](float e, int i) { if (e < d) { d = e; iron = i; } };
  for (float sz : {-1.f, 1.f}) { for (float sx : {-1.f, 1.f}) add(pole(q, V(sx * 2.35f, -.2f, sz * 1.5f), V(sx * .42f, 8.9f, sz * .72f), .17f, sx + sz * 3), 0); add(pole(q, V(-1.72f, 2.7f, sz * 1.24f), V(1.72f, 2.7f, sz * 1.24f), .11f, 5), 0); add(pole(q, V(-1.12f, 5.6f, sz * 1.0f), V(1.12f, 5.6f, sz * 1.0f), .10f, 6), 0); add(pole(q, V(-1.75f, 2.7f, sz * 1.26f), V(1.10f, 5.6f, sz * 1.0f), .07f, 7), 0); }
  for (float sx : {-1.f, 1.f}) { add(pole(q, V(sx * 1.76f, 2.6f, -1.3f), V(sx * 1.76f, 2.6f, 1.3f), .09f, 8), 0); add(box(q - V(sx * .42f, 8.85f, 0), V(.16f, .17f, 1.25f), .02f), 0); }
  add(box(q - V(0, 8.72f, -.72f), V(1.05f, .15f, .13f), .02f), 0); add(box(q - V(0, 8.72f, .72f), V(1.05f, .15f, .13f), .02f), 0);
  { v3 w = q - V(0, 9.05f, 0); float rr = len2(w.x, w.y); add(len2(rr - .72f, fmaxf(fabsf(w.z) - .05f, 0)) - .055f, 1); float a = atan2f(w.y, w.x), sp = fabsf(fr(a / 1.0472f + .15f) - .5f) * 1.0472f * rr; add(fmaxf(len2(sp, w.z) - .032f, rr - .72f), 1); add(cylZ(w, .09f, .55f), 1); }
  // the shaft's rim: logs laid square, notched over each other
  for (float s : {-1.f, 1.f}) { add(pole(q, V(-1.95f, .16f, s * 1.45f), V(1.95f, .16f, s * 1.45f), .17f, 9), 0); add(pole(q, V(s * 1.55f, .34f, -1.8f), V(s * 1.55f, .34f, 1.8f), .16f, 10), 0); }
  return d; }
static float cart(v3 p, int &iron) { iron = 0; float t = .5f + .42f * (p.y - .1f); float o = fmaxf(fmaxf(fabsf(p.x) - .62f - .10f * p.y, fabsf(p.z) - .36f - .16f * p.y), fabsf(p.y - .33f) - .33f), in = fmaxf(fmaxf(fabsf(p.x) - .57f - .10f * p.y, fabsf(p.z) - .31f - .16f * p.y), .06f - p.y); (void)t; float d = fmaxf(o, -in); for (float x : {-.45f, .45f}) { float e = fmaxf(fmaxf(o - .018f, -o + -.0f - .01f), fabsf(p.x - x * (1 + .1f * p.y)) - .035f); if (e < d) { d = e; iron = 1; } } float rm = fmaxf(fmaxf(o - .025f, -in - .02f), fabsf(p.y - .63f) - .03f); if (rm < d) { d = rm; iron = 1; }
  for (float x : {-.36f, .36f}) for (float z : {-.34f, .34f}) { v3 w = p - V(x, -.10f, z); float r = len2(w.x, w.y); float e = fmaxf(r - .17f, fabsf(w.z) - .028f); e = fminf(e, fmaxf(r - .20f, fabsf(w.z - (z > 0 ? -.02f : .02f)) - .012f)); if (e < d) { d = e; iron = 1; } } float ax = fminf(box(p - V(0, -.06f, -.26f), V(.66f, .05f, .05f)), box(p - V(0, -.06f, .26f), V(.66f, .05f, .05f))); if (ax < d) { d = ax; iron = 0; } return d; }
static float railX(float z) { return CART.x + .75f - .9f * ss(12.5f, 10, z) - 7.0f * sq(ss(11.5f, 17.5f, z)); }
struct Lp { v3 p; float r, s; }; static const Lp ORES[] = {{{1.75f, .10f, 10.9f}, .17f, 1}, {{1.45f, .07f, 10.6f}, .11f, 2}, {{2.15f, .07f, 11.2f}, .12f, 3}, {{1.95f, .05f, 10.45f}, .08f, 4}, {{1.55f, .16f, 11.35f}, .16f, 5}, {{2.5f, .05f, 10.8f}, .07f, 6}, {{-6.0f, .12f, 14.4f}, .2f, 7}, {{-5.5f, .08f, 14.1f}, .13f, 8}, {{-.4f, .06f, 10.9f}, .09f, 9}, {{11.2f, .2f, 14.0f}, .32f, 10}, {{3.1f, .10f, 12.3f}, .16f, 11}};
static float ladderD(v3 p, v3 a, v3 b, float w) { v3 d = nrm(b - a); float l = len(b - a), u = clampf(dot(p - a, d), 0, l); v3 q = p - a - d * u; float f = len2(fabsf(q.x) - w, len2(q.y, q.z)) - .042f; float s = u / .34f, i = roundf(s), h = h1((int)i, 7); if (h > .08f) f = fminf(f, fmaxf(len2((s - i) * .34f + .10f * (h - .5f) * q.x, len2(q.y, q.z)) - .026f, fabsf(q.x) - w - .05f)); return fmaxf(f, fabsf(dot(p - a, d) - l * .5f) - l * .5f - .03f); }
static float floorY(v3 p) { float n = .05f * ns(V(p.x * .4f, 0, p.z * .4f)), h = 0; Block b = paving(p.x + .3f * p.z, p.z, 1.9f, 3.1f, .9f, 12); n += b.out * .6f; h = n; h += .9f * sq(ss(2.8f, 0, face(V(p.x, .8f, p.z)))) * (.5f + .5f * ns(V(p.x * .6f, 1, p.z * .6f)) + .3f); h += .55f * sq(ss(3.6f, 0, p.x + 14.2f)) + .55f * sq(ss(3.6f, 0, 14.f - p.x)); return h; }
static float snowY(float x, float z, float y) { float k = ss(4.2f, 1.2f, len2((x + 8.2f) / 1.4f, (z - 15.4f))) + .75f * ss(-.1f, .5f, ns(V(x * .33f, 8, z * .5f)) - .10f * (x - 1)); return -.06f + sat(k) * (.10f + drift(x, z, y, {.8f, .6f}, .26f, 9)); }
static H map(v3 p) { H h = {99, 0}; int ir;
  if (VIS & 4) { // the near pit prop with its head-beam and icicles at the left; a shoulder of black glass at the lower right
    if (p.z < 5.6f) { v3 q = p - V(-2.98f, 0, 3.95f); float d = pole(p, V(-3.02f, -.3f, 3.95f), V(-2.93f, 2.62f, 3.95f), .20f, 3); float al, b = timber(p, V(-5.2f, 2.68f, 3.9f), V(-1.25f, 2.76f, 3.98f), .34f, .30f, 0, 1, 2, al); d = fminf(d, b); d = fminf(d, timber(p, V(-2.95f, 1.75f, 3.95f), V(-2.05f, 2.62f, 3.97f), .16f, .16f, 0, 0, 4, al)); (void)q; put(h, d * .85f, 2000 + FPROP);
      if (p.y > 1.6f) put(h, icicles(p, V(-4.f, 2.56f, 3.78f), V(-1.45f, 2.60f, 3.82f), .13f, .5f, 3), 2000 + ICICLE);
      v3 pc = p - V(0, .03f, 0); if (p.y > 2.7f) { float c = fmaxf(box(rotZ(p - V(-3.2f, 2.88f, 3.94f), -.02f), V(1.9f, .05f, .17f), .05f), .0f + -1) + .03f * ns(p * 4); put(h, c * .8f, 2000 + SNOW); } (void)pc;
      float g = ell(p - V(2.95f, -.30f, 3.95f), V(1.2f, 1.02f, .75f)); if (g < .5f) { Crust c = crustPlates(p, .36f, 5); g = (g - c.out * .9f) * .7f; } else g -= .2f; put(h, g, 2000 + GLASS); } else put(h, p.z - 5.f, 2000 + GLASS);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    float fa = face(p), a = air(p); float cav = 9, rim = 9; if (p.z > 17.5f && p.y > 4 && p.y < 7.6f) for (auto &c : AD) { float r, d = adit(p, c, r); cav = fminf(cav, d); rim = fminf(rim, r); }
    if (p.z > 16.f && p.y > 5.2f && p.x > 4.5f && p.x < 11.5f) { float r, d = adit(p, V(7.9f, 5.9f, 18.75f), r, 1.55f); cav = fminf(cav, d * 1.55f); rim = fminf(rim, r * 1.55f); }
    if (a > 1.6f) put(h, a - 1.05f, ICE); else { v3 q = onto(air, p, a); float o = relief(q); float w, cd = crackD(q, w); if (cd < w * 3 + .2f) o -= .55f * ss(w, w * .35f, cd) * ss(.02f, .06f, w) - .10f * ss(w * 3 + .1f, w, cd); float d = (a - o) * .82f; float ld = box(V(p.x + 1.1f, p.y - 4.35f, p.z - fmaxf(p.z, 19.5f)), V(6.6f, .22f, .1f)); (void)ld; if (d < -cav) { put(h, -cav, HOLLOW); } else put(h, d, ICE); }
    put(h, rim, WOOD); if (p.z > 17 && p.y > 5.5f && p.y < 7.6f) { for (auto &c : AD) { v3 q = p - c - V(1.12f, 2.12f, -.50f); float l = len(q + V(0, .3f, 0)); if (l > .8f) { put(h, l - .55f, LANT); continue; } int pt; float d = lantern(q * (1 / 1.55f), pt) * 1.55f; put(h, d, pt ? PANE : LANT); } } else put(h, fmaxf(fmaxf(17.f - p.z, 0), fmaxf(5.5f - p.y, p.y - 7.6f)) + .15f, LANT);
    if (p.z > 17 && p.y > 4.4f && p.y < 7.f) for (int i = 0; i < 3; i++) { v3 q = p - AD[i] - V(-.62f + .1f * i, 2.05f, .15f); if (len(q + V(0, 1, 0)) > 1.6f) { put(h, len(q + V(0, 1, 0)) - 1.3f, HIDE); continue; } float f; put(h, hanging(q, .22f, 1.75f, .05f, .2f, i + 3.f, f), HIDE); }
    if (p.y > 7) { float r = roofD(p); if (r < 1.2f) r = (r - iceWall(p, UP, .9f, .5f, 3, .7f) * ss(1.2f, .4f, r)) * .75f; else r -= .55f; put(h, r, ROOFICE); put(h, 22 - p.y, SKY); } else put(h, 7.5f - p.y, ROOFICE);
    // the floor and the shaft in it
    if (p.y < 1.7f) { float f = p.y - floorY(p); v3 q = p - HF; float sh = fmaxf(fabsf(q.x) - 1.42f, fabsf(q.z) - 1.32f); f = fmaxf(f, -fmaxf(sh, -3.f - p.y)); put(h, f * .8f, FLOOR); if (sh > .4f) put(h, (p.y - snowY(p.x, p.z, p.y)) * .7f, SNOW); if (sh < .1f) put(h, p.y + 1.1f, HOT); } else put(h, p.y - .9f, FLOOR);
    float fl = flow(p); if (fl < .7f) { Crust c = crustPlates(p, .95f, 2); float up = ss(1.2f, 2.4f, p.y); v3 dn = nrm(V(0, up, 1 - up + .05f)); fl = (fl - c.out * (1.1f - .75f * up) - .17f * up * ropy(V(p.x * .4f, p.y - .75f * sq(p.x - 7.85f) + .25f * ns(p * .9f), p.z * .4f), V(0, 1, 0), .62f + .2f * ns(V(1, p.y * .4f, 2))) - cups(V(p.x, p.y * .3f, p.z), .62f, 1.f, .16f * up) + .10f * mixf(streams(p, V(0, 0, 1), .62f, 3), streams(p, V(0, 1, 0), .62f, 3), up)) * .60f; (void)dn; } else fl -= .35f; put(h, fl, GLASS);
    { float d = headframe(p, ir); put(h, d * .9f, ir ? IRON : WOOD); v3 q = p - HF; if (len2(q.x, q.z) < 1.6f && p.y < 9.2f) { for (int s = 0; s < 2; s++) { v3 c = V(q.x - (s ? -.72f : .72f), q.y, q.z); float bot = s ? -.8f : 3.05f, y = 9.05f - q.y; if (q.y > bot) { float ss_ = .17f, u = y / ss_, i = floorf(u), v = (u - i - .5f) * ss_, x = c.x, z = c.z; if ((int)i & 1) std::swap(x, z); put(h, (len2(len2(x, fmaxf(fabsf(v) - ss_ * .26f, 0)) - ss_ * .29f, z) - ss_ * .12f) * .8f, CHAIN); } }
        v3 b = rotZ(q - V(.72f, 2.55f, 0), .06f); float r = len2(b.x, b.z), R = .40f + .12f * b.y; float e = fmaxf(fmaxf(fabsf(r - R) - .022f, fabsf(b.y) - .36f), -9.f); e = fminf(e, fmaxf(r - R, fabsf(b.y + .33f) - .03f)); e = fminf(e, len2(len2(b.x, b.y - .34f) - .41f, b.z) - .016f + (b.y < .3f ? 1 : 0)); put(h, e, IRON); } }
    // the walk along the galleries, on brackets, with its ladder
    if (p.y > 3.2f && p.y < 6.5f && p.z > 17.5f) { float zf = 19.35f; float bx = clampf(p.x, -7.4f, 5.3f), seg = 1.55f; float pl = fr(p.x / .30f), i = floorf(p.x / .30f), hh = h1((int)i, 3); float dk = box(V(p.x - bx, p.y - 4.55f - .015f * hh, p.z - zf - .45f - .05f * hh), V(.0f, .035f, .62f), 0); if (hh > .93f || (p.x > .7f && p.x < 1.5f)) dk = fmaxf(dk, .25f); dk = fmaxf(dk, .012f - fminf(pl, 1 - pl) * .30f); put(h, dk * .9f, WOOD); float cx = clampf(roundf(p.x / seg), -5, 3) * seg; v3 q = V(p.x - cx, p.y, p.z); put(h, box(q - V(0, 4.42f, zf + .5f), V(.07f, .075f, .75f), .01f), WOOD); put(h, cone(q, V(0, 4.36f, zf - .02f), V(0, 3.35f, zf + 1.2f), .06f, .06f), WOOD); put(h, cone(q, V(0, 4.5f, zf - .08f), V(.03f * sinf(cx * 3), 5.45f, zf - .10f), .045f, .04f), WOOD); float lx = clampf(p.x, -7.4f, 5.f); if (!(p.x > .5f && p.x < 1.8f)) put(h, len2(len2(p.y - 5.36f - .04f * sinf(p.x * 2), p.z - zf + .10f), p.x - lx) - .038f, WOOD);
      put(h, icicles(p, V(-7.3f, 4.46f, zf - .15f), V(.4f, 4.46f, zf - .15f), .24f, .6f, 4), ICICLE); }
    else put(h, fmaxf(fmaxf(3.2f - p.y, p.y - 6.5f), 17.5f - p.z) + .12f, WOOD);
    if (fabsf(p.x + 5.05f) < .8f && p.z > 17 && p.y < 5.9f) put(h, ladderD(p, V(-5.05f, -.1f, 18.35f), V(-5.05f, 5.55f, 19.15f), .27f), WOOD); else put(h, fmaxf(fmaxf(fabsf(p.x + 5.05f) - .8f, 17.f - p.z), p.y - 5.9f) + .12f, WOOD);
    if (p.y > 6.f && p.x < 6) put(h, icicles(p, V(-6.f, 9.55f, 19.4f), V(6.2f, 9.9f, 19.6f), .42f, 1.7f, 7), ICICLE);
    if (p.y < .4f) { float x = p.x - railX(p.z), s = 1 / sqrtf(1 + sq((railX(p.z + .1f) - railX(p.z - .1f)) / .2f)); float r = fmaxf(len2((fabsf(x) - .32f) * s, p.y - .10f) - .030f, fmaxf(9.6f - p.z, p.z - 15.2f)); put(h, r * .8f, IRON); float tz = fr(p.z / .62f) - .5f; float t = fmaxf(fmaxf(fabsf(tz) * .62f - .075f, fabsf(p.y - .035f) - .035f), fmaxf(fabsf(x) * s - .52f, fmaxf(9.7f - p.z, p.z - 15.f))); put(h, t * .8f, WOOD); } }
  if (VIS & 2) { v3 q = p - CART - V(0, .52f, 0); if (len(q) < 1.6f) { q = rotZ(rotY(q, -.42f), -1.18f); float d = cart(q - V(0, -.22f, 0), ir); put(h, d * .9f, 1000 + (ir ? IRON : WOOD)); } else put(h, len(q) - 1.25f, 1000 + WOOD);
    if (p.z < 15.5f && p.y < 1) for (auto &o : ORES) { v3 r = p - o.p; float l = len(r); if (l > .8f) { put(h, l - o.r - .15f, 1000 + ORE); continue; } put(h, iceLump(r, V(o.r, o.r * .8f, o.r * .9f), o.s), 1000 + ORE); } else put(h, fmaxf(p.z - 14.8f, p.y - .7f) + .2f, 1000 + ORE);
    { v3 a = V(-2.2f, .05f, 10.4f), b = V(-1.25f, .09f, 10.7f); float d = cone(p, a, b, .024f, .02f); put(h, d, 1000 + WOOD); v3 q2 = rotY(p - b, .3f); float x = q2.z; put(h, fmaxf(len2(q2.x, q2.y - .10f * (.09f - x * x) * 4 + .03f) - .03f * (1 - fabsf(x) / .36f), fabsf(x) - .34f) * .8f, 1000 + IRON); } }
  return h; }
static v3 volume(v3 p, float &k) { k = 0; v3 c = {0, 0, 0}; auto add = [&](v3 col, float a) { if (a > .001f) { c = c + col * a; k += a; } };
  v3 cold = V(.42f, .54f, .62f), fire = V(1.05f, .46f, .13f); add(mix3(fire, cold, ss(.2f, 4.5f, p.y)), .42f * steamAt(p, HF + V(-.1f, -.5f, 0), 1.0f, 1.7f, 8.f, .8f, 2)); add(mix3(fire, cold * .8f, ss(4.f, 9.f, p.y)), .30f * steamAt(p, V(8.6f, 1.5f, 18.6f), 1.2f, 2.0f, 9.f, -.6f, 5)); add(cold, .5f * steamAt(p, V(-1.4f, crackY(-1.4f), 19.9f), .15f, .7f, 3.f, .3f, 7)); add(mix3(fire, cold, ss(.1f, 1.3f, p.y)), .8f * steamAt(p, V(1.8f, 0, 10.9f), .2f, .45f, 2.2f, .3f, 9));
  add(mix3(V(.13f, .21f, .28f), V(.30f, .17f, .10f), ss(1, 9, p.x)), .010f * ss(8, 20, p.z) * (1 + .6f * ns(p * V(.4f, .8f, .4f)))); return k > 0 ? c * (1 / k) : c; }
static const Lamp LAMPS[] = {
  {{7.4f, 4.6f, 15.6f}, {1.f, .50f, .17f}, 5.0f, 17, 1},       // the flow
  {{7.f, 1.6f, 13.2f}, {1.f, .46f, .14f}, 1.6f, 9, 1},          // its foot
  {{-8.6f, .3f, 16.6f}, {1.f, .48f, .15f}, 2.8f, 7.5f, 0},     // up the shaft
  {{5.0f, 6.4f, 19.7f}, {1.f, .66f, .32f}, 1.7f, 5, 0}, {{-1.65f, 6.3f, 19.9f}, {1.f, .66f, .32f}, 1.6f, 5, 0}, {{-5.1f, 6.2f, 18.4f}, {1.f, .66f, .32f}, 1.5f, 5, 0},   // the galleries
  {{-8.5f, 8.f, 13.6f}, {.70f, .86f, .96f}, 3.6f, 20, 1},      // day in the hoist-way
  {{-1.5f, 3.6f, 2.2f}, {.52f, .64f, .74f}, .85f, 17, 0},       // what follows us in
};
#define NLAMP 8
static void timb(Sf &s, float u, float v, float seed, float char_, float rime_) { if (char_ > .5f) charWood(s, V(u, v, s.p.z), .5f * ss(.6f, 1, char_)); else oldWood(s, u, v, seed, hex(0x3b2b1f), hex(0x6e5439)); if (rime_ > 0) rimed(s, rime_, V(-.2f, 0, -.4f)); }
static void surf(Sf &s) { int id0 = s.id; bool fore = s.id >= 2000; s.id %= 1000; v3 p = s.p;
  if (s.id == ICE || s.id == ROOFICE) { v3 q = s.id == ICE ? onto(air, p, air(p)) : p; iceSurf(s, q, UP, s.id == ICE ? YT : .9f, 1.25f, .48f + .25f * ss(3, 0, p.y), .85f, 6); float w, cd = crackD(q, w); if (s.id == ICE && w > 0) { float hot = ss(-3.5f, 5.f, p.x); if (!ember(s, cd, w * .62f, 1.1f * hot) && cd < w * 1.6f && hot < .5f) { s.al = mix3(s.al, V(.84f, .91f, .95f), .8f * ss(w * 1.6f, w * .4f, cd)); } s.ln = fmaxf(s.ln, .7f * ss(.05f, .015f, fabsf(cd - w)) * (w > .02f)); }
    if (s.id == ICE && p.y > 5.7f && p.y < 6.5f && p.x > -4.9f && p.x < -3.7f + .0f) { }
    float r = len2(p.x - 7.8f, p.z - 18.4f) + .9f; s.al = mix3(s.al, V(.09f, .08f, .08f), .75f * ss(4.2f, 1.6f, r) * ss(-.5f, .3f, ns(p * .9f)));
    if (s.id == ICE) { float x0 = p.x + 1.15f, y0 = p.y - 5.75f; if (x0 > 0 && x0 < 2.1f && fabsf(y0) < .30f) { float u = x0 / .105f; int i = (int)floorf(u), g = i % 6; float st = g < 4 ? fabsf(fr(u) - .5f + .12f * ns(V(i, y0 * 5, 0))) * .105f : 9; if (fabsf(y0) > .22f + .05f * h1(i, 9)) st = 9; float v = fabsf(y0 - (fr(u / 6) * 6 / 4 - .5f) * .32f) * .8f; if (g > 3 || fr(u / 6) * 6 > 4.1f) v = 9; st = fminf(st, v); s.ln = fmaxf(s.ln, .9f * ss(.022f, .008f, st)); } } }
  else if (s.id == HOLLOW) { float dep = p.z - (p.x < -4.4f ? AD[0].z : p.x < .5f ? AD[1].z : p.x < 5.8f ? AD[2].z : 18.6f); s.al = mix3(V(.17f, .10f, .07f), V(.10f, .07f, .06f), .5f + .5f * ns(p * 3)); float near = 9; int w = 0; for (int i = 0; i < 3; i++) { float d = fabsf(p.x - AD[i].x); if (d < near) near = d, w = i; } float k = w == 0 ? .35f : 1.f; s.gv = V(1.15f, .43f, .10f) * (k * (.05f + .95f * sq(ss(.0f, 2.7f, dep))) * (.8f + .3f * ns(p * 2.4f))); }
  else if (s.id == PANE) { s.al = V(1, .82f, .46f); s.em = V(.03f, .03f, .03f); } else if (s.id == LANT) { s.al = V(.13f, .13f, .14f); s.wet = .5f; } else if (s.id == HIDE) { s.al = hex(0x5b4a38) * (1 + .3f * ns(p * 7)); rimed(s, .5f, V(0, 0, -.4f)); }
  else if (s.id == HOT) { s.al = V(1, .55f, .16f) * (.8f + .3f * ns(p * 2)); s.em = V(.02f, .02f, .02f); }
  else if (s.id == FLOOR) { Block b = paving(p.x + .3f * p.z, p.z, 1.9f, 3.1f, .9f, 12); iceSurf(s, p, UP, .5f, .9f, .75f, .25f, 8); s.al = mix3(s.al * .8f, V(.17f, .18f, .19f), .55f + .3f * ns(p * 1.4f)); s.gv = s.gv * .55f; s.ln = fmaxf(s.ln, .8f * ss(.03f, .008f, b.edge)); s.wet = .8f; s.gl = 40; if (ns(p * 4.f) > .45f) s.al = V(.10f, .10f, .11f); float r = len2(p.x - HF.x, p.z - HF.z); s.gv = s.gv + V(.8f, .28f, .06f) * (.5f * ss(2.6f, 1.5f, r) + (p.y < -.2f ? .7f : 0)); }
  else if (s.id == SNOW) { snowSurf(s, fore ? 0 : .30f + .5f * ss(2, 8, p.x)); }
  else if (s.id == GLASS) { Crust c = crustPlates(p, fore ? .36f : .95f, fore ? 5 : 2); glassSurf(s, c.h); float hot = fore ? .85f * ss(-.1f, .4f, ns(p * 1.5f)) : (.55f + .55f * ss(1.f, 6.5f, p.y)) * ss(-.55f, .25f, ns(p * .75f) + .35f * ss(1, 5, p.y)); ember(s, c.seam, (fore ? .018f : .040f) * (.5f + .8f * h1((int)(c.h * 999))), fore ? hot * ss(.05f, .45f, ns(p * .9f + V(4, 0, 0))) : hot * ss(2.6f, 1.4f, p.y) * ss(-.1f, .4f, ns(p * .5f + V(0, 0, 3)))); if (!fore) { float up = ss(1.2f, 2.4f, p.y), st = mixf(streams(p, V(0, 0, 1), .62f, 3), streams(p, V(0, 1, 0), .62f, 3), up);   /* two ways of running, mixed: one direction that turned with height shredded the slope */ float h = st * (.55f + .5f * ss(.5f, 7.5f, p.y)) + .35f * ss(7.4f, 8.6f, p.y); if (h > .14f) ember(s, 1 - h, 1, 1.15f); else s.gv = s.gv + V(.5f, .15f, .03f) * h; } if (!fore && s.n.y > .8f && p.x < 6.2f && p.z < 14.5f) rimed(s, .5f, V(0, 0, 0)); }
  else if (s.id == WOOD) { if (id0 >= 1000) { v3 q = rotZ(rotY(p - CART - V(0, .52f, 0), -.42f), -1.18f); float f = fr(q.y / .19f); if (len(q) < 1.4f) { timb(s, q.x, q.y + q.z * .3f, floorf(q.y / .19f), 0, .15f); s.ln = fmaxf(s.ln, .8f * ss(.06f, .02f, fminf(f, 1 - f))); } else timb(s, p.x, p.z, 2, 0, .2f); } else { bool hf = p.x < -5.8f && p.y < 10; float c = hf ? ss(1.6f, .2f, p.y) : 0; if (p.x > 5.5f) c = 1; for (auto &a : AD) { float r = len(p - a - V(0, 1.1f, 0)); if (r < 1.7f) c = fmaxf(c, (p.z > a.z - .32f ? .9f : .3f)); } c = fmaxf(c, ss(3.f, 1.2f, len(p - V(6.3f, 5, 19.6f)))); timb(s, fabsf(s.n.y) > .7f || p.y > 8.4f || (p.y > 4.3f && p.y < 4.7f) ? p.x : p.y, fabsf(s.n.x) > .6f ? p.z : p.x, floorf(p.x * 2), c, .55f * ss(5, -4, p.x)); if (p.y > 4.5f && p.y < 4.65f && p.z > 19) { float pl = fr(p.x / .30f); s.ln = fmaxf(s.ln, .8f * ss(.07f, .02f, fminf(pl, 1 - pl))); } } }
  else if (s.id == FPROP) { timb(s, p.y > 2.5f ? p.x : p.y, p.y > 2.5f ? p.y : p.x, 4, 0, .75f); }
  else if (s.id == IRON || s.id == CHAIN) { s.al = V(.17f, .17f, .18f) * (1 + .35f * ns(p * 9)); if (ns(p * 5) > .2f) s.al = V(.27f, .18f, .13f); s.wet = .6f; s.gl = 26; rimed(s, .30f * ss(4, -5, p.x), V(-.2f, 0, -.4f)); }
  else if (s.id == ORE) { Crust c = crustPlates(p + V(0, p.x, 0), .13f, 3); s.al = mix3(V(.13f, .12f, .13f), V(.24f, .22f, .23f), c.h); s.wet = .5f; ember(s, c.seam, .014f, .85f * ss(-.2f, .3f, ns(p * 3.f))); rimed(s, .35f, V(0, 0, 0)); }
  else if (s.id == ICICLE) icicleSurf(s);
  else if (s.id == SKY) { s.al = V(.66f, .78f, .86f); s.em = V(.01f, .01f, .01f); s.sky = 1; }
  s.id = id0; }
#include "main.h"
