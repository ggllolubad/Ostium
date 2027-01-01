// World IV, the Sulphur Pits: THE CANARY CHAPEL. Rebuilt in real space, 2026-12-23, from its description.
// A chapel the miners cut out of the living rock, seen down its nave. Rough round arches open on dark aisles; a barrel vault with ribs left
// standing in it; every face still shows the picks. From the vault hang the canary cages, dozens, on chains at every height, and every bird
// in them is dead. Past the chancel arch the apse: the altar on its steps, banks of votive candles on ledges of rock, a small gilded saint
// in the niche over it, and before it the lamp-crown on its chains. Under the vault the yellow gas has pooled, and listens.
#include "surf.h"
#include "things.h"
enum { ROCK = 1, FLOOR, STEPS, OAK, IRON, CAGE, BIRD, WAX, FLAME, GILT, CLOTHA, ALTAR, HORN, PAPER, SULPH, STAPLE };
#define NEARZ 2.6f
#define MIDRECT 360, 0, 1260, 420
#define FARZ 24.f
#define STEP .62f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 8.f
#define SUN_SOFT 8.f
#define GBOX -7.6f, 7.6f, -.3f, 6.2f, 2.8f, 18.4f
#define GCELL .06f
#define VOLUME 1
#define VOL_Z0 4.f
#define VOL_Z1 15.f
#define VOL_N 44
static const Strata BEDS = {{.10f, .99f, .05f}, {.97f, -.10f, .2f}, {-.2f, -.05f, .97f}, .62f, 2.4f, .16f, 0, 4};
static const float NW = 3.55f, VS = 3.3f, VRI = 2.05f, VR = (NW * NW + VRI * VRI) / (2 * VRI), VC = VS + VRI - VR, CZ = 13.4f, AZC = 14.9f, AR_ = 2.75f, FY = .54f;   // nave half width, vault; chancel arch; apse
static const float AZ[] = {5.0f, 7.9f, 10.8f};                                      // the aisle arches
static void setup() {}
struct WS { float a; int k; };
static WS wall(v3 p) { WS w; float ax = fabsf(p.x); w.a = fminf(fminf(NW - ax, VR - len2(p.x, p.y - VC)), CZ - p.z); w.k = p.y > VS ? 1 : 0;
  float zc = AZ[0]; for (float z : AZ) if (fabsf(p.z - z) < fabsf(p.z - zc)) zc = z; float ar = fminf(-archRound(p.z - zc, p.y, 1.06f, 1.72f), fminf(ax - NW + .5f, 5.4f - ax)); if (ar > w.a) { w.a = ar; w.k = 2; }
  float ai = fminf(fminf(ax - 4.55f, 7.0f - ax), CZ - .3f - p.z); ai = smin(ai, 3.3f - p.y, .9f); if (ai > w.a) { w.a = ai; w.k = 3; }
  float ch = fminf(-archRound(p.x, p.y, 2.02f, 2.55f), fminf(p.z - CZ + .5f, AZC - p.z + .5f)); if (ch > w.a) { w.a = ch; w.k = 4; }
  float z = fmaxf(p.z - AZC, 0), ap = p.y < 3.0f ? AR_ - len2(p.x, z) : AR_ - len(V(p.x, (p.y - 3.0f) * 1.2f, z)); ap = fminf(ap, p.z - CZ - .75f); if (ap > w.a) { w.a = ap; w.k = 5; } return w; }
static float nich(v3 p) { return fmaxf(archRound(p.x, p.y - 2.35f, .38f, .62f), fmaxf(2.35f - p.y, fabsf(p.z - 17.6f) - .5f)); }
static float rockOut(v3 p, float &e) { Bed b = strata(p, BEDS, .1f); e = b.edge; float f = facets(p, .34f, .055f) + facets(p + V(2, 1, 0), .15f, .018f); return b.out * .8f + f * (PX < .04f) + .05f * ns(p * .8f); }   // hewn, not built: the beds run through, the picks left flats
static float cage(v3 q, int seed, int &part) { part = 0; float r = len2(q.x, q.z), a = atan2f(q.z, q.x), R = q.y > .05f ? .12f * sqrtf(sat(1 - sq((q.y - .05f) / .13f))) : .12f; float ba = fabsf(fr(a * 13 / 6.283f) - .5f) * 6.283f / 13 * r; float d = len2(fmaxf(0, .5f * 6.283f / 13 * r - ba), r - R) - .0042f; d = fmaxf(d, fabsf(q.y) - .18f); for (float y : {-.15f, -.05f, .05f}) d = fminf(d, len2(r - .12f, q.y - y) - .0062f); d = fminf(d, fmaxf(r - .124f, fabsf(q.y + .155f) - .008f)); d = fminf(d, len2(len2(q.x, q.y - .20f) - .022f, q.z) - .005f); float t = seed * 1.7f; v3 b = rotY(q + V(.02f * sinf(t), .118f, .02f * cosf(t)), t); float bd = smin(ell(b, V(.052f, .026f, .028f)), len(b - V(.050f, .008f, .0f)) - .019f, .012f); bd = fminf(bd, cone(b, V(-.03f, .0f, 0), V(-.085f, -.012f, .0f), .012f, .006f)); bd = fminf(bd, cone(b, V(.0f, .015f, .01f), V(.01f, .060f, .012f), .003f, .002f)); if (bd < d) { d = bd; part = 1; } return d * .75f; }
struct Cg { v3 p; int s; }; static std::vector<Cg> CG;
struct Cn { v3 p; float h; }; static std::vector<Cn> CN;
static void mk() { if (!CG.empty()) return; for (int i = 0; i < 44; i++) { float x = (h1(i, 1) * 2 - 1) * 3.0f, z = 5.4f + 7.4f * h1(i, 2), top = VC + sqrtf(VR * VR - x * x), y = top - .5f - 1.9f * powf(h1(i, 3), 1.3f); if (fabsf(x) < 1.05f && z > 8 && y < 4.1f) y = 4.1f + .4f * h1(i, 4); bool ok = true; for (auto &c : CG) if (len(V(c.p.x - x, c.p.y - y, (c.p.z - z) * .6f)) < .42f) ok = false; if (ok) CG.push_back({V(x, y, z), i}); }
  for (int r = 0; r < 3; r++) for (int i = 0; i < 13; i++) { float x = -2.0f + .334f * i + .07f * (h1(i, r) - .5f), y = FY + .82f + .42f * r; if (fabsf(x) < .55f && r > 1) continue; float z = AZC + sqrtf(fmaxf(0, sq(AR_ - .28f) - x * x)) - .02f; if (h1(i, r, 5) < .14f) continue; CN.push_back({V(x, y, z), .05f + .15f * h1(i, r, 2)}); } }
static struct Init { Init() { mk(); } } init_;
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt; float al;   // left, a hewn pier with two candles on its ledge; a cage near our heads at the right
    float w = box(p - V(-3.42f, 1.5f, 3.6f), V(.62f, 2.6f, .5f), .1f); w = smax(w, -box(p - V(-2.85f, 1.92f, 3.3f), V(.30f, .30f, .32f), .06f), .05f); if (w > .3f) put(h, w - .1f, M + ROCK); else { float e; put(h, (w - rockOut(p * 1.3f, e) * .55f) * .75f, M + ROCK); } { v3 q = p - V(-2.93f, 1.64f, 3.30f); if (len(q) < .5f) { put(h, candle(q, .15f, .028f, 1, pt), M + (pt ? FLAME : WAX)); int p2; float c = candle(q - V(.12f, 0, .05f), .07f, .026f, 4, p2); put(h, c, M + (p2 ? FLAME : WAX)); } else put(h, len(q) - .35f, M + WAX); }
    static const float C[][4] = {{2.55f, 2.26f, 3.7f, 3}, {3.05f, 1.92f, 3.9f, 7}, {2.12f, 2.64f, 4.0f, 9}}; for (auto &c : C) { v3 q = p - V(c[0], c[1], c[2]); if (len(q) > .5f) put(h, len(q) - .3f, M + CAGE); else { float d = cage(q, (int)c[3], pt); put(h, d, M + (pt ? BIRD : CAGE)); } put(h, chain(p, V(c[0], 3.6f, c[2]), V(c[0], c[1] + .21f, c[2]), .022f, .0045f, 0), M + IRON); } (void)al;
    if (VIS == 4) return h; }
  if (VIS & 1) { WS w = wall(p); float a = w.a; if (a > .6f) put(h, a - .32f, ROCK); else { float e; v3 q = onto([](v3 k) { return wall(k).a; }, p, a); float d = a - rockOut(q, e) + .03f; if (p.z > 16.5f) d = smax(d, -nich(p), .04f); put(h, d * .8f, ROCK); }
    // ribs left standing across the vault, and the ring of the chancel arch
    { float r = len2(p.x, p.y - VC); for (float z : {6.45f, 9.35f, 12.25f}) { float dz = fabsf(p.z - z); if (dz > .9f) { put(h, dz - .4f, ROCK); continue; } float rb = smax(smax(VR - .24f - r, fabsf(p.x) - NW - .1f, .05f), dz - .24f, .06f); float pl = smax(NW - .20f - fabsf(p.x), dz - .24f, .06f); float d = p.y > VS ? rb : pl; if (p.y > VS - .28f && p.y < VS + .04f) d = fminf(d, smax(NW - .32f - fabsf(p.x), dz - .33f, .04f)); put(h, (d - .02f * ns(p * 3.f) - .008f * ns(p * 9.f)) * .8f, ROCK); }
      float ar = archRound(p.x, p.y, 2.02f, 2.55f), rg = fmaxf(fmaxf(-ar, ar - .30f), fabsf(p.z - CZ) - .10f); put(h, (rg - .015f * ns(p * 4.f)) * .85f, ROCK); }
    // ledges of candles in the apse; the altar; the saint
    if (p.z > CZ - .4f) { float r = len2(p.x, fmaxf(p.z - AZC, 0)); for (int k = 0; k < 3; k++) { float y = FY + .82f + .42f * k; put(h, (smax(AR_ - .42f - r, fabsf(p.y - y + .07f) - .07f, .03f) - .015f * ns(p * 5.f)) * .8f, ROCK); if (p.z < AZC) break; }
      v3 q = p - V(0, FY, AZC + .55f); put(h, box(q - V(0, .44f, 0), V(.82f, .44f, .30f), .02f), ALTAR); put(h, box(q - V(0, .92f, 0), V(.93f, .05f, .37f), .015f), ALTAR); float t = sat((.97f - q.y) / .6f), fd = .02f * sinf(q.x * 23 + 1.3f * sinf(q.x * 6)) * (.2f + t); put(h, fmaxf(fabsf(q.z + .385f + fd) - .009f, fmaxf(fabsf(q.x) - .87f, fmaxf(q.y - .98f, .42f + .03f * fabsf(sinf(q.x * 19)) - q.y))) * .7f, CLOTHA); put(h, box(q - V(0, .982f, 0), V(.88f, .010f, .38f), .006f), CLOTHA);
      put(h, fminf(box(q - V(0, 1.27f, .05f), V(.020f, .26f, .016f), .004f), box(q - V(0, 1.36f, .05f), V(.13f, .018f, .014f), .004f)), GILT);
      { v3 k = p - V(0, 2.37f, 17.42f); float bd = len(k - V(0, .35f, 0)) - .6f; if (bd > .2f) put(h, bd, GILT); else { float b = cone(k, V(0, .03f, 0), V(0, .46f, 0), .125f, .075f); b = smin(b, len(k - V(0, .62f, 0)) - .068f, .03f); b = smin(b, cone(k, V(-.09f, .40f, 0), V(.02f, .33f, -.12f), .035f, .028f), .03f); b = smin(b, cone(k, V(.09f, .40f, 0), V(.0f, .33f, -.12f), .035f, .028f), .03f); b += .006f * sinf(atan2f(k.z, k.x) * 14) * ss(.4f, .1f, k.y); b = fminf(b, fmaxf(fabsf(len2(k.x, k.y - .63f) - .115f) - .012f, fabsf(k.z - .05f) - .008f)); put(h, b * .85f, GILT); } }
      for (auto &c : CN) { v3 k = p - c.p; float b = len(k) - .28f; if (b > .15f) { put(h, b, WAX); continue; } int pt; float d = candle(k, c.h, .026f, c.p.x * 9, pt); put(h, d, pt ? FLAME : WAX); } for (float x : {-.62f, .62f}) { v3 k = q - V(x, .99f, .05f); if (len(k) < .7f) { int pt; float d = candle(k, .30f, .030f, x * 5, pt); put(h, d, pt ? FLAME : WAX); } } }
    // what each chain hangs from: an iron rose let into the vault, and an eye under it. (Without one a chain began halfway up a lit wall, in nothing.) The cages not named here are no longer hung: room_hang.py, DROP
    if (p.y > 3.6f) { static const int N[] = {3, 4, 5, 6, 11, 12, 15, 19, 20, 25, 26, 27, 29, 33, 34, 37}; for (int i : N) { if (i >= (int)CG.size()) continue; auto &c = CG[i]; float top = VC + sqrtf(VR * VR - c.p.x * c.p.x), sl = c.p.x / VR; v3 q = rotZ(p - V(c.p.x, top, c.p.z), -asinf(clampf(sl, -.95f, .95f))); if (len(q) > .4f) { put(h, len(q) - .25f, STAPLE); continue; }
        float r = len2(q.x, q.z), d = fmaxf(r - .088f - .010f * cosf(atan2f(q.z, q.x) * 6.f), fabsf(q.y + .012f) - .026f); v3 k = p - V(c.p.x, top, c.p.z); d = fminf(d, len2(len2(k.x, k.y + .072f) - .040f, k.z) - .012f); put(h, d * .8f, STAPLE); } }
    // floor: rock trodden flat, flagged down the middle; three steps to the chancel
    if (p.y > .9f) put(h, p.y - .65f, FLOOR); else { Block f = paving(p.x, p.z, .80f, 1.0f, .85f, 6); float ax = fabsf(p.x); float r = .03f * ns(V(p.x * 1.4f, 1, p.z * 1.4f)) + .012f * ns(V(p.x * 5, 1, p.z * 5)) + .02f; put(h, (p.y - (ax < 2.5f ? f.out - .03f * ss(1.f, .2f, ax) : r)) * .82f, FLOOR); for (int i = 0; i < 3; i++) { float y = FY * (i + 1) / 3, z0 = CZ - .75f + .34f * i; put(h, (smax(z0 - p.z + .02f * ns(V(p.x * 3, i, 1)), p.y - y + .025f * ss(.8f, .1f, ax), .03f) - .006f * ns(p * 8.f)) * .85f, STEPS); } }
    // offerings on the piers: lamps on nails, prayer slips
    for (int i = 0; i < 4; i++) { static const float L[][3] = {{-3.32f, 1.72f, 6.45f}, {3.32f, 1.62f, 6.45f}, {-3.32f, 1.80f, 9.35f}, {3.32f, 1.75f, 9.35f}}; float s = L[i][0] < 0 ? 1.f : -1.f; v3 q = p - V(L[i][0] + s * .11f, L[i][1], L[i][2]); if (len(q) > .8f) { put(h, len(q) - .55f, IRON); continue; } int pt; float d = lantern(q, pt); put(h, d * .9f, pt == 1 ? HORN : IRON); put(h, cone(q, V(-s * .14f, .02f, 0), V(.02f * s, .0f, 0), .007f, .006f), IRON); if (i != 1) for (int j = 0; j < 4; j++) { v3 k = q - V(-s * .105f, -.42f - .06f * h1(i, j), -.17f + .115f * j); put(h, fmaxf(fabsf(k.x + .02f * sinf(k.y * 14 + j)) - .003f, fmaxf(fabsf(k.z) - .036f, fabsf(k.y) - .10f)) * .7f, PAPER); } }
  }
  if (VIS & 2) { const int M = 1000; int pt; float al;
    if (p.y > 1.6f) for (auto &c : CG) { float dx = p.x - c.p.x, dz = p.z - c.p.z, r2 = dx * dx + dz * dz; if (r2 > .36f || p.y < c.p.y - .5f) { put(h, r2 > .36f ? sqrtf(r2) - .35f : c.p.y - .25f - p.y, M + CAGE); continue; } v3 q = p - c.p; if (q.y < .32f) { float d = cage(q, c.s, pt); put(h, d, M + (pt ? BIRD : CAGE)); } float top = VC + sqrtf(VR * VR - c.p.x * c.p.x) + .05f; put(h, chain(p, V(c.p.x, top, c.p.z), c.p + V(0, .21f, 0), .024f, .005f, 0), M + IRON); } else put(h, 1.9f - p.y, M + CAGE);
    // the lamp-crown: an iron hoop of candles on three chains
    { v3 c = V(0, 3.02f, 11.4f), q = p - c; float bd = box(q - V(0, .1f, 0), V(.95f, .4f, .95f)); if (bd > .3f) put(h, bd, M + IRON); else { float r = len2(q.x, q.z), a = atan2f(q.z, q.x); float d = fmaxf(fabsf(r - .78f) - .014f, fabsf(q.y) - .055f); d = fminf(d, fmaxf(fabsf(fabsf(q.x * .7071f + q.z * .7071f)) - .010f, fmaxf(fabsf(q.y) - .02f, r - .78f))); put(h, d, M + IRON); float s = (fr(a * 12 / 6.283f) - .5f) * 6.283f / 12; int i = (int)floorf(a * 12 / 6.283f); v3 k = V(r * sinf(s), q.y - .06f, r * cosf(s) - .78f); put(h, fmaxf(len2(k.x, k.z) - .045f, fabsf(k.y) - .010f), M + IRON); if (h1(i, 4) > .22f) { float cd = candle(k, .05f + .08f * h1(i, 6), .022f, i, pt); put(h, cd, M + (pt ? FLAME : WAX)); } } for (int i = 0; i < 3; i++) { float a = i * 2.094f + .5f; put(h, chain(p, V(0, 4.55f, 11.4f), c + V(cosf(a) * .78f, .05f, sinf(a) * .78f), .034f, .007f, 0), M + IRON); } put(h, chain(p, V(0, 5.5f, 11.4f), V(0, 4.55f, 11.4f), .034f, .008f, 0), M + IRON); }
    // benches, pushed to the sides
    for (int i = 0; i < 4; i++) { float s = i & 1 ? 1.f : -1.f, z = i < 2 ? 8.2f : 10.0f; v3 q = p - V(s * 2.35f, 0, z); if (len(q) > 1.5f) { put(h, len(q) - 1.1f, M + OAK); continue; } q = rotY(q, s * (.12f + .1f * i)); float d = timber(q, V(-.85f, .43f, 0), V(.85f, .43f, 0), .28f, .07f, 0, 0, i, al); for (float x : {-.62f, .62f}) d = fminf(d, box(q - V(x, .2f, 0), V(.035f, .21f, .12f), .01f)); put(h, d * .9f, M + OAK); }
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .7f, p.y * 1.1f, p.z * .6f), 4); k = .16f * ss(3.4f, 4.6f, p.y + .8f * n) * sat(.7f + n) + .008f; float g = expf(-sq((p.z - 12.f) / 4.f)); return mix3(V(.22f, .19f, .07f), V(.72f, .56f, .20f), sat(g)); }
static const Lamp LAMPS[] = {
  {{0, 2.1f, AZC + .1f}, {1.f, .78f, .46f}, 9.5f, 17, 1},                        // all the votive candles together
  {{0, 1.9f, 16.4f}, {1.f, .80f, .50f}, 5.f, 3.2f, 0},
  {{0, 3.30f, 11.0f}, {1.f, .76f, .44f}, 3.4f, 7.5f, 1},                         // the crown
  {{-3.05f, 1.7f, 6.2f}, {1.f, .72f, .42f}, 1.5f, 3.6f, 0}, {{-3.05f, 1.75f, 9.2f}, {1.f, .72f, .42f}, 1.4f, 3.2f, 0}, {{3.05f, 1.72f, 9.2f}, {1.f, .72f, .42f}, 1.4f, 3.2f, 0},
  {{-5.8f, 1.9f, 7.6f}, {1.f, .72f, .42f}, 3.4f, 4.6f, 1}, {{5.8f, 1.9f, 8.2f}, {1.f, .72f, .42f}, 3.4f, 4.6f, 1}, {{5.8f, 1.8f, 11.0f}, {1.f, .72f, .42f}, 2.6f, 4.f, 1},   // candles in the aisles, out of our sight
  {{-2.7f, 1.95f, 3.0f}, {1.f, .72f, .42f}, 1.5f, 3.5f, 0}, {{.8f, 2.4f, 3.0f}, {.70f, .68f, .60f}, .8f, 11, 0},
};
#define NLAMP 11
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n1 = ns(p * 1.1f), n2 = fbm(p * 4.f, 3);
  switch (s.id) {
    case ROCK: { v3 q = id0 >= 2000 ? p * 1.3f : onto([](v3 k) { return wall(k).a; }, p, wall(p).a); Bed b = strata(q, BEDS, .1f); v3 c = mix3(hex(0x5a4f3e), hex(0x8a7a5e), h1(b.i, 5)); c = mix3(c, hex(0x74583a), .5f * ss(-.1f, .6f, n1)); s.al = c * (1 + .22f * n2) * (.9f + .2f * b.h); s.ln = .6f * ss(.016f, .005f, b.edge);
      Vo v = voro(q * 2.1f); float an = v.r * 3.1f + .6f, u = dot(p, V(cosf(an), sinf(an) * .8f, cosf(an) * .6f)) * 15 + .8f * n1, w = fabsf(fr(u) - .5f); s.ln = fmaxf(s.ln, .38f * ss(.10f, .03f, w) * ss(.04f, .16f, v.b - v.a) * ss(-.35f, .1f, ns(p * 1.7f)) * ss(.016f, .008f, s.px));   // the picks, patch by patch
      float su = ss(.10f, .0f, b.edge) * ss(.0f, .5f, ns(p * .9f + V(4, 0, 0))); s.al = mix3(s.al, hex(0xb09a3c), .5f * su); if (p.z > CZ + .5f || id0 >= 2000) { float so = ss(-.1f, .5f, ns(V(p.x * 3.f, p.y * .4f, p.z * 3))) * ss(1.2f, 2.4f, p.y); s.al = s.al * (1 - .6f * so); } s.wet = .25f; s.gl = 16; break; }
    case FLOOR: { if (fabsf(p.x) < 2.5f) stoneSurf(s, paving(p.x, p.z, .80f, 1.0f, .85f, 6), p, hex(0x544a3a), hex(0x7a6c54), hex(0x6e5636), -9, 0, -9); else { s.al = mix3(hex(0x4c4232), hex(0x6e604a), .5f + .6f * n2); s.wet = .2f; } s.al = mix3(s.al, hex(0xa8923a), .4f * ss(.35f, .7f, ns(V(p.x, 6, p.z)))); break; }
    case STEPS: case ALTAR: stoneSurf(s, Block{0, 9, .7f, .3f, 0, 0}, p, hex(0x665a46), hex(0x8e7e62), hex(0x74583a), -9, 0, -9); break;
    case OAK: woodSurf(s, p.x, p.z + p.y, hex(0x43341f), hex(0x6e573a), 0); break;
    case IRON: case STAPLE: blackIron(s, .7f); break;
    case CAGE: s.al = mix3(hex(0x6a5a30), hex(0xa8904c), .5f + .5f * ns(p * 14.f)); s.wet = .6f; break;
    case BIRD: s.al = mix3(hex(0xb09a3a), hex(0xdcc65a), .5f + .5f * ns(p * 30.f)); break;
    case WAX: waxSurf(s); s.gv = V(.28f, .16f, .05f); break;
    case FLAME: flameSurf(s, .28f); break;
    case GILT: s.al = mix3(hex(0xa07a34), hex(0xe0b854), .5f + .5f * ns(p * 14.f)); s.wet = 1; s.gl = 20; break;
    case CLOTHA: s.al = mix3(hex(0x9a8c6c), hex(0xc8ba94), .5f + .5f * fbm(p * 5.f, 3)); if (fabsf(p.y - FY - .50f) < .02f) s.al = hex(0x8a5a2a); break;
    case HORN: s.al = hex(0xffd382); s.em = V(.05f, .05f, .05f); break;
    case PAPER: { s.al = mix3(hex(0x9c8c68), hex(0xc4b48c), h1((int)floorf(p.z * 9))); float w = fr(p.y * 34); s.ln = .4f * ss(.25f, .1f, fabsf(w - .5f)) * (s.px < .01f) * ss(-.2f, .1f, ns(V(p.z * 60, floorf(p.y * 34), 1))); if (ns(p * 5.f) > .4f) s.al = s.al * .3f; break; }
  }
  s.id = id0; }
#include "main.h"
