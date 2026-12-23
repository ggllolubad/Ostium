'use strict';
// Handprint (repair 2026-12-21). Close, in a chained library: he has stepped in and slapped his bare open hand flat on the big foe's breast -> round the hand a print of it, bigger than
// the hand, has bitten into the cloth, and from its five finger ends the course spreads -> the foe rocks back, its hand clamped on his forearm, too late.
// Anchor: the wrist. Layers: library -> foe -> what spreads -> print -> his body, forearm -> the big hand -> the foe's hand on his forearm.
const Z = require('../parts_el21'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), X = require('../parts_el14'), { hy, f, smooth } = K;
const N22 = require('../parts_el22'), N = require('../parts_el28'); // VC, 23 Dec: cracks that start at the hole and taper, lit only inside
module.exports = (course = 'fire') => {
  const C = hy.card('el_open_palm', { land: [330, 360], course }), [c0, c1, c2, cl] = M.CC[course], L = [560, 250];
  M.chainLibrary(C, { L: [600, 200] });
  const wr = [482, 424], HA = 178, S = 0.76, H = require('../parts_el6').hand6(C, wr, HA, S, { side: -1, course, fade: true }), pm = H.base;
  const F = { spine: [[390, 820], [376, 660], [350, 520], [306, 400], [268, 336]], w: [170, 158, 146, 132, 66], k: 1.36, face: 1, head: 4, L, lit: cl, eyes: 'wide', seed: 5, glow: 0.36 }; PV.halo(C, [300, 300], 420, 0.4, '#8a6a48'); const Q = PV.cloak(C, F);
  Z.swap21(C, v => /fill="#050201"/.test(v) || course === 'void' && /stroke="#7a34d0" stroke-width="16"|fill="#0a0610" stroke="#a874e8"/.test(v) || course === 'water' && /fill="(#4f9fc0|#f0fdff)"/.test(v) && !/filter/.test(v) ? null : v, () => M.print(C, course, H, Q)); if (course === 'water') A.clipTo(C, Q.outline, () => N22.spill22(C, course, [[330, 466], [372, 480], [430, 484], [492, 470]], [[336, 492], [380, 506], [436, 508], [490, 492]], [[0.08, 5, 34], [0.3, 9, 96], [0.5, 4.5, 28], [0.7, 7, 74], [0.93, 5, 40]], { seed: 6 }));   // without its loose black scraps
  if (course === 'void') A.clipTo(C, Q.outline, () => N.cracks28(C, [0, 1, 2, 3, 4].map(i => { const g = H.dir[i], a = g / 57.3, p = H.tips[i]; return [[p[0] + Math.cos(a) * 34, p[1] + Math.sin(a) * 34], g + [10, 6, 0, -6, -8][i], [70, 124, 92, 138, 84][i], [13, 17, 14, 17, 13][i]]; }), { seed: 7 }));
  const R = M.mage(C, { torso: 14, head: -2 }, { at: [968, 640], scale: 1.9, mirror: true, course, bag: false }, { n: { to: [wr[0] - 44, wr[1] + 2], open: true, bend: 1, len: 1.36, roll: 0.42 } }); R.draw({ near: false }); R.eye(); R.top('n', ['mouth', 'fore', 'sleeve'], true); H.draw(); R.veins('n', course, 1, 0.55, 0.82);
  // the foe's hand, clamped on his forearm from below
  const g = [R.el_n[0] + (R.wr_n[0] - R.el_n[0]) * 0.52, R.el_n[1] + (R.wr_n[1] - R.el_n[1]) * 0.52], u = [R.wr_n[0] - R.el_n[0], R.wr_n[1] - R.el_n[1]];
  N22.foreArm22(C, [g[0] - 58, 668], [g[0] - 2, g[1] + 18], 62, 25, { rim: Q.rim }); PV.gripFist(C, g, u, 1.35, { col: '#0c0807', rim: cl, op: 0.8 });
  return C.svg();
};
module.exports.courses = true;
