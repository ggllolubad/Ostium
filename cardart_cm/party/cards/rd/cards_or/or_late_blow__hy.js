'use strict';
// Late Blow (OR, 2026-12-23). A clock-maker's yard on a cold clear morning, the great dial on the wall well past the hour. The foe has already swung and missed: its cleaver hangs low -> now, late, her own blow arrives: a clock-tower's long striking hammer comes over in both her fists and lands on its hood, which gives under it.
// Anchor: the hammer's hit. Layers: yard, dial -> foe -> fall of the hammer -> her far arm -> her -> hammer -> near fist -> hit.
const { K, A, PV, N, Q, U, hy, INK, line, S, foe, L2, SOFT, rng, path } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_late_blow', { land: [724, 190] }), lit = '#f4f0e4'; N.clockYard(C, { dial: [986, 236, 124] });
  const F = foe(C, [806, 640], 1.02, -1, { L: [520, 120], lit, head: 24, bend: [-10, -4, -8, 6, 26], near: { el: [64, -206], wr: [128, -262], hand: 'open' }, seed: 5, glow: 0.2 });
  F.cleaver([-132, -236], [-152, -166], 98, -1, 0.9);
  const bt = [238, 402], hd = [738, 142], P = t => L2(bt, hd, t), g1 = P(0.24), g2 = P(0.46);
  for (const [q, w0, o] of [[[[430, -40], [560, -10], [650, 34], [716, 96]], 24, 0.5], [[[490, -40], [600, 0], [690, 40], [748, 92]], 12, 0.4]]) C.raw(`<path d="${A.ribD(q, [1, w0 * 0.4, w0 * 0.8, w0], 40, 0, 3)}" fill="#ffffff" opacity="${o}"/>`);
  const R = Q.seer(C, { at: [196, 520], scale: 1.36, torso: 14, head: 0, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: g1, hand: 'fist', abs: -102, dir: [0.2, 1] }, f: { to: g2, hand: 'fist', abs: -100, dir: [0.3, 1] } });
  R.draw({ back: () => {}, mid: () => { N.longHammer(C, bt, hd, 66); R.over('f', ['index', 'middle', 'ring', 'little']); } });
  // the hit: the crown of the hood pushed in under the head, three short hard lines each side
  for (const [q, w] of [[[[650, 176], [628, 184], [604, 184]], 5], [[[822, 158], [846, 148], [872, 148]], 5], [[[826, 178], [850, 180], [868, 188]], 4]]) { line(C, q, w + 5, INK); line(C, q, w, '#fff6dc'); }
  return C.svg();
};
