// World XIII, the Black Pyre: THE CANDLE CRYPT. Rebuilt in real space, 2026-12-23, from its description.
// The undercroft under the choir: a grid of squat round piers with cushion capitals, round groin vaults just over our heads going off into
// the dark, and shelves of the burned saints' skulls along the walls. One light: grey day through an iron grating in the vault, falling
// aslant onto the tribunal: a dais, three high seats, the desk with the book of judgements open on it and the roll of names spilling to the
// floor. The candles kept for the dead burn black and light nothing; only their wax is pale. One drum of one pier is no longer there.
#include "surf.h"
#include "things.h"
enum { WALL = 1, PIER, VAULTM, FLOOR, SKULLM, WAX, FLAME, WOODM, IRON, PAGE, CLOTHB, VOIDID, BOARD, SKYI, STONE, BONEM };
#define NEARZ 2.5f
#define MIDRECT 380, 190, 1060, 420
#define FARZ 26.f
#define STEP .72f
#define SUN_DIR V(-.44f, 1, -.05f)
#define SUN_TOP 3.3f
#define SUN_SOFT 26.f
#define SUNHIT(p) (gobo(p) > .01f)
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 11.2f
#define SHAFT_Z1 14.2f
#define GBOX -9.8f, 9.8f, -.3f, 4.6f, 2.7f, 17.f
#define GCELL .06f
static const float BXW = 3.9f, BZW = 3.7f, SP = 1.82f, HX = 1.72f, CRN = 1.72f, X0 = -1.95f, Z0 = 7.2f, ZB = 16.7f, XW = 9.2f;   // bays, spring, half span, crown over the spring; first pier; walls
static const float GX = -1.1f, GZ = 12.7f, GH = .86f;                                        // the grating
static void setup() {}
static float gobo(v3 p) { float k = 3.55f - p.y; if (k < 0) k = 0; float x = p.x - .44f * k - GX, z = p.z - .05f * k - GZ; float e = fmaxf(fabsf(x), fabsf(z) * 1.1f) - GH; if (e > .1f) return 0; float b = fabsf(fr(x / .24f + .5f) - .5f) * .24f, c = fabsf(fr(z / .43f + .5f) - .5f) * .43f; return ss(.06f, -.06f, e) * (.18f + .82f * ss(.020f, .055f, b) * ss(.012f, .045f, c)); }
static void cell(v3 p, float &dx, float &dz, float &px, float &pz, int &i, int &j) { float u = (p.x - X0) / BXW, w = (p.z - Z0) / BZW; i = (int)roundf(u); j = (int)roundf(w); px = p.x - X0 - i * BXW; pz = p.z - Z0 - j * BZW; dx = (fr(u) - .5f) * BXW; dz = (fr(w) - .5f) * BZW; }
static float vaultA(v3 p, float dx, float dz) { float y = fmaxf(p.y - SP, 0); float hz = BZW * .5f - .23f, a = HX - len2(dx, y), b = (HX - len2(dz * HX / hz, y)) * .92f; float v = fmaxf(a, b); if (p.z < 7.0f) v = fmaxf(v, fminf(3.62f - .012f * p.x * p.x - p.y, (7.0f - p.z) * 2.f) * .95f); return v; }   // two round barrels crossing: > 0 in the open
static float pierR(float y) { return .50f + .20f * ss(.24f, .20f, y) + .10f * ss(.36f, .22f, y) + .05f * expf(-sq((y - .40f) / .04f)) + .04f * expf(-sq((y - 1.22f) / .03f)); }
static float pier(v3 q, int id, Block &b) { float r = len2(q.x, q.z); float d = r - pierR(q.y); b = ashlar(atan2f(q.x, q.z) * .5f, q.y, .36f, .8f, .7f, id); if (d < .1f) d -= b.out * .8f; float t = sat((q.y - 1.24f) / .40f); float cu = fmaxf(smax(len(V(q.x, (q.y - 1.66f) * 1.25f, q.z)) - .80f, fmaxf(fabsf(q.x), fabsf(q.z)) - .60f, .04f), fabsf(q.y - 1.45f) - .22f); (void)t; float ab = box(q - V(0, 1.74f, 0), V(.70f, .085f, .70f), .025f); float sh = fmaxf(d, fabsf(q.y - .62f) - .64f); return fminf(sh, fminf(cu, ab)) * .88f; }
static bool isPier(int i, int j) { return j >= 0 && j < 3 && i >= -2 && i <= 3; }           // nearer than the first row the bay is one wide low vault
static float skullRow(v3 p, int seed) { float C = .24f, k = floorf(p.x / C), best = 9; for (int o = 0; o < 2; o++) { int i = (int)k + (o ? (fr(p.x / C) > .5f ? 1 : -1) : 0); if (h1(i, seed, 3) < .12f) continue; v3 q = V(p.x - (i + .5f) * C, p.y, p.z); q = rotZ(rotY(q, (h1(i, seed) - .5f) * 1.2f), (h1(i, seed, 2) - .5f) * .4f); best = fminf(best, skull(q)); } return best * .9f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // the arch we stand under and its two capitals; black candles set along the left one
    float ar = archRound(p.x - .1f, (p.y - 1.42f) * 1.95f, 3.15f, 0) * .62f; if (p.y < 1.42f) ar = fabsf(p.x - .1f) - 3.15f; float w = fmaxf(-ar, fabsf(p.z - 3.5f) - .42f); if (p.y < 1.42f) w = 9; if (w > .25f) put(h, w - .1f, M + PIER); else { float an = atan2f(p.x - .1f, (p.y - 1.42f) * 1.95f); bool sf = fabsf(p.z - 3.5f) < .39f; Block b = voussoir(an * 2.4f, sf ? .2f : fmaxf(ar, .001f), .46f, 1.9f, .7f, 3); put(h, (w - b.out * .7f) * .8f, M + PIER); }
    for (float s : {-1.f, 1.f}) { v3 q = p - V(.1f + s * 3.52f, 0, 3.5f); Block b; if (fabsf(q.x) > 1.2f) { put(h, fabsf(q.x) - .8f, M + PIER); continue; } q.y += .36f; put(h, pier(q, 90 + (int)s, b), M + PIER); }
    for (int i = 0; i < 3; i++) { v3 q = p - V(-3.02f + .13f * i, 1.465f, 3.12f + .06f * (i & 1)); if (len(q) > .55f) { put(h, len(q) - .4f, M + WAX); continue; } float hh = .20f - .06f * i; float d = candle(q, hh, .030f, i, pt); if (!pt) put(h, d, M + WAX); put(h, tongue(q - V(0, hh, 0), .22f, .032f, i * 1.3f), M + FLAME); }
    if (VIS == 4) return h; }
  if (VIS & 1) { float dx, dz, px, pz; int i, j; cell(p, dx, dz, px, pz, i, j);
    // vault and the bands from pier to pier
    if (p.y > SP - .35f) { float v = vaultA(p, dx, dz); float hz = BZW * .5f - .23f; if (v > .5f) put(h, v - .3f, VAULTM); else { float hole = fmaxf(fabsf(p.x - GX), fabsf(p.z - GZ)) - GH; float y = fmaxf(p.y - SP, 0), a = len2(dx, y), b = len2(dz * HX / hz, y); bool ax = a < b; float s = ax ? p.z : p.x, t = atan2f(ax ? dx : dz, y + .001f) * HX; Block k = ashlar(t, s, .30f, .42f, .55f, 8); float d = v - k.out * .7f; d = fmaxf(d, -hole); if (p.y < SP) d = fmaxf(d, SP - p.y); put(h, d * .75f, VAULTM); }
      float y = p.y - SP; if (p.z > 5.6f) { float r = len2(dx, fmaxf(y, 0)), bd = fmaxf(HX - .16f - r, fabsf(pz) - .27f); if (y > 0 && bd < .3f) { Block k = voussoir(atan2f(dx, y) * HX, fabsf(pz) < .24f ? .1f : .05f, .3f, 2.6f, .6f, j); put(h, (bd - k.out * .8f) * .85f, PIER); } else put(h, fmaxf(bd, -y) + .02f, PIER); float r2 = len2(dz * HX / hz, fmaxf(y, 0)), b2 = fmaxf(HX - .16f - r2, fabsf(px) - .27f); if (y > 0) put(h, b2 * .8f, PIER); } } else put(h, SP - p.y + .05f, VAULTM);
    // the grating
    { v3 q = p - V(GX, 3.50f, GZ); float bd = box(q, V(GH + .1f, .1f, GH + .1f)); if (bd > .3f) put(h, bd, IRON); else { float b = fabsf(fr(q.x / .24f + .5f) - .5f) * .24f, c = fabsf(fr(q.z / .43f + .5f) - .5f) * .43f; float d = fmaxf(fminf(len2(b, q.y) - .018f, fmaxf(c - .022f, fabsf(q.y) - .012f)), fmaxf(fabsf(q.x), fabsf(q.z)) - GH - .06f); put(h, d, IRON); } put(h, fmaxf(4.55f - p.y, fmaxf(fabsf(p.x - GX), fabsf(p.z - GZ)) - 1.4f), SKYI); }
    // piers
    if (isPier(i, j)) { float r = len2(px, pz); if (r > 1.5f) put(h, r - 1.1f, PIER); else { Block b; float d = pier(V(px, p.y, pz), i * 5 + j, b); if (i == 2 && j == 2) { float t = tear(px * .7f + pz * .5f, p.y - .82f, .75f, .34f, 4); if (t < 0) d = fmaxf(d, -t + .0f); if (d > -t - .002f && t < .02f) { put(h, fmaxf(r - .30f, t), VOIDID); } } put(h, d, PIER); } } else put(h, 1.2f, PIER);
    // walls with their shelves of skulls
    { float E = ZB - p.z, S = XW - fabsf(p.x), a = fminf(E, S); if (a > .7f) put(h, a - .4f, WALL); else { float u = E < S ? p.x : p.z; Block b = ashlar(u, p.y, .34f, .66f, .8f, E < S ? 5 : 6); float d = a - b.out; bool sh = !(E < S && fabsf(p.x) < 2.6f); float yy = p.y - .32f; int t = yy < .46f ? 0 : yy < .92f ? 1 : 2; float v = yy - t * .46f; float n = fmaxf(fmaxf(-v, v - .34f), fabsf(fr(u / 2.6f) - .5f) * 2.6f - 1.12f); if (sh && p.y < 1.75f) { d = smax(d, -n, .02f); d = fmaxf(d, -a - .40f - 9 * (n > 0)); if (a < .15f) { put(h, fmaxf(skullRow(V(E < S ? u : (p.x > 0 ? u : -u), v, -a - .17f), t * 3 + (int)(E < S)), n - .02f), SKULLM); } } put(h, d * .85f, WALL); } }
    // the court: dais, three high seats against the wall, the desk
    { v3 q = p - V(.0f, 0, 13.1f); float bd = box(q - V(0, 1.2f, .6f), V(2.7f, 1.5f, 2.2f)); if (bd > .4f) put(h, bd - .05f, STONE); else { float s1 = smax(fmaxf(fabsf(q.x) - 2.45f, fabsf(q.z - .7f) - 1.95f), q.y - .17f, .03f), s2 = smax(fmaxf(fabsf(q.x) - 2.1f, fabsf(q.z - .9f) - 1.65f), q.y - .34f, .03f); put(h, (fminf(s1, s2) - .008f * ns(p * 6.f)) * .9f, STONE);
        for (int k = -1; k < 2; k++) { v3 c = q - V(k * 1.0f, .34f, 1.75f); float hh = k ? 1.75f : 2.15f; float d = box(c - V(0, .24f, 0), V(.40f, .24f, .30f), .015f); d = fminf(d, box(c - V(0, hh * .5f, .30f), V(.42f, hh * .5f, .045f), .01f)); float gb = fmaxf(fabsf(c.x) * .85f + (c.y - hh) * .7f - .30f, fmaxf(fabsf(c.z - .30f) - .055f, hh - .02f - c.y)); d = fminf(d, gb); for (float s : {-1.f, 1.f}) { d = fminf(d, box(c - V(s * .40f, .42f, .02f), V(.035f, .42f, .30f), .01f)); d = fminf(d, box(c - V(s * .44f, hh * .5f + .1f, .30f), V(.05f, hh * .5f + .08f, .06f), .01f)); } float pn = fmaxf(fabsf(c.x) - .28f, fabsf(c.y - hh * .62f) - hh * .22f); if (c.z < .30f) d = smax(d, -fmaxf(pn, .235f - c.z + .035f - .0f), .008f); put(h, d * .9f, WOODM); }
        v3 k = q - V(0, .34f, -.05f); float dk = box(k - V(0, .42f, 0), V(.92f, .42f, .34f), .015f); float pn = fabsf(fr(k.x / .46f) - .5f) * .46f; dk = smax(dk, -box(V(pn, k.y - .42f, k.z + .36f), V(.17f, .30f, .035f)), .008f); dk = fminf(dk, box(k - V(0, .87f, 0), V(1.0f, .035f, .42f), .01f)); put(h, dk * .9f, WOODM);
        // the book, and the roll that runs over the edge, down the desk, the steps and out along the floor
        v3 bk = k - V(-.28f, .93f, .02f); bk = rotX(bk, .12f); float pg = fmaxf(fmaxf(fabsf(bk.y - .045f * sinf(sat(fabsf(bk.x) / .24f) * 2.6f)) - .022f, fabsf(bk.x) - .25f), fabsf(bk.z) - .18f); put(h, pg * .7f, PAGE); put(h, box(bk + V(0, .02f, 0), V(.27f, .010f, .20f), .004f), CLOTHB);
        float zf = q.z, sx = q.x - .42f - .05f * sinf(q.y * 3 + q.z), y0 = zf > -.50f ? 1.255f : zf > -1.27f ? .355f : zf > -2.7f ? .02f : 9; float R = 9; if (zf > -.62f && zf < .1f) R = fabsf(q.y - 1.255f) ; float dd = fmaxf(fabsf(zf + .49f + .02f * sinf(q.y * 6)) - .006f, fmaxf(q.y - 1.26f, .34f - q.y)); float fl = fmaxf(fabsf(q.y - (zf > -.70f ? .36f : zf > -1.22f ? .19f : .03f) - .018f * (1 + sinf(zf * 7))) - .006f, fmaxf(-2.45f - zf + .06f * sinf(q.x * 9), zf + .48f)); float ro = fminf(fmaxf(R - .006f, fmaxf(zf - .05f, -.49f - zf)), fminf(dd, fl)); put(h, fmaxf(ro, fabsf(sx) - .17f) * .6f, PAGE); put(h, fmaxf(len2(q.y - .075f, zf + 2.44f) - .055f, fabsf(sx) - .20f), PAGE); (void)y0; } }
    // boards of sentence hung on the end wall
    for (float x : {-2.35f, 2.35f}) { v3 q = rotZ(p - V(x, 1.42f, ZB - .08f), x > 0 ? -.05f : .04f); put(h, box(q, V(.42f, .30f, .02f), .006f), BOARD); }
    if (p.y > .7f) put(h, p.y - .4f, FLOOR); else { Block f = paving(p.x, p.z, .82f, 1.05f, .75f, 6); float ash = .06f * ss(.3f, .8f, ns(V(p.x * .55f, 5, p.z * .55f))) - .03f + .006f * ns(p * 6.f); put(h, (p.y - fmaxf(f.out, ash)) * .86f, FLOOR); }
  }
  if (VIS & 2) { const int M = 1000; int pt;
    // heaps of wax with black fire on them, a fallen skull, two iron candle-trees
    { static const float W[][3] = {{-1.9f, 8.2f, 1}, {2.5f, 8.0f, 2}, {3.3f, 9.6f, 3}}; for (auto &w : W) { v3 q = p - V(w[0], 0, w[1]); float bd = len(q - V(0, .25f, 0)) - .75f; if (bd > .25f) { put(h, bd, M + WAX); continue; } put(h, (smin(ell(q, V(.42f, .08f, .28f)), ell(q - V(.05f, .03f, .02f), V(.24f, .13f, .17f)), .1f) - .018f * ns(q * 10.f)) * .7f, M + WAX); for (int i = 0; i < 6; i++) { v3 c = V(-.24f + .48f * h1(i, (int)w[2], 1), .06f, -.12f + .24f * h1(i, (int)w[2], 2)); float hh = .07f + .24f * h1(i, (int)w[2], 3); v3 k = q - c; float d = candle(k, hh, .034f, i, pt); if (!pt) put(h, d, M + WAX); put(h, tongue(k - V(0, hh, 0), .22f, .034f, i * 1.3f + w[2]), M + FLAME); } } }
    { v3 q = p - V(.35f, .015f, 8.7f); put(h, len(q) > .5f ? len(q) - .3f : skull(rotZ(rotY(q, .7f), -.2f)), M + SKULLM); }
    for (float x : {-1.55f, 1.62f}) { v3 q = p - V(x, 0, 11.9f); float bd = box(q - V(0, .9f, 0), V(.5f, 1.05f, .5f)); if (bd > .3f) { put(h, bd, M + IRON); continue; } float d = cone(q, V(0, .1f, 0), V(0, 1.35f, 0), .024f, .018f); for (int i = 0; i < 3; i++) { v3 k = rotY(q, i * 2.094f); d = fminf(d, cone(k, V(0, .16f, 0), V(.26f, .0f, 0), .018f, .016f)); } float r = len2(q.x, q.z); d = fminf(d, len2(r - .30f, q.y - 1.22f) - .014f); for (int i = 0; i < 6; i++) { float a = i * 1.047f; v3 c = V(cosf(a) * .30f, 1.23f, sinf(a) * .30f); d = fminf(d, cone(q, V(0, 1.12f, 0), c, .010f, .010f)); float hh = .07f + .14f * h1(i, 9); v3 k = q - c; if (len(k) > .5f) continue; float cd = candle(k, hh, .024f, i, pt); if (!pt) put(h, cd, M + WAX); put(h, tongue(k - V(0, hh, 0), .18f, .026f, i * 1.3f), M + FLAME); } put(h, d, M + IRON); }
  }
  return h; }
static float shaftat(v3 p) { return .9f; }
static const Lamp LAMPS[] = {
  {{.3f, 1.3f, 12.3f}, {.80f, .85f, .92f}, 5.5f, 13, 1},                        // the light, thrown up off the desk and the flags
  {{-.7f, 2.9f, 12.7f}, {.78f, .83f, .90f}, 2.6f, 6.f, 1},                       // round the grating
  {{1.25f, 2.35f, 8.7f}, {.70f, .82f, .98f}, 5.2f, 6.5f, 1},                       // the shaft's light come round the pier: a cold edge on whoever stands at the right
  {{-.8f, 1.9f, 2.9f}, {.72f, .70f, .74f}, .7f, 13, 0}, {{-6.4f, 1.5f, 9.f}, {.50f, .46f, .58f}, .9f, 7, 0}, {{6.6f, 1.5f, 9.f}, {.50f, .46f, .58f}, .35f, 7, 0},
};
#define NLAMP 6
static void stoneS(Sf &s, const Block &b, v3 q) { stoneSurf(s, b, q, hex(0x5a5658), hex(0x88827e), hex(0x7a6a5c), .4f, 0, -9); s.wet *= .5f; float so = ss(-.1f, .5f, ns(V(s.p.x * 1.4f, s.p.y * .5f, s.p.z * 1.4f) + V(3, 0, 0))); s.al = s.al * (1 - .4f * so); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float dx, dz, px, pz; int i, j; cell(p, dx, dz, px, pz, i, j);
  switch (s.id) {
    case WALL: { float E = ZB - p.z, S = XW - fabsf(p.x), a = fminf(E, S); stoneS(s, ashlar(E < S ? p.x : p.z, p.y, .34f, .66f, .8f, E < S ? 5 : 6), p); if (a < -.05f) { s.al = s.al * .5f; s.ln *= .3f; } break; }
    case PIER: { Block b; if (id0 >= 2000) { if (p.y > 1.42f) { float an = atan2f(p.x - .1f, (p.y - 1.42f) * 1.95f), ar = archRound(p.x - .1f, (p.y - 1.42f) * 1.95f, 3.05f, 0) * .62f; b = voussoir(an * 2.4f, fabsf(p.z - 3.5f) < .38f ? .2f : fmaxf(ar, .001f), .46f, 1.9f, .7f, 3); } else { float sg = p.x > 0 ? 1.f : -1.f; pier(p - V(.1f + sg * 3.42f, -.36f, 3.5f), 90 + (int)sg, b); if (p.y > .86f) b.edge = 9; } } else if (p.y > SP) { bool tr = fabsf(pz) < .29f; b = voussoir(tr ? atan2f(dx, p.y - SP) * HX : atan2f(dz, p.y - SP) * HX, .1f, .3f, 2.6f, .6f, j); } else { pier(V(px, p.y, pz), i * 5 + j, b); if (p.y > 1.22f) b.edge = 9; } stoneS(s, b, p); s.al = s.al * 1.08f; break; }
    case VAULTM: { float hz = BZW * .5f - .23f, y = fmaxf(p.y - SP, 0); bool ax = len2(dx, y) < len2(dz * HX / hz, y); stoneS(s, ashlar(atan2f(ax ? dx : dz, y + .001f) * HX, ax ? p.z : p.x, .30f, .42f, .55f, 8), p); s.al = s.al * .85f; break; }
    case STONE: stoneS(s, Block{0, 9, .8f, .3f, 0, 0}, p); break;
    case FLOOR: { Block f = paving(p.x, p.z, .82f, 1.05f, .75f, 6); stoneSurf(s, f, p, hex(0x4c494c), hex(0x74706e), hex(0x665a50), -9, 0, -9); s.wet = .5f; s.gl = 24; float ash = .06f * ss(.3f, .8f, ns(V(p.x * .55f, 5, p.z * .55f))) - .03f, k = ss(-.004f, .012f, ash - f.out); s.al = mix3(s.al, hex(0x858184), .7f * k); s.ln *= 1 - k; break; }
    case SKULLM: boneSurf(s, .75f); break; case BONEM: boneSurf(s, .6f); break;
    case WAX: s.al = mix3(hex(0xaca498), hex(0xd8d0c2), .5f + .5f * ns(p * 20.f)); s.wet = .4f; break;
    case FLAME: blackFlame(s, .3f); break;
    case WOODM: woodSurf(s, p.y, p.x + p.z, hex(0x2c2220), hex(0x4e3e38), 0); s.wet = .5f; break;
    case IRON: blackIron(s, .5f); break;
    case PAGE: { s.al = mix3(hex(0xa89c84), hex(0xd6ccb4), .5f + .6f * fbm(p * 6.f, 3)); v3 q = p - V(.0f, 0, 13.1f); bool bk = q.y > 1.2f && q.x < .1f; float H = bk ? .062f : .088f, u = bk ? q.x + 3 : q.x + 5, v = (bk ? q.z : q.y - q.z) + 6; if (s.px < .02f && (bk ? fabsf(fabsf(q.x + .28f) - .12f) < .09f : fabsf(q.x - .42f) < .135f) && script(u, v, H, 6) < .35f * s.px) s.al = h1((int)floorf(v / H), 3) < .22f ? hex(0x7c2a1e) : hex(0x3a322c); break; }
    case CLOTHB: s.al = hex(0x3a2420); break;
    case BOARD: { woodSurf(s, p.x, p.y, hex(0x6a6056), hex(0x958a7c), 0); v3 q = p - V(p.x < 0 ? -2.35f : 2.35f, 1.42f, 0); float r = fr(q.y / .10f), w = ns(V(q.x * 24, floorf(q.y / .10f) * 3, 2)); if (fabsf(r - .5f) < .26f && w > -.1f && fabsf(q.x) < .35f && fabsf(q.y) < .23f) s.al = q.y > .10f ? hex(0x7c2a1e) : hex(0x35302c); break; }
    case VOIDID: voidSurf(s); break;
    case SKYI: s.al = hex(0xd8dfe6); s.em = V(.1f, .1f, .1f); s.sky = 1; break;
  }
  s.id = id0; }
#include "main.h"
