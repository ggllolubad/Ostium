// what the Sulphur Pits are made of: black rock hacked by hand, pit props, brimstone where it has sweated through, yellow gas along the floor
#pragma once
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat PITROCK() { return mat(ROCK, 0x2e2a28, 0x4c4440, .3f, 26, 1.4f); }
// hewn rock: how far it stands out: slabs that split along beds, and the short scars of a pick
static float hewn(v3 p) { if (SHAD) return .15f * fabsf(ns(V(p.x * 1.1f, p.y * 1.7f + .35f * p.x, p.z * 1.1f) * 1.6f)); v3 q = V(p.x * 1.1f, p.y * 1.7f + .35f * p.x, p.z * 1.1f); float a = fabsf(ns(q * 1.6f)), b = fabsf(ns(q * 3.7f + V(3, 1, 4))); float st = floorf((p.y + .22f * p.x + .10f * ns(p * 2.f)) / .24f); float o = .16f * a + .07f * b + .055f * (h1((int)st, 7) - .5f); if (PX < .010f) { v3 k = V((p.x + p.z) * 5.5f, (p.y - .6f * (p.x + p.z)) * 13, 2); o += .012f * fabsf(ns(k)) + .006f * ns(p * 24.f); } return o; }
// a bare surface `base` with its rock on it; far off it does not trouble with the rock
IN float rocky(float base, v3 p, float k = 1) { return base > .42f ? base - .32f : base - k * hewn(p); }
// brimstone sweated onto a surface: crust in the cracks and under ledges, crystals where it is thick
static void sulphur(Sf &s, float k) { v3 p = s.p; float n = ns(p * 3.2f) + .5f * ns(p * 8.f) + .25f * ns(p * 23.f), f = ss(.42f, .56f, k + .42f * n); /* bloom: a fine yellow dust, thicker in the middle of a patch, with single small crystals stood up in it here and there (it was one net of cells over everything, like a printed cloth) */ Vo c = voro(p * 74.f + V(ns(p * 30.f), ns(p * 30.f + V(5, 0, 0)), 0)); float gr = .5f + .5f * ns(p * 170.f), cl = ss(.30f, .55f, ns(p * 13.f + V(0, 8, 0))) * (c.r > .45f) * ss(.40f, .26f, c.a); v3 y = mix3(hex(0x947818), hex(0xc8aa34), .25f + .5f * gr + .3f * ns(p * 42.f)); y = mix3(y, mix3(hex(0xd8b830), hex(0xf4e078), c.r), cl); f *= .55f + .45f * ss(.42f, .75f, k + .42f * n); s.al = mix3(s.al, y, f); s.ln = mixf(s.ln, .55f * ss(.10f, .02f, fabsf(c.a - .36f)) * cl, f); s.wet = mixf(s.wet, .25f + .6f * cl, f); }
// the gas: heavy, lies along the ground, y0 its level, drifts in folds
static float gas(v3 p, float y0, float h) { float y = p.y - y0 - .10f * ns(V(p.x * 1.7f, 1, p.z * 1.7f)) - .05f * ns(V(p.x * 4.f, 3, p.z * 4)); return ss(h, 0, y) * sat(.45f + .8f * ns(V(p.x * 2.1f, p.y * 5, p.z * 2.1f)) + .25f * ns(V(p.x * 6, p.y * 9, p.z * 6))); }
static void prop_(v3 foot, v3 top, float r = .085f) { Mat w = mat(WOOD, 0x4a3a28, 0x6c573c, .15f, 18); Obj &o = pole(foot, top, r, r * .92f, w, .10f); o.paint = [](Sf &s) { grime(s, .35f); s.ln = fmaxf(s.ln, .5f * ss(.02f, .006f, fabsf(ns(V(s.q.x * 1.2f, atan2f(s.q.z, s.q.y) * 3, 4)))) ); }; }
