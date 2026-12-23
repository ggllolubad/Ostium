'use strict';
// Unbroken (batch bw-A, 2026-12-22). A king's hall with the roof fallen in. Whoever sat here is gone and the throne is split from its crown to its seat -> he is on his feet in front of it, square to us, both gauntlets on the rim of his door ->
// the door has taken the same blow: one great fresh crack runs down it and stops short of the foot. Anchor: the crack. Layers: sky, wall, shaft of light -> throne -> him from the front -> door -> crack -> fingers -> rubble.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), B2 = require('../parts_bm2'), B = require('../parts_bw3'), OE = require('../parts_grip'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_unbroken', { land: [720, 330] }); Z.ruinedHall(C, {}); Z.brokenThrone(C, 372, 536, 1.14);
  const x = 742; Z.soft(C, x, 578, 190, 14, 0.65);
  B2.rigged(C, () => { Z.frontLeg(C, [x - 74, 420], [x - 122, 536], 1.15, -1); Z.frontLeg(C, [x + 74, 420], [x + 122, 536], 1.15, 1); Z.frontBulwark(C, [x, 186], 0.53, { rest: true }); }, { lit: '#fff4d8' });
  const q = [[x - 98, 236], [x + 98, 236], [x + 104, 584], [x - 104, 584]], P = Z.hisDoor(C, q, { edge: null, top: [0, -9], kn: 'l', lx: -1, tally: true }); Z.greatCrack(C, P, { x0: 0.6, y1: 0.8, w: 0.075 });
  OE.overEdge(C, [x - 62, 234], 90, 1.15); OE.overEdge(C, [x + 66, 234], 90, 1.15, { flip: true });
  for (const [a, b, w, h, t, s] of [[930, 580, 90, 36, -12, 3], [1010, 594, 60, 28, 22, 5], [560, 598, 70, 28, 8, 7], [120, 590, 100, 38, 10, 9]]) B.stone(C, [a, b], w, h, t, { seed: s });
  return C.svg();
};
