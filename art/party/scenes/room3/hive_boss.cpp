// World X, the Venom Spires: THE HEART OF THE SPIRES (boss room, the Hive Queen). Rebuilt in real space, 2026-12-23, from its description.
// Inside the mother spire, the first one, built round the thing that was struck first: the church tower of the village on the plain. The hive
// swallowed it. Its stones still stand in here on the left, buttress, west door and string course, going up into the dark with comb built
// against them and into them. Round the hollow run the queen's galleries, tier over tier like a cathedral's, each a shelf of paper with its
// band of cells. Storm light comes down from a rent in the crown a long way up, one hard white-violet beam, onto the place that is hers;
// and into it out of the dark hangs the tower's own iron cross, the first rod, its arms run to lumps. Dead drones lie in drifts.
#include "hive_things.h"
enum { PAPER = 1, GALL, GALT, STONE, COMBT, FLOOR, IRON, CHIT, SLABF, STALK, TIER, BONEM, HATM, LITT, DARKD, NECT };
#define NEARZ 2.6f
#define MIDRECT 330, 270, 1100, 430
#define FARZ 48.f
#define STEP .66f
#define SUN_DIR V(-.46f, 1, .10f)
#define SUN_TOP 12.5f
#define SUN_SOFT 14.f
#define SUNHIT(p) (gobo(p) > .01f)
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 7.f
#define SHAFT_Z1 16.5f
#define GBOX -12.f, 20.f, -.4f, 13.6f, 2.8f, 30.4f
#define GCELL .10f
static const float CX0 = 4.6f, CZ0 = 13.6f, WR = 16.f, BX = 4.9f, BZ = 10.8f;       // the hollow; where the beam comes down
static const float TX1 = -3.3f, TX0 = -11.f, TZ = 13.2f;                               // the tower: its right corner, its left, its west face
static const float GY[] = {3.1f, 6.1f, 9.3f};                                          // the galleries
static void setup() {}
static float gobo(v3 p) { float x = p.x + .46f * p.y - BX, z = p.z - .10f * p.y - BZ, a = atan2f(z, x), r = len2(x, z) / (1.75f + .35f * ns(V(cosf(a) * 2, sinf(a) * 2, 1)) + .22f * ns(V(cosf(a) * 6, sinf(a) * 6, 2))); return ss(1.10f, .84f, r); }
static float tower(v3 p, int &k, float &u) { float fx = p.x - TX1, fz = TZ - p.z; float d = fmaxf(fx, fz); d = fmaxf(d, TX0 - p.x); k = fz > fx ? 0 : 1; u = k ? p.z : p.x; float bt = box(V(p.x - TX1 + .45f, 0, p.z - TZ - .15f), V(.62f, 9, .62f)) + .28f * ss(4.4f, 5.2f, p.y) + .30f * ss(8.f, 8.8f, p.y); if (bt < d) { d = bt; k = fabsf(p.x - TX1 + .45f) > fabsf(p.z - TZ - .15f) ? 3 : 2; u = k == 3 ? p.z : p.x; } return d; }
static float doorF(v3 p) { return archRound(p.x + 6.55f, p.y, 1.02f, 1.75f); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // left, the foot of the tower's other buttress. Overhead at the left, the edge of a tier. Right, a paper stalk with the rod's guy iron in it
    { float d = box(p - V(-3.95f, 1.5f, 3.8f), V(.75f, 2.8f, .55f), .04f); d = fminf(d, box(p - V(-3.95f, .1f, 3.8f), V(.88f, .42f, .68f), .05f)); if (d < .2f) { Block b = ashlar(fabsf(p.x + 3.95f) > .74f ? p.z : p.x, p.y, .38f, .75f, .8f, 3); d -= b.out; } put(h, d * .85f, M + STONE); }
    { v3 q = p - V(-1.6f, 2.92f, 4.2f); float e = -q.x * .55f + q.z * .8f - .2f - .95f * sat((.30f - q.y) / .46f) * (.65f + .7f * h1((int)floorf((p.x + .3f * p.z) / .105f), 7)) + .07f * ns(V(p.x * 12.f, p.y * 14.f, 6)) + .18f * ns(V(p.x * 1.5f, 1, p.z)) + .10f * ns(V(p.x * 4.4f, 1, 5)); float und = -q.y - .16f; Hx c = cells(p.x, p.z, .21f, 9); float d = fmaxf(fmaxf(und - cellOut(c, .21f, .5f) - .02f, -e), fmaxf(q.y - .35f, fabsf(p.x + 2.f) - 2.35f - .55f * ns(V(p.z * 1.6f + p.y * .8f, 1, 3)) - .30f * ns(V(p.z * 4.5f, p.y * 5.5f, 5)) - .10f * ns(V(p.z * 13.f, p.y * 15.f, 5)) - 2.1f * (q.y + .02f)));   /* broken off, not sawn */ put(h, p.z < 5.2f ? d * .7f : 9.f, M + TIER); }
    { float r = len2(p.x - 3.62f - .06f * sinf(p.y * 1.7f), p.z - 3.7f), a = atan2f(p.x - 3.62f, 3.7f - p.z), R = .24f + .25f * sq(sat(1 - p.y / 1.1f)) + .22f * sq(sat((p.y - 1.9f) / 1.3f)); put(h, (r - R - paper(a * R, p.y, .12f, 5).out) * .75f, M + STALK); put(h, cone(p, V(3.0f, -.1f, 3.5f), V(4.3f, 3.6f, 3.8f), .026f, .026f), M + IRON); }
    if (VIS == 4) return h; }
  if (VIS & 1) { float x = p.x - CX0, z = p.z - CZ0, r = len2(x, z), an = atan2f(x, z), a = WR - r, u = an * WR;
    // the hollow's wall, its galleries
    if (a > 2.2f) put(h, a - 1.7f, PAPER); else { float o = paper(u, p.y, .42f, 7).out * 1.6f + .12f * ns(V(u * .5f, p.y * .5f, 2)); float d = a - o; int id = PAPER; for (int g = 0; g < 3; g++) { float y = p.y - GY[g] - .10f * sinf(an * 5 + g * 2), dep = .95f - .08f * g; float sh = smax(a - dep - .10f * ns(V(u * .8f, g, 1)) - .05f * fabsf(sinf(u * 2.1f)), fabsf(y) - .13f - .10f * ss(dep, 0, a), .06f); if (sh < d) { d = sh; id = GALT; } float bw = .62f; if (fabsf(y + .13f + bw) < bw + .2f) { Hx c = cells(u, p.y, .36f, 3 + g); float bd = fmaxf(a - .30f - cellOut(c, .36f, .70f), fabsf(y + .13f + bw) - bw); if (bd < d) { d = bd; id = GALL; } } } put(h, d * .7f, id); }
    // the tower
    { int k; float tu, d = tower(p, k, tu); if (d > .5f) put(h, d - .3f, STONE); else { Block b = ashlar(tu, p.y, .40f, .78f, .85f, 11 + k); float o = b.out + .10f * ss(.70f, .64f, p.y) + .09f * expf(-sq((p.y - 4.5f) / .07f)); d -= o; if (k == 0) { float dr = doorF(p); d = smax(d, -fmaxf(dr, -.0f - fabsf(p.z - TZ) * 0), .04f); d = fmaxf(d, -9.f); float l = fmaxf(archRound(p.x + 6.5f, p.y - 5.4f, .55f, 1.7f), 5.4f - p.y); d = smax(d, -l, .05f); float rg = fmaxf(fmaxf(-dr, dr - .40f), fabsf(p.z - TZ) - .11f); if (rg < .25f) { Block v = voussoir(p.y < 1.75f ? p.y + 4 * (p.x > -6.55f) : 9 + atan2f(p.x + 6.55f, p.y - 1.75f) * 1.02f, dr + .001f, .40f, 2.7f, .7f, 5); put(h, (rg - v.out) * .85f, STONE); } if (dr < .1f && p.z < TZ + 1.2f) { Hx c = cells(p.x, p.y, .27f, 6); put(h, fmaxf(TZ + .16f - p.z - cellOut(c, .27f, .8f), dr - .02f) * .7f, COMBT); } put(h, fmaxf(TZ + .9f - p.z, l), DARKD); } put(h, d * .85f, STONE);
        // comb the hive built on it, up the corner and over the string course
        float cu = k == 0 || k == 2 ? p.x - TX1 : -(p.z - TZ); float cm = .55f + .9f * ns(V(cu * .7f, p.y * .55f, 3)) - .55f * fabsf(cu + .2f) + .25f * ss(3.f, 1.f, p.y); if (cm > -.1f) { Hx c = cells(tu, p.y, .27f, 9); put(h, fmaxf(tower(p, k, tu) - .17f - cellOut(c, .27f, .72f), -cm * .8f) * .68f, COMBT); } } }
    // the cross: the first rod
    { v3 q = p - V(5.05f, 0, 13.4f); q.x -= .05f * sinf(p.y * 1.7f); float rr = len2(q.x, q.z); float d = fmaxf(rr - .085f - .03f * expf(-sq((fr(p.y / 1.4f) - .5f) / .10f)), 2.35f - p.y); { v3 b = rotZ(q - V(0, 5.38f, 0), -.03f); d = fminf(d, box(b, V(1.22f, .085f, .05f), .015f)); for (float s : {-1.f, 1.f}) { v3 e = b - V(s * 1.26f, 0, 0); d = fminf(d, fminf(box(e, V(.07f, .19f, .055f), .02f), box(rotZ(e - V(s * .12f, 0, 0), .785f), V(.075f, .075f, .05f), .015f))); d = fminf(d, cone(b, V(s * .10f, .0f, 0), V(s * .42f, -.40f, 0), .035f, .025f)); } d = fminf(d, box(b, V(.17f, .17f, .075f), .02f)); }   /* a church's iron cross: bars, collars, braces */ for (int i = 0; i < 7; i++) { float x = -1.1f + .36f * i + .1f * h1(i, 3), l = .16f + .5f * h1(i, 4); d = smin(d, cone(q, V(x, 5.32f, -.03f), V(x + .02f, 5.32f - l, -.03f), .040f, .012f), .05f); } d = smin(d, cone(q, V(.0f, 2.75f, 0), V(.02f, 2.05f, 0), .10f, .015f), .08f); put(h, (d - .012f * ns(q * 5.f)) * .85f, IRON); put(h, rope(p, V(5.3f, 5.4f, 13.4f), V(14.5f, 7.6f, 21.f), .03f, .9f), IRON); }
    // the church's floor under the litter
    if (p.y > 1.4f) put(h, p.y - 1.f, FLOOR); else { Block f = paving(p.x, p.z, 1.0f, 1.35f, .9f, 6); float li = .09f * ss(.25f, .75f, ns(V(p.x * .5f, 5, p.z * .5f)) + .6f * ss(2.4f, .6f, a) + .5f * ss(1.6f, .3f, len2(p.x - TX1 + 1.f, fmaxf(0, TZ - p.z)))) - .045f + .012f * ns(p * 9.f) + (PX < .03f ? .012f * ns(p * 23.f) : 0); put(h, (p.y - fmaxf(f.out, li)) * .8f, li > f.out ? LITT : FLOOR); } }
  if (VIS & 2) { const int M = 1000;
    // drifts of dead drones
    { static const float D[][3] = {{-2.9f, 9.6f, 1.f}, {1.35f, 12.2f, .8f}}; for (auto &g : D) { v3 q = p - V(g[0], 0, g[1]); float bd = len(q - V(0, .2f, 0)) - 1.35f * g[2]; if (bd > .3f) { put(h, bd, M + CHIT); continue; } for (int i = 0; i < 13; i++) { float a = i * 2.4f, r = .85f * g[2] * sqrtf(h1(i, (int)(g[0] * 5))), y = .12f + .30f * g[2] * (1 - r / g[2]) * (1 - r / g[2]); v3 k = q - V(cosf(a) * r, y, sinf(a) * r * .7f); if (len(k) > .8f) continue; k = rotY(rotX(k, 1.6f + 1.8f * h1(i, 5)), h1(i, 6) * 6.28f); put(h, drone(k, .46f + .14f * h1(i, 7)), M + CHIT); } put(h, (p.y - .24f * g[2] * expf(-dot(q, q) / (.4f * g[2])) + .03f - .02f * ns(q * 8.f)) * .7f, M + LITT); } }
    { v3 q = p - V(2.0f, .13f, 8.9f); float bd = len(q) - 1.2f; if (bd > .3f) put(h, bd, M + SLABF); else put(h, (box(rotZ(rotY(q, -.25f), .10f), V(.80f, .09f, .50f), .025f) + .02f * fmaxf(0, ns(q * 3.f)) + .008f * ns(q * 8.f)) * .85f, M + SLABF); }
    { v3 q = p - V(-.35f, .05f, 8.6f); float r = len2(q.x, q.z); put(h, len(q) > .6f ? len(q) - .4f : fminf(fmaxf(fabsf(q.y - .015f - .12f * r * r - .02f * sinf(3 * atan2f(q.z, q.x))) - .011f, r - .27f), fmaxf(ell(q - V(0, .04f, 0), V(.125f, .13f, .125f)), -q.y)) * .7f, M + HATM); }
    put(h, len(p - V(.55f, .02f, 9.3f)) > .5f ? len(p - V(.55f, .02f, 9.3f)) - .3f : skull(rotY(rotZ(p - V(.55f, .02f, 9.3f), .2f), .4f)), M + BONEM); put(h, bone(p, V(.8f, .05f, 9.0f), V(1.15f, .06f, 9.25f), .018f), M + BONEM); put(h, bone(p, V(.2f, .05f, 9.55f), V(.62f, .07f, 9.7f), .018f), M + BONEM);
    { int np; float nd = nectarPot(rotZ(p - V(-1.35f, .05f, 9.9f), -.3f), .17f, 3, np); put(h, nd, M + (np ? NECT : HATM)); }
  }
  return h; }
static float shaftat(v3 p) { float x = p.x + .46f * p.y, z = p.z - .10f * p.y; return .66f + .50f * ns(V(x * 1.5f, 1, z * 1.5f)) + .25f * ns(V(x * 4.f, 2, z * 4.f)); }      // streaks that run with the beam
static const Lamp LAMPS[] = {
  {{4.7f, 1.1f, 10.4f}, {.86f, .82f, 1.0f}, 6.0f, 15, 1},                          // the beam, thrown back off her floor
  {{4.4f, 7.6f, 14.6f}, {.74f, .70f, .92f}, 3.2f, 13, 1},                          // and off the galleries it passes
  {{-1.9f, 2.2f, 8.6f}, {.70f, .72f, .74f}, 1.6f, 8.5f, 1}, {{-.6f, 2.4f, 3.0f}, {.68f, .66f, .68f}, .9f, 14, 0}, {{14.f, 3.f, 15.f}, {.58f, .70f, .46f}, 2.4f, 10, 0},
};
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float x = p.x - CX0, z = p.z - CZ0, an = atan2f(x, z), u = an * WR; const v3 DK = V(.80f, .76f, .80f);
  switch (s.id) {
    case PAPER: paperSurf(s, paper(u, p.y, .42f, 7), u, p.y, .42f); s.al = s.al * DK; break;
    case GALT: paperSurf(s, paper(u, p.y, .10f, 2), u, p.y, .10f); s.al = s.al * DK * 1.1f; break;
    case GALL: { int g = p.y < 4.2f ? 0 : p.y < 7.4f ? 1 : 2; cellSurf(s, cells(u, p.y, .36f, 3 + g), .36f, .70f); s.al = s.al * .95f; break; }
    case STALK: { float a = atan2f(p.x - 3.62f, 3.7f - p.z) * .24f; paperSurf(s, paper(a, p.y, .12f, 5), a, p.y, .12f); break; }
    case TIER: cellSurf(s, cells(p.x, p.z, .21f, 9), .21f, .5f); break;
    case STONE: { Block b; if (id0 >= 2000) b = ashlar(fabsf(p.x + 3.95f) > .74f ? p.z : p.x, p.y, .38f, .75f, .8f, 3); else { int k; float tu; tower(p, k, tu); b = ashlar(tu, p.y, .40f, .78f, .85f, 11 + k); float dr = doorF(p); if (k == 0 && dr > -.02f && dr < .40f) b = voussoir(p.y < 1.75f ? p.y + 4 * (p.x > -6.55f) : 9 + atan2f(p.x + 6.55f, p.y - 1.75f) * 1.02f, dr + .001f, .40f, 2.7f, .7f, 5); } stoneSurf(s, b, p, hex(0x4c4a50), hex(0x7e7a7c), hex(0x6a6058), .5f, 0, -9); s.wet *= .6f; if (id0 < 1000) burned(s, strike(p.x + p.z * .5f + 1.6f - TZ * .5f + 1.8f, (p.y - 9.2f) * .42f, 3.6f, 5)); break; }
    case COMBT: { int k; float tu; tower(p, k, tu); bool dr = doorF(p) < .02f && k == 0; if (dr) cellSurf(s, cells(p.x, p.y, .27f, 6), .27f, .8f); else cellSurf(s, cells(tu, p.y, .27f, 9), .27f, .72f); break; }
    case FLOOR: { Block f = paving(p.x, p.z, 1.0f, 1.35f, .9f, 6); stoneSurf(s, f, p, hex(0x46444a), hex(0x767276), hex(0x625850), -9, 0, -9); s.wet = .55f; s.gl = 26; burned(s, strike(p.x - 5.f, (p.z - 11.6f) * 1.2f, 3.4f, 8)); break; }
    case SLABF: { stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x545258), hex(0x8a8688), hex(0x6a6058), -9, 0, -9); v3 q = rotZ(rotY(p - V(2.0f, .13f, 8.9f), -.25f), .10f); float c = fminf(fmaxf(fabsf(q.z) - .018f, fabsf(q.x) - .58f), fmaxf(fabsf(q.x - .22f) - .018f, fabsf(q.z) - .27f)); if (q.y > .05f) s.ln = fmaxf(s.ln, .8f * ss(.012f, -.002f, c)); break; }
    case LITT: { float n = fbm(p * 5.f, 3); s.al = mix3(hex(0x2c2826), hex(0x5e564c), .5f + .7f * n); Vo v = voro(p * 11.f); if (v.r > .86f && v.a < .3f) s.al = hex(0x18161a); float l = fr(p.x * 9 + 2 * ns(p * 3.f)); s.ln = .3f * ss(.08f, .02f, fminf(l, 1 - l)) * ss(0, .3f, ns(p * 5.f)) * (s.px < .015f); s.wet = .2f; break; }
    case IRON: blackIron(s, .5f); if (id0 < 1000) { burned(s, .62f * ss(.30f, .62f, ns(p * 2.6f))); if (p.y < 5.36f && p.y > 1.9f && len2(p.x - 5.05f, p.z - 13.4f) > .11f + (p.y < 2.8f ? -.2f : 0)) { s.al = mix3(hex(0x5a3c18), hex(0xa87c34), .5f + .5f * ns(p * 9.f)); s.wet = 1; s.gl = 50; } } break;
    case CHIT: chitin(s); break; case BONEM: boneSurf(s, .75f); break; case HATM: s.al = mix3(hex(0x4a4036), hex(0x6e6252), .5f + .5f * ns(p * 14.f)); break;
    case NECT: s.al = mix3(hex(0x4c7c20), hex(0x9ed44c), .5f + .5f * ns(p * 6.f)); s.gv = V(.06f, .16f, .01f); s.wet = 1; s.gl = 70; break;
    case DARKD: s.al = hex(0x0c0b0e); break;
  }
  s.id = id0; }
#include "main.h"
