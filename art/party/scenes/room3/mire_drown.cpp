// World II, the Rotmire: THE DROWNING MERE. Rebuilt in real space, 2026-12-23, from its description.
// Where the fen folk gave their offerings, long before the stilts. A dead alder carr stands to its knees in black water that does not move, and
// stands again upside down beneath it. A cold moon in thin mist lays one path of light over the mere to our feet, where the old hurdle trackway
// runs out just at the skin of the water. Posts stand in the water with braided cord and weighted bundles on them; from the crooked tree in the
// moon's way a stone hangs on its rope, holed, turning a little, a hand above the water.
#include "mire_things.h"
enum { HURD = 1, WATER, TREEM, OAKM, ROPEM, STONEM, BUND, REED, HEAD, SKYM, CAP, LAND, MOSS, SKIN };
#define WATER_ID 2
#define SKY_ID 10
#define NEARZ 2.6f
#define MIDRECT 0, 0, 0, 0
#define FARZ 140.f
#define STEP .60f
#define SUN_DIR V(-.262f, .245f, 1)
#define SUN_TOP 6.f
#define SUN_SOFT 14.f
#define GBOX -15.f, 15.f, -.5f, 6.8f, 2.8f, 27.f
#define GCELL .09f
#define VOLUME 1
#define VOL_Z0 9.f
#define VOL_Z1 90.f
#define VOL_N 44
static const float MAZ = -.262f, MEL = .222f;                                         // where the moon stands
static std::vector<Tree> TR; static Tree TF; static v3 HUNG;
static void setup() { static const float A[][5] = {{-2.75f, 13.6f, 5.0f, .27f, .34f}, {-6.9f, 12.6f, 4.2f, .21f, -.20f}, {-7.6f, 13.0f, 3.4f, .15f, .28f}, {4.9f, 13.2f, 4.6f, .22f, .22f}, {4.4f, 13.6f, 3.6f, .16f, -.30f}, {8.4f, 11.8f, 4.9f, .24f, -.24f}, {-11.2f, 15.2f, 4.6f, .22f, .15f}, {1.4f, 20.f, 4.2f, .19f, -.12f}, {-5.2f, 21.f, 4.0f, .18f, .22f}, {9.8f, 20.f, 4.8f, .2f, .1f}, {-12.f, 24.f, 5.f, .22f, -.1f}, {13.f, 16.f, 4.8f, .22f, -.15f}, {5.f, 25.f, 4.4f, .2f, .2f}}; int i = 0; for (auto &a : A) { TR.push_back(tree(V(a[0], -.3f, a[1]), a[2], a[3], a[4], 31 + 17 * i)); i++; } TF = tree(V(3.95f, -.4f, 3.9f), 3.9f, .19f, -.12f, 77);
  // the limb the stone hangs from: the lowest, longest point of the crooked tree toward us and the right
  float b = -9; for (auto &s : TR[0].s) { float k = s.b.x * 1.0f - fabsf(s.b.y - 3.1f) * 1.4f + (s.rb > .02f ? .6f : 0); if (s.b.y > 2.3f && k > b) { b = k; HUNG = s.b; } } }
static float hurdle(v3 p) { float z = p.z, c = .3f + .5f * sinf(z * .22f), w = 4.6f - .34f * fmaxf(0, z - 7.f); (void)c; float x = p.x - .5f - .25f * sinf(z * .6f); float u = x / .115f; int i = (int)floorf(u); float f = (u - i - .5f) * .115f; float ph = (i & 1) ? 1 : -1, stake = z / .62f + .15f * ns(V(x * .5f, 1, 1)); float y = .026f + .020f * ph * cosf(stake * 3.14159f) + .030f * ns(V(x * .5f, 2, z * .5f)) + .020f * (h1(i, 3) - .5f) - .16f * ss(.34f, .62f, ns(V(x * .45f, 6, z * .7f)) + .12f * h1(i, 8)) - .2f * ss(.90f, .97f, fr(z * .19f + h1(i, 5))) - .5f * ss(w - .3f, w + .4f, fabsf(x) + .4f * ns(V(x, 1, z * 2))) - .4f * ss(11.2f, 11.8f, z); float d = len2(f, p.y - y) - .040f - .012f * h1(i, 6) - .006f * ns(V(x * 9, i, z * 5)); float sz = (fr(z / .62f + .15f * ns(V(x * .5f, 1, 1))) - .5f) * .62f; d = fminf(d, fmaxf(len2(sz, p.y - y) - .030f, fabsf(x) - w + .1f)); float bed = p.y - y + .045f - .02f * ns(V(x * 7, 1, z * 3)); return fminf(d, bed) * .7f; }   // rods woven over cross sails, brushwood packed under them
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; int pt;   // left, an offering post with cords and bundles, a bank with bulrushes. Right, the foot of an alder close to us
    put(h, pile(p, V(-3.35f, -.6f, 3.9f), V(-3.45f, 2.25f, 3.9f), .15f, .2f, 5), M + OAKM); for (int i = 0; i < 4; i++) put(h, len2(len2((p.x + 3.43f), (p.z - 3.9f)) - .160f, p.y - 1.72f + .05f * i - .03f * sinf(p.x * 11 + i)) - .022f, M + ROPEM); put(h, rope(p, V(-3.30f, 1.66f, 3.78f), V(-3.12f, 1.12f, 3.72f), .014f, .04f), M + ROPEM); put(h, bundle(p - V(-3.12f, 1.12f, 3.72f), .34f, 3), M + BUND); put(h, rope(p, V(-3.46f, 1.62f, 3.76f), V(-3.52f, .92f, 3.70f), .012f, 0), M + ROPEM); put(h, bundle(p - V(-3.52f, .92f, 3.70f), .26f, 6), M + BUND); put(h, shelf(p - V(-3.42f, .62f, 3.76f), .13f, 3, 5), M + CAP);
    { v3 q = p - V(-4.1f, -.35f, 3.5f); float d = ell(q, V(1.25f, .52f, .7f)) - .07f * ns(q * 2.5f) - .03f * ns(q * 7.f) - .010f * ns(q * 21.f); put(h, d * .7f, M + MOSS); float r = reeds(p - V(-3.0f, -.2f, 3.35f), .35f, 1.05f, 12, 3, .45f, pt); put(h, r, M + (pt ? HEAD : REED)); r = reeds(p - V(3.1f, -.3f, 3.35f), .35f, 1.3f, 13, 11, .4f, pt); put(h, r, M + (pt ? HEAD : REED)); }
    put(h, treeD(p, TF), M + TREEM); for (int i = 0; i < 5; i++) { float g = 1.7f + i * .75f; put(h, cone(p, V(3.95f + cosf(g) * .1f, .35f, 3.9f + sinf(g) * .1f), V(3.95f + cosf(g) * (.7f + .2f * h1(i, 3)), -.25f, 3.9f - fabsf(sinf(g)) * .5f), .11f, .05f), M + TREEM); } put(h, shelf(p - V(3.86f, 1.05f, 3.70f), .15f, 3, 15), M + CAP);
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.y > .5f) put(h, p.y - .2f, WATER); else { put(h, p.y - (PX < .05f ? .0007f * ns(V(p.x * 1.5f, 0, p.z * 3)) : 0), WATER); if (p.z < 12.6f) put(h, hurdle(p), HURD); }
    // stakes of the hurdle still standing out of the water
    for (int i = 0; i < 12; i++) { float s = i & 1 ? 1.f : -1.f, z = 7.2f + .85f * (i / 2) + .3f * h1(i, 2), x = .5f + s * (4.5f - .34f * (z - 7)) + .3f * (h1(i, 3) - .5f); if (len2(p.x - x, p.z - z) > .6f) { put(h, len2(p.x - x, p.z - z) - .4f, OAKM); continue; } put(h, pile(p, V(x, -.5f, z), V(x + .12f * (h1(i, 4) - .5f), .22f + .55f * h1(i, 5), z), .045f, .06f, i), OAKM); }
    for (auto &t : TR) put(h, treeD(p, t), TREEM);
    // the knees of roots they stand on
    { static const float A[][2] = {{-2.75f, 13.6f}, {-6.9f, 12.6f}, {4.9f, 13.2f}, {8.4f, 11.8f}}; int k = 0; for (auto &a : A) { v3 q = p - V(a[0], 0, a[1]); k++; if (len(q) > 1.5f) { put(h, len(q) - 1.1f, TREEM); continue; } float d = 9; for (int i = 0; i < 7; i++) { float g = i * .9f + k; v3 m = V(cosf(g) * .34f, .30f + .12f * h1(i, k), sinf(g) * .34f); d = smin(d, fminf(cone(q, V(cosf(g) * .1f, .75f, sinf(g) * .1f), m, .10f, .07f), cone(q, m, V(cosf(g) * (.6f + .3f * h1(i, k, 2)), -.25f, sinf(g) * .7f), .07f, .035f)), .07f); } put(h, d * .85f, TREEM); } }
    // the far rim of the mere: more of the drowned wood, thin in the mist
    if (p.z > 28) { float x = p.x, z = p.z; float cl = 3.1f, cz = 4.5f; int ix = (int)floorf(x / cl), iz = (int)floorf((z - 28) / cz); float d = 9; for (int a = -1; a < 2; a++) { int i = ix + a; float cx = (i + .2f + .6f * h1(i, iz, 1)) * cl, c2 = 28 + (iz + .3f + .4f * h1(i, iz, 2)) * cz, ln = (h1(i, iz, 3) - .5f) * .5f, hh = 3.2f + 2.6f * h1(i, iz, 4), y = p.y; v3 q = V(x - cx - ln * y - .15f * sinf(y * 1.7f + i), y, z - c2); float r = .15f * (1.1f - sat(y / hh)); d = fminf(d, fmaxf(len2(q.x, q.z) - r, y - hh)); for (int b = 0; b < 3; b++) { float y0 = hh * (.45f + .17f * b), s = b & 1 ? 1.f : -1.f; d = fminf(d, cone(q, V(0, y0, 0), V(s * (.9f - .2f * b), y0 + .9f, .1f), .06f, .015f)); } } put(h, fmaxf(fminf(d * .8f, 1.0f), 28.4f - z), TREEM); if (z > 62) put(h, fmaxf((p.y - 1.9f - 1.6f * ns(V(x * .09f, 1, 3)) - .7f * ns(V(x * .6f, 1, 5))) * .5f, 85 - z), LAND); } else put(h, 29.f - p.z, TREEM); }
  if (VIS & 1) { const int M = 0; int pt;   // in the far layer, or the water would not mirror them
    // offering posts out in the water, no two alike
    { static const float O[][5] = {{-4.6f, 11.6f, 1.75f, .11f, 1}, {3.05f, 10.8f, 1.35f, .10f, 2}, {6.5f, 12.6f, 2.35f, .13f, 3}, {.55f, 15.6f, 1.9f, .11f, 4}}; for (auto &o : O) { v3 q = p - V(o[0], 0, o[1]); int k = (int)o[4]; if (len2(q.x, q.z) > .9f) { put(h, fmaxf(len2(q.x, q.z) - .6f, p.y - o[2] - .2f), M + OAKM); continue; } float ln = .10f * (h1(k, 9) - .5f); put(h, pile(q, V(0, -.6f, 0), V(ln, o[2], 0), o[3], k == 1 ? .25f : 0, k + 40), M + OAKM); int n = 2 + k % 3; for (int i = 0; i < n; i++) put(h, len2(len2(q.x - ln * .8f, q.z) - o[3] - .012f, p.y - o[2] * .78f + .055f * i - .03f * sinf(p.x * 13 + i)) - .018f, M + ROPEM); if (k != 4) { float a = k * 1.3f; v3 t = V(ln + sinf(a) * (o[3] + .03f), o[2] * .74f, -o[3] - .05f), b = t + V(.03f, -.30f - .12f * (k % 3), -.02f); put(h, rope(q, t, b, .011f, 0), M + ROPEM); put(h, bundle(q - b, .22f + .05f * (k % 3), k), M + BUND); } } }
    // the drowning stone on its rope, and a bundle low in the water by the track
    { v3 q = p - V(HUNG.x, .62f, HUNG.z); put(h, rope(p, HUNG + V(0, .02f, 0), V(HUNG.x, .92f, HUNG.z), .020f, 0), M + ROPEM); if (len(q) > .8f) put(h, len(q) - .5f, M + STONEM); else { v3 k = rotY(q, .55f); float r = len2(k.x * 1.05f, k.y), a = atan2f(k.y, k.x); float d = fmaxf(r - .30f - .02f * sinf(a * 3 + 1) - .02f * ns(k * 6.f), fabsf(k.z) - .085f); d = smax(d, -(len2(k.x, k.y - .17f) - .045f), .02f); put(h, (d + .008f * ns(k * 16.f)) * .85f, M + STONEM); put(h, len2(len2(k.y - .24f, k.z) - .10f, k.x) - .020f, M + ROPEM); } }
    { v3 q = rotY(p - V(-1.9f, .02f, 9.5f), .4f); if (len(q) < 1.2f) { float d = ell(q, V(.44f, .12f, .18f)); d = smin(d, ell(q - V(.56f, .01f, 0), V(.12f, .09f, .095f)), .06f); for (float x : {-.25f, .05f, .30f}) d = fminf(d, fabsf(len2(q.y * 1.35f, q.z) - .185f) + fabsf(q.x - x) * .8f - .014f); put(h, (d + .006f * ns(q * 16.f)) * .7f, M + SKIN); } else put(h, len(q) - .9f, M + SKIN); }
    (void)pt; }
  return h; }
static v3 volume(v3 p, float &k) { float n = fbm(V(p.x * .13f, p.y * .9f, p.z * .08f), 4); k = .075f * ss(1.5f, .0f, p.y + .7f * n) * sat(.5f + 1.3f * n) * ss(10, 20, p.z) + .0040f; float g = expf(-sq((p.x / p.z - MAZ) / .30f)); return mix3(V(.10f, .125f, .12f), V(.40f, .48f, .46f), .25f + .75f * g * ss(12, 40, p.z)); }
static const Lamp LAMPS[] = { {{-2.f, 5.f, 3.f}, {.52f, .60f, .60f}, 1.7f, 20, 0}, {{-3.2f, .9f, 9.f}, {.62f, .72f, .70f}, 1.3f, 8, 0}, {{5.f, 4.f, 9.f}, {.48f, .56f, .56f}, 1.5f, 14, 0} };
#define NLAMP 3
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; static const Sky SK = {{.115f, .14f, .135f}, {.030f, .042f, .044f}, {.095f, .115f, .112f}, {.26f, .32f, .30f}, MAZ, .26f, .20f};
  switch (s.id) {
    case SKY_ID: { fenSky(s, SK); v3 d = -s.v; float az = d.x / d.z, el = d.y / d.z; float r = len2(az - MAZ, el - MEL); float veil = .72f + .5f * ns(V(az * 9, el * 30, 3)); s.al = s.al + V(.34f, .40f, .37f) * (expf(-r / .055f) * .8f); if (r < .038f) { float m = ns(V(az * 50, el * 50, 7)) + .5f * ns(V(az * 120, el * 120, 7)); s.al = mix3(s.al, V(.86f, .90f, .82f) * (.92f + .12f * m), sat(veil + .25f) * ss(.038f, .0355f, r)); s.ln = 0; } break; }
    case WATER: s.al = hex(0x0c100f); s.wet = 1; s.gl = 26; break;
    case HURD: { float x = p.x - .5f - .25f * sinf(p.z * .6f); int i = (int)floorf(x / .115f); s.al = mix3(hex(0x2c2a22), hex(0x5c5846), h1(i, 7)) * (1 + .25f * ns(V(p.x * 9, 1, p.z * 2))); float f = fr(x * 60); s.ln = .3f * ss(.2f, .07f, fminf(f, 1 - f)) * (s.px < .015f); s.al = mix3(s.al, hex(0x3e4c2c), .5f * ss(.1f, .5f, ns(V(p.x * .8f, 3, p.z * .8f)))); s.wet = 1; s.gl = 30; break; }
    case TREEM: oakSurf(s, atan2f(s.n.x, s.n.z) * .22f, p.y); s.al = s.al * V(1.25f, 1.28f, 1.2f); if (id0 < 1000) { s.al = mix3(s.al, hex(0x141612), .8f * ss(.42f, .22f, p.y + .06f * ns(p * 4.f))); } s.wet = .7f; break;
    case OAKM: oakSurf(s, atan2f(s.n.x, s.n.z) * .15f, p.y); if (id0 < 1000) s.al = mix3(s.al, s.al * .45f, ss(.35f, .1f, p.y)); s.wet = .7f; break;
    case ROPEM: ropeSurf(s); break; case CAP: shelfSurf(s); break; case MOSS: mossSurf(s); s.al = s.al * .7f; break;
    case STONEM: stoneSurf(s, Block{0, 9, .8f, .3f, 0, 0}, p, hex(0x4e524e), hex(0x868a82), hex(0x62604e), -9, 0, -9); s.wet = .5f; break;
    case BUND: { float a = fr((p.x + p.y) * 30), n = ns(p * 12.f); s.al = mix3(hex(0x3c3022), hex(0x76644a), .5f + .5f * n); s.ln = .3f * ss(.16f, .05f, fminf(a, 1 - a)) * (s.px < .012f); s.wet = .5f; break; }
    case REED: reedSurf(s, 0); break; case HEAD: reedSurf(s, 1); break; case LAND: s.al = hex(0x161c1a); break;
    case SKIN: s.al = mix3(hex(0x3a3020), hex(0x786a4e), .5f + .5f * ns(p * 14.f)); { float a = fr((p.x * .8f + p.z) * 18); s.ln = .35f * ss(.16f, .05f, fminf(a, 1 - a)); } s.wet = .9f; s.gl = 30; break;
  }
  s.id = id0; }
#include "main.h"
