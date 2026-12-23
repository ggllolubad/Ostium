// what the Storm Foundry is made of: soot-black brick, bronze plate, slag, bolts of lightning, the open thunderhead overhead
#pragma once
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat SOOTBRICK() { return mat(STONE, 0x38302c, 0x54463c, .15f, 20); }
static Mat BRONZE() { return mat(BRASS, 0x8a5e30, 0x3f5a4a, .95f, 30); }
static Mat COPPER() { return mat(BRASS, 0x9c5a34, 0x46685a, 1, 34); }
static Mat HOTIRON() { return mat(GLOW, 0xff8a30, 0x606060); }
// lightning: a jagged line that forks. bright core, its light is a separate lamp
static void bolt(v3 a, v3 b, float r, int n, int seed, uint32_t col = 0xe8f0ff, int forks = 3) { Mat m = mat(GLOW, col, 0xc0c0c0); std::vector<v3> p; float L = len(b - a); for (int i = 0; i <= n; i++) { float t = i / (float)n, e = L * .16f * sinf(PI * t) + .004f; p.push_back(mix3(a, b, t) + V(h1(i, seed) - .5f, .6f * (h1(i, seed, 1) - .5f), h1(i, seed, 2) - .5f) * (i && i < n ? e : 0)); } one([&] { for (int i = 0; i < n; i++) { v3 u = p[i], v = p[i + 1]; float r0 = r * (1 - .5f * i / n), r1 = r * (1 - .5f * (i + 1) / n); Obj &o = add((u + v) * .5f, len(v - u) * .5f + r * 2, m, [=](v3 q) { return cone(q, u, v, r0, r1); }); o.shad = false; } }); if (forks > 0) for (int k = 0; k < forks; k++) { int i = 1 + (int)(h1(k, seed, 7) * (n - 2)); v3 d = nrm(b - a), s = V(h1(k, seed, 8) - .5f, h1(k, seed, 9) - .5f, h1(k, seed, 10) - .5f); bolt(p[i], p[i] + (d * .6f + s * 1.5f) * (L * .30f), r * .5f, std::max(3, n / 2), seed + 31 + k, col, 0); } }
// a face that has worked at the fire all its life: soot in the lines, burns, sweat
static void sooty(Sf &s, float k = .6f) { float n = ns(s.p * 11.f) + .5f * ns(s.p * 34.f); s.al = mix3(s.al, hex(0x1a1512), k * ss(-.2f, .8f, n)); s.wet = fmaxf(s.wet, .55f * ss(.1f, .5f, ns(s.p * 26.f))); s.gl = 40; }
// a smith's apron: scorched hide from the breast to the shins, tied behind
static Obj &apron(const Person &P, Mat m, float top = .16f, float l = .62f, float w = .155f) { v3 c = P.wst; float s = P.s, sd = NSEED; Obj &o = add(c - P.Rw.y * (l * .4f * s), (l * .75f + .2f) * s, m, [=](v3 p) { float y = dot(p - c, P.Rw.y) / s; float d = y > -.05f ? trunk(p, P, .034f * s) : 9; float t = sat((-y - .05f) / l); v3 k = (P.kn[0] + P.kn[1]) * .5f, a = c + P.Rw.z * (.150f * s), b = k + P.Rp.z * (.115f * s) + (k - c) * .15f; v3 e = mix3(a, b, sat(t * 1.1f)); float x = dot(p - c, P.Rw.x) / s, z = dot(p - e, P.Rp.z) / s; float f = .012f * sinf(x * 26 + 2 * ns(V(x * 5, y * 4, sd))) * t + .02f * t * sinf(x * 9 + sd); float sh = (z - .012f + 2.2f * x * x - f) * s; d = y > -.05f ? mixf(sh, d, ss(-.05f, .02f, y)) : sh; float side = fabsf(x) - w - .05f * t + (y > .02f ? .55f * (y - .02f) : 0) ; float front = -dot(p - c, P.Rw.z) - .0f; float r = fmaxf(fabsf(d) - .006f * s, fmaxf(side * s, fmaxf((y - top) * s, (-y - l - .02f * ns(V(x * 14, sd, 0))) * s))); return fmaxf(r, front); }); o.k = .5f; return o; }
