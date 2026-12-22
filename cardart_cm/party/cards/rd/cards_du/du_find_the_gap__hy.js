'use strict';
// Find the Gap (batch du-b1, 2026-12-22). A tournament field, tents and pennants. Close. The foe is in plate over its robe, its axe arm lifted for the blow -> lifting it opens the one seam under the shoulder plate -> his point is already in it, light standing in the seam.
// Anchor: the point in the seam. Layers: field -> foe, plates -> him -> blade -> seam.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_find_the_gap', { land: [760, 350] }), L = [420, 80], lit = '#fff4d0'; T.lists(C);
  const M = Y.foe(C, [[950, 860], [936, 690], [906, 520], [866, 370], [842, 270]], 1.4, -1, { L, lit, eyes: 'slit', seed: 5, head: 2, rimW: 5, glow: 0.12, folds: 6 });
  T.gapArmour(C, M);
  const o = { at: [196, 560], scale: 1.24, hide: ['rapier', 'dagger'] }, g = [388, 440]; const R = U.fit(C, 'duelist', { torso: 12, head: -6, cape: 24, sash: 10 }, o, { n: g, f: [40, 470], feet: { n: [330, 860], f: [60, 860] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: '#fff4d0' });
  T.gapBlade(C, g, M.seam); R.top(['hand_n']);
  return C.svg();
};
