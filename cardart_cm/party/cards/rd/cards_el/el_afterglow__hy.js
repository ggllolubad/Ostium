'use strict';
// Afterglow (EG, 2026-12-23). A guardhouse after the fight, the door hanging open on the night, the spears back in their rack. He stands bent over an iron fire-pan and holds
// both bare hands spread over the last coals -> they breathe with the course, and it lights his palms, his face and his breast.
// Layers: guardhouse -> shovel -> far hand -> pan, coals -> him -> near hand.
const X = require('../parts_el13'), { K, PV, M, E4, E5, hy, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_afterglow', { land: [420, 400], course }), cl = M.CC[course][3], c = X.guardRoom(C, { warm: '#e8c8a0' });
  const p = [404, 424], R = 128; M.light(C, course, [p[0], p[1] - 60], 420, course === 'void' ? 0.7 : 0.5);
  X.shovel13(C, [64, 306], [150, 516], 46);
  const k = 1.0, ft = [748, 594], m = him7(C, null, [], { torso: 30, head: 4 }, { p: ft, k, mirror: true, course, hipY: 284, dx: 14, legs: { n: 60, f: -66, fy: 2 }, lit: { rim: cl } }, (at, s) => ({ n: { to: [p[0] + 126, p[1] - 74], open: true, spread: 0.9, curl: 0.1, wrist: -20, bend: 1, len: 1.24, hand: 30 }, f: { to: [p[0] + 20, p[1] - 142], open: true, spread: 0.9, curl: 0.1, wrist: -20, bend: 1, len: 1.4, hand: 30 } }));
  E5.coalPan(C, p, R, 588, course); m.shadow(ft[0], ft[1], 170); const dr = () => m.draw({ near: false }); dr(); X.glowOn(C, dr, p, 470, cl, [20, -8], 0.95);
  if (course === 'water' || course === 'toxin') for (const [x, z] of [[-54, 44], [60, 36], [4, 74]]) X.wetFlame(C, course, [p[0] + x, p[1] - 24], z); else for (const [x, z, s] of [[-52, 36, 3], [6, 58, 5], [58, 32, 8]]) M.lick(C, course, [p[0] + x, p[1] - 26], z, { seed: s });
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n'); m.veins('f');
  return C.svg();
};
module.exports.courses = true;
