#define SIX 1
#include "shroud.h"
#include "mix.h"
static void camP() { float m = envf("CAM", 0); if (m == 0) camera({0, 1.30f, .72f}, {0, 1.30f, 2.f}, FOV); else if (m == 1) camera({.0f, 1.32f, 2.35f}, {envf("LX", 0), envf("LY", 1.15f), 3.86f}, 32); else if (m == 2) camera({0, 1.62f, 2.92f}, {0, .775f, 3.70f}, 47); else { v3 e = {0, 1.86f, 2.63f}; camera(e, e + V(0, -sinf(62 * PI / 180), cosf(62 * PI / 180)), FOV); } }
void build() { camP(); light4(); for (auto &l : LAMPS) if (l.r > 4.8f && l.sh == 0) l.I *= 1.5f; table2(); size_t a = OB.size(); doorway(); him4(); fprintf(stderr, "ids table %d sheet %d all %d\n", OB[a - 1]->id, SHEETN < OB.size() ? OB[SHEETN]->id : -1, OB.back()->id); }
#include "main.h"
