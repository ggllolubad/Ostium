// World V, the Storm Foundry: THE ANVIL LINE. Rebuilt in real space, 2026-12-22, from its description.
// The forging shop, a long low hall seen down its length. Brick hearths stand in bays down both sides, each under a great brick hood that
// is carried by two brick piers and an oak beam; the smoke goes up its flue and out. Between them the trip hammers: an oak helve on a
// frame, its iron head over an anvil block, its tail struck down by the cams of the long timber shaft the water turns along each wall.
// Iron plates down the middle, cinders at the sides, the anvil line's chain lying from ring to ring. King-post trusses overhead; the storm
// has broken the roof and rain falls through onto the plates. At the far end the great doors stand open on the yard, where it is raining.
#include "surf.h"
#include "things.h"
enum { WALL = 1, HEARTH, HOOD, COAL, FLAME, OAK, IRON, PLATE, CINDER, ROOF, SKYI, YARD, BRONZE, STONE, WATERT, HOT, WICKER, LEATHER };
#define NEARZ 2.6f
#define MIDRECT 390, 60, 1070, 425
#define FARZ 60.f
#define STEP .72f
#define SUN_DIR V(.10f, 1, -.12f)
#define SUN_TOP 8.4f
#define SUN_SOFT 9.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 9.5f
#define SHAFT_Z1 15.f
#define GBOX -7.0f, 7.0f, -.3f, 7.6f, 2.8f, 19.2f
#define GCELL .06f
static const float XW = 6.7f, ZB = 17.2f, EAVE = 4.7f, PITCH = .46f;          // walls, the end wall, wall top, roof slope
static const float HZL[] = {7.5f, 11.3f, 15.0f}, HZR[] = {8.6f, 12.4f, 15.9f}; // hearths, left and right: their middles
static const float HXI = 4.55f, HHL = 1.02f, HTOP = 1.0f, LIP = 2.52f;         // hearth front, half length, table height, the hood's lip
static const float HX0 = 1.2f, HX1 = 3.0f, HZ0 = 11.0f, HZ1 = 13.7f;            // the hole in the roof
static bool sunhit(v3 p) { float k = 6 - p.y, x = p.x + .10f * k, z = p.z - .12f * k; return x > HX0 - .4f && x < HX1 + .4f && z > HZ0 - .4f && z < HZ1 + .4f; }
static void setup() {}
static float roofY(float x) { return EAVE + (XW - fabsf(x)) * PITCH; }
static float hearth(v3 q, bool cold, int seed, int &id, float &gl) {   // q: x in from the wall's face toward the aisle (0 at the wall), y, z from its middle
  float D = XW - HXI; id = HEARTH; gl = 0; float d = 9;
  // the table, with an arched ash hole in its front
  float tb = smax(fmaxf(q.x - D, fabsf(q.z) - HHL), q.y - HTOP, .03f); if (tb < .3f && tb > -.2f) { float u = q.x > D - .05f ? q.z : q.x; Rel b = brick(u, q.y, .7f, seed); tb -= b.out; float ah = archRound(q.z, q.y, .30f, .28f); tb = smax(tb, -fmaxf(ah, D - .5f - q.x), .02f); }
  // the trough of the fire, sunk in the table
  float tr = box(q - V(D * .52f, HTOP, 0), V(D * .36f, .13f, HHL - .24f), .04f); tb = smax(tb, -tr, .02f); d = tb;
  if (q.y > HTOP - .3f && q.y < HTOP + .5f && tr < .3f) { float g; float c = coals(q.x, q.z, .11f, seed, g); float hp = HTOP - .04f + .17f * expf(-sq((q.x - D * .5f) / .38f) - sq(q.z / .5f)); float cd = fmaxf((q.y - hp - c) * .7f, tr - .02f); if (cd < d) { d = cd; id = COAL; gl = g; } }
  // two piers and the oak bressumer they carry
  for (float s : {-1.f, 1.f}) { float pr = box(q - V(D - .13f, (HTOP + LIP) * .5f, s * (HHL - .12f)), V(.12f, (LIP - HTOP) * .5f + .03f, .115f)); if (pr < .1f) { Rel b = brick(fabsf(q.z * s - HHL + .12f) > .10f ? q.x : q.z, q.y, .6f, seed + 3); pr -= b.out; } if (pr < d) { d = pr; id = HEARTH; } }
  float bs = box(q - V(D - .16f, LIP + .11f, 0), V(.19f, .13f, HHL + .12f), .02f) - .006f * ns(V(q.x * 9, q.y * 9, q.z * 2)); if (bs < d) { d = bs; id = OAK; }
  // the hood: four leaning brick faces into a square flue
  float t = sat((q.y - LIP - .2f) / 1.75f), hx = mixf(D + .02f, .95f, t), hz = mixf(HHL + .06f, .42f, t); float hd = fmaxf(fmaxf(q.x - hx, fabsf(q.z) - hz) * .82f, LIP + .22f - q.y); if (hd < .3f && hd > -.2f) { bool fr0 = q.x - hx > fabsf(q.z) - hz; Rel b = brick(fr0 ? q.z : q.x, q.y * 1.12f, .65f, seed + 5); hd -= b.out; } float in = fmaxf(fmaxf(q.x - hx + .16f, fabsf(q.z) - hz + .16f) * .82f, -.0f - q.x); if (q.y < 5) hd = smax(hd, -in, .02f); if (hd < d) { d = hd; id = HOOD; }
  if (t > .05f && t < .98f) for (float y : {LIP + .75f, LIP + 1.45f}) { float tt = sat((y - LIP - .2f) / 1.75f), X = mixf(D + .02f, .95f, tt), Z = mixf(HHL + .06f, .42f, tt); float st = fmaxf(fabsf(fmaxf(q.x - X, fabsf(q.z) - Z)) - .018f, fabsf(q.y - y) - .03f); if (st < d) { d = st * .85f; id = IRON; } }   // iron straps round it
  if (!cold && SKIP_ID != FLAME) { float ht, f = fire(q - V(D * .60f, HTOP + .04f, 0), .66f, .52f, 1.45f + .25f * h1(seed), 9, seed * 1.7f, ht); if (f < d) { d = f; id = FLAME; gl = ht; } }
  return d; }
static bool atHearth(v3 p, v3 &q, bool &cold, int &seed) { bool R = p.x > 0; const float *Z = R ? HZR : HZL; int b = 0; for (int i = 1; i < 3; i++) if (fabsf(p.z - Z[i]) < fabsf(p.z - Z[b])) b = i; q = V(XW - fabsf(p.x), p.y, p.z - Z[b]); cold = R && b == 0; seed = 3 + b * 2 + R; return true; }
// a trip hammer. q: x toward the aisle from the cam shaft (at x 0), the head at x 2.75
static float hammer(v3 q, float lift, int seed, int &id) { float bd = box(q - V(1.4f, .85f, 0), V(1.8f, 1.15f, .5f)); id = OAK; if (bd > .3f) return bd; float d = 9, al; v3 pv = V(1.15f, 1.02f, 0); v3 a = V(-.02f, 1.02f - lift * .45f, 0), b = V(2.95f, 1.02f + lift, 0);
  d = timber(q, a, b, .15f, .19f, 0, 0, seed, al); for (float s : {-1.f, 1.f}) { d = fminf(d, timber(q, V(pv.x, 0, s * .27f), V(pv.x, 1.42f, s * .27f), .16f, .16f, 0, 0, seed + s, al)); d = fminf(d, timber(q, V(pv.x - .62f, .05f, s * .27f), V(pv.x - .06f, .85f, s * .27f), .11f, .11f, 0, 0, seed + 2 + s, al)); } d = fminf(d, box(q - V(pv.x, 1.36f, 0), V(.09f, .07f, .42f), .015f)); d = fminf(d, box(q - V(pv.x - .1f, .05f, 0), V(.85f, .07f, .36f), .02f));
  float ir = cylZ(q - pv, .045f, .36f, .01f); v3 h = q - V(2.80f, 1.02f + lift * .96f, 0); float hh = box(rotZ(h, -.1f) - V(0, -.10f, 0), V(.13f, .30f, .12f), .03f); ir = fminf(ir, hh); for (float x : {.12f, 1.75f, 2.45f}) { v3 c = a + (b - a) * (x / 2.95f); ir = fminf(ir, box(rotZ(q - c, -.12f * lift), V(.028f, .108f, .088f), .006f)); } if (ir < d) { d = ir; id = IRON; }
  float an = fmaxf(box(q - V(2.83f, .28f, 0), V(.24f - .05f * ss(.2f, .5f, q.y), .28f, .22f), .03f), -9); if (an < d) { d = an; id = IRON; } float ho = box(q - V(2.86f, .585f, .02f), V(.20f, .026f, .04f), .012f); if (ho < d) { d = ho; id = HOT; } return d * .9f; }
static float camshaft(v3 p, int &id) { float d = len2(p.x, p.y) - .20f - .006f * ns(V(p.x * 9, p.y * 9, p.z)); id = OAK; if (d > .6f) return d - .3f; float a = atan2f(p.y, p.x); float z = fr(p.z / .9f) - .5f; float st = fmaxf(len2(p.x, p.y) - .215f, fabsf(z * .9f) - .03f); if (st < d) { d = st; id = IRON; } (void)a; return d; }
static const float CAMZ[] = {9.4f, 13.2f};                                     // hammers: left at [0], right at [0] + 1.1, and one more each behind
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al; int id;   // an oak post of the first truss at the left, its brace; the hoist's chain and block at the right
    v3 a = V(-3.06f, -.1f, 3.5f); put(h, timber(p, a, V(-3.04f, 3.6f, 3.5f), .34f, .34f, 0, 0, 4, al) * .9f, M + OAK); put(h, timber(p, V(-2.98f, 2.05f, 3.5f), V(-1.68f, 3.35f, 3.5f), .22f, .20f, 0, 0, 7, al) * .9f, M + OAK); for (float y : {.95f, 2.05f}) put(h, box(p - V(-3.05f, y, 3.5f), V(.182f, .045f, .182f), .012f), M + IRON);
    { v3 q = p - V(-2.82f, 1.92f, 3.29f); if (len(q + V(0, .4f, 0)) > .9f) put(h, len(q + V(0, .4f, 0)) - .7f, M + IRON); else { float d = cone(p, V(-2.94f, 1.93f, 3.36f), V(-2.94f, 1.95f, 3.16f), .014f, .011f); for (float s : {-1.f, 1.f}) { d = fminf(d, cone(q, V(-.12f + s * .012f, .0f, -.06f), V(-.12f + s * .035f, -.62f, -.06f), .012f, .010f)); d = fminf(d, cone(q, V(-.12f + s * .012f, .0f, -.06f), V(-.12f - s * .03f, .16f, -.06f), .013f, .016f)); } put(h, d, M + IRON); } }   // tongs on their peg
    { v3 b = V(2.52f, 2.72f, 3.6f); v3 pk = p - V(.20f, 0, 0), q = pk - b; float d = chain(pk, V(2.44f, 4.f, 3.6f), V(2.44f, 1.95f, 3.6f), .044f, .0085f, 0); d = fminf(d, chain(pk, V(2.60f, 4.f, 3.6f), V(2.60f, 1.35f, 3.62f), .044f, .0085f, 0)); put(h, d, M + IRON); (void)q; v3 k = pk - V(2.44f, 1.80f, 3.6f); float r = len2(k.x, k.y); float bl = fmaxf(r - .115f, fabsf(k.z) - .055f); bl = fminf(bl, box(k, V(.03f, .17f, .068f), .008f)); put(h, bl * .9f, M + (r < .1f ? OAK : IRON)); float hk = len2(len2(k.x - .02f, k.y + .27f) - .075f, k.z) - .020f; if (k.x < -.02f && k.y > -.27f) hk = .2f; hk = fminf(hk, cone(k, V(0, -.15f, 0), V(.03f, -.20f, 0), .018f, .02f)); put(h, hk * .8f, M + IRON); }
    (void)id; if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.z > ZB + .8f || (p.y > roofY(p.x) + .3f)) {   // the yard and the sky
      float s = 37 - p.z; put(h, s, SKYI); put(h, fmaxf(p.y - .0f, ZB - p.z) , YARD); float x = p.x, z = p.z - 27; float bl = fmaxf(fmaxf(fabsf(x + 3.2f) - 2.2f, fabsf(z) - 2), p.y - 3.4f - (2.2f - fabsf(x + 3.2f)) * .8f); bl = fminf(bl, fmaxf(fmaxf(fabsf(x - 1.9f) - .42f + .02f * p.y, fabsf(z + 1) - .4f), p.y - 7.2f)); bl = fminf(bl, fmaxf(fmaxf(fabsf(x - 4.2f) - 1.9f, fabsf(z - 2) - 2), p.y - 2.4f - .4f * (4.6f - x))); put(h, bl * .7f, YARD); }
    { float L = XW - fabsf(p.x), E = ZB - p.z, a = fminf(L, E); if (p.z > ZB - .5f || a < .5f) { bool e = E < L; float u = e ? p.x : p.z; Block b = ashlar(u, p.y, .40f, .72f, .85f, e ? 7 : p.x < 0 ? 5 : 6); float d = a - (fabsf(a) < .3f ? b.out : 0) - .08f * ss(.5f, .44f, p.y); if (e) { float dr = archSeg(p.x, p.y, 1.62f, 2.7f, .55f); d = smax(d, -dr, .05f); d = fmaxf(d, p.z - ZB - .8f); float rg = fmaxf(fmaxf(-dr, dr - .42f), fabsf(p.z - ZB) - .06f); if (rg < .2f && p.y > 2.6f) { Block v = voussoir(atan2f(p.x, p.y - .57f) * 2.66f, fmaxf(dr, .001f), .42f, 2.4f, .8f, 3); rg -= v.out; } if (p.y > 2.6f) put(h, rg * .9f, STONE);
          for (float s : {-1.f, 1.f}) { v3 q = p - V(s * 1.62f, 0, ZB + .2f); q = rotY(q, s * 1.15f); q.x *= -s; float lf = box(q - V(.80f, 1.5f, 0), V(.80f, 1.5f, .045f), .01f); lf = 9; { v3 k = p - V(s * 2.42f, 1.62f, ZB - .16f); lf = box(k, V(.80f, 1.62f, .05f), .01f) + .006f * ss(.03f, .01f, fabsf(fr(k.x / .27f) - .5f) * .27f); put(h, lf, OAK); for (float y : {-1.05f, .95f}) put(h, box(k - V(-s * .02f, y, -.055f), V(.78f, .05f, .012f), .005f), IRON); } } } put(h, fmaxf(d, p.y - roofY(p.x) - .1f) * .86f, WALL); } else put(h, a - .25f, WALL); }
    // hearths
    { v3 q; bool cold; int sd, id; float gl; atHearth(p, q, cold, sd); float bd = box(q - V(.9f, 2.4f, 0), V(1.35f, 2.6f, 1.25f)); if (bd > .5f) put(h, bd - .1f, HEARTH); else { float d = hearth(q, cold, sd, id, gl); put(h, d * .88f, id); } }
    // the cam shafts along the walls, and their hammers
    if (p.y < 2.6f) for (float s : {-1.f, 1.f}) { int id; v3 q = V(s * p.x, p.y, p.z); if (q.x < 0) { put(h, 1.2f + fabsf(p.x), OAK); continue; }
      for (int i = 0; i < 2; i++) { float z = CAMZ[i] + (s > 0 ? 1.1f : 0); if (fabsf(p.z - z) > 1.6f) { put(h, fabsf(p.z - z) - .7f, OAK); continue; } v3 k = V(XW - .95f - q.x, p.y, p.z - z); int id2; float d = hammer(k, s < 0 ? .30f : (i ? .02f : .20f), 5 + i + (s > 0) * 3, id2); put(h, d, id2); float c = camshaft(V(k.x + .22f, p.y - 1.02f, k.z), id); c = fmaxf(c, fabsf(k.z) - .75f); put(h, c, id); for (int j = 0; j < 3; j++) { v3 g = rotZ(V(k.x + .22f, p.y - 1.02f, k.z), j * 2.094f + .5f); put(h, box(g - V(.27f, 0, 0), V(.10f, .045f, .07f), .01f), OAK); } for (float zz : {-.68f, .68f}) put(h, box(V(k.x + .22f, p.y - .40f, k.z - zz), V(.17f, .42f, .10f), .02f), OAK); } }
    // the roof: king-post trusses, purlins, boards; torn open once
    { float ry = roofY(p.x), d = (ry - p.y) * .9f; if (p.y > 3.f) { float hx = fmaxf(HX0 - p.x, p.x - HX1), hz = fmaxf(HZ0 - p.z, p.z - HZ1), hole = fmaxf(hx, hz) + .16f * ns(V(p.x * 3, 2, p.z * 1.2f)) + .22f * ns(V(floorf(p.z / .24f) * 3.7f, 5, p.x > 2 ? 1 : 0)); float bz = fr(p.z / .24f); float sh = smax(-d * 1 + .0f, d - .09f, .01f); (void)sh; float bd = fabsf(d - .0f) - .03f + .012f * ss(.08f, .0f, fminf(bz, 1 - bz)); bd = fmaxf(bd, -hole * .7f); put(h, bd * .85f, ROOF); if (hole > .05f || 1) { }
        if (d < 1.2f) for (float x : {1.7f, 3.5f, 5.3f}) { float yy = roofY(x) - .12f; put(h, box(V(fabsf(p.x) - x, p.y - yy, 0), V(.075f, .085f, 99), .015f), OAK); }
        for (float z : {6.1f, 9.9f, 13.85f, 16.6f}) { float dz = fabsf(p.z - z); if (dz > .8f) { put(h, dz - .3f, OAK); continue; } float al, t = timber(p, V(-XW, EAVE - .18f, z), V(XW, EAVE - .14f, z), .26f, .32f, 0, 0, z, al); float t2 = timber(V(fabsf(p.x), p.y, p.z), V(XW + .2f, EAVE - .10f, z), V(-.05f, EAVE + XW * PITCH - .26f, z), .20f, .22f, 0, 0, z + 1, al); float t3 = timber(p, V(0, EAVE - .1f, z), V(0, EAVE + XW * PITCH - .2f, z), .22f, .22f, 0, 0, z + 2, al); float t4 = timber(V(fabsf(p.x), p.y, p.z), V(.1f, EAVE + .15f, z), V(2.7f, EAVE + (XW - 2.7f) * PITCH - .22f, z), .15f, .16f, 0, 0, z + 3, al); put(h, fminf(fminf(t, t2), fminf(t3, t4)) * .9f, OAK); put(h, box(p - V(0, EAVE - .16f, z), V(.05f, .20f, .145f), .01f), IRON); } } else put(h, 1.4f, ROOF); }
    // floor: plates down the middle, cinders at the sides
    if (p.y < .5f) { float e = fabsf(p.x) - 2.55f; Rel pl = plates(p.z + 9, p.x + 9.f, 1.35f, .92f, 4); float c = .02f + .035f * ns(V(p.x * 1.6f, 1, p.z * 1.6f)) + .018f * ns(V(p.x * 6, 2, p.z * 6)) + (PX < .03f ? .02f * ns(V(p.x * 19, 3, p.z * 19)) : 0) + .10f * ss(5.2f, 6.6f, fabsf(p.x)); float o = mixf(pl.out - .01f, c, ss(-.02f, .12f, e + .10f * ns(V(p.z * 1.3f, 2, p.x > 0)))); if (p.z < ZB + .8f) put(h, (p.y - o) * .88f, e + .10f * ns(V(p.z * 1.3f, 2, p.x > 0)) > .03f ? CINDER : PLATE); } else put(h, p.y - .3f, PLATE); }
  if (VIS & 2) { const int M = 1000;
    // the anvil line's chain, from ring to ring down the plates
    { v3 R[] = {{-.95f, .05f, 7.6f}, {-.15f, .05f, 9.7f}, {-.60f, .05f, 12.0f}, {-.2f, .05f, 14.4f}}; if (p.y < .4f) { for (int i = 0; i < 3; i++) { v3 a = R[i], b = R[i + 1]; float t = sat((p.z - a.z) / (b.z - a.z)); v3 q = p; q.x -= .22f * sinf(t * 6.283f) * (i & 1 ? 1 : -1); q.y -= .012f; put(h, chain(q, a, b, .075f, .015f, 0) * .8f, M + IRON); } for (auto &r : R) { v3 q = rotX(p - r, .5f); put(h, len2(len2(q.x, q.y - .02f) - .075f, q.z) - .014f, M + IRON); } } else put(h, p.y - .2f, M + IRON); }
    // two smiths' anvils on their stumps before the hearths, and what was left on them
    { v3 A[] = {{-3.55f, 0, 7.15f}, {3.45f, 0, 8.3f}, {-3.4f, 0, 11.3f}}; for (int i = 0; i < 3; i++) { v3 q = p - A[i]; float bd = len(q - V(0, .5f, 0)) - .75f; if (bd > .2f) { put(h, bd, M + OAK); continue; } q = rotY(q, i == 1 ? 2.7f : .45f); float r = len2(q.x, q.z); put(h, fmaxf(r - .25f - .012f * sinf(atan2f(q.z, q.x) * 9 + i), fabsf(q.y - .28f) - .29f) * .8f, M + OAK); put(h, fmaxf(fabsf(r - .262f) - .008f, fabsf(q.y - .46f) - .022f), M + IRON); put(h, anvil((q - V(0, .57f, 0)) * .8f) * 1.2f, M + IRON); if (i == 0) put(h, box(rotY(q - V(.0f, .96f, .0f), .5f), V(.26f, .014f, .018f), .006f), M + HOT); } }
    // the slack tub, a basket of charcoal, a half-dressed bell let down on its hoist
    { v3 q = p - V(-2.75f, 0, 9.0f); float bd = len(q - V(0, .3f, 0)) - .6f; if (bd > .2f) put(h, bd, M + OAK); else { float r = len2(q.x, q.z), R = .34f + .04f * q.y / .6f, d = fmaxf(fabsf(r - R) - .022f, fabsf(q.y - .29f) - .29f); d = fminf(d, fmaxf(r - R, fabsf(q.y - .04f) - .03f)); put(h, d, M + OAK); for (float y : {.12f, .44f}) put(h, fmaxf(fabsf(r - R - .026f) - .007f, fabsf(q.y - y) - .022f), M + IRON); put(h, fmaxf(r - R, fabsf(q.y - .47f) - .01f), M + WATERT); } }
    { v3 t = V(.95f, 4.42f, 13.85f), b = V(.95f, 3.32f, 13.8f); float bd = len(p - V(.95f, 2.9f, 13.8f)) - 1.1f; if (bd > .3f) put(h, bd - .0f, M + BRONZE); else { put(h, bell(p - b, .95f), M + BRONZE); } put(h, chain(p, t + V(0, .1f, 0), b + V(0, .05f, 0), .07f, .014f, 0), M + IRON); }
    { v3 q = p - V(-1.35f, 3.25f, 9.9f); put(h, chain(p, V(-1.35f, 4.5f, 9.9f), V(-1.35f, 3.05f, 9.9f), .06f, .012f, 0), M + IRON); put(h, chain(p, V(-1.35f, 4.5f, 9.9f), V(-3.1f, 4.48f, 9.9f), .06f, .012f, .5f), M + IRON); v3 k = q - V(0, -.34f, 0); float hk = len2(len2(k.x, k.y) - .085f, k.z) - .020f; if (k.x < -.03f && k.y > .0f) hk = .2f; put(h, hk * .8f, M + IRON); }
  }
  return h; }
static float shaftat(v3 p) { return p.y > 0 ? .6f : 0; }
static const Lamp LAMPS[] = {
  {{-4.30f, 1.80f, 7.5f}, {1.f, .66f, .34f}, 8.5f, 12, 1}, {{-4.30f, 1.80f, 11.3f}, {1.f, .66f, .34f}, 7.0f, 10.5f, 1}, {{-4.35f, 1.80f, 15.0f}, {1.f, .68f, .36f}, 6.f, 9, 1},
  {{4.30f, 1.80f, 12.4f}, {1.f, .66f, .34f}, 8.0f, 11.5f, 1}, {{4.35f, 1.80f, 15.9f}, {1.f, .68f, .36f}, 6.f, 9, 1}, {{4.9f, 1.35f, 8.6f}, {1.f, .40f, .16f}, 3.0f, 4.5f, 1},
  {{-5.35f, 1.6f, 7.5f}, {1.f, .72f, .36f}, 3.f, 2.f, 0}, {{-5.35f, 1.6f, 11.3f}, {1.f, .72f, .36f}, 3.f, 2.f, 0}, {{5.35f, 1.6f, 12.4f}, {1.f, .72f, .36f}, 3.f, 2.f, 0},   // inside the hoods
    // the nearest right one has burnt down
  {{0, 2.4f, 18.6f}, {.62f, .74f, .88f}, 2.6f, 9, 1},                          // wet daylight at the doors
  {{-.8f, 3.2f, 3.4f}, {.78f, .60f, .46f}, .7f, 15, 0},
};
#define NLAMP 11
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; v3 q; bool cold; int sd, id; float gl;
  float sootk = ss(1.6f, 4.2f, p.y) * .45f + .25f * ss(.0f, .5f, ns(p * .7f));
  switch (s.id) {
    case WALL: case STONE: { bool e = ZB - p.z < XW - fabsf(p.x); Block b = ashlar(e ? p.x : p.z, p.y, .40f, .72f, .85f, e ? 7 : p.x < 0 ? 5 : 6); if (s.id == STONE) b = voussoir(atan2f(p.x, p.y - .57f) * 2.66f, fmaxf(archSeg(p.x, p.y, 1.62f, 2.7f, .55f), .001f), .42f, 2.4f, .8f, 3); stoneSurf(s, b, p, hex(0x5a4d42), hex(0x7e6d5a), hex(0x7a4e34), .3f, 0, -9); s.wet *= .5f; s.al = s.al * (1 - .8f * sootk);
      break; }
    case HEARTH: case HOOD: { atHearth(p, q, cold, sd); float D = XW - HXI, u; int o = 0; if (s.id == HOOD) { u = s.n.x * (p.x > 0 ? -1 : 1) > .4f ? q.z : q.x; o = 5; } else { bool pier = q.y > HTOP + .02f && q.y < LIP; u = pier ? (fabsf(s.n.z) > .6f ? q.x : q.z) : (q.x > D - .05f ? q.z : q.x); o = pier ? 3 : 0; } brickSurf(s, brick(u, s.id == HOOD ? q.y * 1.12f : q.y, .67f, sd + o), hex(0x5e3222), hex(0x8f5236), sat(.45f * ss(LIP + .9f, LIP + .2f, q.y) * (s.id == HOOD) + sootk * .8f + .5f * ss(.1f, .6f, ns(p * 1.6f)))); break; }
    case COAL: atHearth(p, q, cold, sd); { float g; coals(q.x, q.z, .11f, sd, g); coalSurf(s, g, cold ? .22f : .82f - .5f * ss(.35f, .8f, fabsf(q.z))); } break;
    case FLAME: atHearth(p, q, cold, sd); flameSurf(s, sat((q.y - HTOP) / 1.55f)); break;
    case OAK: { bool up = fabsf(s.n.y) < .5f && false; (void)up; float al = p.x, ac = p.y + p.z; if (id0 >= 2000 && p.x < -2.8f) { al = p.y; ac = p.x + p.z; } else if (p.y > 3 && fabsf(s.n.z) < .5f && fabsf(p.x) > 1.4f) { al = p.x; ac = p.z + p.y * .2f; } woodSurf(s, al, ac, hex(0x3a2a1c), hex(0x614630), 0); s.al = s.al * (1 - .55f * ss(2.5f, 5.f, p.y)); s.wet = .2f; break; }
    case ROOF: woodSurf(s, p.x, p.z, hex(0x2c211a), hex(0x43342a), .24f); break;
    case IRON: blackIron(s, .5f); break;
    case PLATE: { Rel pl = plates(p.z + 9, p.x + 9.f, 1.35f, .92f, 4); blackIron(s, .75f); s.al = s.al * (.85f + .4f * pl.h); s.ln = .8f * ss(.012f, .004f, pl.edge); float pud = ss(.10f, .35f, ns(V(p.x * .7f, 4, p.z * .7f)) + .6f * ss(2.6f, .8f, len2(p.x - 1.9f, (p.z - 12.f) * .7f))); s.wet = .6f + .4f * pud; s.gl = 22 + 60 * pud; s.al = s.al * (1 - .35f * pud);
      // where the storm came down the shafting: burns branching over the plates
      break; }
    case CINDER: { float n = fbm(p * 5.f, 3); s.al = mix3(hex(0x2b2421), hex(0x4c4038), .5f + .6f * n); Vo c = voro(p * 11.f); if (c.r > .985f && c.a < .22f) { s.al = hex(0xe07020); s.em = V(.02f, .02f, .02f); } s.wet = .1f; break; }
    case SKYI: { float n = fbm(V(p.x * .22f + 3, p.y * .42f, 1), 4); s.al = mix3(hex(0x6a7784), hex(0xb4c1cc), sat(.5f + .8f * n + .06f * (p.y - 3))); s.em = V(.02f, .02f, .02f); s.sky = 1; break; }
    case YARD: s.al = p.y < .05f ? mix3(hex(0x6d7a86), hex(0x4a545e), .5f + .7f * ns(V(p.x * 1.4f, 1, p.z * .5f))) : hex(0x2b333c); s.al = s.al * (1 + .2f * fbm(p * 1.f, 3)); s.em = V(.01f, .01f, .01f); s.sky = .6f; break;
    case BRONZE: bronzeHot(s, .25f); break;
    case WATERT: s.al = hex(0x101418); s.wet = 1; s.gl = 80; break;
    case HOT: { float k = ns(p * 5.f) * .5f + .6f; s.al = mix3(hex(0xd04a10), hex(0xffc060), k); s.em = V(.05f, .05f, .05f); break; }
  }
  s.id = id0; }
#include "main.h"
