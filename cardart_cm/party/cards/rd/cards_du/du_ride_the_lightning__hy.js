'use strict';
// Lightning Step. Chain: the duelist leaps forward off the floor, body flat out behind his rapier (Advance 1) ->
// lightning runs with him: it crackles along the path he has come and down the length of his blade -> it jumps from
// his point into the foe, crawling over it and staying in it (Volatile Lightning), and the speed carries him on
// (Momentum).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_ride_the_lightning', { land: [820, 300], course: 'lightning' });
  P.inkDefs(C);
  const pose = { torso: 34, head: -26, upperarm_n: -64, forearm_n: -4, hand_n: -6, upperarm_f: -110, forearm_f: 10, thigh_n: -40, shin_n: 30, thigh_f: 56, shin_f: 70, cape: -80 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [380, 330], scale: 0.94, hand: 'hand_n' });
  const tip = R.tip('rapier'), heel = R.J('foot_f');
  const F = hy.foe(C, 'recoil', { at: [920, 612], h: 480 });
  P.ground(C, 400, 120, 602, 0.3); P.ground(C, 930, 150);
  // the path he came by: a crackling trail low behind him
  C.raw(FX.stroke(C.r, 'lightning', [[20, 520], [140, 470], [heel[0] - 30, heel[1] + 10]], 12));
  K.lit(C, () => R.draw());
  // down the blade and off the point into the foe
  const land = [F.chest[0] - 10, F.chest[1] - 10];
  C.raw(FX.stroke(C.r, 'lightning', [tip, [(tip[0] + land[0]) / 2, (tip[1] + land[1]) / 2 - 20], land], 16));
  C.raw(FX.impact(C.r, 'lightning', land, 80, { dir: [1, 0] }));
  for (let k = 0; k < 3; k++) { const o = F.outline, i = 2 + k * 3, q = o[i]; C.raw(FX.bolt(C.r, [q, [q[0] + 14, q[1] + 30], [q[0] + 4, q[1] + 60]], 4, FX.COL.lightning)); }
  return C.svg();
};
