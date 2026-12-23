// World I, the Drowned Kingdom: THE BELFRY (boss room, the Bell Below). Rebuilt in real space, 2026-12-22.
// The foot of the cathedral's round bell tower. Every ringing floor above has fallen; the joists' stumps still stand out of the wall,
// one great beam is left across, and the bell wheel hangs from it by its iron. Hard cold light comes through the louvred bell
// openings high on the left, cut into sheets by the boards, crosses the tower and strikes the floor. High in the far wall is the torn
// absence the Bell came out of. Its toll has pressed rings into the silt where it stands.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, TIMBER, FLOOR, SILT, ROPE, SALLY, IRON, BRONZE, KELP, VOIDID, LOUV, PIER, SKY, BOARD };
#define WATER_ID 2
#define SKY_ID 14
#define NEARZ 2.4f
#define STEP .7f
#define FARZ 26.f
#define GBOX -8.4f, 11.f, -.4f, 11.6f, 2.6f, 19.4f
#define GCELL .06f
#define SUN_DIR V(-.80f, .72f, .30f)
#define SUN_TOP 40.f
#define SUN_SOFT 90.f
#define SHAFT_SOFT 80.f
#define SHAFT 1
#define SHAFT_Z0 5.f
#define SHAFT_Z1 17.5f
static const float CXX = 1.2f, CZ = 9.6f, TR = 8.5f;                          // the tower's middle and radius
struct Tb { v3 a, b; float w, h, sa, sb; };
static const Tb BEAMS[] = {
  {{-7.6f, 5.15f, 13.4f}, {9.6f, 5.0f, 12.2f}, .42f, .46f, 0, 0},              // the great beam, wall to wall
  {{-7.6f, 4.35f, 8.3f}, {-3.55f, 4.25f, 7.9f}, .30f, .36f, 0, 1.4f}, {{-7.9f, 3.25f, 9.6f}, {-4.35f, 3.05f, 9.5f}, .30f, .34f, 0, 1.6f}, {{-6.9f, 4.6f, 11.6f}, {-4.4f, 4.6f, 11.3f}, .28f, .34f, 0, 1.2f},
  {{9.4f, 4.7f, 10.4f}, {6.1f, 4.75f, 10.0f}, .32f, .38f, 0, 1.5f}, {{9.6f, 3.5f, 8.6f}, {7.0f, 3.35f, 8.7f}, .28f, .32f, 0, 1.3f}, {{8.6f, 4.0f, 13.6f}, {6.4f, 3.95f, 13.1f}, .28f, .32f, 0, 1.2f},
  {{6.9f, 5.0f, 12.3f}, {8.3f, 2.9f, 12.9f}, .20f, .22f, .8f, 0},               // a strut that slid down against the wall
  // the heap: the ringing floor, come down. Each lies on the one before it
  {{-5.6f, .17f, 9.3f}, {-1.3f, .17f, 8.5f}, .32f, .34f, 1.2f, 0}, {{-3.9f, .16f, 10.4f}, {.75f, .15f, 9.25f}, .30f, .30f, 0, 1.5f}, {{-3.3f, .52f, 8.3f}, {-2.3f, .47f, 11.1f}, .28f, .30f, 0, 1.0f},
  {{-4.7f, .30f, 8.4f}, {-.6f, 1.02f, 9.6f}, .26f, .30f, 0, 1.7f}, {{-1.9f, .12f, 8.0f}, {1.55f, .11f, 8.75f}, .24f, .22f, 1.4f, 0}, {{-1.2f, .14f, 10.2f}, {.2f, .72f, 8.7f}, .22f, .22f, 0, 1.3f} };
static const Tb BOARDS[] = {{{-4.9f, .62f, 9.0f}, {-3.0f, .70f, 9.9f}, .30f, .045f, .5f, .8f}, {{-2.9f, .74f, 9.2f}, {-1.1f, .60f, 8.7f}, .28f, .045f, .8f, .4f}, {{-.7f, .05f, 7.7f}, {.6f, .05f, 7.9f}, .26f, .045f, .7f, .7f}, {{-6.1f, .04f, 8.2f}, {-4.8f, .09f, 7.7f}, .28f, .045f, .4f, .9f}, {{.9f, .05f, 10.2f}, {2.3f, .05f, 10.6f}, .28f, .045f, .9f, .5f}};
static const struct { float x, z, y0, y1; int sally; } ROPES[] = {{-2.55f, 12.9f, 5.0f, 2.35f, 1}, {-1.1f, 12.8f, 5.0f, 3.5f, 0}, {.15f, 12.75f, 5.0f, 1.7f, 1}, {3.6f, 12.55f, 4.9f, 3.0f, 1}, {4.7f, 12.5f, 4.9f, 3.9f, 0}, {6.35f, 10.0f, 4.6f, 2.5f, 0}, {-4.0f, 7.95f, 4.1f, 2.6f, 0}};
static void setup() {}
struct OP { float a, y, hw, h; };                                              // bell openings: angle round the wall (0 = straight ahead, + right), sill height, half width, height to spring
static const OP OPS[] = {{-1.36f, 4.05f, .60f, 2.6f}, {-.98f, 4.45f, .62f, 2.6f}, {-.60f, 4.75f, .60f, 2.6f}, {-1.80f, 4.2f, .6f, 2.6f}, {-1.62f, 8.1f, .62f, 2.0f}, {-1.2f, 8.1f, .62f, 2.0f}, {-2.05f, 8.1f, .62f, 2.0f}, {-.8f, 8.1f, .62f, 2.f}};
static Block nearStone(v3 p, float ar) { return p.y < 1.55f ? ashlar(p.z + fmaxf(ar, 0), p.y, .42f, .6f, .8f, 3) : voussoir(atan2f(p.y - 1.55f, .55f - p.x), clampf(ar, 0, 1) + .03f, .62f, 3.6f, .8f, 3); }
static float tower(v3 p) { return TR - len2(p.x - CXX, p.z - CZ); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float w = fmaxf(p.x + 2.72f, fmaxf(fabsf(p.z - 3.6f) - .42f, -9.f)); float dr = archPointed(p.z - 0, 9, 1, 1); (void)dr;   // the door we came through: its jamb and the spring of its arch
    float ar = archRound(p.x - .55f, p.y, 3.45f, 1.55f); w = fmaxf(-ar, fabsf(p.z - 3.6f) - .22f); if (p.x > 1.9f) w = 9; if (w > .25f) put(h, w - .12f, M + PIER); else { Block b = nearStone(p, ar); float sh; put(h, (w - b.out - (p.y < 1.4f ? crust(p, .8f * ss(1.2f, .4f, p.y) * patchy(p), sh) : 0)) * .9f, M + PIER); }
    float al; put(h, timber(p, V(3.6f, 3.0f, 3.9f), V(1.9f, 2.82f, 3.6f), .22f, .25f, 0, 1.4f, 3, al) * .9f, M + TIMBER); put(h, weed(p, V(2.25f, 2.75f, 3.6f), .55f, .035f, 2), M + KELP); put(h, weed(p, V(2.5f, 2.78f, 3.66f), .35f, .03f, 5), M + KELP); put(h, cone(p, V(-1.62f, 3.6f, 3.6f), V(-1.60f, 1.92f, 3.62f), .016f, .016f) - .004f * sinf(p.y * 160 + 9 * atan2f(p.x + 1.61f, p.z - 3.6f) / 6.28f), M + ROPE);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    float a = tower(p); if (a < -1.6f) put(h, -a - 1.2f, WALL); else if (a > .5f) put(h, a - .32f, WALL); else { float an = atan2f(p.x - CXX, p.z - CZ), u = an * TR; Block b = ashlar(u, p.y, .56f, .95f, .85f, 21); v3 q = V(u, p.y, 1); float out = stoneOut(b, q, p.y, 2.0f, .55f) + .11f * ss(.66f, .60f, p.y) + .08f * expf(-sq((p.y - 3.72f) / .07f)); float d = fmaxf(a - out, -(a + 1.0f));
      for (auto &o : OPS) if (fabsf(an - o.a) < .16f && p.y > o.y - .4f) { const int oi = (int)(&o - OPS); float x = (an - o.a) * TR, f = archPointed(x, p.y - o.y, o.hw, o.h, 1.1f); if (p.y < o.y) f = fmaxf(f, o.y - p.y); d = smax(d, -f, .04f); put(h, fmaxf(fabsf(f - .13f) - .12f, fabsf(a) - .07f) * .95f, PIER);
          if (a < .05f && a > -.9f) { float su = (p.y + a * .85f) / .46f, sl = fr(su) - .5f; if (h1((int)floorf(su), oi, 7) < (oi == 1 ? .62f : oi > 3 ? .7f : .15f)) sl = .5f; float bd = fmaxf(fmaxf(fabsf(sl) * .46f * .76f - .020f, fabsf(a + .42f) - .22f), f - .02f); put(h, bd * .9f, LOUV); } }
      // the pockets where the ringing floor's joists went in, a rotten stub left in one or two; on the right the ringers' board and a saint's niche
      if (an > -.45f && p.y < 3.4f && p.y > 2.5f) { float c = an * TR / 1.45f, sx = (fr(c) - .5f) * 1.45f, hh = h1((int)floorf(c), 77); float so = fmaxf(fabsf(sx) - .17f, fabsf(p.y - 2.98f) - .19f); if (hh > .12f) d = smax(d, -fmaxf(so, -a - .42f), .02f); if (hh > .72f) put(h, fmaxf(fmaxf(fabsf(sx) - .14f, fabsf(p.y - 2.98f) - .15f), a - .10f - .22f * fr(p.y * 9 + sx * 7)) * .7f, TIMBER); }
      if (an > .62f && an < .92f && p.y > 1.2f && p.y < 2.7f) { float x = (an - .77f) * TR, y = p.y - 1.98f; float bd = fr(x / .24f), b = fmaxf(fmaxf(fabsf(x) - .92f, fabsf(y) - .50f), fabsf(a - .06f) - .025f + .006f * ss(.06f, .02f, fminf(bd, 1 - bd))); put(h, b * .9f, BOARD); float fr2 = fmaxf(fmaxf(fabsf(fmaxf(fabsf(x) - .92f, fabsf(y) - .50f) + .02f) - .045f, fabsf(a - .08f) - .05f), -9); put(h, fr2 * .9f, TIMBER); }
      if (an > 1.0f && an < 1.32f && p.y > .9f) { float x = (an - 1.16f) * TR, o = archPointed(x, p.y - 1.5f, .38f, .85f, 1.f); if (p.y < 1.5f) o = 1.5f - p.y; d = smax(d, -fmaxf(o, -a - .45f), .03f); put(h, fmaxf(fabsf(o - .09f) - .08f, fabsf(a) - .08f) * .9f, PIER); float ca = cosf(1.16f), sa = sinf(1.16f); v3 c = V(CXX + sa * (TR + .16f), 1.5f, CZ + ca * (TR + .16f)), w = p - c; v3 q = V(w.x * ca - w.z * sa, w.y, w.x * sa + w.z * ca) * (1 / .62f); if (len(q - V(0, .9f, 0)) < 1.6f) put(h, saint(q, 5) * .62f, PIER); }
      // the absence: torn through the wall behind the great beam
      if (p.z > 14) { float t = tear((an - .30f) * TR, p.y - 5.0f, 2.0f, 1.05f, 6); if (t < .6f) { d = fmaxf(d, -t); put(h, fmaxf(t - .25f, a + .55f), VOIDID); } }
      put(h, d * .9f, WALL); }
    for (int i = 0; i < (int)(sizeof(BEAMS) / sizeof(Tb)); i++) { const Tb &t = BEAMS[i]; v3 m = (t.a + t.b) * .5f; float L = len(t.b - t.a) * .5f, far = cone(p, t.a, t.b, .3f, .3f); (void)m; (void)L; if (far > .3f) put(h, far - .05f, TIMBER); else { float al; put(h, timber(p, t.a, t.b, t.w, t.h, t.sa, t.sb, i * 1.3f, al) * .9f, TIMBER); } }
    for (int i = 0; i < 5; i++) { const Tb &t = BOARDS[i]; float far = cone(p, t.a, t.b, .2f, .2f); if (far > .3f) put(h, far - .05f, TIMBER); else { float al; put(h, timber(p, t.a, t.b, t.w, t.h, t.sa * 3, t.sb * 3, i * 2.3f, al) * .8f, TIMBER); } }
    // the bell wheel, hung by an iron strap from the great beam and turned a little to us
    { v3 c = V(1.55f, 3.52f, 12.15f), q = p - c; float B = len(q) - 1.6f; if (B > .3f) put(h, B, TIMBER); else { q = rotZ(rotY(q, -.55f), .12f); float r = len2(q.x, q.y), a = atan2f(q.y, q.x), rim = fmaxf(fabsf(r - 1.32f) - .075f, fabsf(q.z) - .085f); rim = fmaxf(rim, -(fmaxf(1.36f - r, fabsf(q.z) - .05f)));   // the rope's groove
        float g = fr(a * 8 / 6.28318f) - .5f, sp = r * sinf(fabsf(g) * 6.28318f / 8); float d = fminf(rim, fmaxf(fmaxf(sp - .042f, fabsf(q.z) - .032f), fmaxf(r - 1.3f, .1f - r))); d = fminf(d, fmaxf(fabsf(q.x) - .085f, fmaxf(fabsf(q.y) - 1.3f, fabsf(q.z) - .06f))); if (a > -2.35f && a < -1.75f && r > .8f) d = fmaxf(d, .16f - fabsf(a + 2.05f) * r * 0 - 0) + .0f, d = 9; put(h, d * .85f, TIMBER); put(h, fmaxf(r - .13f, fabsf(q.z) - .10f), IRON); }
      put(h, fminf(box(p - V(1.43f, 4.98f, 12.42f), V(.045f, .34f, .045f), .01f), cone(p, V(1.43f, 5.3f, 12.45f), V(1.43f, 4.72f, 12.2f), .03f, .03f)), IRON); }
    for (auto &r : ROPES) { float b = len2(p.x - r.x, p.z - r.z) - .15f; if (b > .15f) { put(h, b, ROPE); continue; } float sw = .05f * sinf(p.y * 1.1f + r.x), x = p.x - r.x - sw * (5 - p.y) * .3f, z = p.z - r.z; put(h, fmaxf(len2(x, z) - .019f - .003f * sinf(p.y * 90 + atan2f(z, x)), fmaxf(p.y - r.y0, r.y1 - p.y)) * .9f, ROPE); if (r.sally) { float yc = r.y1 + .75f; put(h, ell(V(x, p.y - yc, z), V(.062f, .55f, .062f)) - .008f * ns(p * 40.f), SALLY); } float fray = ell(V(x, p.y - r.y1, z), V(.035f, .09f, .035f)); put(h, fray, ROPE); }
    // a ladder still stands against the beam
    { v3 a0 = V(-3.75f, 0, 10.7f), a1 = V(-3.35f, 5.2f, 12.7f), of = V(.44f, 0, -.05f); float d = fminf(cone(p, a0, a1, .034f, .03f), cone(p, a0 + of, a1 + of * .85f, .034f, .03f)); for (int i = 1; i < 15; i++) { if (i == 5 || i == 9 || i == 10) continue; float t = i / 15.f; v3 q = a0 + (a1 - a0) * t; if (fabsf(p.y - q.y) < .3f) d = fminf(d, cone(p, q, q + of * (1 - .15f * t), .018f, .018f)); } put(h, d, TIMBER); }
    if (p.y > .75f) put(h, p.y - .45f, FLOOR); else { Block f = paving(p.x, p.z, .9f, 1.2f, .8f, 9); float o = p.y < .15f ? f.out : 0, rr = len2(p.x - 2.15f, p.z - 6.3f); float ring = .016f * sinf(rr * 5.2f) * ss(1.2f, 2.f, rr) * ss(6.f, 3.4f, rr), silt = .09f * ss(.25f, .8f, ns(V(p.x * .45f, 7, p.z * .45f)) + .6f * ss(4.2f, 2.4f, rr) + .6f * ss(1.6f, .4f, a)) + ring + .010f * ns(V(p.x * 3, 1, p.z * 3)) - .034f; put(h, (p.y - o) * .9f, FLOOR); put(h, (p.y - silt) * .9f, SILT); put(h, p.y + .013f - (PX < .05f ? .001f * ns(V(p.x * 2, 0, p.z * 4)) : 0), WATER); }
    for (int i = 0; i < 6; i++) { static const float K[6][4] = {{-4.1f, 4.1f, 7.85f, 1.1f}, {-4.9f, 2.95f, 9.4f, .9f}, {-1.9f, 4.85f, 12.9f, 1.3f}, {6.7f, 4.6f, 9.95f, 1.5f}, {2.7f, 4.8f, 12.5f, .8f}, {-5.6f, 4.1f, 8.0f, 1.8f}}; float b = len2(p.x - K[i][0], p.z - K[i][2]) - .3f; if (b > .15f) put(h, b, KELP); else put(h, weed(p, V(K[i][0], K[i][1], K[i][2]), K[i][3], .06f, i * 2 + 1), KELP); } }
  if (VIS & 2) { const int M = 1000;   // the treble bell, fallen with the floor, on its side in the wreck
    v3 q = p - V(-4.0f, .47f, 7.75f); if (len(q) > .9f) put(h, len(q) - .75f, M + BRONZE); else { q = rotZ(rotY(q, .62f), -1.12f); float y = q.y + .35f, r = len2(q.x, q.z), t = sat(y / .66f), R = .43f - .20f * ss(0, .45f, t) - .03f * t - .12f * ss(.85f, 1.02f, t); R += .012f * expf(-sq((t - .16f) / .02f)) + .010f * expf(-sq((t - .72f) / .015f)) + .010f * expf(-sq((t - .77f) / .015f)); float o = fmaxf(fmaxf(r - R, -y), y - .66f), in = fmaxf(r - R + .045f, y - .60f); float d = fmaxf(o, -in); d = fminf(d, fmaxf(len2(fabsf(q.x) - .07f, y - .72f) - .075f, fabsf(q.z) - .035f)); d = fminf(d, cone(q, V(0, .24f, 0), V(.10f, -.40f, .04f), .022f, .03f)); d = fminf(d, len(q - V(.10f, -.40f, .04f)) - .065f); put(h, d * .75f, M + BRONZE); } }
  return h; }
static float shaftat(v3 p) { return tower(p) > .1f && p.y > 0 ? 1 : 0; }
static const Lamp LAMPS[] = {
  {{1.2f, 1.0f, 10.8f}, {.72f, .84f, .86f}, 1.5f, 14, 1},       // thrown up off the lit floor
  {{-4.2f, 6.0f, 13.5f}, {.60f, .78f, .84f}, 1.8f, 10, 1},      // round the bell openings
  {{-.4f, 4.6f, 3.4f}, {.74f, .72f, .68f}, .8f, 16, 0},         // behind us
};
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 c0 = hex(0x515e5e), c1 = hex(0x7c8279), cw = hex(0x7b6a52);
  if (s.id == WALL) { float u = atan2f(p.x - CXX, p.z - CZ) * TR; stoneSurf(s, ashlar(u, p.y, .56f, .95f, .85f, 21), V(u, p.y, 1), c0, c1, cw, 2.0f, .55f, 2.3f); }
  else if (s.id == SKY) { s.al = mix3(hex(0xa9c9cc), hex(0xdff0ee), sat(-s.v.y * 2)); }
  else if (s.id == PIER) { if (id0 >= 2000) { float ar = archRound(p.x - .55f, p.y, 3.45f, 1.55f); stoneSurf(s, nearStone(p, ar), p, c0, c1, cw, 1.4f, .7f, -9); } else { Block b = {0, 9, .8f, .3f, 0, 0}; stoneSurf(s, b, p, c0, c1, cw, 0, 0, -9); float j = fr(p.y * 2.2f); s.ln = .6f * ss(.02f, .008f, fminf(j, 1 - j)); } }
  else if (s.id == TIMBER) { float al = 0, d = 9; v3 q = p; float ac = p.y; for (auto &t : BEAMS) { float a, k = timber(p, t.a, t.b, t.w, t.h, t.sa, t.sb, 0, a); if (k < d) { d = k; al = a; v3 dir = nrm(t.b - t.a), sd = nrm(cross(V(0, 1, 0), dir)); ac = dot(p - t.a, sd) + dot(p - t.a, cross(dir, sd)); } } (void)q; if (d > .1f) { al = p.x + p.z; ac = len2(p.x - 1.55f, p.y - 3.52f); } woodSurf(s, al, ac, hex(0x4a3b2e), hex(0x6b5743), 0); s.al = mix3(s.al, hex(0x3b4a40), .45f * ss(.1f, .8f, s.n.y) * ss(-.3f, .3f, ns(p * 2))); }
  else if (s.id == BOARD) { float x = (atan2f(p.x - CXX, p.z - CZ) - .77f) * TR, y = p.y - 1.98f; woodSurf(s, y, x, hex(0x4b4a40), hex(0x6c6856), .24f); float ln = fr((y + .5f) / .105f), row = floorf((y + .5f) / .105f), w = ns(V(x * 16, row * 3.1f, 2)), e = .80f - .35f * h1((int)row, 4); if (y > .34f) { if (fabsf(x) < .46f && fabsf(y - .41f) < .035f && ns(V(x * 26, 1, 7)) > -.15f) s.al = hex(0x9a8c5c); } else if (y > -.44f && x > -.80f && x < e * 1.0f && fabsf(ln - .5f) < .20f && w > -.12f) s.al = mix3(s.al, hex(0xa39a78), .75f); }     // peals rung, and by whom
  else if (s.id == LOUV) { woodSurf(s, p.x + p.z, p.y, hex(0x3e4644), hex(0x586058), 0); }
  else if (s.id == FLOOR) { Block f = paving(p.x, p.z, .9f, 1.2f, .8f, 9); stoneSurf(s, f, p, hex(0x4c5a5a), hex(0x6a716a), hex(0x6a604e), -9, 0, -9); s.wet = .7f; s.gl = 26; }
  else if (s.id == SILT) { siltSurf(s); float rr = len2(p.x - 2.15f, p.z - 6.3f), q = fr(rr * 5.2f / 6.28318f - .25f); s.ln = fmaxf(s.ln * .5f, .5f * ss(.05f, .015f, fminf(q, 1 - q)) * ss(1.2f, 2.f, rr) * ss(6.f, 3.4f, rr) * patchy(p)); }
  else if (s.id == ROPE) ropeSurf(s); else if (s.id == SALLY) { float a = fr(p.y * 3.3f + .15f * atan2f(p.x, p.z)); s.al = a < .5f ? hex(0x6e6856) : hex(0x36404e); s.al = s.al * (1 + .2f * ns(p * 40.f)); }
  else if (s.id == IRON) ironSurf(s); else if (s.id == BRONZE) bronzeSurf(s); else if (s.id == KELP) weedSurf(s); else if (s.id == VOIDID) voidSurf(s); else if (s.id == WATER) { s.al = hex(0x0a1218); s.wet = 1; s.gl = 160; }
  s.id = id0; }
#include "main.h"
