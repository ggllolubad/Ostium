'use strict';
// Empty Quiver (BLOCKOUT, object card). Chain: an empty, tattered leather quiver floats tilted (its mouth open toward
// us, the dark inside empty, its leather scuffed and split, the stitching gone along one seam, a broken strap hanging)
// -> beside it, upright, its last bolt: a mended, re-fletched quarrel with a good silver head, lit (Shot: the last one
// counts for all the spent ones).
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_empty_quiver', { land: [760, 160] });
  A.blk(C, [[360, 120], [520, 100], [560, 520], [420, 540]], '#5a3a24', 'empty tattered quiver (tilted)');
  A.blk(C, A.ellP([440, 112], 80, 28, -8), '#120a06', 'empty mouth');
  A.blk(C, [[700, 520], [720, 120]], '#c0b090', 'last bolt (upright)', { close: false, w: 12 });
  return C.svg();
};
