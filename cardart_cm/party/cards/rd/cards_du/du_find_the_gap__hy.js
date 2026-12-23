'use strict';
// Find the Gap (batch du-b1, 2026-12-22). A tournament field, tents and pennants. Close. The foe is in plate over its robe, its axe arm lifted for the blow -> lifting it opens the one seam under the shoulder plate -> his point is already in it, light standing in the seam.
// Anchor: the point in the seam. Layers: field -> foe, plates -> him -> blade -> seam.
const K = require('../r2kit'), LV = require('../parts_lvd'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), F4 = require('../parts_fix4'), F6 = require('../parts_fix6'), D9 = require('../parts_du9'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_find_the_gap', { land: [760, 350] }), L = [420, 80], lit = '#fff4d0'; T.lists(C);
  const M = Y.foe(C, [[916, 800], [902, 640], [874, 480], [832, 330], [808, 244]], 1.18, -1, { L, lit, eyes: 'slit', seed: 5, head: 2, rimW: 5, glow: 0.12, folds: 6 });
  M.arm([800, 402], [716, 496], [736, 606], null); LV.mirrorAxes(() => F6.gapArmour(C, M));
  const o = { at: [230, 600], scale: 1.24, hide: ['rapier', 'dagger'] }, g = [462, 548]; const R = U.fit(C, 'duelist', { torso: 22, head: -16, cape: 24, sash: 10 }, o, { n: g, f: [70, 480], feet: { n: [330, 860], f: [60, 860] } }); F6.him(C, R, { dx: 7, dy: 4, rim: '#fff4d0' });
  { const a = U.ang(g, M.seam), d = Math.hypot(M.seam[0] - g[0], M.seam[1] - g[1]), e = t => [M.seam[0] + Math.cos(a * U.D2) * t, M.seam[1] + Math.sin(a * U.D2) * t]; F6.rapierIn(C, R, g, a, d + 96, { k: 1.7, kh: 1.3 }); F4.redRunDown(C, [e(8)[0], e(8)[1] + 10], 96, 5.6, 4); } { const q = [M.at(21.5, 0.86), M.at(20.9, 0.66), M.at(20.7, 0.3), M.at(20.6, -0.1)].map(p => [p[0], p[1] + 3]); for (const w of [34, 27, 20, 13]) C.raw(`<path d="M${q.map(p => p.map(v => v.toFixed(1)).join(',')).join('L')}" fill="none" stroke="#0c0603" stroke-width="${w}" stroke-linejoin="round" opacity="0.36"/>`); } M.shut();
  return C.svg();
};
