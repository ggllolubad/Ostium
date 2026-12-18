'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_wind_and_hold', { land: [300,160] });
  const R = A.hero(C, { head: 18 }, { at: [760, 400], scale: 0.95, mirror: true, bow: 'empty' }); R.put();
  A.blk(C, [[300, 300], [700, 250]], '#c0b090', 'long war-bolt laid in the groove', { close: false, w: 12 });
  A.blk(C, A.ellP([660, 260], 24, 20), '#d2c6a8', 'nut, thumb closing it');
  return C.svg();
};
