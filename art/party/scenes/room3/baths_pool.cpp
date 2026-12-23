// World III, the Boiling Baths: THE GREAT POOL. Rebuilt in real space, 2026-12-23, from its description.
// The company stands on the marble surround of the temple's great pool. Beyond it the water boils, milky and green; across it runs the
// colonnade, rose-white, its beam painted with the meander in rubric red, and behind it the long wall whose painted bathers are coming away
// in sheets. In the middle bay, in an apse under a gilded shell, the sacred spring still pours from its bronze lip; one broken panel of the
// ceiling lets daylight down on it. Copper pipes, wept over with scale, run along the wall. On the right, the low arch to the seventh pool.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, COL, ENTAB, CEILM, FLOOR, KERB, GILDED, BRONZE, IRON, COPPER, SCALE_, LINEN, SKYI, CLAY, DARKW };
#define WATER_ID 2
#define NEARZ 2.6f
#define MIDRECT 530, 370, 960, 420
#define FARZ 40.f
#define STEP .72f
#define SUN_DIR V(-.12f, 1, -.22f)
#define SUN_TOP 7.4f
#define SUN_SOFT 14.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 9.f
#define SHAFT_Z1 16.4f
#define GBOX -13.5f, 13.5f, -.9f, 7.2f, 2.8f, 19.f
#define GCELL .075f
#define VOLUME 1
#define VOL_Z0 7.5f
#define VOL_Z1 16.f
#define VOL_N 52
static const float PZ0 = 8.6f, PZ1 = 13.2f, CZL = 14.3f, WZ = 16.2f, CHT = 5.0f, CL = 6.1f, BAY = 2.75f, SX0 = .10f;   // the pool's near and far edge; the columns' line; the wall; column height; ceiling; bay
static const float HX0 = -1.0f, HX1 = 1.15f, HZ0 = 11.6f, HZ1 = 13.6f;             // the panel that fell out of the ceiling
static bool sunhit(v3 p) { float k = CL - p.y, x = p.x - .12f * k, z = p.z - .22f * k; return x > HX0 - .4f && x < HX1 + .4f && z > HZ0 - .4f && z < HZ1 + .4f; }
static void setup() {}
static float colm(v3 p, float R, float H) { float r = len2(p.x, p.z), a = atan2f(p.z, p.x), t = p.y / H, sh = R * (1 - .16f * t * t); float fl = p.y > R && p.y < H - R * 2.5f ? .075f * R * (fabsf(sinf(a * 10)) - .9f) * ss(.12f, .02f, PX) : 0; float d = r - sh - fl, b = len2(fmaxf(r - R * 1.18f, 0), p.y - R * .42f) - R * .22f; b = fminf(b, len2(fmaxf(r - R * 1.05f, 0), p.y - R * .82f) - R * .13f); b = fminf(b, box(V(p.x, p.y - R * .1f, p.z), V(R * 1.5f, R * .12f, R * 1.5f), .02f));
  float k = sat((p.y - H + R * 2.3f) / (R * 1.9f)); if (k > 0 && p.y < H) { float lf = fabsf(sinf(a * 4 + (k > .5f ? .785f : 0))), ro = R * (.90f + .55f * k * k * k) + R * .13f * lf * (k < .5f ? ss(0, .4f, k) : ss(.5f, .9f, k)); d = fminf(d, (r - ro) * .7f); } b = fminf(b, len2(r - sh - .01f, p.y - H + R * 2.4f) - R * .10f); b = fminf(b, box(V(p.x, p.y - H + R * .18f, p.z), V(R * 1.42f, R * .19f, R * 1.42f), .02f)); return fmaxf(fminf(d, b), fmaxf(p.y - H, -p.y)); }
static float apse(v3 p) { float z = fmaxf(p.z - WZ, 0), x = p.x - SX0; return p.y < 2.75f ? 1.22f - len2(x, z) : 1.22f - len(V(x, p.y - 2.75f, z)); }
static float arch7(v3 p) { return archRound(p.x - 6.35f, p.y, .86f, 1.75f); }
static float peel(v3 p) { return fbm(V(p.x * .55f, p.y * .8f, 3), 4) + .35f * ns(V(p.x * .23f, p.y * .5f, 8)); }     // > 0.12: the paint is off
static float ceilOut(v3 p, float &e) { float u = fr(p.x / 1.375f) - .5f, v = fr(p.z / 1.3f + .2f) - .5f, k = .5f - fmaxf(fabsf(u), fabsf(v)); e = fabsf(k - .11f); return -.20f * ss(.10f, .13f, k) - .08f * ss(.22f, .25f, k); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; for (int s = 0; s < 2; s++) { v3 c = s ? V(3.95f, 0, 3.8f) : V(-3.80f, 0, 3.7f); float b = len2(p.x - c.x, p.z - c.z) - .95f; if (b > .3f) { put(h, b, M + COL); continue; } v3 q = p - c; float r = len2(q.x, q.z), a = atan2f(q.z, q.x), d = r - .47f - .030f * (fabsf(sinf(a * 10)) - .9f) * ss(.60f, .66f, p.y); d = fminf(d, len2(fmaxf(r - .51f, 0), p.y - .19f) - .125f); d = fminf(d, len2(fmaxf(r - .47f, 0), p.y - .41f) - .065f); d = fminf(d, box(V(q.x, p.y - .03f, q.z), V(.70f, .07f, .70f), .02f)); put(h, d * .85f + .006f * ns(p * 9.f), M + COL); }
    { v3 q = p - V(-2.35f, .0f, 3.55f); if (len(q) > .7f) put(h, len(q) - .5f, M + LINEN); else put(h, (ell(q, V(.36f, .13f, .26f)) + .030f * sinf(q.x * 17 + 4 * q.z) * ss(.0f, .1f, q.y) + .016f * ns(q * 12.f)) * .6f, M + LINEN); } if (VIS == 4) return h; }
  if (VIS & 1) { float ap = apse(p), a7 = arch7(p);
    // the wall, its apse and its arch
    { float a = WZ - p.z; if (a > .6f && p.z < WZ - 1) put(h, a - .35f, WALL); else { bool dado = p.y < 1.5f; Block b = dado ? ashlar(p.x, p.y, .50f, 1.05f, .5f, 14) : Block{0, 9, .5f, .5f, 0, 0}; float o = dado ? b.out + .05f : -.012f * ss(.10f, .14f, peel(p)) + .018f * ss(.05f, .12f, peel(p)) * ss(.14f, .12f, peel(p)); o += .05f * expf(-sq((p.y - 1.53f) / .05f)); float in = fmaxf(-ap, WZ - .8f - p.z), d = smax(a - o, -in * 1.f, .02f); d = fmaxf(a - o, fminf(ap, p.z - WZ + .8f)); d = fmaxf(d, fminf(-a7, fminf(p.z - WZ + .8f, WZ + 3.5f - p.z))); put(h, d * .86f, ap > a && p.z > WZ - .1f && ap > -.3f ? GILDED : a < -.1f ? DARKW : WALL);
        float r1 = fmaxf(fmaxf(ap, -ap - .24f), fabsf(a) - .10f); { float ar = archRound(p.x - SX0, p.y, 1.22f, 2.75f); r1 = fmaxf(fmaxf(-ar, ar - .24f), fabsf(a) - .10f); if (r1 < .2f) { Block v = voussoir(p.y < 2.75f ? p.y + 3 * (p.x > SX0) : 9 + atan2f(p.x - SX0, p.y - 2.75f) * 1.22f, ar + .001f, .24f, 2.6f, .5f, 5); r1 -= v.out * .7f; } put(h, r1 * .9f, KERB); float r2 = fmaxf(fmaxf(-a7, a7 - .26f), fabsf(a) - .09f); if (r2 < .2f) { Block v = voussoir(p.y < 1.75f ? p.y + 3 * (p.x > 6.35f) : 9 + atan2f(p.x - 6.35f, p.y - 1.75f) * .86f, a7 + .001f, .26f, 3.f, .7f, 6); r2 -= v.out; } put(h, r2 * .9f, KERB); }
        put(h, box(p - V(6.35f, 3.10f, WZ - .06f), V(.34f, .13f, .03f), .01f), BRONZE); } }
    // spring: the bronze lip, three shelves of scale it has built under itself, the basin
    if (fabsf(p.x - SX0) < 1.6f && p.z > WZ - 1.8f && p.y < 3.4f) { v3 q = p - V(SX0, 0, WZ); put(h, ell(q - V(0, 2.02f, .78f), V(.30f, .13f, .42f)) - .02f * fabsf(sinf(atan2f(q.y - 2.f, q.x) * 3)), BRONZE); for (int i = 0; i < 4; i++) { float y = 1.55f - .40f * i, r = .34f + .20f * i, zz = .62f - .10f * i; v3 k = q - V(.05f * (i & 1), y, zz); float d = ell(k, V(r, .15f, r * .85f)); d = smax(d, k.y - .05f, .04f); put(h, (d - .02f * fabsf(sinf(atan2f(k.z, k.x) * 9 + i)) - .015f * ns(k * 9.f)) * .7f, SCALE_); } put(h, (cylY(q - V(0, .55f, .55f), .52f, .6f) - .04f * fabsf(sinf(atan2f(q.z - .55f, q.x) * 8)) - .02f * ns(q * 6.f)) * .8f, SCALE_); float t = sat((1.92f - q.y) / 1.7f); put(h, fmaxf(len2(q.x + .02f * sinf(q.y * 9), q.z - .40f + .42f * sqrtf(t) + .2f * t) - .055f - .05f * t - .02f * ns(q * 7.f), fmaxf(q.y - 1.95f, .1f - q.y)) * .6f, SCALE_); }
    // the colonnade and the beam it carries
    { float k = roundf((p.x - 1.475f) / BAY), cx = 1.475f + k * BAY; if (fabsf(p.z - CZL) > 1.2f) put(h, fabsf(p.z - CZL) - .7f, COL); else put(h, colm(V(p.x - cx, p.y - .20f, p.z - CZL), .235f, CHT - .20f) * .8f, COL); float y = p.y - CHT; float e = box(V(0, y - .46f, p.z - CZL), V(99, .46f, .30f), .02f); e = fminf(e, box(V(0, y - .30f, p.z - CZL), V(99, .035f, .36f), .015f)); e = fminf(e, box(V(0, y - .95f, p.z - CZL + .05f), V(99, .09f, .46f), .02f)); float dn = fabsf(fr(p.x / .22f) - .5f) * .22f; e = fminf(e, box(V(dn, y - .82f, p.z - CZL + .36f), V(.06f, .05f, .08f), .01f)); put(h, e * .95f, ENTAB); }
    // ceiling, coffered; one panel is gone
    { float d = CL - p.y; if (d > .6f) put(h, d - .1f, CEILM); else { float e, o = ceilOut(p, e); float hole = fmaxf(fmaxf(HX0 - p.x, p.x - HX1), fmaxf(HZ0 - p.z, p.z - HZ1)) + .20f * ns(V(p.x * 2.4f, 1, p.z * 2.4f)) + .07f * ns(V(p.x * 8, 1, p.z * 8)); put(h, fmaxf(fmaxf(d - o, -hole), -d - .5f) * .8f, CEILM); } put(h, 8.6f - p.y, SKYI); }
    // floor, the pool with its steps and lip, the water
    if (p.y > .9f) put(h, p.y - .65f, FLOOR); else { float pz = fmaxf(PZ0 - p.z, p.z - PZ1), pool = fmaxf(pz, fabsf(p.x) - 11.f); Block f = paving(p.x, p.z, .95f, 1.25f, .75f, 6); float o = f.out; float lift = ss(.72f, .9f, f.h2) * .05f * sinf(p.x * 3); o += lift; float d = smax(p.y - (p.z > PZ1 ? .20f : o), .30f - pool, .04f); put(h, d * .85f, FLOOR); float lp = smax(fmaxf(pool - .42f, -pool), p.y - (p.z > PZ1 - .1f ? .22f : .10f), .05f); float j = fr(p.x / 1.1f); lp += .02f * ss(.03f, .005f, fminf(j, 1 - j)); put(h, (lp - .006f * ns(p * 6.f)) * .85f, KERB); float boil = .045f * ns(V(p.x * 1.9f, 1, p.z * 1.9f)) + .035f * fmaxf(0, ns(V(p.x * 4.6f, 3, p.z * 4.6f))); put(h, fmaxf(p.y + .10f - boil * (PX < .06f), pool - .05f) * .8f, WATER); put(h, fmaxf(pool, p.y + .8f), KERB); }
    // copper pipes along the wall, strapped, weeping
    { float z = WZ - .16f; float d = 9; if (fabsf(p.z - z) < .7f && p.y < 3.6f) { d = fminf(d, cone(p, V(-13, 1.95f, z), V(-1.45f, 1.95f, z), .055f, .055f)); d = fminf(d, cone(p, V(1.75f, 1.95f, z), V(4.95f, 1.95f, z), .055f, .055f)); d = fminf(d, cone(p, V(4.95f, 1.95f, z), V(4.95f, 2.72f, z), .055f, .055f)); d = fminf(d, cone(p, V(4.95f, 2.72f, z), V(13, 2.72f, z), .055f, .055f)); put(h, d, COPPER); float x = fr(p.x / 1.9f) - .5f; float yy = p.x > 4.95f ? 2.72f : 1.95f; if (!(p.x > -1.5f && p.x < 1.8f)) { put(h, fmaxf(len2(p.y - yy, p.z - z) - .078f, fabsf(x * 1.9f) - .05f), COPPER); float sc = ell(V(x * 1.9f - .3f, p.y - yy + .16f, p.z - z), V(.10f, .22f, .09f)) - .02f * ns(p * 14.f); put(h, sc * .7f, SCALE_); } } else put(h, fabsf(p.z - z) - .4f < .3f ? .3f : fabsf(p.z - z) - .4f, COPPER); }
    // the pilgrims' votives, hung each side of the apse: a leg, an arm, a hand, a swaddled child
    if (p.z > WZ - .5f && fabsf(fabsf(p.x - SX0) - 1.95f) < .6f && p.y > 1.9f && p.y < 3.9f) { float sx = p.x > SX0 ? 1.f : -1.f; for (int i = 0; i < 7; i++) { v3 q = p - V(SX0 + sx * (1.62f + .22f * (i % 3) + .05f * h1(i, 2)), 3.55f - .24f * i - .10f * h1(i, (int)sx), WZ - .09f); if (len(q) > .4f) continue; int k = (i + (sx > 0)) % 3; float d; if (k == 0) { d = cone(q, V(0, .10f, 0), V(.0f, -.10f, 0), .042f, .028f); d = smin(d, cone(q, V(0, -.10f, 0), V(.07f * sx, -.125f, -.03f), .026f, .018f), .02f); } else if (k == 1) { d = smin(ell(q, V(.045f, .12f, .04f)), len(q - V(0, .14f, 0)) - .040f, .02f); d += .004f * sinf(q.y * 90 + q.x * 40); } else { d = cone(q, V(0, .11f, 0), V(0, -.05f, 0), .030f, .024f); d = smin(d, ell(q - V(0, -.10f, 0), V(.036f, .05f, .02f)), .02f); } put(h, d * .9f, CLAY); } }
  }
  if (VIS & 2) { const int M = 1000; int pt; (void)pt;
    { v3 q = p - V(-1.9f, 0, 7.7f); if (len(q) > .8f) put(h, len(q) - .6f, M + BRONZE); else { float r = len2(q.x, q.z), o = ell(q - V(0, .16f, 0), V(.38f, .16f, .38f)), d = fmaxf(fmaxf(o, -.020f - o), q.y - .15f); d = fminf(d, len2(r - .375f, q.y - .15f) - .020f); put(h, d * .85f, M + BRONZE); } }
    { v3 q = p - V(1.9f, .02f, 8.0f); if (len(q) > 1.0f) put(h, len(q) - .8f, M + LINEN); else { float y = .05f + .05f * fabsf(sinf(q.x * 9 + 2 * q.z)) + .04f * ns(V(q.x * 5, 1, q.z * 5)); put(h, fmaxf(fabsf(q.y - y) - .015f, len2(q.x / .62f, q.z / .30f) * .4f - .4f + .06f * ns(V(q.x * 4, 2, q.z * 4))) * .5f, M + LINEN); } }   // a towel somebody dropped
  }
  return h; }
static float shaftat(v3 p) { return p.y > -.1f ? .8f : 0; }
static v3 volume(v3 p, float &k) { k = 0; if (p.y > 4.8f || p.y < -.1f) return V(0, 0, 0); float pz = fmaxf(PZ0 - .2f - p.z, p.z - PZ1); float n = fbm(V(p.x * .55f, p.y * .7f - .5f, p.z * .6f), 4), m = ns(V(p.x * .38f + 2, 1, p.z * .4f)); k = .80f * ss(.9f, -.7f, pz) * ss(3.6f, .0f, p.y + 2.6f * n) * sat(.25f + 1.5f * n + .8f * m); float lit = expf(-sq((p.x - .1f) / 1.8f) - sq((p.z - 13.f) / 2.2f)); return V(.42f, .33f, .32f) * (.85f + .4f * n) + V(.45f, .40f, .35f) * lit; }
static const Lamp LAMPS[] = {
  {{.05f, 1.0f, 12.3f}, {1.f, .92f, .82f}, 3.6f, 12, 1},                       // what falls through the ceiling, thrown back
  {{SX0, 2.5f, WZ - .55f}, {1.f, .86f, .62f}, 2.4f, 3.0f, 0},                    // in the gilded shell
  {{-6.5f, 3.0f, 10.5f}, {.92f, .76f, .72f}, 1.8f, 11, 1}, {{6.8f, 3.0f, 10.5f}, {.92f, .76f, .72f}, 1.8f, 11, 1},   // the pale room's own light, in the steam
  {{-.4f, 3.6f, 3.6f}, {.86f, .74f, .72f}, 1.3f, 16, 0},
};
#define NLAMP 5
// The painted bathers, as a wall painter would block them in: standing with the weight on one leg, robes, a mantle, arms that do something.
// x from the panel's middle, y 0 at the feet .. 1.46 the crown. part: 0 none, 1 skin, 2 white cloth, 3 coloured cloth, 4 hair, 5 bronze
struct Bath { int part, man; float ln, fold, sh; };
static Bath bather(float x, float y, int id) { Bath o{0, 0, 9, 0, 0}; if (y < -.05f || y > 1.75f) return o; int k = (int)(((id * 7) % 5 + 5) % 5); float mir = h1(id, 11) > .5f ? 1.f : -1.f; x = x * mir - .02f + .06f * (h1(id, 12) - .5f); float sw = .022f * sinf(y * 3.6f + .4f); x -= sw; o.man = k == 1 || k == 3; v3 q = V(x, y, 0);
  auto P = [&](float d, int part) { if (d < 0) { o.part = part; o.ln = -d; o.fold = 0; o.sh = ss(-.02f, .07f, x + .02f); } else o.ln = fminf(o.ln, d); };
  auto C = [&](float ax, float ay, float bx, float by, float ra, float rb) { return cone(q, V(ax, ay, 0), V(bx, by, 0), ra, rb); };
  auto arm = [&](float s, float ex, float ey, float hx, float hy) { float d = smin(C(s * .118f, 1.135f, ex, ey, .038f, .029f), C(ex, ey, hx, hy, .029f, .017f), .02f); v3 h = nrm(V(hx - ex, hy - ey, 0)); d = smin(d, C(hx, hy, hx + h.x * .045f, hy + h.y * .045f, .019f, .012f), .012f); P(d, 1); };
  auto folds = [&](float gx, float gy, float n, float str) { float a = atan2f(x - gx, gy - y + .10f) * n + .5f * ns(V(x * 9, y * 4, id)); float f = fr(a); o.fold = fmaxf(o.fold, str * ss(.20f, .06f, fminf(f, 1 - f)) * ss(.02f, .16f, gy - y)); o.sh = fmaxf(o.sh, .8f * ss(.55f, .95f, f)); };
  // far arm first, then body, dress, mantle, near arm, head
  if (k == 0) arm(-1, -.22f, 1.24f, -.13f, 1.44f); else if (k == 1) arm(-1, -.21f, .93f, -.15f, .74f); else if (k == 2) arm(-1, -.19f, .94f, -.05f, .90f); else if (k == 3) arm(-1, -.26f, 1.05f, -.38f, 1.20f); else arm(-1, -.20f, 1.30f, -.06f, 1.42f);
  bool robe = !o.man; float hem = robe ? .035f + .02f * sinf(x * 40) : .40f + .05f * x / .1f;
  { float g = smin(C(.045f, .78f, .055f, .43f, .066f, .044f), C(.055f, .43f, .045f, .07f, .046f, .022f), .02f); g = smin(g, C(.045f, .03f, .125f, .018f, .024f, .014f), .02f); float l = smin(C(-.045f, .78f, -.085f, .44f, .064f, .042f), C(-.085f, .44f, -.155f, .09f, .044f, .021f), .02f); l = smin(l, C(-.155f, .06f, -.215f, .02f, .022f, .013f), .02f); if (!robe || y < .10f) { P(l, 1); P(g, 1); } }
  { float t = smin(ell(q - V(0, 1.03f, 0), V(.108f, .15f, 1)), ell(q - V(.012f, .82f, 0), V(.100f, .12f, 1)), .06f); t = smin(t, C(-.095f, 1.135f, .095f, 1.135f, .040f, .040f), .05f); t = smin(t, C(0, 1.14f, .006f, 1.30f, .034f, .029f), .03f); P(t, 1); if (o.part == 1 && !robe) { o.fold = .8f * (ss(.010f, .003f, fabsf(x)) * ss(.84f, .9f, y) * ss(1.08f, 1.02f, y) + ss(.010f, .004f, fabsf(y - 1.03f + 1.2f * sq(fabsf(x) - .05f) * 4)) * ss(.10f, .07f, fabsf(x))); } }
  if (robe) { float w = y > .92f ? mixf(.088f, .118f, ss(.92f, 1.12f, y)) : y > .74f ? mixf(.126f, .088f, ss(.74f, .92f, y)) : mixf(.205f, .126f, powf(sat((y - .04f) / .70f), .8f)); float d = fmaxf(fmaxf(fabsf(x + .012f * (1 - y)) - w - .008f * sinf(y * 21 + id), hem - y), y - 1.15f + .9f * sq(x) * 6) * .8f; P(d, 2); if (d < 0) { if (y < .93f) folds(.02f, .98f, 9, 1.f); else folds(0, 1.22f, 7, .7f); if (fabsf(y - .925f) < .012f) o.fold = 1; } }
  else { float w = mixf(.150f, .108f, ss(.40f, .84f, y)); float d = fmaxf(fmaxf(fabsf(x) - w - .006f * sinf(y * 30), hem - y), y - .87f - .25f * x) * .8f; P(d, 2); if (d < 0) folds(.09f, .92f, 7, 1.f); float r = C(-.10f, .85f, .11f, .895f, .022f, .026f); P(r, 2); P(C(.11f, .88f, .135f, .60f, .020f, .034f), 2); }
  if (k == 0 || k == 2 || k == 4) { float t = sat((y - .45f) / .72f), x0 = mixf(-.175f, .015f, t), x1 = mixf(.16f, .135f, t); float d = fmaxf(fmaxf(x0 - x, x - x1), fmaxf(.45f + .55f * (x + .02f) * (k == 2 ? -1.f : 1.f) - y, y - 1.17f)) * .7f; P(d, 3); if (d < 0) folds(.10f, 1.32f, 8, 1.f); }   // the mantle, from the shoulder across the hips
  if (k == 0) { arm(1, .20f, .96f, .10f, .84f); P(fmaxf(fabsf(x - .125f + .02f * sinf(y * 20)) - .035f, fmaxf(.42f - y + .4f * fabsf(x - .125f), y - .86f)), 3); P(ell(q - V(-.14f, 1.50f, 0), V(.062f, .080f, 1)), 5); P(C(-.14f, 1.56f, -.14f, 1.62f, .022f, .034f), 5); }
  else if (k == 1) { arm(1, .22f, .98f, .33f, 1.10f); P(fminf(C(.35f, 1.11f, .36f, 1.20f, .010f, .009f), C(.36f, 1.20f, .29f, 1.30f, .009f, .006f)), 5); }                     // a strigil
  else if (k == 2) { arm(1, .19f, .93f, .06f, .92f); P(fmaxf(ell(q - V(0, .985f, 0), V(.105f, .060f, 1)), y - .985f), 5); }                                                     // carries a bowl
  else if (k == 3) { arm(1, .19f, .90f, .17f, .70f); P(ell(q - V(.175f, .60f, 0), V(.040f, .052f, 1)), 5); }                                                                       // an oil flask on its cord
  else arm(1, .20f, 1.27f, .05f, 1.40f);                                                                                                                                                       // both hands at her hair
  { float f = k == 1 || k == 2 ? 1.f : -1.f; v3 h = V((x - .008f) * f, y - 1.375f, 0); P(ell(h - V(-.014f, .014f, 0), V(.066f, .078f, 1)), 4); if (!o.man) P(len(h - V(-.072f, .010f, 0)) - .030f, 4); float fc = smin(ell(h - V(.016f, -.012f, 0), V(.044f, .062f, 1)), cone(h, V(.045f, -.004f, 0), V(.066f, -.016f, 0), .010f, .005f), .012f); fc = fmaxf(fc, h.y - .035f - .5f * h.x); P(fc, 1); if (fc < 0) { o.fold = .9f * (ss(.006f, .002f, fabsf(h.y - .004f)) * ss(.022f, .018f, fabsf(h.x - .036f)) + ss(.005f, .002f, fabsf(h.y + .040f)) * ss(.014f, .010f, fabsf(h.x - .045f))); } if (o.man && k == 3) P(ell(h - V(.028f, -.058f, 0), V(.030f, .030f, 1)), 4); }
  return o; }
static void marble(Sf &s, v3 c0, v3 c1, float dirt) { v3 p = s.p; float n = fbm(p * 1.6f, 4), v = fabsf(fbm(p * 1.1f + V(3, 1, 7), 4)); s.al = mix3(c0, c1, .5f + .7f * n); s.al = mix3(s.al, s.al * V(.62f, .52f, .52f), .7f * ss(.045f, .0f, v)); s.al = mix3(s.al, hex(0x4a3634), dirt * ss(-.1f, .5f, ns(V(p.x * 2.f, p.y * .35f, p.z * 2.f)))); s.wet = .6f; s.gl = 34; }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 m0 = hex(0x8e7672), m1 = hex(0xc8b0a8); float red = ss(.22f, .04f, fabsf(p.y - .62f + .08f * ns(p * 1.7f))) * ss(-.4f, .2f, ns(p * 1.1f));
  switch (s.id) {
    case COL: marble(s, m0, m1, .45f); if (id0 < 1000) { float j = fr((p.y + .2f) / 1.5f); s.ln = .6f * ss(.010f, .004f, fminf(j, 1 - j) * 1.5f); } s.al = mix3(s.al, hex(0x7a3428), .55f * red); s.al = mix3(s.al, hex(0xd4c8ba), .65f * ss(.5f, .2f, p.y + .25f * ns(p * 3.f))); break;
    case WALL: { if (p.y < 1.5f) { stoneSurf(s, ashlar(p.x, p.y, .50f, 1.05f, .5f, 14), p, hex(0x5e4644), hex(0x806460), hex(0x8a4c3e), .5f, 0, -9); s.al = mix3(s.al, hex(0x7a3428), .5f * red); } else {   // the painted bathers, and the plaster under them
          float pe = peel(p), off = ss(.11f, .13f, pe); v3 c = mix3(hex(0x7c3a30), hex(0x99503f), .5f + .6f * fbm(p * 2.f, 3)); float bx = fr(p.x / 1.37f + .3f) - .5f; int bi = (int)floorf(p.x / 1.37f + .3f);
          float gb = ss(.012f, .004f, fabsf(p.y - 2.06f)) + ss(.05f, .042f, fabsf(p.y - 1.99f)) * .8f; c = mix3(c, hex(0x4a4a38), .75f * sat(gb));   // the painted ground they stand on
          { float e = .5f - fabsf(bx), xx = e * 1.37f; float st = ss(.034f, .026f, xx); float lf = fabsf(fr((p.y - 2.1f) / .17f) - .5f) * .34f; if (p.y > 2.06f && p.y < 4.2f) { c = mix3(c, hex(0xb89a62), .7f * ss(.008f, .003f, xx)); float leaf = ell(V(xx - .04f - .03f * (1 - lf * 5), (fr((p.y - 2.1f) / .17f) - .5f) * .17f - .5f * xx, 0), V(.036f, .016f, 1)); c = mix3(c, hex(0x5c6040), .8f * ss(.004f, -.004f, leaf)); s.ln = fmaxf(s.ln, .35f * ss(.007f, .002f, fabsf(leaf))); } (void)st; }   // a thin painted stem with its leaves between the panels
          Bath f = bather(bx * 1.37f, (p.y - 2.06f) / 1.08f, bi); if (f.part) { v3 k = f.part == 1 ? hex(f.man ? 0x8f5a42 : 0xc49a80) : f.part == 2 ? mix3(hex(0xb9aa94), hex(0x9c8a78), .5f + .5f * ns(p * 4.f)) : f.part == 3 ? hex(h1(bi, 8) > .5f ? 0x56665c : 0x8c6a34) : f.part == 4 ? hex(0x3c2a24) : hex(0xa8853e); k = k * (1.04f - .34f * f.sh) * (1 + .10f * ns(p * 7.f)); float worn_ = ss(.30f, .62f, ns(p * 5.f + V(bi, 0, 0)) + .5f * ns(p * 13.f)); c = mix3(c, k, .92f - .6f * worn_); }
          s.ln = fmaxf(s.ln, .62f * ss(.0075f, .0025f, f.ln) + .30f * f.fold); s.ln *= 1 - off;
          float bnd = ss(.03f, .015f, fabsf(p.y - 1.72f)) + ss(.03f, .015f, fabsf(p.y - 4.3f)); c = mix3(c, hex(0xc8a878), .5f * bnd); v3 pl = mix3(hex(0x96827a), hex(0xb8a498), .5f + .6f * fbm(p * 4.f, 3)); s.al = mix3(c * .9f, pl, off); s.ln = fmaxf(s.ln, .6f * ss(.016f, .004f, fabsf(pe - .12f))); s.wet = .5f; } break; }
    case DARKW: s.al = hex(0x2a1e1e); s.wet = .4f; break;
    case ENTAB: marble(s, m0, m1, .4f); { float u = fr(p.x / .36f) * 6, v = (p.y - CHT - .37f) / .39f * 6; if (v > 0 && v < 6 && s.n.z < -.5f) { int i = (int)u, j = (int)v; static const char *K[6] = {"111111", "100000", "101111", "101001", "101101", "100001"}; bool on = K[j][i] == '1' || j == 5; float w = ss(-.45f, -.1f, ns(p * 2.3f)); if (on) s.al = mix3(s.al, hex(0x84301f), .85f * w); } } break;
    case CEILM: { float e; ceilOut(p, e); marble(s, hex(0x4a3a38), hex(0x6e5c58), .6f); s.ln = .5f * ss(.03f, .008f, e); break; }
    case FLOOR: { Block f = paving(p.x, p.z, .95f, 1.25f, .75f, 6); marble(s, f.h > .62f ? hex(0x7c5654) : hex(0x94807a), f.h > .62f ? hex(0xa07068) : hex(0xc4b0a6), .4f); s.ln = .75f * ss(.014f, .005f, f.edge); Vo v = voro(p * 3.1f + V(f.h * 9, 0, 0)); if (f.h2 > .4f) s.ln = fmaxf(s.ln, .5f * ss(.045f, .012f, v.b - v.a)); s.wet = .7f; s.gl = 40; if (f.h2 > .84f && v.b - v.a < .05f) { s.al = mix3(hex(0xd2561a), hex(0xffb050), .5f + .5f * ns(p * 5.f)); s.em = V(.02f, .02f, .02f); s.ln = 0; } break; }   // the fire below shows through the worst of them
    case KERB: marble(s, m0, m1, .4f); if (p.y < .4f) { s.al = mix3(s.al, hex(0x84382a), .55f * ss(-.3f, .3f, ns(p * 2.f))); s.al = mix3(s.al, hex(0xd8cec2), .7f * ss(-.2f, .4f, ns(p * 3.f + V(5, 0, 0)))); } break;
    case GILDED: { float up = p.y - 2.75f, x = p.x - SX0; if (up > -.05f) { float a = atan2f(x, fmaxf(up, .001f)), f = fr(a / 3.1416f * 11 + .5f); s.al = mix3(hex(0x9c7632), hex(0xdcb258), .5f + .6f * fbm(p * 3.f, 3)); s.ln = .7f * ss(.12f, .04f, fminf(f, 1 - f)); if (ns(p * 2.9f) > .45f) { s.al = hex(0x7a5a50); s.ln = 0; } s.wet = 1; s.gl = 20; } else { marble(s, hex(0x7a5a56), hex(0xaa8880), .5f); float j = fr(p.y / .7f); s.ln = .6f * ss(.012f, .004f, fminf(j, 1 - j) * .7f); } break; }
    case WATER: s.al = hex(0x5c6e60); s.wet = 1; s.gl = 60; break;
    case BRONZE: bronzeHot(s, .6f); break; case IRON: blackIron(s, .6f); break;
    case COPPER: s.al = mix3(hex(0x8a4326), hex(0xb86e40), .5f + .6f * fbm(p * 4.f, 3)); s.al = mix3(s.al, hex(0x4f8070), .5f * ss(.1f, .5f, ns(p * 4.f))); s.wet = 1; s.gl = 30; break;
    case SCALE_: s.al = mix3(hex(0x8e8478), hex(0xbcb0a0), .5f + .5f * ns(p * 6.f)); s.wet = .8f; s.gl = 30; break;
    case LINEN: s.al = mix3(hex(0x9c8c80), hex(0xcabdae), .5f + .5f * ns(p * 6.f)); s.al = mix3(s.al, hex(0x7a3a2c), .5f * ss(.2f, .6f, ns(p * 3.f))); break;
    case CLAY: s.al = mix3(hex(0xa06a4e), hex(0xc09474), .5f + .5f * ns(p * 9.f)); break;
    case SKYI: s.al = hex(0xf2ece0); s.em = V(.1f, .1f, .1f); s.sky = 1; break;
  }
  s.id = id0; }
#include "main.h"
