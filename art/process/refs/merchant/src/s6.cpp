#define SIX 1
#include "shroud.h"
// the camera of the portraits: closer, at the height of his chest; and one for the opening and one for the hands
static void camP() { float m = envf("CAM", 0); if (m == 0) camera({0, 1.30f, .72f}, {0, 1.30f, 2.f}, FOV); else if (m == 1) camera({.0f, 1.32f, 2.35f}, {envf("LX", 0), envf("LY", 1.15f), 3.86f}, 32); else camera({0, 1.62f, 2.92f}, {0, .775f, 3.70f}, 47); }
void build() { camP(); light2(); for (auto &l : LAMPS) if (l.r > 4.8f && l.sh == 0) l.I *= 1.5f; table2(); carries(); him6(); }
#include "main.h"
