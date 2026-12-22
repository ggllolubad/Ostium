'use strict';
// Quickstep (batch du-b2, 2026-12-22). A granary floor white with flour dust. The axe has come down on the boards where he stood, and bitten in -> his boot marks run from under it in one quick curve round the foe, dust still rolling -> he is already past, blade level with its shoulder, and it is only now turning its eyes.
// Anchor: the curve of the trail. Layers: room -> trail -> foe, axe -> him -> dust.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_quickstep', { land: [560, 540] }), L = [690, 160], lit = '#fff0c8'; T.granary(C);
  T.dustTrail(C, [[170, 556], [330, 590], [540, 592], [720, 570], [850, 536]], 44, 34, { n: 6, k0: 1.2, k1: 0.9 });
  const M = Y.foe(C, [[452, 536], [452, 446], [446, 360], [430, 280], [412, 230]], 0.84, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12 });
  M.arm([452, 324], [408, 424], [312, 420], 'fist'); M.axe([412, 318], [330, 352], [262, 390], 127, 136, 92, 1, 80);
  for (const [x, y, a, l, w] of [[150, 486, -130, 60, 13], [196, 462, -100, 76, 14], [236, 486, -60, 54, 12], [132, 520, -160, 46, 10]]) B.splinter(C, [x, y], a, l, w, x);
  const o = { at: [860, 306], scale: 0.86, mirror: true, hide: ['rapier', 'dagger'] }, g = [742, 220]; U.feetShadow(C, [792, 968], 566, 0.9); U.rapier(C, g, 170, 210, { k: 1.05 });
  const R = U.fit(C, 'duelist', { torso: 8, head: -4, cape: 60, sash: 54 }, o, { n: g, f: [962, 196], feet: { n: [796, 540], f: [968, 540] }, heel: { f: 20 } }); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: '#fff0c8' }); R.top(['hand_n']);
  T.dustPuffs(C, [[176, 552, 44], [420, 602, 40], [640, 596, 46], [800, 572, 40], [930, 566, 36]]);
  return C.svg();
};
