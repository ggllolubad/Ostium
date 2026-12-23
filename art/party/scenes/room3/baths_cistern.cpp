// World III, the Boiling Baths: THE DRAINED CISTERN. Rebuilt in real space, 2026-12-23, from its description.
// The temple's great open reservoir, let down into the baths through its sluices and never filled again. The company stands on its bed of
// sludge under high buttressed walls, ringed with every level the hot water stood at: cooked red-brown at the old boiling line, crusted
// white with scale below. Across the top of the far wall the aqueduct marches against the steam-white sky, one span fallen into the basin;
// its outfall, dry now, has left a frozen cascade of scale down the wall. A stair comes down the left wall, half its steps gone.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, SLUDGE, AQUA, SCALE_, STONE, WOOD, IRON, SKYI, CLAY, HILL, HOLE, FALLW };
#define WATER_ID 2
#define NEARZ 2.6f
#define MIDRECT 430, 315, 1160, 420
#define FARZ 175.f
#define STEP .72f
#define SUN_DIR V(-.62f, .74f, .50f)      // over the far left corner: left and far wall stand in their own shade, the bed and the right wall take it
#define SUN_TOP 15.f
#define SUN_SOFT 26.f
#define GBOX -13.6f, 15.f, -.7f, 14.f, 2.8f, 29.5f
#define GCELL .10f
#define VOLUME 1
#define VOL_Z0 8.f
#define VOL_Z1 27.f
#define VOL_N 44
static const float XL = -11.6f, XR = 13.2f, ZF = 26.f, TOP = 7.0f, AQZ = 27.2f, SPAN = 3.7f, OX = 1.0f;     // the basin; the aqueduct's line and span; its outfall
static void setup() {}
struct WS { float a, u; int k; }; static WS wall(v3 p) { float L = (p.x - XL) - .06f * p.y, R = (XR - p.x) - .06f * p.y, E = (ZF - p.z) - .06f * p.y; if (E < L && E < R) return {E, p.x, 2}; return L < R ? WS{L, p.z, 0} : WS{R, p.z, 1}; }
static float butt(const WS &w) { float s = w.k == 2 ? 4.6f : 5.2f, c = fr(w.u / s + (w.k == 2 ? .28f : w.k ? .1f : .55f)) - .5f; return fabsf(c) * s; }
static float slud(v3 p) { float r1 = sinf(p.x * .55f + 1.6f * ns(V(p.x * .22f, 1, p.z * .22f)) + p.z * .35f), run = expf(-sq((p.x - OX - 1.3f * sinf(p.z * .28f) - .25f * (p.z - 18)) / .8f)); float edge = fminf(fminf(p.x - XL, XR - p.x), ZF - p.z); return .05f + .055f * ns(V(p.x * .5f, 2, p.z * .5f)) + .020f * r1 + .018f * ns(V(p.x * 2.4f, 4, p.z * 1.6f)) + .008f * ns(V(p.x * 7, 4, p.z * 5)) - .13f * run + .45f * ss(1.8f, .1f, edge) * (1 + .5f * ns(V(p.x * .9f, 7, p.z * .9f))) + .28f * expf(-sq((p.x + 2.4f) / 1.7f) - sq((p.z - 10.f) / 1.0f)); }
static float block(v3 p, v3 b, int seed) { return box(p, b, .05f) + .05f * fmaxf(0, ns(p * 2.2f + V(seed, 0, 0))) + .012f * ns(p * 8.f); }
static float spanF(v3 p, int &i) { float c = (p.x - OX) / SPAN + .5f; i = (int)floorf(c); float x = (c - i - .5f) * SPAN; return archRound(x, p.y - TOP, SPAN * .5f - .42f, 2.9f); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al;   // left: the broken lip we came in by, blocks and the sluice's screw post. Right: a jar's neck in the mud
    { static const float B[][7] = {{-3.55f, .22f, 3.6f, .62f, .34f, .5f, .3f}, {-3.0f, .10f, 3.4f, .34f, .22f, .34f, -.5f}, {-3.4f, .74f, 3.8f, .44f, .24f, .4f, .7f}, {3.6f, .12f, 3.5f, .55f, .26f, .4f, -.3f}}; int i = 0; for (auto &b : B) { v3 q = p - V(b[0], b[1], b[2]); float bd = len(q) - 1.f; put(h, bd > .3f ? bd : block(rotZ(rotY(q, b[6]), .10f * b[6]), V(b[3], b[4], b[5]), i) * .85f, M + STONE); i++; } }
    { put(h, timber(p, V(-3.4f, -.1f, 4.1f), V(-3.34f, 2.65f, 4.1f), .20f, .20f, 0, 1.2f, 3, al) * .9f, M + WOOD); put(h, timber(p, V(-4.6f, 2.10f, 4.1f), V(-2.80f, 2.16f, 4.05f), .18f, .20f, 0, .8f, 4, al) * .9f, M + WOOD); v3 q = p - V(-3.02f, 0, 4.02f); float a = atan2f(q.z, q.x); put(h, (len2(q.x, q.z) - .045f - .012f * sinf(a + p.y * 60)) * .7f + (p.y > 2.62f || p.y < .1f ? .3f : 0), M + IRON); put(h, cone(p, V(-3.42f, 2.52f, 3.85f), V(-2.62f, 2.50f, 4.20f), .028f, .028f), M + IRON); put(h, box(p - V(-3.02f, 2.50f, 4.02f), V(.075f, .07f, .075f), .01f), M + IRON); }   // sluice screw with its bar
    if (VIS == 4) return h; }
  if (VIS & 1) { put(h, 100 - p.z, SKYI);
    { float z = p.z - 62, y = p.y; float hl = (y - 9.5f - 3.2f * ns(V(p.x * .05f, 1, 3)) - 1.2f * ns(V(p.x * .16f, 1, 5))); put(h, fmaxf(hl * .7f, fabsf(z) - 4), HILL); }
    WS w = wall(p); if (p.y > TOP + 7.5f) { put(h, p.y - TOP - 6.5f, AQUA); return h; } if (p.z > AQZ + 2.4f) { put(h, p.z - AQZ - 1.6f, AQUA); return h; }
    // walls, their buttresses, the coping
    { float bt = butt(w); if (w.a > 1.4f) put(h, w.a - 1.f, WALL); else { Block b = ashlar(w.u, p.y, .52f, 1.05f, .95f, 5 + w.k); float o = b.out * 1.3f; o += .05f * ss(2.4f, 2.0f, p.y + .3f * ns(p * .8f)) * (1 + ns(p * 2.3f)); float d = w.a - o; { float top = p.y - TOP + .62f + (w.a) * 1.3f; if (bt < 1.6f && w.a < 1.3f) { Block e = ashlar(w.a + (w.k + 1) * 3.f, p.y, .52f, 1.05f, .95f, 5 + w.k); float bu = corner(w.a - .55f, o, bt - .59f, e.out, .09f); d = fminf(d, smax(bu, top * .6f, .05f)); } else d = fminf(d, bt < 1.6f ? .6f : 1.f); } d = smax(d, p.y - TOP - .02f, .05f); if (w.k == 2) { float ar = archRound(p.x - OX, p.y - 4.2f, .95f, .75f); ar = fmaxf(ar, 4.2f - p.y); d = smax(d, -fmaxf(ar, -w.a - 2.2f), .05f); float rg = fmaxf(fmaxf(-ar, ar - .34f), fabsf(w.a - .02f) - .12f); if (rg < .4f && p.y > 4.25f) { Block v = voussoir(p.y < 4.95f ? p.y + 5 * (p.x > OX) : 12 + atan2f(p.x - OX, p.y - 4.95f) * .95f, ar + .001f, .34f, 2.7f, .8f, 5); put(h, (rg - v.out) * .85f, STONE); } } put(h, d * .82f, WALL); float cp = box(V(w.a + .02f, p.y - TOP - .10f, 0), V(.42f, .14f, 9), .03f) + .02f * ns(V(w.u, 1, 1)); float cj = fr(w.u / 1.4f); put(h, cp + .02f * ss(.02f, .005f, fminf(cj, 1 - cj)), STONE); } }
    // the aqueduct on top of the far wall: piers and arches, a channel over them; the third span to the right is down
    if (p.y > TOP - .6f) { int i; float sp = spanF(p, i), dz = fabsf(p.z - AQZ) - .62f; float topY = TOP + 5.3f; float body = fmaxf(fmaxf(dz, p.y - topY), -sp); float gone = fmaxf(fabsf(p.x - OX - SPAN * 2.f) - 1.55f - .5f * ns(V(p.y * .9f, 3, p.x > OX + SPAN * 2)), TOP + 1.7f + .8f * ns(V(p.x * 1.5f, 1, 1)) - p.y); if (gone < .6f) body = smax(body, -gone, .08f); if (body < .4f) { float ar = sp; Block b = ar < .36f && p.y > TOP + 2.9f ? voussoir(atan2f(p.x - OX - i * SPAN, p.y - TOP - 2.9f) * 1.5f, fmaxf(ar, .001f), .36f, 2.f, .8f, i) : ashlar(p.x, p.y, .42f, .8f, .9f, 9); body -= b.out; } put(h, body * .85f, AQUA); float co = box(V(0, p.y - topY + .55f, p.z - AQZ), V(99, .09f, .74f), .02f); put(h, smax(co, -gone, .05f), AQUA); } else put(h, TOP - p.y, AQUA);
    // the outfall: a thread of water still comes down it in thin sheets, breaking on three lips of scale it has laid on the wall
    { v3 q = p - V(OX, 0, ZF); float bd = fmaxf(fmaxf(fabsf(q.x) - 2.6f, -q.z - 2.4f), p.y - 4.5f); if (bd > .35f) put(h, bd - .05f, SCALE_); else { float w = -q.z - .06f * p.y - .56f; static const float L[][5] = {{-.22f, 3.05f, .62f, .55f, 1}, {.42f, 1.95f, .95f, .85f, 2}, {-.10f, .80f, 1.75f, .85f, 3}}; float d = 9;   // scale laid down by a century of hot water: three fluted basins, one under another, on a swollen apron that runs down the wall
        { float t = sat((4.3f - p.y) / 4.3f), hw = .55f + 1.15f * powf(t, 1.3f) + .12f * sinf(p.y * 5.f), x = q.x - .06f * sinf(p.y * 2.f); d = fmaxf(len2(x / hw, (w + .10f) / (.16f + .30f * t)) - 1, p.y - 4.2f) * .14f; d += .02f * fabsf(sinf(x * 11 + .5f * sinf(p.y * 3))); }
        for (auto &l : L) { float x = q.x - l[0], a = atan2f(x, w + .15f), R = l[2] * (1 + .07f * fabsf(sinf(a * 6 + l[4])) + .06f * ns(V(a * 2, l[4], 1))), r = len2(x, w * 1.45f), dn = l[1] - p.y; float bowl = fmaxf(r - R * (1 - .55f * sq(sat(dn / (l[3] * .62f)))), fmaxf(p.y - l[1] - .035f * ss(R - .14f, R - .03f, r), dn - l[3] * .62f)); d = smin(d, bowl - .015f * fabsf(sinf(a * 17 + dn * 6)), .06f); for (int i = 0; i < 6; i++) { float g = -1.3f + .5f * i + .2f * h1(i, (int)l[4]), hl = .16f + .30f * h1(i, (int)l[4], 2); v3 c = V(l[0] + sinf(g) * R * .92f, l[1] - .10f, cosf(g) * R * .92f / 1.45f); d = smin(d, cone(V(q.x, p.y, w), c, c - V(0, hl, .02f), .055f, .012f), .05f); } } put(h, d * .6f, SCALE_);
        static const float S[][6] = {{-.35f, 4.22f, 3.05f, .34f, .16f, 1}, {.25f, 4.22f, 1.95f, .20f, .20f, 2}, {.62f, 4.22f, 1.95f, .06f, .22f, 3}, {-.55f, 3.05f, .80f, .22f, .42f, 4}, {.05f, 3.05f, 1.95f, .10f, .46f, 5}, {.85f, 1.95f, .80f, .30f, .62f, 6}, {.20f, 1.95f, .80f, .07f, .68f, 7}, {-.95f, .80f, .05f, .26f, 1.05f, 8}, {.35f, .80f, .05f, .42f, 1.18f, 9}, {1.15f, .80f, .05f, .10f, .95f, 10}};
        for (auto &t : S) { float u = (t[1] - p.y) / (t[1] - t[2]); if (u < -.1f || u > 1.1f) continue; float x = q.x - t[0] - .05f * sinf(u * 5 + t[5]), wd = t[3] * 1.3f * (.75f + .35f * ns(V(u * 3, t[5], 1)) - .25f * u), fold = .018f * sinf(x * 31 + 3 * sinf(u * 4 + t[5])) + .030f * ns(V(x * 7, u * 2.5f, t[5])); float zz = w - t[4] - .16f * sqrtf(sat(u)) - fold; float hole = .13f * ss(.35f, 1.f, u) - .15f - .20f * ns(V(x * 9, p.y * 1.6f, t[5])); if (u > .8f) put(h, (ell(p - V(OX + t[0], t[2] + .02f, p.z + zz + .10f), V(wd * .9f + .07f, .10f, .14f)) + .05f * ns(p * 8.f)) * .6f, FALLW); put(h, fmaxf(fmaxf(fmaxf(fabsf(x) - wd, fabsf(zz) - .014f), fabsf(p.y - (t[1] + t[2]) * .5f) - (t[1] - t[2]) * .5f), hole * .4f) * .6f, FALLW); } } }
    // the stair on the left wall
    if (p.x < XL + 2.6f && p.y < TOP + .3f) { float s = (p.z - 8.5f) / .42f; float d = 9; for (int o = -1; o < 2; o++) { int i = (int)floorf(s) + o; if (i < 0 || i > 23 || i == 9 || i == 10 || i == 15) continue; float y = TOP - .1f - i * .285f; if (y < 0) continue; d = fminf(d, box(p - V(XL + .06f * y + .55f, y - .10f, 8.5f + (i + .5f) * .42f), V(.72f, .13f, .23f), .02f)); } put(h, d * .9f, STONE); } else put(h, fmaxf(p.x - XL - 2.3f, .3f), STONE);
    // the bed: sludge, and what still stands in it
    if (p.y > 1.4f) put(h, p.y - .9f, SLUDGE); else { put(h, (p.y - slud(p)) * .8f, SLUDGE); put(h, p.y + .012f - (PX < .06f ? .0010f * ns(V(p.x * 2, 0, p.z * 4)) : 0), WATER); }
    // the fallen span, lying where it fell
    { static const float B[][7] = {{8.3f, .55f, 20.5f, 1.1f, .60f, .7f, .4f}, {6.4f, .35f, 21.6f, .8f, .5f, .6f, -.6f}, {9.9f, .4f, 18.9f, .8f, .5f, .7f, 1.1f}, {7.4f, .25f, 18.4f, .6f, .35f, .5f, .2f}, {8.0f, 1.35f, 21.3f, .8f, .42f, .6f, -.3f}, {5.2f, .15f, 19.8f, .5f, .3f, .4f, .9f}}; int i = 0; for (auto &b : B) { v3 q = p - V(b[0], b[1], b[2]); float bd = len(q) - 1.5f; put(h, bd > .4f ? bd : block(rotZ(rotY(q, b[6]), .16f * b[6]), V(b[3], b[4], b[5]), i + 4) * .85f, STONE); i++; } }
  }
  if (VIS & 2) { const int M = 1000; int pt; float al;
    { v3 q = p - V(-3.1f, .30f, 9.6f); float bd = len(q) - 1.3f; put(h, bd > .4f ? bd : block(rotZ(rotY(q, .28f), .07f), V(1.0f, .32f, .45f), 3) * .85f, M + STONE); }
    { v3 q = p - V(.85f, .30f, 9.2f); float bd = len(q) - .7f; if (bd > .2f) put(h, bd, M + WOOD); else put(h, cask(rotZ(rotY(q, .5f), .08f), .30f, .36f, .44f, pt) * .9f, M + (pt == 1 ? IRON : WOOD)); }
    { for (int i = 0; i < 4; i++) { float y = .16f + .19f * (i / 3), o = i % 3; v3 a = V(3.4f + .1f * i, y, 9.3f + .26f * o + .1f * (i == 3)), b = V(5.6f - .2f * i, y + .04f, 9.7f + .27f * o); float bd = cone(p, a, b, .3f, .3f); put(h, bd > .3f ? bd - .05f : timber(p, a, b, .21f, .19f, .5f * (i & 1), .9f, i, al) * .9f, M + WOOD); } }   // stop logs from the sluice
    { v3 q = p - V(-1.0f, .10f, 7.5f); if (len(q) > .6f) put(h, len(q) - .4f, M + CLAY); else { q = rotZ(rotY(q, .7f), 1.3f); float r = len2(q.x, q.z), d = fmaxf(fabsf(r - .11f + .05f * ss(.0f, .2f, q.y) - .05f * ss(-.05f, -.25f, q.y)) - .012f, fabsf(q.y) - .22f); d = fminf(d, len2(r - .075f, q.y - .22f) - .020f); put(h, d * .8f, M + CLAY); } }
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .22f, p.y * .35f - .4f, p.z * .22f), 4); k = .028f * ss(8.f, .2f, p.y + 4 * n) * (1 + .8f * n) + .012f; return V(.80f, .82f, .79f); }
static const Lamp LAMPS[] = { {{1.f, 9.f, 4.f}, {.86f, .90f, .88f}, 1.0f, 40, 0}, {{1.f, 7.f, 20.f}, {.90f, .92f, .88f}, 1.2f, 26, 0} };
#define NLAMP 2
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 c0 = hex(0x54534c), c1 = hex(0x82807a), cw = hex(0x806c56);
  switch (s.id) {
    case WALL: { WS w = wall(p); bool side = butt(w) > .575f && butt(w) < .75f && w.a > .07f; stoneSurf(s, ashlar(side ? w.a + (w.k + 1) * 3.f : w.u, p.y, .52f, 1.05f, .95f, 5 + w.k), p, c0, c1, cw, .4f, 0, -9); if (w.a < -.4f && w.k == 2) { s.al = hex(0x24261f); s.ln = 0; break; } float stn = w.k == 2 ? ss(2.0f, 1.0f, fabsf(p.x - OX - .1f) - .22f * ns(V(p.x * 2, p.y * .8f, 4)) - .10f * (4.3f - p.y)) * ss(4.7f, 4.2f, p.y) : 0; float y = p.y + .16f * ns(p * .9f) + .05f * ns(p * 4.f);
      float sc = ss(2.55f, 2.35f, y) * ss(-.5f, .15f, ns(V(p.x * .8f, p.y * 1.6f, p.z * .8f)) + .3f * ss(1.f, 2.2f, y)); s.al = mix3(s.al, mix3(hex(0xa8a696), hex(0xdedccc), .5f + .5f * ns(p * 3.f)), .8f * sc); s.ln *= 1 - .7f * sc;
      float rd = ss(.42f, .08f, fabsf(y - 3.05f)); s.al = mix3(s.al, hex(0x8a4a32), .75f * rd * ss(-.6f, .1f, ns(p * 1.3f))); for (float l : {3.9f, 4.6f, 5.2f}) s.al = mix3(s.al, l > 4.5f ? hex(0xc8c6b6) : hex(0x5a5646), .5f * ss(.09f, .02f, fabsf(y - l)) * ss(-.3f, .2f, ns(p * 1.7f + V(l, 0, 0))));
      s.al = mix3(s.al, hex(0x4a5238), .5f * ss(.9f, .3f, y)); s.wet = .3f; s.al = mix3(s.al, hex(0x1c211a), .82f * stn); s.wet += .5f * stn; break; }
    case AQUA: { int i; float sp = spanF(p, i); Block b = sp < .36f && p.y > TOP + 2.9f ? voussoir(atan2f(p.x - OX - i * SPAN, p.y - TOP - 2.9f) * 1.5f, fmaxf(sp, .001f), .36f, 2.f, .8f, i) : ashlar(p.x, p.y, .42f, .8f, .9f, 9); stoneSurf(s, b, p, hex(0x7a786e), hex(0xa8a698), hex(0xa08c70), -9, 0, -9); float dr = ss(.1f, .6f, ns(V(p.x * 1.6f, p.y * .2f, 1))) * ss(TOP + 1.f, TOP + 5.f, p.y); s.al = mix3(s.al, hex(0xd8d6c8), .5f * dr); s.wet = .1f; break; }
    case SCALE_: s.al = mix3(hex(0x857a62), hex(0xb8ab8c), .5f + .5f * ns(p * 3.f)); s.al = mix3(s.al, hex(0x7a4e34), .7f * ss(-.1f, .6f, ns(V(p.x * 2.4f, p.y * .5f, p.z * 2.4f)))); s.wet = .7f; s.gl = 26; { float a = fr(atan2f(p.x - OX, ZF - p.z) * 5 + .3f * ns(p * 2.f)); s.ln = .3f * ss(.07f, .02f, fminf(a, 1 - a)); } break;
    case SLUDGE: { float n = fbm(p * 1.6f, 4); s.al = mix3(hex(0x35352c), hex(0x5c574b), .5f + .7f * n); s.al = mix3(s.al, hex(0x776b58), .5f * ss(.10f, .5f, ns(V(p.x * .5f, 3, p.z * .5f)))); Vo v = voro(V(p.x * 1.5f + .2f * n, 0, p.z * 1.5f)); float dry = ss(.0f, .3f, ns(V(p.x * .4f, 3, p.z * .4f)) + .3f * (slud(p) - .05f) * 6); s.ln = .65f * dry * ss(.05f, .015f, v.b - v.a); s.wet = 1 - .8f * dry; s.gl = 30; break; }
    case FALLW: { float f = fr(p.x * 13 + .6f * ns(V(p.x * 4, p.y * .7f, 1))); float t = ns(V(p.x * 15, p.y * .8f, 3)) + .5f * ns(V(p.x * 34, p.y * 1.3f, 5)), fo = 0; for (float l : {3.05f, 1.95f, .80f, .05f}) fo = fmaxf(fo, ss(.34f, .02f, fabsf(p.y - l) + .12f * ns(p * 9.f))); s.sky = .7f; s.al = mix3(hex(0x4c5852), hex(0x9fada6), ss(-.45f, .55f, t)); s.al = mix3(s.al, hex(0xeaf0ea), .85f * fo); s.ln = .15f * ss(.14f, .04f, fminf(f, 1 - f)) * (s.px < .05f); /* thin water: the wet wall shows through, and it goes white only where it breaks */ s.wet = 1; s.gl = 40; break; }
    case WATER: s.al = hex(0x3c463a); s.wet = 1; s.gl = 100; break;
    case STONE: stoneSurf(s, Block{0, 9, h1((int)floorf(p.x), 3), .4f, 0, 0}, p, c0, c1, cw, .3f, 0, -9); s.al = mix3(s.al, hex(0xd0cebe), .4f * ss(.1f, .6f, ns(p * 1.9f))); break;
    case WOOD: woodSurf(s, p.x + p.y, p.y * .4f + p.z, hex(0x4a4030), hex(0x78674c), 0); s.al = mix3(s.al, hex(0x5a6044), .45f * ss(.0f, .5f, ns(p * 2.f))); s.wet = .7f; break;
    case IRON: blackIron(s, .9f); break;
    case CLAY: s.al = hex(0xa06a48) * (1 + .15f * ns(p * 9.f)); break;
    case HILL: s.al = mix3(hex(0xa4aaa2), hex(0xb8bdb4), .5f + .5f * ns(p * .2f)); s.em = V(.01f, .01f, .01f); s.sky = 1; break;
    case SKYI: { float n = fbm(V(p.x * .03f + 2, p.y * .07f, 1), 5); s.al = mix3(hex(0xb4bcb8), hex(0xf0f1e8), sat(.55f + .7f * n + .02f * (20 - p.y))); s.em = V(.02f, .02f, .02f); s.sky = 1; break; }
  }
  s.id = id0; }
#include "main.h"
