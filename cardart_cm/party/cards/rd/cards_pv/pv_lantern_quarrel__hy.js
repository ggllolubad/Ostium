'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_lantern_quarrel', { land: [820,260] });
  A.blk(C, [[0, 0], [1120, 0], [1120, 612], [0, 612]], 'rgba(0,0,0,0.55)', '');
  const R = A.hero(C, {}, { at: [110, 380], scale: 0.32, bow: 'loosed' }); R.put();
  A.blk(C, [[380, 300], [640, 270]], '#c0b090', 'bolt (big, mid-frame)', { close: false, w: 10 });
  A.blk(C, A.ellP([660, 268], 40, 30), '#ffa040', 'burning rag behind head');
  A.blk(C, A.ellP([660, 268], 200, 160), 'rgba(255,170,80,0.15)', 'its light');
  hy.foe(C, 'stand', { at: [950, 612], h: 460 });
  A.blk(C, A.ellP([880, 330], 50, 80), '#6a5038', 'wooden shield (lit)');
  return C.svg();
};
