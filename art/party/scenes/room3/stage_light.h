// room3/stage_light.h: what light stands on the fighters' plane (2026-12-23). Included by main.h; run as `<bin> <out prefix> <scale: any> l`.
// The figures are drawn elsewhere, flat; to belong in the room they must take the light that is really there. This walks the same scene, with the
// same lamps, sun and shadows as the picture, and writes down for a coarse grid of places on the plane Z = SL_Z (where they stand):
//   sun      how much of the sun reaches the place (shadows, gobo and all)
//   (a lamp behind the figure leaves its front dark: .02 of it, where the pen gives a wall .15)
//   reach    lamp by lamp, for the proof sheet
//   lamps    what each side of a small cube there receives from the lamps: right, left, up, down, toward us, away from us (colour x strength)
//   gather   what the cube's sides see: rays all round, each with the facts of what it hits (tools/art/stage_light.py colours them as the pen would)
//   air      how much sunlit air lies between the eye and the place, and how thick the room's own steam or mist is there
// and for the floor in front of and behind the feet: its colour, light (each lamp apart, so that a shadow takes away just that lamp), wetness.
// and `front`: how far and how high the ground is just before the feet line, fine enough to draw pebbles, grass and snow over the shoes.
// <prefix>.stage: little-endian floats behind a header of ints; read by tools/art/stage_light.py. Nothing here changes the picture.
#pragma once
#ifndef SL_Z
#define SL_Z 6.3f
#endif
#ifndef SL_DEEP
#define SL_DEEP 2.7f
#endif
// the front strip is levelled: SL_RY0..SL_RY1 is searched for where the ground at the plane ends, column by column (tools/art/stage_light.py)
static const int SL_NX = 48, SL_NY = 16, SL_GX = 28, SL_GY = 8, SL_ND = 768, SL_FX = 74, SL_FY = 26; static const float SL_Y0 = 30, SL_Y1 = 446, SL_FY0 = 385, SL_FY1 = 632, SL_RY0 = 380, SL_RY1 = 446, SL_RS = 1.6f;
// the floor is measured down to row 632 of the painting, 26 rows of 9.5: the larger stage shows it below the picture (rooms_low.py, rows 468..624). Down there the eye looks at its own feet, so its rays start nearer than NEARZ
static inline float sl_near(float uy) { return mixf(NEARZ, fminf(NEARZ, 1.7f), sat((uy - 484) / 50)); }
static v3 sl_at(float ux, float uy, float z) { return V((ux - CX) * z / FL, EYE - (uy - HZ) * z / FL, z); }
static float sl_sun(v3 p) { v3 L = nrm(SUN_DIR); if (!SUNHIT(p)) return 0; return GOBO(p) * shade(p, L, (SUN_TOP - p.y) / fmaxf(L.y, .05f), SUN_SOFT, .02f); }
static float sl_fall(const Lamp &l, float r) { return r > l.r ? 0 : l.I * sq(1 - sq(r / l.r)) / (1 + sq(r / l.r * 3)); }
static void stagelight(char **v) {
  GROUP = 0; EYEVIS = 3; if (!GOK) bake(); char n[600]; snprintf(n, 600, "%s.stage", v[1]); FILE *F = fopen(n, "wb"); v3 L = nrm(SUN_DIR); const int NF = 28;
  int RW = lrintf(W0 * SL_RS), RH = lrintf((SL_RY1 - SL_RY0) * SL_RS), lc = NLAMP, hd[16] = {1, SL_NX, SL_NY, SL_GX, SL_GY, SL_ND, SL_FX, SL_FY, RW, RH, lc, WATER_ID, NF, 0, 0, 0}; fwrite(hd, 4, 16, F);
  float hf[16] = {SL_Z, SL_Y0, SL_Y1, SL_FY0, SL_FY1, SL_RY0, SL_RY1, SL_RS, L.x, L.y, L.z}; fwrite(hf, 4, 16, F); for (int i = 0; i < lc; i++) { const Lamp &l = LAMPS[i]; float q[9] = {l.p.x, l.p.y, l.p.z, l.c.x, l.c.y, l.c.z, l.I, l.r, (float)l.sh}; fwrite(q, 4, 9, F); }
  static const v3 FACE[6] = {{1, 0, 0}, {-1, 0, 0}, {0, 1, 0}, {0, -1, 0}, {0, 0, -1}, {0, 0, 1}};   // right, left, up, down, toward us, away
  // 1. the plane
  std::vector<float> A((size_t)SL_NX * SL_NY * NF, 0.f);
  #pragma omp parallel for schedule(dynamic, 4)
  for (int k = 0; k < SL_NX * SL_NY; k++) { VIS = 3; float *a = &A[(size_t)k * NF]; const int S = 9; for (int s = 0; s < S; s++) { float ux = (k % SL_NX + (s % 3 + .5f) / 3) * W0 / SL_NX, uy = SL_Y0 + (k / SL_NX + (s / 3 + .5f) / 3) * (SL_Y1 - SL_Y0) / SL_NY; v3 p = sl_at(ux, uy, SL_Z - .2f + .4f * ((s * 4 % 9) + .5f) / 9); p.y = fmaxf(p.y, .06f);
      a[0] += sl_sun(p) / S; for (int i = 0; i < NLAMP; i++) { const Lamp &l = LAMPS[i]; v3 d = l.p - p; float r = len(d); d = d * (1 / r); float q = sl_fall(l, r); if (q < .003f) continue; if (l.sh) q *= shade(p, d, r - .1f, 6, .02f); for (int f = 0; f < 6; f++) { float w = (.85f * sat(dot(d, FACE[f])) + (f == 4 ? (l.sh && d.z > .1f ? .02f : .15f) : 0)) * q / S;   a[1 + f * 3] += l.c.x * w; a[2 + f * 3] += l.c.y * w; a[3 + f * 3] += l.c.z * w; } }
      // the air before them, from the near edge to the plane; and the room's steam round about the plane
      v3 o = {0, EYE, 0}, e = p - o; int N = 5; for (int i = 0; i < N; i++) { float u = mixf(NEARZ + .4f, SL_Z, (i + h1(k, s, 7 + i)) / N) / SL_Z; v3 q = o + e * u; if (soft(q) > 0) a[19] += sl_sun(q) / (S * N); }
      #if SHAFT
      // and the drawn shafts of light on the way through the room, as main.h lays them over the picture: a figure standing in one has part of it before it
      if (s % 3 == 1) { int M = 24; for (int i = 0; i < M; i++) { float zz = (SHAFT_Z0 + (SHAFT_Z1 - SHAFT_Z0) * (i + h1(k, s, 40 + i)) / M); if (zz > SL_Z + .2f) break;   /* what is behind them is behind them */ v3 q = o + e * (zz / p.z); float w = SUNHIT(q) ? shaftat(q) * GOBO(q) : 0; if (w > .01f && soft(q) > 0) a[24] += w * shade(q, L, (SUN_TOP - q.y) / fmaxf(L.y, .05f), SHAFT_SOFT, .02f) / (M * 3); } }
      // a shaft that falls just behind them: on the picture they stand IN it (Cole, 2026-12-30), so it lights them. The strongest sun along the eye's line, down to SL_DEEP metres behind the plane
      { float b = 0; const int M = 14; for (int i = 0; i < M; i++) { v3 q = o + e * ((SL_Z + SL_DEEP * (i + h1(k, s, 80 + i)) / M) / p.z); if (q.y < .04f || !SUNHIT(q)) continue; b = fmaxf(b, sat(shaftat(q)) * GOBO(q) * shade(q, L, (SUN_TOP - q.y) / fmaxf(L.y, .05f), SHAFT_SOFT, .02f)); } a[25] += b / S; }
      #endif
      #ifdef VOLUME
      for (int i = 0; i < 4; i++) { v3 q = p; q.z = SL_Z - 1.f + .5f * i; float kk = 0; PX = .03f; v3 c = volume(q, kk); if (kk > 0) { a[20] += c.x * kk / (4 * S); a[21] += c.y * kk / (4 * S); a[22] += c.z * kk / (4 * S); a[23] += kk / (4 * S); } }
      #endif
    } }
  fwrite(A.data(), 4, A.size(), F);
  // 2. what stands round each place
  const int NG = 17; std::vector<float> G((size_t)SL_GX * SL_GY * SL_ND * NG, 0.f), D; for (int i = 0; i < SL_ND; i++) { float y = 1 - 2 * (i + .5f) / SL_ND, r = sqrtf(1 - y * y), t = i * 2.39996323f; D.push_back(r * cosf(t)); D.push_back(y); D.push_back(r * sinf(t)); } fwrite(D.data(), 4, D.size(), F);
  #pragma omp parallel for schedule(dynamic, 2)
  for (int k = 0; k < SL_GX * SL_GY; k++) for (int i = 0; i < SL_ND; i++) { VIS = 3; v3 p = sl_at((k % SL_GX + .5f) * W0 / SL_GX, SL_Y0 + (k / SL_GX + .5f) * (SL_Y1 - SL_Y0) / SL_GY, SL_Z), d = {D[i * 3], D[i * 3 + 1], D[i * 3 + 2]}; p.y = fmaxf(p.y, .1f); float *g = &G[((size_t)k * SL_ND + i) * NG], f[NCH] = {0}, t; H h;
      if (march(p, d, .02f, fminf(FARZ, 60), t, h, .012f)) { facts(p, d, t, h, .012f, f, 1); g[0] = 1; } else { skyfact(p, d, f); g[0] = f[4] > 0 ? 2 : 0; t = 99; } VIS = 3;
      g[1] = f[5]; g[2] = f[6]; g[3] = f[7]; g[4] = f[8]; g[5] = f[9]; g[6] = f[10]; g[7] = f[11]; g[8] = f[12]; g[9] = f[13]; g[10] = f[18]; g[11] = f[19]; g[12] = f[20]; g[13] = f[21]; g[14] = f[22]; g[15] = t;
      #if SHAFT
      // a shaft of lit air is a lamp too: how much of it lies on this ray, in the measure of the picture (main.h lays the mean over Z0..Z1 on each line of sight)
      { const int M = 9; float T = fminf(t, 9.f), z0 = fminf(SHAFT_Z0, SL_Z - 2.f), sum = 0; for (int j = 0; j < M; j++) { float u = T * (j + h1(k, i, 60 + j)) / M; v3 q = p + d * u; if (q.z < z0 || q.z > SHAFT_Z1 || !SUNHIT(q)) continue; float w = shaftat(q) * GOBO(q); if (w > .01f) sum += w * shade(q, L, (SUN_TOP - q.y) / fmaxf(L.y, .05f), SHAFT_SOFT, .02f); } g[16] = sum / M * T / (SHAFT_Z1 - SHAFT_Z0); }
      #endif
      }
  fwrite(G.data(), 4, G.size(), F);
  // 3. the floor about the feet: colour 0-2, wet 3, sun 4, closeness 5, fill 6, distance 7, own light 8, id 9, then each lamp's strength there
  int NQ = 10 + lc; std::vector<float> Q((size_t)SL_FX * SL_FY * NQ, 0.f); const float pxk = 1 / (FL * 2.f);
  #pragma omp parallel for schedule(dynamic, 4)
  for (int k = 0; k < SL_FX * SL_FY; k++) { float *q = &Q[(size_t)k * NQ]; const int S = 6; for (int s = 0; s < S; s++) { VIS = 3; float ux = (k % SL_FX + h1(k, s, 1)) * W0 / SL_FX, uy = SL_FY0 + (k / SL_FX + (s + .5f) / S) * (SL_FY1 - SL_FY0) / SL_FY; v3 d = {(ux - CX) / FL, (HZ - uy) / FL, 1}; float l = len(d), t, f[NCH]; H h; d = d * (1 / l); v3 o = {0, EYE, 0}; if (!march(o, d, sl_near(uy), 30, t, h, pxk)) continue; facts(o, d, t, h, pxk, f, 1 / l); VIS = 3;
      q[0] += f[5] / S; q[1] += f[6] / S; q[2] += f[7] / S; q[3] += sat(f[17]) / S; q[4] += f[8] / S; q[5] += f[13] / S; q[6] += f[19] / S; q[7] += f[0] / S; q[8] += f[18] / S; if (h.id == WATER_ID) q[9] += 1.f / S;
      v3 nn = {f[1], f[2], f[3]}, w = o + d * t + nn * .02f; for (int i = 0; i < NLAMP; i++) { const Lamp &m = LAMPS[i]; v3 e = m.p - w; float r = len(e); e = e * (1 / r); float a = fmaxf(dot(nn, e) * .85f + .15f, 0) * sl_fall(m, r); if (a > .004f && m.sh) a *= shade(w, e, r - .1f, 6); q[10 + i] += a / S; } } }
  fwrite(Q.data(), 4, Q.size(), F);
  // 4. the ground just before the shoes: distance, height, material
  std::vector<float> R((size_t)RW * RH * 3, 0.f); const float pk = 1 / (FL * SL_RS);
  #pragma omp parallel for schedule(dynamic, 1)
  for (int y = 0; y < RH; y++) for (int x = 0; x < RW; x++) { VIS = 3; v3 d = {((x + .5f) / SL_RS - CX) / FL, (HZ - SL_RY0 - (y + .5f) / SL_RS) / FL, 1}; float l = len(d), t; H h; d = d * (1 / l); v3 o = {0, EYE, 0}; float *r = &R[((size_t)y * RW + x) * 3]; r[0] = 99; if (march(o, d, 3.6f * l, 9.f * l, t, h, pk)) { r[0] = t / l; r[1] = EYE + d.y * t; r[2] = (float)h.id; } }
  fwrite(R.data(), 4, R.size(), F);
  // 5. for the proof (stage_light.py --sources): what each lamp and the sun really give at chest height, column by column, over a body's breadth
  std::vector<float> Y((size_t)SL_NX * (lc + 1), 0.f);
  for (int x = 0; x < SL_NX; x++) for (int s = 0; s < 5; s++) { VIS = 3; v3 p = sl_at((x + .5f) * W0 / SL_NX, 300, SL_Z); p.x += .12f * (s - 2); p.y = 1.2f + .12f * ((s * 2) % 5 - 2); Y[(size_t)x * (lc + 1)] += sl_sun(p) / 5; for (int i = 0; i < NLAMP; i++) { const Lamp &l = LAMPS[i]; v3 d = l.p - p; float r = len(d), q = sl_fall(l, r); if (q > .003f && l.sh) q *= shade(p, d * (1 / r), r - .1f, 6, .02f); Y[(size_t)x * (lc + 1) + 1 + i] += q / 5; } }
  fwrite(Y.data(), 4, Y.size(), F); fclose(F); printf("%s stage light\n", v[1]); }
