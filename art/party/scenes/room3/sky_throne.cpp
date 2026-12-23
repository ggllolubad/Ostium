// World XV, the Torn Sky: THE THRONE STEPS. Rebuilt in real space, 2026-12-23, from its description.
// A slab of heaven's pavement adrift in the storm. At the back, broad black steps with gilded risers go up to where the Mother's seat was: only its
// gilded footing is left, the bolts sheared; the lions' plinths on either side are empty. Over it stands the canopy on four gilded posts, its
// black cloth in ribbons, and one shaft of white light comes down onto nothing. The sky behind is torn in two places, and both are looking in.
#include "sky_things.h"
enum { PAVE = 1, BLACK, GILT, CLOTHB, STONE, SKYM, FEATH, IRON, DRUM };
#define SKY_ID 6
#define NEARZ 2.6f
#define MIDRECT 200, 150, 1300, 430
#define FARZ 90.f
#define STEP .62f
#define SUN_DIR V(-.05f, 1, .10f)
#define SUN_TOP 12.f
#define SUN_SOFT 10.f
#define SUNHIT(p) (len2(p.x - .2f + .05f * (12.f - p.y) * 0 - .0f, p.z - 15.9f) < 3.7f)
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 12.f
#define SHAFT_Z1 19.4f
#define GBOX -12.f, 12.f, -1.6f, 9.6f, 2.8f, 24.f
#define GCELL .08f
static const float CZ0 = 15.9f, RI = .30f; static const int NS = 6;                      // the seat's middle; the steps
static float gobo(v3 p) { float x = p.x - .1f + .05f * p.y, z = p.z - CZ0 - .10f * p.y + .5f, a = atan2f(z, x), r = len2(x, z) / (2.35f + .35f * ns(V(cosf(a) * 2, sinf(a) * 2, 1)) + .20f * ns(V(cosf(a) * 6, sinf(a) * 6, 2))); return ss(1.12f, .82f, r); }
static void setup() {}
static float slabEdge(v3 p) { float x = fabsf(p.x), a = atan2f(p.x, p.z - 8.f); return fmaxf(p.z - 20.6f, x - 10.6f) + .8f * ns(V(a * 3.1f, 1, 1)) + .35f * ns(V(p.x * .9f, 2, p.z * .9f)) + .12f * ns(V(p.x * 3, 2, p.z * 3)); }
static float steps(v3 p, int &ri) { float hx = 4.7f, hz = 3.1f, d = 9; ri = 0; for (int i = 0; i < NS; i++) { v3 c = V(0, RI * (i + .5f), CZ0 + .20f * i); float wx = hx - .58f * i, wz = hz - .48f * i; v3 q = p - c; float chip = .10f * fmaxf(0, ns(V(p.x * 1.1f + i * 3, p.y * 2, p.z * 1.1f)) - .12f) * 2.6f + (i == 2 ? .9f * fmaxf(0, .55f - len(V(p.x - 2.6f, p.y - .8f, p.z - CZ0 + wz))) : 0) + (i == 4 ? .8f * fmaxf(0, .5f - len(V(p.x + 1.2f, p.y - 1.4f, p.z - CZ0 + wz - .6f))) : 0); float k = box(q, V(wx, RI * .5f, wz), .015f) + chip; if (k < d) { d = k; ri = i; } } return d; }
static float post(v3 p, float h, float r) { float y = p.y / h, rr = len2(p.x, p.z), a = atan2f(p.z, p.x); float R = r * (1 - .12f * y) + .5f * r * expf(-sq((y - .02f) / .03f)) + .35f * r * expf(-sq((y - .5f) / .012f)) + .55f * r * expf(-sq((y - .95f) / .025f)); R += .10f * r * sinf(a * 5 + p.y * 5.5f) * ss(.06f, .1f, y) * ss(.92f, .88f, y); float d = fmaxf(rr - R, fabsf(p.y - h * .5f) - h * .5f); return fminf(d, len(p - V(0, h + r * .7f, 0)) - r * 1.1f) * .8f; }
struct Fr_ { float x, y, z, rx, ry, rz; int k; float s; }; static const Fr_ FR[] = {{-8.8f, 5.0f, 21.f, .3f, .4f, .15f, 0, 1.1f}, {9.3f, 5.6f, 22.f, -.2f, -.5f, -.3f, 0, .9f}, {-3.5f, 6.6f, 23.5f, .1f, .5f, .25f, 1, 1.f}, {5.0f, 4.1f, 24.f, .5f, .2f, .6f, 2, .8f}, {-6.6f, 1.9f, 22.6f, .2f, .8f, -.5f, 2, .7f}, {8.0f, 2.2f, 23.f, .9f, .1f, .2f, 3, .8f}, {-10.4f, 3.0f, 24.f, .1f, .3f, .8f, 3, .9f}, {3.0f, 7.5f, 25.f, .4f, .4f, -.2f, 3, .7f}};
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // left, the stump of a gilded column on its base, fused where it was struck. Right, a strip of the canopy's cloth, a scorched feather hung in it
    { v3 q = p - V(-3.8f, 0, 3.9f); float r = len2(q.x, q.z), a = atan2f(q.x, -q.z); float d = r - .50f - flutes(a, .5f, 16) * ss(.45f, .6f, p.y); d = fmaxf(d, p.y - 2.05f - .35f * q.x - .22f * ns(V(q.x * 3, 1, q.z * 3)) - .08f * ns(V(q.x * 11, 1, q.z * 11))); d = fminf(d, len2(fmaxf(r - .54f, 0), p.y - .36f) - .10f); d = fminf(d, fmaxf(fmaxf(fabsf(q.x), fabsf(q.z)) - .74f, p.y - .24f) - .02f); d -= .05f * ss(.35f, .05f, len(V(q.x - .2f, p.y - 1.9f, q.z + .4f))) * (1 + ns(p * 9.f)); put(h, d * .75f, M + GILT); }
    { put(h, cone(p, V(2.9f, 2.95f, 3.9f), V(4.8f, 3.02f, 3.9f), .055f, .055f), M + GILT); float f; v3 q = p - V(3.62f, 2.92f, 3.9f); float d = hanging(q, .62f, 1.85f, .05f, .55f, 5, f); put(h, d, M + CLOTHB); v3 k = rotZ(p - V(3.12f, 1.28f, 3.82f), .25f); if (len(k) < .5f) { float t = (k.y + .32f) / .64f, w = .055f * powf(sat(sinf(3.1416f * powf(sat(t), .7f))), .7f); float e = fmaxf(fabsf(k.x + .05f * sq(t)) - w + .012f * ss(.2f, .5f, ns(V(k.x * 9, k.y * 20, 1))), fmaxf(fabsf(k.z) - .006f, fabsf(k.y) - .32f)); e = fminf(e, cone(k, V(0, -.40f, 0), V(-.05f, .30f, 0), .008f, .003f)); put(h, e * .8f, M + FEATH); } else put(h, len(k) - .4f, M + FEATH); }
    if (VIS == 4) return h; }
  if (VIS & 1) { int ri;
    { float e = slabEdge(p); if (p.y > 1.2f) put(h, p.y - .8f, PAVE); else { Block b = paving(p.x, p.z, 1.05f, 1.6f, .9f, 12); put(h, fmaxf(fmaxf((p.y - b.out) * .75f, (e - ashlar(p.x + p.z, p.y, .4f, 1.f, 1.f, 6).out) * .75f), -p.y - 1.2f - .5f * ns(V(p.x * .8f, 1, p.z * .8f))), PAVE); } }
    { float b = box(p - V(0, 1.f, CZ0), V(5.f, 1.2f, 3.4f)); if (b > .6f) put(h, b, BLACK); else { float d = steps(p, ri); v3 q = p - V(0, 0, CZ0); float wz = 3.1f - .48f * ri - .20f * ri, wx = 4.7f - .58f * ri; bool riser = q.z < -wz + .05f || fabsf(q.x) > wx - .05f; float y = fr(p.y / RI); put(h, d * .85f, riser && y > .16f && y < .84f ? GILT : BLACK); } }
    // the seat's footing, its four sheared bolts
    { v3 q = p - V(0, RI * NS, CZ0 + 1.0f); float b = box(q - V(0, .2f, 0), V(1.1f, .4f, .7f)); if (b > .4f) put(h, b, GILT); else { float d = box(q - V(0, .11f, 0), V(1.0f, .11f, .55f), .03f); d = fminf(d, box(q - V(0, .25f, .03f), V(.86f, .05f, .46f), .02f)); d = fmaxf(d, -(box(q - V(.05f, .32f, 0), V(.55f, .07f, .26f), .04f) + .03f * ns(q * 6.f))); put(h, d, GILT); for (float x : {-.72f, .72f}) for (float z : {-.33f, .36f}) put(h, fmaxf(len2(q.x - x, q.z - z) - .055f, q.y - .37f - .5f * (q.x - x) - .02f * ns(q * 30.f)) * .8f, IRON); } }
    for (float s : {-1.f, 1.f}) { v3 q = p - V(6.0f * s, 0, CZ0 - 2.0f); float b = box(q - V(0, .55f, 0), V(.8f, .62f, .95f)); if (b > .3f) { put(h, b, BLACK); continue; } put(h, box(q - V(0, .52f, 0), V(.58f, .50f, .74f), .02f), BLACK); put(h, fminf(box(q - V(0, 1.06f, 0), V(.70f, .065f, .86f), .02f), box(q - V(0, .07f, 0), V(.70f, .08f, .86f), .02f)), GILT); for (float x : {-.3f, .3f}) put(h, fmaxf(ell(q - V(x, 1.12f, -.45f + .7f * (x > 0 && s > 0)), V(.12f, .10f, .16f)), 1.1f - q.y) + .02f * ns(q * 9.f), GILT); }   // stumps of the lions' paws
    // the canopy
    { float b = box(p - V(0, 4.2f, CZ0 + 1.f), V(2.6f, 3.0f, 1.9f)); if (b > .6f) put(h, b, GILT); else { for (float x : {-2.05f, 2.05f}) for (float z : {-.25f, 2.3f}) { bool br = x > 0 && z > 0; float d = post(p - V(x, RI * (z < 0 ? 4 : 5), CZ0 + z), 4.4f, .115f); if (br) d = fmaxf(d, p.y - 4.4f - .3f * ns(p * 5.f)); put(h, d, GILT); } float ty = 5.75f; for (float z : {-.25f, 2.3f}) put(h, box(p - V(0, ty, CZ0 + z), V(2.25f, .10f, .10f), .02f), GILT); for (float x : {-2.05f, 2.05f}) put(h, box(p - V(x, ty, CZ0 + 1.0f), V(.09f, .09f, 1.35f), .02f), GILT); float f; static const float C[][4] = {{-1.55f, .42f, 1.0f, 1}, {-.55f, .30f, .7f, 2}, {.65f, .38f, 1.9f, 3}, {1.45f, .46f, 2.7f, 4}}; for (auto &c : C) put(h, hanging(p - V(c[0], ty - .06f, CZ0 - .27f), c[1], c[2], .05f, .5f, c[3], f), CLOTHB); static const float E[][4] = {{-1.2f, .7f, 1.3f, 6}, {.9f, .5f, .9f, 7}}; for (auto &c : E) put(h, hanging(p - V(c[0], ty - .06f, CZ0 + 2.32f), c[1], c[2], .05f, .5f, c[3], f), CLOTHB); } }
    // what is left of heaven near by, turning in the wind
    for (auto &f : FR) { v3 q = p - V(f.x, f.y, f.z); if (len(q) > 2.6f) { put(h, len(q) - 2.f, GILT); continue; } q = rotX(rotZ(rotY(q, f.ry), f.rz), f.rx) * (1 / f.s); float d; if (f.k == 0) { float r = len2(q.x, q.z), a = atan2f(q.x, q.z); d = fmaxf(r - .62f - flutes(a, .62f, 16), fabsf(q.y) - .52f - .10f * ns(V(q.x * 3, 1, q.z * 3))); } else if (f.k == 1) { float r = len2(q.x, q.y + 1.2f), a = atan2f(q.x, q.y + 1.2f); d = fmaxf(fmaxf(fabsf(r - 1.55f) - .22f, fabsf(q.z) - .2f), (fabsf(a) - .85f) * r + .15f * ns(q * 4.f)); } else if (f.k == 2) { d = 9; for (int i = 0; i < 3; i++) d = fminf(d, box(q - V(.28f * i - .3f, .2f * i - .2f, 0), V(.30f, .10f, .7f), .02f)); d += .05f * ns(q * 3.f); } else d = box(q, V(.30f, .20f, .24f), .03f) + .08f * ns(q * 3.f); put(h, d * f.s * .75f, f.k == 3 ? BLACK : GILT); } }
  if (VIS & 2) { const int M = 1000;   // on the pavement: a gilded finial off a post, a rag of the cloth, two pieces of the steps
    { v3 q = p - V(-3.9f, .13f, 9.4f); float d = len(q - V(0, .02f, 0)) - .15f; d = smin(d, cone(q, V(.10f, 0, 0), V(.42f, -.06f, .10f), .07f, .05f), .04f); put(h, d + .01f * ns(q * 9.f), M + GILT); }
    { v3 q = p - V(3.5f, .02f, 9.2f); if (len(q) > 1.2f) put(h, len(q) - .9f, M + CLOTHB); else { float a = atan2f(q.z, q.x), r = len2(q.x, q.z * 1.5f); float y = .06f + .05f * sinf(q.x * 9 + 2 * ns(q * 3.f)) + .04f * sinf(q.z * 13 + q.x * 4); put(h, fmaxf(fabsf(q.y - y) - .010f, r - .62f - .16f * ns(V(cosf(a) * 3, sinf(a) * 3, 1)) - .06f * ns(V(cosf(a) * 11, sinf(a) * 11, 1))) * .6f, M + CLOTHB); } }
    { v3 q = rotY(p - V(-1.7f, .16f, 10.8f), .5f); put(h, len(q) > 1.f ? len(q) - .7f : (box(rotZ(q, .14f), V(.32f, .15f, .22f), .03f) + .03f * ns(q * 5.f)) * .85f, M + BLACK); q = rotY(p - V(2.1f, .12f, 11.4f), -.7f); put(h, len(q) > 1.f ? len(q) - .7f : (box(q, V(.24f, .12f, .30f), .03f) + .03f * ns(q * 5.f)) * .85f, M + BLACK); } }
  return h; }
static float shaftat(v3 p) { return .75f + .35f * ns(V(p.x * 1.4f, p.y * .12f, p.z * 1.4f)); }
static const Lamp LAMPS[] = { {{.1f, 3.0f, CZ0 - .4f}, {.90f, .90f, 1.f}, 4.5f, 10, 1}, {{-7.f, 6.f, 7.f}, {.56f, .52f, .72f}, 1.7f, 22, 0}, {{8.f, 5.f, 10.f}, {.50f, .44f, .68f}, 1.5f, 18, 0}, {{0, 5.f, 30.f}, {.60f, .54f, .80f}, 4.f, 26, 0}, {{-2.f, 2.2f, 2.9f}, {.72f, .68f, .78f}, .8f, 9, 0} };
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case SKY_ID: { static const Storm K = {{.165f, .15f, .195f}, {.060f, .055f, .080f}, {.135f, .12f, .165f}, {.10f, .09f, .14f}, .75f, -.05f}; stormSky(s, K, 0, 1, 11); v3 d = -s.v; float az = d.x / d.z, el = d.y / d.z; s.al = s.al + V(.30f, .29f, .36f) * expf(-sq(az / .20f)) * ss(-.05f, .3f, el); static const float T[][7] = {{-.70f, .345f, .235f, .10f, 3, .085f, .10f}, {.60f, .315f, .26f, .095f, 8, .115f, -.08f}}; int i = 0; for (auto &t : T) { float x = az - t[0], y = el - t[1], r = rent(x, y, t[2], t[3], t[4]); if (r < 0) { float ln; s.al = voidEye((x - .01f) / t[5], (y - .002f) / t[5], t[6], -.04f, i ? hex(0x7c5ca8) : hex(0x5c6c94), ln); s.ln = .8f * ln; if (r > -.035f) s.al = V(.42f, .38f, .54f); if (!i) { float ln2; float x2 = (x - .165f) / .036f, y2 = (y + .012f) / .036f; if (len2(x2 * .8f, y2) < 1.1f) { s.al = voidEye(x2, y2, -.05f, .0f, hex(0x7c5ca8), ln2); s.ln = .8f * ln2; } } } i++; } break; }
    case PAVE: { if (p.y < -.12f) { paleSurf(s, ashlar(p.x + p.z, p.y, .4f, 1.f, 1.f, 6), hex(0x24212a), hex(0x4a4650)); break; } Block b = paving(p.x, p.z, 1.05f, 1.6f, .9f, 12); paleSurf(s, b, hex(0x2c2a32), hex(0x5a5660)); s.wet = .7f; s.gl = 30; float r = len2(p.x, p.z - 9.2f), g = fminf(fabsf(r - 3.4f), fabsf(r - 6.6f)); float a = atan2f(p.x, p.z - 9.2f); if (r > 3.4f && r < 6.6f) g = fminf(g, fabsf(fr(a * 12 / 6.28318f) - .5f) * r * .5236f); if (g < .075f && ns(p * .7f) < .22f) giltSurf(s, p.x, p.z, .20f); if (g > .075f && g < .092f) s.ln = .5f; burned(s, strike(p.x - 1.0f, (p.z - 9.6f) * 1.2f, 3.6f, 13)); break; }
    case BLACK: { float n = fbm(p * 2.f, 4); s.al = mix3(hex(0x1e1c24), hex(0x4c4854), .4f + .6f * n); float f = fabsf(fbm(p * 1.3f + V(3, 1, 8), 4)); s.ln = .5f * ss(.018f, .005f, f); s.wet = .8f; s.gl = 34; break; }
    case GILT: giltSurf(s, p.x + p.z * .8f, p.y + (fabsf(s.n.y) > .7f ? p.z : 0), id0 >= 2000 ? .15f : id0 >= 1000 ? .10f : p.z > 20 ? .34f : .20f); if (id0 >= 2000 && p.x < 0) burned(s, strike(p.x + 3.6f, p.y - 1.7f, 1.6f, 5)); else if (id0 < 1000 && p.z < 20) burned(s, strike(p.x - 1.4f, (p.y - 1.1f) * 1.4f, 1.6f, 5)); break;
    case CLOTHB: { float n = ns(p * 7.f); s.al = mix3(hex(0x17151b), hex(0x3a3640), .4f + .4f * n); float f = fr(p.x * 40); s.ln = .2f * ss(.2f, .06f, fminf(f, 1 - f)) * (s.px < .01f); s.wet = .1f; break; }
    case FEATH: { float f = fr(p.y * 46 + fabsf(p.x - 3.1f) * 60); s.al = mix3(hex(0xcac6c4), hex(0x4a4448), ss(1.30f, 1.05f, p.y)); s.ln = .35f * ss(.2f, .06f, fminf(f, 1 - f)); break; }
    case IRON: blackIron(s, .5f); s.al = s.al * 1.4f; break;
  }
  s.id = id0; }
#include "main.h"
