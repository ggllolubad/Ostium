// World IV, the Sulphur Pits: THE FIRST BREACH (boss room, the Burning Lung). Rebuilt in real space, 2026-12-23, from its description.
// The end of the main gallery, where the picks first broke into the pocket. Left, the gallery goes on as it was: oak sets, a lamp, the
// warning board, the miners' last tally cut in the face. Right, the far wall is torn open from the floor to out of sight, and through the
// tear the pocket itself shows: a long wet hollow, ribbed like the inside of a lung, blistered, burning at its far end and breathing smoke.
// The sets by the breach are snapped and splayed; the rails run up to it and are torn out of the floor and curled in. Crystal rims it.
#include "surf.h"
#include "things.h"
enum { ROCK = 1, FLOOR, LUNG, OAK, IRON, SULPH, FLAME, HORN, BOARD, ORE, RIBM };
#define NEARZ 2.6f
#define MIDRECT 190, 60, 1040, 440
#define FARZ 36.f
#define STEP .56f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 8.f
#define SUN_SOFT 8.f
#define GBOX -10.6f, 13.f, -.5f, 8.4f, 2.8f, 26.f
#define GCELL .085f
#define VOLUME 1
#define VOL_Z0 7.f
#define VOL_Z1 24.f
#define VOL_N 52
static const Strata BEDS = {{-.10f, .99f, .06f}, {.97f, .10f, .2f}, {-.2f, -.04f, .97f}, .52f, 1.7f, .36f, 3.8f, 6};
static const float ZB = 12.2f, BX = 5.6f, BY = 2.7f, LX = 6.3f, LY = 2.6f, LZ = 17.6f;     // far wall; the breach's middle; the pocket's middle
static void setup() {}
static float breach(v3 p) { float x = (p.x - BX) / 3.9f, y = (p.y - BY) / 3.7f, a = atan2f(y, x), k = len2(x, y); float j = .86f + .16f * ns(V(cosf(a) * 2.2f, sinf(a) * 2.2f, 4)) + .13f * ns(V(cosf(a) * 5.f, sinf(a) * 5.f, 7)) + .05f * ns(V(cosf(a) * 13.f, sinf(a) * 13.f, 9)); return (k - j) * 2.7f; }   // < 0 in the tear
static float tube(v3 p, v3 a, v3 b, float ra, float rb) { v3 ab = b - a, q = p - a; float t = sat(dot(q, ab) / dot(ab, ab)); return ra + (rb - ra) * t - len(q - ab * t); }
// > 0 in the open: a front chamber, and behind a wall of tissue the airways that branch away from it: the great one with the fire in it, one that forks, a small one, one fallen in
static float lung(v3 p) { v3 q = V((p.x - LX) / 5.3f, (p.y - LY) / 3.9f, (p.z - LZ) / 7.4f); float l = fminf((1 - len(q)) * 3.9f, 17.9f + .7f * ns(p * .45f) + .10f * (p.x - LX) - p.z); if (p.z < 15.5f) return l;
  float t = tube(p, V(5.7f, 1.55f, 17.f), V(7.7f, 1.9f, 25.f), 1.85f, 1.3f); t = smax(t, tube(p, V(8.3f, 4.0f, 17.f), V(9.9f, 5.1f, 21.f), 1.15f, .85f), .3f); t = smax(t, tube(p, V(9.9f, 5.1f, 21.f), V(9.5f, 6.9f, 25.f), .8f, .6f), .3f); t = smax(t, tube(p, V(9.9f, 5.1f, 21.f), V(13.f, 5.3f, 24.5f), .8f, .6f), .3f); t = smax(t, tube(p, V(5.1f, 4.75f, 17.f), V(4.5f, 6.3f, 23.f), .68f, .4f), .2f);
  float c = 1.05f - len2((p.x - 10.4f - .3f * (p.z - 17)), (p.y - 1.9f + .3f * sinf(p.x * 2)) * 2.7f); t = smax(t, fminf(c * .4f, 21.f - p.z), .2f); return smax(l, t, .6f); }
static float gal(v3 p) { float s = smin(smin(p.x + 9.6f, 11.4f - p.x, 1.f), ZB - p.z, 1.f); return smin(s, 5.7f + .3f * sinf(p.x * .6f) + .25f * ns(V(p.x * .5f, 2, p.z * .5f)) - p.y, 1.1f); }
static float air(v3 p) { float g = gal(p), l = lung(p); float th = fminf(-breach(p), fminf(p.z - ZB + 1.4f, 15.f - p.z)); return smax(g, smax(fminf(l, p.z - ZB + .1f), th, .35f), .30f); }
static float rockOut(v3 p, float &e) { Bed b = strata(p, BEDS, .12f); e = b.edge; return b.out * .9f + .16f * ns(p * .7f + V(3, 0, 1)) + (PX < .03f ? .012f * ns(p * 5.f) : 0); }
// the pocket's walls: wet lobes crowded together, beaded where the small cells show, and over them ribs that lean, break off and are missing. rb: rib; cr: crease; ch: charred
static float ribs(v3 p, float &rb, float &cr, float &ch) { float a = atan2f(p.x - LX, p.y - LY + .6f); float s = (p.z - .9f * sinf(a * .9f + .5f) - .55f * sinf(a * 2.3f + 1) + .5f * ns(p * .5f)) / 1.95f; float k = floorf(s), f = s - k - .5f; float keep = ss(-.12f, .16f, ns(V(a * 1.5f, k * 3.7f, 2)) + .10f) * ss(17.6f, 16.2f, p.z); rb = expf(-sq(f / (.10f + .04f * ns(V(a * 3, k, 5))))) * keep;
  Vo v = voro(p * .82f + V(.25f * ns(p * 1.1f), 3, 1)); cr = ss(.30f, .04f, v.b - v.a); float o = .34f * ss(-.05f, .85f, v.b - v.a) - .10f; if (PX < .06f) { Vo w = voro(p * 2.7f); o += .09f * ss(0, .7f, w.b - w.a) * ss(-.1f, .3f, ns(p * .8f + V(7, 0, 0))); } o += .04f * ns(p * 2.6f); ch = ss(.12f, .38f, ns(p * .42f + V(1.5f, 8, 3)) + .9f * expf(-sq(len(p - V(10.4f, 1.9f, 17.2f)) / 1.9f))); return o * (1 - .45f * ch) + .42f * rb; }
static float crystals(v3 p, float h, int seed) { float d = 9; for (int i = 0; i < 9; i++) { float a = h1(i, seed) * 6.283f, t = .15f + .75f * h1(i, seed, 2), l = h * (.45f + .55f * h1(i, seed, 3)) * (1 - .35f * t); v3 dr = nrm(V(cosf(a) * t, 1, sinf(a) * t)), f = V(cosf(a) * h * .35f * t, -.03f, sinf(a) * h * .35f * t); v3 q = p - f; float y = dot(q, dr); v3 r = q - dr * y; float w = h * (.10f + .05f * h1(i, seed, 4)); v3 u = nrm(cross(dr, V(.3f, .1f, 1))), v = cross(dr, u); float x1 = fabsf(dot(r, u)), x2 = fabsf(dot(r, v)), hx = fmaxf(x1 * .866f + x2 * .5f, x2); float cap = (y - l + w) * .62f + hx * .7f - w * .62f; d = fminf(d, fmaxf(fmaxf(hx - w, cap), -y)); } return d * .9f; }
struct Tb { v3 a, b; float w, h, sa, sb; };
static const Tb T[] = { {{-7.4f, -.1f, 9.6f}, {-7.3f, 4.75f, 9.6f}, .30f, .30f, 0, 0}, {{-3.5f, -.1f, 9.7f}, {-3.45f, 4.75f, 9.7f}, .30f, .30f, 0, 0}, {{-8.6f, 4.92f, 9.6f}, {-1.9f, 4.9f, 9.7f}, .34f, .34f, 0, 1.2f}, {{-3.45f, 3.7f, 9.7f}, {-2.5f, 4.75f, 9.7f}, .18f, .18f, 0, 0}, {{-7.3f, 3.7f, 9.6f}, {-6.3f, 4.75f, 9.6f}, .18f, .18f, 0, 0},
  {{-.35f, -.1f, 10.3f}, {.15f, 2.7f, 10.0f}, .30f, .30f, 0, 2.2f}, {{.65f, .15f, 9.0f}, {2.6f, 3.75f, 11.5f}, .28f, .28f, 0, 1.6f}, {{-2.75f, .02f, 10.15f}, {.62f, 3.10f, 9.96f}, .30f, .30f, 0, 1.8f}, {{3.6f, .16f, 9.4f}, {6.3f, .55f, 11.2f}, .28f, .28f, 1.6f, 1.8f}, {{9.2f, -.1f, 11.2f}, {8.3f, 3.6f, 11.6f}, .30f, .30f, 0, 2.f} };
static const int NT = sizeof(T) / sizeof(Tb);
static float timb(v3 p, int &bi) { float d = 9; bi = -1; for (int i = 0; i < NT; i++) { const Tb &t = T[i]; float f = cone(p, t.a, t.b, .3f, .3f); if (f > .4f) { if (f - .05f < d) { d = f - .05f; bi = i; } continue; } float al, k = timber(p, t.a, t.b, t.w, t.h, t.sa, t.sb, i * 1.7f, al) * .88f; if (k < d) { d = k; bi = i; } } return d; }
static const v3 RL[] = {{-9.8f, .07f, 7.9f}, {-2.5f, .07f, 8.7f}, {1.3f, .09f, 9.4f}, {2.6f, .30f, 10.0f}, {3.3f, 1.05f, 10.5f}, {3.45f, 1.95f, 10.9f}, {3.1f, 2.65f, 11.3f}};   // the near rail; the far one leaves it at the breach
static float rails(v3 p) { float d = 9; for (int k = 0; k < 2; k++) for (int i = 0; i < 6; i++) { v3 o = V(.0f, 0, k * .62f), a = RL[i] + o, b = RL[i + 1] + o; if (k) { float t = i - 2; if (i >= 2) { a = a + V(.35f * t, -.22f * t * t * .5f, .1f); b = b + V(.35f * (t + 1), -.22f * (t + 1) * (t + 1) * .5f, .1f); if (i == 5) continue; } } v3 ab = b - a; float L2 = dot(ab, ab), t = sat(dot(p - a, ab) / L2); v3 q = p - a - ab * t; d = fminf(d, fmaxf(fabsf(q.y) * .8f + fabsf(q.x) * .3f - .035f, len(V(q.x, q.y * .5f, q.z)) - .026f)); } return d * .8f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al;   // two sets close to us at the left, the farther one leaning; low rock and crystal at the right
    put(h, timber(p, V(-3.52f, -.1f, 3.6f), V(-3.46f, 3.6f, 3.6f), .30f, .30f, 0, 0, 5, al) * .9f, M + OAK); put(h, timber(p, V(-3.60f, -.1f, 4.4f), V(-3.10f, 3.8f, 4.3f), .24f, .24f, 0, 0, 6, al) * .9f, M + OAK);
    { v3 q = p - V(3.7f, -.12f, 3.7f); float r = ell(q, V(1.25f, .42f, .7f)); if (r > .4f) put(h, r - .15f, M + ROCK); else { Bed b = strata(p * 1.6f, BEDS, .2f); put(h, (r - b.out * .22f + .05f) * .7f, M + ROCK); } v3 k = p - V(3.15f, .18f, 3.5f); put(h, len(k) > .9f ? len(k) - .65f : crystals(k, .42f, 3), M + SULPH); }
    if (VIS == 4) return h; }
  if (VIS & 1) { float a = air(p), l = lung(p); bool in = p.z > ZB + .55f; if (a > 1.6f) put(h, a - 1.15f, ROCK); else { float e, rb = 0, cr, ch; v3 q = onto(air, p, a); float k = ss(ZB + .2f, ZB + 1.3f, p.z); float o = 0; if (k < 1) o += (1 - k) * (rockOut(q, e) - .15f); if (k > 0) o += k * (ribs(q, rb, cr, ch) - .15f); put(h, (a - o) * (k > 0 ? .55f : .66f), in ? LUNG : ROCK); } (void)l;
    // crystal thick on the rim
    for (int i = 0; i < 13; i++) { float t = -2.7f + .46f * i, R = .90f; if (sinf(t) < -.75f) continue; v3 c = V(BX + cosf(t) * 3.9f * R, BY + sinf(t) * 3.7f * R, ZB - .25f + .3f * h1(i, 4)); if (c.y < 0) continue; v3 q = p - c; if (len(q) > 1.1f) { put(h, len(q) - .85f, SULPH); continue; } v3 u = nrm(V(-cosf(t), -sinf(t), -.9f)); v3 sx = nrm(cross(u, V(0, 0, 1))), sz = cross(sx, u); put(h, crystals(V(dot(q, sx), dot(q, u), dot(q, sz)), .34f + .28f * h1(i, 5), i + 3), SULPH); }
    { int b; put(h, timb(p, b), OAK); }
    // the fire at the end of the pocket, and what gutters along its floor
    { float ht, f = fire(p - V(7.0f, .05f, 22.4f), 1.25f, .5f, 3.1f, 9, 3.3f, ht); f = fminf(f, fire(p - V(LX - 2.5f, -.35f, 16.2f), .55f, .3f, 1.5f, 5, 1.1f, ht)); f = fminf(f, fire(p - V(LX + 2.6f, -.35f, 15.9f), .5f, .3f, 1.3f, 5, 6.1f, ht)); put(h, f, FLAME); }
    if (p.y > .9f) put(h, p.y - .6f, FLOOR); else if (p.z < ZB + 1.f) { float n = .05f * ns(V(p.x * .8f, 1, p.z * .8f)) + .03f * ns(V(p.x * 2.6f, 2, p.z * 2.6f)) + (PX < .03f ? .018f * ns(V(p.x * 11, 3, p.z * 11)) : 0) + .26f * ss(1.4f, .2f, gal(p)) * ss(-.5f, .8f, breach(p)); Vo v = voro(V(p.x * 1.9f, 1, p.z * 1.9f)); if (v.r > .86f - .35f * ss(3.f, .5f, fabsf(p.x - 3.4f))) n += .22f * sqrtf(fmaxf(0, .17f - v.a * v.a)) * 1.6f; put(h, (p.y - n + .03f) * .7f, FLOOR); }
  }
  if (VIS & 2) { const int M = 1000; float al; int pt;
    { float r = fmaxf(p.y - 3.2f, fmaxf(p.z - 12.2f, 7.2f - p.z)); if (r < .4f) put(h, rails(p), M + IRON); else put(h, r - .1f, M + IRON); if (p.y < .5f && p.x < 1.1f) { float u = (p.x + 9.8f) / 7.3f, zz = 7.9f + .8f * u + .31f; float s = (fr(p.x / .66f) - .5f) * .66f; put(h, box(V(s, p.y - .02f, p.z - zz - .06f * sinf(floorf(p.x / .66f) * 9)), V(.085f, .045f, .55f), .015f) * .9f, M + OAK); } }
    // the lamp on its nail, the board that says what everybody knew, the last tub
    { v3 q = p - V(-3.52f, 3.15f, 9.42f); if (len(q) < .6f) { float d = lantern(q * .8f, pt) * 1.2f; put(h, d * .9f, M + (pt == 1 ? HORN : IRON)); put(h, cone(q, V(0, .02f, .16f), V(0, .02f, -.03f), .010f, .009f), M + IRON); } else put(h, len(q) - .4f, M + IRON); }
    { v3 q = rotZ(p - V(-5.3f, 3.35f, 9.55f), .07f); put(h, box(q, V(.62f, .33f, .022f), .008f) + .004f * ss(.02f, .0f, fabsf(fr(q.y / .22f + .5f) - .5f) * .22f), M + BOARD); for (float x : {-.5f, .5f}) put(h, chain(p, V(-5.3f + x, 4.8f, 9.6f), V(-5.3f + x, 3.63f - .07f * x, 9.56f), .04f, .008f, 0), M + IRON); }
    { v3 q = p - V(-5.6f, .10f, 8.7f); float bd = len(q - V(0, .6f, 0)) - 1.1f; if (bd > .3f) put(h, bd, M + OAK); else { q = rotY(q, .11f); float w = .36f + .10f * q.y, l = .62f + .06f * q.y; float o = fmaxf(fmaxf(fabsf(q.z) - w, fabsf(q.x) - l), fabsf(q.y - .62f) - .36f), in = fmaxf(fmaxf(fabsf(q.z) - w + .05f, fabsf(q.x) - l + .05f), .34f - q.y); put(h, fmaxf(o, -in) * .9f, M + OAK); for (float x : {-.38f, .38f}) { put(h, fmaxf(fmaxf(fabsf(fabsf(q.z) - w - .008f) - .012f, fabsf(q.x - x) - .035f), fabsf(q.y - .62f) - .37f), M + IRON); for (float z : {-.30f, .30f}) { v3 k = q - V(x, .16f, z); put(h, fmaxf(len2(k.x, k.y) - .15f, fabsf(k.z) - .03f), M + IRON); } } float ore = fmaxf(ell(q - V(0, .86f, 0), V(.60f, .28f, .40f)) + .10f * (voro(q * 6.f).a - .5f), .5f - q.y); put(h, ore * .6f, M + ORE); } }
    (void)al;
  }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .4f - .25f * p.z, p.y * .7f, p.z * .3f), 4); if (p.z > ZB) { k = .10f * sat(.35f + 1.6f * n); return mix3(V(.80f, .34f, .10f), V(1.0f, .74f, .36f), ss(14.f, 22.f, p.z)); } float r = len2(p.x - BX, p.y - 5.2f); k = .60f * ss(4.6f, 6.0f, p.y + 1.6f * n) * sat(.6f + n) * ss(6.f, 1.f, r) + .010f; return mix3(V(.16f, .12f, .07f), V(.80f, .40f, .14f), ss(3.f, .5f, r) * ss(8.5f, 12.f, p.z)); }
static const Lamp LAMPS[] = {
  {{6.6f, 2.1f, 20.4f}, {1.f, .68f, .32f}, 26.f, 21, 1},                           // the fire in the pocket
  {{LX - .4f, 2.4f, 14.6f}, {1.f, .54f, .22f}, 2.0f, 11, 1},                     // what its walls give back
  {{-3.5f, 2.75f, 9.0f}, {1.f, .74f, .42f}, 3.4f, 7.f, 1},
  {{-1.f, 2.4f, 3.0f}, {.74f, .68f, .58f}, .95f, 13, 0},
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n1 = ns(p * 1.1f), n2 = fbm(p * 4.f, 3);
  switch (s.id) {
    case ROCK: { v3 q = id0 >= 2000 ? p * 1.6f : onto(air, p, air(p)); Bed b = strata(q, BEDS, .12f); v3 c = mix3(hex(0x4c4132), hex(0x7c6b50), h1(b.i, 5)); c = mix3(c, hex(0x6a4a30), .6f * ss(-.1f, .6f, n1 + .5f * (h1(b.i, 9) - .5f))); s.al = c * (1 + .24f * n2) * (.86f + .28f * b.h); s.ln = .75f * ss(.020f, .006f, b.edge); float su = ss(.10f, .0f, b.edge) * ss(.05f, .5f, ns(p * .9f + V(4, 0, 0))) + .8f * ss(1.2f, .3f, breach(p)) * (p.z > ZB - 1.4f) * ss(-.3f, .3f, ns(p * 2.f)) * (id0 < 1000); s.al = mix3(s.al, mix3(hex(0xa8902c), hex(0xd2be4c), .5f + .5f * ns(p * 9.f)), .8f * sat(su));
      if (id0 < 1000 && p.x < -.9f && p.x > -2.9f && p.y > 1.2f && p.y < 2.7f && p.z > 11) { float r = floorf(p.y / .34f), u = p.x * 1.f, g = fr(u / .085f), fv = fr(u / .47f); float m = fabsf(g - .5f), y = fabsf(fr(p.y / .34f) - .5f); if (y < .34f && fv > .1f) s.ln = fmaxf(s.ln, .7f * ss(.20f, .08f, m) * (h1((int)r, (int)floorf(u / .47f)) > .15f)); }   // five and five and five, and then no more
      s.wet = .3f; s.gl = 18; break; }
    case LUNG: { float rb, cr, ch; v3 q = onto(air, p, air(p)); ribs(q, rb, cr, ch); float dp = ss(16.4f, 21.f, p.z); v3 c = mix3(hex(0x5e2416), hex(0xa04c2a), .5f + .6f * n2); c = mix3(c, hex(0xb8865a), .7f * rb); c = mix3(c, hex(0x2e100c), .6f * cr); c = mix3(c, hex(0x1a1310), .88f * ch); s.al = c * (1 + .2f * n1); float v = fabsf(fbm(p * 1.4f + V(2, 5, 1), 3)); s.ln = .5f * ss(.030f, .008f, v) * (1 - rb) * (1 - ch); s.gv = mix3(V(.055f, .011f, .004f), V(1.10f, .52f, .14f), dp * dp) * (1.f - .6f * rb) * (1 - .7f * cr) * (.55f + .5f * sat(n1 + .4f)) * (1 - .9f * ch); if (ch > .5f && s.px < .05f) { Vo w = voro(p * 3.4f); float g = ss(.06f, .02f, w.b - w.a) * ss(.0f, .4f, ns(p * 1.1f)); s.gv = s.gv + V(.9f, .30f, .05f) * g; } s.wet = 1 - .8f * ch; s.gl = 26; break; }
    case FLOOR: { Vo v = voro(V(p.x * 1.9f, 1, p.z * 1.9f)); s.al = mix3(hex(0x3a3128), hex(0x625340), .5f + .6f * n2) * (v.a < .4f ? 1.2f : 1.f); float su = ss(.35f, .7f, ns(V(p.x * .8f, 6, p.z * .8f))); s.al = mix3(s.al, hex(0xb09a34), .6f * su); s.wet = .5f * ss(.1f, .5f, ns(V(p.x * .6f, 9, p.z * .6f))); s.gl = 24; break; }
    case OAK: { int b = -1; if (id0 < 1000) timb(p, b); bool up = b >= 0 ? fabsf(T[b].b.y - T[b].a.y) > 1.8f : id0 >= 2000; woodSurf(s, up ? p.y : p.x, up ? p.x + p.z : p.y + p.z, hex(0x43351f), hex(0x715a3a), 0); float ch = ss(-4.f, 1.f, p.x + 2.f * ns(p * .8f)) * (id0 < 1000); s.al = mix3(s.al, hex(0x1b1614), .85f * ch); if (ch > .8f && s.px < .02f) { Vo v = voro(p * 6.f); float g = ss(.07f, .02f, v.b - v.a) * ss(.1f, .5f, ns(p * 1.3f + V(b, 0, 0))); if (g > .5f) { s.al = hex(0xf08024); s.em = V(.02f, .02f, .02f); } } break; }
    case IRON: blackIron(s, .8f); break;
    case SULPH: s.al = mix3(hex(0xa88c24), hex(0xead860), sat(.5f + .5f * ns(p * 9.f) + .3f * s.n.y)); s.wet = .9f; s.gl = 20; break;
    case FLAME: flameSurf(s, sat(p.z > 21 ? p.y / 4.8f : (p.y + .4f) / 2.f)); break;
    case HORN: s.al = hex(0xffd382); s.em = V(.05f, .05f, .05f); break;
    case BOARD: { woodSurf(s, p.x, p.y, hex(0x6a5a40), hex(0x8e7c5a), .22f); v3 q = rotZ(p - V(-5.3f, 3.35f, 9.55f), .07f); float f = fminf(tongue(V(q.x - .33f, q.y + .15f, 0), .30f, .075f, 2), tongue(V(q.x - .28f, q.y + .15f, 0), .19f, .05f, 4)); if (f < .002f) s.al = hex(0x2a201a); float wb = .006f * ns(V(q.x * 40, q.y * 40, 1)); v3 e = V(q.x - .33f, q.y, 0); float k = fminf(cone(e, V(-.19f, -.20f, 0), V(.19f, .21f, 0), .020f, .012f), cone(e, V(-.18f, .20f, 0), V(.20f, -.19f, 0), .015f, .021f)) + wb; if (k < 0) s.al = hex(0x7a2c1c);   // a flame, struck out with two strokes of raddle
      if (q.x < .06f && q.x > -.54f && fabsf(q.y) < .26f && !(q.y < -.14f && q.x > -.20f) && script(q.x + 3, q.y + .26f, .135f, 5) + .5f * wb < 0) s.al = mix3(s.al, hex(0x2a201a), .85f); break; }
    case ORE: s.al = mix3(hex(0x6a5a34), hex(0xccb448), ss(-.1f, .4f, ns(p * 8.f))); s.wet = .4f; break;
  }
  s.id = id0; }
#include "main.h"
