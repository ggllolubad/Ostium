enum { Q_GILT = Q_THING, Q_SEAG, Q_FUR, Q_SHELL, Q_WEEDS };
// the Drowned King's crown, fallen on its side: a gilt band with sea-green stones, antlers of drowned branches gilded over, green where the sea has had them
struct Limb { v3 a, b; float ra, rb; }; static std::vector<Limb> LMB; struct Bar_ { v3 c; float r; }; static std::vector<Bar_> BRN; struct Wd { v3 a, b; float w; }; static std::vector<Wd> WDS;
static v3 CA, CU, CW, CC; static const float CR_ = .116f, CHH = .030f;      // axis, two sides, middle; radius, half height
static v3 upg(v3 p, float m) { p.y = fmaxf(p.y, FLOOR_Y + m); return p; }
static v3 GRD; static const float BIG = .62f;            // the spot; built at its true size, laid at this one, so that it lies whole above the cards
static void thinglay(v3 g) { GRD = V(g.x, FLOOR_Y, g.z); CA = nrm(V(-.76f, .36f, -.50f)); CU = nrm(cross(V(0, 1, 0), CA)); CW = cross(CA, CU); CC = V(g.x, FLOOR_Y + CR_ * sqrtf(1 - CA.y * CA.y) + CHH * fabsf(CA.y) + .003f, g.z);
  for (int i = 0; i < 8; i++) { float t = i * .7854f + .25f + .2f * (RND(i, 61) - .5f); v3 r = CU * cosf(t) + CW * sinf(t), s = CW * cosf(t) - CU * sinf(t); float L = (.75f + .5f * RND(i, 62)) * 1.02f, sd = i & 1 ? 1 : -1; v3 p0 = CC + CA * CHH * .7f + r * CR_, p1 = p0 + (CA * .085f + r * .030f + s * (.018f * sd)) * L, p2 = p1 + (CA * .082f + r * .060f - s * (.030f * sd)) * L, p3 = p2 + (CA * .070f + r * .030f + s * (.034f * sd)) * L;
    p1 = upg(p1, .012f); p2 = upg(p2, .009f); p3 = upg(p3, .005f); LMB.push_back({p0, p1, .0125f, .0100f}); LMB.push_back({p1, p2, .0100f, .0075f}); LMB.push_back({p2, p3, .0075f, .0028f});
    v3 q1 = upg(p1 + (CA * .050f + s * (.062f * sd) + r * .030f) * L, .005f), q2 = upg(p2 + (CA * .062f - s * (.050f * sd) + r * .012f) * L, .004f), q3 = upg(q1 + (CA * .042f + r * .02f - s * (.012f * sd)) * L, .004f); LMB.push_back({p1, q1, .0080f, .0055f}); LMB.push_back({q1, q3, .0055f, .0022f}); LMB.push_back({p2, q2, .0062f, .0020f});
    for (int k = 0; k < 7; k++) { float u = RND(i * 9 + k, 63); v3 c = u < .5f ? p0 + (p1 - p0) * (u * 2) : p1 + (p2 - p1) * (u * 2 - 1); float an = 6.28f * RND(i * 9 + k, 64); BRN.push_back({c + (CU * cosf(an) + CW * sinf(an)) * .010f, .0035f + .0055f * RND(i * 9 + k, 65)}); } }
  for (int i = 0; i < 5; i++) { v3 p = LMB[(i * 11 + 1) % LMB.size()].b; for (int k = 0; k < 6; k++) { bool down = p.y < FLOOR_Y + .012f; float an = 6.28f * RND(i, 73) + 1.4f * (RND(i * 7 + k, 71) - .5f); v3 q = down ? p + V(cosf(an) * .030f, 0, sinf(an) * .030f) : p + V(.016f * (RND(i * 7 + k, 71) - .5f), -.034f, .016f * (RND(i * 7 + k, 72) - .5f)); q = upg(q, .0045f); WDS.push_back({p, q, .010f * (1 - k / 8.f)}); p = q; } } }
static void thing1(v3 p, H &h);
static void thing(v3 p, H &h) { H t = {99, 0}; thing1(GRD + (p - GRD) * (1 / BIG), t); put(h, t.d * BIG, t.id); }
static void thing1(v3 p, H &h) { float B = box(p - CC - CA * .10f, V(.42f, .37f, .42f)); if (B > .06f) { put(h, B, Q_GILT); return; }
  v3 q = p - CC; float y = dot(q, CA), u = dot(q, CU), w = dot(q, CW), r = len2(u, w), a = atan2f(w, u); float scal = CHH + .007f * fabsf(sinf(a * 4)); float bd = fmaxf(fabsf(r - CR_) - .0042f, fmaxf(y - scal, -y - CHH)); float rim = fminf(len2(r - CR_, y - scal + .003f), len2(r - CR_, y + CHH - .004f)) - .0062f; float d = smin(bd * .8f, rim, .003f);
  float n = 10, k = fr(a / 6.28318f * n + .5f) - .5f, ax = k * 6.28318f / n * CR_; v3 g = V(ax, y, r - CR_ - .004f); float bz = box(g, V(.013f, .014f, .005f), .003f); d = fminf(d, bz); put(h, d * .85f, Q_GILT); put(h, box(g - V(0, 0, .004f), V(.0088f, .0098f, .0045f), .003f) * .9f, Q_SEAG);
  float f = len2(r - CR_ + .010f, y + CHH - .002f) - .0125f - .0035f * ns(V(a * 16, y * 90, r * 90)) - .0016f * ns(p * 190); put(h, f * .7f, Q_FUR);
  float L = 9; for (auto &l : LMB) L = smin(L, cone(p, l.a, l.b, l.ra, l.rb), .006f); L += -.0014f * ns(p * 70) - .0008f * sinf(120 * dot(p, V(.6f, .5f, .7f)) + 6 * ns(p * 20)); put(h, L * .8f, Q_GILT);
  for (auto &b : BRN) { v3 o = p - b.c; float R = len(o); if (R > b.r * 3) { put(h, R - b.r * 1.6f, Q_SHELL); continue; } put(h, (R - b.r * (1 + .16f * sinf(atan2f(o.z, o.x) * 7))) * .7f, Q_SHELL); }
  for (auto &l : WDS) { v3 o = p; float c = cone(o, l.a, l.b, l.w * .5f, l.w * .5f); if (c < .03f) { v3 ab = nrm(l.b - l.a), si = nrm(cross(ab, V(0, 1, .2f))), up_ = cross(si, ab), k0 = p - l.a; float t = sat(dot(k0, ab) / len(l.b - l.a)); v3 m = p - (l.a + (l.b - l.a) * t); c = fmaxf(fabsf(dot(m, up_)) - .0016f, fmaxf(fabsf(dot(m, si)) - l.w * (1 + .3f * sinf(dot(p, ab) * 160)), fabsf(dot(m, ab)) - .004f)); } put(h, c * .7f, Q_WEEDS); } }
static void thingsurf(Sf &s) { v3 p = s.p; switch (s.id) {
  case Q_GILT: { float g = fbm(p * 9.f, 3) + .35f * ns(p * 40), v = ss(.02f, .34f, g); s.al = mix3(hex(0x9a7428), hex(0xd8ae52), .5f + .8f * ns(p * 26)); s.al = mix3(s.al, hex(0x3f7a68), .85f * v); s.al = mix3(s.al, hex(0x3a2a16), .6f * ss(.2f, .6f, ns(p * 17 + V(5, 5, 5)))); s.wet = 1.f - .6f * v; s.gl = 20; break; }
  case Q_SEAG: s.al = mix3(hex(0x1a5a58), hex(0x3fa896), .5f + .5f * ns(p * 50)); s.wet = 1.4f; s.gl = 60; break;
  case Q_FUR: s.al = mix3(hex(0x77746a), hex(0xb9b5a6), .5f + .8f * ns(p * 60)); s.ln = .35f * ss(.35f, .1f, fabsf(fr((p.x * 1.3f + p.z) * 150 + 2 * ns(p * 60)) - .5f)); break;
  case Q_SHELL: s.al = mix3(hex(0x7d7a6e), hex(0xc4bfae), .5f + .7f * ns(p * 120)); s.wet = .3f; break;
  case Q_WEEDS: weedSurf(s); break;
} }
