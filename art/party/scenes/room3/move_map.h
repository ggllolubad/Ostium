// room3/move_map.h: what every point of the finished picture is (argument "m"), for tools/art/room_move.py, which makes from it the map of what can move.
//   <bin> <out prefix> <rays a unit> m      -> <prefix>.move: int w, h, 6; then for each point of rows 0..624: distance Z, what it is (id), normal x y z, how near a wall or thing stands to it
// Far and middle things together, as they stand in <room>_far.webp and <room>_low.webp. No light is worked out: seconds, not minutes.
#pragma once
static void movemap(char **v) {
  float S = atof(v[2]); const int W = lrintf(W0 * S), Hh = lrintf(624 * S), hd[3] = {W, Hh, 6}; std::vector<float> A((size_t)W * Hh * 6, 0.f); v3 o = {0, EYE, 0}; const float pxk = 1 / (FL * S); GROUP = 0; EYEVIS = 3; if (!GOK) bake();
  #pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < Hh; y++) for (int x = 0; x < W; x++) { VIS = 3; float ux = (x + .5f) / S, uy = (y + .5f) / S; v3 d = {(ux - CX) / FL, (HZ - uy) / FL, 1}; float l = len(d), t; v3 r = d * (1 / l); H h; float *f = &A[((size_t)y * W + x) * 6];
    const float nz = uy > 484 ? mixf(NEARZ, fminf(NEARZ, 1.7f), sat((uy - 484) / 50)) : NEARZ;
    if (march(o, r, nz, FARZ, t, h, pxk)) { v3 p = o + r * t, n = normal(p, fmaxf(t * pxk * .6f, .0016f)); f[0] = t / l; f[1] = h.id; f[2] = n.x; f[3] = n.y; f[4] = n.z; }
    else { f[0] = FARZ;
      #ifdef SKY_ID
      f[1] = SKY_ID;
      #endif
    } }
  char n[600]; snprintf(n, 600, "%s.move", v[1]); FILE *F = fopen(n, "wb"); fwrite(hd, 4, 3, F); fwrite(A.data(), 4, A.size(), F); fclose(F); }

// argument "r": what the rain strikes. <bin> <out prefix> <-> r x0 x1 z0 z1 top dx dy dz nx nz -> <prefix>.rain: nx * nz floats. For the drop that would come down at floor place (x, z), falling along
// (dx, dy, dz) from height `top`: how high the first thing it meets stands there (a roof, a bench, the floor); -9 where it falls past everything.
static void rainmap(char **v) { float a[10]; for (int i = 0; i < 10; i++) a[i] = atof(v[4 + i]); const int nx = (int)a[8], nz = (int)a[9]; std::vector<float> A((size_t)nx * nz, -9.f); const v3 f = {a[5], a[6], a[7]}, d = f * (1 / len(f)); GROUP = 0; if (!GOK) bake();
  #pragma omp parallel for schedule(dynamic, 2)
  for (int j = 0; j < nz; j++) for (int i = 0; i < nx; i++) { VIS = 3; const float x = a[0] + (i + .5f) * (a[1] - a[0]) / nx, z = a[2] + (j + .5f) * (a[3] - a[2]) / nz, l = a[4] / -d.y; v3 o = V(x, 0, z) - d * l; float t = 0; PX = .02f;
    for (int k = 0; k < 900; k++) { v3 p = o + d * t; if (p.y < -1.2f) break; float h = map(p).d; if (h < .006f) { A[(size_t)j * nx + i] = p.y; break; } t += fmaxf(h * STEP, .006f); } }
  char n[600]; snprintf(n, 600, "%s.rain", v[1]); FILE *F = fopen(n, "wb"); fwrite(A.data(), 4, A.size(), F); fclose(F); }
