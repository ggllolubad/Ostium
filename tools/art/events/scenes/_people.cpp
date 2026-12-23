// the kit's own test sheet: poses, hands, faces and clothes in one light
#include "kit.h"
#include "build.h"
#include "people.h"
void build() { camera({0, 1.25f, -4.6f}, {0, .92f, 0}, 44); sun({-.6f, .9f, -.7f}, 1, 12); lamp({2.4f, 1.6f, -1}, 0x9fb4c8, .5f, 7, 0);
  Mat skin = mat(SKIN, 0xa88a72, 0xb99a80, .25f, 14), wool = mat(CLOTH, 0x5a5142, 0x6d6350, .05f), dark = mat(CLOTH, 0x2f2e33, 0x3d3b40, .05f), lin = mat(CLOTH, 0x9a9079, 0x7d7460, .05f), lea = mat(LEATHER, 0x3a2a1e, 0x4c3827, .4f, 18), hr = mat(HAIR, 0x2a2018, 0x4a3a2a, .3f, 20);
  flags(mat(STONE, 0x4a4a48, 0x5c5a54, .2f));
  person({-1.15f, 0, 0}, 30, [&] { Pose q = stand(); q.nod = 8; q.hand[1] = V(-.16f, 1.12f, .34f); q.fing[1] = V(.3f, .5f, 1); q.back[1] = V(-1, .3f, 0); q.hs[1] = OPEN; Person P = solve(q); Face F; head(P, F, skin); neck(P, skin); hair(P, 1, hr); Coat c; c.belt = 1; c.hem = .45f; coat(P, wool, c); belt(P, lea); for (int i : {0, 1}) { sleeve(P, i, wool); hand(P, i, skin); trouser(P, i, dark); boot(P, i, lea); } });
  person({-.35f, 0, .3f}, -25, [&] { Pose q = stand(); q.hand[0] = V(.22f, 1.35f, .35f); q.fing[0] = V(0, 1, .2f); q.back[0] = V(0, 0, 1); q.hs[0] = SPREAD; Person P = solve(q); Face F; F.age = .8f; F.mouth = .5f; F.open = .8f; head(P, F, skin); neck(P, skin); hair(P, 2, mat(HAIR, 0x7a746a, 0x9a9488)); Coat c; c.hem = .97f; c.flare = .09f; c.n = 11; coat(P, lin, c); for (int i : {0, 1}) { sleeve(P, i, lin, .016f, .09f); hand(P, i, skin); bareFoot(P, i, skin); } });
  person({.45f, 0, .1f}, 15, [&] { Pose q = kneel(); q.hs[0] = q.hs[1] = PRAY; q.hand[0] = V(.02f, .82f, .36f); q.hand[1] = V(-.02f, .82f, .36f); for (int i : {0, 1}) { q.fing[i] = V(0, 1, .25f); q.back[i] = V(i ? -1 : 1, 0, 0); } Person P = solve(q); Face F; F.open = .1f; F.stubble = .7f; head(P, F, skin); neck(P, skin); Coat c; c.hem = .9f; coat(P, wool, c); hood(P, wool); for (int i : {0, 1}) { sleeve(P, i, wool, .016f, .05f); hand(P, i, skin); boot(P, i, lea); } });
  person({1.25f, 0, .3f}, -35, [&] { Pose q = slump(); Person P = solve(q); Face F; F.gaunt = .9f; F.open = .3f; F.mouth = .3f; head(P, F, skin); neck(P, skin); hair(P, 5, hr); beard(P, hr, .05f); Coat c; c.hem = .4f; coat(P, wool, c); for (int i : {0, 1}) { sleeve(P, i, wool, .012f, .01f, .8f); hand(P, i, skin); trouser(P, i, dark, .012f, .8f); bareFoot(P, i, skin); } }); }
#include "main.h"
