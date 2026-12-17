'use strict';
// Ice Rampart. Chain: the stone wall stands glazed in ice, icicles along its cap -> the foes beyond are crusted with frost,
// and the colder they are the thicker the glaze (Block per Frost on all foes) -> their arrows glance off and lie broken
// at its foot.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_frozen_bulwark', { land: [560, 220], course: 'frost' }); P.inkDefs(C);
  for (const [x, hh] of [[880, 430], [1030, 470]]) { const F = hy.foe(C, 'stand', { at: [x, 610], h: hh, back: true }); P.frostFoe(C, F); }
  const id = 'bw_frozen_bulwark', at = [480, 320], h = 540, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 260);
  K.obj(C, id, { at, h });
  // the glaze: a clear sheet over the stone with a lit streak, icicles off the cap, rime at the foot
  const a = Fr([0.06, 0.1]), b = Fr([0.94, 0.12]), c = Fr([0.94, 0.95]), d = Fr([0.06, 0.95]);
  // ice over the whole wall: a glaze down both its sides and over its cap, icicles hanging from under the cap's lip,
  // a frost bloom where it meets the ground
  P.rimeOn(C, id, at, h, 0, 'left', 0.05, 1, 18); P.rimeOn(C, id, at, h, 0, 'right', 0.12, 1, 18); P.rimeOn(C, id, at, h, 0, 'top', 0, 1, 14);
  P.icicles(C, P.edge(id, at, h, 0, 'top', 0.04, 0.96, { dy: 0.085, inset: 0 }), 60);
  P.rimeOn(C, id, at, h, 0, 'bottom', 0, 1, 22);
  for (const [x, y, an] of [[330, 596, 10], [610, 600, 170], [700, 594, -8]]) P.brokenArrow(C, [x, y], an, 0.8);
  return C.svg();
};
