'use strict';
// Rearguard. Chain: the bulwark has stood the tall shield up at the back of the line -> a volley from behind has struck it
// and the arrows hang in it -> a bloody handprint on its face where he braced it with a cut palm (Cut Palm).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_keep_the_back_rank', { land: [560, 220] });
  const id = 'bw_keep_the_back_rank', at = [520, 330], h = 520, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 230);
  K.obj(C, id, { at, h });
  for (const q of [[0.75, 0.2], [0.82, 0.42], [0.62, 0.33], [0.78, 0.68]]) P.arrow(C, Fr(q), [0.8, -0.45], 150, { s: 0.9 });
  const hp = Fr([0.32, 0.6]), KK = require('../../card_kit');
  P.at(C, hp, -10, 1, C2 => { C2.raw(`<path d="M-26,30C-30,0 -24,-20 -20,-34L-14,-36L-12,-8L-6,-48L2,-48L2,-10L10,-46L18,-44L14,-6L24,-30L30,-26L22,14C20,32 6,40 -8,40Z" fill="#7a120a" opacity="0.9"/>`); });
  C.drops([[hp[0] - 6, hp[1] + 60, 0.6], [hp[0] + 6, hp[1] + 96, 0.45]], '#8a100a', { r: 8, dir: [0, 1] });
  return C.svg();
};
