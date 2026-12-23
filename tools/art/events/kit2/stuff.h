// kit2/stuff.h: what each material looks like close up. s.q is the point in the thing's own space; set colour, polish, drawn lines.
#pragma once
#include "kit.h"
// a pen line where v crosses a whole number; w: width in metres of v's own scale; only drawn when the camera is near enough
// ---- how cloth lies. fold: ridges with sharp valleys
IN float fold(float v) { return fabsf(sinf(v * PI)) - .64f; }
// cloth: each fold leans over the next, steep on one side and flat on the other, no two of one size. v counts them; n: how many go round before the first comes again
IN float crease(float v, float sd = 0, int n = 997) { float f = floorf(v), t = v - f; int i = ((int)f % n + n) % n, S = (int)(sd * 13); float a = .16f + .30f * h1(i, S), A = .25f + .75f * h1(i, S, 1), y = t < a ? t / a : (1 - t) / (1 - a); return A * y * (1.5f - .5f * y) - .38f; }
// crests that run together and part again, sharp on top: cloth dragged across what is under it. q: about one crest to a unit
static float drag_(v3 q) { return (1 - fminf(1, fabsf(ns(q)) * 2.5f)) - .35f; }
IN float penline(float v, float w) { float f = fabsf(v - roundf(v)); return ss(w, w * .35f, f); }
static void stuff(Sf &s, const Mat &m) { v3 q = s.q * m.sc; float S = s.seed * 3.1f; v3 o = V(S, S * .7f, -S); float n1 = ns(q * 3.f + o), n2 = fbm(q * 11.f + o, 3), n3 = ns(q * 60.f + o); v3 nl = inv(s.o->T.R, s.n);
  switch (m.k) {
  case WOOD: { bool end = fabsf(nl.x) > .8f; float v = q.y + q.z * .83f; v3 g = V(q.x * 1.6f, v * 26, S); float a = ns(g) + .5f * ns(V(q.x * 4, v * 70, S)); if (end) { float r = len2(q.y + .02f * n1, q.z + .013f) * 90; a = sinf(r + 2 * n1) * .8f; }
    s.al = mix3(m.a, m.b, sat(.5f + .5f * a + .2f * n1)) * (1 + .10f * n2); float w = ns(V(q.x * 1.1f + S, v * 17, 3)); s.ln = .55f * ss(.10f, .02f, fabsf(w)) * ss(-.2f, .3f, ns(V(q.x * 3 + S, v * 5, 8))) * (end ? .3f : 1);
    float kx = q.x * 2.1f + S, ky = v * 6; v3 kn = V(floorf(kx), floorf(ky), 0); float kr = h1((int)kn.x, (int)kn.y, (int)S); if (kr < .10f && !end && m.sc == 1) { float d = len2((kx - kn.x - .5f) / 2.1f, (ky - kn.y - .5f) / 6 * 1.2f); s.al = s.al * mixf(.55f, 1, ss(.008f, .03f, d)); s.ln = fmaxf(s.ln, .7f * ss(.004f, .001f, fabsf(d - .017f))); }
    s.al = s.al * (1 - .25f * ss(.2f, .7f, ns(q * 2.3f + o * 2.f))); break; }
  case STONE: { s.al = mix3(m.a, m.b, sat(.5f + .8f * n1)) * (1 + .22f * n2 + .08f * n3); Vo c = voro(q * 9.f + o); s.ln = .35f * ss(.035f, .01f, c.b - c.a) * ss(.45f, .65f, c.r) * ss(.1f, .4f, n1); float pit = ns(q * 44.f + o); s.al = s.al * (1 - .13f * ss(.50f, .75f, pit)); break; }
  case ROCK: { float b = fr(q.y * 7 + .8f * n1 + .3f * ns(q * 7.f)); s.al = mix3(m.a, m.b, sat(.5f + .7f * n1 + .3f * n2)) * (1 + .2f * n2); s.ln = .4f * ss(.12f, .04f, fminf(b, 1 - b)) * ss(.0f, .4f, ns(q * 2.2f + V(5, 5, S))); break; }
  case IRON: { float r = ss(-.05f, .5f, n1 + .6f * n2); s.al = mix3(m.a * (1 + .25f * n2), m.b * (1 + .4f * n2), r); s.wet *= 1 - .75f * r; float sc = ns(V(q.x * 9 + q.y * 5, (q.y - q.x * .6f) * 90, S)); s.ln = .22f * ss(.62f, .75f, sc) * (1 - r); break; }
  case BRASS: case GOLD: { float r = ss(.05f, .6f, n1 + .5f * n2); s.al = mix3(m.a, m.b, r) * (1 + .15f * n2); s.wet *= 1 - .5f * r; break; }
  case CLOTH: { s.al = mix3(m.a, m.b, ss(-.25f, .6f, n1 + .5f * n2)) * (1 + .07f * n2); break; }
  case LEATHER: { s.al = mix3(m.a, m.b, sat(.5f + .8f * n1 + .3f * n2)) * (1 + .15f * n2); Vo c = voro(q * 26.f + o); s.ln = .25f * ss(.06f, .02f, c.b - c.a) * ss(.1f, .5f, ns(q * 5.f + o)); break; }
  case SKIN: { s.al = mix3(m.a, m.b, ss(-.2f, .6f, n1 + .4f * n2)) * (1 + .06f * n2 + .04f * n3); break; }
  case HAIR: { float a = ns(V(q.x * 3, q.y * 130, q.z * 130 + S)) + .5f * ns(V(q.x * 5, q.y * 330, q.z * 330)); s.al = mix3(m.a, m.b, sat(.45f + .55f * a)); s.ln = .5f * ss(.13f, .03f, fabsf(ns(V(q.x * 2, q.y * 70, q.z * 70 + S)))); break; }
  case BONE: { s.al = mix3(m.a, m.b, ss(-.1f, .6f, n1 + .7f * n2)) * (1 + .08f * n3); s.ln = .3f * ss(.03f, .008f, fabsf(ns(V(q.x * 9, q.y * 30, q.z * 30) + o))) * ss(.2f, .5f, n1); break; }
  case SNOW: { s.al = mix3(m.a, m.b, ss(.2f, .8f, .5f + .5f * n1)) * (1 + .03f * n3); break; }
  case ICE: { float a = fbm(q * 2.6f + o, 3); s.al = mix3(m.a, m.b, sat(.5f + a)); Vo c = voro(q * 3.1f + V(n1, n2, n1) * .5f + o); float cr = c.b - c.a; s.ln = 0; s.em = V(0, 0, 0); s.al = mix3(s.al, V(.92f, .97f, 1), .75f * ss(.05f, .012f, cr) * ss(-.1f, .4f, n1)); float ed = 1 - fabsf(dot(s.n, s.v)); s.clear = sat(.62f - .55f * ed * ed - .25f * ss(.1f, .6f, a)); break; }
  case GLASS: { float ed = 1 - fabsf(dot(s.n, s.v)); s.al = mix3(m.a, m.b, ed); s.clear = sat(.88f - .8f * ed * ed * ed); break; }
  case MUD: { s.al = mix3(m.a, m.b, sat(.5f + .7f * n1 + .3f * n2)) * (1 + .15f * n2); s.wet *= ss(-.3f, .3f, ns(q * 4.f + o)); break; }
  case WATER: { s.al = mix3(m.a, m.b, .5f + .5f * n1); float c = fabsf(dot(s.n, s.v)); s.mirror = .05f + .9f * powf(1 - c, 2.6f); s.clear = 0; break; }
  case GLOW: { s.al = m.a; s.em = m.b; s.wet = 0; break; }
  case ROPE: { s.al = mix3(m.a, m.b, sat(.5f + .6f * n2)); s.ln = 0; break; }
  case WAX: { s.al = mix3(m.a, m.b, sat(.5f + .5f * n1)); break; }
  case STRAW: { float a = ns(V(q.x * 4, q.y * 60, q.z * 60 + S)); s.al = mix3(m.a, m.b, sat(.5f + .7f * a)); s.ln = .4f * ss(.12f, .03f, fabsf(a)); break; }
  case PAPER: { s.al = mix3(m.a, m.b, ss(.0f, .7f, n1 + .4f * n2)) * (1 + .05f * n3); break; }
  case WEED: { s.al = mix3(m.a, m.b, .5f + .5f * ns(V(q.x * 40, q.y * 4, q.z * 40) + o)); s.ln = .3f * ss(.1f, .03f, fabsf(ns(V(q.x * 60, q.y * 3, q.z * 60) + o))); break; }
  case VOIDK: s.al = V(.008f, .008f, .014f); s.wet = 0; break;
  default: s.al = mix3(m.a, m.b, .5f + .5f * n1); } }
// ---------------------------------------------------------------- things that happen to a surface; call them from .paint
static void bloodOn(Sf &s, float k) { k = ss(.35f, .6f, k + .25f * ns(s.p * 40.f)); if (k <= 0) return; s.al = mix3(s.al, mix3(hex(0x3a0a08), hex(0x6e1410), sat(.5f + ns(s.p * 25.f))), k); s.wet = mixf(s.wet, .9f, k); s.gl = 40; }
static void grime(Sf &s, float k, uint32_t c = 0x1c1812) { s.al = mix3(s.al, hex(c), sat(k * (.6f + .8f * ss(-.4f, .5f, fbm(s.p * 6.f, 3))))); }
static void soak(Sf &s, float k) { s.al = s.al * mixf(1, .52f, sat(k)); s.wet = fmaxf(s.wet, .8f * sat(k)); }
// frost and snow lie on what faces up; frost also creeps in fine needles
static void frostOn(Sf &s, float k) { float up = s.n.y * .62f, a = up + .07f * ns(s.p * 5.f) + .10f * ns(s.p * 23.f) + .30f * ns(s.p * 78.f) + .20f * ns(s.p * 170.f), f = ss(1 - k, 1.42f - k, .5f + a); /* it lies thin and grainy, thickest where the thing looks up; little of it at the scale of a hand, or it reads as camouflage */ float nd = ss(.42f, .6f, ns(V(s.p.x * 30 + s.p.z * 12, s.p.y * 110, s.p.z * 30))) * ss(-.1f, .5f, ns(s.p * 7.f)); f = fmaxf(f * (.66f + .25f * ns(s.p * 160.f)), .38f * k * nd); s.al = mix3(s.al, hex(0xb4c5ce), sat(f)); s.wet *= 1 - .8f * f; s.ln *= 1 - f; }
static void mossOn(Sf &s, float k, uint32_t c = 0x3c4a26) { float f = ss(.60f, .70f, k + .28f * ns(s.p * 7.f) + .20f * ns(s.p * 26.f) + .14f * ns(s.p * 71.f)); s.al = mix3(s.al, hex(c) * (1 + .3f * ns(s.p * 60.f)), f * .9f); s.ln *= 1 - f; }
static void charOnS(Sf &s, float k) { float f = ss(.4f, .7f, k + .25f * ns(s.p * 12.f)); Vo c = voro(s.p * 38.f); s.al = mix3(s.al, hex(0x15110f) * (1 + .5f * c.r), f); s.ln = fmaxf(s.ln * (1 - f), f * .7f * ss(.12f, .03f, c.b - c.a)); s.wet = mixf(s.wet, .35f, f); }
// scattered barnacles, k 0..1
static void barnacleOn(Sf &s, float k) { if (k < .02f) return; k *= ss(-.25f, .35f, ns(s.p * 7.f) + .3f * ns(s.p * 19.f)) * 1.3f; /* they come in colonies, big ones among small */ for (int L = 0; L < 2; L++) { v3 q = s.p * (L ? 74.f : 38.f) + V(3.f * L, 0, 0); Vo o = voro(q); if (o.r < k * (L ? .9f : .6f)) { float R = .30f + .16f * fr(o.r * 37), d = o.a / R + .10f * ns(q * 3.f); if (d > 1.1f) continue; s.al = mix3(s.al, mix3(hex(0x7a8076), hex(0xb4b4a2), fr(o.r * 91)) * (1.12f - .45f * d), ss(1.05f, .95f, d)); s.ln = fmaxf(s.ln * ss(.9f, 1.05f, d), .55f * ss(.12f, .03f, fabsf(d - 1.f))); if (d < .34f) s.al = hex(0x1c2122); } } }
