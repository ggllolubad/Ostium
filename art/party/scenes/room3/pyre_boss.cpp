// World XIII, the Black Pyre: THE APSE OF THE SAINT (boss room, the Saint Unending). Rebuilt in real space, 2026-12-23, from its description.
// The sanctuary, where her pyre was built under the crossing before the high altar so that the whole cathedral could watch. The apse rises
// behind it: tall lancets white with ash-light, the brightest thing in this world, and the middle one, behind her head, unmade: a torn
// black absence where glass and stone were. Grey day falls from the burned-out tower onto the pyre and the pavement's ring of inlay.
// Votive candles stand on the sanctuary steps and burn black. Left, the dark crossing: its great piers, the burned choir, the fallen corona.
#include "surf.h"
#include "things.h"
#include "cold.h"
enum { WALL = 1, PIER, FLOOR, GLASS, FLAME, WAX, IRON, LOG, STEP_, STALL, VOIDID, ASHM, TOMBM, MULL };
#define NEARZ 2.6f
#define MIDRECT 300, 130, 1200, 430
#define FARZ 40.f
#define STEP .72f
#define SUN_DIR V(-.78f, 1, .16f)
#define SUN_TOP 7.0f
#define SUN_SOFT 14.f
#define SUNHIT(p) (gobo(p) > .01f)
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 7.f
#define SHAFT_Z1 13.5f
#define GBOX -9.6f, 12.4f, -.3f, 10.6f, 2.8f, 20.2f
#define GCELL .08f
static const float AX = 4.4f, AZ = 12.4f, AR = 6.7f, HZ1 = 14.2f, WL = -9.f, WR_ = 11.8f, SAN = .51f;      // the apse: middle, radius; the crossing's far wall; side walls; the sanctuary's height
static const float PX_ = 4.7f, PZ_ = 9.4f;                                           // the pyre
static void setup() {}
static float gobo(v3 p) { float x = p.x + .78f * p.y - PX_, z = p.z - .16f * p.y - PZ_; float a = atan2f(z, x), r = len2(x, z) / (1.55f + .30f * ns(V(cosf(a) * 2, sinf(a) * 2, 1)) + .16f * ns(V(cosf(a) * 6, sinf(a) * 6, 2))); return ss(1.08f, .86f, r); }
struct WS { float a, u; int k; };
static WS wall(v3 p) { float L = fminf(p.x - WL, WR_ - p.x), E = HZ1 - p.z, h_ = fminf(L, E), r = len2(p.x - AX, fmaxf(p.z - AZ, 0)), ap = fminf(AR - r, p.z - AZ + 3.f); WS w; if (ap > h_) w = {ap, p.z > AZ ? atan2f(p.x - AX, p.z - AZ) * AR : p.z + 20, 2}; else if (E < L) w = {E, p.x, 1}; else w = {L, p.z, 0};
  float tr = fminf(-archPointed(p.x + 5.6f, p.y, 1.9f, 3.6f, .9f), fminf(p.z - HZ1 + .6f, 18.4f - p.z)); if (tr > w.a) w = {tr, p.z, 3}; return w; }
static float lancet(v3 p, int &i) { float an = atan2f(p.x - AX, p.z - AZ), c = an / .42f + .5f; i = (int)floorf(c); if (i < -3 || i > 3 || p.z < AZ) return 9; float x = (c - i - .5f) * .42f * AR; float f = fmaxf(archPointed(x, p.y, .80f, 6.4f, 1.3f), 1.75f - p.y); return f; }
static float axTear(v3 p) { float an = atan2f(p.x - AX, p.z - AZ) * AR; return tear(an - .62f, p.y - 6.9f, .75f, 1.15f, 3); }          // the void has eaten the middle window whole and bitten its frame
static float pierD(v3 q, float k) { q = q * (1 / k); float x = fabsf(q.x), z = fabsf(q.z); float d = (x + z) * .7071f - .50f; float a = fmaxf(x, z), b = fminf(x, z); d = fminf(d, len2(a - .50f, b) - .165f); return fminf(d, len2(x - .335f, z - .335f) - .085f) * k; }
static float pier(v3 q, float k) { float r = len2(q.x, q.z); if (r > 1.6f * k) return r - 1.1f * k; float d = pierD(q, k); d = fminf(d, fminf(fmaxf(d - .18f, q.y - .36f), fminf(fmaxf(d - .10f, q.y - .60f), len2(fmaxf(d - .05f, 0), q.y - .65f) - .06f))); return d * .85f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, the shafts of the west pier. Right, the iron hearse with its pricket candles
    { v3 q = p - V(-4.15f, 0, 3.8f); put(h, pier(q, 1.05f), M + PIER); }
    { v3 q = p - V(3.55f, -.05f, 3.7f); float bd = box(q - V(0, 1.1f, 0), V(.75f, 1.35f, .4f)); if (bd > .3f) put(h, bd, M + IRON); else { float d = cone(q, V(0, 0, 0), V(0, 2.05f, 0), .022f, .018f); for (float s : {-1.f, 1.f}) { d = fminf(d, cone(q, V(0, 2.0f, 0), V(s * .66f, 1.05f, 0), .014f, .014f)); d = fminf(d, cone(q, V(0, .12f, 0), V(s * .32f, -.04f, .1f), .02f, .018f)); } d = fminf(d, cone(q, V(-.70f, 1.05f, 0), V(.70f, 1.05f, 0), .016f, .016f)); put(h, d, M + IRON); for (int i = 0; i < 9; i++) { float t = (i - 4) / 4.f; v3 c = V(t * .62f, 2.05f - .96f * fabsf(t) + .02f, 0); if (i == 4) c.y = 2.06f; float hh = .10f + .10f * h1(i, 4); v3 k = q - c; if (len(k) > .5f) continue; float cd = candle(k, hh, .024f, i, pt); if (!pt) put(h, cd, M + WAX); put(h, tongue(k - V(0, hh, 0), .19f, .027f, i * 1.7f), M + FLAME); } } }
    if (VIS == 4) return h; }
  if (VIS & 1) { WS w = wall(p); int i; float a = w.a;
    if (a > .8f) put(h, a - .5f, WALL); else { Block b = ashlar(w.u, p.y, .50f, .95f, .7f, 12 + w.k); float o = b.out + .10f * ss(.66f, .60f, p.y) + .08f * expf(-sq((p.y - 1.45f) / .06f)); float d = a - o; if (w.k == 2) { float l = lancet(p, i), t = i == 0 ? axTear(p) : 9; d = smax(d, -l - .3f * sat(-a), .05f); d = fmaxf(d, -t); if (l < 1.f) put(h, fmaxf(fmaxf(fabsf(l - .10f) - .09f, fabsf(a - .02f) - .10f), i == 0 ? -t : -9.f), MULL); if (p.z > AZ && l < .1f) { float an = atan2f(p.x - AX, p.z - AZ) * AR, x = an - i * .42f * AR; float m = fmaxf(fminf(fabsf(x) - .045f, fminf(fabsf(len2(fabsf(x) - .40f, p.y - 6.2f) - .36f) - .035f, fabsf(fabsf(fr(p.y / 1.5f) - .5f) * 1.5f) - .016f)), fabsf(a + .22f) - .07f); if (i != 0) put(h, m, MULL); else put(h, fmaxf(fmaxf(m, -t), -l - .20f - .22f * ns(V(x * 2.3f, p.y * 1.7f, 4))), MULL); }
          if (i == 0) put(h, fmaxf(a + .40f, fminf(t, l) - .1f), VOIDID); else put(h, fmaxf(fabsf(a + .36f) - .03f, l), GLASS); }
      if (w.k == 0 && p.x < 0) { float zz = p.z - 9.4f; float l = fmaxf(archPointed(zz, p.y, .55f, 5.2f, 1.2f), 2.2f - p.y); d = smax(d, -l - .3f * sat(-a), .05f); put(h, fmaxf(fabsf(a + .30f) - .03f, l), GLASS); } if (w.k == 3 && p.z > 17) { float l = fmaxf(archPointed(p.x + 5.3f, p.y, .42f, 3.0f, 1.2f), 1.6f - p.y); d = smax(d, -l - .3f * sat(-a), .05f); put(h, fmaxf(fabsf(a + .3f) - .03f, l), GLASS); }
      put(h, d * .86f, w.k == 2 && i == 0 && axTear(p) < .03f && a < -.05f ? VOIDID : WALL); }
    { float ca = archPointed(p.x + 5.6f, p.y, 1.9f, 3.6f, .9f), r2 = fmaxf(fmaxf(-ca, ca - .36f), fabsf(p.z - HZ1) - .16f); put(h, (r2 - .012f * ns(p * 6.f)) * .85f, PIER); }
    // the great piers of the crossing, whole from floor to dark; wall shafts between the lancets
    { static const v3 P[] = {{-2.75f, 0, 11.9f}, {-7.6f, 0, 12.6f}, {-3.1f, 0, 8.0f - 30}}; for (auto &c : P) put(h, pier(p - c, 1.35f), PIER); if (p.z > AZ - .5f) { float an = atan2f(p.x - AX, p.z - AZ), k = roundf(an / .42f - .5f) + .5f; float a0 = k * .42f; if (fabsf(a0) < 1.5f) { v3 c = V(AX + sinf(a0) * (AR - .08f), 0, AZ + cosf(a0) * (AR - .08f)); float r = len2(p.x - c.x, p.z - c.z); float d = r - .15f; d = fminf(d, fmaxf(r - .24f, p.y - SAN - .45f)); d = fminf(d, len2(fmaxf(r - .17f, 0), p.y - 5.4f) - .05f); put(h, d * .9f, PIER); } } }
    // the burned choir in the transept arch, black fire still on it
    { v3 q = p - V(-5.5f, 0, 16.2f); put(h, box(q - V(0, .7f, 0), V(1.5f, .7f, .4f), .02f) - .02f * ns(q * 4.f), STALL); for (int k = 0; k < 5; k++) put(h, box(q - V(-1.3f + .65f * k, 1.6f, .3f), V(.06f, .9f - .4f * h1(k, 2), .06f), .02f), STALL); float ht; put(h, fire(q - V(0, 1.2f, 0), 1.3f, .25f, 1.9f, 8, 2.2f, ht), FLAME); }
    // floor, the round sanctuary steps
    if (p.y > 1.4f) put(h, p.y - 1.f, FLOOR); else { float r = len2(p.x - AX, p.z - AZ + .4f); Block f = paving(p.x, p.z, .92f, 1.2f, .7f, 6); float ash = .06f * ss(.3f, .8f, ns(V(p.x * .5f, 5, p.z * .5f))) - .03f + .006f * ns(p * 6.f); float pr = len2(p.x - PX_, p.z - PZ_); if (pr < 2.9f) ash = -1; put(h, (p.y - fmaxf(pr < 2.9f ? .012f * (h1((int)floorf(pr / .48f), 3) - .5f) : f.out, ash)) * .86f, FLOOR); for (int k = 0; k < 3; k++) { float R = 5.1f - .36f * k; if (p.z > AZ - 1.2f) put(h, (smax(fmaxf(R > 0 ? AZ + .1f + .34f * k - p.z : 0, -9.f), p.y - SAN * (k + 1) / 3, .03f) - .006f * ns(p * 6.f)) * .9f, STEP_); (void)r; } }
    // votive candles along the steps
    for (int k = 0; k < 24; k++) { float x = AX - 5.2f + .45f * k + .12f * h1(k, 1); int st = (int)(h1(k, 2) * 3); if (h1(k, 5) < .2f) continue; v3 c = V(x, SAN * (st + 1) / 3, AZ + .26f + .34f * st); float hh = .07f + .20f * h1(k, 3); v3 q = p - c; if (len(q) > .6f) { put(h, len(q) - .45f, WAX); continue; } int pt; float d = candle(q, hh, .034f, k, pt); if (!pt) put(h, d, WAX); put(h, tongue(q - V(0, hh, 0), .24f, .035f, k * 1.3f), FLAME); }
  }
  if (VIS & 2) { const int M = 1000; float al; int pt; (void)pt;
    // her pyre: black wood laid crosswise and leaned in, the stake standing out of it with its chains let down
    { v3 q = p - V(PX_, 0, PZ_); float bd = box(q - V(0, .8f, 0), V(1.9f, 1.0f, 1.2f)); if (bd > .4f) put(h, bd, M + LOG); else { float d = 9; for (int i = 0; i < 34; i++) { float a = h1(i, 1) * 6.283f, lv = i / 34.f, r = 1.45f * (1 - .55f * lv), y = .10f + .62f * lv; v3 c = V(cosf(a) * r * .5f, y, sinf(a) * r * .34f); float b = h1(i, 2) * 3.1416f, L = .55f + .45f * h1(i, 3); v3 dr = V(cosf(b) * L, (h1(i, 4) - .5f) * .3f, sinf(b) * L * .8f); if (cone(q, c - dr, c + dr, .1f, .1f) > .3f) continue; d = fminf(d, cone(q, c - dr, c + dr, .062f + .03f * h1(i, 5), .05f + .03f * h1(i, 6)) - .010f * ns(q * 14.f)); } put(h, d * .85f, M + LOG); float am = q.y - .16f * expf(-sq(q.x / 1.5f) - sq(q.z / .9f)) + .03f - .012f * ns(q * 9.f); put(h, am * .7f, M + ASHM); } put(h, bd > .4f ? bd : 9.f, M + LOG); }
    // the fallen corona: a great iron hoop on its edge against the tomb, its candles spilled
    { v3 q = p - V(-1.6f, .10f, 8.5f); float bd = len(q) - 1.6f; if (bd > .3f) put(h, bd, M + IRON); else { v3 k = rotX(q, 1.32f); k = rotY(k, .2f); float r = len2(k.x, k.z); float d = fmaxf(fabsf(r - 1.25f) - .018f, fabsf(k.y) - .075f); float a = atan2f(k.z, k.x), s = (fr(a * 12 / 6.283f) - .5f) * 6.283f / 12 * r; d = fminf(d, fmaxf(fabsf(r - 1.27f) - .05f, fmaxf(fabsf(s) - .05f, fabsf(k.y - .05f) - .10f))); d = fminf(d, fmaxf(fminf(fabsf(k.x), fabsf(k.z)) - .014f, fmaxf(r - 1.24f, fabsf(k.y) - .014f))); put(h, d * .85f, M + IRON); } for (int i = 0; i < 6; i++) { v3 c = V(-2.6f + 2.2f * h1(i, 1), .03f, 7.5f + .8f * h1(i, 2)); float b = h1(i, 3) * 3.1f; put(h, cone(p, c, c + V(cosf(b) * .22f, 0, sinf(b) * .22f), .028f, .026f), M + WAX); } }
    { v3 q = p - V(-4.6f, 0, 9.6f); float bd = box(q - V(0, .45f, 0), V(1.2f, .5f, .5f)); if (bd > .3f) put(h, bd, M + TOMBM); else { float pan = fabsf(fr(q.x / .42f) - .5f) * .42f; float d = box(q - V(0, .38f, 0), V(1.05f, .38f, .40f), .02f); d = smax(d, -box(V(pan, q.y - .38f, q.z + .42f), V(.15f, .24f, .05f)), .01f); d = fminf(d, box(q - V(0, .81f, 0), V(1.15f, .06f, .48f), .02f)); put(h, d - .006f * ns(q * 8.f), M + TOMBM); } }
    (void)al;
  }
  return h; }
static float shaftat(v3 p) { return .8f; }
static const Lamp LAMPS[] = {
  {{AX, 4.2f, AZ + 4.4f}, {.94f, .95f, .97f}, 8.f, 17, 1},                       // the lancets, all together
  {{PX_ - .4f, 1.5f, PZ_ - .9f}, {.84f, .87f, .92f}, 3.6f, 9, 1},                  // the day on the pyre, thrown back
  {{-6.9f, 4.f, 9.4f}, {.68f, .72f, .80f}, 1.8f, 8.f, 1}, {{-5.3f, 2.6f, 17.4f}, {.68f, .72f, .80f}, 2.f, 4.5f, 0},
  {{-.8f, 3.4f, 2.8f}, {.72f, .70f, .75f}, .8f, 17, 0},
};
#define NLAMP 5
static void stoneS(Sf &s, const Block &b, v3 q) { stoneSurf(s, b, q, hex(0x504d54), hex(0x7e797c), hex(0x72655e), .4f, 0, -9); s.wet *= .5f; float so = ss(-.1f, .5f, ns(V(s.p.x * 1.1f, s.p.y * .3f, s.p.z * 1.1f) + V(3, 0, 0))); s.al = s.al * (1 - .5f * so); }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; WS w = wall(p);
  switch (s.id) {
    case WALL: stoneS(s, ashlar(w.u, p.y, .50f, .95f, .7f, 12 + w.k), p); break;
    case PIER: { float j = fr(p.y / .78f + .37f * floorf(p.z)); stoneS(s, Block{0, fminf(j, 1 - j) * .78f, h1((int)floorf(p.y / .78f), (int)p.z), .4f, 0, 0}, p); s.al = s.al * 1.1f; float sc = fabsf(fbm(p * V(1.4f, .7f, 1.4f), 3)); s.al = s.al * (1 - .5f * ss(.03f, .0f, sc) * ss(4.5f, .5f, p.y)); break; }
    case MULL: stoneS(s, Block{0, 9, .7f, .3f, 0, 0}, p); break;
    case STEP_: case TOMBM: stoneS(s, Block{0, 9, .8f, .3f, 0, 0}, p); s.al = s.al * 1.1f; break;
    case FLOOR: { float pr = len2(p.x - PX_, p.z - PZ_), an = atan2f(p.x - PX_, p.z - PZ_); Block f = paving(p.x, p.z, .92f, 1.2f, .7f, 6); stoneSurf(s, f, p, hex(0x47454a), hex(0x6e6a6e), hex(0x605650), -9, 0, -9); s.wet = .6f; s.gl = 26; float ash = .06f * ss(.3f, .8f, ns(V(p.x * .5f, 5, p.z * .5f))) - .03f, k = pr < 2.9f ? 0 : ss(-.004f, .012f, ash - f.out); s.al = mix3(s.al, hex(0x8a878c), .7f * k); s.ln *= 1 - k;
      if (pr < 2.9f) { int rg = (int)floorf(pr / .48f); float n = 8 + 8 * rg, c = an / 6.283f * n + .5f * (rg & 1), g = fr(c), e = fminf(fminf(g, 1 - g) * 6.283f * pr / n, fminf(fr(pr / .48f), 1 - fr(pr / .48f)) * .48f); bool on = ((int)floorf(c) + rg) & 1; s.al = (on ? hex(0x8e8a8c) : hex(0x4a464e)) * (1 + .15f * fbm(p * 5.f, 3)); s.ln = .75f * ss(.014f, .005f, e); float so = ss(1.4f, 2.0f, pr + .4f * ns(p * 2.f)); s.al = mix3(hex(0xaaa6a8) * (.9f + .15f * ns(p * 8.f)), s.al, so); if (so < .5f) s.ln *= .3f; float br = ss(.30f, .1f, fabsf(pr - 2.1f + .3f * ns(p * 1.7f))); s.al = s.al * (1 - .65f * br); } break; }
    case GLASS: { float side = w.k == 2 ? 1.f : .5f; float n = .5f + .5f * fbm(p * .7f, 3); s.al = mix3(hex(0xc6ccd4), hex(0xf4f6f8), n) * side * .62f; s.em = V(.02f, .02f, .02f); float u = w.u * 2.2f, a = fabsf(fr(u + p.y * 1.7f) - .5f), b = fabsf(fr(u - p.y * 1.7f) - .5f); if (fminf(a, b) < .035f && s.px < .03f) s.al = s.al * .55f; break; }
    case FLAME: blackFlame(s, id0 >= 1000 ? .3f : p.z > 15 && p.x < 0 ? sat((p.y - 1.2f) / 2.f) : .3f); break;
    case WAX: s.al = mix3(hex(0xaca49a), hex(0xd8d0c4), .5f + .5f * ns(p * 20.f)); s.wet = .3f; break;
    case IRON: blackIron(s, .4f); break;
    case STALL: s.al = hex(0x1b181a) * (1 + .4f * ns(p * 5.f)); s.wet = .4f; break;
    case LOG: { s.al = mix3(hex(0x1c191b), hex(0x3c383a), .5f + .6f * ns(p * 7.f)); Vo v = voro(p * 11.f); s.ln = .7f * ss(.07f, .02f, v.b - v.a) * (s.px < .012f); s.al = mix3(s.al, hex(0x8c888a), .6f * ss(.35f, .9f, s.n.y) * ss(-.1f, .4f, ns(p * 4.f))); s.wet = .5f; break; }
    case ASHM: s.al = mix3(hex(0x8e8a8c), hex(0xb8b4b6), .5f + .6f * fbm(p * 6.f, 3)); break;
    case VOIDID: { voidSurf(s); float an = atan2f(p.x - AX, p.z - AZ) * AR, f = fbm(V(an * 1.5f, p.y * .55f, 3), 5), g = ns(V(an * 4.f + .8f * f, p.y * .45f, 9)); s.al = mix3(V(.10f, .08f, .15f), V(.62f, .48f, .84f), ss(-.25f, .75f, f + .45f * g + .05f * (p.y - 4.5f))); s.em = V(1e-4f, 1e-4f, 1e-4f); s.sky = 1; break; }      // not a black sheet: a violet dark that moves, paler toward the top
  }
  s.id = id0; }
#include "main.h"
