// World V, the Storm Foundry: THE BELL PIT. Rebuilt in real space, 2026-12-22, from its description.
// The casting hall where the great bell was being poured when the storm struck. Four tall windows in the far wall, each ruined in its own
// way, let the thunderhead's wet daylight in over the floor. In the middle the bell pit: the crown of the half-cast bell stands out of its
// loam, and the runner still carries bronze to it from the shaft furnace on the right, whose charging mouth burns white-gold a long way in
// and puts its flame out over the lip and up its own brick. Left, a finished bell hangs in its oak frame. Over the pit the casting crane:
// mast, jib and brace, and the chains the storm welded rigid, with the empty yoke the crucible hung in. The roof is open; the rain comes in.
#include "surf.h"
#include "things.h"
enum { WALL = 1, WATER, PLATE, OAK, IRON, BRONZE, BRICK, THROAT, FLAME, MOLTEN, LOAM, SKYI, CITY, COPPER, CLAY, COAL, HOT, POT, SLAG };
#define WATER_ID 2
#define NEARZ 2.6f
#define MIDRECT 300, 280, 1140, 412
#define FARZ 72.f
#define STEP .72f
#define SUN_DIR V(-.16f, .52f, 1)
#define SUN_TOP 9.f
#define SUN_SOFT 14.f
#define SUNHIT(p) sunhit(p)
#define SHAFT 1
#define SHAFT_Z0 5.f
#define SHAFT_Z1 13.f
#define GBOX -10.4f, 10.4f, -1.5f, 7.0f, 2.8f, 14.4f
#define GCELL .065f
static const float ZB = 13.2f, PX0 = .95f, PZ0 = 9.7f, PR = 1.62f, FX = 7.75f, FZ = 11.7f;     // far wall; pit; furnace
struct Win { float x, y, hw, sp; int k; }; static const Win WN[] = {{-8.6f, 2.5f, .85f, 2.5f, 0}, {-3.95f, 1.95f, 1.22f, 3.75f, 1}, {.98f, 2.6f, .58f, 2.7f, 2}, {4.35f, 2.05f, .86f, 3.45f, 3}};   // middle, sill, half width, height to the spring
static float winF(float x, float y, const Win &w) { float f = w.k == 1 ? archSeg(x - w.x, y - w.y, w.hw, w.sp, .28f) : archRound(x - w.x, y - w.y, w.hw, w.sp); f = fmaxf(f, w.y - y); if (w.k == 0) f = fmaxf(f, w.y + 1.35f + .16f * ns(V(x * 3, 1, 1)) + .08f * floorf(x * 4.2f) * .3f - y); if (w.k == 3) f -= .30f * sat(ns(V(x * 1.7f, y * 1.4f, 4)) - .1f) * ss(w.y + 2.f, w.y + 3.f, y); return f; }
static bool sunhit(v3 p) { if (p.z > ZB) return true; v3 L = V(-.16f, .52f, 1); float k = ZB - p.z; float x = p.x + L.x * k, y = p.y + L.y * k; if (y > 6.6f) return false; for (auto &w : WN) if (fabsf(x - w.x) < w.hw + .5f && y > w.y - .3f) return true; return false; }
static void setup() {}
static float furR(float y) { return 1.72f - .055f * y + .10f * ss(.55f, .45f, y) + .07f * expf(-sq((y - 5.0f) / .07f)); }
static const float MA = -2.42f;                                                // which way the charging mouth looks (atan2(x, z) round the shaft): to us and a little left
static v3 mouthQ(v3 p) { v3 q = V(p.x - FX, p.y, p.z - FZ); float c = cosf(MA), s = sinf(MA); return V(q.x * c - q.z * s, q.y - 2.72f, q.x * s + q.z * c); }   // z out of the shaft, x across
static float mouthF(float x, float y) { return fmaxf(archRound(x, y, .80f, .78f), -y); }
static v3 RUN[] = {{6.15f, .52f, 10.55f}, {4.9f, .43f, 10.05f}, {3.6f, .33f, 10.12f}, {2.35f, .22f, 9.86f}};
static float runner(v3 p, float &al, float &off) { float best = 9; al = 0; off = 0; float acc = 0; for (int i = 0; i < 3; i++) { v3 a = RUN[i], b = RUN[i + 1], ab = b - a; float L = len2(ab.x, ab.z), t = clampf(((p.x - a.x) * ab.x + (p.z - a.z) * ab.z) / (L * L), 0, 1); float x = p.x - a.x - ab.x * t, z = p.z - a.z - ab.z * t, d = len2(x, z); if (d < best) { best = d; al = acc + t * L; off = a.y + ab.y * t; } acc += L; } return best; }
static H map(v3 p) { H h = {99, 0};
  if (VIS & 4) { const int M = 2000; float al;   // left: the oak post that carries the gallery, iron-strapped. Right: the casting ladle, set down in its cradle
    put(h, timber(p, V(-3.17f, -.1f, 3.6f), V(-3.19f, 3.6f, 3.6f), .36f, .36f, 0, 0, 5, al) * .9f, M + OAK); put(h, timber(p, V(-3.1f, 2.0f, 3.6f), V(-1.85f, 3.25f, 3.6f), .22f, .22f, 0, 0, 9, al) * .9f, M + OAK); for (float y : {.42f, 1.62f}) put(h, box(p - V(-3.18f, y, 3.6f), V(.192f, .05f, .192f), .012f), M + IRON);
    { v3 a = V(-2.90f, 3.3f, 3.42f); put(h, chain(p, a, V(-2.84f, 1.25f, 3.36f), .042f, .008f, 0), M + IRON); put(h, chain(p, V(-2.84f, 1.25f, 3.36f), V(-3.5f, 1.5f, 3.3f), .042f, .008f, .10f), M + IRON); }
    { v3 q = p - V(3.22f, .34f, 3.5f); float bd = len(q) - .85f; if (bd > .3f) put(h, bd, M + POT); else { q = rotZ(q, -.10f); float r = len2(q.x, q.z), y = q.y, R = .47f + .10f * sat((y + .45f) / .9f) - .16f * sq(sat(-.18f - y) / .3f); float o = fmaxf(r - R, fabsf(y) - .46f), in = fmaxf(r - R + .055f, -.36f - y); float d = fmaxf(o, -in); v3 l = q - V(-.58f, .43f, 0); d = smin(d, fmaxf(len(V(l.x, l.y * 1.2f, l.z)) - .13f, -fmaxf(len(V(l.x - .02f, l.y - .05f, l.z)) - .11f, -9.f)), .05f); for (float yy : {-.22f, .22f}) { float RR = .47f + .10f * sat((yy + .45f) / .9f); d = fminf(d, fmaxf(fabsf(r - RR - .012f) - .016f, fabsf(y - yy) - .035f)); } put(h, d * .85f - .006f * ns(p * 12.f), M + POT);
        float sl = 9; for (int i = 0; i < 7; i++) { float a = 2.3f + i * .28f, L = .12f + .32f * h1(i, 3); v3 t0 = V(cosf(a) * .565f, .44f, sinf(a) * -.565f); sl = smin(sl, cone(q, t0, t0 + V(-cosf(a) * .02f, -L, 0), .030f, .013f), .02f); } put(h, sl * .8f, M + SLAG); for (float z : {-.56f, .56f}) put(h, cylZ(q - V(0, .22f, z), .05f, .09f, .01f), M + IRON); } for (float z : {2.98f, 4.02f}) { put(h, timber(p, V(2.65f, -.23f, z), V(3.20f, .74f, z), .12f, .12f, 0, 0, z, al) * .9f, M + OAK); put(h, timber(p, V(3.78f, -.23f, z), V(3.20f, .74f, z), .12f, .12f, 0, 0, z + 1, al) * .9f, M + OAK); } }
    if (VIS == 4) return h; }
  if (VIS & 1) {
    if (p.z > ZB + .3f) { put(h, 38 - p.z, SKYI); float x = p.x, z = p.z - 27, y = p.y; float b = 9; for (int i = -5; i < 6; i++) { float c = i * 3.4f + 1.6f * h1(i, 1), w = 1.0f + .7f * h1(i, 2), t = 2.6f + 2.4f * h1(i, 3) + (i == 2 ? 1.f : 0); float zz = z + 3 * h1(i, 4) - 1.5f; b = fminf(b, fmaxf(fmaxf(fabsf(x - c) - w, fabsf(zz) - 1.5f), y - t - (w - fabsf(x - c)) * 1.1f) * .65f); if (i & 1) b = fminf(b, fmaxf(fmaxf(fabsf(x - c - w * .6f) - .26f, fabsf(zz) - .3f), y - t - 2.6f - 1.4f * h1(i, 5))); } put(h, b, CITY); if (p.z > ZB + 1.8f) { put(h, p.z - ZB - .8f, WALL); return h; } }
    // the far wall
    { float a = ZB - p.z; if (a > .7f) put(h, a - .5f, WALL); else if (a < -.75f) put(h, -a - .55f, WALL); else { Block b = ashlar(p.x, p.y, .44f, .82f, .9f, 14); float px = p.x + 1.55f; float pil = 1; for (float c : {-6.4f, -1.55f, 2.62f, 6.1f}) pil = fminf(pil, fabsf(p.x - c) - .34f); (void)px; float o = b.out + .20f * ss(.03f, -.0f, pil) + .10f * ss(.75f, .69f, p.y) + .09f * expf(-sq((p.y - 1.72f) / .06f)); if (pil < .02f && pil > -.3f) { Block c = ashlar(p.x * .7f, p.y, .5f, .9f, .6f, 15); o += c.out - b.out; } float d = a - o; for (auto &w : WN) if (fabsf(p.x - w.x) < w.hw + .9f && p.y > w.y - .5f) { float f = winF(p.x, p.y, w); d = smax(d, -f - .05f * sat(-a) , .05f); d = fmaxf(d, -a - .62f); float rg = fmaxf(fmaxf(-f, f - .26f), fabsf(a) - .055f); if (p.y > w.y + w.sp - .3f && rg < .2f) { float an = atan2f(p.x - w.x, p.y - w.y - w.sp + (w.k == 1 ? 1.9f : 0)); Block v = voussoir(an, fmaxf(f, .001f), .26f, w.k == 1 ? 7.f : 5.f / w.hw * .8f, .8f, w.k); put(h, (rg - v.out) * .85f, WALL); } float sl = box(p - V(w.x, w.y - .06f, ZB - .05f), V(w.hw + .18f, .07f, .20f), .02f); put(h, sl, WALL);
            // what is left of the iron that held the glass
            if (w.k != 0 && f < .05f) { float bars = 9; int n = w.k == 1 ? 4 : 2; for (int i = 1; i <= n; i++) { float bx = w.x - w.hw + 2 * w.hw * i / (n + 1), cut = w.y + (w.sp + 1) * (h1(i, w.k) * .9f + .35f), bend = .22f * sq(sat((p.y - w.y - 1.2f) / 2.5f)) * (h1(i, w.k, 2) - .5f) * 2; bars = fminf(bars, fmaxf(len2(p.x - bx - bend, a + .28f + bend * .6f) - .017f, p.y - cut)); } for (int j = 1; j < 7; j++) { float by = w.y + j * .62f; if (h1(j, w.k, 5) < .4f) continue; float x1 = h1(j, w.k, 6) < .5f ? w.x - w.hw + 2 * w.hw * h1(j, w.k, 7) : 99; bars = fminf(bars, fmaxf(len2(p.y - by - .02f * sinf(p.x * 3), a + .28f) - .013f, p.x - x1)); } put(h, bars * .8f, IRON); } }
        put(h, fminf(d, 9.f) * .85f, WALL); } }
    // the shaft furnace, its charging mouth and the flame out of it
    { float r = len2(p.x - FX, p.z - FZ), R = furR(p.y), a = r - R; if (a > .9f) put(h, a - .7f, BRICK); else { float an = atan2f(p.x - FX, p.z - FZ); v3 m = mouthQ(p); float mf = mouthF(m.x, m.y), inr = R - .36f; float d; if (a > -.3f) { bool st = p.y < .5f; float o; if (st) o = ashlar(an * R, p.y, .26f, .6f, .6f, 33).out; else o = brick(an * R, p.y, .75f, 21).out; d = a - o; } else d = a; float cav = r - inr; cav = fmaxf(cav, 2.62f - p.y);   // hollow within
        d = fmaxf(d, -cav); float hole = fmaxf(mf, .0f - m.z); d = smax(d, -hole, .03f); if (a > -.36f || cav < 0) put(h, d * .85f, a > -.12f ? BRICK : THROAT);
        float rg = fmaxf(fmaxf(-mf, mf - .24f), fabsf(m.z - sqrtf(fmaxf(.1f, R * R - m.x * m.x)) + .02f) - .07f); if (m.z > 0 && rg < .3f) { float vv = m.y < .78f ? 9 : atan2f(m.x, m.y - .78f); Block b = voussoir(vv > 5 ? m.y * 2.f + 3 * (m.x > 0) : vv, fmaxf(mf, .001f), .24f, 7.f, .7f, 4); put(h, (rg - b.out) * .8f, BRICK); }
        float si = box(m - V(0, -.07f, R - .02f), V(1.12f, .07f, .20f), .02f); put(h, si, IRON); for (float y : {1.35f, 2.35f, 4.35f, 5.3f}) put(h, fmaxf(fabsf(a - .012f) - .018f, fabsf(p.y - y) - .045f), IRON);
        // the door, thrown back on its hinges
        { v3 q = m - V(.94f, .0f, R - .06f); q = rotY(q, -1.95f); float dd = fmaxf(fmaxf(mouthF(q.x - .82f, q.y) * 1.f, -.0f - q.y), fabsf(q.z) - .03f); dd = fminf(dd, fmaxf(fabsf(fabsf(q.y - .62f) - .34f) - .035f, fmaxf(fabsf(q.x - .75f) - .78f, fabsf(q.z) - .05f))); put(h, dd * .9f, IRON); }
        // the charge, and the fire in its throat
        { float g; float c = coals(p.x, p.z, .20f, 5, g); if (p.y < 3.4f && cav < .1f) put(h, fmaxf((p.y - 2.78f - c) * .7f, cav), COAL); float ht; v3 q = m - V(0, .02f, .62f); float f = fire(q, .72f, .45f, .85f, 8, 3.1f, ht); f = fmaxf(f, cav - .3f); put(h, f, FLAME);
          v3 e = m - V(0, .26f, R - .12f); float bend = .30f * ss(0, .5f, e.y) - .02f; e.z -= bend - .12f * ss(.6f, 1.6f, e.y); float f2 = fire(e, .62f, .10f, 1.75f, 7, 7.7f, ht); put(h, f2 * .8f, FLAME); }
        // the tap hole: a low arch at the foot, and what runs from it
        { v3 q = p - V(FX - 1.40f, .0f, FZ - .98f); float dx = q.x * .82f + q.z * .57f; float tq = -q.x * .57f + q.z * .82f; float tf = fmaxf(archRound(tq, q.y - .30f, .30f, .20f), .30f - q.y); float sl = fmaxf(fmaxf(-tf, tf - .16f), fabsf(dx) - .30f); put(h, (sl - .01f * ns(p * 9.f)) * .85f, BRICK); if (tf < .1f) put(h, fmaxf(tf, fabsf(dx + .0f) - .12f), THROAT); } } }
    // the runner: a brick curb, sand, and the bronze still going down it
    { float al, y, d = runner(p, al, y); if (d > 1.f) put(h, d - .7f, BRICK); else { float cur = smax(d - .34f, p.y - y - .02f, .03f); Rel b = brick(al, p.y, .8f, 9); cur -= b.out * ss(.0f, .1f, .34f - fabsf(d - .34f)); float ch = fmaxf(d - .17f, y - .10f - p.y); cur = smax(cur, -ch, .03f); put(h, cur * .85f, BRICK); float w = .012f * sinf(al * 9 + d * 8) + .010f * ns(V(p.x * 6, 1, p.z * 6)); if (al < 4.02f) put(h, fmaxf(d - .19f + .5f * fmaxf(0, p.y - y), p.y - y - .045f - w) * .85f, MOLTEN); }
      // over the pit's lip and down into the runner cup
      v3 a = V(2.32f, .19f, 9.86f); if (len(p - a) < 1.3f) { float t = sat((a.x - p.x) / .42f); float yy = a.y - 1.9f * t * t * .55f; (void)yy; float d2 = 9; for (int i = 0; i < 6; i++) { float u0 = i / 6.f, u1 = (i + 1) / 6.f; v3 q0 = V(a.x - .46f * u0, a.y - .02f - 1.0f * u0 * u0, a.z - .02f * u0), q1 = V(a.x - .46f * u1, a.y - .02f - 1.0f * u1 * u1, a.z - .02f * u1); d2 = smin(d2, cone(p, q0, q1, .10f - .05f * u0, .10f - .05f * u1), .03f); } put(h, (d2 - .010f * sinf(p.y * 21)) * .8f, MOLTEN); } }
    // floor of plates with the pit cut through it, kerbed in stone; the half-cast bell in its loam
    { float rp = len2(p.x - PX0, p.z - PZ0); if (p.y > .8f && rp > PR + .6f) put(h, p.y - .5f, PLATE); else { Rel pl = plates(p.x + 20, p.z, 1.5f, 1.05f, 6); float o = pl.out + .016f * ns(V(p.x * .8f, 3, p.z * .8f)); float fl = p.y - o; if (p.z > ZB + .5f) fl = p.y + 1; float hole = rp - PR; float d = smax(fl, -hole, .03f); put(h, d * .88f, PLATE); float kb = smax(fmaxf(rp - PR - .34f, -(rp - PR)), p.y - .10f, .03f); if (kb < .15f) { Block b = voussoir(atan2f(p.x - PX0, p.z - PZ0) * PR, rp - PR + .001f, .34f, 1.8f, .8f, 7); kb -= b.out; } put(h, kb * .85f, WALL); if (rp < PR + .3f) { put(h, fmaxf(PR + .02f - rp, p.y - .02f) * .9f, BRICK); put(h, (p.y + 1.05f - .10f * ns(V(p.x * 3, 1, p.z * 3))) * .8f, LOAM); }
        put(h, p.y - .006f + (PX < .05f ? .0008f * ns(V(p.x * 3, 0, p.z * 5)) : 0) + (rp < PR + .36f ? 3 : 0), WATER);
        v3 q = p - V(PX0 - .12f, -.25f, PZ0 + .1f); float bd = len(q) - 1.55f; if (bd < .3f) { float r = len2(q.x, q.z), y = q.y; float R = 1.02f * sqrtf(sat(1 - sq(fmaxf(0, y) / 1.06f))); float dome = ell(V(q.x, q.y, q.z), V(1.02f, 1.06f, 1.02f)); (void)R; dome -= .016f * expf(-sq((y - .42f) / .02f)) + .016f * expf(-sq((y - .55f) / .02f)); float loam = fmaxf(ell(q, V(1.16f, 1.18f, 1.16f)), -9) + .05f * ns(q * 3.f); float brk = y - .40f - .20f * ns(V(atan2f(q.z, q.x) * 1.5f, 2, 1)) - .10f * ns(V(atan2f(q.z, q.x) * 5.f, 2, 1)) - .24f * ss(-.2f, 1.f, q.x); loam = smax(loam, brk, .05f); put(h, dome * .9f, BRONZE); put(h, loam * .8f, LOAM); for (int i = 0; i < 3; i++) { v3 c = rotY(q - V(0, 1.0f, 0), i * 1.047f + .3f); float cr = len2(len2(c.x, c.y - .08f) - .23f, c.z) - .060f; put(h, cr * .9f, BRONZE); } (void)r; } else put(h, bd - .1f, LOAM); } }
    // the bell in its frame
    { float al; v3 c = V(-6.75f, 0, 10.6f); float bd = box(p - c - V(0, 2.7f, 0), V(2.0f, 2.9f, .8f)); if (bd > .4f) put(h, bd - .1f, OAK); else { v3 q = p - c; for (float s : {-1.f, 1.f}) { put(h, timber(q, V(s * 1.62f, -.05f, 0), V(s * 1.55f, 5.1f, 0), .30f, .30f, 0, 0, 3 + s, al) * .9f, OAK); put(h, timber(q, V(s * 1.5f, 3.75f, 0), V(s * .62f, 4.86f, 0), .19f, .18f, 0, 0, 6 + s, al) * .9f, OAK); put(h, timber(q, V(s * 1.62f, .15f, -.75f), V(s * 1.60f, 1.5f, -.05f), .18f, .18f, 0, 0, 8 + s, al) * .9f, OAK); } put(h, timber(q, V(-1.95f, 5.02f, 0), V(1.95f, 5.0f, 0), .30f, .32f, 0, 0, 1, al) * .9f, OAK); put(h, timber(q, V(-.52f, 4.70f, 0), V(.52f, 4.70f, 0), .24f, .26f, 0, 0, 2, al) * .9f, OAK); for (float x : {-.28f, .28f}) put(h, box(q - V(x, 4.68f, 0), V(.03f, .36f, .15f), .008f), IRON); put(h, bell(rotY(q, .3f) - V(0, 4.50f, 0), 1.72f), BRONZE); } }
    // the crane
    { float al; put(h, timber(p, V(-4.25f, -.05f, 11.2f), V(-4.25f, 7.f, 11.2f), .36f, .36f, 0, 0, 12, al) * .9f, OAK); put(h, timber(p, V(-4.6f, 5.35f, 11.2f), V(2.1f, 5.42f, 10.2f), .26f, .34f, 0, 0, 13, al) * .9f, OAK); put(h, timber(p, V(-4.2f, 2.75f, 11.15f), V(-1.35f, 5.22f, 10.75f), .22f, .24f, 0, 0, 14, al) * .9f, OAK); for (float y : {1.2f, 2.7f, 5.35f}) put(h, box(p - V(-4.25f, y, 11.2f), V(.20f, .06f, .20f), .01f), IRON);
      // chains fused into one bar, and the yoke
      v3 t = V(.72f, 5.25f, 10.4f), b = V(.78f, 3.35f, 10.35f); put(h, chain(p, t, b, .11f, .026f, 0), IRON); put(h, chain(p, t + V(.16f, 0, 0), b + V(.13f, 0, .02f), .11f, .026f, 0), IRON); put(h, fmaxf(len2(p.x - .8f, p.y - 5.42f) - .22f, fabsf(p.z - 10.4f) - .10f), IRON); { v3 q = p - V(.85f, 2.62f, 10.35f); float r = len2(q.x, q.y), k = fmaxf(fabsf(r - .80f) - .055f, fabsf(q.z) - .06f); k = fmaxf(k, -q.y - .02f); for (float s : {-1.f, 1.f}) { k = fminf(k, box(q - V(s * .80f, -.30f, 0), V(.050f, .32f, .055f), .012f)); k = fminf(k, len2(len2(q.x - s * .72f, q.y + .62f) - .10f, q.z) - .035f + (q.x * s < .70f && q.y > -.62f ? .2f : 0)); } k = fminf(k, box(q - V(0, .82f, 0), V(.16f, .10f, .09f), .02f)); put(h, k * .85f, IRON); } }
    { float al; put(h, timber(p, V(-10, 6.15f, 11.6f), V(10, 6.10f, 11.6f), .34f, .36f, 0, 0, 20, al) * .9f, OAK); }
    // the Storm-Catcher's cables along the wall to the furnace, on fired clay
    { static const v3 K[] = {{2.9f, 6.05f, 12.72f}, {5.1f, 5.95f, 12.72f}, {6.9f, 5.85f, 12.5f}, {7.5f, 5.6f, 12.f}}; for (int i = 0; i < 2; i++) for (float o : {0.f, .26f}) put(h, rope(p, K[i] - V(0, o, 0), K[i + 1] - V(0, o, 0), .030f, .20f + o * .4f), COPPER); for (float o : {0.f, .26f}) put(h, rope(p, V(-3, 7.2f - o, 12.8f), K[0] - V(0, o, 0), .030f, .3f), COPPER); for (int i = 0; i < 2; i++) { v3 q = p - K[i] + V(0, .13f, -.06f); float r = len2(q.x, q.z - .0f); float d = fmaxf(r - .065f - .035f * fabsf(sinf(q.y * 26)), fabsf(q.y) - .24f); put(h, d * .7f, CLAY); put(h, box(p - K[i] + V(0, .13f, -.28f), V(.035f, .035f, .30f), .01f), IRON); } }
  }
  if (VIS & 2) { const int M = 1000;
    { v3 A[] = {{-5.15f, 0, 8.4f}, {-3.55f, 0, 8.9f}}; for (int i = 0; i < 2; i++) { v3 q = p - A[i]; float bd = len(q - V(0, .5f, 0)) - .8f; if (bd > .2f) { put(h, bd, M + OAK); continue; } q = rotY(q, i ? 2.6f : .35f); float r = len2(q.x, q.z); put(h, fmaxf(r - .27f - .012f * sinf(atan2f(q.z, q.x) * 9 + i), fabsf(q.y - .28f) - .29f) * .8f, M + OAK); put(h, fmaxf(fabsf(r - .282f) - .008f, fabsf(q.y - .46f) - .022f), M + IRON); put(h, anvil((q - V(0, .57f, 0)) * .75f) * 1.25f, M + IRON); if (!i) { v3 k = q - V(-.05f, 1.03f, 0); put(h, box(k, V(.13f, .06f, .055f), .012f), M + IRON); put(h, cone(k, V(0, .0f, 0), V(.10f, .08f, -.62f), .018f, .015f), M + OAK); } } }
    // loam moulds stood open against the furnace, and a ladder down into the pit
    { v3 q = p - V(4.75f, 0, 9.05f); float bd = len(q - V(0, .4f, 0)) - .95f; if (bd > .3f) put(h, bd, M + LOAM); else for (float s : {-1.f, 1.f}) { v3 k = rotY(q - V(s * .42f, .0f, -.1f * s), s * .5f); k = rotX(k, .16f); float o = fmaxf(ell(k - V(0, .0f, .1f), V(.40f, .92f, .30f)), fmaxf(-k.y, k.z - .10f)), in = ell(k - V(0, -.05f, .16f), V(.29f, .76f, .26f)); (void)in; put(h, (fmaxf(o, -ell(k - V(0, 0, -.22f), V(.27f, .74f, .20f))) + .012f * ns(k * 8.f)) * .75f, M + LOAM); } }
    { v3 a = V(-.62f, -1.0f, 8.95f), b = V(-1.02f, 1.35f, 8.35f), o = V(.34f, 0, .14f); float d = fminf(cone(p, a, b, .028f, .026f), cone(p, a + o, b + o, .028f, .026f)); for (int i = 1; i < 9; i++) { v3 q = a + (b - a) * (i / 9.f); if (fabsf(p.y - q.y) < .3f) d = fminf(d, cone(p, q, q + o, .017f, .017f)); } put(h, d, M + OAK); }
    { v3 q = p - V(2.55f, 0, 8.7f); float bd = len(q - V(.1f, .15f, 0)) - .8f; if (bd > .2f) put(h, bd, M + BRONZE); else for (int i = 0; i < 5; i++) { v3 k = q - V((i % 3) * .30f - .3f + (i > 2) * .15f, .055f + (i > 2) * .115f, .02f * i); put(h, (fmaxf(fabsf(k.y) - .055f, fmaxf(fabsf(k.x) - .13f - .3f * k.y * -1 * .3f, fabsf(k.z) - .26f)) - .008f) * .85f, M + BRONZE); } }
  }
  return h; }
static float shaftat(v3 p) { return p.y > 0 ? .55f : 0; }
static const Lamp LAMPS[] = {
  {{6.15f, 3.55f, 9.45f}, {1.f, .62f, .26f}, 7.0f, 13, 1},                      // the charging mouth
  {{7.55f, 3.6f, 11.4f}, {1.f, .74f, .36f}, 5.f, 2.6f, 0},                      // its own throat
  {{4.2f, .75f, 9.95f}, {1.f, .50f, .18f}, 2.2f, 5.0f, 1},                      // the runner
  {{1.95f, -.35f, 9.5f}, {1.f, .54f, .20f}, 2.6f, 4.0f, 0},                     // the pour into the pit
  {{-3.9f, 4.3f, 12.2f}, {.60f, .70f, .84f}, 2.6f, 9.f, 1}, {{2.6f, 4.4f, 12.4f}, {.60f, .70f, .84f}, 1.8f, 7.f, 1},   // wet daylight round the windows
  {{-.6f, 3.4f, 3.4f}, {.66f, .66f, .70f}, .8f, 16, 0},
};
#define NLAMP 7
static void surf(Sf &s) { int id0 = s.id; s.id %= 1000; v3 p = s.p; float fd = len2(p.x - FX, p.z - FZ);
  switch (s.id) {
    case WALL: { float rp = len2(p.x - PX0, p.z - PZ0); Block b = ashlar(p.x, p.y, .44f, .82f, .9f, 14); if (p.z < ZB - 1) b = voussoir(atan2f(p.x - PX0, p.z - PZ0) * PR, rp - PR + .001f, .34f, 1.8f, .8f, 7); else { for (float c : {-6.4f, -1.55f, 2.62f, 6.1f}) if (fabsf(p.x - c) < .33f) b = ashlar(p.x * .7f, p.y, .5f, .9f, .6f, 15); for (auto &w : WN) { float f = winF(p.x, p.y, w); if (f > -.03f && f < .25f && p.y > w.y + w.sp - .3f && p.z < ZB + .06f) { float an = atan2f(p.x - w.x, p.y - w.y - w.sp + (w.k == 1 ? 1.9f : 0)); b = voussoir(an, fmaxf(f, .001f), .26f, w.k == 1 ? 7.f : 5.f / w.hw * .8f, .8f, w.k); } } }
      stoneSurf(s, b, p, hex(0x544a42), hex(0x786a5a), hex(0x74503a), .5f, 0, -9); s.wet *= .8f; s.al = s.al * (1 - .5f * ss(.1f, .6f, ns(V(p.x * .7f, p.y * .35f, 2)))); break; }
    case BRICK: { float an = atan2f(p.x - FX, p.z - FZ); if (fd < 2.1f && p.y > .5f) { v3 m = mouthQ(p); float mf = mouthF(m.x, m.y); if (m.z > 0 && mf > -.05f && mf < .24f) { float vv = m.y < .78f ? m.y * 2.f + 3 * (m.x > 0) : atan2f(m.x, m.y - .78f); Block b = voussoir(vv, fmaxf(mf, .001f), .24f, 7.f, .7f, 4); stoneSurf(s, b, p, hex(0x7a4a30), hex(0xa0683f), hex(0x5a3828), -9, 0, -9); } else { float up = sat((m.y - .8f) / 2.2f) * ss(1.1f, .3f, fabsf(m.x)) * (m.z > 0); brickSurf(s, brick(an * furR(p.y), p.y, .75f, 21), hex(0x623626), hex(0x945636), sat(.25f + .75f * up)); } }
      else if (fd < 2.1f) stoneSurf(s, ashlar(an * furR(p.y), p.y, .26f, .6f, .6f, 33), p, hex(0x5a4c42), hex(0x7a6858), hex(0x74503a), -9, 0, -9); else if (p.y < -.03f) brickSurf(s, brick(atan2f(p.x - PX0, p.z - PZ0) * PR, p.y, .8f, 3), hex(0x4e2e22), hex(0x74432e), .3f); else { float al, y; runner(p, al, y); brickSurf(s, brick(al, p.y, .8f, 9), hex(0x6a3c28), hex(0x935738), .2f); if (s.n.y > .7f) { s.al = mix3(s.al, hex(0x8a7352), .7f); s.ln *= .5f; } } break; }
    case THROAT: { float k = sat(.95f - .35f * fabsf(p.y - 3.1f) + .15f * ns(p * 5.f)); s.al = mix3(hex(0xc2480f), hex(0xffcf70), k); Rel b = brick(atan2f(p.x - FX, p.z - FZ) * 1.3f, p.y, .5f, 2); s.al = s.al * (.86f + .2f * b.h); s.em = V(.04f, .04f, .04f); s.ln = 0; break; }
    case COAL: { float g; coals(p.x, p.z, .20f, 5, g); coalSurf(s, g, 1.f); break; }
    case FLAME: { v3 m = mouthQ(p); flameSurf(s, sat((m.y - (m.z > 1.35f ? .26f : .0f)) / 1.5f)); break; }
    case MOLTEN: { float al, y; runner(p, al, y); moltenSurf(s, V(al * .8f, p.y, p.z * 1.6f), .92f - .06f * al); break; }
    case PLATE: { Rel pl = plates(p.x + 20, p.z, 1.5f, 1.05f, 6); blackIron(s, .7f); s.al = s.al * (.9f + .4f * pl.h); s.ln = .8f * ss(.012f, .004f, pl.edge); s.wet = .95f; s.gl = 40; break; }
    case WATER: s.al = hex(0x0a0c10); s.wet = 1; s.gl = 160; break;
    case OAK: { bool up = fabsf(s.n.y) < .35f && (fabsf(p.x + 4.25f) < .25f || fabsf(fabsf(p.x + 6.75f) - 1.6f) < .25f || id0 >= 2000); woodSurf(s, up ? p.y : p.x, up ? p.x + p.z : p.y + p.z, hex(0x3c2c1e), hex(0x664a32), 0); s.wet = .45f; break; }
    case IRON: blackIron(s, .55f); break;
    case POT: blackIron(s, .8f); break;
    case SLAG: s.al = mix3(hex(0x2a2220), hex(0x4c3a30), .5f + .5f * ns(p * 14.f)); s.wet = .9f; break;
    case BRONZE: bronzeHot(s, p.x < -4 ? .45f : .15f); if (p.x < -4) s.wet = 1; break;
    case LOAM: s.al = mix3(hex(0x4a3e32), hex(0x6e5c48), .5f + .6f * fbm(p * 4.f, 3)); { Vo v = voro(p * 5.f); s.ln = .55f * ss(.06f, .02f, v.b - v.a) * ss(-.2f, .3f, ns(p * 1.7f)); } s.wet = .15f; break;
    case COPPER: s.al = mix3(hex(0x9c5a30), hex(0x4f7f6c), .6f * ss(.0f, .5f, ns(p * 5.f))); s.wet = 1; { float a = fr((p.x + p.y) * 16); s.ln = .4f * ss(.2f, .1f, fminf(a, 1 - a)) * (s.px < .012f); } break;
    case CLAY: s.al = hex(0x8c5a3a) * (1 + .15f * ns(p * 9.f)); s.wet = 1; s.gl = 40; break;
    case SKYI: { float n = fbm(V(p.x * .16f + 9, p.y * .30f, 1), 5), m = fbm(V(p.x * .05f, p.y * .16f, 6), 3); s.al = mix3(hex(0x38424f), hex(0x93a1b0), ss(-.45f, .55f, n + .6f * m)); s.em = V(.02f, .02f, .02f); s.sky = 1; break; }
    case CITY: s.al = hex(0x2a323c) * (1 + .2f * ns(p * .7f)); s.em = V(.01f, .01f, .01f); s.sky = .7f; break;
  }
  s.id = id0; }
#include "main.h"
