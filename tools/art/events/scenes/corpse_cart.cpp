// The Corpse Cart (Drowned Kingdom). "An overturned cart of the drowned, bound for a burial that never came. One of them is still moving."
// The moment: we have just come round the corner. The nearest of the dead has got one hand out of its winding sheet and is dragging at
// the stones with it; its head is up and the wet cloth is sucked in over its open mouth. Its lantern, still alight, lies where it fell.
// (As a place, 2026-12-31: that one is 0, the cart and its load are 1. Ended: it lies flat, and two others have begun. Looted: hands lie out of the sheets with their rings gone.)
// Layout: the tumbril lies over toward us on the right, its far wheel in the air; the load has slid out down to the left and into the front.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat LINEN = mat(CLOTH, 0xa19d86, 0x73705c, .35f, 16), DEAD = mat(SKIN, 0x74827c, 0x8b958a, .55f, 22);
static void dead(v3 at_, float to, float rl, int kind, float th = .12f, bool feet = false) { laid(at_, to, rl, [&] { Pose q = stand(); q.foot[0] = V(.055f, .08f, .01f); q.foot[1] = V(-.055f, .08f, -.01f); q.hand[0] = V(-.06f, .98f, .15f); q.hand[1] = V(.05f, 1.05f, .15f); for (int i : {0, 1}) q.elb[i] = V(i ? -1 : 1, 0, .1f), q.toe[i] = V(0, -.9f, .8f); q.nod = kind == 1 ? -14 : 6; q.tilt = kind * 7 - 8; Person P = solve(q); Mat l = LINEN; float k = .8f + .13f * kind; l.a = l.a * k; l.b = l.b * k; shroud(P, l).paint = [=](Sf &s) { soak(s, .15f + .6f * ns(s.p * 2.4f)); grime(s, .5f * ss(.16f, .0f, s.p.y) + .10f); };
  if (feet) { /* the sheet was too short for this one: it ends at the shins, tied, and two bare feet stand out of it */ Obj &o = *OB.back(); auto f = o.f; o.f = [=](v3 p) { float e = .235f + .016f * ns(V(p.x * 30, 1, p.z * 30)) + .012f * sinf(p.x * 34) - p.y; float d = f(p); return smax(d, fmaxf(e, -(d + .012f) * (p.y < .30f ? 1 : -9)) > 9 ? e : e, .006f); }; for (int i : {0, 1}) { P.Rf[i] = facing(V(i ? -.28f : .20f, -.22f + .10f * i, 1), V(0, 1, 0)); bareFoot(P, i, DEAD, 1.05f); bareLeg(P, i, DEAD, -.008f); } }
  bindCords(P, ROPEM(), feet ? std::vector<float>{.285f, .60f, .93f} : std::vector<float>{.135f, .36f, .60f, .93f}); }, th); }
void build() {
  const bool ended = GONE("crawler"), looted = GONE("cart");
  camera({-.42f, 1.32f, -2.95f}, {.13f, .47f, .2f}, 46); sun({-.55f, .8f, -.62f}, .62f, 9); look("\"sun\":\"#a9c0c6\",\"sunk\":1.5,\"near\":2.6,\"amb\":\"#3d5057\",\"ambk\":0.62,\"air\":\"#33474c\",\"airz\":[4.5,12],\"airk\":0.8,\"fill\":\"#6d8c92\",\"fillk\":0.3,\"bg\":\"#4a6064\"");
  sky(0x5f787c, 0x22343a);
  flags(mat(STONE, 0x3f4745, 0x575c56, .8f, 34), .70f, .52f, .018f);
  // the street behind: a sea wall with its gate standing open on the fog, and the stair the cart came down
  at({-1.0f, 0, 3.6f}, yaw(-7), [&] { wall(14, 4.6f, .55f, mat(STONE, 0x3c4644, 0x545852, .4f), .74f, .36f, .035f, [](float x, float y) { float r = .95f; return fminf(-(len2(x + .75f, fmaxf(y - 1.55f, 0)) - r), 9.f); }).paint; { auto pf = OB.back()->paint; OB.back()->paint = [=](Sf &s) { pf(s); float w = ns(V(s.p.x * 5, s.p.y * .8f, 3)) + .4f * ns(V(s.p.x * 17, s.p.y * 2, 5)); s.al = s.al * (1 - .38f * ss(-.1f, .5f, w)); mossOn(s, .34f * ss(1.9f, .2f, s.p.y) + .1f, 0x34402c); s.al = mix3(s.al, hex(0x9aa098), .35f * ss(.05f, .0f, fabsf(s.p.y - 1.35f - .05f * ns(V(s.p.x * 3, 1, 1)))) * ss(-.2f, .3f, ns(s.p * 9.f))); soak(s, .8f * ss(1.4f, .9f, s.p.y)); }; } /* the tide's line, and what grows under it */ for (int i = 0; i < 11; i++) { float a = PI * (i + .5f) / 11; at({-.75f + cosf(a) * 1.10f, 1.55f + sinf(a) * 1.10f, -.04f}, roll(a * 180 / PI), [&] { float sd = NSEED; add({0, 0, 0}, .26f, mat(STONE, 0x4a524e, 0x62645c, .4f), [=](v3 p) { return box(p, V(.17f, .145f, .10f), .018f) - .008f * ns(p * 9.f + V(sd, 0, 0)); }); }); } });
  for (int i = 0; i < 6; i++) at({2.6f, .09f + .19f * i, 2.3f + .34f * i}, yaw(-7), [&] { float sd = NSEED; add({0, 0, 0}, 1.7f, mat(STONE, 0x434b49, 0x5a5e58, .6f), [=](v3 p) { return box(p, V(1.5f, .095f, .5f), .02f) - .010f * ns(p * 5.f + V(sd, 0, 0)) - .02f * ss(.2f, .7f, ns(V(p.x * 3 + sd, 0, 0))) * -(p.z < -.42f); }); });
  // ---- the cart: length X, floor at y .72, wheels at z +-.68. Its near wheel is off; it lies over on that axle's end
  Mat w = mat(WOOD, 0x503d29, 0x745d40, .45f, 24); const float R = .60f;
  part("cart", [&] {
  at({.92f, .10f, 1.35f}, turn(-20, -43, -4), [&] {
    for (int i = 0; i < 7; i++) board({-.85f, .72f, -.45f + .15f * i}, {.85f, .72f, -.45f + .15f * i}, .142f, .03f, w, {0, 0, 1});
    for (float x : {-.62f, 0.f, .62f}) board({x, .67f, -.56f}, {x, .67f, .56f}, .07f, .07f, w);
    for (float z : {-.52f, .52f}) { board({-1.95f, .64f, z * .80f}, {.92f, .66f, z * .92f}, .075f, .06f, w); for (float x : {-.82f, -.42f, 0.f, .42f, .82f}) board({x, .66f, z}, {x, 1.16f, z * 1.10f}, .055f, .04f, w, {1, 0, 0}); for (float y : {.84f, .98f, 1.12f}) if (!(z < 0 && y > .9f && y < 1)) board({-.88f, y, z * (1 + .2f * (y - .72f))}, {.88f, y + .01f, z * (1 + .2f * (y - .72f))}, .085f, .022f, w); }
    for (float y : {.84f, .99f, 1.12f}) board({.85f, y, -.50f}, {.85f, y, .50f}, .10f, .024f, w);
    pole({0, .60f, -.80f}, {0, .60f, .84f}, .034f, .034f, IRONM());
    at({0, .60f, .72f}, roll(12), [&] { wheel(R, w, IRONM(), 10, 6); }); });
  at({1.62f, .075f, -.10f}, turn(20, 84, 0), [&] { wheel(R, w, IRONM(), 10, 3); });
  // ---- the load
  dead({.72f, .0f, .22f}, -74, 14, 0); dead({.80f, .22f, .50f}, -100, -16, 2, .13f); dead({-1.25f, 0, 1.25f}, -62, 0, 2); dead({.55f, 0, -.62f}, 112, 20, 1, .12f, true);
  // an arm by itself, out of a slit in the sheet
  auto arm = [&](int i, v3 s, v3 e, v3 w, v3 f, v3 b, int hs) { Person Q; Q.s = 1; Q.sh[i] = s; Q.el[i] = e; Q.wr[i] = w; Q.Rn[i] = facing(f, b); Q.hs[i] = hs; Obj &h = hand(Q, i, DEAD, hs, .0010f, 0x3c3c38, hs == RELAX ? 10 : 0); auto hd = h.f; h.f = [=](v3 p) { return smin(hd(p), armD(p, Q, i, -.004f), .014f); }; h.c = toW(h.T, mix3(w, e, .4f)); h.r = .34f; bareArm(Q, i, DEAD, -.004f); Obj &c = sleeve(Q, i, LINEN, .016f, .05f, .50f); c.paint = [](Sf &q) { soak(q, .3f + .4f * ns(q.p * 3.f)); }; };
  if (ended) { arm(1, {.96f, .22f, -.54f}, {.86f, .46f, -.68f}, {.74f, .66f, -.80f}, {-.45f, .80f, -.55f}, {.3f, .5f, .8f}, CLAW); arm(0, {.33f, .40f, .50f}, {.24f, .66f, .42f}, {.10f, .86f, .36f}, {-.45f, .75f, -.35f}, {.1f, .5f, .8f}, SPREAD); arm(1, {-1.62f, .18f, .98f}, {-1.52f, .43f, .90f}, {-1.40f, .64f, .80f}, {.3f, .9f, -.4f}, {0, .4f, 1}, CLAW); }
  if (looted) { arm(1, {.97f, .21f, -.56f}, {.88f, .10f, -.82f}, {.66f, .055f, -.95f}, {-1, -.06f, -.30f}, {.05f, 1, .1f}, RELAX);
    /* the white band where a ring was; buttons that were not worth stooping for */ { v3 c = {.560f, .062f, -.982f}, ax = nrm(V(-1, -.25f, -.30f)); (void)c; (void)ax; } for (int i = 0; i < 9; i++) { v3 c = V(.42f + .50f * h1(i, 41), .028f, -1.22f + .24f * h1(i, 42)); at(c, turn(0, 14 * (h1(i, 43) - .5f), 14 * (h1(i, 44) - .5f)), [&] { add({0, 0, 0}, .024f, mat(BRASS, 0xb08c44, 0x6e5a30, .9f, 34), [](v3 p) { float r = len2(p.x, p.z); return fmaxf(cylY(p, .0165f, .0035f, .0015f), -fmaxf(fminf(len2(fabsf(p.x) - .0048f, p.z), 9) - .0020f, r - .012f)); }); }); }
    /* her sheet, slit from the neck down and turned back */ for (int k = 0; k < 2; k++) blade(V(.90f, .285f, -.70f + .20f * k), V(.62f, .270f, -.72f + .13f * k), V(.80f, .16f, -.92f + .55f * k), .004f, LINEN, .003f); }
  });
  // the one still moving: on its front, up off its chest, dragging itself at us by one arm
  part("crawler", [&] { person({-.26f, 0, -.06f}, -40, [&] { Pose q; q.pel = V(0, .14f, 0); q.lean = 84; q.bend = -50; q.nod = -56; q.turnH = -16; q.tilt = 9; q.twist = 12; for (int i : {0, 1}) q.foot[i] = V(i ? -.06f : .06f, .09f, -.80f), q.kne[i] = V(0, -1, .1f), q.toe[i] = V(0, -.4f, -1); q.hand[0] = own({-.86f, .20f, -.86f}); q.elb[0] = V(1, .9f, .1f); q.fing[0] = V(.05f, -.10f, 1); q.back[0] = V(.1f, 1, .1f); q.hand[1] = V(-.36f, .070f, .66f); q.elb[1] = V(-1, .75f, -.5f); q.fing[1] = V(-.15f, -.05f, 1); q.back[1] = V(0, 1, 0); if (ended) { q.lean = 89; q.bend = 3; q.nod = 8; q.turnH = 58; q.tilt = 0; q.twist = 4; q.pel.y = .105f; q.hand[0] = own({-.66f, .045f, -.62f}); q.elb[0] = V(1, .2f, .1f); q.hand[1] = V(-.42f, .050f, .52f); q.elb[1] = V(-1, .25f, -.3f); } Person P = solve(q); if (ended) P.hs[1] = RELAX, P.hs[0] = OPEN;
    { /* the sheet has torn away from its face: a drowned man, grey, looking at our light */ Face F; F.age = .5f; F.gaunt = .95f; F.open = ended ? 0 : .95f; F.mouth = ended ? .35f : .75f; F.brow = -.5f; F.stubble = .3f; F.nose = 1.05f; F.iris = 0xb4c0ba; F.white = 0x9aa49c; F.brows = 0x20221f; F.gaze = {.05f, -.05f}; head(P, F, DEAD); neck(P, DEAD); hair(P, 5, mat(HAIR, 0x141514, 0x2c2c26, .9f, 34), .10f); }
    bareTrunk(P, DEAD, -.006f).paint = [](Sf &s) { soak(s, .25f + .3f * ns(s.p * 3.f)); grime(s, .4f * ss(.16f, .02f, s.p.y)); };
    auto wet = [](Sf &s) { soak(s, .15f + .5f * ns(s.p * 2.4f)); grime(s, .5f * ss(.14f, .0f, s.p.y) + .1f); }; shroud(P, LINEN, .016f, 0, {.150f, .235f, .40f, .62f, .93f}, 1.45f); { /* and has gone from him to the waist: it drags after him by the cords */ Obj &o = *OB.back(); auto f = o.f; M3 Rw = P.Rw; v3 ws = P.wst; o.f = [=](v3 p) { float d = f(p); if (d > .06f) return d; v3 b = inv(Rw, p - ws); return smax(d, b.y - .035f - .022f * sinf(b.x * 26 + 1) - .020f * ns(V(b.x * 22, 1, b.z * 22)), .006f); }; o.k = .55f; o.paint = wet; } bindCords(P, ROPEM(), {.150f, .40f}, .016f, 0); bareArm(P, 1, DEAD, -.006f); hand(P, 1, DEAD, SPREAD, .0010f, 0x3c3c38);
    bareArm(P, 0, DEAD, -.006f); hand(P, 0, DEAD, CLAW, .0010f, 0x3c3c38); });
  if (ended) add({-.42f, .02f, -.30f}, .5f, mat(PLAIN, 0x1c0b0a, 0x2a100e, 1, 90), [](v3 p) { v3 q = p - V(-.44f, .018f, -.32f); float r = len2(q.x * .8f, q.z) + .06f * ns(V(q.x * 8, 1, q.z * 8)) + .02f * ns(V(q.x * 24, 1, q.z * 24)); return smax(r - .20f, fabsf(q.y) - .008f, .006f); }).k = .6f; });
  // the end of its winding band, pulled loose, trailing off the cart
  { std::vector<v3> c = {{-.40f, .26f, -.30f}, {-.24f, .10f, -.42f}, {-.05f, .024f, -.34f}, {.12f, .022f, -.10f}, {.22f, .024f, .25f}, {.30f, .06f, .45f}}; for (size_t k = 0; k + 1 < c.size(); k++) board(c[k], c[k + 1] + nrm(c[k + 1] - c[k]) * .02f, .085f, .006f, LINEN, k < 1 ? V(.4f, .2f, -1) : V(.2f, 0, -1), 1.6f).paint = [](Sf &s) { soak(s, .4f); }; }
  // the lantern, fallen on its side, its candle guttering
  at({-.90f, .092f, -.95f}, turn(28, 0, 90), [&] { at({0, .22f, 0}, [&] { lantern(1.1f, false); }); });
  at({-.88f, .085f, -.97f}, [&] { flame(.085f, 0xffe8b0, 0xe88a30, .5f); }); lamp({-.88f, .24f, -1.02f}, 0xffb060, 2.7f, 5.0f, 1, 6);
}
#include "main.h"
