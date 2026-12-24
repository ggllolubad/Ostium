#define SIX 1
#define WHO 30
#include "shroud.h"
#include "mix.h"
#include "man.h"
static void light5() { sun({.80f, .42f, .42f}, 2.1f, 7); lamp({-1.9f, 2.1f, 4.5f}, 0xb4c0bc, 5.0f, 6.f, 1, 6); lamp({.1f, T + .85f, ZF - .35f}, 0xffc08a, .75f, 1.5f, 0); lamp({.3f, 1.5f, .8f}, 0xa4aca8, .85f, 5, 0); look("\"sun\":\"#b8c4c0\",\"sunk\":1.45,\"near\":2.6,\"amb\":\"#33383a\",\"ambk\":0.72,\"airk\":0.0,\"fill\":\"#66706e\",\"fillk\":0.30,\"bg\":\"#000000\",\"sheen\":0.55,\"vig\":0.0,\"line\":[1.0,2.2]"); }
static void camM() { float m = envf("CAM", 0); if (m == 0) camera({0, 1.20f, 1.05f}, {0, 1.20f, 2.f}, FOV); else if (m == 1) camera({.0f, 1.32f, 2.35f}, {-.02f, 1.08f, 3.86f}, 32); else { v3 e = {0, 1.86f, 2.54f}; float a = envf("TILT", 50) * PI / 180; camera(e, e + V(0, -sinf(a), cosf(a)), FOV); } }
void build() { camM(); if (PASS) look("\"sun\":\"#000000\",\"sunk\":0.0,\"near\":2.6,\"amb\":\"#000000\",\"ambk\":0.0,\"airk\":0.0,\"fill\":\"#000000\",\"fillk\":0.0,\"bg\":\"#000000\",\"sheen\":0.8,\"vig\":0.0,\"line\":[1.0,2.2]"); else light5();
  size_t n = OB.size(); table2(); int last = OB.back()->id; (void)n; doorway(); him4(); fprintf(stderr, "ids table %d dress %d dressend %d", last, DR < 0 ? 999999 : DRID, DREND); for (auto &q : NAMES) fprintf(stderr, " %s %d", q.first.c_str(), q.second); fprintf(stderr, " |"); for (int q : FRONT) fprintf(stderr, " %d", q); fprintf(stderr, "\n");
  auto see = [](v3 p) { v3 q = p - CAM.e; float z = dot(q, CAM.R.z); fprintf(stderr, " %.1f %.1f", PW / 2.f + CAM.f * dot(q, CAM.R.x) / z, PH / 2.f - CAM.f * dot(q, CAM.R.y) / z); };
  for (auto &f : FING) { fprintf(stderr, "finger"); for (auto &p : f) see(p); fprintf(stderr, "\n"); } for (auto &h : HANGS) { fprintf(stderr, "hang %d %d", h.a, h.b); see(h.p); fprintf(stderr, "\n"); } }
#include "main.h"
