// The Tide Shrine (Drowned Kingdom). "A shrine to a sea-saint, its offering bowl brimming with black water."
// We have come up to the step. She was cut from one block with the bowl in her arms, held out to whoever kneels; twice a day the tide has
// been over her head, and it has taken half her face. The bowl is full to the lip with black water that does not belong to any tide.
// It has begun to run over, in threads, down her robe and off the step toward our feet. What people left her lies all round.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
void build() {
  camera({-.52f, 1.74f, -1.80f}, {.05f, 1.07f, .25f}, 49); sun({-.62f, .72f, -.62f}, 1.35f, 9); lamp({.52f, .60f, -.12f}, 0xffb468, 2.6f, 2.8f, 1, 5); lamp({-.62f, 1.78f, -.95f}, 0xa9ccc8, 1.5f, 2.6f, 1, 7); look("\"sun\":\"#a9c8c8\",\"sunk\":1.3,\"near\":1.9,\"amb\":\"#30454a\",\"ambk\":0.55,\"air\":\"#142629\",\"airz\":[2.4,5.5],\"airk\":0.7,\"fill\":\"#5f8488\",\"fillk\":0.25,\"bg\":\"#081012\",\"sheen\":0.75");
  Mat st = mat(STONE, 0x4a5552, 0x6b7268, .45f, 26), sa = mat(STONE, 0x6f776c, 0x8f9382, .4f, 24), blk = mat(PLAIN, 0x050608, 0x0a0b10, 1, 120);
  auto tide = [](Sf &s) { float y = s.p.y + .10f * ns(s.p * 3.f); barnacleOn(s, .75f * ss(.95f, .55f, y) * ss(-.4f, .4f, ns(s.p * 3.f))); mossOn(s, .15f + .5f * ss(.9f, .3f, y), 0x2f4030); s.al = s.al * mixf(1, .78f, ss(1.5f, 1.2f, y)); };
  // the wall, the niche with its shell hood, and the step
  at({.05f, 0, .35f}, [&] { Obj &w = wall(8, 4.6f, .7f, st, .62f, .32f, .028f, [](float x, float y) { return -fmaxf(len2(x, fmaxf(y - 1.62f, 0)) - .56f, .30f - y); }); auto pf = w.paint; w.paint = [=](Sf &s) { pf(s); tide(s); };
    Obj &n = add({0, 1.3f, .28f}, 1.9f, st, [](v3 p) { float r = len2(p.x, p.z), a = atan2f(p.x, p.z), y = p.y - 1.62f; float d = y < 0 ? .56f - r : .56f - len(V(p.x, y, p.z)); if (y > 0) { float b = atan2f(p.x, y); d += .026f * fold(b * 3.2f) * ss(.05f, .2f, y); } else d += .004f * ns(p * 6.f); (void)a; return fmaxf(fmaxf(d, len(V(p.x, fmaxf(y, 0), p.z)) - .75f), -.10f - p.z); }); n.paint = tide; n.k = .7f;
    for (int i = 0; i < 9; i++) { float a = PI * (i + .5f) / 9; at({cosf(a) * .68f, 1.62f + sinf(a) * .68f, -.05f}, roll(a * 180 / PI), [&] { float sd = NSEED; add({0, 0, 0}, .24f, st, [=](v3 p) { return box(p, V(.115f, .118f, .10f), .014f) - .008f * ns(p * 10.f + V(sd, 0, 0)); }).paint = tide; }); } });
  add({.05f, .30f, .05f}, 1.2f, st, [](v3 p) { return box(p - V(.05f, .26f, .16f), V(.92f, .09f, .46f), .02f) - .010f * ns(p * 6.f) - .005f * ns(p * 22.f); }).paint = tide;
  // ---- the saint, all of one stone
  person({.05f, .35f, .48f}, -8, [&] { Pose q = stand(); q.s = .92f; q.pel.y = .86f; q.lean = 2; q.bend = 7; q.nod = 16; q.tilt = 6; q.turnH = 6; for (int i : {0, 1}) { float x = i ? -1 : 1; q.hand[i] = V(.155f * x, .865f, .36f); q.elb[i] = V(.75f * x, -1, -.1f); q.fing[i] = V(-.55f * x, -.25f, .8f); q.back[i] = V(.75f * x, -.6f, .1f); q.hs[i] = RELAX; } Person P = solve(q);
    Face F; F.age = .15f; F.open = .12f; F.brow = -.6f; F.stubble = 0; F.gaunt = .2f; F.ears = false; F.nose = .8f; F.jaw = .8f; F.brows = 0x6a7068;
    Obj &h = head(P, F, sa); auto f = h.f; v3 hc = P.hd; M3 R = P.Rh; h.f = [=](v3 p) { v3 q = inv(R, p - hc); float d = f(p); float k = ss(-.012f, .030f, -q.x + .02f * ns(q * 22.f)); float worn_ = ell(q - V(-.01f, -.015f, -.006f), V(.066f, .100f, .078f)) - .005f * ns(q * 28.f) - .003f * ns(q * 60.f); return q.z > -.02f ? mixf(d, fmaxf(d, worn_), k) : d; }; h.k = .6f; auto hp = h.paint; h.paint = [=](Sf &s) { float l = s.ln; hp(s); v3 q = inv(R, s.q - hc); if (q.x < -.004f) s.ln = l; mossOn(s, .18f, 0x34463a); };
    Coat c; c.hem = .97f; c.loose = .02f; c.belt = 1; c.fold_ = .022f; c.n = 9; c.bust = .85f; c.rag = false; coat(P, sa, c).paint = tide;
    { Obj &o = hood(P, sa, true, -.018f, .20f); o.paint = tide; } for (int i : {0, 1}) { sleeve(P, i, sa, .018f, .07f, .86f).paint = tide; hand(P, i, sa, RELAX, 0, 0x7f8576).paint = tide; }
    // a halo that was once gilded: rays cut in a disc behind her head
    at(P.hd - P.Rh.z * .07f + V(0, .02f, 0), P.Rh, [&] { add({0, 0, -.03f}, .24f, sa, [](v3 p) { float r = len2(p.x, p.y), a = atan2f(p.x, p.y); float d = fmaxf(fabsf(p.z + .03f) - .012f - .004f * cosf(a * 22), r - .200f - .010f * cosf(a * 22)); return fmaxf(d, -fmaxf(fabsf(a - 1.9f) - .33f + .05f * ns(p * 30.f), .14f - r)); }).paint = [](Sf &s) { float g = ss(.0f, .5f, ns(s.p * 7.f)); s.al = mix3(s.al, hex(0x9c7c38), .75f * g); s.wet = fmaxf(s.wet, .8f * g); }; }); });
  // ---- the bowl in her arms, brimming, and the threads that run from it
  const v3 B = {-.005f, 1.255f, .05f}; const float BR = .235f;
  at(B, [&] { Obj &b = turned({{.04f, -.135f}, {.075f, -.13f}, {.075f, -.115f}, {.15f, -.085f}, {.215f, -.035f}, {BR, .0f}, {BR + .004f, .012f}}, .010f, sa); b.paint = [](Sf &s) { float a = atan2f(s.q.z, s.q.x); s.ln = fmaxf(s.ln, .5f * ss(.10f, .04f, fabsf(fabsf(fr(a * 3.5f) - .5f) - .18f)) * (s.q.y < -.02f && s.q.y > -.09f)); soak(s, .5f); };
    Obj &w = add({0, .010f, 0}, BR + .01f, mat(WATER, 0x030406, 0x07080c, 1, 140), [=](v3 p) { float r = len2(p.x, p.z); return fmaxf(fabsf(p.y - .016f + .010f * ss(BR - .03f, BR + .006f, r)) - .002f, r - BR - .004f); }); w.paint = [](Sf &s) { s.mirror = .12f + .6f * s.mirror; }; });
  one([&] { struct T { float a, l, r; }; for (T t : {T{-1.35f, .52f, .011f}, T{-1.75f, .80f, .008f}, T{-2.25f, .30f, .009f}, T{-1.05f, .22f, .007f}, T{-.72f, .60f, .008f}}) { v3 p0 = B + V(cosf(t.a) * (BR + .008f), .012f, sinf(t.a) * (BR + .008f)), p1 = B + V(cosf(t.a) * (BR - .02f), -.055f, sinf(t.a) * (BR - .02f)), p2 = B + V(cosf(t.a) * .13f, -.115f, sinf(t.a) * .13f); p2 = p1 + V(0, -.02f, 0); v3 p3 = p2 - V(0, t.l, 0); float R = t.r, sd = NSEED; add((p0 + p3) * .5f, t.l * .5f + .12f, blk, [=](v3 p) { float d = cone(p, p0, p1, R * 1.7f, R * 1.3f); d = smin(d, cone(p, p1, p2, R * 1.3f, R), R); float h; float e = coneT(p, p2, p3, R, R * .45f, h); e -= .30f * R * ns(V(h * t.l * 22, sd, 0)) + .5f * R * ss(.85f, 1, h); d = smin(d, e, R); return smin(d, ell(p - p3, V(R * .9f, R * 1.7f, R * .9f)), R * .5f); }); } });
  // what has already run down: a black tongue over the step
  add({-.05f, .355f, -.15f}, .6f, blk, [](v3 p) { v3 q = p - V(-.06f, .352f, -.10f); float r = len2(q.x * .9f, q.z * 1.1f) + .05f * ns(V(q.x * 9, 1, q.z * 9)) + .02f * ns(V(q.x * 26, 1, q.z * 26)); float d = smax(r - .22f, fabsf(q.y) - .006f, .006f); float e = cone(p, V(-.12f, .345f, -.28f), V(-.15f, .20f, -.318f), .016f, .010f); e = fminf(e, cone(p, V(.03f, .345f, -.28f), V(.03f, .25f, -.318f), .012f, .007f)); return smin(d, e, .02f); }).k = .7f;
  // ---- offerings
  at({.52f, .35f, -.10f}, [&] { candle(.13f, .026f); }); at({.62f, .35f, -.02f}, [&] { candle(.07f, .022f, false); }); at({.44f, .35f, -.02f}, [&] { candle(.045f, .024f, false); }); at({-.58f, .35f, .02f}, [&] { candle(.09f, .024f, false); });
  at({.33f, .352f, -.20f}, turn(-10, -68, 12), [&] { scallop(.075f); }); at({-.40f, .352f, -.12f}, turn(20, -60, -8), [&] { scallop(.09f); }); at({-.62f, .352f, -.16f}, turn(40, -72, 20), [&] { scallop(.06f, mat(BONE, 0x9d8f84, 0x6c5a5a, .3f)); });
  at({.20f, .353f, -.19f}, [&] { coins(6, .05f, .008f, 3, .012f, mat(IRON, 0x5d6a60, 0x3e4a3c, .8f)); });
  // a votive ship, a hand long, left by somebody who came home
  at({-.46f, .37f, .06f}, turn(24, 0, 8), [&] { Mat w = mat(WOOD, 0x5a4530, 0x7a6244, .3f); add({0, .03f, 0}, .16f, w, [](v3 p) { float t = p.x / .13f; float e = ell(V(p.x, p.y - .045f - .02f * t * t, p.z), V(.135f, .05f, .036f)); return smax(e, p.y - .045f - .03f * t * t, .003f); }); for (float x : {-.04f, .045f}) { rod({x, .04f, 0}, {x, .20f, 0}, .0035f, w); rod({x, .155f, -.045f}, {x, .155f, .045f}, .0028f, w); add({x, .11f, 0}, .07f, mat(CLOTH, 0x8e8a74, 0x67634f), [=](v3 p) { float b = .014f * (1 - sq((p.y - .11f) / .05f)); return fmaxf(fabsf(p.x - x - b) - .0012f, fmaxf(fabsf(p.z) - .040f, fabsf(p.y - .110f) - .042f)) * .8f; }); } });
  for (int i = 0; i < 7; i++) if (i != 3 && i != 4) weed({-1.1f + .33f * i + .1f * h1(i, 2), i & 1 ? 1.95f : 2.25f, .28f}, .35f + .4f * h1(i, 3), .035f);
  // the wet floor
  add({0, .06f, 0}, 1e6f, mat(WATER, 0x0a1416, 0x122022, 1, 90), [](v3 p) { return p.y - .06f - .003f * ns(V(p.x * 6, 0, p.z * 9)); });
}
#include "main.h"
