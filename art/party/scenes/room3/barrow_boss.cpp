// World IX, the Hollow Barrow: THE KING'S CHAMBER (boss room, the Barrow King). Rebuilt in real space, 2026-12-23, from its description.
// The heart of the great barrow, its roof fallen in: a crater of frozen earth open to the sky, the turf's lip and its roots hanging over
// the rim. The carved slabs of the chamber still stand in their ring, capstones fallen against them, snow sifting in. It is dawn at
// midwinter, and the low sun stands in the notch where the passage was cut through the mound: its light runs across the chamber to the
// king's own place at the right, a lintel on two great stones, and every slab throws a long shadow toward us. Round the wall the household
// sits in the dark where it was put. His goods are heaped about him: chests, shields, spears, a cauldron, silver gone black.
#include "barrow_things.h"
enum { EARTH = 1, STONE, FLOOR, SNOW, ROOTM, CLOTHC, SKINM, HAIR, WOODM, IRON, SILVER, SHIELD, ICE, CAPM, CAPT, TURF, BONEM, SKY, WALLS, DARKC, POLEM };
#define SKY_ID 18
#define NEARZ 2.6f
#define MIDRECT 430, 170, 1290, 430
#define FARZ 90.f
#define STEP .60f
#define SUN_DIR V(-1.f, .34f, -.08f)      // the first sun comes over the left rim: the household stays in the dark, the king's place takes it
#define SUN_TOP 6.6f
#define SUN_SOFT 16.f
#define SHAFT 1
#define SHAFT_Z0 6.f
#define SHAFT_Z1 19.f
#define GBOX -13.6f, 13.6f, -.4f, 8.2f, 2.8f, 22.f
#define GCELL .085f
static const float CX0 = .3f, CZ0 = 8.0f, CR = 11.6f, RIM = 5.1f, NA = -.655f;      // the crater: middle, radius, height; where the notch is (angle from straight ahead)
static void setup();
static float rimY(float an) { float n = an - NA; return RIM + .55f * ns(V(an * 2.2f, 1, 3)) + .20f * ns(V(an * 7, 1, 4)) ; (void)n; }
static float crater(v3 p, float &an) { float x = p.x - CX0, z = p.z - CZ0, r = len2(x, z); an = atan2f(x, z); return CR - r + .28f * (p.y - 2) * ss(5.5f, 0.f, p.y) * .6f; }     // > 0 inside
// the passage, cut straight out through the mound toward the dawn: < 0 in it. The mound's back slopes away to the fields beyond
static float notch(v3 p, float &al) { float dx = p.x - CX0, dz = p.z - CZ0; al = dx * sinf(NA) + dz * cosf(NA); float pc = dx * cosf(NA) - dz * sinf(NA); return fmaxf(fabsf(pc) - 1.62f - .16f * p.y, 6.f - al); }
static float wallTop(float an) { return 2.35f + .75f * ns(V(an * 2.7f, 3, 1)) + .55f * ns(V(an * 8.f, 3, 2)) + 1.1f * expf(-sq((an - .98f) / .16f)); }     // how high the chamber's own drystone still stands
static Block dry(float u, float y, int sd) { Block b = ashlar(u, y, .185f, .46f, .95f, sd); return b; }
static Tree RT; static const float CHX = .3f + 10.62f * .8305f, CHZ = 8.f + 10.62f * .5570f;                        // the side chamber's door, at angle .98
static v3 toC(v3 p) { return rotY(p - V(CHX, 0, CHZ), -.80f); }
static void setup() { RT = tree(V(6.9f, 5.0f, 17.9f), 3.2f, .20f, -.34f, 41); }
static const float SB[][8] = {   // the ring of slabs: x, z, half width, half height, half depth, turn, lean, seed
  {-7.9f, 9.4f, .62f, 1.35f, .20f, .95f, .10f, 1}, {-3.05f, 15.0f, .66f, 1.25f, .20f, .30f, -.05f, 2}, {-1.15f, 15.6f, .60f, 1.05f, .19f, .10f, .04f, 3}, {.75f, 15.7f, .64f, 1.15f, .20f, -.05f, -.03f, 4}, {2.45f, 15.2f, .56f, .85f, .18f, -.20f, .06f, 5}, {5.95f, 13.3f, .55f, .98f, .18f, -.50f, -.04f, 7}, {-6.3f, 11.6f, .60f, 1.05f, .20f, .75f, -.08f, 8} };
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, a slab of the ring close to us, cut with the serpent. Right, the grave's spoil: earth, snow, a spear, caps
    { v3 q = p - V(-3.42f, -.1f, 3.6f); q = rotY(q, -.12f); q = rotZ(q, .02f); put(h, slab(q, V(.50f, 1.75f, .20f), 9) * .8f, M + STONE); }
    { v3 q = p - V(3.35f, -.34f, 3.6f); float d = ell(q, V(1.3f, .60f, .8f)) - .10f * ns(q * 2.2f) - .03f * ns(q * 6.f); put(h, d * .65f, M + EARTH); float c = caps(p - V(2.72f, .06f, 3.3f), .22f, 4, pt); put(h, c, M + (pt ? CAPT : CAPM)); put(h, cone(p, V(2.1f, .06f, 3.3f), V(4.2f, .52f, 3.5f), .020f, .018f), M + WOODM); put(h, bone(p, V(3.0f, .24f, 3.1f), V(3.35f, .28f, 3.08f), .018f), M + BONEM); put(h, len(p - V(3.55f, .26f, 3.3f)) > .5f ? len(p - V(3.55f, .26f, 3.3f)) - .3f : skull(rotY(p - V(3.55f, .26f, 3.3f), .6f)), M + BONEM); }
    if (VIS == 4) return h; }
  if (VIS & 1) { float an, a = crater(p, an); int pt;
    { float al, nt = notch(p, al), back = fmaxf(0, -a - 2.2f), ry = rimY(an) - .62f * back * ss(0, 3, back); if (a > 1.6f) put(h, a - 1.15f, EARTH); else { v3 q = V(an * CR, p.y, 0); bool cut = nt < .8f && a < .6f; if (cut) q = p; float top = wallTop(an), st = p.y - top; int id = EARTH;
        float o = .20f * ns(q * .8f) + .10f * ns(q * 2.3f) + (PX < .05f ? facets(q + V(0, 0, 3), .62f, .16f) + .022f * ns(q * 9.f) : 0) - .10f * ss(.0f, .7f, st) + .34f * ss(ry - .60f, ry - .12f, p.y);   // clods and frost-split earth; the turf leans out over its own hollow
        Vo v = voro(q * V(1.15f, 1.6f, 1.15f)); if (v.r > .80f && st > .2f) { o += .20f * ss(.02f, .30f, v.b - v.a); if (v.b - v.a > .05f) id = WALLS; }   // cairn stones still held in it
        if (st < .12f && !cut) { Block b = dry(an * CR, p.y, 4); float os = .16f + b.out * 1.9f + .11f * p.y + .05f * ns(q * 1.3f) - .5f * ss(-.10f, .12f, st + .16f * (b.h - .5f)); if (os > o - .02f) { o = os; id = WALLS; } }   // the corbelled drystone of the chamber, each course a little further in
        float th = smax(a - o, p.y - ry - .10f * ns(V(an * 30, 1, 1)), .08f); if (nt < 1.6f && p.y > -.3f) th = smax(th, -(nt + .30f * ns(p * .8f) + (PX < .05f ? facets(p, .7f, .22f) : 0)), .10f); if (id != WALLS && p.y > ry - .30f) id = TURF; put(h, th * .52f, id); }
      // the side chamber: a low door of three stones in the drystone, and nothing to be seen in it
      { v3 q = toC(p); float bd = box(q - V(0, 1.1f, 0), V(1.5f, 1.5f, .8f)); if (bd > .4f) put(h, bd, STONE); else { float d = slab(q - V(-.78f, -.1f, -.10f), V(.26f, .98f, .22f), 21); d = fminf(d, slab(q - V(.80f, -.1f, -.06f), V(.28f, .94f, .22f), 23)); d = fminf(d, box(rotZ(q - V(.02f, 1.94f, -.12f), .035f), V(1.30f, .19f, .30f), .06f) + .03f * ns(q * 2.f) + .012f * ns(q * 7.f)); put(h, d * .8f, STONE); put(h, box(q - V(0, .85f, .16f), V(.62f, .95f, .22f)), DARKC); put(h, (box(q - V(0, 2.16f, -.12f), V(1.2f, .06f, .24f), .06f) - .05f * ns(q * V(2, 1, 3))) * .8f, SNOW); } }
      // the passage stones, in pairs going out to the light; the last lintel is down
      { static const float P[][5] = {{10.6f, -1, 1.18f, .02f, 31}, {10.8f, 1, 1.05f, -.05f, 32}, {12.5f, -1, 1.02f, .10f, 33}, {12.7f, 1, 1.12f, .03f, 34}, {14.6f, 1, .95f, -.12f, 35}, {14.4f, -1, .80f, .20f, 36}}; for (auto &k : P) { v3 c = V(CX0 + sinf(NA) * k[0] + cosf(NA) * k[1] * 1.42f, -.12f, CZ0 + cosf(NA) * k[0] - sinf(NA) * k[1] * 1.42f); v3 q = p - c; float b = len2(q.x, q.z) - .9f; if (b > .4f || q.y > 3) { put(h, fmaxf(b, q.y - 2.8f), STONE); continue; } put(h, slab(rotZ(rotY(q, -NA + 1.45f), k[3]), V(.50f, k[2], .19f), (int)k[4]) * .8f, STONE); } }
      // on the rim: a dead thorn, and the poles they set up with the horses' heads
      put(h, treeD(p, RT), ROOTM); { static const float K[][4] = {{-.12f, 1.9f, .10f, 1}, {.16f, 1.45f, -.16f, 2}, {.37f, 2.1f, .05f, 3}, {1.02f, 1.7f, -.12f, 4}}; for (auto &k : K) { v3 f = V(CX0 + sinf(k[0]) * (CR + .75f), rimY(k[0]) - .4f, CZ0 + cosf(k[0]) * (CR + .75f)), t = f + V(k[2] * k[1] * 1.5f, k[1] + .4f, -.15f); if (cone(p, f, t, .9f, .9f) > 0) { put(h, cone(p, f, t, .5f, .5f), POLEM); continue; } put(h, cone(p, f, t, .050f, .034f) - .008f * ns(p * V(9, 3, 9)), POLEM); v3 q = rotZ(rotY(p - t, k[3] * 1.9f), -.5f); float d = smin(ell(q, V(.17f, .13f, .11f)), cone(q, V(.10f, -.02f, 0), V(.46f, -.10f, 0), .085f, .050f), .06f); for (float s_ : {-1.f, 1.f}) { d = smax(d, -ell(q - V(.12f, .035f, s_ * .095f), V(.045f, .032f, .035f)), .01f); d = fminf(d, cone(q, V(-.10f, .10f, s_ * .05f), V(-.17f, .21f, s_ * .07f), .022f, .006f)); } d = fminf(d, cone(q, V(.0f, -.11f, 0), V(.38f, -.20f, 0), .035f, .022f)); put(h, d * .85f, BONEM); float fd; v3 c = p - t + V(0, .16f, 0); put(h, hanging(rotY(c, .3f), .10f, .45f + .3f * h1((int)k[3], 5), .05f, .6f, k[3], fd), CLOTHC); } }
      if (p.y > 2.5f && a < 1.6f && a > -.5f) { float s = an * CR; v3 q = V(s, p.y, a - .36f); int k0 = (int)floorf(s / .34f); float d = 9; for (int o = -1; o < 2; o++) { int i = k0 + o; if (h1(i, 3) < .3f) continue; float yy = rimY(i * .34f / CR) - .28f, l = .35f + 1.25f * h1(i, 4), u = clampf(yy - p.y, 0, l); if (yy < 3.2f || fabsf(i * .34f / CR - NA) < .24f) continue; v3 c = V((i + .5f) * .34f + .10f * sinf(u * 5 + i) * u, yy - u, .10f * sinf(u * 4 + i * 2) * u); d = fminf(d, len(q - c) - .022f * (1.1f - u / l)); } put(h, d * .65f, ROOTM); } else put(h, fmaxf(2.7f - p.y, a - 1.3f) < .25f ? .25f : fmaxf(2.7f - p.y, a - 1.3f), ROOTM); }
    if (p.z > 24) return h;
    // the ring
    for (auto &s : SB) { float b = len2(p.x - s[0], p.z - s[1]) - 1.05f; if (b > .4f || p.y > 3.6f) { put(h, fmaxf(b, p.y - 3.2f), STONE); continue; } v3 q = p - V(s[0], -.1f, s[1]); q = rotZ(rotY(q, s[5]), s[6]); put(h, slab(q, V(s[2], s[3], s[4]), (int)s[7]) * .78f, STONE); }
    // a capstone down against two of them
    { v3 q = p - V(-3.98f, 1.02f, 14.42f); q = rotX(rotZ(rotY(q, -.10f), -.50f), -.24f); put(h, (box(q, V(1.45f, .19f, .55f), .07f) + .05f * ns(q * 1.8f) + .015f * ns(q * 6.f)) * .8f, STONE); }
    // the king's place: two great stones and the lintel lying square on both
    { v3 q = p - V(4.05f, 0, 12.5f); q = rotY(q, -.26f); float bd = box(q - V(0, 1.9f, 0), V(2.6f, 2.2f, .9f)); if (bd > .4f) put(h, bd, STONE); else { float d = box(q - V(-1.62f, 1.5f, 0), V(.46f, 1.62f, .34f), .06f) + .04f * ns(q * 1.7f) + .012f * ns(q * 6.f); d = fminf(d, box(q - V(1.62f, 1.5f, 0), V(.48f, 1.62f, .34f), .06f) + .04f * ns(q * 1.7f + V(5, 0, 0)) + .012f * ns(q * 6.f)); d = fminf(d, box(q - V(.02f, 3.38f, 0), V(2.45f, .27f, .42f), .07f) + .04f * ns(q * V(1, 2, 2)) + .012f * ns(q * 6.f)); put(h, d * .8f, STONE); put(h, slab(q - V(0, -.1f, .62f), V(1.05f, 1.15f, .16f), 12) * .8f, STONE); put(h, icicles(q, V(-1.1f, 3.12f, -.36f), V(1.2f, 3.12f, -.36f), .12f, .42f, 5), ICE); put(h, (box(q - V(0, 3.68f, 0), V(2.35f, .07f, .36f), .06f) - .05f * ns(q * V(2, 1, 3))) * .8f, SNOW); } }
    // the household along the left, on a bench of stones against the earth
    for (int i = 0; i < 6; i++) { float a0 = -1.30f + .125f * i; v3 c = V(CX0 + sinf(a0) * (CR - 1.35f), .48f, CZ0 + cosf(a0) * (CR - 1.35f)); v3 q = p - c; if (len2(q.x, q.z) > 1.3f) { put(h, len2(q.x, q.z) - .95f, CLOTHC); continue; } q = rotY(q, -a0); put(h, box(q - V(0, -.27f, .05f), V(.46f, .24f, .30f), .05f) + .02f * ns(q * 4.f), STONE); int p2; float d = sitter(q, i + 11, p2); put(h, d, p2 == 0 ? CLOTHC : p2 == 1 ? SKINM : HAIR); float lg = 9; for (float s : {-1.f, 1.f}) lg = fminf(lg, smin(cone(q, V(s * .11f, .02f, -.08f), V(s * .13f, -.02f, -.48f), .10f, .08f), cone(q, V(s * .13f, -.02f, -.48f), V(s * .13f, -.44f, -.44f), .078f, .055f), .04f)); lg = smin(lg, box(q - V(0, -.10f, -.30f), V(.19f, .10f, .20f), .06f), .06f); put(h, lg - .010f * ns(q * V(20, 5, 9)), CLOTHC); }
    // floor: flags under blown snow
    if (p.y > .9f) put(h, p.y - .5f, FLOOR); else { Block f = paving(p.x, p.z, .95f, 1.3f, 1.f, 6); float sn = drift(p.x, p.z, p.y, {.6f, -.8f}, .22f, 5) * .9f - .115f + .32f * ss(1.8f, .2f, a) + .02f * ns(V(p.x * 2.4f, 3, p.z * 2)); for (auto &s : SB) sn += banked(p.x, p.z, V(s[0] + .3f, 0, s[1] - .4f), 1.2f, .15f); put(h, (p.y - fmaxf(f.out, sn)) * .7f, sn > f.out ? SNOW : FLOOR); }
    { static const float C[][3] = {{-7.4f, 10.4f, .32f}, {7.8f, 12.8f, .36f}, {3.3f, 14.9f, .24f}}; for (auto &c : C) { float d = caps(p - V(c[0], .05f, c[1]), c[2], (int)(c[0] * 3 + c[1]), pt); put(h, d, pt ? CAPT : CAPM); } } }
  if (VIS & 2) { const int M = 1000; float al; int pt; (void)pt;
    // the goods: two chests, shields leaned on the slabs, a sheaf of spears, the cauldron, a dish or two
    { static const float B[][5] = {{-1.55f, 12.9f, .52f, .15f, 1}, {2.0f, 12.2f, .46f, -.4f, 2}, {6.6f, 11.1f, .5f, .5f, 3}}; for (auto &b : B) { v3 q = rotY(p - V(b[0], .02f, b[1]), b[3]); if (len(q) > 1.4f) { put(h, len(q) - 1.f, M + WOODM); continue; } float w = b[2]; float d = box(q - V(0, .24f, 0), V(w, .22f, .27f), .015f); v3 l = q - V(0, .46f, 0); if (b[4] == 2) l = rotX(l - V(0, 0, .27f), -.9f) + V(0, 0, .27f); float ld = fmaxf(len2(l.y + .10f, l.z) - .29f, fmaxf(fabsf(l.x) - w - .01f, -l.y)); d = fminf(d, ld); put(h, d * .9f, M + WOODM); float ir = 9; for (float x : {-.6f, .0f, .6f}) { float xx = fabsf(q.x - x * w * 1.35f) - .028f; ir = fminf(ir, fmaxf(fminf(box(q - V(0, .24f, 0), V(9, .232f, .282f), .015f), ld - .010f), xx)); } put(h, ir * .9f, M + IRON); } }
    { static const float S[][5] = {{-1.95f, .58f, 15.05f, .52f, .1f}, {1.55f, .56f, 15.2f, .50f, -.15f}, {3.0f, .52f, 13.75f, .47f, -.25f}}; for (auto &b : S) { v3 q = p - V(b[0], b[1], b[2]); q = rotX(rotY(q, b[4]), .26f); if (len(q) > 1.1f) { put(h, len(q) - .8f, M + SHIELD); continue; } float r = len2(q.x, q.y); put(h, fmaxf(fabsf(q.z - .22f * r * r) - .020f, r - b[3]) * .85f, M + SHIELD); put(h, len2(r - b[3], q.z - .22f * b[3] * b[3]) - .022f, M + IRON); put(h, ell(q, V(.10f, .10f, .075f)), M + IRON); } }
    { for (int i = 0; i < 6; i++) { float t = i / 5.f - .5f; v3 a = V(.0f + .32f * t, 0, 13.0f + .12f * (i & 1)), b = V(-.28f + 1.1f * t, 2.35f + .25f * h1(i, 3), 15.0f); if (cone(p, a, b, .3f, .3f) > .3f) { put(h, cone(p, a, b, .3f, .3f), M + WOODM); continue; } put(h, cone(p, a, b, .021f, .017f), M + WOODM); v3 d = nrm(b - a), q = p - b; float y = dot(q, d); v3 r = q - d * y; put(h, fmaxf(fabsf(r.x) + .30f * fabsf(y - .11f) - .050f, fmaxf(fabsf(r.z) - .010f, fabsf(y - .13f) - .16f)) * .8f, M + IRON); } }
    { v3 q = p - V(.62f, .36f, 11.9f); if (len(q) > .9f) put(h, len(q) - .6f, M + IRON); else { q = rotZ(q, -.18f); float o = ell(q, V(.40f, .36f, .40f)); float d = fmaxf(fmaxf(o, -.022f - o), q.y - .16f); d = fminf(d, len2(len2(q.x, q.z) - .37f, q.y - .16f) - .022f); for (float s : {-1.f, 1.f}) d = fminf(d, len2(len2(q.x - s * .40f, q.y - .19f) - .07f, q.z) - .013f); put(h, d * .85f, M + IRON); } }
    { static const float D[][3] = {{-.35f, 10.6f, .24f}, {1.5f, 10.4f, .19f}, {-2.3f, 11.6f, .17f}}; for (auto &b : D) { v3 q = p - V(b[0], .09f, b[1]); q = rotZ(rotX(q, .3f), .2f); if (len(q) > .7f) { put(h, len(q) - .45f, M + SILVER); continue; } float r = len2(q.x, q.z); put(h, fmaxf(fabsf(q.y - .35f * r * r) - .011f, r - b[2]) * .8f, M + SILVER); } } (void)al;
  }
  return h; }
static float shaftat(v3 p) { return .55f + .5f * fbm(V(p.x * .5f, p.y * .9f, p.z * .4f), 3); }
static const Lamp LAMPS[] = {
  {{-6.6f, 1.8f, 16.6f}, {.80f, .88f, .90f}, 2.6f, 9, 1},                        // the notch, and what the snow under it gives back
  {{5.4f, 1.2f, 9.8f}, {1.f, .86f, .62f}, 1.7f, 8, 1},
  {{0, 15.f, 6.f}, {.42f, .54f, .66f}, 2.5f, 40, 0},                              // the sky over the crater
};
#define NLAMP 3
static const v3 WD = {-.5f, .4f, -.2f};
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p;
  switch (s.id) {
    case SKY_ID: { v3 d = -s.v; float el = d.y / len2(d.x, d.z), az = d.x / d.z, sx = az + .525f, sy = el - .155f, sd = len2(sx, sy * 1.2f); float n = fbm(V(az * 1.7f + .5f * el, el * 7.f, 2), 4), m = fbm(V(az * .7f, el * 3.f, 7), 3); v3 c = mix3(hex(0x5f7078), hex(0x141d27), ss(.0f, .46f, el)); float dw = expf(-sq((az + 1.05f) / .85f)); c = mix3(c, hex(0xe2b680), .85f * dw * ss(.30f, .0f, el)); float cl = ss(-.10f, .26f, n + .45f * m), lo = ss(.05f, .22f, n + .45f * m) - ss(.18f, .42f, n + .45f * m); v3 cc = mix3(hex(0x46525a), hex(0x161e27), ss(.05f, .5f, el)); cc = mix3(cc, hex(0xc48c5a), .55f * lo * (.35f + .65f * dw) * ss(.62f, .15f, el)); c = mix3(c, cc, .85f * cl); (void)sd; (void)sx; (void)sy; s.al = c; s.sky = 1; break; }
    case EARTH: case TURF: { float an, a = crater(p, an); (void)a; v3 q = V(an * CR, p.y, 0); if (id0 >= 2000) q = p; float ly = p.y * 1.6f + .3f * ns(q * .5f); float lay = p.y * 2.3f + .5f * ns(q * .7f) + .12f * ns(q * 3.f); s.al = mix3(hex(0x2c241d), hex(0x63523f), .5f + .5f * fbm(q * 2.f, 3) + .45f * (h1((int)floorf(lay), 3) - .5f)); s.al = mix3(s.al, hex(0x1c1815), .5f * ss(.72f, .9f, h1((int)floorf(lay), 8))); Vo gv = voro(q * 7.f); if (gv.r > .86f && gv.a < .30f) s.al = mix3(s.al, hex(0x8a8474), .8f); s.ln = .40f * ss(.05f, .012f, fabsf(fr(lay) - .02f)) * ss(-.1f, .3f, ns(q * 1.4f)); (void)ly; if (s.id == TURF) { s.al = mix3(hex(0x3c3e2c), hex(0x6e6a4c), .5f + .5f * ns(p * 6.f)); float f = fr(an * CR * 7 + ns(p * 3.f)); s.ln = .5f * ss(.14f, .05f, fminf(f, 1 - f)); if (s.n.y > .25f) { snowSurf(s); } } mould(s, .45f); rimed(s, .30f, WD); break; }
    case WALLS: { float an, a = crater(p, an); (void)a; Block b = dry(an * CR, p.y, 4); bool in = p.y > wallTop(an) + .10f; if (in) b = Block{0, 9, h1((int)(an * 9), (int)(p.y * 3)), .4f, 0, 0}; stoneSurf(s, b, p, hex(0x474b48), hex(0x7e8078), hex(0x6c5e48), .8f, 0, -9); s.al = mix3(s.al, hex(0x3c3226), .5f * ss(.0f, .4f, ns(V(p.x * 1.9f, p.y * .5f, p.z * 1.9f)))); mould(s, .5f); rimed(s, .34f, WD); break; }
    case DARKC: s.al = hex(0x06080a); s.wet = 0; break;
    case POLEM: oldWood(s, p.y, p.x + p.z, 4, hex(0x2c2822), hex(0x5e5444)); break;
    case STONE: { float cut = 9; if (id0 >= 2000) { v3 q = p - V(-3.42f, -.1f, 3.6f); q = rotZ(rotY(q, -.12f), .02f); if (q.z < 0) cut = carved(q.x, q.y, .46f, 3.3f, 1); } else { bool hit = false; for (auto &k : SB) { v3 q = p - V(k[0], -.1f, k[1]); q = rotZ(rotY(q, k[5]), k[6]); if (fabsf(q.x) < k[2] + .1f && fabsf(q.z) < k[4] + .12f && q.y < k[3] * 2 + .1f) { { static const int KD[9] = {0, 3, 2, 0, 1, 3, 0, 4, 2}; cut = carved(q.x, q.y, k[2] * .92f, k[3] * 1.8f, KD[(int)k[7]]); } hit = true; break; } } if (!hit) { v3 q = p - V(4.05f, 0, 12.5f); q = rotY(q, -.26f); if (fabsf(q.x) < 2.6f && fabsf(q.z) < .5f) { if (q.y > 3.1f) { float g; float o = interlace(q.y - 3.38f, q.x, .46f, 1.f, g); (void)o; cut = fabsf(q.x) < 2.2f && fabsf(q.y - 3.38f) < .2f ? g : 9; } else cut = serpent(fabsf(q.x) - 1.62f, q.y, .42f, 3.0f, 7); } else if (fabsf(q.x) < 1.1f && fabsf(q.z - .62f) < .3f) cut = serpent(q.x, q.y, .95f, 2.2f, 5); } } barrowStone(s, p, cut); mould(s, .65f * ss(2.4f, .2f, p.y)); rimed(s, .48f, WD); break; }
    case FLOOR: stoneSurf(s, paving(p.x, p.z, .95f, 1.3f, 1.f, 6), p, hex(0x474b48), hex(0x767c76), hex(0x605a4c), -9, 0, -9); mould(s, .5f); rimed(s, .45f, WD); s.wet = .4f; break;
    case SNOW: snowSurf(s); break;
    case ROOTM: s.al = mix3(hex(0x54493a), hex(0x8c7e66), .5f + .5f * ns(p * V(20, 4, 20))); rimed(s, .35f, WD); break;
    case CLOTHC: { float a0 = atan2f(p.x - CX0, p.z - CZ0); int i = (int)roundf((a0 + 1.30f) / .125f); static const uint32_t C[] = {0x5e7076, 0x74705a, 0x66605a, 0x5c6a58, 0x7a6e60, 0x58666e}; s.al = hex(C[((i % 6) + 6) % 6]) * (.85f + .4f * fbm(p * 5.f, 3)); mould(s, .8f); rimed(s, .5f, WD); break; }
    case SKINM: s.al = mix3(hex(0x7f8878), hex(0xb0b5a0), .5f + .5f * ns(p * 9.f)); mould(s, .5f); rimed(s, .4f, WD); break;
    case HAIR: s.al = hex(0x6a685c); rimed(s, .5f, WD); break;
    case WOODM: oldWood(s, p.x + p.y, p.y * .6f + p.z, 4, hex(0x383027), hex(0x72644e)); mould(s, .4f); rimed(s, .4f, WD); break;
    case IRON: blackIron(s, .95f); rimed(s, .3f, WD); break;
    case SILVER: s.al = mix3(hex(0x4a4e50), hex(0xa4aaa8), ss(-.3f, .4f, ns(p * 7.f))); s.wet = 1; s.gl = 30; break;
    case SHIELD: { s.al = mix3(hex(0x6a5e4a), hex(0x8e8068), .5f + .5f * ns(p * 5.f)); float bx = p.x < 0 ? -1.95f : p.z < 14.5f ? 3.0f : 1.55f, by = p.x < 0 ? .58f : p.z < 14.5f ? .52f : .56f; float a = atan2f(p.y - by, p.x - bx); float w = fr(a * 4 / 6.283f + .6f * len2(p.x - bx, p.y - by)); if (w < .5f) s.al = hex(0x4a5c60) * (1 + .2f * ns(p * 9.f)); s.ln = .4f * ss(.03f, .01f, fminf(fabsf(w - .5f), fminf(w, 1 - w))); rimed(s, .4f, WD); break; }
    case ICE: icicleSurf(s); break;
    case CAPM: s.al = hex(0xb6b096); break; case CAPT: s.al = mix3(hex(0x6e7458), hex(0xbaba96), .5f + .5f * ns(p * 24.f)); break;
    case BONEM: boneSurf(s, .75f); rimed(s, .3f, WD); break;
  }
  s.id = id0; }
#include "main.h"
