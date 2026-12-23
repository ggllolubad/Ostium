// what stands, hangs and lies in the Brine Grotto (included by brine_grotto.cpp)
#include "things.h"
#define NB(c, r) (len(p - (c)) - (r))
static float ledgeTop(v3 p) { return 2.12f + .05f * ns(p * 1.3f); }
// ---- far: on the wall and the ledge
static const v3 LA = {-4.75f, 3.7f, 8.1f}, LB = {-.72f, 3.80f, 11.9f};          // the swaddling line: an iron peg in the wall, a turn round the pillar
static const struct { float u, w, l; int k; float s; } WASH[] = {{.13f, .17f, .62f, 0, 1}, {.27f, .34f, .86f, 1, 2}, {.42f, .13f, 1.02f, 3, 3}, {.55f, .36f, .58f, 2, 4}, {.71f, .30f, .8f, 1, 6}, {.85f, .14f, .8f, 3, 7}};
static const struct { v3 a; float l, w, s; } WEEDS[] = {{{-4.55f, 1.95f, 8.f}, .7f, .05f, 1}, {{-4.4f, 1.95f, 8.9f}, .45f, .06f, 2}, {{-4.1f, 1.95f, 9.9f}, .8f, .05f, 3}, {{3.1f, 5.6f, 11.4f}, 1.5f, .07f, 4}, {{3.45f, 5.7f, 11.3f}, 1.0f, .06f, 5}, {{6.1f, 5.4f, 11.2f}, 1.7f, .07f, 6}, {{5.8f, 5.5f, 11.3f}, .9f, .06f, 7}, {{2.5f, 5.3f, 10.8f}, .8f, .06f, 8}};
static void farThings(H &h, v3 p) {
  { v3 ab = LB - LA; float L2 = dot(ab, ab), u = dot(p - LA, ab) / L2; if (u > -.1f && u < 1.1f && p.y > 1.8f) { v3 c = LA + ab * sat(u); c.y -= .42f * 4 * sat(u) * (1 - sat(u)); float dxz = len2(p.x - c.x, p.z - c.z); if (dxz > .6f || p.y > c.y + .5f) put(h, fmaxf(dxz - .15f, .35f), ROPE); else {
      put(h, len(p - c) - .011f, ROPE); v3 nn = nrm(V(-ab.z, 0, ab.x)); float n = dot(p - c, nn), L = sqrtf(L2); for (auto &w : WASH) { float f, s = (u - w.u) * L; if (fabsf(s) > w.w * 1.3f + .15f) { put(h, fabsf(s) - w.w * 1.2f, LINEN); continue; } v3 cc = LA + ab * w.u; float yy = cc.y - .42f * 4 * w.u * (1 - w.u); (void)yy; put(h, cloth(s, p.y - c.y - .012f, n, w.w, w.l, w.k, w.s, f) * .62f, LINEN + 100 * (int)w.s); } } } }
  if (p.y > 1.7f && p.y < 3.3f && p.x < -2.2f && p.z < 11.8f) { int k; float y = p.y - 2.13f;
    v3 q = rotY(p - V(-4.75f, 2.13f, 8.6f), .15f); float b = len(q - V(0, .3f, 0)) - .62f; if (b > .15f) put(h, b, WOOD); else { float d = cradle(q, k); put(h, d * .8f, k ? LINEN + 900 : WOOD); }
    q = rotY(p - V(-4.45f, 2.13f, 9.75f), .3f); b = len(q - V(0, .3f, 0)) - .62f; if (b > .15f) put(h, b, WICKER); else { float d = basket(q, k); put(h, d * .75f, k ? LINEN + 800 : WICKER); }
    if (len2(p.x + 3.5f, p.z - 10.4f) < 1.4f && y < .4f) for (int i = 0; i < 7; i++) { v3 c = V(-3.75f + .16f * (i / 2) + .1f * (i & 1), 0, 10.1f + .12f * (i / 2) + .05f * (i & 1)); v3 r = rotY(V(p.x - c.x, y, p.z - c.z), .3f + .5f * h1(i, 9)); put(h, shoe(r * .82f) * 1.1f, SHOE + 100 * (i / 2)); } else put(h, .5f, SHOE); }
  if (len(p - V(-3.98f, 2.25f, 8.80f)) > .6f) put(h, fmaxf(len(p - V(-3.98f, 2.25f, 8.80f)) - .45f, .1f), WAX); else for (int i = 0; i < 3; i++) { static const float C[3][3] = {{-4.02f, 8.86f, .17f}, {-3.90f, 8.78f, .10f}, {-4.10f, 8.72f, .06f}}; int k; v3 q = p - V(C[i][0], ledgeTop(p) - .01f, C[i][1]); float d = candle(q, C[i][2], .034f, i + 2, k); put(h, d * .8f, k ? FLAME : WAX); }
  // nets drying between two poles, and the hide boat stood on edge behind them
  { v3 a = V(-4.05f, 1.72f, 9.0f), b = V(-2.55f, 1.62f, 10.0f); float d = fminf(cone(p, V(-4.05f, -.1f, 9.0f), V(-4.1f, 1.95f, 9.02f), .036f, .026f), cone(p, V(-2.55f, -.1f, 10.0f), V(-2.5f, 1.9f, 10.f), .034f, .026f)); put(h, d, WOOD2); if (NB(V(-3.3f, 1.2f, 9.5f), 1.4f) < 0) put(h, net(p, a, b, 1.05f, .22f, .1f), ROPE); }
  { v3 q = p - V(-1.9f, .98f, 11.15f); if (len(q) > 1.1f) put(h, len(q) - .95f, HIDE); else { int k; q = rotX(rotY(q, -.42f), .24f); float d = coracle(q, k); put(h, d * .75f, k == 0 ? HIDE : k == 1 ? WICKER : WOOD2); } }
  if (p.y > .9f) for (auto &w : WEEDS) { float b = len2(p.x - w.a.x, p.z - w.a.z) - .25f; if (b > .1f) put(h, b, KELP); else put(h, weed(p, w.a, w.l, w.w, w.s), KELP); } }
// ---- mid: what the last tide left on the shelf, between the company and the pool
static void midThings(H &h, v3 p) { int k; const int M = 1000;
  { v3 q = p - V(-2.55f, .36f, 8.15f); if (len(q) > .9f) put(h, len(q) - .75f, M + WOOD2); else { q = rotY(q, .5f); float a = .35f; q = rotX(q, a); float d = cask(q, .285f, .345f, .46f, k); put(h, d * .8f, M + (k == 1 ? HOOP : WOOD2)); } }
  { v3 q = p - V(.0f, .0f, 8.3f); if (len(q - V(0, .4f, 0)) > .75f) put(h, len(q - V(0, .4f, 0)) - .6f, M + WOOD); else { q = rotY(q, -.7f); put(h, birthStool(q, k) * .85f, M + WOOD);
      // her birth coins, a string of them hung over the stool's back
      for (int i = 0; i < 9; i++) { float u = i / 8.f - .5f, a = u * 1.5f; v3 c = V(sinf(a) * .268f, .80f - .15f * (1 - 4 * u * u) + .0f, cosf(a) * .268f); v3 r = rotY(q - c, a); put(h, cylZ(r, .021f, .004f, .002f), M + GOLD); }
      float f; put(h, cloth(q.x + .02f, q.y - .432f + .1f * 0, len2(q.x, q.z) - .285f, .10f, .3f, 0, 5, f) * .5f, q.z < 0 || q.x < 0 ? M + LINEN : M + LINEN); } }
  { v3 q = p - V(-.62f, .06f, 7.75f); if (len(q) > .5f) put(h, len(q) - .35f, M + HOOP); else { float r = len2(q.x, q.z), b = fabsf(ell(q - V(0, .09f, 0), V(.22f, .13f, .22f))) - .007f; put(h, fmaxf(b, q.y - .06f), M + HOOP); put(h, len2(r - .215f, q.y - .058f) - .011f, M + HOOP); } } }
// ---- fore: the lip of the cave we look through
static float lipEdge(v3 p) { float sx = p.x / p.z * 652 + 740, sy = 300 - (p.y - 1.2f) / p.z * 652, X = fabsf(sx - 752) / 575, Y = sy < 395 ? (395 - sy) / 384 : 0; float e = powf(powf(X, 2.7f) + powf(Y, 2.7f), 1 / 2.7f); return (1 - e) * 330 * 3.4f / 652; }
static void foreThings(H &h, v3 p) { const int M = 2000; float a = fmaxf(lipEdge(p) * .8f, fabsf(p.z - 3.6f) - .4f); if (a > .8f) { put(h, a - .6f, M + FORE_ROCK); } else { v3 q = onto(lipEdge, p, lipEdge(p)); Bed b = seaBeds(q * 1.6f, BEDS, .45f + .4f * worn(p.y)); float o = b.out * .42f + .13f * ns(q * 1.1f) + .014f * ns(q * 5) + .005f * ns(q * 14); float sh; if (p.y < 1.5f) o += crust(q, shells(q), sh); put(h, a - o + .05f, M + FORE_ROCK); }
  static const struct { float x, y, l, r; } T[] = {{430, 80, .34f, .05f}, {452, 72, .2f, .035f}, {596, 56, .26f, .04f}, {690, 50, .16f, .035f}, {890, 46, .2f, .04f}, {1010, 60, .3f, .05f}, {1034, 66, .18f, .035f}, {1120, 90, .22f, .04f}};
  if (p.y > 1.6f) for (auto &t : T) { v3 c = V((t.x - 740) * 3.6f / 652, 1.2f + (300 - t.y) * 3.6f / 652 + .15f, 3.6f); float d = cone(p, c, c - V(0, t.l + .15f, 0), t.r * 1.25f, .005f) + t.r * (.16f * ns(V(p.x * 22, p.y * 5, p.z * 22)) + .07f * sinf(p.y * 60 + 3 * ns(p * 9.f))); put(h, d * .8f, M + DRIP); }
  static const struct { float x, y, l; } K[] = {{330, 120, .5f}, {352, 108, .75f}, {505, 62, .35f}, {742, 48, .42f}, {760, 48, .28f}, {1172, 105, .6f}, {1190, 118, .4f}};
  if (p.y > .9f) for (int i = 0; i < 7; i++) { v3 c = V((K[i].x - 740) * 3.45f / 652, 1.2f + (300 - K[i].y) * 3.45f / 652 + .1f, 3.45f); put(h, weed(p, c, K[i].l + .1f, .024f, i + 3), M + KELP); } }
// ---- what they are made of
static void thingSurf(Sf &s) { v3 p = s.p; int id = s.id % 100, sub = s.id / 100; float n = fbm(p * 9, 3);
  if (id == WOOD || id == WOOD2) { float g = ns(V(p.x * 14, p.y * 14, p.z * 14)); s.al = (id == WOOD ? mix3(hex(0x6b523a), hex(0x7d6448), .5f + .5f * n) : mix3(hex(0x5a4c3a), hex(0x6a5d48), .5f + .5f * n)) * (1 + .12f * g); s.wet = .4f; s.gl = 20; float y = fr(p.y * 26 + 1.2f * ns(p * 6)); s.ln = .3f * ss(.12f, .04f, fminf(y, 1 - y)) * ss(-.1f, .4f, ns(p * 7)); s.al = mix3(s.al, hex(0x39463c), .5f * ss(.35f, .05f, p.y) * (.5f + .5f * n)); }
  else if (id == WICKER) { s.al = mix3(hex(0x7a6442), hex(0x8f7a52), .5f + .5f * n); s.wet = .2f; float a = fr(p.y * 34 + .8f * sinf((p.x + p.z) * 60)); s.ln = .55f * ss(.2f, .08f, fminf(a, 1 - a)); }
  else if (id == HOOP) { s.al = mix3(hex(0x3f4546), hex(0x5e4a3a), ss(-.1f, .4f, n)); s.wet = .9f; s.gl = 30; }
  else if (id == LINEN) { v3 c = sub == 9 || sub == 8 ? hex(0x9a978a) : sub & 1 ? hex(0xa9a796) : hex(0x9aa09a); s.al = mix3(c, hex(0x6f6a56), .55f * ss(.0f, .5f, ns(p * 2.6f + V(sub, 0, 0)))) * (1 + .08f * n); s.wet = .1f; s.em = V(0, 0, 0); }
  else if (id == HIDE) { s.al = mix3(hex(0x3c3a34), hex(0x57503f), .5f + .5f * ns(p * 3)) * (1 + .15f * n); s.wet = .5f; s.gl = 14; }
  else if (id == GOLD) { s.al = mix3(hex(0xb08a3a), hex(0xd2ae58), .5f + .5f * n); s.wet = 1; s.gl = 20; }
  else if (id == SHOE) { s.al = (sub == 0 ? hex(0x6a4a34) : sub == 1 ? hex(0x4d4a48) : sub == 2 ? hex(0x7a5c3c) : hex(0x5c3f34)) * (1 + .2f * n); s.wet = .3f; }
  else if (id == ROPE) { s.al = hex(0x857a60) * (1 + .15f * n); float a = fr((p.x + p.y + p.z) * 22); s.ln = .35f * ss(.2f, .1f, fminf(a, 1 - a)) * (s.px < .012f); }
  else if (id == WAX) waxSurf(s); else if (id == FLAME) flameSurf(s, .6f);
  else if (id == KELP) { s.al = mix3(hex(0x20291a), hex(0x353d22), .5f + .5f * ns(V(p.x * 30, p.y * 3, p.z * 30))); s.wet = .9f; s.gl = 16; } }
