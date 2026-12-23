'use strict';
// Overhand (id bw_over_the_rim; batch bw-A, 2026-12-22). What the foe sees, down on the ground in front of his door, looking up: the door stands before him, arched head, iron rim and boss towards us, the storm breaking behind him -> he has risen over it on his toes, one gauntlet clamped on the rim ->
// the mace is coming down from the top of its swing, straight at us. Anchor: the mace head, lit from under. Drawn by hand from his rig's own parts. Layers: storm -> far haft -> raised arm -> body -> helm -> door -> fingers -> fist -> mace head -> rain.
const K = require('../r2kit'), LM = require('../parts_lvm'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), B2 = require('../parts_bm2'), Z = require('../parts_bw5'), G = require('../parts_grip'), Y = require('../parts_aly'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_over_the_rim', { land: [330, 200] }); Z.stormAbove(C, { seed: 8 }); LM.stormRuin(C);
  B2.rigged(C, () => Z.frontBulwark(C, [600, 318], 0.84, {}), { lit: '#e8f0f4' });
  // his door stood up before him, its arched head, iron rim and boss towards us; his fingers over its top edge
  const D = Y.shieldDoor(C, [600, 344], 222, 296, 640, {}); { const e = D.edge(0.8); G.overEdge(C, [e[0], e[1] + 2], 90, 1.45, {}); }
  Z.rainDown(C, [660, 40], 110, {});
  return C.svg();
};
