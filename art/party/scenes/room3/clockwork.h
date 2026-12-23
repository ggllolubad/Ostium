// room3/clockwork.h: round towers, stairs on a round wall, clocks, wheels and brass (the Stilled Spire; any observatory or clock room). rooms2, 2026-12-23.
// A round room: centre (cx, cz), radius R. Its wall's distance from inside is  R - len2(p.x - cx, p.z - cz); angle a = atan2(x - cx, z - cz), 0 straight away
// from us, + to the right; u = a * R runs along the wall, y up: feed (u, y) to ashlar(), and turn things to the wall with onWall().
#pragma once
#include "march.h"
#include "stone.h"
struct Round { float cx, cz, R; };
IN float rWall(const Round &r, v3 p) { return r.R - len2(p.x - r.cx, p.z - r.cz); }
IN float rAng(const Round &r, v3 p) { return atan2f(p.x - r.cx, p.z - r.cz); }
// the space of a thing fixed to the round wall at angle a, height y: x along the wall (to the right), y up, z into the wall (so the thing stands toward -z)
IN v3 onWall(const Round &r, v3 p, float a, float y) { float c = cosf(a), s = sinf(a), x = p.x - r.cx, z = p.z - r.cz; return {c * x - s * z, p.y - y, s * x + c * z - r.R}; }
IN v3 wallPoint(const Round &r, float a, float y, float in) { return {r.cx + (r.R - in) * sinf(a), y, r.cz + (r.R - in) * cosf(a)}; }
// A stair of stone treads built into the round wall: it climbs as the angle falls from a0 (height y0) to a1 (height y1). wd metres wide, each tread's
// foot stepped underneath. Returns distance; tr the tread's number, top: how far across the tread (0 at the wall)
static float helix(const Round &r, v3 p, float a0, float y0, float a1, float y1, float wd, float &tr, float &across) { float a = rAng(r, p), w = rWall(r, p), run = .31f / (r.R - wd * .5f); int n = (int)roundf(fabsf(a1 - a0) / run); float da = (a1 - a0) / n, dy = (y1 - y0) / n, t = (a - a0) / da, i = clampf(floorf(t), 0, n - 1); tr = i; across = w; float d = 9;
  for (float k = i - 1; k <= i + 1; k++) { if (k < 0 || k > n - 1) continue; float h = h1((int)k, 77), e = (fabsf((t - k - .5f) * da) - fabsf(da) * .5f) * (r.R - w), yt = y0 + dy * (k + 1) + .012f * (h - .5f), th = dy + .13f; float worn = .030f * expf(-sq((w - wd * .55f) / (wd * .22f))); float b = fmaxf(fabsf(p.y - (yt - th * .5f - worn * .5f)) - th * .5f + worn * .5f, fmaxf(w - wd - .02f * h, e)); d = fminf(d, b); }
  if (t < 0 || t > n) d = fmaxf(d, .02f + fabsf(t < 0 ? t * da : (t - n) * da) * (r.R - w) * .8f); return d * .85f; }
// a toothed wheel lying in the xy plane, thickness th. Its hub at the origin. part 0 rim and teeth, 1 spokes, 2 hub
static float wheel(v3 p, float R, int teeth, float th, int spokes, float turn, int &part) { float r = len2(p.x, p.y), a = atan2f(p.y, p.x) + turn; part = 0; if (r > R + .5f || fabsf(p.z) > .5f + th) return fmaxf(r - R - .1f, fabsf(p.z) - th); float P = 6.28318f / teeth, tt = fabsf(fr(a / P) - .5f) * P * r, H = 6.28318f / teeth * R * .62f; float tooth = fmaxf(tt - (P * R) * (.27f - .10f * sat((r - R + H) / H)), fmaxf(r - R, R - H * 1.4f - r)), rim = fmaxf(r - R + H, R - H - R * .11f - .02f - r), z = fabsf(p.z) - th;
  float d = fmaxf(fminf(tooth, rim), z); float SP = 6.28318f / spokes, st = fabsf(fr(a / SP) - .5f) * SP * r; float sp = fmaxf(fmaxf(st - R * (.030f + .035f * (1 - r / R)), r - R + H), z + th * .45f); if (sp < d) { d = sp; part = 1; } float hb = fmaxf(r - R * .16f, fabsf(p.z) - th * 1.9f); hb = fminf(hb, fmaxf(r - R * .06f, fabsf(p.z) - th * 3.2f)); if (hb < d) { d = hb; part = 2; } return d * .9f; }
// Marks of a clock face at (x, y) from its middle, R its radius: 1 where ink or metal lies. Hour strokes, minute track, and the two hands at one minute
// to twelve. hands 0: the face only. back: seen from behind (turned over)
static float dialInk(float x, float y, float R, float px, bool hands, bool back) { if (back) x = -x; float r = len2(x, y) / R, a = atan2f(x, y); float aa = fmaxf(px / R * .7f, .004f), m = 0; auto ln = [&](float d, float w) { m = fmaxf(m, ss(w + aa, w - aa, d)); };
  ln(fabsf(r - .93f), .008f); ln(fabsf(r - .82f), .006f); float mn = fabsf(fr(a / 6.28318f * 60 + .5f) - .5f) / 60 * 6.28318f * r; if (r > .82f && r < .93f) ln(mn, .006f);
  int h = ((int)roundf(a / 6.28318f * 12) % 12 + 12) % 12; float da = a - roundf(a / 6.28318f * 12) / 12 * 6.28318f, u = da * r, v = r - .68f; static const char *N[12] = {"XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"}; const char *c = N[h]; int n = (int)strlen(c); float cw = .062f, x0 = -(n - 1) * cw * .5f;
  if (fabsf(v) < .10f) for (int i = 0; i < n; i++) { float q = u - x0 - i * cw, k = v / .085f; if (fabsf(k) > 1) continue; if (c[i] == 'I') ln(fabsf(q), .010f); else if (c[i] == 'X') { ln(fabsf(q - k * .024f), .010f); ln(fabsf(q + k * .024f), .005f); } else { float e = .026f * (k + 1) * .5f; ln(fabsf(q - e), .005f); ln(fabsf(q + e), .010f); } }
  if (hands) { auto hd = [&](float ang, float L, float w) { float hx = x / R * cosf(ang) - y / R * sinf(ang), hy = x / R * sinf(ang) + y / R * cosf(ang); if (hy > -.16f && hy < L) ln(fabsf(hx), w * (1 - .75f * sat(hy / L)) + .010f * expf(-sq((hy - L * .62f) / .05f)) * 2.f); }; hd(-6.28318f / 60, .88f, .022f); hd(-6.28318f / 720, .54f, .034f); ln(r, .055f); }
  return m; }
// old brass: olive-brown, dull, green in the hollows; it never shines like gold. burn 0..1: where the strike ran it is blue-green and branched
static void brassSurf(Sf &s, float verd) { v3 p = s.p; float n = fbm(p * 5.f, 3), d = ns(V(p.x * 7, p.y * 1.2f, p.z * 7)); s.al = mix3(hex(0x4a3f24), hex(0x7d6a3a), .5f + .6f * n); s.al = mix3(s.al, hex(0x47685c), verd * ss(-.05f, .5f, d + n)); s.wet = .7f; s.gl = 26; }
// the burn a lightning strike leaves: branching lines, metres to the nearest. q on the surface, cell the size of the branches
static float strike(v3 q, float cell) { v3 w = q * (1 / cell); w = w + .45f * V(ns(w * 1.6f), ns(w * 1.6f + V(5, 0, 0)), ns(w * 1.6f + V(0, 5, 0))); float a = fabsf(ns(w)), b = fabsf(ns(w * 2.3f + V(3, 1, 7))), k = ss(-.2f, .3f, ns(w * .6f + V(9, 9, 9))); return fminf(a * .45f + .06f * (1 - k), b * .22f + .05f * (1 - k) + .02f) * cell; }
static void struck(Sf &s, float d, float w, float k) { if (k <= 0) return; float a = k * ss(w * 1.5f, w * .4f, d); s.al = mix3(s.al, V(.16f, .50f, .40f), a); s.al = mix3(s.al, V(.05f, .06f, .06f), .6f * k * ss(w * 4, w * 1.4f, d) * (1 - a)); s.gv = s.gv + V(.03f, .16f, .11f) * a; }
// a bracket or long-case clock's body, w wide, h tall, dp deep, on y 0, face toward -z: part 0 case, 1 face, 2 glass door dark
static float caseClock(v3 p, float w, float h, float dp, float R, int &part) { part = 0; float b = box(p - V(0, h * .5f, dp * .5f), V(w * .5f, h * .5f, dp * .5f), .01f); float cap = box(p - V(0, h + .015f, dp * .5f), V(w * .56f, .02f, dp * .56f), .008f); float ft = box(p - V(0, .02f, dp * .5f), V(w * .55f, .025f, dp * .55f), .008f); float ar = fmaxf(fmaxf(len2(p.x, p.y - h - .01f) - w * .34f, h - p.y), fabsf(p.z - dp * .5f) - dp * .42f); float d = fminf(fminf(b, cap), fminf(ft, ar)); float rim = len2(len2(p.x, p.y - h + w * .5f) - R, p.z) - R * .09f; d = fminf(d, rim); if (len2(p.x, p.y - h + w * .5f) < R && p.z < .03f) part = 1; return d; }
// A dome of cut stone on a round wall that ends at height y0 (its sphere has the wall's radius). Returns relief out of the shell, edge: metres to the nearest
// joint, h the stone's number. n ribs run up it to the crown. rib: distance to the nearest rib's middle line, metres. Ask at p on the shell.
struct Shell { float out, edge, h, rib; };
static Shell domeStone(const Round &r, v3 p, float y0, int n, int seed) { float a = rAng(r, p), hd = len2(p.x - r.cx, p.z - r.cz), el = atan2f(p.y - y0, hd), v = el * r.R; float Hc = .52f; float b = v / Hc + .10f * sinf(v * .9f); int i = (int)floorf(b); float fb = b - i, ev = fminf(fb, 1 - fb) * Hc; float cs = fmaxf(cosf(el), .05f); int m = (int)fmaxf(6, roundf(6.28318f * r.R * cs / .95f)); float c = (a / 6.28318f + .5f) * m + .5f * (i & 1) + .3f * h1(i, seed), fc = fr(c), eu = fminf(fc, 1 - fc) * 6.28318f * r.R * cs / m; int j = (int)floorf(c);
  float h = h1(i, j, seed + 3), e = fminf(ev, eu) + .010f * ns(p * 5.f), ra = fr((a / 6.28318f + .5f) * n + .5f) - .5f; float o = mixf(-.030f, (h - .5f) * .035f, ss(.004f, .03f, e)); if (h1(i, j, seed + 5) < .015f) o -= .12f; return {o, e, h, fabsf(ra) * 6.28318f * r.R * cs / n}; }
IN float domeIn(const Round &r, v3 p, float y0) { v3 q = V(p.x - r.cx, fmaxf(p.y - y0, 0), p.z - r.cz); return r.R - len(q); }
// a ball of brass, a world of the orrery: seams of its two halves, a belt; r its radius
static float globe(v3 p, float r, float tilt) { v3 q = rotZ(p, tilt); float d = len(q) - r; d -= .018f * r * ss(.05f * r, .02f * r, fabsf(q.y)) * 1.6f; return d; }
// a ring (circle of radius R) of square wire w wide, lying in the xz plane
IN float hoop(v3 p, float R, float w, float t) { return (sqrtf(sq(fmaxf(fabsf(len2(p.x, p.z) - R) - w, 0)) + sq(fmaxf(fabsf(p.y) - t, 0))) + fminf(fmaxf(fabsf(len2(p.x, p.z) - R) - w, fabsf(p.y) - t), 0)) * .95f; }
// turned brass column on y 0, h tall, r thick in its thin parts: knops, collars, a foot
static float turned(v3 p, float r, float h) { float t = p.y / h, q = r * (1 + .55f * expf(-sq((t - .06f) / .05f)) * 2 + .8f * expf(-sq((t - .30f) / .03f)) + .35f * expf(-sq((t - .36f) / .012f)) + .9f * expf(-sq((t - .62f) / .035f)) + .4f * expf(-sq((t - .70f) / .012f)) + .7f * expf(-sq((t - .95f) / .03f)) + .25f * (1 - t)); return fmaxf(len2(p.x, p.z) - q, fabsf(p.y - h * .5f) - h * .5f) * .75f; }
