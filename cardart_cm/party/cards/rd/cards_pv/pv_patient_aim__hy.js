'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_patient_aim', { land: [860,260] });
  const R = A.hero(C, {}, { at: [300, 470], scale: 0.7, rot: -80, bow: 'spanned' }); R.put();
  A.blk(C, [[0, 520], [1120, 520], [1120, 612], [0, 612]], '#3a2e24', 'ground (prone behind a low wall)');
  for (const x of [700, 800, 900, 1000]) hy.foe(C, 'stand', { at: [x, 612], h: 340, back: true });
  return C.svg();
};
