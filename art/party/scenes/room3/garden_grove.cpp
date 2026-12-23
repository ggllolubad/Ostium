// World XIV, the Blighted Garden: THE DEER GLADE. Rebuilt in real space, 2026-12-23, from its description.
// Past the walls, the wild garden: a glade among dead oaks and caps as big as them, where the spore deer come to graze. In the middle stands the
// dryad's oak, dead, bracket on bracket up its side, and where its heartwood was there is a clean hole into nothing. A low sun comes through the
// spore haze from the upper left in long slants, over a floor of bracken and rotten leaves with the deer's path worn through it. Over us is the
// underside of a cap so near that we see every gill; at our feet, puffballs.
#include "garden_things.h"
enum { FLOORL = 1, OAKT, TREEM, STEM, CTOP, CGILL, SKIRT, BRACK, FERN, PUFF, VOIDM, EYEB, EYEL, SKYM, WOODM, BONEM, LEAFP };
#define SKY_ID 14
#define NEARZ 2.6f
#define MIDRECT 300, 220, 1240, 430
#define FARZ 90.f
#define STEP .60f
#define SUN_DIR V(-.62f, .56f, .46f)
#define SUN_TOP 11.f
#define SUN_SOFT 14.f
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 7.f
#define SHAFT_Z1 30.f
#define GBOX -16.f, 16.f, -.4f, 11.6f, 2.8f, 34.f
#define GCELL .11f
static float gobo(v3 p) { v3 L = V(-.62f, .56f, .46f); float t = (13.f - p.y) / L.y; v3 q = p + L * t; return ss(-.02f, .22f, ns(V(q.x * .28f, 1, q.z * .28f)) + .35f * ns(V(q.x * .8f, 2, q.z * .8f)) + .06f); }
struct Cp { float x, z, h, R; int s, hue; }; static const Cp CP[] = {{-9.4f, 12.6f, 4.3f, 1.9f, 3, 1}, {-7.4f, 17.5f, 3.6f, 1.15f, 5, 0}, {-6.2f, 19.5f, 2.3f, .95f, 6, 0}, {2.9f, 14.4f, 3.7f, 1.35f, 8, 2}, {6.6f, 12.6f, 5.1f, 2.0f, 11, 0}, {12.2f, 17.f, 4.4f, 1.5f, 14, 2}, {-13.2f, 21.f, 5.6f, 2.3f, 17, 2}, {8.8f, 24.f, 3.4f, 1.3f, 21, 2}, {-2.6f, 26.f, 4.2f, 1.6f, 23, 0}, {15.6f, 26.f, 6.f, 2.4f, 25, 0}};
static const v3 HUE[3] = {{.82f, .54f, .56f}, {.70f, .52f, .68f}, {.66f, .60f, .80f}}; static std::vector<Tree> TR; static const float OX = .35f, OZ = 11.6f;
static void setup() { static const float A[][5] = {{-4.9f, 21.f, 7.6f, .28f, .10f}, {-11.6f, 17.5f, 7.8f, .30f, .12f}, {4.9f, 20.5f, 7.2f, .26f, -.12f}, {9.6f, 16.2f, 8.6f, .40f, -.12f}, {-8.6f, 27.f, 8.f, .3f, .05f}, {1.6f, 30.f, 8.f, .28f, -.05f}, {12.f, 30.f, 8.6f, .3f, .1f}, {-16.f, 28.f, 9.f, .3f, .1f}, {6.4f, 34.f, 8.f, .26f, .12f}, {-3.6f, 38.f, 9.f, .3f, -.1f}, {18.f, 36.f, 9.f, .3f, -.1f}, {-13.f, 42.f, 10.f, .32f, .05f}}; int i = 0; for (auto &a : A) TR.push_back(tree(V(a[0], 0, a[1]), a[2], a[3], a[4], 13 + 11 * i++)); TR.push_back(tree(V(OX - .25f, 4.6f, OZ + .1f), 6.2f, .52f, .24f, 91)); TR.push_back(tree(V(OX + .15f, 4.4f, OZ + .1f), 5.4f, .44f, -.50f, 57)); }
static float gy(float x, float z) { float path = ss(1.1f, .3f, fabsf(x - 2.4f - .55f * (z - 9) + .3f * sinf(z * .8f))); return .16f * ns(V(x * .3f, 1, z * .3f)) + .05f * ns(V(x * 1.1f, 2, z * 1.1f)) - .10f * path + .32f * expf(-sq(len2(x - OX, z - OZ) / 2.0f)) + (PX < .04f ? .035f * fabsf(ns(V(x * 9, 3, z * 9))) : 0) + (PX < .02f ? .012f * ns(V(x * 24, 3, z * 24)) : 0); }
static float oakRoots(v3 p) { float d = 9; for (int i = 0; i < 7; i++) { float a = -2.9f + .97f * i; v3 P[6]; for (int k = 0; k < 6; k++) { float r = .55f + .88f * k * (.7f + .4f * h1(i, 5)), g = a + .22f * sinf(k * 1.7f + i) * (k > 1); v3 c = V(OX + sinf(g) * r, 0, OZ - cosf(g) * r * .8f); P[k] = V(c.x, gy(c.x, c.z) + (k == 0 ? .55f : k == 1 ? .30f : .20f - .055f * k), c.z); } d = fminf(d, root(p, P, 6, .27f, .035f)); } return d - .015f * ns(p * 5.f); }
static float oak(v3 p, float &an, float &R) { v3 q = V(p.x - OX - .10f * sinf(p.y * .7f), p.y, p.z - OZ); an = atan2f(q.x, -q.z); float r = len2(q.x, q.z); float y = p.y; R = .92f - .06f * y + .95f * expf(-y * 1.7f) * (1 + .45f * sinf(an * 5 + .6f) + .2f * sinf(an * 9)) + .10f * ns(V(cosf(an) * 1.5f, y * .6f, sinf(an) * 1.5f)); float d = r - R; if (d < .4f) d -= barkOut(q, an, .9f); if (y > 3.f) { float b = fminf(treeD(p, TR[TR.size() - 2]), treeD(p, TR[TR.size() - 1])); d = smin(smax(d + .35f * sq(ss(3.6f, 5.2f, y)), y - 5.1f, .7f), b, .55f); }   /* it breaks into two boughs that grow out of it */ if (y < 1.4f && r < 3.2f) d = smin(d, oakRoots(p), .30f); return d; }
static float hollow(v3 p) { return tear(p.x - OX + .05f, p.y - 2.75f, .46f, .78f, 6); }
static float fern(v3 p, float h, int seed) { float b = len(p - V(0, h * .35f, 0)) - h * 1.15f; if (b > .25f) return b; float d = 9; for (int i = 0; i < 6; i++) { float a = i * 1.047f + h1(i, seed) * .8f, L = h * (.8f + .35f * h1(i, seed, 2)); v3 q = rotY(p, a); float u = sat(q.x / L); float y = h * (.95f * sinf(u * 2.3f) * (1 - .25f * u)) * .75f; float w = .19f * h * sinf(3.1416f * powf(sat(1 - u), .8f)) * (.55f + .45f * fabsf(sinf(u * 34))); d = fminf(d, fmaxf(fmaxf(fabsf(q.y - y + .35f * fabsf(q.z)) - .006f, fabsf(q.z) - w), fmaxf(-q.x, q.x - L)) * .55f); } return d; }
static H map(v3 p) { H h = {99, 0}; int pt;
  if (VIS & 4) { const int M = 2000;   // left, the stem of a cap and over us its underside. Right, puffballs and a frond
    { v3 q = p - V(-3.75f, -.1f, 4.0f); float d = giantCap(q, 2.72f, 2.7f, 4, pt); float r = len2(q.x, q.z); (void)r; put(h, d, M + (pt == 0 ? STEM : pt == 1 ? CTOP : pt == 2 ? CGILL : SKIRT)); put(h, bracket(p - V(-3.42f, .62f, 3.42f), .17f, 4, 3), M + BRACK); }
    put(h, puffs(p - V(3.55f, -.08f, 3.7f), .33f, 6, 2), M + PUFF); put(h, fern(p - V(2.7f, -.1f, 3.6f), .55f, 3), M + FERN); put(h, fern(p - V(4.3f, -.1f, 4.2f), .85f, 8), M + FERN); put(h, fern(p - V(-2.95f, -.1f, 3.5f), .42f, 5), M + FERN);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.y > 1.4f) put(h, p.y - 1.f, FLOORL); else put(h, (p.y - gy(p.x, p.z)) * .7f, FLOORL);
    { float b = len2(p.x - OX, p.z - OZ) - 2.6f; if (b > .5f || p.y > 6.f) put(h, fmaxf(b, p.y - 5.5f), OAKT); else { float an, R, d = oak(p, an, R); float ho = hollow(p); if (p.z < OZ) { d = smax(d, -fmaxf(ho, -.2f - (p.z - OZ) - 1.f + .35f), .03f); float lip = fmaxf(fabsf(ho - .03f) - .05f, fabsf(oak(p, an, R)) - .06f); d = smin(d, lip, .05f); if (ho < .1f) put(h, fmaxf(ho, OZ - .35f - p.z), VOIDM); } put(h, d * .72f, OAKT); put(h, bracket(p - V(OX - .72f, 1.75f, OZ - .72f), .30f, 6, 3), BRACK); put(h, bracket(p - V(OX + .66f, 1.0f, OZ - .82f), .24f, 4, 9), BRACK); int e; put(h, eyeball(p - V(OX + .52f, 3.7f, OZ - .70f), .12f, .65f, e), e ? EYEB : EYEL); put(h, eyeball(p - V(OX - .48f, 1.35f, OZ - 1.0f), .085f, .5f, e), e ? EYEB : EYEL); } }
    if (p.y < 1.2f) put(h, len2(p.x - OX, p.z - OZ) > 6.f ? len2(p.x - OX, p.z - OZ) - 5.6f : oakRoots(p) * .85f, OAKT);
    for (auto &t : TR) put(h, treeD(p, t), TREEM);
    for (auto &c : CP) { v3 q = p - V(c.x, -.05f, c.z); float d = giantCap(q, c.h, c.R, c.s, pt); put(h, d, pt == 0 ? STEM : pt == 1 ? CTOP : pt == 2 ? CGILL : SKIRT); }
    // bracken, standing where the deer do not walk
    { float cl = 1.7f; int ix = (int)floorf(p.x / cl), iz = (int)floorf(p.z / cl); if (p.y < 1.3f && p.z > 8.8f && p.z < 26.f) { float d = .6f; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { int i = ix + a, k = iz + b; float x = (i + .2f + .6f * h1(i, k, 3)) * cl, z = (k + .2f + .6f * h1(i, k, 4)) * cl; if (z < 10.2f || h1(i, k, 5) < .42f || len2(x - OX, z - OZ) < 2.4f || fabsf(x - 2.4f - .55f * (z - 9)) < 1.3f) continue; d = fminf(d, fern(p - V(x, gy(x, z) - .02f, z), .40f + .28f * h1(i, k, 6), i * 7 + k)); } put(h, d, FERN); } else if (p.y >= 1.3f) put(h, p.y - .8f, FERN); else put(h, .5f, FERN); } }
  if (VIS & 2) { const int M = 1000; float al;
    // a bench somebody sat on once, a shed antler, a fairy ring
    { v3 q = rotY(p - V(-2.9f, 0, 9.3f), .22f); float b = box(q - V(0, .25f, 0), V(.8f, .3f, .3f)); if (b > .3f) put(h, b, M + WOODM); else { float d = fmaxf(box(rotZ(q, .05f) - V(0, .43f, 0), V(.72f, .045f, .17f), .02f), 0.f - 9.f); d = fminf(d, timber(q, V(-.52f, -.05f, 0), V(-.50f, .42f, 0), .10f, .26f, 0, 0, 3, al)); d = fminf(d, timber(q, V(.54f, -.05f, 0), V(.50f, .40f, 0), .10f, .26f, 0, 0, 4, al)); put(h, d * .85f, M + WOODM); put(h, bracket(q - V(.34f, .30f, -.16f), .12f, 2, 5), M + BRACK); } }
    { v3 q = p - V(1.2f, .06f, 8.9f); if (len(q) > .9f) put(h, len(q) - .7f, M + BONEM); else { q = rotY(q, .5f); static const v3 A[] = {{-.45f, .0f, 0}, {-.15f, .05f, .10f}, {.18f, .06f, .10f}, {.50f, .02f, -.02f}}; float d = root(q, A, 4, .030f, .010f); for (int i = 0; i < 3; i++) d = smin(d, cone(q, A[i] + V(.12f, .02f, .03f), A[i] + V(.22f, .09f + .05f * i, -.16f), .018f, .003f), .012f); put(h, d * .9f, M + BONEM); } }
    for (int i = 0; i < 8; i++) { float a = i * .785f + .3f; v3 q = p - V(4.6f + cosf(a) * .95f, .0f, 9.9f + sinf(a) * .6f); if (len(q) > .9f) { put(h, len(q) - .65f, M + STEM); continue; } put(h, giantCap(q, .15f + .15f * h1(i, 3), .08f + .06f * h1(i, 4), i + 11, pt), M + (pt == 1 ? CTOP : pt == 2 ? CGILL : STEM)); } }
  return h; }
static float shaftat(v3 p) { return .8f; }
static const Lamp LAMPS[] = { {{-14.f, 11.f, 10.f}, {1.f, .90f, .60f}, 3.6f, 34, 0}, {{0, 7.f, 34.f}, {.98f, .90f, .62f}, 6.f, 34, 0}, {{8.f, 4.f, 7.f}, {.66f, .62f, .70f}, 1.4f, 16, 0}, {{-1.f, 2.4f, 2.6f}, {.74f, .66f, .66f}, .8f, 9, 0} };
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Pale SK = {{.58f, .52f, .33f}, {.42f, .385f, .29f}, {.58f, .53f, .37f}, {.24f, .19f, .06f}, -.55f, .35f, .5f, .4f};
  switch (s.id) {
    case SKY_ID: paleSky(s, SK, 5); s.ln *= .5f; break;
    case FLOORL: { float n = fbm(p * 1.1f, 4); Vo v = voro(V(p.x * 7.f, 1, p.z * 7.f)); s.al = mix3(hex(0x352c22), hex(0x6a5e3e), .35f + .5f * n + .3f * v.r); s.al = mix3(s.al, hex(0x4c5434), .5f * ss(.0f, .4f, ns(V(p.x * .7f, 1, p.z * .7f)))); s.ln = .40f * ss(.12f, .03f, v.b - v.a) * (s.px < .03f) * (v.r > .4f); s.al = mix3(s.al, hex(0x3a2f28), .6f * ss(1.1f, .4f, fabsf(p.x - 2.4f - .55f * (p.z - 9) + .3f * sinf(p.z * .8f)))); s.wet = .15f; break; }
    case OAKT: { float an, R; oak(p, an, R); barkSurf(s, an * 1.6f, .8f, hex(0x4c464a), hex(0x8c8480)); fur(s, ss(.22f, .48f, ns(p * .9f + V(2, 2, 2)) + .12f * ns(p * 5.f))); s.al = mix3(s.al, hex(0x5c6438), .4f * ss(.8f, .1f, p.y)); if (p.z < OZ) { float ho = hollow(p); s.al = mix3(s.al, s.al * .35f, ss(.25f, .02f, ho)); } break; }
    case TREEM: barkSurf(s, atan2f(s.n.x, s.n.z) * 1.3f, .4f, hex(0x4e484c), hex(0x8e867e)); break;
    case STEM: stemSurf(s, hex(0x8c8078), hex(0xccc0ae)); if (id0 < 1000 || id0 >= 2000) fur(s, .7f * ss(.25f, .5f, ns(p * 1.4f))); break;
    case SKIRT: s.al = hex(0xc8b8ac) * (1 + .15f * ns(p * 6.f)); break;
    case CTOP: case CGILL: { v3 c = V(-3.75f, 0, 4.0f), hue = HUE[1]; float R = 2.7f; if (id0 < 1000) { float bd = 1e9f; for (auto &k : CP) { float d = len2(p.x - k.x, p.z - k.z) / k.R; if (d < bd) { bd = d; c = V(k.x, 0, k.z); R = k.R; hue = HUE[k.hue]; } } } else if (id0 < 2000) { hue = V(.86f, .80f, .56f); R = .1f; c = p; } if (s.id == CTOP) capTop(s, p - c, R, hue); else gillSurf(s, p - c, hue); break; }
    case BRACK: bracketSurf(s, V(.80f, .76f, .46f)); break;
    case FERN: { s.al = mix3(hex(0x4a4a2a), hex(0x9a8c52), .5f + .6f * ns(p * 2.f)); float f = fr((p.x + p.z) * 34); s.ln = .3f * ss(.2f, .06f, fminf(f, 1 - f)) * (s.px < .010f); s.wet = .1f; break; }
    case PUFF: { s.al = mix3(hex(0xb8b06a), hex(0xeae4ae), .5f + .4f * ns(p * 5.f) + .2f * s.n.y); Vo v = voro(p * 26.f); s.ln = .35f * ss(.12f, .02f, v.a) * (s.px < .01f); s.wet = .4f; break; }
    case VOIDM: voidSurf(s); break;
    case EYEB: { v3 c = p.y > 2.5f ? V(OX + .52f, 3.7f, OZ - .70f) : V(OX - .48f, 1.35f, OZ - 1.0f); eyeSurf(s, (p - c) * (1 / (p.y > 2.5f ? .12f : .085f)), -.1f, -.12f, V(.56f, .46f, .66f)); break; }
    case EYEL: s.al = mix3(hex(0x4a3c40), hex(0x86727a), .5f + .5f * ns(p * 14.f)); break;
    case WOODM: woodSurf(s, p.x, p.y + p.z, hex(0x453a32), hex(0x82725e), 0); fur(s, .7f * ss(.1f, .4f, ns(p * 3.f))); break;
    case BONEM: boneSurf(s, .8f); break;
  }
  s.id = id0; }
#include "main.h"
