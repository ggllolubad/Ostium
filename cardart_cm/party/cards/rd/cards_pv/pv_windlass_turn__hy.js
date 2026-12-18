'use strict';
// (BLOCKOUT) see sheets/plan_pv.md batch 5.
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_windlass_turn', { land: [820,120] });
  A.blk(C, A.ellP([560, 300], 140, 140), '#4a4e54', 'ratchet wheel + pawl (extreme close)');
  A.blk(C, [[560, 300], [820, 420]], '#5a5f64', 'crank arm', { close: false, w: 30 });
  A.blk(C, A.ellP([840, 430], 70, 60), '#3a2a22', 'his fist on the grip (rig, cropped)');
  A.blk(C, [[200, 200], [480, 260]], '#b8a074', 'cord on the drum', { close: false, w: 20 });
  return C.svg();
};
