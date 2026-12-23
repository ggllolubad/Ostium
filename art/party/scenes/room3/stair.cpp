// World I, the Drowned Kingdom: THE SEA STAIR. Rebuilt in real space, 2026-12-22.
// The processional stair from the harbour square up through the drowned lower town to the cathedral's west door. Green daylight falls
// from the surface far above and moves on everything. Saints stand on the newels; the left one has a hole where no stone is. The town
// climbs on both sides behind its terrace walls, shutters hanging, roofs open. Over the square's left corner hangs a sunken ship's hull.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, STAIR, FLOOR, SILT, SAINT, HWALL, ROOFT, DRESS, DARK, SHUT, CATH, DOOR, IRON, GLASSL, WICK, KELP, HULL, VOIDID, RUBBLE, SKY };
#define WATER_ID 2
#define SKY_ID 21
#define NEARZ 2.4f
#define STEP .7f
#define FARZ 62.f
#define GBOX -17.f, 17.f, -.8f, 19.f, 2.6f, 37.f
#define GCELL .125f
#define SUN_DIR V(-.42f, 1, -.34f)
#define SUN_TOP 20.f
#define SUN_SOFT 14.f
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 9.f
#define SHAFT_Z1 34.f
static void setup() {}
// the surface of the sea, far up, throws a moving net of light
static float gobo(v3 p) { float k = 20 - p.y, x = p.x - .42f * k, z = p.z - .34f * k; float w = .5f * ns(V(x * .5f, 1, z * .5f)); Vo c = voro(V(x * .62f + w, .5f, z * .62f - w)); float net = ss(.22f, .02f, c.b - c.a); return .52f + .5f * net + .34f * ns(V(x * .16f, 3, z * .16f)); }
static float ground(float z) { return z < 9.3f ? 0 : 1.62f + .20f * fmaxf(0, z - 10); }
static const float S0 = 8.7f, SR = .2f, ST = .43f, HALF = 3.35f; static const int NS = 47;
static float stairs(v3 p) { float t = (p.z - S0) / ST; int i = (int)clampf(floorf(t), -1, NS - 1); float d = 9; for (int k = i - 1; k <= i + 1; k++) { if (k < 0 || k >= NS) continue; float e = S0 + k * ST + .012f * ns(V(p.x * 2.3f, k * 3.1f, 1)) + .02f * ss(.3f, .6f, ns(V(p.x * 5, k * 1.7f, 4))), top = SR * (k + 1) - .012f * ss(1.6f, 0, fabsf(p.x)); d = fminf(d, smax(e - p.z, p.y - top, .025f)); } if (i >= NS - 1) d = fminf(d, p.y - SR * NS); return d; }
static float slopeY(float z) { return SR * clampf((z - S0) / ST + .5f, 0, NS); }
struct Hs { float x, z, turn, w, dp, h, rise; int s; };
static const Hs HS[] = {{-6.9f, 13.4f, -.42f, 4.2f, 4.2f, 2.45f, 1.8f, 1}, {-11.4f, 14.2f, -.10f, 4.6f, 4.6f, 2.5f, 2.1f, 2}, {-7.6f, 19.0f, -.45f, 4.4f, 5.f, 4.75f, 2.1f, 3}, {-12.8f, 20.4f, -.12f, 4.6f, 5.f, 4.8f, 2.3f, 5}, {-7.4f, 25.2f, -.6f, 4.4f, 4.6f, 4.75f, 2.2f, 4}, {-12.6f, 27.f, -.25f, 4.8f, 4.8f, 7.1f, 2.3f, 12}, {-16.6f, 17.6f, .1f, 4.4f, 4.6f, 4.75f, 2.f, 13},
  {7.2f, 13.6f, .36f, 4.6f, 4.4f, 2.45f, 2.0f, 6}, {12.0f, 14.4f, .16f, 4.4f, 4.4f, 2.5f, 1.8f, 7}, {7.7f, 19.4f, .5f, 4.4f, 5.f, 4.8f, 2.2f, 8}, {13.2f, 20.6f, .22f, 4.8f, 5.f, 4.75f, 2.4f, 10}, {7.4f, 25.6f, .6f, 4.4f, 4.6f, 7.1f, 2.1f, 9}, {12.8f, 27.f, .28f, 4.8f, 4.8f, 4.8f, 2.3f, 11}};
static float hullD(v3 p) { v3 q = rotZ(rotY(p - V(-3.55f, 4.55f, 4.4f), .30f), -.36f); float t = clampf(q.x / 5.f, -1, 1); float hw = 1.5f * (1 - .55f * sq(fmaxf(t, 0)) - .2f * sq(t)); float a = len2(q.z / hw, fminf(q.y, .0f) / 1.55f); float d = (a - 1) * 1.2f; d = fmaxf(d, q.y - 1.0f); float st = fr(q.y * 3.6f + .3f * sq(q.z)); d += .016f * ss(.10f, .02f, st) - .03f * st; d = fmaxf(d, fabsf(q.x) - 4.4f); d = fminf(d, box(q - V(0, -1.55f, 0), V(4.4f, .16f, .10f), .02f)); return d * .8f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; { float d = hullD(p); put(h, d, M + HULL); }
    put(h, weed(p, V(-2.15f, 2.72f, 3.9f), .6f, .034f, 2), M + KELP); put(h, weed(p, V(-1.75f, 2.86f, 3.95f), .36f, .03f, 5), M + KELP); put(h, weed(p, V(-2.5f, 2.55f, 3.8f), .8f, .036f, 9), M + KELP);
    { v3 q = p - V(2.75f, 0, 3.6f); float r = len2(q.x, q.z), R = .20f - .04f * ss(0, .5f, q.y) + .05f * ss(.62f, .70f, q.y) - .07f * ss(.76f, .86f, q.y); float sh; float d = fmaxf(r - R, q.y - .86f) - .006f * ns(p * 8) - crust(p, .7f * ss(.7f, .2f, p.y), sh); put(h, d * .85f, M + IRON); for (int i = 0; i < 3; i++) { float y = .50f + .05f * i; put(h, len2(r - .205f - .01f * i, q.y - y - .05f * sinf(atan2f(q.z, q.x) + i)) - .026f, M + WICK); } }   // a mooring post with a rope's last turns
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (fabsf(p.x) < HALF + 1.6f) { float s = stairs(p); put(h, smax(s, fabsf(p.x) - HALF, .02f) * .9f, STAIR);
      if (p.z > S0 - .8f && p.z < S0 + NS * ST + 1) { float x = fabsf(p.x) - HALF - .20f, y = p.y - slopeY(p.z); float cs = .907f;      // the string wall and the balustrade
        float st = smax(fmaxf(fabsf(x) - .24f, (y - .22f) * cs), S0 - .3f - p.z, .02f), rail = fmaxf(fmaxf(fabsf(x) - .17f, fabsf(y - 1.02f) * cs - .075f), S0 - .3f - p.z); put(h, st, WALL); put(h, sqrtf(sq(fmaxf(fabsf(x) - .15f, 0)) + sq(fmaxf(fabsf(y - 1.02f) * cs - .06f, 0))) - .02f, WALL); (void)rail;
        float bz = fr(p.z / .46f) - .5f, id = floorf(p.z / .46f); if (h1((int)id, p.x > 0, 5) > .16f) { float by = (y - .2f) / .78f, R = .045f + .055f * expf(-sq((by - .33f) / .17f)) + .03f * ss(.86f, .95f, by) + .03f * ss(.12f, .04f, by); put(h, fmaxf(len2(bz * .46f, x) - R, fabsf(y - .6f) * cs - .42f) * .75f, WALL); } else put(h, .30f, 0); if (h.id == 0) h.d = .3f; } }
    // newels: a pier at the foot, half way and at the head, each with its saint
    { static const float NZ[] = {8.35f, 18.0f, 27.6f}; for (int i = 0; i < 3; i++) for (float sx : {-1.f, 1.f}) { float Y = i ? slopeY(NZ[i]) : 0, X = sx * (HALF + .55f), sc = 1.18f; v3 q = p - V(X, Y, NZ[i]); float B = box(q - V(0, 1.6f, 0), V(.7f, 2.4f, .7f)); if (B > .5f) { put(h, B - .1f, WALL); continue; } float hh = 1.45f; Block b = ashlar(p.x + p.z, q.y, .48f, .7f, .6f, i * 2 + 60); float sh; float d = box(q - V(0, hh * .5f - 1, 0), V(.50f, hh * .5f + 1, .50f), .02f) - b.out - (i ? 0 : crust(V(p.x, p.y, p.z), .8f * ss(1.1f, .3f, p.y), sh)); d = fminf(d, box(q - V(0, hh, 0), V(.60f, .09f, .60f), .03f)); d = fminf(d, box(q - V(0, .12f, 0), V(.58f, .14f, .58f), .03f)); put(h, d * .9f, WALL);
        v3 r = (q - V(0, hh + .09f, 0)) * (1 / sc); if (i == 0) r = rotY(r, sx * .28f); float s = saint(r, i * 3 + sx) * sc - .006f * ns(p * 9); if (i == 0 && sx < 0) { float t = tear(r.x - .06f, r.y - .88f, .17f, .24f, 4) * sc; if (t < 0 && s < -.0f) { put(h, fmaxf(s, -.0f) + 0, VOIDID); if (fabsf(t) < .01f) h.d = 0; } s = fmaxf(s, -t); if (t < .02f) { put(h, fmaxf(fmaxf(saint(r, i * 3 + sx) * sc + .05f, t - .05f), -9), VOIDID); } } put(h, s * .9f, SAINT); } }
    // terrace walls either side of the stair's foot
    { float x = fabsf(p.x) - (HALF + .45f), f = 9.25f - p.z; float w = fmaxf(fmaxf(-x, f), p.y - 1.62f); if (w > .4f) put(h, w - .2f, WALL); else { Block b = ashlar(p.x, p.y, .36f, .62f, .9f, 71); float sh; put(h, (w - b.out - crust(V(p.x, p.y, 1), .6f * ss(1.1f, .3f, p.y) * patchy(p), sh)) * .9f, WALL); } put(h, box(V(fmaxf(-x, 0), p.y - 1.68f, p.z - 9.45f), V(.02f, .08f, .30f), .03f), DRESS); float gy = p.z > 9.3f && x > 0 ? (p.y - ground(p.z)) * .9f : 9; if (gy < 9) put(h, gy, SILT); }
    // the town
    for (auto &t : HS) { v3 q = p - V(t.x, ground(t.z), t.z); float B = len2(fmaxf(fabsf(q.x) - 2.4f, 0), fmaxf(fabsf(q.z) - 2.4f, 0)) - 1.6f; if (B > .8f) { put(h, B - .1f, HWALL); continue; } q = rotY(q, t.turn); q.z += t.dp * .5f; int k; float d = house(q, t.w, t.dp, t.h, t.rise, t.s, k); put(h, d, k == 0 ? HWALL : k == 1 ? ROOFT : k == 2 ? DRESS : k == 3 ? DARK : SHUT); }
    // the cathedral's west front
    if (p.z > 26) { float y0 = SR * NS, y = p.y - y0, x = fabsf(p.x); float f = p.z - 31.6f, tw = fmaxf(30.1f - p.z, 4.5f - x); float w = fmaxf(fminf(-f, tw), x - 9.0f); Block b = ashlar(p.x, p.y, .62f, 1.1f, .8f, 81); float d = (w - b.out) * .9f; for (int i = 0; i < 4; i++) { float o = archPointed(p.x, y, 1.35f + .34f * i, 2.5f, 1.1f), dep = 31.6f - p.z + 2.0f - .5f * i; float cut = fmaxf(o, dep < 0 ? 0 - 9.f : -9.f); cut = fmaxf(o, -(31.6f + 2.0f - .5f * i - p.z)); (void)cut; d = smax(d, -fmaxf(o, p.z - (i ? 33.6f - .5f * i : 36.4f)), .03f); put(h, len2(o - .0f, p.z - (33.55f - .5f * i)) - .09f, CATH); } put(h, d, CATH); if (y > -.2f && x < 1.6f) { float leaf = fmaxf(33.75f - p.z, archPointed(p.x, y, 1.35f, 2.5f, 1.1f)); leaf = fmaxf(leaf, fmaxf(p.x - .02f, p.z - 33.95f)); put(h, leaf, DOOR); put(h, 36.0f - p.z, DOOR); } for (float bx : {4.5f, 9.0f}) put(h, box(V(x - bx, y - 5, p.z - 30.2f), V(.42f, 12, .9f), .04f), CATH); put(h, fmaxf(fmaxf(fabsf(y - 7.0f) - .14f, 31.4f - p.z), x - 9), CATH); float rs = len2(x, y - 9.6f); put(h, fmaxf(fabsf(rs - 1.7f) - .16f, 31.35f - p.z), CATH); } else put(h, 29.1f - p.z, CATH);
    // a green iron lamp, its glass gone blind
    { v3 b = V(5.35f, 0, 8.35f); float d = fminf(cone(p, b, b + V(0, 3.0f, 0), .055f, .036f), cone(p, b, b + V(0, .5f, 0), .11f, .06f)); d = fminf(d, cone(p, b + V(0, 3.0f, 0), b + V(-.35f, 3.32f, 0), .032f, .028f)); d = fminf(d, cone(p, b + V(-.35f, 3.32f, 0), b + V(-.8f, 3.22f, 0), .028f, .024f)); put(h, d, IRON); v3 q = (p - b - V(-.8f, 2.90f, 0)) * (1 / .68f); if (len(q) > 1.1f) put(h, (len(q) - .75f) * .68f, IRON); else { H h0 = h; h.d = h.d / .68f; float tp = .15f + .10f * (q.y + .25f); float g = fmaxf(fmaxf(fabsf(q.x), fabsf(q.z)) - tp, fabsf(q.y) - .24f); put(h, g * .9f, GLASSL); float fr2 = fmaxf(len2(fabsf(q.x) - tp, fabsf(q.z) - tp) - .018f, fabsf(q.y) - .26f); put(h, fr2, IRON); put(h, fmaxf(fmaxf(fabsf(q.x), fabsf(q.z)) - .24f + .75f * (q.y - .24f), .22f - q.y) * .7f, IRON); put(h, box(q + V(0, .26f, 0), V(.15f, .02f, .15f)), IRON); put(h, cone(q, V(0, .4f, 0), V(0, .48f, 0), .02f, .02f), IRON); h.d *= .68f; (void)h0; } }
    // the square: flags, a hole where four of them have dropped and stand on edge, black water in it
    if (p.y > .75f) put(h, p.y - .45f, FLOOR); else { Block f = paving(p.x, p.z, .95f, 1.45f, .8f, 17); float o = p.y < .15f ? f.out : 0; float hx = (p.x - 4.1f) / 1.05f, hz = (p.z - 7.35f) / .52f, pit = (len2(hx, hz) - 1 + .25f * ns(V(p.x * 1.6f, 2, p.z * 2.2f))) * .45f; float fl = smax((p.y - o) * .9f, -pit * .8f, .03f); put(h, fl, FLOOR); float silt = .11f * ss(.2f, .8f, ns(V(p.x * .4f, 7, p.z * .5f)) + .6f * ss(8.2f, 9.1f, p.z) * ss(HALF, HALF + .6f, fabsf(p.x))) + .01f * ns(V(p.x * 3, 1, p.z * 3)) - .035f; put(h, smax((p.y - silt) * .85f, -pit * .8f - .05f, .03f), SILT); put(h, p.y + .20f, WATER);
      static const float SL[4][7] = {{3.45f, .07f, 7.75f, .3f, .5f, -.32f, .42f}, {4.35f, .12f, 7.95f, -.2f, .62f, .30f, .36f}, {5.0f, .06f, 7.3f, .5f, .45f, -.18f, .4f}, {3.75f, .02f, 6.95f, -.4f, .38f, .22f, .3f}}; for (auto &q : SL) { v3 r = p - V(q[0], q[1], q[2]); if (len(r) > .9f) { put(h, len(r) - .75f, RUBBLE); continue; } r = rotX(rotZ(rotY(r, q[3]), q[5]), .16f); put(h, box(r, V(q[4], .055f, q[6]), .012f) - .008f * ns(p * 7), RUBBLE); } }
    for (int i = 0; i < 7; i++) { static const float K[7][4] = {{-4.0f, 1.62f, 9.2f, .9f}, {-5.2f, 1.64f, 9.18f, .6f}, {-6.6f, 1.64f, 9.18f, 1.1f}, {4.6f, 1.62f, 9.2f, .7f}, {6.3f, 1.62f, 9.18f, 1.0f}, {3.62f, 1.50f, 7.66f, .7f}, {-3.62f, 1.50f, 7.66f, .85f}}; float b = len2(p.x - K[i][0], p.z - K[i][2]) - .3f; if (b > .15f) put(h, b, KELP); else put(h, weed(p, V(K[i][0], K[i][1], K[i][2]), K[i][3], .055f, i * 2 + 1), KELP); } }
  if (VIS & 2) { const int M = 1000;   // a lobster creel and a fallen halberd at the stair's foot
    v3 q = rotY(p - V(.15f, 0, 8.05f), .35f); if (len(q) > 1.1f) put(h, len(q) - .9f, M + WICK); else { float r = len2(q.y - .03f, q.z), L = .44f; float sh2 = fabsf(r - .31f) - .012f, gx = fabsf(fr(q.x / .11f) - .5f) * .11f, ga = fabsf(fr(atan2f(q.y, q.z) / .30f) - .5f) * .30f * .31f; float m = fmaxf(len2(.055f - fmaxf(gx, 0), sh2 + .01f) * 1 - .012f, -9), n = len2(fmaxf(.0f, .046f - ga), sh2 + .01f) - .009f; float d = fmaxf(fminf(m, n), fmaxf(fabsf(q.x) - L, -q.y)); for (float x : {-L, 0.f, L}) d = fminf(d, fmaxf(len2(r - .315f, q.x - x) - .024f, -q.y)); d = fminf(d, box(q - V(0, .02f, 0), V(L + .04f, .02f, .34f), .006f)); put(h, d * .75f, M + WICK); } }
  return h; }
static float shaftat(v3 p) { return p.y > 0 ? sq(gobo(p)) * ss(14, 2, p.y) : 0; }
static const Lamp LAMPS[] = {
  {{0, 9.f, 4.f}, {.62f, .80f, .78f}, .9f, 40, 0},
  {{0, 13.5f, 26.f}, {.60f, .82f, .80f}, 1.0f, 26, 0},
  {{-.6f, 1.6f, 4.6f}, {.62f, .78f, .72f}, .9f, 6, 0},          // off the flags, up under the hull
};
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n2 = fbm(p * 4.f, 3), n1 = ns(p * .8f); const v3 c0 = hex(0x4f6260), c1 = hex(0x7a8880), cw = hex(0x7a705a);
  if (s.id == SKY) { v3 r = -s.v; float e = r.y / (fabsf(r.z) + .1f), w = expf(-sq((r.x + .42f) / .34f)) * ss(0, .45f, e); s.al = mix3(hex(0x3f6264), hex(0x5f8b8a), ss(.05f, .42f, e)); s.al = mix3(s.al, hex(0xa8cdc6), .62f * w); float b = ns(V(r.x * 7 + e * 5, 1, e * 2.f)); s.al = s.al * (1 + .07f * b); return; }
  auto waves = [&]() {};(void)waves;
  if (s.id == WALL) { Block b = {0, 9, .6f, .4f, 0, 0}; if (p.z > 9.f && fabsf(p.x) > HALF + .45f && p.y < 1.63f) b = ashlar(p.x, p.y, .36f, .62f, .9f, 71); else if (p.z < 8.9f && p.y < 1.4f && fabsf(p.x) > HALF) b = ashlar(p.x + p.z, p.y, .48f, .7f, .6f, 60); stoneSurf(s, b, p, c0, c1, cw, 1.1f, .7f, -9); }
  else if (s.id == STAIR) { int k = (int)floorf((p.z - S0) / ST); if (s.n.y < .5f) k = (int)floorf(p.y / SR); float j = fr(p.x / 1.7f + h1(k, 5)); Block b = {0, fminf(j, 1 - j) * 1.7f, h1(k, (int)floorf(p.x / 1.7f + h1(k, 5)), 1), h1(k, (int)floorf(p.x / 1.7f + h1(k, 5)), 2), 0, 0}; stoneSurf(s, b, p, hex(0x566a68), hex(0x75857e), cw, -9, 0, -9); s.al = mix3(s.al, hex(0x45584a), .5f * ss(.2f, .6f, ns(p * 1.3f)) + .3f * ss(1.8f, 3.2f, fabsf(p.x))); }
  else if (s.id == SAINT) { Block b = {0, 9, .8f, .2f, 0, 0}; stoneSurf(s, b, p, c0, hex(0x8b968c), cw, 0, 0, -9); }
  else if (s.id == FLOOR) { stoneSurf(s, paving(p.x, p.z, .95f, 1.45f, .8f, 17), p, hex(0x53645f), hex(0x707d73), hex(0x716a56), -9, 0, -9); s.wet = .3f; if (s.n.y < .5f) s.al = s.al * .5f; }
  else if (s.id == SILT) { siltSurf(s); s.al = s.al * V(.86f, 1.0f, .97f); if (p.y > 1.3f) s.al = s.al * V(.75f, .85f, .78f); }
  else if (s.id == HWALL) { int hi_ = 0; float hd_ = 99; for (int i = 0; i < (int)(sizeof(HS) / sizeof(Hs)); i++) { float q = len2(p.x - HS[i].x, p.z - HS[i].z); if (q < hd_) hd_ = q, hi_ = i; } float hs = h1(hi_, 3, 3); s.al = mix3(hex(0x5f706c), hs > .5f ? hex(0x8a8e80) : hex(0x75766a), hs) * (1 + .12f * n2); float fall = ss(.12f, .3f, ns(p * .55f) + .3f * ns(p * 2.1f)); if (fall > .3f) { float bx = fr((fabsf(s.n.x) > fabsf(s.n.z) ? p.z : p.x) / .55f + .5f * floorf(p.y / .2f)), by = fr(p.y / .2f); s.al = mix3(s.al, hex(0x5d5548) * (1 + .2f * n2), .8f * fall); s.ln = .5f * fall * ss(.06f, .02f, fminf(fminf(bx, 1 - bx) * 2.5f, fminf(by, 1 - by))); } float dr = ss(.2f, .6f, ns(V(p.x * 2.6f, p.y * .25f, p.z * 2.6f))); s.al = mix3(s.al, s.al * V(.55f, .68f, .64f), .7f * dr); s.al = mix3(s.al, hex(0x35493c), .5f * ss(1.8f, .2f, p.y - ground(p.z))); }
  else if (s.id == ROOFT) { float row = floorf((p.y + 5) * 2.6f); float c = fr((p.x + p.z) * 2.2f + .5f * fmodf(fabsf(row), 2)), r = fr((p.y) * 2.6f); (void)r; s.al = mix3(hex(0x45524f), hex(0x5f655c), h1((int)floorf((p.x + p.z) * 2.2f + .5f * fmodf(fabsf(row), 2)), (int)row)) * (1 + .2f * n2); s.ln = .5f * ss(.05f, .015f, fminf(c, 1 - c)); s.al = mix3(s.al, hex(0x3b5240), .6f * ss(.05f, .5f, n1)); }
  else if (s.id == DRESS) { Block b = {0, 9, .8f, .3f, 0, 0}; stoneSurf(s, b, p, hex(0x65766f), hex(0x8f998c), cw, 0, 0, -9); }
  else if (s.id == DARK) { s.al = hex(0x0e1a22); s.wet = .5f; } else if (s.id == SHUT) woodSurf(s, p.y, p.x + p.z, hex(0x4a4a3c), hex(0x6a5a44), .12f);
  else if (s.id == CATH) { stoneSurf(s, fabsf(p.z - 31.6f) < .3f ? ashlar(p.x, p.y, .62f, 1.1f, .8f, 81) : Block{0, 9, .7f, .3f, 0, 0}, p, c0, c1, cw, 0, 0, -9); } else if (s.id == DOOR) { if (p.z > 34.5f) { s.al = hex(0x0a1a1c); s.wet = 0; s.sky = .75f; } else { woodSurf(s, p.y, p.x, hex(0x3c3a30), hex(0x5e5644), .27f); float yy = p.y - SR * NS; for (float l : {.7f, 2.0f, 3.3f}) if (fabsf(yy - l) < .09f) { s.al = hex(0x2c3a36); s.ln = fmaxf(s.ln, ss(.05f, .075f, fabsf(yy - l))); } } }
  else if (s.id == IRON) { bronzeSurf(s); s.al = s.al * .8f; } else if (s.id == GLASSL) { s.al = mix3(hex(0x31514a), hex(0x5a8272), .5f + .5f * n2); s.wet = 1; }
  else if (s.id == WICK) { s.al = mix3(hex(0x66583c), hex(0x857450), .5f + .5f * n2); s.al = mix3(s.al, hex(0x3e5a4a), .4f * ss(0, .5f, n1)); } else if (s.id == KELP) weedSurf(s);
  else if (s.id == HULL) { v3 q = rotZ(rotY(p - V(-3.55f, 4.55f, 4.4f), .30f), -.36f); woodSurf(s, q.x, q.y + .1f * sq(q.z), hex(0x5a4c3b), hex(0x82694c), 0); float st = fr(q.y * 3.6f + .3f * sq(q.z)), bt = fr(q.x / 1.9f + .37f * floorf(q.y * 3.6f + .3f * sq(q.z))); s.ln = fmaxf(s.ln * .7f, .8f * ss(.05f, .015f, fminf(bt, 1 - bt) * 1.9f)); (void)st; float sh; crust(p, .75f * ss(-.7f, -1.3f, q.y) * ss(-.4f, .3f, n1), sh); if (sh > 0) s.al = mix3(hex(0x7d857c), hex(0xaab0a0), sh); s.al = mix3(s.al, hex(0x33493a), .5f * ss(.0f, .5f, n1)); }
  else if (s.id == RUBBLE) { Block b = {0, 9, .6f, .3f, 0, 0}; stoneSurf(s, b, p, hex(0x52645f), hex(0x74817a), cw, .3f, 0, -9); }
  else if (s.id == VOIDID) voidSurf(s); else if (s.id == WATER) { s.al = hex(0x050a0e); s.wet = 1; s.gl = 160; }
  s.id = id0; }
#include "main.h"
