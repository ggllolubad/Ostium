// A Survivor (any world). "A starving man in a dry alcove begs for food. His eyes keep going to your throats."
// He has wedged himself into a wall niche above the wet. One hand is out to us, palm up; the other keeps a sharpened shin bone down
// behind his knee, where he thinks we cannot see it. He is not looking at our hands. What he has lived on lies round him, gnawed,
// and one of the bones is a small one. A stub of tallow burns by his feet.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
void build() {
  camera({-.30f, 1.12f, -1.22f}, {.07f, .785f, .4f}, 45); lamp({-.36f, .56f, -.20f}, 0xffb163, 3.3f, 4.2f, 1, 5); lamp({-1.6f, 2.0f, -2.2f}, 0x7f9cb0, .95f, 7, 1, 8); lamp({-.85f, 1.45f, -1.25f}, 0xffc68c, 1.15f, 4.5f, 1, 7); look("\"near\":1.7,\"amb\":\"#2c343c\",\"ambk\":0.55,\"air\":\"#0c0e12\",\"airz\":[3,7],\"airk\":0.7,\"fill\":\"#5a6a78\",\"fillk\":0.18,\"bg\":\"#08080a\",\"lampk\":1.35");
  Mat st = mat(STONE, 0x55504a, 0x736b5e, .15f), skin = mat(SKIN, 0x9a8068, 0xab927a, .4f, 20), rag = mat(CLOTH, 0x4a4438, 0x2f2b25, .05f), rag2 = mat(CLOTH, 0x5a3f33, 0x3a2a24, .05f), hr = mat(HAIR, 0x2c2620, 0x5a5042, .35f, 22);
  // the wall and its niche (sill .40 up), the niche's own back and floor
  at({.12f, -.02f, 0}, [&] { wall(7, 4, .95f, st, .62f, .30f, .028f, [](float x, float y) { return -fmaxf(len2(x, fmaxf(y - 1.20f, 0)) - .74f, .42f - y); }); at({0, 0, .88f}, [&] { wall(2, 2.4f, .3f, st, .5f, .26f, .02f); });
    for (int i = 0; i < 9; i++) { float a = PI * (i + .5f) / 9; at({cosf(a) * .86f, 1.20f + sinf(a) * .86f, -.03f}, roll(a * 180 / PI), [&] { float sd = NSEED; add({0, 0, 0}, .24f, st, [=](v3 p) { return box(p, V(.125f, .145f, .09f), .016f) - .008f * ns(p * 10.f + V(sd, 0, 0)); }); }); } });
  add({.12f, .41f, .4f}, 1.1f, st, [](v3 p) { return box(p - V(.12f, .355f, .38f), V(.86f, .065f, .50f), .02f) - .010f * ns(p * 6.f) - .004f * ns(p * 22.f); });
  // straw he has dragged in
  add({.2f, .42f, .4f}, .85f, mat(STRAW, 0x6a5736, 0x86714a, .1f), [](v3 p) { v3 q = p - V(.2f, .40f, .42f); return ell(q, V(.66f, .085f, .40f)) - .012f * ns(V(q.x * 9, 1, q.z * 22)); }).k = .7f;
  one([&] { for (int i = 0; i < 260; i++) { float a = 6.28f * h1(i, 1), r = sqrtf(h1(i, 2)), x = .2f + cosf(a) * r * .68f, z = .40f + sinf(a) * r * .42f, y = .412f + .075f * sqrtf(fmaxf(1 - r * r, 0)), t = 6.28f * h1(i, 3), l = .07f + .09f * h1(i, 4); v3 c = V(x, y, z), d = V(cosf(t), .22f * (h1(i, 5) - .5f), sinf(t)) * l; float g = h1(i, 6); add(c, l + .01f, mat(STRAW, g < .3f ? 0x5c4a2c : 0x8c764a, g < .3f ? 0x77623c : 0xb39a62, .1f), [=](v3 p) { return cone(p, c - d, c + d, .0028f, .0022f); }); } });
  // ---- him
  person({.26f, .40f, .42f}, -20, [&] { Pose q; q.pel = V(0, .13f, -.02f); q.lean = 14; q.bend = 24; q.nod = -18; q.turnH = 6; q.tilt = -9; q.twist = -10; q.foot[0] = V(.17f, .07f, .38f); q.kne[0] = V(.55f, 1, .3f); q.foot[1] = V(-.17f, .07f, .30f); q.kne[1] = V(-.55f, 1, .4f); q.toe[0] = V(.3f, 0, 1); q.toe[1] = V(-.35f, 0, 1);
    q.hand[1] = own({-.235f, .745f, -.17f}); q.elb[1] = V(-.6f, -1, 0); q.fing[1] = own({-.40f, .75f, -.42f}) - q.hand[1]; q.back[1] = V(-.10f, -1, .12f); q.hs[1] = CUP;      // the one that begs
    q.hand[0] = V(.36f, .20f, .22f); q.elb[0] = V(.62f, -.35f, -1); q.fing[0] = V(-.1f, -.35f, 1); q.back[0] = V(1, .25f, .1f); q.hs[0] = GRIP;           // the one that does not
    Person P = solve(q); Face F; F.gaunt = 1; F.age = .85f; F.open = 1.0f; F.mouth = .28f; F.brow = -.7f; F.gaze = {-.05f, -.24f}; F.stubble = .8f; F.nose = 1.15f; F.jaw = .8f; F.iris = 0x5c5a40; F.white = 0xc6b89a; F.wide = .95f; F.brows = 0x3a3026;
    head(P, F, skin); hair(P, 5, hr, .13f); beard(P, hr, .045f); bareTrunk(P, skin, -.012f, 0, 1);
    for (int i : {0, 1}) { bareArm(P, i, skin, -.0105f); hand(P, i, skin, -1, .0014f, 0x5a4a38, i ? 8 : 0).paint; bareFoot(P, i, skin, 1.24f); trouser(P, i, rag2, .010f, .70f); bareLeg(P, i, skin, -.010f); }
    // what is left of a coat, off one shoulder
    { Coat c; c.hem = .20f; c.loose = .004f; c.fold_ = .014f; Obj &o = coat(P, rag, c); auto f = o.f; v3 cs = P.cst; M3 R = P.Rc; o.f = [=](v3 p) { float d = f(p); v3 b = inv(R, p - cs); float cut = b.z > 0 ? .11f - fabsf(b.x + .02f) * (1 - .5f * ss(.05f, -.2f, b.y)) + .02f * ns(p * 14.f) + .01f * ns(p * 40.f) : -.1f; cut = fmaxf(cut, fminf(b.x - .045f + .02f * ns(p * 17.f), b.y + .10f + .3f * b.x)); float inn = d + .009f; return fmaxf(fmaxf(d, -inn), fmaxf(cut, b.y - .16f)); }; o.k = .55f; }
    /* that shoulder is bare: the coat has gone from it */ sleeve(P, 1, rag, .004f, .045f, .50f);
    // the bone, ground to a point
    { v3 h = P.wr[0] + P.Rn[0].z * .070f - P.Rn[0].y * .022f, d = nrm(cross(P.Rn[0].z, P.Rn[0].y)); v3 a = h - d * .10f, b = h + d * .20f; Mat m = BONEM(); add((a + b) * .5f, .22f, m, [=](v3 p) { float t; float e = coneT(p, a, b, .0125f, .0025f, t); e = smin(e, len(p - a) - .020f, .012f); return e; }).paint = [=](Sf &s) { bloodOn(s, .75f * ss(.02f, .16f, dot(s.q - h, d))); }; } });
  // his candle, and his leavings
  at({-.36f, .42f, -.06f}, [&] { candle(.075f, .022f); });
  Mat bn = BONEM(); auto gnawed = [](Sf &s) { grime(s, .35f, 0x3a1c12); };
  struct B { v3 a, b; float r; }; for (B k : {B{{-.10f, .435f, -.04f}, {.16f, .43f, .02f}, .014f}, B{{-.34f, .435f, .16f}, {-.16f, .44f, .05f}, .009f}, B{{.52f, .435f, -.05f}, {.70f, .44f, .05f}, .012f}, B{{-.02f, .43f, .09f}, {.08f, .43f, -.05f}, .008f}, B{{-.40f, .43f, .02f}, {-.30f, .43f, .10f}, .006f}}) add((k.a + k.b) * .5f, .22f, bn, [=](v3 p) { return bone(p, k.a, k.b, k.r) + .0012f * ns(p * 90.f); }).paint = gnawed;
  at({-.20f, .465f, .30f}, turn(200, 12, 14), [&] { skull(bn, .25f, .78f); });
}
#include "main.h"
