'use strict';
// Fur Mantle. Chain: the bulwark stands in the blizzard wearing the fur mantle: it hangs from his shoulders down his back
// and a thick fur collar rings his neck -> the snow drives at him and piles on the fur -> it does not get through; under
// it he stands square (Block, Ward, Fortify).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_fur_mantle', { land: [560, 220], course: 'frost' }); P.inkDefs(C);
  const pose = { upperarm_n: 10, forearm_n: -10, torso: -6, head: -10, upperarm_f: -10, forearm_f: -4 };
  const R = P.bulwark(C, pose, [500, 500], 0.86, {});
  const neck = R.J('head'), shN = R.J('upperarm_n'), shF = R.J('upperarm_f');
  // the mantle behind him: hung from his shoulders, falling down his back past both arms
  K.obj(C, 'bw_fur_mantle', { at: [neck[0] - 10, neck[1] + 120], h: 330, rot: 0 });
  R.put();
  // the collar: thick fur round his neck from shoulder to shoulder, over the plate, snow caught in it
  const col = [[shN[0] - 30, shN[1] + 10], [shN[0] - 10, shN[1] - 18], [neck[0], neck[1] - 4], [shF[0] + 10, shF[1] - 18], [shF[0] + 30, shF[1] + 10]];
  P.dry(C, col, 46, '#8a7a5c', { dry: 0.6, op: 0.95, bristles: 14, bodyLen: 1 }); P.dry(C, col.map(q => [q[0], q[1] - 8]), 30, '#b8a888', { dry: 0.9, op: 0.8, bristles: 10, body: false });
  P.rime(C, col.map(q => [q[0], q[1] - 16]), 12);
  for (let i = 0; i < 12; i++) { const y = 40 + C.r() * 520, x = 760 + C.r() * 360; P.dry(C, [[x, y], [x - 160, y + 10], [x - 280, y + 40]], 6 + C.r() * 5, '#e8eef2', { dry: 1, body: false, op: 0.45, bristles: 5 }); }
  P.snow(C, 70, -0.3);
  P.drift(C, 260, 760, 600, 26);
  return C.svg();
};
