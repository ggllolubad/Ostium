// what the Sundered Rime is made of: old blue glacier, new snow, the fire under it
#pragma once
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat OLDICE() { return mat(PLAIN, 0x6f98ac, 0xa9c6d0, .9f, 46); }
// glacier ice: dirty year bands along `up`, white fractures that hang inside it, a bluer dark where it is thick. fire 0..1: how much of the glow below comes through it here
static void glacier(Sf &s, v3 up, float fire = 0) { v3 p = s.p; float b = dot(p, up) + .12f * ns(p * 1.3f) + .03f * ns(p * 5.f), y = b * 3.1f; int i = (int)floorf(y); float f = y - i, n = fbm(p * 2.2f, 3); v3 deep = hex(0x3f6c86), pale = hex(0xbcd5dc); s.al = mix3(deep, pale, sat(.45f + .55f * n + .25f * (h1(i, 3) - .5f))); s.al = mix3(s.al, hex(0x4a5a5c), .55f * ss(.10f, .02f, fminf(f, 1 - f)) * h1(i, 5)); s.ln = .35f * ss(.030f, .010f, fminf(f, 1 - f)) * ss(.3f, .7f, h1(i, 5));
  Vo c = voro(V(p.x * 2.3f + n, p.y * 1.5f, p.z * 2.3f) + V(n * .6f, 0, n)); float cr = c.b - c.a; s.al = mix3(s.al, hex(0xe6f2f4), .8f * ss(.05f, .015f, cr) * ss(-.2f, .3f, ns(p * 1.7f))); float bub = ns(V(p.x * 60, p.y * 24, p.z * 60)); s.al = mix3(s.al, hex(0xd6e8ec), .35f * ss(.55f, .75f, bub)); s.wet = .9f; s.gl = 46; if (fire > 0) { s.al = mix3(s.al, hex(0xff9a4a), .62f * fire); s.em = V(1, 1, 1) * (.15f * fire * ss(.55f, 1.f, fire)); } }
// hoar: the wind's side of a thing grows feathers of ice toward the wind w (scene direction)
static void rimed(Sf &s, v3 w, float k) { float a = dot(s.n, w) * .75f + .25f * s.n.y + .10f * ns(s.p * 6.f) + .13f * ns(s.p * 30.f) + .30f * ns(s.p * 85.f) + .18f * ns(s.p * 170.f), f = ss(.72f - k, 1.10f - k, a); s.al = mix3(s.al, mix3(hex(0xb4c9d2), hex(0xe4eef0), .5f + .5f * ns(s.p * 60.f)), f); s.ln *= 1 - f; s.wet *= 1 - .7f * f; }
