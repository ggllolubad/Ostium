'use strict';
// Scourge. Chain: the bulwark brings the scourge back over his own shoulder -> its knotted tails lash his back and come
// away flicking blood (Lose HP) -> each knot is studded, and the pain hardens him (Thorns).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_k_scourge', { land: [560, 240] });
  const R = P.bulwark(C, { upperarm_n: -160, forearm_n: -30, torso: 6, head: 10, upperarm_f: -10, forearm_f: -4 }, [520, 470], 0.86, { hide: ['mace'] });
  const fist = R.most('hand_n', [0, -1]);
  P.pinAlong(C, 'bw_k_scourge', [148, 60], [147, 954], fist, 118, 330);
  R.put();
  const tails = [fist[0] - 150, fist[1] + 290];
  C.drops([[tails[0] - 30, tails[1] - 40, 0.6], [tails[0] - 70, tails[1] - 90, 0.5], [tails[0] - 110, tails[1] - 60, 0.45], [tails[0] - 40, tails[1] + 10, 0.5]], '#9a120a', { r: 9, dir: [-1, -0.3] });
  P.dry(C, [[fist[0] + 40, fist[1] - 40], [fist[0] - 60, fist[1] - 90], [fist[0] - 170, fist[1] - 40]], 8, C.pal[3], { dry: 1, body: false, op: 0.5, bristles: 4 });
  return C.svg();
};
