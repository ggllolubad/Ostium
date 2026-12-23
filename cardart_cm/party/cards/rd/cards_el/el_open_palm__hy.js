'use strict';
// Handprint (repair 2026-12-21). Close, in a chained library: he has stepped in and slapped his bare open hand flat on the big foe's breast -> round the hand a print of it, bigger than
// the hand, has bitten into the cloth, and from its five finger ends the course spreads -> the foe rocks back, its hand clamped on his forearm, too late.
// Anchor: the wrist. Layers: library -> foe -> what spreads -> print -> his body, forearm -> the big hand -> the foe's hand on his forearm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), X = require('../parts_el14'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_open_palm', { land: [330, 360], course }), [c0, c1, c2, cl] = M.CC[course], L = [560, 250];
  M.chainLibrary(C, { L: [600, 200] });
  const wr = [494, 420], HA = 176, S = 1.02, H = M.handBack(C, wr, HA, S, { side: -1, course }), pm = H.base;
  const F = { spine: [[390, 820], [376, 660], [350, 520], [306, 400], [268, 336]], w: [170, 158, 146, 132, 66], k: 1.36, face: 1, head: 4, L, lit: cl, eyes: 'wide', seed: 5, glow: 0.36 }; PV.halo(C, [300, 300], 420, 0.4, '#8a6a48'); const Q = PV.cloak(C, F);
  M.print(C, course, H, Q);
  const R = M.mage(C, { torso: 14, head: -2 }, { at: [968, 640], scale: 1.9, mirror: true, course, legs: null, bag: false }, { n: { to: wr, open: true, bend: 1, len: 1.2, roll: 0.3 } }); R.draw({ near: false }); R.eye(); R.top('n', ['mouth', 'fore', 'sleeve'], true); H.draw(); R.veins('n', course, 1, 0.46, 0.95);
  // the foe's hand, clamped on his forearm from below
  const g = [R.el_n[0] + (R.wr_n[0] - R.el_n[0]) * 0.62, R.el_n[1] + (R.wr_n[1] - R.el_n[1]) * 0.62], u = [R.wr_n[0] - R.el_n[0], R.wr_n[1] - R.el_n[1]];
  X.fadeIn(C, [404, 566], [486, 590], () => PV.sleeve(C, [392, 560], [536, 606], [g[0] - 6, g[1] + 20], 1.3, { col: Q.col, rim: Q.rim, op: 0.9, hand: null, drop: 0 })); PV.gripFist(C, g, u, 1.35, { col: '#0c0807', rim: cl, op: 0.8 });
  return C.svg();
};
module.exports.courses = true;
