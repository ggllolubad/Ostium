'use strict';
// Handprint (repair 2026-12-21). Close, in a chained library: he has stepped in and slapped his bare open hand flat on the big foe's breast -> round the hand a print of it, bigger than
// the hand, has bitten into the cloth, and from its five finger ends the course spreads -> the foe rocks back, its hand clamped on his forearm, too late.
// Anchor: the wrist. Layers: library -> foe -> what spreads -> print -> his body, forearm -> the big hand -> the foe's hand on his forearm.
const Z = require('../parts_el21'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), X = require('../parts_el14'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_open_palm', { land: [330, 360], course }), [c0, c1, c2, cl] = M.CC[course], L = [560, 250];
  M.chainLibrary(C, { L: [600, 200] });
  const wr = [482, 424], HA = 178, S = 0.76, H = require('../parts_el6').hand6(C, wr, HA, S, { side: -1, course, fade: true }), pm = H.base;
  const F = { spine: [[390, 820], [376, 660], [350, 520], [306, 400], [268, 336]], w: [170, 158, 146, 132, 66], k: 1.36, face: 1, head: 4, L, lit: cl, eyes: 'wide', seed: 5, glow: 0.36 }; PV.halo(C, [300, 300], 420, 0.4, '#8a6a48'); const Q = PV.cloak(C, F);
  Z.swap21(C, v => /fill="#050201"/.test(v) ? null : v, () => M.print(C, course, H, Q));   // without its loose black scraps
  const R = M.mage(C, { torso: 14, head: -2 }, { at: [968, 640], scale: 1.9, mirror: true, course, bag: false }, { n: { to: [wr[0] - 44, wr[1] + 2], open: true, bend: 1, len: 1.36, roll: 0.42 } }); R.draw({ near: false }); R.eye(); R.top('n', ['mouth', 'fore', 'sleeve'], true); H.draw(); R.veins('n', course, 1, 0.55, 0.82);
  // the foe's hand, clamped on his forearm from below
  const g = [R.el_n[0] + (R.wr_n[0] - R.el_n[0]) * 0.52, R.el_n[1] + (R.wr_n[1] - R.el_n[1]) * 0.52], u = [R.wr_n[0] - R.el_n[0], R.wr_n[1] - R.el_n[1]];
  PV.sleeve(C, [470, 700], [552, 690], [g[0] - 2, g[1] + 22], 1.3, { col: '#0c0807', rim: Q.rim, op: 0.9, hand: null, drop: 0 }); PV.gripFist(C, g, u, 1.35, { col: '#0c0807', rim: cl, op: 0.8 });
  return C.svg();
};
module.exports.courses = true;
