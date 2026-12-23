// The Lantern Keeper (Drowned Kingdom). "An old woman tends lanterns on a sunken pier. She trades light for stories, or for blood."
// She has turned from her work to see what we have brought. In one hand the lantern she was trimming, lifted to look at us by; in the
// other, held low against her apron, the lantern glass with a dark finger of red in the bottom. The pier runs away behind her under
// the water, and her lights go on along it, post after post, to where nobody has walked for years.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
void build() {
  camera({-.52f, 1.52f, -1.62f}, {.02f, 1.20f, .4f}, 48); lamp({-.24f, 1.31f, -.38f}, 0xffbb6c, 3.0f, 3.6f, 1, 5); lamp({.72f, 1.70f, 1.05f}, 0xffb060, 1.8f, 3.2f, 1, 6); lamp({-1.8f, 2.6f, -1.4f}, 0x6f90a4, .75f, 7, 1, 8); look("\"near\":1.75,\"amb\":\"#22323c\",\"ambk\":0.6,\"air\":\"#1f323b\",\"airz\":[2.4,15],\"airk\":1.0,\"fill\":\"#4f6c7c\",\"fillk\":0.22,\"bg\":\"#142129\",\"sheen\":0.7");
  sky(0x1f323b, 0x0c161c, .1f); Mat w = WETWOOD(), skin = mat(SKIN, 0x9a806a, 0xb0957c, .35f, 20), shawl = mat(CLOTH, 0x4d2f2a, 0x33211f, .1f), gown = mat(CLOTH, 0x34393a, 0x464a46, .1f), apr = mat(CLOTH, 0x857b63, 0x5e5643, .1f), hr = mat(HAIR, 0x8d877a, 0xb4ae9e, .2f, 22);
  // the water, over the boards by a hand
  add({0, 0, 0}, 1e6f, mat(WATER, 0x0a1318, 0x101c20, 1, 120), [](v3 p) { return p.y - .0030f * ns(V(p.x * 5, 0, p.z * 8)) - .0016f * ns(V(p.x * 13, 3, p.z * 19)); }).paint = [](Sf &s) { s.mirror = fminf(1, s.mirror * 1.15f); };
  // the pier: runs back and to the right. Its own space: X across, Z along
  at({.18f, 0, 0}, yaw(-13), [&] {
    for (int i = 0; i < 26; i++) { float z = -.8f + .30f * i, y = -.035f + .05f * (h1(i, 2) - .5f) + (i % 7 == 3 ? .05f : 0); if (i == 9 || i == 16) continue; board({-.72f + .06f * h1(i, 3), y, z}, {.74f - .06f * h1(i, 4), y + .02f * (h1(i, 5) - .5f), z + .02f}, .26f, .05f, w, {0, 0, 1}, 1.4f); }
    for (int i = 0; i < 6; i++) for (int k = 0; k < 2; k++) { float z = .85f + 2.1f * i, x = k ? -.80f : .80f; if (k == 1 && i == 0) continue; float h = 1.05f + (k ? -.3f : .95f); pole({x, -.5f, z}, {x + .04f * h1(i, k), h, z}, .058f, .046f, w, .10f); if (!k) { v3 a = {x + .02f, h - .12f, z}, b = {x - .32f, h - .02f, z}; pole(a, b, .024f, .018f, w); at(b + V(.03f, -.02f, 0), [&] { lantern(1.0f, true); }); lamp(W(b + V(.03f, -.24f, 0)), 0xffb060, i ? 1.9f : .01f, i ? 2.4f : .1f, 0); } }
    // a rope handrail, slack from post to post
    for (int i = 0; i < 5; i++) rope(hang_({.80f, 1.0f, .85f + 2.1f * i}, {.80f, 1.0f, 2.95f + 2.1f * i}, .16f, 9), .012f);
  });
  // the drowned town, what of it still stands out of the water
  for (int i = 0; i < 9; i++) { float x = -9 + 2.6f * i + h1(i, 1), z = 8 + 5 * h1(i, 2); at({x, -.2f, z}, yaw(50 * h1(i, 3)), [&] { float h = 1.2f + 3.2f * h1(i, 4), b = .7f + .5f * h1(i, 5), sd = NSEED; add({0, h * .5f, 0}, h * .6f + b * 2, mat(STONE, 0x3a4848, 0x4e5a56, .3f), [=](v3 p) { float d = box(p - V(0, h * .5f, 0), V(b, h * .5f, b * .8f), .03f); float g = (fabsf(p.x) * .8f + p.y - h - b * .7f) * .75f; d = fminf(d, fmaxf(fmaxf(g, h - .1f - p.y), fabsf(p.z) - b * .8f)); d = fmaxf(d, -(p.y > h * .5f ? h * .8f + .7f * ns(V(p.x * 1.6f + sd, 0, p.z)) - p.y + (h1((int)sd) > .5f ? 9 : 0) : 9.f) > 0 ? .02f : -9.f); return d; }); }); }
  // ---- her
  person({.14f, -.02f, .22f}, -20, [&] { Pose q = stand(); q.s = .95f; q.pel.y = .84f; q.lean = 14; q.bend = 20; q.nod = -16; q.turnH = 5; q.tilt = -7; q.hand[0] = V(.30f, 1.545f, .395f); q.elb[0] = V(1, -.8f, -.1f); q.fing[0] = V(-.95f, .12f, .4f); q.back[0] = V(.3f, .85f, .35f); q.hs[0] = GRIP;
    q.hand[1] = V(-.115f, .985f, .335f); q.elb[1] = V(-1, -.6f, -.2f); q.fing[1] = V(.85f, .05f, .5f); q.back[1] = V(-.4f, .1f, .9f); q.hs[1] = GRIP; Person P = solve(q);
    Face F; F.age = 1; F.gaunt = .75f; F.open = .55f; F.brow = .1f; F.smile = .55f; F.stubble = 0; F.nose = 1.12f; F.jaw = 1.05f; F.gaze = {-.05f, .03f}; F.iris = 0x7f8a86; F.white = 0xb8ac98; F.brows = 0x8a8478; F.ears = false; head(P, F, skin); neck(P, skin); hair(P, 1, hr);
    // a wool kerchief tied under the chin, wisps out of the front of it
    { M3 R = P.Rh; v3 c = P.hd; float s = P.s, sd = NSEED; Obj &o = add(c + V(0, -.03f, -.02f), .25f, shawl, [=](v3 p) { v3 q = inv(R, p - c) * (1 / s); float e = smin(ell(q - V(0, .036f, -.018f), V(.090f, .104f, .112f)), cone(q, V(0, -.05f, -.03f), V(0, -.12f, -.02f), .078f, .092f), .05f); float a = atan2f(q.x, -q.z); e -= .0055f * fold(a * 1.7f + q.y * 11 + .7f * ns(q * 9.f + V(sd, 0, 0))) * ss(.12f, .0f, q.y) + .002f * ns(q * 22.f); float face = q.z - .036f + .50f * fmaxf(-q.y - .055f, 0) * 0 - .35f * fmaxf(-q.y - .085f, 0) + .30f * fmaxf(q.y - .05f, 0); float d = fmaxf(smax(e, face, .005f), -(e + .010f)); d = fminf(d, smin(ell(q - V(.004f, -.130f, .060f), V(.024f, .018f, .016f)), ell(q - V(-.024f, -.138f, .058f), V(.022f, .012f, .010f)), .006f)); return d * s; }); o.k = .6f; }
    { Obj &o = add(P.hd + P.Rh.y * .07f + P.Rh.z * .05f, .12f, hr, [=](v3 p) { v3 q = inv(P.Rh, p - P.hd) * (1 / P.s); float d = 9; for (int i = 0; i < 7; i++) { float x = -.05f + .0165f * i; v3 a = V(x, .098f - 6 * x * x, .066f), b = V(x * 1.35f, .070f - 6 * x * x + .01f * h1(i, 2), .090f + .004f * h1(i, 1)), e = b + V(.012f * (x > 0 ? 1 : -1), -.024f - .02f * h1(i, 3), -.004f); d = fminf(d, fminf(cone(q, a, b, .0045f, .0032f), cone(q, b, e, .0032f, .0008f))); } return d * P.s; }); (void)o; }
    Coat c; c.hem = .94f; c.belt = 1; c.fold_ = .020f; c.flare = .07f; c.n = 11; c.bust = .5f; coat(P, gown, c).paint = [](Sf &s) { soak(s, ss(.55f, .1f, s.p.y + .1f * ns(s.p * 5.f))); }; belt(P, mat(LEATHER, 0x2c1e14, 0x46301f, .4f), .016f, .016f);
    // the apron, wiped on for forty years
    { Obj &o = add(P.wst - V(0, .30f, -.10f), .55f, apr, [=](v3 p) { v3 w0 = P.wst; float y = (w0.y - p.y), x = dot(p - w0, P.Rp.x), z = dot(p - w0, P.Rp.z); float top = .02f; float f = .020f * sinf(x * 34 + 1.5f * ns(V(x * 5, y * 4, 1))) * ss(.0f, .4f, y); float zz = .150f + .16f * ss(0, .75f, y) * (1 - 2.2f * x * x) - .9f * x * x - f; return fmaxf(fmaxf(fabsf(z - zz) - .005f, fabsf(x) - .135f - .10f * y), fmaxf(top - y, y - .60f - .02f * ns(V(x * 14, 0, 0)))); }); o.k = .55f; o.paint = [](Sf &s) { grime(s, .45f, 0x2c2014); float g = ns(V(s.p.x * 30, s.p.y * 9, 2)); bloodOn(s, .60f * ss(.030f, .004f, seg2(s.p.x, s.p.y, {.015f, .80f}, {.050f, .69f}) + .008f * g)); bloodOn(s, .56f * ss(.016f, .002f, seg2(s.p.x, s.p.y, {.075f, .775f}, {.088f, .735f}) + .006f * g)); }; }
    // her shawl, crossed over and knotted behind
    { Obj &o = hood(P, shawl, false, 0, .26f); (void)o; } for (int i : {0, 1}) { sleeve(P, i, gown, .012f, .02f, i ? .80f : .74f); bareArm(P, i, skin, -.006f); hand(P, i, skin, GRIP, .0008f, 0x8a7660); }
    // the lantern she holds up by its ring, plumb
    { v3 h = P.wr[0] + P.Rn[0].z * .080f - P.Rn[0].y * .020f; at(h + V(0, .030f, 0), [&] { lantern(1.05f, true); }); }
    // and the glass
    { v3 h = P.wr[1] + P.Rn[1].z * .070f - P.Rn[1].y * .040f; at(h + V(0, -.050f, 0), [&] { Mat gl = mat(GLASS, 0x5b6a62, 0xb9c8ba, 1, 60); turned({{.032f, 0}, {.044f, .018f}, {.045f, .075f}, {.034f, .115f}, {.036f, .135f}}, .0016f, gl).shad = false; Obj &b = add({0, .028f, 0}, .06f, mat(PLAIN, 0x5a0c0a, 0x360605, 1, 70), [](v3 p) { return fmaxf(len2(p.x, p.z) - .0415f, fabsf(p.y - .030f) - .026f); }); b.shad = false; }); } });
  // her stool of tools at the pier's edge, its feet in the water
  at({.86f, .0f, .05f}, yaw(18), [&] { for (int i = 0; i < 3; i++) { float a = i * 2.1f + .4f; pole({cosf(a) * .11f, .52f, sinf(a) * .11f}, {cosf(a) * .19f, -.08f, sinf(a) * .19f}, .018f, .015f, w); } turned({{.0f, .50f}, {.17f, .50f}, {.175f, .54f}, {.0f, .545f}}, 0, w, true); at({-.05f, .545f, -.03f}, [&] { turned({{.050f, 0}, {.062f, .02f}, {.050f, .09f}, {.022f, .115f}, {.020f, .15f}, {.028f, .158f}}, .003f, mat(STONE, 0x5c3f2a, 0x7a573a, .8f, 40)); }); at({.09f, .55f, .02f}, turn(40, 0, 90), [&] { rod({0, -.06f, 0}, {0, .07f, 0}, .005f, IRONM()); }); at({.06f, .545f, -.08f}, [&] { candle(.03f, .02f, false); }); });
}
#include "main.h"
