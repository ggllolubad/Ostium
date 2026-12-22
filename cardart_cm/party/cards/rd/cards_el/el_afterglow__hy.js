'use strict';
// Afterglow (el-p1, 2026-12-22). A guardhouse after the fight, the door hanging, spears thrown down. He has gone down on one knee at an iron fire-pan and holds
// both bare hands spread over the last coals -> they breathe with the course. On the wall behind him: what is left of three foes, their outlines burnt into the stone.
// Layers: guardhouse -> burnt shapes -> far hand -> pan, coals -> him -> near hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_afterglow', { land: [420, 400], course }), cl = M.CC[course][3], c = E5.guardHouse(C, { warm: '#e8c8a0' });
  { const k = c.s(3.68) * 1.86 / 486; for (const [x, b, a, s, fl, z] of [[-3.15, -16, 1, 4, 1, 0.98], [-2.1, 26, 0, 9, 1, 1.06], [-0.98, 30, 1, 14, 1, 1]]) { const p = c.P(x, 0.04, 3.68); E5.burntShape(C, p, k * z, course, { bend: b, arm: a, seed: s, flip: fl }); } }
  const p = [396, 420], R = 128; M.light(C, course, [p[0], p[1] - 60], 420, course === 'void' ? 0.7 : 0.5);
  const m = M.mage(C, { torso: 24, head: 8 }, { at: [800, 424], scale: 1.16, mirror: true, course, legs: { n: { a: [940, 584], k: [806, 588] }, f: { a: [676, 580] } } }, { n: { to: [p[0] + 128, p[1] - 84], open: true, spread: 0.9, curl: 0.1, wrist: -26, bend: 1, len: 1.3, hand: 30 }, f: { to: [p[0] + 30, p[1] - 122], open: true, spread: 0.9, curl: 0.1, wrist: -26, bend: 1, len: 1.5, hand: 30 } });
  E5.coalPan(C, p, R, 588, course); m.shadow(770, 602, 200); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, p, 470, 1, cl), { op: 0.95, edge: [20, -8] });
  if (course === 'water') { for (const [x, y, z] of [[-6, -22, 46], [-70, -10, 24], [56, -12, 28]]) E4.springOver(C, [p[0] + x, p[1] + y], z, { seed: z }); } else for (const [x, z, s] of [[-52, 30, 3], [6, 46, 5], [58, 26, 8]]) M.lick(C, course, [p[0] + x, p[1] - 26], z, { seed: s });
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n'); m.veins('f');
  return C.svg();
};
module.exports.courses = true;
