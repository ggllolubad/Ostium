'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_volley', { land: [880,220] });
  A.blk(C, [[80, 300], [460, 300], [460, 560], [80, 560]], '#5c412e', 'rack of 4 loaded crossbows on a frame (behind a cart)');
  const R = A.hero(C, {}, { at: [560, 400], scale: 0.7, bow: 'loosed' }); R.put();
  for (let i = 0; i < 4; i++) A.blk(C, [[700, 220 + i * 20], [1000, 200 + i * 40]], '#e8dcc4', '', { close: false, w: 2 });
  A.blk(C, [[480, 560], [560, 600]], '#5c412e', 'spent bow dropped', { close: false, w: 14 });
  return C.svg();
};
