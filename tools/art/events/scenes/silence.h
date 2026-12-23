// what the Silence is made of: snow to the edge of the world and no line where it stops; a sky the same white; everything on it small, black and exact
#pragma once
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat DRIFT() { return mat(SNOW, 0xa8b4c2, 0xe4ebf0, .12f, 12); }
static Mat WHALE() { return mat(BONE, 0xb0a68c, 0x7c7260, .15f, 18); }
// wind-carved snow. h(x, z): what you want of it besides
static Obj &drifts(std::function<float(float, float)> h = nullptr, float rip = .012f) { return ground(DRIFT(), [=](float x, float z) { float n = ns(V(x * .35f, 1, z * .5f)); float y = .10f * n + .035f * ns(V(x * 1.3f, 2, z * 1.7f)); float u = z * 9 + 2.2f * ns(V(x * .8f, 4, z * .6f)) + x * 2.4f, k = ss(-.2f, .4f, ns(V(x * .7f, 5, z * .7f))); y += rip * k * ss(4.5f, .5f, z) * (sinf(u) + .35f * sinf(2 * u + 1)); y += .0014f * ns(V(x * 14, 6, z * 14)); return h ? y + h(x, z) : y; }, .75f); }
// the sky: paler toward the ground, a fine fall of snow in it that has nowhere to land yet
static void whiteout(uint32_t low, uint32_t high) { sky(low, high, .05f); }
static void flakes(int n, float R, int seed) { for (int i = 0; i < n; i++) { v3 c = CAM.e + CAM.R.z * (.7f + R * h1(i, seed)) ; float w = (c - CAM.e).x * 0 + (.7f + R * h1(i, seed)) * .55f; c = c + CAM.R.x * (w * 2 * (h1(i, seed, 1) - .5f)) + CAM.R.y * (w * 1.8f * (h1(i, seed, 2) - .5f)); float r = (.0011f + .0016f * h1(i, seed, 3)) * (.7f + c.z * 0 + R * h1(i, seed)); Obj &o = add(c, r * 1.4f, mat(GLOW, 0xe8eef4, 0xb8c4d0), [=](v3 p) { return ell(p - c, V(r, r * .8f, r)); }); o.pen = 0; o.shad = false; } }
// boot prints from a to b
static float prints(float x, float z, v2 a, v2 b, float step = .62f) { float dx = b.x - a.x, dz = b.y - a.y, l = sqrtf(dx * dx + dz * dz); dx /= l; dz /= l; float t = (x - a.x) * dx + (z - a.y) * dz, s = (z - a.y) * dx - (x - a.x) * dz; if (t < -.2f || t > l + .2f || fabsf(s) > .22f) return 9; int k = lrintf(t / step); float sd = (k & 1) ? .085f : -.085f; float u = t - k * step, v = s - sd; return smin(len2((u - .05f) * .62f, v) - .047f, len2(u + .10f, v) - .037f, .03f); }
