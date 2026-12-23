'use strict';
// Crown of Thorns (helper D, 2026-12-22), a still. A side chapel, one window, morning. A crown of iron rods wound together and set all round with welded barbs lies on a folded red cloth on the altar stone, where another altar would have its cup -> it has been worn: one barb is wet, and the blood has run down it on to the white cloth's hem and the stone.
// Anchor: the wet barb. Layers: chapel, window, painted saint -> light -> altar -> cloth -> crown: far half, near half -> blood -> candles.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw8'), Q4 = require('../parts_fix4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_crown_of_iron_thorns', { land: [560, 330] }); Z.sideAltar(C, {});
  Z.lightShaft(C, [[176, 40], [300, 40], [960, 620], [380, 620]], { op: 0.5 });
  Q4.deepCloth(C, [566, 474]);
  Q4.thornCrown(C, [566, 416], 214, { e: 0.19 });
  Z.lightShaft(C, [[176, 40], [300, 40], [760, 420], [400, 420]], { op: 0.12, seed: 9 });
  return C.svg();
};
