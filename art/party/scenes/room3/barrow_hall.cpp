// World IX, the Hollow Barrow: THE BURIAL HALL. Rebuilt in real space, 2026-12-23, from its description.
// The household's timber hall, buried under the mound when the kingdom buried itself alive. Along the back stands the high table on its
// raised dais, and the household sits at it still, in its best clothes, furred with mould, heads fallen forward or thrown back, one with a
// cup raised. The funeral candles froze as they burned; their flames are pale ice and are all the light there is, from below, on the dead
// faces. The roof bows under the barrow: split logs laid up over our heads with earth and roots pushing between them. At the left the
// door, walled up from inside, with the plague cross limed on it.
#include "barrow_things.h"
enum { PLANK = 1, LOG, EARTH, FLOOR, TABLE, LINEN, CLOTHC, SKINM, HAIR, WAX, ICEF, STONE, ROOTM, WOODM, IRON, CAPM, CAPT, PEWT, FROSTI, POSTM, SKINB };
#define WATER_ID 19
#define NEARZ 2.6f
#define MIDRECT 330, 250, 1130, 430
#define FARZ 24.f
#define STEP .70f
#define SUN_DIR V(.42f, 1, .80f)
#define SUNHIT(p) sunhit(p)
#define SKY_ID 40
#define SHAFT 1
#define SHAFT_Z0 6.5f
#define SHAFT_Z1 13.f
#define SUN_TOP 6.6f
#define SUN_SOFT 8.f
#define GBOX -10.6f, 10.6f, -.3f, 7.2f, 2.8f, 14.6f
#define GCELL .07f
static const float ZB = 13.7f, DZ = 10.4f, DY = 1.10f, XW = 10.f, TZ = 11.35f, TY = DY + .80f, WPL = 3.75f, SL = .50f;    // back wall; the dais' front and height; side walls; table; wall plate; how fast the roof climbs toward us
static const float TURN = 1;                                                            // they have all turned toward the seat nobody sits in
static void setup() {}
static float roofA(v3 p) { float y = WPL + (ZB - p.z) * SL + .10f * sinf(p.x * .7f) - .16f * expf(-sq((p.x - 2.2f) / 1.6f)); return (y - p.y) * .894f; }          // > 0 below the logs; it sags where the barrow leans on it
// where the barrow broke in: the hole through the roof, > 0 outside it, ragged log by log
static float fell(float x, float z) { int i = (int)floorf(x / .36f + .10f * sinf(z * .8f + floorf(x / .36f))); return (len2((x - 3.5f) / 1.25f, (z - 11.7f + .5f * (h1(i, 21) - .5f)) / .85f) - 1) * .8f; }
static bool sunhit(v3 p) { v3 L = V(.42f, 1, .80f); float f = WPL + (ZB - p.z) * SL - p.y, t = f / (L.y + SL * L.z); return f > -.6f && fell(p.x + L.x * t, p.z + L.z * t) < .12f; }
static float shaftat(v3 p) { return .75f + .4f * ns(V(p.x * .9f, p.y * .9f, p.z * .5f)); }
struct Gs { float x; int s; }; static const Gs G_[] = {{-5.55f, 1}, {-4.45f, 2}, {-3.65f, 3}, {-2.55f, 4}, {-1.35f, 5}, {1.45f, 6}, {2.25f, 7}, {3.55f, 8}, {4.70f, 9}, {5.55f, 10}};
static const float CD[] = {-5.05f, -3.1f, -1.95f, -.75f, .80f, 1.88f, 2.95f, 4.15f, 5.15f};
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al; int pt;   // left, the near post, frosted, its brace. Right, a fallen slab of the mound's own earth with caps on it
    put(h, timber(p, V(-3.30f, -.1f, 3.6f), V(-3.24f, 3.8f, 3.6f), .40f, .40f, 0, 0, 5, al) * .9f, M + POSTM); put(h, timber(p, V(-3.2f, 2.1f, 3.6f), V(-2.0f, 3.3f, 3.6f), .22f, .22f, 0, 0, 7, al) * .9f, M + POSTM); put(h, roots(p, V(-2.6f, 3.0f, 3.7f), V(3.4f, 3.05f, 3.9f), .34f, .75f, 3), M + ROOTM);
    { v3 q = p - V(3.55f, -.22f, 3.6f); float d = ell(q, V(1.15f, .44f, .7f)) - .10f * ns(q * 2.3f) - .03f * ns(q * 7.f); put(h, d * .7f, M + EARTH); float c = caps(p - V(2.98f, .12f, 3.45f), .26f, 3, pt); put(h, c, M + (pt ? CAPT : CAPM)); c = caps(p - V(3.35f, .22f, 3.6f), .18f, 8, pt); put(h, c, M + (pt ? CAPT : CAPM)); }
    if (VIS == 4) return h; }
  if (VIS & 1) { int pt; float al;
    // back wall of standing planks between posts, the wall plate on it
    { float a = ZB - p.z; if (a > .8f) put(h, a - .5f, PLANK); else if (p.y > WPL + .6f) put(h, fmaxf(a, p.y - WPL - .45f), PLANK); else { float c = p.x / .27f + .06f * sinf(p.x * 3), f = fr(c); int i = (int)floorf(c); float o = .03f * (h1(i, 3) - .5f) - .030f * ss(.10f, .02f, fminf(f, 1 - f)) + .008f * ns(V(p.x * 12, p.y * 1.3f, i)); if (h1(i, 7) < .05f) o -= .10f * ss(.0f, .3f, ns(V(p.x, p.y * .8f, 3))); put(h, (a - o) * .85f, PLANK); float u = (fr(p.x / 2.6f + .5f) - .5f) * 2.6f; put(h, box(V(u, p.y - 2, a - .06f), V(.15f, 3, .14f), .02f) - .008f * ns(p * V(7, 1.2f, 7)), POSTM); put(h, box(V(0, p.y - WPL + .12f, a - .10f), V(99, .17f, .19f), .03f) - .008f * ns(p * V(1.2f, 7, 7)), POSTM); put(h, box(V(0, p.y - 1.62f - .0f, a - .05f), V(99, .07f, .07f), .01f), POSTM); } }
    put(h, XW - fabsf(p.x), PLANK);
    // roof: split logs up the slope, bigger ones every bay, earth and roots between
    { float a = roofA(p); if (a > .8f) put(h, a - .45f, LOG); else { float c = p.x / .36f + .10f * sinf(p.z * .8f + floorf(p.x / .36f)), f = fr(c) - .5f; int i = (int)floorf(c); float R = .150f + .035f * h1(i, 5); float lg = len2(f * .36f, a - .02f) - R; if (h1(i, 9) < .10f && fabsf(i * .36f - 3.4f) > 1.7f) lg = fmaxf(lg, 10.6f + 1.8f * h1(i, 2) - p.z); lg += .012f * ns(V(p.x * 9, p.y * 2, p.z * 2)); float fe = fell(p.x, p.z); lg = fmaxf(lg, -fe); put(h, lg * .7f, LOG); put(h, fmaxf(fmaxf(a + .10f - .06f * ns(p * 3.f), -a - .42f), -(fe - .16f - .12f * ns(p * 2.6f))) * .7f, EARTH); float u = (fr(p.x / 2.6f + .5f) - .5f) * 2.6f; float pr = len2(u, a - .16f) - .185f - .012f * ns(p * V(6, 2, 2)); put(h, pr * .85f, POSTM); }
      for (int i = 0; i < 6; i++) { float z = 5.6f + 1.35f * i, y = WPL + (ZB - z) * SL - .06f; if (fabsf(p.z - z) > .9f || y - p.y > 1.9f) { put(h, fmaxf(fabsf(p.z - z) - .5f, y - p.y - 1.5f) < .3f ? .3f : fmaxf(fabsf(p.z - z) - .5f, y - p.y - 1.5f), ROOTM); continue; } put(h, roots(p, V(-9, y, z), V(9, y, z), .85f, 1.35f, i * 3 + 1), ROOTM); } }
    // the walled-up door
    { v3 q = p - V(-7.3f, 0, ZB); if (fabsf(q.x) < 1.8f && q.z > -1.f && p.y < 3.4f) { float al2; Block b = ashlar(q.x + .05f * sinf(q.y * 3), q.y, .24f, .46f, 1.f, 7); float d = fmaxf(fabsf(q.x) - .88f, fmaxf(q.y - 2.35f, -q.z - .20f - b.out * 1.6f)); put(h, d * .8f, STONE); for (float s : {-1.f, 1.f}) put(h, timber(q, V(s * 1.0f, 0, -.16f), V(s * .98f, 2.5f, -.16f), .24f, .26f, 0, 0, s, al2) * .9f, POSTM); put(h, timber(q, V(-1.35f, 2.55f, -.16f), V(1.35f, 2.52f, -.16f), .26f, .28f, 0, 0, 3, al2) * .9f, POSTM); } }
    // the dais: a boarded front, steps in the middle, the table on its trestles
    { float e = fmaxf(fabsf(p.x) - 6.9f, DZ - p.z); float bv = p.y / .275f, f = fr(bv); int i = (int)floorf(bv); float o = .02f * (h1(i, 2) - .5f) - .018f * ss(.08f, .02f, fminf(f, 1 - f)); float js = fr(p.x / 2.3f + .37f * i); o -= .015f * ss(.012f, .004f, fminf(js, 1 - js)); put(h, smax(e - o, p.y - DY, .02f) * .88f, TABLE); put(h, box(p - V(0, DY - .02f, DZ - .02f), V(6.95f, .05f, .09f), .015f), TABLE); for (int k = 0; k < 4; k++) put(h, box(p - V(.05f, DY * (4 - k) / 5 * .5f, DZ - .15f - .28f * k), V(1.05f - .02f * k, DY * (4 - k) / 5 * .5f, .16f), .02f) - .006f * ns(p * 6.f), TABLE); }
    if (p.y > .9f && p.y < 3.3f && p.z > 9.8f) { v3 q = p - V(0, TY, TZ); float top = box(q, V(6.3f, .035f, .42f), .01f); put(h, top, TABLE); for (int k = 0; k < 5; k++) { float x = -5.6f + 2.8f * k; for (float s : {-1.f, 1.f}) put(h, cone(p, V(x, TY, TZ + s * .08f), V(x, DY, TZ + s * .32f), .035f, .03f), TABLE); }
      float t = sat(-q.y / .46f), f = .022f * (sinf(q.x * 13 + 1.7f * sinf(q.x * 2.3f)) + .4f * sinf(q.x * 31)) * (.2f + t) + .02f * t, sag = .33f + .12f * fabsf(sinf(q.x * 1.25f + .4f)) + .05f * ns(V(q.x * 3, 1, 1)); put(h, fmaxf(fabsf(q.z + .43f + f) - .010f, fmaxf(fabsf(q.x) - 6.32f, fmaxf(q.y - .05f, -q.y - sag))) * .65f, LINEN); put(h, box(q - V(0, .045f, 0), V(6.32f, .010f, .43f), .006f) - .004f * ns(p * 9.f), LINEN);
      // what was served
      for (int k = 0; k < 14; k++) { float x = -5.9f + .87f * k + .25f * h1(k, 1); v3 r = q - V(x, .06f, -.10f + .28f * h1(k, 2)); if (len(r) > .5f) continue; int ty = (int)(h1(k, 3) * 4); float d; if (ty == 0) { float rr = len2(r.x, r.z); d = fmaxf(fabsf(r.y - .008f - .10f * rr * rr) - .007f, rr - .15f); put(h, d * .8f, PEWT); d = (ell(r - V(0, .05f, 0), V(.10f, .055f, .075f)) - .02f * ns(r * 20.f)) * .8f; put(h, d, SKINB); } else if (ty == 1) { float rr = len2(r.x, r.z); d = fminf(fmaxf(fabsf(rr - .034f - .02f * ss(.05f, .13f, r.y)) - .005f, fabsf(r.y - .09f) - .05f), fminf(cylY(r - V(0, .02f, 0), .012f, .03f), cylY(r, .036f, .006f))); put(h, d, PEWT); } else if (ty == 2) { float rr = len2(r.x, r.z); d = fmaxf(rr - .062f - .03f * sinf(sat(r.y / .22f) * 3.1f), fabsf(r.y - .11f) - .11f); put(h, d * .9f, PEWT); } else { d = (ell(r - V(0, .04f, 0), V(.13f, .06f, .08f)) - .008f * ns(r * 12.f)) * .8f; put(h, d, SKINB); } }
      // candles that froze as they burned
      for (float x : CD) { v3 r = q - V(x, .055f, .05f); if (len(r) > .75f) { put(h, len(r) - .6f, WAX); continue; } float hh = .20f + .12f * h1((int)(x * 9), 2); int p2; float d = candle(r, hh, .030f, x, p2); if (p2 == 0) put(h, d, WAX); float f = tongue(r - V(0, hh, 0), .24f, .038f, x * 3); v3 k = r - V(0, hh + .09f, 0); f = fminf(f, box(rotY(rotZ(k, .3f), x), V(.020f, .085f, .020f), .0f)); put(h, f, ICEF); } }
    // the household; the thane's empty high seat between them
    if (p.z > 11.2f && p.y > DY - .1f && p.y < 3.7f) for (auto &g : G_) { v3 q = p - V(g.x, DY + .76f, 12.03f); if (fabsf(q.x) > 1.1f) continue; if (len(q - V(0, .3f, 0)) > 1.1f) { put(h, len(q - V(0, .3f, 0)) - .95f, CLOTHC); continue; } int p2; float d = sitter(rotY(q, TURN * .27f * tanhf((g.x - .05f) * .7f) + .22f * (h1(g.s, 8) - .5f)) * .90f, g.s, p2) * 1.11f; put(h, d, p2 == 0 ? CLOTHC : p2 == 1 ? SKINM : HAIR); if (g.s == 4) { v3 c = q - V(.62f, .62f, -.32f); float rr = len2(c.x, c.z); put(h, fmaxf(fabsf(rr - .045f) - .006f, fabsf(c.y) - .06f), PEWT); } }
    { v3 q = p - V(.05f, DY, 12.45f); float bd = box(q - V(0, 1.1f, 0), V(.7f, 1.3f, .5f)); if (bd > .3f) put(h, bd, WOODM); else { float d = box(q - V(0, 1.02f, .22f), V(.50f, 1.02f, .05f), .01f); d = fminf(d, fmaxf(fabsf(q.x) * .8f + (q.y - 2.04f) * .75f - .40f, fmaxf(fabsf(q.z - .22f) - .05f, 2.0f - q.y))); d = fminf(d, box(q - V(0, .48f, 0), V(.48f, .06f, .30f), .01f)); for (float s : {-1.f, 1.f}) { d = fminf(d, box(q - V(s * .48f, .75f, -.02f), V(.05f, .36f, .28f), .01f)); d = fminf(d, box(q - V(s * .52f, 1.12f, .22f), V(.06f, 1.12f, .07f), .015f)); d = fminf(d, len(q - V(s * .52f, 2.29f, .22f)) - .085f); } put(h, d * .9f, WOODM); } }
    // caps on the wall and the dais
    { static const float C[][4] = {{-8.6f, 1.9f, 13.5f, .34f}, {7.9f, 2.6f, 13.5f, .42f}, {6.3f, DY, 10.7f, .24f}, {-6.4f, DY, 10.75f, .20f}, {8.7f, .0f, 12.2f, .4f}}; for (auto &c : C) { v3 q = p - V(c[0], c[1], c[2]); if (c[1] > 1.5f) q = rotX(q, .9f); float d = caps(q, c[3], (int)(c[0] * 3), pt); put(h, d, pt ? CAPT : CAPM); } } (void)al;
    // floor of trodden earth, frozen, rushes on it
    if (p.y > .8f) put(h, p.y - .5f, FLOOR); else { float y = .045f * ns(V(p.x * .7f, 1, p.z * .7f)) + .016f * ns(V(p.x * 2.8f, 3, p.z * 2.8f)) + (PX < .03f ? .008f * ns(V(p.x * 12, 3, p.z * 12)) : 0); put(h, (p.y - y) * .85f, FLOOR); { float r = len2((p.x - 1.75f) / 1.5f, (p.z - 8.5f) / .85f), m = .46f * expf(-sq(r / .62f)) * (1 + .35f * ns(p * 2.6f)) + .03f * ns(p * 7.f) - .06f; put(h, (p.y - m) * .6f, EARTH); } put(h, p.y - .012f + .002f * ns(V(p.x * 4, 1, p.z * 4)) + (ns(V(p.x * .55f, 7, p.z * .55f)) < .28f ? .3f : 0), FROSTI); } }
  if (VIS & 2) { const int M = 1000; float al; int pt;
    { v3 q = p - V(-1.75f, .40f, 8.7f); float bd = len(q) - .75f; if (bd > .3f) put(h, bd, M + WOODM); else { q = rotY(q, .5f); float d = cask(q, .32f, .38f, .46f, pt); put(h, d * .9f, M + (pt == 1 ? IRON : WOODM)); } }
    { put(h, timber(p, V(-4.8f, .09f, 8.5f), V(-2.6f, .05f, 7.6f), .24f, .07f, .8f, .5f, 3, al) * .9f, M + WOODM); v3 q = p - V(2.6f, 0, 9.1f); float bd = len(q) - 1.3f; if (bd > .3f) put(h, bd, M + WOODM); else { q = rotZ(rotY(q, .2f), 1.4f); float d = timber(q, V(.30f, -.95f, 0), V(.30f, .95f, 0), .26f, .07f, 0, 0, 5, al); for (float y : {-.7f, .7f}) for (float z : {-.09f, .09f}) d = fminf(d, cone(q, V(.28f, y, z), V(-.14f, y * 1.1f, z * 1.6f), .026f, .022f)); put(h, d * .9f, M + WOODM); } }   // a board, a bench thrown over
    { v3 q = p - V(4.6f, .02f, 8.1f); put(h, len(q) > .6f ? len(q) - .4f : skull(rotY(rotZ(q, .3f), .5f)), M + SKINM); }
  }
  return h; }
static const Lamp LAMPS[] = {
  {{-4.1f, TY + .52f, 11.2f}, {.62f, .88f, .96f}, 6.2f, 8.5f, 1}, {{-1.3f, TY + .52f, 11.15f}, {.62f, .88f, .96f}, 6.2f, 9.f, 1}, {{1.35f, TY + .52f, 11.15f}, {.62f, .88f, .96f}, 6.2f, 9.f, 1}, {{4.4f, TY + .52f, 11.2f}, {.62f, .88f, .96f}, 6.2f, 8.5f, 1},
  {{.4f, 2.0f, 3.2f}, {.62f, .68f, .62f}, 1.0f, 13, 0},
  {{1.8f, 1.5f, 8.0f}, {.74f, .86f, .96f}, 2.4f, 8.5f, 0},       // the day that fell through the roof, thrown back off the frost: it reaches both sides
};
#define NLAMP 6
static const v3 WD = {0, .3f, -.3f};
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case PLANK: oldWood(s, p.y, fabsf(p.x) > XW - .4f ? p.z : p.x, floorf(p.x / .27f), hex(0x302c25), hex(0x625a49)); mould(s, .55f); rimed(s, .22f * ss(2.f, .2f, p.y), WD); break;
    case LOG: oldWood(s, p.z, p.x + p.y, floorf(p.x / .36f), hex(0x2e2820), hex(0x5e513e)); mould(s, .4f); break;
    case POSTM: { bool lvl = id0 < 1000 && (fabsf(p.y - WPL + .12f) < .2f || fabsf(p.y - 1.62f) < .08f || (p.x < -5.9f && p.y > 2.38f)); oldWood(s, lvl ? p.x : p.y, lvl ? p.y : p.x + p.z, 5, hex(0x352e25), hex(0x6c5f4b)); mould(s, .4f); rimed(s, .35f, WD); break; }
    case EARTH: s.al = mix3(hex(0x2a241c), hex(0x4e4434), .5f + .6f * fbm(p * 3.f, 3)); if (id0 >= 2000) { mould(s, .7f); rimed(s, .4f, WD); } else if (p.y < 1.f) { rimed(s, 1.1f * ss(.35f, .85f, s.n.y), WD); s.al = s.al * (.44f + .12f * ns(p * 5.f)); } break;
    case SKY_ID: s.al = mix3(hex(0x8a98a4), hex(0xc4ced6), .5f + .5f * ns(s.v * 3.f)); s.sky = 1; break;
    case FLOOR: { float n = fbm(p * 2.f, 4); s.al = mix3(hex(0x35312a), hex(0x5c5546), .5f + .7f * n); float a = fr(p.x * 3.3f + 2.f * ns(V(p.x * .8f, 1, p.z * .8f)) + p.z * 2.1f); s.ln = .4f * ss(.05f, .015f, fminf(a, 1 - a)) * ss(-.05f, .3f, ns(V(p.x * 1.4f, 5, p.z * 1.4f))) * (s.px < .02f); mould(s, .5f); s.wet = fmaxf(s.wet, .3f); break; }
    case TABLE: oldWood(s, p.x, p.y + p.z, floorf(p.y / .275f), hex(0x342d24), hex(0x6a5d49)); mould(s, .45f); rimed(s, .3f, WD); break;
    case LINEN: s.al = mix3(hex(0x8c9284), hex(0xc6cabb), .5f + .6f * fbm(p * 3.f, 3)); mould(s, .7f); rimed(s, .35f, WD); break;
    case CLOTHC: { int g = 0; for (int i = 1; i < 10; i++) if (fabsf(p.x - G_[i].x) < fabsf(p.x - G_[g].x)) g = i; static const uint32_t C[] = {0x5e7076, 0x74705a, 0x66605a, 0x5c6a58, 0x7a6e60, 0x58666e, 0x6e6452, 0x606e62, 0x766a5c, 0x566470}; s.al = hex(C[g]) * (.85f + .4f * fbm(p * 5.f, 3)); float y = p.y - DY - .76f; (void)y; mould(s, .85f); rimed(s, .35f, WD); break; }
    case SKINM: s.al = mix3(hex(0x7f8878), hex(0xb0b5a0), .5f + .5f * ns(p * 9.f)); { v3 q = p; float e = ns(q * 24.f); if (e > .45f) s.al = s.al * .6f; } mould(s, .5f); rimed(s, .3f, WD); break;
    case HAIR: { s.al = mix3(hex(0x3c3a34), hex(0x8c8a7c), h1((int)floorf(p.x * 1.2f), 5)); float f = fr((p.x + p.y * .3f) * 60); s.ln = .4f * ss(.2f, .08f, fminf(f, 1 - f)) * (s.px < .01f); rimed(s, .45f, WD); break; }
    case WAX: s.al = mix3(hex(0xb0b6aa), hex(0xdde2d6), .5f + .5f * ns(p * 24.f)); s.gv = V(.16f, .22f, .22f); break;
    case ICEF: { float k = sat(dot(s.n, s.v)); float up = sat((p.y - TY - .24f) / .30f); s.al = mix3(hex(0x5fb4cc), hex(0xe8fffb), ss(.25f, .85f, k - .35f * up)); s.em = V(.16f, .16f, .16f); break; }
    case STONE: { stoneSurf(s, ashlar(p.x + 7.3f + .05f * sinf(p.y * 3), p.y, .24f, .46f, 1.f, 7), p, hex(0x4e524c), hex(0x7e8278), hex(0x6a6250), .4f, 0, -9); v3 q = p - V(-7.3f, 1.45f, 0); float c = fminf(fmaxf(fabsf(q.x + .02f * sinf(q.y * 7)) - .055f, fabsf(q.y) - .62f), fmaxf(fabsf(q.y - .16f + .03f * q.x) - .055f, fabsf(q.x) - .40f)); s.al = mix3(s.al, hex(0xd2d6ca), .85f * ss(.012f, -.01f, c + .02f * ns(p * 14.f)) * ss(-.5f, -.1f, ns(p * 8.f))); mould(s, .5f); break; }
    case ROOTM: s.al = mix3(hex(0x5e523e), hex(0x988a6c), .5f + .5f * ns(p * V(20, 4, 20))); rimed(s, .3f, WD); break;
    case WOODM: oldWood(s, p.z < 9.9f ? p.x : p.y, p.z < 9.9f ? p.y + p.z : p.x + p.z, 9, hex(0x352d23), hex(0x6e604a)); mould(s, .4f); rimed(s, .35f, WD); break;
    case IRON: blackIron(s, .9f); break;
    case CAPM: s.al = hex(0xb4ae94); break; case CAPT: s.al = mix3(hex(0x6e7458), hex(0xb8b894), .5f + .5f * ns(p * 24.f)); break;
    case PEWT: s.al = mix3(hex(0x5e6462), hex(0x969c98), .5f + .5f * ns(p * 14.f)); s.wet = .8f; rimed(s, .3f, WD); break;
    case SKINB: s.al = mix3(hex(0x554a34), hex(0x8a7a54), .5f + .5f * ns(p * 12.f)); mould(s, .95f); break;
    case FROSTI: s.al = mix3(hex(0x2c3838), hex(0x5a6a6a), .5f + .5f * ns(p * 3.f)); s.wet = 1; s.gl = 50; s.ln = .35f * ss(.012f, .003f, fabsf(fbm(p * 1.4f, 3))); break;
  }
  s.id = id0; }
#include "main.h"
