// The Bone Scribe (any world). "A skeleton at a writing desk, quill still in hand. The page is half written. It is about you."
// We have leaned over its desk. The quill has stopped in the middle of a line and the skull has come up to see who is at the door.
// On the left leaf, already dry, it has drawn us: a file of people with one light, going down a stair. The right leaf is half
// full; the ink of the last word is still wet. It sat here through the flood: the water is over its feet and has been over its desk.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
// writing: lines of a hurried hand. x along the line, y down the page (metres); returns ink 0..1
static float script(float x, float y, float w, float lead, float upto) { float l = y / lead; int j = (int)floorf(l); if (j < 0 || x < 0 || x > w * (.90f + .1f * h1(j, 3))) return 0; if (j + (x / w) > upto) return 0; float yy = (l - j - .55f) * lead; float u = x / .0052f; int wd = (int)floorf(x / .021f + h1(j, 1)); if (fr(x / .021f + h1(j, 1)) > .72f + .2f * h1(wd, j)) return 0; int c = (int)floorf(u); float a = h1(c, j), f = u - c; float h = (a > .72f ? .0052f : a < .18f ? -.0048f : .0020f); float yc = h * sinf(PI * f) * (c & 1 ? 1 : .35f) + .0008f * sinf(u * 6.3f + a * 9) - .001f * sinf(x * 40 + j); return ss(.0010f, .0004f, fabsf(yy - yc) / (1 + fabsf(h) * 260 * fabsf(cosf(PI * f)) * .6f)); }
void build() {
  camera({-.36f, 1.52f, -.86f}, {.06f, 1.00f, .20f}, 47); lamp({-.36f, 1.17f, .16f}, 0xffbd72, 3.4f, 3.4f, 1, 5); lamp({1.6f, 2.2f, -1.2f}, 0x7d9ab0, 1.0f, 6, 1, 8); look("\"near\":1.35,\"amb\":\"#2a343c\",\"ambk\":0.55,\"air\":\"#0a1014\",\"airz\":[1.9,4.2],\"airk\":0.75,\"fill\":\"#56697a\",\"fillk\":0.2,\"bg\":\"#07090b\"");
  Mat oak = mat(WOOD, 0x3f2d1e, 0x64492f, .4f, 26), bn = mat(BONE, 0xab9d7c, 0x76684a, .35f, 26), rag = mat(CLOTH, 0x322b28, 0x4a403a, .15f), lea = mat(LEATHER, 0x2c1c14, 0x4a2f1e, .35f);
  const float T = .80f, SL = 11; // desk top height, its slope toward us
  // ---- the desk
  at({0, T, .05f}, pitch(SL), [&] { for (int i = 0; i < 4; i++) { Obj &o = board({-.72f, 0, -.225f + .15f * i}, {.74f, 0, -.225f + .15f * i}, .148f, .034f, oak, {0, 0, 1}); o.paint = [](Sf &s) { float d = len2(s.p.x - .42f, s.p.z + .02f); grime(s, .8f * ss(.10f, .06f, d + .03f * ns(s.p * 20.f)), 0x0c0a0e); soak(s, .4f * ss(.0f, .5f, ns(s.p * 4.f))); }; }
    // ---- the book
    at({.02f, .017f, -.02f}, yaw(4), [&] { const float w = .225f, h = .31f; Obj &b = book(w, h, mat(PAPER, 0xbfae86, 0x927e58, .05f)); b.paint = [=](Sf &s) { v3 q = toL(s.o->T, s.p); if (q.y < .012f) return; s.al = s.al * (1 - .30f * ss(.030f, .0f, fabsf(q.x))); s.al = mix3(s.al, hex(0x5c4c34), .55f * ss(.4f, .75f, ns(V(q.x * 7, 1, q.z * 7 + 3))) + .4f * ss(.022f, .0f, fminf(w - fabsf(q.x), h * .5f - fabsf(q.z)) + .01f * ns(q * 40.f))); float y = h * .5f - .030f - q.z, k = 0; v3 ink = hex(0x1c1410);
        if (q.x > 0) { float x = q.x - .026f; k = script(x, y, .170f, .0165f, 9.42f); if (len2(x - .073f, (y - .0165f * 9.6f) * 1.4f) < .0045f + .0015f * ns(q * 300.f)) k = 1, s.wet = 1, s.gl = 60; if (y < .034f && x < .040f && x > 0) { float bx = fabsf(x - .019f), by = fabsf(y - .014f), e = fmaxf(bx, by); k = ss(.0012f, .0004f, fabsf(e - .0175f)); if (e < .017f) s.al = mix3(s.al, hex(0x7a1d16), .75f); } }
        else { float x = q.x + w - .022f; // the drawing: a stair, five figures going down it, one light
          float sx = x / .165f, sy = y / .19f; if (sx > -.02f && sx < 1.02f && sy > -.02f && sy < 1.02f) { float fr_ = fminf(fminf(sx + .015f, 1.015f - sx) * .165f, fminf(sy + .015f, 1.015f - sy) * .19f); k = ss(.0014f, .0005f, fabsf(fr_)); float st = floorf(sx * 9) / 9, lv = .50f + .42f * st; k = fmaxf(k, ss(.0016f, .0005f, fabsf(sy - lv) * .19f)); k = fmaxf(k, ss(.0014f, .0005f, fabsf(sx * 9 - roundf(sx * 9)) / 9 * .165f) * (sy > lv - .047f && sy < lv + .002f)); if (sy > lv) { float d = fr((sx + sy * .7f) * 34); k = fmaxf(k, .6f * ss(.22f, .08f, fabsf(d - .5f))); }
            for (int i = 0; i < 5; i++) { float fx = .10f + .185f * i, fy = .50f + .42f * floorf(fx * 9) / 9, hh = .25f - .018f * (i % 3); float bx = (sx - fx) * .165f, by = (fy - sy) * .19f, H_ = hh * .19f, t = by / H_; float wd = t < .72f ? .0062f - .0034f * t + .0012f * (t > .5f) : 0; float body = fabsf(bx) - wd, head_ = len2(bx - .0012f, by - H_ * .88f) - .0042f, d = fminf(t > 0 && t < .75f ? body : 9.f, head_); if (d < 0) { float ht = fr((bx + by) * 520); k = .55f + .45f * ss(.3f, .1f, fabsf(ht - .5f)); } if (i == 1) { float lx = bx - .013f, ly = by - H_ * .62f; float r = len2(lx, ly); if (r < .013f) k = ss(.0010f, .0004f, fabsf(r - .0028f)) + .8f * ss(.0008f, .0003f, fabsf(fr(atan2f(ly, lx) * 1.6f) - .5f) * r * .6f) * (r > .005f); } } }
          else if (y > .20f) k = script(x, y - .205f, .165f, .0165f, 4); }
        k = sat(k) * (.65f + .5f * ss(-.5f, .3f, ns(q * 30.f))); s.al = mix3(s.al, ink, sat(k) * .92f); }; });
    // a horn of ink, a knife for the nib
    at({.42f, .017f, .02f}, [&] { turned({{.030f, 0}, {.036f, .010f}, {.030f, .045f}, {.018f, .060f}, {.021f, .068f}}, .003f, mat(BONE, 0x3a2c22, 0x6a5540, .8f, 40)); add({0, .05f, 0}, .03f, mat(PLAIN, 0x08070a, 0x08070a, 1, 90), [](v3 p) { return cylY(p - V(0, .052f, 0), .018f, .002f); }); });
    at({.33f, .022f, -.17f}, yaw(24), [&] { board({-.05f, 0, 0}, {.05f, 0, 0}, .012f, .010f, oak, {0, 0, 1}); board({.05f, 0, 0}, {.115f, .001f, 0}, .011f, .0018f, mat(IRON, 0x8a9298, 0x6a4a34, 1, 50), {0, 0, 1}); }); });
  for (float x : {-.66f, .68f}) for (float z : {-.20f, .30f}) board({x, 0, z}, {x, T - .03f, z}, .07f, .07f, oak);
  board({-.70f, T - .09f, -.23f}, {.72f, T - .09f, -.23f}, .10f, .024f, oak, {0, 1, 0});
  at({-.36f, T + .055f, .22f}, [&] { turned({{.050f, 0}, {.052f, .008f}, {.020f, .016f}, {.016f, .05f}, {.030f, .058f}, {.032f, .064f}}, .003f, mat(BRASS, 0x7a6234, 0x3c3a2c, .8f, 26)); at({0, .06f, 0}, [&] { candle(.17f, .019f); }); });
  // ---- the scribe
  person({.17f, 0, .72f}, 12, [&] { Pose q = sit(.46f); q.lean = 10; q.bend = 22; q.nod = -20; q.turnH = 12; q.tilt = -11; q.hand[0] = own({.090f, T + .095f, .10f}); q.fing[0] = nrm(own({.02f, T + .02f, -.06f}) - q.hand[0]); q.back[0] = V(.75f, .75f, 0); q.hs[0] = GRIP; q.elb[0] = V(1, -.5f, .1f); q.hand[1] = own({.36f, T + .085f, .17f}); q.fing[1] = own({.22f, T + .05f, .04f}) - q.hand[1]; q.back[1] = V(-.1f, 1, .1f); q.hs[1] = RELAX; q.elb[1] = V(-1, -.4f, .1f); Person P = solve(q); bones(P, bn, 3, 0, true, .16f);
    v3 tipw = own({.098f, T + .042f, .012f}); v3 hp = P.wr[0] + P.Rn[0].z * .085f; quill(tipw, nrm(hp - tipw) + V(.10f, .55f, .10f), .31f, mat(PAPER, 0xe0d8c4, 0xb0a690, .1f), V(.62f, -.40f, .22f));
    // the rag of a habit: over the shoulders and down the back, eaten through
    { Obj &o = hood(P, rag, false, 0, .24f, true); auto f = o.f; float sd = NSEED; v3 C = P.cst; M3 R = P.Rc; o.f = [=](v3 p) { float d = f(p); if (d > .03f) return d; v3 b = inv(R, p - C); float eaten = ns(V(p.x * 11, p.y * 9, p.z * 11) + V(sd, 0, 0)); return fmaxf(d, fmaxf((eaten - .30f) * .05f, b.z > .02f ? .10f - fabsf(b.x) : -1.f)); }; o.k = .5f; }
    for (int i : {0, 1}) sleeve(P, i, rag, .006f, .05f, .52f);
    Coat c; c.hem = .5f; c.loose = -.012f; Obj &g = coat(P, rag, c); auto f = g.f; v3 w0 = P.wst; g.f = [=](v3 p) { return fmaxf(f(p), p.y - w0.y + .02f + .03f * ns(p * 18.f)); }; });
  // its chair back, and the shelves behind
  for (float x : {-.09f, .47f}) board({x, .3f, 1.02f}, {x + .02f, 1.36f, 1.12f}, .05f, .045f, oak);
  board({-.10f, 1.28f, 1.10f}, {.50f, 1.28f, 1.10f}, .13f, .025f, oak); board({-.10f, 1.02f, 1.08f}, {.50f, 1.02f, 1.08f}, .09f, .022f, oak);
  at({0, 0, 2.15f}, [&] { wall(8, 3.4f, .4f, mat(STONE, 0x3f4142, 0x55534e, .3f), .6f, .3f, .025f); for (int r = 0; r < 4; r++) { float y = .62f + .46f * r; board({-1.75f, y, -.20f}, {1.9f, y + .01f, -.20f}, .34f, .035f, oak, {0, 0, 1}); float x = -1.7f; for (int i = 0; x < 1.8f; i++) { float w = .035f + .05f * h1(i, r), h = .22f + .16f * h1(i, r, 2); if (h1(i, r, 3) < .82f) at({x + w * .5f, y + .018f, -.20f}, roll(h1(i, r, 5) < .16f ? -13 : (h1(i, r, 6) - .5f) * 3), [&] { Mat m = lea; float t = h1(i, r, 7); m.a = mix3(hex(0x2c2018), t < .3f ? hex(0x4a1f18) : t < .6f ? hex(0x2c3a34) : hex(0x5a4a34), .8f); m.b = m.a * 1.5f; float ww = w, hh = h; add({0, h * .5f, 0}, h * .6f + .12f, m, [=](v3 p) { return box(p - V(0, hh * .5f, 0), V(ww * .48f, hh * .5f, .11f), .008f) - .004f * ss(.012f, .004f, fabsf(fr(p.y / hh * 4) - .5f) * hh * .25f); }); }); x += w + .003f; } } });
  // the water it sits in
  add({0, .14f, 0}, 1e6f, mat(WATER, 0x0a1214, 0x121c1e, 1, 90), [](v3 p) { return p.y - .14f - .003f * ns(V(p.x * 6, 0, p.z * 9)); });
}
#include "main.h"
