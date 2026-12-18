'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_vow_of_silver', { land: [760,140] });
  A.blk(C, [[320, 300], [560, 260], [800, 300], [800, 460], [560, 420], [320, 460]], '#e8dcbc', 'open breviary (two pages, spine, curl)');
  A.blk(C, [[260, 470], [880, 250]], '#d8dde0', 'silver bolt with engraved vow', { close: false, w: 14 });
  return C.svg();
};
