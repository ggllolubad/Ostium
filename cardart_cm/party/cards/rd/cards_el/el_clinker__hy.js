'use strict';
// Clinker (redraw 2026-12-22; foe redrawn by EG 2026-12-23). The slag tip behind an ironworks at night, close. From the left he holds out a lump of furnace slag as big as a head, in long tongs, right up to the foe's face -> a rough broken piece, shut between the jaws, the course alight in its cracks and coming out of them -> the foe rears back, one hand up before the light, its axe behind it.
// Drawn with him at the right and turned over at the end. Anchor: the lump. Layers: tip -> foe -> lump -> what comes out of it -> tongs -> him, fists.
const X = require('../parts_el22'), { K, PV, A, M, E4, E6, V3, hy, f, foe10 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_clinker', { land: [560, 290], course }), [c0, c1, c2, cl] = M.CC[course], J = [566, 262], R0 = 106; X.heap22(C, {});
  PV.halo(C, J, 420, course === 'void' ? 0.35 : 0.5, cl);
  const F = foe10(C, null, [], { p: [236, 838], k: 1.52, hd: 0.62, L: J, lit: cl, eyes: 'wide', face: 1, head: -8, seed: 5, glow: 0.34, bend: [4, 0, -4, -14, -22], dy: [0, 0, 0, 4, 8], back: { arm: [[-52, -232], [-124, -262], [-118, -372]], axe: [-100, 84, 58, 1, 54] } });
  F.front([14, -228], [84, -186], [128, -262], 'open', true); F.eyes();
  const p = [742, 330], h0 = [1030, 506], h1 = [966, 590];
  const wet = course === 'water' || course === 'toxin'; if (wet) X.strike10(C, course, [J[0] + 10, 586], 112, { seed: 5 });
  const T = X.slag22(C, J, R0, course); if (course === 'void') X.voidSlag19(C, T, J, R0); else if (wet) { const W = (x, y) => [J[0] + x * R0, J[1] + y * R0], lq = course === 'water' ? 1.8 : 1; X.spill22(C, course, [W(-0.5, 0.18), W(-0.3, 0.12), W(-0.1, 0.2), W(0.1, 0.16)], [W(-0.62, 0.76), W(-0.38, 0.96), W(0.06, 0.8), W(0.26, 0.88)], [[0.08, 6, 40], [0.3, 10 / lq ** 0.5, 104 * lq], [0.52, 6, 26], [0.74, 8 / lq ** 0.5, 66 * lq], [0.95, 5, 24]], { seed: 5 }); X.spill22(C, course, [W(0.42, 0.24), W(0.54, 0.2), W(0.68, 0.26)], [W(0.4, 0.94), W(0.56, 0.86), W(0.78, 0.68)], [[0.14, 7 / lq ** 0.5, 78 * lq], [0.52, 5, 22], [0.86, 6, 44]], { seed: 8 }); X.oozes22(C, course, J, R0, [[[[-0.34, -0.36], [-0.38, -0.22], [-0.34, -0.06]], 9], [[[0.28, -0.52], [0.32, -0.38], [0.29, -0.18]], 10]]); } else V3.comesOut(C, M, E4, T, J, R0, course, E6); // EK, 23 Dec: no holes in the lump; far hand with its forearm, axe clear of the hood, water and slime leave from under it only
  const R = M.mage(C, { torso: 12, head: 2 }, { at: [1112, 628], scale: 1.5, mirror: true, course, legs: null, bag: false, lit: { solid: 1, rim: cl } }, { n: { to: [902, 516], grip: 229, bend: 1, len: 1.2 }, f: { to: [806, 369], grip: 211, bend: 1, len: 1.24 } });
  R.draw({ near: false }); V3.biteTongs(C, T.grip, R0, p, h0, h1); R.top('f', ['hand']); R.top('n'); R.eye(); R.veins('n'); PV.flipCard(C);
  return C.svg();
};
module.exports.courses = true;
