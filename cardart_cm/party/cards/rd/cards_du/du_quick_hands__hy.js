'use strict';
// Quick Hands (helper E, 2026-12-22). A conjurer's booth in a street at dusk, cups and ball on the board. He has let the dagger go from one hand to the other -> it turns in the air between his two open palms -> the armed foe is still watching the hand that is empty.
// Anchor: the dagger in the air. Layers: street, painted cloth -> foe -> him, open gloves -> trail, dagger -> table.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), G = require('../parts_al3'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_quick_hands', { land: [650, 320] }), L = [668, 120], lit = '#ffd89c'; const B = T.conjurerBooth(C);
  const M = Y.foe(C, [[968, 760], [966, 620], [956, 490], [936, 390], [910, 318]], 1.06, -1, { L, lit, eyes: 'none', seed: 5, head: 10, rimW: 4.4, glow: 0.16 }); T.eyesDown(C, M, { dx: 2, dy: 14 });
  M.sword([1000, 410], [1074, 520], [1050, 410], -80, 200, 12);
  const n = [644, 446], fa = [566, 236], o = { at: [352, 596], scale: 1.32, hide: ['rapier', 'dagger', 'hand_n', 'hand_f'] };
  const R = U.fit(C, 'duelist', { torso: 16, head: -8, cape: 14 }, o, { n, f: fa }); K.lit(C, () => R.draw(), { dx: 7, dy: 6, rim: '#ffd89c' });
  T.coil(C, [646, 316], 74, 122, 70, -62, 26, { rot: 8, op: 0.8, col: '#ffeec4' });
  G.gloveOpen(C, R.J('hand_n'), [0.98, -0.12], 1.06, { flip: true }); G.gloveOpen(C, R.J('hand_f'), [0.3, -0.95], 1.06, { flip: false }); T.gloveCuff(C, R.J('hand_n'), [0.98, -0.12], 1.06); T.gloveCuff(C, R.J('hand_f'), [0.3, -0.95], 1.0);
  T.dag(C, [676, 316], -58, 1.05, { L: 150, q: 46 });
  B.table();
  return C.svg();
};
