// room3/cold.h: ice, snow, frost, black glass, embers, ash clouds and steam for the cold worlds (rime, spire, fleet, silence). 2026-12-22.
// How each is used: /home/claude/ostium/art/process/ROOM_METHOD.md, "Cold rooms". Example: rime_crevasse.cpp.
// Shapes give metres; relief is metres OUT of the plain face at the wall's own point q = onto(wall, p, a), used as  a - relief(q).
#pragma once
#include "march.h"
// ---------------------------------------------------------------- ICE: shape
// Melt scallops: shallow cups that meet in sharp ridges (what water and warm air cut into old ice). cell metres, tall: how much higher than wide.
static float cups(v3 q, float cell, float tall, float amp) { Vo o = voro(V(q.x / cell, q.y / (cell * tall), q.z / cell)); return amp * (fminf(o.a * o.a, .9f) * 1.5f - .4f); }
// The years of a glacier: b counts layers across `up`, bent by slow folds. line: metres to the nearest dirt line; h the layer's chance number; f 0..1 through it
struct Year { float line, h, f; int i; };
static Year years(v3 q, v3 up, float T, float seed) { float b = (dot(q, up) + .42f * ns(q * .33f + V(seed, 0, 0)) + .10f * ns(q * 1.1f + V(0, seed, 0)) + .018f * ns(q * 5.f)) / T; b += .42f * sinf(b * 1.9f + seed) + .16f * sinf(b * 4.7f + seed * 2); int i = (int)floorf(b); float f = b - i; return {fminf(f, 1 - f) * T, h1(i, (int)seed, 3), f, i}; }
// Open cracks: long, wandering, mostly upright. Returns metres to the crack's middle line; `on` 0..1 how open it is here.
static float rift(v3 q, float every, float seed, float &on) { v3 a = V(q.x / every, q.y / (every * 3.2f), q.z / every) + V(seed, seed * .7f, 0); float n = ns(a) + .30f * ns(a * 3.1f) + .10f * ns(a * 9.f); on = ss(.05f, .40f, ns(q * (.55f / every) + V(0, seed, 9))); return fabsf(n) * every * .42f; }
// A wall of old ice: how far it stands out at q. tall flutes, smaller cups, hard layers standing proud, cracks cut in. worn 0 broken .. 1 melt-smoothed
static float iceWall(v3 q, v3 up, float T, float worn, float seed, float amp = 1) {
  float o = cups(q + V(seed, 0, 0), 1.75f, 2.1f, .34f * amp) + cups(q + V(0, seed, 4), .62f, 1.7f, .07f * amp) * ss(-.3f, .4f, ns(q * .7f + V(seed, 9, 0))); Year y = years(q, up, T, seed); o += (y.h - .5f) * .17f * amp + (.5f - y.f) * .07f * amp - .055f * amp * ss(.05f, 0, y.line);
  if (worn < .95f) o += (1 - worn) * (facets(q + .5f * V(ns(q * .8f), ns(q * .8f + V(5, 0, 0)), 0), 1.9f, .50f * amp) + facets(q + V(2, 7, 1), .55f, .13f * amp) * ss(.1f, .5f, ns(q * .55f + V(0, seed, 2))));
  if (PX < .05f) { o += cups(q, .21f, 1.4f, .022f * amp) * ss(-.1f, .5f, ns(q * .9f + V(1, seed, 0))); float on, r = rift(q, 3.4f, seed, on); o -= .16f * on * ss(.055f, .0f, r); }
  return o; }
// ---------------------------------------------------------------- ICE: what is seen in it
// A room says how much light stands in its ice at p (before the ice itself has dimmed it), and how far p is inside the ice.
static v3 (*ICE_LIGHT)(v3 p) = nullptr;
static float (*ICE_DEPTH)(v3 p) = nullptr;             // metres inside, > 0 in the ice
// Colour of clear old ice with everything that is in it: white where thin or bruised, blue with depth, silver fracture sheets that
// slide behind each other, strings of bubbles. sc: size of the marks (1 a wall, .4 a small block). clear 0 white firn .. 1 black clear ice.
static v3 seeIce(Sf &s, float sc, float clear, float seed) {
  v3 I = -s.v, n = s.n; float e = 1 / 1.31f, c = -dot(n, I), k = 1 - e * e * (1 - c * c); v3 d = nrm(I * e + n * (e * c - sqrtf(k)));
  v3 sum = {0, 0, 0}, T = {1, 1, 1}, ab = mix3(V(1.15f, .58f, .42f), V(1.7f, .70f, .42f), clear) * (1 / sc); float sg = mixf(3.4f, 1.15f, clear) / sc, t = 0; int N = 9; float far = 1.7f * sc;
  for (int i = 0; i < N; i++) { float t1 = far * sq((i + 1.f) / N), dt = t1 - t, tm = t + dt * .5f; t = t1; v3 p = s.p + d * tm; float in = ICE_DEPTH ? ICE_DEPTH(p) : tm * c; if (in < -.02f && i > 1) { sum = sum + T * (ICE_LIGHT ? ICE_LIGHT(p) : V(.5f, .6f, .7f)) * .8f; T = V(0, 0, 0); break; }
    v3 L = (ICE_LIGHT ? ICE_LIGHT(p) : V(.5f, .6f, .7f)); float a = fmaxf(in, 0) / sc; L = L * V(expf(-1.1f * a), expf(-.42f * a), expf(-.22f * a)); float cl = 1 + .8f * ns(p * (1.6f / sc) + V(seed, 3, 0)), q = 1 - expf(-sg * cl * dt); sum = sum + T * L * q; T = T * V(expf(-(ab.x + sg * .6f) * dt), expf(-(ab.y + sg * .6f) * dt), expf(-(ab.z + sg * .6f) * dt)); }
  // sheets: planes the ice parted along and healed. Each catches the light over a torn patch of itself.
  float edge = 1; for (int f = 0; f < 3; f++) { float a = seed + f * 2.1f; v3 pn = nrm(V(cosf(a), .35f * sinf(a * 1.7f + 1), sinf(a) * .8f + .2f)); float sp = (.62f + .3f * f) * sc, u = dot(s.p, pn) / sp + .25f * ns(s.p * (.5f / sc)), dn = dot(d, pn) / sp; if (fabsf(dn) < .05f) continue; float k0 = dn > 0 ? ceilf(u) : floorf(u);
    for (int j = 0; j < 2; j++) { float kk = k0 + (dn > 0 ? j : -j), th = (kk - u) / dn; if (th > 1.5f * sc) break; v3 h = s.p + d * th; int id = (int)kk; float m = ns(h * (.95f / sc) + V(id * 7.3f, f * 3.1f, seed)) + .35f * ns(h * (3.4f / sc) + V(0, id * 2.7f, f)) - .12f - .3f * h1(id, f, 5); if (m < 0) continue; float ft = expf(-th * 1.15f / sc), ed = m / 1.1f * sc, hk = .55f + .45f * sinf(60 * m + 6 * ns(h * (5 / sc)));
      v3 L = ICE_LIGHT ? ICE_LIGHT(h) : V(.5f, .6f, .7f); float g = ft * (.10f + .34f * ss(.30f, .0f, m) + .12f * hk * ss(.5f, .1f, m)); sum = sum + L * V(.62f, .86f, .96f) * g; if (ft > .35f) edge = fminf(edge, ed / ft); } }
  if (s.px < .012f * sc) s.ln = fmaxf(s.ln, .30f * ss(.016f * sc, .004f * sc, edge));
  // bubbles: strings of them, longer than wide, thick in some layers
  if (s.px < .010f) for (int L = 0; L < 2; L++) { float dp = (.06f + .16f * L) * sc; v3 h = s.p + d * (dp / fmaxf(c, .35f)); float cs = (L ? 26 : 34); Vo o = voro(V(h.x * cs, h.y * cs * .42f, h.z * cs)); float th = ss(.15f, .6f, ns(h * (1.3f / sc) + V(9, seed, L))); if (o.r < .42f * th) { float r = .16f + .22f * o.r / .42f; v3 li = ICE_LIGHT ? ICE_LIGHT(h) : V(.5f, .6f, .7f); sum = sum + li * (.42f * ss(r + .06f, r - .06f, o.a)); } }
  return sum; }
// Everything about a face of ice at once. q the wall's own point; up, T the years as given to iceWall; frost 0..1 how much rime has settled on it
static void iceSurf(Sf &s, v3 q, v3 up, float T, float sc, float clear, float frost, float seed) {
  Year y = years(q, up, T, seed); float cl = sat(clear + (y.h - .5f) * .7f); v3 in = seeIce(s, sc, cl, seed);
  float dirt = ss(.030f + .03f * y.h, .004f, y.line) * ss(-.35f, .2f, ns(q * 1.7f + V(y.i, 0, 0))) * (y.h > .3f ? .8f : .3f), grit = ss(.35f, .6f, ns(q * 14.f)) * ss(.12f, 0, y.line);
  s.al = mix3(V(.42f, .56f, .64f), V(.13f, .24f, .31f), cl); s.al = mix3(s.al, V(.19f, .20f, .21f), .75f * dirt + .4f * grit); s.gv = in * (1 - .72f * dirt - .3f * grit); s.wet = .75f; s.gl = 46;
  float br = ss(.25f, .6f, ns(q * V(2.1f, .9f, 2.1f) + V(seed, 0, 3)) + .4f * ns(q * 7.f)) * (1 - cl); s.al = mix3(s.al, V(.60f, .68f, .73f), .42f * br);       // bruised white
  float fz = frost * ss(.34f, .44f, s.n.y + .16f * ns(q * 5.f) + .10f * ns(q * 17.f)); s.al = mix3(s.al, V(.64f, .71f, .76f), fz); s.gv = s.gv * (1 - .8f * fz); s.wet *= 1 - fz;
  if (s.px < .03f) { float on, r = rift(q, 3.4f, seed, on); s.ln = fmaxf(s.ln, .8f * on * ss(.013f, .004f, r)); s.ln = fmaxf(s.ln, .35f * ss(.012f, .003f, y.line) * ss(-.1f, .3f, ns(q * 1.3f + V(0, y.i, 0)))); } }
// ---------------------------------------------------------------- SNOW
// Wind-packed snow as a height over the floor. The wind goes along `w` (x, z). Long drifts with a lip on the lee side, wind-cut ridges on their backs.
// Give it y (the asking point's height above the plain floor): the lip leans out over its own hollow, so the edge is really undercut.
static float drift(float x, float z, float y, v2 w, float amp, float seed) {
  float lean = clampf(y, 0, amp * 1.4f) * .9f; x -= w.x * lean; z -= w.y * lean; float u = x * w.x + z * w.y, v = -x * w.y + z * w.x;
  float a = u * .42f + 1.1f * ns(V(u * .16f, seed, v * .28f)) + .35f * ns(V(u * .7f, seed + 3, v * .55f)), f = fr(a), i = floorf(a), big = f * f * (1 - ss(.90f, 1, f)) * 1.15f, h = amp * (.35f + .65f * h1((int)i, (int)seed)) * big * (.55f + .45f * ns(V(i * 3.1f, seed, v * .5f)) + .3f);
  float b = u * 2.1f + 1.3f * ns(V(u * .5f, seed + 7, v * 1.5f)) , fb = fr(b); h += amp * .20f * (fb * fb * (1 - ss(.86f, 1, fb))) * ss(-.35f, .4f, ns(V(u * .35f, seed + 1, v * .8f)));
  if (PX < .03f) h += .007f * ns(V(u * 3.f, seed, v * 14.f)); return h + .10f * amp * ns(V(x * .5f, seed, z * .5f)); }
static void snowSurf(Sf &s, float ash = 0) { v3 p = s.p; float n = ns(p * 2.3f), m = ns(p * 21.f); s.al = mix3(V(.56f, .63f, .69f), V(.68f, .73f, .76f), .5f + .5f * n); s.al = s.al * (1 + .05f * m); s.wet = .06f; s.gl = 8; float a = ash * ss(-.3f, .55f, ns(p * 1.1f) + .5f * ns(p * 3.7f) + .5f * ash - .25f); s.al = mix3(s.al, V(.20f, .20f, .22f), .85f * a);
  s.gv = V(.02f, .055f, .085f) * (1 - s.n.y) * (1 - a); if (s.px < .008f && ns(p * 60.f) > .62f) s.al = s.al * .82f; }
// a mound of snow drifted against something standing at c: add to the floor's height
static float banked(float x, float z, v3 c, float r, float h) { float d = len2(x - c.x, z - c.z) / r; return h * (d < 1 ? sq(1 - d * d) : 0); }
// a lump of broken ice: flat-ish broken faces, curved like shell, no two alike. r half size
static float iceLump(v3 p, v3 r, float seed) { v3 q = p + V(.10f * ns(p * 2.f + V(seed, 0, 0)), 0, .10f * ns(p * 2.f + V(0, seed, 0))); float d = box(q, r, fminf(r.x, fminf(r.y, r.z)) * .16f); float m = fmaxf(r.x, fmaxf(r.y, r.z)); if (d > m) return d * .8f;
  for (int i = 0; i < 6; i++) { float a = 6.2832f * h1(i, (int)(seed * 17), 1), b = -.6f + 1.8f * h1(i, (int)(seed * 17), 2); v3 n = nrm(V(cosf(a), b, sinf(a))); float ex = fabsf(n.x) * r.x + fabsf(n.y) * r.y + fabsf(n.z) * r.z, R = m * (2.5f + 3 * h1(i, (int)(seed * 17), 3)), cut = ex * (.60f + .24f * h1(i, (int)(seed * 17), 4)); d = smax(d, i & 1 ? R - len(q - n * (cut + R)) : dot(q, n) - cut, m * .03f); }
  if (PX < .04f) d += m * .05f * ns(q * (2.6f / m) + V(seed, 0, 0)); return d * .8f; }
// A tower of glacier ice: two or three broken spires that stand in one foot, h tall, about r wide, leaning. Its own space, foot at y 0.
static float spireIce(v3 p, float r, float h, float seed) { int k = (int)(seed * 31); float d = 9; if (len(V(p.x, p.y - h * .5f, p.z)) > h * .75f + r * 1.6f) return len(V(p.x, p.y - h * .5f, p.z)) - h * .6f - r * 1.1f; v3 w = p + V(.10f * r * ns(p * (1.1f / r) + V(seed, 0, 0)), 0, .10f * r * ns(p * (1.1f / r) + V(0, 0, seed)));
  for (int j = 0; j < 3; j++) { float hj = h * (j ? .42f + .38f * h1(k, j, 1) : 1), rj = r * (j ? .50f + .25f * h1(k, j, 2) : .78f), a0 = 6.2832f * h1(k, j, 3), e = -9; v3 q = w - (j ? V(cosf(a0) * r * .75f, 0, sinf(a0) * r * .6f) : V(0, 0, 0)); q.x -= (h1(k, j, 4) - .5f) * .42f * q.y;
    for (int i = 0; i < 5; i++) { float a = 6.2832f * (i + .55f * h1(k + j, i, 5)) / 5, t = -.10f + .30f * h1(k + j, i, 6); v3 n = nrm(V(cosf(a), t, sinf(a))); float c = rj * (.72f + .4f * h1(k + j, i, 7)), R = rj * (4 + 5 * h1(k + j, i, 9)); e = i ? smax(e, i & 1 ? R - len(q - n * (c + R)) : dot(q, n) - c, .05f * r) : dot(q, n) - c; }
    for (int i = 0; i < 2; i++) { float a = 6.2832f * h1(k + j, i, 8) ; v3 n = nrm(V(cosf(a) * .8f, .9f + .5f * i, sinf(a) * .5f)); e = smax(e, dot(q - V(0, hj * (.93f + .1f * i), 0), n), .04f * r); } d = j ? smin(d, e, .05f * r) : e; }
  return d * .8f; }
// icicles along an edge from a to b, one or none every `sp` metres, up to L long; they share a skirt of ice at the root
static float icicles(v3 p, v3 a, v3 b, float sp, float L, float seed) { v3 ab = b - a; float l2 = dot(ab, ab), u = dot(p - a, ab) / l2; v3 c = a + ab * clampf(u, 0, 1); float y = p.y - c.y; if (y > .3f || y < -L * 1.2f || u < -.1f || u > 1.1f) return fmaxf(len(p - c) - L * 1.1f, .08f); float l = sqrtf(l2), s = clampf(u, 0, 1) * l / sp; int i0 = (int)floorf(s); float d = 9;
  for (int i = i0 - 1; i <= i0 + 1; i++) { float h = h1(i, (int)(seed * 13), 1), h2 = h1(i, (int)(seed * 13), 2); if (h2 < .22f || i < 0 || i * sp > l) continue; v3 o = a + ab * ((i + .5f + .5f * (h2 - .5f)) * sp / l); float len_ = L * (.12f + .88f * h * h * h), t = clampf((o.y - p.y) / len_, 0, 1), r = (.30f * sp * (.4f + .6f * h)) * powf(1 - t, 1.15f) * (1 + .10f * sinf(p.y * 34 + h * 40)) + .003f; v3 q = V(p.x - o.x - .03f * len_ * t * t * (h2 - .5f) * 6, 0, p.z - o.z); float up = p.y - o.y; if (up > 0) r *= sqrtf(fmaxf(0, 1 - sq(up / .07f))); float e = fmaxf(len(q) - r - .35f * r * ss(.10f, 0, t), fmaxf(o.y - p.y - len_, up - .07f)); d = smin(d, e, .03f); }
  return d * .75f; }
static void icicleSurf(Sf &s) { v3 L = ICE_LIGHT ? ICE_LIGHT(s.p) : V(.5f, .6f, .7f); float f = 1 - fabsf(dot(s.n, s.v)); s.al = V(.52f, .64f, .70f); s.gv = L * (.16f + .5f * f * f) * V(.75f, .92f, 1); s.wet = 1; s.gl = 60; }
// ---------------------------------------------------------------- BLACK GLASS AND EMBERS
// Cooled lava as plates: q on the flow's own surface, cell metres. out: relief; seam: metres to the nearest crack; h the plate's number
struct Crust { float out, seam, h; };
static Crust crustPlates(v3 q, float cell, float seed) { v3 w = q + .22f * cell * V(ns(q * (1.3f / cell) + V(seed, 0, 0)), ns(q * (1.3f / cell) + V(0, seed, 0)), ns(q * (1.3f / cell) + V(0, 0, seed))); Vo o = voro(w * (1 / cell)); float e = (o.b - o.a) * .5f * cell * (1 + .35f * ns(q * (6 / cell))); return {.16f * cell * ss(0, .22f * cell, e) * (.5f + .8f * o.r) - .05f * cell + .02f * cell * ns(q * (5 / cell)), e, o.r}; }
// Fire running down slumped glass in a few long channels, the way it fell (not a net of cracks). q in metres, down the way it runs. 0 crust .. 1 the middle of a stream
static float streams(v3 q, v3 down, float w, float seed) { float u = dot(q, down); v3 r = q - down * u, k = r * (1 / w) + down * (u * .22f / w) + V(seed, seed * 2, 0); k = k + .35f * V(ns(k * 1.3f + V(0, u * .8f / w, 0)), 0, ns(k * 1.3f + V(3, u * .8f / w, 0))); float n = ns(k) + .28f * ns(k * 2.7f), on = ss(-.35f, .25f, ns(V(u * .55f / w, seed, r.x * .5f / w))); return ss(.20f, .02f, fabsf(n)) * on; }
// ropes and folds on slumped glass
static float ropy(v3 q, v3 down, float w) { float u = dot(q, down); return .30f * w * fabsf(sinf(u / w * 3.1416f + 1.6f * ns(q * (.5f / w)))) ; }
static void glassSurf(Sf &s, float h = .5f) { v3 p = s.p; s.al = mix3(V(.075f, .072f, .085f), V(.13f, .125f, .145f), h) * (1 + .3f * ns(p * 3.f)); s.wet = 1; s.gl = 34; float a = ns(p * 1.7f + V(3, 1, 0)); float hk = fr(a * 7); if (s.px < .02f) s.ln = fmaxf(s.ln, .22f * ss(.07f, .02f, fminf(hk, 1 - hk)) * ss(.1f, .4f, ns(p * 2.3f))); }
// the fire down a crack: seam metres from its middle, w its half width, hot 0..1. White-hot middle, orange, a red-brown edge. Adds own light.
static bool ember(Sf &s, float seam, float w, float hot) { float k = seam / w; if (k > 2.2f || hot < .03f) return false; float br = .8f + .3f * ns(s.p * 6.f) + .2f * ns(s.p * 23.f); float h = hot * br * ss(1.15f, .1f, k);
  if (k < 1.05f) { s.al = h > .62f ? mix3(V(1, .60f, .16f), V(1, .84f, .50f), ss(.62f, .98f, h)) : h > .26f ? mix3(V(.80f, .26f, .05f), V(1, .60f, .16f), ss(.26f, .62f, h)) : mix3(V(.10f, .03f, .02f), V(.80f, .26f, .05f), ss(0, .26f, h)); s.em = V(1, 1, 1) * .02f; s.ln = 0; s.wet = 0; return true; }
  s.gv = s.gv + V(.75f, .23f, .04f) * (hot * .42f * ss(2.2f, 1, k)); return false; }
// ---------------------------------------------------------------- ASH CLOUDS AND STEAM
// Heaped cloud: lobes on lobes, meeting in creases. q on the cloud's own plain surface, R the size of the great lobes. Metres out.
static float heaped(v3 q, float R, float seed, int o = 3) { float s = 0, a = R; v3 p = q + V(seed * 13, seed * 5, 0); for (int i = 0; i < o; i++) { if (a < PX * 2.5f) break; v3 w = p + .3f * a * V(ns(p * (1 / a)), ns(p * (1 / a) + V(4, 0, 0)), 0); Vo v = voro(w * (.8f / a)); s += a * (.62f * sqrtf(fmaxf(0, .95f - v.a * v.a)) - .35f) * (.75f + .5f * v.r); a *= .40f; p = p + V(1.7f, 3.1f, .7f); } return s; }
// Rolling smoke: great soft masses with smaller ones on their backs, the valleys between them round, never creased. For ash columns and storm cloud (with skyink under .1).
static float rolling(v3 q, float R, float seed, int o = 3) { float s = 0, a = R; v3 p = q + V(seed * 13, seed * 5, 0); { v3 w = p * (.62f / R); w = w + .25f * V(ns(w * 1.3f), ns(w * 1.3f + V(4, 0, 0)), 0); int X = (int)floorf(w.x), Y = (int)floorf(w.y), Z = (int)floorf(w.z); float m = 0; for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { uint32_t h = hi3(X + i, Y + j, Z + k); v3 r = V(X + i + (h & 1023) / 1023.f, Y + j + ((h >> 10) & 1023) / 1023.f, Z + k + ((h >> 20) & 1023) / 1023.f) - w; float d = dot(r, r); if (d < 1.6f) m += expf(-7.f * d); } s += a * (.55f + .11f * logf(m + .004f)); }
  float n0 = 0; for (int i = 1; i < o; i++) { a *= .42f; if (a < PX * 3) break; p = V(p.y * .6f + p.x * .8f, p.y * .8f - p.x * .6f, p.z) + V(1.7f, 3.1f, .7f) * R; float n = ns(p * (.75f / a) + V(n0, 0, 0)); n0 = n; s += a * .62f * (sqrtf(n * n + .02f) * 1.6f - .45f); } return s; }
// a rising column from a, bending through the points; r the radius at each. Plain surface only: subtract heaped(onto(...)).
struct Puff { v3 p; float r; };
static float column(v3 p, const Puff *c, int n, float k) { float d = 1e3f; for (int i = 0; i + 1 < n; i++) { v3 a = c[i].p, b = c[i + 1].p, ab = b - a; float h = sat(dot(p - a, ab) / dot(ab, ab)); d = i ? smin(d, len(p - a - ab * h) - mixf(c[i].r, c[i + 1].r, h), k) : len(p - a - ab * h) - mixf(c[i].r, c[i + 1].r, h); } return d; }
// how thick torn, rising steam is at p: root r0 wide at c, height h, drifting with `lean` metres sideways. 0..1
static float steamAt(v3 p, v3 c, float r0, float r1, float h, float lean, float seed) { float t = (p.y - c.y) / h; if (t < 0 || t > 1.15f) return 0; float r = mixf(r0, r1, powf(sat(t), .75f)); v3 q = V(p.x - c.x - lean * t * t - .45f * r * ns(V(p.y * .55f, seed, 1)), 0, p.z - c.z); float d = len(q) / r; if (d > 1.25f) return 0; float n = fbm(V(p.x * (1.0f / r), p.y * (.55f / r) - seed, p.z * (1.0f / r)) * 1.7f + V(seed * 3, 0, 0), 3); return sat(ss(1.2f, .25f, d) * 1.1f + 1.3f * n - .28f) * ss(1.15f, .55f, t) * ss(0, .04f, t); }
// ---------------------------------------------------------------- HALL TIMBER, FROST AND CHAR
// Old hewn wood: u metres along the grain, v across it. Colour, long grain lines, a few checks (the splits of drying). line: how strong the pen is
static void oldWood(Sf &s, float u, float v, float seed, v3 dark, v3 pale, float line = .5f) { float w = v * 34 + 2.6f * ns(V(u * .55f, v * 5, seed)) + 1.1f * ns(V(u * 2.3f, v * 14, seed + 3)); float f = fr(w), n = ns(V(u * .8f, v * 11, seed + 5)); s.al = mix3(dark, pale, .5f + .45f * n) * (.88f + .20f * f); s.wet = .12f; s.gl = 10;
  if (s.px < .016f) { s.ln = fmaxf(s.ln, line * ss(.13f, .04f, fminf(f, 1 - f)) * ss(-.15f, .35f, ns(V(u * 1.3f, v * 8, seed + 9)))); float ck = fabsf(ns(V(u * .45f, v * 7, seed + 11))) ; s.ln = fmaxf(s.ln, .9f * ss(.045f, .012f, ck) * ss(.15f, .45f, ns(V(u * .7f, v * 2, seed + 13)))); } }
// Wood burnt to scales: small plates that shrank apart. heat 0..1 leaves fire in the gaps. u along the grain, v across, w the third way
static float charScale(v3 q, float &h) { Vo o = voro(V(q.x * 4.6f, q.y * 15, q.z * 15) + .22f * V(ns(q * 9), ns(q * 9 + V(4, 0, 0)), 0)); h = o.r; return (o.b - o.a) * .045f; }
static void charWood(Sf &s, v3 q, float heat) { float h, e = charScale(q, h); s.al = mix3(V(.075f, .070f, .071f), V(.19f, .18f, .18f), h * h) * (1 + .3f * ns(q * 9)); s.wet = .5f; s.gl = 20; if (s.px < .012f) s.ln = fmaxf(s.ln, .7f * ss(.007f, .0015f, e));
  float n0 = ns(V(q.x * .5f, q.y * 5.5f, q.z * 5.5f + 7)), gy = fabsf(ns(V(q.x * .5f, q.y * 5.5f + .05f, q.z * 5.5f + 7)) - n0) * 110, ck = fabsf(n0) / fmaxf(gy, 7.f), on = ss(-.05f, .35f, ns(V(q.x * .8f, q.y * 2, q.z * 2 + 3))); s.ln = fmaxf(s.ln, .9f * on * ss(.007f, .002f, ck)); if (heat < .04f) return; if (ember(s, ck, .0075f, heat * on * 1.15f * ss(10, 26, gy))) return;      // the long splits keep the fire
  float loc = heat * ss(.30f, .85f, ns(q * V(1.1f, 2.2f, 2.2f) + V(4, 0, 0)) + .35f * ns(q * 5.f)); if (e < .003f) s.gv = s.gv + V(.55f, .16f, .03f) * (loc * .6f); }
// Rime: frost needles that settled on what faces up and into the wind. k 0..1; makes a ragged white edge
static void rimed(Sf &s, float k, v3 wind) { v3 p = s.p; float f = k * 1.15f + .45f * s.n.y + .28f * dot(s.n, wind) + .32f * ns(p * 4.2f) + .22f * ns(p * 13.f) + .14f * ns(p * 39.f) + (s.px < .004f ? .16f * ns(p * V(90, 150, 90)) + .10f * ns(p * 260.f) : 0) - 1.0f; float a = ss(0, .10f, f); if (a <= 0) return; float th = ss(.06f, .55f, f + .10f * ns(p * 61.f)); s.al = mix3(s.al, V(.70f, .78f, .84f) * (1 + .10f * ns(p * 33.f)), a * (.34f + .60f * th)); s.wet *= 1 - a; s.ln *= 1 - .75f * th; if (s.em.x > 0 && a > .5f) s.em = V(0, 0, 0); }
// Interlace carved in a band: u round or across (period P), v along. Two strands that cross over and under. Metres out (0 ground .. amp), gap: to draw the strand's edge
static float interlace(float u, float v, float P, float amp, float &gap) { float a = v / P * 3.1416f, w = .13f * P, o = 0; gap = 9; for (int i = 0; i < 3; i++) { float ph = i * 2.0944f, x = .33f * P * sinf(a + ph), d = fabsf(u - x) * sqrtf(1 / (1 + sq(.33f * 3.1416f * cosf(a + ph)))) , over = .5f + .5f * cosf(2 * (a + ph) + i); float h = d < w ? amp * (.55f + .45f * over) * sqrtf(fmaxf(0, 1 - sq(d / w))) : 0; if (h > o) o = h; gap = fminf(gap, fabsf(d - w)); } return o; }
// A tongue of flame standing at the origin, h tall, r wide at its belly; it curls. Colour it with flameSurf (s.sky = 2: no pen on fire)
static float flame(v3 p, float h, float r, float seed) { float t = p.y / h; if (t < -.15f || t > 1.1f) return fmaxf(len(V(p.x, p.y - h * .5f, p.z)) - h * .62f, .03f); t = clampf(t, 0, 1); float cx = r * (1.1f * t * sinf(t * 4.2f + seed) + .35f * sinf(t * 11 + seed * 3) * t), cz = r * .5f * t * sinf(t * 5 + seed * 2); float w = r * (.55f + 1.35f * t) * powf(1 - t, 1.15f) * 1.25f * (.30f + .70f * ss(0, .22f, t)) + .002f; return (len2(p.x - cx, p.z - cz) - w) * .55f; }
static void flameSurf(Sf &s, float t, float core) { v3 c = mix3(V(1, .88f, .52f), V(1, .62f, .16f), ss(.0f, .55f, t + .35f * core)); c = mix3(c, V(.93f, .33f, .05f), ss(.45f, 1.05f, t + .40f * core)); c = mix3(c, V(1, .97f, .80f), ss(.50f, .15f, core) * ss(.62f, .10f, t)); s.al = c; s.em = V(.05f, .05f, .05f); s.sky = 2; s.ln = 0; s.wet = 0; }
