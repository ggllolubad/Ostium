// World XIII, the Black Pyre: THE STAKE FIELD. Rebuilt in real space, 2026-12-23, from its description.
// The burning ground outside the cathedral, nine hundred years of it. Charred posts stand in no order to the horizon, whole, leaning,
// burned to stubs, their chains let down and open; at their feet the heaped wood, some of it still burning black. Nobody is left on them.
// Plain posts only: no crosspieces, no figures. Dusk: a low sallow sun in the haze, bars of ash cloud, columns of black smoke leaning on
// the wind. On the horizon the cathedral, its crossing tower burned hollow and pouring the Saint's smoke. Across the ash runs the furrow
// the fallen seraph ploughed, its burned pinions standing in it; a wood-cart lies where its wheel broke.
#include "surf.h"
#include "things.h"
#include "cold.h"
enum { ASHG = 1, STAKE, WOODB, IRON, FLAME, PLAC, CART, FEATH, CATH, HILLS, SKY };
#define SKY_ID 11
#define NEARZ 2.6f
#define MIDRECT 380, 230, 1200, 430
#define FARZ 210.f
#define STEP .66f
#define SUN_DIR V(-.62f, .205f, 1)
#define SUN_TOP 4.6f
#define SUN_SOFT 14.f
#define GBOX -13.f, 13.f, -.6f, 4.8f, 2.8f, 30.f
#define GCELL .085f
#define VOLUME 1
#define VOL_Z0 9.f
#define VOL_Z1 150.f
#define VOL_N 90
struct St { float x, z, h, lx, lz, r; int k; }; static std::vector<St> SK;                 // place, height, lean, thickness; k: 1 a heap at its foot, 2 burning, 4 a chain, 8 a placard
static void mk() { if (!SK.empty()) return; static const St A[] = {{-3.45f, 9.3f, 3.35f, .05f, 0, .125f, 5}, {-5.6f, 12.4f, 2.6f, -.16f, .1f, .12f, 3}, {-1.55f, 13.6f, 2.9f, .10f, 0, .12f, 9}, {4.15f, 10.2f, 3.5f, .03f, 0, .13f, 5}, {3.1f, 14.2f, 2.5f, -.32f, 0, .11f, 1}, {6.3f, 12.0f, 3.0f, .12f, .1f, .125f, 3}, {8.2f, 15.5f, 3.3f, -.06f, 0, .125f, 9}, {-8.6f, 16.0f, 3.2f, .08f, 0, .125f, 5}, {1.35f, 18.0f, 1.1f, .1f, 0, .12f, 2 | 1}, {-4.3f, 19.5f, 3.2f, .22f, 0, .12f, 4}, {5.2f, 20.5f, 3.1f, -.04f, 0, .12f, 1}}; for (auto &a : A) SK.push_back(a);
  for (int i = 0; i < 64; i++) { float z = 22 + 60 * powf(h1(i, 1), 1.5f), x = (h1(i, 2) * 2 - 1) * z * 1.05f; if (fabsf(x - z * .16f) < z * .05f) x += z * .12f; SK.push_back({x, z, 1.f + 2.6f * sqrtf(h1(i, 3)), (h1(i, 4) - .5f) * (h1(i, 5) < .3f ? .9f : .2f), 0, .12f, h1(i, 6) < .35f ? 1 : h1(i, 6) < .5f ? 3 : 0}); } }
static struct Init { Init() { mk(); } } init_;
static void setup() {}
static float gy(float x, float z) { float u = x + 2.2f - (z - 7.f) * .62f + .25f * sinf(z * .8f), f = expf(-sq(u / .55f)), rim = expf(-sq((fabsf(u) - .95f) / .35f)); float on = ss(6.4f, 7.4f, z) * ss(20.f, 13.f, z); return .12f * ns(V(x * .3f, 1, z * .3f)) + .05f * ns(V(x * .9f, 2, z * .9f)) + .016f * ns(V(x * 3.2f, 3, z * 3.2f)) + (PX < .03f ? .008f * ns(V(x * 11, 3, z * 11)) : 0) + on * (-.26f * f + .17f * rim * (1 + .5f * ns(V(x * 2, 5, z * 2)))); }
static float faggots(v3 q, int seed, float s) {   // brushwood in tied bundles, thrown down round a foot. s: size
  q = q * (1 / s); float bd = box(q - V(0, .22f, 0), V(1.0f, .38f, .8f)); if (bd > .4f) return bd * s; float d = 9; for (int i = 0; i < 7; i++) { float a = 6.283f * (i + .5f * h1(i, seed)) / 7, r = .34f + .12f * h1(i, seed, 2); v3 c = V(cosf(a) * r, .13f + (i % 3 == 0 ? .19f : 0), sinf(a) * r * .8f); v3 k = rotY(q - c, a + 1.2f + .8f * (h1(i, seed, 3) - .5f)); k = rotZ(k, (h1(i, seed, 4) - .5f) * .5f); float rr = len2(k.y, k.z), an = atan2f(k.z, k.y); float b = rr - .115f - .028f * fabsf(sinf(an * 5 + 2 * ns(V(k.x * 1.4f, i, 1)))) + .05f * ss(.10f, .0f, fabsf(k.x)) ; b = fmaxf(b, fabsf(k.x) - .42f - .09f * sinf(an * 9 + i)); d = fminf(d, b); } return d * s * .7f; }
static float pinion(v3 p, v3 a, v3 b, float w) { v3 ab = b - a; float L = len(ab); v3 d = ab * (1 / L); float t = clampf(dot(p - a, d), 0, L); v3 q = p - a - d * t; float sh = len(q) - .016f * (1.2f - t / L); v3 sd = nrm(cross(d, V(.2f, .1f, 1))); float x = dot(q, sd), z = dot(q, cross(d, sd)); float k = t / L, ww = w * ss(.12f, .35f, k) * (1 - .55f * k) * (1 - .30f * (ns(V(t * 6, x > 0, w * 50)) > .15f)); return fminf(sh, fmaxf(fmaxf(fabsf(z - .10f * x * x) - .006f, fabsf(x) - ww), fmaxf(-dot(p - a, d), dot(p - a, d) - L))) * .7f; }
static float cathWin(float x, float y) { float cx = (fr((x + 6.f) / 4.6f) - .5f) * 4.6f; float w = archPointed(cx, y - 1.6f, 1.05f, 3.2f, 1.2f); w = fmaxf(w, fmaxf(-4.2f - x, x - 17.6f)); w = fmaxf(w, 1.6f - y); return fmaxf(w, .16f - fabsf(cx)); }     // tall lights of two, the glass long gone
// burned out: the roof is down to a few couples of its rafters, the walls stand with their buttresses, the light comes through every window
static float cath(v3 p) { v3 q = V(p.x - 21.5f, p.y + 1.f, p.z - 124.f); float x = q.x, y = q.y, z = q.z; float rag = 1.5f * ns(V(x * .22f, 1, 4)) + .7f * ns(V(x * .9f, 1, 4)); float wl = fmaxf(fmaxf(fabsf(x - 4) - 15.f, fabsf(fabsf(z) - 5.f) - .6f), y - 11.6f - rag * ss(-9.f, -2.f, x)); wl = fmaxf(wl, -cathWin(x, y)); float d = wl;
  for (float gx : {-10.6f, 18.6f}) d = fminf(d, fmaxf(fmaxf(fabsf(x - gx) - .6f, fabsf(z) - 5.4f), (y - 12.f - (5.4f - fabsf(z)) * 1.3f) * .6f)); // the gables
  { float rx = (fr(x / 1.75f) - .5f) * 1.75f; int ri = (int)floorf(x / 1.75f); float rf = fabsf((y - 12.f - (5.f - fabsf(z)) * 1.3f) * .61f) - .22f; bool on = h1(ri, 3) > .34f || x < -4; float r = fmaxf(fmaxf(fabsf(rx) - .15f, rf), fmaxf(11.4f - y, fmaxf(fabsf(x - 4) - 14.5f, fabsf(z) - 5.f))); if (on) d = fminf(d, h1(ri, 5) < .4f ? fmaxf(r, y - 15.f - 2 * h1(ri, 6)) : r); d = fminf(d, fmaxf(fmaxf(fabsf(y - 18.3f) - .18f, fabsf(z) - .18f), fmaxf(-10.5f - x, x - 3.f - 2 * ns(V(1, y, 3))))); }
  for (int i = 0; i < 6; i++) { float cx = -6.f + 4.6f * i; d = fminf(d, fmaxf(fmaxf(fabsf(x - cx) - .55f, fabsf(z + 6.6f) - 1.3f), y - 8.6f + (z + 5.3f) * -.9f)); d = fminf(d, fmaxf(fmaxf(fabsf(x - cx) - .4f, fabsf(z + 6.f) - .4f), y - 13.6f + .9f * fabsf(x - cx) * 2)); }
  { float tw = fmaxf(fmaxf(fabsf(x - 3) - 3.7f, fabsf(z) - 3.7f), y - 24.f - 2.6f * ns(V(x * .5f, 1, 1)) - 1.1f * ns(V(x * 1.7f, 1, 2)) - .5f * (x - 3)); tw = fmaxf(tw, -fmaxf(fmaxf(fabsf(x - 3) - 2.7f, fabsf(z) - 2.7f), 13.f - y)); float bx = fabsf(x - 3) - 1.7f; tw = fmaxf(tw, -fmaxf(archPointed(bx, y - 15.5f, .75f, 4.2f, 1.2f), 15.5f - y)); d = fminf(d, tw); for (float s : {-1.f, 1.f}) d = fminf(d, fmaxf(fmaxf(fabsf(x - 3 - 3.7f * s) - .5f, fabsf(z + 3.7f) - .5f), y - 23.f - (s < 0 ? 2.2f : -2.5f))); }
  for (float tx : {-12.8f, -7.9f}) { float r = fmaxf(fabsf(x - tx) - 1.75f, fabsf(z + 4) - 1.75f), b = fmaxf(r, y - 18.6f); b = fmaxf(b, -fmaxf(archPointed(x - tx, y - 13.f, .62f, 3.2f, 1.2f), 13.f - y)); float sp = fmaxf(r + (y - 18.6f) * .19f, 18.6f - y) * .9f; if (tx > -10) sp = fmaxf(sp, y - 24.5f - 1.4f * ns(V(x * 2, 1, 1))); d = fminf(d, fminf(b, sp)); for (float y0 : {6.f, 12.2f, 18.4f}) d = fminf(d, fmaxf(r - .22f, fabsf(y - y0) - .22f)); }
  { float dr = fmaxf(archPointed(x + 10.35f, y, 1.1f, 3.6f, 1.2f), fabsf(z + 6.f) - 3.f); d = fmaxf(d, -dr); } return d * .8f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al; (void)al;   // left, the nearest stake with its sentence nailed to it and its chain let down. Right, a heap still burning
    { v3 a = V(-3.42f, -.2f, 3.7f), b = V(-3.34f, 3.4f, 3.75f); put(h, (cone(p, a, b, .15f, .125f) - .012f * ns(p * V(9, 2, 9)) + .02f * ss(.1f, .5f, ns(p * 3.f))) * .85f, M + STAKE); put(h, box(rotZ(p - V(-3.30f, 2.05f, 3.54f), .06f), V(.25f, .17f, .012f), .004f), M + PLAC); for (float y : {1.35f}) put(h, fmaxf(fabsf(len2(p.x + 3.39f, p.z - 3.72f) - .165f) - .010f, fabsf(p.y - y) - .035f), M + IRON); put(h, chain(p, V(-3.22f, 1.34f, 3.62f), V(-3.0f, .16f, 3.55f), .045f, .010f, 0), M + IRON); }
    { v3 q = p - V(3.35f, -.12f, 3.7f); put(h, faggots(q, 5, .95f), M + WOODB); float ht; put(h, fire(q - V(0, .32f, .05f), .55f, .18f, .85f, 7, 4.4f, ht), M + FLAME); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.z > 95) { put(h, cath(p), CATH); put(h, fmaxf((p.y - 5.f - 5.f * ns(V(p.x * .018f, 1, 2)) - 1.5f * ns(V(p.x * .07f, 1, 5))) * .8f, fabsf(p.z - 180) - 6), HILLS); } else put(h, 100 - p.z, CATH);
    if (p.y > 1.3f) put(h, p.y - .85f, ASHG); else put(h, (p.y - gy(p.x, p.z)) * .8f, ASHG);
    if (p.y < 5.f) for (auto &s : SK) { float dx = p.x - s.x, dz = p.z - s.z, r2 = dx * dx + dz * dz, lim = 1.3f + fabsf(s.lx) * s.h; if (r2 > lim * lim) { float r = sqrtf(r2) - lim + .35f; if (r < h.d) put(h, r, STAKE); continue; } float g = -.05f; v3 a = V(s.x, g - .2f, s.z), b = V(s.x + s.lx * s.h, s.h, s.z + s.lz * s.h); float d = cone(p, a, b, s.r * 1.1f, s.r * .85f); if (d < .2f && PX < .04f) d += -.010f * ns(p * V(9, 2, 9)) + .022f * ss(.1f, .5f, ns(p * 3.f + V(s.x, 0, 0))) - .04f * ss(s.h - .25f, s.h, p.y) * ns(p * 14.f); put(h, d * .85f, STAKE); v3 q = p - V(s.x, .0f, s.z - .05f); if (s.k & 1) put(h, faggots(q, (int)(s.x * 7), .9f), WOODB); if (s.k & 2) { float ht; put(h, fire(q - V(0, .22f, 0), .55f, .3f, 1.3f, 7, s.x, ht), FLAME); }
        if (s.k & 4 && s.z < 21) { float y0 = s.h * .52f; v3 c = a + (b - a) * ((y0 - g + .2f) / (s.h + .2f - g)); put(h, fmaxf(fabsf(len2(p.x - c.x, p.z - c.z) - s.r * 1.12f) - .010f, fabsf(p.y - y0) - .035f), IRON); put(h, chain(p, c + V(s.r, 0, -s.r * .6f), c + V(s.r + .32f, -y0 + .06f, -.25f), .055f, .012f, 0), IRON); } if (s.k & 8) { float y0 = s.h * .66f; v3 c = a + (b - a) * ((y0 - g + .2f) / (s.h + .2f - g)); put(h, box(rotZ(p - c + V(0, 0, s.r + .03f), .07f), V(.28f, .19f, .014f), .004f), PLAC); } }
  }
  if (VIS & 2) { const int M = 1000; float al;
    // the wood-cart, down on its broken side
    { v3 q = p - V(2.35f, .0f, 9.6f); float bd = box(q - V(0, .7f, 0), V(1.9f, .9f, 1.0f)); if (bd > .3f) put(h, bd, M + CART); else { v3 k = rotZ(rotY(q - V(0, .52f, 0), .25f), -.20f); float d = box(k, V(.95f, .035f, .42f), .01f); for (float z : {-.44f, .44f}) { d = fminf(d, box(k - V(0, .24f, z), V(.95f, .035f, .025f), .008f)); float u = fabsf(fr(k.x / .3f) - .5f) * .3f; d = fminf(d, fmaxf(box(V(u, k.y - .13f, k.z - z), V(.022f, .14f, .020f), .005f), fabsf(k.x) - .93f)); d = fminf(d, timber(k, V(.9f, .0f, z * .8f), V(2.05f, -.06f, z * .7f), .07f, .07f, 0, 1.f, z, al)); } v3 w = k - V(-.15f, -.05f, -.56f); float r = len2(w.x, w.y), an = atan2f(w.y, w.x); float wh = fmaxf(fabsf(r - .46f) - .032f, fabsf(w.z) - .034f); float sp = fabsf(fr(an * 10 / 6.283f) - .5f); wh = fminf(wh, fmaxf(fmaxf((.5f - sp) * r * .628f - .020f, r - .45f), fabsf(w.z) - .022f)); if (an > .5f && an < 1.7f && r > .16f) wh = .1f; wh = fminf(wh, cylZ(w, .075f, .09f, .01f)); d = fminf(d, wh); put(h, d * .85f, M + CART); put(h, faggots(rotZ(q - V(-.55f, .62f, .05f), -.2f), 9, .62f), M + WOODB); } }
    // the seraph's burned pinions, standing in the furrow
    { static const float F[][6] = {{-1.05f, 8.9f, .35f, 1.35f, -.35f, .12f}, {-.55f, 9.6f, -.10f, 1.65f, .10f, .14f}, {-.15f, 10.3f, .55f, 1.20f, .3f, .11f}, {-1.5f, 8.2f, -.45f, .95f, -.2f, .10f}, {.45f, 11.2f, .25f, 1.45f, -.1f, .13f}, {-.9f, 9.2f, -.75f, .75f, .2f, .10f}}; for (auto &f : F) { v3 a = V(f[0], -.15f, f[1]), b = a + V(f[2], f[3], f[4]); if (cone(p, a, b, .2f, .2f) > .4f) { put(h, cone(p, a, b, .2f, .2f), M + FEATH); continue; } put(h, pinion(p, a, b, f[5]), M + FEATH); } }
    { put(h, cone(p, V(-3.0f, .05f, 7.6f), V(-2.1f, .08f, 7.9f), .05f, .035f) - .006f * ns(p * 12.f), M + STAKE); put(h, cone(p, V(3.9f, .06f, 7.9f), V(5.1f, .10f, 8.3f), .06f, .045f) - .006f * ns(p * 12.f), M + STAKE); }
  }
  return h; }
static float smokeC(v3 p, v3 c, float r0, float grow, float lean, float seed) { float t = p.y - c.y; if (t < 0) return 0; float cx = c.x + lean * t + .02f * lean * t * t, r = r0 + grow * t; float d = len2(p.x - cx, p.z - c.z) / r; if (d > 1.7f) return 0; float n = fbm(V(p.x / r0 * .5f, p.y / r0 * .4f, seed), 4); return ss(1.15f + .9f * n, .35f + .9f * n, d) / (1 + .02f * t / r0); }
static v3 volume(v3 p, float &k) { k = .0022f * ss(9.f, .0f, p.y); v3 c = V(.62f, .53f, .38f); float a = 0;
  #ifdef WITH_SMOKE      // (the game lets it rise itself since 2027-01-01: SMOKE in tools/art/room_move.py, shaders/room_smoke.gdshader)
  if (p.z > 100) a = .16f * smokeC(p, V(24.5f, 24.f, 124.f), 3.2f, .16f, .42f, 1); else { a += 1.0f * smokeC(p, V(-5.7f, .9f, 12.5f), .28f, .10f, .55f, 2) + 1.0f * smokeC(p, V(6.4f, 1.0f, 12.1f), .28f, .10f, .5f, 3) + .9f * smokeC(p, V(1.4f, .8f, 18.1f), .3f, .09f, .5f, 4); if (p.z > 26) a += .5f * smokeC(p, V(-15.f, .8f, 34.f), .5f, .12f, .5f, 5) + .5f * smokeC(p, V(17.f, .8f, 40.f), .6f, .13f, .5f, 6); }
  #endif
  if (a > .002f) { k += a; c = V(.085f, .075f, .085f) + V(.10f, .08f, .055f) * sat(.4f + .6f * ns(p * .3f)); } return c; }
static const Lamp LAMPS[] = { {{-6.f, 14.f, 2.f}, {.56f, .54f, .66f}, 1.5f, 60, 0}, {{-26.f, 9.f, 34.f}, {1.f, .80f, .48f}, 5.0f, 70, 0} };
#define NLAMP 2
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case SKY_ID: { v3 d = -s.v; float el = d.y / len2(d.x, d.z), az = d.x / d.z; float sx = az + .62f, sy = el - .20f, sd = len2(sx, sy); float n = fbm(V(az * 3.2f + .6f * el, el * 13.f, 2), 5), m = fbm(V(az * 1.3f, el * 5.f, 7), 4); v3 lo = hex(0xd8c08c), mi = hex(0x8c7c74), hi_ = hex(0x3e3842); v3 c = mix3(lo, mi, ss(.02f, .22f, el)); c = mix3(c, hi_, ss(.16f, .46f, el)); c = mix3(c, hex(0xf0dca4), .75f * expf(-sq(sd / .20f))); float cl = ss(.02f, .30f, n + .5f * m + .25f * ss(.12f, .4f, el) - .12f); v3 cc = mix3(hex(0x6c5e5c), hex(0x2c2832), ss(.05f, .4f, el)); cc = mix3(cc, hex(0xc8a470), .7f * expf(-sq(sd / .26f)) * ss(.5f, .1f, cl)); c = mix3(c, cc, .85f * cl); { float py = d.y / d.z - .222f, rr = len2(sx, py), low = ss(-.030f, .012f, py + .006f * ns(V(az * 40.f, el * 90.f, 3))), disc = ss(.0300f, .0262f, rr) * mixf(.10f, 1.f, low); c = mix3(c, hex(0xf6e6b4), .55f * expf(-sq(rr / .075f))); c = mix3(c, mix3(V(1.05f, .86f, .56f), V(1.50f, 1.30f, .95f), low), disc); }      /* round as we see it, its lower edge lost in the haze */ s.al = c; s.sky = 1; break; }
    case ASHG: { float n = fbm(p * 1.7f, 4); s.al = mix3(hex(0x4a4442), hex(0x7e7671), .5f + .7f * n); s.al = mix3(s.al, hex(0x2c2827), .6f * ss(.1f, .5f, ns(V(p.x * .7f, 4, p.z * .7f)))); Vo v = voro(V(p.x * 2.3f, 0, p.z * 2.3f)); if (s.px < .03f) s.ln = .35f * ss(.04f, .01f, v.b - v.a) * ss(.1f, .5f, ns(V(p.x * .5f, 8, p.z * .5f))); float st = fr(p.x * 3.1f + 1.3f * ns(V(p.x * .7f, 1, p.z)) + p.z * .9f); s.ln = fmaxf(s.ln, .28f * ss(.05f, .015f, fminf(st, 1 - st)) * ss(.15f, .4f, ns(V(p.x * 1.9f, 6, p.z * 1.2f))) * (s.px < .03f)); Vo e = voro(p * 6.f); if (e.r > .994f && e.a < .2f && p.z < 14) { s.al = hex(0xd8641c); s.em = V(.02f, .02f, .02f); } s.wet = .15f; break; }
    case STAKE: { v3 q = V(p.y, p.x, p.z); charWood(s, q, p.z < 16 ? .25f : 0); s.al = s.al * 1.25f; break; }
    case WOODB: { s.al = mix3(hex(0x2c2624), hex(0x574b44), .5f + .6f * ns(p * 9.f)); float a = fr((p.x + p.z * .7f) * 13 + p.y * 9); s.ln = .4f * ss(.15f, .05f, fminf(a, 1 - a)) * (s.px < .012f); break; }
    case IRON: blackIron(s, .8f); break;
    case FLAME: blackFlame(s, sat(id0 >= 2000 ? (p.y - .2f) / 1.f : (p.y - .2f) / 1.4f)); break;
    case PLAC: { s.al = mix3(hex(0x9a8e78), hex(0xc4b8a0), .5f + .6f * fbm(p * 6.f, 3)); float y0 = id0 >= 2000 ? 2.05f : 0; bool nr = id0 >= 2000; float H = nr ? .058f : .080f; if (s.px < .026f && (!nr || (fabsf(p.x + 3.30f) < .20f && fabsf(p.y - y0) < .14f)) && script(p.x + p.z + 9, p.y - y0 + 3, H, 7) < .1f * s.px) s.al = mix3(hex(0x33211c), hex(0x7a2a1e), (float)(fr((p.y - y0 + 3) / H / 5) > .8f)); s.al = s.al * (1 - .7f * ss(.2f, .6f, ns(p * 3.f))); break; }
    case CART: oldWood(s, p.x, p.y + p.z, 3, hex(0x3a322d), hex(0x6a5c50)); break;
    case FEATH: { s.al = mix3(hex(0x3a3436), hex(0x8c8480), ss(.3f, 1.3f, p.y + .3f * ns(p * 5.f)) * .6f + .15f); float a = fr((p.x * 1.4f + p.y) * 26); s.ln = .5f * ss(.2f, .06f, fminf(a, 1 - a)) * (s.px < .012f); break; }
case CATH: { float n = fbm(p * .35f, 4), y = p.y + 1, x = p.x - 21.5f; s.al = mix3(hex(0x3e3634), hex(0x7a6c62), .5f + .6f * n + .15f * s.n.y); s.al = mix3(s.al, hex(0x191416), .75f * ss(.0f, .5f, ns(V(x * .45f, y * .10f, 2)) + .06f * (y - 6)));   /* fire has licked up from every window */ float c = fr(y / .85f), v = fr(x / 1.9f + .5f * floorf(y / .85f)); s.ln = .22f * fmaxf(ss(.12f, .03f, fminf(c, 1 - c)), ss(.07f, .02f, fminf(v, 1 - v))) * ss(-.2f, .25f, ns(p * .4f)); s.sky = .22f; s.wet = 0; break; }
    case HILLS: s.al = hex(0x7a6a58) * (1 + .1f * ns(p * .05f)); s.em = V(.01f, .01f, .01f); s.sky = .9f; break;
  }
  s.id = id0; }
#include "main.h"
