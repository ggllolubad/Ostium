// World IX, the Hollow Barrow: THE VAULT OF THE DEAD. Rebuilt in real space, 2026-12-23, from its description.
// A burial vault deep under the mound, seen along its length. Dry-stone walls rise straight to head height and hold the dead in two tiers
// of niches, each in its grave linen; above them every course steps inward over the last until great capstones close the roof. In the
// middle the rot witch's slab, with someone on it under a sheet, her bowls of salts, her herbs on a cord; over it one tallow lamp on a
// chain, the only light. Mould furs everything it can reach. A grave worm has come up through the flags and left its heap of earth.
#include "barrow_things.h"
enum { WALL = 1, CAPS_, FLOOR, LINEN, SLABM, IRON, FLAME, WAX, HERB, BOWL, SALT, EARTH, SKULLM, BONEM, ROOTM, CAPM, CAPT, ICE, CORD, DARKM };
#define NEARZ 2.6f
#define MIDRECT 380, 60, 1050, 430
#define FARZ 24.f
#define STEP .66f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 8.f
#define SUN_SOFT 8.f
#define GBOX -6.4f, 6.4f, -.8f, 5.6f, 2.8f, 17.4f
#define GCELL .06f
static const float XW = 5.0f, SPR = 2.0f, TOP = 4.75f, ZB = 15.8f, CS = .20f;       // walls, where the corbels begin, the capstones, the end; a course
static void setup() {}
static float corb(float y) { int k = (int)floorf(fmaxf(0, y - SPR) / CS + .0f); float n = (TOP - SPR) / CS; float t = k / n; return y < SPR ? 0 : .06f + 2.55f * t * (.55f + .45f * t) + .035f * (h1(k, 3) - .5f); }          // how far this course leans in over the floor
struct WS { float a, u; int k; };
static WS wall(v3 p) { float in = corb(p.y), L = XW - in - fabsf(p.x), E = ZB - in * .55f - p.z; if (E < L) return {E, p.x, 2}; return {L, p.z, p.x < 0 ? 0 : 1}; }
static float niche(v3 p, const WS &w, int &b, int &t, float &u, float &v) { float c = (w.k == 2 ? p.x + 1.1f : p.z - 4.35f) / 2.35f; b = (int)floorf(c); u = (c - b - .5f) * 2.35f; float y = p.y - .22f; t = y < .84f ? 0 : 1; v = y - t * .84f; float hw = .95f + .05f * h1(b, t, w.k); return fmaxf(archSeg(u, v, hw, .34f + .05f * h1(b, t, 5), .24f), -v); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, the last upright of the passage, frosted. Overhead, its lintel with ice on it. Right, the worm's heap, bones and caps in it
    { v3 q = p - V(-3.36f, -.1f, 3.6f); put(h, slab(q, V(.42f, 1.55f, .36f), 6) * .8f, M + WALL); v3 k = p - V(0, 2.98f, 3.6f); put(h, (box(rotZ(k, .012f), V(4.4f, .26f, .42f), .08f) + .05f * ns(k * V(.9f, 2, 2)) + .015f * ns(k * 6.f)) * .8f, M + WALL); put(h, icicles(p, V(-2.9f, 2.76f, 3.22f), V(3.6f, 2.72f, 3.22f), .11f, .34f, 3), M + ICE); }
    { v3 q = p - V(3.25f, -.30f, 3.6f); float d = ell(q, V(1.25f, .62f, .8f)) - .12f * ns(q * 2.4f) - .035f * ns(q * 7.f) - .015f * ns(q * 17.f); put(h, d * .65f, M + EARTH); v3 k = p - V(2.95f, .20f, 3.25f); put(h, len(k) > .5f ? len(k) - .3f : skull(rotZ(rotY(k, .5f), .25f)), M + SKULLM); put(h, bone(p, V(2.4f, .12f, 3.35f), V(2.75f, .20f, 3.2f), .017f), M + BONEM); put(h, bone(p, V(3.3f, .30f, 3.2f), V(3.62f, .24f, 3.25f), .017f), M + BONEM); float c = caps(p - V(3.45f, .26f, 3.45f), .22f, 4, pt); put(h, c, M + (pt ? CAPT : CAPM)); }
    if (VIS == 4) return h; }
  if (VIS & 1) { WS w = wall(p); int b, t, pt; float u, v;
    if (w.a > .7f) put(h, w.a - .45f, WALL); else { Block k = p.y > SPR ? ashlar(w.u, p.y, CS, .62f, .9f, 9 + w.k) : ashlar(w.u, p.y, .15f, .48f, .95f, 5 + w.k); float d = w.a - k.out * 1.1f; float n = 9; if (p.y < 2.0f && !(w.k == 2 && fabsf(p.x) > 3.4f)) { n = niche(p, w, b, t, u, v); d = smax(d, -n, .03f); d = fmaxf(d, n < .05f ? -w.a - .62f : -9.f);
        if (n < .1f && w.a < .15f && h1(b, t, w.k + 7) > .12f) { float din = -w.a - .32f; put(h, fmaxf(shrouded(V(h1(b, t, 3) > .5f ? u * .98f : -u * .98f, v, din), b * 3 + t), n - .02f), LINEN); } } put(h, d * .72f, WALL); }
    // the next course up juts out over this one: its underside has to be there for a ray that climbs towards it, or it is only noticed from within
    if (p.y > SPR - CS && p.y < TOP) { float yb = SPR + CS * (floorf((p.y - SPR) / CS) + 1), in = corb(yb + .5f * CS), L = XW - in - fabsf(p.x), E = ZB - in * .55f - p.z; float a = fminf(L, E) + .012f, y = yb - p.y; put(h, a > 0 && y > 0 ? len2(a, y) : fmaxf(a, y), WALL); }
    // capstones: great slabs laid across, no two alike
    { float d = TOP - p.y; if (d > .8f) put(h, d - .45f, CAPS_); else { float c = p.z / 1.35f + .14f * sinf(p.z * 1.7f), f = fr(c); int i = (int)floorf(c); float o = .10f * (h1(i, 3) - .5f) + .05f * ns(V(p.x * 1.3f, i, p.z * 1.6f)) - .13f * ss(.07f, .0f, fminf(f, 1 - f)) + .06f * h1(i, 4) * (f - .5f); put(h, (d - o) * .8f, CAPS_); } }
    // roots through the roof
    for (int i = 0; i < 3; i++) { float z = 6.4f + 2.9f * i; if (fabsf(p.z - z) > .9f || p.y < 2.9f) { put(h, fmaxf(fabsf(p.z - z) - .5f, 3.2f - p.y) < .25f ? .25f : fmaxf(fabsf(p.z - z) - .5f, 3.2f - p.y), ROOTM); continue; } put(h, roots(p, V(-2.6f, 4.72f, z), V(2.6f, 4.72f, z), .55f, 1.4f, i * 5 + 2), ROOTM); }
    // caps along the wall's foot
    { static const float C[][3] = {{-4.6f, 8.4f, .30f}, {4.55f, 10.6f, .34f}, {-4.5f, 12.8f, .26f}, {4.6f, 7.0f, .22f}}; for (auto &c : C) { float d = caps(p - V(c[0], .02f, c[1]), c[2], (int)(c[0] * 3 + c[1]), pt); put(h, d, pt ? CAPT : CAPM); } }
    // flags, heaved and gone where the worm came up
    if (p.y > .9f) put(h, p.y - .55f, FLOOR); else { Block f = paving(p.x, p.z, .86f, 1.1f, 1.f, 6); float r = len2((p.x - 2.75f) / 1.15f, (p.z - 9.4f) / .8f) + .25f * ns(V(p.x * 1.6f, 3, p.z * 1.6f)); float o = f.out + .16f * ss(1.9f, 1.05f, r) * (f.h2 - .2f); float ea = .06f * ss(.3f, .7f, ns(V(p.x * .7f, 5, p.z * .7f)) + .7f * ss(3.4f, 4.6f, fabsf(p.x))) - .05f; ea = fmaxf(ea, .42f * expf(-sq(r / .95f)) * (1 + .3f * ns(p * 3.f)) - .55f * ss(.55f, .1f, r) - .06f + .02f * ns(p * 9.f)); if (r < .95f) o = -.4f; put(h, (p.y - fmaxf(o, ea)) * .7f, ea > o ? EARTH : FLOOR); }
  }
  if (VIS & 2) { const int M = 1000; int pt;
    // the slab on its two blocks, the one she is working on, the bowls and the needles
    { v3 q = p - V(-.15f, 0, 9.7f); q = rotY(q, .06f); float bd = box(q - V(0, .7f, 0), V(1.3f, .8f, .7f)); if (bd > .3f) put(h, bd, M + SLABM); else { float d = 9; for (float x : {-.72f, .72f}) d = fminf(d, box(q - V(x, .33f, 0), V(.20f, .36f, .36f), .04f) + .03f * ns(q * 4.f)); d = fminf(d, box(rotZ(q - V(0, .78f, 0), .01f), V(1.18f, .10f, .52f), .04f) + .025f * ns(q * 3.f)); put(h, d * .85f, M + SLABM); v3 k = q - V(-.02f, .87f, .02f); float sh = shrouded(k * V(1.04f, .95f, .9f), 3); float dr = fmaxf(fabsf(q.z + .53f + .025f * sinf(q.x * 17 + sinf(q.x * 5))) - .010f, fmaxf(fabsf(q.x) - .95f, fmaxf(q.y - .89f, .46f + .10f * sinf(q.x * 2.2f) - q.y))) * .7f; put(h, smin(sh, dr, .04f), M + LINEN); } }
    { static const float B[][4] = {{.95f, 0, 8.75f, .20f}, {-1.55f, 0, 8.95f, .24f}, {1.45f, 0, 9.2f, .15f}}; for (auto &b : B) { v3 q = p - V(b[0], b[1], b[2]); float R = b[3]; if (len(q) > R * 2.5f) { put(h, len(q) - R * 2, M + BOWL); continue; } float o = ell(q - V(0, R * .8f, 0), V(R, R * .8f, R)); put(h, fmaxf(fmaxf(o, -.022f - o), q.y - R * .8f) * .85f, M + BOWL); put(h, fmaxf(o + .02f, q.y - R * .66f - .05f * ns(q * 9.f)) * .8f, M + SALT); } }
    // the lamp: an iron dish on three chains, tallow in it, one smoking flame
    { v3 c = V(.10f, 2.36f, 9.45f), q = p - c; put(h, chain(p, V(.10f, 4.8f, 9.45f), c + V(0, .48f, 0), .042f, .0085f, 0), M + IRON); if (len(q - V(0, .2f, 0)) > .7f) put(h, len(q - V(0, .2f, 0)) - .5f, M + IRON); else { for (int i = 0; i < 3; i++) { float a = i * 2.094f + .4f; put(h, chain(p, c + V(0, .50f, 0), c + V(cosf(a) * .155f, .04f, sinf(a) * .155f), .026f, .0052f, 0), M + IRON); } float o = ell(q - V(0, .035f, 0), V(.175f, .09f, .175f)); float d = fmaxf(fmaxf(o, -.012f - o), q.y - .045f); d = fminf(d, len2(len2(q.x, q.z) - .172f, q.y - .045f) - .010f); put(h, d * .85f, M + IRON); put(h, fmaxf(len2(q.x, q.z) - .155f, fabsf(q.y - .018f) - .014f), M + WAX); put(h, tongue(q - V(.0f, .03f, -.02f), .24f, .036f, 2.2f), M + FLAME); } (void)pt; }
    // herbs and other things drying on a cord behind her
    { v3 a = V(-2.6f, 2.35f, 11.6f), b = V(2.7f, 2.42f, 11.6f); if (fabsf(p.z - 11.6f) < .8f && p.y > 1.4f && p.y < 2.9f) { put(h, rope(p, a, b, .012f, .16f), M + CORD); for (int i = 0; i < 9; i++) { float t = (i + .6f) / 9.6f; v3 c = a + (b - a) * t; c.y -= 4 * .16f * t * (1 - t); v3 q = p - c; if (fabsf(q.x) > .35f) continue; float l = .30f + .22f * h1(i, 2); float d = 9; if (i % 4 == 2) { d = fmaxf(bone(q, V(0, -.03f, 0), V(.02f, -l, 0), .020f), -9.f); put(h, d, M + BONEM); } else { for (int k = 0; k < 6; k++) { float g = k * 1.05f; d = fminf(d, cone(q, V(0, -.02f, 0), V(cosf(g) * .09f * (1 + .5f * h1(i, k)), -l * (.7f + .4f * h1(i, k, 2)), sinf(g) * .07f), .012f, .026f)); } put(h, (d - .012f * ns(q * 22.f)) * .7f, M + HERB); } } } else put(h, fmaxf(fabsf(p.z - 11.6f) - .5f, fmaxf(1.7f - p.y, p.y - 2.6f)) < .25f ? .25f : fmaxf(fabsf(p.z - 11.6f) - .5f, fmaxf(1.7f - p.y, p.y - 2.6f)), M + CORD); }
    { v3 q = p - V(.35f, .04f, 7.9f); put(h, len(q) > .5f ? len(q) - .3f : skull(rotY(q, -.6f)), M + SKULLM); }
  }
  return h; }
static const Lamp LAMPS[] = {
  {{.10f, 2.62f, 9.25f}, {1.f, .86f, .56f}, 8.0f, 13, 1},
  {{.1f, .9f, 14.2f}, {.70f, .80f, .70f}, .9f, 5, 0},
  {{.3f, 1.8f, 3.1f}, {.62f, .68f, .62f}, .75f, 10, 0},
};
#define NLAMP 3
static const v3 WD = {0, .4f, -.4f};
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case WALL: { if (id0 >= 2000) { barrowStone(s, p, p.x < -2.5f && p.y < 2.7f ? serpent(p.x + 3.36f, p.y, .38f, 2.8f, 2) : 9.f); mould(s, .8f); rimed(s, .45f, WD); break; } WS w = wall(p); Block k = p.y > SPR ? ashlar(w.u, p.y, CS, .62f, .9f, 9 + w.k) : ashlar(w.u, p.y, .15f, .48f, .95f, 5 + w.k); stoneSurf(s, k, p, hex(0x4a4c44), hex(0x7e8072), hex(0x6e644c), .35f, 0, -9); if (w.a < -.1f) { s.al = s.al * .6f; s.ln *= .5f; } mould(s, .8f); rimed(s, .25f + .15f * (p.y > SPR), WD); break; }
    case CAPS_: { barrowStone(s, p, 9); float c = p.z / 1.35f + .14f * sinf(p.z * 1.7f), f = fr(c); s.ln = fmaxf(s.ln, .7f * ss(.02f, .006f, fminf(f, 1 - f))); s.al = s.al * V(.92f, .92f, .84f); mould(s, .5f); break; }
    case FLOOR: stoneSurf(s, paving(p.x, p.z, .86f, 1.1f, 1.f, 6), p, hex(0x46483f), hex(0x74766a), hex(0x625a46), -9, 0, -9); mould(s, .75f); s.wet = fmaxf(s.wet, .3f); break;
    case EARTH: s.al = mix3(hex(0x2e281f), hex(0x574b39), .5f + .6f * fbm(p * 4.f, 3)); mould(s, id0 >= 2000 ? .5f : .3f); break;
    case LINEN: { s.al = mix3(hex(0x8f8c78), hex(0xc6c2a8), .5f + .6f * fbm(p * 3.f, 3)); float b = fr((p.x + p.z) * 6 + .6f * ns(p * 4.f)); s.ln = .30f * ss(.06f, .02f, fabsf(b - .5f)) * (s.px < .015f); s.al = mix3(s.al, hex(0x6a5a3c), .5f * ss(.15f, .5f, ns(p * 3.3f + V(5, 0, 0)))); mould(s, id0 < 1000 ? .85f : .4f); break; }
    case SLABM: barrowStone(s, p, 9); mould(s, .6f); break;
    case IRON: blackIron(s, .8f); break;
    case FLAME: flameSurf(s, .25f); break; case WAX: waxSurf(s); s.gv = V(.35f, .22f, .08f); break;
    case HERB: s.al = mix3(hex(0x4c4e30), hex(0x8e8a58), .5f + .6f * ns(p * V(30, 8, 30))); break;
    case BOWL: s.al = mix3(hex(0x5a4a38), hex(0x86705a), .5f + .5f * ns(p * 10.f)); s.wet = .5f; break;
    case SALT: s.al = hex(0xc6d0c6) * (1 + .1f * ns(p * 40.f)); break;
    case SKULLM: boneSurf(s, .75f); mould(s, .4f); break; case BONEM: boneSurf(s, .7f); break;
    case ROOTM: s.al = mix3(hex(0x5a4e3a), hex(0x94866a), .5f + .5f * ns(p * V(20, 4, 20))); break;
    case CAPM: s.al = hex(0xb6b096); break; case CAPT: s.al = mix3(hex(0x6e7458), hex(0xbaba96), .5f + .5f * ns(p * 24.f)); break;
    case ICE: icicleSurf(s); break; case CORD: ropeSurf(s); break;
  }
  s.id = id0; }
#include "main.h"
