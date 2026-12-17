'use strict';
// Windbreak. Chain: the bulwark plants his feet and braces his door out into the north wind for the hero sheltering
// behind him -> the gale of frost breaks on the door and pours round its edges; snow banks against its foot and rime
// crusts its weather edge -> the foes coming at them through the gale are frosted (Frost to every foe that means to attack).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_windbreak', { land: [760, 260], course: 'frost' }); P.inkDefs(C);
  const F = hy.foe(C, 'reach', { at: [990, 610], h: 450 }); P.frostFoe(C, F, 14);
  const pose = { torso: 12, head: 8, thigh_n: -40, shin_n: 40, thigh_f: 30, shin_f: 20, upperarm_f: -10, forearm_f: -4 };
  const R = P.bulwark(C, pose, [400, 500], 0.86, { hide: ['mace'] });
  R.put();
  // the door's weather edge (its right side) crusted with rime, snow banked against its foot
  const D = R.pts('door'), right = D.filter(q => q[0] > Math.max(...D.map(p => p[0])) - 24).sort((a, b) => a[1] - b[1]);
  if (right.length > 2) P.rime(C, right, 16);
  P.drift(C, 560, 900, 600, 34);
  for (let i = 0; i < 10; i++) { const y = 80 + C.r() * 460, x = 800 + C.r() * 300; P.dry(C, [[x, y], [x - 140, y + (y < 300 ? -30 : 30)]], 6, '#e8eef2', { dry: 1, body: false, op: 0.45, bristles: 4 }); }
  P.snow(C, 50, -0.4);
  return C.svg();
};
