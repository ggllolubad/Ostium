// The crypt beneath the church (tutorial, fights 1 and 2): THE CHARNEL GALLERY. Rebuilt in real space, 2026-12-22, from its description.
// A long low gallery under the church: two thick side walls, a segmental barrel vault sprung from them, and a heavy rib every bay, each
// carried down the wall by its own pilaster. Between the pilasters the walls are cut into shelves, three high, where the monks laid up the
// bones of the ones before them: courses of long-bone ends, rows of skulls, one shelf walled up behind a cut slab, one not yet a skeleton.
// At the far end, the door of the stair we came down by, its steps worn hollow in the middle. The one light that matters stands at the
// stair's head, out of sight round the turn: it pours down the steps and lies out along the floor. Candles do the rest.
#include "surf.h"
#include "things.h"
enum { WALL = 1, VAULT, RIB, FLOOR, STEPS, BONES, SKULL, SLAB, SHROUD, WOOD, IRON, WAX, FLAME, HORN, CROSS, DUST, WEB };
#define NEARZ 2.6f
#define MIDRECT 460, 230, 1000, 400
#define FARZ 24.f
#define STEP .72f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 5.f
#define SUN_SOFT 8.f
#define GBOX -6.2f, 6.2f, -.3f, 4.6f, 2.6f, 18.6f
#define GCELL .055f
static const float XW = 5.25f, SPR = 2.25f, RISE = 1.55f, ZB = 13.4f, VR = (XW * XW + RISE * RISE) / (2 * RISE), VC = SPR + RISE - VR;
static const float RZ[] = {4.6f, 7.45f, 10.3f, 13.12f}, BZ[] = {6.02f, 8.87f, 11.72f};      // ribs, and the bays' middles
static const float DHW = 1.12f, DSP = 1.72f;                                                  // the stair's door
static const int NS = 11; static const float SR = .185f, SG = .30f, SZ = ZB + .42f;           // steps: count, rise, going, where the first one stands
static void setup() {}
struct WS { float a, u, v; int k; };
static WS wall(v3 p) { WS w; float r = len2(p.x, p.y - VC), L = XW - fabsf(p.x), T = VR - r, E = ZB - p.z; w.a = fminf(fminf(L, T), E); if (E <= L && E <= T) w = {w.a, p.x, p.y, 2}; else if (T < L) w = {w.a, p.z, atan2f(p.x, p.y - VC) * VR, 3}; else w = {w.a, p.z, p.y, p.x < 0 ? 0 : 1}; return w; }
static Block wallB(const WS &w) { return w.k == 3 ? ashlar(w.v, w.u, .62f, .44f, .55f, 31) : ashlar(w.u, w.v, .36f, .66f, w.k == 2 ? .7f : .65f, 12 + w.k); }
// the shelves. side 0 left, 1 right; b bay; t tier. kind: 0 long bones and skulls, 1 skulls only, 2 walled up, 3 a shroud, 4 half empty
static int kindOf(int sd, int b, int t) { static const int K[2][3][3] = {{{0, 4, 0}, {3, 0, 1}, {0, 2, 0}}, {{0, 0, 4}, {1, 0, 2}, {4, 0, 0}}}; return K[sd][b][t]; }
static float nicheF(v3 p, int &b, int &t, float &u, float &v) { b = p.z < 7.45f ? 0 : p.z < 10.3f ? 1 : 2; u = p.z - BZ[b]; float y = p.y - .30f; t = y < .66f ? 0 : y < 1.31f ? 1 : 2; v = y - t * .655f; float hw = .97f - .04f * h1(b, t, p.x > 0), sag = .03f * sinf(u * 2 + b); return fmaxf(fabsf(u) - hw, fmaxf(-v, v - .50f - sag + .05f * sq(u))); }
static float skullAt(v3 p, float C, int seed, int row) { float k = floorf(p.x / C); float best = 9; for (int o = 0; o < 2; o++) { float g = k + (o ? (fr(p.x / C) > .5f ? 1 : -1) : 0); int i = (int)g; float a = (h1(i, seed, row) - .5f) * 1.1f, tl = (h1(i, seed, row + 9) - .5f) * .5f; v3 q = V(p.x - (g + .5f) * C - .02f * (h1(i, row, seed) - .5f), p.y + .012f * h1(i, seed, 5), p.z - .05f * (h1(i, seed, 6) - .5f)); q = rotZ(rotY(q, a), tl); best = fminf(best, skull(q * 1.06f)); } return best * .9f; }
static float shelfFill(v3 p, int sd, int b, int t, float u, float v, float din, int &id) {   // din: metres in from the wall's face. Returns distance to what lies there
  int k = kindOf(sd, b, t), sdn = sd * 9 + b * 3 + t; id = BONES; float d = 9; v3 q = V(sd ? u : -u, v, din - .12f);   // skulls look out
  if (k == 2) { id = SLAB; float e = fmaxf(fabsf(u) - .90f, fabsf(v - .245f) - .225f); float l = fmaxf(fabsf(din - .10f) - .04f, e); return l - .005f * ns(V(u * 6, v * 6, sdn)); }
  if (k == 3) { id = SHROUD; float s = u + .02f; float y = v - .02f, bd = ell(V(s, y - .10f, din - .30f), V(.80f, .13f, .20f)); bd = smin(bd, ell(V(s - .66f, y - .13f, din - .28f), V(.13f, .13f, .12f)), .08f); bd = smin(bd, ell(V(s + .70f, y - .13f, din - .28f), V(.07f, .15f, .10f)), .07f); bd = smin(bd, ell(V(s - .15f, y - .19f, din - .26f), V(.22f, .07f, .16f)), .10f); return (bd + .010f * sinf(s * 34 + 6 * v) * ss(.0f, .3f, fabsf(fr(s * 2.1f) - .5f) * 2) + .008f * ns(V(s * 8, v * 14, din * 14))) * .8f; }
  float top = k == 4 ? .17f + .16f * ss(.8f, -.6f, u + .3f * ns(V(u * 3, sdn, 0))) : .33f; if (k == 1) top = 0;
  if (k != 1) { Rel r = boneEnds(u, v, sdn); float fall = k == 4 ? .10f * ns(V(u * 2.3f, v * 3, sdn)) : 0; d = fmaxf(.20f + fall - din - r.out, v - top - .03f * ns(V(u * 5, sdn, 1))) * .8f; if (top > .05f) { v3 qs = q; qs.y -= top; if (k != 4 || u < .15f) { float s = skullAt(V(qs.x, qs.y + .01f, qs.z - .03f), .178f, sdn, 0); s = fmaxf(s, fabsf(u) - .93f); if (s < d) { d = s; id = SKULL; } } } }
  else for (int r = 0; r < 2; r++) { v3 qs = q; qs.y -= r * .172f; qs.x += r * .09f; qs.z -= .02f + .05f * r; float s = fmaxf(skullAt(qs, .182f, sdn, r), fabsf(u) - .93f); if (s < d) { d = s; id = SKULL; } }
  return d; }
static float hollow(float x) { return .045f * ss(.85f, .1f, fabsf(x + .05f)); }                // a thousand years of feet
static float stairY(float x, float z, int &i) { float s = (z - SZ) / SG; i = (int)floorf(s); if (i >= NS) i = NS - 1; return (i + 1) * SR; }
static float stairs(v3 p) { float s = (p.z - SZ) / SG; float d = 9; int m = (int)floorf(s); for (int o = -1; o < 2; o++) { int i = m + o; if (i < 0) i = 0; if (i >= NS) i = NS - 1; float y1 = (i + 1) * SR, z0 = SZ + i * SG; float nose = .018f * ns(V(p.x * 6, i * 3.1f, 1)) + .014f; d = fminf(d, smax(z0 - .02f - nose * .5f - p.z, p.y - y1 + hollow(p.x) + .004f * ns(p * 9.f), .035f)); } return d * .85f; }
static float flagH(v3 p) { return paving(p.x, p.z, .82f, 1.05f, .75f, 6).out - .05f * ss(1.3f, .2f, fabsf(p.x - .1f)) * ss(4.f, 6.f, p.z); }
static float dustH(v3 p) { return .07f * ss(.35f, .8f, ns(V(p.x * .6f, 3, p.z * .6f)) + ss(XW - 1.4f, XW - .5f, fabsf(p.x)) * .75f + .4f * ss(ZB - 1.2f, ZB, p.z) * ss(1.2f, 1.8f, fabsf(p.x))) - .032f + .010f * ns(V(p.x * 4, 1, p.z * 4)); }
static const float CND[][5] = {{-4.77f, 1.52f, 10.30f, .17f, 1}, {-4.74f, 1.52f, 10.43f, .10f, 2}, {4.74f, 1.52f, 10.27f, .13f, 3}, {4.77f, 1.52f, 10.40f, .19f, 4},   // on the ribs' brackets
  {-3.02f, 0, 12.35f, .26f, 5}, {-2.86f, 0, 12.22f, .15f, 6}, {-3.18f, 0, 12.18f, .11f, 7}, {-2.95f, 0, 12.05f, .07f, 8}, {-2.68f, 0, 12.38f, .20f, 9}};   // on the floor, before the heap
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // the arch we stand under, and the sexton's lantern on its chain
    float A = 3.02f, sp = 1.55f, rs = 1.34f, ar = archSeg(p.x - .02f, p.y, A, sp, rs), w = fmaxf(-ar, fabsf(p.z - 3.55f) - .40f);
    if (w > .3f) put(h, w - .1f, M + RIB); else { float R = (A * A + rs * rs) / (2 * rs), cy = sp + rs - R, an = p.y < sp ? (p.x < 0 ? -1.f : 1.f) * (asinf(A / R) + (sp - p.y) / R) : atan2f(p.x - .02f, p.y - cy); bool sf = fabsf(p.z - 3.55f) < .40f - .02f && ar < .17f; Block b = voussoir(an * R, sf ? .26f : fmaxf(ar, 0) + .001f, .52f, 1.45f, .8f, 4); float out = b.out; if (ar > .52f && !sf) { Block c = ashlar(p.x, p.y, .34f, .6f, .7f, 9); out = c.out - .03f; } if (p.y < sp + .03f && p.y > sp - .20f) out += .07f * ss(-.20f, -.12f, p.y - sp) ; put(h, (smax(-ar - (sf ? out : 0), fabsf(p.z - 3.55f) - .40f - (sf ? 0 : out), .05f)) * .85f, M + RIB); }
    v3 lp = V(-2.16f, 2.02f, 3.0f); if (len(p - lp + V(0, .2f, 0)) < .5f) { int pt; float d = lantern(rotY(p - lp, .5f), pt); put(h, d * .9f, M + (pt == 1 ? HORN : IRON)); } else put(h, len(p - lp + V(0, .2f, 0)) - .3f, M + IRON); put(h, chain(p, lp + V(0, 1.2f, 0), lp + V(0, -.02f, 0), .030f, .0052f, 0), M + IRON);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    WS w = wall(p); float a = w.a; if (a > .75f) put(h, a - .62f, WALL); else {
      // beyond the end wall: the stair
      Block b = wallB(w); float out = b.out + (w.k < 3 ? .07f * ss(.30f, .25f, p.y) : 0), d = a - out;
      float door = archRound(p.x, p.y, DHW, DSP), st = stairs(p);
      if (w.k < 2 && p.z < 13) { int bb, tt, id; float u, v, n = nicheF(p, bb, tt, u, v), din = -a; if (n < .3f) { int kk = kindOf(p.x > 0, bb, tt); float dep = .62f; (void)kk; d = smax(d, -fmaxf(n, din - dep), .025f); if (a < .32f) { float f = shelfFill(p, p.x > 0, bb, tt, u, v, din, id); f = fmaxf(f, n - .03f); put(h, f, id); } } }
      if (p.z > ZB - .6f) { float tun = fmaxf(ZB - .2f - p.z, fmaxf(fabsf(p.x) - DHW, archRound(p.x, p.y - fmaxf(0, (p.z - SZ) / SG * SR), DHW, DSP))); if (p.y < DSP + fmaxf(0, (p.z - SZ) / SG * SR)) tun = fmaxf(ZB - .2f - p.z, fabsf(p.x) - DHW); if (p.z > SZ + NS * SG + 1.0f) tun = fmaxf(tun, p.z - SZ - NS * SG - 1.5f);
        Block e = ashlar(p.z, p.y, .30f, .5f, .5f, 40); (void)door; d = smax(d, -tun - (p.z > ZB + .1f ? e.out : 0), .03f);
        float rg = fmaxf(-door, door - .33f), sp2 = p.y < DSP ? 0 : 1; (void)sp2; if (rg < .25f) { float an = p.y < DSP ? (p.x < 0 ? -1.f : 1.f) * (1.5708f + (DSP - p.y) / DHW) : atan2f(p.x, p.y - DSP); Block vb = voussoir(an, door, .33f, 3.1f, .6f, 8); float dr = smax(rg, fabsf(p.z - ZB + .02f) - .10f - vb.out, .02f); put(h, dr * .9f, RIB); } put(h, st, STEPS); }
      put(h, d * .85f, w.k == 3 ? VAULT : WALL); }
    // ribs and the pilasters that carry them
    { float r = len2(p.x, p.y - VC); for (float z : RZ) { float dz = fabsf(p.z - z); if (dz > 1.2f) { put(h, dz - .5f, RIB); continue; } float rib = VR - .30f - r, an = atan2f(p.x, p.y - VC); float dd = smax(-(r - (VR - .30f)), dz - .27f, .07f); if (dd < .12f && dd > -.3f) { float sf = fminf(dz, .27f); Block b = voussoir(an * VR, sf < .25f ? .15f : fmaxf(.001f, r - VR + .30f), .30f, 1.4f, .55f, (int)(z * 10)); dd -= sf < .25f ? .3f * fmaxf(b.out, -.012f) : .8f * fmaxf(b.out, -.016f); } (void)rib; put(h, fmaxf(dd, SPR - .02f - p.y) * .85f, RIB);
        float px = XW - .34f - fabsf(p.x), base = .09f * ss(.34f, .26f, p.y) + .05f * expf(-sq((p.y - .37f) / .035f)), im = .10f * ss(SPR - .20f, SPR - .10f, p.y) + .035f * expf(-sq((p.y - SPR + .24f) / .025f)); float pl = smax(px - base - im, dz - .27f - base - im, .05f); if (pl < .12f) { Block b = ashlar(dz < .25f ? p.z : p.x, p.y, .42f, .9f, .55f, (int)(z * 7) + (p.x > 0)); pl -= b.out * .8f; } put(h, fmaxf(pl, p.y - SPR) * .88f, RIB);
        if (z == RZ[2]) { float x = fabsf(p.x) - (XW - .34f - .10f); float br = fmaxf(fmaxf(fabsf(p.y - 1.49f) - .025f - .0f, fabsf(p.z - 10.36f) - .17f), fabsf(x) - .16f); put(h, br, IRON); put(h, fmaxf(cone(p, V(p.x < 0 ? -(XW - .34f) : (XW - .34f), 1.22f, 10.36f), V(p.x < 0 ? -(XW - .52f) : (XW - .52f), 1.47f, 10.36f), .016f, .016f), -9.f), IRON); } } }
    // floor: flags, worn down the middle, bone dust and grit along the walls
    if (p.y > .3f) put(h, p.y - .12f, FLOOR); else { float o = flagH(p), du = dustH(p); put(h, (p.y - fmaxf(o, du)) * .88f, FLOOR); }
    for (auto &c : CND) { v3 f = V(c[0], c[1], c[2]); float b = len(p - f) - .4f; if (b > .2f) { put(h, b, WAX); continue; } int pt; float d = candle(p - f, c[3], .034f, c[4], pt); put(h, d, pt ? FLAME : WAX); } }
  if (VIS & 2) { const int M = 1000;
    // the heap in the left corner: what the last stair-fall shook down, swept together and not yet laid up
    { v3 q = p - V(-3.75f, 0, 11.9f); float bd = box(q - V(0, .3f, 0), V(1.05f, .45f, .8f)); if (bd > .3f) put(h, bd - .05f, M + BONES); else { float mound = p.y - .46f * expf(-sq(q.x / .62f) - sq(q.z / .5f)) + .06f - .03f * ns(q * 7.f); put(h, mound * .7f, M + DUST); for (int i = 0; i < 92; i++) { float a = h1(i, 1) * 6.283f, r = sqrtf(h1(i, 2)) * .95f, x = cosf(a) * r, z = sinf(a) * r * .75f, y = .46f * expf(-sq(x / .62f) - sq(z / .5f)) + .015f + .07f * h1(i, 8); v3 c = V(x, y, z); if (len(q - c) > .5f) continue; if (i % 3 == 0) { v3 e = rotX(rotY(q - c, (h1(i, 3) - .5f) * 2.6f + .4f), (h1(i, 4) - .5f) * 1.1f); put(h, skull(e) * .9f, M + SKULL); } else { float b = h1(i, 5) * 6.283f, s = (h1(i, 6) - .5f) * .5f; v3 dr = V(cosf(b) * .19f, s * .19f, sinf(b) * .19f); put(h, bone(q, c - dr, c + dr, .017f) * .9f, M + BONES); } } } }
    // a coffin set down against the right wall's pier, waiting
    { v3 q = p - V(3.62f, 0, 11.95f); float bd = len(q - V(.2f, 1, 0)) - 1.25f; if (bd > .3f) put(h, bd, M + WOOD); else { int pt; q = rotY(q, .62f); q = rotX(q, .13f); q.z += .02f; float d = coffin(q - V(0, .035f, 0), pt); put(h, d * .9f, M + (pt == 1 ? IRON : pt == 2 ? CROSS : WOOD)); } }
    // one skull has rolled out along the flags
    { v3 q = p - V(1.72f, .02f, 9.1f); if (len(q) > .5f) put(h, len(q) - .3f, M + SKULL); else put(h, skull(rotZ(rotY(q, -.75f), .16f)), M + SKULL); }
  }
  return h; }
static const Lamp LAMPS[] = {
  {{-.62f, 3.22f, SZ + NS * SG + .55f}, {1.f, .80f, .54f}, 11.f, 26, 1},      // round the turn at the stair's head
  {{-4.60f, 1.80f, 10.2f}, {1.f, .72f, .43f}, 2.6f, 6.5f, 1},
  {{4.60f, 1.80f, 10.2f}, {1.f, .72f, .43f}, 2.6f, 6.5f, 1},
  {{-2.95f, .55f, 12.0f}, {1.f, .70f, .40f}, 1.9f, 5.5f, 1},
  {{-2.05f, 1.78f, 2.72f}, {1.f, .76f, .48f}, 2.6f, 4.6f, 0}, {{1.6f, 1.6f, 2.0f}, {.66f, .70f, .76f}, .75f, 5.5f, 0},                    // the lantern by us
  {{.1f, 1.7f, ZB + .22f}, {1.f, .80f, .54f}, 4.5f, 4.6f, 0},                   // thrown back onto the risers by the stair's own walls
};
#define NLAMP 7
static void limestone(Sf &s, const Block &b, v3 q) { stoneSurf(s, b, q, hex(0x6f6656), hex(0x968a72), hex(0x8a7048), .55f, 0, -9); s.wet *= .5f; float lm = ss(.35f, .7f, ns(V(s.p.x * 2.1f, s.p.y * .5f, s.p.z * 2.1f) + V(7, 0, 0))); s.al = mix3(s.al, hex(0xa8a08c), .35f * lm); }
static void soot(Sf &s) { for (float x : {-4.80f, 4.80f}) { v3 d = s.p - V(x, 2.1f, 10.36f); float k = expf(-sq(d.x / .5f) - sq(d.z / (.14f + .22f * sat(d.y + .4f)))) * ss(-.5f, -.1f, d.y); s.al = s.al * (1 - .75f * k); } }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; bool fore = id0 >= 2000;
  switch (s.id) {
    case WALL: case VAULT: { WS w = wall(p); if (p.z > ZB + .12f && fabsf(p.x) < DHW + .1f) limestone(s, ashlar(p.z, p.y, .30f, .5f, .5f, 40), p); else limestone(s, wallB(w), V(w.u, w.v, w.k)); if (s.id == VAULT) s.al = s.al * .92f; if (w.k < 2 && w.a < -.05f) { s.ln *= .3f; s.al = s.al * .7f; } soot(s); break; }
    case RIB: { Block b; if (fore) { float A = 3.02f, sp = 1.55f, rs = 1.34f, R = (A * A + rs * rs) / (2 * rs), cy = sp + rs - R, ar = archSeg(p.x - .02f, p.y, A, sp, rs), an = p.y < sp ? (p.x < 0 ? -1.f : 1.f) * (asinf(A / R) + (sp - p.y) / R) : atan2f(p.x - .02f, p.y - cy); bool sf = fabsf(p.z - 3.55f) < .37f && ar < .17f; b = ar > .52f && !sf ? ashlar(p.x, p.y, .34f, .6f, .7f, 9) : voussoir(an * R, sf ? .26f : fmaxf(ar, 0) + .001f, .52f, 1.45f, .8f, 4); }
      else if (p.z > ZB - .3f && fabsf(p.x) < 1.6f && p.y < 3.3f) { float an = p.y < DSP ? (p.x < 0 ? -1.f : 1.f) * (1.5708f + (DSP - p.y) / DHW) : atan2f(p.x, p.y - DSP); b = voussoir(an, archRound(p.x, p.y, DHW, DSP), .33f, 3.1f, .6f, 8); }
      else { float z = RZ[0]; for (float k : RZ) if (fabsf(p.z - k) < fabsf(p.z - z)) z = k; float dz = fabsf(p.z - z), r = len2(p.x, p.y - VC); b = p.y > SPR ? voussoir(atan2f(p.x, p.y - VC) * VR, dz < .25f ? .15f : fmaxf(.001f, r - VR + .30f), .30f, 1.4f, .55f, (int)(z * 10)) : ashlar(dz < .25f ? p.z : p.x, p.y, .42f, .9f, .55f, (int)(z * 7) + (p.x > 0)); }
      limestone(s, b, p); s.al = s.al * (fore ? .86f : 1.08f); if (fore) s.al = s.al * (1 - .5f * ss(.0f, .5f, fbm(p * 2.2f, 3))); soot(s); break; }
    case FLOOR: { Block f = paving(p.x, p.z, .82f, 1.05f, .75f, 6); stoneSurf(s, f, p, hex(0x5a5346), hex(0x7c725e), hex(0x6e5a3e), -9, 0, -9); s.wet = .35f + .3f * ss(1.2f, .3f, fabsf(p.x)); s.gl = 14; { float k = ss(-.004f, .012f, dustH(p) - flagH(p)); if (k > 0) { s.al = mix3(s.al, mix3(hex(0x5c5240), hex(0x807258), .5f + .5f * ns(p * 5.f)) * (1 + .15f * fbm(p * 9.f, 3)), k * .85f); s.ln *= 1 - k; s.wet *= 1 - k; } } break; }
    case STEPS: { int i; stairY(p.x, p.z, i); Block b = ashlar(p.x, i * 7.3f + .1f, .3f, .9f, .3f, 50 + i); stoneSurf(s, b, p, hex(0x7c725e), hex(0x9c8f76), hex(0x8c7650), -9, 0, -9); s.ln = 0; s.wet = .3f; break; }
    case DUST: s.al = mix3(hex(0x5c5240), hex(0x807258), .5f + .5f * ns(p * 5.f)) * (1 + .15f * fbm(p * 9.f, 3)); s.wet = 0; break;
    case BONES: { WS w = wall(p); if (id0 < 1000) { int b, t; float u, v; nicheF(p, b, t, u, v); Rel r = boneEnds(u, v, (p.x > 0) * 9 + b * 3 + t); boneSurf(s, r.h); s.ln = .8f * ss(.006f, .001f, r.edge) * (s.px < .012f); if (r.out < 0) s.al = s.al * .3f; else s.al = s.al * 1.2f; } else boneSurf(s, .7f); (void)w; break; }
    case SKULL: boneSurf(s, .85f); s.al = s.al * 1.25f; break;
    case SLAB: { stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x7a705c), hex(0x9a8e76), hex(0x8a7048), -9, 0, -9); int b, t; float u, v; nicheF(p, b, t, u, v); float ln = fr((v - .06f) / .085f), wd = ss(-.1f, .0f, ns(V(u * 26, floorf((v - .06f) / .085f) * 5.3f, b * 7))); if (fabsf(u) < .74f && v > .07f && v < .41f) s.ln = fmaxf(s.ln, .7f * ss(.20f, .10f, fabsf(ln - .5f)) * wd * (s.px < .014f)); break; }
    case SHROUD: s.al = mix3(hex(0x8c8266), hex(0xb3a785), .5f + .5f * ns(p * 5.f)) * (1 + .15f * fbm(p * 12.f, 2)); s.wet = 0; { float f = fr(p.z * 9 + 4 * p.y); s.ln = .25f * ss(.1f, .04f, fminf(f, 1 - f)) * ss(-.1f, .3f, ns(p * 6.f)); } break;
    case WOOD: woodSurf(s, p.y, p.x + p.z, hex(0x3c2b1e), hex(0x5e4530), .16f); s.wet = .3f; break;
    case CROSS: s.al = hex(0x9a8a68) * (1 + .2f * ns(p * 20.f)); break;
    case IRON: blackIron(s, .6f); break;
    case WAX: waxSurf(s); s.gv = V(.30f, .17f, .06f); break;
    case HORN: { float n = ns(p * 40.f), y = (p.y - (2.02f - .225f)) / .085f; s.al = mix3(hex(0xf0a044), hex(0xffe6a8), ss(.9f, .1f, len2(p.x + 2.16f, p.y - 1.78f) / .10f)) * (1 + .06f * n); s.al = s.al * (.8f + .2f * ss(1.f, .3f, fabsf(y))); s.em = V(.02f, .02f, .02f); break; }
    case FLAME: { float up = .3f; for (auto &c : CND) { float y = p.y - c[1] - c[3]; if (len2(p.x - c[0], p.z - c[2]) < .06f && y > -.01f) up = y / .16f; } flameSurf(s, up * .8f); break; }
  }
  s.id = id0; }
#include "main.h"
