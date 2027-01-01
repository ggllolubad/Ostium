// room3/stone.h: built stone, timber, hangings and what the sea leaves on them, for any room. Relief is metres OUT of the plain face:
// take the plain wall's distance a, its own point q = onto(wall, p, a), and use  a - ashlar(q.x, q.y, ...).out
#pragma once
#include "march.h"
struct Block { float out, edge; float h, h2; int row, col; };      // relief, metres to the nearest joint, two chance numbers of the stone, which stone
// Weathered ashlar: uneven courses, stones of uneven length, each set a little forward or back, corners knocked off, joints washed out.
// u along the wall, v up. Hc course height, L stone length, wear 0 (new) .. 1 (ruinous). A few courses come half-height.
static Block ashlar(float u, float v, float Hc, float L, float wear, int seed) {
  float b = v / Hc; b += .34f * sinf(b * 1.9f + seed) + .08f * sinf(b * 5.1f + seed * 2); int i = (int)floorf(b); float fb = b - i, slope = 1 + .646f * cosf(b * 1.9f + seed) * .9f; float ev = fminf(fb, 1 - fb) * Hc / fmaxf(slope, .5f);
  float Li = L * (.65f + .8f * h1(i, seed, 3)), c = u / Li + 13 * h1(i, seed, 4); c += .22f * sinf(c * 2.3f + i); int j = (int)floorf(c); float fc = c - j, eu = fminf(fc, 1 - fc) * Li;
  float h = h1(i, j, seed + 5), h2 = h1(i, j, seed + 6); v3 q = V(u, v, seed * 3.7f); float rag = (.010f + .022f * wear) * ns(q * 7.f) + .012f * wear * ns(q * 19.f);
  float r = .03f + .05f * wear * h2, x = fmaxf(r - eu, 0), y = fmaxf(r - ev, 0), e = (x > 0 && y > 0 ? r - sqrtf(x * x + y * y) : fminf(eu, ev)) + rag;   // rounded corners, ragged edge
  float o = (h - .5f) * (.022f + .05f * wear); if (h2 < .07f * wear) o -= .13f * wear;                       // a stone gone
  float sp = ss(.22f, .5f, ns(q * 1.9f + V(h * 9, h2 * 9, 0)) * .5f + .35f * wear * h2); o -= .022f * sp * wear;        // a spalled face
  float D = mixf(-.028f - .025f * wear, o, ss(.004f, .024f + .012f * wear, e)) + .004f * ns(q * 13.f);
  return {D, e, h, h2, i, j}; }
// stones of an arch: `a` angle round it (radians), `rr` metres out from its inner edge, `w` the ring's depth, `n` stones per radian
static Block voussoir(float a, float rr, float w, float n, float wear, int seed) { float c = a * n; c += .12f * sinf(c * 3.1f + seed); int j = (int)floorf(c); float f = c - j, e = fminf(fminf(f, 1 - f) / n * 1.2f, fminf(rr, w - rr)), h = h1(j, seed, 8), h2 = h1(j, seed, 9); e += .010f * wear * ns(V(a * 9, rr * 12, seed)); float o = (h - .5f) * (.02f + .05f * wear); return {mixf(-.02f - .02f * wear, o, ss(.003f, .026f, e)), e, h, h2, 0, j}; }
// Outer corners. Two faces of relief that meet at a corner tear it into a comb of chips: let each stone's own relief die away near the corner (joints stay).
// fx, fz: plain distances to the two faces (> 0 outside), ox, oz how far each stands out there. Use for piers, buttresses, merlons, door jambs.
static float corner(float fx, float ox, float fz, float oz, float w = .07f, float r = .02f) { return smax(fx - ox * ss(0, w, -fz), fz - oz * ss(0, w, -fx), r); }
// Openings seen flat, x from the middle, y from the floor. < 0 inside. hw half width, sp springing height. Pointed: k 1 equilateral, more = taller.
static float archPointed(float x, float y, float hw, float sp, float k = 1) { x = fabsf(x); float R = hw * (1 + k); if (y < sp) return x - hw; return len2(x + (R - hw), y - sp) - R; }
static float archRound(float x, float y, float hw, float sp) { x = fabsf(x); return y < sp ? x - hw : len2(x, y - sp) - hw; }
static float archSeg(float x, float y, float hw, float sp, float rise) { float R = (hw * hw + rise * rise) / (2 * rise), cy = sp + rise - R; x = fabsf(x); return y < sp ? x - hw : fmaxf(len2(x, y - cy) - R, x - hw); }   // low, wide arch
// angle round a pointed arch from its spring (0) up to its point, for voussoir()
static float archAngle(float x, float y, float hw, float sp, float k = 1) { x = fabsf(x); return atan2f(fmaxf(y - sp, 0), x + hw * k); }
// Paving: flags in uneven rows running along X, joints open, each flag tipped a little. Height above the floor's level.
static Block paving(float x, float z, float D0, float L, float wear, int seed) { Block b = ashlar(z * 1.f, x, L, D0, 0, seed); (void)b; float r = z / D0; r += .3f * sinf(r * 1.7f + seed); int i = (int)floorf(r); float fr_ = r - i, ez = fminf(fr_, 1 - fr_) * D0; float Li = L * (.7f + .7f * h1(i, seed, 3)), c = x / Li + 11 * h1(i, seed, 4) + .02f * ns(V(x * 3, z * 3, seed)); int j = (int)floorf(c); float fc = c - j, ex = fminf(fc, 1 - fc) * Li, h = h1(i, j, seed + 5), h2 = h1(i, j, seed + 6);
  float e = fminf(ez, ex) + (.010f + .012f * wear) * ns(V(x * 6, 3, z * 6)); float tip = ((h - .5f) * (fr_ - .5f) + (h2 - .5f) * (fc - .5f)) * .05f * wear, o = (h - .5f) * .022f * wear + tip; if (h2 < .05f * wear) o -= .06f;
  return {mixf(-.03f, o, ss(.004f, .028f, e)) + .003f * ns(V(x * 9, 2, z * 9)), e, h, h2, i, j}; }
// Hewn timber from a to b, w wide (across, level), h deep; ends: 0 sawn, 1 snapped (long splinters). Returns distance; `along` metres from a.
static float timber(v3 p, v3 a, v3 b, float w, float h, float snapA, float snapB, float seed, float &along) { v3 d = b - a; float L = len(d); d = d * (1 / L); v3 sd = nrm(cross(V(0, 1, 0), d)); if (len(cross(V(0, 1, 0), d)) < .05f) sd = V(1, 0, 0); v3 up = cross(d, sd), q = p - a; float x = dot(q, d), y = dot(q, up), z = dot(q, sd); along = x;
  float adze = .006f * ns(V(x * 5 + seed, y * 9, z * 9)), chk = .010f * ss(.05f, 0, fabsf(z + .25f * w * sinf(x * 1.3f + seed))) * ss(0, .4f, ns(V(x * 1.1f, seed, 0)));
  float e0 = -x, e1 = x - L; if (snapA > 0 || snapB > 0) {   // a broken end: long splinters, each running up to its own point; one surface, so nothing crumbles
    auto tri = [](float u) { return 1 - fabsf(fr(u) - .5f) * 2; }; auto sp1 = [&](float u, float n, int k) { return powf(tri(u * n + .13f * k), 1.15f) * (.35f + .65f * h1((int)floorf(u * n + .13f * k), k, (int)(seed * 7))); }; float k = .62f * sp1(y / h + 9 + .25f * z / w, 2.3f, 3) + .30f * sp1(z / w + 9, 1.8f, 5) + .20f * sp1(y / h + z / w * .6f + 9, 5.2f, 7); float c = 1.15f * (1 - fminf(k, 1)); e0 += snapA * h * 1.5f * c; e1 += snapB * h * 1.5f * c; }
  float fx = fmaxf(e0, e1); fx *= (fx == e0 ? snapA : snapB) > 0 ? .22f : .55f; float fy = fabsf(y) - h * .5f + adze + .02f * ss(.35f, .5f, fabsf(z) / w), fz = fabsf(z) - w * .5f + adze + chk + .02f * ss(.35f, .5f, fabsf(y) / h); return sqrtf(sq(fmaxf(fx, 0)) + sq(fmaxf(fy, 0)) + sq(fmaxf(fz, 0))) + fminf(fmaxf(fx, fmaxf(fy, fz)), 0); }
// A heavy hanging seen in its own space: x across from the middle, y down from its rail (negative), z out. Deep folds from the top, a rotten hem.
// CLOTH_T, 0 to 1: how far the air has gone through it (Cole, 2027-01-01: cloth can ripple; tools/art/room_cloth.py draws it at so many places of the way, and the last goes over into the first). Waves run down
// it, larger toward the hem, and its foot goes to and fro. CLOTH_K: how hard.
#ifdef CLOTH_T
#ifndef CLOTH_K
#define CLOTH_K 1.f
#endif
static float clothX(float down, float t, float seed) { const float T = 6.2832f * CLOTH_T; return CLOTH_K * (.050f * t * t * sinf(T + seed * 1.9f) + .058f * t * sinf(down * 3.6f - T + seed)); }
static float clothZ(float x, float down, float t, float seed) { const float T = 6.2832f * CLOTH_T; return CLOTH_K * powf(t, 1.2f) * (.050f * sinf(down * 3.6f - T + x * 2.2f + seed + 1.57f) + .014f * sinf(down * 6.3f - 2 * T - x * 5.f + seed) + .05f * sinf(T + seed * 1.9f + 1.1f)); }
#else
static float clothX(float, float, float) { return 0; }
static float clothZ(float, float, float, float) { return 0; }
#endif
static float hanging(v3 p, float hw, float l, float fold, float rag, float seed, float &f) { float t = sat(-p.y / l); p.x -= clothX(-p.y, t, seed); float n = 6.2832f * fmaxf(1.f, floorf(hw * 2 / .28f)) / (hw * 2); f = fold * (.45f + .55f * t) * (sinf(p.x * n + seed + .5f * t * sinf(seed * 3)) * .7f + .35f * sinf(p.x * n * .53f + seed * 2)) + .05f * t * sinf(-p.y * 1.7f + seed) + clothZ(p.x, -p.y, t, seed);
  float hem = rag * (.5f * ns(V(p.x * 5, seed, 0)) + .35f * ns(V(p.x * 17, seed, 3)) + .5f * fabsf(ns(V(p.x * 2.1f, seed, 7)))), a = fabsf(p.x) - hw * (1 - .06f * t) + .02f * ns(V(p.y * 6, seed, 1)) * rag * 3; float hole = rag > .15f ? .10f - (ns(V(p.x * 3.1f, p.y * 2.3f, seed)) - .45f - .1f * (1 - t)) * -.25f : 1; (void)hole;
  float b = fmaxf(p.y, -p.y - l + hem); return fmaxf(fmaxf(fabsf(p.z - f) - .011f, a), b) * .55f; }
// ---- what the sea leaves
// where they settle: patches with bare stone between, 0..1
static float patchy(v3 p) { return ss(.02f, .34f, ns(p * 1.1f) + .4f * ns(p * 3.1f)); }
// barnacles in crusts: relief at a wall's own point q, k 0..1 how thickly they sit there. `shell` 0..1 is where a shell is (for its pale colour).
static float crust(v3 q, float k, float &shell) { shell = 0; if (k < .03f || PX > .03f) return k > .3f ? .012f * k : 0; float o = 0; for (int s = 0; s < (PX > .008f ? 1 : 2); s++) { float f = s ? 34 : 19; Vo c = voro(q * f + V(s * 3, 0, 0)); if (c.r > k * (s ? 1.f : .8f)) continue; float r = .30f + .22f * h1((int)(c.r * 9999), s), d = c.a / r; if (d > 1) continue; float hgt = (d < .32f ? .62f + d : 1 - (d - .32f) * 1.1f) * r / f * .9f; if (hgt > o) { o = hgt; shell = d < .22f ? .35f : 1; } } return o; }
// branching coral on a foot at the origin, about h tall
static float coral(v3 p, float h, int seed) { float d = 9; int n = 4 + seed % 3; for (int i = 0; i < n; i++) { float a = 6.2832f * (i + h1(i, seed)) / n, t = .35f + .5f * h1(i, seed, 2); v3 b = V(cosf(a) * h * .42f * t, h * (.45f + .2f * h1(i, seed, 3)), sinf(a) * h * .42f * t); d = smin(d, cone(p, V(0, -.02f, 0), b, h * .075f, h * .05f), h * .04f); for (int j = 0; j < 2; j++) { float a2 = a + (j ? .9f : -.7f) + h1(i, j, seed); v3 c = b + V(cosf(a2) * h * .16f, h * (.22f + .16f * h1(i, j, seed + 4)), sinf(a2) * h * .16f); d = smin(d, cone(p, b, c, h * .05f, h * .032f), h * .025f); } } return d + .006f * ns(p * 40.f); }
// a skull, face toward -Z, 0.20 tall, sockets and nose cut in; resting on y = 0 without its jaw
static float skull(v3 p) { float d = smin(ell(p - V(0, .105f, .015f), V(.073f, .078f, .092f)), box(p - V(0, .045f, -.045f), V(.042f, .04f, .035f), .022f), .03f); for (float s : {-1.f, 1.f}) d = smax(d, -ell(p - V(s * .031f, .083f, -.077f), V(.020f, .018f, .026f)), .008f); return smax(d, -cone(p, V(0, .062f, -.085f), V(0, .045f, -.085f), .006f, .011f), .005f); }
// a long bone from a to b with knuckled ends
static float bone(v3 p, v3 a, v3 b, float r) { v3 d = nrm(b - a), s = nrm(cross(d, V(.3f, 1, .2f))) * (r * .9f); float q = cone(p, a, b, r * .8f, r * .75f); for (int k = 0; k < 2; k++) { v3 e = k ? b : a; q = smin(q, fminf(len(p - e - s), len(p - e + s)) - r * 1.15f, r * .9f); } return q; }
// The void: a torn absence, cut clean through whatever is there. Distance to it (< 0 inside) in the space of the wall: x, y across the hole, r its rough radius.
static float tear(float x, float y, float rx, float ry, float seed) { float a = atan2f(y / ry, x / rx), k = len2(x / rx, y / ry); float j = .80f + .20f * sinf(a * 2 + seed) + .13f * sinf(a * 3 + seed * 2.3f) + .24f * ns(V(cosf(a) * 2.2f, sinf(a) * 2.2f, seed)) + .10f * fabsf(ns(V(cosf(a) * 5, sinf(a) * 5, seed + 5))); return (k - j) * fminf(rx, ry) * .55f; }
