// World VII, the Icebound Fleet: THE BATTLE LINE IN THE ICE. Rebuilt in real space, 2026-12-23.
// Noon under a high thin overcast, on the sea ice between the ships. The sea froze in the middle of the battle: two ships of the line lie
// shut in it, ports open, black under their rime; between them the splashes of the first broadside stand as they rose. A lead of
// black water crosses behind the company, where the selkie sings. A whaleboat lies keel up in the snow. The line goes on to the horizon.
#include "fleet.h"
enum { SNOW = 1, WATER, ICE, HULL, RIG, SPLASH, FARS, SKY, BLOCK, WOODM, ROPE_, ICICLE, IRON, HOLE };
#define WATER_ID 2
#define SKY_ID 8
#define NEARZ 2.4f
#define STEP .8f
#define FARZ 130.f
#define GBOX -16.f, 21.f, -.9f, 20.f, 2.6f, 27.f
#define GCELL .13f
#define SUN_DIR V(.12f, .40f, .80f)
#define SUN_TOP 24.f
#define SUN_SOFT 4.f
static const Ship SA = {9.4f, 2.7f, 4.7f}, SB_ = {8.6f, 2.5f, 4.4f};
static v3 toA(v3 p) { v3 q = p - V(-11.6f, -.85f, 16.8f); q = rotY(q, .10f); return rotX(q, -.06f); }
static v3 toB(v3 p) { v3 q = p - V(12.3f, -.95f, 22.5f); q = rotY(q, -.12f); q = rotX(q, .05f); return rotZ(q, .03f); }
static const v2 WIND = {.94f, -.34f};
static float lead(float x, float z, float &edge) { float c = 10.7f + .22f * x + .6f * sinf(x * .5f) + .35f * ns(V(x * .9f, 1, 0)), w = .55f + .35f * ns(V(x * .45f, 4, 0)) + .22f * ss(-1, 5, x); edge = fabsf(z - c) - w + .10f * ns(V(x * 3.f, 2, z * 3)); return edge; }
static float hole2(float x, float z) { return len2((x - 2.35f) / 1.0f, (z - 7.55f) / .42f) * .42f - .42f + .05f * ns(V(x * 3, 1, z * 5)); }
static float ground(float x, float z, float y) { float e; lead(x, z, e); float bare = ss(-.15f, .35f, ns(V(x * .34f, 9, z * .42f)) + .25f * ss(8.4f, 6.2f, z) * ss(4.f, 1.f, fabsf(x - .6f))); float d = drift(x, z, y, WIND, .34f, 5) * (1 - .85f * bare) * ss(62.f, 26.f, z); d += banked(x, z, V(-9.5f, 0, 13.6f), 5.5f, .9f) + banked(x, z, V(-4.0f, 0, 14.0f), 3.2f, .6f) + banked(x, z, V(8.5f, 0, 19.5f), 5.f, .8f) + banked(x, z, V(15, 0, 19.5f), 6, .9f) + banked(x, z, V(-3.1f, 0, 8.9f), 1.7f, .22f); return d * ss(-.02f, .5f, e) + .05f * ns(V(x * .3f, 0, z * .3f)) - .02f; }
struct Bk { v3 p, r; float t, s; }; static std::vector<Bk> BLK;
static void setup() { ICE_LIGHT = paleIn; for (int i = 0; i < 34; i++) { bool a = i < 16; float x = a ? -17 + 1.0f * i + .7f * h1(i, 1) : 3.6f + .85f * (i - 16) + .6f * h1(i, 1), z = a ? 13.3f + .10f * x * 0 + .7f * h1(i, 2) : 19.4f + .8f * h1(i, 2), s = .28f + .55f * h1(i, 3) * h1(i, 4); BLK.push_back({V(x, s * .3f, z), V(s, s * (.7f + .8f * h1(i, 5)), s * .7f), 6.28f * h1(i, 6), i * 1.7f}); } }
// a shot's splash, frozen as it stood: a fluted foot, a wall of water that thins as it opens, its lip torn into nine tongues that
// lean out and run down into drops. h its height. The wall is one surface from the foot to the lip: solid below, hollow above.
static float splash(v3 p, float h, float seed) { float t = p.y / h, a = atan2f(p.z, p.x), r = len2(p.x, p.z); const float n = 9; if (r > h * .92f || t > 1.4f) return fmaxf(r - h * .8f, p.y - h * 1.3f) + .1f; int sd = (int)(seed * 9);
  float tc = clampf(t, 0, 1.05f), cu = ss(.22f, 1.05f, tc), lob = sinf(a * n + seed), fl = sinf(a * n * 2.f + seed + tc * 2) * .5f + .5f * sinf(a * 31 + 3 * ns(V(cosf(a) * 2, sinf(a) * 2, seed)) + tc * 3);
  float lean = .035f * h * sinf(tc * 2.4f + seed); r = len2(p.x - lean * cosf(seed), p.z - lean * sinf(seed));
  float R = h * (.082f + .10f * sq(ss(.24f, -.02f, tc)) + .27f * cu * cu + .012f * ns(V(cosf(a) * 1.7f, tc * 4.f, sinf(a) * 1.7f + seed))) * (1 + (.03f + .09f * cu) * lob), th = h * (.040f - .022f * cu) + .006f * h * fl * (1 - .4f * cu);
  float in = R - th - r - h * .5f * ss(.60f, .40f, tc);                              // the hollow opens slowly from half height up
  float up = h * (.86f + .20f * h1((int)floorf((a * n + seed - 1.5708f) / 6.2832f + .5f + 99), sd) * sat(.5f + .5f * lob) + .10f * lob + .07f * ns(V(cosf(a) * 5, sinf(a) * 5, seed)));
  float d = smax(fmaxf(r - R - th, in), p.y - up, .015f * h) * .55f;
  for (int i = 0; i < 9; i++) { float b = (1.5708f - seed + 6.2832f * i) / n, k = h1(i, sd, 4); if (k < .22f) continue; v3 e = V(cosf(b), 0, sinf(b)); float r0 = h * .335f, y0 = h * (.90f + .05f * k), out = h * (.10f + .20f * k), dr = h * (.10f + .34f * h1(i, sd, 5)); v3 pr = e * r0 + V(0, y0, 0); float rp = h * .034f;
    for (int j = 1; j <= 5; j++) { float u = j / 5.f; v3 c = e * (r0 + out * (1.6f * u - .6f * u * u)) + V(0, y0 + h * .16f * k * u - dr * u * u * 1.5f, 0); float rc = h * (.034f * (1 - u) * (1 - .3f * u) + .0025f); d = smin(d, cone(p, pr, c, rp, rc) - .10f * rp * sinf(p.y * 60 / h + i), h * .022f); pr = c; rp = rc; }
    float bs = h1(i, sd, 6); if (bs > .35f) { v3 o = e * (r0 + out * .45f) + V(0, y0 + h * .05f * k - dr * .3f, 0); d = smin(d, cone(p, o, o - V(0, h * (.10f + .22f * bs), 0), h * .016f, h * .0015f), h * .02f); } }   // icicles that grew on the tongues since
  return d * .9f; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; if (p.z > 5.f) { put(h, p.z - 4.6f, M + SNOW); return h; }
    { v3 A = V(-3.6f, 3.05f, 3.6f), B = V(.35f, 2.62f, 4.3f); float d = cone(p, A, B, .13f, .095f) - .01f * ns(p * 6); put(h, d, M + WOODM); put(h, icicles(p, A - V(0, .10f, 0), B - V(0, .075f, 0), .11f, .34f, 3), M + ICICLE); put(h, rope(p, V(-2.36f, 2.90f, 3.80f), V(-2.92f, .15f, 3.7f), .030f, .03f), M + ROPE_); put(h, rope(p, V(-2.7f, 2.9f, 3.75f), V(-3.05f, .1f, 3.6f), .026f, .05f), M + ROPE_); }
    { v3 q = p - V(3.5f, 0, 3.75f); float r = len2(q.x + .05f * q.y, q.z), top = q.y - 1.75f - .45f * fr(q.x * 6.3f + q.z * 3.1f) - .25f * fr(q.z * 9); float d = fmaxf(r - .24f + .012f * ns(V(q.x * 9, q.y * 1.5f, q.z * 9)), top * .5f); put(h, d * .9f, M + WOODM); for (float y : {.62f, 1.22f}) put(h, fmaxf(fabsf(r - .245f) - .014f, fabsf(q.y - y) - .045f), M + IRON); put(h, rope(p, V(3.3f, 1.25f, 3.6f), V(2.65f, .02f, 4.2f), .02f, .1f), M + ROPE_); }
    for (int i = 0; i < 5; i++) { v3 c = V(2.75f + .32f * i, .02f + .08f * h1(i, 3), 3.35f + .25f * h1(i, 4)), q = rotZ(rotY(p - c, i * 1.3f), .4f * (h1(i, 5) - .5f)); put(h, iceLump(q, V(.17f, .16f + .20f * h1(i, 7), .15f), 20 + i), M + BLOCK); }
    { v3 q = rotY(p - V(-2.95f, -.12f, 3.35f), .4f); put(h, iceLump(q, V(.62f, .34f, .3f), 9), M + BLOCK); } return h; }
  if (VIS & 1) {
    if (p.y > 2.6f) put(h, p.y - 1.9f, SNOW); else { float e; lead(p.x, p.z, e); float g = ground(p.x, p.z, p.y), hl = p.z < 9 && p.x > 0 ? hole2(p.x, p.z) : 9; float d = (p.y - g) * .72f; d = smax(d, -e * .8f, .05f); d = smax(d, -hl * .7f, .03f); d *= 1 + ss(28, 40, p.z) * p.z * .12f; put(h, d, SNOW); if (e < 1.2f || hl < .6f) put(h, p.y + .26f - (PX < .05f ? .0014f * ns(V(p.x * 2, 0, p.z * 4)) : 0), WATER); }
    { v3 q = toA(p); float B = fmaxf(fmaxf(fabsf(q.x) - 11.4f, fabsf(q.z) - 3.f), fmaxf(q.y - 6.4f, -q.y - .3f)); int k; if (B > .6f) put(h, B * .95f, HULL); else put(h, ship(q, SA, nullptr, k), HULL); if (q.y > 3.f) put(h, rigging(q, SA, 15.f, 3, k) * .85f, RIG); else put(h, 3.6f - q.y + .2f, RIG); if (B < 1.5f) for (float w : {.60f, .80f}) put(h, waleIce(q, SA, w, -8.f, 7.4f, .17f, .85f, w * 9), ICICLE); }
    { v3 q = toB(p); float B = fmaxf(fmaxf(fabsf(q.x) - 10.4f, fabsf(q.z) - 2.8f), fmaxf(q.y - 6.0f, -q.y - .3f)); int k; if (B > .6f) put(h, B * .95f, HULL); else put(h, ship(q, SB_, nullptr, k), HULL); if (q.y > 3.f) put(h, rigging(q, SB_, 14.f, 8, k) * .85f, RIG); else put(h, 3.6f - q.y + .2f, RIG); if (B < 1.5f) for (float w : {.60f, .80f}) put(h, waleIce(q, SB_, w, -7.6f, 6.6f, .18f, .9f, w * 5), ICICLE); }
    put(h, splash(p - V(.55f, -.1f, 16.2f), 3.7f, 1.3f), SPLASH); put(h, splash(p - V(2.15f, -.1f, 17.8f), 2.3f, 2.9f), SPLASH); put(h, splash(p - V(3.9f, -.1f, 15.2f), 1.45f, 4.1f), SPLASH);
    if (p.y < 3 && p.z > 11) for (auto &b : BLK) { v3 q = p - b.p; float r = len(q), R = fmaxf(b.r.x, b.r.y); if (r > R * 1.9f + .3f) { put(h, r - R * 1.5f, BLOCK); continue; } put(h, iceLump(rotZ(rotY(q, b.t), .5f * (h1((int)(b.s * 9), 1) - .5f)), b.r, b.s), BLOCK); }
    // the whaleboat, keel up in the drift, her oars beside her
    { v3 q = p - V(-3.15f, .30f, 8.8f); if (len(q) > 2.4f) put(h, len(q) - 2.1f, WOODM); else { q = rotZ(rotY(q, .16f), .05f); float t = q.x / 1.75f, w = .56f * sqrtf(fmaxf(0, 1 - powf(fabsf(t), 2.4f))), k = len2(q.z / fmaxf(w, .02f), fmaxf(q.y, 0) / (.54f * (1 - .38f * t * t) * powf(fmaxf(.02f, 1 - powf(fabsf(t), 5.f)), .6f))); float d = fmaxf((k - 1) * .40f * fminf(1, w * 2 + .2f), fmaxf(fabsf(q.x) - 1.78f, -q.y - .3f)); float st = fr(k * 0 + atan2f(q.y, fabsf(q.z)) * 5.2f); d += .010f * ss(.12f, .02f, st); d = fminf(d, box(q - V(0, .55f * (1 - .38f * t * t) * powf(fmaxf(.02f, 1 - powf(fabsf(t), 5.f)), .6f), 0), V(1.70f, .045f, .03f), .01f) * .5f); put(h, d * .8f, WOODM); } put(h, cone(p, V(-1.75f, .10f, 8.35f), V(.35f, .07f, 8.75f), .026f, .022f), WOODM); }
    if (p.z > 45) for (int i = 0; i < 6; i++) { v3 q = p - V(-20.f + 9.5f * i, -1.2f, 72.f + 7 * h1(i, 3)); static const Ship T = {8.5f, 2.5f, 5.f}; if (fabsf(q.x) > 14) { put(h, fabsf(q.x) - 12.5f, FARS); continue; } int k; put(h, fminf(ship(q, T, nullptr, k), rigging(q, T, 15.f, i + 11, k)) * .8f, FARS); } }
  if (VIS & 2) { const int M = 1000;   // a powder keg, a rammer and shot spilled on the ice
    { v3 q = p - V(3.75f, .26f, 8.5f); int k; if (len(q) > .8f) put(h, len(q) - .6f, M + WOODM); else put(h, cask(rotY(q, .5f), .20f, .24f, .30f, k) * .8f, M + (k == 1 ? IRON : WOODM)); } put(h, cone(p, V(1.55f, .06f, 8.35f), V(3.2f, .09f, 8.75f), .024f, .024f), M + WOODM); for (v3 c : {V(3.18f, .10f, 8.15f), V(3.36f, .10f, 8.27f), V(3.02f, .09f, 8.32f), V(1.2f, .07f, 8.0f)}) put(h, len(p - c) - .075f, M + IRON); }
  return h; }
static const Lamp LAMPS[] = { {{1.5f, 7.f, 13.f}, {.80f, .88f, .94f}, 1.0f, 26, 0}, {{-1.f, 5.f, 2.6f}, {.70f, .77f, .84f}, .9f, 18, 0} };
#define NLAMP 2
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; int k = 0;
  if (s.id == SKY) { s.al = stormSky(-s.v, .05f, .12f, .60f, .40f, .42f, hex(0x707b86), hex(0x99a3ab), hex(0xbec7cc)); s.sky = 1; return; }
  if (s.id == SNOW) { snowSurf(s); if (id0 < 1000) { float e; lead(p.x, p.z, e); float g = ground(p.x, p.z, p.y); float bare = ss(-.15f, .35f, ns(V(p.x * .34f, 9, p.z * .42f)) + .25f * ss(8.4f, 6.2f, p.z) * ss(4.f, 1.f, fabsf(p.x - .6f))); float hl = p.x > 0 && p.z < 9 ? hole2(p.x, p.z) : 9; (void)g; if (p.y < -.045f && (e < .1f || hl < .1f)) { iceSurf(s, p, V(0, 1, 0), .3f, .5f, .5f, .2f, 3); } else if (bare > .55f + .12f * ns(p * 3)) { iceSurf(s, p, nrm(V(.42f, .3f, 1)), .7f, .9f, .55f, 0, 3); float on, r = rift(V(p.x, 0, p.z * 1.4f), 2.6f, 7, on); s.ln = fmaxf(s.ln, .7f * on * ss(.022f, .006f, r)); s.al = mix3(s.al, V(.55f, .62f, .67f), .5f * ss(.0f, .5f, ns(p * 1.4f) + .4f * ns(V(p.x * 2, 1, p.z * 9)))); } } }
  else if (s.id == WATER) { s.al = hex(0x070c11); s.wet = 1; s.gl = 160; }
  else if (s.id == HULL) { bool a = p.x < 1; v3 q = a ? toA(p) : toB(p); ship(q, a ? SA : SB_, nullptr, k); blackShip(s, k, q.x, q.y, .55f); if (k == 0) { float yb = q.y / (a ? 4.7f : 4.4f); if (fabsf(yb - .70f) < .075f) s.al = mix3(s.al, hex(0x8b8f8e), .45f * (ns(p * 2.3f) > -.3f)); } }
  else if (s.id == RIG) { bool a = p.x < 2.5f; v3 q = a ? toA(p) : toB(p); rigging(q, a ? SA : SB_, a ? 15.f : 14.f, a ? 3 : 8, k); rigSurf(s, k, .6f); }
  else if (s.id == SPLASH) { iceSurf(s, p, V(0, 1, 0), .5f, .5f, .25f, .5f, 5); s.al = mix3(s.al, V(.60f, .68f, .73f), .5f); s.gv = s.gv * .38f; }
  else if (s.id == BLOCK) { iceSurf(s, p, V(.1f, 1, 0), .3f, .5f, .4f, .75f, 7); if (s.n.y > .75f) snowSurf(s); }
  else if (s.id == ICICLE) { icicleSurf(s); s.gv = s.gv * .5f; } else if (s.id == FARS) { s.al = hex(0x3a424b); s.wet = 0; }
  else if (s.id == WOODM) { woodSurf(s, p.x + .2f * p.y, p.y * 1.3f + p.z, hex(0x33302e), hex(0x5b5450), 0); rimed(s, id0 >= 2000 ? .6f : .5f + .5f * ss(.35f, .7f, s.n.y), WINDY); } else if (s.id == IRON) { ironSurf(s); rimed(s, .3f, WINDY); } else if (s.id == ROPE_) { s.al = hex(0xa3aeb6); rimed(s, .8f, WINDY); }
  s.id = id0; }
#include "main.h"
