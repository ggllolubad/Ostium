'use strict';
// Rime Coat. Chain: the bulwark's coat stands stiff with rime -> a foe's cleaver strikes it -> the cold takes the blade on
// contact: rime runs up the steel, over the foe's hand and up its arm (Frost to each foe that means to strike).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_rime_coat', { land: [520, 260], course: 'frost' }); P.inkDefs(C);
  const id = 'bw_rime_coat', at = [460, 330], h = 520, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 230);
  K.obj(C, id, { at, h });
  P.rimeOn(C, id, at, h, 0, 'left', 0.25, 0.95, 14); P.rimeOn(C, id, at, h, 0, 'right', 0.25, 0.95, 14); P.rimeOn(C, id, at, h, 0, 'top', 0.3, 0.7, 12); P.rimeOn(C, id, at, h, 0, 'bottom', 0.05, 0.95, 10);
  const bite = Fr([0.86, 0.45]);
  const F = hy.foeAt(C, 'hack', 'blade', bite, { h: 500 });
  P.rime(C, [bite, F.hand, F.elbow], 14); P.frostFoe(C, F);
  P.snow(C, 36);
  return C.svg();
};
