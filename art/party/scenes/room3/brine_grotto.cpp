// World I, the Drowned Kingdom: THE BRINE GROTTO (boss room, Mother of Brine). Second drawing, 2026-12-22, from its description.
// The sea cave under the harbour wall where the fishwives kept their boats and the midwife kept her birthing pool.
// Real layout (metres): a rock shelf on the left where the company stands (Y 0), its edge undercut by the sea; black water at
// Y -0.34 on the right; a sea-chimney through the roof at X 4.7, Z 13.3 whose far wall we see lit from above; a pillar the sea
// has left standing at X -1.3; behind it a second, darker chamber. The tide stands to 1.25 m twice a day and says so on the
// walls: black weed at the foot, barnacles above it, a salt line at the top, dry stone over that.
#include "surf.h"
enum { ROCK = 1, WATER, SHELF, DRIP, VOIDID, KELP, WOOD, WOOD2, HOOP, LINEN, HIDE, GOLD, SHOE, ROPE, WICKER, FORE_ROCK, WAX, FLAME };
#define WATER_ID 2
#define NEARZ 2.2f
#define SUN_DIR V(.05f, 1, .13f)
#define SUN_TOP 13.f
#define SUN_SOFT 9.f
#define SHAFT 1
#define SUNHIT(p) sunhit(p)
#define GOBO(p) gobo(p)
#define SHAFT_Z0 8.5f
#define SHAFT_Z1 15.5f
#define STEP .55f
static const float SEA = -.34f;
static const Strata BEDS = {{.17f, .97f, .13f}, {.95f, -.17f, .25f}, {-.25f, -.1f, .95f}, .56f, 1.5f, .34f, 2.9f, 3};
static const Strata SLAB = {{.05f, .99f, .08f}, {.9f, -.05f, .42f}, {-.42f, -.08f, .9f}, .2f, 1.3f, .2f, 0, 8};
// Limestone the sea has broken, not poured: thin beds cut by faults into blocks a couple of metres across (each block's beds are shifted and tilted, so no
// bed runs right round a pillar like a coil), most joints open, faces split along flat planes. As strata(), with harder edges.
static Bed seaBeds(v3 p, const Strata &S, float worn) {
  int sd = (int)S.seed; Vo F = voro(V(p.x * .55f + .12f * ns(p * 1.3f), p.y * .42f, p.z * .55f) + V(S.seed, 0, 4)); float ef = (F.b - F.a) * .9f, r2 = fr(F.r * 97.3f); float pa = dot(p, S.a), pb = dot(p, S.b), pu = dot(p, S.up) + (F.r - .5f) * 1.3f * S.T + (r2 - .5f) * .34f * pa; float w0 = ns(p * .45f + V(S.seed, 0, 0)), w1 = ns(p * .8f + V(0, S.seed, 5)), w2 = ns(p * 2.3f + V(S.seed, 7, 1)); int fi = (int)(F.r * 997);
  float b = (pu + .10f * w0 + .03f * w2) / S.T; b += .50f * sinf(b * 1.55f + S.seed) + .10f * sinf(b * 4.3f);
  int i = (int)floorf(b); float fb = b - i, hb = h1(i, sd, fi), hb2 = h1(i, sd, 7 + fi), Ji = S.J * (.5f + 1.5f * hb2), lean = (h1(i, sd, 9) - .5f) * 1.5f * S.T * (fb - .5f);
  float ja = (pa + .22f * w1 + .05f * w2 + lean) / Ji + 9 * hb, jb = (pb + .22f * w0 + .05f * w2 - lean) / Ji + 17 * hb; int j = (int)floorf(ja), k = (int)floorf(jb);
  float la = (ja - j) * Ji, lb = (jb - k) * Ji, ej = fminf(fminf(la, Ji - la), fminf(lb, Ji - lb)), ev = fminf(fb, 1 - fb) * S.T; if (hb2 > .5f) ej = 9;   // most beds are whole: joints in all of them read as a built wall
  float w = mixf(.045f, .10f, worn), hc = h1(i * 7 + j, k, sd + fi), e = fminf(ev, ej); float o = (hb * .5f + hc * .5f) * S.amp + (fb - .45f) * .30f * S.amp; if (hc < .14f) o -= .55f * S.amp;
  if (PX < .065f) o += facets(p, .74f, .20f * (1 - .5f * worn)) + facets(p + V(3, 1, 2), .27f, .055f * (1 - .5f * worn));
  float D = mixf(.3f * S.amp, o, ss(0, w * 1.6f, e)) - .035f * (1 - ss(0, w * .5f, e)); D = mixf(-.02f, D, ss(0, .13f, ef)); D += (F.r - .5f) * .34f * ss(0, .22f, ef);
  return {D, fminf(e, ef), i + fi * 3, hc}; }
// the wall's own point, found exactly: a loose answer draws rings like wood grain on the pillar
template <class F> static v3 onto4(F f, v3 p, float a) { const float e = .015f; for (int i = 0; i < 5 && fabsf(a) > .004f; i++) { v3 g = {f(V(p.x + e, p.y, p.z)) - a, f(V(p.x, p.y + e, p.z)) - a, f(V(p.x, p.y, p.z + e)) - a}; p = p - g * (a / e / fmaxf(dot(g, g) / (e * e), .3f)); a = f(p); } return p; }
struct Dr { v3 a; float l, r; }; static std::vector<Dr> DRIPS;
static void setup() { for (int i = 0; i < 46; i++) { float x = -4.2f + 10.5f * h1(i, 1), z = 8.2f + 5.5f * h1(i, 2); if (fabsf(x - 4.7f) < 1.9f && z > 11.2f) z = 11.1f - h1(i, 4); float l = .25f + 1.1f * powf(h1(i, 3), 2.2f); DRIPS.push_back({V(x, 0, z), l, .05f + .09f * l}); } }
// open air: > 0 inside the cave, about the distance to the rock before it is broken into beds
static float roofY(float x, float z) { return 4.75f + 1.75f * expf(-sq((x - 4.7f) / 2.6f) - sq((z - 12.5f) / 3.4f)) + .05f * (z - 8) + .3f * sinf(x * .9f + .6f); }
static float air(v3 p) {
  float z = p.z, xl = -4.5f - 1.15f * ss(5, 8.5f, z) + 3.7f * ss(9.4f, 13.2f, z), xr = 5.7f + 1.6f * ss(6, 12, z);
  float L = (p.x - xl) * .86f, Rr = (xr - p.x) * .95f, T = (roofY(p.x, z) - p.y) * .9f, B = 15.2f - z;
  float a = smin(smin(L, Rr, 1.4f), smin(T, B, 1.f), 1.3f);
  float e = sqrtf(sq((p.x - 4.7f) / 1.95f) + sq((z - 13.4f) / 1.75f)) / (1 + .45f * ss(5.8f, 8.f, p.y)); float ch = (1 - e) * 1.7f; if (p.y < 1) ch = fminf(ch, p.y + 1.5f); a = smax(a, ch, .5f);
  float tn = -box(p - V(-.75f, .4f, 18), V(3.35f, 2.75f + .2f * ns(V(p.x, 0, z) * .8f), 7), 1.3f); a = smax(a, tn, .5f);
  if (p.x < -1.2f) { float lg = smax(.86f - a, fmaxf(p.y - 2.2f, 1.62f - p.y - .7f * (.9f - a)), .07f); lg = fmaxf(lg, fmaxf(fmaxf(7.8f - z, z - 11.f), p.x + 1.7f)); a = smin(a, lg, .12f); }
  float pil = len2(p.x + 1.5f - .12f * p.y, z - 12.0f) - (.42f + .1f * sq(fminf(p.y, 5.5f) - 2.1f)); a = smin(a, pil, .5f);
  return a; }
static bool sunhit(v3 p) { float k = 6.5f - p.y; if (k < 0) return true; float x = p.x + .05f * k, z = p.z + .13f * k; return sq((x - 4.7f) / 2.1f) + sq((z - 13.4f) / 1.9f) < 1.1f; }
// the chimney's mouth is choked with fallen stone: its light comes down in separate shafts
static float gobo(v3 p) { float k = 9 - p.y, x = p.x + .05f * k, z = p.z + .13f * k, r = sqrtf(sq((x - 4.7f) / 1.95f) + sq((z - 13.4f) / 1.75f)); return ss(-.12f, .10f, ns(V(x * 1.45f + 3, 1, z * .9f)) + .3f * ns(V(x * 3.4f, 5, z * 2.f))) * ss(1.02f, .86f, r); }
static float worn(float y) { return ss(1.6f, .9f, y); }
static float shells(v3 q) { float y = q.y + .09f * ns(q * 1.7f); return .95f * ss(.38f, .62f, y) * ss(1.24f, 1.02f, y) * ss(-.05f, .35f, ns(q * 1.15f) + .35f * ns(q * 3.1f)); }
static float rockOut(v3 p, float &edge) { float calm = ss(-1.5f, -2.1f, p.x) * ss(11.2f, 10.8f, p.z) * ss(.75f, .35f, fabsf(p.y - 1.9f)); float w = worn(p.y); Bed b = seaBeds(p, BEDS, w); edge = b.edge; float o = b.out * (1 - .35f * w) + .34f * ns(p * .55f + V(3, 0, 1)) - .42f * expf(-sq((p.y - .42f) / .34f));
  if (PX < .05f) o += .028f * ns(p * 3.1f); if (PX < .02f) o += .008f * ns(p * 9.f); float sh; if (p.y < 1.5f) o += crust(p, shells(p), sh); return o * (1 - .8f * calm); }
static float shelfEdge(float z) { return .75f + .35f * sinf(z * 1.25f + .4f) + .16f * sinf(z * 3.1f) - .5f * ss(7.6f, 10, z); }
// loose stones: thick along the foot of the wall, a few elsewhere
static float shingle(v3 p) { float k = ss(-1.9f, -3.6f, p.x + .35f * (p.z - 7)) + .55f * ss(8.6f, 10, p.z) + .8f * ss(.25f, .55f, ns(V(p.x * .7f, 9, p.z * .7f))); if (k < .05f) return 0; Vo o = voro(V(p.x * 6.5f, 2, p.z * 6.5f)); return o.r < k * .8f ? sqrtf(fmaxf(0, .2f - o.a * o.a)) * (1 + 2 * o.r) : 0; }
static float shelfTop(v3 p) { return .012f + .034f * ns(V(p.x * .8f, 1, p.z * .7f)) + .014f * ns(V(p.x * 2.6f, 4, p.z * 2.6f)) + (PX < .03f ? .028f * shingle(p) : 0) + .42f * ss(9.3f, 11, p.z) - .05f * ss(-.3f, .7f, p.x) + .3f * ss(-3.2f, -4.6f, p.x) * ss(6, 8, p.z); }
static float shelf(v3 p, float &edge) { float D = 0; edge = 1; float x = p.x - shelfEdge(p.z), s = smin(smax(x * .85f, p.z - 11.4f, .8f), (p.z - 6.95f - .24f * sinf(p.x * 1.7f + .5f) - .12f * sinf(p.x * 4.1f)) * .9f, .4f);   /* the ledge goes on along our feet to the right wall */ if (s < .5f && p.y < .1f) { Bed b = strata(V(p.x - s, p.y, p.z), SLAB, .6f); D = b.out * .9f; edge = b.edge; s -= D - .1f - .22f * expf(-sq((p.y + .3f) / .13f)) * -1; }
  return smax(s, p.y - shelfTop(p), .09f); }
static float wave(v3 p) { float r1 = len2(p.x - 2.3f, p.z - 7.2f), r2 = len2(p.x - 4.3f, p.z - 11.5f), far = ss(16, 6, p.z); return .0042f * ns(V(p.x * .9f, 0, p.z * 1.9f)) + .0011f * far * ns(V(p.x * 2.6f, 3, p.z * 6)) + .0022f * ss(6, 1, r1) * sinf(r1 * 7.f) * ss(.3f, 1.2f, r1) + .002f * ss(3.5f, .5f, r2) * sinf(r2 * 11); }
#include "brine_things.h"
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { foreThings(h, p); if (VIS == 4) return h; }
  if (VIS & 1) {
    float a = air(p); if (a > 1.7f) put(h, a - 1.2f, ROCK); else { float e; v3 ps = onto4(air, p, a); float o = rockOut(ps, e), d = a - o; if (p.x < -1.6f && p.y > 1.8f && p.y < 3.6f && p.z < 11.6f) { float cv = fminf(fminf(p.y - 2.13f - .02f * ns(p * 3), 3.0f - p.y + .25f * ns(p * 1.1f)), fminf(fminf(p.z - 7.6f, 11.2f - p.z), -1.9f - p.x)); d = smax(d, fminf(cv, a + .55f), .06f); }
      // the void: a torn absence in the right wall. The stone is simply not there; what is inside is nothing.
      v3 q = p - V(6.75f, 2.75f, 9.7f); float hole = fmaxf(fmaxf(fabsf(q.x * .62f + q.y * .5f) - .5f, fabsf(q.y * .8f - q.x * .3f + q.z * .5f) - .3f), fabsf(q.z * .8f - q.y * .5f) - .72f) + .2f * ns(q * 2.2f) + .1f * ns(q * 6.f); hole *= .6f;
      if (hole < .4f) { if (d < -hole) { put(h, -hole, VOIDID); } else put(h, d * .55f, ROCK); if (d < hole * -1 && a - o < -.0f) h.id = VOIDID; } else put(h, d * .48f, ROCK); }
    float e; put(h, shelf(p, e), SHELF);
    if (p.y > 2.f && p.y < 7 && a < 1.7f) for (auto &q : DRIPS) { float dx = p.x - q.a.x, dz = p.z - q.a.z, r2 = dx * dx + dz * dz; if (r2 > 1) { put(h, sqrtf(r2) - .3f, DRIP); continue; } float top = roofY(q.a.x, q.a.z), t = (top - p.y + .1f) / (q.l + .1f); float d = sqrtf(r2) - q.r * (1.12f - sat(t)) * (1 + .10f * ns(V(q.l * 30, p.y * 5, 1)) + .05f * sinf(p.y * 31 + q.l * 30) + .10f * ns(V(p.x * 14, p.y * 2.5f, p.z * 14))); d = fmaxf(d, (top - q.l - p.y)); put(h, d * .8f, DRIP); }
    put(h, (p.y - SEA - (PX < .05f ? wave(p) : 0)) * .95f, WATER); if (p.z < 9.6f) put(h, fmaxf(p.y + .016f + .046f * ss(.2f, 1.f, p.x), p.z > 6.5f ? p.x - shelfEdge(p.z) + .3f : -9.f), WATER);   // the sea, and what it left in the hollows of the shelf
    farThings(h, p); }
  if (VIS & 2) midThings(h, p);
  return h; }
static float shaftat(v3 p) { return p.y > SEA ? .5f + .5f * ss(-.2f, 5, p.y) : 0; }
static const Lamp LAMPS[] = {
  {{4.0f, 1.9f, 10.4f}, {.72f, .90f, .92f}, 3.0f, 17, 1},   // the light thrown back off the pool and the chimney's foot
  {{4.7f, 6.6f, 12.9f}, {.82f, .95f, .94f}, 5.0f, 8, 1},     // daylight caught inside the chimney
  {{.4f, 1.5f, 19.5f}, {.50f, .68f, .74f}, 2.2f, 10, 1},     // a breath of light far back in the second chamber
  {{-3.92f, 2.70f, 8.45f}, {1.f, .80f, .54f}, 1.35f, 4.2f, 1},      // three tallow ends still burning by the cradle: somebody comes here
  {{-.8f, 3.6f, 3.4f}, {.74f, .73f, .68f}, .9f, 15, 0},      // what little comes in behind us
};
#define NLAMP 5
// barnacles: crusts in patches between the weed and the salt line, thickest just under the high-water mark. The same answer for the relief and the colour
static void barnacle(Sf &s, v3 q, float k) { float sh; crust(q, k, sh); if (sh > 0) s.al = mix3(hex(0x727970), hex(0xa8a795), sh), s.wet *= .3f; }
static void tide(Sf &s, bool wall) {   // what the sea writes on stone
  float y = s.p.y + .09f * ns(s.p * 1.7f) + .035f * ns(s.p * 6), top = 1.28f;
  s.wet = ss(1.7f, 1.0f, y) * .85f + .15f; float run = ss(.25f, .6f, ns(V(s.p.x * 2.3f, s.p.y * .22f, s.p.z * 2.3f))); if (y > top) s.al = mix3(s.al, s.al * V(.62f, .68f, .68f), run * .8f), s.wet = fmaxf(s.wet, run * .7f);
  s.al = mix3(s.al, s.al * V(.72f, .78f, .76f), ss(top, top - .25f, y));                                    // soaked stone is darker
  float salt = ss(.13f, .02f, fabsf(y - top - .03f)) * ss(-.35f, .25f, ns(s.p * 4.f)) + .55f * ss(.05f, .01f, fabsf(y - top + .22f)) * ss(0, .4f, ns(s.p * 5.f + V(9, 0, 0)));
  s.al = mix3(s.al, hex(0xb4bab0), .8f * sat(salt));
  float weed = ss(.42f, .12f, y) * ss(-.5f, .1f, ns(V(s.p.x * 5, s.p.y * 1.2f, s.p.z * 5)));  s.al = mix3(s.al, mix3(hex(0x161f18), hex(0x27331f), .5f + .5f * ns(V(s.p.x * 11, s.p.y * 2, s.p.z * 11))), .9f * weed); if (weed > .6f) { float w = fr(s.p.x * 14 + s.p.z * 9 + ns(s.p * 6)); s.ln = fmaxf(s.ln, .5f * ss(.13f, .05f, fminf(w, 1 - w))); }
 }
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float n1 = ns(p * 1.1f), n2 = fbm(p * 4.f, 3);
  if (s.id == ROCK || s.id == FORE_ROCK) { v3 ps = s.id == ROCK ? onto4(air, p, air(p)) : onto(lipEdge, p, lipEdge(p)) * 1.6f; Bed b = seaBeds(ps, BEDS, s.id == ROCK ? worn(ps.y) : .45f + .4f * worn(p.y)); v3 c = mix3(hex(0x47555a), hex(0x737a72), h1(b.i, 5)); c = mix3(c, hex(0x6e5c44), .6f * ss(-.1f, .6f, n1 + .5f * (h1(b.i, 9) - .5f))); s.al = c * (1 + .22f * n2) * (.86f + .28f * b.h);
    s.ln = .75f * ss(.022f, .007f, b.edge) ; float sub = fr(dot(p, BEDS.up) / .115f + .5f * n1 + .12f * ns(p * 5)); s.ln = fmaxf(s.ln, .32f * ss(.1f, .04f, fminf(sub, 1 - sub)) * ss(.05f, .4f, ns(p * 2.2f + V(5, 5, 5))) * (s.n.y < .7f)); tide(s, true); barnacle(s, s.id == FORE_ROCK ? onto(lipEdge, p, lipEdge(p)) : ps, shells(s.id == FORE_ROCK ? onto(lipEdge, p, lipEdge(p)) : ps)); s.gl = 18; }
  else if (s.id == SHELF) { Vo c = voro(V(p.x * .85f + .1f * n1, 0, p.z * .85f)); Bed b = strata(p, SLAB, .6f); s.al = mix3(hex(0x46524f), hex(0x5b625a), .5f + .5f * ns(p * .8f)) * (1 + .2f * n2) * (.92f + .16f * c.r);
    if (s.n.y > .75f) { s.ln = .7f * ss(.03f, .008f, c.b - c.a) * ss(-.3f, .2f, ns(p * .9f)); s.wet = .35f + .65f * ss(-.02f, -.03f, shelfTop(p) + .02f * ss(-.5f, .6f, p.x) * -1); barnacle(s, V(p.x, 0, p.z), .8f * ss(-.35f, .45f, p.x) * ss(.05f, .45f, ns(p * 1.5f))); } else { s.ln = 0; v3 q = s.p; s.p.y += .85f; tide(s, true); s.p = q; } s.gl = 40; }
  else if (s.id == DRIP) { s.al = mix3(hex(0x59645f), hex(0x8f978a), .5f + .5f * ns(V(p.x * 16, p.y * 3, p.z * 16))); float rg = fr(p.y * 11 + .5f * ns(p * 9.f)); s.ln = .3f * ss(.10f, .03f, fminf(rg, 1 - rg)); s.wet = .55f; s.gl = 30; }
  else if (s.id == WATER) { s.al = hex(0x070c11); s.wet = 1; s.gl = 200; }
  else if (s.id == VOIDID) { voidSurf(s); }
  else thingSurf(s);
  s.id = id0; }
#include "main.h"
