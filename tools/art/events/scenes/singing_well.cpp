// The Singing Well (Drowned Kingdom). "A well in the floor of the nave. Voices rise out of it, singing your names."
// We stand at the kerb and look down. The black water has come up to within an arm of the lip, and the choir is in it: drowned faces
// turned up to us, mouths open on one note, the water shivering in rings round every one of them. A shaft of light from the broken
// nave falls straight in. On the kerb: a coin somebody meant to throw, and the stones somebody else brought to stop it up.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
struct Sg { float x, z, up, turn_, s; int hair_; float mouth, open; uint32_t a; };
static const Sg SG[] = {{-.13f, -.06f, .016f, 14, 1.12f, 2, 1.0f, .45f, 0x8a9a94}, {.24f, .15f, .004f, -24, 1.05f, 3, .75f, .06f, 0x7c8b84}, {-.02f, .36f, -.004f, 6, 1.0f, 2, .9f, .6f, 0x86948a}, {-.38f, .28f, -.012f, 38, .98f, 5, .65f, .2f, 0x74847e}, {.36f, -.18f, -.016f, -52, .98f, 5, .85f, .5f, 0x809088}};
static const float WY = -.30f, R = .68f;
void build() {
  camera({-.42f, 1.22f, -1.10f}, {.055f, -.26f, .13f}, 45); sun({.38f, 1, -.12f}, 1.25f, 9); look("\"sun\":\"#cfe0dc\",\"sunk\":1.35,\"near\":1.9,\"amb\":\"#34464c\",\"ambk\":0.5,\"air\":\"#22343a\",\"airz\":[2.6,6],\"airk\":0.75,\"fill\":\"#5f7c82\",\"fillk\":0.22,\"bg\":\"#0a1214\",\"sheen\":0.55");
  GOBO = [](v3 p) { float k = 3.2f - p.y; v3 q = p + V(.38f, 1, -.12f) * k; float x = q.x - 1.25f, z = q.z + .28f; return ss(1.05f, .82f, len2(x, z * .9f) + .10f * ns(V(q.x * 3, 1, q.z * 3))) * ss(.0f, .05f, fabsf(x + .12f) - .02f) + .05f; };
  Mat st = mat(STONE, 0x474f4c, 0x636860, .25f, 24);
  // the nave floor, cut away for the shaft
  { Obj &o = flags(st, .82f, .60f, .016f); auto f = o.f; o.f = [=](v3 p) { return fmaxf(f(p), R + .16f - len2(p.x, p.z - .15f)); }; }
  at({0, 0, .15f}, [&] {
    // the kerb: worn stones, a groove where the ropes ran
    int n = 10; for (int i = 0; i < n; i++) { float a0 = 2 * PI * i / n + .08f * h1(i, 3), a1 = 2 * PI * (i + 1) / n + .08f * h1((i + 1) % n, 3), am = (a0 + a1) * .5f, hw = (a1 - a0) * .5f, hh = .115f + .03f * h1(i, 4), sd = NSEED; add({cosf(am) * (R + .13f), .02f, sinf(am) * (R + .13f)}, .42f, st, [=](v3 p) { float r = len2(p.x, p.z), a = atan2f(p.z, p.x) - am; a -= 2 * PI * roundf(a / (2 * PI)); v3 q = V(r - R - .13f, p.y - hh * .5f + .10f, a * r); float d = box(q, V(.145f, hh * .5f + .10f, hw * (R + .13f) - .004f), .014f); d = smax(d, .055f - len(V((q.y - hh * .5f - .10f) * 1.0f, 0, q.z - .06f * (h1(i, 6) - .5f))) - (i % 5 == 2 ? 0 : 9), .02f); return d - .012f * ns(p * 6.f + V(sd, 0, 0)) - .004f * ns(p * 24.f); }).paint = [=](Sf &s) { mossOn(s, .25f + .35f * ss(.9f, .3f, len2(s.q.x, s.q.z) - .1f)); s.al = s.al * (.86f + .3f * h1(i, 9)); }; }
    // the shaft
    add({0, -1, 0}, 1.7f, st, [](v3 p) { float r = len2(p.x, p.z), a = atan2f(p.z, p.x); Brick B = brick(a * R, p.y, .42f, .19f, 5); return fmaxf(R - r + .010f * (h1(B.i, B.j) - .5f) - .014f * ss(.016f, .003f, B.e) + .006f * ns(p * 9.f), fmaxf(p.y - .0f, r - R - .5f)); }).paint = [](Sf &s) { v3 p = s.q; Brick B = brick(atan2f(p.z, p.x) * R, p.y, .42f, .19f, 5); s.ln = fmaxf(s.ln, .8f * ss(.008f, .003f, B.e)); s.wet = .8f; mossOn(s, .55f + .3f * ss(-.1f, -.3f, p.y)); s.al = s.al * mixf(1, .7f, ss(-.1f, -.3f, p.y)); };
    // the water, shaken by the note: rings from every throat, crossing
    Obj &w = add({0, WY, 0}, R + .02f, mat(WATER, 0x070d10, 0x0d181b, 1, 110), [](v3 p) { float h = 0; if (!SHAD) for (auto &g : SG) { float r = len2(p.x - g.x, p.z - g.z + .15f); h += .0030f * sinf(r * 74 + g.mouth * 9) * ss(.62f, .12f, r) * ss(.08f, .16f, r); } return fmaxf(fabsf(p.y - WY - h) - .0006f, len2(p.x, p.z) - R - .01f) * .7f; }); w.k = .8f; w.shad = false; w.paint = [](Sf &s) { s.mirror = .10f + .75f * s.mirror; s.al = s.al * 1.1f; };
    // hair fanned on the water, then the faces
    // hair drawn out on the water, each head's the way the slow turn of the well takes it
    for (auto &g : SG) { float sd = NSEED, hx = g.x, hz = g.z - .15f, flow = atan2f(hz, hx) + 1.9f; Obj &h = add({hx, WY + .002f, hz}, .40f, mat(HAIR, 0x141617, 0x2f312b, .9f, 30), [=](v3 p) { v3 q = p - V(hx, WY + .001f, hz); float r = len2(q.x, q.z), a = atan2f(q.z, q.x) - 1.7f * fmaxf(r - .08f, 0) * 3; float da = a - flow; da -= 2 * PI * roundf(da / (2 * PI)); float L = .085f + .27f * sq(.5f + .5f * cosf(da)); float t = sat((r - .06f) / (L - .06f)); float wv = a * 13 + 1.3f * ns(V(q.x * 9, sd, q.z * 9)); int c = (int)floorf(wv); float fs = fabsf(fr(wv) - .5f) * r / 13 * 2; float w = (.0075f * (1 - t) + .0012f) * (.5f + h1(c, (int)sd)); return fmaxf(fmaxf((fs - w) * .6f, r - L * (.75f + .3f * h1(c, 3))), fabsf(q.y - .003f * ns(q * 12.f)) - .0030f); }); h.k = .7f; h.tex = [=](v3 p) { v3 q = p - V(hx, 0, hz); return V(len2(q.x, q.z) * 2, atan2f(q.z, q.x) * .16f + .03f * ns(q * 8.f), sd); }; }
    // no two of them alike: a woman, an old man, a child, a young man, and one the water has nearly finished with
    int gi = 0; for (auto &g : SG) { int k = gi++; static const float AGE[5] = {.35f, 1.f, 0, .2f, .5f}, GA[5] = {.6f, .9f, .05f, .75f, 1}, NO[5] = {.92f, 1.4f, .68f, 1.15f, 1}, JA[5] = {.82f, 1.15f, .72f, 1.2f, 1}, WI[5] = {.97f, 1.0f, 1.10f, 1.03f, 1}, FE[5] = {1, 0, .7f, 0, 0}, TX[5] = {.16f, -.30f, -.12f, .34f, -.2f}, TZ[5] = {-.40f, -.10f, -.46f, -.22f, -.55f};
      Person P; P.s = g.s * (k == 2 ? .80f : 1); P.hd = V(g.x, WY - .012f + g.up, g.z - .15f); float t = g.turn_ * PI / 180; P.Rh = facing(V(TX[k], 1, TZ[k]), V(sinf(t), .1f, cosf(t))); P.Rc = facing(V(0, -.2f, 1), V(0, 1, .2f)); P.nck = P.hd - P.Rh.y * .035f + V(0, -.15f, 0); Face F; F.mouth = g.mouth; F.open = g.open; F.age = AGE[k]; F.gaunt = GA[k]; F.nose = NO[k]; F.jaw = JA[k]; F.wide = WI[k]; F.fem = FE[k]; F.brow = k == 1 ? -.3f : -.9f; F.stubble = k == 3 ? .8f : 0; F.iris = 0x9aa6a2; F.white = 0xa8b0aa; F.brows = k == 1 ? 0x8a8e88 : 0x2a2c28; Mat m = mat(SKIN, g.a, k == 1 ? 0xa8a88e : k == 2 ? 0xa8b8b0 : 0x92a49c, .85f, 26); Mat hr = k == 1 ? mat(HAIR, 0x6a706a, 0xa4aaa0, .9f, 30) : k == 2 ? mat(HAIR, 0x4a3c28, 0x7a6644, .9f, 30) : mat(HAIR, 0x141617, 0x2f312b, .9f, 30);
      Obj &h = head(P, F, m); if (k == 4) { v3 hd = P.hd; M3 R = P.Rh; auto f = h.f; Tf T = h.T; float s = P.s; (void)T; h.f = [=](v3 p) { v3 q = inv(R, p - hd) * (1 / s); return smax(f(p), (q.x - .004f + .35f * q.y + .016f * ns(q * 26.f) + .008f * ns(q * 70.f)) * .8f, .003f); }; auto pf = h.paint; h.paint = [=](Sf &S) { pf(S); v3 q = inv(R, S.q - hd) * (1 / s); float e = q.x - .004f + .35f * q.y + .016f * ns(q * 26.f) + .008f * ns(q * 70.f); S.al = mix3(S.al, hex(0x3a1c1a), .85f * ss(-.018f, -.002f, e)); }; at(hd, R, [&] { skull(mat(BONE, 0x9a9a82, 0x5e6250, .8f, 40), .42f, s * .97f); }); }
      neck(P, m); if (k == 1) { hair(P, 3, hr); beard(P, hr, .06f); } else hair(P, k == 0 || k == 4 ? 5 : 1, hr, .06f); }
    // one of them has hold of the wall
    { Person P; P.s = 1; P.wr[0] = V(-.54f, -.115f, .10f); P.Rn[0] = facing(V(-.25f, 1, .05f), V(1, .25f, 0)); P.hs[0] = CLAW; Mat m = mat(SKIN, 0x7d8d86, 0x92a096, .8f, 26); hand(P, 0, m, CLAW, .001f, 0x3c4440); P.el[0] = V(-.455f, WY - .075f, .02f); P.sh[0] = V(-.30f, WY - .22f, -.10f); bareArm(P, 0, m, -.004f); } });
  // on the lip: the coin, and rough stones brought to stop its mouth
  coin({.06f, .158f, -.66f}, turn(0, 7, 4), .020f); 
  at({-1.0f, .0f, .30f}, [&] { rubble(6, .24f, .22f, .34f, st, 6); }); at({1.12f, 0, .55f}, [&] { rubble(8, .30f, .34f, .36f, st, 9); });
}
#include "main.h"
