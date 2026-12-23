// World X, the Venom Spires: THE COMB. Rebuilt in real space, 2026-12-23, from its description.
// Inside a working spire. Its round paper wall wraps us; the brood combs hang overhead in tiers, great discs of cells opening downward,
// each held to the one above by paper stalks and all of them to the iron rod the hive dragged up through its middle. A breach torn in the
// wall lets pale storm light fall aslant onto the trodden floor comb: everything else is warm paper dark, with nectar green in the open
// cells. In the wall, in cells as tall as doors, the travellers it feeds on hang head down under paper caps.
#include "hive_things.h"
enum { PAPER = 1, TIER, TIERTOP, FLOORC, WALLC, IRON, HOST, CHIT, NECT, STALK, WOODM, CLOTHM, LARVA, DARKH, SKY };
#define SKY_ID 15
#define NEARZ 2.6f
#define MIDRECT 380, 300, 1160, 430
#define FARZ 60.f
#define STEP .64f
#define SUN_DIR V(-.40f, .42f, 1)
#define SUN_TOP 6.5f
#define SUN_SOFT 14.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 6.5f
#define SHAFT_Z1 16.f
#define GBOX -11.4f, 11.4f, -.3f, 8.2f, 2.8f, 18.f
#define GCELL .075f
static const float CX0 = .4f, CZ0 = 7.2f, WR = 10.1f;                               // the spire's inside: middle and radius
static const float BA = -.235f, BY = 3.15f, BRX = 1.35f, BRY = 1.55f;                // the breach: angle round the wall, height, half sizes
static const float KX = 2.65f, KZ = 12.3f;                                           // the core rod
struct Ti { float x, z, y, r, th; }; static const Ti TI[] = {{3.9f, 10.6f, 4.05f, 4.1f, .42f}, {-1.2f, 9.2f, 5.35f, 3.9f, .40f}, {2.7f, 12.8f, 5.75f, 4.6f, .4f}};
static void setup() {}
static float breach(float an, float y) { float x = (an - BA) * WR / BRX, v = (y - BY) / BRY, a = atan2f(v, x); return (len2(x, v) - .92f - .20f * ns(V(cosf(a) * 2.4f, sinf(a) * 2.4f, 4)) - .14f * fabsf(ns(V(cosf(a) * 7.f, sinf(a) * 7.f, 5)))) * 1.2f; }
static bool sunhit(v3 p) { v3 L = V(-.40f, .42f, 1); float x = p.x - CX0, z = p.z - CZ0; float A = L.x * L.x + 1, B = x * L.x + z, C = x * x + z * z - WR * WR; if (C > 0) return true; float t = (-B + sqrtf(B * B - A * C)) / A; float hx = x + L.x * t, hz = z + t, y = p.y + L.y * t; return breach(atan2f(hx, hz), y) < .35f; }
static const float HA[] = {-.86f, -.62f, -.47f, .44f, .60f, .80f, 1.0f};              // where the hosts' cells are
static float tierD(v3 p, const Ti &t, int i, bool &un) { v3 q = p - V(t.x, t.y, t.z); float r = len2(q.x, q.z), a = atan2f(q.z, q.x), R = t.r * (1 + .05f * ns(V(cosf(a) * 2, sinf(a) * 2, i)) + .03f * ns(V(cosf(a) * 6, sinf(a) * 6, i))); un = false; float b = fmaxf(r - R, fabsf(q.y - .02f * r) - t.th * .5f); if (b > .4f) return b - .2f; float und = -(q.y) - t.th * .5f; if (und > -.14f && r < R - .05f) { un = true; Hx c = cells(q.x, q.z, .235f, i); float o = cellOut(c, .235f, .45f); b = fmaxf(r - R, fmaxf(und - o - .02f, q.y - t.th * .5f)); } else { b = fmaxf(r - R - paper(a * R, q.y, .10f, i).out, fabsf(q.y) - t.th * .5f - .03f * ns(V(q.x, i, q.z))); } if (i == 0) { float g = q.x * .55f - q.z * .84f - 3.3f - .3f * ns(V(q.x * 1.4f, 2, q.z * 1.4f)); b = fmaxf(b, g * .8f); } return b * .72f; }
// where the floor is trodden to a crust of wax and dirt: the middle, with cells left open toward the walls and in a few hollows
static float trod(v3 p) { return ss(-.10f, .22f, ns(V(p.x * .55f, 6, p.z * .55f)) + .55f - .9f * ss(4.2f, 7.f, fabsf(p.x - .3f))); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // left, a stalk as thick as a tree. Overhead, the broken edge of the nearest tier. Right, wall comb close up, some of it capped
    { float r = len2(p.x + 3.55f + .05f * sinf(p.y * 2), p.z - 3.7f), R = .42f + .22f * sq(sat(1 - p.y / 1.2f)) + .30f * sq(sat((p.y - 1.9f) / 1.4f)), a = atan2f(p.x + 3.55f, 3.7f - p.z); put(h, (r - R - paper(a * R, p.y, .13f, 3).out) * .75f, M + STALK); }
    { v3 q = p - V(.3f, 2.96f, 4.3f); float e = q.z * .9f + .55f + .22f * ns(V(p.x * 1.3f, 1, 2)) + .10f * ns(V(p.x * 4.1f, 1, 5)); float und = -q.y - .16f + .02f * q.x * q.x * .3f; Hx c = cells(p.x, p.z, .21f, 9); float o = cellOut(c, .21f, .5f); float d = fmaxf(fmaxf(und - o - .02f, -e), q.y - .3f); if (p.z < 5.2f) put(h, d * .7f, M + TIER); else put(h, 9.f, M + TIER); }
    { v3 q = p - V(3.75f, 0, 3.7f); q = rotY(q, .62f); float edge = q.x + .28f + .16f * ns(V(q.y * 1.7f, 2, 1)) + .08f * ns(V(q.y * 5, 2, 1)); if (len2(fmaxf(-edge, 0), fmaxf(fabsf(q.z) - .5f, 0)) > .4f) put(h, len2(fmaxf(-edge, 0), fmaxf(fabsf(q.z) - .5f, 0)) - .15f, M + WALLC); else { Hx c = cells(q.x, q.y, .24f, 6); float d = fmaxf(fmaxf(-edge, -q.z - .22f - cellOut(c, .24f, .75f)), q.z - .3f); put(h, d * .72f, M + WALLC); } }
    if (VIS == 4) return h; }
  if (VIS & 1) { float x = p.x - CX0, z = p.z - CZ0, r = len2(x, z), an = atan2f(x, z), a = WR - r; int i;
    // the wall: paper, with comb built over its lower part, the hosts' tall cells, the breach
    if (a > .9f) put(h, a - .6f, PAPER); else { float u = an * WR; float br = breach(an, p.y); float top = 2.55f + .5f * ns(V(u * .6f, 3, 1)) + .3f * ns(V(u * 2.1f, 3, 1)) - 9 * ss(.42f, .30f, fabsf(an - BA)) ; bool cb = p.y < top; float o; if (cb) { Hx c = cells(u, p.y, .30f, 5); o = .14f + cellOut(c, .30f, .70f); } else o = paper(u, p.y, .30f, 7).out * 1.3f + .07f * ns(V(u * .7f, p.y * .7f, 2)); float hs = 9; for (float k : HA) { float hx = (an - k) * WR, hy = p.y - 1.28f; float e = fmaxf(fabsf(hx), fabsf(hx) * .5f + fabsf(hy) * .52f) - .52f; hs = fminf(hs, e); } if (hs < .14f) o = hs < 0 ? -.50f : .24f; float d = a - o; if (p.y > 1) d = smax(d, -br, .04f); d = fmaxf(d, -a - .7f + 0 * br); put(h, d * .66f, hs < .02f && hs > -9 ? DARKH : cb ? WALLC : PAPER); if (br < .5f) { float fl = fmaxf(fabsf(a + .05f) - .012f, fmaxf(br - .02f, -br - .16f - .10f * ns(V(u * 5, p.y * 5, 3)))); put(h, fl * .6f, PAPER); }
      i = -1; for (int k = 0; k < 7; k++) if (fabsf(an - HA[k]) * WR < .7f) i = k; if (i >= 0 && p.y < 2.8f) { v3 q = V((an - HA[i]) * WR, p.y - 2.22f, a + .24f); put(h, cocoon(q, 1.85f, i * 3 + 1), HOST); } }
    // the tiers and their stalks
    if (p.y > 3.2f) { for (int k = 0; k < 3; k++) { bool un; float d = tierD(p, TI[k], k, un); put(h, d, un ? TIER : TIERTOP); } static const float S[][5] = {{5.6f, 11.8f, 4.2f, 8.f, .20f}, {2.2f, 9.6f, 4.2f, 8.f, .16f}, {-2.4f, 10.2f, 5.5f, 8.f, .18f}, {-.3f, 8.0f, 5.5f, 8.f, .15f}, {5.2f, 8.8f, 4.2f, 8.f, .15f}}; for (auto &s : S) { float rr = len2(p.x - s[0], p.z - s[1]); put(h, (rr - s[4] * (1 + 1.6f * sq(sat(1 - (p.y - s[2]) / .5f))) - .015f * sinf(p.y * 25)) * .8f + (p.y < s[2] - .1f ? .3f : 0), STALK); } } else put(h, 3.45f - p.y, TIER);
    // the core rod: axles, crosses, coulters, fused end to end
    { float rr = len2(p.x - KX - .05f * sinf(p.y * 2.3f), p.z - KZ); float d = rr - .055f - .035f * expf(-sq((fr(p.y / 1.15f) - .5f) / .09f)); d = fminf(d, cone(p, V(KX - .42f, 2.55f, KZ), V(KX + .42f, 2.62f, KZ), .045f, .045f)); d = fminf(d, cone(p, V(KX, 1.35f, KZ), V(KX + .5f, .95f, KZ - .2f), .05f, .03f)); put(h, d * .9f, IRON); }
    // floor comb, capped and trodden into ruts
    if (p.y > .9f) put(h, p.y - .6f, FLOORC); else { float w = ns(V(p.x * .6f, 1, p.z * .6f)); Hx c = cells(p.x + .10f * w, p.z, .27f, 8); float tr = trod(p); float o = mixf(cellOut(c, .27f, 1.35f) * .55f, .035f * ns(p * V(1.7f, 1, 2.6f)) + .012f * ns(p * 6.f) - .03f, tr) + .09f * w + .25f * ss(1.6f, .2f, a); put(h, (p.y - o + .02f) * .72f, FLOORC); } }
  if (VIS & 2) { const int M = 1000; int pt; (void)pt;
    // a piece of comb broken from the tier; dead drones; a nectar ball; the last host's pack, staff and hat
    { v3 q = p - V(-1.75f, .16f, 8.4f); float bd = len(q) - 1.1f; if (bd > .3f) put(h, bd, M + TIER); else { q = rotZ(rotX(rotY(q, .4f), -.42f), .16f); float e = len2(q.x / .85f, q.z / .6f) - 1 - .16f * ns(V(q.x * 3, 1, q.z * 3)); Hx c = cells(q.x, q.z, .20f, 4); float d = fmaxf(e * .5f, fmaxf(q.y - .12f - cellOut(c, .20f, .6f), -q.y - .10f)); put(h, d * .7f, M + TIER); } }
    put(h, drone(rotY(rotX(p - V(2.35f, .13f, 9.4f), 2.6f), .5f), .62f), M + CHIT); put(h, drone(rotY(rotX(p - V(-.1f, .12f, 7.6f), 3.0f), -1.0f), .50f), M + CHIT);
    { int np; float nd = nectarPot(p - V(1.35f, .02f, 8.2f), .19f, 1, np); put(h, nd, M + (np ? NECT : LARVA)); nd = nectarPot(rotZ(p - V(3.6f, .04f, 8.3f), .35f), .14f, 2, np); put(h, nd, M + (np ? NECT : LARVA)); }
    { v3 q = p - V(.55f, .16f, 9.6f); float d = (box(q, V(.24f, .17f, .13f), .08f) - .012f * ns(q * 9.f)) * .8f; put(h, d, M + CLOTHM); put(h, cone(p, V(.2f, .05f, 9.2f), V(1.75f, .07f, 10.0f), .018f, .016f), M + WOODM); }
    for (int i = 0; i < 6; i++) { v3 c = V(-2.4f + 5.4f * h1(i, 1), .06f, 7.4f + 2.4f * h1(i, 2)); v3 q = rotY(p - c, h1(i, 3) * 6.f); put(h, len(q) > .4f ? len(q) - .25f : (ell(q, V(.095f, .042f, .042f)) + .005f * sinf(q.x * 160)) * .8f, M + LARVA); }
  }
  return h; }
static float shaftat(v3 p) { float x = p.x + .40f * p.y / .42f, z = p.z - p.y / .42f; return .70f + .45f * ns(V(x * 1.6f, 1, (p.y - .42f * p.z) * 1.6f)) + 0 * z; }
static const Lamp LAMPS[] = {
  {{-1.55f, 3.0f, 15.6f}, {.88f, .86f, .98f}, 5.0f, 10, 1},                       // round the breach
  {{.9f, .7f, 9.2f}, {.90f, .84f, .86f}, 3.0f, 9, 1},                             // thrown up off the lit floor onto the tiers
  {{-.2f, 1.9f, 3.2f}, {.80f, .68f, .54f}, 1.0f, 13, 0}, {{6.6f, 1.6f, 9.4f}, {.60f, .66f, .40f}, 1.5f, 6, 0}, {{-6.4f, 1.6f, 9.6f}, {.60f, .66f, .40f}, 1.3f, 6, 0},
};
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float x = p.x - CX0, z = p.z - CZ0, an = atan2f(x, z), u = an * WR; const v3 WM = V(1.05f, .94f, .80f);
  switch (s.id) {
    case SKY_ID: { v3 d = -s.v; float el = d.y / len2(d.x, d.z), az = d.x / d.z; // the plain outside under the storm: a break of light low down, cloud rolling over it, other spires near and far with their iron
      float n = fbm(V(az * 6.f + 2 * el, el * 13.f, 2), 5), n2 = fbm(V(az * 6.f + 2 * el + .10f, el * 13.f + .22f, 2), 5), k = el + .05f * n; v3 c = mix3(hex(0xf4ecf0), hex(0x8a80a4), ss(.045f, .125f, k)); c = mix3(c, hex(0x3f3950), ss(.11f, .20f, k)); c = c * (1 + 1.1f * sat((n2 - n) * 2.4f + .1f) - .25f * ss(.10f, .2f, k));
      static const float S[][5] = {{-.163f, .092f, .0065f, 1, 0}, {-.112f, .105f, .0080f, 1, 1}, {-.060f, .098f, .0075f, 1, 2}, {-.143f, .172f, .0150f, 0, 3}, {-.080f, .142f, .0125f, 0, 4}}; s.ln = 0;
      for (auto &q : S) { float t = el / q[1], x = az - q[0] - .04f * (el), R = q[2] * (powf(sat(1.02f - t), .75f) + .42f * expf(-sq((t - .38f) / .11f)) + .24f * expf(-sq((t - .68f) / .07f)) + .05f * ns(V(el * 160, q[4], 1))); float ir = fminf(fabsf(x) - .0009f, fmaxf(fabsf(el - q[1] * 1.10f) - .0009f, fabsf(x) - .0050f)); bool iron = t > .97f && t < 1.17f && ir < 0; if (fabsf(x) < R || iron) { float sd = x / fmaxf(R, 1e-4f); v3 dk = q[3] > .5f ? hex(0x6c6484) : hex(0x2e2936), lt = q[3] > .5f ? hex(0x9c92ae) : hex(0x6e6272); c = mix3(dk, lt, ss(.1f, .95f, sd + .25f * ns(V(x * 300, el * 220, 3)))); float rw = fr(el * 95 + .5f * ns(V(az * 200, el * 40, q[4]))); if (q[3] < .5f) { c = c * (.86f + .2f * rw); s.ln = .5f * ss(.14f, .03f, rw); } if (h1((int)floorf(el * 60), (int)q[4], 2) > .72f && len2((sd - .3f) * .8f, fr(el * 60) - .5f) < .24f) c = hex(0x17131b); if (iron) c = hex(0x211d28); } }
      s.al = c * 1.12f; s.sky = 1; break; }
    case PAPER: paperSurf(s, paper(u, p.y, .30f, 7), u, p.y, .30f); s.al = s.al * WM; break;
    case STALK: { float a = id0 >= 2000 ? atan2f(p.x + 3.55f, 3.7f - p.z) * .42f : p.x * 2; paperSurf(s, paper(a, p.y, .13f, 3), a, p.y, .13f); s.al = s.al * WM; break; }
    case TIER: { if (id0 >= 2000) cellSurf(s, cells(p.x, p.z, .21f, 9), .21f, .5f); else if (id0 >= 1000) { v3 q = p - V(-1.75f, .16f, 8.4f); q = rotZ(rotX(rotY(q, .4f), -.42f), .16f); cellSurf(s, cells(q.x, q.z, .20f, 4), .20f, .6f); } else { int b = 0; float bd = 9; for (int k = 0; k < 3; k++) { bool un; float d = tierD(p, TI[k], k, un); if (fabsf(d) < bd) { bd = fabsf(d); b = k; } } cellSurf(s, cells(p.x - TI[b].x, p.z - TI[b].z, .235f, b), .235f, .45f); } s.al = s.al * WM; burned(s, strike(p.x - KX, p.z - KZ, 2.6f, 4) * (id0 < 1000)); break; }
    case TIERTOP: { float a = p.x * .7f + p.z * .7f; paperSurf(s, paper(a, p.y, .10f, 2), a, p.y, .10f); s.al = s.al * WM; break; }
    case WALLC: if (id0 >= 2000) { v3 q = rotY(p - V(3.75f, 0, 3.7f), .62f); cellSurf(s, cells(q.x, q.y, .24f, 6), .24f, .75f); } else cellSurf(s, cells(u, p.y, .30f, 5), .30f, .70f); s.al = s.al * WM; break;
    case DARKH: { paperSurf(s, paper(u, p.y, .16f, 9), u, p.y, .16f); s.al = s.al * .55f; break; }
    case FLOORC: { float w = ns(V(p.x * .6f, 1, p.z * .6f)); cellSurf(s, cells(p.x + .10f * w, p.z, .27f, 8), .27f, 1.35f); float tr = trod(p); s.ln *= 1 - tr; float m = fbm(V(p.x * 1.3f, 2, p.z * 2.2f), 4); s.al = mix3(s.al, mix3(hex(0x3a3024), hex(0x7c6a4c), .5f + .8f * m), tr) * WM; if (tr > .8f && ns(V(p.x * .9f, 11, p.z * 1.6f)) > .60f) { s.al = mix3(hex(0x2c3414), hex(0x4a5e22), .5f + .8f * m); s.wet = 1; s.gl = 60; } if (s.wet < .5f) s.wet = .3f; break; }
    case IRON: blackIron(s, .6f); burned(s, .5f * ss(.2f, .6f, ns(p * 3.f))); break;
    case HOST: { woundSurf(s, hex(0x7c7460), hex(0xb8ae92)); float g = ss(-.1f, .35f, ns(p * V(2.2f, 1.6f, 2.2f))); s.al = mix3(s.al, hex(0x86a844), .4f * g); s.gv = V(.045f, .10f, .01f) * g; break; }
    case CHIT: chitin(s); break;
    case NECT: s.al = mix3(hex(0x4c7c20), hex(0x9ed44c), .5f + .5f * ns(p * 6.f)); s.gv = V(.06f, .16f, .01f); s.wet = 1; s.gl = 70; break;
    case WOODM: woodSurf(s, p.x, p.y, hex(0x43362a), hex(0x71604c), 0); break;
    case CLOTHM: s.al = mix3(hex(0x5a4a36), hex(0x86725a), .5f + .6f * fbm(p * 6.f, 3)); { float k = fabsf(p.x - .55f); s.ln = .6f * ss(.012f, .004f, fabsf(k - .12f)); } break;
    case LARVA: s.al = mix3(hex(0xa8a07c), hex(0xd6ceaa), .5f + .5f * ns(p * 14.f)); s.wet = .7f; break;
  }
  s.id = id0; }
#include "main.h"
