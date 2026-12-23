'use strict';
// Ice Over (redrawn 2026-12-22 with a place of its own). The yard of a snowed-in byre before sunrise. A full bucket has been left on the mounting block overnight -> the water has frozen through and swelled: it stands up out of the rim as one cracked dome, it has forced two staves apart and pushed out between them, burst the upper hoop's rivet -> what slopped over hangs from the rim in icicles; the bail is frozen upright (Fortify, Bank).
// Anchor: the dome of ice. Layers: sky, byre, fence, yard -> block -> bail's back -> bucket -> ice -> rime, icicles -> snow.
const K = require('../r2kit'), W = require('../parts_bw'), PV = require('../parts_pv'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_k_bank_the_cold', { land: [560, 200], course: 'frost' }); F6.byreYard(C);
  F6.iceBucket(C, [560, 226], 168, 292); PV.snowFall(C, 30, 4);
  return C.svg();
};
