// room3/unite.h (2026-12-30, Cole: "make that art actually consistent with the look of the environment"): the middle things and the near frame take the room's own light. Included by main.h.
//   one picture   the middle things (ids 1000+) are drawn together with the far room: the same pen, the lit air before them, their image in the water, the dark where they touch the ground
//   the room's shadow   the near frame stands in it too: a pillar under a roof no longer gets the sun through the roof
//   bounce        what the walls, floors and fires round a thing throw back on it, in their colours; strongest where a thing turns away from us, toward the room
//   settled       what lies on a room's floor creeps up the sides of what stands on it
// The far room itself is drawn as before, but for the dark under things. -DUNITE=0 gives the old layers.
#pragma once
#include <unordered_map>
#include <mutex>
#ifndef SETTLE
#define SETTLE .4f        // a room may say how much of its floor clings to its things
#endif
// SEE (main.h): which groups a light ray asks (0: as the layer says)
static float RLK[9] = {1.5f, .87f, .93f, .92f, 1.25f, .42f, .20f, .26f, .30f};      // the look's sun (strength, colour), lamps, dark (strength, colour): RK3_LOOK, set by draft.py and rooms_fast.py
static void facts(v3 o, v3 rd, float t, H h, float pxk, float *f, float zk);
static void skyfact(v3 o, v3 r, float *f);
struct Cube { float c[6][3]; bool ok; };
static std::unordered_map<long long, Cube> CUBES; static std::mutex CUBM;
static const float CELL = .45f;
// what the six sides of a small cube at a place receive from the far and middle room
static inline bool fin(float x) { unsigned u; memcpy(&u, &x, 4); return (u & 0x7f800000u) != 0x7f800000u; }      // -ffast-math throws isnan away
static Cube gather(v3 p) {
  Cube q; memset(&q, 0, sizeof q); int v0 = VIS, s0 = SEE; SEE = 3; VIS = 3; PX = .05f; q.ok = soft(p) > .03f; if (!q.ok) { VIS = v0; SEE = s0; return q; }
  const int N = 160; float w[6] = {0}; for (int i = 0; i < N; i++) { float y = 1 - 2 * (i + .5f) / N, r = sqrtf(1 - y * y), a = i * 2.39996323f; v3 d = V(r * cosf(a), y, r * sinf(a)); float t, f[NCH] = {0}; H h; float c[3] = {0, 0, 0}; VIS = 3;
    if (march(p, d, .03f, 14.f, t, h, .02f)) { facts(p, d, t, h, .02f, f, 1); float s = f[8] * RLK[0], l = f[9] * RLK[4], ao = .4f + .6f * f[13];
      for (int k = 0; k < 3; k++) { float e = f[18] > 0 ? f[5 + k] * (1 + f[18]) * 1.4f : f[5 + k] * (fminf(s, 1.6f) * RLK[1 + k] + fminf(l, 1.6f) * f[10 + k] + RLK[5] * RLK[6 + k] * 1.3f) * ao * 1.3f + f[20 + k]; c[k] = fminf(e, 2.2f); } }
    else { skyfact(p, d, f); if (f[4] > 0) for (int k = 0; k < 3; k++) c[k] = f[5 + k]; }
    if (!fin(c[0]) || !fin(c[1]) || !fin(c[2])) { if (getenv("RK3_NAN")) fprintf(stderr, "nan at %f %f %f dir %f %f %f id %g f8 %g f9 %g f13 %g lampcol %g al %g gv %g\n", p.x, p.y, p.z, d.x, d.y, d.z, f[4], f[8], f[9], f[13], f[10], f[5], f[20]); continue; }
    float dv[3] = {d.x, d.y, d.z}; for (int k = 0; k < 3; k++) { int s = k * 2 + (dv[k] < 0); float u = fabsf(dv[k]); w[s] += u; for (int m = 0; m < 3; m++) q.c[s][m] += c[m] * u; } }
  for (int s = 0; s < 6; s++) for (int m = 0; m < 3; m++) q.c[s][m] /= fmaxf(w[s], 1e-4f); VIS = v0; SEE = s0; return q; }
static Cube cubeat(int x, int y, int z) { long long k = ((long long)(x + 4096) << 40) | ((long long)(y + 4096) << 20) | (z + 4096); { std::lock_guard<std::mutex> g(CUBM); auto i = CUBES.find(k); if (i != CUBES.end()) return i->second; } Cube c = gather(V(x * CELL, y * CELL + .1f, z * CELL)); std::lock_guard<std::mutex> g(CUBM); CUBES[k] = c; return c; }
static v3 bounce(v3 p, v3 n, v3 view) {      // view: from the point to the eye
  float fx = p.x / CELL, fy = (p.y - .1f) / CELL, fz = p.z / CELL; int x = floorf(fx), y = floorf(fy), z = floorf(fz); fx -= x; fy -= y; fz -= z; float nn[3] = {n.x, n.y, n.z}; v3 a = {0, 0, 0}, b = {0, 0, 0}; float ws = 0;
  for (int i = 0; i < 8; i++) { float w = ((i & 1) ? fx : 1 - fx) * ((i & 2) ? fy : 1 - fy) * ((i & 4) ? fz : 1 - fz); if (w < .02f) continue; Cube c = cubeat(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2)); if (!c.ok) continue; ws += w;
    for (int k = 0; k < 3; k++) { const float *q = c.c[k * 2 + (nn[k] < 0)]; float u = nn[k] * nn[k] * w; a = a + V(q[0], q[1], q[2]) * u; } const float *q = c.c[4]; b = b + V(q[0], q[1], q[2]) * w; }
  if (ws < .02f) return V(0, 0, 0); float g = powf(1 - sat(dot(n, view)), 2.6f) * (GROUP == 2 ? 1.5f : .5f);
  float la = a.x * .3f + a.y * .59f + a.z * .11f, lm = 0; for (int i = 0; i < 8; i++) { Cube c = cubeat(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2)); if (!c.ok) continue; float w = ((i & 1) ? fx : 1 - fx) * ((i & 2) ? fy : 1 - fy) * ((i & 4) ? fz : 1 - fz); for (int q = 0; q < 6; q++) lm += w * (c.c[q][0] * .3f + c.c[q][1] * .59f + c.c[q][2] * .11f) / 6; }
  float m = clampf(powf(la / fmaxf(lm, 1e-4f), 1.1f), .3f, 2.2f);      // the side toward the light part of the room is lighter still, the other darker: that is what shows a thing's shape
  return a * (m / ws) + b * (g / ws); }
// the floor under a thing climbs its sides (what lies flat, wax or coins or a skull's crown, keeps its own colour)
static void settle(Sf &s) {
  if (SETTLE <= 0 || s.em.x + s.em.y + s.em.z > 0) return; int v0 = VIS; VIS = 1; v3 q = s.p; float down = 9; for (int i = 0; i < 14; i++) { PX = .02f; float d = map(q).d; if (d < .02f) { down = s.p.y - q.y; break; } q.y -= fmaxf(d * .8f, .02f); if (s.p.y - q.y > .9f) break; }
  if (down < 9) { H h = map(q); if (h.id < 1000 && h.id != WATER_ID) { Sf g; memset(&g, 0, sizeof g); g.p = q; g.n = V(0, 1, 0); g.v = s.v; g.id = h.id; g.Z = s.Z; g.px = s.px; g.al = V(.3f, .3f, .3f); surf(g);
      float m = ns(s.p * 7.f) * .5f + ns(s.p * 19.f) * .3f, k = ss(.34f, .0f, down + m * .16f) * .95f * (1 - ss(.45f, .85f, s.n.y)); k = sat(k) * SETTLE; s.al = s.al * (1 - k) + g.al * .6f * k; s.wet = mixf(s.wet, fmaxf(g.wet, 0), k); s.ln *= 1 - .4f * k; } }
  VIS = v0; }
