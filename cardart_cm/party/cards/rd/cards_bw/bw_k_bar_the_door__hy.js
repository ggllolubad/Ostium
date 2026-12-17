'use strict';
// Bar the Door. Chain: the door is shut and the bar dropped across it into its staples -> a foe outside brings its cleaver
// down on it -> the blade bites into the planks and stops there; splinters fly, the bar holds (Guard).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_k_bar_the_door', { land: [560, 260] });
  const id = 'bw_k_bar_the_door', rot = 5, at0 = [460, 340], h = 470, dy = 596 - P.objFr(id, at0, h, rot, [0.5, 0.98])[1], at = [at0[0], at0[1] + dy], Fr = q => P.objFr(id, at, h, rot, q);
  P.ground(C, at[0], 340);
  const bite = Fr([0.82, 0.3]);
  K.obj(C, id, { at, h, rot });
  const F = hy.foeAt(C, 'hack', 'blade', bite, { h: 500 });
  hy.hit(C, [bite[0] - 6, bite[1] + 6], 100, [-1, 0.3]);
  for (const [dx, dy, a] of [[-40, -30, 200], [-30, 20, 150], [-60, -4, 180]]) P.chip(C, [bite[0] + dx, bite[1] + dy], a, 0.7, '#a8805a');
  return C.svg();
};
