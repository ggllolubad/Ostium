'use strict';
// Double Charge (BLOCKOUT). Close crop from above on the tiller's groove (bow at the low ready, his near fist on the
// stock). Chain: one bolt already in the groove -> he forces a second one in beside it with his far fist, iron grinding
// on iron: bright scrape marks, a spray of sparks where the heads bind, the groove's edge splintering.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_double_charge', { land: [700, 200] });
  A.blk(C, [[100, 400], [1000, 230], [1010, 290], [110, 470]], '#5c412e', 'tiller from above, groove');
  A.blk(C, [[300, 380], [800, 285]], '#c0b090', 'bolt 1', { close: false, w: 12 });
  A.blk(C, [[340, 400], [820, 300]], '#a89068', 'bolt 2 forced in', { close: false, w: 12 });
  A.blk(C, A.ellP([800, 290], 40, 30), '#ffb050', 'sparks, scrape');
  A.blk(C, A.ellP([360, 400], 70, 55), '#3a2a22', 'his far fist pressing (rig)');
  return C.svg();
};
