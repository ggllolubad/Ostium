'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_shepherds_shot', { land: [300,240] });
  hy.foe(C, 'reach', { at: [240, 612], h: 480, flip: true });
  hy.heroProbe(C, 'vessel', { torso: 30, head: 20 }, { at: [520, 470], scale: 0.6 }).draw();
  const R = A.hero(C, {}, { at: [850, 400], scale: 0.78, mirror: true, bow: 'loosed' }); R.put();
  A.blk(C, [[700, 220], [300, 300]], '#e8dcc4', 'bolt over the pilgrim into the lunging foe', { close: false, w: 3 });
  return C.svg();
};
