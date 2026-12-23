// World XIV, the Blighted Garden: THE HEART OF THE GARDEN (boss room, the Antlered Mother). Rebuilt in real space, 2026-12-23, from its description.
// The white hind's glade, the oldest ground. Colossal trees stand round it whose roots all run to one place; two of them lean together over it into a
// pointed gate, and through the gate the sun goes down in pale yellow and pink. On our side it is already dark: buttress roots, a vault of boughs,
// roses hanging from it. The roots come out from where she stands over the black loam toward us, and eyes have opened in them. Blooms and shelves
// of fungus on everything.
#include "garden_things.h"
enum { LOAM = 1, BARK, ROOTM, ROSE, LEAF, BRACK, EYEB, EYEL, SKYM, CAPM, STALK, WILL, PUFF, STONE, MOSSB };
#define SKY_ID 9
#define NEARZ 2.6f
#define MIDRECT 260, 270, 1120, 430
#define FARZ 110.f
#define STEP .58f
#define SUN_DIR V(.40f, .245f, 1)
#define SUN_TOP 9.f
#define SUN_SOFT 14.f
#define SHAFT 1
#define SHAFT_Z0 9.f
#define SHAFT_Z1 24.f
#define GBOX -15.f, 21.f, -.4f, 9.4f, 2.8f, 32.f
#define GCELL .11f
static const v3 HUE[4] = {{.84f, .52f, .58f}, {.64f, .56f, .78f}, {.88f, .68f, .64f}, {.86f, .82f, .62f}};
static const float SAZ = .402f, SEL = .245f;                                               // the sun
// great trunks: foot, a point halfway, top; radius at foot and top
struct Tk { v3 a, m, b; float ra, rb; int s; }; static const Tk TK[] = {
  {{2.35f, -.2f, 14.6f}, {3.0f, 4.4f, 14.4f}, {7.6f, 10.6f, 14.2f}, .92f, .62f, 1},
  {{15.2f, -.2f, 14.8f}, {14.2f, 4.6f, 14.5f}, {8.4f, 10.4f, 14.3f}, 1.05f, .60f, 2},
  {{-9.4f, -.2f, 13.2f}, {-8.8f, 4.6f, 13.4f}, {-9.8f, 11.f, 13.6f}, 1.15f, .80f, 3},
  {{-2.7f, -.2f, 19.0f}, {-2.9f, 5.0f, 19.0f}, {-1.9f, 12.f, 19.2f}, .85f, .60f, 4},
  {{-14.5f, -.2f, 21.f}, {-14.2f, 6.f, 21.f}, {-14.9f, 13.f, 21.f}, 1.1f, .8f, 5} };
static const int NT = sizeof(TK) / sizeof(Tk);
struct Ro { std::vector<v3> p; float a, b; v3 lo, hi; }; static std::vector<Ro> RF, BG, RN; struct Rs { v3 c; float R; int s; }; static std::vector<Rs> RO, RQ; struct Ey { v3 c; float r, o, gx, gy; }; static std::vector<Ey> EY;
static float gy(float x, float z) { float y = .12f * ns(V(x * .4f, 1, z * .4f)) + .04f * ns(V(x * 1.6f, 2, z * 1.6f)) + (PX < .03f ? .014f * ns(V(x * 9, 3, z * 9)) + .010f * ns(V(x * 22, 3, z * 22)) : 0); for (auto &t : TK) y += .45f * expf(-sq(len2(x - t.a.x, z - t.a.z) / (t.ra * 1.9f))); return y; }
static void add(std::vector<Ro> &V_, std::vector<v3> q, float a, float b) { Ro r; r.p = q; r.a = a; r.b = b; r.lo = V(99, 99, 99); r.hi = V(-99, -99, -99); for (auto &c : q) { r.lo = V(fminf(r.lo.x, c.x), fminf(r.lo.y, c.y), fminf(r.lo.z, c.z)); r.hi = V(fmaxf(r.hi.x, c.x), fmaxf(r.hi.y, c.y), fmaxf(r.hi.z, c.z)); } V_.push_back(r); }
static float roots(v3 p, const std::vector<Ro> &R, float sm) { float d = 9; for (auto &r : R) { v3 c = (r.lo + r.hi) * .5f, b = (r.hi - r.lo) * .5f + V(r.a, r.a, r.a); float k = box(p - c, b); if (k > d || k > .7f) { d = fminf(d, k + .1f); continue; } d = smin(d, root(p, r.p.data(), (int)r.p.size(), r.a, r.b), sm); } return d; }
static void setup() {
  // from where she stands, out over the loam
  const float SX_ = 8.4f, SZ_ = 11.6f; for (int i = 0; i < 12; i++) { float a = -1.95f + .30f * i; std::vector<v3> q; for (int k = 0; k < 9; k++) { float r = .4f + (.95f + .35f * h1(i, 7)) * k, g = a + .26f * sinf(k * 1.1f + i * 2); float x = SX_ + sinf(g) * r * 1.15f, z = SZ_ - cosf(g) * r * .62f; q.push_back(V(x, gy(x, z) + .04f + .12f * (h1(i, k) > .7f), z)); } add(RF, q, .20f + .06f * h1(i, 5), .035f); }
  for (int i = 0; i < 6; i++) { const Ro &r = RF[1 + i * 2 % 11]; v3 c = r.p[3 + i % 3]; EY.push_back({c + V(0, .13f, -.10f), .10f + .05f * h1(i, 3), .7f, -.1f + .3f * h1(i, 4), -.05f}); }
  EY.push_back({V(3.0f, 2.9f, 13.55f), .19f, .75f, .15f, -.12f}); EY.push_back({V(14.0f, 3.4f, 13.55f), .22f, .7f, -.25f, -.12f}); EY.push_back({V(-8.4f, 2.5f, 12.22f), .15f, .6f, .3f, -.05f}); EY.push_back({V(-9.4f, 3.6f, 12.38f), .10f, .5f, .3f, -.05f});
  // buttress roots of every trunk
  for (int t = 0; t < NT; t++) for (int i = 0; i < 6; i++) { const Tk &k = TK[t]; float a = i * 1.047f + .5f * h1(i, t); std::vector<v3> q; for (int j = 0; j < 5; j++) { float r = k.ra * (.7f + .75f * j), g = a + .15f * sinf(j * 2 + i); float x = k.a.x + sinf(g) * r, z = k.a.z - cosf(g) * r; q.push_back(V(x, gy(x, z) + (j == 0 ? 1.25f : j == 1 ? .50f : j == 2 ? .16f : .02f), z)); } add(RN, q, k.ra * .42f, .06f); }
  // boughs: the vault over us at the left, and the ones that lace the gate's point
  static const std::vector<std::vector<v3>> B = { {{-9.2f, 5.6f, 13.f}, {-7.0f, 6.3f, 11.6f}, {-4.6f, 6.0f, 10.4f}, {-2.2f, 5.5f, 9.8f}, {-.4f, 4.5f, 9.6f}}, {{-7.0f, 6.3f, 11.6f}, {-5.4f, 5.4f, 11.f}, {-4.2f, 4.7f, 10.8f}, {-3.4f, 3.9f, 10.8f}}, {{-4.6f, 6.0f, 10.4f}, {-3.4f, 6.6f, 10.f}, {-1.6f, 6.8f, 9.8f}, {.6f, 6.3f, 9.8f}, {2.2f, 5.6f, 10.f}}, {{-9.4f, 4.4f, 12.8f}, {-10.8f, 5.0f, 11.8f}, {-12.6f, 4.8f, 11.f}, {-14.f, 5.4f, 10.4f}}, {{3.0f, 4.6f, 14.2f}, {1.4f, 5.6f, 13.6f}, {-.4f, 6.1f, 13.2f}, {-2.f, 7.f, 13.f}}, {{4.6f, 7.2f, 14.1f}, {6.8f, 7.4f, 13.8f}, {9.4f, 7.0f, 13.8f}, {12.f, 7.3f, 14.2f}}, {{13.6f, 5.4f, 14.2f}, {15.6f, 6.2f, 13.6f}, {17.8f, 6.0f, 13.f}} }; int i = 0; for (auto &q : B) add(BG, q, i < 1 ? .30f : i == 5 ? .22f : .18f, .05f), i++;
  static const float R[][3] = {{-5.2f, 5.0f, 10.8f}, {-3.4f, 3.7f, 10.7f}, {-2.3f, 5.1f, 9.7f}, {-.5f, 4.2f, 9.5f}, {-6.6f, 5.7f, 11.3f}, {.5f, 5.9f, 9.7f}, {2.1f, 5.2f, 9.9f}, {6.1f, 7.0f, 13.6f}, {7.8f, 6.85f, 13.5f}, {9.9f, 6.65f, 13.5f}, {11.2f, 6.9f, 13.7f}, {-4.3f, 4.3f, 10.6f}}; int k = 0; for (auto &r : R) { RO.push_back({V(r[0], r[1] - .12f, r[2]), .15f + .06f * h1(k, 3), k}); k++; }
  static const float U[][3] = {{-3.05f, 2.18f, 3.7f}, {-2.62f, 1.96f, 3.7f}, {-2.2f, 2.30f, 3.75f}}; k = 0; for (auto &r : U) { RQ.push_back({V(r[0], r[1], r[2]), .11f + .012f * k, k + 1}); k++; } }
static float trunk(v3 p, const Tk &t, float &an, float &R) { v3 a = t.a, b = t.m, c = t.b; float u = sat((p.y - a.y) / (c.y - a.y)); v3 q = a * sq(1 - u) + (b * 2.f - (a + c) * .5f) * (2 * u * (1 - u)) + c * sq(u); v3 k = V(p.x - q.x, 0, p.z - q.z); v3 dv = (b * 2.f - (a + c) * .5f - a) * (2 * (1 - u)) + (c - (b * 2.f - (a + c) * .5f)) * (2 * u); float sl = fabsf(dv.x) / fmaxf(dv.y, .5f), co = 1 / sqrtf(1 + sl * sl); an = atan2f(k.x * co, -k.z); R = mixf(t.ra, t.rb, u) + .55f * t.ra * expf(-fmaxf(p.y, 0) * 1.5f) * (1 + .4f * sinf(an * 5 + t.s)) + .08f * ns(V(cosf(an) * 1.5f, p.y * .5f, sinf(an) * 1.5f + t.s)); float r = len2(k.x * co, k.z), d = r - R; if (d < .5f) d -= barkOut(V(k.x, p.y, k.z), an, t.ra * 1.2f) * 1.3f; return fmaxf(d, p.y - c.y); }
static H map(v3 p) { H h = {99, 0}; int pt;
  if (VIS & 4) { const int M = 2000;   // left, a buttress root coming down close to us, eyed and shelved, roses over it. Right, a root across the corner, caps
    { float y = p.y, cx = -3.78f - .42f * powf(fmaxf(y - 1.3f, 0), 1.7f) * .55f + .10f * sinf(y * 1.9f), a0 = atan2f(p.x - cx, 3.85f - p.z), R0 = .40f + .05f * y * 0 + .34f * expf(-fmaxf(y + .1f, 0) * 2.2f) * (1 + .5f * sinf(a0 * 4 + 1)) + .05f * sinf(a0 * 3 + y * 1.4f) + .04f * sinf(y * 3.1f + a0 * 2); float d = (len2(p.x - cx, p.z - 3.85f) - R0) * .85f; if (d < .2f) { float a = a0; d -= .028f * sinf(a * 8 + 2.4f * ns(V(p.y, a, 1))) + .03f * ns(V(p.x * 4, p.y * 1.2f, p.z * 4)) + .010f * ns(V(p.x * 16, p.y * 4, p.z * 16)); } put(h, d * .75f, M + BARK); put(h, eyeball(p - V(-3.58f, 1.36f, 3.44f), .095f, .7f, pt), M + (pt ? EYEB : EYEL)); put(h, bracket(p - V(-3.50f, .62f, 3.42f), .19f, 3, 4), M + BRACK); for (auto &r : RQ) { put(h, rose(p - r.c, r.R, r.s), M + ROSE); put(h, strandlike(p, r.c + V(0, .05f, .04f), V(r.c.x - .1f, 3.4f, 3.95f)), M + WILL); v3 k = p - r.c - V(0, .11f, .04f); for (int i = 0; i < 2; i++) { v3 q = rotZ(k, i ? .9f : -.8f); put(h, fmaxf(len2(q.x * 1.9f, q.y - .06f) - .085f, fabsf(q.z + .8f * q.x * q.x) - .006f) * .6f, M + LEAF); } } }
    { static const v3 A[] = {{4.6f, .75f, 3.9f}, {3.9f, .42f, 3.7f}, {3.2f, .30f, 3.6f}, {2.6f, .02f, 3.5f}, {2.2f, -.25f, 3.4f}}; float d = root(p, A, 5, .22f, .07f); d -= d < .1f ? .02f * ns(p * V(4, 8, 8)) + .008f * ns(p * 18.f) : 0; put(h, d * .8f, M + ROOTM); static const float C[][4] = {{3.55f, .46f, .24f, .12f}, {3.80f, .52f, .34f, .16f}, {3.30f, .42f, .16f, .09f}}; int i = 0; for (auto &c : C) { v3 q = p - V(c[0], c[1], 3.55f); put(h, len(q) > .8f ? len(q) - .55f : giantCap(q, c[2], c[3], i++ + 3, pt), M + (len(q) > .8f ? STALK : pt ? CAPM : STALK)); } }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.y > 1.8f) put(h, p.y - 1.4f, LOAM); else put(h, (p.y - gy(p.x, p.z)) * .7f, LOAM);
    float an, R; for (auto &t : TK) { float b = box(p - (t.a + t.b) * .5f, V(fabsf(t.a.x - t.b.x) * .5f + 2.2f, 6.f, 2.2f)); if (b > .6f) { put(h, b, BARK); continue; } put(h, trunk(p, t, an, R) * .72f, BARK); }
    { float d = roots(p, RN, .16f); put(h, (d - (d < .15f ? .03f * ns(p * 3.f) + .012f * ns(p * 9.f) : 0)) * .78f, BARK); d = roots(p, RF, .06f); put(h, (d - (d < .1f ? .02f * ns(p * 4.f) + .008f * ns(p * 13.f) : 0)) * .8f, ROOTM); d = roots(p, BG, .12f); if (d < .7f) { float lf = 9; if (d < .7f && p.y > 3.6f) { float m = d - .22f - .32f * ns(p * .9f); if (m < .3f) m -= leaves(p, .22f).out; lf = m; } put(h, lf * .6f, LEAF); } put(h, (d - (d < .1f ? .02f * ns(p * 3.f) : 0)) * .8f, BARK); }
    for (auto &e : EY) { v3 q = p - e.c; put(h, len(q) > e.r * 3 ? len(q) - e.r * 2 : eyeball(q, e.r, e.o, pt), len(q) > e.r * 3 ? EYEL : pt ? EYEB : EYEL); }
    for (auto &r : RO) { v3 q = p - r.c; float d = len(q) - r.R * 1.5f; put(h, d > .2f ? d : rose(q, r.R, r.s), ROSE); put(h, strandlike(p, r.c, r.c + V(.05f, .75f, .1f)), WILL); }
    // shelves up the trunks
    { static const float B[][6] = {{2.7f, 1.2f, 13.62f, .34f, 6, 1}, {3.35f, 4.6f, 13.62f, .28f, 4, 2}, {14.3f, 1.9f, 13.55f, .36f, 6, 3}, {15.0f, .7f, 13.62f, .30f, 3, 4}, {-9.6f, 1.1f, 11.95f, .36f, 5, 5}, {-8.3f, 4.2f, 12.42f, .26f, 4, 6}, {-2.8f, 1.6f, 18.1f, .30f, 5, 7}}; for (auto &b : B) put(h, bracket(p - V(b[0], b[1], b[2]), b[3], (int)b[4], (int)b[5]), BRACK); }
    // the wood beyond, pale trunks in the haze
    if (p.z > 26.f) { float cl = 5.2f; int i = (int)floorf(p.x / cl), k = (int)floorf((p.z - 26) / 9.f); float d = 9; for (int a = -1; a < 2; a++) { float x = (i + a + .25f + .5f * h1(i + a, k, 3)) * cl, z = 26 + (k + .3f + .4f * h1(i + a, k, 4)) * 9.f; float az = x / z; if (fabsf(az - SAZ) < .07f || h1(i + a, k, 5) < (k == 0 ? .72f : .5f)) continue; float r = .45f + .35f * h1(i + a, k, 6); d = fminf(d, len2(p.x - x - (h1(i + a, k, 7) - .5f) * .16f * p.y, p.z - z) - r - .5f * expf(-p.y * 1.1f)); } put(h, fmaxf(fminf(d * .85f, 2.f), 26.4f - p.z), BARK); } else put(h, 27.2f - p.z, BARK); }
  if (VIS & 2) { const int M = 1000;   // near us: a stone basin the hinds drank from, sunk and mossed; a shed antler; puffballs
    { v3 q = p - V(-2.1f, 0, 10.2f); if (len(q) > 1.3f) put(h, len(q) - 1.f, M + STONE); else { q = rotZ(q, .12f); float r = len2(q.x, q.z), a = atan2f(q.z, q.x); float d = fmaxf(r - .13f - .10f * expf(-sq((q.y - .05f) / .12f)), q.y - .55f); float b = fmaxf(fmaxf(len(V(r, (q.y - .78f) * 1.5f, 0)) - .52f - .015f * sinf(a * 12), q.y - .76f), -(len(V(r, (q.y - .82f) * 1.7f, 0)) - .44f)); put(h, fminf(d, b) * .8f, M + STONE); put(h, fmaxf(r - .42f, q.y - .66f - .02f * ns(q * 8.f)) + (q.y < .5f ? .2f : 0), M + LOAM); } }
    { v3 q = p - V(1.5f, .10f, 9.0f); if (len(q) > 1.f) put(h, len(q) - .8f, M + STONE); else { q = rotY(q, .5f); static const v3 A[] = {{-.50f, .0f, 0}, {-.18f, .06f, .10f}, {.16f, .08f, .10f}, {.52f, .02f, -.02f}}; float d = root(q, A, 4, .034f, .011f); for (int i = 0; i < 3; i++) d = smin(d, cone(q, A[i] + V(.12f, .02f, .03f), A[i] + V(.22f, .10f + .06f * i, -.16f), .020f, .003f), .012f); put(h, d * .9f, M + STALK); } }
    put(h, puffs(p - V(-4.3f, .02f, 9.4f), .20f, 5, 2), M + PUFF); }
  return h; }
static float shaftat(v3 p) { return (.7f + .5f * ns(V(p.x * .9f - p.z * .36f, p.y * .9f - p.z * .22f, 1))) * ss(7.f, 4.f, p.y); }
static const Lamp LAMPS[] = { {{9.f, 3.2f, 19.f}, {1.f, .80f, .66f}, 5.0f, 20, 0}, {{-8.f, 8.f, 5.f}, {.60f, .50f, .76f}, 2.2f, 26, 0}, {{0, 5.f, 34.f}, {.96f, .68f, .72f}, 5.f, 34, 0}, {{-1.f, 2.4f, 2.8f}, {.70f, .58f, .70f}, .8f, 10, 0} };
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Pale SK = {{.60f, .38f, .38f}, {.22f, .165f, .31f}, {.43f, .285f, .39f}, {.34f, .24f, .08f}, SAZ, SEL, .42f, .30f};
  switch (s.id) {
    case SKY_ID: { paleSky(s, SK, 12); v3 d = -s.v; float r = len2(d.x / d.z - SAZ, d.y / d.z - SEL); if (r < .040f) { s.al = V(1.f, .96f, .80f); s.ln = 0; } else s.al = s.al + V(.34f, .28f, .14f) * expf(-r / .07f); break; }
    case LOAM: { float n = fbm(p * 1.4f, 4); s.al = mix3(hex(0x1e181c), hex(0x4a3c3e), .4f + .7f * n); Vo v = voro(V(p.x * 8, 1, p.z * 8)); s.ln = .35f * ss(.12f, .03f, v.b - v.a) * (s.px < .025f) * (v.r > .5f); if (id0 < 1000) { float e, t = petals(p.x, p.z, .20f, e); if (t > 0) { s.al = mix3(HUE[(int)(t * 13) & 3], hex(0x6a4a4c), .35f * t); s.ln = .7f * ss(.05f, .01f, e) * (s.px < .02f); } } s.wet = .35f; break; }
    case BARK: { if (p.z > 26.f) { s.al = hex(0x4e3e4a) * (.85f + .3f * ns(V(p.x * 3, p.y * .3f, 1))); s.ln = 0; break; } float an = atan2f(s.n.x, s.n.z), R; if (id0 < 1000) for (auto &t : TK) { float a2, d = trunk(p, t, a2, R); if (d < .08f) { an = a2; break; } } barkSurf(s, an * 1.6f, .9f, hex(0x3c3038), hex(0x7c6668)); fur(s, .9f * ss(.24f, .48f, ns(p * .8f + V(2, 2, 2)) + .12f * ns(p * 5.f))); break; }
    case ROOTM: { s.al = mix3(hex(0x3a2c30), hex(0x7a625c), .5f + .6f * ns(p * V(4, 6, 4))); float f = fr((p.x * .6f + p.z) * 11 + 1.6f * ns(p * 2.f)); s.ln = .35f * ss(.12f, .04f, fminf(f, 1 - f)) * (s.px < .025f); fur(s, .8f * ss(.32f, .52f, ns(p * 1.3f))); s.wet = .5f; break; }
    case ROSE: { const std::vector<Rs> &A = id0 >= 2000 ? RQ : RO; const Rs *b = &A[0]; float bd = 1e9f; for (auto &r : A) { float d = len(p - r.c); if (d < bd) { bd = d; b = &r; } } roseSurf(s, b->c, b->R, HUE[(b->s * 7 + b->s / 3) & 3]); break; }
    case LEAF: { if (id0 >= 2000) { s.al = mix3(hex(0x2a3a28), hex(0x6c7c4c), .5f + .5f * ns(p * 14.f)); break; } leafSurf(s, leaves(p, .22f), hex(0x221f26), hex(0x5a5a48), .22f, .16f); break; }
    case BRACK: bracketSurf(s, V(.76f, .72f, .48f)); break; case WILL: s.al = hex(0x5a464a); break;
    case EYEB: { if (id0 >= 2000) { eyeSurf(s, (p - V(-3.58f, 1.36f, 3.44f)) * (1 / .095f), .2f, -.05f, V(.60f, .46f, .68f)); break; } const Ey *b = &EY[0]; float bd = 1e9f; for (auto &e : EY) { float d = len(p - e.c); if (d < bd) { bd = d; b = &e; } } eyeSurf(s, (p - b->c) * (1 / b->r), b->gx, b->gy, V(.60f, .46f, .68f)); break; }
    case EYEL: s.al = mix3(hex(0x4c343e), hex(0x8a646e), .5f + .5f * ns(p * 14.f)); s.wet = .6f; break;
    case CAPM: { s.al = mix3(hex(0xb8a45a), hex(0xe2d896), .5f + .5f * ns(p * 3.f)); Vo v = voro(p * 26.f); if (v.r > .6f && v.a < .3f && s.n.y > .1f) s.al = hex(0xe8e0cc); if (s.n.y < -.25f) { s.al = s.al * .5f; float f = fr(atan2f(s.n.x, s.n.z) * 6); s.ln = .3f * ss(.2f, .06f, fminf(f, 1 - f)); } s.wet = .7f; s.gl = 34; break; }
    case STALK: s.al = mix3(hex(0x9a8c84), hex(0xd2c4b8), .5f + .5f * ns(p * V(20, 4, 20))); s.wet = .2f; break;
    case PUFF: s.al = mix3(hex(0xb8b06a), hex(0xe6e0aa), .5f + .5f * ns(p * 7.f)); s.wet = .3f; break;
    case STONE: stoneSurf(s, Block{0, 9, .6f, .3f, 0, 0}, p, hex(0x625c66), hex(0x9c9498), hex(0x786a62), .3f, 0, -9); fur(s, .7f * ss(.2f, .5f, ns(p * 2.2f))); break;
  }
  s.id = id0; }
#include "main.h"
