// kit2/main.h: include at the FOOT of a scene file. Walks a ray for every picture point and writes what the camera sees for ink.py.
// usage: <out prefix> <scale: 1 = 600x540> [x0 y0 x1 y1 in 600x540 units]
#pragma once
#include "stuff.h"
struct Hit { float d; int o; };
#define NCH 23
// 0 Z | 1-3 normal | 4 id | 5-7 colour | 8 sun | 9 lamps' strength | 10-12 lamps' colour | 13 openness (AO) | 14 sheen | 15 mirror | 16 line | 17 wet | 18 own light | 19 rim fill | 20 clear | 21 pen strokes in the shade | 22 strength of the outline
#ifdef PROF
static double PH_[8]; struct Clk { int k; unsigned long long c; Clk(int k_) : k(k_), c(__builtin_ia32_rdtsc()) {} ~Clk() { PH_[k] += __builtin_ia32_rdtsc() - c; } };
#define CLK(k) Clk clk_(k)
static std::vector<double> PROFT;   // -DPROF, one thread: which thing eats the time
#endif
#ifndef PROF
#define CLK(k)
#endif
struct RL { std::vector<int> i; std::vector<float> t; };
static thread_local RL RA, RS; static thread_local std::vector<std::pair<float, int>> TMP_;
// the things a ray can touch, nearest first
// a short list kept by each light for the hand's breadth it was last asked from: what could stand between there and the light
struct Cand { v3 c; float r = -1; std::vector<int> v; }; static thread_local Cand CA_[18];
static const std::vector<int> *cands(int key, v3 p, v3 e, float wide) { const float RO_ = .20f; Cand &C = CA_[key]; if (C.r > 0 && dot(p - C.c, p - C.c) < RO_ * RO_) return &C.v; C.c = p; C.r = RO_; C.v.clear(); v3 u = e - p; float uu = fmaxf(dot(u, u), 1e-9f); int n = OB.size(); for (int i = 0; i < n; i++) { const Obj &b = *OB[i]; if (!b.shad) continue; v3 q = b.c - p; float h = sat(dot(q, u) / uu), R = b.r + wide + RO_ + .01f; v3 s = q - u * h; if (dot(s, s) < R * R) C.v.push_back(i); } return &C.v; }
static void cull(RL &L, v3 o, v3 d, float t1, float wide, int skip, bool shadow, const std::vector<int> *some = 0) { CLK(0); TMP_.clear(); int n = some ? some->size() : OB.size(); for (int i_ = 0; i_ < n; i_++) { int i = some ? (*some)[i_] : i_; const Obj &b = *OB[i]; if (i == skip || (shadow ? !b.shad : !b.eye)) continue; v3 q = b.c - o; float t = dot(q, d), rr = b.r + wide, m = dot(q, q) - t * t; if (m > rr * rr) continue; float h = sqrtf(fmaxf(rr * rr - m, 0)); if (t + h < 0 || t - h > t1) continue; float in = fmaxf(t - h, 0);
    if (b.hb.x > 0) { v3 a = toL(b.T, o), e = inv(b.T.R, d), k = b.hb + V(wide, wide, wide); float ta = 0, tb = t1; const float *A = &a.x, *E = &e.x, *K = &k.x; bool out = false; for (int j = 0; j < 3; j++) { if (fabsf(E[j]) < 1e-6f) { if (fabsf(A[j]) > K[j]) { out = true; break; } continue; } float u = (-K[j] - A[j]) / E[j], v = (K[j] - A[j]) / E[j]; if (u > v) std::swap(u, v); ta = fmaxf(ta, u); tb = fminf(tb, v); } if (out || ta > tb) continue; in = ta; }
    TMP_.push_back({in, i}); }
  std::sort(TMP_.begin(), TMP_.end()); L.i.resize(TMP_.size()); L.t.resize(TMP_.size()); for (size_t k = 0; k < TMP_.size(); k++) { L.i[k] = TMP_[k].second; L.t[k] = TMP_[k].first; } }
// thr: a thing farther off than this answers with its ball or box (o -1), nearer with its true shape. Shadows and closeness ask for true shapes as far as they can matter
static inline Hit ask(const RL &L, v3 p, float t, float thr = .03f) { Hit h = {99, -1}; int n = L.i.size(); for (int k = 0; k < n; k++) { if (L.t[k] - t > h.d) break; const Obj &b = *OB[L.i[k]]; float l = b.r > 1e5f ? -1 : len(p - b.c) - b.r; if (l > h.d) continue; if (l > thr) { h.d = l; h.o = -1; continue; } v3 q = toL(b.T, p); if (b.hb.x > 0) { float e = box(q, b.hb); if (e > h.d) continue; if (e > thr) { h.d = e; h.o = -1; continue; } } float d;
#ifdef PROF
    { unsigned long long c0 = __builtin_ia32_rdtsc(); d = b.f(q) * b.k; if (PROFT.empty()) PROFT.resize(OB.size() * 2); PROFT[L.i[k] * 2] += __builtin_ia32_rdtsc() - c0; PROFT[L.i[k] * 2 + 1] += 1; }
#else
    d = b.f(q) * b.k;
#endif
    if (d < h.d) { h.d = d; h.o = L.i[k]; } } return h; }
static bool walk(const RL &L, v3 o, v3 d, float t0, float t1, float &t, int &ob, float pxk, float pxb = 0) { CLK(1); t = t0; float om = 1, pr = 0, st = 0; for (int i = 0; i < 1400 && t < t1; i++) { PX = pxb + t * pxk; Hit h = ask(L, o + d * t, t); if (om > 1 && st > pr + fmaxf(h.d, 0)) { t += pr - st; st = pr; om = 1; continue; } /* a long stride that may have jumped something: take it back */ if (h.o >= 0 && h.d < PX * .3f + 5e-5f) { ob = h.o; const Obj &b = *OB[ob]; for (int j = 0; j < 4; j++) t += b.f(toL(b.T, o + d * t)) * b.k; return true; } /* settled exactly on its skin */ pr = fmaxf(h.d, PX * .3f); st = pr * om; t += st; } return false; }
static v3 normal(const Obj &b, v3 p, float e) { CLK(2); static const v3 k[4] = {{1, -1, -1}, {-1, -1, 1}, {-1, 1, -1}, {1, 1, 1}}; v3 q = toL(b.T, p), n = {0, 0, 0}; for (auto &s : k) n = n + s * b.f(q + s * e); return nrm(mul(b.T.R, n)); }
static thread_local float MINS = .0025f;   // the shortest step of a shadow ray: thin shells need it small, thick air does not
static float shade(v3 p, v3 d, float tmax, float k, float t0 = .012f, int self = -1, int key = -1) { CLK(3); cull(RS, p, d, tmax, .08f, -1, true, key >= 0 && key < 17 ? cands(key, p, p + d * tmax, .08f) : 0); if (RS.i.empty()) return 1; float r = 1, t = t0, ph = 1e9f, st = 0; int po = -1; SHAD = 1; for (int i = 0; i < 240 && t < tmax; i++) { float lim = fminf(t, k * .3f) / k * 1.05f; Hit H_ = ask(RS, p + d * t, t, fmaxf(.02f, lim)); float h = H_.d; bool own_ = H_.o == self && t < .17f; if (h < .0004f && !own_) { r = 0; break; }
    // where between two askings the light passed closest is worked out from both: no rings in a half shadow that grazes the ground
    // (two balls of the true step apart: where they meet. The ground a ray starts from answers for itself, asked more closely)
    float hh = h, tt = t; if (H_.o >= 0 && H_.o == po && H_.o != self && st > 0) { float y = (h * h - ph * ph + st * st) / (2 * st); if (y > 0 && y < st) { hh = sqrtf(fmaxf(h * h - y * y, 0)); tt = t - y; } } ph = h; po = H_.o;
    float g = k * (hh + .0025f) / fminf(tt, k * .3f); if (own_) { g = mixf(1, fminf(g, 1), ss(.06f, .17f, t)); h = fmaxf(h, .010f); } if (H_.o >= 0) r = fminf(r, g); st = clampf(h * (H_.o == self ? .4f : .75f), MINS + t * .002f, .5f); if (t < tmax - .001f && t + st >= tmax) st = tmax - .0005f - t; /* always one asking at the very end: a lamp stands close to things, and where the last stride fell drew rings */ t += st; } SHAD = 0; return ss(0, 1, r); }
static float occ(v3 p, v3 n) { CLK(4); cull(RS, p, n, 1.2f, .7f, -1, true, cands(17, p, p, 1.9f)); float o = 0, s = 1; SHAD = 1; for (int i = 0; i < 6; i++) { float h = .012f + .035f * i * (1 + .9f * i), d = ask(RS, p + n * h, 99, h * 1.05f).d; o += fmaxf(h - d, 0) / h * s; s *= .78f; } SHAD = 0; return sat(1 - .36f * o); }
static float Z1 = 60;
static float lampAt(const Lamp &l, float r) { return l.I * sq(1 - sq(r / l.r)) / (1 + sq(r / l.r * 3)); }
// shadows are asked for on every GRIDth point and shared between four that agree (same thing, same way up, same light); where they do not, each point asks for itself
// how much pen a material takes in its shade: none on ice, water and light, little on snow and lime
static float HATK(int k) { return k == ICE || k == GLASS || k == WATER || k == GLOW || k == VOIDK ? 0 : k == SNOW ? .3f : k == PLAIN || k == WAX || k == PAPER ? .6f : k == SKIN ? .8f : 1; }
#define NV 14
struct Know { float v[NV]; v3 n; float t; int o; };
struct Near { const Know *k[4]; float w[4]; };
template <class F> static float shared(const Near *N, Know *K, int c, float tol, F ask_) { if (N && c < NV) { float a = 9, b = -9, s = 0; for (int i = 0; i < 4; i++) { float v = N->k[i]->v[c]; a = fminf(a, v); b = fmaxf(b, v); s += v * N->w[i]; } if (a >= 0 && b - a < tol) return s; } float v = ask_(); if (K && c < NV) K->v[c] = v; return v; }
static int facts(v3 o, v3 rd, float t, int ob, float pxk, float pxb, float *f, float zk, float z0, Sf &s, Near *N = 0, Know *K = 0) { CLK(5);
  const Obj &b = *OB[ob]; s.p = o + rd * t; s.px = pxb + t * pxk; PX = s.px; s.v = -rd; s.Z = z0 + t * zk; s.n = normal(b, s.p, fmaxf(s.px * .55f, .0005f)); if (dot(s.n, rd) > 0) s.n = nrm(s.n - rd * (1.02f * dot(s.n, rd))); if (K) { K->n = s.n; K->t = t; K->o = ob; } if (N) for (int i = 0; i < 4; i++) if (dot(N->k[i]->n, s.n) < .90f) { N = 0; break; }
  s.o = &b; s.sub = b.sub; s.seed = b.seed; s.q = toL(b.T, s.p); if (b.tex) s.q = b.tex(s.q); s.em = V(0, 0, 0); s.wet = b.m.wet; s.gl = b.m.gl; s.ln = 0; s.mirror = s.clear = 0; s.pen = b.pen; s.hat = b.hat >= 0 ? b.hat : HATK(b.m.k); { CLK(6); stuff(s, b.m); if (b.paint) b.paint(s); }
  v3 q = s.p + s.n * fmaxf(.004f, s.px * 1.5f); float sunl = 0, sp = 0, nl = dot(s.n, SUND); if (SUNI > 0 && nl > 0) { float g = GOBO ? GOBO(q) : 1; if (g > 0) sunl = SUNI * nl * g * shared(N, K, 0, .10f, [&] { return shade(q, SUND, 30, SUNK, .012f, ob, 0); }); if (sunl > 0) sp += sunl * powf(sat(dot(s.n, nrm(SUND + s.v))), s.gl); }
  float I = 0; v3 C = {0, 0, 0}; int li = 1; for (auto &l : LAMPS) { int c_ = ++li; v3 d = l.p - q; float r = len(d); if (r > l.r) continue; d = d * (1 / r); float k = dot(s.n, d) * .9f + .1f; if (k <= 0) continue; k *= lampAt(l, r); if (k < .004f) continue; if (l.sh) k *= shared(N, K, c_, .10f, [&] { return shade(q, d, r - .06f, l.soft, .012f, ob, c_); }); I += k; C = C + l.c * k; sp += k * .8f * powf(sat(dot(s.n, nrm(d + s.v))), s.gl); }
  if (I > 1e-4f) C = C * (1 / I);
  f[0] = s.Z; f[1] = dot(s.n, CAM.R.x); f[2] = dot(s.n, CAM.R.y); f[3] = dot(s.n, CAM.R.z); f[4] = b.id + 1; f[5] = s.al.x; f[6] = s.al.y; f[7] = s.al.z; f[8] = sunl; f[9] = I; f[10] = C.x; f[11] = C.y; f[12] = C.z; f[13] = b.m.k == GLOW ? 1 : shared(N, K, 1, .08f, [&] { return occ(s.p, s.n); }); f[14] = sp * s.wet; f[15] = s.mirror; f[16] = sat(s.ln); f[17] = s.wet; f[18] = fmaxf(s.em.x, fmaxf(s.em.y, s.em.z)); f[19] = sat(dot(s.n, nrm(RIM))); f[20] = s.clear; f[21] = s.em.x == .001f && s.em.z == .001f ? -1 : s.hat; /* -1: a sky, which nothing lights */ f[22] = s.pen; return ob; }
static float *mapf(const char *n, int W, int Hh, int C) { int fd = open(n, O_RDWR | O_CREAT | O_TRUNC, 0644); size_t N = 12 + (size_t)W * Hh * C * 4; if (ftruncate(fd, N)) exit(1); char *m = (char *)mmap(0, N, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0); close(fd); int h[3] = {W, Hh, C}; memcpy(m, h, 12); return (float *)(m + 12); }
int main(int c, char **v) { float S = atof(v[2]), x0 = 0, y0 = 0, x1 = PW, y1 = PH; if (c > 6) { x0 = atof(v[3]); y0 = atof(v[4]); x1 = atof(v[5]); y1 = atof(v[6]); }
  camera({0, 1.5f, -4}, {0, 1, 0}, 50); build(); int Wd = lrintf((x1 - x0) * S), Hh = lrintf((y1 - y0) * S); float pxk = 1 / (CAM.f * S); char n[700];
  snprintf(n, 700, "%s.g", v[1]); float *A = mapf(n, Wd, Hh, NCH); snprintf(n, 700, "%s.r", v[1]); float *B = mapf(n, Wd, Hh, NCH); snprintf(n, 700, "%s.t", v[1]); float *T = mapf(n, Wd, Hh, NCH); bool anyR = false, anyT = false;
  const int GR = S >= 2 ? 4 : S >= 1 ? 3 : 2, BL = 12; int kw = (Wd + GR - 1) / GR, kh = (Hh + GR - 1) / GR; std::vector<Know> KN((size_t)kw * kh); for (auto &k : KN) k.o = -1;
  for (int pass = 0; pass < 2; pass++) {
  #pragma omp parallel for schedule(dynamic, 1) collapse(2)
  for (int by = 0; by < (Hh + BL - 1) / BL; by++) for (int bx = 0; bx < (Wd + BL - 1) / BL; bx++) {
    // one wide ray for the block first: the fine ones start where it had to stop
    auto dirOf = [&](float x, float y) { return mul(CAM.R, nrm(V((x0 + x / S - PW / 2.f) / CAM.f, (PH / 2.f - y0 - y / S) / CAM.f, 1))); }; v3 bd = dirOf((bx + .5f) * BL, (by + .5f) * BL); float cone = BL * .75f * pxk, ts = .05f; static thread_local RL RB; cull(RB, CAM.e, bd, Z1, cone * 24, -1, false);
    for (int i = 0; i < 90 && ts < Z1; i++) { PX = ts * pxk; float h = ask(RB, CAM.e + bd * ts, ts, .03f).d - cone * ts; if (h < cone * ts * .35f) break; ts += h * .9f; } ts = fmaxf(.05f, ts * .93f - .01f); if (ts > .06f) for (int q = 0; q < 5; q++) { float t; int ob; v3 r = dirOf((bx + (q == 4 ? .5f : q & 1 ? .96f : .04f)) * BL, (by + (q == 4 ? .5f : q & 2 ? .96f : .04f)) * BL); if (walk(RB, CAM.e, r, .05f, ts, t, ob, pxk)) { ts = .05f; break; } } /* five rays walked the whole way: did it step through anything? */ bool far_ = ts > 20;
    for (int y = by * BL; y < std::min(Hh, by * BL + BL); y++) for (int x = bx * BL; x < std::min(Wd, bx * BL + BL); x++) { bool onG = x % GR == 0 && y % GR == 0; if (onG != (pass == 0)) continue;
    v3 d = {(x0 + (x + .5f) / S - PW / 2.f) / CAM.f, (PH / 2.f - y0 - (y + .5f) / S) / CAM.f, 1}; float l = len(d); v3 r = mul(CAM.R, d) * (1 / l); float *f = A + ((size_t)y * Wd + x) * NCH, t; int ob; Sf s; if (far_) cull(RA, CAM.e, r, Z1, 0, -1, false);
    float t0 = far_ ? .05f : ts; if (t0 > .05f) { PX = t0 * pxk; if (ask(RB, CAM.e + r * t0, t0).d < PX) t0 = .05f; } /* the wide ray went through something */ if (!walk(far_ ? RA : RB, CAM.e, r, t0, Z1, t, ob, pxk)) continue; Near N, *np = 0; Know *kp = 0; if (onG) { kp = &KN[(size_t)(y / GR) * kw + x / GR]; for (float &q : kp->v) q = -1; } else { int i = x / GR, j = y / GR; if (i + 1 < kw && j + 1 < kh) { float u = (float)(x - i * GR) / GR, w = (float)(y - j * GR) / GR; bool ok = true; for (int k = 0; k < 4 && ok; k++) { const Know *q = &KN[(size_t)(j + (k >> 1)) * kw + i + (k & 1)]; N.k[k] = q; N.w[k] = ((k & 1) ? u : 1 - u) * ((k >> 1) ? w : 1 - w); ok = q->o == ob && fabsf(q->t - t) < .012f * t + .01f; } if (ok) np = &N; } }
    facts(CAM.e, r, t, ob, pxk, 0, f, 1 / l, 0, s, np, kp); float px = t * pxk; v3 p = s.p;
    if (s.mirror > 0) { v3 nn = s.n, q = nrm(r - nn * (2 * dot(r, nn))); int o2; float t2; Sf s2; cull(RA, p, q, Z1, 0, ob, false); if (walk(RA, p, q, .01f, Z1, t2, o2, pxk, px)) { facts(p, q, t2, o2, pxk, px, B + (f - A), 1 / l, f[0], s2); anyR = true; } }
    if (s.clear > 0) { int o2; float t2; Sf s2; v3 q = nrm(r - s.n * .12f * (OB[ob]->m.k == ICE || OB[ob]->m.k == GLASS || OB[ob]->m.k == WATER)); cull(RA, p, q, Z1, 0, ob, false); if (walk(RA, p, q, .002f, Z1, t2, o2, pxk, px)) { facts(p, q, t2, o2, pxk, px, T + (f - A), 1 / l, f[0], s2); anyT = true; } } } } }
  snprintf(n, 700, "%s.r", v[1]); if (!anyR) unlink(n); snprintf(n, 700, "%s.t", v[1]); if (!anyT) unlink(n); snprintf(n, 700, "%s.s", v[1]); unlink(n);
  if (AIR) { float Q = S >= 1 ? .5f : .28f; int w = lrintf((x1 - x0) * Q), hh = lrintf((y1 - y0) * Q); float *C = mapf(n, w, hh, 5); // the lit air: colour, thickness, and how deep it was looked into
    #pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < hh; y++) for (int x = 0; x < w; x++) { CLK(7); MINS = .02f; v3 d = {(x0 + (x + .5f) / Q - PW / 2.f) / CAM.f, (PH / 2.f - y0 - (y + .5f) / Q) / CAM.f, 1}; float l = len(d); v3 r = mul(CAM.R, d) * (1 / l); int gx = std::min(Wd - 1, (int)((x + .5f) / Q * S)), gy = std::min(Hh - 1, (int)((y + .5f) / Q * S)); float zz = A[((size_t)gy * Wd + gx) * NCH]; if (zz <= 0) zz = 1e3f; { size_t g0 = ((size_t)gy * Wd + gx) * NCH; if (A[g0 + 20] > 0) zz = T[g0 + 4] > 0 ? T[g0] : 1e3f; }   /* the air inside a glass, or behind it */
      const int N = S >= 1 ? 40 : 26; float T_ = 1, dt = (AIR1 - AIR0) / N * l; v3 a = {0, 0, 0}; float hop = h1(x, y, 5); for (int i = 0; i < N && T_ > .02f; i++) { float z = AIR0 + (AIR1 - AIR0) * (i + hop) / N; if (z > zz) break; v3 p = CAM.e + r * (z * l); float k = AIR(p); if (k < .003f) continue; v3 L = V(.10f, .10f, .11f); if (SUNI > 0) { float g = GOBO ? GOBO(p) : 1; if (g > .01f) L = L + V(1, 1, 1) * (g * SUNI * (AIRSH ? shade(p, SUND, 20, 14, .03f) : 1)); }
        for (auto &q : LAMPS) { v3 e = q.p - p; float rr = len(e); if (rr > q.r) continue; float g = lampAt(q, rr); if (g > .01f) L = L + q.c * (g * (AIRSH && q.sh ? shade(p, e * (1 / rr), rr - .08f, 9, .03f) : 1)); }
        float o = 1 - expf(-k * dt); a = a + L * AIRCOL * (T_ * o); T_ *= 1 - o; } float *g = C + ((size_t)y * w + x) * 5; g[0] = a.x; g[1] = a.y; g[2] = a.z; g[3] = 1 - T_; g[4] = fminf(zz, AIR1); } }
  snprintf(n, 700, "%s.look.json", v[1]); FILE *F = fopen(n, "w"); fprintf(F, "{\"camf\":%.3f%s%s}", CAM.f, LOOKJ.empty() ? "" : ",", LOOKJ.c_str()); fclose(F); 
#ifdef PROF
  { double A_ = 0; for (size_t i = 0; i < OB.size(); i++) A_ += PROFT[i * 2 + 1]; printf("Masks %.2f\n", A_ / 1e6); } printf("Gcycles: picking %.2f  eye ray %.2f  normals %.2f  shadows %.2f  closeness %.2f  all facts %.2f  paint %.2f  air %.2f\n", PH_[0] / 1e9, PH_[1] / 1e9, PH_[2] / 1e9, PH_[3] / 1e9, PH_[4] / 1e9, PH_[5] / 1e9, PH_[6] / 1e9, PH_[7] / 1e9);
  { std::vector<std::pair<double, int>> v; double tot = 0; for (size_t i = 0; i < OB.size(); i++) { v.push_back({-PROFT[i * 2], i}); tot += PROFT[i * 2]; } std::sort(v.begin(), v.end()); for (int i = 0; i < 12 && i < (int)v.size(); i++) { const Obj &o = *OB[v[i].second]; printf("%5.1f%%  thing %d  kind %d  ball %.2f at %.2f %.2f %.2f  %.0f asks %.0f cycles each\n", -v[i].first / tot * 100, v[i].second, o.m.k, o.r, o.c.x, o.c.y, o.c.z, PROFT[v[i].second * 2 + 1], -v[i].first / PROFT[v[i].second * 2 + 1]); } }
#endif
  printf("%dx%d  %zu things\n", Wd, Hh, OB.size()); return 0; }
