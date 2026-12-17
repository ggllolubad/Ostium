'use strict';
// Lit Lamp. Action map: the lamp has gone over and lies on its side, glass cracked -> its oil has run out across the
// floor -> the oil is burning along its whole run -> the fire has reached the hero standing at its end and caught the
// heel of their boot (gain Burn). The fire is the game's own element FX.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('t_pits_lamp', { land: [600, 420], course: 'fire' });
  P.inkDefs(C);
  // the oil spill, dark and glossy, then the fire running along it
  C.raw(`<path d="M300,560C420,540 560,570 700,556C800,548 880,566 940,572L940,600L300,600Z" fill="#1a120a" opacity="0.85" filter="url(#kRag)"/>`);
  K.obj(C, 't_pits_lamp', { at: [300, 470], h: 330, rot: -96 });
  C.raw(FX.stroke(C.r, 'fire', [[420, 572], [560, 576], [700, 570], [840, 574]], 52));
  // the hero standing at the edge of it: a trouser leg down out of the frame into the boot, its heel catching
  const P2 = require('../r2parts'), bA = [900, 440], bh = 330, cuff = P2.objPt('du_quickstep', bA, bh, 0, [330, 60], true);
  P2.at(C, [cuff[0], 0], 0, 1, C2 => C2.cel(K.poly([[-64, -10], [56, -10], [70, cuff[1] + 30], [-76, cuff[1] + 30]]), '#3a3034', { w: 5, shadow: K.poly([[10, -10], [80, -10], [80, cuff[1] + 40], [10, cuff[1] + 40]]), hatch: 0.3 }));
  K.obj(C, 'du_quickstep', { at: bA, h: bh, rot: 0, flip: true });
  C.raw(FX.impact(C.r, 'fire', [860, 540], 50, { dir: [1, 0] }));
  // cracks in the lamp's glass
  for (const [x, y] of [[300, 470], [330, 450]]) P.dry(C, [[x, y], [x + 20, y - 18], [x + 36, y - 10]], 3, '#1a120c', { dry: 0.6, body: false, op: 0.8, bristles: 2 });
  return C.svg();
};
