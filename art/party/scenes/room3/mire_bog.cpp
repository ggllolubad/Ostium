// World II, the Rotmire: THE PEAT BOG. Rebuilt in real space, 2026-12-23, from its description.
// The open moss away from the stilt villages at dusk, the sun just down behind the far end of the trackway. Old hags of peat stand up out of
// the wet, eaten round their feet, heather and dead sedge hanging over their lips, a drowned forest's stumps on their backs; between them
// black pools hold the last light. The timber trackway goes away from us across it on its posts, with poles beside it where somebody still
// hangs horn lanterns. Cut turf stands drying in clamps nobody came back for. A tanned hand has come out of the bank on the right.
#include "mire_things.h"
enum { MOSS = 1, WATER, PEAT, WOODM, OAKM, IRON, HORN, REED, HEAD, TREEM, TURF, SKYM, COTT, SKIN, STALK, CAP };
#define WATER_ID 2
#define SKY_ID 12
#define NEARZ 2.6f
#define MIDRECT 270, 60, 1240, 430
#define FARZ 150.f
#define STEP .62f
#define SUN_DIR V(.10f, .115f, 1)
#define SUN_TOP 4.6f
#define SUN_SOFT 9.f
#define GBOX -15.f, 15.f, -.6f, 5.4f, 2.8f, 30.f
#define GCELL .09f
#define VOLUME 1
#define VOL_Z0 8.f
#define VOL_Z1 110.f
#define VOL_N 40
struct Hag { float x, z, a, b, h; int s; }; static const Hag HG[] = {{-9.1f, 14.4f, 4.3f, 2.3f, 1.55f, 1}, {8.7f, 14.0f, 3.9f, 2.1f, 1.35f, 2}, {3.6f, 22.5f, 2.6f, 1.5f, .95f, 3}, {-3.2f, 27.f, 2.9f, 1.5f, 1.0f, 4}, {14.5f, 25.f, 4.4f, 2.f, 1.7f, 5}, {-15.f, 26.f, 4.f, 2.f, 1.5f, 6}};
static Tree T0, T1, T2; static void setup() { T0 = tree(V(-9.9f, 1.4f, 14.9f), 3.6f, .20f, .20f, 5); T1 = tree(V(9.6f, 1.2f, 14.6f), 3.3f, .22f, -.15f, 9); T2 = tree(V(-15.4f, 1.4f, 26.f), 3.5f, .20f, .1f, 23); }
static float trk(float z) { return .55f - 1.9f * ss(9.f, 15.f, z) + 2.3f * ss(15.f, 27.f, z) - 2.2f * ss(26.f, 48.f, z); }     // the middle of the trackway
static float hag(v3 p, const Hag &h) { float x = p.x - h.x, z = p.z - h.z, a = atan2f(z / h.b, x / h.a), k = len2(x / h.a, z / h.b); float R = .80f + .20f * ns(V(cosf(a) * 1.7f, sinf(a) * 1.7f, h.s)) + .10f * ns(V(cosf(a) * 5, sinf(a) * 5, h.s + 9)); float d = (k - R) * fminf(h.a, h.b) * .95f; if (d > 1.2f) return d - .5f; float y = p.y / h.h; d += .34f * ss(.75f, .05f, y) * (.7f + .5f * ns(V(a * 3, 1, h.s))) - .10f * ss(.8f, 1.f, y); float gl = fabsf(fr(a * h.a * .55f + .5f * ns(V(a * 4, p.y, h.s))) - .5f); d += .20f * ss(.12f, .0f, gl) * ss(1.05f, .5f, y); d += .05f * ns(V(p.x * 1.5f, p.y * 5, p.z * 1.5f)) + .02f * ns(p * 7.f) - facets(V(p.x, p.y * .8f, p.z) + V(h.s, 0, 0), .52f, .15f) + .05f * fabsf(fr(p.y * 3.4f + .3f * ns(p * .8f)) - .5f);   /* cut with the spade, course by course, and slumped */ float top = h.h * (.78f + .52f * ns(V(p.x * .42f, h.s, p.z * .42f)) + .18f * ns(V(p.x * 1.3f, h.s, p.z * 1.3f)) - .30f * ss(-.9f, .0f, d)) + .06f * ns(V(p.x * 3.2f, 3, p.z * 3.2f)); return smax(d, p.y - top, .26f); }
static float ground(v3 p) { float x = p.x, z = p.z; float n = ns(V(x * .33f, 1, z * .33f)), y = .10f * n + .05f * ns(V(x * 1.0f, 2, z * 1.0f)); float hm = voro(V(x * .75f, 1, z * .75f)).a; y += .10f * sqrtf(fmaxf(0, .5f - hm)) + .015f * ns(V(x * 4, 3, z * 4)) + (PX < .03f ? .010f * ns(V(x * 13, 3, z * 13)) : 0); float stage = ss(9.8f, 8.6f, z + .7f * ns(V(x * .5f, 5, z * .5f))); float pool = ss(-.10f, .16f, ns(V(x * .17f + 2.2f, 4, z * .22f)) + .10f * ns(V(x * .8f, 4, z * .8f))) * (1 - stage) ; y -= .34f * pool; y = mixf(y, .03f + .35f * y, stage); { Vo c = voro(V(x * 1.7f, 6, z * 1.7f)), c2 = voro(V(x * 4.3f, 2, z * 4.3f)); float k = ss(-.25f, .25f, ns(V(x * .42f, 8, z * .6f))); y += stage * (.075f * k * sqrtf(fmaxf(0, .40f - c.a * c.a)) * (.5f + c.r) + .030f * k * sqrtf(fmaxf(0, .30f - c2.a * c2.a)) - .16f * ss(.34f, .52f, ns(V(x * .55f + 3, 4, z * .95f)) + .15f * ns(V(x * 2.f, 4, z * 2.f)))); }   /* cushions of moss, and the hollows between them standing in water */ return y - .04f; }
static float plank(v3 p, float &al) { float c = trk(p.z), u = p.z / .27f; int i = (int)floorf(u); float f = (u - i - .5f) * .27f, w = .98f + .16f * (h1(i, 3) - .5f); if (h1(i, 7) < .07f) { al = 0; return .12f; } v3 q = V(p.x - c - .10f * (h1(i, 4) - .5f), p.y - mixf(.10f, .30f, ss(7.5f, 10.f, p.z)) - .025f * (h1(i, 5) - .5f) - .03f * (h1(i, 6) - .5f) * (p.x - c), f); al = q.x; return box(q, V(w, .032f, .122f), .010f) + .004f * ns(V(p.x * 3, i, f * 30)); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, a hummock with cotton-grass and an old post. Right, bulrushes, and the corner of a clamp of turf
    { v3 q = p - V(-3.7f, -.25f, 3.6f); float d = ell(q, V(1.3f, .72f, .8f)) - .07f * ns(q * 2.5f) - .03f * ns(q * 7.f) - .010f * ns(q * 21.f); put(h, d * .7f, M + MOSS); q = p - V(3.75f, -.3f, 3.6f); d = ell(q, V(1.2f, .66f, .8f)) - .07f * ns(q * 2.5f) - .03f * ns(q * 7.f) - .010f * ns(q * 21.f); put(h, d * .7f, M + MOSS); }
    put(h, pile(p, V(-3.25f, -.2f, 3.9f), V(-3.38f, 1.75f, 3.9f), .13f, .35f, 4), M + OAKM); put(h, shelf(p - V(-3.30f, 1.05f, 3.78f), .13f, 3, 2), M + CAP); put(h, rope(p, V(-3.36f, 1.42f, 3.9f), V(-5.2f, 1.30f, 4.1f), .016f, .10f), M + REED);
    { float r = reeds(p - V(3.5f, .2f, 3.45f), .42f, 1.35f, 17, 3, .4f, pt); put(h, r, M + (pt ? HEAD : REED)); r = reeds(p - V(-3.95f, .3f, 3.3f), .35f, .8f, 12, 8, 0, pt); put(h, r, M + REED); }
    for (int i = 0; i < 7; i++) { v3 b = V(-3.3f + .85f * h1(i, 2) - .3f, .05f, 3.25f + .3f * h1(i, 3)), e = b + V(.12f * (h1(i, 4) - .3f), .52f + .32f * h1(i, 5), 0); put(h, cone(p, b, e, .006f, .004f), M + REED); v3 q = p - e; q.y += .02f; put(h, (ell(q, V(.034f, .052f, .034f)) - .012f * ns(p * 40.f)) * .7f, M + COTT); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    for (auto &k : HG) { float b = fmaxf(fabsf(p.x - k.x) - k.a * 1.25f, fabsf(p.z - k.z) - k.b * 1.25f); if (b > 1.f) { put(h, fmaxf(b, p.y - k.h - .6f), PEAT); continue; } float d = hag(p, k); put(h, d * .62f, p.y > k.h * (.60f + .50f * ns(V(p.x * .42f, k.s, p.z * .42f))) + .10f * ns(V(p.x * 1.6f, 2, p.z * 1.6f)) ? MOSS : PEAT); }
    if (p.y > 1.4f) put(h, p.y - 1.f, MOSS); else { put(h, (p.y - ground(p)) * .75f, MOSS); put(h, p.y + .10f - (PX < .05f ? .0008f * ns(V(p.x * 2, 0, p.z * 5)) : 0), WATER); }
    // sedge in tufts, thick toward the sides, low where men stand
    if (p.y < .75f && p.z < 13.f) { float C = .72f; int gx = (int)floorf(p.x / C), gz = (int)floorf(p.z / C); float d = .35f; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { int X = gx + a, Z = gz + b; float x = (X + .2f + .6f * h1(X, Z, 1)) * C, z = (Z + .2f + .6f * h1(X, Z, 2)) * C; if (z < 5.2f || h1(X, Z, 9) < .46f + .25f * ns(V(x * .5f, 3, z * .5f)) || fabsf(x - trk(z)) < 1.3f) continue; float r = len2(p.x - x, p.z - z); if (r > .34f) { d = fminf(d, r - .22f); continue; } float g = ground(V(x, 0, z)), H = .12f + .22f * h1(X, Z, 4) + .12f * ss(3.f, 6.f, fabsf(x)); for (int i = 0; i < 9; i++) { float t = i * .7f + h1(X, i, Z), rr = .03f + .03f * h1(X, Z, i); v3 f = V(x + rr * cosf(t), g - .03f, z + rr * sinf(t)), m = f + V(.35f * H * cosf(t) + .02f, H * .7f, .3f * H * sinf(t)), e = f + V(.95f * H * cosf(t) + .05f, H * (.75f + .3f * h1(i, Z, X)), .7f * H * sinf(t)); d = fminf(d, fminf(cone(p, f, m, .0075f, .0055f), cone(p, m, e, .0055f, .0018f)) * .8f); } } put(h, d, REED); } else put(h, fmaxf(fmaxf(p.y - .75f, p.z - 13.f), 0) + .2f, REED);
    // the far edge of the moss
    if (p.z > 60) { float hl = p.y - .8f - 1.4f * ns(V(p.x * .05f, 1, 3)) - .5f * ns(V(p.x * .3f, 1, 5)); put(h, fmaxf(hl * .6f, 100 - p.z), MOSS); }
    put(h, treeD(p, T0), TREEM); put(h, treeD(p, T1), TREEM); put(h, treeD(p, T2), TREEM);
    // the trackway: planks on two runners, its posts
    if (p.z > 7.0f && p.z < 58.f) { float c = trk(p.z); if (fabsf(p.x - c) > 1.8f || p.y > 2.f) put(h, fmaxf(fabsf(p.x - c) - 1.3f, p.y - 1.6f), WOODM); else { float al, d = fmaxf(plank(p, al), 7.5f + .5f * ns(V(p.x * 2, 1, 1)) - p.z); for (float x : {-.48f, .48f}) d = fminf(d, fmaxf(box(V(p.x - c - x, p.y - .20f, 0), V(.075f, .07f, 9), .01f), 7.4f - p.z)); float u = p.z / 1.9f; int i = (int)floorf(u); for (float s : {-1.f, 1.f}) { float zz = (i + .5f) * 1.9f; v3 a = V(trk(zz) + .88f * s, -.4f, zz), b = a + V(.05f * s, .4f + (h1(i, (int)s + 5) < .35f ? .75f : .42f) + .2f * h1(i, 3), 0); if (zz > 7.8f) put(h, pile(p, a, b, .07f, .1f, i * 2 + (int)s), OAKM); } put(h, d * .72f, WOODM); } }
    // turf stacked to dry
    { static const float C[][3] = {{4.9f, 12.0f, .3f}, {6.4f, 18.5f, -.2f}, {-5.3f, 18.8f, .5f}}; for (auto &c : C) { v3 q = rotY(p - V(c[0], 0, c[1]), c[2]); float b = box(q - V(0, .4f, 0), V(.95f, .5f, .45f)); if (b > .3f) { put(h, b, TURF); continue; } float o = 9; for (int r = 0; r < 5; r++) { float y = .13f + .165f * r, w = .84f - .10f * r, dz = .36f - .035f * r; float u = (q.x + .15f * (r & 1)) / .29f; int i = (int)floorf(u); float f = (u - i - .5f) * .29f, jx = .03f * (h1(i, r) - .5f); if (fabsf((i + .5f) * .29f - .15f * (r & 1)) > w) continue; o = fminf(o, box(rotY(V(f, q.y - y - .02f * (h1(i, r, 2) - .5f), q.z - jx * 2), .25f * (h1(i, r, 3) - .5f)), V(.125f, .066f, dz), .02f)); } put(h, (o + .012f * ns(p * 9.f)) * .75f, TURF); } }
    // reeds round the pools
    { static const float R[][4] = {{-5.4f, 11.6f, 1.2f, 1}, {-2.4f, 13.8f, 1.0f, 2}, {2.9f, 11.7f, 1.1f, 3}, {7.0f, 11.4f, 1.3f, 4}, {-11.6f, 11.4f, 1.4f, 5}, {1.6f, 17.8f, 1.1f, 6}, {11.8f, 11.6f, 1.2f, 7}, {-7.6f, 19.6f, 1.3f, 8}}; int pt; for (auto &r : R) { float d = reeds(p - V(r[0], -.05f, r[1]), .5f, r[2], p.z > 16 ? 9 : 13, (int)r[3], .3f, pt); put(h, d, pt ? HEAD : REED); } }
    // a hand out of the bank
    { v3 q = p - V(7.05f, .72f, 12.2f); if (len(q) < .7f) { float d = cone(q, V(.10f, -.03f, .35f), V(-.02f, .0f, -.02f), .052f, .036f); v3 w = V(-.03f, -.02f, -.05f); d = smin(d, ell(q - w, V(.045f, .028f, .055f)), .03f); for (int i = 0; i < 4; i++) { v3 a = w + V(-.032f + .021f * i, -.005f, -.045f), b = a + V(-.010f + .005f * i, -.030f - .008f * h1(i, 2), -.045f), c = b + V(0, -.040f, -.008f); d = smin(d, fminf(cone(q, a, b, .012f, .010f), cone(q, b, c, .010f, .007f)), .010f); } d = smin(d, cone(q, w + V(.03f, 0, 0), w + V(.065f, -.04f, -.04f), .012f, .008f), .012f); put(h, d * .8f, SKIN); } else put(h, len(q) - .45f, SKIN); } }
  if (VIS & 2) { const int M = 1000; int pt;
    // the lantern poles, and their lanterns
    { static const float L[][4] = {{-5.75f, 9.3f, 2.45f, 1}, {5.0f, 9.0f, 2.30f, -1}, {-3.45f, 12.2f, 2.75f, 1}, {1.35f, 15.6f, 2.6f, -1}, {-2.5f, 20.5f, 2.7f, 1}}; for (auto &l : L) { v3 q = p - V(l[0], 0, l[1]); float b = fmaxf(len2(q.x, q.z) - .75f, q.y - l[2] - .3f); if (b > .4f) { put(h, b, M + OAKM); continue; } put(h, pile(q, V(0, -.4f, 0), V(.08f * l[3], l[2], 0), .065f, 0, (int)l[1]), M + OAKM); float al; put(h, timber(q, V(-.05f * l[3], l[2] - .12f, 0), V(.58f * l[3], l[2] - .04f, 0), .06f, .06f, 0, .3f, 3, al) * .9f, M + WOODM); v3 k = q - V(.50f * l[3], l[2] - .10f, 0); float d = lantern(k * .85f, pt) / .85f; put(h, d * .9f, M + (pt == 1 ? HORN : IRON)); } }
    // a turf spade left standing, toadstools on a stump of bog pine
    { v3 a = V(3.55f, -.1f, 9.4f), b = V(3.75f, 1.12f, 9.5f); put(h, cone(p, a, b, .022f, .020f), M + WOODM); put(h, cone(p, b - V(.10f, 0, 0), b + V(.10f, .015f, 0), .018f, .018f), M + WOODM); put(h, box(rotZ(p - V(3.57f, .06f, 9.4f), -.16f), V(.10f, .16f, .010f), .004f), M + IRON); }
    { v3 q = p - V(-3.1f, -.05f, 9.7f); float b = len(q) - 1.f; if (b > .3f) put(h, b, M + OAKM); else { float r = len2(q.x, q.z), a = atan2f(q.z, q.x); float d = fmaxf(r - .22f - .16f * expf(-q.y * 6) * (1 + .7f * sinf(a * 5)) - .03f * sinf(a * 9), q.y - .34f - .09f * ns(V(q.x * 9, 1, q.z * 9))); for (int i = 0; i < 5; i++) { float g = i * 1.25f + .4f; d = smin(d, cone(q, V(cosf(g) * .2f, .08f, sinf(g) * .2f), V(cosf(g) * (.6f + .2f * h1(i, 2)), -.05f, sinf(g) * .55f), .075f, .03f), .06f); } put(h, d * .7f, M + OAKM); float t = toads(q - V(.02f, .30f, -.05f), .16f, .16f, 6, 3, pt); put(h, t, M + (pt ? CAP : STALK)); } }
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .16f, p.y * .8f, p.z * .10f), 4); k = .055f * ss(1.5f, .0f, p.y + .8f * n) * sat(.6f + 1.2f * n) * ss(9, 18, p.z) + .0022f; float g = expf(-sq((p.x / p.z - .07f) / .34f)); return mix3(V(.17f, .19f, .14f), V(.74f, .42f, .22f), .75f * g * ss(14, 60, p.z)); }
static const Lamp LAMPS[] = { {{-5.2f, 2.05f, 9.05f}, {1.f, .74f, .40f}, 8.0f, 10.f, 1}, {{4.45f, 1.92f, 8.75f}, {1.f, .74f, .40f}, 8.0f, 10.f, 1}, {{-2.95f, 2.40f, 12.05f}, {1.f, .72f, .38f}, 9.0f, 11.f, 1}, {{.85f, 2.28f, 15.45f}, {1.f, .72f, .38f}, 8.0f, 10.f, 1}, {{-2.0f, 2.4f, 20.3f}, {1.f, .72f, .38f}, 6.f, 9, 0}, {{-1.f, 2.6f, 3.4f}, {.60f, .62f, .56f}, .9f, 14, 0}, {{6.f, 5.f, 40.f}, {1.f, .60f, .34f}, 2.6f, 44, 0} };
#define NLAMP 7
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Sky SK = {{.30f, .27f, .19f}, {.085f, .095f, .075f}, {.15f, .155f, .125f}, {.80f, .36f, .13f}, .075f, .34f, .085f};
  switch (s.id) {
    case SKY_ID: fenSky(s, SK); { v3 d = -s.v; float az = d.x / d.z, el = d.y; s.al = s.al + V(.30f, .17f, .07f) * expf(-sq((az - .075f) / .10f) - sq((el - .012f) / .020f)); } break;
    case WATER: s.al = hex(0x1c1a12); s.wet = 1; s.gl = 90; break;
    case MOSS: { mossSurf(s); if (id0 < 1000) { float st = ss(9.6f, 8.4f, p.z); float tr = st * ss(-.15f, .3f, ns(V(p.x * .5f, 2, p.z * .9f)) + .2f); s.al = mix3(s.al, mix3(hex(0x3a2a1c), hex(0x5e4830), .5f + .6f * fbm(p * 3.f, 3)), .8f * tr); s.wet += .4f * tr; if (ground(p) < -.05f) { s.al = mix3(s.al, hex(0x2a2216), .7f); s.wet = .8f; } if (p.z > 60) s.al = hex(0x2e2e22); } break; }
    case PEAT: peatSurf(s, .6f); break;
    case TURF: { s.al = mix3(hex(0x36261a), hex(0x64482e), .5f + .6f * fbm(p * 6.f, 3)); float f = fr(p.y * 44 + 2 * ns(p * 9.f)); s.ln = .3f * ss(.16f, .05f, fminf(f, 1 - f)) * (s.px < .02f); s.wet = .05f; break; }
    case WOODM: { float al; if (id0 < 1000) { plank(p, al); woodSurf(s, p.x, p.z, hex(0x3e3626), hex(0x7a6a4c), .27f); s.wet = .6f; s.al = mix3(s.al, hex(0x4e5a2e), .5f * ss(.1f, .5f, ns(p * 2.f))); } else woodSurf(s, p.y, p.x + p.z, hex(0x3a3020), hex(0x68583c), 0); break; }
    case OAKM: case TREEM: oakSurf(s, atan2f(s.n.x, s.n.z) * .15f * (s.id == TREEM ? 1.5f : 1), p.y); if (s.id == TREEM) s.al = s.al * V(1.15f, 1.12f, 1.05f); break;
    case IRON: blackIron(s, .8f); break;
    case HORN: s.al = hex(0xffc670); s.em = V(.05f, .05f, .05f); break;
    case REED: reedSurf(s, 0); break; case HEAD: reedSurf(s, 1); break;
    case COTT: s.al = hex(0xc8c4b0) * (1 + .15f * ns(p * 60.f)); break;
    case SKIN: s.al = mix3(hex(0x3c2414), hex(0x74492a), .5f + .5f * ns(p * 22.f)); s.wet = 1; s.gl = 34; break;
    case STALK: s.al = hex(0xa89c78); break; case CAP: if (id0 >= 2000) shelfSurf(s); else capSurf(s); break;
  }
  s.id = id0; }
#include "main.h"
