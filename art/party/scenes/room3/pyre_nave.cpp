// World XIII, the Black Pyre: THE PENITENTS' NAVE. Rebuilt in real space, 2026-12-23, from its description.
// Down the length of the inquisition's cathedral. Clustered piers march away on both sides to the crossing, pointed arches on them, the
// vault's ribs climbing out of sight; at the end the choir burns black before the apse's tall lancets. Grey daylight falls in long shafts
// through the clerestory on the left and lies across the flags. The black fire in the aisle chapels lights nothing. Down the middle run
// the drops the penitents left. A banner of the court hangs from the first pier; high in the vault a web of the stone is simply not there.
#include "surf.h"
#include "things.h"
enum { WALL = 1, PIER, VAULTM, FLOOR, GLASS, FLAME, WOODM, IRON, CLOTHB, WAX, VOIDID, ASHM, STALL, PAPERM };
#define NEARZ 2.6f
#define MIDRECT 330, 330, 1180, 430
#define FARZ 60.f
#define STEP .74f
#define SUN_DIR V(-.50f, 1, .10f)
#define SUN_TOP 6.9f
#define SUN_SOFT 16.f
#define SUNHIT(p) (gobo(p) > .01f)
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 6.f
#define SHAFT_Z1 27.f
#define GBOX -9.0f, 9.0f, -.3f, 13.2f, 2.8f, 36.f
#define GCELL .095f
static const float PX0 = 4.15f, AW = 8.3f, SPR = 5.0f, BAY = 3.7f, Z0 = 6.4f, VSP = 8.9f, CROSS = 24.9f, AP = 35.f;   // piers' line; aisle wall; arcade spring; bay; first pier; vault spring; end of the nave; apse wall
static void setup() {}
static float bayZ(float z, int &i) { i = (int)roundf((z - Z0) / BAY); if (i < 0) i = 0; if (i > 5) i = 5; return Z0 + i * BAY; }
static float cler(float z, float y) { float zz = (fr((z - Z0) / BAY) - .5f) * BAY; return fmaxf(archPointed(zz, y - 9.6f, .78f, 1.5f, 1.2f), 9.6f - y); }     // the clerestory lights, one to a bay
static float gobo(v3 p) { if (p.x < -4.2f || p.z > CROSS + 1) return 0; float k = (p.x + 4.6f) / .50f, y = p.y + k, z = p.z + .10f * k; if (y < 9.2f || y > 13.2f || z < 3.f || z > CROSS) return 0; float f = cler(z, y); float zz = (fr((z - Z0) / BAY) - .5f) * BAY; float m = fmaxf(ss(.0f, .12f, fabsf(zz) - .03f), 0.f); int i = (int)floorf((z - Z0) / BAY); float st = i == 1 ? 1.f : i == 3 ? .8f : i == 2 ? .30f : .45f; return ss(.10f, -.12f, f) * m * st; }   // some are still half choked with soot
static float pierD(v3 q) {   // a clustered pier: a square core set on edge, four big shafts and four small, on a moulded base. Foot at the origin
  float x = fabsf(q.x), z = fabsf(q.z); float core = (x + z) * .7071f - .50f; float d = core; float a = fmaxf(x, z), b = fminf(x, z); d = fminf(d, len2(a - .50f, b) - .165f); d = fminf(d, len2(x - .335f, z - .335f) - .085f); return d; }
static float pier(v3 q, float top) { float r = len2(q.x, q.z); if (r > 1.5f) return r - 1.05f; float d = pierD(q); float bs = fmaxf(d - .16f, q.y - .34f), b2 = fmaxf(d - .09f, q.y - .52f), b3 = len2(fmaxf(d - .05f, 0), q.y - .56f) - .055f; d = fminf(d, fminf(bs, fminf(b2, b3))); float ca = fmaxf(d, 0) , cy = q.y - SPR; (void)ca; float cap = pierD(q) - .03f - .16f * ss(-.42f, -.10f, cy) - .02f * fabsf(sinf(atan2f(q.z, q.x) * 8)) * ss(-.42f, -.3f, cy); cap = fmaxf(cap, fabsf(cy + .22f) - .24f); d = fminf(d, cap); return fmaxf(d, q.y - top) * .85f; }
static float lance(v3 p, int &i) { float c = p.x / 1.42f + .5f; i = (int)floorf(c); if (i < -3 || i > 3) return 9; float x = (c - i - .5f) * 1.42f; return fmaxf(archPointed(x, p.y, .42f, 6.4f - .35f * abs(i), 1.4f), 1.9f - p.y); }
static H map(v3 p) { H h = {99, 0}; float ax = fabsf(p.x);
  if (VIS & 4) { const int M = 2000;   // left, the shafts of the nearest pier; right, the court's banner hung from an iron, and a censer that has gone out
    { v3 q = p - V(-3.98f, 0, 3.8f); q.y = p.y; float d = pier(q, 9.f); put(h, d, M + PIER); }
    put(h, cone(p, V(4.3f, 2.82f, 3.7f), V(2.35f, 2.80f, 3.7f), .026f, .022f), M + IRON); put(h, len(p - V(2.32f, 2.80f, 3.7f)) - .045f, M + IRON); { float f, d = hanging(p - V(3.05f, 2.76f, 3.7f), .62f, 1.05f, .035f, .34f, 3, f); v3 q = p - V(3.05f, 2.76f, 3.7f); put(h, d, M + CLOTHB); }
    { v3 c = V(2.28f, 1.95f, 3.75f), q = p - c; put(h, chain(p, V(2.34f, 2.78f, 3.72f), c + V(0, .22f, 0), .022f, .0045f, 0), M + IRON); float r = len2(q.x, q.z); if (len(q) < .5f) { float d = fmaxf(fabsf(ell(q, V(.095f, .10f, .095f))) - .010f, -9.f); float hl = fmaxf(fabsf(fr(atan2f(q.z, q.x) * 13 / 6.283f) - .5f) * .046f - .0075f, fabsf(q.y - .035f) - .030f); d = fmaxf(d, -hl); d = fminf(d, len2(r - .097f, q.y) - .009f); d = fminf(d, cone(q, V(0, .09f, 0), V(0, .20f, 0), .03f, .008f)); d = fminf(d, cylY(q + V(0, .12f, 0), .045f, .015f)); put(h, d * .85f, M + IRON); } else put(h, len(q) - .35f, M + IRON); }
    if (VIS == 4) return h; }
  if (VIS & 1) { int i; float pz = bayZ(p.z, i), dz = p.z - pz;
    // the arcade wall over the piers: pointed arches in two orders, a string, the clerestory
    if (p.z < CROSS) { float zz = (fr((p.z - Z0) / BAY) - .5f) * BAY, w = ax - PX0; float ar = archPointed(zz, p.y, BAY * .5f - .50f, SPR, .75f); float sl = fabsf(w) - .52f; if (p.y < SPR - .3f) put(h, 1.f + (SPR - p.y) * .5f, WALL); else if (sl > .8f) put(h, sl - .3f, WALL); else { float d = fmaxf(sl, -ar); float d2 = fmaxf(fabsf(w) - .30f, -(ar + .16f)); d = fmaxf(sl, -(ar - .16f)); d = fminf(d, d2); if (d < .3f) { Block b = ar < .55f && p.y > SPR ? voussoir(atan2f(zz, p.y - SPR) * 1.6f, fmaxf(ar + .16f, .001f), .36f, 2.6f, .5f, i) : ashlar(p.z, p.y, .42f, .80f, .6f, 7 + (p.x > 0)); d -= b.out * .9f; } if (p.y > 9.f) { float c = cler(p.z, p.y); d = smax(d, -c, .06f); } d = fminf(d, box(V(w * (1), p.y - 8.75f, 0), V(.62f, .09f, 99), .03f)); put(h, fmaxf(d, SPR - p.y - .02f) * .85f, WALL); if (p.y > 9.4f) put(h, fmaxf(fabsf(w + .1f) - .012f, cler(p.z, p.y)), p.x < 0 ? GLASS : GLASS); } }
    if (i < 6 && p.z < CROSS + 1.2f) { v3 q = V(ax - PX0, p.y, dz); put(h, pier(q, SPR), PIER); // vault shafts run on up the wall from each pier
      float sh = len2(ax - PX0 + .55f, dz) - .13f; put(h, fmaxf(sh, fmaxf(SPR - .1f - p.y, p.y - VSP)) * .9f, PIER); put(h, fmaxf(len2(ax - PX0 + .55f, dz) - .20f, fabsf(p.y - VSP) - .10f), PIER); }
    // the high vault: ribs and webs
    if (p.y > VSP - 1.f && p.z < CROSS + 6.f) { float hw = PX0 - .5f, y = p.y - VSP, z0 = (fr((p.z - Z0) / BAY + .5f) - .5f) * BAY; float R = hw * 1.75f, tv = R - len2(ax + (R - hw), y); float dg = fabsf(fabsf(z0) * hw / (BAY * .5f) - (hw - ax)) * .43f; float sag = .22f * sinf(3.1416f * fabsf(z0) / BAY); float web = (tv + sag) * .8f; float hole = tear(p.x - .6f, p.z - 15.8f, 1.5f, 1.7f, 5); if (web < .5f) { float c = fr(tv * 0 + atan2f(ax, y + 2) * 7); web += .012f * ss(.06f, .02f, fminf(c, 1 - c)); } bool gone = hole < 0 && p.z > 13 && p.z < 18.5f; put(h, gone ? fmaxf(web, -hole) : web, VAULTM); if (gone) put(h, fmaxf(.0f, (tv + sag + .5f) * .8f), VOIDID); float rb = len2(fmaxf(fminf(dg, fminf(fabsf(z0), 9.f)) - .06f, 0), fmaxf(tv - .10f, 0)) - .07f; put(h, (gone ? fmaxf(rb, -hole) : rb) * .7f, PIER); }
    // aisles: walls with a lancet and a chapel arch to each bay, their own low vault in the dark
    { float w = AW - ax; if (w < .8f) { float zz = (fr((p.z - Z0) / BAY) - .5f) * BAY; Block b = ashlar(p.z, p.y, .44f, .85f, .75f, 17 + (p.x > 0)); float d = w - b.out - .09f * ss(.6f, .54f, p.y); float o = fmaxf(archPointed(zz, p.y, .40f, 3.7f, 1.3f), 2.15f - p.y); d = smax(d, -o - .35f * sat(-w), .05f); put(h, d * .88f, WALL); put(h, fmaxf(fabsf(w + .32f) - .012f, o), GLASS); } else put(h, w - .4f, WALL); if (ax > PX0 + .5f) put(h, (6.6f - p.y - .9f * cosf(fr((p.z - Z0) / BAY + .5f) * 6.283f) * .5f) * .6f, VAULTM); }
    // crossing: the great arch, then the choir's dark and the apse with its lancets
    if (p.z > CROSS - 1.5f) { float ca = archPointed(p.x, p.y, PX0 - .55f, VSP - 1.f, .8f); float d = fmaxf(fmaxf(-ca, ca - 1.6f), fabsf(p.z - CROSS - .5f) - .5f); put(h, d * .85f, PIER); float a = AP - p.z; int k; float l = lance(p, k); float wd = smax(a, -l - .4f * sat(-a), .05f); put(h, wd * .85f, WALL); put(h, fmaxf(fabsf(a + .3f) - .02f, l), GLASS); put(h, fmaxf(PX0 + 2.5f - ax, CROSS + 1.f - p.z) * .9f, WALL);
      // the stalls, and the black fire standing in them
      for (float s : {-1.f, 1.f}) { v3 q = p - V(s * 2.6f, 0, 28.6f); float st = box(q - V(0, .8f, 0), V(.5f, .8f, 2.4f), .02f); float u = fabsf(fr(q.z / .7f) - .5f) * .7f; st = fminf(st, box(V(q.x - s * .4f, q.y - 1.6f, u), V(.06f, .9f, .06f), .02f)); put(h, st, STALL); float ht; put(h, fire(q - V(0, 1.2f, 0), .5f, 2.2f, 2.9f, 9, 2.f + s, ht), FLAME); } float ht; put(h, fire(p - V(.2f, 0, 31.5f), 1.7f, .4f, 2.4f, 8, 5.f, ht), FLAME); }
    // chapels in the aisles, burning
    { static const float F[][4] = {{-6.9f, 13.8f, 1.7f, 1}, {6.8f, 10.1f, 1.5f, 2}, {6.9f, 17.6f, 1.9f, 3}, {-6.8f, 21.2f, 1.6f, 4}}; for (auto &f : F) { float b = len2(p.x - f[0], p.z - f[1]) - 1.1f; if (b > .5f) { put(h, b, FLAME); continue; } v3 q = p - V(f[0], 0, f[1]); put(h, box(q - V(0, .45f, 0), V(.75f, .45f, .4f), .03f) - .02f * ns(q * 5.f), STALL); float ht; put(h, fire(q - V(0, .8f, 0), .6f, .2f, f[2], 7, f[3] * 1.7f, ht), FLAME); } }
    // floor
    if (p.y > .9f) put(h, p.y - .6f, FLOOR); else { Block f = paving(p.x, p.z, .95f, 1.25f, .7f, 6); float ash = .07f * ss(.3f, .8f, ns(V(p.x * .55f, 5, p.z * .55f)) + .7f * ss(PX0 - 1.4f, PX0 - .4f, ax)) - .035f + .008f * ns(p * 6.f); put(h, (p.y - fmaxf(f.out - .03f * ss(1.f, .2f, ax), ash)) * .86f, FLOOR); }
  }
  if (VIS & 2) { const int M = 1000; int pt;
    { v3 q = p - V(-1.95f, .0f, 8.6f); if (len(q) > .8f) put(h, len(q) - .6f, M + CLOTHB); else { float d = cone(q, V(-.28f, .05f, .05f), V(.02f, .05f, -.02f), .020f, .018f); put(h, d, M + WOODM); for (int i = 0; i < 6; i++) { float a = -.9f + .33f * i; v3 b = V(.02f, .045f, -.02f), m = b + V(cosf(a) * .24f, -.02f, sinf(a) * .20f), e = m + V(cosf(a * 1.7f) * .20f, -.005f, sinf(a * 1.7f) * .2f); put(h, fminf(cone(q, b, m, .009f, .008f), cone(q, m, e, .008f, .008f)) * .9f, M + PAPERM); put(h, len(q - e) - .015f, M + IRON); } } }   // a scourge, dropped
    { v3 q = p - V(2.55f, 0, 9.4f); float bd = len(q - V(0, .4f, 0)) - .85f; if (bd > .3f) put(h, bd, M + WAX); else { put(h, (ell(q, V(.42f, .07f, .30f)) - .015f * ns(q * 11.f)) * .7f, M + WAX); for (int i = 0; i < 7; i++) { v3 c = V(-.26f + .53f * h1(i, 1), .03f, -.16f + .32f * h1(i, 2)); float hh = .10f + .32f * h1(i, 3); v3 k = q - c; float d = candle(k, hh, .034f, i, pt); if (pt == 0) put(h, d, M + WAX); put(h, tongue(k - V(0, hh, 0), .24f, .034f, i * 1.3f), M + FLAME); } } }
    { v3 q = p - V(-3.0f, 0, 10.6f); float bd = len(q) - 1.1f; if (bd > .3f) put(h, bd, M + ASHM); else put(h, (p.y - .20f * expf(-sq(q.x / .5f) - sq(q.z / .4f)) + .02f - .015f * ns(q * 8.f)) * .7f, M + ASHM); }
  }
  return h; }
static float shaftat(v3 p) { return .7f + .5f * ns(V(p.x * .9f, p.y * .9f, p.z * .5f)); }
static const Lamp LAMPS[] = {
  {{1.9f, 1.3f, 9.6f}, {.80f, .84f, .90f}, 2.6f, 11, 1}, {{1.9f, 1.4f, 17.f}, {.80f, .84f, .90f}, 2.6f, 10, 1},     // the shafts, thrown back off the flags
  {{0, 6.5f, 31.f}, {.86f, .90f, .96f}, 7.f, 15, 1},                              // the apse's own windows
  {{-7.2f, 3.6f, 8.2f}, {.70f, .76f, .84f}, 1.8f, 7, 1}, {{7.2f, 3.6f, 12.f}, {.70f, .76f, .84f}, 1.8f, 7, 1},      // the aisle lancets
  {{-.6f, 3.6f, 2.8f}, {.74f, .72f, .76f}, .8f, 18, 0}, {{0, 9.f, 12.f}, {.66f, .70f, .78f}, .9f, 13, 0},
};
#define NLAMP 7
static void ashlarS(Sf &s, const Block &b, v3 q) { stoneSurf(s, b, q, hex(0x54525a), hex(0x807c82), hex(0x746a66), .5f, 0, -9); s.wet *= .4f; float so = ss(-.1f, .5f, ns(V(s.p.x * 1.1f, s.p.y * .3f, s.p.z * 1.1f) + V(3, 0, 0))); s.al = s.al * (1 - .45f * so); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float ax = fabsf(p.x);
  switch (s.id) {
    case WALL: { bool ais = ax > AW - .5f && p.z < CROSS; Block b; if (ais) b = ashlar(p.z, p.y, .44f, .85f, .75f, 17 + (p.x > 0)); else if (p.z > CROSS) b = ashlar(p.x + p.z * .7f, p.y, .5f, .9f, .6f, 3); else { int i; bayZ(p.z, i); float zz = (fr((p.z - Z0) / BAY) - .5f) * BAY, ar = archPointed(zz, p.y, BAY * .5f - .50f, SPR, .75f); b = ar < .22f && p.y > SPR ? voussoir(atan2f(zz, p.y - SPR) * 1.6f, fmaxf(ar + .16f, .001f), .36f, 2.6f, .5f, i) : ashlar(p.z, p.y, .42f, .80f, .6f, 7 + (p.x > 0)); } ashlarS(s, b, p); break; }
    case PIER: { float j = fr(p.y / .72f + .37f * floorf(p.z)); ashlarS(s, Block{0, fminf(j, 1 - j) * .72f, h1((int)floorf(p.y / .72f), (int)p.z), .4f, 0, 0}, p); s.al = s.al * 1.1f; float sc = fabsf(fbm(p * V(1.6f, .8f, 1.6f), 3)); s.al = s.al * (1 - .5f * ss(.03f, .0f, sc) * ss(3.5f, .5f, p.y)); break; }
    case VAULTM: s.al = mix3(hex(0x46444c), hex(0x66626a), .5f + .6f * fbm(p * 2.f, 3)); { float c = fr(p.z / .36f); s.ln = .35f * ss(.05f, .02f, fminf(c, 1 - c)); } break;
    case FLOOR: { Block f = paving(p.x, p.z, .95f, 1.25f, .7f, 6); stoneSurf(s, f, p, hex(0x4a484e), hex(0x716d70), hex(0x625854), -9, 0, -9); s.wet = .5f; s.gl = 26; float ash = .07f * ss(.3f, .8f, ns(V(p.x * .55f, 5, p.z * .55f)) + .7f * ss(PX0 - 1.4f, PX0 - .4f, ax)) - .035f, k = ss(-.004f, .012f, ash - f.out); s.al = mix3(s.al, hex(0x8a868a) * (1 + .15f * fbm(p * 7.f, 3)), .75f * k); s.ln *= 1 - k; s.wet *= 1 - k;
      // the penitents' road: drops and smears down the middle
      float x = p.x - .25f * sinf(p.z * .7f) - .1f; Vo v = voro(V(x * 5.5f, 2, p.z * 3.6f)); float rr = .10f + .22f * h1((int)(v.r * 999)); if (fabsf(x) < .85f && v.r > .55f + .5f * fabsf(x) && v.a < rr) { s.al = mix3(hex(0x3c0e0e), hex(0x5e1814), v.r); s.wet = .8f; s.ln = 0; } float sm = ss(.35f, .55f, ns(V(x * 2.6f, 1, p.z * .8f))) * ss(.6f, .2f, fabsf(x)); s.al = mix3(s.al, hex(0x421412), .6f * sm); break; }
    case GLASS: { float v = p.z > CROSS ? .95f : p.x < 0 ? .60f : .42f; float n = .5f + .5f * fbm(p * .8f, 3); s.al = mix3(hex(0xa2acb8), hex(0xe6ebf0), n) * v; s.em = V(.02f, .02f, .02f); float u = p.z > CROSS ? p.x : p.z, a = fabsf(fr(u * 2.6f + p.y * 2.f) - .5f), b = fabsf(fr(u * 2.6f - p.y * 2.f) - .5f); if (fminf(a, b) < .05f && s.px < .03f) s.al = s.al * .45f; break; }
    case FLAME: { float up = id0 >= 1000 ? .4f : p.z > 30 ? p.y / 2.6f : p.z > CROSS ? (p.y - 1.2f) / 3.2f : (p.y - .8f) / 1.9f; blackFlame(s, sat(up)); break; }
    case STALL: s.al = hex(0x1a1718) * (1 + .4f * ns(p * 5.f)); s.wet = .4f; break;
    case WOODM: woodSurf(s, p.x, p.z, hex(0x3a2e28), hex(0x5c4a3e), 0); break;
    case IRON: blackIron(s, .4f); break;
    case CLOTHB: { float n = fbm(p * 6.f, 3); s.al = mix3(hex(0x4c484e), hex(0x757078), .5f + .6f * n); v3 q = p - V(3.05f, 2.76f, 3.7f); float x = q.x, y = q.y + .42f; float fl = fminf(tongue(V(x, y + .17f, 0), .42f, .075f, 1.f), fminf(tongue(V(x + .13f, y + .17f, 0), .28f, .05f, 3.f), tongue(V(x - .13f, y + .17f, 0), .30f, .05f, 5.f))); if (fl < 0) s.al = hex(0x100c14); else if (fl < .012f) s.al = hex(0x6a4a9a); float ch = ss(-.75f, -1.05f, q.y + .2f * ns(q * 4.f)); s.al = s.al * (1 - .8f * ch); break; }
    case WAX: s.al = mix3(hex(0xa8a096), hex(0xd2cabc), .5f + .5f * ns(p * 20.f)); s.wet = .3f; break;
    case PAPERM: s.al = hex(0x5a3c34); break;
    case VOIDID: voidSurf(s); break;
    case ASHM: s.al = mix3(hex(0x6e6a6c), hex(0x9c989a), .5f + .6f * fbm(p * 6.f, 3)); break;
  }
  s.id = id0; }
#include "main.h"
