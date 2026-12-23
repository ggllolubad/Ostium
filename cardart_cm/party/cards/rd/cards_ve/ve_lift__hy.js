'use strict';
// Lift. At the foot of an avalanche the Bulwark is down on one knee, white with ice; he braces himself and heaves him up by the arm, and the ice goes from the plates along that arm into his own two hands.
// Anchor: his two fists on the Bulwark's forearm. Layers: slope, heap -> door in the snow -> Bulwark -> frost on him -> him -> ice along the arm -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), EL = require('../parts_el2'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_lift', { land: [560, 260] }), lit = '#fff4dc'; D.slideFoot(C, {});
  // his door, thrown down in the heap
  W.doorAt(C, [96, 400], -16, 0.62, { lit: { rim: lit } }); D.snowBlock(C, [84, 578], 210, 118, { seed: 14 }); D.snowBlock(C, [172, 536], 90, 54, { seed: 15, a: 6 });
  const at = [340, 452], fist = [580, 180], Bw = W.him(C, { torso: 14, head: -14 }, { at, scale: 0.86, feet: { n: [224, 556], f: [452, 540] }, lit: { rim: lit } }, { f: { to: fist, grip: -80, len: 1.62, bend: 1 }, n: { to: [424, 412], len: 1.3, bend: 1 } });
  V.shade(C, 328, 584, 190, 14, 0.4); const el = Bw.el_f || Bw.El?.f || [500, 330], g = Math.atan2(fist[1] - el[1], fist[0] - el[0]) * 180 / Math.PI, fa = lerp(el, fist, 0.64), fb = lerp(el, fist, 0.34);
  Bw.draw(); E4.onFig(C, () => Bw.draw(), () => D.frostPlates(C, [[290, 262, 30], [322, 300, 34], [286, 340, 34], [350, 196, 20], [306, 402, 34], [366, 380, 22], [276, 470, 30], [348, 476, 28], [216, 540, 26], [446, 490, 20], [316, 540, 30], [260, 210, 22], [250, 420, 26], [384, 320, 18], [250, 560, 24]]), { op: 0.92, blend: 'normal' });
  D.iceHang(C, [[284, 380, 26], [302, 384, 36], [322, 378, 20], [352, 502, 26], [376, 498, 18], [296, 508, 30]]);
  const R = M.monk(C, { torso: -14, head: 6 }, { at: [752, 362], scale: 0.86, mirror: true, lit: { rim: lit }, legs: { n: { a: [852, 560] }, f: { a: [652, 556] } } }, { f: { to: fa, grip: g, len: 1.12, bend: 1, drop: 12 }, n: { to: fb, grip: g, len: 1.12, bend: 1, drop: 34 } });
  R.shadow(856, 584, 80); R.shadow(656, 580, 80); V.bright(C, 1.14, () => R.draw()); Bw.top('f', ['hand']); R.veins('n', 'frost');
  const q = R.wr_n; E4.onFig(C, () => R.draw(), () => D.frostPlates(C, [[fb[0] + 4, fb[1] - 14, 10], [q[0] + 4, q[1] - 10, 13], [q[0] + 44, q[1] - 14, 15], [q[0] + 62, q[1] + 22, 14], [fa[0] + 20, fa[1] - 10, 10]]), { op: 0.9, blend: 'normal' }); PV.halo(C, [fa[0], fa[1] + 20], 90, 0.4, '#c8ecff');
  for (const [x, y, gg, l, w, sd] of [[508, 236, -20, 24, 14, 3], [530, 196, 40, 30, 17, 5], [472, 214, 10, 20, 12, 7], [634, 176, -50, 26, 15, 9], [590, 330, 70, 24, 13, 11], [524, 330, 20, 18, 10, 13]]) EL.chunk(C, [x, y], gg, l, w, { seed: sd });
  return C.svg(); };
