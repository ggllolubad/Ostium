'use strict';
// Gleaning. Evening on a reaped field where three foes lie: bent like a gleaner he plucks the stalks that have grown out of them, their ears fire, frost and lightning, and lays them to the glowing sheaf on his arm.
// Anchor: the stalk in his fist over the nearest foe. Layers: field -> far foes, their ears -> near foe -> him -> sheaf, near hand -> plucked stalk, far hand.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), B4 = require('../parts_bm4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_gather_the_inks', { land: [420, 430] }); C6.stubbleEve(C, {}); const rim = '#ffc878';
  const ears = (list, w) => list.forEach(([a, b, c, k], i) => C6.courseEar(C, a, b, c, w, { bend: k || 0.05, seed: i + 5 }));
  C6.laid(C, [500, 384], 0.36, -1, { lit: rim, seed: 4, arm: 2 }); ears([[[470, 370], [444, 268], 'lightning'], [[502, 362], [502, 246], 'lightning', -0.05], [[534, 370], [560, 276], 'lightning', -0.08]], 12);
  C6.laid(C, [176, 436], 0.46, 1, { lit: rim, seed: 7 }); ears([[[128, 410], [92, 286], 'frost'], [[176, 404], [172, 262], 'frost', -0.04], [[218, 412], [252, 300], 'frost', -0.08]], 16);
  C6.laid(C, [428, 562], 0.82, 1, { lit: rim, seed: 5, lift: 1.1 }); ears([[[350, 522], [304, 368], 'fire'], [[418, 508], [412, 336], 'fire', -0.03]], 20);
  // him, bent over the near one
  const at = [888, 380], sc = 0.86, P1 = [628, 420], R = M.monk(C, { torso: 34, head: -10 }, { at, scale: sc, mirror: true, rot: -15, lit: { dx: 7, rim: '#ffd48c' }, legs: { n: { a: [950, 582] }, f: { a: [780, 580] } } }, { n: { to: [796, 392], open: true, view: 'back', point: 196, curls: [0.5, 0.55, 0.6, 0.65], spread: 0.05, bend: 1, drop: 40 }, f: { to: P1, grip: -80, bend: 1, len: 1.12 } });
  BM.shade(C, 870, 604, 190); R.farArm(); V.bright(C, 1.06, () => R.draw({ far: false, near: false }));
  // the sheaf lying in the crook of his arm: straw below, ears above
  const K1 = ['fire', 'frost', 'lightning', 'fire', 'frost', 'lightning', 'frost', 'fire', 'lightning', 'fire', 'frost'];
  K1.forEach((c, i) => { const u2 = ((i * 7) % 11) / 10 * 2 - 1; C6.courseEar(C, [712 + u2 * 16, 470 + u2 * 13], [958 + u2 * 80, 196 + u2 * 60 + (i % 3) * 16], c, 18, { bend: u2 * -0.05, seed: i + 20, ear: 0.32, glow: 0.4 }); });
  C6.L(C, [[722, 414], [742, 436], [762, 450]], 15, INK); C6.L(C, [[722, 414], [742, 436], [762, 450]], 9, '#e8bc68');
  V.bright(C, 1.06, () => R.top('n'));
  C6.courseEar(C, [588, 520], [656, 302], 'fire', 21, { bend: 0.03, seed: 9 }); V.bright(C, 1.08, () => R.top('f', ['hand']));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
