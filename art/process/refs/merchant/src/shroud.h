// draft 2: the shrouded man (Cole: dark, almost amorphous, lives in and walks the door worlds). One set; cameras: 0 arrival, 1 over the table, t between.
// Metres: the fight rooms' own camera on arrival (eye 1.2 m up at z 0, looking level). The table's top is T; near edge ZN, far edge ZF; he is at z ZB.
#pragma once
#include "build.h"
#include "people.h"
#include "more.h"
static float envf(const char *n, float d) { const char *e = getenv(n); return e ? atof(e) : d; }
#define VT VT_
static const float VT_ = envf("VT", 0), BUY = envf("BUY", -1); static const bool STOCK_ = envf("STOCK", 0) > 0;
static float ez(float a, float b, float x) { return ss(a, b, x); }
#define BUYID 1000
#ifndef WHO
#define WHO 1
#endif
#ifndef BRIGHT
#define BRIGHT 0
#endif
static int PWH_ = (PW = 1600, PH = 1000, 0);
static const float T = .76f, ZN = 2.965f, ZF = 3.80f, XT = .80f, ZB = 4.12f, FOV = 61.f;
#include "spots.inc"
// a purchase, BUY 0..1: three coins hop from your purse to SPOT, his glove comes down on them, draws them to his box
static v3 gloveAt(v3 home) { if (BUY < 0) return home; v3 o = SPOT + V(.012f, home.y - T - .012f + .02f, .135f); v3 b = BOXP + V(-.03f, home.y - T + .03f, .120f); float up = sinf(PI * ez(.16f, .42f, BUY)) * .06f; v3 p = mix3(home, o, ez(.12f, .42f, BUY)); p = mix3(p, b, ez(.48f, .76f, BUY)); p = mix3(p, home, ez(.82f, 1.f, BUY)); return p + V(0, up + .03f * sinf(PI * ez(.82f, 1.f, BUY)), 0); }
static void cam_(float t) { float u = t * t * (3 - 2 * t), pt = mixf(0, 62.f, u) * PI / 180; v3 e = V(0, mixf(1.20f, T + 1.10f, u) + .12f * sinf(PI * u), mixf(.72f, 2.83f, powf(u, .85f))); camera(e, e + V(0, -sinf(pt), cosf(pt)), FOV); }
static Mat dk(uint32_t a, uint32_t b, float w = .04f) { return mat(CLOTH, a, b, w, 20); }
// ---- a hand of any length: wrist at w, R: z along the fingers, y the back. x: +1 right. L: length of the fingers (1 = a man's), n: joints in each (3, or 4 where one is too many)
struct LH { v3 k[5][6]; float r[5][6]; int n; float x; float cord = 1; };
static LH lh_(float x, float L, int n, const float *sp, const float *cu, float lift = 0) { LH h; h.n = n; h.x = x; static const float bx[4] = {-.031f, -.0105f, .010f, .029f}, bz[4] = {.092f, .098f, .093f, .082f}, ll[4] = {.047f, .052f, .048f, .038f};
  for (int i = 0; i < 4; i++) { float s = sp[i] * PI / 180; v3 p = V(bx[i] * x, -.002f, bz[i]); float a = -lift; h.k[i][0] = p; h.r[i][0] = .0098f; for (int j = 1; j <= n; j++) { a += (j == 1 ? .35f : j == 2 ? 1.f : .75f) * cu[i]; float A_ = a * PI / 180; p = p + V(sinf(s) * x * cosf(A_), -sinf(A_), cosf(s) * cosf(A_)) * (ll[i] * L * powf(.80f, j - 1)); h.k[i][j] = p; h.r[i][j] = .0092f * powf(.90f, j) * (i == 3 ? .88f : 1); } }
  v3 p = V(-.028f * x, -.010f, .020f), d = nrm(V(-.75f * x, -.30f, .62f)); h.k[4][0] = p; h.r[4][0] = .0125f; for (int j = 1; j <= n; j++) { p = p + d * (.040f * mixf(1, L, .7f) * powf(.84f, j - 1)); d = nrm(d + V(.32f * x, -.10f, .30f) * (cu[4] / 30.f)); h.k[4][j] = p; h.r[4][j] = .0110f * powf(.90f, j); } return h; }
static float lhD(v3 q, const LH &h, float thin = 0, float knob = 1) { float d = box(q - V(.001f * h.x, -.002f, .050f), V(.038f - .055f * fmaxf(.05f - q.z, 0), .0135f, .048f), .013f); d = smin(d, cone(q, V(0, 0, -.03f), V(0, -.001f, .03f), .0205f, .0215f), .018f); d = smin(d, ell(q - V(-.022f * h.x, -.010f, .034f), V(.016f, .012f, .026f)), .014f);
  for (int i = 0; i < 4; i++) d = smin(d, cone(q, V((-.018f + .012f * i) * h.x, h.cord > 0 ? .0100f : -.0060f, .02f), h.k[i][0] + V(0, .006f, 0), .0030f, .0042f), .008f);   // the cords on the back
  float f = 9; for (int i = 0; i < 5; i++) { float e = 9; for (int j = 0; j < h.n; j++) { e = fminf(e, cone(q, h.k[i][j], h.k[i][j + 1], h.r[i][j] - thin, h.r[i][j + 1] - thin - (j == h.n - 1 ? .0018f : 0))); if (j) e = smin(e, len(q - h.k[i][j]) - (h.r[i][j] + .0014f * knob - thin * .5f), .005f); } if (i < 4) { e = smin(e, len(q - h.k[i][0] - V(0, .003f, 0)) - .0112f, .007f); f = smin(f, e, .002f); } else d = smin(d, e, .010f); } return smin(d, f, .007f); }
static void lhNails(Sf &s, const LH &h, v3 q, uint32_t nail, float Ln = 1) { for (int i = 0; i < 5; i++) { v3 a = h.k[i][h.n - 1], b = h.k[i][h.n], d = nrm(b - a), up = nrm(V(i == 4 ? -.5f * h.x : 0, 1, .15f) - d * dot(V(i == 4 ? -.5f * h.x : 0, 1, .15f), d)); v3 e = q - b - up * (h.r[i][h.n] * .6f); float u = dot(e, d) / (.0085f * Ln), w = dot(e, cross(d, up)) / .0056f, r = sqrtf(u * u + w * w); if (r < 1.3f && dot(e, up) > -.006f) { s.al = mix3(s.al, hex(nail), ss(1.05f, .9f, r)); s.ln = fmaxf(s.ln, .8f * ss(.3f, .1f, fabsf(r - 1.05f))); }
    for (int j = 1; j < h.n; j++) { v3 g = q - h.k[i][j]; if (len(g) < h.r[i][j] * 1.6f && dot(g, up) > 0) for (float o : {-.0026f, 0.f, .0026f}) s.ln = fmaxf(s.ln, .55f * ss(.0011f, .0004f, fabsf(dot(g, nrm(h.k[i][j + 1] - h.k[i][j - 1])) - o))); } } }
struct HandP { v3 w; M3 R; LH h; float s; };
static Obj &lhand(const HandP &H, Mat m, float thin = 0, float knob = 1) { float R0 = 0; for (int i = 0; i < 5; i++) R0 = fmaxf(R0, len(H.h.k[i][H.h.n])); v3 c = H.w + H.R.z * (R0 * .45f * H.s); return add(c, (R0 * .62f + .05f) * H.s, m, [=](v3 p) { return lhD(inv(H.R, p - H.w) * (1 / H.s), H.h, thin, knob) * H.s; }); }
// ---- a hanging mass of cloth. keys: height, half width, half depth, sideways, forward (toward us is -)
struct Key { float y, rx, rz, x, z; };
static Key keyAt(const std::vector<Key> &K, float y) { int n = K.size(); if (y <= K[0].y) return K[0]; for (int i = 0; i + 1 < n; i++) if (y < K[i + 1].y) { float t = (y - K[i].y) / (K[i + 1].y - K[i].y); const Key &a = K[std::max(i - 1, 0)], &b = K[i], &c = K[i + 1], &d = K[std::min(i + 2, n - 1)]; auto cr = [&](float p, float q, float r, float s) { return .5f * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t); }; return {y, fmaxf(cr(a.rx, b.rx, c.rx, d.rx), .005f), fmaxf(cr(a.rz, b.rz, c.rz, d.rz), .005f), cr(a.x, b.x, c.x, d.x), cr(a.z, b.z, c.z, d.z)}; } return K[n - 1]; }
static float massD(v3 p, const std::vector<Key> &K, float n, float amp, float sd, float *an_ = 0) { float y0 = K[0].y, y1 = K.back().y, y = clampf(p.y, y0, y1); Key k = keyAt(K, y); float x = p.x - k.x, z = p.z - k.z, q = len2(x / k.rx, z / k.rz), an = atan2f(x / k.rx, -z / k.rz); if (an_) *an_ = an; float d = (q - 1) * fminf(k.rx, k.rz) * (q > 1 ? 1.f : .8f); float dy = fmaxf(p.y - y1, y0 - p.y); d = dy > 0 ? len2(fmaxf(d, 0), dy) : d; if (d > .14f) return d - .05f;
  float dn = sat((y1 - y) / (y1 - y0)), v = an * n / (2 * PI) + .7f * ns(V(an * 1.3f, y * 1.6f, sd)) + .35f * sinf(an * 2 + sd); d -= amp * (.35f + .9f * dn) * crease(v, sd, (int)lrintf(n)) + amp * .55f * drag_(V(cosf(an) * 2.2f, sinf(an) * 2.2f, y * 3.2f + sd)) + amp * .25f * drag_(V(cosf(an) * 6, sinf(an) * 6, y * 5 + sd)); return d; }
// ragged foot of a cloth: 0 inside .. grows below it
static float hemCut(v3 p, float y, float an, float sd, float a = .05f) { float t = an * 5 + sd; return y - p.y + a * ns(V(t, sd, 1)) + a * .6f * ns(V(t * 3.1f, sd, 2)) + a * .35f * ns(V(t * 9, sd, 3)) + .15f * a * ns(p * 70.f); }
static void weave(Sf &s, float k = 1) { float a = ns(V(s.p.x * 4, s.p.y * 1.3f, s.p.z * 4)); s.al = s.al * (1 + .25f * a * k); }
// ---- the table: three planks on trestles, and over it the hem of what he wears
static void table2() { Mat w = mat(WOOD, 0x3a2c20, 0x5a4532, .2f, 20); float y = T - .02f, dz = (ZF - ZN) / 5; for (int i = 0; i < 5; i++) { float z = ZN + dz * (i + .5f); board({-XT - .03f * h1(i, 3), y, z}, {XT + .04f * h1(i, 5), y, z}, dz - .004f, .038f, w, {0, 0, 1}).paint = [](Sf &s) { grime(s, .5f); }; } board({-XT + .02f, T - .10f, ZN + .05f}, {XT - .02f, T - .10f, ZN + .05f}, .10f, .03f, w);
  for (float x : {-.62f, .62f}) for (float g : {-1.f, 1.f}) { pole({x, T - .04f, (ZN + ZF) / 2 + g * .10f}, {x + .05f * g, 0, (ZN + ZF) / 2 + g * .38f}, .026f, .022f, w); } for (float x : {-.62f, .62f}) board({x, .30f, ZN + .16f}, {x, .30f, ZF - .16f}, .06f, .025f, w); }
static float CX0 = -.70f, CX1 = .72f, CZ0 = ZN + .035f;   // the cloth on the table
static float sheetD(v3 p, float sd, float over) { float ez = CZ0 + .012f * ns(V(p.x * 7, sd, 1)) + .006f * ns(V(p.x * 26, sd, 2)), e0 = CX0 + .015f * ns(V(p.z * 6, sd, 3)) + .005f * ns(V(p.z * 30, sd, 3)), e1 = CX1 + .015f * ns(V(p.z * 6, sd, 4)) + .005f * ns(V(p.z * 30, sd, 5)); float far_ = ss(ZF - .16f, ZF + .02f, p.z), h = T + .006f + .0035f * ns(V(p.x * 5, p.z * 5, sd)) + .003f * drag_(V(p.x * 7 + p.z * 3, p.z * 4, sd)) + far_ * (.035f * over + .022f * drag_(V(p.x * 6, p.z * 5, sd + 2)));
  return fmaxf(fmaxf(fabsf(p.y - h) - .005f - .01f * far_, fmaxf(ez - p.z, p.z - ZF - .20f)), fmaxf(e0 - p.x, p.x - e1)); }
static void sheet_(Mat m, float sd, float over = 1) { Obj &o = add({0, T, (ZN + ZF) / 2 + .05f}, 1.05f, m, [=](v3 p) { return sheetD(p, sd, over); }); o.k = .6f; o.hb = {0, 0, 0}; o.paint = [=](Sf &s) { float w = fmaxf(0, 1) * ns(V(s.p.x * 420, s.p.z * 60, 1)) + ns(V(s.p.x * 60, s.p.z * 420, 2)); s.al = s.al * (1 + .10f * w); float e = fminf(fminf(s.p.z - CZ0, s.p.x - CX0), CX1 - s.p.x); s.al = mix3(s.al, s.al * 1.5f, .5f * ss(.03f, .0f, e)); s.ln = fmaxf(s.ln, .6f * ss(.0016f, .0006f, fabsf(e - .022f)) * (fr((s.p.x + s.p.z) * 60) > .4f)); }; }
// ---- his things: a hand cart behind him, heaped and tied down, and a lamp
static void cart() { Mat w = mat(WOOD, 0x33281e, 0x4e3c2c, .15f); at({1.02f, .46f, 4.85f}, yaw(-24), [&] { at({-.30f, 0, -.30f}, [&] { wheel(.44f, w); }); board({-.72f, .14f, -.18f}, {.75f, .10f, -.18f}, .13f, .035f, w); board({-.72f, .14f, .30f}, {.75f, .10f, .30f}, .13f, .035f, w); for (int i = 0; i < 6; i++) board({-.65f + .24f * i, .18f, -.2f}, {-.65f + .24f * i, .18f, .32f}, .20f, .03f, w, {1, 0, 0}); float sd = 4.2f; Obj &o = add({0, .55f, .05f}, .95f, dk(0x2c2a26, 0x3c3932), [=](v3 p) { float d = ell(p - V(-.05f, .42f, .05f), V(.62f, .34f, .32f)); d = smin(d, ell(p - V(.28f, .60f, .05f), V(.30f, .34f, .26f)), .12f); d = smin(d, ell(p - V(-.38f, .62f, .08f), V(.20f, .26f, .2f)), .10f); d += .035f * expf(-sq((p.x + .12f + .15f * p.y) / .022f)) + .03f * expf(-sq((p.x - .30f - .1f * p.y) / .02f)); d -= .03f * drag_(V(p.x * 4, p.y * 4, sd)) + .012f * drag_(V(p.x * 11, p.y * 9, sd)); return fmaxf(d, .19f - p.y); }); o.k = .5f; rope({{-.20f, .20f, -.27f}, {-.165f, .5f, -.31f}, {-.20f, .82f, -.16f}, {-.22f, .90f, .05f}}, .011f); rope({{.27f, .18f, -.27f}, {.32f, .5f, -.29f}, {.36f, .85f, -.14f}, {.38f, .97f, .05f}}, .011f); pole({.55f, .3f, .1f}, {.62f, 1.55f, .16f}, .016f, .012f, w); /* things that hang from it */ for (int i = 0; i < 3; i++) { v3 a = {-.42f + .30f * i, .62f - .10f * (i & 1), -.30f}; rod(a + V(0, .14f, .03f), a, .002f, ROPEM()); at(a, [&] { if (i == 0) turned({{.004f, 0}, {.03f, -.012f}, {.040f, -.06f}, {.055f, -.085f}}, .004f, mat(BRASS, 0x7a6434, 0x3f3f30, .9f, 30)); else if (i == 1) { add({0, -.07f, 0}, .09f, IRONM(), [](v3 p) { return fminf(len2(len2(p.x, p.y + .025f) - .022f, p.z) - .004f, box(p - V(0, -.09f, 0), V(.005f, .05f, .004f), .002f)); }); } else { at({0, -.06f, 0}, [&] { skull(mat(BONE, 0x8a7e62, 0x5a4e3a), .1f, .55f); }); } }); } }); }
static v3 LAMP = {-.62f, T + .13f, ZF - .10f};
static void tlamp() { size_t n0 = OB.size(); at({LAMP.x, T + .012f, LAMP.z}, [&] { Mat br = mat(BRASS, 0x8a6f3c, 0x3f3a2a, .8f, 26); turned({{.062f, 0}, {.064f, .012f}, {.050f, .020f}, {.018f, .030f}, {.014f, .05f}, {.040f, .066f}, {.046f, .078f}, {.030f, .092f}}, .003f, br, true); at({0, .092f, 0}, [&] { flame(.062f); }); add({0, .165f, 0}, .10f, mat(GLASS, 0x5a6a60, 0xc8d8c8, 1, 80), [](v3 p) { float t = clampf((p.y + .07f) / .15f, 0, 1), r = .034f + .012f * sinf(PI * sat(t * 1.5f)) - .012f * t; return fmaxf(fabsf(len2(p.x, p.z) - r) - .0012f, fabsf(p.y) - .075f); }); }); for (size_t i = n0; i < OB.size(); i++) OB[i]->shad = false; lamp({LAMP.x, T + .17f, LAMP.z - .02f}, 0xffb466, 2.5f, 3.2f, 1, 4); }
static void light2() {
#if BRIGHT
  lamp({.1f, T + .85f, ZF - .35f}, 0xffd0a0, .55f, 1.5f, 0); lamp({.3f, 1.5f, .8f}, 0xb8ccd8, .55f, 5, 0); sun({.60f, .75f, .40f}, 1.5f, 7); lamp({-1.6f, 2.4f, 1.6f}, 0xc8dce8, 1.1f, 6, 1, 6); lamp({.2f, T + 1.25f, 2.7f}, 0xdfe8ea, .40f, 2.4f, 0);
  look("\"sun\":\"#dfeef6\",\"sunk\":1.35,\"near\":2.6,\"amb\":\"#6a7c8c\",\"ambk\":0.95,\"airk\":0.0,\"fill\":\"#a8bccb\",\"fillk\":0.30,\"bg\":\"#0b1015\",\"sheen\":0.55,\"vig\":0.0,\"line\":[1.0,2.2]");
#else
  sun({.80f, .42f, .42f}, 2.1f, 7); lamp({-1.9f, 2.1f, 4.5f}, 0x7fc4b2, 5.0f, 4.5f, 1, 6); lamp({.1f, T + .85f, ZF - .35f}, 0xffc08a, .75f, 1.5f, 0); lamp({.3f, 1.5f, .8f}, 0x8fb0a8, .55f, 5, 0);
  look("\"sun\":\"#8fd0c0\",\"sunk\":1.45,\"near\":2.6,\"amb\":\"#2c3a3c\",\"ambk\":0.70,\"airk\":0.0,\"fill\":\"#4c7470\",\"fillk\":0.30,\"bg\":\"#0b1015\",\"sheen\":0.55,\"vig\":0.0,\"line\":[1.0,2.2]");
#endif
}
#include "goods.h"
#ifdef SIX
#if WHO > 20
#include "six_head.h"
#else
#include "six.h"
#endif
#else
#include "him.h"
#endif
