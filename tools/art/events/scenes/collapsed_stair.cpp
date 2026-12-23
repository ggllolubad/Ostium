// A Collapsed Stair (any world). "The way down is choked with rubble. You can dig, or you can find another way in the dark."
// We are on the stair. The one who dug here last has left a lantern burning on the fall. The vault has come in: ribs, bosses and wall stones have slid down
// and wedged between the walls, and dust still hangs. He is still with it: an arm to the elbow, the hand a few inches from the light.
// High on the right, under a slab that has jammed, is the other way: a black gap with a cold breath in it, and a rag on its edge.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static const float RUN = .34f, RISE = .20f, W2 = 1.12f;
static float stepY(float z) { return -RISE * floorf(z / RUN); }
void build() {
  camera({-.16f, 1.22f, -.42f}, {.03f, -.02f, 1.75f}, 62); lamp({-.12f, .045f, 1.66f}, 0xffb765, 5.0f, 5.0f, 1, 5); lamp({-.40f, 1.0f, -.2f}, 0xffa858, 1.7f, 5, 1, 6); lamp({.4f, 1.6f, -2.0f}, 0x7f96a8, .55f, 7, 0); look("\"near\":2.3,\"amb\":\"#2a323a\",\"ambk\":0.55,\"air\":\"#0d1014\",\"airz\":[3.2,6.5],\"airk\":0.7,\"fill\":\"#55646f\",\"fillk\":0.2,\"bg\":\"#050506\"");
  air(1.2f, 5.0f, [](v3 p) { float a = .5f + .5f * ns(p * 1.6f) + .4f * ns(p * 4.f); return .03f * a + .07f * sat(a) * expf(-sq((p.z - 1.9f) / .6f)); });
  Mat st = mat(STONE, 0x54524c, 0x736e62, .15f), dress = mat(STONE, 0x6a665a, 0x86806e, .12f);
  // the stair, going down away from us, each tread hollowed by feet
  { Obj &o = add({0, 0, 0}, 1e6f, st, [](v3 p) { float d = 9; int i = (int)floorf(p.z / RUN); for (int k = i - 1; k <= i + 1; k++) { float y = -RISE * k, z = k * RUN; float w = .030f * expf(-sq((p.x + .05f) / .42f)) * (.7f + .6f * h1(k, 2)); v3 q = V(p.x, p.y - y + .5f + w * ss(.05f, .2f, RUN - (p.z - z) + 0), p.z - z - RUN * .5f - 1.0f); float b = box(q, V(1.3f, .5f, RUN * .5f + 1.0f), .012f); d = fminf(d, b); } return d - .0012f * ns(p * 5.f) - .0009f * ns(p * 34.f); }); o.k = .7f; o.paint = [](Sf &s) { int i = (int)floorf(s.p.z / RUN + .001f); float x = s.p.x + 1.7f * h1(i, 5), f = fabsf(fr(x / .72f) - .5f) * .72f; s.ln = fmaxf(s.ln, .8f * ss(.355f, .358f, f)); s.al = s.al * (.85f + .3f * h1(i, (int)floorf(x / .72f))); grime(s, .35f * ss(.0f, .4f, ns(s.p * 3.f))); }; }
  // the walls of the shaft; the right one has shed its face
  at({-W2, -4, 0}, yaw(-90), [&] { wall(14, 8, .5f, st, .56f, .27f, .03f); }); at({W2, -4, 1.0f}, yaw(90), [&] { wall(14, 8, .5f, st, .56f, .27f, .045f); });
  // what is left of the vault: two ribs still up, the third broken off in the air
  for (int k = 0; k < 3; k++) one([&] { float z = .35f + .95f * k; int n = 9; for (int i = 0; i < n; i++) { if (k == 1 && i > 5) continue; if (k == 2 && i > 2) continue; float a = PI * (i + .5f) / n; at({cosf(PI - a) * W2 * 1.0f, 1.25f - .42f * k + sinf(a) * .95f, z}, roll((PI - a) * 180 / PI), [&] { float sd = NSEED; add({0, 0, 0}, .28f, dress, [=](v3 p) { float d = box(p, V(.095f, .205f, .10f), .014f); d = smax(d, -(len2(p.x + .11f, fabsf(p.z) - .11f) - .045f), .01f); return d - .006f * ns(p * 11.f + V(sd, 0, 0)); }); }); } });
  // ---- the fall. A bed of small stuff, then the big pieces laid by hand so they lean on each other
  ground(mat(STONE, 0x4c4942, 0x6b6558, .1f), [](float x, float z) { float t = (z - 1.05f) / 1.5f; float h = -3.5f + 4.05f * ss(-.25f, 1.0f, t) - .50f * ss(.2f, 1.0f, x) * ss(.5f, 1, t); Vo c = voro(V(x * 8, 0, z * 8)); return h + .05f * ns(V(x * 3, 0, z * 3)) + .055f * sqrtf(fmaxf(.5f - c.a, 0)) ; }, .5f).paint = [](Sf &s) { Vo c = voro(V(s.p.x * 8, 0, s.p.z * 8)); s.ln = fmaxf(s.ln, .8f * ss(.10f, .03f, c.b - c.a)); s.al = s.al * (.7f + .6f * c.r); };
  auto block = [&](v3 c, M3 R, v3 b, Mat m, float chip = 1) { at(c, R, [&] { float sd = NSEED; add({0, 0, 0}, len(b) + .03f, m, [=](v3 p) { float d = box(p, b, .012f); float s = fminf(b.x, fminf(b.y, b.z)); d = smax(d, dot(p, nrm(V(.7f * (h1((int)sd) > .5f ? 1 : -1), .6f, .4f))) - len(V(b.x * .7f, b.y * .6f, b.z * .4f)) * (1.08f - .16f * chip * h1((int)sd, 2)), .008f); d = smax(d, dot(p, nrm(V(-.5f, .7f, -.6f))) - len(V(b.x * .5f, b.y * .7f, b.z * .6f)) * (1.06f - .2f * chip * h1((int)sd, 3)), .008f); return d - .02f * s * ns(p * (1.6f / s) + V(sd, 0, 0)) - .006f * ns(p * 20.f); }); }); };
  block({.42f, .62f, 2.32f}, turn(-12, -34, -24), {.62f, .10f, .42f}, dress);                                   // the slab that jammed, roof of the gap
  block({-.55f, -.02f, 1.98f}, turn(26, 14, 18), {.36f, .17f, .20f}, st); block({-.80f, .42f, 2.20f}, turn(-30, 20, -34), {.30f, .16f, .18f}, dress); block({-.25f, .46f, 2.30f}, turn(12, -18, 38), {.33f, .15f, .19f}, st);
  block({.10f, -.22f, 1.80f}, turn(-18, 8, -9), {.40f, .16f, .22f}, dress); block({.78f, -.30f, 1.86f}, turn(38, 12, 28), {.30f, .19f, .17f}, st); block({-.16f, -.48f, 1.52f}, turn(8, -10, 6), {.24f, .12f, .15f}, st); block({.52f, -.56f, 1.50f}, turn(-40, 4, -14), {.22f, .11f, .14f}, dress); block({.98f, .18f, 2.2f}, turn(10, 30, 70), {.34f, .13f, .16f}, st);
  block({-.92f, -.42f, 1.55f}, turn(60, 10, 5), {.24f, .14f, .16f}, st); block({.28f, -.42f, 1.24f}, turn(25, 0, 12), {.10f, .06f, .08f}, st); block({-.42f, .10f, .20f}, turn(70, 0, 0), {.07f, .04f, .05f}, st); block({.62f, .06f, .12f}, turn(20, 0, 8), {.09f, .05f, .06f}, dress);
  // a boss from the crown of the vault, its carved face looking up at what it fell from
  at({.40f, -.12f, 1.44f}, turn(-24, 50, 16), [&] { add({0, 0, -.02f}, .22f, dress, [](v3 p) { float d = box(p - V(.015f, -.01f, .05f), V(.165f, .175f, .065f), .008f); d = smax(d, dot(p, nrm(V(.8f, .9f, .1f))) - .150f, .006f); d = smax(d, dot(p, nrm(V(-.9f, -.5f, .2f))) - .158f, .006f); d = smax(d, dot(p, nrm(V(.5f, -1, .15f))) - .165f, .006f); return d - .007f * ns(p * 14.f) - .003f * ns(p * 40.f); }); Person P; P.s = .92f; P.hd = V(0, 0, .02f); P.Rh = facing(V(0, 0, -1)); P.Rc = P.Rh; P.nck = P.hd - V(0, .14f, 0); Face F; F.open = 0; F.age = .2f; F.stubble = 0; F.brow = .3f; F.ears = false; head(P, F, dress); });
  at({.60f, -.02f, 1.90f}, [&] { rubble(16, .24f, .22f, .17f, dress, 21); }); // what lies on the rest of him
  // the timbers they had shored it with
  board({-.95f, -.62f, 1.30f}, {.10f, .98f, 2.10f}, .13f, .11f, OLDWOOD()); board({.05f, -.78f, 1.22f}, {.98f, .30f, 1.95f}, .12f, .10f, OLDWOOD());
  // ---- the one who dug here
  { Person P; P.s = 1; Mat sk = mat(SKIN, 0x7d7468, 0x94897a, .2f), wool = mat(CLOTH, 0x4a3f36, 0x332c27, .05f); P.wr[0] = V(.135f, .000f, 1.60f); P.el[0] = V(.37f, .075f, 1.72f); P.sh[0] = V(.60f, .10f, 1.92f); P.Rn[0] = facing(V(-1, -.12f, -.30f), V(-.05f, 1, -.25f)); P.hs[0] = RELAX; bareArm(P, 0, sk, -.003f); hand(P, 0, sk, RELAX, .0004f, 0x5a5044, 8).paint; sleeve(P, 0, wool, .016f, .03f, .74f).paint = [](Sf &s) { grime(s, .7f, 0x8a8474); bloodOn(s, .50f * ss(.30f, .46f, s.p.x)); }; }
  at({-.10f, stepY(.60f) + .036f, .60f}, turn(30, 0, 84), [&] { turned({{.0f, 0}, {.030f, .003f}, {.036f, .045f}, {.034f, .075f}, {.038f, .085f}}, .0025f, mat(IRON, 0x767c7e, 0x5c4030, 1, 40)); });
  // the rag on the edge of the gap: somebody went through
  { Obj &o = add({.12f, .40f, 1.90f}, .24f, mat(CLOTH, 0x6a2a24, 0x44201c, .05f), [](v3 p) { v3 q = p - V(.12f, .52f, 1.92f); float y = -q.y, f = .018f * sinf(q.x * 46 + 9 * y) * sat(y * 8); return fmaxf(fabsf(q.z + .02f - f + .10f * y) - .0035f, fmaxf(fabsf(q.x - .02f * sinf(y * 20)) - .055f + .10f * y + .010f * ns(V(q.x * 40, y * 40, 0)), fmaxf(-y, y - .20f + .03f * ns(V(q.x * 60, 0, 0))))); }); o.k = .5f; }
  // ---- the lantern
  at({-.12f, -.045f + .345f, 1.70f}, turn(20, 0, 3), [&] { lantern(1.0f, true); });
}
#include "main.h"
