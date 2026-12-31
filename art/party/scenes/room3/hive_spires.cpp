// World X, the Venom Spires: THE OUTER SPIRES. Rebuilt in real space, 2026-12-23, from its description.
// Where the plain road runs straight away from us into the forest of spires. No two are built alike: bulbed, tiered, broken off, twinned,
// flared at the foot. The cloud deck is black overhead; under its edge, along the horizon, a band of pale violet sky is the only light, and
// the far spires stand against it one behind another until the air takes them. Webs are strung between the near ones, where the spiders
// wait for the lightning to bring them food. The duelling ground's practice post stands by the road; the cart and the milestone are down.
#include "hive_things.h"
enum { DUST = 1, PAVE, PAPER, HOLEM, IRON, COC, WOODM, STONE, SILK, THIS, THISH, COMB, CHIT, SKY, ROPEM };
#define SKY_ID 14
#define NEARZ 2.6f
#define MIDRECT 380, 230, 1210, 430
#define FARZ 330.f
#define STEP .66f
#define SUN_DIR V(.10f, .16f, 1)
#define SUN_TOP 9.f
#define SUN_SOFT 7.f
#define GBOX -16.f, 16.f, -.5f, 11.f, 2.8f, 36.f
#define GCELL .12f
#define VOLUME 1
#define VOL_Z0 8.f
#define VOL_Z1 200.f
#define VOL_N 46
static const Sp SPN[] = {{-5.55f, 13.2f, 10.6f, 1.55f, 1, 4}, {4.9f, 16.2f, 9.2f, 1.45f, 1, 25}, {7.45f, 17.4f, 11.5f, 1.05f, 0, 9}, {-2.9f, 24.f, 12.f, 1.45f, 3, 6}, {-10.8f, 19.f, 7.2f, 1.0f, 2, 11}};
static const Sp SPF[] = {{-13.f, 44.f, 11.f, 1.5f, 0, 6}, {-9.5f, 49.f, 13.5f, 1.8f, 1, 7}, {-6.f, 58.f, 12.f, 1.7f, 3, 9}, {4.6f, 52.f, 12.5f, 1.8f, 1, 10}, {8.5f, 60.f, 10.f, 1.6f, 0, 12}, {15.5f, 46.f, 12.f, 1.6f, 2, 13}, {24.f, 50.f, 14.f, 1.9f, 3, 14}, {29.f, 56.f, 11.f, 1.6f, 0, 15},
  {-31.f, 84.f, 17.f, 2.6f, 1, 16}, {-20.f, 92.f, 19.f, 2.8f, 0, 17}, {-7.f, 104.f, 18.f, 2.7f, 1, 18}, {9.f, 98.f, 21.f, 3.0f, 3, 19}, {24.f, 90.f, 17.f, 2.6f, 0, 20}, {46.f, 96.f, 20.f, 3.0f, 1, 21}, {-52.f, 98.f, 18.f, 2.8f, 0, 22},
  {-60.f, 170.f, 26.f, 4.4f, 0, 23}, {-34.f, 185.f, 30.f, 4.8f, 1, 24}, {-9.f, 200.f, 27.f, 4.4f, 0, 26}, {13.f, 180.f, 32.f, 5.0f, 1, 27}, {36.f, 195.f, 28.f, 4.6f, 3, 28}, {66.f, 178.f, 29.f, 4.6f, 0, 29}, {92.f, 190.f, 26.f, 4.4f, 1, 30}, {-96.f, 190.f, 27.f, 4.4f, 1, 31}};
static void setup() {}
static float gy(float x, float z) { float y = .12f * ns(V(x * .22f, 1, z * .22f)) + .04f * ns(V(x * .9f, 2, z * .8f)) + .012f * ns(V(x * 4, 3, z * 4)) + (PX < .03f ? .010f * ns(V(x * 13, 3, z * 13)) : 0) + .22f * ss(2.2f, 3.4f, fabsf(x)); for (auto &s : SPN) y += .4f * expf(-sq((len2(x - s.x, z - s.z) - s.r * 1.2f) / .9f)) * (1 + .4f * ns(V(x * 2, 1, z * 2))); return y; }
static float pav(v3 p, Block &b) { b = paving(p.x, p.z, .80f, .95f, 1.f, 7); float gone = ns(V(p.x * .55f, 4, p.z * .4f)) + .5f * ns(V(b.row * 1.7f, b.col * 2.3f, 1)); return b.out * 1.4f + .02f - .30f * ss(.40f, .52f, gone) - .5f * ss(2.05f, 2.45f, fabsf(p.x) + .25f * ns(V(1, 2, p.z * .9f))); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al; int pt;   // left, a spire's root with a dead lamp of iron in it and a host. Right, the bent waypost, a torn web from it to the frame; thistles
    { Sp s = {-4.05f, 3.7f, 9.f, .98f, 3, 27}; float ho; float d = spireD(p, s, .20f, ho); put(h, d, M + (ho < .0f ? HOLEM : PAPER)); // not a host here: a wayside cross of stone the comb has begun to climb, a web from its arm
      { v3 q = rotZ(rotY(p - V(-2.98f, -.1f, 3.62f), .25f), -.07f); float d = box(q - V(0, 1.1f, 0), V(.125f, 1.35f, .10f), .02f); d = fminf(d, box(q - V(0, .10f, 0), V(.27f, .22f, .22f), .03f)); float ar = box(q - V(.10f, 1.72f, 0), V(.42f, .105f, .09f), .02f); ar = fmaxf(ar, -(q.x + .24f + .06f * ns(q * 9.f))); d = fminf(d, ar); d = fminf(d, fmaxf(fabsf(len2(q.x, q.y - 1.72f) - .30f) - .045f, fabsf(q.z) - .06f) + (q.x < -.1f ? .2f : 0)); put(h, (d + .010f * ns(q * 5.f) + .005f * ns(q * 17.f)) * .85f, M + STONE);
        float cm = .52f + .30f * ns(q * 2.6f) - .55f * (q.y - .35f); if (cm > -.1f) { Hx c = cells(q.x + .5f * q.z, q.y, .085f, 6); float e = box(q - V(0, .6f, 0), V(.16f, .95f, .135f), .05f) - cellOut(c, .085f, .7f); put(h, fmaxf(e, -cm * .4f) * .7f, M + COMB); } }
}
    { // stones wedged round the feet of the two poles
      if (p.y < 1.2f && p.z < 5.f) { float g = gy(p.x, p.z) - p.y, n = .018f * ns(p * 9.f) + .008f * ns(p * 23.f); static const float ST[7][5] = {{2.93f, 4.12f, .15f, .10f, .12f}, {3.13f, 4.04f, .12f, .13f, .11f}, {3.27f, 4.16f, .13f, .08f, .11f}, {3.05f, 4.36f, .14f, .11f, .10f}, {3.72f, 3.62f, .14f, .09f, .11f}, {3.90f, 3.54f, .13f, .12f, .11f}, {4.05f, 3.68f, .14f, .09f, .12f}};
        for (int i = 0; i < 7; i++) { const float *c = ST[i]; put(h, fmaxf(ell(p - V(c[0], gy(c[0], c[1]) + c[3] * .35f, c[1]), V(c[2], c[3], c[4])) + n, g) * .8f, M + STONE); } } }
    { // two leaning poles and a cross-piece somebody lashed up; what hung there is only wings now, and the web has the rest
      float al2; float gd = p.y < 1.f ? gy(p.x, p.z) - p.y : -9.f; put(h, fmaxf(timber(p, V(3.86f, -.15f, 3.75f), V(3.30f, 3.3f, 3.85f), .085f, .085f, 0, 0, 3, al), gd) * .9f, M + WOODM); put(h, fmaxf(timber(p, V(3.05f, -.15f, 4.25f), V(3.62f, 3.4f, 3.9f), .075f, .075f, 0, 0, 5, al), gd) * .9f, M + WOODM); put(h, timber(p, V(2.35f, 2.52f, 3.80f), V(3.95f, 2.66f, 3.80f), .065f, .075f, 1.1f, .6f, 7, al2) * .9f, M + WOODM); for (int i = 0; i < 4; i++) { v3 q = p - V(3.42f, 2.58f + .035f * i, 3.83f); put(h, len2(len2(q.x, q.z) - .085f, q.y - .12f * q.x) - .014f, M + ROPEM); }
      { v3 w = p - V(2.86f, 1.98f, 3.86f); float o = orb(p, V(2.86f, 1.98f, 3.86f), V(1, 0, 0), V(0, 1, 0), .44f, .0020f, 3); if (w.y < .1f && w.x < 0) o = fmaxf(o, len2(w.x, w.y) - .43f); put(h, o, M + SILK); }   /* its thread down to the left would cross whoever stands there */ put(h, strand(p, V(2.62f, 2.53f, 3.78f), V(2.60f, 2.20f, 3.76f), .006f, 0), M + SILK); put(h, drone(rotZ(p - V(2.60f, 2.02f, 3.76f), 1.45f), .34f), M + CHIT); float t = thistles(p - V(3.2f, -.1f, 3.3f), .95f, 4, pt); put(h, t, M + (pt ? THISH : THIS)); t = thistles(p - V(3.8f, -.1f, 3.2f), 1.1f, 9, pt); put(h, t, M + (pt ? THISH : THIS)); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.y > 1.7f) put(h, p.y - 1.2f, DUST); else { float g = gy(p.x, p.z), pv = -9; if (fabsf(p.x) < 3.4f && p.z < 70) { Block b; pv = pav(p, b); } put(h, (p.y - fmaxf(g, pv)) * .72f, pv > g ? PAVE : DUST); }
    float ho; for (auto &s : SPN) { float b = len2(p.x - s.x, p.z - s.z) - s.r * 2.2f - 1.f; if (b > 1.f) { put(h, b, PAPER); continue; } float d = spireD(p, s, .30f, ho); put(h, d, ho < 0 ? HOLEM : PAPER); put(h, spireIron(p, s), IRON); for (int i = 0; i < 3; i++) { float a0 = -1.1f + 2.2f * h1(i, s.s, 9), y = 2.9f + 1.5f * i + .5f * h1(i, s.s, 8); if (y > s.h * .7f) continue; float R = spireR(y, s) + .12f, ln = (h1(s.s, 5) - .5f) * .10f; v3 c = V(s.x + ln * y + sinf(a0) * R, y, s.z - cosf(a0) * R); put(h, cocoon(p - c, .95f + .2f * h1(i, s.s, 7), i + s.s), COC); } }
    // timbers of some house, built into the near one's flank
    { float al; put(h, timber(p, V(3.0f, 0, 14.9f), V(5.2f, 3.6f, 15.2f), .20f, .20f, 0, 1.4f, 3, al) * .9f, WOODM); put(h, timber(p, V(6.9f, .3f, 15.6f), V(4.4f, 2.9f, 15.2f), .18f, .20f, 1.2f, 0, 5, al) * .9f, WOODM); }
    // webs between them
    if (p.y > .8f && p.z > 12 && p.z < 26) { put(h, orb(p, V(-1.2f, 4.7f, 17.5f), nrm(V(.93f, .05f, .36f)), V(0, 1, 0), 2.6f, .009f, 5), SILK); put(h, orb(p, V(1.55f, 3.4f, 17.0f), nrm(V(1, 0, -.12f)), V(.0f, 1, 0), 1.7f, .008f, 8), SILK); put(h, orb(p, V(6.2f, 5.6f, 16.2f), V(1, 0, 0), V(0, 1, 0), 1.25f, .007f, 9), SILK); static const v3 A[][2] = {{{-4.6f, 6.4f, 13.f}, {-2.6f, 8.2f, 23.f}}, {{-4.4f, 4.4f, 13.f}, {-3.3f, 3.2f, 23.f}}, {{-2.6f, 7.4f, 22.9f}, {4.2f, 6.6f, 15.9f}}, {{-2.3f, 3.0f, 22.9f}, {3.8f, 2.2f, 15.6f}}, {{-2.5f, 5.6f, 22.9f}, {4.0f, 4.9f, 15.7f}}, {{5.3f, 7.4f, 15.7f}, {7.0f, 8.4f, 17.f}}, {{5.8f, 4.6f, 15.5f}, {7.0f, 4.9f, 16.8f}}}; for (auto &a : A) put(h, strand(p, a[0], a[1], .010f, .25f), SILK); } else if (p.z < 40) put(h, fmaxf(fmaxf(12 - p.z, p.z - 26), .9f - p.y) < .3f ? .3f : fmaxf(fmaxf(12 - p.z, p.z - 26), .9f - p.y), SILK);
    if (p.z > 38) { for (auto &s : SPF) { float b = len2(p.x - s.x, p.z - s.z) - s.r * 2.2f - 1.f; if (b > 1.f) { put(h, b, PAPER); continue; } float d = spireD(p, s, s.z > 80 ? .9f : .5f, ho); put(h, d, PAPER); put(h, spireIron(p, s), IRON); } } else put(h, 40 - p.z, PAPER); }
  if (VIS & 2) { const int M = 1000; float al;
    // the fencing school's post, cut about; a staff and gourd left on it
    { v3 q = p - V(-3.15f, .1f, 10.6f); float bd = len2(q.x, q.z) - .55f; if (bd > .3f) put(h, fmaxf(bd, q.y - 2.2f), M + WOODM); else { float a = atan2f(q.z, q.x); float d = fmaxf(len2(q.x, q.z) - .155f - .008f * sinf(a * 7), fabsf(q.y - .75f) - .90f); for (int i = 0; i < 9; i++) { float y = .55f + .9f * h1(i, 1), sl = (h1(i, 2) - .5f) * 1.4f; d = fmaxf(d, .045f - fmaxf(fabsf(q.y - y - sl * q.x) * 1.4f, .155f - len2(q.x, q.z) + (sinf(a + i * 2) > .2f ? .03f : -.05f))); } put(h, d * .8f, M + WOODM); put(h, fmaxf(fabsf(len2(q.x, q.z) - .165f - .010f * sinf(q.y * 150)) - .014f, fabsf(q.y - 1.18f) - .10f) * .8f, M + ROPEM); put(h, cone(q, V(.42f, -.1f, -.18f), V(.12f, 1.75f, -.12f), .017f, .015f), M + WOODM); v3 g = q - V(.20f, 1.18f, -.20f); put(h, smin(ell(g, V(.065f, .075f, .065f)), len(g - V(0, .10f, 0)) - .036f, .03f), M + THISH); } }
    { v3 q = p - V(4.25f, .10f, 11.0f); float bd = box(q - V(0, .55f, 0), V(1.7f, .95f, 1.1f)); if (bd > .4f) put(h, bd, M + WOODM); else { v3 k = rotX(rotY(q - V(0, .52f, 0), -.25f), 1.0f); float d = box(k, V(1.05f, .035f, .50f), .01f); for (float z : {-.52f, .52f}) { d = fminf(d, box(k - V(0, .22f, z), V(1.05f, .035f, .025f), .008f)); float u = fabsf(fr(k.x / .35f) - .5f) * .35f; d = fminf(d, fmaxf(box(V(u, k.y - .12f, k.z - z), V(.024f, .13f, .022f), .005f), fabsf(k.x) - 1.03f)); } d = fminf(d, timber(k, V(1.0f, 0, -.3f), V(2.2f, .05f, -.25f), .07f, .07f, 0, 1.2f, 3, al)); v3 w = k - V(-.35f, -.12f, .62f); float r = len2(w.x, w.y), an = atan2f(w.y, w.x), sp = (.5f - fabsf(fr(an * 10 / 6.283f) - .5f)) * r * .628f; float wh = fmaxf(fabsf(r - .52f) - .036f, fabsf(w.z) - .034f); wh = fminf(wh, fmaxf(fmaxf(sp - .020f, r - .5f), fabsf(w.z) - .02f)); wh = fminf(wh, cylZ(w, .085f, .09f, .015f)); d = fminf(d, wh); put(h, d * .85f, M + WOODM); v3 m = q - V(.35f, .20f, -.45f); float cb = ell(m, V(.8f, .45f, .45f)); if (cb < .2f) cb -= cellOut(cells(m.x, m.y * 1.05f + .3f * m.z, .105f, 4), .105f, .8f) * .9f; put(h, cb * .7f, M + COMB); } }
    { v3 q = p - V(-2.45f, .16f, 8.7f); if (len(q) > 1.1f) put(h, len(q) - .8f, M + STONE); else { q = rotX(rotY(q, .45f), 1.25f); float d = smin(box(q, V(.27f, .42f, .13f), .04f), fmaxf(len2(q.x, q.y - .42f) - .27f, fabsf(q.z) - .13f), .05f); put(h, (d + .02f * ns(q * 4.f)) * .85f, M + STONE); } }
    put(h, drone(rotY(rotX(p - V(.9f, .10f, 8.2f), 2.7f), .6f), .42f), M + CHIT);
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .10f, p.y * .25f, p.z * .06f), 4); k = .016f * ss(4.f, .0f, p.y + 1.8f * n) * sat(.7f + n) + .0042f * ss(26.f, 60.f, p.z); return mix3(V(.36f, .33f, .42f), V(.76f, .70f, .84f), ss(25.f, 110.f, p.z)); }
static const Lamp LAMPS[] = { {{-3.f, 14.f, 2.f}, {.56f, .54f, .66f}, 2.6f, 70, 0}, {{2.f, 5.f, 80.f}, {.90f, .84f, .98f}, 5.0f, 110, 0}, {{.5f, 2.4f, 4.6f}, {.68f, .66f, .72f}, .7f, 12, 0} };
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float u, v;
  switch (s.id) {
    case SKY_ID: { v3 d = -s.v; float el = d.y / len2(d.x, d.z), az = d.x / d.z; float n = fbm(V(az * 1.9f + .9f * el, el * 6.5f, 2), 5), m = fbm(V(az * .8f, el * 3.f, 7), 4), n2 = fbm(V(az * 1.9f + .9f * el, el * 6.5f - .10f, 2), 5); v3 c = mix3(hex(0x3c364a), hex(0x1e1a26), ss(.12f, .42f, el)); float roll = sat((n2 - n) * 3.2f + .4f) * ss(.45f, .10f, el); c = mix3(c * .75f, c * 1.7f + V(.03f, .02f, .05f), roll); float ed = .135f + .05f * m + .025f * n; float bar = ss(ed + .035f, ed - .05f, el); c = mix3(c, mix3(hex(0xd9cfe6), hex(0x8f84a6), ss(.0f, .14f, el)), bar); s.ln = .30f * ss(.010f, .002f, fabsf(el - ed)) * ss(-.2f, .3f, n); s.al = c; s.sky = 1; break; }
    case DUST: { float n = fbm(p * 1.6f, 4); s.al = mix3(hex(0x3f3a3c), hex(0x6c645f), .5f + .7f * n); Vo c = voro(V(p.x * 1.7f, 0, p.z * 1.7f)); s.ln = .45f * ss(.035f, .01f, c.b - c.a) * ss(.0f, .4f, ns(V(p.x * .4f, 3, p.z * .4f))) * (s.px < .03f); s.wet = .1f; break; }
    case PAVE: { Block b; pav(p, b); stoneSurf(s, b, p, hex(0x4a474a), hex(0x7f7a78), hex(0x6a6056), -9, 0, -9); s.wet = .55f; s.gl = 26; burned(s, strike(p.x - 1.35f, (p.z - 7.6f) * 1.3f, 2.3f, 6)); break; }
    case PAPER: { float T = id0 >= 2000 ? .20f : p.z > 80 ? .9f : p.z > 38 ? .5f : .30f; Sp b = {-4.05f, 3.7f, 9.f, .98f, 3, 27}; if (id0 < 1000) { float bd = 1e9f; for (auto &k : SPN) { float d = len2(p.x - k.x, p.z - k.z) / k.r; if (d < bd) { bd = d; b = k; } } for (auto &k : SPF) { float d = len2(p.x - k.x, p.z - k.z) / k.r; if (d < bd) { bd = d; b = k; } } } float ln = (h1(b.s, 5) - .5f) * .10f, a = atan2f(p.x - b.x - ln * p.y, b.z - p.z); u = a * spireR(p.y, b); v = p.y; paperSurf(s, paper(u, v, T, b.s), u, v, T); s.al = s.al * V(.92f, .90f, .98f); burned(s, strike(a * b.r * 1.2f, (p.y - b.h * .95f) * .55f, b.h * .5f, b.s) * (p.z < 38)); s.al = mix3(s.al, hex(0x4e4644), .5f * ss(1.2f, .1f, p.y + .3f * ns(p * 2.f))); break; }
    case HOLEM: s.al = hex(0x443c3c) * (.7f + .5f * ns(p * 7.f)); break;
    case IRON: blackIron(s, .6f); s.al = mix3(s.al, hex(0x8a7cae), .35f * ss(.1f, .5f, ns(p * 5.f))); break;
    case COC: { woundSurf(s, hex(0x84847a), hex(0xbec0ae)); float g = ss(-.1f, .35f, ns(p * V(2.6f, 1.6f, 2.6f) + V(3, 0, 0))); s.al = mix3(s.al, hex(0x8fb04a), .45f * g); s.gv = V(.06f, .13f, .015f) * g; break; }
    case WOODM: { bool post = p.x < -2.5f && p.z > 9 && id0 >= 1000; woodSurf(s, post ? p.y : p.x + p.y * .6f, post ? p.x + p.z : p.y + p.z, hex(0x3a322e), hex(0x6a5e54), 0); break; }
    case STONE: stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x5a5758), hex(0x8e8884), hex(0x6a6056), -9, 0, -9); { v3 q = p - V(-2.45f, .16f, 8.7f); q = rotX(rotY(q, .45f), 1.25f); float x = q.x, y = q.y - .05f, c = fminf(fmaxf(fabsf(x + .06f) - .014f, fabsf(y) - .11f), fmaxf(fabsf(fabsf(x - .06f) * .9f - fabsf(y) * .55f) - .012f, fmaxf(fabsf(y) - .11f, fabsf(x - .06f) - .08f))); s.ln = fmaxf(s.ln, .8f * ss(.008f, -.002f, c)); } break;
    case SILK: silkSurf(s); s.al = s.al * V(.95f, .92f, 1.04f); break;
    case THIS: s.al = hex(0x74695a) * (1 + .2f * ns(p * 20.f)); break; case THISH: s.al = mix3(hex(0x6a5a48), hex(0xae9e80), .5f + .5f * ns(p * 60.f)); break;
    case COMB: { v3 m = p - V(4.6f, .30f, 10.55f); cellSurf(s, cells(m.x, m.y * 1.05f + .3f * m.z, .105f, 4), .105f, .8f); break; }
    case CHIT: chitin(s); break; case ROPEM: ropeSurf(s); break;
  }
  s.id = id0; }
#include "main.h"
