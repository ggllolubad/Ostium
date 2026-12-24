// World VII, the Icebound Fleet: THE ORLOP. Rebuilt in real space, 2026-12-23.
// The flagship's orlop, below the waterline, looking aft. Ribs curve up both sides to heavy beams on their knees. On the right the
// leviathan's ice stove her side in, and stands in the orlop as a wall, with what daylight there is outside coming through it blue. Grey
// light falls down the hatch from the deck far above, with the snow that sifted down heaped under it. Left: the sailmaker's work, the dead
// sewn in their hammocks and hung from the beams, two round shot at the feet; the anchor cable coiled in its tier; the surgeon's table.
#include "fleet.h"
enum { DECK = 1, WATER, RIB, PLANK, BEAM, ICE, SNOW, CANVAS, ROPE_, IRON, WOODM, ICICLE, BLOCK, GLASS_, PILLAR };
#define WATER_ID 2
#define NEARZ 2.4f
#define STEP .75f
#define FARZ 34.f
#define GBOX -7.6f, 7.6f, -.4f, 5.4f, 2.6f, 24.f
#define GCELL .06f
#define SUN_DIR V(.10f, 1, -.12f)
#define SUN_TOP 9.f
#define SUN_SOFT 22.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 7.f
#define SHAFT_Z1 12.f
static const float HX = -1.15f, HZ_ = 9.3f, HWX = 1.15f, HWZ = .95f, CEIL = 3.05f;   // the hatch
static bool sunhit(v3 p) { float k = fmaxf(0, CEIL + 1.2f - p.y); float x = p.x + .10f * k, z = p.z - .12f * k; return fabsf(x - HX) < HWX + .15f && fabsf(z - HZ_) < HWZ + .15f; }
static float halfB(float y, float z) { float v = sat((y + .5f) / 3.8f), b = 6.1f - .010f * sq(z - 7) - .9f * ss(14, 23, z); return b * powf(v, .30f) * (1 - .05f * ss(.8f, 1.f, v)); }
static float hullA(v3 p) { return (halfB(p.y, p.z) - fabsf(p.x)) * .86f; }
static float gash(v3 p) { return 1 - sqrtf(sq((p.z - 11.7f) / 2.9f) + sq((p.y - 1.05f) / 1.75f)) + .22f * ns(p * 1.1f) + .10f * ns(p * 3.1f); }            // > 0 where her side is gone
static float bergA(v3 p) { v3 q = p - V(6.4f, .75f, 11.8f); return len(V(q.x * .78f, q.y * .82f, q.z * .62f)) - 2.15f; }
static float iceD(v3 p) { float a = bergA(p); if (a > .9f) return a - .5f; v3 q = onto(bergA, p, a); return (a - iceWall(q, nrm(V(.35f, .9f, .1f)), .5f, .1f, 4, 1.f)) * .6f; }
static float deepIn(v3 p) { return -bergA(p); }
static v3 lightIn(v3 p) { float k = ss(3.0f, 6.6f, p.x) * (.55f + .45f * ss(-.3f, 2.4f, p.y)); return V(.34f, .62f, .74f) * (.16f + .72f * k); }
struct Bk { v3 p, r; float t, s; }; static std::vector<Bk> BLK;
static void setup() { ICE_LIGHT = lightIn; ICE_DEPTH = deepIn; for (int i = 0; i < 13; i++) { float s = .14f + .30f * h1(i, 3) * h1(i, 4); BLK.push_back({V(2.7f + 2.1f * h1(i, 1), s * .45f, 9.0f + 5.2f * h1(i, 2)), V(s, s * (.6f + .6f * h1(i, 5)), s * .8f), 6.28f * h1(i, 6), i * 1.9f}); } }
static float snowY(float x, float z) { float r = len2((x - HX + .15f) / 1.65f, (z - HZ_ + .1f) / 1.25f); return .46f * expf(-r * r * 1.35f) * (1 + .18f * ns(V(x * 1.4f, 1, z * 1.4f))) + .014f * ns(V(x * 5, 0, z * 5)) - .045f; }
static float iceFloor(float x, float z) { return 1 - len2((x - 4.1f) / 2.9f, (z - 10.6f) / 3.4f) + .22f * ns(V(x * .8f, 3, z * .8f)); }
static float sewn(v3 q, float seed, float &fold) { float y = -q.y, H = 1.95f; float w = .135f + .125f * ss(.10f, .42f, y) - .02f * ss(.5f, .9f, y) + .015f * ss(.9f, 1.05f, y) - .125f * ss(1.15f, 1.9f, y); if (y < .12f) w = .055f + .6f * y; float a = atan2f(q.z, q.x); float r = len2(q.x, q.z * 1.35f); fold = sinf(a * 7 + y * 5 + seed) * .5f + sinf(y * 21 + 2 * sinf(a * 2) + seed) * .5f; float d = fmaxf(r - w - .012f * fold, fmaxf(-y, y - H)); d = fminf(d, len(q + V(-.055f, H - .02f, 0)) - .078f); d = fminf(d, len(q + V(.055f, H - .02f, 0)) - .078f); return d * .75f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; if (p.z > 5.f) { put(h, p.z - 4.6f, M + BEAM); return h; }
    { float al, d = timber(p, V(-4.5f, 2.70f, 3.7f), V(4.5f, 2.70f, 3.7f), .34f, .36f, 0, 0, 3, al); put(h, d * .9f, M + BEAM); put(h, icicles(p, V(-2.7f, 2.54f, 3.56f), V(2.7f, 2.54f, 3.56f), .10f, .30f, 5), M + ICICLE); }
    for (float s : {-1.f, 1.f}) { v3 q = V(fabsf(p.x) * (p.x * s > 0 ? 1 : 9), p.y, p.z - 3.7f); if (p.x * s < 0) continue; float post = box(q - V(3.02f, 1.2f, 0), V(.20f, 1.6f, .19f), .02f) - .008f * ns(p * 6); float kn = smax(fmaxf(fabsf(q.z) - .13f, len2(q.x - 2.36f, q.y - 1.98f) * -1 + .56f), fmaxf(q.x - 2.95f, fmaxf(q.y - 2.6f, 2.3f - q.x + (1.9f - q.y) * .0f)), .03f); kn = fmaxf(kn, 1.75f - q.y); put(h, fminf(post, kn * .8f), M + BEAM); }
    put(h, rope(p, V(-2.76f, 2.0f, 3.46f), V(-2.80f, .3f, 3.5f), .022f, 0), M + ROPE_); return h; }
  if (VIS & 1) { float ax = fabsf(p.x);
    // her side: planking, and the ribs standing in from it, two and two
    { float a = hullA(p), g = p.x > 0 ? gash(p) : -9; if (a > .75f) { put(h, a - .5f, PLANK); } else { float st = p.y / .30f + .06f * p.z * .2f, f = fr(st); float rel = -.014f * ss(.05f, .015f, fminf(f, 1 - f)); float d = a - rel; if (g > -.5f) d = fmaxf(d, g * 1.0f); put(h, d * .85f, PLANK); float rz = fr(p.z / .82f) - .5f; float rb = fmaxf(fabsf(rz) * .82f - .15f + .012f * ss(.02f, .0f, fabsf(rz) * .82f), a - .235f); float brk = g > -1.f ? (g + .16f + .30f * (h1((int)floorf(p.z / .82f), 3) - .5f)) * .8f : -9; rb = fmaxf(rb, brk); put(h, rb * .85f, RIB); } if (p.x > 0) put(h, iceD(p), ICE); }
    // beams overhead on hanging knees, the deck above, the hatch through it
    { float ce = CEIL - p.y; bool hz = fabsf(p.x - HX) < HWX + .6f && fabsf(p.z - HZ_) < HWZ + .6f; float hole = fmaxf(fabsf(p.x - HX) - HWX, fabsf(p.z - HZ_) - HWZ); float pl = fr(p.x / .26f); float d = fmaxf(ce + .010f * ss(.06f, .02f, fminf(pl, 1 - pl)), p.y - CEIL - 1.25f); d = smax(d, -hole, .02f); put(h, d, DECK); if (hz) put(h, fmaxf(fabsf(hole - .07f) - .07f, fabsf(p.y - CEIL + .02f) - .20f), BEAM);
      float bz = fr((p.z - .55f) / 1.75f) - .5f; float bm = box(V(0, p.y - CEIL + .17f, bz * 1.75f), V(20, .17f, .155f), .02f) - .006f * ns(p * 5); if (hz) bm = fmaxf(bm, -hole + .02f); put(h, bm, BEAM); float kx = halfB(2.4f, p.z) - ax; if (kx < 1.2f && p.y > 1.4f) { float kn = fmaxf(fabsf(bz * 1.75f - .20f) - .085f, fmaxf(-(len2(kx - .95f, p.y - CEIL + 1.30f) - .92f), kx - .95f)); kn = fmaxf(kn, CEIL - 1.35f - p.y); put(h, kn * .8f, BEAM); }
      if (bm < 1.2f && ax < 5.2f) { float zz = (floorf((p.z - .55f) / 1.75f) + .5f) * 1.75f + .55f - .095f; if (p.z > 5 && p.z < 15 && fabsf(p.z - zz) < .5f && (int)floorf((p.z - .55f) / 1.75f) != 4) put(h, icicles(p, V(-4.8f, CEIL - .33f, zz), V(4.8f, CEIL - .33f, zz), .15f, .26f, zz), ICICLE); } }
    // pillars down her middle, the bulkhead aft with its door
    for (float z : {7.2f, 12.4f, 17.6f}) put(h, fmaxf(len2(p.x - 1.05f, p.z - z) - .125f - .045f * ss(.4f, .1f, p.y) - .045f * ss(2.4f, 2.7f, p.y), -p.y), PILLAR);
    { float b = 21.8f - p.z, bd = fr(p.x / .24f); put(h, b + .012f * ss(.07f, .02f, fminf(bd, 1 - bd)), PLANK); put(h, box(p - V(-.3f, .95f, 21.8f), V(.55f, 1.0f, .06f), .02f), WOODM); }
    // the lower deck: planks fore and aft; over them on the right the bilge frozen black; snow under the hatch
    { float pl = fr(p.x / .215f), id = floorf(p.x / .215f), e = fminf(pl, 1 - pl) * .215f; float ic = iceFloor(p.x, p.z), y = .010f * (h1((int)id, 3) - .5f) - .014f * ss(.010f, .003f, e); put(h, (p.y - y) * .9f, DECK); put(h, (p.y + .03f - .036f * ss(-.05f, .15f, ic) - .004f * ns(p * 3)) * .9f, WATER); if (len2(p.x - HX, p.z - HZ_) < 4) put(h, (p.y - snowY(p.x, p.z)) * .75f, SNOW); }
    for (auto &b : BLK) { v3 q = p - b.p; float r = len(q); if (r > 1.2f) { put(h, r - .8f, BLOCK); continue; } put(h, iceLump(rotZ(rotY(q, b.t), .7f * (h1((int)(b.s * 9), 1) - .5f)), b.r, b.s), BLOCK); }
    // the dead, sewn up, hung from the beams in a row
    { static const float D[5][3] = {{-3.55f, 9.05f, 1}, {-2.95f, 10.85f, 2}, {-4.35f, 10.75f, 3}, {-3.7f, 12.55f, 4}, {-2.6f, 12.6f, 5}}; for (auto &c : D) { float B = len2(p.x - c[0], p.z - c[1]) - .42f; if (B > .2f) { put(h, B, CANVAS); continue; } float f; v3 q = rotY(p - V(c[0], 2.52f, c[1]), c[2] * 1.1f); q = rotZ(q, .02f * (c[2] - 3)); put(h, sewn(q, c[2], f), CANVAS); put(h, cone(p, V(c[0], 2.48f, c[1]), V(c[0], 2.95f, c[1]), .018f, .018f), ROPE_); } }
    // the anchor cable in its tier
    { v3 q = p - V(-4.15f, 0, 7.6f); float r = len2(q.x, q.z); if (r > 1.6f || q.y > 1.2f) put(h, fmaxf(r - 1.3f, q.y - .9f), ROPE_); else { float d = 9; for (int k = 0; k < 4; k++) { float y = .075f + .135f * k; int n = (int)clampf(floorf((r - .36f) / .145f), 0, 4 - k * .7f); for (int i = n - 1; i <= n + 1; i++) if (i >= 0 && i <= 4 - (int)(k * .7f)) d = fminf(d, len2(r - .42f - .145f * i - .02f * sinf(atan2f(q.z, q.x) * 3 + k), q.y - y) - .074f); } put(h, d - .008f * sinf(atan2f(q.z, q.x) * 60 * r + q.y * 40), ROPE_); } } }
  if (VIS & 2) { const int M = 1000; int k;   // the surgeon's table: two sea chests and a door, his saw, a bucket; casks that broke loose on the ice
    { v3 q = rotY(p - V(.15f, 0, 8.7f), -.10f); float B = box(q - V(0, .45f, 0), V(1.0f, .6f, .5f)); if (B > .3f) put(h, B - .05f, M + WOODM); else { float d = box(q - V(0, .74f, 0), V(.92f, .030f, .36f), .006f); for (float x : {-.50f, .48f}) { d = fminf(d, box(q - V(x, .36f, 0), V(.33f, .33f, .27f), .015f)); put(h, fminf(box(V(fabsf(q.x - x) - .25f, q.y - .36f, q.z + .275f), V(.022f, .33f, .008f)), box(q - V(x, .50f, -.28f), V(.045f, .05f, .012f), .004f)), M + IRON); } put(h, d, M + WOODM); v3 w = rotY(q - V(-.18f, .785f, -.10f), .5f); put(h, fmaxf(fabsf(w.y) - .005f, fmaxf(fabsf(w.x) - .20f, fabsf(w.z) - .045f - .02f * w.x)), M + IRON); put(h, cone(w, V(.20f, .01f, 0), V(.33f, .02f, -.03f), .022f, .018f), M + WOODM); float f; put(h, hanging(V(q.x - .45f, q.y - .775f, q.z + .37f), .22f, .42f, .03f, .35f, 5, f), M + CANVAS); } }
    { v3 q = p - V(-1.05f, .17f, 8.05f); float r = len2(q.x, q.z), R = .15f + .10f * (q.y + .17f); float d = fmaxf(fabsf(r - R) - .012f, fabsf(q.y) - .17f); d = fminf(d, fmaxf(r - R, fabsf(q.y + .12f) - .02f)); put(h, d, M + WOODM); put(h, fmaxf(fabsf(r - R - .012f) - .006f, fabsf(fabsf(q.y) - .11f) - .018f), M + IRON); v3 w = rotX(q - V(0, .17f, 0), .9f); put(h, fmaxf(len2(len2(w.x, w.y) - .17f, w.z) - .009f, -w.y), M + IRON); }
    { v3 q = p - V(3.55f, .36f, 8.85f); if (len(q) > 1.f) put(h, len(q) - .8f, M + WOODM); else put(h, cask(rotY(q, .9f), .28f, .34f, .46f, k) * .8f, M + (k == 1 ? IRON : WOODM)); } { v3 q = p - V(4.6f, .34f, 9.6f); if (len(q) > 1.f) put(h, len(q) - .8f, M + WOODM); else put(h, cask(rotZ(rotY(q, -.3f), .25f), .26f, .32f, .43f, k) * .8f, M + (k == 1 ? IRON : WOODM)); } }
  return h; }
static float shaftat(v3 p) { float k = fmaxf(0, CEIL + 1.2f - p.y), x = (p.x + .10f * k - HX) / HWX, z = (p.z - .12f * k - HZ_) / HWZ; return p.y > 0 ? ss(1.08f, .30f, fmaxf(fabsf(x), fabsf(z)) + .40f * ns(V(x * 1.7f, 1, z * 1.7f))) * (.62f + .70f * ns(V(x * 3.1f, 2, z * 3.1f)) + .3f * ns(V(x * 8, 2, z * 8))) * (.45f + .75f * ss(-.2f, 3.f, p.y)) : 0; }      // rays, frayed at the sides
static const Lamp LAMPS[] = {
  {{HX, .9f, 8.6f}, {.74f, .82f, .90f}, 1.7f, 9.5f, 1},           // the foot of the daylight, thrown back up off the snow
  {{HX + .2f, 2.6f, 9.0f}, {.70f, .79f, .88f}, 1.1f, 11, 1},
  {{3.3f, 1.3f, 10.9f}, {.42f, .74f, .86f}, 1.7f, 9, 1},          // the ice
  {{-.2f, 1.6f, 18.5f}, {.45f, .55f, .66f}, .7f, 7, 0},
  {{-.3f, 2.2f, 3.4f}, {.58f, .62f, .70f}, .5f, 12, 0},
};
#define NLAMP 5
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n2 = fbm(p * 4.f, 3); const v3 d0 = hex(0x33302f), d1 = hex(0x625a52), wn = V(-.4f, .5f, -.6f);
  if (s.id == DECK) { bool up = p.y > 1; float w = up ? .26f : .215f, id = floorf(p.x / w), f = fr(p.x / w), bt = fr(p.z / 3.1f + h1((int)id, 3)), e = fminf(f, 1 - f) * w; oldWood(s, p.z, p.x, id, d0, up ? hex(0x544d47) : d1, .4f); s.al = s.al * (.82f + .36f * h1((int)id, (int)floorf(p.z / 3.1f + h1((int)id, 3)), 8)); s.ln = fmaxf(s.ln, .8f * ss(.009f, .003f, fminf(e, fminf(bt, 1 - bt) * 3.1f))); if (!up) { float wet = ss(-.45f, .0f, iceFloor(p.x, p.z)); s.al = s.al * (1 - .35f * wet); s.wet = .3f + .6f * wet; float fz = ss(.2f, .55f, ns(p * 2.f) + .5f * ns(p * 11)); s.al = mix3(s.al, V(.52f, .60f, .67f), .32f * fz * (1 - wet)); } else rimed(s, .15f, V(0, -1, 0)); }
  else if (s.id == WATER) { s.al = hex(0x0a1218); s.wet = 1; s.gl = 160; float on, r = rift(V(p.x, 0, p.z), 1.6f, 3, on); s.ln = .5f * on * ss(.014f, .004f, r); if (on * ss(.05f, .0f, r) > .4f) s.al = hex(0x4a5f6b); }
  else if (s.id == RIB) { oldWood(s, p.y, p.z, floorf(p.z / .82f), d0, hex(0x6a6057), .45f); rimed(s, .42f, V(p.x > 0 ? -.5f : .5f, .5f, -.6f)); float sh = 0; crust(p, .7f * ss(1.0f, .5f, p.y) * patchy(p), sh); if (sh > 0) s.al = hex(0x8f9690); }
  else if (s.id == PLANK) { if (p.z > 21.4f) { oldWood(s, p.y, p.x, floorf(p.x / .24f), d0, d1, .4f); float f = fr(p.x / .24f); s.ln = fmaxf(s.ln, .8f * ss(.05f, .015f, fminf(f, 1 - f))); } else { float st = p.y / .30f + .06f * p.z * .2f, f = fr(st); oldWood(s, p.z, p.y, floorf(st), hex(0x2b2929), hex(0x504a45), .4f); s.ln = fmaxf(s.ln, .8f * ss(.04f, .012f, fminf(f, 1 - f))); s.al = s.al * (.84f + .3f * h1((int)floorf(st), 4)); rimed(s, .2f, V(0, .5f, -.6f)); } }
  else if (s.id == BEAM || s.id == PILLAR) { float al = s.id == PILLAR ? p.y : p.x, ac = s.id == PILLAR ? atan2f(p.z, p.x) * .3f : p.y + p.z; oldWood(s, al, ac, floorf((p.z - .55f) / 1.75f), hex(0x302e2e), hex(0x625a53), .45f); rimed(s, s.n.y < -.4f ? .55f : .40f, V(0, -.9f, -.4f)); if (id0 >= 2000 && p.y > 2.5f && s.n.z < -.7f && fabsf(p.x + .35f) < .75f) { float u = p.x + 1.1f, g = fr(u / .20f), sl = fabsf(g - .5f); (void)sl; float tick = fminf(fminf(fabsf(g - .15f), fabsf(g - .30f)), fminf(fabsf(g - .45f), fabsf(g - .60f))) * .20f; float bar = fabsf((p.y - 2.70f) - (g - .38f) * .20f); s.ln = fmaxf(s.ln, .8f * (fabsf(p.y - 2.70f) < .055f ? fmaxf(ss(.006f, .002f, tick), g < .72f ? ss(.006f, .002f, bar) : 0) : 0)); } }     // the days somebody counted
  else if (s.id == ICE) { iceSurf(s, onto(bergA, p, bergA(p)), nrm(V(.35f, .9f, .1f)), .5f, 1.2f, .5f, .4f, 4); }
  else if (s.id == BLOCK) iceSurf(s, p, V(.1f, 1, 0), .3f, .5f, .5f, .5f, 7); else if (s.id == SNOW) snowSurf(s); else if (s.id == ICICLE) { icicleSurf(s); s.gv = s.gv * .6f; }
  else if (s.id == CANVAS) { s.al = mix3(hex(0x787a76), hex(0x9c9d96), .5f + .5f * n2); s.al = mix3(s.al, hex(0x55606a), .55f * ss(1.3f, .5f, p.y) * (.6f + .4f * ns(p * 3))); if (id0 < 1000) { float st = fr(p.y / .055f); float a = 0; static const float D[5][3] = {{-3.55f, 9.05f, 1}, {-2.95f, 10.85f, 2}, {-4.35f, 10.75f, 3}, {-3.7f, 12.55f, 4}, {-2.6f, 12.6f, 5}}; for (auto &c : D) if (len2(p.x - c[0], p.z - c[1]) < .45f) { v3 q = rotY(V(p.x - c[0], 0, p.z - c[1]), c[2] * 1.1f); a = atan2f(q.z, q.x) + 1.35f; if (fabsf(a) < .05f) s.ln = .8f; if (fabsf(a) < .28f && st < .22f && p.y < 2.4f) s.ln = fmaxf(s.ln, .7f); } } rimed(s, .3f, wn); }
  else if (s.id == ROPE_) { s.al = hex(0x6d675b) * (1 + .15f * n2); float a = id0 < 1000 && p.x < -3 && p.y < .8f ? fr(atan2f(p.z - 7.6f, p.x + 4.15f) * 9.5f * len2(p.x + 4.15f, p.z - 7.6f) + p.y * 6) : fr((p.x + p.y * 1.6f + p.z) * 22); s.ln = .45f * ss(.2f, .07f, fminf(a, 1 - a)); rimed(s, .5f, V(0, .6f, -.5f)); }
  else if (s.id == WOODM) { oldWood(s, p.x, p.y + p.z * .7f, 3, hex(0x40362e), hex(0x746455), .4f); rimed(s, .22f, wn); } else if (s.id == IRON) { ironSurf(s); rimed(s, .2f, wn); }
  s.id = id0; }
#include "main.h"
