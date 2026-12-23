// room3/things.h: furniture and gear for any room, each in its own small space (metres). Each returns a distance and, by
// `part`, which piece was hit, so the room can colour it. Place one with:  v3 q = rotY(p - V(x, y, z), turn);  if (nearby) put(...)
#pragma once
#include "march.h"
// hanging cloth: s along the line, y down from 0 (negative), n across. kind 0 band, 1 small shift with sleeves, 2 square, 3 long doubled band
static float cloth(float s, float y, float n, float w, float l, int kind, float seed, float &fold) {
  float dr = sat(-y / l), fk = 5.2f / fmaxf(w, .1f), f = (.25f + .75f * dr) * (.05f * sinf(s * fk + seed * 7 + 1.2f * dr) + .028f * sinf(s * fk * 2.3f + seed * 3 - 1.5f * dr)) + .02f * sinf(-y * 3 + seed), t = fabsf(n - f) - .007f; fold = f;
  float hem = .03f * sinf(s * 17 + seed * 5) + .02f * sinf(s * 41 + seed), a = fabsf(s) - w * (1 - .1f * dr), b = fmaxf(y, -y - l - hem);
  if (kind == 1) { float body = fmaxf(fabsf(s) - w * (.42f + .5f * dr), b), sl = fmaxf(fabsf(s) - w * 1.12f, fabsf(y + l * .1f + fabsf(s) * .55f) - l * .1f), neck = len2(s, y + .0f) - w * .2f; a = fmaxf(fminf(body, sl), -neck); b = -9; }
  return fmaxf(t, fmaxf(a, b)); }
// a cradle on rockers. Length 0.9 along X, head at -X.
static float cradle(v3 p, int &part) { part = 0; float fl = 1 + .28f * (p.y - .3f), hl = .42f, hw = .2f * fl;
  float ex = fabsf(p.x) - hl - .06f * (p.y - .3f), out = fmaxf(fmaxf(ex, fabsf(p.z) - hw), fabsf(p.y - .30f) - .16f), in = fmaxf(fmaxf(ex + .025f, fabsf(p.z) - hw + .022f), .165f - p.y); float d = fmaxf(out, -in);
  float hb = fmaxf(fmaxf(fabsf(p.x + hl + .015f) - .016f, fabsf(p.z) - hw), fmaxf(.14f - p.y, len2(p.y - .42f, p.z * 1.05f) - .24f)); d = fminf(d, hb);
  for (float s : {-1.f, 1.f}) { float x = p.x - s * .3f, r = len2(p.y - .52f, p.z); float ro = fmaxf(fmaxf(fabsf(r - .50f) - .024f, fabsf(x) - .02f), fmaxf(p.y - .15f, fabsf(p.z) - .32f)); d = fminf(d, ro); }
  float bl = ell(p - V(.04f, .36f + .02f * ns(p * 9), 0), V(.36f, .12f, .19f)); if (bl < d) { d = bl; part = 1; } return d; }
// a hooded basket cradle, head at -X
static float basket(v3 p, int &part) { part = 0; float r = ell(p - V(0, .2f, 0), V(.42f, .2f, .23f)), a = atan2f(p.z, p.x);
  float hood = ell(p - V(-.2f, .22f, 0), V(.27f, .33f, .24f)); float solid = fminf(fmaxf(r, p.y - .24f), fmaxf(fmaxf(hood, .1f - p.y), p.x + .1f)), in = fminf(ell(p - V(0, .22f, 0), V(.39f, .18f, .2f)), ell(p - V(-.17f, .22f, 0), V(.26f, .30f, .21f)));
  in = fmaxf(in, .06f - p.y); float d = fmaxf(solid, -in) - .006f - .006f * sinf(a * 34) * sinf(p.y * 95); float rim = fabsf(p.y - .24f) < .06f && p.x > -.1f ? len2(r, p.y - .24f) - .016f : 9; d = fminf(d, rim);
  float bl = ell(p - V(.05f, .2f + .015f * ns(p * 10), 0), V(.33f, .08f, .17f)); if (bl < d) { d = bl; part = 1; } return d; }
// a birthing stool: a seat cut out like a horseshoe, three legs, a low curved back. It opens toward -Z.
static float birthStool(v3 p, int &part) { part = 0; float r = len2(p.x, p.z), seat = fmaxf(fmaxf(fabsf(p.y - .40f) - .028f, r - .27f), -fmaxf(fminf(len2(p.x, p.z + .04f) - .12f, fmaxf(fabsf(p.x) - .115f, p.z + .04f)), -9)) - .006f; float d = seat;
  for (int i = 0; i < 4; i++) { float sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1; d = fminf(d, cone(p, V(sx * .17f, .39f, sz * .15f), V(sx * .25f, 0, sz * .23f), .024f, .018f)); }
  d = fminf(d, cone(p, V(-.21f, .17f, .19f), V(.21f, .17f, .19f), .012f, .012f));
  float bk = fmaxf(fmaxf(fabsf(r - .245f) - .013f, fabsf(p.y - .80f + .5f * sq(p.x)) - .055f), .03f - p.z); d = fminf(d, bk); for (float a : {-.95f, -.48f, 0.f, .48f, .95f}) { v3 q = V(sinf(a) * .245f, .42f, cosf(a) * .245f); d = fminf(d, cone(p, q, q + V(0, .36f, 0), .011f, .011f)); } return d; }
// a hide boat stood on its edge to dry, its inside toward -Z: withy ribs, a thick plaited rim, one seat plank. Radius about 0.75.
static float coracle(v3 p, int &part) { part = 0; v3 c = V(p.x / 1.12f, p.y, p.z); float o = ell(c, V(.72f, .72f, .42f)), sh = fmaxf(fabsf(o + .015f) - .014f, -p.z); float d = sh;
  if (p.z < .34f && o < .02f) { float rx = fabsf(fr(p.x * 4.2f + .5f) - .5f) / 4.2f, ry = fabsf(fr(p.y * 4.2f + .5f) - .5f) / 4.2f; float ribs = len2(fminf(rx, ry), fabsf(o + .038f)) - .013f; if (ribs < d && p.z > 0) { d = ribs; part = 1; } }
  float r = len2(c.x, c.y), rim = len2(r - .72f, p.z) - .032f - .006f * sinf(atan2f(c.y, c.x) * 46 + p.z * 60); if (rim < d) { d = rim; part = 1; }
  float seat = box(p - V(0, .06f, .07f), V(.76f, .10f, .014f), .006f); if (seat < d) { d = seat; part = 2; } return d; }
// a net between two points, sagging, l metres deep: `u` 0..1 along, returns the cord's distance
static float net(v3 p, v3 a, v3 b, float l, float sag, float cell) { v3 ab = b - a; float L2 = dot(ab, ab), u = clampf(dot(p - a, ab) / L2, 0, 1), L = sqrtf(L2); v3 c = a + ab * u; v3 nn = nrm(V(-ab.z, 0, ab.x)); float top = c.y - sag * 4 * u * (1 - u), y = p.y - top, fo = .07f * sinf(u * 19) * sat(-y / l) + .05f * sinf(u * 43 - y * 3) * sat(-y / l), n = dot(p - c, nn) - fo;
  float s = u * L / cell, t = (y + .12f * sinf(u * 12) * sat(-y / l)) / cell, g1 = fabsf(fr(s + t) - .5f), g2 = fabsf(fr(s - t) - .5f), g = (.5f - fmaxf(g1, g2)) * cell * .7f; float k = len2(n, g) - .0045f, lim = fmaxf(fmaxf(y, -y - l * (.75f + .25f * sinf(u * 9 + 1))), len(p - c - V(0, y, 0)) - .2f); float body = fmaxf(k, lim), hd = fmaxf(len2(n, y) - .012f, lim - .02f); return fminf(body, hd) * .8f; }
// limp weed hanging from a: length l, a strap with ruffled edges
static float weed(v3 p, v3 a, float l, float w, float seed) { float y = a.y - p.y, t = sat(y / l), x = p.x - a.x - .05f * sinf(y * 4 + seed) * t - .1f * (h1((int)seed) - .5f) * t, z = p.z - a.z - .04f * sinf(y * 3 + seed * 2); float ww = w * (.5f + .8f * sinf(3.1416f * sqrtf(sat(t * .94f + .03f)))) * (1 + .25f * sinf(y * 40 + seed)); z += .3f * w * sinf(x / w * 2.4f + y * 9); return fmaxf(fmaxf(fabsf(x) - ww, fabsf(z) - .007f), fmaxf(-y, y - l)) * .7f; }
// a child's turnshoe, toe toward +X, 15 cm
static float shoe(v3 p) { float d = smin(ell(p - V(.035f, .022f, 0), V(.052f, .026f, .027f)), ell(p - V(-.035f, .034f, 0), V(.036f, .04f, .025f)), .02f); d = fmaxf(d, -ell(p - V(-.035f, .075f, 0), V(.026f, .035f, .017f))); return fmaxf(d, -p.y); }
