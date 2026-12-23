// what the Boiling Baths are made of: veined marble gone yellow, small-stone mosaic, green bronze, gilt nobody polished, steam
#pragma once
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
static Mat MARBLE(float dark = 1) { Mat m = mat(PLAIN, 0x9a9080, 0xc4b89e, .65f, 50); m.a = m.a * dark; m.b = m.b * dark; return m; }
// veins that run through the block, cracks, the brown of a hundred years of steam
static void veined(Sf &s, float stain = .5f) { v3 p = s.p; float w = fbm(p * 1.7f, 4), v = fabsf(ns(V(p.x * 1.3f + w * 2.2f, p.y * 1.1f - w, p.z * 1.4f + w))), v2 = fabsf(ns(V(p.x * 3.1f + w * 3, p.y * 2.7f + 4, p.z * 3.3f - w * 2))); s.al = mix3(s.al, hex(0x6a6a68), .55f * ss(.10f, .0f, v)); s.al = mix3(s.al, hex(0x7a6048), .45f * ss(.05f, .0f, v2)); s.ln = fmaxf(s.ln, .35f * ss(.020f, .004f, v)); s.al = mix3(s.al, hex(0x5a4430), stain * .6f * ss(-.1f, .6f, ns(V(p.x * 5, p.y * .9f, p.z * 5)) + .3f * ns(p * 14.f))); s.wet = fmaxf(s.wet, .5f); }
// mosaic: small stones in courses. pat(x, z) -> 0..1 picks between two colours
static void mosaic(Sf &s, float x, float z, float cell, std::function<v3(float, float)> col) { float u = x / cell + .16f * ns(V(x * 9, 1, z * 9)), v = z / cell + .16f * ns(V(x * 9, 5, z * 9)); int i = (int)floorf(u), j = (int)floorf(v); float fu = u - i, fv = v - j, e = fminf(fminf(fu, 1 - fu), fminf(fv, 1 - fv)); s.al = col((i + .5f) * cell, (j + .5f) * cell) * (.78f + .44f * h1(i, j)); if (s.px < cell * .30f) { s.ln = fmaxf(s.ln, .75f * ss(.14f, .06f, e)); } else s.al = s.al * .86f; s.al = s.al * mixf(.6f, 1, ss(.05f, .18f, e)); s.wet = .75f; s.gl = 40; }
// steam standing on a surface at y0: thick at the foot, torn above
static float steam(v3 p, float y0, float h, float seed = 0) { float y = p.y - y0; return ss(-.01f, .03f, y) * ss(h, .0f, y) * sat(.22f + .95f * ns(V(p.x * 2.6f + y * .8f + seed, y * 1.9f, p.z * 2.6f)) + .4f * ns(V(p.x * 6.5f, y * 4.2f + seed, p.z * 6.5f))); }
// skin that has been in it: pale, swollen, loose, red where it is thin
static void boiled(Sf &s, float k = .7f) { v3 p = s.q; float n = ns(p * 9.f) + .5f * ns(p * 27.f), sl = ns(V(p.x * 21, p.y * 13, p.z * 21)); s.al = mix3(s.al, hex(0xb86a5a), k * .75f * ss(.1f, .6f, n)); s.al = mix3(s.al, hex(0xd8cab4), k * .6f * ss(.2f, .55f, sl)); s.ln = fmaxf(s.ln, .55f * k * ss(.035f, .010f, fabsf(sl - .30f))); Vo c = voro(p * 42.f); if (c.r < .14f * k && c.a < .34f) { s.al = mix3(hex(0xe0ccb0), hex(0xc88a70), c.a * 2.4f); s.ln = fmaxf(s.ln, .5f * ss(.06f, .02f, fabsf(c.a - .32f))); } s.wet = .95f; s.gl = 46; }
