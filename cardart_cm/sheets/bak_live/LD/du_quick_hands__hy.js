'use strict';
// Quick Hands (helper E, 2026-12-22). A conjurer's booth in a street at dusk, cups and ball on the board. He has let the dagger go from one hand to the other -> it turns in the air between his two open palms -> the armed foe is still watching the hand that is empty.
// Anchor: the dagger in the air. Layers: street, painted cloth -> foe -> him, open gloves -> trail, dagger -> table.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), W = require('../parts_bw'), G = require('../parts_al3'), T = require('../parts_du5'), D9 = require('../parts_du9'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_quick_hands', { land: [650, 320] }), L = [668, 120], lit = '#ffd89c'; const B = T.conjurerBooth(C);
  const M = Y.foe(C, [[978, 760], [976, 620], [966, 490], [946, 390], [920, 318]], 1.06, -1, { L, lit, eyes: 'none', seed: 5, head: 10, rimW: 4.4, glow: 0.16 }); T.eyesDown(C, M, { dx: 2, dy: 14 });
  T.limb5(C, M, [990, 420], [1066, 530], [1050, 418], 1.06); W.sword(C, [1050, 404], [1084, 208], { w: 12 }); M.grip([1050, 410], -80);
  // the raised hand is his near one: whole arm in front of the cloth, elbow low; the low hand comes from behind his breast
  const n = [598, 268], fa = [590, 482], un = [0.2, -0.98], uf = [0.96, -0.28], o = { at: [340, 596], scale: 1.32, hide: ['rapier', 'dagger', 'hand_n', 'hand_f', 'upperarm_f', 'forearm_f'] };
  const R = U.fit(C, 'duelist', { torso: 20, head: -14, cape: 14 }, o, { n, f: fa }); K.lit(C, () => R.draw(), { dx: 7, dy: 6, rim: '#ffd89c' }); T.farLimb(C, R, { torso: 20 }, o, [632, 462], [-44, 2], { dx: 3, dy: 3, rim: '#ffd89c' });
  T.coil(C, [682, 350], 78, 122, 70, -62, 26, { rot: 8, op: 0.8, col: '#ffeec4' });
  const wc = [608, 460], uc = [0.955, 0.296], uh = [0.998, 0.06]; G.gloveOpen(C, wc, uh, 1.06, { flip: true }); G.gloveOpen(C, R.J('hand_n'), un, 1.06, { flip: false }); D9.longCuff(C, wc, uc, 1.0, { l: 56, r: [31, 34] }); { const e = R.J('forearm_n'), w = R.J('hand_n'); D9.longCuff(C, w, [w[0] - e[0], w[1] - e[1]], 1.0, { l: 56, r: [31, 34] }); }
  T.dag(C, [712, 350], -58, 1.05, { L: 150, q: 46 });
  B.table();
  return C.svg();
};
