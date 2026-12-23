// what the Stilled Spire is made of: pale fitted stone, blued steel and brass, frost that grew in one night and has not moved since
#pragma once
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat SPIRESTONE() { return mat(STONE, 0x4c5562, 0x6c7580, .25f, 26); }
static Mat SBRASS() { return mat(BRASS, 0xa8843e, 0x5a5038, 1, 34); }
// ferns of frost on a flat thing: x, y in its own plane
static float fern(float x, float y, int sd) { float best = 9; for (int k = 0; k < 4; k++) { float a = 1.57f * k + 1.3f * h1(k, sd), ox = .5f * (h1(k, sd, 1) - .5f), oy = .5f * (h1(k, sd, 2) - .5f); float u = (x - ox) * cosf(a) + (y - oy) * sinf(a), v = (y - oy) * cosf(a) - (x - ox) * sinf(a); v += .10f * sinf(u * 3 + k); if (u < 0 || u > .9f) continue; float w = .16f * (1 - u / .9f), f = fabsf(v), br = fabsf(fr((u - f * .8f) * 17) - .5f) / 17; float d = f < w ? fminf(f, br * 1.1f + .02f * f) : f - w + .02f; best = fminf(best, d); } return best; }
static void ferns(Sf &s, float x, float y, float k, int sd) { float d = fern(x, y, sd); s.al = mix3(s.al, hex(0xd2e0e8), k * ss(.0050f, .0012f, d)); }
