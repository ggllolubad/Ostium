// room3/march.h: a room built in real space, then seen by the fight camera (2026-12-22).
// A room file (<room>.cpp) says where everything IS (a distance field, in metres) and what it is made of; this file walks a
// ray for every picture point and writes down what the camera sees there: how far, which way the surface faces, whose it is,
// its own colour, the light that really reaches it (with shadows), how closed in it is, and any line engraved in it.
// ink.py then draws that in the house style (ink outline, cel tones, hatching, worn edges, grit).
//
// Axes: X right, Y up, Z away from the camera, metres. Floor Y = 0. Camera: horizon 300, eye 1.2 m, focal 652, cx 740.
//
// A room file defines, before including main.h at its foot:
//   H    map(v3 p)            nearest distance, object id (> 0) and material; use put(h, d, id) to add things
//   void surf(Sf &s)          s.p, s.n, s.id in; s.al (colour), s.wet 0..1, s.ln (drawn line 0..1), s.em (own light) out
//   void lights(Sf &s, ...)   see main.h: L_SUN (parallel, shadowed, also makes the shafts), up to 4 lamps, a weak fill
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include <algorithm>
struct v3 { float x, y, z; };
struct v2 { float x, y; };
#define IN static inline __attribute__((always_inline))
IN v3 V(float x, float y, float z) { return {x, y, z}; }
IN v3 operator+(v3 a, v3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
IN v3 operator-(v3 a, v3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
IN v3 operator*(v3 a, v3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
IN v3 operator*(v3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
IN v3 operator*(float k, v3 a) { return a * k; }
IN v3 operator-(v3 a) { return {-a.x, -a.y, -a.z}; }
IN float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
IN v3 cross(v3 a, v3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
IN float len(v3 a) { return sqrtf(dot(a, a)); }
IN float len2(float x, float y) { return sqrtf(x * x + y * y); }
IN v3 nrm(v3 a) { float l = len(a); return l > 1e-9f ? a * (1 / l) : a; }
IN float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
IN float sat(float x) { return clampf(x, 0, 1); }
IN float mixf(float a, float b, float t) { return a + (b - a) * t; }
IN v3 mix3(v3 a, v3 b, float t) { return a + (b - a) * t; }
IN float ss(float a, float b, float x) { float t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); }   // smoothstep; a > b also works
IN float fr(float x) { return x - floorf(x); }
IN float sq(float x) { return x * x; }
// colour from 0xRRGGBB, in the picture's own (sRGB) numbers: ink.py works in them too
IN v3 hex(uint32_t c) { return {((c >> 16) & 255) / 255.f, ((c >> 8) & 255) / 255.f, (c & 255) / 255.f}; }
// ---------------------------------------------------------------- joining shapes
IN float smin(float a, float b, float k) { float h = fmaxf(k - fabsf(a - b), 0) / k; return fminf(a, b) - h * h * k * .25f; }
IN float smax(float a, float b, float k) { return -smin(-a, -b, k); }
IN v3 rotY(v3 p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x - s * p.z, p.y, s * p.x + c * p.z}; }
IN v3 rotX(v3 p, float a) { float c = cosf(a), s = sinf(a); return {p.x, c * p.y - s * p.z, s * p.y + c * p.z}; }
IN v3 rotZ(v3 p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x - s * p.y, s * p.x + c * p.y, p.z}; }
// ---------------------------------------------------------------- chance and noise
IN uint32_t hu(uint32_t x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
IN uint32_t hi3(int x, int y, int z) { return hu((uint32_t)x * 0x9E3779B1u ^ hu((uint32_t)y * 0x85EBCA77u ^ hu((uint32_t)z * 0xC2B2AE3Du + 0x27D4EB2Fu))); }
IN float h1(int x, int y = 0, int z = 0) { return hi3(x, y, z) * (1.f / 4294967296.f); }
// smooth noise in -1..1
static float ns(v3 p) {
  float fx = floorf(p.x), fy = floorf(p.y), fz = floorf(p.z); int x = (int)fx, y = (int)fy, z = (int)fz;
  float u = p.x - fx, v = p.y - fy, w = p.z - fz; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  float a = mixf(mixf(h1(x, y, z), h1(x + 1, y, z), u), mixf(h1(x, y + 1, z), h1(x + 1, y + 1, z), u), v);
  float b = mixf(mixf(h1(x, y, z + 1), h1(x + 1, y, z + 1), u), mixf(h1(x, y + 1, z + 1), h1(x + 1, y + 1, z + 1), u), v);
  return (a + (b - a) * w) * 2 - 1;
}
static float fbm(v3 p, int o) { float s = 0, a = .5f; for (int i = 0; i < o; i++) { s += a * ns(p); p = V(p.y * 1.63f + p.x * 1.22f + 7.1f, p.y * 1.22f - p.x * 1.63f + 3.7f, p.z * 2.03f + 1.3f); a *= .5f; } return s; }
// nearest-cell distances (F1, F2) with a chance number for the cell: pebbles, barnacles, cracked mud
struct Vo { float a, b, r; };
#include "near27.h"
#if defined(__AVX512F__)
static Vo voro(v3 p) { Near2 n = near27(p); return {sqrtf(n.a), sqrtf(n.b), hu(n.h) * (1.f / 4294967296.f)}; }
static float facets(v3 p, float cell, float amp) { Near2 n = near27(p * (1 / cell)); uint32_t g = hu(n.h); v3 t = {(g & 255) / 128.f - 1, ((g >> 8) & 255) / 128.f - 1, ((g >> 16) & 255) / 128.f - 1}; return amp * (dot(n.c, t) * .8f + ((g >> 24) / 255.f - .5f) * .7f) * ss(0, .16f, sqrtf(n.b) - sqrtf(n.a)); }
#else
static Vo voro(v3 p) { int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); Vo o{9, 9, 0};
  for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { uint32_t h = hi3(X + i, Y + j, Z + k);
    v3 q = {X + i + (h & 1023) / 1023.f - p.x, Y + j + ((h >> 10) & 1023) / 1023.f - p.y, Z + k + ((h >> 20) & 1023) / 1023.f - p.z}; float d = dot(q, q);
    if (d < o.a) { o.b = o.a; o.a = d; o.r = hu(h) * (1.f / 4294967296.f); } else if (d < o.b) o.b = d; }
  o.a = sqrtf(o.a); o.b = sqrtf(o.b); return o; }
#endif
// ---------------------------------------------------------------- shapes (centred at the origin)
IN float box(v3 p, v3 b, float r = 0) { float x = fabsf(p.x) - b.x + r, y = fabsf(p.y) - b.y + r, z = fabsf(p.z) - b.z + r;
  return sqrtf(sq(fmaxf(x, 0)) + sq(fmaxf(y, 0)) + sq(fmaxf(z, 0))) + fminf(fmaxf(x, fmaxf(y, z)), 0) - r; }
IN float ell(v3 p, v3 r) { float k0 = len(V(p.x / r.x, p.y / r.y, p.z / r.z)), k1 = len(V(p.x / (r.x * r.x), p.y / (r.y * r.y), p.z / (r.z * r.z))); return k0 < 1e-4f ? -fminf(r.x, fminf(r.y, r.z)) : k0 * (k0 - 1) / k1; }
IN float cylY(v3 p, float r, float h, float e = 0) { float a = len2(p.x, p.z) - r + e, b = fabsf(p.y) - h + e; return fminf(fmaxf(a, b), 0) + len2(fmaxf(a, 0), fmaxf(b, 0)) - e; }
IN float cylX(v3 p, float r, float h, float e = 0) { return cylY(V(p.y, p.x, p.z), r, h, e); }
IN float cylZ(v3 p, float r, float h, float e = 0) { return cylY(V(p.x, p.z, p.y), r, h, e); }
// a limb from a to b, radius ra to rb: poles, ropes, roots, drips
IN float cone(v3 p, v3 a, v3 b, float ra, float rb) { v3 pa = p - a, ba = b - a; float h = sat(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - mixf(ra, rb, h); }
// ---------------------------------------------------------------- what a ray finds
struct H { float d; int id; };
// SKIP_ID: that material is left out of the room (tools/art/room_plate.py: what stands behind a flame that the game lets burn itself)
#ifndef SKIP_ID
#define SKIP_ID -1
#endif
// SKIP_BOXES: x0, x1, y0, y1, z0, z1, id (-1: whatever is in it), one box after another: what hangs there is left out as well (tools/art/room_hang.py: the game swings it itself). A box holds
// the whole of the thing and nothing else of that material. main.h tells where the question is asked (MP_)
#ifdef SKIP_BOXES
static const float SB_[][7] = {SKIP_BOXES}; static thread_local v3 MP_ = {0, 0, 0};
IN bool gone_(int id) { for (auto &b : SB_) if (MP_.x > b[0] && MP_.x < b[1] && MP_.y > b[2] && MP_.y < b[3] && MP_.z > b[4] && MP_.z < b[5] && (b[6] < 0 || id % 1000 == (int)b[6])) return true; return false; }
#endif
IN void put_(H &h, float d, int id) { if (SKIP_ID >= 0 && id % 1000 == SKIP_ID) return;
  #ifdef SKIP_BOXES
  if (gone_(id)) return;
  #endif
  if (d < h.d) { h.d = d; h.id = id; } }
// put(h, distance, id) as a macro so that the distance is worked out BEFORE the id: many shapes say by `part` which piece was hit, and
// put(h, cask(q, .., part), part ? IRON : WOOD) as a plain call read `part` too early (stale colours: rooms2, 06:00)
#define put(h, d, id) do { float put_d = (d); put_(h, put_d, (id)); } while (0)
struct Sf { v3 p, n, v; int id; float Z, px; v3 al, em; float wet, ln, gl; v3 gv; float sky; };   // gv: light that comes from inside (ice, wax, glass lit from behind), added to the lit colour | sky 1: no air over it
//   // gl: polish of a wet or metal sheen
// the size of one picture point at the surface being looked at, metres: finer marks than this are left out
// SHAD: this question is a shadow's or a closeness test: small marks do not matter to it
static thread_local int SHAD = 0;
static thread_local float PX = .01f;
static thread_local int VIS = 1; static int GROUP = 0;
// ---------------------------------------------------------------- MATERIAL SHAPES, shared by every room
// The point on a smooth base shape that lies under p. Work out ALL relief (beds, joints, stones, noise) there, never at p itself:
// relief that changes with depth makes rays fall through the surface (black ragged patches, rings of false shadow).
template <class F> static v3 onto(F f, v3 p, float a) { const float e = .02f; for (int i = 0; i < 3; i++) { v3 g = {f(V(p.x + e, p.y, p.z)) - a, f(V(p.x, p.y + e, p.z)) - a, f(V(p.x, p.y, p.z + e)) - a}; float l = dot(g, g) / (e * e); p = p - g * (a / e / fmaxf(l, .25f)); if (fabsf(a) < .12f || i == 2) break; a = f(p); if (fabsf(a) < .03f) break; } return p; }
// Broken faces: the stone parted along flat, tilted planes about `cell` metres wide; amp is how far they stand apart. Metres out.
#if !defined(__AVX512F__)
static float facets(v3 p, float cell, float amp) { p = p * (1 / cell); int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); float a = 9, b = 9; v3 c = {0, 0, 0}; uint32_t H = 0;
  for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { uint32_t h = hi3(X + i, Y + j, Z + k); v3 q = {X + i + (h & 1023) / 1023.f, Y + j + ((h >> 10) & 1023) / 1023.f, Z + k + ((h >> 20) & 1023) / 1023.f}, r = q - p; float d = dot(r, r); if (d < a) { b = a; a = d; c = r; H = h; } else if (d < b) b = d; }
  uint32_t g = hu(H); v3 t = {(g & 255) / 128.f - 1, ((g >> 8) & 255) / 128.f - 1, ((g >> 16) & 255) / 128.f - 1}; return amp * (dot(c, t) * .8f + ((g >> 24) / 255.f - .5f) * .7f) * ss(0, .16f, sqrtf(b) - sqrtf(a)); }
#endif
// Bedded, jointed rock. Beds lie across `up` (tilt it a little), pinch out and swell; some are split by leaning joints into blocks
// that stand out, lean over the bed below, or have fallen. Returns how far the rock comes OUT here (metres, about 0..amp), the
// distance to the nearest parting (for drawing it), the bed's number and a chance number of the block. Ask it at onto(...), never at p.
// T bed thickness | J joint spacing | amp how unevenly the beds stand out | M metres between the master joints, upright clefts that
// part the wall into great masses (0: none) | worn: 0 fresh breaks, 1 sea-rounded
struct Strata { v3 up, a, b; float T, J, amp, M, seed; };
struct Bed { float out, edge; int i; float h; };
static Bed strata(v3 p, const Strata &S, float worn) {
  int sd = (int)S.seed; float pu = dot(p, S.up), pa = dot(p, S.a), pb = dot(p, S.b), w0 = ns(p * .45f + V(S.seed, 0, 0)), w1 = ns(p * .8f + V(0, S.seed, 5)), w2 = ns(p * 2.3f + V(S.seed, 7, 1));
  float b = (pu + .2f * w0 + .025f * w2) / S.T; b += .38f * sinf(b * 1.7f + S.seed) + .1f * sinf(b * 4.3f) + .42f * ns(V(pa * .42f, b * .75f, pb * .42f + S.seed));
  int i = (int)floorf(b); float fb = b - i, hb = h1(i, sd, 1), hb2 = h1(i, sd, 7), Ji = S.J * (.7f + 1.8f * hb2 * hb2), lean = (h1(i, sd, 9) - .5f) * 1.3f * S.T * (fb - .5f);
  float ja = (pa + .34f * w1 + .07f * w2 + lean) / Ji + 9 * hb, jb = (pb + .34f * w0 + .07f * w2 - lean) / Ji + 17 * hb; int j = (int)floorf(ja), k = (int)floorf(jb);
  float la = (ja - j) * Ji, ra = Ji - la, lb = (jb - k) * Ji, rb = Ji - lb, shut = .8f;                 // most joints never opened: their blocks are one
  if (j & 1) { if (h1(i, j, sd) < shut) { la = 9; j--; } } else if (h1(i, j + 1, sd) < shut) ra = 9;
  if (k & 1) { if (h1(i, k, sd + 1) < shut) { lb = 9; k--; } } else if (h1(i, k + 1, sd + 1) < shut) rb = 9;
  if (hb2 > .62f) { la = ra = lb = rb = 9; j = k = 0; }                                                 // whole beds without a joint
  float ej = fminf(fminf(la, ra), fminf(lb, rb)), ev = fminf(fb, 1 - fb) * S.T, w = mixf(.065f, .16f, worn), hc = h1(i * 7 + j, k, sd + 3), e = fminf(ev, ej * 1.5f);
  float o = (hb * .62f + hc * .38f) * S.amp + (fb - .45f) * .34f * S.amp * (1 - .6f * worn); if (hc < .16f) o -= .55f * S.amp;   // each bed leans out over the one below; some blocks are gone
  if (PX < .065f) { float fc = facets(p, .62f, .13f * (1 - .75f * worn)) + facets(p + V(3, 1, 2), .25f, .03f * (1 - .8f * worn)); o += fc; }
  float D = mixf(.3f * S.amp, o, ss(0, w * 1.7f, e)) - (.045f + .05f * worn) * (1 - ss(0, w * .5f, ev)) - .045f * (1 - worn * .5f) * (1 - ss(0, w * .5f, ej));
  if (S.M > 0) { float m = (pa + .8f * pb + .45f * ns(p * .6f + V(2, 2, S.seed)) + .12f * w2) / S.M + S.seed * .37f; int mi = (int)floorf(m); float f = m - mi, em = fminf(f, 1 - f) * S.M;
    D += (h1(mi, sd, 21) - .5f) * .45f * ss(0, .5f, em) - .34f * sq(1 - ss(0, .24f, em)); e = fminf(e, em); }
  return {D, e, i, hc}; }
// Sawn or hewn wood: how far the grain stands out (small), along axis `u` across `v`
IN float grain(float u, float v, float seed) { return .5f + .5f * sinf(v * 95 + 5 * ns(V(u * 1.4f, v * 9, seed)) + 2.5f * ns(V(u * 5, v * 30, seed + 4))); }
// A cask lying along X, its middle at the origin; r at the ends, R at the belly, half length hl. Adds staves, hoops, a sunk head.
static float cask(v3 p, float r, float R, float hl, int &part) {
  float t = clampf(p.x / hl, -1.05f, 1.05f), rad = len2(p.y, p.z), prof = mixf(R, r, t * t), a = atan2f(p.z, p.y);
  float st = fr(a * 18 / 6.28318f), g = .006f * (1 - ss(0, .09f, fminf(st, 1 - st)));
  float body = fmaxf(rad - prof + g, fabsf(p.x) - hl), sunk = fmaxf(rad - prof + .03f, hl - .045f - fabsf(p.x)); body = fmaxf(body, -sunk);
  part = 0; float hoop = 9; for (float hx : {.86f, .52f}) { float d = len2(fmaxf(fabsf(fabsf(p.x) - hl * hx) - .024f, 0), fmaxf(fabsf(rad - prof - .004f) - .01f, 0)) - .004f; hoop = fminf(hoop, d); }
  if (hoop < body) { part = 1; return hoop; } if (fabsf(p.x) > hl - .06f && rad < prof - .02f) part = 2; return body; }
// a light with a place: colour, strength, reach in metres, and whether things in front of it throw shadows
struct Lamp { v3 p, c; float I, r; int sh; };
