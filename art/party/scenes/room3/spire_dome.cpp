// World XI, the Stilled Spire: THE DOME HALL. Second drawing, 2026-12-23, from its description (bg_spire_dome.js, first edition, in git).
// The lower hall of the observatory: a drum 23 m across, its dome springing above a frosted cornice. Two tall windows, blind with frost, light it from
// either side and their beams cross on the floor. Between them the spire's lower clock is let into the wall: rings for the hour, the signs and the
// stars, its hands at one minute to twelve. The strike came down the copper strap at its left and burnt the stone in branches. An armillary sphere
// stands on its block at the right, its rings fused in mid-turn. The meridian line runs in brass from the wall under the clock to our feet.
#include "march.h"
#include "things.h"
#include "stone.h"
#include "surf.h"
#include "cold.h"
#include "clockwork.h"
#define SKY_ID 9
enum { WALL = 1, WATER, FLOOR, DOME, RIB, LEDGE, BRASS, IRON, SKYN = 9, BLOCK, DIAL, SNOW, ICICLE, COPPER, LEAD, SURR, PAPER, FPIER, FRIM };
#define MIDRECT 0, 0, 0, 0
#define NEARZ 2.4f
#define FARZ 40.f
#define SUN_DIR V(-.76f, .42f, .60f)
#define SUN_TOP 30.f
#define SUN_SOFT 16.f
#define SUNHIT(p) sunhit(p)
#define STEP .74f
#define GBOX -12.2f, 12.2f, -.4f, 13.f, 2.4f, 21.6f
#ifndef GCELL
#define GCELL .065f
#endif
#define SHAFT 1
#define SHAFT_Z0 6.f
#define SHAFT_Z1 19.f
static const Round T = {0, 9, 11.5f}; static const float Y0 = 6.25f, WA = .87f, WYB = 1.35f, WHW = 1.05f, WSP = 2.45f;
static float winD(v3 p, float a) { v3 q = onWall(T, p, a, WYB); return q.z > -2.f ? fmaxf(archPointed(q.x, q.y, WHW, WSP, 1.1f), -q.y) : 9; }
static bool sunhit(v3 p) { v3 L = nrm(SUN_DIR); // does the way to the light pass the left window?
  float ox = p.x - T.cx, oz = p.z - T.cz, b = ox * L.x + oz * L.z, a = L.x * L.x + L.z * L.z, c = ox * ox + oz * oz - T.R * T.R, D = b * b - a * c; if (D < 0) return false; float t = (-b + sqrtf(D)) / a; v3 q = onWall(T, p + L * t, -WA, WYB); return q.y > -.1f && archPointed(q.x, q.y, WHW, WSP, 1.1f) < .1f; }
static float shaftat(v3 p) { return p.y > 0 ? .55f + .4f * ns(p * V(1.f, .5f, 1.f)) : 0; }
static const float CY = 4.15f, CR = 1.95f; static const v3 AC = {5.95f, 2.95f, 13.9f};
static void setup() {}
static H map(v3 p) { H h = {99, 0}; { float o = p.y < Y0 ? -rWall(T, p) : -domeIn(T, p, Y0); if (o > 1.3f) return {o - .9f, WALL}; }   // outside: nothing there
  int pt;
  if (VIS & 4) { if (p.z < 5.8f) { float y = 2.98f + .030f * sq(p.x); put(h, fmaxf(y - p.y, fabsf(p.z - 4.1f) - .5f) * .95f, 2000 + FRIM); if (p.y > 2) { int i = (int)floorf(p.x / .16f); float k = h1(i, 14), l = .08f + .40f * k * k * k, yy = 2.98f + .030f * sq((i + .5f) * .16f); v3 q = V((fr(p.x / .16f) - .5f) * .16f, p.y - yy, p.z - 3.72f); float t = clampf(-q.y / l, 0, 1); if (h1(i, 16) > .3f) put(h, fmaxf(len2(q.x, q.z) - .030f * powf(1 - t, 1.2f) - .001f, fmaxf(-q.y - l, q.y - .04f)) * .7f, 2000 + ICICLE); }
      v3 q = p - V(-3.88f, 0, 4.3f); put(h, cylY(q - V(0, 1.2f, 0), .30f, 2.2f, .03f), 2000 + FPIER); for (float yy : {.3f, 1.35f, 2.4f}) { put(h, cylY(q - V(0, yy, 0), .34f, .055f, .015f), 2000 + FPIER); for (int i = 0; i < 5; i++) { float a = i * 1.2566f - 1.2f; put(h, len(q - V(sinf(a) * .35f, yy, -cosf(a) * .35f)) - .024f, 2000 + FPIER); } }
      put(h, chain(p, V(3.50f, 3.4f, 4.3f), V(3.66f, -.2f, 4.4f), .055f, .011f, 0), 2000 + IRON); put(h, chain(p, V(3.90f, 3.4f, 4.5f), V(3.36f, -.2f, 4.6f), .055f, .011f, 0), 2000 + IRON); } else put(h, p.z - 5.3f, 2000 + FRIM); if (VIS == 4) return h; }
  if (VIS & 1) { float w = rWall(T, p), a = rAng(T, p), u = a * T.R;
    float wd = fminf(winD(p, -WA), winD(p, WA)); v3 cl = onWall(T, p, 0, CY); float cr = len2(cl.x, cl.y);
    if (p.y < Y0 + .4f) { if (w < .7f) { Block b = ashlar(u, p.y, .50f, 1.35f, .55f, 5); float o = b.out * 1.25f; if (wd < .55f) { v3 q = onWall(T, p, a < 0 ? -WA : WA, WYB); float sr = wd - .02f, ry = q.y > WSP ? archAngle(q.x, q.y, WHW, WSP, 1.1f) * WHW * 2.1f + WSP : q.y; Block v = voussoir(ry, sr, .34f, 1.7f, .4f, a < 0 ? 3 : 4); if (sr < .34f) o = v.out + .05f; } float d = fmaxf(w - o, -fmaxf(wd, -w - .75f - 9)); d = fmaxf(d, -w - .9f); float ch = fmaxf(cr - CR - .16f, -w - .30f); d = fmaxf(d, -ch); put(h, d * .85f, wd < .37f ? SURR : WALL); } else put(h, w - .45f, WALL); }
    if (wd < .4f && w < .9f) { v3 q = onWall(T, p, a < 0 ? -WA : WA, WYB); float z = q.z - .42f; float d = fmaxf(fminf(fabsf(q.x) - .045f, fabsf(fabsf(q.x) - .53f) - .018f), fabsf(z) - .05f); float ly = fabsf(fr(q.y / .80f + .5f) - .5f) * .80f; d = fminf(d, fmaxf(ly - .016f, fabsf(z) - .04f)); d = fmaxf(d, wd - .05f); put(h, d * .9f, LEAD); put(h, fmaxf(fabsf(q.x) - WHW - .22f, fmaxf(fabsf(q.y + .09f) - .09f, q.z - .5f - (q.z < -.16f ? -9 : 0))) + (q.z < -.16f ? -.16f - q.z : 0), SURR); put(h, (box(q - V(0, .06f, .06f), V(WHW * .92f, .10f, .24f), .09f) + .02f * ns(p * 5)) * .85f, SNOW); }
    if (p.y > Y0 - .8f) { float dm = domeIn(T, p, Y0); if (dm < .7f) { Shell s = domeStone(T, p, Y0, 14, 7); float sl = p.z > T.cz && p.y > Y0 + 2.2f ? fabsf(p.x) - .72f - .04f * ns(p) : 9; float d = fmaxf(fmaxf(dm - s.out, -sl), -dm - .5f); put(h, d * .85f, DOME); put(h, fmaxf(fmaxf(s.rib - .13f, fabsf(dm - .08f) - .11f), -sl) * .85f, RIB); if (sl < 1) put(h, fmaxf(fabsf(sl - .05f) - .08f, fabsf(dm - .1f) - .17f) * .85f, RIB); } else put(h, dm - .4f, DOME); }
    if (w < 1.2f && p.y > 4.8f && p.y < 7.2f) { put(h, fmaxf(w - .50f - .02f * ns(V(u, 0, 0)), fabsf(p.y - Y0) - .13f) * .9f, LEDGE); put(h, fmaxf(w - .34f, fabsf(p.y - Y0 + .20f) - .09f) * .9f, LEDGE); put(h, fmaxf(w - .16f, fabsf(p.y - Y0 + .36f) - .08f) * .9f, LEDGE); float L = .17f; int i = (int)floorf(u / L); float k = h1(i, 7), l = .05f + .62f * k * k * k * k; v3 q = V((fr(u / L) - .5f) * L, p.y - Y0 + .11f, w - .46f); float t = clampf(-q.y / l, 0, 1); if (h1(i, 9) > .25f) put(h, fmaxf(len2(q.x, q.z) - .040f * powf(1 - t, 1.2f) - .002f, fmaxf(-q.y - l, q.y - .05f)) * .7f, ICICLE); }
    // the clock
    if (cr < CR + .9f && w < 1.3f) { put(h, fmaxf(fabsf(cl.z - .22f) - .05f, cr - CR), DIAL); for (float f : {1.03f, .80f, .62f}) put(h, len2(cr - CR * f, cl.z - (f > 1 ? .02f : .15f)) - (f > 1 ? .085f : .030f), BRASS); put(h, fmaxf(fabsf(cr - CR * 1.12f) - .10f, fabsf(cl.z + .02f) - .07f) * .9f, SURR); auto hd = [&](float ang, float L, float wdt) { float hx = cl.x * cosf(ang) - cl.y * sinf(ang), hy = cl.x * sinf(ang) + cl.y * cosf(ang), ww = wdt * (1 - .7f * sat(hy / L)) + wdt * expf(-sq((hy - L * .64f) / (.08f * L))); return fmaxf(fmaxf(fabsf(hx) - ww, fabsf(cl.z - .06f) - .018f), fmaxf(-hy - .30f, hy - L)) * .9f; }; put(h, fminf(hd(-6.28318f / 60, CR * .92f, .085f), hd(-6.28318f / 720, CR * .60f, .135f)), IRON); put(h, ell(cl - V(.02f, 0, .05f), V(.15f, .14f, .11f)) + .02f * ns(p * 11), COPPER); put(h, (fmaxf(fabsf(len2(cl.x, cl.y - .02f) - CR * 1.21f) - .07f, fmaxf(-cl.y + .4f, fabsf(cl.z + .06f) - .13f)) + .03f * ns(p * 4)) * .8f, SNOW); } else if (cr < CR + 1.6f) put(h, fmaxf(cr - CR - .75f, w - 1.15f) + .12f, DIAL);
    // the strap, its clamps, and where it ran to earth
    { v3 q = onWall(T, p, -.345f, 0); if (fabsf(q.x) < .8f && w < .6f) { float x = q.x - .05f * sinf(p.y * .9f) - .02f * sinf(p.y * 2.7f); put(h, fmaxf(fabsf(x) - .055f, fmaxf(w - .10f - .02f * ns(V(0, p.y * 2, 0)), .02f - w)) * .9f, COPPER); float cy = fabsf(fr(p.y / 1.15f) - .5f) * 1.15f; put(h, fmaxf(fmaxf(fabsf(x) - .13f, cy - .04f), w - .15f) * .9f, IRON); } }
    { Block f = paving(p.x, p.z, 1.0f, 1.4f, .5f, 8); float g = p.y - f.out * .8f; if (fabsf(p.x) < .27f) g = p.y - .012f; if (p.x > .42f && p.x < .98f && fabsf(fr(p.z / 1.32f) - .5f) * 1.32f < .3f) g = p.y - .006f; put(h, g * .9f, FLOOR); float sn = .34f * sq(ss(1.8f, 0, w)) * (.6f + .6f * ns(V(u * .5f, 1, w))); put(h, (p.y - sn + .03f) * .85f, SNOW); }
    // the armillary sphere on its block
    { v3 q = p - AC; float l = len(q); if (l < 1.9f) { auto R = [&](v3 e, float r, float wd, float th) { put(h, hoop(e, r, th, wd), BRASS); }; v3 e = rotZ(q, .41f); R(e, 1.12f, .035f, .012f); R(rotX(e, 1.5708f), 1.16f, .030f, .012f); R(rotX(rotY(e, 1.2f), 1.5708f), 1.10f, .028f, .012f); R(rotX(e, .41f), 1.02f, .085f, .010f); R(e - V(0, .46f, 0), 1.02f, .020f, .010f); R(e + V(0, .46f, 0), 1.02f, .020f, .010f); R(q, 1.28f, .055f, .022f); put(h, cone(e, V(0, -1.35f, 0), V(0, 1.35f, 0), .016f, .016f), BRASS); put(h, len(q) - .16f, COPPER); for (int i = 0; i < 3; i++) { float a_ = i * 2.0944f + .5f; put(h, cone(q, V(1.28f * cosf(a_), -.03f, 1.28f * sinf(a_)), V(.26f * cosf(a_), -1.42f, .26f * sinf(a_)), .030f, .036f), BRASS); } put(h, cylY(q + V(0, 1.45f, 0), .34f, .05f, .015f), BRASS); } else put(h, l - 1.7f, BRASS); v3 b = rotY(p - V(AC.x, .72f, AC.z), .22f); put(h, (box(b, V(.56f, .72f, .50f), .03f) - .010f * ns(p * 4)) * .9f, BLOCK); put(h, box(b - V(0, .70f, 0), V(.63f, .06f, .57f), .02f), BLOCK); put(h, box(b + V(0, .62f, 0), V(.65f, .10f, .59f), .02f), BLOCK); }
    // dropped things: a star chart curling, dividers, a fallen strip of cornice
    if (p.y < .8f && p.z < 13) { v3 q = rotY(p - V(-2.6f, .012f, 8.6f), .5f); put(h, fmaxf(fabsf(q.y - .06f * sq(ss(.28f, .48f, fabsf(q.x))) * 2.f) - .004f, fmaxf(fabsf(q.x) - .48f, fabsf(q.z) - .33f)) * .7f, PAPER); v3 e = p - V(3.0f, .03f, 5.7f); put(h, cone(e, V(0, .02f, 0), V(-.34f, 0, -.22f), .012f, .003f), BRASS); put(h, cone(e, V(0, .02f, 0), V(.30f, 0, -.28f), .012f, .003f), BRASS); put(h, len(e - V(0, .02f, 0)) - .024f, BRASS); for (int i = 0; i < 4; i++) { v3 c = V(-6.6f + .7f * i, .10f, 13.2f - .5f * (i & 1)); if (p.z > 11) put(h, iceLump(rotY(p - c, i * 1.4f), V(.26f - .04f * i, .15f, .18f), 5.f + i), BLOCK); } } }
  return h; }
static const Lamp LAMPS[] = {
  {{7.4f, 4.4f, 14.6f}, {.66f, .80f, .94f}, 3.2f, 17, 1},        // the right window
  {{-7.4f, 4.4f, 14.6f}, {.66f, .80f, .94f}, 2.2f, 15, 1},       // the left one, besides its beam
  {{.2f, 1.2f, 11.6f}, {.62f, .74f, .88f}, 1.1f, 13, 0},           // what the floor throws back
  {{-1.f, 4.f, 2.f}, {.50f, .55f, .64f}, .7f, 22, 0},
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p, no = V(0, 0, 0); float a = rAng(T, p), u = a * T.R;
  if (id0 == SKY_ID) { v3 r = -s.v; // through a window: frosted panes; through the slit: a stopped night
    float el = r.y / fmaxf(r.z, .05f); float b = -T.cz * r.z, c = T.cz * T.cz - T.R * T.R, A = r.x * r.x + r.z * r.z, t = (-b + sqrtf(fmaxf(b * b - A * c, 0))) / A; v3 g = V(r.x * t, 1.2f + r.y * t, r.z * t); float w = fminf(winD(g, -WA), winD(g, WA)); if (w < .3f && g.y < Y0) { v3 q = onWall(T, g, g.x < 0 ? -WA : WA, WYB); int ix = (int)floorf(q.x * 2), iy = (int)floorf(q.y / .62f + .5f); float hp = h1(ix, iy, g.x < 0); float f = ns(V(q.x * 2, q.y * 2, 1)) + .5f * ns(V(q.x * 7, q.y * 7, 3)); s.al = mix3(V(.52f, .64f, .73f), V(.84f, .91f, .95f), .35f + .45f * ss(-.3f, .4f, f) + .2f * hp) * (g.x < 0 ? 1.f : .92f); s.al = s.al * (1 - .14f * ss(.08f, .02f, fabsf(f - .1f))); }
    else { float x = r.x / fmaxf(r.z, .05f) * 652, y = el * 652; s.al = V(.07f, .10f, .17f); float cs = 11; int cx = (int)floorf(x / cs), cy = (int)floorf(y / cs); float hh = h1(cx, cy, 5); if (hh < .6f) { float d = len2(x - (cx + .2f + .6f * h1(cx, cy, 6)) * cs, y - (cy + .2f + .6f * h1(cx, cy, 7)) * cs); s.al = mix3(s.al, V(.85f, .92f, 1.f), ss(1.1f, .3f, d / (.5f + hh * 1.2f))); } } s.sky = 1; }
  else if (s.id == WALL || s.id == SURR) { Block b = ashlar(u, p.y, .50f, 1.35f, .55f, 5); if (s.id == SURR) { b.h = .8f; b.edge = 1; float wd = fminf(winD(p, -WA), winD(p, WA)); if (wd < .5f) { v3 q = onWall(T, p, a < 0 ? -WA : WA, WYB); float ry = q.y > WSP ? archAngle(q.x, q.y, WHW, WSP, 1.1f) * WHW * 2.1f + WSP : q.y; b = voussoir(ry, wd - .02f, .34f, 1.7f, .4f, a < 0 ? 3 : 4); } } stoneSurf(s, b, V(u, p.y, 0), hex(0x3b404a), hex(0x656a74), hex(0x5e564c), -1, 0, -9);
    { v3 q = onWall(T, p, -.345f, 0); float k = ss(1.7f, .2f, fabsf(q.x) + .25f * ns(p * 1.5f)) * ss(.6f, 1.6f, p.y); struck(s, strike(V(q.x, p.y * .8f, 2), .85f), .022f, k); } rimed(s, .34f + .25f * ss(1.f, .2f, p.y) + .2f * ss(5.2f, 5.9f, p.y), no); }
  else if (s.id == DOME) { Shell d = domeStone(T, p, Y0, 14, 7); s.al = mix3(hex(0x343945), hex(0x5d6472), d.h) * (1 + .22f * fbm(p * 3.f, 3)); s.ln = .8f * ss(.022f, .006f, d.edge); rimed(s, .34f, no); }
  else if (s.id == RIB || s.id == BRASS) { brassSurf(s, s.id == RIB ? .75f : .4f); struck(s, strike(p, .4f), .009f, .7f * ss(.1f, .5f, ns(p * .9f))); rimed(s, .36f, no); }
  else if (s.id == COPPER) { s.al = mix3(hex(0x6a4630), hex(0x4f8070), ss(-.3f, .4f, fbm(p * 4.f, 3) + .2f)); s.wet = .7f; s.gv = V(.01f, .04f, .03f); rimed(s, .25f, no); }
  else if (s.id == LEDGE || s.id == FRIM || s.id == BLOCK) { float f = fr(u / 1.5f); s.al = mix3(hex(0x474c57), hex(0x707681), .5f + .5f * ns(p * 1.3f)) * (1 + .18f * fbm(p * 4.f, 3)); if (s.id == LEDGE) { s.ln = .7f * ss(.018f, .005f, fminf(f, 1 - f) * 1.5f); if (s.n.y > .7f) { snowSurf(s); s.id = id0; return; } } rimed(s, .52f, no); }
  else if (s.id == DIAL) { v3 q = onWall(T, p, 0, CY); float x = q.x, y = q.y, r = len2(x, y) / CR, an = atan2f(x, y); s.al = r > .80f ? hex(0xa79c78) : r > .62f ? hex(0x5b6a74) : hex(0x928564); s.al = s.al * (1 + .16f * fbm(p * 5.f, 3)); s.wet = .4f; s.gl = 18; float m = 0, wx = s.px / CR; auto ln = [&](float d, float w) { m = fmaxf(m, ss(w + wx, w - wx, d)); };
    { float t = fabsf(fr(an / 6.28318f * 60 + .5f) - .5f) / 60 * 6.28318f * r; if (r > .93f) ln(t, .006f); float da = an - roundf(an / 6.28318f * 12) / 12 * 6.28318f, uu = da * r; int hr = ((int)roundf(an / 6.28318f * 12) % 12 + 12) % 12; static const char *N[12] = {"XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"}; const char *c = N[hr]; int n = (int)strlen(c); float cw = .040f, x0 = -(n - 1) * cw * .5f, v = r - .865f; if (fabsf(v) < .05f && r > .8f) for (int i = 0; i < n; i++) { float g = uu - x0 - i * cw, k = v / .05f; if (c[i] == 'I') ln(fabsf(g), .007f); else if (c[i] == 'X') { ln(fabsf(g - k * .015f), .007f); ln(fabsf(g + k * .015f), .004f); } else { float e = .016f * (k + 1) * .5f; ln(fabsf(g - e), .004f); ln(fabsf(g + e), .007f); } }
      if (r > .62f && r < .80f) { float d2 = fabsf(da - .2618f) < .1f ? fabsf(fabsf(da) - .2618f) * r : 9; m = fmaxf(m, 0.f); float sg = fr(an / 6.28318f * 12); s.ln = fmaxf(s.ln, .6f * ss(.012f, .004f, fminf(sg, 1 - sg))); (void)d2; int z = (int)floorf(an / 6.28318f * 12 + 24) % 12; float gx = (sg - .5f) * .5236f * r, gy = r - .71f; float gl = z % 3 == 0 ? fabsf(len2(gx, gy) - .036f) : z % 3 == 1 ? fminf(fabsf(gy - .02f * sinf(gx * 90)), fabsf(gy + .03f - .02f * sinf(gx * 90))) : fminf(fabsf(gx) + fmaxf(fabsf(gy) - .05f, 0) * 3, fabsf(gy - .02f) + fmaxf(fabsf(gx) - .03f, 0) * 3); if (fabsf(gx) < .055f && gl < .006f) s.al = hex(0xb3a46c); }
      if (r > .36f && r < .62f) { float t2 = fr(an / 6.28318f * 24); ln(fminf(t2, 1 - t2) / 24 * 6.28318f * r, .004f); } if (r < .0f) { int cx = (int)floorf(x * 6), cy = (int)floorf(y * 6); if (h1(cx, cy, 3) < .5f && len2(x * 6 - cx - .5f, y * 6 - cy - .5f) < .16f) s.al = hex(0xb9b08a); } } s.al = mix3(s.al, V(.06f, .055f, .05f), m); struck(s, strike(V(x, y, 8), .6f), .014f, ss(-.1f, .5f, -x * .5f - y * .3f)); rimed(s, .40f + .35f * ss(.3f, -.9f, y / CR), no); }
  else if (s.id == FLOOR) { Block b = paving(p.x, p.z, 1.0f, 1.4f, .5f, 8); stoneSurf(s, b, p, hex(0x3a3e48), hex(0x5f646e), hex(0x5c544a), -1, 0, -9); s.wet = .35f; if (fabsf(p.x) < .27f) { brassSurf(s, .35f); s.al = s.al * 1.15f; s.ln = 0; float t = fr(p.z / .11f), lg = ((int)floorf(p.z / .11f) % 5 == 0) ? .16f : .09f; if (p.x < -.27f + lg) s.ln = .8f * ss(.12f, .05f, fminf(t, 1 - t)); s.ln = fmaxf(s.ln, .7f * ss(.010f, .003f, fabsf(p.x + .02f))); s.ln = fmaxf(s.ln, .8f * ss(.012f, .004f, .27f - fabsf(p.x))); }
    float rz = (fr(p.z / 1.32f) - .5f) * 1.32f, rr = len2(p.x - .70f, rz); if (rr < .27f && p.z < 19.f) { brassSurf(s, .45f); s.ln = .8f * fmaxf(ss(.012f, .004f, fabsf(rr - .255f)), ss(.010f, .003f, fabsf(rr - .20f))); int z = (int)floorf(p.z / 1.32f); float gx = p.x - .7f, g = z % 3 == 0 ? fabsf(fabsf(gx) - .05f) + fmaxf(fabsf(rz) - .11f, 0) : z % 3 == 1 ? fabsf(rz - .05f * sinf(gx * 34)) + fmaxf(fabsf(gx) - .12f, 0) : fminf(fabsf(gx), fabsf(rz)) + fmaxf(len2(gx, rz) - .12f, 0); s.ln = fmaxf(s.ln, .9f * ss(.016f, .006f, g)); } rimed(s, .14f + .30f * ss(5, 10, len2(p.x, p.z - 9)), no); }
  else if (s.id == SNOW) snowSurf(s); else if (s.id == ICICLE) icicleSurf(s);
  else if (s.id == PAPER) { s.al = V(.58f, .54f, .44f); v3 q = rotY(p - V(-2.6f, .012f, 8.6f), .5f); float r = len2(q.x, q.z * 1.2f); s.ln = .5f * ss(.008f, .003f, fminf(fabsf(r - .25f), fabsf(r - .15f))); rimed(s, .2f, no); }
  else if (s.id == IRON || s.id == FPIER || s.id == LEAD) { s.al = V(.14f, .145f, .16f) * (1 + .3f * ns(p * 7)); s.wet = .5f; rimed(s, .40f, no); }
  s.id = id0; }
#include "main.h"
