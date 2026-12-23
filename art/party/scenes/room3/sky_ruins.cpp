// World XV, the Torn Sky: THE FLOATING STAIR. Rebuilt in real space, 2026-12-23, from its description.
// The processional stair of heaven, that climbed to the summit. When the sky tore the stair broke: over our landing its flights have come apart
// and drift up and away along the stair's own line, each a little farther from the last and a little more turned, one slow motion. Their piers have
// snapped, and the lower drums hang sinking under them. It climbs toward a rent at the upper left, where the light of heaven still pours through.
// A halo as big as a house, fallen from a statue, hangs broken over the upper flights. On the right a wall of storm, a torn place in it, and
// something looking in; an island of heaven before it, moored by a chain, its waterfalls blowing away to nothing.
#include "sky_things.h"
enum { PAVE = 1, STONE, GILT, CLOUD, ROCK, SKYM, FALLW, IRON, STAT, CHUR };
#define SKY_ID 6
#define NEARZ 2.6f
#define MIDRECT 280, 230, 1280, 430
#define FARZ 460.f
#define STEP .62f
#define SUN_DIR V(-.60f, .62f, .42f)
#define SUN_TOP 22.f
#define SUN_SOFT 14.f
#define GBOX -15.f, 20.f, -1.5f, 17.f, 2.8f, 36.f
#define GCELL .13f
#define VOLUME 1
#define VOL_Z0 14.f
#define VOL_Z1 230.f
#define VOL_N 44
static const float ZE = 15.6f;                                                         // where the landing ends
static void setup() {}
// a flight in its own space: climbs toward -X at 31 degrees; its foot at the origin; n steps, 3.2 deep in z. Under it one half of a flying arch, and a stump of pier at its foot
static const float RI = .235f, TR = .385f;
static float flight(v3 p, int n, float pier, int seed, int &part) { part = 0; float Lx = n * TR, Hy = n * RI; float b = box(p - V(-Lx * .5f, Hy * .5f - 1.f, 0), V(Lx * .5f + .8f, Hy * .5f + 3.f + pier * .5f, 1.9f)); if (b > .7f) return b - .2f; float u = -p.x; float st = (floorf(u / TR) + 1) * RI, nose = fr(u / TR); float y = p.y - clampf(st, 0, Hy); float slp = (p.y - u * RI / TR) * .853f; float top = fmaxf(y * .9f, slp - .24f); (void)nose; float z = fabsf(p.z) - 1.6f; float ends = fmaxf(-u, u - Lx); ends += .22f * ns(V(p.y * 1.3f, seed, p.z * 1.3f)) + .10f * ns(p * 3.1f + V(seed, 0, 0)); Block bl = ashlar(p.x, p.y, .42f, .85f, .8f, seed);
  // the body of it, thick at the foot, thin where the arch rises
  float t = sat(u / Lx), R = Lx * .92f, cy = -Hy * .55f; float arch = R * .62f - len2((u - Lx * 1.02f) * .72f, (p.y - cy - t * Hy * .4f) * 1.0f); float under = -slp - mixf(1.5f, .62f, t); float d = fmaxf(fmaxf(top, z - bl.out * 1.3f), ends); d = fmaxf(d, fmaxf(under, fminf(arch * .8f, under + .7f)));
  // the pier it stood on, broken
  float pr = fmaxf(fmaxf(fabsf(u - .75f) - .62f, fabsf(p.z) - 1.35f), fmaxf(p.y - .2f, -pier - .35f * ns(V(p.x * 1.6f, seed, p.z * 1.6f)) - p.y)); pr -= ashlar(p.z + p.x, p.y, .5f, .9f, .9f, seed + 3).out; float cp = box(V(u - .75f, p.y + .72f, p.z), V(.75f, .13f, 1.5f), .03f); d = fminf(d, fminf(pr, cp));
  // parapets, a gilt rail along each
  float w = fmaxf(fmaxf(fabsf(fabsf(p.z) - 1.48f) - .11f, fabsf(slp - .42f) - .46f), ends + .05f); float bu = fr(u / .46f) - .5f; float hole = fmaxf(fabsf(bu) * .46f - .13f, fabsf(slp - .42f) - .24f); w = fmaxf(w, -hole); d = fminf(d, w); float ra = fmaxf(fmaxf(fabsf(fabsf(p.z) - 1.48f) - .17f, fabsf(slp - .92f) - .075f), ends + .1f); if (ra < d) { d = ra; part = 1; } float nw = box(V(fabsf(u - Lx * .5f) - Lx * .5f + .28f, p.y - (u > Lx * .5f ? Hy : 0) - .62f, fabsf(p.z) - 1.48f), V(.21f, .80f, .21f), .03f); if (nw < d) { d = nw; part = 0; } return d * .8f; }
struct Fl { v3 o; float rx, ry, rz; int n; float pier; }; static const Fl FL_[] = {{{13.2f, .10f, 17.4f}, 0, .06f, 0, 11, .2f}, {{8.55f, 3.25f, 18.0f}, .02f, .05f, -.03f, 10, 2.2f}, {{4.15f, 6.35f, 18.9f}, -.05f, .12f, .035f, 10, 1.9f}, {{-.75f, 9.85f, 20.6f}, .09f, .22f, -.07f, 9, 1.4f}};
static float drum(v3 p, float r, float h, int s) { return fmaxf(fmaxf(fabsf(p.x) - r, fabsf(p.z) - r * 1.6f), fabsf(p.y) - h - .12f * ns(V(p.x * 2, s, p.z * 2))) - .03f + .04f * ns(p * 2.f); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // left, the newel of the landing with a small kneeling host on it. Right, a stone of the stair hanging at the edge, burned
    { v3 q = p - V(-3.85f, 0, 3.9f); float d = box(q - V(0, .55f, 0), V(.62f, .75f, .50f), .03f), dc = box(q - V(0, 1.36f, 0), V(.76f, .10f, .62f), .03f); if (d < .2f) { bool sd = fabsf(q.x) - .62f > fabsf(q.z) - .5f; d -= ashlar(sd ? q.z : q.x, q.y, .42f, .8f, .6f, 3).out; } put(h, d * .85f, M + STONE); put(h, dc, M + GILT); int pt; float k = kneel((q - V(-.12f, 1.46f, 0)) * (1 / 1.0f), pt, 2); put(h, k, M + (pt ? GILT : STAT)); }
    { v3 q = p - V(3.75f, .55f, 3.7f); q = rotZ(rotY(q, .5f), .35f); float d = box(q, V(.55f, .30f, .40f), .05f) + .06f * ns(q * 2.f) + .015f * ns(q * 7.f); put(h, d * .85f, M + STONE); q = rotZ(rotY(p - V(3.05f, 1.42f, 3.9f), -.4f), -.5f); d = box(q, V(.20f, .13f, .16f), .03f) + .04f * ns(q * 4.f); put(h, d * .85f, M + STONE); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    // the landing
    { float e = p.z - ZE - .5f * ns(V(p.x * .5f, 1, 2)) - .25f * ns(V(p.x * 1.9f, 1, 5)); if (p.y > 1.2f || e > 1.5f) put(h, fmaxf(p.y - .8f, e - 1.f), PAVE); else { Block b = paving(p.x, p.z, 1.05f, 1.7f, .9f, 7); put(h, fmaxf(fmaxf((p.y - b.out) * .75f, (e - ashlar(p.x, p.y, .5f, 1.1f, 1.f, 6).out) * .8f), -p.y - 1.6f - .5f * ns(V(p.x * .7f, 1, p.z))), PAVE); } }
    // the flights, and what fell from under them
    { int k = 0; for (auto &f : FL_) { v3 q = p - f.o; q = rotY(q, f.ry); q = rotZ(q, f.rz); q = rotX(q, f.rx); int pt; float d = flight(q, f.n, f.pier, k + 4, pt); put(h, d, pt ? GILT : STONE); k++; } }
    { static const float D[][5] = {{7.75f, -.1f, 18.0f, .16f, 1}, {7.95f, -1.7f, 18.2f, .3f, 2}, {3.4f, 3.0f, 19.0f, -.2f, 3}, {3.75f, .95f, 19.3f, -.42f, 4}, {-1.4f, 7.1f, 20.8f, .25f, 5}, {-1.0f, 5.0f, 21.f, .5f, 6}, {-.6f, 2.3f, 21.4f, .9f, 7}}; for (auto &d : D) { v3 q = p - V(d[0], d[1], d[2]); if (len(q) > 2.4f) { put(h, len(q) - 1.8f, STONE); continue; } q = rotX(rotZ(q, d[3]), d[3] * .4f); put(h, drum(q, .60f, .48f - .02f * d[4], (int)d[4]) * .8f, STONE); } }
    // single steps going up after the last flight
    for (int i = 0; i < 7; i++) { v3 c = V(-4.9f - 1.25f * i - .10f * i * i, 12.6f + .95f * i + .03f * i * i, 21.8f + .8f * i); v3 q = p - c; if (len(q) > 3.f) { put(h, len(q) - 2.3f, STONE); continue; } q = rotX(rotZ(rotY(q, .3f + .12f * i), .10f * i), .08f * i); put(h, box(q, V(.34f, .12f, 1.5f - .1f * i), .03f) + .03f * ns(q * 3.f), STONE); }
    // the halo
    { v3 q = p - V(4.6f, 7.0f, 26.5f); if (len(q) > 9.f) put(h, len(q) - 7.6f, GILT); else { q = rotY(q, .38f); q = rotX(q, .16f); float r = len2(q.x, q.y), a = atan2f(q.y, q.x); float d = fmaxf(fabsf(r - 5.4f) - .46f, fabsf(q.z) - .22f); float gap = (fabsf(remainderf(a - 1.05f, 6.28318f)) - .62f) * r; d = smax(d, -gap - .25f * ns(V(q.x, q.y, 1) * 1.4f), .05f); d = fminf(d, smax(fmaxf(fabsf(r - 4.75f) - .07f, fabsf(q.z) - .12f), -gap, .05f)); for (int i = 0; i < 3; i++) { float a0 = 1.52f - .36f * i, o = .9f + .75f * i; v3 c = V(cosf(a0) * (5.4f + o), sinf(a0) * (5.4f + o), .4f * i); v3 k = rotZ(q - c, a0 + .22f * i); d = fminf(d, (box(k, V(.46f, .80f - .08f * i, .22f), .02f) + .05f * ns(k * 2.f))); } d += .03f * ss(.06f, .02f, fabsf(fr(a * 24 / 6.28318f) - .5f) * r * .26f) * (r > 5.f); put(h, d * .8f, GILT); } }
    // the island with its cathedral, its waterfalls, its chain
    { v3 q = p - V(47.f, 14.5f, 88.f); if (box(q - V(0, 0, 0), V(21, 26, 15)) > 6) put(h, box(q, V(21, 26, 15)) - 3, ROCK); else { float r = len2(q.x * .82f, q.z * 1.1f), y = -q.y; float R = 14.5f * powf(sat(1 - y / 24.f), .72f) + 1.6f * ns(V(q.x * .16f, q.y * .10f, q.z * .16f)); float d = fmaxf(r - R - 1.2f * fabsf(ns(V(q.x * .5f, q.y * .06f, q.z * .5f))) - .5f * ns(q * .7f), -y - .4f * ns(V(q.x * .3f, 1, q.z * .3f))); put(h, d * .6f, ROCK); int pt; float c = house(rotY(q - V(-6.5f, 0, -4.f), .25f) * (1 / 1.f), 7.f, 13.f, 5.f, 4.2f, 5, pt); put(h, c, CHUR); float tw = fmaxf(fmaxf(fabsf(q.x - 6.5f) - 1.7f, fabsf(q.z + 1.f) - 1.7f), q.y - 13.f); tw = fminf(tw, fmaxf(fmaxf(fabsf(q.x - 6.5f), fabsf(q.z + 1.f)) - 1.9f * sat(1 - (q.y - 13.f) / 7.5f), fmaxf(13.f - q.y, q.y - 20.5f)) * .9f); tw = fmaxf(tw, -fmaxf(archPointed(fabsf(q.x - 6.5f) - .7f, q.y - 8.f, .38f, 2.2f), fmaxf(8.f - q.y, q.z + 1.8f))); put(h, tw, CHUR); for (int i = 0; i < 4; i++) { float x = -13.5f + 2.6f * i; float a = fmaxf(fabsf(archPointed(q.x - x, q.y, 1.15f, 3.6f)) - .22f, fmaxf(fabsf(q.z + 6.f) - .3f, -q.y)); if (i == 2) a = fmaxf(a, q.y - 3.7f - .5f * ns(q)); put(h, a * .8f, CHUR); }
        for (float x : {-9.8f, 2.6f, 11.4f}) { float u = -q.y / 30.f; float w = .55f + 2.2f * u * u, zz = q.z + 9.8f - (x > 8 ? 2.4f : 0) - 1.2f * u; float f = fmaxf(fmaxf(fabsf(q.x - x - .8f * u * u * 3 - .25f * ns(V(q.y * .4f, x, 1))) - w * (.7f + .5f * ns(V(q.x * 1.8f, q.y * .16f, x))), fabsf(zz) - .10f), fmaxf(q.y - .2f, -q.y - 26.f)); put(h, f * .6f, FALLW); } } put(h, chain(p, V(35.5f, 9.f, 80.f), V(14.2f, 1.1f, 18.8f), .75f, .16f, 2.4f), IRON); }
    // cloud: a sea far below and the wall on the right
    { float y0 = -15.f - .04f * p.z, over = p.y - y0; if (over > 20) put(h, over - 15.f, CLOUD); else put(h, (over - 4.f * ns(V(p.x * .014f, 1, p.z * .011f)) - billow(V(p.x, p.y * 1.3f, p.z * .8f), 17.f) + 3.f) * .55f, CLOUD); v3 q = p - V(128.f, 34.f, 168.f); float d = ell(q, V(66.f, 72.f, 40.f)); if (d < 40.f) d = d - billow(p, 30.f) - 12.f * ns(p * .02f) + 8.f; else d -= 26.f; put(h, d * .42f, CLOUD); q = p - V(-90.f, -6.f, 190.f); d = ell(q, V(62.f, 26.f, 36.f)); if (d < 40.f) d = d - billow(p, 24.f) - 13.f * ns(V(p.x * .022f, p.y * .03f, 5)) - 6.f * ns(p * .05f) + 7.f; else d -= 26.f; put(h, d * .42f, CLOUD); } }
  if (VIS & 2) { const int M = 1000;   // on the landing: a fallen baluster, a broken corner of the stair, gilt off the halo
    { v3 q = rotY(p - V(-3.3f, .09f, 9.3f), .45f); float r = len2(q.y, q.z), y = q.x; put(h, len(q) > 1.f ? len(q) - .7f : fmaxf(r - .055f - .045f * expf(-sq((y + .1f) / .16f)) - .02f * expf(-sq((y - .30f) / .05f)), fabsf(y) - .45f) * .8f, M + STONE); }
    { v3 q = rotY(p - V(3.4f, .26f, 9.7f), -.6f); put(h, len(q) > 1.5f ? len(q) - 1.1f : (box(rotZ(q, .16f), V(.52f, .30f, .36f), .04f) + .05f * fmaxf(0, ns(q * 2.6f)) + .012f * ns(q * 8.f)) * .85f, M + STONE); q = p - V(4.35f, .08f, 9.0f); put(h, len(q) > .7f ? len(q) - .5f : box(rotY(q, .8f), V(.18f, .09f, .13f), .02f) + .02f * ns(q * 7.f), M + STONE); }
    { v3 q = p - V(-.6f, .07f, 10.6f); if (len(q) > 1.4f) put(h, len(q) - 1.1f, M + GILT); else { q = rotY(q, .3f); float r = len2(q.x, q.z + 1.6f), a = atan2f(q.x, q.z + 1.6f); put(h, fmaxf(fmaxf(fabsf(r - 1.6f) - .16f, fabsf(q.y - .05f * q.x) - .05f), (fabsf(a) - .42f) * r + .10f * ns(q * 5.f)) * .8f, M + GILT); } } }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .02f, p.y * .03f, p.z * .014f), 4); // the light of heaven falling from the rent, in broad shafts
  v3 L = V(-.60f, .62f, .42f); float t = (90.f - p.z) / L.z; v3 q = p + L * t; float a = q.x * .06f + q.y * .028f; float bars = ss(.05f, .4f, ns(V(a * 1.9f, 3, 1)) + .3f * ns(V(a * 5.f, 4, 1)) + .15f); float in = ss(-10.f, -34.f, p.x - .30f * p.z + (p.y - 14.f) * .55f - 9.f); k = (.0052f * bars * in + .0016f) * (1 + .6f * n); return mix3(V(.32f, .26f, .38f), V(1.0f, .80f, .50f), sat(in * .4f + bars * in)); }
static const Lamp LAMPS[] = { {{-9.f, 11.f, 8.f}, {1.f, .82f, .56f}, 2.2f, 32, 0}, {{9.f, 5.f, 6.f}, {.56f, .50f, .74f}, 1.5f, 26, 0}, {{-60.f, 60.f, 150.f}, {1.f, .80f, .54f}, 7.f, 190, 0}, {{60.f, 24.f, 70.f}, {.56f, .48f, .74f}, 3.f, 80, 0} };
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 D = hex(0x67636c), L = hex(0xb4aca4);
  switch (s.id) {
    case SKY_ID: { static const Storm K = {{.30f, .25f, .33f}, {.13f, .11f, .17f}, {.25f, .21f, .29f}, {.30f, .22f, .12f}, .62f, -.02f}; stormSky(s, K, -.7f, .7f, 3); v3 d = -s.v; float az = d.x / d.z, el = d.y / d.z; float g = expf(-sq((az + .66f) / .40f) - sq((el - .44f) / .30f)); s.al = s.al + V(.95f, .72f, .38f) * g; if (g > .6f) s.ln *= .3f;
      float ex = az - .885f, ey = el - .315f, t = rent(ex, ey, .19f, .105f, 6.f); if (t < 0) { float ln; s.al = voidEye((ex - .01f) / .125f, (ey - .005f) / .125f, -.12f, -.02f, hex(0x7a6a9c), ln); s.ln = .8f * ln; if (t > -.03f) s.al = V(.60f, .52f, .70f); } break; }
    case CLOUD: { if (p.y < -9.f - .04f * p.z) cloudSurf(s, hex(0x3c3448), hex(0x9a8c94), 0, 17.f, 1.3f, .8f); else cloudSurf(s, hex(0x342c40), hex(0xa4969c), .04f, p.x > 30 ? 30.f : 24.f); float w = expf(-sq((p.x + 70.f) / 90.f)); s.al = mix3(s.al * V(.60f, .55f, .74f), s.al * V(1.42f, 1.16f, .84f), w); s.gv = V(.022f, .018f, .030f) + V(.05f, .035f, .015f) * w;
      if (p.x > 70) { float ex = p.x / p.z - .885f, ey = (p.y - 1.2f) / p.z - .315f, t = rent(ex, ey, .19f, .105f, 6.f); if (t < 0) { float ln; v3 c = voidEye((ex - .01f) / .125f, (ey - .005f) / .125f, -.12f, -.02f, hex(0x7a6a9c), ln); s.ln = .8f * ln; if (t > -.03f) c = V(.60f, .52f, .70f); s.al = c; s.gv = c * .9f; s.sky = 1; } } break; }   // the tear goes through the storm wall
    case PAVE: { if (p.y < -.12f) { paleSurf(s, ashlar(p.x, p.y, .5f, 1.1f, 1.f, 6), D, L); break; } Block b = paving(p.x, p.z, 1.05f, 1.7f, .9f, 7); paleSurf(s, b, D * .95f, L * .92f); s.wet = .4f; s.gl = 24; burned(s, strike(p.x - 2.6f, (p.z - 9.4f) * 1.25f, 3.6f, 9)); float q = .72f * p.x + .69f * (p.z - 6), w = -.69f * p.x + .72f * (p.z - 6); float g = fminf(fabsf(fr(q / 5.2f + .3f) - .5f) * 5.2f, fabsf(fr(w / 5.2f + .1f) - .5f) * 5.2f); if (g < .10f && ns(p * .8f) < .25f) giltSurf(s, p.x, p.z, .24f); if (g > .10f && g < .118f) s.ln = .6f; break; }
    case STONE: { Block b{0, 9, .6f, .3f, 0, 0}; if (id0 >= 2000 && p.x < 0) { v3 q = p - V(-3.85f, 0, 3.9f); bool sd = fabsf(q.x) - .62f > fabsf(q.z) - .5f; b = ashlar(sd ? q.z : q.x, q.y, .42f, .8f, .6f, 3); } else if (id0 < 1000) { int k = 0; float bd = 1e9f; for (auto &f : FL_) { v3 q = p - f.o; q = rotY(q, f.ry); q = rotZ(q, f.rz); q = rotX(q, f.rx); int pt; float d = flight(q, f.n, f.pier, k + 4, pt); if (d < bd) { bd = d; if (d < .1f) { b = q.y < -.6f && -q.x < 1.5f ? ashlar(q.z + q.x, q.y, .5f, .9f, .9f, k + 7) : ashlar(q.x, q.y, .42f, .85f, .8f, k + 4); float sl = q.y + q.x * RI / TR; if (sl > -.25f) { float n = fr(-q.x / TR); b.edge = fminf(n, 1 - n) * TR + .01f; } } } k++; } } paleSurf(s, b, D, L); if (id0 < 1000) burned(s, strike((p.x - 6.4f), (p.y - 3.6f), 3.6f, 3)); if (id0 >= 2000) burned(s, strike(p.x - 3.6f, p.y - .6f, 1.f, 3)); break; }
    case GILT: giltSurf(s, p.x + p.z * .6f, p.y + (id0 >= 1000 && id0 < 2000 ? p.z : 0), id0 >= 1000 ? .16f : .42f); break;
    case STAT: s.al = mix3(hex(0x8c868a), hex(0xc8c0b6), .5f + .5f * ns(p * 3.f)); burned(s, strike(p.x + 3.9f, p.y - 2.1f, .8f, 7)); break;
    case ROCK: { float n = fbm(p * .3f, 4), f = fr(p.x * .35f + .8f * ns(p * .12f)); s.al = mix3(hex(0x423c4c), hex(0x827888), .4f + .7f * n); if (p.y > 14.2f) s.al = mix3(s.al, hex(0x8c8a72), .6f); s.ln = .35f * ss(.08f, .02f, fminf(f, 1 - f)) * ss(-.1f, .3f, ns(p * .2f)); break; }
    case CHUR: { float j = fr(p.y / .9f); s.al = mix3(hex(0x7a7480), hex(0xb0a8a4), .5f + .6f * fbm(p * .5f, 3)); s.ln = .25f * ss(.10f, .03f, fminf(j, 1 - j)); break; }
    case FALLW: s.al = mix3(hex(0x9490a8), hex(0xd8d4dc), .5f + .5f * ns(V(p.x * 3, p.y * .25f, 1))); s.gv = V(.10f, .10f, .13f); break;
    case IRON: s.al = hex(0x4a4650); s.wet = .5f; break;
  }
  s.id = id0; }
#include "main.h"
