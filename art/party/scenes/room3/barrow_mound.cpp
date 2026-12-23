// World IX, the Hollow Barrow: THE MOUND FIELD. Rebuilt in real space, 2026-12-23, from its description.
// Outside, among the grave mounds, a winter dusk in freezing fog. Mounds of every size lie under snow, their flanks dark with dead grass; the
// road goes between them to the great barrow on the rise, its stone portal open and black. The sun is a pale disc low in the fog behind it,
// and everything stands against it. By the road the lepers' warning post: a bell under a little shingle hood, rags, crows. A plague bier
// stands where its horse was cut loose, its load roped under a sheet, the count kept in chalk on the board. Dead yews, two green ones.
#include "barrow_things.h"
enum { SNOW = 1, STONE, YEW, LEAF, WOODM, IRON, LINEN, CROW, CAPM, CAPT, BRONZE, DARKM, RAG, SKY, GRASS };
#define SKY_ID 14
#define NEARZ 2.6f
#define MIDRECT 500, 150, 1130, 430
#define FARZ 150.f
#define STEP .60f
#define SUN_DIR V(.336f, .195f, 1)
#define SUN_TOP 6.f
#define SUN_SOFT 15.f
#define GBOX -14.f, 16.f, -.5f, 6.6f, 2.8f, 32.f
#define GCELL .11f
#define VOLUME 1
#define VOL_Z0 6.f
#define VOL_Z1 90.f
#define VOL_N 48
struct Mo { float x, z, rx, rz, h; }; static const Mo M_[] = {{-13.5f, 23.f, 8.2f, 4.6f, 4.1f}, {-5.6f, 17.5f, 3.4f, 2.2f, 1.25f}, {-1.4f, 30.5f, 7.6f, 4.8f, 3.9f}, {13.8f, 25.f, 7.6f, 5.0f, 4.6f}, {6.6f, 34.f, 5.4f, 4.0f, 3.2f}, {-9.5f, 44.f, 9.f, 6.f, 4.6f}, {17.f, 47.f, 11.f, 7.f, 5.6f}, {3.f, 58.f, 14.f, 7.f, 6.f}, {-26.f, 52.f, 12.f, 7.f, 6.5f}};
static Tree T0, T1, T2, TF; static void plant(); static void setup() { T0 = tree(V(-3.75f, .1f, 14.2f), 4.3f, .24f, .12f, 3); T1 = tree(V(6.4f, .2f, 15.2f), 3.9f, .21f, -.22f, 11); T2 = tree(V(-11.5f, .6f, 19.f), 3.6f, .2f, .3f, 21); plant(); }
static float path(float x, float z) { return x - (-.6f + .9f * sinf(z * .16f) - .02f * z); }
static float gy(float x, float z) { float y = .16f * ns(V(x * .17f, 1, z * .17f)) + .05f * ns(V(x * .6f, 2, z * .5f)) + .02f * (z - 6) * ss(12.f, 30.f, z); for (auto &m : M_) { float k = sq((x - m.x) / m.rx) + sq((z - m.z) / m.rz); if (k < 1) y += m.h * powf(1 - k, 1.25f) * (1 + .10f * ns(V(x * .5f, m.h, z * .5f))); } float pa = path(x, z); y -= .10f * expf(-sq(pa / .75f)) * ss(30.f, 24.f, z); y += drift(x, z, 0, {.9f, .3f}, .16f, 3) * .8f; if (PX < .05f) y += .018f * ns(V(x * 2.3f, 3, z * 1.7f)); float st = fabsf(pa - .16f * ((int)floorf(z / .42f) & 1 ? 1 : -1)); if (z < 16) { v3 f = V(st, 0, (fr(z / .42f) - .5f) * .42f); y -= .055f * ss(1.1f, .7f, len2(f.x / .09f, f.z / .15f)); } y += banked(x, z, V(2.4f, 0, 11.2f), 1.8f, .16f) + banked(x, z, V(-3.75f, 0, 14.2f), 1.1f, .22f); return y; }
// the trees stand on the ground as it is; the yew close to us is four stems grown together, and its bough forks as a bough does
static void drop(Tree &t, float x, float z, float y0) { float d = gy(x, z) - .10f - y0; for (auto &k : t.s) { k.a.y += d; k.b.y += d; } t.c.y += d; }
static void plant() { PX = .05f; drop(T0, -3.75f, 14.2f, .1f); drop(T1, 6.4f, 15.2f, .2f); drop(T2, -11.5f, 19.f, .6f);
  for (int i = 0; i < 5; i++) { v3 pr; float rp = 0; for (int k = 0; k < 9; k++) { float t = k / 8.f, y = -.5f + 4.6f * t, g = i * 1.2566f + 1.5f * t + .3f * sinf(t * 5 + i), rr = (.17f + .55f * sq(sat(1 - (y + .4f) / 1.1f)) + .10f * sq(t)) * (1 + .3f * h1(i, 3)); v3 c = V(-3.52f - .05f * y + .11f * sinf(y * 1.3f) + cosf(g) * rr, y, 3.75f + sinf(g) * rr * .8f); float r = (.23f - .035f * (i % 3)) * (1 - .15f * t) * (1 + .12f * sinf(k * 2.1f + i)); if (k) TF.s.push_back({pr, c, rp, r}); pr = c; rp = r; } }
  grow(TF, V(-3.35f, 2.10f, 3.7f), nrm(V(1.f, .40f, .02f)), .165f, 2.9f, 3, 58); grow(TF, V(-3.30f, 1.85f, 3.6f), nrm(V(.9f, .55f, -.1f)), .075f, 1.1f, 2, 23);
  v3 lo = V(99, 99, 99), hi = V(-99, -99, -99); for (auto &q : TF.s) { lo = V(fminf(lo.x, q.b.x), fminf(lo.y, q.a.y), fminf(lo.z, q.b.z)); hi = V(fmaxf(hi.x, q.b.x), fmaxf(hi.y, q.b.y), fmaxf(hi.z, q.b.z)); } TF.c = (lo + hi) * .5f; TF.r = len(hi - lo) * .5f + .4f; }
static float nearYew(v3 p) { float b = len(p - TF.c) - TF.r; if (b > .5f) return b; float d = 9, d2 = 9; int i = 0; for (auto &k : TF.s) { float q = len(p - (k.a + k.b) * .5f) - len(k.b - k.a) * .5f - k.ra; if (q < (i < 40 ? .5f : d2)) { float c = cone(p, k.a, k.b, k.ra, k.rb); if (i < 40) d = smin(d, c, .10f); else d2 = fminf(d2, c); } i++; } if (p.x < -2.6f) d2 = smin(d, d2, .12f); d = fminf(d, d2); if (d < .12f) d -= .020f * fabsf(ns(V(p.x * 7, p.y * 1.7f, p.z * 7))) + .012f * ns(V(p.x * 19, p.y * 4, p.z * 19)); return d; }
static float bier(v3 q, int &id) {   // a two-wheeled plague cart, its shafts down toward -X. Axle over the origin at y .62
  id = WOODM; float d = 9, al; v3 k = rotZ(q - V(0, .66f, 0), .14f); d = box(k, V(1.15f, .035f, .52f), .01f); for (float z : {-.54f, .54f}) { d = fminf(d, box(k - V(0, .19f, z), V(1.15f, .15f, .025f), .008f)); for (float x : {-1.0f, -.35f, .35f, 1.0f}) d = fminf(d, box(k - V(x, .16f, z * 1.06f), V(.03f, .24f, .03f), .006f)); d = fminf(d, timber(k, V(-1.0f, .0f, z * .82f), V(-2.75f, .02f, z * .78f), .075f, .08f, 0, z > 0 ? 1.3f : 0, z, al)); }
  float w = 9, ir = 9; for (float z : {-.68f, .68f}) { v3 o = q - V(.12f, .62f, z); float r = len2(o.x, o.y), an = atan2f(o.y, o.x); float sp = (.5f - fabsf(fr(an * 10 / 6.283f) - .5f)) * r * .628f; float a = fmaxf(fabsf(r - .565f) - .042f, fabsf(o.z) - .038f); a = fminf(a, fmaxf(fmaxf(sp - .022f, r - .55f), fabsf(o.z) - .022f)); a = fminf(a, cylZ(o, .095f, .10f, .02f)); w = fminf(w, a); ir = fminf(ir, fmaxf(fabsf(r - .612f) - .008f, fabsf(o.z) - .042f)); } d = fminf(d, w); if (ir < d) { d = ir; id = IRON; }
  float ld = 9; for (int i = 0; i < 4; i++) { v3 c = k - V(-.05f + .10f * (i & 1), .13f + .17f * (i / 2), -.22f + .44f * (i & 1)); ld = smin(ld, shrouded(V(c.x * (i > 1 ? -1.f : 1.f) * 1.0f, c.y, c.z), i), .14f); } ld = smin(ld, box(k - V(0, .20f, 0), V(.95f, .14f, .42f), .1f), .12f); ld += .014f * ns(k * V(3, 9, 9)); if (ld < d) { d = ld; id = LINEN; } float ro = 9; for (float x : {-.62f, .05f, .68f}) { float r = fabsf(k.x - x - .10f * k.z); ro = fminf(ro, len2(r, fmaxf(ld - .010f, 0)) - .013f); } ro = fmaxf(ro, .02f - k.y); if (ro < d) { d = ro; id = RAG; } return d * .85f; }
static float crow(v3 p, float turn) { p = rotY(p, turn); if (len(p) > .5f) return len(p) - .3f; float d = ell(rotZ(p - V(0, .10f, 0), .5f), V(.115f, .060f, .058f)); d = smin(d, len(p - V(.085f, .185f, 0)) - .040f, .035f); d = fminf(d, cone(p, V(.11f, .185f, 0), V(.185f, .165f, 0), .016f, .004f)); d = fminf(d, box(rotZ(p - V(-.15f, .055f, 0), .45f), V(.07f, .010f, .026f), .004f)); for (float z : {-.02f, .02f}) d = fminf(d, cone(p, V(.0f, .06f, z), V(.01f, .0f, z), .006f, .006f)); return d; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, a yew trunk with shelves of fungus, one bough over our heads. Right, a serpent stone, rimed to windward
    { put(h, nearYew(p) * .72f, M + YEW);
      static const float C[][6] = {{-3.06f, 1.02f, 3.34f, .150f, .1f, 1}, {-3.20f, 1.13f, 3.27f, .100f, -.2f, 2}, {-2.99f, 1.26f, 3.42f, .118f, .25f, 3}, {-3.14f, 1.58f, 3.34f, .080f, .0f, 4}, {-3.28f, .74f, 3.22f, .125f, -.1f, 5}, {-3.12f, .70f, 3.30f, .072f, .3f, 6}};   // brackets where the bough tore, crowded and uneven
      for (auto &k : C) { v3 q = p - V(k[0], k[1], k[2]); if (len(q) > .5f) { put(h, len(q) - .32f, M + CAPT); continue; } q = rotX(rotZ(q, k[4]), .22f); float a = atan2f(q.x, -q.z), l = len2(q.x, q.z), R = k[3] * (1 + .10f * sinf(a * 3 + k[5]) + .05f * sinf(a * 7 + k[5] * 2)); float top = .30f * R * sqrtf(sat(1 - sq(l / R))) + .012f * sinf(l / R * 16), bot = -.10f * R - .10f * R * sat(1 - l / R); put(h, fmaxf(fmaxf(q.y - top, bot - q.y), l - R) * .6f, M + CAPT); } }
    { v3 q = p - V(3.32f, -.1f, 3.8f); q = rotY(q, .25f); q = rotZ(q, -.04f); put(h, slab(q, V(.46f, 1.12f, .15f), 5) * .8f, M + STONE); } (void)pt;
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.y > 7.5f) put(h, p.y - 6.5f, SNOW); else { float g = gy(p.x, p.z); put(h, (p.y - g) * (p.z > 16 ? .62f : .8f), SNOW); }
    if (p.z > 40) return h;
    put(h, treeD(p, T0), YEW); put(h, treeD(p, T1), YEW); put(h, treeD(p, T2), YEW);
    // the portal of the great barrow: two uprights, a lintel, dry walling running back into the mound, and the dark
    { v3 q = p - V(-1.4f, 1.05f, 25.1f); float bd = box(q - V(0, 1.3f, .5f), V(2.6f, 1.9f, 1.6f)); if (bd > .5f) put(h, bd - .05f, STONE); else { float d = slab(q - V(-1.02f, -.6f, 0), V(.32f, 1.32f, .24f), 2); d = fminf(d, slab(q - V(1.05f, -.6f, .05f), V(.34f, 1.28f, .24f), 4)); d = fminf(d, box(rotZ(q - V(.02f, 2.22f, 0), -.03f), V(1.62f, .21f, .36f), .06f) + .03f * ns(q * 2.f)); for (float s : {-1.f, 1.f}) d = fminf(d, box(rotY(q - V(s * 2.0f, .6f, .35f), s * .4f), V(.85f, .95f - .25f * s * .2f, .25f), .04f) - ashlar(q.x, q.y, .17f, .4f, .9f, 3).out * .8f); put(h, d * .85f, STONE); put(h, box(q - V(0, .8f, .75f), V(.85f, 1.4f, .3f)), DARKM); put(h, box(q - V(0, 2.52f, .05f), V(1.55f, .10f, .32f), .09f) - .03f * ns(q * 3.f), SNOW); } }
    // stones along the road and the two green yews behind
    { static const float S[][6] = {{.95f, 20.5f, .30f, .75f, .14f, 1}, {1.85f, 21.6f, .34f, .95f, .15f, 2}, {-4.2f, 22.5f, .30f, .8f, .14f, 3}, {8.8f, 18.5f, .36f, .85f, .16f, 4}, {-8.0f, 15.6f, .34f, .95f, .15f, 6}, {3.1f, 19.5f, .26f, .55f, .13f, 7}}; for (auto &s : S) { float b = len2(p.x - s[0], p.z - s[1]) - 1.1f; if (b > .4f || p.y > 4) { put(h, fmaxf(b, p.y - 3.6f), STONE); continue; } v3 q = p - V(s[0], gy(s[0], s[1]) - .15f, s[1]); q = rotZ(rotY(q, .5f * (h1((int)s[5], 1) - .5f)), .22f * (h1((int)s[5], 2) - .5f)); put(h, slab(q, V(s[2], s[3], s[4]), (int)s[5]) * .8f, STONE); } }
    for (float x : {4.3f, 6.1f}) { v3 q = p - V(x, 1.4f, 24.5f + .5f * (x - 4)); float b = len(q - V(0, 1.2f, 0)) - 2.3f; if (b > .5f) { put(h, b, LEAF); continue; } float d = 9; for (int i = 0; i < 9; i++) { float a = i * 2.4f, y = .5f + 1.9f * h1(i, (int)x, 1), r = .9f * (1 - .3f * y) * h1(i, (int)x, 2); d = smin(d, len(q - V(cosf(a) * r, y, sinf(a) * r)) - .62f + .15f * h1(i, (int)x, 3), .25f); } d += .16f * ns(q * V(2.6f, 1.4f, 2.6f)) + .13f * ns(q * V(6.f, 3.4f, 6.f)) + .06f * fabsf(ns(q * 13.f)); put(h, d * .5f, LEAF); put(h, cone(q, V(0, -.6f, 0), V(0, .8f, 0), .2f, .16f), YEW); }
    // dead grass standing out of the snow
    if (p.y < 1.4f && p.z < 20) { float C = 1.25f; int gx = (int)floorf(p.x / C), gz = (int)floorf(p.z / C); for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { int X = gx + a, Z = gz + b; if (h1(X, Z, 9) < .62f) continue; float x = (X + .2f + .6f * h1(X, Z, 1)) * C, z = (Z + .2f + .6f * h1(X, Z, 2)) * C; if (z < 7.2f || fabsf(path(x, z)) < 1.0f) continue; float r = len2(p.x - x, p.z - z); if (r > .4f) { put(h, r - .25f, GRASS); continue; } float g = gy(x, z); for (int i = 0; i < 7; i++) { float t = i * .9f + h1(X, i, Z); v3 f = V(x + .05f * cosf(t), g - .03f, z + .05f * sinf(t)), e = f + V(.16f * cosf(t) + .07f, .16f + .20f * h1(X, Z, i + 3), .13f * sinf(t)); put(h, cone(p, f, e, .008f, .003f) * .8f, GRASS); } } } }
  if (VIS & 2) { const int M = 1000; int id; float al;
    { v3 q = p - V(2.55f, .05f, 11.2f); float bd = box(q - V(-.6f, .7f, 0), V(2.4f, .8f, .9f)); if (bd > .3f) put(h, bd, M + WOODM); else { float d = bier(rotY(q, -.30f), id); put(h, d, M + id); } }
    // the lepers' post
    { v3 q = p - V(-1.95f, .02f, 11.8f); float bd = box(q - V(.1f, 1.7f, 0), V(.75f, 1.95f, .5f)); if (bd > .3f) put(h, bd, M + WOODM); else { put(h, timber(q, V(0, -.2f, 0), V(.05f, 2.95f, 0), .15f, .15f, 0, 0, 3, al) * .9f, M + WOODM); put(h, timber(q, V(-.42f, 2.52f, 0), V(.50f, 2.55f, 0), .10f, .11f, 0, 0, 4, al) * .9f, M + WOODM); for (float s : {-1.f, 1.f}) put(h, box(rotZ(q - V(.04f + s * .26f, 3.00f, 0), -s * .62f), V(.36f, .022f, .20f), .005f), M + WOODM); put(h, bell((q - V(.36f, 2.44f, 0)), .34f), M + BRONZE); put(h, cone(q, V(.36f, 2.10f, 0), V(.30f, 1.35f, .05f), .009f, .008f), M + RAG); for (int i = 0; i < 4; i++) { v3 r = q - V(-.36f + .12f * i, 2.45f, -.06f); float f, L = .35f + .4f * h1(i, 3); put(h, hanging(rotY(r, .2f), .055f + .02f * (i & 1), L, .03f, .5f, i, f), M + RAG); } put(h, crow(q - V(-.30f, 2.58f, 0), .3f), M + CROW); put(h, crow(q - V(.02f, 3.20f, 0), 2.6f), M + CROW); put(h, box(q - V(.04f, 3.235f, 0) + V(0, .02f, 0), V(.28f, .015f, .2f), .012f), M + SNOW); } }
    { v3 q = p - V(-.55f, .12f, 9.0f); put(h, crow(q, 1.9f), M + CROW); } (void)id;
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .10f, p.y * .35f, p.z * .08f), 4); k = (.012f + .075f * ss(3.6f, .0f, p.y + 1.6f * n)) * ss(9.f, 26.f, p.z) * sat(.75f + n); float g = expf(-sq((p.x / p.z - .336f) / .30f) - sq((p.y / p.z - .17f) / .22f)); return mix3(V(.40f, .45f, .46f), V(1.f, .86f, .62f), g); }
static const Lamp LAMPS[] = { {{-4.f, 16.f, 4.f}, {.50f, .60f, .72f}, 1.45f, 70, 0}, {{12.f, 7.f, 40.f}, {1.f, .88f, .66f}, 2.8f, 60, 0} };
#define NLAMP 2
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 WIND = V(-.8f, .2f, -.35f);
  switch (s.id) {
    case SKY_ID: { v3 d = -s.v; float el = d.y / len2(d.x, d.z), az = d.x / d.z, sx = az - .336f, sy = el - .185f, sd = len2(sx, sy); float n = fbm(V(az * 1.8f, el * 12.f, 2), 5); float m = fbm(V(az * .8f + 3, el * 4.f, 5), 4); v3 c = mix3(hex(0xa9a690), hex(0x3a464c), ss(.0f, .42f, el)); c = mix3(c, hex(0xf2d9a4), .92f * expf(-sq(sd / .15f))); c = mix3(c, hex(0xc9b98e), .5f * expf(-sq(sy / .07f)) * expf(-sq(sx / .8f))); float bk = ss(.02f, .26f, n + .6f * m), ed = ss(.0f, .12f, n + .6f * m) - ss(.10f, .30f, n + .6f * m); c = mix3(c, mix3(hex(0x6c736c), hex(0x2b353b), ss(.05f, .4f, el)), .72f * bk * ss(.03f, .16f, el)); c = mix3(c, hex(0xf0dcb0), .5f * ed * expf(-sq(sd / .34f))); if (sd < .036f) c = mix3(hex(0xfff6da), c, .45f * bk); s.al = c; s.sky = 1; break; }
    case SNOW: { snowSurf(s); s.al = s.al * V(.80f, .80f, .76f); if (id0 < 1000) { float sl = 1 - s.n.y; float bare = ss(.16f, .34f, sl + .13f * ns(p * 1.3f) + .06f * ns(p * 4.f)) * (p.z > 14); v3 gr = mix3(hex(0x3e4232), hex(0x6a6850), .5f + .6f * ns(V(p.x * 3, p.y * 1.4f, p.z * 3))); s.al = mix3(s.al, gr, bare); if (bare > .5f) { float f = fr(p.x * 4 + 1.3f * ns(p * 1.6f)); s.ln = .4f * ss(.10f, .03f, fminf(f, 1 - f)) * ss(-.2f, .3f, ns(p * V(5, 1.5f, 5))); } float pa = fabsf(path(p.x, p.z)); s.al = mix3(s.al, hex(0x8b8c7c), .45f * ss(.9f, .3f, pa + .2f * ns(p * 2.f)) * ss(26.f, 18.f, p.z)); } break; }
    case STONE: { float cut = 9; if (id0 >= 2000) { v3 q = p - V(3.32f, -.1f, 3.8f); q = rotY(q, .25f); q = rotZ(q, -.04f); if (q.z < 0) cut = carved(q.x, q.y - .06f, .41f, 2.05f, 2); } barrowStone(s, p, cut); mould(s, .8f * ss(1.4f, .2f, p.y)); rimed(s, .55f, WIND); break; }
    case DARKM: s.al = hex(0x0c0f0e); break;
    case YEW: { float a = (p.x + p.z) * 9 + 2.2f * ns(p * V(2, .7f, 2)); s.al = mix3(hex(0x2c2c27), hex(0x57544a), .5f + .6f * ns(p * V(6, 1.2f, 6))); float f = fr(a); s.ln = .5f * ss(.12f, .04f, fminf(f, 1 - f)) * (s.px < .02f); mould(s, id0 >= 2000 ? .75f * ss(.2f, 1.f, p.y) * ss(1.9f, 1.f, p.y) : .3f); rimed(s, .62f, WIND); break; }
    case LEAF: s.al = mix3(hex(0x141c17), hex(0x2c3a2b), .5f + .7f * ns(p * 5.f)); { float f = ns(p * 13.f); s.ln = .5f * ss(.05f, .0f, fabsf(f)) * (s.px < .05f); } rimed(s, .50f, WIND); break;
    case WOODM: { bool up = fabsf(p.x + 1.95f) < .12f && p.z > 11.3f && p.x < 0; oldWood(s, up ? p.y : p.x, up ? p.x + p.z : p.y + p.z, 3, hex(0x3b3a33), hex(0x726c5c)); if (p.x > 1.f && p.y > .72f && p.y < .92f) { float g = fr(p.x / .058f), v = fr(p.x / .36f); if (v > .14f) s.al = mix3(s.al, hex(0xc4c4b8), .85f * ss(.22f, .10f, fabsf(g - .5f)) * ss(.09f, .06f, fabsf(p.y - .83f)) * (h1((int)floorf(p.x / .36f)) > .12f)); } rimed(s, .5f, WIND); break; }
    case IRON: blackIron(s, .9f); break; case BRONZE: bronzeHot(s, .8f); rimed(s, .4f, WIND); break;
    case LINEN: s.al = mix3(hex(0x8f9184), hex(0xc4c5b6), .5f + .6f * ns(p * 3.f)); s.al = mix3(s.al, hex(0x6a6248), .5f * ss(.2f, .6f, ns(p * 2.1f + V(4, 0, 0)))); rimed(s, .55f, WIND); break;
    case RAG: s.al = mix3(hex(0x5a5648), hex(0x8c8672), .5f + .6f * ns(p * 7.f)); break;
    case CROW: s.al = hex(0x14161a) * (1 + .5f * ns(p * 20.f)); s.wet = .8f; break;
    case CAPM: s.al = hex(0xa89c80); break; case CAPT: s.al = mix3(hex(0x8a7a5a), hex(0xc6b894), sat(.5f + .5f * sinf(len2(p.x + 2.98f, p.z - 3.4f) * 60))); break;
    case GRASS: s.al = mix3(hex(0x6e6a4c), hex(0xa09a74), h1((int)(p.x * 40), (int)(p.z * 40))); break;
  }
  s.id = id0; }
#include "main.h"
