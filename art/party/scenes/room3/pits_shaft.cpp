// World IV, the Sulphur Pits: THE SHAFT BOTTOM. Rebuilt in real space, 2026-12-23, from its description.
// The chamber at the foot of the winding shaft, where every load came up and every shift went down. The shaft opens in the roof, its cage
// gone and its guides splintered; grey daylight falls down it onto the Owner's broad hat (he came down once, to see the gas for himself).
// Oak sets carry the roof. Left, a gallery runs off to the working face, lamps still burning along it. In the rock wall: the lamp-room
// hatch with its rows of lamps, gaps where some never came back; the shrine; the powder store behind its barred gate; and at the right a
// crack where the gas burns. Sulphur has crusted yellow in every parting of the rock.
#include "surf.h"
#include "things.h"
enum { ROCK = 1, FLOOR, OAK, IRON, SULPH, FLAME, HORN, KEG, WAX, GILT, HAT, SLATEB, SKYI, WICKER, ORE, HOLE, DARKW };
#define NEARZ 2.6f
#define MIDRECT 380, 210, 1130, 415
#define FARZ 40.f
#define STEP .60f
#define SUN_DIR V(.03f, 1, .05f)
#define SUN_TOP 9.2f
#define SUN_SOFT 10.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 8.6f
#define SHAFT_Z1 12.6f
#define GBOX -11.8f, 11.8f, -.4f, 9.f, 2.8f, 24.f
#define GCELL .08f
#define VOLUME 1
#define VOL_Z0 6.f
#define VOL_Z1 14.f
#define VOL_N 40
static const Strata BEDS = {{.05f, .99f, .06f}, {.97f, -.05f, .2f}, {-.2f, -.06f, .97f}, .46f, 1.5f, .34f, 3.6f, 5};
static const float ZB = 13.6f, XW = 11.f, SX = .05f, SZ = 10.6f, SH = 1.22f, TX = -7.3f;       // back wall, side walls; the shaft; the gallery's middle
static bool sunhit(v3 p) { float k = 6 - p.y, x = p.x + .03f * k, z = p.z + .05f * k; return fmaxf(fabsf(x - SX), fabsf(z - SZ)) < SH + .5f; }
static void setup() {}
static float roofY(float x, float z) { return 5.0f + .25f * sinf(x * .5f + 1) + .22f * ns(V(x * .5f, 2, z * .5f)); }
static float air(v3 p) { float s = smin(smin(XW - fabsf(p.x), ZB - p.z, 1.3f), roofY(p.x, p.z) - p.y, 1.1f); float sh = p.y > 3.8f ? SH - fmaxf(fabsf(p.x - SX), fabsf(p.z - SZ)) : -9; s = smax(s, sh, .15f); float tn = fminf(smin(1.22f - fabsf(p.x - TX), 2.55f - p.y, .5f), p.z - ZB + 1.6f); s = smax(s, tn, .25f); float pw = fminf(fminf(1.55f - fabsf(p.x - 7.2f), 2.35f - p.y), fminf(p.z - ZB + 1.5f, 15.7f - p.z)); return smax(s, pw, .12f); }
static float rockOut(v3 p, float &e) { Bed b = strata(p, BEDS, .1f); e = b.edge; return b.out * .9f + .16f * ns(p * .7f + V(3, 0, 1)) + (PX < .03f ? .012f * ns(p * 5.f) : 0); }
static float crystals(v3 p, float h, int seed) { float d = 9; for (int i = 0; i < 9; i++) { float a = h1(i, seed) * 6.283f, t = .15f + .75f * h1(i, seed, 2), l = h * (.45f + .55f * h1(i, seed, 3)) * (1 - .35f * t); v3 dr = nrm(V(cosf(a) * t, 1, sinf(a) * t)), f = V(cosf(a) * h * .35f * t, -.03f, sinf(a) * h * .35f * t); v3 q = p - f; float y = dot(q, dr); v3 r = q - dr * y; float w = h * (.10f + .05f * h1(i, seed, 4)); v3 u = nrm(cross(dr, V(.3f, .1f, 1))), v = cross(dr, u); float x1 = fabsf(dot(r, u)), x2 = fabsf(dot(r, v)), hx = fmaxf(x1 * .866f + x2 * .5f, x2); float cap = (y - l + w) * .62f + hx * .7f - w * .62f; d = fminf(d, fmaxf(fmaxf(hx - w, cap), -y)); } return d * .9f; }
struct Tb { v3 a, b; float w, h, sa, sb; };
static const Tb T[] = { {{-6.3f, -.1f, 8.1f}, {-6.2f, 4.25f, 8.1f}, .30f, .30f, 0, 0}, {{5.9f, -.1f, 8.0f}, {5.8f, 4.25f, 8.0f}, .30f, .30f, 0, 0}, {{-7.6f, 4.40f, 8.1f}, {7.6f, 4.42f, 8.0f}, .34f, .34f, 0, 0}, {{-6.2f, 3.2f, 8.1f}, {-5.2f, 4.25f, 8.1f}, .18f, .18f, 0, 0}, {{5.8f, 3.2f, 8.0f}, {4.8f, 4.25f, 8.0f}, .18f, .18f, 0, 0},
  {{-1.35f, 4.72f, 9.35f}, {1.45f, 4.72f, 9.35f}, .22f, .26f, 0, 0}, {{-1.25f, 4.72f, 9.3f}, {-1.25f, 4.72f, 11.9f}, .22f, .26f, 0, 0}, {{1.35f, 4.72f, 9.3f}, {1.35f, 4.72f, 11.9f}, .22f, .26f, 0, 0}, {{-1.12f, 7.5f, 9.55f}, {-1.10f, 3.35f, 9.55f}, .16f, .16f, 0, 2.2f}, {{1.22f, 7.5f, 9.55f}, {1.25f, 2.55f, 9.6f}, .16f, .16f, 0, 2.6f}, {{1.28f, 2.35f, 9.7f}, {1.75f, .05f, 9.2f}, .16f, .16f, 2.4f, 0},
  {{TX - 1.15f, 0, 12.7f}, {TX - 1.05f, 2.45f, 12.7f}, .24f, .24f, 0, 0}, {{TX + 1.15f, 0, 12.7f}, {TX + 1.05f, 2.45f, 12.7f}, .24f, .24f, 0, 0}, {{TX - 1.5f, 2.55f, 12.7f}, {TX + 1.5f, 2.55f, 12.7f}, .26f, .26f, 0, 0}, {{TX - 1.1f, 0, 17.f}, {TX - 1.0f, 2.35f, 17.f}, .2f, .2f, 0, 0}, {{TX + 1.1f, 0, 17.f}, {TX + 1.0f, 2.35f, 17.f}, .2f, .2f, 0, 0}, {{TX - 1.3f, 2.4f, 17.f}, {TX + 1.3f, 2.4f, 17.f}, .22f, .22f, 0, 0},
  {{5.55f, 0, 13.3f}, {5.6f, 2.55f, 13.3f}, .24f, .24f, 0, 0}, {{8.85f, 0, 13.3f}, {8.8f, 2.55f, 13.3f}, .24f, .24f, 0, 0}, {{5.2f, 2.62f, 13.3f}, {9.2f, 2.6f, 13.3f}, .28f, .26f, 0, 0} };
static const int NT = sizeof(T) / sizeof(Tb);
static float timb(v3 p, int &bi) { float d = 9; bi = -1; for (int i = 0; i < NT; i++) { const Tb &t = T[i]; float f = cone(p, t.a, t.b, .3f, .3f); if (f > .35f) { if (f - .05f < d) { d = f - .05f; bi = i; } continue; } float al, k = timber(p, t.a, t.b, t.w, t.h, t.sa, t.sb, i * 1.7f, al) * .9f; if (k < d) { d = k; bi = i; } } return d; }
static float tub(v3 p, int &part) { part = 0; float w = .36f + .10f * p.y, l = .62f + .06f * p.y; float o = fmaxf(fmaxf(fabsf(p.z) - w, fabsf(p.x) - l), fabsf(p.y - .62f) - .36f), in = fmaxf(fmaxf(fabsf(p.z) - w + .05f, fabsf(p.x) - l + .05f), .34f - p.y); float bd = fr(p.y / .18f), d = fmaxf(o, -in) * .95f + .006f * ss(.08f, .0f, fminf(bd, 1 - bd)); for (float x : {-.38f, .38f}) { float st = fmaxf(fmaxf(fabsf(fabsf(p.z) - w - .008f) - .012f, fabsf(p.x - x) - .035f), fabsf(p.y - .62f) - .37f); if (st < d) { d = st; part = 1; } for (float z : {-.30f, .30f}) { v3 q = p - V(x, .16f, z); float wh = fmaxf(len2(q.x, q.y) - .15f, fabsf(q.z) - .03f); if (wh < d) { d = wh; part = 1; } } } return d; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al; int pt;   // left, a near post, split and charred, a cage on its nail. Right, powder kegs
    put(h, timber(p, V(-3.42f, -.1f, 3.6f), V(-3.32f, 3.6f, 3.6f), .32f, .32f, 0, 0, 5, al) * .9f, M + OAK); put(h, timber(p, V(-3.6f, 2.66f, 3.6f), V(-1.3f, 2.85f, 3.6f), .26f, .28f, 0, 1.4f, 6, al) * .9f, M + OAK); { v3 q = p - V(-2.45f, 2.12f, 3.55f); float bd = len(q) - .35f; if (bd > .2f) put(h, bd, M + WICKER); else { float r = len2(q.x, q.z), a = atan2f(q.z, q.x), R = q.y > .04f ? .105f * sqrtf(sat(1 - sq((q.y - .04f) / .12f))) : .105f; float ba = fabsf(fr(a * 12 / 6.283f) - .5f) * 6.283f / 12 * r; float d = len2(fmaxf(0, .5f * 6.283f / 12 * r - ba), r - R) - .0035f; d = fmaxf(d, fabsf(q.y) - .16f); for (float y : {-.13f, -.04f, .04f}) d = fminf(d, len2(r - .105f, q.y - y) - .005f); d = fminf(d, fmaxf(r - .108f, fabsf(q.y + .135f) - .006f)); d = fminf(d, ell(q + V(.02f, .11f, 0), V(.045f, .022f, .024f))); put(h, d * .7f, M + WICKER); } put(h, cone(p, V(-2.45f, 2.27f, 3.55f), V(-2.45f, 2.62f, 3.55f), .004f, .004f), M + IRON); }
    { static const float K[][4] = {{3.15f, .0f, 3.7f, 0}, {3.75f, 0, 3.6f, 1}, {3.45f, .56f, 3.75f, 2}}; for (auto &k : K) { v3 q = p - V(k[0], k[1] + .27f, k[2]); if (len(q) > .7f) { put(h, len(q) - .5f, M + KEG); continue; } put(h, cask(rotZ(rotY(q, k[3]), 1.5708f), .21f, .255f, .27f, pt) * .9f, M + (pt == 1 ? WICKER : KEG)); } }
    if (VIS == 4) return h; }
  if (VIS & 1) { float a = air(p); if (a > 1.1f) put(h, a - .75f, ROCK); else { float e; v3 q = onto(air, p, a); float o = rockOut(q, e) - .16f; if (p.y > 5.3f && fmaxf(fabsf(p.x - SX), fabsf(p.z - SZ)) < SH + .6f) o = .02f; if (p.y < 1.4f && p.z > 11.9f && fabsf(p.x + 4.35f) < 1.5f) o *= .4f; float d = a - o;
      { v3 k = p - V(-4.35f, 1.92f, ZB - .6f); float hb = box(k, V(1.15f, .72f, .9f), .02f); d = smax(d, -hb, .03f); }   // the lamp-room hatch
      { v3 k = p - V(-2.42f, 1.55f, ZB - .5f); float nb = fmaxf(archRound(k.x, k.y, .26f, .52f), fmaxf(-k.y, fabsf(k.z) - .75f)); d = smax(d, -nb, .03f); }
      { v3 k = p - V(9.95f, .2f, ZB - .9f); float w = .11f * ss(2.4f, .2f, k.y) + .03f; float ck = fmaxf(fabsf(k.x - .16f * sinf(k.y * 2.3f) - .05f * ns(V(k.y * 5, 1, 1))) - w, fmaxf(k.y - 2.5f, fabsf(k.z) - 1.2f)); d = smax(d, -ck, .05f); }
      put(h, d * .8f, ROCK); }
    if (p.y > 8.6f) put(h, 10.4f - p.y, SKYI);
    { int b; put(h, timb(p, b), OAK); }
    // lamps: a row of hooks and shelves in the hatch, some empty
    { v3 k = p - V(-4.35f, 1.92f, ZB + .06f); float bd = box(k, V(1.1f, .7f, .3f)); if (bd > .3f) put(h, bd, OAK); else { for (float y : {-.66f, -.20f, .26f}) put(h, box(k - V(0, y, 0), V(1.12f, .018f, .15f), .004f), OAK); for (int r = 0; r < 3; r++) { float c = k.x / .27f + .5f, i = floorf(c); float x = (c - i - .5f) * .27f; if (fabsf(i) > 3.5f) continue; int gone = h1((int)i, r, 3) < .33f; float y = k.y + .642f - .46f * r; if (!gone) { float rr = len2(x, k.z + .02f); float ld = fmaxf(rr - .055f + .3f * fmaxf(0, y - .17f), fabsf(y - .12f) - .12f); ld = fminf(ld, fmaxf(rr - .066f, fabsf(y - .02f) - .02f)); ld = fminf(ld, fmaxf(rr - .066f, fabsf(y - .165f) - .012f)); ld = fminf(ld, len2(len2(x, y - .27f) - .035f, k.z + .02f) - .006f); bool lit = h1((int)i, r, 8) > .62f && rr > .046f && fabsf(y - .09f) < .05f; put(h, ld * .8f, lit ? HORN : IRON); } } } }
    // the shrine: a small gilded saint and one candle
    { v3 k = p - V(-2.42f, 1.55f, ZB - .02f); float bd = box(k - V(0, .35f, 0), V(.25f, .4f, .2f)); if (bd > .3f) put(h, bd, GILT); else { float bdy = cone(k, V(0, .02f, .05f), V(0, .30f, .05f), .075f, .045f); bdy = smin(bdy, len(k - V(0, .40f, .05f)) - .042f, .02f); bdy = fminf(bdy, fmaxf(len2(k.x, k.y - .41f) - .085f, fabsf(k.z - .10f) - .006f)); put(h, bdy, GILT); int pt; float c = candle(k - V(.14f, .0f, -.10f), .09f, .022f, 3, pt); put(h, c, pt ? FLAME : WAX); c = candle(k - V(-.15f, .0f, -.12f), .05f, .022f, 5, pt); put(h, c, pt ? FLAME : WAX); } }
    // the powder store: barred gate, kegs to the cap behind it, the slate that forbids a flame
    { v3 k = p - V(7.2f, 0, 13.4f); float bd = box(k - V(0, 1.2f, .8f), V(1.7f, 1.3f, 1.5f)); if (bd > .3f) put(h, bd, KEG); else { float g = 9; float x = fabsf(fr(k.x / .22f) - .5f) * .22f; g = fmaxf(len2(x, k.z) - .017f, fmaxf(fabsf(k.x) - 1.5f, k.y - 2.4f)); for (float y : {.25f, 1.25f, 2.2f}) g = fminf(g, box(k - V(0, y, 0), V(1.5f, .035f, .022f), .004f)); put(h, g, IRON); int pt; for (int r = 0; r < 4; r++) { float y = k.y - .27f - r * .50f; float c = (k.x + .27f * (r & 1)) / .56f, i = floorf(c); if (fabsf(k.x) > 1.5f) continue; v3 q = V((c - i - .5f) * .56f, y, k.z - 1.05f); if (fabsf(y) > .5f) continue; float d = cask(V(q.z, q.y, q.x), .20f, .245f, .27f, pt); put(h, d * .85f, pt == 1 ? WICKER : KEG); } put(h, box(rotZ(k - V(-.55f, 1.62f, -.09f), .05f), V(.30f, .21f, .018f), .006f), SLATEB); } }
    // the gas, burning in its crack
    { float ht; v3 q = p - V(9.95f, .12f, ZB - .95f); put(h, fire(q, .20f, .12f, 1.25f, 5, 2.7f, ht), FLAME); }
    // gallery lamps
    for (float z : {15.2f, 18.6f, 21.5f}) { v3 q = p - V(TX + .55f, 2.1f, z); int pt; if (len(q) < .5f) { float d = lantern(q, pt); put(h, d * .9f, pt == 1 ? HORN : IRON); } else put(h, len(q) - .35f, IRON); }
    // rails from the gallery side to the shaft's foot, on sleepers; the floor
    if (p.y < .5f) { float n = .05f * ns(V(p.x * .8f, 1, p.z * .8f)) + .03f * ns(V(p.x * 2.6f, 2, p.z * 2.6f)) + (PX < .03f ? .018f * ns(V(p.x * 11, 3, p.z * 11)) : 0) + .30f * ss(1.6f, .2f, a); Vo v = voro(V(p.x * 2.3f, 1, p.z * 2.3f)); if (v.r > .72f) n += .10f * sqrtf(fmaxf(0, .16f - v.a * v.a)) * 2.f; put(h, (p.y - n + .03f) * .75f, FLOOR); if (p.x < -.6f && fabsf(p.z - 10.6f) < .9f) { float rl = box(V(0, p.y - .085f, fabsf(p.z - 10.6f) - .30f), V(99, .035f, .024f), .006f); put(h, fmaxf(rl, p.x + .75f), IRON); float s = (fr(p.x / .62f) - .5f) * .62f; put(h, fmaxf(box(V(s, p.y - .02f, p.z - 10.6f), V(.085f, .045f, .52f), .015f), p.x + .7f), OAK); } } else put(h, p.y - .3f, FLOOR);
    { static const float C[][5] = {{-9.4f, .0f, 11.7f, .55f, 1}, {4.2f, 0, 12.9f, .42f, 2}, {10.4f, 0, 11.6f, .7f, 3}, {-5.6f, 2.9f, 13.15f, .3f, 4}, {3.4f, 3.7f, 13.0f, .35f, 5}, {8.9f, 3.4f, 13.0f, .4f, 6}}; for (auto &c : C) { v3 q = p - V(c[0], c[1], c[2]); if (len(q) > c[3] * 2) { put(h, len(q) - c[3] * 1.5f, SULPH); continue; } if (c[1] > 1) q = rotX(q, 1.0f); put(h, crystals(q, c[3], (int)c[4]), SULPH); } }
  }
  if (VIS & 2) { const int M = 1000; int pt; float al;
    { v3 q = p - V(-2.55f, .10f, 10.6f); float bd = len(q - V(0, .6f, 0)) - 1.f; if (bd > .3f) put(h, bd, M + OAK); else { put(h, tub(q, pt) * .9f, M + (pt ? IRON : OAK)); float o = fmaxf(ell(q - V(0, .86f, 0), V(.60f, .28f, .40f)) + .10f * (voro(q * 6.f).a - .5f), .5f - q.y); put(h, o * .6f, M + ORE); } }
    // the Owner's hat, in the light
    { v3 q = p - V(.10f, .06f, 9.75f); if (len(q) > .7f) put(h, len(q) - .5f, M + HAT); else { q = rotZ(rotX(q, .14f), .10f); float r = len2(q.x, q.z * 1.1f), wv = .03f * sinf(atan2f(q.z, q.x) * 3); float d = fmaxf(fabsf(q.y - .015f - wv * ss(.15f, .36f, r) - .10f * sq(r)) - .012f, r - .37f); d = smin(d, fmaxf(ell(q - V(0, .06f, 0), V(.165f, .17f, .15f)), q.y - .20f), .03f); put(h, d * .7f, M + HAT); } }
    // the weigh-beam: two posts and a rail, the scale hung from it, one pan down
    { put(h, timber(p, V(2.75f, 0, 9.9f), V(2.75f, 2.45f, 9.9f), .17f, .17f, 0, 0, 1, al) * .9f, M + OAK); put(h, timber(p, V(5.2f, 0, 10.0f), V(5.2f, 2.45f, 10.0f), .17f, .17f, 0, 0, 2, al) * .9f, M + OAK); put(h, timber(p, V(2.45f, 2.52f, 9.9f), V(5.5f, 2.52f, 10.0f), .18f, .19f, 0, 0, 3, al) * .9f, M + OAK); v3 c = V(3.95f, 1.98f, 9.95f), l = c + V(-.72f, -.12f, 0), r = c + V(.72f, .12f, 0); float d = cone(p, l, r, .022f, .022f); d = fminf(d, len(p - c) - .05f); for (v3 e : {l, r}) { float L = e.x < c.x ? .78f : .70f; for (int i = 0; i < 3; i++) { float a = i * 2.094f; d = fminf(d, cone(p, e, e + V(cosf(a) * .23f, -L, sinf(a) * .23f), .006f, .006f)); } v3 q = p - e + V(0, L, 0); d = fminf(d, fmaxf(len2(q.x, q.z) - .26f, fabsf(q.y - .3f * sq(len2(q.x, q.z))) - .012f) * .8f); } put(h, d, M + IRON); put(h, chain(p, V(3.95f, 2.45f, 9.95f), V(3.95f, 2.0f, 9.95f), .04f, .008f, 0), M + IRON); v3 q = p - l + V(0, .66f, 0); put(h, (ell(q, V(.17f, .12f, .15f)) + .05f * (voro(q * 9.f).a - .5f)) * .7f, M + ORE); }
    { static const float K[][3] = {{4.35f, 10.9f, .3f}, {4.95f, 11.2f, 1.1f}}; for (auto &k : K) { v3 q = p - V(k[0], .29f, k[1]); if (len(q) > .7f) { put(h, len(q) - .5f, M + KEG); continue; } put(h, cask(rotZ(rotY(q, k[2]), 1.5708f), .21f, .26f, .28f, pt) * .9f, M + (pt == 1 ? WICKER : KEG)); } }
  }
  return h; }
static float shaftat(v3 p) { return .75f; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .45f, p.y * .8f, p.z * .45f), 4); k = .10f * ss(2.6f, 4.8f, p.y + 1.2f * n) * sat(.6f + n) + .015f; float w = expf(-sq((p.x + 7) / 3.f)) + expf(-sq((p.x - 9) / 2.6f)); return mix3(V(.20f, .165f, .08f), V(.52f, .34f, .12f), sat(w)); }
static const Lamp LAMPS[] = {
  {{.1f, .8f, 10.3f}, {.80f, .86f, .92f}, 4.2f, 11, 1},                         // the daylight, thrown up off the floor
  {{TX + .3f, 1.8f, 14.8f}, {1.f, .72f, .40f}, 6.f, 9, 1}, {{TX + .2f, 1.7f, 19.f}, {1.f, .70f, .38f}, 5.f, 7, 1},
  {{9.7f, 1.0f, 12.0f}, {1.f, .66f, .30f}, 7.f, 9.5f, 1},                       // the gas
  {{-4.3f, 2.0f, 12.7f}, {1.f, .74f, .42f}, 2.6f, 4.f, 0}, {{-2.4f, 1.95f, 12.9f}, {1.f, .80f, .50f}, 1.8f, 2.4f, 0},
  {{-1.2f, 2.6f, 3.2f}, {.78f, .72f, .62f}, 1.0f, 13, 0},
};
#define NLAMP 7
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n1 = ns(p * 1.1f), n2 = fbm(p * 4.f, 3);
  switch (s.id) {
    case ROCK: { v3 q = onto(air, p, air(p)); Bed b = strata(q, BEDS, .1f); v3 c = mix3(hex(0x4e4334), hex(0x7e6e52), h1(b.i, 5)); c = mix3(c, hex(0x6a4a30), .6f * ss(-.1f, .6f, n1 + .5f * (h1(b.i, 9) - .5f))); s.al = c * (1 + .24f * n2) * (.86f + .28f * b.h); s.ln = .75f * ss(.020f, .006f, b.edge); float su = ss(.10f, .0f, b.edge) * ss(.05f, .5f, ns(p * .9f + V(4, 0, 0))); s.al = mix3(s.al, mix3(hex(0xa8902c), hex(0xd2be4c), .5f + .5f * ns(p * 9.f)), .85f * su); float pick = fr(dot(p, V(.8f, .5f, .8f)) * 7 + n1); s.ln = fmaxf(s.ln, .28f * ss(.09f, .03f, fminf(pick, 1 - pick)) * ss(.1f, .4f, ns(p * 2.f)));
      if (p.y > 5.3f && fabsf(p.x - SX) < SH + .4f && fabsf(p.z - SZ) < SH + .4f) woodSurf(s, p.y, p.x + p.z, hex(0x4a4034), hex(0x6e604c), .28f); s.wet = .3f; s.gl = 18; break; }
    case FLOOR: { Vo v = voro(V(p.x * 2.3f, 1, p.z * 2.3f)); s.al = mix3(hex(0x3e362b), hex(0x655845), .5f + .6f * n2) * (v.r > .72f && v.a < .4f ? 1.25f : 1.f); float su = ss(.35f, .7f, ns(V(p.x * .8f, 6, p.z * .8f))); s.al = mix3(s.al, hex(0xb09a34), .6f * su); s.wet = .5f * ss(.1f, .5f, ns(V(p.x * .6f, 9, p.z * .6f))); s.gl = 24; break; }
    case OAK: { bool up = fabsf(s.n.y) < .4f; int b = -1; if (id0 < 1000) timb(p, b); if (b >= 0) up = fabsf(T[b].b.y - T[b].a.y) > 1.f; else if (id0 >= 2000) up = p.x < -2.85f && p.y < 2.6f; woodSurf(s, up ? p.y : p.x, up ? p.x + p.z : p.y + p.z, hex(0x43351f), hex(0x715a3a), 0); float ch = ss(.1f, .5f, ns(V(p.x * .9f, p.y * .7f, p.z * .9f + (b & 3)))); if (id0 != 1000 + OAK) { s.al = mix3(s.al, hex(0x1b1614), .85f * ch); if (ch > .8f) { Vo v = voro(p * 7.f); float g = ss(.07f, .02f, v.b - v.a) * ss(.35f, .6f, ns(p * 1.3f + V(b, 0, 0))); if (g > .5f) { s.al = hex(0xe8741c); s.em = V(.02f, .02f, .02f); } } } break; }
    case IRON: blackIron(s, .8f); break;
    case SULPH: s.al = mix3(hex(0xa88c24), hex(0xe6d45c), sat(.5f + .5f * ns(p * 9.f) + .3f * s.n.y)); s.wet = .9f; s.gl = 20; break;
    case FLAME: flameSurf(s, p.x > 5 ? sat(p.y / 1.4f) : .3f); break;
    case HORN: s.al = hex(0xffd382); s.em = V(.05f, .05f, .05f); break;
    case KEG: woodSurf(s, p.y, p.x + p.z, hex(0x4e3a24), hex(0x7a5e3c), 0); break;
    case WICKER: s.al = mix3(hex(0x6e5834), hex(0x9a7e4c), .5f + .5f * ns(p * 20.f)); break;
    case WAX: waxSurf(s); break;
    case GILT: s.al = mix3(hex(0xa07a34), hex(0xd8b050), .5f + .5f * ns(p * 14.f)); s.wet = 1; s.gl = 20; break;
    case HAT: { s.al = hex(0x2e2a2c) * (1 + .3f * n2); v3 q = p - V(.10f, .06f, 9.75f); if (q.y > .055f && q.y < .095f) s.al = hex(0x6e2f24); s.wet = .2f; break; }
    case SLATEB: { s.al = hex(0x32353a); float u = p.x * 24, v = p.y * 13; float w = fabsf(fr(v) - .5f), g = ns(V(u, floorf(v) * 3, 1)); if (fabsf(p.y - 1.62f) < .15f && fabsf(p.x - 6.65f) < .22f && w < .16f && g > -.05f) s.al = hex(0xb8b4a6); break; }
    case ORE: s.al = mix3(hex(0x6a5a34), hex(0xc4ac44), ss(-.1f, .4f, ns(p * 8.f))); s.wet = .4f; break;
    case SKYI: s.al = hex(0xc4d0d8); s.em = V(.1f, .1f, .1f); s.sky = 1; break;
  }
  s.id = id0; }
#include "main.h"
