'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_arbalest_bolt', { land: [300,200] });
  const R = A.hero(C, { torso: 10, head: 12 }, { cls: 'pursuivant_arbalester', at: [760, 400], scale: 0.85, mirror: true, bow: 'loosed' }); R.put();
  A.blk(C, A.ellP([500, 220], 60, 40), '#e8dcc4', 'recoil: muzzle kicked up, string slap');
  A.blk(C, [[460, 230], [120, 300]], '#e8dcc4', 'heavy bolt leaving', { close: false, w: 4 });
  return C.svg();
};
