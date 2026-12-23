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
// one tongue of the black fire, h tall, leaning; it lights nothing. Its rim is the colour of a bruise
static void bflame(float h, float w = .30f, float lean = .1f) { float sd = NSEED; Obj &o = add({0, h * .5f, 0}, h * .72f + w * h, mat(GLOW, 0x07060a, 0x030303), [=](v3 p) { float t = sat(p.y / h), sx = lean * h * t * t + .11f * h * sinf(p.y / h * 5.2f + sd) * t + .045f * h * sinf(p.y / h * 11 + sd * 2) * t * t, sz = .05f * h * sinf(p.y / h * 5 + sd * 3) * t; float r = w * h * powf(sat(t + .13f), .46f) * powf(1 - t, 1.25f) * 1.75f + .10f * w * h * ss(.10f, .0f, t); /* it stands broad on what it burns */ r *= 1 + .07f * sinf(atan2f(p.z - sz, p.x - sx) * 3 + p.y / h * 9 + sd); return (len2(p.x - sx, p.z - sz) - r) * .5f + (p.y < -.05f ? -.05f - p.y : 0) + (t >= 1 ? p.y - h : 0); }); o.k = .8f; o.shad = false; o.paint = [=](Sf &s) { float f = fabsf(dot(s.n, s.v)), t = s.q.y / h; float e = ss(.62f, .15f, f + .25f * ns(V(s.p.x * 9, s.p.y * 5, s.p.z * 9))); s.al = mix3(hex(0x08070c), mix3(hex(0x5a4a78), hex(0xb4a8c8), ss(.4f, .0f, f)), e); float in = ss(.30f, .45f, fabsf(ns(V(s.p.x * 13 + sd, s.p.y * 6, s.p.z * 13)))) * (1 - e); s.al = mix3(s.al, hex(0x231d34), in * .8f); s.em = V(.02f, .02f, .02f); s.ln = 0; (void)t; }; }
static void bfire(v3 c, float R, float h, int n, int seed) { for (int i = 0; i < n; i++) { float a = 6.28f * h1(i, seed), r = R * sqrtf(h1(i, seed, 1)), hh = h * (.45f + .7f * h1(i, seed, 2)) * (1 - .45f * r / fmaxf(R, .001f)); at(c + V(cosf(a) * r, 0, sinf(a) * r), yaw(360 * h1(i, seed, 3)), [&] { bflame(hh, .15f + .08f * h1(i, seed, 4), .34f * (h1(i, seed, 5) - .5f)); }); } }
// a burnt billet or faggot of sticks
static void stick(v3 a, v3 b, float r, float hot, float burnt = 1) { Obj &o = pole(a, b, r, r * .85f, burnt > .5f ? CHAR() : mat(WOOD, 0x4a3a2a, 0x6a5640, .05f), .22f); o.paint = [=](Sf &s) { if (burnt > .5f) charred(s, hot); ashed(s, .30f); }; }
