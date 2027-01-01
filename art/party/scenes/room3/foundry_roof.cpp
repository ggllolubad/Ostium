// World V, the Storm Foundry: THE BELLOWS ROOF. Rebuilt in real space, 2026-12-22, from its description.
// The lead flats of the foundry roof, up among the stacks, in the rain. The great bellows lie in an oak cradle under a slated lean-to that
// stands on its own four posts; their rocking beam is on its post at the left, its chain down to the upper board. Behind them the furnace
// stacks smoke. In the middle stand the sheer-legs and the treadwheel that raised the Storm-Catcher's rod: two oak legs lashed at the head,
// the iron rod bound to them and going up out of sight, his copper cables slung from it on fired clay. A stone parapet, and beyond it the guild-city's roofs down to its wall and the bronze gate. The
// light is the storm's own, low and wet, through one break in the cloud over the city: it lies on the lead and in every puddle.
#include "surf.h"
#include "things.h"
enum { LEAD = 1, WATER, OAK, LEATHER, IRON, SLATE, STONE, BRICK, COPPER, CLAY, SKYI, CITY, GATE, GLOWM, BATTEN, MOSS, TOWER, ROPEM };
#define WATER_ID 2
#define NEARZ 2.6f
#define MIDRECT 800, 325, 1220, 408
#define FARZ 84.f
#define STEP .72f
#define SUN_DIR V(.38f, .36f, 1)
#define SUN_TOP 7.6f
#define SUN_SOFT 11.f
#define GBOX -8.8f, 8.8f, -.3f, 7.4f, 2.8f, 13.8f
#define GCELL .06f
#define VOLUME 1
#define VOL_Z0 9.f
#define VOL_Z1 34.f
#define VOL_N 60
static const float PZ = 12.6f;                                                 // the parapet
static void setup() {}
struct Stk { float x, z, r, h; }; static const Stk ST[] = {{-3.55f, 11.35f, .46f, 5.45f}, {-2.25f, 11.5f, .56f, 5.95f}, {.62f, 11.45f, .40f, 4.75f}};
static const float BX = .55f, BY = .95f, BZ = 9.1f, BL = 4.1f;                 // bellows: the nozzle end, height of the lower board, middle, length
static const float LX0 = -4.55f, LX1 = 1.25f, LZ0 = 7.95f, LZ1 = 10.35f, LY0 = 2.78f, LY1 = 4.32f;   // the lean-to's roof
static float bellows(v3 p, int &id) { v3 q = V(BX - p.x, p.y - BY, p.z - BZ); float bd = box(q - V(BL * .5f - .3f, .7f, 0), V(BL * .5f + .5f, 1.1f, 1.1f)); id = LEATHER; if (bd > .4f) return bd; const float th = .37f; float s = q.x, sc = clampf(s / BL, 0, 1), w = .22f + .66f * powf(sc, .75f), yt = .10f + tanf(th) * clampf(s, 0, BL + .2f);
  float gap = fmaxf(yt - .05f, .02f), f = clampf((q.y - .05f) / gap, 0, 1), pl = fabsf(sinf(f * 3.1416f * 5.f)), sagf = .05f * ns(V(s * 3, q.y * 4, 2)); float fold = (.03f + .20f * sat(gap / 1.3f)) * (pl - .75f) + sagf * .6f; float e = fmaxf(fabsf(q.z) - w * .94f - fold, s - BL + .10f - fold); float lea = fmaxf(fmaxf(e, .02f - q.y), fmaxf(q.y - yt, .15f - s)) * .55f; float d = lea;
  float bb = fmaxf(fmaxf(fabsf(q.y) - .055f, fabsf(q.z) - w - .05f), fmaxf(-s - .05f, s - BL - .12f)); v3 t = rotZ(V(s, q.y - .10f, q.z), -th); float tb = fmaxf(fmaxf(fabsf(t.y - .03f) - .055f, fabsf(t.z) - w - .05f), fmaxf(-t.x, t.x - BL * 1.05f)); float bo = fminf(bb, tb); if (bo < d) { d = bo; id = OAK; }
  float ir = 9; for (float x : {.35f, 1.5f, 2.7f, 3.85f}) { ir = fminf(ir, fmaxf(fmaxf(fabsf(q.y) - .068f, fabsf(q.z) - w - .065f), fabsf(s - x) - .035f)); ir = fminf(ir, fmaxf(fmaxf(fabsf(t.y - .03f) - .068f, fabsf(t.z) - w - .065f), fabsf(t.x - x * 1.03f) - .035f)); } ir = fminf(ir, cone(q, V(.2f, .06f, 0), V(-.95f, -.02f, 0), .20f, .10f)); { v3 k = t - V(BL * .98f, .16f, 0); ir = fminf(ir, len2(len2(k.x, k.y) - .09f, k.z) - .022f); } if (ir < d) { d = ir; id = IRON; } return d; }
// The hoist that brought the stacks' brick up, and then the Storm-Catcher's rod: oak sheer-legs lashed at the head, a back stay, and the
// treadwheel men walked in to raise the load. The iron rod is bound to the head and goes on up into the cloud.
static float spire(v3 p, float &iron_, float &rope_) { iron_ = rope_ = 9;      // (each material by itself: with one answer for all three the rope, left out in a box of SKIP_BOXES, took the beam beside it along)
  v3 A = V(1.35f, 0, 10.75f), B = V(4.15f, 0, 10.75f), HD = V(2.72f, 6.35f, 11.15f); float al, d = 9, dr_ = 9; auto on = [&](v3 a, float over) { v3 q = HD - a; return HD + q * over; };
  if (box(p - V(2.75f, 4.f, 11.6f), V(1.9f, 4.4f, 1.7f)) > .4f) return box(p - V(2.75f, 4.f, 11.6f), V(1.9f, 4.4f, 1.7f));
  d = fminf(d, timber(p, A, on(A, .09f), .27f, .27f, 0, 0, 1, al)); d = fminf(d, timber(p, B, on(B, .09f), .27f, .27f, 0, 0, 2, al)); d = fminf(d, timber(p, V(2.75f, 0, 13.0f), HD - V(0, .1f, -.1f), .20f, .20f, 0, 0, 3, al)); d = fminf(d, timber(p, V(1.62f, 1.15f, 10.78f), V(3.92f, 1.15f, 10.78f), .17f, .19f, 0, 0, 4, al)); d = fminf(d, timber(p, V(2.12f, 3.55f, 10.92f), V(3.35f, 3.55f, 10.92f), .15f, .17f, 0, 0, 5, al)); for (v3 f : {A, B}) d = fminf(d, box(p - f - V(0, .08f, 0), V(.34f, .10f, .30f), .02f));
  // the treadwheel on its own two trestles. WHEEL_A: how far it is turned (tools/art/room_wheel.py draws it in many places)
#ifndef WHEEL_A
#define WHEEL_A 0
#endif
  { v3 q0 = rotY(p - V(2.72f, 1.72f, 11.95f), .42f), q = rotZ(q0, WHEEL_A); float r = len2(q.x, q.y), an = atan2f(q.y, q.x), sd = fabsf(fabsf(q.z) - .40f); float rim = fmaxf(fabsf(r - 1.36f) - .075f, sd - .045f), tr = fabsf(fr(an * 22 / 6.28318f) - .5f) * 6.28318f / 22 * r; float tread = fmaxf(fmaxf(tr - .055f, fabsf(r - 1.29f) - .022f), fabsf(q.z) - .42f); float sp = 9; for (float o : {-.30f, q.z > 0 ? .22f : .30f}) { sp = fminf(sp, fabsf(q.x - o)); sp = fminf(sp, fabsf(q.y - o)); } sp = fmaxf(fmaxf(sp - .045f, sd - .032f), r - 1.32f); 
#ifndef NO_WHEEL
    d = fminf(d, fminf(rim, fminf(tread, sp)) * .9f);
#endif
    d = fminf(d, cylZ(q + V(0, 0, .26f), .11f, 1.11f, .01f)); for (float z : {-1.02f, -1.31f}) d = fminf(d, cylZ(q - V(0, 0, z), .235f, .020f, .008f));      // on its near end the drum the rope is wound on
    { float an4 = atan2f(q.y, q.x), c4 = fr(an4 / 1.5708f) * 1.5708f - .7854f, r4 = len2(q.x, q.y); d = fminf(d, fmaxf(len2(r4 * sinf(c4), q.z + 1.345f) - .030f, fmaxf(r4 - .40f, .05f - r4)) * .9f); }      // four handspikes in its flange: by them one sees it turn
    dr_ = fmaxf(len2(q.x, q.y) - .150f - .020f * fabsf(sinf(q.z * 78.f)), fabsf(q.z + 1.165f) - .13f) * .7f; q = q0; for (float z : {-.72f, .72f}) { d = fminf(d, timber(q, V(-.62f, -1.72f, z), V(.03f, .08f, z), .13f, .13f, 0, 0, z, al)); d = fminf(d, timber(q, V(.62f, -1.72f, z), V(-.03f, .08f, z), .13f, .13f, 0, 0, z + 1, al)); } }
  float ir = cone(p, HD + V(0, -.7f, -.2f), HD + V(.02f, 4.f, -.2f), .042f, .036f); for (float y : {-.42f, .02f}) ir = fminf(ir, fmaxf(fabsf(box(p - HD - V(0, y, -.02f), V(.24f, .05f, .24f), .04f)) - .012f, fabsf(p.y - HD.y - y) - .045f)); { v3 q = p - HD - V(0, -.62f, -.32f); ir = fminf(ir, fmaxf(len2(q.z, q.y) - .15f, fabsf(q.x) - .05f)); }
  iron_ = ir; float ro = fminf(dr_, rope(p, HD + V(-.14f, -.6f, -.32f), V(2.40f, 1.77f, 10.82f), .020f, 0, .235f * (WHEEL_A))); for (int i = 0; i < 5; i++) { v3 q = p - HD - V(0, -.30f + .055f * i, .0f); q = rotZ(q, .12f * (i & 1 ? 1 : -1)); ro = fminf(ro, fmaxf(fabsf(box(q, V(.23f, .2f, .20f), .08f)) - .024f, fabsf(q.y) - .024f)); } rope_ = ro; return d * .85f; }
// its rope and hook, by themselves: they swing (tools/art/room_hang.py)
static float hook(v3 p, int &id) { const float X = 2.86f; if (fabsf(p.x - X) > .5f || p.y < 1.7f) { id = ROPEM; return fmaxf(fabsf(p.x - X) - .3f, 1.9f - p.y); } id = ROPEM; float d = rope(p, V(X, 5.75f, 10.83f), V(X, 2.62f, 10.80f), .020f, 0); v3 k = p - V(X, 2.20f, 10.80f);
  float hk = loadHook(k); if (hk < d) { d = hk; id = IRON; } return d * .8f; }
static float leadY(v3 p, float &roll) { float f = fr(p.x / .78f + .3f) - .5f, r = fabsf(f) * .78f; roll = r; float dr = fr(p.z / 2.3f + .37f * floorf(p.x / .78f + .3f)); float o = .030f * sqrtf(sat(1 - sq(r / .035f))) + .014f * ss(.5f, .0f, dr) + .013f * ns(V(p.x * 1.1f, 1, p.z * .9f)) + .006f * ns(V(p.x * 4, 2, p.z * 4)); return o - .004f + .10f * ss(PZ - 1.1f, PZ - .4f, p.z); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al;   // left: the head of the hatch we came up by, its slates and gutter. Right: a spare leg of the spire, its cable and clamps
    { v3 q = p - V(-2.82f, 1.80f, 3.55f); float sl = -.62f; float u = q.z, v = -q.x * cosf(sl) * 1 - q.y * sinf(sl) * -1; (void)v; v3 r = rotZ(q, .62f); float a = r.y; float lim = fmaxf(r.x, fabsf(r.z) - .62f); if (fmaxf(a, lim) > .3f) put(h, fmaxf(a, lim) - .1f, M + SLATE); else { Rel s = slates(u + 5, -r.x, .24f, .22f, .9f, 4); put(h, fmaxf(fmaxf(a - s.out, -a - .05f), lim - .01f * ns(V(u * 9, 1, 1))) * .8f, M + SLATE); } put(h, timber(p, V(-2.92f, 1.70f, 2.96f), V(-2.92f, 1.70f, 4.2f), .10f, .12f, 0, 0, 3, al) * .9f, M + OAK); put(h, timber(p, V(-3.05f, -.1f, 3.05f), V(-3.05f, 1.72f, 3.05f), .16f, .16f, 0, 0, 4, al) * .9f, M + OAK); for (float y : {.3f, .62f, .94f, 1.26f, 1.58f}) put(h, box(rotX(p - V(-3.8f, y - .15f, 3.12f), -.16f), V(.75f, .17f, .014f), .004f), M + BATTEN); }
    { put(h, timber(p, V(3.10f, -.1f, 3.55f), V(2.90f, 3.6f, 3.55f), .25f, .25f, 0, 0, 6, al) * .9f, M + OAK); put(h, timber(p, V(3.02f, .9f, 3.6f), V(4.4f, 2.3f, 3.6f), .13f, .15f, 0, 0, 7, al) * .9f, M + OAK); for (float y : {.75f, 1.75f, 2.72f}) { float x = 3.10f - .2f * (y + .1f) / 3.7f; put(h, box(p - V(x, y, 3.55f), V(.14f, .045f, .14f), .01f), M + IRON); put(h, cylZ(p - V(x - .06f, y, 3.40f), .018f, .03f, .004f), M + IRON); } put(h, rope(p, V(2.90f, -.1f, 3.36f), V(2.72f, 3.7f, 3.36f), .026f, 0), M + COPPER); { v3 q = p - V(2.835f, 1.36f, 3.38f); put(h, fmaxf(len2(q.x, q.z) - .055f - .022f * fabsf(sinf(q.y * 34)), fabsf(q.y) - .17f) * .7f, M + CLAY); } }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.z > PZ - 1) {   // everything beyond the parapet
      put(h, 44 - p.z, SKYI); float b = 9, g = 9; float x = p.x, y = p.y; int k0 = (int)floorf((p.z - 17) / 4.2f); for (int j = k0; j < k0 + 2; j++) { if (j < 0 || j > 4) continue; float zz = 17 + j * 4.2f + 2.1f, cw = 2.9f, c = x / cw + .37f * j; int i = (int)floorf(c); float fx = (fr(c) - .5f) * cw, w = cw * (.36f + .12f * h1(i, j)), top = -3.4f + .72f * j + 1.5f * h1(i, j, 2), z = p.z - zz; float hs = fmaxf(fmaxf(fabsf(fx) - w, fabsf(z) - 1.3f), (y - top - (h1(i, j, 3) > .5f ? w - fabsf(fx) : 1.3f - fabsf(z)) * 1.15f) * .62f); b = fminf(b, hs); if (h1(i, j, 4) > .35f) b = fminf(b, fmaxf(fmaxf(fabsf(fx - w * .5f) - .24f, fabsf(z) - .3f), y - top - 1.9f - 1.9f * h1(i, j, 5))); } put(h, fminf(b, 1.0f + 0 * x) * .9f, CITY);
      { float z = p.z - 39; float w = fmaxf(fabsf(z) - .8f, y - 2.1f - .55f * (fr(x / 1.5f) > .5f)); w = fmaxf(w, x - 23) * .8f; for (float c : {11.6f, 16.6f}) { float r = len2(x - c, z + .6f); w = fminf(w, fmaxf(r - 1.35f, y - 5.0f)); w = fminf(w, fmaxf(r - 1.6f + (y - 5.0f) * .62f, 5.0f - y) * .7f); } float ga = archRound(x - 14.1f, y + 1.6f, 1.05f, 2.7f); g = fmaxf(ga, fabsf(z + .75f) - .2f); w = fmaxf(w, -fmaxf(ga, -9.f)); put(h, w, TOWER); put(h, g, GATE); } }
    if (p.z > PZ + 2.2f) { put(h, p.z - PZ - 1.f, STONE); return h; }   // nothing of ours out there
    if (p.y > .45f) { put(h, p.y - .3f, LEAD); } else if (p.z < PZ + .6f) { float rl, o = leadY(p, rl); put(h, (p.y - o) * .85f, LEAD); put(h, p.y - .012f + (PX < .06f ? .0010f * ns(V(p.x * 3, 0, p.z * 5)) : 0), WATER); }
    // the parapet: low walls with gaps, a coping on each
    if (p.z > PZ - 1.4f && p.z < PZ + 2) { float c = fr(p.x / 2.5f + .12f) - .5f, x = fabsf(c) * 2.5f, a = fabsf(p.z - PZ) - .24f; Block b = ashlar(p.x, p.y, .30f, .62f, .85f, 8); Block be = ashlar(p.z + 40, p.y, .30f, .62f, .85f, 8); float w = fminf(smax(a - b.out, p.y - .56f, .03f), smax(corner(a, b.out, x - .82f, be.out), p.y - 1.02f, .03f)); float cz = fabsf(p.z - PZ) - .33f, cop = fminf(smax(cz, fabsf(p.y - .61f) - .06f, .03f), smax(smax(cz, x - .90f, .03f), fabsf(p.y - 1.07f) - .06f, .03f)); put(h, fminf(w, cop - .01f * ns(p * 5.f)) * .82f, STONE); }
    // the stacks
    for (auto &s : ST) { float r = len2(p.x - s.x, p.z - s.z), R = s.r * (1.12f - .035f * p.y) + .07f * ss(s.h - .42f, s.h - .30f, p.y) + .05f * expf(-sq((p.y - s.h + .62f) / .05f)), a = r - R; if (a > .5f || p.y > s.h + .5f) { put(h, fmaxf(a, p.y - s.h) - .2f, BRICK); continue; } Rel b = brick(atan2f(p.x - s.x, p.z - s.z) * s.r, p.y, .8f, (int)(s.x * 9)); float d = smax(a - b.out, p.y - s.h - .04f * ns(V(p.x * 7, 1, p.z * 7)), .02f); float cav = fmaxf(r - R + .15f, s.h - .9f - p.y); d = fmaxf(d, -cav); put(h, d * .85f, cav < .02f && a < -.1f ? GLOWM : BRICK); for (float y : {1.5f, 3.1f, s.h - 1.0f}) put(h, fmaxf(fabsf(a - .014f) - .016f, fabsf(p.y - y) - .035f), IRON); }
    // lean-to: posts, plates, rafters, battens, slates with a few gone
    { float bd = box(p - V((LX0 + LX1) * .5f, 2.2f, (LZ0 + LZ1) * .5f), V(3.3f, 2.4f, 1.7f)); if (bd > .5f) put(h, bd - .1f, OAK); else { float al, d = 9; for (float x : {LX0 + .25f, LX1 - .25f}) { d = fminf(d, timber(p, V(x, 0, LZ0 + .22f), V(x, LY0 - .02f, LZ0 + .22f), .20f, .20f, 0, 0, x, al)); d = fminf(d, timber(p, V(x, 0, LZ1 - .1f), V(x, LY1 - .1f, LZ1 - .1f), .20f, .20f, 0, 0, x + 1, al)); float s = x < -1 ? 1 : -1; d = fminf(d, timber(p, V(x, 1.95f, LZ0 + .22f), V(x + s * .72f, LY0 - .10f, LZ0 + .22f), .13f, .13f, 0, 0, x + 2, al)); }
        d = fminf(d, timber(p, V(LX0, LY0 - .08f, LZ0 + .22f), V(LX1, LY0 - .06f, LZ0 + .22f), .18f, .20f, 0, 0, 3, al)); d = fminf(d, timber(p, V(LX0, LY1 - .16f, LZ1 - .1f), V(LX1, LY1 - .14f, LZ1 - .1f), .18f, .20f, 0, 0, 4, al));
        v3 n = nrm(V(0, LZ1 - LZ0, -(LY1 - LY0))); float a = dot(p - V(0, LY0, LZ0), n), v = dot(p - V(0, LY0, LZ0), V(0, -n.z, n.y)), L = len2(LZ1 - LZ0, LY1 - LY0); float lim = fmaxf(fabsf(p.x - (LX0 + LX1) * .5f) - (LX1 - LX0) * .5f - .16f, fmaxf(-v - .10f, v - L - .06f)); float rf = fr((p.x - LX0) / .58f + .5f) - .5f; d = fminf(d, fmaxf(fmaxf(fabsf(rf * .58f) - .045f, fabsf(a + .06f) - .06f), lim + .1f)); put(h, d * .9f, OAK); float bt = fr(v / .23f) - .5f; put(h, fmaxf(fmaxf(fabsf(bt * .23f) - .022f, fabsf(a - .012f) - .012f), lim + .04f), BATTEN);
        if (fmaxf(a - .1f, lim) < .4f) { Rel s = slates(p.x, v + .1f, .23f, .24f, 1.f, 9); float gone = ns(V(floorf(p.x / .26f) * 1.9f, floorf(v / .23f) * 2.7f, 3)); float d2 = fmaxf(fmaxf(a - .030f - s.out, .026f - a), lim); if (gone > .62f) d2 = fmaxf(d2, .03f); put(h, d2 * .8f, SLATE); } put(h, box(p - V((LX0 + LX1) * .5f, LY1 + .05f, LZ1 + .02f), V((LX1 - LX0) * .5f + .18f, .035f, .16f), .02f) - .012f * ns(p * 3.f), LEAD); } }
    // the bellows in their cradle, the blast box they breathe into
    { int id; float d = bellows(p, id); put(h, d * .9f, id); float al, c = 9; for (float x : {-3.2f, -1.7f, -.4f}) { c = fminf(c, timber(p, V(x, .72f, BZ - .85f), V(x, .74f, BZ + .85f), .20f, .22f, 0, 0, x, al)); for (float z : {-.7f, .7f}) c = fminf(c, timber(p, V(x, 0, BZ + z), V(x, .66f, BZ + z), .18f, .18f, 0, 0, x + z, al)); } c = fminf(c, timber(p, V(-3.7f, .10f, BZ - .7f), V(.4f, .10f, BZ - .7f), .20f, .20f, 0, 0, 6, al)); put(h, c * .9f, OAK); float bb = box(p - V(1.62f, .52f, BZ), V(.36f, .52f, .42f)); if (bb < .3f) { Rel b = brick(fabsf(p.z - BZ) > .40f ? p.x : p.z, p.y, .8f, 6); put(h, (bb - b.out) * .85f, BRICK); } else put(h, bb - .05f, BRICK); }
    // rocking beam on its post
    { float al; put(h, timber(p, V(-5.35f, 0, 8.9f), V(-5.35f, 3.35f, 8.9f), .26f, .26f, 0, 0, 8, al) * .9f, OAK); put(h, timber(p, V(-7.4f, 2.95f, 8.9f), V(-3.62f, 3.72f, 9.05f), .19f, .24f, 0, 0, 9, al) * .9f, OAK); put(h, timber(p, V(-6.1f, 0, 8.9f), V(-5.42f, 2.2f, 8.9f), .16f, .16f, 0, 0, 10, al) * .9f, OAK); put(h, cylZ(p - V(-5.35f, 3.37f, 8.9f), .055f, .24f, .01f), IRON); put(h, chain(p, V(-3.75f, 3.68f, 9.05f), V(-3.52f, 2.66f, 9.1f), .06f, .013f, 0), IRON); put(h, chain(p, V(-7.25f, 2.9f, 8.9f), V(-7.2f, .55f, 8.7f), .06f, .013f, 0), IRON); put(h, cylX(p - V(-7.2f, .55f, 8.7f), .03f, .22f, .01f), OAK); for (float x : {-7.2f, -3.8f}) { float t = (x + 7.4f) / 3.78f; put(h, box(p - V(x, 2.95f + .77f * t, 8.9f + .15f * t), V(.035f, .14f, .11f), .008f), IRON); } }
    { int id; float a, b, d = spire(p, a, b); put(h, d, OAK); put(h, a * .85f, IRON); put(h, b * .85f, ROPEM); d = hook(p, id); put(h, d, id); }
    // cables: from the spire out over the roof, on clay
    { static const v3 C[][2] = {{{3.05f, 6.15f, 10.9f}, {8.6f, 7.4f, 9.2f}}, {{3.12f, 5.55f, 10.85f}, {8.8f, 6.7f, 8.7f}}, {{2.40f, 6.0f, 10.9f}, {-8.f, 8.2f, 9.6f}}}; for (int i = 0; i < 3; i++) { put(h, rope(p, C[i][0], C[i][1], .028f, i == 2 ? .8f : .75f), COPPER); v3 q = p - C[i][0]; float r = len2(q.y, q.z); put(h, fmaxf(r - .06f - .028f * fabsf(sinf(q.x * 26)), fabsf(q.x) - .20f) * .7f, CLAY); } }
  }
  if (VIS & 2) { const int M = 1000;
    { v3 q = p - V(1.15f, .0f, 7.7f); float bd = len(q - V(0, .25f, 0)) - .55f; if (bd > .2f) put(h, bd, M + OAK); else { float r = len2(q.x, q.z), R = .25f + .05f * q.y / .4f, d = fmaxf(fabsf(r - R) - .018f, fabsf(q.y - .21f) - .21f); d = fminf(d, fmaxf(r - R, fabsf(q.y - .05f) - .03f)); put(h, d, M + OAK); for (float y : {.09f, .33f}) put(h, fmaxf(fabsf(r - R - .022f) - .006f, fabsf(q.y - y) - .02f), M + IRON); put(h, fmaxf(r - R, fabsf(q.y - .34f) - .01f), M + LEAD); put(h, cone(q, V(-.05f, .30f, 0), V(.26f, .75f, .10f), .016f, .014f), M + OAK); } }   // tallow for the leather, and its brush
    { v3 q = p - V(4.6f, 0, 8.6f); float bd = len(q) - .9f; if (bd > .3f) put(h, bd, M + SLATE); else for (int i = 0; i < 9; i++) { v3 k = rotY(q - V(.03f * (h1(i, 1) - .5f), .018f + i * .026f, .03f * (h1(i, 2) - .5f)), .4f + .25f * (h1(i, 3) - .5f)); put(h, box(k, V(.17f, .010f, .24f), .003f), M + SLATE); } if (bd < .3f) { v3 k = rotX(rotY(q - V(-.44f, .18f, .02f), .3f), 1.2f); put(h, box(k, V(.16f, .010f, .22f), .003f), M + SLATE); } }   // slates to mend it with
    { float al; put(h, timber(p, V(3.5f, .06f, 7.5f), V(5.6f, .07f, 7.9f), .24f, .07f, .8f, 0, 4, al) * .9f, M + OAK); }
  }
  return h; }
static v3 volume(v3 p, float &k) { k = 0; v3 c = V(.17f, .18f, .20f); for (auto &s : ST) { float t = p.y - s.h; if (t < -.1f) continue; float cx = s.x - .28f * t - .10f * t * t + .15f * sinf(t * 1.7f + s.x), cz = s.z + .10f * t, r = len2(p.x - cx, p.z - cz) / (s.r * .75f + .26f * t); if (r > 1.6f) continue; float n = fbm(V(p.x * 1.5f, p.y * 1.1f, p.z * 1.5f), 3), d = ss(1.15f + .7f * n, .35f + .7f * n, r); if (d > 0) { k += 2.4f * d / (1 + .35f * t); c = mix3(c, V(.62f, .30f, .12f), .7f * ss(.7f, 0, t)); float lit = sat(.5f + .5f * (p.x - cx) / (s.r + .26f * t)); c = c + V(.10f, .11f, .13f) * lit; } }
  if (p.z > 15) { k += .012f; if (k < .02f) c = V(.36f, .41f, .47f); } return c; }
static const Lamp LAMPS[] = {
  {{3.5f, 8.f, 3.2f}, {.70f, .78f, .88f}, 1.5f, 24, 0},                         // the whole wet sky over us
  {{-2.25f, 6.5f, 11.5f}, {1.f, .55f, .22f}, 1.4f, 2.4f, 0}, {{-3.55f, 6.0f, 11.35f}, {1.f, .55f, .22f}, 1.2f, 2.2f, 0},
  {{-5.f, 6.f, 6.f}, {.52f, .60f, .72f}, 1.0f, 14, 0},
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case LEAD: { float n = fbm(p * 2.2f, 4); s.al = mix3(hex(0x4c545c), hex(0x79828a), .5f + .6f * n); s.al = mix3(s.al, hex(0x9aa3a6), .3f * ss(.2f, .6f, ns(p * 4.f))); s.wet = 1; s.gl = 34; float rl; if (p.y < .3f) { leadY(p, rl); s.ln = .45f * ss(.012f, .005f, fabsf(rl - .040f)); float dr = fr(p.z / 2.3f + .37f * floorf(p.x / .78f + .3f)); s.ln = fmaxf(s.ln, .5f * ss(.012f, .004f, fminf(dr, 1 - dr) * 2.3f)); } break; }
    case WATER: s.al = hex(0x0c1218); s.wet = 1; s.gl = 160; break;
    case OAK: { bool up = fabsf(s.n.y) < .3f && fabsf(p.x + 2) > .3f; if (id0 < 1000 && p.y > 2.5f && p.x < 1.4f && p.x > -5) up = false; woodSurf(s, up ? p.y : p.x, up ? p.x + p.z : p.y + p.z, hex(0x443427), hex(0x73563c), p.y > .85f && p.y < 3.f && p.x < BX && p.x > -3.8f && p.z < 10.2f ? .22f : 0); s.wet = .8f; s.gl = 24; break; }
    case BATTEN: woodSurf(s, p.x, p.y, hex(0x3c2f24), hex(0x5e4936), 0); s.wet = .7f; break;
    case LEATHER: { float n = fbm(p * 4.f, 3); s.al = mix3(hex(0x33221a), hex(0x5e3e2c), .5f + .6f * n); s.wet = 1; s.gl = 30; float f = fr(p.x * 6 + 1.2f * ns(p * 3.f)); s.ln = .3f * ss(.10f, .03f, fminf(f, 1 - f)) * ss(-.2f, .3f, ns(p * 5.f)); if (ns(V(p.x * 1.1f, p.y * 1.4f, 7)) > .55f) s.al = mix3(s.al, hex(0x86654a), .6f); break; }
    case IRON: blackIron(s, .6f); break;
    case SLATE: { Rel r; if (id0 >= 2000) { v3 q = rotZ(p - V(-2.82f, 1.80f, 3.55f), .62f); r = slates(q.z + 5, -q.x, .24f, .22f, .9f, 4); } else if (id0 >= 1000) r = {0, 9, .5f, .5f}; else { v3 n = nrm(V(0, LZ1 - LZ0, -(LY1 - LY0))); float v = dot(p - V(0, LY0, LZ0), V(0, -n.z, n.y)); r = slates(p.x, v + .1f, .23f, .24f, 1.f, 9); } s.al = mix3(hex(0x37404a), hex(0x66707a), r.h); if (r.h2 > .8f) s.al = mix3(s.al, hex(0x5c5662), .6f); s.al = s.al * (1 + .15f * fbm(p * 6.f, 3)); s.al = mix3(s.al, hex(0x5a6a3e), .55f * ss(.35f, .65f, ns(p * 1.6f)) * ss(.05f, .0f, r.edge)); s.ln = .75f * ss(.010f, .003f, r.edge); s.wet = 1; s.gl = 36; break; }
    case STONE: stoneSurf(s, ashlar(p.x, p.y, .30f, .62f, .85f, 8), p, hex(0x4c525a), hex(0x70767a), hex(0x6a6254), .5f, 0, -9); if (s.n.y > .6f) { s.ln = 0; s.al = mix3(s.al, hex(0x4c5a38), .6f * ss(.0f, .5f, ns(p * 2.f))); } s.wet = .9f; break;
    case BRICK: { const Stk *b = &ST[0]; for (auto &k : ST) if (len2(p.x - k.x, p.z - k.z) < len2(p.x - b->x, p.z - b->z)) b = &k; Rel r = brick(atan2f(p.x - b->x, p.z - b->z) * b->r, p.y, .8f, (int)(b->x * 9)); if (p.z < 10) r = brick(fabsf(s.n.x) > .5f ? p.z : p.x, p.y, .8f, 6); brickSurf(s, r, hex(0x5a3a30), hex(0x89583f), sat(.25f + .75f * ss(b->h - 1.6f, b->h - .1f, p.y))); s.wet = .7f; break; }
    case GLOWM: s.al = mix3(hex(0xe8681c), hex(0xffc866), .5f + .5f * ns(p * 4.f)); s.em = V(.03f, .03f, .03f); break;
    case ROPEM: ropeSurf(s); s.wet = .5f; break;
    case COPPER: s.al = mix3(hex(0xa8622f), hex(0x55917c), .7f * ss(.0f, .5f, ns(p * 3.f))); s.wet = 1; { float a = fr((p.x + p.y) * 16); s.ln = .4f * ss(.2f, .1f, fminf(a, 1 - a)) * (s.px < .012f); } break;
    case CLAY: s.al = hex(0x8c5a3a) * (1 + .15f * ns(p * 9.f)); s.wet = 1; s.gl = 40; break;
    case SKYI: { float x = p.x, y = p.y, n = fbm(V(x * .085f + 4, y * .16f, 1), 5), m = fbm(V(x * .03f + 2, y * .09f, 6), 3), gl = expf(-sq((x - 15.5f + 3 * n) / 9.5f) - sq((y - 11.0f + 4 * m) / 5.2f)); float k = sat(.34f + .60f * n + .5f * m) * .55f + 1.05f * gl * (1 + .5f * n) + .30f * ss(9.f, 2.f, y); s.al = mix3(hex(0x2c343e), hex(0x8b99a8), sat(k * 1.2f)); s.al = mix3(s.al, hex(0xe8f1f6), ss(.62f, 1.15f, k)); float bk = ss(12.f, 19.f, y + 5 * m); s.al = s.al * (1 - .45f * bk); s.em = V(.02f, .02f, .02f); s.sky = 1; break; }
    case CITY: { float t = sat((p.z - 17) / 22); s.al = mix3(hex(0x252d36), hex(0x49555f), t) * (1 + .15f * ns(p * 1.4f)); if (s.n.y > .4f) s.al = s.al * 1.35f + V(.03f, .035f, .04f); s.em = V(.01f, .01f, .01f); s.sky = .85f; break; }
    case TOWER: s.al = hex(0x434e59) * (1 + .12f * ns(p * .8f)) * (.9f + .25f * sat(s.n.x)); s.em = V(.01f, .01f, .01f); s.sky = 1; break;
    case GATE: { float a = fr(p.x * 1.4f), b = fr(p.y * 1.1f); s.al = hex(0x94703c) * (1 + .15f * ns(p * 2.f)) * (fminf(a, 1 - a) < .08f || fminf(b, 1 - b) < .08f ? .6f : 1.f); s.em = V(.01f, .01f, .01f); s.sky = 1; break; }
  }
  s.id = id0; }
#include "main.h"
