// World XIV, the Blighted Garden: THE HEDGE MAZE. Rebuilt in real space, 2026-12-23, from its description.
// The fey lady's yew maze beside the formal walk, its walls a little under eye height, so the whole plan of it lies open to us: lit tops, dark
// alleys, gaps where a stretch has died, a cone, a ball and a peacock that nobody has clipped for a hundred years. The head gardener's shed
// stands in a clearing in it with its door open. A tall yew wall closes the back, with a gate cut in it, and in the gate the low sun. A barrow
// lies tipped with its load of loam. Overhead a dead bough comes in with roses hanging from it on their canes.
#include "garden_things.h"
enum { LAWN = 1, YEW, WALLW, ROOF, WOODM, ROSE, LEAF, CAPM, STALK, BRACK, EYEB, EYEL, TREEM, SKYM, STONE, LOAM, IRON, VOIDM, PUFF, DARKD };
#define SKY_ID 14
#define NEARZ 2.6f
#define MIDRECT 260, 210, 1230, 430
#define FARZ 90.f
#define STEP .58f
#define SUN_DIR V(.02f, .22f, 1)
#define SUN_TOP 5.f
#define SUN_SOFT 14.f
#define GBOX -16.f, 16.f, -.3f, 5.6f, 2.8f, 36.f
#define GCELL .09f
static const v3 HUE[4] = {{.80f, .50f, .56f}, {.62f, .54f, .74f}, {.86f, .66f, .62f}, {.84f, .80f, .60f}};
// the maze's walls: from, to (x, z). All .85 thick; h height
struct Wl { float x0, z0, x1, z1, h; }; static const Wl WL_[] = {
  {-13.f, 11.2f, -4.4f, 11.2f, 1.08f}, {-2.3f, 11.2f, -.95f, 11.2f, 1.05f}, {1.75f, 11.2f, 4.2f, 11.2f, 1.1f}, {5.5f, 11.2f, 13.5f, 11.2f, 1.02f},
  {-.95f, 11.2f, -.95f, 16.4f, 1.08f}, {1.75f, 11.2f, 1.75f, 14.0f, 1.06f}, {1.75f, 14.0f, 6.4f, 14.0f, 1.12f}, {8.2f, 14.0f, 13.5f, 14.0f, 1.08f}, {-13.5f, 21.0f, -7.8f, 21.0f, 1.1f}, {-5.9f, 21.0f, 3.2f, 21.0f, 1.1f}, {-.95f, 16.4f, 4.3f, 16.4f, 1.1f}, {6.2f, 16.8f, 12.f, 16.8f, 1.12f}, {4.3f, 16.4f, 4.3f, 19.0f, 1.08f}, {4.3f, 19.0f, 10.f, 19.0f, 1.1f}, {-10.4f, 24.2f, -1.4f, 24.2f, 1.12f}, {2.2f, 24.2f, 12.f, 24.2f, 1.1f}, {-3.0f, 14.4f, -3.0f, 21.0f, 1.08f}, {-13.f, 27.6f, 13.f, 27.6f, 1.15f} };
static const int NW = sizeof(WL_) / sizeof(Wl); static const float HZF = 33.5f, HTOP = 3.75f, AX = .9f;
static Tree T0, T1, T2, TB; struct Rs { v3 c; float R; int s; }; static std::vector<Rs> RO; struct Ey { v3 c; float r, o, gx, gy; };
static const Ey EY[] = {{{-9.3f, .72f, 10.75f}, .15f, .7f, .2f, -.05f}, {{-8.75f, .45f, 10.74f}, .09f, .5f, .1f, .1f}, {{8.6f, .66f, 10.74f}, .17f, .75f, -.2f, -.1f}, {{3.1f, .60f, 10.73f}, .10f, .6f, -.1f, .0f}, {{5.35f, .80f, 13.54f}, .12f, .6f, -.1f, .05f}};
static void setup() { T0 = tree(V(-7.8f, 0, 25.6f), 5.4f, .20f, .12f, 5); T1 = tree(V(8.8f, 0, 22.4f), 6.2f, .24f, -.10f, 12); T2 = tree(V(2.6f, 0, 37.f), 8.f, .26f, .08f, 19); Tree t; t = tree(V(0, 0, 0), 4.4f, .12f, .05f, 41); TB = t;
  static const float R[][4] = {{1.55f, 2.10f, .10f, 1}, {1.98f, 1.90f, .115f, 2}, {2.52f, 1.86f, .10f, 3}, {2.28f, 2.16f, .09f, 0}, {2.95f, 2.22f, .11f, 5}, {1.12f, 2.42f, .085f, 6}}; for (auto &r : R) RO.push_back({V(r[0], r[1], 3.8f), r[2], (int)r[3]}); }
static float wallF(v3 p, const Wl &w) { float hx = fabsf(w.x1 - w.x0) * .5f + .42f, hz = fabsf(w.z1 - w.z0) * .5f + .42f, cx = (w.x0 + w.x1) * .5f, cz = (w.z0 + w.z1) * .5f; float dx = fabsf(p.x - cx) - hx, dz = fabsf(p.z - cz) - hz; float d = smax(fmaxf(dx, dz), p.y - w.h - .17f * ns(V(p.x * .7f, w.h * 9, p.z * .7f)) - .07f * ns(V(p.x * 2.3f, w.h * 9, p.z * 2.3f)), .10f); return d; }
static float maze(v3 p) { float d = 9; for (int i = 0; i < NW; i++) { float k = wallF(p, WL_[i]); if (k < d) d = k; } if (d < .5f) { float gone = ns(V(p.x * .42f, 6, p.z * .42f)); d = smax(d, (gone - .52f) * 1.2f + .15f * ns(p * 3.f), .12f); d -= yew(p) * 1.1f; } return d; }
static float back(v3 p) { float d = fmaxf(HZF - p.z, p.z - HZF - 2.f); d = smax(d, p.y - HTOP - .3f * ns(V(p.x * .4f, 1, 1)) - .35f * expf(-sq(remainderf(p.x, 5.2f) / .35f)), .2f); float g = archRound(p.x - AX, p.y, 1.25f, 1.65f); return smax(d, -g, .12f) - yew(p) * 1.6f; }
static v3 shed(v3 p) { return rotY(p - V(-6.6f, 0, 14.9f), -.24f); }
static float peacock(v3 p) { float d = ell(p - V(0, 1.55f, 0), V(.42f, .30f, .26f)); d = smin(d, cone(p, V(-.30f, 1.68f, 0), V(-.44f, 2.12f, 0), .12f, .085f), .10f); d = smin(d, len(p - V(-.48f, 2.18f, 0)) - .12f, .05f); d = smin(d, cone(p, V(-.56f, 2.18f, 0), V(-.70f, 2.13f, 0), .05f, .015f), .03f); d = smin(d, ell(rotZ(p - V(.78f, 1.62f, 0), -.25f), V(.72f, .20f, .30f)), .12f); d = smin(d, cone(p, V(0, .7f, 0), V(0, 1.4f, 0), .12f, .15f), .1f); d = smin(d, box(p - V(0, .42f, 0), V(.44f, .42f, .44f), .08f), .06f); return d; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, the end of a tall hedge with an eye in it. Overhead at the right, the dead bough and its roses. Right, a milestone of the garden, a spade stuck beside it
    { v3 q = p - V(-4.15f, 0, 3.8f); float d = smax(smax(q.x - .72f - .10f * ns(V(1, p.y * .8f, 2)), fabsf(q.z) - .6f, .12f), p.y - 4.f, .1f) - yew(p) * 1.4f; d = eyeHollow(d, p, V(-3.80f, 1.52f, 3.20f), .085f, .7f, 0); put(h, d * .65f, M + YEW); put(h, bracket(p - V(-3.62f, .55f, 3.24f), .15f, 3, 4), M + BRACK); put(h, eyeSet(p, V(-3.80f, 1.52f, 3.28f), .085f), M + EYEB); }
    { static const v3 B[] = {{5.0f, 3.05f, 4.0f}, {3.9f, 2.92f, 3.9f}, {3.1f, 2.98f, 3.85f}, {2.2f, 2.72f, 3.85f}, {1.4f, 2.76f, 3.9f}, {.7f, 2.55f, 3.9f}}; float d = root(p, B, 6, .15f, .035f); static const v3 C[] = {{3.1f, 2.98f, 3.85f}, {2.75f, 2.68f, 3.8f}, {2.55f, 2.38f, 3.8f}, {2.60f, 2.18f, 3.78f}}; d = smin(d, root(p, C, 4, .060f, .018f), .04f); static const v3 D[] = {{2.2f, 2.72f, 3.85f}, {1.9f, 2.98f, 3.9f}, {1.5f, 3.10f, 3.9f}, {1.2f, 3.35f, 3.9f}}; d = smin(d, root(p, D, 4, .050f, .018f), .04f); put(h, (d - (d < .1f ? .010f * ns(V(p.x * 6, p.y * 14, p.z * 14)) : 0)) * .85f, M + TREEM); for (auto &r : RO) { put(h, rose(p - r.c, r.R, r.s), M + ROSE); int bp; float bt = 9; v3 tp = B[0]; for (int k = 0; k + 1 < 6; k++) { float u = sat((r.c.x + .06f - B[k].x) / (B[k + 1].x - B[k].x)); v3 c = B[k] + (B[k + 1] - B[k]) * u; float e = fabsf(c.x - r.c.x - .06f); if (e < bt) { bt = e; tp = c; } } float bd = briar(p, tp, r.c + V(.0f, .03f, .5f * r.R), .10f + .05f * sinf(r.s * 2.f), r.s, bp); put(h, bd * .9f, M + (bp ? LEAF : WOODM)); } }
    { v3 q = p - V(3.75f, 0, 3.7f); float d = box(q - V(0, .35f, 0), V(.42f, .55f, .26f), .06f); d = smin(d, fmaxf(len2(q.x, q.y - .86f) - .42f, fabsf(q.z) - .26f), .05f); put(h, (d + .03f * ns(q * 3.f) + .01f * ns(q * 10.f)) * .85f, M + STONE); put(h, cone(p, V(3.12f, -.1f, 3.6f), V(3.20f, 1.38f, 3.62f), .022f, .019f), M + WOODM); put(h, cone(p, V(3.09f, 1.38f, 3.62f), V(3.31f, 1.385f, 3.62f), .018f, .018f), M + WOODM); put(h, puffs(p - V(3.42f, -.02f, 3.35f), .12f, 4, 3), M + PUFF); }
    if (VIS == 4) return h; }
  if (VIS & 1) { int pt;
    if (p.y > .8f) put(h, p.y - .5f, LAWN); else { float y = .05f * ns(V(p.x * .5f, 1, p.z * .5f)) + (PX < .04f ? .022f * fabsf(ns(V(p.x * 12, 3, p.z * 8))) : 0) + (PX < .02f ? .008f * ns(V(p.x * 30, 3, p.z * 30)) : 0); put(h, (p.y - y) * .72f, LAWN); }
    if (p.y > 1.9f) put(h, p.y - 1.5f, YEW); else { float d = maze(p); for (auto &e : EY) d = eyeHollow(d, p, e.c, e.r, e.o, 0); put(h, d * .66f, YEW); }
    if (p.z > HZF - 3) put(h, back(p) * .66f, YEW); else put(h, HZF - p.z - 1.f, YEW);
    // topiary
    { v3 q = p - V(4.95f, 0, 12.6f); if (len2(q.x, q.z) > 2.2f) put(h, len2(q.x, q.z) - 1.7f, YEW); else put(h, (peacock(q) - yew(p) * .8f) * .66f, YEW); q = p - V(-1.0f, 0, 22.6f); if (len2(q.x, q.z) > 1.6f) put(h, len2(q.x, q.z) - 1.2f, YEW); else put(h, (fmaxf(fmaxf((len2(q.x, q.z) - .75f * sat(1 - (q.y - .3f) / 2.6f)) * .92f, -q.y), q.y - 2.75f) - yew(p)) * .66f, YEW); q = p - V(11.0f, 0, 15.3f); if (len2(q.x, q.z) > 1.6f) put(h, len2(q.x, q.z) - 1.2f, YEW); else put(h, (fminf(len(q - V(0, 1.75f, 0)) - .56f, fminf(cone(q, V(0, 0, 0), V(0, 1.4f, 0), .09f, .08f), len(q - V(.05f, 2.45f, 0)) - .28f)) - yew(p)) * .66f, YEW); q = p - V(7.4f, 0, 25.8f); if (len2(q.x, q.z) > 1.6f) put(h, len2(q.x, q.z) - 1.2f, YEW); else put(h, (len(q - V(0, 1.5f, 0)) - .75f - yew(p)) * .66f, YEW); }
    put(h, treeD(p, T0), TREEM); put(h, treeD(p, T1), TREEM); put(h, treeD(p, T2), TREEM);
    // the shed
    { v3 q = shed(p); float b = box(q - V(0, 1.4f, 0), V(1.7f, 1.9f, 1.5f)); if (b > .6f) put(h, b, WALLW); else { float hw = 1.25f, hd = 1.05f, y = q.y; float w = fmaxf(fmaxf(fabsf(q.x) - hw, fabsf(q.z) - hd), fmaxf(-y, y - 1.72f - 1.0f * sat(1 - fabsf(q.x) / hw))); float bd = fr((fabsf(q.x) > hw - .02f ? q.z : q.x) / .19f); w += .014f * ss(.10f, .03f, fminf(bd, 1 - bd)) + .012f * ns(V(q.x * 9, y * .8f, q.z * 9)); float dr = fmaxf(fabsf(q.x - .25f) - .36f, y - 1.50f), wi = fmaxf(fabsf(q.x + .72f) - .22f, fabsf(y - 1.12f) - .22f); w = fmaxf(w, -fmaxf(fminf(dr, wi), fabsf(q.z + hd) - .5f)); put(h, w * .85f, WALLW); if (q.z < 0) put(h, fmaxf(fminf(dr, wi), fabsf(q.z + hd - .45f) - .02f), DARKD); float fm = fmaxf(fabsf(fminf(dr, wi) - .03f) - .03f, fabsf(q.z + hd + .02f) - .035f); put(h, fmaxf(fm, -y), WOODM); v3 dk = rotY(q - V(.61f, 0, -hd - .02f), 1.15f); put(h, box(dk - V(-.36f, .76f, 0), V(.35f, .74f, .022f), .006f), WOODM);
        float sl = .86f, ry = 2.86f - .10f * sinf(q.z * 2.2f + .6f), o = (fabsf(q.x) * sl + y - ry) / sqrtf(1 + sl * sl), v = fabsf(q.x) * 1.32f; Rel t = slates(q.z, 3.f - v, .24f, .20f, .9f, 4); float hole = tear(q.z - .3f, v - .85f, .30f, .26f, 3); float ro = fmaxf(fmaxf(fabsf(o) - .045f - t.out * 1.2f, fabsf(q.z) - hd - .22f), 1.50f - y); if (q.x > 0) ro = fmaxf(ro, -hole); put(h, ro * .7f, ROOF); put(h, bracket(q - V(-1.12f, .35f, -hd - .02f), .17f, 3, 8), BRACK); for (int i = 0; i < 4; i++) { v3 c = V(-1.45f + .12f * i, .55f + .10f * h1(i, 3), -hd - .28f - .06f * i); put(h, cone(q, V(c.x, -.02f, c.z), V(c.x + .10f, 1.35f + .15f * h1(i, 4), -hd - .03f), .016f, .014f), WOODM); } } }
    for (auto &e : EY) put(h, eyeSet(p, e.c + V(0, 0, .95f * e.r), e.r), EYEB);   // deep between the leaves: what stands over it is its lid
    // caps and brackets along the walls' feet
    { static const float C[][5] = {{-5.2f, 10.45f, .34f, .17f, 1}, {-4.85f, 10.3f, .22f, .12f, 2}, {-5.45f, 10.2f, .18f, .10f, 3}, {5.0f, 10.4f, .30f, .16f, 4}, {5.3f, 10.2f, .20f, .11f, 5}, {-1.6f, 10.5f, .20f, .11f, 6}, {-6.9f, 12.7f, .55f, .30f, 7}, {9.8f, 12.5f, .62f, .33f, 8}}; for (auto &c : C) { v3 q = p - V(c[0], 0, c[1]); put(h, len(q) > 1.4f ? len(q) - 1.f : giantCap(q, c[2], c[3], (int)c[4], pt), len(q) > 1.4f ? STALK : pt ? CAPM : STALK); } } }
  if (VIS & 2) { const int M = 1000; int pt; float al;
    // the barrow, tipped, its loam; clipped branches; a flowerpot; a trug
    { v3 q = p - V(3.9f, .0f, 9.4f); float b = box(q - V(0, .4f, 0), V(1.2f, .6f, .7f)); if (b > .3f) put(h, b, M + WOODM); else { v3 k = rotX(rotY(q - V(0, .34f, .1f), -.35f), .95f); float o = box(k - V(0, .10f, 0), V(.42f + .12f * k.y, .20f, .30f + .16f * k.y), .02f), in = box(k - V(0, .17f, 0), V(.385f + .12f * k.y, .22f, .265f + .16f * k.y), .02f); float d = fmaxf(o, -in); for (float s : {-.24f, .24f}) d = fminf(d, timber(k, V(-.62f, -.10f, s * .5f), V(.98f, -.02f, s * 1.3f), .045f, .05f, 0, 0, 3, al)); for (float s : {-.22f, .22f}) d = fminf(d, cone(k, V(.36f, -.1f, s), V(.40f, -.38f, s), .025f, .022f)); put(h, d * .85f, M + WOODM); v3 w = k - V(-.66f, -.14f, 0); float r = len2(w.x, w.y), a = atan2f(w.y, w.x); float wh = fmaxf(fabsf(r - .19f) - .025f, fabsf(w.z) - .028f); wh = fminf(wh, fmaxf(fmaxf(fabsf(fr(a * 6 / 6.28318f) - .5f) * r * 1.047f - .015f, r - .19f), fabsf(w.z) - .016f)); put(h, wh, M + IRON); put(h, (p.y - .24f * expf(-sq((p.x - 3.6f) / .42f) - sq((p.z - 8.95f) / .32f)) + .02f - .03f * ns(p * 9.f)) * .6f + (len2(p.x - 3.6f, p.z - 8.95f) > 1.f ? .3f : 0), M + LOAM); } }
    { v3 q = rotX(rotY(p - V(-3.3f, .10f, 9.3f), .7f), 1.5f); float y = q.y + .12f, r = len2(q.x, q.z); put(h, len(q) > .8f ? len(q) - .5f : fmaxf(fmaxf(fabsf(r - .075f - .16f * y) - .010f - .012f * ss(.19f, .20f, y), -y), y - .25f) * .85f, M + LOAM); }
    for (int i = 0; i < 6; i++) { v3 c = V(-2.7f + .62f * i, .05f, 8.8f + .8f * h1(i, 3)); if (len(p - c) > .5f) { put(h, len(p - c) - .3f, M + LEAF); continue; } v3 q = rotY(p - c, h1(i, 4) * 6.f); float d = ell(q, V(.16f, .05f, .07f)); d -= leaves(p, .05f).out; put(h, d * .6f, M + LEAF); }
    put(h, puffs(p - V(-4.5f, .02f, 9.1f), .17f, 5, 6), M + PUFF); (void)pt; }
  return h; }
static const Lamp LAMPS[] = { {{AX, 1.6f, 31.f}, {1.f, .90f, .66f}, 5.f, 13, 0}, {{-7.f, 8.f, 6.f}, {.74f, .72f, .88f}, 2.8f, 32, 0}, {{9.f, 6.f, 12.f}, {.74f, .70f, .84f}, 2.0f, 22, 0}, {{-.5f, 2.6f, 2.8f}, {.70f, .66f, .76f}, .8f, 11, 0} };
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Pale SK = {{.52f, .46f, .48f}, {.31f, .29f, .40f}, {.48f, .43f, .50f}, {.26f, .20f, .06f}, .026f, .06f, .55f, .20f};
  switch (s.id) {
    case SKY_ID: { paleSky(s, SK, 9); v3 d = -s.v; float r = len2(d.x / d.z - .026f, d.y / d.z - .050f); if (r < .026f) { s.al = V(1.f, .97f, .82f); s.ln = 0; } else s.al = s.al + V(.30f, .26f, .12f) * expf(-r / .06f); break; }
    case LAWN: { float n = fbm(p * 1.1f, 4); s.al = mix3(hex(0x26231e), hex(0x4e5638), .4f + .7f * n); s.al = mix3(s.al, hex(0x5a4a3c), .6f * ss(-.1f, .4f, ns(V(p.x * .6f, 1, p.z * .6f)) + .4f * ss(9.6f, 8.f, p.z))); float f = fr(p.x * 16 + 1.8f * ns(p * 4.f)); s.ln = .35f * ss(.15f, .05f, fminf(f, 1 - f)) * (s.px < .02f) * ss(-.1f, .3f, ns(p * 1.7f)); float e, t = petals(p.x, p.z, .02f, e); if (t > 0) { s.al = mix3(HUE[(int)(t * 13) & 3], hex(0x6a4a3c), .5f * t); s.ln = .6f * ss(.05f, .01f, e) * (s.px < .02f); } s.wet = .15f; break; }
    case YEW: { yewSurf(s, -.02f); if (s.n.y > .5f && id0 < 1000) s.al = mix3(s.al, s.al * 1.3f + V(.03f, .035f, .02f), .7f); fur(s, .30f * ss(.9f, .15f, p.y) * ss(.30f, .62f, ns(p * .8f + V(1, 4, 6)) + .30f * ns(p * 3.f) + .16f * ns(p * 9.f))); break; }
    case WALLW: { v3 q = shed(p); bool sd = fabsf(q.x) > 1.22f; woodSurf(s, q.y, sd ? q.z : q.x, hex(0x4a3a30), hex(0x8a7460), .19f); fur(s, .8f * ss(.15f, .45f, ns(p * 1.6f) - .3f * (q.y - .6f))); break; }
    case ROOF: { v3 q = shed(p); Rel t = slates(q.z, 3.f - fabsf(q.x) * 1.32f, .24f, .20f, .9f, 4); s.al = mix3(hex(0x57423a), hex(0x90705e), t.h) * (1 + .15f * fbm(p * 4.f, 3)); s.al = mix3(s.al, hex(0x5c6a3c), .5f * ss(.0f, .4f, ns(p * 1.8f))); s.ln = .6f * ss(.018f, .005f, t.edge); s.wet = .2f; break; }
    case WOODM: woodSurf(s, p.y + p.x * .5f, p.x + p.z, hex(0x3e3228), hex(0x7c6852), 0); break;
    case TREEM: { if (id0 >= 2000) barkSurf(s, p.y * 9 + p.z * 5, .12f, hex(0x4c4246), hex(0x8a7c7c)); else barkSurf(s, atan2f(s.n.x, s.n.z), .2f, hex(0x574c54), hex(0x948688)); if (id0 >= 2000) { float f = fr(p.y * 24 + .5f * ns(V(p.x * 2, p.y * 6, 1))); s.ln = .4f * ss(.14f, .04f, fminf(f, 1 - f)); } break; }
    case ROSE: { const Rs *b = &RO[0]; float bd = 9; for (auto &r : RO) { float d = len(p - r.c); if (d < bd) { bd = d; b = &r; } } roseSurf(s, b->c, b->R, HUE[b->s & 3]); break; }
    case LEAF: { float L = .05f; if (id0 >= 2000) { s.al = mix3(hex(0x2a3a28), hex(0x6c7c4c), .5f + .5f * ns(p * 14.f)); break; } leafSurf(s, leaves(p, L), hex(0x1e2c1e), hex(0x5c6c44), L, .0f); break; }
    case STONE: stoneSurf(s, Block{0, 9, .6f, .3f, 0, 0}, p, hex(0x62606a), hex(0xa09c9e), hex(0x7a6e60), .3f, 0, -9); fur(s, .8f * ss(.2f, .5f, ns(p * 2.2f))); break;
    case LOAM: if (id0 >= 1000 && p.x < 0) { s.al = hex(0x9a5c40) * (1 + .2f * ns(p * 14.f)); break; } s.al = mix3(hex(0x1e1716), hex(0x4a3a30), .5f + .5f * ns(p * 8.f)); s.wet = .4f; break;
    case CAPM: { s.al = mix3(HUE[(int)(p.x * 1.7f + 20) % 3], hex(0xd8ce9c), .45f) * (.7f + .4f * ns(p * 3.f) * .5f + .2f * s.n.y); Vo v = voro(p * 14.f); if (v.r > .55f && v.a < .3f && s.n.y > .1f) s.al = hex(0xe4dcc8); if (s.n.y < -.25f) { s.al = s.al * .5f; float f = fr(atan2f(s.n.x, s.n.z) * 6); s.ln = .3f * ss(.2f, .06f, fminf(f, 1 - f)); } s.wet = .7f; s.gl = 34; break; }
    case STALK: s.al = mix3(hex(0x9a9080), hex(0xd2c8b4), .5f + .5f * ns(p * V(20, 4, 20))); s.wet = .2f; break;
    case BRACK: bracketSurf(s, V(.72f, .68f, .44f)); break;
    case PUFF: s.al = mix3(hex(0xb8b06a), hex(0xe6e0aa), .5f + .5f * ns(p * 7.f)); s.wet = .3f; break;
    case EYEB: { if (id0 >= 2000) { eyeSurf(s, (p - V(-3.80f, 1.52f, 3.20f)) * (1 / .085f), .25f, -.05f, V(.52f, .40f, .64f)); break; } const Ey *b = &EY[0]; float bd = 9; for (auto &e : EY) { float d = len(p - e.c); if (d < bd) { bd = d; b = &e; } } eyeSurf(s, (p - b->c) * (1 / b->r), b->gx, b->gy, V(.52f, .40f, .64f)); break; }
    case EYEL: s.al = mix3(hex(0x3c2c36), hex(0x7a5c68), .5f + .5f * ns(p * 14.f)); s.wet = .6f; break;
    case IRON: blackIron(s, .9f); s.al = s.al * 1.2f; break;
    case DARKD: s.al = hex(0x0c090c); break; case VOIDM: voidSurf(s); break;
  }
  s.id = id0; }
#include "main.h"
