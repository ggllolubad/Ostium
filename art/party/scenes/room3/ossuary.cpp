// World I, the Drowned Kingdom: THE OSSUARY. Rebuilt in real space, 2026-12-22.
// The charnel crypt under the cathedral's cloister walk. The sisters stacked the bones of the drowned here, long bones in courses and
// skulls between, bay by bay behind a low arcade. The vault is low; its ribs come down on short shafts against the piers and really
// carry it. One beam falls through the drain grating from the cloister above: the only light, and it lights everything else.
// Right: the end wall with its door, the iron gate standing open. Behind the last arch a passage goes back to the sisters' stair.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, RIB, VAULT, FLOOR, SILT, BONES, SKULLS, IRON, LINEN, WOODM, GOLD, KELP, VOIDID, ARCHS, CANDLE };
#define WATER_ID 2
#define NEARZ 2.4f
#define STEP .7f
#define FARZ 24.f
#define GBOX -10.f, 6.6f, -.4f, 5.6f, 2.6f, 19.f
#define GCELL .05f
#define SUN_DIR V(-.03f, 1, .05f)
#define SUN_TOP 8.f
#define SUN_SOFT 60.f
#define SHAFT_SOFT 40.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 7.5f
#define SHAFT_Z1 9.2f
static const float WZ = 9.6f, RX = 5.95f, LXX = -9.4f, BZ = 11.35f;            // arcade wall, end wall, left wall, the bones' face
static const float GX = .45f, GZ = 8.3f;                                       // the grating
struct Ar { float x, hw; }; static const Ar AR_[] = {{-8.3f, 1.05f}, {-4.45f, 2.05f}, {.5f, 1.78f}, {4.2f, 1.22f}};
static const float SPR = 1.5f; static float riseOf(float hw) { return .42f + .36f * hw; }
static const float PIERX[] = {-6.88f, -1.84f, 2.63f, 5.95f};                    // between the arches, where the ribs come down
struct Bn { v3 a, b; float r; }; static std::vector<Bn> LOOSE; static std::vector<v3> SK;
static void setup() { for (int i = 0; i < 34; i++) { float x = -7.f + 12.f * h1(i, 1), z = 9.1f - 2.6f * sq(h1(i, 2)); if (i > 24) { x = -6.9f + 1.5f * h1(i, 5); z = 8.6f + .7f * h1(i, 6); } float an = 6.28f * h1(i, 3), l = .16f + .14f * h1(i, 4), y = .022f + (i > 24 ? .22f * h1(i, 7) : 0); v3 c = V(x, y, z), d = V(cosf(an) * l, (i > 24 ? .06f : .0f) * (h1(i, 8) - .5f), sinf(an) * l); LOOSE.push_back({c - d, c + d, .012f + .007f * h1(i, 9)}); }
  for (int i = 0; i < 9; i++) SK.push_back(V(i < 6 ? -6.8f + .24f * i + .1f * h1(i, 2) : -4.9f + 3.3f * (i - 6), i < 6 ? .16f * h1(i, 1) : 0, i < 6 ? 8.75f + .5f * h1(i, 3) : 8.9f - .3f * (i - 6))); }
static bool sunhit(v3 p) { float k = 4.4f - p.y; if (k < 0) k = 0; float x = p.x - .03f * k, z = p.z + .05f * k; return fabsf(x - GX) < .62f && fabsf(z - GZ) < .45f; }
static float vaultY(float z) { float t = (z - 5.3f) / 4.45f; return 2.5f + 2.0f * sqrtf(fmaxf(0, 1 - t * t)); }
static float vault(v3 p) { float ez = (p.z - 5.3f) / 4.45f, ey = (p.y - 2.5f) / 2.0f; if (p.y < 2.5f) return WZ + .15f - p.z; float r = len2(ez, ey); return (1 - r) * 2.0f * (r < .2f ? 1 : len2(ez, ey) / fmaxf(len2(ez / 4.45f * 2.f, ey), .2f)); }
static float arches(v3 p, int &k) { float o = 9; k = 0; for (int i = 0; i < 4; i++) { float f = archSeg(p.x - AR_[i].x, p.y, AR_[i].hw, SPR, riseOf(AR_[i].hw)); if (f < o) { o = f; k = i; } } return o; }
// the bone wall: courses of long bones seen end on, a row of skulls every 0.62 m. Distance; which: 0 bone ends, 1 a skull
static float boneWall(v3 p, int &sk) { sk = 0; float z = BZ - p.z; z = p.z - BZ; float wall = -z;   // wall: metres in front of the face
  if (wall > .4f) return wall - .16f; float y = p.y - .06f; float row = floorf(y / .62f), fy = y - row * .62f; float d;
  { v3 q = V(p.x * 13.5f, y * 13.5f, 3); Vo c = voro(V(q.x, q.y, 3)); float kn = .050f * sqrtf(fmaxf(0, 1 - sq(c.a / .62f))) + .05f * (c.r - .5f); d = wall - kn + (c.r < .06f ? .06f : 0) + .025f * ns(V(p.x * 1.1f, p.y * 1.1f, 1)); }
  if (fy > .36f && fy < .62f) d = fmaxf(d, wall + .05f); float yc = row * .62f + .38f, cx = floorf(p.x / .172f + .5f * fmodf(fabsf(row), 2)); if (y > yc - .05f && y < yc + .26f) for (int i = -1; i < 2; i++) { float id = cx + i, X = (id - .5f * fmodf(fabsf(row), 2) + .5f) * .172f; float r = h1((int)id, (int)row, 4); if (r < .07f) continue; v3 s = p - V(X, yc + .06f, BZ + .03f - .03f * h1((int)id, (int)row, 6)); s = rotZ(rotY(s, (h1((int)id, (int)row, 7) - .5f) * .9f), (h1((int)id, (int)row, 8) - .5f) * .35f); float k = skull(s * .97f); if (k < d) { d = k; sk = 1; } }
  return d * .8f; }
static float nearArch(v3 p) { return archSeg(p.x - .05f, p.y, 3.0f, 1.45f, 1.36f); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float o = nearArch(p), w = fmaxf(-o, fabsf(p.z - 3.45f) - .36f); if (w > .25f) put(h, w - .12f, M + ARCHS); else { float an = p.y < 1.45f ? (p.y - 1.45f) / 2.6f : atan2f(p.y - 1.45f, fabsf(p.x - .05f) + .9f) * (1); an += p.x > 0 ? 5 : 0; Block b = p.y < 1.45f ? ashlar((p.x > 0 ? 9 : 0) + p.z * .9f + fmaxf(o, 0), p.y, .40f, .62f, .85f, 77) : voussoir(an, clampf(o + .25f, 0, 1), 1.2f, 2.4f, .8f, 7); float ch = .06f * ss(.29f, .36f, fabsf(p.z - 3.45f)); float sh; put(h, (w - b.out + ch * ss(.1f, 0, o) - (p.y < 1 ? crust(p, .6f * ss(1.f, .3f, p.y), sh) : 0)) * .9f, M + ARCHS); }
    { v3 c = V(-2.80f, 1.55f, 3.62f), q = p - c; float d = cone(q, V(-.2f, -.16f, 0), V(0, -.05f, 0), .016f, .014f), r = len2(q.x, q.z), a = atan2f(q.z, q.x); float R = .055f + .22f * (q.y + .06f); d = fminf(d, fmaxf(len2(r - R, r * sinf(fabsf(fr(a * 6 / 6.28318f) - .5f) * 6.28318f / 6)) - .008f, fabsf(q.y - .04f) - .11f)); for (float y : {-.05f, .05f, .15f}) d = fminf(d, len2(r - .055f - .22f * (y + .06f), q.y - y) - .009f); put(h, d * .8f, M + IRON); put(h, ell(q + V(0, -.02f, 0), V(.062f, .06f, .062f)) - .012f * ns(p * 30.f), M + VOIDID); }
    put(h, weed(p, V(-1.75f, 2.52f, 3.30f), .45f, .03f, 2), M + KELP); put(h, weed(p, V(-1.55f, 2.58f, 3.32f), .3f, .028f, 5), M + KELP); put(h, weed(p, V(2.0f, 2.40f, 3.30f), .42f, .03f, 7), M + KELP);
    if (VIS == 4) return h; }
  if (VIS & 1) { int k; float o = arches(p, k), front = WZ - p.z;
    // the arcade wall, half a metre thick, its arches turned in real stones
    { float th = fabsf(p.z - (WZ + .30f)) - .30f, w = p.y > 3.6f ? 9 : fmaxf(th, -o); if (w > .3f) put(h, w - .1f, WALL); else { Block b; float rr = o, x = p.x - AR_[k].x, hw = AR_[k].hw, rs = riseOf(hw), R = (hw * hw + rs * rs) / (2 * rs); bool ring = o < .36f; if (ring) { float an = p.y < SPR ? (p.y - SPR) / R - .0f : atan2f(p.y - (SPR + rs - R), fabsf(x)); b = voussoir(an + (x > 0 ? 7 : 0), rr < 0 ? .1f : rr, .36f, 2.9f / R * 1.6f, .85f, k + 3); b.out += .035f; } else b = ashlar(p.x, p.y, .4f, .75f, .85f, 31); float sh; float cr = p.y < 1.3f ? crust(V(p.x, p.y, p.z), .6f * ss(1.15f, .5f, p.y) * patchy(p), sh) : 0; put(h, (w - b.out - cr) * .85f, ring ? ARCHS : WALL); } }
    // the bones, behind; the last bay is a passage
    if (p.z > WZ + .4f) { if (p.x < 2.7f) { int sk; float d = boneWall(p, sk); float t = tear(p.x - 1.1f, p.y - 1.35f, .52f, .40f, 9); d = fmaxf(d, -t); if (t < 0 && p.z > BZ + .28f) put(h, 0, VOIDID); else put(h, d, sk ? SKULLS : BONES); put(h, p.z > BZ + .5f ? 0 : BZ + .5f - p.z, VOIDID); for (float x : {-6.88f, -1.84f, 2.63f}) put(h, fmaxf(fabsf(p.x - x) - .42f, WZ + .3f - p.z) - .01f * ns(p * 6), WALL); }
      { float in = fminf(1.12f - fabsf(p.x - 4.2f), SPR + .62f - p.y - .35f * sq((p.x - 4.2f) / 1.1f)); float w = p.z > WZ + .5f ? fmaxf(-in, -9) : 9; if (p.x > 2.6f) { if (w == 9) w = 9; Block b = ashlar(p.z, p.y, .34f, .6f, .8f, 41); put(h, (in - b.out) * .85f, WALL); (void)w; put(h, 17.2f - p.z, WALL); }
        for (int i = 0; i < 9; i++) if (p.x > 2.6f) put(h, smax(12.6f + .34f * i - p.z, p.y - .17f * (i + 1), .02f), FLOOR); }
      put(h, 3.2f - p.y, WALL); }
    // the vault and its ribs
    if (p.z < WZ + .1f) { float v = vault(p), hole = fmaxf(fabsf(p.x - GX) - .50f, fabsf(p.z - GZ) - .32f); if (v < .7f && p.y > 1.4f) { float s = asinf(clampf((p.z - 5.3f) / 4.45f, -1, 1)) * 3.4f; Block b = ashlar(p.x, s, .24f, .62f, .7f, 51); float d = v - b.out - .02f; d = smax(d, -hole, .03f); if (p.y > 5.2f) d = 9; put(h, d * .8f, VAULT);
        put(h, fmaxf(fmaxf(fabsf(hole - .05f) - .06f, fabsf(v) - .05f), -9) * .8f, IRON); if (hole < .1f) { float bx = fabsf(fr((p.x - GX) / .165f) - .5f) * .165f, bz = fabsf(p.z - GZ); put(h, fmaxf(len2(bx, v + .03f) - .016f, hole) * .8f, IRON); put(h, fmaxf(len2(bz, v + .03f) - .02f, hole) * .8f, IRON); }
        for (int i = 0; i < 4; i++) { float x = p.x - PIERX[i], rb = smax(fabsf(x) - .17f + .05f * ss(.02f, .2f, v), v - .24f, .06f); float jt = fr(s / .42f + i * .3f); rb += .012f * ss(.04f, .01f, fminf(jt, 1 - jt)); put(h, rb * .85f, RIB); if (i < 3) { float x1 = PIERX[i + 1], t = clampf((WZ - .2f - p.z) / 8.2f, 0, 1); for (int m = 0; m < 2; m++) { float cx = m ? mixf(x1, PIERX[i], t) : mixf(PIERX[i], x1, t), sl = fabsf(x1 - PIERX[i]) / 8.2f; float dg = smax(fabsf(p.x - cx) / sqrtf(1 + sl * sl) - .11f + .04f * ss(.02f, .15f, v), v - .19f, .05f); dg += .012f * ss(.04f, .01f, fminf(jt, 1 - jt)); put(h, dg * .8f, RIB); } } } } else put(h, fmaxf(v - .4f, .05f), VAULT); }
    // the short shafts the ribs come down on
    for (float px : PIERX) { if (px > 5.9f) continue; v3 q = p - V(px, 0, WZ - .10f); float r = len2(q.x, q.z); if (r > .8f) { put(h, r - .55f, RIB); continue; } float R = .19f + .13f * ss(.34f, .30f, q.y) + .05f * ss(.42f, .36f, q.y) + .17f * ss(2.0f, 2.45f, q.y) + .03f * expf(-sq((q.y - 1.98f) / .03f)); float d = fmaxf(r - R, q.y - 2.66f); d = fminf(d, box(q - V(0, 2.62f, 0), V(.37f, .06f, .37f), .015f)); d = fminf(d, box(q - V(0, .09f, 0), V(.36f, .10f, .36f), .02f)); float sh; d -= .008f * ns(p * 7) + crust(p, .7f * ss(1.0f, .4f, p.y), sh); put(h, d * .85f, RIB); }
    // end wall, its door, and the gate
    { float a = RX - p.x, o2 = archPointed(p.z - 7.7f, p.y, .74f, 1.35f, 1); if (a > .4f) put(h, a - .2f, WALL); else { Block b = o2 < .30f ? voussoir(p.y < 1.35f ? (p.y - 1.35f) / 1.5f : archAngle(p.z - 7.7f, p.y, .74f, 1.35f) + (p.z > 7.7f ? 5 : 0), fmaxf(o2, .05f), .30f, 3.4f, .8f, 5) : ashlar(p.z, p.y, .4f, .75f, .85f, 61); if (o2 < .30f) b.out += .04f; put(h, smax(a - b.out, -o2, .02f) * .85f, o2 < .3f ? ARCHS : WALL); } put(h, fmaxf(RX + 1.6f - p.x, -9.f), WALL); }
    put(h, p.x - LXX, WALL);
    { v3 hg = V(5.80f, 0, 8.42f), q = rotY(p - hg, 0); float ca = -.66f, sa = -.75f, u = (p.x - hg.x) * ca + (p.z - hg.z) * sa, n = -(p.x - hg.x) * sa + (p.z - hg.z) * ca; (void)q; if (fabsf(n) > .3f || u < -.3f || u > 1.7f) put(h, fmaxf(fabsf(n) - .1f, fmaxf(-u - .1f, u - 1.55f)), IRON); else { float top = 1.35f + .55f * ss(0, .72f, .72f - fabsf(u - .72f)); float g = fabsf(fr(u / .145f) - .5f) * .145f; g = .0725f - g; float bars = fmaxf(len2(.0725f - fabsf(fr(u / .145f) - .5f) * .145f - 0, n) - .013f, fmaxf(p.y - top - .12f, .06f - p.y)); (void)g; float ls = 9; for (float y : {.16f, .78f, 1.34f}) ls = fminf(ls, fmaxf(fabsf(p.y - y) - .024f, fabsf(n) - .010f)); ls = fminf(ls, fmaxf(fabsf(p.y - top) - .022f, fabsf(n) - .012f)); float st = fminf(len2(u, n) - .026f, len2(u - 1.44f, n) - .022f); st = fmaxf(st, fmaxf(p.y - top, .03f - p.y)); float d = fminf(fminf(bars, ls), st); d = fmaxf(d, fmaxf(-u - .03f, u - 1.47f)); put(h, d * .8f, IRON); } }
    if (p.y > .75f) put(h, p.y - .45f, FLOOR); else { Block f = paving(p.x, p.z, .62f, .95f, .8f, 13); float o3 = p.y < .15f ? f.out : 0; float silt = .12f * ss(.1f, .7f, ns(V(p.x * .55f, 7, p.z * .55f)) + .75f * ss(8.0f, 9.4f, p.z)) + .30f * ss(1.5f, .2f, len2(p.x + 6.1f, (p.z - 9.0f) * 1.3f)) + .012f * ns(V(p.x * 3, 1, p.z * 3)) - .035f; put(h, (p.y - o3) * .9f, FLOOR); put(h, (p.y - silt) * .85f, SILT); put(h, p.y + .012f - (PX < .05f ? .001f * ns(V(p.x * 2, 0, p.z * 4)) : 0), WATER);
      if (p.y < .7f && p.z > 6 && p.z < 10) { for (auto &b : LOOSE) { v3 c = (b.a + b.b) * .5f; float r = len(p - c); if (r > .7f) { put(h, r - .4f, BONES); continue; } put(h, bone(p, b.a, b.b, b.r) * .85f, BONES); } int i = 0; for (auto &c : SK) { i++; v3 q = p - c; float r = len(q); if (r > .5f) { put(h, r - .25f, SKULLS); continue; } q = rotX(rotY(q, (h1(i, 9) - .5f) * 2.6f), -.25f * h1(i, 4)); put(h, skull(q) * .85f, SKULLS); } } }
    // on the sill of the first bay the reliquary the sisters carried down: a little gilt house
    { v3 q = p - V(-5.55f, 1.02f, 10.75f); if (len(q) > 1.1f) put(h, len(q) - .85f, GOLD); else { float b = box(q, V(.34f, .17f, .17f), .008f), rf = fmaxf(fabsf(q.x) - .36f, (fabsf(q.z) * .84f + (q.y - .36f) * .55f)); rf = fmaxf(rf, .15f - q.y); float d = fminf(b, rf); float ar = fr((q.x + .34f) / .136f) - .5f; if (fabsf(q.x) < .33f && q.y < .14f && q.z < 0) d = fmaxf(d, .012f - fmaxf(archRound(ar * .136f, q.y + .13f, .045f, .14f), -q.z - .19f + 0) * -1 * (q.z < -.1f ? 1 : 0) - .012f * (q.z < -.1f ? 0 : 1)); d = fminf(d, cone(q, V(-.38f, .37f, 0), V(.38f, .37f, 0), .014f, .014f)); for (float x : {-.38f, 0.f, .38f}) d = fminf(d, len(q - V(x, .40f, 0)) - .026f); put(h, d * .8f, GOLD); put(h, box(q + V(0, .60f, -.05f), V(.52f, .44f, .30f), .02f) - .01f * ns(p * 6), ARCHS); } }
    for (int i = 0; i < 4; i++) { static const float K[4][4] = {{.10f, 4.05f, 8.2f, 1.0f}, {.78f, 4.05f, 8.35f, .6f}, {2.7f, 2.5f, 9.25f, .8f}, {-6.7f, 2.5f, 9.3f, .9f}}; float b = len2(p.x - K[i][0], p.z - K[i][2]) - .3f; if (b > .15f) put(h, b, KELP); else put(h, weed(p, V(K[i][0], K[i][1], K[i][2]), K[i][3], .04f, i * 2 + 1), KELP); } }
  if (VIS & 2) { const int M = 1000;   // the bier, and who was never buried
    v3 q = rotY(p - V(.75f, 0, 8.25f), .10f); float B = box(q - V(0, .45f, 0), V(1.1f, .55f, .5f)); if (B > .3f) put(h, B - .05f, M + WOODM); else { float d = fminf(box(q - V(0, .60f, .27f), V(1.05f, .035f, .035f), .01f), box(q - V(0, .60f, -.27f), V(1.05f, .035f, .035f), .01f)); for (float x : {-.72f, .72f}) for (float z : {-.27f, .27f}) d = fminf(d, cone(q, V(x, .6f, z), V(x * 1.06f, 0, z * 1.15f), .036f, .03f)); for (float x : {-.72f, .72f}) d = fminf(d, cone(q, V(x, .22f, -.29f), V(x, .22f, .29f), .02f, .02f)); put(h, d, M + WOODM);
      // a sheet over a body: head left, feet right; it hangs over the edge in folds
      float bodyY = .66f + .17f * expf(-sq((q.x + .70f) / .13f) - sq(q.z / .11f)) + .15f * expf(-sq((q.x + .28f) / .34f) - sq(q.z / .22f)) + .09f * expf(-sq((q.x - .3f) / .4f) - sq(q.z / .15f)) + .14f * expf(-sq((q.x - .78f) / .09f) - sq(q.z / .12f)) + .012f * sinf(q.x * 23 + 5 * q.z); float hang = .30f + .10f * sinf(q.x * 4.1f + 1) + .05f * sinf(q.x * 13.f) + .03f * ns(q * 9.f), fd = .035f * sinf(q.x * 19 + 1.5f * sinf(q.x * 5)) * ss(.62f, .35f, q.y); float top = fmaxf(fabsf(q.y - bodyY) - .012f, fmaxf(fabsf(q.z) - .30f, fabsf(q.x) - .96f)), side = fmaxf(fmaxf(fabsf(fabsf(q.z) - .315f - fd) - .010f, fabsf(q.x) - .96f), fmaxf(q.y - .66f, .66f - hang - q.y)); put(h, fmaxf(smin(top, side, .05f), 0 - 9.f) * .6f, M + LINEN); } }
  return h; }
static float shaftat(v3 p) { return p.y > 0 ? 1 : 0; }
static const Lamp LAMPS[] = {
  {{GX, .5f, 7.9f}, {.86f, .86f, .72f}, 2.0f, 9, 1},            // the beam's foot, thrown back up on the vault and the bones
  {{GX + .3f, 2.4f, 7.7f}, {.80f, .86f, .76f}, 1.5f, 11, 1},    // the beam itself
  {{4.2f, 1.6f, 15.f}, {.55f, .68f, .62f}, 1.5f, 6.5f, 1},      // the sisters' stair
  {{.6f, 2.0f, 3.6f}, {.82f, .74f, .60f}, .60f, 13, 0},         // behind us
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 c0 = hex(0x5a5648), c1 = hex(0x847c68), cw = hex(0x7d6448); int k; float n2 = fbm(p * 4.f, 3);
  if (s.id == WALL) { Block b = p.x > RX - .4f ? ashlar(p.z, p.y, .4f, .75f, .85f, 61) : p.z > WZ + .62f ? ashlar(p.z, p.y, .34f, .6f, .8f, 41) : ashlar(p.x, p.y, .4f, .75f, .85f, 31); stoneSurf(s, b, p, c0, c1, cw, 1.15f, .6f, 1.28f); }
  else if (s.id == ARCHS) { Block b = {0, 9, .6f, .4f, 0, 0}; if (id0 >= 2000) { float o = nearArch(p), an = (p.y < 1.45f ? (p.y - 1.45f) / 2.6f : atan2f(p.y - 1.45f, fabsf(p.x - .05f) + .9f)) + (p.x > 0 ? 5 : 0); b = p.y < 1.45f ? ashlar((p.x > 0 ? 9 : 0) + p.z * .9f + fmaxf(o, 0), p.y, .40f, .62f, .85f, 77) : voussoir(an, clampf(o + .25f, 0, 1), 1.2f, 2.4f, .8f, 7); } else if (p.x > RX - .5f) { float o2 = archPointed(p.z - 7.7f, p.y, .74f, 1.35f, 1); b = voussoir(p.y < 1.35f ? (p.y - 1.35f) / 1.5f : archAngle(p.z - 7.7f, p.y, .74f, 1.35f) + (p.z > 7.7f ? 5 : 0), fmaxf(o2, .05f), .30f, 3.4f, .8f, 5); } else if (p.z < WZ + .7f) { float o = arches(p, k), x = p.x - AR_[k].x, hw = AR_[k].hw, rs = riseOf(hw), R = (hw * hw + rs * rs) / (2 * rs), an = p.y < SPR ? (p.y - SPR) / R : atan2f(p.y - (SPR + rs - R), fabsf(x)); b = voussoir(an + (x > 0 ? 7 : 0), o < 0 ? .1f : o, .36f, 2.9f / R * 1.6f, .85f, k + 3); } stoneSurf(s, b, p, hex(0x625e50), hex(0x8f8872), cw, 1.0f, .6f, 1.28f); }
  else if (s.id == RIB) { Block b = {0, 9, .7f, .3f, 0, 0}; stoneSurf(s, b, p, hex(0x676353), hex(0x8f8872), cw, 1.0f, .7f, 1.28f); if (p.y > 2.7f) { float j = fr(asinf(clampf((p.z - 5.3f) / 4.45f, -1, 1)) * 3.4f / .42f + (p.x + 7) * 0); s.ln = .6f * ss(.03f, .01f, fminf(j, 1 - j)); } }
  else if (s.id == VAULT) { float t = asinf(clampf((p.z - 5.3f) / 4.45f, -1, 1)) * 3.4f; stoneSurf(s, ashlar(p.x, t, .24f, .62f, .7f, 51), p, hex(0x4f4a3e), hex(0x6f6754), cw, -9, 0, -9); }
  else if (s.id == FLOOR) { stoneSurf(s, paving(p.x, p.z, .62f, .95f, .8f, 13), p, hex(0x55564c), hex(0x6b695b), hex(0x6a604c), -9, 0, -9); s.wet = .75f; s.gl = 26; }
  else if (s.id == SILT) { siltSurf(s); s.al = s.al * V(1.0f, .94f, .80f); }
  else if (s.id == BONES || s.id == SKULLS) { float n = ns(p * 9.f); s.al = mix3(hex(0x8f8260), hex(0xb9ad88), .5f + .5f * n) * (1 + .15f * n2); s.al = mix3(s.al, hex(0x5d5a44), .6f * ss(.1f, .6f, ns(p * 1.6f)) + .3f * ss(1.2f, .3f, p.y)); s.wet = .15f; if (s.id == BONES && p.z > BZ - .3f) { float y = p.y - .06f; Vo c = voro(V(p.x * 13.5f, y * 13.5f, 3)); s.al = s.al * (.8f + .35f * c.r); if (c.a < .16f && c.r > .3f) s.al = s.al * .62f; } if (s.id == SKULLS) { s.al = s.al * 1.06f; } }
  else if (s.id == IRON) { ironSurf(s); s.al = mix3(s.al, hex(0x6a4a34), .4f); } else if (s.id == LINEN) { s.al = mix3(hex(0x8f8b78), hex(0xa8a48e), .5f + .5f * n2); s.al = mix3(s.al, hex(0x5f5a44), .6f * ss(.05f, .5f, ns(p * 2.4f)) + .4f * ss(.55f, .3f, p.y)); s.wet = .2f; } else if (s.id == WOODM) woodSurf(s, p.x, p.y + p.z, hex(0x4a3c2c), hex(0x64523c), 0);
  else if (s.id == GOLD) { s.al = mix3(hex(0x8f7434), hex(0xc7a65a), .5f + .5f * n2); s.wet = 1; s.gl = 16; } else if (s.id == KELP) weedSurf(s); else if (s.id == VOIDID) voidSurf(s); else if (s.id == WATER) { s.al = hex(0x0c1210); s.wet = 1; s.gl = 160; }
  s.id = id0; }
#include "main.h"
