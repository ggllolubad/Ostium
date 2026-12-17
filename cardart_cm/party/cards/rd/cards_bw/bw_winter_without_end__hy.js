'use strict';
// Midwinter. Chain: the midwinter log lies in the snow, holly on it -> it burns with a cold blue fire that gives no heat ->
// the cold runs out of it along the ground in rime, toward the foes, and frosts them each round (the Rite).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_winter_without_end', { land: [520, 300], course: 'frost' }); P.inkDefs(C);
  const Fs = [hy.foe(C, 'cower', { at: [900, 610], h: 440 }), hy.foe(C, 'stand', { at: [1050, 610], h: 400, back: true })];
  for (const F of Fs) P.frostFoe(C, F);
  const id = 'bw_winter_without_end', at = [420, 520], h = 200, rot = 6;
  P.drift(C, 100, 760, 600, 30);
  K.obj(C, id, { at, h, rot });
  const cold = 'cf' + C.id_(); C.def(`<filter id="${cold}"><feColorMatrix type="hueRotate" values="185"/><feColorMatrix type="saturate" values="0.55"/></filter>`);
  C.raw(`<g filter="url(#${cold})">` + FX.stroke(C.r, 'fire', [P.objFr(id, at, h, rot, [0.08, 0.3]), P.objFr(id, at, h, rot, [0.5, 0.35]), P.objFr(id, at, h, rot, [0.92, 0.45])], 70) + '</g>');
  P.rime(C, [[700, 594], [800, 596], [Fs[0].front[0], 600]], 14);
  P.snow(C, 40);
  return C.svg();
};
