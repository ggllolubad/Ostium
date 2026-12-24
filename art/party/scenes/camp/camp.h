// camp/camp.h: a fight room as the place of a camp, seen by someone who sits at its fire (2026-12-24). tools/art/camp_rooms.py puts it at the foot of any room3 room: the room's own ground,
// walls and lamps, a second camera (1.30 m up, tipped down .25), and a fire on the ground as one more lamp (the first of LAMPS), so that the room is really lit by it.
// The fire itself, its stones, the blanket and the company are layers of their own (camp_set.py, scripts/camp_fire.gd, scripts/camp_view.gd).
// Settings (camp/places.json): FX FZ where the fire burns, metres; SOOT how black the ground gets round it; CLEAR 1: what stands where the company sits is left out. LIGHT 1: a white card everywhere.
#pragma once
#ifndef SOOT
#define SOOT 1.f
#endif
#ifndef GLOSS_
#define GLOSS_ .35f
#endif
#ifndef CLEAR
#define CLEAR 1
#endif
#ifndef CLEARH
#define CLEARH .07f
#endif
#define CAMP .25f
#define CAMF 1150.f
#define CAMN .5f
#define FLOOR_Y FLY_
static float FLY_ = 0; static v3 CAMO = {FX, 1.30f, FZ - 4.02f};
// the clearing: from the fire to under the eye, as wide as the company sits
static float clearing(v3 p) { float x = fabsf(p.x - FX) - 3.05f - .12f * ns(V(p.z * 2, 1, 1)), z = fmaxf(p.z - FZ - .62f - .10f * ns(V(p.x * 2, 3, 1)), FZ - 3.7f - p.z), y = fmaxf(FLY_ + CLEARH - p.y, p.y - FLY_ - 2.3f); return fmaxf(fmaxf(x, z), y); }
static H map(v3 p) { H h = room_map(p);
#if CLEAR
  float c = clearing(p); if (-c > h.d) h.d = -c;
#endif
  return h; }
static H fl_props(v3 p) { return {99, 0}; }
static float groundY(float x, float z) { float y = 1.2f; for (int i = 0; i < 90; i++) { float d = room_map(V(x, y, z)).d; if (d < .0005f) break; y -= d * .8f; if (y < -.6f) break; } return y; }
static void fl_spots() {}
static void fl_lay() { VIS = 3; PX = .002f; float m[45], a = 9, b = -9; int n = 0;
  for (int i = 0; i < 9; i++) for (int j = 0; j < 5; j++) { float x = FX - 2.6f + .65f * i, z = FZ - 2.6f + .7f * j, g = groundY(x, z); m[n++] = g; a = fminf(a, g); b = fmaxf(b, g); }
  std::sort(m, m + n); FLY_ = m[n / 2]; if (const char *y = getenv("FLY")) FLY_ = atof(y); CAMO.y = 1.30f + FLY_; LAMPS[0].p = V(FX, FLY_ + .46f, FZ); LAMPS[0].I = getenv("FIRE") ? atof(getenv("FIRE")) : 7.5f; printf("ground %f from %f to %f\n", FLY_, a, b); }
// LOAM 0..1: earth seen from a man's height sitting: crumbs, small stones and grit in place of the soft bumps the fights' camera needs
#ifndef LOAM
#define LOAM 0
#endif
static float loam(v3 q, float &peb) { Vo a = voro(q * 21.f), b = voro(q * 47.f), c = voro(q * 7.3f); float h = .0048f * ss(.40f, .05f, a.a) * (a.r > .45f) + .0024f * ss(.42f, .05f, b.a) * (b.r > .3f); peb = 0; if (c.r > .86f) { float r = .10f + .13f * fr(c.r * 91.f); peb = ss(r, r * .72f, c.a); h += .020f * peb * sqrtf(fmaxf(0, 1 - sq(c.a / r))); } return h + .0035f * fbm(q * 9.f, 3); }
static void surf(Sf &s) { v3 p = s.p; bool own = s.id != SKYNO; room_surf(s); if (!own) return;
  if (s.n.y > .5f) s.wet *= GLOSS_;      // from here a wet floor is one white glare
  float r = len2((p.x - FX) * .92f, p.z - FZ) + .07f * ns(p * 5.f) + .03f * ns(p * 21.f);
  if (s.n.y > .3f && p.y < FLY_ + .3f) { float k = SOOT * ss(.62f, .26f, r); s.al = mix3(s.al, V(.045f, .040f, .038f) * (1 + .5f * ns(p * 60)), .92f * k); s.ln *= 1 - .6f * k; if (k > .5f) s.wet *= .3f; }
#if !LIGHT
  if (LOAM > 0 && s.n.y > .45f && p.y < FLY_ + .45f && s.px < .02f) { v3 q = V(p.x, 0, p.z); float e = .0022f, b0, b1, h0 = loam(q, b0), hx = (loam(q + V(e, 0, 0), b1) - h0) / e, hz = (loam(q + V(0, 0, e), b1) - h0) / e, k = LOAM * ss(.02f, .007f, s.px);
    s.n = nrm(s.n - V(hx, 0, hz) * (.75f * k)); s.al = s.al * (1 + k * (.26f * fbm(q * 6.f, 3) + .16f * ns(q * 85.f) + 9.f * (h0 - .004f))); s.al = mix3(s.al, V(.30f, .28f, .25f) * (.8f + .5f * ns(q * 40.f)), .75f * k * b0); }
#endif
#if LIGHT
  s.al = V(.07f, .07f, .07f); s.ln = 0; s.wet = 0; s.em = V(0, 0, 0);
#endif
}
