// what the Black Pyre is made of: soot on white stone, char, ash in drifts, and fire that is black and gives no light: only its edge shows
#pragma once
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat SOOTSTONE() { return mat(STONE, 0x3c3838, 0x5c5654, .15f, 20); }
static Mat ASH() { return mat(PLAIN, 0x6e6a66, 0x96918a, .02f, 10); }
static Mat CHAR() { return mat(WOOD, 0x121010, 0x262220, .35f, 26); }
static void sooted(Sf &s, float k) { float n = ns(V(s.p.x * 3, s.p.y * 1.1f, s.p.z * 3)) + .4f * ns(s.p * 9.f); s.al = mix3(s.al, hex(0x0e0c0d), sat(k + .55f * n * k)); }
// ash lies on what faces up
static void ashed(Sf &s, float k) { float f = ss(1.0f - k, 1.35f - k, s.n.y + .35f * ns(s.p * 11.f) + .2f * ns(s.p * 40.f)); s.al = mix3(s.al, mix3(hex(0x7c7772), hex(0xa8a29a), .5f + .5f * ns(s.p * 50.f)), f); s.ln *= 1 - f; s.wet *= 1 - f; }
// charred wood or bone: cracked in squares, with a dull line of heat still in some of the cracks. hot 0..1
static void charred(Sf &s, float hot) { Vo c = voro(V(s.p.x * 34, s.p.y * 22, s.p.z * 34)); float cr = c.b - c.a; s.al = hex(0x171314) * (1 + 1.6f * c.r * ss(.0f, .3f, cr)); s.ln = .6f * ss(.08f, .02f, cr); s.wet = .5f; s.gl = 22; float h = hot * ss(.10f, .02f, cr) * ss(-.05f, .35f, ns(s.p * 6.f)); s.al = mix3(s.al, hex(0xc4521a), h); if (h > .35f) { s.em = V(1, 1, 1) * (.3f * h); s.ln = 0; } }
// one tongue of the black fire, h tall, leaning; it lights nothing. It is thin and twists as it climbs, necks and swells, tears at the top and lets go a rag of itself. Its rim is the colour of a bruise, and pale where it is thinnest
static void bflame(float h, float w = .30f, float lean = .1f) { float sd = NSEED; auto mid = [=](float t) { float k = t * t; return V(lean * h * k + h * (.120f * sinf(t * 4.6f + sd) * t + .050f * sinf(t * 10.5f + sd * 2.3f) * k), 0, h * .07f * sinf(t * 5.2f + sd * 3) * t); };
  auto rad = [=](float t) { return w * h * (.62f * ss(-.06f, .10f, t) * powf(sat(1 - t), 1.05f) * (1 + .34f * sinf(t * 9.5f + sd * 1.7f) * ss(.12f, .4f, t)) + .16f * ss(.12f, .0f, t)); };
  Obj &o = add({0, h * .55f, 0}, h * .80f + w * h, mat(GLOW, 0x07060a, 0x030303), [=](v3 p) { float t = p.y / h, d = 9; { float u = clampf(t, -.05f, 1); v3 c = mid(sat(u)); float tw = sd + 2.4f * u, x = p.x - c.x, z = p.z - c.z, a = cosf(tw) * x + sinf(tw) * z, b = cosf(tw) * z - sinf(tw) * x; float q = len2(a, b * 1.75f), r = rad(sat(u)) * (1 + .16f * sinf(atan2f(b, a) * 3 + u * 8 + sd)); d = (q - r) * .5f + fmaxf(-.05f - t, 0) * h + fmaxf(t - 1, 0) * h; }
    /* a second lick beside it, and the rag that has let go */ { float u = clampf(t / .58f, 0, 1); v3 c = mid(u * .5f) + V(w * h * (.42f + .5f * u), 0, .1f * w * h); c.x += .06f * h * sinf(u * 6 + sd) * u; d = smin(d, (len2(p.x - c.x, (p.z - c.z) * 1.5f) - w * h * .30f * powf(1 - u, .9f) * ss(-.05f, .12f, u + .05f)) * .5f + fmaxf(t - .58f, 0) * h + fmaxf(-t, 0) * h, .05f * h * w); } { v3 c = mid(1) + V(.03f * h, h * 1.07f, 0); float y = (p.y - c.y) / (h * .085f), x = p.x - c.x - .03f * h * sinf(y * 1.8f + sd); d = fminf(d, (len2(x, p.z - c.z) - .10f * w * h * sat(1 - y * y)) * .5f + fmaxf(fabsf(y) - 1, 0) * h * .085f); } return d; }); o.k = .7f; o.shad = false; o.pen = .35f;
  o.paint = [=](Sf &s) { float f = fabsf(dot(s.n, s.v)), t = sat(s.q.y / h); v3 c = mid(t); float an = atan2f(s.q.z - c.z, s.q.x - c.x); float flow = ns(V(an * 1.7f + 2.5f * t, t * 3.2f - 6, sd)); float e = ss(.66f, .12f, f + .22f * flow) * (.45f + .55f * ss(.05f, .5f, t)); s.al = mix3(hex(0x08070c), mix3(hex(0x4e3f70), hex(0xc4b8d6), ss(.42f, .02f, f)), e); float st = ss(.13f, .02f, fabsf(ns(V(an * 2.6f + 3 * t, t * 4.5f, sd + 4)))); s.al = mix3(s.al, hex(0x45386a), .75f * st * (1 - e) * ss(0, .3f, t)); s.al = mix3(s.al, hex(0x7a3a2a), .5f * ss(.13f, .0f, t) * e); s.em = V(.03f, .03f, .03f); s.ln = 0; }; }
static void bfire(v3 c, float R, float h, int n, int seed) { for (int i = 0; i < n; i++) { float a = 6.28f * h1(i, seed), r = R * sqrtf(h1(i, seed, 1)), hh = h * (.45f + .7f * h1(i, seed, 2)) * (1 - .45f * r / fmaxf(R, .001f)); at(c + V(cosf(a) * r, 0, sinf(a) * r), yaw(360 * h1(i, seed, 3)), [&] { bflame(hh, .15f + .08f * h1(i, seed, 4), .34f * (h1(i, seed, 5) - .5f)); }); } }
// a burnt billet or faggot of sticks
static void stick(v3 a, v3 b, float r, float hot, float burnt = 1) { Obj &o = pole(a, b, r, r * .85f, burnt > .5f ? CHAR() : mat(WOOD, 0x4a3a2a, 0x6a5640, .05f), .22f); o.paint = [=](Sf &s) { if (burnt > .5f) charred(s, hot); ashed(s, .30f); }; }
