// World XIV, the Blighted Garden: THE ROSE WALK. Rebuilt in real space, 2026-12-23, from its description.
// The fey lady's walk, once the loveliest place in the world. Pale gravel runs from us between dead lawns to an arch clipped through the great
// yew hedge; in it stands her fountain, its basin full of loam and caps, and behind it the low sun, which comes through the arch and down the walk
// in one long bar. The hedge has gone shaggy and black in stretches; things have been clipped out of it that no shears cut, and eyes have opened in
// it. Hoops of woven willow stand along it under roses gone over. A lady of stone has lost her face. Over the hedge the cherries still flower.
#include "garden_things.h"
enum { GRAV = 1, LAWN, YEW, WILL, ROSE, LEAF, STONE, CAPM, STALK, BRACK, EYEB, EYEL, TREEM, BLOOM, SKYM, KERB, LOAM, IRON, VOIDM, PUFF };
#define SKY_ID 15
#define NEARZ 2.6f
#define MIDRECT 300, 170, 1230, 430
#define FARZ 80.f
#define STEP .60f
#define SUN_DIR V(.015f, .155f, 1)
#define SUN_TOP 5.6f
#define SUN_SOFT 16.f
#define SHAFT 1
#define SHAFT_Z0 9.f
#define SHAFT_Z1 21.f
#define GBOX -16.f, 16.f, -.4f, 6.4f, 2.8f, 25.f
#define GCELL .085f
static const float HZF = 18.4f, HTOP = 4.35f, AX = .35f;                                 // the hedge's face, its top, the arch's middle
static const v3 HUE[4] = {{.80f, .50f, .56f}, {.62f, .54f, .74f}, {.86f, .66f, .62f}, {.84f, .80f, .60f}};
static Tree T0, T1, T2, T3; struct Rs { v3 c; float R; int s; }; static std::vector<Rs> RO, RF; struct Ey { v3 c; float r, o, gx, gy; }; static std::vector<Ey> EY;
static const float HP[][4] = {{-10.6f, 16.6f, 1.55f, 3.35f}, {-3.9f, 16.9f, 1.45f, 3.3f}, {5.2f, 16.9f, 1.45f, 3.35f}, {10.7f, 16.5f, 1.55f, 3.3f}};   // the hoops: x, z, half width, height
// the briars that hang into the picture at the upper right: where each starts and where its rose hangs
static void hang(int i, v3 &a, v3 &c) { static const float H[6][3] = {{2.15f, 2.66f, 1}, {2.55f, 2.36f, 2}, {2.98f, 1.80f, 3}, {3.30f, 2.52f, 4}, {3.66f, 1.42f, 5}, {4.05f, 2.10f, 6}}; a = V(H[i][0], 3.4f, 3.78f); c = V(H[i][0] + .12f * sinf(i * 2.f), H[i][1], 3.70f); }
static v3 hoopP(int i, float t) { const float *h = HP[i]; float sp = h[3] - h[2], L = 2 * sp + 3.1416f * h[2], u = t * L; if (u < sp) return V(h[0] - h[2], u, h[1]); if (u > L - sp) return V(h[0] + h[2], L - u, h[1]); float a = (u - sp) / h[2]; return V(h[0] - cosf(a) * h[2], sp + sinf(a) * h[2], h[1]); }
static void setup() { T0 = tree(V(-9.2f, 2.f, 25.f), 6.8f, .24f, .10f, 3); T1 = tree(V(-3.4f, 2.f, 26.5f), 6.4f, .22f, -.12f, 8); T2 = tree(V(5.4f, 2.f, 26.f), 6.9f, .24f, .12f, 15); T3 = tree(V(12.4f, 2.f, 25.f), 6.4f, .22f, -.10f, 27);
  for (int i = 0; i < 4; i++) for (int k = 0; k < 17; k++) { float t = .16f + .70f * h1(k, i, 1); if (h1(k, i, 9) < .5f) t = .34f + .32f * h1(k, i, 2); v3 p = hoopP(i, t); float a = h1(k, i, 3) * 6.28f; RO.push_back({p + V(cosf(a) * .16f, sinf(a) * .16f, -.16f - .10f * h1(k, i, 4)), .10f + .075f * h1(k, i, 5), k + i * 20}); }
  for (int k = 0; k < 14; k++) RO.push_back({V(-13.f + 26.f * h1(k, 71), 1.2f + 2.9f * h1(k, 72), HZF - .12f), .09f + .06f * h1(k, 73), 90 + k});
  for (int k = 0; k < 6; k++) { v3 a, c; hang(k, a, c); float R = .115f + .03f * h1(k, 8); RF.push_back({c - V(0, .03f, .5f * R), R, k}); }
  static const float E[][6] = {{-7.6f, 2.9f, .20f, .75f, .15f, -.1f}, {-6.95f, 2.35f, .12f, .5f, -.2f, .0f}, {-1.9f, 3.35f, .13f, .6f, .1f, -.2f}, {3.0f, 2.2f, .16f, .7f, -.15f, -.05f}, {8.1f, 3.05f, .24f, .8f, -.2f, -.12f}, {7.45f, 2.3f, .10f, .4f, .0f, .1f}, {12.6f, 2.6f, .17f, .65f, -.25f, .0f}}; for (auto &e : E) EY.push_back({V(e[0], e[1], HZF - .02f), e[2], e[3], e[4], e[5]}); }
static float clipA(v3 p) { return fmaxf(archRound(p.x - AX, p.y, 1.42f, 1.95f), HZF - .8f - p.z); }
static float voids(v3 p) { return fminf(tear(p.x + 9.35f, p.y - 2.05f, .62f, .46f, 3), fminf(tear(p.x - 3.1f, p.y - 3.35f, .55f, .38f, 7), tear(p.x - 9.5f, p.y - 1.7f, .50f, .62f, 12))); }
static float hedge(v3 p) { float top = HTOP + .28f * ns(V(p.x * .45f, 1, p.z * .5f)) + .10f * sinf(p.x * 1.9f); float d = fmaxf(HZF - .16f * ns(V(p.x * .5f, p.y * .5f, 2)) - .35f * ss(1.f, .0f, p.y) * 0 - p.z, p.z - HZF - 2.4f); d = smax(d, p.y - top, .22f); float g = clipA(p); d = smax(d, -g, .12f); d -= yew(p) * 1.5f; float v = voids(p); if (v < .4f) d = smax(d, -fmaxf(v, HZF - 1.f - p.z), .02f); return d; }
static float walkX(float z) { return 1.95f + .12f * (z - 6) * .3f; }
static float fountain(v3 p, int &pt) { pt = 0; float r = len2(p.x, p.z), a = atan2f(p.z, p.x), y = p.y; float d = fmaxf(fabsf(r - 1.05f) - .12f - .03f * sinf(a * 8), fabsf(y - .32f) - .33f); d = fminf(d, fmaxf(fabsf(r - 1.08f) - .19f, fabsf(y - .66f) - .055f)); d = smin(d, fmaxf(r - .17f - .07f * sinf(sat((y - .3f) / 1.1f) * 9.4f) * .6f - .10f * ss(.7f, .4f, y), fabsf(y - .8f) - .62f), .04f); float b2 = fmaxf(fabsf(len(V(r * .86f, y - 1.86f, 0)) - .56f) - .035f, y - 1.60f); d = fminf(d, b2); d = fminf(d, fmaxf(fabsf(r - .60f) - .05f, fabsf(y - 1.60f) - .035f)); float lo = fminf(fmaxf(r - .98f, y - .50f - .10f * sq(1 - r) - .05f * ns(p * 5.f)), fmaxf(r - .56f, y - 1.56f - .08f * (1 - r) - .03f * ns(p * 7.f))); if (lo < d) { d = lo; pt = 1; } return d; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, an urn on its plinth, brackets and roses bursting out of it. Right, canes hanging with roses and thorns; caps at their foot
    { v3 q = p - V(-3.75f, 0, 3.8f); float d = box(q - V(0, .32f, 0), V(.44f, .62f, .40f), .02f); d = fminf(d, box(q - V(0, .96f, 0), V(.52f, .05f, .48f), .015f)); float r = len2(q.x, q.z), a = atan2f(q.z, q.x), y = q.y - 1.02f; float R = .13f + .30f * ss(.10f, .55f, y) - .04f * ss(.55f, .62f, y) + .08f * ss(.62f, .70f, y); float u = fmaxf(fmaxf(r - R - .012f * sinf(a * 14) * ss(.1f, .3f, y), -y), y - .72f); d = fminf(d, u * .8f); put(h, d * .9f, M + STONE); put(h, bracket(rotY(q - V(-.02f, 1.28f, -.34f), .1f), .19f, 4, 3), M + BRACK); v3 k = q - V(.02f, 1.86f, 0); float m = ell(k, V(.50f, .26f, .42f)); if (m < .3f) m -= leaves(p, .13f).out; m = eyeHollow(m, q, V(.03f, 1.90f, -.42f), .062f, .75f, 0); put(h, m * .6f, M + LEAF); static const v3 C[] = {{-.20f, 1.98f, -.38f}, {.24f, 1.90f, -.36f}, {.05f, 2.14f, -.24f}, {.46f, 1.78f, -.12f}}; int i = 0; for (auto &c : C) put(h, rose(q - c, .125f - .012f * (i % 2), i++), M + ROSE); put(h, eyeSet(q, V(.03f, 1.90f, -.37f), .062f), M + EYEB); }
    { for (int i = 0; i < 6; i++) { v3 a, c; hang(i, a, c); int bp; float bd = briar(p, a, c, .12f * (i & 1 ? 1 : -1), i * 3 + 1, bp); put(h, bd * .9f, M + (bp ? LEAF : WILL)); } for (auto &r : RF) put(h, rose(p - r.c, r.R, r.s), M + ROSE);
      static const float C[][4] = {{3.15f, 3.5f, .30f, .13f}, {3.45f, 3.6f, .42f, .16f}, {2.92f, 3.45f, .18f, .09f}}; for (auto &c : C) { float d = giantCap(p - V(c[0], -.02f, c[1]), c[2], c[3], (int)(c[0] * 9), pt); put(h, d, M + (pt == 0 ? STALK : CAPM)); } }
    if (VIS == 4) return h; }
  if (VIS & 1) { int pt;
    if (p.y > .8f) put(h, p.y - .5f, LAWN); else { float w = walkX(p.z), ax = fabsf(p.x - .3f - .08f * sinf(p.z * .5f)), g = ax - w; float y = .02f * ns(V(p.x * .8f, 1, p.z * .8f)) + (PX < .03f ? .008f * ns(V(p.x * 13, 1, p.z * 13)) : 0); if (g > 0) { y += .07f + .05f * ns(V(p.x * 2.1f, 3, p.z * 2.1f)) + (PX < .04f ? .035f * fabsf(ns(V(p.x * 14, 3, p.z * 7))) : 0); } else y += PX < .02f ? .012f * (1 - voro(V(p.x * 15, 1, p.z * 15)).a) : 0; y += .30f * ss(.9f, .1f, HZF - p.z) * ss(1.4f, 1.9f, fabsf(p.x - AX)); put(h, (p.y - y) * .72f, g > 0 ? LAWN : GRAV); float u = fr(p.z / .62f) - .5f; float kb = box(V(g - .07f, p.y - .05f, u * .62f), V(.075f, .095f, .29f), .025f) + .02f * ns(V(p.x * 5, 1, p.z * 5)); if (h1((int)floorf(p.z / .62f), p.x > 0) < .1f) kb += .12f; put(h, kb * .9f, KERB); }
    { float b = fmaxf(HZF - .8f - p.z, p.y - HTOP - .8f); if (b > .5f) put(h, b, YEW); else { float d = hedge(p); for (auto &e : EY) d = eyeHollow(d, p, e.c, e.r, e.o, 0); put(h, d * .68f, YEW); float v = voids(p); if (v < .3f && p.z > HZF - .4f) put(h, fmaxf(fmaxf(HZF + .7f - p.z, v - .1f), p.z - HZF - 1.5f), VOIDM);   /* it ends inside the hedge: without an end it showed through the arch as a black plank */ } }
    for (auto &e : EY) put(h, eyeSet(p, e.c + V(0, 0, .95f * e.r), e.r), EYEB);   // deep between the leaves: what stands over it is its lid
    // trees in flower beyond
    { const Tree *T[] = {&T0, &T1, &T2, &T3}; for (auto t : T) { float d = treeD(p, *t); put(h, d, TREEM); if (d >= .8f) put(h, d - .3f, BLOOM); else if (p.y > 4.6f) { float m = ss(-.20f, .35f, ns(p * 1.25f)), b = d - .13f * m + .015f; if (b < .3f) b -= .20f * m * sat(.62f - voro(p * 5.f).a); /* blossom sits on the boughs in crusts, thick here and gone there: nothing of it may hang in the air */ put(h, b * .6f, BLOOM); } } }
    // the hoops, bound willow, leaves and roses over them
    for (int i = 0; i < 4; i++) { const float *k = HP[i]; v3 q = p - V(k[0], 0, k[1]); if (fabsf(q.x) > k[2] + 1.f || fabsf(q.z) > 1.f || q.y > k[3] + 1.f) { put(h, fmaxf(fmaxf(fabsf(q.x) - k[2] - .7f, fabsf(q.z) - .7f), q.y - k[3] - .7f), WILL); continue; } float sp = k[3] - k[2], x = q.y < sp ? fabsf(q.x) - k[2] : len2(q.x, q.y - sp) - k[2], al = q.y < sp ? q.y * (q.x > 0 ? 1 : -1) : 9 + atan2f(q.y - sp, q.x) * k[2]; float d = 9; for (int s = 0; s < 3; s++) { float g = al * 5.f + s * 2.094f; d = fminf(d, len2(x - .055f * cosf(g), q.z - .055f * sinf(g)) - .030f); } put(h, d * .75f, WILL); float m = len2(x - .03f, q.z + .02f) - .13f - .17f * ns(V(al * 1.2f, i * 3, 1)) - .14f * ss(sp * .5f, k[3], q.y) ; if (m < .3f) { m -= leaves(p, .16f).out; } put(h, m * .6f, LEAF); }
    for (auto &r : RO) { v3 q = p - r.c; float d = len(q) - r.R * 1.5f; put(h, d > .2f ? d : rose(q, r.R, r.s), ROSE); }
    // brackets on the hoops' feet
    put(h, bracket(p - V(-5.35f, .5f, 16.78f), .20f, 3, 4), BRACK); put(h, bracket(p - V(6.65f, .35f, 16.78f), .22f, 4, 7), BRACK); put(h, bracket(p - V(-9.05f, .4f, 16.45f), .20f, 3, 9), BRACK);
    // the fountain in the arch, its nymph
    { v3 q = p - V(AX, 0, HZF + 1.1f); if (len2(q.x, q.z) > 1.8f) put(h, len2(q.x, q.z) - 1.4f, STONE); else { float d = fountain(q, pt); put(h, d * .8f, pt ? LOAM : STONE); put(h, saint((q - V(0, 1.55f, 0)) * 1.55f, 2) / 1.55f, STONE); for (int i = 0; i < 5; i++) { float a = i * 1.25f + .6f, r = .55f + .25f * h1(i, 3); int c; float g = giantCap(q - V(cosf(a) * r, .48f, sinf(a) * r), .22f + .16f * h1(i, 4), .10f + .05f * h1(i, 5), i + 3, c); put(h, g, c ? CAPM : STALK); } } }
    // the lady on her plinth, her face clipped away
    { v3 q = p - V(-6.55f, 0, 15.4f); if (len2(q.x, q.z) > 1.1f) put(h, fmaxf(len2(q.x, q.z) - .8f, p.y - 3.2f), STONE); else { float d = box(q - V(0, .52f, 0), V(.40f, .52f, .40f), .02f); d = fminf(d, fminf(box(q - V(0, 1.06f, 0), V(.48f, .06f, .48f), .02f), box(q - V(0, .08f, 0), V(.50f, .10f, .50f), .02f))); float s = saint((q - V(0, 1.10f, 0)) * 1.02f, 5) / 1.02f; float f = tear(q.x + .005f, q.y - 2.70f, .070f, .095f, 4); s = fmaxf(s, -fmaxf(f, q.z - .02f)); d = fminf(d, s); put(h, d * .85f, STONE); put(h, fmaxf(f, fabsf(q.z - .03f) - .02f), VOIDM); } } }
  if (VIS & 2) { const int M = 1000; int pt;   // a ring of caps in the lawn, shears dropped on the walk, puffballs, one hoop post's fallen rose head
    for (int i = 0; i < 9; i++) { float a = i * .698f + .2f; v3 c = V(5.05f + cosf(a) * 1.15f, .05f, 10.8f + sinf(a) * .85f); v3 q = p - c; if (len(q) > .9f) { put(h, len(q) - .65f, M + STALK); continue; } put(h, giantCap(q, .16f + .18f * h1(i, 3), .09f + .07f * h1(i, 4), i + 11, pt), M + (pt ? CAPM : STALK)); }
    { v3 q = rotY(p - V(-.9f, .045f, 9.0f), .5f); if (len(q) > .8f) put(h, len(q) - .6f, M + IRON); else { float d = 9; for (float s : {-1.f, 1.f}) { v3 k = rotY(q, .20f * s); d = fminf(d, fmaxf(box(k - V(.22f, 0, 0), V(.22f, .008f, .030f), .002f), k.z * s - .03f + .10f * fmaxf(0, k.x - .1f))); d = fminf(d, cone(k, V(0, 0, 0), V(-.16f, .015f, .02f * s), .012f, .012f)); d = fminf(d, cone(k, V(-.16f, .015f, .02f * s), V(-.36f, .02f, .05f * s), .022f, .024f)); } put(h, d, M + IRON); } }
    put(h, puffs(p - V(-4.55f, .03f, 9.6f), .22f, 5, 2), M + PUFF); put(h, puffs(p - V(3.05f, .03f, 9.1f), .13f, 4, 5), M + PUFF); }
  return h; }
static float shaftat(v3 p) { return (.75f + .5f * ns(V(p.x * 1.3f, p.y * 1.3f, p.z * .2f))) * ss(3.9f, 3.0f, p.y); }
static const Lamp LAMPS[] = { {{AX, 2.2f, HZF - 1.4f}, {1.f, .88f, .66f}, 2.8f, 8, 0}, {{-6.f, 7.f, 6.f}, {.74f, .70f, .86f}, 2.6f, 26, 0}, {{8.f, 5.f, 10.f}, {.72f, .66f, .82f}, 1.8f, 18, 0}, {{0, 2.6f, 3.f}, {.70f, .66f, .74f}, .8f, 10, 0} };
#define NLAMP 4
static const v3 *hueOf(int s) { return &HUE[(s * 7 + s / 3) & 3]; }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Pale SK = {{.46f, .385f, .44f}, {.27f, .25f, .37f}, {.42f, .37f, .46f}, {.30f, .22f, .06f}, .01f, .10f, .42f, .22f};
  switch (s.id) {
    case SKY_ID: paleSky(s, SK, 3); break;
    case GRAV: { Vo v = voro(V(p.x * 15, 1, p.z * 15)); s.al = mix3(hex(0x6e6660), hex(0xb4aaa0), .3f + .5f * v.r + .3f * fbm(p * 1.1f, 4)); s.al = mix3(s.al, hex(0x2c2422), .7f * ss(-.05f, .4f, ns(V(p.x * .7f, 5, p.z * .5f)) + .2f * ns(p * 3.f))); s.ln = .3f * ss(.10f, .03f, v.b - v.a) * (s.px < .016f); float e, t = petals(p.x, p.z, .22f, e); if (t > 0) { s.al = mix3(HUE[(int)(t * 13) & 3], hex(0x6a4a3c), .45f * t); s.ln = .7f * ss(.05f, .01f, e) * (s.px < .02f); } s.wet = .15f; break; }
    case LAWN: { float n = fbm(p * 1.2f, 4); s.al = mix3(hex(0x1c1a18), hex(0x3e4630), .4f + .7f * n); s.al = mix3(s.al, hex(0x6a5c48), .4f * ss(.1f, .5f, ns(V(p.x * 2, 1, p.z * 2)))); float f = fr(p.x * 16 + 1.8f * ns(p * 4.f)); s.ln = .35f * ss(.15f, .05f, fminf(f, 1 - f)) * (s.px < .02f) * ss(-.1f, .3f, ns(p * 1.7f)); float e, t = petals(p.x, p.z, -.02f, e); if (t > 0) { s.al = mix3(HUE[(int)(t * 13) & 3], hex(0x6a4a3c), .5f * t); s.ln = .6f * ss(.05f, .01f, e) * (s.px < .02f); } break; }
    case YEW: { yewSurf(s, .02f); fur(s, .26f * ss(.34f, .60f, ns(p * .75f + V(1, 4, 6)) + .30f * ns(p * 3.f) + .16f * ns(p * 9.f)) * (s.n.z < -.2f)); float v = voids(p); s.al = mix3(s.al, s.al * .2f, ss(.22f, .02f, v)); break; }
    case VOIDM: voidSurf(s); break;
    case WILL: { float f = fr((p.x + p.y * 1.4f) * 16); s.al = mix3(hex(0x3c302a), hex(0x80685a), .5f + .5f * ns(p * 9.f)); s.ln = .3f * ss(.16f, .05f, fminf(f, 1 - f)) * (s.px < .012f); fur(s, .8f * ss(.2f, .5f, ns(p * 2.f))); break; }
    case LEAF: { float L = id0 >= 2000 ? .13f : .16f; leafSurf(s, leaves(p, L), hex(0x1e2c1e), hex(0x6c7c4c), L, .10f); break; }
    case ROSE: { const Rs *b = nullptr; float bd = 9; if (id0 >= 2000) { static const v3 C[] = {{-.20f, 1.98f, -.38f}, {.24f, 1.90f, -.36f}, {.05f, 2.14f, -.24f}, {.46f, 1.78f, -.12f}}; static Rs U[4]; for (int i = 0; i < 4; i++) { U[i] = {V(-3.75f, 0, 3.8f) + C[i], .125f, i * 3 + 1}; float d = len(p - U[i].c); if (d < bd) { bd = d; b = &U[i]; } } for (auto &r : RF) { float d = len(p - r.c); if (d < bd) { bd = d; b = &r; } } } else for (auto &r : RO) { float d = len(p - r.c); if (d < bd) { bd = d; b = &r; } } if (b) roseSurf(s, b->c, b->R, *hueOf(b->s)); break; }
    case STONE: { stoneSurf(s, Block{0, 9, .6f, .3f, 0, 0}, p, hex(0x6a6668), hex(0xaaa4a2), hex(0x827460), .5f, 0, -9); fur(s, ss(.15f, .45f, ns(p * 1.9f + V(0, 3, 0)) + .2f * s.n.y)); break; }
    case KERB: stoneSurf(s, Block{0, 9, h1((int)floorf(p.z / .62f), p.x > 0), .3f, 0, 0}, p, hex(0x5c5858), hex(0x98928e), hex(0x7a6c58), .2f, 0, -9); break;
    case LOAM: s.al = mix3(hex(0x1e1716), hex(0x3e302a), .5f + .5f * ns(p * 6.f)); s.wet = .5f; break;
    case CAPM: { float n = ns(p * 3.f); s.al = mix3(hex(0xb8a45a), hex(0xe2d896), .5f + .5f * n); if (id0 >= 1000) s.al = mix3(s.al, HUE[(int)(p.x * 3 + 9) & 1] * .95f, .5f); Vo v = voro(p * 26.f); if (v.r > .6f && v.a < .3f && s.n.y > .1f) s.al = hex(0xe4dcc8); if (s.n.y < -.25f) { s.al = s.al * .5f; float f = fr(atan2f(s.n.x, s.n.z) * 6); s.ln = .3f * ss(.2f, .06f, fminf(f, 1 - f)); } s.wet = .7f; s.gl = 34; break; }
    case STALK: s.al = mix3(hex(0x9a9080), hex(0xd2c8b4), .5f + .5f * ns(p * V(20, 4, 20))); s.wet = .2f; break;
    case BRACK: bracketSurf(s, V(.72f, .68f, .44f)); break;
    case PUFF: s.al = mix3(hex(0xb8b06a), hex(0xe6e0aa), .5f + .5f * ns(p * 7.f)); { Vo v = voro(p * 30.f); s.ln = .3f * ss(.10f, .02f, v.a) * (s.px < .01f); } s.wet = .3f; break;
    case EYEB: { if (id0 >= 2000) { eyeSurf(s, (p - V(-3.72f, 1.90f, 3.38f)) * (1 / .062f), .15f, -.05f, V(.50f, .36f, .62f)); break; } const Ey *b = &EY[0]; float bd = 9; for (auto &e : EY) { float d = len(p - e.c); if (d < bd) { bd = d; b = &e; } } eyeSurf(s, (p - b->c) * (1 / b->r), b->gx, b->gy, V(.52f, .40f, .64f)); break; }
    case EYEL: s.al = mix3(hex(0x3c2c36), hex(0x7a5c68), .5f + .5f * ns(p * 14.f)); s.wet = .6f; break;
    case TREEM: barkSurf(s, atan2f(s.n.x, s.n.z), .2f, hex(0x5c5260), hex(0x948896)); break;
    case BLOOM: { Vo v = voro(p * 5.f); s.al = mix3(hex(0x7c5a66), hex(0xdcb6be), .15f + .75f * v.r + .25f * s.n.y) * mixf(1.f, .5f, ss(.30f, .60f, v.a)); s.ln = .35f * ss(.12f, .03f, v.b - v.a); } s.gv = V(.05f, .035f, .04f); break;
    case IRON: blackIron(s, .8f); s.al = s.al * 1.3f; break;
  }
  s.id = id0; }
#include "main.h"
