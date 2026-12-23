// The crypt beneath the church (tutorial, fights 3 and 4): THE UNDERCROFT CHAPEL. Rebuilt in real space, 2026-12-22, from its description.
// The old chapel under the church's crossing. Two stone diaphragm arches cross it, each one low wide arch in a solid wall that stands on
// its own piers; oak joists run from one to the next and carry the church's floor boards, which is our ceiling. At the back, up two steps,
// the founders' altar in a round apse under a half dome, its red cloth faded; to either side a founder lies on a tomb in an arched recess.
// The altar's candles are the light that matters: they fill the apse and come down the hall between the piers. On the left stands the
// votive rack, on the right the sexton keeps his corner: barrow, spade, sacks, the cage for the rats, and his candle ends.
#include "surf.h"
#include "things.h"
enum { WALL = 1, DIA, APSE, FLOOR, JOIST, BOARD, TOMB, EFFIGY, CLOTHR, ALTAR, GILT, WOOD, IRON, WAX, FLAME, HORN, SACK, WICKER, WEB, STEPS, LINEN };
#define NEARZ 2.6f
#define MIDRECT 370, 265, 1250, 415
#define FARZ 22.f
#define STEP .72f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 5.f
#define SUN_SOFT 8.f
#define GBOX -6.8f, 6.8f, -.3f, 4.5f, 2.6f, 14.6f
#define GCELL .055f
static const float XW = 6.2f, ZB = 12.7f, CH = 3.86f, AHW = 4.35f, ASP = 1.72f, ARI = 1.62f, AT = .74f, AR = (AHW * AHW + ARI * ARI) / (2 * ARI), AC = ASP + ARI - AR;
static const float DZ[] = {6.9f, 9.95f};
static const float PR = 1.32f, PSP = 1.86f, PY = .30f;                       // apse: radius, spring, its floor
static void setup() {}
// ---- the diaphragm walls
static Block diaB(v3 p, int i, int &pt) { float z = DZ[i], ar = archSeg(p.x, p.y, AHW, ASP, ARI), dz = fabsf(p.z - z); bool sf = dz < AT * .5f - .025f && ar < .12f; float an = p.y < ASP ? 9 : atan2f(p.x, p.y - AC); pt = 0; if (p.y > ASP && (ar < .46f || sf)) { pt = 1; Block b = voussoir(an * AR, sf ? .2f : fmaxf(ar, .001f), .46f, 2.18f, .62f, 5 + i); b.out = sf ? .3f * fmaxf(b.out, -.012f) : fmaxf(b.out, -.016f); return b; } if (p.y <= ASP && (sf || ar < .5f)) { pt = 2; return ashlar(sf ? p.z : p.x, p.y, .40f, .85f, .6f, 17 + i + (p.x > 0) * 3); } return ashlar(p.x, p.y, .33f, .72f, .75f, 23 + i); }
static float dia(v3 p, int i) { float z = DZ[i], dz = fabsf(p.z - z) - AT * .5f, ar = archSeg(p.x, p.y, AHW, ASP, ARI), k = .10f * ss(ASP - .19f, ASP - .11f, p.y) * ss(ASP + .012f, ASP, p.y) + .09f * ss(.30f, .24f, p.y); if (dz > .4f) return dz - .1f; int pt; float a0 = smax(dz, -ar, .05f); if (a0 > .25f) return a0 - .12f; if (a0 < -.3f) return a0; Block b = diaB(p, i, pt); float o = b.out + (pt == 1 ? .035f : 0) + (p.x > -9 && fabsf(p.x) < AHW + .5f ? k : p.y < .3f ? k : 0); return smax(dz - o, -ar - o, .05f); }
// ---- the back wall and what is cut into it. > 0 in the open
struct WS { float a, u, v; int k; };                                           // k 0 left, 1 right, 2 back, 3 apse, 4 tomb recess
static float recess(v3 p) { float x = fabsf(p.x) - 2.93f; return archRound(x, p.y, 1.02f, 1.02f); }
static WS wall(v3 p) { WS w; float L = XW - fabsf(p.x), E = ZB - p.z; w.a = fminf(L, E); w.u = L < E ? p.z : p.x; w.v = p.y; w.k = L < E ? (p.x < 0 ? 0 : 1) : 2;
  float z = p.z - ZB, r = p.y < PSP ? len2(p.x, fmaxf(z, 0)) : sqrtf(sq(p.x) + sq(p.y - PSP) + sq(fmaxf(z, 0))), ap = fminf(PR - r, p.z - ZB + .8f); if (ap > w.a) { w.a = ap; w.k = 3; w.u = z > 0 ? atan2f(p.x, z) * PR : p.x; w.v = p.y < PSP ? p.y : PSP + asinf(clampf((p.y - PSP) / PR, 0, 1)) * PR; }
  float rc = fminf(-recess(p), fminf(ZB + .72f - p.z, p.z - ZB + .5f)); if (rc > w.a) { w.a = rc; w.k = 4; w.u = p.x; } return w; }
static Block wallB(const WS &w) { return w.k == 3 ? ashlar(w.u, w.v, .30f, .56f, .45f, 71) : w.k == 4 ? ashlar(w.u, w.v, .27f, .5f, .6f, 55) : ashlar(w.u, w.v, .34f, .68f, .8f, 41 + w.k); }
static bool niche(v3 p, float &f) { float x = fabsf(p.x) - 1.72f; f = fmaxf(archRound(x, p.y - 1.16f, .13f, .20f), 1.16f - p.y); return f < .3f && p.z > ZB - .3f; }
static const float CND[][5] = {{-.52f, 1.30f, 13.12f, .36f, 1}, {.52f, 1.30f, 13.12f, .33f, 2}, {-1.72f, 1.16f, 12.78f, .10f, 3}, {1.72f, 1.16f, 12.78f, .07f, 4},
  {-4.36f, 1.27f, 8.62f, .13f, 5}, {-4.10f, 1.27f, 8.60f, .06f, 6}, {-3.84f, 1.27f, 8.58f, .16f, 7}, {-3.58f, 1.27f, 8.56f, .10f, 8}, {-4.23f, .96f, 8.42f, .09f, 9}, {-3.97f, .96f, 8.40f, .14f, 10}, {-3.71f, .96f, 8.38f, .05f, 11},   // the rack
  {3.38f, .0f, 8.30f, .16f, 12}, {3.50f, .0f, 8.16f, .10f, 13}, {3.26f, .0f, 8.14f, .06f, 14}, {3.62f, .0f, 8.34f, .21f, 15}, {3.42f, 0, 8.02f, .04f, 16}};
static float effigy(v3 p) {   // lying along X, head at -X, 1.7 long; hands joined; rests on y = 0
  float d = ell(p - V(.12f, .10f, 0), V(.74f, .14f, .20f)); d = smin(d, ell(p - V(-.42f, .13f, 0), V(.20f, .14f, .23f)), .08f); d = smin(d, box(p - V(-.70f, .045f, 0), V(.17f, .045f, .19f), .035f), .02f); d = smin(d, ell(p - V(-.69f, .165f, 0), V(.115f, .095f, .085f)), .015f); d = smin(d, ell(p - V(-.695f, .25f, 0), V(.020f, .022f, .016f)), .02f); d = smin(d, ell(rotZ(p - V(-.30f, .30f, 0), .5f), V(.035f, .11f, .035f)), .03f); d = smin(d, cone(p, V(-.40f, .22f, .15f), V(-.30f, .24f, .03f), .05f, .035f), .03f); d = smin(d, cone(p, V(-.40f, .22f, -.15f), V(-.30f, .24f, -.03f), .05f, .035f), .03f); d = smin(d, box(p - V(.80f, .12f, 0), V(.05f, .11f, .12f), .04f), .03f); float f = .012f * sinf(p.z * 46 + 2 * sinf(p.x * 3)) * ss(-.25f, .1f, p.x) * ss(.8f, .6f, p.x); return (d + f) * .8f; }
static float barrow(v3 p, int &part) {   // the sexton's barrow, wheel toward -X, handles toward +X
  part = 0; float d = 9; for (float z : {-.27f, .27f}) { d = fminf(d, box(rotZ(p - V(.18f, .40f, z), -.06f), V(.92f, .032f, .026f), .006f)); d = fminf(d, cone(p, V(.42f, .40f, z), V(.50f, 0, z * 1.1f), .026f, .022f)); } d = fminf(d, box(rotZ(p - V(.05f, .44f, 0), -.06f), V(.50f, .014f, .26f), .004f));
  for (float z : {-.29f, .29f}) d = fminf(d, box(rotX(rotZ(p - V(.05f, .56f, z * 1.05f), -.06f), z > 0 ? -.2f : .2f), V(.50f, .115f, .014f), .004f)); d = fminf(d, box(rotZ(p - V(-.47f, .60f, 0), .25f), V(.014f, .15f, .28f), .004f)); v3 q = p - V(-.72f, .24f, 0); float r = len2(q.x, q.y), a = atan2f(q.y, q.x), sp = fabsf(fr(a * 5 / 6.28318f) - .5f); float wh = fminf(fmaxf(fabsf(r - .215f) - .026f, fabsf(q.z) - .028f), fmaxf(fmaxf((.5f - sp) * r * 1.25f - .024f, r - .2f), fabsf(q.z) - .020f)); wh = fminf(wh, cylZ(q, .045f, .27f)); d = fminf(d, wh); float t = fmaxf(fabsf(r - .243f) - .006f, fabsf(q.z) - .030f); if (t < d) { d = t; part = 1; } return d; }
static float sack(v3 p, float h, int seed) { float r = .23f * (1 - .5f * sq(p.y / h - .35f)); float d = ell(p - V(0, h * .34f, 0), V(.29f, h * .40f, .24f)); d = smin(d, ell(p - V(.10f, h * .16f, -.03f), V(.27f, h * .22f, .23f)), .10f); d = smin(d, cone(p, V(.0f, h * .66f, 0), V(.03f, h * .80f, 0), .12f, .045f), .10f); { v3 e = p - V(.04f, h * .90f, 0); float fl = ell(e, V(.13f, .07f, .05f)); d = smin(d, fl - .012f * sinf(e.x * 60), .02f); d = fminf(d, len2(len2(p.x - .03f, p.z) - .052f, p.y - h * .80f) - .013f); } (void)r; d += .018f * sinf(atan2f(p.z, p.x) * 7 + p.y * 5 + seed) * ss(h * .3f, h, p.y) + .010f * ns(p * 9.f + V(seed, 0, 0)); return fmaxf(d, -p.y) * .8f; }
static float cage(v3 p) { float a = atan2f(p.z, p.x), r = len2(p.x, p.z), R = .23f * sqrtf(sat(1 - sq(fmaxf(0, p.y - .14f) / .22f))) + .004f; float s = fabsf(fr(a * 16 / 6.28318f) - .5f) * 6.28318f / 16 * fmaxf(r, .02f); float shell = fabsf(p.y < .14f ? r - .234f : len(V(p.x, (p.y - .14f) * 1.06f, p.z)) - .234f), d = len2(fmaxf(0, .5f * 6.28318f / 16 * r - s), shell) - .007f; (void)R; for (float y : {.03f, .14f, .26f}) { float RR = y > .14f ? sqrtf(fmaxf(0, .234f * .234f - sq((y - .14f) * 1.06f))) : .234f; d = fminf(d, len2(r - RR, p.y - y) - .010f); } return fmaxf(d, -p.y) * .7f; }
static float web(v3 p, v3 c, v3 ax, v3 ay, float R, int seed) { v3 q = p - c; v3 n = cross(ax, ay); float x = dot(q, ax), y = dot(q, ay), z = dot(q, n), r = len2(x, y), a = atan2f(y, x); if (len2(fmaxf(r - R, 0), z) > .2f) return len2(fmaxf(r - R, 0), z) - .1f; const float A = 1.5708f; float k = clampf(a / A * 6, 0, 6), i = roundf(k), ra = fabsf(a - i * A / 6) * r; float seg = fr(k), sag = 4 * seg * (1 - seg); float rr = r * (1 + .10f * sag), g = rr / .085f + h1((int)floorf(k), seed) * .3f; int gi = (int)floorf(g); float rg = fminf(fr(g), 1 - fr(g)) * .085f; if (h1(gi, (int)floorf(k), seed) < .22f) rg = .05f; float d = fminf(ra, rg); return fmaxf(fmaxf(len2(d, z) - .0021f, r - R * (.72f + .28f * h1((int)i, seed, 3))), fmaxf(-x, -y) - .004f) * .8f; }
static float curt(v3 p) { return 0 * p.x; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al;   // the oak prop frame that holds up the church floor over our heads
    for (float s : {-1.f, 1.f}) { float x0 = s * 2.98f; put(h, timber(p, V(x0, -.05f, 3.6f), V(x0 + s * .02f, 2.62f, 3.6f), .30f, .30f, 0, 0, 3 + s, al) * .9f, M + WOOD); v3 q = p - V(x0 - s * 1.05f, 1.62f, 3.6f); float r = len2(q.x, q.y - 0), br = fmaxf(fmaxf(fabsf(r - 1.05f) - .085f, fabsf(q.z) - .075f), fmaxf(-s * q.x + .16f, -q.y - .05f)); put(h, br * .9f - .004f * ns(p * 9.f), M + WOOD); put(h, cylZ(p - V(x0, 1.72f, 3.6f), .018f, .175f), M + WOOD); put(h, cylZ(p - V(x0 - s * .9f, 2.62f, 3.6f), .018f, .20f), M + WOOD); }
    put(h, timber(p, V(-4.f, 2.80f, 3.6f), V(4.f, 2.78f, 3.6f), .32f, .34f, 0, 0, 8, al) * .9f, M + WOOD);
    v3 lp = V(2.42f, 2.10f, 3.58f); if (len(p - lp + V(0, .2f, 0)) < .5f) { int pt; float d = lantern(rotY(p - lp, -.4f), pt); put(h, d * .9f, M + (pt == 1 ? HORN : IRON)); } else put(h, len(p - lp + V(0, .2f, 0)) - .3f, M + IRON); put(h, chain(p, lp + V(0, .56f, 0), lp + V(0, -.02f, 0), .028f, .005f, 0), M + IRON);
    put(h, web(p, V(-2.82f, 2.62f, 3.52f), V(1, 0, 0), V(0, -1, 0), .72f, 3), M + WEB); put(h, web(p, V(2.82f, 2.62f, 3.50f), V(-1, 0, 0), V(0, -1, 0), .55f, 8), M + WEB);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    WS w = wall(p); if (w.a > .5f) put(h, w.a - .34f, WALL); else { Block b = wallB(w); float d = w.a - b.out - (w.k < 3 ? .06f * ss(.34f, .28f, p.y) : 0); float f; if (niche(p, f)) d = smax(d, -fmaxf(f, p.z - ZB - .26f), .02f); put(h, d * .86f, w.k == 3 ? APSE : WALL); }
    if (p.z > ZB - .5f) { // rings of the apse and the recesses
      float ar = archRound(p.x, p.y, PR, PSP), rg = fmaxf(-ar, ar - .34f); if (rg < .3f) { float an = p.y < PSP ? (p.x < 0 ? -1.f : 1.f) * (1.5708f + (PSP - p.y) / PR) : atan2f(p.x, p.y - PSP); Block b = voussoir(an * PR, ar, .34f, 2.8f, .55f, 61); put(h, smax(rg, fabsf(p.z - ZB) - .09f - b.out, .025f) * .9f, APSE); }
      float x = p.x - (p.x < 0 ? -2.93f : 2.93f), rr = archRound(x, p.y, 1.02f, 1.02f), r2 = fmaxf(-rr, rr - .23f); if (r2 < .3f) { float an = p.y < 1.02f ? (x < 0 ? -1.f : 1.f) * (1.5708f + (1.02f - p.y) / 1.02f) : atan2f(x, p.y - 1.02f); Block b = voussoir(an, rr, .23f, 4.6f, .7f, p.x < 0 ? 62 : 63); put(h, smax(r2, fabsf(p.z - ZB) - .05f - b.out, .02f) * .9f, WALL); }
      // the founders
      v3 q = V(x, p.y, p.z - ZB - .30f); float bd = box(q - V(0, .45f, 0), V(1.0f, .55f, .4f)); if (bd < .3f) { float pan = fabsf(fr(x / .36f) - .5f) * .36f, ch = smax(fmaxf(fabsf(q.y - .27f) - .27f, fabsf(x) - .98f), fabsf(q.z) - .30f + .03f * ss(.135f, .15f, pan) * 0 + .025f * ss(.14f, .12f, pan) * ss(.16f, .13f, fabsf(q.y - .27f)), .02f); put(h, ch * .9f, TOMB); put(h, box(q - V(0, .575f, 0), V(1.0f, .045f, .36f), .015f), TOMB); v3 e = q - V(0, .62f, -.02f); if (p.x > 0) e.x *= 1; put(h, effigy(e), EFFIGY); } else put(h, bd, TOMB); }
    for (int i = 0; i < 2; i++) put(h, dia(p, i) * .86f, DIA);
    // joists from one wall to the next, boards on them
    { float d = CH - p.y; if (d > .5f) put(h, d - .28f, JOIST); else { float C = .66f, k = roundf(p.x / C), x = p.x - k * C - .03f * (h1((int)k, 3) - .5f); int ki = (int)k; float jw = .105f + .02f * h1(ki, 1), jh = .24f, y = p.y - (CH - jh * .5f) - .02f * (h1(ki, 2) - .5f) + .012f * sinf(p.z * 1.1f + ki); float adz = .008f * ns(V(p.x * 14, p.y * 14, p.z * 2.4f)); put(h, (box(V(x, y, 0), V(jw, jh * .5f + .02f, 9), .025f) + adz) * .85f, JOIST); float bz = fr(p.z / .27f); put(h, (d + .012f * ss(.06f, .0f, fminf(bz, 1 - bz)) + .006f * ns(V(p.x * 2, 1, p.z * 12))) * .9f, BOARD); } }
    // floor, and the two steps before the altar
    if (p.y > .8f) put(h, p.y - .55f, FLOOR); else { Block f = paving(p.x, p.z, .86f, 1.1f, .7f, 16); float o = f.out - .035f * ss(1.0f, .2f, fabsf(p.x)); o = fmaxf(o, .06f * ss(.45f, .9f, ns(V(p.x * .6f, 3, p.z * .6f)) + .8f * ss(XW - 1.2f, XW - .3f, fabsf(p.x))) - .035f); put(h, (p.y - o) * .88f, FLOOR);
      float r1 = len2(p.x, fmaxf(0, p.z - ZB)) , s1 = smax(fmaxf(fabsf(p.x) - 1.75f, ZB - .62f - p.z), p.y - .15f + .02f * ss(.5f, .0f, fabsf(p.x)), .03f), s2 = smax(fmaxf(fabsf(p.x) - 1.5f, ZB - .25f - p.z), p.y - PY + .02f * ss(.5f, .0f, fabsf(p.x)), .03f); (void)r1; put(h, fminf(s1, s2) - .004f * ns(p * 9.f), STEPS); }
    // the altar: a stone block, its cloth, the cross
    { v3 q = p - V(0, PY, ZB + .42f); float bd = box(q - V(0, .8f, 0), V(1.0f, .95f, .5f)); if (bd > .3f) put(h, bd, ALTAR); else { put(h, box(q - V(0, .45f, 0), V(.80f, .45f, .30f), .02f), ALTAR); put(h, box(q - V(0, .945f, 0), V(.90f, .05f, .36f), .015f), ALTAR);
        float t = sat((.99f - q.y) / .72f), fd = .022f * (sinf(q.x * 21 + 1.3f * sinf(q.x * 5)) + .4f * sinf(q.x * 47)) * (.25f + t) + .02f * t, hem = .72f + .012f * sinf(q.x * 14) + .02f * ns(V(q.x * 9, 1, 2)) + .10f * ss(.55f, .62f, q.x) * 0; float cl = fmaxf(fabsf(q.z + .375f + fd) - .010f, fmaxf(fabsf(q.x) - .84f + .02f * t, fmaxf(q.y - 1.0f, .99f - hem - q.y))); put(h, cl * .7f, CLOTHR); put(h, box(q - V(0, 1.004f, -.02f), V(.845f, .012f, .37f), .008f), CLOTHR); float l2 = fmaxf(fabsf(q.z + .392f + fd * .8f) - .008f, fmaxf(fabsf(q.x) - .86f, fmaxf(q.y - 1.02f, .86f + .015f * fabsf(sinf(q.x * 22)) - q.y))); put(h, l2 * .7f, LINEN);
        v3 c = q - V(0, 1.02f, .0f); float cr = fminf(box(c - V(0, .27f, 0), V(.022f, .27f, .018f), .005f), box(c - V(0, .36f, 0), V(.145f, .020f, .016f), .005f)); cr = fminf(cr, box(c - V(0, .02f, 0), V(.10f, .022f, .07f), .01f)); put(h, cr, GILT); for (float x : {-.52f, .52f}) put(h, fminf(cylY(c - V(x, -.0f, .0f), .055f, .012f, .005f), cylY(c - V(x, .0f, .0f), .04f, .02f)), GILT); } }
    for (auto &c : CND) { v3 f = V(c[0], c[1], c[2]); float b = len(p - f) - .5f; if (b > .2f) { put(h, b, WAX); continue; } int pt; float d = candle(p - f, c[3], .026f + .008f * h1((int)c[4]), c[4], pt); put(h, d, pt ? FLAME : WAX); } }
  if (VIS & 2) { const int M = 1000;
    // the votive rack: two rails of spikes on an iron frame, and the wax of forty years under it
    { v3 q = p - V(-3.97f, 0, 8.5f); q = rotY(q, .077f); float bd = box(q - V(0, .65f, 0), V(.62f, .68f, .28f)); if (bd > .3f) put(h, bd, M + IRON); else { float d = 9; for (float x : {-.52f, .52f}) { d = fminf(d, cone(q, V(x, 0, .20f), V(x, 1.24f, .06f), .015f, .014f)); d = fminf(d, cone(q, V(x, 0, -.24f), V(x, .93f, -.10f), .015f, .014f)); d = fminf(d, cone(q, V(x, .5f, .15f), V(x, .5f, -.17f), .011f, .011f)); } d = fminf(d, box(q - V(0, 1.255f, .06f), V(.56f, .010f, .055f), .003f)); d = fminf(d, box(q - V(0, .945f, -.10f), V(.56f, .010f, .055f), .003f)); d = fminf(d, cone(q, V(-.52f, .3f, .17f), V(.52f, .3f, .17f), .010f, .010f)); put(h, d, M + IRON);
        for (int i = 0; i < 9; i++) { float x = -.48f + .12f * i, l = .05f + .13f * h1(i, 7); float y = i & 1 ? .94f : 1.25f, z = i & 1 ? -.155f : .005f; put(h, cone(q, V(x, y, z), V(x, y - l, z), .014f, .004f) * .9f, M + WAX); } put(h, (ell(q - V(-.05f, 0, -.1f), V(.42f, .035f, .16f)) - .008f * ns(q * 14.f)) * .7f, M + WAX); } }
    // the sexton's corner
    { v3 q = p - V(4.35f, 0, 8.95f); float bd = len(q - V(0, .4f, 0)) - 1.1f; if (bd > .3f) put(h, bd, M + WOOD); else { int pt; float d = barrow(rotY(q, -.42f), pt); put(h, d * .9f, M + (pt ? IRON : WOOD)); v3 e = rotY(q, -.42f); for (int i = 0; i < 7; i++) { v3 c = V(-.32f + .13f * i + .05f * h1(i, 1), .50f + .06f * h1(i, 2), .16f * (h1(i, 3) * 2 - 1)); float a = h1(i, 4) * 3.1f; put(h, i % 3 == 1 ? skull(rotY(e - c, a)) * .9f : bone(e, c - V(cosf(a) * .19f, 0, sinf(a) * .15f), c + V(cosf(a) * .19f, .05f, sinf(a) * .15f), .016f) * .9f, M + EFFIGY + 100); } } }
    { v3 q = p - V(4.05f, 0, 8.05f); if (len(q) > .7f) put(h, len(q) - .45f, M + WICKER); else put(h, cage(q), M + WICKER); }
    { v3 q = p - V(2.72f, 0, 9.05f); float bd = len(q - V(.2f, .3f, 0)) - .75f; if (bd > .3f) put(h, bd, M + SACK); else { put(h, sack(rotY(q, .4f), .62f, 1), M + SACK); put(h, sack(rotZ(rotY(q - V(.44f, 0, -.12f), 1.7f), .12f), .50f, 5), M + SACK); } }
    { // the spade, stood against the near pier
      v3 a = V(4.55f, .02f, 7.55f), b = V(4.72f, 1.42f, 7.34f); float d = cone(p, a + (b - a) * .28f, b, .019f, .017f); d = fminf(d, cone(p, b - V(.075f, 0, .02f), b + V(.075f, 0, .02f), .017f, .017f)); put(h, d, M + WOOD); v3 q = p - (a + (b - a) * .14f); q = rotZ(q, .12f); q = rotX(q, .15f); put(h, box(q, V(.10f - .02f * ss(0, -.2f, q.y), .20f, .010f), .006f) * .9f, M + IRON); }
  }
  return h; }
static const Lamp LAMPS[] = {
  {{0, 1.95f, 12.62f}, {1.f, .83f, .58f}, 5.2f, 15, 1},                        // the altar's candles together
  {{0, 2.35f, 13.0f}, {1.f, .84f, .60f}, 2.6f, 3.2f, 0},                       // and what the half dome throws back
  {{-3.97f, 1.62f, 8.25f}, {1.f, .77f, .50f}, 2.5f, 6.5f, 1},
  {{3.46f, .36f, 7.95f}, {1.f, .74f, .46f}, 2.3f, 6.f, 1},
  {{2.30f, 1.80f, 4.0f}, {1.f, .77f, .50f}, .8f, 4.5f, 0},
  {{-2.0f, 1.55f, 12.45f}, {1.f, .78f, .52f}, 1.5f, 2.6f, 0}, {{2.0f, 1.55f, 12.45f}, {1.f, .78f, .52f}, 1.3f, 2.6f, 0},   // the two niche candles, on the founders
};
#define NLAMP 7
static void limestone(Sf &s, const Block &b, v3 q) { stoneSurf(s, b, q, hex(0x6d6757), hex(0x958b75), hex(0x87704c), .5f, 0, -9); s.wet *= .5f; float lm = ss(.35f, .7f, ns(V(s.p.x * 2.1f, s.p.y * .5f, s.p.z * 2.1f) + V(7, 0, 0))); s.al = mix3(s.al, hex(0xa7a08e), .35f * lm); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case WALL: case APSE: { WS w = wall(p); Block b = wallB(w); if (p.z > ZB - .16f && p.z < ZB + .1f) { float ar = archRound(p.x, p.y, PR, PSP), x = p.x - (p.x < 0 ? -2.93f : 2.93f), rr = archRound(x, p.y, 1.02f, 1.02f); if (ar > -.02f && ar < .34f) b = voussoir(PR * (p.y < PSP ? (p.x < 0 ? -1.f : 1.f) * (1.5708f + (PSP - p.y) / PR) : atan2f(p.x, p.y - PSP)), ar, .34f, 2.8f, .55f, 61); else if (rr > -.02f && rr < .23f) b = voussoir(p.y < 1.02f ? (x < 0 ? -1.f : 1.f) * (1.5708f + (1.02f - p.y) / 1.02f) : atan2f(x, p.y - 1.02f), rr, .23f, 4.6f, .7f, p.x < 0 ? 62 : 63); }
      limestone(s, b, V(w.u, w.v, w.k)); if (w.k == 3 && p.z > ZB + .1f) { // limewash, and a cross painted on it long ago
        float ly = ss(-.35f, .15f, fbm(p * 2.2f, 3)); s.al = mix3(s.al, hex(0xb3a68a), .7f * ly); s.ln *= 1 - .6f * ly; float x = p.x, y = p.y - 2.55f, c = fminf(fmaxf(fabsf(x) - .035f, fabsf(y + .25f) - .85f), fmaxf(fabsf(x) - .42f, fabsf(y - .12f) - .035f)), h0 = fabsf(len2(x, y - .12f) - .30f) - .022f; float k = ss(.012f, -.006f, fminf(c, h0)) * ss(-.45f, .05f, ns(p * 7.f)) * ly; s.al = mix3(s.al, hex(0x7c3222), .7f * k); }
      break; }
    case DIA: { int i = fabsf(p.z - DZ[0]) < fabsf(p.z - DZ[1]) ? 0 : 1, pt; Block b = diaB(p, i, pt); limestone(s, b, p); if (pt) s.al = s.al * 1.08f; break; }
    case FLOOR: { Block f = paving(p.x, p.z, .86f, 1.1f, .7f, 16); stoneSurf(s, f, p, hex(0x565044), hex(0x797060), hex(0x6a5840), -9, 0, -9); s.wet = .35f; s.gl = 14; float du = .06f * ss(.45f, .9f, ns(V(p.x * .6f, 3, p.z * .6f)) + .8f * ss(XW - 1.2f, XW - .3f, fabsf(p.x))) - .035f, k = ss(-.004f, .012f, du - f.out + .035f * ss(1.0f, .2f, fabsf(p.x))); if (k > 0) { s.al = mix3(s.al, hex(0x6c6350) * (1 + .15f * fbm(p * 9.f, 3)), .85f * k); s.ln *= 1 - k; s.wet *= 1 - k; }
      // a grave slab before the steps: a long cross cut in it, its letters walked away
      float x = p.x - .12f, z = p.z - 9.0f; if (fabsf(x) < .52f && fabsf(z) < 1.15f) { float c = fminf(fmaxf(fabsf(x) - .02f, fabsf(z) - .95f), fmaxf(fabsf(x) - .26f, fabsf(z - .5f) - .02f)), bd = fabsf(fmaxf(fabsf(x) - .46f, fabsf(z) - 1.08f)); s.ln = fmaxf(s.ln * .3f, .75f * ss(.014f, .004f, fminf(fabsf(c), bd)) * ss(-.6f, -.1f, ns(p * 3.f))); } break; }
    case STEPS: stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x7a705e), hex(0x978b74), hex(0x877050), -9, 0, -9); { float j = fr(p.x / .8f + .3f); s.ln = .7f * ss(.012f, .005f, fminf(j, 1 - j) * .8f); } break;
    case TOMB: stoneSurf(s, Block{0, 9, .9f, .3f, 0, 0}, p, hex(0x77705f), hex(0x9d937e), hex(0x8a7450), -9, 0, -9); break;
    case EFFIGY: s.al = mix3(hex(0x8e8573), hex(0xb0a690), .5f + .6f * fbm(p * 3.f, 3)); s.al = mix3(s.al, hex(0x5a5648), .5f * ss(.1f, .5f, ns(p * 4.f))); s.wet = .2f; break;
    case EFFIGY + 100: boneSurf(s, .7f); break;
    case CLOTHR: { float n = fbm(p * 5.f, 3); s.al = mix3(hex(0x6e2418), hex(0x93402c), .5f + .5f * n); s.al = mix3(s.al, hex(0x8a6248), .35f * ss(.0f, .5f, ns(p * 3.f))); float y = p.y - PY; if (y < .40f && y > .355f) s.al = mix3(s.al, hex(0x9c7c44), .8f * ss(-.3f, .1f, ns(p * 9.f))); s.wet = 0; break; }
    case LINEN: s.al = hex(0xb3a88c) * (1 + .15f * fbm(p * 8.f, 2)); break;
    case ALTAR: stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x7a705e), hex(0x9c907a), hex(0x877050), -9, 0, -9); break;
    case GILT: s.al = mix3(hex(0x8a6a34), hex(0xb08c48), .5f + .5f * ns(p * 12.f)); s.wet = 1; s.gl = 24; break;
    case JOIST: woodSurf(s, p.z, p.x + p.y, hex(0x46341f), hex(0x6a4e32), 0); break;
    case BOARD: woodSurf(s, p.x, p.z, hex(0x3a2b1c), hex(0x553f2a), .27f); break;
    case WOOD: { bool up = id0 >= 2000 && fabsf(fabsf(p.x) - 2.98f) < .16f && p.y < 2.62f; woodSurf(s, up ? p.y : p.x, up ? p.x + p.z : p.y + p.z, hex(0x3e3228), hex(0x5e4b3a), 0); break; }
    case IRON: blackIron(s, .7f); break;
    case WICKER: s.al = mix3(hex(0x6b5534), hex(0x94784a), .5f + .5f * ns(p * 20.f)); break;
    case SACK: { s.al = mix3(hex(0x6e6046), hex(0x8e7e5e), .5f + .5f * fbm(p * 4.f, 3)); float a = fr(4.f * atan2f(p.z - 9.f, p.x - 2.8f) + p.y * 1.5f); s.ln = .35f * ss(.05f, .015f, fminf(a, 1 - a)) * ss(-.1f, .3f, ns(p * 5.f)); s.al = mix3(s.al, hex(0x4e4433), .6f * ss(.05f, .5f, ns(p * 3.3f))); break; }
    case WEB: s.al = hex(0x9a968a); s.wet = 0; break;
    case WAX: waxSurf(s); s.gv = V(.30f, .17f, .06f); break;
    case HORN: { float y = (p.y - 1.875f) / .085f; s.al = mix3(hex(0xf0a044), hex(0xffe6a8), ss(1.f, .1f, len2(p.x - 2.42f, p.y - 1.86f) / .10f)); s.al = s.al * (.8f + .2f * ss(1.f, .3f, fabsf(y))); s.em = V(.02f, .02f, .02f); break; }
    case FLAME: { float up = .3f; for (auto &c : CND) { float y = p.y - c[1] - c[3]; if (len2(p.x - c[0], p.z - c[2]) < .06f && y > -.01f) up = y / .14f; } flameSurf(s, up * .8f); break; }
  }
  s.id = id0; }
#include "main.h"
