// The Hollow Barrow, second half, at the newest standard (2026-12-23): what these foes share on top of kit_barrow2.js (cold, mould,
// bubo, rime) and kit_mireB.js (straps, cords, patches, a fist that closes on a pole). Everything draws into the current bone, facing
// right, light from the upper right.
//   ik()      the joint between two bones of given length; s picks the side it bends to
//   bare()    a bare forearm out of a shoved-up sleeve, its cuff rolled, open into the hand
//   caps()    grave caps: pale, long-stemmed, dead-coloured
//   coil()    a hank of rope over a shoulder, seen from the side the arm goes through
//   earth()   frozen grave earth caked on a limb, rimed on its upper faces
//   nailed(), keys(), bell(): iron things more than one of them carries
'use strict';
const B = require('./kit_barrow2');
const R = require('./kit_mireB');
const { C, G, W3, E, INK, F2, F3, pal, clip, rnd, form } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const fo = (f, l, w, c, o) => G.V2.fold(f, l, w, c, o);
const ik = (a, b, l1, l2, s = 1) => { const d = sub(b, a), D = Math.min(E.len(d), (l1 + l2) * 0.999), u = norm(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return add(add(a, mul(u, x)), mul([-u[1], u[0]], s * h)); };
const CAPC = ['#a9a28c', '#8d8775', '#bdb6a0', '#79745f'];
const caps = (f, L) => { L.forEach(([x, y, a, s, b = 0, st = 40], i) => R.toadstool(f, [x, y], a, s, CAPC[i % 4], { stem: st, tip: [0.22, 0.32, 0.12][i % 3], bend: b, h: [1, 0.8, 1.15][i % 3] })); };
function bare(f, Eb, W, hw, p, bone, cuff, o = {}) {
  f.bone(bone); const T = W3.rib([lerp(Eb, W, o.t0 ?? 0.04), lerp(Eb, W, 0.36), lerp(Eb, W, 0.74), lerp(Eb, W, o.t1 ?? 1.12)], hw, 8);
  R.flesh(f, T, p, up => { for (const v of [0.12, -0.32]) f.stroke([T.on(0.3, v), T.on(0.62, v * 0.8), T.on(1, v * 0.6)], hw[1] * 0.09, p.dd, { op: 0.55 }); f.stroke([T.on(0.14, up * 0.5), T.on(0.34, up * 0.1), T.on(0.5, up * 0.2)], hw[1] * 0.12, p.d, { op: 0.5 }); if (o.in) o.in(T, up); });
  if (cuff) { const u1 = o.cu ?? 0.2, c = T.band(-0.05, u1, 1.14, -1.14, 6); form(f, c, B.CL(f, cuff, { inkHeavy: 3.2 }), () => { f.flat(T.band(-0.05, u1, -0.3, -1.2), cuff.dd, { op: 0.4 }); for (const u of [0.02, 0.1]) { f.line([T.on(u, 1.2), T.on(u + 0.03, 0), T.on(u, -1.2)], 1.8, cuff.dd); f.line([T.on(u + 0.015, 1.2), T.on(u + 0.045, 0), T.on(u + 0.015, -1.2)], 1.1, cuff.l, { op: 0.6 }); } }); }
  return T;
}
// turns: list of closed-ish centre lines; each a rope of width w, the later ones over the earlier
function coil(f, turns, w, col = '#8f8263') { for (const t of turns) W3.rope(f, t, w, { col }); }
function earth(f, a, b, h, t0, n, o = {}) {
  const k = o.k || 1, u = norm(sub(b, a)), v = [-u[1], u[0]], flatOn = Math.abs(u[0]) > 0.7;
  // the crust first: a plate that runs out upward in splashes, cracked where it dried
  if (o.crust !== false) { const m = 9, e = Array.from({ length: m + 1 }, (_, i) => { const s = -1 + 2 * i / m; return add(lp(a, b, t0 + 0.12 + rnd(f, -0.1, 0.12), s * h), [0, 0]); }), z = flatOn ? [lp(a, b, 0, h), lp(a, b, 0.3, -h * 0.5), lp(a, b, 0.7, -h * 0.2), lp(a, b, 1, h * 0.3), lp(a, b, 1, h), lp(a, b, 0, h)] : [...e, lp(a, b, 1.02, h * 0.9), lp(a, b, 1.02, -h * 0.9)];
    f.flat(z, '#2b2922', { op: 0.92 }); for (let i = 0; i < 7; i++) { const p = lp(a, b, rnd(f, t0 + 0.16, 1), rnd(f, -0.8, 0.6) * h); f.stroke([p, add(p, [rnd(f, 3, 8) * k, rnd(f, -3, 3)]), add(p, [rnd(f, 6, 13) * k, rnd(f, -4, 4)])], 2.4 * k, i % 2 ? '#575142' : '#12120f', { op: 0.75 }); } }
  const L = Array.from({ length: Math.round(n * 0.55) }, (_, i) => { const t = t0 + (0.93 - t0) * Math.sqrt(f.r()); return [t, rnd(f, -0.85, 0.85) * h, (i % 5 === 0 ? rnd(f, 6, 9) : rnd(f, 1.6, 4.4)) * (0.5 + t * 0.7) * k]; }).sort((p, q) => p[2] - q[2]);
  for (const [t, w, r] of L) { const c = lp(a, b, t, w); if (o.max && c[1] > o.max) continue; const q = [[-1.3, 0.2], [-0.7, -0.6], [0.2, -0.8], [1.2, -0.35], [1.3, 0.35], [0.3, 0.7], [-0.7, 0.65]].map(z => add(c, [z[0] * r * rnd(f, 0.7, 1.3), z[1] * r * rnd(f, 0.7, 1.2)])); f.flat(q, ['#2a2822', '#3a372c', '#1f1f1b', '#4c4736'][Math.floor(f.r() * 4)], r > 3.4 ? { stroke: '#0f100e', sw: 1 * k } : { op: 0.9 }); if (r > 4) f.stroke([add(c, [-r * 0.6, -r * 0.4]), add(c, [r * 0.2, -r * 0.7]), add(c, [r * 0.9, -r * 0.35])], r * 0.3, f.r() < 0.4 ? '#767059' : B.RI.c, { op: 0.8 }); }
}
// draw() turned by a round c (a heel lifted, a thing set down on the slant)
const turned = (f, a, c, draw) => { const i0 = f.out.length, L0 = f.L; f.L = rot(L0, -a); draw(); f.L = L0; const g = f.out.splice(i0).join('\n'); f.raw(`<g transform="rotate(${(a * 57.2958).toFixed(2)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})">${g}</g>`); };
module.exports = Object.assign({}, R, B, { R, fo, ik, turned, caps, bare, coil, earth, blister: R.blister, hole: R.hole, patch: R.patch, band: R.band, cord: R.cord, knot: R.knot, grasp: R.grasp, crop: R.crop, hem: R.hem });
