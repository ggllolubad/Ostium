// World III, the Boiling Baths: THE SANCTUM OF THE WATERS (boss room, the Simmering Matron). Rebuilt in real space, 2026-12-23, from its description.
// The rotunda at the heart of the temple. A ring of tall marble columns carries a coffered dome; through its open eye one column of white
// light falls straight down into the round pool, where the water has not stopped heating for a hundred years, and stands in the steam it
// raises. Behind the pool, in the wall, the cult exedra: a half dome gilded with the temple's waves, the only gold, and under it the sacred
// spring's bronze mouth. The floor is laid in rings of marble round the water, crazed by the heat, wet, and stained at the edge with what
// boiled over: a band cooked red. The priestesses' bronze basins still stand where they set them down.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, COL, ENTAB, DOME, FLOOR, KERB, GILDED, BRONZE, IRON, STEP_, SKYI, LINEN, SCALE_, CRUST };
#define WATER_ID 2
#define NEARZ 2.6f
#define MIDRECT 425, 0, 700, 410
#define FARZ 44.f
#define STEP .72f
#define SUN_DIR V(.03f, 1, .0f)
#define SUN_TOP 19.f
#define SUN_SOFT 14.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 7.5f
#define SHAFT_Z1 14.5f
#define GBOX -9.5f, 17.f, -1.f, 12.5f, 2.8f, 27.f
#define GCELL .09f
#define VOLUME 1
#define VOL_Z0 6.5f
#define VOL_Z1 17.f
#define VOL_N 60
static const float CX0 = 4.6f, CZ0 = 11.2f, WR = 13.4f, CR = 11.7f, CHT = 7.4f, PR = 3.05f, OC = 1.95f;   // middle of the rotunda; wall, ring of columns, their height; pool; the dome's eye
static const int NC = 26; static const float EA = .80f, EHW = 2.5f, ESP = 4.1f;                        // columns in the ring; the exedra: angle, half width, spring
static bool sunhit(v3 p) { return sq(p.x - CX0) + sq(p.z - CZ0) < sq(OC + .4f); }
static void setup() {}
static float colm(v3 p, float R, float H, int seed) {   // fluted, swelling a little, on a round base; a water-leaf capital under a square slab. Foot at the origin
  float r = len2(p.x, p.z), a = atan2f(p.z, p.x), t = p.y / H, sh = R * (1 - .16f * t * t); float fl = p.y > R * 1.0f && p.y < H - R * 2.5f ? .075f * R * (fabsf(sinf(a * 10)) - .9f) * ss(.12f, .02f, PX) : 0; float d = r - sh - fl; float b = 9; b = fminf(b, len2(fmaxf(r - R * 1.18f, 0), p.y - R * .42f) - R * .22f); b = fminf(b, len2(fmaxf(r - R * 1.05f, 0), p.y - R * .82f) - R * .13f); b = fminf(b, box(V(p.x, p.y - R * .1f, p.z), V(R * 1.5f, R * .12f, R * 1.5f), .02f));
  float k = sat((p.y - H + R * 2.3f) / (R * 1.9f)); if (k > 0 && p.y < H) { float lf = fabsf(sinf(a * 4 + (k > .5f ? .785f : 0))), ro = R * (.90f + .55f * k * k * k) + R * .13f * lf * (k < .5f ? ss(0, .4f, k) : ss(.5f, .9f, k)) ; d = fminf(d, (r - ro) * .7f); } b = fminf(b, len2(r - sh - .01f, p.y - H + R * 2.4f) - R * .10f); b = fminf(b, box(V(p.x, p.y - H + R * .18f, p.z), V(R * 1.42f, R * .19f, R * 1.42f), .02f)); (void)seed; return fmaxf(fminf(d, b), fmaxf(p.y - H, -p.y)); }
static v3 eq(v3 p) { float s = sinf(EA), c = cosf(EA); v3 q = V(p.x - CX0 - s * WR, p.y, p.z - CZ0 - c * WR); return V(q.x * c - q.z * s, q.y, q.x * s + q.z * c); }   // the exedra's own space: across, up, into the wall
static float exe(v3 q) { float z = fmaxf(q.z, 0); return q.y < ESP ? EHW - len2(q.x, z) : EHW - len(V(q.x, q.y - ESP, z)); }                                            // > 0 in the open
static Block ringPave(v3 p) { float r = len2(p.x - CX0, p.z - CZ0), a = atan2f(p.x - CX0, p.z - CZ0), b = (r - PR - .75f) / 1.05f; int i = (int)floorf(b); float f = b - i, er = fminf(f, 1 - f) * 1.05f; float n = floorf((r + .5f) * 2 * 3.1416f / 1.35f); float c = a / 6.28318f * n + .37f * i; int j = (int)floorf(c); float g = c - j, ea = fminf(g, 1 - g) * 6.28318f * r / n, h = h1(i, j, 5), h2 = h1(i, j, 6), e = fminf(er, ea) + .012f * ns(p * 6.f); float o = (h - .5f) * .016f + ((h - .5f) * (f - .5f) + (h2 - .5f) * (g - .5f)) * .03f - (h2 < .05f ? .05f : 0); return {mixf(-.022f, o, ss(.003f, .020f, e)), e, h, h2, i, j}; }
static float cofr(float an, float el, float &e) { float c = an / 6.28318f * 52 + .5f, v = (el - .10f) / .135f; float x = fabsf(fr(c) - .5f), y = fabsf(fr(v) - .5f); float k = .5f - fmaxf(x, y); e = fabsf(k - .10f); return v < 0 ? 0 : -.30f * ss(.09f, .13f, k) - .16f * ss(.20f, .24f, k); }   // the dome's coffers, stepped twice
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000;   // left: the nearest column of the ring. Right: a bronze basin on its three legs
    { v3 q = p - V(-3.62f, 0, 3.7f); float b = len2(q.x, q.z) - 1.f; if (b > .3f) put(h, b, M + COL); else { float r = len2(q.x, q.z), a = atan2f(q.z, q.x); float d = r - .50f - .032f * (fabsf(sinf(a * 10)) - .9f) * ss(.62f, .68f, p.y); d = fminf(d, len2(fmaxf(r - .54f, 0), p.y - .20f) - .13f); d = fminf(d, len2(fmaxf(r - .50f, 0), p.y - .43f) - .07f); d = fminf(d, box(V(q.x, p.y - .03f, q.z), V(.74f, .07f, .74f), .02f)); put(h, d * .85f + .006f * ns(p * 9.f), M + COL); } }
    { v3 q = p - V(3.62f, .42f, 3.6f); float bd = len(q) - .8f; if (bd > .3f) put(h, bd, M + BRONZE); else { float r = len2(q.x, q.z), o = ell(q - V(0, .16f, 0), V(.50f, .26f, .50f)); float d = fmaxf(fmaxf(o, -.02f - o), q.y - .16f); d = fminf(d, len2(r - .50f, q.y - .165f) - .024f); for (int i = 0; i < 3; i++) { v3 k = rotY(q, i * 2.094f + .5f); d = fminf(d, cone(k, V(.34f, -.02f, 0), V(.28f, -.35f, 0), .034f, .024f)); d = fminf(d, cone(k, V(.28f, -.35f, 0), V(.37f, -.62f, 0), .024f, .036f)); } put(h, d * .85f, M + BRONZE); put(h, fmaxf(r - .47f, fabsf(q.y - .12f) - .01f), M + WATER); } }
    if (VIS == 4) return h; }
  if (VIS & 1) { float x = p.x - CX0, z = p.z - CZ0, r = len2(x, z), an = atan2f(x, z); v3 q = eq(p);
    // wall behind the columns, with the exedra opened in it
    { float a = WR - r, ex = exe(q); if (a > .8f && ex > .8f && q.z < -1) put(h, a - .5f, WALL); else { Block b = ashlar(an * WR, p.y, .62f, 1.15f, .5f, 14); float aa = fmaxf(a, fminf(ex, q.z + 1.f)); bool in = ex > a && q.z > -.8f; float o = in ? 0 : b.out + .10f * ss(1.05f, .98f, p.y) + .05f * expf(-sq((p.y - 1.1f) / .05f)); put(h, (aa - o) * .9f, in ? GILDED : WALL); }
      float ar = archRound(q.x, q.y, EHW, ESP), rg = fmaxf(fmaxf(-ar, ar - .46f), fabsf(q.z + .02f) - .22f); if (rg < .3f) { float aa = q.y < ESP ? 9 : atan2f(q.x, q.y - ESP); Block v = aa < 5 ? voussoir(aa * EHW, fmaxf(ar, .001f), .46f, 1.76f, .5f, 3) : ashlar(q.z, q.y, .8f, 1.2f, .5f, 4); put(h, (rg - v.out - .04f * ss(.10f, .04f, fabsf(ar - .40f))) * .85f, KERB); }
      // the spring: a bronze mouth, a shell basin, water still coming
      if (fabsf(q.x) < 1.6f && q.z > -1.f && q.y < 3.5f) { put(h, box(q - V(0, .5f, 1.35f), V(1.1f, .5f, .8f), .04f), KERB); float bs = ell(q - V(0, 1.12f, .95f), V(.95f, .34f, .62f)); put(h, fmaxf(fmaxf(bs, -.05f - bs), q.y - 1.15f) * .8f, BRONZE); put(h, (cone(q, V(0, 2.25f, 2.1f), V(0, 2.12f, 1.45f), .17f, .12f)) - .03f * fabsf(sinf(atan2f(q.y - 2.2f, q.x) * 3)), BRONZE); float t = sat((2.10f - q.y) / 1.05f); put(h, fmaxf(len2(q.x, q.z - 1.42f + .30f * sqrtf(t)) - .07f - .02f * ns(q * 9.f), fmaxf(q.y - 2.12f, 1.05f - q.y)) * .7f, SCALE_); } }
    // the ring of columns, the entablature they carry, the dome over it
    { float k = roundf(an / 6.28318f * NC - .5f) + .5f, a0 = k * 6.28318f / NC; v3 c = V(CX0 + sinf(a0) * CR, 0, CZ0 + cosf(a0) * CR); if (c.z > 4.6f || c.x < -4) { v3 k0 = p - c; float b = len2(k0.x, k0.z) - .95f; if (b > .4f) put(h, b, COL); else put(h, colm(rotY(k0, -a0) - V(0, .30f, 0), .44f, CHT - .30f, (int)k) * .8f, COL); } else put(h, 1.2f, COL); }
    { float rr = r - CR, y = p.y; if (y > CHT - 1.f && r > CR - 4) { float e = box(V(rr - .05f, y - CHT - .42f, 0), V(.52f, .42f, 9), .02f); e = fminf(e, box(V(rr + .02f, y - CHT - .92f, 0), V(.72f, .10f, 9), .03f)); e = fminf(e, box(V(rr + .02f, y - CHT - .10f, 0), V(.60f, .08f, 9), .02f)); float dn = fabsf(fr(an * CR / .26f) - .5f) * .26f; e = fminf(e, box(V(rr + .52f, y - CHT - .77f, dn), V(.10f, .06f, .07f), .01f)); put(h, e * .9f, ENTAB); put(h, fmaxf(CHT + .9f - y, CR + .3f - r) * .9f, WALL); } else put(h, fmaxf(CHT - .5f - y, CR - 3.f - r) < .3f ? .3f : fmaxf(CHT - .5f - y, CR - 3.f - r), ENTAB); }
    { float y = p.y - CHT - 1.0f; if (y > -.6f) { float R = CR + .15f, dd = len(V(x, y * 1.18f, z)), a = (R - dd) * .85f, el = atan2f(y * 1.18f, r), e; if (a > .6f) put(h, a - .25f, DOME); else { float o = cofr(an, el, e); float eye = OC - r; put(h, fmaxf(a - o * (el < 1.05f), eye) * .8f, DOME); } put(h, fmaxf(OC - .0f - r, 21.f - p.y) < 0 ? .1f : 21.f - p.y, SKYI); } }
    // the floor in rings, two steps up to the kerb, the water
    { float e0 = r - PR; if (p.y > 1.1f && e0 > 0) put(h, p.y - .8f, FLOOR); else { Block f = ringPave(p); float o = f.out + .30f * ss(CR - .9f, CR - .92f, r) * 0; float st = r > CR - 1.0f ? .30f : 0; float d = p.y - o; if (e0 < .2f) d = smax(p.y, .15f - e0, .03f); put(h, d * .86f, FLOOR); float s1 = smax(CR - .95f - r, p.y - .30f, .03f); (void)st; put(h, s1 * .9f, STEP_); float k1 = smax(fmaxf(e0 - .72f, -e0), p.y - .17f, .03f), k2 = smax(fmaxf(e0 - .36f, -e0), p.y - .36f, .05f); Block v = voussoir(an * PR, e0 + .001f, .72f, .75f, .6f, 5); put(h, (fminf(k1, k2) - v.out * .7f) * .85f, KERB); float boil = .035f * ns(V(p.x * 2.2f, 1, p.z * 2.2f)) + .030f * fmaxf(0, ns(V(p.x * 5, 3, p.z * 5))) ; put(h, fmaxf(p.y - .20f - boil * (PX < .06f), e0 - .02f) * .85f, WATER); put(h, fmaxf(e0, p.y + .9f), KERB); } }
  }
  if (VIS & 2) { const int M = 1000; int pt;
    // the lamp of the rite, hung on three chains from the ring's beam; a low basin; the tub the attendants filled it from
    { v3 b = V(-3.35f, 3.75f, 10.2f), t = V(-3.35f, 6.6f, 10.2f); float bd = len(p - b) - .75f; if (bd > .3f) put(h, bd, M + BRONZE); else { v3 q = p - b; float r = len2(q.x, q.z), o = ell(q - V(0, .10f, 0), V(.42f, .20f, .42f)), d = fmaxf(fmaxf(o, -.025f - o), q.y - .10f); d = fminf(d, len2(r - .42f, q.y - .10f) - .022f); d = fminf(d, ell(q + V(0, .16f, 0), V(.06f, .12f, .06f))); put(h, d * .85f, M + BRONZE); for (int i = 0; i < 7; i++) { float a = i * .8976f; float l = .08f + .13f * h1(i, 4); put(h, cone(q, V(cosf(a) * .40f, .08f, sinf(a) * .40f), V(cosf(a) * .40f, .08f - l, sinf(a) * .40f), .020f, .006f), M + SCALE_); } } for (int i = 0; i < 3; i++) { float a = i * 2.094f + .4f; put(h, chain(p, t, b + V(cosf(a) * .41f, .12f, sinf(a) * .41f), .05f, .009f, 0), M + IRON); } put(h, chain(p, V(-3.35f, 12.f, 10.2f), t, .06f, .012f, 0), M + IRON); }
    { v3 q = p - V(-1.05f, .40f, 9.4f); float bd = len(q) - .62f; if (bd > .2f) put(h, bd, M + BRONZE + 100); else { float d = cask(rotZ(q, 1.5708f), .28f, .33f, .40f, pt); put(h, d * .9f, M + (pt == 1 ? IRON : BRONZE + 100)); } }
    { v3 q = p - V(-3.0f, .02f, 7.5f); if (len(q) > .9f) put(h, len(q) - .7f, M + BRONZE); else { float r = len2(q.x, q.z), o = ell(q - V(0, .16f, 0), V(.48f, .16f, .48f)), d = fmaxf(fmaxf(o, -.022f - o), q.y - .15f); d = fminf(d, len2(r - .475f, q.y - .15f) - .022f); put(h, d * .85f, M + BRONZE); } }
  }
  return h; }
static float shaftat(v3 p) { return p.y > 0 ? .75f : 0; }
static v3 volume(v3 p, float &k) { k = 0; float x = p.x - CX0, z = p.z - CZ0, r = len2(x, z); if (r > 4.6f || p.y > 7.f) return V(0, 0, 0); float n = fbm(V(p.x * .8f + .5f * p.y, p.y * .62f - 1, p.z * .8f), 4); k = .85f * ss(PR + 1.1f, PR * .55f, r + 1.8f * n) * ss(6.6f, .2f, p.y + 3.f * n) * sat(.45f + 1.5f * n); bool in = r < OC; float lit = in ? 1.5f : .62f * expf(-sq((r - OC) / 1.6f)); return V(.34f, .27f, .26f) * (.8f + .4f * n) + V(.44f, .41f, .37f) * lit; }
static const Lamp LAMPS[] = {
  {{CX0, 1.6f, CZ0 - .3f}, {1.f, .94f, .86f}, 6.5f, 17, 1},                     // the light thrown back off the water
  {{CX0 + 8.4f, 3.7f, CZ0 + 8.2f}, {1.f, .84f, .58f}, 15.f, 6.5f, 0},           // caught in the gilded half dome
  {{-3.6f, 5.f, 6.4f}, {.80f, .70f, .70f}, 1.3f, 13, 0},
  {{CX0, 11.5f, CZ0}, {1.f, .95f, .88f}, 3.5f, 15, 1},                          // round the dome's eye
};
#define NLAMP 4
static void marble(Sf &s, v3 c0, v3 c1, float dirt) { v3 p = s.p; float n = fbm(p * 1.6f, 4), v = fabsf(fbm(p * 1.1f + V(3, 1, 7), 4)); s.al = mix3(c0, c1, .5f + .7f * n); s.al = mix3(s.al, s.al * V(.62f, .52f, .52f), .7f * ss(.045f, .0f, v)); s.al = mix3(s.al, hex(0x4a3634), dirt * ss(-.1f, .5f, ns(V(p.x * 2.f, p.y * .35f, p.z * 2.f)))); s.wet = .6f; s.gl = 34; }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 m0 = hex(0x8c7472), m1 = hex(0xc4aaa4); float x = p.x - CX0, z = p.z - CZ0, r = len2(x, z), an = atan2f(x, z); v3 q = eq(p);
  float red = ss(.30f, .05f, fabsf(p.y - 1.02f + .10f * ns(p * 1.7f))) * ss(-.4f, .2f, ns(p * 1.1f));   // the band cooked at the old water line
  switch (s.id) {
    case COL: marble(s, m0, m1, .45f); { float j = fr((p.y + .2f) / 1.9f); s.ln = .6f * ss(.010f, .004f, fminf(j, 1 - j) * 1.9f); } s.al = mix3(s.al, hex(0x7a3428), .55f * red); s.al = mix3(s.al, hex(0xcfc4b8), .6f * ss(.6f, .2f, p.y + .3f * ns(p * 3.f))); break;
    case WALL: { Block b = ashlar(an * WR, p.y, .62f, 1.15f, .5f, 14); stoneSurf(s, b, p, hex(0x5a3f3e), hex(0x7a5854), hex(0x8a4c3e), .4f, 0, -9); s.wet = .4f; break; }
    case ENTAB: marble(s, m0, m1, .5f); { float k = fr(an * CR / .56f), y = p.y - CHT - .42f; if (fabsf(y) < .15f && s.n.y < .5f) { float w = fabsf(y - .10f * sinf(k * 6.283f)) - .028f; s.al = mix3(s.al, hex(0x7c3024), .75f * ss(.014f, .0f, w) * ss(-.5f, 0.f, ns(p * 2.f))); } } break;   // the temple's wave, in its red
    case DOME: { float y = p.y - CHT - 1.f, e; cofr(an, atan2f(y * 1.18f, r), e); marble(s, hex(0x6e5856), hex(0xa08884), .6f); s.ln = .5f * ss(.02f, .006f, e); break; }
    case GILDED: { float up = p.y - ESP; if (up > -.25f) { float n = fbm(p * 3.f, 3), a = atan2f(q.x, fmaxf(up, .0f) + .3f), rr = len2(q.x, up); (void)a; float w = fr(rr / .34f + .07f * sinf(atan2f(q.x, up) * 14)); s.al = mix3(hex(0x9a7430), hex(0xd4a850), .5f + .6f * n); s.ln = .65f * ss(.09f, .03f, fabsf(w - .5f)); s.al = s.al * (w < .5f ? 1.f : .84f); if (ns(p * 2.3f) > .42f) { s.al = hex(0x7a5a50); s.ln = 0; } s.wet = 1; s.gl = 20; } else { marble(s, hex(0x7a5a56), hex(0xa8847c), .5f); float j = fr(p.y / .9f), g = fr(atan2f(q.x, fmaxf(q.z, .01f)) * EHW / 1.1f); s.ln = .6f * fmaxf(ss(.012f, .004f, fminf(j, 1 - j) * .9f), ss(.012f, .004f, fminf(g, 1 - g) * 1.1f)); } break; }
    case FLOOR: { Block f = ringPave(p); marble(s, f.row & 1 ? hex(0x7c5654) : hex(0x988480), f.row & 1 ? hex(0xa0726a) : hex(0xc6b2aa), .4f); s.al = s.al * (.86f + .28f * f.h); s.ln = .75f * ss(.014f, .005f, f.edge); Vo v = voro(p * 3.1f + V(f.h * 9, 0, 0)); if (f.h2 > .42f) s.ln = fmaxf(s.ln, .5f * ss(.045f, .012f, v.b - v.a)); s.wet = .55f; s.gl = 40; s.al = mix3(s.al, hex(0x7a3428), .5f * ss(1.5f, .7f, r - PR + .4f * ns(p * 1.5f))); break; }
    case KERB: case STEP_: marble(s, m0, m1, .4f); if (r < PR + 1.2f) { s.al = mix3(s.al, hex(0x84382a), .6f * ss(-.3f, .3f, ns(p * 2.f))); s.al = mix3(s.al, hex(0xd6ccc0), .75f * ss(.55f, .05f, r - PR + .3f * ns(p * 4.f))); float g = fr(an * PR * .75f); s.ln = .6f * ss(.02f, .006f, fminf(g, 1 - g)); } break;
    case WATER: s.al = id0 >= 2000 ? hex(0x2a2a2c) : hex(0x5c6a62); s.wet = 1; s.gl = 60; break;
    case BRONZE: bronzeHot(s, .6f); break; case BRONZE + 100: woodSurf(s, p.y, p.x + p.z, hex(0x4c3426), hex(0x745038), 0); break;
    case IRON: blackIron(s, .6f); break;
    case LINEN: s.al = mix3(hex(0x9c8c80), hex(0xcabdae), .5f + .5f * ns(p * 6.f)); s.al = mix3(s.al, hex(0x7a3a2c), .5f * ss(.2f, .6f, ns(p * 3.f))); break;
    case SCALE_: s.al = mix3(hex(0xb4a89a), hex(0xe2d8c8), .5f + .5f * ns(p * 8.f)); s.wet = 1; break;
    case SKYI: s.al = hex(0xf0ece2); s.em = V(.1f, .1f, .1f); s.sky = 1; break;
  }
  s.id = id0; }
#include "main.h"
