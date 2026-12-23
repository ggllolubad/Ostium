// room3/surf.h: what things are made of. Each sets s.al (colour), s.wet, s.gl and s.ln from the place looked at. Start from these and change them for your world.
#pragma once
#include "stone.h"
// built stone. c0, c1 the darker and lighter stone, cw a warm stone that some blocks are; b from ashlar/voussoir/paving; q the wall's own point;
// damp: height below which it is green and wet; shells 0..1 barnacles up to `damp`; salt: height of the dry white line (-9 none)
static void stoneSurf(Sf &s, const Block &b, v3 q, v3 c0, v3 c1, v3 cw, float damp, float shells, float salt) { v3 p = s.p; float n1 = ns(p * .8f), n2 = fbm(p * 4.f, 3), y = p.y, drip = ss(.15f, .6f, ns(V(p.x * 2.4f, p.y * .2f, p.z * 2.4f)));
  v3 c = mix3(c0, c1, b.h); c = mix3(c, cw, .55f * ss(.62f, .95f, b.h2)); s.al = c * (1 + .2f * n2) * (.9f + .2f * b.h2); s.ln = .7f * ss(.015f, .004f, b.edge); s.al = mix3(s.al, s.al * V(.55f, .66f, .64f), .75f * drip); s.wet = .2f + .5f * drip; s.gl = 18;
  s.al = mix3(s.al, mix3(s.al * .5f, hex(0x2c4038), .5f), .7f * (damp > 0 ? ss(damp * .8f, damp * .1f, y + .3f * n1) : 0)); float sh = 0; if (shells > 0) crust(q, shells * ss(damp, damp * .4f, y) * patchy(q), sh); if (sh > 0) s.al = mix3(hex(0x747b72), hex(0xa3a392), sh), s.wet *= .3f;
  float sl = ss(.10f, .02f, fabsf(y - salt + .1f * ns(p * 2.f))) * ss(-.2f, .3f, ns(p * 4.f)); s.al = mix3(s.al, hex(0xaab2aa), .6f * sl); }
// its relief at the same place, with the shells on it: use as  a - stoneOut(b, q, y, damp, shells)
static float stoneOut(const Block &b, v3 q, float y, float damp, float shells) { float sh, k = shells * ss(damp, damp * .4f, y); return b.out + (k > .03f ? crust(q, k * patchy(q), sh) : 0); }
// old wood: along metres along the grain, across metres over it; gaps drawn every `board` metres (0: none)
static void woodSurf(Sf &s, float along, float across, v3 c0, v3 c1, float board) { float n = fbm(s.p * 5.f, 3), g = across * 60 + 3.5f * ns(V(along * 1.3f, across * 8, 1)); g = fr(g); s.al = mix3(c0, c1, .5f + .5f * n) * (1 + .1f * ns(V(along * 2, across * 40, 3))); s.ln = .34f * ss(.16f, .04f, fminf(g, 1 - g)) * ss(-.2f, .3f, ns(V(along * 2.2f, across * 20, 7))); if (board > 0) { float b = fr(across / board); s.ln = fmaxf(s.ln, .8f * ss(.03f, .01f, fminf(b, 1 - b) * board * 2)); } s.wet = .4f; s.gl = 18; }
static void ironSurf(Sf &s) { float n = fbm(s.p * 5.f, 3); s.al = mix3(hex(0x3a4345), hex(0x5c4636), ss(-.1f, .5f, n)); s.wet = .8f; s.gl = 24; }
static void bronzeSurf(Sf &s) { float n = fbm(s.p * 4.f, 3), d = ns(V(s.p.x * 6, s.p.y * .8f, s.p.z * 6)); s.al = mix3(hex(0x6a5a34), hex(0x4d8070), ss(-.35f, .25f, n + .4f * d)); s.al = mix3(s.al, hex(0x86ab98), .5f * ss(.25f, .6f, d)); s.wet = .7f; s.gl = 22; }
static void siltSurf(Sf &s) { v3 p = s.p; s.al = mix3(hex(0x4c5450), hex(0x62675d), .5f + .5f * ns(p * 2)) * (1 + .15f * fbm(p * 4.f, 3)); s.wet = .3f; float r = fr(p.x * 3.2f + 1.4f * ns(V(p.x, 0, p.z * 2)) + p.z * .8f); s.ln = .22f * ss(.08f, .03f, fminf(r, 1 - r)); }
static void weedSurf(Sf &s) { v3 p = s.p; s.al = mix3(hex(0x26361f), hex(0x434f2a), .5f + .5f * ns(V(p.x * 22, p.y * 3, p.z * 22))); s.wet = .7f; s.gl = 14; float v = fr(p.x * 38 + p.z * 21 + 1.5f * ns(V(p.x * 9, p.y * 2, p.z * 9))); s.ln = .35f * ss(.14f, .05f, fminf(v, 1 - v)); }
static void coralSurf(Sf &s) { s.al = mix3(hex(0x8f8578), hex(0xb9ab96), .5f + .5f * ns(s.p * 12)); s.wet = .4f; }
// wet -1 tells the pen that this is the void: it draws the thickness of what is left, a bruised lip and a broken glint (ink.py, voids)
static void voidSurf(Sf &s) { s.al = V(.006f, .006f, .010f); s.wet = -1; s.ln = 0; }
static void ropeSurf(Sf &s) { s.al = hex(0x857a60) * (1 + .15f * fbm(s.p * 5.f, 2)); float a = fr((s.p.x + s.p.y * 1.6f + s.p.z) * 22); s.ln = .4f * ss(.2f, .1f, fminf(a, 1 - a)) * (s.px < .012f); s.wet = .1f; }
