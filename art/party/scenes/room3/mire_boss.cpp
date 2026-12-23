// World II, the Rotmire: THE MOTHER'S MERE (boss room, the Mire Mother). Rebuilt in real space, 2026-12-23, from its description.
// The heart of the fen. A wide black mere, and standing in it a ring of offering posts, bog oak older than the villages, notched and carved, hung
// with cords and with the hags' lanterns; every light is there twice, once in the air and once in the water. Two great posts and a lintel make a
// gate before the place that is hers. Behind it the sky is the wrong green. The old stone causeway comes up out of the water to it, its slabs
// heaped with what was brought: antlers, pots, bound bundles, a stool, a cradle.
#include "mire_things.h"
enum { SLAB = 1, WATER, OAKM, IRON, HORN, ROPEM, BUND, REED, HEAD, SKYM, CAP, LAND, CLAYM, ANTL, WOODM, STALK, MOSS };
#define WATER_ID 2
#define SKY_ID 10
#define NEARZ 2.6f
#define MIDRECT 330, 250, 1130, 430
#define FARZ 150.f
#define STEP .62f
#define SUN_DIR V(.52f, .15f, 1)
#define SUN_TOP 6.f
#define SUN_SOFT 9.f
#define GBOX -14.f, 20.f, -.5f, 7.4f, 2.8f, 29.f
#define GCELL .10f
#define VOLUME 1
#define VOL_Z0 9.f
#define VOL_Z1 100.f
#define VOL_N 40
static const float GX0 = 3.05f, GX1 = 12.0f, GZ = 13.4f;                               // the gate
struct Po { float x, z, h, r; int s; }; static const Po PO[] = {{-9.8f, 15.2f, 3.3f, .20f, 1}, {-6.9f, 17.8f, 2.3f, .16f, 2}, {-4.9f, 20.2f, 3.0f, .18f, 3}, {-2.2f, 22.8f, 2.0f, .16f, 4}, {.4f, 24.2f, 3.4f, .20f, 5}, {3.2f, 25.6f, 2.4f, .17f, 6}, {6.4f, 26.2f, 3.0f, .19f, 7}, {9.6f, 26.0f, 2.2f, .16f, 8}, {12.8f, 24.6f, 3.3f, .19f, 9}, {15.4f, 21.6f, 2.5f, .17f, 10}, {-11.6f, 12.4f, 2.4f, .18f, 11}};
static void setup() {}
static float slabs(v3 p, int &id) { float d = 9; id = 0; static const float S[][6] = {{-4.6f, 6.0f, 2.3f, 1.25f, .10f, 0}, {-.2f, 5.6f, 2.0f, 1.3f, -.08f, 1}, {3.9f, 6.1f, 1.9f, 1.2f, .12f, 2}, {-2.4f, 8.5f, 1.9f, 1.05f, -.14f, 3}, {1.6f, 8.3f, 1.8f, 1.05f, .06f, 4}, {5.4f, 8.6f, 1.75f, 1.1f, -.10f, 5}, {2.6f, 10.5f, 1.7f, .95f, .12f, 6}, {6.2f, 10.8f, 1.8f, .9f, .02f, 7}, {7.6f, 12.6f, 2.1f, .75f, -.05f, 8}, {-7.9f, 7.4f, 1.3f, 1.0f, .3f, 9}, {8.6f, 7.0f, 1.9f, 1.3f, .2f, 10}, {-.9f, 11.1f, 1.0f, .6f, .5f, 11}}; int i = 0; for (auto &s : S) { v3 q = p - V(s[0], .02f + .05f * h1(i, 3), s[1]); float b = fmaxf(fabsf(q.x) - s[2] - .5f, fabsf(q.z) - s[3] - .5f); if (b < .4f) { q = rotY(q, s[4]); q = rotZ(q, .035f * (h1(i, 5) - .5f) * 2); q = rotX(q, .05f * (h1(i, 6) - .5f) * 2); float e = .10f * ns(V(q.x * 1.3f, i, q.z * 1.3f)) + .05f * ns(V(q.x * 4, i, q.z * 4)); v3 k = V(fmaxf(fabsf(q.x) - s[2] * .94f + .12f - e, 0), fmaxf(fabsf(q.y) - .10f, 0), fmaxf(fabsf(q.z) - s[3] * .94f + .12f - e, 0)); float g = len(k) - .07f + .020f * ns(q * 2.2f) + .008f * ns(q * 8.f); if (g < d) { d = g; id = i; } } else if (b < d) d = b; i++; } return d * .85f; }
static float pot(v3 p, float r) { float y = p.y / r, R = r * (.62f + .42f * sinf(sat(y / 1.7f) * 2.6f) - .12f * ss(1.35f, 1.6f, y) + .14f * ss(1.62f, 1.75f, y)); return fmaxf(fmaxf(fabsf(len2(p.x, p.z) - R) - .014f, -p.y), p.y - r * 1.78f) * .7f; }
static float antler(v3 p, float L, int seed) { if (len(p - V(0, L * .4f, 0)) > L * .9f) return len(p - V(0, L * .4f, 0)) - L * .75f; float d = 9; for (float s : {-1.f, 1.f}) { v3 a = V(.04f * s, .02f, 0), dr = V(.55f * s, .75f, .1f); float r = L * .040f; for (int i = 0; i < 4; i++) { v3 b = a + nrm(dr) * (L * .28f); d = smin(d, cone(p, a, b, r, r * .82f), .01f); if (i < 3) { v3 t = b + nrm(V(.5f * s - .7f * s * (i == 0), .75f, -.7f + .3f * i)) * (L * (.22f - .03f * i)); d = smin(d, cone(p, b, t, r * .75f, .003f), .01f); } a = b; r *= .82f; dr = dr + V(-.22f * s, .20f, .15f * (h1(i, seed) - .3f)); } } d = smin(d, ell(p - V(0, .03f, .02f), V(.07f, .05f, .09f)), .02f); return d * .9f; }
static float lant(v3 p, v3 at, int &pt) { return lantern((p - at) * .72f, pt) / .72f; }
// a carved post: rings of notches, a waist, its cords and its lanterns
static void post(H &h, v3 p, const Po &k, int M) { v3 q = p - V(k.x, 0, k.z); float b = fmaxf(len2(q.x, q.z) - k.r - .55f, p.y - k.h - .2f); if (b > .5f) { put(h, b, M + OAKM); return; } float ln = .10f * (h1(k.s, 3) - .5f); float d = pile(q, V(0, -.6f, 0), V(ln, k.h, 0), k.r, h1(k.s, 4) < .3f ? .25f : 0, k.s + 50); for (int i = 0; i < 3; i++) d += .030f * expf(-sq((p.y - k.h * (.62f + .11f * i)) / .028f)); put(h, d, M + OAKM); int pt; int n = 1 + k.s % 3; for (int i = 0; i < n; i++) { float a = -1.1f + 2.2f * h1(k.s, i, 7), y = k.h * (.86f - .24f * i); v3 at = V(ln * y / k.h + sinf(a) * (k.r + .13f), y, -cosf(a) * (k.r + .13f)); put(h, cone(q, V(ln * y / k.h, y + .02f, 0), at + V(0, .02f, 0), .014f, .012f), M + IRON); float l = lant(q, at, pt); put(h, l * .9f, M + (pt == 1 ? HORN : IRON)); } float yc = k.h * .50f; for (int i = 0; i < 2; i++) put(h, len2(len2(q.x - ln * .5f, q.z) - k.r - .015f, p.y - yc + .06f * i - .03f * sinf(p.x * 12 + i)) - .020f, M + ROPEM); if (k.s % 2) { v3 t = V(ln * .5f + .05f, yc, -k.r - .04f), e = t + V(.02f, -.35f, -.02f); put(h, rope(q, t, e, .012f, 0), M + ROPEM); put(h, bundle(q - e, .28f, k.s), M + BUND); } }
static v3 gar(v3 a, v3 b, float t, float sag) { v3 c = a + (b - a) * t; c.y -= 4 * sag * t * (1 - t); return c; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, a post of the ring close to us, a garland of lanterns and charms going off from it. Right, reeds and the lip of a slab
    put(h, pile(p, V(-3.55f, -.5f, 3.9f), V(-3.45f, 3.4f, 3.9f), .20f, 0, 3), M + OAKM); { float r = len2(p.x + 3.5f, p.z - 3.9f); for (int i = 0; i < 3; i++) put(h, len2(r - .215f, p.y - 1.55f + .055f * i - .03f * sinf(p.x * 10 + i)) - .024f, M + ROPEM); } put(h, shelf(p - V(-3.40f, .95f, 3.70f), .17f, 3, 5), M + CAP); put(h, rope(p, V(-3.42f, 1.48f, 3.68f), V(-3.25f, .95f, 3.60f), .014f, .03f), M + ROPEM); put(h, bundle(p - V(-3.25f, .95f, 3.60f), .32f, 3), M + BUND);
    { v3 a = V(-3.5f, 2.72f, 3.9f), b = V(1.35f, 4.35f, 5.6f);   /* its far end is made fast above the picture */ put(h, rope(p, a, b, .020f, .34f), M + ROPEM); for (int i = 0; i < 6; i++) { v3 c = gar(a, b, .13f + .15f * i, .34f); if (i % 2 == 0) { float d = lant(p, c - V(0, .10f, 0), pt); put(h, d * .9f, M + (pt == 1 ? HORN : IRON)); put(h, cone(p, c, c - V(0, .10f, 0), .006f, .006f), M + IRON); } else { put(h, cone(p, c, c - V(0, .30f, 0), .005f, .005f), M + ROPEM); for (int k = 0; k < 3; k++) put(h, bone(p, c + V(-.06f, -.12f - .08f * k, .01f), c + V(.06f, -.13f - .08f * k + .02f * (k & 1), -.01f), .012f), M + ANTL); } } }
    { float r = reeds(p - V(3.15f, -.35f, 3.4f), .42f, 1.35f, 16, 5, .45f, pt); put(h, r, M + (pt ? HEAD : REED)); r = reeds(p - V(-2.85f, -.45f, 3.35f), .35f, 1.0f, 11, 9, .3f, pt); put(h, r, M + (pt ? HEAD : REED)); v3 q = p - V(3.95f, -.25f, 3.5f); float d = ell(q, V(1.1f, .55f, .7f)) - .07f * ns(q * 2.5f) - .03f * ns(q * 7.f) - .010f * ns(q * 21.f); put(h, d * .7f, M + MOSS); }
    if (VIS == 4) return h; }
  if (VIS & 1) { int id;
    if (p.y > .6f) put(h, p.y - .3f, WATER); else { put(h, p.y + .02f - (PX < .05f ? .0008f * ns(V(p.x * 1.5f, 0, p.z * 3)) : 0), WATER); if (p.z < 14.2f) put(h, slabs(p, id), SLAB); }
    for (auto &k : PO) post(h, p, k, 0);
    // the gate: two great posts and the lintel over them
    for (int g = 0; g < 2; g++) { float x = g ? GX1 : GX0; v3 q = p - V(x, 0, GZ); float b = len2(q.x, q.z) - 1.3f; if (b > .5f) { put(h, b, OAKM); continue; } float d = pile(q, V(0, -.6f, 0), V(g ? -.12f : .10f, 6.3f, 0), .40f, 0, g + 80); float a = atan2f(q.x, -q.z); for (int i = 0; i < 4; i++) { float yy = 1.5f + 1.15f * i; d += .05f * expf(-sq((p.y - yy) / .045f)) + .05f * expf(-sq((p.y - yy - .16f) / .035f)); float zg = fabsf(fr(a * 2.2f) - .5f) * .30f; d += .035f * ss(.03f, .008f, fabsf(p.y - yy - .55f - zg + .07f)); } put(h, d * .85f, OAKM); for (int i = 0; i < 5; i++) put(h, len2(len2(q.x, q.z) - .445f, p.y - 3.05f + .075f * i - .05f * sinf(a * 2 + i * 1.7f)) - .034f, ROPEM); int pt; for (int i = 0; i < 4; i++) { float an = (g ? -1.f : 1.f) * (.25f + 1.0f * (i & 1)) - .3f * h1(i, g), y = 5.0f - 1.05f * i; v3 at = V(sinf(an) * .60f, y, -cosf(an) * .60f); put(h, cone(q, at * V(.6f, 1, .6f) + V(0, .02f, 0), at + V(0, .02f, 0), .02f, .015f), IRON); float l = lantern((q - at) * .6f, pt) / .6f; put(h, l * .9f, pt == 1 ? HORN : IRON); } put(h, shelf(q - V(g ? -.10f : .12f, 2.05f, -.40f), .26f, 3, g + 21), CAP); }
    { float al; put(h, timber(p, V(GX0 - 1.3f, 6.15f, GZ), V(GX1 + 1.2f, 6.35f, GZ), .5f, .52f, .3f, .3f, 7, al) * .85f, OAKM); for (int i = 0; i < 9; i++) { float x = GX0 + .8f + .92f * i, l = .55f + .9f * h1(i, 31); if (len2(p.x - x, p.z - GZ + .1f) > .6f) { put(h, fmaxf(len2(p.x - x, p.z - GZ + .1f) - .4f, 4.f - p.y), ROPEM); continue; } v3 e = V(x, 5.95f - l, GZ - .1f); put(h, rope(p, V(x, 6.0f, GZ - .1f), e, .016f, 0), ROPEM); int pt; if (i % 3 == 1) { float d = lantern((p - e) * .7f, pt) / .7f; put(h, d * .9f, pt == 1 ? HORN : IRON); } else if (i % 3 == 0) put(h, bundle(p - e, .38f, i), BUND); else for (int k = -1; k < 3; k++) if (k < 0) put(h, cone(p, e, e - V(0, .16f, 0), .011f, .011f), ROPEM); else put(h, bone(p, e + V(-.10f, .12f - .13f * k, 0), e + V(.10f, .10f - .13f * k + .03f * (k & 1), 0), .018f), ANTL); } }
    // the rim of the fen
    if (p.z > 40) { float top = .5f + .5f * ns(V(p.x * .2f, 1, p.z * .1f)) + .3f * ns(V(p.x * 1.6f, 1, p.z)) + .25f * ns(V(p.x * 6.f, 1, 1)) + (p.z > 75 ? 1.3f + 1.2f * ns(V(p.x * .05f, 1, 3)) : 0); put(h, fmaxf((p.y - top) * .45f, 46 - p.z), LAND); } else put(h, 46.5f - p.z, LAND);
    { static const float R[][4] = {{-6.4f, 12.0f, 1.5f, 1}, {-9.2f, 9.9f, 1.6f, 2}, {.2f, 15.0f, 1.4f, 3}}; int pt; for (auto &r : R) { float d = reeds(p - V(r[0], -.15f, r[1]), .6f, r[2], 13, (int)r[3], .35f, pt); put(h, d, pt ? HEAD : REED); } } }
  if (VIS & 2) { const int M = 1000; int pt; float al;
    // what was brought
    { v3 q = p - V(-4.15f, .15f, 8.5f); put(h, antler(rotY(q, .4f), .85f, 3), M + ANTL); q = p - V(-1.55f, .16f, 8.9f); put(h, len(q) > .8f ? len(q) - .5f : pot(q, .17f), M + CLAYM); q = rotX(rotY(p - V(-1.10f, .25f, 8.65f), .8f), 1.45f); put(h, len(q) > .8f ? len(q) - .5f : pot(q, .12f), M + CLAYM); q = p - V(-.05f, .30f, 11.1f); put(h, bundle(q, .34f, 5), M + BUND); }
    { v3 q = p - V(1.75f, .17f, 9.0f); put(h, bundle(rotZ(q - V(.1f, .12f, 0), 1.35f), .5f, 8), M + BUND); q = p - V(3.05f, .16f, 10.9f); q = rotY(q, .5f); float b = len(q - V(0, .2f, 0)) - .5f; if (b > .3f) put(h, b, M + WOODM); else { float d = box(q - V(0, .30f, 0), V(.22f, .025f, .14f), .015f); for (float x : {-.16f, .16f}) for (float z : {-.09f, .09f}) d = fminf(d, cone(q, V(x * 1.2f, 0, z * 1.2f), V(x, .29f, z), .020f, .022f)); put(h, d, M + WOODM); float t = candle(q - V(.02f, .325f, 0), .10f, .03f, 2, pt); put(h, t, M + (pt ? HORN : STALK)); } }
    { v3 q = p - V(4.95f, .19f, 11.2f); put(h, antler(rotY(q, -.5f), .7f, 8), M + ANTL); q = p - V(5.6f, .19f, 9.2f); put(h, len(q) > .8f ? len(q) - .5f : pot(q, .14f), M + CLAYM); }
    { float t = toads(p - V(-2.75f, .15f, 9.2f), .13f, .15f, 6, 5, pt); put(h, t, M + (pt ? CAP : STALK)); t = toads(p - V(2.5f, .14f, 9.1f), .10f, .12f, 5, 12, pt); put(h, t, M + (pt ? CAP : STALK)); } (void)al;
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .14f, p.y * .8f, p.z * .09f), 4); k = .050f * ss(1.3f, -.1f, p.y + .7f * n) * sat(.5f + 1.3f * n) * ss(11, 20, p.z) + .0026f; float g = expf(-sq((p.x / p.z - .50f) / .42f)); return mix3(V(.13f, .17f, .09f), V(.48f, .66f, .16f), g * ss(14, 50, p.z)); }
static const Lamp LAMPS[] = { {{3.9f, 4.4f, 12.3f}, {1.f, .70f, .34f}, 6.0f, 9.f, 1}, {{11.0f, 4.0f, 12.3f}, {1.f, .70f, .34f}, 5.0f, 9.f, 1}, {{-9.6f, 2.5f, 14.4f}, {1.f, .70f, .34f}, 2.8f, 6.f, 0}, {{-1.9f, 2.4f, 4.4f}, {1.f, .72f, .38f}, 1.7f, 5.f, 0}, {{-5.8f, 1.9f, 18.f}, {1.f, .70f, .34f}, 2.6f, 7.f, 0}, {{1.f, 2.6f, 23.5f}, {1.f, .70f, .34f}, 2.6f, 7.f, 0}, {{1.f, 2.8f, 3.8f}, {.56f, .64f, .48f}, .9f, 15, 0}, {{7.5f, 2.4f, 21.f}, {.62f, .86f, .26f}, 4.0f, 17, 0} };
#define NLAMP 8
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Sky SK = {{.25f, .30f, .13f}, {.050f, .062f, .044f}, {.108f, .13f, .082f}, {.42f, .54f, .14f}, .50f, .40f, .13f};
  switch (s.id) {
    case SKY_ID: fenSky(s, SK); break;
    case WATER: s.al = hex(0x0e130b); s.wet = 1; s.gl = 70; break;
    case SLAB: { int i; slabs(p, i); stoneSurf(s, Block{0, 9, h1(i, 3), h1(i, 4), 0, 0}, p, hex(0x4c5044), hex(0x7e8270), hex(0x6a6450), -9, 0, -9); s.al = mix3(s.al, hex(0x4e5c2a), .65f * ss(-.02f, .4f, ns(V(p.x * .9f, i, p.z * .9f)) + .2f * ns(p * 4.f))); float r = fabsf(fr(len2(p.x - 1.f - i, p.z * 1.2f - 8 - i) * 1.6f + .5f * ns(p * 1.f)) - .5f); s.ln = fmaxf(s.ln, .22f * ss(.05f, .015f, r) * ss(0, .3f, ns(p * .9f))); s.wet = .5f + .4f * ss(.1f, .02f, p.y); s.gl = 30; break; }
    case OAKM: oakSurf(s, atan2f(s.n.x, s.n.z) * .2f, fabsf(s.n.y) > .9f ? p.x : p.y); if (p.y > 5.8f && id0 < 1000 && p.x > GX0 - 2) woodSurf(s, p.x, p.y + p.z, hex(0x2c241a), hex(0x5c4c36), 0); s.al = mix3(s.al, s.al * .45f, id0 < 1000 ? ss(.4f, .1f, p.y) : 0); break;
    case IRON: blackIron(s, .8f); break; case HORN: s.al = hex(0xffc468); s.em = V(.05f, .05f, .05f); break;
    case ROPEM: ropeSurf(s); s.al = s.al * .8f; break;
    case BUND: { float a = fr((p.x + p.y) * 30), n = ns(p * 12.f); s.al = mix3(hex(0x42361f), hex(0x806c48), .5f + .5f * n); s.ln = .3f * ss(.16f, .05f, fminf(a, 1 - a)) * (s.px < .012f); s.wet = .4f; break; }
    case REED: reedSurf(s, 0); break; case HEAD: reedSurf(s, 1); break; case LAND: s.al = hex(0x1a2212); break; case MOSS: mossSurf(s); break;
    case CAP: if (id0 >= 1000 && id0 < 2000) capSurf(s); else shelfSurf(s); break; case STALK: s.al = hex(0xb0a480); break;
    case CLAYM: s.al = mix3(hex(0x6a4630), hex(0x94694a), .5f + .5f * ns(p * 12.f)); { float a = fr(p.y * 22); s.ln = .3f * ss(.14f, .05f, fminf(a, 1 - a)) * (p.y > .28f); } s.wet = .3f; break;
    case ANTL: boneSurf(s, .7f); break; case WOODM: woodSurf(s, p.x, p.z, hex(0x40342a), hex(0x74624a), 0); break;
  }
  s.id = id0; }
#include "main.h"
