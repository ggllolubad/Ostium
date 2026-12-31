// room3/main.h: include at the FOOT of a room file. Walks the rays and writes the picture's facts for ink.py.
// The room may define before this: SUN_DIR (to the light), SUN_TOP (height the light must reach unblocked), LAMPS/NLAMP,
// WATER_ID (that surface mirrors), SHAFT (1: march the lit air), FARZ (how far to look), STEP (0.4..0.9: smaller = safer).
#pragma once
#ifndef STEP
#define STEP .6f
#endif
#ifndef FARZ
#define FARZ 40.f
#endif
// NSTEP: how many steps a ray may take before it counts as open sky. Too few tears the horizon and grazed walls into dashes
#ifndef NSTEP
#define NSTEP 640
#endif
#ifndef WATER_ID
#define WATER_ID -1
#endif
// SUNHIT(p): a quick no for places the sun can never reach (inside a cave, away from its hole). Saves most of the time.
#ifndef SUNHIT
#define SUNHIT(p) true
#endif
// SKY_ID: what a ray that hits nothing sees: surf() is asked with s.id = SKY_ID, s.p on a far shell and s.v; set s.al (it glows by itself)
// GOBO(p): how much of the sun reaches p past things too far up to be drawn (branches, a broken roof), 0..1
#ifndef GOBO
#define GOBO(p) 1.f
#endif
// SHAFT_SOFT: edge of the shafts. Light through narrow gaps (louvres, tracery, bars) needs SUN_SOFT and SHAFT_SOFT of 60..100, or the gaps count as half shut
#ifndef SHAFT_SOFT
#define SHAFT_SOFT 12
#endif
#ifndef SHAFT
#define SHAFT 0
#endif
// UNITE: the middle things are part of the far picture and everything near takes the room's light (unite.h). 0: the old layers. The room tools (rooms_fast.py, rooms_low.py, draft.py) ask for 1 (Cole, 2026-12-30); the camp, floor and stage-light cameras, which borrow these scenes, keep 0
#ifndef UNITE
#define UNITE 0
#endif
#ifdef SKIP_BOXES
static H map_at(v3 p) { MP_ = p; return map(p); }
#define map map_at
#endif
static const float HZ = 300, FL = 652, CX = 740, EYE = 1.2f; static const int W0 = 1480, H0 = 480;
// VIS: which groups a distance question sees (1 far, 2 mid, 4 fore). The eye sees one layer; shadows see far and mid together.
// The whole room sampled once on a grid (GCELL metres apart): shadows, closeness and the empty stretch of every ray read it instead
// of asking map() again, which is what makes a full-size picture affordable. Room box: GX0..GX1 etc.; outside it map() is asked.
#ifndef GCELL
#define GCELL .06f
#endif
#ifndef GBOX
#define GBOX -7.5f, 8.5f, -.7f, 13.f, 2.4f, 24.f
#endif
static const float GB[6] = {GBOX}; static std::vector<float> GR; static int GN[3]; static bool GOK = false;
// RK3_GRID=<file> keeps the grid between runs of the same program (draft tiles, relit drafts): made if it is not there.
static void bake() { for (int i = 0; i < 3; i++) GN[i] = (int)ceilf((GB[i * 2 + 1] - GB[i * 2]) / GCELL / 4) * 4 + 1; size_t nx = GN[0], ny = GN[1], nz = GN[2]; GR.assign(nx * ny * nz, 0); const char *gf = getenv("RK3_GRID"); if (gf) if (FILE *F = fopen(gf, "rb")) { size_t k = fread(GR.data(), 4, GR.size(), F); fclose(F); if (k == GR.size()) { GOK = true; return; } } auto at = [&](int x, int y, int z) -> float & { return GR[((size_t)z * ny + y) * nx + x]; }; auto ex = [&](int x, int y, int z) { PX = .055f; VIS = GROUP == 2 && !UNITE ? 4 : 3; return map(V(GB[0] + x * GCELL, GB[2] + y * GCELL, GB[4] + z * GCELL)).d; };
  #pragma omp parallel for schedule(dynamic, 1)
  for (int z = 0; z < (int)nz; z += 4) for (int y = 0; y < (int)ny; y += 4) for (int x = 0; x < (int)nx; x += 4) at(x, y, z) = ex(x, y, z);
  #pragma omp parallel for schedule(dynamic, 1)
  for (int z = 0; z < (int)nz - 1; z += 4) for (int y = 0; y < (int)ny - 1; y += 4) for (int x = 0; x < (int)nx - 1; x += 4) { float c[8], m = 9, M = -9; for (int i = 0; i < 8; i++) { c[i] = at(x + (i & 1) * 4, y + (i >> 1 & 1) * 4, z + (i >> 2) * 4); m = fminf(m, fabsf(c[i])); M = fmaxf(M, c[i]); } bool far = m > GCELL * 4.6f;
    for (int k = 0; k <= 4; k++) for (int j = 0; j <= 4; j++) for (int i = 0; i <= 4; i++) { bool ck = !(i & 3) && !(j & 3) && !(k & 3); if (ck || i == 4 || j == 4 || k == 4) { if (ck) continue; bool edge = (i == 4 && x + 4 < (int)nx - 1) || (j == 4 && y + 4 < (int)ny - 1) || (k == 4 && z + 4 < (int)nz - 1); if (edge) continue; }
      float u = i * .25f, v = j * .25f, w = k * .25f; at(x + i, y + j, z + k) = far ? mixf(mixf(mixf(c[0], c[1], u), mixf(c[2], c[3], u), v), mixf(mixf(c[4], c[5], u), mixf(c[6], c[7], u), v), w) : ex(x + i, y + j, z + k); } }
  if (gf) { char t[700]; snprintf(t, 700, "%s.%d", gf, (int)(size_t)GR.data() & 0xffff); if (FILE *F = fopen(t, "wb")) { fwrite(GR.data(), 4, GR.size(), F); fclose(F); rename(t, gf); } }
  GOK = true; }
static inline float gridd(v3 p) { float x = (p.x - GB[0]) / GCELL, y = (p.y - GB[2]) / GCELL, z = (p.z - GB[4]) / GCELL; if (!GOK || !(x > 0 && y > 0 && z > 0 && x < GN[0] - 1.01f && y < GN[1] - 1.01f && z < GN[2] - 1.01f)) return -99; int a = (int)x, b = (int)y, c = (int)z; float u = x - a, v = y - b, w = z - c; const float *q = &GR[((size_t)c * GN[1] + b) * GN[0] + a]; size_t dy = GN[0], dz = (size_t)GN[0] * GN[1];
  return mixf(mixf(mixf(q[0], q[1], u), mixf(q[dy], q[dy + 1], u), v), mixf(mixf(q[dz], q[dz + 1], u), mixf(q[dz + dy], q[dz + dy + 1], u), v), w); }
static inline float soft(v3 p) { if (UNITE && VIS == 4) return map(p).d; float g = gridd(p); return g > -50 ? g : map(p).d; }   // near enough for shadows
static bool march(v3 o, v3 d, float t0, float t1, float &t, H &h, float pxk) {
  t = t0; for (int i = 0; i < NSTEP && t < t1; i++) { PX = t * pxk; float g = VIS == 4 ? -99 : gridd(o + d * t); if (g > GCELL * 2.6f) { t += (g - GCELL * 1.5f) * .85f; continue; } h = map(o + d * t); if (h.d < PX * .35f + 1e-4f) return true; t += fmaxf(h.d * STEP, PX * (.35f + (i > 240 ? (i - 240) * .01f : 0))); }
  return t < t1 && h.d < PX * 5; }   // out of steps beside something it only grazed: what it was nearest to, never open sky (square bites out of far hills round every pole)
static v3 normal(v3 p, float e) { static const v3 k[4] = {{1, -1, -1}, {-1, -1, 1}, {-1, 1, -1}, {1, 1, 1}}; v3 n = {0, 0, 0}; for (auto &q : k) n = n + q * map(p + q * e).d; return nrm(n); }
// light left after what stands in the way: 1 clear, 0 blocked; k: how sharp the shadow's edge is
#ifndef NEARLIT
#define NEARLIT .45f
#endif
#if UNITE
static thread_local int SEE = 0;
static inline float roomd(v3 p) { float g = gridd(p); if (g > -50) return g; int v = VIS; VIS = 3; g = map(p).d; VIS = v; return g; }
// the near frame: shaded by itself close by, and by the whole room farther off
static float shade2(v3 p, v3 d, float tmax, float k, float t0) { float r = 1, t = t0; PX = .06f; for (int i = 0; i < 150 && t < tmax; i++) { v3 q = p + d * t; float h = 9; if (t > .35f) h = roomd(q); if (t < 1.2f) { int v = VIS; VIS = 4; h = fminf(h, map(q).d); VIS = v; } r = fminf(r, k * (h + .004f) / fminf(t, k * .4f)); if (r < .02f) return 0; t += clampf(h * .55f, .03f, .28f + t * .04f); } return ss(0, 1, r); }
#endif
static float shade(v3 p, v3 d, float tmax, float k, float t0 = .05f) {
  #if UNITE
  if (GROUP == 2 && !SEE) { SEE = 9; float own = shade(p, d, fminf(tmax, 1.2f), k, t0); SEE = 0; return own <= .02f ? 0 : own * (NEARLIT + (1 - NEARLIT) * shade2(p, d, tmax, k, t0)); }      // what the room hides from the light keeps part of it: without that a pillar has no lit side
  #endif
  float r = 1, t = t0; PX = .06f; if (GROUP == 2 && !UNITE) tmax = fminf(tmax, 1.2f);   /* the near frame only shades itself */ for (int i = 0; i < 120 && t < tmax; i++) { float h = soft(p + d * t); r = fminf(r, k * (h + .004f) / fminf(t, k * .4f));   /* never softer than 0.4 m: a room may answer 0.5 m for things it has not looked at closely */ if (r < .02f) return 0; t += clampf(h * .55f, .03f, .28f + t * .04f); } return ss(0, 1, r); }
static float occ(v3 p, v3 n) { float o = 0, s = 1; PX = .06f; for (int i = 0; i < 5; i++) { float h = .03f + .15f * i * (1 + .35f * i); float d = soft(p + n * h); o += fmaxf(h - d, 0) / h * s; s *= .72f; } return sat(1 - .42f * o); }
static int EYEVIS = 1;
#if UNITE
#define NCH 27     // 24-26: light thrown back by the room (unite.h)
#include "unite.h"
#else
#define NCH 24
#endif
// 0 Z | 1-3 normal | 4 id | 5-7 colour | 8 sun 9 lamps' strength | 10-12 lamps' colour | 13 closeness (AO) | 14 sheen | 15 shaft | 16 line | 17 wet | 18 own light | 19 rim fill | 20-22 light from inside | 23 sky
static void facts(v3 o, v3 rd, float t, H h, float pxk, float *f, float zk) {
  Sf s; s.p = o + rd * t; s.px = t * pxk; PX = s.px; s.id = h.id; s.v = -rd; s.Z = t * zk; s.n = normal(s.p, fmaxf(s.px * .6f, .0016f)); if (dot(s.n, rd) > 0 && h.id != WATER_ID) s.n = s.n - rd * (1.02f * dot(s.n, rd));
  
  #if UNITE
  VIS = SEE ? SEE : GROUP == 2 ? 4 : 3;
  #else
  VIS = GROUP == 2 ? 4 : 3;
  #endif
  s.al = V(.4f, .4f, .4f); s.em = V(0, 0, 0); s.wet = 0; s.ln = 0; s.gl = 24; s.gv = V(0, 0, 0); s.sky = 0; surf(s);
  #if UNITE
  if (s.id >= 1000 && !SEE) settle(s);
  #endif
  v3 q = s.p + s.n * fmaxf(.012f, s.px);
  float sun = 0, sp = 0; v3 L = nrm(SUN_DIR); float nl = dot(s.n, L); if (nl > 0 && SUNHIT(q)) sun = nl * GOBO(q) * shade(q, L, (SUN_TOP - q.y) / fmaxf(L.y, .05f), SUN_SOFT);
  if (sun > 0) sp += sun * powf(sat(dot(s.n, nrm(L + s.v))), s.gl);
  float I = 0; v3 C = {0, 0, 0}; for (int i = 0; i < NLAMP; i++) { const Lamp &l = LAMPS[i]; v3 d = l.p - q; float r = len(d); d = d * (1 / r); float k = dot(s.n, d) * .85f + .15f; if (k <= 0 || r > l.r) continue; k *= l.I * sq(1 - sq(r / l.r)) / (1 + sq(r / l.r * 3)); if (k < .004f) continue; if (l.sh) k *= shade(q, d, r - .1f, 6); I += k; C = C + l.c * k; sp += k * .8f * powf(sat(dot(s.n, nrm(d + s.v))), s.gl); }
  if (I > 1e-4f) C = C * (1 / I);
  f[0] = s.Z; f[1] = s.n.x; f[2] = s.n.y; f[3] = s.n.z; f[4] = s.id; f[5] = s.al.x; f[6] = s.al.y; f[7] = s.al.z; f[8] = sun; f[9] = I; f[10] = C.x; f[11] = C.y; f[12] = C.z;
  f[13] = occ(s.p, s.n); f[14] = sp * fmaxf(s.wet, 0); f[16] = sat(s.ln); f[17] = s.wet; f[18] = fmaxf(s.em.x, fmaxf(s.em.y, s.em.z)); f[20] = s.gv.x; f[21] = s.gv.y; f[22] = s.gv.z; f[23] = s.sky; f[19] = sat(dot(s.n, nrm(V(-.5f, .62f, -.6f))));
  #if UNITE
  if (!SEE && s.id >= 1000 && f[18] <= 0) { v3 b = bounce(s.p + s.n * .06f, s.n, s.v); float c = 1; { PX = .02f; for (int i = 0; i < 3; i++) { float h = i == 0 ? .03f : i == 1 ? .09f : .24f; c *= 1 - (i == 2 ? .45f : .5f) * sat(1 - fmaxf(map(s.p + s.n * h).d, 0) / h); } } c *= GROUP == 2 ? .72f : .5f; f[24] = b.x * c; f[25] = b.y * c; f[26] = b.z * c; }   // little of it gets into a joint
  // where a thing and the room meet, each darkens the other: a tight dark at the touch and a wide soft one round it
  if (!SEE && GROUP < 2) { VIS = s.id < 1000 ? 2 : 1; PX = .02f; float d = fmaxf(map(s.p).d, 0), w1 = sat((.16f - fmaxf(map(s.p + s.n * .16f).d, 0)) / .16f), w2 = sat((.5f - fmaxf(map(s.p + s.n * .5f).d, 0)) / .5f);
    float k = (1 - .55f * expf(-d / .05f)) * (1 - .5f * w1) * (1 - .55f * w2); if (s.id >= 1000) k = mixf(1, k, .55f); if (f[18] <= 0) { f[13] *= k; f[8] *= .12f + .88f * k; f[9] *= .12f + .88f * k; for (int i = 24; i < 27; i++) f[i] *= .3f + .7f * k; } }
  #endif
  VIS = EYEVIS; }
static void skyfact(v3 o, v3 r, float *f) { f[4] = 0;
  #ifdef SKY_ID
  #if UNITE
  if (GROUP && !SEE) return;
  #else
  if (GROUP) return;
  #endif
  Sf s; memset(&s, 0, sizeof s); s.p = o + r * FARZ; s.v = -r; s.n = -r; s.id = SKY_ID; s.Z = FARZ; s.px = .02f; surf(s); f[0] = FARZ * 1.2f; f[1] = -r.x; f[2] = -r.y; f[3] = -r.z; f[4] = SKY_ID; f[5] = s.al.x; f[6] = s.al.y; f[7] = s.al.z; f[13] = 1; f[18] = 1e-4f;
  #endif
}
#ifndef RAGFOOT
#define RAGFOOT 0
#endif
#ifdef LOWVIEW   // the floor under the picture (rows 480..624, tools/art/rooms_low.py): rays that look down at our feet have to start nearer than NEARZ, or they start under the ground
static inline float nearz(float uy) { return GROUP == 2 ? NEARZ : mixf(NEARZ, fminf(NEARZ, 1.7f), sat((uy - 484) / 50)); }
#else
#define nearz(uy) NEARZ
#endif
static void picture(int c, char **v) {
  float S = atof(v[2]); float x0 = 0, y0 = 0, x1 = W0, y1 = H0; if (c > 7) { x0 = atof(v[4]); y0 = atof(v[5]); x1 = atof(v[6]); y1 = atof(v[7]); }
  EYEVIS = GROUP == 0 ? (UNITE ? 3 : 1) : GROUP == 1 ? 3 : 4; if (GROUP == 2 && !UNITE) GOK = false; else if (!GOK) bake(); int W = lrintf((x1 - x0) * S), Hh = lrintf((y1 - y0) * S); float pxk = 1 / (FL * S); char n[600]; int hd[3] = {W, Hh, NCH};
  // the facts are written in bands of BAND rows as they are found: a full picture never stands in memory
  const int BAND = 96; std::vector<float> A((size_t)W * BAND * NCH), B; if (WATER_ID >= 0 && GROUP == 0) B.resize(A.size()); snprintf(n, 600, "%s.g%d.g", v[1], GROUP); FILE *FA = fopen(n, "wb"), *FB = nullptr; fwrite(hd, 4, 3, FA); if (!B.empty()) { snprintf(n, 600, "%s.g%d.r", v[1], GROUP); FB = fopen(n, "wb"); fwrite(hd, 4, 3, FB); }
  v3 o = {0, EYE, 0};
  // first a coarse look: one fat ray for each 8 x 8 block, stopped before it could touch anything its block sees
  int TW = (W + 7) / 8, TH = (Hh + 7) / 8; std::vector<float> T0((size_t)TW * TH, NEARZ);
  #pragma omp parallel for schedule(dynamic, 1)
  for (int y = 0; y < TH; y++) for (int x = 0; x < TW; x++) { VIS = EYEVIS; v3 d = {(x0 + (x * 8 + 4) / S - CX) / FL, (HZ - y0 - (y * 8 + 4) / S) / FL, 1}; v3 r = nrm(d); const float nz = nearz(y0 + (y * 8 + 4) / S); float t = nz, w = 6.2f * pxk;
    #if UNITE
    if (GROUP == 1) { T0[(size_t)y * TW + x] = FARZ; continue; }      // the middle things are in the far picture
    if (GROUP == 2) { for (int i = 0; i < 200 && t < FARZ; i++) { PX = t * pxk; float q = map(o + r * t).d * .8f - w * t; if (q < .02f) break; t += q * STEP; } T0[(size_t)y * TW + x] = fmaxf(nz, t - .05f); continue; }
    #endif
    if (GROUP == 1) { VIS = 2; bool any = false; float u = NEARZ; for (int i = 0; i < 160 && u < FARZ; i++) { PX = u * pxk; float q = map(o + r * u).d * .8f - w * u; if (q < .01f) { any = true; break; } u += fmaxf(q * STEP, .02f); } VIS = EYEVIS; if (!any) { T0[(size_t)y * TW + x] = FARZ; continue; } }   // no mid thing in this block: nothing to do
    for (int i = 0; i < 200 && t < FARZ; i++) { PX = t * pxk; float q = soft(o + r * t) * .8f - w * t; if (q < .02f) break; t += q * STEP; } T0[(size_t)y * TW + x] = fmaxf(nz, t - .05f); }
  #ifdef LOWVIEW
  // LOWSOFT=<file>: rooms whose near snow lies lower than the floor behind it. There it is drawn on whole, and rooms_low.py lets it melt into the ground (cut by depth it ended flat at row 480). The file gets how deep it lies, column by column
  std::vector<float> DEEP(W, 0.f); std::vector<char> WHOLE(W, 0); if (const char *sf = getenv("LOWSOFT")) if (GROUP == 2) {
    #pragma omp parallel for schedule(dynamic, 8)
    for (int x = 0; x < W; x++) { float ux = x0 + (x + .5f) / S; if (getenv("LOWSOFTX") && ux < atof(getenv("LOWSOFTX"))) continue; v3 d = {(ux - CX) / FL, (HZ - 480) / FL, 1}; v3 r = nrm(d); float t, tf; H h; VIS = 4; if (!march(o, r, NEARZ, 9.f, t, h, pxk)) continue; VIS = 1; if (march(o, r, 1.5f, t - .02f, tf, h, pxk)) DEEP[x] = t - tf; VIS = EYEVIS; }
    int R_ = lrintf(30 * S); for (int x = 0; x < W; x++) for (int k = -R_; k <= R_; k++) if (x + k >= 0 && x + k < W && DEEP[x + k] > 0) WHOLE[x] = 1;
    if (FILE *Q = fopen(sf, "wb")) { fwrite(DEEP.data(), 4, W, Q); fclose(Q); } }
  #endif
  for (int yb = 0; yb < Hh; yb += BAND) { int ye = yb + BAND < Hh ? yb + BAND : Hh; std::fill(A.begin(), A.end(), 0.f); std::fill(B.begin(), B.end(), 0.f);
  #pragma omp parallel for schedule(dynamic, 2)
  for (int y = yb; y < ye; y++) for (int x = 0; x < W; x++) { VIS = EYEVIS; float ux = x0 + (x + .5f) / S, uy = y0 + (y + .5f) / S; v3 d = {(ux - CX) / FL, (HZ - uy) / FL, 1}; float l = len(d); v3 r = d * (1 / l);
    #ifdef MIDRECT   // x0, y0, x1, y1 in room units: the mid layer has nothing outside it (0, 0, 0, 0: no mid things at all). Saves a third of the time
    if (GROUP == 1) { static const float mr[4] = {MIDRECT}; if (ux < mr[0] || uy < mr[1] || ux > mr[2] || uy > mr[3]) continue; }
    #endif
    float *f = &A[((size_t)(y - yb) * W + x) * NCH]; float t; H h; if (GROUP == 1 && T0[(size_t)(y / 8) * TW + x / 8] >= FARZ) continue; if (march(o, r, T0[(size_t)(y / 8) * TW + x / 8], FARZ, t, h, pxk * 1.f)) { if (GROUP == 1 && h.id < 1000) { f[0] = t / l; f[4] = h.id; continue; }   /* the mid layer keeps only its own things */
      #ifdef LOWVIEW
      if (GROUP == 2 && uy > 480 && !WHOLE[x]) { float tf; H hf; VIS = 1; bool fl = march(o, r, 1.5f, t - .02f, tf, hf, pxk * 2) && EYE + r.y * tf < .2f; VIS = EYEVIS; if (fl) { if (!RAGFOOT) continue; float x_ = r.x * t, dn = (t - tf) * fmaxf(-r.y, 0); if (dn > .035f + .05f * ns(V(x_ * 9, 3.1f, 0)) + .03f * ns(V(x_ * 31, 7.7f, 0))) continue; } }   // (RAGFOOT: thin posts and chains sink in unevenly, not sawn off) the floor is before it: what stands near us ends where it meets the ground
      #endif
      facts(o, r, t, h, pxk, f, 1 / l);
      if (h.id == WATER_ID && !B.empty()) { float *g = &B[((size_t)(y - yb) * W + x) * NCH]; v3 p = o + r * t, n = {f[1], f[2], f[3]}, q = nrm(r - n * (2 * dot(r, n))); q.y = fabsf(q.y) + .004f; q = nrm(q); H h2; float t2; if (march(p + V(0, .02f, 0), q, .02f, FARZ, t2, h2, pxk * 2 + t * pxk * .1f)) { facts(p, q, t2, h2, pxk * 2, g, 1); g[0] = f[0] + t2; } else skyfact(p, q, g); } }
    else skyfact(o, r, f);
  }
  fwrite(A.data(), 4, (size_t)(ye - yb) * W * NCH, FA); if (FB) fwrite(B.data(), 4, (size_t)(ye - yb) * W * NCH, FB); }
  fclose(FA); if (FB) fclose(FB); FILE *F; (void)F;
  #if SHAFT
  if (GROUP == 0) { float Q = .5f; int w = lrintf((x1 - x0) * Q), hh = lrintf((y1 - y0) * Q); std::vector<float> C((size_t)w * hh, 0.f); v3 L = nrm(SUN_DIR); VIS = EYEVIS;   // the lit air, at half size
    #pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < hh; y++) for (int x = 0; x < w; x++) { VIS = EYEVIS; v3 d = {(x0 + (x + .5f) / Q - CX) / FL, (HZ - y0 - (y + .5f) / Q) / FL, 1}; float l = len(d), t; v3 r = d * (1 / l); H h; if (!march(o, r, NEARZ, FARZ, t, h, 2 / FL)) t = FARZ;
      float a = 0; int N = 40; float hop = h1(x, y, 5); for (int i = 0; i < N; i++) { float tt = (SHAFT_Z0 + (SHAFT_Z1 - SHAFT_Z0) * (i + hop) / N) * l; if (tt > t) break; v3 p = o + r * tt; float k = SUNHIT(p) ? shaftat(p) * GOBO(p) : 0; if (k > .01f) a += k * shade(p, L, (SUN_TOP - p.y) / L.y, SHAFT_SOFT, .02f); } C[(size_t)y * w + x] = a / N; }
    int h2[3] = {w, hh, 1}; snprintf(n, 600, "%s.g%d.s", v[1], GROUP); F = fopen(n, "wb"); fwrite(h2, 4, 3, F); fwrite(C.data(), 4, C.size(), F); fclose(F); }
  #endif
  // VOLUME (optional): steam, smoke, blown snow. The room gives `v3 volume(v3 p, float &k)`: colour as seen, and k how much of it there is per metre at p.
  // VOL_Z0/VOL_Z1: from where to where; VOL_N steps (default 44)
  #ifdef VOLUME
  #ifndef VOL_N
  #define VOL_N 44
  #endif
  if (GROUP == 0) { float Q = fminf(S, .5f); int w = lrintf((x1 - x0) * Q), hh = lrintf((y1 - y0) * Q); std::vector<float> C((size_t)w * hh * 4, 0.f);
    #pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < hh; y++) for (int x = 0; x < w; x++) { VIS = EYEVIS; v3 d = {(x0 + (x + .5f) / Q - CX) / FL, (HZ - y0 - (y + .5f) / Q) / FL, 1}; float l = len(d), t; v3 r = d * (1 / l); H h; if (!march(o, r, NEARZ, FARZ, t, h, 2 / FL)) t = FARZ;
      v3 c = {0, 0, 0}; float T = 1, hop = h1(x, y, 5), prev = VOL_Z0; for (int i = 0; i < VOL_N && T > .02f; i++) { float zz = VOL_Z0 * powf(VOL_Z1 / VOL_Z0, (i + hop) / VOL_N), dz = zz - prev; prev = zz; if (zz * l > t) break; float k = 0; PX = zz * 2 / FL; v3 e = volume(o + r * (zz * l), k); if (k <= 0) continue; float a = 1 - expf(-k * dz * l); c = c + e * (a * T); T *= 1 - a; }
      float *q = &C[((size_t)y * w + x) * 4]; q[0] = c.x; q[1] = c.y; q[2] = c.z; q[3] = 1 - T; }
    int h2[3] = {w, hh, 4}; snprintf(n, 600, "%s.g%d.v", v[1], GROUP); F = fopen(n, "wb"); fwrite(h2, 4, 3, F); fwrite(C.data(), 4, C.size(), F); fclose(F); }
  #endif
  printf("%s %dx%d\n", v[1], W, Hh); }
#if __has_include("stage_light.h")   // the light on the fighters' plane (argument "l"), for tools/art/stage_light.py
#include "stage_light.h"
#else
static void stagelight(char **) {}
#endif
#if __has_include("move_map.h")   // what each point of the picture is (argument "m"), for tools/art/room_move.py
#include "move_map.h"
#else
static void movemap(char **) {}
#endif
int main(int c, char **v) {   // <out prefix> <scale> <groups, e.g. 012: far, mid, fore> [x0 y0 x1 y1 in room units]; writes <prefix>.g<group>.g/.r/.s
  #if UNITE
  if (const char *e = getenv("RK3_LOOK")) { char *p = (char *)e; for (int i = 0; i < 9; i++) RLK[i] = strtof(p, &p); }
  #endif
  setup(); if (*v[3] == 'b') { bake(); return 0; } if (*v[3] == 'l') { stagelight(v); return 0; } if (*v[3] == 'm') { movemap(v); return 0; } if (*v[3] == 'r') { rainmap(v); return 0; }   // "b": only make the grid
  for (char *g = v[3]; *g; g++) { GROUP = *g - '0'; picture(c, v); fflush(stdout); } }
