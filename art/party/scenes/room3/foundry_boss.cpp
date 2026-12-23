// World V, the Storm Foundry: THE GREAT ANVIL (boss room, the Anvil Titan). Rebuilt in real space, 2026-12-22, from its description.
// The guild's first forge: a round smithy built like a chapter house, half-shafts standing round the wall and their ribs climbing into the
// dome. On the right the great hearth opens in the wall like an apse, as large as a church door, and burns white-gold: the Titan stands
// before it. On the left the storm has broken the dome, and a column of rain and grey light falls through onto the iron floor and goes up
// again as steam. Round the wall stand the guild's first trials: a bronze hand on its trestle, a helm's mould, tongs longer than a man; and
// the chain that once held the Titan to its anvil, still ringed to the wall. Before the plinth lies what it found that was softer.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, PIER, HEAR, BACK, FLAME, COAL, PLATE, PLINTH, DOME, IRON, BRONZE, OAK, SKYI, LOAM, BLOOD, STEEL, ASH, SLAG };
#define WATER_ID 2
#define NEARZ 2.6f
#define MIDRECT 225, 115, 1230, 412
#define FARZ 34.f
#define STEP .72f
#define SUN_DIR V(.05f, 1, .06f)
#define SUN_TOP 11.5f
#define SUN_SOFT 11.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 7.4f
#define SHAFT_Z1 11.4f
#define GBOX -9.2f, 10.6f, -.3f, 10.6f, 2.8f, 17.4f
#define GCELL .07f
#define VOLUME 1
#define VOL_Z0 6.5f
#define VOL_Z1 12.f
#define VOL_N 40
static const float CX0 = .6f, CZ0 = 5.2f, WR = 8.7f, SPY = 4.7f, DH = 5.2f;     // the round wall: middle, radius; where the dome springs, its rise
static const float HA = .66f, HHW = 2.75f, HSP = 2.55f;                         // the hearth: angle round the wall, half width, spring
static const float RX = -2.65f, RZ = 9.3f, RR = 1.15f;                          // the hole in the dome, and what falls from it
static const float PA[] = {-1.42f, -1.02f, -.66f, -.32f, .02f, 1.22f};          // the half-shafts
static bool sunhit(v3 p) { float k = 9.5f - p.y; if (k < 0) k = 0; return sq(p.x + .05f * k - RX - .47f) + sq(p.z + .06f * k - RZ - .57f) < sq(RR + .45f); }
static void setup() {}
struct WS { float a, an, u, v; };
static WS wall(v3 p) { WS w; float x = p.x - CX0, z = p.z - CZ0, r = len2(x, z); w.an = atan2f(x, z); w.u = w.an * WR; w.v = p.y; float dm = p.y > SPY ? -ell(V(x, p.y - SPY, z), V(WR, DH, WR)) * .9f : WR - r; w.a = p.y > SPY ? fminf(dm, WR - r + .4f) : WR - r; if (p.y > SPY) w.v = SPY + asinf(clampf((p.y - SPY) / DH, 0, 1)) * 7.f; return w; }
static v3 hq(v3 p) { float s = sinf(HA), c = cosf(HA); v3 q = V(p.x - CX0 - s * WR, p.y, p.z - CZ0 - c * WR); return V(q.x * c - q.z * s, q.y, q.x * s + q.z * c); }   // x along the wall, z into the hearth
static float throat(v3 q, float har) { float a = fmaxf(har + .10f * sat(q.z), q.z - .95f), b = fmaxf(har + .55f, q.z - 1.95f), c = fmaxf(har + 1.05f, q.z - 2.4f - sqrtf(fmaxf(0, 1.35f - sq(q.x) * .45f))); return fminf(a, fminf(b, c)); }   // < 0 in the open: three chambers, each smaller, the last rounded at its end
static float holeF(v3 p) { float a = atan2f(p.z - RZ - .57f, p.x - RX - .47f), r = len2(p.x - RX - .47f, p.z - RZ - .57f); return r - RR - .22f * ns(V(cosf(a) * 2.2f, sinf(a) * 2.2f, 3)) - .10f * ns(V(cosf(a) * 6, sinf(a) * 6, 8)); }
static float hand(v3 p) {   // a bronze right hand, palm up, a metre and a half long: wrist at -X, fingers to +X
  float d = box(p - V(0, .16f, 0), V(.30f, .13f, .30f), .10f); d = smin(d, cylX(p - V(-.45f, .17f, 0), .20f, .22f, .03f), .06f); d = fminf(d, cylX(p - V(-.66f, .17f, 0), .245f, .05f, .02f)); static const float Z[] = {-.24f, -.08f, .08f, .235f}, L[] = {.36f, .42f, .40f, .31f}, C[] = {.5f, .75f, .95f, 1.15f}; for (int i = 0; i < 4; i++) { v3 a = V(.27f, .18f, Z[i]), b = a + V(L[i] * .62f, .10f, Z[i] * .15f), c = b + V(L[i] * .55f * cosf(C[i]), L[i] * .55f * sinf(C[i]), 0), e = c + V(L[i] * .36f * cosf(C[i] * 2), L[i] * .36f * sinf(C[i] * 2), 0); float f = fminf(cone(p, a, b, .078f, .070f), fminf(cone(p, b, c, .068f, .060f), cone(p, c, e, .058f, .046f))); d = fminf(d, f); d = fminf(d, fminf(len(p - b) - .082f, len(p - c) - .070f)); }
  v3 a = V(-.05f, .22f, -.27f), b = V(.16f, .40f, -.44f), c = V(.36f, .52f, -.42f); d = smin(d, cone(p, a, b, .105f, .080f), .04f); d = fminf(d, cone(p, b, c, .076f, .058f)); d = fminf(d, len(p - b) - .092f); return d; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al;   // left: the nearest half-shaft, iron-bound. Right: the smiths' own sledges and a bar, stood in their rack
    float r = len2(p.x + 3.36f, p.z - 3.6f), R = .50f + .12f * ss(.45f, .38f, p.y) + .06f * expf(-sq((p.y - .50f) / .05f)), d = r - R; if (d > .3f) put(h, d - .1f, M + PIER); else { Block b = ashlar(atan2f(p.x + 3.36f, 3.6f - p.z) * .5f, p.y, .55f, 1.2f, .6f, 5); put(h, (d - b.out) * .9f, M + PIER); } for (float y : {1.15f, 2.3f}) put(h, fmaxf(fabsf(r - .525f) - .02f, fabsf(p.y - y) - .055f), M + IRON);
    { v3 k = p - V(-2.94f, 2.28f, 3.30f); k = rotY(k, .6f); put(h, len2(len2(k.x, k.y + .075f) - .085f, k.z) - .016f, M + IRON); put(h, chain(p, V(-2.96f, 2.14f, 3.26f), V(-2.84f, .72f, 3.3f), .075f, .017f, 0), M + IRON); v3 e = p - V(-2.83f, .58f, 3.3f); float c = fmaxf(fabsf(len2(e.x, e.y) - .13f) - .020f, fabsf(e.z) - .035f); if (e.x > .05f && e.y < .02f) c = .2f; put(h, c * .9f, M + IRON); }
    { put(h, timber(p, V(2.75f, .60f, 3.75f), V(4.6f, .60f, 3.75f), .09f, .11f, 0, 0, 2, al) * .9f, M + OAK); for (float x : {2.88f, 4.2f}) put(h, timber(p, V(x, -.1f, 3.8f), V(x, .70f, 3.8f), .11f, .11f, 0, 0, x, al) * .9f, M + OAK); static const float S[][3] = {{3.02f, .98f, .10f}, {3.34f, 1.14f, .13f}, {3.70f, 1.0f, .11f}}; for (auto &s : S) { v3 a = V(s[0], -.1f, 3.45f), b = V(s[0] + .05f, s[1], 3.68f); put(h, cone(p, a, b, .021f, .019f), M + OAK); v3 q = p - b + V(0, .03f, .02f); put(h, box(rotY(q, .25f + s[0]), V(s[2] * 1.35f, s[2] * .62f, s[2] * .6f), .015f), M + IRON); } }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    WS w = wall(p); v3 q = hq(p); float a = w.a, har = archRound(q.x, q.y, HHW, HSP); bool nearH = fabsf(q.x) < HHW + 1.2f && q.z > -1.2f && p.y < 6.8f;
    // the wall and dome, with the hearth and the hole cut through
    if (a > .7f && !(nearH && q.z > -.8f)) put(h, a - .45f, WALL); else { bool dm = p.y > SPY; Block b = dm ? ashlar(w.u, w.v, .42f, .62f, .75f, 12) : ashlar(w.u, w.v, .42f, .86f, .8f, 11); float o = b.out + .10f * ss(.62f, .56f, p.y) + .12f * expf(-sq((p.y - SPY + .12f) / .08f)); float d = a - o; if (nearH) { float ins = throat(q, har); { float u = q.z > .97f && q.z < 1.0f ? 0 : 1; (void)u; Rel b2 = brick(fabsf(q.x) < 1.f ? q.x : q.z, q.y, .8f, 8); ins += b2.out * (har < -.05f && ins > -.2f) * 1.2f; } d = smax(d, -ins, .05f); d = fmaxf(d, -a - 1.0f * (har > .5f) - 9 * (har <= .5f)); } if (dm) { float hl = holeF(p); d = smax(d, -hl, .06f); d = fmaxf(d, -a - .5f - 9 * nearH); } put(h, d * .80f, nearH && har < -.02f && q.z > .1f ? BACK : dm ? DOME : WALL); }
    if (p.y > 8.f) { put(h, 11.8f - p.y, SKYI); }
    if (nearH) { // the arch: two orders of great voussoirs on jambs with their own bases
      float rg = fmaxf(fmaxf(-har, har - .62f), fabsf(q.z + .05f) - .34f), r2 = fmaxf(fmaxf(-har - .0f, har - .30f), fabsf(q.z + .10f) - .46f); if (rg < .35f) { float an = p.y < HSP ? 9 : atan2f(q.x, q.y - HSP); auto vb = [&](float t0, float ww, int sd) { return an < 5 ? voussoir(an * HHW, fmaxf(har - t0, .001f), ww, 1.9f, .75f, sd) : ashlar(q.z + har, q.y, .52f, .9f, .7f, sd + (q.x > 0)); }; Block b1 = vb(.30f, .32f, 4), b2 = vb(0, .30f, 6); float im = 1 - ss(HSP - .26f, HSP - .22f, p.y) * ss(HSP + .06f, HSP + .02f, p.y); b1.out *= im; b2.out *= im; float k = .08f * ss(.42f, .36f, p.y) + .07f * ss(HSP - .22f, HSP - .14f, p.y) * ss(HSP + .02f, HSP, p.y); put(h, smax(rg, .28f - har, .02f) - b1.out * .8f - k, HEAR); put(h, (r2 - b2.out * .8f - k) * .9f, HEAR); }
      // the bed, and three depths of fire
      float g; if (p.y < 1.2f && q.z > -.3f && fabsf(q.x) < HHW) { float c = coals(q.x, q.z, .20f, 5, g), hp = .34f + .30f * expf(-sq(q.x / 1.7f) - sq((q.z - .7f) / .7f)); put(h, fmaxf((p.y - hp - c) * .7f, fmaxf(.06f - q.z, fabsf(q.x) - HHW + .1f)), COAL); put(h, box(q - V(0, .22f, .02f), V(HHW - .05f, .26f, .10f), .03f) - .01f * ns(p * 5.f), IRON); }
      if (har < .1f && q.z > -.4f) { float ht, f = fire(q - V(-.1f, .55f, 1.45f), 1.55f, .22f, 2.9f, 9, 2.3f, ht); f = fminf(f, fire(q - V(.15f, .50f, .50f), 2.2f, .16f, 1.75f, 13, 5.1f, ht)); put(h, f, FLAME);
        // slag run down from the lips of the inner arches and set there
        float sl = 9; for (int k = 0; k < 2; k++) { float R = HHW - (k ? 1.05f : .55f), z = k ? 1.98f : .98f; if (fabsf(q.z - z) > .5f) continue; for (int i = 0; i < 11; i++) { float t = -1.35f + .27f * i + .12f * h1(i, k, 3), l = .10f + .45f * powf(h1(i, k, 4), 2.f); v3 s0 = V(sinf(t) * (R + .02f), HSP + cosf(t) * (R + .02f), z); sl = smin(sl, cone(q, s0, s0 - V(0, l, .01f), .060f, .016f), .05f); } } put(h, (sl + .01f * ns(q * 9.f)) * .75f, SLAG); } }
    // half-shafts and the ribs they carry
    for (float an : PA) { float dA = fabsf(w.an - an) * WR; if (dA > 1.3f) { put(h, dA - .75f, PIER); continue; } if (p.y < SPY + .1f) { v3 c = V(CX0 + sinf(an) * (WR - .02f), 0, CZ0 + cosf(an) * (WR - .02f)); float r = len2(p.x - c.x, p.z - c.z), R = .34f + .13f * ss(.42f, .36f, p.y) + .05f * expf(-sq((p.y - .48f) / .045f)) + .20f * ss(SPY - .42f, SPY - .02f, p.y) + .04f * expf(-sq((p.y - SPY + .50f) / .04f)); float d = r - R; if (d < .15f) d -= ashlar(atan2f(p.x - c.x, p.z - c.z) * .34f, p.y, .62f, 1.f, .55f, (int)(an * 20)).out * .8f; put(h, fmaxf(d, p.y - SPY - .06f) * .88f, PIER); put(h, box(rotY(p - c - V(0, SPY + .0f, 0), -an), V(.56f, .07f, .52f), .02f) * .9f, PIER); } if (p.y > SPY - .1f) { float dr = sinf(w.an - an) * len2(p.x - CX0, p.z - CZ0); float rib = len2(fmaxf(fabsf(dr) - .10f, 0), fmaxf(a - .16f, 0)) - .10f; if (rib < .15f) { float s = fr(w.v / .5f); rib += .012f * ss(.05f, .01f, fminf(s, 1 - s)); } float hl = holeF(p); put(h, fmaxf(rib, -hl) * .8f, PIER); } }
    // floor: great iron plates; water where the rain comes down
    if (p.y > .9f) put(h, p.y - .6f, PLATE); else { float rr = len2(p.x - RX, p.z - RZ); Rel pl = plates(p.x * .96f + p.z * .28f + 20, p.z * .96f - p.x * .28f + 20, 1.7f, 1.2f, 6); float o = pl.out + .018f * ns(V(p.x * .7f, 3, p.z * .7f)) - .035f * ss(2.4f, .4f, rr) + .10f * ss(1.2f, .2f, w.a) + (w.a < 1.5f ? .03f * ns(p * 4.f) * ss(1.4f, .5f, w.a) : 0); put(h, (p.y - o) * .86f, w.a < .95f + .3f * ns(p * 2.f) ? ASH : PLATE); put(h, p.y - .004f - .012f * ss(3.f, 1.4f, rr) + .010f + (PX < .05f ? .0012f * ns(V(p.x * 4, 0, p.z * 7)) + .0012f * sinf(rr * 26) * ss(1.8f, .6f, rr) : 0), WATER);
      // the plinth: two round steps of iron-shod stone, broken-edged with work
      { float r = len2(p.x - 4.9f, p.z - 9.1f), s1 = smax(r - 2.95f, p.y - .20f, .03f), s2 = smax(r - 2.45f, p.y - .40f, .03f); Block b = voussoir(atan2f(p.x - 4.9f, p.z - 9.1f) * 2.7f, fabsf(fr(r / .5f)) * .5f + .001f, .5f, 1.35f, .8f, 3); float d = fminf(s1, s2); if (d < .1f) d -= b.out * .7f; put(h, d * .85f, PLINTH); float bd = fmaxf(fabsf(r - 2.46f) - .025f, fabsf(p.y - .36f) - .05f); put(h, bd * .9f, IRON); } }
  }
  if (VIS & 2) { const int M = 1000; float al;
    // the great anvil, on its block, on the plinth: the hearth is behind it
    { v3 q = p - V(4.7f, .40f, 9.2f); float bd = len(q - V(0, .7f, 0)) - 1.9f; if (bd > .3f) put(h, bd, M + IRON); else { q = rotY(q, .30f); float bl = box(q - V(-.1f, .20f, 0), V(.72f, .22f, .55f), .03f) - .01f * ns(q * 5.f); put(h, bl, M + OAK); for (float x : {-.62f, .42f}) put(h, box(q - V(x, .20f, 0), V(.045f, .235f, .575f), .01f), M + IRON); put(h, anvil((q - V(0, .41f, 0)) * .29f) * 3.4f, M + STEEL); } }
    // the bronze hand
    { v3 q = p - V(-5.55f, .82f, 8.4f); float bd = len(q - V(0, .1f, 0)) - 1.25f; if (bd > .3f) put(h, bd, M + BRONZE); else { q = rotY(q, .35f); put(h, hand(q) * .85f, M + BRONZE); float d = 9; d = fminf(d, timber(q, V(-.85f, -.06f, -.22f), V(.75f, -.06f, -.22f), .13f, .12f, 0, 0, 1, al)); d = fminf(d, timber(q, V(-.85f, -.06f, .22f), V(.75f, -.06f, .22f), .13f, .12f, 0, 0, 2, al)); for (float x : {-.62f, .52f}) { for (float s : {-1.f, 1.f}) d = fminf(d, timber(q, V(x, -.10f, s * .12f), V(x, -.85f, s * .48f), .10f, .10f, 0, 0, x, al)); d = fminf(d, timber(q, V(x, -.12f, -.36f), V(x, -.12f, .36f), .11f, .11f, 0, 0, x + 4, al)); } put(h, d * .9f, M + OAK); } }
    // the mould of a helm, split and stood open; tongs against the wall; a cracked first casting of a face
    { v3 q = p - V(-.75f, 0, 11.6f); float bd = len(q - V(0, .5f, 0)) - 1.f; if (bd > .3f) put(h, bd, M + LOAM); else { q = rotY(q, -.25f); float sh = ell(q - V(0, .10f, .22f), V(.66f, 1.12f, .60f)), brk = .10f * ns(V(q.x * 4, q.y * 4, 1)); float o = fmaxf(fmaxf(sh, -.07f - sh), fmaxf(-q.y, .06f + brk + .25f * sat(q.y - .5f) - q.z)); put(h, (o + .012f * ns(q * 7.f)) * .7f, M + LOAM);   // the back half of the mould still round it
          v3 k = q - V(0, .02f, .10f); float hd = ell(V(k.x, k.y - .38f, k.z), V(.42f + .05f * ss(.2f, -.2f, k.y), .66f, .46f)); hd = fmaxf(hd, .04f - k.y); hd = smax(hd, -box(k - V(0, .58f, -.44f), V(.30f, .028f, .20f), .02f), .015f); hd = fminf(hd, box(V(k.x, k.y - .55f, k.z + .43f - .10f * sq((k.y - .5f) * 1.6f)), V(.035f, .50f, .035f), .012f)); hd = fminf(hd, fmaxf(fabsf(ell(V(k.x, k.y - .38f, k.z), V(.42f, .66f, .46f)) - .012f) - .014f, fabsf(k.y - .50f) - .035f)); for (float x : {-.20f, -.13f, .13f, .20f}) for (float y : {.24f, .33f}) hd = smax(hd, -box(k - V(x, y, -.42f), V(.012f, .028f, .14f), .008f), .006f); put(h, hd * .8f, M + BRONZE); } }
    { v3 a = V(1.55f, 0, 12.6f), b = V(1.95f, 3.05f, 13.55f); float bd = cone(p, a, b, .5f, .5f); if (bd > .3f) put(h, bd - .1f, M + IRON); else { v3 dr = nrm(b - a), sd = V(1, 0, 0) - dr * dot(V(1, 0, 0), dr); auto P3 = [&](float t, float s) { return a + (b - a) * t + sd * s; }; float d = 9; for (float s : {-1.f, 1.f}) { d = fminf(d, cone(p, P3(.0f, s * .20f), P3(.70f, s * .03f), .030f, .036f)); d = fminf(d, cone(p, P3(.70f, s * .03f), P3(.80f, -s * .15f), .040f, .042f)); d = fminf(d, cone(p, P3(.80f, -s * .15f), P3(.98f, -s * .035f), .042f, .026f)); } d = fminf(d, len(p - P3(.70f, 0)) - .075f); put(h, d * .9f, M + IRON); } }
    // the chain that held it: ringed to the wall at both ends, one length torn free
    { v3 a = V(-6.72f, 3.55f, 9.45f), b = V(-1.95f, 3.30f, 13.35f); put(h, chain(p, a, b, .15f, .034f, .75f), M + IRON); v3 c = V(-.95f, 3.45f, 13.55f); put(h, chain(p, c, V(-.90f, .75f, 13.2f), .15f, .034f, 0), M + IRON); for (v3 k : {a, b, c}) { v3 q = p - k; put(h, box(q - V(0, .0f, .20f), V(.14f, .14f, .24f), .02f), M + IRON); put(h, len2(len2(q.x, q.y + .02f) - .13f, q.z + .02f) - .035f, M + IRON); } }
    // what it found that was softer: a breastplate and a helm, hammered flat into the plates
    { v3 q = p - V(1.75f, .015f, 8.35f); if (len2(q.x, q.z) > 1.1f || p.y > .5f) put(h, fmaxf(len2(q.x, q.z) - .8f, p.y - .2f), M + STEEL); else { q = rotY(q, .5f); float x = q.x / .46f, z = q.z / .36f, e = len2(x, z) + .10f * sinf(atan2f(z, x) * 3 + 1) + .06f * ns(V(x * 3, 1, z * 3)); float d = fmaxf((e - 1) * .30f, fabsf(q.y - .02f - .025f * ns(V(q.x * 6, 2, q.z * 6)) - .02f * ss(.3f, .0f, fabsf(q.x))) - .018f); put(h, d * .8f, M + STEEL); v3 k = q - V(.68f, 0, .12f); float e2 = len2(k.x / .22f, k.z / .17f) + .10f * ns(V(k.x * 9, 1, k.z * 9)); float d2 = fmaxf((e2 - 1) * .15f, fabsf(k.y - .02f - .03f * ns(V(k.x * 9, 5, k.z * 9))) - .02f); put(h, d2 * .8f, M + STEEL); } }
  }
  return h; }
static float shaftat(v3 p) { return p.y > 0 ? .8f : 0; }
static v3 volume(v3 p, float &k) { k = 0; float r = len2(p.x - RX, p.z - RZ); if (r > 2.6f || p.y > 3.6f) return V(0, 0, 0); float n = fbm(V(p.x * 1.1f + .4f * p.y, p.y * .8f, p.z * 1.1f), 4); k = 1.3f * ss(2.4f, .5f, r + 1.2f * n) * ss(3.4f, .1f, p.y + 1.6f * n) * sat(.35f + 1.3f * n + .4f); return V(.36f, .40f, .45f) * (.8f + .5f * n) + V(.16f, .08f, .03f) * ss(-3.f, .5f, p.x); }
static const Lamp LAMPS[] = {
  {{4.55f, 2.3f, 11.0f}, {1.f, .70f, .36f}, 9.0f, 13.5f, 1},                      // the hearth
  {{6.0f, 1.8f, 12.45f}, {1.f, .76f, .38f}, 6.5f, 3.8f, 0},                     // inside it
  {{-2.65f, .8f, 9.2f}, {.62f, .72f, .86f}, 2.0f, 6.f, 1},                      // the grey light thrown up off the wet plates
  {{-2.4f, 7.2f, 9.6f}, {.62f, .72f, .86f}, 2.6f, 7.f, 1},
  {{-.4f, 3.2f, 3.4f}, {.66f, .62f, .62f}, .7f, 16, 0},
};
#define NLAMP 5
static float fern(float x, float y, int seed) { float d = 9; for (int o = 0; o < 3; o++) { float f = 1.1f * (1 << o); float n = ns(V(x * f + seed, y * f * .8f, o * 7)); d = fminf(d, fabsf(n) / f * (1 + o * .6f)); } return d; }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; WS w = wall(p); v3 q = hq(p);
  float sm = s.id == PLATE ? 0 : sat((p.y - 2.2f) / 4.f) * ss(5.5f, 1.5f, fabsf(q.x)) * ss(-3.f, 0.f, q.z) * .8f;   // soot fanned up over the hearth
  switch (s.id) {
    case WALL: case DOME: { Block b = p.y > SPY ? ashlar(w.u, w.v, .42f, .62f, .75f, 12) : ashlar(w.u, w.v, .42f, .86f, .8f, 11); stoneSurf(s, b, V(w.u, w.v, 1), hex(0x554a43), hex(0x7a6c5d), hex(0x74503a), .5f, 0, -9); s.wet *= .7f; s.al = s.al * (1 - sm); break; }
    case PIER: { float an = PA[0]; for (float k : PA) if (fabsf(w.an - k) < fabsf(w.an - an)) an = k; v3 c = V(CX0 + sinf(an) * WR, 0, CZ0 + cosf(an) * WR); Block b = id0 >= 2000 ? ashlar(atan2f(p.x + 3.36f, 3.6f - p.z) * .5f, p.y, .55f, 1.2f, .6f, 5) : p.y > SPY ? Block{0, fminf(fr(w.v / .5f), 1 - fr(w.v / .5f)) * .5f, .7f, .3f, 0, 0} : ashlar(atan2f(p.x - c.x, p.z - c.z) * .34f, p.y, .62f, 1.f, .55f, (int)(an * 20)); stoneSurf(s, b, p, hex(0x625649), hex(0x8a7a68), hex(0x7a543a), .5f, 0, -9); s.wet *= .6f; s.al = s.al * (1 - sm);
      float f = fern(atan2f(p.x - c.x, p.z - c.z) * 1.2f, p.y, (int)(an * 10)); float k = ss(3.4f, .4f, p.y); s.al = mix3(s.al, hex(0x15100e), .8f * k * ss(.035f, .010f, f)); break; }
    case HEAR: { float har = archRound(q.x, q.y, HHW, HSP), an = q.y < HSP ? 9 : atan2f(q.x, q.y - HSP), t0 = har > .29f ? .30f : 0; Block b = an < 5 ? voussoir(an * HHW, fmaxf(har - t0, .001f), t0 > 0 ? .32f : .30f, 1.9f, .75f, t0 > 0 ? 4 : 6) : ashlar(q.z + har, q.y, .52f, .9f, .7f, (t0 > 0 ? 4 : 6) + (q.x > 0)); stoneSurf(s, b, p, hex(0x7a5a42), hex(0xa07a58), hex(0x6a4430), -9, 0, -9); s.al = s.al * (1 - .55f * ss(.2f, .0f, har) * ss(2.f, 5.f, p.y)); break; }
    case BACK: { Rel b = brick(q.z > 1.2f ? q.x : q.z, q.y, .7f, 8); float dp = q.z < .97f ? 0 : q.z < 1.97f ? 1 : 2, k = .20f + .34f * dp + .22f * sat(q.z - dp) - .20f * fmaxf(0, q.y - 1.1f - .55f * dp) + .12f * ns(p * 1.5f); bool lip = fabsf(q.z - .96f) < .05f || fabsf(q.z - 1.96f) < .05f; if (lip) k += .10f; v3 c = mix3(hex(0x74240c), hex(0xd65a14), ss(.0f, .45f, k)); c = mix3(c, hex(0xf7a23c), ss(.45f, .85f, k)); c = mix3(c, hex(0xffe2a0), ss(.92f, 1.2f, k)); c = mix3(hex(0x1c100c), c, ss(-.28f, .16f, k)); s.al = c * (.84f + .2f * b.h) * (b.edge < .008f ? .72f : 1.f); s.em = V(.02f, .02f, .02f); break; }
    case FLAME: flameSurf(s, sat((q.y - .5f) / (q.z > .8f ? 4.f : 2.9f))); break;
    case COAL: { float g; coals(q.x, q.z, .20f, 5, g); coalSurf(s, g, .95f); break; }
    case SLAG: { float up = ns(p * 8.f); s.al = mix3(hex(0x2a1c18), hex(0xc24c14), ss(.2f, .6f, up)); s.em = V(.01f, .01f, .01f); break; }
    case PLATE: { Rel pl = plates(p.x * .96f + p.z * .28f + 20, p.z * .96f - p.x * .28f + 20, 1.7f, 1.2f, 6); blackIron(s, .6f); s.al = s.al * (.9f + .4f * pl.h); s.ln = .8f * ss(.014f, .005f, pl.edge); s.wet = .9f; s.gl = 34; float dl = fabsf((p.z - 8.8f) * 1.f + .10f * (p.x)); float k = ss(2.6f, .3f, dl) * ss(-7.f, -4.f, p.x); float f = fern(p.x * .8f, p.z * .8f, 3); s.al = mix3(s.al, hex(0xb08a58), .55f * k * ss(.030f, .012f, f)); s.ln = fmaxf(s.ln, .5f * k * ss(.012f, .004f, fabsf(f - .034f)));
      float bl = len2((p.x - 1.9f) / .85f, (p.z - 8.4f) / .6f) + .35f * ns(p * 2.4f); s.al = mix3(s.al, hex(0x2c0e0a), .8f * ss(1.05f, .9f, bl)); break; }
    case ASH: s.al = mix3(hex(0x3a322d), hex(0x5c5048), .5f + .6f * fbm(p * 5.f, 3)); s.wet = .1f; break;
    case WATER: s.al = hex(0x0a0c10); s.wet = 1; s.gl = 160; break;
    case PLINTH: { float r = len2(p.x - 4.9f, p.z - 9.1f); Block b = voussoir(atan2f(p.x - 4.9f, p.z - 9.1f) * 2.7f, fabsf(fr(r / .5f)) * .5f + .001f, .5f, 1.35f, .8f, 3); stoneSurf(s, b, p, hex(0x54483e), hex(0x776655), hex(0x6a4834), -9, 0, -9); s.wet = .4f; break; }
    case IRON: blackIron(s, .5f); break;
    case STEEL: { blackIron(s, .35f); s.al = s.al * (p.x > 3 ? .8f : 1.35f); if (p.z < 9 && p.x < 3) s.al = mix3(s.al, hex(0x4a1c12), .45f * ss(.0f, .4f, ns(p * 6.f))); break; }
    case BRONZE: bronzeHot(s, .5f); break;
    case OAK: { bool up = fabsf(s.n.y) < .5f && false; (void)up; woodSurf(s, p.x + p.y, p.z + p.y, hex(0x3c2c1e), hex(0x624630), 0); break; }
    case LOAM: s.al = mix3(hex(0x5e4a34), hex(0x86694a), .5f + .6f * fbm(p * 4.f, 3)); { Vo v = voro(p * 5.f); s.ln = .5f * ss(.06f, .02f, v.b - v.a) * ss(-.2f, .3f, ns(p * 1.7f)); } s.wet = .15f; break;
    case SKYI: { float n = fbm(p * .5f, 3); s.al = mix3(hex(0x6a7885), hex(0xa9b7c4), .5f + .6f * n); s.em = V(.02f, .02f, .02f); s.sky = 1; break; }
  }
  s.id = id0; }
#include "main.h"
