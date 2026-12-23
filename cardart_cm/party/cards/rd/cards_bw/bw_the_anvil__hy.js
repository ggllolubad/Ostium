'use strict';
// Anvil (batch bw-B2, 2026-12-22). A smith's yard after dark, the forge open behind. He is down on one knee and has laid his door flat, one end across his knee and against his breast, the other on the smith's own anvil: it is an anvil now -> a foe has brought a great hammer down on it: the door has not stirred; the hammer jumps back up off the band, its haft split through,
// and the shock throws the foe's arms and head back. Anchor: the struck band over the anvil. Layers: yard -> foe -> anvil -> him, far arm -> door -> near arm -> sparks, hammer, splinters.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), Z = require('../parts_bw7'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_the_anvil', { land: [690, 400] }), lit = '#ffc080', L = [700, 330]; B.forgeCourt(C);
  const M = Y.foe(C, [[962, 594], [956, 500], [960, 408], [986, 332], [998, 292]], 0.84, -1, { L, lit, eyes: 'wide', seed: 6, head: -12 });
  W.anvil(C, [716, 606], 0.98, -1);
  const R = W.him(C, { torso: 14, head: -8 }, { at: [232, 424], scale: 0.98, feet: { n: [92, 560], f: [398, 560] }, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [420, 440], len: 1.3, bend: 1, grip: 4 }, f: { to: [420, 388], len: 1.4, bend: 1, grip: 4 } });
  R.shadow(606); R.draw({ near: false });
  const P = Z.door(C, [[372, 366], [330, 416], [832, 420], [810, 370]], [0, 26], { L: [0.4, -1], col: '#8a6240', bands: [0.1, 0.46, 0.8] });
  G2.overEdge(C, [430, 369], 90, 0.98); R.top('n', ['upper', 'fore'], true); G2.overEdge(C, [420, 436], -90, 1.12);
  // the blow: a bright dint on the band, the shock running out along the boards, the hammer thrown back up
  const h = P(0.52, 0.8); C.raw(`<ellipse cx="${h[0]}" cy="${h[1]}" rx="26" ry="9" fill="#fff4d0" stroke="#3a2a1c" stroke-width="4"/>`); B.clang(C, h, 190, 188, 352, { n: 4, seed: 6, r0: 0.42, w: 6, sq: 0.62 }); BM.knock(C, [h[0], h[1] - 6], 24, { seed: 5, dir: -90, spread: 170, n: 7 });
  W.sledge(C, [h[0] + 4, h[1] - 62], [-0.16, 0.99], [0.95, -0.3], { len: 66, W: 40, H: 74 });
  // the haft split through: the stump in the foe's two fists, slivers between
  const s0 = [958, 350], s1 = [838, 292]; M.arm([1010, 372], [1000, 440], [940, 341], null); B.lanceHalf(C, s0, s1, 25, 24, { seed: 8, stripe: false, col: '#b88a54' }); M.grip([938, 340], B.ang(s0, s1), 1.05); M.arm([948, 372], [902, 418], [888, 316], null); M.grip([888, 316], B.ang(s0, s1), 1.05); M.grip([932, 337], B.ang(s0, s1), 1.05);
  B2.splinters(C, [806, 274], [[-160, 26, 58, 11], [-120, 52, 46, 9], [-70, 60, 60, 12], [-20, 14, 44, 10], [60, 44, 52, 11], [110, 60, 40, 9], [-95, 96, 44, 9], [160, 40, 40, 8]], 7);
  return C.svg();
};
