// The Abbess's Confessional (Drowned Kingdom). "A confessional booth. Behind the grille, a woman's voice offers absolution, for a price."
// We kneel where the penitent kneels, our face a hand from the lattice. She has come right up to it on the other side: a drowned abbess
// in her wimple, eyes on us, her lips at the holes; three of her fingers are already through, crooked for the coin. The last sinner's
// money lies on the sill. One candle on our side; behind her there is only green water-dark.
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat DARKOAK() { return mat(WOOD, 0x3a2618, 0x5c4028, .45f, 26); }
void build() {
  camera({-.44f, 1.29f, -.98f}, {.035f, 1.185f, 0}, 42); lamp({-.36f, 1.17f, -.40f}, 0xffb469, 3.0f, 3.0f, 1, 5); lamp({.55f, 1.65f, .75f}, 0x7fc0ae, 1.7f, 2.6f, 1, 7); lamp({-.9f, 2.2f, -1.6f}, 0x8aa0a8, .45f, 5, 0); look("\"near\":1.15,\"amb\":\"#26343a\",\"ambk\":0.5,\"air\":\"#0c1a1a\",\"airz\":[1.7,3.6],\"airk\":0.85,\"fill\":\"#4f6a70\",\"fillk\":0.16,\"bg\":\"#060a0a\",\"sheen\":0.7");
  Mat oak = DARKOAK(), skin = mat(SKIN, 0x8b9d92, 0xa9b4a2, .7f, 24), lin = mat(CLOTH, 0xbcbca4, 0x8d917c, .3f, 16), veil = mat(CLOTH, 0x1c2222, 0x2b3230, .3f, 16);
  const float X = .05f, Y = 1.22f, HW = .27f, HH = .30f; // the opening: a pointed window with the lattice in it
  auto win = [=](float x, float y, float g) { float ax = fabsf(x - X) + g, yy = y - Y; float r = .50f; float arch = yy > .06f ? len2(ax + r - HW, yy - .06f) - r : ax - HW; return fmaxf(arch, -(yy + HH) + g); };
  // the booth's front: framed panels, a carved moulding round the window
  { float sd = NSEED; Obj &o = add({0, 1.3f, .02f}, 2.0f, oak, [=](v3 p) { float d = fabsf(p.z - .025f) - .025f; float w = win(p.x, p.y, 0); if (d < .1f) { float m = fabsf(w - .035f); d -= .018f * ss(.034f, .020f, m) - .010f * ss(.010f, .004f, m) + .012f * ss(.012f, .006f, fabsf(w - .085f)); d -= .002f * ns(p * 14.f + V(sd, 0, 0)); float lx = fr((p.x + 5 - X) / .235f); d += .006f * ss(.03f, .01f, fminf(lx, 1 - lx)) * ss(.10f, .13f, w); } return fmaxf(d, -w); }); o.tex = [](v3 p) { return V(p.y, p.x, p.z); }; o.k = .7f; o.paint = [=](Sf &s) { float w = win(s.p.x, s.p.y, 0); grime(s, .5f * ss(.05f, .0f, fabsf(w - .06f))); float nk = ns(V(s.p.x * 60, s.p.y * 8, 1)); (void)nk; }; }
  // blind tracery in the spandrels: a row of carved quatrefoils over the head, and pinnacled shafts each side
  for (int k = 0; k < 2; k++) { float x = X + (k ? -.46f : .46f); one([&] { pole({x, .3f, -.02f}, {x, 1.85f, -.02f}, .030f, .030f, oak, .02f); for (float y : {.92f, 1.32f, 1.62f}) at({x, y, -.02f}, [&] { turned({{.032f, -.035f}, {.048f, -.02f}, {.036f, 0}, {.050f, .02f}, {.032f, .035f}}, 0, oak, true); }); }); }
  // the sill, worn by elbows, and what lies on it
  { Obj &o = add({X, Y - HH - .035f, -.09f}, .62f, oak, [=](v3 p) { return box(p - V(X, Y - HH - .045f, -.075f), V(.52f, .030f, .115f), .012f) + .010f * ss(.12f, .0f, fabsf(p.x - X + .18f)) * ss(-.12f, -.2f, p.z) - .002f * ns(p * 16.f); }); (void)o; }
  at({X + .16f, Y - HH - .014f, -.10f}, [&] { coins(13, .055f, .022f, 5, .0135f); }); coin({X - .02f, Y - HH - .011f, -.135f}, turn(0, 5, 0), .0135f); coin({X + .30f, Y - HH - .011f, -.12f}, turn(0, 3, 4), .0135f);
  at({X - .40f, Y - HH - .014f, -.10f}, [&] { candle(.115f, .019f); }); 
  // the lattice: iron straps woven over and under, riveted where they cross
  { Obj &g = add({X, Y + .05f, .045f}, .48f, IRONM(), [=](v3 p) { float w = win(p.x, p.y, -.004f); if (w > .05f) return w; float a = (p.x - X + p.y - Y) * .7071f, b = (p.x - X - p.y + Y) * .7071f, c = .112f; float fa = a / c, fb = b / c, ia = roundf(fa), ib = roundf(fb); float ov = .0055f * cosf(PI * fb) * (fmodf(fabsf(ia), 2) < .5f ? 1 : -1), ov2 = -.0055f * cosf(PI * fa) * (fmodf(fabsf(ib), 2) < .5f ? 1 : -1); float z = p.z - .045f; float s1 = box(V((fa - ia) * c, z - ov, 0), V(.0085f, .0028f, 1), .0015f), s2 = box(V((fb - ib) * c, z - ov2, 0), V(.0085f, .0028f, 1), .0015f); float d = fminf(s1, s2); return fmaxf(d, w); }); g.k = .75f; g.shad = false; /* its shadow on her drew a second mouth beside her own */ g.paint = [](Sf &s) { grime(s, .35f, 0x4a2a18); }; }
  // ---- her
  person({X + .02f, -.40f, .30f}, -14, [&] { Pose q = stand(); q.lean = 9; q.bend = 8; q.nod = -8; q.turnH = -4; q.tilt = 9; q.hand[0] = V(.135f, 1.50f, .245f); q.elb[0] = V(1, -1, -.2f); q.fing[0] = V(-.25f, .10f, 1); q.back[0] = V(.35f, 1, 0); q.hs[0] = CLAW; q.hand[1] = V(-.12f, 1.36f, .16f); q.fing[1] = V(.2f, .6f, 1); q.back[1] = V(-1, .4f, 0); headAt(q, {X + .015f, 1.262f, .185f}); q.hand[0] = own({X - .135f, 1.085f, .125f});
    Person P = solve(q); Face F; F.age = .75f; F.gaunt = .35f; F.wide = .90f; F.open = .75f; F.mouth = .22f; F.brow = .35f; F.stubble = 0; F.nose = .95f; F.jaw = .8f; F.gaze = {-.10f, .04f}; F.iris = 0x9fb0a4; F.white = 0xb2b8a6; F.brows = 0x5a5f56; F.ears = false; head(P, F, skin);
    // the wimple: linen drawn close round the face and under the chin, a dark veil pinned over it
    { M3 R = P.Rh; v3 c = P.hd; Obj &o = add(c + V(0, -.06f, -.02f), .30f, lin, [=](v3 p) { v3 q = inv(R, p - c); float e = smin(skullOf(q), ell(q - V(0, -.085f, .015f), V(.062f, .06f, .062f)), .04f) - .0115f; /* it lies close on the cheek: where it stood off, the gap read as a second mouth */ e = smin(e, ell(q - V(0, -.235f, -.035f), V(.130f, .11f, .085f)), .07f); float a = atan2f(q.x, q.z); e -= .0030f * fold(q.x * 15 + 3 * q.y + ns(q * 9.f)) * ss(-.09f, -.15f, q.y) + .0025f * fold(a * 2 + q.y * 14); float face = ell(q - V(0, -.018f, .10f), V(.0550f, .088f, .10f)); return smax(e, -face, .004f); }); o.k = .65f; o.paint = [](Sf &s) { soak(s, .3f + .4f * ns(s.p * 7.f)); };
      add(c + V(0, -.05f, -.04f), .36f, veil, [=](v3 p) { v3 q = inv(R, p - c); float e = ell(q - V(0, .030f, -.018f), V(.104f, .112f, .122f)); e = smin(e, cone(q, V(0, 0, -.05f), V(0, -.35f, -.04f), .115f, .20f), .06f); float a = atan2f(q.x, -q.z); e -= .006f * fold(a * 3.2f + q.y * 3 + ns(q * 5.f)) * ss(.05f, -.12f, q.y) + .002f * ns(q * 20.f); float cut = q.z - .048f + .30f * fmaxf(-q.y - .02f, 0) - .35f * fmaxf(.0f, q.y - .03f) * 0; return fmaxf(smax(fabsf(e) - .0045f, cut, .003f), -.2f - q.y); }).k = .6f; }
    { Coat c; c.hem = .2f; coat(P, veil, c); } hand(P, 0, skin, CLAW, .0012f, 0x55604f, 14); sleeve(P, 0, lin, .003f, .010f, .945f); sleeve(P, 0, veil, .014f, .045f, .88f); });
  // the dark she sits in, with a little light coming down through the water
  at({0, 0, .95f}, [&] { wall(3, 3, .2f, mat(WOOD, 0x24302c, 0x35443c, .5f), .3f, 3.0f, .01f); });
  for (int i = 0; i < 5; i++) weed({-.35f + .22f * i, .55f, .84f}, .35f + .4f * h1(i, 3), .035f, 1);
  // our side: the curtain hung at the left
  { Obj &o = add({-.86f, 1.2f, -.10f}, 1.2f, mat(CLOTH, 0x5a1f1c, 0x35120f, .1f), [](v3 p) { float f = .035f * sinf(p.x * 52 + .8f * ns(V(p.x * 6, p.y * 2, 0))) * (1 - .25f * ss(1.2f, 2.0f, p.y)); return fmaxf(fabsf(p.z + .10f - f) - .008f, fmaxf(p.x + .62f + .02f * ns(V(p.y * 3, 0, 0)), p.y - 2.0f)); }); o.k = .45f; }
}
#include "main.h"
