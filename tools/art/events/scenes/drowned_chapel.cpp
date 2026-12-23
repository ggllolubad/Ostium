// A Drowned Chapel (Drowned Kingdom). "Candles still burn under the water in a side chapel. A saint's reliquary sits on the altar,
// chained shut. Something knocks from inside it."
// All of this is under water. We have swum in close. The knock has just come: the lid of the gilt house has jumped the width of a
// finger against its chains, silt and bubbles burst out along the crack, and in the crack are the tips of three brown fingers.
// The candles to left and right go on burning, each sending up its own string of bubbles.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat BUB = mat(PLAIN, 0x9fc8bc, 0xc8e4d8, 1, 60);
static void bubble(v3 c, float r) { Obj &o = add(c, r * 1.1f, mat(GLASS, 0x3d6a62, 0xc4e6da, 1, 60), [=](v3 p) { return ell(p - c, V(r, r * .84f, r)); }); o.shad = false; }
static void bubbles(v3 c, float h, float spread, float r, int n, int seed) { for (int i = 0; i < n; i++) { float t = (i + h1(i, seed)) / n; bubble(c + V(spread * (.3f + t) * (h1(i, seed, 1) - .5f) * 2 + .02f * sinf(t * 11 + seed), h * t, spread * (h1(i, seed, 2) - .5f)), r * (.35f + .9f * h1(i, seed, 3)) * (.7f + .6f * t)); } }
static void fish(v3 c, float face, float l) { at(c, yaw(face), [&] { float sd = NSEED; Obj &o = add({0, 0, 0}, l * .62f, mat(IRON, 0x5d6f6a, 0x3f4f4a, .8f, 30), [=](v3 p) { float t = p.x / l; v3 q = V(p.x, p.y, p.z - .06f * l * sinf(t * 5 + sd)); float d = ell(q - V(.05f * l, 0, 0), V(l * .42f, l * .15f, l * .07f)); float tail = fmaxf(fmaxf(fabsf(q.y) - .16f * l * ss(-.30f, -.5f, t), fabsf(q.z) - .008f * l), fmaxf(-.5f - t, t + .30f) * l); d = smin(d, tail, .02f * l); float fin = fmaxf(fmaxf(fabsf(q.z) - .006f * l, q.y - l * (.22f - .5f * fabsf(t))), -q.y + .05f * l); return smin(d, fin, .01f * l); }); o.k = .7f; o.paint = [=](Sf &s) { v3 q = s.q; float t = q.x / l; if (len2(t - .36f, q.y / l - .02f) < .022f) s.al = V(.02f, .02f, .02f); s.ln = fmaxf(s.ln, .7f * ss(.010f, .004f, fabsf(len2(t - .20f, q.y / l) - .09f)) * (t > .24f)); if (q.y > .02f * l) s.al = s.al * .6f; }; }); }
void build() {
  camera({-.58f, 1.42f, -1.36f}, {.05f, 1.225f, .15f}, 45); sun({.42f, 1, -.30f}, .55f, 8); lamp({-.42f, 1.39f, -.06f}, 0xffc070, 2.1f, 2.4f, 1, 5); lamp({.50f, 1.36f, -.04f}, 0xffc070, 1.9f, 2.4f, 1, 5); lamp({-1.5f, 2.2f, -1.6f}, 0x6fb0a4, .8f, 6, 0);
  look("\"sun\":\"#8fd0c0\",\"sunk\":1.3,\"near\":1.65,\"amb\":\"#1f4440\",\"ambk\":0.75,\"air\":\"#123834\",\"airz\":[1.5,4.6],\"airk\":0.9,\"fill\":\"#4f8a80\",\"fillk\":0.28,\"bg\":\"#0a201e\",\"sheen\":0.6,\"sat\":1.05");
  // light through moving water: a net of bright threads
  GOBO = [](v3 p) { float k = 4 - p.y; v3 q = p + V(.42f, 1, -.30f) * k; float x = q.x + .10f * ns(V(q.x * 4, 1, q.z * 4)), z = q.z + .10f * ns(V(q.x * 4, 7, q.z * 4)); Vo c = voro(V(x * 4.2f, 2, z * 4.2f)); return .22f + .9f * ss(.16f, .02f, c.b - c.a); };
  air(.7f, 4.2f, [](v3 p) { return .045f + .02f * ns(p * 2.f) + .42f * expf(-sq((p.x - .10f) / .22f) - sq((p.y - 1.50f) / .10f) - sq((p.z + .12f) / .14f)) * sat(.6f + ns(p * 9.f)); }, 0);
  Mat st = mat(STONE, 0x4c5b55, 0x6a766a, .2f), gold = mat(GOLD, 0xc4963c, 0x6f6a3a, 1, 26);
  // the chapel: back wall with its lancet, a side pier
  at({.1f, 0, 1.25f}, [&] { wall(6, 4.4f, .5f, st, .6f, .3f, .025f, [](float x, float y) { float ax = fabsf(x - .05f), yy = y - 2.05f; float a = yy > 0 ? len2(ax + .34f, yy) - .62f : ax - .28f; return -fmaxf(a, 1.62f - y); }); }); sky(0x4f9488, 0x5fa89a, 0);
  at({1.45f, 0, .7f}, yaw(-70), [&] { wall(4, 4.4f, .4f, st, .6f, .3f, .025f); });
  // ---- the altar: a slab on a block with a blind arcade; its cloth has come adrift
  add({.05f, .5f, .28f}, 1.1f, st, [](v3 p) { v3 q = p - V(.05f, 0, .28f); float d = box(q - V(0, .47f, 0), V(.74f, .47f, .30f), .01f); float u = (fr(q.x / .246f + .5f) - .5f) * .246f, y = q.y - .52f; float ar = y > 0 ? len2(u, y) - .085f : fabsf(u) - .085f; ar = fmaxf(ar, .16f - q.y); d = smax(d, -fmaxf(ar, q.z + .245f), .01f); float slab = box(q - V(0, .985f, 0), V(.82f, .055f, .37f), .014f); return fminf(d, slab) - .006f * ns(p * 7.f) - .003f * ns(p * 26.f); }).paint = [](Sf &s) { mossOn(s, .05f + .45f * ss(.9f, .2f, s.p.y), 0x2c4a36); };
  { Obj &o = add({.05f, .92f, .02f}, .95f, mat(CLOTH, 0x7f8c78, 0x55614f, .1f), [](v3 p) { v3 q = p - V(.05f, 1.046f, .28f); float top = fmaxf(fabsf(q.y - .004f * ns(p * 9.f)) - .004f, fmaxf(fabsf(q.x) - .62f, fabsf(q.z + .02f) - .36f)); float y = -q.y, f = .045f * sat(y * 3) * sinf(q.x * 13 + 2 * ns(V(q.x * 3, y * 3, 0))) + .10f * sq(sat(y * 2.2f)); float fall = fmaxf(fabsf(q.z + .385f + f) - .004f, fmaxf(fabsf(q.x) - .62f + .05f * y, fmaxf(-y - .004f, y - .30f - .05f * ns(V(q.x * 6, 0, 0)) - .02f * ns(V(q.x * 25, 0, 1))))); return fminf(top, fall); }); o.k = .5f; o.paint = [](Sf &s) { grime(s, .35f, 0x2c3a2c); float y = 1.046f - s.p.y; if (y > .2f && y < .23f) s.al = mix3(s.al, hex(0x7a6a34), .7f); }; }
  // ---- the reliquary: a house of gilt copper on lion feet. Its roof is the lid
  at({.05f, 1.05f, .20f}, yaw(-14), [&] { const float L = .285f, Wd = .155f, H_ = .20f;
    for (float x : {-1.f, 1.f}) for (float z : {-1.f, 1.f}) at({x * (L - .035f), 0, z * (Wd - .035f)}, [&] { turned({{.022f, 0}, {.030f, .010f}, {.024f, .022f}, {.032f, .034f}, {.026f, .045f}}, 0, gold, true); });
    { Obj &b = add({0, .045f + H_ * .5f, 0}, .40f, gold, [=](v3 p) { v3 q = p - V(0, .045f + H_ * .5f, 0); float d = box(q, V(L, H_ * .5f, Wd), .006f); d = fminf(d, box(q - V(0, -H_ * .5f + .012f, 0), V(L + .014f, .012f, Wd + .014f), .004f)); d = fminf(d, box(q - V(0, H_ * .5f - .010f, 0), V(L + .012f, .010f, Wd + .012f), .004f)); d = fmaxf(d, -box(q - V(0, .03f, 0), V(L - .012f, H_ * .5f, Wd - .012f)));
        bool side = fabsf(q.x) > L - .01f; float u = side ? q.z / .100f : q.x / .114f, uu = (fr(u + .5f) - .5f) * (side ? .100f : .114f), y = q.y + .01f; float ar = y > .03f ? len2(uu, y - .03f) - .038f : fabsf(uu) - .038f; ar = fmaxf(ar, -.075f - y); d += .010f * ss(.003f, -.003f, ar) - .005f * ss(.007f, .003f, fabsf(ar - .004f));
        // a little saint stands in every arch
        if (ar < 0) { float fg = fminf(len2(uu, y - .035f) - .0105f, fmaxf(fabsf(uu) - .016f - .010f * ss(.02f, -.075f, y), fmaxf(y - .024f, -.072f - y))); d -= .009f * ss(.004f, -.004f, fg); } return d; }); b.k = .6f; b.paint = [](Sf &s) { mossOn(s, .22f, 0x3f6a54); }; }
    add({0, .14f, 0}, .36f, mat(VOIDK, 0, 0), [=](v3 p) { return box(p - V(0, .13f, 0), V(L - .014f, .10f, Wd - .014f)); });
    // the lid, jumped open along the front, held at the back
    at({0, .045f + H_ + .004f, Wd}, pitch(9.5f), [&] { Obj &l = add({0, .09f, -Wd}, .40f, gold, [=](v3 p) { v3 q = p + V(0, 0, Wd); float y = q.y, w = (Wd + .016f) * (1 - y / .205f); float d = smax(fabsf(q.z) * .80f - w * .80f, fmaxf(fabsf(q.x) - L - .014f, -y), .004f); v2 t = {q.x / .062f, y / .046f}; float row = floorf(t.y), u = fr(t.x + .5f * fmodf(row, 2)) - .5f, v = t.y - row; float sc = len2(u, v - 1.0f) - .52f; d -= .0045f * ss(.1f, -.1f, sc) * (fabsf(q.x) < L ? 1 : 0); d = fmaxf(d, -(smax(fabsf(q.z) * .8f - (w - .012f) * .8f, y - .16f, .004f) + 0.f) > .0f ? -9.f : -9.f); d = fminf(d, len2(fmaxf(fabsf(q.x) - L, 0), len2(y - .203f, q.z) - .010f - .004f * cosf(q.x * 90)) ); return d; }); l.k = .6f; l.paint = [](Sf &s) { mossOn(s, .24f, 0x3f6a54); }; for (float x : {-.29f, .29f}) at({x, .20f, -Wd}, [&] { turned({{.008f, 0}, {.016f, .012f}, {.008f, .026f}, {.013f, .038f}, {0, .056f}}, 0, gold, true); }); });
    // the fingers in the crack
    for (int i = 0; i < 3; i++) { float x = .022f + .024f * i, sd = NSEED; Mat m = mat(BONE, 0x7a6040, 0x4c3a26, .5f, 30); v3 a = V(x, .262f, -Wd + .03f), b = V(x + .002f, .268f - .003f * i, -Wd - .020f), c = V(x + .003f, .244f - .004f * i, -Wd - .030f); add(b, .07f, m, [=](v3 p) { float d = smin(cone(p, a, b, .0085f, .0088f), cone(p, b, c, .0082f, .0062f), .004f); return d - .0008f * ns(p * 160.f + V(sd, 0, 0)); }).paint = [=](Sf &s) { if (len(s.q - c - V(0, .002f, -.006f)) < .0065f) s.al = hex(0x2c2214); }; }
    // the chains: round it both ways, drawn tight by the blow; the lock hangs in front
    auto loop = [&](std::vector<v3> c) { chain(c, .0068f, mat(IRON, 0x4a5250, 0x6b4a30, .8f, 26)); }; const float yT = .045f + H_, o = .014f;
    for (float x : {-.135f, .150f}) loop({{x, .05f, -Wd - o}, {x, yT + .012f, -Wd - o - .006f}, {x, yT + .055f, -Wd - o}, {x, yT + .245f, -.03f}, {x, yT + .205f, .05f}, {x, yT, Wd + o}, {x, .05f, Wd + o}});
    loop({{-L - o, .155f, Wd}, {-L - o, .150f, -Wd - o}, {-.03f, .128f, -Wd - o - .008f}}); loop({{L + o, .155f, Wd}, {L + o, .150f, -Wd - o}, {.03f, .128f, -Wd - o - .008f}});
    at({0, .095f, -Wd - .034f}, [&] { Mat ir = mat(IRON, 0x565e5c, 0x7a5232, 1, 30); add({0, 0, 0}, .07f, ir, [](v3 p) { float d = box(p, V(.030f, .034f, .012f), .008f); d = fmaxf(d, -(fmaxf(fminf(len2(p.x, p.y - .004f) - .0058f, fmaxf(fabsf(p.x) - .0024f, fabsf(p.y + .008f) - .012f)), p.z + .004f))); float a = fmaxf(len2(len2(p.x, p.y - .034f) - .020f, p.z) - .0050f, .030f - p.y); return fminf(d, a); }); }); });
  // ---- the candles, in iron prickets, burning
  for (int k = 0; k < 4; k++) { float x[4] = {-.42f, -.60f, .50f, .66f}, z[4] = {.06f, .20f, .08f, .24f}, h[4] = {.17f, .10f, .14f, .21f}; at({x[k], 1.05f, z[k]}, [&] { turned({{.050f, 0}, {.046f, .010f}, {.014f, .022f}, {.012f, .060f}, {.036f, .070f}, {.040f, .078f}}, .003f, IRONM()); at({0, .076f, 0}, [&] { candle(h[k], .017f, true); }); }); bubbles({x[k] + .004f, 1.05f + .076f + h[k] + .075f, z[k]}, .75f, .022f, .0085f, 9, 11 + k); }
  bubbles({-.10f, 1.33f, .02f}, .62f, .07f, .016f, 16, 3); bubbles({.20f, 1.33f, .0f}, .70f, .06f, .013f, 13, 5);
  // the drowned garden: weed off the altar's foot, fish that do not mind
  for (int i = 0; i < 9; i++) weed({-1.1f + .27f * i, .0f, .02f - .25f * h1(i, 2)}, .55f + .6f * h1(i, 3), .035f, 1); fish({-.52f, 1.78f, .55f}, 200, .20f); fish({-.30f, 1.92f, .80f}, 188, .15f); fish({.78f, 1.70f, .42f}, 20, .17f);
}
#include "main.h"
