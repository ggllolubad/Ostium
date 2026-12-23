// World VI, the Stormwrack Coast: THE FALSE LIGHT. Rebuilt in real space, 2026-12-23.
// The gallery of the wreckers' lighthouse, at night. Behind the company the lantern burns: a stone drum with the keeper's door, over it the
// glazing in iron lozenges, and inside the great lens, ring on ring of glass, blazing yellow. Its beams go out left and right into the
// rain. The gallery is a round of wet slabs with an iron rail; the storm has torn the rail open toward us. Far below is the reef, and a
// ship that has believed the light. This lamp is the only light there is.
#include "coast.h"
enum { WALL = 1, WATER, FLOOR, IRON, LENS, COPPER, DOOR, SEA_, SKY, REEF, SHIPB, ROPE_, WOODM, BRONZE, BRASS, LAMPG, KERB };
#define WATER_ID 2
#define SKY_ID 9
#define NEARZ 2.3f
#define STEP .8f
#define FARZ 260.f
#define GBOX -7.2f, 7.2f, -.5f, 6.6f, 2.4f, 17.f
#define GCELL .05f
#define SUN_DIR V(-.3f, 1, .2f)
#define SUN_TOP 8.f
#define SUN_SOFT 4.f
#define VOLUME
#define VOL_Z0 6.f
#define VOL_Z1 15.f
static const float CZ = 9.9f, R0 = 2.0f, HB = 2.25f, HG = 4.25f, RG = 6.1f, DOORA = .20f;      // the lantern's middle, its radius, the drum's and the glass's height, the gallery's radius, where the door is
static void setup() {}
static float beam(v3 p) { float x = fabsf(p.x), y = p.y - 3.2f, z = p.z - CZ; if (x < R0 * .9f) return 0; float w = .30f + .050f * x, d = .50f + .11f * x; return expf(-sq(y / w) * 1.6f - sq(z / d) * 1.4f) * expf(-(x - R0) * .10f); }
static v3 volume(v3 p, float &k) { float b = beam(p); float hz = .5f + .5f * ns(p * V(.7f, 1.6f, .7f)); k = .52f * b * (.65f + .5f * hz) + .010f * expf(-sq((len(V(p.x, p.y - 3.2f, p.z - CZ)) - 1.8f) / 2.2f)); return mix3(V(.98f, .80f, .42f), V(1, .92f, .66f), b); }
static float railAt(v3 p, float r, float a, bool fore) { float w = .05f * sinf(a * 7) * 0, d = 9; for (float y : {.55f, 1.04f}) d = fminf(d, len2(r - RG + .16f + w, p.y - y) - (y > 1 ? .032f : .022f)); float s = fr(a * 11.f) - .5f, X = r * sinf(s / 11.f); d = fminf(d, fmaxf(len2(X, r - RG + .16f) - .026f, fmaxf(p.y - 1.06f, .02f - p.y))); d = fminf(d, len(V(X, p.y - 1.10f, r - RG + .16f)) - .05f); (void)fore; return d; }
static H map(v3 p) { H h = {99, 0}; float X = p.x, Z = p.z - CZ, r = len2(X, Z), a = atan2f(X, -Z);      // a: 0 toward us
  if (VIS & 4) { const int M = 2000;   // the near rail went over in the storm: only its posts are left, sheared under knee height, and a length of it lies where it fell (nothing in front may cover the people on the stage)
    if (p.z < 5.2f) { float d = r > RG - .8f && r < RG + .5f ? railAt(p, r, a, true) : fmaxf(fabsf(r - RG) - .4f, .1f); float s = fr(a * 11.f) - .5f; int k = (int)floorf(a * 11.f); (void)s; d = fmaxf(d, (p.y - .24f - .16f * h1(k, 3) - .03f * ns(V(p.x * 30, k, p.z * 30))) * .8f); put(h, d * .85f, M + IRON); } else put(h, p.z - 5.1f, M + IRON);
    static const v3 F[] = {{-3.05f, .06f, 4.75f}, {-2.35f, .045f, 4.45f}, {-1.55f, .05f, 4.32f}, {-.95f, .13f, 4.38f}}; float f = 9; for (int i = 0; i < 3; i++) f = smin(f, cone(p, F[i], F[i + 1], .031f, .031f), .01f); for (int i = 0; i < 3; i++) { v3 b = V(-2.75f + .62f * i, .055f, 4.60f - .13f * i); f = fminf(f, cone(p, b, b + V(.12f + .1f * h1(i, 5), .02f + .05f * (i == 1), -.42f), .025f, .024f)); } put(h, f, M + IRON);
    { v3 q = p - V(2.55f, .03f, 4.45f); float r2 = len2(q.x, q.z), d = 9; for (int i = 0; i < 3; i++) d = fminf(d, len2(r2 - .20f - .018f * i, q.y - .034f * i) - .020f); put(h, d, M + ROPE_); } return h; }
  if (VIS & 1) {
    if (r < R0 + 1.6f && p.y > -.3f) { float dr = R0 - r;   // the drum
      if (p.y < HB + .5f) { float w = fmaxf(-dr, p.y - HB); if (w > .3f) put(h, w - .12f, WALL); else { Block b = ashlar(a * R0, p.y, .42f, .72f, .6f, 5); float out = b.out + .08f * ss(.32f, .28f, p.y) + .07f * expf(-sq((p.y - HB + .10f) / .07f)); float dd = w - out, o = archRound((a - DOORA) * R0, p.y - .10f, .44f, 1.42f); dd = smax(dd, -fmaxf(o, dr - .34f), .02f); put(h, dd * .9f, WALL); put(h, fmaxf(fabsf(o - .10f) - .085f, fabsf(dr) - .07f) * .9f, KERB); if (o < .1f) { float bd = fr((a - DOORA) * R0 / .15f); put(h, fmaxf(o - .01f, fabsf(dr - .22f) - .03f + .008f * ss(.08f, .02f, fminf(bd, 1 - bd))), DOOR); for (float y : {.45f, 1.35f}) put(h, fmaxf(fmaxf(fabsf(p.y - y) - .035f, o + .02f), fabsf(dr - .18f) - .012f), IRON); } } }
      // the glazing: lozenges of iron, a sill and a head; behind it the lens on its table
      if (p.y > HB - .3f && p.y < HG + .4f) { float u = a * R0 / .62f, v = (p.y - HB) / .86f, g = fminf(fabsf(fr(u + v) - .5f), fabsf(fr(u - v) - .5f)) * .62f * .81f; put(h, fmaxf(len2(g, dr - .05f) - .021f, fmaxf(HB - p.y, p.y - HG)) * .8f, IRON); put(h, fmaxf(fabsf(p.y - HB - .02f) - .05f, fabsf(dr - .05f) - .07f), IRON); put(h, fmaxf(fabsf(p.y - HG) - .06f, fabsf(dr - .04f) - .08f), IRON);
        float y = p.y - 3.18f, t = y / .80f, prof = .74f * sqrtf(fmaxf(.05f, 1 - .42f * t * t)); float rg = fr(y / .115f + .5f) - .5f; float le = fabsf(y) < .17f ? prof + .07f * sqrtf(fmaxf(0, 1 - sq(y / .17f))) : prof + .045f * (rg * (y > 0 ? -1 : 1) + .5f); float l = fmaxf(r - le, fabsf(y) - .80f) * .6f; put(h, l, LENS); float ps = fr(a * 8 / 6.28318f) - .5f, px = r * sinf(ps * 6.28318f / 8); put(h, fmaxf(fmaxf(fabsf(px) - .022f, fabsf(r - prof - .06f) - .05f), fabsf(y) - .84f), BRASS); for (float yy : {-.84f, .84f}) put(h, fmaxf(fabsf(y - yy) - .035f, r - .66f), BRASS); put(h, fmaxf(r - .34f, fabsf(p.y - HB - .02f) - .12f), BRASS); }
      // the copper roof, gone green, and its gutter
      if (p.y > HG - .3f) { float ro = R0 + .34f - .02f, y = p.y - HG - .10f, prof = ro * powf(fmaxf(0.f, 1 - y / 1.75f), .62f); float s = fr(a * 12 / 6.28318f + .5f) - .5f; float seam = .030f * ss(.05f, .02f, fabsf(s) * r * .52f); float d = fmaxf((r - prof - seam) * .72f, -y); put(h, d, COPPER); put(h, len2(r - ro, y) - .065f, COPPER); put(h, fmaxf(r - R0 - .30f, fabsf(p.y - HG - .06f) - .04f), COPPER); } }
    else if (p.y > -.3f) put(h, r - R0 - .9f > .25f ? r - R0 - .9f : .25f, WALL);
    // the gallery: a ring of great slabs cut to the round, a kerb, and the rail
    { float slab = p.y > .5f ? p.y - .3f : 9; if (slab == 9) { int ring = r < 3.55f ? 0 : r < 4.85f ? 1 : 2; float rr = ring == 0 ? 3.55f : ring == 1 ? 4.85f : RG, r1 = ring == 0 ? R0 : ring == 1 ? 3.55f : 4.85f; float n = ring == 0 ? 11 : ring == 1 ? 16 : 21, c = a * n / 6.28318f + .37f * ring; int j = (int)floorf(c); float f = fr(c), e = fminf(fminf(f, 1 - f) * 6.28318f / n * r, fminf(rr - r, r - r1)) + .012f * ns(V(X * 6, 3, Z * 6)); float hh = h1(j, ring, 5), o = mixf(-.03f, (hh - .5f) * .022f + .02f * (h1(j, ring, 6) - .5f) * (f - .5f), ss(.004f, .028f, e)) + .003f * ns(V(X * 9, 2, Z * 9)) + .018f * ns(V(X * .7f, 4, Z * .7f)); slab = (p.y - o) * .9f; } float disc = fmaxf(slab, r - RG); put(h, disc, FLOOR); if (r < RG) put(h, fmaxf(p.y + .012f - (PX < .05f ? .0016f * ns(V(X * 5, 0, Z * 9)) : 0), r - RG + .02f), WATER); put(h, fmaxf(fabsf(r - RG + .10f) - .13f, fabsf(p.y - .03f) - .06f) * .9f, KERB); put(h, fmaxf(r - RG + .5f, fabsf(p.y + .7f) - .6f), WALL); }
    { float d = r > RG - .8f && r < RG + .6f && p.y < 1.8f ? railAt(p, r, a, false) : fmaxf(fmaxf(fabsf(r - RG) - .5f, p.y - 1.4f), .1f); d = fmaxf(d, 5.2f - p.z); put(h, d * .85f, IRON); }
    // below: the sea, the reef, and the ship coming in
    if (r > RG + .3f && p.y < 1) { float b, y = -30 + 1.4f * sea(p.x * .22f, p.z * .22f, 1.6f, {.4f, -.9f}, b); put(h, p.z > 30 ? (p.y - y) * .7f : fmaxf(p.y + 24, 1.f), SEA_); if (p.z > 60) { static const float K[5][4] = {{-62, 95, 7, 9}, {-44, 108, 5, 6}, {74, 112, 9, 10}, {58, 98, 4, 6}, {-88, 120, 8, 9}}; for (auto &k : K) { v3 q = p - V(k[0], -30, k[1]); float n = len(V(q.x, q.y * .8f, q.z)) - k[2] - 1.6f * ns(p * .35f) - .7f * ns(p * 1.1f); put(h, n * .6f, REEF); } } }
    if (p.z > 100) { v3 q = rotZ(rotY(p - V(-98.f, -29.f, 150.f), .5f), .10f); float B = len(q - V(0, 8, 0)) - 17; if (B > 2) put(h, B, SHIPB); else { static const Ship T = {9.f, 2.6f, 5.0f}; int k; float d = ship(q, T, nullptr, k); for (float x : {-4.f, 1.f, 5.5f}) { d = fminf(d, cone(q, V(x, 3, 0), V(x, 17 - fabsf(x) * .4f, 0), .22f, .12f)); for (float y : {8.f, 12.f}) { d = fminf(d, cone(q, V(x, y, -3.4f), V(x, y, 3.4f), .12f, .12f)); float bl = .8f * sqrtf(fmaxf(0, 1 - sq((q.y - y + 1.8f) / 1.8f))); d = fminf(d, fmaxf(fabsf(q.x - x - bl) - .10f, fmaxf(fabsf(q.z) - 3.f, fabsf(q.y - y + 1.8f) - 1.7f)) * .7f); } } put(h, d * .8f, SHIPB); put(h, len(q - V(-8.6f, 7.2f, 0)) - .5f, LAMPG); } } }
  if (VIS & 2) { const int M = 1000;
    // the fog bell on its bracket, left of the door
    { v3 b = V(-3.05f, 0, 8.35f); put(h, fminf(cone(p, b, b + V(.02f, 2.55f, 0), .055f, .045f), cone(p, b + V(.02f, 2.5f, 0), b + V(-.72f, 2.42f, -.02f), .036f, .03f)), M + IRON); put(h, cone(p, b + V(.02f, 1.95f, 0), b + V(-.42f, 2.42f, 0), .022f, .02f), M + IRON); v3 q = p - b - V(-.60f, 2.36f, 0); if (len(q + V(0, .3f, 0)) > .8f) put(h, len(q + V(0, .3f, 0)) - .6f, M + BRONZE); else put(h, bell(q, .58f) * .8f, M + BRONZE); put(h, rope(p, b + V(-.60f, 1.76f, 0), b + V(-.58f, .75f, .05f), .011f, 0), M + ROPE_); }
    // his oil cans, a coil of line, a keg of whale oil
    { v3 q = p - V(2.55f, .0f, 8.15f); float r2 = len2(q.x, q.z), d = fmaxf(r2 - .15f, fabsf(q.y - .17f) - .17f); d = fminf(d, fmaxf(r2 - .15f + (q.y - .34f) * .9f, fabsf(q.y - .40f) - .06f)); d = fminf(d, cone(q, V(.13f, .10f, 0), V(.34f, .42f, 0), .022f, .012f)); d = fminf(d, len2(len2(q.x + .16f, q.y - .22f) - .09f, q.z) - .011f); put(h, d * .9f, M + BRASS); }
    { v3 q = p - V(3.35f, .46f, 8.5f); int k; if (len(q) > .9f) put(h, len(q) - .72f, M + WOODM); else { v3 w = rotY(q, .8f); float d = cask(V(w.y, w.x, w.z), .27f, .32f, .42f, k); put(h, d * .8f, M + (k == 1 ? IRON : WOODM)); } }
    { v3 q = p - V(-1.55f, .035f, 7.45f); float r2 = len2(q.x, q.z), d = 9; for (int i = 0; i < 3; i++) d = fminf(d, len2(r2 - .24f - .018f * i, q.y - .038f * i) - .022f); put(h, d, M + ROPE_); } }
  return h; }
static const Lamp LAMPS[] = {
  {{0, 3.25f, 8.55f}, {1, .82f, .46f}, 4.6f, 15, 1},           // the lens, toward us
  {{-1.7f, 3.3f, 9.9f}, {1, .80f, .44f}, 1.4f, 9, 0}, {{1.7f, 3.3f, 9.9f}, {1, .80f, .44f}, 1.4f, 9, 0},
  {{0, 3.0f, 2.6f}, {.42f, .50f, .60f}, .55f, 12, 0},
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n2 = fbm(p * 4.f, 3), X = p.x, Z = p.z - CZ, r = len2(X, Z), a = atan2f(X, -Z);
  if (s.id == SKY) { v3 d = -s.v; s.al = stormSky(d, 0, .30f, .5f, .3f, .0f, hex(0x0d1116), hex(0x1a2026), hex(0x2f3539)); float u = d.x / d.z, v = d.y / d.z; float g = expf(-sq(v - .30f) / .02f) * ss(1.3f, .2f, fabsf(u)); s.al = s.al + V(.30f, .23f, .10f) * (.8f * g); s.sky = 1; return; }
  if (s.id == WALL) { Block b = ashlar(a * R0, p.y, .42f, .72f, .6f, 5); stoneSurf(s, b, V(a * R0, p.y, 1), hex(0x5a5a58), hex(0x827e74), hex(0x7a6a54), .5f, 0, -9); s.wet = .8f; }
  else if (s.id == KERB) { Block b = {0, 9, .7f, .3f, 0, 0}; stoneSurf(s, b, p, hex(0x5c5c5a), hex(0x858076), hex(0x7a6a54), .2f, 0, -9); float j = fr(a * 13.f); if (r > 4) s.ln = .6f * ss(.03f, .008f, fminf(j, 1 - j)); s.wet = .8f; }
  else if (s.id == FLOOR) { int ring = r < 3.55f ? 0 : r < 4.85f ? 1 : 2; float rr = ring == 0 ? 3.55f : ring == 1 ? 4.85f : RG, r1 = ring == 0 ? R0 : ring == 1 ? 3.55f : 4.85f, n = ring == 0 ? 11 : ring == 1 ? 16 : 21, c = a * n / 6.28318f + .37f * ring, f = fr(c), e = fminf(fminf(f, 1 - f) * 6.28318f / n * r, fminf(rr - r, r - r1)) + .012f * ns(V(X * 6, 3, Z * 6)); Block b = {0, e, h1((int)floorf(c), ring, 5), h1((int)floorf(c), ring, 7), 0, 0}; stoneSurf(s, b, p, hex(0x4d5052), hex(0x6d6d68), hex(0x6a5e4c), -9, 0, -9); s.wet = .95f; s.gl = 30;
    float q = 9; { v3 w = V(X + .25f * ns(V(X * 1.9f, 1, Z * 1.9f)), 0, Z + .25f * ns(V(X * 1.9f, 7, Z * 1.9f))); float an = atan2f(w.x - 1.5f, -(w.z + 1.3f)), dd = len2(w.x - 1.5f, w.z + 1.3f); for (int i = 0; i < 5; i++) { float ai = -.9f + .5f * i + .22f * sinf(dd * 2.3f + i * 2); q = fminf(q, fabsf(an - ai) * dd + .03f * dd); } q = dd < 3.4f ? q : 9; } float sc = ss(.16f, .02f, q); s.al = mix3(s.al, hex(0x17130f), .85f * sc); }        // where the storm ran down the roof and out over the slabs
  else if (s.id == LENS) { float y = p.y - 3.18f, f = sat(dot(s.n, s.v)), c = expf(-sq(y / .34f) - sq(p.x / .42f)); float rg = fr(y / .115f + .5f), band = ss(.25f, .75f, rg); v3 col = mix3(V(.78f, .47f, .13f), V(1, .80f, .36f), sat(.25f + .55f * f + .35f * band)); col = mix3(col, V(1, .97f, .80f), sat(1.1f * c)); s.al = col; s.em = V(.12f, .12f, .12f); s.ln = .30f * ss(.14f, .05f, fminf(rg, 1 - rg)) * (1 - c); }
  else if (s.id == COPPER) { s.al = mix3(hex(0x3f6a5c), hex(0x6a9a86), .5f + .5f * n2); float d = ss(.1f, .5f, ns(V(a * 9, p.y * .5f, 1))); s.al = mix3(s.al, hex(0x3a3128), .5f * d); float c = fabsf(a - .25f - .10f * sinf(p.y * 7)); s.al = mix3(s.al, hex(0x120f0d), .85f * ss(.07f, .02f, c)); s.wet = .8f; s.gl = 18; }
  else if (s.id == DOOR) woodSurf(s, p.y, (a - DOORA) * R0, hex(0x3f3a30), hex(0x5f5442), .15f); else if (s.id == IRON) { ironSurf(s); } else if (s.id == BRASS) { s.al = mix3(hex(0x6e5628), hex(0xa58440), .5f + .5f * n2); s.wet = 1; s.gl = 20; } else if (s.id == BRONZE) bronzeSurf(s); else if (s.id == ROPE_) ropeSurf(s); else if (s.id == WOODM) woodSurf(s, p.y, atan2f(p.z - 8.5f, p.x - 3.35f) * .3f, hex(0x4e3f30), hex(0x745d44), 0);
  else if (s.id == SEA_) { float b; sea(p.x * .22f, p.z * .22f, 1.6f, {.4f, -.9f}, b); float rf = 0; static const float K[5][3] = {{-62, 95, 10}, {-44, 108, 8}, {74, 112, 13}, {58, 98, 7}, {-88, 120, 12}}; for (auto &k : K) rf = fmaxf(rf, ss(k[2] * 1.5f, k[2] * .9f, len2(p.x - k[0], (p.z - k[1]) * .8f))); seaSurf(s, hex(0x0b1115), hex(0x1f2c31), hex(0x242c30), b, foamNet(p.x * .22f, p.z * .22f, sat(.5f * b + .9f * rf))); s.al = s.al * 1.5f; }
  else if (s.id == REEF) { s.al = hex(0x20262a) * (1 + .3f * ns(p * .8f)); s.wet = 1; } else if (s.id == SHIPB) { s.al = p.y > -20 ? hex(0x6a665a) : hex(0x2c2620); } else if (s.id == LAMPG) { s.al = V(1, .84f, .46f); s.em = V(.3f, .3f, .3f); }
  else if (s.id == WATER) { s.al = hex(0x0b0d0e); s.wet = 1; s.gl = 120; }
  s.id = id0; }
#include "main.h"
