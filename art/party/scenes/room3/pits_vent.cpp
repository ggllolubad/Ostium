// World IV, the Sulphur Pits: THE VENTS. Rebuilt in real space, 2026-12-23, from its description.
// Below the last timbered workings the miners broke into a cavern where the brimstone was born. Nothing here is built. The company stands on
// a crusted shelf at the edge of the toad pool: hot ochre water standing in steps behind scalloped dams of its own making. Across it the
// vents breathe. The greatest has grown itself a chimney of yellow crystal and burns with a standing flame that lights the vault from below;
// lesser ones gutter along the shore. A flowstone pillar joins floor to roof on the left, a great curtain hangs on the right. High in the
// far wall the deep seam's adit opens, its ladder hanging broken, a miner's lamp still burning in its mouth.
#include "surf.h"
#include "things.h"
enum { ROCK = 1, WATER, SHELF, FLOW, SULPH, FLAME, OAK, IRON, HORN, CHIM, ORE };
#define WATER_ID 2
#define NEARZ 2.4f
#define MIDRECT 300, 250, 1000, 425
#define FARZ 34.f
#define STEP .58f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 8.f
#define SUN_SOFT 8.f
#define GBOX -12.8f, 12.8f, -.9f, 8.2f, 2.6f, 21.f
#define GCELL .085f
#define VOLUME 1
#define VOL_Z0 7.f
#define VOL_Z1 19.f
#define VOL_N 48
static const Strata BEDS = {{.12f, .98f, .10f}, {.95f, -.12f, .28f}, {-.28f, -.06f, .95f}, .66f, 2.1f, .50f, 3.4f, 8};
static const float CX0 = .75f, CZ0 = 14.2f, CH_ = 1.95f;                          // the great vent
struct Vn { float x, z, h; }; static const Vn VN[] = {{-3.9f, 14.6f, .75f}, {5.9f, 14.0f, .95f}, {2.6f, 13.5f, .55f}, {-7.6f, 13.6f, .5f}};
static void setup() {}
static float roofY(float x, float z) { return 6.5f + .5f * sinf(x * .45f + .6f) + .5f * ns(V(x * .35f, 1, z * .35f)); }
static float air(v3 p) { float a = smin(smin(p.x + 11.4f, 11.6f - p.x, 1.f), smin(roofY(p.x, p.z) - p.y, 19.6f - p.z - .25f * p.y, 2.2f), 2.4f); float ad = fmaxf(len2((p.x + 5.4f) * .95f, p.y - 4.55f) - .95f, 16.f - p.z); return smax(a, -ad, .2f); }
static float rockOut(v3 p, float &e) { Bed b = strata(p, BEDS, .45f); e = b.edge; return b.out * .9f + .30f * ns(p * .5f + V(3, 0, 1)) + (PX < .04f ? .02f * ns(p * 3.3f) : 0) + (PX < .02f ? .007f * ns(p * 9.f) : 0); }
static float ed(float x, int k) { float b = k == 0 ? 7.35f : k == 1 ? 9.6f : 11.9f; float s = x * (k == 0 ? 1.05f : k == 1 ? .85f : .7f) + k * 1.7f + .5f * sinf(x * .6f + k); return b + .45f * sinf(x * .5f + k * 2) - .42f * fabsf(sinf(s)); }   // the scalloped dams' outer edges
static const float LV[] = {-.05f, .02f, .10f};                                    // the water behind each
static float ground(v3 p, float &wl) { float y = .05f * ns(V(p.x * .8f, 1, p.z * .8f)) + .022f * ns(V(p.x * 2.8f, 4, p.z * 2.8f)) + (PX < .03f ? .010f * ns(V(p.x * 9, 4, p.z * 9)) : 0); wl = -9; for (int k = 0; k < 3; k++) { float d = p.z - ed(p.x, k); if (d > -.30f) { float lip = LV[k] + .020f + .014f * ns(V(p.x * 4, k, 1)); float in = LV[k] - .34f * ss(.10f, .8f, d); float out = k ? LV[k - 1] - .30f : -.0f; y = mixf(mixf(out, lip, ss(-.26f, -.02f, d)), in, ss(.08f, .22f, d)); wl = d > .04f ? LV[k] : wl; } } float sh = p.z - 13.1f - .35f * sinf(p.x * .8f) - .25f * ns(V(p.x * .7f, 2, 1)); if (sh > -.8f) { y = mixf(y, .34f + .42f * fmaxf(0, sh) * (1 + .4f * ns(V(p.x * .8f, 1, p.z * .8f))) + .07f * ns(V(p.x * 2.2f, 6, p.z * 2.2f)), ss(-.5f, .3f, sh)); y += ss(16.4f, 18.6f, p.z + .5f * ns(V(p.x * .9f, 7, 2))) * (.34f + .42f * ns(V(p.x * .75f, 8, p.z * .5f)) + .16f * ns(V(p.x * 2.3f, 8, p.z * 2.3f))); { Vo o = voro(V(p.x * .9f, 3, p.z * .9f)); y += ss(15.6f, 17.4f, p.z) * (.25f + .95f * o.r) * sqrtf(fmaxf(0, .42f - o.a * o.a)) * 1.5f; } } return y; }   // fallen blocks along the foot of the back wall
static float crystals(v3 p, float h, int seed) { float d = 9; for (int i = 0; i < 9; i++) { float a = h1(i, seed) * 6.283f, t = .15f + .75f * h1(i, seed, 2), l = h * (.45f + .55f * h1(i, seed, 3)) * (1 - .35f * t); v3 dr = nrm(V(cosf(a) * t, 1, sinf(a) * t)), f = V(cosf(a) * h * .35f * t, -.03f, sinf(a) * h * .35f * t); v3 q = p - f; float y = dot(q, dr); v3 r = q - dr * y; float w = h * (.10f + .05f * h1(i, seed, 4)); v3 u = nrm(cross(dr, V(.3f, .1f, 1))), v = cross(dr, u); float x1 = fabsf(dot(r, u)), x2 = fabsf(dot(r, v)), hx = fmaxf(x1 * .866f + x2 * .5f, x2); float cap = (y - l + w) * .62f + hx * .7f - w * .62f; d = fminf(d, fmaxf(fmaxf(hx - w, cap), -y)); } return d * .9f; }
static float chimney(v3 p, float h, int seed) { float r = len2(p.x, p.z), a = atan2f(p.z, p.x), y = p.y / h; float R = h * (.56f - .46f * powf(sat(y), .60f)) + .55f * fmaxf(0, -p.y) + .08f * h * ns(V(cosf(a) * 1.6f, y * 3, sinf(a) * 1.6f + seed)) + .035f * h * ns(V(cosf(a) * 5, y * 9, sinf(a) * 5 + seed)); { float st = fr(y * 5.5f + .5f * ns(V(cosf(a) * 1.5f, 1, sinf(a) * 1.5f + seed))); R += .030f * h * (1 - .6f * sat(y)) * sq(1 - st) * ss(-.45f, .35f, ns(V(cosf(a) * 2.2f, y * 3, sinf(a) * 2.2f + seed))); /* crust laid down in lips, one spill over another */ R += .02f * h * fabsf(sinf(a * 9 + 2 * y + seed)) * (1 - st); } float o = fmaxf(r - R, p.y - h - .06f * ns(V(a * 3, seed, 1))), in = fmaxf(r - R * .55f, h * .55f - p.y); return fmaxf(o, -in) * .75f; }
// flowstone: ribs and folds running down
static float flow(v3 p, float r0, float a, float seed) { return .055f * fabsf(sinf(a * 7 + seed + .8f * sinf(p.y * .9f))) * r0 + .035f * fabsf(sinf(a * 17 + 1.4f * sinf(p.y * 1.7f + seed))) * r0 + .030f * ns(V(cosf(a) * 3, p.y * 1.6f, sinf(a) * 3)); }
struct Dr { float x, z, l, r; }; static const Dr DR[] = {{-8.4f, 12.2f, 1.5f, .3f}, {-2.6f, 12.8f, 1.2f, .22f}, {-1.7f, 13.4f, 2.0f, .26f}, {-3.2f, 16.f, 1.6f, .3f}, {3.6f, 13.2f, 1.7f, .28f}, {4.5f, 12.2f, 1.1f, .2f}, {2.6f, 16.2f, 1.5f, .3f}, {9.2f, 12.6f, 1.9f, .34f}, {-6.f, 9.6f, .9f, .2f}, {1.0f, 11.f, .9f, .17f}, {5.2f, 16.f, 2.2f, .36f}, {-9.4f, 15.f, 2.4f, .4f}};
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // the lip of the crack we came down by: rock overhead and at the left; crystal grown on the right
    float o = archSeg(p.x - .1f, p.y + .1f, 3.75f, 1.55f, 1.55f) - .25f * ns(V(p.x * 1.3f, p.y * 1.3f, 2)); float w = fmaxf(-o, fabsf(p.z - 3.6f) - .45f); if (w > .5f) put(h, w - .35f, M + ROCK); else { v3 q = p; q.z = p.z; Bed b = strata(q * 1.5f, BEDS, .4f); put(h, (w - b.out * .30f - .05f * ns(p * 3.f) + .06f) * .7f, M + ROCK); }
    { v3 q = p - V(2.95f, -.05f, 3.6f); put(h, len(q) > 1.1f ? len(q) - .8f : crystals(q, .55f, 3), M + SULPH); q = p - V(3.5f, -.05f, 3.4f); put(h, len(q) > 1.4f ? len(q) - 1.f : crystals(q, .75f, 6), M + SULPH); q = p - V(-2.95f, -.05f, 3.5f); put(h, len(q) > .8f ? len(q) - .6f : crystals(q, .40f, 9), M + SULPH); }
    if (VIS == 4) return h; }
  if (VIS & 1) { float a = air(p), e; if (a > 1.7f) put(h, a - 1.2f, ROCK); else { v3 q = onto(air, p, a); put(h, (a - rockOut(q, e) + .15f) * .8f, ROCK); }
    if (p.y > 3.4f) put(h, p.y - 2.9f, SHELF);   /* the heaped blocks at the back stand higher than a man: cut lower they made a ruled edge */ else { float wl, y = ground(p, wl); put(h, (p.y - y) * .62f, SHELF); if (wl > -5) put(h, p.y - wl + (PX < .05f ? .002f * ns(V(p.x * 2, 1, p.z * 3)) : 0), WATER); }
    // the pillar and the curtain
    { float r = len2(p.x + 6.6f, p.z - 11.2f), a1 = atan2f(p.z - 11.2f, p.x + 6.6f), y = p.y, R = .62f + .95f * sq(sat(1 - y / 1.7f)) + .85f * sq(sat((y - 3.4f) / 3.f)); if (r - R > .6f) put(h, r - R - .25f, FLOW); else put(h, (r - R - flow(p, R + .3f, a1, 2)) * .7f, FLOW); }
    // the curtain: organ pipes of flowstone grown together, each ending where its water stopped, the longest nearest the wall
    { v3 q = p - V(7.4f, 0, 10.6f); float bd = fmaxf(fabsf(q.x) - 3.2f, fabsf(q.z) - 1.2f); if (bd > .5f) put(h, bd - .1f, FLOW); else { float d = 9; for (int i = 0; i < 11; i++) { float u = i / 10.f, x = -2.7f + 5.2f * u + .22f * (h1(i, 41) - .5f), z = .45f * sinf(u * 6.f + 1) - .25f * (i & 1), bot = 4.1f - 1.9f * u + 1.1f * (h1(i, 42) - .5f) + .5f * (i % 3 == 1), r = .20f + .15f * h1(i, 43); float t = p.y - bot, R = r * powf(sat((t + .02f) / 1.1f), .55f) * (1 + .22f * sat(t / 3.f)) + .5f * sq(sat((p.y - 5.4f) / 1.8f)); float a1 = atan2f(q.z - z, q.x - x); float e = fmaxf(len2(q.x - x, q.z - z) - R - .5f * flow(p, R + .1f, a1, i * 1.7f), -t); d = smin(d, e, .16f); } put(h, d * .6f, FLOW); } }
    for (auto &d : DR) { float r = len2(p.x - d.x, p.z - d.z); if (r > 1.3f) { put(h, r - .8f, FLOW); continue; } float top = roofY(d.x, d.z) + .3f, t = (top - p.y) / d.l; float R = d.r * (powf(sat(1.05f - t), .7f) * 1.5f + 1.5f * sq(ss(.75f, -.1f, a)));   /* spread where it leaves the roof */ put(h, (fmaxf(r - R - flow(p, R, atan2f(p.z - d.z, p.x - d.x), d.x), top - d.l - p.y)) * .65f, FLOW); }
    // vents and their fires
    { v3 q = p - V(CX0, .45f, CZ0); float bd = len2(q.x, q.z) - 1.4f; if (bd > .5f || q.y > CH_ + 3.4f) put(h, fmaxf(bd, q.y - CH_ - 3.f), CHIM); else { put(h, chimney(q, CH_, 1), CHIM); for (int i = 0; i < 7; i++) { float t = i * .9f + .4f, y = CH_ * (.12f + .72f * h1(i, 5)), R = CH_ * (.62f - .52f * powf(y / CH_, .55f)); v3 k = q - V(cosf(t) * R, y, sinf(t) * R); if (len(k) < .7f) { k = rotY(k, t); k = rotZ(k, 1.0f); put(h, crystals(k, .30f + .2f * h1(i, 6), i + 20), SULPH); } } float ht; put(h, fire(q - V(0, CH_ * .72f, 0), .26f, .22f, 3.0f, 7, 1.9f, ht), FLAME); } }
    for (auto &v : VN) { float wl, gy = .55f; (void)wl; v3 q = p - V(v.x, gy, v.z); float bd = len2(q.x, q.z) - .8f; if (bd > .4f) { put(h, bd, CHIM); continue; } put(h, chimney(q + V(0, .2f, 0), v.h * .8f, (int)(v.x * 3)), CHIM); float ht; put(h, fire(q - V(0, v.h * .35f, 0), .13f, .10f, v.h * 1.5f, 5, v.x, ht), FLAME); }
    { static const float C[][4] = {{-1.6f, 13.7f, .6f, 1}, {3.7f, 14.3f, .7f, 2}, {-5.4f, 13.9f, .5f, 3}, {7.9f, 14.6f, .9f, 4}, {-9.2f, 13.0f, .7f, 5}, {1.9f, 15.2f, .8f, 6}, {-2.7f, 15.4f, .7f, 7}}; for (auto &c : C) { v3 q = p - V(c[0], .42f + .3f * fmaxf(0, c[1] - 13.4f), c[1]); if (len(q) > c[2] * 2) put(h, len(q) - c[2] * 1.5f, SULPH); else put(h, crystals(q, c[2], (int)c[3]), SULPH); } }
    // the adit: a charred set in its mouth, the lamp, the ladder hanging by one side
    { v3 q = p - V(-5.4f, 3.72f, 17.35f); float bd = len(q - V(0, .1f, .2f)) - 2.9f; if (bd > .4f) put(h, bd, OAK); else { float al, d = timber(q, V(-.86f, -.1f, 0), V(-.80f, 1.55f, 0), .18f, .18f, 0, 0, 1, al); d = fminf(d, timber(q, V(.86f, -.1f, 0), V(.80f, 1.55f, 0), .18f, .18f, 0, 0, 2, al)); d = fminf(d, timber(q, V(-1.15f, 1.62f, 0), V(1.15f, 1.60f, 0), .2f, .2f, 0, 0, 3, al)); d = fminf(d, timber(q, V(-.9f, -.12f, -.1f), V(.9f, -.10f, -.1f), .2f, .14f, 0, 0, 4, al)); v3 a = V(.10f, -.05f, -.22f), b = V(.34f, -2.5f, -.55f), o = V(.38f, .03f, 0); d = fminf(d, cone(q, a, b, .032f, .030f)); d = fminf(d, cone(q, a + o, a + o + (b - a) * .62f, .032f, .026f)); for (int i = 1; i < 9; i++) { v3 r = a + (b - a) * (i / 9.f); if (i == 4) continue; d = fminf(d, cone(q, r, r + (i < 6 ? o : o * .6f + V(0, -.10f, 0)), .018f, .017f)); } put(h, d * .9f, OAK); // what carries it: two beams run out of the rock, propped from below, and a deck of planks on them
      { float al2, c = 9; for (float x : {-1.02f, 1.02f}) { c = fminf(c, timber(q, V(x, -.36f, -.62f), V(x * .96f, -.30f, 1.8f), .20f, .22f, .15f, 0, 11 + x, al2)); c = fminf(c, timber(q, V(x, -.42f, -.30f), V(x * 1.04f, -1.85f, 1.25f), .16f, .16f, 0, 0, 13 + x, al2)); } float u = q.x / .27f, k = floorf(u), f = (u - k - .5f) * .27f; float e = .55f + .22f * h1((int)k, 8); if (fabsf(q.x) < 1.6f) c = fminf(c, box(V(f, q.y + .20f + .015f * h1((int)k, 3), q.z - .5f), V(.122f, .035f, e + .5f), .012f) + (fabsf(q.x) > 1.32f ? .2f : 0)); put(h, c * .85f, OAK); }
      int pt; v3 k = q - V(-.42f, 1.42f, -.05f); if (len(k) < .5f) { float l = lantern(k * .8f, pt) * 1.2f; put(h, l, pt == 1 ? HORN : IRON); } } } }
  if (VIS & 2) { const int M = 1000; int pt; (void)pt; float al;
    // the last tub they brought down, on its side; a pick; a prop burned through
    { v3 q = p - V(-2.9f, .30f, 7.55f); float bd = len(q) - 1.f; if (bd > .3f) put(h, bd, M + OAK); else { q = rotX(rotY(q, .5f), 1.25f); q.y += .5f; float w = .32f + .10f * q.y, l = .56f + .06f * q.y; float o = fmaxf(fmaxf(fabsf(q.z) - w, fabsf(q.x) - l), fabsf(q.y - .55f) - .32f), in = fmaxf(fmaxf(fabsf(q.z) - w + .05f, fabsf(q.x) - l + .05f), .30f - q.y); put(h, fmaxf(o, -in) * .9f, M + OAK); for (float x : {-.34f, .34f}) { put(h, fmaxf(fmaxf(fabsf(fabsf(q.z) - w - .008f) - .012f, fabsf(q.x - x) - .035f), fabsf(q.y - .55f) - .33f), M + IRON); for (float z : {-.27f, .27f}) { v3 k = q - V(x, .13f, z); put(h, fmaxf(len2(k.x, k.y) - .14f, fabsf(k.z) - .03f), M + IRON); } } } float hp = p.y - .20f * expf(-sq((p.x + 2.1f) / .5f) - sq((p.z - 7.3f) / .35f)) + .02f; if (len2(p.x + 2.1f, p.z - 7.3f) < 1.2f && p.y < .6f) put(h, (hp + .07f * (voro(p * 6.f).a - .5f)) * .55f, M + ORE); else put(h, fmaxf(len2(p.x + 2.1f, p.z - 7.3f) - .9f, p.y - .3f), M + ORE); }
    { put(h, timber(p, V(1.2f, .10f, 7.3f), V(3.0f, .22f, 7.9f), .20f, .20f, 1.6f, .2f, 4, al) * .9f, M + OAK); }
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .35f, p.y * .55f, p.z * .35f), 4), r = len2(p.x - CX0, p.z - CZ0); k = .055f * ss(4.5f, .3f, p.y + 1.6f * n) * ss(7.5f, 9.5f, p.z) * sat(.7f + n) + .25f * ss(1.5f, .2f, (r - .25f * fmaxf(0, p.y - 4.4f)) + n) * ss(3.8f, 5.f, p.y) + .012f; float g = expf(-sq(r / 4.2f)); return mix3(V(.32f, .24f, .10f), V(1.0f, .62f, .26f), sat(g + .1f)); }
static const Lamp LAMPS[] = {
  {{CX0, 3.6f, CZ0 - .9f}, {1.f, .70f, .36f}, 11.f, 19, 1},
  {{-3.9f, 1.5f, 13.9f}, {1.f, .66f, .30f}, 4.0f, 7, 1}, {{5.7f, 1.6f, 13.2f}, {1.f, .66f, .30f}, 5.0f, 8, 1}, {{-7.5f, 1.3f, 12.9f}, {1.f, .66f, .30f}, 2.6f, 5, 0},
  {{-5.6f, 4.8f, 16.9f}, {1.f, .74f, .42f}, 2.6f, 3.6f, 0},
  {{.4f, 1.6f, 3.0f}, {.80f, .66f, .42f}, .9f, 12, 0},
};
#define NLAMP 6
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n1 = ns(p * 1.1f), n2 = fbm(p * 4.f, 3);
  switch (s.id) {
    case ROCK: { v3 q = id0 >= 2000 ? p * 1.5f : onto(air, p, air(p)); Bed b = strata(q, BEDS, .45f); v3 c = mix3(hex(0x55442e), hex(0x84704c), h1(b.i, 5)); c = mix3(c, hex(0x6e4a2c), .6f * ss(-.1f, .6f, n1 + .5f * (h1(b.i, 9) - .5f))); s.al = c * (1 + .22f * n2) * (.86f + .28f * b.h); s.ln = .75f * ss(.020f, .006f, b.edge); float su = ss(.14f, .0f, b.edge) * ss(-.1f, .4f, ns(p * .8f + V(4, 0, 0))) + ss(.5f, .8f, ns(p * .6f)) * .6f; s.al = mix3(s.al, mix3(hex(0xa8902c), hex(0xd6c250), .5f + .5f * ns(p * 9.f)), .75f * sat(su)); float so = expf(-sq((p.x - CX0) / 1.8f)) * ss(2.f, 5.f, p.y) * (p.z > 13); s.al = s.al * (1 - .75f * so); s.wet = .4f; s.gl = 18; break; }
    case SHELF: { float wl; float y = ground(p, wl); (void)y; float dm = 9; for (int k = 0; k < 3; k++) dm = fminf(dm, fabsf(p.z - ed(p.x, k) + .05f)); s.al = mix3(hex(0x5c4a30), hex(0x8e7848), .5f + .6f * n2); float cr = ss(.55f, .15f, dm); s.al = mix3(s.al, mix3(hex(0xb49a3c), hex(0xead98a), .5f + .5f * ns(p * 7.f)), .8f * cr); float su = ss(.1f, .5f, ns(V(p.x * .7f, 6, p.z * .7f))); s.al = mix3(s.al, hex(0xb89c38), .55f * su); Vo v = voro(V(p.x * 1.6f, 0, p.z * 1.6f)); s.ln = .6f * ss(.045f, .012f, v.b - v.a) * ss(.6f, .9f, dm); if (dm < .4f) { float f = fr((p.z - ed(p.x, 0)) * 14 + ns(p * 3.f)); s.ln = .25f * ss(.12f, .04f, fminf(f, 1 - f)); } s.wet = .6f; s.gl = 24; break; }
    case FLOW: { float f = fbm(V(p.x * 3, p.y * .5f, p.z * 3), 3); s.al = mix3(hex(0x64523a), hex(0x957e54), .5f + .7f * f); s.al = mix3(s.al, hex(0xb8a44c), .35f * ss(.2f, .6f, ns(p * 1.3f))); float l = fr((p.x + p.z) * 5 + .5f * ns(V(p.x * 4, p.y, p.z * 4))); s.ln = .22f * ss(.07f, .02f, fminf(l, 1 - l)); s.wet = 1; s.gl = 26; break; }
    case CHIM: { s.al = mix3(hex(0xa07c22), hex(0xe4c84c), .5f + .6f * ns(V(p.x * 5, p.y * 3, p.z * 5))); float y = p.y - .45f; s.al = mix3(s.al, hex(0x2a1e14), .7f * ss(CH_ * .72f, CH_, y) * (fabsf(p.x - CX0) < 1.3f)); s.wet = .8f; s.gl = 18; s.gv = V(.22f, .09f, .01f) * ss(.4f, 1.5f, y) * (fabsf(p.x - CX0) < 1.4f); break; }
    case SULPH: s.al = mix3(hex(0xa88c24), hex(0xead860), sat(.5f + .5f * ns(p * 9.f) + .3f * s.n.y)); s.wet = .9f; s.gl = 20; break;
    case FLAME: { bool big = fabsf(p.x - CX0) < 1.2f && p.z > 13; float up; if (big) up = (p.y - .45f - CH_ * .72f) / 3.4f; else { float vh = 1, vy = .55f; for (auto &v : VN) if (fabsf(p.x - v.x) < .7f) vh = v.h; up = (p.y - vy - vh * .35f) / (vh * 1.7f); } flameSurf(s, sat(up)); break; }
    case WATER: s.al = hex(0x5a4418); s.wet = 1; s.gl = 120; break;
    case OAK: { woodSurf(s, p.x + p.y, p.y * .3f + p.z, hex(0x40301c), hex(0x6c5434), 0); float ch = ss(.0f, .4f, ns(p * .9f)); s.al = mix3(s.al, hex(0x1b1614), .7f * ch); break; }
    case IRON: blackIron(s, .9f); break;
    case HORN: s.al = hex(0xffd382); s.em = V(.05f, .05f, .05f); break;
    case ORE: s.al = mix3(hex(0x6a5a34), hex(0xccb448), ss(-.1f, .4f, ns(p * 8.f))); s.wet = .4f; break;
  }
  s.id = id0; }
#include "main.h"
