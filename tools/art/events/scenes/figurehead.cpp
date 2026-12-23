// The Weeping Figurehead (Icebound Fleet). "A ship's figurehead, a woman carved in oak. She is crying real tears, and they freeze."
// We stand on the ice under the bow and look up at her. The ship lies away from us to the right; she leans out from its stem under the
// bowsprit, larger than life, hands crossed on her breast, lids lowered. Her tears run as ice, hang from her chin and wrists, and lie
// below her as pearls. The rest of the fleet stands dead in the white behind.
#include "kit.h"
#include "build.h"
#include "people.h"
static float stemX(float y) { return .55f - .62f * ss(.2f, 3.2f, y) - .10f * y + .28f * sq(fmaxf(1.2f - y, 0)); }
static float halfB(float x, float y) { float t = fmaxf(x, 0); return (.35f + .62f * ss(0, 2.6f, y)) * (1 - expf(-t * 1.25f)) * 1.5f + .02f; }
static float iceH(float x, float z) { Vo c = voro(V(x * .55f, 0, z * .55f)); float e = c.b - c.a; return .035f * ns(V(x * .7f, 1, z * .7f)) + .05f * (c.r - .5f) * ss(0, .1f, e) - .03f * ss(.05f, .0f, e) + .16f * expf(-sq((x - .9f) / .9f) - sq((z - .4f) / .7f)) + .006f * ns(V(x * 6, 2, z * 6)); }
void build() {
  camera({-.95f, .86f, -3.5f}, {-.20f, 1.05f, 0}, 42.5f); sun({-.80f, .36f, -.50f}, 1.05f, 12); look("\"sun\":\"#e8ecec\",\"sunk\":1.45,\"near\":3.6,\"amb\":\"#55666f\",\"ambk\":0.5,\"air\":\"#aebcc2\",\"airz\":[7,24],\"airk\":0.92,\"fill\":\"#8ea2ac\",\"vig\":0.42"); lamp({1.5f, .3f, -2.2f}, 0xa8c0cc, .42f, 6, 0); sky(0xaab6ba, 0x5f6d74, .2f);
  // the ice: heaved plates, snow in the lee of them
  ground(mat(SNOW, 0x9fb2ba, 0xc4d0d3, .5f, 40), iceH, .6f);
  for (int i = 0; i < 9; i++) at({-3.4f + 1.1f * i + .5f * h1(i, 3), -.02f, 2.2f + 2.5f * h1(i, 4)}, turn(360 * h1(i, 1), 18 * h1(i, 5), 30 * (h1(i, 2) - .3f)), [&] { float sd = NSEED; add({0, 0, 0}, .75f, mat(SNOW, 0x86a2ae, 0xb4c6cc, .8f, 40), [=](v3 p) { return smax(box(p, V(.5f, .11f, .36f), .02f), dot(p, nrm(V(.8f, .2f, .6f))) - .36f, .01f) - .02f * ns(p * 5.f + V(sd, 0, 0)); }); });
  // ---- the ship. Its own space: X aft, Y up, Z to its starboard... turned so that the bow comes at us and to the left
  Mat hullw = mat(WOOD, 0x4a3a2a, 0x6a543c, .25f, 20), dark = mat(WOOD, 0x3a2e22, 0x54432f, .25f, 20), oak = mat(WOOD, 0x6e5233, 0x96744a, .3f, 22, .8f);
  at({.42f, -.42f, .25f}, yaw(42), [&] {
    Obj &h = add({3.2f, 1.6f, 0}, 4.6f, hullw, [](v3 p) { float x = p.x - stemX(p.y); float w = halfB(x, p.y), d = (fabsf(p.z) - w) * .72f; d = smax(d, -x * .9f - .02f, .06f); d = fmaxf(d, p.y - 3.05f - .02f * p.x); float v = (p.y - .06f * p.x + .10f * ss(0, 2, x)) / .235f, f = fr(v); d += -.012f * (f - .5f) + .012f * ss(.05f, 0, fminf(f, 1 - f)) - .004f * ns(V(p.x * 2, p.y * 9, p.z * 2)); return d; });
    h.k = .7f; h.tex = [](v3 p) { float v = (p.y - .06f * p.x + .10f * ss(0, 2, p.x - stemX(p.y))) / .235f; return V(p.x + 5 * h1((int)floorf(v), 5), v * .235f, .02f * floorf(v)); };
    h.paint = [](Sf &s) { v3 p = toL(s.o->T, s.p); float v = (p.y - .06f * p.x + .10f * ss(0, 2, p.x - stemX(p.y))) / .235f; int j = (int)floorf(v); float f = v - j; s.al = s.al * (.82f + .36f * h1(j, 4)); s.ln = fmaxf(s.ln, .85f * ss(.05f, .02f, fminf(f, 1 - f))); float bx = p.x + 1.7f * h1(j, 8), bf = fabsf(bx - 1.9f * roundf(bx / 1.9f)); s.ln = fmaxf(s.ln, .8f * ss(.008f, .003f, bf)); float tx = fr(p.x / .42f + .5f * (j & 1)) * .42f - .21f, ty = fabsf(f - .5f) * .235f - .06f; float n = len2(tx, ty); s.ln = fmaxf(s.ln, .7f * ss(.004f, .001f, fabsf(n - .013f))); frostOn(s, .30f + .45f * ss(1.0f, .1f, p.y)); };
    // the stem post: one great curved timber down the leading edge, with the head knee that carries her
    for (int i = 0; i < 12; i++) { float a = 3.15f * i / 12, b = 3.15f * (i + 1) / 12; one([&] { board(V(stemX(a) - .06f, a, 0), V(stemX(b) - .06f, b + .02f, 0), .26f, .20f, dark, {-1, 0, 0}, .5f).paint = [](Sf &s) { frostOn(s, .35f); }; }); }
    // rail and bowsprit
    for (float z : {-1.f, 1.f}) for (int i = 0; i < 6; i++) { float a = .55f * i, b = a + .56f; board(V(stemX(3.05f) + a, 3.08f + .02f * a, z * (halfB(a, 3.05f) + .02f)), V(stemX(3.05f) + b, 3.08f + .02f * b, z * (halfB(b, 3.05f) + .02f)), .12f, .16f, dark, {0, 0, 1}, .5f).paint = [](Sf &s) { frostOn(s, .55f); }; }
    pole({1.2f, 2.95f, 0}, {-3.2f, 4.05f, 0}, .17f, .11f, dark).paint = [](Sf &s) { frostOn(s, .5f); };
    chain(hang_({-1.5f, 3.42f, -.02f}, {stemX(2.2f) + .1f, 2.45f, -.3f}, .12f), .016f);
    icicles({.9f, 2.86f, -.1f}, {-2.2f, 3.66f, -.1f}, 16, .42f, .020f, 4); icicles({.0f, 2.98f, -.32f}, {1.9f, 3.0f, -1.12f}, 15, .34f, .018f, 7);
    // ---- her. She faces along the ship's way (-X): bigger than life
    const float S = 1.42f; at({-.36f, .40f, 0}, facing(V(-1, 0, 0)), [&] { Pose q = stand(); q.s = S; q.pel = V(0, 1.10f, .02f); q.lean = 15; q.bend = -10; q.nod = 20; q.turnH = 14; q.tilt = -4; Person P0 = solve(q); q.hand[0] = P0.cst + mul(P0.Rc, V(-.030f, .020f, .190f)) * S; q.hand[1] = P0.cst + mul(P0.Rc, V(.030f, .055f, .205f)) * S; q.fing[0] = mul(P0.Rc, V(-.86f, .50f, -.22f)); q.fing[1] = mul(P0.Rc, V(.86f, .50f, -.25f)); q.back[0] = mul(P0.Rc, V(-.15f, .25f, 1)); q.back[1] = mul(P0.Rc, V(.15f, .25f, 1)); q.hs[0] = q.hs[1] = RELAX; q.elb[0] = V(1, -1.0f, .05f); q.elb[1] = V(-1, -1.0f, .05f); for (int i : {0, 1}) q.foot[i] = V(i ? -.06f : .06f, .52f, -.95f), q.kne[i] = V(0, .1f, 1); Person P = solve(q);
      Face F; F.age = .22f; F.open = .16f; F.brow = -.8f; F.gaunt = .15f; F.stubble = 0; F.nose = .8f; F.jaw = .8f; F.fem = 1; F.wide = .97f; F.brows = 0x4a3420; F.smile = -.25f; Mat sk = oak; sk.k = WOOD;
      auto old = [](Sf &s) { frostOn(s, .15f); };
      { Obj &h = head(P, F, sk); auto pf = h.paint; h.paint = [=](Sf &s) { pf(s); s.al = s.al * .97f; frostOn(s, .06f); }; }
      { Obj &n = neck(P, sk); n.tex = [](v3 p) { return V(p.y, p.x, p.z); }; }
      Coat c; c.hem = .86f; c.bust = .85f; c.belt = 1; c.fold_ = .020f; c.loose = .012f; c.rag = false; c.n = 10; c.flare = .02f; Obj &g = coat(P, oak, c); g.paint = old; g.tex = [](v3 p) { return V(p.y, p.x, p.z * .6f); };
      for (int i : {0, 1}) { sleeve(P, i, oak, .010f, .05f, .88f).paint = old; Obj &hd = hand(P, i, sk, RELAX, .0004f, 0x7a5c3a, 14); hd.id += 0; }
      hair(P, 2, mat(HAIR, 0x54391f, 0x7d5c36, .3f, 22), .30f);
      // tears: from each lid down the cheek, off the chin and jaw, and off her hands
      Mat ice = mat(PLAIN, 0xbcd6e0, 0xecf4f4, 1, 60); auto fp = [&](float x, float y, float z) { return P.hd + mul(P.Rh, V(x, y, z)) * S; };
      one([&] { for (float x : {1.f, -1.f}) { std::vector<v3> t = {fp(.030f * x, -.0005f, .0885f), fp(.032f * x, -.018f, .0790f), fp(.035f * x, -.040f, .0740f), fp(.034f * x, -.062f, .0670f), fp(.029f * x, -.086f, .0640f)}; for (size_t k = 0; k + 1 < t.size(); k++) { v3 a = t[k], b = t[k + 1]; float r = .0062f + .0014f * k; add((a + b) * .5f, .05f, ice, [=](v3 p) { return cone(p, a, b, r, r + .0011f) - .0008f * sinf(p.y * 300); }); } } });
      icicles(fp(-.012f, -.108f, .078f), fp(.014f, -.108f, .078f), 4, .26f, .011f, 3, ice); icicles(fp(-.040f, -.080f, .040f), fp(-.026f, -.096f, .062f), 3, .10f, .007f, 5, ice); { v3 u = V(0, -.050f, .012f) * S; icicles(mix3(P.el[0], P.wr[0], .20f) + u, mix3(P.el[0], P.wr[0], .80f) + u, 6, .17f, .010f, 6, ice); }
    });
  });
  // the tears that fell
  for (int i = 0; i < 54; i++) { float a = 6.28f * h1(i, 1), r = .62f * powf(h1(i, 2), .8f), R = .015f + .020f * sq(h1(i, 3)), x = -.46f + cosf(a) * r * 1.1f, z = -.40f + sinf(a) * r * .8f; pebble({x, iceH(x, z) + R * .75f, z}, R, mat(PLAIN, 0xc9d4d4, 0xf0f2ec, 1, 40), .92f); }
  // the rest of the fleet, dead in the white
  for (int k = 0; k < 4; k++) { float x = -9.f + 5.2f * k, z = 15 + 4 * h1(k, 9); at({x, 0, z}, turn(25 * k - 30, 0, 6 * (h1(k, 5) - .5f) * 2), [&] { add({0, 1, 0}, 4.2f, dark, [](v3 p) { return smax(ell(p - V(0, 1.6f, 0), V(3.8f, 2.2f, 1.2f)), p.y - 1.9f - .05f * sq(p.x), .05f); }); for (float m : {-1.6f, .9f}) { pole({m, 1.5f, 0}, {m + .1f, 7.2f - m, 0}, .11f, .05f, dark); pole({m - 1.3f, 5.0f, 0}, {m + 1.4f, 5.2f, .2f}, .05f, .04f, dark); for (int i = -2; i <= 2; i++) if (i) rod({m + .05f, 6.6f - m, 0}, {m + i * .7f, 1.9f, .6f}, .012f, dark); } }); }
}
#include "main.h"
