// World XV, the Torn Sky: THE SEAT OF THE MOTHER OF COURSES (boss room, the Shattered God). Rebuilt in real space, 2026-12-23, from its description.
// Heaven's summit, her open apse, above everything. A column of white light comes straight down on the dais from a rent in the storm. Behind it
// stands her glory, a halo the size of a cathedral's front, broken, its lost arc drifting outward in order, and the gilt rays, some snapped. On the
// left the apse's colossal columns curve round toward her; one has broken, and its upper drums lift apart along its own line. Over them the whole
// sky is torn, and something looks down at her. The host kneels round the summit, heads bowed. Six gilt-lipped channels run from her dais across
// the floor to us, that once carried the courses out into the world; all that runs in them now is void.
#include "sky_things.h"
enum { PAVE = 1, STONE, GILT, CLOUD, COLOS, SKYM, VOIDM, CAPS };
#define SKY_ID 6
#define NEARZ 2.6f
#define MIDRECT 200, 250, 1150, 430
#define FARZ 520.f
#define STEP .62f
#define SUN_DIR V(-.02f, 1, .02f)
#define SUN_TOP 17.f
#define SUN_SOFT 14.f
#define SUNHIT(p) (len2(p.x - DX, p.z - DZ) < 4.4f)
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 10.f
#define SHAFT_Z1 24.f
#define GBOX -24.f, 24.f, -1.4f, 18.f, 2.8f, 46.f
#define GCELL .17f
static const float DX = 9.4f, DZ = 16.6f, CR = 1.18f, CH_ = 14.2f;                       // the dais; a column's radius and height
struct Cl { float x, z; int s; }; static const Cl CL_[] = {{-18.6f, 19.6f, 1}, {-14.2f, 23.2f, 2}, {-9.8f, 27.2f, 3}, {-5.7f, 31.2f, 4}, {-2.2f, 35.4f, 5}, {1.2f, 39.8f, 6}};
static float gobo(v3 p) { float x = p.x - DX, z = p.z - DZ, a = atan2f(z, x), r = len2(x, z) / (2.75f + .30f * ns(V(cosf(a) * 2, sinf(a) * 2, 1)) + .16f * ns(V(cosf(a) * 6, sinf(a) * 6, 2))); return ss(1.28f, .50f, r); }
static void setup() {}
static float chans(float x, float z, float &w) { float d = 9; w = .30f; for (int i = 0; i < 6; i++) { float t = sat((12.0f - z) / 9.2f), x0 = 6.0f + 1.25f * i, x1 = -8.8f + 3.75f * i; float c = x0 + (x1 - x0) * powf(t, .85f + .10f * i) + .30f * sinf(t * 5 + i) * t; float sl = fabsf(x1 - x0) / 9.2f; float k = fabsf(x - c) / sqrtf(1 + sl * sl); if (z > 12.6f) k = len2(k, z - 12.6f); d = fminf(d, k); } return d; }
static float dais(v3 p) { float r = len2(p.x - DX, p.z - DZ), a = atan2f(p.x - DX, p.z - DZ), d = 9; for (int i = 0; i < 5; i++) { float R = 6.6f - .82f * i, y = .26f * (i + 1); float chip = .22f * fmaxf(0, ns(V(a * 5, i * 3.1f, 2)) - .22f) * 2; d = fminf(d, fmaxf(r - R + chip, p.y - y)); } return d; }
static float capital(v3 q, float R) { float y = q.y / R, r = len2(q.x, q.z), a = atan2f(q.z, q.x); float RR = R * (.92f + .55f * sq(sat(y / 1.35f))); float lv = fabsf(fr(a * 8 / 6.28318f + (y > .62f ? .5f : 0)) - .5f), f = fr(y / .62f); float d = r - RR - .22f * R * sq(f) * ss(.42f, .1f, lv); d = fmaxf(fmaxf(d, -q.y), q.y - 1.35f * R); d = fminf(d, box(q - V(0, 1.45f * R, 0), V(1.42f * R, .13f * R, 1.42f * R), .04f)); return d; }
static float column(v3 p, const Cl &c, int &part) { part = 0; v3 q = p - V(c.x, 0, c.z); float r = len2(q.x, q.z); if (r > CR + 1.4f) return r - CR - .9f; float a = atan2f(q.x, -q.z), d = 9; bool brk = c.s == 2; float R = CR * (1 - .012f * q.y);
  float base = fminf(box(q - V(0, .28f, 0), V(1.62f, .30f, 1.62f), .04f), fminf(len2(fmaxf(r - CR * 1.12f, 0), q.y - .80f) - .20f, len2(fmaxf(r - CR * 1.02f, 0), q.y - 1.16f) - .13f)); d = base;
  if (!brk) { float jt = fr(q.y / 2.35f + .3f * c.s), e = fminf(jt, 1 - jt) * 2.35f; float b = r - R - flutes(a, R, 20) + .05f * ss(.05f, .01f, e) + .10f * fmaxf(0, ns(V(q.x * .9f, q.y * .7f, q.z * .9f + c.s)) - .25f); d = fminf(d, fmaxf(b, q.y - CH_)); float k = capital(q - V(0, CH_, 0), CR); if (k < d) { d = k; part = 1; } }
  else { float b = r - R - flutes(a, R, 20); d = fminf(d, fmaxf(b, q.y - 5.6f - .5f * ns(V(q.x * 1.3f, 1, q.z * 1.3f)) - .35f * q.x)); static const float U[][4] = {{7.55f, .10f, .12f, .05f}, {10.35f, .34f, .30f, -.12f}, {13.6f, .75f, .55f, .22f}}; for (auto &u : U) { v3 k = q - V(u[1], u[0], u[1] * .3f); if (len(k) > 3.f) { d = fminf(d, len(k) - 2.3f); continue; } k = rotX(rotZ(k, -u[2] * .55f), u[3]); float rr = len2(k.x, k.z), aa = atan2f(k.x, -k.z); d = fminf(d, fmaxf(rr - R - flutes(aa, R, 20), fabsf(k.y) - 1.0f - .22f * ns(V(k.x * 1.4f, u[0], k.z * 1.4f)))); } }
  return d * .78f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // left, a drum of the broken column lying close to us. Right, the end of a ray of the glory, come down and snapped
    { v3 q = rotY(p - V(-4.0f, .42f, 3.9f), .5f); q = rotX(q, .06f); float r = len2(q.y, q.x), a = atan2f(q.x, q.y); float d = fmaxf(r - .82f - flutes(a, .82f, 18), fabsf(q.z) - .75f - .10f * ns(V(q.x * 3, q.y * 3, 1))); put(h, d * .75f, M + STONE); }
    { v3 a = V(3.0f, .16f, 3.9f), b = V(5.0f, .78f, 3.5f); v3 ab = nrm(b - a), q = p - a; float t = dot(q, ab); v3 k = q - ab * t; float w = .15f + .02f * t; float d = fmaxf(fabsf(k.y) * .8f + fabsf(k.z) * .8f + fabsf(k.x) * .3f - w, -t - .15f * ns(V(k.y * 22, k.z * 22, 1)) + 0); put(h, d * .75f, M + GILT); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    // the summit's floor, its edge, the channels
    { float e = len2(p.x - 2.f, (p.z - 14.f) * .86f) - 27.f; e = fmaxf(e, p.z - 45.f) + .5f * ns(V(p.x * .4f, 1, p.z * .4f)); if (p.y > 2.4f || e > 2) put(h, fmaxf(p.y - 1.7f, e - 1.5f), PAVE); else { Block b = paving(p.x, p.z, 1.25f, 1.9f, .7f, 9); float w, c = p.z < 13.2f ? chans(p.x, p.z, w) : 9; float y = b.out; if (c < .52f) { float N = ss(10.4f, 9.2f, p.z), rb = mixf(.02f + .05f * sqrtf(sat(1 - sq((c - .36f) / .10f))), .004f, N); y = mixf(mixf(mixf(-.16f, -.012f, N), rb, ss(.24f, .31f, c)), b.out, ss(.42f, .47f, c)); }   /* a rounded bar let into the floor, one surface with it */ put(h, fmaxf((p.y - y) * (c < .52f ? .26f : .75f), fmaxf(e, -p.y - 1.3f)), c < .27f && p.y < -.05f ? VOIDM : c > mixf(-1, .27f, ss(9.6f, 9.3f, p.z)) && c < mixf(.445f, .335f, ss(9.6f, 9.3f, p.z)) && (p.z > 9.5f || ns(V(p.x * 1.1f, 6, p.z * 1.1f)) + .3f * ns(p * 5.f) > -.22f) ? GILT : PAVE); put(h, dais(p) * .85f, STONE); } }
    for (auto &c : CL_) { int pt; float d = column(p, c, pt); put(h, d, pt ? CAPS : STONE); }
    // the halo: broken at the upper left, its stones drifting out in order; behind it the rays
    { v3 q = p - V(14.6f, 7.4f, 24.5f); if (box(q, V(13.f, 14.f, 1.6f)) > 2.f) put(h, box(q, V(13.f, 14.f, 1.6f)) - 1.f, GILT); else { q = rotY(q, .10f); float r = len2(q.x, q.y), a = atan2f(q.y, q.x); float R = 9.7f; float gap = (fabsf(remainderf(a - 2.45f, 6.28318f)) - .52f) * r; float d = fmaxf(fabsf(r - R) - .62f, fabsf(q.z) - .34f); d += .10f * ss(.10f, .02f, fabsf(fabsf(r - R) - .34f)); float seg = fabsf(fr(a * 26 / 6.28318f) - .5f) * r * .2417f; d += .06f * ss(.09f, .03f, seg); d = smax(d, -gap - .4f * ns(V(q.x, q.y, 1) * .9f), .06f); for (int i = 0; i < 4; i++) { float a0 = 2.02f + .27f * i, o = .7f + .8f * (i < 2 ? i : 3 - i) + .5f * i; v3 c = V(cosf(a0) * (R + o), sinf(a0) * (R + o), -.25f * i); v3 k = rotZ(q - c, a0 + .10f * (i - 1.5f)); d = fminf(d, box(k, V(.58f, .98f - .1f * (i & 1), .32f), .04f) + .08f * ns(k * 1.6f)); }
        put(h, d * .8f, GILT); float ry = 9; for (int i = 0; i < 18; i++) { float g = i * .349f + .12f; if (g > 3.5f && g < 5.9f) continue; bool lo = i & 1; float L = h1(i, 4) < .25f ? 6.6f + h1(i, 5) : lo ? 12.0f : 9.0f, r0 = 3.6f; v3 u = V(cosf(g), sinf(g), 0); v3 k = q - V(0, 0, .7f); float t = dot(k, u), w = len(k - u * t); float W = .20f * (L > 8 ? sat((L + .6f - t) / 3.f) : 1.f); ry = fminf(ry, fmaxf(w - W, fmaxf(r0 - t, t - L + (L < 8 ? .3f * ns(k * 4.f) : 0)))); } put(h, ry * .8f, GILT); } }
    // the host, far down round the summit
    { static const float K[][5] = {{-104.f, 128.f, 34.f, -14.f, 1}, {-26.f, 175.f, 40.f, -21.f, 2}}; for (auto &k : K) { v3 q = p - V(k[0], k[3], k[1]); float b = box(q - V(0, k[2] * .5f, 0), V(k[2] * .55f, k[2] * .8f, k[2] * .5f)); if (b > 5) { put(h, b - 2, COLOS); continue; } q = rotY(q, .3f); int pt; float d = kneel(q * (1 / k[2]), pt, k[4]) * k[2]; put(h, d, pt ? GILT : COLOS); put(h, fmaxf(fmaxf(fabsf(q.x + 5.f) - 15.f, fabsf(q.z) - 11.f), fabsf(q.y + 6.f) - 6.f), COLOS); } }
    // cloud, below and in heaps at the right
    { float y0 = -13.f - .035f * p.z, over = p.y - y0; if (over > 18) put(h, over - 14.f, CLOUD); else put(h, (over - 3.6f * ns(V(p.x * .015f, 1, p.z * .011f)) - billow(V(p.x, p.y * 1.3f, p.z * .8f), 16.f) + 3.f) * .55f, CLOUD); v3 q = p - V(212.f, 14.f, 172.f); float d = ell(q, V(66.f, 66.f, 40.f)); if (d < 24.f) d = d - billow(p, 24.f) - 4.f * ns(p * .02f) + 6.f; else d -= 13.f; put(h, d * .55f, CLOUD); } }
  if (VIS & 2) { const int M = 1000;   // pieces of the column, a gilt flake off the halo standing on edge
    { v3 q = rotY(p - V(-4.6f, .30f, 9.6f), .8f); put(h, len(q) > 1.6f ? len(q) - 1.2f : (box(rotZ(q, .3f), V(.55f, .30f, .40f), .05f) + .07f * ns(q * 2.2f) + .015f * ns(q * 8.f)) * .85f, M + STONE); q = rotY(p - V(-3.7f, .11f, 9.1f), -.4f); put(h, len(q) > .8f ? len(q) - .5f : (box(q, V(.20f, .12f, .15f), .02f) + .02f * ns(q * 7.f)) * .85f, M + STONE); }
    { v3 q = p - V(-1.35f, .22f, 11.6f); if (len(q) > 1.3f) put(h, len(q) - 1.f, M + GILT); else { q = rotX(rotY(q, -.4f), .5f); put(h, (fmaxf(fabsf(q.x) - .52f, fmaxf(fabsf(q.y) - .24f, fabsf(q.z) - .07f)) + .07f * ns(q * 4.f)) * .8f, M + GILT); } }
    { v3 q = p - V(3.4f, .07f, 11.7f); put(h, len(q) > .8f ? len(q) - .5f : (box(rotY(q, .6f), V(.19f, .09f, .14f), .02f) + .02f * ns(q * 7.f)) * .85f, M + STONE); } }
  return h; }
static float shaftat(v3 p) { float x = p.x - DX, z = p.z - DZ, r = len2(x, z) / 2.7f; (void)z; float s1 = ns(V(p.x * 1.9f + .10f * p.y, .4f, 3)), s2 = ns(V(p.x * 5.2f + .10f * p.y, 1.7f, 3)); return ss(1.30f, .05f, r) * fmaxf(0, .62f + 1.25f * s1 + .75f * s2) * (.75f + .06f * p.y); }      // rays, not a solid: dark between them, thinning to nothing at its sides
static const Lamp LAMPS[] = { {{DX, 3.4f, DZ - 1.6f}, {1.f, .93f, .78f}, 9.f, 24, 1}, {{DX - 1.f, 9.f, DZ + 2.f}, {1.f, .90f, .70f}, 6.5f, 26, 0}, {{-9.f, 9.f, 12.f}, {.56f, .50f, .76f}, 2.0f, 32, 0}, {{-1.4f, 2.4f, 3.f}, {.70f, .66f, .80f}, .8f, 12, 0}, {{-40.f, 40.f, 100.f}, {.60f, .54f, .80f}, 5.f, 160, 0} };
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 D = hex(0x625f6c), L = hex(0xb8b2b4);
  switch (s.id) {
    case SKY_ID: { static const Storm K = {{.27f, .235f, .33f}, {.095f, .080f, .135f}, {.195f, .165f, .24f}, {.13f, .10f, .17f}, .60f, -.04f}; stormSky(s, K, .8f, .5f, 17); v3 d = -s.v; float az = d.x / d.z, el = d.y / d.z; float bx = az - .625f; s.al = s.al + V(1.0f, .92f, .72f) * (expf(-sq(bx / .13f)) * .48f * ss(-.06f, .1f, el) + .25f * expf(-sq(bx / .34f)));
      float x = az + .43f, y = el - .325f, ln = 0; if (lookIn(s.al, ln, x, y, .46f, .165f, 13.f, .02f, .005f, .205f, .20f, -.05f, hex(0x6a5a9c), hex(0x9a8cb8))) s.ln = ln; break; }
    case CLOUD: { cloudSurf(s, hex(0x352e44), hex(0x8c8294), 0); float w = expf(-sq((p.x / p.z - .66f) / .24f)); s.al = mix3(s.al * V(.58f, .55f, .70f), s.al * V(1.45f, 1.30f, 1.05f), w); s.gv = V(.016f, .014f, .026f) + V(.11f, .09f, .06f) * w; break; }
    case PAVE: { if (p.y < -.2f) { paleSurf(s, Block{0, 9, .5f, .3f, 0, 0}, D, L); break; } Block b = paving(p.x, p.z, 1.25f, 1.9f, .7f, 9); paleSurf(s, b, D * .95f, L * .95f); s.wet = .55f; s.gl = 28; burned(s, strike(p.x + 1.6f, (p.z - 9.6f) * 1.2f, 3.6f, 19)); float w, c = p.z < 13.4f ? chans(p.x, p.z, w) : 9; if (c < .49f && p.z > 9.5f) s.ln = .8f; if (p.z < 9.5f) s.ln = fmaxf(s.ln, .5f * ss(.012f, .003f, fminf(fabsf(c - .27f), fabsf(c - .335f)))); break; }
    case VOIDM: { voidSurf(s); float w, c = chans(p.x, p.z, w); if (c > .20f) { s.al = V(.16f, .11f, .28f); } float f = fbm(V(p.x * 1.6f, 1, p.z * 1.6f), 3); if (fabsf(f) < .02f) s.al = V(.10f, .07f, .18f); break; }
    case STONE: { if (id0 >= 1000 && id0 < 2000) { paleSurf(s, Block{0, 9, .6f, .3f, 0, 0}, D, L); break; } if (id0 >= 2000) { paleSurf(s, Block{0, 9, .5f, .3f, 0, 0}, D, L); burned(s, strike(p.x + 3.9f, p.y - .7f, 1.4f, 3)); break; } float r = len2(p.x - DX, p.z - DZ); if (r < 7.f && p.y < 1.6f) { float a = atan2f(p.x - DX, p.z - DZ), j = fr(a * 22 / 6.28318f + .5f * floorf(p.y / .26f)); paleSurf(s, Block{0, fminf(j, 1 - j) * r * .285f, .7f, .3f, 0, 0}, D, L); float y = fr(p.y / .26f + .02f); if (fabsf(s.n.y) < .5f && y > .74f) giltSurf(s, a * r, p.y, .24f); burned(s, strike(p.x - 6.2f, (p.z - 11.8f) * 1.1f + p.y, 3.f, 7)); break; } float j = 9; int k = 0; float bd = 1e9f; for (auto &c : CL_) { float d = len2(p.x - c.x, p.z - c.z); if (d < bd) { bd = d; k = c.s; } } if (k != 2) { float t = fr(p.y / 2.35f + .3f * k); j = fminf(t, 1 - t) * 2.35f; } paleSurf(s, Block{0, j, h1(k, 3), .3f, 0, 0}, D, L); if (k == 2 || k == 4) burned(s, strike((p.x - (k == 2 ? -14.f : -5.8f)) * 1.f, (p.y - 5.f) * .5f, 3.6f, k)); break; }
    case CAPS: giltSurf(s, atan2f(p.x + 5.7f, p.z) * 6 + p.x, p.y, .42f); break;
    case GILT: giltSurf(s, p.x + p.z * .6f, p.y + (fabsf(s.n.y) > .7f ? p.z : 0), p.z > 100 ? 5.f : p.z > 20 ? .55f : id0 >= 1000 ? .13f : .22f); break;
    case COLOS: { float n = fbm(p * .10f, 4), dr = ss(.1f, .5f, ns(V(p.x * .12f, p.y * .02f, p.z * .12f))); s.al = mix3(hex(0x625e72), hex(0x9a94a2), .5f + .6f * n); s.al = mix3(s.al, s.al * .72f, dr); float j = fr(p.y / 4.2f + .1f * ns(p * .05f)); s.ln = .13f * ss(.03f, .01f, fminf(j, 1 - j)) * ss(.0f, .3f, ns(p * .11f + V(4, 0, 0))) * (p.y < 14.f); break; }
  }
  s.id = id0; }
#include "main.h"
