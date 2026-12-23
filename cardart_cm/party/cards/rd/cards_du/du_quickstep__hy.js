'use strict';
// Quickstep (batch du-b2, 2026-12-22). A granary floor white with flour dust. The axe has come down on the boards where he stood, and bitten in -> his boot marks run from under it in one quick curve round the foe, dust still rolling -> he is already past, blade level with its shoulder, and it is only now turning its eyes.
// Anchor: the curve of the trail. Layers: room -> trail -> foe, axe -> him -> dust.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), T = require('../parts_du4'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_quickstep', { land: [560, 540] }), L = [690, 160], lit = '#fff0c8'; T.granary(C);
  T.dustTrail(C, [[170, 556], [330, 590], [540, 592], [720, 570], [850, 536]], 44, 34, { n: 6, k0: 1.2, k1: 0.9 });
  const M = Y.foe(C, [[478, 556], [476, 456], [462, 356], [432, 270], [402, 220]], 0.84, -1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 4, glow: 0.12 }); F3.toes(C, 474, 564, 0.84, -1, M);
  // the axe has come down past him: haft low, edge down, a hand's breadth of it gone into the boards; both fists on the haft
  F6.sunkAxe(C, M, { a: [446, 372], b: [206, 474], W: 82, floor: 552, far: { sh: [404, 312], el: [336, 352], t: 0.62 }, near: { sh: [462, 316], el: [446, 420], t: 0.24 } });
  const o = { at: [860, 306], scale: 0.86, mirror: true, hide: ['rapier', 'dagger'] }, g = [742, 220]; U.feetShadow(C, [792, 968], 566, 0.9); 
  const R = U.fit(C, 'duelist', { torso: 8, head: -4, cape: 60, sash: 54 }, o, { n: g, f: [962, 196], feet: { n: [796, 540], f: [968, 540] }, heel: { f: 20 } }); F6.him(C, R, { dx: -6, dy: 4, rim: '#fff0c8' }); F6.rapierIn(C, R, g, 170, 210, { k: 1.1, kh: 0.9 });
  T.dustPuffs(C, [[196, 566, 30], [420, 602, 40], [640, 596, 46], [800, 572, 40], [930, 566, 36]]);
  return C.svg();
};
