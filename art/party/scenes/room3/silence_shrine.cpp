// World XII, the White Silence: THE FROZEN SHRINE. Second drawing, 2026-12-23, from its description (bg_silence_shrine.js, first edition, in git).
// The tundra folk's shrine, cut into the foot of a glacier. A low vault of old banded ice on columns where icicles met the floor. A fissure has opened over
// the altar and one blade of daylight comes down it: it stands in the clear ice behind the altar, where the saint froze kneeling with hands raised, a
// halo of black frost where the gold was. In the walls the kneeling dead who came to pray for warmth, each in a niche of their own cutting. At the
// left an arch into a second chamber. The void has torn two pieces out of the ice, and something looks out. Nothing casts a shadow, on purpose.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "cold.h"
#include "tundra.h"
enum { ICE = 1, WATER, FLOOR, COLUMN, ALTAR, SAINT, HALO, VOTARY, ICICLE, CLEAR, LUMP, BOWL, STRIP, CORD, BONE, LAMPID, SKY, FICE };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.2f
#define FARZ 44.f
#define SUN_DIR V(.02f, 1, .10f)
#define SUN_TOP 9.f
#define SUN_SOFT 10.f
#define SUNHIT(p) (fabsf((p).x - .55f + .25f * sinf((p).z * 1.7f)) < .55f && fabsf((p).z - 15.2f) < 1.5f)
#define STEP .66f
#define GBOX -11.f, 11.f, -.6f, 8.6f, 2.4f, 30.f
#ifndef GCELL
#define GCELL .075f
#endif
#define SHAFT 1
#define SHAFT_Z0 13.2f
#define SHAFT_Z1 17.2f
static float shaftat(v3 p) { return p.y > .8f ? .55f + .35f * ns(p * V(2.f, .4f, 2.f)) : 0; }
static const v3 UP = nrm(V(.13f, 1, .10f)), SP = {.6f, 1.25f, 16.7f}; static const float YT = .55f;
static float vaultY(float x, float z) { return 6.3f - .040f * sq(x - .3f) - .06f * fmaxf(6 - z, 0) + .35f * sinf(x * .7f + 1) + 1.6f * expf(-sq((x - .55f) / .9f) - sq((z - 15.2f) / 1.5f)); }
struct Nc { v3 p; float w, h, s; }; static const Nc NC[] = {{{-9.6f, .75f, 13.4f}, .62f, 1.95f, 1}, {{3.4f, 1.0f, 17.1f}, .52f, 1.65f, 2}, {{5.6f, .70f, 16.6f}, .74f, 2.25f, 3}, {{7.7f, 1.15f, 15.4f}, .48f, 1.45f, 4}, {{9.4f, .6f, 13.4f}, .66f, 2.0f, 5}};
static float backZ(float x) { return 17.6f - .030f * sq(x) + .35f * sinf(x * .8f); }
static float air(v3 p) { float L = (p.x + 10.6f - .05f * sq(p.z - 9)) * .9f, R = (10.4f - p.x - .05f * sq(p.z - 9)) * .9f, T = (vaultY(p.x, p.z) - p.y) * .9f, B = (backZ(p.x) - p.z) * .95f; float a = smin(smin(L, R, 1.6f), smin(T, B, 1.6f), 1.4f); float ar = -fmaxf(archPointed(p.x + 6.0f, p.y, 1.95f + .12f * ns(p), 2.0f, 1.0f), 12.f - p.z); float ch = smin(-ell(p - V(-6.6f, 1.6f, 22.5f), V(4.6f, 4.4f, 5.6f)) * .9f, 9.f, .1f); a = smax(a, fminf(ar, 19.5f - p.z), .25f); a = smax(a, ch, .4f); float al = -ell(p - V(SP.x, 2.4f, 17.4f), V(1.75f, 2.75f, 1.9f)); a = smax(a, al, .3f); return a; }
static float hole(v3 p, int k) { return k ? tear(p.x - 6.6f, p.y - 4.25f, .72f, .66f, 2.2f) : tear(p.x + 3.55f, p.y - 4.75f, .86f, .46f, 6.1f); }
struct Cl { v3 p; float r, s; }; static const Cl CO[] = {{{-7.3f, 0, 9.6f}, .52f, 1}, {{7.0f, 0, 10.0f}, .56f, 2}, {{-3.1f, 0, 15.6f}, .30f, 3}, {{4.35f, 0, 14.4f}, .24f, 4}};
static float columnD(v3 p, const Cl &c) { float x = p.x - c.p.x - .10f * sinf(p.y * .8f + c.s), z = p.z - c.p.z, H = vaultY(c.p.x, c.p.z), t = p.y / H; float a = atan2f(z, x), r = c.r * (.62f + .75f * powf(fabsf(t - .42f) * 1.75f, 2.2f)) * (1 + .12f * sinf(a * 5 + c.s + p.y * .7f) + .06f * sinf(p.y * 5 + c.s * 3)); return (len2(x, z) - r) * .7f; }
static v3 lightIn(v3 p) { float r = len(V((p.x - .55f) * 1.1f, (p.y - 3.f) * .55f, (p.z - 16.f) * .8f)); float r2 = len(p - V(-6.5f, 2.5f, 23.f)); return V(.075f, .085f, .105f) + V(.78f, .84f, .90f) * expf(-r / 1.55f) * .95f + V(.30f, .34f, .40f) * expf(-r2 / 3.6f); }
static float deepIn(v3 p) { return p.z < 5.6f ? .3f : fmaxf(-air(p), .0f); }
static void setup() { ICE_LIGHT = lightIn; ICE_DEPTH = deepIn; }
// a kneeling figure in a hide robe, bowed, hands together. .95 tall, facing -z
static float kneeler(v3 p, float bow, float seed) { v3 q = p; q.z += bow * p.y * p.y * .45f; float a = atan2f(q.x, -q.z), y = q.y; float R = .36f - .30f * y + .09f * expf(-sq((y - .60f) / .12f)) - .05f * ss(.68f, .80f, y); R += .018f * ss(.6f, 0, y) * sinf(a * 9 + seed); float d = fmaxf(len2(q.x, q.z * .82f) - fmaxf(R, .02f), fmaxf(-y, y - .84f)) * .8f; d = smin(d, ell(q - V(0, .87f, -.03f), V(.105f, .135f, .125f)), .05f); d = smax(d, -ell(q - V(0, .85f, -.15f), V(.060f, .080f, .05f)), .02f); d = smin(d, ell(q - V(0, .09f, -.20f), V(.27f, .10f, .22f)), .12f); for (float s : {-1.f, 1.f}) d = smin(d, cone(q, V(s * .19f, .62f, -.04f), V(s * .03f, .52f, -.27f), .062f, .040f), .05f); return d * .85f; }
static float saintIce(v3 p) { v3 q = p - SP; float s = 1.45f; q = q * (1 / s); float d = kneeler(q, .02f, 2); for (float k : {-1.f, 1.f}) { d = smin(d, cone(q, V(k * .20f, .64f, -.02f), V(k * .33f, .86f, -.12f), .058f, .044f), .04f); d = smin(d, cone(q, V(k * .33f, .86f, -.12f), V(k * .27f, 1.12f, -.16f), .042f, .030f), .03f); d = smin(d, ell(q - V(k * .265f, 1.17f, -.165f), V(.030f, .055f, .018f)), .02f); } return d * s; }
static float haloD(v3 q, float R, int n) { float r = len2(q.x, q.y), a = atan2f(q.y, q.x) / 6.28318f * n, f = fabsf(fr(a) - .5f) / n * 6.28318f * r; int i = (int)floorf(a); float L = R * (1.25f + .38f * h1(i, n, 3)); float ring = len2(r - R, q.z) - R * .085f, sp = fmaxf(fmaxf(f - R * .075f * (1 - (r - R) / (L - R)), fabsf(q.z) - .012f), fmaxf(r - L, R - r)) * .8f; return fminf(ring, sp); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { if (p.z < 5.8f) { // the cave's near edge: a column and its curtain at either side, the vault's lip overhead
      for (float s : {-1.f, 1.f}) { float x = p.x - s * (4.42f - .10f * fabsf(p.y - 1.2f)); float a = atan2f(p.z - 4.3f, x), r = .56f * (1 + .10f * sinf(a * 5 + p.y * .8f + s) + .05f * sinf(p.y * 5)); float d = len2(x, p.z - 4.3f) - r; if (d < .4f) d -= .05f * cups(p, .3f, 2.f, 1.f); put(h, d * .7f, 2000 + FICE); }
      float ly = 2.86f - .16f * sq(p.x * .28f) + .09f * sinf(p.x * 2.1f) + .05f * sinf(p.x * 5.3f + 1); float lp = smax(ly - p.y, fabsf(p.z - 4.2f) - .45f, .16f); put(h, (lp - .04f * ns(p * 3.f)) * .85f, 2000 + FICE); if (p.y > 1.5f) { float dl = ly - 2.86f; put(h, icicles(p - V(0, dl, 0), V(-3.6f, 2.82f, 3.98f), V(3.6f, 2.82f, 3.98f), .13f, .62f, 3), 2000 + ICICLE); put(h, icicles(p - V(0, dl, 0), V(-3.7f, 2.82f, 4.3f), V(-2.2f, 2.82f, 4.3f), .11f, .95f, 7), 2000 + ICICLE); put(h, icicles(p - V(0, dl, 0), V(2.3f, 2.82f, 4.3f), V(3.7f, 2.82f, 4.3f), .11f, .85f, 8), 2000 + ICICLE); } } else put(h, p.z - 5.3f, 2000 + FICE); if (VIS == 4) return h; }
  if (VIS & 1) {
    float a = air(p), nc = 9; if (a < 2) for (auto &n : NC) { v3 q = p - n.p; float an = atan2f(n.p.x, 6.f) * .9f; q = rotY(q, an); if (len(q - V(0, n.h * .5f, 0)) < 3) nc = fminf(nc, fmaxf(archPointed(q.x + .04f * sinf(q.y * 4 + n.s), q.y, n.w, n.h * .45f, .7f + .15f * n.s) + .05f * ns(p * 3.f), fmaxf(-q.y, q.z - .85f))); }
    if (a > 1.5f) put(h, a - .95f, ICE); else { v3 q = onto(air, p, a); float d = a - iceWall(q, UP, YT, .55f, 7, .85f); d = fmaxf(d, -fmaxf(nc, -.9f - a)); put(h, d * .82f, ICE); }
    { float g = .05f * ns(V(p.x * .5f, 0, p.z * .5f)) + .03f * ns(V(p.x * 1.9f, 1, p.z * 1.9f)); g = fmaxf(g, -.05f + drift(p.x, p.z, p.y, {.8f, .6f}, .20f, 5) * ss(.1f, .5f, ns(V(p.x * .3f, 2, p.z * .3f)) + .6f * expf(-sq((p.x - .55f) / 1.6f) - sq((p.z - 14.5f) / 2.f)))); g += .5f * sq(ss(1.8f, 0, air(V(p.x, .6f, p.z)))); put(h, p.y > 1.6f ? p.y - 1.1f : (p.y - g) * .75f, FLOOR); }
    for (auto &c : CO) { float l = len2(p.x - c.p.x, p.z - c.p.z); if (l < 2) put(h, columnD(p, c) - .02f * ns(p * 4), COLUMN); else put(h, l - 1.6f, COLUMN); }
    if (p.y > 2.5f && p.z > 7) { for (int r = 0; r < 3; r++) { float L = .30f, zr = 10.2f + 2.1f * r; int i = (int)floorf(p.x / L); float k = h1(i, r, 7), g = ns(V(i * .23f, r, 3)); if (g < -.05f || fabsf(p.x) > 8.f) { put(h, .2f, ICICLE); continue; } float zz = zr + .8f * (h1(i, r, 8) - .5f), l = .25f + 1.5f * k * k * k * (.4f + g), y = vaultY((i + .5f) * L, zz) + .32f; v3 q = V((fr(p.x / L) - .5f) * L, p.y - y, p.z - zz); float t = clampf(-q.y / l, 0, 1); put(h, fmaxf(len2(q.x, q.z) - .085f * (.4f + .6f * k) * powf(1 - t, 1.1f) * (1 + .1f * sinf(p.y * 30)) - .002f, fmaxf(-q.y - l, q.y - .1f)) * .7f, ICICLE); } }
    // the altar, its offerings, the saint in the clear ice behind it with the halo
    { v3 q = p - V(.62f, 0, 13.7f); if (len(q - V(0, .5f, 0)) < 2.6f) { float d = box(q - V(0, .80f, 0), V(1.42f, .09f, .44f), .04f) - .02f * ns(p * 4); for (float x : {-1.05f, 0.f, 1.05f}) d = fminf(d, box(q - V(x, .36f, .05f), V(.17f, .38f, .26f), .05f) - .02f * ns(p * 5)); put(h, d * .85f, ALTAR); put(h, box(q - V(.05f, .10f, -.45f), V(1.9f, .10f, .34f), .04f) - .02f * ns(p * 4), ALTAR); if (p.z < 13.5f) put(h, icicles(p, V(-.75f, .73f, 13.24f), V(1.98f, .73f, 13.24f), .14f, .34f, 5), ICICLE); v3 b = q - V(-.62f, .93f, -.10f); put(h, fmaxf(fabsf(ell(b, V(.17f, .11f, .17f))) - .010f, b.y - .02f) * .8f, BOWL); b = q - V(.72f, .93f, -.06f); float se = smin(ell(b, V(.17f, .065f, .07f)), ell(b - V(-.15f, .05f, 0), V(.065f, .06f, .055f)), .05f); put(h, se, BONE); b = q - V(.12f, .92f, -.14f); put(h, fmaxf(ell(b, V(.13f, .06f, .09f)), -ell(b - V(0, .05f, 0), V(.10f, .05f, .065f))), LAMPID); } else put(h, len(q - V(0, .5f, 0)) - 2.1f, ALTAR); }
    if (len(p - SP - V(0, .9f, 0)) < 2.4f) { put(h, saintIce(p), SAINT); put(h, haloD(p - SP - V(0, 1.30f, .16f), .50f, 21), HALO); } else put(h, len(p - SP - V(0, .9f, 0)) - 1.9f, SAINT);
    for (auto &n : NC) { v3 q = rotY(p - n.p, atan2f(n.p.x, 6.f) * .9f) - V(0, .04f, .28f); if (len(q) > 2) { put(h, len(q) - 1.6f, VOTARY); continue; } float k = n.h * .55f; put(h, kneeler(q * (1 / k), .10f + .22f * h1((int)n.s, 3), n.s) * k, VOTARY); put(h, haloD(q - V(0, k * 1.02f, .24f), k * .22f, 13), HALO); }
    // a column that fell and broke, an overturned bowl, prayer strips on a cord
    if (p.y < 1.f && p.x < -.8f && p.x > -6.5f && p.z < 13.5f && p.z > 9.f) { const float S[][4] = {{-5.2f, 12.0f, .52f, .10f}, {-3.9f, 11.8f, .44f, -.16f}, {-2.95f, 11.6f, .30f, .5f}}; int i = 0; for (auto &c : S) { v3 q = rotY(p - V(c[0], .24f, c[1]), c[3]); float a = atan2f(q.z, q.y), r = .27f * (1 + .10f * sinf(a * 5 + i) + .05f * sinf(q.x * 6)); float e = fabsf(q.x) - c[2] + .10f * ns(V(q.y * 5, q.z * 5, i + 1.f)) + .06f * q.y; put(h, smax(len2(q.y, q.z) - r, e, .03f) * .75f, COLUMN); i++; } for (int j = 0; j < 6; j++) { v3 c = V(-5.8f + .75f * j + .3f * h1(j, 2), .06f, 11.0f + 1.4f * h1(j, 3)); put(h, iceLump(rotY(p - c, j * 1.3f), V(.13f, .07f, .10f) * (.6f + h1(j, 4)), 9.f + j), LUMP); } } else put(h, fmaxf(fmaxf(fmaxf(p.y - 1.f, p.x + .8f), -6.5f - p.x), fmaxf(p.z - 13.5f, 9.f - p.z)) + .15f, LUMP);
    if (p.x > 1.8f && p.x < 6.9f && p.y > 1.8f && p.y < 4.2f && p.z > 13.4f && p.z < 15.6f) { v3 a = V(4.3f, 3.35f, 14.4f), b = V(6.9f, 3.0f, 14.9f); put(h, rope(p, a, b, .019f, .22f), CORD); float u = (p.x - a.x) / (b.x - a.x), i = clampf(floorf(u * 9), 0, 8), k = (i + .5f) / 9; v3 c = V(mixf(a.x, b.x, k), mixf(a.y, b.y, k) - .22f * 4 * k * (1 - k), mixf(a.z, b.z, k)); v3 q = p - c; float L = .40f + .35f * h1((int)i, 3); float w = .018f + .045f * ss(0, -.10f, q.y) * (1 - .35f * h1((int)i, 5)) * (1 + .25f * ns(V(q.y * 9, i, 1))); L += .06f * ns(V(q.x * 40, i, 2)); put(h, fmaxf(fmaxf(fabsf(q.z - .05f * sinf(q.y * 7 + i) * sat(-q.y * 3)) - .006f, fabsf(q.x - .05f * (h1((int)i, 6) - .5f) * -q.y * 4 - .015f * sinf(q.y * 6 + i)) - w), fmaxf(q.y - .02f, -q.y - L)) * .7f, STRIP); put(h, len(q - V(0, .0f, 0)) - .026f, STRIP); } else put(h, fmaxf(fmaxf(fmaxf(1.8f - p.x, p.x - 6.9f), fmaxf(1.8f - p.y, p.y - 4.2f)), fmaxf(13.4f - p.z, p.z - 15.6f)) + .12f, STRIP); }
  return h; }
static const Lamp LAMPS[] = {
  {{.6f, 3.4f, 14.2f}, {.90f, .95f, 1.f}, 1.9f, 12, 0},        // the blade of daylight, thrown back by the ice it stands in
  {{-6.4f, 2.6f, 20.5f}, {.66f, .74f, .84f}, 1.6f, 8, 0},       // the second chamber
  {{0.f, 3.f, 2.6f}, {.50f, .55f, .63f}, .75f, 17, 0},
};
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0);
  auto grey = [&](float k) { float l = dot(s.al, V(.3f, .4f, .3f)); s.al = mix3(s.al, V(l, l * 1.01f, l * 1.05f), k); float g = dot(s.gv, V(.3f, .4f, .3f)); s.gv = mix3(s.gv, V(g * .96f, g * 1.0f, g * 1.06f), k); };
  if (s.id == ICE || s.id == FICE) { v3 q = s.id == ICE ? onto(air, p, air(p)) : p; iceSurf(s, q, UP, s.id == ICE ? YT : .4f, 1.f, .55f, .75f, 7); grey(.72f); if (s.id == ICE) for (int k = 0; k < 2; k++) { float t = hole(p, k); if (p.z > 11 && t < .05f && taken(s, t)) { float cx = k ? 6.6f : -3.55f, cy = k ? 4.25f : 4.75f; float zc = k ? 14.1f : 16.2f; v3 e = V(s.v.x / s.v.z * zc, 1.2f + s.v.y / s.v.z * zc, 0);   /* the eye lies on its own plane in the dark: on the broken wall it came out in shards */ voidEye(s, e.x - cx - .02f, e.y - cy, k ? .30f : .34f, k ? .2f : -.1f); if (k) voidEye(s, e.x - cx - .42f, e.y - cy - .24f, .11f, .5f); } } }
  else if (s.id == FLOOR) { snowSurf(s); s.al = V(1, 1.01f, 1.04f) * (s.al.y * .62f); s.gv = s.gv * .3f; if (ns(p * 1.1f) + .4f * ns(p * 3.f) < -.05f && s.n.y > .9f) { iceSurf(s, p, nrm(V(.4f, .3f, 1)), .5f, .7f, .7f, 0, 3); grey(.72f); s.wet = 1; } }
  else if (s.id == COLUMN || s.id == LUMP || s.id == ALTAR) { iceSurf(s, p, nrm(V(.1f, 1, .1f)), .22f, .5f, s.id == ALTAR ? .3f : .45f, .7f, 5); grey(.72f); float a = fr(atan2f(p.z, p.x) * 8 + 2 * ns(p * V(2, .4f, 2))); if (s.id == COLUMN) s.ln = fmaxf(s.ln, .25f * ss(.12f, .03f, fminf(a, 1 - a))); }
  else if (s.id == SAINT) { float n = fbm(p * 5.f, 3); s.al = V(.30f, .315f, .335f) * (1 + .3f * n); s.gv = V(.16f, .175f, .19f) * (.6f + .6f * ss(0, 1.6f, p.y - SP.y)); float f = fr(atan2f(p.x - SP.x, SP.z - p.z) * 5 + p.y * .4f + .5f * ns(p * 3.f)); s.ln = .35f * ss(.10f, .03f, fminf(f, 1 - f)) * (p.y < SP.y + 1.05f); }
  else if (s.id == HALO) { s.al = V(.028f, .029f, .036f); s.wet = .7f; s.gl = 14; }
  else if (s.id == VOTARY) { hideSurf(s, p.x * .8f, p.y * .9f + p.z * .4f, 5, .52f); s.al = s.al * V(.62f, .64f, .68f); }
  else if (s.id == ICICLE) { icicleSurf(s); grey(.7f); }
  else if (s.id == BOWL || s.id == BONE) ivorySurf(s, p.x); else if (s.id == LAMPID) { s.al = V(.13f, .13f, .14f); s.wet = .3f; rimed(s, .3f, no); }
  else if (s.id == STRIP) { s.al = mix3(V(.45f, .43f, .39f), V(.66f, .64f, .59f), h1((int)floorf(p.x * 3.5f), 2)); float l = fr(p.y * 11); s.ln = .4f * ss(.12f, .04f, fabsf(l - .5f)) * ss(-.1f, .2f, ns(p * 9.f)); rimed(s, .25f, no); }
  else if (s.id == CORD) s.al = V(.40f, .36f, .31f);
  s.id = id0; }
#include "main.h"
