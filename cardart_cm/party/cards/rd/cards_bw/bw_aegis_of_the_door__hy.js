'use strict';
// Church Door. Chain: the church door stands shut on the company inside -> light from within leaks round its edges and
// out under it in a wedge across the floor (every hero gains Ward) -> the foes outside stand back from the light, their
// shadows thrown long behind them.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_aegis_of_the_door', { land: [520, 240] });
  const id = 'bw_aegis_of_the_door', at = [460, 320], h = 540, Fr = q => P.objFr(id, at, h, 0, q);
  const bl = Fr([0.06, 0.97]), br = Fr([0.94, 0.97]);
  C.raw(`<path d="M${f(bl[0])},${f(bl[1])}L${f(br[0])},${f(br[1])}L1120,612L60,612Z" fill="#f4e2a0" opacity="0.6" filter="url(#soft)"/>`);
  C.glow(at[0], at[1], 330, '#f4e2a0', 0.5);
  for (const [x, hh] of [[880, 440], [1020, 480]]) { hy.foe(C, 'cower', { at: [x, 610], h: hh }); C.raw(`<path d="M${x - 30},606L${x + 260},640L${x + 300},612L${x + 40},600Z" fill="#000" opacity="0.45"/>`); }
  K.obj(C, id, { at, h });
  return C.svg();
};
