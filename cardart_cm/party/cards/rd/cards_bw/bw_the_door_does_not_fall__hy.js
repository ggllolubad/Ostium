'use strict';
// Last Door. Chain: the last door stands, hacked all over: old cleavers still bitten into it, blood smeared down it ->
// another foe swings at it now -> the blade bites and stops; the door does not fall (each blow at Death's Door gives Might).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_the_door_does_not_fall', { land: [520, 240] });
  const id = 'bw_the_door_does_not_fall', at = [460, 330], h = 520, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 300);
  K.obj(C, id, { at, h });
  for (const [q, a] of [[[0.2, 0.25], 200], [[0.3, 0.75], 160], [[0.55, 0.15], -100]]) P.cleaver(C, Fr(q), a, 0.8);
  P.dry(C, [Fr([0.7, 0.3]), Fr([0.72, 0.55]), Fr([0.7, 0.8])], 16, '#6a0e08', { dry: 0.8, op: 0.8, bristles: 5 });
  const bite = Fr([0.92, 0.4]);
  hy.foeAt(C, 'hack', 'blade', bite, { h: 500 });
  hy.hit(C, bite, 100, [-1, 0.2]);
  return C.svg();
};
