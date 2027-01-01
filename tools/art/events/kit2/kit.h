// kit2/kit.h: an event picture built in real space (metres), then seen by a camera, then inked by ink.py. See ../README.md.
// (2026-12-23; the ray walk and the number helpers come from the fight rooms' art/party/scenes/room3/march.h)
// Axes: X right, Y up, Z away from the camera. A scene file defines  void build()  and includes "main.h" at its foot.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <string>
#include <vector>
#include <functional>
#include <algorithm>
#include <sys/mman.h>
#include <fcntl.h>
#include <unistd.h>
struct v3 { float x, y, z; };
struct v2 { float x, y; };
#define IN static inline __attribute__((always_inline))
IN v3 V(float x, float y, float z) { return {x, y, z}; }
IN v3 operator+(v3 a, v3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
IN v3 operator-(v3 a, v3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
IN v3 operator*(v3 a, v3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
IN v3 operator*(v3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
IN v3 operator*(float k, v3 a) { return a * k; }
IN v3 operator-(v3 a) { return {-a.x, -a.y, -a.z}; }
IN float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
IN v3 cross(v3 a, v3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
IN float len(v3 a) { return sqrtf(dot(a, a)); }
IN float len2(float x, float y) { return sqrtf(x * x + y * y); }
IN v3 nrm(v3 a) { float l = len(a); return l > 1e-9f ? a * (1 / l) : a; }
IN float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
IN float sat(float x) { return clampf(x, 0, 1); }
IN float mixf(float a, float b, float t) { return a + (b - a) * t; }
IN v3 mix3(v3 a, v3 b, float t) { return a + (b - a) * t; }
IN float ss(float a, float b, float x) { float t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); }   // smoothstep; a > b also works
IN float fr(float x) { return x - floorf(x); }
IN float sq(float x) { return x * x; }
// colour from 0xRRGGBB, in the picture's own (sRGB) numbers: ink.py works in them too
IN v3 hex(uint32_t c) { return {((c >> 16) & 255) / 255.f, ((c >> 8) & 255) / 255.f, (c & 255) / 255.f}; }
// ---------------------------------------------------------------- joining shapes
IN float smin(float a, float b, float k) { float h = fmaxf(k - fabsf(a - b), 0) / k; return fminf(a, b) - h * h * k * .25f; }
IN float smax(float a, float b, float k) { return -smin(-a, -b, k); }
IN v3 rotY(v3 p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x - s * p.z, p.y, s * p.x + c * p.z}; }
IN v3 rotX(v3 p, float a) { float c = cosf(a), s = sinf(a); return {p.x, c * p.y - s * p.z, s * p.y + c * p.z}; }
IN v3 rotZ(v3 p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x - s * p.y, s * p.x + c * p.y, p.z}; }
// ---------------------------------------------------------------- chance and noise
IN uint32_t hu(uint32_t x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
IN uint32_t hi3(int x, int y, int z) { return hu((uint32_t)x * 0x9E3779B1u ^ hu((uint32_t)y * 0x85EBCA77u ^ hu((uint32_t)z * 0xC2B2AE3Du + 0x27D4EB2Fu))); }
IN float h1(int x, int y = 0, int z = 0) { return hi3(x, y, z) * (1.f / 4294967296.f); }
// smooth noise in -1..1
static float ns(v3 p) {
  float fx = floorf(p.x), fy = floorf(p.y), fz = floorf(p.z); int x = (int)fx, y = (int)fy, z = (int)fz;
  float u = p.x - fx, v = p.y - fy, w = p.z - fz; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  float a = mixf(mixf(h1(x, y, z), h1(x + 1, y, z), u), mixf(h1(x, y + 1, z), h1(x + 1, y + 1, z), u), v);
  float b = mixf(mixf(h1(x, y, z + 1), h1(x + 1, y, z + 1), u), mixf(h1(x, y + 1, z + 1), h1(x + 1, y + 1, z + 1), u), v);
  return (a + (b - a) * w) * 2 - 1;
}
static float fbm(v3 p, int o) { float s = 0, a = .5f; for (int i = 0; i < o; i++) { s += a * ns(p); p = V(p.y * 1.63f + p.x * 1.22f + 7.1f, p.y * 1.22f - p.x * 1.63f + 3.7f, p.z * 2.03f + 1.3f); a *= .5f; } return s; }
// nearest-cell distances (F1, F2) with a chance number for the cell: pebbles, barnacles, cracked mud

struct Vo { float a, b, r; };
static Vo voro(v3 p) { int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); Vo o{9, 9, 0};
  for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { uint32_t h = hi3(X + i, Y + j, Z + k);
    v3 q = {X + i + (h & 1023) / 1023.f - p.x, Y + j + ((h >> 10) & 1023) / 1023.f - p.y, Z + k + ((h >> 20) & 1023) / 1023.f - p.z}; float d = dot(q, q);
    if (d < o.a) { o.b = o.a; o.a = d; o.r = hu(h) * (1.f / 4294967296.f); } else if (d < o.b) o.b = d; }
  o.a = sqrtf(o.a); o.b = sqrtf(o.b); return o; }
static thread_local float PX = .01f; static thread_local int SHAD = 0;   // size of one picture point here (finer marks are left out); 1 while asking for a shadow
static const float PI = 3.14159265f;
// ---------------------------------------------------------------- shapes (centred at the origin)
IN float box(v3 p, v3 b, float r = 0) { float x = fabsf(p.x) - b.x + r, y = fabsf(p.y) - b.y + r, z = fabsf(p.z) - b.z + r;
  return sqrtf(sq(fmaxf(x, 0)) + sq(fmaxf(y, 0)) + sq(fmaxf(z, 0))) + fminf(fmaxf(x, fmaxf(y, z)), 0) - r; }
IN float ell(v3 p, v3 r) { float k0 = len(V(p.x / r.x, p.y / r.y, p.z / r.z)), k1 = len(V(p.x / (r.x * r.x), p.y / (r.y * r.y), p.z / (r.z * r.z))); return k0 < 1e-4f ? -fminf(r.x, fminf(r.y, r.z)) : k0 * (k0 - 1) / k1; }
IN float cylY(v3 p, float r, float h, float e = 0) { float a = len2(p.x, p.z) - r + e, b = fabsf(p.y) - h + e; return fminf(fmaxf(a, b), 0) + len2(fmaxf(a, 0), fmaxf(b, 0)) - e; }
IN float cylX(v3 p, float r, float h, float e = 0) { return cylY(V(p.y, p.x, p.z), r, h, e); }
IN float cylZ(v3 p, float r, float h, float e = 0) { return cylY(V(p.x, p.z, p.y), r, h, e); }
IN float torY(v3 p, float R, float r) { return len2(len2(p.x, p.z) - R, p.y) - r; }
// a round-ended limb a..b, radius ra..rb;  coneT also tells how far along (0..1)
IN float cone(v3 p, v3 a, v3 b, float ra, float rb) { v3 pa = p - a, ba = b - a; float h = sat(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - mixf(ra, rb, h); }
IN float coneT(v3 p, v3 a, v3 b, float ra, float rb, float &h) { v3 pa = p - a, ba = b - a; h = sat(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - mixf(ra, rb, h); }
// a turned thing: the outline (r, y) as a line of points, wall `t` thick (t < 0: solid, the points then run foot to lip on the outside)
struct Prof { std::vector<v2> a; float t; bool solid; };
static float lathe(v3 p, const Prof &P) { float r = len2(p.x, p.z), y = p.y, d = 99, s = 1; int n = P.a.size();
  for (int i = 0; i + 1 < n; i++) { v2 a = P.a[i], b = P.a[i + 1]; float ex = b.x - a.x, ey = b.y - a.y, wx = r - a.x, wy = y - a.y, h = sat((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = fminf(d, len2(wx - ex * h, wy - ey * h)); }
  if (P.solid) { bool in = false; auto cross_ = [&](v2 a, v2 b) { if ((a.y > y) != (b.y > y) && r < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) in = !in; }; for (int i = 0; i + 1 < n; i++) cross_(P.a[i], P.a[i + 1]); cross_(P.a[n - 1], {0, P.a[n - 1].y}); cross_({0, P.a[0].y}, P.a[0]);
    if (r < P.a[0].x && P.a[0].x > 0) d = fminf(d, fabsf(y - P.a[0].y)); if (r < P.a[n - 1].x) d = fminf(d, fabsf(y - P.a[n - 1].y)); s = in ? -1 : 1; return s * d - P.t; }
  return d - P.t; }
// ---------------------------------------------------------------- where a thing stands and how it is turned
struct M3 { v3 x, y, z; };                                   // the thing's own axes, said in world terms
struct Tf { M3 R; v3 t; };
IN v3 mul(const M3 &R, v3 q) { return R.x * q.x + R.y * q.y + R.z * q.z; }
IN v3 inv(const M3 &R, v3 p) { return {dot(p, R.x), dot(p, R.y), dot(p, R.z)}; }
IN v3 toL(const Tf &T, v3 p) { return inv(T.R, p - T.t); }
IN v3 toW(const Tf &T, v3 q) { return mul(T.R, q) + T.t; }
static M3 I3() { return {{1, 0, 0}, {0, 1, 0}, {0, 0, 1}}; }
static M3 mulM(const M3 &A, const M3 &B) { return {mul(A, B.x), mul(A, B.y), mul(A, B.z)}; }
// turns, in degrees: yaw about Y (+ turns the thing's +X toward +Z, away from us), pitch about X, roll about Z (+ lifts +X)
static M3 yaw(float a) { a *= PI / 180; float c = cosf(a), s = sinf(a); return {{c, 0, s}, {0, 1, 0}, {-s, 0, c}}; }
static M3 pitch(float a) { a *= PI / 180; float c = cosf(a), s = sinf(a); return {{1, 0, 0}, {0, c, s}, {0, -s, c}}; }
static M3 roll(float a) { a *= PI / 180; float c = cosf(a), s = sinf(a); return {{c, s, 0}, {-s, c, 0}, {0, 0, 1}}; }
static M3 turn(float y, float p = 0, float r = 0) { return mulM(yaw(y), mulM(pitch(p), roll(r))); }
// axes from a main direction (becomes +X) and a hint for up (+Y)
static M3 along(v3 d, v3 up = {0, 1, 0}) { v3 x = nrm(d); if (fabsf(dot(x, nrm(up))) > .98f) up = fabsf(x.y) > .9f ? V(0, 0, 1) : V(0, 1, 0); v3 y = nrm(up - x * dot(up, x)); v3 z = cross(x, y); return {x, y, z}; }
// axes from the way it faces (+Z) and up (+Y): heads, chests, hands
static M3 facing(v3 f, v3 up = {0, 1, 0}) { v3 z = nrm(f); if (fabsf(dot(z, nrm(up))) > .985f) up = fabsf(z.y) > .9f ? V(0, 0, 1) : V(0, 1, 0); v3 y = nrm(up - z * dot(up, z)); return {cross(y, z), y, z}; }
// ---------------------------------------------------------------- what things are made of
struct Sf { v3 p, q, n, v; float Z, px; v3 al, em; float wet, gl, ln, mirror, clear, hat, pen; int sub; float seed; const struct Obj *o; };
enum Kind { PLAIN, WOOD, STONE, ROCK, IRON, BRASS, GOLD, CLOTH, LEATHER, SKIN, HAIR, BONE, SNOW, ICE, MUD, WATER, GLOW, ROPE, WAX, STRAW, PAPER, VOIDK, GLASS, WEED };
struct Mat { int k; v3 a, b; float wet = .1f, gl = 24, sc = 1; };    // a, b: its two colours; sc: scale of its marks
static Mat mat(int k, uint32_t a, uint32_t b, float wet = .1f, float gl = 24, float sc = 1) { return {k, hex(a), hex(b), wet, gl, sc}; }
struct Obj { int part = 0; std::function<float(v3)> f; Tf T; v3 c; float r; Mat m; int id; float k = .85f, seed = 0; float hat = -1 /* pen strokes in its shade: 0 none .. 1; -1: as its material has them */, pen = 1 /* its outline: 0 none (snow in the air, steam, light) .. 1 */; bool shad = true, eye = true; std::function<void(Sf &)> paint; std::function<v3(v3)> tex; int sub = 0; v3 hb = {0, 0, 0}; /* half sizes of a box that holds it, if one fits better than the ball */ };
static std::vector<Obj *> OB; static std::vector<Tf> TS = {{I3(), {0, 0, 0}}}; static int GID = 0, NID = 1; static float NSEED = 1;
// things placed inside at(...) live in that thing's own space
template <class F> static void at(v3 t, M3 R, F f) { const Tf &P = TS.back(); TS.push_back({mulM(P.R, R), toW(P, t)}); f(); TS.pop_back(); }
template <class F> static void at(v3 t, F f) { at(t, I3(), f); }
// what can be pressed in the game (Cole, 2026-12-30: "clickable objects/ body parts that let you decide for events"): everything added inside part("name", ...) carries that name; main.h writes who is seen where into <prefix>.p
static std::vector<std::string> PARTS = {""}; static int PART = 0;
template <class F> static void part(const char *n, F f) { int o = PART; size_t i = 1; while (i < PARTS.size() && PARTS[i] != n) i++; if (i == PARTS.size()) PARTS.push_back(n); PART = i; float sd = NSEED; f(); PART = o; NSEED = sd + 60.9f; /* whatever is taken from it, all that follows stays as it was */ }
// GONE("name"): it has been taken already (EV_GONE=name,name): the picture of what is left
static bool GONE(const char *n) { const char *e = getenv("EV_GONE"); return e && (std::string(",") + e + ",").find(std::string(",") + n + ",") != std::string::npos; }
// what is only there before or only after a choice, or has more pieces then: inside always([&] { ... }) it may add as much or as little as it likes, and the grain, folds and weeds of all that follows stay as they were
template <class F> static void always(F f) { float sd = NSEED; f(); NSEED = sd + 31.3f; }
// everything added inside one(...) counts as one thing: no outline is drawn where its pieces meet
template <class F> static void one(F f) { int o = GID; GID = NID++; f(); GID = o; }
static v3 W(v3 q) { return toW(TS.back(), q); }                       // this space's point, in the world
// add a shape: c, r a ball that holds all of it (own space). f(q): distance in own space. Returns it, to set .paint, .k (step care), .tex
static Obj &add(v3 c, float r, Mat m, std::function<float(v3)> f) { Obj *o = new Obj; o->f = f; o->T = TS.back(); o->c = toW(o->T, c); o->r = r; o->m = m; o->id = GID ? GID : NID++; if (m.k == GLOW && r < .025f) o->pen = 0; /* motes, sparks, flakes: no line round them */ o->seed = NSEED; o->part = PART; NSEED += 1.37f; OB.push_back(o); return *o; }
// a region of a thing (region(p) < 0, own space) can be pressed by itself: the same surface again, a hair in front of it, under another name. No line is drawn round it. c, r: a ball that holds the region
template <class F> static void skin(const char *n, Obj &o, v3 c, float r, F region, float lift = .0020f) { auto tf = o.f; auto tp = o.paint; auto tx = o.tex; Obj *O = &o; float s0 = NSEED; part(n, [&] { Obj &k = add(c, r, O->m, [=](v3 p) { float r_ = region(p); return tf(p) - lift * ss(.0f, -.010f, r_) + .2f * fminf(fmaxf(r_, 0), .05f); /* it runs out to nothing at its edge and dips under: cut off square there, its side was drawn as a line across the soil */ }); k.k = fminf(O->k, .6f); k.pen = 0; k.hat = O->hat; k.seed = O->seed; k.id = O->id; k.paint = tp; k.tex = tx; k.shad = false; }); NSEED = s0; }
// ---------------------------------------------------------------- the camera and the lights
struct Cam { v3 e; M3 R; float f; } CAM; static int PW = 600, PH = 540;
static void camera(v3 eye, v3 look, float fov, float tilt = 0) { v3 z = nrm(look - eye), x = nrm(cross(V(0, 1, 0), z)), y = cross(z, x); M3 R = {x, y, z}; CAM = {eye, mulM(R, roll(tilt)), PW / 2 / tanf(fov * PI / 360)}; }
struct Lamp { v3 p, c; float I, r; int sh; float soft = 7; };
static std::vector<Lamp> LAMPS; static v3 SUND = {0, 1, 0}; static float SUNI = 0, SUNK = 10; static v3 RIM = {-.5f, .62f, -.6f};
static std::function<float(v3)> GOBO;                                  // how much of the sun gets to p past things not drawn (a window's bars): 0..1
static void sun(v3 toLight, float I = 1, float soft = 10) { SUND = nrm(toLight); SUNI = I; SUNK = soft; }
static void lamp(v3 p, uint32_t c, float I, float reach, int shadows = 1, float soft = 7) { LAMPS.push_back({p, hex(c), I, reach, shadows, soft}); }
// thick air: steam, smoke, fog, lit dust. d(p): thickness 0..; it is lit by the lamps and the sun
static std::function<float(v3)> AIR; static float AIR0 = 0, AIR1 = 10; static int AIRSH = 1; static v3 AIRCOL = {1, 1, 1};   /* its own colour: soot and storm cloud are dark */
static std::function<v3(v3)> AIRPAINT; /* set: the thick air has colours of its own, lit as this says (a storm in a jar) and lamps do not count */ static float AIRQ = 0; /* picture points of it for a unit; 0: half a one. 1.5 for a cloud whose edges are looked at */
static void air(float z0, float z1, std::function<float(v3)> d, int shadows = 1) { AIR = d; AIR0 = z0; AIR1 = z1; AIRSH = shadows; }
static std::string LOOKJ = "";
static void look(const char *json) { LOOKJ = json; }                    // ink.py settings for this picture, as JSON members
