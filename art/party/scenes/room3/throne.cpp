// World I, the Drowned Kingdom: THE THRONE HALL (boss room, the Drowned King). Rebuilt in real space, 2026-12-22.
// He was crowned on the day the sea came in, and sits on. We stand in his hall and look up its length to the apse: a row of great
// round piers on the left with the aisle behind them, a round apse at the end, right of the middle, and high in its wall the
// great wheel window. The light comes in through the wheel, down over the dais, and lies on the wet floor in the wheel's own shape.
// Under the window hangs the cloth of estate, seven lengths of blue velvet gone to rags; his carpet still runs down the steps.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, PIER, FLOOR, STEP_, CLOTH, CARPET, GLASS, LEAD, GOLD, WOODM, IRON, CORAL, KELP, VOIDID, SILT, ROOF, SKY, DARKD };
#define WATER_ID 2
#define SKY_ID 18
#define NEARZ 2.4f
#define STEP .7f
#define FARZ 34.f
#define GBOX -9.6f, 9.6f, -.4f, 10.4f, 2.6f, 23.f
#define GCELL .07f
#define SUN_DIR V(-.02f, .36f, 1)
#define SUN_TOP 11.f
#define SUN_SOFT 80.f
#define SHAFT_SOFT 60.f
#define SHAFT 1
#define SHAFT_Z0 7.f
#define SHAFT_Z1 21.f
static const float EYE_ = 1.2f;
static const float AX = 1.5f, AZ = 16.2f, AR = 5.6f;                        // the apse: middle, where its curve begins, radius
static const float WX = 1.5f, WY = 6.35f, WR = 2.05f;                       // the wheel window
static const float LX = -8.2f, RX = 7.9f, PX0 = -4.7f;                      // aisle wall, right wall, line of the piers
static const float PZ[] = {7.0f, 10.4f, 13.8f, 17.2f};
static void setup() {}
static float dais(v3 p, float &r) { r = len2(p.x - 2.2f, (p.z - 18.4f)); int n = 0; float top = 0; for (float R : {8.5f, 7.85f, 7.2f, 6.55f}) { if (r < R) n++; } top = n * .17f; (void)top; float d = 9; int i = 0; for (float R : {8.5f, 7.85f, 7.2f, 6.55f}) { i++; float e = r - R - .012f * ns(V(p.x * 3, i, p.z * 3)); d = fminf(d, smax(e, p.y - .17f * i, .035f)); } return d; }
static float stepY(float x, float z) { float r = len2(x - 2.2f, z - 18.4f), y = 0; int i = 0; for (float R : {8.5f, 7.85f, 7.2f, 6.55f}) { i++; y += .17f * ss(R + .035f, R - .02f, r); } return y; }
static float wheel(v3 p, bool lead) {   // the window's stone: ring, hub, eight spokes, eight rounds between; then the leads
  float x = p.x - WX, y = p.y - WY, z = p.z - (AZ + AR + .28f), r = len2(x, y), a = atan2f(y, x), d; if (lead) { float g = fminf(fabsf(fr(x * 2.5f + y * .75f) - .5f), fabsf(fr(y * 2.5f - x * .75f) - .5f)) / 2.6f; return fmaxf(len2(fminf(g, 9), z) - .006f, r - WR); }
  float s = fr(a * 8 / 6.28318f + .5f) - .5f, sp = fabsf(s * 6.28318f / 8) * r; d = fmaxf(sp - .055f, r - WR); float ta = s * 6.28318f / 8; (void)ta; float am = (fr(a * 8 / 6.28318f) - .5f) * 6.28318f / 8, rx = r * cosf(am) - 1.46f, ry = r * sinf(am); d = fminf(d, fabsf(len2(rx, ry) - .40f) - .05f); d = fminf(d, fabsf(r - WR) - .09f); d = fminf(d, fabsf(r - .46f) - .06f); d = fminf(d, fabsf(r - 1.0f) - .04f);
  if (x > .5f && y > .3f && x < 1.6f && y < 1.7f) d = fmaxf(d, .16f - len2(x - 1.05f, y - 1.0f) * .3f);   // where the sea broke it
  return sqrtf(sq(fmaxf(d, 0)) + sq(fmaxf(fabsf(z) - .11f, 0))) + fminf(fmaxf(d, fabsf(z) - .11f), 0) - .015f; }
struct WS { float a, u, v; int k; };                                          // plain wall: distance, along, up, which wall
static WS wall(v3 p) { WS w; float r = len2(p.x - AX, p.z - AZ), L = p.x - LX, R = RX - p.x, E = AZ - .8f - p.z, hall = fminf(fminf(L, R), E);
  float ap = fminf(p.z > AZ ? AR - r : AR - fabsf(p.x - AX), p.z - AZ + 2.5f);                          // the apse, running a little way back into the hall
  w.a = fmaxf(hall, ap); w.v = p.y; if (ap > hall) { w.k = 2; w.u = p.z > AZ ? atan2f(p.x - AX, p.z - AZ) * AR : p.z + (p.x > AX ? 9 : -9); } else if (E <= L && E <= R) { w.k = 3; w.u = p.x; } else if (L < R) { w.k = 0; w.u = p.z; } else { w.k = 1; w.u = p.z; } return w; }
static float lancet(v3 p) { float z = fmodf(p.z - 5.3f + 34, 3.4f) - 1.7f; return archPointed(z, p.y - 2.6f, .52f, 3.0f, 1.2f); }       // aisle windows, one to a bay
static float doorR(v3 p) { return archPointed(p.z - 12.3f, p.y, .72f, 1.75f, 1); }
static float pierR(float y) { float r = .74f; r += .30f * ss(.42f, .40f, y) + .10f * ss(.62f, .44f, y) * ss(.36f, .46f, y) + .05f * expf(-sq((y - .56f) / .05f)); r += .06f * expf(-sq((y - 6.6f) / .05f)) + .42f * ss(6.75f, 7.5f, y); return r; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { // fore: the shaft of the near pier at the left edge, a fallen capital with coral at the right
    float r = len2(p.x + 3.02f, p.z - 3.5f) - .43f - .10f * ss(.75f, .3f, p.y); if (r > .3f) put(h, r - .1f, 2000 + PIER); else { float a = atan2f(p.x + 3.02f, 3.5f - p.z); Block b = ashlar(a * .43f, p.y, .62f, 1.4f, .7f, 5); put(h, (r - b.out) * .9f, 2000 + PIER); } if (p.y < .9f) { float sh; v3 q = p; put(h, r - .03f - crust(q, .9f * ss(.85f, .35f, p.y) * patchy(p), sh), 2000 + PIER); }
    { v3 q = rotZ(rotY(p - V(3.0f, -.1f, 3.5f), .5f), .35f); float rr = len2(q.x, q.z), cap = fmaxf(rr - .34f - .24f * ss(.0f, .4f, q.y), fabsf(q.y - .1f) - .32f); cap = fminf(cap, box(q - V(0, .48f, 0), V(.62f, .08f, .62f), .02f)); put(h, cap * .8f - .012f * ns(p * 9), 2000 + PIER); put(h, coral(p - V(2.75f, .36f, 3.4f), .42f, 4), 2000 + CORAL); }
    { v3 a = V(-2.3f, 3.0f, 3.4f); put(h, weed(p, a, .95f, .035f, 3), 2000 + KELP); put(h, weed(p, a + V(.12f, .1f, .1f), .6f, .03f, 8), 2000 + KELP); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    WS w = wall(p); float a = w.a; if (a > .5f) put(h, a - .3f, WALL); else { Block b = ashlar(w.u, w.v, .52f, .95f, .75f, 11 + w.k); float shell, out = b.out; if (p.y < 1.9f) out += crust(V(w.u, w.v, w.k), .55f * ss(1.8f, .9f, w.v) * patchy(V(w.u, w.v, w.k)), shell);
      out += .10f * ss(.75f, .70f, p.y) + .05f * expf(-sq((p.y - .78f) / .05f)) + .09f * expf(-sq((p.y - 4.15f) / .07f));            // plinth, its roll, the string course
      float d = a - out; if (w.k == 0) { float o = lancet(p); d = smax(d, -o, .05f); float fz = fmodf(p.z - 5.3f + 34, 3.4f) - 1.7f; (void)fz; float fr2 = fmaxf(fabsf(o - .09f) - .08f, fabsf(p.x - LX) - .07f); put(h, fr2, PIER); }
      if (w.k == 2) { float o = len2(p.x - WX, p.y - WY) - WR - .16f - .5f * fmaxf(0, AZ + AR - .1f - p.z); if (p.z > AZ + 3) d = smax(d, -(o) * .8f, .05f); }
      if (w.k == 1) { put(h, RX + .72f - p.x, DARKD); float o = doorR(p); d = smax(d, -o, .04f); put(h, fmaxf(fabsf(o - .13f) - .12f, fabsf(p.x - RX) - .10f), PIER); }
      put(h, fmaxf(d, -(a + .8f)) * .9f, WALL); }
    if (p.z > AZ + 3) { put(h, wheel(p, false) * .9f, PIER); if (p.z > AZ + AR - .1f) { put(h, wheel(p, true), LEAD); } v3 q = p - V(WX, WY, AZ + AR + .14f); put(h, fmaxf(len(V(q.x, q.y, q.z * 2.2f)) - .40f, -q.z - .2f) * .5f, GOLD); put(h, fminf(box(q + V(0, 0, .17f), V(.055f, .30f, .035f), .01f), box(q + V(0, -.08f, .17f), V(.21f, .055f, .035f), .01f)), LEAD); }
    for (float z : PZ) { float r = len2(p.x - PX0, p.z - z); if (r > 1.9f) { put(h, r - 1.35f, PIER); continue; } float an = atan2f(p.x - PX0, z - p.z), base = r - pierR(p.y); if (base > .3f) { put(h, base - .12f, PIER); continue; } Block b = ashlar(an * .74f, p.y, .72f, 1.2f, .6f, (int)(z * 3)); float shell, o = b.out + crust(V(an * .74f, p.y, z), .75f * ss(2.4f, .8f, p.y) * patchy(p), shell); float d = base - o;
      if (z == PZ[1]) { v3 q = p - V(PX0 + .58f, 2.95f, z - .5f); float t = tear(q.x * .75f + q.z * .55f, q.y, .32f, .72f, 3); float in = r - .36f; if (t < 0 && d < .02f) { d = fmaxf(d, -t); if (d >= -t - .001f || in < .02f) { put(h, fmaxf(d, .0f), VOIDID); continue; } } else d = fmaxf(d, -t); }
      put(h, d * .85f, PIER); }
    // the vault: only its springing shows, high up
    put(h, (p.z > AZ + AR + 1.f ? 9.f : 9.6f - p.y) * .9f, ROOF);
    if (p.y > 1.4f) put(h, p.y - .8f, STEP_); else { float r, d = dais(p, r); if (d > .3f) put(h, d - .05f, STEP_); else put(h, d, STEP_); }
    if (p.y > .75f) put(h, p.y - .45f, FLOOR); else { Block f = paving(p.x, p.z, .92f, 1.25f, .8f, 4); float o = p.y < .1f ? f.out : 0; float silt = .13f * ss(.15f, .75f, ns(V(p.x * .5f, 7, p.z * .5f)) + .7f * ss(-3.2f, -5.2f, p.x) + .35f * ss(9.4f, 10.4f, p.z)) + .012f * ns(V(p.x * 3, 1, p.z * 3)) - .035f; put(h, (p.y - o) * .9f, FLOOR); put(h, (p.y - silt) * .9f, SILT); put(h, p.y + .010f - (PX < .05f ? .0012f * ns(V(p.x * 2, 0, p.z * 4)) : 0), WATER); }
    // the carpet: down the steps and toward us, rucked, its edges eaten
    if (p.x > .4f && p.x < 5.2f && p.y < 1.4f) { float cx = 2.35f + .10f * (10 - p.z) * .5f + .06f * sinf(p.z * 1.3f), u = p.x - cx, hw = .98f, y = stepY(p.x, p.z) + .018f; float ruck = .05f * fmaxf(0, sinf(p.z * 2.1f + .8f * sinf(p.x * 1.7f) + .6f)) * ss(.1f, .6f, ns(V(p.x * .7f, 3, p.z * .8f))) + .02f * ns(V(p.x * 2, 3, p.z * 3)); float eat = .16f * fabsf(ns(V(p.z * 1.9f, p.x > cx, 5))) + .07f * fabsf(ns(V(p.z * 7, p.x > cx, 9))); float e = fmaxf(fabsf(u) - hw + eat, fmaxf(4.1f + .3f * ns(V(p.x * 4, 0, 0)) - p.z, p.z - 13.f)); put(h, fmaxf(fabsf(p.y - y - ruck - .022f) - .016f, e) * .6f, CARPET); }
    // the cloth of estate: seven lengths on an iron rail across the apse
    if (p.z > 17.5f && p.y > .8f) { float zR = 19.6f; put(h, cylX(p - V(WX, 4.5f, zR), .035f, 3.35f), IRON); for (float x : {-3.3f, 3.3f}) put(h, cone(p, V(WX + x, 4.5f, zR), V(WX + x * 1.0f, 4.55f, zR + 1.6f), .03f, .03f), IRON); static const float LN[] = {2.5f, 2.1f, 2.9f, 1.75f, 1.95f, 2.3f, 2.8f}; for (int i = 0; i < 7; i++) { v3 q = p - V(WX - 2.82f + .94f * i, 4.47f, zR); if (fabsf(q.x) > .9f) { put(h, fabsf(q.x) - .5f, CLOTH); continue; } float f; put(h, hanging(q, .40f, LN[i], .075f, .28f, i * 1.7f + 1, f), CLOTH); } }
    // one of his banners is left on the right wall
    if (p.x > 6.4f && p.y > 1.5f) { v3 q = V(p.z - 10.0f, p.y - 5.6f, RX - .30f - p.x); float f; put(h, hanging(q, .42f, 2.9f, .06f, .25f, 4, f), CLOTH); put(h, cylZ(p - V(RX - .3f, 5.62f, 10.0f), .03f, .55f), WOODM); put(h, fminf(cone(p, V(RX - .3f, 5.62f, 9.6f), V(RX, 5.62f, 9.6f), .02f, .02f), cone(p, V(RX - .3f, 5.62f, 10.4f), V(RX, 5.62f, 10.4f), .02f, .02f)), IRON); }
    // coral where the piers and the dais meet the floor
    { static const struct { float x, y, z, s; int k; } C[] = {{-3.75f, 0, 6.6f, .62f, 1}, {-3.8f, 0, 9.9f, .55f, 2}, {-4.0f, 0, 13.3f, .6f, 3}, {-.9f, 0, 11.4f, .5f, 5}, {5.6f, .5f, 13.0f, .8f, 6}, {6.9f, 0, 10.9f, .7f, 7}, {-1.8f, .6f, 16.4f, .8f, 8}, {4.9f, .68f, 16.6f, .9f, 9}, {7.3f, 0, 8.2f, .5f, 4}}; for (auto &c : C) { v3 q = p - V(c.x, c.y, c.z); float b = len(q - V(0, c.s * .4f, 0)) - c.s * .75f; if (b > .2f) put(h, b, CORAL); else put(h, coral(q, c.s, c.k) * .85f, CORAL); } }
    // weed from the capitals
    for (int i = 0; i < 7; i++) { static const float K[7][4] = {{-4.0f, 5.9f, 6.7f, 2.3f}, {-3.92f, 5.5f, 7.3f, 1.2f}, {-3.95f, 6.6f, 10.1f, 2.4f}, {-5.5f, 6.8f, 9.8f, 3.2f}, {-3.95f, 7.f, 13.7f, 1.8f}, {-3.3f, 7.6f, 15.3f, 2.6f}, {6.6f, 7.4f, 15.3f, 2.0f}}; float b = len2(p.x - K[i][0], p.z - K[i][2]) - .3f; if (b > .15f) put(h, b, KELP); else put(h, weed(p, V(K[i][0], K[i][1], K[i][2]), K[i][3], .075f, i * 2 + 1), KELP); }
  }
  if (VIS & 2) { const int M = 1000; int k;
    { v3 q = p - V(-.35f, .46f, 8.7f); if (len(q) > 1.0f) put(h, len(q) - .8f, M + WOODM); else { q = rotY(q, .4f); v3 r = V(q.y, q.x, q.z); float d = cask(r, .28f, .335f, .44f, k); put(h, d * .8f, M + (k == 1 ? IRON : WOODM)); } }
    { put(h, cone(p, V(-3.3f, .05f, 8.1f), V(-.95f, .045f, 8.45f), .026f, .022f), M + WOODM); v3 q = rotY(p - V(-.72f, .05f, 8.49f), -.15f); put(h, fmaxf(fabsf(q.y) - .012f, fabsf(q.x) * .32f + fabsf(q.z) - .075f) * .8f, M + IRON); }
    // two great iron candlesticks stood by the steps for the crowning; one is down
    { v3 c = V(4.55f, 0, 9.35f), q = p - c; float d = cone(p, c + V(0, .1f, 0), c + V(0, 1.62f, 0), .026f, .020f); d = fminf(d, fmaxf(len2(q.x, q.z) - .17f, fabsf(q.y - 1.66f) - .02f)); d = fminf(d, cone(p, c + V(0, 1.66f, 0), c + V(.0f, 1.84f, 0), .045f, .040f)); for (float y : {.45f, .95f, 1.4f}) d = fminf(d, ell(q - V(0, y, 0), V(.055f, .035f, .055f))); for (int i = 0; i < 3; i++) { float an = i * 2.094f + .4f; d = fminf(d, cone(p, c + V(0, .2f, 0), c + V(cosf(an) * .28f, 0, sinf(an) * .28f), .022f, .02f)); } put(h, d, M + IRON); } }
  return h; }
static float shaftat(v3 p) { float r = len2(p.x - AX, 0); return p.y > 0 && r < 3.4f ? 1 : 0; }
static const Lamp LAMPS[] = {
  {{1.5f, 5.4f, 18.6f}, {.70f, .86f, .92f}, 2.6f, 17, 1},     // the wheel's light, spread by the apse
  {{-7.4f, 4.6f, 9.5f}, {.50f, .68f, .68f}, 1.1f, 7, 1},     // green water-light through the aisle windows
  {{-.6f, 4.4f, 3.2f}, {.70f, .72f, .72f}, .8f, 15, 0},       // what comes in behind us
  {{1.8f, .5f, 9.2f}, {.62f, .80f, .88f}, .9f, 7, 0},        // thrown back up off the floor
  {{1.5f, 2.4f, 16.0f}, {.60f, .76f, .84f}, 1.2f, 7, 0},      // and off the dais, under the cloths
};
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n1 = ns(p * .8f), n2 = fbm(p * 4.f, 3), drip = ss(.15f, .6f, ns(V(p.x * 2.4f, p.y * .2f, p.z * 2.4f)));
  auto stone = [&](Block b, float y, v3 q) { v3 c = mix3(hex(0x55625f), hex(0x7d8276), b.h); c = mix3(c, hex(0x7a6a50), .55f * ss(.62f, .95f, b.h2)); s.al = c * (1 + .2f * n2) * (.9f + .2f * b.h2); s.ln = .7f * ss(.016f, .004f, b.edge); s.al = mix3(s.al, s.al * V(.55f, .66f, .64f), .75f * drip); s.wet = .25f + .5f * drip; s.al = mix3(s.al, hex(0x2c4038), .5f * ss(1.1f, .2f, y + .3f * n1)); float sh = 0; crust(q, id0 >= 2000 ? .9f * ss(.85f, .35f, y) : .7f * ss(2.0f, .8f, y) * patchy(p), sh); if (sh > 0) s.al = mix3(hex(0x8c9188), hex(0xb7b6a4), sh); float salt = ss(.10f, .02f, fabsf(y - 2.05f + .1f * ns(p * 2.f))) * ss(-.2f, .3f, ns(p * 4.f)); s.al = mix3(s.al, hex(0xaab2aa), .6f * salt); };
  if (s.id == WALL) { WS w = wall(p); Block b = ashlar(w.u, w.v, .52f, .95f, .75f, 11 + w.k); stone(b, p.y, V(w.u, w.v, w.k)); }
  else if (s.id == PIER) { Block b = {0, 9, .5f, .5f, 0, 0}; v3 q = p; if (id0 >= 2000) { if (p.x < 0) { float a = atan2f(p.x + 3.02f, 3.5f - p.z); b = ashlar(a * .43f, p.y, .62f, 1.4f, .7f, 5); } } else for (float z : PZ) if (len2(p.x - PX0, p.z - z) < 1.4f) { float an = atan2f(p.x - PX0, z - p.z); b = ashlar(an * .74f, p.y, .72f, 1.2f, .6f, (int)(z * 3)); q = V(an * .74f, p.y, z); } stone(b, p.y, q); if (p.z > AZ + 4) s.al = hex(0x59686a) * (1 + .2f * n2); }
  else if (s.id == FLOOR) { Block f = paving(p.x, p.z, .92f, 1.25f, .8f, 4); s.al = mix3(hex(0x4e5d5e), hex(0x6b736c), f.h) * (1 + .18f * n2); s.ln = .75f * ss(.018f, .005f, f.edge); s.wet = .8f; s.gl = 26; float c = ns(V(p.x * 1.6f + 1.5f * f.h, 3, p.z * 1.6f)); if (f.h2 > .8f) s.ln = fmaxf(s.ln, .5f * ss(.03f, .008f, fabsf(c))); }
  else if (s.id == SILT) { s.al = mix3(hex(0x4c5450), hex(0x5f645a), .5f + .5f * ns(p * 2)) * (1 + .15f * n2); s.wet = .3f; float r = fr(p.x * 3.2f + 1.4f * ns(V(p.x, 0, p.z * 2)) + p.z * .8f); s.ln = .25f * ss(.08f, .03f, fminf(r, 1 - r)); }
  else if (s.id == STEP_) { float r = len2(p.x - 2.2f, p.z - 18.4f), a = atan2f(p.x - 2.2f, 18.4f - p.z); int i = r > 7.85f ? 0 : r > 7.2f ? 1 : r > 6.55f ? 2 : 3; float c = fr(a * 6.f + h1(i, 3)); s.al = mix3(hex(0x5b6968), hex(0x767d75), h1(i, (int)floorf(a * 6.f + h1(i, 3)))) * (1 + .18f * n2); s.ln = .7f * ss(.012f, .003f, fminf(c, 1 - c)); s.wet = .6f; }
  else if (s.id == WATER) { s.al = hex(0x0a1218); s.wet = 1; s.gl = 160; }
  else if (s.id == CLOTH) { s.al = mix3(hex(0x24387a), hex(0x3a539c), .5f + .5f * ns(p * 2.2f)) * (1 + .15f * n2); s.al = mix3(s.al, hex(0x3c4a4a), .55f * ss(.1f, .6f, ns(V(p.x * 3, p.y * 1.1f, p.z * 3) + V(3, 3, 3)))); s.wet = .3f; s.gl = 8; if (p.z > 17) { static const float LN[] = {2.5f, 2.1f, 2.9f, 1.75f, 1.95f, 2.3f, 2.8f}; int i = clampf(floorf((p.x - WX + 2.82f + .47f) / .94f), 0, 6); float y = 4.47f - p.y, x = fabsf(fr((p.x - clothX(y, sat(y / LN[i]), i * 1.7f + 1) - WX + 2.82f + .47f) / .94f) - .5f) * .94f; if (fabsf(x - .31f) < .012f) s.al = hex(0x9a8344), s.ln = 0;
#ifdef CLOTH_T      // old velvet that has hung in the wet for a hundred years (2027-01-01; a grader of the first: "satin ribbon, or plastic"): near black blue, rubbed grey where it bulges, a tide of silt and salt up from the hem; its folds are drawn as the pen draws them, and all of it goes with the cloth
    { v3 q = V(p.x - (WX - 2.82f + .94f * i), -y, 0); float f0, f1, f2, sd = i * 1.7f + 1, e = .03f, t = sat(y / LN[i]); hanging(q, .40f, LN[i], .075f, .28f, sd, f0); hanging(q - V(e, 0, 0), .40f, LN[i], .075f, .28f, sd, f1); hanging(q + V(e, 0, 0), .40f, LN[i], .075f, .28f, sd, f2); float g1 = (f2 - f1) / (2 * e), g2 = (f1 + f2 - 2 * f0) / (e * e), off = fabsf(g1) / fmaxf(fabsf(g2), .5f), k = ss(.04f, .22f, t) * ss(1.2f, 4.f, fabsf(g2));
      float u = q.x - clothX(y, t, sd), trim = ss(.016f, .011f, fabsf(x - .31f)); v3 w = V(u, y, sd * 3.1f);      /* its own places: across and down */
      float pile = .5f + .5f * ns(V(u * 5, y * 1.3f, sd)), rub = ss(.05f, .60f, ns(V(u * 6, y * .9f, sd + 4)) + .35f * ns(w * 9.f)), tide = .62f + .16f * ns(V(u * 2.3f, sd, 1)) + .06f * ns(V(u * 9, sd, 2)), silt = ss(tide - .03f, tide + .22f, t);
      v3 c = mix3(hex(0x0f1526), hex(0x1d2842), pile); c = mix3(c, hex(0x39424e), .50f * rub * (g2 > 0 ? 1 : .4f)); c = mix3(c, hex(0x2b2c26), .80f * silt); c = mix3(c, hex(0x5a6058), .30f * ss(.030f, .0f, fabsf(t - tide + .012f * ns(w * 21.f))) * ss(-.2f, .3f, ns(V(u * 7, sd, 9))));
      c = mix3(c, mix3(hex(0x5b5136), hex(0x2f2c22), silt * .8f), trim * ss(-.45f, -.05f, ns(V(x * 9, y * 3.1f, sd + 2))));      /* the braid: tarnished, and here and there gone */
      c = c * (1 + .20f * ns(V(u * 60, y * 9, sd)) * ss(.02f, .006f, PX));      /* the nap of it */
      float rough = .008f * ns(w * 11.f);
      if (g2 < 0) c = c * (1 - .80f * k * ss(.022f, .008f, off + rough)) * (1 - .38f * k * ss(.10f, .0f, off)); else c = c * (1 + .28f * k * ss(.07f, .0f, off));
      s.al = c; s.wet = .04f; s.gl = 3; s.ln = fmaxf(s.ln, .45f * ss(.55f, .75f, ns(V(u * 7, y * .55f, sd + 6))) * ss(.006f, .002f, fabsf(fr(u * 9 + .8f * ns(V(u * 2, y * .8f, sd))) - .5f) / 9)); }
#endif
    (void)y; } }
  else if (s.id == CARPET) { float cx = 2.35f + .10f * (10 - p.z) * .5f + .06f * sinf(p.z * 1.3f), u = p.x - cx; s.al = mix3(hex(0x22356f), hex(0x33498a), .5f + .5f * ns(p * 1.8f)) * (1 + .15f * n2); float b1 = fabsf(fabsf(u) - .70f), b2 = fabsf(fabsf(u) - .62f); if (b1 < .022f) s.al = hex(0x8f7a45) * (1 + .2f * n2); if (b2 < .008f) s.al = hex(0x7a6a42); float lz = fr(p.z * 1.1f) - .5f, loz = fabsf(lz / 1.1f) + fabsf(u) * .9f; if (fabsf(loz - .30f) < .014f || loz < .05f) s.al = mix3(s.al, hex(0x7f7048), .8f); s.al = mix3(s.al, hex(0x46504a), .7f * ss(.0f, .5f, ns(p * 1.1f + V(5, 0, 2)))); s.wet = .35f; s.gl = 8; }
  else if (s.id == SKY) { v3 r = -s.v; float X = r.x / r.z * 21.8f, Y = EYE_ + r.y / r.z * 21.8f, x = X - WX, y = Y - WY; float k = .5f + .5f * ns(V(X * .9f, Y * .9f, 1)); s.al = mix3(hex(0x9fc6cc), hex(0xe2f4f2), sat(k * .6f + .4f * (y + 2) / 4)); int c = (int)floorf(x * 2.5f + y * .75f + .5f) * 7 + (int)floorf(y * 2.5f - x * .75f + .5f); if (h1(c, 5) < .12f) s.al = mix3(s.al, hex(0x3f73b0), .65f); else if (h1(c, 9) < .10f) s.al = mix3(s.al, hex(0x2f4a58), .7f); }   // what glass is left
  else if (s.id == LEAD) { s.al = hex(0x1c2426); }
  else if (s.id == GOLD) { s.al = mix3(hex(0x9a7d38), hex(0xd6b465), .5f + .5f * n2); s.wet = 1; s.gl = 14; s.em = V(0, 0, 0); }
  else if (s.id == WOODM) { float g = fr((id0 >= 1000 ? atan2f(p.z - 8.7f, p.x + .35f) * 6 : p.x * 20) + 0 * n1); s.al = mix3(hex(0x5c5040), hex(0x74664e), .5f + .5f * n2); s.ln = .25f * ss(.1f, .03f, fminf(g, 1 - g)) * (ns(p * 6) > 0); s.wet = .4f; s.al = mix3(s.al, hex(0x3a4a3e), .5f * ss(.35f, .0f, p.y)); }
  else if (s.id == IRON) { s.al = mix3(hex(0x3c4648), hex(0x4f7264), ss(-.1f, .5f, n2 + .3f * n1)); s.wet = .8f; s.gl = 24; }
  else if (s.id == CORAL) { s.al = mix3(hex(0x8f8578), hex(0xb9ab96), .5f + .5f * ns(p * 12)); s.wet = .4f; }
  else if (s.id == KELP) { s.al = mix3(hex(0x2a3b26), hex(0x46552e), .5f + .5f * ns(V(p.x * 22, p.y * 3, p.z * 22))); s.wet = .7f; s.gl = 14; }
  else if (s.id == VOIDID) { voidSurf(s); }
  else if (s.id == DARKD) { float b = fr(p.z / .16f); s.al = hex(0x2c2c2a) * (1 + .3f * n2); s.ln = .8f * ss(.06f, .02f, fminf(b, 1 - b)); }
  else if (s.id == ROOF) { float c = fr(p.z * .9f), r = fr(p.x * .7f + .5f * floorf(p.z * .9f)); s.al = hex(0x4a5554) * (1 + .2f * n2); s.ln = .6f * ss(.03f, .01f, fminf(fminf(c, 1 - c), fminf(r, 1 - r))); }
  s.id = id0; }
#include "main.h"
