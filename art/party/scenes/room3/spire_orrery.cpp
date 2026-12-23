// World XI, the Stilled Spire: THE ORRERY DOME. Second drawing, 2026-12-23, from its description (bg_spire_orrery.js, first edition, in git).
// The observatory's great round hall, 29 m across: a drum of cut stone 5.6 m high, a gallery round it full of the wheels that turned the dome, and
// over it the dome itself, stone between brass-shod ribs that run together at the crown. The observing slit stands open on a stopped night; its one
// shaft of light falls on the orrery's brass sun in the middle of the hall. The worlds hang on their arms round it as they were when the hour stopped.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "surf.h"
#include "cold.h"
#include "clockwork.h"
#define SKY_ID 9
enum { WALL = 1, WATER, FLOOR, DOME, RIB, LEDGE, BRASS, IRON, SKYN = 9, PLINTH, BENCH, SNOW, ICICLE, ROPEID, GLOBE, HUB, FPIER, FRIM };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.4f
#define FARZ 46.f
#define SUN_DIR V(.012f, .86f, .50f)
#define SUN_TOP 15.5f
#define SUN_SOFT 14.f
#define SUNHIT(p) (fabsf((p).x + .012f * (15.f - (p).y)) < 1.25f)
#define STEP .74f
#define GBOX -12.f, 12.f, -.4f, 14.f, 2.4f, 23.f
#ifndef GCELL
#define GCELL .08f
#endif
#define SHAFT 1
#define SHAFT_Z0 9.f
#define SHAFT_Z1 20.f
static const Round T = {0, 10.5f, 11.6f}; static const float Y0 = 4.55f, YG = 3.38f; static const v3 OC = {.35f, -.25f, 12.4f};
static float shaftat(v3 p) { return p.y > 0 ? .55f + .4f * ns(p * V(1.2f, .5f, 1.2f)) : 0; }
static void setup() {}
static float slit(v3 p) { return p.z > T.cz && p.y > Y0 + 1.2f ? fabsf(p.x) - 1.05f - .05f * ns(p) : 9; }
struct Pl { float a, y, R, r; int k; }; static const Pl PLS[] = {{-1.95f, 4.95f, 2.35f, .52f, 0}, {-2.6f, 4.35f, 1.45f, .22f, 1}, {1.35f, 4.20f, 1.35f, .18f, 1}, {1.75f, 4.62f, 4.55f, .46f, 2}, {-1.25f, 4.72f, 4.85f, .30f, 1}, {.55f, 4.45f, 3.3f, .32f, 1}};
static float orrery(v3 p, int &id) { v3 q = p - OC; id = BRASS; float r = len2(q.x, q.z); if (r > 6.1f || q.y > 6.4f) return fmaxf(r - 5.7f, q.y - 6.1f); float d = 9; auto add = [&](float e, int i) { if (e < d) { d = e; id = i; } }; int pt;
  { float a = atan2f(q.x, q.z), k = 6.28318f / 8, aa = (fr(a / k + .5f) - .5f) * k, fl = r * cosf(aa); for (int i = 0; i < 3; i++) add(fmaxf(fl - (1.25f - .22f * i), fabsf(q.y - .11f - .22f * i) - .11f), PLINTH); add(fmaxf(fl - .62f, fabsf(q.y - .95f) - .32f), PLINTH); add(fmaxf(fl - .72f, fabsf(q.y - 1.28f) - .045f), PLINTH); }
  add(turned(q - V(0, 1.3f, 0), .095f, 3.35f), BRASS); add(wheel(rotX(q - V(0, 3.62f, 0), 1.5708f), .62f, 36, .045f, 6, .2f, pt), BRASS); add(wheel(rotX(q - V(0, 3.86f, 0), 1.5708f), .44f, 26, .04f, 5, .5f, pt), BRASS); add(wheel(rotX(q - V(0, 4.08f, 0), 1.5708f), .32f, 20, .035f, 5, .8f, pt), BRASS); add(ell(q - V(.04f, 3.75f, .03f), V(.22f, .15f, .20f)) + .02f * ns(q * 9), HUB);
  { v3 s = q - V(0, 5.05f, 0); add(len(s) - .42f, GLOBE); float a = atan2f(s.y, s.x), rr = len2(s.x, s.y), k = 6.28318f / 16, i = floorf(a / k), t = fabsf(fr(a / k) - .5f) * k * rr, L = ((int)i & 1) ? .86f : .70f; add(fmaxf(fmaxf(t - .035f * (1 - (rr - .4f) / (L - .4f)), fabsf(s.z) - .018f), fmaxf(rr - L, .38f - rr)) * .8f, BRASS); add(cylY(q - V(0, 4.62f, 0), .06f, .14f, .01f), BRASS); }
  for (auto &w : PLS) { v3 c = V(sinf(w.a) * w.R, w.y, cosf(w.a) * w.R); float ya = 3.62f + .24f * (w.R < 2 ? 2 : w.R < 4 ? 1 : 0); v3 f = V(c.x, ya, c.z); add(cone(q, V(-.28f * f.x / w.R * 1.6f, ya, -.28f * f.z / w.R * 1.6f), f, .034f, .022f), BRASS); add(cone(q, f, c, .018f, .018f), BRASS); add(cylY(q - f, .05f, .05f), BRASS); add(globe(q - c, w.r, .35f), GLOBE); if (w.k == 2) add(hoop(rotZ(rotX(q - c, .35f), -.22f), w.r * 1.75f, w.r * .30f, .012f), HUB); if (w.k == 0) { v3 m = c + V(.62f, .16f, -.18f); add(cone(q, c, m, .010f, .010f), BRASS); add(len(q - m) - .12f, GLOBE); }
    add(hoop(q - V(0, w.y - .0f, 0), w.R, .014f, .014f), BRASS); }
  { v3 c = V(sinf(-1.95f) * 2.35f, 0, cosf(-1.95f) * 2.35f); add(turned(q - c, .035f, 3.6f), BRASS); add(cylY(q - c, .24f, .03f, .01f), BRASS); } return d; }
static H map(v3 p) { H h = {99, 0}; { float o = p.y < Y0 ? -rWall(T, p) : -domeIn(T, p, Y0); if (o > 1.3f) return {o - .9f, WALL}; }   // outside: nothing there
  int id, pt;
  if (VIS & 4) { if (p.z < 5.8f) { // the near rim of the dome over us, hung with ice; the iron pier of the telescope at the left; shutter chains at the right
      float y = 3.02f + .030f * sq(p.x); put(h, fmaxf(y - p.y, fabsf(p.z - 4.1f) - .5f) * .95f, 2000 + FRIM); put(h, len2(y - p.y + .02f, p.z - 3.66f) - .05f, 2000 + BRASS); if (p.y > 2) { float x = p.x; int i = (int)floorf(x / .16f); float k = h1(i, 4), l = .08f + .36f * k * k * k, yy = 3.02f + .030f * sq((i + .5f) * .16f); v3 q = V((fr(x / .16f) - .5f) * .16f, p.y - yy, p.z - 3.72f); float t = clampf(-q.y / l, 0, 1); if (h1(i, 6) > .3f) put(h, fmaxf(len2(q.x, q.z) - .030f * powf(1 - t, 1.2f) - .001f, fmaxf(-q.y - l, q.y - .04f)) * .7f, 2000 + ICICLE); }
      v3 q = p - V(-3.86f, 0, 4.3f); put(h, cylY(q - V(0, 1.2f, 0), .30f, 1.75f, .03f), 2000 + FPIER); for (float yy : {.3f, 1.2f, 2.1f}) put(h, cylY(q - V(0, yy, 0), .34f, .05f, .015f), 2000 + FPIER); { v3 w = rotY(q - V(.36f, 1.62f, -.1f), .9f); put(h, len2(len2(w.x, w.y) - .30f, w.z) - .024f, 2000 + BRASS); put(h, fmaxf(fabsf(len2(w.x, w.y) - .24f) - .035f, fabsf(w.z) - .008f), 2000 + BRASS); put(h, fmaxf(fminf(fabsf(w.x), fabsf(w.y)) - .012f, fmaxf(len2(w.x, w.y) - .3f, fabsf(w.z) - .012f)), 2000 + BRASS); }
      put(h, chain(p, V(3.52f, 3.2f, 4.3f), V(3.60f, -.2f, 4.4f), .055f, .011f, 0), 2000 + IRON); put(h, chain(p, V(3.86f, 3.2f, 4.5f), V(3.30f, -.2f, 4.6f), .055f, .011f, 0), 2000 + IRON); } else put(h, p.z - 5.3f, 2000 + FRIM); if (VIS == 4) return h; }
  if (VIS & 1) { float w = rWall(T, p), a = rAng(T, p), u = a * T.R;
    if (p.y < Y0 + .4f) { if (w < .6f) { Block b = ashlar(u, p.y, .46f, 1.25f, .5f, 3); put(h, (w - b.out * 1.2f) * .85f, WALL); } else put(h, w - .4f, WALL); }
    if (p.y > Y0 - .8f) { float dm = domeIn(T, p, Y0); if (dm < .7f) { Shell s = domeStone(T, p, Y0, 16, 4); float o = s.out; float d = dm - o, sl = slit(p); d = fmaxf(d, -sl); d = fmaxf(d, -dm - .5f); put(h, d * .85f, DOME); float rb = fmaxf(s.rib - .17f, fabsf(dm - .10f) - .13f); put(h, fmaxf(rb, -sl) * .85f, RIB); if (sl < 1) put(h, fmaxf(fabsf(sl - .06f) - .09f, fabsf(dm - .12f) - .2f) * .85f, RIB); } else put(h, dm - .4f, DOME); }
    // the gallery: a ledge on corbels, the wheels of the dome's drive standing on it, a cornice over them
    if (w < 1.5f && p.y > 2.2f && p.y < 5.3f) { put(h, fmaxf(w - .86f - .03f * ns(V(u, 0, 0)), fabsf(p.y - YG) - .09f) * .9f, LEDGE); put(h, fmaxf(w - .42f, fabsf(p.y - Y0 - .02f) - .12f) * .9f, LEDGE); put(h, fmaxf(w - .28f, fabsf(p.y - Y0 + .16f) - .07f) * .9f, LEDGE); float cu = roundf(u / 1.05f) * 1.05f; put(h, fmaxf(fabsf(u - cu) - .11f, fmaxf(w - .10f - .62f * ss(YG - .62f, YG - .08f, p.y), fmaxf(p.y - YG + .05f, YG - .72f - p.y))) * .8f, LEDGE);
      float gi = roundf(u / 1.72f); float R = .36f + .22f * h1((int)gi, 3), hh = h1((int)gi, 5); if (hh > .22f) { v3 q = onWall(T, p, (gi * 1.72f + .3f * (hh - .5f)) / T.R, YG + .10f + R); q.z += .42f + .2f * (hh - .5f); if (len2(q.x, q.y) < R + .5f) put(h, wheel(q, R, (int)(18 + R * 28), .045f, 5 + ((int)gi & 1), hh * 6, pt), BRASS); else put(h, .3f, BRASS); } put(h, fmaxf(len2(w - .46f, p.y - YG - .10f - .47f) - .035f, 0) + 0, IRON); } else put(h, fmaxf(w - 1.4f, fmaxf(2.2f - p.y, p.y - 5.3f)) + .12f, LEDGE);
    if (w < 1.2f && p.y > 2.2f && p.y < 4.8f) for (int s = 0; s < 2; s++) { float L = s ? .22f : .15f, y = s ? Y0 - .10f : YG - .08f, in = s ? .35f : .79f; int i = (int)floorf(u / L); float k = h1(i, 7 + s), l = .05f + .5f * k * k * k * k; v3 q = V((fr(u / L) - .5f) * L, p.y - y, w - in); float t = clampf(-q.y / l, 0, 1); if (h1(i, 9 + s) > .3f) put(h, fmaxf(len2(q.x, q.z) - .038f * powf(1 - t, 1.2f) - .002f, fmaxf(-q.y - l, q.y - .05f)) * .7f, ICICLE); }
    { Block f = paving(p.x, p.z, 1.05f, 1.45f, .5f, 6); float g = p.y - f.out * .8f, r = len2(p.x - OC.x, p.z - OC.z); if (fabsf(r - 3.9f) < .45f) g = p.y - .004f; put(h, g * .9f, FLOOR); }
    { float od = orrery(p, id); put(h, od * .92f, id); }
    // a bench under snow at the right; a fallen world and a pilgrim's staff at the left; dividers dropped at the front
    if (p.y < 1.5f && p.z < 13.5f) { v3 q = rotY(p - V(4.7f, 0, 11.4f), -.10f); float d = box(q - V(0, .52f, 0), V(1.25f, .045f, .24f), .012f); for (float x : {-1.f, 1.f}) d = fminf(d, box(q - V(x, .25f, 0), V(.07f, .25f, .20f), .012f)); put(h, d, BENCH); put(h, (box(q - V(.05f, .585f, 0), V(1.16f, .035f, .20f), .035f) + .012f * ns(p * 5)) * .85f, SNOW);
      v3 g = p - V(-5.1f, .40f, 11.6f); float gd = globe(g, .42f, .9f); { v3 k = rotZ(g, .5f); gd = fmaxf(gd, -fmaxf(fabsf(atan2f(k.x + .05f * ns(g * 8), -k.z) + .5f) * .30f - .10f + .05f * ns(g * 6.f), .34f - len(g))); gd = fminf(gd, fmaxf(len(g) - .36f, .30f - len(g))); } put(h, gd, GLOBE); put(h, cone(p, V(-4.4f, .06f, 11.7f), V(-2.7f, .05f, 11.3f), .022f, .018f), BENCH); put(h, len2(len2(p.x + 2.72f, p.y - .05f) - .06f, p.z - 11.3f) - .014f, BRASS);
      v3 e = p - V(3.05f, .03f, 5.9f); put(h, cone(e, V(0, .02f, 0), V(-.34f, 0, -.22f), .012f, .003f), BRASS); put(h, cone(e, V(0, .02f, 0), V(.30f, 0, -.28f), .012f, .003f), BRASS); put(h, len(e - V(0, .02f, 0)) - .024f, BRASS); } }
  return h; }
static const Lamp LAMPS[] = {
  {{.35f, 2.6f, 9.6f}, {.66f, .80f, .95f}, 3.0f, 19, 1},       // the light thrown back off the plinth and the floor
  {{.2f, 9.5f, 17.5f}, {.55f, .70f, .92f}, 3.4f, 17, 0},          // night in the slit
  {{-2.f, 4.5f, 2.f}, {.52f, .58f, .68f}, 1.5f, 28, 0},          // behind us
};
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0); float a = rAng(T, p), u = a * T.R;
  if (id0 == SKY_ID) { float x = -s.v.x / fmaxf(-s.v.z, .05f) * 652, y = -s.v.y / fmaxf(-s.v.z, .05f) * 652; s.al = mix3(V(.16f, .25f, .38f), V(.30f, .44f, .58f), ss(90, 300, y)) * (1 + .12f * ns(V(x * .03f, y * .02f, 1))); float cs = 13; int cx = (int)floorf(x / cs), cy = (int)floorf(y / cs); float hh = h1(cx, cy, 5); if (hh < .5f) { float d = len2(x - (cx + .2f + .6f * h1(cx, cy, 6)) * cs, y - (cy + .2f + .6f * h1(cx, cy, 7)) * cs); s.al = mix3(s.al, V(.92f, .96f, 1.f), ss(1.1f, .3f, d / (.5f + hh * 1.6f))); } s.sky = 1; }
  else if (s.id == WALL) { Block b = ashlar(u, p.y, .46f, 1.25f, .5f, 3); stoneSurf(s, b, V(u, p.y, 0), hex(0x363a44), hex(0x5a5f69), hex(0x5a5148), -1, 0, -9); struck(s, strike(V(u * .4f, p.y * .4f, 5), 1.8f), .02f, ss(1.5f, .3f, fabsf(u + 3.3f - .5f * ns(V(0, p.y * .6f, 0)))) * ss(-.2f, .3f, ns(p * .7f) + .2f)); rimed(s, .36f + .2f * ss(1.f, .2f, p.y), no); }
  else if (s.id == DOME) { Shell d = domeStone(T, p, Y0, 16, 4); v3 c = mix3(hex(0x30353f), hex(0x596070), d.h); if (d.h > .82f) c = mix3(c, hex(0x5f5048), .6f); s.al = c * (1 + .22f * fbm(p * 3.f, 3)); s.ln = .8f * ss(.022f, .006f, d.edge); s.wet = .2f; rimed(s, .34f, no); }
  else if (s.id == RIB || s.id == BRASS || s.id == HUB) { brassSurf(s, s.id == RIB ? .75f : .4f); if (s.id == HUB) { s.al = s.al * .7f; struck(s, strike(p, .3f), .012f, .9f); } if (s.id == BRASS) s.al = s.al * 1.7f; if (s.id == BRASS && len(p - OC - V(0, 3, 0)) < 2.f) struck(s, strike(p * V(1, .5f, 1), .4f), .010f, .8f * ss(0, .4f, ns(p * 1.1f))); rimed(s, .26f, no); }
  else if (s.id == GLOBE) { v3 c = p - OC - V(0, 5.05f, 0); if (len(c) < .5f) { s.al = V(.95f, .80f, .42f) * (1 + .15f * ns(p * 9)); s.wet = .8f; s.gl = 18; s.gv = V(.10f, .075f, .03f); rimed(s, .12f, no); } else { brassSurf(s, .3f); s.al = s.al * 1.7f; float m = fr(atan2f(p.x, p.z) * 6 + p.y * .3f); s.ln = fmaxf(s.ln, .25f * ss(.06f, .02f, fminf(m, 1 - m))); rimed(s, .26f, no); } }
  else if (s.id == LEDGE || s.id == PLINTH || s.id == FRIM) { float f = fr(u / 1.4f); s.al = mix3(hex(0x434852), hex(0x6a707a), .5f + .5f * ns(p * 1.3f)) * (1 + .18f * fbm(p * 4.f, 3)); if (s.id == LEDGE) s.ln = .7f * ss(.018f, .005f, fminf(f, 1 - f) * 1.4f); rimed(s, .55f, no); if (s.id == LEDGE && s.n.y > .7f) snowSurf(s); }
  else if (s.id == FLOOR) { Block b = paving(p.x, p.z, 1.05f, 1.45f, .5f, 6); stoneSurf(s, b, p, hex(0x363a43), hex(0x596069), hex(0x5c544a), -1, 0, -9); s.wet = .35f; float dx = p.x - OC.x, dz = p.z - OC.z, r = len2(dx, dz); if (fabsf(r - 3.9f) < .42f) { float q = fabsf(r - 3.9f), an = atan2f(dx, dz) / 6.28318f; s.ln = 0; brassSurf(s, .5f); s.al = s.al * 1.1f; if (q > .34f) s.ln = .5f * ss(.02f, .006f, fabsf(q - .36f)); float t = fr(an * 72), o = fr(an * 12); if (q < .33f && q > .22f) s.ln = fmaxf(s.ln, .8f * ss(.10f, .04f, fminf(t, 1 - t))); s.ln = fmaxf(s.ln, .8f * ss(.012f, .004f, fminf(o, 1 - o))); if (q < .2f) { s.al = hex(0x3a3f49) * (1 + .2f * ns(p * 6)); float g = fabsf(fr(an * 12) - .5f); int zi = (int)floorf(an * 12 + 24) % 12; float sx = (fr(an * 12) - .5f) * 2.04f, sy = r - 3.9f; float m = zi & 1 ? fabsf(sy - .10f * sinf(sx * 18)) : fminf(fabsf(len2(sx, sy + .03f) - .10f), fmaxf(fabsf(sx), fabsf(sy + .12f) - .06f)); if (g < .16f) s.ln = fmaxf(s.ln, .9f * ss(.022f, .008f, m)); } } rimed(s, .16f + .30f * ss(6, 13, len2(p.x, p.z - 12)), no); }
  else if (s.id == SNOW) snowSurf(s); else if (s.id == ICICLE) icicleSurf(s);
  else if (s.id == BENCH) { oldWood(s, p.x, p.y + p.z, 3, hex(0x3b2d22), hex(0x6b543d)); rimed(s, .3f, no); }
  else if (s.id == IRON || s.id == FPIER) { s.al = V(.15f, .155f, .17f) * (1 + .3f * ns(p * 7)); s.wet = .5f; rimed(s, .42f, no); }
  s.id = id0; }
#include "main.h"
