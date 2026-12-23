// World X, the Venom Spires: THE PLAIN ROAD. Rebuilt in real space, 2026-12-23, from its description.
// The travellers' road crosses the plain in front of us, old paving sunk in dust, between the towers the insects built to catch the
// lightning: grey paper and chewed earth in lapped tongues, holed with flight holes, each crowned with iron the hive dragged up to it: a
// church's cross, a cart wheel, a vane, all fused. Travellers hang on their flanks in paper, going green inside. Where a strike came down
// across the road the stones at its heart have run together. A cart lies over with its load combed in; a milestone has gone down. Storm
// cloud from edge to edge, rain falling a long way off, one bar of sick light under it.
#include "hive_things.h"
enum { DUST = 1, PAVE, PAPER, HOLEM, IRON, COC, WOODM, STONE, SILK, THIS, THISH, COMB, CHIT, SKY, LINEN };
#define SKY_ID 14
#define NEARZ 2.6f
#define MIDRECT 380, 290, 1230, 430
#define FARZ 190.f
#define STEP .66f
#define SUN_DIR V(.86f, .30f, .34f)      // low, from the break in the storm off to the right: it rakes the road
#define SUN_TOP 16.f
#define SUN_SOFT 7.f
#define GBOX -16.f, 16.f, -.5f, 12.f, 2.8f, 34.f
#define GCELL .12f
#define VOLUME 1
#define VOL_Z0 8.f
#define VOL_Z1 120.f
#define VOL_N 40
static const Sp SPN[] = {{-4.75f, 12.8f, 9.8f, 1.15f, 3, 4}, {5.05f, 13.6f, 10.6f, 1.25f, 1, 8}, {-10.6f, 22.f, 9.4f, 1.3f, 0, 5}, {1.6f, 30.f, 11.f, 1.7f, 1, 2}};
static const Sp SPF[] = {{-21.f, 44.f, 14.f, 2.2f, 0, 6}, {-17.f, 47.f, 11.f, 1.8f, 2, 7}, {-8.f, 52.f, 16.f, 2.3f, 1, 9}, {8.f, 46.f, 13.f, 2.0f, 0, 10}, {14.f, 40.f, 15.f, 2.3f, 3, 12}, {17.5f, 45.f, 10.f, 1.6f, 0, 13}, {27.f, 52.f, 14.f, 2.1f, 1, 14}, {-34.f, 60.f, 17.f, 2.6f, 3, 15}, {-1.f, 78.f, 19.f, 3.f, 0, 16}, {22.f, 84.f, 21.f, 3.2f, 1, 17}, {-26.f, 90.f, 20.f, 3.f, 0, 18}, {42.f, 88.f, 18.f, 2.9f, 0, 19}};
static void setup() {}
static float gy(float x, float z) { float y = .10f * ns(V(x * .25f, 1, z * .25f)) + .035f * ns(V(x * 1.1f, 2, z * .9f)) + .012f * ns(V(x * 4, 3, z * 4)) + (PX < .03f ? .010f * ns(V(x * 13, 3, z * 13)) : 0); float rd = ss(9.9f, 9.2f, z) * ss(5.6f, 6.2f, z); y = mixf(y, y * .25f - .03f, rd); for (auto &s : SPN) y += .35f * expf(-sq((len2(x - s.x, z - s.z) - s.r * 1.2f) / .8f)) * (1 + .4f * ns(V(x * 2, 1, z * 2))); return y; }
static float pav(v3 p, Block &b) { float w = .35f * sinf(p.x * .45f); b = paving(p.x, p.z + w, .72f, .95f, 1.f, 5); float gone = ns(V(p.x * .55f, 4, p.z * .8f)) + .5f * ns(V(b.row * 1.7f, b.col * 2.3f, 1)); return b.out * 1.5f + .03f - .30f * ss(.38f, .5f, gone) - .35f * ss(9.45f, 9.75f, p.z + w * .4f + .2f * ns(V(p.x, 1, 1))) - .3f * ss(6.0f, 5.7f, p.z); }
static const float SX = 2.35f, SZ = 7.7f;                                              // where it struck the road
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al; int pt;   // left, the foot of a spire close to us, a host in its flank. Right, the bent waypost with a young nest on its sign; thistles
    { Sp s = {-3.95f, 3.7f, 9.f, .95f, 3, 21}; float ho; float d = spireD(p, s, .20f, ho); put(h, d, M + (ho < .0f ? HOLEM : PAPER)); put(h, cocoon(p - V(-2.86f, 1.62f, 3.35f), 1.05f, 3), M + COC); put(h, strand(p, V(-2.86f, 1.60f, 3.35f), V(-3.15f, 2.15f, 3.4f), .012f, 0), M + SILK); }
    { v3 a = V(3.55f, -.1f, 3.7f), b = V(3.42f, 1.7f, 3.7f), c = V(3.12f, 2.72f, 3.7f); put(h, fminf(cone(p, a, b, .045f, .040f), cone(p, b, c, .040f, .034f)), M + IRON); put(h, timber(p, V(2.45f, 2.60f, 3.68f), V(3.45f, 2.74f, 3.68f), .05f, .16f, .3f, .8f, 3, al) * .9f, M + WOODM); { v3 q = p - V(2.76f, 2.30f, 3.66f); float d = ell(q, V(.19f, .24f, .19f)); d -= .3f * paper(atan2f(q.x, -q.z) * .19f, q.y, .07f, 5).out; d = smax(d, -.17f - q.y, .02f); put(h, d * .8f, M + PAPER); put(h, cone(q, V(0, .2f, 0), V(0, .36f, 0), .03f, .045f), M + PAPER); }   /* a young nest on the sign */ float t = thistles(p - V(3.05f, -.1f, 3.3f), .95f, 3, pt); put(h, t, M + (pt ? THISH : THIS)); t = thistles(p - V(3.7f, -.1f, 3.2f), 1.1f, 6, pt); put(h, t, M + (pt ? THISH : THIS)); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.y > 1.5f) put(h, p.y - 1.f, DUST); else { float g = gy(p.x, p.z), pv = -9; if (p.z < 11.f && p.z > 5.f) { Block b; pv = pav(p, b); } put(h, (p.y - fmaxf(g, pv)) * .72f, pv > g ? PAVE : DUST); }
    float ho; for (auto &s : SPN) { float b = len2(p.x - s.x, p.z - s.z) - s.r * 2.2f - 1.f; if (b > 1.f) { put(h, b, PAPER); continue; } float d = spireD(p, s, .30f, ho); put(h, d, ho < 0 ? HOLEM : PAPER); put(h, spireIron(p, s), IRON); for (int i = 0; i < 4; i++) { float a0 = -1.1f + 2.2f * h1(i, s.s, 9), y = 2.7f + 1.35f * i + .5f * h1(i, s.s, 8), R = spireR(y, s) + .12f; float ln = (h1(s.s, 5) - .5f) * .10f; v3 c = V(s.x + ln * y + sinf(a0) * R, y, s.z - cosf(a0) * R); put(h, cocoon(p - c, .95f + .2f * h1(i, s.s, 7), i + s.s), COC); } }
    if (p.z > 34) for (auto &s : SPF) { float b = len2(p.x - s.x, p.z - s.z) - s.r * 2.2f - 1.f; if (b > 1.f) { put(h, b, PAPER); continue; } float d = spireD(p, s, .5f, ho); put(h, d, PAPER); put(h, spireIron(p, s), IRON); } else put(h, 36 - p.z, PAPER);
    // fences of the plain, a few posts still up
    for (int i = 0; i < 6; i++) { v3 c = V(-14.f + 4.6f * i + h1(i, 2), 0, 17.f + 2 * h1(i, 3)); if (len2(p.x - c.x, p.z - c.z) > 1.f) { put(h, len2(p.x - c.x, p.z - c.z) - .6f, WOODM); continue; } put(h, cone(p, c - V(0, .2f, 0), c + V(.2f * (h1(i, 4) - .5f), .95f, 0), .06f, .045f), WOODM); } }
  if (VIS & 2) { const int M = 1000; float al;
    // the cart, over on its side, its load combed in
    { v3 q = p - V(4.05f, .05f, 10.3f); float bd = box(q - V(0, .55f, 0), V(1.7f, .95f, 1.1f)); if (bd > .4f) put(h, bd, M + WOODM); else { v3 k = rotX(rotY(q - V(0, .52f, 0), .22f), 1.12f); float d = box(k, V(1.05f, .035f, .50f), .01f); for (float z : {-.52f, .52f}) { d = fminf(d, box(k - V(0, .22f, z), V(1.05f, .035f, .025f), .008f)); float u = fabsf(fr(k.x / .35f) - .5f) * .35f; d = fminf(d, fmaxf(box(V(u, k.y - .12f, k.z - z), V(.024f, .13f, .022f), .005f), fabsf(k.x) - 1.03f)); } d = fminf(d, timber(k, V(-1.0f, 0, -.3f), V(-2.3f, .05f, -.25f), .07f, .07f, 0, 1.2f, 3, al)); for (float x : {.35f}) { v3 w = k - V(x, -.12f, .62f); float r = len2(w.x, w.y), an = atan2f(w.y, w.x), sp = (.5f - fabsf(fr(an * 10 / 6.283f) - .5f)) * r * .628f; float wh = fmaxf(fabsf(r - .52f) - .036f, fabsf(w.z) - .034f); wh = fminf(wh, fmaxf(fmaxf(sp - .020f, r - .5f), fabsf(w.z) - .02f)); wh = fminf(wh, cylZ(w, .085f, .09f, .015f)); d = fminf(d, wh); } put(h, d * .85f, M + WOODM); v3 m = q - V(-.35f, .20f, -.45f); float cb = ell(m, V(.85f, .48f, .48f)); if (cb < .2f) { Hx c = cells(m.x * 1.0f, m.y * 1.05f + .3f * m.z, .105f, 3); cb -= cellOut(c, .105f, .8f) * .9f; } put(h, cb * .7f, M + COMB); } }
    // the milestone, and what the last one to pass dropped
    { v3 q = p - V(-3.15f, .14f, 9.75f); if (len(q) > 1.1f) put(h, len(q) - .8f, M + STONE); else { q = rotX(rotY(q, -.35f), 1.25f); float d = smin(box(q, V(.27f, .42f, .13f), .04f), fmaxf(len2(q.x, q.y - .42f) - .27f, fabsf(q.z) - .13f), .05f); put(h, (d + .02f * ns(q * 4.f)) * .85f, M + STONE); } }
    { put(h, drone(rotY(rotX(p - V(.75f, .10f, 8.9f), 2.7f), .6f), .42f), M + CHIT); put(h, drone(rotY(rotX(p - V(-1.2f, .10f, 9.6f), 2.9f), -1.1f), .36f), M + CHIT); }
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .12f, p.y * .3f, p.z * .08f), 4); k = .020f * ss(3.5f, .0f, p.y + 1.5f * n) * sat(.7f + n) + .0035f; return mix3(V(.34f, .32f, .38f), V(.56f, .54f, .62f), ss(20.f, 80.f, p.z)); }
static const Lamp LAMPS[] = { {{-4.f, 16.f, 2.f}, {.52f, .50f, .66f}, 1.9f, 70, 0}, {{18.f, 5.f, 60.f}, {.86f, .82f, .92f}, 3.2f, 80, 0}, {{.5f, 2.4f, 4.6f}, {.70f, .68f, .70f}, .7f, 12, 0} };
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float u, v;
  switch (s.id) {
    case SKY_ID: { v3 d = -s.v; float el = d.y / len2(d.x, d.z), az = d.x / d.z; float n = fbm(V(az * 2.1f + .8f * el, el * 6.5f, 2), 5), m = fbm(V(az * .9f, el * 3.f, 7), 4), n2 = fbm(V(az * 2.1f + .8f * el + .05f, el * 6.5f + .09f, 2), 5); float bank = n + .6f * m; v3 c = mix3(hex(0x4c4656), hex(0x2a2632), ss(.10f, .42f, el)); float roll = sat((n2 - n) * 3.4f + .35f); c = mix3(c * .72f, c * 1.75f + V(.02f, .02f, .035f), roll * ss(.03f, .16f, el)); float ln = ss(.028f, .008f, fabsf(fr(bank * 3.2f) - .5f)); s.ln = .30f * ln * ss(.08f, .2f, el); float bar = ss(.085f + .03f * m, .02f, el); c = mix3(c, mix3(hex(0xaaa2b8), hex(0xf2dc9c), ss(-.1f, .95f, az)), .85f * bar); c = c + V(.34f, .27f, .10f) * (ss(.1f, 1.15f, az) * expf(-fmaxf(el, 0) / .16f)); float rn = ss(.30f, .55f, ns(V(az * 2.3f, 1, 4)) + .3f) * ss(.16f, .0f, el); float st = fr((az + el * .22f) * 90 + ns(V(az * 20, 1, 1))); c = mix3(c, hex(0x5c5668), .6f * rn * (.6f + .4f * (st < .4f))); s.al = c; s.sky = 1; break; }
    case DUST: { float n = fbm(p * 1.6f, 4); s.al = mix3(hex(0x45403d), hex(0x746b60), .5f + .7f * n); Vo c = voro(V(p.x * 1.7f, 0, p.z * 1.7f)); s.ln = .45f * ss(.035f, .01f, c.b - c.a) * ss(.0f, .4f, ns(V(p.x * .4f, 3, p.z * .4f))) * (s.px < .03f); s.wet = .1f; break; }
    case PAVE: { Block b; pav(p, b); stoneSurf(s, b, p, hex(0x504c4a), hex(0x857e76), hex(0x6e6252), -9, 0, -9); s.wet = .35f; float k = strike(p.x - SX, (p.z - SZ) * 1.3f, 2.9f, 3); float r = len2(p.x - SX, p.z - SZ); if (r < .55f) { s.ln *= .2f; s.al = mix3(s.al, hex(0x2a2530), .7f); s.wet = 1; } burned(s, k); break; }
    case PAPER: { if (id0 >= 2000 && p.x > 0) { v3 q = p - V(2.76f, 2.30f, 3.66f); if (q.y < -.155f) cellSurf(s, cells(q.x, q.z, .045f, 2), .045f, .6f); else paperSurf(s, paper(atan2f(q.x, -q.z) * .19f, q.y, .07f, 5), q.x, q.y, .07f); break; } float T = id0 >= 2000 ? .20f : p.z > 34 ? .5f : .30f; Sp b = {-3.95f, 3.7f, 9.f, .95f, 3, 21}; if (id0 < 1000) { float bd = 1e9f; for (auto &k : SPN) { float d = len2(p.x - k.x, p.z - k.z) / k.r; if (d < bd) { bd = d; b = k; } } for (auto &k : SPF) { float d = len2(p.x - k.x, p.z - k.z) / k.r; if (d < bd) { bd = d; b = k; } } } float ln = (h1(b.s, 5) - .5f) * .10f, a = atan2f(p.x - b.x - ln * p.y, b.z - p.z); u = a * spireR(p.y, b); v = p.y; paperSurf(s, paper(u, v, T, b.s), u, v, T); float k = strike(a * b.r * 1.2f, (p.y - b.h * .95f) * .55f, b.h * .5f, b.s); burned(s, k * (p.z < 34)); s.al = mix3(s.al, hex(0x5a5046), .5f * ss(1.2f, .1f, p.y + .3f * ns(p * 2.f))); break; }
    case HOLEM: s.al = hex(0x14110f); s.wet = 0; break;
    case IRON: blackIron(s, .6f); s.al = mix3(s.al, hex(0x8a7cae), .35f * ss(.1f, .5f, ns(p * 5.f))); break;
    case COC: { float n = fbm(p * V(4, 7, 4), 3); s.al = mix3(hex(0x8a8a78), hex(0xc6c8ae), .5f + .6f * n); float g = ss(-.1f, .35f, ns(p * V(2.6f, 1.6f, 2.6f) + V(3, 0, 0))); s.al = mix3(s.al, hex(0x8fb04a), .45f * g); s.gv = V(.05f, .11f, .01f) * g; float l = fr(p.y * 15 + 1.2f * ns(p * 3.f)); s.ln = .45f * ss(.12f, .04f, fminf(l, 1 - l)) * (s.px < .025f); s.wet = .4f; break; }
    case WOODM: woodSurf(s, p.x + p.y * .6f, p.y + p.z, hex(0x3c342e), hex(0x6c5f52), 0); break;
    case STONE: stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x5e5b58), hex(0x938c84), hex(0x6e6252), -9, 0, -9); { v3 q = p - V(-3.15f, .14f, 9.75f); q = rotX(rotY(q, -.35f), 1.25f); float x = q.x, y = q.y - .05f; float c = 9; if (q.z < -.05f || q.z > .05f) { c = fminf(fmaxf(fabsf(x + .10f) - .014f, fabsf(y) - .11f), fminf(fmaxf(fabsf(x - .03f) - .014f, fabsf(y) - .11f), fmaxf(fabsf(x - .12f) - .014f, fabsf(y) - .11f))); s.ln = fmaxf(s.ln, .8f * ss(.008f, -.002f, c)); } } break;   // XII: the last two strokes have weathered off
    case SILK: silkSurf(s); break;
    case THIS: s.al = hex(0x7d725a) * (1 + .2f * ns(p * 20.f)); break; case THISH: s.al = mix3(hex(0x6e5e46), hex(0xb7a784), .5f + .5f * ns(p * 60.f)); break;
    case COMB: { v3 m = p - V(3.70f, .25f, 9.85f); cellSurf(s, cells(m.x, m.y * 1.05f + .3f * m.z, .105f, 3), .105f, .8f); break; }
    case CHIT: chitin(s); break;
  }
  s.id = id0; }
#include "main.h"
