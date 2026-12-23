// World XIV, the Blighted Garden: THE ROOT CELLAR. Rebuilt in real space, 2026-12-23, from its description.
// Under the garden. The old house's cellar was a barrel vault of good stone; its far end still is. Our end the roots have opened from below, and it
// is a cave of loam now, roots in curtains from the roof and roots over the floor. Where the vault begins they all come together, down through the
// roof in one twisted trunk, into a knot as tall as a man: the garden's heart. There is a mouth in it with thorns for teeth, there are eyes in its
// bark, and pale foxfire caps grow on it. They are the only light there is.
#include <mutex>
#include "garden_things.h"
enum { LOAMW = 1, STONE, ROOTM, KNOT, THORN, CAPF, STALK, EYEB, EYEL, MAW, WATER, WOODM, BRACK, IRON, SKYI, BONEM };
#define WATER_ID 11
#define NEARZ 2.6f
#define MIDRECT 200, 250, 1290, 430
#define FARZ 40.f
#define STEP .58f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 6.f
#define SUN_SOFT 8.f
#define GBOX -11.f, 11.f, -.7f, 5.6f, 2.8f, 27.f
#define GCELL .08f
#define VOLUME 1
#define VOL_Z0 7.f
#define VOL_Z1 24.f
#define VOL_N 44
static const float KX = .15f, KZ = 12.2f;                                                // the knot
struct Ro { std::vector<v3> p; float a, b; v3 lo, hi; }; static std::vector<Ro> RT, RK, RH, RF; struct Ey { v3 c; float r, o, gx, gy; };
static const Ey EY[] = {{{KX - .62f, 1.42f, KZ - .80f}, .115f, .75f, .15f, -.05f}, {{KX + .58f, 1.62f, KZ - .72f}, .085f, .6f, -.1f, .05f}, {{KX + .30f, 2.12f, KZ - .55f}, .065f, .5f, .0f, -.1f}, {{KX - .98f, .74f, KZ - .70f}, .085f, .7f, .2f, .0f}};
static void add(std::vector<Ro> &V_, std::vector<v3> q, float a, float b) { Ro r; r.p = q; r.a = a; r.b = b; r.lo = V(99, 99, 99); r.hi = V(-99, -99, -99); for (auto &c : q) { r.lo = V(fminf(r.lo.x, c.x), fminf(r.lo.y, c.y), fminf(r.lo.z, c.z)); r.hi = V(fmaxf(r.hi.x, c.x), fmaxf(r.hi.y, c.y), fmaxf(r.hi.z, c.z)); } V_.push_back(r); }
static float roots(v3 p, const std::vector<Ro> &R, float sm) { float d = 9; for (auto &r : R) { v3 c = (r.lo + r.hi) * .5f, b = (r.hi - r.lo) * .5f + V(r.a, r.a, r.a); float k = box(p - c, b); if (k > d || k > .6f) { d = fminf(d, k + .1f); continue; } d = smin(d, root(p, r.p.data(), (int)r.p.size(), r.a, r.b), sm); } return d; }
static float gy(float x, float z) { return .10f * ns(V(x * .5f, 1, z * .5f)) + .035f * ns(V(x * 2.f, 2, z * 2.f)) + (PX < .03f ? .012f * ns(V(x * 10, 3, z * 10)) : 0) - .16f * ss(.22f, .5f, ns(V(x * .33f + 4.1f, 5, z * .42f))) + .35f * expf(-sq(len2(x - KX, z - KZ) / 1.5f)); }
static void setup() {
  // the trunk that comes down through the roof: strands wound round one another, spread at the top
  for (int i = 0; i < 9; i++) { float a = i * .698f; std::vector<v3> q; for (int k = 0; k < 8; k++) { float t = k / 7.f, y = 5.4f - 3.6f * t, r = .42f + 1.75f * powf(1 - t, 1.7f), g = a + 1.7f * t; q.push_back(V(KX + cosf(g) * r * 1.1f + .10f * sinf(k * 2 + i), y, KZ + .35f + sinf(g) * r * .6f)); } add(RK, q, .17f + .05f * h1(i, 3), .13f); }
  // over the floor from the knot, some of them in under the wall
  for (int i = 0; i < 11; i++) { float a = -3.0f + .60f * i; std::vector<v3> q; int n = 7; for (int k = 0; k < n; k++) { float r = .7f + (.75f + .35f * h1(i, 7)) * k, g = a + .30f * sinf(k * 1.3f + i * 2); float x = KX + sinf(g) * r, z = KZ - cosf(g) * r * .75f; q.push_back(V(x, gy(x, z) + (k == 0 ? .42f : k == 1 ? .20f : .05f + .16f * (h1(i, k) > .72f)), z)); } add(RF, q, .17f + .05f * h1(i, 5), .028f); }
  // curtains from the roof
  for (int i = 0; i < 44; i++) { float x = -9.f + 18.f * h1(i, 11), z = 6.8f + 7.5f * h1(i, 12), L = .4f + 2.2f * sq(h1(i, 13)) + (fabsf(x) > 5 ? .7f : 0); if (fabsf(x - KX) < 2.2f) L *= .5f; std::vector<v3> q; for (int k = 0; k < 5; k++) { float t = k / 4.f; q.push_back(V(x + .22f * sinf(t * 4 + i) * t, 4.35f - (L + .5f) * t, z + .16f * sinf(t * 3 + i * 2) * t)); } add(RH, q, .035f + .035f * h1(i, 14), .008f); }
  // thick ones down the walls
  static const float W[][3] = {{-7.6f, 10.8f, 0}, {7.4f, 11.4f, 1}, {-5.2f, 14.6f, 2}, {5.6f, 14.2f, 3}, {9.2f, 9.0f, 4}, {-9.4f, 8.6f, 5}}; for (auto &w : W) { std::vector<v3> q; for (int k = 0; k < 7; k++) { float t = k / 6.f; q.push_back(V(w[0] + .55f * sinf(t * 5 + w[2] * 2), 4.9f - 5.0f * t, w[1] + .35f * sinf(t * 4 + w[2]))); } add(RT, q, .24f, .13f); } }
static float cave(v3 p) { float a = smin(9.8f - fabsf(p.x), 4.15f + .35f * ns(V(p.x * .35f, 1, p.z * .35f)) - .35f * ss(5.f, 9.f, fabsf(p.x)) - p.y, 1.4f); return smin(a, 15.2f + .5f * ns(V(p.x * .5f, p.y * .5f, 2)) - p.z, 1.2f); }     // > 0 open: the loam cave
static float vault(v3 p) { return fminf(archRound(p.x - .1f, p.y, 3.35f, .75f), -1.f * 0 + 9.f); }                       // < 0 in the old barrel vault
static float knot(v3 p) { v3 q = p - V(KX, 1.05f, KZ); float d = ell(q, V(1.12f, 1.12f, .95f)); d = smin(d, ell(q - V(-.62f, -.42f, -.15f), V(.62f, .62f, .60f)), .25f); d = smin(d, ell(q - V(.66f, -.38f, -.10f), V(.60f, .66f, .60f)), .25f); d = smin(d, ell(q - V(.05f, .85f, .10f), V(.70f, .60f, .62f)), .3f); float a = atan2f(q.x, -q.z); float w = q.y * 2.0f + a * 1.6f + 1.1f * ns(q * 1.2f); d -= .085f * powf(fabsf(sinf(w * 3.1416f * .75f)), .7f) - .03f; d += .02f * ns(V(a * 9, q.y * 3 + a * 2, 1)); return d; }
static float maw(v3 p) { v3 q = p - V(KX + .02f, .98f, KZ - .98f); float a = atan2f(q.y, q.x); return (len2(q.x, q.y * 1.15f) - .43f - .04f * sinf(a * 3 + 1) - .03f * sinf(a * 7)); }
static H map(v3 p) { H h = {99, 0}; int pt;
  if (VIS & 4) { const int M = 2000;   // left, two great roots wound together, a cap on them. Right, a root arched over from the roof, brackets and foxfire
    { static std::vector<Ro> F; static std::once_flag o; std::call_once(o, [] { for (int i = 0; i < 3; i++) { std::vector<v3> q; for (int k = 0; k < 9; k++) { float t = k / 8.f, g = t * 6.5f + i * 2.1f; q.push_back(V(-3.75f + .20f * cosf(g) + .12f * sinf(t * 3), -.3f + 4.2f * t, 3.9f + .20f * sinf(g))); } add(F, q, .21f - .03f * i, .17f); } std::vector<v3> q; static const v3 A[] = {{2.95f, 3.5f, 4.2f}, {3.25f, 2.85f, 4.0f}, {3.72f, 2.45f, 3.9f}, {4.0f, 1.75f, 3.85f}, {3.80f, 1.05f, 3.8f}, {3.55f, .5f, 3.75f}, {3.75f, -.3f, 3.7f}}; for (auto &c : A) q.push_back(c); add(F, q, .17f, .26f); std::vector<v3> r; static const v3 B[] = {{3.80f, 1.05f, 3.8f}, {3.35f, .72f, 3.6f}, {3.05f, .25f, 3.5f}, {2.75f, -.2f, 3.4f}}; for (auto &c : B) r.push_back(c); add(F, r, .10f, .06f); }); float d = roots(p, F, .06f); put(h, (d - (d < .1f ? .012f * ns(V(p.x * 9, p.y * 2.5f, p.z * 9)) + .010f * ns(V(p.x * 22, p.y * 4, p.z * 22)) : 0)) * .8f, M + ROOTM); }
    put(h, bracket(p - V(3.62f, .85f, 3.52f), .15f, 3, 4), M + BRACK); put(h, bracket(p - V(-3.55f, .55f, 3.62f), .16f, 3, 9), M + BRACK); put(h, bracket(p - V(3.80f, 1.80f, 3.60f), .17f, 3, 6), M + BRACK); (void)pt;
    if (VIS == 4) return h; }
  if (VIS & 1) { float c = cave(p), v = vault(p);
    // loam over stone: the cave opens into the vault
    float a = smax(c, fminf(-v, p.z - 13.6f), .15f); if (p.z > 13.f && p.z < 15.6f && v > -.1f && v < .75f) { float an = p.y < .75f ? p.y * (p.x > 0 ? 1 : -1) : 9 + atan2f(p.y - .75f, p.x - .1f) * 3.6f; Block b = voussoir(an, v + .001f, .55f, 2.2f, .9f, 5); float rg = corner(14.10f + (b.h < .3f ? .26f : .12f * b.h2) * ss(.0f, .09f, b.edge) - p.z, b.out, fmaxf(-v, v - .55f), 0, .10f); put(h, rg * .5f, STONE); } else if (p.z < 15.6f) { float gz = fmaxf(13.7f - p.z, 0), gv = fmaxf(fmaxf(-v - .05f, v - .60f), 0); put(h, fmaxf(len2(gz, gv), .12f), STONE); }   /* it stands a yard clear of the loam: it must be asked for on its own, and felt from outside its box, or rays leap through its face */ if (a > 1.f) put(h, a - .7f, LOAMW); else { v3 q = p; float o = .16f * ns(q * 1.1f) + .06f * ns(q * 3.f) + (PX < .04f ? .022f * ns(q * 9.f) : 0); Vo k = voro(q * 2.1f); if (k.r > .80f) o += .13f * sqrtf(fmaxf(0, .12f - k.a * k.a)) * 2.f; bool st = p.z > 14.6f && v > -.6f && v < .5f; if (st) { float an = p.y < .75f ? p.y * (p.x > 0 ? 1 : -1) : 9 + atan2f(p.y - .75f, p.x - .1f) * 3.35f; Block b = ashlar(p.z, an, .36f, .72f, .8f, 7); put(h, (-v - b.out) * .8f, STONE); } else { // the broken ring where the vault begins
         if (p.y > 3.2f && c < 1.f) { float dr = roots(p, RK, .09f); o += .42f * sq(ss(.62f, .0f, dr)); }   /* the roof swells round the boughs that come through it */ float ld = a - o; if (p.z > 12.5f) ld = fmaxf(ld, -fmaxf(fmaxf(-v - .10f, v - .57f), p.z - 14.52f)); /* no loam in the ring's own place, or the two flicker */ put(h, ld * .60f, LOAMW); } }
    put(h, 26.f - p.z, LOAMW);
    if (p.y > 1.4f) put(h, p.y - 1.f, LOAMW); else { put(h, (p.y - gy(p.x, p.z)) * .72f, LOAMW); put(h, p.y + .105f - (PX < .04f ? .0008f * ns(V(p.x * 3, 0, p.z * 5)) : 0), WATER); }
    { float d = roots(p, RT, .08f); d = fminf(d, roots(p, RH, .02f)); put(h, (d - (d < .1f ? .012f * ns(V(p.x * 7, p.y * 1.6f, p.z * 7)) : 0)) * .8f, ROOTM); d = roots(p, RF, .05f); put(h, (d - (d < .1f ? .012f * ns(p * 6.f) : 0)) * .8f, ROOTM); }
    // the heart
    { float b = len(p - V(KX, 1.05f, KZ)) - 1.9f; float d = roots(p, RK, .09f); d -= d < .1f ? .015f * ns(V(p.x * 8, p.y * 1.6f, p.z * 8)) : 0; if (b < .5f) { float k = knot(p), m = maw(p); k = smin(k, d, .16f); float dp = p.z - (KZ - .98f); float lip = len2(m - .03f, fmaxf(fabsf(knot(p)) - .03f, 0)) - .065f; k = smin(k, lip, .06f); k = smax(k, -fmaxf(m, dp - .75f), .04f); for (auto &e : EY) k = eyeLids(k, p, e.c, e.r, e.o); put(h, k * .7f, KNOT); if (m < .1f) put(h, fmaxf(m - .05f, KZ - .42f - p.z), MAW); if (m < .3f && m > -.45f) { v3 q = p - V(KX + .02f, .98f, KZ - .98f); float an = atan2f(q.y, q.x), n = 15; // thorns, not a fan: every length, crooked, some gone, two rows of them leaning back into the throat
        for (int r = 0; r < 3; r++) { float u = an * n / 6.28318f + .37f * r; for (int o = 0; o < 2; o++) { int i = (int)floorf(u - .5f) + o; int k = (i % (int)n + (int)n) % (int)n; float hh = h1(k, r, 3); if (hh < .16f) continue; float g = (i + .5f - .37f * r + .55f * (h1(k, r) - .5f)) * 6.28318f / n; float R0 = .43f + .04f * sinf(g * 3 + 1) + .03f * sinf(g * 7), L = (.05f + .24f * hh * hh) * (sinf(g) > 0 ? 1.15f : .8f) * (r == 2 ? .7f : 1.f), tw = .30f * (h1(k, r, 5) - .5f); v3 e = V(cosf(g), sinf(g) / 1.15f, 0), e2 = V(cosf(g + tw), sinf(g + tw) / 1.15f, 0); float z0 = .02f + .15f * r; v3 b0 = e * (R0 + .03f) + V(0, 0, z0), b1 = e * (R0 - L * .55f) + V(0, 0, z0 - .05f), b2 = e2 * (R0 - L) + V(0, 0, z0 + .03f); float bw = .018f + .10f * L; put(h, fminf(cone(q, b0, b1, bw, bw * .62f), cone(q, b1, b2, bw * .62f, .002f)) * .9f, THORN); } } } } else put(h, fminf(d * .8f, b), KNOT); }
    for (auto &e : EY) put(h, fmaxf(eyeSet(p, e.c, e.r), .0f + (knot(p) > .5f ? knot(p) - .4f : -9.f)), EYEB); (void)pt;
    // foxfire on it and round it
    { static const float C[][5] = {{-.95f, 1.62f, -.45f, .30f, .15f}, {-.72f, 1.86f, -.30f, .22f, .11f}, {-1.12f, 1.38f, -.42f, .20f, .10f}, {.88f, 1.66f, -.38f, .34f, .17f}, {1.10f, 1.45f, -.30f, .24f, .12f}, {.72f, 1.95f, -.22f, .20f, .10f}, {.42f, 2.38f, -.32f, .24f, .12f}, {-.30f, 2.30f, -.36f, .28f, .13f}, {-1.55f, .42f, -.75f, .22f, .12f}, {1.62f, .40f, -.62f, .30f, .15f}, {1.86f, .34f, -.75f, .18f, .10f}}; int i = 0; for (auto &c : C) { v3 q = p - V(KX + c[0], c[1] - .06f, KZ + c[2]); i++; put(h, len(q) > .9f ? len(q) - .65f : giantCap(q, c[3], c[4], i, pt), len(q) > .9f ? STALK : pt ? CAPF : STALK); } } }
  if (VIS & 2) { const int M = 1000; float al;
    // what was the cellar's: a cask's hoops and staves, a yoke of old bough, a bottle rack's end; a small jaw
    { static const v3 A[] = {{-2.75f, .02f, 9.3f}, {-2.45f, .40f, 9.2f}, {-1.95f, .55f, 9.15f}, {-1.45f, .48f, 9.2f}, {-1.0f, .30f, 9.35f}, {-.72f, .0f, 9.45f}}; float d = root(p, A, 6, .085f, .055f); d = smin(d, cone(p, A[2], A[2] + V(-.18f, .22f, .05f), .04f, .02f), .04f); put(h, (d - (d < .1f ? .010f * ns(p * 8.f) : 0)) * .85f, M + ROOTM); }
    { v3 q = p - V(4.0f, .20f, 9.9f); if (len(q) > 1.2f) put(h, len(q) - .9f, M + WOODM); else { q = rotZ(rotY(q, .5f), .22f); float r = len2(q.y, q.z), a = atan2f(q.y, q.z), x = q.x; float R = .34f - .30f * x * x; float d = fmaxf(fabsf(r - R) - .016f, fabsf(x) - .46f); int st = (int)floorf(a * 14 / 6.28318f); if (h1(st, 4) < .38f) d = fmaxf(d, .04f - (x + .5f) + 0) + .12f * (x > -.2f); float g = fabsf(fr(a * 14 / 6.28318f) - .5f); d += .012f * ss(.42f, .5f, g); put(h, d * .7f, M + WOODM); for (float o : {-.30f, .30f}) put(h, fmaxf(fabsf(r - (.34f - .30f * o * o) - .022f) - .008f, fabsf(x - o) - .025f), M + IRON); } }
    { v3 q = p - V(2.35f, .06f, 8.8f); put(h, len(q) > .5f ? len(q) - .35f : skull(rotY(rotX(q, .15f), -.35f)), M + BONEM); put(h, bone(p, V(2.6f, .05f, 9.0f), V(2.98f, .07f, 8.85f), .018f), M + BONEM); }
    (void)al; }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .4f, p.y * .5f, p.z * .3f), 4), r = len(p - V(KX, 1.7f, KZ - .3f)); k = (.040f * sat(.6f + n) * expf(-r / 3.0f) + .010f * ss(1.4f, 0, p.y + n)); return mix3(V(.12f, .10f, .15f), V(.72f, .66f, .90f), expf(-r / 2.6f)); }
static const Lamp LAMPS[] = { {{KX - 1.15f, 2.15f, KZ - 1.15f}, {.82f, .78f, 1.f}, 3.9f, 11, 1}, {{KX + 1.35f, 2.2f, KZ - 1.05f}, {.82f, .78f, 1.f}, 4.2f, 11, 1}, {{KX, 1.0f, KZ - 1.9f}, {.72f, .66f, .92f}, 2.6f, 7, 1}, {{KX, 2.4f, 16.6f}, {.70f, .66f, .88f}, 3.0f, 9, 0}, {{3.5f, 2.2f, 3.2f}, {.82f, .78f, 1.f}, .9f, 3.f, 0}, {{-1.f, 2.2f, 2.9f}, {.64f, .56f, .64f}, .7f, 10, 0} };
#define NLAMP 6
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case LOAMW: { float n = fbm(p * 2.2f, 4); s.al = mix3(hex(0x2a201c), hex(0x5a463a), .45f + .7f * n); Vo k = voro(p * 2.1f); if (k.r > .80f && k.a < .34f) s.al = mix3(s.al, hex(0x8a7e74), .7f); float g = fr(dot(p, V(3.1f, 5.7f, 2.3f)) * .5f + .5f * ns(p)); s.ln = .32f * ss(.05f, .015f, fminf(g, 1 - g)) * ss(-.1f, .3f, ns(p * 1.9f)) * (s.px < .02f); if (s.n.y > .5f) { float e, t = petals(p.x, p.z, -.10f, e); if (t > 0) s.al = mix3(V(.72f, .56f, .64f), hex(0x6a4a3c), .5f * t); } fur(s, .7f * ss(.38f, .55f, ns(p * .9f + V(1, 4, 6)))); s.wet = .4f; break; }
    case STONE: { float v = vault(p), an = p.y < .75f ? p.y * (p.x > 0 ? 1 : -1) : 9 + atan2f(p.y - .75f, p.x - .1f) * 3.35f; stoneSurf(s, p.z < 14.6f ? voussoir(p.y < .75f ? p.y * (p.x > 0 ? 1 : -1) : 9 + atan2f(p.y - .75f, p.x - .1f) * 3.6f, v + .001f, .55f, 2.2f, .9f, 5) : ashlar(p.z, an, .36f, .72f, .8f, 7), p, hex(0x504a50), hex(0x8a8288), hex(0x6e6054), .5f, 0, -9); break; }
    case ROOTM: { s.al = mix3(hex(0x3a2c2a), hex(0x7c6658), .5f + .6f * ns(V(p.x * 9, p.y * 2, p.z * 9))); float f = fr((p.x + p.z) * 13 + 1.6f * ns(p * 2.f)); s.ln = .35f * ss(.12f, .04f, fminf(f, 1 - f)) * (s.px < .02f); fur(s, .8f * ss(.30f, .5f, ns(p * 1.7f))); s.wet = .4f; break; }
    case KNOT: { v3 q = p - V(KX, 1.05f, KZ); float a = atan2f(q.x, -q.z), w = q.y * 2.0f + a * 1.6f + 1.1f * ns(q * 1.2f); s.al = mix3(hex(0x3c2a2c), hex(0x82645c), .45f + .5f * ns(V(a * 6, q.y * 2, 3)) + .2f * fabsf(sinf(w * 2.356f))); float f = fr(w * 2.2f); s.ln = .45f * ss(.10f, .03f, fminf(f, 1 - f)); float m = p.z < KZ - .3f ? maw(p) : 9; if (m < .12f) s.al = mix3(hex(0x8a5a62), s.al, ss(.02f, .12f, m)); for (auto &e : EY) { v3 k = p - e.c; if (len(k) < e.r * 3) { float sl = eyeSlit(k, e.r, e.o); s.al = mix3(s.al, hex(0x9a4c58), .75f * ss(-.32f * e.r, -.05f * e.r, sl)); s.al = mix3(s.al, s.al * .55f, ss(2.4f * e.r, 1.2f * e.r, len(k)) * (sl < -.2f * e.r)); s.ln = mixf(s.ln, .5f * ss(.05f * e.r, .015f * e.r, fabsf(sl + .42f * e.r)), ss(2.2f * e.r, 1.6f * e.r, len(k))); } } s.wet = .38f; s.gl = 26; break; }
    case MAW: s.al = hex(0x100a0e); break; case THORN: s.al = mix3(hex(0xb8a68c), hex(0xe4dcc4), .5f + .5f * ns(p * 20.f)); s.wet = .7f; break;
    case CAPF: { s.al = mix3(hex(0xc8c4e0), hex(0xf4f2ff), .5f + .5f * s.n.y); s.gv = V(.50f, .48f, .64f) * (s.n.y < -.2f ? 1.3f : .8f); if (s.n.y < -.25f) { float f = fr(atan2f(s.n.x, s.n.z) * 6); s.ln = .2f * ss(.2f, .06f, fminf(f, 1 - f)); } break; }
    case STALK: s.al = hex(0xb8b2c8); s.gv = V(.12f, .115f, .16f); break;
    case BRACK: bracketSurf(s, V(.62f, .58f, .50f)); break;
    case EYEB: { const Ey *b = &EY[0]; float bd = 9; for (auto &e : EY) { float d = len(p - e.c); if (d < bd) { bd = d; b = &e; } } eyeSurf(s, (p - b->c) * (1 / b->r), b->gx, b->gy, V(.56f, .44f, .66f)); break; }
    case EYEL: s.al = mix3(hex(0x5a3c44), hex(0x92686e), .5f + .5f * ns(p * 14.f)); s.wet = .7f; break;
    case WATER: s.al = hex(0x16131a); s.wet = 1; s.gl = 90; break;
    case WOODM: woodSurf(s, p.x, p.y + p.z, hex(0x3a2e28), hex(0x6e5a4a), 0); break; case IRON: blackIron(s, .9f); break; case BONEM: boneSurf(s, .8f); break;
  }
  s.id = id0; }
#include "main.h"
