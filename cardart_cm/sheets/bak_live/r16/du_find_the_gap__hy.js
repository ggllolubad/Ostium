'use strict';
// Find the Gap (batch du-b1, 2026-12-22). A tournament field, tents and pennants. Close. The foe is in plate over its robe, its axe arm lifted for the blow -> lifting it opens the one seam under the shoulder plate -> his point is already in it, light standing in the seam.
// Anchor: the point in the seam. Layers: field -> foe, plates -> him -> blade -> seam.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), F4 = require('../parts_fix4'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_find_the_gap', { land: [760, 350] }), L = [420, 80], lit = '#fff4d0'; T.lists(C);
  const M = Y.foe(C, [[916, 800], [902, 640], [874, 480], [832, 330], [808, 244]], 1.18, -1, { L, lit, eyes: 'slit', seed: 5, head: 2, rimW: 5, glow: 0.12, folds: 6 });
  M.arm([800, 402], [716, 496], [736, 606], null); F6.gapArmour(C, M);
  const o = { at: [230, 600], scale: 1.24, hide: ['rapier', 'dagger'] }, g = [448, 500]; const R = U.fit(C, 'duelist', { torso: 20, head: -14, cape: 24, sash: 10 }, o, { n: g, f: [70, 480], feet: { n: [330, 860], f: [60, 860] } }); F6.him(C, R, { dx: 7, dy: 4, rim: '#fff4d0' });
  F6.gapBlade(C, R, g, M.seam); F4.redRunDown(C, [M.seam[0] - 2, M.seam[1] + 6], 92, 5.6, 4); M.shut();
  return C.svg();
};
