// inksdf: a small "build it real, then ink it" renderer for icons, still lifes and chart marks.
// A picture is a solid scene (signed distances, metres are arbitrary, y up, z toward the viewer). It is sphere-traced once
// into a sheet of depth, normal and material; the tones are cel-stepped with grit, the shade is hatched along the form,
// and every line is inked from the real edges: thick on the silhouette, thin where a form turns or a material changes.
// Modes: colour (relic hand) and chart (engraver's hand: paper, iron-gall ink, hatching and one rubric red).
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <functional>
#include <map>
#include <algorithm>
typedef float F;
struct V3 { F x = 0, y = 0, z = 0; V3() {} V3(F a, F b, F c) : x(a), y(b), z(c) {} };
struct V2 { F x = 0, y = 0; V2() {} V2(F a, F b) : x(a), y(b) {} };
static inline V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline V3 operator*(V3 a, F k) { return {a.x * k, a.y * k, a.z * k}; }
static inline V3 operator*(V3 a, V3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static inline V2 operator+(V2 a, V2 b) { return {a.x + b.x, a.y + b.y}; }
static inline V2 operator-(V2 a, V2 b) { return {a.x - b.x, a.y - b.y}; }
static inline V2 operator*(V2 a, F k) { return {a.x * k, a.y * k}; }
static inline F dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline F dot(V2 a, V2 b) { return a.x * b.x + a.y * b.y; }
static inline V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static inline F len(V3 a) { return sqrtf(dot(a, a)); }
static inline F len(V2 a) { return sqrtf(dot(a, a)); }
static inline V3 norm(V3 a) { F l = len(a); return l > 0 ? a * (1 / l) : a; }
static inline V2 norm(V2 a) { F l = len(a); return l > 0 ? a * (1 / l) : a; }
static inline F cl(F x, F a = 0, F b = 1) { return x < a ? a : x > b ? b : x; }
static inline F mixf(F a, F b, F t) { return a + (b - a) * t; }
static inline V3 mix(V3 a, V3 b, F t) { return a + (b - a) * t; }
static inline F sst(F a, F b, F x) { F t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
static inline F mn(F a, F b) { return a < b ? a : b; }
static inline F mx(F a, F b) { return a > b ? a : b; }
static inline F pw(F x, F e) { return powf(x > 1e-7f ? x : 1e-7f, e); }
static inline F fr(F x) { return x - floorf(x); }
static const F PI = 3.14159265f, DEG = PI / 180;
static inline V3 hex(unsigned h) { return {((h >> 16) & 255) / 255.f, ((h >> 8) & 255) / 255.f, (h & 255) / 255.f}; }
static inline F step0(F w) { return w > .02f ? 1.f : 0.f; }
// ---- noise
static inline F hs(int i, int j, int k) { unsigned h = i * 374761393u + j * 668265263u + k * 1440662683u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return (h & 0xffffff) / 16777215.f; }
static inline F noise(V3 p) {
  int i = (int)floorf(p.x), j = (int)floorf(p.y), k = (int)floorf(p.z); F x = p.x - i, y = p.y - j, z = p.z - k;
  x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z);
  return mixf(mixf(mixf(hs(i, j, k), hs(i + 1, j, k), x), mixf(hs(i, j + 1, k), hs(i + 1, j + 1, k), x), y),
              mixf(mixf(hs(i, j, k + 1), hs(i + 1, j, k + 1), x), mixf(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), x), y), z);
}
static inline F fbm(V3 p) { return noise(p) * .52f + noise(p * 2.13f + V3(7, 3, 1)) * .3f + noise(p * 4.7f + V3(1, 9, 4)) * .18f; }
static inline F fbm2(V3 p) { return noise(p) * .64f + noise(p * 2.13f + V3(7, 3, 1)) * .36f; }
// ---- placing: turn a point into a part's own space
static inline V3 rX(V3 p, F d) { F a = d * DEG, c = cosf(a), s = sinf(a); return {p.x, c * p.y + s * p.z, -s * p.y + c * p.z}; }
static inline V3 rY(V3 p, F d) { F a = d * DEG, c = cosf(a), s = sinf(a); return {c * p.x - s * p.z, p.y, s * p.x + c * p.z}; }
static inline V3 rZ(V3 p, F d) { F a = d * DEG, c = cosf(a), s = sinf(a); return {c * p.x + s * p.y, -s * p.x + c * p.y, p.z}; }
// ---- shapes
static inline F sph(V3 p, F r) { return len(p) - r; }
static inline F ell(V3 p, V3 r) { V3 a{p.x / r.x, p.y / r.y, p.z / r.z}, b{a.x / r.x, a.y / r.y, a.z / r.z}; F k0 = len(a), k1 = len(b); return k1 > 1e-6f ? k0 * (k0 - 1) / k1 : -mn(r.x, mn(r.y, r.z)); }
static inline F box(V3 p, V3 b, F r = 0) { V3 q{fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r}; V3 m{mx(q.x, 0), mx(q.y, 0), mx(q.z, 0)}; return len(m) + mn(mx(q.x, mx(q.y, q.z)), 0) - r; }
static inline F bx2(V2 p, V2 b) { V2 q{fabsf(p.x) - b.x, fabsf(p.y) - b.y}; V2 m{mx(q.x, 0), mx(q.y, 0)}; return len(m) + mn(mx(q.x, q.y), 0); }
static inline F cap(V3 p, V3 a, V3 b, F r) { V3 pa = p - a, ba = b - a; F h = cl(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - r; }
static inline F cap2(V3 p, V3 a, V3 b, F ra, F rb, F *t = nullptr) { V3 pa = p - a, ba = b - a; F h = cl(dot(pa, ba) / dot(ba, ba)); if (t) *t = h; return len(pa - ba * h) - mixf(ra, rb, h); }
static inline F cyl(V3 p, F r, F h, F rd = 0) { V2 d{len(V2(p.x, p.z)) - r + rd, fabsf(p.y) - h + rd}; V2 m{mx(d.x, 0), mx(d.y, 0)}; return mn(mx(d.x, d.y), 0) + len(m) - rd; }
static inline F torus(V3 p, F R, F r) { return len(V2(len(V2(p.x, p.z)) - R, p.y)) - r; }            // lies flat (axis y)
static inline F torusE(V3 p, F Rx, F Rz, F r) { F k = len(V2(p.x / Rx, p.z / Rz)); F d = (k - 1) * mn(Rx, Rz); return len(V2(d, p.y)) - r; }
static inline F smin(F a, F b, F k) { F h = mx(k - fabsf(a - b), 0) / k; return mn(a, b) - h * h * k * .25f; }
static inline F smax(F a, F b, F k) { return -smin(-a, -b, k); }
// closed polygon in 2D
struct Poly { std::vector<V2> v; V2 lo, hi; Poly() {} Poly(std::initializer_list<V2> l) : v(l) { fit(); } Poly(std::vector<V2> l) : v(l) { fit(); }
  void fit() { lo = hi = v[0]; for (auto &q : v) { lo.x = mn(lo.x, q.x); lo.y = mn(lo.y, q.y); hi.x = mx(hi.x, q.x); hi.y = mx(hi.y, q.y); } }
  F operator()(V2 p) const { V2 c = (lo + hi) * .5f, h = (hi - lo) * .5f; F bb = bx2(p - c, h); if (bb > .10f) return bb + .01f;
    F d = 1e9; bool in = false; int n = v.size(); for (int i = 0, j = n - 1; i < n; j = i++) { if (fabsf(v[i].x) < 1e-5f && fabsf(v[j].x) < 1e-5f) { continue; } V2 e = v[j] - v[i], w = p - v[i]; V2 b = w - e * cl(dot(w, e) / dot(e, e)); d = mn(d, dot(b, b));
      if ((v[i].y > p.y) != (v[j].y > p.y) && p.x < (v[j].x - v[i].x) * (p.y - v[i].y) / (v[j].y - v[i].y) + v[i].x) in = !in; } return in ? -sqrtf(d) : sqrtf(d); } };
// smooth a list of points (Catmull-Rom)
static inline std::vector<V2> smooth(const std::vector<V2> &p, bool closed, int n = 10) { std::vector<V2> o; int N = p.size(), M = closed ? N : N - 1; for (int i = 0; i < M; i++) { V2 a = p[closed ? (i + N - 1) % N : std::max(0, i - 1)], b = p[i], c = p[(i + 1) % N], d = p[closed ? (i + 2) % N : std::min(N - 1, i + 2)];
    for (int k = 0; k < n; k++) { F t = k / (F)n, t2 = t * t, t3 = t2 * t; o.push_back((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t2 + (b * 3 - a - c * 3 + d) * t3) * .5f); } } if (!closed) o.push_back(p[N - 1]); return o; }
static inline std::vector<V3> smooth3(const std::vector<V3> &p, int n = 5) { std::vector<V3> o; int N = p.size(); for (int i = 0; i < N - 1; i++) { V3 a = p[std::max(0, i - 1)], b = p[i], c = p[i + 1], d = p[std::min(N - 1, i + 2)];
    for (int k = 0; k < n; k++) { F t = k / (F)n, t2 = t * t, t3 = t2 * t; o.push_back((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t2 + (b * 3 - a - c * 3 + d) * t3) * .5f); } } o.push_back(p[N - 1]); return o; }
static inline F lathe(V3 p, const Poly &g) { return g(V2(len(V2(p.x, p.z)), p.y)); }               // profile turned round the y axis
static inline F latheE(V3 p, const Poly &g, F kz) { V3 q{p.x, p.y, p.z / kz}; return g(V2(len(V2(q.x, q.z)), q.y)) * mn(1, kz); }
static inline F slab(V3 p, const Poly &g, F h, F r = 0) { V2 d{g({p.x, p.y}) + r, fabsf(p.z) - h + r}; V2 m{mx(d.x, 0), mx(d.y, 0)}; return mn(mx(d.x, d.y), 0) + len(m) - r; }  // polygon in xy, thickness h each way
static inline F ext(F d2, F z, F h, F r = 0) { V2 d{d2 + r, fabsf(z) - h + r}; V2 m{mx(d.x, 0), mx(d.y, 0)}; return mn(mx(d.x, d.y), 0) + len(m) - r; }
// a path with length along it: rope, cord, chain, horn
struct Path { std::vector<V3> p; std::vector<F> s; V3 lo, hi; F L = 0; mutable F rm = .24f; Path() {} Path(std::vector<V3> q, int n = 5) { p = n > 1 ? smooth3(q, n) : q; s.push_back(0); lo = hi = p[0]; for (size_t i = 0; i < p.size(); i++) { if (i) { L += len(p[i] - p[i - 1]); s.push_back(L); } lo = {mn(lo.x, p[i].x), mn(lo.y, p[i].y), mn(lo.z, p[i].z)}; hi = {mx(hi.x, p[i].x), mx(hi.y, p[i].y), mx(hi.z, p[i].z)}; } }
  // distance to the centre line; at = length along, u = angle round it
  F d(V3 q, F &at, F &u) const { V3 c = (lo + hi) * .5f, h = (hi - lo) * .5f; F bb = box(q - c, h); at = u = 0; if (bb > rm) return bb + .008f; F best = 1e9; int bi = 0; F bt = 0; for (size_t i = 0; i + 1 < p.size(); i++) { V3 pa = q - p[i], ba = p[i + 1] - p[i]; F t = cl(dot(pa, ba) / dot(ba, ba)); V3 e = pa - ba * t; F dd = dot(e, e); if (dd < best) best = dd, bi = i, bt = t; }
    V3 t = norm(p[bi + 1] - p[bi]), e = q - (p[bi] + (p[bi + 1] - p[bi]) * bt); V3 up = fabsf(t.y) < .9f ? V3(0, 1, 0) : V3(1, 0, 0); V3 a = norm(cross(t, up)), b = cross(a, t); u = atan2f(dot(e, b), dot(e, a)); at = mixf(s[bi], s[bi + 1], bt); return sqrtf(best); }
  V3 at(F k) const { F q = k * L; for (size_t i = 0; i + 1 < p.size(); i++) if (q <= s[i + 1] || i + 2 == p.size()) return mix(p[i], p[i + 1], cl((q - s[i]) / mx(1e-6f, s[i + 1] - s[i]))); return p.back(); } };
static inline F tube(V3 q, const Path &P, F r) { F a, u; return P.d(q, a, u) - r; }
static inline F tube2(V3 q, const Path &P, F r0, F r1) { F a, u; F d = P.d(q, a, u); return d - mixf(r0, r1, a / P.L); }
static inline F ropeD(V3 q, const Path &P, F r, F lay = 1.1f) { F a, u; F d = P.d(q, a, u); if (d > r * 2.5f) return d - r; F w = fabsf(sinf((u + a / r * lay) * 1.f + 0)); return (d - r * (.80f + .24f * w)) * .8f; }
static int g_sh = 0;   // 1 while light and shadow are worked out: flames cast no shade, and a map may add what is only there to cast one; 2: leave the ground out
// ---- hits and materials
enum Kind { PLAIN, WOOD, IRON, STEEL, BRASS, GOLD, BONE, LEATHER, CLOTH, MAIL, ROPE, STONE, WAX, CORK, LIQUID, FLAME, EMBER, ICE, FLESH, PAPER, LEAF, CRYSTAL, DARK, GLOW, FUR };
struct Mat { Kind k = PLAIN; V3 col; F gloss = .1f; F rust = 0; F grain = 1; V3 alt = {0, 0, 0}; F hatch = 1; bool noink = false; int rub = 0; F line = 1; };
static std::vector<Mat> MT;
static int mat(Kind k, unsigned col, F gloss = .1f, F rust = 0, F grain = 1) { Mat m; m.k = k; m.col = hex(col); m.gloss = gloss; m.rust = rust; m.grain = grain; MT.push_back(m); return MT.size() - 1; }
struct H { F d = 1e9; int m = -1; V3 q; int id = 0; };
static inline void add(H &h, F d, int m, V3 q, int id = 0) { if (d < h.d) { h.d = d; h.m = m; h.q = q; h.id = id; } }
// ---- a picture
struct Fx { int kind; V3 a, b; F r; V3 col; F al; bool under; int seed; };
struct Cfg { F rx = 12, ry = -24, rz = 0; F zoom = .84f; F persp = 7; V3 light{-.55f, .72f, .62f}; F amb = .34f; F hatch = 1, wob = 1; bool shadow = true; F shAl = .42f, shW = 1; F cx = 0, cy = 0, fix = 0; std::vector<Fx> fx; F lineK = 1; F bound = 2.2f; V3 ptL; F ptI = 0; V3 ptC; F thinK = 1; F expo = 1; F gA = .10f; V3 gC{-1, 0, 0}; };
struct Pic { const char *name; std::function<void(Cfg &)> setup; std::function<H(V3)> map; std::function<F(V3)> glass; };
static std::vector<Pic> &PICS() { static std::vector<Pic> v; return v; }
struct Reg { Reg(Pic p) { PICS().push_back(p); } };
// fx: 0 glow, 1 smoke (a to b), 2 spark, 3 drip (a downwards r long), 4 arc of light
static inline Fx glow(V3 a, F r, unsigned c, F al, bool under = true) { return {0, a, a, r, hex(c), al, under, 0}; }
static inline Fx smoke(V3 a, V3 b, F r, unsigned c, F al, int seed = 1) { return {1, a, b, r, hex(c), al, false, seed}; }
static inline Fx spark(V3 a, F r, unsigned c) { return {2, a, a, r, hex(c), 1, false, 0}; }

// material colour at a point of the part's own space; bump may push the normal; returns extra darkening for lines (grain cuts)
static V3 tex(const Mat &m, V3 q, V3 &n, F &gloss, F &cut) {
  V3 c = m.col; cut = 0; F g = m.grain; F gr = noise(q * 95.f), big = fbm2(q * 3.1f * g), mid = fbm(q * 9.f * g);
  switch (m.k) {
  case WOOD: { F r = len(V2(q.x + .13f * noise(q * 1.7f), q.z + .1f)) * 1.f; F w = fbm2(V3(q.x * 22, q.y * 1.6f, q.z * 22) * g); F ring = fr(r * 9 * g + q.y * .35f + w * 1.1f); c = c * (.76f + .42f * w); F v = sst(.80f, .93f, ring) * (1 - sst(.95f, 1.f, ring)); cut = v * .62f * sst(.25f, .6f, noise(V3(q.x * 5, q.y * 3, q.z * 5))); c = c * (.86f + .28f * big); break; }
  case IRON: case STEEL: { F ham = fbm(q * 7.f * g); c = c * (.8f + .42f * ham); F rs = fbm(q * 5.3f * g + V3(3, 1, 8)) + .25f * (mid - .5f); F k = sst(.66f - m.rust * .42f, .70f - m.rust * .42f, rs + .07f * (gr - .5f)); if (m.rust > 0) { V3 rc = mix(hex(0x55301c), hex(0x8c5230), sst(.35f, .75f, fbm(q * 17.f))); c = mix(c, rc, k * .92f); gloss *= 1 - k * .9f; cut = k * .25f * sst(.55f, .8f, noise(q * 40.f)); } F sc = fbm2(V3(q.x * 40 + q.y * 24, q.y * 3 - q.x * 5, q.z * 40)); c = c * (.93f + .16f * sc); break; }
  case BRASS: case GOLD: { c = c * (.84f + .34f * big); F vd = sst(.62f - m.rust * .4f, .67f - m.rust * .4f, fbm(q * 5.f + V3(2, 5, 1))); if (m.rust > 0) { c = mix(c, hex(0x5f8272), vd * .8f); gloss *= 1 - .8f * vd; } c = c * (.95f + .1f * gr); break; }
  case BONE: { c = c * (.86f + .26f * mid); c = mix(c, hex(0x7a6240), .5f * sst(.5f, .85f, fbm(q * 4.f + V3(9, 2, 2)))); cut = .5f * sst(.76f, .84f, noise(q * 26.f)); break; }
  case LEATHER: { F cr = fabsf(noise(q * 13.f * g) - .5f) * 2; cut = .42f * (1 - sst(.02f, .10f, cr)) * sst(.4f, .6f, noise(q * 4.f)); c = c * (.78f + .42f * big); c = mix(c, c * 1.5f + V3(.05f, .03f, .01f), .55f * sst(.62f, .8f, fbm(q * 6.f + V3(4, 4, 0)))); break; }
  case CLOTH: { F wv = sinf(q.x * 150 * g) * sinf(q.y * 150 * g); c = c * (.84f + .24f * big + .05f * wv + .08f * (gr - .5f)); cut = .22f * sst(.7f, .9f, noise(V3(q.x * 60, q.y * 9, q.z * 60) * g)); c = mix(c, c * .62f, .7f * sst(.60f, .74f, fbm(q * 2.6f + V3(1, 6, 3)))); break; }
  case MAIL: { F s = 21 * g; F v = q.y * s; int row = (int)floorf(v); F u = q.x * s + (row & 1) * .5f; F fx = fr(u) - .5f, fy = fr(v) - .5f; F d = fabsf(len(V2(fx * 1.05f, fy * 1.0f)) - .38f); F ring = 1 - sst(.07f, .15f, d); F up = cl(.6f + fy * 1.1f - fx * .5f); c = mix(c * .26f, c * (.62f + .75f * up), ring); gloss *= ring; F rs = sst(.60f - m.rust * .4f, .7f - m.rust * .4f, fbm(q * 4.1f)); c = mix(c, c * V3(1.02f, .72f, .52f), rs * .8f); break; }
  case ROPE: { c = c * (.8f + .4f * mid); cut = .3f * sst(.62f, .85f, noise(V3(q.x * 50, q.y * 14, q.z * 50))); break; }
  case STONE: { c = c * (.74f + .52f * mid); c = c * (.92f + .18f * gr); cut = .62f * sst(.74f, .82f, noise(q * 21.f * g)) + .25f * sst(.8f, .9f, gr); break; }
  case WAX: { c = c * (.9f + .18f * big); c = mix(c, c * V3(1.05f, .85f, .6f), .5f * mid); break; }
  case CORK: { c = c * (.82f + .32f * mid); cut = .75f * sst(.68f, .76f, noise(q * 24.f * g)); break; }
  case FLESH: { c = c * (.84f + .3f * mid); c = mix(c, c * V3(1.1f, .72f, .66f), .6f * sst(.5f, .7f, big)); cut = .2f * sst(.75f, .85f, noise(q * 36.f)); break; }
  case ICE: { F v = fabsf(noise(q * 4.f) - .5f) * 2; c = mix(c, hex(0xeef6f8), .75f * (1 - sst(.02f, .09f, v))); c = c * (.86f + .26f * big); break; }
  case PAPER: { c = c * (.88f + .2f * big); c = mix(c, c * V3(.86f, .68f, .46f), .7f * sst(.55f, .72f, fbm(q * 3.f + V3(5, 5, 5)))); c = c * (.97f + .06f * gr); break; }
  case LEAF: { c = c * (.76f + .46f * mid); cut = .3f * sst(.66f, .8f, noise(q * 28.f)); break; }
  case FUR: { F w = noise(V3(q.x * 70, q.y * 12, q.z * 70)); c = c * (.62f + .72f * w); cut = .55f * sst(.62f, .85f, w); break; }
  case CRYSTAL: { c = c * (.86f + .26f * big); break; }
  case DARK: { gloss = 0; break; }
  default: c = c * (.88f + .22f * big + .04f * gr);
  }
  return c;
}
static V3 envCol(V3 r) { // what polished metal sees: a pale window up and left, a dark horizon, a warm floor
  F up = r.y; V3 sky = mix(hex(0x6e6a62), hex(0xf2ece0), sst(.15f, .85f, up + .25f * -r.x)); V3 fl = mix(hex(0x1a1512), hex(0x6a5642), sst(-.2f, -.95f, up)); F k = sst(-.10f, .16f, up + .10f * r.x); V3 e = mix(fl, sky, k); F w = sst(.90f, .96f, dot(r, norm(V3(-.62f, .55f, .56f)))); return mix(e, V3(1.25f, 1.2f, 1.1f), w); }

struct Img { int W, Ht; std::vector<F> c; Img(int w, int h) : W(w), Ht(h), c(w * h * 4, 0) {} F *at(int x, int y) { return &c[(y * W + x) * 4]; }
  void over(int x, int y, V3 col, F a) { if (x < 0 || y < 0 || x >= W || y >= Ht || a <= 0) return; F *p = at(x, y); a = cl(a); p[0] = p[0] * (1 - a) + col.x * a; p[1] = p[1] * (1 - a) + col.y * a; p[2] = p[2] * (1 - a) + col.z * a; p[3] = p[3] * (1 - a) + a; } };

struct Cam { Cfg c; F S, ox, oy; int W, Hh; // S px per unit
  V3 toObj(V3 p) const { V3 q = rZ(p, c.rz); q = rX(q, c.rx); q = rY(q, c.ry); return q; }
  V3 toCam(V3 q) const { V3 p = rY(q, -c.ry); p = rX(p, -c.rx); p = rZ(p, -c.rz); return p; }
  void ray(F px, F py, V3 &o, V3 &d) const { F x = (px - W * .5f) / S + ox, y = -(py - Hh * .5f) / S + oy; V3 eye{ox * 0, oy * 0, c.persp}; V3 t{x, y, 0}; d = norm(t - eye); F k = (c.persp - c.bound) / -d.z; o = eye + d * k; }
  V2 proj(V3 q) const { V3 p = toCam(q); F k = c.persp / (c.persp - p.z); return {(p.x * k - ox) * S + W * .5f, -(p.y * k - oy) * S + Hh * .5f}; } };

static bool march(const std::function<F(V3)> &f, V3 o, V3 d, F t0, F t1, F &t, int N = 160, F eps = .0009f, F relax = .92f) { t = t0; for (int i = 0; i < N; i++) { F h = f(o + d * t); if (h < eps) return true; t += mx(h * relax, eps * .5f); if (t > t1) return false; } return false; }

struct G { F z = 1e9; V3 n; int m = -1; int id = 0; V3 q; };
static F edgeOf(const std::vector<G> &g, int W, int Ht, int x, int y, F rs, F rt, F Scale, F &thin, bool glass) {
  const G &a = g[y * W + x]; F sil = 0; thin = 0; static const F DX[12] = {1, .866f, .5f, 0, -.5f, -.866f, -1, -.866f, -.5f, 0, .5f, .866f}, DY[12] = {0, .5f, .866f, 1, .866f, .5f, 0, -.5f, -.866f, -1, -.866f, -.5f};
  bool ah = a.z < 1e8; F tol = .045f; F rso = rs; if (ah) rs *= .55f; (void)rso;
  for (int k = 0; k < 12; k++) { for (int h = 1; h <= 2; h++) { F r = rs * h * .5f; int X = x + (int)lroundf(DX[k] * r), Y = y + (int)lroundf(DY[k] * r); const G *b = (X < 0 || Y < 0 || X >= W || Y >= Ht) ? nullptr : &g[Y * W + X]; bool bh = b && b->z < 1e8; if (ah != bh) { sil = 1; continue; } if (!ah) continue;
      if (b->z - a.z > tol) sil = mx(sil, sst(tol, tol * 2.4f, b->z - a.z)); }
    if (ah) { int X = x + (int)lroundf(DX[k] * rt), Y = y + (int)lroundf(DY[k] * rt); if (X < 0 || Y < 0 || X >= W || Y >= Ht) continue; const G &b = g[Y * W + X]; if (b.z > 1e8) continue; F dz = fabsf(b.z - a.z); if (dz < .05f) { if (b.m != a.m || b.id != a.id) thin = 1; F c = dot(a.n, b.n); thin = mx(thin, 1 - sst(.55f, .80f, c)); } else if (dz > .022f && b.z > a.z) thin = 1; } }
  return sil; }

static void render(const Pic &P, int out, int ss, const std::string &path, int mode, int outH = 0) {
  Cam C; P.setup(C.c); if (!outH) outH = out; int W = out * ss, Ht = outH * ss; C.W = W; C.Hh = Ht; C.ox = C.oy = 0; bool hasG = (bool)P.glass;
  auto mapd = [&](V3 p) { return P.map(C.toObj(p)).d; }; auto glsd = [&](V3 p) { return P.glass(C.toObj(p)); };
  F B = C.c.bound, T1 = 2 * B + 1.2f;
  F bot = 0, x0 = 0, x1 = 0;
  { // frame: a small first look finds the object's box on the page
    int w = 110; Cam c = C; c.W = c.Hh = w; c.S = w / (2 * B * .97f); int lx = w, ly = w, hx = 0, hy = 0; for (int y = 0; y < w; y++) for (int x = 0; x < w; x++) { V3 o, d; c.ray(x + .5f, y + .5f, o, d); F t; if (march(mapd, o, d, 0, T1, t, 70, .006f, 1) || (hasG && march(glsd, o, d, 0, T1, t, 70, .006f, 1))) { lx = std::min(lx, x); hx = std::max(hx, x + 1); ly = std::min(ly, y); hy = std::max(hy, y + 1); } }
    if (hx <= lx) { fprintf(stderr, "%s: nothing in view\n", P.name); return; }
    F ux0 = (lx - w * .5f) / c.S, ux1 = (hx - w * .5f) / c.S, uy1 = -(ly - w * .5f) / c.S, uy0 = -(hy - w * .5f) / c.S; if (C.c.fix > 0) { C.S = W / C.c.fix; C.ox = C.c.cx; C.oy = C.c.cy; } else { F s = mn(W / (ux1 - ux0), Ht / (uy1 - uy0)) * C.c.zoom; C.S = s; C.ox = (ux0 + ux1) * .5f + C.c.cx; C.oy = (uy0 + uy1) * .5f + C.c.cy - (C.c.shadow && !mode ? .02f * Ht / s : 0); }
    bot = uy0; x0 = ux0; x1 = ux1; }
  F px = ss * mn(out, outH) / 384.f; if (C.c.fix > 0) px = ss * C.c.lineK; // one output pixel of the 384 icon
  std::vector<G> g(W * Ht), gg; if (hasG) gg.resize(W * Ht); std::vector<V3> pos(W * Ht);
  const int BK = 8; std::vector<F> st(((W + BK - 1) / BK) * ((Ht + BK - 1) / BK), 0); int BW = (W + BK - 1) / BK;
  auto start = [&](const std::function<F(V3)> &f, std::vector<F> &s) { F cone = BK * .75f / C.S; for (int by = 0; by * BK < Ht; by++) for (int bx = 0; bx < BW; bx++) { V3 o, d; C.ray(bx * BK + BK * .5f, by * BK + BK * .5f, o, d); F t = 0; for (int i = 0; i < 80; i++) { F h = f(o + d * t) - cone * 1.05f; if (h < .004f) break; t += h; if (t > T1) { t = -1; break; } } s[by * BW + bx] = t; } };
  auto nrm = [&](const std::function<F(V3)> &f, V3 p) { F e = .0016f; V3 k1{1, -1, -1}, k2{-1, -1, 1}, k3{-1, 1, -1}, k4{1, 1, 1}; return norm(k1 * f(p + k1 * e) + k2 * f(p + k2 * e) + k3 * f(p + k3 * e) + k4 * f(p + k4 * e)); };
  start(mapd, st); std::vector<F> st2; if (hasG) { st2 = st; start(glsd, st2); }
  for (int y = 0; y < Ht; y++) for (int x = 0; x < W; x++) { F t0 = st[(y / BK) * BW + x / BK]; V3 o, d; C.ray(x + .5f, y + .5f, o, d); F t; if (t0 >= 0 && march(mapd, o, d, t0, T1, t)) { V3 p = o + d * t; G &a = g[y * W + x]; a.z = t; a.n = nrm(mapd, p); H h = P.map(C.toObj(p)); a.m = h.m; a.q = h.q; a.id = h.id; pos[y * W + x] = p; }
      if (hasG) { F t2 = st2[(y / BK) * BW + x / BK]; if (t2 >= 0 && march(glsd, o, d, t2, T1, t)) { G &a = gg[y * W + x]; a.z = t; a.m = 0; a.n = nrm(glsd, o + d * t); a.q = C.toObj(o + d * t); } } }
  g_sh = 1; Img im(W, Ht); V3 L = norm(C.c.light); V3 LP; if (C.c.ptI > 0) LP = C.toCam(C.c.ptL);
  // under fx and the cast shadow
  if (C.c.shadow && !mode) { F cy = -(bot - C.oy) * C.S + Ht * .5f + 5 * px, cx = ((x0 + x1) * .5f + .05f - C.ox) * C.S + W * .5f, rx = (x1 - x0) * .5f * C.S * C.c.shW * .98f, ry = mx(7 * px, rx * .10f); for (int y = 0; y < Ht; y++) for (int x = 0; x < W; x++) { F e = len(V2((x - cx) / rx, (y - cy) / ry)); F wob = .1f * (noise(V3(x / (30 * px), y / (20 * px), 1)) - .5f); F a = 1 - sst(.35f, 1.12f, e + wob); im.over(x, y, hex(0x120d09), a * C.c.shAl); } }
  auto doFx = [&](bool under) { int fi = 0; for (auto &f : C.c.fx) { fi++; if (f.under != under || (mode && f.kind != 1)) continue; V2 a = C.proj(f.a), b = C.proj(f.b); F r = f.r * C.S;
      if (f.kind == 0) { for (int y = std::max(0, (int)(a.y - r)); y < std::min(Ht, (int)(a.y + r)); y++) for (int x = std::max(0, (int)(a.x - r)); x < std::min(W, (int)(a.x + r)); x++) { F e = len(V2(x - a.x, y - a.y)) / r; F v = mx(0, 1 - e); v = v * v * (3 - 2 * v); im.over(x, y, f.col, v * f.al); } }
      if (f.kind == 1) { V2 dd = b - a; F LL = len(dd); V2 t = dd * (1 / LL), n{-t.y, t.x}; for (int y = std::max(0, (int)(mn(a.y, b.y) - r * 3)); y < std::min(Ht, (int)(mx(a.y, b.y) + r * 3)); y++) for (int x = std::max(0, (int)(mn(a.x, b.x) - r * 3)); x < std::min(W, (int)(mx(a.x, b.x) + r * 3)); x++) { V2 q{x - a.x, y - a.y}; F s = dot(q, t) / LL, v = dot(q, n); if (s < 0 || s > 1) continue; F al = 0; for (int k = 0; k < 2; k++) { F sw = r * (.25f + 1.0f * s) * sinf(s * 7 + k * 2.3f + f.seed * 1.7f) + (k - .5f) * r * .7f * s; F w = r * (.22f + .55f * s * (1 - .35f * s)) * (k ? .7f : 1); F e = fabsf(v - sw) / w; F v2 = 1 - sst(.25f, 1.05f, e + .5f * (noise(V3(x / (r * .5f), y / (r * .5f), k * 9 + f.seed)) - .5f)); al = mx(al, v2 * (k ? .75f : 1)); } al *= sst(0, .06f, s) * (1 - sst(.55f, 1, s)); im.over(x, y, f.col, al * f.al); } }
      if (f.kind == 2) { for (int y = std::max(0, (int)(a.y - r * 1.5f)); y < std::min(Ht, (int)(a.y + r * 1.5f)); y++) for (int x = std::max(0, (int)(a.x - r * 1.5f)); x < std::min(W, (int)(a.x + r * 1.5f)); x++) { F e = len(V2(x - a.x, y - a.y)) / r; im.over(x, y, f.col, 1 - sst(.7f, 1.1f, e)); im.over(x, y, hex(0xffe9b0), 1 - sst(.2f, .55f, e)); } } } };
  doFx(true);
  V3 INKc = mode ? hex(0x2b1d12) : hex(0x110c08), PAP = hex(0xefe3c6), RUB = hex(0x9c3d2b);
  for (int y = 0; y < Ht; y++) for (int x = 0; x < W; x++) { G &a = g[y * W + x]; V3 wob{x / (26 * px), y / (26 * px), 3}; F nw = fbm2(wob); F jx = (nw - .5f) * 2.6f * px * C.c.wob, jy = (fbm2(wob + V3(40, 7, 2)) - .5f) * 2.6f * px * C.c.wob; int X = std::min(W - 1, std::max(0, (int)(x + jx))), Y = std::min(Ht - 1, std::max(0, (int)(y + jy))); // the pen's tremor
      F lw = mixf(.72f, 1.3f, noise(V3(x / (34 * px), y / (34 * px), 8))); const G &e = g[Y * W + X]; F thin, sil = edgeOf(g, W, Ht, X, Y, (mode ? 5.4f : 3.5f) * px * lw * C.c.lineK, (mode ? 1.9f : 1.2f) * px * lw * C.c.thinK, C.S, thin, false);
      if (a.z < 1e8) { const Mat &m = MT[a.m]; V3 p = pos[y * W + x], n = a.n; F gloss = m.gloss, cut; V3 al = tex(m, a.q, n, gloss, cut); V3 vd{0, 0, 1};
        F sh = 1; { F t = .02f; V3 o = p + n * .012f; for (int i = 0; i < 26; i++) { F h = mapd(o + L * t); sh = mn(sh, 9 * h / t); if (h < .001f) { sh = 0; break; } t += mx(.012f, h); if (t > 1.8f) break; } sh = cl(sh); if (m.k == LIQUID) sh = 1; }
        F ao = 0; { F k = 1; for (int i = 1; i <= 4; i++) { F h = .035f * i * i * .6f; ao += k * mx(0, h - mapd(p + n * h)); k *= .6f; } ao = cl(1 - 3.6f * ao); }
        F nl = mx(0, dot(n, L)); F key = nl * sh; F am = C.c.amb * (.55f + .45f * n.y) * ao + .10f * ao; F t = .92f * key + am; if (C.c.ptI > 0) { V3 l = LP - p; F r2 = dot(l, l); l = norm(l); t += C.c.ptI * mx(0, dot(n, l)) / (1 + 3 * r2) * ao; }
        F jt = t + (noise(V3(x / (5 * px), y / (5 * px), 5)) - .5f) * .07f + (fbm2(p * 6.f) - .5f) * .10f;
        F stp = .19f + .21f * sst(.17f, .22f, jt) + .25f * sst(.40f, .46f, jt) + .23f * sst(.70f, .77f, jt) + .12f * sst(.96f, 1.03f, jt); F tone = mixf(stp, cl(t), .42f);
        if (!mode) { V3 c;
          if (m.k == FLAME) { F f = cl(n.z); c = mix(hex(0xb2561a), mix(hex(0xf0912a), hex(0xffe7a0), sst(.72f, .93f, f)), sst(.30f, .62f, f)); im.over(x, y, c, .97f); }
          else if (m.k == GLOW) { c = al * (.75f + .45f * n.z); im.over(x, y, c, 1); }
          else { V3 lo{.66f, .60f, .70f}, hi{1.06f, 1.02f, .94f}; V3 tint = mix(lo, hi, sst(.1f, .8f, tone)); c = al * tint * (tone * 1.42f * C.c.expo + .04f);
            V3 r = vd * -1 + n * (2 * dot(vd, n)); if (m.k == IRON || m.k == STEEL || m.k == BRASS || m.k == GOLD) { V3 en = envCol(r); F k = cl(gloss * 1.05f); V3 mc = al * (en * 1.18f + V3(.17f, .16f, .16f)) * (.4f + .6f * ao) * (.55f + .45f * cl(sh + .3f)); c = mix(c, mc, k * .75f); }
            F hsp = powf(mx(0, dot(r, L)), mixf(8, 70, gloss)) * sh; F spk = sst(.42f, .55f, hsp + (noise(V3(x / (3 * px), y / (3 * px), 2)) - .5f) * .1f); c = mix(c, V3(1, .97f, .90f), spk * cl(gloss * 1.15f) * (m.k == LEATHER || m.k == CLOTH || m.k == WOOD ? .45f : .8f));
            F rim = sst(.55f, .85f, 1 - n.z) * sst(.1f, .7f, n.x - .2f * n.y) * ao; c = c + V3(.17f, .17f, .19f) * rim * (1 - key); if (m.k == LIQUID) { F ed = 1 - cl(n.z); c = al * (.62f + .75f * sst(.25f, .9f, 1 - ed) * (.6f + .4f * sst(.35f, -.6f, n.y)) + .5f * sst(.7f, .95f, n.y)); }
            if (m.k == EMBER) { F f = fbm(a.q * 6.f); c = mix(hex(0x1c1310), mix(hex(0xb2561a), hex(0xffc060), sst(.6f, .75f, f)), sst(.46f, .56f, f)); }
            if (C.c.ptI > 0) { V3 l = LP - p; F r2 = dot(l, l); c = c + al * C.c.ptC * (C.c.ptI * mx(0, dot(n, norm(l))) / (1 + 4 * r2) * ao); }
            // hatching follows the form: parallel cuts through the solid, thick where it is dark
            F dk = 1 - tone; V3 hd = norm(V3(.62f, .74f, .26f)); F hf = 30.f * C.S / (384.f * px) * .9f; if (hf < 14) hf = 14; F hv = fabsf(fr(dot(p, hd) * hf + .25f * noise(p * 5.f)) - .5f) * 2; F hw = .60f * sst(.52f, .90f, dk) * m.hatch * C.c.hatch; F ha = (1 - sst(hw - .12f, hw + .12f, hv)) * step0(hw); ha *= .55f + .45f * sst(.3f, .5f, noise(p * 14.f + V3(4, 4, 4))); c = mix(c, INKc, ha * .58f); c = mix(c, INKc, cut * .75f);
            F gr = hs(x / std::max(1, ss), y / std::max(1, ss), 3); c = c * (.96f + .08f * gr);
            im.over(x, y, c, 1); } }
        else { V3 c = m.rub == 1 ? RUB : m.rub == 2 ? INKc : mix(PAP, hex(0xcdb489), .55f * sst(.62f, .30f, tone)); im.over(x, y, c, 1); if (m.rub != 2) { F dk = 1 - tone * .97f; if (m.rub == 1) dk *= .8f; V3 hd = norm(V3(.62f, .74f, .26f)); F hf = 25.f * C.S / (384.f * px) * .9f; F hv = fabsf(fr(dot(p, hd) * hf + .22f * noise(p * 5.f)) - .5f) * 2; F hw = 1.02f * sst(.36f, .98f, dk); F ha = (1 - sst(hw - .10f, hw + .10f, hv)) * step0(hw); V3 h2 = norm(V3(-.7f, .6f, .3f)); F hv2 = fabsf(fr(dot(p, h2) * hf + .2f * noise(p * 5.f)) - .5f) * 2; F hw2 = .8f * sst(.70f, 1.f, dk); ha = mx(ha, (1 - sst(hw2 - .1f, hw2 + .1f, hv2)) * step0(hw2)); im.over(x, y, m.rub == 1 ? RUB * .5f : INKc, ha * .92f); im.over(x, y, INKc, cut * .55f); } } }
      bool nk = (e.z < 1e8 && MT[e.m].noink) || (e.z > 1e8 && false); if (e.z > 1e8 && sil > 0) { // outside line: whose edge is it?
        int r = (int)(5 * px); for (int k = 0; k < 8 && !nk; k++) { int xx = X + (int)(r * cosf(k * PI / 4) * .6f), yy = Y + (int)(r * sinf(k * PI / 4) * .6f); if (xx >= 0 && yy >= 0 && xx < W && yy < Ht && g[yy * W + xx].z < 1e8) { nk = MT[g[yy * W + xx].m].noink; break; } } }
      if (nk) { sil *= .0f; thin *= .0f; } F lk = e.z < 1e8 ? MT[e.m].line : 1; F ln = mx(sil, thin * .86f * lk); if (ln > 0) im.over(x, y, INKc, ln * .97f); }
  if (hasG) for (int y = 0; y < Ht; y++) for (int x = 0; x < W; x++) { G &a = gg[y * W + x]; V3 wob{x / (26 * px), y / (26 * px), 3}; int X = std::min(W - 1, std::max(0, (int)(x + (fbm2(wob) - .5f) * 2.4f * px))), Y = std::min(Ht - 1, std::max(0, (int)(y + (fbm2(wob + V3(40, 7, 2)) - .5f) * 2.4f * px))); F thin, sil = edgeOf(gg, W, Ht, X, Y, (mode ? 5.f : 3.2f) * px, 1.2f * px, C.S, thin, true); bool front = a.z < g[y * W + x].z; F oz = g[Y * W + X].z, gz = gg[Y * W + X].z;
      if (a.z < 1e8 && front) { F f = 1 - cl(a.n.z); V3 r = V3(0, 0, -1) + a.n * (2 * a.n.z); V3 c = mix(hex(0xaebdb4), hex(0x33403c), sst(.45f, .95f, f)); if (C.c.gC.x >= 0) c = mix(C.c.gC * (.80f + .30f * fbm2(a.q * 5.f)), hex(0xf4fafa), .5f * sst(.03f, .0f, fabsf(noise(a.q * 3.3f) - .5f)) + .35f * sst(.3f, .9f, a.n.y)); F al = C.c.gA + .62f * sst(.50f, .97f, f); if (mode) { c = PAP; al = g[y * W + x].z > 1e8 ? 1 : .15f; } im.over(x, y, c, al); if (!mode) { F az = atan2f(a.n.x, a.n.z) / DEG, el = asinf(cl(a.n.y, -1, 1)) / DEG; auto str = [&](F a0, F e0, F e1, F wd) { F k = (el - e0) / (e1 - e0); if (k < 0 || k > 1) return 0.f; F w = wd * sqrtf(mx(0, 4 * k * (1 - k))) * (1.15f - .5f * k); return 1 - sst(w * .8f, w + 1.2f, fabsf(az - a0 - 4 * (k - .5f))); }; im.over(x, y, V3(1, 1, .96f), str(-52, -4, 44, 6.5f) * .85f); im.over(x, y, V3(1, 1, .96f), str(-52, -24, -11, 5) * .75f); im.over(x, y, hex(0xdfeae4), str(56, -48, 6, 3.5f) * .5f); } }
      if (gz < oz || gz > 1e8) { F ln = mx(sil, thin * .7f); if (gz > 1e8 && oz < 1e8) ln = 0; if (ln > 0) im.over(x, y, INKc, ln * (.92f)); } }
  doFx(false);
  // down to size
  FILE *f = fopen(path.c_str(), "wb"); int hd[2] = {out, outH}; fwrite(hd, 4, 2, f); std::vector<unsigned char> o(out * outH * 4); for (int y = 0; y < outH; y++) for (int x = 0; x < out; x++) { F s[4] = {0, 0, 0, 0}; for (int j = 0; j < ss; j++) for (int i = 0; i < ss; i++) { F *q = im.at(x * ss + i, y * ss + j); for (int k = 0; k < 4; k++) s[k] += q[k]; } for (int k = 0; k < 4; k++) s[k] /= ss * ss; F a = mx(s[3], 1e-5f); for (int k = 0; k < 3; k++) o[(y * out + x) * 4 + k] = (unsigned char)(cl(s[k] / a) * 255 + .5f); o[(y * out + x) * 4 + 3] = (unsigned char)(cl(s[3]) * 255 + .5f); } fwrite(o.data(), 1, o.size(), f); fclose(f);
}
