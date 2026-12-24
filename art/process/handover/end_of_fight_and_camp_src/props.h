// the things that lie there. SPOIL picks the scene
struct Bs { v3 c, u, v, n; };                                  // a place: centre, right, up, out of its face
static Bs flat(float x, float y, float z, float yaw) { float c = cosf(yaw), s = sinf(yaw); return {V(x, y, z), V(c, 0, s), V(-s, 0, c), V(0, 1, 0)}; }
static Bs lean(float x, float y, float z, float yaw, float back) { float c = cosf(yaw), s = sinf(yaw), cb = cosf(back), sb = sinf(back); v3 f = V(s, 0, -c); return {V(x, y, z), V(c, 0, s), V(-f.x * sb, cb, -f.z * sb), V(f.x * cb, sb, f.z * cb)}; }
static v3 loc(v3 p, const Bs &b) { v3 q = p - b.c; return V(dot(q, b.u), dot(q, b.v), dot(q, b.n)); }
enum { Q_CARD = 900, Q_BACK, Q_COIN, Q_LEATHER, Q_LINEN_, Q_CHWOOD, Q_CHIRON, Q_VELVET, Q_CORD, Q_TAGP, Q_STEELP, Q_GLASSP, Q_CHIPM, Q_SLIV, Q_GILT, Q_SEAG, Q_FUR, Q_SHELL, Q_WEEDS, Q_FLAME, Q_EMBER };
struct Cd { Bs b; float w, h; int id; };
static std::vector<Cd> CDS; static std::vector<Bs> COINS; static float COINR = .024f;
static float purse(v3 p, const Bs &b, float k, int &part);
#include "scene.h"
#ifndef HASJ
#endif
static float card(v3 p, const Cd &c, float th) { v3 q = loc(p, c.b); float r = fmaxf(fabsf(q.x) - c.w * .5f, fabsf(q.y) - c.h * .5f); if (r > .2f || fabsf(q.z) > .25f) return fmaxf(r, fabsf(q.z) - .05f); q.z -= .010f * (q.x * q.x / sq(c.w * .5f)) ; return box(q, V(c.w * .5f, c.h * .5f, th), .0015f) * .9f; }
static float coin(v3 p, const Bs &b) { v3 q = loc(p, b); float r = len2(q.x, q.y); if (r > COINR + .06f || fabsf(q.z) > .07f) return fmaxf(r - COINR, fabsf(q.z) - .004f); float rim = r > COINR * .84f ? .0008f : 0; return fmaxf(r - COINR * (1 + .02f * sinf(atan2f(q.y, q.x) * 5 + b.c.x * 90)), fabsf(q.z) - .0026f - rim); }
// a drawstring bag on its side, its mouth toward +u
static float purse(v3 p, const Bs &b, float k, int &part) { part = 0; v3 q = loc(p, b) * (1 / k); if (len(q) > .42f) return (len(q) - .30f) * k; float a = atan2f(q.y, q.z - .075f), t = sat((q.x - .02f) / .14f);
  float body = ell(q - V(-.02f, 0, .078f + .008f * ns(q * 9)), V(.145f, .125f, .085f)); v3 e = V(.10f, 0, .080f), f = V(.215f, .01f, .070f); float nk = cone(q, e, f, .048f, .066f); float d = smin(body, nk, .05f) - .0055f * sinf(a * 11 + 2 * ns(q * 6)) * t;
  float in = cone(q, e + V(.03f, 0, 0), f + V(.06f, 0, 0), .040f, .062f); d = fmaxf(d, -in); d = fmaxf(d, q.x - .235f - .012f * ns(V(a * 2, 1, 3)));
  float cd = len2(q.x - .115f, len2(q.y, q.z - .077f) - .056f) - .0065f; if (cd < d) { d = cd; part = 1; } float th = cone(q, V(.115f, -.055f, .05f), V(.02f, -.20f, .008f), .005f, .005f); th = fminf(th, cone(q, V(.02f, -.20f, .008f), V(.10f, -.27f, .006f), .005f, .005f)); if (th < d) { d = th; part = 1; } return fmaxf(d, -q.z + .001f) * k * .7f; }
static H props(v3 p) { H h = {99, 0};
  for (auto &c : CDS) put(h, card(p, c, c.id == Q_BACK ? .016f : .0028f), c.id);
  { static v3 lo = {9, 9, 9}, hi = {-9, -9, -9}; static bool k = false; if (!k) {
#pragma omp critical
    { if (!k) { v3 a = lo, b = hi; for (auto &c : COINS) { a = V(fminf(a.x, c.c.x), fminf(a.y, c.c.y), fminf(a.z, c.c.z)); b = V(fmaxf(b.x, c.c.x), fmaxf(b.y, c.c.y), fmaxf(b.z, c.c.z)); } lo = a; hi = b; k = true; } } }
    float B = COINS.empty() ? 99 : box(p - (lo + hi) * .5f, (hi - lo) * .5f + V(.05f, .05f, .05f)); if (B > .08f) put(h, B, Q_COIN); else for (auto &c : COINS) put(h, coin(p, c), Q_COIN); }
  scene(p, h); return h; }
static H map(v3 p) { H h = room_map(p); if (VIS & 1) { H q = props(p); if (q.d < h.d) h = q; } return h; }
#ifndef CLOSE
#define CLOSE 1.f
#endif
// the rooms were drawn to be seen from six metres; from one and a half the ground needs its own grain: tooling, pits, hair cracks, grime trodden in
static float grain(v3 p) { v3 q = V(p.x, 0, p.z); float a = fbm(q * 19.f, 4) * .0042f + .0011f * ns(q * 160); v3 r = V(q.x * .82f + q.z * .57f, 0, q.z * .82f - q.x * .57f); a += .0011f * sinf(r.x * 210 + 9 * ns(q * 7)) * ss(.0f, .4f, ns(q * 3.3f + V(4, 0, 4))); Vo o = voro(q * 62); if (o.r > .86f - .25f * ns(q * 4.5f)) a -= .0032f * ss(.34f, .10f, o.a); return a * CLOSE; }
static void closeup(Sf &s) { v3 p = s.p; if (s.n.y < .55f || s.wet < 0 || s.id == WATER_ID) return; const float e = .0022f; float g0 = grain(p), gx = (grain(p + V(e, 0, 0)) - g0) / e, gz = (grain(p + V(0, 0, e)) - g0) / e; s.n = nrm(s.n - V(gx, 0, gz) * .85f); v3 q = V(p.x, 0, p.z); float f = fbm(q * 5.f + V(3, 0, 8), 4), m = ns(q * 210);
  s.al = s.al * (1 + CLOSE * (.30f * f + .10f * m)); s.al = mix3(s.al, s.al * V(.46f, .44f, .42f), CLOSE * .75f * ss(.10f, .45f, fbm(q * 2.3f + V(9, 0, 1), 4))); s.al = mix3(s.al, s.al * V(1.28f, 1.26f, 1.20f), CLOSE * .6f * ss(.18f, .5f, fbm(q * 8.f, 3)));
  Vo o = voro(q * 62); if (o.r > .86f - .25f * ns(q * 4.5f)) s.al = s.al * (1 - .5f * CLOSE * ss(.30f, .12f, o.a));
  // hair cracks: short, jagged, in a few places only
  v3 w = q * 2.4f + V(.10f * ns(q * 9) + .05f * ns(q * 31), 0, .10f * ns(q * 9 + V(7, 0, 7)) + .05f * ns(q * 31 + V(3, 0, 1))); Vo c = voro(V(w.x, .5f, w.z)); float cr = c.b - c.a, k = ss(.08f, .30f, ns(q * 2.6f + V(2, 0, 5))); s.ln = fmaxf(s.ln, .75f * CLOSE * k * ss(.013f * k, .003f, cr)); }
static void surf(Sf &s) { v3 p = s.p; float n = fbm(p * 14.f, 3), m = ns(p * 60);
  if (s.id < 900 || s.id > 999) { room_surf(s);
#if SPOIL == 5
  closeup(s);
#endif
  if (s.n.y > .4f && p.y < .35f && s.id != SKYNO) { float b = blood(p); if (b < .7f && JOINT < .055f && s.ln > .35f) b = fmaxf(b, .8f * ss(.055f, .02f, JOINT)); if (b > 0 || SOAK > 0) { v3 k = s.al * V(.50f, .10f, .085f) + hex(0x1e0303) * .5f; s.al = s.al * mix3(V(1, 1, 1), V(.62f, .50f, .48f), SOAK * (1 - b)); s.al = mix3(s.al, k, sat(b)); s.wet = mixf(s.wet, .8f, b); s.gl = 34; } } return; }
  switch (s.id) {
  case Q_CARD: s.al = V(.80f, .80f, .80f); s.ln = 0; break;
  case Q_BACK: s.al = V(.80f, .80f, .80f); break;
  case Q_COIN: { s.al = mix3(hex(0xa67c2c), hex(0xdcb65a), .5f + .8f * n); s.wet = .9f; s.gl = 18; for (auto &c : COINS) { v3 q = loc(p, c); float r = len2(q.x, q.y); if (r < COINR * 1.05f && fabsf(q.z) < .0042f) { float x = fminf(fabsf(q.x), fabsf(q.y)); s.ln = .75f * fmaxf(ss(.0022f, .0008f, fabsf(r - COINR * .80f)), (r < COINR * .66f) * ss(.0022f, .0009f, fabsf(x - .0022f))); break; } } break; }
  case Q_LEATHER: s.al = mix3(hex(0x4a3020), hex(0x7a5434), .5f + .7f * n) * (1 + .08f * m); s.wet = .35f; s.gl = 14; break;
  case Q_LINEN_: { clothSurf(s); break; }
  case Q_CHWOOD: chestSurf(s); break;
  case Q_CHIRON: blackIron(s, .8f); s.al = s.al * 1.25f; break;
  case Q_STEELP: s.al = mix3(hex(0x6a7074), hex(0x9aa0a0), .5f + .6f * n); s.al = mix3(s.al, hex(0x6b4329), .5f * ss(.1f, .5f, ns(p * 11))); s.wet = .9f; s.gl = 30; break;
  case Q_VELVET: s.al = mix3(hex(0x4c1a1c), hex(0x6e2826), .5f + .6f * n) * (1 + .10f * m); break;
  case Q_CORD: s.al = hex(0x9a8458) * (1 + .3f * n); s.ln = .5f * ss(.3f, .1f, fabsf(fr((p.x + p.y + p.z) * 90) - .5f)); break;
  case Q_GILT: { float g = fbm(p * 9.f, 3) + .35f * ns(p * 40), v = ss(.02f, .34f, g); s.al = mix3(hex(0x9a7428), hex(0xd8ae52), .5f + .8f * ns(p * 26)); s.al = mix3(s.al, hex(0x3f7a68), .85f * v); s.al = mix3(s.al, hex(0x3a2a16), .6f * ss(.2f, .6f, ns(p * 17 + V(5, 5, 5)))); s.wet = 1.f - .6f * v; s.gl = 20; break; }
  case Q_SEAG: s.al = mix3(hex(0x1a5a58), hex(0x3fa896), .5f + .5f * ns(p * 50)); s.wet = 1.4f; s.gl = 60; break;
  case Q_FUR: s.al = mix3(hex(0x77746a), hex(0xb9b5a6), .5f + .8f * ns(p * 60)); s.ln = .35f * ss(.35f, .1f, fabsf(fr((p.x * 1.3f + p.z) * 150 + 2 * ns(p * 60)) - .5f)); break;
  case Q_SHELL: s.al = mix3(hex(0x7d7a6e), hex(0xc4bfae), .5f + .7f * ns(p * 120)); s.wet = .3f; break;
  case Q_WEEDS: weedSurf(s); break;
#if SPOIL == 8 || SPOIL == 9
  case Q_FLAME: { float t = sat((p.y - .05f) / .40f) + .22f * ns(V(p.x * 26, p.y * 9, p.z * 26)); s.al = mix3(hex(0xffd878), hex(0xd84a10), ss(.0f, .75f, t)); s.em = s.al * .25f; s.sky = 2; break; }
  case Q_EMBER: { float g = ss(-.05f, .5f, ns(p * 46)); s.al = mix3(hex(0x2a1a14), hex(0xf06a20), g); s.em = hex(0xff6a1c) * (.9f * g); break; }
#endif
  case Q_SLIV: s.al = mix3(hex(0x5a4730), hex(0x94805a), .5f + .8f * ns(p * 7)); break;
  case Q_CHIPM: { int k = s.id; { VIS = 3; H q = room_map(V(p.x, p.y - .02f, p.z)); s.id = q.id % 1000; } room_surf(s); s.id = k; s.p = p; s.al = s.al * 1.15f; s.ln *= .3f; break; }
  case Q_TAGP: s.al = hex(0xc9b78c); break;
  }
#if SPOIL >= 5 && SPOIL < 8
  if (s.id >= Q_GILT) { float b = ss(.030f + .012f * ns(p * 30), .012f, p.y - FLY_) * ss(.03f, -.01f, (blood(p), JOINT)); s.al = mix3(s.al, s.al * V(.45f, .09f, .08f) + hex(0x240404) * .5f, b); }
#endif
}
