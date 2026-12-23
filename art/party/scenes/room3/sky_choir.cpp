// World XV, the Torn Sky: THE CHOIR OF HEAVEN. Rebuilt in real space, 2026-12-23, from its description.
// The choir where heaven sang. The walls go up in four storeys, bay after bay: the stalls of the host under their pinnacled canopies; a gallery
// behind a gilt parapet, its arches peopled with carved singers; a row of small lancets; and the tall windows, still gold with the light outside.
// It falls from those on the left in long bars across the middle of the floor, where an eagle holds the last hymnal open. At the end stands the
// great organ, its pipes run into one another where the strike went through. On the right the wall is torn open on the storm, and something looks in.
#include "sky_things.h"
enum { FLOOR = 1, OAKD, STONE, GILT, WINDOW, SKYM, DARKD, STAT, BOOK, PIPE, PAPERM };
#define SKY_ID 6
#define NEARZ 2.6f
#define MIDRECT 380, 190, 1200, 430
#define FARZ 95.f
#define STEP .60f
#define SUN_DIR V(-.36f, 1, -.07f)
#define SUN_TOP 15.f
#define SUN_SOFT 14.f
#define SUNHIT(p) (gobo(p) > .01f)
#define GOBO(p) gobo(p)
#define SHAFT 1
#define SHAFT_Z0 9.f
#define SHAFT_Z1 44.f
#define GBOX -11.6f, 11.6f, -.4f, 20.f, 2.8f, 50.f
#define GCELL .12f
static const float XL = -9.3f, XR = 8.7f, ZB = 47.f, BAY = 4.8f, B0 = 6.9f;             // the walls, the end, a bay, where the bays start counting
static void setup() {}
static float gobo(v3 p) { float t = (p.x - XL) / .36f, y = p.y + t, z = p.z - .07f * t; float f = (fr((z - B0) / BAY) - .5f) * BAY; int b = (int)floorf((z - B0) / BAY); if (b == 3 || b < 0) return 0; float o = archPointed(f, y - 17.2f, 1.45f, 5.0f, .8f); o = fmaxf(o, 17.2f - y); float m = fminf(fabsf(fabsf(f) - .5f) - .07f, 9.f); return ss(.12f, -.12f, o) * mixf(.35f, 1.f, ss(-.05f, .05f, m)) * (b == 0 ? .55f : b == 1 ? 1.f : .6f); }
static float holeR(v3 p) { return tear(p.z - 14.2f, p.y - 9.4f, 5.6f, 5.4f, 5.f); }        // the torn place in the right wall
// one side of the hall: a metres out from the wall's plane, u along it, s which side. id: which stuff
static float side(v3 p, float a, float u, int sd, int &id) { id = STONE; float bf = fr((u - B0) / BAY), f = (bf - .5f) * BAY; int b = (int)floorf((u - B0) / BAY); float y = p.y; float fe = BAY * .5f - fabsf(f);
  if (a > 2.7f) return a - 2.3f;
  // the face, with its gallery arch, its lancets, its window
  float d = a; if (y > 6.f && y < 26.f) { Block w = ashlar(u, y, .5f, 1.0f, .6f, 5 + sd); d -= w.out; }
  float ga = fmaxf(archPointed(f, y - 6.3f, 1.75f, 2.7f, .7f), 6.3f - y); d = smax(d, -fmaxf(ga, -a - 1.5f), .06f); float tf = (fr(f / .92f) - .5f) * .92f, tr = fmaxf(fmaxf(archPointed(tf, y - 12.0f, .28f, 1.5f, .9f), 12.0f - y), fabsf(f) - 1.84f); d = smax(d, -fmaxf(tr, -a - .6f), .03f); float cw = fmaxf(archPointed(f, y - 15.6f, 1.6f, 5.4f, .8f), 15.6f - y); d = smax(d, -fmaxf(cw, -a - .45f), .05f);
  float g = fmaxf(fmaxf(-ga, ga - .22f), fabsf(a - .04f) - .10f); if (g < d) { d = g; id = GILT; } g = fmaxf(fmaxf(-cw, cw - .16f), fabsf(a - .03f) - .08f); if (g < d) { d = g; id = GILT; }
  { float wn = fabsf(a + .42f) - .05f; wn = fmaxf(wn, cw); if (wn < d) { d = wn; id = WINDOW; } float mu = fmaxf(fminf(fabsf(fabsf(f) - .53f) - .06f, fminf(fabsf(len2(f, y - 21.6f) - .62f) - .07f, fabsf(y - 18.5f) - .05f)), fmaxf(cw, fabsf(a + .30f) - .10f)); if (mu < d) { d = mu; id = STONE; } }
  // the shafts between the bays, up to the vault, and the strings
  { float r = len2(fe, a - .12f) - .20f; r = fminf(r, len2(fe - .27f, a - .02f) - .12f); r -= .05f * expf(-sq((fr(y / 5.4f + .1f) - .5f) / .012f)); if (r < d) { d = smin(d, r, .02f); if (r < .02f) id = STONE; } } for (float l : {11.3f, 15.0f}) { float s2 = box(V(a, y - l, 0), V(.24f, .13f, 9), .03f); if (s2 < d) { d = s2; id = GILT; } }
  // the gallery: floor, gilt parapet; one bay on the left has lost it
  { float fl = box(V(a - .35f, y - 5.75f, 0), V(.78f, .20f, 99), .04f); fl = fminf(fl, box(V(a - .25f, y - 5.45f, 0), V(.55f, .14f, 99), .04f)); if (fl < d) { d = fl; id = STONE; } bool gone = sd == 0 && b == 2; float pu = (fr(u / .40f) - .5f) * .40f; float pr = fmaxf(fabsf(a - 1.0f) - .055f, fabsf(y - 6.42f) - .46f); pr = fmaxf(pr, -fmaxf(archPointed(pu, y - 6.10f, .13f, .34f, .8f), 6.10f - y)); pr = fminf(pr, box(V(a - 1.0f, y - 6.92f, 0), V(.12f, .06f, 99), .02f)); pr = fminf(pr, box(V(a - 1.0f, y - 6.42f, fe), V(.12f, .56f, .12f), .02f)); if (gone) pr = fmaxf(pr, 1.5f - fabsf(f) - .4f * ns(V(y * 3, u * 3, 1))); if (pr < d) { d = pr; id = GILT; } }
  // the stalls: a platform, seats between arms, tall backs, pinnacled canopies leaning out
  { float su = fr(u / .96f) - .5f, x = su * .96f; int si = (int)floorf(u / .96f); float st = box(V(a - .9f, y - .16f, 0), V(1.05f, .20f, 99), .02f); st = fminf(st, box(V(a - .55f, y - .62f, 0), V(.48f, .30f, 99), .03f)); float arm = fmaxf(fabsf(fabsf(x) - .48f) - .045f, fmaxf(a - 1.12f - .10f * sinf(y * 5), y - 1.28f)); st = fminf(st, arm); st = fminf(st, box(V(a - 1.72f, y - .62f, 0), V(.09f, .52f, 99), .02f)); st = fminf(st, box(V(a - 1.72f, y - 1.16f, 0), V(.20f, .045f, 99), .015f)); float bk = fmaxf(a - .16f, y - 3.3f); bk = fmaxf(bk, -fmaxf(fmaxf(archPointed(x, y - 1.35f, .36f, 1.05f, .8f), 1.35f - y), .06f - a)); st = fminf(st, bk); float cp = fmaxf(fabsf(x) - .055f, fmaxf(a - .30f, y - 4.6f)); cp = fmaxf(cp, 3.0f - y); (void)cp;
    float dep = .85f; float cn = fmaxf(fmaxf(a - dep, 2.95f - y + .42f * (1 - sq(x / .48f))), y - 3.34f); float gb = fmaxf(fmaxf(fabsf(a - dep + .06f) - .06f, fabsf(x) * .90f + (y - 4.62f - .12f * h1(si, 3)) * .42f), 3.2f - y); float gin = fmaxf(fabsf(x) * .90f + (y - 4.32f) * .42f, 3.42f - y); gb = fmaxf(gb, -fmaxf(gin, a - dep - .2f) * 1.f - .02f); st = fminf(st, fminf(cn, gb)); float pn = fmaxf(len2(fabsf(x) - .48f, a - dep + .02f) - .062f * sat((5.35f - y) / 1.0f + .15f), fmaxf(y - 5.35f, 2.9f - y)); st = fminf(st, pn); if (h1(si, sd, 9) < .07f) st = fminf(st + .5f * ss(2.6f, 3.0f, y), fmaxf(a - .16f, y - 3.3f)); if (st < d) { d = st; id = OAKD; } float gt = fmaxf(fabsf(fabsf(x) * .90f + (y - 4.66f - .12f * h1(si, 3)) * .42f) - .035f, fmaxf(fabsf(a - dep + .04f) - .09f, 3.3f - y)); gt = fminf(gt, len(V(x, y - 4.80f - .12f * h1(si, 3), a - dep + .05f)) - .075f); if (h1(si, sd, 9) >= .07f && gt < d) { d = gt; id = GILT; } }
  // wall has a back: outside is outside
  return d; }
static float eagle(v3 p) { float d = 9; float r = len2(p.x, p.z); d = fminf(d, fmaxf(r - .085f - .06f * expf(-sq((p.y - .62f) / .07f)) - .24f * sq(sat(1 - p.y / .34f)), p.y - 1.02f)); d = fminf(d, box(p - V(0, .05f, 0), V(.36f, .05f, .36f), .03f)); d = fminf(d, len(p - V(0, 1.10f, 0)) - .13f); v3 q = p - V(0, 1.38f, 0); d = smin(d, ell(q, V(.11f, .19f, .12f)), .04f); d = smin(d, ell(q - V(0, .22f, -.06f), V(.06f, .07f, .085f)), .04f); d = smin(d, cone(q, V(0, .21f, -.12f), V(0, .16f, -.20f), .025f, .006f), .015f); float az = fabsf(q.x); float w = 9; for (int i = 0; i < 6; i++) { v3 a = V(.07f + .03f * i, .12f + .01f * i, .03f), b = V(.24f + .085f * i, -.18f + .10f * i, .06f); w = fminf(w, fmaxf(cone(V(az, q.y, .03f), V(a.x, a.y, .03f), V(b.x, b.y, .03f), .040f, .020f), fabsf(q.z - .02f - .10f * az) - .018f)); } return fminf(d, w); }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // left, the end of the near stalls: a carved poppyhead with a little kneeling singer. Right, a dropped canopy, broken
    { v3 q = p - V(-3.9f, 0, 3.9f); float d = box(q - V(0, .75f, 0), V(.62f, .85f, .30f), .02f); float f = fmaxf(fmaxf(archPointed(q.x, q.y - .35f, .36f, .55f, .8f), .35f - q.y), q.z + .24f); d = fmaxf(d, -fmaxf(f, -9.f) - 0 * f); float r2 = fmaxf(fmaxf(-f, archPointed(q.x, q.y - .35f, .36f, .55f, .8f) - .05f), fabsf(q.z + .31f) - .03f); put(h, d, M + OAKD); put(h, fmaxf(r2, .3f - q.y), M + GILT); put(h, box(q - V(0, 1.64f, 0), V(.70f, .06f, .37f), .02f), M + GILT); int pt; put(h, kneel((q - V(-.10f, 1.70f, 0)) * (1 / .92f), pt, 4) * .92f, M + GILT); }
    { v3 q = rotZ(p - V(3.65f, .10f, 3.6f), .9f); float d = box(q, V(.42f, .20f, .20f), .02f); d = fminf(d, cone(q, V(.42f, .1f, 0), V(1.15f, .14f, 0), .085f, .012f)); d = fminf(d, cone(q, V(.42f, -.12f, .1f), V(.95f, -.14f, .1f), .07f, .012f)); float g = fminf(len(q - V(1.17f, .14f, 0)) - .06f, box(q - V(.36f, 0, -.02f), V(.035f, .24f, .23f), .01f)); put(h, (d + .015f * ns(q * 9.f)) * .85f, M + OAKD); put(h, g, M + GILT); }
    if (VIS == 4) return h; }
  if (VIS & 1) { int id; float l = side(p, p.x - XL, p.z, 0, id); if (p.x < XL - 1.6f) l = fmaxf(l, .4f); put(h, l * .72f, id); float r = side(p, XR - p.x, p.z, 1, id); float hd = holeR(p); if (XR - p.x < 3.f) { r = smax(r, -hd * .8f, .05f); r = fmaxf(r, p.x - XR - 1.7f); } put(h, r * .72f, id);
    if (p.x < XR + 1.f) { // floor
      Block b = paving(p.x, p.z, 1.2f, 1.2f, .5f, 14); put(h, p.y > .9f ? p.y - .6f : (p.y - b.out) * .8f, FLOOR); } else if (p.x > XR + 1.8f) put(h, .6f + (p.x - XR - 1.8f) * .5f, DARKD);
    // the end wall, the organ before it, its rose
    { float a = ZB - p.z; if (a > 5.f) put(h, a - 4.5f, STONE); else { Block w = ashlar(p.x, p.y, .5f, 1.f, .6f, 21); float d = a - w.out; float rr = len2(p.x + .3f, p.y - 20.5f); d = smax(d, -fmaxf(rr - 3.6f, -a - .5f), .05f); float tr = fmaxf(fminf(fmaxf(fabsf(rr - 1.2f) - .12f, -9.f), fminf(fabsf(rr - 3.6f) - .16f, fmaxf(fabsf(fr(atan2f(p.x + .3f, p.y - 20.5f) * 12 / 6.28318f) - .5f) * rr * .5236f - .09f, fmaxf(1.2f - rr, rr - 3.6f)))), fabsf(a + .1f) - .14f); put(h, d * .8f, STONE); put(h, fmaxf(fabsf(a + .42f) - .05f, rr - 3.6f), WINDOW); put(h, tr * .8f, GILT);
        float x = p.x + .3f; float cs = box(V(x, p.y - 2.2f, a - 1.7f), V(4.6f, 2.2f, 1.2f), .04f); cs = fminf(cs, box(V(x, p.y - 4.5f, a - 1.7f), V(5.0f, .20f, 1.4f), .04f)); put(h, cs, OAKD); put(h, box(V(x, p.y - 4.8f, a - 1.75f), V(4.9f, .09f, 1.42f), .02f), GILT); float wv = .16f * ss(6.f, 12.f, p.y) * sinf(p.y * 1.3f + x * .9f) * ss(3.4f, 1.0f, fabsf(x - 1.6f)); float xx = x + wv; int i = (int)floorf(xx / .44f); float f = (xx / .44f - i - .5f) * .44f; float t = fabsf((i + .5f) * .44f), tower = fmaxf(expf(-sq((t - 0) / .8f)), .82f * expf(-sq((t - 3.6f) / .75f))); float ht = 8.0f + 8.6f * tower + .3f * h1(i, 3), R = .19f; float bz = a - 1.7f - .9f * tower; float pd = len2(f, bz) - R; pd = smin(pd, fmaxf(fabsf(p.y - 5.9f) - .5f, 9.f), .1f); float cut = fmaxf(fabsf(f) - .09f, fmaxf(fabsf(p.y - 6.2f - .4f * (i & 1)) - .10f, 0 - 9.f)); pd = fmaxf(pd, -fmaxf(cut, bz - R - .05f - 9.f)); pd = fmaxf(fmaxf(pd, fabsf(x) - 4.6f), fmaxf(p.y - ht, 4.7f - p.y)); put(h, pd * .8f, PIPE); } }
    // the singers in the gallery's arches
    for (int sd = 0; sd < 2; sd++) { float a = sd ? XR - p.x : p.x - XL; if (a < -1.7f || a > 1.4f || p.y < 5.6f || p.y > 9.4f) { float dy = fmaxf(5.6f - p.y, p.y - 9.4f); put(h, fmaxf(.5f, fmaxf(dy, fmaxf(-1.7f - a, a - 1.4f)) + .4f), STAT); continue; } float hc = sd ? .6f - holeR(p) : -9.f; int b = (int)floorf((p.z - B0) / BAY); float f = (fr((p.z - B0) / BAY) - .5f) * BAY; if (b == 1 && !sd) continue; for (float o : {-.62f, .62f}) { v3 q = V((f - o) * (sd ? 1 : -1), p.y - 6.0f, -(a + .15f)); if (b % 3 == 2 && o > 0) { put(h, fmaxf(saint(q * .72f, b + o) / .72f, fmaxf(hc, q.y - 1.7f - .2f * ns(q * 5.f))), STAT); continue; } put(h, fmaxf(hc, saint(q * .72f, b * 2 + o + sd) / .72f), STAT); } } }
  if (VIS & 2) { const int M = 1000;
    { v3 q = rotY(p - V(-1.75f, 0, 15.6f), -.15f) * (1 / 1.15f); if (len(q - V(0, .8f, 0)) > 1.5f) put(h, (len(q - V(0, .8f, 0)) - 1.2f) * 1.15f, M + GILT); else { put(h, eagle(q) * 1.15f * .85f, M + GILT); v3 k = rotX(q - V(0, 1.66f, .06f), -.55f); float ax = fabsf(k.x); float bk = box(V(ax - .19f, k.y + .035f * sq((ax - .19f) / .19f) - .03f * (1 - sq((ax - .10f) / .19f)), k.z), V(.19f, .022f, .15f), .008f); put(h, bk * .8f * 1.15f, M + BOOK); } }
    // leaves of the hymnal on the floor, a gilt trumpet out of a carved hand, a fallen singer's head
    for (int i = 0; i < 7; i++) { v3 c = V(-3.4f + 1.15f * i + .5f * h1(i, 2), .03f, 9.0f + 3.6f * h1(i, 3)); v3 q = rotY(p - c, h1(i, 4) * 3.f); if (len(q) > .6f) { put(h, len(q) - .4f, M + PAPERM); continue; } put(h, box(V(q.x, q.y - .03f - .06f * sq(q.x * 3) - .02f * sinf(q.z * 14 + i), q.z), V(.12f, .003f, .16f), .001f) * .6f, M + PAPERM); }
    { v3 q = rotY(p - V(3.7f, .06f, 9.3f), .5f); float y = q.x, r = len2(q.y, q.z); float R = .016f + .10f * sq(sq(sat((y + .1f) / .55f))); put(h, len(q) > 1.f ? len(q) - .7f : fmaxf(fabsf(r - R) - .007f, fabsf(y + .02f) - .46f) * .7f, M + GILT); }
    { v3 q = p - V(-4.2f, .17f, 10.2f); if (len(q) > .7f) put(h, len(q) - .5f, M + STAT); else { q = rotZ(q, 1.1f); float d = smin(ell(q, V(.13f, .17f, .14f)), ell(q - V(-.02f, .02f, .02f), V(.155f, .18f, .16f)) + .012f * sinf(q.y * 60 + q.x * 30), .02f); d = smin(d, cone(q, V(.12f, .02f, 0), V(.155f, -.03f, 0), .012f, .018f), .02f); put(h, d * .85f, M + STAT); } } }
  return h; }
static float shaftat(v3 p) { return .75f + .4f * ns(V(p.x * 1.2f + p.y * .43f, 2, p.z * 1.3f)); }
static const Lamp LAMPS[] = { {{-1.6f, 1.6f, 15.f}, {1.f, .78f, .44f}, 5.0f, 13, 1}, {{-1.f, 2.4f, 25.f}, {1.f, .78f, .44f}, 4.6f, 13, 1}, {{-.3f, 11.f, 36.f}, {1.f, .80f, .46f}, 8.f, 19, 1}, {{6.4f, 10.f, 13.5f}, {.58f, .48f, .82f}, 3.4f, 11, 1}, {{-3.f, 13.f, 12.f}, {1.f, .82f, .52f}, 3.4f, 20, 0}, {{-.6f, 2.6f, 2.8f}, {.72f, .60f, .50f}, .8f, 10, 0} };
#define NLAMP 6
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case SKY_ID: { static const Storm K = {{.34f, .29f, .43f}, {.15f, .125f, .21f}, {.26f, .22f, .34f}, {.16f, .13f, .24f}, .55f, -.08f}; stormSky(s, K, .4f, .8f, 7); v3 d = -s.v; float az = d.x / d.z, el = d.y / d.z; float x = az - .735f, y = el - .335f, t = rent(x, y, .27f, .125f, 9.f); if (t < 0) { float ln; s.al = voidEye((x + .02f) / .165f, y / .165f, -.10f, -.03f, hex(0x7a5cb0), ln); s.ln = .8f * ln; if (t > -.03f) s.al = V(.62f, .54f, .78f); } break; }
    case FLOOR: { Block b = paving(p.x, p.z, 1.2f, 1.2f, .5f, 14); paleSurf(s, b, hex(0x33271c), hex(0x6a543a)); if ((b.row + b.col) & 1) s.al = s.al * .62f; s.wet = .75f; s.gl = 32; float ax = fabsf(p.x + .3f); float g = fminf(fabsf(ax - 5.6f), fabsf(ax - 1.7f)); float r = len2(p.x + 1.75f, p.z - 15.6f); g = fminf(g, fminf(fabsf(r - 1.7f), fabsf(r - 1.35f))); if (r < 1.7f && r > 1.4f) g = 9; if (g < .065f && ns(p * .8f) < .3f) giltSurf(s, p.x, p.z, .2f); if (g > .065f && g < .08f) s.ln = .5f; burned(s, strike(p.x - 3.4f, (p.z - 10.6f) * 1.2f, 3.6f, 3)); break; }
    case OAKD: { bool sd = fabsf(s.n.y) > .7f; woodSurf(s, sd ? p.z : p.y, sd ? p.x : p.x + p.z, hex(0x2c1c11), hex(0x6a4a2c), 0); s.wet = .6f; if (id0 < 1000) burned(s, strike((p.z - 24.f) * .7f, p.y - 3.f, 3.f, 6) * (p.x < 0)); break; }
    case STONE: { float a = p.z > ZB - 1.f ? p.x : p.z; Block b = ashlar(a, p.y, .5f, 1.0f, .6f, p.z > ZB - 1.f ? 21 : p.x < 0 ? 5 : 6); paleSurf(s, b, hex(0x54432f), hex(0x9c8260)); s.wet = .2f; if (p.x > XR - 2.f) { float t = holeR(p); s.al = mix3(s.al, s.al * .4f, ss(.8f, .0f, t)); if (t < .08f) { s.al = hex(0x8c7cb4); s.ln = 0; } burned(s, strike((p.z - 19.5f) * .7f, (p.y - 7.f) * .7f, 3.4f, 8)); } break; }
    case GILT: giltSurf(s, p.z + p.x * .8f, p.y + (fabsf(s.n.y) > .7f ? p.x : 0), id0 >= 2000 ? .12f : id0 >= 1000 ? .09f : p.z > 30 ? .5f : .24f); if (id0 < 1000 && p.x > XR - 2 && holeR(p) < .1f) s.al = hex(0x8c7cb4); break;
    case PIPE: { giltSurf(s, p.x, p.y * .35f, .8f); float k = ss(2.6f, .3f, fabsf(p.x - 1.3f + .5f * ns(p * .5f))) * ss(6.f, 9.f, p.y); s.al = mix3(s.al, s.al * V(.55f, .45f, .5f), .7f * k); burned(s, strike(p.x - 1.3f, (p.y - 11.f) * .6f, 3.2f, 4)); break; }
    case WINDOW: { bool rs = p.z > ZB - 1.f; float u = rs ? p.x : p.z, n = ns(V(u * 2.1f, p.y * 2.1f, 3)); v3 c = mix3(hex(0xd8942c), hex(0xffe6a0), sat(.55f + .5f * n)); if (p.x > 0 && !rs) c = c * .55f; s.al = c; s.em = V(.04f, .04f, .04f); float a = fr(u * 2.4f + p.y * 1.2f), b = fr(u * 2.4f - p.y * 1.2f); s.ln = .5f * fmaxf(ss(.06f, .02f, fminf(a, 1 - a)), ss(.06f, .02f, fminf(b, 1 - b))); break; }
    case STAT: s.al = mix3(hex(0x7a6448), hex(0xbca27a), .5f + .5f * ns(p * 3.f)); break;
    case BOOK: s.al = p.y > 1.9f && s.n.y > .2f ? hex(0xe8dcb8) : hex(0x5a2a1c); { float f = fr((p.x + 1.75f) * 1.2f), l = fr(p.z * 26 + p.y * 10); (void)f; if (s.n.y > .2f) s.ln = .35f * ss(.25f, .1f, fminf(l, 1 - l)); } break;
    case PAPERM: { s.al = hex(0xcfc09a); float l = fr(p.z * 30); s.ln = .3f * ss(.25f, .1f, fminf(l, 1 - l)) * (s.px < .02f); break; }
    case DARKD: s.al = V(.01f, .008f, .016f); break;
  }
  s.id = id0; }
#include "main.h"
