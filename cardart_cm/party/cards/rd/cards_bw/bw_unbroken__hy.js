'use strict';
// Unbroken (batch bw-A, 2026-12-22). A king's hall with the roof fallen in. Whoever sat here is gone and the throne is split from its crown to its seat -> he is on his feet in front of it, square to us, both gauntlets on the rim of his door ->
// the door has taken the same blow: one great fresh crack runs down it and stops short of the foot. Anchor: the crack. Layers: sky, wall, shaft of light -> throne -> him from the front -> door -> crack -> fingers -> rubble.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), B2 = require('../parts_bm2'), B = require('../parts_bw3'), OE = require('../parts_grip'), Z = require('../parts_bw5'), Q4 = require('../parts_fix4'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_unbroken', { land: [720, 330] }); F2.quietly(C, () => Z.ruinedHall(C, {}), /#3a3834/); Z.brokenThrone(C, 372, 536, 1.14);
  const x = 742; Z.soft(C, x, 584, 200, 14, 0.65);
  B2.rigged(C, () => { Q4.legFront(C, [x - 116, 446], [x - 150, 540], 1.08, -1); Q4.legFront(C, [x + 116, 446], [x + 150, 540], 1.08, 1); for (const d of [-1, 1]) F3.bentArm(C, [x + d * 92, 196], [x + d * 164, 296], [x + d * 74, 262], [24, 21, 17]); F3.clipOut(C, `M${x - 190},232H${x - 78}V400H${x - 190}ZM${x + 78},232H${x + 190}V400H${x + 78}Z`, () => Z.frontBulwark(C, [x, 162], 0.53, { rest: true })); }, { lit: '#fff4d8' });
  const q = [[x - 98, 264], [x + 98, 264], [x + 104, 584], [x - 104, 584]], P = Z.hisDoor(C, q, { edge: null, top: [0, -9], kn: 'l', lx: -1, tally: true }); Q4.grainSplit(C, P, { x0: 0.54, y1: 0.84, w: 0.19 });
  OE.overEdge(C, [x - 62, 262], 90, 1.15); OE.overEdge(C, [x + 66, 262], 90, 1.15, { flip: true });
  for (const [a, b, w, h, t, s] of [[1000, 580, 90, 36, -12, 3], [1080, 596, 60, 28, 22, 5], [440, 594, 70, 28, 8, 7], [120, 590, 100, 38, 10, 9]]) B.stone(C, [a, b], w, h, t, { seed: s });
  return C.svg();
};
