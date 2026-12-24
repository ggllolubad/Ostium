// World X, the Venom Spires: THE BROOD CHAMBER. Rebuilt in real space, 2026-12-23, from its description.
// Under the plain road: a hollow the spiders ate out of the earth beneath the old paving. The road's slabs are the ceiling, seen from below,
// held up by roots, by silk and by piers of earth left standing; tunnels run off into the black. A carter's lantern, hooked on a root by its
// last owner, still burns over the middle: it lights the sheets of silk round it, the clusters of sacs gone green, and a pool of the floor.
// At one place a slab has come down and a little grey day falls through past a cart's iron tyre. What the spiders brought in lies wrapped.
#include "hive_things.h"
enum { EARTH = 1, SLABU, ROOTM, SILKS, SAC, IRON, HORN, COC, STONE, WOODM, SHOEM, SILKT, SKYI, PACKM };
#define NEARZ 2.6f
#define MIDRECT 380, 60, 1120, 430
#define FARZ 32.f
#define STEP .60f
#define SUN_DIR V(-.42f, 1, .10f)
#define SUN_TOP 3.2f
#define SUN_SOFT 14.f
#define SUNHIT(p) (hole(p.x - .42f * (3.6f - p.y), p.z + .10f * (3.6f - p.y)) < .3f)
#define SHAFT 1
#define SHAFT_Z0 8.8f
#define SHAFT_Z1 12.2f
#define GBOX -10.4f, 10.4f, -.4f, 4.6f, 2.8f, 19.f
#define GCELL .07f
static const float LX = .15f, LY = 2.32f, LZ = 9.7f, HOX = -2.65f, HOZ = 10.4f;            // the lantern; the fallen slab's gap
struct Pi { float x, z, r; int s; }; static const Pi PI_[] = {{-3.9f, 12.6f, .75f, 1}, {3.35f, 12.9f, .85f, 2}, {-6.9f, 9.6f, .8f, 3}, {6.9f, 10.2f, .9f, 4}, {-.6f, 16.6f, .8f, 5}, {5.9f, 16.0f, .7f, 6}};
static float hole(float x, float z) { return fmaxf(fabsf(x - HOX) - .82f, fabsf(z - HOZ) - .98f) + .30f * ns(V(x * 1.5f, 1, z * 1.5f)) + .12f * ns(V(x * 4.5f, 1, z * 4.5f)); }
static void setup() {}
static float roofY(float x, float z) { return 3.42f + .10f * ns(V(x * .5f, 1, z * .5f)) - .55f * ss(6.5f, 9.5f, fabsf(x)); }
static float air(v3 p) { float a = smin(smin(9.6f - fabsf(p.x), 17.6f - p.z, 2.f), 9.f, 1.f); a = smin(a, roofY(p.x, p.z) - p.y, .35f); for (auto &k : PI_) { float y = p.y, r = len2(p.x - k.x - .15f * sinf(y * 1.2f + k.s), p.z - k.z), R = k.r * (.80f + .45f * sq(fabsf(y - 1.6f) / 1.6f)); a = smin(a, r - R, .5f); } static const float T[][3] = {{-1.9f, 17.6f, .95f}, {2.6f, 17.6f, 1.15f}, {-7.2f, 15.6f, .9f}}; for (auto &t : T) { float tn = t[2] - len2(p.x - t[0] - .10f * (p.z - 17), (p.y - .85f) * .9f); a = smax(a, fminf(tn, p.z - t[1] + 1.5f), .3f); } return a; }
static float sheet(v3 p, v3 a, v3 b, float dep, float sag, float seed) {   // a sheet of silk slung between two points, dep metres deep in z, sagging, torn
  v3 ab = b - a; float L = len2(ab.x, ab.z), t = ((p.x - a.x) * ab.x + (p.z - a.z) * ab.z) / (L * L), w = ((p.x - a.x) * -ab.z + (p.z - a.z) * ab.x) / L; float tc = sat(t); float y = a.y + ab.y * tc - 4 * sag * tc * (1 - tc) * (1 - .55f * sq(w / dep)) + .05f * sinf(w * 9 + seed) * sat(4 * tc * (1 - tc)) + .04f * ns(V(p.x * 3, seed, p.z * 3)); float e = fmaxf(fabsf(w) - dep * (.80f + .35f * ns(V(t * 6, seed, w > 0 ? 1 : 4))) * (.05f + .95f * powf(sat(sinf(3.1416f * tc)), .7f)), fmaxf(-t, t - 1) * L); float hl = .16f - .5f * fmaxf(0, ns(V(p.x * 2.1f, seed, p.z * 2.1f)) - .25f) - .16f; (void)hl; float ho = .28f - ns(V(p.x * 1.9f + seed, 3, p.z * 1.9f)); float gu = tc * L / .105f + .45f * ns(V(w * 3.f, seed, 1)), gv = w / (dep * .17f) + .5f * ns(V(tc * 7, seed, 2)); float g = fminf((.5f - fabsf(fr(gu) - .5f)) * .105f + (h1((int)roundf(gu), (int)seed) < .22f ? .05f : 0), (.5f - fabsf(fr(gv) - .5f)) * dep * .17f) - .0058f, th = (.40f - ns(V(p.x * 2.3f + seed, 3, p.z * 2.3f)) - .35f * ns(V(p.x * 6 + seed, 3, p.z * 6))) * .12f;   /* threads, with the lamp seen through them; felted only in patches */ return fmaxf(fmaxf(fmaxf(fabsf(p.y - y) - .005f, e), -ho * .3f), fminf(g, th)) * .55f; }
static float sacs(v3 p, float h, int seed) { if (len(p + V(0, h * .5f, 0)) > h * 1.2f) return len(p + V(0, h * .5f, 0)) - h * .95f; float d = 9; for (int i = 0; i < 8; i++) { float a = i * 2.4f + seed, y = h * (.12f + .85f * h1(i, seed)), r = h * .20f * h1(i, seed, 2), R = h * (.10f + .07f * h1(i, seed, 3)); v3 c = V(cosf(a) * r, -y, sinf(a) * r); d = smin(d, ell(p - c, V(R * .85f, R, R * .85f)), .018f); d = fminf(d, cone(p, V(c.x * .3f, 0, c.z * .3f), c, .005f, .004f)); } return (d - .006f * ns(p * 16.f)) * .8f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt; (void)pt;   // left, a bank of earth with roots and sacs. Overhead, the near slabs, roots through their joints. Right, a sheet of silk with someone lying in it
    { v3 q = p - V(-3.85f, 1.3f, 3.7f); float d = ell(q, V(.95f, 2.4f, .7f)) - .12f * ns(q * 1.7f) - .04f * ns(q * 5.f) - .015f * ns(q * 15.f); put(h, d * .65f, M + EARTH); put(h, sacs(p - V(-2.86f, 2.35f, 3.5f), .85f, 4), M + SAC); put(h, strand(p, V(-3.2f, 2.8f, 3.55f), V(-2.4f, 2.9f, 3.7f), .008f, .5f), M + SILKT); }
    { Block b = paving(p.x, p.z, .9f, 1.2f, 1.f, 8); float d = 2.92f - p.y - b.out * 1.2f; d = fmaxf(d, fmaxf(3.0f - p.z, p.z - 5.2f)); put(h, d * .8f, M + SLABU); for (int i = 0; i < 9; i++) { float x = -2.4f + .62f * i + .3f * h1(i, 1), z = 3.4f + .9f * h1(i, 2), L = .3f + .7f * h1(i, 3); float y = clampf(2.95f - p.y, 0, L), u = y / L; v3 c = V(x + .10f * sinf(u * 5 + i) * u, 2.95f - y, z + .08f * sinf(u * 4 + i * 2) * u); put(h, (len(p - c) - .017f * (1.1f - u) * (.6f + .8f * h1(i, 5))) * .7f, M + ROOTM); } }
    { put(h, sheet(p, V(2.15f, 2.75f, 3.7f), V(4.3f, 2.45f, 3.6f), .32f, .32f, 2), M + SILKS); v3 q = rotZ(p - V(2.62f, 2.32f, 3.66f), 1.42f); put(h, cocoon(V(q.x, q.y, q.z), 1.2f, 4), M + COC); static const float T[][3] = {{1.76f, 2.20f, .05f}, {2.02f, 2.235f, -.05f}, {2.28f, 2.275f, .04f}, {2.50f, 2.305f, -.02f}}; for (auto &t : T) { put(h, strand(p, V(t[0] + t[2] * 3, 3.0f, 3.72f), V(t[0], t[1] + .06f, 3.62f), .0075f, 0), M + SILKT); put(h, strand(p, V(t[0] - .16f, 3.0f, 3.80f), V(t[0] + .04f, t[1] + .05f, 3.70f), .0055f, 0), M + SILKT); v3 k = p - V(t[0], t[1], 3.66f); put(h, len2(len2(k.y, k.z) - (t[0] < 1.9f ? .135f : t[0] < 2.1f ? .105f : .072f), k.x - .12f * k.y) - .009f, M + SILKT); } }
    if (VIS == 4) return h; }
  if (VIS & 1) { float a = air(p); if (a > .9f) put(h, a - .6f, EARTH); else { v3 q = onto(air, p, a); bool rf = roofY(p.x, p.z) - p.y < .45f && fabsf(p.x) < 9.2f; float o; if (rf) { Block b = paving(p.x, p.z, .95f, 1.3f, 1.f, 9); o = b.out * 1.6f + .05f * (b.h - .5f) - .12f * (b.h2 < .10f); } else { o = .13f * ns(q * 1.1f) + .05f * ns(q * 3.1f) + (PX < .05f ? .018f * ns(q * 9.f) : 0); Vo v = voro(q * 2.2f); if (v.r > .80f) o += .14f * sqrtf(fmaxf(0, .10f - v.a * v.a)) * 2.f; o += .03f * sinf(dot(q, V(3.1f, 5.7f, 2.3f)) * 3 + 3 * ns(q)) * (PX < .03f); } float d = a - o; if (p.y > 2.6f) d = smax(d, -hole(p.x, p.z) * .7f, .05f); put(h, d * .68f, rf ? SLABU : EARTH); }
    put(h, 4.5f - p.y, SKYI);
    // the tyre and the hub that show through the gap
    { v3 q = p - V(HOX + .15f, 3.72f, HOZ + .1f); q = rotY(q, .5f); float r = len2(q.x, q.y); put(h, fmaxf(fabsf(r - .62f) - .022f, fabsf(q.z) - .035f), IRON); put(h, cylZ(q, .10f, .11f, .02f), WOODM); for (int i = 0; i < 5; i++) { float g = i * 1.2566f + .3f; put(h, cone(q, V(0, 0, 0), V(cosf(g) * .6f, sinf(g) * .6f, 0), .024f, .020f), WOODM); } }
    // roots from every joint, the thick ones gone down into the floor
    for (int i = 0; i < 26; i++) { float x = -8.f + 16.f * h1(i, 1), z = 6.6f + 9.f * h1(i, 2), L = i < 6 ? 3.6f : .4f + 1.5f * h1(i, 3); if (i == 25) { x = LX + .02f; z = LZ; L = 3.45f - LY - .40f; } if (len2(p.x - x, p.z - z) > .8f) { put(h, len2(p.x - x, p.z - z) - .45f, ROOTM); continue; } float y = clampf(3.45f - p.y, 0, L), u = y / L; v3 c = V(x + .22f * sinf(u * 4 + i) * u + .05f * sinf(u * 15 + i), 3.45f - y, z + .16f * sinf(u * 3.4f + i * 2) * u); if (i == 25) c = V(x, 3.45f - y, z); put(h, (len(p - c) - (i < 6 ? .055f : .022f) * (i == 25 ? 1.f : 1.15f - .8f * u) * (.6f + .8f * h1(i, 5)) - .008f * ns(p * 14.f)) * .65f, ROOTM); }
    // silk: sheets slung from pier to pier, strands
    { static const v3 S[][2] = {{{-3.3f, 2.85f, 12.2f}, {2.8f, 2.95f, 12.5f}}, {{-6.2f, 2.5f, 9.8f}, {-3.6f, 2.7f, 12.1f}}, {{3.9f, 2.7f, 12.4f}, {6.3f, 2.4f, 10.3f}}, {{-2.2f, 2.95f, 14.8f}, {5.2f, 2.8f, 15.4f}}, {{1.4f, 3.05f, 9.6f}, {6.1f, 2.95f, 9.9f}}}; static const float D[] = {.62f, .5f, .55f, .7f, .42f}, G[] = {.95f, .62f, .70f, .75f, .52f}; for (int i = 0; i < 5; i++) { float b = cone(p, S[i][0], S[i][1], .8f, .8f); if (b > .4f) { put(h, b - .1f, SILKS); continue; } put(h, sheet(p, S[i][0], S[i][1], D[i], G[i], i * 3.f), SILKS); for (int k = 0; k < 9; k++) { float t = .06f + .11f * k; v3 m = S[i][0] + (S[i][1] - S[i][0]) * t; m.z += D[i] * .45f * (k & 1 ? 1 : -1); put(h, strand(p, V(m.x + .5f * (h1(i, k, 3) - .5f), 3.45f, m.z), V(m.x, m.y - 4 * G[i] * t * (1 - t), m.z), .006f, 0), SILKT); } } }
    // clusters of sacs
    { static const float C[][4] = {{-3.25f, 2.75f, 11.75f, .85f}, {-1.55f, 2.35f, 12.1f, .75f}, {2.55f, 2.75f, 11.95f, .9f}, {1.35f, 2.40f, 12.2f, .7f}, {-5.9f, 2.6f, 9.0f, .9f}, {5.95f, 2.6f, 9.5f, .95f}, {4.6f, 2.35f, 11.2f, .7f}, {-4.6f, 2.35f, 10.9f, .7f}, {.6f, 2.6f, 15.0f, .9f}}; int i = 0; for (auto &c : C) put(h, sacs(p - V(c[0], c[1], c[2]), c[3], ++i), SAC); }
    // floor
    if (p.y > 1.f) put(h, p.y - .6f, EARTH); else { float n = .08f * ns(V(p.x * .7f, 1, p.z * .7f)) + .03f * ns(V(p.x * 2.6f, 2, p.z * 2.6f)) + (PX < .03f ? .014f * ns(V(p.x * 11, 3, p.z * 11)) : 0) + .35f * ss(1.3f, .1f, a); Vo v = voro(V(p.x * 2.4f, 1, p.z * 2.4f)); if (v.r > .80f) n += .07f * sqrtf(fmaxf(0, .12f - v.a * v.a)) * 2.f; put(h, (p.y - n) * .72f, EARTH); } }
  if (VIS & 2) { const int M = 1000; int pt;
    { v3 q = p - V(LX, LY + .30f, LZ); if (len(q + V(0, .2f, 0)) > .7f) put(h, len(q + V(0, .2f, 0)) - .5f, M + IRON); else { float d = lantern(q * .72f, pt) / .72f; put(h, d * .85f, M + (pt == 1 ? HORN : IRON)); put(h, len2(len2(q.x, q.y - .06f) - .055f, q.z) - .010f, M + IRON); } }
    { v3 q = p - V(-1.75f, .20f, 9.75f); float bd = len(q) - 1.1f; if (bd > .3f) put(h, bd, M + STONE); else put(h, (box(rotZ(rotY(q, .35f), .17f), V(.72f, .10f, .48f), .03f) + .03f * fmaxf(0, ns(q * 3.f)) + .01f * ns(q * 8.f)) * .85f, M + STONE); }   // the slab that came down
    { v3 q = p - V(1.65f, .22f, 8.6f); float bd = len(q) - 1.f; if (bd > .3f) put(h, bd, M + COC); else { q = rotY(q, .4f); float d = ell(q, V(.42f, .19f, .20f)); d = smin(d, ell(q - V(.44f, .06f, .03f), V(.15f, .11f, .10f)), .06f); d = smin(d, ell(q - V(.60f, .02f, .03f), V(.10f, .05f, .05f)), .04f); for (float s : {-1.f, 1.f}) d = smin(d, cone(q, V(.16f * s, -.05f, -.12f), V(.22f * s, -.17f, -.30f), .05f, .034f), .04f); d += .008f * ns(q * 9.f) - .004f * ss(.25f, .08f, fabsf(fr(q.x * 5 + q.y * 7 + ns(q * 4.f)) - .5f)); put(h, d * .75f, M + COC); } }   // a dog, wrapped
    { v3 q = p - V(-.55f, .035f, 8.2f); put(h, len(q) > .5f ? len(q) - .3f : shoe(rotY(q, .7f) * .55f) / .55f, M + SHOEM); q = p - V(-1.0f, .035f, 8.75f); put(h, len(q) > .5f ? len(q) - .3f : shoe(rotX(rotY(q, -.9f), 1.2f) * .55f) / .55f, M + SHOEM); q = p - V(.55f, .15f, 9.1f); put(h, (box(rotZ(q, .25f), V(.25f, .15f, .16f), .08f) - .014f * ns(q * 8.f)) * .8f, M + PACKM); }
    { v3 q = rotZ(p - V(4.15f, 2.12f, 10.9f), 1.30f); put(h, cocoon(q, 1.75f, 8), M + COC); for (float x : {4.3f, 5.5f}) put(h, strand(p, V(x - .2f, 3.45f, 10.9f), V(x, 2.22f + .12f * (x - 4.2f), 10.9f), .010f, 0), M + SILKT); }
  }
  return h; }
static float shaftat(v3 p) { float k = 3.6f - p.y, x = p.x - .42f * k, z = p.z + .10f * k; return ss(.12f, -.62f, hole(x, z) + .22f * ns(V(x * 2.6f, 2, z * 2.6f))) * (.55f + .75f * ns(V(x * 3.7f, 2, z * 3.7f)) + .3f * ns(V(x * 9.f, 2, z * 9.f))) * (.18f + 1.1f * ss(-.2f, 3.3f, p.y)); }      // day comes in slanting through the broken roof, in rays, and is spent before it reaches the floor
static const Lamp LAMPS[] = {
  {{LX, LY - .02f, LZ - .22f}, {1.f, .74f, .42f}, 15.0f, 12.5f, 1},
  {{-1.35f, .7f, 10.0f}, {.74f, .76f, .86f}, 1.7f, 4.5f, 1}, {{HOX + .2f, 2.95f, HOZ - .3f}, {.74f, .78f, .90f}, 1.6f, 2.6f, 1},
  {{.4f, 1.7f, 3.0f}, {.74f, .64f, .52f}, .8f, 10, 0},
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case EARTH: { float n = fbm(p * 2.6f, 4); s.al = mix3(hex(0x33281c), hex(0x67543c), .5f + .7f * n); Vo v = voro((id0 >= 2000 ? p : onto(air, p, air(p))) * 2.2f); if (v.r > .80f && v.a < .32f) s.al = mix3(s.al, hex(0x8a7c66), .7f); float g = fr(dot(p, V(3.1f, 5.7f, 2.3f)) * .48f + .5f * ns(p)); s.ln = .34f * ss(.05f, .015f, fminf(g, 1 - g)) * ss(-.1f, .3f, ns(p * 1.9f)) * (s.px < .02f); float sl = ss(.35f, .6f, ns(V(p.x * 1.3f, p.y * 1.3f, p.z * 1.3f) + V(9, 0, 0))); s.al = mix3(s.al, hex(0x9a9488), .35f * sl); s.wet = .25f; break; }
    case SLABU: { Block b = id0 >= 2000 ? paving(p.x, p.z, .9f, 1.2f, 1.f, 8) : paving(p.x, p.z, .95f, 1.3f, 1.f, 9); stoneSurf(s, b, p, hex(0x4a4238), hex(0x7c7060), hex(0x6a5438), -9, 0, -9); s.al = mix3(s.al, hex(0x4e3e2a), .6f * ss(.05f, .4f, ns(p * 1.7f))); s.wet = .3f; break; }
    case ROOTM: s.al = mix3(hex(0x4c3e2a), hex(0x8a7654), .5f + .5f * ns(p * V(18, 4, 18))); s.wet = .2f; break;
    case SILKS: { silkSurf(s); s.al = hex(0xc6bfb2); float th = ns(V(p.x * 1.6f, p.y * 1.6f, p.z * 13.f + 2.f * ns(p * 1.5f))), t2 = ns(V(p.x * 11.f, 3, p.z * 2.2f)); s.al = s.al * (.86f + .30f * sat(.5f + th)) * (1 + .12f * t2); s.ln = .30f * ss(.06f, .015f, fabsf(th)) * ss(-.1f, .3f, t2) * (s.px < .02f); v3 L = V(LX, LY, LZ) - p; float k = 1 / (1 + dot(L, L) * .8f); s.gv = V(.75f, .50f, .24f) * k * (p.z > LZ ? 1.f : .5f); break; }   // the lamp behind it comes through
    case SILKT: silkSurf(s); break;
    case SAC: { float n = ns(p * 7.f); s.al = mix3(hex(0xa8a68e), hex(0xd6d6bc), .5f + .5f * n); float g = ss(-.2f, .5f, ns(p * 3.f + V(5, 0, 0))); s.al = mix3(s.al, hex(0x8aae48), .5f * g); s.gv = V(.05f, .12f, .012f) * g + V(.06f, .036f, .012f); s.wet = .6f; s.gl = 26; s.al = s.al * (1 + .16f * ns(V(p.x * 30, p.y * 6, p.z * 30))); { float ve = fabsf(ns(p * 9.f + V(0, 0, 7))); s.ln = .28f * ss(.05f, .012f, ve) * ss(.0f, .3f, ns(p * 4.f)) * (s.px < .012f); } break; }
    case IRON: blackIron(s, .9f); break;
    case HORN: { float r = len2(p.x - LX, p.y - LY + .0f); s.al = mix3(hex(0xf0a044), hex(0xffecb8), ss(.14f, .02f, r)); s.em = V(.04f, .04f, .04f); break; }
    case COC: { woundSurf(s, hex(0x98948a), hex(0xd0ccbe)); if (id0 >= 2000) { s.al = s.al * V(.50f, .44f, .38f); } break; }
    case STONE: stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x565048), hex(0x8a8070), hex(0x6a5438), -9, 0, -9); break;
    case WOODM: woodSurf(s, p.x + p.y, p.z, hex(0x3c3024), hex(0x66543e), 0); break;
    case SHOEM: s.al = hex(0x5c4028) * (1 + .2f * ns(p * 20.f)); s.wet = .4f; break;
    case PACKM: s.al = mix3(hex(0x5a4a34), hex(0x84704e), .5f + .6f * fbm(p * 6.f, 3)); { float k = fabsf(p.x - .55f); s.ln = .6f * ss(.012f, .004f, fabsf(k - .12f)); } break;
    case SKYI: s.al = hex(0xaaa8b8); s.em = V(.05f, .05f, .05f); s.sky = 1; break;
  }
  s.id = id0; }
#include "main.h"
