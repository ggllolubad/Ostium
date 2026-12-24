// kit2/up.c: brings the facts main.h wrote up to the pen's scale, for ink.py (from the fight rooms' room3/up.c, 2026-12-23). Built and loaded by ink.py itself.
// Inside one surface values are blended. At an edge every fine point asks the 4 x 4 rays round it which surface it belongs to, near rays counting more, and
// takes its values from that surface only: the border between two things comes out as a smooth curve, not as the steps of the ray grid.
#include <math.h>
#define C 24
static inline float gs(float d2, float s) { return expf(-d2 / (2 * s * s)); }
// G: h x w x n facts; the tile x0 y0 tw th of a W x H picture goes to out (th x tw x n). rs: rays per unit (600x540); ox, oy: the crop's corner in units; cf: the camera's focal length in units
void up(const float *G, int w, int h, int n, int W, int H, int x0, int y0, int tw, int th, float rs, float ox, float oy, float *out, int hh, int ya, float cf) {   // hh: rows of the whole room, ya: the first row handed over
  #pragma omp parallel for schedule(dynamic, 8)
  for (int ty = 0; ty < th; ty++) for (int tx = 0; tx < tw; tx++) {
    float X = (x0 + tx + .5f) * w / W - .5f, Yr = (y0 + ty + .5f) * hh / H - .5f, Y = Yr - ya; int ix = (int)floorf(X), iy = (int)floorf(Y); float *o = out + ((long)ty * tw + tx) * n;
    float vx = ((X + .5f) / rs + ox - 300) / cf, vy = -((Yr + .5f) / rs + oy - 270) / cf, vl = 1 / sqrtf(vx * vx + vy * vy + 1);
    const float *p[16]; float d2[16]; int k = 0;
    for (int j = -1; j < 3; j++) for (int i = -1; i < 3; i++) { int a = ix + i, b = iy + j; a = a < 0 ? 0 : a >= w ? w - 1 : a; b = b < 0 ? 0 : b >= h ? h - 1 : b; p[k] = G + ((long)b * w + a) * n; d2[k++] = (X - ix - i) * (X - ix - i) + (Y - iy - j) * (Y - iy - j); }
    unsigned m[16]; int all = 1; for (int i = 0; i < 16; i++) m[i] = 1u << i;
    float thr[16]; for (int i = 0; i < 16; i++) { float c = fabsf(p[i][1] * vx + p[i][2] * vy + p[i][3]) * vl; thr[i] = (.0024f + .0117f / rs * 640 / cf / (c < .03f ? .03f : c)) * p[i][0]; }
    for (int i = 0; i < 16; i++) for (int j = i + 1; j < 16; j++) { const float *a = p[i], *b = p[j];
      int s = roundf(a[4]) == roundf(b[4]) && fabsf(a[0] - b[0]) < fmaxf(thr[i], thr[j]) && a[1] * b[1] + a[2] * b[2] + a[3] * b[3] > .75f; if (s) { m[i] |= 1u << j; m[j] |= 1u << i; } else all = 0; }
    int win = -1; unsigned mk = 0xffff;
    if (!all) { float best = -1; for (int i = 0; i < 16; i++) { if (d2[i] > 2.1f) continue; float q = 0; for (int j = 0; j < 16; j++) if (m[i] >> j & 1) q += gs(d2[j], .72f); q += .06f * gs(d2[i], .5f); if (q > best) best = q, win = i; } mk = m[win]; }
    float wt[16], sum = 0; float fx = X - ix, fy = Y - iy; int in = (mk >> 5 & 1) && (mk >> 6 & 1) && (mk >> 9 & 1) && (mk >> 10 & 1);
    for (int i = 0; i < 16; i++) { wt[i] = 0; if (!(mk >> i & 1)) continue; if (in) wt[i] = i == 5 ? (1 - fx) * (1 - fy) : i == 6 ? fx * (1 - fy) : i == 9 ? (1 - fx) * fy : i == 10 ? fx * fy : 0; else wt[i] = gs(d2[i], .55f) + 1e-6f; sum += wt[i]; }
    for (int c = 0; c < n; c++) { float v = 0; for (int i = 0; i < 16; i++) if (wt[i] > 0) v += wt[i] * p[i][c]; o[c] = v / sum; }
    o[4] = roundf(p[win < 0 ? 5 : win][4]);
  }
}
