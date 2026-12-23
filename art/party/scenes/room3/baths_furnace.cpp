// World III, the Boiling Baths: THE FURNACE STAIR. Rebuilt in real space, 2026-12-22, from its description.
// Under the steam rooms: the hypocaust. The hot rooms' floor, which is our ceiling, stands on squat stone stacks and low brick arches,
// row behind row, black with a hundred years of soot. A level aisle runs between them to the furnace mouth, where the fire the stokers
// never let down still roars; everything here is lit by it, in long bars of light and the stacks' own shadows. The floor above is cracked:
// steam blows down through it and scalding water drips and stands on the flags. A cauldron lies where its bearer dropped it.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, STACK, ARCH_, CEILG, FLOOR, FURN, BACK, FLAME, COAL, IRON, COPPER, WOOD, CINDER, LIMEC };
#define WATER_ID 2
#define NEARZ 2.6f
#define MIDRECT 470, 300, 960, 415
#define FARZ 26.f
#define STEP .72f
#define SUN_DIR V(0, 1, 0)
#define SUNHIT(p) false
#define SUN_TOP 5.f
#define SUN_SOFT 8.f
#define GBOX -8.6f, 9.6f, -.3f, 3.3f, 2.8f, 16.2f
#define GCELL .055f
#define VOLUME 1
#define VOL_Z0 5.f
#define VOL_Z1 13.f
#define VOL_N 48
static const float CE = 2.62f, FXC = .55f, FZW = 12.9f, FHW = 1.52f, FSP = .92f;
static const float SX[] = {-7.9f, -5.75f, -3.6f, -1.42f, 2.52f, 4.65f, 6.85f, 9.0f}, RW[] = {5.5f, 7.45f, 9.4f, 11.3f};
static void setup() {}
struct SJ { float x, z; int i, j; }; static SJ near(v3 p) { SJ s; s.i = 0; s.j = 0; for (int i = 1; i < 8; i++) if (fabsf(p.x - SX[i]) < fabsf(p.x - SX[s.i])) s.i = i; for (int j = 1; j < 4; j++) if (fabsf(p.z - RW[j]) < fabsf(p.z - RW[s.j])) s.j = j; s.x = SX[s.i] + .16f * (h1(s.i, s.j, 1) - .5f); s.z = RW[s.j] + .16f * (h1(s.i, s.j, 2) - .5f); return s; }
static float stack(v3 p, int seed, float hw, Rel &r) {   // slabs laid one on another, each a little out of true
  float c = p.y / .235f; c += .22f * sinf(c * 1.9f + seed); int k = (int)floorf(c); float f = c - k, e = fminf(f, 1 - f) * .235f, h = h1(k, seed, 1), h2 = h1(k, seed, 2); v3 q = rotY(V(p.x - .05f * (h - .5f), 0, p.z - .05f * (h2 - .5f)), .10f * (h1(k, seed, 3) - .5f)); float w = hw * (.94f + .10f * h1(k, seed, 4)) + .07f * ss(.24f, .2f, p.y); float d = box(V(q.x, 0, q.z), V(w, 9, w), .05f); float chip_ = .035f * ss(.25f, .6f, ns(V(p.x * 5, p.y * 5, p.z * 5 + seed))); d += chip_ + .010f * ns(p * 9.f) - .0f; d += .030f * (1 - ss(.0f, .022f, e)); r = {0, e, h, h2}; return d; }
static bool archAt(v3 p, float &f, float &hw, float &cx, int &i, int &j) { j = 0; for (int k = 1; k < 4; k++) if (fabsf(p.z - RW[k]) < fabsf(p.z - RW[j])) j = k; for (i = 0; i < 7; i++) if (p.x < SX[i + 1]) break; if (i > 6) i = 6; cx = (SX[i] + SX[i + 1]) * .5f; hw = (SX[i + 1] - SX[i]) * .5f - .28f; f = archSeg(p.x - cx, p.y, hw, 1.78f, hw > 1.5f ? .62f : .44f); return true; }
static const float LK[][2] = {{-2.5f, 8.4f}, {3.4f, 6.9f}, {.9f, 10.6f}, {-4.6f, 6.6f}};   // where the floor above is cracked through
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; Rel r;   // the nearest stack, left; right, the coal heap with the stoker's shovel in it
    { float bd = box(V(p.x + 3.55f, 0, p.z - 3.7f), V(.5f, 9, .5f)); if (bd > .3f) put(h, bd - .1f, M + STACK); else put(h, stack(p - V(-3.55f, 0, 3.7f), 77, .42f, r) * .8f, M + STACK); }
    { v3 q = p - V(3.25f, 0, 3.7f); float mh = .52f * expf(-sq(q.x / .75f) - sq(q.z / .6f)); float g; float c = p.y < .9f && len2(q.x, q.z) < 1.8f ? coals(p.x, p.z, .13f, 3, g) : 0; put(h, fmaxf((p.y - mh - c + .03f) * .6f, len2(q.x, q.z) - 1.25f), M + COAL); v3 a = V(2.98f, .28f, 3.62f), b = V(2.72f, 1.62f, 3.80f); put(h, cone(p, a, b, .022f, .019f), M + WOOD); put(h, cone(p, b - V(.08f, .01f, 0), b + V(.08f, .01f, 0), .019f, .019f), M + WOOD); v3 k = p - a + V(0, .10f, 0); k = rotZ(k, -.2f); float sh = fmaxf(box(k, V(.125f, .17f, .012f + .0f * k.x), .008f), -9.f); put(h, sh, M + (k.y < -.10f ? IRON : WOOD)); }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    // ceiling: the slabs of the hot room's floor
    { float d = CE - p.y; if (d > .5f) put(h, d - .2f, CEILG); else { Block b = paving(p.x, p.z, .74f, .80f, .9f, 21); float o = b.out * 1.2f; for (auto &k : LK) o -= .09f * ss(.05f, .0f, fabsf(p.x - k[0] + .16f * ns(V(p.z * 2.3f, 1, k[1])) + .04f * ns(V(p.z * 9, 2, 1)))) * ss(1.0f, .6f, fabsf(p.z - k[1])); put(h, (d - o) * .86f, CEILG); } }
    // stacks and the arches between them, row by row
    { SJ s = near(p); float bd = box(V(p.x - s.x, 0, p.z - s.z), V(.40f, 9, .40f)); if (bd > .35f) put(h, bd - .06f, STACK); else { Rel r; put(h, stack(p - V(s.x, 0, s.z), s.i * 7 + s.j, .33f + .03f * h1(s.i, s.j, 5), r) * .8f, STACK); } }
    { float f, hw, cx; int i, j; archAt(p, f, hw, cx, i, j); float dz = fabsf(p.z - RW[j]) - .25f; float d = smax(dz, -f, .03f); if (d > .3f) put(h, d - .08f, ARCH_); else { float rise = hw > 1.5f ? .62f : .44f, R = (hw * hw + rise * rise) / (2 * rise), an = atan2f(p.x - cx, p.y - (1.78f + rise - R)); bool sf = dz < -.03f; Block b = f < .24f ? voussoir(an * R, sf ? .12f : fmaxf(f, .001f), .24f, 4.6f, .8f, i + j * 5) : ashlar(p.x, p.y, .20f, .42f, .8f, j); put(h, smax(dz - b.out - (f < .24f ? .02f : 0), -f - (sf ? b.out * .4f : 0), .03f) * .85f, ARCH_); } }
    // the far wall and the furnace in it
    { float a = FZW - p.z, x = p.x - FXC, ar = archRound(x, p.y, FHW, FSP); float sd = fminf(p.x + 8.4f, 9.4f - p.x); if (a > .6f && sd > .6f && p.y > .3f) put(h, fminf(a, sd) - .4f, WALL); else { Block b = ashlar(p.x, p.y, .30f, .56f, .85f, 5); float d = fminf(a, sd) - b.out; d = smax(d, -ar, .04f); float ins = fmaxf(ar + .0f, p.z - FZW - 1.75f); d = fmaxf(d, -ins - (ar > .02f ? 9 : 0)); put(h, d * .85f, a < -.12f && ar < .15f ? BACK : WALL); float rg = fmaxf(fmaxf(-ar, ar - .54f), fabsf(a) - .12f); if (rg < .3f) { float an = p.y < FSP ? (x < 0 ? -1.f : 1.f) * (1.5708f + (FSP - p.y) / FHW) : atan2f(x, p.y - FSP); int ring = ar > .27f; Block v = voussoir(an * FHW, fmaxf(ar - .27f * ring, .001f), .27f, 5.2f, .75f, 4 + ring); put(h, (fmaxf(rg, .27f * ring - ar) - v.out + .04f * ring) * .85f, FURN); }
        if (a < 1.2f) { float g, c = coals(p.x, p.z, .17f, 5, g); put(h, fmaxf((p.y - .36f - .16f * expf(-sq(x / .8f)) - c) * .7f, fmaxf(FZW + .12f - p.z, ar)), COAL); put(h, box(p - V(FXC, .20f, FZW + .06f), V(FHW, .20f, .05f), .02f), IRON); float ht, f = fire(p - V(FXC, .46f, FZW + .80f), 1.3f, .4f, 2.0f, 11, 4.2f, ht); f = fminf(f, fire(p - V(FXC, .42f, FZW + .22f), 1.25f, .10f, 1.05f, 10, 9.1f, ht)); put(h, f, FLAME);
          for (float s : {-1.f, 1.f}) { v3 k = p - V(FXC + s * (FHW + .10f), 0, FZW - .16f); k = rotY(k, s * -.32f); k.x *= s; float df = fmaxf(fmaxf(archRound(k.x - .62f, k.y, .60f, FSP + .15f), fabsf(k.z) - .035f), .10f - k.y); for (float y : {.45f, 1.05f}) df = fminf(df, box(k - V(.58f, y, -.045f), V(.56f, .05f, .014f), .005f)); put(h, df * .9f, IRON); } } } }
    // the floor: flags, cinders swept to the sides, scalding water in the hollows
    if (p.y > .5f) put(h, p.y - .28f, FLOOR); else { Block f = paving(p.x, p.z, .84f, 1.05f, .9f, 9); float ax = fabsf(p.x - FXC); float cd = .09f * ss(.2f, .75f, ns(V(p.x * .7f, 5, p.z * .7f)) + .75f * ss(1.7f, 3.2f, ax)) - .05f + .014f * ns(p * 7.f) + (PX < .03f ? .02f * ns(p * 17.f) : 0); float o = f.out - .03f * ss(1.4f, .2f, ax); put(h, (p.y - fmaxf(o, cd)) * .85f, cd > o ? CINDER : FLOOR); put(h, p.y + .046f - (PX < .05f ? .001f * ns(V(p.x * 4, 0, p.z * 6)) : 0), WATER); }
    // scale hung from the cracks
    for (int i = 0; i < 4; i++) { v3 q = V(p.x - LK[i][0], CE - p.y, p.z - LK[i][1]); if (len2(q.x, q.z) > 1.3f) { put(h, len2(q.x, q.z) - .9f, LIMEC); continue; } for (int k = 0; k < 6; k++) { float zz = -.7f + .28f * k, xx = -.16f * ns(V((zz + LK[i][1]) * 2.3f, 1, LK[i][1])), l = .05f + .20f * h1(i, k, 7); put(h, cone(q, V(xx, -.03f, zz), V(xx + .01f, l, zz), .035f, .006f) * .85f, LIMEC); } }
  }
  if (VIS & 2) { const int M = 1000; int pt;
    { v3 q = p - V(-.95f, .42f, 9.3f); float bd = len(q) - .62f; if (bd > .2f) put(h, bd, M + WOOD); else { float d = cask(rotZ(q, 1.5708f), .27f, .325f, .42f, pt); put(h, d * .9f, M + (pt == 1 ? IRON : WOOD)); } }   // the stokers' water
    { v3 q = p - V(1.72f, .36f, 7.7f); float bd = len(q) - .75f; if (bd > .3f) put(h, bd, M + COPPER); else { q = rotZ(rotY(q, 1.05f), 1.42f); float o = ell(q, V(.42f, .44f, .42f)), rm = q.y - .24f, d = fmaxf(fmaxf(o, -.025f - o), rm); float rr = len2(q.x, q.z), lip = len2(rr - .365f, q.y - .25f) - .028f; d = fminf(d, lip); for (float s : {-1.f, 1.f}) d = fminf(d, len2(len2(q.x - s * .43f, q.y - .14f) - .075f, q.z) - .017f); put(h, d * .85f, M + COPPER); } }
    { put(h, cone(p, V(-3.3f, .06f, 8.6f), V(-.2f, .05f, 7.7f), .020f, .018f), M + IRON); v3 q = p - V(-.14f, .10f, 7.68f); put(h, box(rotY(q, -.3f), V(.03f, .09f, .20f), .01f), M + IRON); put(h, cone(p, V(-3.0f, .10f, 7.8f), V(-.9f, .045f, 8.45f), .018f, .018f), M + WOOD); }   // rakes
    { v3 q = p - V(1.95f, 0, 11.0f); float mh = .34f * expf(-sq(q.x / .42f) - sq(q.z / .4f)), g; if (len2(q.x, q.z) < 1.2f && p.y < .7f) put(h, (p.y - mh - coals(p.x, p.z, .10f, 8, g) + .035f) * .6f, M + COAL); else put(h, fmaxf(len2(q.x, q.z) - .9f, p.y - .4f), M + COAL); }
  }
  return h; }
static v3 volume(v3 p, float &k) { k = 0; for (auto &l : LK) { float t = CE - p.y, x = p.x - l[0] - .25f * t * t, z = p.z - l[1], r = len2(x, z * .55f) / (.12f + .42f * t); if (t < 0 || t > 1.7f || r > 1.5f) continue; float n = fbm(V(p.x * 2.6f + l[0], p.y * 2.f, p.z * 2.6f), 3); k += 1.7f * ss(1.2f + n, .2f + n, r) * ss(1.7f, .2f, t + .8f * n); } float f = sat(1 - len(V(p.x - FXC, p.y - 1, p.z - FZW)) / 9.f); return mix3(V(.30f, .27f, .26f), V(1.0f, .62f, .34f), f * .8f); }
static const Lamp LAMPS[] = {
  {{FXC, 1.10f, 12.6f}, {1.f, .68f, .36f}, 17.f, 23, 1},
  {{FXC, 1.0f, 13.5f}, {1.f, .74f, .38f}, 5.f, 2.6f, 0},
  {{FXC, 1.5f, 8.4f}, {1.f, .62f, .36f}, 1.3f, 8, 0},                           // thrown about under the arches
  {{-.6f, 2.1f, 3.4f}, {.70f, .60f, .58f}, .7f, 11, 0},
};
#define NLAMP 4
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; const v3 c0 = hex(0x55443c), c1 = hex(0x84695a), cw = hex(0x8a5238); float so = ss(.9f, 2.4f, p.y) * .5f + .25f * ss(.0f, .5f, ns(p * .9f));
  switch (s.id) {
    case STACK: { Rel r; if (id0 >= 2000) stack(p - V(-3.55f, 0, 3.7f), 77, .42f, r); else { SJ k = near(p); stack(p - V(k.x, 0, k.z), k.i * 7 + k.j, .33f, r); } stoneSurf(s, Block{0, r.edge, r.h, r.h2, 0, 0}, p, c0, c1, cw, .3f, 0, -9); s.al = s.al * (1 - .8f * so); s.wet *= .6f; break; }
    case ARCH_: { float f, hw, cx; int i, j; archAt(p, f, hw, cx, i, j); float rise = hw > 1.5f ? .62f : .44f, R = (hw * hw + rise * rise) / (2 * rise), an = atan2f(p.x - cx, p.y - (1.78f + rise - R)); bool sf = fabsf(p.z - RW[j]) < .22f; Block b = f < .24f ? voussoir(an * R, sf ? .12f : fmaxf(f, .001f), .24f, 4.6f, .8f, i + j * 5) : ashlar(p.x, p.y, .20f, .42f, .8f, j); stoneSurf(s, b, p, hex(0x5e3a2c), hex(0x8a5640), hex(0x6a4a3c), -9, 0, -9); s.al = s.al * (1 - .75f * so); break; }
    case CEILG: stoneSurf(s, paving(p.x, p.z, .74f, .80f, .9f, 21), p, hex(0x3a302c), hex(0x5a4a42), hex(0x6a4838), -9, 0, -9); s.al = mix3(s.al, hex(0x9a8c7e), .45f * ss(.35f, .7f, ns(V(p.x * 1.2f, 4, p.z * 1.2f)))); s.wet = .7f; break;
    case WALL: stoneSurf(s, ashlar(p.x, p.y, .30f, .56f, .85f, 5), p, c0, c1, cw, .3f, 0, -9); s.al = s.al * (1 - .7f * so); break;
    case FURN: { float x = p.x - FXC, ar = archRound(x, p.y, FHW, FSP), an = p.y < FSP ? (x < 0 ? -1.f : 1.f) * (1.5708f + (FSP - p.y) / FHW) : atan2f(x, p.y - FSP); int ring = ar > .27f; stoneSurf(s, voussoir(an * FHW, fmaxf(ar - .27f * ring, .001f), .27f, 5.2f, .75f, 4 + ring), p, hex(0x7a4630), hex(0xa06444), hex(0x5a3426), -9, 0, -9); s.al = s.al * (1 - .5f * ss(1.4f, 2.3f, p.y)); break; }
    case BACK: { Rel b = brick(p.x, p.y, .7f, 8); float k = 1.05f - .30f * p.y - .10f * fabsf(p.x - FXC) + .14f * ns(p * 2.f); v3 c = mix3(hex(0x74240c), hex(0xd65a14), ss(.0f, .45f, k)); c = mix3(c, hex(0xf7a23c), ss(.45f, .85f, k)); s.al = c * (.86f + .2f * b.h); s.em = V(.02f, .02f, .02f); break; }
    case FLAME: flameSurf(s, sat((p.y - .44f) / (p.z > FZW + .45f ? 2.1f : 1.15f))); break;
    case COAL: { float g, hot = id0 < 1000 ? .95f : .02f; coals(p.x, p.z, id0 < 1000 ? .17f : id0 >= 2000 ? .13f : .10f, id0 < 1000 ? 5 : id0 >= 2000 ? 3 : 8, g); coalSurf(s, g, hot); if (id0 >= 1000) { s.al = hex(0x25201f) * (1 + .4f * ns(p * 9.f)); s.em = V(0, 0, 0); s.wet = .9f; s.gl = 30; } break; }
    case FLOOR: stoneSurf(s, paving(p.x, p.z, .84f, 1.05f, .9f, 9), p, hex(0x4c3e37), hex(0x74604f), hex(0x7c4e36), -9, 0, -9); s.wet = .8f; s.gl = 26; break;
    case CINDER: { float n = fbm(p * 5.f, 3); s.al = mix3(hex(0x2a211e), hex(0x4a3b33), .5f + .6f * n); float c = voro(p * 12.f).r; if (c > .988f) { s.al = hex(0xe07020); s.em = V(.02f, .02f, .02f); } s.wet = .1f; break; }
    case WATER: s.al = hex(0x0c0a0c); s.wet = 1; s.gl = 160; break;
    case IRON: blackIron(s, .5f); break;
    case COPPER: { float n = fbm(p * 4.f, 3); s.al = mix3(hex(0x7a3c22), hex(0xb06838), .5f + .6f * n); s.al = mix3(s.al, hex(0x4c7a68), .5f * ss(.1f, .5f, ns(p * 6.f))); s.al = s.al * (1 - .5f * ss(.45f, .1f, p.y)); s.wet = 1; s.gl = 30; break; }
    case WOOD: woodSurf(s, p.y, p.x + p.z, hex(0x44301f), hex(0x6d4e33), 0); break;
    case LIMEC: s.al = mix3(hex(0x9a8c7c), hex(0xc4b8a4), .5f + .5f * ns(p * 14.f)); s.wet = 1; break;
  }
  s.id = id0; }
#include "main.h"
